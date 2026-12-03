import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/* ================= constants & helpers ================= */
const $=id=>document.getElementById(id);
const N=40, T=4, HALF=N*T/2, GI=20, MONTH=80;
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
const fmt=n=>Math.round(n).toLocaleString('he-IL');
const hash=k=>{const x=Math.sin(k*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const css=c=>'#'+c.toString(16).padStart(6,'0');
const TY={GRASS:0,PATH:1,RIDE:2,STALL:3,GATE:4,SCEN:5,PARK:6,TRACK:7,WATER:8,DECK:9};
const MONTHS=['ניסן','אייר','סיוון','תמוז','אב','אלול','תשרי','חשוון','כסלו','טבת','שבט','אדר'];
const PARK_K=ti(GI,N-1);

const G={type:new Uint8Array(N*N),own:new Int32Array(N*N).fill(-1),add:new Uint8Array(N*N),scen:new Uint8Array(N*N),rot:new Uint8Array(N*N),litter:new Float32Array(N*N),bin:new Float32Array(N*N),wet:new Uint8Array(N*N),h:new Uint8Array(N*N)};
const BEAUTY=new Float32Array(N*N);
const TRK=Array.from({length:N*N},()=>[]);
const OBJ=new Map(); let NID=1;
const mkFin=()=>({rides:0,food:0,entry:0,wages:0,upkeep:0,build:0,stock:0});
const S={mode:'load',money:20000,sandbox:false,speed:1,time:0,month:0,year:1,monthT:0,rating:500,entry:0,parkOpen:true,name:'מלך הלונה פארק',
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
scene.fog=new THREE.Fog(0xd6edfc,280,700);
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
const paveT=canvasTex(128,128,(x,w,h)=>{x.fillStyle='#a8977a';x.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let c=-1;c<5;c++){const x0=c*32+(r%2)*16;x.fillStyle=`hsl(${32+Math.random()*8},${26+Math.random()*12}%,${62+Math.random()*9}%)`;x.fillRect(x0+1.5,r*32+1.5,29,29);}});
const stripeC={};
function stripeTex(c1,c2,n){const k=c1+c2+n;return stripeC[k]||(stripeC[k]=canvasTex(256,32,x=>{for(let i=0;i<n;i++){x.fillStyle=i%2?c2:c1;x.fillRect(i*256/n,0,256/n+1,32);}}));}
const signC={};
function signTex(text,bg='#e8433f',fg='#ffffff'){const k=text+bg+fg;if(signC[k])return signC[k];return signC[k]=canvasTex(512,128,(x,w,h)=>{rr(x,5,5,w-10,h-10,28);x.fillStyle=bg;x.fill();x.lineWidth=8;x.strokeStyle='#2a2140';x.stroke();x.fillStyle=fg;x.font='62px "Secular One", Rubik, sans-serif';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillText(text,w/2,h/2+5,w-50);});}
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
GEO.curb=vc([[box(T,.26,.22),0xd9d1c0,Mx(0,0,0)]]);
GEO.litter=vc([[box(.32,.05,.24),0xffffff,Mx(0,.16,0)]]);


/* ================= realistic trees: bark trunks + alpha-tested leaf-card crowns ================= */
function leafTexture(kind){return canvasTex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);const r=seeded(kind==='oak'?3:kind==='pine'?9:21);
 if(kind==='oak'){for(let k=0;k<260;k++){const a=r()*Math.PI*2,d=Math.pow(r(),.55)*106,cx=128+Math.cos(a)*d,cy=128+Math.sin(a)*d;x.save();x.translate(cx,cy);x.rotate(r()*Math.PI*2);
   x.fillStyle=`hsl(${86+r()*34},${40+r()*28}%,${22+r()*26}%)`;x.beginPath();x.ellipse(0,0,10+r()*6,5+r()*3,0,0,Math.PI*2);x.fill();
   x.strokeStyle='rgba(18,38,10,.4)';x.lineWidth=1.2;x.beginPath();x.moveTo(-10,0);x.lineTo(10,0);x.stroke();x.restore();}}
 else if(kind==='pine'){x.lineCap='round';for(let k=0;k<520;k++){const t=6+r()*244,s=r()<.5?-1:1,len=(1-t/270)*92+16,ang=s*(.35+r()*.75);
   x.strokeStyle=`hsl(${108+r()*30},${36+r()*22}%,${33+r()*20}%)`;x.lineWidth=2+r()*1.6;x.beginPath();x.moveTo(t,128+(r()-.5)*8);x.lineTo(t+Math.cos(ang)*len*.45,128+Math.sin(ang)*len*.5);x.stroke();}
  x.strokeStyle='#4a3220';x.lineWidth=5;x.beginPath();x.moveTo(0,128);x.lineTo(236,128);x.stroke();}
 else{x.lineCap='round';x.strokeStyle='#8a7a3a';x.lineWidth=6;x.beginPath();x.moveTo(0,128);x.quadraticCurveTo(128,124,256,128);x.stroke();
  for(let t=6;t<250;t+=4){const len=Math.sin(Math.PI*Math.min(1,(t+20)/270))*104+8;for(const s of [-1,1]){x.strokeStyle=`hsl(${88+r()*22},${44+r()*20}%,${33+r()*16}%)`;x.lineWidth=3.5;x.beginPath();x.moveTo(t,128);x.quadraticCurveTo(t+len*.3,128+s*len*.45,t+len*.5,128+s*len*.95);x.stroke();}}}});}
class CardGeo{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];}
 quad(P,UV,Nn,C){const b=this.p.length/3;for(let k=0;k<4;k++){this.p.push(...P[k]);this.n.push(...Nn[k]);this.u.push(...UV[k]);this.c.push(...C[k]);}this.i.push(b,b+1,b+2,b,b+2,b+3);}
 geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.i);g.computeBoundingSphere();return g;}}
const v3=(a)=>new THREE.Vector3(...a);
function normOut(p,c,up=.6){const v=new THREE.Vector3(p[0]-c[0],p[1]-c[1]+up,p[2]-c[2]).normalize();return [v.x,v.y,v.z];}
function bentTrunk(h,r0,r1,bend,col,seg=7,rings=6){const g=new THREE.CylinderGeometry(r1,r0,h,seg,rings);g.translate(0,h/2,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)+Math.sin(y*.55)*bend);p.setZ(i,p.getZ(i)+Math.sin(y*.37+1)*bend*.6);}g.computeVertexNormals();return [g,col];}
function buildOak(){const r=seeded(31),cg=new CardGeo(),lobes=[[0,4.5,0,2.3,1.9],[1.3,4.0,.6,1.6,1.4],[-1.2,4.1,-.5,1.7,1.4],[.2,5.4,-.3,1.5,1.2],[-.4,3.8,1.2,1.4,1.2]];
 for(const [lx,ly,lz,rx,ry] of lobes){const n=Math.round(rx*rx*7);for(let k=0;k<n;k++){const th=r()*Math.PI*2,ph=Math.acos(2*r()-1),rr=.5+.5*Math.sqrt(r());const p=[lx+Math.sin(ph)*Math.cos(th)*rx*rr,ly+Math.cos(ph)*ry*rr,lz+Math.sin(ph)*Math.sin(th)*rx*rr];
   const s=(.75+r()*.45)*.95;const nn=v3([r()-.5,r()-.5,r()-.5]).normalize();const U=new THREE.Vector3().crossVectors(nn,Math.abs(nn.y)<.9?new THREE.Vector3(0,1,0):new THREE.Vector3(1,0,0)).normalize().multiplyScalar(s),V=new THREE.Vector3().crossVectors(nn,U).normalize().multiplyScalar(s);
   const P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[p[0]+U.x*a+V.x*b,p[1]+U.y*a+V.y*b,p[2]+U.z*a+V.z*b]);
   const C=P.map(q=>{const t=clamp((q[1]-2.6)/3.6,0,1)*(.6+.4*rr);const b=.5+.62*t;return [b*.92,b,b*.8];});
   cg.quad(P,[[0,0],[1,0],[1,1],[0,1]],P.map(q=>normOut(q,[lx,ly-.4,lz])),C);}}
 const T=[bentTrunk(3.9,.3,.13,.1,0x5e4330)];
 for(const [a,y,l] of [[.4,2.6,1.6],[2.5,2.9,1.5],[4.3,3.1,1.4],[1.4,3.4,1.2]])T.push(bm([0,y,0],[Math.cos(a)*l,y+l*.8,Math.sin(a)*l],.07,0x5e4330,5));
 for(const [lx,ly,lz,rx,ry] of lobes)T.push([new THREE.IcosahedronGeometry(1,1),0x2a5220,Mx(lx,ly-.1,lz,0,rx*.62,ry*.6,rx*.62)]);
 return {trunk:vc(T),leaf:cg.geo()};}
function buildPine(){const r=seeded(57),cg=new CardGeo(),top=7.0;
 for(let y=1.5,ti=0;y<top;y+=.42,ti++){const L=(1-(y-1.5)/(top-1.2))*2.2+.3,n=y<top-1?8:5;for(let k=0;k<n;k++){const a=k/n*Math.PI*2+ti*.7+r()*.3,dir=new THREE.Vector3(Math.cos(a)*Math.cos(.38),-Math.sin(.38),Math.sin(a)*Math.cos(.38));
   const side=new THREE.Vector3().crossVectors(dir,new THREE.Vector3(0,1,0)).normalize();const W=side.clone().multiplyScalar(L*.5+.2);if(k%2)W.addScaledVector(new THREE.Vector3(0,1,0),.35*L).normalize().multiplyScalar(L*.5+.2);
   const o=[0,y,0],tip=[dir.x*L,y+dir.y*L,dir.z*L];const P=[[o[0]-W.x*.25,o[1]-W.y*.25,o[2]-W.z*.25],[tip[0]-W.x,tip[1]-W.y,tip[2]-W.z],[tip[0]+W.x,tip[1]+W.y,tip[2]+W.z],[o[0]+W.x*.25,o[1]+W.y*.25,o[2]+W.z*.25]];
   const dk=.8+.38*clamp((y-1.5)/5,0,1);const C=[[dk*.82,dk*.85,dk*.8],[dk,dk*1.02,dk*.9],[dk,dk*1.02,dk*.9],[dk*.82,dk*.85,dk*.8]];
   cg.quad(P,[[0,0],[1,0],[1,1],[0,1]],P.map(q=>normOut(q,[0,y-.6,0],.9)),C);}}
 const T=[bentTrunk(top,.24,.05,.03,0x6a4228,7,5),[new THREE.ConeGeometry(1.5,4.6,9),0x2c5532,Mx(0,4.0,0)],[new THREE.ConeGeometry(1.0,2.4,8),0x33613a,Mx(0,5.9,0)]];
 return {trunk:vc(T),leaf:cg.geo()};}
function buildPalm(){const r=seeded(77),cg=new CardGeo(),T=[],pts=[];
 for(let k=0;k<=12;k++){const t=k/12;pts.push([Math.sin(t*1.4)*.9,t*6.2,0]);}
 for(let k=0;k<12;k++){const a=pts[k],b=pts[k+1];const e=bm(a,b,.22-k*.008,k%2?0x8a6b45:0x7a5c3a,8);T.push(e);T.push([new THREE.TorusGeometry(.2-k*.008,.035,4,10),0x5e4530,Mx(b[0],b[1],b[2],0,1,1,1,Math.PI/2)]);}
 const tp=pts[12];for(let k=0;k<4;k++){const a=k*1.7;T.push([sph(.17,7,5),0x5a4020,Mx(tp[0]+Math.cos(a)*.25,tp[1]-.25,tp[2]+Math.sin(a)*.25)]);}
 for(let f=0;f<10;f++){const a=f/10*Math.PI*2+r()*.3,L=3.2+r()*.6,droop=1.7+r()*.8,dir=[Math.cos(a),0,Math.sin(a)],side=[-Math.sin(a),0,Math.cos(a)];const seg=6;
  for(let s=0;s<seg;s++){const P=[],UV=[];for(const [t,sd] of [[s/seg,-1],[(s+1)/seg,-1],[(s+1)/seg,1],[s/seg,1]]){const w=.75*Math.sin(Math.PI*Math.min(1,t*1.15+.08))+.06,hx=t*L,hy=t*1.0-droop*t*t;
    P.push([tp[0]+dir[0]*hx+side[0]*w*sd,tp[1]+hy+(sd>0?.05:-.05)*t,tp[2]+dir[2]*hx+side[2]*w*sd]);UV.push([t,sd<0?0:1]);}
   const C=P.map((q,i)=>{const b=.85+.35*UV[i][0];return [b*.95,b,b*.85];});cg.quad(P,UV,P.map(q=>normOut(q,[tp[0],tp[1]-1,tp[2]],1)),C);}}
 return {trunk:vc(T),leaf:cg.geo()};}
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
// fence around the park
(()=>{const L=[],gx=tc(GI);for(let k=0;k<=N*2;k++){const v=-HALF+k*2;for(const [x,z] of [[v,-HALF],[v,HALF],[-HALF,v],[HALF,v]]){if(z===HALF&&Math.abs(x-gx)<2.6)continue;L.push([cyl(.09,.11,1.25,6),0xfaf6ee,Mx(x,.62,z)]);}}
 for(const y of [.45,1.0]){L.push([box(N*T,.1,.08),0xfaf6ee,Mx(0,y,-HALF)],[box(.08,.1,N*T),0xfaf6ee,Mx(-HALF,y,0)],[box(.08,.1,N*T),0xfaf6ee,Mx(HALF,y,0)]);const a=gx-2.6+HALF,b=HALF-(gx+2.6);L.push([box(a,.1,.08),0xfaf6ee,Mx(-HALF+a/2,y,HALF)],[box(b,.1,.08),0xfaf6ee,Mx(HALF-b/2,y,HALF)]);}
 part(L,scene);})();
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
 for(let k=0;k<520;k++){const x=(r()-.5)*760,z=(r()-.5)*760;if(Math.abs(x)<HALF+8&&Math.abs(z)<HALF+8)continue;if(z>HALF-2&&z<HALF+18)continue;const s=.8+r()*.7,m=Mx(x,0,z,r()*6,s,s*(.85+r()*.4),s);(r()<.5?oak:pine).push(m);}
 new TreeInst('oak',oak.length).set(oak);new TreeInst('pine',pine.length).set(pine);
 const hg=new THREE.IcosahedronGeometry(1,1);for(let k=0;k<26;k++){const a=k/26*Math.PI*2+r()*.2,d=470+r()*170;hill.push(Mx(Math.cos(a)*d,-10,Math.sin(a)*d,r()*6,60+r()*70,22+r()*40,60+r()*70));}
 const hm=new Inst(hg,new THREE.MeshStandardMaterial({color:0x6aa055,flatShading:true,roughness:1}),hill.length,false);hm.set(hill);})();

/* ================= instanced layers inside the park ================= */
const SCEN={oak:{n:'עץ רחב',e:'🌳',cost:30,b:2,clear:7},pine:{n:'אורן',e:'🌲',cost:30,b:2,clear:7},palm:{n:'דקל',e:'🌴',cost:45,b:3,clear:7},flowers:{n:'ערוגת פרחים',e:'🌷',cost:25,b:4,clear:3},hedge:{n:'שיח גזום',e:'🌿',cost:20,b:1,clear:3},fountain:{n:'מזרקה',e:'⛲',cost:320,b:9,clear:4}};
const SCEN_KEYS=Object.keys(SCEN);
const ADDS={bench:{n:'ספסל',e:'🪑',cost:40,i:1},bin:{n:'פח אשפה',e:'🗑️',cost:30,i:2},lamp:{n:'פנס רחוב',e:'💡',cost:35,i:3}};
const INS={slab:new Inst(GEO.slab,new THREE.MeshStandardMaterial({map:paveT,roughness:.9}),N*N),curb:new Inst(GEO.curb,VCM,N*N*4),bench:new Inst(GEO.bench,VCM,N*N),bin:new Inst(GEO.bin,VCM,N*N),lamp:new Inst(GEO.lamp,VCM,N*N),lampHead:new Inst(GEO.lampHead,M(0xfff4cc,{e:0xffd77a,ei:.9}),N*N,false),litter:new Inst(GEO.litter,VCM,3000,false)};
for(const k of ['flowers','hedge'])INS[k]=new Inst(GEO[k],VCM,N*N);for(const k of ['oak','pine','palm'])INS[k]=new TreeInst(k,N*N);
const FOUNT=new Map();
function mkFountain(){const g=new THREE.Group();part([[cyl(1.75,1.9,.6,16),0xd9d2c3,Mx(0,.3,0)],[cyl(.24,.32,1.7,8),0xd9d2c3,Mx(0,1.1,0)],[cyl(.85,.3,.38,12),0xd9d2c3,Mx(0,1.95,0)]],g);
 mesh(cyl(1.55,1.55,.06,16),M(0x59b3ea,{r:.15,e:0x1d5f8a,ei:.25}),0,.58,0,g,false);
 const sp=mesh(new THREE.ConeGeometry(.55,1.5,10,1,true),M(0xbfe6ff,{r:.1,t:.55,ds:true}),0,2.85,0,g,false);sp.rotation.x=Math.PI;g.userData.spray=sp;return g;}
function rebuildPaths(){const sl=[],cb=[],bn=[],bi=[],lp=[];
 for(let k=0;k<N*N;k++){const t=G.type[k];if(t!==TY.PATH&&t!==TY.PARK&&t!==TY.GATE)continue;const i=k%N,j=(k/N)|0,x=tc(i),z=tc(j);if(G.wet[k])continue;sl.push(Mx(x,.07,z));
  if(t!==TY.PATH)continue;
  let sd=-1;for(let d=0;d<4;d++){const a=i+DIRV[d][0],b=j+DIRV[d][1];const nt=inB(a,b)?G.type[b*N+a]:TY.GRASS;if(nt===TY.PATH||nt===TY.GATE||nt===TY.PARK||nt===TY.STALL||nt===TY.DECK)continue;if(sd<0)sd=d;cb.push(Mx(x+DIRV[d][0]*(T/2-.11),.13,z+DIRV[d][1]*(T/2-.11),d%2?Math.PI/2:0));}
  const a=G.add[k];if(!a)continue;if(sd<0)sd=(k*7)%4;const dx=DIRV[sd][0],dz=DIRV[sd][1];
  if(a===1)bn.push(Mx(x+dx*1.5,0,z+dz*1.5,Math.atan2(-dx,-dz)));
  else if(a===2)bi.push(Mx(x+dx*1.55+dz*1.1,0,z+dz*1.55+dx*1.1));
  else lp.push(Mx(x+dx*1.6-dz*1.45,0,z+dz*1.6-dx*1.45));}
 INS.slab.set(sl);INS.curb.set(cb);INS.bench.set(bn);INS.bin.set(bi);INS.lamp.set(lp);INS.lampHead.set(lp);rebuildDecks();S.dirtyPaths=false;}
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
function rebuildLitter(){const L=[],C=[];for(let k=0;k<N*N;k++){const v=G.litter[k];if(v<.3)continue;const n=Math.min(6,Math.ceil(v)),x=tc(k%N),z=tc((k/N)|0);for(let q=0;q<n;q++){const h=hash(k*13+q),h2=hash(k*7+q*3);L.push(Mx(x+(h-.5)*3.2,0,z+(h2-.5)*3.2,h*6));C.push(LITC[(q+k)%4]);}}INS.litter.set(L,C);S.dirtyLitter=false;}

/* ================= highlight & ghost ================= */
const hl=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0x44ff88,transparent:true,opacity:.38,depthWrite:false}));hl.rotation.x=-Math.PI/2;hl.position.y=.25;hl.visible=false;hl.renderOrder=2;scene.add(hl);
const hl2=new THREE.Mesh(new THREE.PlaneGeometry(T*.92,T*.92),new THREE.MeshBasicMaterial({color:0xffd23d,transparent:true,opacity:.55,depthWrite:false}));hl2.rotation.x=-Math.PI/2;hl2.position.y=.27;hl2.visible=false;hl2.renderOrder=2;scene.add(hl2);
const ghostOK=new THREE.MeshBasicMaterial({color:0x5dff9a,transparent:true,opacity:.45,depthWrite:false});
const ghostBad=new THREE.MeshBasicMaterial({color:0xff5a5a,transparent:true,opacity:.45,depthWrite:false});
function makeGhost(o){o.traverse(m=>{if(m.isMesh){m.material=ghostOK;m.castShadow=false;m.receiveShadow=false;}});return o;}
function ghostState(o,ok){if(o)o.traverse(m=>{if(!m.isMesh)return;if(m.userData.leaf)m.material.color.setHex(ok?0x7dffae:0xff7a7a);else m.material=ok?ghostOK:ghostBad;});}
function setHL(i0,j0,w,h,ok,y){if(y===undefined){let m=0;for(let j=j0;j<j0+h;j++)for(let i=i0;i<i0+w;i++)if(inB(i,j))m=Math.max(m,CENV[ti(i,j)]);y=.25+m;}hl.visible=true;hl.position.y=y;hl.scale.set(w*T,h*T,1);hl.position.x=tc(i0)+(w-1)*T/2;hl.position.z=tc(j0)+(h-1)*T/2;hl.material.color.setHex(ok?0x44ff88:0xff4d4d);}

/* ================= camera ================= */
const CAM={x:tc(GI),z:tc(29),yaw:0,yawT:0,pitch:.9,dist:100,distT:100,follow:null};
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
