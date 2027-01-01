const GEMS = {
 jade:{color:"#38d5a0",light:"#baffdf",dark:"#075d49",glow:"rgba(75,235,178,.18)",shape:"emerald"},
 turquoise:{color:"#39c7e8",light:"#c4f8ff",dark:"#075b83",glow:"rgba(87,220,255,.2)",shape:"round"},
 ruby:{color:"#ec5275",light:"#ffd0dc",dark:"#761b42",glow:"rgba(255,89,132,.18)",shape:"ruby"},
 amber:{color:"#e9b94d",light:"#fff0b0",dark:"#80501c",glow:"rgba(255,203,93,.17)",shape:"oct"},
 amethyst:{color:"#a77bea",light:"#ead7ff",dark:"#48266f",glow:"rgba(187,142,255,.2)",shape:"diamond"},
 sunstone:{color:"#ed8753",light:"#ffe0b9",dark:"#843b2b",glow:"rgba(255,157,104,.18)",shape:"star"}
};
const SHAPES={
 emerald:[[-.72,-1],[.72,-1],[1,-.64],[1,.64],[.72,1],[-.72,1],[-1,.64],[-1,-.64]],
 round:Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5;return[Math.cos(a),Math.sin(a)];}),
 ruby:[[0,-1],[.86,-.48],[.78,.55],[0,1],[-.78,.55],[-.86,-.48]],
 oct:Array.from({length:8},(_,i)=>{const a=-Math.PI/2+i*Math.PI/4;return[Math.cos(a),Math.sin(a)];}),
 diamond:[[0,-1],[.78,-.18],[.68,.7],[0,1],[-.68,.7],[-.78,-.18]],
 star:Array.from({length:12},(_,i)=>{const a=-Math.PI/2+i*Math.PI/6,r=i%2?.72:1;return[Math.cos(a)*r,Math.sin(a)*r];})
};
export class SpriteAtlas{
 constructor(){this.cache=new Map();this.maxCache=48;}
 drawGem(ctx,tile,x,y,size,scaleX=1,scaleY=1,isSelected=false,parity=0){
  if(!tile)return;
  const type=GEMS[tile.type]?tile.type:"amber",special=tile.special||"",key=type+":"+parity+":"+special;
  let sprite=this.cache.get(key);
  if(!sprite){sprite=this._makeGem(type,parity,special);if(this.cache.size>=this.maxCache)this.cache.delete(this.cache.keys().next().value);this.cache.set(key,sprite);}
  ctx.save();ctx.translate(x+size/2,y+size/2);ctx.scale(scaleX,scaleY);
  ctx.drawImage(sprite,-size/2,-size/2,size,size);
  if(isSelected){ctx.strokeStyle="rgba(255,239,184,.9)";ctx.lineWidth=Math.max(1.5,size*.025);ctx.shadowColor="rgba(255,205,104,.5)";ctx.shadowBlur=size*.12;ctx.beginPath();ctx.roundRect(-size*.46,-size*.46,size*.92,size*.92,size*.12);ctx.stroke();}
  ctx.restore();
 }
 _makeGem(type,parity,special){
  const canvas=typeof OffscreenCanvas!=="undefined"?new OffscreenCanvas(128,128):document.createElement("canvas");
  canvas.width=canvas.height=128;const c=canvas.getContext("2d"),m=GEMS[type],shape=SHAPES[m.shape];
  const pts=(scale)=>{c.beginPath();shape.forEach(([x,y],i)=>i?c.lineTo(64+x*scale,64+y*scale):c.moveTo(64+x*scale,64+y*scale));c.closePath();};
  // Carved dark socket is rendered once and reused for every frame.
  const socket=c.createLinearGradient(15,12,112,118);socket.addColorStop(0,parity?"#35443e":"#263632");socket.addColorStop(.5,"#111c1c");socket.addColorStop(1,"#070d11");
  c.fillStyle=socket;c.beginPath();c.roundRect(5,5,118,118,15);c.fill();
  c.strokeStyle="rgba(224,194,132,.22)";c.lineWidth=2;c.stroke();
  c.strokeStyle="rgba(0,0,0,.8)";c.lineWidth=4;c.beginPath();c.roundRect(10,10,108,108,12);c.stroke();
  // Soft contact shadow, no expensive blur on the live frame.
  c.save();c.translate(0,4);c.shadowColor=m.glow;c.shadowBlur=12;c.fillStyle="#020609";pts(43);c.fill();c.restore();
  // Main crystal body with a restrained luminous core.
  const body=c.createLinearGradient(25,20,104,111);body.addColorStop(0,m.light);body.addColorStop(.24,m.color);body.addColorStop(.68,m.dark);body.addColorStop(1,"#10131a");
  c.fillStyle=body;pts(43);c.fill();c.lineJoin="round";c.strokeStyle=m.light;c.globalAlpha=.78;c.lineWidth=2.2;c.stroke();c.globalAlpha=1;
  c.save();pts(40);c.clip();
  // Large, readable facets: broad planes instead of many tiny decorative strokes.
  const facets=[
   [[64,17],[103,43],[72,57],[44,39]],
   [[64,17],[44,39],[28,64],[64,72]],
   [[64,17],[103,43],[92,83],[64,72]],
   [[28,64],[64,72],[64,112],[37,91]],
   [[64,72],[92,83],[91,104],[64,112]],
   [[44,39],[72,57],[64,72],[28,64]],
   [[72,57],[103,43],[92,83],[64,72]]
  ];
  facets.forEach((p,i)=>{c.beginPath();p.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();const g=c.createLinearGradient(p[0][0],p[0][1],p[2][0],p[2][1]);g.addColorStop(0,i%2?"rgba(255,255,255,.36)":"rgba(255,255,255,.12)");g.addColorStop(1,i%2?"rgba(255,255,255,.015)":"rgba(0,0,0,.24)");c.fillStyle=g;c.fill();c.strokeStyle="rgba(255,255,255,.2)";c.lineWidth=1;c.stroke();});
  // Wide clean reflection ribbon.
  const shine=c.createLinearGradient(28,28,76,72);shine.addColorStop(0,"rgba(255,255,255,.72)");shine.addColorStop(.35,"rgba(255,255,255,.2)");shine.addColorStop(1,"rgba(255,255,255,0)");
  c.fillStyle=shine;c.beginPath();c.moveTo(30,34);c.lineTo(43,23);c.lineTo(73,42);c.lineTo(63,49);c.closePath();c.fill();
  c.restore();
  // Thin polished girdle and one restrained highlight; remove busy miniature glyphs.
  pts(40);c.strokeStyle="rgba(255,255,255,.68)";c.lineWidth=1.4;c.stroke();
  c.fillStyle="rgba(255,255,255,.88)";c.beginPath();c.arc(37,30,2.4,0,Math.PI*2);c.fill();
  if(special){c.strokeStyle="rgba(255,244,193,.92)";c.lineWidth=3;c.shadowColor=m.light;c.shadowBlur=8;c.beginPath();if(special==="line_h"||special==="line_v"){c.moveTo(special==="line_h"?20:64,special==="line_v"?20:64);c.lineTo(special==="line_h"?108:64,special==="line_v"?108:64);}else{c.arc(64,64,29,0,Math.PI*2);c.arc(64,64,37,0,Math.PI*2);}c.stroke();}
  return canvas;
 }
}
