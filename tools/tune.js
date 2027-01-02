// Menghitung jumlah langkah tiap level dari simulasi pemain tiruan.
// Jalankan: node tools/tune.js  (menulis app/src/main/assets/levels.js)
const path=require('path'),fs=require('fs');
const L=require(path.join(__dirname,'../app/src/main/assets/logic.js'));
let seed=7;const rng=()=>(seed=(seed*48271)%2147483647)/2147483647;
// Pemain tiruan: memilih langkah yang paling memajukan target (lihat 1 gelombang ke depan)
function clone(G){return{...G,got:[...G.got],jade:G.jade.map(r=>[...r]),grid:G.grid.map(r=>r.map(t=>({...t}))),rng:Math.random}}
function gain(G,mv){const H=clone(G),m=L.startMove(H,...mv);L.step(H,m,1);const g=H.level;let v=H.score/1000;
  if(g.jade)v+=(G.jadeLeft-H.jadeLeft)*3;if(g.collect)for(const[c,n]of Object.entries(g.collect))v+=(Math.min(n,H.got[c])-Math.min(n,G.got[c]))*2;return v}
const COUNT=30,RUNS=80,moves=[];
for(let i=0;i<COUNT;i++){const need=[];
  for(let r=0;r<RUNS;r++){const G=L.makeGame(L.levelDef(i,999),rng);let used=0;
    while(!L.goalMet(G)&&used<120){let all=L.allMoves(G);if(!all.length){L.shuffle(G);continue}
      let best=all[Math.floor(rng()*all.length)];
      if(rng()<.6){let bv=-1;for(const mv of all){const v=gain(G,mv)+rng()*.1;if(v>bv){bv=v;best=mv}}}
      const m=L.startMove(G,...best);used++;let c=1;while(L.step(G,m,c++))L.fall(G)}
    need.push(used)}
  need.sort((a,b)=>a-b);
  const win=Math.max(.6,.98-i*.015);               // peluang menang pemain acak
  const m=Math.max(12,need[Math.floor(RUNS*win)-1]);moves.push(m);
  console.log('level',i+1,'langkah',m,'peluang menang bot',Math.round(win*100)+'%','median butuh',need[RUNS>>1])}
fs.writeFileSync(path.join(__dirname,'../app/src/main/assets/levels.js'),'// dibuat oleh tools/tune.js\nconst MOVES='+JSON.stringify(moves)+';\n');
