import test from "node:test";
import assert from "node:assert/strict";
import {
  createInitialState,
  isOppositeDirection,
  setDirection,
  spawnFood,
  tick,
} from "../src/gameLogic.js";

test("moves snake forward one cell on tick", () => {
  const state = createInitialState({
    width: 6,
    height: 6,
    seed: 12,
    initialDirection: "right",
    initialSnake: [
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 0, y: 2 },
    ],
    food: { x: 5, y: 5 },
  });

  const next = tick(state);

  assert.deepEqual(next.snake, [
    { x: 3, y: 2 },
    { x: 2, y: 2 },
    { x: 1, y: 2 },
  ]);
  assert.equal(next.score, 0);
  assert.equal(next.isGameOver, false);
});

test("grows snake and increases score when food is eaten", () => {
  const state = createInitialState({
    width: 6,
    height: 6,
    seed: 22,
    initialDirection: "right",
    initialSnake: [
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 0, y: 2 },
    ],
    food: { x: 3, y: 2 },
  });

  const next = tick(state);

  assert.equal(next.snake.length, 4);
  assert.equal(next.score, 1);
  assert.equal(next.isGameOver, false);
  assert.notDeepEqual(next.food, { x: 3, y: 2 });
});

test("marks game over on wall collision", () => {
  const state = createInitialState({
    width: 6,
    height: 6,
    seed: 30,
    initialDirection: "right",
    initialSnake: [
      { x: 5, y: 2 },
      { x: 4, y: 2 },
      { x: 3, y: 2 },
    ],
    food: { x: 1, y: 1 },
  });

  const next = tick(state);
  assert.equal(next.isGameOver, true);
});

test("marks game over on self collision", () => {
  const state = createInitialState({
    width: 6,
    height: 6,
    seed: 40,
    initialDirection: "up",
    initialSnake: [
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
      { x: 1, y: 2 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
      { x: 3, y: 1 },
    ],
    food: { x: 5, y: 5 },
  });

  const next = tick(state);
  assert.equal(next.isGameOver, true);
});

test("prevents immediate reverse direction", () => {
  const state = createInitialState({
    width: 6,
    height: 6,
    seed: 50,
    initialDirection: "right",
    initialSnake: [
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 0, y: 2 },
    ],
    food: { x: 5, y: 5 },
  });

  const reversed = setDirection(state, "left");
  assert.equal(reversed.nextDirection, "right");
  assert.equal(isOppositeDirection("right", "left"), true);
});

test("spawns food deterministically and never on snake body", () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
  ];

  const placementA = spawnFood(4, 3, snake, 99);
  const placementB = spawnFood(4, 3, snake, 99);

  assert.deepEqual(placementA.food, placementB.food);
  assert.equal(snake.some((segment) => segment.x === placementA.food.x && segment.y === placementA.food.y), false);
});
