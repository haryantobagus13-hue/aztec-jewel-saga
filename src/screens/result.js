import { navigateTo, readProgress, writeProgress, setActiveLevel } from "./menu.js";

let levelsCache = [];

async function getLevelConfig(levelNumber) {
  if (!levelsCache.length) {
    const response = await fetch(new URL("../../data/levels.json", import.meta.url));
    if (!response.ok) throw new Error("Tidak dapat membaca data level.");
    const data = await response.json();
    levelsCache = Array.isArray(data.levels) ? data.levels : [];
  }
  return levelsCache.find(item => Number(item.level) === Number(levelNumber)) || null;
}

export function renderResult() {
  const screen = document.getElementById("screen-result");
  if (!screen) return;
  screen.classList.add("aztec-screen", "az-screen-noise");
  screen.innerHTML = `<div class="az-ornament"></div><div class="az-result-wrap"><div class="az-kicker">THE TEMPLE REMEMBERS</div><div class="az-result-emblem">✧</div><h2 class="az-result-title">VICTORY</h2><div class="az-result-sub">YOUR LEGEND GROWS</div><div class="az-result-stars"><span>★</span><span>★</span><span>★</span></div><div class="az-result-score">SCORE · <span data-result-score>0</span></div><div class="az-result-actions"><button class="az-btn" type="button" data-action="next">NEXT LEVEL</button><button class="az-btn secondary" type="button" data-action="retry">RETRY</button><button class="az-back" type="button" data-action="map">BACK TO MAP</button></div></div>`;

  screen.querySelector('[data-action="next"]').addEventListener("click", () => {
    const state = screen._aztecResultState;
    if (!state) return;
    if (state.level >= levelsCache.length) {
      navigateTo("map");
      window.dispatchEvent(new CustomEvent("aztec:map-open", { detail: { focusLevel: state.level } }));
      return;
    }
    launchLevel(state.level + 1);
  });
  screen.querySelector('[data-action="retry"]').addEventListener("click", () => {
    const state = screen._aztecResultState;
    if (state) launchLevel(state.level);
  });
  screen.querySelector('[data-action="map"]').addEventListener("click", () => {
    const state = screen._aztecResultState;
    navigateTo("map");
    window.dispatchEvent(new CustomEvent("aztec:map-open", {
      detail: { focusLevel: state?.level || readProgress().activeLevel }
    }));
  });

  window.aztecShowResult = showResult;
  window.addEventListener("aztec:level-finished", event => showResult(event.detail || {}));
}

export async function showResult({ victory = false, score = 0, level: levelNumber } = {}) {
  const progress = readProgress();
  const level = Number(levelNumber || progress.activeLevel || 1);
  const config = await getLevelConfig(level);
  const numericScore = Math.max(0, Number(score) || 0);
  const thresholds = Array.isArray(config?.stars) ? config.stars : [config?.targetScore || 0];
  const earnedStars = victory
    ? thresholds.reduce((total, threshold) => total + (numericScore >= Number(threshold) ? 1 : 0), 0)
    : 0;
  const oldRecord = progress.levels[String(level)] || {};
  progress.levels[String(level)] = {
    bestScore: Math.max(Number(oldRecord.bestScore) || 0, numericScore),
    stars: Math.max(Number(oldRecord.stars) || 0, earnedStars),
    completed: Boolean(oldRecord.completed || victory)
  };
  if (victory) progress.unlockedLevel = Math.max(progress.unlockedLevel, level + 1);
  progress.activeLevel = level;
  writeProgress(progress);

  const screen = document.getElementById("screen-result");
  if (!screen) return;
  screen._aztecResultState = { level, victory, score: numericScore, stars: earnedStars };
  screen.querySelector(".az-result-emblem").textContent = victory ? "✧" : "⚒";
  screen.querySelector(".az-result-title").textContent = victory ? "VICTORY" : "DEFEAT";
  screen.querySelector(".az-result-sub").textContent = victory ? "THE RELIC IS YOURS" : "THE TEMPLE TESTS YOU AGAIN";
  screen.querySelector("[data-result-score]").textContent = numericScore.toLocaleString("id-ID");
  screen.querySelectorAll(".az-result-stars span").forEach((star, index) => {
    star.classList.toggle("lit", index < earnedStars);
  });
  const nextButton = screen.querySelector('[data-action="next"]');
  nextButton.textContent = victory ? (level >= levelsCache.length ? "SAGA MAP" : "NEXT LEVEL") : "NEXT LEVEL";
  nextButton.disabled = !victory;
  navigateTo("result");
}

async function launchLevel(levelNumber) {
  const config = await getLevelConfig(levelNumber);
  if (!config) {
    navigateTo("map");
    window.dispatchEvent(new CustomEvent("aztec:map-open", { detail: { focusLevel: levelNumber } }));
    return;
  }
  setActiveLevel(levelNumber);
  navigateTo("gameplay");
  window.dispatchEvent(new CustomEvent("aztec:level-start", { detail: { ...config } }));
}
