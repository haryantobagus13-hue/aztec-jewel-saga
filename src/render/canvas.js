import { DEFAULT_GEMS, createBoard, hasValidMove, isAdjacent, swapBoardTiles } from "../engine/grid.js";
import { findMatches, planMatchResolution } from "../engine/match.js";
import { expandSpecialClears, applyGravityAndRefill } from "../engine/cascade.js";
import { findValidHint, collectHammerCells, collectRowBlastCells } from "../engine/booster.js";
import { loadSave, writeSave, showScreen } from "../screens/nav.js";
import { SpriteAtlas } from "./sprites.js?v=10";
import { ParticlePool } from "./particles.js";
import { ScreenShake } from "./shake.js";
import { updateTargetMeter } from "./hud-meter.js";
import { WebGLBoardFX } from "./webgl-fx.js";

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

class AztecBoardController {
  constructor() {
    this.canvas = document.getElementById("game-canvas");
    this.ctx = this.canvas?.getContext("2d", { alpha: false });
    this.gemTypes = DEFAULT_GEMS;
    this.sprites = new SpriteAtlas(this.gemTypes);
    this.webglFx = new WebGLBoardFX(document.getElementById("webgl-fx-canvas"));
    this.particles = new ParticlePool();
    this.shake = new ScreenShake();
    this.level = null; this.board = []; this.score = 0; this.movesLeft = 0;
    this.selected = null; this.pointerStart = null; this.busy = false; this.gameEnded = false;
    this.lastTime = 0; this.dpr = 1; this.size = 360; this.endTimer = null;
    this.boosterMode = null; this.boosterInventory = loadSave().boosters || { hammer: 2, rowBlast: 2 };
    this.hint = null; this.hintTimer = null; this.paused = false;
    window.addEventListener("resize", () => this._resize());
    window.addEventListener("orientationchange", () => setTimeout(() => this._resize(), 100));
    window.addEventListener("aztec:screen", event => {
      if (event.detail?.screenId === "screen-gameplay") requestAnimationFrame(() => this._resize());
    });
    window.addEventListener("aztec:level-start", event => {
      const detail = event.detail;
      const config = detail?.level && typeof detail.level === "object" ? detail.level : detail;
      if (config && typeof config === "object") this.startLevel(config);
    });
    this.canvas?.addEventListener("pointerdown", event => this._onDown(event));
    document.getElementById("booster-hammer")?.addEventListener("click", () => this._armBooster("hammer"));
    document.getElementById("booster-row")?.addEventListener("click", () => this._armBooster("rowBlast"));
    document.getElementById("game-restart")?.addEventListener("click", () => { if (this.level) window.dispatchEvent(new CustomEvent("aztec:level-start", { detail: { ...this.level } })); });
    document.getElementById("game-map")?.addEventListener("click", () => { this._clearHint(); this.boosterMode = null; showScreen("screen-map"); window.dispatchEvent(new CustomEvent("aztec:map-open", { detail: { focusLevel: this.level?.level } })); });
    document.getElementById("game-pause")?.addEventListener("click", () => this._setPaused(true));
    document.getElementById("game-resume")?.addEventListener("click", () => this._setPaused(false));
    this.canvas?.addEventListener("pointerup", event => this._onUp(event));
    this.canvas?.addEventListener("pointercancel", () => { this.pointerStart = null; });
    this._resize();
    requestAnimationFrame(time => this._loop(time));
  }

  _resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    this.canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    this.size = Math.min(rect.width, rect.height);
    this.dpr = dpr;
    this.webglFx?.resize(rect.width, rect.height, dpr);
  }

  startLevel(level) {
    if (!level || !Number(level.rows) || !Number(level.cols)) return;
    if (this.endTimer) clearTimeout(this.endTimer);
    this.level = { ...level };
    this.score = 0; this.movesLeft = Math.max(1, Number(level.moves) || 20);
    this.selected = null; this.pointerStart = null; this.busy = false; this.gameEnded = false;
    this.particles = new ParticlePool();
    this.boosterMode = null; this.paused = false; this._clearHint();
    document.getElementById("booster-hammer")?.classList.remove("active");
    document.getElementById("booster-row")?.classList.remove("active");
    document.getElementById("booster-hammer")?.setAttribute("aria-pressed", "false");
    document.getElementById("booster-row")?.setAttribute("aria-pressed", "false");
    document.getElementById("game-pause-overlay")?.setAttribute("hidden", "");
    this.boosterInventory = loadSave().boosters || { hammer: 2, rowBlast: 2 };
    this._syncBoosterHud();
    this.board = createBoard(Number(level.rows), Number(level.cols), this.gemTypes);
    this._ensurePlayableBoard(false);
    this._syncHud();
    requestAnimationFrame(() => this._resize());
    this._scheduleHint();
  }

  _syncBoosterHud() {
    const hammer = document.getElementById("hammer-count");
    const row = document.getElementById("rowblast-count");
    const hammerButton = document.getElementById("booster-hammer");
    const rowButton = document.getElementById("booster-row");
    if (hammer) hammer.textContent = String(this.boosterInventory.hammer ?? 0);
    if (row) row.textContent = String(this.boosterInventory.rowBlast ?? 0);
    if (hammerButton) hammerButton.disabled = !(this.boosterInventory.hammer > 0) || this.gameEnded;
    if (rowButton) rowButton.disabled = !(this.boosterInventory.rowBlast > 0) || this.gameEnded;
  }

  _clearHint() {
    if (this.hintTimer) clearTimeout(this.hintTimer);
    this.hintTimer = null; this.hint = null;
  }

  _scheduleHint() {
    this._clearHint();
    if (!this.level || this.gameEnded || this.paused) return;
    this.hintTimer = setTimeout(() => {
      if (this.busy || this.gameEnded || this.paused || this.boosterMode) return;
      this.hint = findValidHint(this.board);
    }, 3500);
  }

  _armBooster(type) {
    if (this.busy || this.gameEnded || this.paused || !this.level) return;
    if (!(this.boosterInventory[type] > 0)) return;
    this._clearHint();
    this.boosterMode = this.boosterMode === type ? null : type;
    const label = this.boosterMode === "hammer" ? "PILIH PERMATA" : this.boosterMode === "rowBlast" ? "PILIH BARIS" : "";
    document.getElementById("booster-hammer")?.classList.toggle("active", this.boosterMode === "hammer");
    document.getElementById("booster-row")?.classList.toggle("active", this.boosterMode === "rowBlast");
    document.getElementById("booster-hammer")?.setAttribute("aria-pressed", String(this.boosterMode === "hammer"));
    document.getElementById("booster-row")?.setAttribute("aria-pressed", String(this.boosterMode === "rowBlast"));
    if (label) this.particles.spawnPopup(this.size / 2, this.size / 2, label, "#ffe6a4");
  }

  _setPaused(paused) {
    this.paused = Boolean(paused);
    const overlay = document.getElementById("game-pause-overlay");
    if (overlay) overlay.hidden = !this.paused;
    if (this.paused) this._clearHint(); else this._scheduleHint();
  }

  async _applyBooster(cell) {
    const type = this.boosterMode;
    if (!type || this.busy || this.gameEnded) return;
    this.boosterMode = null;
    document.getElementById("booster-hammer")?.classList.remove("active");
    document.getElementById("booster-row")?.classList.remove("active");
    document.getElementById("booster-hammer")?.setAttribute("aria-pressed", "false");
    document.getElementById("booster-row")?.setAttribute("aria-pressed", "false");
    this.busy = true;
    const clear = type === "hammer"
      ? collectHammerCells(this.board, cell.row, cell.col)
      : collectRowBlastCells(this.board, cell.row);
    if (!clear.size) { this.busy = false; this._scheduleHint(); return; }
    this.boosterInventory[type] = Math.max(0, (this.boosterInventory[type] || 0) - 1);
    const save = loadSave(); save.boosters = { ...this.boosterInventory }; writeSave(save);
    this._syncBoosterHud();
    const expanded = expandSpecialClears(this.board, clear);
    const cellSize = this.size / this.board[0].length;
    let gained = expanded.size * 60;
    for (const key of expanded) {
      const [row, col] = key.split(",").map(Number), tile = this.board[row]?.[col];
      if (!tile) continue;
      this.particles.spawnBurst((col + .5) * cellSize, (row + .5) * cellSize, tile.type, 14);
      if (tile.special) gained += 180;
    }
    this.score += gained;
    this.particles.spawnPopup(this.size / 2, this.size / 2, `+${gained}`, "#ffe6a4");
    window.dispatchEvent(new CustomEvent("aztec:sfx", { detail: { type: "special" } }));
    this._syncHud();
    await wait(130);
    applyGravityAndRefill(this.board, expanded, [], this.gemTypes);
    await wait(320);
    this.busy = false;
    if (this.score >= Number(this.level?.targetScore || Infinity)) this._finishLevel(true);
    else { this._ensurePlayableBoard(true); this._scheduleHint(); }
  }

  _syncHud() {
    const score = document.getElementById("hud-score");
    const moves = document.getElementById("hud-moves");
    const target = document.getElementById("hud-target");
    if (score) score.textContent = this.score.toLocaleString("id-ID");
    if (moves) moves.textContent = String(this.movesLeft);
    if (target && this.level) target.textContent = Number(this.level.targetScore).toLocaleString("id-ID");
    updateTargetMeter(this.score, this.level?.targetScore);
  }

  _cell(event) {
    if (!this.canvas || !this.board.length) return null;
    const rect = this.canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const rows = this.board.length, cols = this.board[0].length;
    const col = Math.floor((event.clientX - rect.left) / rect.width * cols);
    const row = Math.floor((event.clientY - rect.top) / rect.height * rows);
    return row >= 0 && row < rows && col >= 0 && col < cols ? { row, col } : null;
  }

  _onDown(event) {
    if (this.busy || this.gameEnded || this.paused || !this.board.length || !this.canvas) return;
    this._clearHint();
    if (this.canvas.setPointerCapture) this.canvas.setPointerCapture(event.pointerId);
    const cell = this._cell(event);
    if (cell && this.boosterMode) { this.pointerStart = null; this._applyBooster(cell); return; }
    if (cell) this.pointerStart = { ...cell, px: event.clientX, py: event.clientY };
  }

  _onUp(event) {
    if (this.busy || this.gameEnded || this.paused || !this.pointerStart) return;
    const start = this.pointerStart;
    const dx = event.clientX - start.px, dy = event.clientY - start.py;
    this.pointerStart = null;
    if (Math.hypot(dx, dy) > 22) {
      const vertical = Math.abs(dy) > Math.abs(dx);
      const target = { row: start.row + (vertical ? Math.sign(dy) : 0), col: start.col + (vertical ? 0 : Math.sign(dx)) };
      this.selected = null;
      if (this.board[target.row]?.[target.col]) this._attemptSwap(start, target);
      return;
    }
    const clicked = this._cell(event);
    if (!clicked) return;
    if (!this.selected) this.selected = clicked;
    else if (this.selected.row === clicked.row && this.selected.col === clicked.col) this.selected = null;
    else if (isAdjacent(this.selected, clicked)) {
      const first = this.selected; this.selected = null; this._attemptSwap(first, clicked);
    } else this.selected = clicked;
    this._scheduleHint();
  }

  async _attemptSwap(a, b) {
    if (this.busy || this.gameEnded || !isAdjacent(a, b)) return;
    this._clearHint();
    this.busy = true;
    const first = this.board[a.row]?.[a.col], second = this.board[b.row]?.[b.col];
    if (!first || !second) { this.busy = false; return; }
    swapBoardTiles(this.board, a, b);
    window.dispatchEvent(new CustomEvent("aztec:sfx", { detail: { type: "swap" } }));
    await wait(150);

    let groups = findMatches(this.board);
    const prismSwap = first.special === "prism" || second.special === "prism";
    const specialSwap = Boolean(first.special || second.special);
    if (!groups.length && !prismSwap && !specialSwap) {
      swapBoardTiles(this.board, a, b);
      this.shake.add(.16);
      window.dispatchEvent(new CustomEvent("aztec:sfx", { detail: { type: "invalid" } }));
      await wait(150);
      this.busy = false;
      this._scheduleHint();
      return;
    }

    this.movesLeft = Math.max(0, this.movesLeft - 1);
    this._syncHud();
    let combo = 1;
    let pendingSpecialSwap = specialSwap;
    while (groups.length || pendingSpecialSwap) {
      let toClear = new Set(), specialsToCreate = [];
      if (pendingSpecialSwap) {
        pendingSpecialSwap = false;
        if (first.special === "prism" && second.special === "prism") {
          for (let row = 0; row < this.board.length; row++) for (let col = 0; col < this.board[0].length; col++) toClear.add(`${row},${col}`);
        } else if (first.special === "prism" || second.special === "prism") {
          const targetType = first.special === "prism" ? second.type : first.type;
          // Retype the swapped Prism before expansion so it clears the selected color,
          // not the Prism's previous color as well.
          if (first.special === "prism") first.type = targetType;
          if (second.special === "prism") second.type = targetType;
          for (let row = 0; row < this.board.length; row++) for (let col = 0; col < this.board[0].length; col++) {
            if (this.board[row][col]?.type === targetType) toClear.add(`${row},${col}`);
          }
          toClear.add(`${a.row},${a.col}`);
          toClear.add(`${b.row},${b.col}`);
        } else {
          toClear.add(`${a.row},${a.col}`);
          toClear.add(`${b.row},${b.col}`);
        }
      } else {
        const plan = planMatchResolution(this.board, groups, b);
        toClear = plan.toClear;
        specialsToCreate = plan.specialsToCreate;
      }

      const expanded = expandSpecialClears(this.board, toClear);
      const cellSize = this.size / this.board[0].length;
      let gained = expanded.size * 60 * combo;
      let triggeredSpecial = false;
      for (const key of expanded) {
        const [row, col] = key.split(",").map(Number);
        const tile = this.board[row]?.[col];
        if (!tile) continue;
        const x = (col + .5) * cellSize, y = (row + .5) * cellSize;
        this.particles.spawnBurst(x, y, tile.type, tile.special ? 22 : 12);
        this.webglFx?.triggerBurst(x, y, tile.type, tile.special ? 24 : 12);
        if (tile.special) {
          triggeredSpecial = true;
          this.particles.spawnShockwave(x, y, "#ffe082", cellSize * 2.2);
          this.shake.add(.32);
          gained += 180;
        }
      }
      if (expanded.size >= 4) this.shake.add(.24);
      this.score += gained;
      const middle = [...expanded][Math.floor(expanded.size / 2)];
      if (middle) {
        const [row, col] = middle.split(",").map(Number);
        this.particles.spawnPopup((col + .5) * cellSize, (row + .5) * cellSize, `+${gained}`);
      }
      window.dispatchEvent(new CustomEvent("aztec:sfx", { detail: { type: triggeredSpecial ? "special" : "match", combo } }));
      this._syncHud();
      await wait(145);
      applyGravityAndRefill(this.board, expanded, specialsToCreate, this.gemTypes);
      await wait(330);
      combo++;
      groups = findMatches(this.board);
    }

    this.busy = false;
    const won = this.score >= Number(this.level?.targetScore || Infinity);
    if (won || this.movesLeft <= 0) {
      this._finishLevel(won);
      return;
    }
    this._ensurePlayableBoard(true);
    this._scheduleHint();
  }

  _ensurePlayableBoard(animate = true) {
    if (!this.board.length || hasValidMove(this.board)) return false;
    const rows = this.board.length, cols = this.board[0].length;
    let replacement = null;
    for (let attempt = 0; attempt < 60; attempt++) {
      const candidate = createBoard(rows, cols, this.gemTypes);
      if (hasValidMove(candidate)) { replacement = candidate; break; }
    }
    if (!replacement) {
      // A safe fallback board with a guaranteed horizontal match after one adjacent swap.
      replacement = createBoard(rows, cols, this.gemTypes);
      const a = this.gemTypes[0], b = this.gemTypes[1];
      replacement[0][0].type = a; replacement[0][1].type = b; replacement[0][2].type = a;
      replacement[1][1].type = a;
    }
    this.board = replacement;
    this.selected = null;
    if (animate) {
      this.shake.add(.12);
      const cell = this.size / cols;
      this.particles.spawnPopup(this.size / 2, cell * .5, "PAPAN DIACAK", "#ffe6a4");
      window.dispatchEvent(new CustomEvent("aztec:sfx", { detail: { type: "shuffle" } }));
    }
    return true;
  }

  _finishLevel(won) {
    if (this.gameEnded) return;
    this.gameEnded = true;
    this.busy = true;
    this._clearHint();
    this._syncBoosterHud();
    window.dispatchEvent(new CustomEvent("aztec:sfx", { detail: { type: won ? "win" : "lose" } }));
    const detail = { levelNumber: Number(this.level.level), score: this.score, won: Boolean(won) };
    this.endTimer = setTimeout(() => window.dispatchEvent(new CustomEvent("aztec:game-end", { detail })), 320);
  }

  _loop(now) {
    const dt = Math.min(.05, (now - (this.lastTime || now)) / 1000);
    this.lastTime = now;
    if (!this.paused) { this.shake.update(dt); this.particles.update(dt); }
    this.webglFx?.render(dt, this.paused);
    for (const row of this.board) for (const tile of row) {
      if (!tile) continue;
      const previousY = tile.y;
      tile.x += (tile.targetX - tile.x) * Math.min(1, dt * 15);
      tile.y += (tile.targetY - tile.y) * Math.min(1, dt * 17.25);
      if (tile.landTimer > 0 && Math.abs(tile.targetY - tile.y) < .08 && previousY < tile.y) {
        tile.scaleX = 1.18; tile.scaleY = .82; tile.landTimer = 0;
      }
      tile.scaleX += (1 - tile.scaleX) * Math.min(1, dt * 14);
      tile.scaleY += (1 - tile.scaleY) * Math.min(1, dt * 14);
    }
    if (this.ctx && this.canvas) {
      const ctx = this.ctx, dpr = this.dpr || 1;
      const rect = this.canvas.getBoundingClientRect();
      const width = rect.width || this.size || 360, height = rect.height || width;
      const rows = this.board.length || 8, cols = this.board[0]?.length || 8;
      const cellW = width / cols, cellH = height / rows;
      ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.translate(this.shake.offsetX, this.shake.offsetY);
      // Carved temple floor: layered basalt, mineral seams, relief and inset sockets.
      const slab=ctx.createLinearGradient(0,0,width,height);
      slab.addColorStop(0,"#526052"); slab.addColorStop(.12,"#263b38"); slab.addColorStop(.48,"#101c20"); slab.addColorStop(.82,"#17201d"); slab.addColorStop(1,"#49321d");
      ctx.fillStyle=slab; ctx.fillRect(0,0,width,height);
      const edge=ctx.createLinearGradient(0,0,width,height);
      edge.addColorStop(0,"rgba(244,211,143,.34)"); edge.addColorStop(.2,"rgba(5,9,11,.1)"); edge.addColorStop(.8,"rgba(0,0,0,.2)"); edge.addColorStop(1,"rgba(235,184,94,.24)");
      ctx.strokeStyle=edge; ctx.lineWidth=Math.max(2,width*.018); ctx.strokeRect(width*.012,height*.012,width*.976,height*.976);
      // Broad stone courses and subtle diagonal mineral veins.
      ctx.save(); ctx.globalAlpha=.22; ctx.strokeStyle="#d6bd86"; ctx.lineWidth=Math.max(.5,width*.002);
      for(let k=1;k<6;k++){const yy=height*k/6;ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(width,yy+Math.sin(k*2.4)*height*.012);ctx.stroke();}
      ctx.restore();
      const grain=Math.max(.7,width/220);
      for(let row=0;row<rows;row++) for(let col=0;col<cols;col++){
        const x=col*cellW,y=row*cellH,pad=Math.max(1,cellW*.035),w=cellW-pad*2,h=cellH-pad*2,r=Math.max(2,cellW*.085);
        const stone=ctx.createLinearGradient(x,y,x+cellW,y+cellH);
        stone.addColorStop(0,(row+col)%2?"#34413a":"#26322f");
        stone.addColorStop(.42,(row+col)%2?"#1b2828":"#172225");
        stone.addColorStop(1,"#080f14");
        ctx.fillStyle=stone;ctx.beginPath();ctx.roundRect(x+pad,y+pad,w,h,r);ctx.fill();
        // Recessed socket lip and multi-level chiseled bevel.
        ctx.strokeStyle="rgba(0,0,0,.92)";ctx.lineWidth=Math.max(1.4,cellW*.045);ctx.stroke();
        const bevel=ctx.createLinearGradient(x+pad,y+pad,x+cellW-pad,y+cellH-pad);
        bevel.addColorStop(0,"rgba(238,211,151,.46)");bevel.addColorStop(.28,"rgba(196,165,106,.12)");bevel.addColorStop(.72,"rgba(0,0,0,.12)");bevel.addColorStop(1,"rgba(0,0,0,.8)");
        ctx.strokeStyle=bevel;ctx.lineWidth=Math.max(.8,cellW*.025);ctx.stroke();
        ctx.strokeStyle="rgba(223,205,160,.13)";ctx.lineWidth=Math.max(.55,cellW*.009);
        ctx.beginPath();ctx.roundRect(x+pad*2.2,y+pad*2.2,w-pad*2.4,h-pad*2.4,r*.7);ctx.stroke();
        // Corner glyph cuts, tiny chisel scars and stable mineral grains.
        ctx.strokeStyle="rgba(231,197,126,.24)";ctx.lineWidth=Math.max(.55,cellW*.009);
        const arm=cellW*.12;
        for(const sx of [-1,1])for(const sy of [-1,1]){
          const px=x+cellW*.5+sx*cellW*.34,py=y+cellH*.5+sy*cellH*.34;
          ctx.beginPath();ctx.moveTo(px-sx*arm,py);ctx.lineTo(px,py);ctx.lineTo(px,py-sy*arm);ctx.stroke();
        }
        ctx.fillStyle="rgba(224,190,127,.16)";
        for(let k=0;k<5;k++){
          const fx=x+cellW*((((row*17+col*11+k*7)%29)+1)/31);
          const fy=y+cellH*((((row*13+col*19+k*5)%23)+1)/25);
          ctx.fillRect(fx,fy,grain*(k%2?1:.6),grain*(k%2?1:.6));
        }
        // A restrained central sun-stone relief remains visible around the gem.
        ctx.save();ctx.translate(x+cellW*.5,y+cellH*.5);ctx.globalAlpha=.11;
        ctx.strokeStyle="#e5c783";ctx.lineWidth=Math.max(.6,cellW*.012);
        ctx.beginPath();ctx.moveTo(0,-cellH*.27);ctx.lineTo(cellW*.12,0);ctx.lineTo(0,cellH*.27);ctx.lineTo(-cellW*.12,0);ctx.closePath();ctx.stroke();
        ctx.restore();
      }
      // Outer temple inscription: stepped fret motif on all four sides.
      ctx.save();ctx.strokeStyle="rgba(244,207,126,.32)";ctx.lineWidth=Math.max(.8,width*.004);
      const inset=width*.018,step=width*.045;
      for(let k=0;k<4;k++){
        const d=inset+k*step;
        ctx.beginPath();ctx.moveTo(d,d+step);ctx.lineTo(d,d);ctx.lineTo(d+step,d);ctx.moveTo(width-d-step,d);ctx.lineTo(width-d,d);ctx.lineTo(width-d,d+step);
        ctx.moveTo(d,height-d-step);ctx.lineTo(d,height-d);ctx.lineTo(d+step,height-d);ctx.moveTo(width-d-step,height-d);ctx.lineTo(width-d,height-d);ctx.lineTo(width-d,height-d-step);ctx.stroke();
      }
      ctx.restore();
      for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
        const tile = this.board[row]?.[col];
        if (tile) this.sprites.drawGem(ctx, tile, tile.x * cellW, tile.y * cellH, Math.min(cellW, cellH), tile.scaleX, tile.scaleY, this.selected?.row === row && this.selected?.col === col, (row + col) % 2);
      }
      this.particles.draw(ctx);
      if (this.hint && !this.paused) {
        ctx.save(); ctx.strokeStyle = "#fff2a8"; ctx.lineWidth = 3; ctx.shadowColor = "#ffd45c"; ctx.shadowBlur = 14;
        for (const point of [this.hint.a, this.hint.b]) {
          ctx.strokeRect(point.col * cellW + 4, point.row * cellH + 4, cellW - 8, cellH - 8);
        }
        ctx.restore();
      }
      ctx.restore();
    }
    requestAnimationFrame(time => this._loop(time));
  }
}

new AztecBoardController();
