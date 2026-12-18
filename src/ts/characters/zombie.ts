import { BLOCK_SIZE } from "../../config/blocks";
import { ZOMBIE_HEALTH } from "../../config/zombies";

type Cell = { column: number; row: number };

/** A zombie: walks toward the player at night and hits when next to them. */
export class Zombie {
  private element: HTMLElement;
  column: number;
  row: number;
  health = ZOMBIE_HEALTH;
  lastAttack = 0;
  private dead = false;

  constructor(world: HTMLElement, start: Cell, onClick: (zombie: Zombie) => void) {
    this.column = start.column;
    this.row = start.row;
    this.element = document.createElement("div");
    this.element.className = "zombie";
    world.appendChild(this.element);
    this.element.addEventListener("click", (event) => {
      event.stopPropagation();
      onClick(this);
    });
    this.updatePosition();
  }

  private updatePosition(): void {
    this.element.style.transform = `translate(${this.column * BLOCK_SIZE}px, ${this.row * BLOCK_SIZE}px)`;
  }

  /** Blocks between the zombie and a cell, counting only straight steps. */
  distanceTo(cell: Cell): number {
    return Math.abs(cell.column - this.column) + Math.abs(cell.row - this.row);
  }

  /** One step toward the target, on a cell `canStep` allows; stays put when it can't get closer. */
  stepToward(target: Cell, canStep: (column: number, row: number) => boolean): void {
    const now = this.distanceTo(target);
    const moves = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
    ]
      .map(([dx, dy]) => ({ column: this.column + dx, row: this.row + dy }))
      .filter((c) => canStep(c.column, c.row))
      .map((c) => ({ ...c, d: Math.abs(target.column - c.column) + Math.abs(target.row - c.row) }))
      .filter((c) => c.d < now || (c.d === now && Math.random() < 0.3))
      .sort((a, b) => a.d - b.d);
    if (!moves.length) return;
    // Mostly the best step, sometimes the other good one, so zombies get around corners
    const pick = moves.length > 1 && Math.random() < 0.25 ? moves[1] : moves[0];
    this.moveTo(pick);
  }

  moveTo(cell: Cell): void {
    this.column = cell.column;
    this.row = cell.row;
    this.updatePosition();
  }

  /** Takes a hit; true when it dies. */
  hit(damage: number): boolean {
    this.health -= damage;
    this.element.classList.remove("hurt");
    void this.element.offsetWidth;
    this.element.classList.add("hurt");
    if (this.health <= 0) this.remove("dies");
    return this.dead;
  }

  /** Leaves the world: killed, or burnt by the morning sun. */
  remove(how: "dies" | "burns" = "dies"): void {
    if (this.dead) return;
    this.dead = true;
    this.element.classList.add(how);
    window.setTimeout(() => this.element.remove(), 500);
  }

  get isDead(): boolean {
    return this.dead;
  }
}
