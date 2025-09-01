import { TIME } from "../../config/storage";

document.addEventListener("DOMContentLoaded", function () {
  const timeElement = document.getElementById("time") as HTMLElement;

  // Load saved game minutes or start at 0
  let gameMinutes = parseInt(localStorage.getItem(TIME) || "0", 10);

  function updateClock() {
    // Advance 1 game minute every real second
    gameMinutes++;

    // Calculate game hours & minutes
    const gameHours = Math.floor(gameMinutes / 60) % 24; // 0–23
    const minutes = gameMinutes % 60; // 0–59

    // Format as HH:MM
    const formattedTime = `${String(gameHours).padStart(
        2,
        "0"
    )}<span class="colon">:</span>${String(minutes).padStart(2, "0")}`;

    // Save raw gameMinutes so it persists
    localStorage.setItem(TIME, String(gameMinutes));

    // Show formatted time
    timeElement.innerHTML = formattedTime;
  }

  // Initial render
  updateClock();

  // Tick every real second
  setInterval(updateClock, 1000);
});
