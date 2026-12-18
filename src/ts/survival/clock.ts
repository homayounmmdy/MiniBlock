import { DAY_START, MINUTES_PER_SECOND, NIGHT_END, NIGHT_START, TWILIGHT } from "../../config/survival";
import { TIME } from "../../config/storage";

const DAY = 24 * 60;

/** Game time: minutes since the start of day 1, saved between visits. */
export class GameClock {
  minutes: number;

  constructor(minutes = DAY_START) {
    this.minutes = minutes;
  }

  static load(): GameClock {
    const saved = parseInt(localStorage.getItem(TIME) || "", 10);
    return new GameClock(Number.isNaN(saved) ? DAY_START : saved);
  }

  save(): void {
    localStorage.setItem(TIME, String(this.minutes));
  }

  /** One real second. */
  tick(): void {
    this.minutes += MINUTES_PER_SECOND;
    this.save();
  }

  get day(): number {
    return Math.floor(this.minutes / DAY) + 1;
  }

  get timeOfDay(): number {
    return this.minutes % DAY;
  }

  get isNight(): boolean {
    const t = this.timeOfDay;
    return t >= NIGHT_START || t < NIGHT_END;
  }

  /** 0 in full daylight, 1 in deep night, in between at dusk and dawn. */
  get darkness(): number {
    const t = this.timeOfDay;
    if (t >= NIGHT_START + TWILIGHT || t < NIGHT_END - TWILIGHT) return 1;
    if (t >= NIGHT_START) return (t - NIGHT_START) / TWILIGHT;
    if (t >= NIGHT_END - TWILIGHT && t < NIGHT_END) return (NIGHT_END - t) / TWILIGHT;
    return 0;
  }

  /** HH:MM */
  get label(): string {
    const t = this.timeOfDay;
    return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
  }
}
