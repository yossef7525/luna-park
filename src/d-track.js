
/* ================= roller coaster: pure track math ================= */
/*TRACK-BEGIN*/
const QH=.5,LRT=3.5,BASEY=.75,S_LOAD=11.4,CAR_N=3,CAR_GAP=2.25;
const RATE={'-2':-14,'-1':-4,'0':0,'1':4,'2':14};
function pieceAllowed(st,pc){if(pc.t==='S')return Math.abs(pc.p1-st.p)<=1&&Math.abs(pc.p1)<=2;if(pc.t==='L'||pc.t==='R')return Math.abs(st.p)<=1&&pc.p1===st.p;if(pc.t==='O')return st.p===0;return false;}
function pieceGen(st,pc){
 const f=DIRV[st.d],r=[-f[1],f[0]],pts=[],tl=[];let end;const r0=RATE[st.p];
 if(pc.t==='S'){const p1=pc.p1,r1=RATE[p1],ns=(Math.abs(st.p)===2||Math.abs(p1)===2)?10:7;
  for(let k=0;k<=ns;k++){const t=k/ns,hq=st.h+r0*t+(r1-r0)/2*t*t;pts.push([st.x+f[0]*T*t,hq*QH,st.z+f[1]*T*t,r[0],r[1],0,0]);}
  end={x:st.x+f[0]*T,z:st.z+f[1]*T,d:st.d,h:st.h+(r0+r1)/2,p:p1};tl.push([st.x+f[0]*T/2,st.z+f[1]*T/2]);
 }else if(pc.t==='L'||pc.t==='R'){const sg=pc.t==='R'?1:-1,s=[r[0]*sg,r[1]*sg],R=1.5*T,ns=18,dh=r0*2,cx=st.x+s[0]*R,cz=st.z+s[1]*R;
  for(let k=0;k<=ns;k++){const t=k/ns,th=t*Math.PI/2,c=Math.cos(th),sn=Math.sin(th),hx=s[0]*sn+f[0]*c,hz=s[1]*sn+f[1]*c;
   pts.push([cx-s[0]*R*c+f[0]*R*sn,(st.h+dh*t)*QH,cz-s[1]*R*c+f[1]*R*sn,-hz,hx,sg*.45*Math.sin(Math.PI*t),0]);}
  end={x:st.x+(f[0]+s[0])*R,z:st.z+(f[1]+s[1])*R,d:pc.t==='R'?(st.d+3)%4:(st.d+1)%4,h:st.h+dh,p:st.p};
  for(const [a,b] of [[0,0],[1,0],[1,1]])tl.push([st.x+f[0]*T*(a+.5)+s[0]*T*b,st.z+f[1]*T*(a+.5)+s[1]*T*b]);
 }else if(pc.t==='O'){const sg=pc.side||1,s=[r[0]*sg,r[1]*sg],ns=64,lb=2*T/Math.PI,la=LRT+lb;
  for(let k=0;k<=ns;k++){const u=k/ns,ph=2*Math.PI*u,fw=la*Math.sin(ph)+lb*(ph/2+Math.sin(2*ph)/4),up=la*(1-Math.cos(ph))+lb*Math.sin(ph)**2/2,lat=T*(u-Math.sin(ph)/(2*Math.PI));
   pts.push([st.x+f[0]*fw+s[0]*lat,st.h*QH+up,st.z+f[1]*fw+s[1]*lat,r[0],r[1],0,(k===16||k===48)?1:0]);}
  end={x:st.x+f[0]*2*T+s[0]*T,z:st.z+f[1]*2*T+s[1]*T,d:st.d,h:st.h,p:0};
  for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]])tl.push([st.x+f[0]*T*(a+.5)+s[0]*T*b,st.z+f[1]*T*(a+.5)+s[1]*T*b]);
 }
 let lo=1e9,hi=-1e9;for(const p of pts){if(p[1]<lo)lo=p[1];if(p[1]>hi)hi=p[1];}
 return {pts,end,tiles:tl.map(([x,z])=>[toTile(x),toTile(z)]),lo,hi};
}
function sameState(a,b){return Math.abs(a.x-b.x)<.01&&Math.abs(a.z-b.z)<.01&&a.d===b.d&&a.h===b.h&&a.p===b.p;}
function trackFrom(pieces,closed){
 const P=[],RV=[],BK=[],CH=[],ST=[],LG=[],BR=[];
 pieces.forEach((pc,pi)=>{const pts=pc.gen.pts;for(let k=pi===0?0:1;k<pts.length;k++){const p=pts[k];P.push(p[0],p[1],p[2]);RV.push(p[3],p[4]);BK.push(p[5]);LG.push(p[6]);CH.push(pc.chain?1:0);ST.push(pc.station?1:0);BR.push(pc.brake?1:0);}});
 let n=P.length/3;if(closed){P.length-=3;RV.length-=2;BK.pop();LG.pop();CH.pop();ST.pop();BR.pop();n--;}
 const Pos=new Float32Array(P),Tn=new Float32Array(n*3),Up=new Float32Array(n*3),Rt=new Float32Array(n*3),K=new Float32Array(n*3),K0=new Float32Array(n*3),cum=new Float32Array(n+1);
 const at=i=>closed?((i%n)+n)%n:Math.max(0,Math.min(n-1,i));
 for(let i=0;i<n;i++){const j=closed?(i+1)%n:i+1;cum[i+1]=cum[i]+(j<n?Math.hypot(Pos[j*3]-Pos[i*3],Pos[j*3+1]-Pos[i*3+1],Pos[j*3+2]-Pos[i*3+2]):0);}
 for(let i=0;i<n;i++){const a=at(i-1),b=at(i+1);let tx=Pos[b*3]-Pos[a*3],ty=Pos[b*3+1]-Pos[a*3+1],tz=Pos[b*3+2]-Pos[a*3+2];const l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;
  const rx=RV[i*2],rz=RV[i*2+1];let ux=-rz*ty,uy=rz*tx-rx*tz,uz=rx*ty;const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;
  let qx=ty*uz-tz*uy,qy=tz*ux-tx*uz,qz=tx*uy-ty*ux;const bk=BK[i];
  if(bk){const c=Math.cos(bk),s=Math.sin(bk),nx=ux*c+qx*s,ny=uy*c+qy*s,nz=uz*c+qz*s;ux=nx;uy=ny;uz=nz;qx=ty*uz-tz*uy;qy=tz*ux-tx*uz;qz=tx*uy-ty*ux;}
  Tn[i*3]=tx;Tn[i*3+1]=ty;Tn[i*3+2]=tz;Up[i*3]=ux;Up[i*3+1]=uy;Up[i*3+2]=uz;Rt[i*3]=qx;Rt[i*3+1]=qy;Rt[i*3+2]=qz;}
 for(let i=0;i<n;i++){const a=at(i-1),b=at(i+1);const ds=Math.hypot(Pos[b*3]-Pos[a*3],Pos[b*3+1]-Pos[a*3+1],Pos[b*3+2]-Pos[a*3+2])||1;for(let c=0;c<3;c++)K0[i*3+c]=(Tn[b*3+c]-Tn[a*3+c])/ds;}
 const W=3.2;for(let i=0;i<n;i++){let sx=0,sy=0,sz=0,cnt=0;for(let d=0;d<n;d++){const j=at(i+d);if(!closed&&i+d>=n)break;const dd=closed?((cum.at(j)-cum.at(i))%cum[n]+cum[n])%cum[n]:cum[j]-cum[i];if(dd>W)break;sx+=K0[j*3];sy+=K0[j*3+1];sz+=K0[j*3+2];cnt++;}
  for(let d=1;d<n;d++){const j=at(i-d);if(!closed&&i-d<0)break;const dd=closed?((cum.at(i)-cum.at(j))%cum[n]+cum[n])%cum[n]:cum[i]-cum[j];if(dd>W)break;sx+=K0[j*3];sy+=K0[j*3+1];sz+=K0[j*3+2];cnt++;}
  K[i*3]=sx/cnt;K[i*3+1]=sy/cnt;K[i*3+2]=sz/cnt;}
 return {n,P:Pos,Tn,Up,Rt,K,cum,L:cum[n],CH:Uint8Array.from(CH),ST:Uint8Array.from(ST),LG:Uint8Array.from(LG),BR:Uint8Array.from(BR),closed};
}
function locate(tr,s){if(tr.closed){s%=tr.L;if(s<0)s+=tr.L;}else s=Math.max(0,Math.min(tr.L,s));let lo=0,hi=tr.n;while(hi-lo>1){const m=(lo+hi)>>1;if(tr.cum[m]<=s)lo=m;else hi=m;}const seg=(tr.cum[lo+1]-tr.cum[lo])||1;return [lo,Math.min(1,(s-tr.cum[lo])/seg)];}
function trainStep(o,tr,h){const [i]=locate(tr,o.trainS-3);
 o.v+=(-9.81*tr.Tn[i*3+1]-.0016*o.v*o.v-.1)*h;
 if(tr.CH[i]&&o.v<3)o.v=3;
 if(tr.ST[i]&&o.trav<14&&o.v<2.4)o.v=Math.min(2.4,o.v+4*h);
 if(tr.BR[i]&&o.v>4.5)o.v=Math.max(4.5,o.v-30*h);
 const rem=tr.L-o.trav;if(rem<12){const tv=Math.max(.8,rem*.8);if(o.v>tv)o.v=Math.max(tv,o.v-14*h);if(o.v<.8)o.v=.8;}
 o.trainS+=o.v*h;o.trav+=o.v*h;return i;}
function simulate(tr){
 const o={trainS:S_LOAD,v:0,trav:0},g=9.81,h=1/100;let t=0,stall=0,maxV=0,maxG=1,minG=1,maxLat=0,air=0;
 while(o.trav<tr.L-12){const i=trainStep(o,tr,h);t+=h;
  if(o.v<.05){stall+=h;if(stall>.6)return {ok:false,why:'stall',s:o.trainS};}else stall=0;
  const v2=o.v*o.v,ax=v2*tr.K[i*3],ay=v2*tr.K[i*3+1]+g,az=v2*tr.K[i*3+2];
  const vg=(ax*tr.Up[i*3]+ay*tr.Up[i*3+1]+az*tr.Up[i*3+2])/g,lg=Math.abs(ax*tr.Rt[i*3]+ay*tr.Rt[i*3+1]+az*tr.Rt[i*3+2])/g;
  if(o.v>maxV)maxV=o.v;if(vg>maxG)maxG=vg;if(vg<minG)minG=vg;if(lg>maxLat)maxLat=lg;if(vg<.3&&o.v>3)air+=h;
  if(t>420)return {ok:false,why:'slow',s:o.trainS};}
 let drops=0,maxDrop=0,maxH=0,inv=0,was=false,hiY=tr.P[1],loY=hiY;
 for(let i=0;i<tr.n;i++){const y=tr.P[i*3+1],uy=tr.Up[i*3+1];if(y>maxH)maxH=y;
  if(uy<-.3&&!was){inv++;was=true;}else if(uy>.3)was=false;
  if(uy<.5)continue;if(y>hiY&&hiY-loY<2){hiY=y;loY=y;}if(y<loY)loY=y;
  if(hiY-loY>=2&&y>loY+1){drops++;maxDrop=Math.max(maxDrop,hiY-loY);hiY=y;loY=y;}}
 if(hiY-loY>=2){drops++;maxDrop=Math.max(maxDrop,hiY-loY);}
 return {ok:true,time:t,maxV,maxG,minG,maxLat,air,drops,maxDrop,maxH,inv,len:tr.L};
}
function rateCoaster(s){
 let ex=.6+s.maxV*.11+Math.min(s.drops,8)*.26+Math.min(s.maxDrop,40)*.035+s.inv*.75+Math.min(s.air,6)*.5+Math.min(s.len,900)*.0022+Math.min(s.maxLat,2.5)*.2;
 const inn=.4+s.maxV*.07+Math.max(0,s.maxG-1)*.55+s.maxLat*.5+s.inv*.5+Math.max(0,-s.minG)*.8;
 const na=.3+s.maxLat*.5+s.inv*.45+Math.max(0,s.maxG-1)*.25+Math.max(0,-s.minG)*.7;
 if(inn>9.5)ex*=Math.max(.3,1-(inn-9.5)*.2);
 return {ex:Math.round(ex*100)/100,in:Math.round(inn*100)/100,na:Math.round(na*100)/100};
}
function parseCode(c){if(c==='OR')return {t:'O',p1:0,side:1};if(c==='OL')return {t:'O',p1:0,side:-1};const m=/^([SLR])(-?\d)([cb]?)$/.exec(c);return {t:m[1],p1:+m[2],chain:m[3]==='c',brake:m[3]==='b'};}
const DESIGNS={
 dragonfly:{n:_t('השפירית','Dragonfly'),e:'🐉',d:_t('משפחתית · גבעה עדינה','Family · a gentle hill'),col:5,code:['S1c','S1c','S1c','S1c','S0c','R0','R0','S-1','S-1','S-1','S-1','S0','S0','S0b','S0b','R0','R0']},
 wave:{n:_t('הנחשול','Tidal Wave'),e:'🌊',d:_t('צלילה ושתי לולאות','A dive and two loops'),col:1,code:['S1c','S2c','S2c','S1c','S0c','S0','R0','R0','S-1','S-2','S-2','S-1','S0','OR','OL','S0b','S0b','R0','R0','S0','S0']},
 tornado:{n:_t('הטורנדו','Tornado'),e:'🌪️',d:_t('צלילה של 25 מ׳, ריחוף ולולאות','A 25 m drop, airtime and loops'),col:0,code:['S1c','S2c','S2c','S2c','S1c','S0c','S0','L0','L0','S-1','S-2','S-2','S-2','S-1','S0','S1','S1','S0','S-1','S-1','S0','OL','OR','S0b','S0b','L0','L0','S0','S0','S0','S0','S0','S0','S0','S0']},
};
/*TRACK-END*/

/* ================= coaster objects ================= */
const COLS=[[0xe8433f,0xfff3dc],[0x3a86ff,0xdfe9fb],[0x25a866,0x2a2140],[0x8f5cf7,0xffe9a8],[0xff8a1f,0x2a2140],[0xffc23d,0x3a86ff]];
const CNAMES=_t(['הדרקון','הברק','הסערה','הנץ','הלהבה','הכוכב','הנשר','הרעם','החץ','השביט'],['Dragon','Lightning','Storm','Hawk','Blaze','Star','Eagle','Thunder','Arrow','Comet']);
function pieceCost(pc){let c={S:70,L:140,R:140,O:650}[pc.t];if(pc.t==='S'&&Math.abs(pc.p1)===2)c+=30;if(pc.chain)c+=40;if(pc.brake)c+=60;return c;}
function stationInfo(i,j,d){const f=DIRV[d],r=[-f[1],f[0]];return {tiles:[0,1,2].map(k=>[i+f[0]*k,j+f[1]*k]),gate:[i+f[0]+r[0],j+f[1]+r[1]],st:{x:tc(i)-f[0]*T/2,z:tc(j)-f[1]*T/2,d,h:0,p:0}};}
function stationOK(info){for(const [i,j] of [...info.tiles,info.gate]){if(!inB(i,j))return false;const k=ti(i,j),t=G.type[k];if(!G.land[k]||(t!==TY.GRASS&&t!==TY.SCEN)||TRK[k].length||aboveEl(k))return false;}return true;}
function occupy(o,gen,pi){for(const [i,j] of gen.tiles){const k=ti(i,j);TRK[k].push({cid:o.id,lo:gen.lo,hi:gen.hi,pi});
 if(G.scen[k]&&gen.lo<SCEN[SCEN_KEYS[G.scen[k]-1]].clear){G.scen[k]=0;if(G.type[k]===TY.SCEN)G.type[k]=TY.GRASS;S.dirtyScen=true;}
 if(gen.lo<3&&(G.type[k]===TY.GRASS||G.type[k]===TY.TRACK)){G.type[k]=TY.TRACK;G.own[k]=o.id;}if(G.h[k])S.dirtyHills=true;}}
function unoccupy(o,gen,pi){for(const [i,j] of gen.tiles){if(!inB(i,j))continue;const k=ti(i,j);TRK[k]=TRK[k].filter(e=>!(e.cid===o.id&&e.pi===pi));
 if(G.type[k]===TY.TRACK){const low=TRK[k].find(e=>e.lo<3);if(low)G.own[k]=low.cid;else{G.type[k]=TY.GRASS;G.own[k]=-1;}}if(G.h[k])S.dirtyHills=true;}}
function checkPiece(o,gen){
 if(gen.lo<-.01)return _t('המסילה יורדת מתחת לקרקע','The track goes below ground');if(gen.hi>62)return _t('גבוה מדי — עד 60 מ׳','Too high — max 60 m');
 const last=o?o.pieces.length-1:-1;
 for(const [i,j] of gen.tiles){if(!inB(i,j))return _t('מחוץ לגבולות הפארק','Outside the park');const k=ti(i,j),t=G.type[k];if(!G.land[k])return _t('השטח הזה עוד לא שלכם — קנו אותו בלשונית קרקע',"You don't own this land yet — buy it in the Land tab");
  if(t===TY.RIDE||t===TY.STALL||t===TY.GATE||t===TY.PARK)return _t('מבנה אחר חוסם את הדרך','Another building is in the way');
  if(t===TY.PATH&&gen.lo<3)return _t('נמוך מדי מעל שביל — צריך לפחות 3 מ׳','Too low over a path — needs at least 3 m');
  for(const [lv,c] of elsAt(k)){const tp=pTop(lv,c);if(tp<0)continue;if(gen.lo<tp*LV+3&&gen.hi+2.4>lv*LV)return lv>0?_t('גשר חוסם את הדרך','A bridge is in the way'):_t('כניסה של גשר או מנהרה חוסמת את הדרך','A bridge or tunnel entrance is in the way');}
  for(const e of TRK[k]){if(o&&e.cid===o.id&&e.pi===last)continue;if(gen.lo<e.hi+3.4&&gen.hi>e.lo-3.4)return _t('מתנגש במסילה','It hits another track');}}
 return '';}
function newCoaster(i,j,d,name,col){const info=stationInfo(i,j,d);
 const o={id:NID++,kind:'coaster',name:name||nextCName(),col:col??(OBJ.size%COLS.length),pieces:[],start:info.st,end:info.st,gate:ti(...info.gate),exit:-1,status:'build',complete:false,stats:null,rt:null,price:6,income:0,mIncome:0,lastIncome:0,ridersTotal:0,rel:.97,age:0,insp:S.time,inspEvery:160,queue:[],riders:[],tr:null,phase:'load',waitT:0,trav:0,trainS:S_LOAD,v:0,grp:new THREE.Group(),trackMesh:null,cars:[],cost:0,err:'',mech:null};
 if(!name)o.dn=o.name;OBJ.set(o.id,o);scene.add(o.grp);
 for(let k=0;k<3;k++){const pc={t:'S',p1:0,station:true},gen=pieceGen(o.end,pc);o.pieces.push({...pc,gen,st:o.end});occupy(o,gen,k);o.end=gen.end;}
 G.type[o.gate]=TY.GATE;G.own[o.gate]=o.id;G.scen[o.gate]=0;S.dirtyScen=S.dirtyPaths=true;invalidateDF();
 const sg=mkStation(o);sg.position.set(info.st.x,0,info.st.z);sg.rotation.y=d*Math.PI/2;o.grp.add(sg);
 o.gateGrp=mkRideGate(o.name,COLS[o.col][0]);o.gateGrp.position.set(tc(info.gate[0]),0,tc(info.gate[1]));o.gateGrp.rotation.y=((d+3)%4)*Math.PI/2;o.grp.add(o.gateGrp);
 o.grp.traverse(m=>m.userData.oid=o.id);
 rebuildCoaster(o);return o;}
function nextCName(){const used=new Set([...OBJ.values()].map(o=>o.name));for(const n of CNAMES)if(!used.has(n))return n;return _t('רכבת ','Coaster ')+(OBJ.size+1);}
function mkStation(o){const g=new THREE.Group(),[c1]=COLS[o.col];
 part([[box(1.8,.55,11.6),0xd9d1c0,Mx(-1.9,.275,6)],[box(.14,.57,11.6),0xffc23d,Mx(-1.02,.285,6)],[box(1.0,.3,11.6),0xbfb6a3,Mx(1.6,.15,6)],
  ...[.6,6,11.4].flatMap(z=>[[box(.22,4.1,.22),0x2a2140,Mx(-2.65,2.05,z)],[box(.22,4.1,.22),0x2a2140,Mx(1.6,2.05,z)]]),[box(1.4,2.2,1.6),0xfff3dc,Mx(-2.1,1.65,.6)],[box(1.5,.15,1.7),c1,Mx(-2.1,2.8,.6)]],g);
 mesh(box(4.9,.28,12.6),TM(stripeTex(css(c1),'#fff3dc',8)),-.5,4.25,6,g);
 return g;}
class GB{constructor(){this.p=[];this.n=[];this.c=[];this.ix=[];}
 tube(tr,ox,oy,rad,sides,col,i0=0,i1=tr.n){const C=new THREE.Color(col),base=this.p.length/3,n=i1-i0;
  for(let q=i0;q<i1;q++){const i=q%tr.n,P=tr.P,R=tr.Rt,U=tr.Up;const cx=P[i*3]+R[i*3]*ox+U[i*3]*oy,cy=P[i*3+1]+R[i*3+1]*ox+U[i*3+1]*oy+BASEY,cz=P[i*3+2]+R[i*3+2]*ox+U[i*3+2]*oy;
   for(let k=0;k<sides;k++){const a=(k+.5)/sides*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a),nx=R[i*3]*ca+U[i*3]*sa,ny=R[i*3+1]*ca+U[i*3+1]*sa,nz=R[i*3+2]*ca+U[i*3+2]*sa;this.p.push(cx+nx*rad,cy+ny*rad,cz+nz*rad);this.n.push(nx,ny,nz);this.c.push(C.r,C.g,C.b);}}
  const segs=tr.closed&&i1-i0===tr.n?n:n-1;for(let s=0;s<segs;s++){const a=base+s*sides,b=base+((s+1)%n)*sides;for(let k=0;k<sides;k++){const k2=(k+1)%sides;this.ix.push(a+k,b+k,a+k2,a+k2,b+k,b+k2);}}}
 box(cx,cy,cz,X,Y,Z,hx,hy,hz,col){const C=new THREE.Color(col);const F=[[X,Y,Z,hx,hy,hz],[X.map(v=>-v),Z,Y,hx,hz,hy],[Y,Z,X,hy,hz,hx],[Y.map(v=>-v),X,Z,hy,hx,hz],[Z,X,Y,hz,hx,hy],[Z.map(v=>-v),Y,X,hz,hy,hx]];
  for(const [Nn,U,V,hn,hu,hv] of F){const base=this.p.length/3;for(const [su,sv] of [[-1,-1],[1,-1],[1,1],[-1,1]]){this.p.push(cx+Nn[0]*hn+U[0]*hu*su+V[0]*hv*sv,cy+Nn[1]*hn+U[1]*hu*su+V[1]*hv*sv,cz+Nn[2]*hn+U[2]*hu*su+V[2]*hv*sv);this.n.push(...Nn);this.c.push(C.r,C.g,C.b);}this.ix.push(base,base+1,base+2,base,base+2,base+3);}}
 geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setIndex(this.ix);g.computeBoundingSphere();return g;}}
const AX=[1,0,0],AY=[0,1,0],AZ=[0,0,1];
function trackGeo(tr,c1,c2,full=true){const gb=new GB();
 gb.tube(tr,-.55,0,.1,6,c1);gb.tube(tr,.55,0,.1,6,c1);gb.tube(tr,0,-.4,.2,5,c2);
 if(full){let nextSup=0;
  for(let i=0;i<tr.n;i++){const P=tr.P,R=[tr.Rt[i*3],tr.Rt[i*3+1],tr.Rt[i*3+2]],U=[tr.Up[i*3],tr.Up[i*3+1],tr.Up[i*3+2]],Tm=[-tr.Tn[i*3],-tr.Tn[i*3+1],-tr.Tn[i*3+2]];
   const px=P[i*3],py=P[i*3+1]+BASEY,pz=P[i*3+2];
   if(i%2===0)gb.box(px-U[0]*.16,py-U[1]*.16,pz-U[2]*.16,R,U,Tm,.68,.05,.12,0x3a3346);
   if(tr.CH[i])gb.box(px-U[0]*.12,py-U[1]*.12,pz-U[2]*.12,R,U,Tm,.13,.07,.3,0x1f1f26);
   if(tr.BR[i]){gb.box(px-U[0]*.05+R[0]*.2,py-U[1]*.05,pz-U[2]*.05+R[2]*.2,R,U,Tm,.04,.14,.3,0xc9ccd6);gb.box(px-U[0]*.05-R[0]*.2,py-U[1]*.05,pz-U[2]*.05-R[2]*.2,R,U,Tm,.04,.14,.3,0xc9ccd6);}
   const s=tr.cum[i];
   if((s>=nextSup&&U[1]>.55&&!tr.ST[i]&&py>1.6)||tr.LG[i]){nextSup=s+3.4;const top=py-U[1]*.55-.1,bx=px-U[0]*.5,bz=pz-U[2]*.5;
    if(top>.4){gb.box(bx,top/2,bz,AX,AY,AZ,.17,top/2,.17,c2);gb.box(bx,.12,bz,AX,AY,AZ,.4,.12,.4,0x9a948a);}}}}
 return gb.geo();}
function rebuildCoaster(o){if(o.trackMesh){o.grp.remove(o.trackMesh);o.trackMesh.geometry.dispose();}
 const tr=o.complete&&o.tr?o.tr:trackFrom(o.pieces,false);const [c1,c2]=COLS[o.col];
 o.trackMesh=new THREE.Mesh(trackGeo(tr,c1,c2),VCS);o.trackMesh.castShadow=o.trackMesh.receiveShadow=true;o.trackMesh.userData.oid=o.id;o.grp.add(o.trackMesh);}
function recolorCoaster(o,col){o.col=col;const old=o.grp.children.find(c=>c.isGroup&&c!==o.gateGrp&&c!==o.exitGrp&&!c.userData.car);if(old){o.grp.remove(old);const sg=mkStation(o);sg.position.set(o.start.x,0,o.start.z);sg.rotation.y=o.start.d*Math.PI/2;sg.traverse(m=>m.userData.oid=o.id);o.grp.add(sg);}
 o.grp.remove(o.gateGrp);o.gateGrp=mkRideGate(o.name,COLS[col][0]);const gk=o.gate;o.gateGrp.position.set(tc(gk%N),0,tc((gk/N)|0));o.gateGrp.rotation.y=((o.start.d+3)%4)*Math.PI/2;o.gateGrp.traverse(m=>m.userData.oid=o.id);o.grp.add(o.gateGrp);
 for(const c of o.cars)o.grp.remove(c.g);o.cars=[];if(o.complete&&o.tr)mkTrain(o);rebuildCoaster(o);}
const HEADS=[0xf2c79a,0xe0ac7e,0xc68d5e,0x8d5a3b];
function mkTrain(o){const [c1,c2]=COLS[o.col];o.cars=[];
 for(let k=0;k<CAR_N;k++){const g=new THREE.Group();g.userData.car=1;g.userData.oid=o.id;
  part([[box(1.5,.3,1.9),0x2a2140,Mx(0,.3,0)],[box(1.45,.55,1.85),c1,Mx(0,.68,0)],[box(1.4,.6,.14),c2,Mx(0,1.05,-.05)],[box(1.4,.6,.14),c2,Mx(0,1.05,-.88)],...(k===0?[[box(1.45,.5,.55),c1,Mx(0,.72,1.18)],[box(1.2,.12,.3),0xffffff,Mx(0,1.0,1.3)]]:[])],g);
  const seats=[];for(const [x,z] of [[-.36,.32],[.36,.32],[-.36,-.52],[.36,-.52]])seats.push(seat(g,x,.62,z,0,.95));SEATS=[];
  o.grp.add(g);o.cars.push({g,seats});}}
const _tx=new THREE.Vector3(),_ty=new THREE.Vector3(),_tz=new THREE.Vector3(),_tm=new THREE.Matrix4();
function placeTrain(o){const tr=o.tr;if(!tr)return;
 o.cars.forEach((c,k)=>{const [i,f]=locate(tr,o.trainS-.95-k*CAR_GAP),j=(i+1)%tr.n,P=tr.P;
  _tz.set(lerp(tr.Tn[i*3],tr.Tn[j*3],f),lerp(tr.Tn[i*3+1],tr.Tn[j*3+1],f),lerp(tr.Tn[i*3+2],tr.Tn[j*3+2],f)).normalize();
  _ty.set(lerp(tr.Up[i*3],tr.Up[j*3],f),lerp(tr.Up[i*3+1],tr.Up[j*3+1],f),lerp(tr.Up[i*3+2],tr.Up[j*3+2],f));_ty.addScaledVector(_tz,-_ty.dot(_tz)).normalize();_tx.crossVectors(_ty,_tz);
  _tm.makeBasis(_tx,_ty,_tz);c.g.quaternion.setFromRotationMatrix(_tm);c.g.position.set(lerp(P[i*3],P[j*3],f),lerp(P[i*3+1],P[j*3+1],f)+BASEY,lerp(P[i*3+2],P[j*3+2],f));});}
function setSeats(o){let n=o.riders.length;for(const c of o.cars)for(const s of c.seats){s.visible=n>0;n--;}}
// the piece the train is on at distance s along the closed track
function pieceAt(o,s){let acc=0;for(let i=0;i<o.pieces.length;i++){const p=o.pieces[i].gen.pts;let l=0;for(let k=1;k<p.length;k++)l+=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1],p[k][2]-p[k-1][2]);if(s<acc+l)return i;acc+=l;}return o.pieces.length-1;}
// when the train stalls, put a chain lift on the climb (or level stretch) where it stopped and try again
function autoLift(o){const added=new Set();let why='stall',at=-1;
 for(let it=0;it<40;it++){const tr=trackFrom(o.pieces,true),sim=simulate(tr);if(sim.ok)return {ok:true,tr,sim,added:added.size};
  // a train that rolls back onto a chain rocks to and fro instead of stopping: that comes back as 'slow'
  if(sim.why!=='stall'&&sim.why!=='slow')return {ok:false,why:sim.why,at,added:added.size};why=sim.why;
  const i=pieceAt(o,((sim.s-3)%tr.L+tr.L)%tr.L);at=i;let changed=false;
  if(o.pieces[i].t==='O')return {ok:false,why:'loop',at:i,added:added.size};
  for(let q=i;q>=3;q--){const pc=o.pieces[q];if(pc.t==='O'||pc.brake)break;const down=pc.st.p<0||pc.gen.end.p<0;if(down&&q<i)break;if(down)continue;if(!pc.chain){pc.chain=true;added.add(q);changed=true;}}
  if(!changed)return {ok:false,why,at:i,added:added.size};}
 return {ok:false,why:'stall',at,added:added.size};}
// the station's exit: beside the entrance on the same side, else across the platform; placed when the circuit closes
function coasterExit(o){if(o.exit>=0)return;const d=o.start.d,f=DIRV[d],r=[-f[1],f[0]],i=toTile(o.start.x+f[0]*T/2),j=toTile(o.start.z+f[1]*T/2),pref=o.exPref??-1;
 const c=[[2,1],[0,1],[1,-1],[2,-1],[0,-1]].map(([s,side])=>[i+f[0]*s+r[0]*side,j+f[1]*s+r[1]*side,side]).filter(([a,b])=>inB(a,b)&&tilesFree(a,b,1,1)&&exitFits(o.gate,ti(a,b)));
 const m=c.find(([a,b])=>ti(a,b)===pref)||c[0];if(!m)return;const k=ti(m[0],m[1]);o.exit=k;G.type[k]=TY.GATE;G.own[k]=o.id;G.scen[k]=0;S.dirtyScen=S.dirtyPaths=true;invalidateDF();
 o.exitGrp=mkRideExit();o.exitGrp.position.set(tc(m[0]),0,tc(m[1]));o.exitGrp.rotation.y=(m[2]>0?(d+3)%4:(d+1)%4)*Math.PI/2;o.exitGrp.traverse(q=>q.userData.oid=o.id);o.grp.add(o.exitGrp);}
function finishCircuit(o){o.complete=true;coasterExit(o);o.tr=trackFrom(o.pieces,true);let sim=simulate(o.tr);o.autoChain=0;
 if(!sim.ok){const before=o.pieces.map(p=>p.chain);const fx=autoLift(o);
  if(fx.ok){o.tr=fx.tr;sim=fx.sim;o.autoChain=fx.added;const c=fx.added*40;if(c){spend(c,'build');o.cost+=c;}}
  else{o.pieces.forEach((p,q)=>p.chain=before[q]);o.tr=trackFrom(o.pieces,true);sim={ok:false,why:fx.why==='loop'?'loop':sim.why,s:sim.s};}}
 if(!sim.ok){o.err=sim.why==='loop'?_t('הרכבת לא מספיקה לעבור את הלולאה — בנו ירידה גבוהה יותר לפניה',"The train can't make it through the loop — build a higher drop before it"):sim.why==='stall'?_t('הרכבת נתקעת באמצע — הוסיפו שרשרת מעלית או הנמיכו את העלייה','The train gets stuck partway — add a chain lift or make the climb lower'):_t('המסלול איטי מדי','The ride is too slow');o.stats=null;o.rt=null;o.status='build';o.failS=sim.s;rebuildCoaster(o);return false;}
 o.err='';o.stats=sim;o.rt=rateCoaster(sim);o.status='open';o.price=Math.max(3,Math.floor(1.5+o.rt.ex*1.5)-1);o.phase='load';o.waitT=0;o.trainS=S_LOAD;
 rebuildCoaster(o);mkTrain(o);placeTrain(o);return true;}
function tryAddPiece(o,pc){if(o.complete)return _t('המסלול כבר סגור','The circuit is already complete');if(!pieceAllowed(o.end,pc))return _t('החלק הזה לא מתחבר לשיפוע הנוכחי',"This piece doesn't fit the current slope");
 const gen=pieceGen(o.end,pc),err=checkPiece(o,gen);if(err)return err;const c=pieceCost(pc);if(!S.sandbox&&S.money<c)return _t('אין מספיק כסף בקופה','Not enough cash');
 spend(c,'build');o.cost+=c;o.pieces.push({...pc,gen,st:o.end});occupy(o,gen,o.pieces.length-1);o.end=gen.end;
 if(sameState(o.end,o.start))finishCircuit(o);else rebuildCoaster(o);return '';}
function removeLastPiece(o){if(o.pieces.length<=3)return false;
 if(o.complete){o.complete=false;o.status='build';o.tr=null;o.err='';for(const c of o.cars)o.grp.remove(c.g);o.cars=[];releaseRiders(o);}
 const idx=o.pieces.length-1,pc=o.pieces.pop();unoccupy(o,pc.gen,idx);o.end=pc.st;const c=Math.round(pieceCost(pc)*.75);earn(c,'build',true);o.cost-=c;rebuildCoaster(o);return true;}
function genDesign(i,j,d,code){const info=stationInfo(i,j,d);let st=info.st;const gens=[],pcs=[];
 for(let k=0;k<3;k++){const pc={t:'S',p1:0,station:true},g=pieceGen(st,pc);gens.push({gen:g,station:true});pcs.push(pc);st=g.end;}
 for(const c of code){const pc=parseCode(c);if(!pieceAllowed(st,pc))return null;const g=pieceGen(st,pc);gens.push({gen:g,chain:pc.chain,brake:pc.brake});pcs.push(pc);st=g.end;}
 return {info,gens,pcs,closed:sameState(st,info.st)};}
function designOK(D){if(!D||!D.closed||!stationOK(D.info))return false;
 const tmp=new Map();for(const [n,{gen}] of D.gens.entries()){if(n<3)continue;if(checkPiece(null,gen))return false;for(const [i,j] of gen.tiles){const k=ti(i,j);for(const e of (tmp.get(k)||[]))if(e.n!==n-1&&gen.lo<e.hi+3.4&&gen.hi>e.lo-3.4)return false;if(!tmp.has(k))tmp.set(k,[]);tmp.get(k).push({n,lo:gen.lo,hi:gen.hi});}
  for(const [si,sj] of [...D.info.tiles,D.info.gate])if(gen.tiles.some(([a,b])=>a===si&&b===sj))return false;}
 return true;}
function designCost(key){return 600+DESIGNS[key].code.reduce((s,c)=>s+pieceCost(parseCode(c)),0);}
function buildDesign(key,i,j,d){const D=genDesign(i,j,d,DESIGNS[key].code);if(!designOK(D))return null;const cost=designCost(key);if(!S.sandbox&&S.money<cost)return null;
 const ds=DESIGNS[key],used=[...OBJ.values()].some(o=>o.name===ds.n);const o=newCoaster(i,j,d,used?nextCName():ds.n,ds.col);o.dn=o.name;
 for(const pc of D.pcs.slice(3)){const gen=pieceGen(o.end,pc);o.pieces.push({...pc,gen,st:o.end});occupy(o,gen,o.pieces.length-1);o.end=gen.end;}
 spend(cost,'build');o.cost=cost;finishCircuit(o);return o;}
const ghostTrackMat=new THREE.MeshBasicMaterial({color:0x5dff9a,transparent:true,opacity:.5,depthWrite:false,vertexColors:false});
const ghostTrackBad=new THREE.MeshBasicMaterial({color:0xff5a5a,transparent:true,opacity:.5,depthWrite:false});
function ghostTrack(gens,ok,prev){if(prev){scene.remove(prev);prev.geometry.dispose();}const tr=trackFrom(gens,false);if(tr.n<2)return null;const gb=new GB();gb.tube(tr,-.55,0,.14,5,0xffffff);gb.tube(tr,.55,0,.14,5,0xffffff);gb.tube(tr,0,-.4,.22,4,0xffffff);const m=new THREE.Mesh(gb.geo(),ok?ghostTrackMat:ghostTrackBad);m.renderOrder=3;scene.add(m);return m;}
