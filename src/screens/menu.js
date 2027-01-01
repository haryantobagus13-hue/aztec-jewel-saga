const PROGRESS_KEY = "aztecSagaProgress";
const SOUND_KEY = "aztecSagaSound";

export function navigateTo(name) {
  const id = name.startsWith("screen-") ? name : `screen-${name}`;
  const target = document.getElementById(id);
  if (!target) {
    console.warn(`Aztec Saga: section "${id}" tidak ditemukan.`);
    return false;
  }
  document.querySelectorAll("#app > .screen").forEach(screen => {
    screen.classList.remove("active");
    screen.setAttribute("aria-hidden", "true");
  });
  target.classList.add("active", "aztec-screen");
  target.setAttribute("aria-hidden", "false");
  return true;
}

export function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "null");
    if (saved && typeof saved === "object") {
      return {
        unlockedLevel: Math.max(1, Number(saved.unlockedLevel) || 1),
        activeLevel: Math.max(1, Number(saved.activeLevel) || 1),
        levels: saved.levels && typeof saved.levels === "object" ? saved.levels : {}
      };
    }
  } catch (error) {
    console.warn("Aztec Saga: data progres tidak dapat dibaca.", error);
  }
  return { unlockedLevel: 1, activeLevel: 1, levels: {} };
}

export function writeProgress(progress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    return true;
  } catch (error) {
    console.warn("Aztec Saga: data progres tidak dapat disimpan.", error);
    return false;
  }
}

export function setActiveLevel(level) {
  const progress = readProgress();
  progress.activeLevel = Math.max(1, Number(level) || 1);
  writeProgress(progress);
  return progress;
}

export function isSoundEnabled() {
  return localStorage.getItem(SOUND_KEY) !== "off";
}

function setSoundEnabled(enabled) {
  try {
    localStorage.setItem(SOUND_KEY, enabled ? "on" : "off");
  } catch (error) {
    console.warn("Aztec Saga: preferensi suara tidak dapat disimpan.", error);
  }
  window.dispatchEvent(new CustomEvent("aztec:sound-change", { detail: { enabled } }));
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
