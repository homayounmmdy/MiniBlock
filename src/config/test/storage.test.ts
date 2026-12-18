import { describe, expect, it } from "vitest";
import { BUSHES, CHICKEN, COW, SHEEP, TIME, WORLD_SEED } from "../storage";

describe("local storage config", () => {
  const keys = { BUSHES, SHEEP, CHICKEN, COW, TIME, WORLD_SEED };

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
