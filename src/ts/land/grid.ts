import {
  DIRT_BLOCK,
  GRASS_BLOCK,
  MOUNTAIN_BLOCK,
  MOUNTAIN_PEAK_BLOCK,
  STONE_BLOCK,
  TREE_BLOCK,
  WATER_BLOCK,
} from "../../config/blocks.ts";
import { GROW_GRASS_TIME } from "../../config/config.js";
import { CellType } from "../../types/types.ts";
import { Terrain } from "../world/worldGen.ts";
import { Bush } from "./bush.ts";
import { loadClearedCells, saveClearedCells } from "./cleared.ts";

// Cells a character cannot step on
const BLOCKING: CellType[] = ["water", "tree", "stone", "mountain"];

const IMAGES: Record<string, string> = {
  grass: GRASS_BLOCK,
  solid: DIRT_BLOCK,
  water: WATER_BLOCK,
  tree: TREE_BLOCK,
  stone: STONE_BLOCK,
  mountain: MOUNTAIN_BLOCK,
  peak: MOUNTAIN_PEAK_BLOCK,
};

export type CellClick = { index: number; column: number; row: number; type: CellType };

export class Grid {
  private container: HTMLElement;
  private blockSize: number;
  private cells: HTMLElement[];
  private bush: Bush;
  private cleared: Set<number> = new Set();
  readonly columns: number;
  readonly rows: number;
  /** Called when the player clicks a cell; the game decides what happens. */
  onCellClick: (click: CellClick) => void = () => {};

  constructor(container: HTMLElement, blockSize: number, columns: number, rows: number) {
    this.container = container;
    this.blockSize = blockSize;
    this.columns = columns;
    this.rows = rows;
    this.cells = [];
    this.bush = new Bush(this.cells);
  }

  /** Builds the whole world from its terrain, one entry per cell. */
  create(terrain: Terrain[]) {
    this.container.style.gridTemplateColumns = `repeat(${this.columns}, ${this.blockSize}px)`;
    this.container.style.gridTemplateRows = `repeat(${this.rows}, ${this.blockSize}px)`;

    // Trees, stones and rock the player already took stay gone
    this.cleared = loadClearedCells();

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < this.columns * this.rows; i++) {
      let kind = terrain[i] ?? "grass";
      if (kind !== "water" && this.cleared.has(i)) kind = "grass";
      const cell = this.createCell(kind);
      cell.dataset.index = String(i);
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
      if (target.classList.contains("grid-cell")) this.click(target);
    });
  }

  /** Clicks a cell, as the player would. */
  click(cell: HTMLElement): void {
    const index = parseInt(cell.dataset.index || "", 10);
    if (Number.isNaN(index)) return;
    this.onCellClick({
      index,
      column: index % this.columns,
      row: Math.floor(index / this.columns),
      type: cell.dataset.type as CellType,
    });
  }

  cellAt(column: number, row: number): HTMLElement | undefined {
    if (column < 0 || row < 0 || column >= this.columns || row >= this.rows) return undefined;
    return this.cells[row * this.columns + column];
  }

  /** The type of the cell, or undefined outside the world. */
  typeAt(column: number, row: number): CellType | undefined {
    return this.cellAt(column, row)?.dataset.type as CellType | undefined;
  }

  /** True when a character can stand on this cell: inside the world, not water, a tree, a stone or a mountain. */
  isWalkable(column: number, row: number): boolean {
    const type = this.typeAt(column, row);
    return type !== undefined && !BLOCKING.includes(type);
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
    return this.cells.filter((cell) => !BLOCKING.includes(cell.dataset.type as CellType)).length;
  }

  private createCell(kind: Terrain): HTMLElement {
    const cell = document.createElement("div");
    cell.classList.add("grid-cell");
    this.paint(cell, kind === "peak" ? "mountain" : kind, kind === "peak");
    return cell;
  }

  private paint(cell: HTMLElement, type: CellType, peak = false): void {
    cell.dataset.type = type;
    cell.className = "grid-cell";
    if (type !== "grass") cell.classList.add(type);
    if (peak) cell.classList.add("peak");
    cell.style.backgroundImage = `url(${IMAGES[peak ? "peak" : type] ?? GRASS_BLOCK})`;
  }

  /** Changes what stands on a cell. */
  setType(column: number, row: number, type: CellType): void {
    const cell = this.cellAt(column, row);
    if (cell) this.paint(cell, type);
  }

  /** Takes a tree, stone or rock away for good, leaving grass. */
  clear(column: number, row: number): void {
    this.setType(column, row, "grass");
    this.cleared.add(row * this.columns + column);
    saveClearedCells(this.cleared);
  }

  /** Digs grass down to dirt, which grows back after a while. */
  dig(column: number, row: number): void {
    this.setType(column, row, "solid");
    setTimeout(() => {
      if (this.typeAt(column, row) === "solid") this.setType(column, row, "grass");
    }, GROW_GRASS_TIME);
  }
}
