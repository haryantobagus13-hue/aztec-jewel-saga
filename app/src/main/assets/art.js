// Gambar buatan sendiri: permata, ikon, prajurit penjaga, pemandangan kuil
const COL=[['#ff8a9a','#e8143c','#7c0019'],['#8fd3ff','#0a84ff','#053a86'],['#a6ff9e','#19b934','#075c16'],['#fff59a','#ffb800','#9a5600'],['#e6a8ff','#a22be8','#4b0a7a'],['#ffc08a','#ff6a00','#8a2c00']];
const GEMNAME=['Rubi','Safir','Giok','Emas','Kecubung','Ambar'];
function poly(shape){const P=[],ng=(n,off,rx,ry)=>{for(let i=0;i<n;i++){const a=off+i*2*Math.PI/n;P.push([Math.cos(a)*rx,Math.sin(a)*ry])}};
 if(shape==0)return[[-.62,-.88],[.62,-.88],[.98,-.34],[.62,.42],[0,1],[-.62,.42],[-.98,-.34]];
 if(shape==1){ng(12,Math.PI/12,1,1);return P}
 if(shape==2)return[[-.6,-.92],[.6,-.92],[.92,-.6],[.92,.6],[.6,.92],[-.6,.92],[-.92,.6],[-.92,-.6]];
 if(shape==3)return[[0,-1.02],[.36,-.62],[.9,-.62],[.74,-.06],[1,.42],[.48,.58],[0,1.02],[-.48,.58],[-1,.42],[-.74,-.06],[-.9,-.62],[-.36,-.62]];
 if(shape==4)return[[0,-1.06],[.56,-.52],[.98,0],[.56,.52],[0,1.06],[-.56,.52],[-.98,0],[-.56,-.52]];
 ng(6,-Math.PI/2,1.02,1.02);return P}
const trace=(c,P,r,k=1)=>{c.beginPath();P.forEach(([x,y])=>c.lineTo(x*r*k,y*r*k));c.closePath()};
const shade=(hex,f)=>{const n=parseInt(hex.slice(1),16),m=v=>Math.round(f<0?v*(1+f):v+(255-v)*f);return`rgb(${m(n>>16)},${m(n>>8&255)},${m(n&255)})`};
function glyph(c,i,r){c.beginPath();
 if(i==0){for(const[w,y]of[[.46,.22],[.32,.06],[.18,-.1],[.07,-.25]]){c.moveTo(-r*w,r*y);c.lineTo(r*w,r*y)}c.moveTo(-r*.46,r*.22);c.lineTo(-r*.32,r*.06);c.lineTo(-r*.18,-r*.1);c.lineTo(-r*.07,-r*.25);c.moveTo(r*.46,r*.22);c.lineTo(r*.32,r*.06);c.lineTo(r*.18,-r*.1);c.lineTo(r*.07,-r*.25)}
 else if(i==1){c.arc(0,0,r*.2,0,7);for(let k=0;k<8;k++){const a=k*Math.PI/4;c.moveTo(Math.cos(a)*r*.3,Math.sin(a)*r*.3);c.lineTo(Math.cos(a)*r*.48,Math.sin(a)*r*.48)}}
 else if(i==2){[[-.38,-.38],[.38,-.38],[.38,.38],[-.22,.38],[-.22,-.18],[.18,-.18],[.18,.16],[-.02,.16]].forEach(([x,y])=>c.lineTo(x*r,y*r))}
 else if(i==3){c.moveTo(-r*.45,0);c.quadraticCurveTo(0,-r*.45,r*.45,0);c.quadraticCurveTo(0,r*.45,-r*.45,0);c.moveTo(r*.14,0);c.arc(0,0,r*.14,0,7);c.moveTo(0,r*.28);c.lineTo(0,r*.48)}
 else if(i==4){for(const y of[-.22,.04,.3]){c.moveTo(-r*.36,r*y);c.lineTo(-r*.18,r*(y-.18));c.lineTo(0,r*y);c.lineTo(r*.18,r*(y-.18));c.lineTo(r*.36,r*y)}}
 else{c.rect(-r*.4,-r*.4,r*.8,r*.8);c.rect(-r*.16,-r*.16,r*.32,r*.32);c.moveTo(-r*.4,0);c.lineTo(-r*.16,0);c.moveTo(r*.16,0);c.lineTo(r*.4,0)}}
function gemSprite(i,S,D){const col=COL[i],o=document.createElement('canvas');o.width=o.height=Math.ceil(S*D);const c=o.getContext('2d');c.scale(D,D);c.translate(S/2,S*.47);const r=S*.4,P=poly(i),base=col[1];c.lineJoin='round';c.lineCap='round';
 const sh=c.createRadialGradient(0,r*1.02,0,0,r*1.02,r);sh.addColorStop(0,'#000c');sh.addColorStop(1,'#0000');c.save();c.translate(0,r*1.02);c.scale(1,.3);c.translate(0,-r*1.02);c.fillStyle=sh;c.fillRect(-r,0,r*2,r*2);c.restore();
 trace(c,P,r);c.shadowColor='#000d';c.shadowBlur=5*D;c.shadowOffsetX=2*D;c.shadowOffsetY=4*D;const au=c.createLinearGradient(-r,-r,r,r);au.addColorStop(0,'#e9c46a');au.addColorStop(.45,'#a87a24');au.addColorStop(1,'#4d320b');c.fillStyle=au;c.fill();c.shadowColor='transparent';
 for(let k=0;k<P.length;k++){const a=P[k],b=P[(k+1)%P.length],mx=a[0]+b[0],my=a[1]+b[1],len=Math.hypot(mx,my)||1,lit=(-mx*.6-my*.8)/len;
  c.beginPath();c.moveTo(a[0]*r*.86,a[1]*r*.86);c.lineTo(b[0]*r*.86,b[1]*r*.86);c.lineTo(b[0]*r*.57,b[1]*r*.57);c.lineTo(a[0]*r*.57,a[1]*r*.57);c.closePath();c.fillStyle=shade(base,lit>0?lit*.28-.08:lit*.5-.1);c.fill();c.strokeStyle='#0004';c.lineWidth=.8;c.stroke()}
 trace(c,P,r,.57);const t=c.createLinearGradient(-r*.5,-r*.6,r*.4,r*.6);t.addColorStop(0,shade(base,.1));t.addColorStop(1,shade(base,-.45));c.fillStyle=t;c.fill();c.strokeStyle='#0007';c.lineWidth=1.2;c.stroke();
 c.save();trace(c,P,r,.86);c.clip();for(let k=0;k<260;k++){c.fillStyle=Math.random()<.5?'#00000022':'#ffffff14';c.fillRect((Math.random()-.5)*r*2,(Math.random()-.5)*r*2,1.1,1.1)}c.restore();
 c.lineWidth=S*.038;c.save();c.translate(.8,1.1);glyph(c,i,r*.82);c.strokeStyle=shade(base,.38);c.stroke();c.restore();glyph(c,i,r*.82);c.strokeStyle='#1c0d02cc';c.stroke();
 trace(c,P,r);c.strokeStyle='#241404';c.lineWidth=S*.022;c.stroke();
 c.fillStyle='#ffffff55';c.beginPath();c.ellipse(-r*.4,-r*.55,r*.13,r*.055,-.65,0,7);c.fill();return o}
// Batu matahari (permata spesial terkuat)
function sunSprite(S,D){const o=document.createElement('canvas');o.width=o.height=Math.ceil(S*D);const c=o.getContext('2d');c.scale(D,D);c.translate(S/2,S/2);const r=S*.43;
 c.shadowColor='#000c';c.shadowBlur=5*D;c.shadowOffsetY=4*D;c.beginPath();for(let i=0;i<24;i++){const a=i*Math.PI/12,q=i%2?r*.8:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fillStyle='#ffb21f';c.fill();c.shadowColor='transparent';c.strokeStyle='#5a2b00';c.lineWidth=S*.025;c.stroke();
 const ring=(q,f)=>{c.beginPath();c.arc(0,0,r*q,0,7);c.fillStyle=f;c.fill();c.stroke()};ring(.72,'#d98a12');ring(.55,'#ffe27a');
 for(let i=0;i<8;i++){const a=i*Math.PI/4;c.fillStyle=COL[i%6][1];c.beginPath();c.arc(Math.cos(a)*r*.635,Math.sin(a)*r*.635,r*.075,0,7);c.fill()}
 c.fillStyle='#5a2b00';for(const x of[-.2,.2]){c.beginPath();c.ellipse(x*r,-r*.12,r*.1,r*.07,0,0,7);c.fill()}
 c.beginPath();c.roundRect(-r*.24,r*.1,r*.48,r*.2,r*.07);c.fill();c.fillStyle='#fff';for(let i=0;i<4;i++)c.fillRect(-r*.18+i*r*.1,r*.12,r*.06,r*.07);return o}
const ICON=(()=>{const s=(d,fill)=>`<svg viewBox="0 0 24 24" class="${fill?'f':''}">${d}</svg>`;return{
 play:s('<path d="M7 4l13 8-13 8z"/>',1),redo:s('<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 3v5h5"/>'),next:s('<path d="M4 5l8 7-8 7zM12 5l8 7-8 7z"/>',1),
 map:s('<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14"/>'),home:s('<path d="M3 11l9-8 9 8M6 10v10h12V10M10 20v-6h4v6"/>'),
 sound:s('<path d="M4 9v6h4l5 4V5L8 9zM16 9q2 3 0 6M19 6q4 6 0 12"/>'),music:s('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),
 pause:s('<path d="M8 5v14M16 5v14"/>'),close:s('<path d="M6 6l12 12M18 6L6 18"/>'),lock:s('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
 hammer:s('<path d="M13 5l6 6-3 3-6-6zM13 11l-9 9"/><path d="M10 8l3-5 8 8-5 3"/>'),shuffle:s('<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>'),plus:s('<path d="M12 5v14M5 12h14"/>')}})();
// Penjaga kuil: prajurit bertopi bulu
function warrior(){const feather=(a,len,c)=>`<g transform="rotate(${a} 100 95)"><path d="M100 95Q${86} ${95-len*.6} 100 ${95-len}Q114 ${95-len*.6} 100 95Z" fill="${c}" stroke="#042" stroke-width="1.5"/><path d="M100 92V${100-len}" stroke="#fff8" stroke-width="1.5"/></g>`;
 let f='';[-84,-63,-42,-21,0,21,42,63,84].forEach((a,i)=>f+=feather(a,92,['#0fb58f','#18a3d8','#0fb58f','#18a3d8','#0fb58f','#18a3d8','#0fb58f','#18a3d8','#0fb58f'][i]));
 [-72,-52,-31,-10,10,31,52,72].forEach(a=>f+=feather(a,70,'#f2413f'));[-42,-21,0,21,42].forEach(a=>f+=feather(a,52,'#ffc52e'));
 return `<svg viewBox="0 0 200 220" class="warrior">${f}
 <path d="M38 220q6-52 62-56 56 4 62 56z" fill="#a85a2a"/><path d="M50 182q50 40 100 0l10 14q-60 48-120 0z" fill="#e5b13a" stroke="#6b4200" stroke-width="2"/>
 <g fill="#14c3a2" stroke="#054" stroke-width="1.5"><circle cx="68" cy="199" r="6"/><circle cx="84" cy="207" r="6"/><circle cx="100" cy="210" r="8" fill="#e8143c"/><circle cx="116" cy="207" r="6"/><circle cx="132" cy="199" r="6"/></g>
 <path d="M64 100q0-30 36-30t36 30v30q-6 40-36 44-30-4-36-44z" fill="#c0763f" stroke="#5c2f12" stroke-width="2"/>
 <g fill="#14c3a2" stroke="#6b4200" stroke-width="4"><circle cx="58" cy="128" r="11"/><circle cx="142" cy="128" r="11"/></g>
 <path d="M58 98q42-22 84 0l-3 14q-39-16-78 0z" fill="#e5b13a" stroke="#6b4200" stroke-width="2"/><path d="M100 84l10 12-10 12-10-12z" fill="#e8143c" stroke="#fff3" />
 <g class="eyes"><ellipse cx="83" cy="121" rx="9" ry="6" fill="#fff"/><ellipse cx="117" cy="121" rx="9" ry="6" fill="#fff"/><circle cx="84" cy="121" r="4" fill="#2a1205"/><circle cx="116" cy="121" r="4" fill="#2a1205"/></g>
 <path d="M73 112q10-6 20 0M107 112q10-6 20 0" stroke="#3a1a08" stroke-width="3.5" fill="none"/><path d="M100 122l-6 20h12z" fill="#a9602f"/>
 <path d="M84 153q16 12 32 0" stroke="#5c1a10" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M68 134l14 4M68 142l14 3M132 134l-14 4M132 142l-14 3" stroke="#0fb58f" stroke-width="4" stroke-linecap="round"/></svg>`}
function scenery(){let steps='';for(let i=0;i<6;i++){const w=250-i*34,y=600-i*34;steps+=`<rect x="${195-w/2}" y="${y}" width="${w}" height="35" fill="${i%2?'#7a3f52':'#6a3349'}"/><rect x="${195-w/2}" y="${y}" width="${w}" height="6" fill="#ffb25a" opacity=".55"/>`}
 const leaf=(x,y,s,fl)=>`<g transform="translate(${x} ${y}) scale(${fl*s} ${s})"><g class="sway"><path d="M0 0Q30-90 120-100Q70-60 40 10Z" fill="#0f7a4e"/><path d="M0 10Q60-50 140-40Q80-10 30 40Z" fill="#14945c"/><path d="M0-10Q-5-110 60-150Q45-80 25 0Z" fill="#0a5f45"/></g></g>`;
 const torch=x=>`<g transform="translate(${x} 585)"><path d="M-7 0h14l-3 50h-8z" fill="#5a3418"/><path d="M-13-6h26l-5 10h-16z" fill="#e5b13a"/><g class="flame"><path d="M0-52Q18-24 9-8Q0 0-9-8Q-18-24 0-52Z" fill="#ff7a1f"/><path d="M0-34Q9-20 4-10Q0-5-4-10Q-9-20 0-34Z" fill="#ffe45c"/></g></g>`;
 return `<svg viewBox="0 0 390 800" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c0f55"/><stop offset=".35" stop-color="#7a1f8a"/><stop offset=".6" stop-color="#f0556a"/><stop offset=".78" stop-color="#ffb13c"/></linearGradient></defs>
 <rect width="390" height="800" fill="url(#sky)"/><g class="rays" fill="#ffe27a" opacity=".14">${Array.from({length:12},(_,i)=>`<path d="M195 400L170-60h50z" transform="rotate(${i*30} 195 400)"/>`).join('')}</g>
 <circle cx="195" cy="420" r="92" fill="#ffd45c"/><circle cx="195" cy="420" r="68" fill="none" stroke="#f08a1f" stroke-width="6" stroke-dasharray="14 9"/>
 <path fill="#4b1d5e" d="M-60 630L40 480h40l100 150zM240 630l90-140h30l90 140z"/>${steps}<path d="M173 635l14-205h16l14 205z" fill="#3a1830"/><path d="M165 396h60v34h-60zM156 388h78v10h-78z" fill="#5a2a44"/>
 <rect y="630" width="390" height="170" fill="#0b4a45"/><path d="M0 660q100-30 195 0t195 0v140H0z" fill="#08332f"/>${torch(55)}${torch(335)}${leaf(-15,760,1.1,1)}${leaf(405,770,1.1,-1)}</svg>`}
