import { item } from "../../config/items";
import { RECIPES, Recipe, TOOLS } from "../../config/recipes";
import { Inventory } from "../survival/inventory";

/** The crafting table: a button that opens a list of things to make. */
export class CraftingPanel {
  private panel: HTMLElement;
  private inventory: Inventory;
  private onCraft: (recipe: Recipe) => void;

  private blocked: () => boolean;

  constructor(
    button: HTMLElement,
    panel: HTMLElement,
    inventory: Inventory,
    onCraft: (recipe: Recipe) => void,
    blocked: () => boolean = () => false
  ) {
    this.panel = panel;
    this.blocked = blocked;
    this.inventory = inventory;
    this.onCraft = onCraft;
    button.addEventListener("click", () => !this.blocked() && this.toggle());
    window.addEventListener("keydown", (event) => {
      if (this.blocked()) return;
      if (event.key === "c" || event.key === "C") this.toggle();
      if (event.key === "Escape" && this.isOpen) {
        event.preventDefault();
        this.close();
      }
    });
    this.panel.addEventListener("click", (event) => {
      const target = event.target as HTMLElement;
      if (target.closest(".craft-close")) return this.close();
      const button = target.closest<HTMLButtonElement>("[data-recipe]");
      if (button && !button.disabled) this.onCraft(RECIPES[Number(button.dataset.recipe)]);
    });
    inventory.onChange(() => this.isOpen && this.render());
  }

  get isOpen(): boolean {
    return this.panel.classList.contains("open");
  }

  toggle(): void {
    if (this.isOpen) this.close();
    else this.open();
  }

  open(): void {
    this.render();
    this.panel.classList.add("open");
  }

  close(): void {
    this.panel.classList.remove("open");
  }

  render(): void {
    this.panel.innerHTML = `
      <div class="craft-head"><b>Crafting</b><button class="craft-close" aria-label="Close">✕</button></div>
      ${RECIPES.map((recipe, i) => {
        const config = item(recipe.makes);
        const owned = TOOLS.includes(recipe.makes) && this.inventory.count(recipe.makes) > 0;
        const can = !owned && this.inventory.has(recipe.cost);
        const cost = Object.entries(recipe.cost)
          .map(([id, n]) => {
            const have = this.inventory.count(id as never);
            return `<span class="cost ${have >= (n ?? 0) ? "ok" : "short"}">
              <img src="${item(id as never).icon}" alt="" />${have}/${n}</span>`;
          })
          .join("");
        return `<div class="recipe">
          <img class="recipe-icon" src="${config.icon}" alt="" />
          <div class="recipe-text">
            <div class="recipe-name">${config.name}${recipe.amount > 1 ? ` ×${recipe.amount}` : ""}</div>
            <div class="recipe-about">${recipe.about}</div>
            <div class="recipe-cost">${cost}</div>
          </div>
          <button data-recipe="${i}" ${can ? "" : "disabled"}>${owned ? "Owned" : "Craft"}</button>
        </div>`;
      }).join("")}`;
  }
}
