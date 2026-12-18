import { CLEARED_CELLS } from "../../config/storage";

/** Cells whose tree, stone or rock is gone, so the world remembers them between visits. */
export function loadClearedCells(): Set<number> {
  try {
    const list = JSON.parse(localStorage.getItem(CLEARED_CELLS) || "[]");
    return new Set(Array.isArray(list) ? list.filter((n) => Number.isInteger(n)) : []);
  } catch {
    return new Set();
  }
}

export function saveClearedCells(cells: Set<number>): void {
  localStorage.setItem(CLEARED_CELLS, JSON.stringify([...cells]));
}
