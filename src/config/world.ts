// Open world size, in blocks
export const WORLD_COLUMNS = 96;
export const WORLD_ROWS = 96;

// Share of the world covered by water (lakes and ponds), roughly
export const WATER_LEVEL = 0.3;
// Size of the lakes: a bigger number makes fewer, larger lakes
export const LAKE_SCALE = 14;
// Blocks around the start point that are always dry land
export const SPAWN_SAFE_RADIUS = 3;

// Mountains: share of the dry land that is mountain, and how big the ranges are
export const MOUNTAIN_LEVEL = 0.08;
export const MOUNTAIN_SCALE = 18;
// Share of the mountain cells that are snowy peaks (the highest ones)
export const MOUNTAIN_PEAK_SHARE = 0.15;

// Stones: chance on the foothills right below the mountains, and anywhere else on grass
export const STONE_FOOTHILL_CHANCE = 0.3;
export const STONE_CHANCE = 0.012;

// Trees: share of the dry land that is forest, how thick the forest is, and lone trees elsewhere
export const FOREST_SHARE = 0.22;
export const FOREST_SCALE = 10;
export const FOREST_DENSITY = 0.5;
export const TREE_CHANCE = 0.025;
