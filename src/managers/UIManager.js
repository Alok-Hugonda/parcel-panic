import { LANES, RULES } from '../config.js';

const GLYPHS = { ...{"house":"<path d=\"m3 11 9-8 9 8M5 10v10h14V10M10 20v-6h4v6\"/>","shop":"<path d=\"M4 10 6 4h12l2 6v2a2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0 2 2 0 0 1-4 0zm1 4v6h14v-6m-9 6v-4h4v4\"/>","airport":"<path d=\"M12 3c1 0 1.5 1.1 1.5 2.5v4l7 4v2l-7-1.7v4l2.5 1.7v1.5l-4-1-4 1v-1.5l2.5-1.7v-4l-7 1.7v-2l7-4v-4C10.5 4.1 11 3 12 3Z\"/>","parcel":"<path d=\"m3 7 9-4 9 4v10l-9 4-9-4zm0 0 9 4 9-4m-9 4v10m-4-16 9 4v4\"/>","express":"<path d=\"m13 2-8 12h6l-1 8 9-12h-6z\"/>","mystery":"<path d=\"M8 8a4 4 0 1 1 6 3.5c-1.5.8-2 1.5-2 3.5m0 4h.01\"/>","fragile":"<path d=\"M7 3h10v5a5 5 0 0 1-10 0zm5 10v7m-4 0h8\"/>","heavy":"<path d=\"M9 7a3 3 0 1 1 6 0m-8 0h10l4 13H3z\"/>"},
  sound: '<path d="M4 9h4l4-4v14l-4-4H4zm12 0a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>',
  mute: '<path d="M4 9h4l4-4v14l-4-4H4zm12 1 5 5m0-5-5 5"/>',
  expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  shrink: '<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="m10 3-.8 2.4-2 .9L4.8 6l-1.6 2.8 1.5 1.9v2.6l-1.5 1.9L4.8 18l2.4-.3 2 .9L10 21h4l.8-2.4 2-.9 2.4.3 1.6-2.8-1.5-1.9v-2.6l1.5-1.9L19.2 6l-2.4.3-2-.9L14 3z"/>',
  trophy: '<path d="M7 4h10v6a5 5 0 0 1-10 0zm0 2H4v2a4 4 0 0 0 4 4m9-6h3v2a4 4 0 0 1-4 4m-4 3v5m-4 0h8"/>',
  pause: '<path d="M9 5v14m6-14v14" stroke-width="3"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>',
};

export const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + GLYPHS[name] + '</svg>';
export const formatTime = value => Math.floor(value / 60) + ':' + String(Math.floor(value % 60)).padStart(2, '0');
const number = value => value.toLocaleString();
const percent = value => Math.round(value * 100) + '%';
const byId = id => document.getElementById(id);
const metrics = rows => '<dl class="results">' + rows.map(([name, value]) => '<div><dt>' + name + '</dt><dd>' + value + '</dd></div>').join('') + '</dl>';
const action = (name, caption, primary = false) => '<button type="button" class="' + (primary ? 'primary' : 'secondary') + '" data-action="' + name + '">' + caption + '</button>';

export class UIManager {
  constructor() {
    this.app = byId('app');
    this.overlay = byId('overlay');
    this.dialog = byId('dialog');
    this.hero = byId('hero');
    this.arena = byId('arena');
    this.announcement = byId('announcement');
    this.machineLabel = byId('machine-label');
    this.lanes = byId('lanes');
    this.lanes.innerHTML = LANES.map((lane, i) =>
      '<button type="button" class="lane" data-lane="' + i + '" style="--lane:' + lane.bright + ';--lane-pale:' + lane.pale + '" aria-keyshortcuts="' + lane.key + ' ' + lane.code +
      '"><span class="lane-icon">' + icon(lane.id) + '</span><span class="lane-name">' + lane.name +
      '</span><span class="keys" aria-hidden="true"><kbd>' + lane.key + '</kbd><kbd>' + lane.arrow + '</kbd></span></button>'
    ).join('');
    document.querySelector('[data-panel="settings"]').innerHTML = icon('settings');
    byId('trophy').innerHTML = icon('trophy');
    byId('pause').innerHTML = icon('pause');
    byId('fullscreen').hidden = !document.fullscreenEnabled;
    this.fields = Object.fromEntries(['score', 'lives', 'level', 'combo', 'multiplier', 'time', 'next', 'record'].map(id => [id, byId(id)]));
    this.state('menu');
  }

  settings(settings) {
    const sound = byId('sound');
    sound.innerHTML = icon(settings.muted ? 'mute' : 'sound');
    sound.setAttribute('aria-label', settings.muted ? 'Unmute sound' : 'Mute sound');
    sound.setAttribute('aria-pressed', String(settings.muted));
    const fullscreen = byId('fullscreen');
    fullscreen.innerHTML = icon(document.fullscreenElement ? 'shrink' : 'expand');
    fullscreen.setAttribute('aria-label', document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen');
    document.body.classList.toggle('reduced', settings.reduced);
  }

  state(state) {
    this.app.dataset.state = state;
    this.hero.hidden = state !== 'menu';
    this.arena.hidden = state === 'menu';
    this.overlay.hidden = state === 'menu' || state === 'playing';
    this.arena.inert = !this.overlay.hidden;
    this.machineLabel.textContent = { menu: '', playing: 'Belt running', paused: 'Paused', over: 'Shift complete' }[state];
    for (const button of this.lanes.children) button.disabled = state !== 'playing';
    if (state === 'playing' || state === 'menu') this.announce('');
  }

  update(game, high) {
    const { score, elapsed, level, lives, queue } = game;
    const values = { score: number(score.score), level, combo: score.combo, multiplier: '×' + score.multiplier, time: formatTime(elapsed), record: number(high) };
    const playing = game.state === 'playing';
    const practiceLane = playing && game.parcel?.practice ? game.parcel.lane : -1;
    if (practiceLane !== this.practiceLane) {
      this.lanes.children[this.practiceLane]?.classList.remove('practice-target');
      this.lanes.children[practiceLane]?.classList.add('practice-target');
      this.practiceLane = practiceLane;
    }
    if (playing) {
      let label = 'Belt running';
      if (practiceLane !== -1) label = 'Practice · Match the highlighted lane';
      else if (game.firstShiftGoal) label = 'First shift · ' + score.delivered + '/' + game.firstShiftGoal + ' delivered';
      if (this.machineLabel.textContent !== label) this.machineLabel.textContent = label;
    }
    for (const [key, value] of Object.entries(values)) {
      const field = this.fields[key];
      if (field.textContent !== String(value)) field.textContent = value;
    }
    const livesLabel = lives + ' lives left';
    if (this.fields.lives.getAttribute('aria-label') !== livesLabel) {
      this.fields.lives.setAttribute('aria-label', livesLabel);
      this.fields.lives.innerHTML = '♥'.repeat(lives) + '<span class="lost">' + '♥'.repeat(RULES.lives - lives) + '</span>';
    }
    const next = queue.map(plan => plan.type === 'mystery' ? 'mystery' : LANES[plan.lane].id);
    if (this.fields.next.dataset.icons !== next.join()) {
      this.fields.next.dataset.icons = next.join();
      this.fields.next.setAttribute('aria-label', next.map(id => LANES.find(lane => lane.id === id)?.name ?? 'Mystery').join(', '));
      this.fields.next.innerHTML = next.map(id => '<span style="color:' + (LANES.find(lane => lane.id === id)?.dark ?? '#7340a9') + '">' + icon(id) + '</span>').join('');
    }
  }

  flash(index) {
    const lane = this.lanes.children[index];
    lane.classList.add('flash');
    clearTimeout(lane.flashTimer);
    lane.flashTimer = setTimeout(() => lane.classList.remove('flash'), 190);
  }

  announce(label) {
    clearTimeout(this.noticeTimer);
    this.announcement.textContent = label;
    if (label) this.noticeTimer = setTimeout(() => { this.announcement.textContent = ''; }, 1150);
  }

  pause() {
    this.state('paused');
    this.overlay.innerHTML = '<div class="overlay-card"><h2 class="overlay-title">Shift paused</h2><p>Ready to get the belt moving again?</p><div class="overlay-actions">' +
      action('pause', 'Resume', true) + action('menu', 'Main menu') + '</div></div>';
    this.overlay.querySelector('button').focus();
  }

  gameOver(game, high, record, reward) {
    this.state('over');
    const { score, level, elapsed } = game;
    this.overlay.innerHTML = '<div class="overlay-card">' + (record ? '<p class="overlay-kicker">★ NEW PERSONAL BEST</p>' : '') +
      '<h2 class="overlay-title">' + number(score.score) + ' points</h2>' +
      metrics([['Personal best', number(high)], ['Delivered', score.delivered], ['Accuracy', percent(score.accuracy)], ['Best combo', score.bestCombo], ['Level', level], ['Survival', formatTime(elapsed)]]) +
      '<div class="overlay-actions">' + action('restart', 'Play again', true) + action('menu', 'Main menu') +
      (reward ? action('revive', 'Watch for +1 life') + '</div><p class="overlay-note" id="ad-note" aria-live="polite"></p>' : '</div>') + '</div>';
    this.overlay.querySelector('button').focus();
  }

  showPanel(name, store) {
    const { stats, settings } = store;
    const titles = { help: 'How to play', settings: 'Settings', stats: 'Statistics', credits: 'Credits' };
    const checkbox = (key, label) => '<label>' + label + '<input type="checkbox" name="' + key + '"' + (settings[key] ? ' checked' : '') + '></label>';
    const range = (key, label) => '<label>' + label + '<input type="range" min="0" max="1" step="0.01" name="' + key + '" value="' + settings[key] + '"></label>';
    const contents = {
      help: '<p>Watch the parcel on the belt. Send it to the matching lane before it crosses the sort line.</p><p><kbd>A</kbd> / <kbd>←</kbd> Residential<br><kbd>S</kbd> / <kbd>↓</kbd> Commercial<br><kbd>D</kbd> / <kbd>→</kbd> Airport</p><p>On touchscreens, tap a delivery lane. Press <kbd>Esc</kbd> to pause and <kbd>M</kbd> to mute.</p><p>You have three lives. Streaks multiply your score. Gold express parcels pay more before their timer expires. Fragile parcels give bonus points, purple parcels reveal their symbol mid-belt, and heavy parcels travel more slowly.</p>',
      settings: '<form class="settings">' + range('music', 'Music volume') + range('effects', 'Sound effects') + checkbox('muted', 'Mute all audio') +
        '<label>Graphics<select name="graphics">' + ['low', 'medium', 'high'].map(value => '<option value="' + value + '"' +
        (value === settings.graphics ? ' selected' : '') + '>' + value[0].toUpperCase() + value.slice(1) + '</option>').join('') + '</select></label>' +
        checkbox('reduced', 'Reduced motion') + checkbox('shake', 'Screen shake') + '</form><div class="overlay-actions">' +
        (document.fullscreenEnabled ? action('fullscreen', 'Toggle fullscreen') : '') + action('reset-confirm', 'Reset statistics') + '</div><p class="danger" id="reset-note" hidden></p>',
      stats: metrics([['Personal best', number(stats.high)], ['Games played', stats.games], ['Delivered', stats.delivered], ['Accuracy', percent(stats.attempts ? stats.delivered / stats.attempts : 0)], ['Best combo', stats.combo], ['Highest level', stats.level], ['Playtime', formatTime(stats.seconds)]]),
      credits: `
        <p>Created by <strong>Alok Hugonda</strong>.</p>
        <p><a class="credits-link" href="https://github.com/Alok-Hugonda/parcel-panic" target="_blank" rel="noopener noreferrer">View Parcel Panic on GitHub</a></p>
        <p>Questions? <a class="credits-link" href="mailto:alok.r.hugonda@gmail.com">alok.r.hugonda@gmail.com</a></p>
      `,
    };
    if (!titles[name]) return;
    this.dialog.innerHTML = '<div class="dialog-head"><h2 id="dialog-title">' + titles[name] + '</h2><button type="button" class="tool" data-action="close" aria-label="Close">' +
      icon('close') + '</button></div>' + contents[name];
    if (!this.dialog.open) this.dialog.showModal();
  }
}
