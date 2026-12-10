export class ParticleSystem {
  items = [];
  pool = [];

  burst(x, y, colors, count) {
    for (let i = 0; i < count; i++) {
      const particle = this.pool.pop() ?? {};
      Object.assign(particle, { x, y, dx: (Math.random() - 0.5) * 225, dy: -Math.random() * 195,
        life: 0.45 + Math.random() * 0.6, color: colors[i % colors.length], text: '' });
      this.items.push(particle);
    }
  }

  label(x, y, text, color) {
    const particle = this.pool.pop() ?? {};
    Object.assign(particle, { x, y, dx: 0, dy: -32, life: 0.85, color, text });
    this.items.push(particle);
  }

  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const item = this.items[i];
      item.life -= dt;
      if (item.life <= 0) {
        this.pool.push(item);
        this.items[i] = this.items.at(-1);
        this.items.pop();
        continue;
      }
      item.x += item.dx * dt;
      item.y += item.dy * dt;
      if (!item.text) item.dy += 270 * dt;
    }
  }

  draw(ctx) {
    ctx.save();
    ctx.font = '900 19px system-ui';
    ctx.textAlign = 'center';
    for (const item of this.items) {
      ctx.globalAlpha = Math.min(1, item.life * 3);
      ctx.fillStyle = item.color;
      if (item.text) ctx.fillText(item.text, item.x, item.y);
      else ctx.fillRect(item.x, item.y, 4, 6);
    }
    ctx.restore();
  }
}
