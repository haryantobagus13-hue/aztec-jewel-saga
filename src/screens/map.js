import { loadLevelsData, loadSave, writeSave, showScreen } from "./nav.js";

let levelsCache = [];
let selectedLevel = null;

export async function initMapScreen(focusLevel = null) {
  const root = document.getElementById("screen-map");
  if (!root) return;
  root.classList.add("aztec-screen", "az-screen-noise");
  try {
    if (!levelsCache.length) levelsCache = await loadLevelsData();
    const save = loadSave();
    const focus = Math.min(levelsCache.length || 1, Math.max(1, Number(focusLevel || save.currentLevel) || 1));
    const nodeMarkup = levelsCache.map((level, index) => {
      const unlocked = Number(level.level) <= save.unlockedLevel;
      const stars = Math.max(0, Math.min(3, Number(save.stars[level.level]) || 0));
      const position = [
        { left: "50%", top: "690px" },
        { left: "27%", top: "425px" },
        { left: "67%", top: "155px" }
      ][index] || { left: `${index % 2 ? 27 : 67}%`, top: `${690 - index * 250}px` };
      return `<button class="az-map-node ${unlocked ? "" : "locked"}" type="button" data-level="${level.level}" style="left:${position.left};top:${position.top}" ${unlocked ? "" : "disabled"} aria-label="Level ${level.level}, ${unlocked ? "terbuka" : "terkunci"}">
        <span class="az-node-orb">${unlocked ? String(level.level).padStart(2, "0") : "✦"}</span>
        <span class="az-node-name">TEMPLE ${String(level.level).padStart(2, "0")}</span>
        <span class="az-node-stars">${[1,2,3].map(n => `<span class="${n <= stars ? "" : "empty"}">${n <= stars ? "★" : "☆"}</span>`).join("")}</span>
      </button>`;
    }).join("");
    root.innerHTML = `
      <div class="az-ornament"></div>
      <header class="az-map-head"><div><div class="az-kicker">THE LOST KINGDOM</div><h2>SAGA MAP</h2></div><button class="az-back" type="button" data-action="back">MAIN MENU</button></header>
      <div class="az-map-scroll" data-map-scroll><div class="az-map-stage">
        <svg class="az-map-path" viewBox="0 0 360 820" preserveAspectRatio="none" aria-hidden="true"><path d="M180 690 C180 600 88 575 97 470 S210 355 180 285 S240 205 241 155"/></svg>
        ${nodeMarkup}
        <div style="position:absolute;left:50%;top:45px;transform:translateX(-50%);text-align:center;opacity:.6;pointer-events:none"><div class="az-kicker">THE SUN ALTAR</div><div style="font-size:28px;color:#c5a15e">⌁</div></div>
      </div></div>
      <div class="az-map-bottom"><div class="az-kicker" style="text-align:center">CHOOSE YOUR DESTINY · ${levelsCache.length} TEMPLES</div></div>
      <div class="az-level-modal" data-modal hidden><div class="az-level-card" role="dialog" aria-modal="true" aria-labelledby="az-level-title">
        <button class="az-close" type="button" data-action="close" aria-label="Tutup">×</button><div class="az-kicker">TEMPLE CHALLENGE</div><h3 id="az-level-title">LEVEL 01</h3>
        <div class="az-level-stats"><div class="az-stat"><small>TARGET SCORE</small><strong data-target>0</strong></div><div class="az-stat"><small>MOVES</small><strong data-moves>0</strong></div></div>
        <div class="az-kicker" data-best style="margin-bottom:18px">BEST SCORE · 0</div><button class="az-btn" type="button" data-action="start">MULAI</button>
      </div></div>`;
    root.querySelector('[data-action="back"]').addEventListener("click", () => showScreen("screen-menu"));
    root.querySelectorAll("[data-level]").forEach(button => button.addEventListener("click", () => openLevel(Number(button.dataset.level))));
    root.querySelector('[data-action="close"]').addEventListener("click", closeModal);
    root.querySelector("[data-modal]").addEventListener("click", event => { if (event.target.matches("[data-modal]")) closeModal(); });
    root.querySelector('[data-action="start"]').addEventListener("click", startSelectedLevel);
    const node = root.querySelector(`[data-level="${focus}"]`);
    if (node) requestAnimationFrame(() => node.scrollIntoView({ block: "center", behavior: "smooth" }));
  } catch (error) {
    console.error("Aztec Saga map:", error);
    root.innerHTML = `<div class="az-menu-wrap"><div class="az-title">SAGA MAP</div><p>Data level tidak dapat dimuat. Periksa data/levels.json dan jalankan game melalui web server.</p><button class="az-btn secondary" data-action="back">KEMBALI</button></div>`;
    root.querySelector('[data-action="back"]').addEventListener("click", () => showScreen("screen-menu"));
  }
}

function openLevel(number) {
  const level = levelsCache.find(item => Number(item.level) === number);
  if (!level) return;
  const save = loadSave();
  if (number > save.unlockedLevel) return;
  selectedLevel = level;
  const modal = document.querySelector("#screen-map [data-modal]");
  modal.querySelector("#az-level-title").textContent = `LEVEL ${String(number).padStart(2, "0")}`;
  modal.querySelector("[data-target]").textContent = Number(level.targetScore).toLocaleString("id-ID");
  modal.querySelector("[data-moves]").textContent = String(level.moves);
  modal.querySelector("[data-best]").textContent = `BEST SCORE · ${(Number(save.bestScores[number]) || 0).toLocaleString("id-ID")}`;
  modal.hidden = false;
}

function closeModal() {
  const modal = document.querySelector("#screen-map [data-modal]");
  if (modal) modal.hidden = true;
  selectedLevel = null;
}

function startSelectedLevel() {
  if (!selectedLevel) return;
  const level = selectedLevel;
  const save = loadSave();
  save.currentLevel = Number(level.level);
  writeSave(save);
  closeModal();
  const target = document.getElementById("hud-target");
  const score = document.getElementById("hud-score");
  const moves = document.getElementById("hud-moves");
  if (target) target.textContent = Number(level.targetScore).toLocaleString("id-ID");
  if (score) score.textContent = "0";
  if (moves) moves.textContent = String(level.moves);
  showScreen("screen-gameplay");
  window.dispatchEvent(new CustomEvent("aztec:level-start", { detail: { ...level } }));
}

window.addEventListener("aztec:map-open", event => {
  const requested = event.detail?.focusLevel;
  initMapScreen(requested || loadSave().currentLevel);
});
