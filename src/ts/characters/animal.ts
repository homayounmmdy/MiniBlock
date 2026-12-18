import { BLOCK_SIZE } from "../../config/blocks";
import { ANIMAL_HEARING_DISTANCE, AnimalConfig, AnimalKind } from "../../config/animals";
import { SHEEP_SOUND } from "../../config/config";
import { UpdateInventorySlot } from "../features/Inventoary";
import { playSound } from "../features/sounds";

type Cell = { column: number; row: number };

/** A sheep, chicken or cow that wanders on dry land and can be caught by clicking it. */
export class Animal {
  private static caught: Record<string, number> = {};

  readonly config: AnimalConfig;
  private element: HTMLElement;
  private column: number;
  private row: number;
  private canStand: (column: number, row: number) => boolean;
  private playerCell: () => Cell;
  private movementInterval: number | undefined;
  private soundInterval: number | undefined;
  private destroyed = false;

  constructor(
    config: AnimalConfig,
    world: HTMLElement,
    start: Cell,
    canStand: (column: number, row: number) => boolean,
    playerCell: () => Cell
  ) {
    this.config = config;
    this.canStand = canStand;
    this.playerCell = playerCell;
    this.column = start.column;
    this.row = start.row;

    this.element = document.createElement("div");
    this.element.className = `animal ${config.kind}`;
    world.appendChild(this.element);
    this.updatePosition();

    this.element.addEventListener("click", () => this.handleClick());
    this.startMovement();
    if (config.sound) this.startSound();
  }

  private updatePosition(): void {
    this.element.style.transform = `translate(${this.column * BLOCK_SIZE}px, ${this.row * BLOCK_SIZE}px)`;
  }

  private startMovement(): void {
    // Start at a random moment so the animals do not all step together
    const delay = Math.random() * this.config.move;
    window.setTimeout(() => {
      if (this.destroyed) return;
      this.movementInterval = window.setInterval(() => this.wander(), this.config.move);
    }, delay);
  }

  /** One random step, never into water or out of the world. */
  wander(): void {
    const moves = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ];
    const [dx, dy] = moves[Math.floor(Math.random() * moves.length)];
    if (this.canStand(this.column + dx, this.row + dy)) {
      this.column += dx;
      this.row += dy;
      this.updatePosition();
    }
  }

  private startSound(): void {
    this.soundInterval = window.setInterval(() => {
      const player = this.playerCell();
      const distance = Math.max(Math.abs(player.column - this.column), Math.abs(player.row - this.row));
      if (distance <= ANIMAL_HEARING_DISTANCE && this.config.sound) playSound(this.config.sound);
    }, SHEEP_SOUND);
  }

  handleClick(): void {
    this.destroyed = true;
    this.stopAllIntervals();
    this.element.remove();
    playSound("hit");

    const kind = this.config.kind;
    Animal.caught[kind] = (Animal.caught[kind] ?? 0) + 1;
    localStorage.setItem(this.config.storageKey, String(Animal.caught[kind]));
    UpdateInventorySlot(Animal.caught[kind], kind);
  }

  stopAllIntervals(): void {
    if (this.movementInterval) clearInterval(this.movementInterval);
    if (this.soundInterval) clearInterval(this.soundInterval);
  }

  isDestroyed(): boolean {
    return this.destroyed;
  }

  get position(): Cell {
    return { column: this.column, row: this.row };
  }

  static loadCaught(config: AnimalConfig): number {
    const saved = parseInt(localStorage.getItem(config.storageKey) || "0", 10);
    Animal.caught[config.kind] = Number.isNaN(saved) ? 0 : saved;
    return Animal.caught[config.kind];
  }

  static caughtCount(kind: AnimalKind): number {
    return Animal.caught[kind] ?? 0;
  }
}
