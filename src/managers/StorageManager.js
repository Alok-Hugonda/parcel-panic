import { DEFAULT_SETTINGS } from '../config.js';

const DEFAULT_STATS = { high: 0, games: 0, delivered: 0, attempts: 0, combo: 0, level: 0, seconds: 0 };
const SETTINGS_KEY = 'parcel-panic/settings-v1';
const STATS_KEY = 'parcel-panic/stats-v1';

export class StorageManager {
  constructor(storage) {
    try { this.storage = storage === undefined ? globalThis.localStorage : storage; } catch { this.storage = null; }
    const stats = this.read(STATS_KEY);
    this.stats = Object.fromEntries(Object.entries(DEFAULT_STATS).map(([key, fallback]) => {
      const value = stats[key];
      return [key, Number.isFinite(value) && value >= 0 ? value : fallback];
    }));
    const settings = this.read(SETTINGS_KEY);
    this.settings = { ...DEFAULT_SETTINGS, reduced: globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false };
    for (const name of ['music', 'effects']) {
      if (Number.isFinite(settings[name])) this.settings[name] = Math.min(1, Math.max(0, settings[name]));
    }
    for (const name of ['muted', 'reduced', 'shake']) {
      if (typeof settings[name] === 'boolean') this.settings[name] = settings[name];
    }
    if (['low', 'medium', 'high'].includes(settings.graphics)) this.settings.graphics = settings.graphics;
  }

  read(key) {
    try { return JSON.parse(this.storage?.getItem(key)) ?? {}; } catch { return {}; }
  }

  write(key, value) {
    try { this.storage?.setItem(key, JSON.stringify(value)); } catch { /* Retain current session values. */ }
  }

  updateSettings() { this.write(SETTINGS_KEY, this.settings); }

  recordHigh(score) {
    if (score <= this.stats.high) return false;
    this.stats.high = score;
    this.write(STATS_KEY, this.stats);
    return true;
  }

  finish(game) {
    const { score, level, elapsed } = game;
    this.stats.games++;
    this.stats.delivered += score.delivered;
    this.stats.attempts += score.delivered + score.errors;
    this.stats.combo = Math.max(this.stats.combo, score.bestCombo);
    this.stats.level = Math.max(this.stats.level, level);
    this.stats.seconds += elapsed;
    this.write(STATS_KEY, this.stats);
  }

  resetStats() {
    Object.assign(this.stats, DEFAULT_STATS);
    this.write(STATS_KEY, this.stats);
  }
}
