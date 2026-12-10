import { LANES, RULES } from '../config.js';
import { Conveyor } from './Conveyor.js';
import { DeliveryLane } from './DeliveryLane.js';
import { DifficultyManager } from './DifficultyManager.js';
import { Parcel } from './Parcel.js';
import { ParticleSystem } from './ParticleSystem.js';
import { ScoreManager } from './ScoreManager.js';

export class Game {
  constructor(canvas, icons, settings, emit, difficulty = new DifficultyManager()) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.icons = icons;
    this.settings = settings;
    this.emit = emit;
    this.difficulty = difficulty;
    this.conveyor = new Conveyor();
    this.lanes = LANES.map((lane, i) => new DeliveryLane(lane, icons[i]));
    this.reset();
    this.state = 'menu';
  }

  reset() {
    this.score = new ScoreManager();
    this.particles = new ParticleSystem();
    this.lives = RULES.lives;
    this.elapsed = 0;
    this.level = 1;
    this.parcel = null;
    this.activeFlight = null;
    this.queue = [this.difficulty.next(1), this.difficulty.next(1)];
    this.delay = 0.1;
    this.motion = 0;
    this.shake = 0;
    this.rewarded = false;
    this.lanes.forEach(lane => { lane.flash = 0; });
  }

  start() {
    this.reset();
    this.state = 'playing';
    this.emit('start');
  }

  togglePause(hidden = false) {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.emit('pause', { hidden });
    } else if (this.state === 'paused' && !hidden) {
      this.state = 'playing';
      this.emit('resume');
    }
  }

  revive() {
    if (this.rewarded || this.state !== 'over') return;
    this.rewarded = true;
    this.lives = 1;
    this.state = 'playing';
    this.emit('resume');
  }

  sort(lane) {
    if (this.state !== 'playing' || !this.parcel?.revealed || !this.lanes[lane]) return false;
    const parcel = this.parcel;
    const correct = lane === parcel.lane;
    const multiplier = this.score.multiplier;
    const points = correct ? this.score.success(parcel.type, parcel.countdown > 0) : 0;
    this.activeFlight = { parcel, lane, life: RULES.nextDelay, correct };
    this.parcel = null;
    this.delay = RULES.nextDelay;
    this.lanes[lane].flash = correct ? 0.46 : 0;
    if (correct) this.emit('correct', { lane, points, combo: multiplier < this.score.multiplier });
    else this.miss('Wrong lane');
    return true;
  }

  miss(reason) {
    this.parcel = null;
    this.delay = Math.max(this.delay, RULES.nextDelay);
    this.score.mistake();
    this.lives--;
    this.shake = 0.22;
    this.emit('mistake', { reason });
    if (!this.lives) {
      this.state = 'over';
      this.emit('over');
    }
  }

  update(dt) {
    if (this.state === 'over') {
      this.particles.update(dt);
      return;
    }
    if (this.state !== 'playing') return;
    this.elapsed += dt;
    const level = this.difficulty.level(this.elapsed);
    if (level > this.level) {
      this.level = level;
      this.queue = this.queue.map(plan => ({ ...this.difficulty.next(level), lane: plan.lane }));
      this.emit('level');
    }
    this.motion += dt * (110 + Math.min(8, level) * 13);
    this.shake = Math.max(0, this.shake - dt);
    for (const lane of this.lanes) lane.flash = Math.max(0, lane.flash - dt);
    this.particles.update(dt);
    if (this.activeFlight) {
      this.activeFlight.life -= dt;
      if (this.activeFlight.life <= 0) this.activeFlight = null;
    }
    if (this.parcel) {
      this.parcel.age += dt;
      if (this.parcel.age >= this.parcel.duration) this.miss('Parcel missed');
      return;
    }
    this.delay -= dt;
    if (this.delay > 0) return;
    const plan = this.queue.shift();
    this.queue.push(this.difficulty.next(level));
    this.parcel = new Parcel(plan, this.difficulty.travel(level, plan.type));
    this.emit('parcel', plan);
  }

  geometry() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    return { w, h, start: Math.min(60, w * 0.14), end: w - Math.min(68, w * 0.14),
      belt: h * 0.36, track: Math.min(73, h * 0.37), docks: h * 0.78, scale: Math.min(1.2, h / 228) };
  }

  celebration(points, index) {
    if (this.settings.reduced || !this.canvas.clientWidth) return;
    const { x, y } = this.lanes[index].position(index, this.geometry());
    this.particles.label(x, y - 26, '+' + points, LANES[index].dark);
    this.particles.burst(x, y, [LANES[index].bright, '#fff'], { low: 0, medium: 7, high: 16 }[this.settings.graphics]);
  }

  confetti() {
    if (this.settings.reduced || this.settings.graphics === 'low') return;
    const { w, h } = this.geometry();
    for (const x of [0.16, 0.32, 0.68, 0.84]) {
      this.particles.burst(w * x, h * 0.7, [...LANES.map(lane => lane.bright), '#facc15'], this.settings.graphics === 'high' ? 24 : 12);
    }
  }

  render() {
    if (this.state === 'menu' || !this.ctx) return;
    const geometry = this.geometry();
    const { w, h, start, end, belt, scale } = geometry;
    if (!w || !h) return;
    const dpr = Math.min(globalThis.devicePixelRatio || 1, this.settings.graphics === 'low' ? 1 : 2);
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
    const ctx = this.ctx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.conveyor.draw(ctx, geometry, this.motion, this.settings.reduced);
    ctx.save();
    if (this.shake && this.settings.shake && !this.settings.reduced) ctx.translate(Math.sin(this.shake * 110) * 4, 0);
    this.lanes.forEach((lane, index) => lane.draw(ctx, index, geometry));
    if (this.parcel) {
      const x = start + (end - start) * this.parcel.progress;
      this.parcel.draw(ctx, x, belt, scale, this.icons[this.parcel.lane]);
    }
    if (this.activeFlight) {
      const { parcel, lane, life, correct } = this.activeFlight;
      const from = start + (end - start) * parcel.progress;
      const to = this.lanes[lane].position(lane, geometry);
      const t = this.settings.reduced ? 1 : 1 - life / RULES.nextDelay;
      ctx.globalAlpha = (1 - t) * (correct ? 1 : 0.72);
      parcel.draw(ctx, from + (to.x - from) * t, belt + (to.y - belt) * t - Math.sin(t * Math.PI) * 18, scale * (1 - t * 0.47), this.icons[parcel.lane]);
      ctx.globalAlpha = 1;
    }
    this.particles.draw(ctx);
    ctx.restore();
  }
}
