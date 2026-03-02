import { createInitialState, restartState, setDirection, tick, togglePause } from "./gameLogic.js";

const BOARD_WIDTH = 20;
const BOARD_HEIGHT = 20;
const TICK_MS = 140;

const board = document.querySelector("#board");
const scoreEl = document.querySelector("#score");
const statusEl = document.querySelector("#status");
const pauseButton = document.querySelector("#pause-btn");
const restartButton = document.querySelector("#restart-btn");
const directionButtons = document.querySelectorAll("[data-direction]");

let state = createInitialState({
  width: BOARD_WIDTH,
  height: BOARD_HEIGHT,
  seed: Date.now(),
});

let cells = [];
let timerId = null;

async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    return;
  }

  try {
    await navigator.serviceWorker.register("/sw.js");
  } catch (_error) {
    // Keep game usable even when service worker setup fails.
  }
}

function indexFor(x, y) {
  return y * state.width + x;
}

function buildBoard() {
  board.style.setProperty("--grid-size", String(state.width));
  board.innerHTML = "";
  cells = [];

  const totalCells = state.width * state.height;
  for (let i = 0; i < totalCells; i += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    board.append(cell);
    cells.push(cell);
  }
}

function renderBoard() {
  for (const cell of cells) {
    cell.className = "cell";
  }

  for (const segment of state.snake) {
    const segmentCell = cells[indexFor(segment.x, segment.y)];
    if (segmentCell) {
      segmentCell.classList.add("snake");
    }
  }

  if (state.food) {
    const foodCell = cells[indexFor(state.food.x, state.food.y)];
    if (foodCell) {
      foodCell.classList.add("food");
    }
  }
}

function renderStatus() {
  scoreEl.textContent = String(state.score);

  if (state.isGameOver) {
    statusEl.textContent = "Game over. Press Restart or R.";
    pauseButton.disabled = true;
    pauseButton.textContent = "Pause";
    return;
  }

  pauseButton.disabled = false;
  if (state.isPaused) {
    statusEl.textContent = "Paused.";
    pauseButton.textContent = "Resume";
    return;
  }

  statusEl.textContent = "Use Arrow keys or WASD to move.";
  pauseButton.textContent = "Pause";
}

function render() {
  if (cells.length !== state.width * state.height) {
    buildBoard();
  }
  renderBoard();
  renderStatus();
}

function stopLoop() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function startLoop() {
  if (timerId !== null) {
    return;
  }

  timerId = window.setInterval(() => {
    state = tick(state);
    render();
    if (state.isGameOver) {
      stopLoop();
    }
  }, TICK_MS);
}

function restartGame() {
  state = restartState(state, { seed: Date.now() });
  render();
  stopLoop();
  startLoop();
}

function togglePauseState() {
  if (state.isGameOver) {
    return;
  }

  state = togglePause(state);
  render();

  if (state.isPaused) {
    stopLoop();
  } else {
    startLoop();
  }
}

function queueDirection(direction) {
  state = setDirection(state, direction);
}

const KEY_TO_DIRECTION = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  W: "up",
  a: "left",
  A: "left",
  s: "down",
  S: "down",
  d: "right",
  D: "right",
};

window.addEventListener("keydown", (event) => {
  const direction = KEY_TO_DIRECTION[event.key];
  if (direction) {
    event.preventDefault();
    queueDirection(direction);
    return;
  }

  const lowerKey = event.key.toLowerCase();
  if (event.key === " " || lowerKey === "p") {
    event.preventDefault();
    togglePauseState();
    return;
  }

  if (lowerKey === "r") {
    event.preventDefault();
    restartGame();
  }
});

pauseButton.addEventListener("click", () => {
  togglePauseState();
});

restartButton.addEventListener("click", () => {
  restartGame();
});

for (const button of directionButtons) {
  button.addEventListener("click", () => {
    const direction = button.getAttribute("data-direction");
    if (direction) {
      queueDirection(direction);
    }
  });
}

buildBoard();
render();
startLoop();
registerServiceWorker();
