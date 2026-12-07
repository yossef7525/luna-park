
/* ================= ready-made parks ================= */
// Each park is a recipe: rivers and lakes first, then mountains (which leave the water as gorges and
// get waterfalls where they meet it), then paths, which become tunnels where they cross a mountain.
// Roller coasters are fitted next, each with a mountain raised over part of its track so the train
// dives through tunnels, then rides, stalls, gardens and forests. Every park opens in free-build mode
// (unlimited money) with staff hired and guests already walking around.
// Recipes use the coordinates of the original 40×40 park; the builder moves them to where that park lies in the
// world (OI,OJ), and works only inside it, so every park comes out as it was designed.
function mkBuilder(seed){const r=seeded(seed),B={r,log:[],keepK:new Set([PARK_K]),cap:null,K:[]};
 const inO=(i,j)=>i>=0&&j>=0&&i<OLD_N&&j<OLD_N;for(let j=OJ;j<N;j++)for(let i=OI;i<OI+OLD_N;i++)B.K.push(ti(i,j));
 for(let j=N-9;j<N;j++)B.keepK.add(ti(GI,j));
 const shuffleBy=a=>{a.sort((x,y)=>x[0]-y[0]);return a;};
 // tiles to keep flat (the entrance, coaster stations): mountains slope down around them
 B.keep=ks=>{for(const k of ks)B.keepK.add(k);B.cap=null;};
 B.capF=()=>{if(B.cap)return B.cap;const d=new Int16Array(NN).fill(999),q=[];for(const k of B.keepK){d[k]=0;q.push(k);}
  for(let h=0;h<q.length;h++){const k=q[h],i=k%N,j=(k/N)|0;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const a=i+di,b=j+dj;if(!inB(a,b))continue;const n=ti(a,b);if(d[n]>d[k]+1){d[n]=d[k]+1;q.push(n);}}}
  B.cap=new Float32Array(NN);for(let k=0;k<NN;k++)B.cap[k]=Math.max(0,d[k]-1)*4.5;return B.cap;};
 B.hill=(ci,cj,rad,peak)=>{const c=B.capF();return stampHill(ci+OI,cj+OJ,rad,peak,true,k=>c[k],ci*7+cj*13);};
 B.p=(i,j)=>{i+=OI;j+=OJ;if(inB(i,j)&&G.type[ti(i,j)]!==TY.PATH)setPath(ti(i,j),true);};
 // an orthogonal segment: along i first, then along j
 B.line=(i0,j0,i1,j1)=>{let i=i0,j=j0;B.p(i,j);while(i!==i1){i+=Math.sign(i1-i0);B.p(i,j);}while(j!==j1){j+=Math.sign(j1-j0);B.p(i,j);}};
 B.poly=pts=>{for(let n=1;n<pts.length;n++)B.line(...pts[n-1],...pts[n]);};
 B.ring=(i0,j0,i1,j1)=>B.poly([[i0,j0],[i1,j0],[i1,j1],[i0,j1],[i0,j0]]);
 B.plaza=(i0,j0,i1,j1)=>{for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)B.p(i,j);};
 const ellipse=(i0,j0,i1,j1,f)=>{const ci=(i0+i1)/2,cj=(j0+j1)/2,ri=(i1-i0)/2+.5,rj=(j1-j0)/2+.5;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(!inO(i,j))continue;const d=((i-ci)/ri)**2+((j-cj)/rj)**2;if(d<=1+(hash(i*13+j*7+seed)-.5)*.3)f(ti(i+OI,j+OJ));}};
 B.pond=(i0,j0,i1,j1)=>ellipse(i0,j0,i1,j1,k=>setWater(k,true));
 B.island=(i0,j0,i1,j1)=>ellipse(i0,j0,i1,j1,k=>{if(G.type[k]===TY.WATER)G.type[k]=TY.GRASS;});
 // a river w tiles wide along an orthogonal polyline
 B.river=(pts,w=2)=>{for(let n=1;n<pts.length;n++){const [i0,j0]=pts[n-1],[i1,j1]=pts[n];
  for(let j=Math.min(j0,j1);j<=Math.max(j0,j1)+(i0===i1?0:w-1);j++)for(let i=Math.min(i0,i1);i<=Math.max(i0,i1)+(i0===i1?w-1:0);i++)if(inO(i,j))setWater(ti(i+OI,j+OJ),true);}};
 // an arched footbridge 4 m up: from path tile (i,j) towards d, over `span` tiles, landing on a path
 B.bridge=(i,j,d,span)=>{const [dx,dz]=DIRV[d],at=s=>[i+dx*s,j+dz*s],placed=[],back=2+(d+2)%4;
  const plan=[[1,0,2+d],[2,1,2+d]];for(let s=0;s<span;s++)plan.push([3+s,2,1]);plan.push([3+span,1,back],[4+span,0,back]);
  for(const [s,lv,c] of plan){const [a,b]=at(s),e=inO(a,b)?placeEl(ti(a+OI,b+OJ),lv,c,true):'edge';if(e){for(const n of placed)removeEl(n,0);B.log.push('bridge at '+i+','+j+': '+e);B.line(i,j,...at(5+span));return false;}placed.push(nodeOf(ti(a+OI,b+OJ),lv));}
  B.p(...at(5+span));return true;};
 // a path from tile k (a ride or coaster gate) to the nearest existing walkway
 B.connect=(k,quiet)=>{if(nearPath(k))return true;const prev=new Int32Array(NN).fill(-2),q=[];for(const n of neigh(k))if(canPath(n)){prev[n]=-1;q.push(n);}
  for(let h=0;h<q.length;h++){const c=q[h];if(neigh(c).some(walk)){for(let x=c;x>=0;x=prev[x])setPath(x,true);return true;}for(const n of neigh(c))if(prev[n]===-2&&canPath(n)){prev[n]=c;q.push(n);}}
  if(!quiet)B.log.push('no path to '+k);return false;};
 // a ready-made coaster near (ci,cj), station on level ground; then a mountain over part of its track
 // a ready-made coaster near (ci,cj), station on level ground, placed where most of its track crosses dry
 // open ground away from the station; then a ridge is raised over part of the track
 B.coaster=(key,ci,cj,rad=14,frac=.5,maxH=HMAX)=>{const c=[];for(let j=cj-rad;j<=cj+rad;j++)for(let i=ci-rad;i<=ci+rad;i++)if(inO(i,j))for(let d=0;d<4;d++)c.push([Math.hypot(i-ci,j-cj)+r()*1.5,i+OI,j+OJ,d]);shuffleBy(c);
  const buryable=(D,st)=>{const cap=B.capF();let n=0;D.gens.forEach(({gen},gi)=>{if(gi<3)return;for(const [i,j] of gen.tiles){if(!inB(i,j))continue;const k=ti(i,j),t=G.type[k];
    if((t===TY.GRASS||t===TY.SCEN||t===TY.PATH&&!G.wet[k])&&cap[k]>=6&&st.every(s=>Math.max(Math.abs(s%N-i),Math.abs(((s/N)|0)-j))>=4))n++;}});return n;};
  for(const flat of [true,false]){let best=null,bs=-1e9,seen=0;
   for(const [dist,i,j,d] of c){const D=genDesign(i,j,d,DESIGNS[key].code);if(!designOK(D))continue;const st=[...D.info.tiles,D.info.gate].map(([a,b])=>ti(a,b));
    if(flat&&st.some(k=>G.h[k]>0))continue;const sc=buryable(D,st)-dist*.6;if(sc>bs){bs=sc;best=[i,j,d,st];}if(++seen>=40)break;}
   if(!best)continue;const [i,j,d,st]=best,o=buildDesign(key,i,j,d);if(!o)continue;
   // the path to the entrance comes first; the exit then takes a tile beside it that is still free
   if(!B.connect(o.gate,true)){dropExit(o);B.connect(o.gate);coasterExit(o);}if(o.exit>=0)B.connect(o.exit,true);B.keep(st);if(frac)B.tunnelRidge(o,frac,maxH);return o;}
  B.log.push('coaster '+key);return null;};
 // bury a stretch of the track (frac of it, away from the station) under a ridge that follows it,
 // with a peak on top: the train dives into the mountain and comes out again
 B.tunnelRidge=(o,frac,maxH)=>{const c=B.capF(),ps=o.pieces,n=ps.length,W=Math.max(3,Math.round((n-3)*frac)),need=p=>p.gen.hi+(p.gen.lo<3?7.5:5);let best=-1,bs=-1;
  for(let s0=3;s0+W<=n-1;s0++){let sc=0;for(let q=s0;q<s0+W;q++){const p=ps[q];if(need(p)>maxH)continue;for(const [i,j] of p.gen.tiles)if(inB(i,j)&&c[ti(i,j)]>=(p.gen.lo<3?p.gen.hi+4.5:p.gen.lo+1)&&!hillErr(ti(i,j),need(p)))sc++;}if(sc>bs){bs=sc;best=s0;}}
  if(best<0){B.log.push('no ridge for '+o.name);return;}
  const raise=(k,v)=>{v=Math.min(Math.round(v),c[k],maxH);if(v>G.h[k])setHill(k,v,true);};let cx=0,cz=0,cn=0,top=0;
  for(let q=best;q<best+W;q++){const p=ps[q],v=need(p);if(v>maxH)continue;for(const [i,j] of p.gen.tiles){if(!inB(i,j))continue;const k=ti(i,j),lowest=p.gen.lo<3?Math.ceil(p.gen.hi+3)+1.5:p.gen.lo+1;if(c[k]<lowest)continue;raise(k,v);cx+=i;cz+=j;cn++;top=Math.max(top,v);
    for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const a=i+di,b=j+dj;if(!inB(a,b)||(!di&&!dj))continue;const d=Math.max(Math.abs(di),Math.abs(dj));raise(ti(a,b),v-(d===1?.5+hash(a*7+b*3)*1.5:2.5+hash(a*7+b*3)*2));}}}
  if(cn){const ci=Math.round(cx/cn),cj=Math.round(cz/cn),c2=B.capF();stampHill(ci,cj,3,Math.min(maxH,top+4),true,k=>Math.min(c2[k],maxH));}};
 // a ride whose gate touches a path; near (ci,cj) when given, otherwise anywhere; on a stage no higher than maxSt
 B.ride=(type,ci,cj,maxSt=6)=>{if(!RIDES[type]){B.log.push('unknown ride '+type);return null;}const s=RIDES[type].s,c=[];
  for(let j0=0;j0<=OLD_N-s;j0++)for(let i0=0;i0<=OLD_N-s;i0++)for(let rot=0;rot<4;rot++)c.push([ci===undefined?r():Math.hypot(i0+s/2-ci,j0+s/2-cj)+r()*.8,i0+OI,j0+OJ,rot]);
  for(const [,i0,j0,rot] of shuffleBy(c)){if(!rideOK(type,i0,j0,rot)||rideStage(i0,j0,s)>maxSt)continue;const [gi,gj]=rideGateTile(i0,j0,s,rot);if(!inB(gi,gj)||!nearPath(ti(gi,gj)))continue;const o=placeRide(type,i0,j0,rot,true);if(o.exit>=0)B.connect(o.exit,true);return o;}
  B.log.push('ride '+type);return null;};
 B.rides=list=>{for(const t of list)B.ride(t);};
 B.stall=type=>{const c=[];for(const k of B.K){const t=G.type[k];if(t!==TY.GRASS&&t!==TY.SCEN)continue;const i=k%N,j=(k/N)|0;
   for(let rot=0;rot<4;rot++){const a=i+DIRV[rot][0],b=j+DIRV[rot][1];if(inB(a,b)&&G.type[ti(a,b)]===TY.PATH&&!G.wet[ti(a,b)])c.push([r()+G.h[k]*.2,i,j,rot]);}}
  for(const [,i,j,rot] of shuffleBy(c)){if(!tilesFree(i,j,1,1))continue;if([...OBJ.values()].some(o=>o.kind==='stall'&&Math.abs(o.i-i)+Math.abs(o.j-j)<(o.type===type?10:3)))continue;return placeStall(type,i,j,rot,true);}
  B.log.push('stall '+type);return null;};
 B.stalls=list=>{for(const t of list)B.stall(t);};
 // benches, bins and lamps along the walkways
 B.adds=(every=4,mix=[1,2,3])=>{let n=0;for(const k of B.K){if(!canAdd(k))continue;const i=k%N-OI,j=((k/N)|0)-OJ;if((i*7+j*13)%every)continue;G.add[k]=mix[n++%mix.length];}};
 // forests: denser on the mountains, none above the snow line
 B.trees=(dens,kinds,hillKind)=>{for(const k of B.K){if(G.type[k]!==TY.GRASS||G.h[k]>=15||r()>dens*(G.h[k]?1.8:1))continue;setScen(k,G.h[k]&&hillKind?hillKind:kinds[(r()*kinds.length)|0],true);}};
 // flower beds and hedges beside the walkways
 B.garden=(dens,kinds=['flowers','hedge'])=>{for(const k of B.K){if(G.type[k]!==TY.GRASS||G.h[k]||!neigh(k).some(walk)||r()>dens)continue;setScen(k,kinds[(r()*kinds.length)|0],true);}};
 // decorations beside the walkways, facing them, spread apart; the lighthouse and the garden bridge by the water
 B.decor=list=>{const placed=[];for(const key of list){if(!DECOR[key])continue;const wantWet=key==='lighthouse'||key==='fbridge';let done=false;
  for(const wet of wantWet?[true,false]:[false]){const c=[];
   for(const k of B.K){if(G.type[k]!==TY.GRASS||G.h[k]||!canScen(k,key))continue;const i=k%N,j=(k/N)|0;let pd=-1;
    for(let d=0;d<4;d++){const a=i+DIRV[d][0],b=j+DIRV[d][1];if(inB(a,b)&&walk(ti(a,b))&&!G.wet[ti(a,b)]){pd=d;break;}}if(pd<0)continue;
    let w=0;if(wet)for(let dj=-2;dj<=2;dj++)for(let di=-2;di<=2;di++){const a=i+di,b=j+dj;if(inB(a,b)&&G.type[ti(a,b)]===TY.WATER)w++;}if(wet&&!w)continue;
    const far=placed.reduce((m,p)=>Math.min(m,Math.abs(p%N-i)+Math.abs(((p/N)|0)-j)),99);if(far<4)continue;c.push([r()-w*.15-Math.min(far,14)*.04,k,pd]);}
   if(!c.length)continue;const [,k,pd]=shuffleBy(c)[0];setScen(k,key,true,pd);placed.push(k);done=true;break;}
  if(!done)B.log.push('decor '+key);}};
 B.fountains=n=>{const c=[];for(const k of B.K)if(G.type[k]===TY.GRASS&&!G.h[k]&&neigh(k).filter(walk).length>=2)c.push([r(),k]);for(const [,k] of shuffleBy(c).slice(0,n))setScen(k,'fountain',true);};
 // the entrance boulevard: fountains and flowers on both sides of the main path
 B.entrance=()=>{for(let j=N-8;j<=N-3;j+=2){for(const di of [-1,1])setScen(ti(GI+di,j),j%4?'flowers':'fountain',true);}for(const di of [-2,2])for(let j=N-8;j<=N-2;j++)setScen(ti(GI+di,j),'hedge',true);};
 B.staff=(mech,clean)=>{for(let q=0;q<mech;q++)hire('mech',true);for(let q=0;q<clean;q++)hire('clean',true);};
 B.guests=n=>{const ws=[];for(const k of B.K)if(G.type[k]===TY.PATH&&!G.wet[k])ws.push(k);
  for(let q=0;q<n&&ws.length;q++){const g=spawnGuest();g.k0=g.k1=ws[(r()*ws.length)|0];g.state='walk';g.t=1;g.timeIn=rnd(0,240);posG(g);}};
 return B;}

const FOOD=['falafel','pizza','icecream','popcorn','drinks','balloons','info','toilets','toilets','drinks','icecream','pizza','popcorn','falafel'];
const PARKS=[
 {id:'fjord',pave:'cobble',n:_t('פיורד הדרקונים','Dragon Fjord'),place:_t('נורווגיה','Norway'),ic:'mountain',seed:41,d:_t('פסגות מושלגות, אגם עם מפלים, גשר מעל הנהר ושתי רכבות הרים שצוללות לתוך ההרים','Snowy peaks, a lake with waterfalls, a bridge over the river and two roller coasters that dive into the mountains'),
  build(B){B.pond(12,10,28,17);B.river([[1,13],[12,13]],2);
   B.hill(6,4,6,23);B.hill(20,2,4,17);B.hill(33,5,6,22);B.hill(11,8,3,15);B.hill(29,9,3,14);B.hill(4,27,4,14);B.hill(36,28,4,15);
   B.line(20,31,20,19);B.line(20,19,20,8);B.poly([[4,8],[36,8],[36,32],[20,32]]);B.poly([[20,32],[4,32],[4,17]]);B.bridge(4,17,2,2);B.line(4,10,4,8);
   B.line(4,24,36,24);B.entrance();
   B.coaster('tornado',12,22,12,.5);B.coaster('wave',29,21,12,.5);
   B.ride('obstower',33,5,16);B.ride('starflyer',6,5,14);
   B.rides(['wheel','logflume','swings','ship','pendulum','topspin','enterprise','rapids','carousel','bumper','gokarts','octopus','cups','tower','rotor','scrambler','minigolf','maze','splashboat','swanboats']);
   B.stalls(FOOD);B.adds();B.decor(['lighthouse','windmill','gazebo','fbridge','farch','planters','topiary','flags','lanterns','rocks','planters']);B.trees(.32,['pine','pine','oak'],'pine');B.garden(.14);B.staff(6,10);}},
 {id:'lagoon',pave:'wood',n:_t('לגונת הקריביים','Caribbean Lagoon'),place:_t('האיים הקריביים','The Caribbean'),ic:'pond',seed:7,d:_t('לגונה ענקית, אי עם הר געש ורכבת שעוברת בתוכו, שבילי עץ על המים ומתקני מים','A huge lagoon, a volcano island with a coaster running through it, boardwalks over the water and water rides'),
  build(B){B.pond(5,5,34,25);B.island(13,10,27,20);B.river([[34,14],[39,14]],2);
   B.hill(20,14,4,18);B.hill(5,33,3,9);B.hill(35,33,3,10);
   B.poly([[20,31],[20,27],[3,27],[3,3],[37,3],[37,27],[20,27]]);B.line(3,15,13,15);B.line(27,15,37,15);B.line(20,27,20,20);B.ring(13,10,27,20);B.entrance();
   B.coaster('wave',20,15,6,.5);B.coaster('dragonfly',8,33,10,.5);B.coaster('tornado',31,33,10,.5);
   B.ride('tower',20,13,16);
   B.rides(['logflume','rapids','bumperboats','swanboats','raftslide','splashboat','splashpad','carousel','cups','wheel','ship','ufo','kidplanes','swings','octopus','helis','starflyer','scrambler','carpet']);
   B.stalls(FOOD);B.adds();B.decor(['lighthouse','gazebo','fbridge','lanterns','lanterns','flags','planters','bcluster','farch','rocks']);B.trees(.26,['palm','palm','palm','oak'],'palm');B.garden(.12,['flowers']);B.staff(6,9);}},
 {id:'alps',pave:'brick',n:_t('פסגות האלפים','Alpine Peaks'),place:_t('שווייץ','Switzerland'),ic:'pine',seed:23,d:_t('רכס מושלג שחוצה את הפארק, מנהרות לעמק נסתר, אגם הררי ומתקנים על במות בהר','A snowy ridge across the park, tunnels to a hidden valley, a mountain lake and rides on decks up the mountain'),
  build(B){B.pond(26,22,33,27);B.river([[8,20],[8,25],[16,25]],2);
   B.hill(5,9,5,22);B.hill(14,7,6,24);B.hill(25,8,5,22);B.hill(34,9,5,21);B.hill(36,24,3,13);B.hill(3,30,3,11);
   B.line(20,31,20,1);B.line(2,1,38,1);B.poly([[2,1],[2,34],[38,34],[38,1]]);B.line(2,18,38,18);B.line(9,18,9,1);B.line(30,18,30,1);B.line(20,24,24,24);B.entrance();
   B.coaster('tornado',20,26,12,.5);B.coaster('wave',13,30,10,.5);B.coaster('dragonfly',28,10,10,.5);
   B.ride('obstower',14,7,22);B.ride('swings',25,8,12);B.ride('ringfire',5,9,12);
   B.rides(['gokarts','carousel','wheel','starflyer','rotor','pendulum','minigolf','maze','circus','enterprise','scrambler','bumper','cups','topspin','logflume','swanboats','ship','tower','breakdance','octopus']);
   B.stalls(FOOD);B.adds();B.decor(['clock','windmill','gazebo','farch','planters','topiary','flags','rocks','fbridge','lanterns']);B.trees(.36,['pine','pine','pine','oak'],'pine');B.garden(.1,['hedge','flowers']);B.staff(6,10);}},
 {id:'safari',pave:'gravel',n:_t('ספארי הסוואנה','Savanna Safari'),place:_t('קניה','Kenya'),ic:'zoo',seed:59,d:_t('שמונה מתחמי חיות, נהר עם גשרים, צוק סלע עם רכבת הרים שעוברת בתוכו','Eight animal enclosures, a river with bridges and a rocky cliff with a roller coaster running through it'),
  build(B){B.river([[1,19],[14,19],[14,15],[26,15],[26,19],[39,19]],2);B.pond(30,4,35,8);
   B.hill(32,11,4,16);B.hill(8,7,3,10);B.hill(18,6,2,7);B.hill(9,28,3,9);B.hill(30,29,3,10);
   B.line(20,31,20,19);B.bridge(20,19,2,2);B.line(20,12,20,4);B.ring(4,4,36,34);B.line(4,26,36,26);B.line(4,12,36,12);B.entrance();
   B.coaster('wave',32,13,10,.5);B.coaster('dragonfly',9,31,10,.5);
   B.rides(['zoo_elephants','zoo_giraffes','zoo_lions','zoo_zebras','zoo_penguins','zoo_monkeys','zoo_bears','zoo_flamingos','minitrain','carousel','balloonride','playground','cups','wheel','carpet','swings','logflume','rapids','obstower','circus','swanboats','gokarts']);
   B.stalls(FOOD);B.adds();B.decor(['topel','topel','gazebo','windmill','rocks','planters','fbridge','farch','flags','topiary']);B.trees(.22,['oak','palm','oak'],'oak');B.garden(.12,['flowers']);B.staff(5,9);}},
 {id:'neon',pave:'tarmac',n:_t('עיר הניאון','Neon City'),place:_t('יפן','Japan'),ic:'coaster',seed:13,d:_t('שלוש רכבות הרים שעוברות בתוך הר הגעש, מתקני ריגושים, כיכר מזרקות ומלא אורות','Three roller coasters running through the volcano, thrill rides, a fountain plaza and lights everywhere'),
  build(B){B.pond(26,3,34,8);B.river([[1,20],[9,20]],2);
   B.hill(20,12,5,22);B.hill(7,6,3,12);B.hill(34,26,3,11);
   B.line(20,31,20,24);B.plaza(17,22,23,25);B.ring(4,3,36,33);B.line(4,22,36,22);B.line(10,3,10,33);B.line(30,3,30,33);B.line(4,13,10,13);B.line(30,13,36,13);B.entrance();
   B.coaster('tornado',20,11,10,.5);B.coaster('wave',16,15,12,.5);B.coaster('dragonfly',25,16,12,.5);
   B.rides(['topspin','ringfire','pendulum','slingshot','starflyer','rotor','ufo','enterprise','breakdance','scrambler','octopus','tower','bumper','gokarts','wheel','swings','logflume','ship','cups','carousel']);
   B.stalls(FOOD);B.adds(3,[3,3,1,2]);B.decor(['clock','lanterns','lanterns','lanterns','flags','bcluster','topiary','planters','rocks','fbridge','gazebo']);B.trees(.1,['oak','palm'],'pine');B.garden(.2,['hedge','flowers']);B.fountains(5);B.staff(7,10);}},
 {id:'kids',pave:'tiles',n:_t('ממלכת הילדים',"Kids' Kingdom"),place:_t('דנמרק','Denmark'),ic:'balloons',seed:31,d:_t('טירה על גבעה, אגם ברבורים עם מפל, רכבת ילדים שעוברת במנהרה, גן פרחים ומזרקות',"A castle on a hill, a swan lake with a waterfall, a kids' coaster through a tunnel, a flower garden and fountains"),
  build(B){B.pond(14,18,22,24);B.pond(28,8,34,13);
   B.hill(9,6,3,9);B.hill(18,12,3,11);B.hill(33,26,3,8);B.hill(5,26,2,6);
   B.poly([[20,31],[12,31],[12,25],[5,25],[5,4],[14,4],[14,2],[26,2],[26,4],[36,4],[36,31],[28,31],[20,31]]);B.line(20,31,20,16);B.line(5,16,36,16);B.line(26,4,26,16);B.entrance();
   B.coaster('dragonfly',22,8,10,.5,13);B.coaster('dragonfly',30,22,10,.5,12);
   B.ride('castle',9,6,9);
   B.rides(['kidplanes','helis','minitrain','playground','balloonride','carpet','minigolf','maze','circus','obstower','cups','carousel','swanboats','bumperboats','splashpad','wheel','swings','ship','bumper']);
   B.stalls(FOOD);B.adds();B.decor(['mush','mush','topel','bcluster','bcluster','farch','gazebo','windmill','clock','planters','topiary','lanterns','fbridge']);B.trees(.2,['oak','oak','pine'],'oak');B.garden(.38);B.fountains(5);B.staff(4,8);}},
];
function buildPark(def){resetWorld();
 Object.assign(S,{money:1e7,sandbox:true,time:0,month:0,year:1,monthT:0,rating:760,entry:0,parkOpen:true,won:false,lost:false,guestsTotal:0,fin:mkFin(),last:null,name:def.n});
 PAVE_DEF=paveIdx(def.pave);for(let j=N-2;j>=N-9;j--){G.type[ti(GI,j)]=TY.PATH;G.pv[ti(GI,j)]=PAVE_DEF;}invalidateDF();
 // built inside the original park (mountains may spill over its edge), then all the land is yours, with wild woods around
 const B=mkBuilder(def.seed);landStart();LAND_BUILD=true;try{def.build(B);}finally{LAND_BUILD=false;PAVE_DEF=0;}landAll();
 const rw=seeded(def.seed+7);for(let k=0;k<NN;k++){const i=k%N,j=(k/N)|0;if(inOrig(i,j)||G.type[k]!==TY.GRASS||G.h[k]>=15||rw()>(G.h[k]?.16:.06))continue;setScen(k,G.h[k]||rw()<.4?'pine':'oak',true);}
 autoQueues(4);if(!STAFF.some(x=>x.role==='guard'))hire('guard',true);if(!STAFF.some(x=>x.role==='mascot'))hire('mascot',true);
 B.guests(160);
 CAM.x=tc(GI);CAM.z=tc(21+OJ);CAM.yaw=CAM.yawT=0;CAM.dist=CAM.distT=150;setParkSign();
 S.dirtyPaths=S.dirtyScen=S.dirtyHills=true;return B.log;}
// a text map of the park, for checking layouts while designing them
function parkMap(){const ch={[TY.GRASS]:'.',[TY.PATH]:'#',[TY.RIDE]:'R',[TY.STALL]:'S',[TY.GATE]:'G',[TY.SCEN]:'t',[TY.PARK]:'P',[TY.TRACK]:'T',[TY.WATER]:'~',[TY.DECK]:'D'},hc='0123456789abcdefghijklmno';let s='';
 for(let j=0;j<N;j++){let row='';for(let i=0;i<N;i++){const k=ti(i,j),t=G.type[k];let c=ch[t]||'?';if(t===TY.PATH&&G.wet[k])c='=';if(aboveEl(k)&&t!==TY.DECK)c='B';
  if(G.h[k]&&(t===TY.GRASS||t===TY.SCEN))c=hc[G.h[k]];else if(G.h[k]&&(t===TY.PATH||t===TY.TRACK))c=G.h[k]>carveH(k)?(t===TY.PATH?'n':'u'):c;row+=c;}s+=row+'\n';}return s;}
function showParks(on){$('mainMenu').hidden=on;$('parksMenu').hidden=!on;}
function fillParks(){const el=$('parksMenu');el.innerHTML='';
 for(const p of PARKS){const b=document.createElement('button');b.className='pk';b.innerHTML='<span class="ti"></span><span class="pn"></span><span class="pp"></span><span class="pd"></span>';
  b.querySelector('.ti').innerHTML=ICON[p.ic]||'';b.querySelector('.pn').textContent=p.n;b.querySelector('.pp').textContent=p.place;b.querySelector('.pd').textContent=p.d;
  b.onclick=()=>{sfx('click');buildPark(p);showParks(false);startPlay(false);setTimeout(()=>toast(_t(`🎡 ברוכים הבאים ל${p.n}! הכסף ללא הגבלה — שנו והוסיפו מה שבא לכם.`,`🎡 Welcome to ${p.n}! Money is unlimited — change and add whatever you like.`),'good'),600);};el.appendChild(b);}
 const back=document.createElement('button');back.className='btn big pkback';back.textContent=_t('חזרה','Back');back.onclick=()=>{sfx('click');showParks(false);};el.appendChild(back);}
