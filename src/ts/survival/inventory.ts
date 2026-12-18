import { ITEMS, ItemId } from "../../config/items";
import { INVENTORY, STONE, WOOD } from "../../config/storage";

export type Cost = Partial<Record<ItemId, number>>;

/** What the player carries, saved between visits. */
export class Inventory {
  private counts = new Map<ItemId, number>();
  private listeners: (() => void)[] = [];

  onChange(listener: () => void): void {
    this.listeners.push(listener);
  }

  private changed(): void {
    this.save();
    this.listeners.forEach((l) => l());
  }

  count(id: ItemId): number {
    return this.counts.get(id) ?? 0;
  }

  add(id: ItemId, amount = 1): void {
    this.counts.set(id, this.count(id) + amount);
    this.changed();
  }

  /** Takes items away; false (and nothing taken) when there are not enough. */
  remove(id: ItemId, amount = 1): boolean {
    if (this.count(id) < amount) return false;
    this.counts.set(id, this.count(id) - amount);
    this.changed();
    return true;
  }

  has(cost: Cost): boolean {
    return Object.entries(cost).every(([id, n]) => this.count(id as ItemId) >= (n ?? 0));
  }

  /** Pays a cost; false (and nothing taken) when it cannot be paid. */
  pay(cost: Cost): boolean {
    if (!this.has(cost)) return false;
    for (const [id, n] of Object.entries(cost)) this.counts.set(id as ItemId, this.count(id as ItemId) - (n ?? 0));
    this.changed();
    return true;
  }

  /** Items the player has, in hotbar order. */
  items(): { id: ItemId; count: number }[] {
    return ITEMS.map((i) => ({ id: i.id, count: this.count(i.id) })).filter((i) => i.count > 0);
  }

  /** Loses half of everything (rounded up), as when the player dies. */
  loseHalf(): void {
    for (const [id, n] of this.counts) this.counts.set(id, Math.floor(n / 2));
    this.changed();
  }

  save(): void {
    localStorage.setItem(INVENTORY, JSON.stringify(Object.fromEntries(this.counts)));
  }

  static load(): Inventory {
    const inventory = new Inventory();
    const known = new Set(ITEMS.map((i) => i.id));
    try {
      const saved = localStorage.getItem(INVENTORY);
      if (saved) {
        for (const [id, n] of Object.entries(JSON.parse(saved))) {
          if (known.has(id as ItemId) && Number.isFinite(n)) inventory.counts.set(id as ItemId, Number(n));
        }
      } else {
        // Wood and stone gathered before the survival update carry over
        for (const [id, key] of [["wood", WOOD], ["stone", STONE]] as const) {
          const n = parseInt(localStorage.getItem(key) || "0", 10);
          if (n > 0) inventory.counts.set(id, n);
        }
      }
    } catch {
      // A broken save starts empty
    }
    return inventory;
  }
}
