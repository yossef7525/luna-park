
/* ================= decorations: garden pieces, follies and landmarks ================= */
// Each one stands on a single grass tile. Static ones are drawn as instanced merged geometry; the clock
// tower, windmill and lighthouse are groups of their own because parts of them move. They extend SCEN, so
// placing, removing, saving and park beauty work the same way as for trees and flower beds.
const DC={stone:0xd9d2c3,stone2:0xb3a995,white:0xf6f1e7,cream:0xf1e3c4,brick:0xe2c9a0,red:0xd2463b,red2:0xa8352c,wood:0x9c6434,wood2:0x74482a,ink:0x2a2140,gold:0xffc23d,
 leaf:0x3f8f3a,leaf2:0x55a845,leaf3:0x2f7a35,soil:0x6b4a2f,terra:0xc0703f,glaze:0x3f7fbf,sand:0xe8dcb8,water:0x4aa3df,rock:0x9b9488,rock2:0x857e72};
const DFL=[0xff6fa8,0xffc23d,0xe8433f,0xb07cff,0xffffff,0xff9a3d];
const GLOWMAT=new THREE.MeshBasicMaterial({vertexColors:true});
// a clump of leaves and flowers
function bloom(L,x,y,z,rad,n,seed){const r=seeded(seed);for(let q=0;q<n;q++){const a=r()*6.283,d=Math.sqrt(r())*rad,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;
 L.push([sph(.13,5,4),DC.leaf2,Mx(px,y,pz)],[new THREE.IcosahedronGeometry(.15,0),DFL[(q+seed)%DFL.length],Mx(px,y+.16,pz)]);}}

function gazeboParts(){const L=[],o=Math.PI/8,R=1.5,P=[];
 L.push([new THREE.CylinderGeometry(1.85,1.95,.32,8,1,false,o),DC.stone,Mx(0,.16,0)],[new THREE.CylinderGeometry(1.72,1.72,.08,8,1,false,o),DC.wood,Mx(0,.36,0)],[box(1.3,.16,.4),DC.stone2,Mx(0,.08,1.95)]);
 for(let n=0;n<8;n++){const th=n*Math.PI/4+o;P.push([R*Math.sin(th),R*Math.cos(th)]);}
 for(const [x,z] of P)L.push([cyl(.075,.09,2.4,8),DC.white,Mx(x,1.6,z)],[box(.22,.12,.22),DC.white,Mx(x,.46,z)]);
 for(let n=0;n<8;n++){const [x1,z1]=P[n],[x2,z2]=P[(n+1)%8];L.push(bm([x1,2.72,z1],[x2,2.72,z2],.07,DC.white,6));
  if(n===7)continue; // the entrance
  L.push(bm([x1,1.25,z1],[x2,1.25,z2],.045,DC.white,5),bm([x1,.75,z1],[x2,.75,z2],.03,DC.white,5));
  for(let s=1;s<4;s++){const t=s/4;L.push([box(.04,.8,.04),DC.white,Mx(x1+(x2-x1)*t,.82,z1+(z2-z1)*t)]);}}
 L.push([new THREE.CylinderGeometry(2.05,2.05,.14,8,1,false,o),DC.white,Mx(0,2.86,0)],[new THREE.ConeGeometry(2.2,1.35,8,1,false,o),DC.red,Mx(0,3.6,0)],
  [new THREE.ConeGeometry(.5,.45,8,1,false,o),DC.red2,Mx(0,4.33,0)],[cyl(.025,.025,.5,4),DC.gold,Mx(0,4.5,0)],[sph(.14,8,6),DC.gold,Mx(0,4.62,0)]);
 return L;}

function clockParts(){const L=[];
 L.push([box(2.7,.5,2.7),DC.stone2,Mx(0,.25,0)],[box(2.4,.25,2.4),DC.stone,Mx(0,.62,0)],[box(1.9,6.6,1.9),DC.brick,Mx(0,4.05,0)]);
 for(const sx of [-1,1])for(const sz of [-1,1])L.push([box(.3,6.6,.3),DC.stone,Mx(sx*.95,4.05,sz*.95)]);
 L.push([box(.8,1.5,.08),DC.wood2,Mx(0,1.5,.97)],[cyl(.4,.4,.08,10),DC.wood2,Mx(0,2.25,.97,0,1,1,1,Math.PI/2,0)]);
 for(let f=0;f<4;f++){const a=f*Math.PI/2,s=Math.sin(a),c=Math.cos(a);for(const y of [3.7,5.5])L.push([box(.3,.8,.06),DC.ink,Mx(s*.97,y,c*.97,a)]);}
 L.push([box(2.3,.2,2.3),DC.stone,Mx(0,7.45,0)],[box(2.15,2.0,2.15),DC.white,Mx(0,8.55,0)],[box(2.35,.22,2.35),DC.stone,Mx(0,9.66,0)]);
 for(let f=0;f<4;f++){const a=f*Math.PI/2,s=Math.sin(a),c=Math.cos(a),rx=f%2?0:Math.PI/2,rz=f%2?Math.PI/2:0;
  L.push([cyl(.78,.78,.08,24),DC.ink,Mx(s*1.09,8.55,c*1.09,0,1,1,1,rx,rz)],[cyl(.7,.7,.1,24),DC.cream,Mx(s*1.1,8.55,c*1.1,0,1,1,1,rx,rz)]);
  for(let h=0;h<12;h++){const t=h*Math.PI/6,u=Math.sin(t)*.58,v=Math.cos(t)*.58,sz=h%3?.06:.11;L.push([box(sz,sz,sz),DC.ink,Mx(s*1.16+c*u,8.55+v,c*1.16-s*u)]);}}
 L.push([new THREE.ConeGeometry(1.8,2.3,4),DC.red,Mx(0,10.92,0,Math.PI/4)],[sph(.16,8,6),DC.gold,Mx(0,12.1,0)],[cyl(.03,.03,.8,4),DC.gold,Mx(0,12.4,0)]);
 return L;}
const HANDH=box(.09,.42,.03).translate(0,.19,0),HANDM=box(.06,.6,.03).translate(0,.27,0),HUB=cyl(.06,.06,.1,8).rotateX(Math.PI/2);
function clockAnim(g){const hands=[];
 for(let f=0;f<4;f++){const a=f*Math.PI/2,p=new THREE.Group();p.position.set(Math.sin(a)*1.16,8.55,Math.cos(a)*1.16);p.rotation.y=a;
  const hm=new THREE.Mesh(HANDH,M(DC.ink)),mm=new THREE.Mesh(HANDM,M(DC.ink)),hb=new THREE.Mesh(HUB,M(DC.gold));hm.position.z=.03;mm.position.z=.06;hb.position.z=.05;p.add(hm,mm,hb);g.add(p);hands.push([hm,mm]);}
 g.userData.tick=()=>{const d=new Date(),m=d.getMinutes()+d.getSeconds()/60,h=d.getHours()%12+m/60;for(const [hm,mm] of hands){hm.rotation.z=-h/12*6.283;mm.rotation.z=-m/60*6.283;}};}

function windmillParts(){const L=[],o=Math.PI/8,r=y=>1.45-(y-.35)/5.6*.45,fc=y=>r(y)*Math.cos(o);
 L.push([cyl(1.75,1.85,.35,10),DC.stone2,Mx(0,.17,0)],[new THREE.CylinderGeometry(1.0,1.45,5.6,8,1,false,o),DC.cream,Mx(0,3.15,0)]);
 for(const y of [1.7,3.6])L.push([new THREE.CylinderGeometry(r(y)+.04,r(y)+.04,.14,8,1,false,o),DC.wood2,Mx(0,y,0)]);
 L.push([box(.7,1.3,.1),DC.wood2,Mx(0,1.0,fc(1.0)+.02)],[box(.45,.6,.08),DC.ink,Mx(0,2.9,fc(2.9)+.02)],[box(.4,.55,.08),DC.ink,Mx(0,4.6,fc(4.6)+.02)]);
 for(const a of [Math.PI/2,-Math.PI/2])L.push([box(.42,.55,.08),DC.ink,Mx(Math.sin(a)*(fc(3.2)+.02),3.2,0,a)]);
 L.push([new THREE.CylinderGeometry(1.4,1.4,.12,8,1,false,o),DC.wood,Mx(0,4.05,0)]);
 for(let n=0;n<8;n++){const th=n*Math.PI/4+o;L.push([box(.06,.6,.06),DC.wood2,Mx(Math.sin(th)*1.33,4.35,Math.cos(th)*1.33)]);}
 L.push([new THREE.ConeGeometry(1.35,1.6,8,1,false,o),DC.red,Mx(0,6.75,0)],[sph(.12,8,6),DC.gold,Mx(0,7.6,0)],[cyl(.2,.2,.7,8),DC.wood2,Mx(0,5.4,1.15,0,1,1,1,Math.PI/2,0)]);
 return L;}
const BLADES=(()=>{const L=[];for(let q=0;q<4;q++){const a=q*Math.PI/2,ca=Math.cos(a),sa=Math.sin(a),at=(x,y)=>[x*ca-y*sa,x*sa+y*ca];
 const sp=at(0,1.85);L.push([box(.16,3.4,.12),DC.wood2,Mx(sp[0],sp[1],0,0,1,1,1,0,a)]);
 const sl=at(.52,2.15);L.push([box(.82,2.7,.05),DC.white,Mx(sl[0],sl[1],.05,0,1,1,1,0,a)]);
 for(let b=0;b<5;b++){const bp=at(.52,1.0+b*.58);L.push([box(.9,.05,.08),DC.wood2,Mx(bp[0],bp[1],.08,0,1,1,1,0,a)]);}}
 L.push([cyl(.28,.28,.3,10),DC.wood2,Mx(0,0,0,0,1,1,1,Math.PI/2,0)]);return vc(L);})();
function windmillAnim(g){const b=new THREE.Mesh(BLADES,VCM);b.castShadow=true;b.position.set(0,5.4,1.55);g.add(b);g.userData.tick=t=>{b.rotation.z=-t*.9;};}

function lighthouseParts(glow){const L=[],r=y=>1.25-(y-.6)/8*.42;
 L.push([new THREE.DodecahedronGeometry(1.0,0),DC.rock,Mx(-1.1,.3,.9,0,1,.5,1)],[new THREE.DodecahedronGeometry(.8,0),DC.rock2,Mx(1.2,.25,-.8,0,1,.55,1)],[cyl(1.65,1.85,.6,12),DC.stone2,Mx(0,.3,0)]);
 for(let b=0;b<4;b++){const y0=.6+b*2,y1=y0+2;L.push([cyl(r(y1),r(y0),2,14),b%2?DC.white:DC.red,Mx(0,(y0+y1)/2,0)]);}
 L.push([box(.6,1.1,.1),DC.ink,Mx(0,1.2,r(1.2)+.02)]);for(const y of [3.6,5.7])L.push([box(.32,.5,.08),DC.ink,Mx(0,y,r(y)+.03)]);
 L.push([cyl(1.15,1.0,.18,14),DC.ink,Mx(0,8.7,0)]);
 for(let q=0;q<14;q++){const a=q/14*6.283;L.push([box(.04,.5,.04),DC.ink,Mx(Math.sin(a)*1.08,9.05,Math.cos(a)*1.08)]);}
 L.push([cyl(1.1,1.1,.05,14,true),DC.ink,Mx(0,9.3,0)]);
 for(let q=0;q<6;q++){const a=q/6*6.283;L.push([box(.06,1.1,.06),DC.ink,Mx(Math.sin(a)*.63,9.35,Math.cos(a)*.63)]);}
 L.push([new THREE.ConeGeometry(.8,.85,12),DC.red,Mx(0,10.33,0)],[sph(.12,8,6),DC.gold,Mx(0,10.82,0)]);
 if(glow)glow.push([cyl(.6,.6,1.0,12),0xfff2b3,Mx(0,9.35,0)]);
 return L;}
const BEAMGEO=new THREE.ConeGeometry(1.3,8,14,1,true).rotateZ(Math.PI/2).translate(4,0,0);
const BEAMMAT=new THREE.MeshBasicMaterial({color:0xfff2a8,transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
function lighthouseAnim(g,still){if(still)return;const b=new THREE.Group();b.position.y=9.35;for(const a of [0,Math.PI]){const m=new THREE.Mesh(BEAMGEO,BEAMMAT);m.rotation.y=a;b.add(m);}g.add(b);g.userData.tick=t=>{b.rotation.y=t*.9;};}

function farchParts(){const L=[];
 for(const s of [-1,1]){L.push([box(.7,.45,.7),DC.terra,Mx(s*1.45,.22,0)],[box(.6,.08,.6),DC.soil,Mx(s*1.45,.46,0)]);
  for(const dz of [-.14,.14])L.push([box(.1,2.5,.1),DC.white,Mx(s*1.45,1.7,dz)]);
  for(let y=.7;y<2.9;y+=.38)L.push([box(.06,.06,.36),DC.white,Mx(s*1.45,y,0)]);
  for(let y=.9;y<2.9;y+=.45)L.push([sph(.17,6,5),DC.leaf2,Mx(s*1.45,y,.12)],[new THREE.IcosahedronGeometry(.11,0),DFL[Math.round(y*10)%DFL.length],Mx(s*1.45,y+.1,.2)]);
  bloom(L,s*1.45,.55,0,.25,4,s>0?3:5);}
 for(const dz of [-.14,.14])L.push([new THREE.TorusGeometry(1.45,.09,6,16,Math.PI),DC.white,Mx(0,2.95,dz)]);
 for(let q=0;q<=16;q++){const a=q/16*Math.PI,x=Math.cos(a)*1.45,y=2.95+Math.sin(a)*1.45;L.push([sph(.2,6,5),q%2?DC.leaf:DC.leaf2,Mx(x,y,0)],[new THREE.IcosahedronGeometry(.13,0),DFL[q%DFL.length],Mx(x+.05,y+.12,(q%3-1)*.15)]);}
 return L;}

function topiaryParts(){const L=[];
 L.push([box(1.0,.75,1.0),DC.terra,Mx(0,.37,0)],[box(1.12,.12,1.12),0xa85f33,Mx(0,.78,0)],[cyl(.07,.08,.6,6),DC.wood2,Mx(0,1.05,0)]);
 L.push([sph(.62,10,8),DC.leaf3,Mx(0,1.55,0)],[sph(.45,10,8),DC.leaf,Mx(0,2.35,0)],[sph(.28,8,6),DC.leaf2,Mx(0,2.95,0)]);
 for(const [x,z] of [[-1.3,.9],[1.3,-.9]])L.push([cyl(.42,.32,.6,10),DC.cream,Mx(x,.3,z)],[cyl(.45,.45,.08,10),0xd8c9a6,Mx(x,.62,z)],[new THREE.ConeGeometry(.42,1.5,10),DC.leaf3,Mx(x,1.4,z)]);
 for(const [x,z] of [[1.25,1.0],[-1.25,-1.0]])L.push([cyl(.32,.28,.45,10),DC.terra,Mx(x,.22,z)],[sph(.4,8,6),DC.leaf,Mx(x,.75,z)]);
 return L;}

function topelParts(){const L=[],G1=DC.leaf3,G2=DC.leaf;
 L.push([box(3.2,.45,1.9),0x3f8f3a,Mx(0,.22,0)],[sph(.9,10,8),G1,Mx(-.2,1.75,0,0,1.25,.95,.9)]);
 for(const [x,z] of [[-.85,-.45],[-.85,.45],[.4,-.45],[.4,.45]])L.push([cyl(.27,.3,1.1,8),G1,Mx(x,.95,z)]);
 L.push([sph(.62,10,8),G2,Mx(1.05,2.25,0)]);for(const s of [-1,1])L.push([sph(.55,8,6),G2,Mx(.9,2.25,s*.55,0,.35,1,1)]);
 const tr=[[1.55,2.1,0],[1.78,1.72,0],[1.88,1.32,0],[1.86,.98,0],[1.68,.76,0]];
 for(let q=1;q<tr.length;q++){const rr=.2-q*.02;L.push(bm(tr[q-1],tr[q],rr,G2,7),[sph(rr,7,5),G2,Mx(...tr[q])]);}
 L.push(bm([-1.3,1.85,0],[-1.55,1.25,0],.05,G1,5),[sph(.1,6,5),G2,Mx(-1.56,1.2,0)]);
 bloom(L,0,.48,0,1.3,8,9);return L;}

function plantersParts(){const L=[];
 const pot=(x,z,r,h,col,seed)=>{L.push([cyl(r,r*.78,h,12),col,Mx(x,h/2,z)],[cyl(r*1.06,r*1.06,.1,12),col,Mx(x,h-.02,z)],[cyl(r*.92,r*.92,.06,12),DC.soil,Mx(x,h-.04,z)]);bloom(L,x,h+.08,z,r*.75,Math.round(r*14),seed);};
 pot(-.9,-.6,.75,.9,DC.terra,2);pot(.9,-.3,.55,.65,DC.glaze,4);pot(.1,1.0,.5,1.1,DC.cream,6);pot(1.3,1.2,.32,.45,DC.terra,8);
 return L;}

function rocksParts(){const L=[],r=seeded(17);
 L.push([cyl(1.85,1.9,.08,20),DC.sand,Mx(0,.04,0)]);
 for(const rad of [.6,.85,1.1])L.push([new THREE.TorusGeometry(rad,.025,3,28),0xcfc19b,Mx(.6,.09,.5,0,1,1,1,Math.PI/2,0)]);
 for(const [x,z,s,sy,c] of [[.6,.5,.55,.8,DC.rock],[-.9,-.6,.7,.6,DC.rock2],[.1,1.35,.32,.7,DC.rock],[1.1,-.4,.28,.6,DC.rock2]])L.push([new THREE.DodecahedronGeometry(s,0),c,Mx(x,s*sy*.6,z,r()*3,1,sy,1)]);
 L.push([cyl(.55,.55,.04,16),DC.water,Mx(-1.0,.1,.85)]);
 for(let q=0;q<12;q++){const a=r()*6.283,d=.9+r()*.8;L.push([new THREE.ConeGeometry(.06,.45+r()*.3,4),DC.leaf2,Mx(Math.cos(a)*d*.9,.3,Math.sin(a)*d*.9)]);}
 // a stone lantern
 L.push([box(.5,.15,.5),DC.stone,Mx(1.3,.15,-1.2)],[cyl(.09,.11,.6,6),DC.stone,Mx(1.3,.52,-1.2)],[box(.42,.34,.42),DC.stone,Mx(1.3,.98,-1.2)],[box(.26,.18,.44),0x5a5248,Mx(1.3,.98,-1.2)],[new THREE.ConeGeometry(.42,.35,4),DC.stone2,Mx(1.3,1.32,-1.2,Math.PI/4)]);
 return L;}

function flagsParts(){const L=[],cols=[[DC.red,DC.white],[DC.gold,DC.ink],[0x3a86ff,DC.white]];
 [[-1.2,-.6,6.2],[0,.6,7.0],[1.2,-.6,6.2]].forEach(([x,z,h],q)=>{L.push([box(.5,.25,.5),DC.stone,Mx(x,.12,z)],[cyl(.045,.06,h,6),DC.white,Mx(x,.25+h/2,z)],[sph(.1,8,6),DC.gold,Mx(x,.3+h,z)]);
  const [c1,c2]=cols[q];L.push([box(.6,.75,.03),c1,Mx(x+.33,h-.2,z,-.15)],[box(.6,.75,.03),c2,Mx(x+.9,h-.25,z+.09,.25)]);});
 return L;}

function lanternsParts(glow){const L=[],NS=9,pt=t=>[-1.7+3.4*t,3.3-Math.sin(Math.PI*t)*.75,0],LC=[0xff5a5a,0xffc23d,0x7fd3ff,0xff8fd0,0x9dff8a];
 for(const s of [-1,1])L.push([box(.5,.2,.5),DC.stone,Mx(s*1.7,.1,0)],[box(.14,3.3,.14),DC.wood2,Mx(s*1.7,1.85,0)],[box(.5,.08,.08),DC.wood2,Mx(s*1.7,3.35,0)]);
 for(let q=0;q<NS;q++)L.push(bm(pt(q/NS),pt((q+1)/NS),.018,DC.ink,4));
 for(let q=1;q<NS;q++){const [x,y]=pt(q/NS);L.push(bm([x,y,0],[x,y-.18,0],.012,DC.ink,3),[cyl(.07,.07,.05,6),DC.ink,Mx(x,y-.15,0)]);if(glow)glow.push([sph(.17,8,6),LC[q%LC.length],Mx(x,y-.33,0,0,1,1.25,1)]);}
 return L;}

function fbridgeParts(){const L=[],r=seeded(29);
 L.push([cyl(1.55,1.55,.05,22),DC.water,Mx(0,.05,0,0,1,1,.6)]);
 for(let q=0;q<22;q++){const a=q/22*6.283;L.push([new THREE.DodecahedronGeometry(.16+r()*.08,0),q%2?DC.rock:DC.rock2,Mx(Math.cos(a)*1.62,.1,Math.sin(a)*1.0)]);}
 for(const [x,z] of [[-.9,.25],[.7,-.35],[1.0,.2]])L.push([cyl(.16,.16,.02,8),DC.leaf2,Mx(x,.09,z)]);
 const NS=10,P=q=>[-1.85+3.7*q/NS,.28+Math.sin(Math.PI*q/NS)*.62];
 for(let q=0;q<NS;q++){const [z0,y0]=P(q),[z1,y1]=P(q+1);L.push([box(1.1,.08,Math.hypot(z1-z0,y1-y0)+.02),DC.wood,Mx(0,(y0+y1)/2,(z0+z1)/2,0,1,1,1,-Math.atan2(y1-y0,z1-z0),0)]);}
 for(const s of [-1,1]){for(let q=0;q<=NS;q+=2){const [z,y]=P(q);L.push([box(.09,.62,.09),DC.red,Mx(s*.52,y+.3,z)]);}
  for(let q=0;q<NS;q++){const [z0,y0]=P(q),[z1,y1]=P(q+1);L.push(bm([s*.52,y0+.62,z0],[s*.52,y1+.62,z1],.04,DC.red,5));}}
 return L;}

function mushParts(){const L=[];
 [[-.8,-.5,2.1,.95,DC.red],[.9,.3,1.4,.7,0xff8a1f],[-.1,1.1,.9,.5,DC.red],[1.1,-1.1,.7,.42,0xb07cff]].forEach(([x,z,h,r,c],q)=>{
  L.push([cyl(r*.32,r*.42,h,10),DC.cream,Mx(x,h/2,z)],[new THREE.SphereGeometry(r,14,8,0,Math.PI*2,0,Math.PI*.5),c,Mx(x,h-.05,z,0,1,.75,1)],[cyl(r*.98,r*.98,.06,14),0xf3e6c8,Mx(x,h-.05,z)]);
  const rr=seeded(q*7+3);for(let d=0;d<6;d++){const a=rr()*6.283,ph=(.25+rr()*.5)*1.4;L.push([sph(r*.12,6,4),DC.white,Mx(x+Math.cos(a)*Math.sin(ph)*r*.95,h-.05+Math.cos(ph)*r*.75,z+Math.sin(a)*Math.sin(ph)*r*.95,0,1,.5,1)]);}});
 bloom(L,0,.12,0,1.6,8,11);return L;}

function bclusterParts(){const L=[],cols=[0xe8433f,0xffc23d,0x3a86ff,0xff6fa8,0x25a866,0x8f5cf7,0xff8a1f],r=seeded(23);
 L.push([box(.6,.35,.6),DC.ink,Mx(0,.17,0)],[box(.66,.08,.66),DC.gold,Mx(0,.36,0)]);
 for(let q=0;q<9;q++){const a=q/9*6.283+r()*.4,d=.35+r()*.7,x=Math.cos(a)*d,z=Math.sin(a)*d,y=2.6+r()*1.3,c=cols[q%cols.length];
  L.push(bm([0,.4,0],[x,y-.5,z],.012,0xe8e8e8,3),[sph(.42,10,8),c,Mx(x,y,z,0,1,1.18,1)],[new THREE.ConeGeometry(.07,.12,6),c,Mx(x,y-.52,z,0,1,1,1,Math.PI,0)]);}
 return L;}

// the order of the keys is saved in parks: add new ones at the end only
const DECOR={
 gazebo:{n:_t('ביתן גן','Garden Gazebo'),cost:280,b:7,clear:5,g:'build',big:1,mk:gazeboParts},
 clock:{n:_t('מגדל שעון','Clock Tower'),cost:520,b:10,clear:13,g:'build',big:1,mk:clockParts,anim:clockAnim},
 windmill:{n:_t('טחנת רוח','Windmill'),cost:450,b:9,clear:9,g:'build',big:1,mk:windmillParts,anim:windmillAnim},
 lighthouse:{n:_t('מגדלור','Lighthouse'),cost:560,b:10,clear:11,g:'build',big:1,mk:lighthouseParts,anim:lighthouseAnim},
 farch:{n:_t('קשת פרחים','Flower Arch'),cost:120,b:5,clear:5,g:'deco',mk:farchParts},
 topiary:{n:_t('שיחים מעוצבים','Topiary Shrubs'),cost:70,b:3,clear:4,g:'plants',mk:topiaryParts},
 topel:{n:_t('שיח בצורת פיל','Elephant Topiary'),cost:160,b:5,clear:3,g:'plants',mk:topelParts},
 planters:{n:_t('עציצי פרחים','Flower Planters'),cost:45,b:3,clear:2,g:'plants',mk:plantersParts},
 rocks:{n:_t('גן סלעים','Rock Garden'),cost:90,b:4,clear:2,g:'plants',mk:rocksParts},
 flags:{n:_t('תורני דגלים','Flagpoles'),cost:85,b:3,clear:8,g:'deco',mk:flagsParts},
 lanterns:{n:_t('שרשרת פנסים','Hanging Lanterns'),cost:110,b:4,clear:4,g:'deco',mk:lanternsParts},
 fbridge:{n:_t('גשרון נוי','Garden Bridge'),cost:220,b:6,clear:2,g:'deco',big:1,mk:fbridgeParts},
 mush:{n:_t('פטריות ענק','Giant Mushrooms'),cost:90,b:4,clear:3,g:'plants',mk:mushParts},
 bcluster:{n:_t('אשכול בלונים','Balloon Bunch'),cost:60,b:3,clear:5,g:'deco',mk:bclusterParts},
};
const DINS={},DL={},DMOVE=new Map(),DSEEN=new Set();
for(const key of Object.keys(DECOR)){const d=DECOR[key],glow=[];d.geo=vc(d.mk(glow));if(glow.length)d.gGeo=vc(glow);
 SCEN[key]={n:d.n,e:'',cost:d.cost,b:d.b,clear:d.clear};SCEN_KEYS.push(key);
 if(!d.anim){DINS[key]={a:new Inst(d.geo,VCM,N*N),g:d.gGeo?new Inst(d.gGeo,GLOWMAT,N*N,false):null};DL[key]=[];}}
const scenCat=k=>DECOR[k]?DECOR[k].g:k==='fountain'?'deco':'plants';
// a whole decoration as a group: for moving ones, ghosts and palette pictures (still: without light beams)
function mkDecor(key,still){const d=DECOR[key],g=new THREE.Group(),m=new THREE.Mesh(d.geo,VCM);m.castShadow=m.receiveShadow=true;g.add(m);
 if(d.gGeo)g.add(new THREE.Mesh(d.gGeo,GLOWMAT));if(d.anim)d.anim(g,still);return g;}
// called by rebuildScenery for every decorated tile, then decorFlush once at the end
function decorPut(key,k,i,j){const d=DECOR[key],x=tc(i),y=CENV[k],z=tc(j),ry=G.rot[k]*Math.PI/2;
 if(d.anim){let e=DMOVE.get(k);if(e&&e.key!==key){scene.remove(e.g);e=null;}if(!e){e={key,g:mkDecor(key)};scene.add(e.g);DMOVE.set(k,e);}e.g.position.set(x,y,z);e.g.rotation.y=ry;DSEEN.add(k);return;}
 DL[key].push(Mx(x,y,z,ry));}
function decorFlush(){for(const key in DINS){const I=DINS[key];I.a.set(DL[key]);if(I.g)I.g.set(DL[key]);DL[key]=[];}
 for(const [k,e] of DMOVE)if(!DSEEN.has(k)){scene.remove(e.g);DMOVE.delete(k);}DSEEN.clear();}
function decorTick(t){for(const e of DMOVE.values())if(e.g.userData.tick)e.g.userData.tick(t);}
