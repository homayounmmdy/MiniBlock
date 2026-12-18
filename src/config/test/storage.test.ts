import { describe, expect, it } from "vitest";
import { BEST_DAYS, BUSHES, CHICKEN, CLEARED_CELLS, COW, INVENTORY, SHEEP, STATS, STONE, TIME, WOOD, WORLD_SEED } from "../storage";

describe("local storage config", () => {
  const keys = { BUSHES, SHEEP, CHICKEN, COW, WOOD, STONE, TIME, WORLD_SEED, CLEARED_CELLS, INVENTORY, STATS, BEST_DAYS };

  it("it should define value for each constants", () => {
    Object.values(keys).forEach((key) => expect(key).toBeDefined());
  });

  it("should have the correct type", () => {
    Object.values(keys).forEach((key) => expect(typeof key).toBe("string"));
  });

  it("should not reuse a key", () => {
    expect(new Set(Object.values(keys)).size).toBe(Object.keys(keys).length);
  });
});
