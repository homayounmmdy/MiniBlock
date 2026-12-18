export const BUSHES = "bushes";
export const SHEEP = "sheep";
export const CHICKEN = "chicken";
export const COW = "cow";
export const WOOD = "wood";
export const STONE = "stone";
export const TIME = 'time';
export const WORLD_SEED = "worldSeed";
// Trees and stones the player has already taken, so they stay gone
export const CLEARED_CELLS = "clearedCells";
export const INVENTORY = "inventory";
export const STATS = "stats";
export const BEST_DAYS = "bestDays";
// Campfires and walls the player built
export const PLACED_BLOCKS = "placedBlocks";
export const ZOMBIES_KILLED = "zombiesKilled";
export const MUTED = "muted";

// Everything that belongs to one world; a new world clears these (best day and zombies defeated stay)
export const WORLD_KEYS = [
  BUSHES,
  SHEEP,
  CHICKEN,
  COW,
  WOOD,
  STONE,
  TIME,
  WORLD_SEED,
  CLEARED_CELLS,
  INVENTORY,
  STATS,
  PLACED_BLOCKS,
];
