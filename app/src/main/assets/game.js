const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d');
let save={unlocked:1,stars:{},inv:{hammer:3,shuffle:3,plus:3},sound:true,music:true};
try{Object.assign(save,JSON.parse(localStorage.getItem('agc')||'{}'))}catch(e){}
const persist=()=>{try{localStorage.setItem('agc',JSON.stringify(save))}catch(e){}};
Sfx.pref.sound=save.sound;Sfx.pref.music=save.music;
const COUNT=MOVES.length,def=i=>levelDef(i,MOVES[i]);
const fmt=n=>n.toLocaleString('id-ID');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let G=null,cur=0,busy=false,over=false,gameId=0,screen='home';
let W=0,F=0,S=0,D=1,sprites=[],sun,bg,parts=[],texts=[],shake=0,flash=0,sel=null,hammer=false,lastTouch=0,hint=null,shown=0;

/* ---------- tombol & layar ---------- */
function tool(icon,label,cls,fn,badge){const d=document.createElement('div');d.className='tool';
  d.innerHTML=`<button class="ic ${cls}" aria-label="${label}">${ICON[icon]}${badge===undefined?'':`<i class="badge">${badge}</i>`}</button><span>${label}</span>`;
  d.firstChild.onclick=e=>{Sfx.init();Sfx.tap();fn(e)};return d}
const toggle=(k,icon,label)=>tool(icon,label,'blue'+(save[k]?'':' off'),e=>{save[k]=!save[k];Sfx.set(k,save[k]);e.currentTarget.classList.toggle('off',!save[k]);persist()});
function show(id){screen=id;document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id))}
function modal(title,html,tools,red){const c=$('card');c.innerHTML=`<div class="ribbon ${red?'red':''}">${title}</div>${html}<div class="tools"></div>`;c.querySelector('.tools').append(...tools);$('modal').classList.add('on')}
const closeModal=()=>$('modal').classList.remove('on');

function home(){gameId++;closeModal();show('home');const b=$('homeBtns');b.innerHTML='';
  const play=tool('play','Main','big green',map);b.append(toggle('sound','sound','Suara'),play,toggle('music','music','Musik'));b.style.alignItems='center'}

/* ---------- peta ---------- */
const ZONES=['Hutan Jaguar','Sungai Quetzal','Kuil Matahari'];
const PYR='<svg class="deco" viewBox="0 0 100 70"><path d="M5 68h90V55H83V43H71V31H59V18H41v13H29v12H17v12H5z" fill="#b98a4a" stroke="#5a3a14" stroke-width="2"/><path d="M44 68l3-50h6l3 50z" fill="#6b4a20"/></svg>';
const PALM='<svg class="deco" viewBox="0 0 100 100"><path d="M46 95q8-30 2-55h8q8 30 0 55z" fill="#7a4a20"/><g fill="#1fb06a" stroke="#0a5f45"><path d="M52 42Q20 20 4 44Q30 34 52 42Z"/><path d="M52 42Q84 18 97 46Q72 34 52 42Z"/><path d="M52 42Q30 4 16 12Q40 18 52 42Z"/><path d="M52 42Q72 2 88 12Q62 18 52 42Z"/></g></svg>';
function map(){gameId++;closeModal();show('map');
  const top=$('mapTop');top.innerHTML='';const total=Object.values(save.stars).reduce((a,b)=>a+b,0);
  const h=document.createElement('button');h.className='ic orange';h.innerHTML=ICON.home;h.onclick=()=>{Sfx.tap();home()};
  top.append(h);top.insertAdjacentHTML('beforeend',`<h2>Peta Kuil</h2><h2>★ ${total}</h2>`);
  const p=$('path'),w=Math.min(innerWidth,520),gap=112,H=COUNT*gap+230;p.innerHTML='';p.style.height=H+'px';
  const pos=i=>[w/2+Math.sin(i*.95)*w*.29,H-110-i*gap];
  let d='';for(let i=0;i<COUNT;i++){const[x,y]=pos(i);if(!i)d=`M${x} ${y}`;else{const[px,py]=pos(i-1);d+=`C${px} ${py-gap/2} ${x} ${y+gap/2} ${x} ${y}`}}
  const bands=['#0f6b4a','#10628a','#8a4a24'];let bandsvg='';for(let z=0;z<3;z++)bandsvg+=`<rect x="0" y="${z===2?0:H-(z+1)*10*gap-60}" width="${w}" height="${10*gap+(z===0?300:z===2?200:0)}" fill="${bands[z]}"/>`;
  p.innerHTML=`<svg width="${w}" height="${H}">${bandsvg}<path d="${d}" fill="none" stroke="#5a3a14" stroke-width="30" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#e9c585" stroke-width="22" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#b3741f" stroke-width="22" stroke-dasharray="3 22"/></svg>`;
  for(let i=0;i<COUNT;i++){const[x,y]=pos(i);
    if(i%2===0){p.insertAdjacentHTML('beforeend',(i%4?PYR:PALM).replace('class="deco"',`class="deco" style="top:${y-50}px;${x>w/2?'left:10px':'right:10px'}"`))}
    if(i%10===0)p.insertAdjacentHTML('beforeend',`<div class="zone" style="top:${y+46}px">${ZONES[i/10]}</div>`);
    const n=document.createElement('button'),st=save.stars[i+1]||0,locked=i+1>save.unlocked;
    n.className='node'+(locked?' lock':i+1===save.unlocked&&!st?' now':st?' done':'');n.style.left=x+'px';n.style.top=y+'px';
    n.innerHTML=locked?ICON.lock:(i+1)+(st?`<em>${'★'.repeat(st)}</em>`:'');if(!locked)n.onclick=()=>{Sfx.init();Sfx.tap();intro(i)};p.append(n)}
  const at=pos(Math.min(save.unlocked,COUNT)-1)[1];$('scroll').scrollTop=at-$('scroll').clientHeight*.6}

const goalText=L=>L.jade?'Pecahkan semua lantai giok':L.collect?'Kumpulkan permata yang diminta':'Raih '+fmt(L.target)+' poin';
function goalHTML(L,state){if(L.jade)return`<span class="${state&&state.jadeLeft<=0?'ok':''}"><i class="jd"></i>${state?(state.jadeLeft<=0?'✓':state.jadeLeft):'Giok'}</span>`;
  if(L.collect)return Object.entries(L.collect).map(([c,n])=>{const left=state?Math.max(0,n-state.got[c]):n;return`<span class="${left?'':'ok'}"><img src="${sprites[c].toDataURL()}" alt="${GEMNAME[c]}">${left||'✓'}</span>`}).join('');
  return`<span>${state?fmt(Math.min(state.score,L.target))+' / ':''}${fmt(L.target)}</span>`}
function intro(i){const L=def(i);if(!sprites.length)sprites=COL.map((_,c)=>gemSprite(c,48,2));
  modal('Level '+(i+1),`${warrior()}<p>${goalText(L)}</p>${L.target?'':`<div id="goals2">${goalHTML(L)}</div>`}<p>${L.moves} langkah</p>`,
   [tool('close','Tutup','red',closeModal),tool('play','Mulai','green',()=>start(i))])}

/* ---------- papan ---------- */
function resize(){const box=$('boardBox'),w=Math.min(box.clientWidth-8,box.clientHeight-8,512);if(w<80)return;W=w;F=Math.round(W*.052);S=(W-2*F)/N;D=devicePixelRatio||1;
  cv.style.width=cv.style.height=W+'px';cv.width=cv.height=Math.round(W*D);sprites=COL.map((_,c)=>gemSprite(c,S,D));sun=sunSprite(S,D);makeBoard()}
function makeBoard(){bg=document.createElement('canvas');bg.width=bg.height=Math.round(W*D);const c=bg.getContext('2d');c.scale(D,D);
  const st=c.createLinearGradient(0,0,W,W);st.addColorStop(0,'#d9b36a');st.addColorStop(.5,'#8a6630');st.addColorStop(1,'#c49a52');c.fillStyle=st;c.beginPath();c.roundRect(0,0,W,W,F*.8);c.fill();
  c.strokeStyle='#3a2406';c.lineWidth=2;c.stroke();
  for(let side=0;side<4;side++){c.save();c.translate(W/2,W/2);c.rotate(side*Math.PI/2);c.translate(-W/2,-W/2);
    const u=(W-F*2.4)/12;for(let k=0;k<12;k++){const x=F*1.2+k*u,y=F*.18,h=F*.64;
      c.fillStyle=k%2?'#0f8a74':'#b3243f';c.fillRect(x+u*.1,y,u*.8,h);c.strokeStyle='#ffe9a8';c.lineWidth=1.3;c.beginPath();
      if(k%2){c.moveTo(x+u*.18,y+h*.85);c.lineTo(x+u*.18,y+h*.15);c.lineTo(x+u*.8,y+h*.15);c.lineTo(x+u*.8,y+h*.65);c.lineTo(x+u*.42,y+h*.65);c.lineTo(x+u*.42,y+h*.45)}
      else{c.moveTo(x+u*.16,y+h*.82);for(let q=0;q<3;q++){c.lineTo(x+u*(.16+q*.11),y+h*(.82-q*.22));c.lineTo(x+u*(.27+q*.11),y+h*(.82-q*.22))}c.lineTo(x+u*.6,y+h*.16);c.lineTo(x+u*.82,y+h*.82)}
      c.stroke()}c.restore()}
  for(const[x,y]of[[F*.62,F*.62],[W-F*.62,F*.62],[F*.62,W-F*.62],[W-F*.62,W-F*.62]]){c.fillStyle='#ffc93b';c.strokeStyle='#5a2b00';c.lineWidth=1.5;c.beginPath();for(let i=0;i<20;i++){const a=i*Math.PI/10,q=F*(i%2?.46:.62);c.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath();c.fill();c.stroke();c.fillStyle='#0f8a74';c.beginPath();c.arc(x,y,F*.27,0,7);c.fill();c.stroke()}
  c.fillStyle='#160e08';c.fillRect(F-3,F-3,N*S+6,N*S+6);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const l=(x+y)%2?27:21,X=F+x*S,Y=F+y*S,gr=c.createLinearGradient(X,Y,X+S,Y+S);gr.addColorStop(0,`hsl(30 24% ${l+7}%)`);gr.addColorStop(1,`hsl(26 28% ${l-6}%)`);c.fillStyle=gr;c.beginPath();c.roundRect(X+1.2,Y+1.2,S-2.4,S-2.4,S*.12);c.fill();c.strokeStyle='#ffe0a01c';c.lineWidth=1;c.stroke()}
  for(let i=0;i<2200;i++){c.fillStyle=Math.random()<.6?'#00000038':'#ffe6b01a';const q=Math.random()*2+.5;c.fillRect(F+Math.random()*N*S,F+Math.random()*N*S,q,q)}
  c.strokeStyle='#ffd93b';c.lineWidth=2;c.strokeRect(F-3,F-3,N*S+6,N*S+6)}

function move(t,fx,fy,d,bounce){t.a={fx,fy,t0:performance.now(),d,bounce}}
const px=x=>F+(x+.5)*S;
function start(i){closeModal();cur=i;gameId++;show('game');resize();G=makeGame(def(i));jadeStart=G.jadeLeft;G.grid.flat().forEach(t=>move(t,t.x,t.y-N,420+t.y*35,true));
  busy=false;over=false;parts=[];texts=[];sel=null;hammer=false;hint=null;shown=0;lastTouch=performance.now();$('lv').textContent='LEVEL '+(i+1);boosters();hud()}
function boosters(){const b=$('boosters');b.innerHTML='';
  const h=tool('hammer','Palu','orange'+(hammer?' sel':''),()=>{if(busy||over||!save.inv.hammer)return;hammer=!hammer;sel=null;boosters()},save.inv.hammer);
  b.append(h,tool('shuffle','Acak','blue',()=>{if(busy||over||!save.inv.shuffle)return;save.inv.shuffle--;persist();const from=G.grid.flat().map(t=>[t,t.x,t.y]);shuffle(G);from.forEach(([t,x,y])=>move(t,x,y,450));Sfx.zap();boosters()},save.inv.shuffle),
   tool('plus','+5 Langkah','green',()=>{if(busy||over||!save.inv.plus)return;save.inv.plus--;G.moves+=5;persist();Sfx.star(1);boosters();hud()},save.inv.plus),
   tool('pause','Jeda','',pause))}
function pause(){if(over)return;modal('Jeda','<p>Penjaga kuil menunggu.</p>',[toggle('sound','sound','Suara'),toggle('music','music','Musik')]);
  const row=document.createElement('div');row.className='tools';row.append(tool('map','Peta','red',map),tool('redo','Ulangi','orange',()=>start(cur)),tool('play','Lanjut','green',closeModal));$('card').append(row)}
function hud(){if(!G)return;const L=G.level;$('mv').textContent=G.moves;$('goals').innerHTML=goalHTML(L,G);
  let p;if(L.target)p=G.score/L.target;else if(L.collect){const e=Object.entries(L.collect);p=e.reduce((a,[c,n])=>a+Math.min(1,G.got[c]/n),0)/e.length}else p=1-G.jadeLeft/Math.max(1,jadeStart)
  $('fill').style.width=Math.min(100,p*100)+'%'}
let jadeStart=0;

/* ---------- efek ---------- */
function burst(x,y,c){const X=px(x),Y=px(y),col=c<0?['#fff3b0','#ffc21f','#ff7a1f']:COL[c],add=o=>parts.push(Object.assign({x:X,y:Y,vx:0,vy:0,l:1,rot:Math.random()*7,vr:(Math.random()-.5)*.5},o));
  for(let i=0;i<9;i++){const a=Math.random()*7,v=2+Math.random()*6;add({k:'shard',vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,c:col[i%3],r:S*(.07+Math.random()*.11)})}
  for(let i=0;i<9;i++){const a=Math.random()*7,v=3+Math.random()*7;add({k:'spark',vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:i%2?'#ffd36b':col[0],r:S*(.03+Math.random()*.05)})}
  for(let i=0;i<3;i++)add({k:'dust',vx:(Math.random()-.5)*2.5,vy:(Math.random()-.5)*2.5,r:S*(.22+Math.random()*.2)});add({k:'flash',c:col[0]});add({k:'ring',c:'#ffcf5a'})}
function effects(fx){for(const f of fx){if(f.k==='row'||f.k==='col'){parts.push({k:f.k,x:px(f.x),y:px(f.y),l:1,vx:0,vy:0,rot:0,vr:0});Sfx.zap()}
  else if(f.k==='boom'){parts.push({k:'wave',x:px(f.x),y:px(f.y),r:f.r*S,l:1,vx:0,vy:0,rot:0,vr:0});Sfx.boom()}
  else{f.to.forEach(([x,y])=>parts.push({k:'bolt',x:px(f.x),y:px(f.y),tx:px(x),ty:px(y),l:1,vx:0,vy:0,rot:0,vr:0}));Sfx.zap();Sfx.boom()}}}
const say=(s,x,y,z,l)=>texts.push({s,x,y,z,l:l||1});

/* ---------- giliran ---------- */
async function cascade(m,id){let chain=1,r;while((r=step(G,m,chain))){const now=performance.now();let cx=0,cy=0;
  effects(r.fx);r.cleared.forEach(t=>{t.die=now;burst(t.x,t.y,t.c);cx+=t.x;cy+=t.y});
  r.broke.forEach(([x,y])=>parts.push({k:'wave',x:px(x),y:px(y),r:S*.7,l:1,vx:0,vy:0,rot:0,vr:0}));
  if(r.cleared.length){say('+'+fmt(r.points),px(cx/r.cleared.length),px(cy/r.cleared.length),S*.46);
   const word=chain>=5?'DEWA MATAHARI!':chain===4?'LUAR BIASA!':chain===3?'HEBAT!':chain===2?'MANTAP!':r.fx.length?'DAHSYAT!':'';if(word)say(word,W/2,W/2,S*(word.length>10?.62:.85),1.3)}
  r.created.forEach(t=>{t.born=now});shake=Math.min(20,5+chain*3+r.cleared.length*.5);flash=Math.min(.4,.08+chain*.07);Sfx.match(chain);if(navigator.vibrate)navigator.vibrate(12+chain*10);
  hud();await wait(r.fx.length?420:250);if(id!==gameId)return false;
  fall(G).forEach(([t,from])=>move(t,t.x,from,260+(t.y-from)*55,true));await wait(560);if(id!==gameId)return false;chain++}
  return true}
async function settle(m){const id=gameId;busy=true;hint=null;if(!(await cascade(m,id)))return;
  if(goalMet(G))return win(id);if(G.moves<=0)return lose();
  if(!findMove(G)){say('ACAK ULANG',W/2,W/2,S*.7,1.3);const from=G.grid.flat().map(t=>[t,t.x,t.y]);shuffle(G);from.forEach(([t,x,y])=>move(t,x,y,450));await wait(700)}
  if(id===gameId){busy=false;lastTouch=performance.now()}}
async function trySwap(a,b){if(busy||over||!G)return;sel=null;const A=G.grid[a[1]][a[0]],B=G.grid[b[1]][b[0]],id=gameId;
  const m=startMove(G,a,b);
  if(!m){busy=true;move(A,b[0],b[1],150);move(B,a[0],a[1],150);A.a.back=B.a.back=true;Sfx.bad();await wait(320);if(id===gameId)busy=false;return}
  busy=true;move(A,a[0],a[1],160);move(B,b[0],b[1],160);Sfx.swap();hud();await wait(170);if(id===gameId)settle(m)}
async function win(id){over=true;const left=G.moves,total=G.level.moves,stars=left>=total*.3?3:left>=total*.12?2:1;
  say('MENANG!',W/2,W/2,S*1.2,1.6);G.score+=left*300;const n=cur+1,first=(save.stars[n]||0)<3&&stars===3;
  save.stars[n]=Math.max(save.stars[n]||0,stars);save.unlocked=Math.max(save.unlocked,Math.min(COUNT,n+1));
  let gift='';if(first){const k=['hammer','shuffle','plus'][n%3];save.inv[k]++;gift=`<p>Hadiah 3 bintang: +1 ${{hammer:'Palu',shuffle:'Acak',plus:'+5 Langkah'}[k]}</p>`}persist();Sfx.win();
  for(let i=0;i<5;i++){for(let j=0;j<4;j++)burst(Math.random()*7,Math.random()*7,(Math.random()*6)|0);shake=10;await wait(220);if(id!==gameId)return}
  await wait(500);if(id!==gameId)return;
  modal(n===COUNT?'Kuil Ditaklukkan!':'Level Selesai!',`<div class="stars">${[0,1,2].map(i=>i<stars?`<u style="animation-delay:${.3+i*.35}s">★</u>`:'<s>★</s>').join('')}</div>${warrior()}<div class="big-score">${fmt(G.score)}</div><p>Sisa ${left} langkah</p>${gift}`,
   [tool('map','Peta','blue',map),tool('redo','Ulangi','orange',()=>start(cur)),...(n<COUNT?[tool('next','Berikutnya','green',()=>{map();intro(cur+1)})]:[])]);
  for(let i=0;i<stars;i++)setTimeout(()=>id===gameId&&Sfx.star(i),400+i*350)}
function lose(){over=true;Sfx.lose();modal('Langkah Habis',`${warrior()}<p>Sedikit lagi! Coba sekali lagi.</p><div id="goals2">${goalHTML(G.level,G)}</div>`,
  [tool('map','Peta','blue',map),tool('redo','Ulangi','orange',()=>start(cur)),...(save.inv.plus?[tool('plus','+5 Langkah','green',()=>{save.inv.plus--;persist();G.moves+=5;over=false;busy=false;closeModal();boosters();hud()},save.inv.plus)]:[])],true)}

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
  if(t.s===4||t.c<0){g.rotate(n/900);g.drawImage(sun,-S/2,-S/2,S,S)}else{g.drawImage(sprites[t.c],-S/2,-S/2,S,S);
    if(t.s===1||t.s===2){if(t.s===2)g.rotate(Math.PI/2);g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,240,170,${.6+Math.sin(n/160)*.25})`;for(const o of[-.2,0,.2])g.fillRect(-S*.4,o*S-S*.035,S*.8,S*.07)}
    else if(t.s===3){g.globalCompositeOperation='lighter';g.strokeStyle='#ffe45c';g.lineWidth=S*.07;g.setLineDash([S*.14,S*.1]);g.lineDashOffset=n/30;g.beginPath();g.arc(0,0,S*(.4+Math.sin(n/140)*.04),0,7);g.stroke()}}
  g.restore()}
let last=0;
function frame(n){requestAnimationFrame(frame);const dt=Math.min(3,(n-last)/16.7||1);last=n;if(screen!=='game'||!G||!bg)return;
  g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,W);if(shake>.2){g.translate((Math.random()-.5)*shake*.5,(Math.random()-.5)*shake*.5);shake*=.87}
  g.drawImage(bg,0,0,W,W);g.save();g.beginPath();g.rect(F,F,N*S,N*S);g.clip();
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=G.jade[y][x];if(!v)continue;const X=F+x*S+2,Y=F+y*S+2,gr=g.createLinearGradient(X,Y,X+S,Y+S);gr.addColorStop(0,v>1?'#3fd6a8':'#9dffe0');gr.addColorStop(1,v>1?'#05543f':'#129a74');g.fillStyle=gr;g.globalAlpha=.9;g.beginPath();g.roundRect(X,Y,S-4,S-4,S*.16);g.fill();g.globalAlpha=1;g.strokeStyle='#eafff6';g.lineWidth=v>1?3:1.5;g.stroke()}
  if(!busy&&!over&&!hint&&n-lastTouch>5000)hint=findMove(G);
  for(const row of G.grid)for(const t of row)drawTile(t,n);g.restore();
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
  g.globalCompositeOperation='source-over';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  texts=texts.filter(t=>t.l>0);for(const t of texts){t.l-=.018*dt;t.y-=.5*dt;g.globalAlpha=Math.max(0,Math.min(1,t.l*1.5));g.font=t.z+'px T,serif';
   const w=g.measureText(t.s).width/2+6,x=Math.max(w,Math.min(W-w,t.x));g.lineWidth=t.z*.2;g.strokeStyle='#3d0f5c';g.strokeText(t.s,x,t.y);const tg=g.createLinearGradient(0,t.y-t.z/2,0,t.y+t.z/2);tg.addColorStop(0,'#fff9c0');tg.addColorStop(.5,'#ffc21f');tg.addColorStop(1,'#ff3d6d');g.fillStyle=tg;g.fillText(t.s,x,t.y)}
  g.globalAlpha=1;if(shown!==G.score){shown+=Math.ceil((G.score-shown)/8);$('sc').textContent=fmt(shown)}else $('sc').textContent=fmt(shown)}

/* ---------- mulai ---------- */
window.onBack=()=>{if($('modal').classList.contains('on')){if(over)map();else closeModal();return'ok'}if(screen==='game'){pause();return'ok'}if(screen==='map'){home();return'ok'}return'exit'};
document.addEventListener('visibilitychange',()=>document.hidden?Sfx.pause():Sfx.resume());
document.addEventListener('pointerdown',()=>Sfx.init(),{once:true});
document.querySelectorAll('.bg').forEach(b=>b.innerHTML=scenery());$('hero').innerHTML=warrior();
for(let i=0;i<22;i++)$('embers').insertAdjacentHTML('beforeend',`<i style="left:${Math.random()*100}%;animation-duration:${6+Math.random()*9}s;animation-delay:${-Math.random()*12}s"></i>`);
addEventListener('resize',()=>{if(screen==='game')resize()});
home();requestAnimationFrame(frame);
