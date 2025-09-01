document.addEventListener("DOMContentLoaded", function () {
  const timeElement = document.getElementById("time");


  let realSeconds = 0;
  let gameMinutes = 0;
  let gameHours = 0;

  function updateClock() {
    // Update real seconds
    realSeconds = (realSeconds % 60) + 1;

    // Update progress bar for seconds

    // Update game time (each second = 1 game minute)
    gameMinutes = realSeconds;

    // Calculate game hours
    gameHours = Math.floor(gameMinutes / 60);

    // Format time as HH:MM
    const formattedTime = `${String(gameHours).padStart(
      2,
      "0"
    )}<span class="colon">:</span>${String(gameMinutes % 60).padStart(2, "0")}`;

    // Update display
    timeElement.innerHTML = formattedTime;
  }

  // Initial update
  updateClock();

  // Update every second
  setInterval(updateClock, 1000);
});
