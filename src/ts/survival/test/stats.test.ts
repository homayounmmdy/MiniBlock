import { beforeEach, describe, expect, it } from "vitest";
import { Stats } from "../stats";
import { DRINK, HUNGER_EVERY, MAX_STAT, STARVE_EVERY, THIRST_EVERY } from "../../../config/survival";

describe("health, hunger and thirst", () => {
  beforeEach(() => localStorage.clear());

  it("starts full", () => {
    const s = new Stats();
    expect([s.health, s.hunger, s.thirst]).toEqual([MAX_STAT, MAX_STAT, MAX_STAT]);
  });

  it("gets hungry and thirsty as time passes", () => {
    const s = new Stats();
    s.advance(HUNGER_EVERY * 2);
    expect(s.hunger).toBe(MAX_STAT - 2);
    expect(s.thirst).toBe(MAX_STAT - Math.floor((HUNGER_EVERY * 2) / THIRST_EVERY));
  });

  it("loses health when starving and dies at zero", () => {
    const s = new Stats();
    s.hunger = 0;
    s.advance(STARVE_EVERY * 3);
    expect(s.health).toBe(MAX_STAT - 3);
    s.advance(STARVE_EVERY * 100);
    expect(s.health).toBe(0);
    expect(s.isDead).toBe(true);
  });

  it("heals when well fed and watered", () => {
    const s = new Stats();
    s.health = 10;
    s.advance(10);
    expect(s.health).toBe(11);
  });

  it("eats and drinks, never past full", () => {
    const s = new Stats();
    s.hunger = 5;
    s.thirst = 5;
    s.eat({ hunger: 8, health: 2 });
    s.drink();
    expect(s.hunger).toBe(13);
    expect(s.thirst).toBe(5 + DRINK);
    s.eat({ hunger: 100 });
    expect(s.hunger).toBe(MAX_STAT);
  });

  it("is saved, and a dead save starts fresh", () => {
    const s = new Stats();
    s.damage(5);
    expect(Stats.load().health).toBe(MAX_STAT - 5);
    s.damage(100);
    expect(Stats.load().health).toBe(MAX_STAT);
  });
});
