/** The screen shown when the player dies, with a button to live again. */
export class DeathScreen {
  private root: HTMLElement;

  constructor(root: HTMLElement, onRespawn: () => void) {
    this.root = root;
    this.root.addEventListener("click", (event) => {
      if ((event.target as HTMLElement).closest(".respawn")) {
        this.hide();
        onRespawn();
      }
    });
  }

  show(day: number, best: number, cause: string, kills = 0): void {
    this.root.innerHTML = `
      <div class="death-card">
        <h1>You died</h1>
        <p>${cause}</p>
        <p>You made it to <b>day ${day}</b>. Best: day ${best}.</p>
        ${kills ? `<p>Zombies defeated: ${kills}</p>` : ""}
        <p class="small">You lose half of what you carry.</p>
        <button class="respawn">Respawn</button>
      </div>`;
    this.root.classList.add("show");
  }

  hide(): void {
    this.root.classList.remove("show");
  }

  get visible(): boolean {
    return this.root.classList.contains("show");
  }
}
