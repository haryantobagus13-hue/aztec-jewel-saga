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
// Rintangan digambar dengan kode
function obstacle(kind,S,D,lv){const o=document.createElement('canvas');o.width=o.height=Math.ceil(S*D);const c=o.getContext('2d');c.scale(o.width/100,o.width/100);
 const box=(x,y,w,h,r,f)=>{c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()},grad=(a,b)=>{const g=c.createLinearGradient(0,0,100,100);g.addColorStop(0,a);g.addColorStop(1,b);return g};
 if(kind==='brick'){box(3,3,94,94,10,'#3b1a0c');let row=0;for(let y=7;y<90;y+=22,row++)for(let x=row%2?-16:7;x<93;x+=44){const l=Math.max(7,x),w=Math.min(93,x+41)-l;if(w<6)continue;
     box(l,y,w,19,4,grad('#e8824a','#8f3514'));box(l+2,y+2,w-4,4,2,'#ffffff40')}
   if(lv>1){c.strokeStyle='#ffd45c';c.lineWidth=7;c.strokeRect(8,8,84,84);for(const[x,y]of[[12,12],[88,12],[12,88],[88,88]])box(x-7,y-7,14,14,3,'#18c98a')}
   else{c.strokeStyle='#1c0a03';c.lineWidth=2.5;c.beginPath();c.moveTo(30,8);c.lineTo(44,34);c.lineTo(36,52);c.lineTo(58,74);c.lineTo(52,94);c.moveTo(44,34);c.lineTo(70,40);c.stroke()}}
 else if(kind==='ice'){box(3,3,94,94,16,grad(lv>1?'#e9fbff99':'#d5f6ff55',lv>1?'#2f8fdc99':'#47b6ee55'));c.strokeStyle='#f2feff';c.lineWidth=lv>1?7:4;c.beginPath();c.roundRect(6,6,88,88,14);c.stroke();
   box(13,12,40,11,5,'#ffffffb0');box(13,27,14,9,4,'#ffffff90');c.strokeStyle='#ffffffb0';c.lineWidth=2.5;c.beginPath();c.moveTo(88,40);c.lineTo(68,56);c.lineTo(74,70);c.lineTo(58,90);c.moveTo(68,56);c.lineTo(52,60);c.stroke();
   if(lv>1){c.beginPath();c.moveTo(12,62);c.lineTo(30,72);c.lineTo(26,88);c.moveTo(70,12);c.lineTo(62,30);c.stroke()}}
 else if(kind==='tuft'){for(let i=0;i<11;i++){const x=7+i*8.6,h=14+(i*37)%13;c.fillStyle=i%2?'#a8f25a':'#37a82c';c.strokeStyle='#0c4a12';c.lineWidth=1.5;c.beginPath();c.moveTo(x-5,98);c.quadraticCurveTo(x,98-h*.7,x+((i*53)%13)-6,98-h);c.quadraticCurveTo(x+2,98-h*.4,x+5,98);c.fill();c.stroke()}}
 else{box(2,2,96,96,14,grad('#7dee4a','#1f8a24'));const blade=(x,y,h,lean,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(x-6,y);c.quadraticCurveTo(x+lean*.3,y-h*.7,x+lean,y-h);c.quadraticCurveTo(x+lean*.5,y-h*.4,x+6,y);c.fill()};
   for(let i=0;i<9;i++)blade(8+i*11,99,30+(i*37)%18,((i*53)%21)-10,i%2?'#a8f25a':'#2f9e28');for(let i=0;i<6;i++){blade(6,26+i*13,22,14,i%2?'#a8f25a':'#3cb030');blade(94,22+i*13,22,-14,i%2?'#3cb030':'#a8f25a')}
   for(let i=0;i<5;i++)blade(16+i*18,24,18,(i%2?6:-6),'#8be04a');for(const[x,y]of[[20,18],[80,82]]){c.fillStyle='#fff';c.beginPath();c.arc(x,y,6,0,7);c.fill();c.fillStyle='#ffc21f';c.beginPath();c.arc(x,y,2.6,0,7);c.fill()}}
 return o}
