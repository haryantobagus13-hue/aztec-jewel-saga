const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d');
let save={unlocked:1,stars:{},inv:{hammer:3,shuffle:3,plus:3},sound:true,music:true,tut:0,seen:[]};
try{Object.assign(save,JSON.parse(localStorage.getItem('agc')||'{}'))}catch(e){}
const persist=()=>{try{localStorage.setItem('agc',JSON.stringify(save))}catch(e){}};
while(save.stars[save.unlocked]&&save.unlocked<MOVES.length)save.unlocked++;
Sfx.pref.sound=save.sound;Sfx.pref.music=save.music;
const COUNT=MOVES.length,def=i=>levelDef(i,MOVES[i]);
const fmt=n=>n.toLocaleString('id-ID');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let G=null,cur=0,busy=false,over=false,gameId=0,screen='home';
let blocks,coach=null,party=0,W=0,F=0,S=0,D=1,sprites=[],sun,rainbow,emblem,fire,bg,frameImg,parts=[],texts=[],shake=0,flash=0,sel=null,hammer=false,lastTouch=0,hint=null,shown=0;

/* ---------- tombol & layar ---------- */
function tool(icon,label,cls,fn,badge){const d=document.createElement('div');d.className='tool';
  d.innerHTML=`<button class="ic ${cls}" aria-label="${label}"><img src="${src('b_'+icon)}" alt="">${badge===undefined?'':`<i class="badge">${badge}</i>`}</button><span>${label}</span>`;
  d.firstChild.onclick=e=>{Sfx.init();Sfx.tap();fn(e)};return d}
const toggle=(k,icon,label)=>tool(icon,label,'blue'+(save[k]?'':' off'),e=>{save[k]=!save[k];Sfx.set(k,save[k]);e.currentTarget.classList.toggle('off',!save[k]);persist()});
function show(id){screen=id;document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id))}
function modal(title,html,tools){const c=$('card');c.innerHTML=`<div class="ribbon">${title}</div><div class="body">${html}<div class="tools"></div></div>`;c.querySelector('.tools').append(...tools);$('modal').classList.add('on')}
const closeModal=()=>$('modal').classList.remove('on');

function home(){gameId++;closeModal();show('home');Sfx.track(0);const b=$('homeBtns');b.innerHTML='';
  const play=tool('play','Main','big green',map);b.append(toggle('sound','sound','Suara'),play,toggle('music','music','Musik'));b.style.alignItems='center'}

/* ---------- peta ---------- */
const ZONES=['Hutan Jaguar','Sungai Quetzal','Kuil Matahari','Ruang Obsidian','Puncak Dewa'];
const BACK=['bg_map1','bg_map2','bg_map3','bg_game','bg_home'];
let zoneTops=[];
const mapZone=()=>{const s=$('scroll'),mid=s.scrollTop+s.clientHeight*.55;let z=0;zoneTops.forEach((y,i)=>{if(mid<y)z=i+1});return Math.min(z,zoneTops.length-1)};
// titik di sepanjang jalan pada gambar bg_map1 (941x1672), dari bawah ke atas
const ROAD=[[590,1385],[665,1240],[660,1100],[545,990],[395,885],[355,800],[450,745],[600,705],[680,610],[590,530],[455,470],[470,405],[590,370],[640,310]];
function spread(pts,n){const len=[0];for(let i=1;i<pts.length;i++)len[i]=len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
  return Array.from({length:n},(_,k)=>{const d=len[len.length-1]*k/(n-1);let i=1;while(i<pts.length-1&&len[i]<d)i++;const f=(d-len[i-1])/(len[i]-len[i-1]);return[pts[i-1][0]+(pts[i][0]-pts[i-1][0])*f,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*f]})}
function map(){gameId++;closeModal();show('map');
  const top=$('mapTop');top.innerHTML='';const total=Object.values(save.stars).reduce((a,b)=>a+b,0);
  const h=document.createElement('button');h.className='ic';h.setAttribute('aria-label','Beranda');h.innerHTML=`<img src="${src('b_home')}" alt="">`;h.onclick=()=>{Sfx.init();Sfx.tap();home()};
  top.append(h);top.insertAdjacentHTML('beforeend',`<h2>Peta Kuil</h2><h2 class="stat"><img src="${src('star')}" alt="bintang">${total}</h2>`);
  const p=$('path'),w=Math.min(innerWidth,520),sec=Math.round(w*1672/941),zones=Math.ceil(COUNT/10),step_=sec*.94,H=Math.round(sec+step_*(zones-1));p.innerHTML='';p.style.height=H+'px';
  const pos=[];zoneTops=[];
  for(let z=0;z<zones;z++){const y0=Math.round(H-sec-z*step_);zoneTops.push(y0);p.insertAdjacentHTML('afterbegin',`<img class="zbg" src="${src(BACK[z])}" alt="" style="top:${y0}px;height:${sec}px">`);
    const pts=z===0?spread(ROAD,10).map(([x,y])=>[x*w/941,y0+y*w/941]):Array.from({length:10},(_,i)=>[w/2+Math.sin(i*1.05+.4)*w*.27,y0+sec*(.86-i*.076)]);
    pos.push(...pts);
    if(z){const d='M'+pts.map(q=>q.join(' ')).join(' L');p.insertAdjacentHTML('beforeend',`<svg class="trail" width="${w}" height="${H}"><path d="${d}" fill="none" stroke="#3a2406cc" stroke-width="20" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#ffd45c" stroke-width="9" stroke-dasharray="2 16" stroke-linecap="round"/></svg>`)}
    p.insertAdjacentHTML('beforeend',`<div class="zone" style="top:${z?y0+sec*.91:y0+sec-76}px">${ZONES[z]}</div>`)}
  for(let i=0;i<COUNT;i++){const[x,y]=pos[i],n=document.createElement('button'),st=save.stars[i+1]||0,locked=i+1>save.unlocked;
    n.className='node h'+def(i).diff+' '+(locked?'lock':i+1===save.unlocked&&!st?'now':'done');n.style.left=x+'px';n.style.top=y+'px';n.setAttribute('aria-label','Level '+(i+1)+(locked?' terkunci':''));
    n.innerHTML=locked?'':(i+1)+(st?`<em>${`<img src="${src('star')}" alt="">`.repeat(st)}</em>`:'');if(!locked)n.onclick=()=>{Sfx.init();Sfx.tap();intro(i)};p.append(n)}
  $('scroll').scrollTop=pos[Math.min(save.unlocked,COUNT)-1][1]-$('scroll').clientHeight*.62;Sfx.track(mapZone());$('scroll').onscroll=()=>{if(screen==='map')Sfx.track(mapZone())}}

const OBS={
 jade:['Lantai Giok','Cocokkan permata di atas giok untuk memecahkannya. Giok tebal perlu dua kali.','Pecahkan giok'],
 ice:['Balok Es','Permata beku tidak bisa digeser. Cocokkan dengan warnanya atau ledakkan untuk memecah es.','Cairkan es'],
 brick:['Tembok Bata','Cocokkan permata di sebelah bata, atau ledakkan, sampai hancur.','Hancurkan bata'],
 grass:['Rumput Liar','Cocokkan permata di atas rumput untuk memotongnya. Kalau dibiarkan, rumput menjalar!','Bersihkan rumput']};
const icons={};
const obsIcon=k=>k==='jade'?src('jade'):icons[k]||(icons[k]=obstacle(k,64,1,2).toDataURL());
const obsLeft=()=>Object.keys(G.level.obs||{}).reduce((a,k)=>a+remain(G,k),0);
const goalText=L=>L.obs?Object.keys(L.obs).map(k=>OBS[k][2]).join(' dan '):L.collect?'Kumpulkan permata yang diminta':'Raih '+fmt(L.target)+' poin';
function goalHTML(L,state){if(L.obs)return Object.keys(L.obs).map(k=>{const left=state?remain(state,k):null;return`<span class="${left===0?'ok':''}"><img src="${obsIcon(k)}" alt="${OBS[k][0]}">${left===null?'':left||'✓'}</span>`}).join('');
  if(L.collect)return Object.entries(L.collect).map(([c,n])=>{const left=state?Math.max(0,n-state.got[c]):n;return`<span class="${left?'':'ok'}"><img src="${src('gem'+c)}" alt="${GEMNAME[c]}">${left||'✓'}</span>`}).join('');
  return`<span>${state?fmt(Math.min(state.score,L.target))+' / ':''}${fmt(L.target)}</span>`}
function intro(i){const L=def(i);
  modal('Level '+(i+1),`<img class="hero" src="${src('hero_win')}" alt=""><p>${goalText(L)}</p>${L.target?'':`<div id="goals2">${goalHTML(L)}</div>`}<p>${L.moves} langkah</p><p class="diff d${L.diff}">${DIFF[L.diff]}</p>`,
   [tool('close','Tutup','red',closeModal),tool('play','Mulai','green',()=>start(i))])}

/* ---------- papan ---------- */
function resize(){const box=$('boardBox'),w=Math.floor(Math.min(box.clientWidth,box.clientHeight,520));if(w<80)return;W=w;F=Math.round(W*.094);S=(W-2*F)/N;D=devicePixelRatio||1;
  cv.style.width=cv.style.height=W+'px';cv.width=cv.height=Math.round(W*D);sprites=COL.map((_,c)=>sprite('gem'+c,S,D,.96,true));rainbow=sprite('rainbow',S,D,1.08,true);emblem=IMG.sun;fire=sprite('fire',S*1.3,D,1,false);blocks={brick:[1,2].map(v=>obstacle('brick',S,D,v)),ice:[1,2].map(v=>obstacle('ice',S,D,v)),grass:obstacle('grass',S,D,1),tuft:obstacle('tuft',S,D,1)};makeBoard()}
function makeBoard(){bg=document.createElement('canvas');bg.width=bg.height=Math.round(W*D);const c=bg.getContext('2d');c.scale(D,D);
  c.fillStyle='#17110c';c.fillRect(F*.6,F*.6,W-F*1.2,W-F*1.2);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=F+x*S,Y=F+y*S;c.drawImage(IMG.stone,X,Y,S,S);if((x+y)%2){c.fillStyle='#ffd98a1c';c.fillRect(X+S*.06,Y+S*.06,S*.88,S*.88)}else{c.fillStyle='#0003';c.fillRect(X,Y,S,S)}}
  frameImg=document.createElement('canvas');frameImg.width=frameImg.height=bg.width;const f=frameImg.getContext('2d');f.scale(D,D);f.drawImage(IMG.frame,0,0,W,W)}

function move(t,fx,fy,d,bounce){t.a={fx,fy,t0:performance.now(),d,bounce}}
const px=x=>F+(x+.5)*S;
function start(i){closeModal();cur=i;gameId++;show('game');Sfx.track(Math.floor(i/10));resize();G=makeGame(def(i));obsStart=obsLeft();G.grid.flat().forEach(t=>move(t,t.x,t.y-N,420+t.y*35,true));
  busy=false;over=false;parts=[];texts=[];sel=null;hammer=false;hint=null;shown=0;lastTouch=performance.now();$('lv').textContent='LEVEL '+(i+1);boosters();hud();coach=null;party=0;if(i<3&&save.tut<=i&&!save.stars[i+1])tip(i);else obstacleTip()}
function obstacleTip(){const k=Object.keys(G.level.obs||{}).find(k=>!save.seen.includes(k));if(!k)return;
  modal(OBS[k][0],`<div class="demo"><img class="res" src="${obsIcon(k)}" alt=""></div><p>${OBS[k][1]}</p>`,[tool('play','Mengerti','green',()=>{save.seen.push(k);persist();closeModal();lastTouch=performance.now();obstacleTip()})])}
/* ---------- petunjuk pemain baru ---------- */
const gems=(n,c)=>`<img src="${src('gem'+c)}" alt="${GEMNAME[c]}">`.repeat(n);
const demo=(n,c,res)=>`<div class="demo">${gems(n,c)}<b>→</b><img class="res" src="${src(res)}" alt=""></div>`;
function tip(i){const T=[
 ['Cara Bermain',`<div class="demo">${gems(3,0)}</div><p>Geser permata ke sebelahnya sampai <b>3 sejenis</b> sejajar.</p><p>Ikuti lingkaran bercahaya untuk langkah pertamamu.</p>`],
 ['Permata Sakti',`${demo(4,1,'gem1')}<p><b>4 sejajar</b>: permata bergaris yang menyapu satu baris atau kolom.</p><div class="demo"><span class="lshape">${[1,0,0,1,0,0,1,1,1].map(v=>v?gems(1,0):'<i></i>').join('')}</span><b>→</b><span class="burn"><img src="${src('fire')}" alt=""><img src="${src('gem0')}" alt=""></span></div><p><b>Bentuk L atau T</b>: permata berapi yang meledak.</p>`],
 ['Permata Pelangi',`${demo(5,3,'rainbow')}<p><b>5 sejajar</b> membuat permata pelangi.</p><p>Tukar dengan warna apa saja untuk menghapus semua warna itu.</p>`]][i];
 modal(T[0],T[1],[tool('play','Mengerti','green',()=>{save.tut=i+1;persist();closeModal();lastTouch=performance.now();if(i===0)coach=findMove(G)})])}
function boosters(){const b=$('boosters');b.innerHTML='';
  const h=tool('hammer','Palu','orange'+(hammer?' sel':''),()=>{if(busy||over||!save.inv.hammer)return;hammer=!hammer;sel=null;boosters()},save.inv.hammer);
  b.append(h,tool('shuffle','Acak','blue',()=>{if(busy||over||!save.inv.shuffle)return;save.inv.shuffle--;persist();const from=G.grid.flat().map(t=>[t,t.x,t.y]);shuffle(G);from.forEach(([t,x,y])=>move(t,x,y,450));Sfx.zap();boosters()},save.inv.shuffle),
   tool('plus','+5 Langkah','green',()=>{if(busy||over||!save.inv.plus)return;save.inv.plus--;G.moves+=5;persist();Sfx.star(1);boosters();hud()},save.inv.plus),
   tool('pause','Jeda','',pause))}
function pause(){if(over)return;modal('Jeda','<p>Penjaga kuil menunggu.</p>',[toggle('sound','sound','Suara'),toggle('music','music','Musik')]);
  const row=document.createElement('div');row.className='tools';row.append(tool('map','Peta','red',map),tool('redo','Ulangi','orange',()=>start(cur)),tool('play','Lanjut','green',closeModal));$('card').querySelector('.body').append(row)}
function hud(){if(!G)return;const L=G.level;$('mv').textContent=G.moves;$('goals').innerHTML=goalHTML(L,G);
  let p;if(L.target)p=G.score/L.target;else if(L.collect){const e=Object.entries(L.collect);p=e.reduce((a,[c,n])=>a+Math.min(1,G.got[c]/n),0)/e.length}else p=1-obsLeft()/Math.max(1,obsStart)
  $('fill').style.width=Math.min(100,p*100)+'%'}
let obsStart=0;

/* ---------- efek ---------- */
function burst(x,y,c){const X=px(x),Y=px(y),col=c<0?['#fff3b0','#ffc21f','#ff7a1f']:COL[c],add=o=>parts.push(Object.assign({x:X,y:Y,vx:0,vy:0,l:1,rot:Math.random()*7,vr:(Math.random()-.5)*.5},o));
  for(let i=0;i<9;i++){const a=Math.random()*7,v=2+Math.random()*6;add({k:'shard',vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,c:col[i%3],r:S*(.07+Math.random()*.11)})}
  for(let i=0;i<9;i++){const a=Math.random()*7,v=3+Math.random()*7;add({k:'spark',vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:i%2?'#ffd36b':col[0],r:S*(.03+Math.random()*.05)})}
  for(let i=0;i<3;i++)add({k:'dust',vx:(Math.random()-.5)*2.5,vy:(Math.random()-.5)*2.5,r:S*(.22+Math.random()*.2)});add({k:'flash',c:col[0]});add({k:'ring',c:'#ffcf5a'})}
const CHIPS={brick:['#e8824a','#8f3514','#ffb27a'],ice:['#e9fbff','#7fd0f5','#ffffff'],grass:['#a8f25a','#2f9e28','#dcff9a']};
function crack(x,y,k){for(let i=0;i<9;i++){const a=Math.random()*7,v=2+Math.random()*5;parts.push({k:'shard',x:px(x),y:px(y),vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,l:1,rot:a,vr:(Math.random()-.5)*.5,c:CHIPS[k][i%3],r:S*(.08+Math.random()*.1)})}}
function effects(fx){for(const f of fx){if(f.k==='row'||f.k==='col'){parts.push({k:f.k,x:px(f.x),y:px(f.y),l:1,vx:0,vy:0,rot:0,vr:0});Sfx.zap()}
  else if(f.k==='boom'){parts.push({k:'wave',x:px(f.x),y:px(f.y),r:f.r*S,l:1,vx:0,vy:0,rot:0,vr:0});Sfx.boom()}
  else{f.to.forEach(([x,y])=>parts.push({k:'bolt',x:px(f.x),y:px(f.y),tx:px(x),ty:px(y),l:1,vx:0,vy:0,rot:0,vr:0}));Sfx.zap();Sfx.boom()}}}
const say=(s,x,y,z,l)=>texts.push({s,x,y,z,l:l||1});

/* ---------- giliran ---------- */
async function cascade(m,id){let chain=1,r;while((r=step(G,m,chain))){const now=performance.now();let cx=0,cy=0;
  effects(r.fx);r.cleared.forEach(t=>{t.die=now;burst(t.x,t.y,t.c);cx+=t.x;cy+=t.y});
  r.broke.forEach(([x,y])=>parts.push({k:'wave',x:px(x),y:px(y),r:S*.7,l:1,vx:0,vy:0,rot:0,vr:0}));
  r.cracked.forEach(([x,y,k])=>crack(x,y,k));
  if(r.cleared.length){say('+'+fmt(r.points),px(cx/r.cleared.length),px(cy/r.cleared.length),S*.46);
   const word=chain>=5?'DEWA MATAHARI!':chain===4?'LUAR BIASA!':chain===3?'HEBAT!':chain===2?'MANTAP!':r.fx.length?'DAHSYAT!':'';if(word)say(word,W/2,W/2,S*(word.length>10?.62:.85),1.3)}
  r.created.forEach(t=>{t.born=now});shake=Math.min(20,5+chain*3+r.cleared.length*.5);flash=Math.min(.4,.08+chain*.07);Sfx.match(chain);if(navigator.vibrate)navigator.vibrate(12+chain*10);
  hud();await wait(r.fx.length?420:250);if(id!==gameId)return false;
  fall(G).forEach(([t,from])=>move(t,t.x,from,260+(t.y-from)*55,true));await wait(560);if(id!==gameId)return false;chain++}
  return true}
async function settle(m){const id=gameId;busy=true;hint=null;if(!(await cascade(m,id)))return;
  if(goalMet(G))return win(id);if(G.moves<=0)return lose();
  if(m.swap){const p=spread(G);if(p){crack(p[0],p[1],'grass');Sfx.tap();await wait(250);if(id!==gameId)return}}
  if(!findMove(G)){say('ACAK ULANG',W/2,W/2,S*.7,1.3);const from=G.grid.flat().map(t=>[t,t.x,t.y]);shuffle(G);from.forEach(([t,x,y])=>move(t,x,y,450));await wait(700)}
  if(id===gameId){busy=false;lastTouch=performance.now()}}
async function trySwap(a,b){if(busy||over||!G)return;sel=null;const A=G.grid[a[1]][a[0]],B=G.grid[b[1]][b[0]],id=gameId;
  const m=startMove(G,a,b);
  if(!m){busy=true;move(A,b[0],b[1],150);move(B,a[0],a[1],150);A.a.back=B.a.back=true;Sfx.bad();await wait(320);if(id===gameId)busy=false;return}
  coach=null;busy=true;move(A,a[0],a[1],160);move(B,b[0],b[1],160);Sfx.swap();hud();await wait(170);if(id===gameId)settle(m)}
async function win(id){over=true;busy=true;coach=null;const left=G.moves,total=G.level.moves,stars=left>=total*.3?3:left>=total*.12?2:1;
  G.score+=left*300;const n=cur+1,first=(save.stars[n]||0)<3&&stars===3;
  save.stars[n]=Math.max(save.stars[n]||0,stars);save.unlocked=Math.max(save.unlocked,Math.min(COUNT,n+1));
  let gift='';if(first){const k=['hammer','shuffle','plus'][n%3];save.inv[k]++;gift=`<p>Hadiah 3 bintang: +1 ${{hammer:'Palu',shuffle:'Acak',plus:'+5 Langkah'}[k]}</p>`}persist();Sfx.win();party=performance.now();say('MENANG!',W/2,W/2,S*1.2,1.5);await wait(1300);if(id!==gameId)return;
  // Pesta kuil: sisa langkah berubah menjadi permata sakti lalu meledak bersama
  const pool=G.grid.flat().filter(t=>!t.s&&t.c>=0&&!G.ice[t.y][t.x]).sort(()=>Math.random()-.5).slice(0,Math.min(left,10)),forced=[];
  if(pool.length)say('PESTA KUIL!',W/2,W*.3,S*.8,1.5);
  for(const t of pool){t.s=1+Math.random()*3|0;t.born=performance.now();forced.push(t);G.moves--;burst(t.x,t.y,t.c);Sfx.tap();hud();await wait(130);if(id!==gameId)return}
  G.moves=0;hud();await wait(350);if(id!==gameId)return;
  // semua permata sakti di papan ikut meledak: sisa permainan maupun bonus, sampai habis
  for(let k=0;k<20;k++){const specials=G.grid.flat().filter(t=>t.s);if(!specials.length)break;
    if(!(await cascade({forced:specials,pivot:[],fx:[]},id)))return}
  await wait(700);if(id!==gameId)return;
  modal(n===COUNT?'Kuil Ditaklukkan!':'Level Selesai!',`<div class="stars">${[0,1,2].map(i=>`<img src="${src(i<stars?'star':'star0')}" alt="" style="animation-delay:${.3+i*.35}s">`).join('')}</div><img class="hero" src="${src('hero_win')}" alt=""><div class="big-score">${fmt(G.score)}</div><p>Sisa ${left} langkah</p>${gift}`,
   [tool('map','Peta','blue',map),tool('redo','Ulangi','orange',()=>start(cur)),...(n<COUNT?[tool('next','Berikutnya','green',()=>{map();intro(cur+1)})]:[])]);
  for(let i=0;i<stars;i++)setTimeout(()=>id===gameId&&Sfx.star(i),400+i*350)}
function lose(){over=true;Sfx.lose();modal('Langkah Habis',`<img class="hero" src="${src('hero_lose')}" alt=""><p>Sedikit lagi! Coba sekali lagi.</p><div id="goals2">${goalHTML(G.level,G)}</div>`,
  [tool('map','Peta','blue',map),tool('redo','Ulangi','orange',()=>start(cur)),...(save.inv.plus?[tool('plus','+5 Langkah','green',()=>{save.inv.plus--;persist();G.moves+=5;over=false;busy=false;closeModal();boosters();hud()},save.inv.plus)]:[])])}

/* ---------- sentuhan ---------- */
let down=null;
const cell=e=>{const r=cv.getBoundingClientRect();return[Math.floor((e.clientX-r.left-F)/S),Math.floor((e.clientY-r.top-F)/S)]};
const inside=c=>c[0]>=0&&c[1]>=0&&c[0]<N&&c[1]<N,near=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])===1;
cv.onpointerdown=e=>{Sfx.init();lastTouch=performance.now();hint=null;if(busy||over)return;const c=cell(e);if(!inside(c))return;cv.setPointerCapture(e.pointerId);
  if(hammer){hammer=false;save.inv.hammer--;persist();boosters();Sfx.boom();settle({forced:[G.grid[c[1]][c[0]]],pivot:[],fx:[]});return}
  if(sel&&near(sel,c)){trySwap(sel,c);return}sel=c;Sfx.tap();down={c,x:e.clientX,y:e.clientY}};
cv.onpointermove=e=>{if(!down||busy)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.max(Math.abs(dx),Math.abs(dy))<S*.33)return;const a=down.c,b=Math.abs(dx)>Math.abs(dy)?[a[0]+Math.sign(dx),a[1]]:[a[0],a[1]+Math.sign(dy)];down=null;if(inside(b))trySwap(a,b)};
cv.onpointerup=cv.onpointercancel=()=>down=null;

/* ---------- gambar ---------- */
function drawTile(t,n){let x=t.x,y=t.y,sx=1,sy=1,rot=0;const a=t.a;
  if(a){let p=Math.min(1,(n-a.t0)/a.d);const e=a.bounce?p*p:1-(1-p)**3;
    if(a.back){const q=Math.min(1,(n-a.t0)/(a.d*2)),k=Math.sin(q*Math.PI);x=t.x+(a.fx-t.x)*k;y=t.y+(a.fy-t.y)*k;if(q>=1)t.a=null}
    else{x=a.fx+(t.x-a.fx)*e;y=a.fy+(t.y-a.fy)*e;if(a.bounce&&p===1){const q=(n-a.t0-a.d)/220;if(q<1){const w=Math.sin(q*Math.PI)*.15;sx=1+w;sy=1-w}else t.a=null}}}
  if(t.die){const q=Math.min(1,(n-t.die)/230);sx=sy=q<.35?1+q:1.35*(1-(q-.35)/.65);rot=q*2;if(sx<=0)return}
  if(t.born){const q=(n-t.born)/300;if(q<1)sx=sy=.4+q*.6+Math.sin(q*Math.PI)*.35;else t.born=0}
  const picked=sel&&sel[0]===t.x&&sel[1]===t.y,hinted=hint&&hint.some(h=>h[0]===t.x&&h[1]===t.y);
  if(picked||hinted){sx=sy=1.08+Math.sin(n/120)*.09;g.fillStyle=picked?'#fff7':'#5ff2d655';g.beginPath();g.arc(px(x),px(y),S*.5,0,7);g.fill()}
  if(y<-.6)return;g.save();g.translate(px(x),px(y)+S*(1-sy)*.4);g.rotate(rot);g.scale(sx,sy);
  if(t.c===-2){g.drawImage(blocks.brick[t.b>1?1:0],-S/2,-S/2,S,S)}else if(t.s===4||t.c<0){const k=1+Math.sin(n/150)*.06;g.drawImage(rainbow,-S*k/2,-S*k/2,S*k,S*k)}else{if(t.s===3){const k=1.3+Math.sin(n/90)*.07;g.drawImage(fire,-S*k/2,-S*k/2-S*.04,S*k,S*k)}g.drawImage(sprites[t.c],-S/2,-S/2,S,S);
    if(t.s===1||t.s===2){if(t.s===2)g.rotate(Math.PI/2);g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,240,170,${.6+Math.sin(n/160)*.25})`;for(const o of[-.2,0,.2])g.fillRect(-S*.4,o*S-S*.035,S*.8,S*.07)}}
  g.restore()}
let last=0;
function frame(n){requestAnimationFrame(frame);const dt=Math.min(3,(n-last)/16.7||1);last=n;if(screen!=='game'||!G||!bg)return;
  g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,W);if(shake>.2){g.translate((Math.random()-.5)*shake*.5,(Math.random()-.5)*shake*.5);shake*=.87}
  g.drawImage(bg,0,0,W,W);g.save();g.beginPath();g.rect(F,F,N*S,N*S);g.clip();
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(G.grass[y][x])g.drawImage(blocks.grass,F+x*S,F+y*S,S,S);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=G.jade[y][x];if(!v)continue;const X=F+x*S,Y=F+y*S;g.globalAlpha=.88;g.drawImage(IMG.jade,X,Y,S,S);g.globalAlpha=1;if(v>1){g.fillStyle='#00241c66';g.fillRect(X+S*.1,Y+S*.1,S*.8,S*.8);g.strokeStyle='#fff';g.lineWidth=2;g.strokeRect(X+S*.14,Y+S*.14,S*.72,S*.72)}}
  if(!busy&&!over&&!hint&&n-lastTouch>5000)hint=findMove(G);
  for(const row of G.grid)for(const t of row)drawTile(t,n);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(G.grass[y][x])g.drawImage(blocks.tuft,F+x*S,F+y*S,S,S);if(G.ice[y][x])g.drawImage(blocks.ice[G.ice[y][x]>1?1:0],F+x*S,F+y*S,S,S)}g.restore();g.drawImage(frameImg,0,0,W,W);
  parts=parts.filter(p=>p.l>0);
  for(const p of parts){p.l-=({flash:.09,ring:.05,dust:.025,spark:.035,shard:.018,row:.045,col:.045,wave:.04,bolt:.04})[p.k]*dt;if(p.l<=0)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;const al=Math.max(0,p.l);
   g.globalCompositeOperation=p.k==='shard'||p.k==='dust'?'source-over':'lighter';g.globalAlpha=al;
   if(p.k==='shard'){p.vy+=.35*dt;g.save();g.translate(p.x,p.y);g.rotate(p.rot);g.globalAlpha=Math.min(1,al*2);g.fillStyle=p.c;g.beginPath();g.moveTo(0,-p.r);g.lineTo(p.r*.8,p.r*.5);g.lineTo(-p.r*.7,p.r*.7);g.closePath();g.fill();g.restore()}
   else if(p.k==='spark'){p.vx*=.93;p.vy*=.93;g.strokeStyle=p.c;g.lineWidth=p.r;g.lineCap='round';g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*3,p.y-p.vy*3);g.stroke()}
   else if(p.k==='dust'){g.globalAlpha=al*.3;g.fillStyle='#b99a6b';g.beginPath();g.arc(p.x,p.y,p.r*(2-al),0,7);g.fill()}
   else if(p.k==='flash'){const q=g.createRadialGradient(p.x,p.y,0,p.x,p.y,S);q.addColorStop(0,'#fff');q.addColorStop(.3,p.c);q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(p.x-S,p.y-S,S*2,S*2)}
   else if(p.k==='row'||p.k==='col'){const h=S*.7*al+2,gr=p.k==='row'?g.createLinearGradient(0,p.y-h/2,0,p.y+h/2):g.createLinearGradient(p.x-h/2,0,p.x+h/2,0);gr.addColorStop(0,'#ff7a1f00');gr.addColorStop(.5,'#fff7c0');gr.addColorStop(1,'#ff7a1f00');g.fillStyle=gr;p.k==='row'?g.fillRect(F,p.y-h/2,N*S,h):g.fillRect(p.x-h/2,F,h,N*S)}
   else if(p.k==='bolt'){g.strokeStyle='#fff2a8';g.lineWidth=3*al+1;g.beginPath();g.moveTo(p.x,p.y);for(let i=1;i<6;i++){const f=i/5,j=i<5?S*.25:0;g.lineTo(p.x+(p.tx-p.x)*f+(Math.random()-.5)*j,p.y+(p.ty-p.y)*f+(Math.random()-.5)*j)}g.stroke()}
   else{g.strokeStyle=p.c||'#ffcf5a';g.lineWidth=S*.15*al;g.beginPath();g.arc(p.x,p.y,(p.r||S*1.2)*(1.15-al)+S*.15,0,7);g.stroke()}}
  g.globalCompositeOperation='lighter';if(flash>.01){g.globalAlpha=flash;g.fillStyle='#ffb54a';g.fillRect(F,F,N*S,N*S);flash*=.86}
  g.globalCompositeOperation='source-over';
  if(party){const q=(n-party)/1600;if(q<1){const z=W*(.35+Math.min(1,q*2)*.45);g.save();g.translate(W/2,W/2);g.rotate(q*3);g.globalAlpha=Math.min(1,(1-q)*2)*.85;g.drawImage(emblem,-z/2,-z/2,z,z);g.restore();g.globalAlpha=1}else party=0}
  if(coach&&!busy&&!over){const[a,b]=coach,q=(n%1300)/1300,e=Math.min(1,q*1.4),x=px(a[0]+(b[0]-a[0])*e),y=px(a[1]+(b[1]-a[1])*e);
   g.strokeStyle='#fff';g.lineWidth=3;for(const c of coach){g.beginPath();g.arc(px(c[0]),px(c[1]),S*.52,0,7);g.stroke()}
   g.fillStyle='#ffffffcc';g.strokeStyle='#ffc21f';g.lineWidth=5;g.beginPath();g.arc(x+S*.12,y+S*.18,S*.26,0,7);g.fill();g.stroke()}
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  texts=texts.filter(t=>t.l>0);for(const t of texts){t.l-=.018*dt;t.y-=.5*dt;g.globalAlpha=Math.max(0,Math.min(1,t.l*1.5));g.font=t.z+'px T,serif';
   const w=g.measureText(t.s).width/2+6,x=Math.max(w,Math.min(W-w,t.x));g.lineWidth=t.z*.2;g.strokeStyle='#3d0f5c';g.strokeText(t.s,x,t.y);const tg=g.createLinearGradient(0,t.y-t.z/2,0,t.y+t.z/2);tg.addColorStop(0,'#fff9c0');tg.addColorStop(.5,'#ffc21f');tg.addColorStop(1,'#ff3d6d');g.fillStyle=tg;g.fillText(t.s,x,t.y)}
  g.globalAlpha=1;if(shown!==G.score){shown+=Math.ceil((G.score-shown)/8);$('sc').textContent=fmt(shown)}else $('sc').textContent=fmt(shown)}

/* ---------- mulai ---------- */
function askExit(){modal('Keluar?',`<img class="hero" src="${src('hero_lose')}" alt=""><p>Yakin mau meninggalkan kuil?</p>`,[tool('close','Tidak','red',closeModal),tool('next','Keluar','green',()=>window.Android&&Android.exit())])}
window.onBack=()=>{if($('loading'))return'ok';if($('modal').classList.contains('on')){if(over)map();else closeModal();return'ok'}if(screen==='game'){pause();return'ok'}if(screen==='map'){home();return'ok'}askExit();return'ok'};
document.addEventListener('visibilitychange',()=>document.hidden?Sfx.pause():Sfx.resume());
document.addEventListener('pointerdown',()=>Sfx.init(),{once:true});
for(let i=0;i<22;i++)$('embers').insertAdjacentHTML('beforeend',`<i style="left:${Math.random()*100}%;animation-duration:${6+Math.random()*9}s;animation-delay:${-Math.random()*12}s"></i>`);
addEventListener('resize',()=>{if(screen==='game')resize()});
const opened=performance.now();
loadArt(f=>$('loadFill').style.width=f*100+'%').then(async()=>{home();requestAnimationFrame(frame);await wait(Math.max(0,1400-(performance.now()-opened)));$('loading').classList.add('gone');await wait(500);$('loading').remove()});
