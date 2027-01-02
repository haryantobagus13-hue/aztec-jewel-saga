import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";
import { RoomEnvironment } from "https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/environments/RoomEnvironment.js";

const TYPES=[
 {name:"Emerald",color:0x16b98a,cut:"emerald",rough:.12},
 {name:"Sapphire",color:0x16a8d8,cut:"round",rough:.1},
 {name:"Ruby",color:0xd51e50,cut:"cushion",rough:.13},
 {name:"Citrine",color:0xe4a32d,cut:"octagon",rough:.16},
 {name:"Amethyst",color:0x8746d6,cut:"kite",rough:.12},
 {name:"Sunstone",color:0xe66c38,cut:"marquise",rough:.18}
];
const N=8, scene=new THREE.Scene();
scene.background=new THREE.Color(0x05090d);
const camera=new THREE.PerspectiveCamera(34,1,.1,100);
camera.position.set(0,8.7,13.4);camera.lookAt(0,0,0);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
document.querySelector("#scene").appendChild(renderer.domElement);
const pmrem=new THREE.PMREMGenerator(renderer);
scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;
pmrem.dispose();
scene.add(new THREE.HemisphereLight(0x9ab8d0,0x100b08,1.25));
const key=new THREE.DirectionalLight(0xffe2b2,3.4);key.position.set(-5,9,6);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-7;key.shadow.camera.right=7;key.shadow.camera.top=7;key.shadow.camera.bottom=-7;scene.add(key);
const rim=new THREE.DirectionalLight(0x5aa9ff,2.1);rim.position.set(5,5,-6);scene.add(rim);
const fill=new THREE.PointLight(0x2c9c91,18,12);fill.position.set(-3,2,3);scene.add(fill);
const floorMat=new THREE.MeshStandardMaterial({color:0x101a20,roughness:.48,metalness:.32});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(30,30),floorMat);floor.rotation.x=-Math.PI/2;floor.position.y=-.72;floor.receiveShadow=true;scene.add(floor);
const board=new THREE.Group();scene.add(board);
const base=new THREE.Mesh(new THREE.BoxGeometry(8.9,.62,8.9),new THREE.MeshStandardMaterial({color:0x171d20,metalness:.72,roughness:.3}));base.position.y=-.27;base.receiveShadow=true;base.castShadow=true;board.add(base);
const trim=new THREE.Mesh(new THREE.BoxGeometry(8.75,.13,8.75),new THREE.MeshStandardMaterial({color:0x99713a,metalness:.82,roughness:.24}));trim.position.y=.08;board.add(trim);
const inset=new THREE.Mesh(new THREE.BoxGeometry(8.52,.18,8.52),new THREE.MeshStandardMaterial({color:0x080d10,metalness:.38,roughness:.35}));inset.position.y=.16;board.add(inset);
const tileGeo=new THREE.BoxGeometry(.99,.12,.99);
const tileMat=new THREE.MeshStandardMaterial({color:0x202b30,metalness:.28,roughness:.52});
const tileMeshes=[];
for(let r=0;r<N;r++)for(let c=0;c<N;c++){const tile=new THREE.Mesh(tileGeo,tileMat);tile.position.set(c-(N-1)/2,.29,r-(N-1)/2);tile.receiveShadow=true;board.add(tile);tileMeshes.push(tile);}
function gemGeometry(cut){
 const sides=cut==="round"?10:cut==="octagon"?8:cut==="kite"?6:cut==="marquise"?8:cut==="emerald"?8:10;
 const profile=cut==="kite"?[.22,.52,.88,1]:cut==="marquise"?[.36,.68,.92,1]:[.42,.72,.94,1];
 const verts=[],idx=[];
 const rings=[{y:.43,r:profile[0]},{y:.34,r:profile[1]},{y:.04,r:profile[2]},{y:-.16,r:profile[3]},{y:-.43,r:.08}];
 for(let j=0;j<rings.length;j++){const ring=rings[j];for(let i=0;i<sides;i++){let a=(i/sides)*Math.PI*2+Math.PI/sides;let shape=1;if(cut==="marquise")shape=1+.12*Math.cos(a*2);if(cut==="kite")shape=1-.14*Math.cos(a);verts.push(Math.cos(a)*ring.r*shape,ring.y,Math.sin(a)*ring.r*shape);}}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<sides;i++){const a=j*sides+i,b=j*sides+(i+1)%sides,c=(j+1)*sides+i,d=(j+1)*sides+(i+1)%sides;idx.push(a,c,b,b,c,d);}
 const top=verts.length/3;verts.push(0,.47,0);for(let i=0;i<sides;i++)idx.push(top,i,(i+1)%sides);
 const bottom=verts.length/3;verts.push(0,-.46,0);const off=(rings.length-1)*sides;for(let i=0;i<sides;i++)idx.push(bottom,off+(i+1)%sides,off+i);
 const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
const geometries=TYPES.map(t=>gemGeometry(t.cut));
const materials=TYPES.map(t=>new THREE.MeshPhysicalMaterial({color:t.color,metalness:.04,roughness:t.rough,transmission:.72,thickness:.8,ior:2.05,clearcoat:1,clearcoatRoughness:.06,reflectivity:1,envMapIntensity:1.7,side:THREE.DoubleSide}));
const boardState=Array.from({length:N},()=>Array.from({length:N},()=>Math.floor(Math.random()*TYPES.length)));
function findMatches(){const found=new Set();for(let r=0;r<N;r++)for(let c=0;c<N;c++){const t=boardState[r][c];if(c<N-2&&t===boardState[r][c+1]&&t===boardState[r][c+2]){let k=c;while(k<N&&boardState[r][k]===t)found.add(r*N+k++);}if(r<N-2&&t===boardState[r+1][c]&&t===boardState[r+2][c]){let k=r;while(k<N&&boardState[k][c]===t)found.add(k++*N+c);}}return found;}
function seedNoMatches(){for(let r=0;r<N;r++)for(let c=0;c<N;c++){let choices=[0,1,2,3,4,5].filter(t=>!(c>1&&boardState[r][c-1]===t&&boardState[r][c-2]===t)&&!(r>1&&boardState[r-1][c]===t&&boardState[r-2][c]===t));boardState[r][c]=choices[Math.floor(Math.random()*choices.length)];}}
seedNoMatches();
const gems=[],gemGroup=new THREE.Group();board.add(gemGroup);
for(let r=0;r<N;r++)for(let c=0;c<N;c++){const mesh=new THREE.Mesh(geometries[0],materials[0]);mesh.castShadow=true;mesh.receiveShadow=true;mesh.position.set(c-3.5,.57,r-3.5);mesh.scale.set(.78,.86,.78);gemGroup.add(mesh);gems.push(mesh);}
function syncGems(){for(let r=0;r<N;r++)for(let c=0;c<N;c++){const mesh=gems[r*N+c],type=boardState[r][c];mesh.geometry=geometries[type];mesh.material=materials[type];mesh.userData={r,c};}}
syncGems();
let score=0,moves=18,selected=null,locked=false;
const scoreEl=document.querySelector("#score"),movesEl=document.querySelector("#moves"),targetEl=document.querySelector("#target"),statusEl=document.querySelector("#status");
function updateHud(){scoreEl.textContent=score.toLocaleString("id-ID");movesEl.textContent=moves;document.querySelector("#progress").style.width=Math.min(100,score/2500*100)+"%";targetEl.textContent="2.500";}
function selectGem(mesh){if(locked||!mesh)return;const pos=mesh.userData;if(!selected){selected=pos;mesh.scale.set(.9,1,.9);return;}const a=selected,b=pos;gems[a.r*N+a.c].scale.set(.78,.86,.78);selected=null;if(Math.abs(a.r-b.r)+Math.abs(a.c-b.c)!==1)return;[boardState[a.r][a.c],boardState[b.r][b.c]]=[boardState[b.r][b.c],boardState[a.r][a.c]];syncGems();let matches=findMatches();if(!matches.size){[boardState[a.r][a.c],boardState[b.r][b.c]]=[boardState[b.r][b.c],boardState[a.r][a.c]];syncGems();return;}moves--;resolve(matches);}
function resolve(matches){locked=true;let chain=0;const step=()=>{if(!matches.size){locked=false;updateHud();return;}chain++;score+=matches.size*100*chain;for(const id of matches){const m=gems[id];m.visible=false;}setTimeout(()=>{for(const id of matches){const r=Math.floor(id/N),c=id%N;boardState[r][c]=-1;gems[id].visible=true;}for(let c=0;c<N;c++){let vals=[];for(let r=N-1;r>=0;r--)if(boardState[r][c]>=0)vals.push(boardState[r][c]);while(vals.length<N)vals.push(Math.floor(Math.random()*6));for(let r=N-1;r>=0;r--)boardState[r][c]=vals[N-1-r];}syncGems();matches=findMatches();updateHud();setTimeout(step,170);},170);};step();}
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
renderer.domElement.addEventListener("pointerdown",e=>{const rect=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-((e.clientY-rect.top)/rect.height)*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(gems);if(hits.length)selectGem(hits[0].object);});
document.querySelector("#restart").onclick=()=>{score=0;moves=18;selected=null;locked=false;seedNoMatches();gems.forEach(g=>g.visible=true);syncGems();updateHud();statusEl.textContent="Permainan baru dimulai";};
document.querySelector("#shuffle").onclick=()=>{if(locked)return;seedNoMatches();syncGems();statusEl.textContent="Permata diacak";};
document.querySelector("#hint").onclick=()=>{statusEl.textContent="Pilih dua permata yang bersebelahan untuk menukar posisi.";};
function resize(){const w=document.querySelector("#scene").clientWidth,h=document.querySelector("#scene").clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(document.querySelector("#scene"));resize();updateHud();
let last=0;function animate(t){requestAnimationFrame(animate);const dt=Math.min((t-last)/1000,.04);last=t;board.rotation.y=Math.sin(t*.00016)*.012;renderer.render(scene,camera);}requestAnimationFrame(animate);
