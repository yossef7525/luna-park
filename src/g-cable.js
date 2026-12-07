/* ================= the cable car ================= */
// A long ride, 3×11 tiles: a valley station at the gate end, two towers, and a mountain station on a rocky
// outcrop at the far end. Ten cabins circle on the cable loop: they creep round while riders board and run at
// speed during the ride. Helpers private to this file start with cc.
const CC={R:2.4,PH:1.1,HC:4.28,ZV:17.0,ZVX:10.6,HM:8.4,ZMC:-16.6,ZW:-17.2,ZMX:-12.2,ZT:[3.6,-4.4]};
CC.DT2=CC.HM+.55;CC.HC2=CC.DT2+3.2;
// the cable's supports, from the valley wheel to the mountain wheel: level inside the stations, over two towers between
CC.SUP=(()=>{const s=(CC.HC2-CC.HC)/(CC.ZVX-CC.ZMX),y=z=>CC.HC+(CC.ZVX-z)*s+.45;
 return [[CC.ZV,CC.HC,0],[CC.ZVX,CC.HC,0],[CC.ZT[0],y(CC.ZT[0]),.18],[CC.ZT[1],y(CC.ZT[1]),.18],[CC.ZMX,CC.HC2,.18],[CC.ZW,CC.HC2,0]];})();
function ccCableY(z){const P=CC.SUP;for(let n=1;n<P.length;n++){const [za,ya]=P[n-1],[zb,yb,sag]=P[n];if(z<=za&&z>=zb){const t=(za-z)/(za-zb);return ya+(yb-ya)*t-sag*4*t*(1-t);}}
 return z>P[0][0]?CC.HC:CC.HC2;}
// the loop the grips follow: up on +x, round the mountain wheel, down on -x, round the valley wheel
const CCLOOP=(()=>{const {R,ZV,ZW,HC,HC2}=CC,V=THREE.Vector3,P=[],n=Math.round((ZV-ZW)/.25);
 for(let k=0;k<=n;k++){const z=ZV-(ZV-ZW)*k/n;P.push(new V(R,ccCableY(z),z));}
 for(let k=1;k<=24;k++){const a=k/24*Math.PI;P.push(new V(R*Math.cos(a),HC2,ZW-R*Math.sin(a)));}
 for(let k=1;k<=n;k++){const z=ZW+(ZV-ZW)*k/n;P.push(new V(-R,ccCableY(z),z));}
 for(let k=1;k<24;k++){const a=k/24*Math.PI;P.push(new V(-R*Math.cos(a),HC,ZV+R*Math.sin(a)));}
 const cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+P[i].distanceTo(P[i-1]));
 return {P,cum,len:cum[cum.length-1]+P[0].distanceTo(P[P.length-1])};})();
function ccAt(u,out){const {P,cum,len}=CCLOOP;u=((u%len)+len)%len;let lo=0,hi=P.length-1;
 if(u>=cum[hi]){lo=hi;}else while(hi-lo>1){const m=(lo+hi)>>1;if(cum[m]<=u)lo=m;else hi=m;}
 const a=P[lo],b=P[(lo+1)%P.length],seg=(lo===P.length-1?len:cum[lo+1])-cum[lo],t=seg>0?(u-cum[lo])/seg:0;
 out.set(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);return Math.atan2(b.x-a.x,b.z-a.z);}

// a cabin hanging below its grip (the local origin, on the cable): coloured body, window band, roof
const CCCAB={},CCGLASS=new THREE.BoxGeometry(1.6,.72,1.7).translate(0,-1.82,0);
function ccCabinGeo(c){if(CCCAB[c])return CCCAB[c];const dk=rkDk(c,.68),L=[];
 L.push([cbox(.28,.24,.56,.04),RK.dsteel,Mx(0,.02,0)],[cyl(.08,.08,.3,8),RK.steel,Mx(0,.16,0,0,1,1,1,0,Math.PI/2)],
  [cbox(.14,.12,.3,.03),RK.dsteel,Mx(0,-.16,0)],bm([0,-.2,0],[0,-1.14,0],.055,RK.dsteel,6),[box(1.0,.06,.07),RK.dsteel,Mx(0,-1.13,0)]);
 L.push([cbox(1.7,.92,1.8,.12),c,Mx(0,-2.66,0)],[cbox(1.5,.1,1.6,.03),dk,Mx(0,-3.13,0)],[box(1.74,.07,1.84),CREAM,Mx(0,-2.19,0)],
  [cbox(1.84,.2,1.94,.08),c,Mx(0,-1.36,0)],[cbox(1.22,.14,1.32,.05),CREAM,Mx(0,-1.21,0)],[box(.02,.74,.86),dk,Mx(.86,-2.63,0)],[box(.02,.74,.86),dk,Mx(-.86,-2.63,0)]);
 for(const sx of [-1,1])for(const sz of [-1,1])L.push([box(.09,.76,.09),dk,Mx(sx*.79,-1.82,sz*.84)]);
 return CCCAB[c]=vc(L);}
// a bull wheel: rim, spokes and hub, lying flat; the cable runs round its rim
function ccWheel(parent,y,z){const w=new THREE.Group();w.position.set(0,y,z);parent.add(w);const L=[];
 L.push([new THREE.TorusGeometry(CC.R,.13,6,40),RK.red,Mx(0,0,0,0,1,1,1,Math.PI/2)],[new THREE.TorusGeometry(CC.R+.06,.05,4,40),0x2b2b30,Mx(0,0,0,0,1,1,1,Math.PI/2)],[cyl(.42,.42,.42,10),RK.dsteel,Mx()]);
 for(let k=0;k<8;k++){const a=k/8*Math.PI*2;L.push(bm([Math.cos(a)*.38,0,Math.sin(a)*.38],[Math.cos(a)*(CC.R-.08),0,Math.sin(a)*(CC.R-.08)],.07,RK.yellow,5));}
 part(L,w);return w;}
// a gabled roof over a deck: w across, d along z, eaves at y0, ridge rise r
function ccRoof(L,G,cx,cz,w,d,y0,r,col){const a=Math.atan2(r,w/2),pw=Math.hypot(w/2,r)+.35;
 for(const s of [-1,1])L.push([box(pw,.2,d+.5),col,Mx(s*w/4,y0+r/2+.08,cz,0,1,1,1,0,-s*a)]);
 L.push([box(.46,.22,d+.6),CREAM,Mx(cx,y0+r+.16,cz)]);
 for(const s of [-1,1])L.push([box(.12,.28,d+.5),GOLD,Mx(s*(w/2+.2),y0-.02,cz)]);
 for(const ez of [cz-d/2-.18,cz+d/2+.18])L.push([cyl(1,1,.14,3),CREAM,Mx(cx,y0+r*.36,ez,0,(w+.2)/1.732,1,r*1.04/1.5,-Math.PI/2)]);
 L.push([cyl(.5,.5,.08,14),GOLD,Mx(cx,y0+r*.42,cz+d/2+.27,0,1,1,1,Math.PI/2)],[cyl(.36,.36,.1,14),RK.blue,Mx(cx,y0+r*.42,cz+d/2+.29,0,1,1,1,Math.PI/2)]);
 for(const s of [-1,1])lightLine(G,[s*(w/2+.22),y0-.2,cz-d/2],[s*(w/2+.22),y0-.2,cz+d/2],Math.round(d/1.1),.075);}
// a little pine: trunk and three cones
function ccPine(L,x,y,z,s=1){L.push([cyl(.12*s,.16*s,.9*s,6),0x7a5235,Mx(x,y+.45*s,z)]);
 [[1.15,1.5,1.2],[.9,1.3,2.05],[.6,1.1,2.8]].forEach(([r,h,yy],k)=>L.push([new THREE.ConeGeometry(r*s,h*s,7),[0x3f8a4e,0x4a9a55,0x56a85e][k],Mx(x,y+yy*s,z,k*.7)]));}

function mkCableCar(){const g=new THREE.Group(),A=[],AG=[],{R,PH,HC,ZV,HM,ZMC,ZW,DT2,HC2}=CC;
 /* ---- the valley station: a raised deck under a gabled roof, the bull wheel turning above the deck ---- */
 const DZ=15.6,DD=10.2;
 A.push([cbox(11.8,.24,DD+.9,.06),RK.kick,Mx(0,.12,DZ)],[cbox(11.2,PH-.2,DD,.08),RK.stone,Mx(0,.2+(PH-.2)/2,DZ)],[box(10.9,.06,DD-.3),0xc89a62,Mx(0,PH,DZ)]);
 for(const s of [-1,1])A.push([box(.05,.06,DD),GOLD,Mx(s*5.62,PH-.06,DZ)]);A.push([box(11.24,.06,.05),GOLD,Mx(0,PH-.06,DZ+DD/2)]);
 steps(A,0,0,21.98,0,2.6,4,PH/4,.32,RK.stone2);for(const sx of [-1,1])A.push([cbox(.26,PH+.3,1.3,.04),RK.stone,Mx(sx*1.45,(PH+.3)/2,21.3)],[sph(.11,8,6),GOLD,Mx(sx*1.45,PH+.38,21.6)]);
 const zb=DZ-DD/2+.2,zf=DZ+DD/2-.2;
 for(const s of [-1,1]){railLine(A,[s*5.35,PH,zb],[s*5.35,PH,zf],.95,RK.white);railLine(A,[s*5.35,PH,zf],[s*1.55,PH,zf],.95,RK.white);railLine(A,[s*5.35,PH,zb],[s*3.75,PH,zb],.95,RK.white);}
 railLine(A,[-1.0,PH,zb],[1.0,PH,zb],.95,RK.white);
 const HR=7.0;for(const s of [-1,1])for(const z of [zb+.1,DZ,zf-.1]){A.push([box(.26,HR-PH,.26),CREAM,Mx(s*5.15,(HR+PH)/2,z)],[cbox(.42,.2,.42,.04),GOLD,Mx(s*5.15,HR-.1,z)],[cbox(.4,.16,.4,.04),RK.stone2,Mx(s*5.15,PH+.08,z)]);}
 for(const z of [zb+.1,zf-.1])A.push([box(10.3,.26,.3),CREAM,Mx(0,HR-.13,z)]);
 ccRoof(A,AG,0,DZ,11.8,DD+.4,HR,1.6,RK.red);
 // the drive: a shaft from the roof down to the bull wheel, a motor house above it
 A.push([cyl(.2,.2,HR-HC,8),RK.dsteel,Mx(0,(HR+HC)/2,ZV)],[cbox(1.7,1.0,1.4,.06),RK.white,Mx(0,5.75,ZV)],[box(1.74,.12,1.44),RK.blue,Mx(0,5.35,ZV)],[box(1.2,.4,2.6),RK.dsteel,Mx(0,HR-.36,ZV)]);
 rkBooth(A,AG,-4.35,19.3,0,RK.red,1,PH);
 for(const sx of [-1,1])lampPost(A,AG,sx*5.7,0,21.6,2.9);
 flagPole(A,0,HR+1.75,zf+.35,1.5,RK.blue);flagPole(A,0,HR+1.75,zb-.35,1.5,RK.yellow,Math.PI);
 const wV=ccWheel(g,HC,ZV);
 /* ---- two towers between the stations ---- */
 for(const zt of CC.ZT){const y=ccCableY(zt),top=y+.78;
  A.push([cbox(1.7,.5,1.7,.06),RK.stone,Mx(0,.25,zt)],[cyl(.52,.66,.3,10),RK.dsteel,Mx(0,.65,zt)],[cyl(.26,.44,top-.8,10),RK.steel,Mx(0,.8+(top-.8)/2,zt)]);
  A.push([cbox(6.5,.34,.52,.05),RK.yellow,Mx(0,top,zt)],[cbox(1.0,.9,.62,.05),RK.yellow,Mx(0,top-.32,zt)],[cbox(.5,.26,.5,.04),RK.dsteel,Mx(0,top+.3,zt)]);
  AG.push([BULB,0xff4a3d,Mx(0,top+.55,zt,0,.15)]);
  for(const s of [-1,1]){const x=s*R;A.push(bm([x,top-.16,zt],[x,y+.4,zt],.05,RK.dsteel,5),[cbox(.16,.12,1.7,.03),RK.dsteel,Mx(x,y+.36,zt)]);
   for(const dz of [-.6,-.2,.2,.6])A.push([cyl(.13,.13,.08,10),0x2b2b30,Mx(x,y+.2,zt+dz,0,1,1,1,0,Math.PI/2)]);}
  for(const s of [-1,1])A.push(bm([-.6,.9,zt+s*.08],[-.4,top-.5,zt+s*.08],.025,RK.yellow,4));
  for(let yy=1.3;yy<top-.6;yy+=.45){const f=(yy-.9)/(top-1.4);A.push([box(.03,.03,.2),RK.yellow,Mx(-.6+f*.2,yy,zt)]);}}
 /* ---- the mountain station on its rocky outcrop ---- */
 const RT=9.4/Math.SQRT2,RB=11.2/Math.SQRT2;
 A.push([cyl(RT,RB,HM,4),0x9c8f7d,Mx(0,HM/2,ZMC,Math.PI/4)],[cyl(RB*.99,RB*1.0,1.3,4),0x857a6b,Mx(0,.65,ZMC,Math.PI/4)],[cyl(RB-(RB-RT)*.5+.08,RB-(RB-RT)*.6+.12,.9,4),0x8b7f6f,Mx(0,HM*.55,ZMC,Math.PI/4)]);
 A.push([cbox(9.6,.26,9.6,.06),0x74b04c,Mx(0,HM+.04,ZMC)]);
 for(const [x,y,z,s,c] of [[-4.8,.7,-12.0,1.1,0x8d8a86],[4.8,.8,-11.6,1.1,0x9a948b],[-4.8,.9,-20.6,1.1,0x8d8a86],[4.9,.6,-20.8,.9,0x7f7a74],[2.2,.5,-11.0,.8,0x9a948b],[-2.6,.6,-11.2,.9,0x857f78],
  [-5.0,3.4,-16.0,.9,0x8a8073],[5.0,4.6,-15.2,.85,0x8a8073],[0,2.2,-10.95,.7,0x8d8a86],[-3.4,5.6,-11.6,.7,0x958a7a],[3.8,6.6,-11.7,.6,0x958a7a]])rkRock(A,x,y,z,s,c,x*1.7+z);
 for(const [x,z] of [[-4.9,-10.6],[4.9,-10.7]])ccPine(A,x,0,z,.85);
 ccPine(A,0,0,-1.0,1.0);ccPine(A,0,0,7.0,.8);
 for(const [x,z,s] of [[-.6,2.0,.45],[.7,-2.6,.4],[0,9.0,.4],[-.5,5.2,.35]])A.push([sph(s,7,5),0x5ea54f,Mx(x,s*.6,z,0,1,.7,1)]);
 const MZ=ZMC,MD=8.6;
 A.push([cbox(8.6,.4,MD,.06),RK.stone,Mx(0,HM+.35,MZ)],[box(8.3,.05,MD-.3),0xc89a62,Mx(0,DT2-.02,MZ)]);
 const mb=MZ-MD/2+.2,mf=MZ+MD/2-.2;
 for(const s of [-1,1]){railLine(A,[s*4.1,DT2,mb],[s*4.1,DT2,mf],.95,RK.white);railLine(A,[s*4.1,DT2,mf],[s*3.5,DT2,mf],.95,RK.white);}
 railLine(A,[-4.1,DT2,mb],[4.1,DT2,mb],.95,RK.white);railLine(A,[-1.25,DT2,mf],[1.25,DT2,mf],.95,RK.white);
 const HR2=DT2+5.6;for(const s of [-1,1])for(const z of [mb+.1,MZ,mf-.1])A.push([box(.24,HR2-DT2,.24),CREAM,Mx(s*3.95,(HR2+DT2)/2,z)],[cbox(.4,.18,.4,.04),GOLD,Mx(s*3.95,HR2-.09,z)]);
 for(const z of [mb+.1,mf-.1])A.push([box(7.9,.24,.28),CREAM,Mx(0,HR2-.12,z)]);
 ccRoof(A,AG,0,MZ,8.6,MD+.2,HR2,1.25,RK.red);
 A.push([cyl(.2,.2,HR2-HC2,8),RK.dsteel,Mx(0,(HR2+HC2)/2,ZW)],[cbox(1.5,.9,1.3,.06),RK.white,Mx(0,HC2+1.35,ZW)],[box(1.54,.12,1.34),RK.blue,Mx(0,HC2+.98,ZW)]);
 // a telescope and a bench at the back of the terrace
 A.push([cyl(.06,.08,1.0,6),RK.dsteel,Mx(3.3,DT2+.5,mb+.6)],[cyl(.11,.08,.62,8),GOLD,Mx(3.3,DT2+1.08,mb+.42,0,1,1,1,-1.15)],[cbox(1.5,.1,.42,.03),RK.wood,Mx(-2.9,DT2+.45,mb+.45)],[cbox(1.5,.42,.08,.03),RK.wood,Mx(-2.9,DT2+.72,mb+.25)]);
 for(const sx of [-1,1])A.push([box(.08,.42,.36),RK.dsteel,Mx(-2.9+sx*.62,DT2+.21,mb+.45)]);
 flagPole(A,0,HR2+1.4,mf+.3,1.4,RK.green);
 const wM=ccWheel(g,HC2,ZW);
 /* ---- the cable: up on +x, down on -x, sagging a little between supports ---- */
 const n=Math.round((ZV-ZW)/.9);
 for(const s of [-1,1])for(let k=0;k<n;k++){const z0=ZV-(ZV-ZW)*k/n,z1=ZV-(ZV-ZW)*(k+1)/n;A.push(r3Rod([s*R,ccCableY(z0),z0],[s*R,ccCableY(z1),z1],.045,0x2b2b30,4));}
 part(A,g);glow(AG,g);
 /* ---- ten cabins, two riders in each, facing each other ---- */
 const NC=10,cabs=[];
 for(let k=0;k<NC;k++){const m=new THREE.Mesh(ccCabinGeo(PAL[k%8]),VCM);m.castShadow=m.receiveShadow=true;g.add(m);
  const gl=new THREE.Mesh(CCGLASS,R3GLASS);gl.castShadow=false;m.add(gl);
  seat(m,0,-2.55,-.5,0,.9);seat(m,0,-2.55,.5,Math.PI,.9);cabs.push(m);}
 const P=new THREE.Vector3();let u=0,v=0,t=0;
 const place=()=>{for(let k=0;k<NC;k++){const m=cabs[k],yaw=ccAt(u+k*CCLOOP.len/NC,P);m.position.copy(P);m.rotation.y=yaw;m.rotation.z=Math.sin(t*1.1+k*1.7)*.03*Math.min(1,v/2);}
  wV.rotation.y=wM.rotation.y=u/R;};
 place();
 g.userData.anim=(dt,on,o)=>{const vt=on?2.6:(o&&o.status==='open'?.45:0);v+=(vt-v)*Math.min(1,dt*.9);u=(u+v*dt)%CCLOOP.len;t+=dt;place();};
 return g;}

RIDES_MORE.cablecar={n:_t('הרכבל','Cable Car'),s:3,w:3,l:11,cost:5200,price:7,cap:20,dur:60,ex:4.4,in:.9,na:.3,up:110,mk:mkCableCar,d:_t('קרונות תלויים עד תחנת ההר','Hanging cars up to the hill station'),cat:'family'};
