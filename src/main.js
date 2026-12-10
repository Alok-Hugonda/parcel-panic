import './styles.css';
import { LANES } from './config.js';
import { Game } from './game/Game.js';
import { AudioManager } from './managers/AudioManager.js';
import { InputManager } from './managers/InputManager.js';
import { StorageManager } from './managers/StorageManager.js';
import { UIManager } from './managers/UIManager.js';
import { CrazyGamesSDK } from './platform/CrazyGamesSDK.js';

const store = new StorageManager();
const { settings } = store;
const ui = new UIManager();
const audio = new AudioManager(settings);
const sdk = new CrazyGamesSDK(undefined, import.meta.env.VITE_CRAZYGAMES_ADS === 'true');
let sdkPlaying = false;
let recorded = false;
let roundOpen = false;
let adRunning = false;

function gameplay(active) {
  if (active === sdkPlaying) return;
  sdkPlaying = active;
  sdk.send(active ? 'gameplayStart' : 'gameplayStop');
}

void sdk.init().then(() => {
  sdk.send('loadingStart');
  sdk.send('loadingStop');
  if (sdkPlaying) sdk.send('gameplayStart');
});

const icons = LANES.map(lane => {
  const image = new Image();
  image.src = new URL('assets/images/' + lane.id + '.svg', new URL(import.meta.env.BASE_URL, document.baseURI)).href;
  return image;
});

function finishRound() {
  if (!roundOpen) return;
  roundOpen = false;
  store.finish(game);
}

const game = new Game(document.getElementById('board'), icons, settings, (event, detail) => {
  switch (event) {
    case 'start':
      recorded = false;
      roundOpen = true;
      ui.state('playing');
      gameplay(true);
      audio.setPlaying(true);
      break;
    case 'pause':
      if (!detail.hidden) gameplay(false);
      audio.setPlaying(false);
      ui.pause();
      break;
    case 'resume':
      ui.state('playing');
      gameplay(true);
      audio.setPlaying(true);
      break;
    case 'parcel':
      if (detail.type === 'express') {
        audio.play('express');
        if (game.firstShiftGoal) ui.announce('Express! Sort quickly for bonus points');
      }
      if (detail.type === 'mystery') ui.announce('Mystery parcel · wait for the symbol');
      break;
    case 'correct':
    case 'practiceComplete':
      audio.play('correct');
      ui.announce('Nice! Now deliver 5 parcels');
      break;
    case 'firstShiftComplete':
      audio.play('level');
      ui.announce('First shift complete! Keep sorting');
      break;
      audio.play(detail.combo ? 'combo' : 'correct');
      game.celebration(detail.points, detail.lane);
      ui.flash(detail.lane);
      if (detail.combo) ui.announce(game.score.multiplier + '× combo!');
      recorded = store.recordHigh(game.score.score) || recorded;
      break;
    case 'mistake':
      audio.play('mistake');
      ui.announce(detail.reason);
      break;
    case 'level':
      audio.play('level');
      ui.announce('Level ' + game.level + ' · belt speeding up');
      break;
    case 'over':
      gameplay(false);
      audio.setPlaying(false);
      if (recorded) {
        game.confetti();
        audio.play('record');
        sdk.send('happytime');
      } else {
        audio.play('over');
      }
      if (!sdk.adsAvailable || game.rewarded) finishRound();
      ui.gameOver(game, store.stats.high, recorded, sdk.adsAvailable && !game.rewarded);
      break;
  }
  ui.update(game, store.stats.high);
});

function menu() {
  gameplay(false);
  audio.setPlaying(false);
  finishRound();
  game.state = 'menu';
  ui.state('menu');
  ui.hero.querySelector('button').focus();
}

async function advert(type) {
  adRunning = true;
  ui.overlay.querySelectorAll('button').forEach(button => { button.disabled = true; });
  audio.blocked = true;
  audio.silence();
  try { return await sdk.ad(type); }
  finally {
    audio.blocked = false;
    adRunning = false;
    ui.overlay.querySelectorAll('button').forEach(button => { button.disabled = false; });
  }
}

async function doAction(name) {
  if (adRunning) return;
  audio.unlock();
  if (!['pause', 'enter', 'sound'].includes(name)) audio.play('click');

  switch (name) {
    case 'sound':
      settings.muted = !settings.muted;
      if (settings.muted) audio.silence();
      store.updateSettings();
      ui.settings(settings);
      break;
    case 'fullscreen':
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen?.();
      } catch { /* Fullscreen can be blocked by browser or iframe policies. */ }
      break;
    case 'start':
    case 'restart': {
      if (game.state === 'playing') break;
      const completed = game.state === 'over';
      finishRound();
      if (completed && game.elapsed >= 45 && sdk.adsAvailable) await advert('midgame');
      game.start({ guided: !game.firstShiftComplete });
      if (document.hidden) game.togglePause(true);
      break;
    }
    case 'enter':
      if (game.state === 'menu') void doAction('start');
      if (game.state === 'over') void doAction('restart');
      break;
    case 'pause':
      game.togglePause();
      break;
    case 'menu':
      menu();
      break;
    case 'close':
      ui.dialog.close();
      break;
    case 'reset-confirm': {
      const note = document.getElementById('reset-note');
      note.hidden = false;
      note.innerHTML = 'Clear all saved statistics? <button type="button" class="secondary" data-action="reset">Clear statistics</button>';
      note.querySelector('button').focus();
      break;
    }
    case 'reset':
      store.resetStats();
      recorded = false;
      ui.update(game, store.stats.high);
      ui.showPanel('settings', store);
      break;
    case 'revive':
      if (game.state !== 'over' || game.rewarded || !sdk.adsAvailable) break;
      if (await advert('rewarded')) {
        game.revive();
        if (document.hidden) game.togglePause(true);
      } else {
        const note = document.getElementById('ad-note');
        if (note) note.textContent = 'Ad unavailable. You can try again or start a new shift.';
        ui.overlay.querySelector('[data-action="revive"]')?.focus();
      }
      break;
  }
}

function showPanel(name) {
  if (adRunning) return;
  audio.unlock();
  audio.play('click');
  if (game.state === 'playing') game.togglePause();
  ui.showPanel(name, store);
}

document.getElementById('sound').dataset.action = 'sound';
document.getElementById('fullscreen').dataset.action = 'fullscreen';
const input = new InputManager(document.body, {
  playing: () => game.state === 'playing',
  action: name => { void doAction(name); },
  panel: showPanel,
  sort: lane => { audio.unlock(); game.sort(lane); },
  hide: () => { audio.silence(); game.togglePause(true); },
});

function adjustSettings(event) {
  const field = event.target;
  if (!(field instanceof HTMLInputElement || field instanceof HTMLSelectElement)) return;
  if (!Object.hasOwn(settings, field.name)) return;
  settings[field.name] = field.type === 'checkbox' ? field.checked : field.type === 'range' ? Number(field.value) : field.value;
  if (settings.muted) audio.silence();
  store.updateSettings();
  ui.settings(settings);
}

ui.dialog.addEventListener('input', adjustSettings);
document.addEventListener('fullscreenchange', () => ui.settings(settings));
ui.settings(settings);
ui.update(game, store.stats.high);

let frame;
let previous = 0;
function tick(now) {
  const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
  previous = now;
  game.update(dt);
  if (game.state === 'playing') ui.update(game, store.stats.high);
  game.render();
  frame = requestAnimationFrame(tick);
}
frame = requestAnimationFrame(tick);
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  finishRound();
  cancelAnimationFrame(frame);
  input.destroy();
  audio.setPlaying(false);
  audio.silence();
});
