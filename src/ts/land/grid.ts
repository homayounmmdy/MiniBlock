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
import { playSound } from "../features/sounds.ts";
import { Terrain } from "../world/worldGen.ts";
import { Bush } from "./bush.ts";
import { Resources, loadClearedCells, saveClearedCells } from "./resources.ts";

// Cells a character cannot step on
const BLOCKING: CellType[] = ["water", "tree", "stone", "mountain"];

export class Grid {
  private container: HTMLElement;
  private blockSize: number;
  private cells: HTMLElement[];
  private bush: Bush;
  private cleared: Set<number> = new Set();
  readonly resources = new Resources();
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
    this.resources.load();
  }

  /** Builds the whole world from its terrain, one entry per cell. */
  create(terrain: Terrain[]) {
    this.container.style.gridTemplateColumns = `repeat(${this.columns}, ${this.blockSize}px)`;
    this.container.style.gridTemplateRows = `repeat(${this.rows}, ${this.blockSize}px)`;

    // Trees and stones the player already took stay gone
    this.cleared = loadClearedCells();

    const fragment = document.createDocumentFragment();
    for (let i = 0; i < this.columns * this.rows; i++) {
      let kind = terrain[i] ?? "grass";
      if ((kind === "tree" || kind === "stone") && this.cleared.has(i)) kind = "grass";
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
      if (target.classList.contains("grid-cell")) {
        this.handleCellClick(target);
      }
    });
  }

  /** The type of the cell, or undefined outside the world. */
  typeAt(column: number, row: number): CellType | undefined {
    if (column < 0 || row < 0 || column >= this.columns || row >= this.rows) return undefined;
    return this.cells[row * this.columns + column]?.dataset.type as CellType | undefined;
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
    const type: CellType = kind === "peak" ? "mountain" : kind;
    cell.dataset.type = type;
    if (type !== "grass") cell.classList.add(type);
    if (kind === "peak") cell.classList.add("peak");
    const images: Record<Terrain, string> = {
      grass: GRASS_BLOCK,
      water: WATER_BLOCK,
      tree: TREE_BLOCK,
      stone: STONE_BLOCK,
      mountain: MOUNTAIN_BLOCK,
      peak: MOUNTAIN_PEAK_BLOCK,
    };
    cell.style.backgroundImage = `url(${images[kind]})`;
    return cell;
  }

  private updateCellType(cell: HTMLElement, type: CellType) {
    try {
      cell.dataset.type = type;
      cell.classList.remove("tree", "stone");
      const imageUrl = type === "grass" ? GRASS_BLOCK : DIRT_BLOCK;
      if (!imageUrl) throw new Error(`Image URL for ${type} is not defined.`);
      cell.style.backgroundImage = `url(${imageUrl})`;
    } catch (error) {
      console.error("Failed to update cell type:", error);
    }
  }

  /** Takes a tree or stone away for good and gives its wood or stone to the player. */
  private gather(cell: HTMLElement, resource: "wood" | "stone") {
    this.updateCellType(cell, "grass");
    const index = parseInt(cell.dataset.index || "", 10);
    if (!Number.isNaN(index)) {
      this.cleared.add(index);
      saveClearedCells(this.cleared);
    }
    this.resources.add(resource);
  }

  handleCellClick(cell: HTMLElement) {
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
    } else if (cellType === "tree") {
      playSound("bushRemove");
      this.gather(cell, "wood");
    } else if (cellType === "stone") {
      playSound("hit");
      this.gather(cell, "stone");
    }
    // Mountains and water cannot be changed
  }
}
