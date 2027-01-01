const PALETTES = {
  jade: { main: "#25c48d", light: "#84ffd2", dark: "#0b5c43", rim: "#c7ffea" },
  turquoise: { main: "#1fb6d4", light: "#8cf0ff", dark: "#094e69", rim: "#d9fbff" },
  ruby: { main: "#e63956", light: "#ff96a8", dark: "#6e0e22", rim: "#ffd1d9" },
  amber: { main: "#f2b729", light: "#ffe885", dark: "#7c4c05", rim: "#fff5c4" },
  amethyst: { main: "#9b5de5", light: "#d6b3ff", dark: "#3c146e", rim: "#efe0ff" },
  sunstone: { main: "#f57627", light: "#ffc285", dark: "#7a2c05", rim: "#ffe3c4" }
};

export class SpriteAtlas {
  constructor(gemTypes) {
    this.images = new Map();
    for (const type of gemTypes) {
      const image = new Image();
      image.onload = () => this.images.set(type, image);
      image.onerror = () => {};
      image.src = new URL(`../../assets/gems/${type}.png`, import.meta.url).href;
    }
  }

  drawGem(ctx, tile, x, y, size, scaleX = 1, scaleY = 1, isSelected = false) {
    const { type, special } = tile;
    const palette = PALETTES[type] || PALETTES.amber;
    const radius = size * .41;
    ctx.save(); ctx.translate(x + size * .5, y + size * .5); ctx.scale(scaleX, scaleY);
    if (isSelected) {
      ctx.strokeStyle = "#fff1b8"; ctx.lineWidth = 3; ctx.shadowColor = "#ffd15c"; ctx.shadowBlur = 14;
      ctx.strokeRect(-size * .45, -size * .45, size * .9, size * .9); ctx.shadowBlur = 0;
    }
    const image = this.images.get(type);
    if (image) {
      const drawSize = size * .88;
      ctx.drawImage(image, -drawSize * .5, -drawSize * .5, drawSize, drawSize);
    } else {
      const gradient = ctx.createLinearGradient(-radius, -radius, radius, radius);
      gradient.addColorStop(0, palette.light); gradient.addColorStop(.45, palette.main); gradient.addColorStop(1, palette.dark);
      ctx.fillStyle = gradient; ctx.strokeStyle = palette.rim; ctx.lineWidth = 1.6; ctx.beginPath();
      if (type === "jade") {
        for (let i = 0; i < 6; i++) { const angle = Math.PI / 3 * i - Math.PI / 2; i ? ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius * 1.04) : ctx.moveTo(Math.cos(angle) * radius, Math.sin(angle) * radius * 1.04); }
      } else if (type === "turquoise") {
        ctx.moveTo(0, -radius * 1.06); ctx.lineTo(radius * .96, 0); ctx.lineTo(0, radius * 1.06); ctx.lineTo(-radius * .96, 0);
      } else if (type === "ruby") {
        ctx.moveTo(0, -radius * 1.05); ctx.quadraticCurveTo(radius * 1.05, -radius * .2, radius * .65, radius * .95);
        ctx.lineTo(-radius * .65, radius * .95); ctx.quadraticCurveTo(-radius * 1.05, -radius * .2, 0, -radius * 1.05);
      } else if (type === "amber") {
        ctx.roundRect(-radius * .88, -radius * .88, radius * 1.76, radius * 1.76, radius * .32);
      } else if (type === "amethyst") {
        for (let i = 0; i < 8; i++) { const angle = Math.PI / 4 * i + Math.PI / 8; i ? ctx.lineTo(Math.cos(angle) * radius * .98, Math.sin(angle) * radius * .98) : ctx.moveTo(Math.cos(angle) * radius * .98, Math.sin(angle) * radius * .98); }
      } else ctx.arc(0, 0, radius * .95, 0, Math.PI * 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (special) {
      ctx.strokeStyle = "#fff"; ctx.fillStyle = "#fff3b0"; ctx.lineWidth = 2.6; ctx.beginPath();
      if (special === "line_h") { ctx.moveTo(-radius * .95, 0); ctx.lineTo(radius * .95, 0); ctx.stroke(); }
      else if (special === "line_v") { ctx.moveTo(0, -radius * .95); ctx.lineTo(0, radius * .95); ctx.stroke(); }
      else if (special === "bomb") { ctx.arc(0, 0, radius * .56, 0, Math.PI * 2); ctx.stroke(); }
      else if (special === "prism") { ctx.arc(0, 0, radius * .42, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    }
    ctx.restore();
  }
}
