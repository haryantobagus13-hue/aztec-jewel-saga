export class ScreenShake {
  constructor() { this.trauma = 0; this.offsetX = 0; this.offsetY = 0; }
  add(amount = 0.25) { this.trauma = Math.min(1, this.trauma + Math.max(0, amount)); }
  update(dt) {
    if (this.trauma <= 0) { this.offsetX = this.offsetY = 0; return; }
    const power = this.trauma * this.trauma * 11;
    this.offsetX = (Math.random() * 2 - 1) * power;
    this.offsetY = (Math.random() * 2 - 1) * power;
    this.trauma = Math.max(0, this.trauma - dt * 2.2);
  }
}
