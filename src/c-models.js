
/* ================= model kit: shared low-poly helpers ================= */
// a box with bevelled (chamfered) edges, flat-shaded: 44 triangles instead of 12
function cbox(w,h,d,c=.05){const X=w/2,Y=h/2,Z=d/2;c=Math.min(c,X*.45,Y*.45,Z*.45);const P=[];
 const pt=(sx,sy,sz,ax)=>[sx*(ax===0?X:X-c),sy*(ax===1?Y:Y-c),sz*(ax===2?Z:Z-c)];
 const tri=(a,b,q)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=q[0]-a[0],vy=q[1]-a[1],vz=q[2]-a[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  if(nx*(a[0]+b[0]+q[0])+ny*(a[1]+b[1]+q[1])+nz*(a[2]+b[2]+q[2])<0)P.push(...a,...q,...b);else P.push(...a,...b,...q);};
 const quad=(a,b,q,d)=>{tri(a,b,q);tri(a,q,d);};
 for(const s of [-1,1]){quad(pt(s,-1,-1,0),pt(s,1,-1,0),pt(s,1,1,0),pt(s,-1,1,0));quad(pt(-1,s,-1,1),pt(1,s,-1,1),pt(1,s,1,1),pt(-1,s,1,1));quad(pt(-1,-1,s,2),pt(1,-1,s,2),pt(1,1,s,2),pt(-1,1,s,2));}
 for(const a of [-1,1])for(const b of [-1,1]){quad(pt(a,b,-1,0),pt(a,b,1,0),pt(a,b,1,1),pt(a,b,-1,1));quad(pt(a,-1,b,0),pt(a,1,b,0),pt(a,1,b,2),pt(a,-1,b,2));quad(pt(-1,a,b,1),pt(1,a,b,1),pt(1,a,b,2),pt(-1,a,b,2));}
 for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])tri(pt(x,y,z,0),pt(x,y,z,1),pt(x,y,z,2));
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g;}
// a turned profile around Y: pts=[[radius,y],...] from bottom to top; phi0/phiL cut a wedge out of it
const lathe=(pts,seg=12,phi0=0,phiL=Math.PI*2)=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(Math.max(r,1e-4),y)),seg,phi0,phiL);
// light bulbs, lit signs and windows: an unlit vertex-coloured mesh that reads as glowing
const GLOWM=new THREE.MeshBasicMaterial({vertexColors:true});
function glow(list,parent,x=0,y=0,z=0){if(!list.length)return null;const m=new THREE.Mesh(vc(list),GLOWM);m.position.set(x,y,z);if(parent)parent.add(m);return m;}
const BULB=new THREE.IcosahedronGeometry(1,0),WARM=0xfff0b8;
function lightRing(G,r,y,n,s=.1,c=WARM,a0=0){for(let k=0;k<n;k++){const a=a0+k/n*Math.PI*2;G.push([BULB,c,Mx(Math.cos(a)*r,y,Math.sin(a)*r,0,s)]);}}
function lightLine(G,a,b,n,s=.1,c=WARM){for(let k=0;k<n;k++){const t=n>1?k/(n-1):.5;G.push([BULB,c,Mx(lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t),0,s)]);}}
// panels standing on a circle, each facing outward (angle a is measured in the xz plane from +x)
const outRY=a=>Math.PI/2-a;
function panelRing(L,r,y,n,h,cols,depth=.08,a0=0){const w=2*r*Math.sin(Math.PI/n)+.02;for(let k=0;k<n;k++){const a=a0+k/n*Math.PI*2;L.push([box(w,h,depth),cols[k%cols.length],Mx(Math.cos(a)*r,y,Math.sin(a)*r,outRY(a))]);}}
// a band of flat facets (open n-gon ring) — cheaper and crisper than an open cylinder
const band=(r,h,n=16)=>cyl(r,r,h,n,true);
// a round railing: posts plus two rails; gap (radians) is left open, centred on +z where the entrance is
function railRing(L,r,y,h,n,col,gap=0){const a0=Math.PI/2+gap/2,span=Math.PI*2-gap;
 for(let k=0;k<=n;k++){if(!gap&&k===n)break;const a=a0+k/n*span;L.push([cyl(.04,.05,h,5),col,Mx(Math.cos(a)*r,y+h/2,Math.sin(a)*r)]);}
 for(const f of [1,.5])L.push([new THREE.TorusGeometry(r,f===1?.045:.03,4,Math.max(12,n*2),span),col,Mx(0,y+h*f,0,0,1,1,1,Math.PI/2,a0)]);}
// a straight railing from a to b ([x,y,z])
function railLine(L,a,b,h,col,step=1.1){const dx=b[0]-a[0],dz=b[2]-a[2],n=Math.max(1,Math.round(Math.hypot(dx,dz)/step));
 for(let k=0;k<=n;k++){const t=k/n;L.push([cyl(.04,.045,h,5),col,Mx(a[0]+dx*t,a[1]+h/2,a[2]+dz*t)]);}
 L.push(bm([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.04,col,5),bm([a[0],a[1]+h*.5,a[2]],[b[0],b[1]+h*.5,b[2]],.028,col,5));}
// a flight of n steps climbing toward -z, its lowest edge at (x,y0,z), turned by ry
function steps(L,x,y0,z,ry,w,n,rise,run,col){const R=Mx(x,y0,z,ry);for(let k=0;k<n;k++){const h=(k+1)*rise;L.push([box(w,h,run),col,R.clone().multiply(Mx(0,h/2,-k*run-run/2))]);}}
// a stepped round stone base with a coloured kick band and a gold lip; returns its top height
function plinth(L,r,h,stone=0xeee3cb,kick=0xb7a78d,lip=0xd9a520,n=32){L.push([cyl(r+.08,r+.12,.14,n),kick,Mx(0,.07,0)],[lathe([[r,.12],[r,h-.1],[r+.06,h-.06],[r+.06,h],[0,h]],n),stone,Mx()],[new THREE.TorusGeometry(r+.03,.06,4,n),lip,Mx(0,h,0,0,1,1,1,Math.PI/2)]);return h;}
// pennant flags hanging on a line from a to b
function pennants(L,a,b,n,cols){L.push(bm(a,b,.015,0xf5f5f5,3));for(let k=0;k<n;k++){const t=(k+.5)/n,x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t)-Math.sin(Math.PI*t)*.25,z=lerp(a[2],b[2],t),ry=Math.atan2(b[2]-a[2],b[0]-a[0]);
 L.push([new THREE.ConeGeometry(.16,.36,3),cols[k%cols.length],Mx(x,y-.2,z,ry,1,1,.2,Math.PI)]);}}
// a little flag on a pole, with a ball on top
function flagPole(L,x,y,z,h,col,ry=0){L.push([cyl(.035,.04,h,5),0xf2f2f2,Mx(x,y+h/2,z)],[sph(.07,6,4),GOLD,Mx(x,y+h+.05,z)],[new THREE.ConeGeometry(.28,.75,3),col,Mx(x+Math.cos(ry)*.36,y+h-.3,z-Math.sin(ry)*.36,ry,1,1,.12,0,-Math.PI/2)]);}
// a striped tent roof built from flat coloured wedges: profile [[r,y],...] bottom to top
function stripedRoof(L,prof,n,cols,y=0,a0=0){for(let k=0;k<n;k++)L.push([lathe(prof,1,a0+k/n*Math.PI*2,Math.PI*2/n),cols[k%cols.length],Mx(0,y,0)]);}
// scallops: little discs hanging from the lower edge of a round band
function scallops(L,r,y,n,rad,cols,a0=0){for(let k=0;k<n;k++){const a=a0+(k+.5)/n*Math.PI*2;L.push([cyl(rad,rad,.05,8),cols[k%cols.length],Mx(Math.cos(a)*r,y,Math.sin(a)*r,Math.PI-a,1,1,1,0,Math.PI/2)]);}}

/* ================= rides ================= */
const GOLD=0xd9a520,CREAM=0xfff3dc,INK=0x2a2140;
const RIDES={
 carousel:{n:_t('קרוסלת סוסים','Horse Carousel'),e:'🎠',s:3,cost:1400,price:4,cap:16,dur:22,ex:2.9,in:1.2,na:.8,up:35,mk:mkCarousel,d:_t('רגוע · לכל המשפחה','Calm · for the whole family')},
 cups:{n:_t('ספלים מסתובבים','Spinning Teacups'),e:'☕',s:3,cost:1600,price:4,cap:12,dur:18,ex:3.2,in:2.7,na:3.6,up:40,mk:mkCups,d:_t('מסחרר!','Dizzying!')},
 wheel:{n:_t('גלגל ענק','Ferris Wheel'),e:'🎡',s:3,cost:2600,price:5,cap:24,dur:32,ex:3.8,in:1.3,na:1.0,up:60,mk:mkWheel,d:_t('נוף מלמעלה','A view from the top')},
 swings:{n:_t('נדנדות שרשרת','Chair Swings'),e:'🌀',s:3,cost:2200,price:6,cap:12,dur:22,ex:4.4,in:3.5,na:2.6,up:55,mk:mkSwings,d:_t('מרחפים באוויר','Float through the air')},
 bumper:{n:_t('מכוניות מתנגשות','Bumper Cars'),e:'🚗',s:4,cost:2400,price:6,cap:8,dur:26,ex:4.7,in:3.0,na:1.4,up:60,mk:mkBumper,d:_t('בום! טראח!','Bang! Crash!')},
 ship:{n:_t('ספינה מתנדנדת','Swinging Ship'),e:'⛵',s:3,cost:2900,price:7,cap:20,dur:24,ex:5.1,in:4.8,na:4.2,up:70,mk:mkShip,d:_t('הבטן מתהפכת','Stomach-flipping')},
 tower:{n:_t('מגדל הנפילה','Drop Tower'),e:'🗼',s:2,cost:4200,price:9,cap:12,dur:21,ex:6.4,in:7.5,na:3.6,up:100,mk:mkTower,d:_t('רק לאמיצים','For the brave only')},
};
// a carousel horse in a gallop: faces +z, its pole runs through x=0,z=0; one geometry per colour scheme
const HORSEG={};
function horseGeo(body,mane,saddle){const key=body+'|'+mane+'|'+saddle;if(HORSEG[key])return HORSEG[key];
 const dk=new THREE.Color(body).multiplyScalar(.7).getHex(),hoof=0x3a3036,L=[
  [sph(1,8,6),body,Mx(0,0,0,0,.34,.36,.66)],[sph(1,7,5),body,Mx(0,.04,.4,0,.31,.35,.36)],[sph(1,7,5),body,Mx(0,.03,-.42,0,.32,.34,.36)],
  bm([0,.2,.5],[0,.72,.78],.16,body,6),[sph(.16,6,4),body,Mx(0,.72,.78)],
  [cbox(.22,.24,.5,.06),body,Mx(0,.78,.94,0,1,1,1,.85)],[cbox(.2,.16,.16,.04),dk,Mx(0,.6,1.12,0,1,1,1,.85)],
  [new THREE.ConeGeometry(.05,.17,4),body,Mx(.07,1.0,.8,0,1,1,1,-.3)],[new THREE.ConeGeometry(.05,.17,4),body,Mx(-.07,1.0,.8,0,1,1,1,-.3)],
  [sph(.03,4,3),0x1a1a1a,Mx(.11,.86,.95)],[sph(.03,4,3),0x1a1a1a,Mx(-.11,.86,.95)]];
 for(let i=0;i<5;i++){const t=i/4;L.push([new THREE.ConeGeometry(.075,.26,4),mane,Mx(0,.92-t*.56,.72-t*.3,0,1,1,1,-1.0)]);}
 L.push(bm([0,.08,-.7],[0,-.22,-.98],.07,mane,5),[new THREE.ConeGeometry(.1,.42,5),mane,Mx(0,-.4,-1.06,0,1,1,1,Math.PI+.4)]);
 for(const [a,b,c] of [[[.13,-.18,.46],[.13,-.42,.78],[.13,-.68,.66]],[[-.13,-.18,.46],[-.13,-.5,.66],[-.13,-.8,.54]],[[.14,-.2,-.42],[.14,-.55,-.6],[.14,-.86,-.74]],[[-.14,-.2,-.42],[-.14,-.6,-.48],[-.14,-.9,-.6]]])
  L.push(bm(a,b,.075,body,5),bm(b,c,.06,body,5),[sph(.075,4,3),body,Mx(...b)],[cyl(.07,.08,.1,5),hoof,Mx(c[0],c[1]-.03,c[2])]);
 L.push([box(.5,.04,.62),GOLD,Mx(0,.355,-.04)],[cbox(.44,.1,.46,.04),saddle,Mx(0,.4,-.04)],[box(.4,.13,.07),saddle,Mx(0,.49,-.26)],[box(.07,.13,.08),saddle,Mx(0,.49,.17)],
  [box(.05,.2,.05),GOLD,Mx(.26,.2,-.02)],[box(.05,.2,.05),GOLD,Mx(-.26,.2,-.02)],[box(.24,.03,.26),GOLD,Mx(0,.73,1.0,0,1,1,1,.85)],bm([.1,.64,1.05],[.18,.47,.2],.012,GOLD,3),bm([-.1,.64,1.05],[-.18,.47,.2],.012,GOLD,3));
 return HORSEG[key]=vc(L);}
// a two-seat carousel bench, built into list L at (x,z) facing ry; returns the two seat spots
function chariot(L,x,z,ry,col){const R=Mx(x,0,z,ry),P=(g,c,m)=>L.push([g,c,R.clone().multiply(m)]),dk=new THREE.Color(col).multiplyScalar(.75).getHex();
 P(cbox(1.5,.5,.86,.1),col,Mx(0,.4,0));P(box(1.54,.06,.9),GOLD,Mx(0,.66,0));P(cbox(1.36,.1,.62,.04),CREAM,Mx(0,.72,.06));
 P(cbox(1.56,1.0,.16,.06),col,Mx(0,1.1,-.38));P(cyl(.13,.13,1.62,8),GOLD,Mx(0,1.66,-.38,0,1,1,1,0,Math.PI/2));
 P(cyl(.2,.2,.04,10),dk,Mx(0,1.12,-.29,0,1,1,1,Math.PI/2));
 for(const s of [-1,1]){P(cbox(.12,.48,.8,.04),dk,Mx(s*.74,.92,0));P(sph(.11,6,5),GOLD,Mx(s*.74,1.18,.36));}
 const out=[];for(const s of [-1,1]){const v=new THREE.Vector3(s*.36,.74,.04).applyMatrix4(R);out.push(v);}return out;}
function lampPost(L,G,x,y,z,h=2.6,col=0x2f3b38){L.push([lathe([[.14,0],[.14,.12],[.07,.2],[.05,h-.2],[.09,h-.12],[.09,h-.05],[0,h-.05]],8),col,Mx(x,y,z)],[new THREE.ConeGeometry(.21,.16,8),col,Mx(x,y+h+.3,z)]);G.push([sph(.17,8,6),WARM,Mx(x,y+h+.1,z)]);}
function mkCarousel(){const g=new THREE.Group(),B=[],BG=[],RED=0xd8433c;
 const top=plinth(B,5.45,.62);
 for(let k=0;k<20;k++){const a=k/20*Math.PI*2+Math.PI/20;if(Math.sin(a)>.9)continue;B.push([cbox(1.05,.24,.06,.02),RED,Mx(Math.cos(a)*5.47,.34,Math.sin(a)*5.47,outRY(a))]);}
 steps(B,0,0,6.0,0,2.4,3,.207,.27,0xe9dec6);railRing(B,5.36,top,.72,36,0xf6efe0,.62);
 lampPost(B,BG,1.75,top,5.0);lampPost(B,BG,-1.75,top,5.0);
 part(B,g);glow(BG,g);
 const rot=new THREE.Group();rot.position.y=top;g.add(rot);const R=[],GL=[];
 R.push([cyl(5.05,5.05,.14,40),0xb07a46,Mx(0,.07,0)],[band(5.09,.12,40),GOLD,Mx(0,.07,0)]);
 for(const r of [4.2,3.4,2.5])R.push([new THREE.TorusGeometry(r,.025,3,40),0x87552e,Mx(0,.14,0,0,1,1,1,Math.PI/2)]);
 R.push([lathe([[1.62,.14],[1.62,.34],[1.45,.42],[1.36,.6],[0,.6]],16),RED,Mx()],[cyl(1.3,1.3,3.5,12),CREAM,Mx(0,2.35,0)],[lathe([[1.3,4.1],[1.5,4.24],[1.5,4.4],[1.32,4.52],[0,4.52]],16),RED,Mx()]);
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2,b=a+Math.PI/12;R.push([box(.46,2.5,.04),0x9fd0e2,Mx(Math.cos(a)*1.31,2.35,Math.sin(a)*1.31,outRY(a))],[box(.08,2.9,.08),GOLD,Mx(Math.cos(b)*1.32,2.35,Math.sin(b)*1.32,outRY(b))]);}
 for(let k=0;k<16;k++){const a=k/16*Math.PI*2;R.push([box(.1,.16,4.0),0xe9dcc2,Mx(Math.cos(a)*3.4,5.36,Math.sin(a)*3.4,outRY(a))]);}
 R.push([cyl(5.42,5.42,.06,32),0xf4ead6,Mx(0,5.47,0)]);
 panelRing(R,5.45,5.0,16,.9,[RED,CREAM],.1);R.push([band(5.52,.1,16),GOLD,Mx(0,4.52,0)],[band(5.52,.1,16),GOLD,Mx(0,5.5,0)]);
 for(let k=0;k<16;k++){const a=k/16*Math.PI*2;R.push([cyl(.24,.24,.05,10),k%2?RED:GOLD,Mx(Math.cos(a)*5.52,5.0,Math.sin(a)*5.52,Math.PI-a,1,1,1,0,Math.PI/2)]);}
 scallops(R,5.43,4.47,32,.25,[CREAM,RED]);
 lightRing(GL,5.6,4.66,32,.085);lightRing(GL,5.6,5.34,32,.085,WARM,Math.PI/32);
 stripedRoof(R,[[5.75,0],[4.4,.7],[3.0,1.45],[1.6,2.1],[.55,2.55]],16,[RED,CREAM],5.55);R.push([band(5.76,.09,16),GOLD,Mx(0,5.58,0)]);
 R.push([cyl(.62,.66,.5,8),CREAM,Mx(0,8.3,0)],[band(.67,.07,8),GOLD,Mx(0,8.08,0)]);stripedRoof(R,[[.86,0],[.42,.42],[.06,.74]],8,[RED,CREAM],8.55);
 R.push([lathe([[.1,0],[.17,.12],[.06,.3],[.1,.4],[0,.55]],8),GOLD,Mx(0,9.25,0)]);flagPole(R,0,9.75,0,1.0,RED);
 lightRing(GL,.72,8.55,8,.07);
 const horses=[],HC=[[0xf6f2ea,GOLD,0xd9363e],[0x8d5531,0x2b211c,0x2f6fd6],[0x34303a,0xf6f2ea,0xe0a526],[0xc9c3ba,0x5a5560,0x2a9d6a],[0xe6be6a,0xf6f2ea,0x8f5cf7],[0xf3c6d4,0xfff3dc,0x3a86ff]];
 const pole=(px,pz)=>R.push([cyl(.045,.045,5.3,6),GOLD,Mx(px,2.79,pz)],[cyl(.09,.09,.08,6),GOLD,Mx(px,.2,pz)],[cyl(.09,.09,.08,6),GOLD,Mx(px,5.38,pz)]);
 const horse=(a,r,i,s)=>{const px=Math.cos(a)*r,pz=Math.sin(a)*r,c=HC[i%HC.length];pole(px,pz);const h=new THREE.Mesh(horseGeo(...c),VCM);h.position.set(px,1.5,pz);h.rotation.y=Math.PI-a;h.scale.setScalar(s);h.castShadow=h.receiveShadow=true;rot.add(h);seat(h,0,.47,-.04,0,.9);horses.push([h,i*.9]);};
 for(let k=0;k<8;k++)horse(k/8*Math.PI*2,4.25,k,1);
 for(let k=0;k<6;k++){const a=(k+.5)/6*Math.PI*2;if(k%3===1){const sp=chariot(R,Math.cos(a)*2.85,Math.sin(a)*2.85,Math.PI-a,k===1?0x3a86ff:0xd8433c);for(const v of sp)seat(rot,v.x,v.y,v.z,Math.PI-a,.9);}else horse(a,2.85,k+3,.86);}
 part(R,rot);glow(GL,rot);
 let w=0,t=0;g.userData.anim=(dt,on)=>{w+=((on?.75:0)-w)*Math.min(1,dt*.7);t+=dt;rot.rotation.y+=w*dt;const amp=w/.75;for(const [h,ph] of horses)h.position.y=1.5+Math.sin(t*2.4+ph)*.32*amp;};
 return g;}
// a spinning cup: flared lathe cup with a gold rim, a handle, a bench inside and a centre wheel; one geometry per colour
const CUPG={};
function cupGeo(c){if(CUPG[c])return CUPG[c];const L=[[lathe([[.62,0],[.78,.08],[.95,.55],[1.0,.98],[.93,1.0],[.86,.62],[.7,.2],[0,.2]],16),c,Mx(0,.06,0)],[band(.88,.16,16),0xffffff,Mx(0,.62,0)],
  [new THREE.TorusGeometry(.97,.05,4,20),GOLD,Mx(0,1.05,0,0,1,1,1,Math.PI/2)],[new THREE.TorusGeometry(.26,.07,5,10,Math.PI*1.2),0xffffff,Mx(0,.62,1.0,Math.PI/2,1,1,1,0,-Math.PI*.1)],
  [lathe([[.8,.3],[.8,.48],[.56,.48],[.56,.3]],14),CREAM,Mx()],[cyl(.07,.09,.55,6),0x6b707a,Mx(0,.5,0)],[new THREE.TorusGeometry(.2,.035,4,12),0x2a2140,Mx(0,.82,0,0,1,1,1,Math.PI/2)],[box(.4,.03,.03),0x2a2140,Mx(0,.82,0)]];
 return CUPG[c]=vc(L);}
function mkCups(){const g=new THREE.Group(),B=[],BG=[],PK=0xff8fb1;
 const top0=plinth(B,5.45,.45);railRing(B,5.35,top0,.85,40,0xf6efe0,.65);steps(B,0,0,6.0,0,2.2,2,.225,.3,0xe9dec6);lampPost(B,BG,1.7,top0,5.0,2.3);lampPost(B,BG,-1.7,top0,5.0,2.3);
 part(B,g);glow(BG,g);
 const plat=new THREE.Group();plat.position.y=top0;g.add(plat);const P=[],PG=[];
 for(let k=0;k<12;k++)P.push([new THREE.CylinderGeometry(5.15,5.15,.16,3,1,false,k/12*Math.PI*2,Math.PI*2/12),k%2?0xbfe3ff:0xffffff,Mx(0,.08,0)]);
 P.push([band(5.18,.14,40),GOLD,Mx(0,.08,0)]);lightRing(PG,5.2,.2,40,.07);
 // the teapot in the middle
 P.push([lathe([[1.15,.16],[1.4,.5],[1.55,1.05],[1.42,1.6],[1.05,1.95],[.6,2.05],[0,2.05]],16),PK,Mx()],[band(1.56,.18,16),0xffffff,Mx(0,1.05,0)],[lathe([[.62,2.0],[.66,2.12],[.42,2.35],[.12,2.42],[0,2.42]],12),0xffd1e0,Mx()],[sph(.16,8,6),GOLD,Mx(0,2.55,0)],
  bm([1.3,.95,0],[2.0,1.55,0],.17,PK,8),bm([2.0,1.55,0],[2.25,2.0,0],.12,PK,8),[cyl(.15,.12,.12,8),GOLD,Mx(2.27,2.05,0)],[new THREE.TorusGeometry(.48,.11,6,12,Math.PI*1.1),PK,Mx(-1.45,1.2,0,0,1,1,1,0,Math.PI*.45)]);
 for(let k=0;k<8;k++){const a=k/8*Math.PI*2;P.push([cyl(.14,.14,.04,8),k%2?GOLD:0xffffff,Mx(Math.cos(a)*1.5,1.42,Math.sin(a)*1.5,Math.PI-a,1,1,1,0,Math.PI/2)]);}
 part(P,plat);glow(PG,plat);
 const tables=[],cups=[],cc=[0xff8fb1,0x8fd3ff,0xffe08a,0xa3f0c4,0xc9a7ff,0xffb38a];
 for(let k=0;k<3;k++){const a=k/3*Math.PI*2+Math.PI/6,tt=new THREE.Group();tt.position.set(Math.cos(a)*3.1,.16,Math.sin(a)*3.1);plat.add(tt);
  part([[cyl(1.95,1.95,.1,24),CREAM,Mx(0,.05,0)],[new THREE.TorusGeometry(1.95,.05,4,32),GOLD,Mx(0,.1,0,0,1,1,1,Math.PI/2)],[cyl(.3,.38,.25,10),0x6b707a,Mx(0,.15,0)]],tt);tables.push(tt);
  for(let c=0;c<2;c++){const cp=new THREE.Mesh(cupGeo(cc[(k*2+c)%6]),VCM);cp.position.set(c?1:-1,.1,0);cp.castShadow=cp.receiveShadow=true;tt.add(cp);seat(cp,.36,.45,0,-Math.PI/2,.88);seat(cp,-.36,.45,0,Math.PI/2,.88);cups.push(cp);}}
 let w=0;g.userData.anim=(dt,on)=>{w=smooth(w,on?.7:0,dt*.8);plat.rotation.y+=w*dt;for(const t of tables)t.rotation.y-=w*1.9*dt;for(const c of cups)c.rotation.y+=w*3.4*dt;};
 return g;}
// an open gondola: a round tub with a canopy roof on slim posts, hanging below its pivot; one geometry per colour
const GONDG={};
function gondolaGeo(c){if(GONDG[c])return GONDG[c];const dk=new THREE.Color(c).multiplyScalar(.72).getHex(),L=[
  [cyl(.05,.05,1.75,6),0x8a8f99,Mx(0,0,0,0,1,1,1,Math.PI/2)],[box(.08,.52,.08),0x6b707a,Mx(0,-.26,.42)],[box(.08,.52,.08),0x6b707a,Mx(0,-.26,-.42)],[box(.08,.08,.92),0x6b707a,Mx(0,-.5,0)],
  [lathe([[.9,0],[.84,.1],[.58,.27],[.22,.38],[0,.4]],8),c,Mx(0,-.93,0)],[band(.9,.06,8),GOLD,Mx(0,-.93,0)],[sph(.07,6,4),GOLD,Mx(0,-.5,0)],
  [lathe([[.62,0],[.78,.08],[.8,.55],[0,.55]],8),c,Mx(0,-1.92,0)],[cyl(.84,.84,.07,8),0xffffff,Mx(0,-1.37,0)],[cyl(.6,.6,.05,8),dk,Mx(0,-1.96,0)],
  [box(1.1,.18,.32),CREAM,Mx(0,-1.72,.42)],[box(1.1,.18,.32),CREAM,Mx(0,-1.72,-.42)]];
 for(let k=0;k<6;k++){const a=(k+.5)/6*Math.PI*2;L.push([cyl(.025,.025,.6,4),0xf2f2f2,Mx(Math.cos(a)*.74,-1.08,Math.sin(a)*.74)]);}
 return GONDG[c]=vc(L);}
function mkWheel(){const g=new THREE.Group(),R=6.4,H=8.9,WH=0xf3f1ec,ST=0x5b6270;
 const L=[[cbox(11.4,.3,5.2,.08),0xd9d2c3,Mx(0,.15,0)],[cbox(3.4,.6,1.3,.06),0xe8e0cf,Mx(0,.3,1.4)],[cbox(3.4,.6,1.3,.06),0xe8e0cf,Mx(0,.3,-1.4)],[box(3.42,.05,1.32),0xb7a78d,Mx(0,.61,1.4)],[box(3.42,.05,1.32),0xb7a78d,Mx(0,.61,-1.4)]];
 steps(L,0,0,2.85,0,1.6,3,.2,.27,0xe8e0cf);steps(L,0,0,-2.85,Math.PI,1.6,3,.2,.27,0xe8e0cf);
 for(const z of [1.4,-1.4])for(const s of [-1,1])railLine(L,[s*1.65,.6,z-.6],[s*1.65,.6,z+.6],.9,0xf6efe0,.6);
 L.push([cbox(1.5,1.7,1.3,.06),CREAM,Mx(2.6,1.15,1.7)],[box(1.52,.5,1.32),0x9fd0e2,Mx(2.6,1.45,1.7)],[cbox(1.8,.16,1.6,.05),0xd8433c,Mx(2.6,2.08,1.7)],[box(.5,.9,.05),0x8a5a31,Mx(3.0,.75,2.36)]);
 for(const z of [-1,1]){const zb=z*2.05,zt=z*1.0;
  for(const s of [-1,1]){L.push(bm([s*4.6,.3,zb],[0,H,zt],.22,WH,8),[cyl(.42,.48,.3,8),ST,Mx(s*4.6,.45,zb)]);}
  L.push(bm([-3.0,3.15,z*1.68],[3.0,3.15,z*1.68],.11,WH,6),bm([-1.55,6.1,z*1.33],[1.55,6.1,z*1.33],.09,WH,6),bm([-3.0,3.15,z*1.68],[1.55,6.1,z*1.33],.07,WH,5),bm([3.0,3.15,z*1.68],[-1.55,6.1,z*1.33],.07,WH,5),
   [cyl(.5,.5,.4,10),ST,Mx(0,H,z*1.05,0,1,1,1,Math.PI/2)],[cyl(.32,.42,.3,10),0xd8433c,Mx(0,H,z*1.3,0,1,1,1,Math.PI/2)]);}
 for(const s of [-1,1])L.push(bm([s*3.0,3.15,1.68],[s*3.0,3.15,-1.68],.08,WH,5),bm([s*1.55,6.1,1.33],[s*1.55,6.1,-1.33],.07,WH,5));
 L.push([cyl(.3,.3,2.5,10),0x8a8f99,Mx(0,H,0,0,1,1,1,Math.PI/2)]);
 const BG=[];lampPost(L,BG,-2.0,.3,2.2,2.4);
 part(L,g);glow(BG,g);
 const wh=new THREE.Group();wh.position.y=H;g.add(wh);const W=[],GL=[],Ri=R-.6;
 for(const z of [-.8,.8]){W.push([new THREE.TorusGeometry(R,.13,6,60),0xd8433c,Mx(0,0,z)],[new THREE.TorusGeometry(Ri,.08,5,60),0xd8433c,Mx(0,0,z)],[new THREE.TorusGeometry(1.9,.09,5,24),GOLD,Mx(0,0,z)]);
  for(let k=0;k<48;k++){const a=k/48*Math.PI*2,b=(k+.5)/48*Math.PI*2;W.push(bm([Math.cos(a)*R,Math.sin(a)*R,z],[Math.cos(b)*Ri,Math.sin(b)*Ri,z],.04,0xe35a50,4));}
  for(let k=0;k<16;k++){const a=k/16*Math.PI*2,b=a+(z>0?.12:-.12);W.push(bm([Math.cos(a)*.6,Math.sin(a)*.6,z*.7],[Math.cos(b)*Ri,Math.sin(b)*Ri,z],.045,WH,4));}
  for(let k=0;k<48;k++){const a=(k+.25)/48*Math.PI*2;GL.push([BULB,k%3===0?0xffb3de:k%3===1?WARM:0xa8dcff,Mx(Math.cos(a)*(R+.2),Math.sin(a)*(R+.2),z,0,.1)]);}}
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2;W.push(bm([Math.cos(a)*R,Math.sin(a)*R,-.8],[Math.cos(a)*R,Math.sin(a)*R,.8],.07,0xd8433c,6),bm([Math.cos(a)*Ri,Math.sin(a)*Ri,-.8],[Math.cos(a)*Ri,Math.sin(a)*Ri,.8],.05,0xd8433c,5));}
 W.push([cyl(.85,.85,1.5,12),WH,Mx(0,0,0,0,1,1,1,Math.PI/2)],[lathe([[.95,0],[.7,.18],[.3,.3],[0,.32]],12),GOLD,Mx(0,0,.75,0,1,1,1,Math.PI/2)],[lathe([[.95,0],[.7,.18],[.3,.3],[0,.32]],12),GOLD,Mx(0,0,-.75,0,1,1,1,-Math.PI/2)]);
 for(let k=0;k<16;k++){const a=k/16*Math.PI*2;for(const z of [-.85,.85])GL.push([BULB,WARM,Mx(Math.cos(a)*1.9,Math.sin(a)*1.9,z,0,.09)]);}
 part(W,wh);glow(GL,wh);
 const gond=[],gc=[0x3a86ff,0xffc23d,0x25a866,0xff6fa8,0x8f5cf7,0xff8a1f];
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2,gp=new THREE.Mesh(gondolaGeo(gc[k%gc.length]),VCM);gp.position.set(Math.cos(a)*R,Math.sin(a)*R,0);gp.castShadow=gp.receiveShadow=true;wh.add(gp);seat(gp,0,-1.62,.3,Math.PI,.9);seat(gp,0,-1.62,-.3,0,.9);gond.push(gp);}
 let w=0;g.userData.anim=(dt,on)=>{w+=((on?.3:0)-w)*Math.min(1,dt*.5);wh.rotation.z+=w*dt;for(const gp of gond)gp.rotation.z=-wh.rotation.z;};
 return g;}
// a swing chair on two chains, hanging from its pivot; one geometry per colour
const SWINGG={};
function swingGeo(c){if(SWINGG[c])return SWINGG[c];const L=[[cyl(.022,.022,3.62,4),0x8a8f99,Mx(-.22,-1.81,0)],[cyl(.022,.022,3.62,4),0x8a8f99,Mx(.22,-1.81,0)],[box(.5,.06,.06),0x6b707a,Mx(0,-.02,0)],
  [cbox(.56,.09,.5,.03),c,Mx(0,-3.8,0)],[cbox(.56,.62,.08,.03),c,Mx(0,-3.47,-.24,0,1,1,1,-.12)],[box(.05,.3,.46),0x6b707a,Mx(.27,-3.62,0)],[box(.05,.3,.46),0x6b707a,Mx(-.27,-3.62,0)],
  bm([-.26,-3.5,.2],[.26,-3.5,.2],.03,0xffc23d,4),[cyl(.025,.025,.5,4),0x6b707a,Mx(0,-4.08,.3,0,1,1,1,0,Math.PI/2)],bm([0,-3.84,.24],[0,-4.08,.3],.025,0x6b707a,4)];
 return SWINGG[c]=vc(L);}
function mkSwings(){const g=new THREE.Group(),PU=0x8f5cf7,YE=0xffd166,B=[],BG=[];
 const top0=plinth(B,5.35,.42);railRing(B,5.25,top0,.9,40,0xf6efe0,.7);steps(B,0,0,6.0,0,2.2,2,.21,.3,0xe9dec6);
 B.push([lathe([[1.6,0],[1.6,.8],[1.25,1.05],[.62,1.15],[0,1.15]],12),PU,Mx(0,top0,0)],[band(1.62,.12,12),GOLD,Mx(0,top0+.75,0)]);
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2;B.push([box(.5,.45,.04),0xb59cf5,Mx(Math.cos(a)*1.61,top0+.38,Math.sin(a)*1.61,outRY(a))]);}
 B.push([lathe([[.6,0],[.5,.3],[.44,6.0],[.5,6.3],[.62,6.45],[0,6.45]],10),CREAM,Mx(0,top0+1.1,0)]);
 for(const y of [2.2,3.8,5.4])B.push([cyl(.5,.5,.14,10),GOLD,Mx(0,top0+y,0)]);
 lampPost(B,BG,1.65,top0,5.0,2.3);lampPost(B,BG,-1.65,top0,5.0,2.3);
 part(B,g);glow(BG,g);
 const top=new THREE.Group();top.position.y=8;g.add(top);const T=[],GL=[];
 T.push([cyl(1.0,.62,.55,12),0x5b6270,Mx(0,-.28,0)],[cyl(3.82,3.82,.06,24),0xf4ead6,Mx(0,0,0)]);
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2;T.push([box(.14,.16,3.0),0xe9dcc2,Mx(Math.cos(a)*2.3,-.08,Math.sin(a)*2.3,outRY(a))]);}
 panelRing(T,3.86,.36,16,.7,[PU,CREAM],.1);T.push([band(3.92,.08,16),GOLD,Mx(0,0,0)],[band(3.92,.08,16),GOLD,Mx(0,.72,0)]);
 for(let k=0;k<16;k++){const a=k/16*Math.PI*2;T.push([cyl(.17,.17,.05,10),k%2?PU:GOLD,Mx(Math.cos(a)*3.93,.36,Math.sin(a)*3.93,Math.PI-a,1,1,1,0,Math.PI/2)]);}
 scallops(T,3.84,-.04,32,.19,[CREAM,PU]);lightRing(GL,4.0,.06,32,.075);lightRing(GL,4.0,.66,32,.075,WARM,Math.PI/32);
 stripedRoof(T,[[4.1,0],[3.0,.55],[1.8,1.1],[.62,1.5],[.3,1.62]],16,[PU,YE],.76);T.push([band(4.11,.08,16),GOLD,Mx(0,.78,0)]);
 T.push([cyl(.42,.46,.4,8),CREAM,Mx(0,2.55,0)]);stripedRoof(T,[[.6,0],[.28,.32],[.04,.56]],8,[PU,YE],2.75);T.push([lathe([[.08,0],[.13,.1],[.05,.24],[.08,.32],[0,.44]],8),GOLD,Mx(0,3.3,0)]);flagPole(T,0,3.7,0,.9,0xd8433c);
 part(T,top);glow(GL,top);
 const piv=[],sc=[0xe8433f,0x3a86ff,0xffc23d,0x25a866];
 for(let k=0;k<12;k++){const arm=new THREE.Group();arm.rotation.y=k/12*Math.PI*2;top.add(arm);
  const p=new THREE.Mesh(swingGeo(sc[k%4]),VCM);p.position.set(3.3,-.1,0);p.castShadow=p.receiveShadow=true;arm.add(p);seat(p,0,-3.76,0,Math.PI,.92);piv.push(p);}
 let w=0;g.userData.anim=(dt,on)=>{w+=((on?1.9:0)-w)*Math.min(1,dt*.45);top.rotation.y+=w*dt;const tilt=Math.min(1.05,Math.atan(w*w*4.8/9.81));for(const p of piv)p.rotation.z=tilt;};
 return g;}
// a bumper car: rubber skirt, rounded body, seat with back, wheel and a pole to the ceiling; one geometry per colour
const BCARG={};
function bumperCarGeo(c){if(BCARG[c])return BCARG[c];const dk=new THREE.Color(c).multiplyScalar(.7).getHex(),L=[
  [cyl(1.0,1.05,.32,14),0x26262c,Mx(0,.26,0,0,.95,1,1.25)],[cyl(.92,.92,.06,14),0x3a3a44,Mx(0,.44,0,0,.95,1,1.25)],
  [cbox(1.45,.42,1.95,.14),c,Mx(0,.64,.05)],[cbox(1.3,.55,.55,.12),c,Mx(0,.98,-.62)],[box(1.48,.06,1.98),0xffffff,Mx(0,.86,.05)],
  [cbox(.9,.12,.7,.04),0x2a2140,Mx(0,.88,-.1)],[cbox(.9,.42,.12,.04),0x2a2140,Mx(0,1.08,-.42)],[cbox(1.1,.3,.5,.1),dk,Mx(0,.92,.72)],
  [cyl(.04,.04,.35,5),0x2a2140,Mx(0,1.08,.42,0,1,1,1,-.5)],[new THREE.TorusGeometry(.16,.03,4,10),0x2a2140,Mx(0,1.24,.5,0,1,1,1,1.1)],
  [cyl(.045,.045,3.7,5),0x9aa0aa,Mx(0,2.95,-.78)],[cyl(.09,.09,.12,6),0xffc23d,Mx(0,4.8,-.78)],[box(.05,.18,.3),0x9aa0aa,Mx(0,4.9,-.7)],
  [sph(.07,6,4),0xfff6c8,Mx(.4,.78,1.02)],[sph(.07,6,4),0xfff6c8,Mx(-.4,.78,1.02)]];
 return BCARG[c]=vc(L);}
function mkBumper(){const g=new THREE.Group(),W=15,H=5.2,L=[],GL=[],ST=0x4d5560;
 L.push([cbox(W,.3,W,.08),0x6e7681,Mx(0,.15,0)],[box(W-1.4,.02,W-1.4),0x59616c,Mx(0,.31,0)]);
 for(let k=-6;k<=6;k+=2)L.push([box(.04,.021,W-1.4),0x4d5560,Mx(k,.32,0)],[box(W-1.4,.021,.04),0x4d5560,Mx(0,.32,k)]);
 for(const [x,z,ry] of [[0,W/2-.55,0],[0,-W/2+.55,0],[W/2-.55,0,Math.PI/2],[-W/2+.55,0,Math.PI/2]])L.push([cbox(W-1.0,.5,.36,.12),0x26262c,Mx(x,.55,z,ry)],[box(W-1.0,.08,.38),0xffc23d,Mx(x,.62,z,ry)]);
 for(const s of [-1,1])railLine(L,[s*7.3,.3,7.3],[s*1.3,.3,7.3],.95,0xf6efe0,1.2);railLine(L,[-7.3,.3,-7.3],[7.3,.3,-7.3],.95,0xf6efe0,1.2);railLine(L,[-7.3,.3,-7.3],[-7.3,.3,7.3],.95,0xf6efe0,1.2);railLine(L,[7.3,.3,-7.3],[7.3,.3,7.3],.95,0xf6efe0,1.2);
 for(const x of [-7.2,7.2])for(const z of [-7.2,7.2])L.push([cbox(.5,H,.5,.06),0xe8433f,Mx(x,H/2+.3,z)],[cbox(.7,.3,.7,.06),0xd9d0bd,Mx(x,.45,z)]);
 for(const [x,z,ry] of [[0,7.2,0],[0,-7.2,0],[7.2,0,Math.PI/2],[-7.2,0,Math.PI/2]]){L.push([cbox(W+.2,.7,.3,.06),0x3a86ff,Mx(x,H+.55,z,ry)],[box(W+.22,.1,.32),0xffffff,Mx(x,H+.25,z,ry)],[box(W+.22,.1,.32),GOLD,Mx(x,H+.9,z,ry)]);
  const o=7.37;if(ry)lightLine(GL,[Math.sign(x)*o,H+.55,-7],[Math.sign(x)*o,H+.55,7],15,.08);else lightLine(GL,[-7,H+.55,Math.sign(z)*o],[7,H+.55,Math.sign(z)*o],15,.08);}
 for(let k=-6;k<=6;k+=1.5){L.push([box(.06,.06,W),0x8a8f99,Mx(k,H+.2,0)],[box(W,.06,.06),0x8a8f99,Mx(0,H+.2,k)]);}
 for(const s of [-1,1])L.push([cbox(1.6,2.2,1.3,.05),CREAM,Mx(s*5.6,1.4,-6.3)],[box(1.62,.6,1.32),0x9fd0e2,Mx(s*5.6,1.8,-6.3)],[cbox(1.9,.15,1.6,.05),0xe8433f,Mx(s*5.6,2.55,-6.3)]);
 part(L,g);glow(GL,g);
 const cars=[],cc=[0xe8433f,0x3a86ff,0xffc23d,0x25a866,0xff6fa8,0x8f5cf7,0xff8a1f,0x14b8a6];
 for(let k=0;k<8;k++){const m=new THREE.Mesh(bumperCarGeo(cc[k]),VCM);m.castShadow=m.receiveShadow=true;g.add(m);seat(m,0,.9,-.12,0,.95);const st={m,x:((k%4)-1.5)*3.2,z:(k<4?-3:3),h:Math.random()*6,v:0};m.position.set(st.x,.06,st.z);cars.push(st);}
 g.userData.anim=(dt,on)=>{for(const c of cars){c.v+=((on?3.4:0)-c.v)*Math.min(1,dt*1.5);if(on)c.h+=(Math.random()-.5)*dt*4;
  c.x+=Math.sin(c.h)*c.v*dt;c.z+=Math.cos(c.h)*c.v*dt;if(Math.abs(c.x)>5.7){c.x=Math.sign(c.x)*5.7;c.h=-c.h;}if(Math.abs(c.z)>5.7){c.z=Math.sign(c.z)*5.7;c.h=Math.PI-c.h;}}
  for(let a=0;a<cars.length;a++)for(let b=a+1;b<cars.length;b++){const A=cars[a],B=cars[b],dx=B.x-A.x,dz=B.z-A.z,d=Math.hypot(dx,dz);if(d<2.3&&d>0){const p=(2.3-d)/2;A.x-=dx/d*p;A.z-=dz/d*p;B.x+=dx/d*p;B.z+=dz/d*p;if(on){A.h+=2.2;B.h-=2.2;}}}
  for(const c of cars){c.m.position.x=c.x;c.m.position.z=c.z;c.m.rotation.y=c.h;}};
 return g;}
function mkShip(){const g=new THREE.Group(),H=8.6,ST=0x5b6270,FR=0x8f5cf7,L=[],GL=[];
 L.push([cbox(12.6,.3,5.6,.08),0xd9d2c3,Mx(0,.15,0)],[cbox(5.6,.7,1.4,.06),0xe8e0cf,Mx(0,.35,2.05)],[box(5.62,.05,1.42),0xb7a78d,Mx(0,.71,2.05)]);
 steps(L,0,0,3.4,0,2.0,3,.233,.25,0xe8e0cf);railLine(L,[-2.8,.7,1.4],[-1.1,.7,1.4],.95,0xf6efe0,.6);railLine(L,[1.1,.7,1.4],[2.8,.7,1.4],.95,0xf6efe0,.6);
 for(const z of [-2.25,2.25]){for(const s of [-1,1])L.push(bm([s*4.4,.3,z],[0,H,z*.86],.24,FR,8),[cyl(.4,.46,.3,8),ST,Mx(s*4.4,.45,z)]);
  L.push(bm([-2.9,3.0,z*.95],[2.9,3.0,z*.95],.12,FR,6),bm([-2.9,3.0,z*.95],[1.45,5.8,z*.9],.08,FR,5),bm([2.9,3.0,z*.95],[-1.45,5.8,z*.9],.08,FR,5),bm([-1.45,5.8,z*.9],[1.45,5.8,z*.9],.1,FR,6),
   [cyl(.5,.5,.4,10),ST,Mx(0,H,z*.88,0,1,1,1,Math.PI/2)]);lightLine(GL,[-4.2,.8,z*1.02],[-.2,H-.3,z*.88],10,.08);lightLine(GL,[4.2,.8,z*1.02],[.2,H-.3,z*.88],10,.08);}
 L.push(bm([0,H,-2.3],[0,H,2.3],.26,0x8a8f99,8));part(L,g);glow(GL,g);
 const pv=new THREE.Group();pv.position.y=H;g.add(pv);
 const sh=new THREE.Shape();sh.moveTo(-5.6,1.5);sh.quadraticCurveTo(-5.0,.1,-4.0,-.6);sh.quadraticCurveTo(-2,-1.15,0,-1.15);sh.quadraticCurveTo(2,-1.15,4.0,-.6);sh.quadraticCurveTo(5.0,.1,5.6,1.5);sh.lineTo(4.9,1.5);sh.quadraticCurveTo(3.8,.75,2.8,.75);sh.lineTo(-2.8,.75);sh.quadraticCurveTo(-3.8,.75,-4.9,1.5);sh.lineTo(-5.6,1.5);
 const hull=new THREE.ExtrudeGeometry(sh,{depth:2.9,bevelEnabled:true,bevelThickness:.12,bevelSize:.1,bevelSegments:1,curveSegments:8});hull.translate(0,0,-1.45);
 const P=[[hull,0x9b3d2f,Mx(0,-6.65,0)],[box(9.6,.16,3.0),0xb07a46,Mx(0,-5.88,0)],[box(9.0,.12,3.25),GOLD,Mx(0,-6.25,0)],
  bm([0,0,-1.5],[-1.5,-5.75,-1.5],.16,0x8a8f99,6),bm([0,0,-1.5],[1.5,-5.75,-1.5],.16,0x8a8f99,6),bm([0,0,1.5],[-1.5,-5.75,1.5],.16,0x8a8f99,6),bm([0,0,1.5],[1.5,-5.75,1.5],.16,0x8a8f99,6),bm([-1.1,-4.2,-1.5],[1.1,-4.2,-1.5],.08,0x8a8f99,5),bm([-1.1,-4.2,1.5],[1.1,-4.2,1.5],.08,0x8a8f99,5)];
 for(const s of [-1,1]){P.push([new THREE.TorusGeometry(.42,.12,6,12,Math.PI*1.5),GOLD,Mx(s*5.5,-4.8,0,0,1,1,1,0,s>0?-Math.PI*.35:Math.PI*1.15)],[cbox(.5,.9,.6,.06),0x7a2f24,Mx(s*5.25,-5.15,0)]);
  for(let k=0;k<5;k++){const x=-3.4+k*1.7;P.push([cyl(.32,.32,.06,10),k%2?GOLD:0xfff3dc,Mx(x,-6.55,s*1.55,0,1,1,1,Math.PI/2)],[cyl(.2,.2,.07,8),k%2?0xd8433c:0x3a86ff,Mx(x,-6.55,s*1.57,0,1,1,1,Math.PI/2)]);}
  railLine(P,[-4.6,-5.8,s*1.38],[4.6,-5.8,s*1.38],.5,GOLD,1.15);}
 const PG=[[sph(.14,6,4),0xffcf6a,Mx(5.45,-3.9,0)],[sph(.14,6,4),0xffcf6a,Mx(-5.45,-3.9,0)]];
 for(let k=-3;k<=3;k++)P.push([cbox(.5,.42,2.7,.05),0x6b4528,Mx(k*1.3,-5.6,0)],[cbox(.12,.7,2.7,.04),0x5a3a20,Mx(k*1.3-.3,-5.4,0)],[box(.06,.06,2.6),0xffc23d,Mx(k*1.3+.38,-5.2,0)]);
 part(P,pv);glow(PG,pv);for(let k=-3;k<=3;k++)for(const z of [-.65,.65])seat(pv,k*1.3,-5.38,z,Math.PI/2,.92);
 let A=0,ph=0;g.userData.anim=(dt,on)=>{A=on?Math.min(1.2,A+dt*.11):Math.max(0,A-dt*.22);ph+=dt*1.12;pv.rotation.z=A*Math.sin(ph);};
 return g;}
function mkTower(){const g=new THREE.Group(),HT=30,ST=0x5b6270,L=[],GL=[];
 const top0=plinth(L,3.55,.5,0xeee3cb,0xb7a78d,0xd9a520,8);railRing(L,3.45,top0,.95,24,0xf6efe0,.8);steps(L,0,0,4.0,0,2.0,2,.25,.25,0xe9dec6);
 L.push([cbox(1.25,HT,1.25,.08),0xf3f1ec,Mx(0,HT/2+top0,0)]);
 for(let k=0;k<4;k++){const a=k*Math.PI/2,x=Math.cos(a)*.66,z=Math.sin(a)*.66;L.push([box(k%2?.3:.12,HT-1,k%2?.12:.3),ST,Mx(x,HT/2+top0,z)]);}
 for(const [x,z] of [[.78,.78],[-.78,.78],[.78,-.78],[-.78,-.78]])L.push([cyl(.09,.09,HT,6),0xd8433c,Mx(x,HT/2+top0,z)]);
 for(let y=top0+1.5,i=0;y<HT;y+=3,i++){for(let s=0;s<4;s++){const a=s*Math.PI/2+Math.PI/4,b=a+Math.PI/2,r=1.1;const p=[Math.cos(a)*r,0,Math.sin(a)*r],q=[Math.cos(b)*r,0,Math.sin(b)*r];
   L.push(bm([p[0],y,p[2]],[q[0],y,q[2]],.05,0xd8433c,4),bm(i%2?[p[0],y,p[2]]:[q[0],y,q[2]],i%2?[q[0],y+3,q[2]]:[p[0],y+3,p[2]],.04,0xd8433c,4));}}
 for(const [x,z] of [[.86,.86],[-.86,.86],[.86,-.86],[-.86,-.86]])lightLine(GL,[x,top0+2,z],[x,HT-1,z],14,.09,0xfff0b8);
 L.push([cbox(2.7,1.7,2.7,.12),0xd8433c,Mx(0,HT+top0+.85,0)],[box(2.74,.4,2.74),0x2a2140,Mx(0,HT+top0+1.1,0)],[cbox(3.1,.22,3.1,.06),GOLD,Mx(0,HT+top0+1.8,0)],[cyl(.9,1.2,.7,8),0xf3f1ec,Mx(0,HT+top0+2.25,0)],[cyl(.06,.06,2.4,5),INK,Mx(0,HT+top0+3.6,0)]);
 for(let k=0;k<4;k++){const a=k*Math.PI/2;GL.push([box(2.0,.22,.04),0xfff0b8,Mx(Math.cos(a)*1.38,HT+top0+1.1,Math.sin(a)*1.38,outRY(a))]);}
 const BG=[];lampPost(L,BG,1.4,top0,3.2,2.2);lampPost(L,BG,-1.4,top0,3.2,2.2);
 part(L,g);glow(GL,g);glow(BG,g);
 const light=mesh(sph(.28),M(0xff3333,{e:0xff0000,ei:1.2}),0,HT+top0+4.9,0,g,false);
 const car=new THREE.Group();car.position.y=1.4;g.add(car);const C=[[cyl(1.15,1.15,1.3,8),ST,Mx(0,.05,0)],[cyl(2.3,2.3,.2,24),0x3a86ff,Mx(0,.62,0)],[cyl(2.25,1.2,.4,24),0x2f6fd6,Mx(0,.32,0)],[new THREE.TorusGeometry(2.8,.06,4,36),0xffc23d,Mx(0,-.88,0,0,1,1,1,Math.PI/2)],[cyl(2.2,2.2,.12,24),0x2a2140,Mx(0,-.5,0)]];
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),R=Mx(0,0,0,outRY(a)),P=(g2,c,m)=>C.push([g2,c,new THREE.Matrix4().makeTranslation(ca*2.45,0,sa*2.45).multiply(R).multiply(m)]);
  P(cbox(.56,1.15,.14,.04),0x2a2140,Mx(0,.05,-.12));P(cbox(.52,.09,.46,.03),0x2a2140,Mx(0,-.48,.12));P(box(.06,.06,.5),ST,Mx(0,-.88,.3));
  P(cbox(.12,.12,.42,.03),0xffc23d,Mx(.18,.52,.14,0,1,1,1,-.5));P(cbox(.12,.12,.42,.03),0xffc23d,Mx(-.18,.52,.14,0,1,1,1,-.5));P(box(.42,.1,.1),0xffc23d,Mx(0,.3,.33));}
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2;C.push(bm([Math.cos(a)*2.45,-.52,Math.sin(a)*2.45],[Math.cos(a)*2.8,-.88,Math.sin(a)*2.8],.03,ST,4));}
 part(C,car);for(let k=0;k<12;k++){const a=k/12*Math.PI*2;seat(car,Math.cos(a)*2.6,-.42,Math.sin(a)*2.6,Math.atan2(Math.cos(a),Math.sin(a)),.95);}
 let tt=0;g.userData.anim=(dt,on,o)=>{tt+=dt;light.visible=(tt%1.2)<.6;const t=on&&o?o.runT:99;let y=1.4;
  if(t<9){const u=t/9;y=1.4+26*u*u*(3-2*u);}else if(t<11)y=27.4;else if(t<12.3){const f=t-11;y=27.4-4.9*f*f;}else if(t<15){const yb=27.4-4.9*1.69,u=(t-12.3)/2.7;y=yb+(1.4-yb)*u*u*(3-2*u);}
  car.position.y+=(y-car.position.y)*Math.min(1,dt*12);};
 return g;}
// ride entrance (local +z faces the path): striped pillars under an arch of bulbs, the ride's name inside the arch,
// a queue lane between rails and a turnstile at the far end
const GATE_PL={};const gatePlaque=(t,bg)=>GATE_PL[t]||(GATE_PL[t]=new THREE.MeshStandardMaterial({map:signTex(t,bg,'#ffffff'),roughness:.6}));
function mkRideGate(name,col){const g=new THREE.Group(),L=[],GL=[],ST=0xb9bec6,dk=new THREE.Color(col).multiplyScalar(.6).getHex();
 L.push([box(2.3,.03,3.5),0x3b3550,Mx(0,.155,-.1)],[box(2.0,.035,3.2),dk,Mx(0,.16,-.1)]);
 for(const s of [-1,1]){const x=s*1.55;
  L.push([cbox(.66,.4,.66,.06),0xd9d0bd,Mx(x,.2,0)],[box(.72,.08,.72),GOLD,Mx(x,.42,0)],[cyl(.2,.23,2.9,10),col,Mx(x,1.9,0)]);
  for(const y of [1.0,1.8,2.6])L.push([cyl(.215,.215,.18,10),0xfff3dc,Mx(x,y,0)]);
  L.push([cbox(.52,.18,.52,.04),GOLD,Mx(x,3.42,0)],[cyl(.08,.2,.36,8),col,Mx(x,3.68,0)],[sph(.13,8,6),GOLD,Mx(x,3.95,0)]);
  railLine(L,[s*.6,.14,-1.8],[s*.6,.14,1.45],.92,ST,.8);}
 L.push([new THREE.TorusGeometry(1.55,.14,6,18,Math.PI),col,Mx(0,3.42,0)],[new THREE.TorusGeometry(1.55,.05,4,18,Math.PI),GOLD,Mx(0,3.42,.15)]);
 for(let k=1;k<10;k++){const a=k/10*Math.PI;GL.push([BULB,k%2?WARM:0xffb3de,Mx(Math.cos(a)*1.55,3.42+Math.sin(a)*1.55,.2,0,.08)],[BULB,WARM,Mx(Math.cos(a)*1.55,3.42+Math.sin(a)*1.55,-.2,0,.08)]);}
 L.push([box(.1,1.0,.1),0x6b707a,Mx(0,.6,-1.3)],[cyl(.12,.12,.2,8),0x6b707a,Mx(0,1.1,-1.3)]);
 for(let k=0;k<3;k++){const a=k/3*Math.PI*2;L.push([box(.46,.05,.05),ST,Mx(Math.cos(a)*.24,1.1,-1.3+Math.sin(a)*.24,-a)]);}
 L.push([cbox(2.86,.86,.06,.02),INK,Mx(0,3.45,0)],[box(.05,.24,.05),INK,Mx(-1.0,3.98,0)],[box(.05,.24,.05),INK,Mx(1.0,3.98,0)]);
 part(L,g);glow(GL,g);
 const sm=new THREE.MeshStandardMaterial({map:signTex(name,css(col)),roughness:.6});
 mesh(new THREE.PlaneGeometry(2.7,.68),sm,0,3.45,.04,g,false);const b=mesh(new THREE.PlaneGeometry(2.7,.68),sm,0,3.45,-.04,g,false);b.rotation.y=Math.PI;
 mesh(new THREE.PlaneGeometry(.92,.28),gatePlaque(_t('כניסה','Entrance'),'#3a86ff'),1.55,1.4,.235,g,false);
 return g;}
// ride exit (local +z faces the path): a green "exit" header on two posts, one-way swing doors, short rails
function mkRideExit(){const g=new THREE.Group(),L=[],GR=0x25a866,ST=0xb9bec6;
 L.push([box(1.9,.03,3.3),0x2f3a33,Mx(0,.155,-.1)],[box(1.6,.035,3.0),0x1f7a4a,Mx(0,.16,-.1)]);
 for(const s of [-1,1]){const x=s*1.25;L.push([cbox(.46,.3,.46,.05),0xd9d0bd,Mx(x,.15,.35)],[cyl(.11,.13,2.6,8),GR,Mx(x,1.6,.35)],[sph(.12,8,6),0xfff3dc,Mx(x,3.0,.35)]);
  railLine(L,[s*.85,.14,-1.7],[s*.85,.14,-.05],.9,ST,.8);
  L.push([cbox(.82,.78,.06,.03),RK.yellow,Mx(s*.42,.75,.25,s*.38)],[box(.84,.06,.08),0xe8433f,Mx(s*.42,.95,.25,s*.38)],[cyl(.035,.035,.9,6),0x6b707a,Mx(s*.82,.72,.32)]);}
 L.push([cbox(2.9,.56,.26,.05),GR,Mx(0,2.72,.35)],[box(2.94,.06,.3),0xfff3dc,Mx(0,2.42,.35)]);
 part(L,g);
 const pm=gatePlaque(_t('יציאה','Exit'),'#25a866');mesh(new THREE.PlaneGeometry(2.4,.48),pm,0,2.72,.49,g,false);const b=mesh(new THREE.PlaneGeometry(2.4,.48),pm,0,2.72,.21,g,false);b.rotation.y=Math.PI;
 return g;}

/* ================= stalls ================= */
const STALLS={
 falafel:{n:_t('דוכן פלאפל','Falafel Stall'),e:'🥙',cost:350,price:9,unit:3,kind:'food',sign:_t('פלאפל','Falafel'),col:0xf59e0b,item:_t('פלאפל','falafel'),val:10},
 pizza:{n:_t('פיצרייה','Pizzeria'),e:'🍕',cost:400,price:10,unit:3.5,kind:'food',sign:_t('פיצה','Pizza'),col:0xe8433f,item:_t('פיצה','pizza'),val:11},
 icecream:{n:_t('גלידרייה','Ice Cream Parlor'),e:'🍦',cost:300,price:6,unit:2,kind:'snack',sign:_t('גלידה','Ice Cream'),col:0xff6fa8,item:_t('גלידה','ice cream'),val:7},
 popcorn:{n:_t('פופקורן','Popcorn'),e:'🍿',cost:280,price:5,unit:1.2,kind:'snack',sign:_t('פופקורן','Popcorn'),col:0xffc23d,item:_t('פופקורן','popcorn'),val:6},
 drinks:{n:_t('שתייה קרה','Cold Drinks'),e:'🥤',cost:300,price:5,unit:1.2,kind:'drink',sign:_t('שתייה','Drinks'),col:0x3a86ff,item:_t('שתייה','drink'),val:6},
 balloons:{n:_t('בלונים','Balloons'),e:'🎈',cost:250,price:4,unit:1,kind:'balloon',sign:_t('בלונים','Balloons'),col:0x8f5cf7,item:_t('בלון','balloon'),val:5},
 info:{n:_t('מודיעין ומפות','Information & Maps'),e:'🗺️',cost:300,price:3,unit:.5,kind:'map',sign:_t('מודיעין','Information'),col:0x14b8a6,item:_t('מפה','map'),val:4},
 toilets:{n:_t('שירותים','Toilets'),e:'🚻',cost:450,price:0,unit:0,kind:'toilet',sign:_t('שירותים','Toilets'),col:0x64748b,item:_t('שירותים','toilets'),val:2},
 firstaid:{n:_t('עזרה ראשונה','First Aid'),e:'⛑️',cost:500,price:0,unit:0,kind:'aid',sign:_t('עזרה ראשונה','First Aid'),col:0x22a06b,item:_t('טיפול','treatment'),val:2},
 atm:{n:_t('כספומט','Cash Machine'),e:'🏧',cost:400,price:0,unit:0,kind:'atm',sign:_t('כספומט','ATM'),col:0x2563eb,item:_t('משיכה','withdrawal'),val:2},
 umbrellas:{n:_t('מטריות','Umbrellas'),e:'☂️',cost:300,price:6,unit:2,kind:'umbrella',sign:_t('מטריות','Umbrellas'),col:0x0d9488,item:_t('מטרייה','umbrella'),val:8},
};
// a striped awning of slats with a scalloped front edge, sloping down toward +z
function awning(L,w,y,z,depth,c1,c2,n=10,tilt=.38){const sw=w/n,cz=z+Math.cos(tilt)*depth/2,cy=y-Math.sin(tilt)*depth/2;
 for(let k=0;k<n;k++)L.push([box(sw+.005,.05,depth),k%2?c2:c1,Mx(-w/2+sw*(k+.5),cy,cz,0,1,1,1,tilt)]);
 const fz=z+Math.cos(tilt)*depth,fy=y-Math.sin(tilt)*depth;const half=new THREE.CylinderGeometry(sw/2,sw/2,.04,8,1,false,-Math.PI/2,Math.PI);for(let k=0;k<n;k++)L.push([half,k%2?c2:c1,Mx(-w/2+sw*(k+.5),fy,fz+.01,0,1,1,1,Math.PI/2)]);
 L.push([box(w+.08,.06,.06),0xf2f2f2,Mx(0,fy+.02,fz)]);}
// the shared kiosk shell: floor, walls, serving hatch, counter, roof; returns heights used by the props
function kiosk(L,G,col,wall=0xfff7e8,trim=0xffffff){const dk=new THREE.Color(col).multiplyScalar(.78).getHex();
 L.push([cbox(3.4,.16,3.4,.04),0xd6cdbb,Mx(0,.08,0)],[cbox(2.9,2.3,2.25,.06),wall,Mx(0,1.31,-.4)],[box(2.94,.22,2.29),dk,Mx(0,.27,-.4)],
  [box(2.3,1.0,.06),0x4a3a33,Mx(0,1.72,.73)],[box(2.42,.08,.1),trim,Mx(0,2.24,.75)],[box(.08,1.08,.1),trim,Mx(-1.17,1.72,.75)],[box(.08,1.08,.1),trim,Mx(1.17,1.72,.75)],
  [cbox(3.0,1.02,.52,.05),col,Mx(0,.66,.98)],[box(3.0,.06,.04),trim,Mx(0,.9,1.25)],[cbox(3.12,.08,.66,.03),0xf4f1ea,Mx(0,1.2,1.0)],
  [cbox(3.2,.22,2.62,.06),col,Mx(0,2.57,-.36)],[box(3.24,.08,2.66),trim,Mx(0,2.43,-.36)]);
 for(const s of [-1,1])L.push([cbox(.5,.95,.08,.03),dk,Mx(s*1.47,1.55,.2,s*Math.PI/2)],[box(.42,.62,.04),0xfff3dc,Mx(s*1.52,1.62,.2,s*Math.PI/2)]);
 G.push([sph(.09,6,4),WARM,Mx(-.7,2.12,.62)],[sph(.09,6,4),WARM,Mx(.7,2.12,.62)]);
 for(const s of [-1,1])L.push([cbox(.46,.62,.04,.015),0x8a5a31,Mx(1.42,.4,1.48+s*.13,0,1,1,1,s*.2)],[box(.38,.5,.01),0x2c3a33,Mx(1.42,.41,1.48+s*.155,0,1,1,1,s*.2)]);
 for(let k=0;k<3;k++)L.push([box(.24-k*.04,.025,.01),0xf2efe6,Mx(1.42,.55-k*.1,1.645,0,1,1,1,.2)]);
 return {counter:1.24,roof:2.68};}
function stallSign(g,d,y,z=.2){const sm=new THREE.MeshStandardMaterial({map:signTex(d.sign,css(d.col)),roughness:.6});
 part([[cbox(2.95,.8,.08,.02),INK,Mx(0,y,z)],[box(.08,.45,.08),INK,Mx(-1,y-.6,z)],[box(.08,.45,.08),INK,Mx(1,y-.6,z)]],g);
 mesh(new THREE.PlaneGeometry(2.8,.7),sm,0,y,z+.045,g,false);const b=mesh(new THREE.PlaneGeometry(2.8,.7),sm,0,y,z-.045,g,false);b.rotation.y=Math.PI;}
function mkStall(key){const d=STALLS[key],g=new THREE.Group(),col=d.col,L=[],G=[];let signY=3.3,signZ=.2;
 if(key==='toilets'){const W=0xdfe7ef,R=0x46576e;
  L.push([cbox(3.4,.16,3.4,.04),0xd6cdbb,Mx(0,.08,0)],[cbox(3.0,2.5,2.6,.06),W,Mx(0,1.4,-.25)],[box(3.04,.3,2.64),0x9fb0c2,Mx(0,.3,-.25)],
   [lathe([[1.9,0],[.05,1.0]],4,Math.PI/4),R,Mx(0,2.65,-.25,0,1.15,1,1)],[box(3.3,.1,2.9),0xf2f2f2,Mx(0,2.68,-.25)],[cbox(.5,.5,.5,.04),0x9fb0c2,Mx(.8,3.3,-.6)]);
  for(const [x,c] of [[-.72,0x3a6fb5],[.72,0xc0567e]]){L.push([cbox(.86,1.8,.08,.02),c,Mx(x,1.07,1.07)],[box(.98,.1,.1),0xf2f2f2,Mx(x,2.02,1.07)],[sph(.04,5,4),GOLD,Mx(x+.3,1.05,1.12)],[cyl(.17,.17,.03,12),0xffffff,Mx(x,1.6,1.12,0,1,1,1,Math.PI/2)],[cyl(.11,.11,.035,10),c,Mx(x,1.6,1.13,0,1,1,1,Math.PI/2)]);}
  L.push([cbox(.7,.12,.4,.03),0xf2f2f2,Mx(1.85,.9,.5,Math.PI/2)],[box(.1,.8,.1),0xb9bec6,Mx(1.75,.5,.5)],[cyl(.03,.03,.25,5),0xb9bec6,Mx(1.88,1.08,.5)]);
  for(const x of [-1.5,1.5])L.push([cyl(.22,.17,.36,8),0xb0623b,Mx(x,.34,1.45)],[new THREE.IcosahedronGeometry(.3,0),0x3f8f3a,Mx(x,.7,1.45)]);
  G.push([sph(.1,6,4),WARM,Mx(0,2.3,1.12)]);signY=3.55;signZ=.95;}
 else if(key==='info'){const TE=0x14b8a6;
  L.push([cbox(3.4,.16,3.4,.04),0xd6cdbb,Mx(0,.08,0)],[cyl(1.35,1.45,.5,12),0x0f8f80,Mx(0,.41,0)],[cyl(1.3,1.3,1.9,12),CREAM,Mx(0,1.6,0)],[band(1.32,.7,12),0x9fd0e2,Mx(0,1.95,0)]);
  for(let k=0;k<12;k++){const a=k/12*Math.PI*2;L.push([box(.07,.74,.07),0xffffff,Mx(Math.cos(a)*1.33,1.95,Math.sin(a)*1.33)]);}
  L.push([cbox(1.7,.1,.56,.03),0xf4f1ea,Mx(0,1.3,1.4)],[cyl(1.55,1.55,.18,12),TE,Mx(0,2.62,0)],[lathe([[1.6,0],[1.45,.35],[1.0,.8],[.45,1.05],[0,1.1]],12),TE,Mx(0,2.7,0)],[cyl(.3,.3,.32,8),CREAM,Mx(0,3.92,0)],[sph(.36,10,8),0xffffff,Mx(0,4.42,0)],[cyl(.06,.06,.32,6),TE,Mx(0,4.36,.33,0,1,1,1,Math.PI/2)],[sph(.065,6,4),TE,Mx(0,4.6,.34)]);
  L.push([box(.08,1.9,.08),0x5b6270,Mx(-1.25,.95,1.15)],[box(.08,1.9,.08),0x5b6270,Mx(-.25,.95,1.45)],[cbox(1.2,.8,.06,.02),0x2f6f4f,Mx(-.75,1.75,1.3,-.3)],[box(1.05,.65,.02),0xdfe9c8,Mx(-.75,1.75,1.34,-.3)],[box(.36,.04,.02),0x3a86ff,Mx(-.85,1.85,1.36,-.3)],[box(.04,.4,.02),0xe8433f,Mx(-.6,1.7,1.36,-.3)]);
  lightRing(G,1.62,2.62,16,.06);signY=4.2;signZ=1.0;}
 else if(key==='popcorn'){const RD=0xd8433c;
  L.push([cbox(3.4,.16,3.4,.04),0xd6cdbb,Mx(0,.08,0)],[cbox(2.3,.9,1.3,.05),RD,Mx(0,.95,.1)],[box(2.34,.08,1.34),GOLD,Mx(0,1.42,.1)],[box(2.34,.08,1.34),GOLD,Mx(0,.52,.1)]);
  for(const s of [-1,1])L.push([cyl(.38,.38,.12,12),0x2a2140,Mx(s*1.05,.42,.1,0,1,1,1,0,Math.PI/2)],[cyl(.2,.2,.14,8),GOLD,Mx(s*1.06,.42,.1,0,1,1,1,0,Math.PI/2)]);
  L.push([cbox(1.6,1.0,1.0,.03),0xd8eef6,Mx(.2,1.96,.1)],[box(1.5,.5,.9),0xfff2b0,Mx(.2,1.72,.1)]);
  const r=seeded(11);for(let k=0;k<22;k++)L.push([new THREE.IcosahedronGeometry(.07+r()*.04,0),r()<.5?0xfff8e0:0xffe08a,Mx(.2+(r()-.5)*1.4,2.0+r()*.12,.1+(r()-.5)*.8)]);
  for(const [x,z] of [[-1.05,-.5],[1.05,-.5],[-1.05,.7],[1.05,.7]])L.push([cyl(.04,.04,2.0,6),0xf2f2f2,Mx(x,2.42,z)]);
  stripedRoof(L,[[1.75,0],[1.2,.4],[.5,.7],[.1,.8]],8,[RD,0xfff3dc],3.4,Math.PI/8);L.push([sph(.12,6,4),GOLD,Mx(0,4.22,0)]);
  L.push([cbox(.5,.32,.32,.03),0xffffff,Mx(-.75,1.65,.5)],[cyl(.17,.13,.38,8),RD,Mx(-.75,1.75,.95)],[cyl(.17,.13,.38,8),RD,Mx(-.4,1.75,.95)],bm([1.15,1.3,.1],[1.65,1.35,.1],.04,0x2a2140,5));
  for(const k of [0,1])for(let i=0;i<5;i++)L.push([new THREE.IcosahedronGeometry(.06,0),0xfff8e0,Mx(-.75+k*.35+(i%2-.5)*.1,1.98+i*.02,.95+(i%3-1)*.06)]);
  G.push([sph(.1,6,4),WARM,Mx(0,3.3,.1)]);signY=-1;}
 else if(key==='balloons'){const PU=0x8f5cf7;
  L.push([cbox(3.4,.16,3.4,.04),0xd6cdbb,Mx(0,.08,0)],[cbox(2.2,.85,1.1,.05),PU,Mx(0,.62,.45)],[cbox(2.36,.08,1.26,.03),0xf4f1ea,Mx(0,1.08,.45)],[box(2.24,.08,1.14),GOLD,Mx(0,.3,.45)]);
  awning(L,2.6,2.6,-.4,1.3,PU,0xffffff,8,.25);for(const x of [-1.25,1.25])L.push([cyl(.04,.04,2.6,6),0xf2f2f2,Mx(x,1.3,-.4)]);
  const bc=[0xe8433f,0xffc23d,0x3a86ff,0x25a866,0xff6fa8,0x8f5cf7,0xff8a1f,0x14b8a6],r=seeded(23),A=[0,3.4,-.5];
  for(let k=0;k<13;k++){const a=k/13*Math.PI*2+r(),rad=.25+r()*.75,p=[Math.cos(a)*rad,3.5+r()*1.3,-.5+Math.sin(a)*rad*.8],c=bc[k%bc.length];
   L.push([sph(.3,8,6),c,Mx(p[0],p[1],p[2],0,1,1.18,1)],[new THREE.ConeGeometry(.06,.1,5),c,Mx(p[0],p[1]-.38,p[2],0,1,1,1,Math.PI)],bm([p[0],p[1]-.42,p[2]],A,.008,0xf2f2f2,3));}
  L.push([cyl(.05,.05,3.3,6),0x8a5a31,Mx(0,1.75,-.5)]);
  for(let k=0;k<3;k++)L.push([sph(.22,8,6),bc[k+2],Mx(-.6+k*.6,1.45,.6,0,1,1.15,1)],[cyl(.01,.01,.4,3),0xf2f2f2,Mx(-.6+k*.6,1.15,.6)]);
  signY=-1;}
 else if(key==='firstaid'){const GN=col,DG=new THREE.Color(col).multiplyScalar(.72).getHex(),WH=0xf7f9f8,LX=0x6dffa6;
  // a little clinic: white walls on a green plinth, a green hipped roof, painted green crosses on the sides
  L.push([cbox(3.4,.16,3.4,.04),0xd6cdbb,Mx(0,.08,0)],[cbox(3.0,2.4,2.0,.06),WH,Mx(0,1.36,-.55)],[box(3.04,.26,2.04),DG,Mx(0,.29,-.55)],[box(3.04,.1,2.04),GN,Mx(0,2.47,-.55)],
   [lathe([[1.85,0],[.05,.78]],4,Math.PI/4),GN,Mx(0,2.55,-.55,0,1.2,1,.86)],[box(3.2,.08,2.3),0xffffff,Mx(0,2.56,-.55)]);
  for(const s of [-1,1])L.push([box(.03,.66,.22),GN,Mx(s*1.515,1.5,-.55)],[box(.03,.22,.66),GN,Mx(s*1.515,1.5,-.55)]);
  // the door, and a round plaque with a glowing green cross over the cot
  L.push([cbox(.84,1.86,.08,.02),GN,Mx(-.78,1.1,.47)],[box(.96,.1,.1),0xffffff,Mx(-.78,2.08,.47)],[box(.46,.42,.02),0xcfe9ff,Mx(-.78,1.6,.515)],[box(.05,.42,.03),0xffffff,Mx(-.78,1.6,.52)],[box(.46,.05,.03),0xffffff,Mx(-.78,1.6,.52)],[sph(.045,5,4),0xd9dde3,Mx(-.47,1.08,.53)],
   [cyl(.36,.36,.05,16),0xffffff,Mx(.62,1.5,.47,0,1,1,1,Math.PI/2)],[new THREE.TorusGeometry(.36,.03,4,16),GN,Mx(.62,1.5,.49)]);
  G.push([box(.44,.13,.02),LX,Mx(.62,1.5,.5)],[box(.13,.44,.02),LX,Mx(.62,1.5,.5)]);
  // a white badge with a lit green cross lying on the front roof slope, so it reads from the raised camera too
  const RB=Mx(0,2.895,.111,0,1,1,1,.606);L.push([cyl(.34,.34,.04,16),0xffffff,RB]);G.push([box(.42,.02,.13),LX,RB.clone().multiply(Mx(0,.03,0))],[box(.13,.02,.42),LX,RB.clone().multiply(Mx(0,.03,0))]);
  // striped porch awning on two posts; under it a cot with pillow and blanket, and a waiting bench by the door
  awning(L,3.1,2.36,.45,1.05,GN,0xffffff,8,.3);for(const s of [-1,1])L.push([cyl(.04,.04,1.9,6),0xf2f2f2,Mx(s*1.45,1.11,1.42)]);
  L.push([box(1.34,.05,.58),0x9aa3ad,Mx(.62,.55,.98)],[cbox(1.28,.12,.54,.04),0xeef3f6,Mx(.62,.63,.98)],[cbox(.32,.1,.42,.04),0xffffff,Mx(1.08,.74,.98)],[cbox(.72,.06,.56,.02),0x8fdcb4,Mx(.36,.71,.98)]);
  for(const x of [0,1.24])for(const z of [.74,1.22])L.push([cyl(.025,.025,.38,5),0x9aa3ad,Mx(x,.36,z)]);
  L.push([cbox(.38,.06,.7,.02),0xb07a46,Mx(-1.36,.56,.95)],[box(.3,.38,.05),0x5b6270,Mx(-1.36,.36,.68)],[box(.3,.38,.05),0x5b6270,Mx(-1.36,.36,1.22)]);
  G.push([sph(.09,6,4),WARM,Mx(-.08,2.2,.56)]);signY=3.62;signZ=-.4;}
 else if(key==='atm'){const BU=col,DB=new THREE.Color(col).multiplyScalar(.62).getHex(),ST=0xc9ced6,SC=0x1e2533,KY=0xf6f7f9;
  // a free-standing cash machine on a paved pad (yellow wait line in front): blue housing, steel face plate, lit screen under a hood
  L.push([cbox(3.4,.16,3.4,.04),0xd6cdbb,Mx(0,.08,0)],[cbox(2.1,.1,2.0,.03),0xbfb8a8,Mx(0,.21,.15)],[box(1.7,.012,.07),0xffc23d,Mx(0,.265,1.0)],
   [cbox(1.36,2.24,.95,.07),BU,Mx(0,1.38,-.25)],[box(1.4,.2,.99),DB,Mx(0,.36,-.25)],[cbox(1.14,1.6,.08,.03),0xe4e9ef,Mx(0,1.37,.25)],
   [cbox(.74,.56,.05,.02),SC,Mx(0,1.72,.3)],[cbox(1.1,.06,.26,.02),BU,Mx(0,2.06,.39)]);
  G.push([box(.6,.42,.02),0x8fd8ff,Mx(0,1.72,.33)],[box(.4,.06,.01),0xffffff,Mx(0,1.84,.345)],[box(.26,.05,.01),0x2563eb,Mx(-.07,1.7,.345)],[box(.26,.05,.01),0x2563eb,Mx(-.07,1.6,.345)],[box(1.4,.08,.99),0x9fd6ff,Mx(0,2.32,-.25)]);
  for(const s of [-1,1]){L.push([cbox(.05,.5,.24,.015),BU,Mx(s*.52,1.8,.38)]);for(let k=0;k<2;k++)L.push([box(.07,.05,.03),ST,Mx(s*.43,1.62+k*.16,.31)]);}
  // sloped keypad: 3x4 digits and a column of cancel / clear / enter keys
  const KP=Mx(0,1.14,.43,0,1,1,1,.32),kp=(gg,c,m)=>L.push([gg,c,KP.clone().multiply(m)]);kp(cbox(.86,.07,.34,.02),ST,Mx());
  for(let r=0;r<4;r++){for(let c=0;c<3;c++)kp(box(.1,.03,.055),KY,Mx(-.3+c*.13,.045,-.11+r*.072));kp(box(.15,.03,.055),[0xe8433f,0xffc23d,0x25a866,KY][r],Mx(.2,.045,-.11+r*.072));}
  // card slot (lit green), receipt slot, cash dispenser; a coin emblem on both sides
  L.push([box(.26,.07,.05),SC,Mx(.3,1.38,.3)],[box(.22,.04,.04),SC,Mx(-.3,1.38,.3)],[cbox(.62,.14,.07,.02),0xaab2bd,Mx(0,.86,.3)],[box(.5,.05,.03),SC,Mx(0,.86,.335)]);
  G.push([box(.26,.02,.01),0x5cf08f,Mx(.3,1.43,.33)]);
  for(const s of [-1,1])L.push([cbox(.04,.7,.7,.02),0xffffff,Mx(s*.69,1.9,-.25)],[cyl(.24,.24,.03,14),GOLD,Mx(s*.715,1.9,-.25,0,1,1,1,0,Math.PI/2)],[cyl(.16,.16,.035,14),0xc08a18,Mx(s*.72,1.9,-.25,0,1,1,1,0,Math.PI/2)]);
  // cantilevered canopy with two downlights, a lamp post and a little bin
  L.push([cbox(1.0,.16,.6,.03),DB,Mx(0,2.58,-.25)],[cbox(2.5,.14,1.75,.04),BU,Mx(0,2.73,.05)],[box(2.54,.05,1.79),0xffffff,Mx(0,2.66,.05)]);
  G.push([cyl(.13,.13,.03,10),WARM,Mx(-.55,2.625,.55)],[cyl(.13,.13,.03,10),WARM,Mx(.55,2.625,.55)]);
  lampPost(L,G,1.3,.16,1.15,2.0);
  L.push([cyl(.2,.17,.6,10),0x5b6270,Mx(-1.3,.46,1.0)],[new THREE.TorusGeometry(.2,.03,4,12),0x8a8f99,Mx(-1.3,.76,1.0,0,1,1,1,Math.PI/2)]);
  signY=3.6;signZ=.05;}
 else if(key==='umbrellas'){const TL=col,UC=[0xe8433f,0xffc23d,0x3a86ff,0x25a866,0xff6fa8,0x8f5cf7,0xff8a1f,0x14b8a6];
  // an open umbrella: 8 coloured panels, a lining disc underneath and a finial; U places the hub (rim centre), local +y is up
  const umb=(U,r,cols)=>{const h=r*.42,at=m=>U.clone().multiply(m);
   for(let k=0;k<8;k++)L.push([lathe([[r,0],[r*.62,h*.6],[0,h]],1,k/8*Math.PI*2,Math.PI/4),cols[k%cols.length],U]);
   L.push([cyl(r*.97,r*.97,.012,8),new THREE.Color(cols[0]).multiplyScalar(.75).getHex(),at(Mx(0,-.008,0))],[cyl(.016,.028,.13,5),INK,at(Mx(0,h+.05,0))]);};
  // the cart on two wheels with a push handle
  L.push([cbox(3.4,.16,3.4,.04),0xd6cdbb,Mx(0,.08,0)],[cbox(2.2,.8,1.1,.05),TL,Mx(0,.86,.3)],[box(2.24,.06,1.14),GOLD,Mx(0,.5,.3)],[box(2.24,.06,1.14),GOLD,Mx(0,1.2,.3)],[cbox(2.36,.08,1.26,.03),0xf4f1ea,Mx(0,1.3,.3)],bm([-1.12,1.12,.3],[-1.62,1.17,.3],.035,INK,5));
  for(const s of [-1,1])L.push([cyl(.4,.4,.1,14),INK,Mx(s*1.15,.56,.3,0,1,1,1,0,Math.PI/2)],[cyl(.16,.16,.13,8),GOLD,Mx(s*1.16,.56,.3,0,1,1,1,0,Math.PI/2)]);
  // an umbrella tree through the cart: a big rainbow umbrella with a ring of bulbs, four smaller ones tilted outward on arms
  L.push([cyl(.045,.05,3.56,6),0xeef0f2,Mx(0,1.94,0)]);umb(Mx(0,3.42,0),1.05,UC);lightRing(G,1.0,3.35,12,.055);
  for(let k=0;k<4;k++){const a=Math.PI/4+k*Math.PI/2,U=Mx(Math.cos(a),2.55,Math.sin(a),outRY(a)).multiply(Mx(0,0,0,0,1,1,1,.42)),hb=new THREE.Vector3(0,-.42,0).applyMatrix4(U);
   umb(U,.58,[UC[(k*2+1)%8],k%2?CREAM:0xffffff]);L.push([cyl(.016,.016,.42,4),INK,U.clone().multiply(Mx(0,-.21,0))],bm([0,2.2,0],[hb.x,hb.y,hb.z],.022,0xd9dde3,5));}
  // a bucket of closed umbrellas by the front corner
  L.push([cyl(.21,.17,.5,10),0x5b6270,Mx(1.38,.41,1.2)],[new THREE.TorusGeometry(.2,.025,4,12),0x8a8f99,Mx(1.38,.66,1.2,0,1,1,1,Math.PI/2)]);
  for(let k=0;k<4;k++){const a=k/4*Math.PI*2+.4,B=Mx(1.38+Math.cos(a)*.07,.2,1.2+Math.sin(a)*.07,Math.PI-a,1,1,1,0,.13),at=m=>B.clone().multiply(m);
   L.push([new THREE.ConeGeometry(.075,.62,6),UC[(k*2+2)%8],at(Mx(0,.31,0,0,1,1,1,Math.PI))],[cyl(.012,.012,.22,4),INK,at(Mx(0,.73,0))],[new THREE.TorusGeometry(.05,.014,4,8,Math.PI),INK,at(Mx(-.05,.84,0))]);}
  // folded umbrellas and a cash tin on the counter, a lettered plaque on the cart front
  for(let k=0;k<3;k++)L.push([new THREE.ConeGeometry(.06,.6,6),UC[k*3%8],Mx(-.5,1.4,.45+k*.17,0,1,1,1,0,Math.PI/2)],[cyl(.012,.012,.2,4),INK,Mx(-.1,1.4,.45+k*.17,0,1,1,1,0,Math.PI/2)]);
  L.push([cbox(.42,.2,.32,.03),0x5b6270,Mx(.62,1.44,.55)],[box(.3,.02,.2),INK,Mx(.62,1.55,.55)]);
  const pm=new THREE.MeshStandardMaterial({map:signTex(d.sign,'#fff3dc',css(col)),roughness:.6});mesh(new THREE.PlaneGeometry(1.7,.425),pm,0,.86,.862,g,false);
  signY=-1;}
 else{const h=kiosk(L,G,col);
  awning(L,3.2,2.42,1.0,1.15,col,0xffffff,10,.4);
  const C=h.counter;
  if(key==='falafel'){for(const [x,c] of [[-1.05,0x5aa83a],[-.7,0xd8433c],[-.35,0xf1c232],[0,0x8e4fb5]])L.push([cyl(.15,.12,.12,10),0xf2f2f2,Mx(x,C+.06,1.0)],[cyl(.13,.13,.02,10),c,Mx(x,C+.12,1.0)]);
   L.push([cbox(.7,.32,.5,.03),0x9aa0aa,Mx(.75,C+.14,.95)],[box(.6,.04,.4),0xc98a2e,Mx(.75,C+.31,.95)]);for(let k=0;k<6;k++)L.push([sph(.06,5,4),0x8a5a1c,Mx(.55+(k%3)*.18,C+.36,.88+(k>2?.14:0))]);
   L.push([sph(1,10,6),0xf0d6a0,Mx(0,h.roof+.55,-.9,0,.75,.55,.32,0,0)],[sph(.18,6,5),0x8a5a1c,Mx(-.25,h.roof+.98,-.9)],[sph(.18,6,5),0x8a5a1c,Mx(.15,h.roof+1.02,-.9)],[sph(.2,6,5),0x5aa83a,Mx(.42,h.roof+.92,-.9)],[sph(.15,6,5),0xd8433c,Mx(-.05,h.roof+1.12,-.95)]);
   signY=3.35;}
  else if(key==='pizza'){L.push([cbox(.7,2.2,.7,.04),0xa4553a,Mx(-.9,3.3,-1.15)],[cbox(.84,.14,.84,.03),0x5b6270,Mx(-.9,4.45,-1.15)]);
   for(let k=0;k<3;k++)L.push([cbox(.52,.08,.52,.02),k%2?0xf4f1ea:0xd9c5a0,Mx(.85,C+.05+k*.09,.98)]);
   L.push([cyl(.28,.28,.04,12),0xf1c232,Mx(-.6,C+.03,1.0)],[cyl(.24,.24,.02,12),0xd8433c,Mx(-.6,C+.06,1.0)]);
   const PZ=Mx(.3,h.roof+.12,-.75,0,1,1,1,-1.3),pz=(gg,c,m)=>L.push([gg,c,PZ.clone().multiply(m)]);
   pz(new THREE.CylinderGeometry(1.05,1.05,.14,8,1,false,-.45,.9),0xd9a24a,Mx());pz(new THREE.CylinderGeometry(.92,.92,.06,8,1,false,-.45,.9),0xf3c443,Mx(0,-.08,0));
   for(const [a,r] of [[-.2,.5],[.15,.72],[.05,.3],[.25,.45],[-.25,.78]])pz(cyl(.08,.08,.03,8),0xc0392b,Mx(Math.sin(a)*r,-.12,Math.cos(a)*r));
   signY=3.35;}
  else if(key==='icecream'){L.push([cbox(1.6,.42,.5,.03),0xd8eef6,Mx(-.4,C+.2,.98)]);for(const [x,c] of [[-1.0,0xff8fb1],[-.6,0xfff3dc],[-.2,0x8b5a2b],[.2,0xa3f0c4]])L.push([sph(.12,6,4),c,Mx(x,C+.2,.98,0,1,.6,1)]);
   L.push([new THREE.ConeGeometry(.38,1.1,10),0xd9a066,Mx(0,h.roof+.62,-.75,0,1,1,1,Math.PI)],[sph(.4,10,8),0xff8fb1,Mx(0,h.roof+1.25,-.75)],[sph(.34,10,8),0xa3f0c4,Mx(0,h.roof+1.68,-.75)],[sph(.09,6,5),0xd8433c,Mx(0,h.roof+2.06,-.75)],[cyl(.41,.41,.07,10),0xffd1e0,Mx(0,h.roof+1.08,-.75)]);
   signY=3.35;signZ=.45;}
  else{L.push([cbox(.9,1.9,.7,.04),0xe9eef5,Mx(1.85,1.03,-.6)]);G.push([box(.72,1.5,.02),0xcfe9ff,Mx(1.85,1.12,-.24)]);for(let k=0;k<3;k++)for(let i=0;i<3;i++)L.push([cyl(.06,.06,.3,6),[0xe8433f,0x25a866,0xff8a1f][(k+i)%3],Mx(1.65+i*.2,.6+k*.45,-.2)]);
   for(let k=0;k<3;k++)L.push([cyl(.13,.1,.32,8),[0x3a86ff,0xe8433f,0x25a866][k],Mx(-1+k*.35,C+.16,.98)],[cyl(.135,.135,.04,8),0xffffff,Mx(-1+k*.35,C+.33,.98)]);
   L.push([cyl(.55,.42,1.3,12),0x3a86ff,Mx(0,h.roof+.7,-.7)],[cyl(.58,.58,.15,12),0xffffff,Mx(0,h.roof+1.4,-.7)],[cyl(.6,.6,.06,12),0xe8433f,Mx(0,h.roof+.95,-.7)],bm([.15,h.roof+1.4,-.7],[.45,h.roof+2.3,-.55],.05,0xe8433f,6));
   signY=3.35;}
 }
 part(L,g);glow(G,g);if(signY>0)stallSign(g,d,signY,signZ);
 return g;}
function mkScenGhost(key){if(key==='fountain')return makeGhost(mkFountain());if(TREES[key])return mkTreeGhost(key);return makeGhost(new THREE.Mesh(GEO[key],ghostOK));}

/* ================= people: body parts for guests and staff ================= */
// Same keys, pivots and sizes as the HG set the people renderer instances (white = tinted by the instance colour).
// torso/head/hair/skirt/cap/hard/vest sit in body space (feet at y=0); leg pivots at the hip, arm at the shoulder; both hang along -y.
const PERSON_G=(()=>{const SH=0xd2d2d2,DK=0x2e2e2e,cap=(r,th)=>new THREE.SphereGeometry(r,12,7,0,Math.PI*2,0,th);
 return {
 torso:vc([[lathe([[0,.885],[.152,.885],[.166,.95],[.156,1.06],[.15,1.13],[.17,1.26],[.18,1.35],[.164,1.43],[.118,1.49],[.058,1.525],[0,1.53]],10),0xffffff,Mx(0,0,0,0,1.2,1,.74)],
  [sph(.09,8,6),0xffffff,Mx(.198,1.422,0,0,1.1,.82,.9)],[sph(.09,8,6),0xffffff,Mx(-.198,1.422,0,0,1.1,.82,.9)],[cyl(.063,.072,.2,8),0xffffff,Mx(.256,1.355,0,0,1,1,1,0,.1)],[cyl(.063,.072,.2,8),0xffffff,Mx(-.256,1.355,0,0,1,1,1,0,-.1)],
  [cyl(.17,.17,.06,12),SH,Mx(0,.92,0,0,1.21,1,.8)],[new THREE.TorusGeometry(.058,.016,4,10),0xe6e6e6,Mx(0,1.5,.006,0,1,1,1,Math.PI/2)],[box(.012,.16,.01),SH,Mx(0,1.33,.135)]]),
 head:vc([[cyl(.05,.058,.13,8),0xffffff,Mx(0,1.585,0)],[sph(.112,10,8),0xffffff,Mx(0,1.738,.004,0,.92,1.08,1)],[sph(.084,8,5),0xffffff,Mx(0,1.668,.03,0,1,.78,1)],
  [new THREE.ConeGeometry(.022,.05,4),0xf0f0f0,Mx(0,1.716,.118,0,1,1,1,Math.PI/2)],[sph(.026,5,3),0xffffff,Mx(.104,1.728,0,0,.6,1,1)],[sph(.026,5,3),0xffffff,Mx(-.104,1.728,0,0,.6,1,1)],
  [sph(.014,4,3),0x161616,Mx(.039,1.752,.1)],[sph(.014,4,3),0x161616,Mx(-.039,1.752,.1)],[box(.042,.009,.012),0x4a3426,Mx(.039,1.777,.102,0,1,1,1,0,-.1)],[box(.042,.009,.012),0x4a3426,Mx(-.039,1.777,.102,0,1,1,1,0,.1)],
  [box(.038,.008,.01),0x9a5048,Mx(0,1.684,.108)]]),
 hairS:vc([[cap(.122,Math.PI*.52),0xffffff,Mx(0,1.75,-.012,0,.96,1.05,1.04)],[sph(.112,8,5),0xffffff,Mx(0,1.708,-.038,0,.96,.92,.86)],[cbox(.17,.045,.06,.015),0xffffff,Mx(0,1.815,.088,0,1,1,1,-.35)]]),
 hairL:vc([[cap(.127,Math.PI*.57),0xffffff,Mx(0,1.748,-.012,0,.98,1.06,1.05)],[lathe([[.085,1.42],[.118,1.5],[.128,1.62],[.126,1.74]],9,Math.PI/2,Math.PI),0xffffff,Mx(0,0,-.012,0,.98,1,1.02)],[lathe([[.126,1.74],[.06,1.43]],9,Math.PI/2,Math.PI),0xe2e2e2,Mx(0,0,-.012,0,.9,1,.92)],[cbox(.05,.26,.08,.02),0xffffff,Mx(.105,1.65,-.012)],[cbox(.05,.26,.08,.02),0xffffff,Mx(-.105,1.65,-.012)],
  [cbox(.19,.05,.06,.015),0xffffff,Mx(0,1.818,.09,0,1,1,1,-.35)]]),
 leg:vc([[cyl(.078,.052,.82,8),0xffffff,Mx(0,-.41,0)],[cbox(.108,.085,.25,.03),DK,Mx(0,-.843,.05)],[box(.112,.024,.255),0x5c5c5c,Mx(0,-.886,.05)]]),
 arm:vc([[cyl(.046,.034,.56,7),0xffffff,Mx(0,-.28,0)],[sph(.048,6,5),0xffffff,Mx(0,-.595,.012,0,.82,1.15,.62)]]),
 skirt:vc([[cyl(.175,.31,.62,14,true),0xffffff,Mx(0,.61,0)],[cyl(.311,.316,.045,14,true),0xd0d0d0,Mx(0,.322,0)]]),
 cap:vc([[cap(.125,Math.PI*.5),0xffffff,Mx(0,1.756,-.006,0,.97,1.0,1.03)],[cbox(.21,.022,.15,.008),0xffffff,Mx(0,1.762,.13,0,1,1,1,-.12)],[sph(.018,5,3),0xffffff,Mx(0,1.882,-.006)]]),
 hard:vc([[cap(.14,Math.PI*.5),0xffd23d,Mx(0,1.765,0,0,1,.95,1.05)],[cyl(.178,.178,.025,16),0xffd23d,Mx(0,1.77,.01)],[cbox(.035,.07,.25,.012),0xf0b800,Mx(0,1.9,0)]]),
 vest:vc([[cyl(.212,.198,.5,14,true),0xff8a1f,Mx(0,1.19,0,0,1.2,1,.8)],[cyl(.216,.216,.05,14,true),0xe8eef5,Mx(0,1.1,0,0,1.2,1,.8)],[cyl(.216,.216,.05,14,true),0xe8eef5,Mx(0,1.3,0,0,1.2,1,.8)]]),
 broom:vc([[cyl(.022,.022,1.35,5),0x8b5a2b,Mx(0,-.67,0)],[cbox(.42,.08,.1,.02),0x3a3a3a,Mx(0,-1.36,0)],[box(.44,.14,.07),0xe0c060,Mx(0,-1.46,0)]]),
 tbox:vc([[cbox(.42,.22,.18,.025),0xd23a30,Mx(0,0,0)],[box(.3,.04,.04),0x2a2a2a,Mx(0,.15,0)],[box(.04,.08,.04),0x2a2a2a,Mx(.14,.12,0)],[box(.04,.08,.04),0x2a2a2a,Mx(-.14,.12,0)]]),
 ball:vc([[sph(.36,12,10),0xffffff,Mx(.32,2.75,0,0,1,1.15,1)],[new THREE.ConeGeometry(.05,.08,5),0xffffff,Mx(.32,2.32,0,0,1,1,1,Math.PI)],[box(.016,1.15,.016),0xffffff,Mx(.32,1.75,0)]]),
 };})();
// a seated rider (for ride seats): same build as a guest, posed sitting; origin at the seat surface, facing +z
function riderGeo(sh,sk,hr,pa,s=1,long=false){const P=PERSON_G,L=[],M0=Mx(0,-.9*s,0,0,s),tint=(g,c)=>{const q=g.clone(),col=q.attributes.color,t=new THREE.Color(c);for(let i=0;i<col.count;i++)col.setXYZ(i,col.getX(i)*t.r,col.getY(i)*t.g,col.getZ(i)*t.b);return q;};
 const add=(g,c,m)=>{const q=tint(g,c);q.applyMatrix4(m);L.push(q);};
 add(P.torso,sh,M0);add(P.head,sk,M0);add(long?P.hairL:P.hairS,hr,M0);
 const LEGS=vc([[cyl(.078,.066,.42,8),0xffffff,Mx(0,.07,.2,0,1,1,1,Math.PI/2)],[sph(.066,7,5),0xffffff,Mx(0,.07,.41)],[cyl(.064,.052,.42,8),0xffffff,Mx(0,-.14,.43)],[cbox(.108,.085,.25,.03),0x2e2e2e,Mx(0,-.37,.5)],[box(.112,.024,.255),0x5c5c5c,Mx(0,-.413,.5)]]);
 for(const x of [.088,-.088]){add(LEGS,pa,Mx(x*s,0,0,0,s));add(P.arm,sk,Mx(x*2.98*s,.54*s,.02*s,0,s).multiply(Mx(0,0,0,0,1,1,1,-.75,x>0?.12:-.12)));}
 const r=mergeGeometries(L);r.computeBoundingSphere();return r;}
// the 16 rider variants used by seat(): varied shirts, skin tones, hair and a few children
function mkRiderSet(){const r=seeded(99),a=[],pk=arr=>arr[(r()*arr.length)|0];for(let k=0;k<16;k++)a.push(riderGeo(pk(RPAL.sh),pk(RPAL.sk),pk(RPAL.hr),pk(RPAL.pa),k%5===4?.78:1,k%3===1));return a;}
