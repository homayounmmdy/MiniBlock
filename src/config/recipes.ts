import { ItemId } from "./items";

export type Recipe = {
  makes: ItemId;
  // How many one craft makes
  amount: number;
  cost: Partial<Record<ItemId, number>>;
  // What it does, in a few words
  about: string;
};

export const RECIPES: Recipe[] = [
  { makes: "axe", amount: 1, cost: { wood: 3, stone: 2 }, about: "2 wood from every tree" },
  { makes: "pickaxe", amount: 1, cost: { wood: 3, stone: 4 }, about: "Mine mountains; 2 from every stone" },
  { makes: "sword", amount: 1, cost: { wood: 2, stone: 5 }, about: "Kills zombies three times faster" },
  { makes: "campfire", amount: 1, cost: { wood: 4, stone: 3 }, about: "Cooks meat and lights the night" },
  { makes: "wall", amount: 2, cost: { wood: 2 }, about: "Blocks the way; take it back any time" },
];

// Tools are made once; you keep them
export const TOOLS: ItemId[] = ["axe", "pickaxe", "sword"];
