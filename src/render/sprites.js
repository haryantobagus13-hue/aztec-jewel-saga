const MATERIALS = {
  jade: { hi:"#e0fff0", light:"#83f2c4", body:"#16a978", mid:"#087451", deep:"#073b37", edge:"#d8ffe9", glow:"rgba(42,255,176,.48)" },
  turquoise: { hi:"#efffff", light:"#8ef0ff", body:"#18b8e3", mid:"#08749f", deep:"#073451", edge:"#e4ffff", glow:"rgba(51,218,255,.5)" },
  ruby: { hi:"#fff0f2", light:"#ff9bad", body:"#e52e59", mid:"#a91442", deep:"#4b102d", edge:"#ffe0e8", glow:"rgba(255,51,102,.48)" },
  amber: { hi:"#fffbe1", light:"#ffe18a", body:"#e7a928", mid:"#a96812", deep:"#4c2b0b", edge:"#fff2bd", glow:"rgba(255,194,59,.5)" },
  amethyst: { hi:"#fff2ff", light:"#d7a5ff", body:"#9552e8", mid:"#5525a0", deep:"#261044", edge:"#f1dcff", glow:"rgba(181,105,255,.5)" },
  sunstone: { hi:"#fff1dc", light:"#ffc08a", body:"#f47735", mid:"#a93420", deep:"#481819", edge:"#ffe7cb", glow:"rgba(255,124,58,.5)" }
};

const SHAPES = {
  jade:[[-.68,-1],[.68,-1],[1,-.66],[1,.66],[.68,1],[-.68,1],[-1,.66],[-1,-.66]],
  turquoise:Array.from({length:12},(_,i)=>{const a=-Math.PI/2+i*Math.PI/6;return[Math.cos(a),Math.sin(a)];}),
  ruby:[[0,-1],[.9,-.38],[.72,.72],[0,1],[-.72,.72],[-.9,-.38]],
  amber:Array.from({length:8},(_,i)=>{const a=-Math.PI/2+i*Math.PI/4;return[Math.cos(a)*(i%2?.84:1),Math.sin(a)*(i%2?.84:1)];}),
  amethyst:[[0,-1],[.82,-.22],[.72,.68],[0,1],[-.72,.68],[-.82,-.22]],
  sunstone:Array.from({length:16},(_,i)=>{const a=-Math.PI/2+i*Math.PI/8;const r=i%2?.73:1;return[Math.cos(a)*r,Math.sin(a)*r];})
};

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export class SpriteAtlas {
  constructor(gemTypes) { this.gemTypes=gemTypes; this.cache=new Map(); }

  drawGem(ctx,tile,x,y,size,scaleX=1,scaleY=1,isSelected=false,parity=0) {
    if(!tile) return;
    const type=MATERIALS[tile.type]?tile.type:"amber", m=MATERIALS[type], shape=SHAPES[type];
    const s=size*.365, cx=x+size*.5, cy=y+size*.5;
    ctx.save(); ctx.translate(cx,cy); ctx.scale(scaleX,scaleY);
    this._socket(ctx,size,parity);
    // Deep contact shadow and reflected colour beneath the crystal.
    ctx.save(); ctx.translate(0,size*.035); ctx.shadowColor=m.glow; ctx.shadowBlur=size*.2;
    ctx.fillStyle="#020609"; this._path(ctx,shape,s*1.08); ctx.fill(); ctx.restore();
    const body=ctx.createLinearGradient(-s,-s*.95,s,s);
    body.addColorStop(0,m.hi); body.addColorStop(.16,m.light); body.addColorStop(.43,m.body); body.addColorStop(.76,m.mid); body.addColorStop(1,m.deep);
    ctx.fillStyle=body; this._path(ctx,shape,s); ctx.fill();
    // Multi-step polished girdle, dark cut edge and narrow metallic rim.
    ctx.lineJoin="round"; ctx.strokeStyle=m.deep; ctx.lineWidth=Math.max(2,size*.052); ctx.stroke();
    this._path(ctx,shape,s*.94); ctx.strokeStyle=m.edge; ctx.lineWidth=Math.max(1,size*.018); ctx.stroke();
    ctx.save(); this._path(ctx,shape,s*.91); ctx.clip();
    const inner=ctx.createRadialGradient(-s*.34,-s*.48,s*.03,0,0,s*1.28);
    inner.addColorStop(0,"rgba(255,255,255,.58)"); inner.addColorStop(.28,"rgba(255,255,255,.12)"); inner.addColorStop(.7,"rgba(0,0,0,.02)"); inner.addColorStop(1,"rgba(0,0,0,.48)");
    ctx.fillStyle=inner; ctx.fillRect(-s*1.2,-s*1.2,s*2.4,s*2.4);
    // Individual triangular crown facets, alternating light-catching planes.
    for(let i=0;i<shape.length;i++){
      const a=shape[i], b=shape[(i+1)%shape.length], midX=(a[0]+b[0])*.5, midY=(a[1]+b[1])*.5;
      ctx.beginPath(); ctx.moveTo(0,-s*.12); ctx.lineTo(a[0]*s*.88,a[1]*s*.88); ctx.lineTo(b[0]*s*.88,b[1]*s*.88); ctx.closePath();
      const g=ctx.createLinearGradient(0,-s*.4,midX*s,midY*s);
      const light=(i%2===0);
      g.addColorStop(0,light?"rgba(255,255,255,.48)":"rgba(255,255,255,.12)");
      g.addColorStop(.55,light?"rgba(255,255,255,.08)":"rgba(0,0,0,.12)");
      g.addColorStop(1,"rgba(0,0,0,.32)");
      ctx.fillStyle=g; ctx.fill();
      ctx.strokeStyle="rgba(255,255,255,.17)"; ctx.lineWidth=Math.max(.65,size*.009); ctx.stroke();
    }
    // Crown table and pavilion facets.
    ctx.beginPath(); ctx.moveTo(-s*.34,-s*.42); ctx.lineTo(0,-s*.56); ctx.lineTo(s*.34,-s*.42); ctx.lineTo(s*.22,s*.16); ctx.lineTo(0,s*.28); ctx.lineTo(-s*.22,s*.16); ctx.closePath();
    const table=ctx.createLinearGradient(-s*.3,-s*.5,s*.3,s*.25);
    table.addColorStop(0,"rgba(255,255,255,.46)"); table.addColorStop(.45,"rgba(255,255,255,.12)"); table.addColorStop(1,"rgba(0,0,0,.2)");
    ctx.fillStyle=table; ctx.fill(); ctx.strokeStyle="rgba(255,255,255,.38)"; ctx.lineWidth=Math.max(.8,size*.012); ctx.stroke();
    // Fine internal striations and mineral inclusions.
    ctx.globalAlpha=.24; ctx.strokeStyle=m.hi; ctx.lineWidth=Math.max(.5,size*.006);
    for(let i=0;i<5;i++){const yy=(-.48+i*.2)*s;ctx.beginPath();ctx.moveTo(-s*.58,yy);ctx.lineTo(-s*.34,yy-s*.07);ctx.lineTo(-s*.12,yy+s*.025);ctx.stroke();}
    ctx.globalAlpha=.2; for(let i=0;i<7;i++){const px=((i*37%11)/11-.5)*s*1.3, py=((i*19%9)/9-.5)*s*1.3;ctx.fillStyle=i%2?"#fff":"#02070a";ctx.beginPath();ctx.arc(px,py,Math.max(.45,size*.008),0,Math.PI*2);ctx.fill();}
    ctx.restore();
    // Engraved sacred geometry, inset double-line and etched highlights.
    ctx.save(); ctx.scale(.69,.69); this._path(ctx,shape,s*.84);
    ctx.strokeStyle="rgba(3,17,20,.66)"; ctx.lineWidth=Math.max(2,size*.035); ctx.stroke();
    ctx.strokeStyle="rgba(255,248,219,.82)"; ctx.lineWidth=Math.max(1,size*.012); ctx.stroke();
    this._drawGlyph(ctx,type,s*.47);
    ctx.restore();
    // Long softbox reflection, pin glint and lower bounce light.
    ctx.save(); ctx.globalCompositeOperation="screen"; ctx.globalAlpha=.88;
    const shine=ctx.createLinearGradient(-s*.55,-s*.78,s*.15,-s*.15);
    shine.addColorStop(0,"rgba(255,255,255,.82)"); shine.addColorStop(.25,"rgba(255,255,255,.3)"); shine.addColorStop(1,"rgba(255,255,255,0)");
    ctx.fillStyle=shine; ctx.beginPath(); ctx.ellipse(-s*.27,-s*.52,s*.31,s*.075,-.55,0,Math.PI*2); ctx.fill();
    ctx.fillStyle="#fff"; ctx.shadowColor=m.hi; ctx.shadowBlur=size*.07; ctx.beginPath(); ctx.arc(-s*.48,-s*.61,Math.max(1,size*.018),0,Math.PI*2); ctx.fill();
    ctx.restore();
    if(tile.special) this._drawSpecial(ctx,tile.special,s);
    if(isSelected){ctx.strokeStyle="#fff4b5";ctx.lineWidth=Math.max(2,size*.035);ctx.shadowColor="#ffca55";ctx.shadowBlur=size*.3;ctx.beginPath();ctx.roundRect(-size*.47,-size*.47,size*.94,size*.94,size*.13);ctx.stroke();}
    ctx.restore();
  }

  _socket(ctx,size,parity){
    const q=size*.94, r=size*.105;
    const base=ctx.createLinearGradient(-q/2,-q/2,q/2,q/2);
    base.addColorStop(0,parity?"#455044":"#303b3a");base.addColorStop(.42,"#171f20");base.addColorStop(1,"#070c10");
    ctx.fillStyle=base;ctx.beginPath();ctx.roundRect(-q/2,-q/2,q,q,r);ctx.fill();
    ctx.strokeStyle="rgba(0,0,0,.9)";ctx.lineWidth=Math.max(2,size*.045);ctx.stroke();
    const bevel=ctx.createLinearGradient(-q/2,-q/2,q/2,q/2);
    bevel.addColorStop(0,"rgba(255,231,174,.48)");bevel.addColorStop(.32,"rgba(199,164,99,.16)");bevel.addColorStop(1,"rgba(0,0,0,.7)");
    ctx.strokeStyle=bevel;ctx.lineWidth=Math.max(1,size*.025);ctx.beginPath();ctx.roundRect(-q*.45,-q*.45,q*.9,q*.9,r*.72);ctx.stroke();
    ctx.strokeStyle="rgba(225,207,158,.13)";ctx.lineWidth=Math.max(.6,size*.008);ctx.beginPath();ctx.roundRect(-q*.38,-q*.38,q*.76,q*.76,r*.55);ctx.stroke();
    // Corner chisel marks.
    ctx.strokeStyle="rgba(231,199,126,.36)";ctx.lineWidth=Math.max(.7,size*.012);
    for(const sx of [-1,1])for(const sy of [-1,1]){ctx.beginPath();ctx.moveTo(sx*q*.34,sy*q*.44);ctx.lineTo(sx*q*.44,sy*q*.44);ctx.lineTo(sx*q*.44,sy*q*.34);ctx.stroke();}
  }

  _path(ctx,points,r){ctx.beginPath();points.forEach(([px,py],i)=>i?ctx.lineTo(px*r,py*r):ctx.moveTo(px*r,py*r));ctx.closePath();}
  _drawGlyph(ctx,type,r){
    ctx.save();ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle="rgba(255,247,213,.94)";ctx.fillStyle="rgba(255,247,213,.9)";ctx.lineWidth=Math.max(1.2,r*.075);
    if(type==="jade"){ctx.strokeRect(-r*.42,-r*.42,r*.84,r*.84);ctx.strokeRect(-r*.22,-r*.22,r*.44,r*.44);ctx.beginPath();ctx.moveTo(-r*.42,0);ctx.lineTo(-r*.22,0);ctx.moveTo(r*.22,0);ctx.lineTo(r*.42,0);ctx.stroke();}
    else if(type==="turquoise"){for(let i=0;i<8;i++){const a=i*Math.PI/4;ctx.beginPath();ctx.moveTo(Math.cos(a)*r*.18,Math.sin(a)*r*.18);ctx.lineTo(Math.cos(a)*r*.72,Math.sin(a)*r*.72);ctx.stroke();}ctx.beginPath();ctx.arc(0,0,r*.17,0,Math.PI*2);ctx.fill();}
    else if(type==="ruby"){ctx.beginPath();ctx.moveTo(0,-r*.55);ctx.lineTo(r*.43,r*.3);ctx.lineTo(0,r*.18);ctx.lineTo(-r*.43,r*.3);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.moveTo(0,-r*.3);ctx.lineTo(0,r*.55);ctx.stroke();}
    else if(type==="amber"){ctx.strokeRect(-r*.4,-r*.4,r*.8,r*.8);ctx.strokeRect(-r*.2,-r*.2,r*.4,r*.4);ctx.beginPath();ctx.moveTo(-r*.4,-r*.4);ctx.lineTo(r*.4,r*.4);ctx.moveTo(r*.4,-r*.4);ctx.lineTo(-r*.4,r*.4);ctx.stroke();}
    else if(type==="amethyst"){for(let y of [-.34,-.11,.12,.35]){ctx.beginPath();ctx.moveTo(-r*.48,r*y);ctx.lineTo(-r*.2,r*(y-.12));ctx.lineTo(r*.18,r*(y+.12));ctx.lineTo(r*.48,r*y);ctx.stroke();}}
    else {ctx.beginPath();ctx.moveTo(-r*.42,0);ctx.lineTo(0,-r*.4);ctx.lineTo(r*.42,0);ctx.lineTo(0,r*.4);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.arc(0,0,r*.13,0,Math.PI*2);ctx.fill();}
    ctx.restore();
  }
  _drawSpecial(ctx,special,r){
    ctx.save();ctx.strokeStyle="#fff8c8";ctx.lineWidth=Math.max(2,r*.11);ctx.shadowColor="#fff0a0";ctx.shadowBlur=r*.28;
    if(special==="line_h"||special==="line_v"){ctx.beginPath();ctx.moveTo(special==="line_h"?-r:0,special==="line_v"?-r:0);ctx.lineTo(special==="line_h"?r:0,special==="line_v"?r:0);ctx.stroke();}
    else{ctx.beginPath();ctx.arc(0,0,r*.61,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(0,0,r*.46,0,Math.PI*2);ctx.stroke();}
    ctx.restore();
  }
}
