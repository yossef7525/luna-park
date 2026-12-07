
/* ================= economy ================= */
function earn(v,cat,refund){S.money+=v;if(refund)S.fin.build-=v;else{S.fin[cat]+=v;if(cat==='rides'||cat==='food'||cat==='entry')S.earned=(S.earned||0)+v;}}
function spend(v,cat){if(S.sandbox){S.fin[cat]+=v;return;}S.money-=v;S.fin[cat]+=v;}
const canAfford=c=>S.sandbox||S.money>=c;

/* ================= path-finding (distance fields) ================= */
const DFC=new Map();
// queue lines: each queue tile belongs to the ride whose entrance it leads back to (QO), QD = steps from that entrance
const QO=new Int32Array(N*N).fill(-1),QD=new Int16Array(N*N).fill(-1),QSP=.65;let QDIRTY=true;
function invalidateDF(){DFC.clear();QDIRTY=true;}
const _nb=[],DFQ=new Int32Array(NL*NN);
function getDF(target){let d=DFC.get(target);if(d)return d;if(DFC.size>200)DFC.clear();d=new Int16Array(NL*NN).fill(-1);const q=DFQ;let h=0,t=0;d[target]=0;q[t++]=target;
 while(h<t){const k=q[h++];for(const nk of nbrs(k,k===target,_nb)){if(d[nk]>=0)continue;d[nk]=d[k]+1;q[t++]=nk;}}
 DFC.set(target,d);return d;}
// neighbours of node n, plus the (non-walkable) target tile itself when n opens onto it at ground level
function nbrsT(n,target){const o=[...nbrs(n,false)];if(target>=0&&target<NN&&!o.includes(target)){const c=pcode(n),k=n%NN,lv=nLv(n),i=k%N,j=(k/N)|0;
 for(let d=0;d<4;d++){const a=i+DIRV[d][0],b=j+DIRV[d][1];if(inB(a,b)&&b*N+a===target&&exitH(c,lv,d)===0){o.push(target);break;}}}return o;}
function nextTile(e,target){const k=e.k0;
 if(target>=0&&walkN(k)){const df=getDF(target),d0=df[k];if(d0>0){const c=[];for(const n of nbrsT(k,target))if(df[n]===d0-1)c.push(n);if(c.length)return c[(Math.random()*c.length)|0];}if(d0===0)return k;return -2;}
 let o=[...nbrs(k,k<NN)];if(!o.length)return -1;
 if(!walkN(k)){const ex=getDF(PARK_K),c=o.filter(n=>ex[n]>=0);if(c.length)o=c;}
 let o2=o.filter(n=>n!==e.prev);if(!o2.length)o2=o;const kt=k%NN,st=e.prev>=0?kt+(kt-e.prev%NN):-9,sn=o2.find(n=>n%NN===st);
 if(sn!==undefined&&Math.random()<.65)return sn;return o2[(Math.random()*o2.length)|0];}

/* ================= placement ================= */
function tilesFree(i0,j0,w,h){for(let j=j0;j<j0+h;j++)for(let i=i0;i<i0+w;i++){if(!inB(i,j))return false;const k=ti(i,j),t=G.type[k];if(!G.land[k]||(t!==TY.GRASS&&t!==TY.SCEN)||TRK[k].length||aboveEl(k))return false;}return true;}
// a ride's footprint: s×s, or w×l for a long ride (w across, l along its length; the gate is at the end of its length)
const rideWH=(d,rot)=>{const w=d.w||d.s,l=d.l||d.s;return rot%2?[l,w]:[w,l];};
function rideGateTile(i0,j0,s,rot,h=s){const m=Math.floor(s/2),mh=Math.floor(h/2);return [[i0+m,j0+h],[i0+s,j0+mh],[i0+m,j0-1],[i0-1,j0+mh]][rot];}
const rideGate=(type,i0,j0,rot)=>{const [w,h]=rideWH(RIDES[type],rot);return rideGateTile(i0,j0,w,rot,h);};
// the top-left tile of a ride centred on the tile under the cursor
const rideAnchor=(type,i,j,rot)=>{const [w,h]=rideWH(RIDES[type],rot);return [i-Math.floor((w-1)/2),j-Math.floor((h-1)/2),w,h];};
// the exit: a free tile against the ride beside its entrance, on the same side (-1 when both are taken: riders then leave by the entrance)
function rideExitTile(type,i0,j0,rot,pref=-1){const [w,h]=rideWH(RIDES[type],rot),[gi,gj]=rideGateTile(i0,j0,w,rot,h),sv=rot%2?[0,1]:[1,0];
 const c=[[gi+sv[0],gj+sv[1]],[gi-sv[0],gj-sv[1]]].filter(([a,b])=>(rot%2?b>=j0&&b<j0+h:a>=i0&&a<i0+w)&&tilesFree(a,b,1,1)).map(([a,b])=>ti(a,b)).filter(ex=>exitFits(ti(gi,gj),ex,-(DIRV[rot][0]+DIRV[rot][1]*N)));
 return c.includes(pref)?pref:c.length?c[0]:-1;}
// an exit may not take the entrance's last way out, and needs a way out of its own
// (in = the step from the entrance into the ride, whose own tiles don't count as a way out)
const openTile=n=>walk(n)||canPath(n),exitFits=(gate,ex,inn=0)=>neigh(gate).some(n=>n!==ex&&n!==gate+inn&&openTile(n))&&neigh(ex).some(n=>n!==gate&&n!==ex+inn&&openTile(n));
function dropExit(o){if(o.exit<0)return;G.type[o.exit]=TY.GRASS;G.own[o.exit]=-1;if(o.exitGrp){(o.exitGrp.parent||scene).remove(o.exitGrp);o.exitGrp=null;}o.exit=-1;S.dirtyPaths=S.dirtyScen=true;invalidateDF();}
// riders leave by the exit when a path reaches it, otherwise by the entrance (or, when a queue line fills the entrance, at the far end of the line)
const exitOf=o=>o.exit>=0&&nearPath(o.exit)?o.exit:nearPath(o.gate)?o.gate:(qAnalyze(),o.qJoin>=0?o.qJoin:o.gate);
function rideOK(type,i0,j0,rot){const [w,h]=rideWH(RIDES[type],rot);if(!tilesFree(i0,j0,w,h))return false;const [gi,gj]=rideGateTile(i0,j0,w,rot,h);return tilesFree(gi,gj,1,1);}
const nearPath=k=>neigh(k).some(walk);
/* ================= queue lines ================= */
function qAnalyze(){if(!QDIRTY)return;QDIRTY=false;QO.fill(-1);QD.fill(-1);const q=[];
 for(const o of OBJ.values()){if(o.kind==='stall')continue;o.qTail=o.qJoin=-1;o.qPts=null;o.qLen=0;o.qDead=false;if(!(o.gate>=0))continue;
  for(const n of neigh(o.gate))if(G.type[n]===TY.QUEUE&&QO[n]<0){QO[n]=o.id;QD[n]=1;q.push(n);}}
 for(let h=0;h<q.length;h++){const k=q[h];for(const n of neigh(k))if(G.type[n]===TY.QUEUE&&QO[n]<0){QO[n]=QO[k];QD[n]=QD[k]+1;q.push(n);}}
 // guests join a line at its far end: the queue tile farthest from the entrance that touches a path
 const best=new Map();
 for(const k of q){const o=OBJ.get(QO[k]);if(!o)continue;const jn=neigh(k).find(walk);if(jn===undefined){if(!best.has(o.id))o.qDead=true;continue;}const b=best.get(o.id);if(!b||QD[k]>QD[b[0]])best.set(o.id,[k,jn]);}
 for(const [id,[tail,jn]] of best){const o=OBJ.get(id);o.qTail=tail;o.qJoin=jn;o.qDead=false;
  const ch=[tail];let k=tail;while(QD[k]>1){const n=neigh(k).find(m=>QO[m]===id&&QD[m]===QD[k]-1);if(n===undefined)break;ch.push(n);k=n;}ch.reverse();
  const C=t=>[tc(t%N),tc((t/N)|0)],E=(a,b)=>{const [ax,az]=C(a),[bx,bz]=C(b);return [(ax+bx)/2,(az+bz)/2];},P=[C(o.gate),E(o.gate,ch[0]),...ch.map(C),E(tail,jn)],SS=[0];
  for(let i=1;i<P.length;i++)SS.push(SS[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  o.qPts=P;o.qS=SS;o.qLen=SS[SS.length-1];o.qTailS=SS[SS.length-2];}
 for(const o of OBJ.values()){if(o.kind==='stall'||!o.queue)continue;const cap=qCap(o);while(o.queue.length>cap)leaveQueue(o.queue[o.queue.length-1],o);}}
const qCap=o=>o.qPts?Math.max(1,Math.floor((o.qLen-.3)/QSP)+1):10;
// where guests head for a ride: the end of its queue line, or the entrance itself
const rideJoinK=o=>{qAnalyze();return o.qTail>=0?o.qTail:o.gate;};
const rideLinked=o=>{qAnalyze();return o.qTail>=0||nearPath(o.gate);};
// a point s metres back along a ride's line (from the entrance), with the heading toward the front
function qPos(o,s){const P=o.qPts,SS=o.qS;s=clamp(s,0,o.qLen);let i=1;while(i<P.length-1&&SS[i]<s)i++;const a=P[i-1],b=P[i],f=(s-SS[i-1])/((SS[i]-SS[i-1])||1);return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(a[0]-b[0],a[1]-b[1])];}
// rails stay open toward the next queue tile, the ride's entrance and, at the far end, the path where guests join
function qOpen(k,n){if(G.type[n]===TY.QUEUE)return true;const o=QO[k]>=0?OBJ.get(QO[k]):null;if(!o)return false;return n===o.gate||(k===o.qTail&&n===o.qJoin);}
function leaveQueue(g,o){const i=o.queue.indexOf(g);if(i>=0)o.queue.splice(i,1);g.state='walk';g.rideId=0;g.target=null;g.k0=g.k1=o.qJoin>=0?o.qJoin:o.gate;g.t=1;g.y=0;g.qs=undefined;}
const QCOST=14;
const canQueue=k=>{const t=G.type[k];return G.land[k]&&!G.h[k]&&(t===TY.GRASS||t===TY.SCEN||(t===TY.PATH&&!G.wet[k]&&!G.add[k]))&&TRK[k].every(e=>e.lo>=3)&&!elsAt(k).length;};
function setQueue(k,free){if(!canQueue(k)||(!free&&!canAfford(QCOST)))return false;if(!free)spend(QCOST,'build');G.type[k]=TY.QUEUE;G.scen[k]=0;G.own[k]=-1;G.wet[k]=0;G.litter[k]=0;G.vom[k]=0;G.brk[k]=0;S.dirtyPaths=S.dirtyScen=S.dirtyLitter=true;invalidateDF();return true;}
// ready-made parks: the dead-end stub of path in front of an entrance becomes its queue line, when nothing else needs those tiles
function autoQueues(maxLen=4){
 const measure=()=>{invalidateDF();const df=getDF(PARK_K),ok=k=>df[k]>=0||neigh(k).some(m=>df[m]>=0);let w=0,r=0;for(let n=0;n<df.length;n++)if(df[n]>=0)w++;
  for(const o of OBJ.values()){if(o.kind==='stall'){if(o.front>=0&&df[o.front]>=0)r++;continue;}if(ok(rideJoinK(o)))r++;if(o.exit>=0&&neigh(o.exit).some(m=>df[m]>=0))r++;}return [w,r];};
 const free=k=>G.type[k]===TY.PATH&&!G.wet[k]&&!G.add[k]&&!G.h[k]&&!elsAt(k).length&&![...OBJ.values()].some(o=>o.front===k);
 for(const o of [...OBJ.values()]){if(o.kind==='stall'||(o.kind==='coaster'&&!o.complete))continue;let cur=o.gate,base=measure(),done=0;
  while(done<maxLen){const c=neigh(cur).filter(n=>walk(n)&&G.type[n]!==TY.PARK);if(c.length!==1||!free(c[0]))break;const n=c[0],deg=neigh(n).filter(m=>m!==cur&&walk(m)).length;if(deg<1||deg>2)break;
   G.type[n]=TY.QUEUE;const m=measure();if(m[1]!==base[1]||m[0]!==base[0]-1){G.type[n]=TY.PATH;invalidateDF();break;}base=m;cur=n;done++;if(deg>1)break;}
  // an entrance right on a path: the line runs beside it along the ride's front, on grass
  if(!done){const gi=o.gate%N,gj=(o.gate/N)|0,pd=[0,1,2,3].find(d=>{const a=gi+DIRV[d][0],b=gj+DIRV[d][1];return inB(a,b)&&walk(ti(a,b));});if(pd===undefined)continue;
   for(const sd of [(pd+1)%4,(pd+3)%4]){const L=[];for(let q=1;q<=3;q++){const a=gi+DIRV[sd][0]*q,b=gj+DIRV[sd][1]*q;if(!inB(a,b))break;const k=ti(a,b);if(!canQueue(k)||G.type[k]===TY.PATH)break;L.push(k);}
    while(L.length&&!neigh(L[L.length-1]).some(walk))L.pop();if(L.length<2)continue;for(const k of L){G.type[k]=TY.QUEUE;G.scen[k]=0;}invalidateDF();break;}}}
 S.dirtyPaths=S.dirtyScen=true;invalidateDF();}
function placeRide(type,i0,j0,rot,free,exPref=-1){const d=RIDES[type];if(!free&&!canAfford(d.cost))return null;
 const [w,h]=rideWH(d,rot),[gi,gj]=rideGateTile(i0,j0,w,rot,h),ex=rideExitTile(type,i0,j0,rot,exPref),cnt=[...OBJ.values()].filter(o=>o.type===type).length+1;
 const o={id:NID++,kind:'ride',type,def:d,name:d.n+(cnt>1?' '+cnt:''),i0,j0,s:d.s,w,h,rot,gate:ti(gi,gj),exit:ex,status:'open',phase:'load',waitT:0,runT:0,queue:[],riders:[],price:d.price,income:0,mIncome:0,lastIncome:0,ridersTotal:0,rel:.98,age:0,mech:null,insp:S.time,inspEvery:160};
 for(let j=j0;j<j0+h;j++)for(let i=i0;i<i0+w;i++){const k=ti(i,j);G.type[k]=TY.RIDE;G.own[k]=o.id;G.scen[k]=0;}
 G.type[o.gate]=TY.GATE;G.own[o.gate]=o.id;G.scen[o.gate]=0;if(ex>=0){G.type[ex]=TY.GATE;G.own[ex]=o.id;G.scen[ex]=0;}
 o.stage=rideStage(i0,j0,w,h);SEATS=[];o.dn=o.name;o.grp=d.mk();o.grp.userData.seats=shuffleArr(SEATS);SEATS=[];o.grp.position.set(tc(i0)+(w-1)*T/2,o.stage,tc(j0)+(h-1)*T/2);if(o.stage>0){o.stageGrp=mkStage(o);scene.add(o.stageGrp);}o.grp.rotation.y=rot*Math.PI/2;scene.add(o.grp);
 o.gateGrp=mkRideGate(o.name,[0xe8433f,0x3a86ff,0x8f5cf7,0x25a866,0xff8a1f][o.id%5]);o.gateGrp.position.set(tc(gi),0,tc(gj));o.gateGrp.rotation.y=rot*Math.PI/2;scene.add(o.gateGrp);
 if(ex>=0){o.exitGrp=mkRideExit();o.exitGrp.position.set(tc(ex%N),0,tc((ex/N)|0));o.exitGrp.rotation.y=rot*Math.PI/2;scene.add(o.exitGrp);o.exitGrp.traverse(m=>m.userData.oid=o.id);}
 o.grp.traverse(m=>m.userData.oid=o.id);o.gateGrp.traverse(m=>m.userData.oid=o.id);
 if(!free)spend(d.cost,'build');OBJ.set(o.id,o);S.dirtyPaths=S.dirtyScen=true;invalidateDF();return o;}
function placeStall(type,i,j,rot,free){const d=STALLS[type];if(!free&&!canAfford(d.cost))return null;const k=ti(i,j),fi=i+DIRV[rot][0],fj=j+DIRV[rot][1];
 const o={id:NID++,kind:'stall',type,def:d,name:d.n,i,j,rot,front:inB(fi,fj)?ti(fi,fj):-1,price:d.price,sold:0,income:0,profit:0,mIncome:0,lastIncome:0,status:'open'};
 G.type[k]=TY.STALL;G.own[k]=o.id;G.scen[k]=0;o.grp=mkStall(type);o.grp.position.set(tc(i),0,tc(j));o.grp.rotation.y=rot*Math.PI/2;scene.add(o.grp);o.grp.traverse(m=>m.userData.oid=o.id);
 if(!free)spend(d.cost,'build');OBJ.set(o.id,o);S.dirtyPaths=S.dirtyScen=true;return o;}
// a path on a pond becomes a wooden boardwalk; a bridge less than 4 m up leaves no room for a path under it
const canPath=k=>{const t=G.type[k];return G.land[k]&&(t===TY.GRASS||t===TY.SCEN||t===TY.WATER)&&TRK[k].every(e=>e.lo>=3)&&!elsAt(k).some(([lv])=>lv===1);};
const pathCost=(k,pv=PAVE_DEF)=>G.type[k]===TY.WATER?30:PAVES[pv].cost;
function setPath(k,free,pv=PAVE_DEF){if(!canPath(k))return false;const wet=G.type[k]===TY.WATER,c=pathCost(k,pv);if(!free&&!canAfford(c))return false;if(!free)spend(c,'build');G.type[k]=TY.PATH;G.wet[k]=wet?1:0;G.pv[k]=pv;G.scen[k]=0;G.own[k]=-1;S.dirtyPaths=S.dirtyScen=true;invalidateDF();return true;}
// a different floor on a path that is already there
const canRepave=(k,pv)=>G.type[k]===TY.PATH&&!G.wet[k]&&G.land[k]&&G.pv[k]!==pv;
function repave(k,pv,free){if(!canRepave(k,pv)||(!free&&!canAfford(PAVES[pv].cost)))return false;if(!free)spend(PAVES[pv].cost,'build');G.pv[k]=pv;S.dirtyPaths=true;return true;}
const scenClear=(k,key)=>{const h=G.h[k];return TRK[k].every(e=>e.lo>=h+SCEN[key].clear||(h>0&&e.hi<h-.5))&&elsAt(k).every(([lv,c])=>lv<=0||lv*LV>=h+SCEN[key].clear||elBuried(k,lv,c));};
const canScen=(k,key)=>G.land[k]&&G.type[k]===TY.GRASS&&scenClear(k,key);
function setScen(k,key,free,rot){if(!canScen(k,key)||(!free&&!canAfford(SCEN[key].cost)))return false;if(!free)spend(SCEN[key].cost,'build');G.type[k]=TY.SCEN;G.scen[k]=SCEN_KEYS.indexOf(key)+1;G.rot[k]=rot??((Math.random()*4)|0);S.dirtyScen=true;return true;}
const canAdd=k=>G.type[k]===TY.PATH&&!G.add[k]&&!G.wet[k];
const canWater=k=>G.land[k]&&!G.h[k]&&(G.type[k]===TY.GRASS||G.type[k]===TY.SCEN)&&TRK[k].every(e=>e.lo>=1);
function setWater(k,free){if(!canWater(k)||(!free&&!canAfford(30)))return false;if(!free)spend(30,'build');G.type[k]=TY.WATER;G.scen[k]=0;G.own[k]=-1;S.dirtyPaths=S.dirtyScen=true;return true;}
/* bridge and tunnel pieces. A piece claims the levels from its floor up to its head-room:
   two levels (4 m) above ground, one level below it (the ground itself is a tunnel's roof). */
const elCost=lv=>lv<0?70:45;
const headroom=tp=>tp>=0?2:1;
function elErr(k,lv,c){const tp=pTop(lv,c);
 if(lv<LVMIN)return _t(`עמוק מדי — עד ${-LVMIN*LV} מ׳ מתחת לאדמה`,`Too deep — max ${-LVMIN*LV} m underground`);if(tp>LVMAX)return _t(`גבוה מדי — עד ${LVMAX*LV} מ׳`,`Too high — max ${LVMAX*LV} m`);
 if(!G.land[k])return _t('השטח הזה עוד לא שלכם — קנו אותו בלשונית קרקע',"You don't own this land yet — buy it in the Land tab");
 if(PE[nodeOf(k,lv)])return _t('כבר יש כאן חלק אחר','Something is already built here');
 const t=G.type[k];
 if(G.h[k]&&touchesGround(lv,c))return _t('אי אפשר להתחיל גשר או מנהרה על הר',"Bridges and tunnels can't start on a hill");
 if(touchesGround(lv,c)){if(t!==TY.GRASS&&t!==TY.SCEN&&!(t===TY.PATH&&!G.wet[k]))return t===TY.WATER?_t('אי אפשר לבנות שיפוע בתוך מים',"Can't build a slope in water"):_t('צריך שטח פנוי על הקרקע','Needs clear ground');}
 else if(lv>0){if(t===TY.RIDE||t===TY.STALL||t===TY.GATE||t===TY.PARK)return _t('מבנה אחר חוסם את הדרך','Another building is in the way');if(t===TY.PATH&&lv<2)return _t('נמוך מדי מעל שביל — צריך 4 מ׳ (שתי עליות)','Too low over a path — needs 4 m (two rises)');}
 for(const [l2,c2] of elsAt(k)){const t2=pTop(l2,c2);if(lv<t2+headroom(t2)&&l2<tp+headroom(tp))return _t('צפוף מדי ליד גשר או מנהרה אחרים — צריך עוד קומה ביניהם','Too close to another bridge or tunnel — leave one more level between them');}
 if(tp>=0)for(const e of TRK[k])if(e.lo<tp*LV+3&&e.hi+2.4>lv*LV)return _t('מסילה של רכבת הרים חוסמת את הדרך','A roller coaster track is in the way');
 return '';}
function placeEl(k,lv,c,free){const err=elErr(k,lv,c);if(err)return err;const cost=elCost(lv);if(!free&&!canAfford(cost))return _t('אין מספיק כסף בקופה','Not enough cash');if(!free)spend(cost,'build');
 PE[nodeOf(k,lv)]=c;
 if(touchesGround(lv,c)){G.type[k]=TY.DECK;G.own[k]=-1;G.add[k]=0;G.scen[k]=0;G.wet[k]=0;G.litter[k]=0;S.dirtyLitter=true;}
 else if(lv>0&&G.type[k]===TY.SCEN&&!scenClear(k,SCEN_KEYS[G.scen[k]-1])){G.scen[k]=0;G.type[k]=TY.GRASS;}
 S.dirtyPaths=S.dirtyScen=true;invalidateDF();return '';}
function removeEl(n,refund){const c=PE[n];if(!c)return false;const k=n%NN,lv=nLv(n);PE[n]=0;
 if(touchesGround(lv,c)&&G.type[k]===TY.DECK&&!elsAt(k).some(([l,cc])=>touchesGround(l,cc)))G.type[k]=TY.GRASS;
 if(refund)earn(refund,'build',true);S.dirtyPaths=S.dirtyScen=true;invalidateDF();return true;}
function placeViewer(o,g,i){const sp=o.grp.userData.spots;if(!sp||!sp.length)return;const [lx,lz]=sp[i%sp.length],th=o.rot*Math.PI/2,c=o.grp.position,jit=i>=sp.length?.6:.15;const wx=c.x+lx*Math.cos(th)+lz*Math.sin(th)+rnd(-jit,jit),wz=c.z-lx*Math.sin(th)+lz*Math.cos(th)+rnd(-jit,jit);g.x=wx;g.z=wz;g.y=o.stage||0;g.face=o.grp.userData.faceIn?Math.atan2(c.x-wx,c.z-wz):rnd(0,6.28);}
function setAdd(k,key,free){if(!canAdd(k)||(!free&&!canAfford(ADDS[key].cost)))return false;if(!free)spend(ADDS[key].cost,'build');G.add[k]=ADDS[key].i;S.dirtyPaths=true;return true;}
function bulldozeTile(k){if(!G.land[k])return null;const t=G.type[k],els=elsAt(k);
 const rm=(f,refund)=>{const c=els.filter(f);if(!c.length)return false;const [lv]=c.reduce((a,b)=>b[0]>a[0]?b:a);removeEl(nodeOf(k,lv),refund);return true;};
 const under=([lv,c])=>pTop(lv,c)<0;
 if(S.under&&rm(under,20))return 'ok';
 if(rm(([lv])=>lv>0,15))return 'ok';
 if(t===TY.DECK){rm(([lv,c])=>touchesGround(lv,c),15);return 'ok';}
 if(t===TY.WATER){G.type[k]=TY.GRASS;S.dirtyPaths=S.dirtyScen=true;return 'ok';}
 if(t===TY.PATH){if(G.add[k]){G.add[k]=0;}else if(G.wet[k]){G.wet[k]=0;G.type[k]=TY.WATER;G.litter[k]=0;S.dirtyLitter=S.dirtyScen=true;invalidateDF();earn(15,'build',true);}else{G.type[k]=TY.GRASS;G.litter[k]=0;S.dirtyLitter=true;invalidateDF();earn(6,'build',true);}S.dirtyPaths=true;return 'ok';}
 if(t===TY.QUEUE){G.type[k]=TY.GRASS;S.dirtyPaths=true;invalidateDF();earn(7,'build',true);return 'ok';}
 if(t===TY.GRASS&&!TRK[k].length&&rm(under,20))return 'ok';
 if(t===TY.SCEN){const key=SCEN_KEYS[G.scen[k]-1];G.type[k]=TY.GRASS;G.scen[k]=0;S.dirtyScen=true;earn(Math.round(SCEN[key].cost*.3),'build',true);return 'ok';}
 if(t===TY.RIDE||t===TY.GATE||t===TY.STALL||t===TY.TRACK)return OBJ.get(G.own[k])||null;
 for(const e of TRK[k])return OBJ.get(e.cid)||null;
 return null;}
function releaseRiders(o){for(const g of [...o.queue])leaveQueue(g,o);for(const g of o.riders){g.state='walk';g.k0=g.k1=o.gate;g.t=1;g.target=null;g.rideId=0;}o.queue=[];o.riders=[];if(o.cars)setSeats(o);}
function destroyObj(o){if(o.grp)scene.remove(o.grp);if(o.stageGrp)scene.remove(o.stageGrp);if(o.gateGrp&&o.kind==='ride')scene.remove(o.gateGrp);if(o.exitGrp&&o.kind==='ride')scene.remove(o.exitGrp);}
function removeObj(o){releaseRiders(o);
 if(o.kind==='ride'){for(let j=o.j0;j<o.j0+o.h;j++)for(let i=o.i0;i<o.i0+o.w;i++){const k=ti(i,j);G.type[k]=TY.GRASS;G.own[k]=-1;}G.type[o.gate]=TY.GRASS;G.own[o.gate]=-1;earn(Math.round(o.def.cost*.5),'build',true);}
 else if(o.kind==='stall'){const k=ti(o.i,o.j);G.type[k]=TY.GRASS;G.own[k]=-1;earn(Math.round(o.def.cost*.5),'build',true);}
 else{o.pieces.forEach((pc,i)=>unoccupy(o,pc.gen,i));G.type[o.gate]=TY.GRASS;G.own[o.gate]=-1;earn(Math.round(o.cost*.5),'build',true);}
 if(o.kind!=='stall'&&o.exit>=0){G.type[o.exit]=TY.GRASS;G.own[o.exit]=-1;}
 destroyObj(o);OBJ.delete(o.id);for(const s of STAFF)if(s.fix===o.id||s.insp===o.id){s.fix=null;s.insp=null;s.target=-1;}
 S.dirtyPaths=S.dirtyScen=true;invalidateDF();}

/* ================= guests ================= */
const GUESTS=[],STAFF=[];
const NAMES=_t(['יוסי','דוד','שרה','רבקה','משה','מרים','יעקב','לאה','רחל','שמואל','חנה','יצחק','אסתר','בנימין','נחמה','אליהו','תמר','מנחם','שירה','אהרן','חיים','נעמה','ישראל','דבורה','מאיר','יהודית','שלמה','רות','נתן','אביגיל','יונתן','מיכל','עזרא','צביה','גדעון','הדסה','אפרים','ברכה','זלמן','פנינה','אורי','נועה','איתן','טובה','שמעון','גילה'],
 ['Jack','Emma','Noah','Olivia','Liam','Sophie','Ethan','Grace','Lucy','Daniel','Hannah','Sam','Ella','Ben','Chloe','Leo','Lily','Max','Ruby','Adam','Henry','Mia','Oliver','Rose','Nathan','Abby','Owen','Ruth','Luke','Amy','Jacob','Kate','Ryan','Clara','Matt','Anna','Josh','Molly','Tom','Zoe','Eli','Holly','Dan','Ellie','Simon','Julia']);
const SHIRTS=[0xe8433f,0x3a86ff,0x25a866,0xffc23d,0x8f5cf7,0xff6fa8,0xff8a1f,0x14b8a6,0xffffff,0x64748b,0x2a2140,0xa3e635,0x9ad0ff,0xf4a6c6];
const PSKIN=[0xf3d0b4,0xebbd98,0xdba57e,0xbf8459,0x96633f,0x6e4630];
const PHAIR=[0x1d1612,0x2e2016,0x4a3020,0x6b4a2a,0xa8844e,0x8d8d8d,0x6e3420];
const PPANTS=[0x27324d,0x222226,0x4a4f5a,0x8a7a5a,0x34466e,0x56432f,0x3b3b46];
const PSKIRT=[0x27324d,0x333340,0x56432f,0x5e2b36,0x34466e,0x46523f,0x2e2e3a];
function mkApp(){const f=Math.random()<.5;return {skin:pick(PSKIN),hair:pick(PHAIR),pants:f?pick(PSKIRT):pick(PPANTS),long:f,skirt:f};}
const BALLOONS=[0xe8433f,0xffc23d,0x3a86ff,0xff6fa8,0x25a866,0x8f5cf7];
const UMBC=[0xe8433f,0x3a86ff,0xffc23d,0x8f5cf7,0x25a866,0x14b8a6,0xff6fa8,0x2a2140];
const TH={};
const THN={hungry:['🍽️',_t('רעבים','are hungry')],thirsty:['🥤',_t('צמאים','are thirsty')],wc:['🚻',_t('מחפשים שירותים','need a restroom')],dirty:['🗑️',_t('השבילים מלוכלכים','think the paths are dirty')],nice:['🌷',_t('הפארק יפה בעיניהם','think the park is beautiful')],scary:['😱',_t('מתקן מפחיד מדי','found a ride too scary')],tame:['😐',_t('מתקן משעמם להם','found a ride boring')],price:['💸',_t('המחירים יקרים','think prices are too high')],queue:['⏳',_t('התור ארוך מדי','think a queue is too long')],lost:['🧭',_t('לא מוצאים את הדרך','are lost')],wow:['🤩',_t('נהנו מאוד ממתקן','loved a ride')],sick:['🥴',_t('מרגישים סחרחורת','feel sick')],broken:['🔧',_t('מתקן מקולקל','found a ride broken down')],money:['👛',_t('נגמר להם הכסף','ran out of money')],tired:['😴',_t('עייפים','are tired')],home:['🏠',_t('הולכים הביתה','are going home')],closed:['🚫',_t('מתקן סגור','found a ride closed')],tasty:['😋',_t('נהנו מהאוכל','enjoyed the food')],entry:['🎟️',_t('הכניסה יקרה','think the entry fee is too high')],bored:['🥱',_t('אין מה לעשות','have nothing to do')],vomit:['🤢',_t('השבילים מטונפים','think the paths are filthy')],vandal:['🔨',_t('רואים השחתה','see vandalism')],rain:['🌧️',_t('נרטבים בגשם','are getting wet in the rain')],fun:['🤡',_t('נהנים מהבדרן','enjoy the entertainer')],aid:['⛑️',_t('קיבלו טיפול','got first aid')],atm:['🏧',_t('משכו כסף','took out cash')],crowd:['👥',_t('צפוף מדי','feel it is too crowded')]};
function think(g,key,txt){const last=g.thT[key];if(last!==undefined&&S.time-last<40)return;g.thT[key]=S.time;g.th.unshift({key,txt});if(g.th.length>6)g.th.pop();TH[key]=(TH[key]||0)+1;}
function spawnGuest(){S.guestsTotal++;const g={id:NID++,name:pick(NAMES),num:S.guestsTotal,shirt:pick(SHIRTS),x:tc(GI)+rnd(-2,2),z:HALF+rnd(9,12),ox:rnd(-1.15,1.15),oz:rnd(-1.15,1.15),k0:PARK_K,k1:PARK_K,prev:-1,t:0,state:'enter',target:null,
 money:rint(50,180),happy:rnd(68,86),hunger:rnd(5,40),thirst:rnd(5,40),toilet:rnd(0,30),energy:rnd(75,100),nausea:0,inMin:rnd(0,3.2),inMax:rnd(4,9.6),naTol:rnd(3,8),eat:0,balloon:0,map:Math.random()<.12,th:[],thT:{},rides:0,spent:0,timeIn:0,stay:rnd(420,950),actT:0,decideT:0,face:Math.PI,ph:Math.random()*6,hist:{},queueT:0,rideId:0,idle:0};
 g.app=mkApp();g.sc=Math.random()<.22?rnd(.6,.74):rnd(.93,1.07);GUESTS.push(g);return g;}
function gTarget(g,kind,o){g.target={kind,id:o.id,k:kind==='stall'?o.front:rideJoinK(o),name:o.name};}
function rideRating(o){return o.kind==='coaster'?o.rt:o.def;}
function nearestStall(g,kinds){let best=null,bd=1e9;for(const o of OBJ.values()){if(o.kind!=='stall'||!kinds.includes(o.def.kind)||o.front<0||!walk(o.front))continue;const d=getDF(o.front)[g.k0];if(d<0||d>(g.map?70:28))continue;if(d<bd){bd=d;best=o;}}return best;}
function nearestBench(g){const df=getDF(g.k0);let best=-1,bd=8;for(let k=0;k<N*N;k++)if(G.add[k]===1&&!G.brk[k]&&df[k]>=0&&df[k]<bd){bd=df[k];best=k;}return best;}
const raining=()=>typeof wxRaining==='function'&&wxRaining();
const guardNear=k=>{const i=k%N,j=(k/N)|0;return STAFF.some(s=>s.role==='guard'&&Math.abs(s.k0%NN%N-i)+Math.abs(((s.k0%NN)/N|0)-j)<=9);};
function chooseRide(g){let best=null,bs=-1e9;
 for(const o of OBJ.values()){if((o.kind!=='ride'&&o.kind!=='coaster')||o.status!=='open')continue;const r=rideRating(o);if(!r)continue;const d=getDF(rideJoinK(o))[g.k0];if(d<0)continue;
  const n=g.hist[o.id]||0;if(n>=2||o.price>g.money)continue;
  if(o.price>1.5+r.ex*1.5){if(d<6)think(g,'price',_t(`${o.name} יקר מדי בשבילי`,`${o.name} is too expensive for me`));continue;}
  if(r.in>g.inMax){if(d<6)think(g,'scary',_t(`${o.name} נראה לי מפחיד מדי`,`${o.name} looks too scary for me`));continue;}
  if(!r.zoo&&r.in<g.inMin-.4){if(d<6&&Math.random()<.3)think(g,'tame',_t(`${o.name} משעמם לי`,`${o.name} looks boring`));continue;}
  const sc=r.ex*1.3-d*.07-n*3-o.queue.length*.06+Math.random()*2.6;if(sc>bs){bs=sc;best=o;}}
 return best;}
function decide(g){g.decideT=S.time+rnd(2.5,5);
 // out of cash: a cash machine keeps a happy guest in the park
 if(S.parkOpen&&g.money<12&&g.happy>35&&(g.atm||0)<2&&g.timeIn<g.stay*.8){const s=nearestStall(g,['atm']);if(s){gTarget(g,'stall',s);return;}}
 if(!S.parkOpen||g.happy<18||g.energy<10||(g.money<3&&g.timeIn>60)||g.timeIn>g.stay){
  if(g.money<3)think(g,'money',_t('נגמר לי הכסף',"I'm out of money"));else if(g.energy<10)think(g,'tired',_t('אני עייף מדי',"I'm too tired"));
  think(g,'home',g.happy>60?_t('היה יום נהדר, הביתה!','What a great day! Time to go home'):_t('אני הולך הביתה',"I'm going home"));g.target={kind:'exit',k:PARK_K,name:_t('היציאה','the exit')};return;}
 if(g.nausea>40){const s=nearestStall(g,['aid']);if(s){gTarget(g,'stall',s);return;}}
 if(raining()&&!g.umb&&g.money>=6){const s=nearestStall(g,['umbrella']);if(s){gTarget(g,'stall',s);return;}}
 // an angry guest with no guard around takes it out on the benches, bins and lamps
 if(g.happy<30&&Math.random()<.3){const k=[g.k0,...neigh(g.k0%NN)].find(n=>n<NN&&G.add[n]&&!G.brk[n]);if(k!==undefined&&!guardNear(k)){G.brk[k]=1;S.dirtyPaths=true;S.vandal=(S.vandal||0)+1;g.happy=Math.min(100,g.happy+4);if(S.time-(S.vandT||-99)>60){S.vandT=S.time;toast(_t('🔨 מבקר כועס שבר '+['','ספסל','פח','פנס'][G.add[k]]+' — מאבטחים מונעים השחתה, ומנקים מתקנים את מה שנשבר','🔨 An angry guest broke a '+['','bench','litter bin','lamp'][G.add[k]]+' — security guards stop vandalism, and cleaners repair the damage'),'bad');}}}
 if(g.thirst>62){const s=nearestStall(g,['drink']);if(s){gTarget(g,'stall',s);return;}think(g,'thirsty',_t('אני צמא, איפה אפשר לשתות?',"I'm thirsty, where can I get a drink?"));}
 if(g.hunger>62){const s=nearestStall(g,['food','snack']);if(s){gTarget(g,'stall',s);return;}think(g,'hungry',_t('אני רעב, אין פה אוכל?',"I'm hungry, isn't there any food here?"));}
 if(g.toilet>70){const s=nearestStall(g,['toilet']);if(s){gTarget(g,'stall',s);return;}think(g,'wc',_t('אני צריך שירותים!','I need a restroom!'));}
 if(g.energy<35||g.nausea>45){if(g.nausea>45)think(g,'sick',_t('אני מרגיש סחרחורת','I feel sick'));else think(g,'tired',_t('אני רוצה לשבת','I want to sit down'));const b=nearestBench(g);if(b>=0){g.target={kind:'bench',k:b,name:_t('ספסל','a bench')};return;}}
 const r=chooseRide(g);if(r){gTarget(g,'ride',r);return;}
 if(Math.random()<.08)think(g,'bored',_t('אין לי מה לעשות פה',"There's nothing to do here"));}
function frontStalls(k){const a=[];for(const o of OBJ.values())if(o.kind==='stall'&&o.front===k)a.push(o);return a;}
function impulse(g){if(g.money<2)return;for(const o of frontStalls(g.k0)){const k=o.def.kind;
 if((k==='food'&&g.hunger>40)||(k==='snack'&&g.hunger>30&&Math.random()<.4)||(k==='drink'&&g.thirst>40)||(k==='balloon'&&!g.balloon&&Math.random()<.12)||(k==='map'&&!g.map&&Math.random()<.15)||(k==='toilet'&&g.toilet>45)||(k==='umbrella'&&!g.umb&&raining())||(k==='aid'&&g.nausea>40)){buy(g,o);return;}}}
function buy(g,o){const d=o.def;
 if(d.kind==='toilet'){if(g.money<o.price){think(g,'money',_t('אין לי כסף לשירותים',"I can't afford the restroom"));return;}if(o.price){g.money-=o.price;earn(o.price,'food');o.income+=o.price;o.mIncome+=o.price;}o.sold++;g.toilet=0;g.state='act';g.actT=4;return;}
 if(d.kind==='atm'){if((g.atm||0)>=2)return;const v=rint(40,90);g.money+=v;g.atm=(g.atm||0)+1;o.sold++;g.state='act';g.actT=2.5;think(g,'atm',_t('משכתי כסף, אפשר להמשיך ליהנות','Got some cash, now I can keep having fun'));return;}
 if(d.kind==='aid'){if(g.money<o.price){think(g,'money',_t('אין לי כסף לטיפול',"I can't afford first aid"));return;}if(o.price){g.money-=o.price;g.spent+=o.price;earn(o.price,'food');o.income+=o.price;o.mIncome+=o.price;}o.sold++;g.nausea=0;g.happy=Math.min(100,g.happy+6);g.state='act';g.actT=5;think(g,'aid',_t('קיבלתי טיפול, אני מרגיש הרבה יותר טוב','Got first aid, I feel much better'));return;}
 if(g.money<o.price){think(g,'money',_t(`אין לי מספיק כסף ל${d.item}`,`I can't afford the ${d.item}`));return;}
 if(o.price>d.val*1.7){think(g,'price',_t(`${d.item} כאן יקר מדי!`,`The ${d.item} here is too expensive!`));return;}
 g.money-=o.price;g.spent+=o.price;earn(o.price,'food');S.money-=d.unit;S.fin.stock+=d.unit;o.sold++;o.income+=o.price;o.mIncome+=o.price;o.profit+=o.price-d.unit;
 if(d.kind==='food'){g.hunger=Math.max(0,g.hunger-75);g.eat=16;g.happy=Math.min(100,g.happy+5);think(g,'tasty',_t(`ה${d.item} טעים!`,`The ${d.item} is tasty!`));}
 else if(d.kind==='snack'){g.hunger=Math.max(0,g.hunger-35);g.thirst+=6;g.eat=9;g.happy=Math.min(100,g.happy+4);}
 else if(d.kind==='drink'){g.thirst=Math.max(0,g.thirst-80);g.toilet+=22;g.eat=7;}
 else if(d.kind==='balloon'){g.balloon=pick(BALLOONS);g.happy=Math.min(100,g.happy+8);}
 else if(d.kind==='map')g.map=true;
 else if(d.kind==='umbrella'){g.umb=pick(UMBC);g.happy=Math.min(100,g.happy+4);}
 g.state='act';g.actT=1.6;}
function dropLitter(g){const k=g.k0;if(!walk(k))return;const ks=[k,...neigh(k)];for(const n of ks)if(G.add[n]===2&&!G.brk[n]&&G.bin[n]<30){G.bin[n]+=1;return;}G.litter[k]=Math.min(12,G.litter[k]+1);S.dirtyLitter=true;}
function joinRide(g,o){
 if(o.status!=='open'){think(g,o.status==='broken'?'broken':'closed',_t(`${o.name} ${o.status==='broken'?'מקולקל':'סגור'}`,`${o.name} is ${o.status==='broken'?'broken down':'closed'}`));return false;}
 if(o.queue.length>=qCap(o)){think(g,'queue',_t(`התור ל${o.name} ארוך מדי`,`The queue for ${o.name} is too long`));g.hist[o.id]=(g.hist[o.id]||0)+1;return false;}
 const r=rideRating(o),val=1.5+r.ex*1.5;if(o.price>val){think(g,'price',_t(`${o.name} יקר מדי בשבילי`,`${o.name} is too expensive for me`));g.hist[o.id]=(g.hist[o.id]||0)+2;return false;}
 if(g.money<o.price){think(g,'money',_t(`אין לי מספיק כסף ל${o.name}`,`I can't afford ${o.name}`));return false;}
 g.money-=o.price;g.spent+=o.price;o.income+=o.price;o.mIncome+=o.price;earn(o.price,'rides');
 g.state='queue';g.queueT=0;g.rideId=o.id;g.y=0;g.qs=o.qPts?(g.k0===o.qTail?o.qTailS:o.qLen):undefined;o.queue.push(g);return true;}
function onTarget(g){const tg=g.target;g.target=null;g.decideT=S.time+rnd(1,3);
 if(tg.kind==='ride'){const o=OBJ.get(tg.id);if(o&&joinRide(g,o))return;}
 else if(tg.kind==='stall'){const o=OBJ.get(tg.id);if(o)buy(g,o);}
 else if(tg.kind==='exit'){g.state='out';g.y=0;return;}
 else if(tg.kind==='bench'){if(G.add[g.k0]===1&&!G.brk[g.k0]){g.state='sit';g.actT=rnd(8,14);}}
 if(g.state==='walk')stepOn(g);}
function rescue(e){const s0=e.k0%NN,seen=new Uint8Array(N*N),q=[s0];seen[s0]=1;while(q.length){const k=q.shift();if(walk(k)){e.k0=e.k1=k;e.t=0;return true;}for(const n of neigh(k))if(!seen[n]){seen[n]=1;q.push(n);}}
 if(e.state!==undefined&&e.money!==undefined)e.state='out';return false;}
function stepOn(g){let nk=nextTile(g,g.target?g.target.k:-1);
 if(nk===-2&&g.target.kind==='exit'){g.lostT=(g.lostT||0)+1;if(g.lostT>6){g.state='out';return;}}
 if(nk===-2){think(g,'lost',_t(`אני לא מוצא את הדרך אל ${g.target.name}`,`I can't find my way to ${g.target.name}`));g.happy=Math.max(0,g.happy-3);g.target=null;g.decideT=S.time+4;nk=nextTile(g,-1);}
 if(nk===-1){if(!walkN(g.k0)&&!(g.k0<NN&&G.type[g.k0]===TY.GATE&&nearPath(g.k0)))rescue(g);g.k1=g.k0;return;}
 g.k1=nk;}
function gArrive(g){g.prev=g.k0;g.k0=g.k1;g.t=0;
 if(g.target&&g.k0===g.target.k){onTarget(g);return;}
 if(!g.target&&walkN(g.k0)){impulse(g);if(g.state!=='walk')return;if(S.time>=g.decideT)decide(g);}
 stepOn(g);}
function unloadRider(g,o){const r=rideRating(o);g.state='walk';g.k0=g.k1=exitOf(o);g.t=1;g.target=null;g.rideId=0;g.decideT=S.time+rnd(.5,2);g.rides++;g.hist[o.id]=(g.hist[o.id]||0)+1;
 let dh=4+r.ex*2.2;if(r.in>g.inMax)dh-=(r.in-g.inMax)*6;if(r.in<g.inMin)dh-=4;g.happy=clamp(g.happy+dh,0,100);
 g.nausea=clamp(g.nausea+r.na*7*(1.35-g.naTol/10),0,100);g.energy=Math.max(0,g.energy-2);
 if(r.ex>5.5&&dh>9)think(g,'wow',_t(`${o.name} היה מדהים!`,`${o.name} was amazing!`));else if(dh>7)think(g,'wow',_t(`נהניתי מאוד ב${o.name}`,`I really enjoyed ${o.name}`));}
function updGuests(dt){
 for(let n=GUESTS.length-1;n>=0;n--){const g=GUESTS[n];
  if(g.state==='gone'){GUESTS.splice(n,1);continue;}
  g.timeIn+=dt;g.hunger=Math.min(100,g.hunger+dt*.2);g.thirst=Math.min(100,g.thirst+dt*.27);g.toilet=Math.min(100,g.toilet+dt*.11);g.energy=Math.max(0,g.energy-dt*.065);g.nausea=Math.max(0,g.nausea-dt*.22);
  if(g.eat>0){g.eat-=dt;if(g.eat<=0)dropLitter(g);}
  let dh=0;if(g.hunger>78)dh-=.25;if(g.thirst>78)dh-=.3;if(g.toilet>85)dh-=.3;if(g.nausea>50)dh-=.2;if(g.energy<20)dh-=.15;
  if((g.funT=(g.funT||0)-dt)<0){g.funT=1+Math.random()*.5;g.fun=STAFF.some(s=>s.role==='mascot'&&Math.abs(s.x-g.x)+Math.abs(s.z-g.z)<10)?1:0;if(g.fun&&Math.random()<.06)think(g,'fun',_t('איזה בדרן מצחיק!','What a funny entertainer!'));}
  if(g.fun)dh+=.22;
  if(raining()&&!g.umb&&(g.state==='walk'||g.state==='queue')){dh-=.3;g.timeIn+=dt*.5;if(Math.random()<dt*.05)think(g,'rain',_t('יורד גשם ואין לי מטרייה',"It's raining and I have no umbrella"));}
  if(g.state==='walk'&&g.k0<NN&&walk(g.k0)){
   if(g.nausea>50&&Math.random()<dt*(g.nausea-50)/60){G.vom[g.k0]=Math.min(3,G.vom[g.k0]+1);S.dirtyLitter=true;g.nausea=Math.max(0,g.nausea-45);g.happy=Math.max(0,g.happy-5);think(g,'sick',_t('אני לא מרגיש טוב',"I don't feel well"));}
   if(G.vom[g.k0]){dh-=.6;if(Math.random()<dt*.3)think(g,'vomit',_t('איכס! השביל כאן מטונף','Yuck! This path is filthy'));}
   if(G.brk[g.k0]){dh-=.25;if(Math.random()<dt*.2)think(g,'vandal',_t('מישהו הרס כאן את הכול','Someone wrecked everything here'));}}
  if(g.state==='walk'&&g.k0<NN){const lt=G.litter[g.k0];if(lt>1.5){dh-=.35;if(Math.random()<dt*.15)think(g,'dirty',_t('השבילים כאן מלוכלכים','The paths here are dirty'));}if(BEAUTY[g.k0]>3.5){dh+=.14;if(Math.random()<dt*.04)think(g,'nice',_t('איזה פארק יפה!','What a beautiful park!'));}}
  g.happy=clamp(g.happy+dh*dt,0,100);
  switch(g.state){
   case 'enter':{const tx=tc(GI)+g.ox*.6,tz=tc(N-1),dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);if(d<.15){g.state='walk';g.k0=g.k1=PARK_K;g.t=1;
     if(S.entry>0&&!(S.ads&&S.ads.free>0&&Math.random()<.5)){const val=6+[...OBJ.values()].filter(o=>o.kind!=='stall'&&o.status==='open').length*2;if(g.money<S.entry||(S.entry>val&&Math.random()<.6)){think(g,'entry',_t('הכניסה יקרה מדי!','The entry fee is too high!'));g.state='out';break;}g.money-=S.entry;earn(S.entry,'entry');}}
     else{const s=Math.min(d,dt*1.35);g.x+=dx/d*s;g.z+=dz/d*s;g.face=Math.atan2(dx,dz);}break;}
   case 'walk':{g.t+=dt*1.3/T*(g.energy<25?.75:1);if(g.t>=1)gArrive(g);if(g.state==='walk'||g.state==='act'||g.state==='sit')posG(g);break;}
   case 'queue':{const o=OBJ.get(g.rideId);if(!o){g.state='walk';g.t=1;break;}g.queueT+=dt*(g.fun?.5:1);
     if(g.queueT>(o.qPts?150:100)){think(g,'queue',_t(`חיכיתי יותר מדי ל${o.name}`,`I've waited too long for ${o.name}`));g.happy=Math.max(0,g.happy-10);leaveQueue(g,o);break;}
     const q=o.queue.indexOf(g);g.qi=q;qAnalyze();
     if(o.qPts){const st=.3+q*QSP;if(g.qs===undefined||g.qs>o.qLen)g.qs=st;const mv=st<g.qs-.02;if(mv)g.qs=Math.max(st,g.qs-dt*1.25);else if(st>g.qs)g.qs=st;const [x,z,a]=qPos(o,g.qs);g.x=x+g.ox*.14;g.z=z+g.oz*.14;g.face=a;g.qmv=mv;}
     else{const gk=o.gate,tx=tc(gk%N)+((q%4)-1.5)*.82,tz=tc((gk/N)|0)+(((q/4)|0)%3-1)*.82,dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);if(d>.05){const s=Math.min(d,dt*1.25);g.x+=dx/d*s;g.z+=dz/d*s;g.face=Math.atan2(dx,dz);g.qmv=true;}else g.qmv=false;}
     break;}
   case 'act':case 'sit':{g.actT-=dt;if(g.state==='sit'){g.energy=Math.min(100,g.energy+dt*6);g.nausea=Math.max(0,g.nausea-dt*1.5);}if(g.actT<=0){g.state='walk';g.t=1;}break;}
   case 'out':{const tx=tc(GI)+g.ox*.6,tz=HALF+11,dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);if(d<.3)g.state='gone';else{const s=Math.min(d,dt*1.35);g.x+=dx/d*s;g.z+=dz/d*s;g.face=Math.atan2(dx,dz);}break;}
  }}}
function posG(e){const a=e.k0,b=e.k1,ta=a%NN,tb=b%NN,ax=tc(ta%N)+e.ox,az=tc((ta/N)|0)+e.oz,bx=tc(tb%N)+e.ox,bz=tc((tb/N)|0)+e.oz;e.x=ax+(bx-ax)*e.t;e.z=az+(bz-az)*e.t;
 const ya=nodeY(a),yb=nodeY(b);if(ta===tb){e.y=ya+(yb-ya)*e.t;return;}
 let d=0;while(d<4&&ta+DIRV[d][0]+DIRV[d][1]*N!==tb)d++;const ca=pcode(a),cb=pcode(b);let ye=(ya+yb)/2;
 if(d<4){const ha=ca>=2?exitH(ca,nLv(a),d):-99,hb=cb>=2?exitH(cb,nLv(b),(d+2)%4):-99;if(ha>-90)ye=ha*LV;else if(hb>-90)ye=hb*LV;}
 e.y=e.t<.5?ya+(ye-ya)*e.t*2:ye+(yb-ye)*(e.t-.5)*2;e.face=Math.atan2(bx-ax,bz-az);}

/* ================= rides update ================= */
function breakRide(o){o.status='broken';o.phase='load';toast(_t(`⚠️ ${o.name} התקלקל!`,`⚠️ ${o.name} has broken down!`),'bad',o);sfx('bad');
 for(const g of [...o.queue]){think(g,'broken',_t(`${o.name} מקולקל`,`${o.name} is broken down`));leaveQueue(g,o);}o.queue=[];
 if(!STAFF.some(s=>s.role==='mech'))toast(_t('🔧 אין מכונאים בפארק — שכרו מכונאי בלשונית "צוות"','🔧 No mechanics in the park — hire one in the "Staff" tab'),'bad');}
function closeRide(o){if(o.status==='broken')return;o.status='closed';for(const g of [...o.queue]){think(g,'closed',_t(`${o.name} סגור`,`${o.name} is closed`));leaveQueue(g,o);}o.queue=[];}
// a ride past its inspection date breaks down far more often; one inspected on time rarely does
const inspOver=o=>(S.time-(o.insp??S.time))/(o.inspEvery||160);
const inspF=o=>{const od=inspOver(o);return od<1?.6:Math.min(2,1+(od-1)*.5);};
function updRide(o,dt){
 if(o.status==='open'&&o.phase==='load'){o.waitT+=dt;while(o.riders.length<o.def.cap&&o.queue.length){const g=o.queue.shift();g.state='ride';o.riders.push(g);if(o.def.view)placeViewer(o,g,o.riders.length-1);}if(o.riders.length&&(o.riders.length>=o.def.cap||o.waitT>6)){o.phase='run';o.runT=0;}}
 if(o.phase==='run'){o.runT+=dt;if(o.runT>=o.def.dur){o.phase='load';o.waitT=0;for(const g of o.riders)unloadRider(g,o);o.ridersTotal+=o.riders.length;o.riders=[];if(o.status==='open'&&Math.random()<(1-o.rel)*.3*inspF(o))breakRide(o);}}
 showRiders(o);if(o.grp.userData.anim)o.grp.userData.anim(dt,o.phase==='run',o);}
function updCoaster(o,dt){if(!o.complete||!o.tr||!o.cars.length)return;
 if(o.phase==='load'){o.trainS=S_LOAD;o.v=0;o.trav=0;
  if(o.status==='open'){o.waitT+=dt;while(o.riders.length<CAR_N*4&&o.queue.length){const g=o.queue.shift();g.state='ride';o.riders.push(g);}setSeats(o);
   if(o.riders.length&&(o.riders.length>=CAR_N*4||o.waitT>8)){if(Math.random()<(1-o.rel)*.18*inspF(o)){breakRide(o);}else{o.phase='run';o.trav=0;}}}
  else if(o.status==='test'){o.waitT+=dt;if(o.waitT>1.5){o.phase='run';o.trav=0;}}}
 else if(o.phase==='run'){let rem=dt;while(rem>1e-6){const h=Math.min(rem,1/90);rem-=h;trainStep(o,o.tr,h);if(o.trav>=o.tr.L){o.trav=0;o.trainS=S_LOAD;o.v=0;o.phase='unload';o.waitT=0;break;}}}
 else if(o.phase==='unload'){o.waitT+=dt;if(o.waitT>1.4){for(const g of o.riders)unloadRider(g,o);o.ridersTotal+=o.riders.length;o.riders=[];setSeats(o);o.phase='load';o.waitT=0;if(o.status==='test')o.status='closed';}}
 placeTrain(o);}

/* ================= staff ================= */
const WAGE={clean:150,mech:220,guard:180,mascot:160};
const ROLE={clean:[_t('מנקה','Cleaner'),'🧹',_t('אוסף לכלוך, מנקה כתמים, מרוקן פחים ומתקן ספסלים שנשברו','Picks up litter, cleans up messes, empties bins and repairs broken benches')],mech:[_t('מכונאי','Mechanic'),'🔧',_t('מתקן מתקנים שהתקלקלו ובודק אותם בקביעות כדי שלא יתקלקלו','Fixes broken-down rides and inspects them regularly so they break down less')],guard:[_t('מאבטח','Security Guard'),'👮',_t('מסייר בפארק — לידו אף אחד לא שובר ספסלים, פחים ופנסים','Patrols the park — nobody breaks benches, bins or lamps nearby')],mascot:[_t('בדרן','Entertainer'),'🤡',_t('משמח את המבקרים סביבו, וליד התורים עוזר להם לחכות בסבלנות','Cheers up nearby guests and helps them wait patiently in queues')]};
function hire(role,free){const s={id:NID++,role,name:pick(NAMES),k0:PARK_K,k1:PARK_K,prev:-1,t:1,x:tc(GI),z:tc(N-1),ox:rnd(-.6,.6),oz:rnd(-.6,.6),state:'walk',target:-1,work:0,face:0,done:0,ph:Math.random()*6,fix:null,insp:null};
 s.app={skin:pick(PSKIN),hair:{clean:0x2f9e44,mech:0xff8a1f,guard:0x1e3a8a,mascot:0xffc23d}[role],pants:role==='guard'?0x1b2440:role==='mascot'?0x8f5cf7:0x2a2a35,long:false,skirt:false};s.sc=1;STAFF.push(s);
 if(!free)toast(_t(`${ROLE[role][1]} ${ROLE[role][0]} חדש התחיל לעבוד: ${s.name}`,`${ROLE[role][1]} New ${ROLE[role][0].toLowerCase()} started work: ${s.name}`),'good');return s;}
const dirty=q=>G.litter[q]>.3||G.bin[q]>6||G.vom[q]>0||G.brk[q]>0;
function findLitter(k){const df=getDF(k);let best=-1,bd=40;for(let q=0;q<N*N;q++){if(!dirty(q)||df[q]<0)continue;const d=df[q]-(G.vom[q]?8:0)-(G.brk[q]?3:0);if(d<bd&&!STAFF.some(s=>s.role==='clean'&&s.target===q&&s.k0!==k)){bd=d;best=q;}}return best;}
// a mechanic's next job: a broken ride first, otherwise the ride most overdue for its inspection. Returns the work time when it is here.
function mechPlan(s,k){let o=s.fix?OBJ.get(s.fix):null;if(o&&o.status!=='broken'){s.fix=null;o=null;s.target=-1;}
 if(!o){let bd=1e9;for(const r of OBJ.values()){if(r.status!=='broken'||(r.mech&&r.mech!==s.id&&STAFF.some(x=>x.id===r.mech&&x.fix===r.id)))continue;const d=getDF(rideJoinK(r))[k];if(d>=0&&d<bd){bd=d;o=r;}}if(o){s.fix=o.id;o.mech=s.id;s.insp=null;}}
 if(o){s.target=rideJoinK(o);return k===s.target?5:0;}
 let r=s.insp?OBJ.get(s.insp):null;if(r&&(r.status==='broken'||inspOver(r)<.5)){s.insp=null;r=null;}
 if(!r){let bv=1e9;for(const q of OBJ.values()){if(q.kind==='stall'||q.status==='broken'||(q.kind==='coaster'&&!q.complete))continue;const od=inspOver(q);if(od<.85||STAFF.some(x=>x!==s&&x.insp===q.id))continue;const d=getDF(rideJoinK(q))[k];if(d<0)continue;const v=d-od*12;if(v<bv){bv=v;r=q;}}if(r)s.insp=r.id;}
 if(r){s.target=rideJoinK(r);return k===s.target?3:0;}
 s.target=-1;return 0;}
function staffArrive(s){s.prev=s.k0;s.k0=s.k1;s.t=0;const k=s.k0;
 if(s.role==='clean'){if(walk(k)&&dirty(k)){s.state='work';s.work=G.brk[k]?3.5:2.2;return;}if(s.target<0||!dirty(s.target))s.target=findLitter(k);}
 else if(s.role==='mech'){const w=mechPlan(s,k);if(w){s.state='work';s.work=w;return;}}
 else if(s.role==='mascot'){if(s.target===k){s.target=-1;s.state='work';s.work=rnd(4,8);return;}if(s.target<0&&Math.random()<.25){let bo=null,bq=4;for(const o of OBJ.values())if(o.queue&&o.queue.length>bq&&o.qJoin>=0){bq=o.queue.length;bo=o;}if(bo)s.target=bo.qJoin;}}
 let nk=nextTile(s,s.target);if(nk===-2){s.target=-1;s.fix=null;s.insp=null;nk=nextTile(s,-1);}if(nk===-1){if(!walkN(k)&&!(k<NN&&(G.type[k]===TY.GATE||G.type[k]===TY.QUEUE)&&nearPath(k)))rescue(s);s.k1=s.k0;return;}s.k1=nk;}
function updStaff(dt){for(const s of STAFF){if(s.state==='work'){s.work-=dt;if(s.work<=0){const k=s.k0;
   if(s.role==='clean'){if(G.brk[k])S.dirtyPaths=true;G.litter[k]=0;G.bin[k]=0;G.vom[k]=0;G.brk[k]=0;S.dirtyLitter=true;s.done++;}
   else if(s.role==='mech'){const o=OBJ.get(s.fix);if(o&&o.status==='broken'){o.status='open';o.rel=Math.min(.99,o.rel+.05);o.mech=null;o.insp=S.time;toast(_t(`🔧 ${o.name} תוקן ופתוח שוב`,`🔧 ${o.name} is fixed and open again`),'good',o);s.done++;}
    else if(!s.fix&&s.insp){const r=OBJ.get(s.insp);if(r){r.insp=S.time;r.rel=Math.min(.99,r.rel+.01);s.inspN=(s.inspN||0)+1;}}s.fix=null;s.insp=null;s.target=-1;}
   s.state='walk';s.t=1;}continue;}
 s.t+=dt*1.5/T;if(s.t>=1)staffArrive(s);if(s.state==='walk')posG(s);}}

/* ================= bank loan and advertising ================= */
const LOAN_STEP=5000,LOAN_MAX=50000,LOAN_RATE=.01;
const ADS={paper:{n:_t('מודעות בעיתון','Newspaper Ads'),e:'📰',cost:1200,mo:2,mul:1.35,s:_t('יותר מבקרים מגיעים לפארק','More guests come to the park')},radio:{n:_t('פרסומת ברדיו','Radio Ad'),e:'📻',cost:2600,mo:3,mul:1.6,s:_t('הרבה יותר מבקרים, לזמן ארוך יותר','Many more guests, for longer')},free:{n:_t('כרטיסי כניסה חינם','Free Entry Tickets'),e:'🎟️',cost:900,mo:2,mul:1.5,s:_t('מבקרים רבים מגיעים, חצי מהם בלי דמי כניסה',"Lots of guests come, half of them without paying the entry fee")}};
const adMul=()=>{let m=1;for(const k in S.ads||{})if(S.ads[k]>0)m=Math.max(m,ADS[k].mul);return m;};
function takeLoan(){if((S.loan||0)+LOAN_STEP>LOAN_MAX)return _t('הבנק לא מלווה יותר מ־'+fmt(LOAN_MAX)+' ₪',"The bank won't lend more than "+money(LOAN_MAX));S.loan=(S.loan||0)+LOAN_STEP;S.money+=LOAN_STEP;return '';}
function repayLoan(){if(!(S.loan>0))return _t('אין הלוואה להחזיר','No loan to repay');const v=Math.min(LOAN_STEP,S.loan);if(S.money<v)return _t('אין מספיק כסף בקופה כדי להחזיר','Not enough cash to repay');S.money-=v;S.loan-=v;return '';}
function startAd(k){const a=ADS[k];S.ads=S.ads||{};if(S.ads[k]>0)return _t('הקמפיין הזה כבר רץ','This campaign is already running');if(!canAfford(a.cost))return _t('אין מספיק כסף בקופה','Not enough cash');spend(a.cost,'ads');S.ads[k]=a.mo;return '';}

/* ================= park-level simulation ================= */
let spawnAcc=0,ratingT=0;
function parkCounts(){let fr=0,co=0,st=0,br=0;for(const o of OBJ.values()){if(o.kind==='stall'){st++;continue;}if(o.status==='broken')br++;if(o.status!=='open'&&o.status!=='broken')continue;if(o.kind==='ride')fr++;else co++;}return {fr,co,st,br};}
function guestCap(){const c=parkCounts();return Math.min(650,25+c.fr*32+c.co*85+c.st*6+Math.floor(S.beautyTotal*.15));}
function calcRating(){const n=GUESTS.length;let h=0;for(const g of GUESTS)h+=g.happy;const avg=n?h/n:65;let lit=0;for(let k=0;k<N*N;k++)lit+=G.litter[k]+G.vom[k]*3+G.brk[k]*2;const c=parkCounts();
 const r=170+avg*4.2+Math.min(c.fr*14+c.co*34,210)+Math.min(S.beautyTotal*.25,80)-Math.min(lit*2.5,220)-c.br*45;S.rating+=(clamp(r,0,999)-S.rating)*.25;}
function simPark(dt){checkUnlocks();if(typeof wxSim==='function')wxSim(dt);S.time+=dt;
 {const rn=raining();if(rn!==!!S.rainOn){S.rainOn=rn;if(S.mode==='play')toast(rn?_t('🌧️ התחיל לרדת גשם — מבקרים בלי מטרייה נרטבים ועוזבים מוקדם. דוכן מטריות יעזור',"🌧️ It's started to rain — guests without umbrellas get wet and leave early. An umbrella stall will help"):_t('🌤️ הגשם פסק','🌤️ The rain has stopped'),rn?'bad':'good');}}S.monthT+=dt;if(S.monthT>=MONTH){S.monthT-=MONTH;monthEnd();}
 if(S.parkOpen&&nearPath(PARK_K)&&GUESTS.length<guestCap()){spawnAcc+=dt*(.12+S.rating/999*1.15)*clamp(1-Math.max(0,S.entry-8)/30,.15,1)*adMul()*(raining()?.45:1);while(spawnAcc>=1){spawnAcc--;spawnGuest();}}
 for(const o of OBJ.values()){if(o.kind==='ride')updRide(o,dt);else if(o.kind==='coaster')updCoaster(o,dt);}
 updGuests(dt);updStaff(dt);
 ratingT+=dt;if(ratingT>2){ratingT=0;calcRating();checkGoal();}}
function monthEnd(){const wages=STAFF.reduce((a,s)=>a+WAGE[s.role],0);let up=0;
 for(const o of OBJ.values()){if(o.kind==='ride')up+=o.def.up;else if(o.kind==='coaster')up+=40+o.pieces.length*3;else up+=20;if(o.kind!=='stall'){o.age++;o.rel=Math.max(.6,o.rel-(inspOver(o)>1?.02:.006));}o.lastIncome=o.mIncome;o.mIncome=0;}
 spend(wages,'wages');spend(up,'upkeep');if(S.loan>0)spend(Math.round(S.loan*LOAN_RATE),'interest');
 for(const k in S.ads||{})if(S.ads[k]>0){S.ads[k]--;if(!S.ads[k])toast(_t(`${ADS[k].e} הקמפיין ״${ADS[k].n}״ הסתיים`,`${ADS[k].e} The "${ADS[k].n}" campaign has ended`),'');}
 const f=S.fin,inc=f.rides+f.food+f.entry,exp=f.wages+f.upkeep+f.build+f.stock+(f.interest||0)+(f.ads||0);S.last=f;S.fin=mkFin();
 S.month++;if(S.month>=12){S.month=0;S.year++;}for(const k in TH)TH[k]=Math.floor(TH[k]*.5);
 toast(_t(`📅 ${MONTHS[S.month]} — חודש קודם: הכנסות ${fmt(inc)} ₪, הוצאות ${fmt(exp)} ₪`,`📅 ${MONTHS[S.month]} — last month: income ${money(inc)}, expenses ${money(exp)}`),inc-exp>=0?'good':'bad');
 if(!S.sandbox&&!S.won&&!S.lost&&S.year===2&&S.month===6){S.lost=true;showModal(_t('⏰ הזמן נגמר',"⏰ Time's up"),_t('לא הגעתם ליעד עד סוף אלול בשנה 2. אפשר להמשיך לבנות ולשפר את הפארק כמה שרוצים!',"You didn't reach the goal by the end of September, year 2. You can keep building and improving the park as long as you like!"),[[_t('להמשיך','Continue'),null]]);}
 saveGame(true);}
function checkGoal(){if(S.sandbox||S.won||S.lost)return;if(S.mode==='play'&&GUESTS.length>=400&&S.rating>=650){S.won=true;sfx('done');showModal(_t('🏆 הצלחתם!','🏆 You did it!'),_t('400 מבקרים בפארק ודירוג מעל 650. אתם מלכי הלונה פארק! אפשר להמשיך לבנות כמה שרוצים.',"400 guests in the park and a rating over 650. You're the Luna Park King! Keep building as long as you like."),[[_t('איזה כיף!','Hooray!'),null]]);}}

/* ================= save / load ================= */
const SAVE_KEY='luna-park-save-v1';
function serialize(){const objs=[];for(const o of OBJ.values()){
 if(o.kind==='ride')objs.push({k:'ride',type:o.type,i0:o.i0,j0:o.j0,rot:o.rot,ex:o.exit,ie:o.inspEvery,price:o.price,status:o.status==='broken'?'open':o.status,income:o.income,rt:o.ridersTotal,rel:o.rel,name:o.name,dn:o.name===o.dn?1:undefined});
 else if(o.kind==='stall')objs.push({k:'stall',type:o.type,i:o.i,j:o.j,rot:o.rot,price:o.price,sold:o.sold,income:o.income});
 else{const f=DIRV[o.start.d];objs.push({k:'coaster',name:o.name,dn:o.name===o.dn?1:undefined,col:o.col,ex:o.exit,ie:o.inspEvery,i:toTile(o.start.x+f[0]*T/2),j:toTile(o.start.z+f[1]*T/2),d:o.start.d,pcs:o.pieces.slice(3).map(p=>[p.t,p.p1,p.side||0,p.chain?1:0,p.brake?1:0]),price:o.price,status:o.status==='broken'||o.status==='test'?'open':o.status,income:o.income,rt:o.ridersTotal,rel:o.rel});}}
 const paths=[],adds=[],scen=[],water=[],wet=[],els=[],hills=[],pv=[],queue=[];for(let k=0;k<N*N;k++){if(G.h[k])hills.push([k,G.h[k]]);if(G.type[k]===TY.QUEUE)queue.push(k);if(G.type[k]===TY.WATER)water.push(k);if(G.type[k]===TY.PATH){paths.push(k);if(G.wet[k])wet.push(k);else if(G.pv[k])pv.push([k,G.pv[k]]);}if(G.add[k])adds.push([k,G.add[k]]);if(G.scen[k]&&G.type[k]===TY.SCEN)scen.push([k,G.scen[k],G.rot[k]]);}
 for(let n=0;n<PE.length;n++)if(PE[n])els.push([n,PE[n]]);
 return {v:3,n:N,water,wet,els,hills,pv,queue,S:{loan:S.loan||0,ads:S.ads||{},wx:typeof wxSave==='function'?wxSave():null,money:S.money,sandbox:S.sandbox,time:S.time,month:S.month,year:S.year,monthT:S.monthT,rating:S.rating,entry:S.entry,parkOpen:S.parkOpen,name:S.name,won:S.won,lost:S.lost,guestsTotal:S.guestsTotal,fin:S.fin,last:S.last,earned:S.earned,tier:S.tier},land:landStr(),paths,adds,scen,objs,staff:STAFF.map(s=>s.role),guests:GUESTS.length,cam:{x:CAM.x,z:CAM.z,yaw:CAM.yawT,dist:CAM.distT}};}
function lsGet(){try{return localStorage.getItem(SAVE_KEY);}catch(e){return null;}}
function lsSet(v){try{localStorage.setItem(SAVE_KEY,v);return true;}catch(e){return false;}}
function saveGame(quiet){if(S.mode!=='play')return;const ok=lsSet(JSON.stringify(serialize()));if(!quiet)toast(ok?_t('💾 הפארק נשמר','💾 Park saved'):_t('לא הצלחתי לשמור בדפדפן הזה',"Couldn't save in this browser"),ok?'good':'bad');}
function resetWorld(){for(const o of OBJ.values())destroyObj(o);OBJ.clear();GUESTS.length=0;STAFF.length=0;G.type.fill(0);G.pv.fill(0);G.own.fill(-1);G.add.fill(0);G.scen.fill(0);G.rot.fill(0);G.litter.fill(0);G.bin.fill(0);G.wet.fill(0);G.h.fill(0);G.vom.fill(0);G.brk.fill(0);PE.fill(0);for(const a of TRK)a.length=0;
 for(const f of FOUNT.values())scene.remove(f);FOUNT.clear();invalidateDF();G.type[PARK_K]=TY.PARK;G.land.fill(1);S.earned=0;S.tier=0;S.fresh=[];S.dirtyPaths=S.dirtyScen=S.dirtyLitter=S.dirtyHills=S.dirtyLand=true;for(const k in TH)delete TH[k];spawnAcc=0;S.loan=0;S.ads={};S.vandal=0;if(typeof wxReset==='function')wxReset();}
// a park saved on the old 40×40 grid moves, tile for tile, into the original park by the gate
function remapSave(d){if((d.n||OLD_N)===N)return d;const K=oldK,nd=n=>((n/(OLD_N*OLD_N))|0)*NN+K(n%(OLD_N*OLD_N));
 const r={...d,n:N,hills:(d.hills||[]).map(([k,h])=>[K(k),h]),water:(d.water||[]).map(K),decks:(d.decks||[]).map(([k,...a])=>[K(k),...a]),paths:(d.paths||[]).map(K),queue:(d.queue||[]).map(K),wet:(d.wet||[]).map(K),
  els:(d.els||[]).map(([n,c])=>[nd(n),c]),adds:(d.adds||[]).map(([k,a])=>[K(k),a]),scen:(d.scen||[]).map(([k,...a])=>[K(k),...a]),
  objs:(d.objs||[]).map(q=>q.k==='ride'?{...q,i0:q.i0+OI,j0:q.j0+OJ}:{...q,i:q.i+OI,j:q.j+OJ})};
 if(d.cam)r.cam={...d.cam,x:d.cam.x+OI*T-(HALF-OLD_N*T/2),z:d.cam.z+OJ*T-(HALF-OLD_N*T/2)};return r;}
// a save can come from the other language's page (both share one save): default names follow the page's language,
// names the player chose stay. Hebrew letters on the English page mean an old default; on the Hebrew page, dn marks one.
const HEB_RE=/[\u0590-\u05FF]/;
const nameFor=(saved,def,wasDef)=>!saved?def:EN?(HEB_RE.test(saved)?def:saved):(wasDef&&!HEB_RE.test(saved)?def:saved);
const PARK_NAMES=[['הפארק שלי','My Park'],['מלך הלונה פארק','Luna Park King'],   // and the ready-made parks (PARKS in h-parks.js: keep in step)
 ['פיורד הדרקונים','Dragon Fjord'],['לגונת הקריביים','Caribbean Lagoon'],['פסגות האלפים','Alpine Peaks'],['ספארי הסוואנה','Savanna Safari'],['עיר הניאון','Neon City'],['ממלכת הילדים',"Kids' Kingdom"]];
function loadGame(d){d=remapSave(d);resetWorld();Object.assign(S,d.S);for(const [he,en] of PARK_NAMES)if(S.name===(EN?he:en))S.name=EN?en:he;S.fin=Object.assign(mkFin(),d.S.fin||{});S.loan=d.S.loan||0;S.ads=d.S.ads||{};if(typeof wxLoad==='function')wxLoad(d.S.wx);landLoad(d.land);
 if(d.S.earned===undefined){S.earned=UNLOCK[UNLOCK.length-1];S.tier=UNLOCK.length-1;} // parks saved before unlocks: everything stays open
 S.fresh=[];
 for(const [k,h] of d.hills||[])G.h[k]=h;
 for(const k of d.water||[])G.type[k]=TY.WATER;
 for(const [k,dk,bh,wt] of d.decks||[]){if(dk===1&&bh>3)continue;G.type[k]=TY.PATH;if(dk===1&&wt)G.wet[k]=1;} // saves from before levels existed
 for(const k of d.paths)G.type[k]=TY.PATH;for(const k of d.wet||[])G.wet[k]=1;for(const [k,v] of d.pv||[])G.pv[k]=v<PAVES.length?v:0;for(const k of d.queue||[])G.type[k]=TY.QUEUE;
 for(const [n,c] of d.els||[]){PE[n]=c;if(touchesGround(nLv(n),c))G.type[n%NN]=TY.DECK;}for(const [k,a] of d.adds)G.add[k]=a;for(const [k,s,r] of d.scen){if(G.type[k]===TY.GRASS){G.type[k]=TY.SCEN;G.scen[k]=s;G.rot[k]=r;}}
 for(const q of d.objs){let o=null;
  if(q.k==='ride'){o=placeRide(q.type,q.i0,q.j0,q.rot,true,q.ex??-1);if(o){o.name=nameFor(q.name,o.name,q.dn);if(q.dn)o.dn=o.name;}}
  else if(q.k==='stall')o=placeStall(q.type,q.i,q.j,q.rot,true);
  else{o=newCoaster(q.i,q.j,q.d,nameFor(q.name,'',q.dn),q.col);if(q.dn)o.dn=o.name;o.exPref=q.ex??-1;for(const [t,p1,side,ch,br] of q.pcs){const pc={t,p1,side:side||undefined,chain:!!ch,brake:!!br},gen=pieceGen(o.end,pc);o.pieces.push({...pc,gen,st:o.end});occupy(o,gen,o.pieces.length-1);o.end=gen.end;}
   if(sameState(o.end,o.start))finishCircuit(o);else rebuildCoaster(o);}
  if(!o)continue;o.price=q.price??o.price;o.income=q.income||0;if(q.rt!==undefined)o.ridersTotal=q.rt;if(q.rel)o.rel=q.rel;if(q.ie)o.inspEvery=q.ie;if(o.kind!=='stall')o.insp=S.time-rnd(0,40);if(q.sold)o.sold=q.sold;if(q.status&&o.kind!=='stall'&&(o.kind==='ride'||o.complete))o.status=q.status;}
 for(const r of d.staff||[])hire(r,true);
 for(let n=0;n<Math.min(d.guests||0,220);n++){const g=spawnGuest();const ws=[];for(let k=0;k<N*N;k++)if(G.type[k]===TY.PATH)ws.push(k);if(!ws.length)break;g.k0=g.k1=pick(ws);g.state='walk';g.t=1;g.timeIn=rnd(0,200);posG(g);}
 if(d.cam){CAM.x=d.cam.x;CAM.z=d.cam.z;CAM.yaw=CAM.yawT=d.cam.yaw;CAM.dist=CAM.distT=d.cam.dist;}setParkSign();}
function newPark(sandbox){resetWorld();Object.assign(S,{money:sandbox?1e7:22000,sandbox,time:0,month:0,year:1,monthT:0,rating:sandbox?600:520,entry:0,parkOpen:true,won:false,lost:false,guestsTotal:0,fin:mkFin(),last:null});if(!sandbox)landStart();
 for(let j=N-2;j>=N-9;j--){G.type[ti(GI,j)]=TY.PATH;G.pv[ti(GI,j)]=paveIdx('brick');}for(let i=GI-6;i<=GI+6;i++)G.type[ti(i,N-9)]=TY.PATH;
 const r=seeded(sandbox?11:5);for(let k=0;k<N*N;k++){if(G.type[k]!==TY.GRASS)continue;const i=k%N,j=(k/N)|0;if(Math.abs(i-GI)<9&&j>N-15)continue;if(r()<.075){G.type[k]=TY.SCEN;G.scen[k]=SCEN_KEYS.indexOf(r()<.55?'oak':'pine')+1;G.rot[k]=(r()*4)|0;}}
 for(const [i,j,key] of [[GI-1,N-2,'flowers'],[GI+1,N-2,'flowers'],[GI-1,N-5,'hedge'],[GI+1,N-5,'hedge'],[GI-1,N-7,'palm'],[GI+1,N-7,'palm']])setScen(ti(i,j),key,true);
 for(const [i,j,a] of [[GI,N-3,3],[GI,N-5,1],[GI,N-6,2],[GI,N-8,3],[GI-3,N-9,1],[GI+3,N-9,2],[GI-6,N-9,3],[GI+6,N-9,3]])G.add[ti(i,j)]=a;
 if(!sandbox){placeRide('carousel',GI-6,N-13,0,true);placeStall('drinks',GI+3,N-10,0,true);placeStall('falafel',GI+4,N-10,0,true);}
 CAM.x=tc(GI);CAM.z=tc(N-10);CAM.yaw=CAM.yawT=0;CAM.dist=CAM.distT=95;setParkSign();}
