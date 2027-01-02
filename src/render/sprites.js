// Dark-cinematic gemstone atlas. Each stone has its own cut, optical response and facet layout.
const GEMS = {
  jade:{base:"#087b58",mid:"#20b987",light:"#a8f5d1",deep:"#064b40",dark:"#022a2b",glow:"rgba(36,221,155,.18)",cut:"emerald",facet:"step"},
  turquoise:{base:"#087c9b",mid:"#20c4d7",light:"#c5faff",deep:"#07516e",dark:"#032d45",glow:"rgba(37,205,235,.2)",cut:"round",facet:"radial"},
  ruby:{base:"#941b3e",mid:"#d92c58",light:"#ffc0d0",deep:"#5c102d",dark:"#310e24",glow:"rgba(235,42,91,.2)",cut:"cushion",facet:"crown"},
  amber:{base:"#a75b16",mid:"#e5a52c",light:"#ffedaa",deep:"#71360f",dark:"#3d2112",glow:"rgba(239,163,48,.19)",cut:"octagon",facet:"sun"},
  amethyst:{base:"#55249c",mid:"#9251dc",light:"#e7ccff",deep:"#35146d",dark:"#20113f",glow:"rgba(157,94,245,.2)",cut:"kite",facet:"chevron"},
  sunstone:{base:"#a83d22",mid:"#e87538",light:"#ffd0a0",deep:"#68271f",dark:"#3c1920",glow:"rgba(255,119,61,.2)",cut:"marquise",facet:"flame"}
};
const SHAPES={
 emerald:[[.26,-1],[.78,-.78],[1,-.4],[.82,.68],[.48,1],[-.48,1],[-.82,.68],[-1,-.4],[-.78,-.78],[-.26,-1]],
 round:Array.from({length:12},(_,i)=>{const a=-Math.PI/2+i*Math.PI/6;return[Math.cos(a),Math.sin(a)];}),
 cushion:[[0,-1],[.62,-.94],[.92,-.66],[1,0],[.78,.78],[.4,1],[-.4,1],[-.78,.78],[-1,0],[-.92,-.66],[-.62,-.94]],
 octagon:Array.from({length:8},(_,i)=>{const a=-Math.PI/2+i*Math.PI/4;return[Math.cos(a),Math.sin(a)];}),
 kite:[[0,-1],[.88,-.24],[.66,.62],[0,1],[-.66,.62],[-.88,-.24]],
 marquise:[[0,-1],[.62,-.56],[1,0],[.62,.56],[0,1],[-.62,.56],[-1,0],[-.62,-.56]]
};
function polygon(c,points){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();}
function facetSets(kind){
 if(kind==="step")return [[[80,15],[112,43],[80,67],[48,43]],[[48,43],[80,67],[80,128],[31,91]],[[112,43],[129,91],[80,128],[80,67]],[[48,43],[80,15],[80,67]],[[80,15],[112,43],[80,67]]];
 if(kind==="radial")return Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,b=-Math.PI/2+(i+1)*Math.PI/5;return [[80,80],[80+Math.cos(a)*64,80+Math.sin(a)*64],[80+Math.cos((a+b)/2)*42,80+Math.sin((a+b)/2)*42],[80+Math.cos(b)*64,80+Math.sin(b)*64]];});
 if(kind==="crown")return [[[80,12],[119,38],[80,58],[41,38]],[[41,38],[80,58],[80,126],[27,80]],[[119,38],[133,80],[80,126],[80,58]],[[41,38],[80,12],[80,58]],[[80,12],[119,38],[80,58]],[[27,80],[80,126],[45,111]]];
 if(kind==="sun")return [[[80,12],[115,45],[80,65],[45,45]],[[45,45],[80,65],[80,128],[28,80]],[[115,45],[132,80],[80,128],[80,65]],[[45,45],[80,12],[80,65]],[[80,12],[115,45],[80,65]],[[28,80],[80,128],[44,112]]];
 if(kind==="chevron")return [[[80,13],[123,48],[80,70],[37,48]],[[37,48],[80,70],[80,128],[49,98]],[[123,48],[111,100],[80,128],[80,70]],[[37,48],[80,13],[80,70]],[[80,13],[123,48],[80,70]]];
 return [[[80,12],[116,44],[80,62],[44,44]],[[44,44],[80,62],[80,128],[31,91]],[[116,44],[129,91],[80,128],[80,62]],[[44,44],[80,12],[80,62]],[[80,12],[116,44],[80,62]]];
}
export class SpriteAtlas{
 constructor(){this.cache=new Map();this.maxCache=36;}
 drawGem(ctx,tile,x,y,size,scaleX=1,scaleY=1,isSelected=false,parity=0){
  if(!tile)return;const type=GEMS[tile.type]?tile.type:"amber",special=tile.special||"",key=type+":"+special;
  let sprite=this.cache.get(key);if(!sprite){sprite=this._makeGem(type,special);if(this.cache.size>=this.maxCache)this.cache.delete(this.cache.keys().next().value);this.cache.set(key,sprite);}
  ctx.save();ctx.translate(x+size/2,y+size/2);ctx.scale(scaleX,scaleY);ctx.drawImage(sprite,-size*.49,-size*.49,size*.98,size*.98);
  if(isSelected){ctx.strokeStyle="rgba(255,239,194,.95)";ctx.lineWidth=Math.max(1.5,size*.025);ctx.shadowColor="rgba(255,195,92,.45)";ctx.shadowBlur=size*.08;ctx.beginPath();ctx.arc(0,0,size*.46,0,Math.PI*2);ctx.stroke();}ctx.restore();
 }
 _makeGem(type,special){
  const canvas=typeof OffscreenCanvas!=="undefined"?new OffscreenCanvas(160,160):document.createElement("canvas");canvas.width=canvas.height=160;
  const c=canvas.getContext("2d"),m=GEMS[type],shape=SHAPES[m.cut],outline=shape.map(([x,y])=>[80+x*64,80+y*64]);
  const path=(scale)=>polygon(c,shape.map(([x,y])=>[80+x*scale,80+y*scale]));
  // Deep contact shadow and restrained colored bloom.
  c.save();c.shadowColor=m.glow;c.shadowBlur=14;c.fillStyle=m.dark;path(62);c.fill();c.restore();
  // Thick girdle: the darker side wall creates visible physical depth.
  const girdle=c.createLinearGradient(25,25,135,140);girdle.addColorStop(0,m.light);girdle.addColorStop(.18,m.mid);girdle.addColorStop(.55,m.deep);girdle.addColorStop(1,m.dark);
  c.fillStyle=girdle;path(64);c.fill();
  c.save();path(59);c.clip();
  const face=c.createLinearGradient(34,20,126,145);face.addColorStop(0,m.light);face.addColorStop(.2,m.mid);face.addColorStop(.58,m.base);face.addColorStop(1,m.deep);
  c.fillStyle=face;path(59);c.fill();
  // Each mineral has a distinct cut pattern, not a shared decorative badge.
  const facets=facetSets(m.facet);
  facets.forEach((pts,i)=>{polygon(c,pts);const g=c.createLinearGradient(pts[0][0],pts[0][1],pts[2][0],pts[2][1]);
   const variants=[
    ["rgba(255,255,255,.56)","rgba(255,255,255,.08)"],
    ["rgba(255,255,255,.18)","rgba(0,0,0,.42)"],
    ["rgba(255,255,255,.32)","rgba(0,0,0,.32)"]
   ][i%3];g.addColorStop(0,variants[0]);g.addColorStop(1,variants[1]);c.fillStyle=g;c.fill();
  });
  // Dark pavilion at the bottom, plus a controlled internal caustic.
  const pavilion=c.createLinearGradient(48,76,112,139);pavilion.addColorStop(0,"rgba(0,0,0,.02)");pavilion.addColorStop(.55,"rgba(0,0,0,.2)");pavilion.addColorStop(1,"rgba(0,0,0,.62)");
  c.fillStyle=pavilion;polygon(c,[[48,82],[112,82],[80,139]]);c.fill();
  const caustic=c.createRadialGradient(72,58,2,79,76,58);caustic.addColorStop(0,"rgba(255,255,255,.38)");caustic.addColorStop(.35,"rgba(255,255,255,.12)");caustic.addColorStop(1,"rgba(255,255,255,0)");
  c.fillStyle=caustic;c.fillRect(16,16,128,128);
  // One broad softbox reflection and a narrow edge reflection.
  const reflection=c.createLinearGradient(29,27,88,91);reflection.addColorStop(0,"rgba(255,255,255,.78)");reflection.addColorStop(.24,"rgba(255,255,255,.28)");reflection.addColorStop(.7,"rgba(255,255,255,.035)");reflection.addColorStop(1,"rgba(255,255,255,0)");
  c.fillStyle=reflection;polygon(c,[[34,35],[49,23],[91,47],[75,61]]);c.fill();
  c.restore();
  // Polished crown edge and dark lower bevel.
  path(64);c.strokeStyle="rgba(255,239,210,.72)";c.lineWidth=2.4;c.stroke();
  path(56);c.strokeStyle="rgba(0,0,0,.52)";c.lineWidth=2;c.stroke();
  c.save();c.globalAlpha=.48;c.strokeStyle=m.light;c.lineWidth=1.25;polygon(c,outline.slice(0,Math.min(4,outline.length)));c.stroke();c.restore();
  // A single small specular glint, not a permanent star emblem.
  c.save();c.fillStyle="rgba(255,255,255,.9)";c.shadowColor=m.light;c.shadowBlur=6;c.beginPath();c.ellipse(48,34,8,2.4,-.62,0,Math.PI*2);c.fill();c.restore();
  if(special){c.save();c.strokeStyle="rgba(255,242,199,.88)";c.lineWidth=3;c.shadowColor=m.light;c.shadowBlur=7;if(special==="line_h"||special==="line_v"){c.beginPath();c.moveTo(special==="line_h"?19:80,special==="line_v"?19:80);c.lineTo(special==="line_h"?141:80,special==="line_v"?141:80);c.stroke();}else{c.beginPath();c.arc(80,80,39,0,Math.PI*2);c.stroke();}c.restore();}
  return canvas;
 }
}
