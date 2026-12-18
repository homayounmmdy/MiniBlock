import { describe, expect, it } from "vitest";
import { BLOCK_SIZE, BUSH_BLOCK, DIRT_BLOCK, GRASS_BLOCK, WATER_BLOCK } from "../blocks";

describe("Block  Config", () => {
  it("should have correct BLOCK_SIZE", () => {
    expect(BLOCK_SIZE).toBe(50);
    expect(typeof BLOCK_SIZE).toBe("number");
  });

  it("should have correct image path", () => {
    expect(DIRT_BLOCK).toBe("images/dirt.webp");
    expect(GRASS_BLOCK).toBe("images/grass.webp");
    expect(BUSH_BLOCK).toBe("images/bush.webp");
    expect(WATER_BLOCK).toBe("images/water.webp");

    expect(typeof DIRT_BLOCK).toBe("string");
    expect(typeof GRASS_BLOCK).toBe("string");
    expect(typeof BUSH_BLOCK).toBe("string");
  });
});
