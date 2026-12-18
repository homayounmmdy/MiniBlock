import { beforeEach, describe, expect, it } from "vitest";
import { GameClock } from "../clock";
import { DAY_START, MINUTES_PER_SECOND } from "../../../config/survival";

describe("game clock", () => {
  beforeEach(() => localStorage.clear());

  it("starts a new game on day 1 in the morning", () => {
    const c = GameClock.load();
    expect(c.minutes).toBe(DAY_START);
    expect(c.day).toBe(1);
    expect(c.isNight).toBe(false);
  });

  it("ticks and is saved", () => {
    const c = GameClock.load();
    c.tick();
    expect(GameClock.load().minutes).toBe(DAY_START + MINUTES_PER_SECOND);
  });

  it("knows day, night, dusk and the label", () => {
    expect(new GameClock(12 * 60).darkness).toBe(0);
    expect(new GameClock(23 * 60).darkness).toBe(1);
    expect(new GameClock(23 * 60).isNight).toBe(true);
    expect(new GameClock(20 * 60 + 30).darkness).toBeCloseTo(0.5);
    expect(new GameClock(5 * 60 + 30).darkness).toBeCloseTo(0.5);
    expect(new GameClock(24 * 60 + 61).day).toBe(2);
    expect(new GameClock(24 * 60 + 61).label).toBe("01:01");
  });
});
