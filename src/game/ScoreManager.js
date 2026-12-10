import { RULES } from '../config.js';

export class ScoreManager {
  constructor() {
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.delivered = 0;
    this.errors = 0;
  }

  get multiplier() {
    if (this.combo >= 30) return 5;
    if (this.combo >= 20) return 4;
    if (this.combo >= 10) return 3;
    if (this.combo >= 5) return 2;
    return 1;
  }

  get accuracy() {
    const attempts = this.delivered + this.errors;
    return attempts ? this.delivered / attempts : 0;
  }

  success(type, fast) {
    const base = type === 'express' && fast ? RULES.points.express : RULES.points[type === 'fragile' ? 'fragile' : 'normal'];
    this.delivered++;
    this.combo++;
    this.bestCombo = Math.max(this.combo, this.bestCombo);
    const points = base * this.multiplier;
    this.score += points;
    return points;
  }

  mistake() {
    this.errors++;
    this.combo = 0;
  }
}
