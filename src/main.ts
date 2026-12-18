import "./styles/main.css";
import "./ts/Controller/soundController.ts";
import "./ts/game.ts";

document.querySelector<HTMLDivElement>("#app")!.innerHTML = `
  <div class="mainGround">
    <div class="world" id="world">
      <div class="gridContainer" id="gridContainer"></div>
      <div class="user" id="user"></div>
    </div>
  </div>
  <div class="night" id="night"></div>
  <div class="hurt-flash" id="hurtFlash"></div>
  <div class="hud" id="hud"></div>
  <div class="inventory-box" id="hotbar"></div>
  <div class="sound-toggle" id="soundToggle">
    <div class="sound-icon sound-on" id="soundIcon"></div>
  </div>
  <button class="craft-toggle" id="craftToggle" aria-label="Crafting (C)" title="Crafting (C)"></button>
  <div class="craft-panel" id="craftPanel"></div>
  <div class="death" id="death"></div>
  <div class="menu" id="menu"></div>
  <div class="desktop-only" role="alert">
    <div class="desktop-card">
      <img src="/images/items/pickaxe.webp" alt="" />
      <h1>MiniBlock is made for desktop</h1>
      <p>It needs a keyboard and a mouse, and a screen at least 900 pixels wide.</p>
      <p>Open <b>mini-block.vercel.app</b> on a computer to play.</p>
    </div>
  </div>
`;
