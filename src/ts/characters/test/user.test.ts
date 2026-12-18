import { describe, expect, it, vi } from "vitest";
vi.mock("../../features/sounds", () => ({ playSound: vi.fn() }));
import { User } from "../user";

describe("User movement", () => {
  const make = (canStand: (c: number, r: number) => boolean) => {
    const el = document.createElement("div");
    const onMove = vi.fn();
    const user = new User(el, canStand, onMove);
    user.placeAt(5, 5);
    return { user, onMove };
  };

  it("walks one block per step and tells the camera", () => {
    const { user, onMove } = make(() => true);
    user.step("right");
    user.step("down");
    expect([user.column, user.row]).toEqual([6, 6]);
    expect(onMove).toHaveBeenLastCalledWith(300, 300);
  });

  it("does not walk into water", () => {
    const { user } = make((c) => c !== 6);
    user.step("right");
    expect(user.column).toBe(5);
  });

  it("moves once per key press with arrows and WASD", () => {
    const { user } = make(() => true);
    user.handleKey(new KeyboardEvent("keydown", { key: "ArrowUp" }));
    user.handleKey(new KeyboardEvent("keydown", { key: "a" }));
    expect([user.column, user.row]).toEqual([4, 4]);
  });
});
