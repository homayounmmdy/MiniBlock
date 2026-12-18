import { ItemId, item } from "../../config/items";
import { Inventory } from "../survival/inventory";

/** The row of items at the bottom of the screen. Tap food to eat it. */
export class Hotbar {
  private root: HTMLElement;
  private inventory: Inventory;
  private onUse: (id: ItemId) => void;
  private selected: () => ItemId | null;

  constructor(
    root: HTMLElement,
    inventory: Inventory,
    onUse: (id: ItemId) => void,
    selected: () => ItemId | null = () => null,
    private blocked: () => boolean = () => false
  ) {
    this.root = root;
    this.inventory = inventory;
    this.onUse = onUse;
    this.selected = selected;
    inventory.onChange(() => this.render());
    this.root.addEventListener("click", (event) => {
      const slot = (event.target as HTMLElement).closest<HTMLElement>("[data-item]");
      if (slot) this.onUse(slot.dataset.item as ItemId);
    });
    window.addEventListener("keydown", (event) => {
      if (this.blocked()) return;
      const n = parseInt(event.key, 10);
      if (n >= 1 && n <= 9) {
        const items = this.inventory.items();
        if (items[n - 1]) this.onUse(items[n - 1].id);
      }
    });
    this.render();
  }

  render(): void {
    const items = this.inventory.items();
    this.root.classList.toggle("empty", items.length === 0);
    this.root.innerHTML = items.length
      ? items
          .map(({ id, count }, i) => {
            const config = item(id);
            const hint =
              config.kind === "food"
                ? `Eat ${config.name}`
                : config.kind === "place"
                  ? `Build a ${config.name.toLowerCase()}`
                  : config.name;
            const selected = this.selected() === id ? " selected" : "";
            return `<button class="slot ${config.kind}${selected}" data-item="${id}" title="${hint} (${i + 1})"
              style="background-image:url(${config.icon})"><span class="count">${count}</span></button>`;
          })
          .join("")
      : `<div class="hint">Gather berries, wood and stone</div>`;
  }
}
