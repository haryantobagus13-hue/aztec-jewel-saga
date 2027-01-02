// Procedural crystal renderer: faceted mineral geometry, directional studio light and deep pavilion.
const MINERALS={
 jade:{cut:"emerald",h:"#b8f4d7",m:"#178e69",b:"#07513f",d:"#022b29",edge:"#80c9aa",light:"rgba(190,255,229,.82)"},
 turquoise:{cut:"brilliant",h:"#c8f7ff",m:"#169eb7",b:"#07536c",d:"#032b42",edge:"#69d4e2",light:"rgba(197,249,255,.88)"},
 ruby:{cut:"cushion",h:"#ffd0d9",m:"#bd294e",b:"#68152f",d:"#300d22",edge:"#e78ca0",light:"rgba(255,219,226,.82)"},
 amber:{cut:"octagon",h:"#fff0b5",m:"#d18b25",b:"#77400f",d:"#351b0b",edge:"#d9b16b",light:"rgba(255,244,198,.85)"},
 amethyst:{cut:"kite",h:"#ead7ff",m:"#7542b9",b:"#3d1b76",d:"#1b0d36",edge:"#b99ae0",light:"rgba(246,224,255,.84)"},
 sunstone:{cut:"marquise",h:"#ffdfbd",m:"#d65d32",b:"#702b22",d:"#32151b",edge:"#e4a17e",light:"rgba(255,226,203,.84)"}
};
const CUTS={
 emerald:[[.25,-1],[.76,-.76],[1,-.35],[.9,.48],[.62,.83],[.36,1],[-.36,1],[-.62,.83],[-.9,.48],[-1,-.35],[-.76,-.76],[-.25,-1]],
 brilliant:[[0,-1],[.52,-.86],[.9,-.52],[1,0],[.9,.52],[.52,.86],[0,1],[-.52,.86],[-.9,.52],[-1,0],[-.9,-.52],[-.52,-.86]],
 cushion:[[0,-1],[.52,-.96],[.85,-.82],[.98,-.5],[1,0],[.88,.65],[.62,.9],[0,1],[-.62,.9],[-.88,.65],[-1,0],[-.98,-.5],[-.85,-.82],[-.52,-.96]],
 octagon:[[ -.38,-1],[.38,-1],[1,-.38],[1,.38],[.38,1],[-.38,1],[-1,.38],[-1,-.38]],
 kite:[[0,-1],[.72,-.22],[.86,.42],[.42,.84],[0,1],[-.42,.84],[-.86,.42],[-.72,-.22]],
 marquise:[[0,-1],[.48,-.68],[.82,-.3],[1,0],[.82,.3],[.48,.68],[0,1],[-.48,.68],[-.82,.3],[-1,0],[-.82,-.3],[-.48,-.68]]
};
function poly(ctx,pts){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();}
function rgba(hex,a){const n=parseInt(hex.slice(1),16);return `rgba(${n>>16},${(n>>8)&255},${n&255},${a})`;}
function facetColor(ctx,pts,light,shade,bright){
 const minX=Math.min(...pts.map(p=>p[0])),maxX=Math.max(...pts.map(p=>p[0]));
 const minY=Math.min(...pts.map(p=>p[1])),maxY=Math.max(...pts.map(p=>p[1]));
 const g=ctx.createLinearGradient(minX,minY,maxX,maxY);
 g.addColorStop(0,bright?rgba(light,.9):rgba(light,.16));
 g.addColorStop(.42,rgba(light,bright?.34:.06));
 g.addColorStop(1,rgba(shade,bright?.12:.62));return g;
}
export class SpriteAtlas{
 constructor(){this.cache=new Map();this.maxCache=42;}
 drawGem(ctx,tile,x,y,size,scaleX=1,scaleY=1,isSelected=false,parity=0){
  if(!tile)return;const type=MINERALS[tile.type]?tile.type:"amber",special=tile.special||"",key=type+":"+special;
  let sprite=this.cache.get(key);if(!sprite){sprite=this._makeGem(type,special);if(this.cache.size>=this.maxCache)this.cache.delete(this.cache.keys().next().value);this.cache.set(key,sprite);}
  ctx.save();ctx.translate(x+size/2,y+size/2);ctx.scale(scaleX,scaleY);ctx.drawImage(sprite,-size*.49,-size*.49,size*.98,size*.98);
  if(isSelected){ctx.strokeStyle="rgba(255,231,177,.92)";ctx.lineWidth=Math.max(1.4,size*.022);ctx.shadowColor="rgba(235,183,91,.3)";ctx.shadowBlur=size*.045;ctx.beginPath();ctx.arc(0,0,size*.455,0,Math.PI*2);ctx.stroke();}ctx.restore();
 }
 _makeGem(type,special){
  const canvas=typeof OffscreenCanvas!=="undefined"?new OffscreenCanvas(256,256):document.createElement("canvas");canvas.width=canvas.height=256;
  const c=canvas.getContext("2d"),m=MINERALS[type],outline=CUTS[m.cut].map(([x,y])=>[128+x*99,122+y*99]);
  const center=[128,121],inner=outline.map(([x,y])=>[center[0]+(x-center[0])*.69,center[1]+(y-center[1])*.69]);
  // A grounded contact shadow, separated from the mineral silhouette.
  c.save();c.filter="blur(9px)";c.fillStyle="rgba(0,0,0,.72)";c.beginPath();c.ellipse(132,225,67,13,0,0,Math.PI*2);c.fill();c.restore();
  // Lower pavilion and girdle give the stone a real thickness.
  const lower=c.createLinearGradient(55,90,205,215);lower.addColorStop(0,m.edge);lower.addColorStop(.18,m.m);lower.addColorStop(.58,m.b);lower.addColorStop(1,m.d);
  poly(c,outline);c.fillStyle=lower;c.fill();
  // Dark pavilion visible through the crown.
  const pavilion=c.createLinearGradient(128,112,128,220);pavilion.addColorStop(0,rgba(m.d,.08));pavilion.addColorStop(.45,rgba(m.d,.38));pavilion.addColorStop(1,rgba(m.d,.98));
  poly(c,outline);c.fillStyle=pavilion;c.fill();
  // Crown facets are individually shaded against one upper-left softbox.
  for(let i=0;i<outline.length;i++){
   const prev=outline[(i+outline.length-1)%outline.length],next=outline[(i+1)%outline.length],a=outline[i],b=outline[(i+1)%outline.length];
   const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2],inMid=[(inner[i][0]+inner[(i+1)%inner.length][0])/2,(inner[i][1]+inner[(i+1)%inner.length][1])/2];
   const tri=[a,mid,inMid,inner[i]];
   const facing=(mid[0]-128)*-.52+(mid[1]-122)*-.85;
   poly(c,tri);c.fillStyle=facetColor(c,tri,m.h,m.d,facing>12);c.fill();
   c.strokeStyle="rgba(8,8,12,.23)";c.lineWidth=1.15;c.stroke();
   // alternating triangular kite facet
   const kite=[center,inner[i],inMid,inner[(i+1)%inner.length]];
   poly(c,kite);c.fillStyle=facetColor(c,kite,m.h,m.d,facing>35);c.fill();
   c.strokeStyle="rgba(5,8,13,.22)";c.lineWidth=1;c.stroke();
  }
  // Broad table facet and restrained colored internal reflection.
  const table=c.createRadialGradient(98,79,3,128,122,104);table.addColorStop(0,rgba(m.h,.52));table.addColorStop(.26,rgba(m.m,.24));table.addColorStop(.7,rgba(m.b,.18));table.addColorStop(1,rgba(m.d,.36));
  poly(c,inner);c.fillStyle=table;c.fill();
  // Cut-specific table shape, no generic badge or central icon.
  const tablePts=inner.map(([x,y])=>[128+(x-128)*.43,122+(y-122)*.43]);
  poly(c,tablePts);const tg=c.createLinearGradient(55,45,205,200);tg.addColorStop(0,rgba(m.h,.55));tg.addColorStop(.34,rgba(m.m,.14));tg.addColorStop(1,rgba(m.d,.42));c.fillStyle=tg;c.fill();
  // Physical edge: narrow bright upper-left bevel, darker lower-right bevel.
  poly(c,outline);c.strokeStyle=rgba(m.h,.78);c.lineWidth=3.2;c.stroke();
  poly(c,outline);c.strokeStyle="rgba(0,0,0,.55)";c.lineWidth=1.8;c.stroke();
  c.save();c.beginPath();poly(c,outline);c.clip();
  const soft=c.createLinearGradient(30,30,176,160);soft.addColorStop(0,"rgba(255,255,255,.62)");soft.addColorStop(.16,"rgba(255,255,255,.2)");soft.addColorStop(.42,"rgba(255,255,255,.025)");soft.addColorStop(1,"rgba(255,255,255,0)");
  c.fillStyle=soft;poly(c,[[43,43],[75,31],[142,71],[113,94]]);c.fill();
  const caustic=c.createRadialGradient(112,91,2,118,111,72);caustic.addColorStop(0,rgba(m.h,.27));caustic.addColorStop(.38,rgba(m.m,.12));caustic.addColorStop(1,rgba(m.m,0));c.fillStyle=caustic;c.fillRect(24,20,208,204);
  c.restore();
  // One sharp studio highlight, small enough to avoid a toy-like sparkle.
  c.save();c.fillStyle="rgba(255,255,255,.94)";c.shadowColor=m.light;c.shadowBlur=8;c.beginPath();c.ellipse(65,48,11,3,-.7,0,Math.PI*2);c.fill();c.restore();
  if(special){c.save();c.strokeStyle="rgba(255,226,164,.9)";c.lineWidth=4;c.shadowColor=m.light;c.shadowBlur=8;c.beginPath();if(special==="line_h"||special==="line_v"){c.moveTo(special==="line_h"?25:128,special==="line_v"?25:128);c.lineTo(special==="line_h"?231:128,special==="line_v"?231:128);}else c.arc(128,122,58,0,Math.PI*2);c.stroke();c.restore();}
  return canvas;
 }
}
