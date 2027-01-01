const STORAGE_KEY = "aztec_jewel_saga_save_v1";

const defaultSave = {
  unlockedLevel: 1,
  currentLevel: 1,
  soundEnabled: true,
  stars: {},
  bestScores: {},
  boosters: { hammer: 2, rowBlast: 2 }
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
      bestScores: parsed.bestScores && typeof parsed.bestScores === "object" ? parsed.bestScores : {},
      boosters: {
        hammer: Math.max(0, Number(parsed.boosters?.hammer ?? 2) || 0),
        rowBlast: Math.max(0, Number(parsed.boosters?.rowBlast ?? 2) || 0)
      }
    };
  } catch {
    return { ...defaultSave, stars: {}, bestScores: {} };
  }
}

export function writeSave(next) {
  const safe = {
    ...defaultSave,
    ...next,
    unlockedLevel: Math.max(1, Number(next?.unlockedLevel) || 1),
    currentLevel: Math.max(1, Number(next?.currentLevel) || 1),
    soundEnabled: next?.soundEnabled !== false,
    stars: next?.stars && typeof next.stars === "object" ? next.stars : {},
    bestScores: next?.bestScores && typeof next.bestScores === "object" ? next.bestScores : {},
    boosters: {
      hammer: Math.max(0, Number(next?.boosters?.hammer ?? 2) || 0),
      rowBlast: Math.max(0, Number(next?.boosters?.rowBlast ?? 2) || 0)
    }
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
    return true;
  } catch (error) {
    console.warn("Aztec Saga: gagal menyimpan progres.", error);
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
  document.querySelectorAll(".screen").forEach(el => {
    el.classList.toggle("active", el.id === id);
    el.setAttribute("aria-hidden", String(el.id !== id));
  });
  window.dispatchEvent(new CustomEvent("aztec:screen", { detail: { screenId: id } }));
  return true;
}

export async function loadLevelsData() {
  const response = await fetch(new URL("../../data/levels.json", import.meta.url), { cache: "no-store" });
  if (!response.ok) throw new Error("Gagal memuat data/levels.json");
  const data = await response.json();
  return Array.isArray(data.levels) ? data.levels : [];
}

export function setSoundEnabled(enabled) {
  const save = loadSave();
  save.soundEnabled = Boolean(enabled);
  writeSave(save);
  window.dispatchEvent(new CustomEvent("aztec:sound", { detail: { enabled: save.soundEnabled } }));
}
