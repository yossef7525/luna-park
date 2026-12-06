
/* ================= ponds, boardwalks, bridges and tunnels ================= */
const INS2={water:new Inst(new THREE.PlaneGeometry(T,T).rotateX(-Math.PI/2),WATERMAT,N*N,false),shore:new Inst(vc([[box(T,.34,.42),0xbdb3a2,Mx(0,0,0)]]),VCM,N*N*4)};
let DECK=null;
const WOOD=0xb5793f,WOOD2=0x9c6434,RAIL=0xfaf6ee,STONE=0x9a948a,STONE2=0x847a6c,TFLOOR=0xf0d9a8,TWALL=0xb0603e,TTRIM=0x7a4a32;
function slab(L,a,b,w,t,col,az){if(az?b[2]<a[2]:b[0]<a[0])[a,b]=[b,a];const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz)||.01,c=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
 if(az)L.push([box(w,t,len),col,Mx(c[0],c[1],c[2],0,1,1,1,-Math.asin(dy/len),0)]);else L.push([box(len,t,w),col,Mx(c[0],c[1],c[2],0,1,1,1,0,Math.asin(dy/len))]);}
// a box lying along tile edge d (d%2: edge runs along z)
function edgeBox(L,x,z,d,y0,h,w,col,len=T){const o=DIRV[d];L.push([d%2?box(w,h,len):box(len,h,w),col,Mx(x+o[0]*(T/2-w/2),y0+h/2,z+o[1]*(T/2-w/2))]);}
function rail(L,x,z,d,y){edgeBox(L,x,z,d,y+.9,.1,.1,RAIL);edgeBox(L,x,z,d,y+.42,.07,.07,RAIL);const o=DIRV[d],p=DIRV[(d+1)%4];for(const s of [-1.9,0,1.9])L.push([box(.12,1,.12),RAIL,Mx(x+o[0]*(T/2-.06)+p[0]*s,y+.5,z+o[1]*(T/2-.06)+p[1]*s)]);}
function pillar(L,k,lv,x,z,top){const t=G.type[k];if(G.h[k]>0&&G.h[k]>=top-.5)return;if(top<.4||(t!==TY.GRASS&&t!==TY.SCEN&&t!==TY.WATER))return;if(elsAt(k).some(([l,c])=>l<lv&&pTop(l,c)>=0))return;
 L.push([box(.6,top,.6),STONE,Mx(x,top/2,z)],[box(1.1,.25,1.1),STONE2,Mx(x,.12,z)]);}
// wooden boardwalk over a pond: a centre deck with an arm toward every path it meets
function boardwalk(L,k){const i=k%N,j=(k/N)|0,x=tc(i),z=tc(j),h=.5;
 const arms=[0,1,2,3].map(d=>{const a=i+DIRV[d][0],b=j+DIRV[d][1];if(!inB(a,b))return 0;const m=b*N+a;return walkN(m)?(G.type[m]===TY.PATH&&G.wet[m]?1:2):0;});
 if(!arms.some(a=>a))arms[0]=arms[2]=1;
 L.push([box(3,.2,3),WOOD,Mx(x,h-.1,z)],[box(.6,h,.6),0xbdb3a2,Mx(x,h/2,z)]);
 for(let d=0;d<4;d++){const o=DIRV[d],p=DIRV[(d+1)%4],az=d%2===0,A=(f,y,s)=>[x+o[0]*f+p[0]*s,y,z+o[1]*f+p[1]*s];
  if(arms[d]){const ey=arms[d]===2?.14:h;slab(L,A(1.5,h-.1,0),A(2,ey-.1,0),3,.2,WOOD,az);
   for(const s of [-1.42,1.42]){slab(L,A(1.5,h+1,s),A(2,ey+1,s),.08,.1,RAIL,az);L.push([box(.12,1,.12),RAIL,Mx(...A(1.92,ey+.5,s))]);}}
  else L.push([az?box(3,.1,.1):box(.1,.1,3),RAIL,Mx(...A(1.42,h+1,0))]);
  L.push([box(.14,1.05,.14),RAIL,Mx(...A(1.42,h+.52,1.42))]);}}
function drawEl(L,n,c){const k=n%NN,lv=nLv(n),i=k%N,j=(k/N)|0,x=tc(i),z=tc(j),tp=pTop(lv,c),y0=lv*LV,y1=tp*LV,under=lv<0;
 const linked=d=>{const h=exitH(c,lv,d);if(h<-90)return false;const a=i+DIRV[d][0],b=j+DIRV[d][1];return inB(a,b)&&linkAt(b*N+a,h,(d+2)%4)>=0;};
 if(c===1){
  if(!under){L.push([box(T,.26,T),WOOD,Mx(x,y0-.13,z)],[box(T-.5,.35,T-.5),WOOD2,Mx(x,y0-.43,z)]);for(let d=0;d<4;d++)if(!linked(d))rail(L,x,z,d,y0);pillar(L,k,lv,x,z,y0-.6);}
  else{L.push([box(T,.24,T),TFLOOR,Mx(x,y0-.12,z)]);for(let d=0;d<4;d++)if(!linked(d)){edgeBox(L,x,z,d,y0,LV,.32,TWALL);edgeBox(L,x,z,d,y0,.25,.4,TTRIM);}}
  return;}
 const s=c-2,o=DIRV[s],q=DIRV[(s+1)%4],az=s%2===0,A=(f,y,w)=>[x+o[0]*f+q[0]*w,y,z+o[1]*f+q[1]*w],yAt=f=>y0+(y1-y0)*(f/T+.5);
 if(!under){ // ramp up from the ground, or a sloped bridge
  slab(L,A(-T/2,y0-.13,0),A(T/2,y1-.13,0),T,.26,WOOD,az);
  for(const w of [-1,1]){const ww=w*(T/2-.06);slab(L,A(-T/2,y0+.9,ww),A(T/2,y1+.9,ww),.1,.1,RAIL,az);slab(L,A(-T/2,y0+.42,ww),A(T/2,y1+.42,ww),.07,.07,RAIL,az);
   for(const f of [-1.9,0,1.9])L.push([box(.12,1,.12),RAIL,Mx(...A(f,yAt(f)+.5,ww))]);}
  if(lv===0){const nS=8;for(let m=0;m<nS;m++){const f0=-T/2+T*m/nS,f1=f0+T/nS,top=yAt((f0+f1)/2)-.2;if(top<=.05)continue;L.push([az?box(T,top,f1-f0+.02):box(f1-f0+.02,top,T),m%2?WOOD2:WOOD,Mx(...A((f0+f1)/2,top/2,0))]);}}
  else pillar(L,k,lv,x,z,(y0+y1)/2-.6);
  return;}
 // tunnel: a sloped floor between two walls; the top piece is an open cut with a stone portal
 slab(L,A(-T/2,y0-.12,0),A(T/2,y1-.12,0),T,.24,TFLOOR,az);
 const open=tp>=0;
 for(const w of [-1,1]){const ww=w*(T/2-.16);
  if(open){const nS=6;for(let m=0;m<nS;m++){const f0=-T/2+T*m/nS,f1=f0+T/nS,fy=yAt(f0),hh=.35-fy;L.push([az?box(.32,hh,f1-f0+.01):box(f1-f0+.01,hh,.32),m%2?STONE2:STONE,Mx(...A((f0+f1)/2,fy+hh/2,ww))]);}
   L.push([az?box(.5,.2,T):box(T,.2,.5),STONE2,Mx(...A(0,.42,w*(T/2-.1)))]);}
  else slab(L,A(-T/2,y0+LV/2,ww),A(T/2,y1+LV/2,ww),.32,LV,TWALL,az);}
 if(open){const f=-T/2;for(const w of [-1,1])L.push([box(.6,y1-y0+1.1,.6),STONE2,Mx(...A(f,(y0+y1+1.1)/2,w*(T/2-.3)))]);
  L.push([az?box(T+.4,.8,.6):box(.6,.8,T+.4),STONE,Mx(...A(f,.5,0))],[az?box(T+.7,.22,.8):box(.8,.22,T+.7),STONE2,Mx(...A(f,1.0,0))]);}}
function rebuildDecks(){const wl=[],sl=[];
 for(let k=0;k<N*N;k++){if(G.type[k]!==TY.WATER&&!G.wet[k])continue;const i=k%N,j=(k/N)|0,x=tc(i),z=tc(j);wl.push(Mx(x,.1,z));
  for(let d=0;d<4;d++){const a=i+DIRV[d][0],b=j+DIRV[d][1];if(inB(a,b)){const n=b*N+a;if(G.type[n]===TY.WATER||G.wet[n])continue;}sl.push(Mx(x+DIRV[d][0]*(T/2-.21),.17,z+DIRV[d][1]*(T/2-.21),d%2?Math.PI/2:0));}}
 INS2.water.set(wl);INS2.shore.set(sl);
 if(DECK){scene.remove(DECK);DECK.geometry.dispose();DECK=null;}const L=[];
 for(let k=0;k<N*N;k++)if(G.type[k]===TY.PATH&&G.wet[k])boardwalk(L,k);
 for(let n=0;n<PE.length;n++)if(PE[n])drawEl(L,n,PE[n]);
 rebuildLawn();
 if(L.length){DECK=new THREE.Mesh(vc(L),VCM);DECK.castShadow=DECK.receiveShadow=true;scene.add(DECK);}}
// underground view: see-through lawn and paving, so tunnels and the people inside them show
function setUnder(on){S.under=on;for(const m of [lawn.material,...PAVES.map(p=>p.mat),HILLS.top.material,HILLS.wall.material]){m.transparent=on;m.opacity=on?.18:1;m.depthWrite=!on;m.needsUpdate=true;}const b=$('underB');if(b)b.classList.toggle('on',on);}

/* ================= 3D thumbnails for the palette ================= */
let TR=null;const THUMB={};
function thumbOf(key,mk){if(THUMB[key])return THUMB[key];try{
 if(!TR){const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(128,128,false);r.setPixelRatio(1);r.toneMapping=THREE.ACESFilmicToneMapping;r.outputColorSpace=THREE.SRGBColorSpace;
  const s=new THREE.Scene();s.add(new THREE.HemisphereLight(0xffffff,0x6b8a45,1.5));const d=new THREE.DirectionalLight(0xffffff,2.4);d.position.set(6,10,8);s.add(d);TR={r,s,c:new THREE.PerspectiveCamera(30,1,.1,800)};}
 const keep=SEATS,o=mk();SEATS=keep;TR.s.add(o);o.updateMatrixWorld(true);const bs=new THREE.Box3().setFromObject(o).getBoundingSphere(new THREE.Sphere()),dist=bs.radius/Math.sin(15*Math.PI/180)*.8;
 TR.c.position.copy(bs.center).addScaledVector(new THREE.Vector3(.75,.62,1).normalize(),dist);TR.c.lookAt(bs.center);TR.c.near=dist*.05;TR.c.far=dist*3;TR.c.updateProjectionMatrix();
 TR.r.render(TR.s,TR.c);THUMB[key]=TR.r.domElement.toDataURL();TR.s.remove(o);return THUMB[key];}catch(e){console.warn('thumb',e);return null;}}
function fillThumbs(root){const els=[...root.querySelectorAll('[data-th]')].filter(e=>!e.dataset.done);let i=0;
 const step=()=>{if(i>=els.length)return;const el=els[i++];const [kind,key]=el.dataset.th.split(':');const url=kind==='ride'&&RIDES[key]?thumbOf(el.dataset.th,RIDES[key].mk):kind==='scen'&&DECOR[key]?thumbOf(el.dataset.th,()=>mkDecor(key,true)):null;if(url){el.innerHTML=`<img src="${url}" alt="">`;el.dataset.done='1';}setTimeout(step,0);};step();}
