import { MAX_STAT } from "../../config/survival";
import { GameClock } from "../survival/clock";
import { Stats } from "../survival/stats";

const BARS = [
  { key: "health", icon: "images/items/heart.webp", label: "Health" },
  { key: "hunger", icon: "images/items/cooked_meat.webp", label: "Hunger" },
  { key: "thirst", icon: "images/items/drop.webp", label: "Thirst" },
] as const;

/** Day and time, health, hunger and thirst, and short messages. */
export class Hud {
  private root: HTMLElement;
  private clock: HTMLElement;
  private bars = new Map<string, HTMLElement>();
  private toastEl: HTMLElement;
  private toastTimer: number | undefined;

  constructor(root: HTMLElement) {
    this.root = root;
    this.root.innerHTML = `
      <div class="hud-clock" id="time"></div>
      ${BARS.map(
        (b) => `<div class="stat ${b.key}" title="${b.label}">
          <img class="stat-icon" src="${b.icon}" alt="${b.label}" />
          <span class="stat-bar"><span class="stat-fill"></span></span>
        </div>`
      ).join("")}
      <div class="toast" role="status" aria-live="polite"></div>`;
    this.clock = this.root.querySelector(".hud-clock")!;
    for (const b of BARS) this.bars.set(b.key, this.root.querySelector(`.stat.${b.key} .stat-fill`)!);
    this.toastEl = this.root.querySelector(".toast")!;
  }

  showClock(clock: GameClock): void {
    this.clock.innerHTML = `Day ${clock.day} · ${clock.label.replace(":", '<span class="colon">:</span>')}`;
    this.clock.classList.toggle("is-night", clock.isNight);
  }

  showStats(stats: Stats): void {
    for (const b of BARS) {
      const value = stats[b.key];
      const fill = this.bars.get(b.key)!;
      fill.style.width = `${(value / MAX_STAT) * 100}%`;
      fill.parentElement!.parentElement!.classList.toggle("low", value <= MAX_STAT / 4);
      fill.parentElement!.parentElement!.setAttribute("data-value", String(value));
    }
  }

  toast(text: string): void {
    this.toastEl.textContent = text;
    this.toastEl.classList.add("show");
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => this.toastEl.classList.remove("show"), 1800);
  }
}
