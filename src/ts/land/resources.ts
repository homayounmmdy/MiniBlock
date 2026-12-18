import { CLEARED_CELLS, STONE, WOOD } from "../../config/storage";
import { UpdateInventorySlot } from "../features/Inventoary";

export type Resource = "wood" | "stone";

const KEYS: Record<Resource, string> = { wood: WOOD, stone: STONE };

/** Wood and stone the player has gathered, kept in localStorage and shown in the inventory. */
export class Resources {
  private counts: Record<Resource, number> = { wood: 0, stone: 0 };

  load(): void {
    for (const resource of Object.keys(KEYS) as Resource[]) {
      const saved = parseInt(localStorage.getItem(KEYS[resource]) || "0", 10);
      this.counts[resource] = Number.isNaN(saved) ? 0 : saved;
      UpdateInventorySlot(this.counts[resource], resource);
    }
  }

  add(resource: Resource, amount = 1): void {
    this.counts[resource] += amount;
    localStorage.setItem(KEYS[resource], String(this.counts[resource]));
    UpdateInventorySlot(this.counts[resource], resource);
  }

  count(resource: Resource): number {
    return this.counts[resource];
  }
}

/** Cells whose tree or stone is gone, so the world remembers them between visits. */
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
