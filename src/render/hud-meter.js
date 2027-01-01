export function updateTargetMeter(score, targetScore) {
  const fill = document.getElementById("hud-progress-fill");
  const label = document.getElementById("hud-progress-label");
  const meter = fill?.parentElement;
  const target = Math.max(1, Number(targetScore) || 1);
  const current = Math.max(0, Number(score) || 0);
  const pct = Math.max(0, Math.min(100, Math.round((current / target) * 100)));
  if (fill) fill.style.width = `${pct}%`;
  if (label) label.textContent = `${pct}%`;
  if (meter) meter.setAttribute("aria-valuenow", String(pct));
}
