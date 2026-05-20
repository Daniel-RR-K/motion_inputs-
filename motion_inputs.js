document.body.classList.add("lockScroll");

window.onbeforeunload = function () {
  window.scrollTo(0, 0);
};

// Input buffer for DP detection
let inputBuffer = [];
const BUFFER_TIME = 800; // ms

// Track held directions
let held = { right: false, down: false };
let currentInput = null;

// Required input sequence
const requiredSequence = ["6", "2", "3", "P"];
let currentStep = 0;

// DP reset timer
let dpResetTimer = null;

function startDPResetTimer() {
  if (dpResetTimer) clearTimeout(dpResetTimer);

  dpResetTimer = setTimeout(() => {
    resetRequiredInputs();
  }, BUFFER_TIME);
}

// Log inputs visually (safe even if display removed)
function logInput(text) {
  const display = document.getElementById("inputDisplay");
  if (!display) return;

  const entry = document.createElement("div");
  entry.className = "inputEntry";
  entry.textContent = text;
  display.appendChild(entry);

  if (display.children.length > 10) {
    display.removeChild(display.firstChild);
  }
}

// Light a specific input
function lightInput(step) {
  const code = requiredSequence[step];
  const el = document.querySelector(`.req[data-input="${code}"]`);
  if (el) el.classList.add("lit");
}

// Success flash
function markSuccess() {
  document.querySelectorAll(".req").forEach(el => {
    el.classList.add("success");
  });
}

// Reset required inputs
function resetRequiredInputs() {
  document.querySelectorAll(".req").forEach(el => {
    el.classList.remove("lit", "success");
  });
  currentStep = 0;
}

// Clean old inputs from buffer
function cleanBuffer() {
  const now = performance.now();
  inputBuffer = inputBuffer.filter(i => now - i.time < BUFFER_TIME);
}

// Check Dragon Punch motion: 6 → 2 → 3
function checkDP() {
  cleanBuffer();
  const seq = inputBuffer.map(i => i.dir).join("");

  return seq.includes("6") &&
         seq.includes("2") &&
         seq.includes("3") &&
         seq.indexOf("6") < seq.indexOf("2") &&
         seq.indexOf("2") < seq.indexOf("3");
}

// Timing logic
let dpStartTime = null;

// FINAL tryLightInput: wrong inputs are ignored, not reset
function tryLightInput(input) {

  // Start timing on first correct input
  if (currentStep === 0 && input === requiredSequence[0]) {
    dpStartTime = performance.now();
  }

  // Only react when input matches the next required step
  if (input === requiredSequence[currentStep]) {

    lightInput(currentStep);
    currentStep++;

    startDPResetTimer();

    // FULL SEQUENCE COMPLETE
    if (currentStep >= requiredSequence.length) {

      const dpEndTime = performance.now();
      const duration = dpEndTime - dpStartTime;

      if (duration > 800) {
        showTimingMessage("A little too slow - try going a bit faster!");
      } else {
        markSuccess();
      }

      setTimeout(resetRequiredInputs, 600);
    }
  }

  // If input doesn't match, do nothing — no reset here.
}

// Show timing message
function showTimingMessage(text) {
  const msg = document.getElementById("timingMessage");
  if (!msg) return;
  msg.textContent = text;
  msg.style.opacity = 1;

  setTimeout(() => {
    msg.style.opacity = 0;
  }, 1500);
}

// Recalculate direction on every key change
function updateDirection() {
  let newDir = null;

  if (held.right && held.down) newDir = "3";   // ↘
  else if (held.right) newDir = "6";           // →
  else if (held.down) newDir = "2";            // ↓

  // Only process if direction changed
  if (newDir !== currentInput) {
    currentInput = newDir;

    if (newDir) {
      inputBuffer.push({ dir: newDir, time: performance.now() });
      logInput(newDir);
      tryLightInput(newDir);
    }
  }
}

// Keydown handler
document.addEventListener("keydown", e => {
  if (e.repeat) return;

  if (e.key === "ArrowRight") held.right = true;
  if (e.key === "ArrowDown") held.down = true;

  updateDirection();

  // Punch button
  if (e.key === "z") {
    logInput("P");
    tryLightInput("P");

    if (checkDP()) {
      console.log("🔥 DRAGON PUNCH!");
      logInput("🔥 DRAGON PUNCH!");

      // Unlock scrolling
      document.body.classList.remove("lockScroll");

      // ⭐ FIXED AUTO-SCROLL ⭐
     const target = document.getElementById("nextPage");

// Force scroll by adding a temporary offset
window.scrollBy({ top: 800, behavior: "smooth" });

setTimeout(() => {
  const y = target.offsetTop - 150;
  window.scrollTo({ top: y, behavior: "smooth" });
}, 50);


      setTimeout(resetRequiredInputs, 300);
    }
  }
});

// Keyup handler
document.addEventListener("keyup", e => {
  if (e.key === "ArrowRight") held.right = false;
  if (e.key === "ArrowDown") held.down = false;

  updateDirection();
});
