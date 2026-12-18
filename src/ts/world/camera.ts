import { BLOCK_SIZE } from "../../config/blocks";

/**
 * Moves the whole world so the player stays in the middle of the screen,
 * without showing anything past the edges of the world.
 */
export class Camera {
  private world: HTMLElement;
  private worldWidth: number;
  private worldHeight: number;
  private offsetX = 0;
  private offsetY = 0;

  constructor(world: HTMLElement, columns: number, rows: number) {
    this.world = world;
    this.worldWidth = columns * BLOCK_SIZE;
    this.worldHeight = rows * BLOCK_SIZE;
  }

  follow(x: number, y: number): void {
    const viewW = window.innerWidth;
    const viewH = window.innerHeight;
    const clamp = (v: number, max: number) => (max <= 0 ? -max / 2 : Math.min(0, Math.max(-max, v)));
    this.offsetX = clamp(viewW / 2 - x - BLOCK_SIZE / 2, this.worldWidth - viewW);
    this.offsetY = clamp(viewH / 2 - y - BLOCK_SIZE / 2, this.worldHeight - viewH);
    this.world.style.transform = `translate(${this.offsetX}px, ${this.offsetY}px)`;
  }

  /** Where a point of the world is on the screen. */
  toScreen(x: number, y: number): { x: number; y: number } {
    return { x: x + this.offsetX, y: y + this.offsetY };
  }
}
