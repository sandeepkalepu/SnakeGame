export const DIRECTION_VECTORS = Object.freeze({
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
});

const OPPOSITES = Object.freeze({
  up: "down",
  down: "up",
  left: "right",
  right: "left",
});

const DEFAULT_WIDTH = 20;
const DEFAULT_HEIGHT = 20;
const DEFAULT_SNAKE = Object.freeze([
  { x: 8, y: 10 },
  { x: 7, y: 10 },
  { x: 6, y: 10 },
]);
const DEFAULT_DIRECTION = "right";
const DEFAULT_SEED = 1;

function toKey(cell) {
  return `${cell.x},${cell.y}`;
}

function clonePoint(point) {
  return { x: point.x, y: point.y };
}

function cloneSnake(snake) {
  return snake.map(clonePoint);
}

function normalizeSeed(seed) {
  if (Number.isInteger(seed)) {
    return seed >>> 0;
  }
  return DEFAULT_SEED;
}

function randomFloat(seed) {
  const nextSeed = ((seed >>> 0) * 1664525 + 1013904223) >>> 0;
  return {
    value: nextSeed / 4294967296,
    seed: nextSeed,
  };
}

function isOutOfBounds(point, width, height) {
  return point.x < 0 || point.x >= width || point.y < 0 || point.y >= height;
}

function isSelfCollision(snake, nextHead, willGrow) {
  const bodyToCheck = willGrow ? snake : snake.slice(0, -1);
  return bodyToCheck.some((segment) => segment.x === nextHead.x && segment.y === nextHead.y);
}

function isOnFood(nextHead, food) {
  return Boolean(food) && nextHead.x === food.x && nextHead.y === food.y;
}

export function isOppositeDirection(currentDirection, candidateDirection) {
  return OPPOSITES[currentDirection] === candidateDirection;
}

export function spawnFood(width, height, snake, seed = DEFAULT_SEED) {
  const occupied = new Set(snake.map(toKey));
  const availableCells = [];

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const cell = { x, y };
      if (!occupied.has(toKey(cell))) {
        availableCells.push(cell);
      }
    }
  }

  if (availableCells.length === 0) {
    return { food: null, seed: normalizeSeed(seed) };
  }

  const random = randomFloat(seed);
  const randomIndex = Math.floor(random.value * availableCells.length);
  return {
    food: availableCells[randomIndex],
    seed: random.seed,
  };
}

export function createInitialState(options = {}) {
  const width = Number.isInteger(options.width) ? options.width : DEFAULT_WIDTH;
  const height = Number.isInteger(options.height) ? options.height : DEFAULT_HEIGHT;
  const direction =
    typeof options.initialDirection === "string" && DIRECTION_VECTORS[options.initialDirection]
      ? options.initialDirection
      : DEFAULT_DIRECTION;
  const initialSnake = options.initialSnake ? cloneSnake(options.initialSnake) : cloneSnake(DEFAULT_SNAKE);
  const seed = normalizeSeed(options.seed);

  const placement = options.food
    ? { food: clonePoint(options.food), seed }
    : spawnFood(width, height, initialSnake, seed);

  return {
    width,
    height,
    snake: initialSnake,
    direction,
    nextDirection: direction,
    food: placement.food,
    score: 0,
    isGameOver: false,
    isPaused: false,
    seed: placement.seed,
    config: {
      width,
      height,
      initialSnake: cloneSnake(initialSnake),
      initialDirection: direction,
    },
  };
}

export function setDirection(state, candidateDirection) {
  if (!DIRECTION_VECTORS[candidateDirection] || state.isGameOver) {
    return state;
  }

  if (state.nextDirection !== state.direction) {
    return state;
  }

  if (candidateDirection === state.direction || isOppositeDirection(state.direction, candidateDirection)) {
    return state;
  }

  return { ...state, nextDirection: candidateDirection };
}

export function togglePause(state) {
  if (state.isGameOver) {
    return state;
  }
  return { ...state, isPaused: !state.isPaused };
}

export function tick(state) {
  if (state.isGameOver || state.isPaused) {
    return state;
  }

  const movement = DIRECTION_VECTORS[state.nextDirection];
  const nextHead = {
    x: state.snake[0].x + movement.x,
    y: state.snake[0].y + movement.y,
  };

  if (isOutOfBounds(nextHead, state.width, state.height)) {
    return {
      ...state,
      direction: state.nextDirection,
      isGameOver: true,
      isPaused: false,
    };
  }

  const willGrow = isOnFood(nextHead, state.food);
  if (isSelfCollision(state.snake, nextHead, willGrow)) {
    return {
      ...state,
      direction: state.nextDirection,
      isGameOver: true,
      isPaused: false,
    };
  }

  const nextSnake = [nextHead, ...state.snake];
  if (!willGrow) {
    nextSnake.pop();
  }

  let nextFood = state.food;
  let nextSeed = state.seed;
  let nextScore = state.score;
  let hasWon = false;

  if (willGrow) {
    nextScore += 1;
    const placement = spawnFood(state.width, state.height, nextSnake, state.seed);
    nextFood = placement.food;
    nextSeed = placement.seed;
    hasWon = !nextFood;
  }

  return {
    ...state,
    snake: nextSnake,
    direction: state.nextDirection,
    nextDirection: state.nextDirection,
    food: nextFood,
    score: nextScore,
    seed: nextSeed,
    isGameOver: hasWon,
    isPaused: false,
  };
}

export function restartState(state, options = {}) {
  const baseConfig = state?.config ?? {};
  return createInitialState({
    width: options.width ?? baseConfig.width,
    height: options.height ?? baseConfig.height,
    initialSnake: options.initialSnake ?? baseConfig.initialSnake,
    initialDirection: options.initialDirection ?? baseConfig.initialDirection,
    seed: options.seed,
    food: options.food,
  });
}
