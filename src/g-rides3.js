/* ================= more rides, part 3 (family and thrill) ================= */
// Two-storey carousel, big observation wheel, motion simulator, paratrooper, double hammer and looping ship.
// Helpers private to this file start with r3 so they stay clear of the other ride files.
const R3GLASS=M(0xcfeeff,{r:.08,t:.3,ds:true});
const r3Up=new THREE.Vector3(0,1,0),r3Dn=new THREE.Vector3(0,-1,0),r3A=new THREE.Vector3(),r3B=new THREE.Vector3(),r3Q=new THREE.Quaternion();
// merge geometries that already carry vertex colours, each moved by its matrix
function r3Merge(items){const r=mergeGeometries(items.map(([geo,m])=>geo.clone().applyMatrix4(m)));r.computeBoundingSphere();return r;}
// a thin strut from a to b without end caps (half the triangles of bm) for lattices and cables
function r3Rod(a,b,r,c,seg=4){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b);return [cyl(r,r,va.distanceTo(vb),seg,true),c,new THREE.Matrix4().compose(va.clone().add(vb).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(r3Up,vb.clone().sub(va).normalize()),new THREE.Vector3(1,1,1))];}
// a hydraulic ram: a fat body of fixed length at a, a chrome rod reaching to b; returns set(a,b)
const R3RAMG={};
function r3Ram(parent,r=.14,len=.8,col=RK.yellow){const k='r'+r,G=R3RAMG[k]||(R3RAMG[k]=[cyl(r,r,1,8).translate(0,.5,0),cyl(r*.48,r*.48,1,6).translate(0,.5,0)]);
 const body=mesh(G[0],M(col,{r:.5}),0,0,0,parent),rod=mesh(G[1],M(0xdfe3ea,{r:.25,m:.6}),0,0,0,parent);body.scale.y=len;
 return (a,b)=>{r3B.subVectors(b,a);const d=Math.max(.01,r3B.length());r3B.divideScalar(d);r3Q.setFromUnitVectors(r3Up,r3B);for(const m of [body,rod]){m.position.copy(a);m.quaternion.copy(r3Q);}rod.scale.y=d;};}
// a powered pendulum (state s={th,w,loop}): pumps the swing higher, loops at about o.wt rad/s once it can clear the top, brakes back to rest
function r3Pend(s,dt,drive,o){const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;
 for(let i=0;i<n;i++){const E=.5*s.w*s.w+o.g*(1-Math.cos(s.th)),dir=s.w<0?-1:1;let tq;
  if(drive){if(!s.loop&&E>2.15*o.g)s.loop=true;tq=s.loop?o.c*(o.wt*dir-s.w):o.pump*dir;}
  else{s.loop=false;tq=-o.brake*s.w;}
  s.w+=(-o.g*Math.sin(s.th)+tq-.03*s.w)*h;s.th+=s.w*h;}
 if(s.th>Math.PI)s.th-=Math.PI*2;else if(s.th<-Math.PI)s.th+=Math.PI*2;
 if(!drive&&Math.abs(s.w)<.04&&Math.abs(s.th)<.03){s.w=0;s.th*=.9;}}

/* ---- the two-storey carousel ---- */
// scallops as six-sided discs hanging from the lower edge of a round band (cheaper than scallops() for long rings)
function r3Scallops(L,r,y,n,rad,cols){for(let k=0;k<n;k++){const a=(k+.5)/n*Math.PI*2;L.push([cyl(rad,rad,.05,6),cols[k%cols.length],Mx(Math.cos(a)*r,y,Math.sin(a)*r,Math.PI-a,1,1,1,0,Math.PI/2)]);}}
// a lighter galloping horse for the busy decks (same pose and pole spot as horseGeo in c-models.js)
const R3HORSE={};
function r3Horse(body,mane,saddle){const key=body+'|'+mane+'|'+saddle;if(R3HORSE[key])return R3HORSE[key];const dk=rkDk(body,.7),HF=0x3a3036,L=[
  [sph(1,7,5),body,Mx(0,0,0,0,.34,.36,.68)],[sph(1,6,4),body,Mx(0,.05,.42,0,.3,.33,.34)],bm([0,.2,.5],[0,.72,.78],.15,body,6),
  [cbox(.22,.24,.5,.05),body,Mx(0,.78,.94,0,1,1,1,.85)],[box(.19,.15,.16),dk,Mx(0,.6,1.12,0,1,1,1,.85)],
  [new THREE.ConeGeometry(.05,.17,3),body,Mx(.07,1.0,.8,0,1,1,1,-.3)],[new THREE.ConeGeometry(.05,.17,3),body,Mx(-.07,1.0,.8,0,1,1,1,-.3)],
  [box(.04,.04,.04),0x1a1a1a,Mx(.11,.86,.95)],[box(.04,.04,.04),0x1a1a1a,Mx(-.11,.86,.95)]];
 for(let i=0;i<3;i++){const t=i/2;L.push([new THREE.ConeGeometry(.085,.32,4),mane,Mx(0,.9-t*.52,.71-t*.28,0,1,1,1,-1.0)]);}
 L.push([new THREE.ConeGeometry(.11,.6,5),mane,Mx(0,-.28,-.98,0,1,1,1,Math.PI+.45)]);
 for(const [a,b,c] of [[[.13,-.18,.46],[.13,-.42,.78],[.13,-.68,.66]],[[-.13,-.18,.46],[-.13,-.5,.66],[-.13,-.8,.54]],[[.14,-.2,-.42],[.14,-.55,-.6],[.14,-.86,-.74]],[[-.14,-.2,-.42],[-.14,-.6,-.48],[-.14,-.9,-.6]]])
  L.push(bm(a,b,.075,body,4),bm(b,c,.06,body,4),[box(.12,.1,.13),HF,Mx(c[0],c[1]-.03,c[2])]);
 L.push([box(.5,.04,.62),GOLD,Mx(0,.355,-.04)],[box(.44,.1,.46),saddle,Mx(0,.4,-.04)],[box(.4,.13,.07),saddle,Mx(0,.49,-.26)],[box(.05,.2,.05),GOLD,Mx(.26,.2,-.02)],[box(.05,.2,.05),GOLD,Mx(-.26,.2,-.02)],
  bm([.1,.64,1.05],[.18,.47,.2],.012,GOLD,3),bm([-.1,.64,1.05],[-.18,.47,.2],.012,GOLD,3));
 return R3HORSE[key]=vc(L);}
// two decks of galloping horses round a mirrored drum, a spiral stair between them, scalloped and lit canopies
function mkDblCarousel(){const g=new THREE.Group(),B=[],BG=[],RD=0xd8433c,NB=0x2f5fb8,MI=0xa9dcef,DK=0xd9b98a,UF=4.0,UT=4.36,CL=8.2,top=rkBase(B,4,{col:0xeadcc2,rail:true});
 rkRings(B,top+.02,[7.2,6.98],[RD,0xeadcc2],40);
 rkBooth(B,BG,-6.45,6.45,-Math.PI/4,RD);lampPost(B,BG,6.85,0,-6.85,2.9);lampPost(B,BG,-6.85,0,-6.85,2.9);lampPost(B,BG,6.85,0,6.85,2.9);
 part(B,g);glow(BG,g);
 const rot=new THREE.Group();rot.position.y=top;g.add(rot);const R=[],GL=[];
 // lower deck
 R.push([cyl(6.75,6.75,.16,40),RK.wood,Mx(0,.08,0)],[band(6.79,.14,40),GOLD,Mx(0,.08,0)]);
 for(const r of [6.2,4.75])R.push([new THREE.TorusGeometry(r,.025,3,40),0x87552e,Mx(0,.165,0,0,1,1,1,Math.PI/2)]);
 // lower mirrored drum
 R.push([lathe([[2.32,.16],[2.32,.42],[2.12,.52],[2.0,.72],[0,.72]],16),RD,Mx()],[cyl(1.95,1.95,UF-.7,14),CREAM,Mx(0,(UF+.7)/2,0)]);
 for(let k=0;k<14;k++){const a=k/14*Math.PI*2,b=a+Math.PI/14;R.push([box(.6,2.4,.05),MI,Mx(Math.cos(a)*1.99,2.3,Math.sin(a)*1.99,outRY(a))],[box(.09,UF-.8,.09),GOLD,Mx(Math.cos(b)*2.0,(UF+.7)/2+.05,Math.sin(b)*2.0)]);
  GL.push([BULB,k%2?WARM:0xffd2f0,Mx(Math.cos(a)*2.03,3.72,Math.sin(a)*2.03,0,.07)]);}
 // a spiral stair climbs round the drum to a gap in the upper floor
 const NS=12,DA=.17,SR=2.68,RISE=(UT-.16)/NS;
 for(let k=0;k<NS;k++){const a=(k+.5)*DA,y=.16+(k+1)*RISE,c=Math.cos(a),s=Math.sin(a);R.push([box(.5,.1,.66),RK.wood,Mx(c*SR,y-.05,s*SR,outRY(a))],[cyl(.025,.025,.85,5),GOLD,Mx(c*(SR+.3),y+.42,s*(SR+.3))]);
  if(k<NS-1){const b=(k+1.5)*DA;R.push(bm([c*(SR+.3),y+.85,s*(SR+.3)],[Math.cos(b)*(SR+.3),y+RISE+.85,Math.sin(b)*(SR+.3)],.025,GOLD,5),bm([c*(SR+.28),y-.1,s*(SR+.28)],[Math.cos(b)*(SR+.28),y+RISE-.1,Math.sin(b)*(SR+.28)],.05,0x87552e,4));}}
 // the upper floor (with the stair gap), its ceiling ribs and the lit fascia between the decks
 const g1=4.6*DA,g2=NS*DA+.08;
 R.push([lathe([[3.05,UF],[6.15,UF],[6.15,UT],[3.05,UT],[3.05,UF]],40),DK,Mx()],[lathe([[1.6,UF],[3.05,UF],[3.05,UT],[1.6,UT],[1.6,UF]],12,Math.PI/2-g1,Math.PI*2-(g2-g1)),DK,Mx()]);
 for(let k=0;k<16;k++){const a=(k+.5)/16*Math.PI*2;if(a>g1-.15&&a<g2+.1){R.push([box(.1,.12,3.0),GOLD,Mx(Math.cos(a)*4.6,UF-.06,Math.sin(a)*4.6,outRY(a))]);continue;}R.push([box(.1,.12,4.1),GOLD,Mx(Math.cos(a)*4.05,UF-.06,Math.sin(a)*4.05,outRY(a))]);}
 panelRing(R,6.28,UF+.18,20,.95,[RD,CREAM],.1);R.push([band(6.36,.1,20),GOLD,Mx(0,UF-.3,0)],[band(6.36,.1,20),GOLD,Mx(0,UF+.66,0)]);
 for(let k=0;k<20;k++){const a=k/20*Math.PI*2;R.push([cyl(.22,.22,.05,6),k%2?NB:GOLD,Mx(Math.cos(a)*6.37,UF+.18,Math.sin(a)*6.37,Math.PI-a,1,1,1,0,Math.PI/2)]);}
 r3Scallops(R,6.26,UF-.36,32,.26,[CREAM,RD]);lightRing(GL,6.43,UF-.06,32,.085);lightRing(GL,6.43,UF+.42,32,.085,WARM,Math.PI/32);
 for(let k=0;k<10;k++){const a=(k+.5)/10*Math.PI*2,x=Math.cos(a)*6.08,z=Math.sin(a)*6.08;R.push([cyl(.07,.07,UF-.46,6),GOLD,Mx(x,(UF-.14)/2,z)],[cyl(.12,.13,.14,6),GOLD,Mx(x,.23,z)],[cyl(.12,.12,.12,6),GOLD,Mx(x,UF-.36,z)]);}
 rkRailRing(R,5.96,UT,.8,32,0xf6efe0);lightRing(GL,3.4,UF-.14,14,.09);lightRing(GL,4.0,CL-.14,14,.09,WARM,.2);
 // upper mirrored drum
 R.push([cyl(1.72,1.72,CL-UT,12),CREAM,Mx(0,(CL+UT)/2,0)],[lathe([[1.95,UT],[1.95,UT+.3],[1.75,UT+.42],[0,UT+.42]],16),NB,Mx()],[lathe([[1.75,CL-.4],[1.95,CL-.25],[1.95,CL],[0,CL]],16),NB,Mx()]);
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2+.1,b=a+Math.PI/12;R.push([box(.62,2.5,.05),MI,Mx(Math.cos(a)*1.76,(CL+UT)/2,Math.sin(a)*1.76,outRY(a))],[box(.09,CL-UT-.8,.09),GOLD,Mx(Math.cos(b)*1.78,(CL+UT)/2,Math.sin(b)*1.78)]);GL.push([BULB,k%2?0xffd2f0:WARM,Mx(Math.cos(a)*1.8,CL-.85,Math.sin(a)*1.8,0,.07)]);}
 // upper ceiling, rounding board, scallops and the big striped roof with a cupola
 R.push([cyl(6.2,6.2,.08,40),0xf4ead6,Mx(0,CL+.04,0)]);for(let k=0;k<16;k++){const a=k/16*Math.PI*2;R.push([box(.1,.14,4.2),0xe9dcc2,Mx(Math.cos(a)*4.0,CL-.05,Math.sin(a)*4.0,outRY(a))]);}
 panelRing(R,6.32,CL+.55,20,1.05,[NB,CREAM],.1);R.push([band(6.4,.1,20),GOLD,Mx(0,CL,0)],[band(6.4,.1,20),GOLD,Mx(0,CL+1.1,0)]);
 for(let k=0;k<20;k++){const a=k/20*Math.PI*2;R.push([cyl(.26,.26,.05,6),k%2?RD:GOLD,Mx(Math.cos(a)*6.41,CL+.55,Math.sin(a)*6.41,Math.PI-a,1,1,1,0,Math.PI/2)]);}
 r3Scallops(R,6.3,CL-.06,32,.28,[CREAM,NB]);lightRing(GL,6.47,CL+.2,32,.09,0xffd2f0);lightRing(GL,6.47,CL+.9,32,.09,WARM,Math.PI/32);
 stripedRoof(R,[[6.65,0],[5.3,.8],[3.7,1.6],[2.1,2.3],[.85,2.75]],20,[RD,CREAM],CL+1.12);R.push([band(6.66,.09,20),GOLD,Mx(0,CL+1.14,0)]);
 for(let k=0;k<10;k++){const a=k/10*Math.PI*2,x=Math.cos(a)*6.45,z=Math.sin(a)*6.45;R.push([sph(.13,6,4),GOLD,Mx(x,CL+1.32,z)],[new THREE.ConeGeometry(.08,.45,5),GOLD,Mx(x,CL+1.6,z)]);GL.push([BULB,WARM,Mx(x,CL+1.86,z,0,.07)]);}
 const CU=CL+3.87;R.push([cyl(.72,.76,.6,10),CREAM,Mx(0,CU+.3,0)],[band(.78,.07,10),GOLD,Mx(0,CU+.05,0)],[band(.74,.06,10),GOLD,Mx(0,CU+.58,0)]);
 for(let k=0;k<5;k++){const a=k/5*Math.PI*2;GL.push([box(.26,.34,.03),0xffe9a8,Mx(Math.cos(a)*.75,CU+.3,Math.sin(a)*.75,outRY(a))]);}
 stripedRoof(R,[[1.0,0],[.5,.45],[.08,.8]],10,[RD,CREAM],CU+.6);R.push([lathe([[.1,0],[.17,.12],[.06,.3],[.1,.4],[0,.55]],8),GOLD,Mx(0,CU+1.38,0)]);flagPole(R,0,CU+1.9,0,1.1,RD);lightRing(GL,.86,CU+.62,10,.07);
 // horses: four bobbing groups (one merged mesh each), on two rings below and one ring above
 const HC=[[0xf6f2ea,GOLD,0xd9363e],[0x8d5531,0x2b211c,0x2f6fd6],[0x34303a,0xf6f2ea,0xe0a526],[0xc9c3ba,0x5a5560,0x2a9d6a],[0xe6be6a,0xf6f2ea,0x8f5cf7],[0xf3c6d4,0xfff3dc,0x3a86ff]];
 const GR=[[],[],[],[]],SP=[[],[],[],[]];let hc=0;
 const pole=(x,z,y0,y1)=>R.push([cyl(.045,.045,y1-y0,6,true),GOLD,Mx(x,(y0+y1)/2,z)],[cyl(.09,.09,.08,6),GOLD,Mx(x,y0+.04,z)]);
 const horse=(a,r,y,s,grp,y0,y1)=>{const x=Math.cos(a)*r,z=Math.sin(a)*r,c=HC[hc++%6],m=Mx(x,y,z,Math.PI-a,s);pole(x,z,y0,y1);GR[grp].push([r3Horse(...c),m]);SP[grp].push([new THREE.Vector3(0,.47,-.04).applyMatrix4(m),Math.PI-a,.9*s]);};
 for(let k=0;k<12;k++)horse(k/12*Math.PI*2,5.5,1.55,1,k%4,.16,UF);
 for(let k=0;k<6;k++){const a=(k+.5)/6*Math.PI*2;if(k%3===1){const sp=chariot(R,Math.cos(a)*3.95,Math.sin(a)*3.95,Math.PI-a,k===1?0x3a86ff:RD);for(const v of sp)seat(rot,v.x,v.y,v.z,Math.PI-a,.9);}else horse(a,3.95,1.45,.88,(k+1)%4,.16,UF);}
 for(let k=0;k<8;k++)horse((k+.25)/8*Math.PI*2,4.45,UT+1.4,.92,(k+2)%4,UT,CL);
 part(R,rot);glow(GL,rot);
 const HM=GR.map((list,i)=>{const m=new THREE.Mesh(r3Merge(list),VCM);m.castShadow=m.receiveShadow=true;rot.add(m);for(const [v,ry,sc] of SP[i])seat(m,v.x,v.y,v.z,ry,sc);return m;});
 let w=0,t=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?.6:0,dt*.6);t+=dt;rot.rotation.y+=w*dt;const amp=w/.6;HM.forEach((m,i)=>m.position.y=Math.sin(t*2.3+i*Math.PI/2)*.3*amp);};
 return g;}

/* ---- the big observation wheel ---- */
// a closed capsule hanging from its pivot (origin), glass all round, two benches inside; one geometry per colour
const R3CAPG={},R3CAPGL=new THREE.CylinderGeometry(.92,.92,1.2,12,1,true).applyMatrix4(Mx(0,-1.85,0,0,1.35,1,1));
function r3CapsuleGeo(c){if(R3CAPG[c])return R3CAPG[c];const S=1.35,L=[],dk=rkDk(c,.72);
 L.push([lathe([[.001,-3.0],[.55,-2.98],[.84,-2.86],[.93,-2.62],[.93,-2.45],[0,-2.45]],12),c,Mx(0,0,0,0,S,1,1)],[cyl(.95,.95,.06,12,true),GOLD,Mx(0,-2.45,0,0,S,1,1)],[cyl(.95,.95,.12,12,true),dk,Mx(0,-2.78,0,0,S,1,1)],
  [lathe([[.93,-1.25],[.95,-1.18],[.82,-1.0],[.5,-.86],[.001,-.82]],12),c,Mx(0,0,0,0,S,1,1)],[cyl(.9,.9,.03,12),0xf4f1ea,Mx(0,-1.26,0,0,S,1,1)],[cyl(.96,.96,.06,12,true),GOLD,Mx(0,-1.25,0,0,S,1,1)],
  [cyl(.85,.85,.02,12),0x3b3550,Mx(0,-2.44,0,0,S,1,1)],[cyl(.07,.07,.82,6,true),RK.dsteel,Mx(0,-.41,0)],[box(.34,.2,.5),RK.dsteel,Mx(0,-.06,0)],[sph(.12,6,4),GOLD,Mx(0,-.72,0)]);
 for(let k=0;k<6;k++){const a=(k+.5)/6*Math.PI*2;L.push([cyl(.035,.035,1.2,4,true),dk,Mx(Math.cos(a)*.92*S,-1.85,Math.sin(a)*.92)]);}
 for(const s of [-1,1])L.push([box(.3,.3,1.1),0xf4f1ea,Mx(s*.8,-2.3,0)],[box(.08,.4,1.1),dk,Mx(s*.97,-2.05,0)]);
 return R3CAPG[c]=vc(L);}
// a 41 m wheel of eighteen glass capsules on two lattice A-frames, set across the diagonal of the plot; boarding decks at the bottom
function mkBigWheel(){const g=new THREE.Group(),B=[],BG=[],R=18.5,H=R+4.4,NC=18,WH=0xf3f1ec,top=rkBase(B,4,{col:0xe4ddd0});
 rkRings(B,top+.02,[3.6,3.3],[RK.blue,0xe4ddd0],32);
 rkBooth(B,BG,-6.45,6.45,-Math.PI/4,RK.blue);lampPost(B,BG,6.9,0,6.9,2.9);lampPost(B,BG,6.9,0,-6.9,2.9);lampPost(B,BG,-6.9,0,-6.9,2.9);
 part(B,g);glow(BG,g);
 // everything else lives in a frame turned 45 degrees: the wheel turns in its x-y plane, the axle runs along its z
 const F=new THREE.Group();F.rotation.y=Math.PI/4;g.add(F);const A=[],AG=[],PH=1.1,LY=top+.3;
 for(const s of [-1,1]){const tz=s*2.45;
  for(const e of [-1,1]){rkTruss(A,[e*5.8,LY,s*3.7],[e*.6,H-.5,tz],.85,WH,0,.075);A.push([cbox(1.3,.6,1.3,.06),RK.stone,Mx(e*5.8,LY,s*3.7)],[cyl(.5,.6,.25,8),RK.dsteel,Mx(e*5.8,LY+.4,s*3.7)]);
   lightLine(AG,[e*5.95,LY+1.2,s*4.25],[e*.85,H-1.4,s*2.95],15,.085);}
  for(const y of [8.5,15]){const t=(y-LY)/(H-.5-LY),x=5.8-5.2*t,z=s*(3.7-1.25*t);A.push(bm([-x,y,z],[x,y,z],.1,WH,6));}
  A.push([cbox(.5,.4,7.4,.05),WH,Mx(s*5.8,LY+.2,0)]);
  A.push([cbox(1.8,2.0,1.1,.08),RK.dsteel,Mx(0,H,tz)],[box(1.84,.12,1.14),GOLD,Mx(0,H+.7,tz)],[cyl(.62,.62,.3,12),GOLD,Mx(0,H,s*3.05,0,1,1,1,Math.PI/2)]);AG.push([sph(.22,8,6),0xff4a3d,Mx(0,H+1.15,tz)]);
  // boarding decks either side of the bottom capsule
  A.push([cbox(7.0,PH,2.0,.06),RK.stone2,Mx(0,top+PH/2,s*2.15)],[box(7.02,.06,2.02),GOLD,Mx(0,top+PH-.05,s*2.15)],[box(6.8,.03,1.8),0xc9d6e6,Mx(0,top+PH+.015,s*2.15)]);
  railLine(A,[-3.45,top+PH,s*3.08],[3.45,top+PH,s*3.08],.9,RK.white,1.15);for(const e of [-1,1])railLine(A,[e*3.45,top+PH,s*1.25],[e*3.45,top+PH,s*3.08],.9,RK.white,.9);
  steps(A,0,top,s*(3.15+4*.28),s>0?0:Math.PI,1.4,4,PH/4,.28,RK.stone2);
  for(const e of [-1,1])AG.push([sph(.14,8,6),WARM,Mx(e*3.45,top+PH+1.05,s*3.08)]);}
 A.push([cyl(.42,.42,6.4,12),RK.steel,Mx(0,H,0,0,1,1,1,Math.PI/2)]);
 part(A,F);glow(AG,F);
 // the wheel: blue outer rims, white lattice and tension spokes, a red-and-gold hub
 const wh=new THREE.Group();wh.position.y=H;F.add(wh);const W=[],WG=[],Ri=R-1.5,ZR=1.3;
 for(const z of [-ZR,ZR]){W.push([new THREE.TorusGeometry(R,.2,5,96),RK.blue,Mx(0,0,z)],[new THREE.TorusGeometry(Ri,.13,4,96),WH,Mx(0,0,z)]);
  for(let k=0;k<72;k++){const a=k/72*Math.PI*2,b=(k+.5)/72*Math.PI*2;W.push(r3Rod([Math.cos(a)*R,Math.sin(a)*R,z],[Math.cos(b)*Ri,Math.sin(b)*Ri,z],.05,WH,4));}
  for(let k=0;k<36;k++){const a=k/36*Math.PI*2,b=a+(z>0?.06:-.06);W.push(r3Rod([Math.cos(a)*1.3,Math.sin(a)*1.3,z*1.45],[Math.cos(b)*Ri,Math.sin(b)*Ri,z],.032,0xdfe3ea,3));}
  for(let k=0;k<54;k++){const a=(k+.25)/54*Math.PI*2;WG.push([BULB,[0xffb3de,WARM,0xa8dcff][k%3],Mx(Math.cos(a)*(R+.25),Math.sin(a)*(R+.25),z,0,.13)]);}
  for(let k=0;k<16;k++){const a=k/16*Math.PI*2;WG.push([BULB,WARM,Mx(Math.cos(a)*1.62,Math.sin(a)*1.62,z*1.42,0,.09)]);}}
 for(let k=0;k<NC;k++){const a=(k+.5)/NC*Math.PI*2,b=a+Math.PI/NC;W.push(bm([Math.cos(a)*R,Math.sin(a)*R,-ZR-.12],[Math.cos(a)*R,Math.sin(a)*R,ZR+.12],.09,RK.dsteel,6),r3Rod([Math.cos(b)*R,Math.sin(b)*R,-ZR],[Math.cos(b)*R,Math.sin(b)*R,ZR],.06,WH,5),r3Rod([Math.cos(b)*Ri,Math.sin(b)*Ri,-ZR],[Math.cos(b)*Ri,Math.sin(b)*Ri,ZR],.05,WH,5));}
 W.push([cyl(1.5,1.5,3.6,16),RK.red,Mx(0,0,0,0,1,1,1,Math.PI/2)],[lathe([[1.62,0],[1.2,.25],[.5,.42],[0,.45]],16),GOLD,Mx(0,0,1.8,0,1,1,1,Math.PI/2)],[lathe([[1.62,0],[1.2,.25],[.5,.42],[0,.45]],16),GOLD,Mx(0,0,-1.8,0,1,1,1,-Math.PI/2)]);
 for(const z of [-.9,.9])W.push([new THREE.TorusGeometry(1.52,.07,4,24),GOLD,Mx(0,0,z)]);
 part(W,wh);glow(WG,wh);
 const caps=[];for(let k=0;k<NC;k++){const a=(k+.5)/NC*Math.PI*2,m=new THREE.Mesh(r3CapsuleGeo(PAL[k%8]),VCM);m.position.set(Math.cos(a)*R,Math.sin(a)*R,0);m.castShadow=m.receiveShadow=true;wh.add(m);
  const gl=new THREE.Mesh(R3CAPGL,R3GLASS);gl.castShadow=false;m.add(gl);seat(m,.78,-2.15,0,-Math.PI/2,.85);if(k%2===0)seat(m,-.78,-2.15,0,Math.PI/2,.85);caps.push(m);}
 const st=Math.PI*2/NC;let w=0;
 g.userData.anim=(dt,on)=>{w=smooth(w,on?.15:0,dt*.35);wh.rotation.z+=w*dt;if(!on&&w<.03)wh.rotation.z=smooth(wh.rotation.z,Math.round(wh.rotation.z/st)*st,dt*.6);for(const m of caps)m.rotation.z=-wh.rotation.z;};
 return g;}

/* ---- the motion simulator ---- */
// a barrel-roofed hangar, open at the front; inside, a cabin of twelve seats rides six hydraulic legs
function mkMotionSim(){const g=new THREE.Group(),B=[],BG=[],RF=[],NV=0x2b3a67,TE=RK.teal,top=rkBase(B,2,{square:true,col:0xd5dbe6}),WX=3.35,Z0=-3.42,Z1=1.15,SY=top+2.4,RR=3.35,ZM=(Z0+Z1)/2,ZL=Z1-Z0;
 B.push([box(2*WX-.2,.03,ZL-.2),0x3b4256,Mx(0,top+.02,ZM)]);
 for(const sx of [-1,1]){const x=sx*WX;B.push([cbox(.24,SY-top,ZL,.05),CREAM,Mx(x,(SY+top)/2,ZM)],[box(.27,.42,ZL+.02),NV,Mx(x,top+.21,ZM)],[box(.27,.1,ZL+.02),GOLD,Mx(x,SY-.05,ZM)]);
  for(const z of [Z0+.16,ZM,Z1-.16])B.push([cbox(.34,SY-top,.32,.05),TE,Mx(x,(SY+top)/2,z)]);
  for(const z of [ZM-1.1,ZM+1.1])B.push([cyl(.36,.36,.06,12),NV,Mx(x+sx*.12,top+1.45,z,0,1,1,1,0,Math.PI/2)]),BG.push([cyl(.27,.27,.02,12),0x9fd0e2,Mx(x+sx*.155,top+1.45,z,0,1,1,1,0,Math.PI/2)]);}
 B.push([cbox(2*WX,SY-top,.24,.05),CREAM,Mx(0,(SY+top)/2,Z0)],[box(2*WX+.02,.42,.27),NV,Mx(0,top+.21,Z0)],[new THREE.CylinderGeometry(RR,RR,.24,14,1,false,-Math.PI/2,Math.PI),NV,Mx(0,SY,Z0,0,1,1,1,-Math.PI/2)]);
 // the barrel roof (seen from inside too) with ribs, the lit front arch and a sign board
 RF.push([new THREE.CylinderGeometry(RR+.12,RR+.12,ZL+.3,14,1,true,-Math.PI/2,Math.PI),NV,Mx(0,SY,ZM,0,1,1,1,-Math.PI/2)]);
 for(let k=0;k<5;k++){const z=Z0+.05+k*(ZL-.1)/4;B.push([new THREE.TorusGeometry(RR+.15,.07,4,14,Math.PI),k===4?GOLD:TE,Mx(0,SY,z)]);}
 B.push([new THREE.TorusGeometry(RR+.2,.2,6,18,Math.PI),TE,Mx(0,SY,Z1+.2)]);for(const sx of [-1,1])B.push([cbox(.5,SY-top,.5,.06),TE,Mx(sx*(WX+.05),(SY+top)/2,Z1+.2)],[box(.54,.1,.54),GOLD,Mx(sx*(WX+.05),SY-.05,Z1+.2)]);
 for(let k=0;k<=16;k++){const a=k/16*Math.PI;BG.push([BULB,k%2?WARM:0x9ff3ff,Mx(Math.cos(a)*(RR+.2),SY+Math.sin(a)*(RR+.2),Z1+.44,0,.09)]);}
 B.push([cbox(2.8,.75,.16,.04),NV,Mx(0,SY+RR+.72,Z1+.22)],[box(2.86,.06,.2),GOLD,Mx(0,SY+RR+.36,Z1+.22)],[box(2.86,.06,.2),GOLD,Mx(0,SY+RR+1.08,Z1+.22)],[box(.1,.5,.1),INK,Mx(-.9,SY+RR+.2,Z1+.2)],[box(.1,.5,.1),INK,Mx(.9,SY+RR+.2,Z1+.2)]);
 for(let k=0;k<7;k++)BG.push([new THREE.IcosahedronGeometry(.11,0),k%2?0x9ff3ff:0xffe08a,Mx(-1.08+k*.36,SY+RR+.72,Z1+.32)]);
 // radar dish and an antenna on the roof
 RF.push([cyl(.12,.16,.6,8),0xb9bec6,Mx(-1.5,SY+RR-.25,Z0+1.0)],[new THREE.SphereGeometry(.75,12,4,0,Math.PI*2,0,1.0),0xf2f2f2,Mx(-1.5,SY+RR+.55,Z0+1.0,.6,1,1,1,-2.3)],[cyl(.03,.03,.6,5),INK,Mx(-1.5,SY+RR+.35,Z0+1.0,.6,1,1,1,.85)]);
 B.push([cyl(.04,.05,1.6,5),INK,Mx(1.6,SY+RR+.4,Z0+.9)]);BG.push([sph(.12,8,6),0xff4a3d,Mx(1.6,SY+RR+1.25,Z0+.9)]);
 // inside: a glowing screen on the back wall and ceiling lamps
 BG.push([box(4.4,1.7,.04),0x24427e,Mx(0,top+3.3,Z0+.14)]);for(let k=0;k<9;k++)BG.push([BULB,0xffffff,Mx(-1.9+k*.47,top+3.3+(hash(k+3)-.5)*1.3,Z0+.17,0,.04)]);
 for(const x of [-1.6,1.6])BG.push([sph(.14,8,6),WARM,Mx(x,SY+2.2,ZM)]);
 // a boarding stair on the right, a booth and lamps outside
 const PX=2.75,PY=1.85;B.push([cbox(.8,.12,2.2,.04),RK.dsteel,Mx(PX,top+PY-.06,-1.3)],[box(.08,PY,.08),RK.dsteel,Mx(PX+.35,top+PY/2,-2.35)],[box(.08,PY,.08),RK.dsteel,Mx(PX-.35,top+PY/2,-2.35)]);
 steps(B,PX,top,-.2+7*.3,0,.8,7,PY/7,.3,0x8a8f99);railLine(B,[PX+.4,top+PY,-2.4],[PX+.4,top+PY,-.2],.9,RK.yellow,.8);
 rkBooth(B,BG,-2.55,2.75,.3,TE,.75,top);lampPost(B,BG,-.6,top,3.2,2.4);
 // the base of the motion platform
 const CY=top+2.95,CZ=-1.15;B.push([cbox(3.2,.3,2.6,.06),RK.dsteel,Mx(0,top+.15,CZ)],[box(3.24,.06,2.64),RK.yellow,Mx(0,top+.24,CZ)]);
 const BJ=[],TJ=[];for(let k=0;k<3;k++){const a=k/3*Math.PI*2,b=a+Math.PI/3,a2=a+Math.PI*2/3;
  BJ.push([Math.cos(a+.26)*1.35*1.2,Math.sin(a+.26)*1.05],[Math.cos(a2-.26)*1.35*1.2,Math.sin(a2-.26)*1.05]);TJ.push([Math.cos(b-.3)*.85*1.25,Math.sin(b-.3)*.75],[Math.cos(b+.3)*.85*1.25,Math.sin(b+.3)*.75]);}
 for(const [x,z] of BJ)B.push([sph(.16,8,6),GOLD,Mx(x,top+.34,CZ+z)],[cbox(.36,.12,.36,.03),INK,Mx(x,top+.3,CZ+z)]);
 part(B,g);part(RF,g,0,0,0,VCMD);glow(BG,g);
 // the cabin: a rounded box with a wide front window; two rows of six seats inside
 const cw=3.9,ch=2.3,cd=2.8,C=[],CG=[];
 C.push([cbox(cw,.22,cd,.1),NV,Mx(0,-1.04,0)],[cbox(cw,.26,cd,.12),CREAM,Mx(0,1.02,0)],[cbox(cw,ch,.2,.08),CREAM,Mx(0,0,-cd/2+.1)],[cbox(.2,ch,cd,.08),CREAM,Mx(cw/2-.1,0,0)],[cbox(.2,ch,cd,.08),CREAM,Mx(-cw/2+.1,0,0)],
  [cbox(cw,.8,.2,.06),CREAM,Mx(0,-.75,cd/2-.1)],[cbox(cw,.5,.2,.06),CREAM,Mx(0,.9,cd/2-.1)],[cbox(.42,1.0,.2,.04),CREAM,Mx(cw/2-.21,.15,cd/2-.1)],[cbox(.42,1.0,.2,.04),CREAM,Mx(-cw/2+.21,.15,cd/2-.1)],
  [box(3.12,.06,.06),GOLD,Mx(0,.66,cd/2+.01)],[box(3.12,.06,.06),GOLD,Mx(0,-.36,cd/2+.01)],[box(.06,1.06,.06),GOLD,Mx(1.55,.15,cd/2+.01)],[box(.06,1.06,.06),GOLD,Mx(-1.55,.15,cd/2+.01)],
  [box(cw+.02,.16,.03),TE,Mx(0,-.56,cd/2+.01)],[box(cw+.02,.16,.03),TE,Mx(0,-.56,-cd/2-.01)],[box(.03,.16,cd),TE,Mx(cw/2+.01,-.56,0)],[box(.03,.16,cd),TE,Mx(-cw/2-.01,-.56,0)],
  [box(.03,1.65,.95),0xdfe3ea,Mx(cw/2+.02,-.05,.55)],[box(.04,.06,.2),GOLD,Mx(cw/2+.04,-.05,.2)],[cyl(.36,.36,.04,14),GOLD,Mx(-cw/2-.02,.2,-.3,0,1,1,1,0,Math.PI/2)],[cyl(.26,.26,.05,5),NV,Mx(-cw/2-.03,.2,-.3,0,1,1,1,0,Math.PI/2)],
  [box(cw-.5,1.6,.02),0x3b3550,Mx(0,.15,-cd/2+.21)],[cbox(cw-.42,.36,1.1,.04),0x3b3550,Mx(0,-.75,-.75)],
  [cbox(3.4,.42,.45,.05),INK,Mx(0,-.72,.5)],[cbox(3.4,.55,.1,.04),INK,Mx(0,-.2,.22)],[cbox(3.4,.42,.45,.05),INK,Mx(0,-.36,-.5)],[cbox(3.4,.55,.1,.04),INK,Mx(0,.12,-.76)],
  [cbox(2.5,.2,2.1,.06),RK.dsteel,Mx(0,-1.25,0)]);
 for(const [x,z] of TJ)C.push([cbox(.3,.14,.3,.03),INK,Mx(x,-1.4,z)],[sph(.13,8,6),GOLD,Mx(x,-1.48,z)]);
 for(let k=0;k<9;k++)CG.push([BULB,k%2?0x9ff3ff:WARM,Mx(-1.6+k*.4,1.17,cd/2-.05,0,.06)]);
 const cap=part(C,g,0,CY,CZ);glow(CG,cap);const gl=new THREE.Mesh(new THREE.BoxGeometry(3.06,1.0,.03),R3GLASS);gl.position.set(0,.15,cd/2-.1);cap.add(gl);
 for(let k=0;k<6;k++){const x=-1.35+k*.54;seat(cap,x,-.5,.5,0,.9);seat(cap,x,-.15,-.5,0,.9);}
 // six legs from the base joints to the cabin joints, each base joint paired with its neighbouring cabin joint
 const legs=[];for(let k=0;k<3;k++){legs.push([BJ[k*2],TJ[k*2]],[BJ[k*2+1],TJ[k*2+1]]);}
 const LG=legs.map(([b,t])=>({b:new THREE.Vector3(b[0],top+.34,CZ+b[1]),t:new THREE.Vector3(t[0],-1.48,t[1]),set:r3Ram(g,.15,.85,RK.yellow)}));
 const upd=()=>{cap.updateMatrix();for(const L of LG){r3A.copy(L.t).applyMatrix4(cap.matrix);L.set(L.b,r3A);}};
 let A=0,t=0;g.userData.anim=(dt,on,o)=>{const rt=on&&o?o.runT:99,dur=o&&o.def?o.def.dur:24,go=on&&rt>1.5&&rt<dur-2.5;A=smooth(A,go?1:0,dt*1.1);t+=dt*(.3+A);
  cap.position.set(0,CY+A*(.2*Math.sin(t*1.7)+.07*Math.sin(t*3.9)),CZ);cap.rotation.set(A*(.15*Math.sin(t*1.1)+.05*Math.sin(t*2.9)),A*.06*Math.sin(t*.7),A*(.12*Math.sin(t*1.45+1)+.04*Math.sin(t*3.3)));upd();};
 g.userData.anim(0,false);return g;}

/* ---- the paratrooper ---- */
// a two-seat chair hanging from its pivot (origin) under a little striped parachute; riders face +z; one geometry per colour pair
const R3PARAG={};
function r3ParaGeo(c1,c2){const key=c1+'|'+c2;if(R3PARAG[key])return R3PARAG[key];const L=[],dk=rkDk(c1,.7);
 stripedRoof(L,[[1.0,-.62],[.88,-.44],[.55,-.18],[.04,-.04]],10,[c1,c2],0);L.push([sph(.09,6,4),GOLD,Mx(0,-.02,0)]);
 for(let k=0;k<6;k++){const a=(k+.5)/6*Math.PI*2;L.push(bm([Math.cos(a)*.96,-.64,Math.sin(a)*.96],[Math.cos(a)*.5,-2.1,Math.sin(a)*.3],.012,0xf2f2f2,3));}
 L.push(bm([0,-.1,0],[0,-1.75,-.26],.045,RK.dsteel,6),
  [cbox(1.2,.16,.82,.05),c2,Mx(0,-2.72,.05)],[cbox(1.2,.32,.08,.03),c1,Mx(0,-2.6,.45)],[box(1.22,.04,.1),GOLD,Mx(0,-2.43,.45)],
  [cbox(1.1,.32,.42,.04),c1,Mx(0,-2.43,-.07)],[cbox(1.06,.06,.4,.02),CREAM,Mx(0,-2.26,-.07)],[cbox(1.16,.62,.1,.04),c1,Mx(0,-1.98,-.27)],[cbox(1.08,.08,.12,.03),CREAM,Mx(0,-1.66,-.27)],
  [cbox(.08,.42,.62,.03),dk,Mx(.6,-2.3,.08)],[cbox(.08,.42,.62,.03),dk,Mx(-.6,-2.3,.08)],[cyl(.025,.025,1.16,6),GOLD,Mx(0,-2.0,.3,0,1,1,1,0,Math.PI/2)]);
 return R3PARAG[key]=vc(L);}
// ten parachute chairs on a wheel that rises on its telescopic mast and tips to 45 degrees
function mkParatrooper(){const g=new THREE.Group(),B=[],BG=[],SP=3.7,LO=3.75,top=rkBase(B,3,{col:0xdcecf5,rail:true});
 rkRings(B,top+.02,[5.1,4.8,1.75,1.5],[RK.blue,0xdcecf5,RK.yellow,0xdcecf5],36);
 B.push([lathe([[1.3,top],[1.3,top+.3],[1.0,top+.45],[.62,top+.8],[.55,3.0],[.64,3.1],[.64,3.25],[.42,3.25],[0,3.25]],12),RK.blue,Mx()],[band(1.32,.07,12),GOLD,Mx(0,top+.24,0)],[band(.66,.08,12),GOLD,Mx(0,3.17,0)]);
 for(let k=0;k<6;k++){const a=k/6*Math.PI*2;B.push([box(.32,.42,.04),0x9fd0e2,Mx(Math.cos(a)*1.1,top+.62,Math.sin(a)*1.1,outRY(a),1,1,1,-.45)]);}
 rkBooth(B,BG,-4.8,4.8,-Math.PI/4,RK.blue);lampPost(B,BG,4.95,0,4.95,2.6);lampPost(B,BG,4.95,0,-4.95,2.6);lampPost(B,BG,-4.95,0,-4.95,2.6);
 part(B,g);glow(BG,g);
 // the telescopic mast, the tilting head and the spinning wheel
 const lift=new THREE.Group();lift.position.y=LO;g.add(lift);
 part([[cyl(.38,.38,3.7,12),RK.yellow,Mx(0,-1.85,0)],[band(.4,.07,12),GOLD,Mx(0,-.5,0)],[cbox(1.0,.5,1.1,.06),RK.dsteel,Mx(0,-.05,0)],[cyl(.16,.16,1.2,8),GOLD,Mx(0,.22,0,0,1,1,1,0,Math.PI/2)],[cbox(.36,.3,.4,.04),RK.dsteel,Mx(0,-1.9,-.45)]],lift);
 const tilt=new THREE.Group();tilt.position.y=.25;lift.add(tilt);part([[cyl(.55,.62,.35,12),RK.dsteel,Mx(0,.1,0)],[cbox(.4,.3,.5,.04),RK.dsteel,Mx(0,-.08,-.95)],[cyl(.28,.28,.5,10),RK.dsteel,Mx(0,0,-.55,0,1,1,1,Math.PI/2)]],tilt);
 const ram=r3Ram(lift,.12,.75,RK.blue),RB=new THREE.Vector3(0,-1.9,-.45),RP0=new THREE.Vector3(0,-.12,-.95),RP=new THREE.Vector3(),XA=new THREE.Vector3(1,0,0);
 const spin=new THREE.Group();spin.position.y=.3;tilt.add(spin);const S=[],SG=[];
 S.push([cyl(.95,.95,.55,12),RK.yellow,Mx(0,0,0)],[band(.97,.07,12),GOLD,Mx(0,.2,0)],[band(.97,.07,12),GOLD,Mx(0,-.2,0)],[cyl(.12,.12,1.3,6),RK.dsteel,Mx(0,.9,0)]);
 stripedRoof(S,[[1.08,0],[.62,.45],[.12,.82]],10,[RK.red,RK.yellow],.28);S.push([lathe([[.1,0],[.16,.1],[.06,.25],[.09,.32],[0,.48]],8),GOLD,Mx(0,1.1,0)]);flagPole(S,0,1.55,0,.8,RK.red);
 for(let k=0;k<10;k++){const a=k/10*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
  S.push(bm([c*.8,.05,s*.8],[c*SP,-.06,s*SP],.11,RK.red,6),bm([c*.3,1.0,s*.3],[c*SP,.02,s*SP],.03,RK.steel,4),[cbox(.3,.26,.3,.04),RK.dsteel,Mx(c*SP,-.06,s*SP)]);
  lightLine(SG,[c*1.15,.13,s*1.15],[c*(SP-.3),.08,s*(SP-.3)],6,.06);}
 for(let k=0;k<10;k++){const a=(k+.5)/10*Math.PI*2,b=(k+.5+1)/10*Math.PI*2;S.push(bm([Math.cos(a-Math.PI/10)*SP,.04,Math.sin(a-Math.PI/10)*SP],[Math.cos(b-Math.PI/10)*SP,.04,Math.sin(b-Math.PI/10)*SP],.06,RK.yellow,5));SG.push([BULB,k%2?WARM:0xffd2f0,Mx(Math.cos(a)*SP*.951,.1,Math.sin(a)*SP*.951,0,.08)]);}
 part(S,spin);glow(SG,spin);
 const P=[],CC=[[RK.red,0xffffff],[RK.blue,RK.yellow],[RK.green,0xffffff],[RK.purple,RK.yellow],[RK.orange,0xffffff]];
 for(let k=0;k<10;k++){const a=k/10*Math.PI*2,pv=new THREE.Object3D();pv.position.set(Math.cos(a)*SP,-.24,Math.sin(a)*SP);spin.add(pv);
  const m=new THREE.Mesh(r3ParaGeo(...CC[k%5]),VCMD);m.rotation.y=out(a);m.castShadow=m.receiveShadow=true;pv.add(m);seat(m,.27,-2.26,-.04,0,.88);seat(m,-.27,-2.26,-.04,0,.88);P.push({pv,o:new THREE.Vector3(Math.cos(a),0,Math.sin(a))});}
 const dn=new THREE.Vector3(),od=new THREE.Vector3(),tq=new THREE.Quaternion();let w=0,up=0;
 g.userData.anim=(dt,on,o)=>{const rt=on&&o?o.runT:99,dur=o&&o.def?o.def.dur:24,high=on&&rt>3&&rt<dur-5.5;
  w=smooth(w,on?1.12:0,dt*.45);spin.rotation.y+=w*dt;up=smooth(up,high?1:0,dt*.4);lift.position.y=LO+2.7*up;tilt.rotation.x=.8*up;
  RP.copy(RP0).applyAxisAngle(XA,tilt.rotation.x);RP.y+=.25;ram(RB,RP);
  r3Q.copy(tilt.quaternion).multiply(spin.quaternion).invert();dn.set(0,-1,0).applyQuaternion(r3Q);const c=w*w*(SP+1.3)/9.81;
  for(const p of P){od.copy(dn).addScaledVector(p.o,c).normalize();tq.setFromUnitVectors(r3Dn,od);p.pv.quaternion.slerp(tq,Math.min(1,dt*3));}};
 g.userData.anim(0,false);return g;}

/* ---- the double hammer ---- */
// a lattice tower; two long arms turn the opposite way round the same axle, each with a six-seat gondola that goes over the top
function mkDoubleHammer(){const g=new THREE.Group(),B=[],BG=[],H=9.2,L=7.4,AZ=1.7,TW=RK.red,top=rkBase(B,3,{col:0xe9e3d6}),LY=top+.3,TT=H-.75;
 const at=y=>3.4-2.98*(y-LY)/(TT-LY);
 for(const e of [-1,1]){for(const s of [-1,1])rkTruss(B,[e*3.4,LY,s*.5],[e*.42,TT,s*.5],.62,TW,0,.065);
  B.push([cbox(1.1,.6,1.9,.06),RK.stone,Mx(e*3.4,LY,0)]);
  for(const y of [3.4,6.2])B.push(bm([e*at(y),y,-.5],[e*at(y),y,.5],.06,TW,5));
  for(const s of [-1,1])lightLine(BG,[e*3.3,LY+.9,s*.95],[e*.55,TT-.4,s*.95],12,.065);}
 for(const y of [3.4,6.2])for(const s of [-1,1])B.push(bm([-at(y),y,s*.5],[at(y),y,s*.5],.07,TW,5));
 B.push([cbox(1.5,1.7,1.5,.08),RK.dsteel,Mx(0,H,0)],[box(1.54,.12,1.54),GOLD,Mx(0,H+.62,0)],[cbox(1.0,.5,1.0,.06),TW,Mx(0,H+1.05,0)],[cyl(.32,.32,2*AZ+1.1,12),RK.steel,Mx(0,H,0,0,1,1,1,Math.PI/2)]);
 for(const s of [-1,1])B.push([cyl(.48,.48,.2,12),GOLD,Mx(0,H,s*(AZ+.55),0,1,1,1,Math.PI/2)]);BG.push([sph(.2,8,6),0xff4a3d,Mx(0,H+1.45,0)]);
 // boarding decks in front of the gondolas
 for(const s of [-1,1]){const z=s*4.7;B.push([cbox(3.4,.9,.9,.05),RK.stone2,Mx(0,top+.45,z)],[box(3.42,.05,.92),GOLD,Mx(0,top+.88,z)]);railLine(B,[-1.7,top+.9,s*5.12],[1.7,top+.9,s*5.12],.9,RK.white,.85);
  steps(B,-2.6,top,z,-Math.PI/2,.9,3,.3,.3,RK.stone2);}
 rkBooth(B,BG,-4.8,4.8,-Math.PI/4,TW);lampPost(B,BG,4.95,0,4.95,2.6);lampPost(B,BG,4.95,0,-4.95,2.6);lampPost(B,BG,-4.95,0,-4.95,2.6);
 part(B,g);glow(BG,g);
 const ARMS=[];
 for(const s of [-1,1]){const arm=new THREE.Group();arm.position.set(0,H,s*AZ);g.add(arm);const A=[],AG=[],GF=Mx(0,-L,0,s>0?0:Math.PI),P=rkAt(A,GF),gc=s>0?RK.purple:RK.teal;
  A.push([cyl(.72,.72,.5,14),RK.dsteel,Mx(0,0,0,0,1,1,1,Math.PI/2)],[cyl(.46,.46,.56,12),GOLD,Mx(0,0,0,0,1,1,1,Math.PI/2)],[lathe([[0,-L+.45],[.24,-L+.45],[.42,0],[.36,2.4],[0,2.4]],4),RK.yellow,Mx(0,0,0,Math.PI/4)],
   [cbox(1.2,1.3,.8,.08),INK,Mx(0,2.95,0)],[box(1.24,.14,.84),GOLD,Mx(0,2.6,0)],[box(1.24,.14,.84),gc,Mx(0,3.3,0)],[box(.5,.12,.5),GOLD,Mx(0,-2.5,0,Math.PI/4)],[box(.4,.12,.4),GOLD,Mx(0,-5.0,0,Math.PI/4)]);
  for(const z of [-.31,.31])lightLine(AG,[0,-.7,z],[0,-L+1.0,z*.62],12,.06);
  // the gondola (built facing +z, turned round for the other arm): riders' heads point at the axle
  P(cbox(.6,.6,.36,.05),RK.dsteel,Mx(0,.3,.16));P(cbox(2.3,1.9,.14,.05),gc,Mx(0,.35,.35));P(cbox(2.3,.14,2.15,.05),INK,Mx(0,-.62,1.4));P(box(2.34,.06,2.19),GOLD,Mx(0,-.53,1.4));
  for(const x of [-1.15,1.15]){P(cbox(.12,1.0,2.15,.04),gc,Mx(x,-.15,1.4));P(box(.14,.06,2.17),GOLD,Mx(x,.36,1.4));P(cyl(.04,.04,1.2,5),RK.steel,Mx(x*.96,.86,2.3,0,1,1,1,-.35));}
  P(cbox(2.4,.12,1.75,.05),gc,Mx(0,1.38,1.2));P(box(2.44,.05,1.79),GOLD,Mx(0,1.3,1.2));P(cbox(2.2,.84,.75,.05),INK,Mx(0,-.13,.75));
  for(let i=0;i<3;i++){const x=(i-1)*.66;rkChair(A,GF.clone().multiply(Mx(x,0,1.75)),i%2?RK.yellow:RK.red,{otsr:true});rkChair(A,GF.clone().multiply(Mx(x,.42,.75)),i%2?RK.red:RK.yellow,{otsr:true});}
  for(const x of [-1.08,1.08])lightLine(AG,[x*(s>0?1:-1),-L+.42,s*.6],[x*(s>0?1:-1),-L+.42,s*2.35],5,.055);
  part(A,arm);glow(AG,arm);
  for(let i=0;i<3;i++){const x=(i-1)*.66,f=s>0?1:-1;seat(arm,x*f,-L,1.75*f,s>0?0:Math.PI,.9);seat(arm,x*f,-L+.42,.75*f,s>0?0:Math.PI,.9);}
  ARMS.push(arm);}
 const st={th:0,w:0,loop:false};
 g.userData.anim=(dt,on,o)=>{const rt=on&&o?o.runT:99,dur=o&&o.def?o.def.dur:24;r3Pend(st,dt,on&&rt>.8&&rt<dur-7.5,{g:9.81/L,pump:.55,wt:2.6,c:.9,brake:.85});ARMS[0].rotation.z=st.th;ARMS[1].rotation.z=-st.th;};
 return g;}

/* ---- the looping ship ---- */
// a boat on two arms inside a tall lit portal frame: it swings higher and higher, loops right over, then slows down
function mkLoopShip(){const g=new THREE.Group(),B=[],BG=[],H=7.6,RS=5.3,TZ=2.7,AZ=1.95,FR=RK.blue,TOPY=15.4,top=rkBase(B,3,{col:0xe0e6ef}),LY=top+.3;
 for(const s of [-1,1]){const z=s*TZ;
  for(const e of [-1,1]){rkTruss(B,[e*4.5,LY,z],[e*.45,H-.2,z],.72,FR,0,.07);B.push([cbox(1.1,.6,1.1,.06),RK.stone,Mx(e*4.5,LY,z)]);lightLine(BG,[e*4.35,LY+.9,z+s*.45],[e*.6,H-.7,z+s*.45],11,.065);}
  rkTruss(B,[0,H+.6,z],[0,TOPY,z],.72,FR,0,.07);lightLine(BG,[0,H+1.1,z+s*.45],[0,TOPY-.5,z+s*.45],12,.065);
  for(const y of [3.0,5.2]){const x=4.5-4.05*(y-LY)/(H-.2-LY);B.push(bm([-x,y,z],[x,y,z],.07,FR,5));}
  B.push([cbox(1.2,1.5,.9,.08),RK.dsteel,Mx(0,H,z)],[box(1.24,.1,.94),GOLD,Mx(0,H+.55,z)],[cyl(.5,.5,.3,12),GOLD,Mx(0,H,z+s*.55,0,1,1,1,Math.PI/2)]);}
 rkTruss(B,[0,TOPY,-TZ-.1],[0,TOPY,TZ+.1],.7,FR,0,.065);B.push([new THREE.TorusGeometry(TZ,.13,5,20,Math.PI),RK.yellow,Mx(0,TOPY,0,Math.PI/2)],[sph(.32,10,8),GOLD,Mx(0,TOPY+TZ+.25,0)],[cyl(.035,.04,1.0,5),INK,Mx(0,TOPY+TZ+.9,0)]);
 for(let k=1;k<12;k++){const a=k/12*Math.PI;BG.push([BULB,k%2?WARM:0xffd2f0,Mx(0,TOPY+Math.sin(a)*(TZ+.2),Math.cos(a)*(TZ+.2),0,.09)]);}BG.push([sph(.14,8,6),0xff4a3d,Mx(0,TOPY+TZ+1.45,0)]);
 B.push([cyl(.34,.34,2*TZ,12),RK.steel,Mx(0,H,0,0,1,1,1,Math.PI/2)]);
 // boarding decks at bow and stern, clear of the boat's swing
 for(const e of [-1,1]){B.push([cbox(1.3,.75,2.6,.05),RK.stone2,Mx(e*4.1,top+.375,0)],[box(1.32,.05,2.62),GOLD,Mx(e*4.1,top+.73,0)]);for(const z of [-1.3,1.3])railLine(B,[e*3.5,top+.75,z],[e*4.75,top+.75,z],.9,RK.white,.65);
  steps(B,e*5.5,top,0,e>0?Math.PI/2:-Math.PI/2,1.2,3,.25,.25,RK.stone2);}
 rkBooth(B,BG,-4.8,4.8,-Math.PI/4,FR);lampPost(B,BG,4.95,0,4.95,2.6);lampPost(B,BG,4.95,0,-4.95,2.6);lampPost(B,BG,-4.95,0,-4.95,2.6);
 part(B,g);glow(BG,g);
 const sw=new THREE.Group();sw.position.y=H;g.add(sw);const S=[],SG=[],HC=RK.teal;
 for(const s of [-1,1]){S.push([lathe([[0,-RS+.45],[.2,-RS+.45],[.34,0],[.3,2.2],[0,2.2]],4),RK.yellow,Mx(0,0,s*AZ,Math.PI/4)],[cyl(.55,.55,.4,12),RK.dsteel,Mx(0,0,s*AZ,0,1,1,1,Math.PI/2)],[cbox(1.0,1.0,.6,.06),INK,Mx(0,2.55,s*AZ)],[box(1.04,.12,.64),GOLD,Mx(0,2.55,s*AZ)],
  [cbox(.5,.5,AZ-1.2,.05),RK.dsteel,Mx(0,-RS+.2,s*(AZ+1.2)/2)]);lightLine(SG,[0,-.7,s*(AZ+.25)],[0,-RS+.9,s*(AZ+.16)],10,.065);}
 const sh=new THREE.Shape();sh.moveTo(-3.3,1.0);sh.quadraticCurveTo(-3.0,-.35,-2.2,-.95);sh.quadraticCurveTo(-1.1,-1.3,0,-1.3);sh.quadraticCurveTo(1.1,-1.3,2.2,-.95);sh.quadraticCurveTo(3.0,-.35,3.3,1.0);
 sh.lineTo(2.85,1.0);sh.quadraticCurveTo(2.6,0,2.0,-.2);sh.lineTo(-2.0,-.2);sh.quadraticCurveTo(-2.6,0,-2.85,1.0);sh.lineTo(-3.3,1.0);
 const hull=new THREE.ExtrudeGeometry(sh,{depth:2.5,bevelEnabled:true,bevelThickness:.12,bevelSize:.1,bevelSegments:1,curveSegments:6});hull.translate(0,0,-1.25);
 const SH=Mx(0,-RS,0),P=rkAt(S,SH);P(hull,HC);P(box(4.2,.08,2.5),RK.wood,Mx(0,-.17,0));
 for(const z of [-1.385,1.385]){P(box(5.4,.14,.02),RK.yellow,Mx(0,-.5,z));for(let k=0;k<4;k++){const x=-2.1+k*1.4;P(cyl(.3,.3,.06,10),k%2?GOLD:0xfff3dc,Mx(x,-.85,z,0,1,1,1,Math.PI/2));P(cyl(.18,.18,.07,8),k%2?RK.red:RK.blue,Mx(x,-.85,z*1.01,0,1,1,1,Math.PI/2));}
  for(let k=0;k<9;k++)SG.push([BULB,k%2?WARM:0xffd2f0,SH.clone().multiply(Mx(-2.4+k*.6,-.28,z*1.012,0,.065))]);}
 for(const e of [-1,1]){P(new THREE.TorusGeometry(.38,.1,6,12,Math.PI*1.5),GOLD,Mx(e*3.18,1.3,0,0,1,1,1,0,e>0?-Math.PI*.35:Math.PI*1.15));P(cbox(.4,.5,.5,.05),rkDk(HC,.7),Mx(e*3.05,.9,0));SG.push([sph(.13,8,6),0xffcf6a,SH.clone().multiply(Mx(e*3.3,1.62,0))]);
  P(cbox(.55,.3,2.6,.04),INK,Mx(e*.8,-.06,0));P(cbox(.55,.66,2.6,.04),INK,Mx(e*2.05,.12,0));}
 for(const z of [-.96,-.32,.32,.96])for(const [x,y] of [[-2.05,.55],[-.8,.2],[.8,.2],[2.05,.55]])rkChair(S,SH.clone().multiply(Mx(x,y,z,x<0?Math.PI/2:-Math.PI/2,.95)),z*x>0?RK.red:RK.yellow,{otsr:true});
 part(S,sw);glow(SG,sw);
 for(const z of [-.96,-.32,.32,.96])for(const [x,y] of [[-2.05,.55],[-.8,.2],[.8,.2],[2.05,.55]])seat(sw,x,y-RS,z,x<0?Math.PI/2:-Math.PI/2,.9);
 const st={th:0,w:0,loop:false};
 g.userData.anim=(dt,on,o)=>{const rt=on&&o?o.runT:99,dur=o&&o.def?o.def.dur:26;r3Pend(st,dt,on&&rt>.8&&rt<dur-8,{g:9.81/RS,pump:.5,wt:3.0,c:.9,brake:.8});sw.rotation.z=st.th;};
 return g;}

Object.assign(RIDES_MORE,{
 dblcarousel:{n:_t('הקרוסלה הדו־קומתית','Two-Story Carousel'),s:4,cost:4000,price:6,cap:40,dur:28,ex:3.9,in:1.2,na:.9,up:80,mk:mkDblCarousel,d:_t('שתי קומות של סוסים','Two floors of horses'),cat:'family'},
 bigwheel:{n:_t('גלגל הענק הגדול','Giant Ferris Wheel'),s:4,cost:7000,price:8,cap:40,dur:40,ex:4.6,in:1.4,na:.8,up:140,mk:mkBigWheel,d:_t('נוף מגובה 42 מ׳','A view from 42 m up'),cat:'family'},
 simulator:{n:_t('סימולטור התנועה','Motion Simulator'),s:2,cost:3200,price:6,cap:12,dur:24,ex:4.5,in:4.0,na:3.0,up:70,mk:mkMotionSim,d:_t('תא סגור על בוכנות','A sealed cabin on pistons'),cat:'family'},
 paratrooper:{n:_t('גלגל המצנחים','Paratrooper'),s:3,cost:3900,price:7,cap:20,dur:24,ex:5.0,in:4.4,na:3.8,up:85,mk:mkParatrooper,d:_t('מצנחים על גלגל נוטה','Parachutes on a tilted wheel'),cat:'thrill'},
 doublehammer:{n:_t('הפטיש הכפול','Double Hammer'),s:3,cost:6200,price:9,cap:12,dur:24,ex:6.8,in:8.1,na:6.6,up:130,mk:mkDoubleHammer,d:_t('שתי זרועות הפוכות','Two opposing arms'),cat:'thrill'},
 loopship:{n:_t('הספינה המתהפכת','Looping Ship'),s:3,cost:6600,price:10,cap:16,dur:26,ex:7.0,in:8.3,na:6.0,up:140,mk:mkLoopShip,d:_t('סיבוב שלם של 360°','A full 360° loop'),cat:'thrill'},
});
