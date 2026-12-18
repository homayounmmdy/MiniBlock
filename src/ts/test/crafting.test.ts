import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("../features/sounds.ts", () => ({ playSound: vi.fn() }));
vi.mock("../features/sounds", () => ({ playSound: vi.fn() }));
import { Game } from "../game";
import { CENTER, mountPage, terrainWith } from "./helpers";
import { RECIPES } from "../../config/recipes";
import { PLACED_BLOCKS } from "../../config/storage";

const recipe = (id: string) => RECIPES.find((r) => r.makes === id)!;

const setup = (cells: Parameters<typeof terrainWith>[0] = []) => {
  mountPage();
  document.body.insertAdjacentHTML("beforeend", `<button id="craftToggle"></button><div id="craftPanel"></div>`);
  const game = new Game();
  game.grid.create(terrainWith(cells));
  game.user.placeAt(CENTER.column, CENTER.row);
  const at = (dx: number, dy: number) => ({ column: CENTER.column + dx, row: CENTER.row + dy });
  const typeAt = (dx: number, dy: number) => game.grid.typeAt(at(dx, dy).column, at(dx, dy).row);
  const click = (dx: number, dy: number) =>
    game.grid.click(game.grid.cellAt(CENTER.column + dx, CENTER.row + dy)!);
  return { game, typeAt, click };
};

describe("crafting and building", () => {
  beforeEach(() => localStorage.clear());

  it("crafts only with enough materials, from the crafting panel", () => {
    const { game } = setup();
    game.inventory.add("wood", 3);
    game.inventory.add("stone", 1);
    document.getElementById("craftToggle")!.click();
    const axeButton = () => document.querySelector<HTMLButtonElement>('[data-recipe="0"]')!;
    expect(axeButton().disabled).toBe(true);
    game.inventory.add("stone", 1);
    expect(axeButton().disabled).toBe(false);
    axeButton().click();
    expect(game.inventory.count("axe")).toBe(1);
    expect(game.inventory.count("wood")).toBe(0);
    expect(axeButton().textContent).toBe("Owned");
  });

  it("an axe gives 2 wood per tree, a pickaxe mines mountains", () => {
    const { game, click, typeAt } = setup([[1, 0, "tree"], [0, 1, "mountain"], [-1, 0, "stone"]]);
    game.inventory.add("axe");
    click(1, 0);
    expect(game.inventory.count("wood")).toBe(2);
    click(0, 1);
    expect(typeAt(0, 1)).toBe("mountain");
    game.inventory.add("pickaxe");
    click(0, 1);
    click(-1, 0);
    expect(typeAt(0, 1)).toBe("grass");
    expect(game.inventory.count("stone")).toBe(3);
  });

  it("builds a campfire that cooks meat and stays after a reload", () => {
    const { game, click, typeAt } = setup();
    game.craft({ ...recipe("campfire") });
    expect(game.inventory.count("campfire")).toBe(0);
    game.inventory.add("wood", 4);
    game.inventory.add("stone", 3);
    game.craft(recipe("campfire"));
    game.use("campfire");
    expect(game.selected).toBe("campfire");
    click(0, 0); // the player stands here
    expect(typeAt(0, 0)).toBe("grass");
    click(1, 1);
    expect(typeAt(1, 1)).toBe("campfire");
    expect(game.selected).toBe(null);
    expect(game.grid.isWalkable(CENTER.column + 1, CENTER.row + 1)).toBe(false);

    game.inventory.add("raw_meat", 2);
    click(1, 1);
    expect(game.inventory.count("raw_meat")).toBe(1);
    expect(game.inventory.count("cooked_meat")).toBe(1);

    expect(Object.values(JSON.parse(localStorage.getItem(PLACED_BLOCKS)!))).toEqual(["campfire"]);
    const again = setup();
    expect(again.typeAt(1, 1)).toBe("campfire");
  });

  it("builds walls and takes them back", () => {
    const { game, click, typeAt } = setup();
    game.inventory.add("wood", 2);
    game.craft(recipe("wall"));
    expect(game.inventory.count("wall")).toBe(2);
    game.use("wall");
    click(1, 0);
    click(-1, 0);
    expect([typeAt(1, 0), typeAt(-1, 0)]).toEqual(["wall", "wall"]);
    expect(game.selected).toBe(null);
    click(1, 0);
    expect(typeAt(1, 0)).toBe("grass");
    expect(game.inventory.count("wall")).toBe(1);
  });
});
