import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("../../features/sounds", () => ({ playSound: vi.fn() }));
vi.mock("../../features/sounds.ts", () => ({ playSound: vi.fn() }));
import { Grid } from "../grid";
import { Terrain } from "../../world/worldGen";
import { CLEARED_CELLS, STONE, WOOD } from "../../../config/storage";

// 3x2 world: tree, stone, mountain / grass, water, peak
const TERRAIN: Terrain[] = ["tree", "stone", "mountain", "grass", "water", "peak"];

const makeGrid = () => {
  const container = document.createElement("div");
  const grid = new Grid(container, 50, 3, 2);
  grid.create(TERRAIN);
  const cell = (i: number) => container.children[i] as HTMLElement;
  return { grid, cell };
};

describe("trees, stones and mountains on the grid", () => {
  beforeEach(() => {
    localStorage.clear();
    document.body.innerHTML = `
      <div class="slot wood" data-wood-count="0"><span class="wood-count">0</span></div>
      <div class="slot stone" data-stone-count="0"><span class="stone-count">0</span></div>`;
  });

  it("blocks the way at trees, stones, mountains and water", () => {
    const { grid } = makeGrid();
    expect(grid.isWalkable(0, 0)).toBe(false); // tree
    expect(grid.isWalkable(1, 0)).toBe(false); // stone
    expect(grid.isWalkable(2, 0)).toBe(false); // mountain
    expect(grid.isWalkable(1, 1)).toBe(false); // water
    expect(grid.isWalkable(2, 1)).toBe(false); // snowy peak
    expect(grid.typeAt(2, 1)).toBe("mountain");
  });

  it("gives wood for a tree and stone for a stone, and opens the way", () => {
    const { grid, cell } = makeGrid();
    grid.handleCellClick(cell(0));
    grid.handleCellClick(cell(1));
    expect(grid.isWalkable(0, 0)).toBe(true);
    expect(grid.isWalkable(1, 0)).toBe(true);
    expect(localStorage.getItem(WOOD)).toBe("1");
    expect(localStorage.getItem(STONE)).toBe("1");
    expect(document.querySelector(".wood-count")!.textContent).toBe("1");
    expect(document.querySelector(".stone-count")!.textContent).toBe("1");
  });

  it("cannot break a mountain", () => {
    const { grid, cell } = makeGrid();
    grid.handleCellClick(cell(2));
    expect(grid.typeAt(2, 0)).toBe("mountain");
    expect(grid.resources.count("stone")).toBe(0);
  });

  it("remembers taken trees and stones on the next visit", () => {
    const first = makeGrid();
    first.grid.handleCellClick(first.cell(0));
    expect(JSON.parse(localStorage.getItem(CLEARED_CELLS)!)).toEqual([0]);

    const again = makeGrid();
    expect(again.grid.isWalkable(0, 0)).toBe(true);
    expect(again.grid.typeAt(1, 0)).toBe("stone");
    expect(again.grid.resources.count("wood")).toBe(1);
  });
});
