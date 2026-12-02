
/* ================= zoo: animals ================= */
const ZT={
 zebra:canvasTex(128,128,(x,w,h)=>{x.fillStyle='#f3f0e8';x.fillRect(0,0,w,h);x.fillStyle='#1c1c1c';for(let k=0;k<14;k++){const y0=k*9.4;x.beginPath();x.moveTo(0,y0);for(let xx=0;xx<=w;xx+=8)x.lineTo(xx,y0+Math.sin(xx*.08+k)*3);for(let xx=w;xx>=0;xx-=8)x.lineTo(xx,y0+4.4+Math.sin(xx*.08+k)*3);x.fill();}}),
 giraffe:canvasTex(128,128,(x,w,h)=>{x.fillStyle='#f0dcae';x.fillRect(0,0,w,h);const r=seeded(4);for(let gy=0;gy<6;gy++)for(let gx=0;gx<6;gx++){const cx=gx*22+(gy%2)*11+r()*4,cy=gy*22+r()*4;x.fillStyle=`hsl(${24+r()*10},${55+r()*15}%,${32+r()*10}%)`;x.beginPath();for(let a=0;a<6;a++){const an=a/6*6.283+r()*.4,rr=8+r()*3;x.lineTo(cx+Math.cos(an)*rr,cy+Math.sin(an)*rr);}x.fill();}}),
};
function capsule(r,len,c,tex){const geo=new THREE.CapsuleGeometry(r,len,6,12);geo.rotateX(Math.PI/2);const m=tex?new THREE.Mesh(geo,TM(tex)):new THREE.Mesh(vc([[geo,c]]),VCM);m.castShadow=true;return m;}
function legs4(g,c,xs,zs,y,len,r,hoof){const L=[];for(const x of [xs,-xs])for(const z of [zs,-zs]){const p=new THREE.Group();p.position.set(x,y,z);g.add(p);part([[cyl(r,r*.8,len,7),c,Mx(0,-len/2,0)],...(hoof?[[cyl(r*.85,r*.9,.1,7),hoof,Mx(0,-len+.05,0)]]:[])],p);L.push(p);}return L;}
function aElephant(){const g=new THREE.Group(),c=0x8e8e98,b=capsule(.95,1.3,c);b.position.y=1.85;g.add(b);const legs=legs4(g,c,.55,.75,1.35,1.35,.3,0xd9d2c8);
 const H=new THREE.Group();H.position.set(0,2.3,1.6);g.add(H);
 part([[sph(.72,10,8),c,Mx(0,0,0)],[cyl(.72,.72,.06,12),0x7e7e88,Mx(.62,-.05,-.12,0,1,1.1,1,0,Math.PI/2)],[cyl(.72,.72,.06,12),0x7e7e88,Mx(-.62,-.05,-.12,0,1,1.1,1,0,Math.PI/2)],[cyl(.24,.18,.8,8),c,Mx(0,-.45,.55,0,1,1,1,.45)],[cyl(.18,.12,.75,8),c,Mx(0,-1.05,.78,0,1,1,1,.12)],[cyl(.12,.09,.4,6),c,Mx(0,-1.45,.88,0,1,1,1,-.4)],
  [new THREE.ConeGeometry(.08,.6,6),0xf5f0e0,Mx(.28,-.42,.5,0,1,1,1,2.0)],[new THREE.ConeGeometry(.08,.6,6),0xf5f0e0,Mx(-.28,-.42,.5,0,1,1,1,2.0)],[sph(.06,5,4),0x111111,Mx(.36,.15,.52)],[sph(.06,5,4),0x111111,Mx(-.36,.15,.52)]],H);
 part([[cyl(.04,.02,.9,4),c,Mx(0,1.65,-1.95,0,1,1,1,-.35)]],g);return {g,legs,head:H,sp:.7};}
function aGiraffe(){const g=new THREE.Group(),c=0xd9a95a,b=capsule(.48,1.0,c,ZT.giraffe);b.position.y=2.15;g.add(b);const legs=legs4(g,0xe0c28a,.3,.55,2.0,2.0,.11,0x3a2a1a);
 const nk=new THREE.Mesh(cyl(.16,.27,2.4,8),TM(ZT.giraffe));nk.position.set(0,3.3,.95);nk.rotation.x=.42;nk.castShadow=true;g.add(nk);
 const H=new THREE.Group();H.position.set(0,4.45,1.45);g.add(H);part([[box(.32,.36,.75),c,Mx(0,0,.15)],[cyl(.035,.04,.3,5),0x5a3a1a,Mx(.1,.3,-.05)],[cyl(.035,.04,.3,5),0x5a3a1a,Mx(-.1,.3,-.05)],[sph(.06,5,4),0x3a2a1a,Mx(.1,.46,-.05)],[sph(.06,5,4),0x3a2a1a,Mx(-.1,.46,-.05)],[box(.25,.08,.15),c,Mx(.22,.18,-.1)],[box(.25,.08,.15),c,Mx(-.22,.18,-.1)],[sph(.04,5,4),0x111111,Mx(.15,.08,.2)],[sph(.04,5,4),0x111111,Mx(-.15,.08,.2)]],H);
 part([[cyl(.03,.02,.9,4),c,Mx(0,1.95,-1.05,0,1,1,1,-.2)]],g);return {g,legs,head:H,sp:.8};}
function aLion(mane){const g=new THREE.Group(),c=0xd4a35a,b=capsule(.42,.9,c);b.position.y=1.0;g.add(b);const legs=legs4(g,c,.25,.48,.85,.85,.1,0xc4934a);
 const H=new THREE.Group();H.position.set(0,1.3,.95);g.add(H);part([[sph(.3,10,8),c,Mx(0,0,.1)],[box(.24,.18,.22),0xe0b878,Mx(0,-.08,.32)],[sph(.045,5,4),0x2a1a0a,Mx(0,-.02,.44)],[sph(.05,5,4),0x111111,Mx(.12,.08,.33)],[sph(.05,5,4),0x111111,Mx(-.12,.08,.33)],[sph(.08,5,4),c,Mx(.2,.25,0)],[sph(.08,5,4),c,Mx(-.2,.25,0)],...(mane?[[sph(.48,10,8),0x8a5a2a,Mx(0,0,-.08,0,1,1,.8)]]:[])],H);
 part([[cyl(.03,.02,.9,4),c,Mx(0,.9,-1.05,0,1,1,1,-.9)],[sph(.08,5,4),0x6a4a2a,Mx(0,.62,-1.42)]],g);return {g,legs,head:H,sp:.9};}
function aZebra(){const g=new THREE.Group(),b=capsule(.4,.95,0xeeeeee,ZT.zebra);b.position.y=1.2;g.add(b);const legs=legs4(g,0xeeeeee,.22,.5,1.05,1.05,.08,0x222222);
 const nk=new THREE.Mesh(cyl(.14,.22,.9,8),TM(ZT.zebra));nk.position.set(0,1.7,.75);nk.rotation.x=.6;nk.castShadow=true;g.add(nk);
 const H=new THREE.Group();H.position.set(0,2.05,1.05);g.add(H);part([[box(.24,.28,.62),0xeeeeee,Mx(0,0,.18,0,1,1,1,.35)],[box(.2,.2,.2),0x222222,Mx(0,-.12,.45,0,1,1,1,.35)],[box(.05,.22,.12),0x222222,Mx(.08,.24,-.08)],[box(.05,.22,.12),0x222222,Mx(-.08,.24,-.08)],[sph(.04,5,4),0x111111,Mx(.12,.06,.12)],[sph(.04,5,4),0x111111,Mx(-.12,.06,.12)],[box(.06,.18,.7),0x222222,Mx(0,.05,-.45,0,1,1,1,.6)]],H);
 part([[cyl(.03,.02,.7,4),0x222222,Mx(0,1.1,-1.1,0,1,1,1,-.4)]],g);return {g,legs,head:H,sp:1.0};}
function aBear(){const g=new THREE.Group(),c=0x6b4a30,b=capsule(.6,.8,c);b.position.y=1.05;g.add(b);const legs=legs4(g,c,.32,.48,.75,.75,.16,0x4a3220);
 const H=new THREE.Group();H.position.set(0,1.35,.95);g.add(H);part([[sph(.4,10,8),c,Mx(0,0,0)],[box(.24,.2,.3),0x8a6a4a,Mx(0,-.08,.36)],[sph(.06,5,4),0x111111,Mx(0,-.02,.52)],[sph(.12,6,5),c,Mx(.26,.3,-.05)],[sph(.12,6,5),c,Mx(-.26,.3,-.05)],[sph(.05,5,4),0x111111,Mx(.15,.1,.33)],[sph(.05,5,4),0x111111,Mx(-.15,.1,.33)]],H);return {g,legs,head:H,sp:.7};}
function aPenguin(){const g=new THREE.Group(),b=new THREE.Group();g.add(b);part([[new THREE.CapsuleGeometry(.24,.35,6,12),0x1d1d24,Mx(0,.58,0)],[sph(.21,10,8),0xffffff,Mx(0,.52,.09,0,1,1.4,.7)],[sph(.2,10,8),0x1d1d24,Mx(0,1.02,0)],[new THREE.ConeGeometry(.05,.18,6),0xff9a2a,Mx(0,1.0,.24,0,1,1,1,Math.PI/2)],[sph(.035,5,4),0xffffff,Mx(.08,1.08,.15)],[sph(.035,5,4),0xffffff,Mx(-.08,1.08,.15)],[box(.06,.4,.16),0x1d1d24,Mx(.26,.62,0,0,1,1,1,0,.25)],[box(.06,.4,.16),0x1d1d24,Mx(-.26,.62,0,0,1,1,1,0,-.25)],[box(.12,.05,.18),0xff9a2a,Mx(.09,.03,.06)],[box(.12,.05,.18),0xff9a2a,Mx(-.09,.03,.06)]],b);return {g,legs:[],head:null,sp:.45,body:b,waddle:true};}
function aMonkey(){const g=new THREE.Group(),c=0x7a5030,b=new THREE.Group();g.add(b);part([[new THREE.CapsuleGeometry(.17,.25,4,10),c,Mx(0,.6,0,0,1,1,1,.4)],[sph(.17,10,8),c,Mx(0,.92,.12)],[sph(.11,8,6),0xe0b890,Mx(0,.89,.24,0,1,.9,.6)],[sph(.06,5,4),c,Mx(.16,.96,.1)],[sph(.06,5,4),c,Mx(-.16,.96,.1)],[sph(.03,4,3),0x111111,Mx(.05,.94,.28)],[sph(.03,4,3),0x111111,Mx(-.05,.94,.28)],[cyl(.025,.015,.6,4),c,Mx(0,.55,-.35,0,1,1,1,-1.0)]],b);const legs=legs4(b,c,.12,.12,.45,.45,.05,null);return {g,legs,head:null,sp:.9,body:b,climb:true};}
function aFlamingo(){const g=new THREE.Group(),c=0xff8fb0;part([[sph(.32,10,8),c,Mx(0,1.15,0,0,.8,.75,1.3)],[box(.05,.3,.4),0x1d1d24,Mx(0,1.18,-.35,0,1,1,1,-.4)],[cyl(.04,.05,.55,6),c,Mx(0,1.55,.32,0,1,1,1,-.35)],[cyl(.04,.04,.5,6),c,Mx(0,1.95,.25,0,1,1,1,.4)],[sph(.09,8,6),c,Mx(0,2.2,.38)],[cyl(.035,.02,.22,5),0x1d1d24,Mx(0,2.14,.5,0,1,1,1,2.2)]],g);
 const legs=[];for(const x of [.08,-.08]){const p=new THREE.Group();p.position.set(x,.95,0);g.add(p);part([[cyl(.02,.02,.95,4),0xe06a8a,Mx(0,-.47,0)]],p);legs.push(p);}return {g,legs,head:null,sp:.4};}

/* ================= zoo enclosures ================= */
const ZOO_KINDS={
 elephants:{n:'מתחם הפילים',s:4,mk:aElephant,cnt:3,ground:0xd9c38a,deco:'savanna',cost:6200,price:6,ex:4.6},
 giraffes:{n:'מתחם הג׳ירפות',s:4,mk:aGiraffe,cnt:3,ground:0xd9c38a,deco:'savanna',cost:5600,price:6,ex:4.5},
 lions:{n:'ממלכת האריות',s:3,mk:()=>aLion(Math.random()<.5),cnt:3,ground:0xcdb67a,deco:'rocks',cost:5200,price:6,ex:4.7,fence:0x555566,tall:true},
 zebras:{n:'מתחם הזברות',s:3,mk:aZebra,cnt:4,ground:0x9cbf5a,deco:'savanna',cost:3800,price:5,ex:3.9},
 penguins:{n:'מושבת הפינגווינים',s:3,mk:aPenguin,cnt:8,ground:0xe8f4fb,deco:'ice',cost:4200,price:5,ex:4.4,fence:0x9fd0ff},
 monkeys:{n:'אי הקופים',s:3,mk:aMonkey,cnt:6,ground:0x6a9a4a,deco:'jungle',cost:4000,price:5,ex:4.3},
 bears:{n:'יער הדובים',s:3,mk:aBear,cnt:2,ground:0x7a9a5a,deco:'forest',cost:4600,price:5,ex:4.2,fence:0x555566,tall:true},
 flamingos:{n:'אגם הפלמינגו',s:3,mk:aFlamingo,cnt:7,ground:0x9cbf5a,deco:'pond',cost:3200,price:4,ex:3.6},
};
function mkZoo(key){const Z=ZOO_KINDS[key],g=new THREE.Group(),s=Z.s,E=s*2,F=E-.95,B=F-.9,r=seeded(key.length*17+s);
 const L=[[box(E*2-.1,.14,E*2-.1),0xd8cfb8,Mx(0,.07,0)],[box(F*2,.18,F*2),Z.ground,Mx(0,.1,0)]],fc=Z.fence||0x8b5a2b,fh=Z.tall?2.0:1.2;
 for(let k=-F;k<=F+.01;k+=1)for(const [x,z] of [[k,F],[k,-F],[F,k],[-F,k]])L.push([box(.12,fh,.12),fc,Mx(x,fh/2,z)]);
 for(const y of Z.tall?[.5,1.2,1.9]:[.45,1.05])L.push([box(F*2,.07,.07),fc,Mx(0,y,F)],[box(F*2,.07,.07),fc,Mx(0,y,-F)],[box(.07,.07,F*2),fc,Mx(F,y,0)],[box(.07,.07,F*2),fc,Mx(-F,y,0)]);
 const rock=(x,z,sz,c=0x8a8a90)=>L.push([new THREE.IcosahedronGeometry(sz,0),c,Mx(x,sz*.45,z,r()*6,1,.7,1)]);
 const pond=(x,z,rad)=>{L.push([cyl(rad+.25,rad+.3,.2,20),0x9a948a,Mx(x,.2,z)]);mesh(cyl(rad,rad,.05,20),WATERMAT,x,.32,z,g,false);};
 if(Z.deco==='savanna'){rock(-B*.6,-B*.5,.9);rock(B*.5,-B*.7,.6,0x9a8a70);pond(B*.5,B*.4,1.1);treeMesh(g,'oak',-B*.4,B*.5,.7);}
 else if(Z.deco==='rocks'){rock(-B*.3,-B*.4,1.6,0x9a8a70);rock(B*.4,-B*.2,1.2,0xa8987a);rock(-B*.6,B*.4,.8);L.push([box(2.4,1.2,1.8),0xa8987a,Mx(-B*.3,.6,-B*.4)]);}
 else if(Z.deco==='ice'){mesh(box(F*1.1,.06,F*.9),WATERMAT,0,.24,-F*.35,g,false);L.push([box(F*1.15,.1,F*.95),0x7fb6d6,Mx(0,.15,-F*.35)]);for(let k=0;k<5;k++)L.push([box(rnd(.6,1.2),rnd(.4,1.1),rnd(.6,1.2)),0xf4fbff,Mx(rnd(-B,B),.4,rnd(B*.2,B),r()*3)]);}
 else if(Z.deco==='jungle'){for(const [x,z] of [[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]])L.push([cyl(.08,.08,3.2,6),0x8b5a2b,Mx(x,1.6,z)]);L.push([box(3.2,.12,3.2),0x8b5a2b,Mx(0,2.2,0)],[box(3.2,.08,.08),0x8b5a2b,Mx(0,1.2,1.4)],bm([-1.4,3.1,-1.4],[1.4,3.1,1.4],.04,0xa8844e,4));treeMesh(g,'palm',-B*.7,-B*.6,.5);treeMesh(g,'oak',B*.7,B*.6,.55);}
 else if(Z.deco==='forest'){treeMesh(g,'pine',-B*.6,-B*.6,.6);treeMesh(g,'pine',B*.6,-B*.5,.55);pond(B*.3,B*.4,1.2);rock(-B*.5,B*.5,.9);}
 else if(Z.deco==='pond'){pond(0,0,B*.85);for(let k=0;k<10;k++){const a=r()*6.283,d=B*.95;L.push([cyl(.03,.03,1,4),0x5a8a3a,Mx(Math.cos(a)*d,.6,Math.sin(a)*d)]);}}
 part(L,g);
 const sm=new THREE.MeshStandardMaterial({map:signTex(Z.n,'#25a866'),roughness:.6});mesh(new THREE.PlaneGeometry(3.4,.85),sm,0,fh+.75,F+.12,g,false);part([[box(.12,fh+1.2,.12),0x8b5a2b,Mx(-1.6,(fh+1.2)/2,F+.1)],[box(.12,fh+1.2,.12),0x8b5a2b,Mx(1.6,(fh+1.2)/2,F+.1)]],g);
 const A=[];for(let k=0;k<Z.cnt;k++){const a=Z.mk();const sc=.85+r()*.3;a.g.scale.setScalar(sc);a.x=(r()*2-1)*B;a.z=(r()*2-1)*B;a.h=r()*6.28;a.t=r()*4;a.ph=r()*6;a.idle=true;a.g.position.set(a.x,.18,a.z);g.add(a.g);A.push(a);}
 const R=(F+E)/2,spots=[];for(let i=0;i<24;i++){const p=(i+.5)/24*4,sd=Math.floor(p),f=p-sd,c=-R+f*2*R;spots.push(sd===0?[c,R]:sd===1?[R,-c]:sd===2?[-c,-R]:[-R,c]);}g.userData.spots=spots;g.userData.faceIn=true;
 let t=0;g.userData.anim=(dt)=>{t+=dt;for(const a of A){a.t-=dt;if(a.t<=0){a.tx=(Math.random()*2-1)*B;a.tz=(Math.random()*2-1)*B;a.t=rnd(3,9);a.idle=Math.random()<.4;}
  let mv=false;if(!a.idle){const dx=a.tx-a.x,dz=a.tz-a.z,d=Math.hypot(dx,dz);if(d>.3){let dh=Math.atan2(dx,dz)-a.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));a.h+=clamp(dh,-dt*1.5,dt*1.5);a.x+=Math.sin(a.h)*a.sp*dt;a.z+=Math.cos(a.h)*a.sp*dt;mv=true;a.ph+=dt*a.sp*5;}else a.idle=true;}
  a.x=clamp(a.x,-B,B);a.z=clamp(a.z,-B,B);a.g.position.x=a.x;a.g.position.z=a.z;a.g.rotation.y=a.h;
  a.legs.forEach((l,i)=>l.rotation.x=mv?Math.sin(a.ph+((i===0||i===3)?0:Math.PI))*.45:smooth(l.rotation.x,0,dt*4));
  if(a.head)a.head.rotation.x=smooth(a.head.rotation.x,a.idle?.35+Math.sin(t*.8+a.x)*.1:0,dt*2);
  if(a.waddle&&a.body)a.body.rotation.z=mv?Math.sin(a.ph)*.18:0;if(a.climb&&a.body)a.body.position.y=a.idle?Math.abs(Math.sin(t*2.2+a.x))*.7:0;}};
 return g;}
for(const [k,Z] of Object.entries(ZOO_KINDS))RIDES_MORE['zoo_'+k]={n:Z.n,s:Z.s,cost:Z.cost,price:Z.price,cap:20,dur:30,ex:Z.ex,in:.3,na:0,up:Math.round(Z.cost*.02),mk:()=>mkZoo(k),d:'גן החיות',cat:'zoo',view:true,zoo:true};
Object.assign(RIDES,RIDES_MORE);
for(const [k,c] of [['carousel','family'],['cups','family'],['wheel','family'],['swings','family'],['bumper','family'],['ship','thrill'],['tower','thrill']])RIDES[k].cat=c;
