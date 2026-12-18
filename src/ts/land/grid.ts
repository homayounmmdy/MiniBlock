import { DIRT_BLOCK, GRASS_BLOCK, WATER_BLOCK } from "../../config/blocks.ts";
import { GROW_GRASS_TIME } from "../../config/config.js";
import { CellType } from "../../types/types.ts";
import { playSound } from "../features/sounds.ts";
import { Bush } from "./bush.ts";

export class Grid {
  private container: HTMLElement;
  private blockSize: number;
  private cells: HTMLElement[];
  private bush: Bush;
  readonly columns: number;
  readonly rows: number;

  constructor(container: HTMLElement, blockSize: number, columns: number, rows: number) {
    this.container = container;
    this.blockSize = blockSize;
    this.columns = columns;
    this.rows = rows;
    this.cells = [];
    this.bush = new Bush(this.cells);

    this.bush.loadBushCount();
  }

  /** Builds the whole world; `water[i]` is true where cell i is water. */
  create(water: boolean[]) {
    this.container.style.gridTemplateColumns = `repeat(${this.columns}, ${this.blockSize}px)`;
    this.container.style.gridTemplateRows = `repeat(${this.rows}, ${this.blockSize}px)`;

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < this.columns * this.rows; i++) {
      const cell = this.createCell(water[i] ? "water" : "grass");
      fragment.appendChild(cell);
      this.cells.push(cell);
    }
    this.container.appendChild(fragment);

    this.container.style.width = `${this.columns * this.blockSize}px`;
    this.container.style.height = `${this.rows * this.blockSize}px`;

    // Add bushes covering a percentage of the land
    this.bush.addBushes();

    // Start timer to periodically add bushes
    this.bush.startBushTimer();

    // Use event delegation for cell clicks
    this.container.addEventListener("click", (event) => {
      const target = event.target as HTMLElement;
      if (target.classList.contains("grid-cell")) {
        this.handleCellClick(target);
      }
    });
  }

  /** True when a character can stand on this cell (inside the world and not water). */
  isWalkable(column: number, row: number): boolean {
    if (column < 0 || row < 0 || column >= this.columns || row >= this.rows) return false;
    return this.cells[row * this.columns + column]?.dataset.type !== "water";
  }

  /** A random cell characters can stand on. */
  randomWalkableCell(): { column: number; row: number } {
    for (let tries = 0; tries < 1000; tries++) {
      const column = Math.floor(Math.random() * this.columns);
      const row = Math.floor(Math.random() * this.rows);
      if (this.isWalkable(column, row)) return { column, row };
    }
    return { column: Math.floor(this.columns / 2), row: Math.floor(this.rows / 2) };
  }

  landCellCount(): number {
    return this.cells.filter((cell) => cell.dataset.type !== "water").length;
  }

  private createCell(type: "grass" | "water"): HTMLElement {
    const cell = document.createElement("div");
    cell.classList.add("grid-cell");
    if (type === "water") cell.classList.add("water");
    cell.dataset.type = type;
    cell.style.backgroundImage = `url(${type === "water" ? WATER_BLOCK : GRASS_BLOCK})`;
    return cell;
  }

  private updateCellType(cell: HTMLElement, type: CellType) {
    try {
      cell.dataset.type = type;
      const imageUrl = type === "grass" ? GRASS_BLOCK : DIRT_BLOCK;
      if (!imageUrl) throw new Error(`Image URL for ${type} is not defined.`);
      cell.style.backgroundImage = `url(${imageUrl})`;
    } catch (error) {
      console.error("Failed to update cell type:", error);
    }
  }

  private handleCellClick(cell: HTMLElement) {
    const cellType = cell.dataset.type as CellType;
    if (cellType === "grass") {
      this.updateCellType(cell, "solid");
      playSound("grassChange");

      setTimeout(() => {
        this.updateCellType(cell, "grass");
      }, GROW_GRASS_TIME);
    } else if (cellType === "bush") {
      this.updateCellType(cell, "grass");
      playSound("bushRemove");
      this.bush.incrementBushCount();
    }
  }
}
