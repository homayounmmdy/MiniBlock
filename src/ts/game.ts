import { BLOCK_SIZE } from "../config/blocks.ts";
import { ADD_BUSH_SHEEP } from "../config/config.ts";
import { ANIMALS, AnimalConfig } from "../config/animals.ts";
import { ItemId, item } from "../config/items.ts";
import { BEST_DAYS, WORLD_SEED } from "../config/storage.ts";
import { MINUTES_PER_SECOND, REACH } from "../config/survival.ts";
import { WORLD_COLUMNS, WORLD_ROWS } from "../config/world.ts";
import { Animal } from "./characters/animal.ts";
import { Direction, User } from "./characters/user.ts";
import { SoundController } from "./Controller/soundController.ts";
import { playSound } from "./features/sounds.ts";
import { CellClick, Grid } from "./land/grid.ts";
import { GameClock } from "./survival/clock.ts";
import { Inventory } from "./survival/inventory.ts";
import { Stats } from "./survival/stats.ts";
import { DeathScreen } from "./ui/death.ts";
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
  readonly clock = GameClock.load();
  readonly stats = Stats.load();
  readonly inventory = Inventory.load();
  private hud: Hud;
  private death: DeathScreen;
  private night: HTMLElement | null;
  private lastCause = "";

  constructor() {
    this.world = document.getElementById("world") as HTMLElement;
    const gridContainer = document.getElementById("gridContainer") as HTMLElement;
    const userElement = document.getElementById("user") as HTMLElement;

    this.grid = new Grid(gridContainer, BLOCK_SIZE, WORLD_COLUMNS, WORLD_ROWS);
    this.camera = new Camera(this.world, WORLD_COLUMNS, WORLD_ROWS);
    this.user = new User(
      userElement,
      (column, row) => this.alive && this.grid.isWalkable(column, row),
      (x, y) => {
        this.camera.follow(x, y);
        this.updateNight();
      }
    );
    this.hud = new Hud(document.getElementById("hud") as HTMLElement);
    this.death = new DeathScreen(document.getElementById("death") as HTMLElement, () => this.respawn());
    this.night = document.getElementById("night");
    new Hotbar(document.getElementById("hotbar") as HTMLElement, this.inventory, (id) => this.use(id));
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
    this.hud.toast("Survive! Eat, drink and stay alive.");
    setInterval(() => this.tick(), 1000);
  }

  get alive(): boolean {
    return !this.stats.isDead;
  }

  /** One real second of the game. */
  tick(): void {
    if (!this.alive) return;
    this.clock.tick();
    this.stats.advance(MINUTES_PER_SECOND);
    this.hud.showClock(this.clock);
    this.updateNight();
    if (this.stats.isDead) {
      this.lastCause = this.stats.hunger === 0 ? "You starved." : "You died of thirst.";
      this.die();
    }
  }

  private die(): void {
    const best = Math.max(this.clock.day, parseInt(localStorage.getItem(BEST_DAYS) || "0", 10) || 0);
    localStorage.setItem(BEST_DAYS, String(best));
    playSound("hit");
    this.death.show(this.clock.day, best, this.lastCause);
  }

  respawn(): void {
    this.inventory.loseHalf();
    this.stats.reset();
    this.user.placeAt(Math.floor(WORLD_COLUMNS / 2), Math.floor(WORLD_ROWS / 2));
  }

  /** Darkens the screen at night, with a little light around the player. */
  private updateNight(): void {
    if (!this.night) return;
    const p = this.camera.toScreen(
      this.user.column * BLOCK_SIZE + BLOCK_SIZE / 2,
      this.user.row * BLOCK_SIZE + BLOCK_SIZE / 2
    );
    this.night.style.setProperty("--px", `${p.x}px`);
    this.night.style.setProperty("--py", `${p.y}px`);
    this.night.style.opacity = String(this.clock.darkness);
  }

  private inReach(column: number, row: number): boolean {
    return Math.max(Math.abs(column - this.user.column), Math.abs(row - this.user.row)) <= REACH;
  }

  /** The player clicked a cell of the world. */
  interact({ column, row, type }: CellClick): void {
    if (!this.alive) return;
    if (!this.inReach(column, row)) {
      this.hud.toast("Too far. Walk closer.");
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
        this.inventory.add("wood");
        playSound("bushRemove");
        break;
      case "stone":
        this.grid.clear(column, row);
        this.inventory.add("stone");
        playSound("hit");
        break;
      case "mountain":
        this.hud.toast("Solid rock. You can't break it.");
        break;
      case "grass":
        this.grid.dig(column, row);
        playSound("grassChange");
        break;
    }
  }

  /** The player tapped an item in the hotbar. */
  use(id: ItemId): void {
    if (!this.alive) return;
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
    this.hud.toast(config.name);
  }

  private catchAnimal(animal: Animal): void {
    if (!this.alive || animal.isDestroyed()) return;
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

  private setupControls(): void {
    window.addEventListener("keydown", (event: KeyboardEvent) => this.user.handleKey(event));

    // Keep the player in the middle when the screen size changes
    window.addEventListener("resize", () => this.user.updatePosition());

    // On-screen arrows for touch screens: tap to step, hold to keep walking
    document.querySelectorAll<HTMLButtonElement>("[data-dir]").forEach((button) => {
      const direction = button.dataset.dir as Direction;
      let timer: number | undefined;
      const stop = () => {
        if (timer) clearInterval(timer);
        timer = undefined;
      };
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        this.user.step(direction);
        stop();
        timer = window.setInterval(() => this.user.step(direction), 160);
      });
      ["pointerup", "pointerleave", "pointercancel"].forEach((name) => button.addEventListener(name, stop));
    });
  }
}

if (!import.meta.env?.VITEST) {
  document.addEventListener("DOMContentLoaded", () => {
    const game = new Game();
    game.initialize();
  });
}
