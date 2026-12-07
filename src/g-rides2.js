/* ================= more rides, part 2 (kids and family) ================= */
// helpers for this file (names start with r2 to stay clear of the other ride files)
const r2Ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
// sweep an open cross-section prof=[[across,up],...] along points P (Vector3) using up vectors N and the across axis X.
// Faces point up for a profile walked toward +across while P runs "forward" (X=[1,0,0] for P running +z, [0,0,-1] for P running +x).
function r2Strip(P,N,prof,X){const pos=[],q=(k,m)=>{const [s,u]=prof[m];return [P[k].x+X[0]*s+N[k].x*u,P[k].y+X[1]*s+N[k].y*u,P[k].z+X[2]*s+N[k].z*u];};
 for(let i=0;i+1<P.length;i++)for(let j=0;j+1<prof.length;j++){const a=q(i,j),b=q(i,j+1),c=q(i+1,j+1),d=q(i+1,j);pos.push(...a,...c,...b,...a,...d,...c);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;}
// see-through safety nets
const R2NET=new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.32,roughness:.9,side:THREE.DoubleSide,depthWrite:false});
// a park bench facing +z
function r2Bench(L,x,y,z,ry,col=RK.wood){const A=rkAt(L,Mx(x,y,z,ry));A(cbox(1.6,.09,.45,.03),col,Mx(0,.48,0));A(cbox(1.6,.36,.07,.03),col,Mx(0,.78,-.2));A(box(.08,.48,.4),INK,Mx(.7,.24,0));A(box(.08,.48,.4),INK,Mx(-.7,.24,0));}
// a low fence round a square 2x2 deck, open at the booth corner (-x,+z) and at the steps (+x,+z)
function r2Fence(L,y,e=3.45){for(const [a,b] of [[[-e,y,-e],[e,y,-e]],[[-e,y,-e],[-e,y,2.6]],[[e,y,-e],[e,y,e]],[[-2.6,y,e],[1.0,y,e]],[[2.95,y,e],[e,y,e]]])railLine(L,a,b,.7,RK.white,1.2);}
const r2Tint=(c,f=.45)=>new THREE.Color(c).lerp(new THREE.Color(0xffffff),f).getHex();

/* ---- trampolines: six netted round trampolines on a soft floor; a kid bounces on each while the ride runs ---- */
function mkTrampolines(){const g=new THREE.Group(),B=[],BG=[],NT=[],top=rkBase(B,2,{square:true,col:0x8fd0ef}),R=.95,FY=top+.72,GAP=.5;
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%2)B.push([box(1.6,.02,1.6),0x7cc0e4,Mx(-2.4+i*1.6,top+.012,-2.4+j*1.6)]);
 const SP=[[-2.3,-2.2],[0,-2.2],[2.3,-2.2],[-2.3,.2],[0,.2],[2.3,.2]],kids=[],mats=[],MATG=vc([[lathe([[0,-.16],[R-.2,0]],16),0x24232c,Mx()]]);
 SP.forEach(([x,z],k)=>{const c=PAL[k],A=rkAt(B,Mx(x,0,z)),AN=rkAt(NT,Mx(x,0,z));
  A(cyl(R+.16,R+.16,.02,20),0x5fb36a,Mx(0,top+.024,0));
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2;B.push(bm([x+Math.cos(a)*(R-.1),top,z+Math.sin(a)*(R-.1)],[x+Math.cos(a)*R,FY-.04,z+Math.sin(a)*R],.035,RK.steel,5));}
  A(new THREE.TorusGeometry(R,.045,4,20),RK.dsteel,Mx(0,FY,0,0,1,1,1,Math.PI/2));A(cyl(R-.02,R-.02,.02,20),0xb9bec6,Mx(0,FY-.012,0));
  for(let i=0;i<6;i++)A(new THREE.TorusGeometry(R-.03,.085,4,5,Math.PI/3),i%2?CREAM:c,Mx(0,FY+.035,0,0,1,1,.45,Math.PI/2,i*Math.PI/3));
  for(let p=0;p<6;p++){const th=GAP+p*(Math.PI*2-2*GAP)/5,px=Math.sin(th)*R,pz=Math.cos(th)*R;A(cyl(.026,.026,1.6,5),RK.steel,Mx(px,FY+.8,pz));A(cyl(.06,.06,1.2,6),c,Mx(px,FY+.7,pz));A(sph(.05,6,4),GOLD,Mx(px,FY+1.62,pz));}
  A(new THREE.TorusGeometry(R,.024,4,20,Math.PI*2-2*GAP),RK.steel,Mx(0,FY+1.58,0,0,1,1,1,Math.PI/2,Math.PI/2+GAP));
  AN(new THREE.CylinderGeometry(R-.01,R-.01,1.48,20,1,true,GAP,Math.PI*2-2*GAP),0x30304a,Mx(0,FY+.84,0));
  A(cbox(.55,.3,.34,.04),RK.yellow,Mx(0,top+.15,R+.3));
  const mt=new THREE.Mesh(MATG,VCMD);mt.position.set(x,FY,z);mt.scale.y=.15;mt.receiveShadow=true;g.add(mt);mats.push(mt);
  const kd=seat(g,x,FY+.06,z,hash(k+5)*6.28,.7);kd.rotation.order='YXZ';kd.rotation.x=-.55;kids.push({m:kd,k,H:1.0+hash(k+3)*.5,ph:hash(k+11),sp:(hash(k)-.5)*2.4});});
 r2Bench(B,-1.0,top,3.05,Math.PI);
 B.push([cbox(1.3,.72,.36,.03),RK.wood,Mx(.55,top+.36,3.15)]);for(let i=0;i<3;i++)for(let j=0;j<2;j++)B.push([box(.34,.24,.02),0x5a3a22,Mx(.13+i*.42,top+.22+j*.3,3.34)],[cbox(.22,.09,.14,.02),PAL[(i+j*3)%8],Mx(.13+i*.42,top+.16+j*.3,3.3)]);
 r2Fence(B,top);lampPost(B,BG,3.2,top,-3.2,2.4);lampPost(B,BG,-3.2,top,-3.2,2.4);pennants(B,[-3.2,top+2.55,-3.2],[3.2,top+2.55,-3.2],12,PAL);
 rkBooth(B,BG,-3.3,3.3,0,RK.blue,.85,top);
 part(B,g);glow(BG,g);const nm=new THREE.Mesh(vc(NT),R2NET);nm.renderOrder=2;g.add(nm);
 let w=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?1:0,dt*.8);for(const q of kids){const H=q.H*w,mt=mats[q.k];
   if(H<.03){q.m.position.y=FY+.06;mt.scale.y=.15;continue;}
   const Ta=2*Math.sqrt(2*H/9.8),Tc=.24,T=Ta+Tc;q.ph=(q.ph+dt)%T;let y=0,dip=0;
   if(q.ph<Tc){dip=Math.sin(Math.PI*q.ph/Tc)*(.05+.17*w);y=-dip;}else{const f=q.ph-Tc;y=9.8*Ta/2*f-4.9*f*f;q.m.rotation.y+=q.sp*dt*w;}
   q.m.position.y=FY+.06+y;mt.scale.y=.15+dip/.16;}};
 return g;}

/* ---- frog hop: a little drop tower crowned by a king frog; the lily-pad seat ring climbs the reed and comes down in hops ---- */
function mkFrogHop(){const g=new THREE.Group(),B=[],BG=[],FG=0x5cbf3a,FD=0x3f9a2a,LP=0x4caf50,top=rkBase(B,2,{col:0xcfe9c8,rail:true});
 // a pond on the deck with lily pads, lotus flowers and reeds
 B.push([cyl(2.95,2.95,.03,32),0x3aa7e2,Mx(0,top+.016,0)],[new THREE.TorusGeometry(2.95,.05,4,32),0x9fd8f5,Mx(0,top+.03,0,0,1,1,1,Math.PI/2)]);
 for(const [x,z,r,a] of [[2.15,-1.3,.42,.4],[-2.2,-.9,.38,2],[-1.5,1.95,.4,4],[.9,2.4,.32,1.2],[-.5,-2.45,.38,3],[2.35,.8,.3,5]])B.push([new THREE.CylinderGeometry(r,r,.03,14,1,false,a+.3,Math.PI*2-.6),LP,Mx(x,top+.045,z)]);
 for(const [x,z] of [[2.0,-1.1],[-1.35,2.1],[-.65,-2.3]]){for(let k=0;k<6;k++){const a=k/6*Math.PI*2;B.push([new THREE.ConeGeometry(.06,.2,4),0xff9ec7,Mx(x+Math.cos(a)*.06,top+.15,z+Math.sin(a)*.06,0,1,1,1,Math.sin(a)*.55,-Math.cos(a)*.55)]);}B.push([sph(.05,6,4),0xffd23d,Mx(x,top+.13,z)]);}
 for(const a of [2.3,3.1,3.9,4.7,5.6]){for(let i=0;i<3;i++){const r=3.15+(i%2)*.18,b=a+(i-1)*.09,x=Math.cos(b)*r,z=Math.sin(b)*r,h=.8+i*.22;B.push([cyl(.018,.024,h,4),0x4f9a3a,Mx(x,top+h/2,z)],[cyl(.045,.045,.22,6),0x7a4a26,Mx(x,top+h-.05,z)]);}}
 // the reed column
 const CAP=6.6;B.push([lathe([[.75,top],[.75,top+.18],[.46,top+.28],[.4,CAP]],14),FG,Mx()],[band(.77,.07,14),GOLD,Mx(0,top+.12,0)]);
 for(let y=1.4;y<CAP-.4;y+=1.05){B.push([cyl(.43,.43,.08,14),FD,Mx(0,y,0)]);lightRing(BG,.43,y+.55,10,.05);}
 // lily-pad cap and the king frog on top
 const fy=CAP+.14;B.push([lathe([[.4,CAP-.4],[.55,CAP-.15],[1.0,CAP+.02],[0,CAP+.02]],14),FD,Mx()],[new THREE.CylinderGeometry(1.2,1.2,.12,20,1,false,.3,Math.PI*2-.6),LP,Mx(0,CAP+.08,0)]);
 B.push([sph(.8,14,10),FG,Mx(0,fy+.55,-.1,0,1.15,.82,1.0)],[sph(.6,16,12),0xf2ef9a,Mx(0,fy+.42,.4,0,.9,.82,.5)],[sph(.6,14,10),FG,Mx(0,fy+1.0,.18,0,1.22,.8,1.0)]);
 for(const sx of [-1,1]){B.push([sph(.3,10,8),FG,Mx(sx*.42,fy+1.36,.26)],[sph(.24,10,8),0xffffff,Mx(sx*.44,fy+1.41,.4)],[sph(.12,8,6),INK,Mx(sx*.45,fy+1.43,.6)],[sph(.04,6,4),0xffffff,Mx(sx*.41,fy+1.48,.69)]);
  B.push([cyl(.11,.11,.03,10),0xff8fb5,Mx(sx*.52,fy+.9,.66,sx*.55,1,1,1,Math.PI/2)],bm([sx*.42,fy+.72,.45],[sx*.5,fy+.08,.64],.1,FG,7));
  for(const t of [-1,0,1])B.push([sph(.07,6,4),FD,Mx(sx*.5+t*.09,fy+.05,.72)]);
  B.push([sph(.42,10,8),FD,Mx(sx*.78,fy+.32,-.2,0,.55,.6,1.1)],[sph(.2,8,6),FD,Mx(sx*.9,fy+.06,.35,0,1,.3,1.6)]);}
 B.push([new THREE.TorusGeometry(.3,.032,4,12,Math.PI),INK,Mx(0,fy+.93,.74,0,1,.55,1,-.25,Math.PI)]);
 B.push([cyl(.2,.23,.16,8),GOLD,Mx(0,fy+1.52,-.06)],[sph(.05,6,4),RK.red,Mx(0,fy+1.52,.16)]);for(let k=0;k<5;k++){const a=k/5*Math.PI*2;B.push([new THREE.ConeGeometry(.05,.14,4),GOLD,Mx(Math.cos(a)*.17,fy+1.67,-.06+Math.sin(a)*.17)]);}
 rkBooth(B,BG,-3.3,3.3,0,FD,.85);lampPost(B,BG,3.3,0,-3.3,2.4);lampPost(B,BG,-3.3,0,-3.3,2.4);
 part(B,g);glow(BG,g);
 // the lily-pad seat ring
 const car=new THREE.Group(),Y0=top+.42;car.position.y=Y0;g.add(car);const C=[],CG=[];
 C.push([lathe([[.6,-.07],[1.95,-.07],[1.95,.07],[.6,.07],[.6,-.07]],24,.3,Math.PI*2-.6),LP,Mx()],[cyl(1.85,1.75,.05,24),FD,Mx(0,-.09,0)]);
 for(const ph of [.3,Math.PI*2-.3])C.push([box(1.35,.14,.02),FD,Mx(Math.sin(ph)*1.275,0,Math.cos(ph)*1.275,ph-Math.PI/2)]);
 for(let k=0;k<7;k++){const ph=.75+k*(Math.PI*2-1.5)/6;C.push([box(1.1,.02,.04),0x7ed36b,Mx(Math.sin(ph)*1.3,.075,Math.cos(ph)*1.3,ph-Math.PI/2)]);}
 C.push([cyl(.6,.6,.7,14),RK.yellow,Mx(0,.35,0)],[band(.61,.07,14),GOLD,Mx(0,.1,0)],[band(.61,.07,14),GOLD,Mx(0,.62,0)]);
 const SA=[];for(let k=0;k<6;k++){const a=Math.PI*2/3+k*Math.PI/3,x=Math.cos(a)*1.3,z=Math.sin(a)*1.3,c=[RK.red,RK.yellow,RK.pink,RK.blue,RK.orange,RK.purple][k];SA.push([x,z,a]);
  C.push([cbox(.42,.28,.42,.05),FD,Mx(x,.21,z,out(a))]);rkChair(C,Mx(x,.45,z,out(a),.85),c);C.push(bm([Math.cos(a)*.6,.6,Math.sin(a)*.6],[Math.cos(a)*1.0,.07,Math.sin(a)*1.0],.035,RK.steel,4));}
 for(let k=0;k<18;k++){const ph=.5+k*(Math.PI*2-1.0)/17;CG.push([BULB,WARM,Mx(Math.sin(ph)*1.96,.02,Math.cos(ph)*1.96,0,.06)]);}
 part(C,car);glow(CG,car);for(const [x,z,a] of SA)seat(car,x,.45,z,out(a),.76);
 const hop=(t,t0,d,h0,h1,a)=>{const f=(t-t0)/d;return lerp(h0,h1,f)+a*4*f*(1-f);};
 const HOPS=t=>{if(t<1.5)return 0;if(t<6)return 4.55*r2Ease((t-1.5)/4.5);if(t<7)return 4.55+.04*Math.sin(t*30)*(7-t);
  if(t<11){const i=Math.min(3,Math.floor(t-7)),hs=[4.55,3.4,2.3,1.15,0];return hop(t,7+i,1,hs[i],hs[i+1],.45);}
  if(t<14)return 3.6*r2Ease((t-11)/3);
  if(t<16.4){const i=Math.min(2,Math.floor((t-14)/.8)),hs=[3.6,2.4,1.2,0];return hop(t,14+i*.8,.8,hs[i],hs[i+1],.35);}
  const f=t-16.4;return Math.abs(Math.sin(f*7))*.25*Math.exp(-f*2.5);};
 g.userData.anim=(dt,on,o)=>{if(on&&o){car.position.y=Y0+HOPS(o.runT);car.rotation.y+=dt*.12;}else car.position.y=smooth(car.position.y,Y0,dt*2);};
 return g;}

/* ---- tug boat: a little tug with a wheelhouse rocks on two A-frames over a painted sea ---- */
function mkTugBoat(){const g=new THREE.Group(),B=[],BG=[],H=4.8,top=rkBase(B,2,{col:0x3d9ad6,rail:true});
 for(let r=0;r<9;r++){const z=-2.9+r*.72,hx=Math.sqrt(Math.max(0,3.25*3.25-z*z))-.2;if(hx<.5)continue;const P=[],N=[],n=Math.max(4,Math.round(hx*5));
  for(let i=0;i<=n;i++){const x=-hx+i/n*2*hx;P.push(new THREE.Vector3(x,top+.032+r*.0004,z+Math.sin(x*2.2+r*1.3)*.13));N.push(new THREE.Vector3(0,1,0));}
  B.push([r2Strip(P,N,[[-.07,0],[.07,0]],[0,0,-1]),r%2?0x8fd3f5:0xeaf7ff]);}
 // a red and white buoy with a light
 B.push([cyl(.2,.3,.36,10),RK.red,Mx(-2.5,top+.2,2.0)],[cyl(.21,.21,.1,10),0xffffff,Mx(-2.5,top+.32,2.0)],[new THREE.ConeGeometry(.2,.4,10),RK.red,Mx(-2.5,top+.58,2.0)],[cyl(.025,.025,.3,5),INK,Mx(-2.5,top+.9,2.0)]);BG.push([sph(.07,6,4),0x5dff8a,Mx(-2.5,top+1.07,2.0)]);
 // two A-frames and the axle
 for(const z of [-1.8,1.8]){for(const s of [-1,1])B.push(bm([s*1.95,top,z],[0,H,z*.97],.13,RK.red,8),[cbox(.55,.2,.55,.05),RK.stone,Mx(s*1.95,top+.1,z)]);
  B.push(bm([-1.27,1.9,z*.99],[1.27,1.9,z*.99],.07,RK.red,6),[cyl(.34,.34,.36,12),INK,Mx(0,H,z*.97,0,1,1,1,Math.PI/2)],[cyl(.24,.24,.4,10),GOLD,Mx(0,H,z*.97,0,1,1,1,Math.PI/2)]);
  lightLine(BG,[-1.75,top+.5,z*1.04],[-.18,H-.35,z*1.01],8,.06);lightLine(BG,[1.75,top+.5,z*1.04],[.18,H-.35,z*1.01],8,.06);}
 B.push(bm([0,H,-1.75],[0,H,1.75],.12,RK.steel,8));
 rkBooth(B,BG,-3.3,3.3,0,RK.blue,.85);lampPost(B,BG,3.3,0,-3.3,2.4);lampPost(B,BG,-3.3,0,-3.3,2.4);
 part(B,g);glow(BG,g);
 // the boat hangs from the axle (pivot space: y=0 at the axle)
 const pv=new THREE.Group();pv.position.y=H;g.add(pv);const P=[],PG=[];
 const sh=new THREE.Shape();sh.moveTo(-2.2,-3.3);sh.lineTo(-2.32,-3.5);sh.quadraticCurveTo(-2.28,-3.82,-1.6,-3.9);sh.quadraticCurveTo(0,-4.06,1.35,-3.9);sh.quadraticCurveTo(2.25,-3.72,2.5,-2.88);sh.lineTo(1.78,-2.88);sh.quadraticCurveTo(1.6,-3.28,1.25,-3.3);sh.lineTo(-2.2,-3.3);
 const hull=new THREE.ExtrudeGeometry(sh,{depth:1.9,bevelEnabled:true,bevelThickness:.1,bevelSize:.08,bevelSegments:1,curveSegments:8});hull.translate(0,0,-.95);
 const sl=new THREE.Shape();sl.moveTo(-2.278,-3.62);sl.quadraticCurveTo(-2.144,-3.836,-1.6,-3.9);sl.quadraticCurveTo(0,-4.06,1.35,-3.9);sl.quadraticCurveTo(1.737,-3.823,2.0,-3.62);sl.lineTo(-2.278,-3.62);
 const low=new THREE.ExtrudeGeometry(sl,{depth:1.9,bevelEnabled:true,bevelThickness:.115,bevelSize:.095,bevelSegments:1,curveSegments:6});low.translate(0,0,-.95);
 P.push([hull,0xd8433c],[low,0x2a3f6b],[box(3.4,.04,1.9),RK.wood,Mx(-.45,-3.2,0)],[box(.8,.04,1.96),CREAM,Mx(2.12,-2.78,0)]);
 for(const s of [-1,1]){P.push([cbox(3.4,.4,.08,.03),0xffffff,Mx(-.45,-3.1,s*.97)],[box(3.42,.05,.12),GOLD,Mx(-.45,-2.88,s*.97)],bm([-2.15,-3.36,s*1.1],[1.55,-3.36,s*1.1],.1,RK.rubber,6));
  for(const x of [-1.5,-.4,.7])P.push([new THREE.TorusGeometry(.15,.06,5,10),RK.rubber,Mx(x,-3.58,s*1.13)]);
  P.push([new THREE.TorusGeometry(.15,.045,5,6,Math.PI),RK.orange,Mx(-1.75,-3.02,s*1.04)],[new THREE.TorusGeometry(.15,.045,5,6,Math.PI),0xffffff,Mx(-1.75,-3.02,s*1.04,0,1,1,1,0,Math.PI)]);}
 P.push([cbox(.08,.4,2.0,.03),0xffffff,Mx(-2.2,-3.1,0)],[box(.12,.05,2.0),GOLD,Mx(-2.2,-2.88,0)],bm([-2.4,-3.36,-1.0],[-2.4,-3.36,1.0],.12,RK.rubber,6),[sph(.3,8,6),RK.rubber,Mx(2.48,-3.25,0,0,.55,1.1,1.3)]);
 // benches: five rows of two, everyone facing the bow (+x)
 const ROWS=[-1.9,-1.25,-.6,.05,.7];
 ROWS.forEach((x0,i)=>{P.push([cbox(.34,.08,1.6,.03),RK.wood,Mx(x0,-2.95,0)],[box(.3,.3,.06),INK,Mx(x0,-3.12,.7)],[box(.3,.3,.06),INK,Mx(x0,-3.12,-.7)],[cbox(.06,.34,1.6,.02),i%2?RK.yellow:RK.blue,Mx(x0-.19,-2.72,0)]);});
 // canopy roof with the wheelhouse and funnel on top
 for(const x of [-1.6,.4])for(const z of [-.9,.9])P.push([cyl(.045,.045,1.5,6),0xffffff,Mx(x,-2.52,z)]);
 P.push([cbox(2.4,.1,2.05,.03),RK.blue,Mx(-.6,-1.72,0)],[box(2.42,.04,2.07),GOLD,Mx(-.6,-1.79,0)]);
 P.push([cbox(1.0,.62,1.15,.05),0xffffff,Mx(-.45,-1.36,0)],[box(.03,.26,.85),RK.lglass,Mx(.06,-1.3,0)],[box(.7,.26,.03),RK.lglass,Mx(-.45,-1.3,.59)],[box(.7,.26,.03),RK.lglass,Mx(-.45,-1.3,-.59)],[cbox(1.2,.08,1.3,.03),RK.red,Mx(-.45,-1.02,0)],[cyl(.07,.08,.12,8),INK,Mx(-.15,-.93,0)]);
 P.push([cyl(.2,.24,.76,10),RK.red,Mx(-1.3,-1.3,0)],[cyl(.212,.212,.13,10),INK,Mx(-1.3,-.99,0)],[cyl(.236,.236,.1,10),0xffffff,Mx(-1.3,-1.36,0)]);
 flagPole(P,2.15,-2.86,0,1.2,RK.yellow);pennants(P,[2.15,-1.72,0],[-.4,-.99,0],7,PAL);
 // swing arms to the hull
 for(const z of [-1.17,1.17])P.push(bm([0,0,z],[-1.1,-2.95,z],.08,RK.steel,6),bm([0,0,z],[1.0,-2.95,z],.08,RK.steel,6),bm([-.73,-1.95,z],[.66,-1.95,z],.05,RK.steel,5),[cyl(.22,.22,.22,10),INK,Mx(0,0,z,0,1,1,1,Math.PI/2)],[cbox(2.4,.14,.1,.03),RK.steel,Mx(-.05,-2.95,z*.957)]);
 PG.push([sph(.06,6,4),0xff4a3d,Mx(-.45,-1.18,.62)],[sph(.06,6,4),0x5dff8a,Mx(-.45,-1.18,-.62)],[sph(.065,6,4),0xfff3b0,Mx(-.08,-.93,0)]);
 for(const s of [-1,1])lightLine(PG,[-1.75,-1.82,s*1.05],[.55,-1.82,s*1.05],7,.05);
 part(P,pv);glow(PG,pv);for(const x0 of ROWS)for(const z of [-.42,.42])seat(pv,x0,-2.9,z,Math.PI/2,.8);
 let A=0,ph=0;g.userData.anim=(dt,on)=>{A=on?Math.min(.44,A+dt*.06):Math.max(0,A-dt*.12);ph+=dt*1.8;pv.rotation.z=A*Math.sin(ph);};
 return g;}

/* ---- climbing tower: a hexagonal wall with a lane of coloured holds on each face, crash mats, a bell over every lane and a belfry on top ---- */
function mkClimbWall(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,2,{square:true,col:0xd9d1c0}),RH=1.55,AP=RH*Math.cos(Math.PI/6),WH=9.0,TY=top+WH;
 const FC=[0xffd6a5,0xbde0fe,0xcaffbf,0xffc6ff,0xfdffb6,0xa0e7e5],HC=[RK.red,RK.blue,RK.yellow,RK.green,RK.purple,RK.orange,RK.pink,RK.teal],r=seeded(321);
 const HG=[new THREE.IcosahedronGeometry(1,0),new THREE.DodecahedronGeometry(1,0),new THREE.OctahedronGeometry(1,0)];
 for(let k=0;k<6;k++)B.push([lathe([[RH,0],[RH+1.45,0],[RH+1.5,.06],[RH+1.5,.26],[RH+1.45,.3],[RH,.3]],1,Math.PI/6+k*Math.PI/3,Math.PI/3),k%2?RK.blue:0x2f6fd6,Mx(0,top,0)]);
 for(let k=0;k<6;k++){const th=k*Math.PI/3,F=rkAt(B,Mx(Math.sin(th)*AP,top,Math.cos(th)*AP,th));
  F(box(RH+.02,WH,.14),FC[k],Mx(0,WH/2,-.07));
  for(let i=0;i<26;i++){const hx=(r()-.5)*1.15,hy=.5+(i+r()*.8)/26*(WH-1.0),s=.07+r()*.06;F(HG[i%3],HC[(i+k*3)%8],Mx(hx,hy,.02,0,s*1.3,s,s*.75,0,r()*3));}
  for(let i=0;i<2;i++)F(new THREE.ConeGeometry(.3,.22,3),HC[(k+i*4+1)%8],Mx((r()-.5)*.7,2+i*3.4+r()*1.2,0,r()*3,1,1,1,Math.PI/2));
  F(box(.05,.05,.5),RK.dsteel,Mx(0,WH-.08,.25));F(box(.03,.18,.03),RK.dsteel,Mx(0,WH-.02,.48));}
 for(let k=0;k<6;k++){const th=Math.PI/6+k*Math.PI/3;B.push([cbox(.16,WH+.06,.16,.03),CREAM,Mx(Math.sin(th)*RH,top+WH/2,Math.cos(th)*RH,th)]);}
 for(const y of [3,6])B.push([lathe([[RH+.03,0],[RH+.03,.07]],6,Math.PI/6),GOLD,Mx(0,top+y,0)]);
 // the cap, a railing and a belfry
 B.push([lathe([[0,0],[RH+.35,0],[RH+.35,.28],[0,.28]],6,Math.PI/6),RK.red,Mx(0,TY,0)],[lathe([[RH+.37,0],[RH+.37,.07]],6,Math.PI/6),GOLD,Mx(0,TY+.18,0)]);
 for(let k=0;k<6;k++){const a0=Math.PI/6+k*Math.PI/3,a1=a0+Math.PI/3,rr=RH+.2;railLine(B,[Math.sin(a0)*rr,TY+.28,Math.cos(a0)*rr],[Math.sin(a1)*rr,TY+.28,Math.cos(a1)*rr],.75,RK.white,.9);}
 for(let k=0;k<6;k++){const th=Math.PI/6+k*Math.PI/3;B.push([cyl(.05,.05,1.35,6),CREAM,Mx(Math.sin(th)*.95,TY+.95,Math.cos(th)*.95)]);}
 stripedRoof(B,[[1.5,0],[0,1.1]],6,[RK.red,CREAM],TY+1.6,Math.PI/6);B.push([lathe([[1.52,0],[1.52,.08]],6,Math.PI/6),GOLD,Mx(0,TY+1.58,0)],[box(1.9,.08,.08),RK.dsteel,Mx(0,TY+1.56,0)]);
 flagPole(B,0,TY+2.68,0,.9,RK.yellow);lightRing(BG,1.55,TY+1.55,12,.06,WARM,Math.PI/12);
 // mats furniture: a bench, a harness rack, lamps and a fence
 r2Bench(B,3.15,top,1.3,-Math.PI/2);B.push([cyl(.05,.05,1.6,6),INK,Mx(-3.15,top+.8,1.4)],[box(.05,.05,.8),INK,Mx(-3.15,top+1.55,1.4)]);
 for(let i=0;i<3;i++)B.push([new THREE.TorusGeometry(.12,.035,4,10),HC[i*2],Mx(-3.15,top+1.36,1.12+i*.28,Math.PI/2)]);
 r2Fence(B,top);lampPost(B,BG,3.2,top,-3.2,2.4);lampPost(B,BG,-3.2,top,-3.2,2.4);rkBooth(B,BG,-3.3,3.3,0,RK.orange,.85,top);
 part(B,g);glow(BG,g);
 // bells: one big bell in the belfry and a small one over every lane
 const BELL=vc([[lathe([[0,0],[.1,0],[.16,-.08],[.2,-.3],[.3,-.5],[.33,-.56],[0,-.56]],12),GOLD,Mx()],[sph(.07,6,4),0x8a6a20,Mx(0,-.5,0)],[box(.1,.1,.2),RK.dsteel,Mx(0,.02,0)]]);
 const big=new THREE.Mesh(BELL,VCM);big.position.y=TY+1.45;big.castShadow=true;g.add(big);
 const bells=[];for(let k=0;k<6;k++){const th=k*Math.PI/3,m=new THREE.Mesh(BELL,VCM);m.scale.setScalar(.45);m.position.set(Math.sin(th)*(AP+.48),TY-.12,Math.cos(th)*(AP+.48));m.rotation.order='YXZ';m.rotation.y=th;m.castShadow=true;g.add(m);bells.push({m,s:0});}
 // climbers on auto-belay ropes
 const Y0=top+.5,YT=7.4,CL=[];
 const placeC=c=>{const sw=c.st===1?Math.sin(c.ph*.5)*.14:0,push=c.st===3?Math.abs(Math.sin(c.y*2.2))*.35:0,D=AP+.52+push,nx=Math.sin(c.th),nz=Math.cos(c.th);
  c.m.position.set(nx*D+nz*sw,Y0+c.y,nz*D-nx*sw);c.m.rotation.x=c.st===3?-.75:-.42;c.m.rotation.z=sw*.8;
  c.rope.userData.set([nx*(AP+.3),TY-.1,nz*(AP+.3)],[c.m.position.x-nx*.06,c.m.position.y+.25,c.m.position.z-nz*.06]);};
 for(let k=0;k<6;k++){const th=k*Math.PI/3,m=seat(g,0,0,0,th+Math.PI,.8);m.rotation.order='YXZ';const c={m,rope:cable(g,0xff8a1f),k,th,y:0,st:0,d:.6+hash(k*7+1)*3,v:.55+hash(k*3+2)*.3,ph:hash(k)*6,hold:0,rest:0};placeC(c);CL.push(c);}
 let lastT=0,bigS=0,tt=0;g.userData.anim=(dt,on,o)=>{const t=on&&o?o.runT:0,dur=o?o.def.dur:30;tt+=dt;if(on&&t<lastT)for(const c of CL)c.st=0;lastT=t;
  for(const c of CL){
   if(!on){c.st=0;c.y=Math.max(0,c.y-dt*2.2);}
   else if(c.st===0){if(t>c.d)c.st=1;}
   else if(c.st===1){c.ph+=dt*c.v*6;c.y+=dt*c.v*1.6*(.3+.7*Math.max(0,Math.sin(c.ph)));if(c.y>=YT){c.y=YT;c.st=2;c.hold=1.4;bells[c.k].s=1;bigS=1;}else if(t>dur-6)c.st=3;}
   else if(c.st===2){c.hold-=dt;if(c.hold<=0)c.st=3;}
   else if(c.st===3){c.y-=dt*(.6+Math.min(2,c.y*.6));if(c.y<=0){c.y=0;c.st=4;c.rest=2;}}
   else if(c.st===4){c.rest-=dt;if(c.rest<=0&&t<dur-16)c.st=1;}
   placeC(c);}
  for(const b of bells){b.s=Math.max(0,b.s-dt*.45);b.m.rotation.x=b.s*.6*Math.sin(tt*11);}
  bigS=Math.max(0,bigS-dt*.3);big.rotation.x=bigS*.5*Math.sin(tt*6);};
 return g;}

/* ---- racing slide: six coloured wavy lanes side by side from a stair-served start deck down to a run-out under a chequered finish arch ---- */
function mkRaceSlide(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,3,{square:true,col:0xe6dcc6,h:.3}),PY=6.7,LC=[RK.red,RK.blue,RK.yellow,RK.green,RK.purple,RK.orange],W=.95,X0=-2.85;
 const cv=new THREE.CatmullRomCurve3([[-4.45,PY],[-3.9,PY-.12],[-2.9,4.75],[-2.1,3.85],[-1.5,3.92],[-.6,2.5],[.2,1.72],[.8,1.8],[1.8,.88],[2.8,.62],[4.2,.58]].map(([z,y])=>new THREE.Vector3(0,y,z)),false,'centripetal');
 const NS=72,SP=[],SN=[],T0=new THREE.Vector3();for(let i=0;i<=NS;i++){const u=i/NS;SP.push(cv.getPointAt(u));cv.getTangentAt(u,T0);SN.push(new THREE.Vector3(0,T0.z,-T0.y).normalize());}
 const yAt=z=>{for(let i=1;i<SP.length;i++)if(SP[i].z>=z){const a=SP[i-1],b=SP[i];return lerp(a.y,b.y,(z-a.z)/(b.z-a.z));}return SP[SP.length-1].y;};
 const strip=(prof,c)=>B.push([r2Strip(SP,SN,prof,[1,0,0]),c]);
 for(let k=0;k<6;k++){const a=X0+k*W;strip([[a+.05,0],[a+W/2,-.035],[a+W-.05,0]],LC[k]);}
 for(let j=1;j<6;j++){const x=X0+j*W;strip([[x-.05,0],[x-.05,.2],[x+.05,.2],[x+.05,0]],0xffffff);}
 strip([[X0-.12,-.18],[X0-.12,.42],[X0+.05,.42],[X0+.05,0]],RK.yellow);strip([[-X0-.05,0],[-X0-.05,.42],[-X0+.12,.42],[-X0+.12,-.18]],RK.yellow);strip([[-X0+.12,-.18],[X0-.12,-.18]],RK.dsteel);
 // run-out cushions and the supports under the slide
 for(let k=0;k<6;k++)B.push([cbox(.85,.42,.28,.08),LC[k],Mx(X0+(k+.5)*W,.78,4.36)]);
 B.push([cbox(6.1,.12,.36,.03),INK,Mx(0,.52,4.36)]);
 let prev=null;for(const z of [-3.5,-2.3,-1.1,.1,1.3,2.4,3.6]){const yb=yAt(z)-.2;if(yb-top<.15)continue;
  for(const x of [-2.75,0,2.75])B.push([cbox(.16,yb-top,.16,.03),RK.dsteel,Mx(x,top+(yb-top)/2,z)]);
  if(yb-top>1.2)B.push(bm([-2.75,yb-.2,z],[2.75,yb-.2,z],.05,RK.dsteel,5));
  if(prev&&prev[1]-top>1.5)for(const x of [-2.75,2.75])B.push(bm([x,top+.25,prev[0]],[x,Math.min(prev[1],yb)-.3,z],.04,RK.steel,4));prev=[z,yb];}
 // the start deck: posts, bracing, railings and a striped canopy
 B.push([cbox(8.4,.25,1.2,.04),RK.red,Mx(.9,PY-.125,-5.0)],[box(8.42,.05,1.22),GOLD,Mx(.9,PY-.22,-5.0)]);
 for(const x of [-3.15,-.2,2.0,4.95])for(const z of [-5.5,-4.5])B.push([cbox(.22,PY-.25-top,.22,.03),RK.yellow,Mx(x,top+(PY-.25-top)/2,z)]);
 for(const [x0,x1] of [[-3.15,-.2],[-.2,2.0],[2.0,4.95]]){B.push(bm([x0,top+.3,-5.5],[x1,PY-.5,-5.5],.045,RK.steel,4),bm([x1,top+.3,-5.5],[x0,PY-.5,-5.5],.045,RK.steel,4));}
 for(const x of [-3.15,4.95])B.push(bm([x,top+.3,-5.5],[x,PY-.5,-4.5],.045,RK.steel,4),bm([x,top+.3,-4.5],[x,PY-.5,-5.5],.045,RK.steel,4));
 railLine(B,[-3.25,PY,-5.55],[5.05,PY,-5.55],.9,RK.white,1.0);railLine(B,[-3.25,PY,-5.55],[-3.25,PY,-4.45],.9,RK.white,.6);railLine(B,[5.05,PY,-5.55],[5.05,PY,-4.45],.9,RK.white,.6);
 railLine(B,[2.98,PY,-4.45],[3.5,PY,-4.45],.9,RK.white,.6);railLine(B,[4.8,PY,-4.45],[5.05,PY,-4.45],.9,RK.white,.5);
 for(const x of [-3.2,5.0])for(const z of [-5.5,-4.45])B.push([cyl(.06,.06,2.4,6),RK.white,Mx(x,PY+1.2,z)]);
 for(const s of [-1,1])for(let k=0;k<10;k++)B.push([box(.85,.05,.82),k%2?CREAM:RK.red,Mx(-3.35+.85*(k+.5),PY+2.6-.41*Math.sin(.35),-5.0+s*.41*Math.cos(.35),0,1,1,1,s*.35)]);
 B.push([cyl(.06,.06,8.6,6),GOLD,Mx(.9,PY+2.62,-5.0,0,1,1,1,0,Math.PI/2)]);flagPole(B,-3.2,PY+2.4,-4.45,.9,RK.yellow);flagPole(B,5.0,PY+2.4,-4.45,.9,RK.blue);
 lightLine(BG,[-3.1,PY+2.25,-4.22],[4.9,PY+2.25,-4.22],14,.06);
 // the staircase up the right-hand side
 const SX=4.15,SZ0=4.3,SZ1=-4.4,NST=25,rise=(PY-top)/NST,run=(SZ0-SZ1)/NST;
 for(let k=0;k<NST;k++)B.push([cbox(1.2,.07,run+.03,.02),RK.dsteel,Mx(SX,top+(k+1)*rise-.035,SZ0-(k+.5)*run)]);
 for(const sx of [-.65,.65]){const x=SX+sx;B.push(bm([x,top,SZ0],[x,PY,SZ1],.07,RK.yellow,6),bm([x,top+.92,SZ0],[x,PY+.92,SZ1],.04,RK.white,5));
  for(let k=0;k<=NST;k+=3){const z=SZ0-k*run,y=top+k*rise;B.push([cyl(.03,.03,.92,5),RK.white,Mx(x,y+.46,z)]);}
  for(const k of [6,13,19]){const z=SZ0-k*run,y=top+k*rise;B.push([cbox(.14,y-top,.14,.03),RK.yellow,Mx(x,top+(y-top)/2,z)]);}}
 // the chequered finish arch with a lamp for every lane
 for(const s of [-1,1])B.push([cbox(.25,2.6,.25,.04),0xffffff,Mx(s*3.25,top+1.3,3.2)],[box(.27,.18,.27),RK.red,Mx(s*3.25,top+.6,3.2)],[box(.27,.18,.27),RK.red,Mx(s*3.25,top+1.6,3.2)],[sph(.14,8,6),GOLD,Mx(s*3.25,top+2.72,3.2)]);
 B.push([cbox(6.75,.6,.12,.03),INK,Mx(0,top+2.35,3.2)]);for(let i=0;i<14;i++)for(let j=0;j<2;j++)if((i+j)%2)for(const s of [-1,1])B.push([box(.47,.27,.012),0xffffff,Mx(-3.05+i*.47,top+2.21+j*.29,3.2+s*.066)]);
 for(let k=0;k<6;k++)BG.push([sph(.09,8,6),LC[k],Mx(X0+(k+.5)*W,top+1.97,3.2)]);
 // spectators' benches, a winners' podium, booth and lamps
 r2Bench(B,-4.6,top,-1.6,Math.PI/2);r2Bench(B,-4.6,top,.8,Math.PI/2);
 for(const [x,h,c] of [[-4.5,.6,GOLD],[-5.05,.4,0xc0c6cc],[-3.95,.25,0xc98a4b]])B.push([cbox(.52,h,.6,.03),c,Mx(x,top+h/2,3.0)]);
 B.push([lathe([[.0,0],[.1,0],[.04,.06],[.04,.16],[.14,.24],[.15,.4],[0,.4]],10),GOLD,Mx(-4.5,top+.6,3.0)]);
 rkBooth(B,BG,-4.9,4.95,0,RK.red,.9,top);lampPost(B,BG,-5.2,top,-5.2,2.6);lampPost(B,BG,-5.2,top,2.0,2.6);lampPost(B,BG,5.25,top,5.1,2.6);
 part(B,g);glow(BG,g);
 // riders: two per lane taking turns, each with a sled mat in the lane's colour
 const P1=new THREE.Vector3(),T1=new THREE.Vector3(),RD=[],XA=new THREE.Vector3(1,0,0),VW=3.9;
 const slideU=p=>p<.8?.84*Math.pow(p/.8,1.3):.84+.16*Math.sin((p-.8)/.2*Math.PI/2);
 for(let i=0;i<12;i++){const k=i%6,xk=X0+(k+.5)*W,m=seat(g,xk,PY+.1,SZ1,0,.8);m.rotation.order='YXZ';
  const mat=new THREE.Mesh(vc([[cbox(.5,.05,.9,.02),LC[k],Mx()]]),VCM);mat.castShadow=true;m.add(mat);
  const path=[[xk,.58,4.1],[xk,top,4.85],[SX,top,4.85],[SX,top,4.5],[SX,PY,-4.35],[SX,PY,-5.05],[xk,PY,-5.05],[xk,PY,-4.45]],cum=[0];
  for(let j=1;j<path.length;j++){const a=path[j-1],b=path[j];cum.push(cum[j-1]+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]));}
  RD.push({m,mat,k,xk,path,cum,off:i<6?0:6,sp:.88+hash(i*5+3)*.24});}
 const placeR=(r,tau)=>{const m=r.m,Ts=3.4/r.sp;
  const s=(tau-Ts-.8)*VW;
  if(tau<Ts+.8||s>=r.cum[r.cum.length-1]){const u=tau<Ts?slideU(tau/Ts):tau<Ts+.8?1:0;cv.getPointAt(u,P1);cv.getTangentAt(u,T1);const pitch=-Math.atan2(T1.y,T1.z),lean=.7+.4*Math.max(0,pitch);
   m.position.set(r.xk,P1.y+.1,P1.z);m.rotation.set(pitch-lean,0,0);r.mat.position.set(0,-.1,.25).applyAxisAngle(XA,lean);r.mat.rotation.set(lean,0,0);return;}
 let j=1;while(j<r.cum.length-1&&r.cum[j]<s)j++;
  const a=r.path[j-1],b=r.path[j],q=clamp((s-r.cum[j-1])/Math.max(1e-6,r.cum[j]-r.cum[j-1]),0,1);
  m.position.set(lerp(a[0],b[0],q),lerp(a[1],b[1],q)+.38+Math.abs(Math.sin(s*3.2))*.06,lerp(a[2],b[2],q));m.rotation.set(0,Math.atan2(b[0]-a[0],b[2]-a[2]),0);
  r.mat.position.set(.3,.08,0);r.mat.rotation.set(0,0,Math.PI/2);};
 for(const r of RD)placeR(r,r.off);
 g.userData.anim=(dt,on,o)=>{const t=on&&o?o.runT:0;for(const r of RD)placeR(r,(t+r.off)%12);};
 return g;}

/* ---- shell whirl: seven shell cars on a turning platform whose decks ride up and down a wavy track; each car spins freely on its pivot ---- */
function mkShellWhirl(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,3,{col:0xdcecf2,rail:true}),YH=top+.9,A=.36,RT=4.3,R1=1.6,R2=5.0,RC=3.45,NW=7,span=Math.PI*2/NW;
 const WC=[0x2fb3c4,0xf2d7a6,0x6fcf97,0xf7a6b8,0x7aa8f0,0xffd27f,0xb79cf2],SC=[0xff7f6e,0xff8fb1,0xffb36b,0xb48cff,0x4fd1c5,0xffd84d,0x6fb7ff];
 rkRings(B,top+.02,[5.3,5.12],[0x5bc0be,0xdcecf2],40);
 // central column with an open clam and a glowing pearl
 B.push([lathe([[.95,top],[.95,top+.3],[.7,top+.42],[.55,top+.6],[.5,3.0]],14),0xff8a80,Mx()],[band(.97,.07,14),GOLD,Mx(0,top+.24,0)],[cyl(.53,.53,.08,14),GOLD,Mx(0,2.2,0)]);
 B.push([lathe([[0,2.98],[.55,3.02],[.98,3.22],[1.08,3.38],[1.0,3.4],[.9,3.3],[.5,3.14],[0,3.12]],16),0xffb3a7,Mx()]);
 B.push([new THREE.CylinderGeometry(1.2,1.2,.08,12,1,false,-Math.PI/2,Math.PI),0xffd0c8,Mx(0,3.3,-.72,0,1,1,1,-Math.PI/2-.38)]);
 for(let i=0;i<9;i++){const b=-1.3+i*2.6/8;B.push([sph(1,6,4),i%2?0xffd0c8:0xff9d8f,Mx(-Math.sin(b)*.62,3.3+Math.cos(b)*.62*Math.cos(.38),-.72-Math.cos(b)*.62*Math.sin(.38),0,.15,.66,.16,-.38,b)]);}
 BG.push([sph(.36,14,10),0xfff6e6,Mx(0,3.6,0)]);lightRing(BG,1.08,3.42,16,.06);
 // the wavy track the decks ride on
 const tp=[];for(let k=0;k<72;k++){const a=k/72*Math.PI*2;tp.push(new THREE.Vector3(Math.cos(a)*RT,YH-.41+A*Math.cos(3*a),Math.sin(a)*RT));}
 B.push([new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tp,true),144,.09,5,true),RK.steel]);
 for(let k=0;k<24;k++){const a=k/24*Math.PI*2,y=YH-.5+A*Math.cos(3*a);if(y-top>.08)B.push([cyl(.05,.06,y-top,5),RK.dsteel,Mx(Math.cos(a)*RT,top+(y-top)/2,Math.sin(a)*RT)]);}
 rkBooth(B,BG,-4.85,4.85,-Math.PI/4,RK.teal);lampPost(B,BG,4.95,0,4.95,2.6);lampPost(B,BG,4.95,0,-4.95,2.6);lampPost(B,BG,-4.95,0,-4.95,2.6);
 part(B,g);glow(BG,g);
 // the turning hub
 const pl=new THREE.Group();g.add(pl);const H=[],HG=[];
 H.push([lathe([[.75,YH-.16],[1.72,YH-.16],[1.72,YH+.1],[.75,YH+.1],[.75,YH-.16]],21),INK,Mx()],[band(1.73,.07,21),GOLD,Mx(0,YH+.02,0)]);
 for(let k=0;k<14;k++)H.push([lathe([[1.66,YH+.102],[.8,YH+.102]],1,k/14*Math.PI*2,Math.PI*2/14),k%2?0x5bc0be:CREAM,Mx()]);
 lightRing(HG,1.76,YH-.06,21,.06);part(H,pl);glow(HG,pl);
 // a deck sector (hinge space: x runs out from the hinge at R1) and a shell car
 const wedgeGeo=c=>{const ph0=Math.PI/2-span/2+.012,phl=span-.024,lt=r2Tint(c,.4),L=[
   [lathe([[R1,-.12],[R2,-.12],[R2,.08],[R1,.08],[R1,-.12]],6,ph0,phl),c,Mx(-R1,0,0)],[lathe([[4.75,.082],[2.3,.082]],6,ph0+.04,phl-.08),lt,Mx(-R1,0,0)],
   [lathe([[R2+.02,-.42],[R2+.02,.1]],6,ph0,phl),c,Mx(-R1,0,0)],[lathe([[R2+.04,.05],[R2+.04,.12]],6,ph0,phl),GOLD,Mx(-R1,0,0)],
   [cyl(.6,.66,.1,14),RK.dsteel,Mx(RC-R1,.13,0)],[cyl(.1,.1,.14,10),RK.rubber,Mx(RT-R1,-.23,0,0,1,1,1,0,Math.PI/2)],[box(.1,.12,.2),RK.dsteel,Mx(RT-R1,-.14,0)]];
  for(const s of [-1,1]){const rm=(R1+R2)/2,e=span/2-.012;L.push([box(R2-R1,.21,.03),GOLD,Mx(rm*Math.cos(e)-R1,-.02,s*rm*Math.sin(e),-s*e)]);}
  return vc(L);};
 const shellGeo=c=>{const lt=r2Tint(c,.45),L=[[lathe([[0,0],[.82,0],[.97,.1],[1.02,.4],[.97,.5],[.9,.46],[.84,.2],[0,.2]],16),c,Mx()],[new THREE.TorusGeometry(.99,.05,4,20),GOLD,Mx(0,.5,0,0,1,1,1,Math.PI/2)],
   [cbox(1.5,.16,.5,.05),CREAM,Mx(0,.37,-.25)],[new THREE.CylinderGeometry(1.08,1.08,.08,12,1,false,-Math.PI/2,Math.PI),lt,Mx(0,.42,-.66,0,1,1,1,-Math.PI/2)],[cbox(.5,.2,.14,.04),rkDk(c,.8),Mx(0,.44,-.6)],
   [cyl(.03,.03,1.2,6),GOLD,Mx(0,.66,.42,0,1,1,1,0,Math.PI/2)],[cyl(.025,.025,.2,5),GOLD,Mx(.6,.56,.42)],[cyl(.025,.025,.2,5),GOLD,Mx(-.6,.56,.42)]];
  for(let i=0;i<9;i++){const b=-1.3+i*2.6/8;L.push([sph(1,6,4),i%2?lt:c,Mx(-Math.sin(b)*.6,.42+Math.cos(b)*.6,-.66,0,.15,.62,.15,0,b)]);}
  return vc(L);};
 const W=[];for(let k=0;k<NW;k++){const a=k*span,wg=new THREE.Group();wg.rotation.y=-a;pl.add(wg);const hg=new THREE.Group();hg.position.set(R1,YH,0);wg.add(hg);
  const dm=new THREE.Mesh(wedgeGeo(WC[k]),VCM);dm.castShadow=dm.receiveShadow=true;hg.add(dm);
  const WG=[];for(const f of [-.33,0,.33]){const ph=f*span;WG.push([BULB,WARM,Mx(Math.cos(ph)*(R2+.05)-R1,-.16,Math.sin(ph)*(R2+.05),0,.065)]);}glow(WG,hg);
  const car=new THREE.Mesh(shellGeo(SC[k]),VCM);car.castShadow=car.receiveShadow=true;car.position.set(RC-R1,.18,0);const th=hash(k*13+7)*6.28;car.rotation.y=th;hg.add(car);
  for(const x of [-.42,0,.42])seat(car,x,.45,-.15,0,.8);W.push({a,hg,car,th,w:0});}
 let Om=0,psi=0;const OM=.78;
 const step=(dt,on)=>{Om=smooth(Om,on?OM:0,dt*.35);psi+=Om*dt;pl.rotation.y=psi;const f=Om/OM;
  for(const w of W){const al=w.a-psi,tl=Math.atan(A*Math.cos(3*al)/(RT-R1));w.hg.rotation.z=tl;
   const Fx=Om*Om*RC-9.8*Math.sin(tl),Fz=2.4*Math.sin(3*al)*f,acc=1.1*(-Math.cos(w.th)*Fx+Math.sin(w.th)*Fz)-(on?.3:.9)*w.w;
   w.w=clamp(w.w+acc*dt,-4,4);w.th+=w.w*dt;w.car.rotation.y=w.th;}};
 step(0,false);g.userData.anim=step;
 return g;}

Object.assign(RIDES_MORE,{
 trampoline:{n:_t('טרמפולינות','Trampolines'),s:2,cost:1000,price:2,cap:6,dur:22,ex:2.3,in:.9,na:.5,up:20,mk:mkTrampolines,d:_t('קופצים עד השמיים','Bounce sky-high'),cat:'kids'},
 froghop:{n:_t('הצפרדע הקופצת','Frog Hopper'),s:2,cost:1500,price:3,cap:6,dur:18,ex:2.8,in:2.2,na:1.0,up:30,mk:mkFrogHop,d:_t('מגדל נפילה קטן','A little drop tower'),cat:'kids'},
 tugboat:{n:_t('סירת הגוררת','Tugboat'),s:2,cost:1400,price:3,cap:10,dur:20,ex:2.6,in:1.6,na:1.8,up:30,mk:mkTugBoat,d:_t('מתנדנדת על הגלים','Rocking on the waves'),cat:'kids'},
 climbwall:{n:_t('קיר הטיפוס','Climbing Wall'),s:2,cost:1600,price:3,cap:6,dur:30,ex:3.0,in:1.4,na:.2,up:30,mk:mkClimbWall,d:_t('מי יגיע לפעמון?','Who will ring the bell?'),cat:'family'},
 racingslide:{n:_t('מגלשות המרוץ','Racing Slides'),s:3,cost:1900,price:3,cap:12,dur:24,ex:3.3,in:2.0,na:.4,up:40,mk:mkRaceSlide,d:_t('שישה מסלולים במקביל','Six lanes side by side'),cat:'family'},
 tiltwhirl:{n:_t('הקונכיות המסתחררות','Whirling Shells'),s:3,cost:2300,price:5,cap:21,dur:22,ex:4.0,in:3.6,na:3.8,up:55,mk:mkShellWhirl,d:_t('קונכיות על דיסק גלי','Shells on a wavy disc'),cat:'family'},
});
