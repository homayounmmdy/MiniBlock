import { describe, expect, it } from "vitest";
import { generateTerrain, generateWorld, reachableLandShare } from "../worldGen";
import { MOUNTAIN_LEVEL, SPAWN_SAFE_RADIUS } from "../../../config/world";

const share = (terrain: string[], kinds: string[]) =>
  terrain.filter((t) => kinds.includes(t)).length / terrain.length;

describe("terrain: trees, stones and mountains", () => {
  it("gives the same terrain for the same seed", () => {
    expect(generateTerrain(60, 60, 77)).toEqual(generateTerrain(60, 60, 77));
  });

  it("keeps the lakes where the water map puts them", () => {
    const terrain = generateTerrain(96, 96, 5);
    const water = generateWorld(96, 96, 5);
    terrain.forEach((t, i) => expect(t === "water").toBe(water[i]));
  });

  it("has mountains with snowy peaks, stones and trees", () => {
    for (const seed of [1, 2, 3, 4]) {
      const terrain = generateTerrain(96, 96, seed);
      expect(share(terrain, ["mountain", "peak"])).toBeGreaterThan(0.01);
      expect(share(terrain, ["mountain", "peak"])).toBeLessThanOrEqual(MOUNTAIN_LEVEL);
      expect(terrain).toContain("peak");
      expect(share(terrain, ["stone"])).toBeGreaterThan(0.005);
      expect(share(terrain, ["tree"])).toBeGreaterThan(0.04);
      expect(share(terrain, ["grass"])).toBeGreaterThan(0.25);
    }
  });

  it("puts most stones next to the mountains", () => {
    const columns = 96;
    const terrain = generateTerrain(columns, 96, 3);
    const nearMountain = (i: number) => {
      const x = i % columns;
      const y = Math.floor(i / columns);
      for (let dy = -3; dy <= 3; dy++)
        for (let dx = -3; dx <= 3; dx++) {
          const t = terrain[(y + dy) * columns + x + dx];
          if (x + dx >= 0 && x + dx < columns && (t === "mountain" || t === "peak")) return true;
        }
      return false;
    };
    const stones = terrain.map((t, i) => (t === "stone" ? i : -1)).filter((i) => i >= 0);
    expect(stones.filter(nearMountain).length / stones.length).toBeGreaterThan(0.5);
  });

  it("leaves the start point clear and never walls it in with mountains", () => {
    const columns = 96;
    const rows = 96;
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const terrain = generateTerrain(columns, rows, seed);
      for (let dy = -SPAWN_SAFE_RADIUS; dy <= SPAWN_SAFE_RADIUS; dy++)
        for (let dx = -SPAWN_SAFE_RADIUS; dx <= SPAWN_SAFE_RADIUS; dx++) {
          const t = terrain[(48 + dy) * columns + 48 + dx];
          expect(["water", "mountain", "peak"]).not.toContain(t);
        }
      expect(terrain[48 * columns + 48]).toBe("grass");
      const blocked = terrain.map((t) => t === "water" || t === "mountain" || t === "peak");
      expect(reachableLandShare(blocked, columns, rows)).toBeGreaterThanOrEqual(0.6);
    }
  });
});
