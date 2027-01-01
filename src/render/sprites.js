const PALETTES = {
  jade:      { main: '#1fb87a', light: '#7df5be', dark: '#0b4f35', rim: '#c9ffe6', glyph: '#e8fff4' },
  turquoise: { main: '#1c9fd6', light: '#7ce0ff', dark: '#094363', rim: '#ccf5ff', glyph: '#e8fbff' },
  ruby:      { main: '#d9384e', light: '#ff8e9e', dark: '#66111e', rim: '#ffd1d8', glyph: '#ffeef1' },
  amber:     { main: '#e3a624', light: '#ffe27a', dark: '#6b4205', rim: '#fff2bd', glyph: '#fffbe6' },
  amethyst:  { main: '#8e4ad9', light: '#cfa3ff', dark: '#391263', rim: '#ecd9ff', glyph: '#f7efff' },
  sunstone:  { main: '#e66c22', light: '#ffb875', dark: '#6e2806', rim: '#ffe0c2', glyph: '#fff3e6' }
};

export class SpriteAtlas {
  constructor(gemTypes) {
    this.images = new Map();
    for (const t of gemTypes) {
      const img = new Image();
      img.onload = () => this.images.set(t, img);
      img.onerror = () => {};
      img.src = `./assets/gems/${t}.svg?v=2`;
    }
  }

  drawGem(ctx, tile, x, y, size, scaleX = 1, scaleY = 1, isSelected = false, parity = 0) {
    const { type, special } = tile;
    const pal = PALETTES[type] || PALETTES.amber;
    const pad = size * 0.07;
    const r = (size - pad * 2) * 0.48;

    ctx.save();
    ctx.translate(x + size * 0.5, y + size * 0.5);

    // Slot batu kuil: pola selang-seling agar tiap petak terbaca jelas.
    const slot = size * 0.92;
    const slotGradient = ctx.createLinearGradient(-slot * 0.5, -slot * 0.5, slot * 0.5, slot * 0.5);
    slotGradient.addColorStop(0, parity ? 'rgba(42, 35, 25, 0.96)' : 'rgba(24, 27, 28, 0.96)');
    slotGradient.addColorStop(1, parity ? 'rgba(10, 12, 14, 0.98)' : 'rgba(17, 14, 11, 0.98)');
    ctx.fillStyle = slotGradient;
    ctx.beginPath();
    ctx.roundRect(-slot * 0.5, -slot * 0.5, slot, slot, size * 0.12);
    ctx.fill();
    ctx.strokeStyle = parity ? 'rgba(230, 183, 91, 0.38)' : 'rgba(217, 164, 65, 0.22)';
    ctx.lineWidth = Math.max(1, size * 0.012);
    ctx.stroke();
    // Retakan/serat batu halus pada slot, deterministik berdasarkan parity.
    ctx.save();
    ctx.strokeStyle = parity ? 'rgba(238, 204, 135, 0.16)' : 'rgba(180, 158, 121, 0.12)';
    ctx.lineWidth = Math.max(0.6, size * 0.008);
    ctx.beginPath();
    if (parity) {
      ctx.moveTo(-slot * 0.34, slot * 0.28);
      ctx.lineTo(-slot * 0.18, slot * 0.12);
      ctx.lineTo(-slot * 0.22, -slot * 0.02);
      ctx.moveTo(slot * 0.18, -slot * 0.3);
      ctx.lineTo(slot * 0.08, -slot * 0.16);
    } else {
      ctx.moveTo(-slot * 0.3, -slot * 0.22);
      ctx.lineTo(-slot * 0.16, -slot * 0.1);
      ctx.moveTo(slot * 0.22, slot * 0.16);
      ctx.lineTo(slot * 0.32, slot * 0.28);
    }
    ctx.stroke();
    ctx.restore();

    ctx.scale(scaleX, scaleY);

    if (isSelected) {
      ctx.save();
      ctx.strokeStyle = '#fff0a8';
      ctx.lineWidth = 3;
      ctx.shadowColor = '#ffd15c';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.roundRect(-size * 0.46, -size * 0.46, size * 0.92, size * 0.92, size * 0.14);
      ctx.stroke();
      ctx.restore();
    }

    const img = this.images.get(type);
    if (img) {
      const ds = size * 0.88;
      ctx.drawImage(img, -ds * 0.5, -ds * 0.5, ds, ds);
    } else {
      // Drop shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      this._traceShape(ctx, type, r, 0, size * 0.05);
      ctx.fill();

      // Badan permata ber-bevel
      const grad = ctx.createLinearGradient(-r, -r, r, r);
      grad.addColorStop(0, pal.light);
      grad.addColorStop(0.45, pal.main);
      grad.addColorStop(1, pal.dark);
      ctx.fillStyle = grad;
      this._traceShape(ctx, type, r, 0, 0);
      ctx.fill();

      ctx.lineWidth = Math.max(1.5, size * 0.04);
      ctx.strokeStyle = pal.rim;
      ctx.stroke();

      // Inner bevel
      ctx.save();
      ctx.scale(0.76, 0.76);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.lineWidth = 1.6;
      this._traceShape(ctx, type, r, 0, 0);
      ctx.stroke();
      ctx.restore();

      // Glyph Aztec khas tiap permata
      this._drawGlyph(ctx, type, r, pal.glyph);

      // Highlight kilau atas
      ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.24, -r * 0.48, r * 0.34, r * 0.15, -0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    if (special) {
      this._drawSpecial(ctx, special, r);
    }
    ctx.restore();
  }

  _traceShape(ctx, type, r, ox, oy) {
    ctx.beginPath();
    if (type === 'jade') {
      ctx.roundRect(ox - r * 0.92, oy - r * 0.92, r * 1.84, r * 1.84, r * 0.26);
    } else if (type === 'turquoise') {
      ctx.arc(ox, oy, r * 0.94, 0, Math.PI * 2);
    } else if (type === 'ruby') {
      ctx.moveTo(ox, oy - r * 1.04);
      ctx.lineTo(ox + r * 0.94, oy - r * 0.22);
      ctx.lineTo(ox + r * 0.62, oy + r * 0.96);
      ctx.lineTo(ox - r * 0.62, oy + r * 0.96);
      ctx.lineTo(ox - r * 0.94, oy - r * 0.22);
      ctx.closePath();
    } else if (type === 'amber') {
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 2;
        const px = ox + Math.cos(a) * r * 0.98;
        const py = oy + Math.sin(a) * r * 0.98;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else if (type === 'amethyst') {
      ctx.moveTo(ox, oy - r * 1.02);
      ctx.lineTo(ox + r * 0.98, oy);
      ctx.lineTo(ox, oy + r * 1.02);
      ctx.lineTo(ox - r * 0.98, oy);
      ctx.closePath();
    } else {
      // Sunstone: bintang 6 sudut tajam
      const spikes = 12;
      for (let i = 0; i < spikes; i++) {
        const rad = i % 2 === 0 ? r * 1.04 : r * 0.66;
        const a = (Math.PI * 2 * i) / spikes - Math.PI / 2;
        const px = ox + Math.cos(a) * rad;
        const py = oy + Math.sin(a) * rad;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
  }

  _drawGlyph(ctx, type, r, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.4, r * 0.11);
    ctx.beginPath();
    if (type === 'jade') {
      ctx.strokeRect(-r * 0.34, -r * 0.34, r * 0.68, r * 0.68);
      ctx.strokeRect(-r * 0.14, -r * 0.14, r * 0.28, r * 0.28);
    } else if (type === 'turquoise') {
      ctx.arc(0, 0, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = (Math.PI / 4) * i;
        ctx.moveTo(Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32);
        ctx.lineTo(Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.64);
      }
      ctx.stroke();
    } else if (type === 'ruby') {
      ctx.moveTo(0, -r * 0.36);
      ctx.lineTo(r * 0.36, r * 0.24);
      ctx.lineTo(-r * 0.36, r * 0.24);
      ctx.closePath();
      ctx.stroke();
    } else if (type === 'amber') {
      ctx.strokeRect(-r * 0.32, -r * 0.32, r * 0.64, r * 0.64);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.12, 0, Math.PI * 2);
      ctx.fill();
    } else if (type === 'amethyst') {
      for (const yOff of [-0.22, 0.04, 0.3]) {
        ctx.moveTo(-r * 0.36, r * yOff);
        ctx.lineTo(-r * 0.12, r * (yOff - 0.12));
        ctx.lineTo(r * 0.12, r * (yOff + 0.12));
        ctx.lineTo(r * 0.36, r * yOff);
      }
      ctx.stroke();
    } else {
      ctx.ellipse(0, 0, r * 0.38, r * 0.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawSpecial(ctx, special, r) {
    ctx.save();
    ctx.strokeStyle = '#fff9d6';
    ctx.fillStyle = '#ffd86b';
    ctx.lineWidth = Math.max(2, r * 0.14);
    if (special === 'line_h') {
      ctx.beginPath(); ctx.moveTo(-r * 0.98, 0); ctx.lineTo(r * 0.98, 0); ctx.stroke();
    } else if (special === 'line_v') {
      ctx.beginPath(); ctx.moveTo(0, -r * 0.98); ctx.lineTo(0, r * 0.98); ctx.stroke();
    } else if (special === 'bomb') {
      ctx.beginPath(); ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2); ctx.stroke();
    } else if (special === 'prism') {
      ctx.beginPath(); ctx.arc(0, 0, r * 0.44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
}
