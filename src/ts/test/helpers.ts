import { WORLD_COLUMNS, WORLD_ROWS } from "../../config/world";
import { Terrain } from "../world/worldGen";

export const CENTER = { column: Math.floor(WORLD_COLUMNS / 2), row: Math.floor(WORLD_ROWS / 2) };

/** The page the game expects. */
export function mountPage(): void {
  document.body.innerHTML = `
    <div id="world"><div id="gridContainer"></div><div id="user"></div></div>
    <div id="night"></div><div id="hud"></div><div id="hotbar"></div><div id="death"></div>`;
}

/** An all-grass world with some cells set, relative to the start point. */
export function terrainWith(cells: [number, number, Terrain][]): Terrain[] {
  const terrain: Terrain[] = new Array(WORLD_COLUMNS * WORLD_ROWS).fill("grass");
  for (const [dx, dy, kind] of cells) terrain[(CENTER.row + dy) * WORLD_COLUMNS + CENTER.column + dx] = kind;
  return terrain;
}
