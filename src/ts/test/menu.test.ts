import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("../features/sounds.ts", () => ({ playSound: vi.fn() }));
vi.mock("../features/sounds", () => ({ playSound: vi.fn() }));
import { Game } from "../game";
import { CENTER, mountPage, terrainWith } from "./helpers";
import { BEST_DAYS, INVENTORY, TIME, WORLD_KEYS, WORLD_SEED } from "../../config/storage";
import { DAY_START } from "../../config/survival";

const setup = () => {
  mountPage();
  document.body.insertAdjacentHTML(
    "beforeend",
    `<div id="menu"></div><button id="craftToggle"></button><div id="craftPanel"></div>`
  );
  const game = new Game();
  game.grid.create(terrainWith([[1, 0, "tree"]]));
  game.user.placeAt(CENTER.column, CENTER.row);
  game.setupControls();
  const press = (key: string) => window.dispatchEvent(new KeyboardEvent("keydown", { key, cancelable: true }));
  const button = (action: string) => document.querySelector<HTMLElement>(`[data-action="${action}"]`)!;
  return { game, press, button };
};

describe("menus", () => {
  beforeEach(() => localStorage.clear());

  it("Esc pauses: time, actions and walking stop until Resume", () => {
    const { game, press, button } = setup();
    press("Escape");
    expect(game.paused).toBe(true);
    const minutes = game.clock.minutes;
    game.tick();
    expect(game.clock.minutes).toBe(minutes);
    game.grid.click(game.grid.cellAt(CENTER.column + 1, CENTER.row)!);
    expect(game.inventory.count("wood")).toBe(0);
    press("ArrowDown");
    expect(game.user.row).toBe(CENTER.row);

    button("play").click();
    expect(game.paused).toBe(false);
    game.tick();
    expect(game.clock.minutes).toBeGreaterThan(minutes);
  });

  it("Esc closes crafting first, then pauses", () => {
    const { game, press } = setup();
    press("c");
    expect(document.getElementById("craftPanel")!.classList.contains("open")).toBe(true);
    press("Escape");
    expect(document.getElementById("craftPanel")!.classList.contains("open")).toBe(false);
    expect(game.paused).toBe(false);
    press("Escape");
    expect(game.paused).toBe(true);
  });

  it("E eats the best food", () => {
    const { game, press } = setup();
    game.stats.hunger = 2;
    game.inventory.add("berries");
    game.inventory.add("cooked_meat");
    press("e");
    expect(game.inventory.count("cooked_meat")).toBe(0);
    expect(game.inventory.count("berries")).toBe(1);
  });

  it("the title screen says Continue for a saved world, and shows the controls", () => {
    localStorage.setItem(TIME, String(DAY_START + 100));
    localStorage.setItem(BEST_DAYS, "4");
    const { game, button } = setup();
    game.pause("title");
    expect(button("play").textContent).toBe("Continue");
    expect(document.querySelector(".record")!.textContent).toContain("day 4");
    button("controls").click();
    expect(document.querySelectorAll(".controls-table tr").length).toBeGreaterThan(5);
    button("back").click();
    expect(button("play")).toBeTruthy();
  });

  it("a new world clears the world but keeps the best day", () => {
    const reload = vi.fn();
    Object.defineProperty(window, "location", { value: { reload }, writable: true });
    localStorage.setItem(WORLD_SEED, "1");
    localStorage.setItem(INVENTORY, "{}");
    localStorage.setItem(BEST_DAYS, "3");
    const { game, button } = setup();
    game.pause();
    button("new").click();
    button("new-yes").click();
    expect(reload).toHaveBeenCalled();
    for (const key of WORLD_KEYS) expect(localStorage.getItem(key)).toBeNull();
    expect(localStorage.getItem(BEST_DAYS)).toBe("3");
  });
});
