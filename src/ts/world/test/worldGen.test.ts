import { describe, expect, it } from "vitest";
import { generateWaterMap, generateWorld, loadWorldSeed, reachableLandShare, seededRandom } from "../worldGen";
import { SPAWN_SAFE_RADIUS, WATER_LEVEL } from "../../../config/world";

describe("world generation", () => {
  it("gives the same world for the same seed", () => {
    expect(generateWaterMap(40, 30, 1234)).toEqual(generateWaterMap(40, 30, 1234));
  });

  it("gives a different world for another seed", () => {
    expect(generateWaterMap(40, 30, 1)).not.toEqual(generateWaterMap(40, 30, 2));
  });

  it("covers about WATER_LEVEL of the world with water", () => {
    const map = generateWaterMap(96, 96, 42);
    const share = map.filter(Boolean).length / map.length;
    expect(share).toBeGreaterThan(WATER_LEVEL - 0.05);
    expect(share).toBeLessThanOrEqual(WATER_LEVEL + 0.01);
  });

  it("keeps the start area dry", () => {
    const cols = 50;
    const rows = 50;
    for (const seed of [1, 2, 3, 99, 2024]) {
      const map = generateWaterMap(cols, rows, seed);
      for (let dy = -SPAWN_SAFE_RADIUS; dy <= SPAWN_SAFE_RADIUS; dy++) {
        for (let dx = -SPAWN_SAFE_RADIUS; dx <= SPAWN_SAFE_RADIUS; dx++) {
          expect(map[(25 + dy) * cols + 25 + dx]).toBe(false);
        }
      }
    }
  });

  it("seeded random stays between 0 and 1", () => {
    const random = seededRandom(7);
    for (let i = 0; i < 100; i++) {
      const v = random();
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThan(1);
    }
  });

  it("keeps the world seed in localStorage", () => {
    localStorage.clear();
    const first = loadWorldSeed("seed-test");
    expect(loadWorldSeed("seed-test")).toBe(first);
  });

  it("lets the player walk to most of the land", () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      expect(reachableLandShare(generateWorld(96, 96, seed), 96, 96)).toBeGreaterThanOrEqual(0.6);
    }
  });

  it("measures reachable land", () => {
    // 3x3 grid, start in the middle; the bottom-right corner is cut off by water
    expect(reachableLandShare([false, true, false, false, false, false, false, true, false], 3, 3)).toBe(1);
    expect(reachableLandShare([true, true, true, true, false, true, true, true, false], 3, 3)).toBe(0.5);
  });
});
