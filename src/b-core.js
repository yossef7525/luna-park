import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ================= language ================= */
// index.html is Hebrew, en/index.html is English (their <html lang> says which); ?lang=he|en overrides either.
// Every piece of text the player sees is written as _t('עברית','English'). Switching language reloads the page.
const LANG=document.documentElement.lang==='en'?'en':'he',EN=LANG==='en';
const _t=(he,en)=>EN?en:he;
const money=v=>EN?'$'+fmt(v):fmt(v)+' ₪';   // a sum of money, written the way each language does

/* ================= constants & helpers ================= */
const $=id=>document.getElementById(id);
const N=72, T=4, HALF=N*T/2, GI=N/2, MONTH=80;   // the world; the park you start with is the 40×40 tiles by the gate (see g-land.js)
const DIRV=[[0,1],[1,0],[0,-1],[-1,0]];
const tc=i=>-HALF+T/2+i*T;
const toTile=v=>Math.floor((v+HALF)/T);
const inB=(i,j)=>i>=0&&j>=0&&i<N&&j<N;
const ti=(i,j)=>j*N+i;
const rnd=(a,b)=>a+Math.random()*(b-a);
const rint=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[(Math.random()*a.length)|0];
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const fmt=n=>Math.round(n).toLocaleString(EN?'en-US':'he-IL');
const hash=k=>{const x=Math.sin(k*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const css=c=>'#'+c.toString(16).padStart(6,'0');
const TY={GRASS:0,PATH:1,RIDE:2,STALL:3,GATE:4,SCEN:5,PARK:6,TRACK:7,WATER:8,DECK:9,QUEUE:10};
const MONTHS=EN?['April','May','June','July','August','September','October','November','December','January','February','March']:['ניסן','אייר','סיוון','תמוז','אב','אלול','תשרי','חשוון','כסלו','טבת','שבט','אדר'];
const PARK_K=ti(GI,N-1);

const G={pv:new Uint8Array(N*N),type:new Uint8Array(N*N),own:new Int32Array(N*N).fill(-1),add:new Uint8Array(N*N),scen:new Uint8Array(N*N),rot:new Uint8Array(N*N),litter:new Float32Array(N*N),bin:new Float32Array(N*N),wet:new Uint8Array(N*N),h:new Uint8Array(N*N),vom:new Uint8Array(N*N),brk:new Uint8Array(N*N)};
const BEAUTY=new Float32Array(N*N);
const TRK=Array.from({length:N*N},()=>[]);
const OBJ=new Map(); let NID=1;
const mkFin=()=>({rides:0,food:0,entry:0,wages:0,upkeep:0,build:0,stock:0,interest:0,ads:0});
const S={mode:'load',money:20000,sandbox:false,speed:1,time:0,month:0,year:1,monthT:0,rating:500,entry:0,parkOpen:true,name:_t('מלך הלונה פארק','Luna Park King'),
  fin:mkFin(),last:null,won:false,lost:false,muted:false,under:false,guestsTotal:0,beautyTotal:0,dirtyPaths:true,dirtyScen:true,dirtyLitter:true,dirtyHills:true};
const KEYS=new Set();
const neigh=k=>{const i=k%N,j=(k/N)|0,o=[];for(const [di,dj] of DIRV){const a=i+di,b=j+dj;if(inB(a,b))o.push(b*N+a);}return o;};
const walk=k=>{const t=G.type[k];return t===TY.PATH||t===TY.PARK;};

/* ================= levels: walkways above ground (bridges) and below it (tunnels) ================= */
// Every walkable spot is a node: tile k on level lv. Ground nodes keep the plain tile index (node === k),
// so everything that only knows the ground keeps working. One level is LV metres.
const NN=N*N,LV=2,LVMIN=-3,LVMAX=7,NL=LVMAX-LVMIN+1;
const lvL=lv=>lv>=0?lv:LVMAX-lv;
const nLv=n=>{const L=(n/NN)|0;return L<=LVMAX?L:LVMAX-L;};
const nodeOf=(k,lv)=>lvL(lv)*NN+k;
const PE=new Uint8Array(NL*NN); // built pieces: 0 none · 1 flat · 2+d slope rising toward DIRV[d]
const pcode=n=>n<NN?(PE[n]||(walk(n)?1:0)):PE[n];
const walkN=n=>pcode(n)>0;
const pTop=(lv,c)=>lv+(c>=2?1:0);
function exitH(c,lv,d){if(c===1)return lv;const s=c-2;return d===s?lv+1:d===(s+2)%4?lv:-99;}
// the node on tile k that has an opening at level h facing direction back
function linkAt(k,h,back){if(h<LVMIN||h>LVMAX+1)return -1;
 if(h<=LVMAX){const n=nodeOf(k,h),c=pcode(n);if(c===1||c===2+(back+2)%4)return n;}
 if(h-1>=LVMIN){const n=nodeOf(k,h-1);if(pcode(n)===2+back)return n;}
 return -1;}
function nbrs(n,force,out=[]){out.length=0;let c=pcode(n);if(!c){if(!force||n>=NN)return out;c=1;}const k=n%NN,lv=nLv(n),i=k%N,j=(k/N)|0;
 for(let d=0;d<4;d++){const h=exitH(c,lv,d);if(h<-90)continue;const a=i+DIRV[d][0],b=j+DIRV[d][1];if(!inB(a,b))continue;const m=linkAt(b*N+a,h,(d+2)%4);if(m>=0)out.push(m);}return out;}
function elsAt(k){const r=[];for(let lv=LVMIN;lv<=LVMAX;lv++){const c=PE[nodeOf(k,lv)];if(c)r.push([lv,c]);}return r;}
const touchesGround=(lv,c)=>lv<=0&&pTop(lv,c)>=0;
const aboveEl=k=>elsAt(k).some(([lv,c])=>pTop(lv,c)>=0);
const holeAt=k=>elsAt(k).some(([lv,c])=>lv<0&&pTop(lv,c)>=0);
function nodeY(n){const c=pcode(n),lv=nLv(n);if(n<NN&&c===1&&G.wet[n])return .5;return (c>=2?lv+.5:lv)*LV;}

/* ================= renderer / scene ================= */
const cv=$('cv');
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight,false);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
const scene=new THREE.Scene();
scene.fog=new THREE.Fog(0xd6edfc,360,980);
const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,1,1600);
scene.add(new THREE.HemisphereLight(0xe8f4ff,0x6b8a45,1.1));
const sun=new THREE.DirectionalLight(0xfff0d8,2.5);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-80,right:80,top:80,bottom:-80,near:10,far:420});sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;sun.shadow.radius=2;
scene.add(sun,sun.target);
const sky=new THREE.Mesh(new THREE.SphereGeometry(1000,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 vP;void main(){float h=clamp(vP.y,0.,1.);vec3 c=mix(vec3(.84,.93,.99),vec3(.32,.6,.9),pow(h,.6));gl_FragColor=vec4(c,1.);}'}));
sky.renderOrder=-1;scene.add(sky);
addEventListener('resize',()=>{renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});

/* ================= textures & materials ================= */
function canvasTex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return t;}
function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}
const grassT=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#5fa944';x.fillRect(0,0,w,h);for(let k=0;k<3000;k++){x.fillStyle=`hsla(${92+Math.random()*28},${42+Math.random()*20}%,${28+Math.random()*22}%,.5)`;x.fillRect(Math.random()*w,Math.random()*h,1.5,2+Math.random()*3);}},[140,140]);
const lawnT=canvasTex(256,256,(x,w,h)=>{x.fillStyle='#78c454';x.fillRect(0,0,w,h);x.fillStyle='#6cb84a';x.fillRect(0,0,w/2,h);for(let k=0;k<2600;k++){x.fillStyle=`hsla(${90+Math.random()*28},${48+Math.random()*16}%,${34+Math.random()*18}%,.42)`;x.fillRect(Math.random()*w,Math.random()*h,1.5,2+Math.random()*2.5);}},[N/2,N/2]);
// walkway floors: seamless 128×128 tiles, one per path tile; kerb 0 stone, 1 dark stone, 2 timber
const pvR=(a,b)=>a+Math.random()*(b-a);
function pvBevel(x,x0,y0,w,h){x.fillStyle='rgba(255,255,255,.22)';x.fillRect(x0,y0,w,1.5);x.fillRect(x0,y0,1.5,h);x.fillStyle='rgba(0,0,0,.2)';x.fillRect(x0,y0+h-1.5,w,1.5);x.fillRect(x0+w-1.5,y0,1.5,h);}
function pvDots(x,n,r0,r1,col){for(let k=0;k<n;k++){const px=Math.random()*128,py=Math.random()*128,r=pvR(r0,r1);x.fillStyle=col();for(const ox of [-128,0,128])for(const oy of [-128,0,128]){x.beginPath();x.arc(px+ox,py+oy,r,0,Math.PI*2);x.fill();}}}
const PAVES=[
 {k:'std',n:_t('אבן משתלבת','Paving Stones'),cost:12,curb:0,r:.9,draw(x){x.fillStyle='#9a8a70';x.fillRect(0,0,128,128);for(let r=0;r<4;r++)for(let c=-1;c<5;c++){const x0=c*32+(r%2)*16;x.fillStyle=`hsl(${pvR(30,40)},${pvR(22,34)}%,${pvR(60,71)}%)`;x.fillRect(x0+1.5,r*32+1.5,29,29);pvBevel(x,x0+1.5,r*32+1.5,29,29);}}},
 {k:'brick',n:_t('לבנים אדומות','Red Brick'),cost:16,curb:1,r:.85,draw(x){x.fillStyle='#cdbba6';x.fillRect(0,0,128,128);for(let r=0;r<8;r++)for(let c=-1;c<5;c++){const x0=c*32+(r%2)*16;x.fillStyle=`hsl(${pvR(6,18)},${pvR(42,58)}%,${pvR(38,49)}%)`;x.fillRect(x0+1.2,r*16+1.2,29.6,13.6);pvBevel(x,x0+1.2,r*16+1.2,29.6,13.6);}}},
 {k:'tarmac',n:_t('אספלט','Tarmac'),cost:10,curb:0,r:.95,draw(x){x.fillStyle='#5d5f66';x.fillRect(0,0,128,128);pvDots(x,420,.4,1.2,()=>Math.random()<.5?'rgba(255,255,255,.16)':'rgba(0,0,0,.22)');pvDots(x,30,1.5,3,()=>'rgba(0,0,0,.08)');}},
 {k:'cobble',n:_t('אבני מרצפת','Cobblestones'),cost:18,curb:1,r:.85,draw(x){x.fillStyle='#6c665e';x.fillRect(0,0,128,128);for(let r=0;r<8;r++)for(let c=-1;c<9;c++){const cx=c*16+(r%2)*8+8+pvR(-1,1),cy=r*16+8+pvR(-1,1),l=pvR(50,66);x.fillStyle=`hsl(${pvR(25,40)},${pvR(4,12)}%,${l}%)`;x.beginPath();x.ellipse(cx,cy,pvR(6,7),pvR(5.6,6.6),pvR(0,3),0,Math.PI*2);x.fill();x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.ellipse(cx-1.5,cy-1.8,3,2,0,0,Math.PI*2);x.fill();}}},
 {k:'gravel',n:_t('חצץ','Gravel'),cost:8,curb:2,r:1,draw(x){x.fillStyle='#c9b48d';x.fillRect(0,0,128,128);pvDots(x,700,.6,1.6,()=>`hsl(${pvR(28,42)},${pvR(15,35)}%,${pvR(48,82)}%)`);pvDots(x,60,1.6,2.6,()=>`hsl(${pvR(25,40)},${pvR(5,15)}%,${pvR(55,75)}%)`);}},
 {k:'wood',n:_t('דק עץ','Wooden Deck'),cost:20,curb:2,r:.8,draw(x){for(let c=0;c<8;c++){const x0=c*16,l=pvR(40,50);x.fillStyle=`hsl(${pvR(26,33)},${pvR(44,56)}%,${l}%)`;x.fillRect(x0,0,16,128);x.fillStyle='rgba(60,30,10,.18)';for(let g=0;g<4;g++){const gx=x0+pvR(2,14);x.fillRect(gx,0,.8,128);}
   x.fillStyle='#4a2f1c';x.fillRect(x0,0,1.4,128);const jy=pvR(0,128);x.fillRect(x0,jy,16,1.4);x.fillStyle='rgba(30,15,5,.55)';for(const yy of [jy-5,jy+5])for(const xx of [x0+4,x0+12]){x.beginPath();x.arc(xx,(yy+128)%128,.9,0,Math.PI*2);x.fill();}}}},
 {k:'tiles',n:_t('אריחים צבעוניים','Colorful Tiles'),cost:22,curb:0,r:.6,draw(x){const C=['#f3a6c2','#8fc8f2','#ffd774','#9be0b8'];x.fillStyle='#f6f1e7';x.fillRect(0,0,128,128);for(let r=0;r<4;r++)for(let c=0;c<4;c++){x.fillStyle=(r+c)%2?'#fbf6ec':C[(r+(c>>1)*2)%4];x.fillRect(c*32+1.5,r*32+1.5,29,29);pvBevel(x,c*32+1.5,r*32+1.5,29,29);if((r+c)%2){x.fillStyle=C[(r*2+c)%4];x.beginPath();x.arc(c*32+16,r*32+16,4.5,0,Math.PI*2);x.fill();}}}},
];
for(const p of PAVES){p.tex=canvasTex(128,128,(x)=>p.draw(x));p.mat=new THREE.MeshStandardMaterial({map:p.tex,roughness:p.r});}
const paveT=PAVES[0].tex,paveIdx=key=>Math.max(0,PAVES.findIndex(p=>p.k===key));
let PAVE_DEF=0;   // the floor new paths get when none is chosen (ready-made parks set their own)
const stripeC={};
function stripeTex(c1,c2,n){const k=c1+c2+n;return stripeC[k]||(stripeC[k]=canvasTex(256,32,x=>{for(let i=0;i<n;i++){x.fillStyle=i%2?c2:c1;x.fillRect(i*256/n,0,256/n+1,32);}}));}
const signC={};
function signTex(text,bg='#e8433f',fg='#ffffff'){const k=text+bg+fg;if(signC[k])return signC[k];return signC[k]=canvasTex(512,128,(x,w,h)=>{rr(x,5,5,w-10,h-10,28);x.fillStyle=bg;x.fill();x.lineWidth=8;x.strokeStyle='#2a2140';x.stroke();x.fillStyle=fg;x.font='62px "Secular One", Rubik, sans-serif';x.textAlign='center';x.textBaseline='middle';x.direction=EN?'ltr':'rtl';x.fillText(text,w/2,h/2+5,w-50);});}
const MC={};
function M(c,o={}){const k=[c,o.r,o.m,o.e,o.ei,o.ds,o.t].join('|');return MC[k]||(MC[k]=new THREE.MeshStandardMaterial({color:c,roughness:o.r??.75,metalness:o.m??0,flatShading:true,emissive:o.e??0,emissiveIntensity:o.ei??1,side:o.ds?THREE.DoubleSide:THREE.FrontSide,transparent:o.t!==undefined,opacity:o.t??1}));}
function TM(tex,o={}){return new THREE.MeshStandardMaterial({map:tex,roughness:o.r??.7,flatShading:true,side:o.ds?THREE.DoubleSide:THREE.FrontSide});}
const VCM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,flatShading:true});
const VCS=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.15});
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
const cyl=(rt,rb,h,s=12,open=false)=>new THREE.CylinderGeometry(rt,rb,h,s,1,open);
const sph=(r,a=8,b=6)=>new THREE.SphereGeometry(r,a,b);
function mesh(geo,mat,x=0,y=0,z=0,parent=null,sh=true){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=sh;m.receiveShadow=true;if(parent)parent.add(m);return m;}
const _q=new THREE.Quaternion(),_e=new THREE.Euler();
function Mx(x=0,y=0,z=0,ry=0,sx=1,sy=sx,sz=sx,rx=0,rz=0){return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));}
function bm(a,b,r,c,seg=6){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b);const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),vb.clone().sub(va).normalize());return [cyl(r,r,va.distanceTo(vb),seg),c,new THREE.Matrix4().compose(va.clone().add(vb).multiplyScalar(.5),q,new THREE.Vector3(1,1,1))];}
function vc(parts){const arr=parts.map(([g,c,m])=>{const q=g.index?g.toNonIndexed():g.clone();if(m)q.applyMatrix4(m);const col=new THREE.Color(c),n=q.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=col.r;a[i*3+1]=col.g;a[i*3+2]=col.b;}q.setAttribute('color',new THREE.BufferAttribute(a,3));for(const k of Object.keys(q.attributes))if(k!=='position'&&k!=='normal'&&k!=='color')q.deleteAttribute(k);return q;});const r=mergeGeometries(arr);r.computeBoundingSphere();return r;}
function part(list,parent,x=0,y=0,z=0,mat=VCM){const m=new THREE.Mesh(vc(list),mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;if(parent)parent.add(m);return m;}
class Inst{constructor(geo,mat,cap,shadow=true){this.m=new THREE.InstancedMesh(geo,mat,cap);this.m.count=0;this.m.castShadow=shadow;this.m.receiveShadow=true;this.m.frustumCulled=false;this.cap=cap;scene.add(this.m);}
 set(list,cols){const n=Math.min(list.length,this.cap);for(let i=0;i<n;i++){this.m.setMatrixAt(i,list[i]);if(cols)this.m.setColorAt(i,cols[i]);}this.m.count=n;this.m.instanceMatrix.needsUpdate=true;if(cols&&this.m.instanceColor)this.m.instanceColor.needsUpdate=true;}}
function seeded(s){return()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};}

/* ================= shared geometry: trees, scenery, path props ================= */
const GEO={};
GEO.flowers=(()=>{const r=seeded(7),L=[[box(3.3,.35,3.3),0x6b4a2f,Mx(0,.17,0)],[box(3.42,.42,.16),0xd9cdb5,Mx(0,.21,1.7)],[box(3.42,.42,.16),0xd9cdb5,Mx(0,.21,-1.7)],[box(.16,.42,3.42),0xd9cdb5,Mx(1.7,.21,0)],[box(.16,.42,3.42),0xd9cdb5,Mx(-1.7,.21,0)]];const fc=[0xff6fa8,0xffc23d,0xe8433f,0xb07cff,0xffffff,0xff9a3d];for(let k=0;k<34;k++){const x=(r()-.5)*2.8,z=(r()-.5)*2.8;L.push([sph(.16,5,4),0x3f8f3a,Mx(x,.42,z)]);L.push([new THREE.IcosahedronGeometry(.2,0),fc[k%fc.length],Mx(x,.62,z)]);}return vc(L);})();
GEO.hedge=vc([[box(3.5,1.3,3.5),0x3f8f3a,Mx(0,.65,0)],[box(3.2,.35,3.2),0x4ea347,Mx(0,1.45,0)]]);
GEO.bench=vc([[box(2.0,.12,.55),0xb5793f,Mx(0,.55,0)],[box(2.0,.45,.09),0xb5793f,Mx(0,.88,-.25)],[box(.1,.55,.5),0x2a2140,Mx(.85,.28,0)],[box(.1,.55,.5),0x2a2140,Mx(-.85,.28,0)]]);
GEO.bin=vc([[cyl(.32,.27,.9,8),0x2f8f5b,Mx(0,.45,0)],[cyl(.36,.36,.1,8),0x22303a,Mx(0,.95,0)]]);
GEO.lamp=vc([[cyl(.07,.1,3.9,6),0x2a2140,Mx(0,1.95,0)],[cyl(.18,.18,.12,6),0x2a2140,Mx(0,3.95,0)]]);
GEO.lampHead=vc([[sph(.3,8,6),0xffffff,Mx(0,4.25,0)]]);
GEO.slab=box(T,.14,T);
GEO.curbs=[0xd9d1c0,0x8f8274,0x7a5532].map(c=>vc([[box(T,.26,.22),c,Mx(0,0,0)]]));
GEO.litter=vc([[box(.32,.05,.24),0xffffff,Mx(0,.16,0)]]);
// a queue line's railing along one tile edge: two posts, a yellow top rail and a rope-blue middle bar
GEO.qrail=vc([[cyl(.055,.07,1.0,6),0x3b4250,Mx(1.86,.5,0)],[cyl(.055,.07,1.0,6),0x3b4250,Mx(-1.86,.5,0)],[sph(.08,6,4),0xffc23d,Mx(1.86,1.02,0)],[sph(.08,6,4),0xffc23d,Mx(-1.86,1.02,0)],
 [box(3.72,.07,.07),0xffc23d,Mx(0,.96,0)],[box(3.72,.05,.05),0x3a86ff,Mx(0,.56,0)],[box(.04,.36,.04),0x3b4250,Mx(0,.76,0)]]);
// a sick guest's mess on the path: a few flat blobs
GEO.vomit=vc([[cyl(.42,.46,.03,9),0xc9c46a,Mx(0,.15,0,0,1,1,.8)],[cyl(.2,.22,.03,7),0xb8b35a,Mx(.42,.15,.2)],[cyl(.14,.15,.03,6),0xd2cd78,Mx(-.36,.15,-.28)]]);
const QTEX=canvasTex(128,128,(x,w,h)=>{x.fillStyle='#8a95a3';x.fillRect(0,0,w,h);x.strokeStyle='#a9b3bf';x.lineWidth=3;for(let q=0;q<=4;q++){x.beginPath();x.moveTo(q*32,0);x.lineTo(q*32,h);x.stroke();x.beginPath();x.moveTo(0,q*32);x.lineTo(w,q*32);x.stroke();}
 for(let q=0;q<160;q++){x.fillStyle=Math.random()<.5?'rgba(255,255,255,.08)':'rgba(0,0,0,.08)';x.fillRect(Math.random()*w,Math.random()*h,2,2);}x.fillStyle='rgba(255,194,61,.85)';x.fillRect(0,60,w,8);});
const QMAT=new THREE.MeshStandardMaterial({map:QTEX,roughness:.8});


/* ================= realistic trees: bark trunks + alpha-tested leaf-card crowns ================= */
function leafTexture(kind){return canvasTex(64,64,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);const r=seeded(kind==='oak'?3:kind==='pine'?9:21);
 for(let k=0;k<90;k++){const l=r()<.5?0:255;x.fillStyle=`rgba(${l},${l},${l},${.04+r()*.06})`;x.beginPath();x.ellipse(r()*w,r()*h,1.5+r()*3,1+r()*2,r()*3,0,Math.PI*2);x.fill();}},[1,1]);}
class CardGeo{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];}
 quad(P,UV,Nn,C){const b=this.p.length/3;for(let k=0;k<4;k++){this.p.push(...P[k]);this.n.push(...Nn[k]);this.u.push(...UV[k]);this.c.push(...C[k]);}this.i.push(b,b+1,b+2,b,b+2,b+3);}
 geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);g.computeBoundingSphere();return g;}}
const v3=(a)=>new THREE.Vector3(...a);
function normOut(p,c,up=.6){const v=new THREE.Vector3(p[0]-c[0],p[1]-c[1]+up,p[2]-c[2]).normalize();return [v.x,v.y,v.z];}
function bentTrunk(h,r0,r1,bend,col,seg=7,rings=6){const g=new THREE.CylinderGeometry(r1,r0,h,seg,rings);g.translate(0,h/2,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)+Math.sin(y*.55)*bend);p.setZ(i,p.getZ(i)+Math.sin(y*.37+1)*bend*.6);}g.computeVertexNormals();return [g,col];}
// faceted low-poly foliage: [geometry, matrix, colour, jitter] items -> one non-indexed geometry with flat normals, uv and per-face colour
function facetGeo(items,seed){const r=seeded(seed),P=[],Nn=[],U=[],C=[],col=new THREE.Color(),v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],e1=new THREE.Vector3(),e2=new THREE.Vector3(),n=new THREE.Vector3();
 for(const [g0,m,hex,jit=0] of items){const g=g0.index?g0.toNonIndexed():g0,p=g.attributes.position,J=new Map(),base=new THREE.Color(hex);
  const jv=(i,o)=>{o.fromBufferAttribute(p,i);if(jit){const k=Math.round(o.x*1e3)+'|'+Math.round(o.y*1e3)+'|'+Math.round(o.z*1e3);let d=J.get(k);if(!d){d=[(r()-.5)*jit,(r()-.5)*jit,(r()-.5)*jit];J.set(k,d);}o.x+=d[0];o.y+=d[1];o.z+=d[2];}return o.applyMatrix4(m);};
  for(let i=0;i+2<p.count;i+=3){jv(i,v[0]);jv(i+1,v[1]);jv(i+2,v[2]);e1.subVectors(v[1],v[0]);e2.subVectors(v[2],v[0]);n.crossVectors(e1,e2);if(n.lengthSq()<1e-10)continue;n.normalize();
   col.copy(base).multiplyScalar(.8+.24*n.y+(r()-.5)*.16);for(const q of v){P.push(q.x,q.y,q.z);Nn.push(n.x,n.y,n.z);U.push(q.x*.23+q.z*.17,q.y*.23);C.push(col.r,col.g,col.b);}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeBoundingSphere();return g;}
// broad-leaf tree: flared trunk, four main limbs, a crown of eight overlapping faceted leaf masses
function buildOak(){const BK=0x6b4a33,T=[bentTrunk(3.5,.3,.15,.08,BK,7,5),[cyl(.3,.52,.45,7),0x5e4330,Mx(0,.2,0)]];
 for(const [a,y,l,t] of [[.4,2.4,1.7,.8],[2.5,2.7,1.6,.8],[4.3,2.9,1.5,.9],[1.4,3.2,1.3,1]])T.push(bm([Math.cos(a)*.08,y,Math.sin(a)*.08],[Math.cos(a)*l,y+l*t,Math.sin(a)*l],.1,BK,5));
 const B=[[0,4.9,0,1.95,1.55],[1.35,4.45,.55,1.35,1.15],[-1.25,4.55,-.45,1.4,1.2],[.3,5.85,-.25,1.3,1.05],[-.55,4.3,1.25,1.25,1.05],[.65,4.25,-1.25,1.2,1.0],[-.95,5.55,.65,1.05,.9],[1.0,5.5,.9,.95,.85]],G=[0x4f8f35,0x5b9b3b,0x4a8632,0x66a641,0x55923a];
 return {trunk:vc(T),leaf:facetGeo(B.map(([x,y,z,rx,ry],i)=>[new THREE.IcosahedronGeometry(1,1),Mx(x,y,z,i*1.3,rx,ry,rx),G[i%5],.34]),31)};}
// conifer: a short trunk and six ragged, slightly drooping tiers
function buildPine(){const T=[bentTrunk(3.2,.26,.11,.03,0x6a4228,7,4),[cyl(.26,.42,.35,7),0x5a3a22,Mx(0,.17,0)]];
 const tiers=[[1.4,2.3,2.3],[2.4,1.95,2.15],[3.35,1.62,2.0],[4.25,1.28,1.8],[5.1,.92,1.55],[5.9,.56,1.35]];
 return {trunk:vc(T),leaf:facetGeo(tiers.map(([y,rad,h],i)=>[new THREE.ConeGeometry(1,1,9,2,true),Mx(0,y+h/2,0,i*.7,rad,h,rad),i%2?0x2f6b3d:0x285f36,.2]),57)};}
// palm: a ringed, gently curved trunk, coconuts and nine folded fronds with saw-tooth leaflet edges
function buildPalm(){const r=seeded(77),T=[],pts=[];
 for(let k=0;k<=10;k++){const t=k/10;pts.push([Math.sin(t*1.3)*.85,t*6.0,0]);}
 for(let k=0;k<10;k++){const a=pts[k],b=pts[k+1],rr=.22-k*.009;T.push(bm(a,b,rr,k%2?0x9c7c53:0x8c6c46,7),[new THREE.TorusGeometry(rr+.01,.035,3,8),0x6b5034,Mx(b[0],b[1]-.02,b[2],0,1,1,1,Math.PI/2)]);}
 T.push([cyl(.25,.42,.4,7),0x7a5c3a,Mx(0,.18,0)]);
 const tp=pts[10];for(let k=0;k<5;k++){const a=k*1.3;T.push([sph(.17,6,5),0x6a4a22,Mx(tp[0]+Math.cos(a)*.24,tp[1]-.28-(k%2)*.12,tp[2]+Math.sin(a)*.24)]);}
 T.push([sph(.3,7,5),0x5f8a35,Mx(tp[0],tp[1]+.05,tp[2],0,1,.7,1)]);
 const items=[];for(let f=0;f<9;f++){const a=f/9*Math.PI*2+r()*.35,L=3.0+r()*.6,droop=1.55+r()*.8,lift=.9+r()*.3,dx=Math.cos(a),dz=Math.sin(a),sx=-dz,sz=dx,S=7,pos=[];
  const pt=(t,side)=>{const w=.72*Math.sin(Math.PI*Math.min(1,t*1.12+.06))*(side&&(Math.round(t*S*2)%2)?.78:1),h=t*lift-droop*t*t,fold=side?.16*w:0;return [tp[0]+dx*t*L+sx*w*side,tp[1]+.1+h-fold,tp[2]+dz*t*L+sz*w*side];};
  for(let s=0;s<S;s++){const t0=s/S,t1=(s+1)/S;for(const sd of [-1,1]){const A=pt(t0,0),B=pt(t1,0),Cc=pt(t1,sd),D=pt(t0,sd);pos.push(...A,...B,...Cc,...A,...Cc,...D);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));items.push([g,new THREE.Matrix4(),f%2?0x5d9a3a:0x4f8c34,0]);}
 return {trunk:vc(T),leaf:facetGeo(items,77)};}
const LEAFMAT={},LEAFGHOST={};
for(const k of ['oak','pine','palm']){LEAFMAT[k]=new THREE.MeshStandardMaterial({map:leafTexture(k),alphaTest:.42,side:THREE.DoubleSide,vertexColors:true,roughness:.85});}
const TRUNKMAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9});
const TREES={oak:buildOak(),pine:buildPine(),palm:buildPalm()};
class TreeInst{constructor(type,cap){this.a=new Inst(TREES[type].trunk,TRUNKMAT,cap);this.b=new Inst(TREES[type].leaf,LEAFMAT[type],cap);}set(list){this.a.set(list);this.b.set(list);}}
function mkTreeGhost(type){const g=new THREE.Group();g.add(new THREE.Mesh(TREES[type].trunk,ghostOK));const l=new THREE.Mesh(TREES[type].leaf,new THREE.MeshBasicMaterial({map:LEAFMAT[type].map,alphaTest:.42,side:THREE.DoubleSide,color:0x7dffae,transparent:true,opacity:.6,depthWrite:false}));l.userData.leaf=1;g.add(l);return g;}

/* ================= world ================= */
const ground=(()=>{const sh=new THREE.Shape([new THREE.Vector2(-900,-900),new THREE.Vector2(900,-900),new THREE.Vector2(900,900),new THREE.Vector2(-900,900)]);sh.holes.push(new THREE.Path([new THREE.Vector2(-HALF,-HALF),new THREE.Vector2(-HALF,HALF),new THREE.Vector2(HALF,HALF),new THREE.Vector2(HALF,-HALF)]));
 grassT.repeat.set(140/1800,140/1800);const m=mesh(new THREE.ShapeGeometry(sh),new THREE.MeshStandardMaterial({map:grassT,roughness:1}),0,-.04,0,scene,false);m.rotation.x=-Math.PI/2;return m;})();
const earth=mesh(new THREE.PlaneGeometry(N*T,N*T),new THREE.MeshStandardMaterial({color:0x5e4a38,roughness:1}),0,-7.2,0,scene,false);earth.rotation.x=-Math.PI/2;
const lawn=mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({map:lawnT,roughness:.95}),0,0,0,scene,false);
function rebuildLawn(){const P=[],Nm=[],U=[],I=[],W=N*T;let v=0;
 for(let k=0;k<NN;k++){if(holeAt(k))continue;const x0=-HALF+(k%N)*T,z0=-HALF+((k/N)|0)*T,x1=x0+T,z1=z0+T;
  for(const [px,pz] of [[x0,z0],[x0,z1],[x1,z1],[x1,z0]]){P.push(px,0,pz);Nm.push(0,1,0);U.push((px+HALF)/W,(HALF-pz)/W);}I.push(v,v+1,v+2,v,v+2,v+3);v+=4;}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nm,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere();
 lawn.geometry.dispose();lawn.geometry=g;}
rebuildLawn();
const gridLines=(()=>{const p=[];for(let k=0;k<=N;k++){const v=-HALF+k*T;p.push(-HALF,.05,v,HALF,.05,v,v,.05,-HALF,v,.05,HALF);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));const l=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.25}));l.visible=false;scene.add(l);return l;})();
// the fence around the park is drawn in g-land.js (rebuildLand), along the edge of the land you own
// road and sidewalk south of the park
(()=>{const side=mesh(new THREE.PlaneGeometry(1800,5),M(0xcfc7b6,{r:.95}),0,-.02,HALF+2.5,scene,false);side.rotation.x=-Math.PI/2;
 const road=mesh(new THREE.PlaneGeometry(1800,11),M(0x4a4a55,{r:.95}),0,-.025,HALF+10.5,scene,false);road.rotation.x=-Math.PI/2;
 const L=[];for(let x=-400;x<400;x+=8)L.push([box(3.6,.02,.3),0xf5f0dc,Mx(x,0,HALF+10.5)]);part(L,scene).castShadow=false;})();
// park entrance gate
const parkGate=(()=>{const g=new THREE.Group(),x=tc(GI),z=HALF;g.position.set(x,0,z);scene.add(g);
 const L=[];for(const s of [-1,1]){L.push([box(1.4,6.6,1.4),0xfff3dc,Mx(s*3,3.3,0)]);for(let y=.8;y<6.4;y+=1.4)L.push([box(1.46,.5,1.46),0xe8433f,Mx(s*3,y,0)]);L.push([new THREE.ConeGeometry(1.15,1.8,4),0x3a86ff,Mx(s*3,7.5,0,Math.PI/4)],[cyl(.04,.04,1.4,4),0x2a2140,Mx(s*3,8.9,0)],[box(.04,.6,.9),s<0?0xffc23d:0x25a866,Mx(s*3,9.3,.45)]);
  L.push([box(1.6,2.3,1.6),0xffc23d,Mx(s*5.2,1.15,2.2)],[box(1.9,.25,1.9),0xe8433f,Mx(s*5.2,2.45,2.2)]);}
 L.push([box(7.6,1.4,.7),0xe8433f,Mx(0,6.5,0)],[box(7.8,.25,.9),0xffc23d,Mx(0,5.7,0)]);
 part(L,g);
 const sm=new THREE.MeshStandardMaterial({map:signTex(S.name,'#ffc23d','#2a2140'),roughness:.6});
 const a=mesh(new THREE.PlaneGeometry(6.6,1.6),sm,0,6.5,.37,g,false),b=mesh(new THREE.PlaneGeometry(6.6,1.6),sm,0,6.5,-.37,g,false);b.rotation.y=Math.PI;
 g.userData.sign=sm;return g;})();
function setParkSign(){parkGate.userData.sign.map=signTex(S.name,'#ffc23d','#2a2140');parkGate.userData.sign.needsUpdate=true;}
// trees and hills around the park
(()=>{const r=seeded(42),oak=[],pine=[],hill=[];
 for(let k=0;k<760;k++){const x=(r()-.5)*940,z=(r()-.5)*940;if(Math.abs(x)<HALF+8&&Math.abs(z)<HALF+8)continue;if(z>HALF-2&&z<HALF+18)continue;const s=.8+r()*.7,m=Mx(x,0,z,r()*6,s,s*(.85+r()*.4),s);(r()<.5?oak:pine).push(m);}
 new TreeInst('oak',oak.length).set(oak);new TreeInst('pine',pine.length).set(pine);
 const hg=new THREE.IcosahedronGeometry(1,1);for(let k=0;k<26;k++){const a=k/26*Math.PI*2+r()*.2,d=600+r()*170;hill.push(Mx(Math.cos(a)*d,-10,Math.sin(a)*d,r()*6,60+r()*70,22+r()*40,60+r()*70));}
 const hm=new Inst(hg,new THREE.MeshStandardMaterial({color:0x6aa055,flatShading:true,roughness:1}),hill.length,false);hm.set(hill);})();

/* ================= instanced layers inside the park ================= */
const SCEN={oak:{n:_t('עץ רחב','Oak Tree'),e:'🌳',cost:30,b:2,clear:7},pine:{n:_t('אורן','Pine'),e:'🌲',cost:30,b:2,clear:7},palm:{n:_t('דקל','Palm'),e:'🌴',cost:45,b:3,clear:7},flowers:{n:_t('ערוגת פרחים','Flower Bed'),e:'🌷',cost:25,b:4,clear:3},hedge:{n:_t('שיח גזום','Hedge'),e:'🌿',cost:20,b:1,clear:3},fountain:{n:_t('מזרקה','Fountain'),e:'⛲',cost:320,b:9,clear:4}};
const SCEN_KEYS=Object.keys(SCEN);
const ADDS={bench:{n:_t('ספסל','Bench'),e:'🪑',cost:40,i:1},bin:{n:_t('פח אשפה','Litter Bin'),e:'🗑️',cost:30,i:2},lamp:{n:_t('פנס רחוב','Lamp'),e:'💡',cost:35,i:3}};
const INS={slabs:PAVES.map(p=>new Inst(GEO.slab,p.mat,N*N)),curbs:GEO.curbs.map(g=>new Inst(g,VCM,N*N*4)),bench:new Inst(GEO.bench,VCM,N*N),bin:new Inst(GEO.bin,VCM,N*N),lamp:new Inst(GEO.lamp,VCM,N*N),lampHead:new Inst(GEO.lampHead,M(0xfff4cc,{e:0xffd77a,ei:.9}),N*N,false),litter:new Inst(GEO.litter,VCM,3000,false),qslab:new Inst(GEO.slab,QMAT,N*N),qrail:new Inst(GEO.qrail,VCM,N*N*2),vomit:new Inst(GEO.vomit,VCM,N*N,false)};
for(const k of ['flowers','hedge'])INS[k]=new Inst(GEO[k],VCM,N*N);for(const k of ['oak','pine','palm'])INS[k]=new TreeInst(k,N*N);
const FOUNT=new Map();
function mkFountain(){const g=new THREE.Group();part([[cyl(1.75,1.9,.6,16),0xd9d2c3,Mx(0,.3,0)],[cyl(.24,.32,1.7,8),0xd9d2c3,Mx(0,1.1,0)],[cyl(.85,.3,.38,12),0xd9d2c3,Mx(0,1.95,0)]],g);
 mesh(cyl(1.55,1.55,.06,16),M(0x59b3ea,{r:.15,e:0x1d5f8a,ei:.25}),0,.58,0,g,false);
 const sp=mesh(new THREE.ConeGeometry(.55,1.5,10,1,true),M(0xbfe6ff,{r:.1,t:.55,ds:true}),0,2.85,0,g,false);sp.rotation.x=Math.PI;g.userData.spray=sp;return g;}
const isPv=t=>t===TY.PATH||t===TY.PARK||t===TY.GATE||t===TY.QUEUE;
function rebuildPaths(){const sl=PAVES.map(()=>[]),cb=GEO.curbs.map(()=>[]),bn=[],bi=[],lp=[],lh=[],qs=[],qr=[];if(typeof qAnalyze==='function')qAnalyze();
 for(let k=0;k<N*N;k++){const t=G.type[k];if(!isPv(t))continue;const i=k%N,j=(k/N)|0,x=tc(i),z=tc(j);if(G.wet[k])continue;
  let pv=t===TY.PATH?G.pv[k]:0,ns=0,ew=0;
  for(let d=0;d<4;d++){const a=i+DIRV[d][0],b=j+DIRV[d][1];if(!inB(a,b))continue;const n=b*N+a;if(G.type[n]===TY.PATH&&!G.wet[n]){if(d%2)ew++;else ns++;if(t!==TY.PATH)pv=G.pv[n];}else if(G.type[n]===TY.PARK||G.type[n]===TY.GATE||G.type[n]===TY.QUEUE){if(d%2)ew++;else ns++;}}
  if(t===TY.QUEUE){qs.push(Mx(x,.07,z,ew>ns?0:Math.PI/2));for(let d=0;d<4;d++){const a=i+DIRV[d][0],b=j+DIRV[d][1];if(inB(a,b)&&qOpen(k,b*N+a))continue;qr.push(Mx(x+DIRV[d][0]*(T/2-.14),.06,z+DIRV[d][1]*(T/2-.14),d%2?Math.PI/2:0));}continue;}
  sl[pv].push(Mx(x,.07,z,ew>ns?Math.PI/2:0));
  if(t!==TY.PATH)continue;const cs=PAVES[pv].curb;
  let sd=-1;for(let d=0;d<4;d++){const a=i+DIRV[d][0],b=j+DIRV[d][1];const nt=inB(a,b)?G.type[b*N+a]:TY.GRASS;if(nt===TY.PATH||nt===TY.GATE||nt===TY.PARK||nt===TY.STALL||nt===TY.DECK||nt===TY.QUEUE)continue;if(sd<0)sd=d;cb[cs].push(Mx(x+DIRV[d][0]*(T/2-.11),.13,z+DIRV[d][1]*(T/2-.11),d%2?Math.PI/2:0));}
  const a=G.add[k];if(!a)continue;if(sd<0)sd=(k*7)%4;const dx=DIRV[sd][0],dz=DIRV[sd][1];
  const bk=G.brk[k];   // vandalised: the bench sags, the bin lies on its side, the lamp leans and goes dark
  if(a===1)bn.push(Mx(x+dx*1.5,bk?-.18:0,z+dz*1.5,Math.atan2(-dx,-dz),1,1,1,bk?.32:0,bk?.22:0));
  else if(a===2)bi.push(bk?Mx(x+dx*1.55+dz*1.1,.32,z+dz*1.55+dx*1.1,(k%4)*1.3,1,1,1,0,Math.PI/2):Mx(x+dx*1.55+dz*1.1,0,z+dz*1.55+dx*1.1));
  else{const m=bk?Mx(x+dx*1.6-dz*1.45,0,z+dz*1.6-dx*1.45,0,1,1,1,.2,.12):Mx(x+dx*1.6-dz*1.45,0,z+dz*1.6-dx*1.45);lp.push(m);if(!bk)lh.push(m);}}
 INS.slabs.forEach((m,q)=>m.set(sl[q]));INS.curbs.forEach((m,q)=>m.set(cb[q]));INS.bench.set(bn);INS.bin.set(bi);INS.lamp.set(lp);INS.lampHead.set(lh);INS.qslab.set(qs);INS.qrail.set(qr);rebuildDecks();S.dirtyPaths=false;}
function rebuildScenery(){const L={oak:[],pine:[],palm:[],flowers:[],hedge:[]};BEAUTY.fill(0);let tot=0;
 for(let k=0;k<N*N;k++){const s=G.scen[k];if(!s)continue;const key=SCEN_KEYS[s-1],i=k%N,j=(k/N)|0;
  if(DECOR[key])decorPut(key,k,i,j);
  else if(key==='fountain'){if(!FOUNT.has(k)){const f=mkFountain();scene.add(f);FOUNT.set(k,f);}FOUNT.get(k).position.set(tc(i),CENV[k],tc(j));}
  else{const h=hash(k),sc=key==='flowers'||key==='hedge'?1:.85+h*.35;L[key].push(Mx(tc(i)+(key==='flowers'||key==='hedge'?0:(h-.5)*.8),CENV[k]-.15,tc(j)+(key==='flowers'||key==='hedge'?0:(hash(k+9)-.5)*.8),G.rot[k]*Math.PI/2+(key==='flowers'||key==='hedge'?0:h*1.5),sc));}
  const b=SCEN[key].b;tot+=b;for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){if(Math.abs(di)+Math.abs(dj)>3||!inB(i+di,j+dj))continue;BEAUTY[(j+dj)*N+i+di]+=b/(1+Math.abs(di)+Math.abs(dj));}}
 for(let k=0;k<N*N;k++){if(G.type[k]!==TY.WATER)continue;tot+=1.5;const i=k%N,j=(k/N)|0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)if(inB(i+di,j+dj))BEAUTY[(j+dj)*N+i+di]+=.8;}
 for(const [k,f] of FOUNT)if(SCEN_KEYS[G.scen[k]-1]!=='fountain'){scene.remove(f);FOUNT.delete(k);}
 for(const key in L)INS[key].set(L[key]);decorFlush();S.beautyTotal=tot;S.dirtyScen=false;}
const LITC=[0xffffff,0xe8433f,0xffc23d,0x9ad0ff].map(c=>new THREE.Color(c));
function rebuildLitter(){const L=[],C=[];for(let k=0;k<N*N;k++){const v=G.litter[k];if(v<.3)continue;const n=Math.min(6,Math.ceil(v)),x=tc(k%N),z=tc((k/N)|0);for(let q=0;q<n;q++){const h=hash(k*13+q),h2=hash(k*7+q*3);L.push(Mx(x+(h-.5)*3.2,0,z+(h2-.5)*3.2,h*6));C.push(LITC[(q+k)%4]);}}INS.litter.set(L,C);const V=[];for(let k=0;k<N*N;k++)for(let q=0;q<G.vom[k];q++)V.push(Mx(tc(k%N)+(hash(k*5+q)-.5)*2.4,0,tc((k/N)|0)+(hash(k*11+q)-.5)*2.4,hash(k+q)*6,.9+q*.15));INS.vomit.set(V);S.dirtyLitter=false;}

/* ================= highlight & ghost ================= */
const hl=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0x44ff88,transparent:true,opacity:.38,depthWrite:false}));hl.rotation.x=-Math.PI/2;hl.position.y=.25;hl.visible=false;hl.renderOrder=2;scene.add(hl);
const hl2=new THREE.Mesh(new THREE.PlaneGeometry(T*.92,T*.92),new THREE.MeshBasicMaterial({color:0xffd23d,transparent:true,opacity:.55,depthWrite:false}));hl2.rotation.x=-Math.PI/2;hl2.position.y=.27;hl2.visible=false;hl2.renderOrder=2;scene.add(hl2);
const hl3=new THREE.Mesh(new THREE.PlaneGeometry(T*.92,T*.92),new THREE.MeshBasicMaterial({color:0x2fd67a,transparent:true,opacity:.55,depthWrite:false}));hl3.rotation.x=-Math.PI/2;hl3.position.y=.27;hl3.visible=false;hl3.renderOrder=2;scene.add(hl3);   // where a ride's exit goes
const ghostOK=new THREE.MeshBasicMaterial({color:0x5dff9a,transparent:true,opacity:.45,depthWrite:false});
const ghostBad=new THREE.MeshBasicMaterial({color:0xff5a5a,transparent:true,opacity:.45,depthWrite:false});
function makeGhost(o){o.traverse(m=>{if(m.isMesh){m.material=ghostOK;m.castShadow=false;m.receiveShadow=false;}});return o;}
function ghostState(o,ok){if(o)o.traverse(m=>{if(!m.isMesh)return;if(m.userData.leaf)m.material.color.setHex(ok?0x7dffae:0xff7a7a);else m.material=ok?ghostOK:ghostBad;});}
function setHL(i0,j0,w,h,ok,y){if(y===undefined){let m=0;for(let j=j0;j<j0+h;j++)for(let i=i0;i<i0+w;i++)if(inB(i,j))m=Math.max(m,CENV[ti(i,j)]);y=.25+m;}hl.visible=true;hl.position.y=y;hl.scale.set(w*T,h*T,1);hl.position.x=tc(i0)+(w-1)*T/2;hl.position.z=tc(j0)+(h-1)*T/2;hl.material.color.setHex(ok?0x44ff88:0xff4d4d);}

/* ================= camera ================= */
const CAM={x:tc(GI),z:tc(N-11),yaw:0,yawT:0,pitch:.9,dist:100,distT:100,follow:null};
function camPan(dx,dy){const s=CAM.dist*.0017,sy=Math.sin(CAM.yaw),cy=Math.cos(CAM.yaw);CAM.x-=(cy*dx)*s;CAM.z-=(-sy*dx)*s;CAM.x+=(-sy*dy)*s;CAM.z+=(-cy*dy)*s;CAM.follow=null;}
function camUpdate(rdt){const k=1-Math.exp(-rdt*8);CAM.yaw+=(CAM.yawT-CAM.yaw)*k;CAM.dist+=(CAM.distT-CAM.dist)*k;
 let px=0,py=0;if(KEYS.has('KeyA')||KEYS.has('ArrowLeft'))px-=1;if(KEYS.has('KeyD')||KEYS.has('ArrowRight'))px+=1;if(KEYS.has('KeyW')||KEYS.has('ArrowUp'))py-=1;if(KEYS.has('KeyS')||KEYS.has('ArrowDown'))py+=1;
 if(px||py)camPan(-px*rdt*700,-py*rdt*700);
 if(CAM.follow){const g=CAM.follow;if(g.state==='gone')CAM.follow=null;else{CAM.x+=(g.x-CAM.x)*k;CAM.z+=(g.z-CAM.z)*k;}}
 CAM.x=clamp(CAM.x,-HALF-30,HALF+30);CAM.z=clamp(CAM.z,-HALF-30,HALF+40);
 const cp=Math.cos(CAM.pitch),sp=Math.sin(CAM.pitch);
 camera.position.set(CAM.x+Math.sin(CAM.yaw)*cp*CAM.dist,sp*CAM.dist,CAM.z+Math.cos(CAM.yaw)*cp*CAM.dist);camera.lookAt(CAM.x,0,CAM.z);
 sky.position.copy(camera.position);
 const span=clamp(CAM.dist*.85,45,140);sun.position.set(CAM.x+70,130,CAM.z+50);sun.target.position.set(CAM.x,0,CAM.z);
 const sc=sun.shadow.camera;if(Math.abs(sc.right-span)>6){sc.left=-span;sc.right=span;sc.top=span;sc.bottom=-span;sc.updateProjectionMatrix();}}
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),gPlane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hitV=new THREE.Vector3();
function groundAt(cx,cy){ndc.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(ndc,camera);if(!ray.ray.intersectPlane(gPlane,hitV))return null;
 // on a hill, take the first hill face the ray meets on its way down to the ground
 if(!S.under&&HILLS.max>0){const o=ray.ray.origin,d=ray.ray.direction;if(d.y<-1e-4){const t0=Math.max(0,(HILLS.max+.5-o.y)/d.y),t1=-o.y/d.y,st=.35/Math.max(.2,Math.hypot(d.x,d.z));
  for(let t=t0;t<t1;t+=st){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t,i=toTile(x),j=toTile(z);if(!inB(i,j))continue;if(y<=surfAt(x,z)){hitV.set(x,y,z);break;}}}}
 return hitV;}

/* ================= sound ================= */
let AC=null;
addEventListener('pointerdown',()=>S.gest=true,{capture:true});addEventListener('keydown',()=>S.gest=true,{capture:true});
function sfx(type){if(S.muted||!S.gest)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}const a=AC,t=a.currentTime;
 const tone=(f1,f2,dur,typ='sine',vol=.12,dl=0)=>{const o=a.createOscillator(),g=a.createGain();o.type=typ;o.frequency.setValueAtTime(f1,t+dl);o.frequency.exponentialRampToValueAtTime(f2,t+dl+dur);g.gain.setValueAtTime(vol,t+dl);g.gain.exponentialRampToValueAtTime(.0008,t+dl+dur);o.connect(g);g.connect(a.destination);o.start(t+dl);o.stop(t+dl+dur+.02);};
 if(type==='build'){tone(300,140,.14,'triangle',.16);tone(600,500,.06,'sine',.05);}
 else if(type==='click')tone(720,640,.05,'sine',.06);
 else if(type==='err'){tone(170,150,.09,'square',.05);tone(150,130,.1,'square',.05,.11);}
 else if(type==='cash'){tone(1320,1320,.08,'sine',.07);tone(1760,1760,.14,'sine',.07,.07);}
 else if(type==='bull'){tone(140,45,.25,'sawtooth',.08);}
 else if(type==='done'){[523,659,784,1046].forEach((f,i)=>tone(f,f,.16,'triangle',.09,i*.09));}
 else if(type==='bad'){tone(392,262,.35,'triangle',.1);}}
