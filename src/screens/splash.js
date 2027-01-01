import { renderMenu } from "./menu.js";
import { renderMap } from "./map.js";
import { renderResult } from "./result.js";

const STYLE_ID = "aztec-saga-ui-styles";
let splashTimer = null;

function installSagaStyles() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    :root{--az-gold:#e4bd69;--az-gold-bright:#ffe6a4;--az-ink:#080b10;--az-stone:#171c24;--az-muted:#a9a18f}
    body{background:#080b10;color:#f7f0df}
    .phone-frame{isolation:isolate;overflow:hidden;background:radial-gradient(ellipse at 50% 8%,#27313a 0,#111720 38%,#080b10 78%)}
    .screen.aztec-screen{position:absolute;inset:0;display:none;justify-content:flex-start;gap:0;padding:0;overflow:hidden;background:linear-gradient(180deg,rgba(5,8,12,.22),rgba(5,8,12,.82)),radial-gradient(ellipse at 50% 18%,#28313a,#0a0d12 72%)}
    .screen.aztec-screen.active{display:flex;animation:azScreenIn .55s cubic-bezier(.2,.75,.2,1) both}
    @keyframes azScreenIn{from{opacity:0;transform:translateY(10px) scale(1.012)}to{opacity:1;transform:none}}
    .az-screen-noise:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.14;background-image:radial-gradient(#e8c77e 0.55px,transparent .7px);background-size:7px 7px;mask-image:linear-gradient(transparent,black 35%,transparent)}
    .az-ornament{position:absolute;inset:12px;border:1px solid rgba(225,186,101,.2);pointer-events:none}
    .az-ornament:before,.az-ornament:after{content:"";position:absolute;left:10px;right:10px;height:5px;border-top:1px solid rgba(225,186,101,.42);border-bottom:1px solid rgba(225,186,101,.18)}
    .az-ornament:before{top:8px}.az-ornament:after{bottom:8px}
    .az-kicker{font-size:10px;letter-spacing:.34em;text-transform:uppercase;color:#d7b76f}
    .az-title{font-family:Georgia,serif;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#f5d990;text-shadow:0 2px 0 #6c4b1c,0 0 22px rgba(235,190,93,.25)}
    .az-btn{position:relative;display:flex;align-items:center;justify-content:center;min-height:54px;width:100%;border:1px solid #d5ad5d;border-radius:8px;color:#1a160e;background:linear-gradient(180deg,#f5d994,#bd8736);font-weight:900;letter-spacing:.18em;text-transform:uppercase;box-shadow:0 5px 0 #65451f,0 12px 24px #0008;cursor:pointer;transition:transform .15s,filter .15s}
    .az-btn:active{transform:translateY(3px);filter:brightness(1.08);box-shadow:0 2px 0 #65451f,0 7px 16px #0008}
    .az-btn.secondary{min-height:44px;color:#ead7ad;background:linear-gradient(180deg,#252c33,#10151b);border-color:#8c7448;box-shadow:0 4px 0 #050709,0 10px 20px #0007;font-size:11px}
    .az-btn:disabled{opacity:.4;filter:grayscale(.6);cursor:not-allowed}
    .az-menu-wrap{position:relative;z-index:1;display:flex;flex-direction:column;justify-content:space-between;height:100%;padding:44px 28px 34px;text-align:center}
    .az-menu-brand{margin:auto 0 34px}
    .az-menu-brand .sigil{width:142px;height:142px;margin:0 auto 20px;display:grid;place-items:center;border:1px solid #d6ad60;border-radius:50%;box-shadow:0 0 0 8px #d6ad6010,0 0 48px #d6ad6030,inset 0 0 28px #d6ad601a;background:radial-gradient(circle,#273039,#0b0e13 68%)}
    .az-menu-brand .sigil svg{width:86px;height:86px;filter:drop-shadow(0 0 12px #e9bd67aa)}
    .az-menu-brand h1{font:700 28px/1.1 Georgia,serif;letter-spacing:.12em;color:#f5d990;margin:0;text-shadow:0 2px #61451f}
    .az-menu-brand p{font-size:9px;letter-spacing:.34em;color:#a99a78;margin:12px 0 0}
    .az-menu-actions{display:grid;gap:15px;width:100%;max-width:310px;margin:0 auto}
    .az-menu-foot{font-size:9px;letter-spacing:.22em;color:#807b70;margin-top:28px}
    .az-map-head{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:30px 25px 15px;background:linear-gradient(#080b10eF,#080b1080,transparent)}
    .az-map-head h2{font:700 21px Georgia,serif;letter-spacing:.14em;color:#f2d58f;margin:4px 0}
    .az-map-scroll{position:relative;flex:1;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#8b6a35 transparent;padding:5px 0 55px}
    .az-map-stage{position:relative;width:100%;height:820px;min-height:820px;background:radial-gradient(ellipse at 50% 48%,#26313a55,transparent 65%)}
    .az-map-stage:before{content:"";position:absolute;inset:0;background:linear-gradient(135deg,transparent 30%,#d5b66a0a 50%,transparent 70%),repeating-linear-gradient(0deg,transparent 0 42px,#e3c37a08 43px,#e3c37a08 44px)}
    .az-map-path{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;filter:drop-shadow(0 0 5px #d8b66a66)}
    .az-map-path path{fill:none;stroke:#bd9854;stroke-width:3;stroke-dasharray:5 8;stroke-linecap:round}
    .az-map-node{position:absolute;z-index:1;width:102px;transform:translate(-50%,-50%);text-align:center}
    .az-map-node:nth-of-type(1){left:50%;top:690px}.az-map-node:nth-of-type(2){left:27%;top:425px}.az-map-node:nth-of-type(3){left:67%;top:155px}
    .az-node-orb{width:66px;height:66px;margin:0 auto 9px;display:grid;place-items:center;border-radius:50%;border:2px solid #c5a15e;background:radial-gradient(circle at 35% 25%,#59636a,#202830 58%,#0b0f14);box-shadow:0 0 0 5px #d8b66a14,0 8px 20px #000b,inset 0 0 14px #e8c67a22;color:#f3d48e;font:700 22px Georgia,serif}
    .az-map-node.locked .az-node-orb{border-color:#51565a;color:#85827b;filter:grayscale(.8);background:radial-gradient(circle,#33383b,#101317)}
    .az-node-name{font-size:9px;letter-spacing:.15em;color:#e9d7ae;text-transform:uppercase;text-shadow:0 2px 5px #000}
    .az-node-stars{font-size:16px;letter-spacing:2px;color:#f4cb6d;margin-top:4px;text-shadow:0 0 8px #e9b74a66}
    .az-node-stars .empty{color:#4b4a45}
    .az-map-bottom{position:relative;z-index:2;padding:10px 22px 24px;background:linear-gradient(transparent,#080b10 35%)}
    .az-level-modal[hidden]{display:none}\n    .az-level-modal{position:absolute;z-index:5;inset:0;display:grid;place-items:center;padding:22px;background:#020407bd;backdrop-filter:blur(8px)}
    .az-level-card{width:100%;max-width:320px;padding:27px 23px 22px;text-align:center;border:1px solid #c9a35e;border-radius:12px;background:linear-gradient(145deg,#29313a,#10151b 65%);box-shadow:0 24px 60px #000d,inset 0 0 28px #d6ad6010}
    .az-level-card h3{font:700 23px Georgia,serif;color:#f0d18c;margin:8px 0 18px}
    .az-level-stats{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 22px}
    .az-stat{padding:12px;border:1px solid #77613b66;background:#080c11a8;border-radius:7px}
    .az-stat small{display:block;color:#a99b7d;font-size:9px;letter-spacing:.18em}.az-stat strong{display:block;color:#f4d99c;font:700 22px Georgia,serif;margin-top:5px}
    .az-close{position:absolute;right:13px;top:12px;border:0;background:none;color:#e8d3a4;font-size:25px;cursor:pointer}
    .az-result-wrap{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;padding:40px 28px;text-align:center}
    .az-result-emblem{width:132px;height:132px;border-radius:50%;display:grid;place-items:center;border:1px solid #d7b46c;box-shadow:0 0 0 9px #d7b46c12,0 0 45px #d7b46c22;background:radial-gradient(circle,#313b42,#090d12 70%);font-size:56px;margin-bottom:22px}
    .az-result-title{font:700 30px Georgia,serif;letter-spacing:.12em;color:#f4d58e;margin:0 0 9px}
    .az-result-sub{font-size:10px;letter-spacing:.24em;color:#a9a08e;text-transform:uppercase}
    .az-result-stars{display:flex;gap:15px;margin:28px 0 30px;font-size:38px;color:#514b3d}
    .az-result-stars span{opacity:0;transform:translateY(14px) scale(.5);animation:azStarPop .45s cubic-bezier(.2,1.6,.4,1) forwards}
    .az-result-stars span:nth-child(1){animation-delay:.35s}.az-result-stars span:nth-child(2){animation-delay:.8s}.az-result-stars span:nth-child(3){animation-delay:1.25s}
    .az-result-stars span.lit{color:#f4ca69;text-shadow:0 0 18px #f3c35a99}
    @keyframes azStarPop{to{opacity:1;transform:none}}
    .az-result-score{color:#e9d8b5;font:700 19px Georgia,serif;margin-bottom:26px}
    .az-result-actions{width:100%;max-width:310px;display:grid;gap:13px}
    .az-back{border:1px solid #947846;background:#10161c;color:#e5d2a6;border-radius:7px;padding:9px 13px;font-size:10px;letter-spacing:.16em;text-transform:uppercase;cursor:pointer}
    .az-fade-glow{animation:azGlow 3s ease-in-out infinite alternate}
    @keyframes azGlow{from{filter:drop-shadow(0 0 5px #e6bb6670)}to{filter:drop-shadow(0 0 20px #ffe2a5cc)}}
    @media(max-height:650px){.az-menu-wrap{padding-top:25px;padding-bottom:20px}.az-menu-brand .sigil{width:108px;height:108px;margin-bottom:13px}.az-menu-brand h1{font-size:23px}.az-map-stage{height:760px;min-height:760px}}
  `;
  document.head.append(style);
}

function getScreen(name) {
  const id = name.startsWith("screen-") ? name : `screen-${name}`;
  return document.getElementById(id);
}

export function navigateTo(name) {
  const target = getScreen(name);
  if (!target) {
    console.warn(`Aztec Saga: section "${name}" tidak ditemukan.`);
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

function makeSigil() {
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 5 62 22 82 18 78 39 95 50 78 61 82 82 61 78 50 95 39 78 18 82 22 61 5 50 22 39 18 18 39 22Z" fill="none" stroke="#e7c477" stroke-width="2"/><path d="M50 20 58 39 78 50 58 61 50 80 42 61 22 50 42 39Z" fill="#d7ad5c" fill-opacity=".16" stroke="#f3d99b" stroke-width="1.5"/><circle cx="50" cy="50" r="8" fill="#f2d18a"/><path d="M50 1v13M50 86v13M1 50h13M86 50h13" stroke="#e7c477" stroke-width="2"/></svg>`;
}

function renderSplash() {
  const screen = getScreen("splash");
  screen.classList.add("aztec-screen", "az-screen-noise");
  screen.innerHTML = `<div class="az-ornament"></div><div style="position:relative;z-index:1;margin:auto;text-align:center;padding:28px"><div class="az-kicker" style="margin-bottom:26px">AN ANCIENT MATCH-3 ODYSSEY</div><div class="az-fade-glow" style="margin:0 auto 24px;width:154px;height:154px;display:grid;place-items:center;border:1px solid #d8b66a;border-radius:50%;box-shadow:0 0 0 10px #d8b66a10, inset 0 0 28px #d8b66a1c;background:radial-gradient(circle,#29343d,#090d12 70%)">${makeSigil()}</div><div class="az-title" style="font-size:clamp(26px,8vw,35px);line-height:1.1">AZTEC<br>JEWEL SAGA</div><div style="width:110px;height:1px;background:linear-gradient(90deg,transparent,#e4bd69,transparent);margin:24px auto"></div><div class="az-kicker" style="letter-spacing:.22em">AWAKEN THE LOST TEMPLE</div><div style="margin-top:56px;color:#9b907a;font-size:9px;letter-spacing:.2em;animation:azGlow 1.5s infinite alternate">TAP TO CONTINUE</div></div><div class="az-ornament"></div>`;
}

function enterMenu() {
  if (splashTimer) clearTimeout(splashTimer);
  splashTimer = null;
  navigateTo("menu");
}

async function boot() {
  installSagaStyles();
  renderSplash();
  renderMenu();
  await renderMap();
  renderResult();
  const splash = getScreen("splash");
  splash.addEventListener("pointerdown", enterMenu, { once: true });
  splashTimer = setTimeout(enterMenu, 3600);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot, { once: true });
} else {
  boot();
}
