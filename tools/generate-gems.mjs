import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const outDir = path.resolve("assets/gems");
fs.mkdirSync(outDir, { recursive: true });

const gems = {
  jade: { hi:"#7df5be", mid:"#1fb87a", lo:"#0b4f35", rim:"#d8ffec", shape:'<rect x="34" y="34" width="188" height="188" rx="34"/>', glyph:'<rect x="84" y="84" width="88" height="88" rx="10"/><rect x="110" y="110" width="36" height="36" rx="4"/>' },
  turquoise: { hi:"#7ce0ff", mid:"#1c9fd6", lo:"#094363", rim:"#d9f8ff", shape:'<circle cx="128" cy="128" r="94"/>', glyph:'<circle cx="128" cy="128" r="22" fill="#effcff"/><path d="M128 55v40m0 66v40M55 128h40m66 0h40M76 76l29 29m46 46 29 29m0-104-29 29m-46 46-29 29"/>' },
  ruby: { hi:"#ff8e9e", mid:"#d9384e", lo:"#66111e", rim:"#ffe0e5", shape:'<path d="M128 24 222 104 190 228H66L34 104Z"/>', glyph:'<path d="m128 82 42 82H86Z"/>' },
  amber: { hi:"#ffe27a", mid:"#e3a624", lo:"#6b4205", rim:"#fff5c8", shape:'<path d="m128 24 90 52v104l-90 52-90-52V76Z"/>', glyph:'<rect x="86" y="86" width="84" height="84" rx="8"/><circle cx="128" cy="128" r="14" fill="#fffbe6"/>' },
  amethyst: { hi:"#cfa3ff", mid:"#8e4ad9", lo:"#391263", rim:"#f2e4ff", shape:'<path d="m128 24 100 104-100 104L28 128Z"/>', glyph:'<path d="m82 102 24-16 44 32 24-16m-92 28 24-16 44 32 24-16m-92 28 24-16 44 32 24-16"/>' },
  sunstone: { hi:"#ffb875", mid:"#e66c22", lo:"#6e2806", rim:"#ffe7cf", shape:'<path d="m128 20 28 46 54-10-14 52 40 20-40 20 14 52-54-10-28 46-28-46-54 10 14-52-40-20 40-20-14-52 54 10Z"/>', glyph:'<ellipse cx="128" cy="128" rx="46" ry="24"/><circle cx="128" cy="128" r="14" fill="#fff7ec"/>' }
};

for (const [name, g] of Object.entries(gems)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <defs><linearGradient id="gem" x1="12%" y1="8%" x2="88%" y2="92%"><stop stop-color="${g.hi}"/><stop offset=".48" stop-color="${g.mid}"/><stop offset="1" stop-color="${g.lo}"/></linearGradient><linearGradient id="rim"><stop stop-color="${g.rim}"/><stop offset="1" stop-color="#b77d25"/></linearGradient><filter id="shadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="7"/></filter></defs>
  <ellipse cx="128" cy="224" rx="76" ry="15" fill="#000" opacity=".48" filter="url(#shadow)"/>
  <g fill="url(#gem)" stroke="url(#rim)" stroke-width="10" stroke-linejoin="round">${g.shape}</g>
  <g fill="none" stroke="#fff7e8" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">${g.glyph}</g>
  <path d="M66 67 Q94 37 128 54" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".38"/>
  <path d="M49 128 64 67 88 49" fill="none" stroke="#fff" stroke-width="3" opacity=".22"/>
</svg>`;
  await sharp(Buffer.from(svg)).resize(256,256).png().toFile(path.join(outDir, `${name}.png`));
}
console.log("Generated 6 transparent 256x256 Aztec gem PNGs in assets/gems/.");
