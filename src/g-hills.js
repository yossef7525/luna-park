
/* ================= hills: ground the player raises, carved by walkways ================= */
// G.h[k] is the height of tile k in whole metres. Paths, stalls, ride gates, the park gate and
// low coaster track stay at ground level: on a hill they cut a trench, or, when the hill is tall
// enough, a tunnel with the rest of the hill as its roof. A ride placed on a hill stands on a
// stage at the height of its highest tile.
const HMAX=14;
const HILLC={raise:15,lower:10};
function carveH(k){const t=G.type[k];
 if(t===TY.PATH)return 4;if(t===TY.GATE||t===TY.STALL)return 5.5;if(t===TY.PARK)return 6;
 if(t===TY.TRACK){let c=4;for(const e of TRK[k])if(e.lo<3)c=Math.max(c,Math.ceil(e.hi+3));return c;}
 return 0;}
// the solid part of a tile's hill: [bottom, top] in metres, or null where there is none
function hillSpan(k){const h=G.h[k];if(!h)return null;const c=carveH(k);if(!c)return [0,h];return h>c?[c,h]:null;}
const hillTop=k=>G.h[k]||0;
// the parts of [a,b] that the neighbour's span does not cover
function uncovered(a,b,ns){if(!ns||ns[1]<=a||ns[0]>=b)return [[a,b]];const r=[];if(ns[0]>a)r.push([a,ns[0]]);if(ns[1]<b)r.push([ns[1],b]);return r;}

const HILLS={max:0,top:null,side:null};
HILLS.top=mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({map:lawnT,roughness:.95}),0,0,0,scene,true);
HILLS.side=mesh(new THREE.BufferGeometry(),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,flatShading:true}),0,0,0,scene,true);
const ROCK=[0xa89d8a,0x988c78,0xb5a991,0x8f8472,0xa0957f].map(c=>new THREE.Color(c));
const EARTH=new THREE.Color(0x86663f),TURF=new THREE.Color(0x5c9a3a),ARCH=new THREE.Color(0x8a8478),ARCH2=new THREE.Color(0x6f6a60),ROOF=new THREE.Color(0x4a4238);
function rebuildHills(){S.dirtyHills=false;let mx=0;for(let k=0;k<NN;k++)if(G.h[k]>mx)mx=G.h[k];HILLS.max=mx;
 const tp=[],tn=[],tu=[],sp=[],sn=[],sc=[],W=N*T;
 const tri=(P,Nn,C,a,b,c,n,col)=>{P.push(...a,...b,...c);for(let q=0;q<3;q++){Nn.push(...n);if(C)C.push(col.r,col.g,col.b);}};
 const quad=(a,b,c,d,n,col)=>{tri(sp,sn,sc,a,b,c,n,col);tri(sp,sn,sc,a,c,d,n,col);};
 const box=(x,y,z,w,h,d,col)=>{const x0=x-w/2,x1=x+w/2,y0=y,y1=y+h,z0=z-d/2,z1=z+d/2;
  quad([x0,y1,z0],[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[0,1,0],col);
  quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],col);
  quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],col);
  quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],col);
  quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],col);};
 if(mx>0)for(let k=0;k<NN;k++){const sp0=hillSpan(k);if(!sp0)continue;const [a,b]=sp0,i=k%N,j=(k/N)|0,cx=tc(i),cz=tc(j),hh=hash(k);
  // grassy top
  const x0=cx-T/2,x1=cx+T/2,z0=cz-T/2,z1=cz+T/2;
  const V=[[x0,z0],[x0,z1],[x1,z1],[x1,z0]].map(([x,z])=>[x,b,z]);
  for(const [u,v,w] of [[0,1,2],[0,2,3]])for(const n of [u,v,w]){const [x,y,z]=V[n];tp.push(x,y,z);tn.push(0,1,0);tu.push((x+HALF)/W,(HALF-z)/W);}
  // a tunnel roof shows a dark ceiling from below
  if(a>0)quad([x0,a,z0],[x1,a,z0],[x1,a,z1],[x0,a,z1],[0,-1,0],ROOF);
  // cliff faces where the neighbour does not cover this tile's span, in bands of rock
  for(let d=0;d<4;d++){const [dx,dz]=DIRV[d],ni=i+dx,nj=j+dz,ns=inB(ni,nj)?hillSpan(ti(ni,nj)):null;
   const px=-dz,pz=dx,ex=cx+dx*T/2,ez=cz+dz*T/2,ax=ex+px*T/2,az=ez+pz*T/2,bx=ex-px*T/2,bz=ez-pz*T/2,n=[dx,0,dz];
   for(const [y0,y1] of uncovered(a,b,ns)){
    let y=y0;while(y<y1-1e-4){const top=Math.min(y1,Math.floor(y)+1),band=b-top;
     const col=band<.4?TURF:band<1.4?EARTH:ROCK[(Math.floor(y)+((hh*5)|0))%ROCK.length];
     quad([ax,y,az],[bx,y,bz],[bx,top,bz],[ax,top,az],n,col);y=top;}}
   // a stone arch where a tunnel opens onto open ground
   if(a>0&&!ns&&inB(ni,nj)){const ox=cx+dx*(T/2-.1),oz=cz+dz*(T/2-.1);
    for(const s of [-1,1])box(ox+px*s*(T/2-.3),0,oz+pz*s*(T/2-.3),dx?.5:.6,a,dx?.6:.5,ARCH);
    box(ox,a-.6,oz,dx?.6:T,.6,dx?T:.6,ARCH2);}}}
 const g1=new THREE.BufferGeometry();g1.setAttribute('position',new THREE.Float32BufferAttribute(tp,3));g1.setAttribute('normal',new THREE.Float32BufferAttribute(tn,3));g1.setAttribute('uv',new THREE.Float32BufferAttribute(tu,2));g1.computeBoundingSphere();
 HILLS.top.geometry.dispose();HILLS.top.geometry=g1;
 const g2=new THREE.BufferGeometry();g2.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));g2.setAttribute('normal',new THREE.Float32BufferAttribute(sn,3));g2.setAttribute('color',new THREE.Float32BufferAttribute(sc,3));g2.computeBoundingSphere();
 HILLS.side.geometry.dispose();HILLS.side.geometry=g2;}

/* ---------- shaping the ground ---------- */
function hillErr(k,nh){const t=G.type[k];
 if(t===TY.WATER)return 'אי אפשר להרים קרקע בתוך בריכה';
 if(t===TY.RIDE||t===TY.GATE)return 'יש כאן מתקן — הרסו אותו קודם';
 if(t===TY.STALL)return 'יש כאן דוכן — הרסו אותו קודם';
 if(t===TY.PARK)return 'זה שער הכניסה לפארק';
 if(t===TY.DECK||holeAt(k))return 'יש כאן כניסה לגשר או למנהרה';
 if(t===TY.PATH&&G.wet[k])return 'אי אפשר להרים שביל עץ שעל המים';
 for(const [lv,c] of elsAt(k))if(lv>0&&lv*LV<nh)return 'גשר עובר כאן נמוך מדי';
 return '';}
function setHill(k,nh,free){nh=clamp(Math.round(nh),0,HMAX);const old=G.h[k];if(nh===old)return '';const err=hillErr(k,nh);if(err)return err;
 const cost=nh>old?(nh-old)*HILLC.raise:(old-nh)*HILLC.lower;if(!free&&!canAfford(cost))return 'אין מספיק כסף בקופה';if(!free)spend(cost,'build');
 G.h[k]=nh;if(G.type[k]===TY.SCEN&&!scenClear(k,SCEN_KEYS[G.scen[k]-1])){G.type[k]=TY.GRASS;G.scen[k]=0;}
 S.dirtyHills=S.dirtyScen=true;return '';}
// a round hill: the centre reaches `peak` metres and the sides fall off smoothly
function hillShape(ci,cj,r,peak){const out=[];for(let j=cj-r;j<=cj+r;j++)for(let i=ci-r;i<=ci+r;i++){if(!inB(i,j))continue;const d=Math.hypot(i-ci,j-cj)/(r+.5);if(d>=1)continue;
 const n=hash(i*31+j*17)*.8-.4,v=Math.round(peak*(.5+.5*Math.cos(Math.PI*d))+n);if(v>0)out.push([ti(i,j),v]);}return out;}
function stampHill(ci,cj,r,peak,free){let n=0,err='';for(const [k,v] of hillShape(ci,cj,r,peak)){if(v<=G.h[k])continue;const e=setHill(k,v,free);if(e)err=err||e;else n++;}return {n,err};}
const HILL_ITEMS={up:{n:'הרמת קרקע',s:'גררו להרמה · מטר בכל פעם',p:HILLC.raise},down:{n:'הנמכת קרקע',s:'גררו להנמכה · מטר בכל פעם',p:HILLC.lower},
 flat:{n:'יישור',s:'מחזיר את הקרקע לגובה הדשא',p:HILLC.lower},hill:{n:'גבעה',s:'גבעה עגולה של 5 מ׳',p:0,r:2,peak:5},mount:{n:'הר גבוה',s:'הר של 13 מ׳ — חצבו בו מנהרות',p:0,r:4,peak:13}};
function stampCost(r,peak){return hillShape(GI,GI,r,peak).reduce((s,[,v])=>s+v,0)*HILLC.raise;}
HILL_ITEMS.hill.p=stampCost(2,5);HILL_ITEMS.mount.p=stampCost(4,13);

/* ---------- stages: rides on a hill stand on a deck at their highest tile ---------- */
function rideStage(i0,j0,s){let m=0;for(let j=j0;j<j0+s;j++)for(let i=i0;i<i0+s;i++)if(inB(i,j))m=Math.max(m,G.h[ti(i,j)]);return m;}
const STG={deck:0x9a7048,trim:0x6e4c30,leg:0x8a8478,foot:0x6f6a60,lift:0xe8433f,glass:0xbfe3ff};
function mkStage(o){const y=o.stage,s=o.s,cx=tc(o.i0)+(s-1)*T/2,cz=tc(o.j0)+(s-1)*T/2,W=s*T,L=[];
 L.push([new THREE.BoxGeometry(W+.3,.45,W+.3),STG.deck,Mx(cx,y-.22,cz)],[new THREE.BoxGeometry(W+.5,.2,W+.5),STG.trim,Mx(cx,y-.55,cz)]);
 for(let j=o.j0;j<o.j0+s;j++)for(let i=o.i0;i<o.i0+s;i++){const g=G.h[ti(i,j)],hgt=y-.6-g;if(hgt<.2)continue;
  for(const [ox,oz] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const x=tc(i)+ox*(T/2-.55),z=tc(j)+oz*(T/2-.55);L.push([new THREE.BoxGeometry(.42,hgt,.42),STG.leg,Mx(x,g+hgt/2,z)]);}
  L.push([new THREE.BoxGeometry(T-.8,.22,.22),STG.trim,Mx(tc(i),g+hgt*.5,tc(j)-(T/2-.55))],[new THREE.BoxGeometry(T-.8,.22,.22),STG.trim,Mx(tc(i),g+hgt*.5,tc(j)+(T/2-.55))]);}
 // a lift beside the gate brings the riders up
 const [gx,gz]=DIRV[o.rot],lx=tc(o.i0)+(s-1)*T/2+gx*(W/2-.2),lz=tc(o.j0)+(s-1)*T/2+gz*(W/2-.2),px=-gz,pz=gx,ofs=1.25;
 const bx=lx+px*ofs,bz=lz+pz*ofs,top=y+2.6;
 for(const [ax,az] of [[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])L.push([new THREE.BoxGeometry(.16,top,.16),STG.lift,Mx(bx+ax,top/2,bz+az)]);
 L.push([new THREE.BoxGeometry(1.5,.25,1.5),STG.lift,Mx(bx,top,bz)],[new THREE.BoxGeometry(1.0,1.9,1.0),STG.glass,Mx(bx,y+.95,bz)],[new THREE.BoxGeometry(1.4,.3,1.4),STG.foot,Mx(bx,.15,bz)]);
 const g=new THREE.Group();const m=new THREE.Mesh(vc(L),VCM);m.castShadow=m.receiveShadow=true;g.add(m);g.traverse(q=>q.userData.oid=o.id);return g;}
