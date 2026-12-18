import { LAKE_SCALE, SPAWN_SAFE_RADIUS, WATER_LEVEL } from "../../config/world";

// Small fast seeded random number generator (mulberry32)
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Smooth value noise: random values on a coarse lattice, blended between lattice points
function valueNoise(columns: number, rows: number, scale: number, random: () => number): number[] {
  const latticeCols = Math.ceil(columns / scale) + 2;
  const latticeRows = Math.ceil(rows / scale) + 2;
  const lattice: number[] = [];
  for (let i = 0; i < latticeCols * latticeRows; i++) lattice.push(random());

  const smooth = (t: number) => t * t * (3 - 2 * t);
  const out: number[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const gx = x / scale;
      const gy = y / scale;
      const x0 = Math.floor(gx);
      const y0 = Math.floor(gy);
      const tx = smooth(gx - x0);
      const ty = smooth(gy - y0);
      const v = (cx: number, cy: number) => lattice[cy * latticeCols + cx];
      const top = v(x0, y0) * (1 - tx) + v(x0 + 1, y0) * tx;
      const bottom = v(x0, y0 + 1) * (1 - tx) + v(x0 + 1, y0 + 1) * tx;
      out.push(top * (1 - ty) + bottom * ty);
    }
  }
  return out;
}

/**
 * Makes the water map of the world: true where a cell is water.
 * The same seed always gives the same world, so the world stays the same between visits.
 */
export function generateWaterMap(columns: number, rows: number, seed: number): boolean[] {
  const random = seededRandom(seed);
  const large = valueNoise(columns, rows, LAKE_SCALE, random);
  const small = valueNoise(columns, rows, Math.max(2, LAKE_SCALE / 3), random);
  const height = large.map((v, i) => v * 0.75 + small[i] * 0.25);

  // Water is the lowest WATER_LEVEL share of the land
  const sorted = [...height].sort((a, b) => a - b);
  const threshold = sorted[Math.floor(sorted.length * WATER_LEVEL)];

  const centerX = Math.floor(columns / 2);
  const centerY = Math.floor(rows / 2);
  return height.map((h, i) => {
    const x = i % columns;
    const y = Math.floor(i / columns);
    const nearSpawn =
      Math.abs(x - centerX) <= SPAWN_SAFE_RADIUS && Math.abs(y - centerY) <= SPAWN_SAFE_RADIUS;
    return !nearSpawn && h < threshold;
  });
}

// The world's seed, kept in localStorage so the player finds the same world next time
export function loadWorldSeed(storageKey: string): number {
  const saved = parseInt(localStorage.getItem(storageKey) || "", 10);
  if (!Number.isNaN(saved)) return saved;
  const seed = Math.floor(Math.random() * 2 ** 31);
  localStorage.setItem(storageKey, String(seed));
  return seed;
}

/** Share of the dry land the player can walk to from the start point. */
export function reachableLandShare(water: boolean[], columns: number, rows: number): number {
  const start = Math.floor(rows / 2) * columns + Math.floor(columns / 2);
  const seen = new Uint8Array(water.length);
  const queue = [start];
  seen[start] = 1;
  let reached = 0;
  while (queue.length) {
    const i = queue.pop()!;
    reached++;
    const x = i % columns;
    const neighbours = [x > 0 ? i - 1 : -1, x < columns - 1 ? i + 1 : -1, i - columns, i + columns];
    for (const n of neighbours) {
      if (n >= 0 && n < water.length && !seen[n] && !water[n]) {
        seen[n] = 1;
        queue.push(n);
      }
    }
  }
  const land = water.filter((w) => !w).length;
  return land ? reached / land : 0;
}

/**
 * The world for a seed, made so that most of the land can be reached on foot from the start point.
 * Still the same world for the same seed.
 */
export function generateWorld(columns: number, rows: number, seed: number): boolean[] {
  let water = generateWaterMap(columns, rows, seed);
  for (let i = 1; i < 20 && reachableLandShare(water, columns, rows) < 0.6; i++) {
    water = generateWaterMap(columns, rows, seed + i);
  }
  return water;
}
