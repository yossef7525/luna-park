
/* ================= economy ================= */
function earn(v,cat,refund){S.money+=v;if(refund)S.fin.build-=v;else{S.fin[cat]+=v;if(cat==='rides'||cat==='food'||cat==='entry')S.earned=(S.earned||0)+v;}}
function spend(v,cat){if(S.sandbox){S.fin[cat]+=v;return;}S.money-=v;S.fin[cat]+=v;}
const canAfford=c=>S.sandbox||S.money>=c;

/* ================= path-finding (distance fields) ================= */
const DFC=new Map();
function invalidateDF(){DFC.clear();}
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
// riders leave by the exit when a path reaches it, otherwise by the entrance
const exitOf=o=>o.exit>=0&&nearPath(o.exit)?o.exit:o.gate;
function rideOK(type,i0,j0,rot){const [w,h]=rideWH(RIDES[type],rot);if(!tilesFree(i0,j0,w,h))return false;const [gi,gj]=rideGateTile(i0,j0,w,rot,h);return tilesFree(gi,gj,1,1);}
const nearPath=k=>neigh(k).some(walk);
function placeRide(type,i0,j0,rot,free,exPref=-1){const d=RIDES[type];if(!free&&!canAfford(d.cost))return null;
 const [w,h]=rideWH(d,rot),[gi,gj]=rideGateTile(i0,j0,w,rot,h),ex=rideExitTile(type,i0,j0,rot,exPref),cnt=[...OBJ.values()].filter(o=>o.type===type).length+1;
 const o={id:NID++,kind:'ride',type,def:d,name:d.n+(cnt>1?' '+cnt:''),i0,j0,s:d.s,w,h,rot,gate:ti(gi,gj),exit:ex,status:'open',phase:'load',waitT:0,runT:0,queue:[],riders:[],price:d.price,income:0,mIncome:0,lastIncome:0,ridersTotal:0,rel:.98,age:0,mech:null};
 for(let j=j0;j<j0+h;j++)for(let i=i0;i<i0+w;i++){const k=ti(i,j);G.type[k]=TY.RIDE;G.own[k]=o.id;G.scen[k]=0;}
 G.type[o.gate]=TY.GATE;G.own[o.gate]=o.id;G.scen[o.gate]=0;if(ex>=0){G.type[ex]=TY.GATE;G.own[ex]=o.id;G.scen[ex]=0;}
 o.stage=rideStage(i0,j0,w,h);SEATS=[];o.grp=d.mk();o.grp.userData.seats=shuffleArr(SEATS);SEATS=[];o.grp.position.set(tc(i0)+(w-1)*T/2,o.stage,tc(j0)+(h-1)*T/2);if(o.stage>0){o.stageGrp=mkStage(o);scene.add(o.stageGrp);}o.grp.rotation.y=rot*Math.PI/2;scene.add(o.grp);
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
 if(lv<LVMIN)return `עמוק מדי — עד ${-LVMIN*LV} מ׳ מתחת לאדמה`;if(tp>LVMAX)return `גבוה מדי — עד ${LVMAX*LV} מ׳`;
 if(!G.land[k])return 'השטח הזה עוד לא שלכם — קנו אותו בלשונית קרקע';
 if(PE[nodeOf(k,lv)])return 'כבר יש כאן חלק אחר';
 const t=G.type[k];
 if(G.h[k]&&touchesGround(lv,c))return 'אי אפשר להתחיל גשר או מנהרה על הר';
 if(touchesGround(lv,c)){if(t!==TY.GRASS&&t!==TY.SCEN&&!(t===TY.PATH&&!G.wet[k]))return t===TY.WATER?'אי אפשר לבנות שיפוע בתוך מים':'צריך שטח פנוי על הקרקע';}
 else if(lv>0){if(t===TY.RIDE||t===TY.STALL||t===TY.GATE||t===TY.PARK)return 'מבנה אחר חוסם את הדרך';if(t===TY.PATH&&lv<2)return 'נמוך מדי מעל שביל — צריך 4 מ׳ (שתי עליות)';}
 for(const [l2,c2] of elsAt(k)){const t2=pTop(l2,c2);if(lv<t2+headroom(t2)&&l2<tp+headroom(tp))return 'צפוף מדי ליד גשר או מנהרה אחרים — צריך עוד קומה ביניהם';}
 if(tp>=0)for(const e of TRK[k])if(e.lo<tp*LV+3&&e.hi+2.4>lv*LV)return 'מסילה של רכבת הרים חוסמת את הדרך';
 return '';}
function placeEl(k,lv,c,free){const err=elErr(k,lv,c);if(err)return err;const cost=elCost(lv);if(!free&&!canAfford(cost))return 'אין מספיק כסף בקופה';if(!free)spend(cost,'build');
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
 if(t===TY.GRASS&&!TRK[k].length&&rm(under,20))return 'ok';
 if(t===TY.SCEN){const key=SCEN_KEYS[G.scen[k]-1];G.type[k]=TY.GRASS;G.scen[k]=0;S.dirtyScen=true;earn(Math.round(SCEN[key].cost*.3),'build',true);return 'ok';}
 if(t===TY.RIDE||t===TY.GATE||t===TY.STALL||t===TY.TRACK)return OBJ.get(G.own[k])||null;
 for(const e of TRK[k])return OBJ.get(e.cid)||null;
 return null;}
function releaseRiders(o){for(const g of [...o.queue,...o.riders]){g.state='walk';g.k0=g.k1=o.gate;g.t=1;g.target=null;g.rideId=0;}o.queue=[];o.riders=[];if(o.cars)setSeats(o);}
function destroyObj(o){if(o.grp)scene.remove(o.grp);if(o.stageGrp)scene.remove(o.stageGrp);if(o.gateGrp&&o.kind==='ride')scene.remove(o.gateGrp);if(o.exitGrp&&o.kind==='ride')scene.remove(o.exitGrp);}
function removeObj(o){releaseRiders(o);
 if(o.kind==='ride'){for(let j=o.j0;j<o.j0+o.h;j++)for(let i=o.i0;i<o.i0+o.w;i++){const k=ti(i,j);G.type[k]=TY.GRASS;G.own[k]=-1;}G.type[o.gate]=TY.GRASS;G.own[o.gate]=-1;earn(Math.round(o.def.cost*.5),'build',true);}
 else if(o.kind==='stall'){const k=ti(o.i,o.j);G.type[k]=TY.GRASS;G.own[k]=-1;earn(Math.round(o.def.cost*.5),'build',true);}
 else{o.pieces.forEach((pc,i)=>unoccupy(o,pc.gen,i));G.type[o.gate]=TY.GRASS;G.own[o.gate]=-1;earn(Math.round(o.cost*.5),'build',true);}
 if(o.kind!=='stall'&&o.exit>=0){G.type[o.exit]=TY.GRASS;G.own[o.exit]=-1;}
 destroyObj(o);OBJ.delete(o.id);for(const s of STAFF)if(s.fix===o.id){s.fix=null;s.target=-1;}
 S.dirtyPaths=S.dirtyScen=true;invalidateDF();}

/* ================= guests ================= */
const GUESTS=[],STAFF=[];
const NAMES=['יוסי','דוד','שרה','רבקה','משה','מרים','יעקב','לאה','רחל','שמואל','חנה','יצחק','אסתר','בנימין','נחמה','אליהו','תמר','מנחם','שירה','אהרן','חיים','נעמה','ישראל','דבורה','מאיר','יהודית','שלמה','רות','נתן','אביגיל','יונתן','מיכל','עזרא','צביה','גדעון','הדסה','אפרים','ברכה','זלמן','פנינה','אורי','נועה','איתן','טובה','שמעון','גילה'];
const SHIRTS=[0xe8433f,0x3a86ff,0x25a866,0xffc23d,0x8f5cf7,0xff6fa8,0xff8a1f,0x14b8a6,0xffffff,0x64748b,0x2a2140,0xa3e635,0x9ad0ff,0xf4a6c6];
const PSKIN=[0xf3d0b4,0xebbd98,0xdba57e,0xbf8459,0x96633f,0x6e4630];
const PHAIR=[0x1d1612,0x2e2016,0x4a3020,0x6b4a2a,0xa8844e,0x8d8d8d,0x6e3420];
const PPANTS=[0x27324d,0x222226,0x4a4f5a,0x8a7a5a,0x34466e,0x56432f,0x3b3b46];
const PSKIRT=[0x27324d,0x333340,0x56432f,0x5e2b36,0x34466e,0x46523f,0x2e2e3a];
function mkApp(){const f=Math.random()<.5;return {skin:pick(PSKIN),hair:pick(PHAIR),pants:f?pick(PSKIRT):pick(PPANTS),long:f,skirt:f};}
const BALLOONS=[0xe8433f,0xffc23d,0x3a86ff,0xff6fa8,0x25a866,0x8f5cf7];
const TH={};
const THN={hungry:['🍽️','רעבים'],thirsty:['🥤','צמאים'],wc:['🚻','מחפשים שירותים'],dirty:['🗑️','השבילים מלוכלכים'],nice:['🌷','הפארק יפה בעיניהם'],scary:['😱','מתקן מפחיד מדי'],tame:['😐','מתקן משעמם להם'],price:['💸','המחירים יקרים'],queue:['⏳','התור ארוך מדי'],lost:['🧭','לא מוצאים את הדרך'],wow:['🤩','נהנו מאוד ממתקן'],sick:['🥴','מרגישים סחרחורת'],broken:['🔧','מתקן מקולקל'],money:['👛','נגמר להם הכסף'],tired:['😴','עייפים'],home:['🏠','הולכים הביתה'],closed:['🚫','מתקן סגור'],tasty:['😋','נהנו מהאוכל'],entry:['🎟️','הכניסה יקרה'],bored:['🥱','אין מה לעשות']};
function think(g,key,txt){const last=g.thT[key];if(last!==undefined&&S.time-last<40)return;g.thT[key]=S.time;g.th.unshift({key,txt});if(g.th.length>6)g.th.pop();TH[key]=(TH[key]||0)+1;}
function spawnGuest(){S.guestsTotal++;const g={id:NID++,name:pick(NAMES),num:S.guestsTotal,shirt:pick(SHIRTS),x:tc(GI)+rnd(-2,2),z:HALF+rnd(9,12),ox:rnd(-1.15,1.15),oz:rnd(-1.15,1.15),k0:PARK_K,k1:PARK_K,prev:-1,t:0,state:'enter',target:null,
 money:rint(50,180),happy:rnd(68,86),hunger:rnd(5,40),thirst:rnd(5,40),toilet:rnd(0,30),energy:rnd(75,100),nausea:0,inMin:rnd(0,3.2),inMax:rnd(4,9.6),naTol:rnd(3,8),eat:0,balloon:0,map:Math.random()<.12,th:[],thT:{},rides:0,spent:0,timeIn:0,stay:rnd(420,950),actT:0,decideT:0,face:Math.PI,ph:Math.random()*6,hist:{},queueT:0,rideId:0,idle:0};
 g.app=mkApp();g.sc=Math.random()<.22?rnd(.6,.74):rnd(.93,1.07);GUESTS.push(g);return g;}
function gTarget(g,kind,o){g.target={kind,id:o.id,k:kind==='stall'?o.front:o.gate,name:o.name};}
function rideRating(o){return o.kind==='coaster'?o.rt:o.def;}
function nearestStall(g,kinds){let best=null,bd=1e9;for(const o of OBJ.values()){if(o.kind!=='stall'||!kinds.includes(o.def.kind)||o.front<0||!walk(o.front))continue;const d=getDF(o.front)[g.k0];if(d<0||d>(g.map?70:28))continue;if(d<bd){bd=d;best=o;}}return best;}
function nearestBench(g){const df=getDF(g.k0);let best=-1,bd=8;for(let k=0;k<N*N;k++)if(G.add[k]===1&&df[k]>=0&&df[k]<bd){bd=df[k];best=k;}return best;}
function chooseRide(g){let best=null,bs=-1e9;
 for(const o of OBJ.values()){if((o.kind!=='ride'&&o.kind!=='coaster')||o.status!=='open')continue;const r=rideRating(o);if(!r)continue;const d=getDF(o.gate)[g.k0];if(d<0)continue;
  const n=g.hist[o.id]||0;if(n>=2||o.price>g.money)continue;
  if(o.price>1.5+r.ex*1.5){if(d<6)think(g,'price',`${o.name} יקר מדי בשבילי`);continue;}
  if(r.in>g.inMax){if(d<6)think(g,'scary',`${o.name} נראה לי מפחיד מדי`);continue;}
  if(!r.zoo&&r.in<g.inMin-.4){if(d<6&&Math.random()<.3)think(g,'tame',`${o.name} משעמם לי`);continue;}
  const sc=r.ex*1.3-d*.07-n*3-o.queue.length*.07+Math.random()*2.6;if(sc>bs){bs=sc;best=o;}}
 return best;}
function decide(g){g.decideT=S.time+rnd(2.5,5);
 if(!S.parkOpen||g.happy<18||g.energy<10||(g.money<3&&g.timeIn>60)||g.timeIn>g.stay){
  if(g.money<3)think(g,'money','נגמר לי הכסף');else if(g.energy<10)think(g,'tired','אני עייף מדי');
  think(g,'home',g.happy>60?'היה יום נהדר, הביתה!':'אני הולך הביתה');g.target={kind:'exit',k:PARK_K,name:'היציאה'};return;}
 if(g.thirst>62){const s=nearestStall(g,['drink']);if(s){gTarget(g,'stall',s);return;}think(g,'thirsty','אני צמא, איפה אפשר לשתות?');}
 if(g.hunger>62){const s=nearestStall(g,['food','snack']);if(s){gTarget(g,'stall',s);return;}think(g,'hungry','אני רעב, אין פה אוכל?');}
 if(g.toilet>70){const s=nearestStall(g,['toilet']);if(s){gTarget(g,'stall',s);return;}think(g,'wc','אני צריך שירותים!');}
 if(g.energy<35||g.nausea>55){if(g.nausea>55)think(g,'sick','אני מרגיש סחרחורת');else think(g,'tired','אני רוצה לשבת');const b=nearestBench(g);if(b>=0){g.target={kind:'bench',k:b,name:'ספסל'};return;}}
 const r=chooseRide(g);if(r){gTarget(g,'ride',r);return;}
 if(Math.random()<.08)think(g,'bored','אין לי מה לעשות פה');}
function frontStalls(k){const a=[];for(const o of OBJ.values())if(o.kind==='stall'&&o.front===k)a.push(o);return a;}
function impulse(g){if(g.money<2)return;for(const o of frontStalls(g.k0)){const k=o.def.kind;
 if((k==='food'&&g.hunger>40)||(k==='snack'&&g.hunger>30&&Math.random()<.4)||(k==='drink'&&g.thirst>40)||(k==='balloon'&&!g.balloon&&Math.random()<.12)||(k==='map'&&!g.map&&Math.random()<.15)||(k==='toilet'&&g.toilet>45)){buy(g,o);return;}}}
function buy(g,o){const d=o.def;
 if(d.kind==='toilet'){if(g.money<o.price){think(g,'money','אין לי כסף לשירותים');return;}if(o.price){g.money-=o.price;earn(o.price,'food');o.income+=o.price;o.mIncome+=o.price;}o.sold++;g.toilet=0;g.state='act';g.actT=4;return;}
 if(g.money<o.price){think(g,'money',`אין לי מספיק כסף ל${d.item}`);return;}
 if(o.price>d.val*1.7){think(g,'price',`${d.item} כאן יקר מדי!`);return;}
 g.money-=o.price;g.spent+=o.price;earn(o.price,'food');S.money-=d.unit;S.fin.stock+=d.unit;o.sold++;o.income+=o.price;o.mIncome+=o.price;o.profit+=o.price-d.unit;
 if(d.kind==='food'){g.hunger=Math.max(0,g.hunger-75);g.eat=16;g.happy=Math.min(100,g.happy+5);think(g,'tasty',`ה${d.item} טעים!`);}
 else if(d.kind==='snack'){g.hunger=Math.max(0,g.hunger-35);g.thirst+=6;g.eat=9;g.happy=Math.min(100,g.happy+4);}
 else if(d.kind==='drink'){g.thirst=Math.max(0,g.thirst-80);g.toilet+=22;g.eat=7;}
 else if(d.kind==='balloon'){g.balloon=pick(BALLOONS);g.happy=Math.min(100,g.happy+8);}
 else if(d.kind==='map')g.map=true;
 g.state='act';g.actT=1.6;}
function dropLitter(g){const k=g.k0;if(!walk(k))return;const ks=[k,...neigh(k)];for(const n of ks)if(G.add[n]===2&&G.bin[n]<30){G.bin[n]+=1;return;}G.litter[k]=Math.min(12,G.litter[k]+1);S.dirtyLitter=true;}
function joinRide(g,o){
 if(o.status!=='open'){think(g,o.status==='broken'?'broken':'closed',`${o.name} ${o.status==='broken'?'מקולקל':'סגור'}`);return false;}
 if(o.queue.length>=40){think(g,'queue',`התור ל${o.name} ארוך מדי`);g.hist[o.id]=(g.hist[o.id]||0)+1;return false;}
 const r=rideRating(o),val=1.5+r.ex*1.5;if(o.price>val){think(g,'price',`${o.name} יקר מדי בשבילי`);g.hist[o.id]=(g.hist[o.id]||0)+2;return false;}
 if(g.money<o.price){think(g,'money',`אין לי מספיק כסף ל${o.name}`);return false;}
 g.money-=o.price;g.spent+=o.price;o.income+=o.price;o.mIncome+=o.price;earn(o.price,'rides');
 g.state='queue';g.queueT=0;g.rideId=o.id;g.y=0;o.queue.push(g);return true;}
function onTarget(g){const tg=g.target;g.target=null;g.decideT=S.time+rnd(1,3);
 if(tg.kind==='ride'){const o=OBJ.get(tg.id);if(o&&joinRide(g,o))return;}
 else if(tg.kind==='stall'){const o=OBJ.get(tg.id);if(o)buy(g,o);}
 else if(tg.kind==='exit'){g.state='out';g.y=0;return;}
 else if(tg.kind==='bench'){if(G.add[g.k0]===1){g.state='sit';g.actT=rnd(8,14);}}
 if(g.state==='walk')stepOn(g);}
function rescue(e){const s0=e.k0%NN,seen=new Uint8Array(N*N),q=[s0];seen[s0]=1;while(q.length){const k=q.shift();if(walk(k)){e.k0=e.k1=k;e.t=0;return true;}for(const n of neigh(k))if(!seen[n]){seen[n]=1;q.push(n);}}
 if(e.state!==undefined&&e.money!==undefined)e.state='out';return false;}
function stepOn(g){let nk=nextTile(g,g.target?g.target.k:-1);
 if(nk===-2&&g.target.kind==='exit'){g.lostT=(g.lostT||0)+1;if(g.lostT>6){g.state='out';return;}}
 if(nk===-2){think(g,'lost',`אני לא מוצא את הדרך אל ${g.target.name}`);g.happy=Math.max(0,g.happy-3);g.target=null;g.decideT=S.time+4;nk=nextTile(g,-1);}
 if(nk===-1){if(!walkN(g.k0)&&!(g.k0<NN&&G.type[g.k0]===TY.GATE))rescue(g);g.k1=g.k0;return;}
 g.k1=nk;}
function gArrive(g){g.prev=g.k0;g.k0=g.k1;g.t=0;
 if(g.target&&g.k0===g.target.k){onTarget(g);return;}
 if(!g.target&&walkN(g.k0)){impulse(g);if(g.state!=='walk')return;if(S.time>=g.decideT)decide(g);}
 stepOn(g);}
function unloadRider(g,o){const r=rideRating(o);g.state='walk';g.k0=g.k1=exitOf(o);g.t=1;g.target=null;g.rideId=0;g.decideT=S.time+rnd(.5,2);g.rides++;g.hist[o.id]=(g.hist[o.id]||0)+1;
 let dh=4+r.ex*2.2;if(r.in>g.inMax)dh-=(r.in-g.inMax)*6;if(r.in<g.inMin)dh-=4;g.happy=clamp(g.happy+dh,0,100);
 g.nausea=clamp(g.nausea+r.na*4.5*(1.3-g.naTol/10),0,100);g.energy=Math.max(0,g.energy-2);
 if(r.ex>5.5&&dh>9)think(g,'wow',`${o.name} היה מדהים!`);else if(dh>7)think(g,'wow',`נהניתי מאוד ב${o.name}`);}
function updGuests(dt){
 for(let n=GUESTS.length-1;n>=0;n--){const g=GUESTS[n];
  if(g.state==='gone'){GUESTS.splice(n,1);continue;}
  g.timeIn+=dt;g.hunger=Math.min(100,g.hunger+dt*.2);g.thirst=Math.min(100,g.thirst+dt*.27);g.toilet=Math.min(100,g.toilet+dt*.11);g.energy=Math.max(0,g.energy-dt*.065);g.nausea=Math.max(0,g.nausea-dt*.45);
  if(g.eat>0){g.eat-=dt;if(g.eat<=0)dropLitter(g);}
  let dh=0;if(g.hunger>78)dh-=.25;if(g.thirst>78)dh-=.3;if(g.toilet>85)dh-=.3;if(g.nausea>50)dh-=.2;if(g.energy<20)dh-=.15;
  if(g.state==='walk'&&g.k0<NN){const lt=G.litter[g.k0];if(lt>1.5){dh-=.35;if(Math.random()<dt*.15)think(g,'dirty','השבילים כאן מלוכלכים');}if(BEAUTY[g.k0]>3.5){dh+=.14;if(Math.random()<dt*.04)think(g,'nice','איזה פארק יפה!');}}
  g.happy=clamp(g.happy+dh*dt,0,100);
  switch(g.state){
   case 'enter':{const tx=tc(GI)+g.ox*.6,tz=tc(N-1),dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);if(d<.15){g.state='walk';g.k0=g.k1=PARK_K;g.t=1;
     if(S.entry>0){const val=6+[...OBJ.values()].filter(o=>o.kind!=='stall'&&o.status==='open').length*2;if(g.money<S.entry||(S.entry>val&&Math.random()<.6)){think(g,'entry','הכניסה יקרה מדי!');g.state='out';break;}g.money-=S.entry;earn(S.entry,'entry');}}
     else{const s=Math.min(d,dt*1.35);g.x+=dx/d*s;g.z+=dz/d*s;g.face=Math.atan2(dx,dz);}break;}
   case 'walk':{g.t+=dt*1.3/T*(g.energy<25?.75:1);if(g.t>=1)gArrive(g);if(g.state==='walk'||g.state==='act'||g.state==='sit')posG(g);break;}
   case 'queue':{g.queueT+=dt;const o=OBJ.get(g.rideId);if(!o){g.state='walk';g.t=1;break;}if(g.queueT>100){const i=o.queue.indexOf(g);if(i>=0)o.queue.splice(i,1);think(g,'queue',`חיכיתי יותר מדי ל${o.name}`);g.happy=Math.max(0,g.happy-10);g.state='walk';g.k0=g.k1=o.gate;g.t=1;break;}
     const q=o.queue.indexOf(g),gk=o.gate;g.qi=q;g.x=tc(gk%N)+((q%3)-1)*.95;g.z=tc((gk/N)|0)+(((q/3)|0)%3-1)*.95;break;}
   case 'act':case 'sit':{g.actT-=dt;if(g.state==='sit'){g.energy=Math.min(100,g.energy+dt*6);g.nausea=Math.max(0,g.nausea-dt*1.5);}if(g.actT<=0){g.state='walk';g.t=1;}break;}
   case 'out':{const tx=tc(GI)+g.ox*.6,tz=HALF+11,dx=tx-g.x,dz=tz-g.z,d=Math.hypot(dx,dz);if(d<.3)g.state='gone';else{const s=Math.min(d,dt*1.35);g.x+=dx/d*s;g.z+=dz/d*s;g.face=Math.atan2(dx,dz);}break;}
  }}}
function posG(e){const a=e.k0,b=e.k1,ta=a%NN,tb=b%NN,ax=tc(ta%N)+e.ox,az=tc((ta/N)|0)+e.oz,bx=tc(tb%N)+e.ox,bz=tc((tb/N)|0)+e.oz;e.x=ax+(bx-ax)*e.t;e.z=az+(bz-az)*e.t;
 const ya=nodeY(a),yb=nodeY(b);if(ta===tb){e.y=ya+(yb-ya)*e.t;return;}
 let d=0;while(d<4&&ta+DIRV[d][0]+DIRV[d][1]*N!==tb)d++;const ca=pcode(a),cb=pcode(b);let ye=(ya+yb)/2;
 if(d<4){const ha=ca>=2?exitH(ca,nLv(a),d):-99,hb=cb>=2?exitH(cb,nLv(b),(d+2)%4):-99;if(ha>-90)ye=ha*LV;else if(hb>-90)ye=hb*LV;}
 e.y=e.t<.5?ya+(ye-ya)*e.t*2:ye+(yb-ye)*(e.t-.5)*2;e.face=Math.atan2(bx-ax,bz-az);}

/* ================= rides update ================= */
function breakRide(o){o.status='broken';o.phase='load';toast(`⚠️ ${o.name} התקלקל!`,'bad',o);sfx('bad');
 for(const g of o.queue){g.state='walk';g.k0=g.k1=o.gate;g.t=1;think(g,'broken',`${o.name} מקולקל`);}o.queue=[];
 if(!STAFF.some(s=>s.role==='mech'))toast('🔧 אין מכונאים בפארק — שכרו מכונאי בלשונית "צוות"','bad');}
function closeRide(o){if(o.status==='broken')return;o.status='closed';for(const g of o.queue){g.state='walk';g.k0=g.k1=o.gate;g.t=1;think(g,'closed',`${o.name} סגור`);}o.queue=[];}
function updRide(o,dt){
 if(o.status==='open'&&o.phase==='load'){o.waitT+=dt;while(o.riders.length<o.def.cap&&o.queue.length){const g=o.queue.shift();g.state='ride';o.riders.push(g);if(o.def.view)placeViewer(o,g,o.riders.length-1);}if(o.riders.length&&(o.riders.length>=o.def.cap||o.waitT>6)){o.phase='run';o.runT=0;}}
 if(o.phase==='run'){o.runT+=dt;if(o.runT>=o.def.dur){o.phase='load';o.waitT=0;for(const g of o.riders)unloadRider(g,o);o.ridersTotal+=o.riders.length;o.riders=[];if(o.status==='open'&&Math.random()<(1-o.rel)*.3)breakRide(o);}}
 showRiders(o);if(o.grp.userData.anim)o.grp.userData.anim(dt,o.phase==='run',o);}
function updCoaster(o,dt){if(!o.complete||!o.tr||!o.cars.length)return;
 if(o.phase==='load'){o.trainS=S_LOAD;o.v=0;o.trav=0;
  if(o.status==='open'){o.waitT+=dt;while(o.riders.length<CAR_N*4&&o.queue.length){const g=o.queue.shift();g.state='ride';o.riders.push(g);}setSeats(o);
   if(o.riders.length&&(o.riders.length>=CAR_N*4||o.waitT>8)){if(Math.random()<(1-o.rel)*.18){breakRide(o);}else{o.phase='run';o.trav=0;}}}
  else if(o.status==='test'){o.waitT+=dt;if(o.waitT>1.5){o.phase='run';o.trav=0;}}}
 else if(o.phase==='run'){let rem=dt;while(rem>1e-6){const h=Math.min(rem,1/90);rem-=h;trainStep(o,o.tr,h);if(o.trav>=o.tr.L){o.trav=0;o.trainS=S_LOAD;o.v=0;o.phase='unload';o.waitT=0;break;}}}
 else if(o.phase==='unload'){o.waitT+=dt;if(o.waitT>1.4){for(const g of o.riders)unloadRider(g,o);o.ridersTotal+=o.riders.length;o.riders=[];setSeats(o);o.phase='load';o.waitT=0;if(o.status==='test')o.status='closed';}}
 placeTrain(o);}

/* ================= staff ================= */
const WAGE={clean:150,mech:220};
function hire(role,free){const s={id:NID++,role,name:pick(NAMES),k0:PARK_K,k1:PARK_K,prev:-1,t:1,x:tc(GI),z:tc(N-1),ox:rnd(-.6,.6),oz:rnd(-.6,.6),state:'walk',target:-1,work:0,face:0,done:0,ph:Math.random()*6,fix:null};s.app={skin:pick(PSKIN),hair:role==='clean'?0x2f9e44:0xff8a1f,pants:0x2a2a35,long:false,skirt:false};s.sc=1;STAFF.push(s);if(!free)toast(`${role==='clean'?'🧹 מנקה':'🔧 מכונאי'} חדש התחיל לעבוד: ${s.name}`,'good');return s;}
function findLitter(k){const df=getDF(k);let best=-1,bd=40;for(let q=0;q<N*N;q++){if((G.litter[q]>.3||G.bin[q]>6)&&df[q]>=0&&df[q]<bd&&!STAFF.some(s=>s.role==='clean'&&s.target===q&&s.k0!==k)){bd=df[q];best=q;}}return best;}
function staffArrive(s){s.prev=s.k0;s.k0=s.k1;s.t=0;const k=s.k0;
 if(s.role==='clean'){if(walk(k)&&(G.litter[k]>.3||G.bin[k]>6)){s.state='work';s.work=2.2;return;}if(s.target<0||(G.litter[s.target]<=.3&&G.bin[s.target]<=6))s.target=findLitter(k);}
 else{let o=s.fix?OBJ.get(s.fix):null;if(o&&o.status!=='broken'){s.fix=null;o=null;s.target=-1;}
  if(o&&k===o.gate){s.state='work';s.work=5;return;}
  if(!o){let bd=1e9;for(const r of OBJ.values()){if(r.status!=='broken'||(r.mech&&STAFF.some(x=>x.id===r.mech&&x.fix===r.id)))continue;const d=getDF(r.gate)[k];if(d>=0&&d<bd){bd=d;o=r;}}if(o){s.fix=o.id;o.mech=s.id;s.target=o.gate;}else s.target=-1;}}
 let nk=nextTile(s,s.target);if(nk===-2){s.target=-1;s.fix=null;nk=nextTile(s,-1);}if(nk===-1){if(!walkN(k)&&!(k<NN&&G.type[k]===TY.GATE))rescue(s);s.k1=s.k0;return;}s.k1=nk;}
function updStaff(dt){for(const s of STAFF){if(s.state==='work'){s.work-=dt;if(s.work<=0){const k=s.k0;if(s.role==='clean'){G.litter[k]=0;G.bin[k]=0;S.dirtyLitter=true;}else{const o=OBJ.get(s.fix);if(o&&o.status==='broken'){o.status='open';o.rel=Math.min(.99,o.rel+.05);o.mech=null;toast(`🔧 ${o.name} תוקן ופתוח שוב`,'good',o);}s.fix=null;s.target=-1;}s.done++;s.state='walk';s.t=1;}continue;}
 s.t+=dt*1.5/T;if(s.t>=1)staffArrive(s);if(s.state==='walk')posG(s);}}

/* ================= park-level simulation ================= */
let spawnAcc=0,ratingT=0;
function parkCounts(){let fr=0,co=0,st=0,br=0;for(const o of OBJ.values()){if(o.kind==='stall'){st++;continue;}if(o.status==='broken')br++;if(o.status!=='open'&&o.status!=='broken')continue;if(o.kind==='ride')fr++;else co++;}return {fr,co,st,br};}
function guestCap(){const c=parkCounts();return Math.min(650,25+c.fr*32+c.co*85+c.st*6+Math.floor(S.beautyTotal*.15));}
function calcRating(){const n=GUESTS.length;let h=0;for(const g of GUESTS)h+=g.happy;const avg=n?h/n:65;let lit=0;for(let k=0;k<N*N;k++)lit+=G.litter[k];const c=parkCounts();
 const r=170+avg*4.2+Math.min(c.fr*14+c.co*34,210)+Math.min(S.beautyTotal*.25,80)-Math.min(lit*2.5,220)-c.br*45;S.rating+=(clamp(r,0,999)-S.rating)*.25;}
function simPark(dt){checkUnlocks();S.time+=dt;S.monthT+=dt;if(S.monthT>=MONTH){S.monthT-=MONTH;monthEnd();}
 if(S.parkOpen&&nearPath(PARK_K)&&GUESTS.length<guestCap()){spawnAcc+=dt*(.12+S.rating/999*1.15)*clamp(1-Math.max(0,S.entry-8)/30,.15,1);while(spawnAcc>=1){spawnAcc--;spawnGuest();}}
 for(const o of OBJ.values()){if(o.kind==='ride')updRide(o,dt);else if(o.kind==='coaster')updCoaster(o,dt);}
 updGuests(dt);updStaff(dt);
 ratingT+=dt;if(ratingT>2){ratingT=0;calcRating();checkGoal();}}
function monthEnd(){const wages=STAFF.reduce((a,s)=>a+WAGE[s.role],0);let up=0;
 for(const o of OBJ.values()){if(o.kind==='ride')up+=o.def.up;else if(o.kind==='coaster')up+=40+o.pieces.length*3;else up+=20;if(o.kind!=='stall'){o.age++;o.rel=Math.max(.62,o.rel-.012);}o.lastIncome=o.mIncome;o.mIncome=0;}
 spend(wages,'wages');spend(up,'upkeep');
 const f=S.fin,inc=f.rides+f.food+f.entry,exp=f.wages+f.upkeep+f.build+f.stock;S.last=f;S.fin=mkFin();
 S.month++;if(S.month>=12){S.month=0;S.year++;}for(const k in TH)TH[k]=Math.floor(TH[k]*.5);
 toast(`📅 ${MONTHS[S.month]} — חודש קודם: הכנסות ${fmt(inc)} ₪, הוצאות ${fmt(exp)} ₪`,inc-exp>=0?'good':'bad');
 if(!S.sandbox&&!S.won&&!S.lost&&S.year===2&&S.month===6){S.lost=true;showModal('⏰ הזמן נגמר','לא הגעתם ליעד עד סוף אלול בשנה 2. אפשר להמשיך לבנות ולשפר את הפארק כמה שרוצים!',[['להמשיך',null]]);}
 saveGame(true);}
function checkGoal(){if(S.sandbox||S.won||S.lost)return;if(S.mode==='play'&&GUESTS.length>=400&&S.rating>=650){S.won=true;sfx('done');showModal('🏆 הצלחתם!','400 מבקרים בפארק ודירוג מעל 650. אתם מלכי הלונה פארק! אפשר להמשיך לבנות כמה שרוצים.',[['איזה כיף!',null]]);}}

/* ================= save / load ================= */
const SAVE_KEY='luna-park-save-v1';
function serialize(){const objs=[];for(const o of OBJ.values()){
 if(o.kind==='ride')objs.push({k:'ride',type:o.type,i0:o.i0,j0:o.j0,rot:o.rot,ex:o.exit,price:o.price,status:o.status==='broken'?'open':o.status,income:o.income,rt:o.ridersTotal,rel:o.rel,name:o.name});
 else if(o.kind==='stall')objs.push({k:'stall',type:o.type,i:o.i,j:o.j,rot:o.rot,price:o.price,sold:o.sold,income:o.income});
 else{const f=DIRV[o.start.d];objs.push({k:'coaster',name:o.name,col:o.col,ex:o.exit,i:toTile(o.start.x+f[0]*T/2),j:toTile(o.start.z+f[1]*T/2),d:o.start.d,pcs:o.pieces.slice(3).map(p=>[p.t,p.p1,p.side||0,p.chain?1:0,p.brake?1:0]),price:o.price,status:o.status==='broken'||o.status==='test'?'open':o.status,income:o.income,rt:o.ridersTotal,rel:o.rel});}}
 const paths=[],adds=[],scen=[],water=[],wet=[],els=[],hills=[],pv=[];for(let k=0;k<N*N;k++){if(G.h[k])hills.push([k,G.h[k]]);if(G.type[k]===TY.WATER)water.push(k);if(G.type[k]===TY.PATH){paths.push(k);if(G.wet[k])wet.push(k);else if(G.pv[k])pv.push([k,G.pv[k]]);}if(G.add[k])adds.push([k,G.add[k]]);if(G.scen[k]&&G.type[k]===TY.SCEN)scen.push([k,G.scen[k],G.rot[k]]);}
 for(let n=0;n<PE.length;n++)if(PE[n])els.push([n,PE[n]]);
 return {v:3,n:N,water,wet,els,hills,pv,S:{money:S.money,sandbox:S.sandbox,time:S.time,month:S.month,year:S.year,monthT:S.monthT,rating:S.rating,entry:S.entry,parkOpen:S.parkOpen,name:S.name,won:S.won,lost:S.lost,guestsTotal:S.guestsTotal,fin:S.fin,last:S.last,earned:S.earned,tier:S.tier},land:landStr(),paths,adds,scen,objs,staff:STAFF.map(s=>s.role),guests:GUESTS.length,cam:{x:CAM.x,z:CAM.z,yaw:CAM.yawT,dist:CAM.distT}};}
function lsGet(){try{return localStorage.getItem(SAVE_KEY);}catch(e){return null;}}
function lsSet(v){try{localStorage.setItem(SAVE_KEY,v);return true;}catch(e){return false;}}
function saveGame(quiet){if(S.mode!=='play')return;const ok=lsSet(JSON.stringify(serialize()));if(!quiet)toast(ok?'💾 הפארק נשמר':'לא הצלחתי לשמור בדפדפן הזה',ok?'good':'bad');}
function resetWorld(){for(const o of OBJ.values())destroyObj(o);OBJ.clear();GUESTS.length=0;STAFF.length=0;G.type.fill(0);G.pv.fill(0);G.own.fill(-1);G.add.fill(0);G.scen.fill(0);G.rot.fill(0);G.litter.fill(0);G.bin.fill(0);G.wet.fill(0);G.h.fill(0);PE.fill(0);for(const a of TRK)a.length=0;
 for(const f of FOUNT.values())scene.remove(f);FOUNT.clear();invalidateDF();G.type[PARK_K]=TY.PARK;G.land.fill(1);S.earned=0;S.tier=0;S.fresh=[];S.dirtyPaths=S.dirtyScen=S.dirtyLitter=S.dirtyHills=S.dirtyLand=true;for(const k in TH)delete TH[k];spawnAcc=0;}
// a park saved on the old 40×40 grid moves, tile for tile, into the original park by the gate
function remapSave(d){if((d.n||OLD_N)===N)return d;const K=oldK,nd=n=>((n/(OLD_N*OLD_N))|0)*NN+K(n%(OLD_N*OLD_N));
 const r={...d,n:N,hills:(d.hills||[]).map(([k,h])=>[K(k),h]),water:(d.water||[]).map(K),decks:(d.decks||[]).map(([k,...a])=>[K(k),...a]),paths:(d.paths||[]).map(K),wet:(d.wet||[]).map(K),
  els:(d.els||[]).map(([n,c])=>[nd(n),c]),adds:(d.adds||[]).map(([k,a])=>[K(k),a]),scen:(d.scen||[]).map(([k,...a])=>[K(k),...a]),
  objs:(d.objs||[]).map(q=>q.k==='ride'?{...q,i0:q.i0+OI,j0:q.j0+OJ}:{...q,i:q.i+OI,j:q.j+OJ})};
 if(d.cam)r.cam={...d.cam,x:d.cam.x+OI*T-(HALF-OLD_N*T/2),z:d.cam.z+OJ*T-(HALF-OLD_N*T/2)};return r;}
function loadGame(d){d=remapSave(d);resetWorld();Object.assign(S,d.S);S.fin=d.S.fin||mkFin();landLoad(d.land);
 if(d.S.earned===undefined){S.earned=UNLOCK[UNLOCK.length-1];S.tier=UNLOCK.length-1;} // parks saved before unlocks: everything stays open
 S.fresh=[];
 for(const [k,h] of d.hills||[])G.h[k]=h;
 for(const k of d.water||[])G.type[k]=TY.WATER;
 for(const [k,dk,bh,wt] of d.decks||[]){if(dk===1&&bh>3)continue;G.type[k]=TY.PATH;if(dk===1&&wt)G.wet[k]=1;} // saves from before levels existed
 for(const k of d.paths)G.type[k]=TY.PATH;for(const k of d.wet||[])G.wet[k]=1;for(const [k,v] of d.pv||[])G.pv[k]=v<PAVES.length?v:0;
 for(const [n,c] of d.els||[]){PE[n]=c;if(touchesGround(nLv(n),c))G.type[n%NN]=TY.DECK;}for(const [k,a] of d.adds)G.add[k]=a;for(const [k,s,r] of d.scen){if(G.type[k]===TY.GRASS){G.type[k]=TY.SCEN;G.scen[k]=s;G.rot[k]=r;}}
 for(const q of d.objs){let o=null;
  if(q.k==='ride'){o=placeRide(q.type,q.i0,q.j0,q.rot,true,q.ex??-1);if(o){o.name=q.name||o.name;}}
  else if(q.k==='stall')o=placeStall(q.type,q.i,q.j,q.rot,true);
  else{o=newCoaster(q.i,q.j,q.d,q.name,q.col);o.exPref=q.ex??-1;for(const [t,p1,side,ch,br] of q.pcs){const pc={t,p1,side:side||undefined,chain:!!ch,brake:!!br},gen=pieceGen(o.end,pc);o.pieces.push({...pc,gen,st:o.end});occupy(o,gen,o.pieces.length-1);o.end=gen.end;}
   if(sameState(o.end,o.start))finishCircuit(o);else rebuildCoaster(o);}
  if(!o)continue;o.price=q.price??o.price;o.income=q.income||0;if(q.rt!==undefined)o.ridersTotal=q.rt;if(q.rel)o.rel=q.rel;if(q.sold)o.sold=q.sold;if(q.status&&o.kind!=='stall'&&(o.kind==='ride'||o.complete))o.status=q.status;}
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
