import { LANES, RULES, SPECIALS } from '../config.js';

export class Parcel {
  constructor(plan, duration) {
    Object.assign(this, plan);
    this.duration = duration;
    this.age = 0;
  }

  get progress() { return Math.min(1, this.age / this.duration); }
  get revealed() { return this.type !== 'mystery' || this.progress >= RULES.revealAt; }
  get countdown() { return Math.max(0, RULES.expressWindow - this.age); }

  draw(ctx, x, y, scale, destination) {
    const size = (this.type === 'heavy' ? 68 : 55) * scale;
    const lift = size * 0.22;
    const tint = SPECIALS[this.type]?.color ?? '#e9a25e';
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = '#090f20a8';
    ctx.beginPath();
    ctx.ellipse(0, size * 0.48, size * 0.72, size * 0.16, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = tint;
    ctx.beginPath();
    ctx.roundRect(-size / 2, -size / 2, size, size, 5 * scale);
    ctx.fill();
    ctx.strokeStyle = '#12192d';
    ctx.lineWidth = 2.5 * scale;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-size / 2, -size / 2);
    ctx.lineTo(-size * 0.32, -size / 2 - lift);
    ctx.lineTo(size * 0.64, -size / 2 - lift);
    ctx.lineTo(size / 2, -size / 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff6';
    ctx.fill();
    ctx.fillStyle = '#ffebbd99';
    ctx.fillRect(-size * 0.1, -size / 2, size * 0.2, size * 0.18);
    ctx.fillStyle = this.revealed ? '#152039' : '#48266b';
    ctx.beginPath();
    ctx.roundRect(-size * 0.33, -size * 0.28, size * 0.66, size * 0.63, 6 * scale);
    ctx.fill();
    const icon = this.revealed ? destination : null;
    if (icon?.complete && icon.naturalWidth) {
      ctx.drawImage(icon, -size * 0.23, -size * 0.2, size * 0.46, size * 0.46);
    } else {
      ctx.font = '900 ' + size * 0.4 + 'px system-ui';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.fillText(this.revealed ? LANES[this.lane].key : '?', 0, size * 0.18);
    }
    if (this.revealed) {
      ctx.fillStyle = LANES[this.lane].bright;
      ctx.fillRect(-size * 0.33, size * 0.39, size * 0.66, 3 * scale);
    }
    if (this.type in SPECIALS && this.type !== 'mystery') {
      ctx.textAlign = 'center';
      ctx.font = '850 ' + 12 * scale + 'px system-ui';
      ctx.fillStyle = '#30224a';
      const label = this.type === 'express' ? '⚡ ' + this.countdown.toFixed(1) + 's' : this.type.toUpperCase();
      const labelY = -size / 2 - lift - 6 * scale;
      ctx.fillText(label, this.type === 'fragile' ? 7 * scale : 0, labelY);
      if (this.type === 'fragile') {
        ctx.save();
        ctx.translate(-25 * scale, labelY - 10 * scale);
        ctx.scale(scale, scale);
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.lineTo(4, 0);
        ctx.lineTo(4, 3);
        ctx.quadraticCurveTo(4, 6, 0, 6);
        ctx.quadraticCurveTo(-4, 6, -4, 3);
        ctx.closePath();
        ctx.moveTo(0, 6);
        ctx.lineTo(0, 10);
        ctx.moveTo(-3, 10);
        ctx.lineTo(3, 10);
        ctx.strokeStyle = '#30224a';
        ctx.lineWidth = 1.25;
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }
}
