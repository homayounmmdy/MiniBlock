import { BUSH_BLOCK } from "../../config/blocks";
import {
  ADD_BUSH_INTERVAL,
  BUSH_COVERAGE_PERCENTAGE,
} from "../../config/config";
import { BUSHES } from "../../config/storage";
import { UpdateInventorySlot } from "../features/Inventoary";

export class Bush {
  private cells: HTMLElement[];
  private bushTimer: number | null;
  private bushCount: number;

  constructor(cells: HTMLElement[]) {
    this.cells = cells;
    this.bushTimer = null;
    this.bushCount = 0; // Count of bushes removed by the user
  }

  incrementBushCount() {
    this.bushCount += 1;
    this.saveBushCount();
    UpdateInventorySlot(this.bushCount, "bush"); // Update the inventory slot
  }

  saveBushCount() {
    localStorage.setItem(BUSHES, this.bushCount.toString());
  }

  loadBushCount() {
    const storedCount = localStorage.getItem(BUSHES);
    this.bushCount = storedCount ? parseInt(storedCount, 10) : 0;
    UpdateInventorySlot(this.bushCount, "bush"); // Update the inventory slot
  }

  addBushes() {
    const grassCells = this.cells.filter((cell) => cell.dataset.type === "grass");
    const landCells = this.cells.filter((cell) =>
      ["grass", "bush", "solid"].includes(cell.dataset.type || "")
    ).length;
    const targetBushCount = Math.floor(landCells * BUSH_COVERAGE_PERCENTAGE);
    const currentBushCount = this.cells.filter(
      (cell) => cell.dataset.type === "bush"
    ).length;
    let bushesToAdd = Math.min(targetBushCount - currentBushCount, grassCells.length);

    // Only grass turns into bush; never water, trees, stones or mountains
    while (bushesToAdd > 0) {
      const index = Math.floor(Math.random() * grassCells.length);
      const cell = grassCells[index];
      grassCells[index] = grassCells[grassCells.length - 1];
      grassCells.pop();
      cell.dataset.type = "bush";
      cell.style.backgroundImage = `url(${BUSH_BLOCK})`;
      bushesToAdd--;
    }
  }

  startBushTimer() {
    if (this.bushTimer) clearInterval(this.bushTimer);

    this.bushTimer = setInterval(() => {
      this.addBushes();
    }, ADD_BUSH_INTERVAL);
  }
}
