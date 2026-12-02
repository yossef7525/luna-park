
/* ================= rides ================= */
const GOLD=0xd9a520,CREAM=0xfff3dc,INK=0x2a2140;
const RIDES={
 carousel:{n:'קרוסלת סוסים',e:'🎠',s:3,cost:1400,price:4,cap:16,dur:22,ex:2.9,in:1.2,na:.8,up:35,mk:mkCarousel,d:'רגוע · לכל המשפחה'},
 cups:{n:'ספלים מסתובבים',e:'☕',s:3,cost:1600,price:4,cap:12,dur:18,ex:3.2,in:2.7,na:3.6,up:40,mk:mkCups,d:'מסחרר!'},
 wheel:{n:'גלגל ענק',e:'🎡',s:3,cost:2600,price:5,cap:24,dur:32,ex:3.8,in:1.3,na:1.0,up:60,mk:mkWheel,d:'נוף מלמעלה'},
 swings:{n:'נדנדות שרשרת',e:'🌀',s:3,cost:2200,price:6,cap:12,dur:22,ex:4.4,in:3.5,na:2.6,up:55,mk:mkSwings,d:'מרחפים באוויר'},
 bumper:{n:'מכוניות מתנגשות',e:'🚗',s:4,cost:2400,price:6,cap:8,dur:26,ex:4.7,in:3.0,na:1.4,up:60,mk:mkBumper,d:'בום! טראח!'},
 ship:{n:'ספינה מתנדנדת',e:'⛵',s:3,cost:2900,price:7,cap:20,dur:24,ex:5.1,in:4.8,na:4.2,up:70,mk:mkShip,d:'הבטן מתהפכת'},
 tower:{n:'מגדל הנפילה',e:'🗼',s:2,cost:4200,price:9,cap:12,dur:21,ex:6.4,in:7.5,na:3.6,up:100,mk:mkTower,d:'רק לאמיצים'},
};
function mkCarousel(){const g=new THREE.Group();
 part([[cyl(5.5,5.7,.5,24),0xf2dfb8,Mx(0,.25,0)],[cyl(5.56,5.56,.14,24),GOLD,Mx(0,.52,0)]],g);
 const rot=new THREE.Group();rot.position.y=.58;g.add(rot);
 const L=[[cyl(5.2,5.2,.18,24),0x9b6b3c,Mx(0,.09,0)],[cyl(.75,.85,5.4,12),0xffe3a3,Mx(0,2.8,0)],[cyl(6.04,6.04,.14,16),GOLD,Mx(0,5.58,0)],[sph(.42,10,8),GOLD,Mx(0,8.1,0)],[cyl(.05,.05,1.2,4),INK,Mx(0,8.7,0)],[box(.04,.5,.8),0xe8433f,Mx(0,9.05,.42)]];
 for(let k=0;k<16;k++){const a=k/16*Math.PI*2;L.push([sph(.12,6,4),0xfff2b0,Mx(Math.cos(a)*6.05,5.0,Math.sin(a)*6.05)]);}
 const horses=[],hc=[0xffffff,0x8b5a2b,0x3a3046,0xf4a6c6,0xffd56b,0x9ad0ff];
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2,r=k%2?3.0:4.25,px=Math.cos(a)*r,pz=Math.sin(a)*r;L.push([cyl(.06,.06,4.7,5),GOLD,Mx(px,2.55,pz)]);
  const c=hc[k%hc.length];const h=part([[box(.5,.55,1.35),c,Mx(0,0,0)],[box(.32,.62,.34),c,Mx(0,.45,.62,0,1,1,1,-.4)],[box(.3,.32,.62),c,Mx(0,.78,.85)],[box(.12,.6,.12),c,Mx(.17,-.5,.45)],[box(.12,.6,.12),c,Mx(-.17,-.5,.45)],[box(.12,.6,.12),c,Mx(.17,-.5,-.45)],[box(.12,.6,.12),c,Mx(-.17,-.5,-.45)],[box(.54,.12,.5),0xe8433f,Mx(0,.31,0)],[box(.1,.45,.5),INK,Mx(0,.5,.45)]],rot,px,1.5,pz);
  h.rotation.y=Math.PI-a;seat(h,0,.36,-.06,0,.9);horses.push([h,k*.9]);}
 part(L,rot);
 const st=stripeTex('#e8433f','#fff3dc',16);
 mesh(new THREE.ConeGeometry(6,2.4,16),TM(st),0,6.78,0,rot);mesh(cyl(6,6,.9,16,true),TM(st,{ds:true}),0,5.12,0,rot);
 let w=0,t=0;g.userData.anim=(dt,on)=>{w+=((on?.75:0)-w)*Math.min(1,dt*.7);t+=dt;rot.rotation.y+=w*dt;const amp=w/.75;for(const [h,ph] of horses)h.position.y=1.5+Math.sin(t*2.4+ph)*.32*amp;};
 return g;}
function mkCups(){const g=new THREE.Group();
 part([[cyl(5.5,5.7,.45,24),0xe8dcc5,Mx(0,.22,0)]],g);
 const plat=new THREE.Group();plat.position.y=.45;g.add(plat);
 part([[cyl(5.2,5.2,.2,24),0x9ad0ff,Mx(0,.1,0)],[cyl(1.0,1.2,1.4,14),CREAM,Mx(0,.9,0)],[new THREE.SphereGeometry(1.1,12,6,0,Math.PI*2,0,Math.PI/2),0xff6fa8,Mx(0,1.6,0)],[sph(.3),0xffc23d,Mx(0,2.75,0)],[new THREE.TorusGeometry(.55,.12,6,12,Math.PI),CREAM,Mx(1.15,1.0,0,0,1,1,1,0,-Math.PI/2)]],plat);
 const tables=[],cups=[],cc=[0xff8fb1,0x8fd3ff,0xffe08a,0xa3f0c4,0xc9a7ff,0xffb38a];
 for(let k=0;k<3;k++){const a=k/3*Math.PI*2,tt=new THREE.Group();tt.position.set(Math.cos(a)*2.95,.2,Math.sin(a)*2.95);plat.add(tt);
  part([[cyl(1.95,1.95,.12,18),CREAM,Mx(0,.06,0)]],tt);tables.push(tt);
  for(let c=0;c<2;c++){const col=cc[(k*2+c)%6];const cp=part([[cyl(.95,.7,.95,14),col,Mx(0,.55,0)],[cyl(.84,.84,.04,14),0x5b4a63,Mx(0,1.04,0)],[new THREE.TorusGeometry(.93,.07,5,16),0xffffff,Mx(0,1.03,0,0,1,1,1,Math.PI/2)],[cyl(.22,.22,.5,8),0xffffff,Mx(0,1.2,0)]],tt,c?1:-1,.12,0);seat(cp,.36,.3,0,-Math.PI/2,.88);seat(cp,-.36,.3,0,Math.PI/2,.88);cups.push(cp);}}
 let w=0;g.userData.anim=(dt,on)=>{w+=((on?.7:0)-w)*Math.min(1,dt*.8);plat.rotation.y+=w*dt;for(const t of tables)t.rotation.y-=w*1.9*dt;for(const c of cups)c.rotation.y+=w*3.4*dt;};
 return g;}
function mkWheel(){const g=new THREE.Group(),R=6.4,H=8.3;
 const L=[[box(11,.4,4.4),0xe9dcc0,Mx(0,.2,0)],[cyl(.35,.35,2.6,10),0x8a8a96,Mx(0,H,0,0,1,1,1,Math.PI/2)]];
 for(const z of [-1.6,1.6]){L.push(bm([-4.6,.4,z],[0,H,z*.55],.2,0xf5f5f5),bm([4.6,.4,z],[0,H,z*.55],.2,0xf5f5f5),bm([-2.3,4.3,z*.8],[2.3,4.3,z*.8],.12,0xf5f5f5));}
 part(L,g);
 const wh=new THREE.Group();wh.position.y=H;g.add(wh);
 const W=[];for(const z of [-.75,.75]){W.push([new THREE.TorusGeometry(R,.14,6,48),0xe8433f,Mx(0,0,z)],[new THREE.TorusGeometry(2.2,.1,5,24),0xffc23d,Mx(0,0,z)]);for(let k=0;k<16;k++){const a=k/16*Math.PI*2;W.push(bm([0,0,z],[Math.cos(a)*R,Math.sin(a)*R,z],.06,0xf5f5f5,4));}}
 for(let k=0;k<24;k++){const a=k/24*Math.PI*2;W.push([sph(.13,6,4),0xfff2b0,Mx(Math.cos(a)*(R+.2),Math.sin(a)*(R+.2),.85)],[sph(.13,6,4),0xfff2b0,Mx(Math.cos(a)*(R+.2),Math.sin(a)*(R+.2),-.85)]);}
 part(W,wh);
 const gond=[],gc=[0x3a86ff,0xffc23d,0x25a866,0xff6fa8,0x8f5cf7,0xff8a1f];
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2,c=gc[k%gc.length];const gp=part([[cyl(.05,.05,1.9,4),0x8a8a96,Mx(0,0,0,0,1,1,1,Math.PI/2)],[box(.08,.9,.08),0x555566,Mx(0,-.45,0)],[box(1.25,.95,1.1),c,Mx(0,-1.35,0)],[box(1.4,.14,1.25),0xffffff,Mx(0,-.82,0)],[box(1.27,.4,1.12),0x2a2140,Mx(0,-1.2,0)]],wh,Math.cos(a)*R,Math.sin(a)*R,0);seat(gp,0,-1.72,.28,Math.PI,.9);seat(gp,0,-1.72,-.28,0,.9);gond.push(gp);}
 let w=0;g.userData.anim=(dt,on)=>{w+=((on?.3:0)-w)*Math.min(1,dt*.5);wh.rotation.z+=w*dt;for(const gp of gond)gp.rotation.z=-wh.rotation.z;};
 return g;}
function mkSwings(){const g=new THREE.Group();
 part([[cyl(5.4,5.6,.4,24),0xe8dcc5,Mx(0,.2,0)],[cyl(.5,.7,8,10),CREAM,Mx(0,4.2,0)],[cyl(1.2,1.4,.6,12),0x8f5cf7,Mx(0,.7,0)]],g);
 const top=new THREE.Group();top.position.y=8;g.add(top);
 mesh(new THREE.ConeGeometry(3.9,1.6,16),TM(stripeTex('#8f5cf7','#ffe9a8',16)),0,1.15,0,top);
 const L=[[cyl(3.7,3.7,.35,16),0xffc23d,Mx(0,.2,0)],[sph(.35),0xe8433f,Mx(0,2.15,0)]];for(let k=0;k<16;k++){const a=k/16*Math.PI*2;L.push([sph(.12,6,4),0xfff2b0,Mx(Math.cos(a)*3.75,.2,Math.sin(a)*3.75)]);}part(L,top);
 const piv=[],sc=[0xe8433f,0x3a86ff,0xffc23d,0x25a866];
 for(let k=0;k<12;k++){const arm=new THREE.Group();arm.rotation.y=k/12*Math.PI*2;top.add(arm);
  const p=part([[cyl(.025,.025,3.8,4),0x555566,Mx(-.2,-1.9,0)],[cyl(.025,.025,3.8,4),0x555566,Mx(.2,-1.9,0)],[box(.58,.1,.5),sc[k%4],Mx(0,-3.85,0)],[box(.58,.5,.08),sc[k%4],Mx(0,-3.6,-.24)]],arm,3.3,0,0);seat(p,0,-3.8,0,Math.PI,.92);piv.push(p);}
 let w=0;g.userData.anim=(dt,on)=>{w+=((on?1.9:0)-w)*Math.min(1,dt*.45);top.rotation.y+=w*dt;const tilt=Math.min(1.05,Math.atan(w*w*4.8/9.81));for(const p of piv)p.rotation.z=tilt;};
 return g;}
function mkBumper(){const g=new THREE.Group(),W=15;
 const L=[[box(W,.35,W),0x7d8794,Mx(0,.17,0)]];for(const [x,z,ry] of [[0,W/2,0],[0,-W/2,0],[W/2,0,Math.PI/2],[-W/2,0,Math.PI/2]])L.push([box(W,.5,.3),0xffc23d,Mx(x,.6,z,ry)]);
 for(const x of [-7.2,7.2])for(const z of [-7.2,7.2])L.push([cyl(.2,.2,5,8),0xe8433f,Mx(x,2.7,z)]);
 for(let k=0;k<20;k++){const a=-7+k*.74;L.push([sph(.12,6,4),0xfff2b0,Mx(a,5.05,7.7)],[sph(.12,6,4),0xfff2b0,Mx(a,5.05,-7.7)]);}
 part(L,g);
 mesh(box(W+.6,.4,W+.6),TM(stripeTex('#3a86ff','#fff3dc',12)),0,5.4,0,g);
 const cars=[],cc=[0xe8433f,0x3a86ff,0xffc23d,0x25a866,0xff6fa8,0x8f5cf7,0xff8a1f,0x14b8a6];
 for(let k=0;k<8;k++){const c=cc[k];const m=part([[box(1.75,.35,2.3),0x222222,Mx(0,.35,0)],[box(1.4,.55,1.8),c,Mx(0,.72,0)],[box(1.25,.5,.15),c,Mx(0,1.1,-.75)],[cyl(.04,.04,4.1,4),0x9a9aa6,Mx(0,3.1,-.75)],[sph(.12,6,4),0xffe066,Mx(0,5.15,-.75)]],g);
  seat(m,0,.62,-.1,0,.95);const st={m,x:((k%4)-1.5)*3.2,z:(k<4?-3:3),h:Math.random()*6,v:0};m.position.set(st.x,.2,st.z);cars.push(st);}
 g.userData.anim=(dt,on)=>{for(const c of cars){c.v+=((on?3.4:0)-c.v)*Math.min(1,dt*1.5);if(on)c.h+=(Math.random()-.5)*dt*4;
  c.x+=Math.sin(c.h)*c.v*dt;c.z+=Math.cos(c.h)*c.v*dt;if(Math.abs(c.x)>6.1){c.x=Math.sign(c.x)*6.1;c.h=-c.h;}if(Math.abs(c.z)>6.1){c.z=Math.sign(c.z)*6.1;c.h=Math.PI-c.h;}}
  for(let a=0;a<cars.length;a++)for(let b=a+1;b<cars.length;b++){const A=cars[a],B=cars[b],dx=B.x-A.x,dz=B.z-A.z,d=Math.hypot(dx,dz);if(d<2.1&&d>0){const p=(2.1-d)/2;A.x-=dx/d*p;A.z-=dz/d*p;B.x+=dx/d*p;B.z+=dz/d*p;if(on){A.h+=2.2;B.h-=2.2;}}}
  for(const c of cars){c.m.position.x=c.x;c.m.position.z=c.z;c.m.rotation.y=c.h;}};
 return g;}
function mkShip(){const g=new THREE.Group(),H=8.6;
 const L=[[box(12.5,.4,5.4),0xe8dcc5,Mx(0,.2,0)],bm([0,H,-2.3],[0,H,2.3],.26,0x8a8a96,8)];
 for(const z of [-2.2,2.2])L.push(bm([-4.3,.4,z],[0,H,z*.85],.22,0x8f5cf7),bm([4.3,.4,z],[0,H,z*.85],.22,0x8f5cf7),bm([-2.2,4.5,z*.92],[2.2,4.5,z*.92],.13,0x8f5cf7));
 part(L,g);
 const pv=new THREE.Group();pv.position.y=H;g.add(pv);
 const sh=new THREE.Shape();sh.moveTo(-5.4,1.0);sh.quadraticCurveTo(-4.6,-.9,-3,-1.1);sh.lineTo(3,-1.1);sh.quadraticCurveTo(4.6,-.9,5.4,1.0);sh.lineTo(-5.4,1.0);
 const hull=new THREE.ExtrudeGeometry(sh,{depth:3,bevelEnabled:false,curveSegments:6});hull.translate(0,0,-1.5);
 const P=[[hull,0x9b3d2f,Mx(0,-6.6,0)],[box(10.4,.22,3.12),0xffc23d,Mx(0,-5.75,0)],bm([0,0,-1.45],[-1.4,-5.7,-1.45],.15,0x8a8a96),bm([0,0,-1.45],[1.4,-5.7,-1.45],.15,0x8a8a96),bm([0,0,1.45],[-1.4,-5.7,1.45],.15,0x8a8a96),bm([0,0,1.45],[1.4,-5.7,1.45],.15,0x8a8a96),[box(.5,1.7,.5),0xffc23d,Mx(5.45,-5.0,0)],[box(.5,1.7,.5),0xffc23d,Mx(-5.45,-5.0,0)],[new THREE.ConeGeometry(.45,.8,4),0xe8433f,Mx(5.45,-3.8,0)],[new THREE.ConeGeometry(.45,.8,4),0xe8433f,Mx(-5.45,-3.8,0)]];
 for(let k=-3;k<=3;k++)P.push([box(.45,.5,2.7),0x6b4528,Mx(k*1.3,-5.45,0)]);
 part(P,pv);for(let k=-3;k<=3;k++)for(const z of [-.65,.65])seat(pv,k*1.3,-5.2,z,Math.PI/2,.92);
 let A=0,ph=0;g.userData.anim=(dt,on)=>{A=on?Math.min(1.2,A+dt*.11):Math.max(0,A-dt*.22);ph+=dt*1.12;pv.rotation.z=A*Math.sin(ph);};
 return g;}
function mkTower(){const g=new THREE.Group(),HT=30;
 const L=[[cyl(3.6,3.9,.6,18),0xe8dcc5,Mx(0,.3,0)],[box(1.3,HT,1.3),0xf3f3f3,Mx(0,HT/2,0)],[cyl(1.5,1.1,1.6,12),0xe8433f,Mx(0,HT+.8,0)],[cyl(.05,.05,2.4,4),INK,Mx(0,HT+2.6,0)]];
 for(let y=3;y<HT;y+=4)L.push([box(1.36,.7,1.36),0xe8433f,Mx(0,y,0)]);
 part(L,g);
 const light=mesh(sph(.28),M(0xff3333,{e:0xff0000,ei:1.2}),0,HT+3.9,0,g,false);
 const car=new THREE.Group();car.position.y=1.4;g.add(car);
 const C=[[cyl(2.25,2.25,.9,16),0x3a86ff,Mx(0,0,0)],[cyl(2.65,2.65,.16,16),0xffc23d,Mx(0,-.5,0)]];
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2;C.push([box(.6,1.0,.25),0x2a2140,Mx(Math.cos(a)*2.4,.1,Math.sin(a)*2.4,Math.PI/2-a)]);}
 part(C,car);for(let k=0;k<12;k++){const a=k/12*Math.PI*2;seat(car,Math.cos(a)*2.62,-.25,Math.sin(a)*2.62,Math.atan2(Math.cos(a),Math.sin(a)),.95);}
 let tt=0;g.userData.anim=(dt,on,o)=>{tt+=dt;light.visible=(tt%1.2)<.6;const t=on&&o?o.runT:99;let y=1.4;
  if(t<9){const u=t/9;y=1.4+26*u*u*(3-2*u);}else if(t<11)y=27.4;else if(t<12.3){const f=t-11;y=27.4-4.9*f*f;}else if(t<15){const yb=27.4-4.9*1.69,u=(t-12.3)/2.7;y=yb+(1.4-yb)*u*u*(3-2*u);}
  car.position.y+=(y-car.position.y)*Math.min(1,dt*12);};
 return g;}
function mkRideGate(name,col){const g=new THREE.Group();
 part([[box(.32,3.1,.32),INK,Mx(-1.65,1.55,0)],[box(.32,3.1,.32),INK,Mx(1.65,1.55,0)],[box(3.7,.3,.42),col,Mx(0,3.15,0)],[box(.12,1.0,.9),0xb0b0b8,Mx(-.9,.55,0)],[box(.12,1.0,.9),0xb0b0b8,Mx(.9,.55,0)],[cyl(.06,.06,1.0,6),INK,Mx(0,.5,0)]],g);
 const sm=new THREE.MeshStandardMaterial({map:signTex(name,css(col)),roughness:.6});
 mesh(new THREE.PlaneGeometry(3.4,.85),sm,0,3.9,.02,g,false);const b=mesh(new THREE.PlaneGeometry(3.4,.85),sm,0,3.9,-.02,g,false);b.rotation.y=Math.PI;
 return g;}

/* ================= stalls ================= */
const STALLS={
 falafel:{n:'דוכן פלאפל',e:'🥙',cost:350,price:9,unit:3,kind:'food',sign:'פלאפל',col:0xf59e0b,item:'פלאפל',val:10},
 pizza:{n:'פיצרייה',e:'🍕',cost:400,price:10,unit:3.5,kind:'food',sign:'פיצה',col:0xe8433f,item:'פיצה',val:11},
 icecream:{n:'גלידרייה',e:'🍦',cost:300,price:6,unit:2,kind:'snack',sign:'גלידה',col:0xff6fa8,item:'גלידה',val:7},
 popcorn:{n:'פופקורן',e:'🍿',cost:280,price:5,unit:1.2,kind:'snack',sign:'פופקורן',col:0xffc23d,item:'פופקורן',val:6},
 drinks:{n:'שתייה קרה',e:'🥤',cost:300,price:5,unit:1.2,kind:'drink',sign:'שתייה',col:0x3a86ff,item:'שתייה',val:6},
 balloons:{n:'בלונים',e:'🎈',cost:250,price:4,unit:1,kind:'balloon',sign:'בלונים',col:0x8f5cf7,item:'בלון',val:5},
 info:{n:'מודיעין ומפות',e:'🗺️',cost:300,price:3,unit:.5,kind:'map',sign:'מודיעין',col:0x14b8a6,item:'מפה',val:4},
 toilets:{n:'שירותים',e:'🚻',cost:450,price:0,unit:0,kind:'toilet',sign:'שירותים',col:0x64748b,item:'שירותים',val:2},
};
function mkStall(key){const d=STALLS[key],g=new THREE.Group(),col=d.col;
 if(key==='toilets'){part([[box(3.3,.2,3.3),0xd8d0c0,Mx(0,.1,0)],[box(3,2.6,2.6),0xbcd4ee,Mx(0,1.5,-.2)],[box(3.3,.3,2.9),0x3a5a8a,Mx(0,2.95,-.2)],[box(.8,1.7,.06),0x3a5a8a,Mx(-.7,1.05,1.12)],[box(.8,1.7,.06),0xb05a7a,Mx(.7,1.05,1.12)]],g);}
 else if(key==='info'){part([[box(3.3,.2,3.3),0xd8d0c0,Mx(0,.1,0)],[cyl(1.3,1.3,2.3,10),CREAM,Mx(0,1.35,0)],[cyl(1.45,1.45,1.0,10),col,Mx(0,.7,0)],[box(1.6,.1,.8),0xffffff,Mx(0,1.25,1.3)]],g);mesh(new THREE.ConeGeometry(1.9,1.4,10),TM(stripeTex(css(col),'#fff3dc',10)),0,3.2,0,g);}
 else{const L=[[box(3.3,.2,3.3),0xd8d0c0,Mx(0,.1,0)],[box(2.9,2.3,2.2),0xfff7e8,Mx(0,1.35,-.35)],[box(3.0,1.05,.45),col,Mx(0,.62,.95)],[box(3.0,.12,.6),0xf5f5f5,Mx(0,1.2,.95)],[box(3.1,.22,2.5),col,Mx(0,2.6,-.3)]];
  const ic=key==='drinks'?[0x3a86ff,0xe8433f,0x25a866]:key==='icecream'?[0xff8fb1,0xfff3dc,0x8b5a2b]:key==='popcorn'?[0xfff3dc,0xffe08a,0xfff3dc]:key==='balloons'?[0xe8433f,0xffc23d,0x3a86ff]:[0xd9a066,0xc98a4a,0x7bbf5a];
  for(let k=0;k<3;k++)L.push(key==='balloons'?[sph(.3),ic[k],Mx(-.8+k*.8,2.0,.95)]:[cyl(.16,.13,.34,8),ic[k],Mx(-.8+k*.8,1.43,.95)]);
  part(L,g);const aw=mesh(box(3.2,.08,1.5),TM(stripeTex(css(col),'#ffffff',10)),0,2.45,1.25,g);aw.rotation.x=.38;}
 const sm=new THREE.MeshStandardMaterial({map:signTex(d.sign,css(col)),roughness:.6});
 const y=key==='info'?4.25:3.35;mesh(new THREE.PlaneGeometry(2.8,.7),sm,0,y,.35,g,false);const b=mesh(new THREE.PlaneGeometry(2.8,.7),sm,0,y,.33,g,false);b.rotation.y=Math.PI;
 part([[box(2.9,.72,.06),INK,Mx(0,y,.34)],[box(.08,.5,.08),INK,Mx(-1,y-.6,.34)],[box(.08,.5,.08),INK,Mx(1,y-.6,.34)]],g);
 return g;}
function mkScenGhost(key){if(key==='fountain')return makeGhost(mkFountain());if(TREES[key])return mkTreeGhost(key);return makeGhost(new THREE.Mesh(GEO[key],ghostOK));}
