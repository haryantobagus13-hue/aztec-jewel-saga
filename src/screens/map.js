import { navigateTo, readProgress, setActiveLevel } from "./menu.js";

let levelData = [];
let mapReady = false;

async function loadLevels() {
  if (levelData.length) return levelData;
  const url = new URL("../../data/levels.json", import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Gagal memuat levels.json (${response.status}).`);
  const data = await response.json();
  levelData = Array.isArray(data.levels) ? data.levels : [];
  return levelData;
}

export async function renderMap() {
  const screen = document.getElementById("screen-map");
  if (!screen) return;
  screen.classList.add("aztec-screen", "az-screen-noise");

  try {
    const levels = await loadLevels();
    const progress = readProgress();
    const nodeMarkup = levels.map((level, index) => {
      const record = progress.levels[String(level.level)] || {};
      const unlocked = level.level <= progress.unlockedLevel;
      const stars = Math.max(0, Math.min(3, Number(record.stars) || 0));
      const position = [
        { left: "50%", top: "690px" },
        { left: "27%", top: "425px" },
        { left: "67%", top: "155px" }
      ][index] || { left: `${50 + (index % 2 ? -22 : 22)}%`, top: `${690 - index * 250}px` };
      return `
        <button class="az-map-node ${unlocked ? "" : "locked"}" type="button"
          data-level="${level.level}" ${unlocked ? "" : "disabled"}
          aria-label="Level ${level.level}, ${unlocked ? "terbuka" : "terkunci"}"
          style="left:${position.left};top:${position.top}">
          <span class="az-node-orb">${unlocked ? String(level.level).padStart(2, "0") : "✦"}</span>
          <span class="az-node-name">TEMPLE ${String(level.level).padStart(2, "0")}</span>
          <span class="az-node-stars">${[1,2,3].map(n => `<span class="${n <= stars ? "" : "empty"}">${n <= stars ? "★" : "☆"}</span>`).join("")}</span>
        </button>`;
    }).join("");

    screen.innerHTML = `
      <div class="az-ornament"></div>
      <header class="az-map-head">
        <div><div class="az-kicker">THE LOST KINGDOM</div><h2>SAGA MAP</h2></div>
        <button class="az-back" type="button" data-action="back-menu">MAIN MENU</button>
      </header>
      <div class="az-map-scroll" data-map-scroll>
        <div class="az-map-stage">
          <svg class="az-map-path" viewBox="0 0 360 820" preserveAspectRatio="none" aria-hidden="true">
            <path d="M180 690 C180 600 88 575 97 470 S210 355 180 285 S240 205 241 155"/>
            <path d="M180 690 C180 600 88 575 97 470" stroke-dasharray="2 11" opacity=".45"/>
          </svg>
          ${nodeMarkup}
          <div style="position:absolute;left:50%;top:45px;transform:translateX(-50%);text-align:center;opacity:.55;pointer-events:none">
            <div style="font:10px Georgia,serif;letter-spacing:.3em;color:#d4b36e">THE SUN ALTAR</div>
            <div style="font-size:28px;color:#c5a15e">⌁</div>
          </div>
        </div>
      </div>
      <div class="az-map-bottom"><div class="az-kicker" style="text-align:center">CHOOSE YOUR DESTINY · ${levels.length} TEMPLES</div></div>
      <div class="az-level-modal" data-level-modal hidden>
        <div class="az-level-card" role="dialog" aria-modal="true" aria-labelledby="az-level-title">
          <button class="az-close" type="button" data-action="close-modal" aria-label="Tutup">×</button>
          <div class="az-kicker">TEMPLE CHALLENGE</div>
          <h3 id="az-level-title">LEVEL 1</h3>
          <div class="az-level-stats">
            <div class="az-stat"><small>TARGET SCORE</small><strong data-stat-target>0</strong></div>
            <div class="az-stat"><small>MOVES</small><strong data-stat-moves>0</strong></div>
          </div>
          <div class="az-kicker" data-level-best style="margin-bottom:18px">BEST SCORE · 0</div>
          <button class="az-btn" type="button" data-action="start-level">MULAI</button>
        </div>
      </div>`;

    screen.querySelector('[data-action="back-menu"]').addEventListener("click", () => navigateTo("menu"));
    screen.querySelectorAll("[data-level]").forEach(button => {
      button.addEventListener("click", () => openLevel(Number(button.dataset.level)));
    });
    screen.querySelector('[data-action="close-modal"]').addEventListener("click", closeLevelModal);
    screen.querySelector("[data-level-modal]").addEventListener("click", event => {
      if (event.target.matches("[data-level-modal]")) closeLevelModal();
    });
    screen.querySelector('[data-action="start-level"]').addEventListener("click", startSelectedLevel);
    mapReady = true;
    focusLevel(readProgress().activeLevel);
  } catch (error) {
    console.error("Aztec Saga map:", error);
    screen.innerHTML = `<div class="az-menu-wrap"><div class="az-title">SAGA MAP</div><p style="color:#c8bda5">Data level tidak dapat dimuat. Periksa data/levels.json dan jalankan game melalui web server.</p><button class="az-btn secondary" data-action="back-menu">KEMBALI</button></div>`;
    screen.querySelector('[data-action="back-menu"]').addEventListener("click", () => navigateTo("menu"));
  }
}

let selectedLevel = null;

function openLevel(levelNumber) {
  const level = levelData.find(item => Number(item.level) === levelNumber);
  if (!level) return;
  const progress = readProgress();
  if (levelNumber > progress.unlockedLevel) return;
  selectedLevel = level;
  const screen = document.getElementById("screen-map");
  const modal = screen.querySelector("[data-level-modal]");
  const record = progress.levels[String(levelNumber)] || {};
  modal.querySelector("#az-level-title").textContent = `LEVEL ${String(levelNumber).padStart(2, "0")}`;
  modal.querySelector("[data-stat-target]").textContent = Number(level.targetScore).toLocaleString("id-ID");
  modal.querySelector("[data-stat-moves]").textContent = level.moves;
  modal.querySelector("[data-level-best]").textContent = `BEST SCORE · ${(Number(record.bestScore) || 0).toLocaleString("id-ID")}`;
  modal.hidden = false;
}

function closeLevelModal() {
  const modal = document.querySelector("#screen-map [data-level-modal]");
  if (modal) modal.hidden = true;
  selectedLevel = null;
}

function startSelectedLevel() {
  if (!selectedLevel) return;
  const level = selectedLevel;
  setActiveLevel(level.level);
  closeLevelModal();
  navigateTo("gameplay");
  window.dispatchEvent(new CustomEvent("aztec:level-start", { detail: { ...level } }));
}

function focusLevel(levelNumber) {
  if (!mapReady) return;
  const node = document.querySelector(`#screen-map [data-level="${levelNumber}"]`);
  if (node) node.scrollIntoView({ block: "center", behavior: "smooth" });
}

window.addEventListener("aztec:map-open", event => {
  if (!mapReady) return;
  closeLevelModal();
  const focus = event.detail?.focusLevel || readProgress().activeLevel;
  focusLevel(Math.min(levelData.length || 1, Math.max(1, focus)));
});
