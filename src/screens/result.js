import { loadLevelsData, loadSave, writeSave, showScreen } from "./nav.js";
import { initMapScreen } from "./map.js";

let levelsCache = [];
let initialized = false;
let lastResult = null;

function calculateStars(score, config) {
  const thresholds = Array.isArray(config?.stars) ? config.stars : [config?.targetScore || 0];
  return thresholds.slice(0, 3).reduce((count, value) => count + (score >= Number(value) ? 1 : 0), 0);
}

export async function renderResultScreen({ levelNumber = 1, level, score = 0, won, victory } = {}) {
  const root = document.getElementById("screen-result");
  if (!root) return;
  if (!levelsCache.length) levelsCache = await loadLevelsData();
  const number = Math.max(1, Number(levelNumber || level) || 1);
  const config = levelsCache.find(item => Number(item.level) === number) || levelsCache[0];
  const didWin = Boolean(won ?? victory);
  const numericScore = Math.max(0, Number(score) || 0);
  const earnedStars = didWin ? calculateStars(numericScore, config) : 0;
  const save = loadSave();
  save.bestScores[number] = Math.max(Number(save.bestScores[number]) || 0, numericScore);
  if (didWin) {
    save.stars[number] = Math.max(Number(save.stars[number]) || 0, earnedStars);
    const next = levelsCache.find(item => Number(item.level) === number + 1);
    if (next) save.unlockedLevel = Math.max(save.unlockedLevel, number + 1);
    save.currentLevel = next ? number + 1 : number;
  } else {
    save.currentLevel = number;
  }
  writeSave(save);
  lastResult = { level: number, score: numericScore, won: didWin, stars: earnedStars };
  const hasNext = didWin && levelsCache.some(item => Number(item.level) === number + 1);
  root.classList.add("aztec-screen", "az-screen-noise");
  root.innerHTML = `
    <div class="az-ornament"></div><div class="az-result-wrap">
      <div class="az-kicker">THE TEMPLE REMEMBERS</div><div class="az-result-emblem">${didWin ? "✧" : "⚒"}</div>
      <h2 class="az-result-title">${didWin ? "VICTORY" : "DEFEAT"}</h2>
      <div class="az-result-sub">${didWin ? "THE RELIC IS YOURS" : "THE TEMPLE TESTS YOU AGAIN"}</div>
      <div class="az-result-stars">${[1,2,3].map(n => `<span class="${n <= earnedStars ? "lit" : ""}">★</span>`).join("")}</div>
      <div class="az-result-score">LEVEL ${number} · SCORE ${numericScore.toLocaleString("id-ID")}</div>
      <div class="az-result-actions">
        <button class="az-btn" type="button" data-action="next" ${didWin ? "" : "disabled"}>${hasNext ? "NEXT LEVEL" : "BACK TO MAP"}</button>
        <button class="az-btn secondary" type="button" data-action="retry">RETRY</button>
        <button class="az-back" type="button" data-action="map">BACK TO MAP</button>
      </div>
    </div>`;
  root.querySelector('[data-action="next"]').addEventListener("click", async () => {
    if (!lastResult?.won) return;
    if (!hasNext) {
      const latestSave = loadSave();
      await initMapScreen(latestSave.currentLevel);
      showScreen("screen-map");
      return;
    }
    await launchLevel(number + 1);
  });
  root.querySelector('[data-action="retry"]').addEventListener("click", () => launchLevel(number));
  root.querySelector('[data-action="map"]').addEventListener("click", async () => {
    // Read persisted progress at click time; never rely on the render-time snapshot.
    const latestSave = loadSave();
    await initMapScreen(latestSave.currentLevel);
    showScreen("screen-map");
  });
}

async function launchLevel(number) {
  if (!levelsCache.length) levelsCache = await loadLevelsData();
  const config = levelsCache.find(item => Number(item.level) === Number(number));
  if (!config) return;
  const save = loadSave();
  save.currentLevel = Number(number);
  writeSave(save);
  const target = document.getElementById("hud-target");
  const score = document.getElementById("hud-score");
  const moves = document.getElementById("hud-moves");
  if (target) target.textContent = Number(config.targetScore).toLocaleString("id-ID");
  if (score) score.textContent = "0";
  if (moves) moves.textContent = String(config.moves);
  showScreen("screen-gameplay");
  window.dispatchEvent(new CustomEvent("aztec:level-start", { detail: { ...config } }));
}

export function initResultScreen() {
  if (initialized) return;
  window.addEventListener("aztec:game-end", async event => {
    await renderResultScreen(event.detail || {});
    showScreen("screen-result");
  });
  window.addEventListener("aztec:level-finished", async event => {
    await renderResultScreen(event.detail || {});
    showScreen("screen-result");
  });
  initialized = true;
}
