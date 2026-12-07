
/* ================= riders shown on rides ================= */
let SEATS=[];
const RPAL={sh:[0xe8433f,0x3a86ff,0x25a866,0xffc23d,0x8f5cf7,0xff6fa8,0xff8a1f,0x14b8a6,0xffffff,0x64748b,0x2a2140,0x9ad0ff],sk:[0xf3d0b4,0xebbd98,0xdba57e,0xbf8459,0x96633f],hr:[0x1d1612,0x2e2016,0x4a3020,0x6b4a2a,0xa8844e,0x8d8d8d],pa:[0x27324d,0x222226,0x4a4f5a,0x56432f,0x34466e,0x5e2b36]};
// seated riders share the guests' body parts (built in c-models.js: riderGeo / mkRiderSet), posed sitting
const RIDERG=mkRiderSet();
const RMAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72});
function seat(parent,x,y,z,ry=0,sc=1){const m=new THREE.Mesh(RIDERG[(Math.random()*RIDERG.length)|0],RMAT);m.position.set(x,y,z);m.rotation.y=ry;if(sc!==1)m.scale.setScalar(sc);m.visible=false;m.castShadow=true;m.userData.rider=1;parent.add(m);SEATS.push(m);return m;}
function shuffleArr(a){for(let i=a.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]];}return a;}
function showRiders(o){const S=o.grp&&o.grp.userData.seats;if(!S||!S.length)return;const cap=o.def?o.def.cap:12,n=o.riders.length,v=n?Math.min(S.length,Math.max(1,Math.round(n*S.length/cap))):0;if(o._shown===v)return;o._shown=v;for(let i=0;i<S.length;i++)S[i].visible=i<v;}
const out=a=>Math.atan2(Math.cos(a),Math.sin(a));

/* ================= shared helpers ================= */
const PAL=[0xe8433f,0x3a86ff,0xffc23d,0x25a866,0x8f5cf7,0xff6fa8,0xff8a1f,0x14b8a6];
const waterT=canvasTex(256,256,(x,w,h)=>{const gr=x.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#2c8bcf');gr.addColorStop(1,'#3aa7e2');x.fillStyle=gr;x.fillRect(0,0,w,h);x.strokeStyle='rgba(255,255,255,.33)';x.lineWidth=2.2;const r=seeded(5);
 for(let k=0;k<30;k++){const y=r()*h,x0=r()*w;for(const dx of [-w,0,w])for(const dy of [-h,0,h]){x.beginPath();x.moveTo(x0+dx,y+dy);x.bezierCurveTo(x0+dx+18,y+dy-6,x0+dx+38,y+dy+6,x0+dx+58,y+dy);x.stroke();}}},[1,1]);
const WATERMAT=new THREE.MeshStandardMaterial({map:waterT,roughness:.12,metalness:.05,transparent:true,opacity:.9,side:THREE.DoubleSide});
const VCMD=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide});
// a stone base for a ride of footprint s (see rkBase below); returns the deck height
function pad(g,s,col=0xe8dcc5,round=true,o={}){const L=[],h=rkBase(L,s,Object.assign({col,square:!round},o));part(L,g);return h;}
// a ring of n light bulbs; push into a glow list (glow()) so they read as lit
function bulbs(L,r,y,n,c=WARM){lightRing(L,r,y,n,.11,c);}
function curveOf(pts,closed=true){return new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),closed,'centripetal');}
function ellipseCurve(a,b,y=0,n=40){const p=[];for(let k=0;k<n;k++){const t=k/n*Math.PI*2;p.push([Math.cos(t)*a,y,Math.sin(t)*b]);}return curveOf(p);}
function follow(curve,vehs,speed,opts={}){const L=curve.getLength(),P=new THREE.Vector3(),Tg=new THREE.Vector3();let sp=0;
 vehs.forEach((v,i)=>{if(v.u===undefined)v.u=i/vehs.length;v.f=v.f||1;v.m.rotation.order='YXZ';});
 return (dt,on)=>{sp+=((on?speed:0)-sp)*Math.min(1,dt*(opts.acc||1.2));let lead=1;
  if(opts.grav&&opts.shared){curve.getTangentAt(((vehs[0].u%1)+1)%1,Tg);lead=clamp(1-Tg.y*opts.grav,.35,3.2);}
  for(const v of vehs){let f=lead;const u0=((v.u%1)+1)%1;if(opts.grav&&!opts.shared){curve.getTangentAt(u0,Tg);f=clamp(1-Tg.y*opts.grav,.35,3.2);}
   v.u=(((v.u+sp*f*v.f*dt/L)%1)+1)%1;curve.getPointAt(v.u,P);curve.getTangentAt(v.u,Tg);v.m.position.copy(P);if(v.dy)v.m.position.y+=v.dy;v.m.rotation.y=Math.atan2(Tg.x,Tg.z);v.m.rotation.x=opts.pitch?-Math.asin(clamp(Tg.y,-1,1)):0;
   if(v.sub)v.sub.rotation.y+=dt*(v.subSp||0)*(sp/speed);if(opts.open)v.m.visible=v.u<.985;}};}
function stripGeo(curve,n,w,yOff,closed=true){const P=new THREE.Vector3(),Tg=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),sd=new THREE.Vector3(),pos=[],uv=[],idx=[],L=curve.getLength();
 for(let i=0;i<=n;i++){const u=Math.min(i/n,closed?.99999:1);curve.getPointAt(u,P);curve.getTangentAt(u,Tg);sd.crossVectors(Tg,up).normalize();pos.push(P.x-sd.x*w,P.y+yOff,P.z-sd.z*w,P.x+sd.x*w,P.y+yOff,P.z+sd.z*w);uv.push(u*L/4,0,u*L/4,1);if(i<n){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;}
// an open flume/channel along a curve (w half-width, h wall height) with water and timber trestles; opts: closed, sup, supCol, water, every
function trough(curve,n,w,h,col,opts={}){const g=new THREE.Group(),closed=opts.closed!==false,P=new THREE.Vector3(),Tg=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),sd=new THREE.Vector3(),C=new THREE.Color(col),pos=[],cols=[],idx=[];
 const prof=[[-w-.22,h],[-w,h],[-w,0],[w,0],[w,h],[w+.22,h],[w+.22,-.18],[-w-.22,-.18]],shade=[1.2,1,.75,.75,1,1.2,.62,.62],np=prof.length,L=[],sc=opts.supCol||0x8a7a66,ev=opts.every||7;
 for(let i=0;i<=n;i++){const u=Math.min(i/n,closed?.99999:1);curve.getPointAt(u,P);curve.getTangentAt(u,Tg);sd.crossVectors(Tg,up).normalize();
  prof.forEach(([s,y],j)=>{pos.push(P.x+sd.x*s,P.y+y,P.z+sd.z*s);const d=shade[j];cols.push(Math.min(1,C.r*d),Math.min(1,C.g*d),Math.min(1,C.b*d));});
  if(i<n)for(let k=0;k<np;k++){const a=i*np+k,b=i*np+(k+1)%np;idx.push(a,b,a+np,b,b+np,a+np);}
  if(opts.sup!==false&&i%ev===0&&P.y>1.2){const hy=P.y-.2,ox=sd.x*(w+.12),oz=sd.z*(w+.12),ry=Math.atan2(Tg.x,Tg.z);
   L.push([box(.16,hy,.16),sc,Mx(P.x+ox,hy/2,P.z+oz)],[box(.16,hy,.16),sc,Mx(P.x-ox,hy/2,P.z-oz)],[box(w*2+.56,.16,.2),sc,Mx(P.x,hy-.08,P.z,ry)],[box(.28,.12,.28),RK.stone,Mx(P.x+ox,.06,P.z+oz)],[box(.28,.12,.28),RK.stone,Mx(P.x-ox,.06,P.z-oz)]);
   if(hy>1.8)L.push(bm([P.x+ox,.15,P.z+oz],[P.x-ox,hy-.3,P.z-oz],.045,sc,4));}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));geo.setIndex(idx);geo.computeVertexNormals();
 const m=new THREE.Mesh(geo,VCMD);m.castShadow=m.receiveShadow=true;g.add(m);
 if(opts.water!==false){const wm=new THREE.Mesh(stripGeo(curve,n,w-.02,h*.42,closed),WATERMAT);g.add(wm);}
 if(L.length)part(L,g);return g;}
function mkSplash(parent){const geo=sph(.2,6,4),mat=new THREE.MeshStandardMaterial({color:0xeaf7ff,transparent:true,opacity:.8,roughness:.2}),drops=[];
 for(let k=0;k<18;k++){const m=new THREE.Mesh(geo,mat);m.visible=false;parent.add(m);drops.push({m,vx:0,vy:0,vz:0,life:0});}
 return {fire(x,y,z,s=1){for(const d of drops){d.m.visible=true;d.m.position.set(x,y,z);const a=Math.random()*6.283,r=rnd(1,3.2)*s;d.vx=Math.cos(a)*r;d.vz=Math.sin(a)*r;d.vy=rnd(3,6.5)*s;d.life=1.3;d.m.scale.setScalar(rnd(.6,1.5)*s);}},
  upd(dt){for(const d of drops){if(d.life<=0)continue;d.life-=dt;d.vy-=9.8*dt;d.m.position.x+=d.vx*dt;d.m.position.y+=d.vy*dt;d.m.position.z+=d.vz*dt;if(d.life<=0||d.m.position.y<.1){d.m.visible=false;d.life=0;}}}};}
function cable(parent,col=0x555566){const m=mesh(cyl(.035,.035,1,4),M(col),0,0,0,parent,false);const a=new THREE.Vector3(),b=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);
 m.userData.set=(p,q)=>{a.set(...p);b.set(...q);m.position.copy(a).add(b).multiplyScalar(.5);const d=b.clone().sub(a);m.scale.y=d.length();m.quaternion.setFromUnitVectors(up,d.normalize());};return m;}
function treeMesh(parent,type,x,z,s=1){const t=new THREE.Mesh(TREES[type].trunk,TRUNKMAT),l=new THREE.Mesh(TREES[type].leaf,LEAFMAT[type]);for(const m of [t,l]){m.position.set(x,0,z);m.scale.setScalar(s);m.castShadow=true;parent.add(m);}}
const smooth=(c,t,k)=>c+(t-c)*Math.min(1,k);

/* ---- ride detail kit (used by the rides below; names start with rk to stay clear of other files) ---- */
const RK={stone:0xeee3cb,stone2:0xe2d5b8,kick:0xb7a78d,steel:0x9aa0aa,dsteel:0x5b6270,wood:0xb07a46,glass:0x2b3a4a,lglass:0x9fd0e2,
 red:0xd8433c,blue:0x3a86ff,green:0x25a866,purple:0x8f5cf7,orange:0xff8a1f,teal:0x14b8a6,pink:0xff6fa8,yellow:0xffc23d,white:0xf6f2ea,rubber:0x2b2b30,pad:0x34304a};
const rkDk=(c,f=.62)=>new THREE.Color(c).multiplyScalar(f).getHex();
// push parts relative to a transform: P(geo,col,localMatrix)
const rkAt=(L,R)=>(g,c,m)=>L.push([g,c,m?R.clone().multiply(m):R.clone()]);
// a railing along an arc of radius r from angle a0 (radians from +x toward +z) over span
function rkRailArc(L,r,y,h,n,col,a0,span){for(let k=0;k<=n;k++){const a=a0+k/n*span;L.push([cyl(.04,.05,h,5),col,Mx(Math.cos(a)*r,y+h/2,Math.sin(a)*r)]);}
 for(const f of [1,.5])L.push([new THREE.TorusGeometry(r,f===1?.045:.03,4,Math.max(6,Math.round(n*1.5)),span),col,Mx(0,y+h*f,0,0,1,1,1,Math.PI/2,a0)]);}
// a round railing whose opening (gap radians) is centred on angle gc
const rkRailRing=(L,r,y,h,n,col,gc=Math.PI/2,gap=0)=>rkRailArc(L,r,y,h,n,col,gc+gap/2,Math.PI*2-gap);
// the stone base of a ride with footprint s: kick band, gold lip, coloured deck, a short flight of steps toward the gate (+z),
// optional railing (o.rail) with its opening at the steps. o: {col,square,r,h,steps,gx,sw,rail,railCol,railR}. Returns the deck height.
function rkBase(L,s,o={}){const r=o.r||s*2-.35,h=o.h||.34,col=o.col??0xe8dcc5,n=o.n||40,sq=!!o.square;
 if(sq){L.push([box(r*2+.24,.12,r*2+.24),RK.kick,Mx(0,.06,0)],[cbox(r*2,h-.03,r*2,.06),RK.stone,Mx(0,(h-.03)/2+.015,0)],[box(r*2-.5,.03,r*2-.5),col,Mx(0,h+.01,0)]);
  for(const [x,z,ry] of [[0,r,0],[0,-r,0],[r,0,Math.PI/2],[-r,0,Math.PI/2]])L.push([box(r*2+.03,.05,.05),GOLD,Mx(x,h-.06,z,ry)]);}
 else L.push([cyl(r+.1,r+.14,.12,n),RK.kick,Mx(0,.06,0)],[lathe([[r,.1],[r,h-.08],[r+.05,h-.05],[r+.05,h],[0,h]],n),RK.stone,Mx()],[band(r+.06,.05,n),GOLD,Mx(0,h-.03,0)],[cyl(r-.28,r-.28,.03,n),col,Mx(0,h+.012,0)]);
 const gx=o.gx??(s%2?0:2),w=o.sw||Math.min(2.4,1.2+s*.25),hw=Math.abs(gx)+w/2;let zi=sq?r:Math.sqrt(Math.max(0,r*r-hw*hw));zi=Math.min(zi,s*2-.64);
 if(o.steps!==false){steps(L,gx,0,zi+.6,0,w,2,h/2,.3,RK.stone2);for(const sx of [-1,1]){const x=gx+sx*(w/2+.13);L.push([cbox(.24,h+.22,.5,.04),RK.stone,Mx(x,(h+.22)/2,zi+.3)],[sph(.1,8,6),GOLD,Mx(x,h+.3,zi+.48)]);}}
 if(o.rail){const rr=o.railR||r-.14,ga=Math.atan2(zi,gx),gap=(w+.5)/rr;rkRailRing(L,rr,h,.85,Math.round(rr*4.5),o.railCol||RK.white,ga,gap);}
 return h;}
// a three-chord lattice truss from a to b (w = face width), zig-zag diagonals
function rkTruss(L,a,b,w,col,n,r=.06){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),len=d.length();d.normalize();
 const up=Math.abs(d.y)>.9?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0),u=new THREE.Vector3().crossVectors(d,up).normalize(),v=new THREE.Vector3().crossVectors(d,u);
 n=n||Math.max(2,Math.round(len/(w*1.3)));const c=[0,1,2].map(i=>{const t=i/3*Math.PI*2+Math.PI/2;return u.clone().multiplyScalar(Math.cos(t)*w*.577).addScaledVector(v,Math.sin(t)*w*.577);});
 const P=(i,k)=>A.clone().addScaledVector(d,len*k/n).add(c[i%3]).toArray();
 for(let i=0;i<3;i++)L.push(bm(P(i,0),P(i,n),r,col,5));
 for(let k=0;k<n;k++)for(let i=0;i<3;i++)L.push(k%2?bm(P(i,k),P(i+1,k+1),r*.6,col,4):bm(P(i+1,k),P(i,k+1),r*.6,col,4));}
// a little operator booth (faces +z after ry); G = glow list for its signal lamps
function rkBooth(L,G,x,z,ry=0,col=RK.red,sc=1,y=0){const R=Mx(x,y,z,ry,sc),P=rkAt(L,R);
 P(cbox(1.34,.16,1.24,.04),RK.kick,Mx(0,.08,0));P(cbox(1.16,1.0,1.06,.05),RK.white,Mx(0,.66,0));P(box(1.2,.09,1.1),col,Mx(0,1.2,0));
 for(const sx of [-1,1])for(const sz of [-1,1])P(box(.09,.95,.09),col,Mx(sx*.54,1.7,sz*.49));
 P(box(.99,.82,.03),RK.lglass,Mx(0,1.68,.5));P(box(.03,.82,.9),RK.lglass,Mx(.55,1.68,0));P(box(.03,.82,.9),RK.lglass,Mx(-.55,1.68,0));P(box(1.1,.9,.06),RK.white,Mx(0,1.68,-.5));
 P(box(.9,.07,.34),RK.dsteel,Mx(0,1.27,.32,0,1,1,1,-.25));P(cbox(1.56,.16,1.46,.05),col,Mx(0,2.24,0));P(box(1.58,.05,1.48),GOLD,Mx(0,2.15,0));P(cbox(1.2,.1,1.1,.04),RK.white,Mx(0,2.36,0));
 if(G){G.push([BULB,0xff4a3d,R.clone().multiply(Mx(.38,2.47,.38,0,.08))],[BULB,0x5dff8a,R.clone().multiply(Mx(.16,2.47,.38,0,.08))]);}}
// a bucket seat whose cushion top centre is the local origin (rider spot), facing +z; o.bar adds a lap bar, o.otsr shoulder bars
function rkChair(L,R,col,o={}){const P=rkAt(L,R),dk=rkDk(col,.7);
 P(cbox(.5,.13,.5,.04),col,Mx(0,-.065,.02));P(cbox(.52,.66,.11,.04),col,Mx(0,.3,-.24,0,1,1,1,-.1));P(cbox(.42,.08,.4,.03),dk,Mx(0,.005,.03));
 for(const sx of [-1,1])P(cbox(.07,.22,.46,.02),dk,Mx(sx*.27,.08,0));
 if(o.otsr){for(const sx of [-1,1])P(cbox(.1,.5,.12,.03),RK.rubber,Mx(sx*.15,.42,-.04,0,1,1,1,.25));P(cbox(.4,.1,.12,.03),RK.rubber,Mx(0,.2,.18));P(cyl(.025,.025,.34,6),RK.yellow,Mx(0,.27,.24,0,1,1,1,0,Math.PI/2));}
 else if(o.bar!==false){P(cyl(.025,.025,.5,6),GOLD,Mx(0,.27,.26,0,1,1,1,0,Math.PI/2));for(const sx of [-1,1])P(cyl(.022,.022,.24,5),GOLD,Mx(sx*.25,.16,.22));}}
// a ring of concentric coloured discs (deck pattern)
function rkRings(L,y,rs,cols,n=32){rs.forEach((r,i)=>L.push([cyl(r,r,.02,n),cols[i%cols.length],Mx(0,y+.006*i,0)]));}
// a gabled canopy over a track at curve position u: len along the track, half = half-width of the channel; side (+1/-1) puts the boarding deck on the track's right/left
function rkCanopy(L,G,cv,u,len,half,col=RK.red,side=1,dw=1.2,deck=true){const P=cv.getPointAt(u),T=cv.getTangentAt(u),R=Mx(P.x,0,P.z,Math.atan2(T.x,T.z)),A=rkAt(L,R),y0=P.y,H=y0+2.9;
 if(deck)A(cbox(dw,y0+.1,len,.05),RK.wood,Mx(side*(half+.1+dw/2),(y0+.1)/2,0));
 const xo=side*(deck?half+.1+dw-.1:half+.2),xi=-side*(half+.2),cx=(xo+xi)/2,hw=Math.abs(xo-xi)/2+.35;
 for(const x of [xi,xo])for(const z of [-len/2+.2,len/2-.2])A(cyl(.07,.09,H,6),RK.wood,Mx(x,H/2,z));
 for(const x of [xi,xo])A(box(.14,.16,len),RK.wood,Mx(x,H,0));
 for(const s of [-1,1])A(cbox(hw*1.1,.08,len+.5,.03),col,Mx(cx+s*hw*.46,H+.28,0,0,1,1,1,0,-s*.5));
 A(cyl(.06,.06,len+.5,6),GOLD,Mx(cx,H+.52,0,0,1,1,1,Math.PI/2));
 if(G)for(const z of [-len/3,0,len/3])G.push([sph(.11,8,6),WARM,R.clone().multiply(Mx(cx,H-.05,z))]);}
// curve parameter of the point nearest to (x,z)
function rkNearU(cv,x,z){const P=new THREE.Vector3();let bu=0,bd=1e9;for(let i=0;i<300;i++){cv.getPointAt(i/300,P);const d=(P.x-x)**2+(P.z-z)**2;if(d<bd){bd=d;bu=i/300;}}return bu;}
// a rectangular pool (inner w x d, centred at cx,cz): stone coping with a gold lip, tiled band and floor, water surface added to g
function rkPool(L,g,cx,cz,w,d,h=.6){for(const [x,z,l,ry] of [[0,d/2+.2,w+.8,0],[0,-d/2-.2,w+.8,0],[w/2+.2,0,d,Math.PI/2],[-w/2-.2,0,d,Math.PI/2]])L.push([cbox(l,h,.4,.05),RK.stone,Mx(cx+x,h/2,cz+z,ry)],[box(l+.02,.05,.44),GOLD,Mx(cx+x,h-.04,cz+z,ry)]);
 L.push([box(w,.08,d),0x3a9ad0,Mx(cx,.1,cz)]);for(const [x,z,l,ry] of [[0,d/2-.02,w,0],[0,-d/2+.02,w,0],[w/2-.02,0,d,Math.PI/2],[-w/2+.02,0,d,Math.PI/2]])L.push([box(l,.25,.04),0x7fd0f0,Mx(cx+x,h-.2,cz+z,ry)]);
 mesh(box(w-.05,.06,d-.05),WATERMAT,cx,h-.12,cz,g,false);}
// build parts around the origin with f(list), then move them all by matrix m into L
function rkMove(L,m,f){const T=[];f(T);for(const p of T)p[2]=m.clone().multiply(p[2]||new THREE.Matrix4());L.push(...T);}
// a low-poly rock
const rkRock=(L,x,y,z,s,c=0x8d8a86,ry=0)=>L.push([new THREE.DodecahedronGeometry(s,0),c,Mx(x,y,z,ry,1,.62,1.1)]);

/* ================= 23 more rides ================= */
// kiddie arm ride: six little planes or helicopters on lifting arms around a control tower
function mkArmRide(kind){const g=new THREE.Group(),heli=kind==='heli',B=[],BG=[],C1=heli?RK.teal:RK.yellow,C2=heli?RK.green:RK.red;
 const top=rkBase(B,2,{col:heli?0xcde9d6:0xc7e4fb,rail:true});
 B.push([lathe([[1.05,top],[1.05,top+.28],[.92,top+.36],[.52,top+.5],[.36,top+.62],[.36,1.24]],14),INK,Mx()],[band(1.07,.06,14),GOLD,Mx(0,top+.24,0)]);
 B.push([cyl(.24,.3,2.5,10),C1,Mx(0,2.95,0)],[cyl(.31,.31,.08,10),GOLD,Mx(0,1.86,0)],[cyl(.28,.28,.08,10),GOLD,Mx(0,2.9,0)]);
 // the control-tower lantern on top
 B.push([lathe([[.3,3.6],[.62,3.86],[.66,3.92],[.66,4.0],[0,4.0]],10),INK,Mx()],[cyl(.56,.56,.62,10),CREAM,Mx(0,4.32,0)],[cyl(.6,.6,.08,10),GOLD,Mx(0,4.66,0)]);
 panelRing(B,.565,4.34,10,.38,[RK.lglass],.03);
 stripedRoof(B,[[.82,0],[.5,.42],[.12,.78]],10,[C2,CREAM],4.68);B.push([band(.83,.07,10),GOLD,Mx(0,4.7,0)],[lathe([[.07,0],[.11,.08],[.04,.22],[.06,.3],[0,.4]],8),GOLD,Mx(0,5.44,0)]);
 flagPole(B,0,5.8,0,.9,C2);lightRing(BG,.86,4.66,10,.06);BG.push([sph(.09,8,6),0xff4a3d,Mx(0,5.86,0)]);
 rkBooth(B,BG,-3.3,3.3,0,C2,.85);lampPost(B,BG,3.3,0,-3.3,2.4);lampPost(B,BG,-3.3,0,-3.3,2.4);
 part(B,g);glow(BG,g);
 const hub=new THREE.Group();hub.position.y=1.5;g.add(hub);const H=[],HG=[];
 H.push([cyl(.62,.66,.5,12),C2,Mx(0,0,0)],[band(.67,.07,12),GOLD,Mx(0,.2,0)],[band(.67,.07,12),GOLD,Mx(0,-.2,0)],[lathe([[.62,.25],[.45,.38],[.32,.42],[0,.42]],12),CREAM,Mx()]);
 for(let k=0;k<6;k++){const a=k/6*Math.PI*2+Math.PI/6;H.push([cyl(.05,.05,.05,8),GOLD,Mx(Math.cos(a)*.66,0,Math.sin(a)*.66,Math.PI/2-a,1,1,1,Math.PI/2)]);}
 lightRing(HG,.69,.05,12,.06,WARM,Math.PI/12);part(H,hub);glow(HG,hub);
 const pv=[],ARM=vc([[cbox(2.0,.13,.15,.03),RK.steel,Mx(1.5,0,0)],bm([.62,-.22,0],[1.75,-.04,0],.05,RK.dsteel,6),[cyl(.1,.1,.24,8),RK.dsteel,Mx(.62,0,0,0,1,1,1,Math.PI/2)],[cyl(.09,.09,.16,8),GOLD,Mx(2.38,0,0,0,1,1,1,0,Math.PI/2)]]);
 for(let k=0;k<6;k++){const arm=new THREE.Group();arm.rotation.y=k/6*Math.PI*2;hub.add(arm);const p=new THREE.Group();arm.add(p);const am=new THREE.Mesh(ARM,VCM);am.castShadow=am.receiveShadow=true;p.add(am);
  const c=PAL[k],c2=PAL[(k+3)%8],L=[],rot=new THREE.Group();
  if(!heli){L.push([lathe([[.03,-.95],[.1,-.74],[.2,-.4],[.28,0],[.3,.35],[.27,.62],[.2,.8],[0,.84]],10),c,Mx(0,0,0,0,1,1,1,-Math.PI/2)],[band(.296,.09,10),CREAM,Mx(0,0,.42,0,1,1,1,Math.PI/2)]);
   L.push([sph(.22,8,5),INK,Mx(0,.22,.1,0,1,.4,1.3)],[box(.36,.15,.03),RK.lglass,Mx(0,.36,-.2,0,1,1,1,-.5)]);
   L.push([cbox(2.0,.07,.44,.03),c2,Mx(0,-.04,-.12)],[cbox(.12,.09,.46,.03),CREAM,Mx(1.0,-.04,-.12)],[cbox(.12,.09,.46,.03),CREAM,Mx(-1.0,-.04,-.12)]);
   L.push([cbox(.82,.05,.26,.02),c2,Mx(0,.06,.78)],[cbox(.05,.36,.3,.02),c2,Mx(0,.25,.84)],[cbox(.06,.08,.18,.02),CREAM,Mx(0,.43,.88)]);
   for(const sx of [-1,1])L.push(bm([sx*.18,-.12,-.28],[sx*.34,-.38,-.26],.025,RK.dsteel,4),[cyl(.1,.1,.07,10),RK.rubber,Mx(sx*.36,-.4,-.26,0,1,1,1,0,Math.PI/2)],[cyl(.05,.05,.08,8),CREAM,Mx(sx*.36,-.4,-.26,0,1,1,1,0,Math.PI/2)]);
   rot.position.set(0,0,-.88);rot.rotation.x=Math.PI/2;part([[new THREE.ConeGeometry(.11,.2,8),C2,Mx(0,-.06,0,0,1,1,1,Math.PI)],[cbox(.78,.03,.09,.01),INK,Mx(0,-.02,0)]],rot);}
  else{L.push([sph(.46,12,9),c,Mx(0,0,0,0,1,.86,1.22)],[band(.465,.08,12),CREAM,Mx(0,-.08,0,0,1,1,1.22)],[new THREE.SphereGeometry(.42,12,6,Math.PI,Math.PI,0,Math.PI/2),RK.lglass,Mx(0,.06,-.18,0,1,.95,1.1)]);
   L.push(bm([0,.08,.45],[0,.24,1.55],.07,c,7),[cbox(.05,.42,.28,.02),c2,Mx(0,.4,1.55)],[cbox(.36,.05,.2,.02),c2,Mx(0,.22,1.5)],[cbox(.03,.44,.06,.01),INK,Mx(.06,.42,1.6)],[cyl(.04,.04,.04,8),GOLD,Mx(.06,.42,1.6,0,1,1,1,0,Math.PI/2)]);
   for(const sx of [-1,1])L.push(bm([sx*.34,-.5,-.45],[sx*.34,-.5,.5],.03,RK.dsteel,5),bm([sx*.34,-.5,-.45],[sx*.34,-.4,-.6],.03,RK.dsteel,5),bm([sx*.34,-.5,-.22],[sx*.2,-.3,-.18],.025,RK.dsteel,4),bm([sx*.34,-.5,.3],[sx*.2,-.3,.3],.025,RK.dsteel,4));
   L.push([cyl(.05,.07,.26,8),RK.dsteel,Mx(0,.5,0)]);
   rot.position.set(0,.66,0);part([[cyl(.1,.1,.08,8),INK,Mx(0,0,0)],[sph(.06,6,4),GOLD,Mx(0,.06,0)],...[0,1,2].map(q=>{const a=q/3*Math.PI*2;return [cbox(1.0,.025,.13,.01),INK,Mx(Math.cos(a)*.55,0,Math.sin(a)*.55,-a)];})],rot);}
  const v=part(L,p,2.5,-.15,0);v.add(rot);seat(v,0,heli?0:.12,.08,Math.PI,.72);pv.push({p,rot,k});}
 let w=0,t=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?1:0,dt*.7);t+=dt;hub.rotation.y+=w*dt;for(const a of pv){a.p.rotation.z=smooth(a.p.rotation.z,on?.32+.22*Math.sin(t*.9+a.k*1.1):0,dt*2);if(a.rot)a.rot.rotation.y+=dt*14*w;}};return g;}
const mkKidPlanes=()=>mkArmRide('plane'),mkHelis=()=>mkArmRide('heli');
// garden railway: a little steam engine and three open carriages on an oval with a station, a tunnel hill and a water tower
function mkMiniTrain(){const g=new THREE.Group(),a=6.2,b=4.4,B=[],BG=[];const top=rkBase(B,4,{square:true,col:0x86bd62});const cv=ellipseCurve(a,b,.42,48);
 const oval=(a1,b1,a2,b2)=>{const s=new THREE.Shape();s.absellipse(0,0,a1,b1,0,Math.PI*2,false);const h=new THREE.Path();h.absellipse(0,0,a2,b2,0,Math.PI*2,true);s.holes.push(h);const q=new THREE.ShapeGeometry(s,48);q.rotateX(-Math.PI/2);return q;};
 B.push([oval(a+.85,b+.85,a-.85,b-.85),0xa99c86,Mx(0,top+.025,0)],[oval(a+.6,b+.6,a-.6,b-.6),0x938671,Mx(0,top+.035,0)]);
 for(const off of [-.42,.42])B.push([new THREE.TubeGeometry(ellipseCurve(a+off,b+off,.47,48),140,.045,4,true),0x8a8f99]);
 for(let k=0;k<70;k++){const u=k/70,p=cv.getPointAt(u),t=cv.getTangentAt(u);B.push([box(1.12,.07,.2),0x6b4528,Mx(p.x,.41,p.z,Math.atan2(t.x,t.z))]);}
 // station: platform, gabled canopy, bench, lamps and a clock
 const SZ=b+1.4;B.push([cbox(4.8,.3,1.5,.05),RK.stone,Mx(0,top+.15,SZ)],[box(4.8,.02,.12),RK.yellow,Mx(0,top+.31,SZ-.62)]);
 steps(B,1.5,top,SZ+1.2,0,1.3,2,.15,.22,RK.stone2);
 for(const x of [-1.95,1.95])for(const z of [SZ-.5,SZ+.5])B.push([cyl(.06,.07,2.1,8),INK,Mx(x,top+1.35,z)],[cyl(.11,.11,.1,8),GOLD,Mx(x,top+.36,z)]);
 for(const s of [-1,1])B.push([cbox(5.0,.09,1.0,.03),RK.red,Mx(0,top+2.62,SZ+s*.42,0,1,1,1,s*.42)],[box(5.0,.16,.04),CREAM,Mx(0,top+2.36,SZ+s*.86)]);
 B.push([cyl(.07,.07,5.04,8),GOLD,Mx(0,top+2.82,SZ,0,1,1,1,0,Math.PI/2)],[cbox(1.9,.5,.08,.03),CREAM,Mx(0,top+3.16,SZ)],[box(2.02,.08,.1),RK.red,Mx(0,top+3.44,SZ)],[box(2.02,.08,.1),RK.red,Mx(0,top+2.9,SZ)]);
 B.push([cyl(.22,.22,.06,14),0xf8f4ea,Mx(2.0,top+2.15,SZ,0,1,1,1,0,Math.PI/2)],[band(.23,.07,14),INK,Mx(2.0,top+2.15,SZ,0,1,1,1,0,Math.PI/2)]);
 B.push([box(1.4,.07,.4),RK.wood,Mx(-.8,top+.75,SZ+.45)],[box(1.4,.36,.06),RK.wood,Mx(-.8,top+1.0,SZ+.65)],[box(.07,.42,.36),INK,Mx(-1.45,top+.52,SZ+.47)],[box(.07,.42,.36),INK,Mx(-.15,top+.52,SZ+.47)]);
 lampPost(B,BG,-2.7,top+.3,SZ,2.3);lampPost(B,BG,2.7,top+.3,SZ,2.3);pennants(B,[-1.95,top+2.3,SZ+.5],[1.95,top+2.3,SZ+.5],9,[RK.red,RK.yellow,RK.blue,RK.green]);
 // tunnel: stone portals with an arch, dark bore, a grassy hill on top with rocks
 const TZ=-b;const arch=new THREE.Shape();arch.moveTo(-1.55,0);arch.lineTo(1.55,0);arch.lineTo(1.55,3.45);arch.lineTo(-1.55,3.45);arch.lineTo(-1.55,0);
 const hole=new THREE.Path();hole.moveTo(-1.0,0);hole.lineTo(-1.0,2.1);hole.absarc(0,2.1,1.0,Math.PI,0,true);hole.lineTo(1.0,0);hole.lineTo(-1.0,0);arch.holes.push(hole);
 const portal=new THREE.ExtrudeGeometry(arch,{depth:.36,bevelEnabled:false,curveSegments:5});portal.translate(0,0,-.18);
 for(const s of [-1,1])B.push([portal,0xa59c8c,Mx(s*1.68,top,TZ,Math.PI/2)],[cbox(.5,.18,3.3,.04),0x8f8676,Mx(s*1.72,top+3.52,TZ)],[cbox(.42,.42,.3,.03),0xc9bfae,Mx(s*1.86,top+3.0,TZ)]);
 for(const s of [-1,1])B.push([cbox(3.1,3.05,.5,.05),0x9b927f,Mx(0,top+1.52,TZ+s*1.26)],[box(3.1,2.9,.02),0x2a2430,Mx(0,top+1.45,TZ+s*1.0)]);
 B.push([box(3.1,.1,2.0),0x2a2430,Mx(0,top+3.07,TZ)],[lathe([[2.3,0],[2.1,.5],[1.5,1.1],[.7,1.5],[0,1.62]],7),0x5f9e45,Mx(0,top+3.05,TZ,.3,1,1,1.25)],[lathe([[1.3,0],[1.0,.5],[.4,.85],[0,.9]],6),0x6fae4f,Mx(.9,top+3.9,TZ+.5,1.1)]);
 rkRock(B,-1.2,top+3.6,TZ-.9,.55,0x8d8a86,.4);rkRock(B,1.5,top+3.3,TZ-1.2,.45,0x9a968e,1.2);rkRock(B,-.4,top+4.4,TZ+.3,.4,0x8d8a86,2);
 // pond, bushes and a signal inside the loop
 B.push([cyl(1.25,1.32,.12,14),0xb8ae98,Mx(-2.3,top+.06,-.4)],[cyl(1.08,1.08,.04,14),0x2f8fd0,Mx(-2.3,top+.11,-.4)]);
 for(const [x,z,s] of [[-3.6,.6,.45],[-1.1,.7,.38],[3.3,-1.6,.5],[3.9,1.0,.42],[-.6,-1.8,.4]])B.push([new THREE.IcosahedronGeometry(s,0),0x4f9a3a,Mx(x,top+s*.7,z)]);
 B.push([cyl(.05,.06,2.6,6),INK,Mx(3.2,top+1.3,b+.95)],[cbox(.3,.62,.2,.04),INK,Mx(3.2,top+2.7,b+.95)]);BG.push([BULB,0xff4a3d,Mx(3.2,top+2.84,b+1.06,0,.08)],[BULB,0x5dff8a,Mx(3.2,top+2.58,b+1.06,0,.08)]);
 // water tower in the back corner
 const WX=6.3,WZ=-6.2;for(const [dx,dz] of [[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])B.push(bm([WX+dx*1.15,top,WZ+dz*1.15],[WX+dx*.8,top+2.6,WZ+dz*.8],.07,0x6b4528,5));
 B.push([cyl(.95,.95,1.2,12),0x8b5a2b,Mx(WX,top+3.2,WZ)],[band(.97,.07,12),INK,Mx(WX,top+2.85,WZ)],[band(.97,.07,12),INK,Mx(WX,top+3.55,WZ)],[new THREE.ConeGeometry(1.1,.7,12),RK.red,Mx(WX,top+4.15,WZ)],[cyl(1.0,1.0,.1,12),0x6b4528,Mx(WX,top+2.6,WZ)],bm([WX-.9,top+3.0,WZ+.3],[WX-1.5,top+2.5,WZ+.6],.07,INK,6));
 rkBooth(B,BG,-6.4,6.4,0,RK.red,1,top);
 part(B,g);glow(BG,g);treeMesh(g,'oak',1.4,.2,.55);treeMesh(g,'pine',-3.8,-1.0,.45);
 // rolling stock: wheels sit on the rails (rail top .5, vehicle origin on the curve at .42)
 const vehs=[],WH=y=>{const L=[];for(const z of [.5,-.5])for(const sx of [-1,1])L.push([cyl(.2,.2,.1,10),RK.rubber,Mx(sx*.52,y,z,0,1,1,1,0,Math.PI/2)],[cyl(.14,.14,.11,10),RK.red,Mx(sx*.52,y,z,0,1,1,1,0,Math.PI/2)],[cyl(.06,.06,.13,8),GOLD,Mx(sx*.52,y,z,0,1,1,1,0,Math.PI/2)]);return L;};
 const eng=new THREE.Group(),E=[[cbox(1.0,.22,1.85,.04),INK,Mx(0,.46,0)],...WH(.28)];
 for(const sx of [-1,1])E.push([cyl(.2,.2,.1,10),RK.rubber,Mx(sx*.52,.28,0,0,1,1,1,0,Math.PI/2)],[cyl(.14,.14,.11,10),RK.red,Mx(sx*.52,.28,0,0,1,1,1,0,Math.PI/2)],[box(.03,.05,1.12),GOLD,Mx(sx*.6,.28,0)]);
 E.push([cyl(.38,.38,1.15,12),RK.red,Mx(0,.95,.32,0,1,1,1,Math.PI/2)],[cyl(.41,.41,.22,12),INK,Mx(0,.95,.95,0,1,1,1,Math.PI/2)],[cyl(.3,.3,.04,12),RK.dsteel,Mx(0,.95,1.07,0,1,1,1,Math.PI/2)]);
 for(const z of [.0,.42,.8])E.push([band(.39,.05,12),GOLD,Mx(0,.95,z,0,1,1,1,Math.PI/2)]);
 E.push([lathe([[.12,0],[.1,.24],[.15,.42],[.18,.52],[0,.52]],10),INK,Mx(0,1.28,.78)],[sph(.17,10,8),GOLD,Mx(0,1.3,.28,0,1,.85,1)],[cyl(.08,.1,.14,8),GOLD,Mx(0,1.38,-.05)]);
 E.push([box(1.08,.14,.1),RK.red,Mx(0,.52,.98)],[box(.92,.07,.42),INK,Mx(0,.3,1.12,0,1,1,1,.7)],[cbox(.2,.2,.18,.03),INK,Mx(0,1.42,1.0)]);
 for(const sx of [-1,1])E.push([cyl(.06,.06,.1,8),RK.dsteel,Mx(sx*.38,.52,1.06,0,1,1,1,Math.PI/2)]);
 E.push([cbox(1.04,.62,.08,.03),RK.red,Mx(0,1.22,-.22)],[cyl(.1,.1,.1,10),RK.lglass,Mx(.26,1.32,-.21,0,1,1,1,Math.PI/2)],[cyl(.1,.1,.1,10),RK.lglass,Mx(-.26,1.32,-.21,0,1,1,1,Math.PI/2)]);
 for(const sx of [-1,1])E.push([cbox(.07,.36,.72,.02),RK.red,Mx(sx*.5,1.05,-.58)],[box(.08,.05,.74),GOLD,Mx(sx*.5,1.25,-.58)],[cyl(.035,.035,.72,6),INK,Mx(sx*.48,1.6,-.24)],[cyl(.035,.035,.72,6),INK,Mx(sx*.48,1.6,-.92)]);
 E.push([cbox(1.18,.1,.9,.03),INK,Mx(0,1.98,-.58)],[box(1.2,.04,.92),GOLD,Mx(0,1.92,-.58)],[box(.9,.1,.5),RK.dsteel,Mx(0,.74,-.58)]);
 part(E,eng);glow([[sph(.09,8,6),0xfff3b0,Mx(0,1.42,1.1)]],eng);seat(eng,0,.92,-.55,0,.85);g.add(eng);vehs.push({m:eng,u:0});const len=cv.getLength();
 [RK.blue,RK.yellow,RK.green].forEach((c,k)=>{const m=new THREE.Group(),C=[[cbox(1.0,.16,1.66,.04),INK,Mx(0,.44,0)],...WH(.28),[box(.96,.06,1.56),RK.wood,Mx(0,.55,0)]];
  for(const sx of [-1,1])C.push([cbox(.07,.36,1.6,.02),c,Mx(sx*.5,.72,0)],[box(.08,.05,1.62),GOLD,Mx(sx*.5,.9,0)]);
  for(const sz of [-1,1])C.push([cbox(1.04,.42,.07,.02),c,Mx(0,.74,sz*.8)]);
  for(const z of [.35,-.4])C.push([cbox(.86,.1,.34,.03),CREAM,Mx(0,.76,z)],[cbox(.86,.36,.07,.02),CREAM,Mx(0,.98,z-.2)]);
  for(const sx of [-1,1])for(const sz of [-1,1])C.push([cyl(.03,.03,1.12,6),GOLD,Mx(sx*.48,1.4,sz*.76)]);
  C.push([cbox(1.16,.08,1.78,.03),c,Mx(0,2.0,0)],[box(1.18,.1,1.8),CREAM,Mx(0,1.93,0)],[box(1.0,.02,.04),INK,Mx(0,.5,.85)]);
  part(C,m);seat(m,0,.82,.35,0,.78);seat(m,0,.82,-.4,0,.78);g.add(m);vehs.push({m,u:-(k+1)*2/len});});
 const run=follow(cv,vehs,3.2);g.userData.anim=(dt,on)=>run(dt,on);return g;}
// bouncy castle: puffy inflatable walls, ringed turrets and a blower; the whole castle wobbles while kids bounce
function mkCastle(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,2,{square:true,col:0x9fd4ff});
 B.push([cbox(.8,.7,.9,.08),RK.dsteel,Mx(3.5,top+.35,-1.0)],[cyl(.28,.28,.08,10),INK,Mx(3.92,top+.35,-1.0,0,1,1,1,0,Math.PI/2)],bm([3.1,top+.3,-1.0],[2.7,top+.45,-1.0],.14,0x3a86ff,8));
 part(B,g);
 const b=new THREE.Group();b.position.y=top-.32;g.add(b);const L=[],PK=0xff6fa8,YL=0xffc23d,BL=0x3a86ff;
 L.push([cbox(5.6,.55,5.6,.24),BL,Mx(0,.6,0)],[cbox(5.0,.06,5.0,.03),0x6aa8ff,Mx(0,.9,0)]);for(let k=-2;k<=2;k++)L.push([box(.05,.07,5.0),0x2a6fd6,Mx(k*1.0,.9,0)]);
 for(let k=0;k<8;k++)L.push([cyl(.3,.3,2.3,8),PK,Mx(-2.28+k*.65,2.0,-2.6)]);L.push([cyl(.38,.38,5.4,10),PK,Mx(0,3.2,-2.6,0,1,1,1,0,Math.PI/2)]);
 for(const s of [-1,1]){L.push([cbox(.5,2.2,5.0,.22),YL,Mx(s*2.6,1.95,0)],[cyl(.32,.32,5.0,10),YL,Mx(s*2.6,3.05,0,0,1,1,1,Math.PI/2)],[box(.06,1.1,3.4),0xfff3dc,Mx(s*2.86,2.0,0)]);
  for(let k=0;k<4;k++)L.push([box(.03,1.0,.03),0xd9a520,Mx(s*2.88,2.0,-1.2+k*.8)]);}
 L.push([cbox(5.6,.9,.5,.22),PK,Mx(0,1.25,2.6)],[cyl(.3,.3,5.4,10),PK,Mx(0,1.72,2.6,0,1,1,1,0,Math.PI/2)],[cbox(2.4,.3,1.2,.12),BL,Mx(1.4,.42,3.35,0,1,1,1,.25)]);
 for(const [x,z,c] of [[-2.6,-2.6,0xe8433f],[2.6,-2.6,0x25a866],[-2.6,2.6,0x8f5cf7],[2.6,2.6,0xff8a1f]]){L.push([cyl(.65,.7,3.6,12),c,Mx(x,2.1,z)],[new THREE.ConeGeometry(.82,1.4,12),YL,Mx(x,4.6,z)],[sph(.18,8,6),0xe8433f,Mx(x,5.4,z)]);
  for(const y of [.9,2.1,3.3])L.push([new THREE.TorusGeometry(.68,.12,6,14),rkDk(c,.85),Mx(x,y,z,0,1,1,1,Math.PI/2)]);}
 for(let k=-2;k<=2;k++)L.push([cbox(.6,.55,.55,.2),PK,Mx(k*1.05,3.6,-2.6)]);flagPole(L,-2.6,5.5,-2.6,.9,BL);part(L,b);
 const kids=[];for(let k=0;k<6;k++)kids.push(seat(b,((k%3)-1)*1.3,1.0,k<3?-.7:.8,Math.random()*6,.72));
 let t=0;g.userData.anim=(dt,on)=>{t+=dt;const k=on?1:.25;b.scale.y=1+Math.sin(t*6)*.03*k;b.scale.x=b.scale.z=1-Math.sin(t*6)*.012*k;kids.forEach((m,i)=>m.position.y=1.0+Math.abs(Math.sin(t*4+i*1.3))*.9);};return g;}
// playground: soft tiles, a play tower with slide, swings, seesaw, merry-go-round, a cottage playhouse and a sandbox
function mkPlayground(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,3,{square:true,col:0xe9d49a,h:.25});
 for(let i=0;i<5;i++)for(let j=0;j<5;j++)if((i+j)%2)B.push([box(2.1,.02,2.1),[0xf2b8a0,0xb8d8f0,0xc8e6a8,0xf6dc9a][(i*3+j)%4],Mx(-4.4+i*2.2,top+.012,-4.4+j*2.2)]);
 for(const [x,z] of [[2.6,-3.6],[4,-3.6],[2.6,-2.2],[4,-2.2]])B.push([cbox(.16,2.7,.16,.03),RK.red,Mx(x,top+1.35,z)],[sph(.1,6,4),GOLD,Mx(x,top+2.75,z)]);
 B.push([cbox(1.6,.15,1.6,.04),RK.yellow,Mx(3.3,2.45,-2.9)],[cbox(1.5,.5,.06,.02),RK.blue,Mx(3.3,2.8,-3.65)],[cbox(.06,.5,1.5,.02),RK.blue,Mx(4.05,2.8,-2.9)],[cbox(.06,.5,1.5,.02),RK.blue,Mx(2.55,2.8,-2.9)]);
 B.push([cyl(.22,.22,.08,10),0xffffff,Mx(4.08,2.8,-2.9,0,1,1,1,0,Math.PI/2)],[cyl(.22,.22,.08,10),0xffffff,Mx(2.52,2.8,-2.9,0,1,1,1,0,Math.PI/2)]);
 rkMove(B,Mx(3.3,0,-2.9),T=>stripedRoof(T,[[1.2,0],[0,1.0]],4,[RK.blue,0xfff3dc],3.15,Math.PI/4));
 B.push([cbox(.9,.08,4.1,.03),RK.teal,Mx(3.3,1.35,-.15,0,1,1,1,.55)],[cbox(.06,.3,4.1,.02),RK.blue,Mx(2.88,1.5,-.15,0,1,1,1,.55)],[cbox(.06,.3,4.1,.02),RK.blue,Mx(3.72,1.5,-.15,0,1,1,1,.55)]);
 for(let k=0;k<5;k++)B.push([cyl(.03,.03,.7,6),RK.steel,Mx(3.3,top+.25+k*.45,-3.75,0,1,1,1,0,Math.PI/2)]);
 for(const x of [-4.6,-.6])for(const z of [.6,2.4])B.push(bm([x,top,z],[x+(x<-2?.5:-.5),3.1,1.5],.09,RK.green,6));
 B.push(bm([-4.25,3.1,1.5],[-.95,3.1,1.5],.09,RK.green,8),[sph(.13,8,6),GOLD,Mx(-4.15,3.1,1.5)],[sph(.13,8,6),GOLD,Mx(-1.05,3.1,1.5)]);
 B.push([cbox(2.2,1.6,2.0,.05),0xfff3dc,Mx(-3.2,top+.8,-3.2)],[cbox(.55,1.0,.06,.02),RK.red,Mx(-3.2,top+.5,-2.18)],[box(.45,.4,.05),RK.lglass,Mx(-2.4,top+1.0,-2.18)],[box(.45,.4,.05),RK.lglass,Mx(-4.0,top+1.0,-2.18)],[cbox(.55,.14,.18,.03),RK.green,Mx(-2.4,top+.73,-2.12)]);
 for(const s of [-1,1])B.push([cbox(2.5,.08,1.25,.03),RK.red,Mx(-3.2,top+2.05,-3.2+s*.52,0,1,1,1,s*.65)]);B.push([cbox(.3,.6,.3,.03),RK.red,Mx(-2.5,top+2.3,-3.5)]);
 B.push([cbox(2.4,.25,1.5,.04),RK.wood,Mx(-3.0,top+.12,4.4)],[box(2.1,.06,1.2),0xf0dca0,Mx(-3.0,top+.22,4.4)],[cyl(.2,.25,.25,8),RK.red,Mx(-3.4,top+.3,4.3)],[new THREE.ConeGeometry(.22,.3,8),RK.blue,Mx(-2.5,top+.35,4.5)]);
 B.push([cbox(.35,.45,.35,.05),RK.dsteel,Mx(1.8,top+.22,3.4)]);
 for(const [x,z] of [[-5.4,1.0],[5.4,1.0]]){const A=rkAt(B,Mx(x,top,z,x<0?Math.PI/2:-Math.PI/2));A(cbox(1.8,.1,.5,.03),RK.wood,Mx(0,.5,0));A(cbox(1.8,.4,.08,.03),RK.wood,Mx(0,.8,-.22));A(box(.1,.5,.45),INK,Mx(.8,.25,0));A(box(.1,.5,.45),INK,Mx(-.8,.25,0));}
 for(const [a,b] of [[[-5.8,top,-5.8],[5.8,top,-5.8]],[[-5.8,top,-5.8],[-5.8,top,5.8]],[[5.8,top,-5.8],[5.8,top,5.8]],[[-5.8,top,5.8],[-1.3,top,5.8]],[[1.3,top,5.8],[5.8,top,5.8]]])railLine(B,a,b,.7,RK.white,1.4);
 lampPost(B,BG,5.3,top,-5.3,2.4);part(B,g);glow(BG,g);treeMesh(g,'oak',4.4,4.4,.42);
 const sw=[];for(const x of [-3.4,-1.8]){const p=new THREE.Group();p.position.set(x,3.1,1.5);g.add(p);part([[cyl(.02,.02,2.3,4),RK.steel,Mx(-.25,-1.15,0)],[cyl(.02,.02,2.3,4),RK.steel,Mx(.25,-1.15,0)],[cbox(.6,.06,.35,.02),RK.red,Mx(0,-2.3,0)],[cyl(.05,.05,.1,6),INK,Mx(0,0,0,0,1,1,1,0,Math.PI/2)]],p);seat(p,0,-2.26,-.05,0,.68);sw.push(p);}
 const ss=new THREE.Group();ss.position.set(1.8,.55,3.4);g.add(ss);part([[cbox(3.6,.1,.32,.03),RK.yellow,Mx(0,0,0)],[cbox(.36,.12,.34,.03),RK.red,Mx(1.55,.08,0)],[cbox(.36,.12,.34,.03),RK.red,Mx(-1.55,.08,0)],[cyl(.025,.025,.3,6),RK.steel,Mx(1.25,.2,0)],[cyl(.025,.025,.3,6),RK.steel,Mx(-1.25,.2,0)],[cyl(.03,.03,.3,6),RK.steel,Mx(1.25,.34,0,0,1,1,1,Math.PI/2)],[cyl(.03,.03,.3,6),RK.steel,Mx(-1.25,.34,0,0,1,1,1,Math.PI/2)]],ss);seat(ss,1.55,.05,0,-Math.PI/2,.66);seat(ss,-1.55,.05,0,Math.PI/2,.66);
 const sp=new THREE.Group();sp.position.set(-.4,.3,-.6);g.add(sp);const S=[[cyl(1.3,1.3,.1,16),RK.dsteel,Mx(0,-.02,0)],[cyl(.12,.12,.8,8),RK.steel,Mx(0,.4,0)],[sph(.12,8,6),GOLD,Mx(0,.82,0)]];
 for(let k=0;k<6;k++){S.push([new THREE.CylinderGeometry(1.25,1.25,.04,2,1,false,k/6*Math.PI*2,Math.PI/3),PAL[k],Mx(0,.05,0)]);const a=k/6*Math.PI*2+Math.PI/6;S.push(bm([0,.7,0],[Math.cos(a)*1.0,.6,Math.sin(a)*1.0],.025,RK.steel,4),bm([Math.cos(a)*1.0,.6,Math.sin(a)*1.0],[Math.cos(a)*1.0,.06,Math.sin(a)*1.0],.025,RK.steel,4));}
 part(S,sp);for(let k=0;k<3;k++){const a=k/3*6.283;seat(sp,Math.cos(a)*.85,.06,Math.sin(a)*.85,out(a)+Math.PI,.66);}
 let t=0;g.userData.anim=(dt,on)=>{t+=dt;const k=on?1:.12;sw.forEach((p,i)=>p.rotation.x=Math.sin(t*2.1+i*1.7)*.65*k);ss.rotation.z=Math.sin(t*1.5)*.28*k;sp.rotation.y+=dt*1.6*k;};return g;}
// tethered hot-air balloon: a striped envelope and wicker basket winched up 24 m
function mkBalloon(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,2,{col:0xd9cdb5});
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2+.26;if(Math.sin(a)>.75&&Math.cos(a)>-.2)continue;B.push([cyl(.07,.09,.55,6),RK.red,Mx(Math.cos(a)*2.35,top+.27,Math.sin(a)*2.35)],[sph(.09,6,4),GOLD,Mx(Math.cos(a)*2.35,top+.6,Math.sin(a)*2.35)]);}
 B.push([cyl(.55,.6,.08,12),RK.dsteel,Mx(0,top+.04,0)],[cyl(.2,.2,.12,10),GOLD,Mx(0,top+.12,0)],[box(.24,.06,3.4),RK.dsteel,Mx(-1.25,top+.03,-1.25,Math.PI/4)]);
 B.push([cbox(1.3,1.15,1.3,.06),0x8a7a66,Mx(-3.2,.58,-3.2)],[cbox(1.5,.14,1.5,.04),RK.red,Mx(-3.2,1.22,-3.2)],[cyl(.32,.32,1.0,12),RK.dsteel,Mx(-3.2,.7,-2.5,0,1,1,1,0,Math.PI/2)],[cbox(.5,.7,.06,.02),INK,Mx(-2.8,.45,-2.54)]);
 rkBooth(B,BG,-3.3,3.3,0,RK.red,.85);lampPost(B,BG,3.4,0,-3.4,2.4);lampPost(B,BG,3.45,0,3.3,2.4);part(B,g);glow(BG,g);
 const bal=new THREE.Group();g.add(bal);const E=[],EG=[];
 E.push([cbox(1.7,1.0,1.7,.08),0x9a6a3a,Mx(0,.86,0)],[cbox(1.86,.14,1.86,.05),0x6b4528,Mx(0,1.42,0)],[box(1.6,.04,1.6),0x6b4528,Mx(0,.4,0)]);
 for(let k=0;k<4;k++)for(let i=-1;i<=1;i++){const a=k*Math.PI/2;E.push([box(.05,.86,.02),0x7a5230,Mx(Math.sin(a)*.86+Math.cos(a)*i*.45,.86,Math.cos(a)*.86-Math.sin(a)*i*.45,a)]);}
 for(const [x,z] of [[.8,.8],[-.8,.8],[.8,-.8],[-.8,-.8]])E.push(bm([x,1.45,z],[x*.5,2.5,z*.5],.025,RK.steel,4),bm([x,1.45,z],[x*1.3,3.15,z*1.3],.015,0x5a4a3a,3));
 E.push([cyl(.25,.3,.35,10),RK.dsteel,Mx(0,2.62,0)],[new THREE.TorusGeometry(1.0,.05,4,16),RK.dsteel,Mx(0,3.05,0,0,1,1,1,Math.PI/2)]);EG.push([new THREE.ConeGeometry(.16,.42,6),0xffa63d,Mx(0,2.98,0)]);
 stripedRoof(E,[[.98,0],[1.65,.5],[2.45,1.4],[2.88,2.6],[2.98,3.6],[2.72,4.6],[2.1,5.4],[1.1,5.95],[0,6.1]],14,[RK.red,RK.yellow],3.05);
 E.push([band(3.0,.32,14),RK.blue,Mx(0,6.62,0)],[band(2.9,.12,14),GOLD,Mx(0,5.9,0)],[cyl(.35,.35,.1,10),RK.blue,Mx(0,9.17,0)]);
 part(E,bal);glow(EG,bal);
 for(const [x,z] of [[.4,.4],[-.4,.4],[.4,-.4],[-.4,-.4]])seat(bal,x,.85,z,out(Math.atan2(z,x)),.85);
 const rope=cable(g,0xd8d0b0);let h=0,t=0;g.userData.anim=(dt,on)=>{t+=dt;h=smooth(h,on?24:0,dt*.12);bal.position.y=h;bal.rotation.z=Math.sin(t*.6)*.04*Math.min(1,h/5);rope.visible=h>.3;rope.userData.set([0,top+.15,0],[0,h+.42,0]);};return g;}
// flying carpet: a patterned rug with two benches loops on arms between lattice towers
function mkCarpet(){const g=new THREE.Group(),H=6.2,B=[],BG=[],top=rkBase(B,3,{col:0xf0e2cf,rail:true});
 for(const s of [-1,1]){const x=s*3.75;for(const z of [-1,1])rkTruss(B,[x,top,z*1.9],[x,H-.25,z*.15],.55,RK.purple,0,.055);B.push([cbox(.9,.3,4.4,.05),RK.stone,Mx(x,top+.15,0)]);
  B.push([cyl(.55,.55,.7,14),INK,Mx(s*3.9,H,0,0,1,1,1,0,Math.PI/2)],[cyl(.6,.6,.1,14),GOLD,Mx(s*4.25,H,0,0,1,1,1,0,Math.PI/2)]);flagPole(B,s*3.9,H+.5,0,1.1,s<0?RK.red:RK.yellow);
  for(const z of [-1,1])lightLine(BG,[x,top+.5,z*1.83],[x,H-.6,z*.3],10,.06);}
 B.push(bm([-3.9,H,0],[3.9,H,0],.22,RK.steel,8));rkBooth(B,BG,-4.8,4.8,-Math.PI/4,RK.purple);lampPost(B,BG,4.95,0,4.95,2.6);part(B,g);glow(BG,g);
 const arms=[];for(const s of [-1,1]){const a=new THREE.Group();a.position.set(s*3.35,H,0);g.add(a);const AL=[],AG=[];
  AL.push([cbox(.3,3.9,.3,.04),RK.yellow,Mx(0,-1.95,0)],[cyl(.3,.3,.4,12),INK,Mx(0,0,0,0,1,1,1,0,Math.PI/2)],[cyl(.24,.24,.36,12),INK,Mx(0,-3.9,0,0,1,1,1,0,Math.PI/2)],[box(.34,.08,.34),GOLD,Mx(0,-1.3,0)],[box(.34,.08,.34),GOLD,Mx(0,-2.6,0)]);
  lightLine(AG,[s*.17,-.5,0],[s*.17,-3.4,0],7,.06);part(AL,a);glow(AG,a);arms.push(a);}
 const cp=new THREE.Group();g.add(cp);const P=[];
 P.push([cbox(6.7,.16,2.3,.04),0xa8243c,Mx(0,0,0)],[box(6.5,.02,2.1),GOLD,Mx(0,.085,0)],[box(6.1,.025,1.74),0x5b2a86,Mx(0,.09,0)]);
 for(const x of [-2.2,0,2.2])P.push([box(.7,.03,.7),CREAM,Mx(x,.1,0,Math.PI/4)],[box(.36,.035,.36),0xa8243c,Mx(x,.105,0,Math.PI/4)]);
 for(const s of [-1,1])for(let i=0;i<6;i++)P.push([new THREE.ConeGeometry(.06,.22,5),GOLD,Mx(s*3.42,-.02,-.95+i*.38,0,1,1,1,0,s*Math.PI/2)]);
 for(const z of [-.5,.35])P.push([cbox(6.2,.1,.42,.03),0x3a2a55,Mx(0,.08,z)],[cbox(6.2,.52,.08,.03),0x5b2a86,Mx(0,.38,z-.24)],[box(6.22,.05,.1),GOLD,Mx(0,.66,z-.24)],[cyl(.025,.025,6.1,6),GOLD,Mx(0,.4,z+.28,0,1,1,1,0,Math.PI/2)]);
 for(const s of [-1,1])P.push([cbox(.12,.55,2.1,.03),0x5b2a86,Mx(s*3.18,.3,0)],[box(.14,.06,2.12),GOLD,Mx(s*3.18,.6,0)]);
 part(P,cp);for(let k=0;k<6;k++)for(const z of [-.5,.35])seat(cp,-2.6+k*1.04,.12,z,0,.92);
 let a=0,w=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?2.3:0,dt*.5);a+=w*dt;if(!on&&w<.4){const tg=Math.round(a/6.283)*6.283;a=smooth(a,tg,dt*1.2);}arms.forEach(m=>m.rotation.x=a);cp.position.set(0,H-3.9*Math.cos(a),-3.9*Math.sin(a));};return g;}
// mini golf: three brick-edged fairways with flags, a windmill, a tunnel, a pond with a bridge and a club hut
function mkMiniGolf(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,3,{square:true,col:0x4b9e4f,h:.2});
 for(const [x,z,w,d] of [[-3.6,0,2,9],[0,-3.6,9,2],[3.6,.9,2,7.2]]){B.push([box(w,.08,d),0x66c76a,Mx(x,top+.04,z)]);
  for(const [px,pz,l,ry] of [[x,z+d/2,w+.24,0],[x,z-d/2,w+.24,0],[x+w/2,z,d,Math.PI/2],[x-w/2,z,d,Math.PI/2]])B.push([cbox(l,.22,.14,.03),0xa8553a,Mx(px,top+.11,pz,ry)],[box(l+.02,.03,.16),0xd9cdb5,Mx(px,top+.235,pz,ry)]);}
 for(const [x,z,c] of [[-3.6,-3.8,RK.red],[3.8,-3.6,RK.yellow],[3.6,4,RK.blue]])B.push([cyl(.14,.14,.03,10),0x111111,Mx(x,top+.09,z)],[cyl(.025,.025,1.3,4),0xdddddd,Mx(x,top+.7,z)],[new THREE.ConeGeometry(.22,.5,3),c,Mx(x,top+1.2,z+.22,0,.15,1,1,Math.PI/2)],[sph(.06,6,4),0xffffff,Mx(x+.6,top+.12,z+1.2)]);
 B.push([lathe([[1.1,0],[1.05,.3],[.8,2.6],[.9,2.7],[0,2.7]],8),0xfff3dc,Mx(0,top,1.6)],[new THREE.ConeGeometry(1.05,1.0,8),RK.red,Mx(0,top+3.2,1.6)],[cbox(.5,.8,.08,.02),0x8b5a2b,Mx(0,top+.4,2.62)],[box(.3,.3,.05),RK.lglass,Mx(0,top+1.6,2.53)],[cbox(.4,.4,.5,.04),RK.dsteel,Mx(0,top+2.3,2.4)]);
 B.push([new THREE.CylinderGeometry(.85,.85,1.9,10,1,true,Math.PI/2,Math.PI),RK.red,Mx(-3.6,top+.08,1.6,0,1,1,1,Math.PI/2)],[new THREE.TorusGeometry(.85,.06,4,10,Math.PI),GOLD,Mx(-3.6,top+.08,2.55)]);
 B.push([cyl(.95,1.0,.1,14),0x9a948a,Mx(1.6,top+.05,-1.0)],[cyl(.85,.85,.04,14),0x2f8fd0,Mx(1.6,top+.11,-1.0)]);rkRock(B,2.6,top+.2,-.6,.3,0x8d8a86,1);rkRock(B,.7,top+.18,-1.6,.25,0x9a968e,2);
 B.push([cbox(1.6,.1,.6,.03),RK.wood,Mx(1.6,top+.35,-1.0,0,1,1,1,0,0)],[box(1.6,.25,.04),RK.wood,Mx(1.6,top+.55,-1.28)],[box(1.6,.25,.04),RK.wood,Mx(1.6,top+.55,-.72)]);
 B.push([cbox(1.3,1.6,1.0,.04),0xfff3dc,Mx(-1.5,top+.8,4.9)],[cbox(1.5,.12,1.2,.04),RK.green,Mx(-1.5,top+1.66,4.9)],[box(1.0,.5,.05),RK.lglass,Mx(-1.5,top+1.1,5.42)]);for(let k=0;k<4;k++)B.push([cyl(.02,.02,.9,4),[RK.red,RK.blue,RK.yellow,RK.green][k],Mx(-1.95+k*.3,top+.55,5.45,0,1,1,1,.15)]);
 lampPost(B,BG,-5.5,top,-5.5,2.4);lampPost(B,BG,5.5,top,-5.5,2.4);part(B,g);glow(BG,g);
 const BL=[];for(let k=0;k<4;k++){const a=k*Math.PI/2;BL.push([box(.12,1.9,.06),0x8b5a2b,Mx(Math.cos(a+Math.PI/2)*.95,Math.sin(a+Math.PI/2)*.95,0,0,1,1,1,0,a)],[box(.5,1.5,.03),0xfff8ea,Mx(Math.cos(a+Math.PI/2)*1.05+Math.cos(a)*.3,Math.sin(a+Math.PI/2)*1.05+Math.sin(a)*.3,0,0,1,1,1,0,a)]);}
 BL.push([cyl(.14,.14,.2,8),INK,Mx(0,0,0,0,1,1,1,Math.PI/2)]);const bl=part(BL,g,0,top+2.3,2.7);
 g.userData.spots=[[-3.6,2.5],[-3.2,-1],[-1.5,-3.6],[1.5,-3.2],[3.6,-1.5],[3.2,2.5],[-4.4,4.4],[4.5,4.6],[-1,-4.8],[2,4.6]];
 g.userData.anim=(dt)=>{bl.rotation.z+=dt*1.4;};return g;}
// hall of mirrors: a palace facade of mirror panels, corner turrets, a lit arched entrance and a sign
function mkMaze(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,3,{square:true,col:0xd9d1c0,h:.25}),PU=0x8f5cf7;
 B.push([cbox(10,3.6,10,.08),0x9fd0ff,Mx(0,top+1.8,0)],[cbox(10.5,.45,10.5,.06),PU,Mx(0,top+3.8,0)],[box(10.56,.08,10.56),GOLD,Mx(0,top+3.55,0)],[cbox(10.2,.3,10.2,.05),0xffffff,Mx(0,top+.15,0)],[box(9.7,.04,9.7),0xe6e0f0,Mx(0,top+4.04,0)],[cbox(4.6,.3,4.6,.05),0xffffff,Mx(0,top+4.15,0)],[new THREE.ConeGeometry(3.0,1.6,4),0xbfe4ff,Mx(0,top+5.1,0,Math.PI/4)],[sph(.18,8,6),GOLD,Mx(0,top+5.95,0)]);
 for(const [x,z,ry] of [[0,5.02,0],[0,-5.02,0],[5.02,0,Math.PI/2],[-5.02,0,Math.PI/2]]){const A=rkAt(B,Mx(x,top,z,ry));
  for(let k=-4;k<=4;k+=2)if(!(ry===0&&z>0&&k===0))A(cbox(.3,3.6,.16,.04),0xffffff,Mx(k,1.8,0));for(let k=-3;k<=3;k+=2)if(!(ry===0&&z>0&&k===-1)&&!(ry===0&&z>0&&k===1))A(box(1.5,2.3,.05),0xd6eeff,Mx(k,1.75,.02)),A(box(1.6,.08,.07),GOLD,Mx(k,3.0,.03)),A(box(1.6,.08,.07),GOLD,Mx(k,.55,.03));
  for(let k=-5;k<=5;k+=1)A(cbox(.5,.4,.3,.04),PU,Mx(k*.95,4.2,0));}
 for(const [x,z] of [[-5,-5],[5,-5],[-5,5],[5,5]])B.push([lathe([[.85,0],[.85,.3],[.75,.4],[.75,4.6],[.95,4.8],[.95,5.0],[0,5.0]],10),PU,Mx(x,top,z)],[new THREE.ConeGeometry(1.0,1.6,10),RK.yellow,Mx(x,top+5.8,z)],[band(.96,.08,10),GOLD,Mx(x,top+4.9,z)]);
 for(const [x,z] of [[-5,-5],[5,-5],[-5,5],[5,5]])flagPole(B,x,top+6.5,z,.8,RK.pink);
 const arch=new THREE.Shape();arch.moveTo(-1.6,0);arch.lineTo(1.6,0);arch.lineTo(1.6,3.3);arch.lineTo(-1.6,3.3);arch.lineTo(-1.6,0);const ho=new THREE.Path();ho.moveTo(-.95,0);ho.lineTo(-.95,1.9);ho.absarc(0,1.9,.95,Math.PI,0,true);ho.lineTo(.95,0);ho.lineTo(-.95,0);arch.holes.push(ho);
 const AG=new THREE.ExtrudeGeometry(arch,{depth:.4,bevelEnabled:false,curveSegments:6});B.push([AG,PU,Mx(0,top,5.05)],[box(1.9,2.85,.05),0x2a2140,Mx(0,top+1.42,5.06)],[cbox(3.6,.25,.9,.04),RK.yellow,Mx(0,top+3.45,5.5)]);
 for(let k=0;k<13;k++){const a=Math.PI*k/12;BG.push([BULB,WARM,Mx(Math.cos(a)*1.15,top+1.9+Math.sin(a)*1.15,5.48,0,.07)]);}
 lightLine(BG,[-5.2,top+3.56,5.3],[5.2,top+3.56,5.3],20,.07);
 lampPost(B,BG,-2.4,top,5.6,2.4);lampPost(B,BG,2.4,top,5.6,2.4);part(B,g);glow(BG,g);
 const sm=new THREE.MeshStandardMaterial({map:signTex(_t('מבוך המראות','Mirror Maze'),'#8f5cf7'),roughness:.6});mesh(new THREE.PlaneGeometry(5,1.25),sm,0,top+4.75,5.32,g,false);
 part([[cbox(5.3,1.45,.12,.04),GOLD,Mx(0,top+4.75,5.24)]],g);return g;}
// circus big top: a striped tent with scalloped valance, pennants and lights, a marquee entrance, a side tent and a wagon
function mkCircus(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,4,{col:0xd9c39a,h:.25}),RD=0xe8433f;
 panelRing(B,6.6,top+1.9,24,3.8,[RD,CREAM],.08);B.push([band(6.66,.12,24),GOLD,Mx(0,top+3.8,0)]);
 stripedRoof(B,[[7.1,0],[5.5,1.5],[3.2,3.2],[.6,4.6],[.2,4.75]],24,[RD,CREAM],top+3.8);scallops(B,6.9,top+3.68,24,.32,[RD,CREAM]);lightRing(BG,6.75,top+3.88,40,.08);
 B.push([cyl(.12,.14,3.2,8),INK,Mx(0,top+9.5,0)],[sph(.18,8,6),GOLD,Mx(0,top+11.15,0)]);flagPole(B,0,top+11.1,0,1.2,RD);
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2,b=(k+1)/12*Math.PI*2;pennants(B,[Math.cos(a)*7.0,top+3.9,Math.sin(a)*7.0],[Math.cos(b)*7.0,top+3.9,Math.sin(b)*7.0],4,[RK.yellow,RK.blue,RK.green,RK.purple]);}
 B.push([cbox(3.6,3.4,1.6,.06),RK.yellow,Mx(0,top+1.7,6.8)],[box(2.4,2.7,1.64),0x2a2140,Mx(0,top+1.35,6.82)],[cbox(4.0,.32,2.0,.05),RD,Mx(0,top+3.5,6.8)],[box(4.04,.08,2.04),GOLD,Mx(0,top+3.3,6.8)]);
 for(const s of [-1,1])B.push([cyl(.16,.18,3.6,10),GOLD,Mx(s*1.95,top+1.8,7.6)],[sph(.22,8,6),RD,Mx(s*1.95,top+3.75,7.6)]);
 for(let k=0;k<11;k++){const a=Math.PI*k/10;BG.push([BULB,WARM,Mx(Math.cos(a)*1.3,top+2.7+Math.sin(a)*.5,7.65,0,.08)]);}lightLine(BG,[-1.9,top+3.68,7.82],[1.9,top+3.68,7.82],11,.08);
 rkMove(B,Mx(-5.4,0,-5.4),T=>{panelRing(T,1.9,top+.95,12,1.9,[RK.blue,CREAM],.06);stripedRoof(T,[[2.1,0],[1.2,.9],[.1,1.7]],12,[RK.blue,CREAM],top+1.9);flagPole(T,0,top+3.5,0,.7,RK.blue);});
 const W=rkAt(B,Mx(6.0,top,-5.6,-.6));W(cbox(2.6,1.4,1.4,.06),RD,Mx(0,1.25,0));W(box(2.64,.1,1.44),GOLD,Mx(0,1.9,0));W(cbox(2.8,.12,1.6,.04),RK.yellow,Mx(0,2.0,0));
 for(const x of [-.9,.9])for(const z of [-.75,.75])W(cyl(.38,.38,.1,10),RK.yellow,Mx(x,.38,z,0,1,1,1,Math.PI/2)),W(cyl(.1,.1,.12,8),RD,Mx(x,.38,z,0,1,1,1,Math.PI/2));
 for(let k=0;k<5;k++)W(box(.06,.9,.03),GOLD,Mx(-.8+k*.4,1.25,.72));
 rkBooth(B,BG,-6.3,6.3,-Math.PI/4,RD);lampPost(B,BG,3.4,top,7.2,2.6);part(B,g);glow(BG,g);
 const fl=[],FG=vc([[cyl(.025,.025,1.0,4),0xf5f5f5,Mx(0,-.2,0)],[sph(.05,6,4),GOLD,Mx(0,.32,0)]]);for(let k=0;k<8;k++){const a=k/8*6.283,r=5.2,f=part([[box(.03,.4,.6),PAL[k],Mx(0,.12,.3)]],g,Math.cos(a)*r,top+6.0,Math.sin(a)*r);f.add(new THREE.Mesh(FG,VCM));fl.push(f);}
 let t=0;g.userData.anim=(dt)=>{t+=dt;fl.forEach((f,i)=>f.rotation.y=Math.sin(t*3+i)*.4);};return g;}
// observation tower: a slender lit mast; an open-air ring cabin with outward seats climbs and slowly turns
function mkObsTower(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,2,{col:0xd8d0c0});
 B.push([lathe([[1.1,top],[1.1,top+.3],[.8,top+.5],[.68,6],[.58,34]],12),0xf5f5f5,Mx()]);for(let y=5;y<33;y+=6){B.push([cyl(.66-(y/34)*.08,.66-(y/34)*.08,.5,12),RK.blue,Mx(0,y,0)]);lightRing(BG,.7-(y/34)*.08,y+.3,10,.05);}
 B.push([lathe([[.58,34],[1.3,34.4],[1.3,35.0],[.7,35.5],[0,35.6]],12),RK.red,Mx()],[band(1.32,.08,12),GOLD,Mx(0,34.7,0)],[cyl(.05,.05,2.0,4),INK,Mx(0,36.6,0)]);
 B.push([lathe([[3.05,0],[3.55,0],[3.55,.62],[3.05,.62],[3.05,0]],28),RK.stone2,Mx(0,top-.02,0)],[band(3.56,.05,28),GOLD,Mx(0,top+.58,0)]);rkRailRing(B,3.45,top+.62,.85,22,RK.white,Math.atan2(3.0,1.6),.75);
 steps(B,1.5,top,3.95,0,1.1,3,.207,.3,RK.stone2);rkBooth(B,BG,-3.3,3.3,0,RK.blue,.8);part(B,g);glow(BG,g);
 const light=mesh(sph(.25),M(0xff3333,{e:0xff0000,ei:1.2}),0,37.7,0,g,false);
 const cab=new THREE.Group();cab.position.y=1.2;g.add(cab);const C=[],CG=[];
 C.push([cyl(2.95,2.85,.3,28),0xffffff,Mx(0,0,0)],[band(2.97,.08,28),GOLD,Mx(0,.1,0)],[cyl(1.0,1.0,1.7,14),0xf0f0f0,Mx(0,.85,0)],[band(2.86,.55,28),RK.blue,Mx(0,.42,0)],[new THREE.TorusGeometry(2.86,.04,4,40),GOLD,Mx(0,1.0,0,0,1,1,1,Math.PI/2)]);
 for(let k=0;k<12;k++){const a=(k+.5)/12*Math.PI*2;C.push([cyl(.04,.04,1.45,5),RK.steel,Mx(Math.cos(a)*2.86,.88,Math.sin(a)*2.86)]);}
 C.push([new THREE.TorusGeometry(2.9,.06,4,40),GOLD,Mx(0,1.6,0,0,1,1,1,Math.PI/2)]);stripedRoof(C,[[3.12,0],[2.45,.32]],14,[RK.blue,0xffffff],1.6);
 lightRing(CG,3.08,1.6,28,.06);for(let k=0;k<12;k++){const a=k/12*6.283;rkChair(C,Mx(Math.cos(a)*2.2,.15,Math.sin(a)*2.2,out(a)),k%2?RK.red:RK.blue,{bar:false});}
 part(C,cab);glow(CG,cab);for(let k=0;k<12;k++){const a=k/12*6.283;seat(cab,Math.cos(a)*2.2,.15,Math.sin(a)*2.2,out(a));}
 let tt=0;g.userData.anim=(dt,on,o)=>{tt+=dt;light.visible=(tt%1.4)<.7;const t=on&&o?o.runT:99;let y=1.2;if(t<12){const u=t/12;y=1.2+27*u*u*(3-2*u);}else if(t<16)y=28.2;else if(t<26){const u=(t-16)/10;y=28.2-27*u*u*(3-2*u);}cab.position.y=smooth(cab.position.y,y,dt*5);if(on)cab.rotation.y+=dt*.25;};return g;}
// enterprise: a lit wheel of cabins that spins, then rises on its boom almost to vertical
function mkEnterprise(){const g=new THREE.Group(),B=[],BG=[],PY=1.0,PZ=-5,top=rkBase(B,4,{col:0xe6dccb});
 // half-ring loading platform on the entrance side
 B.push([lathe([[4.2,0],[6.9,0],[6.9,1.1],[4.2,1.1],[4.2,0]],28,-Math.PI/2,Math.PI),RK.stone2,Mx(0,top-.02,0)],[lathe([[6.95,0],[6.95,.06],[4.15,.06],[4.15,0]],28,-Math.PI/2,Math.PI),GOLD,Mx(0,top+1.08,0)]);
 for(const s of [-1,1])B.push([box(2.7,1.1,.1),RK.stone2,Mx(s*5.55,top+.53,0)]);
 const ga=Math.atan2(6.6,2);steps(B,2,top,7.45,0,1.6,4,.27,.28,RK.stone2);rkRailArc(B,6.85,top+1.1,.9,12,RK.white,0,ga-.16);rkRailArc(B,6.85,top+1.1,.9,16,RK.white,ga+.16,Math.PI-ga-.16);
 // boom bearings (low, so the cabins clear them) and the ram mount
 for(const s of [-1,1])B.push([cbox(.5,PY+.2-top,1.0,.05),RK.purple,Mx(s*.95,(PY+.2+top)/2,PZ)],[cyl(.36,.36,.16,12),GOLD,Mx(s*1.22,PY,PZ,0,1,1,1,0,Math.PI/2)]);
 B.push([cyl(.22,.22,2.3,10),RK.steel,Mx(0,PY,PZ,0,1,1,1,0,Math.PI/2)],[cbox(2.6,.24,1.6,.05),RK.dsteel,Mx(0,top+.12,PZ)],[cbox(.7,.5,.8,.05),RK.dsteel,Mx(0,top+.25,-2.6)]);
 rkBooth(B,BG,-6.3,6.0,-.5,RK.purple);lampPost(B,BG,6.6,0,-6.6,2.8);lampPost(B,BG,-6.6,0,-6.6,2.8);
 part(B,g);glow(BG,g);
 const tilt=new THREE.Group();tilt.position.set(0,PY,PZ);g.add(tilt);const TL=[];rkTruss(TL,[0,.15,.35],[0,1.7,4.7],.8,RK.purple,5,.07);
 TL.push([cyl(.32,.32,1.0,10),RK.purple,Mx(0,0,0,0,1,1,1,0,Math.PI/2)],[cyl(1.0,1.15,.4,14),RK.dsteel,Mx(0,1.85,5)],[cbox(.6,.36,.6,.05),RK.dsteel,Mx(0,.62,2.4)]);part(TL,tilt);
 const ram=mesh(cyl(.15,.15,1,8),M(0xcfd3da,{m:.4,r:.4}),0,0,0,g);const RA=[top+.4,-2.6],RQ=[.5,2.4];
 const spin=new THREE.Group();spin.position.set(0,2.2,5);tilt.add(spin);const L=[],LG=[];
 L.push([new THREE.TorusGeometry(5.6,.14,6,48),RK.yellow,Mx(0,0,0,0,1,1,1,Math.PI/2)],[new THREE.TorusGeometry(5.2,.1,6,48),RK.red,Mx(0,.12,0,0,1,1,1,Math.PI/2)],[cyl(1.0,1.0,.5,14),RK.red,Mx(0,0,0)],[lathe([[1.0,.25],[.6,.55],[.2,.65],[0,.65]],14),RK.yellow,Mx()],[sph(.18,8,6),GOLD,Mx(0,.72,0)]);
 for(let k=0;k<12;k++){const a=k/12*6.283,b=a+Math.PI/12;L.push(bm([Math.cos(a)*.95,0,Math.sin(a)*.95],[Math.cos(a)*5.6,0,Math.sin(a)*5.6],.08,RK.red,5),bm([Math.cos(b)*.95,.1,Math.sin(b)*.95],[Math.cos(b)*5.2,.1,Math.sin(b)*5.2],.05,RK.white,4),[cbox(.3,.3,.3,.04),INK,Mx(Math.cos(a)*5.6,.1,Math.sin(a)*5.6)]);}
 lightRing(LG,5.78,.14,48,.07);lightRing(LG,1.1,.3,12,.06);part(L,spin);glow(LG,spin);const GG={};
 const gond=c=>GG[c]||(GG[c]=vc([[cyl(.06,.06,.32,6),RK.dsteel,Mx(0,-.12,0)],[cbox(1.24,.12,1.12,.05),c,Mx(0,-.3,0)],[box(1.26,.05,1.14),GOLD,Mx(0,-.38,0)],[cbox(1.16,.14,1.04,.05),c,Mx(0,-1.6,0)],
  [cbox(1.16,1.2,.1,.04),c,Mx(0,-.95,.47)],[box(1.0,.9,.03),RK.lglass,Mx(0,-.8,.5)],[cbox(.1,.62,1.02,.03),c,Mx(.56,-1.25,0)],[cbox(.1,.62,1.02,.03),c,Mx(-.56,-1.25,0)],
  [cbox(.06,1.2,.06,.02),INK,Mx(.56,-.95,-.48)],[cbox(.06,1.2,.06,.02),INK,Mx(-.56,-.95,-.48)],[cbox(.9,.12,.42,.03),INK,Mx(0,-1.04,.2)],[cbox(.9,.5,.1,.03),INK,Mx(0,-.74,.38)],[cyl(.025,.025,1.08,6),GOLD,Mx(0,-.72,-.12,0,1,1,1,0,Math.PI/2)]]));
 for(let k=0;k<12;k++){const a=k/12*6.283,gd=new THREE.Mesh(gond(PAL[k%8]),VCM);gd.castShadow=gd.receiveShadow=true;gd.position.set(Math.cos(a)*5.6,0,Math.sin(a)*5.6);gd.rotation.y=-a;spin.add(gd);seat(gd,0,-.95,.2,Math.PI,.9);}
 const pq=new THREE.Vector3();
 let w=0;g.userData.anim=(dt,on,o)=>{w=smooth(w,on?2.0:0,dt*.5);spin.rotation.y+=w*dt;tilt.rotation.x=smooth(tilt.rotation.x,on&&o&&o.runT>4&&o.runT<o.def.dur-4?-1.2:0,dt*.5);
  const th=tilt.rotation.x,c=Math.cos(th),s=Math.sin(th);pq.set(0,PY+RQ[0]*c-RQ[1]*s,PZ+RQ[0]*s+RQ[1]*c);const dy=pq.y-RA[0],dz=pq.z-RA[1];ram.position.set(0,(pq.y+RA[0])/2,(pq.z+RA[1])/2);ram.scale.y=Math.hypot(dy,dz);ram.rotation.x=Math.atan2(dz,dy);};
 g.userData.anim(0,false);return g;}
// giant pendulum: lattice A-frames swing a long lit arm with a spinning ring of outward-facing seats
function mkPendulum(){const g=new THREE.Group(),H=13.5,B=[],BG=[],top=rkBase(B,4,{col:0xdfe6f2});
 for(const s of [-1,1]){for(const z of [-1,1])rkTruss(B,[s*5.0,top,z*4.3],[s*1.7,H-.3,z*.3],.95,RK.blue,0,.075);
  rkTruss(B,[s*3.9,5.0,-2.9],[s*3.9,5.0,2.9],.6,RK.blue,5,.05);for(const z of [-1,1])B.push([cbox(1.3,.4,1.3,.05),RK.stone,Mx(s*5.0,top+.2,z*4.3)]);}
 B.push([cyl(.42,.42,4.2,12),RK.steel,Mx(0,H,0,0,1,1,1,0,Math.PI/2)]);for(const s of [-1,1])B.push([cbox(.9,1.4,1.7,.08),RK.dsteel,Mx(s*1.45,H+.1,0)],[box(.94,.1,1.74),GOLD,Mx(s*1.45,H+.82,0)]);
 for(const s of [-1,1])B.push([cyl(.55,.55,.2,14),GOLD,Mx(s*2.1,H,0,0,1,1,1,0,Math.PI/2)]);for(const s of [-1,1]){lightLine(BG,[s*1.45,H+.9,.75],[s*1.45,H+.9,-.75],5,.08);}
 // loading deck around the gondola
 B.push([lathe([[3.3,0],[5.0,0],[5.0,.58],[3.3,.58],[3.3,0]],32),RK.stone2,Mx(0,top-.02,0)],[band(5.02,.06,32),GOLD,Mx(0,top+.55,0)]);steps(B,2,top,5.9,0,1.6,2,.29,.68,RK.stone2);
 rkRailRing(B,4.9,top+.58,.85,30,RK.white,Math.atan2(4.58,2),.44);rkBooth(B,BG,-6.2,6.2,-Math.PI/4,RK.blue);lampPost(B,BG,6.6,0,6.4,2.8);
 part(B,g);glow(BG,g);
 const arm=new THREE.Group();arm.position.y=H;g.add(arm);const A=[],AG=[];
 A.push([lathe([[.62,-11.0],[.5,-6],[.44,0],[.44,.6],[0,.6]],4),RK.red,Mx(0,0,0,Math.PI/4)],[cbox(1.7,1.5,1.3,.08),RK.dsteel,Mx(0,1.4,0)],[box(1.74,.12,1.34),GOLD,Mx(0,.7,0)],[cyl(.5,.5,1.2,12),RK.dsteel,Mx(0,0,0,0,1,1,1,0,Math.PI/2)]);
 for(const s of [-1,1])lightLine(AG,[0,-1,s*.48],[0,-10.4,s*.58],14,.07);
 A.push([lathe([[.7,-11.0],[1.1,-11.3],[.4,-11.5],[0,-11.5]],12),RK.dsteel,Mx()]);part(A,arm);glow(AG,arm);
 const ring=new THREE.Group();ring.position.y=-11.6;arm.add(ring);const R=[],RG=[];
 R.push([cyl(2.95,2.85,.32,32),RK.blue,Mx(0,-.02,0)],[band(2.97,.08,32),GOLD,Mx(0,.1,0)],[cyl(1.0,1.0,1.3,14),RK.yellow,Mx(0,.65,0)],[lathe([[1.0,1.3],[.7,1.6],[0,1.7]],14),RK.red,Mx()],[cyl(.5,.8,.6,12),RK.dsteel,Mx(0,-.4,0)]);
 for(let k=0;k<16;k++){const a=k/16*6.283;rkChair(R,Mx(Math.cos(a)*2.55,.2,Math.sin(a)*2.55,out(a)),k%2?RK.red:RK.yellow,{otsr:true});}
 lightRing(RG,3.0,.1,32,.06);lightRing(RG,1.02,1.3,14,.06);part(R,ring);glow(RG,ring);
 for(let k=0;k<16;k++){const a=k/16*6.283;seat(ring,Math.cos(a)*2.55,.2,Math.sin(a)*2.55,out(a));}
 let A_=0,ph=0;g.userData.anim=(dt,on)=>{A_=on?Math.min(1.85,A_+dt*.11):Math.max(0,A_-dt*.2);ph+=dt*.9;arm.rotation.x=A_*Math.sin(ph);ring.rotation.y+=dt*1.3*Math.min(1,A_*2);};return g;}
// octopus: a friendly octopus in a captain's cap; six curling tentacles lift spinning tubs
function mkOctopus(){const g=new THREE.Group(),B=[],BG=[],HC=0xff6fa8,HD=0xe2508c,top=rkBase(B,3,{col:0xd5ecf3,rail:true});
 rkRings(B,top+.02,[4.95,4.65,1.75,1.5],[0x7cc4d8,0xd5ecf3,0x7cc4d8,0xd5ecf3],36);
 B.push([lathe([[1.25,top],[1.25,top+.25],[.95,top+.35],[.6,top+.6],[.5,2.4]],14),0x8f5cf7,Mx()],[band(1.27,.07,14),GOLD,Mx(0,top+.2,0)]);
 B.push([lathe([[.85,2.8],[1.25,3.15],[1.42,3.7],[1.38,4.25],[1.12,4.75],[.62,5.08],[0,5.14]],16),HC,Mx()]);
 for(const [a,y,s] of [[.4,4.4,.2],[2.2,4.0,.24],[2.9,4.6,.17],[3.8,3.6,.22],[4.6,4.3,.2],[5.5,3.9,.18],[1.3,4.75,.15]])B.push([sph(s,8,6),0xffa3c8,Mx(Math.cos(a)*1.36*(y>4.5?.85:1),y,Math.sin(a)*1.36*(y>4.5?.85:1),outRY(a),1,1,.35)]);
 for(const sx of [-1,1])B.push([sph(.3,10,8),0xffffff,Mx(sx*.45,3.95,1.3,0,1,1.1,.6)],[sph(.15,8,6),INK,Mx(sx*.43,3.93,1.47)],[sph(.05,6,4),0xffffff,Mx(sx*.38,4.0,1.58)],[cyl(.17,.17,.03,10),0xff8fb5,Mx(sx*.86,3.55,1.08,sx*.6,1,1,1,Math.PI/2)]);
 B.push([new THREE.TorusGeometry(.22,.045,4,10,Math.PI),INK,Mx(0,3.48,1.38,0,1,1,1,0,Math.PI)]);
 B.push([cyl(.62,.66,.3,14),INK,Mx(0,5.12,0)],[cyl(.7,.7,.08,14),0xffffff,Mx(0,5.31,0)],[cyl(.44,.44,.1,14),0xffffff,Mx(0,5.4,0)],[cbox(.7,.05,.36,.02),INK,Mx(0,5.0,.62,0,1,1,1,-.25)],[cyl(.12,.12,.04,8),GOLD,Mx(0,5.13,.66,0,1,1,1,Math.PI/2)]);
 rkBooth(B,BG,-4.75,4.75,-Math.PI/4,0x8f5cf7);lampPost(B,BG,4.9,0,4.9,2.6);lampPost(B,BG,4.9,0,-4.9,2.6);lampPost(B,BG,-4.9,0,-4.9,2.6);
 part(B,g);glow(BG,g);
 const hub=new THREE.Group();hub.position.y=2.6;g.add(hub);const H=[],HG=[];H.push([cyl(1.0,1.05,.5,14),INK,Mx(0,0,0)],[band(1.06,.07,14),GOLD,Mx(0,.18,0)],[band(1.06,.07,14),GOLD,Mx(0,-.18,0)]);
 for(let k=0;k<6;k++){const a=k/6*Math.PI*2;H.push([cyl(.16,.16,.5,8),RK.dsteel,Mx(Math.cos(a)*1.0,0,Math.sin(a)*1.0,Math.PI/2-a,1,1,1,Math.PI/2)]);}
 lightRing(HG,1.09,0,18,.06);part(H,hub);glow(HG,hub);
 // one tentacle geometry shared by all six (pivot at the hub rim, tip above the tub)
 const T=[],TG=[],bez=t=>[3.25*t,.05+1.5*t*(1-t)*1.2-.45*t*t,0];let prev=bez(0);
 for(let i=1;i<=7;i++){const t=i/7,p=bez(t),r=.27-.15*t;T.push(bm(prev,p,r,HC,6),[sph(r,6,4),HC,Mx(...p)],[cyl(r*.55,r*.55,.05,6),0xffd2e4,Mx(p[0],p[1]-r*.95,0)]);TG.push([BULB,WARM,Mx(p[0],p[1]+r+.02,0,0,.06)]);prev=p;}
 T.push(bm(prev,[3.4,-.32,0],.12,HC,8),[sph(.13,8,6),HD,Mx(3.4,-.32,0)],[cyl(.07,.07,.4,8),RK.dsteel,Mx(3.4,-.5,0)],[cyl(.24,.24,.12,10),RK.dsteel,Mx(.0,0,0,0,1,1,1,Math.PI/2)]);
 const TGEO=vc(T),TGL=vc(TG),P=[];
 const tub=c=>vc([[lathe([[.5,-.32],[.72,-.26],[.88,-.04],[.92,.22],[0,.22]],12),c,Mx()],[new THREE.TorusGeometry(.9,.07,4,16),CREAM,Mx(0,.24,0,0,1,1,1,Math.PI/2)],[band(.91,.07,12),GOLD,Mx(0,.0,0)],
  [cyl(.78,.78,.04,12),0x4a3f5c,Mx(0,.25,0)],[cbox(.14,.42,.84,.04),rkDk(c,.75),Mx(.66,.42,0)],[cbox(.14,.42,.84,.04),rkDk(c,.75),Mx(-.66,.42,0)],[cyl(.05,.05,.3,6),RK.dsteel,Mx(0,.4,0)],[new THREE.TorusGeometry(.18,.035,4,12),GOLD,Mx(0,.56,0,0,1,1,1,Math.PI/2)],[lathe([[.5,-.32],[.2,-.42],[0,-.44]],12),RK.dsteel,Mx()]]);
 for(let k=0;k<6;k++){const arm=new THREE.Group();arm.rotation.y=k/6*6.283;hub.add(arm);const pv=new THREE.Group();pv.position.x=1.0;arm.add(pv);
  const tm=new THREE.Mesh(TGEO,VCM);tm.castShadow=tm.receiveShadow=true;pv.add(tm);pv.add(new THREE.Mesh(TGL,GLOWM));
  const car=new THREE.Mesh(tub(PAL[k]),VCM);car.castShadow=car.receiveShadow=true;car.position.set(3.4,-1.0,0);pv.add(car);seat(car,.3,.22,0,-Math.PI/2,.9);seat(car,-.3,.22,0,Math.PI/2,.9);P.push({pv,car,k});}
 let w=0,t=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?1.15:0,dt*.6);t+=dt;hub.rotation.y+=w*dt;for(const a of P){a.pv.rotation.z=Math.sin(t*1.5+a.k)*.28*(w/1.15);a.car.rotation.y+=dt*2.2*(w/1.15);}};return g;}
// scrambler: three suspended arms, each spinning four cars the other way
function mkScrambler(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,3,{col:0xe9e1f7});
 rkRings(B,top+.02,[5.3,5.0,2.2,1.9],[0x8f5cf7,0xe9e1f7,0xffc23d,0xe9e1f7],36);
 B.push([lathe([[1.05,top],[1.05,top+.3],[.75,top+.4],[.45,1.0],[.38,1.95]],12),RK.blue,Mx()],[band(1.07,.07,12),GOLD,Mx(0,top+.24,0)],[cyl(.42,.42,.08,12),GOLD,Mx(0,1.5,0)]);
 rkBooth(B,BG,-4.8,4.8,-Math.PI/4,RK.blue);lampPost(B,BG,4.95,0,4.95,2.6);lampPost(B,BG,-4.95,0,-4.95,2.6);lampPost(B,BG,4.95,0,-4.95,2.6);part(B,g);glow(BG,g);
 const hub=new THREE.Group();hub.position.y=2.2;g.add(hub);const H=[],HG=[];
 H.push([cyl(.72,.78,.6,12),RK.yellow,Mx(0,0,0)],[band(.79,.07,12),GOLD,Mx(0,-.22,0)]);stripedRoof(H,[[1.0,0],[.62,.5],[.2,.95]],12,[RK.red,RK.yellow],.3);
 H.push([band(1.01,.08,12),GOLD,Mx(0,.32,0)],[lathe([[.18,0],[.1,.2],[.13,.3],[0,.5]],8),GOLD,Mx(0,1.25,0)]);lightRing(HG,1.04,.34,16,.07);
 for(let k=0;k<3;k++){const a=k/3*6.283,ex=Math.cos(a)*3.5,ez=Math.sin(a)*3.5;H.push(bm([Math.cos(a)*.6,-.05,Math.sin(a)*.6],[ex,-.6,ez],.15,RK.yellow,8),bm([0,1.2,0],[ex*.9,-.45,ez*.9],.035,RK.steel,5),bm([Math.cos(a)*.7,-.25,Math.sin(a)*.7],[ex*.55,-.5,ez*.55],.08,RK.dsteel,6));
  lightLine(HG,[Math.cos(a)*.9,.12,Math.sin(a)*.9],[ex*.94,-.42,ez*.94],7,.06);}
 part(H,hub);glow(HG,hub);const subs=[],CG={};
 const carGeo=c=>CG[c]||(CG[c]=vc([[cbox(1.06,.3,.86,.06),c,Mx(0,0,0)],[box(1.08,.05,.88),GOLD,Mx(0,.16,0)],[cbox(.9,.1,.44,.03),INK,Mx(0,.14,-.06)],[cbox(1.04,.64,.12,.04),c,Mx(0,.48,-.37)],[cbox(.96,.1,.13,.03),CREAM,Mx(0,.82,-.37)],
  [cbox(.1,.36,.72,.03),rkDk(c,.75),Mx(.5,.3,0)],[cbox(.1,.36,.72,.03),rkDk(c,.75),Mx(-.5,.3,0)],[cyl(.025,.025,.92,6),GOLD,Mx(0,.48,.34,0,1,1,1,0,Math.PI/2)],[cbox(.3,.3,.3,.04),RK.dsteel,Mx(0,.5,-.52)]]));
 for(let k=0;k<3;k++){const a=k/3*6.283,sb=new THREE.Group();sb.position.set(Math.cos(a)*3.5,-.6,Math.sin(a)*3.5);hub.add(sb);const S=[[cyl(.36,.42,.36,10),INK,Mx(0,0,0)],[lathe([[.42,.18],[.3,.38],[0,.46]],10),PAL[k*3%8],Mx()]];
  for(let c=0;c<4;c++){const b=c/4*6.283;S.push(bm([Math.cos(b)*.3,-.1,Math.sin(b)*.3],[Math.cos(b)*1.05,-.6,Math.sin(b)*1.05],.07,RK.steel,6));
   const car=new THREE.Mesh(carGeo(PAL[(k*4+c)%8]),VCM);car.castShadow=car.receiveShadow=true;car.position.set(Math.cos(b)*1.6,-1.1,Math.sin(b)*1.6);car.rotation.y=-b+Math.PI/2;sb.add(car);seat(car,.22,.18,0,0,.88);seat(car,-.22,.18,0,0,.88);}
  part(S,sb);subs.push(sb);}
 let w=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?1.1:0,dt*.6);hub.rotation.y+=w*dt;for(const s of subs)s.rotation.y-=w*2.3*dt;};return g;}
// top spin: two lit towers swing a long gondola of eight seats that also flips on its own axle
function mkTopSpin(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,3,{col:0xf3e3d0,rail:true});rkRings(B,top+.02,[5.0,4.7],[RK.orange,0xf3e3d0],36);
 const TW=lathe([[.75,0],[.5,7.1],[.42,7.3],[0,7.3]],4).rotateY(Math.PI/4);
 for(const s of [-1,1]){const x=s*3.8;B.push([cbox(1.3,.5,2.1,.06),RK.stone,Mx(x,top+.25,0)],[TW,RK.orange,Mx(x,top+.4,0,0,1,1,1.7)],[cyl(.78,.78,1.3,14),INK,Mx(x,7.2,0,0,1,1,1,0,Math.PI/2)]);
  for(const e of [-1,1])B.push([cyl(.84,.84,.1,14),GOLD,Mx(x+e*.66,7.2,0,0,1,1,1,0,Math.PI/2)]);
  for(const y of [2.2,4.4]){const r=(.75-.25*(y-top-.4)/7.1)*.707;B.push([cbox(r*2+.07,.16,r*3.4+.07,.03),GOLD,Mx(x,y,0)]);}
  for(const z of [-1,1])lightLine(BG,[x+s*.54,top+.8,z*.9],[x+s*.4,6.6,z*.67],12,.065);}
 rkBooth(B,BG,-4.8,4.8,-Math.PI/4,RK.orange);lampPost(B,BG,4.95,0,4.95,2.6);lampPost(B,BG,-4.95,0,-4.95,2.6);part(B,g);glow(BG,g);
 const main=new THREE.Group();main.position.y=7.2;g.add(main);const A=[],AG=[];
 A.push([cyl(.3,.3,7.0,10),RK.steel,Mx(0,0,0,0,1,1,1,0,Math.PI/2)]);
 for(const s of [-1,1]){A.push([cbox(.44,5.1,.64,.06),RK.yellow,Mx(s*3.1,-2.35,0)],[cyl(.48,.48,.5,12),INK,Mx(s*3.1,0,0,0,1,1,1,0,Math.PI/2)],[cyl(.4,.4,.5,12),INK,Mx(s*3.1,-4.7,0,0,1,1,1,0,Math.PI/2)],[box(.48,.1,.68),GOLD,Mx(s*3.1,-1.2,0)],[box(.48,.1,.68),GOLD,Mx(s*3.1,-3.5,0)]);
  lightLine(AG,[s*3.1,-.6,.34],[s*3.1,-4.2,.34],8,.06);lightLine(AG,[s*3.1,-.6,-.34],[s*3.1,-4.2,-.34],8,.06);}
 part(A,main);glow(AG,main);
 const gd=new THREE.Group();gd.position.y=-4.7;main.add(gd);const D=[],DG=[];
 D.push([cyl(.25,.25,6.2,10),RK.steel,Mx(0,0,0,0,1,1,1,0,Math.PI/2)],[cbox(5.9,.16,1.5,.05),INK,Mx(0,-.22,.1)],[cbox(5.9,1.5,.24,.06),RK.orange,Mx(0,.55,-.62)],[cbox(5.94,.12,.3,.04),CREAM,Mx(0,1.33,-.62)]);
 for(const s of [-1,1])D.push([cyl(.75,.75,.3,16),RK.orange,Mx(s*2.98,.2,-.2,0,1,1,1,0,Math.PI/2)],[cyl(.5,.5,.32,16),GOLD,Mx(s*2.98,.2,-.2,0,1,1,1,0,Math.PI/2)]);
 for(let k=0;k<8;k++)rkChair(D,Mx(-2.45+k*.7,.15,-.1),k%2?RK.red:RK.yellow,{otsr:true});
 lightLine(DG,[-2.8,1.42,-.62],[2.8,1.42,-.62],14,.06);part(D,gd);glow(DG,gd);for(let k=0;k<8;k++)seat(gd,-2.45+k*.7,.15,-.1,0,.9);
 let A_=0,t=0;g.userData.anim=(dt,on)=>{A_=on?Math.min(3.4,A_+dt*.25):Math.max(0,A_-dt*.5);t+=dt;const a=A_*Math.sin(t*.8);main.rotation.x=a;gd.rotation.x=-a*.5+Math.sin(t*1.7)*1.1*(A_/3.4);};return g;}
// slingshot: a two-seat cage is flung between two 25 m lattice masts
function mkSlingshot(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,2,{col:0xd9d2c2});
 for(const s of [-1,1]){B.push([cbox(1.4,.7,1.4,.06),RK.stone,Mx(s*3.0,top+.35,0)]);rkTruss(B,[s*3.0,top+.6,0],[s*3.4,24.6,0],.9,RK.red,0,.07);
  B.push([cbox(1.0,.7,1.0,.06),INK,Mx(s*3.4,25.0,0)],[sph(.35,10,8),RK.yellow,Mx(s*3.4,25.55,0)]);BG.push([sph(.16,8,6),0xff4a3d,Mx(s*3.4,26.0,0)]);
  lightLine(BG,[s*3.05,top+1.2,.5],[s*3.4,24,.5],16,.065);}
 B.push([cyl(1.3,1.45,.3,16),RK.dsteel,Mx(0,top+.15,0)],[new THREE.TorusGeometry(.78,.09,5,18),RK.yellow,Mx(0,top+.42,0,0,1,1,1,Math.PI/2)]);
 for(let k=0;k<4;k++){const a=k/4*Math.PI*2+Math.PI/4;B.push(bm([Math.cos(a)*1.2,top+.3,Math.sin(a)*1.2],[Math.cos(a)*.78,top+.45,Math.sin(a)*.78],.07,RK.yellow,6));}
 rkBooth(B,BG,-3.3,3.3,0,RK.red,.85);lampPost(B,BG,3.45,0,3.3,2.4);part(B,g);glow(BG,g);
 const ball=new THREE.Group();g.add(ball);const L=[];
 L.push([new THREE.TorusGeometry(1.15,.08,6,26),RK.yellow,Mx(0,0,0)],[new THREE.TorusGeometry(1.15,.08,6,26),RK.orange,Mx(0,0,0,Math.PI/2)],[new THREE.TorusGeometry(1.15,.08,6,26),RK.yellow,Mx(0,0,0,0,1,1,1,Math.PI/2)]);
 L.push([cbox(1.4,.12,.9,.04),INK,Mx(0,-.5,.05)],[cyl(.12,.12,2.3,8),RK.dsteel,Mx(0,0,0,0,1,1,1,0,Math.PI/2)],[sph(.14,8,6),GOLD,Mx(1.18,0,0)],[sph(.14,8,6),GOLD,Mx(-1.18,0,0)]);
 for(const x of [-.33,.33])rkChair(L,Mx(x,-.3,0,0,.9),RK.red,{otsr:true});part(L,ball);seat(ball,-.33,-.3,0,0,.9);seat(ball,.33,-.3,0,0,.9);
 const c1=cable(g),c2=cable(g);let y=1.8;g.userData.anim=(dt,on,o)=>{const t=on&&o?o.runT:99;let ty=1.8;if(t>1.5&&t<20){const u=t-1.5;ty=1.8+21*Math.exp(-.3*u)*Math.abs(Math.sin(1.2*u));}y=t<1.6||t>19?smooth(y,ty,dt*3):ty;ball.position.y=y;ball.rotation.x+=dt*(on&&t>1.5?3:0);c1.userData.set([-3.4,24.7,0],[-1.15,y,0]);c2.userData.set([3.4,24.7,0],[1.15,y,0]);};return g;}
// star flyer: a tall lit mast lifts a star-shaped canopy with twelve swings
function mkStarFlyer(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,3,{col:0xe7e0f5,rail:true});rkRings(B,top+.02,[5.1,4.8],[RK.purple,0xe7e0f5],36);
 B.push([cyl(2.0,2.1,2.4,16),CREAM,Mx(0,top+1.2,0)],[cyl(2.18,2.18,.2,16),RK.purple,Mx(0,top+2.5,0)],[band(2.12,.07,16),GOLD,Mx(0,top+2.3,0)],[cbox(.9,1.6,.1,.03),INK,Mx(0,top+.8,2.04)]);
 for(const a of [.6,1.2,1.95,2.55])B.push([box(.5,.6,.05),RK.lglass,Mx(Math.cos(a)*2.05,top+1.5,Math.sin(a)*2.05,outRY(a))]);
 B.push([lathe([[.95,top+2.6],[.82,top+3.0],[.72,35.5],[.86,35.8],[0,35.8]],12),0xf5f5f5,Mx()]);
 for(let y=6.5;y<35;y+=4.6){B.push([cyl(.79,.79,.32,12),RK.purple,Mx(0,y,0)]);lightRing(BG,.82,y+.24,10,.05);}
 B.push([lathe([[.86,35.8],[1.5,36.3],[1.5,36.7],[.9,37.2],[0,37.3]],12),RK.purple,Mx()],[band(1.52,.08,12),GOLD,Mx(0,36.5,0)],[cyl(.05,.06,1.6,6),INK,Mx(0,38.1,0)]);BG.push([sph(.16,8,6),0xff4a3d,Mx(0,39.0,0)]);
 rkBooth(B,BG,-4.8,4.8,-Math.PI/4,RK.purple);lampPost(B,BG,4.95,0,-4.95,2.6);lampPost(B,BG,-4.95,0,-4.95,2.6);part(B,g);glow(BG,g);
 const car=new THREE.Group();car.position.y=4;g.add(car);const C=[],CG=[];
 const star=new THREE.Shape();for(let k=0;k<24;k++){const a=k/24*Math.PI*2,r=k%2?3.5:4.5;k?star.lineTo(Math.cos(a)*r,Math.sin(a)*r):star.moveTo(r,0);}
 const SG=new THREE.ExtrudeGeometry(star,{depth:.28,bevelEnabled:false});SG.rotateX(-Math.PI/2);
 C.push([SG,RK.yellow,Mx(0,.05,0)],[SG,RK.purple,Mx(0,-.12,0,0,.97,.6,.97)],[cyl(1.05,1.05,1.5,12),INK,Mx(0,.3,0)]);
 stripedRoof(C,[[3.3,0],[2.4,.62],[1.4,1.1],[1.05,1.22]],12,[RK.purple,CREAM],.33);C.push([band(3.31,.08,12),GOLD,Mx(0,.37,0)]);
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2;CG.push([BULB,k%2?WARM:0xffd2f0,Mx(Math.cos(a)*4.42,.4,Math.sin(a)*4.42,0,.1)]);}
 lightRing(CG,3.36,.4,24,.06,WARM,Math.PI/24);part(C,car);glow(CG,car);
 const piv=[],SW={},swing=c=>{if(SW[c])return SW[c];const L=[];for(const s of [-1,1])L.push([cyl(.02,.02,3.3,4),RK.steel,Mx(s*.25,-1.65,0)],[sph(.05,6,4),GOLD,Mx(s*.25,0,0)]);
  rkChair(L,Mx(0,-3.6,0,Math.PI,.92),c);L.push([cbox(.42,.04,.14,.02),RK.dsteel,Mx(0,-3.96,-.32)],bm([.22,-3.66,-.05],[.2,-3.94,-.3],.015,RK.dsteel,4),bm([-.22,-3.66,-.05],[-.2,-3.94,-.3],.015,RK.dsteel,4));return SW[c]=vc(L);};
 for(let k=0;k<12;k++){const arm=new THREE.Group();arm.rotation.y=k/12*6.283;car.add(arm);const p=new THREE.Mesh(swing(PAL[k%8]),VCM);p.castShadow=p.receiveShadow=true;p.position.x=3.4;arm.add(p);seat(p,0,-3.6,0,Math.PI,.92);piv.push(p);}
 let w=0;g.userData.anim=(dt,on,o)=>{w=smooth(w,on?1.6:0,dt*.4);car.rotation.y+=w*dt;const tilt=Math.min(1,Math.atan(w*w*5/9.81));for(const p of piv)p.rotation.z=tilt;const t=on&&o?o.runT:99;car.position.y=smooth(car.position.y,t>3&&t<o?.def.dur-5?30:4.3,dt*.25);};return g;}
// rotor: a spinning drum with padded walls; a viewing gallery runs round the top
function mkRotor(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,3,{col:0xe6e0d2});
 for(let k=0;k<8;k++){const a=k/8*Math.PI*2+Math.PI/8;B.push([cbox(.3,5.3,.3,.04),INK,Mx(Math.cos(a)*5.3,top+2.65,Math.sin(a)*5.3)]);}
 B.push([lathe([[4.78,0],[5.62,0],[5.62,.16],[4.78,.16],[4.78,0]],32),RK.stone2,Mx(0,4.4,0)],[band(5.63,.07,32),GOLD,Mx(0,4.5,0)]);
 rkRailRing(B,5.52,4.56,.85,30,RK.white);rkRailRing(B,4.86,4.56,.85,26,RK.white);
 stripedRoof(B,[[5.82,0],[4.7,.85]],16,[RK.blue,CREAM],5.6);B.push([band(5.83,.1,16),GOLD,Mx(0,5.62,0)]);lightRing(BG,5.86,5.55,32,.07);
 rkBooth(B,BG,-5.0,5.0,-Math.PI/4,RK.blue,.9);part(B,g);glow(BG,g);
 const drum=new THREE.Group();drum.position.y=.4;g.add(drum);const D=[],DG=[],DW=[];
 D.push([cyl(4.45,4.45,.3,28),RK.dsteel,Mx(0,.15,0)],[cyl(4.3,4.3,.04,28),0x3b3550,Mx(0,.31,0)],[cyl(1.3,1.3,.05,20),RK.yellow,Mx(0,.33,0)],[cyl(.9,.9,.06,20),RK.red,Mx(0,.34,0)]);
 panelRing(D,4.57,1.95,28,3.2,[RK.blue,CREAM],.1);
 D.push([new THREE.TorusGeometry(4.62,.12,6,40),GOLD,Mx(0,3.6,0,0,1,1,1,Math.PI/2)],[new THREE.TorusGeometry(4.62,.12,6,40),GOLD,Mx(0,.36,0,0,1,1,1,Math.PI/2)]);
 for(let k=0;k<14;k++){const a=k/14*Math.PI*2;D.push([cbox(.62,2.4,.1,.04),0xd8433c,Mx(Math.cos(a)*4.38,1.8,Math.sin(a)*4.38,outRY(a))]);}
 DW.push([band(4.47,3.2,28),0x4a3f6b,Mx(0,1.95,0)]);lightRing(DG,4.66,3.7,28,.07);
 part(D,drum);part(DW,drum,0,0,0,VCMD);glow(DG,drum);
 for(let k=0;k<14;k++){const a=k/14*6.283;seat(drum,Math.cos(a)*4.0,1.2,Math.sin(a)*4.0,out(a)+Math.PI,.95);}
 let w=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?3:0,dt*.5);drum.rotation.y+=w*dt;};return g;}
// ring of fire: a little train loops inside a giant lit ring
function mkRingFire(){const g=new THREE.Group(),R=6,C=7.4,B=[],BG=[],top=rkBase(B,4,{col:0xeadfcf});
 B.push([new THREE.TorusGeometry(R,.2,8,72),RK.yellow,Mx(0,C,.55)],[new THREE.TorusGeometry(R,.2,8,72),RK.yellow,Mx(0,C,-.55)],[new THREE.TorusGeometry(R+.45,.1,5,72),RK.red,Mx(0,C,0)]);
 for(let k=0;k<36;k++){const a=k/36*6.283;B.push([box(.12,.12,1.2),INK,Mx(Math.sin(a)*R,C-Math.cos(a)*R,0)],bm([Math.sin(a)*(R+.05),C-Math.cos(a)*(R+.05),.55],[Math.sin(a)*(R+.42),C-Math.cos(a)*(R+.42),0],.035,RK.red,4),bm([Math.sin(a)*(R+.05),C-Math.cos(a)*(R+.05),-.55],[Math.sin(a)*(R+.42),C-Math.cos(a)*(R+.42),0],.035,RK.red,4));}
 for(let k=0;k<48;k++){const a=(k+.5)/48*6.283;for(const z of [.78,-.78])BG.push([BULB,k%2?WARM:0xffb347,Mx(Math.sin(a)*R,C-Math.cos(a)*R,z,0,.075)]);}
 for(const s of [-1,1]){for(const z of [-1,1])rkTruss(B,[s*6.5,top,z*2.9],[s*R*.75,C-R*.6,z*.6],.6,RK.red,0,.06);for(const z of [-1,1])rkTruss(B,[s*4.4,top,z*1.3],[s*5.86,C+.8,z*.62],.5,RK.red,0,.05);}
 B.push([cbox(5.2,1.6,2.2,.06),RK.stone2,Mx(0,top+.8,1.85)],[box(5.2,.04,.14),RK.yellow,Mx(0,top+1.62,.82)]);steps(B,2,top,5.3,0,1.5,6,.268,.4,RK.stone2);
 railLine(B,[-2.55,top+1.6,2.9],[1.2,top+1.6,2.9],.9,RK.white);railLine(B,[-2.55,top+1.6,.9],[-2.55,top+1.6,2.9],.9,RK.white);railLine(B,[2.55,top+1.6,.9],[2.55,top+1.6,2.9],.9,RK.white);
 rkBooth(B,BG,-6.4,6.0,-.4,RK.red);lampPost(B,BG,6.6,0,6.6,2.8);part(B,g);glow(BG,g);
 const CG={},cgeo=c=>{if(CG[c])return CG[c];const L=[[cbox(.95,.4,.86,.05),INK,Mx(0,0,0)],[cbox(1.0,.46,1.0,.06),c,Mx(0,.38,0)],[box(1.02,.05,1.02),GOLD,Mx(0,.62,0)],[cbox(.16,.36,1.0,.04),rkDk(c,.7),Mx(-.5,.42,0)]];
  for(const x of [-.3,.3])for(const z of [-.52,.52])L.push([cyl(.13,.13,.08,8),RK.rubber,Mx(x,-.45,z,0,1,1,1,Math.PI/2)]);
  for(const z of [-.51,.51])for(let i=0;i<3;i++)L.push([new THREE.ConeGeometry(.1,.34,3),i%2?RK.yellow:RK.orange,Mx(-.25+i*.22,.36,z,0,1,1,.2)]);
  for(const z of [.2,-.25])L.push([cbox(.46,.1,.4,.03),0x2b2b38,Mx(-.02,.5,z)],[cbox(.12,.82,.42,.04),c,Mx(.36,.9,z)],[cbox(.14,.16,.3,.03),RK.rubber,Mx(.36,1.36,z)],[cbox(.1,.48,.1,.03),RK.rubber,Mx(.18,.92,z+.13,0,1,1,1,0,-.35)],[cbox(.1,.48,.1,.03),RK.rubber,Mx(.18,.92,z-.13,0,1,1,1,0,-.35)],[cbox(.14,.1,.36,.03),RK.rubber,Mx(-.08,.72,z)]);
  return CG[c]=vc(L);};
 const cars=[];for(let k=0;k<6;k++){const c=new THREE.Mesh(cgeo(k%2?RK.orange:RK.red),VCM);c.castShadow=c.receiveShadow=true;g.add(c);seat(c,0,.55,.2,-Math.PI/2,.86);seat(c,0,.55,-.25,-Math.PI/2,.86);cars.push(c);}
 let th=0,A=0,ph=0,loop=false;g.userData.anim=(dt,on)=>{if(on){A+=dt*.33;ph+=dt*1.15;if(!loop&&A>3.1&&Math.abs(th)>3.0)loop=true;th=loop?th+dt*2.6*Math.sign(Math.cos(ph)||1):A*Math.sin(ph);}else{loop=false;A=Math.max(0,A-dt*.6);th=smooth(th%6.283,0,dt*.8);}
  cars.forEach((c,i)=>{const a=th+(i-2.5)*.19,r=R-.85;c.position.set(Math.sin(a)*r,C-Math.cos(a)*r,0);c.rotation.z=a;});};
 g.userData.anim(0,false);return g;}
// breakdance: a tilting turntable carries four spinning crosses of cars round a mirror-ball tower
function mkBreakdance(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,3,{col:0xe4dcf2});B.push([cyl(1.0,1.2,.3,14),RK.dsteel,Mx(0,top+.1,0)]);
 rkBooth(B,BG,-4.85,4.85,-Math.PI/4,RK.purple);lampPost(B,BG,4.95,0,4.95,2.6);lampPost(B,BG,4.95,0,-4.95,2.6);lampPost(B,BG,-4.95,0,-4.95,2.6);part(B,g);glow(BG,g);
 const pl=new THREE.Group();pl.position.y=.5;g.add(pl);const P=[],PG=[];
 P.push([cyl(5,5,.3,32),INK,Mx(0,0,0)],[band(5.02,.12,32),GOLD,Mx(0,.06,0)],[cyl(1.45,1.45,.03,20),GOLD,Mx(0,.17,0)]);
 for(let k=0;k<16;k++)P.push([new THREE.CylinderGeometry(4.85,4.85,.02,2,1,false,k/16*Math.PI*2,Math.PI/8),k%2?RK.purple:RK.teal,Mx(0,.16,0)]);
 P.push([lathe([[1.1,.15],[1.1,.45],[.7,.6],[.45,2.5],[.62,2.7],[.62,2.82],[0,2.82]],12),RK.yellow,Mx()],[new THREE.IcosahedronGeometry(.78,1),0xd8dde6,Mx(0,3.62,0)]);
 for(let k=0;k<8;k++){const a=k/8*Math.PI*2;P.push([new THREE.ConeGeometry(.09,.55,4),GOLD,Mx(Math.cos(a)*1.05,3.62,Math.sin(a)*1.05,-a,1,1,1,0,-Math.PI/2)]);}
 const r=seeded(4);for(let k=0;k<14;k++){const u=r()*2-1,v=r()*Math.PI*2,s=Math.sqrt(1-u*u);PG.push([BULB,PAL[k%8],Mx(Math.cos(v)*s*.8,3.62+u*.8,Math.sin(v)*s*.8,0,.07)]);}
 lightRing(PG,5.06,.1,40,.07);part(P,pl);glow(PG,pl);const subs=[],CG={};
 const car=c=>CG[c]||(CG[c]=vc([[cbox(.92,.4,.8,.06),c,Mx(0,.22,0)],[box(.94,.05,.82),GOLD,Mx(0,.42,0)],[cbox(.8,.1,.38,.03),INK,Mx(0,.4,-.04)],[cbox(.92,.6,.12,.04),c,Mx(0,.68,-.35)],[cbox(.84,.1,.13,.03),CREAM,Mx(0,.98,-.35)],
  [cbox(.1,.3,.66,.03),rkDk(c,.75),Mx(.45,.52,0)],[cbox(.1,.3,.66,.03),rkDk(c,.75),Mx(-.45,.52,0)],[cyl(.025,.025,.86,6),GOLD,Mx(0,.66,.3,0,1,1,1,0,Math.PI/2)],[cbox(.14,.14,.5,.03),RK.dsteel,Mx(0,.18,-.62)]]));
 for(let k=0;k<4;k++){const a=k/4*6.283,sb=new THREE.Group();sb.position.set(Math.cos(a)*3,.2,Math.sin(a)*3);pl.add(sb);
  part([[cyl(.25,.3,.5,10),RK.dsteel,Mx(0,.25,0)],[lathe([[.6,.5],[.45,.7],[0,.8]],10),PAL[k*2%8],Mx()],[band(.61,.06,10),GOLD,Mx(0,.5,0)]],sb);
  for(let c=0;c<4;c++){const b=c/4*6.283,m=new THREE.Mesh(car(PAL[(k*2+c)%8]),VCM);m.castShadow=m.receiveShadow=true;m.position.set(Math.cos(b)*1.2,0,Math.sin(b)*1.2);m.rotation.y=-b+Math.PI/2;sb.add(m);seat(m,.2,.45,0,0,.86);seat(m,-.2,.45,0,0,.86);}subs.push(sb);}
 let w=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?.9:0,dt*.6);pl.rotation.y+=w*dt;pl.rotation.x=.08*Math.sin(pl.rotation.y);for(const s of subs)s.rotation.y-=w*2.8*dt;};return g;}
// go-karts: an asphalt circuit with kerbs, tyre walls, a start gantry, pit garage and a small grandstand
function mkGoKarts(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,5,{square:true,col:0x6aa84f,h:.2});
 const tex=mkGoKarts.tex||(mkGoKarts.tex=canvasTex(256,64,(x,w,h)=>{x.fillStyle='#4a4a52';x.fillRect(0,0,w,h);const r=seeded(11);for(let k=0;k<500;k++){x.fillStyle=`rgba(${r()<.5?255:0},${r()<.5?255:0},${r()<.5?255:0},.05)`;x.fillRect(r()*w,r()*h,2,2);}x.fillStyle='#f2f2f2';for(let i=0;i<4;i++)x.fillRect(i*64+8,h/2-2,36,4);x.fillStyle='#e8e8e8';x.fillRect(0,2,w,3);x.fillRect(0,h-5,w,3);},[1,1]));
 const cv=curveOf([[-7,.25,7.2],[0,.25,8],[7,.25,7.2],[8.2,.25,1],[7.2,.25,-6],[3,.25,-7.5],[0,.25,-3.5],[-4,.25,-7.6],[-7.6,.25,-5],[-8.2,.25,1]]);
 const tr=new THREE.Mesh(stripGeo(cv,180,1.7,0),new THREE.MeshStandardMaterial({map:tex,roughness:.9}));tr.receiveShadow=true;g.add(tr);
 const n=120,P=new THREE.Vector3(),Tg=new THREE.Vector3();for(let k=0;k<n;k++){cv.getPointAt(k/n,P);cv.getTangentAt(k/n,Tg);const sx=Tg.z,sz=-Tg.x,ry=Math.atan2(Tg.x,Tg.z),l=cv.getLength()/n+.02;
  for(const s of [-1,1])B.push([box(.32,.07,l),k%2?0xf2f2f2:RK.red,Mx(clamp(P.x+sx*1.86*s,-9.7,9.7),.26,clamp(P.z+sz*1.86*s,-9.7,9.7),ry)]);}
 for(let k=0;k<40;k++){cv.getPointAt(k/40,P);cv.getTangentAt(k/40,Tg);const sx=Tg.z,sz=-Tg.x;for(const s of [-1,1]){const x=clamp(P.x+sx*2.3*s,-9.55,9.55),z=clamp(P.z+sz*2.3*s,-9.55,9.55);B.push([cyl(.3,.3,.22,8),RK.rubber,Mx(x,top+.11,z)],[cyl(.3,.3,.22,8),k%2?RK.red:0xf2f2f2,Mx(x,top+.33,z)]);}}
 for(let i=0;i<8;i++)for(let j=0;j<2;j++)B.push([box(.42,.02,.42),(i+j)%2?0x111111:0xffffff,Mx(-.21+j*.42,.27,8-1.47+i*.42,0)]);
 for(const z of [6.05,9.55])B.push([cbox(.3,3.4,.3,.04),INK,Mx(0,top+1.7,z)]);
 B.push([cbox(.4,.5,3.9,.04),INK,Mx(0,top+3.45,7.8)]);
 for(const sx of [-1,1])for(let i=0;i<9;i++)for(let j=0;j<2;j++)B.push([box(.04,.2,.4),(i+j)%2?0x111111:0xffffff,Mx(sx*.22,top+3.35+j*.2,7.8-1.6+i*.4)]);for(let i=0;i<5;i++)BG.push([BULB,0xff3b30,Mx(.27,top+3.88,7.8-.8+i*.4,0,.09)],[BULB,0xff3b30,Mx(-.27,top+3.88,7.8-.8+i*.4,0,.09)]);
 B.push([cbox(4.2,2.4,2.4,.06),CREAM,Mx(0,top+1.2,2.2)],[cbox(4.6,.25,2.8,.05),RK.red,Mx(0,top+2.52,2.2)],[box(4.62,.08,2.82),GOLD,Mx(0,top+2.38,2.2)]);
 for(const x of [-1,1])B.push([box(1.5,1.7,.06),0x9aa0aa,Mx(x,top+.85,3.42)],...[0,1,2,3,4].map(i=>[box(1.5,.04,.07),0x7a808a,Mx(x,top+.25+i*.33,3.44)]));
 B.push([cbox(2.4,.6,.1,.03),INK,Mx(0,top+3.0,2.2)]);for(let i=0;i<6;i++)B.push([box(.38,.28,.11),i%2?0x111111:0xffffff,Mx(-.95+i*.38,top+3.0,2.21)]);
 for(const x of [1.85,-1.85])flagPole(B,x,top+2.6,3.2,1.6,x>0?RK.red:RK.blue);
 for(let i=0;i<3;i++)B.push([cbox(3.0,.4+i*.45,.6,.04),RK.stone2,Mx(-3.9,top+(.4+i*.45)/2,2.0+(2-i)*.6-.6)],[box(2.9,.08,.3),RK.blue,Mx(-3.9,top+.44+i*.45,2.0+(2-i)*.6-.6)]);
 B.push([box(.08,2.2,.08),INK,Mx(-5.35,top+1.1,.8)],[box(.08,2.2,.08),INK,Mx(-2.45,top+1.1,.8)],[cbox(3.1,.08,1.9,.03),RK.blue,Mx(-3.9,top+2.25,1.6)]);
 rkBooth(B,BG,-8.8,-8.8,Math.PI*.25,RK.red);lampPost(B,BG,-9.0,0,9.0,2.8);lampPost(B,BG,9.0,0,9.0,2.8);
 part(B,g);glow(BG,g);
 const KG={},kart=c=>{if(KG[c])return KG[c];const L=[[cbox(.95,.08,1.55,.03),RK.dsteel,Mx(0,.14,0)],[cbox(.16,.18,.8,.04),c,Mx(.4,.24,0)],[cbox(.16,.18,.8,.04),c,Mx(-.4,.24,0)],[cbox(.72,.16,.42,.05),c,Mx(0,.25,.72,0,1,1,1,.18)],[box(.4,.24,.03),0xffffff,Mx(0,.4,.93)],
  [cbox(.42,.1,.42,.03),INK,Mx(0,.27,-.18)],[cbox(.42,.42,.08,.03),INK,Mx(0,.48,-.41,0,1,1,1,-.25)],bm([0,.26,.45],[0,.5,.16],.025,INK,5),[new THREE.TorusGeometry(.13,.025,4,12),INK,Mx(0,.52,.14,0,1,1,1,-1.0)],
  [cbox(.32,.26,.26,.04),RK.dsteel,Mx(.28,.32,-.6)],[cyl(.04,.05,.28,6),RK.steel,Mx(.4,.36,-.78,0,1,1,1,Math.PI/2)],[box(1.12,.08,.08),RK.rubber,Mx(0,.2,-.84)]];
  for(const s of [-1,1])L.push([cyl(.2,.2,.22,10),RK.rubber,Mx(s*.56,.2,-.52,0,1,1,1,0,Math.PI/2)],[cyl(.09,.09,.24,8),GOLD,Mx(s*.56,.2,-.52,0,1,1,1,0,Math.PI/2)],[cyl(.17,.17,.16,10),RK.rubber,Mx(s*.53,.17,.55,0,1,1,1,0,Math.PI/2)],[cyl(.08,.08,.18,8),GOLD,Mx(s*.53,.17,.55,0,1,1,1,0,Math.PI/2)]);
  return KG[c]=vc(L);};
 const vehs=[];for(let k=0;k<6;k++){const m=new THREE.Mesh(kart(PAL[k]),VCM);m.castShadow=m.receiveShadow=true;g.add(m);seat(m,0,.38,-.15,0,.86);vehs.push({m,u:k/6,f:rnd(.82,1.15)});}
 const run=follow(cv,vehs,7);g.userData.anim=(dt,on)=>run(dt,on);return g;}
// flying saucer: a lit disc of outward-facing seats spins on a tilting hydraulic post
function mkUFO(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,3,{col:0xdfe9f0,rail:true});
 rkRings(B,top+.02,[5.0,4.6,3.9,3.6],[0x6b7bd6,0xdfe9f0,0x6b7bd6,0xdfe9f0],36);
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2;B.push([box(.16,.02,.9),RK.yellow,Mx(Math.cos(a)*4.25,top+.06,Math.sin(a)*4.25,Math.PI/2-a)]);}
 B.push([lathe([[1.2,top],[1.15,top+.35],[.85,top+.5],[.6,1.15],[.55,1.3]],12),RK.dsteel,Mx()],[band(1.21,.07,12),GOLD,Mx(0,top+.28,0)]);
 rkBooth(B,BG,-4.8,4.8,-Math.PI/4,0x6b7bd6);lampPost(B,BG,4.95,0,4.95,2.6);lampPost(B,BG,4.95,0,-4.95,2.6);lampPost(B,BG,-4.95,0,-4.95,2.6);part(B,g);glow(BG,g);
 const pv=new THREE.Group();pv.position.y=1.3;g.add(pv);
 part([[sph(.6,10,8),RK.dsteel,Mx(0,0,0)],[lathe([[.46,0],[.4,2.5],[.58,2.7],[.58,2.95],[0,2.95]],10),RK.steel,Mx()],[cyl(.48,.48,.1,10),GOLD,Mx(0,.9,0)],[cyl(.45,.45,.1,10),GOLD,Mx(0,1.9,0)]],pv);
 const disc=new THREE.Group();disc.position.y=3.2;pv.add(disc);const D=[],DG=[];
 D.push([lathe([[.55,-.75],[1.8,-.62],[3.0,-.35],[3.65,-.08],[3.72,.08],[3.5,.2],[3.3,.26],[0,.26]],24),0xc9ccd6,Mx()],[band(3.73,.13,24),RK.purple,Mx(0,0,0)],[cyl(3.3,3.3,.04,24),0x3a4a7a,Mx(0,.27,0)]);
 D.push([lathe([[1.58,.26],[1.52,.7],[1.22,1.2],[.66,1.55],[0,1.66]],14),0x7fe3ff,Mx()],[band(1.6,.1,14),GOLD,Mx(0,.3,0)],[cyl(.035,.035,.7,6),INK,Mx(0,2.0,0)]);
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2;rkChair(D,Mx(Math.cos(a)*2.6,.3,Math.sin(a)*2.6,out(a),.92),k%2?RK.teal:RK.purple);}
 lightRing(DG,3.75,.0,15,.075,0x7fffe0);lightRing(DG,3.75,.0,15,.075,0xc4ff7a,Math.PI/15);lightRing(DG,1.75,-.64,12,.08,0x7fffe0);DG.push([sph(.13,8,6),0xb0ff9a,Mx(0,2.4,0)]);
 part(D,disc);glow(DG,disc);for(let k=0;k<12;k++){const a=k/12*6.283;seat(disc,Math.cos(a)*2.6,.3,Math.sin(a)*2.6,out(a),.92);}
 let w=0,t=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?2.3:0,dt*.5);t+=dt;disc.rotation.y+=w*dt;pv.rotation.x=smooth(pv.rotation.x,on?.5*Math.sin(t*.45):0,dt);disc.position.y=smooth(disc.position.y,on?4.2:3.2,dt*.5);};return g;}
/* ================= 7 water rides ================= */
// log flume: hollowed logs climb a timber flume past a sawmill and plunge into a rocky pool
function mkLogFlume(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,5,{square:true,col:0x9fcf7a,h:.2});
 B.push([lathe([[2.8,0],[2.8,.3],[2.55,.34],[2.55,.08]],24),0x9a948a,Mx(-7.1,top-.04,3.2)],[cyl(2.56,2.56,.06,24),0x2a6f9a,Mx(-7.1,top+.02,3.2)]);mesh(cyl(2.5,2.5,.06,24),WATERMAT,-7.1,top+.18,3.2,g,false);
 for(const [x,z,s,c] of [[-9.1,2.2,.6,0x8d8a86],[-9.1,4.3,.5,0x9a968e],[-4.8,1.6,.5,0x8d8a86],[-4.7,4.6,.6,0x9a968e],[-8.3,5.5,.45,0x7f7c78],[-8.9,.6,.5,0x9a968e]])rkRock(B,x,top+s*.35,z,s,c,x*z);
 const cv=curveOf([[6,.5,5],[7.6,.5,0],[7,1.4,-4.5],[5,4.2,-7],[0,7,-7.6],[-4,7,-7],[-6.6,6.2,-4.2],[-7.3,3.6,-1],[-7.2,.9,2.4],[-5.8,.5,5.6],[-2,.5,7.3],[2,.5,7.3]]);g.add(trough(cv,180,.8,.85,0x8b5a2b,{supCol:0x7a5a3a}));
 rkCanopy(B,BG,cv,rkNearU(cv,0,7.3),4.6,1.05,0x3f7d3a,-1,1.1);
 // sawmill shed, saw blade and a log pile
 B.push([cbox(3.0,2.0,2.2,.05),0xa0703f,Mx(3.2,top+1.0,-2.6)],[cbox(.9,1.5,.08,.02),0x5a3a1a,Mx(3.2,top+.75,-1.48)],[box(.6,.4,.06),RK.lglass,Mx(2.2,top+1.3,-1.47)],[box(.6,.4,.06),RK.lglass,Mx(4.2,top+1.3,-1.47)]);
 for(const s of [-1,1])B.push([cbox(3.4,.09,1.45,.03),0x3f7d3a,Mx(3.2,top+2.35,-2.6+s*.62,0,1,1,1,s*.55)]);B.push([cyl(.06,.06,3.4,6),GOLD,Mx(3.2,top+2.72,-2.6,0,1,1,1,0,Math.PI/2)],[cyl(.75,.75,.05,18),RK.steel,Mx(5.0,top+.95,-2.6,0,1,1,1,0,Math.PI/2)],[cyl(.12,.12,.12,8),INK,Mx(5.0,top+.95,-2.6,0,1,1,1,0,Math.PI/2)]);
 for(const [i,j] of [[0,0],[1,0],[2,0],[.5,1],[1.5,1],[1,2]])B.push([cyl(.28,.28,2.2,9),0x8b5a2b,Mx(-3.4+i*.58,top+.28+j*.5,-3.4,0,1,1,1,Math.PI/2)],[cyl(.24,.24,2.22,9),0xd9a066,Mx(-3.4+i*.58,top+.28+j*.5,-3.4,0,1,1,1,Math.PI/2,0)]);
 rkBooth(B,BG,8.6,8.6,-Math.PI*.75,0x3f7d3a);lampPost(B,BG,-9.2,0,9.2,2.6);
 part(B,g);glow(BG,g);treeMesh(g,'pine',1.2,2.6,.7);treeMesh(g,'oak',-2,1.5,.6);treeMesh(g,'pine',-1.0,-1.2,.5);
 const LOG=vc([[cyl(.55,.55,2.3,10),0x8b5a2b,Mx(0,.45,0,0,1,1,1,Math.PI/2)],[cyl(.5,.5,.04,10),0xd9a066,Mx(0,.45,-1.16,0,1,1,1,Math.PI/2)],[new THREE.ConeGeometry(.52,.6,10),0x8b5a2b,Mx(0,.45,1.44,0,1,1,1,Math.PI/2)],
  [band(.56,.08,10),0x6b4226,Mx(0,.45,.62,0,1,1,1,Math.PI/2)],[band(.56,.08,10),0x6b4226,Mx(0,.45,-.62,0,1,1,1,Math.PI/2)],[cbox(.78,.1,1.75,.04),0x3e2612,Mx(0,.95,0)],
  [cbox(.7,.32,.08,.02),0x5a3a1a,Mx(0,1.0,.2)],[cbox(.7,.32,.08,.02),0x5a3a1a,Mx(0,1.0,-.65)],[cyl(.05,.05,.3,6),0x6b4226,Mx(.32,1.0,1.05,0,1,1,1,.3)]]);
 const vehs=[];for(let k=0;k<4;k++){const m=new THREE.Mesh(LOG,VCM);m.castShadow=m.receiveShadow=true;g.add(m);seat(m,0,.75,.45,0,.85);seat(m,0,.75,-.4,0,.85);vehs.push({m,u:k/4});}
 const run=follow(cv,vehs,2.6,{grav:2.4,pitch:true}),sp=mkSplash(g);
 g.userData.anim=(dt,on)=>{run(dt,on);sp.upd(dt);for(const v of vehs){const p=v.m.position;if(p.y<1.4&&v.m.rotation.x>.3&&!v.sp){v.sp=1;sp.fire(p.x,p.y+.3,p.z,1.1);}if(p.y>3)v.sp=0;}};return g;}
// river rapids: round rafts bob down a rocky stone channel with foam and a boarding station
function mkRapids(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,5,{square:true,col:0x8fc46a,h:.2});
 const cv=curveOf([[6,.35,6],[8,.35,0],[6,.35,-6],[0,.35,-4],[-6,.35,-7.4],[-8,.35,-1],[-5,.35,4],[-1,.35,2.4],[2,.35,7.4]]);g.add(trough(cv,200,1.5,.8,0x9a8a70,{sup:false}));
 const r=seeded(31),P=new THREE.Vector3(),Tg=new THREE.Vector3();
 for(let k=0;k<34;k++){cv.getPointAt(k/34,P);cv.getTangentAt(k/34,Tg);const sx=Tg.z,sz=-Tg.x,sg=k%2?1:-1,d=2.1+r()*.5,x=clamp(P.x+sx*d*sg,-9.1,9.1),z=clamp(P.z+sz*d*sg,-9.1,9.1),s=.35+r()*.4;
  rkRock(B,x,top+s*.3,z,s,k%3?0x8a8a90:0x6f6f78,r()*6);if(k%3===0)B.push([new THREE.DodecahedronGeometry(s*.6,0),0x5f8f45,Mx(x,top+s*.62,z,r()*6,1,.4,1)]);}
 for(let k=0;k<30;k++){cv.getPointAt(r(),P);B.push([new THREE.IcosahedronGeometry(.16+r()*.22,0),0xf4fbff,Mx(P.x+(r()-.5)*2,P.y+.35,P.z+(r()-.5)*2,r()*6,1,.22,1)]);}
 rkCanopy(B,BG,cv,rkNearU(cv,2.2,-4.7),4.0,1.75,RK.orange,1,1.0);
 rkBooth(B,BG,8.7,-8.7,-Math.PI/4,RK.orange);lampPost(B,BG,-9.2,0,9.2,2.6);lampPost(B,BG,9.2,0,9.2,2.6);
 part(B,g);glow(BG,g);treeMesh(g,'oak',0,1,.7);treeMesh(g,'pine',3.5,-1.5,.6);treeMesh(g,'pine',-3,-3,.5);
 const RG={},raft=c=>{if(RG[c])return RG[c];const L=[[new THREE.TorusGeometry(.95,.32,8,18),c,Mx(0,.25,0,0,1,1,1,Math.PI/2)],[new THREE.TorusGeometry(1.26,.05,4,18),rkDk(c,.6),Mx(0,.25,0,0,1,1,1,Math.PI/2)],
  [cyl(.68,.68,.18,14),0x2a2140,Mx(0,.15,0)],[cyl(.22,.28,.55,10),RK.dsteel,Mx(0,.4,0)],[new THREE.TorusGeometry(.26,.03,4,10),GOLD,Mx(0,.7,0,0,1,1,1,Math.PI/2)]];
  for(let q=0;q<4;q++){const a=q/4*Math.PI*2+Math.PI/4;L.push([cbox(.34,.42,.1,.03),CREAM,Mx(Math.cos(a)*.32,.55,Math.sin(a)*.32,outRY(a))]);}return RG[c]=vc(L);};
 const vehs=[];for(let k=0;k<5;k++){const m=new THREE.Group(),sub=new THREE.Mesh(raft(PAL[k]),VCM);sub.castShadow=sub.receiveShadow=true;m.add(sub);for(let q=0;q<4;q++){const a=q/4*6.283;seat(sub,Math.cos(a)*.6,.35,Math.sin(a)*.6,out(a),.82);}g.add(m);vehs.push({m,u:k/5,sub,subSp:1.2,f:rnd(.9,1.1)});}
 const run=follow(cv,vehs,2.8);g.userData.anim=(dt,on)=>run(dt,on);return g;}
// bumper boats: inflatable motor boats in a tiled pool with a boarding dock and lifebuoys
function mkBumperBoats(){const g=new THREE.Group(),W=14.6,B=[],BG=[];B.push([box(W+1.0,.12,W+1.0),RK.kick,Mx(0,.06,0)]);
 for(const [x,z,ry] of [[0,W/2,0],[0,-W/2,0],[W/2,0,Math.PI/2],[-W/2,0,Math.PI/2]])B.push([cbox(W+.84,.84,.46,.05),RK.stone,Mx(x,.42,z,ry)],[box(W+.88,.06,.5),GOLD,Mx(x,.8,z,ry)],[box(W-.2,.36,.04),0x7fd0f0,Mx(x*(1-.52/W),.5,z*(1-.52/W),ry)]);
 B.push([box(W-.3,.1,W-.3),0x3a9ad0,Mx(0,.25,0)]);mesh(box(W-.4,.06,W-.4),WATERMAT,0,.62,0,g,false);
 B.push([cbox(5,.18,1.0,.04),RK.wood,Mx(2,.9,W/2+.12)]);for(const x of [-.4,4.4])B.push([cyl(.08,.08,1.1,6),RK.wood,Mx(x,1.0,W/2+.55)],[sph(.1,6,4),GOLD,Mx(x,1.6,W/2+.55)]);
 for(const [x,z] of [[-7.3,-7.3],[7.3,-7.3],[-7.3,7.3],[7.3,7.3]]){lampPost(B,BG,x,.84,z,2.4);}
 for(const [x,z] of [[-7.3,0],[7.3,0],[0,-7.3]]){B.push([cyl(.06,.06,1.3,6),INK,Mx(x,1.45,z)],[new THREE.TorusGeometry(.26,.08,5,12,Math.PI),RK.red,Mx(x,1.6,z,x?Math.PI/2:0)],[new THREE.TorusGeometry(.26,.08,5,12,Math.PI),0xffffff,Mx(x,1.6,z,x?Math.PI/2:0,1,1,1,0,Math.PI)]);}
 part(B,g);glow(BG,g);
 const BGEO={},boat=(c,c2)=>BGEO[c]||(BGEO[c]=vc([[new THREE.TorusGeometry(.85,.3,8,18),c,Mx(0,.25,0,0,1,1,1,Math.PI/2)],[new THREE.TorusGeometry(1.14,.05,4,18),rkDk(c,.6),Mx(0,.25,0,0,1,1,1,Math.PI/2)],[cyl(.62,.55,.3,14),0xffffff,Mx(0,.18,0)],
  [cbox(.5,.12,.4,.03),INK,Mx(0,.3,0)],[cbox(.5,.45,.1,.03),c2,Mx(0,.55,-.24)],bm([0,.3,.55],[0,.56,.38],.03,INK,5),[new THREE.TorusGeometry(.13,.025,4,12),INK,Mx(0,.58,.36,0,1,1,1,-1.0)],
  [cbox(.5,.35,.35,.05),INK,Mx(0,.45,-.75)],[cyl(.05,.06,.2,6),RK.steel,Mx(.15,.68,-.8)],[cyl(.02,.02,.9,4),RK.steel,Mx(-.18,.95,-.78)],[new THREE.ConeGeometry(.12,.34,3),c2,Mx(-.08,1.25,-.78,0,1,1,.2,0,-Math.PI/2)]]));
 const boats=[];for(let k=0;k<7;k++){const m=new THREE.Mesh(boat(PAL[k],PAL[(k+3)%8]),VCM);m.castShadow=m.receiveShadow=true;g.add(m);seat(m,0,.35,.05,0,.88);const st={m,x:((k%4)-1.5)*3,z:k<4?-2.5:2.5,h:Math.random()*6,v:0};m.position.set(st.x,.55,st.z);boats.push(st);}
 let t=0;g.userData.anim=(dt,on)=>{t+=dt;for(const c of boats){c.v=smooth(c.v,on?2.4:0,dt*1.2);if(on)c.h+=(Math.random()-.5)*dt*3;c.x+=Math.sin(c.h)*c.v*dt;c.z+=Math.cos(c.h)*c.v*dt;if(Math.abs(c.x)>5.9){c.x=Math.sign(c.x)*5.9;c.h=-c.h;}if(Math.abs(c.z)>5.9){c.z=Math.sign(c.z)*5.9;c.h=Math.PI-c.h;}}
  for(let a=0;a<boats.length;a++)for(let b=a+1;b<boats.length;b++){const A=boats[a],B=boats[b],dx=B.x-A.x,dz=B.z-A.z,d=Math.hypot(dx,dz);if(d<2.3&&d>0){const p=(2.3-d)/2;A.x-=dx/d*p;A.z-=dz/d*p;B.x+=dx/d*p;B.z+=dz/d*p;if(on){A.h+=2;B.h-=2;}}}
  boats.forEach((c,i)=>{c.m.position.set(c.x,.55+Math.sin(t*2+i)*.05,c.z);c.m.rotation.y=c.h;});};return g;}
// swan boats: graceful swans glide round a lily pond with a palm island and a little dock
function mkSwanBoats(){const g=new THREE.Group(),B=[],BG=[];
 B.push([cyl(7.82,7.88,.12,40),RK.kick,Mx(0,.06,0)],[lathe([[7.6,.1],[7.6,.36],[7.7,.4],[7.7,.5],[7.28,.5],[7.28,.22]],40),0xa59c8c,Mx()],[band(7.71,.05,40),GOLD,Mx(0,.45,0)],[cyl(7.3,7.3,.06,40),0x2a6f9a,Mx(0,.22,0)]);
 mesh(cyl(7.3,7.3,.06,36),WATERMAT,0,.42,0,g,false);
 B.push([lathe([[1.9,0],[1.75,.3],[1.25,.55],[0,.66]],12),0x6aa84f,Mx(0,.3,0)],[lathe([[2.05,0],[1.9,.12],[0,.12]],12),0xd9c9a0,Mx(0,.28,0)]);
 for(let k=0;k<8;k++){const a=k/8*Math.PI*2+.2;rkRock(B,Math.cos(a)*1.85,.5,Math.sin(a)*1.85,.28+(k%3)*.06,k%2?0x8d8a86:0x9a968e,a);}
 for(let k=0;k<10;k++){const a=k/10*Math.PI*2;B.push([new THREE.IcosahedronGeometry(.13,0),PAL[(k*3)%8],Mx(Math.cos(a)*1.1,.92,Math.sin(a)*1.1)],[sph(.12,5,4),0x3f8f3a,Mx(Math.cos(a)*1.1,.8,Math.sin(a)*1.1)]);}
 const r=seeded(17);for(let k=0;k<16;k++){const a=r()*Math.PI*2,rr=k%2?6.6+r()*.35:2.6+r()*.4,x=Math.cos(a)*rr,z=Math.sin(a)*rr;B.push([cyl(.32,.32,.03,8),0x4f9a3a,Mx(x,.46,z,r()*6)]);if(k%3===0)B.push([sph(.09,6,4),0xff9ac8,Mx(x,.52,z)]);}
 B.push([cbox(2.0,.16,1.7,.04),RK.wood,Mx(2,.58,6.75)]);for(const [x,z] of [[1.1,6.0],[2.9,6.0]])B.push([cyl(.08,.08,1.0,6),RK.wood,Mx(x,.5,z)]);
 for(const [x,z] of [[7.2,7.2],[-7.2,7.2],[7.2,-7.2],[-7.2,-7.2]])lampPost(B,BG,x,0,z,2.6);
 rkBooth(B,BG,-6.3,6.3,-Math.PI/4,RK.pink,.85);part(B,g);glow(BG,g);treeMesh(g,'palm',0,0,.55);
 const SW=[[sph(.75,12,9),0xffffff,Mx(0,.38,-.15,0,1,.6,1.45)],[sph(.5,8,6),0xf4f0e6,Mx(.6,.6,-.3,0,.32,.55,1,0,-.3)],[sph(.5,8,6),0xf4f0e6,Mx(-.6,.6,-.3,0,.32,.55,1,0,.3)],[new THREE.ConeGeometry(.26,.55,6),0xffffff,Mx(0,.78,-1.25,0,1,1,1,-.95)]];
 const NK=[[0,.55,.8],[0,.95,1.0],[0,1.32,.9],[0,1.58,.98]];for(let i=1;i<NK.length;i++)SW.push(bm(NK[i-1],NK[i],.14-i*.012,0xffffff,8),[sph(.14-i*.012,8,6),0xffffff,Mx(...NK[i])]);
 SW.push([sph(.21,10,8),0xffffff,Mx(0,1.68,1.06,0,1,.95,1.2)],[new THREE.ConeGeometry(.08,.32,6),0xff8a1f,Mx(0,1.63,1.34,0,1,1,1,Math.PI/2+.25)],[sph(.05,6,4),INK,Mx(0,1.67,1.24)],[sph(.035,6,4),INK,Mx(.14,1.74,1.15)],[sph(.035,6,4),INK,Mx(-.14,1.74,1.15)],
  [cbox(.9,.12,.5,.04),RK.red,Mx(0,.5,-.3)],[cbox(.9,.5,.1,.04),RK.red,Mx(0,.74,-.6)],[box(.92,.05,.12),GOLD,Mx(0,1.0,-.6)]);
 const SWG=vc(SW),cv=ellipseCurve(5.1,4.5,.45,40),vehs=[];for(let k=0;k<5;k++){const m=new THREE.Mesh(SWG,VCM);m.castShadow=m.receiveShadow=true;g.add(m);seat(m,.2,.55,-.3,0,.82);seat(m,-.2,.55,-.3,0,.82);vehs.push({m,u:k/5});}
 const run=follow(cv,vehs,1.1);g.userData.anim=(dt,on)=>run(dt,true);return g;}
// raft slide: a braced tower with a spiral stair and a roofed top deck feeds two helix slides into a tiled pool
function mkRaftSlide(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,4,{square:true,col:0xe3dccb,h:.25});
 rkPool(B,g,0,4.2,9,6,.72);B.push([cbox(.6,.06,.5,.02),RK.steel,Mx(-3.8,.74,7.0)]);
 for(const x of [-1.2,1.2])for(const z of [-4.8,-2.4])B.push([cbox(.3,10.4,.3,.04),RK.yellow,Mx(x,5.2,z)]);
 for(const z of [-4.8,-2.4])for(let y=0;y<10.4;y+=2.6)B.push(bm([-1.2,y+.1,z],[1.2,y+2.5,z],.05,RK.dsteel,4),bm([1.2,y+.1,z],[-1.2,y+2.5,z],.05,RK.dsteel,4));
 for(const x of [-1.2,1.2])for(const y of [0,2.6])B.push(bm([x,y+.1,-4.8],[x,y+2.5,-2.4],.05,RK.dsteel,4),bm([x,y+.1,-2.4],[x,y+2.5,-4.8],.05,RK.dsteel,4));
 for(const y of [2.6,5.2])B.push([box(2.7,.14,.14),RK.yellow,Mx(0,y,-2.4)],[box(2.7,.14,.14),RK.yellow,Mx(0,y,-4.8)],[box(.14,.14,2.7),RK.yellow,Mx(1.2,y,-3.6)],[box(.14,.14,2.7),RK.yellow,Mx(-1.2,y,-3.6)]);
 B.push([cyl(.08,.08,10.4,6),RK.dsteel,Mx(0,5.3,-3.6)]);for(let k=0;k<40;k++){const a=k*.55;B.push([box(.42,.06,.2),0x8a8f99,Mx(Math.cos(a)*.24,top+.15+k*.252,-3.6+Math.sin(a)*.24,-a)]);}
 B.push([cbox(3.2,.3,3.2,.05),RK.red,Mx(0,10.4,-3.6)],[box(3.24,.06,3.24),GOLD,Mx(0,10.27,-3.6)]);
 railLine(B,[-1.55,10.55,-2.05],[1.55,10.55,-2.05],.9,RK.white);railLine(B,[-1.55,10.55,-5.15],[1.55,10.55,-5.15],.9,RK.white);
 for(const s of [-1,1]){railLine(B,[s*1.55,10.55,-5.15],[s*1.55,10.55,-4.25],.9,RK.white);railLine(B,[s*1.55,10.55,-2.95],[s*1.55,10.55,-2.05],.9,RK.white);
  B.push([cbox(2.2,.18,1.2,.04),RK.red,Mx(s*2.65,10.36,-3.6)]);railLine(B,[s*1.6,10.45,-4.2],[s*3.7,10.45,-4.2],.9,RK.white,1.05);railLine(B,[s*1.6,10.45,-3.0],[s*3.7,10.45,-3.0],.9,RK.white,1.05);}
 for(const sx of [-1,1])for(const sz of [-1,1])B.push([cyl(.06,.06,2.1,6),RK.white,Mx(sx*1.45,11.6,-3.6+sz*1.45)]);
 rkMove(B,Mx(0,0,-3.6),T=>stripedRoof(T,[[2.4,0],[0,1.4]],8,[RK.red,CREAM],12.6,Math.PI/8));B.push([band(2.41,.08,8),GOLD,Mx(0,12.62,-3.6)]);flagPole(B,0,14.0,-3.6,1.0,RK.yellow);rkMove(BG,Mx(0,0,-3.6),T=>lightRing(T,2.45,12.58,16,.06));
 for(const [x,c] of [[-6.2,RK.blue],[6.2,RK.green]]){B.push([cyl(.04,.04,2.2,6),RK.white,Mx(x,top+1.1,6.6)],[cbox(.6,.08,1.3,.03),c,Mx(x+.9,top+.35,6.6,0,1,1,1,-.25)]);rkMove(B,Mx(x,0,6.6),T=>stripedRoof(T,[[1.2,0],[.1,.5]],8,[c,CREAM],top+2.0));}
 rkBooth(B,BG,-6.4,1.2,Math.PI/2,RK.red,.9,top);part(B,g);glow(BG,g);
 const mkHelix=(s)=>{const p=[];for(let k=0;k<=22;k++){const a=k*.55*s,r=3.1;p.push([s*1.6+Math.cos(a)*r*s,10.3-k*.42,-3.6+Math.sin(a)*r]);}p.push([s*2.2,.9,2.6],[s*1.6,.75,5.5]);return curveOf(p,false);};
 const RFG={},rgeo=c=>RFG[c]||(RFG[c]=vc([[new THREE.TorusGeometry(.6,.22,8,16),c,Mx(0,.2,0,0,1,1,1,Math.PI/2)],[cyl(.42,.42,.08,12),INK,Mx(0,.1,0)],[new THREE.TorusGeometry(.1,.025,4,8),INK,Mx(.62,.42,0)],[new THREE.TorusGeometry(.1,.025,4,8),INK,Mx(-.62,.42,0)]]));
 const sp=mkSplash(g),runs=[],rafts=[];for(const s of [-1,1]){const cv=mkHelix(s);g.add(trough(cv,160,.75,.6,s<0?RK.green:RK.pink,{closed:false,supCol:RK.yellow}));const vehs=[];for(let k=0;k<2;k++){const m=new THREE.Mesh(rgeo(s<0?RK.yellow:RK.blue),VCM);m.castShadow=m.receiveShadow=true;g.add(m);seat(m,0,.25,0,0,.82);vehs.push({m,u:k*.5});rafts.push(m);}runs.push(follow(cv,vehs,4.5,{grav:1.2,pitch:true,open:true}));}
 g.userData.anim=(dt,on)=>{runs.forEach(r=>r(dt,on));sp.upd(dt);for(const m of rafts){if(m.position.z>5&&!m.userData.sp){m.userData.sp=1;sp.fire(m.position.x,.9,m.position.z,.8);}if(m.position.y>5)m.userData.sp=0;}};return g;}
// splash boat: a big boat hauled up a lift and dropped into a pool; a little lighthouse watches the splash
function mkSplashBoat(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,4,{square:true,col:0x9fcf7a,h:.2});rkPool(B,g,0,4.6,11.6,4.8,.56);
 const cv=curveOf([[-5,.5,4.8],[0,.5,6],[5,.5,4.8],[6.2,.5,0],[5,3,-5],[3,8,-6.6],[0,10.8,-6.6],[-3,10.8,-6],[-4.2,9,-4],[-4.8,5,-1],[-5,1.3,2.2]]);g.add(trough(cv,170,1.0,1.0,RK.blue,{supCol:0xd9d2c2}));
 rkCanopy(B,BG,cv,rkNearU(cv,0,6),4.0,1.25,RK.red,-1,1,false);
 for(const [x,z,s] of [[-6.6,1.6,.6],[-3.4,.9,.5],[-6.9,-1.2,.45],[-2.9,-1.6,.4]])rkRock(B,x,top+s*.35,z,s,0x8d8a86,x);
 const LX=6.7,LZ=-6.7;B.push([cyl(1.0,1.1,.4,12),RK.stone,Mx(LX,top+.2,LZ)]);for(let i=0;i<5;i++)B.push([cyl(.72-i*.06,.78-i*.06,1.0,12),i%2?RK.red:0xffffff,Mx(LX,top+.9+i,LZ)]);
 B.push([cyl(.75,.75,.1,12),INK,Mx(LX,top+5.45,LZ)],[cyl(.42,.42,.7,10),RK.lglass,Mx(LX,top+5.85,LZ)],[new THREE.ConeGeometry(.55,.6,10),RK.red,Mx(LX,top+6.5,LZ)]);rkMove(B,Mx(LX,0,LZ),T=>rkRailRing(T,.72,top+5.5,.4,10,INK));BG.push([sph(.22,8,6),0xfff3b0,Mx(LX,top+5.85,LZ)]);
 rkBooth(B,BG,-6.6,7.0,0,RK.blue,.85,top);lampPost(B,BG,6.9,0,7.1,2.6);part(B,g);glow(BG,g);
 const HL=[[cbox(1.9,.8,3.4,.12),RK.yellow,Mx(0,.5,0)],[cbox(1.7,.65,1.2,.1),RK.yellow,Mx(0,.6,1.9,0,1,.7,1,-.3)],[box(1.96,.1,3.46),RK.red,Mx(0,.92,0)],[box(1.94,.12,3.2),0xffffff,Mx(0,.42,0)],[cbox(1.9,.5,.3,.05),RK.red,Mx(0,.78,-1.75)],[sph(.14,8,6),GOLD,Mx(0,1.02,2.5)]];
 for(let k=0;k<4;k++){const z=1.1-k*.75;HL.push([cbox(1.5,.12,.4,.03),INK,Mx(0,.6,z)],[cbox(1.5,.4,.08,.02),0x3a2f55,Mx(0,.8,z-.24)]);}flagPole(HL,0,.98,-1.75,.9,RK.red);
 const vehs=[{m:part(HL,g),u:0}];const m=vehs[0].m;for(let k=0;k<4;k++)for(const x of [-.38,.38])seat(m,x,.65,1.1-k*.75,0,.88);
 const run=follow(cv,vehs,2.6,{grav:2.6,pitch:true}),sp=mkSplash(g);g.userData.anim=(dt,on)=>{run(dt,on);sp.upd(dt);const p=m.position;if(p.y<1.6&&m.rotation.x>.3&&!m.userData.sp){m.userData.sp=1;sp.fire(p.x,p.y+.4,p.z+1,1.6);}if(p.y>4)m.userData.sp=0;};return g;}
// splash pad: a soft play floor with fountain jets, a play tower that tips a giant bucket, benches and umbrellas
function mkSplashPad(){const g=new THREE.Group(),B=[],BG=[],top=rkBase(B,3,{square:true,col:0xbfe3ff,h:.22});
 for(const [x,z,c] of [[-3,-3,RK.yellow],[3,-2.5,RK.pink],[0,2.5,RK.green],[-3.5,3,RK.purple],[3.5,3.5,RK.red]])B.push([cyl(1.4,1.4,.04,20),c,Mx(x,top+.02,z)],[cyl(1.0,1.0,.045,20),0xffffff,Mx(x,top+.025,z)],[cyl(.6,.6,.05,20),c,Mx(x,top+.03,z)]);
 for(const [x,z] of [[-.9,-4.6],[.9,-4.6],[-.9,-3.2],[.9,-3.2]])B.push([cbox(.26,4.0,.26,.04),RK.red,Mx(x,top+2,z)]);
 B.push([cbox(2.4,.3,2.0,.05),RK.yellow,Mx(0,4.1,-3.9)],[box(2.44,.06,2.04),GOLD,Mx(0,3.96,-3.9)]);railLine(B,[-1.15,4.25,-4.85],[1.15,4.25,-4.85],.8,RK.white,.8);railLine(B,[-1.15,4.25,-2.95],[-1.15,4.25,-4.85],.8,RK.white,.8);railLine(B,[1.15,4.25,-2.95],[1.15,4.25,-4.85],.8,RK.white,.8);
 for(const z of [-4.85,-2.95])B.push([cbox(.16,1.3,.16,.03),RK.blue,Mx(0,4.85,z)],[cyl(.07,.07,.2,8),INK,Mx(0,4.9,z,0,1,1,1,Math.PI/2)]);
 for(let k=0;k<7;k++)B.push([cyl(.03,.03,.7,5),RK.steel,Mx(0,top+.4+k*.55,-2.95,0,1,1,1,0,Math.PI/2)]);for(const x of [-.35,.35])B.push([box(.06,3.9,.06),RK.steel,Mx(x,top+1.95,-2.95)]);
 B.push([cbox(5.1,.08,.9,.03),RK.blue,Mx(-2.85,2.25,-3.9,0,1,1,1,0,.87)],[cbox(5.1,.25,.06,.02),RK.teal,Mx(-2.85,2.37,-4.35,0,1,1,1,0,.87)],[cbox(5.1,.25,.06,.02),RK.teal,Mx(-2.85,2.37,-3.45,0,1,1,1,0,.87)]);
 for(const [x,z,ry] of [[-5.2,0,Math.PI/2],[5.2,0,-Math.PI/2]])rkAt(B,Mx(x,top,z,ry))(cbox(1.8,.1,.5,.03),RK.wood,Mx(0,.5,0));
 for(const [x,z,ry] of [[-5.2,0,Math.PI/2],[5.2,0,-Math.PI/2]]){const A=rkAt(B,Mx(x,top,z,ry));A(cbox(1.8,.4,.08,.03),RK.wood,Mx(0,.8,-.22));A(box(.1,.5,.45),INK,Mx(.8,.25,0));A(box(.1,.5,.45),INK,Mx(-.8,.25,0));}
 for(const [x,z,c] of [[-4.75,-4.75,RK.pink],[4.75,4.75,RK.teal]]){B.push([cyl(.04,.04,2.3,6),RK.white,Mx(x,top+1.15,z)]);rkMove(B,Mx(x,0,z),T=>stripedRoof(T,[[1.0,0],[.08,.45]],8,[c,CREAM],top+2.1));}
 rkBooth(B,BG,4.9,-4.9,-Math.PI*.75,RK.blue,.85,top);part(B,g);glow(BG,g);
 const bucket=part([[cyl(.8,.55,1,12),RK.blue,Mx(0,0,0)],[new THREE.TorusGeometry(.8,.06,4,14),RK.yellow,Mx(0,.5,0,0,1,1,1,Math.PI/2)],[band(.7,.1,12),0xffffff,Mx(0,0,0)],[cyl(.06,.06,2.0,6),RK.dsteel,Mx(0,0,0,0,1,1,1,Math.PI/2)]],g,0,4.9,-3.9);
 const jets=[],jm=new THREE.MeshStandardMaterial({color:0xcfefff,transparent:true,opacity:.55,roughness:.1}),JR=[];
 for(let k=0;k<9;k++){const x=((k%3)-1)*2.6,z=(((k/3)|0)-1)*2.6+1,j=new THREE.Mesh(cyl(.09,.14,1,6,true),jm);j.position.set(x,.5,z);g.add(j);jets.push(j);JR.push([new THREE.TorusGeometry(.2,.05,4,10),RK.steel,Mx(x,top+.03,z,0,1,1,1,Math.PI/2)]);}
 part(JR,g);const sp=mkSplash(g);g.userData.spots=[[-2.4,-.6],[2.2,.4],[0,1.6],[-1.2,3.2],[1.6,3.4],[-3.6,1.6],[3.4,-1.6],[0,-1.8],[-2.8,-2.6],[2.8,2.8]];
 let t=0,tip=0;g.userData.anim=(dt,on)=>{t+=dt;jets.forEach((j,i)=>{const h=1+Math.max(0,Math.sin(t*1.6+i*.8))*2.2;j.scale.y=h;j.position.y=.24+h/2;});tip+=dt;const ang=tip<6?tip/6*.5:Math.min(2.2,.5+(tip-6)*4);bucket.rotation.z=ang;if(tip>6.6){sp.fire(0,4.2,-3.9,1.2);tip=0;}sp.upd(dt);};return g;}
const RIDES_MORE={
 kidplanes:{n:_t('מטוסים מסתובבים','Spinning Planes'),s:2,cost:1300,price:3,cap:6,dur:18,ex:2.3,in:.9,na:.7,up:30,mk:mkKidPlanes,d:_t('לילדים','For kids'),cat:'kids'},
 helis:{n:_t('מסוקים קטנים','Mini Helicopters'),s:2,cost:1300,price:3,cap:6,dur:18,ex:2.4,in:1.0,na:.8,up:30,mk:mkHelis,d:_t('לילדים','For kids'),cat:'kids'},
 minitrain:{n:_t('רכבת קטנה','Mini Train'),s:4,cost:2100,price:3,cap:7,dur:26,ex:2.8,in:.5,na:.2,up:45,mk:mkMiniTrain,d:_t('סיבוב בפארק','A ride around the park'),cat:'kids'},
 castle:{n:_t('טירה מתנפחת','Bouncy Castle'),s:2,cost:900,price:2,cap:6,dur:20,ex:2.4,in:1.1,na:.6,up:20,mk:mkCastle,d:_t('קפיצות!','Bounce!'),cat:'kids'},
 playground:{n:_t('גן משחקים','Playground'),s:3,cost:1100,price:2,cap:8,dur:28,ex:2.2,in:.6,na:.3,up:20,mk:mkPlayground,d:_t('מגלשה ונדנדות','Slide and swings'),cat:'kids'},
 balloonride:{n:_t('כדור פורח','Hot Air Balloon'),s:2,cost:3000,price:5,cap:4,dur:30,ex:3.9,in:1.3,na:.6,up:60,mk:mkBalloon,d:_t('נוף מגובה 24 מ׳','A view from 24 m up'),cat:'family'},
 carpet:{n:_t('השטיח המעופף','Flying Carpet'),s:3,cost:2600,price:5,cap:12,dur:22,ex:4.6,in:4.3,na:3.4,up:60,mk:mkCarpet,d:_t('סחרחורת באוויר','Whirling in midair'),cat:'family'},
 minigolf:{n:_t('מיני גולף','Mini Golf'),s:3,cost:1500,price:4,cap:10,dur:34,ex:2.9,in:.2,na:0,up:30,mk:mkMiniGolf,d:_t('תחרות משפחתית','A family contest'),cat:'family',view:true},
 maze:{n:_t('מבוך המראות','Mirror Maze'),s:3,cost:1800,price:4,cap:16,dur:30,ex:3.2,in:.8,na:.2,up:40,mk:mkMaze,d:_t('אל תלכו לאיבוד',"Don't get lost"),cat:'family'},
 circus:{n:_t('אוהל הקרקס','Circus Tent'),s:4,cost:3400,price:6,cap:40,dur:40,ex:4.2,in:.4,na:0,up:80,mk:mkCircus,d:_t('מופע מרהיב','A dazzling show'),cat:'family'},
 obstower:{n:_t('מגדל התצפית','Observation Tower'),s:2,cost:3800,price:5,cap:12,dur:26,ex:4.0,in:1.2,na:.5,up:80,mk:mkObsTower,d:_t('הנוף הכי גבוה','The highest view'),cat:'family'},
 octopus:{n:_t('התמנון','The Octopus'),s:3,cost:2600,price:5,cap:12,dur:22,ex:4.7,in:4.3,na:4.0,up:65,mk:mkOctopus,d:_t('זרועות מסתחררות','Whirling arms'),cat:'family'},
 scrambler:{n:_t('המערבל','The Scrambler'),s:3,cost:2500,price:5,cap:24,dur:22,ex:4.4,in:4.1,na:4.3,up:65,mk:mkScrambler,d:_t('כמעט מתנגשים','Near misses!'),cat:'family'},
 breakdance:{n:_t('ברייקדאנס','Breakdance'),s:3,cost:2700,price:5,cap:32,dur:24,ex:4.6,in:4.3,na:4.7,up:70,mk:mkBreakdance,d:_t('סיבובים בתוך סיבובים','Spins within spins'),cat:'family'},
 gokarts:{n:_t('מסלול קארטינג','Go-Kart Track'),s:5,cost:3600,price:6,cap:6,dur:30,ex:5.0,in:3.1,na:1.0,up:80,mk:mkGoKarts,d:_t('מירוץ אמיתי','A real race'),cat:'family'},
 enterprise:{n:_t('גלגל המערבולת','Whirlwind Wheel'),s:4,cost:4200,price:7,cap:12,dur:26,ex:5.7,in:6.2,na:5.5,up:100,mk:mkEnterprise,d:_t('מסתובב ונעמד','Spins, then tilts up'),cat:'thrill'},
 pendulum:{n:_t('המטוטלת הענקית','Giant Pendulum'),s:4,cost:5800,price:9,cap:16,dur:28,ex:6.9,in:7.6,na:5.8,up:130,mk:mkPendulum,d:_t('120 מעלות של פחד','120 degrees of fear'),cat:'thrill'},
 topspin:{n:_t('סופת הסחרור','Spin Storm'),s:3,cost:5200,price:8,cap:8,dur:24,ex:6.5,in:7.8,na:6.4,up:120,mk:mkTopSpin,d:_t('הפוך ושוב הפוך','Flip after flip'),cat:'thrill'},
 slingshot:{n:_t('הקלע','The Slingshot'),s:2,cost:6000,price:10,cap:2,dur:20,ex:7.2,in:8.6,na:5.0,up:140,mk:mkSlingshot,d:_t('שיגור לשמיים','Launched into the sky'),cat:'thrill'},
 starflyer:{n:_t('מגדל העפיפונים','Kite Tower'),s:3,cost:5400,price:8,cap:12,dur:28,ex:6.2,in:5.4,na:3.4,up:120,mk:mkStarFlyer,d:_t('מתנדנדים בגובה 30 מ׳','Swinging 30 m up'),cat:'thrill'},
 rotor:{n:_t('הרוטור','The Rotor'),s:3,cost:3400,price:6,cap:14,dur:22,ex:4.9,in:5.8,na:6.2,up:80,mk:mkRotor,d:_t('נדבקים לקיר','Stuck to the wall'),cat:'thrill'},
 ringfire:{n:_t('טבעת האש','Ring of Fire'),s:4,cost:5600,price:8,cap:12,dur:26,ex:6.1,in:7.4,na:6.0,up:120,mk:mkRingFire,d:_t('לופים בטבעת','Loops around a ring'),cat:'thrill'},
 ufo:{n:_t('הצלחת המעופפת','Flying Saucer'),s:3,cost:3600,price:6,cap:12,dur:22,ex:5.2,in:5.6,na:5.4,up:90,mk:mkUFO,d:_t('מסתחררת ונוטה','Spins and tilts'),cat:'thrill'},
 logflume:{n:_t('נהר העצים','Log Flume'),s:5,cost:6400,price:8,cap:8,dur:40,ex:5.5,in:3.6,na:2.0,up:120,mk:mkLogFlume,d:_t('צלילה למים','A dive into the water'),cat:'water'},
 rapids:{n:_t('האשדות','River Rapids'),s:5,cost:5800,price:7,cap:20,dur:40,ex:5.6,in:3.4,na:2.6,up:110,mk:mkRapids,d:_t('רפסודות בזרם','Rafts in the current'),cat:'water'},
 bumperboats:{n:_t('סירות מתנגשות','Bumper Boats'),s:4,cost:2600,price:5,cap:7,dur:26,ex:3.9,in:2.2,na:1.2,up:60,mk:mkBumperBoats,d:_t('מתיזים ומתנגשים','Splash and bump'),cat:'water'},
 swanboats:{n:_t('סירות ברבור','Swan Boats'),s:4,cost:2200,price:4,cap:10,dur:34,ex:3.1,in:.5,na:.3,up:45,mk:mkSwanBoats,d:_t('שיט רגוע','A calm cruise'),cat:'water'},
 raftslide:{n:_t('מגלשת הרפסודות','Raft Slide'),s:4,cost:4600,price:7,cap:4,dur:22,ex:5.3,in:4.8,na:2.6,up:100,mk:mkRaftSlide,d:_t('ספירלה לבריכה','Spiral into the pool'),cat:'water'},
 splashboat:{n:_t('סירת הצלילה','Splash Boat'),s:4,cost:5200,price:8,cap:8,dur:34,ex:5.9,in:4.6,na:2.4,up:110,mk:mkSplashBoat,d:_t('נחיתה ענקית','A giant splashdown'),cat:'water'},
 splashpad:{n:_t('מתחם השפריצים','Splash Pad'),s:3,cost:1400,price:3,cap:10,dur:26,ex:2.7,in:.3,na:.1,up:35,mk:mkSplashPad,d:_t('מזרקות ודלי ענק','Fountains and a giant bucket'),cat:'water',view:true},
};
