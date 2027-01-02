// Gambar game (folder img/), dimuat sekali di awal
const COL=[['#ff8a9a','#e8143c','#7c0019'],['#8fd3ff','#0a84ff','#053a86'],['#a6ff9e','#19b934','#075c16'],['#fff59a','#ffb800','#9a5600'],['#e6a8ff','#a22be8','#4b0a7a'],['#ffc08a','#ff6a00','#8a2c00']];
const GEMNAME=['Rubi','Safir','Giok','Emas','Kecubung','Ambar'];
const src=n=>`img/${n}.webp`;
const IMG={};
const ALL='gem0 gem1 gem2 gem3 gem4 gem5 sun rainbow fire frame stone jade ice brick logo bg_home bg_game bg_map1 bg_map2 bg_map3 panel medal plank bar plaque n_now n_done n_lock star star0 hero_win hero_lose b_play b_sound b_music b_hammer b_shuffle b_plus b_pause b_map b_redo b_next b_close b_home'.split(' ');
const loadArt=tick=>{let done=0;return Promise.all(ALL.map(n=>new Promise(r=>{const i=new Image();i.onload=i.onerror=()=>{tick&&tick(++done/ALL.length);r()};i.src=src(n);IMG[n]=i})))};
// Salinan berukuran pas dengan bayangan, supaya animasi tetap ringan
function sprite(name,S,D,scale,shadow){const o=document.createElement('canvas');o.width=o.height=Math.ceil(S*D);const c=o.getContext('2d');c.scale(D,D);const s=S*scale;
  if(shadow){c.shadowColor='#000c';c.shadowBlur=4*D;c.shadowOffsetY=3*D}c.drawImage(IMG[name],(S-s)/2,(S-s)/2-(shadow?1:0),s,s);return o}
// Rintangan: es dan bata dari gambar, semak digambar dengan kode
function obstacle(kind,S,D,lv){const o=document.createElement('canvas');o.width=o.height=Math.ceil(S*D);const c=o.getContext('2d');c.scale(o.width/100,o.width/100);
 if(kind==='brick'){c.drawImage(IMG.brick,1,1,98,98);if(lv>1){c.strokeStyle='#5a3200';c.lineWidth=11;c.beginPath();c.roundRect(6,6,88,88,12);c.stroke();c.strokeStyle='#ffd45c';c.lineWidth=6;c.stroke();
     for(const[x,y]of[[12,12],[88,12],[12,88],[88,88]]){c.fillStyle='#18c98a';c.strokeStyle='#053';c.lineWidth=2;c.beginPath();c.moveTo(x,y-9);c.lineTo(x+9,y);c.lineTo(x,y+9);c.lineTo(x-9,y);c.closePath();c.fill();c.stroke()}}}
 else if(kind==='ice'){c.drawImage(IMG.ice,1,1,98,98);   // tengah dibuat bening supaya permata terlihat
   c.globalCompositeOperation='destination-in';const g=c.createRadialGradient(50,50,8,50,50,66),a=lv>1?.72:.4;g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(.55,`rgba(0,0,0,${a+.08})`);g.addColorStop(1,'#000');c.fillStyle=g;c.fillRect(0,0,100,100)}
 else{let seed=kind==='tuft'?5:11;const r=()=>(seed=(seed*48271)%2147483647)/2147483647;
   const leaf=(x,y,a,len,light)=>{c.save();c.translate(x,y);c.rotate(a);const g=c.createLinearGradient(0,-len*.5,len,len*.5);g.addColorStop(0,`hsl(${84+r()*14} 72% ${light+14}%)`);g.addColorStop(1,`hsl(${96+r()*16} 70% ${light-12}%)`);
     c.fillStyle=g;c.strokeStyle='#1d5410';c.lineWidth=1.2;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(len*.2,-len*.55,len*.9,-len*.45,len,0);c.bezierCurveTo(len*.9,len*.45,len*.2,len*.55,0,0);c.fill();c.stroke();
     c.strokeStyle='#eaffa880';c.lineWidth=1;c.beginPath();c.moveTo(2,0);c.lineTo(len*.72,0);c.stroke();c.restore()};
   const flower=(x,y,q)=>{c.fillStyle='#fff';c.strokeStyle='#7a9a6a';c.lineWidth=.8;for(let i=0;i<5;i++){const a=i*1.2566;c.beginPath();c.ellipse(x+Math.cos(a)*q,y+Math.sin(a)*q,q*.9,q*.65,a,0,7);c.fill();c.stroke()}c.fillStyle='#ffc21f';c.beginPath();c.arc(x,y,q*.6,0,7);c.fill()};
   if(kind==='grass'){c.fillStyle='#2f7d1c';c.beginPath();c.roundRect(3,3,94,94,24);c.fill();
     for(let i=0;i<70;i++)leaf(10+r()*80,10+r()*80,r()*7,13+r()*8,30+r()*14);
     for(let i=0;i<34;i++){const t=i/34*Math.PI*2,k=Math.max(Math.abs(Math.cos(t)),Math.abs(Math.sin(t)));leaf(50+Math.cos(t)/k*36,50+Math.sin(t)/k*36,t+(r()-.5),14+r()*6,46+r()*10)}}
   else{for(let i=0;i<13;i++)leaf(10+i*6.7,88+r()*8,-1.57+(r()-.5)*2.4,15+r()*7,44+r()*10);flower(20,86,5);flower(79,90,4.5)}}
 return o}
