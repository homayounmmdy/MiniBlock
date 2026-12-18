import { BLOCK_SIZE } from "../config/blocks.ts";
import { ADD_BUSH_SHEEP } from "../config/config.ts";
import { ANIMALS, AnimalConfig } from "../config/animals.ts";
import { WORLD_SEED } from "../config/storage.ts";
import { WORLD_COLUMNS, WORLD_ROWS } from "../config/world.ts";
import { Animal } from "./characters/animal.ts";
import { Direction, User } from "./characters/user.ts";
import { SoundController } from "./Controller/soundController.ts";
import { UpdateInventorySlot } from "./features/Inventoary.ts";
import { Grid } from "./land/grid.ts";
import { Camera } from "./world/camera.ts";
import { generateTerrain, loadWorldSeed } from "./world/worldGen.ts";
import "./features/time.ts";

class Game {
  private world: HTMLElement;
  private grid: Grid;
  private user: User;
  private camera: Camera;
  private animals: Animal[] = [];

  constructor() {
    this.world = document.getElementById("world") as HTMLElement;
    const gridContainer = document.getElementById("gridContainer") as HTMLElement;
    const userElement = document.getElementById("user") as HTMLElement;

    this.grid = new Grid(gridContainer, BLOCK_SIZE, WORLD_COLUMNS, WORLD_ROWS);
    this.camera = new Camera(this.world, WORLD_COLUMNS, WORLD_ROWS);
    this.user = new User(
      userElement,
      (column, row) => this.grid.isWalkable(column, row),
      (x, y) => this.camera.follow(x, y)
    );
  }

  initialize(): void {
    const seed = loadWorldSeed(WORLD_SEED);
    this.grid.create(generateTerrain(WORLD_COLUMNS, WORLD_ROWS, seed));
    this.user.placeAt(Math.floor(WORLD_COLUMNS / 2), Math.floor(WORLD_ROWS / 2));

    for (const config of ANIMALS) {
      UpdateInventorySlot(Animal.loadCaught(config), config.kind);
    }
    this.manageAnimals();

    // Periodically bring the animals back up to their numbers
    setInterval(() => this.manageAnimals(), ADD_BUSH_SHEEP);

    this.setupControls();

    SoundController.initialize("soundToggle", "soundIcon");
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
            () => ({ column: this.user.column, row: this.user.row })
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

document.addEventListener("DOMContentLoaded", () => {
  const game = new Game();
  game.initialize();
});
