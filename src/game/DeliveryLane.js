export class DeliveryLane {
  constructor(info, icon) {
    this.info = info;
    this.icon = icon;
    this.flash = 0;
  }

  position(index, geometry) {
    return { x: geometry.w * (index + 0.5) / 3, y: geometry.docks };
  }

  draw(ctx, index, geometry) {
    const { x, y } = this.position(index, geometry);
    const width = Math.min(115, geometry.w / 3 - 13);
    const height = Math.min(55, geometry.h * 0.25);
    const { bright, pale, dark } = this.info;
    ctx.save();
    ctx.translate(x, y);
    const outline = '#30224a';
    ctx.fillStyle = '#7d62a653';
    ctx.fillRect(-width / 2 + 3, -height / 2 + 4, width, height);
    ctx.fillStyle = bright;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-width / 2, -height / 2, width, height, [8, 8, 3, 3]);
    ctx.fill();
    ctx.stroke();
    const doorX = -width / 2 + 7;
    const doorY = -height / 2 + 7;
    const doorWidth = width - 14;
    const doorHeight = height - 8;
    ctx.fillStyle = this.flash > 0 ? '#fff0b5' : pale;
    ctx.beginPath();
    ctx.roundRect(doorX, doorY, doorWidth, doorHeight, [5, 5, 0, 0]);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = dark;
    ctx.globalAlpha = this.flash > 0 ? 0.15 : 0.45;
    for (let line = doorY + 7; line < doorY + doorHeight; line += 6) {
      ctx.beginPath();
      ctx.moveTo(doorX + 1, line);
      ctx.lineTo(doorX + doorWidth - 1, line);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (this.icon?.complete && this.icon.naturalWidth) {
      const iconY = -height / 2 - 5;
      ctx.fillStyle = this.flash > 0 ? dark : outline;
      ctx.beginPath();
      ctx.roundRect(-11, iconY - 1, 22, 20, 4);
      ctx.fill();
      ctx.drawImage(this.icon, -8.5, iconY, 17, 17);
    }
    ctx.restore();
  }
}
