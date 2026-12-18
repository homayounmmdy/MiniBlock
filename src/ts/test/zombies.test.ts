import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("../features/sounds.ts", () => ({ playSound: vi.fn() }));
vi.mock("../features/sounds", () => ({ playSound: vi.fn() }));
import { Game } from "../game";
import { CENTER, mountPage, terrainWith } from "./helpers";
import { MAX_STAT } from "../../config/survival";
import { CAMPFIRE_SAFE, ZOMBIE_ATTACK_EVERY, ZOMBIE_DAMAGE, ZOMBIE_SPAWN_MIN } from "../../config/zombies";
import { ZOMBIES_KILLED } from "../../config/storage";

const NIGHT = 24 * 60 + 23 * 60;
const MORNING = 2 * 24 * 60 + 7 * 60;

const setup = () => {
  mountPage();
  const game = new Game();
  game.grid.create(terrainWith([]));
  game.user.placeAt(CENTER.column, CENTER.row);
  game.clock.minutes = NIGHT;
  return game;
};

describe("zombies", () => {
  beforeEach(() => localStorage.clear());

  it("come out at night, out of sight, and only up to tonight's limit", () => {
    const game = setup();
    for (let i = 0; i < 200; i++) game.updateZombies();
    expect(game.zombies.length).toBe(game.zombieLimit);
    for (const z of game.zombies) {
      expect(Math.max(Math.abs(z.column - CENTER.column), Math.abs(z.row - CENTER.row))).toBeGreaterThanOrEqual(
        ZOMBIE_SPAWN_MIN - 1
      );
    }
  });

  it("never come out in daylight, and burn away at dawn", () => {
    const game = setup();
    game.clock.minutes = MORNING;
    for (let i = 0; i < 50; i++) game.updateZombies();
    expect(game.zombies.length).toBe(0);
    game.clock.minutes = NIGHT;
    game.spawnZombie();
    game.clock.minutes = MORNING;
    game.updateZombies();
    expect(game.zombies.length).toBe(0);
  });

  it("walk to the player and attack when next to them", () => {
    const game = setup();
    const z = game.spawnZombie()!;
    let now = 0;
    for (let i = 0; i < 40 && z.distanceTo(game.user) > 1; i++) game.moveZombies((now += 700));
    expect(z.distanceTo(game.user)).toBe(1);
    game.moveZombies((now += ZOMBIE_ATTACK_EVERY));
    expect(game.stats.health).toBe(MAX_STAT - ZOMBIE_DAMAGE);
    game.moveZombies(now + 10);
    expect(game.stats.health).toBe(MAX_STAT - ZOMBIE_DAMAGE);
  });

  it("can kill the player", () => {
    const game = setup();
    game.stats.health = ZOMBIE_DAMAGE;
    const z = game.spawnZombie()!;
    z.moveTo({ column: CENTER.column + 1, row: CENTER.row });
    game.moveZombies(10_000);
    expect(game.alive).toBe(false);
    expect(document.querySelector(".death-card")!.textContent).toContain("zombie");
  });

  it("stay away from campfires", () => {
    const game = setup();
    game.grid.place(CENTER.column + 1, CENTER.row, "campfire");
    for (let i = 0; i < 300; i++) game.updateZombies();
    let now = 0;
    for (let i = 0; i < 60; i++) game.moveZombies((now += 700));
    for (const z of game.zombies) {
      expect(Math.max(Math.abs(z.column - CENTER.column - 1), Math.abs(z.row - CENTER.row))).toBeGreaterThan(CAMPFIRE_SAFE);
    }
    expect(game.stats.health).toBe(MAX_STAT);
  });

  it("take 6 punches or 2 sword hits, and count toward your kills", () => {
    const game = setup();
    const a = game.spawnZombie()!;
    a.moveTo({ column: CENTER.column + 2, row: CENTER.row });
    for (let i = 0; i < 5; i++) {
      a.moveTo({ column: CENTER.column + 1, row: CENTER.row });
      game.hitZombie(a);
    }
    expect(a.isDead).toBe(false);
    a.moveTo({ column: CENTER.column + 1, row: CENTER.row });
    game.hitZombie(a);
    expect(a.isDead).toBe(true);

    game.inventory.add("sword");
    const b = game.spawnZombie()!;
    b.moveTo({ column: CENTER.column, row: CENTER.row - 1 });
    game.hitZombie(b);
    b.moveTo({ column: CENTER.column, row: CENTER.row - 1 });
    game.hitZombie(b);
    expect(b.isDead).toBe(true);
    expect(localStorage.getItem(ZOMBIES_KILLED)).toBe("2");
  });

  it("block the player's way", () => {
    const game = setup();
    const z = game.spawnZombie()!;
    z.moveTo({ column: CENTER.column + 1, row: CENTER.row });
    game.user.step("right");
    expect(game.user.column).toBe(CENTER.column);
  });
});
