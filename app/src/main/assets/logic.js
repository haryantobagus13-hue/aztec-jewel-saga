// Aturan permainan murni (tanpa tampilan), dipakai juga oleh tools/tune.js
const N=8;
function makeGame(level,rng=Math.random){
  const G={level,rng,score:0,moves:level.moves,got:[0,0,0,0,0,0],grid:[],jade:[],jadeLeft:0};
  for(let y=0;y<N;y++){G.jade[y]=[];for(let x=0;x<N;x++){const v=level.jade?jadeAt(level.jade.shape,x,y)*level.jade.layers:0;G.jade[y][x]=v;G.jadeLeft+=v}}
  fill(G);return G}
function jadeAt(s,x,y){const a=Math.abs(x-3.5),b=Math.abs(y-3.5);
  return [a<2&&b<2, y>=6, a>2&&b>2, a+b<=3, a<1||b<1, x===y||x===7-y, y>=4&&(x+y)%2===0, Math.max(a,b)===2.5][s]?1:0}
const rand=(G,n)=>Math.floor(G.rng()*n);
const T=(c,x,y,s=0)=>({c,s,x,y});
function fill(G){do{G.grid=[];for(let y=0;y<N;y++){G.grid[y]=[];for(let x=0;x<N;x++){let c;do c=rand(G,G.level.colors);while((x>1&&G.grid[y][x-1].c===c&&G.grid[y][x-2].c===c)||(y>1&&G.grid[y-1][x].c===c&&G.grid[y-2][x].c===c));G.grid[y][x]=T(c,x,y)}}}while(!findMove(G))}
function runs(G){const out=[];for(let d=0;d<2;d++)for(let i=0;i<N;i++){let r=[];for(let j=0;j<=N;j++){const t=j<N?(d?G.grid[j][i]:G.grid[i][j]):null;if(t&&r.length&&t.c>=0&&t.c===r[0].c)r.push(t);else{if(r.length>2)out.push({d,cells:r,c:r[0].c});r=t?[t]:[]}}}return out}
function swap(G,a,b){const A=G.grid[a[1]][a[0]],B=G.grid[b[1]][b[0]];G.grid[a[1]][a[0]]=B;G.grid[b[1]][b[0]]=A;B.x=a[0];B.y=a[1];A.x=b[0];A.y=b[1]}
function canSwap(G,a,b){const A=G.grid[a[1]][a[0]],B=G.grid[b[1]][b[0]];
  if(A.s===4||B.s===4||(A.s&&B.s))return true;swap(G,a,b);const ok=runs(G).length>0;swap(G,a,b);return ok}
function allMoves(G,first){const out=[];for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(const [dx,dy] of [[1,0],[0,1]]){if(x+dx<N&&y+dy<N&&canSwap(G,[x,y],[x+dx,y+dy])){out.push([[x,y],[x+dx,y+dy]]);if(first)return out}}return out}
function findMove(G){return allMoves(G,true)[0]||null}
// Menukar dua permata. Hasil: null (tidak sah) atau {forced, pivot, fx}
function startMove(G,a,b){if(!canSwap(G,a,b))return null;swap(G,a,b);G.moves--;
  const A=G.grid[b[1]][b[0]],B=G.grid[a[1]][a[0]],o={forced:[],pivot:[b,a],fx:[]};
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
  const done=new Set();
  const pick=cells=>{for(const p of move&&move.pivot||[]){const t=G.grid[p[1]][p[0]];if(cells.includes(t))return t}return cells[cells.length>>1]};
  R.forEach(r=>r.cells.forEach(t=>clear.add(t)));
  R.filter(r=>r.cells.length>=5).forEach(r=>{make.push([pick(r.cells),4]);done.add(r)});
  R.forEach(h=>R.forEach(v=>{if(h.d===0&&v.d===1&&!done.has(h)&&!done.has(v)){const t=h.cells.find(c=>v.cells.includes(c));if(t){make.push([t,3]);done.add(h);done.add(v)}}}));
  R.filter(r=>r.cells.length===4&&!done.has(r)).forEach(r=>make.push([pick(r.cells),r.d?2:1]));
  const queue=[...clear],add=(x,y)=>{if(x<0||y<0||x>=N||y>=N)return;const t=G.grid[y][x];if(!clear.has(t)){clear.add(t);queue.push(t)}};
  while(queue.length){const t=queue.shift();if(!t.s)continue;const s=t.s;t.s=0;
    if(s===1){fx.push({k:'row',x:t.x,y:t.y});for(let i=0;i<N;i++)add(i,t.y)}
    else if(s===2){fx.push({k:'col',x:t.x,y:t.y});for(let i=0;i<N;i++)add(t.x,i)}
    else if(s===3){fx.push({k:'boom',x:t.x,y:t.y,r:1.5});for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)add(t.x+i,t.y+j)}
    else{const c=rand(G,G.level.colors),list=G.grid.flat().filter(u=>u.c===c);fx.push({k:'sun',x:t.x,y:t.y,to:list.map(u=>[u.x,u.y])});list.forEach(u=>add(u.x,u.y))}}
  const cleared=[...clear],broke=[];
  cleared.forEach(t=>{t.dead=true;if(t.c>=0)G.got[t.c]++;if(G.jade[t.y][t.x]>0){G.jade[t.y][t.x]--;G.jadeLeft--;broke.push([t.x,t.y])}});
  const created=make.map(([t,s])=>{const n=T(s===4?-1:t.c,t.x,t.y,s);G.grid[t.y][t.x]=n;return n});
  const points=(cleared.length*20+created.length*120+broke.length*40)*chain;G.score+=points;
  if(move){move.forced=[];move.fx=[];move.pivot=[]}
  return{cleared,created,fx,broke,points}}
// Jatuhkan permata dan isi yang kosong. Hasil: daftar [permata, baris asal]
function fall(G){const moved=[];for(let x=0;x<N;x++){const keep=[];for(let y=N-1;y>=0;y--)if(!G.grid[y][x].dead)keep.push(G.grid[y][x]);const miss=N-keep.length;
  for(let y=N-1,i=0;y>=0;y--,i++){let t=keep[i];if(!t)t=T(rand(G,G.level.colors),x,y-miss);if(t.y!==y){moved.push([t,t.y]);t.y=y}t.x=x;G.grid[y][x]=t}}return moved}
function shuffle(G){const list=G.grid.flat();let n=0;do{for(let i=list.length-1;i>0;i--){const j=rand(G,i+1);[list[i],list[j]]=[list[j],list[i]]}list.forEach((t,i)=>{t.x=i%N;t.y=i/N|0;G.grid[t.y][t.x]=t})}while((runs(G).length||!findMove(G))&&++n<200);if(n>=200)fill(G)}
function goalMet(G){const g=G.level;if(g.jade)return G.jadeLeft<=0;if(g.collect)return Object.entries(g.collect).every(([c,n])=>G.got[c]>=n);return G.score>=g.target}
function levelDef(i,moves){const colors=i<12?5:6,kind=i<2?0:[1,2,0][(i-2)%3],L={id:i+1,colors,moves:moves||30};
  if(kind===0)L.target=2500+i*180;
  else if(kind===1){const n=12+Math.floor(i*.5),a=i%colors;L.collect={[a]:n};if(i>9)L.collect[(a+2)%colors]=n}
  else L.jade={shape:[0,3,1,4,7,0,5,3,4,7][Math.floor(i/3)%10],layers:i>=23&&i%2?2:1};
  return L}
if(typeof module!=='undefined')module.exports={N,makeGame,startMove,step,fall,shuffle,goalMet,findMove,allMoves,levelDef};
