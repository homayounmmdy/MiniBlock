import { describe, expect, it } from "vitest";
import { ANIMALS } from "../animals";

describe("animals config", () => {
  it("has sheep, chickens and cows", () => {
    expect(ANIMALS.map((a) => a.kind)).toEqual(["sheep", "chicken", "cow"]);
  });

  it("gives every animal a share between 0 and 1, a step time and some meat", () => {
    for (const animal of ANIMALS) {
      expect(animal.amount).toBeGreaterThan(0);
      expect(animal.amount).toBeLessThan(1);
      expect(animal.move).toBeGreaterThan(0);
      expect(animal.meat).toBeGreaterThan(0);
    }
  });
});
