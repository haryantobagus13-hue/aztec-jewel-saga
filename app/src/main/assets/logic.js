// Aturan permainan murni (tanpa tampilan), dipakai juga oleh tools/tune.js
const N=8;
function makeGame(level,rng=Math.random){
  const G={level,rng,score:0,moves:level.moves,got:[0,0,0,0,0,0],grid:[],jade:[],ice:[],grass:[],grassCut:false,grassWait:0};
  const o=level.obs||{},at=(k,x,y)=>o[k]&&shapeAt(o[k].shape,x,y)?o[k].layers||1:0;
  for(let y=0;y<N;y++){G.jade[y]=[];G.ice[y]=[];G.grass[y]=[];for(let x=0;x<N;x++){G.jade[y][x]=at('jade',x,y);G.ice[y][x]=at('ice',x,y);G.grass[y][x]=at('grass',x,y)?1:0}}
  const bricks=[];for(let y=0;y<N;y++){bricks[y]=[];for(let x=0;x<N;x++){bricks[y][x]=at('brick',x,y);if(bricks[y][x])G.ice[y][x]=G.grass[y][x]=G.jade[y][x]=0}}
  fill(G,bricks);return G}
function shapeAt(s,x,y){const a=Math.abs(x-3.5),b=Math.abs(y-3.5);
  return [a<2&&b<2, y>=6, a>2&&b>2, a+b<=3, a<1||b<1, x===y||x===7-y, y>=4&&(x+y)%2===0, Math.max(a,b)===2.5,
    b<1, x===0||x===7, a<1, y===7, y>=5, (x===1||x===6)&&(y===1||y===2||y===5||y===6), y===7&&x>1&&x<6, (x===2||x===5)&&(y===2||y===5), y===4&&x>0&&x<7, y>=6&&(x<2||x>5), a<2&&b<2&&(x+y)%2===0][s]?1:0}
const rand=(G,n)=>Math.floor(G.rng()*n);
const T=(c,x,y,s=0)=>({c,s,x,y});
const isBrick=t=>t.c===-2;
const isFixed=(G,t)=>t.c===-2||G.ice[t.y][t.x]>0;
const remain=(G,k)=>k==='brick'?G.grid.flat().filter(t=>isBrick(t)&&!t.dead).length:G[k].reduce((a,r)=>a+r.reduce((p,v)=>p+v,0),0);
function fill(G,bricks){let n=0;do{G.grid=[];for(let y=0;y<N;y++){G.grid[y]=[];for(let x=0;x<N;x++){if(bricks&&bricks[y][x]){G.grid[y][x]=Object.assign(T(-2,x,y),{b:bricks[y][x]});continue}
  let c;do c=rand(G,G.level.colors);while((x>1&&G.grid[y][x-1].c===c&&G.grid[y][x-2].c===c)||(y>1&&G.grid[y-1][x].c===c&&G.grid[y-2][x].c===c));G.grid[y][x]=T(c,x,y)}}
  if(++n>300){for(const r of G.ice)r.fill(0);n=0}}while(!findMove(G))}
function runs(G){const out=[];for(let d=0;d<2;d++)for(let i=0;i<N;i++){let r=[];for(let j=0;j<=N;j++){const t=j<N?(d?G.grid[j][i]:G.grid[i][j]):null;if(t&&r.length&&t.c>=0&&t.c===r[0].c)r.push(t);else{if(r.length>2)out.push({d,cells:r,c:r[0].c});r=t?[t]:[]}}}return out}
function swap(G,a,b){const A=G.grid[a[1]][a[0]],B=G.grid[b[1]][b[0]];G.grid[a[1]][a[0]]=B;G.grid[b[1]][b[0]]=A;B.x=a[0];B.y=a[1];A.x=b[0];A.y=b[1]}
function canSwap(G,a,b){const A=G.grid[a[1]][a[0]],B=G.grid[b[1]][b[0]];
  if(isFixed(G,A)||isFixed(G,B))return false;
  if(A.s===4||B.s===4||(A.s&&B.s))return true;swap(G,a,b);const ok=runs(G).length>0;swap(G,a,b);return ok}
function allMoves(G,first){const out=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(const [dx,dy] of [[1,0],[0,1]]){if(x+dx<N&&y+dy<N&&canSwap(G,[x,y],[x+dx,y+dy])){out.push([[x,y],[x+dx,y+dy]]);if(first)return out}}return out}
function findMove(G){return allMoves(G,true)[0]||null}
// Menukar dua permata. Hasil: null (tidak sah) atau {forced, pivot, fx}
function startMove(G,a,b){if(!canSwap(G,a,b))return null;swap(G,a,b);G.moves--;G.grassCut=false;
  const A=G.grid[b[1]][b[0]],B=G.grid[a[1]][a[0]],o={forced:[],pivot:[b,a],fx:[],swap:true};
  const all=f=>G.grid.flat().filter(f);
  if(A.s===4||B.s===4){const sun=A.s===4?A:B,other=sun===A?B:A;sun.s=0;sun.used=true;
    let list;if(other.s===4){other.s=0;list=all(()=>true)}else{list=all(t=>t.c===other.c);if(other.s){const k=other.s;list.forEach((t,i)=>t.s=t.s||(k===3?3:1+i%2))}}
    o.fx.push({k:'sun',x:sun.x,y:sun.y,to:list.map(t=>[t.x,t.y])});o.forced=[sun,...list]}
  else if(A.s&&B.s){const k=[A.s,B.s].sort().join(''),x=A.x,y=A.y;A.s=B.s=0;o.forced=[A,B];
    const add=(cx,cy)=>{if(cx>=0&&cy>=0&&cx<N&&cy<N)o.forced.push(G.grid[cy][cx])};
    if(k==='33'){for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)add(x+i,y+j);o.fx.push({k:'boom',x,y,r:2.5})}
    else{const w=k.includes('3')?1:0;for(let d=-w;d<=w;d++){for(let i=0;i<N;i++){add(i,y+d);add(x+d,i)}if(y+d>=0&&y+d<N)o.fx.push({k:'row',x,y:y+d});if(x+d>=0&&x+d<N)o.fx.push({k:'col',x:x+d,y})}}}
  return o}
// Satu gelombang ledakan. Hasil null bila papan sudah tenang.
function step(G,move,chain){
  const R=runs(G),clear=new Set(move&&move.forced||[]),fx=move&&move.fx||[],make=[];
  if(!R.length&&!clear.size)return null;
  const done=new Set(),iced=t=>G.ice[t.y][t.x]>0,free=cells=>cells.filter(t=>!iced(t));
  const pick=cells=>{for(const p of move&&move.pivot||[]){const t=G.grid[p[1]][p[0]];if(cells.includes(t))return t}return cells[cells.length>>1]};
  const special=(cells,s)=>{const f=free(cells);if(f.length)make.push([pick(f),s])};
  R.forEach(r=>r.cells.forEach(t=>clear.add(t)));
  R.filter(r=>r.cells.length>=5).forEach(r=>{special(r.cells,4);done.add(r)});
  R.forEach(h=>R.forEach(v=>{if(h.d===0&&v.d===1&&!done.has(h)&&!done.has(v)){const t=h.cells.find(c=>v.cells.includes(c));if(t){if(!iced(t))make.push([t,3]);done.add(h);done.add(v)}}}));
  R.filter(r=>r.cells.length===4&&!done.has(r)).forEach(r=>special(r.cells,r.d?2:1));
  // bata di sebelah permata yang cocok ikut retak
  R.forEach(r=>r.cells.forEach(t=>{for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=t.x+dx,y=t.y+dy;if(x>=0&&y>=0&&x<N&&y<N&&isBrick(G.grid[y][x]))clear.add(G.grid[y][x])}}));
  const queue=[...clear],add=(x,y)=>{if(x<0||y<0||x>=N||y>=N)return;const t=G.grid[y][x];if(!clear.has(t)){clear.add(t);queue.push(t)}};
  while(queue.length){const t=queue.shift();if(!t.s||iced(t))continue;const s=t.s;t.s=0;
    if(s===1){fx.push({k:'row',x:t.x,y:t.y});for(let i=0;i<N;i++)add(i,t.y)}
    else if(s===2){fx.push({k:'col',x:t.x,y:t.y});for(let i=0;i<N;i++)add(t.x,i)}
    else if(s===3){fx.push({k:'boom',x:t.x,y:t.y,r:1.5});for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)add(t.x+i,t.y+j)}
    else{const c=rand(G,G.level.colors),list=G.grid.flat().filter(u=>u.c===c);fx.push({k:'sun',x:t.x,y:t.y,to:list.map(u=>[u.x,u.y])});list.forEach(u=>add(u.x,u.y))}}
  const cleared=[],broke=[],cracked=[];
  for(const t of clear){
    if(isBrick(t)){t.b--;cracked.push([t.x,t.y,'brick']);if(t.b<=0){t.dead=true;cleared.push(t)}continue}
    if(iced(t)){G.ice[t.y][t.x]--;cracked.push([t.x,t.y,'ice']);continue}
    t.dead=true;cleared.push(t);if(t.c>=0)G.got[t.c]++;
    if(G.jade[t.y][t.x]>0){G.jade[t.y][t.x]--;broke.push([t.x,t.y])}
    if(G.grass[t.y][t.x]){G.grass[t.y][t.x]=0;G.grassCut=true;cracked.push([t.x,t.y,'grass'])}}
  const created=make.map(([t,s])=>{const n=T(s===4?-1:t.c,t.x,t.y,s);G.grid[t.y][t.x]=n;return n});
  const points=(cleared.length*20+created.length*120+(broke.length+cracked.length)*40)*chain;G.score+=points;
  if(move){move.forced=[];move.fx=[];move.pivot=[]}
  return{cleared,created,fx,broke,cracked,points}}
// Jatuhkan permata dan isi yang kosong. Bata dan permata beku tetap di tempat. Hasil: daftar [permata, baris asal]
function fall(G){const moved=[];for(let x=0;x<N;x++){const slots=[];for(let y=N-1;y>=0;y--){const t=G.grid[y][x];if(t.dead||!isFixed(G,t))slots.push(y)}
  const keep=slots.map(y=>G.grid[y][x]).filter(t=>!t.dead);let fresh=0;
  slots.forEach((y,i)=>{let t=keep[i];if(!t)t=T(rand(G,G.level.colors),x,-1-fresh++);if(t.y!==y){moved.push([t,t.y]);t.y=y}t.x=x;G.grid[y][x]=t})}return moved}
function shuffle(G){const list=G.grid.flat().filter(t=>!isFixed(G,t)),pos=list.map(t=>[t.x,t.y]);let n=0;
  do{for(let i=list.length-1;i>0;i--){const j=rand(G,i+1);[list[i],list[j]]=[list[j],list[i]]}list.forEach((t,i)=>{[t.x,t.y]=pos[i];G.grid[t.y][t.x]=t})}while((runs(G).length||!findMove(G))&&++n<200);
  if(n>=200){const b=G.grid.map(r=>r.map(t=>isBrick(t)?t.b:0));for(const r of G.ice)r.fill(0);fill(G,b)}}
// Rumput menjalar satu petak bila giliran ini tidak ada yang dipotong. Hasil: [x,y] atau null
function spread(G){if(G.grassCut){G.grassWait=0;return null}if(++G.grassWait<2)return null;G.grassWait=0;const out=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(G.grass[y][x]||isBrick(G.grid[y][x]))continue;
  if([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>G.grass[y+dy]&&G.grass[y+dy][x+dx]))out.push([x,y])}
  if(!out.length)return null;const p=out[rand(G,out.length)];G.grass[p[1]][p[0]]=1;return p}
function goalMet(G){const g=G.level;if(g.obs)return Object.keys(g.obs).every(k=>remain(G,k)<=0);if(g.collect)return Object.entries(g.collect).every(([c,n])=>G.got[c]>=n);return G.score>=g.target}
// Rancangan level 9 ke atas. Huruf: C kumpulkan, P poin, J giok, I es, B bata, G rumput; angka = pola, x2 = dua lapis
const PLAN=['I0','C','J3','B1','I8','P','G15+I0','C','J0','I13','B8','J1x2+J0','J0+G15','I0','C','B6','J3+I8','P','I13+J8','G11','B8x2','C','I0','J8','I0+J3','C','B1','J0+I8','I4','B6','C','J1x2+I15','B1','I8+G15','I8+J3','C','J8x2','B8+I13','J5+I8','I6+J0','B6+J0','G11+I15x2'];
const DIFF=['','Mudah','Sedang','Sulit','Sangat Sulit'];
const PATTERN=[1,2,1,2,3,1,2,3,2,4];
const KINDS={J:'jade',I:'ice',B:'brick',G:'grass'};
function levelDef(i,moves){const colors=i<12?5:6,L={id:i+1,colors,moves:moves||30,diff:i<3?1:PATTERN[i%10]};
  let code=i<8?['P','P','C','J0','C','P','J3','C'][i]:PLAN[i-8];
  if(code==='P')L.target=2500+Math.min(i,30)*180;
  else if(code==='C'){const n=12+Math.floor(Math.min(i,30)*.2),a=i%colors;const m=i>9?Math.round(n*.55):n;L.collect={[a]:m};if(i>9)L.collect[(a+2)%colors]=m}
  else{L.obs={};for(const part of code.split('+')){const m=part.match(/^([JIBG])(\d+)(x2)?$/);L.obs[KINDS[m[1]]]={shape:+m[2],layers:m[3]?2:1}}}
  return L}
if(typeof module!=='undefined')module.exports={N,makeGame,startMove,step,fall,shuffle,goalMet,findMove,allMoves,levelDef,remain,spread,DIFF};
