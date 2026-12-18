export type ItemId =
  | "wood"
  | "stone"
  | "berries"
  | "raw_meat"
  | "cooked_meat"
  | "axe"
  | "pickaxe"
  | "sword"
  | "campfire"
  | "wall";

// resource: material; food: tap to eat; tool: works while carried; place: tap, then tap the ground
export type ItemKind = "resource" | "food" | "tool" | "place";

export type ItemConfig = {
  id: ItemId;
  name: string;
  icon: string;
  kind: ItemKind;
  // What eating it gives back
  food?: { hunger: number; thirst?: number; health?: number };
};

// In the order the hotbar shows them
export const ITEMS: ItemConfig[] = [
  { id: "wood", name: "Wood", icon: "images/items/wood.webp", kind: "resource" },
  { id: "stone", name: "Stone", icon: "images/stone.webp", kind: "resource" },
  { id: "berries", name: "Berries", icon: "images/items/berries.webp", kind: "food", food: { hunger: 2, thirst: 1 } },
  { id: "raw_meat", name: "Raw meat", icon: "images/items/raw_meat.webp", kind: "food", food: { hunger: 3 } },
  {
    id: "cooked_meat",
    name: "Cooked meat",
    icon: "images/items/cooked_meat.webp",
    kind: "food",
    food: { hunger: 8, health: 2 },
  },
  { id: "axe", name: "Axe", icon: "images/items/axe.webp", kind: "tool" },
  { id: "pickaxe", name: "Pickaxe", icon: "images/items/pickaxe.webp", kind: "tool" },
  { id: "sword", name: "Sword", icon: "images/items/sword.webp", kind: "tool" },
  { id: "campfire", name: "Campfire", icon: "images/campfire.webp", kind: "place" },
  { id: "wall", name: "Wooden wall", icon: "images/wall.webp", kind: "place" },
];

export const item = (id: ItemId): ItemConfig => ITEMS.find((i) => i.id === id)!;
