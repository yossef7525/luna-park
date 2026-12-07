/* ================= land you can buy, and rides that unlock as the park earns ================= */
// The world is N×N tiles. The park itself is the original 40×40 tiles by the main gate; around it, to the
// left, the right and behind, lies meadow you can buy plot by plot (8×8 tiles, 32×32 m), next to land you
// already own. Free build and the ready-made parks own everything.
const PLOT=8,NPL=N/PLOT,NPLOTS=NPL*NPL;
const OLD_N=40,OI=GI-OLD_N/2,OJ=N-OLD_N;                 // the original park: tiles OI..OI+39 across, OJ..N-1 deep
const inOrig=(i,j)=>i>=OI&&i<OI+OLD_N&&j>=OJ&&j<N;
const oldK=k=>ti(k%OLD_N+OI,((k/OLD_N)|0)+OJ);          // a tile of a park saved on the old 40×40 grid
G.land=new Uint8Array(NN).fill(1);S.dirtyLand=true;
let LAND_BUILD=false;                                    // a ready-made park being built: its mountains may spill over the edge
const plotOf=k=>((((k/N)|0)/PLOT)|0)*NPL+(((k%N)/PLOT)|0);
const plotI0=p=>(p%NPL)*PLOT,plotJ0=p=>((p/NPL)|0)*PLOT;
const START_PLOTS=[];for(let p=0;p<NPLOTS;p++)if(inOrig(plotI0(p),plotJ0(p))&&inOrig(plotI0(p)+PLOT-1,plotJ0(p)+PLOT-1))START_PLOTS.push(p);
const plotOwned=p=>G.land[ti(plotI0(p),plotJ0(p))]===1;
const ownedPlots=()=>{let n=0;for(let p=0;p<NPLOTS;p++)if(plotOwned(p))n++;return n;};
const LAND_ERR=_t('🏞️ השטח הזה עוד לא שלכם — קנו אותו בלשונית "קרקע" ← "קניית שטח"','🏞️ You don\'t own this land yet — buy it in the "Land" tab → "Buy Land"');
function setPlot(p,v){const i0=plotI0(p),j0=plotJ0(p);for(let j=j0;j<j0+PLOT;j++)for(let i=i0;i<i0+PLOT;i++)G.land[ti(i,j)]=v;S.dirtyLand=true;}
function landStart(){G.land.fill(0);for(const p of START_PLOTS)setPlot(p,1);S.dirtyLand=true;}
function landAll(){G.land.fill(1);S.dirtyLand=true;}
const landFull=()=>ownedPlots()===NPLOTS;
const plotsBought=()=>Math.max(0,ownedPlots()-START_PLOTS.length);
const plotPrice=()=>3000+500*plotsBought();
function plotBuyable(p){if(plotOwned(p))return false;const px=p%NPL,py=(p/NPL)|0;
 return [[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>{const x=px+a,y=py+b;return x>=0&&y>=0&&x<NPL&&y<NPL&&plotOwned(y*NPL+x);});}
function buyPlot(p){if(plotOwned(p))return _t('החלקה הזאת כבר שלכם','You already own this plot');if(!plotBuyable(p))return _t('אפשר לקנות רק חלקה שצמודה לשטח שלכם','You can only buy a plot next to your land');
 const c=plotPrice();if(!canAfford(c))return _t('אין מספיק כסף בקופה','Not enough cash');spend(c,'build');setPlot(p,1);return '';}
function landFree(i0,j0,w,h){for(let j=j0;j<j0+h;j++)for(let i=i0;i<i0+w;i++)if(inB(i,j)&&!G.land[ti(i,j)])return false;return true;}
// saved as a string of 0/1, one per plot (an old or missing one: the original park is yours)
const landStr=()=>{let s='';for(let p=0;p<NPLOTS;p++)s+=plotOwned(p)?'1':'0';return s;};
function landLoad(s){if(typeof s!=='string'||s.length!==NPLOTS){if(S.sandbox)landAll();else landStart();return;}G.land.fill(0);for(let p=0;p<NPLOTS;p++)if(s[p]==='1')setPlot(p,1);S.dirtyLand=true;}

/* ---------- drawing: dim wild meadow, the fence around your land, "for sale" signs ---------- */
const LANDG=new THREE.Group();scene.add(LANDG);
const LAND_DIM=new THREE.MeshBasicMaterial({color:0x34421c,transparent:true,opacity:.34,depthWrite:false});
const LAND_EDGE=new THREE.MeshBasicMaterial({color:0xfff3dc,transparent:true,opacity:.55,depthWrite:false});
const fenceY=(x,z)=>Math.max(0,surfAt(x,z));
// the fence only needs redrawing after a hill edit when the ground along it changed
let fenceSig=-1;
function edgeSig(){let s=0;for(let k=0;k<NN;k++){if(!G.land[k]||!G.h[k])continue;const i=k%N,j=(k/N)|0;for(const [a,b] of [[i,j-1],[i,j+1],[i-1,j],[i+1,j]])if(!inB(a,b)||!G.land[ti(a,b)]){s+=G.h[k]*(k+1);break;}}return s;}
function hillsChangedLand(){if(edgeSig()!==fenceSig)S.dirtyLand=true;}
function rebuildLand(){
 for(const c of [...LANDG.children]){LANDG.remove(c);if(c.geometry)c.geometry.dispose();}fenceSig=edgeSig();
 // 1. the meadow you don't own yet, a little darker, with a dashed line around each plot for sale
 const P=[],I=[],E=[],EI=[];let v=0,ev=0;
 const quad=(A,AI,x0,z0,x1,z1,y,n)=>{A.push(x0,y,z0,x0,y,z1,x1,y,z1,x1,y,z0);AI.push(n,n+1,n+2,n,n+2,n+3);};
 for(let p=0;p<NPLOTS;p++){if(plotOwned(p))continue;const x0=-HALF+plotI0(p)*T,z0=-HALF+plotJ0(p)*T,x1=x0+PLOT*T,z1=z0+PLOT*T;quad(P,I,x0,z0,x1,z1,.04,v);v+=4;
  if(!S.sandbox&&plotBuyable(p))for(let s=0;s<PLOT*T;s+=2){const a=s+.25,b=s+1.25;
   for(const [qx0,qz0,qx1,qz1] of [[x0+a,z0+.3,x0+b,z0+.55],[x0+a,z1-.55,x0+b,z1-.3],[x0+.3,z0+a,x0+.55,z0+b],[x1-.55,z0+a,x1-.3,z0+b]]){quad(E,EI,qx0,qz0,qx1,qz1,.05,ev);ev+=4;}}}
 const mk=(A,AI,mat,ro)=>{if(!A.length)return;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(A,3));g.setIndex(AI);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.renderOrder=ro;LANDG.add(m);};
 mk(P,I,LAND_DIM,1);mk(E,EI,LAND_EDGE,2);
 // 2. the white fence along the edge of your land (with the opening at the main gate)
 const L=[],gx=tc(GI),posts=new Set();
 const post=(x,z)=>{const key=Math.round(x*10)+','+Math.round(z*10);if(posts.has(key))return;posts.add(key);if(Math.abs(z-HALF)<.01&&Math.abs(x-gx)<2.6)return;const y=fenceY(x,z);L.push([cyl(.09,.11,1.25,6),0xfaf6ee,Mx(x,y+.62,z)],[sph(.12,6,4),0xfaf6ee,Mx(x,y+1.26,z)]);};
 const run=(xa,za,xb,zb)=>{const len=Math.hypot(xb-xa,zb-za),n=Math.round(len/2);for(let s=0;s<n;s++){const x0=xa+(xb-xa)*s/n,z0=za+(zb-za)*s/n,x1=xa+(xb-xa)*(s+1)/n,z1=za+(zb-za)*(s+1)/n,cx=(x0+x1)/2,cz=(z0+z1)/2;post(x0,z0);post(x1,z1);
  if(Math.abs(cz-HALF)<.01&&Math.abs(cx-gx)<2.6)continue;const y=(fenceY(x0,z0)+fenceY(x1,z1))/2,along=Math.abs(xb-xa)>Math.abs(zb-za);
  for(const h of [.45,1.0])L.push([box(along?2:.08,.1,along?.08:2),0xfaf6ee,Mx(cx,y+h,cz)]);}};
 for(let k=0;k<NN;k++){if(!G.land[k])continue;const i=k%N,j=(k/N)|0,x0=-HALF+i*T,z0=-HALF+j*T,x1=x0+T,z1=z0+T,out=(a,b)=>!inB(a,b)||!G.land[ti(a,b)];
  if(out(i,j-1))run(x0,z0,x1,z0);if(out(i,j+1))run(x0,z1,x1,z1);if(out(i-1,j))run(x0,z0,x0,z1);if(out(i+1,j))run(x1,z0,x1,z1);}
 if(L.length)part(L,LANDG).castShadow=false;
 // 3. a "for sale" sign in the middle of every plot you can buy right now
 if(!S.sandbox&&!landFull()){const price=plotPrice(),sm=new THREE.MeshStandardMaterial({map:signTex(_t('למכירה · '+fmt(price)+' ₪','For sale · '+money(price)),'#25a866','#ffffff'),roughness:.6}),SL=[];
  for(let p=0;p<NPLOTS;p++){if(!plotBuyable(p))continue;const x=-HALF+(plotI0(p)+PLOT/2)*T,z=-HALF+(plotJ0(p)+PLOT/2)*T;
   for(const s of [-1,1])SL.push([cyl(.08,.1,2.6,6),0x8a5a33,Mx(x+s*1.45,1.3,z)]);SL.push([box(3.4,1.05,.12),0xfff3dc,Mx(x,2.25,z)],[new THREE.ConeGeometry(.16,.3,6),0xe8433f,Mx(x-1.45,2.75,z)],[new THREE.ConeGeometry(.16,.3,6),0xe8433f,Mx(x+1.45,2.75,z)]);
   for(const r of [0,Math.PI]){const m=new THREE.Mesh(new THREE.PlaneGeometry(3.2,.85),sm);m.position.set(x,2.25,z+(r?-.07:.07));m.rotation.y=r;LANDG.add(m);}}
  if(SL.length)part(SL,LANDG);}
}

/* ---------- rides that open as the park earns money ---------- */
// Every item has a tier from its price; a tier opens when the park's total income (rides, food, tickets)
// reaches its threshold. Free build and the ready-made parks have everything open.
const UNLOCK=[0,3000,9000,20000,38000,65000];
const UNLOCK_COST=[1700,2700,3900,5300,6200];
const DESIGN_TIER={dragonfly:1,wave:3,tornado:4};
const costTier=c=>{let t=0;while(t<UNLOCK_COST.length&&c>UNLOCK_COST[t])t++;return t;};
function itemTier(id){const [kind,key]=id.split(':');
 if(kind==='ride'&&RIDES[key])return costTier(RIDES[key].cost);
 if(kind==='design'&&DESIGNS[key])return DESIGN_TIER[key]??2;
 if(kind==='station')return 1;return 0;}
const curTier=()=>{if(S.sandbox)return UNLOCK.length;let t=0;while(t+1<UNLOCK.length&&(S.earned||0)>=UNLOCK[t+1])t++;return t;};
const isLocked=id=>!S.sandbox&&itemTier(id)>curTier();
function lockMsg(id){const t=itemTier(id),need=UNLOCK[t]-(S.earned||0);return _t(`🔒 ייפתח כשהפארק ירוויח בסך הכול ${fmt(UNLOCK[t])} ₪ — עוד ${fmt(Math.max(0,need))} ₪`,`🔒 Unlocks when the park has earned ${money(UNLOCK[t])} in total — ${money(Math.max(0,need))} to go`);}
function itemsOfTier(from,to){const out=[];
 for(const [k,r] of Object.entries(RIDES)){const t=costTier(r.cost);if(t>from&&t<=to)out.push(['ride:'+k,r.n]);}
 if(1>from&&1<=to)out.push(['station',_t('תכנון רכבת הרים משלכם','Design your own roller coaster')]);
 for(const [k,d] of Object.entries(DESIGNS)){const t=DESIGN_TIER[k]??2;if(t>from&&t<=to)out.push(['design:'+k,_t('רכבת ההרים '+d.n,d.n+' coaster')]);}
 return out;}
function checkUnlocks(){if(S.sandbox||S.mode!=='play')return;const t=curTier(),from=S.tier||0;if(t<=from)return;S.tier=t;
 const list=itemsOfTier(from,t);S.fresh=list.map(a=>a[0]);sfx('done');
 showModal(_t('🎉 מתקנים חדשים נפתחו!','🎉 New rides unlocked!'),_t(`הפארק כבר הרוויח ${fmt(S.earned)} ₪, ועכשיו אפשר לבנות ${list.length} מתקנים חדשים: ${list.map(a=>a[1]).join(' · ')}.`,`The park has earned ${money(S.earned)} so far, and now you can build ${list.length} new rides: ${list.map(a=>a[1]).join(' · ')}.`),[[_t('לבנות!','Build!'),()=>setCat('rides')],[_t('אחר כך','Later'),null,'']]);
 if(!$('pal').hidden&&['rides','water','zoo','coaster'].includes(TOOL.cat))openPal(TOOL.cat);updUnlockHud();}
function updUnlockHud(){const el=$('unlBox');if(!el)return;const t=curTier(),done=S.sandbox||t>=UNLOCK.length-1;el.hidden=done;if(done)return;
 const a=UNLOCK[t],b=UNLOCK[t+1],e=S.earned||0;$('unlVal').textContent=money(Math.max(0,b-e));$('unlBar').style.width=clamp((e-a)/(b-a)*100,0,100)+'%';
 el.title=_t(`עוד ${fmt(Math.max(0,b-e))} ₪ הכנסות ויפתחו ${itemsOfTier(t,t+1).length} מתקנים חדשים (שלב ${t+1} מתוך ${UNLOCK.length-1})`,`${money(Math.max(0,b-e))} more income unlocks ${itemsOfTier(t,t+1).length} new rides (stage ${t+1} of ${UNLOCK.length-1})`);}
// the strip at the top of the rides palettes: how far the next batch of rides is
function unlockStrip(cat){if(S.sandbox||!['rides','water','zoo','coaster'].includes(cat))return null;const t=curTier();if(t>=UNLOCK.length-1)return null;
 const a=UNLOCK[t],b=UNLOCK[t+1],e=S.earned||0,d=document.createElement('div');d.className='unl';
 d.innerHTML='<span class="ti"></span><span class="tx"></span><span class="bar"><i></i></span>';d.firstChild.innerHTML=ICON.lock;
 d.querySelector('.tx').textContent=_t(`עוד ${fmt(Math.max(0,b-e))} ₪ הכנסות ויפתחו ${itemsOfTier(t,t+1).length} מתקנים חדשים`,`${money(Math.max(0,b-e))} more income unlocks ${itemsOfTier(t,t+1).length} new rides`);d.querySelector('i').style.width=clamp((e-a)/(b-a)*100,0,100)+'%';return d;}
