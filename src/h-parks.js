
/* ================= ready-made parks ================= */
// Each park is a short recipe: hills, water and paths are laid by hand, then roller coasters,
// rides and stalls are fitted next to the paths, and trees fill what is left. Every park opens
// in free-build mode (unlimited money) with guests already walking around.
function mkBuilder(seed){const r=seeded(seed),B={r,log:[]};
 const shuffleBy=a=>{a.sort((x,y)=>x[0]-y[0]);return a;};
 B.p=(i,j)=>{if(inB(i,j)&&G.type[ti(i,j)]!==TY.PATH)setPath(ti(i,j),true);};
 // an orthogonal segment: along i first, then along j
 B.line=(i0,j0,i1,j1)=>{let i=i0,j=j0;B.p(i,j);while(i!==i1){i+=Math.sign(i1-i0);B.p(i,j);}while(j!==j1){j+=Math.sign(j1-j0);B.p(i,j);}};
 B.poly=pts=>{for(let n=1;n<pts.length;n++)B.line(...pts[n-1],...pts[n]);};
 B.ring=(i0,j0,i1,j1)=>B.poly([[i0,j0],[i1,j0],[i1,j1],[i0,j1],[i0,j0]]);
 const ellipse=(i0,j0,i1,j1,f)=>{const ci=(i0+i1)/2,cj=(j0+j1)/2,ri=(i1-i0)/2+.5,rj=(j1-j0)/2+.5;
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(!inB(i,j))continue;const d=((i-ci)/ri)**2+((j-cj)/rj)**2;if(d<=1+(hash(i*13+j*7+seed)-.5)*.3)f(ti(i,j));}};
 B.pond=(i0,j0,i1,j1)=>ellipse(i0,j0,i1,j1,k=>setWater(k,true));
 B.island=(i0,j0,i1,j1)=>ellipse(i0,j0,i1,j1,k=>{if(G.type[k]===TY.WATER)G.type[k]=TY.GRASS;});
 B.hill=(ci,cj,rad,peak)=>stampHill(ci,cj,rad,peak,true);
 // a path from tile k (a ride or coaster gate) to the nearest existing walkway
 B.connect=k=>{if(nearPath(k))return true;const prev=new Int32Array(NN).fill(-2),q=[];for(const n of neigh(k))if(canPath(n)){prev[n]=-1;q.push(n);}
  for(let h=0;h<q.length;h++){const c=q[h];if(neigh(c).some(walk)){for(let x=c;x>=0;x=prev[x])setPath(x,true);return true;}for(const n of neigh(c))if(prev[n]===-2&&canPath(n)){prev[n]=c;q.push(n);}}
  B.log.push('no path to '+k);return false;};
 B.coaster=(key,ci,cj,rad=14)=>{const c=[];for(let j=cj-rad;j<=cj+rad;j++)for(let i=ci-rad;i<=ci+rad;i++)if(inB(i,j))for(let d=0;d<4;d++)c.push([Math.hypot(i-ci,j-cj)+r()*1.5,i,j,d]);
  for(const [,i,j,d] of shuffleBy(c)){const D=genDesign(i,j,d,DESIGNS[key].code);if(!designOK(D))continue;const o=buildDesign(key,i,j,d);if(!o)continue;B.connect(o.gate);return o;}
  B.log.push('coaster '+key);return null;};
 // a ride whose gate touches a path; near (ci,cj) when given, otherwise anywhere
 B.ride=(type,ci,cj)=>{if(!RIDES[type]){B.log.push('unknown ride '+type);return null;}const s=RIDES[type].s,c=[];for(let j0=0;j0<=N-s;j0++)for(let i0=0;i0<=N-s;i0++)for(let rot=0;rot<4;rot++)c.push([ci===undefined?r():Math.hypot(i0+s/2-ci,j0+s/2-cj)+r()*.8,i0,j0,rot]);
  for(const [,i0,j0,rot] of shuffleBy(c)){if(!rideOK(type,i0,j0,rot))continue;const [gi,gj]=rideGateTile(i0,j0,s,rot);if(!inB(gi,gj)||!nearPath(ti(gi,gj)))continue;return placeRide(type,i0,j0,rot,true);}
  B.log.push('ride '+type);return null;};
 B.rides=list=>{for(const t of list)B.ride(t);};
 B.stall=type=>{const c=[];for(let k=0;k<NN;k++){const t=G.type[k];if(t!==TY.GRASS&&t!==TY.SCEN)continue;const i=k%N,j=(k/N)|0;
   for(let rot=0;rot<4;rot++){const a=i+DIRV[rot][0],b=j+DIRV[rot][1];if(inB(a,b)&&G.type[ti(a,b)]===TY.PATH&&!G.wet[ti(a,b)])c.push([r(),i,j,rot]);}}
  for(const [,i,j,rot] of shuffleBy(c)){if(!tilesFree(i,j,1,1))continue;if([...OBJ.values()].some(o=>o.kind==='stall'&&Math.abs(o.i-i)+Math.abs(o.j-j)<(o.type===type?10:3)))continue;return placeStall(type,i,j,rot,true);}
  B.log.push('stall '+type);return null;};
 B.stalls=list=>{for(const t of list)B.stall(t);};
 // benches, bins and lamps along the walkways
 B.adds=(every=4,mix=[1,2,3])=>{let n=0;for(let k=0;k<NN;k++){if(!canAdd(k))continue;const i=k%N,j=(k/N)|0;if((i*7+j*13)%every)continue;G.add[k]=mix[n++%mix.length];}};
 B.trees=(dens,kinds,hillKind)=>{for(let k=0;k<NN;k++){if(G.type[k]!==TY.GRASS||r()>dens*(G.h[k]?1.7:1))continue;setScen(k,G.h[k]&&hillKind?hillKind:kinds[(r()*kinds.length)|0],true);}};
 // flower beds and hedges beside the walkways
 B.garden=(dens,kinds=['flowers','hedge'])=>{for(let k=0;k<NN;k++){if(G.type[k]!==TY.GRASS||G.h[k]||!neigh(k).some(walk)||r()>dens)continue;setScen(k,kinds[(r()*kinds.length)|0],true);}};
 B.fountains=n=>{const c=[];for(let k=0;k<NN;k++)if(G.type[k]===TY.GRASS&&!G.h[k]&&neigh(k).filter(walk).length>=2)c.push([r(),k]);for(const [,k] of shuffleBy(c).slice(0,n))setScen(k,'fountain',true);};
 B.staff=(mech,clean)=>{for(let q=0;q<mech;q++)hire('mech',true);for(let q=0;q<clean;q++)hire('clean',true);};
 B.guests=n=>{const ws=[];for(let k=0;k<NN;k++)if(G.type[k]===TY.PATH&&!G.wet[k])ws.push(k);
  for(let q=0;q<n&&ws.length;q++){const g=spawnGuest();g.k0=g.k1=ws[(r()*ws.length)|0];g.state='walk';g.t=1;g.timeIn=rnd(0,240);posG(g);}};
 return B;}

const PARKS=[
 {id:'fjord',n:'פיורד הדרקונים',place:'נורווגיה',ic:'mountain',seed:41,d:'הרים גבוהים עם מנהרות, אגם עם שביל עץ ורכבות הרים שצוללות לתוך ההר',
  build(B){B.hill(7,13,4,13);B.hill(32,9,4,12);B.hill(14,4,3,9);B.hill(27,30,2,5);B.hill(11,29,2,6);
   B.pond(22,15,30,23);
   B.ring(6,6,34,31);B.line(20,31,20,6);B.line(20,19,34,19);B.line(6,22,20,22);
   B.coaster('tornado',13,26);B.coaster('wave',27,10);
   B.ride('obstower',8,13);B.ride('starflyer',31,9);
   B.rides(['wheel','logflume','swings','ship','pendulum','topspin','enterprise','rapids','carousel','bumper','gokarts','octopus','cups','tower']);
   B.stalls(['falafel','pizza','icecream','popcorn','drinks','balloons','info','toilets','toilets','drinks','icecream','pizza']);
   B.adds();B.trees(.3,['pine','pine','oak'],'pine');B.garden(.12);B.staff(5,9);}},
 {id:'lagoon',n:'לגונת הקריביים',place:'האיים הקריביים',ic:'pond',seed:7,d:'לגונה ענקית עם אי במרכז, שבילי עץ על המים, מתקני מים ודקלים',
  build(B){B.pond(8,7,32,26);B.island(16,13,24,20);B.hill(22,14,1,4);
   B.ring(4,4,36,31);B.line(20,31,20,4);B.line(4,17,36,17);
   B.coaster('wave',10,33);B.coaster('dragonfly',33,8);
   B.ride('tower',21,16);
   B.rides(['logflume','rapids','bumperboats','swanboats','raftslide','splashboat','splashpad','carousel','cups','wheel','ship','ufo','kidplanes','swings']);
   B.stalls(['drinks','icecream','falafel','pizza','popcorn','balloons','toilets','toilets','info','drinks','icecream']);
   B.adds();B.trees(.24,['palm','palm','palm','oak'],'palm');B.garden(.1,['flowers']);B.staff(5,8);}},
 {id:'alps',n:'פסגות האלפים',place:'שווייץ',ic:'pine',seed:23,d:'רכס הרים שחוצה את הפארק, מנהרות ארוכות לעמק נסתר ומתקנים על במות בהר',
  build(B){B.hill(6,12,4,13);B.hill(14,11,4,14);B.hill(22,12,4,13);B.hill(30,11,4,14);B.hill(37,13,3,11);
   B.pond(8,23,15,28);
   B.line(20,31,20,1);B.line(3,1,37,1);B.ring(5,20,35,31);B.line(9,20,9,1);B.line(31,20,31,1);
   B.coaster('tornado',20,4);B.coaster('wave',27,25);
   B.ride('obstower',14,11);B.ride('swings',23,12);
   B.rides(['gokarts','carousel','wheel','starflyer','rotor','ringfire','pendulum','minigolf','maze','circus','enterprise','scrambler','bumper','cups']);
   B.stalls(['falafel','pizza','icecream','popcorn','drinks','balloons','info','toilets','toilets','drinks','pizza']);
   B.adds();B.trees(.36,['pine','pine','pine','oak'],'pine');B.garden(.08,['hedge']);B.staff(5,9);}},
 {id:'safari',n:'ספארי הסוואנה',place:'קניה',ic:'zoo',seed:59,d:'גן חיות ענק עם פילים, ג׳ירפות, אריות ופינגווינים, נהר, גבעות ורכבת קטנה',
  build(B){B.hill(30,9,2,5);B.hill(9,27,2,4);B.hill(13,20,1,4);
   B.pond(10,7,15,12);B.pond(26,24,31,28);
   B.ring(5,5,20,31);B.ring(20,5,35,31);B.line(5,18,35,18);
   B.coaster('dragonfly',28,13);
   B.rides(['zoo_elephants','zoo_giraffes','zoo_lions','zoo_zebras','zoo_penguins','zoo_monkeys','zoo_bears','zoo_flamingos','minitrain','carousel','balloonride','playground','cups','wheel','carpet','swings']);
   B.stalls(['falafel','pizza','icecream','popcorn','drinks','balloons','info','toilets','toilets','drinks','icecream']);
   B.adds();B.trees(.2,['oak','palm','oak'],'oak');B.garden(.1,['flowers']);B.staff(4,8);}},
 {id:'neon',n:'עיר הניאון',place:'יפן',ic:'coaster',seed:13,d:'עיר של ריגושים: שלוש רכבות הרים, מתקנים מטורפים, גבעות עם במות ומלא אורות',
  build(B){B.hill(10,8,2,7);B.hill(21,25,2,6);
   B.line(20,31,20,4);B.line(6,4,34,4);B.line(6,4,6,31);B.line(34,4,34,31);B.line(6,31,34,31);
   B.line(13,4,13,20);B.line(27,12,27,31);B.line(6,12,27,12);B.line(13,20,34,20);
   B.coaster('tornado',30,8);B.coaster('wave',9,26);B.coaster('dragonfly',30,26);
   B.ride('topspin',10,8);B.ride('ringfire',21,25);
   B.rides(['pendulum','slingshot','starflyer','rotor','ufo','enterprise','breakdance','scrambler','octopus','tower','bumper','gokarts','wheel','swings']);
   B.stalls(['pizza','falafel','popcorn','drinks','icecream','balloons','info','toilets','toilets','drinks','pizza','popcorn']);
   B.adds(3,[3,3,1,2]);B.trees(.07,['oak','palm'],'oak');B.garden(.18,['hedge']);B.fountains(3);B.staff(6,9);}},
 {id:'kids',n:'ממלכת הילדים',place:'דנמרק',ic:'balloons',seed:31,d:'גן פרחים צבעוני עם טירה על גבעה, רכבת קטנה, מתקני ילדים, סירות ברבורים ומזרקות',
  build(B){B.hill(9,6,2,6);B.hill(31,28,1,4);
   B.pond(14,19,18,24);B.pond(29,12,33,16);
   B.poly([[20,31],[12,31],[12,25],[6,25],[6,11],[14,11],[14,4],[26,4],[26,10],[34,10],[34,24],[28,24],[28,31],[20,31]]);
   B.line(20,31,20,17);B.line(12,17,28,17);
   B.coaster('dragonfly',22,9);
   B.ride('castle',9,6);
   B.rides(['kidplanes','helis','minitrain','playground','balloonride','carpet','minigolf','maze','circus','obstower','cups','carousel','swanboats','bumperboats','splashpad']);
   B.stalls(['icecream','popcorn','drinks','balloons','falafel','pizza','info','toilets','toilets','icecream','balloons']);
   B.adds();B.trees(.18,['oak','oak','pine'],'oak');B.garden(.35);B.fountains(4);B.staff(4,7);}},
];
function buildPark(def){resetWorld();
 Object.assign(S,{money:1e7,sandbox:true,time:0,month:0,year:1,monthT:0,rating:720,entry:0,parkOpen:true,won:false,lost:false,guestsTotal:0,fin:mkFin(),last:null,name:def.n});
 for(let j=N-2;j>=N-9;j--)G.type[ti(GI,j)]=TY.PATH;invalidateDF();
 const B=mkBuilder(def.seed);def.build(B);B.guests(140);
 CAM.x=tc(GI);CAM.z=tc(20);CAM.yaw=CAM.yawT=0;CAM.dist=CAM.distT=150;setParkSign();
 S.dirtyPaths=S.dirtyScen=S.dirtyHills=true;return B.log;}
function showParks(on){$('mainMenu').hidden=on;$('parksMenu').hidden=!on;}
function fillParks(){const el=$('parksMenu');el.innerHTML='';
 for(const p of PARKS){const b=document.createElement('button');b.className='pk';b.innerHTML='<span class="ti"></span><span class="pn"></span><span class="pp"></span><span class="pd"></span>';
  b.querySelector('.ti').innerHTML=ICON[p.ic]||'';b.querySelector('.pn').textContent=p.n;b.querySelector('.pp').textContent=p.place;b.querySelector('.pd').textContent=p.d;
  b.onclick=()=>{sfx('click');buildPark(p);showParks(false);startPlay(false);setTimeout(()=>toast(`🎡 ברוכים הבאים ל${p.n}! הכסף ללא הגבלה — שנו והוסיפו מה שבא לכם.`,'good'),600);};el.appendChild(b);}
 const back=document.createElement('button');back.className='btn big pkback';back.textContent='חזרה';back.onclick=()=>{sfx('click');showParks(false);};el.appendChild(back);}
