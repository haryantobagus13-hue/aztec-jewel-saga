const STORAGE_KEY = "aztec_jewel_saga_save_v1";

const defaultSave = {
  unlockedLevel: 1,
  currentLevel: 1,
  soundEnabled: true,
  stars: {},
  bestScores: {}
};

export function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultSave, stars: {}, bestScores: {} };
    const parsed = JSON.parse(raw);
    return {
      unlockedLevel: Math.max(1, Number(parsed.unlockedLevel) || 1),
      currentLevel: Math.max(1, Number(parsed.currentLevel) || 1),
      soundEnabled: parsed.soundEnabled !== false,
      stars: parsed.stars && typeof parsed.stars === "object" ? parsed.stars : {},
      bestScores: parsed.bestScores && typeof parsed.bestScores === "object" ? parsed.bestScores : {}
    };
  } catch (error) {
    console.warn("Aztec Saga: save tidak dapat dibaca.", error);
    return { ...defaultSave, stars: {}, bestScores: {} };
  }
}

export function writeSave(next) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      ...defaultSave,
      ...next,
      unlockedLevel: Math.max(1, Number(next.unlockedLevel) || 1),
      currentLevel: Math.max(1, Number(next.currentLevel) || 1),
      soundEnabled: next.soundEnabled !== false,
      stars: next.stars && typeof next.stars === "object" ? next.stars : {},
      bestScores: next.bestScores && typeof next.bestScores === "object" ? next.bestScores : {}
    }));
    return true;
  } catch (error) {
    console.warn("Aztec Saga: save tidak dapat ditulis.", error);
    return false;
  }
}

export function showScreen(screenId) {
  const id = screenId.startsWith("screen-") ? screenId : `screen-${screenId}`;
  const target = document.getElementById(id);
  if (!target) {
    console.warn(`Aztec Saga: section "${id}" tidak ditemukan.`);
    return false;
  }
  document.querySelectorAll(".screen").forEach(element => {
    element.classList.toggle("active", element.id === id);
    element.setAttribute("aria-hidden", String(element.id !== id));
  });
  window.dispatchEvent(new CustomEvent("aztec:screen", { detail: { screenId: id } }));
  return true;
}

export const navigateTo = showScreen;

export async function loadLevelsData() {
  const response = await fetch(new URL("../../data/levels.json", import.meta.url), { cache: "no-store" });
  if (!response.ok) throw new Error("Gagal memuat data/levels.json");
  const data = await response.json();
  return Array.isArray(data.levels) ? data.levels : [];
}

export function readProgress() {
  const save = loadSave();
  const levelIds = new Set([
    ...Object.keys(save.stars),
    ...Object.keys(save.bestScores)
  ]);
  const levels = {};
  levelIds.forEach(level => {
    levels[level] = {
      stars: Math.max(0, Math.min(3, Number(save.stars[level]) || 0)),
      bestScore: Math.max(0, Number(save.bestScores[level]) || 0),
      completed: Number(save.stars[level]) > 0
    };
  });
  return {
    unlockedLevel: save.unlockedLevel,
    activeLevel: save.currentLevel,
    levels
  };
}

export function writeProgress(progress) {
  const save = loadSave();
  const stars = { ...save.stars };
  const bestScores = { ...save.bestScores };
  Object.entries(progress.levels || {}).forEach(([level, record]) => {
    stars[level] = Math.max(Number(stars[level]) || 0, Math.min(3, Number(record.stars) || 0));
    bestScores[level] = Math.max(Number(bestScores[level]) || 0, Number(record.bestScore) || 0);
  });
  return writeSave({
    ...save,
    unlockedLevel: Math.max(save.unlockedLevel, Number(progress.unlockedLevel) || 1),
    currentLevel: Math.max(1, Number(progress.activeLevel) || save.currentLevel),
    stars,
    bestScores
  });
}

export function setActiveLevel(level) {
  const save = loadSave();
  save.currentLevel = Math.max(1, Number(level) || 1);
  writeSave(save);
  return readProgress();
}

export function setSoundEnabled(enabled) {
  const save = loadSave();
  save.soundEnabled = Boolean(enabled);
  writeSave(save);
  window.dispatchEvent(new CustomEvent("aztec:sound", { detail: { enabled: save.soundEnabled } }));
}

export function isSoundEnabled() {
  return loadSave().soundEnabled;
}

export function renderMenu() {
  const screen = document.getElementById("screen-menu");
  if (!screen) return;
  screen.classList.add("aztec-screen", "az-screen-noise");
  screen.innerHTML = `
    <div class="az-ornament"></div>
    <div class="az-menu-wrap">
      <div class="az-kicker">THE TEMPLE OF SIX RELICS</div>
      <div class="az-menu-brand">
        <div class="sigil">${menuSigil()}</div>
        <h1>AZTEC<br>JEWEL SAGA</h1>
        <p>COLLECT • MATCH • ASCEND</p>
      </div>
      <div class="az-menu-actions">
        <button class="az-btn" type="button" data-action="play">PLAY</button>
        <button class="az-btn secondary" type="button" data-action="continue">CONTINUE</button>
        <button class="az-btn secondary" type="button" data-action="sound" aria-pressed="true">SOUND: ON</button>
      </div>
      <div class="az-menu-foot">AN ANCIENT POWER AWAKENS</div>
    </div>
  `;

  const soundButton = screen.querySelector('[data-action="sound"]');
  const syncSoundLabel = () => {
    const enabled = isSoundEnabled();
    soundButton.textContent = `SOUND: ${enabled ? "ON" : "OFF"}`;
    soundButton.setAttribute("aria-pressed", String(enabled));
  };
  syncSoundLabel();

  screen.querySelector('[data-action="play"]').addEventListener("click", () => {
    navigateTo("map");
    window.dispatchEvent(new CustomEvent("aztec:map-open"));
  });
  screen.querySelector('[data-action="continue"]').addEventListener("click", () => {
    const progress = readProgress();
    navigateTo("map");
    window.dispatchEvent(new CustomEvent("aztec:map-open", {
      detail: { focusLevel: Math.min(3, progress.activeLevel) }
    }));
  });
  soundButton.addEventListener("click", () => {
    setSoundEnabled(!isSoundEnabled());
    syncSoundLabel();
  });
}

function menuSigil() {
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 5 62 22 82 18 78 39 95 50 78 61 82 82 61 78 50 95 39 78 18 82 22 61 5 50 22 39 18 18 39 22Z" fill="none" stroke="#e7c477" stroke-width="2"/><path d="M50 20 58 39 78 50 58 61 50 80 42 61 22 50 42 39Z" fill="#d7ad5c" fill-opacity=".16" stroke="#f3d99b" stroke-width="1.5"/><circle cx="50" cy="50" r="8" fill="#f2d18a"/><path d="M50 1v13M50 86v13M1 50h13M86 50h13" stroke="#e7c477" stroke-width="2"/></svg>`;
}
