
/* ================= hills and mountains ================= */
// G.h[k] is the height the player gave tile k, in whole metres. The ground drawn over it is a smooth,
// faceted surface on a 1 m grid: rock on steep faces, meadows on gentle ones, snow on high peaks.
// Paths, stalls, ride gates, the park gate and low coaster track stay at ground level: on a low hill
// they cut a pass, on a tall one they run through a tunnel with a stone portal. Coaster track higher
// up runs inside the mountain when the mountain is taller than it, and the ground dips under it
// otherwise. A ride placed on a hill stands on a stage at the height of its highest tile.
const HMAX=24;
const HILLC={raise:15,lower:10};
function carveH(k){const t=G.type[k];
 if(t===TY.PATH)return 4;if(t===TY.GATE||t===TY.STALL)return 5.5;if(t===TY.PARK)return 6;
 if(t===TY.TRACK){let c=4;for(const e of TRK[k])if(e.lo<3)c=Math.max(c,Math.ceil(e.hi+3));return c;}
 return 0;}
const isWalkT=t=>t===TY.PATH||t===TY.GATE||t===TY.STALL||t===TY.PARK;
// can guests or trains pass from tunnel tile a into tile b?
function hOpen(a,b){const ta=G.type[a],tb=G.type[b];if(isWalkT(ta)||isWalkT(tb))return isWalkT(ta)&&isWalkT(tb)&&!G.wet[b];
 if(ta===TY.TRACK&&tb===TY.TRACK)return TRK[a].some(e=>e.lo<3&&TRK[b].some(f=>f.lo<3&&f.cid===e.cid));return false;}
// a bridge piece inside a mountain taller than its head-room: the walkway runs through it as a tunnel
const BT_CLEAR=3.2,BT_ROCK=1;
function elBuried(k,lv,c){return lv>0&&G.h[k]>=pTop(lv,c)*LV+BT_CLEAR+BT_ROCK;}
const BTN=new Int32Array(NN).fill(-1),BTF=new Float32Array(NN),BTR=new Float32Array(NN);
// the level at which the buried bridge on tile k leaves towards d, or -99 when it does not
function btLink(k,d){const n=BTN[k];if(n<0)return -99;const c=PE[n],lv=nLv(n),h=exitH(c,lv,d);if(h<-90)return -99;const i=k%N,j=(k/N)|0,a=i+DIRV[d][0],b=j+DIRV[d][1];
 if(!inB(a,b)||linkAt(ti(a,b),h,(d+2)%4)<0)return -99;return h;}

/* ---------- noise ---------- */
function vnoise(x,z){const i=Math.floor(x),j=Math.floor(z),a=x-i,b=z-j,u=a*a*(3-2*a),v=b*b*(3-2*b),h=(p,q)=>hash(p*157+q*311+17);
 return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v);}
const fbm=(x,z)=>.5*vnoise(x/7,z/7)+.3*vnoise(x/3.3+9,z/3.3+4)+.2*vnoise(x/1.6+2,z/1.6+7);
const ridged=(x,z)=>1-Math.abs(2*vnoise(x/4.5+31,z/4.5+17)-1);

/* ---------- the height field ---------- */
const HR=T,FN=N*HR+1,FS=T/HR,fx=a=>-HALF+a*FS;          // fine grid: one point per metre
const FF=new Float32Array(FN*FN),FPIN=new Uint8Array(FN*FN),FLB=new Float32Array(FN*FN),FUB=new Float32Array(FN*FN),FTMP=new Float32Array(FN*FN);
const MODE=new Uint8Array(NN),ROOF=new Float32Array(NN),TLB=new Float32Array(NN),TUB=new Float32Array(NN),TOPV=new Float32Array(NN),CENV=new Float32Array(NN),TGT=new Float32Array(NN);
// MODE: 0 flat (or a pass cut through the hill) · 1 hill · 2 tunnel at ground level under the hill
function hView(p,k){return MODE[k]===0?0:Math.min(Math.max(FF[p],TLB[k]),TUB[k]);}
function surfAt(x,z){const a=(x+HALF)/FS,b=(z+HALF)/FS,i=Math.floor(a/HR),j=Math.floor(b/HR);if(!inB(i,j))return 0;const k=ti(i,j);if(!MODE[k])return 0;
 const a0=Math.min(FN-2,Math.floor(a)),b0=Math.min(FN-2,Math.floor(b)),u=a-a0,v=b-b0,p=b0*FN+a0;
 const f=lerp(lerp(FF[p],FF[p+1],u),lerp(FF[p+FN],FF[p+FN+1],u),v);return Math.min(Math.max(f,TLB[k]),TUB[k]);}
function hClassify(){
 for(let k=0;k<NN;k++){const h=G.h[k];TLB[k]=0;TUB[k]=99;ROOF[k]=0;MODE[k]=0;TGT[k]=0;if(!h)continue;
  const c=carveH(k);if(c){if(h<=c)continue;MODE[k]=2;ROOF[k]=c;}else MODE[k]=1;}
 // a tunnel needs mountain on every side it does not open to; otherwise it is a pass cut through the hill
 for(let k=0;k<NN;k++){if(MODE[k]!==2)continue;const i=k%N,j=(k/N)|0;
  for(let d=0;d<4;d++){const a=i+DIRV[d][0],b=j+DIRV[d][1],kk=inB(a,b)?ti(a,b):-1;if(kk>=0&&hOpen(k,kk))continue;if(kk<0||G.h[kk]<2){MODE[k]=0;ROOF[k]=0;break;}}}
 // bridges running through a mountain
 BTN.fill(-1);
 for(let k=0;k<NN;k++){if(MODE[k]!==1)continue;for(const [lv,c] of elsAt(k)){if(!elBuried(k,lv,c))continue;BTN[k]=nodeOf(k,lv);BTF[k]=lv*LV;BTR[k]=pTop(lv,c)*LV+BT_CLEAR;break;}}
 const ringed=k=>{const i=k%N,j=(k/N)|0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const a=i+di,b=j+dj;if(!inB(a,b)||!MODE[ti(a,b)])return false;}return true;};
 for(let k=0;k<NN;k++){if(!MODE[k])continue;const h=G.h[k];if(MODE[k]===2)TLB[k]=ROOF[k]+1.3;
  if(G.type[k]===TY.RIDE){const o=OBJ.get(G.own[k]);if(o&&o.stage)TUB[k]=o.stage-.35;}
  if(BTN[k]>=0)TLB[k]=Math.max(TLB[k],BTR[k]+BT_ROCK);
  for(const [lv] of elsAt(k))if(lv>0&&nodeOf(k,lv)!==BTN[k])TUB[k]=Math.min(TUB[k],lv*LV-.5);
  // track higher up: inside the mountain when the mountain is taller than it all round, otherwise the ground dips under it
  for(const e of TRK[k]){if(e.lo<3)continue;if(h>=e.lo+1&&e.hi+2.2<=h+3&&ringed(k))TLB[k]=Math.max(TLB[k],e.hi+2.2);else TUB[k]=Math.min(TUB[k],e.lo-.8);}
  if(TUB[k]<.05){MODE[k]=0;continue;}TGT[k]=Math.min(Math.max(h,TLB[k]),TUB[k]);}}
function hField(){const tv=(i,j)=>inB(i,j)?TGT[ti(i,j)]:0,H2=HR/2;
 for(let b=0;b<FN;b++)for(let a=0;a<FN;a++){const p=b*FN+a,u=(a-H2)/HR,v=(b-H2)/HR,i=Math.floor(u),j=Math.floor(v),fu=u-i,fv=v-j;
  FF[p]=lerp(lerp(tv(i,j),tv(i+1,j),fu),lerp(tv(i,j+1),tv(i+1,j+1),fu),fv);
  // the tiles this point touches: one inside a tile, two on an edge, four on a corner
  const i0=a%HR?Math.floor(a/HR):a/HR-1,i1=Math.floor(a/HR),j0=b%HR?Math.floor(b/HR):b/HR-1,j1=Math.floor(b/HR);let pin=0,lb=0,ub=99;
  for(let jj=j0;jj<=j1;jj++)for(let ii=i0;ii<=i1;ii++){if(!inB(ii,jj)){pin=1;continue;}const k=ti(ii,jj);if(!MODE[k])pin=1;lb=Math.max(lb,TLB[k]);ub=Math.min(ub,TUB[k]);}
  FPIN[p]=pin;FLB[p]=lb;FUB[p]=ub;}
 const pinAll=()=>{for(let p=0;p<FN*FN;p++)FF[p]=FPIN[p]?0:Math.min(Math.max(FF[p],FLB[p]),FUB[p]);};pinAll();
 for(let pass=0;pass<3;pass++){FTMP.set(FF);for(let b=1;b<FN-1;b++)for(let a=1;a<FN-1;a++){const p=b*FN+a;
   FF[p]=(4*FTMP[p]+2*(FTMP[p-1]+FTMP[p+1]+FTMP[p-FN]+FTMP[p+FN])+FTMP[p-FN-1]+FTMP[p-FN+1]+FTMP[p+FN-1]+FTMP[p+FN+1])/16;}pinAll();}
 for(let b=0;b<FN;b++)for(let a=0;a<FN;a++){const p=b*FN+a;if(FF[p]<=0)continue;const x=fx(a),z=fx(b);FF[p]*=1+.42*(fbm(x,z)-.5)+.26*(ridged(x,z)-.55)*Math.min(1,FF[p]/6);}
 pinAll();}

/* ---------- drawing ---------- */
const HILLS={max:0,top:null,wall:null,fall:null,fallT:null};
HILLS.top=mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.93,flatShading:true}),0,0,0,scene,true);
HILLS.wall=mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,flatShading:true,side:THREE.DoubleSide}),0,0,0,scene,true);
HILLS.fallT=canvasTex(64,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(120,190,240,.35)');g.addColorStop(.25,'rgba(200,235,255,.9)');g.addColorStop(.75,'rgba(200,235,255,.9)');g.addColorStop(1,'rgba(120,190,240,.35)');x.fillStyle=g;x.fillRect(0,0,w,h);
 for(let n=0;n<70;n++){x.fillStyle=`rgba(255,255,255,${.35+Math.random()*.55})`;x.fillRect(4+Math.random()*(w-8),Math.random()*h,1.5+Math.random()*2.5,10+Math.random()*30);}});
HILLS.fallT.wrapS=HILLS.fallT.wrapT=THREE.RepeatWrapping;
HILLS.fall=mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({map:HILLS.fallT,transparent:true,roughness:.25,emissive:0x2a5a7a,emissiveIntensity:.35,side:THREE.DoubleSide,depthWrite:false}),0,0,0,scene,false);
const H_HC=c=>new THREE.Color(c);
const H_ROCKS=[0x9b8f7c,0x8c8070,0xa79b86,0x7f7466,0x968a76,0xb0a48e].map(H_HC),H_ROCKS2=[0x8f8578,0x7a7064,0x9d9285].map(H_HC);
const H_SNOW=[0xf6f9fc,0xeef3f9,0xe6edf5].map(H_HC),H_SCREE=[0x9c8a5e,0x8f7d52,0xa59368].map(H_HC);
const H_GRASS0=H_HC(0x6fba4e),H_GRASS1=H_HC(0x4f9a3e),H_GRASS2=H_HC(0x3f7f3a),H_TDARK=H_HC(0x3d362e),H_TWALL=H_HC(0x5a5248),H_PSTONE=H_HC(0x9a948a),H_PSTONE2=H_HC(0x7d766a),H_PKEY=H_HC(0xb3ab9c);
const _hc=new THREE.Color();
function hColor(ny,y,x,z,r){const sn=15.5+3.5*(vnoise(x/9+5,z/9+3)-.5);
 if(y>sn&&ny>.42)return H_SNOW[(r*3)|0];
 const rk=y<3?.42:y<7?.52:.64;
 if(ny<rk)return y>sn-1.5?H_ROCKS2[(r*3)|0]:H_ROCKS[(r*6)|0];
 if(ny<rk+.12&&y>4)return H_SCREE[(r*3)|0];
 const t=clamp(y/12,0,1);_hc.copy(H_GRASS0).lerp(t<.5?H_GRASS1:H_GRASS2,t<.5?t*2:(t-.5)*2);_hc.offsetHSL(0,0,(r-.5)*.05);return _hc;}
function rebuildHills(){S.dirtyHills=false;let any=0;for(let k=0;k<NN;k++)if(G.h[k]){any=1;break;}
 const P=[],C=[],WP=[],WC=[],FP=[],FU=[];
 const tri=(A,Bv,Cv,col,arrP,arrC)=>{arrP.push(...A,...Bv,...Cv);for(let q=0;q<3;q++)arrC.push(col.r,col.g,col.b);};
 const wq=(a,b,c,d,col)=>{tri(a,b,c,col,WP,WC);tri(a,c,d,col,WP,WC);};
 // an upright box turned by ang around the vertical axis
 const obox=(x,y,z,w,h,d,ang,col)=>{const ca=Math.cos(ang),sa=Math.sin(ang),pt=(u,v,yy)=>[x+u*ca+v*sa,yy,z-u*sa+v*ca],w2=w/2,d2=d/2;
  const c=[pt(-w2,-d2,y),pt(w2,-d2,y),pt(w2,d2,y),pt(-w2,d2,y),pt(-w2,-d2,y+h),pt(w2,-d2,y+h),pt(w2,d2,y+h),pt(-w2,d2,y+h)];
  wq(c[4],c[5],c[6],c[7],col);wq(c[0],c[1],c[5],c[4],col);wq(c[1],c[2],c[6],c[5],col);wq(c[2],c[3],c[7],c[6],col);wq(c[3],c[0],c[4],c[7],col);};
 HILLS.max=0;TOPV.fill(0);CENV.fill(0);
 if(any){hClassify();hField();const POPEN=new Map();
  for(let k=0;k<NN;k++){if(!MODE[k])continue;const i=k%N,j=(k/N)|0,a0=i*HR,b0=j*HR;let top=0;
   for(let b=b0;b<=b0+HR;b++)for(let a=a0;a<=a0+HR;a++)top=Math.max(top,hView(b*FN+a,k));TOPV[k]=top;CENV[k]=hView((b0+HR/2)*FN+a0+HR/2,k);HILLS.max=Math.max(HILLS.max,top);
   // the surface, two triangles per metre
   for(let b=b0;b<b0+HR;b++)for(let a=a0;a<a0+HR;a++){const p=b*FN+a,h00=hView(p,k),h10=hView(p+1,k),h01=hView(p+FN,k),h11=hView(p+FN+1,k);if(h00<.02&&h10<.02&&h01<.02&&h11<.02)continue;
    const x0=fx(a),x1=fx(a+1),z0=fx(b),z1=fx(b+1),lift=h=>h>.001?h+.04:0,c00=[x0,lift(h00),z0],c10=[x1,lift(h10),z0],c01=[x0,lift(h01),z1],c11=[x1,lift(h11),z1];
    const tris=Math.abs(h00-h11)<Math.abs(h10-h01)?[[c00,c01,c11],[c00,c11,c10]]:[[c00,c01,c10],[c01,c11,c10]];
    for(const [A,Bv,Cv] of tris){const ux=Bv[0]-A[0],uy=Bv[1]-A[1],uz=Bv[2]-A[2],vx=Cv[0]-A[0],vy=Cv[1]-A[1],vz=Cv[2]-A[2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,l=Math.hypot(nx,ny,nz)||1;
     const my=(A[1]+Bv[1]+Cv[1])/3,mx=(A[0]+Bv[0]+Cv[0])/3,mz=(A[2]+Bv[2]+Cv[2])/3;tri(A,Bv,Cv,hColor(ny/l,my,mx,mz,hash(p*2+(A===c00&&Bv===c01&&Cv!==c10?0:1))),P,C);}}
   // a tunnel: dark ceiling and walls inside, a stone portal where it opens out
   if(MODE[k]===2){const r=ROOF[k],x0=tc(i)-T/2,x1=tc(i)+T/2,z0=tc(j)-T/2,z1=tc(j)+T/2;wq([x0,r,z0],[x1,r,z0],[x1,r,z1],[x0,r,z1],H_TDARK);
    for(let d=0;d<4;d++){const [dx,dz]=DIRV[d],ni=i+dx,nj=j+dz,kk=inB(ni,nj)?ti(ni,nj):-1,ex=tc(i)+dx*T/2,ez=tc(j)+dz*T/2,px=-dz,pz=dx;
     const A=[ex+px*T/2,0,ez+pz*T/2],Bq=[ex-px*T/2,0,ez-pz*T/2],at=(q,y)=>[q[0],y,q[2]];
     if(kk<0||!hOpen(k,kk)){wq(at(A,0),at(Bq,0),at(Bq,r),at(A,r),H_TWALL);continue;}
     if(MODE[kk]===2){if(ROOF[kk]<r)wq(at(A,ROOF[kk]),at(Bq,ROOF[kk]),at(Bq,r),at(A,r),H_TWALL);continue;}
     const ang=Math.atan2(dx,dz),ox=ex+dx*.25,oz=ez+dz*.25;
     for(const s of [-1,1])obox(ox+px*s*(T/2-.35),0,oz+pz*s*(T/2-.35),.7,r+.2,.8,ang,H_PSTONE);
     obox(ox,r-.45,oz,T+.5,.9,.9,ang,H_PSTONE2);obox(ox,r+.45,oz,T+.9,.35,1.0,ang,H_PSTONE);obox(ox,r-.75,oz,.7,1.05,.95,ang,H_PKEY);
     for(const s of [-1,1])obox(ox+px*s*(T/2-.95),r-1.1,oz+pz*s*(T/2-.95),.55,.55,.85,ang+s*.0,H_PSTONE2);}}
   // a bridge tunnel: dark ceiling and walls along the walkway, a stone portal where it comes out of the mountain
   if(BTN[k]>=0){const r=BTR[k],f0=BTF[k]-.3,x0=tc(i)-T/2,x1=tc(i)+T/2,z0=tc(j)-T/2,z1=tc(j)+T/2;wq([x0,r,z0],[x1,r,z0],[x1,r,z1],[x0,r,z1],H_TDARK);
    for(let d=0;d<4;d++){const [dx,dz]=DIRV[d],ni=i+dx,nj=j+dz,kk=inB(ni,nj)?ti(ni,nj):-1,ex=tc(i)+dx*T/2,ez=tc(j)+dz*T/2,px=-dz,pz=dx;
     const A=[ex+px*T/2,0,ez+pz*T/2],Bq=[ex-px*T/2,0,ez-pz*T/2],at=(q,y)=>[q[0],y,q[2]],h=btLink(k,d);
     if(h<-90){wq(at(A,f0),at(Bq,f0),at(Bq,r),at(A,r),H_TWALL);continue;}
     if(kk>=0&&BTN[kk]>=0){const r2=BTR[kk];if(r2<r)wq(at(A,r2),at(Bq,r2),at(Bq,r),at(A,r),H_TWALL);continue;}
     const ye=h*LV;POPEN.set(k*4+d,[ye-.35,r]);if(kk>=0)POPEN.set(kk*4+(d+2)%4,[ye-.35,r]);
     const ang=Math.atan2(dx,dz),ox=ex+dx*.25,oz=ez+dz*.25;
     for(const s of [-1,1])obox(ox+px*s*(T/2-.35),ye-.3,oz+pz*s*(T/2-.35),.7,r-ye+.5,.8,ang,H_PSTONE);
     obox(ox,r-.45,oz,T+.5,.9,.9,ang,H_PSTONE2);obox(ox,r+.45,oz,T+.9,.35,1.0,ang,H_PSTONE);obox(ox,r-.75,oz,.7,1.05,.95,ang,H_PKEY);}}}
  // cliffs where neighbouring tiles do not meet: tunnel portals, and ground cut steeply around rides and track
  const wall=(k,kk,d,a1,b1,a2,b2)=>{const p1=b1*FN+a1,p2=b2*FN+a2,A1=hView(p1,k),A2=hView(p2,k),B1=kk<0?0:hView(p1,kk),B2=kk<0?0:hView(p2,kk);
   if(Math.max(Math.abs(A1-B1),Math.abs(A2-B2))<.03)return;const hi=A1+A2>B1+B2?k:kk;let lo1=Math.min(A1,B1),lo2=Math.min(A2,B2);const t1=Math.max(A1,B1),t2=Math.max(A2,B2);
   if(hi>=0&&MODE[hi]===2&&kk>=0&&hOpen(hi,hi===k?kk:k)){lo1=Math.max(lo1,ROOF[hi]);lo2=Math.max(lo2,ROOF[hi]);}
   const x1=fx(a1),z1=fx(b1),x2=fx(a2),z2=fx(b2);
   const band=(l1,l2,u1,u2)=>{let y1=l1,y2=l2;while(y1<u1-.01||y2<u2-.01){const n1=Math.min(u1,Math.floor(y1)+1),n2=Math.min(u2,Math.floor(y2)+1);
    wq([x1,y1,z1],[x2,y2,z2],[x2,Math.max(y2,n2),z2],[x1,Math.max(y1,n1),z1],H_ROCKS[(Math.floor(y1)+((hash(p1)*6)|0))%H_ROCKS.length]);y1=Math.max(y1,n1);y2=Math.max(y2,n2);}};
   // leave the mouth of a bridge tunnel open
   const op=POPEN.get(k*4+d);
   if(op){band(lo1,lo2,Math.max(lo1,Math.min(t1,op[0])),Math.max(lo2,Math.min(t2,op[0])));band(Math.min(t1,Math.max(lo1,op[1])),Math.min(t2,Math.max(lo2,op[1])),t1,t2);}
   else band(lo1,lo2,t1,t2);};
  for(let k=0;k<NN;k++){const i=k%N,j=(k/N)|0;
   for(let d=0;d<4;d++){const ni=i+DIRV[d][0],nj=j+DIRV[d][1],inb=inB(ni,nj);if(inb&&d>1)continue;const kk=inb?ti(ni,nj):-1;if(!MODE[k]&&(kk<0||!MODE[kk]))continue;
    for(let s=0;s<HR;s++){if(d===0)wall(k,kk,d,i*HR+s,(j+1)*HR,i*HR+s+1,(j+1)*HR);else if(d===1)wall(k,kk,d,(i+1)*HR,j*HR+s,(i+1)*HR,j*HR+s+1);
     else if(d===2)wall(k,kk,d,i*HR+s,j*HR,i*HR+s+1,j*HR);else wall(k,kk,d,i*HR,j*HR+s,i*HR,j*HR+s+1);}}}
  // a stone frame where coaster track high up runs into the mountain
  const rings=[];for(const o of OBJ.values()){if(o.kind!=='coaster'||!o.pieces.length)continue;const tr=o.tr||trackFrom(o.pieces,false),Pt=tr.P,n=Pt.length/3;let prev=null;
   for(let q=0;q<n;q++){const x=Pt[q*3],y=Pt[q*3+1],z=Pt[q*3+2],inside=y>2.5&&surfAt(x,z)>y+1.6;
    if(prev&&inside!==prev.inside&&y>2.5){const [ix,iy,iz]=inside?[x,y,z]:[prev.x,prev.y,prev.z];if(!rings.some(r=>Math.hypot(r[0]-ix,r[2]-iz)<4&&Math.abs(r[1]-iy)<3)){
      rings.push([ix,iy,iz]);const ang=Math.atan2(x-prev.x,z-prev.z);
      for(const s of [-1,1])obox(ix+Math.cos(ang)*s*1.9,iy-1.6,iz-Math.sin(ang)*s*1.9,.7,4.3,.9,ang,H_PSTONE);obox(ix,iy+2.5,iz,4.6,.8,1.0,ang,H_PSTONE2);obox(ix,iy+2.35,iz,.8,1.1,1.05,ang,H_PKEY);}}
    prev={inside,x,y,z};}}
  // waterfalls: where a pond meets a tall hill, water runs down the slope into it
  const falls=[];for(let w=0;w<NN;w++){if(G.type[w]!==TY.WATER||hash(w*3+1)>.45)continue;const wi=w%N,wj=(w/N)|0;
   for(let d=0;d<4;d++){const ni=wi+DIRV[d][0],nj=wj+DIRV[d][1];if(!inB(ni,nj))continue;const k=ti(ni,nj);if(MODE[k]!==1||CENV[k]<7)continue;
    if(falls.some(([fi,fj])=>Math.abs(fi-wi)+Math.abs(fj-wj)<3))continue;falls.push([wi,wj]);
    const sx=tc(ni)-DIRV[d][0]*.6,sz=tc(nj)-DIRV[d][1]*.6,ex=tc(wi)+DIRV[d][0]*.8,ez=tc(wj)+DIRV[d][1]*.8,px=-DIRV[d][1],pz=DIRV[d][0],SEG=12;let v=0,lp=null;
    for(let s=0;s<=SEG;s++){const t=s/SEG,x=lerp(sx,ex,t),z=lerp(sz,ez,t),y=t>.92?.12:Math.max(.12,surfAt(x,z)+.18),wd=1.0+t*.5,cur=[[x+px*wd,y,z+pz*wd],[x-px*wd,y,z-pz*wd]];
     if(lp){v+=Math.hypot(x-lp.x,y-lp.y,z-lp.z)/6;FP.push(...lp.c[0],...lp.c[1],...cur[1],...lp.c[0],...cur[1],...cur[0]);FU.push(0,lp.v,1,lp.v,1,v,0,lp.v,1,v,0,v);}lp={x,y,z,c:cur,v};}
    break;}}
 }
 const set=(m,pos,col,uv)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));if(col)g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));if(uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();g.computeBoundingSphere();m.geometry.dispose();m.geometry=g;};
 set(HILLS.top,P,C);set(HILLS.wall,WP,WC);set(HILLS.fall,FP,null,FU);S.dirtyScen=true;}

/* ---------- shaping the ground ---------- */
function hillErr(k,nh){const t=G.type[k];
 if(!G.land[k]&&!LAND_BUILD)return LAND_ERR;
 if(t===TY.WATER)return _t('אי אפשר להרים קרקע בתוך בריכה',"Can't raise the ground in a pond");
 if(t===TY.RIDE||t===TY.GATE)return _t('יש כאן מתקן — הרסו אותו קודם','There is a ride here — demolish it first');
 if(t===TY.STALL)return _t('יש כאן דוכן — הרסו אותו קודם','There is a stall here — demolish it first');
 if(t===TY.PARK)return _t('זה שער הכניסה לפארק',"That's the park entrance");
 if(t===TY.QUEUE)return _t('יש כאן שביל תור — הרסו אותו קודם','There is a queue line here — demolish it first');
 if(t===TY.DECK||holeAt(k))return _t('יש כאן כניסה לגשר או למנהרה','There is a bridge or tunnel entrance here');
 if(t===TY.PATH&&G.wet[k])return _t('אי אפשר להרים שביל עץ שעל המים',"Can't raise a boardwalk on the water");
 return '';}
function setHill(k,nh,free){nh=clamp(Math.round(nh),0,HMAX);const old=G.h[k];if(nh===old)return '';const err=hillErr(k,nh);if(err)return err;
 const cost=nh>old?(nh-old)*HILLC.raise:(old-nh)*HILLC.lower;if(!free&&!canAfford(cost))return _t('אין מספיק כסף בקופה','Not enough cash');if(!free)spend(cost,'build');
 G.h[k]=nh;if(G.type[k]===TY.SCEN&&!scenClear(k,SCEN_KEYS[G.scen[k]-1])){G.type[k]=TY.GRASS;G.scen[k]=0;}
 S.dirtyHills=S.dirtyScen=true;if(elsAt(k).length)S.dirtyPaths=true;return '';}
// a mountain: steep near the top, spreading out at the foot, with spurs and ridges around it
function hillShape(ci,cj,r,peak,seed=ci*7+cj*13){const out=[],ph=hash(seed)*6.28,ph2=hash(seed+3)*6.28,R=Math.ceil((r+.5)*1.35);
 for(let j=cj-R;j<=cj+R;j++)for(let i=ci-R;i<=ci+R;i++){if(!inB(i,j))continue;const dx=i-ci,dz=j-cj,an=Math.atan2(dz,dx),wob=1+.2*Math.sin(3*an+ph)+.12*Math.sin(5*an+ph2);
  const d=Math.hypot(dx,dz)/((r+.5)*wob);if(d>=1)continue;const f=.55*Math.pow(1-d,1.6)+.45*(.5+.5*Math.cos(Math.PI*d));
  const v=Math.round(peak*f*(.9+.2*hash(i*31+j*17+seed)));if(v>0)out.push([ti(i,j),Math.min(HMAX,v)]);}return out;}
function stampHill(ci,cj,r,peak,free,cap,seed){let n=0,err='';for(const [k,v0] of hillShape(ci,cj,r,peak,seed)){const v=cap?Math.min(v0,cap(k)):v0;if(v<=G.h[k])continue;const e=setHill(k,v,free);if(e)err=err||e;else n++;}return {n,err};}
const HILL_ITEMS={up:{n:_t('הרמת קרקע','Raise Land'),s:_t('גררו להרמה · מטר בכל פעם','Drag to raise · 1 m at a time'),p:HILLC.raise},down:{n:_t('הנמכת קרקע','Lower Land'),s:_t('גררו להנמכה · מטר בכל פעם','Drag to lower · 1 m at a time'),p:HILLC.lower},
 flat:{n:_t('יישור','Level'),s:_t('מחזיר את הקרקע לגובה הדשא','Brings the ground back to grass level'),p:HILLC.lower},hill:{n:_t('גבעה','Hill'),s:_t('גבעה ירוקה של 6 מ׳','A green 6 m hill'),p:0,r:2,peak:6},mount:{n:_t('הר','Mountain'),s:_t('הר סלעי של 13 מ׳ — חצבו בו מנהרות','A rocky 13 m mountain — dig tunnels through it'),p:0,r:4,peak:13},
 peak:{n:_t('פסגה מושלגת','Snowy Peak'),s:_t('הר ענק של 22 מ׳ עם שלג בפסגה','A huge 22 m mountain with a snowy top'),p:0,r:6,peak:22}};
function stampCost(r,peak){return hillShape(GI,GI,r,peak).reduce((s,[,v])=>s+v,0)*HILLC.raise;}
for(const it of Object.values(HILL_ITEMS))if(it.r)it.p=stampCost(it.r,it.peak);

/* ---------- stages: rides on a hill stand on a deck at their highest tile ---------- */
function rideStage(i0,j0,s,h=s){let m=0;for(let j=j0;j<j0+h;j++)for(let i=i0;i<i0+s;i++)if(inB(i,j))m=Math.max(m,G.h[ti(i,j)]);return m;}
const STG={deck:0x9a7048,trim:0x6e4c30,leg:0x8a8478,foot:0x6f6a60,lift:0xe8433f,glass:0xbfe3ff};
function mkStage(o){const y=o.stage,s=o.w||o.s,sh=o.h||o.s,cx=tc(o.i0)+(s-1)*T/2,cz=tc(o.j0)+(sh-1)*T/2,W=s*T,D=sh*T,L=[];
 L.push([new THREE.BoxGeometry(W+.3,.45,D+.3),STG.deck,Mx(cx,y-.22,cz)],[new THREE.BoxGeometry(W+.5,.2,D+.5),STG.trim,Mx(cx,y-.55,cz)]);
 for(let j=o.j0;j<o.j0+sh;j++)for(let i=o.i0;i<o.i0+s;i++){const hgt=y-.6;if(hgt<.2)continue;
  for(const [ox,oz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const x=tc(i)+ox*(T/2-.55),z=tc(j)+oz*(T/2-.55);L.push([new THREE.BoxGeometry(.42,hgt,.42),STG.leg,Mx(x,hgt/2,z)]);}
  L.push([new THREE.BoxGeometry(T-.8,.22,.22),STG.trim,Mx(tc(i),hgt*.5,tc(j)-(T/2-.55))],[new THREE.BoxGeometry(T-.8,.22,.22),STG.trim,Mx(tc(i),hgt*.5,tc(j)+(T/2-.55))]);}
 // a lift beside the gate brings the riders up
 const [gx,gz]=DIRV[o.rot],lx=cx+gx*(W/2-.2),lz=cz+gz*(D/2-.2),px=-gz,pz=gx,ofs=1.25;
 const bx=lx+px*ofs,bz=lz+pz*ofs,top=y+2.6;
 for(const [ax,az] of [[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])L.push([new THREE.BoxGeometry(.16,top,.16),STG.lift,Mx(bx+ax,top/2,bz+az)]);
 L.push([new THREE.BoxGeometry(1.5,.25,1.5),STG.lift,Mx(bx,top,bz)],[new THREE.BoxGeometry(1.0,1.9,1.0),STG.glass,Mx(bx,y+.95,bz)],[new THREE.BoxGeometry(1.4,.3,1.4),STG.foot,Mx(bx,.15,bz)]);
 const g=new THREE.Group();const m=new THREE.Mesh(vc(L),VCM);m.castShadow=m.receiveShadow=true;g.add(m);g.traverse(q=>q.userData.oid=o.id);return g;}
