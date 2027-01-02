// Gambar game (folder img/), dimuat sekali di awal
const COL=[['#ff8a9a','#e8143c','#7c0019'],['#8fd3ff','#0a84ff','#053a86'],['#a6ff9e','#19b934','#075c16'],['#fff59a','#ffb800','#9a5600'],['#e6a8ff','#a22be8','#4b0a7a'],['#ffc08a','#ff6a00','#8a2c00']];
const GEMNAME=['Rubi','Safir','Giok','Emas','Kecubung','Ambar'];
const src=n=>`img/${n}.webp`;
const IMG={};
const ALL='gem0 gem1 gem2 gem3 gem4 gem5 sun rainbow fire frame stone jade logo bg_home bg_game bg_map1 bg_map2 bg_map3 panel medal plank bar plaque n_now n_done n_lock star star0 hero_win hero_lose b_play b_sound b_music b_hammer b_shuffle b_plus b_pause b_map b_redo b_next b_close b_home'.split(' ');
const loadArt=tick=>{let done=0;return Promise.all(ALL.map(n=>new Promise(r=>{const i=new Image();i.onload=i.onerror=()=>{tick&&tick(++done/ALL.length);r()};i.src=src(n);IMG[n]=i})))};
// Salinan berukuran pas dengan bayangan, supaya animasi tetap ringan
function sprite(name,S,D,scale,shadow){const o=document.createElement('canvas');o.width=o.height=Math.ceil(S*D);const c=o.getContext('2d');c.scale(D,D);const s=S*scale;
  if(shadow){c.shadowColor='#000c';c.shadowBlur=4*D;c.shadowOffsetY=3*D}c.drawImage(IMG[name],(S-s)/2,(S-s)/2-(shadow?1:0),s,s);return o}
