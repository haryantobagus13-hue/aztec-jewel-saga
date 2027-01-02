const GEMS = {
  jade:      { base:"#24c98c", bright:"#caffdf", mid:"#52e6b0", deep:"#087253", shadow:"#043d35", glow:"rgba(70,245,181,.22)", cut:"emerald" },
  turquoise: { base:"#20b9e7", bright:"#d5fbff", mid:"#63e4f7", deep:"#0876a5", shadow:"#063d70", glow:"rgba(66,215,255,.24)", cut:"round" },
  ruby:      { base:"#df315f", bright:"#ffe0e8", mid:"#fa6689", deep:"#941c43", shadow:"#4d1536", glow:"rgba(255,76,126,.23)", cut:"cushion" },
  amber:     { base:"#e7a92e", bright:"#fff5c5", mid:"#ffd46b", deep:"#a75d19", shadow:"#59331c", glow:"rgba(255,193,76,.22)", cut:"octagon" },
  amethyst:  { base:"#9154df", bright:"#f2e2ff", mid:"#c091ff", deep:"#5a299c", shadow:"#321d65", glow:"rgba(186,132,255,.24)", cut:"kite" },
  sunstone:  { base:"#e9783f", bright:"#fff0ce", mid:"#ffb16e", deep:"#a63f2b", shadow:"#57252b", glow:"rgba(255,147,87,.22)", cut:"marquise" }
};
const SHAPES = {
 emerald:[[.28,-1],[.78,-.78],[1,-.42],[.82,.72],[.48,1],[-.48,1],[-.82,.72],[-1,-.42],[-.78,-.78],[-.28,-1]],
 round:Array.from({length:12},(_,i)=>{const a=-Math.PI/2+i*Math.PI/6;return[Math.cos(a),Math.sin(a)];}),
 cushion:[[0,-1],[.66,-.92],[.94,-.62],[1,0],[.78,.78],[.42,1],[-.42,1],[-.78,.78],[-1,0],[-.94,-.62],[-.66,-.92]],
 octagon:Array.from({length:8},(_,i)=>{const a=-Math.PI/2+i*Math.PI/4;return[Math.cos(a),Math.sin(a)];}),
 kite:[[0,-1],[.86,-.25],[.68,.62],[0,1],[-.68,.62],[-.86,-.25]],
 marquise:[[0,-1],[.62,-.56],[1,0],[.62,.56],[0,1],[-.62,.56],[-1,0],[-.62,-.56]]
};
const FACETS = [
  [[64,12],[99,37],[68,54],[43,34]],
  [[64,12],[43,34],[23,64],[64,75]],
  [[64,12],[99,37],[105,67],[68,54]],
  [[23,64],[64,75],[64,116],[34,91]],
  [[64,75],[105,67],[94,96],[64,116]],
  [[43,34],[68,54],[64,75],[23,64]],
  [[68,54],[99,37],[105,67],[64,75]],
  [[43,34],[64,12],[64,75]]
];
export class SpriteAtlas {
  constructor(){this.cache=new Map();this.maxCache=36;}
  drawGem(ctx,tile,x,y,size,scaleX=1,scaleY=1,isSelected=false,parity=0){
    if(!tile)return;
    const type=GEMS[tile.type]?tile.type:"amber",special=tile.special||"",key=type+":"+special;
    let sprite=this.cache.get(key);
    if(!sprite){sprite=this._makeGem(type,special);if(this.cache.size>=this.maxCache)this.cache.delete(this.cache.keys().next().value);this.cache.set(key,sprite);}
    ctx.save();ctx.translate(x+size/2,y+size/2);ctx.scale(scaleX,scaleY);
    ctx.drawImage(sprite,-size*.49,-size*.49,size*.98,size*.98);
    if(isSelected){ctx.strokeStyle="rgba(255,244,205,.9)";ctx.lineWidth=Math.max(1.5,size*.025);ctx.shadowColor="rgba(255,211,116,.55)";ctx.shadowBlur=size*.1;ctx.beginPath();ctx.arc(0,0,size*.46,0,Math.PI*2);ctx.stroke();}
    ctx.restore();
  }
  _makeGem(type,special){
    const canvas=typeof OffscreenCanvas!=="undefined"?new OffscreenCanvas(160,160):document.createElement("canvas");
    canvas.width=canvas.height=160;
    const c=canvas.getContext("2d"),m=GEMS[type],shape=SHAPES[m.cut];
    const path=(scale,offset=0)=>{c.beginPath();shape.forEach(([x,y],i)=>i?c.lineTo(80+x*scale,80+y*scale):c.moveTo(80+x*scale,80+y*scale));c.closePath();};
    // A single cached bloom and contact shadow, never a per-frame blur.
    c.save();c.shadowColor=m.glow;c.shadowBlur=17;c.fillStyle=m.shadow;path(62);c.fill();c.restore();
    const body=c.createLinearGradient(34,20,126,145);
    body.addColorStop(0,m.bright);body.addColorStop(.22,m.mid);body.addColorStop(.58,m.base);body.addColorStop(.86,m.deep);body.addColorStop(1,m.shadow);
    c.fillStyle=body;path(63);c.fill();
    c.save();path(61);c.clip();
    // Broad optical planes with alternating light transmission and depth.
    const facets=FACETS.map((points,i)=>points.map(([x,y])=>[80+(x-64)*.94,80+(y-64)*.94]));
    facets.forEach((p,i)=>{
      c.beginPath();p.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
      const g=c.createLinearGradient(p[0][0],p[0][1],p[2][0],p[2][1]);
      if(i%3===0){g.addColorStop(0,"rgba(255,255,255,.62)");g.addColorStop(.55,"rgba(255,255,255,.18)");g.addColorStop(1,"rgba(255,255,255,.025)");}
      else if(i%3===1){g.addColorStop(0,"rgba(255,255,255,.2)");g.addColorStop(1,"rgba(0,12,32,.26)");}
      else{g.addColorStop(0,"rgba(255,255,255,.34)");g.addColorStop(1,"rgba(0,0,0,.2)");}
      c.fillStyle=g;c.fill();
    });
    // Main table: luminous, translucent center with a clear cut edge.
    const table=c.createRadialGradient(67,56,3,80,77,58);
    table.addColorStop(0,"rgba(255,255,255,.76)");table.addColorStop(.28,"rgba(255,255,255,.3)");table.addColorStop(1,"rgba(255,255,255,0)");
    c.fillStyle=table;c.beginPath();c.ellipse(76,70,35,42,-.22,0,Math.PI*2);c.fill();
    // Wide reflection strip; one strong studio reflection rather than many tiny marks.
    const shine=c.createLinearGradient(31,27,91,86);
    shine.addColorStop(0,"rgba(255,255,255,.88)");shine.addColorStop(.28,"rgba(255,255,255,.42)");shine.addColorStop(.68,"rgba(255,255,255,.08)");shine.addColorStop(1,"rgba(255,255,255,0)");
    c.fillStyle=shine;c.beginPath();c.moveTo(30,38);c.lineTo(48,20);c.lineTo(94,48);c.lineTo(77,61);c.closePath();c.fill();
    c.restore();
    // Precision-cut girdle and polished lower edge.
    path(63);c.strokeStyle="rgba(255,255,255,.8)";c.lineWidth=2.1;c.stroke();
    path(57);c.strokeStyle="rgba(15,25,42,.38)";c.lineWidth=1.3;c.stroke();
    // Small star glint is deliberately limited to two points.
    c.save();c.globalAlpha=.9;c.fillStyle="#fff";c.shadowColor=m.bright;c.shadowBlur=8;
    c.beginPath();c.moveTo(43,24);c.lineTo(46,34);c.lineTo(56,37);c.lineTo(46,40);c.lineTo(43,50);c.lineTo(40,40);c.lineTo(30,37);c.lineTo(40,34);c.closePath();c.fill();c.restore();
    if(special){
      c.save();c.strokeStyle="rgba(255,249,218,.9)";c.lineWidth=4;c.shadowColor=m.bright;c.shadowBlur=9;
      if(special==="line_h"||special==="line_v"){c.beginPath();c.moveTo(special==="line_h"?18:80,special==="line_v"?18:80);c.lineTo(special==="line_h"?142:80,special==="line_v"?142:80);c.stroke();}
      else{c.beginPath();c.arc(80,80,39,0,Math.PI*2);c.stroke();}
      c.restore();
    }
    return canvas;
  }
}
