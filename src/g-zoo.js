
/* ================= zoo: low-poly animal kit ================= */
// zvc: like vc(), but a colour may also be a function (x,y,z,face)=>colour, evaluated per triangle at its centre (after the matrix)
function zvc(parts){const col=new THREE.Color();const arr=parts.map(([g,c,m])=>{const q=g.index?g.toNonIndexed():g.clone();if(m)q.applyMatrix4(m);
  const p=q.attributes.position,n=p.count,a=new Float32Array(n*3),fn=typeof c==='function';if(!fn)col.set(c);
  for(let i=0;i+2<n;i+=3){if(fn)col.set(c((p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3,i/3));for(let k=i;k<i+3;k++){a[k*3]=col.r;a[k*3+1]=col.g;a[k*3+2]=col.b;}}
  q.setAttribute('color',new THREE.BufferAttribute(a,3));for(const k of Object.keys(q.attributes))if(k!=='position'&&k!=='normal'&&k!=='color')q.deleteAttribute(k);if(!q.attributes.normal)q.computeVertexNormals();return q;});
 const r=mergeGeometries(arr);r.computeBoundingSphere();return r;}
// integer hash -> [0,1)
function zh(a,b,c){let n=Math.imul(a|0,73856093)^Math.imul(b|0,19349663)^Math.imul(c|0,83492791);n=Math.imul(n^(n>>>13),1274126177);n^=n>>>16;return (n>>>0)/4294967296;}
const zc=c=>new THREE.Color(c);
// colour functions: a little per-face brightness jitter; a vertical gradient c0 (y0) -> c1 (y1); giraffe-like patches (3D cells with pale seams)
const zjit=(c,amt=.08,sd=1)=>{const C=zc(c);return (x,y,z,f)=>C.clone().multiplyScalar(1+(zh(f,sd,5)-.5)*amt);};
const zgrad=(c0,c1,y0,y1,amt=.06,sd=1)=>{const A=zc(c0),B=zc(c1);return (x,y,z,f)=>A.clone().lerp(B,clamp((y-y0)/(y1-y0),0,1)).multiplyScalar(1+(zh(f,sd,5)-.5)*amt);};
function zpatch(base,patch,S=.4,sd=1,seam=.13){const Bc=zc(base),Pc=zc(patch);return (x,y,z,f)=>{const gx=Math.floor(x/S),gy=Math.floor(y/S),gz=Math.floor(z/S);let d1=9,d2=9,id=0;
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let k=-1;k<2;k++){const a=gx+i,b=gy+j,c=gz+k,d=Math.hypot(x-(a+zh(a,b,c+sd))*S,y-(b+zh(b,c,a+sd))*S,z-(c+zh(c,a,b+sd))*S);if(d<d1){d2=d1;d1=d;id=zh(c,b,a);}else if(d<d2)d2=d;}
 return (d2-d1)/(d2+d1)<seam?Bc.clone().multiplyScalar(1+(zh(f,sd,9)-.5)*.06):Pc.clone().multiplyScalar(.82+id*.32);};}
// Catmull-Rom subdivision of a tube's centre line and radii (s pieces per segment)
function zsub(P,R,s){const m=P.length,oP=[],oR=[],rr=r=>Array.isArray(r)?r:[r,r],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 for(let i=0;i<m-1;i++){const i0=Math.max(i-1,0),i3=Math.min(i+2,m-1);for(let j=0;j<s;j++){const t=j/s;oP.push([0,1,2].map(k=>cr(P[i0][k],P[i][k],P[i+1][k],P[i3][k],t)));oR.push([0,1].map(k=>Math.max(0,cr(rr(R[i0])[k],rr(R[i])[k],rr(R[i+1])[k],rr(R[i3])[k],t))));}}
 oP.push(P[m-1]);oR.push(rr(R[m-1]));return [oP,oR];}
// a capped tube through centres P=[[x,y,z]..] with elliptical sections R=[[rx,ry]..] (rx lies along x); n sides, sub = smoothing.
// Faces come out ring by ring (2n per segment, caps last), so colour functions can stripe by face index.
function ztube(P,R,n=8,sub=1){if(sub>1)[P,R]=zsub(P,R,sub);const V=THREE.Vector3,m=P.length,C=P.map(p=>new V(...p)),rings=[],pos=[];
 for(let i=0;i<m;i++){const t=C[Math.min(i+1,m-1)].clone().sub(C[Math.max(i-1,0)]).normalize(),u=new V(1,0,0).addScaledVector(t,-t.x).normalize(),v=new V().crossVectors(t,u),r=R[i],rx=Array.isArray(r)?r[0]:r,ry=Array.isArray(r)?r[1]:r,ring=[];
  for(let k=0;k<n;k++){const a=(k+.5)/n*Math.PI*2;ring.push(C[i].clone().addScaledVector(u,Math.cos(a)*rx).addScaledVector(v,Math.sin(a)*ry));}rings.push(ring);}
 const A=new V(),B=new V(),N=new V(),G=new V(),tri=(a,b,c,o)=>{A.subVectors(b,a);B.subVectors(c,a);N.crossVectors(A,B);G.copy(a).add(b).add(c).multiplyScalar(1/3).sub(o);
  if(N.dot(G)<0)pos.push(a.x,a.y,a.z,c.x,c.y,c.z,b.x,b.y,b.z);else pos.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);};
 for(let i=0;i<m-1;i++){const o=C[i].clone().add(C[i+1]).multiplyScalar(.5);for(let k=0;k<n;k++){const k1=(k+1)%n;tri(rings[i][k],rings[i][k1],rings[i+1][k1],o);tri(rings[i][k],rings[i+1][k1],rings[i+1][k],o);}}
 for(let k=0;k<n;k++){const k1=(k+1)%n;tri(C[0],rings[0][k],rings[0][k1],C[1]);tri(C[m-1],rings[m-1][k],rings[m-1][k1],C[m-2]);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.computeVertexNormals();return g;}
// a flat outline (ears), optionally extruded; mir=-1 mirrors it for the other side
function zshape(pts,mir=1,depth=0){const s=new THREE.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a*mir,b):s.moveTo(a*mir,b));if(!depth)return new THREE.ShapeGeometry(s);const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false});g.translate(0,0,-depth/2);return g;}
// back-of-neck offset line for manes: P,R as for ztube, f = how far out (in units of the section height)
const zmaneLine=(P,R,f=.9)=>P.map((p,i)=>{const a=P[Math.max(i-1,0)],b=P[Math.min(i+1,P.length-1)],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dy,dz),h=(Array.isArray(R[i])?R[i][1]:R[i])*f;return [p[0],p[1]+dz/l*h,p[2]-dy/l*h];});
// faceted boulder: icosahedron with its corners pushed in/out (shared corners move together, so no cracks)
function zrockGeo(det,sd,amp=.22){const g=new THREE.IcosahedronGeometry(1,det),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),s=1+(zh(Math.round(x*1e3),Math.round(y*1e3),Math.round(z*1e3)+sd)-.5)*2*amp;p.setXYZ(i,x*s,y*s,z*s);}g.computeVertexNormals();return g;}
const ZR=[0,1,2,3].map(k=>zrockGeo(1,k*7+3,.2)),ZR0=[0,1].map(k=>zrockGeo(0,k*5+2,.18));
const ZG={},zg=(k,f)=>ZG[k]||(ZG[k]=f());
function zmesh(geo,parent,x=0,y=0,z=0){const m=new THREE.Mesh(geo,VCM);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;}
// a four-legged animal from shared geometry. Legs: [+x front, +x back, -x front, -x back] (diagonal pairs 0/3 and 1/2 swing together)
function zquad(S,sp){const g=new THREE.Group(),P=S.P;zmesh(S.body,g);const H=new THREE.Group();H.position.set(...P.hp);g.add(H);zmesh(S.head,H);
 const legs=[];for(const x of [P.lx,-P.lx])for(const fr of [1,0]){const p=new THREE.Group();p.position.set(x,fr?P.fy:P.by,fr?P.fz:P.bz);g.add(p);zmesh(fr?S.legF:S.legB,p);legs.push(p);}
 return {g,legs,head:H,sp};}

/* ================= zoo: animals (each species' geometry is built once and shared) ================= */
function aElephant(){const S=zg('elephant',()=>{const sk=zgrad(0x67625f,0x9d978f,1.0,3.0,.07,1),skH=zgrad(0x67625f,0x9d978f,-1.7,.9,.07,2),skL=zgrad(0x5e5956,0x8e8983,-1.5,.3,.07,3),ivory=0xf2e8cf,dark=0x3a3533;
  const body=[[ztube([[0,1.95,-1.52],[0,1.97,-1.4],[0,2.0,-1.0],[0,1.95,-.4],[0,2.0,.3],[0,2.08,.85],[0,2.1,1.25],[0,2.12,1.45]],[[.35,.42],[.7,.78],[.9,.9],[.95,.86],[.95,.9],[.88,.88],[.7,.75],[.4,.5]],10),sk],
   [ztube([[0,2.45,-1.45],[0,2.15,-1.6],[0,1.85,-1.66],[0,1.6,-1.64]],[.07,.055,.04,.035],5),sk],[new THREE.ConeGeometry(.07,.26,5),dark,Mx(0,1.48,-1.64,0,1,1,1,Math.PI)]];
  for(const x of [.5,-.5])body.push([sph(1,7,5),sk,Mx(x,1.74,.85,0,.36,.62,.46)],[sph(1,7,5),sk,Mx(x,1.8,-1.0,0,.4,.66,.5)]);
  const ear=[[0,.36],[.22,.5],[.5,.5],[.74,.34],[.84,.05],[.78,-.3],[.6,-.58],[.4,-.82],[.22,-.75],[.12,-.5],[0,-.3]],inner=ear.map(([a,b])=>[.07+a*.8,b*.8-.04]);
  const head=[[sph(1,8,6),skH,Mx(0,.22,.12,0,.56,.62,.55)],[sph(1,7,5),skH,Mx(0,-.02,.42,0,.46,.48,.36)],
   [ztube([[0,-.05,.6],[0,-.45,.8],[0,-.9,.9],[0,-1.3,.88],[0,-1.58,.95],[0,-1.72,1.06]],[.27,.21,.17,.14,.115,.1],7),skH],
   [sph(1,6,4),0x7d7270,Mx(0,-.42,.48,0,.16,.09,.16)]];
  for(const s of [1,-1])head.push([sph(1,5,4),skH,Mx(s*.2,-.3,.6,0,.12,.12,.14)],[ztube([[s*.2,-.32,.62],[s*.23,-.6,.82],[s*.22,-.78,1.06],[s*.18,-.8,1.26]],[.065,.055,.04,.012],6),ivory],
   [sph(.045,4,3),0x1d1a18,Mx(s*.43,.06,.5)],[zshape(ear,s,.05),skH,Mx(s*.44,.2,.1,s*1.12,1,1,1,.08*s,0)],[zshape(inner,s),0xa08a88,Mx(s*.47,.2,.115,s*1.12,1,1,1,.08*s,0)]);
  const leg=(P,R)=>{const L=[[ztube(P,R,8),skL],[cyl(.31,.3,.08,8),0x55504d,Mx(0,-1.61,0)]];for(const a of [-.5,0,.5])L.push([sph(1,4,2),0xe8dfcc,Mx(Math.sin(a)*.29,-1.56,Math.cos(a)*.29,a,.07,.05,.05)]);return zvc(L);};
  const bg=zvc(body);bg.translate(0,.15,0);// body built for a 1.5 m leg, lifted onto 1.65 m legs
  return {body:bg,head:zvc(head),legF:leg([[0,.25,0],[0,-.5,.02],[0,-1.15,.02],[0,-1.57,0]],[.33,.29,.27,.3]),legB:leg([[0,.25,0],[0,-.55,-.05],[0,-1.15,.02],[0,-1.57,0]],[.35,.3,.27,.3]),
   P:{lx:.5,fy:1.65,fz:.85,by:1.65,bz:-1.0,hp:[0,2.45,1.5]}};});return zquad(S,.7);}

function aGiraffe(){const S=zg('giraffe',()=>{const pf=zpatch(0xf1dfb4,0xb7652e,.4,5),pale=zjit(0xf3e7cb,.06,4),dark=0x3b2a20,tan=0xdcb07a;
  const lf=(x,y,z,f)=>y<-.95?pale(x,y,z,f):pf(x,y+40,z,f);
  const NP=[[0,2.5,.7],[0,3.0,.95],[0,3.5,1.18],[0,4.0,1.36],[0,4.38,1.46]],NR=[[.22,.3],[.17,.22],[.14,.17],[.12,.14],[.11,.12]];
  const body=[[ztube([[0,2.12,-1.0],[0,2.14,-.88],[0,2.22,-.5],[0,2.34,.1],[0,2.5,.6],[0,2.6,.88],[0,2.64,1.0]],[[.2,.24],[.34,.38],[.42,.46],[.44,.52],[.4,.52],[.3,.42],[.16,.26]],12,2),pf],
   [ztube(NP,NR,10,2),pf],[ztube(zmaneLine(NP,NR,.92),[[.025,.05],[.025,.07],[.022,.065],[.02,.06],[.02,.05]],4,1),0x8a5530],
   [ztube([[0,2.55,-.98],[0,2.2,-1.1],[0,1.75,-1.14]],[.035,.03,.022],5),zjit(0xe6cfa0)],[new THREE.ConeGeometry(.06,.35,5),dark,Mx(0,1.6,-1.14,0,1,1,1,Math.PI)]];
  for(const x of [.21,-.21])body.push([sph(1,6,5),pf,Mx(x,2.38,.6,0,.2,.42,.3)],[sph(1,6,5),pf,Mx(x*1.05,2.28,-.62,0,.21,.38,.3)]);
  const hf=(x,y,z,f)=>zc(z>.42?0x9a7a5e:tan).multiplyScalar(1+(zh(f,3,5)-.5)*.06);
  const head=[[ztube([[0,.02,-.12],[0,.04,0],[0,.03,.16],[0,-.02,.36],[0,-.05,.52],[0,-.06,.6]],[[.1,.12],[.15,.17],[.14,.16],[.1,.12],[.085,.1],[.06,.075]],8),hf]];
  for(const s of [1,-1])head.push([cyl(.024,.03,.22,5),0xc89a5e,Mx(s*.07,.25,-.04,0,1,1,1,-.2,-.15*s)],[sph(.045,5,4),dark,Mx(s*.085,.36,-.065)],
   [new THREE.ConeGeometry(.05,.2,4),0xe3c08a,Mx(s*.16,.12,-.07,0,1,1,.45,-.2,-1.25*s)],[sph(.035,5,4),0x1c1410,Mx(s*.135,.08,.12)]);
  const hg=zvc(head);hg.applyMatrix4(Mx(0,0,0,0,1,1,1,.55));
  const leg=(P,R,hy,hz)=>zvc([[ztube(P,R,7),lf],[cyl(.065,.08,.12,6),dark,Mx(0,hy,hz)]]);
  return {body:zvc(body),head:hg,legF:leg([[0,.2,0],[0,-.5,.03],[0,-1.0,0],[0,-1.08,0],[0,-1.9,.02]],[.17,.115,.09,.085,.06],-1.99,.03),
   legB:leg([[0,.2,0],[0,-.32,-.1],[0,-.85,-.2],[0,-1.84,-.1]],[.19,.13,.085,.06],-1.94,-.1),P:{lx:.21,fy:2.05,fz:.6,by:2.0,bz:-.65,hp:[0,4.42,1.48]}};});return zquad(S,.8);}

function aLion(mane){const S=zg(mane?'lionM':'lionF',()=>{const tw=zgrad(0xe6c992,0xc8924c,.6,1.3,.06,1),twH=zgrad(0xe2c48c,0xc8924c,-.2,.25,.06,2),twL=zgrad(0xe6c992,0xc8924c,-.8,.1,.06,3),mn=zgrad(0x5e3518,0x9a5e2c,-.4,.4,.12,4),mnB=zgrad(0x5e3518,0x9a5e2c,.7,1.4,.12,5);
  const body=[[ztube([[0,.93,-.78],[0,.95,-.66],[0,.95,-.4],[0,.92,-.05],[0,.92,.3],[0,.95,.56],[0,.98,.74]],[[.16,.2],[.27,.3],[.31,.31],[.27,.27],[.31,.35],[.29,.36],[.19,.26]],10),tw],
   [ztube([[0,1.12,-.76],[0,1.0,-.95],[0,.78,-1.08],[0,.58,-1.12],[0,.5,-1.2]],[.04,.035,.03,.028,.028],5),tw],[sph(1,5,4),0x5a361a,Mx(0,.47,-1.24,0,.06,.09,.06)]];
  for(const x of [.17,-.17])body.push([sph(1,6,5),tw,Mx(x,1.0,.5,0,.14,.3,.22)],[sph(1,6,5),tw,Mx(x*1.06,.98,-.52,0,.15,.28,.24)]);
  if(mane)body.push([sph(1,7,5),mnB,Mx(0,1.02,.62,0,.3,.38,.34)],[sph(1,6,4),mnB,Mx(0,1.2,.46,0,.22,.2,.34)]);
  const head=[[sph(1,8,6),twH,Mx(0,.05,.08,0,.2,.19,.22)],[cbox(.12,.09,.22,.03),0xd2a060,Mx(0,.06,.24,0,1,1,1,.12)],[cbox(.2,.13,.16,.04),0xf0dfbc,Mx(0,-.04,.3)],
   [box(.07,.045,.04),0x3a2420,Mx(0,.035,.375)],[box(.12,.05,.1),0xf3e6cc,Mx(0,-.12,.24)]];
  for(const s of [1,-1])head.push([sph(1,5,4),0xb07c40,Mx(s*.13,.21,0,0,.065,.065,.03)],[sph(.024,4,3),0x2a1a0a,Mx(s*.09,.1,.25)]);
  if(mane){head.push([sph(1,8,6),mn,Mx(0,.02,-.06,0,.34,.38,.26)]);for(let k=0;k<11;k++){const a=k/11*Math.PI*2+.3;head.push([new THREE.ConeGeometry(.1,.24,4),mn,Mx(Math.cos(a)*.31,.02+Math.sin(a)*.34,-.08,0,1,1,1,0,a-Math.PI/2)]);}}
  const leg=(P,R,py,pz)=>zvc([[ztube(P,R,7),twL],[sph(1,6,4),0xe0be88,Mx(0,py,pz,0,.095,.055,.12)]]);
  return {body:zvc(body),head:zvc(head),legF:leg([[0,.12,0],[0,-.3,.02],[0,-.62,0],[0,-.74,.03]],[.15,.11,.085,.08],-.77,.06),
   legB:leg([[0,.12,0],[0,-.22,-.1],[0,-.47,-.16],[0,-.74,-.1]],[.17,.125,.08,.075],-.79,-.06),P:{lx:.17,fy:.82,fz:.5,by:.84,bz:-.52,hp:[0,1.15,.8]}};});return zquad(S,.9);}

function aZebra(){const S=zg('zebra',()=>{const W=zc(0xf4f1ea),K=zc(0x1f1d22),D=zc(0x2a2628),st=(on,f)=>(on?K:W).clone().multiplyScalar(1+(zh(f,7,5)-.5)*.05);
  // torso: 19 rings; ring stripes over the barrel, horizontal bands on the rump, white belly
  const torso=(x,y,z,f)=>{const s=Math.floor(f/20);if(s>=18)return st(1,f);if(y<.8)return st(0,f);if(z<-.45)return st(Math.floor((y-.6)/.085)%2,f);return st(s%2,f);};
  const ring=n=>(x,y,z,f)=>st(Math.floor(f/(2*n))%2,f);
  const body=[[ztube([[0,1.08,-.82],[0,1.1,-.55],[0,1.1,-.28],[0,1.08,0],[0,1.1,.28],[0,1.15,.55],[0,1.2,.8]],[[.14,.18],[.31,.34],[.34,.36],[.34,.36],[.33,.37],[.28,.35],[.16,.24]],10,3),torso],
   [ztube([[0,1.22,-.8],[0,1.0,-.9],[0,.8,-.92]],[.035,.03,.025],5),W],[new THREE.ConeGeometry(.05,.24,5),K,Mx(0,.66,-.92,0,1,1,1,Math.PI)]];
  const NP=[[0,-.05,-.05],[0,.2,.14],[0,.42,.3],[0,.6,.44]],NR=[[.15,.25],[.12,.19],[.1,.16],[.09,.14]],d=[0,-.62,.78],h0=[0,.64,.4],hp=t=>[0,h0[1]+d[1]*t,h0[2]+d[2]*t];
  const head=[[ztube(NP,NR,8,3),ring(8)],[ztube(zmaneLine(NP,NR,.95),[[.022,.05],[.022,.07],[.02,.07],[.02,.06]],4,3),ring(4)],
   [ztube([hp(0),hp(.1),hp(.26),hp(.4),hp(.5)],[[.1,.12],[.12,.14],[.105,.12],[.085,.1],[.075,.085]],8,2),(x,y,z,f)=>{const s=Math.floor(f/16);return s>=6?D:st(s%2,f);}],
   [new THREE.ConeGeometry(.03,.12,4),K,Mx(0,.76,.42,0,1,1,1,.5)]];
  for(const s of [1,-1])head.push([new THREE.ConeGeometry(.045,.2,4),W,Mx(s*.075,.8,.34,0,1,1,.6,-.25,-.3*s)],[new THREE.ConeGeometry(.02,.06,4),K,Mx(s*.105,.9,.31,0,1,1,1,-.25,-.3*s)],[sph(.03,4,3),0x141214,Mx(s*.105,.66,.5)]);
  const leg=(P,R,hz)=>zvc([[ztube(P,R,6,3),ring(6)],[cyl(.055,.065,.08,6),K,Mx(0,-.96,hz)]]);
  return {body:zvc(body),head:zvc(head),legF:leg([[0,.1,0],[0,-.3,.02],[0,-.56,0],[0,-.92,.02]],[.12,.085,.065,.05],.02),legB:leg([[0,.12,0],[0,-.25,-.1],[0,-.5,-.15],[0,-.92,-.08]],[.13,.09,.06,.05],-.08),
   P:{lx:.17,fy:1.0,fz:.5,by:1.0,bz:-.55,hp:[0,1.32,.62]}};});return zquad(S,1.0);}

function aBear(){const S=zg('bear',()=>{const fur=zgrad(0x4e3421,0x7d5a3a,.4,1.6,.14,1),furH=zgrad(0x553923,0x7a5636,-.25,.35,.12,2),furL=zgrad(0x3f2a1b,0x6a4a30,-.75,.15,.12,3),claw=0xe8dcc0;
  const body=[[ztube([[0,.95,-.8],[0,.98,-.66],[0,1.0,-.3],[0,1.0,.1],[0,1.08,.42],[0,1.05,.66],[0,1.0,.82]],[[.26,.3],[.42,.44],[.5,.5],[.5,.49],[.47,.5],[.36,.4],[.22,.26]],10),fur],
   [sph(1,7,5),fur,Mx(0,1.42,.38,0,.33,.2,.36)],[sph(1,5,4),fur,Mx(0,1.08,-.84,0,.08,.08,.08)]];
  for(const x of [.3,-.3])body.push([sph(1,6,5),fur,Mx(x,.9,.5,0,.2,.34,.26)],[sph(1,6,5),fur,Mx(x,.92,-.52,0,.22,.34,.28)]);
  const head=[[sph(1,8,6),furH,Mx(0,.06,.1,0,.27,.25,.26)],[cbox(.18,.15,.22,.05),0x9c7650,Mx(0,-.04,.35)],[cbox(.1,.065,.06,.02),0x1a1414,Mx(0,.02,.47)]];
  for(const s of [1,-1])head.push([sph(1,6,5),furH,Mx(s*.13,-.03,.12,0,.16,.15,.15)],[sph(1,6,4),furH,Mx(s*.18,.27,.03,0,.075,.075,.04)],[sph(.025,4,3),0x110c0a,Mx(s*.11,.12,.31)]);
  const leg=(P,R,py,pz)=>{const L=[[ztube(P,R,8),furL],[cbox(.26,.1,.3,.04),0x3f2a1b,Mx(0,py,pz)]];for(const x of [-.08,0,.08])L.push([new THREE.ConeGeometry(.02,.07,4),claw,Mx(x,py-.02,pz+.16,0,1,1,1,Math.PI/2)]);return zvc(L);};
  return {body:zvc(body),head:zvc(head),legF:leg([[0,.15,0],[0,-.3,.03],[0,-.66,.02]],[.2,.16,.13],-.7,.07),legB:leg([[0,.18,0],[0,-.22,-.06],[0,-.68,0]],[.22,.17,.13],-.73,.04),
   P:{lx:.3,fy:.75,fz:.5,by:.78,bz:-.52,hp:[0,1.12,.82]}};});return zquad(S,.7);}

function aPenguin(){const geo=zg('penguin',()=>{const K=zc(0x22252e),Wh=zc(0xfdfbf6),Y=zc(0xffe9a8),O=zc(0xffa63a);
  const pc=(x,y,z,f)=>{const j=1+(zh(f,3,5)-.5)*.05;if(y>.8)return K.clone().multiplyScalar(j);if(y>.66&&z>-.03&&Math.abs(x)>.05)return O.clone().multiplyScalar(j);if(y>.57&&y<=.68&&z>.08)return Y.clone().multiplyScalar(j);if(y>.08&&y<=.66&&z>.03&&Math.abs(x)<.21)return Wh.clone().multiplyScalar(j);return K.clone().multiplyScalar(j);};
  const L=[[lathe([[0,.05],[.12,.06],[.2,.13],[.245,.26],[.25,.4],[.225,.54],[.17,.65],[.125,.72],[.12,.78],[.13,.84],[.11,.91],[.06,.95],[0,.96]],10),pc,Mx(0,0,0,0,1,1,.84)],
   [new THREE.ConeGeometry(.032,.22,5),0x2a2a30,Mx(0,.862,.2,0,1,1,1,Math.PI/2+.22)],[new THREE.ConeGeometry(.026,.17,5),0xff8a2a,Mx(0,.842,.19,0,1,.7,1,Math.PI/2+.32)],
   [new THREE.ConeGeometry(.05,.12,4),0x22252e,Mx(0,.1,-.2,0,1,1,1,-Math.PI/2-.4)]];
  for(const s of [1,-1])L.push([sph(.017,4,3),0xffffff,Mx(s*.062,.885,.085)],[cbox(.035,.32,.11,.015),0x22252e,Mx(s*.235,.48,0,0,1,1,1,0,.22*s)],[box(.075,.03,.13),0xff9a2a,Mx(s*.075,.015,.07)]);
  return zvc(L);});
 const g=new THREE.Group(),b=new THREE.Group();g.add(b);zmesh(geo,b);return {g,legs:[],head:null,sp:.45,body:b,waddle:true};}

function aMonkey(){const S=zg('monkey',()=>{const br=zgrad(0x5a3a22,0x80573a,.3,.8,.08,1),brH=zgrad(0x5a3a22,0x80573a,-.1,.2,.08,2),brL=zgrad(0x46301c,0x6e4a2e,-.55,.05,.08,3),face=0xe7c7a0,hand=0x3e2716;
  const body=[[ztube([[0,.5,-.24],[0,.52,-.15],[0,.56,.04],[0,.62,.2],[0,.66,.28]],[[.1,.11],[.14,.15],[.15,.16],[.14,.15],[.09,.1]],8),br],
   [ztube([[0,.52,-.24],[0,.5,-.4],[0,.6,-.55],[0,.82,-.62],[0,1.0,-.56],[0,1.08,-.45],[0,1.04,-.36],[0,.96,-.38]],[.03,.028,.026,.024,.022,.02,.018,.016],5),br]];
  const head=[[sph(1,8,6),brH,Mx(0,.06,.04,0,.13,.13,.13)],[sph(1,6,5),face,Mx(0,.04,.12,0,.1,.1,.06)],[sph(1,6,4),face,Mx(0,-.01,.17,0,.065,.05,.05)],[cbox(.15,.035,.05,.012),0x4a2e1a,Mx(0,.1,.15)]];
  for(const s of [1,-1])head.push([cyl(.045,.045,.02,6),0xd9a888,Mx(s*.13,.07,.03,0,1,1,1,0,Math.PI/2)],[sph(.018,4,3),0x140c08,Mx(s*.04,.06,.175)]);
  return {body:zvc(body),head:zvc(head),legF:zvc([[ztube([[0,.04,0],[0,-.27,-.04],[0,-.56,.02]],[.045,.035,.03],5),brL],[sph(1,5,4),hand,Mx(0,-.58,.04,0,.04,.025,.055)]]),
   legB:zvc([[ztube([[0,.05,0],[0,-.16,.08],[0,-.46,-.02]],[.06,.042,.03],5),brL],[sph(1,5,4),hand,Mx(0,-.48,.03,0,.035,.022,.065)]])};});
 const g=new THREE.Group(),b=new THREE.Group();g.add(b);zmesh(S.body,b);const H=new THREE.Group();H.position.set(0,.7,.3);b.add(H);zmesh(S.head,H);
 const legs=[];for(const x of [.1,-.1])for(const fr of [1,0]){const p=new THREE.Group();p.position.set(x,fr?.6:.5,fr?.2:-.15);b.add(p);zmesh(fr?S.legF:S.legB,p);legs.push(p);}
 return {g,legs,head:H,sp:.9,body:b,climb:true};}

function aFlamingo(){const S=zg('flamingo',()=>{const pk=zgrad(0xf27f9b,0xffb3c4,.65,1.05,.05,1),pkN=zgrad(0xf58aa4,0xffbccb,0,.7,.05,2),leg=0xe8708a;
  const body=[[ztube([[0,.93,-.42],[0,.88,-.3],[0,.85,-.05],[0,.87,.16],[0,.91,.28]],[[.06,.05],[.15,.14],[.2,.18],[.18,.17],[.1,.11]],8),pk],
   [cbox(.18,.05,.2,.02),0x1d1d24,Mx(0,.93,-.38,0,1,1,1,-.15)],[cbox(.16,.04,.16,.02),0xd94f72,Mx(0,.96,-.3,0,1,1,1,-.15)]];
  for(const s of [1,-1])body.push([sph(1,7,5),0xee6688,Mx(s*.13,.9,-.08,0,.07,.12,.3,-.08)]);
  const head=[[ztube([[0,0,0],[0,.16,.06],[0,.32,.02],[0,.46,-.04],[0,.58,0],[0,.66,.07]],[.05,.04,.036,.034,.034,.038],5,2),pkN],[sph(1,7,5),pkN,Mx(0,.68,.12,0,.05,.052,.068)],
   [ztube([[0,.68,.17],[0,.67,.24],[0,.63,.28],[0,.57,.28]],[[.026,.03],[.022,.026],[.016,.018],[.008,.01]],5),(x,y,z,f)=>f>=20?0x1d1d24:0xf3e3d6]];
  for(const s of [1,-1])head.push([sph(.012,4,3),0x1a1a1a,Mx(s*.042,.695,.13)]);
  return {body:zvc(body),head:zvc(head),leg:zvc([[ztube([[0,0,0],[0,-.35,-.04],[0,-.37,-.04],[0,-.71,0]],[.022,.018,.024,.016],5),leg],[sph(.026,5,4),leg,Mx(0,-.36,-.04)],[cbox(.08,.015,.11,.005),0xe06080,Mx(0,-.725,.035)]])};});
 const g=new THREE.Group();zmesh(S.body,g);const H=new THREE.Group();H.position.set(0,.93,.26);g.add(H);zmesh(S.head,H);
 const legs=[];for(const x of [.055,-.055]){const p=new THREE.Group();p.position.set(x,.73,0);g.add(p);zmesh(S.leg,p);legs.push(p);}return {g,legs,head:H,sp:.4};}

/* ================= zoo: enclosure props ================= */
const zstone=(c,sd=1,amt=.16)=>{const C=zc(c);return (x,y,z,f)=>C.clone().multiplyScalar(.84+Math.min(Math.max(y,0),2.5)*.07+(zh(f,sd,7)-.5)*amt);};
// a boulder (sx,sy,sz = radii), sunk a little into the ground
const zrock=(L,x,z,sx,sy,sz,c,k=0,ry=0,y=.19)=>L.push([ZR[k%4],zstone(c,k+1),Mx(x,y+sy*.42,z,ry,sx,sy,sz)]);
const zbush=(L,x,z,s,c,k=0)=>{L.push([ZR0[k%2],zjit(c,.22,k+3),Mx(x,.19+s*.5,z,k*1.3,s,s*.8,s)],[ZR0[(k+1)%2],zjit(c,.22,k+4),Mx(x+s*.55,.19+s*.35,z+s*.2,k,s*.7,s*.6,s*.7)]);};
function ztuft(L,x,z,h,c,k=0){const J=zjit(c,.25,k);for(let i=0;i<4;i++){const a=i*1.57+k;L.push([new THREE.ConeGeometry(.045,h*(.75+.25*(i%2)),3),J,Mx(x+Math.cos(a)*.06,.19+h*.4,z+Math.sin(a)*.06,a,1,1,1,Math.sin(a)*.35,-Math.cos(a)*.35)]);}}
// a low-poly acacia: forked trunk and flat, faceted crowns
function zacacia(L,x,z,s,k=0){const tr=zjit(0x6e5238,.12,k),lf=zjit(0x6f8f3a,.2,k+1),fx=x+.12*s,fy=2.0*s;
 L.push([ztube([[x,.1,z],[x+.04*s,1.1*s,z],[fx,fy,z]],[.17*s,.13*s,.11*s],6),tr]);
 for(const [dx,dy,dz,w] of [[-.9,3.0,.35,1.15],[1.0,3.25,-.25,1.25],[.1,3.45,-.6,1.0]]){L.push([ztube([[fx,fy,z],[x+dx*s*.6,(fy/s+(dy-fy/s)*.6)*s,z+dz*s*.6],[x+dx*s,dy*s,z+dz*s]],[.09*s,.07*s,.045*s],5),tr],[ZR[(k+Math.round(dx*3))&3],lf,Mx(x+dx*s,(dy+.2)*s,z+dz*s,dx,w*s,.28*s,w*.85*s)]);}
 L.push([ZR[k&3],lf,Mx(x+.1*s,3.6*s,z,k,1.7*s,.32*s,1.45*s)]);}
// a pond with an irregular outline: shore band (into L) plus a water surface mesh; returns nothing
function zpond(L,g,x,z,rx,rz,sd,shore,rim){const r=seeded(sd),P=[];for(let k=0;k<14;k++){const a=k/14*Math.PI*2,f=.84+r()*.3;P.push([Math.cos(a)*rx*f,Math.sin(a)*rz*f]);}
 const shp=sc=>zshape(P.map(([a,b])=>[a*sc,b*sc])).rotateX(-Math.PI/2);L.push([shp(1.2),zjit(shore,.12,sd),Mx(x,.205,z)]);
 const w=shp(1),uv=w.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*.3,uv.getY(i)*.3);mesh(w,WATERMAT,x,.235,z,g,false);
 if(rim)for(let k=0;k<14;k+=1+(k%3===0)){const [a,b]=P[k],s=.16+r()*.14;zrock(L,x+a*1.1,z-b*1.1,s*1.3,s,s*1.1,rim,k);}}
// the floor inside the fence: a grid of faceted tiles, blotched between two colours
function zground(L,F,c0,c1,k,sd){const A=zc(c0),B=zc(c1),g=new THREE.PlaneGeometry(F*2,F*2,k,k).rotateX(-Math.PI/2);
 L.push([g,(x,y,z,f)=>{const t=clamp(.5+.6*(Math.sin(x*.55+sd)*Math.cos(z*.48-sd*1.3)+.6*Math.sin((x+z)*.31+sd*2)),0,1);return A.clone().lerp(B,t*.62).multiplyScalar(1+(zh(f,sd,2)-.5)*.1);},Mx(0,.19,0)]);}
function zlog(L,x,z,len,r,ry,c=0x7a5a3a){L.push([cyl(r,r,len,7),zjit(c,.12,3),Mx(x,.19+r*.8,z,ry,1,1,1,0,Math.PI/2)]);for(const s of [1,-1])L.push([cyl(r*.86,r*.86,.02,7),0xc9a878,Mx(x+Math.cos(ry)*s*(len/2+.005),.19+r*.8,z-Math.sin(ry)*s*(len/2+.005),ry,1,1,1,0,Math.PI/2)]);}
// round thatched shelter on log posts
function zhut(L,x,z,r,h,obs){const wood=zjit(0x7a5434,.14,2);for(let k=0;k<5;k++){const a=k/5*Math.PI*2+.3;L.push([cyl(.09,.11,h,6),wood,Mx(x+Math.cos(a)*r*.72,.19+h/2,z+Math.sin(a)*r*.72)]);}
 L.push([cyl(r*.95,r,.04,12),zjit(0xb39a6a,.1,4),Mx(x,.2,z)],[new THREE.ConeGeometry(r+.35,h*.42,12,1,true),zjit(0xc9a45c,.18,5),Mx(x,.19+h+h*.13,z)],[new THREE.ConeGeometry(r*.62,h*.4,12),zjit(0xd8b46a,.18,6),Mx(x,.19+h+h*.42,z)],
  [cyl(r+.37,r+.4,.16,12,true),zjit(0xa8843e,.2,7),Mx(x,.19+h-.13,z)],[sph(.12,6,4),0x8a6a3a,Mx(x,.19+h+h*.63,z)]);obs.push([x,z,r+.5]);}
function ztrough(L,x,z,ry,w,fill){L.push([cbox(w,.32,.5,.04),zjit(0x8a5a33,.12,8),Mx(x,.35,z,ry)],[box(w-.12,.04,.38),fill,Mx(x,.49,z,ry)]);for(const s of [1,-1])L.push([box(.08,.3,.6),0x6e4524,Mx(x+Math.cos(ry)*s*(w/2-.1),.3,z-Math.sin(ry)*s*(w/2-.1),ry)]);}

/* ================= zoo enclosures ================= */
const ZOO_KINDS={
 elephants:{n:_t('מתחם הפילים','Elephant Enclosure'),s:4,mk:aElephant,cnt:3,ground:0xd9c38a,deco:'savanna',cost:6200,price:6,ex:4.6},
 giraffes:{n:_t('מתחם הג׳ירפות','Giraffe Enclosure'),s:4,mk:aGiraffe,cnt:3,ground:0xd9c38a,deco:'savanna',cost:5600,price:6,ex:4.5},
 lions:{n:_t('ממלכת האריות','Lion Kingdom'),s:3,mk:()=>aLion(Math.random()<.5),cnt:3,ground:0xcdb67a,deco:'rocks',cost:5200,price:6,ex:4.7,fence:0x555566,tall:true},
 zebras:{n:_t('מתחם הזברות','Zebra Enclosure'),s:3,mk:aZebra,cnt:4,ground:0x9cbf5a,deco:'savanna',cost:3800,price:5,ex:3.9},
 penguins:{n:_t('מושבת הפינגווינים','Penguin Colony'),s:3,mk:aPenguin,cnt:8,ground:0xe8f4fb,deco:'ice',cost:4200,price:5,ex:4.4,fence:0x9fd0ff},
 monkeys:{n:_t('אי הקופים','Monkey Island'),s:3,mk:aMonkey,cnt:6,ground:0x6a9a4a,deco:'jungle',cost:4000,price:5,ex:4.3},
 bears:{n:_t('יער הדובים','Bear Forest'),s:3,mk:aBear,cnt:2,ground:0x7a9a5a,deco:'forest',cost:4600,price:5,ex:4.2,fence:0x555566,tall:true},
 flamingos:{n:_t('אגם הפלמינגו','Flamingo Lake'),s:3,mk:aFlamingo,cnt:7,ground:0x9cbf5a,deco:'pond',cost:3200,price:4,ex:3.6},
};
const ZGROUND2={savanna:0xc4a864,rocks:0xb59a62,ice:0xcfe4f3,jungle:0x55813a,forest:0x627f45,pond:0x84ad48},ZROOF={savanna:0xc9a45c,rocks:0x8a5a3a,ice:0x3a86ff,jungle:0x25a866,forest:0x5b6b3a,pond:0xd8433c},ZSIGNM={};
function mkZoo(key){const Z=ZOO_KINDS[key],g=new THREE.Group(),s=Z.s,E=s*2,F=E-.95,B=F-.9,r=seeded(key.length*17+s),rr=(a,b)=>a+r()*(b-a);
 const L=[],GL=[],obs=[],fc=Z.fence||0x8b5a2b,fh=Z.tall?2.0:1.2,style=Z.tall?'bars':Z.fence?'glass':'wood',D=Z.deco;
 // visitor walkway: stone pad, paving strips and an outer kerb
 L.push([box(E*2-.1,.12,E*2-.1),0xcfc5ad,Mx(0,.06,0)]);
 const pave=zgrad(0xd8cfb8,0xe6dcc4,0,1,.1,s);for(const [x,z,ry] of [[0,(F+E)/2,0],[0,-(F+E)/2,0],[(F+E)/2,0,Math.PI/2],[-(F+E)/2,0,Math.PI/2]]){
  const pg=new THREE.PlaneGeometry(E*2-.1,E-F,Math.round(E*1.4),1).rotateX(-Math.PI/2);L.push([pg,pave,Mx(x,.135,z,ry)],[box(E*2-.1,.2,.14),0xb3a78f,Mx(x+(ry?Math.sign(x)*(E-F)/2-Math.sign(x)*.12:0),.1,z+(ry?0:Math.sign(z)*(E-F)/2-Math.sign(z)*.12),ry)]);}
 zground(L,F,Z.ground,ZGROUND2[D],Math.round(F*1.6),s+key.length);
 // fence: stone base wall with a cap, then posts and rails (wood), steel bars (tall) or glass panels (penguins)
 const wallH=style==='wood'?.32:.45;
 for(const [x,z,ry] of [[0,F,0],[0,-F,0],[F,0,Math.PI/2],[-F,0,Math.PI/2]]){L.push([cbox(2*F+.3,wallH,.3,.04),zstone(0xb4a993,4,.12),Mx(x,wallH/2,z,ry)],[box(2*F+.38,.05,.38),0xddd3bf,Mx(x,wallH+.025,z,ry)]);}
 const side=(step,f)=>{const n=Math.max(2,Math.round(2*F/step));for(let k=0;k<=n;k++){const t=-F+k*2*F/n;f(t,F,0);f(t,-F,0);if(k>0&&k<n){f(F,t,1);f(-F,t,1);}}};
 const rail=(y,h,w,c)=>{for(const [x,z,ry] of [[0,F,0],[0,-F,0],[F,0,Math.PI/2],[-F,0,Math.PI/2]])L.push([box(2*F,h,w),c,Mx(x,y,z,ry)]);};
 if(style==='wood'){const wd=zjit(fc,.14,6);side(1.25,(x,z)=>L.push([box(.13,fh-wallH+.05,.13),wd,Mx(x,(fh+wallH)/2,z)],[new THREE.ConeGeometry(.11,.12,4),zjit(0x6e4524,.1,7),Mx(x,fh+.11,z,Math.PI/4)]));
  rail(fh-.15,.09,.06,wd);rail(wallH+(fh-wallH)*.45,.09,.06,wd);}
 else if(style==='bars'){const n2=Math.round(2*F/.22);side(2,(x,z)=>L.push([cbox(.14,fh-wallH+.1,.14,.03),0x3f4250,Mx(x,(fh+wallH)/2,z)],[sph(.09,6,4),0x3f4250,Mx(x,fh+.12,z)]));
  for(let k=0;k<n2;k++){const t=-F+(k+.5)*2*F/n2;for(const [x,z] of [[t,F],[t,-F],[F,t],[-F,t]])L.push([cyl(.017,.017,fh-wallH,4,true),fc,Mx(x,(fh+wallH)/2,z)]);}
  rail(fh-.04,.07,.07,0x3f4250);rail(wallH+.12,.06,.06,0x3f4250);}
 else{side(1.7,(x,z)=>L.push([box(.08,fh-wallH+.15,.08),0x9aa0aa,Mx(x,(fh+wallH)/2+.07,z)]));rail(fh+.15,.06,.1,0x9aa0aa);
  for(const [x,z,ry] of [[0,F,0],[0,-F,0],[F,0,Math.PI/2],[-F,0,Math.PI/2]])GL.push([box(2*F,fh-wallH+.1,.04),0xffffff,Mx(x,(fh+wallH)/2+.05,z,ry)]);}
 // entrance sign: timber posts on stone footings, framed board and a little gabled roof (in the theme colour)
 const sz=F+.27,top=fh+1.5,dw=0x6e4524;
 for(const x of [-1.85,1.85])L.push([cbox(.34,.34,.34,.05),zstone(0xb4a993,9),Mx(x,.17,sz)],[cbox(.2,top,.2,.04),zjit(dw,.1,8),Mx(x,top/2,sz)],[new THREE.ConeGeometry(.15,.16,4),dw,Mx(x,top+.08,sz,Math.PI/4)]);
 L.push([cbox(3.75,1.02,.1,.03),dw,Mx(0,fh+.86,sz)],[box(4.0,.14,.16),dw,Mx(0,top-.02,sz)]);
 for(const sd of [1,-1])L.push([box(4.25,.05,.42),zjit(ZROOF[D],.1,sd+5),Mx(0,top+.2,sz+sd*.17,0,1,1,1,sd*.62)]);L.push([box(4.3,.07,.07),dw,Mx(0,top+.32,sz)]);
 const sm=ZSIGNM[Z.n]||(ZSIGNM[Z.n]=new THREE.MeshStandardMaterial({map:signTex(Z.n,'#25a866'),roughness:.6}));mesh(new THREE.PlaneGeometry(3.45,.86),sm,0,fh+.86,sz+.056,g,false);
 // scenery by theme
 const tufts=(n,c,h=.44)=>{for(let k=0;k<n;k++){const a=r()*6.283,d=rr(.25,.98)*B;ztuft(L,Math.cos(a)*d,Math.sin(a)*d,h*rr(.8,1.2),c,k);}};
 if(D==='savanna'){const big=key==='elephants',gir=key==='giraffes',k=s/4;
  zpond(L,g,B*.42,B*.38,1.5*k+.2,1.15*k+.2,s*7+1,0x8a7458,0x9a8a70);obs.push([B*.42,B*.38,1.4*k+.3]);
  zacacia(L,-B*.55,B*.42,gir?1.3:big?1.05:.82,1);obs.push([-B*.55,B*.42,.6]);
  zrock(L,-B*.62,-B*.15,.9*k,.62*k,.75*k,0x9a8a70,0);zrock(L,-B*.38,-B*.28,.55*k,.4*k,.5*k,0xa8987a,1,1);zrock(L,B*.72,-B*.05,.45*k,.32*k,.4*k,0x8f8676,2);obs.push([-B*.55,-B*.2,1.2*k]);
  zhut(L,B*.55,-B*.6,big?2.0:gir?1.7:1.35,big?3.6:gir?3.0:2.3,obs);
  if(big){ztrough(L,-B*.05,-B*.72,0,1.8,0xc9b25a);L.push([ZR0[0],zjit(0xd9c070,.2,3),Mx(-B*.05,.62,-B*.72,0,.6,.2,.22)]);zlog(L,-B*.7,B*.0,2.0,.2,.4);zlog(L,-B*.62,B*.05,1.5,.16,.9,0x8a6a48);}
  else if(gir){const fx=-B*.1,fz=-B*.65;L.push([cyl(.07,.08,3.6,7),0x6e4524,Mx(fx,.19+1.8,fz)],[cyl(.38,.28,.42,8,true),zjit(0x8a5a33,.12,2),Mx(fx,3.75,fz)],[cyl(.28,.28,.03,8),0x6e4524,Mx(fx,3.55,fz)],[ZR0[1],zjit(0xd9c070,.2,4),Mx(fx,3.98,fz,0,.36,.2,.36)]);zlog(L,B*.1,B*.75,1.6,.15,.2);}
  else{ztrough(L,-B*.05,-B*.7,0,1.4,0xc9b25a);zbush(L,B*.75,B*.8,.45,0x7a9a48,1);}
  tufts(big||gir?16:12,0xb9a95a);}
 else if(D==='rocks'){// pride rock with a lounging slab, a shady den and dry grass
  zrock(L,-B*.35,-B*.45,1.5,1.0,1.25,0x9e8c70,0);zrock(L,-B*.05,-B*.6,1.1,.85,1.0,0xab9a7c,1,.7);zrock(L,-B*.6,-B*.1,.9,.6,.85,0x968670,2,1.4);
  L.push([ZR0[0],zstone(0xb3a284,5),Mx(-B*.3,1.55,-B*.45,.4,1.45,.22,1.15)]);obs.push([-B*.3,-B*.42,1.9]);
  zrock(L,B*.55,-B*.55,.95,.95,.8,0x9a8a72,3);zrock(L,B*.2,-B*.68,.7,.75,.7,0xa6967a,1,2);L.push([ZR0[1],zstone(0xa8987a,6),Mx(B*.38,1.25,-B*.6,.2,1.0,.18,.75)],[sph(1,8,6),0x2a221c,Mx(B*.38,.5,-B*.46,0,.45,.42,.22)]);obs.push([B*.4,-B*.6,1.1]);
  ztrough(L,B*.55,B*.45,.6,1.2,0x3a7fb0);zlog(L,-B*.5,B*.55,1.9,.17,.8,0x8a7a64);zrock(L,B*.05,B*.62,.35,.25,.3,0x968670,2);zacacia(L,B*.78,B*.05,.62,2);obs.push([B*.78,B*.05,.5]);zbush(L,-B*.85,B*.8,.4,0x7a8a48,3);
  tufts(14,0xc8b060,.4);}
 else if(D==='ice'){// pool with floes, an ice cave, snow drifts and a fish bucket
  zpond(L,g,B*.18,-B*.32,2.2,1.55,31,0xbfe0f2,0x8fa6b8);obs.push([-B*.62,-B*.55,1.0]);
  for(const [x,z,rd] of [[B*.05,-B*.45,.42],[B*.5,-B*.22,.32],[B*.3,-B*.62,.26]])L.push([cyl(rd,rd*1.08,.12,6),zjit(0xf4fbff,.06,2),Mx(x,.24,z,rd*9)]);
  L.push([ZR[1],zstone(0xdff0fa,3,.12),Mx(-B*.62,.19,-B*.55,.4,1.25,1.0,1.1)],[ZR[2],zstone(0xcfe6f5,4,.12),Mx(-B*.3,.19,-B*.75,1,.7,.55,.6)],[sph(1,8,6),0x1d2f45,Mx(-B*.5,.4,-B*.3,.5,.5,.48,.25)]);
  for(const [k,x,z,w,h] of [[0,-B*.2,B*.78,.7,.55],[1,-B*.05,B*.66,.45,.35],[2,B*.78,B*.15,.6,.5],[3,-B*.82,B*.0,.5,.42]])L.push([cbox(w,h,w*.9,.05),zjit(0xd6ecfa,.08,k),Mx(x,.19+h/2,z,k*.9)]);
  for(const [x,z,w] of [[B*.7,B*.6,.9],[-B*.75,B*.35,1.1],[B*.8,-B*.75,.7]])L.push([ZR0[0],zjit(0xf6fbff,.05,4),Mx(x,.19,z,x,w,.28,w*.7)]);
  L.push([cyl(.18,.15,.3,8),0x3a86ff,Mx(B*.1,.34,B*.8)],[cyl(.16,.16,.02,8),0x9aa0aa,Mx(B*.1,.5,B*.8)]);for(let k=0;k<3;k++)L.push([new THREE.ConeGeometry(.04,.2,4),0xb8c4cc,Mx(B*.1+(k-1)*.07,.55,B*.8,0,1,1,1,.9+k*.3,0)]);}
 else if(D==='jungle'){// climbing frame with platforms, ladder, net, rope bridge and a tyre swing
  const wd=zjit(0x8b5a2b,.14,3),rope=0xc9a46a,P0=1.35;
  for(const [x,z] of [[-P0,-P0],[P0,-P0],[-P0,P0],[P0,P0]])L.push([cyl(.1,.13,3.4,7),wd,Mx(x,.19+1.7,z)],[new THREE.ConeGeometry(.15,.18,7),0x6e4524,Mx(x,3.68,z)]);
  for(let k=0;k<5;k++)L.push([box(2.95,.06,.5),zjit(0xa8784a,.1,k),Mx(0,2.2,-1.1+k*.55)]);
  L.push([box(1.4,.06,1.0),zjit(0xa8784a,.1,9),Mx(-P0+.7,1.15,P0+.15)],[box(.06,.06,2.7),wd,Mx(P0,2.85,0)],[box(.06,.06,2.7),wd,Mx(-P0,2.85,0)]);
  for(const x of [-.25,.25])L.push(bm([P0+.55,.19,x+.4],[P0+.05,2.2,x+.4],.035,0x6e4524,5));for(let k=1;k<7;k++){const t=k/7;L.push([cyl(.025,.025,.5,4),0x6e4524,Mx(P0+.55-.5*t,.19+2.0*t,.4,0,1,1,1,Math.PI/2,0)]);}
  for(let k=0;k<5;k++){L.push(bm([-P0,.4+k*.42,-P0],[P0,.4+k*.42,-P0],.018,rope,4));L.push(bm([-P0+k*.675,.25,-P0],[-P0+k*.675,2.15,-P0],.018,rope,4));}
  const tx=-B*.72,tz=-B*.62,cat=[];for(let k=0;k<=6;k++){const t=k/6;cat.push([lerp(-P0,tx,t),2.2-Math.sin(Math.PI*t)*.45+(2.0-2.2)*t,lerp(-P0,tz,t)]);}L.push([ztube(cat,cat.map(()=>.03),4),rope]);
  L.push(bm([.6,2.2,P0],[.6,1.0,P0],.02,rope,4),[new THREE.TorusGeometry(.26,.09,5,10),0x2a2a2e,Mx(.6,.95,P0,0,1,1,1,Math.PI/2)]);
  for(let k=0;k<4;k++){L.push([ztube([[.2+k*.06,2.28,-.3],[.24+k*.06,2.3,-.18],[.22+k*.06,2.36,-.06]],[.025,.028,.02],5),0xf5d33a]);}
  obs.push([0,0,2.1]);
  treeMesh(g,'palm',tx,tz,.5);treeMesh(g,'oak',B*.8,B*.74,.42);zbush(L,-B*.75,B*.7,.55,0x3f7a34,1);zbush(L,B*.75,-B*.55,.5,0x4a8a3a,2);zbush(L,B*.2,B*.85,.4,0x3f7a34,3);
  zrock(L,-B*.7,B*.15,.55,.4,.5,0x7f8a70,1);zrock(L,B*.8,B*.05,.4,.3,.35,0x7f8a70,2);obs.push([tx,tz,.6],[B*.8,B*.74,.6]);tufts(10,0x4f8a3a,.36);}
 else if(D==='forest'){// den in a rocky mound, pines, pond with stones, fallen log and stumps
  zrock(L,-B*.45,-B*.55,1.7,1.25,1.45,0x8a8478,0);zrock(L,-B*.05,-B*.75,.8,.6,.7,0x948e80,1,1);L.push([sph(1,8,6),0x221c18,Mx(-B*.35,.55,-B*.2,.35,.6,.55,.3)]);obs.push([-B*.42,-B*.55,1.9]);
  treeMesh(g,'pine',B*.6,-B*.5,.55);treeMesh(g,'pine',-B*.75,B*.2,.5);obs.push([B*.6,-B*.5,.6],[-B*.75,B*.2,.6]);
  zpond(L,g,B*.32,B*.42,1.3,1.0,41,0x6f6a50,0x8a8478);obs.push([B*.32,B*.42,1.2]);
  zlog(L,-B*.25,B*.55,2.0,.2,.6,0x6e5238);for(const [x,z] of [[B*.15,-B*.2],[-B*.7,B*.75]])L.push([cyl(.22,.26,.35,7),zjit(0x6e5238,.12,2),Mx(x,.36,z)],[cyl(.2,.2,.02,7),0xc9a878,Mx(x,.54,z)]);
  zbush(L,B*.85,B*.05,.5,0x3f6a30,1);zbush(L,-B*.85,-B*.05,.45,0x46733a,2);zbush(L,B*.05,B*.88,.4,0x3f6a30,3);tufts(10,0x5a7f3a,.3);}
 else if(D==='pond'){// lagoon with reeds, lily pads, mud nests and a sandy shore
  zpond(L,g,0,-B*.05,B*.8,B*.68,51,0xd8c79a,0x9a948a);
  for(let k=0;k<6;k++){const a=k*1.05+.4,x=Math.cos(a)*B*.32,z=-B*.05+Math.sin(a)*B*.28;L.push([cyl(.2,.22,.02,8),zjit(0x3f8a3a,.15,k),Mx(x,.25,z,a)]);if(k%2===0)L.push([new THREE.ConeGeometry(.06,.1,5),0xff8fb0,Mx(x+.05,.3,z)]);}
  const reeds=(x,z,n)=>{for(let k=0;k<n;k++){const a=k*2.4,dx=Math.cos(a)*.14*(k%3),dz=Math.sin(a)*.14*(k%3),h=.9+((k*7)%5)*.12;L.push([cyl(.012,.016,h,3),0x5a8a3a,Mx(x+dx,.19+h/2,z+dz,0,1,1,1,dx*.4,-dx*.4)]);if(k%2===0)L.push([cyl(.03,.03,.14,5),0x6e4524,Mx(x+dx*1.1,.19+h-.05,z+dz*1.1)]);}};
  for(const [x,z] of [[-B*.8,-B*.55],[B*.82,-B*.35],[-B*.6,B*.62],[B*.55,B*.7],[B*.1,-B*.85]])reeds(x,z,7);
  for(const [x,z] of [[-B*.82,B*.15],[-B*.7,B*.35],[B*.8,B*.25]])L.push([cyl(.15,.26,.18,7),zjit(0x8a6a4a,.1,3),Mx(x,.28,z)],[cyl(.11,.11,.02,7),0x5e4632,Mx(x,.375,z)]);
  zbush(L,B*.88,B*.88,.4,0x5f8f3a,1);zbush(L,-B*.9,-B*.88,.45,0x5f8f3a,2);tufts(10,0x6fa040,.32);}
 const st=new THREE.Mesh(zvc(L),VCM);st.castShadow=st.receiveShadow=true;g.add(st);if(GL.length)mesh(vc(GL),M(0xd6f1ff,{t:.3,r:.1}),0,0,0,g,false);
 // animals (shared geometry per species), kept clear of the big props
 const free=(x,z)=>obs.every(([ox,oz,or])=>Math.hypot(x-ox,z-oz)>or),pick=(rf)=>{let x=0,z=0;for(let k=0;k<10;k++){x=(rf()*2-1)*B;z=(rf()*2-1)*B;if(free(x,z))break;}return [x,z];};
 const A=[];for(let k=0;k<Z.cnt;k++){const a=Z.mk();const sc=.85+r()*.3;a.g.scale.setScalar(sc);[a.x,a.z]=pick(r);a.h=r()*6.28;a.t=r()*4;a.ph=r()*6;a.idle=true;a.g.position.set(a.x,.18,a.z);g.add(a.g);A.push(a);}
 const R=(F+E)/2,spots=[];for(let i=0;i<24;i++){const p=(i+.5)/24*4,sd=Math.floor(p),f=p-sd,c=-R+f*2*R;spots.push(sd===0?[c,R]:sd===1?[R,-c]:sd===2?[-c,-R]:[-R,c]);}g.userData.spots=spots;g.userData.faceIn=true;
 let t=0;g.userData.anim=(dt)=>{t+=dt;for(const a of A){a.t-=dt;if(a.t<=0){[a.tx,a.tz]=pick(Math.random);a.t=rnd(3,9);a.idle=Math.random()<.4;}
  let mv=false;if(!a.idle){const dx=a.tx-a.x,dz=a.tz-a.z,d=Math.hypot(dx,dz);if(d>.3){let dh=Math.atan2(dx,dz)-a.h;dh=Math.atan2(Math.sin(dh),Math.cos(dh));a.h+=clamp(dh,-dt*1.5,dt*1.5);a.x+=Math.sin(a.h)*a.sp*dt;a.z+=Math.cos(a.h)*a.sp*dt;mv=true;a.ph+=dt*a.sp*5;}else a.idle=true;}
  a.x=clamp(a.x,-B,B);a.z=clamp(a.z,-B,B);a.g.position.x=a.x;a.g.position.z=a.z;a.g.rotation.y=a.h;
  for(let i=0;i<a.legs.length;i++){const l=a.legs[i];l.rotation.x=mv?Math.sin(a.ph+((i===0||i===3)?0:Math.PI))*.45:smooth(l.rotation.x,0,dt*4);}
  if(a.head)a.head.rotation.x=smooth(a.head.rotation.x,a.idle?.35+Math.sin(t*.8+a.x)*.1:0,dt*2);
  if(a.waddle&&a.body)a.body.rotation.z=mv?Math.sin(a.ph)*.18:0;if(a.climb&&a.body)a.body.position.y=a.idle?Math.abs(Math.sin(t*2.2+a.x))*.7:0;}};
 return g;}
for(const [k,Z] of Object.entries(ZOO_KINDS))RIDES_MORE['zoo_'+k]={n:Z.n,s:Z.s,cost:Z.cost,price:Z.price,cap:20,dur:30,ex:Z.ex,in:.3,na:0,up:Math.round(Z.cost*.02),mk:()=>mkZoo(k),d:_t('גן החיות','Zoo'),cat:'zoo',view:true,zoo:true};
Object.assign(RIDES,RIDES_MORE);
for(const [k,c] of [['carousel','family'],['cups','family'],['wheel','family'],['swings','family'],['bumper','family'],['ship','thrill'],['tower','thrill']])RIDES[k].cat=c;
