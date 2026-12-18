import { BEST_DAYS, TIME, WORLD_KEYS, ZOMBIES_KILLED } from "../../config/storage";

export const CONTROLS: [string, string][] = [
  ["W A S D / Arrows", "Walk"],
  ["Left click", "Gather, drink, catch, hit, build"],
  ["1 – 9", "Use a hotbar item (eat, pick to build)"],
  ["E", "Eat your best food"],
  ["C", "Crafting"],
  ["Esc / P", "Pause"],
  ["M", "Sound on or off"],
];

const TIPS = [
  "Build a campfire before your first night. Zombies won't come near it.",
  "Cooked meat fills you up far more than raw meat, and heals you.",
  "Thirsty? Click a lake right next to you.",
  "An axe doubles the wood you get from every tree.",
  "Walls keep zombies out. Tap one to take it back.",
  "Every night brings more zombies than the last.",
];

type Screen = "title" | "pause" | "controls" | "confirm";

/** Title screen, pause menu, controls and starting a new world. */
export class Menu {
  private root: HTMLElement;
  private screen: Screen | null = null;
  private back: Screen = "title";
  private onPlay: () => void;
  private onSound: () => void;
  private soundOn: () => boolean;

  constructor(root: HTMLElement, onPlay: () => void, onSound: () => void, soundOn: () => boolean) {
    this.root = root;
    this.onPlay = onPlay;
    this.onSound = onSound;
    this.soundOn = soundOn;
    this.root.addEventListener("click", (event) => {
      const action = (event.target as HTMLElement).closest<HTMLElement>("[data-action]")?.dataset.action;
      if (action) this.act(action);
    });
  }

  get isOpen(): boolean {
    return this.screen !== null;
  }

  get current(): Screen | null {
    return this.screen;
  }

  private act(action: string): void {
    switch (action) {
      case "play":
        this.close();
        this.onPlay();
        break;
      case "controls":
        this.back = this.screen === "pause" ? "pause" : "title";
        this.show("controls");
        break;
      case "back":
        this.show(this.back);
        break;
      case "sound":
        this.onSound();
        this.show("pause");
        break;
      case "new":
        this.back = this.screen === "pause" ? "pause" : "title";
        this.show("confirm");
        break;
      case "new-yes":
        newWorld();
        break;
    }
  }

  show(screen: Screen): void {
    this.screen = screen;
    this.root.innerHTML = `<div class="menu-card ${screen}">${this.render(screen)}</div>`;
    this.root.classList.add("open");
    this.root.querySelector<HTMLElement>("button")?.focus();
  }

  close(): void {
    this.screen = null;
    this.root.classList.remove("open");
  }

  private render(screen: Screen): string {
    const best = parseInt(localStorage.getItem(BEST_DAYS) || "0", 10) || 0;
    const kills = parseInt(localStorage.getItem(ZOMBIES_KILLED) || "0", 10) || 0;
    const saved = localStorage.getItem(TIME) !== null;
    switch (screen) {
      case "title":
        return `
          <h1 class="logo">Mini<span>Block</span></h1>
          <p class="tagline">Gather. Craft. Survive the night.</p>
          <div class="menu-buttons">
            <button class="primary" data-action="play">${saved ? "Continue" : "Play"}</button>
            ${saved ? `<button data-action="new">New world</button>` : ""}
            <button data-action="controls">Controls</button>
          </div>
          ${best ? `<p class="record">Best: day ${best}${kills ? ` · ${kills} zombies defeated` : ""}</p>` : ""}
          <p class="tip">Tip: ${TIPS[Math.floor(Math.random() * TIPS.length)]}</p>`;
      case "pause":
        return `
          <h2>Paused</h2>
          <div class="menu-buttons">
            <button class="primary" data-action="play">Resume</button>
            <button data-action="controls">Controls</button>
            <button data-action="sound">Sound: ${this.soundOn() ? "on" : "off"}</button>
            <button data-action="new">New world</button>
          </div>`;
      case "controls":
        return `
          <h2>Controls</h2>
          <table class="controls-table">
            ${CONTROLS.map(([key, what]) => `<tr><td><kbd>${key}</kbd></td><td>${what}</td></tr>`).join("")}
          </table>
          <p class="small">You can reach things up to two blocks away.</p>
          <div class="menu-buttons"><button data-action="back">Back</button></div>`;
      case "confirm":
        return `
          <h2>Start a new world?</h2>
          <p>This world, your items and your buildings will be gone for good. Your best day stays.</p>
          <div class="menu-buttons">
            <button class="danger" data-action="new-yes">Yes, new world</button>
            <button data-action="back">Cancel</button>
          </div>`;
    }
  }
}

/** Clears this world and loads a fresh one. */
export function newWorld(): void {
  WORLD_KEYS.forEach((key) => localStorage.removeItem(key));
  window.location.reload();
}
