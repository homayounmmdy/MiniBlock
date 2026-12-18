import { MUTED } from "../../config/storage";

/** The sound on/off button (and the M key); the choice is saved. */
export class SoundController {
  private soundToggle: HTMLElement;
  private soundIcon: HTMLElement;
  private isMuted: boolean;
  private static instance: SoundController;

  private constructor(toggleId: string, iconId: string) {
    const toggleElement = document.getElementById(toggleId);
    const iconElement = document.getElementById(iconId);

    if (!toggleElement || !iconElement) {
      throw new Error("Sound toggle or icon element not found.");
    }

    this.soundToggle = toggleElement;
    this.soundIcon = iconElement;
    this.isMuted = localStorage.getItem(MUTED) === "true";
    this.showIcon();

    this.soundToggle.addEventListener("click", () => this.toggleSound());
  }

  public static initialize(toggleId: string, iconId: string): void {
    if (!SoundController.instance) {
      SoundController.instance = new SoundController(toggleId, iconId);
    }
  }

  private showIcon(): void {
    this.soundIcon.classList.toggle("sound-off", this.isMuted);
    this.soundIcon.classList.toggle("sound-on", !this.isMuted);
    this.soundToggle.setAttribute("aria-label", this.isMuted ? "Sound off (M)" : "Sound on (M)");
    this.soundToggle.title = this.soundToggle.getAttribute("aria-label")!;
  }

  private toggleSound(): void {
    this.isMuted = !this.isMuted;
    localStorage.setItem(MUTED, String(this.isMuted));
    this.showIcon();
  }

  /** Turns sound on or off, as the button does. */
  public static toggle(): void {
    SoundController.instance?.toggleSound();
  }

  public static isSoundMuted(): boolean {
    return SoundController.instance?.isMuted ?? false;
  }
}
