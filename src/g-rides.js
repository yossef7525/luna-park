
/* ================= riders shown on rides ================= */
let SEATS=[];
const RPAL={sh:[0xe8433f,0x3a86ff,0x25a866,0xffc23d,0x8f5cf7,0xff6fa8,0xff8a1f,0x14b8a6,0xffffff,0x64748b,0x2a2140,0x9ad0ff],sk:[0xf3d0b4,0xebbd98,0xdba57e,0xbf8459,0x96633f],hr:[0x1d1612,0x2e2016,0x4a3020,0x6b4a2a,0xa8844e,0x8d8d8d],pa:[0x27324d,0x222226,0x4a4f5a,0x56432f,0x34466e,0x5e2b36]};
const RIDERG=(()=>{const r=seeded(99),a=[],pk=arr=>arr[(r()*arr.length)|0];for(let k=0;k<16;k++){const sh=pk(RPAL.sh),sk=pk(RPAL.sk),hr=pk(RPAL.hr),pa=pk(RPAL.pa),s=k%5===4?.78:1;
 a.push(vc([[new THREE.CapsuleGeometry(.15,.22,3,8),sh,Mx(0,.36*s,-.02,0,1.15*s,s,.8*s)],[cyl(.045,.05,.08,6),sk,Mx(0,.62*s,0)],[sph(.105*s,10,8),sk,Mx(0,.74*s,.01,0,.92,1.1,1)],[new THREE.SphereGeometry(.113*s,10,6,0,Math.PI*2,0,Math.PI*.52),hr,Mx(0,.755*s,-.01)],
  [cyl(.065,.06,.4*s,6),pa,Mx(.085,.05,.17*s,0,1,1,1,Math.PI/2)],[cyl(.065,.06,.4*s,6),pa,Mx(-.085,.05,.17*s,0,1,1,1,Math.PI/2)],[cyl(.055,.05,.4*s,6),pa,Mx(.085,-.16*s,.37*s)],[cyl(.055,.05,.4*s,6),pa,Mx(-.085,-.16*s,.37*s)],
  [cyl(.04,.035,.42*s,6),sh,Mx(.2*s,.42*s,.12,0,1,1,1,1.15)],[cyl(.04,.035,.42*s,6),sh,Mx(-.2*s,.42*s,.12,0,1,1,1,1.15)],[sph(.042,6,4),sk,Mx(.2*s,.33*s,.3*s)],[sph(.042,6,4),sk,Mx(-.2*s,.33*s,.3*s)]]));}return a;})();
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
function pad(g,s,col=0xe8dcc5,round=true){const r=s*2-.35;part([round?[cyl(r,r+.12,.32,32),col,Mx(0,.16,0)]:[box(r*2,.3,r*2),col,Mx(0,.15,0)]],g);}
function bulbs(L,r,y,n,c=0xfff2b0){for(let k=0;k<n;k++){const a=k/n*Math.PI*2;L.push([sph(.11,6,4),c,Mx(Math.cos(a)*r,y,Math.sin(a)*r)]);}}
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
function trough(curve,n,w,h,col,opts={}){const g=new THREE.Group(),closed=opts.closed!==false,P=new THREE.Vector3(),Tg=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),sd=new THREE.Vector3(),C=new THREE.Color(col),pos=[],cols=[],idx=[];
 const prof=[[-w-.22,h],[-w,h],[-w,0],[w,0],[w,h],[w+.22,h],[w+.22,-.18],[-w-.22,-.18]],np=prof.length,L=[];
 for(let i=0;i<=n;i++){const u=Math.min(i/n,closed?.99999:1);curve.getPointAt(u,P);curve.getTangentAt(u,Tg);sd.crossVectors(Tg,up).normalize();
  for(const [s,y] of prof){pos.push(P.x+sd.x*s,P.y+y,P.z+sd.z*s);const d=y<=0&&Math.abs(s)<=w?.75:1;cols.push(C.r*d,C.g*d,C.b*d);}
  if(i<n)for(let k=0;k<np;k++){const a=i*np+k,b=i*np+(k+1)%np;idx.push(a,b,a+np,b,b+np,a+np);}
  if(opts.sup!==false&&i%7===0&&P.y>1.2)L.push([box(.28,P.y-.2,.28),opts.supCol||0x8a7a66,Mx(P.x,(P.y-.2)/2,P.z)]);}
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

/* ================= 23 more rides ================= */
function mkArmRide(kind){const g=new THREE.Group();pad(g,2,0xbfe3ff);part([[cyl(.32,.42,3.4,10),0xffc23d,Mx(0,1.9,0)],[new THREE.ConeGeometry(.75,1,10),0xe8433f,Mx(0,4.1,0)],[sph(.25),0xffc23d,Mx(0,4.75,0)]],g);
 const hub=new THREE.Group();hub.position.y=1.5;g.add(hub);const pv=[];
 for(let k=0;k<6;k++){const arm=new THREE.Group();arm.rotation.y=k/6*Math.PI*2;hub.add(arm);const p=new THREE.Group();arm.add(p);part([[box(2.5,.09,.09),0x9a9aa6,Mx(1.25,0,0)]],p);
  const c=PAL[k],c2=PAL[(k+3)%8],L=kind==='plane'?[[cyl(.24,.16,1.4,8),c,Mx(0,0,0,0,1,1,1,Math.PI/2)],[box(1.7,.06,.36),c2,Mx(0,.04,-.1)],[box(.6,.05,.24),c2,Mx(0,.22,.58)],[box(.05,.32,.24),c2,Mx(0,.22,.62)],[cyl(.09,.09,.05,6),0x333333,Mx(0,0,-.72,0,1,1,1,Math.PI/2)],[box(.36,.16,.4),0x2a2140,Mx(0,.2,0)]]
   :[[sph(.44,10,8),c,Mx(0,0,0,0,1,.85,1.25)],[cyl(.07,.04,1.3,6),c,Mx(0,.05,.95,0,1,1,1,Math.PI/2)],[box(.05,.35,.22),c2,Mx(0,.15,1.55)],[sph(.28,8,6),0xbfe8ff,Mx(0,.14,-.32)],[cyl(.03,.03,.3,4),0x333333,Mx(0,.5,0)],[box(.9,.04,.08),0x333333,Mx(0,-.46,0)]];
  const v=part(L,p,2.5,-.15,0);seat(v,0,kind==='plane'?.12:.0,.08,Math.PI,.72);let rot=null;if(kind==='heli')rot=part([[box(2.2,.03,.12),0x2a2140,Mx(0,0,0)],[box(.12,.03,2.2),0x2a2140,Mx(0,0,0)]],v,0,.66,0);pv.push({p,rot,k});}
 let w=0,t=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?1:0,dt*.7);t+=dt;hub.rotation.y+=w*dt;for(const a of pv){a.p.rotation.z=smooth(a.p.rotation.z,on?.32+.22*Math.sin(t*.9+a.k*1.1):0,dt*2);if(a.rot)a.rot.rotation.y+=dt*14*w;}};return g;}
const mkKidPlanes=()=>mkArmRide('plane'),mkHelis=()=>mkArmRide('heli');
function mkMiniTrain(){const g=new THREE.Group(),a=6.2,b=4.4;pad(g,4,0x93c46e,false);const cv=ellipseCurve(a,b,.42,48),L=[];
 for(const off of [-.42,.42])L.push([new THREE.TubeGeometry(ellipseCurve(a+off,b+off,.45,48),140,.05,4,true),0x8a8a96]);
 for(let k=0;k<70;k++){const u=k/70,p=cv.getPointAt(u),t=cv.getTangentAt(u);L.push([box(1.15,.08,.22),0x6b4528,Mx(p.x,.34,p.z,Math.atan2(t.x,t.z))]);}
 L.push([box(4,.45,1.3),0xd9d1c0,Mx(0,.22,b+1.25)],[box(.15,2.4,.15),INK,Mx(-1.8,1.4,b+1.7)],[box(.15,2.4,.15),INK,Mx(1.8,1.4,b+1.7)],[box(4.4,.2,1.7),0xe8433f,Mx(0,2.6,b+1.4)]);
 L.push([box(3.2,2.4,.45),0x8a7a6a,Mx(0,1.2,-b-1.2)],[box(3.2,2.4,.45),0x8a7a6a,Mx(0,1.2,-b+1.2)],[box(3.6,.5,3),0x7a6a5a,Mx(0,2.6,-b)],[new THREE.IcosahedronGeometry(1.1,0),0x4f9a3a,Mx(-.8,3.1,-b)],[new THREE.IcosahedronGeometry(.9,0),0x5fae45,Mx(.9,3,-b+.4)]);
 part(L,g);treeMesh(g,'oak',-2,0,.55);treeMesh(g,'pine',2.4,.5,.5);
 const vehs=[],eng=new THREE.Group(),wh=y=>[[cyl(.2,.2,.1,8),0x222222,Mx(.52,y,.5,0,1,1,1,0,Math.PI/2)],[cyl(.2,.2,.1,8),0x222222,Mx(-.52,y,.5,0,1,1,1,0,Math.PI/2)],[cyl(.2,.2,.1,8),0x222222,Mx(.52,y,-.5,0,1,1,1,0,Math.PI/2)],[cyl(.2,.2,.1,8),0x222222,Mx(-.52,y,-.5,0,1,1,1,0,Math.PI/2)]];
 part([[box(1.0,.45,1.8),0x2a2140,Mx(0,.62,0)],[cyl(.38,.38,1.2,10),0xe8433f,Mx(0,1.1,.3,0,1,1,1,Math.PI/2)],[box(.95,.95,.6),0xe8433f,Mx(0,1.3,-.55)],[box(1.1,.12,.75),0x2a2140,Mx(0,1.84,-.55)],[cyl(.12,.17,.55,8),0x2a2140,Mx(0,1.7,.75)],[cyl(.2,.2,.08,8),0xffc23d,Mx(0,1.1,.92,0,1,1,1,Math.PI/2)],...wh(.4)],eng);
 seat(eng,0,.92,-.55,0,.85);g.add(eng);vehs.push({m:eng,u:0});const len=cv.getLength();
 [0x3a86ff,0xffc23d,0x25a866].forEach((c,k)=>{const m=new THREE.Group();part([[box(1.0,.42,1.6),c,Mx(0,.62,0)],[box(1.06,.07,1.66),0xffffff,Mx(0,.85,0)],...wh(.4)],m);seat(m,0,.82,.35,0,.78);seat(m,0,.82,-.4,0,.78);g.add(m);vehs.push({m,u:-(k+1)*2/len});});
 const run=follow(cv,vehs,3.2);g.userData.anim=(dt,on)=>run(dt,on);return g;}
function mkCastle(){const g=new THREE.Group();pad(g,2,0x9fd4ff,false);const b=new THREE.Group();g.add(b);
 const L=[[box(5.6,.55,5.6),0x3a86ff,Mx(0,.6,0)],[box(5.6,2.4,.45),0xff6fa8,Mx(0,2.0,-2.6)],[box(.45,2.4,5.6),0xffc23d,Mx(-2.6,2.0,0)],[box(.45,2.4,5.6),0xffc23d,Mx(2.6,2.0,0)],[box(5.6,.9,.45),0xff6fa8,Mx(0,1.25,2.6)]];
 for(const [x,z,c] of [[-2.6,-2.6,0xe8433f],[2.6,-2.6,0x25a866],[-2.6,2.6,0x8f5cf7],[2.6,2.6,0xff8a1f]])L.push([cyl(.65,.7,3.6,12),c,Mx(x,2.1,z)],[new THREE.ConeGeometry(.8,1.3,12),0xffc23d,Mx(x,4.55,z)],[sph(.18),0xe8433f,Mx(x,5.3,z)]);
 for(let k=-2;k<=2;k++)L.push([box(.6,.5,.5),0xff6fa8,Mx(k*1.05,3.45,-2.6)]);part(L,b);
 const kids=[];for(let k=0;k<6;k++)kids.push(seat(b,((k%3)-1)*1.3,1.0,k<3?-.7:.8,Math.random()*6,.72));
 let t=0;g.userData.anim=(dt,on)=>{t+=dt;const k=on?1:.25;b.scale.y=1+Math.sin(t*6)*.03*k;b.scale.x=b.scale.z=1-Math.sin(t*6)*.012*k;kids.forEach((m,i)=>m.position.y=1.0+Math.abs(Math.sin(t*4+i*1.3))*.9);};return g;}
function mkPlayground(){const g=new THREE.Group();const L=[[box(11.6,.25,11.6),0xe9d49a,Mx(0,.12,0)]];
 for(const [x,z] of [[2.6,-3.6],[4,-3.6],[2.6,-2.2],[4,-2.2]])L.push([box(.14,2.6,.14),0xe8433f,Mx(x,1.4,z)]);
 L.push([box(1.6,.15,1.6),0xffc23d,Mx(3.3,2.45,-2.9)],[new THREE.ConeGeometry(1.25,1.1,4),0x3a86ff,Mx(3.3,3.6,-2.9,Math.PI/4)],[box(.9,.08,4.1),0x3a86ff,Mx(3.3,1.35,-.15,0,1,1,1,.55)],[box(.06,.3,4.1),0x2a6fd6,Mx(2.88,1.5,-.15,0,1,1,1,.55)],[box(.06,.3,4.1),0x2a6fd6,Mx(3.72,1.5,-.15,0,1,1,1,.55)]);
 for(let k=0;k<5;k++)L.push([box(.7,.06,.06),0x8a8a96,Mx(3.3,.4+k*.45,-3.75)]);
 L.push(bm([-4.6,.2,.6],[-4.1,3.1,1.5],.08,0x25a866),bm([-4.6,.2,2.4],[-4.1,3.1,1.5],.08,0x25a866),bm([-.6,.2,.6],[-1.1,3.1,1.5],.08,0x25a866),bm([-.6,.2,2.4],[-1.1,3.1,1.5],.08,0x25a866),bm([-4.1,3.1,1.5],[-1.1,3.1,1.5],.08,0x25a866));
 L.push([box(2.2,1.6,2),0xfff3dc,Mx(-3.2,1.0,-3.2)],[new THREE.ConeGeometry(1.7,1.2,4),0xe8433f,Mx(-3.2,2.4,-3.2,Math.PI/4)],[box(.8,.3,.5),0x8b5a2b,Mx(1.8,.35,3.4)]);
 part(L,g);
 const sw=[];for(const x of [-3.4,-1.8]){const p=new THREE.Group();p.position.set(x,3.1,1.5);g.add(p);part([[cyl(.02,.02,2.3,4),0x555566,Mx(-.25,-1.15,0)],[cyl(.02,.02,2.3,4),0x555566,Mx(.25,-1.15,0)],[box(.6,.06,.35),0xe8433f,Mx(0,-2.3,0)]],p);seat(p,0,-2.26,-.05,0,.68);sw.push(p);}
 const ss=new THREE.Group();ss.position.set(1.8,.55,3.4);g.add(ss);part([[box(3.6,.1,.32),0xffc23d,Mx(0,0,0)]],ss);seat(ss,1.55,.05,0,-Math.PI/2,.66);seat(ss,-1.55,.05,0,Math.PI/2,.66);
 const sp=new THREE.Group();sp.position.set(-.4,.3,-.6);g.add(sp);part([[cyl(1.3,1.3,.12,16),0x8f5cf7,Mx(0,0,0)],[cyl(.05,.05,.7,6),0x8a8a96,Mx(0,.35,0)]],sp);for(let k=0;k<3;k++){const a=k/3*6.283;seat(sp,Math.cos(a)*.85,.06,Math.sin(a)*.85,out(a)+Math.PI,.66);}
 let t=0;g.userData.anim=(dt,on)=>{t+=dt;const k=on?1:.12;sw.forEach((p,i)=>p.rotation.x=Math.sin(t*2.1+i*1.7)*.65*k);ss.rotation.z=Math.sin(t*1.5)*.28*k;sp.rotation.y+=dt*1.6*k;};return g;}
function mkBalloon(){const g=new THREE.Group();pad(g,2,0xd8d0c0);part([[box(1.4,.9,1.4),0x8a8a96,Mx(0,.6,0)],[cyl(.3,.3,1.5,10),0x555566,Mx(0,.9,0,0,1,1,1,0,Math.PI/2)]],g);
 const bal=new THREE.Group();g.add(bal);part([[box(1.7,1.1,1.7),0x8b5a2b,Mx(0,.55,0)],[box(1.85,.15,1.85),0x6b4528,Mx(0,1.12,0)],[cyl(.1,.14,.4,8),0x555566,Mx(0,2.45,0)],[new THREE.ConeGeometry(1.15,1.5,16),0xffc23d,Mx(0,2.95,0,0,1,1,1,Math.PI)],...[[.8,.8],[-.8,.8],[.8,-.8],[-.8,-.8]].map(([x,z])=>bm([x,1.15,z],[x*1.3,3.2,z*1.3],.025,0x333333,4))],bal);
 const env=mesh(new THREE.SphereGeometry(2.6,20,14),TM(stripeTex('#e8433f','#ffc23d',12)),0,5.7,0,bal);env.scale.y=1.22;
 for(const [x,z] of [[.4,.4],[-.4,.4],[.4,-.4],[-.4,-.4]])seat(bal,x,.85,z,out(Math.atan2(z,x)),.85);
 const rope=cable(g,0xd8d0b0);let h=0,t=0;g.userData.anim=(dt,on)=>{t+=dt;h=smooth(h,on?24:0,dt*.12);bal.position.y=h;bal.rotation.z=Math.sin(t*.6)*.04*Math.min(1,h/5);rope.visible=h>.3;rope.userData.set([0,1.2,0],[0,h+.1,0]);};return g;}
function mkCarpet(){const g=new THREE.Group(),H=6.2;pad(g,3);const L=[];for(const s of [-1,1])L.push(bm([s*3.7,.3,-1.7],[s*3.7,H,0],.22,0x8f5cf7),bm([s*3.7,.3,1.7],[s*3.7,H,0],.22,0x8f5cf7));L.push(bm([-3.9,H,0],[3.9,H,0],.25,0x8a8a96,8));part(L,g);
 const arms=[];for(const s of [-1,1]){const a=new THREE.Group();a.position.set(s*3.35,H,0);g.add(a);part([[box(.25,3.9,.25),0xffc23d,Mx(0,-1.95,0)]],a);arms.push(a);}
 const cp=new THREE.Group();g.add(cp);mesh(box(6.6,.22,2.2),TM(stripeTex('#8f5cf7','#ffc23d',16)),0,0,0,cp);part([[box(6.7,.06,2.3),0xe8433f,Mx(0,-.13,0)],[box(6.4,.5,.12),0x2a2140,Mx(0,.3,-.95)]],cp);
 for(let k=0;k<6;k++)for(const z of [-.5,.35])seat(cp,-2.6+k*1.04,.12,z,0,.92);
 let a=0,w=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?2.3:0,dt*.5);a+=w*dt;if(!on&&w<.4){const tg=Math.round(a/6.283)*6.283;a=smooth(a,tg,dt*1.2);}arms.forEach(m=>m.rotation.x=a);cp.position.set(0,H-3.9*Math.cos(a),-3.9*Math.sin(a));};return g;}
function mkMiniGolf(){const g=new THREE.Group(),L=[[box(11.4,.2,11.4),0x4b9e4f,Mx(0,.1,0)]];
 for(const [x,z,w,d] of [[-3.6,0,2,9],[0,-3.6,9,2],[3.6,.9,2,7.2]]){L.push([box(w,.08,d),0x66c76a,Mx(x,.24,z)],[box(w+.2,.22,.12),0x8b5a2b,Mx(x,.3,z+d/2)],[box(w+.2,.22,.12),0x8b5a2b,Mx(x,.3,z-d/2)],[box(.12,.22,d),0x8b5a2b,Mx(x+w/2,.3,z)],[box(.12,.22,d),0x8b5a2b,Mx(x-w/2,.3,z)]);}
 for(const [x,z,c] of [[-3.6,-3.8,0xe8433f],[3.8,-3.6,0xffc23d],[3.6,4,0x3a86ff]])L.push([cyl(.14,.14,.03,10),0x111111,Mx(x,.29,z)],[cyl(.025,.025,1.3,4),0xdddddd,Mx(x,.9,z)],[box(.04,.3,.45),c,Mx(x,1.4,z+.22)],[sph(.06,6,4),0xffffff,Mx(x+.6,.32,z+1.2)]);
 L.push([cyl(.8,1.1,2.6,8),0xfff3dc,Mx(0,1.5,1.6)],[new THREE.ConeGeometry(1.05,1,8),0xe8433f,Mx(0,3.3,1.6)],[box(.5,.8,.08),0x8b5a2b,Mx(0,.6,2.55)]);part(L,g);
 const bl=part([[box(.22,3.4,.08),0xfff3dc,Mx(0,0,0)],[box(3.4,.22,.08),0xfff3dc,Mx(0,0,0)]],g,0,2.5,2.55);
 g.userData.spots=[[-3.6,2.5],[-3.2,-1],[-1.5,-3.6],[1.5,-3.2],[3.6,-1.5],[3.2,2.5],[-4.4,4.4],[4.5,4.6],[-1,-4.8],[2,4.6]];
 g.userData.anim=(dt)=>{bl.rotation.z+=dt*1.4;};return g;}
function mkMaze(){const g=new THREE.Group(),L=[[box(11.6,.25,11.6),0xd9d1c0,Mx(0,.12,0)],[box(10,3.6,10),0x9fd0ff,Mx(0,2.05,0)],[box(10.5,.45,10.5),0x8f5cf7,Mx(0,4.05,0)],[box(10.2,.25,10.2),0xffffff,Mx(0,.4,0)]];
 for(let k=-4;k<=4;k+=2){L.push([box(.16,3.6,.1),0xffffff,Mx(k,2.05,5.02)],[box(.16,3.6,.1),0xffffff,Mx(k,2.05,-5.02)],[box(.1,3.6,.16),0xffffff,Mx(5.02,2.05,k)],[box(.1,3.6,.16),0xffffff,Mx(-5.02,2.05,k)]);}
 for(const [x,z] of [[-5,-5],[5,-5],[-5,5],[5,5]])L.push([cyl(.8,.8,5,10),0x8f5cf7,Mx(x,2.6,z)],[new THREE.ConeGeometry(1,1.4,10),0xffc23d,Mx(x,5.8,z)]);
 L.push([box(2.4,3,.3),0x2a2140,Mx(0,1.6,5.1)],[box(1.8,2.6,.32),0x3a2f55,Mx(0,1.4,5.12)]);part(L,g);
 const sm=new THREE.MeshStandardMaterial({map:signTex('מבוך המראות','#8f5cf7'),roughness:.6});mesh(new THREE.PlaneGeometry(5,1.25),sm,0,4.9,5.3,g,false);return g;}
function mkCircus(){const g=new THREE.Group();pad(g,4,0xd9c39a);const st=stripeTex('#e8433f','#fff3dc',24);
 mesh(cyl(6.6,6.6,3.8,24,true),TM(st,{ds:true}),0,1.9,0,g);mesh(new THREE.ConeGeometry(7.1,4.8,24),TM(st),0,6.2,0,g);mesh(cyl(1.9,1.9,1.9,14,true),TM(stripeTex('#3a86ff','#fff3dc',14),{ds:true}),-5.4,.95,-5.4,g);mesh(new THREE.ConeGeometry(2.1,1.8,14),TM(stripeTex('#3a86ff','#fff3dc',14)),-5.4,2.8,-5.4,g);
 const L=[[cyl(.08,.08,2,6),INK,Mx(0,9.4,0)],[box(.04,.6,1),0xffc23d,Mx(0,10.1,.5)],[box(3.4,3.2,1.6),0xffc23d,Mx(0,1.6,6.8)],[box(2.4,2.6,1.62),0x2a2140,Mx(0,1.3,6.82)],[box(3.8,.3,2),0xe8433f,Mx(0,3.3,6.8)]];bulbs(L,6.65,3.85,28);part(L,g);
 const fl=[];for(let k=0;k<8;k++){const a=k/8*6.283,f=part([[box(.03,.4,.6),PAL[k],Mx(0,0,.3)]],g,Math.cos(a)*5.2,5.2,Math.sin(a)*5.2);fl.push(f);}
 let t=0;g.userData.anim=(dt)=>{t+=dt;fl.forEach((f,i)=>f.rotation.y=Math.sin(t*3+i)*.4);};return g;}
function mkObsTower(){const g=new THREE.Group();pad(g,2,0xd8d0c0);const L=[[cyl(.55,.75,34,12),0xf5f5f5,Mx(0,17,0)],[cyl(1.3,.6,1.4,12),0xe8433f,Mx(0,34.6,0)],[cyl(.05,.05,2.4,4),INK,Mx(0,36.4,0)]];for(let y=5;y<33;y+=6)L.push([cyl(.6,.6,.6,12),0x3a86ff,Mx(0,y,0)]);part(L,g);
 const light=mesh(sph(.25),M(0xff3333,{e:0xff0000,ei:1.2}),0,37.7,0,g,false);
 const cab=new THREE.Group();cab.position.y=1.2;g.add(cab);part([[cyl(2.8,2.8,.3,24),0xffffff,Mx(0,0,0)],[cyl(2.8,2.8,1.3,24,true),0x7fc8ff,Mx(0,.8,0)],[cyl(2.95,2.95,.25,24),0x3a86ff,Mx(0,1.55,0)],[cyl(1.0,1.0,1.6,12),0xf5f5f5,Mx(0,.8,0)]],cab);
 for(let k=0;k<12;k++){const a=k/12*6.283;seat(cab,Math.cos(a)*2.2,.15,Math.sin(a)*2.2,out(a));}
 let tt=0;g.userData.anim=(dt,on,o)=>{tt+=dt;light.visible=(tt%1.4)<.7;const t=on&&o?o.runT:99;let y=1.2;if(t<12){const u=t/12;y=1.2+27*u*u*(3-2*u);}else if(t<16)y=28.2;else if(t<26){const u=(t-16)/10;y=28.2-27*u*u*(3-2*u);}cab.position.y=smooth(cab.position.y,y,dt*5);if(on)cab.rotation.y+=dt*.25;};return g;}
function mkEnterprise(){const g=new THREE.Group();pad(g,4);part([[cyl(2.2,2.6,1,12),0xe8dcc5,Mx(0,.5,0)],[box(.9,3,.9),0x8a8a96,Mx(0,2.2,-1.4,0,1,1,1,-.35)]],g);
 const tilt=new THREE.Group();tilt.position.set(0,3.2,0);g.add(tilt);const spin=new THREE.Group();tilt.add(spin);const L=[[new THREE.TorusGeometry(5.2,.18,6,48),0xffc23d,Mx(0,0,0,0,1,1,1,Math.PI/2)],[cyl(.8,.8,.7,12),0x8a8a96,Mx(0,0,0)]];
 for(let k=0;k<12;k++){const a=k/12*6.283;L.push(bm([0,0,0],[Math.cos(a)*5.2,0,Math.sin(a)*5.2],.07,0xe8433f,4));}bulbs(L,5.4,.3,24);part(L,spin);
 for(let k=0;k<12;k++){const a=k/12*6.283,gd=part([[box(1.15,1.2,1.0),PAL[k%8],Mx(0,-.5,0)],[box(1.3,.15,1.15),0xffffff,Mx(0,.15,0)],[box(1.17,.5,1.02),0x2a2140,Mx(0,-.7,0)]],spin,Math.cos(a)*5.6,0,Math.sin(a)*5.6);gd.rotation.y=-a;seat(gd,0,-.95,.2,Math.PI,.9);}
 let w=0;g.userData.anim=(dt,on,o)=>{w=smooth(w,on?2.0:0,dt*.5);spin.rotation.y+=w*dt;tilt.rotation.x=smooth(tilt.rotation.x,on&&o&&o.runT>4&&o.runT<o.def.dur-4?-1.2:0,dt*.5);};return g;}
function mkPendulum(){const g=new THREE.Group(),H=13.5;pad(g,4);const L=[];for(const s of [-1,1])L.push(bm([s*3.2,.3,-3.4],[s*1.3,H,0],.32,0x3a86ff),bm([s*3.2,.3,3.4],[s*1.3,H,0],.32,0x3a86ff));L.push(bm([-1.6,H,0],[1.6,H,0],.35,0x8a8a96,8));part(L,g);
 const arm=new THREE.Group();arm.position.y=H;g.add(arm);part([[box(.75,11.2,.75),0xe8433f,Mx(0,-5.6,0)]],arm);const ring=new THREE.Group();ring.position.y=-11.6;arm.add(ring);
 const R=[[cyl(2.8,2.8,.4,24),0x3a86ff,Mx(0,0,0)],[cyl(1,1,1,12),0xffc23d,Mx(0,.45,0)]];for(let k=0;k<16;k++){const a=k/16*6.283;R.push([box(.55,.9,.15),0x2a2140,Mx(Math.cos(a)*2.4,.6,Math.sin(a)*2.4,Math.PI/2-a)]);}part(R,ring);
 for(let k=0;k<16;k++){const a=k/16*6.283;seat(ring,Math.cos(a)*2.55,.2,Math.sin(a)*2.55,out(a));}
 let A=0,ph=0;g.userData.anim=(dt,on)=>{A=on?Math.min(1.85,A+dt*.11):Math.max(0,A-dt*.2);ph+=dt*.9;arm.rotation.x=A*Math.sin(ph);ring.rotation.y+=dt*1.3*Math.min(1,A*2);};return g;}
function mkOctopus(){const g=new THREE.Group();pad(g,3);part([[cyl(.6,.9,3.2,10),0x8f5cf7,Mx(0,1.6,0)],[sph(1.1,12,10),0xff6fa8,Mx(0,3.4,0,0,1,.85,1)],[sph(.22,6,4),0xffffff,Mx(.4,3.7,.85)],[sph(.22,6,4),0xffffff,Mx(-.4,3.7,.85)],[sph(.1,6,4),0x111111,Mx(.42,3.72,1.04)],[sph(.1,6,4),0x111111,Mx(-.38,3.72,1.04)]],g);
 const hub=new THREE.Group();hub.position.y=3;g.add(hub);const P=[];
 for(let k=0;k<6;k++){const arm=new THREE.Group();arm.rotation.y=k/6*6.283;hub.add(arm);const pv=new THREE.Group();arm.add(pv);part([bm([0,0,0],[4.4,-1.2,0],.12,0xff6fa8)],pv);
  const car=part([[cyl(.9,.65,.85,14),PAL[k],Mx(0,0,0)],[cyl(.8,.8,.05,14),0x5b4a63,Mx(0,.42,0)]],pv,4.4,-1.75,0);seat(car,.3,.2,0,-Math.PI/2,.9);seat(car,-.3,.2,0,Math.PI/2,.9);P.push({pv,car,k});}
 let w=0,t=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?1.15:0,dt*.6);t+=dt;hub.rotation.y+=w*dt;for(const a of P){a.pv.rotation.z=Math.sin(t*1.5+a.k)*.28*(w/1.15);a.car.rotation.y+=dt*2.2*(w/1.15);}};return g;}
function mkScrambler(){const g=new THREE.Group();pad(g,3);part([[cyl(.5,.8,2.2,10),0x3a86ff,Mx(0,1.1,0)]],g);const hub=new THREE.Group();hub.position.y=2.2;g.add(hub);const subs=[];
 for(let k=0;k<3;k++){const a=k/3*6.283;part([bm([0,0,0],[Math.cos(a)*3.5,-.6,Math.sin(a)*3.5],.13,0xffc23d)],hub);const sb=new THREE.Group();sb.position.set(Math.cos(a)*3.5,-.6,Math.sin(a)*3.5);hub.add(sb);
  for(let c=0;c<4;c++){const b=c/4*6.283;part([bm([0,0,0],[Math.cos(b)*1.6,-.8,Math.sin(b)*1.6],.07,0x8a8a96,4)],sb);const car=part([[box(1.0,.45,.8),PAL[(k*4+c)%8],Mx(0,0,0)],[box(1.0,.6,.12),0x2a2140,Mx(0,.4,-.36)]],sb,Math.cos(b)*1.6,-1.1,Math.sin(b)*1.6);car.rotation.y=-b+Math.PI/2;seat(car,.22,.18,0,0,.88);seat(car,-.22,.18,0,0,.88);}subs.push(sb);}
 let w=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?1.1:0,dt*.6);hub.rotation.y+=w*dt;for(const s of subs)s.rotation.y-=w*2.3*dt;};return g;}
function mkTopSpin(){const g=new THREE.Group();pad(g,3);part([[box(.9,7.8,1.6),0xff8a1f,Mx(3.8,3.9,0)],[box(.9,7.8,1.6),0xff8a1f,Mx(-3.8,3.9,0)],[box(1.2,.5,1.9),0x2a2140,Mx(3.8,7.9,0)],[box(1.2,.5,1.9),0x2a2140,Mx(-3.8,7.9,0)]],g);
 const main=new THREE.Group();main.position.y=7.2;g.add(main);part([[box(.4,4.9,.55),0xffc23d,Mx(3.1,-2.45,0)],[box(.4,4.9,.55),0xffc23d,Mx(-3.1,-2.45,0)],[cyl(.3,.3,7.2,8),0x8a8a96,Mx(0,0,0,0,1,1,1,0,Math.PI/2)]],main);
 const gd=new THREE.Group();gd.position.y=-4.7;main.add(gd);part([[box(5.6,.3,1.5),0x2a2140,Mx(0,0,0)],[box(5.6,1.4,.25),0xff8a1f,Mx(0,.65,-.6)],[cyl(.25,.25,6.2,8),0x8a8a96,Mx(0,0,0,0,1,1,1,0,Math.PI/2)]],gd);for(let k=0;k<8;k++)seat(gd,-2.45+k*.7,.15,-.1,0,.9);
 let A=0,t=0;g.userData.anim=(dt,on)=>{A=on?Math.min(3.4,A+dt*.25):Math.max(0,A-dt*.5);t+=dt;const a=A*Math.sin(t*.8);main.rotation.x=a;gd.rotation.x=-a*.5+Math.sin(t*1.7)*1.1*(A/3.4);};return g;}
function mkSlingshot(){const g=new THREE.Group();pad(g,2,0xd8d0c0);part([bm([-3.1,.3,0],[-3.8,25,0],.3,0xe8433f),bm([3.1,.3,0],[3.8,25,0],.3,0xe8433f),[sph(.35,8,6),0xffc23d,Mx(-3.8,25.2,0)],[sph(.35,8,6),0xffc23d,Mx(3.8,25.2,0)],[box(2.2,.8,2.2),0x8a8a96,Mx(0,.7,0)]],g);
 const ball=new THREE.Group();g.add(ball);part([[new THREE.TorusGeometry(1.15,.09,6,24),0xffc23d,Mx(0,0,0)],[new THREE.TorusGeometry(1.15,.09,6,24),0xffc23d,Mx(0,0,0,Math.PI/2)],[box(1.4,.2,.9),0x2a2140,Mx(0,-.4,0)],[box(1.4,.8,.15),0x2a2140,Mx(0,0,-.4)]],ball);seat(ball,-.33,-.3,0,0,.9);seat(ball,.33,-.3,0,0,.9);
 const c1=cable(g),c2=cable(g);let y=1.8;g.userData.anim=(dt,on,o)=>{const t=on&&o?o.runT:99;let ty=1.8;if(t>1.5&&t<20){const u=t-1.5;ty=1.8+21*Math.exp(-.3*u)*Math.abs(Math.sin(1.2*u));}y=t<1.6||t>19?smooth(y,ty,dt*3):ty;ball.position.y=y;ball.rotation.x+=dt*(on&&t>1.5?3:0);c1.userData.set([-3.8,25,0],[-.9,y,0]);c2.userData.set([3.8,25,0],[.9,y,0]);};return g;}
function mkStarFlyer(){const g=new THREE.Group();pad(g,3);part([[cyl(.7,1,36,12),0xf5f5f5,Mx(0,18,0)],[cyl(1.4,.8,1.2,12),0x8f5cf7,Mx(0,36.4,0)]],g);
 const car=new THREE.Group();car.position.y=4;g.add(car);mesh(new THREE.ConeGeometry(4,1.4,16),TM(stripeTex('#8f5cf7','#ffe9a8',16)),0,1.1,0,car);part([[cyl(3.8,3.8,.35,16),0xffc23d,Mx(0,.2,0)]],car);
 const piv=[];for(let k=0;k<12;k++){const arm=new THREE.Group();arm.rotation.y=k/12*6.283;car.add(arm);const p=part([[cyl(.025,.025,3.6,4),0x555566,Mx(-.2,-1.8,0)],[cyl(.025,.025,3.6,4),0x555566,Mx(.2,-1.8,0)],[box(.58,.1,.5),PAL[k%8],Mx(0,-3.65,0)]],arm,3.4,0,0);seat(p,0,-3.6,0,Math.PI,.92);piv.push(p);}
 let w=0;g.userData.anim=(dt,on,o)=>{w=smooth(w,on?1.6:0,dt*.4);car.rotation.y+=w*dt;const tilt=Math.min(1,Math.atan(w*w*5/9.81));for(const p of piv)p.rotation.z=tilt;const t=on&&o?o.runT:99;car.position.y=smooth(car.position.y,t>3&&t<o?.def.dur-5?30:4.3,dt*.25);};return g;}
function mkRotor(){const g=new THREE.Group();pad(g,3);const drum=new THREE.Group();drum.position.y=.4;g.add(drum);
 mesh(cyl(4.5,4.5,3.6,28,true),TM(stripeTex('#3a86ff','#fff3dc',22),{ds:true}),0,1.9,0,drum);part([[cyl(4.5,4.5,.3,28),0x8a8a96,Mx(0,.15,0)],[new THREE.TorusGeometry(4.5,.14,6,40),0xffc23d,Mx(0,3.7,0,0,1,1,1,Math.PI/2)]],drum);
 for(let k=0;k<14;k++){const a=k/14*6.283;seat(drum,Math.cos(a)*4.0,1.2,Math.sin(a)*4.0,out(a)+Math.PI,.95);}
 const L=[[new THREE.TorusGeometry(5.3,.1,6,40),0xe8433f,Mx(0,5.0,0,0,1,1,1,Math.PI/2)],[cyl(5.4,5.4,.2,28),0xd9d1c0,Mx(0,4.4,0)]];for(let k=0;k<8;k++){const a=k/8*6.283;L.push([box(.25,4.4,.25),0x2a2140,Mx(Math.cos(a)*5.3,2.2,Math.sin(a)*5.3)]);}part(L,g);
 let w=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?3:0,dt*.5);drum.rotation.y+=w*dt;};return g;}
function mkRingFire(){const g=new THREE.Group(),R=6,C=7.4;pad(g,4);const L=[[new THREE.TorusGeometry(R,.2,8,72),0xffc23d,Mx(0,C,.55)],[new THREE.TorusGeometry(R,.2,8,72),0xffc23d,Mx(0,C,-.55)]];
 for(let k=0;k<36;k++){const a=k/36*6.283;L.push([box(.12,.12,1.2),0x2a2140,Mx(Math.sin(a)*R,C-Math.cos(a)*R,0)]);}
 for(const s of [-1,1])L.push(bm([s*6,.3,-2.6],[s*R*.75,C-R*.6,0],.25,0xe8433f),bm([s*6,.3,2.6],[s*R*.75,C-R*.6,0],.25,0xe8433f),bm([s*4.2,.3,0],[s*R*.97,C+.8,0],.22,0xe8433f));
 L.push([box(5,.4,2),0xd9d1c0,Mx(0,.2,2.2)]);part(L,g);
 const cars=[];for(let k=0;k<6;k++){const c=part([[box(1.0,.65,1.0),0xe8433f,Mx(0,.45,0)],[box(1.0,.7,.12),0x2a2140,Mx(.45,.8,0,Math.PI/2)]],g);seat(c,0,.55,.2,-Math.PI/2,.86);seat(c,0,.55,-.25,-Math.PI/2,.86);cars.push(c);}
 let th=0,A=0,ph=0,loop=false;g.userData.anim=(dt,on)=>{if(on){A+=dt*.33;ph+=dt*1.15;if(!loop&&A>3.1&&Math.abs(th)>3.0)loop=true;th=loop?th+dt*2.6*Math.sign(Math.cos(ph)||1):A*Math.sin(ph);}else{loop=false;A=Math.max(0,A-dt*.6);th=smooth(th%6.283,0,dt*.8);}
  cars.forEach((c,i)=>{const a=th+(i-2.5)*.19,r=R-.75;c.position.set(Math.sin(a)*r,C-Math.cos(a)*r-.4,0);c.rotation.z=a;});};
 g.userData.anim(0,false);return g;}
function mkBreakdance(){const g=new THREE.Group();pad(g,3);const pl=new THREE.Group();pl.position.y=.5;g.add(pl);part([[cyl(5,5,.3,28),0x2a2140,Mx(0,0,0)],[cyl(1,1,1.2,12),0xffc23d,Mx(0,.6,0)]],pl);const subs=[];
 for(let k=0;k<4;k++){const a=k/4*6.283,sb=new THREE.Group();sb.position.set(Math.cos(a)*3,.2,Math.sin(a)*3);pl.add(sb);part([[cyl(.25,.25,.5,8),0x8a8a96,Mx(0,.25,0)]],sb);
  for(let c=0;c<4;c++){const b=c/4*6.283;const car=part([[box(.9,.5,.75),PAL[(k*2+c)%8],Mx(0,.3,0)],[box(.9,.6,.12),0x2a2140,Mx(0,.7,-.33)]],sb,Math.cos(b)*1.2,0,Math.sin(b)*1.2);car.rotation.y=-b+Math.PI/2;seat(car,.2,.45,0,0,.86);seat(car,-.2,.45,0,0,.86);}subs.push(sb);}
 let w=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?.9:0,dt*.6);pl.rotation.y+=w*dt;pl.rotation.x=.08*Math.sin(pl.rotation.y);for(const s of subs)s.rotation.y-=w*2.8*dt;};return g;}
function mkGoKarts(){const g=new THREE.Group(),L=[[box(19.6,.2,19.6),0x6aa84f,Mx(0,.1,0)]];const cv=curveOf([[-7,.25,7.2],[0,.25,8],[7,.25,7.2],[8.2,.25,1],[7.2,.25,-6],[3,.25,-7.5],[0,.25,-3.5],[-4,.25,-7.6],[-7.6,.25,-5],[-8.2,.25,1]]);
 const tr=new THREE.Mesh(stripGeo(cv,180,1.7,0),new THREE.MeshStandardMaterial({color:0x4a4a52,roughness:.9}));tr.receiveShadow=true;g.add(tr);
 for(let k=0;k<44;k++){const u=k/44,p=cv.getPointAt(u),t=cv.getTangentAt(u),s=new THREE.Vector3(t.z,0,-t.x).normalize();for(const sg of [-1,1])L.push([cyl(.32,.32,.5,10),k%2?0x222222:0xe8433f,Mx(p.x+s.x*2.3*sg,.45,p.z+s.z*2.3*sg)]);}
 L.push([box(3.4,.05,.4),0xffffff,Mx(0,.27,8)],[box(3,2.4,2),0xfff3dc,Mx(0,1.2,0)],[box(3.4,.3,2.4),0xe8433f,Mx(0,2.5,0)]);part(L,g);
 const vehs=[];for(let k=0;k<6;k++){const m=part([[box(.95,.28,1.6),PAL[k],Mx(0,.3,0)],[box(1.15,.12,.2),0x222222,Mx(0,.3,.85)],[cyl(.2,.2,.18,8),0x111111,Mx(.55,.22,.5,0,1,1,1,0,Math.PI/2)],[cyl(.2,.2,.18,8),0x111111,Mx(-.55,.22,.5,0,1,1,1,0,Math.PI/2)],[cyl(.22,.22,.2,8),0x111111,Mx(.55,.22,-.55,0,1,1,1,0,Math.PI/2)],[cyl(.22,.22,.2,8),0x111111,Mx(-.55,.22,-.55,0,1,1,1,0,Math.PI/2)],[box(.6,.4,.1),0x2a2140,Mx(0,.6,-.45)]],g);seat(m,0,.38,-.15,0,.86);vehs.push({m,u:k/6,f:rnd(.82,1.15)});}
 const run=follow(cv,vehs,7);g.userData.anim=(dt,on)=>run(dt,on);return g;}
function mkUFO(){const g=new THREE.Group();pad(g,3);part([[cyl(.7,1,1.4,10),0x8a8a96,Mx(0,.7,0)]],g);const pv=new THREE.Group();pv.position.y=1.3;g.add(pv);part([[box(.6,3,.6),0x8a8a96,Mx(0,1.5,0)]],pv);
 const disc=new THREE.Group();disc.position.y=3.2;pv.add(disc);const L=[[cyl(3.6,3.0,.6,28),0xc9ccd6,Mx(0,0,0)],[new THREE.SphereGeometry(1.4,16,8,0,6.283,0,Math.PI/2),0x7fe3ff,Mx(0,.3,0)]];bulbs(L,3.55,.05,24,0x7fffb0);part(L,disc);
 for(let k=0;k<12;k++){const a=k/12*6.283;seat(disc,Math.cos(a)*2.6,.3,Math.sin(a)*2.6,out(a),.92);}
 let w=0,t=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?2.3:0,dt*.5);t+=dt;disc.rotation.y+=w*dt;pv.rotation.x=smooth(pv.rotation.x,on?.5*Math.sin(t*.45):0,dt);disc.position.y=smooth(disc.position.y,on?4.2:3.2,dt*.5);};return g;}

/* ================= 7 water rides ================= */
function mkLogFlume(){const g=new THREE.Group();part([[box(19.6,.2,19.6),0x9fcf7a,Mx(0,.1,0)],[cyl(2.6,2.7,.3,24),0x9a948a,Mx(-7.1,.2,3.2)]],g);mesh(cyl(2.4,2.4,.06,24),WATERMAT,-7.1,.38,3.2,g,false);
 const cv=curveOf([[6,.5,5],[7.6,.5,0],[7,1.4,-4.5],[5,4.2,-7],[0,7,-7.6],[-4,7,-7],[-6.6,6.2,-4.2],[-7.3,3.6,-1],[-7.2,.9,2.4],[-5.8,.5,5.6],[-2,.5,7.3],[2,.5,7.3]]);g.add(trough(cv,180,.8,.85,0x8b5a2b));
 treeMesh(g,'pine',2,-1,.7);treeMesh(g,'oak',-2,1.5,.6);
 const vehs=[];for(let k=0;k<4;k++){const m=part([[cyl(.55,.55,2.4,10),0x8b5a2b,Mx(0,.4,0,0,1,1,1,Math.PI/2)],[box(.8,.3,1.8),0x5a3a1a,Mx(0,.82,0)],[cyl(.5,.2,.5,8),0x8b5a2b,Mx(0,.5,1.4,0,1,1,1,Math.PI/2)]],g);seat(m,0,.75,.45,0,.85);seat(m,0,.75,-.4,0,.85);vehs.push({m,u:k/4});}
 const run=follow(cv,vehs,2.6,{grav:2.4,pitch:true}),sp=mkSplash(g);
 g.userData.anim=(dt,on)=>{run(dt,on);sp.upd(dt);for(const v of vehs){const p=v.m.position;if(p.y<1.4&&v.m.rotation.x>.3&&!v.sp){v.sp=1;sp.fire(p.x,p.y+.3,p.z,1.1);}if(p.y>3)v.sp=0;}};return g;}
function mkRapids(){const g=new THREE.Group();part([[box(19.6,.2,19.6),0x8fc46a,Mx(0,.1,0)]],g);const cv=curveOf([[6,.35,6],[8,.35,0],[6,.35,-6],[0,.35,-4],[-6,.35,-7.4],[-8,.35,-1],[-5,.35,4],[-1,.35,2.4],[2,.35,7.4]]);g.add(trough(cv,200,1.5,.8,0x9a8a70,{sup:false}));
 const L=[];for(let k=0;k<30;k++){const u=k/30,p=cv.getPointAt(u),t=cv.getTangentAt(u),s=new THREE.Vector3(t.z,0,-t.x).normalize(),sg=k%2?1:-1;L.push([new THREE.IcosahedronGeometry(rnd(.35,.7),0),k%3?0x8a8a90:0x6f6f78,Mx(p.x+s.x*2.1*sg,.4,p.z+s.z*2.1*sg)]);}part(L,g);treeMesh(g,'oak',0,1,.7);treeMesh(g,'pine',3.5,-1.5,.6);
 const vehs=[];for(let k=0;k<5;k++){const m=new THREE.Group();const sub=part([[new THREE.TorusGeometry(.95,.32,8,18),PAL[k],Mx(0,.25,0,0,1,1,1,Math.PI/2)],[cyl(.65,.65,.2,14),0x2a2140,Mx(0,.15,0)]],m);for(let q=0;q<4;q++){const a=q/4*6.283;seat(sub,Math.cos(a)*.6,.35,Math.sin(a)*.6,out(a),.82);}g.add(m);vehs.push({m,u:k/5,sub,subSp:1.2,f:rnd(.9,1.1)});}
 const run=follow(cv,vehs,2.8);g.userData.anim=(dt,on)=>run(dt,on);return g;}
function mkBumperBoats(){const g=new THREE.Group(),W=14.6;const L=[[box(W+.8,.5,W+.8),0xd9d1c0,Mx(0,.25,0)]];for(const [x,z,ry] of [[0,W/2,0],[0,-W/2,0],[W/2,0,Math.PI/2],[-W/2,0,Math.PI/2]])L.push([box(W+.8,.9,.4),0x3a86ff,Mx(x,.7,z,ry)]);part(L,g);mesh(box(W,.06,W),WATERMAT,0,.62,0,g,false);
 const boats=[];for(let k=0;k<7;k++){const m=part([[new THREE.TorusGeometry(.85,.3,8,18),PAL[k],Mx(0,.25,0,0,1,1,1,Math.PI/2)],[cyl(.6,.6,.25,14),0xffffff,Mx(0,.2,0)],[box(.35,.4,.3),0x2a2140,Mx(0,.4,-.75)]],g);seat(m,0,.35,.05,0,.88);const st={m,x:((k%4)-1.5)*3,z:k<4?-2.5:2.5,h:Math.random()*6,v:0};m.position.set(st.x,.55,st.z);boats.push(st);}
 let t=0;g.userData.anim=(dt,on)=>{t+=dt;for(const c of boats){c.v=smooth(c.v,on?2.4:0,dt*1.2);if(on)c.h+=(Math.random()-.5)*dt*3;c.x+=Math.sin(c.h)*c.v*dt;c.z+=Math.cos(c.h)*c.v*dt;if(Math.abs(c.x)>5.9){c.x=Math.sign(c.x)*5.9;c.h=-c.h;}if(Math.abs(c.z)>5.9){c.z=Math.sign(c.z)*5.9;c.h=Math.PI-c.h;}}
  for(let a=0;a<boats.length;a++)for(let b=a+1;b<boats.length;b++){const A=boats[a],B=boats[b],dx=B.x-A.x,dz=B.z-A.z,d=Math.hypot(dx,dz);if(d<2.3&&d>0){const p=(2.3-d)/2;A.x-=dx/d*p;A.z-=dz/d*p;B.x+=dx/d*p;B.z+=dz/d*p;if(on){A.h+=2;B.h-=2;}}}
  boats.forEach((c,i)=>{c.m.position.set(c.x,.55+Math.sin(t*2+i)*.05,c.z);c.m.rotation.y=c.h;});};return g;}
function mkSwanBoats(){const g=new THREE.Group();part([[cyl(7.6,7.8,.4,36),0x9a948a,Mx(0,.2,0)],[sph(1.6,10,8),0x6aa84f,Mx(0,.2,0,0,1,.45,1)]],g);mesh(cyl(7.3,7.3,.06,36),WATERMAT,0,.42,0,g,false);treeMesh(g,'palm',0,0,.55);
 const cv=ellipseCurve(5.1,4.5,.45,40),vehs=[];for(let k=0;k<5;k++){const m=part([[sph(.75,10,8),0xffffff,Mx(0,.35,-.1,0,1,.6,1.5)],[cyl(.12,.16,1.1,8),0xffffff,Mx(0,1.0,.85,0,1,1,1,-.25)],[sph(.2,8,6),0xffffff,Mx(0,1.55,1.0)],[new THREE.ConeGeometry(.08,.3,6),0xff8a1f,Mx(0,1.52,1.25,0,1,1,1,Math.PI/2)],[box(.9,.3,.5),0xe8433f,Mx(0,.55,-.35)]],g);seat(m,.2,.55,-.3,0,.82);seat(m,-.2,.55,-.3,0,.82);vehs.push({m,u:k/5});}
 const run=follow(cv,vehs,1.1);g.userData.anim=(dt,on)=>run(dt,true);return g;}
function mkRaftSlide(){const g=new THREE.Group();const L=[[box(15.6,.25,15.6),0xd9d1c0,Mx(0,.12,0)],[box(9,.7,6),0x3a86ff,Mx(0,.35,4.2)]];for(const [x,z] of [[-1.2,-4.8],[1.2,-4.8],[-1.2,-2.4],[1.2,-2.4]])L.push([box(.3,10.4,.3),0xffc23d,Mx(x,5.2,z)]);L.push([box(3.2,.3,3.2),0xe8433f,Mx(0,10.4,-3.6)]);
 for(let k=0;k<12;k++)L.push([box(1,.15,.6),0x8a8a96,Mx(k%2?.6:-.6,.8+k*.82,-1.8)]);part(L,g);mesh(box(8.4,.06,5.4),WATERMAT,0,.72,4.2,g,false);
 const mkHelix=(s)=>{const p=[];for(let k=0;k<=22;k++){const a=k*.55*s,r=3.1;p.push([s*1.6+Math.cos(a)*r*s,10.3-k*.42,-3.6+Math.sin(a)*r]);}p.push([s*2.2,.9,2.6],[s*1.6,.75,5.5]);return curveOf(p,false);};
 const sp=mkSplash(g),runs=[],rafts=[];for(const s of [-1,1]){const cv=mkHelix(s);g.add(trough(cv,160,.75,.6,s<0?0x25a866:0xff6fa8,{closed:false,supCol:0xffc23d}));const vehs=[];for(let k=0;k<2;k++){const m=part([[new THREE.TorusGeometry(.6,.22,8,16),s<0?0xffc23d:0x3a86ff,Mx(0,.2,0,0,1,1,1,Math.PI/2)]],g);seat(m,0,.25,0,0,.82);vehs.push({m,u:k*.5});rafts.push(m);}runs.push(follow(cv,vehs,4.5,{grav:1.2,pitch:true,open:true}));}
 g.userData.anim=(dt,on)=>{runs.forEach(r=>r(dt,on));sp.upd(dt);for(const m of rafts){if(m.position.z>5&&!m.userData.sp){m.userData.sp=1;sp.fire(m.position.x,.9,m.position.z,.8);}if(m.position.y>5)m.userData.sp=0;}};return g;}
function mkSplashBoat(){const g=new THREE.Group();part([[box(15.6,.2,15.6),0x9fcf7a,Mx(0,.1,0)],[box(12,.5,5.2),0x9a948a,Mx(0,.25,4.6)]],g);mesh(box(11.4,.06,4.6),WATERMAT,0,.52,4.6,g,false);
 const cv=curveOf([[-5,.5,4.8],[0,.5,6],[5,.5,4.8],[6.2,.5,0],[5,3,-5],[3,8,-6.6],[0,10.8,-6.6],[-3,10.8,-6],[-4.2,9,-4],[-4.8,5,-1],[-5,1.3,2.2]]);g.add(trough(cv,170,1.0,1.0,0x3a86ff));
 const vehs=[{m:part([[box(1.8,.8,3.4),0xffc23d,Mx(0,.5,0)],[box(1.6,.6,1.1),0xffc23d,Mx(0,.6,1.9,0,1,.7,1,-.3)],[box(1.9,.1,3.5),0xe8433f,Mx(0,.92,0)]],g),u:0}];const m=vehs[0].m;for(let k=0;k<4;k++)for(const x of [-.38,.38])seat(m,x,.65,1.1-k*.75,0,.88);
 const run=follow(cv,vehs,2.6,{grav:2.6,pitch:true}),sp=mkSplash(g);g.userData.anim=(dt,on)=>{run(dt,on);sp.upd(dt);const p=m.position;if(p.y<1.6&&m.rotation.x>.3&&!m.userData.sp){m.userData.sp=1;sp.fire(p.x,p.y+.4,p.z+1,1.6);}if(p.y>4)m.userData.sp=0;};return g;}
function mkSplashPad(){const g=new THREE.Group(),L=[[box(11.6,.22,11.6),0xbfe3ff,Mx(0,.11,0)]];for(const [x,z,c] of [[-3,-3,0xffc23d],[3,-2.5,0xff6fa8],[0,2.5,0x25a866],[-3.5,3,0x8f5cf7],[3.5,3.5,0xe8433f]])L.push([cyl(1.4,1.4,.04,20),c,Mx(x,.24,z)]);
 for(const [x,z] of [[-.9,-4.6],[.9,-4.6],[-.9,-3.2],[.9,-3.2]])L.push([box(.25,4,.25),0xe8433f,Mx(x,2,z)]);L.push([box(2.4,.3,2),0xffc23d,Mx(0,4.1,-3.9)]);part(L,g);
 const bucket=part([[cyl(.8,.55,1,12),0x3a86ff,Mx(0,0,0)]],g,0,4.9,-3.9);const jets=[];const jm=new THREE.MeshStandardMaterial({color:0xcfefff,transparent:true,opacity:.55,roughness:.1});
 for(let k=0;k<9;k++){const x=((k%3)-1)*2.6,z=(((k/3)|0)-1)*2.6+1,j=new THREE.Mesh(cyl(.09,.14,1,6,true),jm);j.position.set(x,.5,z);g.add(j);jets.push(j);}
 const sp=mkSplash(g);g.userData.spots=[[-2.4,-.6],[2.2,.4],[0,1.6],[-1.2,3.2],[1.6,3.4],[-3.6,1.6],[3.4,-1.6],[0,-1.8],[-2.8,-2.6],[2.8,2.8]];
 let t=0,tip=0;g.userData.anim=(dt,on)=>{t+=dt;jets.forEach((j,i)=>{const h=1+Math.max(0,Math.sin(t*1.6+i*.8))*2.2;j.scale.y=h;j.position.y=.24+h/2;});tip+=dt;const ang=tip<6?tip/6*.5:Math.min(2.2,.5+(tip-6)*4);bucket.rotation.z=ang;if(tip>6.6){sp.fire(0,4.2,-3.9,1.2);tip=0;}sp.upd(dt);};return g;}

const RIDES_MORE={
 kidplanes:{n:'מטוסים מסתובבים',s:2,cost:1300,price:3,cap:6,dur:18,ex:2.3,in:.9,na:.7,up:30,mk:mkKidPlanes,d:'לילדים',cat:'kids'},
 helis:{n:'מסוקים קטנים',s:2,cost:1300,price:3,cap:6,dur:18,ex:2.4,in:1.0,na:.8,up:30,mk:mkHelis,d:'לילדים',cat:'kids'},
 minitrain:{n:'רכבת קטנה',s:4,cost:2100,price:3,cap:7,dur:26,ex:2.8,in:.5,na:.2,up:45,mk:mkMiniTrain,d:'סיבוב בפארק',cat:'kids'},
 castle:{n:'טירה מתנפחת',s:2,cost:900,price:2,cap:6,dur:20,ex:2.4,in:1.1,na:.6,up:20,mk:mkCastle,d:'קפיצות!',cat:'kids'},
 playground:{n:'גן משחקים',s:3,cost:1100,price:2,cap:8,dur:28,ex:2.2,in:.6,na:.3,up:20,mk:mkPlayground,d:'מגלשה ונדנדות',cat:'kids'},
 balloonride:{n:'כדור פורח',s:2,cost:3000,price:5,cap:4,dur:30,ex:3.9,in:1.3,na:.6,up:60,mk:mkBalloon,d:'נוף מגובה 24 מ׳',cat:'family'},
 carpet:{n:'השטיח המעופף',s:3,cost:2600,price:5,cap:12,dur:22,ex:4.6,in:4.3,na:3.4,up:60,mk:mkCarpet,d:'סחרחורת באוויר',cat:'family'},
 minigolf:{n:'מיני גולף',s:3,cost:1500,price:4,cap:10,dur:34,ex:2.9,in:.2,na:0,up:30,mk:mkMiniGolf,d:'תחרות משפחתית',cat:'family',view:true},
 maze:{n:'מבוך המראות',s:3,cost:1800,price:4,cap:16,dur:30,ex:3.2,in:.8,na:.2,up:40,mk:mkMaze,d:'אל תלכו לאיבוד',cat:'family'},
 circus:{n:'אוהל הקרקס',s:4,cost:3400,price:6,cap:40,dur:40,ex:4.2,in:.4,na:0,up:80,mk:mkCircus,d:'מופע מרהיב',cat:'family'},
 obstower:{n:'מגדל התצפית',s:2,cost:3800,price:5,cap:12,dur:26,ex:4.0,in:1.2,na:.5,up:80,mk:mkObsTower,d:'הנוף הכי גבוה',cat:'family'},
 octopus:{n:'התמנון',s:3,cost:2600,price:5,cap:12,dur:22,ex:4.7,in:4.3,na:4.0,up:65,mk:mkOctopus,d:'זרועות מסתחררות',cat:'family'},
 scrambler:{n:'המערבל',s:3,cost:2500,price:5,cap:24,dur:22,ex:4.4,in:4.1,na:4.3,up:65,mk:mkScrambler,d:'כמעט מתנגשים',cat:'family'},
 breakdance:{n:'ברייקדאנס',s:3,cost:2700,price:5,cap:32,dur:24,ex:4.6,in:4.3,na:4.7,up:70,mk:mkBreakdance,d:'סיבובים בתוך סיבובים',cat:'family'},
 gokarts:{n:'מסלול קארטינג',s:5,cost:3600,price:6,cap:6,dur:30,ex:5.0,in:3.1,na:1.0,up:80,mk:mkGoKarts,d:'מירוץ אמיתי',cat:'family'},
 enterprise:{n:'גלגל המערבולת',s:4,cost:4200,price:7,cap:12,dur:26,ex:5.7,in:6.2,na:5.5,up:100,mk:mkEnterprise,d:'מסתובב ונעמד',cat:'thrill'},
 pendulum:{n:'המטוטלת הענקית',s:4,cost:5800,price:9,cap:16,dur:28,ex:6.9,in:7.6,na:5.8,up:130,mk:mkPendulum,d:'120 מעלות של פחד',cat:'thrill'},
 topspin:{n:'סופת הסחרור',s:3,cost:5200,price:8,cap:8,dur:24,ex:6.5,in:7.8,na:6.4,up:120,mk:mkTopSpin,d:'הפוך ושוב הפוך',cat:'thrill'},
 slingshot:{n:'הקלע',s:2,cost:6000,price:10,cap:2,dur:20,ex:7.2,in:8.6,na:5.0,up:140,mk:mkSlingshot,d:'שיגור לשמיים',cat:'thrill'},
 starflyer:{n:'מגדל העפיפונים',s:3,cost:5400,price:8,cap:12,dur:28,ex:6.2,in:5.4,na:3.4,up:120,mk:mkStarFlyer,d:'מתנדנדים בגובה 30 מ׳',cat:'thrill'},
 rotor:{n:'הרוטור',s:3,cost:3400,price:6,cap:14,dur:22,ex:4.9,in:5.8,na:6.2,up:80,mk:mkRotor,d:'נדבקים לקיר',cat:'thrill'},
 ringfire:{n:'טבעת האש',s:4,cost:5600,price:8,cap:12,dur:26,ex:6.1,in:7.4,na:6.0,up:120,mk:mkRingFire,d:'לופים בטבעת',cat:'thrill'},
 ufo:{n:'הצלחת המעופפת',s:3,cost:3600,price:6,cap:12,dur:22,ex:5.2,in:5.6,na:5.4,up:90,mk:mkUFO,d:'מסתחררת ונוטה',cat:'thrill'},
 logflume:{n:'נהר העצים',s:5,cost:6400,price:8,cap:8,dur:40,ex:5.5,in:3.6,na:2.0,up:120,mk:mkLogFlume,d:'צלילה למים',cat:'water'},
 rapids:{n:'האשדות',s:5,cost:5800,price:7,cap:20,dur:40,ex:5.6,in:3.4,na:2.6,up:110,mk:mkRapids,d:'רפסודות בזרם',cat:'water'},
 bumperboats:{n:'סירות מתנגשות',s:4,cost:2600,price:5,cap:7,dur:26,ex:3.9,in:2.2,na:1.2,up:60,mk:mkBumperBoats,d:'מתיזים ומתנגשים',cat:'water'},
 swanboats:{n:'סירות ברבור',s:4,cost:2200,price:4,cap:10,dur:34,ex:3.1,in:.5,na:.3,up:45,mk:mkSwanBoats,d:'שיט רגוע',cat:'water'},
 raftslide:{n:'מגלשת הרפסודות',s:4,cost:4600,price:7,cap:4,dur:22,ex:5.3,in:4.8,na:2.6,up:100,mk:mkRaftSlide,d:'ספירלה לבריכה',cat:'water'},
 splashboat:{n:'סירת הצלילה',s:4,cost:5200,price:8,cap:8,dur:34,ex:5.9,in:4.6,na:2.4,up:110,mk:mkSplashBoat,d:'נחיתה ענקית',cat:'water'},
 splashpad:{n:'מתחם השפריצים',s:3,cost:1400,price:3,cap:10,dur:26,ex:2.7,in:.3,na:.1,up:35,mk:mkSplashPad,d:'מזרקות ודלי ענק',cat:'water',view:true},
};
