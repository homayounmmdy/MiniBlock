import { beforeEach, describe, expect, it } from "vitest";
import { Inventory } from "../inventory";
import { STONE, WOOD } from "../../../config/storage";

describe("inventory", () => {
  beforeEach(() => localStorage.clear());

  it("adds, removes and pays only when it can", () => {
    const inv = new Inventory();
    inv.add("wood", 3);
    inv.add("stone");
    expect(inv.remove("stone", 2)).toBe(false);
    expect(inv.pay({ wood: 2, stone: 1 })).toBe(true);
    expect(inv.pay({ wood: 2 })).toBe(false);
    expect([inv.count("wood"), inv.count("stone")]).toEqual([1, 0]);
  });

  it("lists what the player has in hotbar order", () => {
    const inv = new Inventory();
    inv.add("raw_meat");
    inv.add("wood");
    expect(inv.items().map((i) => i.id)).toEqual(["wood", "raw_meat"]);
  });

  it("loses half on death", () => {
    const inv = new Inventory();
    inv.add("wood", 5);
    inv.add("berries", 1);
    inv.loseHalf();
    expect([inv.count("wood"), inv.count("berries")]).toEqual([2, 0]);
  });

  it("is saved, and carries over wood and stone from before", () => {
    localStorage.setItem(WOOD, "4");
    localStorage.setItem(STONE, "2");
    const inv = Inventory.load();
    expect([inv.count("wood"), inv.count("stone")]).toEqual([4, 2]);
    inv.add("berries");
    expect(Inventory.load().count("berries")).toBe(1);
  });
});
