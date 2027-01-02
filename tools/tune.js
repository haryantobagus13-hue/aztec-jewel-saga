// Menghitung jumlah langkah tiap level dari simulasi pemain tiruan.
// Jalankan: node tools/tune.js  (menulis app/src/main/assets/levels.js)
const path=require('path'),fs=require('fs');
const L=require(path.join(__dirname,'../app/src/main/assets/logic.js'));
let seed=7;const rng=()=>(seed=(seed*48271)%2147483647)/2147483647;
// Pemain tiruan: memilih langkah yang paling memajukan target (lihat 1 gelombang ke depan)
function clone(G){const cp=a=>a.map(r=>[...r]);return{...G,got:[...G.got],jade:cp(G.jade),ice:cp(G.ice),grass:cp(G.grass),grid:G.grid.map(r=>r.map(t=>({...t}))),rng:Math.random}}
const left=(G,g)=>Object.keys(g.obs||{}).reduce((a,k)=>a+L.remain(G,k),0);
function gain(G,mv){const H=clone(G),m=L.startMove(H,...mv);L.step(H,m,1);const g=H.level;let v=H.score/1000;
  if(g.obs){const weight=x=>left(x,g)+x.grid.flat().reduce((a,t)=>a+(t.c===-2&&!t.dead?t.b:0),0);v+=(weight(G)-weight(H))*3}
  if(g.collect)for(const[c,n]of Object.entries(g.collect))v+=(Math.min(n,H.got[c])-Math.min(n,G.got[c]))*2;return v}
const COUNT=50,RUNS=60,CAP=90,moves=[];
const WIN=[0,.9,.78,.62,.48];                 // peluang menang pemain tiruan per tingkat kesulitan
for(let i=0;i<COUNT;i++){const need=[],def=L.levelDef(i,999);
  for(let r=0;r<RUNS;r++){const G=L.makeGame(def,rng);let used=0;
    while(!L.goalMet(G)&&used<CAP){let all=L.allMoves(G);if(!all.length){L.shuffle(G);if(!L.allMoves(G).length)break;continue}
      let best=all[Math.floor(rng()*all.length)];
      if(rng()<.65){let bv=-1e9;for(const mv of all){const v=gain(G,mv)+rng()*.1;if(v>bv){bv=v;best=mv}}}
      const m=L.startMove(G,...best);used++;let c=1;while(L.step(G,m,c++))L.fall(G);if(!L.goalMet(G))L.spread(G)}
    need.push(L.goalMet(G)?used:CAP)}
  need.sort((a,b)=>a-b);
  const m=Math.max(12,need[Math.ceil(RUNS*WIN[def.diff])-1]);moves.push(m);
  console.log(i+1,m,def.diff,need[RUNS>>1],m>=CAP?'TERLALU BERAT':'')}
fs.writeFileSync(path.join(__dirname,'../app/src/main/assets/levels.js'),'// dibuat oleh tools/tune.js\nconst MOVES='+JSON.stringify(moves)+';\n');
