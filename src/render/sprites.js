const PALETTES = {
  jade: { light:"#b9ffe0", main:"#18bd83", mid:"#087c60", dark:"#063d35", rim:"#e1fff2", glow:"rgba(45,255,181,.38)" },
  turquoise: { light:"#d1fbff", main:"#27c9ef", mid:"#087fae", dark:"#073b68", rim:"#e5ffff", glow:"rgba(57,220,255,.4)" },
  ruby: { light:"#ffd5dd", main:"#f13d65", mid:"#a81843", dark:"#500e31", rim:"#ffe9ee", glow:"rgba(255,67,111,.38)" },
  amber: { light:"#fff3b2", main:"#f4bd36", mid:"#b87913", dark:"#58330b", rim:"#fff9d8", glow:"rgba(255,196,58,.4)" },
  amethyst: { light:"#f0d7ff", main:"#a66aff", mid:"#6330b0", dark:"#29104f", rim:"#f7eaff", glow:"rgba(185,111,255,.4)" },
  sunstone: { light:"#ffe0bd", main:"#ff8a43", mid:"#bd431c", dark:"#571b16", rim:"#fff0dc", glow:"rgba(255,135,65,.4)" }
};

const SHAPES = {
  jade: [[-.72,-.88],[.55,-.88],[.88,-.55],[.88,.55],[.55,.88],[-.55,.88],[-.88,.55],[-.88,-.55]],
  turquoise: Array.from({length:12},(_,i)=>[Math.cos(i*Math.PI/6)*.9,Math.sin(i*Math.PI/6)*.9]),
  ruby: [[0,-1],[.9,-.3],[.66,.9],[-.66,.9],[-.9,-.3]],
  amber: Array.from({length:6},(_,i)=>[Math.cos((i-1)*Math.PI/3)*.96,Math.sin((i-1)*Math.PI/3)*.96]),
  amethyst: [[0,-1],[.96,0],[0,1],[-.96,0]],
  sunstone: Array.from({length:12},(_,i)=>{const a=i*Math.PI/6-Math.PI/2,r=i%2?.66:1;return[Math.cos(a)*r,Math.sin(a)*r]})
};

export class SpriteAtlas {
  constructor(gemTypes) { this.gemTypes = gemTypes; }

  drawGem(ctx, tile, x, y, size, scaleX=1, scaleY=1, isSelected=false, parity=0) {
    const type=tile.type, pal=PALETTES[type]||PALETTES.amber, s=size*.405;
    ctx.save(); ctx.translate(x+size*.5,y+size*.5); ctx.scale(scaleX,scaleY);
    // Carved obsidian socket with inset bevel and corner glints.
    const slot=size*.94;
    const stone=ctx.createLinearGradient(-slot/2,-slot/2,slot/2,slot/2);
    stone.addColorStop(0,parity?"#30352f":"#222a2a"); stone.addColorStop(.5,"#101719"); stone.addColorStop(1,"#080d12");
    ctx.fillStyle=stone; ctx.beginPath(); ctx.roundRect(-slot/2,-slot/2,slot,slot,size*.105); ctx.fill();
    ctx.strokeStyle="rgba(237,190,103,.32)"; ctx.lineWidth=Math.max(1,size*.018); ctx.stroke();
    ctx.strokeStyle="rgba(255,224,157,.10)"; ctx.lineWidth=Math.max(1,size*.008);
    ctx.beginPath(); ctx.roundRect(-slot*.43,-slot*.43,slot*.86,slot*.86,size*.075); ctx.stroke();
    // Gem cast shadow and colored aura.
    const shape=SHAPES[type]||SHAPES.amber;
    ctx.save(); ctx.shadowColor=pal.glow; ctx.shadowBlur=size*.2;
    ctx.fillStyle="rgba(0,0,0,.7)"; this._path(ctx,shape,s*1.04,2); ctx.fill(); ctx.restore();
    // Deep body, bevel rim and luminous edge.
    const body=ctx.createLinearGradient(-s,-s,s,s);
    body.addColorStop(0,pal.light); body.addColorStop(.24,pal.main); body.addColorStop(.68,pal.mid); body.addColorStop(1,pal.dark);
    ctx.fillStyle=body; this._path(ctx,shape,s,0); ctx.fill();
    ctx.strokeStyle=pal.rim; ctx.lineWidth=Math.max(1.6,size*.042); ctx.lineJoin="round"; ctx.stroke();
    // Faceted crown planes.
    ctx.save(); this._path(ctx,shape,s*.83,0); ctx.clip();
    const facet=ctx.createLinearGradient(-s,-s,s,s); facet.addColorStop(0,"rgba(255,255,255,.58)"); facet.addColorStop(.38,"rgba(255,255,255,.08)"); facet.addColorStop(1,"rgba(0,0,0,.34)");
    ctx.fillStyle=facet; ctx.fillRect(-s,-s,s*2,s*2);
    ctx.fillStyle="rgba(255,255,255,.20)"; ctx.beginPath(); ctx.moveTo(-s*.78,-s*.72); ctx.lineTo(0,-s*.9); ctx.lineTo(-s*.12,s*.08); ctx.closePath(); ctx.fill();
    ctx.fillStyle="rgba(0,0,0,.16)"; ctx.beginPath(); ctx.moveTo(s*.78,-s*.65); ctx.lineTo(s*.82,s*.7); ctx.lineTo(0,s*.88); ctx.lineTo(-s*.12,s*.08); ctx.closePath(); ctx.fill();
    ctx.strokeStyle="rgba(255,255,255,.32)"; ctx.lineWidth=Math.max(1,size*.012);
    ctx.beginPath(); ctx.moveTo(-s*.72,-s*.55); ctx.lineTo(0,-s*.78); ctx.lineTo(s*.68,-s*.55); ctx.stroke();
    ctx.restore();
    // Engraved inner bezel.
    ctx.save(); ctx.scale(.68,.68); this._path(ctx,shape,s*.9,0); ctx.strokeStyle="rgba(255,255,255,.48)"; ctx.lineWidth=Math.max(1,size*.018); ctx.stroke(); ctx.restore();
    this._drawGlyph(ctx,type,s*.48);
    // Crisp specular reflection.
    ctx.save(); ctx.globalAlpha=.78; ctx.fillStyle="#fff"; ctx.shadowColor="#fff"; ctx.shadowBlur=size*.08;
    ctx.beginPath(); ctx.ellipse(-s*.28,-s*.58,s*.23,s*.075,-.48,0,Math.PI*2); ctx.fill(); ctx.restore();
    if(tile.special) this._drawSpecial(ctx,tile.special,s);
    if(isSelected){ctx.strokeStyle="#fff1a8";ctx.lineWidth=3;ctx.shadowColor="#ffd15c";ctx.shadowBlur=18;ctx.beginPath();ctx.roundRect(-size*.46,-size*.46,size*.92,size*.92,size*.14);ctx.stroke();}
    ctx.restore();
  }

  _path(ctx,points,r,offsetY=0){
    ctx.beginPath(); points.forEach(([px,py],i)=>i?ctx.lineTo(px*r,py*r+offsetY):ctx.moveTo(px*r,py*r+offsetY));ctx.closePath();
  }
  _drawGlyph(ctx,type,r){
    ctx.save();ctx.strokeStyle="rgba(255,250,224,.96)";ctx.fillStyle="rgba(255,250,224,.96)";ctx.lineWidth=Math.max(1.5,r*.105);ctx.lineCap="round";ctx.lineJoin="round";
    if(type==="jade"){ctx.strokeRect(-r*.42,-r*.42,r*.84,r*.84);ctx.strokeRect(-r*.19,-r*.19,r*.38,r*.38);}
    else if(type==="turquoise"){ctx.beginPath();ctx.arc(0,0,r*.18,0,Math.PI*2);ctx.fill();for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.3,Math.sin(a)*r*.3);ctx.lineTo(Math.cos(a)*r*.72,Math.sin(a)*r*.72);ctx.stroke();}}
    else if(type==="ruby"){ctx.beginPath();ctx.moveTo(0,-r*.48);ctx.lineTo(r*.4,r*.28);ctx.lineTo(-r*.4,r*.28);ctx.closePath();ctx.stroke();}
    else if(type==="amber"){ctx.strokeRect(-r*.4,-r*.4,r*.8,r*.8);ctx.beginPath();ctx.arc(0,0,r*.12,0,Math.PI*2);ctx.fill();}
    else if(type==="amethyst"){for(let y of [-.3,0,.3]){ctx.beginPath();ctx.moveTo(-r*.48,r*y);ctx.lineTo(-r*.2,r*(y-.16));ctx.lineTo(r*.16,r*(y+.16));ctx.lineTo(r*.48,r*y);ctx.stroke();}}
    else {ctx.beginPath();ctx.ellipse(0,0,r*.44,r*.25,0,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(0,0,r*.12,0,Math.PI*2);ctx.fill();}
    ctx.restore();
  }
  _drawSpecial(ctx,special,r){
    ctx.save();ctx.strokeStyle="#fff8c8";ctx.lineWidth=Math.max(2,r*.13);ctx.shadowColor="#fff0a0";ctx.shadowBlur=8;
    if(special==="line_h"||special==="line_v"){ctx.beginPath();ctx.moveTo(special==="line_h"?-r:0,special==="line_v"?-r:0);ctx.lineTo(special==="line_h"?r:0,special==="line_v"?r:0);ctx.stroke();}
    else {ctx.beginPath();ctx.arc(0,0,r*.58,0,Math.PI*2);ctx.stroke();}
    ctx.restore();
  }
}
