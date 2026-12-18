import {
  DRINK,
  HUNGER_EVERY,
  MAX_STAT,
  REGEN_EVERY,
  REGEN_MIN,
  STARVE_EVERY,
  THIRST_EVERY,
} from "../../config/survival";
import { STATS } from "../../config/storage";

type Saved = { health: number; hunger: number; thirst: number };

const clamp = (v: number) => Math.max(0, Math.min(MAX_STAT, v));

/** The player's health, hunger and thirst. */
export class Stats {
  health = MAX_STAT;
  hunger = MAX_STAT;
  thirst = MAX_STAT;
  // Game minutes since each stat last changed on its own
  private hungerClock = 0;
  private thirstClock = 0;
  private healthClock = 0;
  private listeners: (() => void)[] = [];

  onChange(listener: () => void): void {
    this.listeners.push(listener);
  }

  private changed(): void {
    this.save();
    this.listeners.forEach((l) => l());
  }

  /** Lets `minutes` of game time pass. */
  advance(minutes: number): void {
    if (this.isDead) return;
    this.hungerClock += minutes;
    this.thirstClock += minutes;
    this.healthClock += minutes;

    while (this.hungerClock >= HUNGER_EVERY) {
      this.hungerClock -= HUNGER_EVERY;
      this.hunger = clamp(this.hunger - 1);
    }
    while (this.thirstClock >= THIRST_EVERY) {
      this.thirstClock -= THIRST_EVERY;
      this.thirst = clamp(this.thirst - 1);
    }

    const starving = this.hunger === 0 || this.thirst === 0;
    const healing = this.hunger >= REGEN_MIN && this.thirst >= REGEN_MIN;
    const every = starving ? STARVE_EVERY : REGEN_EVERY;
    while (this.healthClock >= every) {
      this.healthClock -= every;
      if (starving) this.health = clamp(this.health - 1);
      else if (healing) this.health = clamp(this.health + 1);
    }
    this.changed();
  }

  eat(food: { hunger: number; thirst?: number; health?: number }): void {
    this.hunger = clamp(this.hunger + food.hunger);
    this.thirst = clamp(this.thirst + (food.thirst ?? 0));
    this.health = clamp(this.health + (food.health ?? 0));
    this.changed();
  }

  drink(): void {
    this.thirst = clamp(this.thirst + DRINK);
    this.changed();
  }

  damage(amount: number): void {
    this.health = clamp(this.health - amount);
    this.changed();
  }

  get isDead(): boolean {
    return this.health <= 0;
  }

  get isFull(): boolean {
    return this.hunger >= MAX_STAT;
  }

  reset(): void {
    this.health = this.hunger = this.thirst = MAX_STAT;
    this.hungerClock = this.thirstClock = this.healthClock = 0;
    this.changed();
  }

  save(): void {
    const saved: Saved = { health: this.health, hunger: this.hunger, thirst: this.thirst };
    localStorage.setItem(STATS, JSON.stringify(saved));
  }

  static load(): Stats {
    const stats = new Stats();
    try {
      const saved = JSON.parse(localStorage.getItem(STATS) || "null") as Saved | null;
      if (saved && saved.health > 0) {
        stats.health = clamp(saved.health);
        stats.hunger = clamp(saved.hunger);
        stats.thirst = clamp(saved.thirst);
      }
    } catch {
      // A broken save starts fresh
    }
    return stats;
  }
}
