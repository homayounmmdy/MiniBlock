import { describe, expect, it } from "vitest";
import { ANIMALS } from "../animals";

describe("animals config", () => {
  it("has sheep, chickens and cows", () => {
    expect(ANIMALS.map((a) => a.kind)).toEqual(["sheep", "chicken", "cow"]);
  });

  it("gives every animal a share between 0 and 1, a step time and its own storage key", () => {
    for (const animal of ANIMALS) {
      expect(animal.amount).toBeGreaterThan(0);
      expect(animal.amount).toBeLessThan(1);
      expect(animal.move).toBeGreaterThan(0);
    }
    expect(new Set(ANIMALS.map((a) => a.storageKey)).size).toBe(ANIMALS.length);
  });
});
