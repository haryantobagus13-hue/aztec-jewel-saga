import { loadSave, showScreen, setSoundEnabled } from "./nav.js";

export function initMenuScreen() {
  const root = document.getElementById("screen-menu");
  if (!root) return;
  const save = loadSave();
  root.classList.add("aztec-screen", "az-screen-noise");
  root.innerHTML = `
    <div class="az-ornament"></div>
    <div class="az-menu-wrap">
      <div class="az-kicker">THE TEMPLE OF SIX RELICS</div>
      <div class="az-menu-brand">
        <div class="sigil"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 5 62 22 82 18 78 39 95 50 78 61 82 82 61 78 50 95 39 78 18 82 22 61 5 50 22 39 18 18 39 22Z" fill="none" stroke="#e7c477" stroke-width="2"/><path d="M50 20 58 39 78 50 58 61 50 80 42 61 22 50 42 39Z" fill="#d7ad5c" fill-opacity=".16" stroke="#f3d99b" stroke-width="1.5"/><circle cx="50" cy="50" r="8" fill="#f2d18a"/></svg></div>
        <h1>AZTEC<br>JEWEL SAGA</h1>
        <p>COLLECT • MATCH • ASCEND</p>
      </div>
      <div class="az-menu-actions">
        <button class="az-btn" type="button" data-action="play">PLAY</button>
        <button class="az-btn secondary" type="button" data-action="continue">CONTINUE · LEVEL ${save.currentLevel}</button>
        <button class="az-btn secondary" type="button" data-action="sound" aria-pressed="${save.soundEnabled}">SOUND: ${save.soundEnabled ? "ON" : "OFF"}</button>
      </div>
      <div class="az-menu-foot">AN ANCIENT POWER AWAKENS</div>
    </div>`;
  root.querySelector('[data-action="play"]').addEventListener("click", () => {
    showScreen("screen-map");
    window.dispatchEvent(new CustomEvent("aztec:map-open", { detail: { focusLevel: 1 } }));
  });
  root.querySelector('[data-action="continue"]').addEventListener("click", () => {
    const latest = loadSave();
    showScreen("screen-map");
    window.dispatchEvent(new CustomEvent("aztec:map-open", { detail: { focusLevel: latest.currentLevel } }));
  });
  root.querySelector('[data-action="sound"]').addEventListener("click", event => {
    const enabled = !loadSave().soundEnabled;
    setSoundEnabled(enabled);
    event.currentTarget.textContent = `SOUND: ${enabled ? "ON" : "OFF"}`;
    event.currentTarget.setAttribute("aria-pressed", String(enabled));
  });
}
