const GEM_COLORS = {
  jade: ["#4ef0b8", "#0f7a58"], turquoise: ["#4ce8ff", "#0d6e96"], ruby: ["#ff5c77", "#9c1736"],
  amber: ["#ffd54f", "#b56c0d"], amethyst: ["#c78bff", "#5b249e"], sunstone: ["#ff9c42", "#b8470e"]
};
export class ParticlePool {
  constructor(capacity = 260) {
    this.pool = Array.from({ length: capacity }, () => ({ active: false, x: 0, y: 0, vx: 0, vy: 0, size: 4, life: 0, maxLife: .4, color: "#ffd54f", rot: 0, vRot: 0 }));
    this.rings = []; this.popups = [];
  }
  spawnBurst(x, y, gemType, count = 14) {
    const [high, low] = GEM_COLORS[gemType] || ["#ffd54f", "#b56c0d"];
    let spawned = 0;
    for (const particle of this.pool) {
      if (particle.active) continue;
      const angle = Math.random() * Math.PI * 2, speed = 70 + Math.random() * 210;
      particle.active = true; particle.x = x; particle.y = y;
      particle.vx = Math.cos(angle) * speed; particle.vy = Math.sin(angle) * speed - 60;
      particle.size = 3.5 + Math.random() * 5.5; particle.maxLife = .35 + Math.random() * .28; particle.life = particle.maxLife;
      particle.color = Math.random() > .35 ? high : low; particle.rot = Math.random() * Math.PI * 2; particle.vRot = (Math.random() - .5) * 10;
      if (++spawned >= count) break;
    }
  }
  spawnShockwave(x, y, color = "#ffe082", maxRadius = 72) { this.rings.push({ x, y, radius: 8, maxRadius, life: .32, maxLife: .32, color }); }
  spawnPopup(x, y, text, color = "#fff3c4") { this.popups.push({ x, y, text, color, life: .72, maxLife: .72 }); }
  update(dt) {
    for (const p of this.pool) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) { p.active = false; continue; }
      p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vRot * dt;
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const ring = this.rings[i]; ring.life -= dt;
      const t = 1 - Math.max(0, ring.life / ring.maxLife);
      ring.radius = 8 + (ring.maxRadius - 8) * (1 - Math.pow(1 - t, 3));
      if (ring.life <= 0) this.rings.splice(i, 1);
    }
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const popup = this.popups[i]; popup.life -= dt; popup.y -= 46 * dt;
      if (popup.life <= 0) this.popups.splice(i, 1);
    }
  }
  draw(ctx) {
    for (const p of this.pool) {
      if (!p.active) continue;
      ctx.save(); ctx.globalAlpha = Math.max(0, p.life / p.maxLife); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = p.color; ctx.beginPath(); ctx.moveTo(0, -p.size); ctx.lineTo(p.size * .85, p.size * .5); ctx.lineTo(-p.size * .85, p.size * .7); ctx.closePath(); ctx.fill(); ctx.restore();
    }
    for (const ring of this.rings) {
      const alpha = Math.max(0, ring.life / ring.maxLife);
      ctx.save(); ctx.globalAlpha = alpha * .85; ctx.strokeStyle = ring.color; ctx.lineWidth = 3.5 * alpha + 1;
      ctx.beginPath(); ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    for (const popup of this.popups) {
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, popup.life / popup.maxLife * 1.4));
      ctx.font = "800 16px system-ui,sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(10,12,18,.9)";
      ctx.strokeText(popup.text, popup.x, popup.y); ctx.fillStyle = popup.color; ctx.fillText(popup.text, popup.x, popup.y); ctx.restore();
    }
  }
}
