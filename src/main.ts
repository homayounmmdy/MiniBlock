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
  <div class="inventory-box">
    <div class="slot bush" data-bush-count="0"><span class="bush-count">0</span></div>
    <div class="slot sheep" data-sheep-count="0"><span class="sheep-count">0</span></div>
    <div class="slot chicken" data-chicken-count="0"><span class="chicken-count">0</span></div>
    <div class="slot cow" data-cow-count="0"><span class="cow-count">0</span></div>
    <div class="slot wood" data-wood-count="0"><span class="wood-count">0</span></div>
    <div class="slot stone" data-stone-count="0"><span class="stone-count">0</span></div>
  </div>
  <div class="dpad" aria-label="Move">
    <button class="dpad-btn up" data-dir="up" aria-label="Up">▲</button>
    <button class="dpad-btn left" data-dir="left" aria-label="Left">◀</button>
    <button class="dpad-btn right" data-dir="right" aria-label="Right">▶</button>
    <button class="dpad-btn down" data-dir="down" aria-label="Down">▼</button>
  </div>
  <div class="sound-toggle" id="soundToggle">
    <div class="sound-icon sound-on" id="soundIcon"></div>
  </div>
  <div class="clock">
    <div class="time" id="time">00<span class="colon">:</span>00</div>
  </div>
`;
