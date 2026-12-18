import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("../features/sounds.ts", () => ({ playSound: vi.fn() }));
vi.mock("../features/sounds", () => ({ playSound: vi.fn() }));
import { Game } from "../game";
import { CENTER, mountPage, terrainWith } from "./helpers";
import { CLEARED_CELLS } from "../../config/storage";
import { DRINK, MAX_STAT } from "../../config/survival";
import { WORLD_COLUMNS } from "../../config/world";

const setup = (cells: Parameters<typeof terrainWith>[0]) => {
  mountPage();
  const game = new Game();
  game.grid.create(terrainWith(cells));
  game.user.placeAt(CENTER.column, CENTER.row);
  const at = (dx: number, dy: number) => ({ column: CENTER.column + dx, row: CENTER.row + dy });
  const click = (dx: number, dy: number) =>
    game.grid.click(game.grid.cellAt(CENTER.column + dx, CENTER.row + dy)!);
  return { game, at, click };
};

describe("survival", () => {
  beforeEach(() => localStorage.clear());

  it("gathers wood and stone, which open the way and stay gone", () => {
    const { game, click, at } = setup([[1, 0, "tree"], [0, 1, "stone"]]);
    expect(game.grid.isWalkable(at(1, 0).column, at(1, 0).row)).toBe(false);
    click(1, 0);
    click(0, 1);
    expect(game.inventory.count("wood")).toBe(1);
    expect(game.inventory.count("stone")).toBe(1);
    expect(game.grid.isWalkable(at(1, 0).column, at(1, 0).row)).toBe(true);
    expect(JSON.parse(localStorage.getItem(CLEARED_CELLS)!)).toContain(CENTER.row * WORLD_COLUMNS + CENTER.column + 1);
  });

  it("only reaches two blocks away", () => {
    const { game, click } = setup([[3, 0, "tree"], [2, 2, "tree"]]);
    click(3, 0);
    expect(game.inventory.count("wood")).toBe(0);
    click(2, 2);
    expect(game.inventory.count("wood")).toBe(1);
  });

  it("drinks from water and picks berries from bushes", () => {
    const { game, click } = setup([[-1, 0, "water"]]);
    game.stats.thirst = 5;
    click(-1, 0);
    expect(game.stats.thirst).toBe(5 + DRINK);

    const bush = game.grid.cellAt(CENTER.column, CENTER.row - 1)!;
    bush.dataset.type = "bush";
    click(0, -1);
    expect(game.inventory.count("berries")).toBe(1);
  });

  it("cannot break mountains", () => {
    const { game, click, at } = setup([[1, 0, "mountain"]]);
    click(1, 0);
    expect(game.grid.typeAt(at(1, 0).column, at(1, 0).row)).toBe("mountain");
  });

  it("eats food from the hotbar", () => {
    const { game } = setup([]);
    game.stats.hunger = 4;
    game.inventory.add("cooked_meat");
    (document.querySelector('[data-item="cooked_meat"]') as HTMLElement).click();
    expect(game.stats.hunger).toBe(12);
    expect(game.inventory.count("cooked_meat")).toBe(0);
  });

  it("dies of hunger, then respawns with full stats and half the items", () => {
    const { game } = setup([]);
    game.inventory.add("wood", 4);
    game.stats.hunger = 0;
    game.stats.health = 1;
    for (let i = 0; i < 10 && game.alive; i++) game.tick();
    expect(game.alive).toBe(false);
    expect(document.getElementById("death")!.classList.contains("show")).toBe(true);
    (document.querySelector(".respawn") as HTMLElement).click();
    expect(game.stats.health).toBe(MAX_STAT);
    expect(game.inventory.count("wood")).toBe(2);
  });
});
