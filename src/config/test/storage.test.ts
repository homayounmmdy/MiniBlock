import { describe, expect, it } from "vitest";
import { BUSHES, SHEEP, TIME } from "../storage";

describe("local storage config", () => {
  it("it should define value for each constants", () => {
    expect(BUSHES).toBeDefined();
    expect(SHEEP).toBeDefined();
    expect(TIME).toBeDefined();
  });

  it("should have the correct type", () => {
    expect(typeof BUSHES).toBe("string");
    expect(typeof SHEEP).toBe("string");
    expect(typeof TIME).toBe("string");
  });
});
