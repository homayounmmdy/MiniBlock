import { BLOCK_SIZE } from "../config/blocks.ts";
import { ADD_BUSH_SHEEP } from "../config/config.ts";
import { ANIMALS, AnimalConfig } from "../config/animals.ts";
import { ItemId, item } from "../config/items.ts";
import { Recipe } from "../config/recipes.ts";
import { BEST_DAYS, WORLD_SEED, ZOMBIES_KILLED } from "../config/storage.ts";
import { MINUTES_PER_SECOND, REACH } from "../config/survival.ts";
import { WORLD_COLUMNS, WORLD_ROWS } from "../config/world.ts";
import {
  CAMPFIRE_SAFE,
  FIST_DAMAGE,
  SWORD_DAMAGE,
  ZOMBIES_BASE,
  ZOMBIES_MAX,
  ZOMBIES_PER_DAY,
  ZOMBIE_ATTACK_EVERY,
  ZOMBIE_DAMAGE,
  ZOMBIE_MOVE,
  ZOMBIE_SPAWN_CHANCE,
  ZOMBIE_SPAWN_MAX,
  ZOMBIE_SPAWN_MIN,
} from "../config/zombies.ts";
import { Zombie } from "./characters/zombie.ts";
import { Animal } from "./characters/animal.ts";
import { User } from "./characters/user.ts";
import { SoundController } from "./Controller/soundController.ts";
import { playSound } from "./features/sounds.ts";
import { CellClick, Grid, Placeable } from "./land/grid.ts";
import { GameClock } from "./survival/clock.ts";
import { Inventory } from "./survival/inventory.ts";
import { Stats } from "./survival/stats.ts";
import { CraftingPanel } from "./ui/crafting.ts";
import { DeathScreen } from "./ui/death.ts";
import { Menu } from "./ui/menu.ts";
import { Hotbar } from "./ui/hotbar.ts";
import { Hud } from "./ui/hud.ts";
import { Camera } from "./world/camera.ts";
import { generateTerrain, loadWorldSeed } from "./world/worldGen.ts";

export class Game {
  private world: HTMLElement;
  readonly grid: Grid;
  readonly user: User;
  private camera: Camera;
  private animals: Animal[] = [];
  zombies: Zombie[] = [];
  kills = parseInt(localStorage.getItem(ZOMBIES_KILLED) || "0", 10) || 0;
  readonly clock = GameClock.load();
  readonly stats = Stats.load();
  readonly inventory = Inventory.load();
  private hud: Hud;
  private death: DeathScreen;
  private night: HTMLElement | null;
  private lastCause = "";
  private hotbar: Hotbar;
  /** A campfire or wall the player picked to build, if any. */
  selected: ItemId | null = null;
  /** True while a menu is open: time stands still. */
  paused = false;
  private menu: Menu | null = null;
  private crafting: CraftingPanel | null = null;
  private aimed: HTMLElement | null = null;

  constructor() {
    this.world = document.getElementById("world") as HTMLElement;
    const gridContainer = document.getElementById("gridContainer") as HTMLElement;
    const userElement = document.getElementById("user") as HTMLElement;

    this.grid = new Grid(gridContainer, BLOCK_SIZE, WORLD_COLUMNS, WORLD_ROWS);
    this.camera = new Camera(this.world, WORLD_COLUMNS, WORLD_ROWS);
    this.user = new User(
      userElement,
      (column, row) => this.active && this.grid.isWalkable(column, row) && !this.zombieAt(column, row),
      (x, y) => {
        this.camera.follow(x, y);
        this.updateNight();
        this.updateAim();
      }
    );
    this.hud = new Hud(document.getElementById("hud") as HTMLElement);
    this.death = new DeathScreen(document.getElementById("death") as HTMLElement, () => this.respawn());
    this.night = document.getElementById("night");
    this.hotbar = new Hotbar(
      document.getElementById("hotbar") as HTMLElement,
      this.inventory,
      (id) => this.use(id),
      () => this.selected,
      () => !this.active
    );
    const craftButton = document.getElementById("craftToggle");
    const craftPanel = document.getElementById("craftPanel");
    if (craftButton && craftPanel) {
      this.crafting = new CraftingPanel(
        craftButton,
        craftPanel,
        this.inventory,
        (recipe) => this.craft(recipe),
        () => !this.active
      );
    }
    const menu = document.getElementById("menu");
    if (menu) {
      this.menu = new Menu(
        menu,
        () => this.resume(),
        () => SoundController.toggle(),
        () => !SoundController.isSoundMuted()
      );
    }
    this.stats.onChange(() => this.hud.showStats(this.stats));
    this.grid.onCellClick = (click) => this.interact(click);
  }

  initialize(): void {
    const seed = loadWorldSeed(WORLD_SEED);
    this.grid.create(generateTerrain(WORLD_COLUMNS, WORLD_ROWS, seed));
    this.user.placeAt(Math.floor(WORLD_COLUMNS / 2), Math.floor(WORLD_ROWS / 2));

    this.manageAnimals();
    // Periodically bring the animals back up to their numbers
    setInterval(() => this.manageAnimals(), ADD_BUSH_SHEEP);

    this.setupControls();
    SoundController.initialize("soundToggle", "soundIcon");

    this.hud.showClock(this.clock);
    this.hud.showStats(this.stats);
    this.updateNight();
    this.pause("title");
    setInterval(() => this.tick(), 1000);
    setInterval(() => this.moveZombies(Date.now()), ZOMBIE_MOVE);
  }

  get alive(): boolean {
    return !this.stats.isDead;
  }

  /** Alive, and no menu open. */
  get active(): boolean {
    return this.alive && !this.paused;
  }

  pause(screen: "title" | "pause" = "pause"): void {
    this.paused = true;
    this.crafting?.close();
    this.menu?.show(screen);
  }

  resume(): void {
    this.paused = false;
    this.menu?.close();
    if (this.clock.minutes < 7 * 60 + 10) this.hud.toast("Survive! Eat, drink and stay alive.");
  }

  /** Eats the food that helps most right now (the E key). */
  eatBest(): void {
    const order: ItemId[] = ["cooked_meat", "raw_meat", "berries"];
    const food = order.find((id) => this.has(id));
    if (food) this.use(food);
    else this.hud.toast("You have no food.");
  }

  /** Outlines the cell under the mouse; red when it is out of reach. */
  aim(cell: HTMLElement | null): void {
    this.aimed?.classList.remove("aim", "far");
    this.aimed = cell;
    this.updateAim();
  }

  private updateAim(): void {
    const cell = this.aimed;
    if (!cell) return;
    const index = parseInt(cell.dataset.index || "", 10);
    cell.classList.add("aim");
    cell.classList.toggle("far", !this.inReach(index % this.grid.columns, Math.floor(index / this.grid.columns)));
  }

  /** One real second of the game. */
  tick(): void {
    if (!this.active) return;
    this.clock.tick();
    this.stats.advance(MINUTES_PER_SECOND);
    this.hud.showClock(this.clock);
    this.updateNight();
    this.updateZombies();
    if (this.stats.isDead) {
      this.lastCause = this.stats.hunger === 0 ? "You starved." : "You died of thirst.";
      this.die();
    }
  }

  // ---- zombies ----

  zombieAt(column: number, row: number): Zombie | undefined {
    return this.zombies.find((z) => !z.isDead && z.column === column && z.row === row);
  }

  private nearCampfire(column: number, row: number): boolean {
    return this.grid
      .campfires()
      .some((c) => Math.max(Math.abs(c.column - column), Math.abs(c.row - row)) <= CAMPFIRE_SAFE);
  }

  /** How many zombies may be out tonight. */
  get zombieLimit(): number {
    return Math.min(ZOMBIES_MAX, ZOMBIES_BASE + ZOMBIES_PER_DAY * (this.clock.day - 1));
  }

  /** Each second: at night new zombies may show up; in daylight they burn away. */
  updateZombies(random = Math.random): void {
    this.zombies = this.zombies.filter((z) => !z.isDead);
    if (!this.clock.isNight) {
      if (this.zombies.length) {
        this.zombies.forEach((z) => z.remove("burns"));
        this.zombies = [];
        this.hud.toast("The sun is up. The zombies burn away.");
      }
      return;
    }
    if (this.zombies.length < this.zombieLimit && random() < ZOMBIE_SPAWN_CHANCE) this.spawnZombie(random);
  }

  /** A zombie out of sight, on open ground, away from campfires. */
  spawnZombie(random = Math.random): Zombie | undefined {
    for (let tries = 0; tries < 40; tries++) {
      const distance = ZOMBIE_SPAWN_MIN + Math.floor(random() * (ZOMBIE_SPAWN_MAX - ZOMBIE_SPAWN_MIN + 1));
      const angle = random() * Math.PI * 2;
      const column = this.user.column + Math.round(Math.cos(angle) * distance);
      const row = this.user.row + Math.round(Math.sin(angle) * distance);
      if (!this.grid.isWalkable(column, row) || this.nearCampfire(column, row) || this.zombieAt(column, row)) continue;
      const zombie = new Zombie(this.world, { column, row }, (z) => this.hitZombie(z));
      this.zombies.push(zombie);
      return zombie;
    }
    return undefined;
  }

  /** Zombies walk toward the player and attack when next to them. */
  moveZombies(now: number): void {
    if (!this.active) return;
    const player = { column: this.user.column, row: this.user.row };
    for (const zombie of this.zombies) {
      if (zombie.isDead) continue;
      if (zombie.distanceTo(player) <= 1) {
        if (now - zombie.lastAttack >= ZOMBIE_ATTACK_EVERY) {
          zombie.lastAttack = now;
          this.hurt(ZOMBIE_DAMAGE, "A zombie got you.");
          if (!this.alive) return;
        }
        continue;
      }
      zombie.stepToward(
        player,
        (column, row) =>
          this.grid.isWalkable(column, row) &&
          !this.zombieAt(column, row) &&
          !this.nearCampfire(column, row) &&
          !(column === player.column && row === player.row)
      );
    }
  }

  private hurt(damage: number, cause: string): void {
    this.stats.damage(damage);
    playSound("hit");
    const flash = document.getElementById("hurtFlash");
    if (flash) {
      flash.classList.remove("on");
      void flash.offsetWidth;
      flash.classList.add("on");
    }
    if (this.stats.isDead) {
      this.lastCause = cause;
      this.die();
    }
  }

  /** The player hits a zombie. */
  hitZombie(zombie: Zombie): void {
    if (!this.active || zombie.isDead) return;
    if (!this.inReach(zombie.column, zombie.row)) {
      this.hud.toast("Too far. Let it come to you.");
      return;
    }
    playSound("hit");
    const killed = zombie.hit(this.has("sword") ? SWORD_DAMAGE : FIST_DAMAGE);
    if (killed) {
      this.kills++;
      localStorage.setItem(ZOMBIES_KILLED, String(this.kills));
      this.hud.toast(`Zombie down! (${this.kills} in all)`);
      return;
    }
    // Knock it back a block when there is room
    const dx = Math.sign(zombie.column - this.user.column);
    const dy = Math.sign(zombie.row - this.user.row);
    const back = { column: zombie.column + dx, row: zombie.row + dy };
    if (this.grid.isWalkable(back.column, back.row) && !this.zombieAt(back.column, back.row)) zombie.moveTo(back);
  }

  private die(): void {
    const best = Math.max(this.clock.day, parseInt(localStorage.getItem(BEST_DAYS) || "0", 10) || 0);
    localStorage.setItem(BEST_DAYS, String(best));
    playSound("hit");
    this.select(null);
    this.death.show(this.clock.day, best, this.lastCause, this.kills);
  }

  respawn(): void {
    this.zombies.forEach((z) => z.remove("burns"));
    this.zombies = [];
    this.inventory.loseHalf();
    this.stats.reset();
    this.user.placeAt(Math.floor(WORLD_COLUMNS / 2), Math.floor(WORLD_ROWS / 2));
  }

  /** Darkens the screen at night, with light around the player and every campfire. */
  private updateNight(): void {
    if (!this.night) return;
    const darkness = this.clock.darkness;
    this.night.style.opacity = String(darkness);
    if (darkness === 0) return;
    const half = BLOCK_SIZE / 2;
    const lights = [{ column: this.user.column, row: this.user.row, radius: 240 }]
      .concat(this.grid.campfires().map((c) => ({ ...c, radius: 300 })))
      .map((l) => ({ ...this.camera.toScreen(l.column * BLOCK_SIZE + half, l.row * BLOCK_SIZE + half), radius: l.radius }))
      .filter((l) => l.x > -l.radius && l.y > -l.radius && l.x < window.innerWidth + l.radius && l.y < window.innerHeight + l.radius);
    const mask = lights
      .map(
        (l) =>
          `radial-gradient(circle at ${l.x}px ${l.y}px, transparent 0, rgba(0,0,0,0.5) ${l.radius * 0.45}px, #000 ${l.radius}px)`
      )
      .join(", ");
    this.night.style.setProperty("mask-image", mask);
    this.night.style.setProperty("-webkit-mask-image", mask);
  }

  private inReach(column: number, row: number): boolean {
    return Math.max(Math.abs(column - this.user.column), Math.abs(row - this.user.row)) <= REACH;
  }

  /** True when a character stands on the cell. */
  private occupied(column: number, row: number): boolean {
    if (this.user.column === column && this.user.row === row) return true;
    if (this.zombieAt(column, row)) return true;
    return this.animals.some((a) => !a.isDestroyed() && a.position.column === column && a.position.row === row);
  }

  private has(id: ItemId): boolean {
    return this.inventory.count(id) > 0;
  }

  /** The player clicked a cell of the world. */
  interact({ column, row, type }: CellClick): void {
    if (!this.active) return;
    if (!this.inReach(column, row)) {
      this.hud.toast("Too far. Walk closer.");
      return;
    }

    // Building a campfire or wall
    if (this.selected) {
      if ((type === "grass" || type === "solid" || type === "bush") && !this.occupied(column, row)) {
        const placing = this.selected as Placeable;
        if (this.inventory.remove(placing)) {
          this.grid.place(column, row, placing);
          playSound("hit");
          if (placing === "campfire") this.updateNight();
        }
        if (!this.has(placing)) this.select(null);
      } else {
        this.hud.toast("Build on open ground.");
      }
      return;
    }

    switch (type) {
      case "water":
        this.stats.drink();
        playSound("grassChange");
        this.hud.toast("You drink some water.");
        break;
      case "bush":
        this.grid.setType(column, row, "grass");
        this.inventory.add("berries");
        playSound("bushRemove");
        break;
      case "tree":
        this.grid.clear(column, row);
        this.inventory.add("wood", this.has("axe") ? 2 : 1);
        playSound("bushRemove");
        break;
      case "stone":
        this.grid.clear(column, row);
        this.inventory.add("stone", this.has("pickaxe") ? 2 : 1);
        playSound("hit");
        break;
      case "mountain":
        if (this.has("pickaxe")) {
          this.grid.clear(column, row);
          this.inventory.add("stone");
          playSound("hit");
        } else {
          this.hud.toast("Solid rock. Craft a pickaxe to mine it.");
        }
        break;
      case "campfire":
        if (this.inventory.remove("raw_meat")) {
          this.inventory.add("cooked_meat");
          playSound("grassChange");
          this.hud.toast("You cook some meat.");
        } else {
          this.hud.toast("Bring raw meat to cook it here.");
        }
        break;
      case "wall":
        this.grid.unplace(column, row);
        this.inventory.add("wall");
        playSound("bushRemove");
        break;
      case "grass":
        this.grid.dig(column, row);
        playSound("grassChange");
        break;
    }
  }

  /** Picks a campfire or wall to build, or puts it away. */
  select(id: ItemId | null): void {
    this.selected = id;
    document.body.classList.toggle("placing", id !== null);
    this.hotbar.render();
    if (id) this.hud.toast(`Tap open ground near you to build the ${item(id).name.toLowerCase()}.`);
  }

  /** The player tapped an item in the hotbar. */
  use(id: ItemId): void {
    if (!this.active) return;
    const config = item(id);
    if (config.food) {
      if (this.stats.isFull && !config.food.health) {
        this.hud.toast("You're full.");
        return;
      }
      if (this.inventory.remove(id)) {
        this.stats.eat(config.food);
        playSound("bushRemove");
        this.hud.toast(`You eat ${config.name.toLowerCase()}.`);
      }
      return;
    }
    if (config.kind === "place") {
      this.select(this.selected === id ? null : id);
      return;
    }
    this.hud.toast(config.name);
  }

  craft(recipe: Recipe): void {
    if (!this.active) return;
    if (this.inventory.pay(recipe.cost)) {
      this.inventory.add(recipe.makes, recipe.amount);
      playSound("hit");
      this.hud.toast(`You made ${recipe.amount > 1 ? recipe.amount + " " : "a "}${item(recipe.makes).name.toLowerCase()}${recipe.amount > 1 ? "s" : ""}.`);
    }
  }

  private catchAnimal(animal: Animal): void {
    if (!this.active || animal.isDestroyed()) return;
    const { column, row } = animal.position;
    if (!this.inReach(column, row)) {
      this.hud.toast("Too far. Walk closer.");
      return;
    }
    animal.catch();
    this.inventory.add("raw_meat", animal.config.meat);
    this.hud.toast(`+${animal.config.meat} raw meat`);
  }

  private wantedCount(config: AnimalConfig): number {
    return Math.floor(this.grid.landCellCount() * config.amount);
  }

  private manageAnimals(): void {
    this.animals = this.animals.filter((animal) => !animal.isDestroyed());
    for (const config of ANIMALS) {
      const current = this.animals.filter((animal) => animal.config.kind === config.kind).length;
      for (let i = current; i < this.wantedCount(config); i++) {
        this.animals.push(
          new Animal(
            config,
            this.world,
            this.grid.randomWalkableCell(),
            (column, row) => this.grid.isWalkable(column, row),
            () => ({ column: this.user.column, row: this.user.row }),
            (animal) => this.catchAnimal(animal)
          )
        );
      }
    }
  }

  setupControls(): void {
    window.addEventListener("keydown", (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (this.menu?.isOpen) {
        if ((key === "escape" || key === "p") && this.menu.current === "pause") this.resume();
        return;
      }
      if (!this.alive) return;
      if (key === "escape" && !event.defaultPrevented) {
        if (this.selected) this.select(null);
        else this.pause();
        return;
      }
      if (key === "p") return this.pause();
      if (key === "m") return SoundController.toggle();
      if (key === "e") return this.eatBest();
      this.user.handleKey(event);
    });

    // Keep the player in the middle when the window size changes
    window.addEventListener("resize", () => this.user.updatePosition());

    // Show which cell the mouse points at, and whether it is in reach
    const gridContainer = document.getElementById("gridContainer");
    gridContainer?.addEventListener("mouseover", (event) => {
      const target = event.target as HTMLElement;
      this.aim(target.classList.contains("grid-cell") ? target : null);
    });
    gridContainer?.addEventListener("mouseleave", () => this.aim(null));

    // Pause when the player switches to another tab
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && this.active) this.pause();
    });
  }
}

if (!import.meta.env?.VITEST) {
  document.addEventListener("DOMContentLoaded", () => {
    const game = new Game();
    game.initialize();
  });
}
