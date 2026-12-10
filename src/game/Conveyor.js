export class Conveyor {
  draw(ctx, geometry, motion, reduced) {
    const { w, h, belt, track, start, end } = geometry;
    ctx.fillStyle = '#d5c5f5';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#b39bda';
    for (let x = 0; x < w; x += 36) ctx.fillRect(x, 0, 1, h);
    for (let y = 0; y < h; y += 28) ctx.fillRect(0, y, w, 1);
    ctx.fillStyle = '#6c57a6';
    ctx.fillRect(0, belt - track * 0.66, w, track * 1.55);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, belt - track / 2, w, track);
    ctx.clip();
    ctx.fillStyle = '#3b305e';
    ctx.fillRect(0, belt - track / 2, w, track);
    const offset = reduced ? 0 : motion % 25;
    for (let x = offset - 25; x < w; x += 25) {
      ctx.fillStyle = '#5888b4';
      ctx.fillRect(x, belt - track / 2, 20, track);
      ctx.fillStyle = '#91c8df';
      ctx.fillRect(x + 3, belt - track / 2, 2, track);
    }
    ctx.restore();
    ctx.fillStyle = '#30224a';
    ctx.fillRect(0, belt - track * 0.58, w, 3);
    ctx.fillStyle = '#30224a';
    ctx.fillRect(0, belt + track * 0.51, w, 13);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, belt + track * 0.57, w, 7);
    ctx.clip();
    ctx.fillStyle = '#ffca58';
    for (let x = -12; x < w; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, belt + track * 0.53);
      ctx.lineTo(x + 10, belt + track * 0.53);
      ctx.lineTo(x + 19, belt + track * 0.73);
      ctx.lineTo(x + 9, belt + track * 0.73);
      ctx.fill();
    }
    ctx.restore();
    ctx.font = '800 11px system-ui';
    ctx.fillStyle = '#3a2858';
    ctx.fillText('INCOMING', start - 12, Math.max(17, belt - track * 0.68 - 18));
    ctx.textAlign = 'center';
    ctx.fillStyle = '#3a2858';
    ctx.fillText('SORT LINE', end, Math.max(17, belt - track * 0.68 - 18));
    ctx.textAlign = 'start';
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#ffdd89';
    ctx.beginPath();
    ctx.moveTo(end, belt - track * 0.6);
    ctx.lineTo(end, belt + track * 0.68);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}
