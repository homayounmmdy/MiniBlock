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
  <div class="dpad" aria-label="Move">
    <button class="dpad-btn up" data-dir="up" aria-label="Up">▲</button>
    <button class="dpad-btn left" data-dir="left" aria-label="Left">◀</button>
    <button class="dpad-btn right" data-dir="right" aria-label="Right">▶</button>
    <button class="dpad-btn down" data-dir="down" aria-label="Down">▼</button>
  </div>
  <div class="sound-toggle" id="soundToggle">
    <div class="sound-icon sound-on" id="soundIcon"></div>
  </div>
  <button class="craft-toggle" id="craftToggle" aria-label="Crafting (C)" title="Crafting (C)"></button>
  <div class="craft-panel" id="craftPanel"></div>
  <div class="death" id="death"></div>
`;
