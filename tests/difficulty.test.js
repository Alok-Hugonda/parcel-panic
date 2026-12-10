import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DifficultyManager } from '../src/game/DifficultyManager.js';
import { Parcel } from '../src/game/Parcel.js';
import { RULES } from '../src/config.js';

test('levels advance every 24 seconds and speed up within reaction limits', () => {
  const difficulty = new DifficultyManager();
  assert.equal(difficulty.level(23.99), 1);
  assert.equal(difficulty.level(24), 2);
  assert.ok(difficulty.travel(2, 'normal') < difficulty.travel(1, 'normal'));
  assert.equal(difficulty.travel(1000, 'normal'), RULES.minTravel);
  assert.ok(difficulty.travel(7, 'heavy') > difficulty.travel(7, 'normal'));
  assert.ok(difficulty.travel(1000, 'mystery') * (1 - RULES.revealAt) >= RULES.minMysteryReaction);
});

test('special parcel availability follows the level gates', () => {
  const ready = roll => new DifficultyManager(() => roll);
  assert.equal(ready(0).next(2).type, 'normal');
  assert.equal(ready(0).next(3).type, 'express');
  assert.equal(ready(0.21).next(4).type, 'fragile');
  assert.equal(ready(0.32).next(5).type, 'mystery');
  assert.equal(ready(0.48).next(6).type, 'heavy');
});

test('mystery reveal and express windows follow elapsed parcel time', () => {
  const mystery = new Parcel({ lane: 1, type: 'mystery' }, 2);
  assert.equal(mystery.revealed, false);
  mystery.age = 1;
  assert.equal(mystery.revealed, true);
  const express = new Parcel({ lane: 2, type: 'express' }, 2);
  assert.equal(express.countdown, RULES.expressWindow);
  express.age = 1.5;
  assert.equal(express.countdown, 0);
});
