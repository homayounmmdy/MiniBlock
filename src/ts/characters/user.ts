import { BLOCK_SIZE } from "../../config/blocks";
import { playSound } from "../features/sounds";

export type Direction = "up" | "down" | "left" | "right";

const KEY_DIRECTIONS: Record<string, Direction> = {
  ArrowUp: "up",
  w: "up",
  W: "up",
  ArrowDown: "down",
  s: "down",
  S: "down",
  ArrowLeft: "left",
  a: "left",
  A: "left",
  ArrowRight: "right",
  d: "right",
  D: "right",
};

export class User {
  private blockElement: HTMLElement;
  column = 0;
  row = 0;
  private canStand: (column: number, row: number) => boolean;
  private onMove: (x: number, y: number) => void;

  constructor(
    blockElement: HTMLElement,
    canStand: (column: number, row: number) => boolean,
    onMove: (x: number, y: number) => void
  ) {
    this.blockElement = blockElement;
    this.canStand = canStand;
    this.onMove = onMove;

    // Add click event listener to the block
    this.blockElement.addEventListener("click", () => this.handleClick());
  }

  placeAt(column: number, row: number): void {
    this.column = column;
    this.row = row;
    this.updatePosition();
  }

  updatePosition(): void {
    const x = this.column * BLOCK_SIZE;
    const y = this.row * BLOCK_SIZE;
    this.blockElement.style.transform = `translate(${x}px, ${y}px)`;
    this.onMove(x, y);
  }

  /** Moves with the arrow keys or WASD. */
  handleKey(event: KeyboardEvent): void {
    const direction = KEY_DIRECTIONS[event.key];
    if (!direction) return;
    event.preventDefault();
    this.step(direction);
  }

  /** One step; water and the edge of the world block the way. */
  step(direction: Direction): void {
    const column = this.column + (direction === "left" ? -1 : direction === "right" ? 1 : 0);
    const row = this.row + (direction === "up" ? -1 : direction === "down" ? 1 : 0);
    if (!this.canStand(column, row)) return;
    this.column = column;
    this.row = row;
    this.updatePosition();
    playSound("move"); // Play movement sound
  }

  handleClick(): void {
    // Apply the filter style
    this.blockElement.style.filter =
      "brightness(50%) sepia(100%) saturate(1000%) hue-rotate(0deg)";

    // Play the click sound
    playSound("hit");

    setTimeout(() => {
      this.blockElement.style.filter = ""; // Reset the filter
    }, 3000); // 3000 milliseconds = 3 seconds
  }
}
