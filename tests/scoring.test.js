import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ScoreManager } from '../src/game/ScoreManager.js';
import { Game } from '../src/game/Game.js';
import { DifficultyManager } from '../src/game/DifficultyManager.js';
import { DEFAULT_SETTINGS } from '../src/config.js';

test('combo milestones apply to the delivery that reaches them', () => {
  const score = new ScoreManager();
  const earned = Array.from({ length: 30 }, () => score.success('normal', false));
  assert.deepEqual([earned[3], earned[4], earned[9], earned[19], earned[29]], [100, 200, 300, 400, 500]);
  score.mistake();
  assert.equal(score.multiplier, 1);
  assert.equal(score.bestCombo, 30);
  assert.equal(score.accuracy, 30 / 31);
});

test('express and fragile deliveries earn their configured bonuses', () => {
  const score = new ScoreManager();
  assert.equal(score.success('express', true), 250);
  assert.equal(score.success('express', false), 100);
  assert.equal(score.success('fragile', false), 160);
});

function makeGame() {
  const events = [];
  const game = new Game({ getContext: () => null }, [], DEFAULT_SETTINGS, event => events.push(event), new DifficultyManager(() => 0));
  return { game, events };
}

test('a parcel resolves once, a wrong lane costs one life, and two misses end the round', () => {
  const { game, events } = makeGame();
  game.start();
  game.update(0.13);
  assert.equal(game.sort(0), true);
  assert.equal(game.sort(1), false);
  assert.equal(game.score.score, 100);
  game.update(0.34);
  assert.equal(game.sort(1), true);
  assert.equal(game.lives, 2);
  assert.equal(game.score.combo, 0);
  for (let i = 0; i < 2; i++) {
    game.update(0.34);
    game.update(4.4);
  }
  assert.equal(game.state, 'over');
  assert.equal(game.lives, 0);
  assert.equal(events.filter(event => event === 'over').length, 1);
  assert.equal(game.score.accuracy, 0.25);
  game.start();
  assert.equal(game.score.score, 0);
  assert.equal(game.lives, 3);
  assert.equal(game.state, 'playing');
});

test('pause freezes the belt and blocks sorting until resume', () => {
  const { game } = makeGame();
  game.start();
  game.update(0.24);
  game.togglePause(true);
  const before = game.parcel.age;
  game.update(2);
  assert.equal(game.sort(0), false);
  assert.equal(game.parcel.age, before);
  game.togglePause();
  game.update(0.2);
  assert.ok(game.parcel.age > before);
  assert.equal(game.sort(0), true);
});

test('a confirmed extra life can revive a run once', () => {
  const { game } = makeGame();
  game.start();
  for (let i = 0; i < 3; i++) {
    game.update(0.34);
    game.update(5);
  }
  game.revive();
  assert.equal(game.lives, 1);
  assert.equal(game.state, 'playing');
  game.update(0.34);
  game.update(5);
  game.revive();
  assert.equal(game.state, 'over');
  assert.equal(game.lives, 0);
});

test('first shift teaches one safe delivery and guarantees an early express parcel', () => {
  const { game, events } = makeGame();
  game.start({ guided: true });
  game.update(0.2);
  game.update(20);
  assert.equal(game.parcel.practice, true);
  assert.ok(game.parcel.progress < 1);
  assert.equal(game.sort(1), false);
  assert.equal(game.lives, 3);
  assert.equal(game.sort(0), true);
  assert.equal(game.score.delivered, 0);

  game.start({ guided: true });
  const types = [];
  for (let i = 0; i < 5; i++) {
    game.update(0.4);
    assert.equal(Boolean(game.parcel.practice), false);
    types.push(game.parcel.type);
    assert.equal(game.sort(game.parcel.lane), true);
  }
  assert.deepEqual(types, ['normal', 'normal', 'express', 'normal', 'normal']);
  assert.equal(game.firstShiftComplete, true);
  assert.equal(game.firstShiftGoal, 0);
  assert.equal(game.state, 'playing');
  assert.ok(events.includes('firstShiftComplete'));
});
