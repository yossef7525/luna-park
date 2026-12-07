
/* ================= people rendering: articulated, instanced ================= */
const PCAP=1100;
const HMAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72});
const HMAT2=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide});
// the body parts (torso, head, hair, limbs, staff gear) are modelled in c-models.js: same keys, pivots and sizes
const HG=PERSON_G;
const PM={torso:new Inst(HG.torso,HMAT,PCAP),head:new Inst(HG.head,HMAT,PCAP),hairS:new Inst(HG.hairS,HMAT,PCAP),hairL:new Inst(HG.hairL,HMAT,PCAP),leg:new Inst(HG.leg,HMAT,PCAP*2),arm:new Inst(HG.arm,HMAT,PCAP*2),skirt:new Inst(HG.skirt,HMAT2,PCAP),ball:new Inst(HG.ball,VCM,PCAP,false),cap:new Inst(HG.cap,HMAT,64),hard:new Inst(HG.hard,HMAT,64),vest:new Inst(HG.vest,HMAT2,64),broom:new Inst(HG.broom,HMAT,64),tbox:new Inst(HG.tbox,HMAT,64),
 umb:new Inst(vc([[new THREE.ConeGeometry(.64,.3,8,1,true),0xffffff,Mx(.1,2.34,0)],[new THREE.ConeGeometry(.66,.05,8,1,true),0xe0e0e0,Mx(.1,2.17,0)],[sph(.035,5,3),0x3a3a3a,Mx(.1,2.5,0)],[cyl(.016,.016,1.05,5),0x3a3a3a,Mx(.1,1.84,0)]]),HMAT2,PCAP),
 mhead:new Inst(vc([[sph(.34,12,9),0xffffff,Mx(0,1.86,0)],[sph(.075,7,5),0xff8a1f,Mx(0,1.83,.33)],[sph(.05,6,4),0x161616,Mx(.12,1.96,.29)],[sph(.05,6,4),0x161616,Mx(-.12,1.96,.29)],[sph(.07,6,4),0xff9aa8,Mx(.21,1.8,.24,0,1,.7,.5)],[sph(.07,6,4),0xff9aa8,Mx(-.21,1.8,.24,0,1,.7,.5)],
  [new THREE.TorusGeometry(.1,.022,4,10,Math.PI),0x9a2b2b,Mx(0,1.76,.31,0,1,1,1,Math.PI)],[new THREE.ConeGeometry(.17,.42,10),0xe8433f,Mx(0,2.34,0,0,1,1,1,-.12)],[sph(.065,6,4),0xffffff,Mx(0,2.55,-.05)]]),HMAT,32)};
const PICK=[],STAFF_COL={clean:0x2f9e44,mech:0xff8a1f,guard:0x1e3a8a,mascot:0xff6fa8};
const _B=new THREE.Matrix4(),_L=new THREE.Matrix4(),_R=new THREE.Matrix4(),_pc=new THREE.Color(),_ps=new THREE.Vector3(),_pe=new THREE.Euler();
const PCNT={};
function pPut(k,m,col){const I=PM[k],i=PCNT[k]++;if(i>=I.cap)return;I.m.setMatrixAt(i,m);_pc.setHex(col);I.m.setColorAt(i,_pc);}
function pLimb(k,px,py,ang,roll,col){_pe.set(ang,0,roll);_L.makeRotationFromEuler(_pe);_L.setPosition(px,py,0);_R.multiplyMatrices(_B,_L);pPut(k,_R,col);}
function drawPerson(e,shirt,y,mv,sit,t){if(PCNT.torso>=PCAP)return;const a=e.app||(e.app=mkApp()),s=e.sc||1,ph=t*7.2+e.ph,perf=e.role==='mascot'&&e.state==='work';
 _B.makeRotationY(e.face+(perf?Math.sin(t*2.2+e.ph)*.6:0));_B.scale(_ps.set(s,s,s));_B.setPosition(e.x,y+(mv?Math.abs(Math.sin(ph))*.035:0)+(perf?Math.abs(Math.sin(t*6+e.ph))*.14:0),e.z);
 PICK[PCNT.torso]=e;pPut('torso',_B,shirt);pPut('head',_B,a.skin);if(e.role==='clean')pPut('cap',_B,0x2f9e44);else if(e.role==='mech'){pPut('hard',_B,0xffffff);pPut('vest',_B,0xffffff);}else if(e.role==='guard')pPut('cap',_B,0x1e3a8a);else if(e.role==='mascot')pPut('mhead',_B,0xffd23d);else pPut(a.long?'hairL':'hairS',_B,a.hair);if(a.skirt)pPut('skirt',_B,a.pants);
 const sw=mv?Math.sin(ph)*.5:0,lg=sit?-1.45:0,am=perf?Math.sin(t*6+e.ph)*1.5:mv?Math.sin(ph)*.42:sit?-.35:Math.sin(t*1.3+e.ph)*.03;
 pLimb('leg',.088,.9,lg+sw,0,a.pants);pLimb('leg',-.088,.9,lg-sw,0,a.pants);pLimb('arm',.262,1.44,-am,.1,a.skin);pLimb('arm',-.262,1.44,am,-.1,a.skin);
 if(e.role==='clean'){const w=e.state==='work';_pe.set(-.45+(w?Math.sin(t*7)*.25:0),0,w?Math.sin(t*7)*.5:.15);_L.makeRotationFromEuler(_pe);_L.setPosition(.28,1.25,.3);_R.multiplyMatrices(_B,_L);pPut('broom',_R,0xffffff);}
 if(e.role==='mech'){if(e.state==='work'){_L.makeRotationY(.4);_L.setPosition(.3,.12,.5);}else{_L.makeRotationY(0);_L.setPosition(.3,.82+(mv?Math.abs(Math.sin(ph))*.03:0),.04);}_R.multiplyMatrices(_B,_L);pPut('tbox',_R,0xffffff);}
 if(e.balloon)pPut('ball',_B,e.balloon);if(e.umb&&raining())pPut('umb',_B,e.umb);}
function drawPeople(){for(const k in PM)PCNT[k]=0;PICK.length=0;const t=performance.now()/1000;
 for(const g of GUESTS){if(g.state==='gone')continue;if(g.state==='ride'){const o=OBJ.get(g.rideId);if(!o||!o.def||!o.def.view)continue;}const mv=g.state==='walk'||g.state==='enter'||g.state==='out'||(g.state==='queue'&&g.qmv);drawPerson(g,g.shirt,(g.y||0)+(g.state==='sit'?-.42:0),mv,g.state==='sit',t);}
 for(const s of STAFF)drawPerson(s,STAFF_COL[s.role],s.y||0,s.state!=='work',false,t);
 for(const k in PM){const I=PM[k].m;I.count=Math.min(PCNT[k],PM[k].cap);I.instanceMatrix.needsUpdate=true;if(I.instanceColor)I.instanceColor.needsUpdate=true;}}
const selRing=mesh(new THREE.TorusGeometry(.75,.09,6,24),new THREE.MeshBasicMaterial({color:0xffc23d}),0,.2,0,scene,false);selRing.rotation.x=Math.PI/2;selRing.visible=false;
const endMarker=(()=>{const g=new THREE.Group();const c=mesh(new THREE.ConeGeometry(.7,1.6,4),new THREE.MeshBasicMaterial({color:0xffc23d}),0,0,0,g,false);c.rotation.x=Math.PI/2;g.visible=false;scene.add(g);return g;})();

/* ================= HUD, toasts, modal ================= */
function hud(){updUnlockHud();$('money').textContent=S.sandbox?'∞':fmt(S.money);$('money').classList.toggle('neg',S.money<0);$('guests').textContent=fmt(GUESTS.length);$('rating').textContent=Math.round(S.rating);$('ratingBar').style.width=(S.rating/999*100)+'%';
 $('month').textContent=MONTHS[S.month];$('yearLab').textContent=_t('שנה ','Year ')+S.year+(raining()?' · 🌧️':'');$('monthBar').style.width=(S.monthT/MONTH*100)+'%';$('parkName').textContent=S.name;}
function objXZ(o){if(o.kind==='coaster')return [o.start.x,o.start.z];if(o.grp)return [o.grp.position.x,o.grp.position.z];return [o.x,o.z];}
function focusObj(o){const [x,z]=objXZ(o);CAM.x=x;CAM.z=z;CAM.follow=null;}
function toast(msg,kind='',obj){if(S.mode!=='play')return;const el=document.createElement('div');el.className='card toast '+kind;const m=/^(\p{Extended_Pictographic}\uFE0F?)\s*/u.exec(msg);const ic=m&&EMO_IC[m[1]]?EMO_IC[m[1]]:(kind==='bad'?'warn':kind==='good'?'party':'star');if(m)msg=msg.slice(m[0].length);el.innerHTML='<span class="ti">'+ICON[ic]+'</span><span></span>';el.lastChild.textContent=msg;if(obj)el.onclick=()=>{if(OBJ.has(obj.id)){focusObj(obj);showInfo({type:'obj',id:obj.id});}};
 const box=$('toasts');box.appendChild(el);while(box.children.length>4)box.firstChild.remove();setTimeout(()=>{el.style.transition='opacity .5s';el.style.opacity='0';setTimeout(()=>el.remove(),500);},5500);}
function showModal(title,text,buttons){const m=/^(\p{Extended_Pictographic}\uFE0F?)\s*/u.exec(title);if(m){title=title.slice(m[0].length);$('mT').innerHTML='<span class="ti" style="width:34px;height:34px;vertical-align:-6px">'+(ICON[EMO_IC[m[1]]]||'')+'</span> <span></span>';$('mT').lastChild.textContent=title;}else $('mT').textContent=title;$('mP').textContent=text;const b=$('mB');b.innerHTML='';for(const [label,fn,cls] of buttons){const e=document.createElement('button');e.className='btn '+(cls??'pri');e.textContent=label;e.onclick=()=>{$('modal').hidden=true;fn&&fn();};b.appendChild(e);}$('modal').hidden=false;}
function setHint(t){$('hint').textContent=t;$('hint').hidden=!t;}

/* ================= tools & palette ================= */
const TOOL={cat:'select',item:null,rot:0,manual:false,ghost:null,ghostTrack:null,hover:null,place:null,painting:false,lastK:-1,lastKey:''};
const CATS={path:_t('שבילים, גשרים ומנהרות','Paths, Bridges & Tunnels'),hills:_t('קרקע והרים','Land & Hills'),rides:_t('מתקנים','Rides'),coaster:_t('רכבות הרים','Roller Coasters'),water:_t('מים ומתקני מים','Water & Water Rides'),zoo:_t('גן החיות','Zoo'),stalls:_t('דוכנים ושירותים','Shops & Services'),scen:_t('נוי וצמחייה','Scenery & Plants')};const CATI={path:'path',hills:'mountain',rides:'rides',coaster:'coaster',water:'water',zoo:'zoo',stalls:'stalls',scen:'scen'};
const HINTS={queue:_t('גררו שביל תור מהשער של מתקן אל השביל הרגיל · המבקרים עומדים בו בשורה, וככל שהוא ארוך יותר נכנסים אליו יותר ממתינים',"Drag a queue line from a ride's gate to a regular path · Guests line up in it, and the longer it is, the more guests can wait"),land:_t('לחצו על חלקה עם שלט "למכירה" ליד הפארק כדי לקנות אותה · אפשר לקנות רק חלקה שצמודה לשטח שלכם','Click a plot with a "For Sale" sign next to the park to buy it · You can only buy a plot that borders your land'),hill:_t('לחצו או גררו על הקרקע · שביל שעובר בהר הופך למנהרה · מתקן שמציבים על הר עומד על במה','Click or drag on the ground · A path through a hill becomes a tunnel · A ride placed on a hill stands on a platform'),pond:_t('לחצו וגררו כדי לחפור בריכת נוי — רכבות הרים יכולות לעבור מעליה','Click and drag to dig a pond — roller coasters can pass over it'),bridge:_t('לחצו על קצה של שביל (או של גשר קיים) כדי להתחיל לבנות גשר · גשר שנכנס להר הופך למנהרה','Click the end of a path (or of an existing bridge) to start building a bridge · A bridge that enters a hill becomes a tunnel'),tunnel:_t('לחצו על קצה של שביל כדי להתחיל לחפור מנהרה מתחת לאדמה','Click the end of a path to start digging a tunnel underground'),path:_t('לחצו וגררו כדי לסלול שביל · על מים נבנה שביל עץ · לחיצה ימנית לביטול','Click and drag to build a path · On water it becomes a boardwalk · Right-click to cancel'),add:_t('לחצו על שביל קיים כדי להוסיף','Click an existing path to add it'),scen:_t('לחצו או גררו להצבה על דשא · R לסיבוב','Click or drag to place on grass · R to rotate'),ride:_t('R לסיבוב · המשבצת הצהובה היא הכניסה — היא צריכה לגעת בשביל','R to rotate · The yellow tile is the entrance — it must touch a path'),stall:_t('R לסיבוב · המשבצת הצהובה היא הצד של הקופה — שימו שם שביל','R to rotate · The yellow tile is the counter side — put a path there'),station:_t('מקמו את התחנה (3 משבצות) · R לסיבוב · הכניסה במשבצת הצהובה','Place the station (3 tiles) · R to rotate · The entrance is on the yellow tile'),design:_t('R לסיבוב · מקמו על שטח פנוי, ואז חברו שביל לכניסה','R to rotate · Place it on free ground, then connect a path to the entrance')};
let DESIGN_RT={};
function clearGhost(){if(TOOL.ghost){scene.remove(TOOL.ghost);TOOL.ghost=null;}if(TOOL.ghostTrack){scene.remove(TOOL.ghostTrack);TOOL.ghostTrack=null;}hl.visible=hl2.visible=hl3.visible=false;TOOL.place=null;TOOL.lastKey='';}
function closePal(){$('pal').hidden=true;}
function setCat(cat){if(cat==='park'){showInfo({type:'park'});return;}if(cat==='staff'){showInfo({type:'staff'});return;}
 if(B.o)exitBuilder(true);pbExit();if(PB.autoUnder){setUnder(false);PB.autoUnder=false;}closePal();clearGhost();TOOL.cat=cat;TOOL.item=null;
 for(const b of document.querySelectorAll('.tb'))b.classList.toggle('on',b.dataset.cat===cat);
 gridLines.visible=cat!=='select';
 if(CATS[cat]){openPal(cat);setHint(_t('בחרו פריט מהרשימה','Pick an item from the list'));}else if(cat==='bull')setHint(_t('לחצו על שביל, עץ או מבנה כדי להרוס · גרירה מוחקת כמה שבילים','Click a path, tree or building to demolish it · Drag to remove several paths'));else setHint('');}
function openPal(cat){const el=$('palItems');el.innerHTML='';$('palT').innerHTML='<span class="ti">'+ICON[CATI[cat]]+'</span><span></span>';$('palT').lastChild.textContent=CATS[cat];if(cat==='rides'){const ch=document.createElement('span');ch.className='chips';ch.innerHTML=[['all',_t('הכול','All')],['kids',_t('ילדים','Kids')],['family',_t('משפחה','Family')],['thrill',_t('ריגושים','Thrill')]].map(([f,l])=>`<button class="chip2${(TOOL.filter||'all')===f?' on':''}" data-f="${f}">${l}</button>`).join('');ch.onclick=e=>{const bb=e.target.closest('[data-f]');if(bb){TOOL.filter=bb.dataset.f;sfx('click');openPal('rides');}};$('palT').appendChild(ch);}if(cat==='scen'){const ch=document.createElement('span');ch.className='chips';ch.innerHTML=[['all',_t('הכול','All')],['plants',_t('צמחייה','Plants')],['deco',_t('קישוטים','Decor')],['build',_t('מבנים','Buildings')]].map(([f,l])=>`<button class="chip2${(TOOL.sfilter||'all')===f?' on':''}" data-f="${f}">${l}</button>`).join('');ch.onclick=e=>{const bb=e.target.closest('[data-f]');if(bb){TOOL.sfilter=bb.dataset.f;sfx('click');openPal('scen');}};$('palT').appendChild(ch);}const items=[];
 if(cat==='path'){PAVES.forEach((pv,q)=>{const th='pave:'+pv.k;THUMB[th]=THUMB[th]||pv.tex.image.toDataURL();items.push({id:'path:'+pv.k,th,n:pv.n,p:pv.cost,s:q?_t('גררו לסלילה · גם על שביל קיים','Drag to pave · also over a path'):_t('גררו לסלילה','Drag to pave')});});items.push({id:'queue',e:'queue',n:_t('שביל תור','Queue Line'),p:QCOST,s:_t('מהכניסה של מתקן אל השביל','From a ride entrance to the path')});items.push({id:'bridge',e:'bridge',n:_t('גשר','Bridge'),p:45,s:_t('בונים למעלה, למטה, ימינה ושמאלה','Build up, down, left and right')},{id:'tunnel',e:'tunnel',n:_t('מנהרה','Tunnel'),p:70,s:_t('חופרים מתחת לאדמה','Dig underground')});for(const [k,a] of Object.entries(ADDS))items.push({id:'add:'+k,e:k,n:a.n,p:a.cost,s:k==='bench'?_t('מנוחה למבקרים','A rest for guests'):k==='bin'?_t('פחות לכלוך','Less litter'):_t('תאורה ויופי','Light and beauty')});}
 if(cat==='rides'){const f=TOOL.filter||'all';for(const [k,r] of Object.entries(RIDES)){if(r.cat==='water'||r.cat==='zoo'||(f!=='all'&&r.cat!==f))continue;items.push({id:'ride:'+k,th:'ride:'+k,n:r.n,p:r.cost,s:_t(`ריגוש ${r.ex.toFixed(1)} · ${r.d}`,`Excitement ${r.ex.toFixed(1)} · ${r.d}`)});}}
 if(cat==='hills'&&!S.sandbox&&!landFull())items.push({id:'land',e:'land',n:_t('קניית שטח','Buy Land'),p:plotPrice(),s:_t('חלקה של 32×32 מ׳ ליד הפארק','A 32×32 m plot next to the park')});
 if(cat==='hills')for(const [k,h] of Object.entries(HILL_ITEMS))items.push({id:'hill:'+k,e:'hill'+k,n:h.n,p:h.p,s:h.s});
 if(cat==='water'){items.push({id:'pond',e:'pond',n:_t('בריכת נוי','Pond'),p:30,s:_t('גררו לציור מים','Drag to paint water')});for(const [k,r] of Object.entries(RIDES))if(r.cat==='water')items.push({id:'ride:'+k,th:'ride:'+k,n:r.n,p:r.cost,s:_t(`ריגוש ${r.ex.toFixed(1)} · ${r.d}`,`Excitement ${r.ex.toFixed(1)} · ${r.d}`)});}
 if(cat==='zoo')for(const [k,r] of Object.entries(RIDES))if(r.cat==='zoo')items.push({id:'ride:'+k,th:'ride:'+k,n:r.n,p:r.cost,s:_t('בעלי חיים · ריגוש ','Animals · Excitement ')+r.ex.toFixed(1)});
 if(cat==='coaster'){items.push({id:'station',e:'blueprint',n:_t('תכננו מסלול משלכם','Design Your Own Track'),p:500,s:_t('תחנה + בונה מסלולים','Station + track builder')});
  for(const [k,d] of Object.entries(DESIGNS)){const rt=DESIGN_RT[k];items.push({id:'design:'+k,e:k,n:d.n,p:designCost(k),s:rt?_t(`ריגוש ${rt.ex.toFixed(1)} · עוצמה ${rt.in.toFixed(1)}`,`Excitement ${rt.ex.toFixed(1)} · Intensity ${rt.in.toFixed(1)}`):d.d});}
  for(const o of OBJ.values())if(o.kind==='coaster'&&o.status==='build')items.push({id:'resume:'+o.id,e:'cone',n:_t('המשך: ','Resume: ')+o.name,p:0,s:_t('מסלול שלא הושלם','Unfinished track')});}
 if(cat==='stalls')for(const [k,s] of Object.entries(STALLS))items.push({id:'stall:'+k,e:k,n:s.n,p:s.cost,s:s.price?_t(`${s.price} ₪ ליחידה`,`$${s.price} each`):_t('חינם למבקרים','Free for guests')});
 if(cat==='scen'){const f=TOOL.sfilter||'all';for(const [k,s] of Object.entries(SCEN)){if(f!=='all'&&scenCat(k)!==f)continue;items.push(DECOR[k]?{id:'scen:'+k,th:'scen:'+k,n:s.n,p:s.cost,s:_t('יופי +','Beauty +')+s.b}:{id:'scen:'+k,e:k,n:s.n,p:s.cost,s:_t('יופי +','Beauty +')+s.b});}}
 items.forEach((it,n)=>{it.lk=isLocked(it.id);it.o=n;});items.sort((a,b)=>(a.lk-b.lk)||(a.lk&&b.lk?itemTier(a.id)-itemTier(b.id):0)||a.o-b.o);
 {const old=$('pal').querySelector('.unl');if(old)old.remove();const st=unlockStrip(cat);if(st)$('pal').insertBefore(st,el);}
 for(const it of items){const b=document.createElement('button');b.className='it';b.dataset.id=it.id;b.innerHTML='<div class="e"></div><div class="n"></div><div class="p"></div><div class="s"></div>';
  {const ee=b.querySelector('.e');if(it.th){ee.dataset.th=it.th;if(THUMB[it.th]){ee.innerHTML='<img src="'+THUMB[it.th]+'" alt="">';ee.dataset.done='1';}else ee.innerHTML=ICON[it.th.startsWith('scen')?'scen':'rides'];}else ee.innerHTML=ICON[it.e]||'';}b.querySelector('.n').textContent=it.n;b.querySelector('.p').textContent=it.p?money(it.p):'';b.querySelector('.s').textContent=it.s;if(it.p&&!canAfford(it.p))b.classList.add('dis');
  if(it.lk){const t=itemTier(it.id);b.classList.add('lock');b.querySelector('.p').textContent=_t('🔒 נעול','🔒 Locked');b.querySelector('.s').textContent=_t('נפתח בהכנסות של '+money(UNLOCK[t]),'Unlocks at '+money(UNLOCK[t])+' earned');b.title=lockMsg(it.id).slice(3);}
  if(!it.lk&&S.fresh&&S.fresh.includes(it.id)){const bd=document.createElement('span');bd.className='badge';bd.textContent=_t('חדש!','New!');b.appendChild(bd);}
  b.onclick=()=>pickItem(it.id);el.appendChild(b);}
 $('pal').hidden=false;fillThumbs($('palItems'));}
function pickItem(id){if(isLocked(id)){sfx('err');toast(lockMsg(id),'bad');return;}if(S.fresh&&S.fresh.includes(id)){S.fresh=S.fresh.filter(x=>x!==id);const bb=[...$('palItems').children].find(x=>x.dataset.id===id),bd=bb&&bb.querySelector('.badge');if(bd)bd.remove();}sfx('click');for(const b of $('palItems').children)b.classList.toggle('on',b.dataset.id===id);pbExit();clearGhost();TOOL.item=id;TOOL.manual=false;
 const [kind,key]=id.split(':');
 if(kind==='tunnel'&&!S.under){setUnder(true);PB.autoUnder=true;}else if(kind!=='tunnel'&&PB.autoUnder){setUnder(false);PB.autoUnder=false;}
 if(kind==='resume'){const o=OBJ.get(+key);if(o)enterBuilder(o);return;}
 if(kind==='ride')TOOL.ghost=makeGhost(RIDES[key].mk());else if(kind==='stall')TOOL.ghost=makeGhost(mkStall(key));else if(kind==='scen')TOOL.ghost=DECOR[key]?makeGhost(mkDecor(key,true)):mkScenGhost(key);
 if(TOOL.ghost){TOOL.ghost.visible=false;scene.add(TOOL.ghost);}
 setHint(HINTS[kind]||'');if(innerWidth<760)closePal();}
function placeGhost(g,x,z,rot,ok,y=0){if(!g)return;g.visible=true;g.position.set(x,y,z);g.rotation.y=rot*Math.PI/2;ghostState(g,ok);}
function autoRotRide(key,i,j,cur){for(let q=0;q<4;q++){const r=(cur+q)%4,[i0,j0]=rideAnchor(key,i,j,r);if(rideOK(key,i0,j0,r)&&nearPath(ti(...rideGate(key,i0,j0,r))))return r;}return cur;}
function autoRotStall(i,j,cur){for(let q=0;q<4;q++){const r=(cur+q)%4,a=i+DIRV[r][0],b=j+DIRV[r][1];if(inB(a,b)&&walk(ti(a,b)))return r;}return cur;}
function hoverAt(cx,cy){const p=groundAt(cx,cy);if(!p){hl.visible=hl2.visible=hl3.visible=false;return null;}TOOL.hover={i:toTile(p.x),j:toTile(p.z)};updateGhost();return TOOL.hover;}
function showHL2(i,j){if(!inB(i,j))return;hl2.visible=true;hl2.position.set(tc(i),.27+CENV[ti(i,j)],tc(j));}
function showHL3(k){if(k<0)return;hl3.visible=true;hl3.position.set(tc(k%N),.27+CENV[k],tc((k/N)|0));}
function updateGhost(force){const h=TOOL.hover;if(!h||B.o||PB.on)return;const {i,j}=h,id=TOOL.item||'',[kind,key]=id.split(':');
 const keyS=`${i},${j},${TOOL.rot},${id},${TOOL.cat},${S.money>0}`;if(!force&&keyS===TOOL.lastKey)return;TOOL.lastKey=keyS;hl2.visible=hl3.visible=false;
 if(TOOL.cat==='bull'){if(!inB(i,j)){hl.visible=false;return;}const t=G.type[ti(i,j)],ok=t!==TY.GRASS&&t!==TY.PARK||TRK[ti(i,j)].length>0||elsAt(ti(i,j)).length>0;setHL(i,j,1,1,false);hl.material.color.setHex(ok?0xff7a3d:0x9a9a9a);return;}
 if(!id||!inB(i,j)){hl.visible=false;if(TOOL.ghost)TOOL.ghost.visible=false;return;}
 const k=ti(i,j);
 if(id==='land'){const p=plotOf(k);setHL(plotI0(p),plotJ0(p),PLOT,PLOT,plotBuyable(p)&&canAfford(plotPrice()),.3);return;}
 if(kind==='hill'){const it=HILL_ITEMS[key];if(it.r){setHL(i-it.r,j-it.r,2*it.r+1,2*it.r+1,canAfford(it.p),.3);return;}
  const nh=key==='up'?G.h[k]+1:key==='down'?G.h[k]-1:0;setHL(i,j,1,1,nh>=0&&nh<=HMAX&&nh!==G.h[k]&&!hillErr(k,nh),CENV[k]+.3);return;}
 if(kind==='path'){const pv=paveIdx(key);setHL(i,j,1,1,canPath(k)||canRepave(k,pv)||G.type[k]===TY.QUEUE);return;}
 if(kind==='queue'){setHL(i,j,1,1,canQueue(k)||G.type[k]===TY.QUEUE);return;}
 if(kind==='pond'){setHL(i,j,1,1,canWater(k));return;}if(kind==='bridge'||kind==='tunnel'){setHL(i,j,1,1,walk(k)||elsAt(k).length>0||G.type[k]===TY.GRASS||G.type[k]===TY.SCEN);return;}
 if(kind==='add'){setHL(i,j,1,1,canAdd(k));return;}
 if(kind==='scen'){const ok=canScen(k,key);setHL(i,j,1,1,ok);placeGhost(TOOL.ghost,tc(i),tc(j),DECOR[key]?TOOL.rot:0,ok,CENV[k]);return;}
 if(kind==='stall'){if(!TOOL.manual)TOOL.rot=autoRotStall(i,j,TOOL.rot);const ok=tilesFree(i,j,1,1);setHL(i,j,1,1,ok);placeGhost(TOOL.ghost,tc(i),tc(j),TOOL.rot,ok);showHL2(i+DIRV[TOOL.rot][0],j+DIRV[TOOL.rot][1]);return;}
 if(kind==='ride'){if(!TOOL.manual)TOOL.rot=autoRotRide(key,i,j,TOOL.rot);const [i0,j0,w,h]=rideAnchor(key,i,j,TOOL.rot),ok=rideOK(key,i0,j0,TOOL.rot);setHL(i0,j0,w,h,ok);placeGhost(TOOL.ghost,tc(i0)+(w-1)*T/2,tc(j0)+(h-1)*T/2,TOOL.rot,ok,inB(i0,j0)&&inB(i0+w-1,j0+h-1)?rideStage(i0,j0,w,h):0);showHL2(...rideGate(key,i0,j0,TOOL.rot));if(ok)showHL3(rideExitTile(key,i0,j0,TOOL.rot));TOOL.place={i0,j0,w,h,ok};return;}
 if(kind==='station'||kind==='design'){const d=TOOL.rot,f=DIRV[d],si=i-f[0],sj=j-f[1];let gens,ok;
  if(kind==='station'){const info=stationInfo(si,sj,d);ok=stationOK(info);let st=info.st;gens=[];for(let q=0;q<3;q++){const g=pieceGen(st,{t:'S',p1:0});gens.push({gen:g});st=g.end;}showHL2(...info.gate);}
  else{const D=genDesign(si,sj,d,DESIGNS[key].code);ok=designOK(D)&&canAfford(designCost(key));gens=D?D.gens:[];if(D)showHL2(...D.info.gate);}
  hl.visible=false;TOOL.ghostTrack=gens.length?ghostTrack(gens,ok,TOOL.ghostTrack):null;TOOL.place={si,sj,ok};}}
function noMoney(){sfx('err');toast(_t('💰 אין מספיק כסף בקופה','💰 Not enough cash'),'bad');}
function landClick(k){const p=plotOf(k);if(plotOwned(p)){sfx('err');toast(_t('החלקה הזאת כבר שלכם','You already own this plot'),'bad');return;}if(!plotBuyable(p)){sfx('err');toast(_t('אפשר לקנות רק חלקה שצמודה לשטח שלכם','You can only buy a plot that borders your land'),'bad');return;}const c=plotPrice();if(!canAfford(c))return noMoney();
 showModal(_t('🏗️ קניית שטח','🏗️ Buy Land'),_t(`לקנות חלקה של 32×32 מ׳ ב־${money(c)}? אחרי הקנייה אפשר לבנות עליה הכול.`,`Buy a 32×32 m plot for ${money(c)}? Once it's yours, you can build anything on it.`),[[_t('קנייה','Buy'),()=>{const e=buyPlot(p);if(e){sfx('err');toast(e,'bad');return;}sfx('done');toast(_t('🏗️ השטח החדש שלכם — אפשר לבנות עליו!','🏗️ The new land is yours — start building!'),'good');TOOL.lastKey='';if(landFull()){TOOL.item=null;hl.visible=false;setHint('');}if(!$('pal').hidden&&TOOL.cat==='hills')openPal('hills');updateGhost(true);}],[_t('ביטול','Cancel'),null,'']]);}
function askDemolish(o){showModal(_t('להרוס?','Demolish?'),_t(`להרוס את ${o.name}? תקבלו בחזרה חצי מעלות הבנייה.`,`Demolish ${o.name}? You'll get back half of the building cost.`),[[_t('כן, להרוס','Yes, demolish'),()=>{removeObj(o);sfx('bull');if(INFO&&INFO.id===o.id)closeInfo();TOOL.lastKey='';},'warn'],[_t('ביטול','Cancel'),null,'']]);}
function applyAt(i,j,drag){if(!inB(i,j))return;const k=ti(i,j),id=TOOL.item||'',[kind,key]=id.split(':');
 if(TOOL.cat==='bull'){const r=bulldozeTile(k);if(r==='ok'){sfx('bull');TOOL.lastKey='';updateGhost();}else if(r&&!drag)askDemolish(r);else if(!G.land[k]&&!drag){sfx('err');toast(LAND_ERR,'bad');}return;}
 if(id==='land'){if(!drag)landClick(k);return;}
 if(id&&kind!=='resume'&&!G.land[k]){if(!drag){sfx('err');toast(LAND_ERR,'bad');}return;}
 if(kind==='hill'){const it=HILL_ITEMS[key];
  if(it.r){if(drag)return;if(!canAfford(it.p))return noMoney();const r=stampHill(i,j,it.r,it.peak);if(r.n)sfx('build');else{sfx('err');if(r.err)toast(r.err,'bad');}TOOL.lastKey='';updateGhost(true);return;}
  const nh=key==='up'?G.h[k]+1:key==='down'?G.h[k]-1:0;if(nh<0||nh>HMAX||nh===G.h[k]){if(!drag)sfx('err');return;}
  const e=setHill(k,nh);if(e){if(!drag){sfx('err');toast(e,'bad');}}else sfx('build');TOOL.lastKey='';updateGhost(true);return;}
 if(kind==='queue'){if(G.type[k]===TY.QUEUE){TOOL.lastKey='';return;}if(setQueue(k))sfx('build');else if(!drag&&canQueue(k))noMoney();else if(!drag)sfx('err');TOOL.lastKey='';return;}
 if(kind==='path'&&G.type[k]===TY.QUEUE){const pv=paveIdx(key);if(!canAfford(PAVES[pv].cost)){if(!drag)noMoney();return;}spend(PAVES[pv].cost,'build');G.type[k]=TY.PATH;G.pv[k]=pv;S.dirtyPaths=true;invalidateDF();sfx('build');TOOL.lastKey='';return;}
 if(kind==='path'){const pv=paveIdx(key);if(G.type[k]===TY.PATH&&!G.wet[k]){if(G.pv[k]!==pv){if(repave(k,pv))sfx('build');else if(!drag)noMoney();}TOOL.lastKey='';return;}
  if(setPath(k,false,pv))sfx('build');else if(!drag&&!canAfford(pathCost(k,pv)))noMoney();else if(!drag)sfx('err');TOOL.lastKey='';return;}
 if(kind==='pond'){if(setWater(k))sfx('build');else if(!drag)sfx('err');TOOL.lastKey='';return;}
 if(kind==='bridge'||kind==='tunnel'){if(!drag)pbStart(k);return;}
 if(kind==='add'){if(setAdd(k,key))sfx('build');else if(!drag)sfx('err');return;}
 if(kind==='scen'){if(setScen(k,key,false,DECOR[key]?TOOL.rot:undefined))sfx('build');else if(!drag)sfx('err');TOOL.lastKey='';return;}
 if(drag)return;updateGhost(true);
 if(kind==='stall'){if(!tilesFree(i,j,1,1)){sfx('err');return;}if(!canAfford(STALLS[key].cost))return noMoney();const o=placeStall(key,i,j,TOOL.rot);sfx('build');if(o.front<0||!walk(o.front))toast(_t(`${o.name} לא פונה לשביל — המבקרים לא יגיעו אליו`,`${o.name} doesn't face a path — guests can't reach it`),'bad',o);TOOL.lastKey='';return;}
 if(kind==='ride'){const pl=TOOL.place;if(!pl||!pl.ok){sfx('err');if(pl&&!landFree(pl.i0,pl.j0,pl.w,pl.h))toast(LAND_ERR,'bad');return;}if(!canAfford(RIDES[key].cost))return noMoney();const o=placeRide(key,pl.i0,pl.j0,TOOL.rot);sfx('build');
  if(rideLinked(o))toast(_t(`🎉 ${o.name} נפתח למבקרים! כדאי לבנות לו שביל תור`,`🎉 ${o.name} is open to guests! Build it a queue line`),'good',o);else toast(_t(`חברו שביל או שביל תור לכניסה של ${o.name} (המשבצת עם השער)`,`Connect a path or queue line to the entrance of ${o.name} (the tile with the gate)`),'bad',o);TOOL.lastKey='';return;}
 if(kind==='station'){const pl=TOOL.place;if(!pl||!pl.ok){sfx('err');return;}if(!canAfford(500))return noMoney();spend(500,'build');const o=newCoaster(pl.si,pl.sj,TOOL.rot);o.cost=500;sfx('build');enterBuilder(o);return;}
 if(kind==='design'){const pl=TOOL.place;if(!pl||!pl.ok){sfx('err');if(!canAfford(designCost(key)))noMoney();return;}const o=buildDesign(key,pl.si,pl.sj,TOOL.rot);if(!o){sfx('err');return;}sfx('done');
  toast(_t(`🎢 ${o.name} מוכנה! ריגוש ${o.rt?o.rt.ex.toFixed(1):'?'}`,`🎢 ${o.name} is ready! Excitement ${o.rt?o.rt.ex.toFixed(1):'?'}`),'good',o);if(!nearPath(o.gate))toast(_t(`חברו שביל לכניסה של ${o.name}`,`Connect a path to the entrance of ${o.name}`),'bad',o);clearGhost();updateGhost(true);}}

/* ================= coaster builder ================= */
const B={o:null,curve:'S',p1:0,loop:false,chain:false,brake:false,ghost:null,err:''};
function enterBuilder(o){closePal();clearGhost();closeInfo();B.o=o;B.curve='S';B.p1=o.end.p;B.loop=false;B.chain=false;B.brake=false;TOOL.cat='build';TOOL.item=null;gridLines.visible=true;
 for(const b of document.querySelectorAll('.tb'))b.classList.toggle('on',b.dataset.cat==='coaster');
 CAM.x=o.end.x;CAM.z=o.end.z;CAM.distT=Math.min(CAM.distT,85);setHint(_t('בנו חלק אחרי חלק וסגרו את המעגל בחזרה אל התחנה · Enter בנייה · Backspace מחיקה','Build piece by piece and close the loop back at the station · Enter build · Backspace delete'));updBuildGhost();renderBuilder();$('builder').hidden=false;}
function exitBuilder(silent){const o=B.o;B.o=null;if(B.ghost){scene.remove(B.ghost);B.ghost=null;}endMarker.visible=false;$('builder').hidden=true;
 if(!silent){TOOL.cat='select';for(const b of document.querySelectorAll('.tb'))b.classList.toggle('on',b.dataset.cat==='select');gridLines.visible=false;setHint('');if(o&&OBJ.has(o.id))showInfo({type:'obj',id:o.id});}}
function curPiece(){const p=B.o.end.p;if(B.loop)return {t:'O',p1:0,side:B.curve==='L'?-1:1};if(B.curve!=='S')return {t:B.curve,p1:p,chain:B.chain&&p>=0};return {t:'S',p1:B.p1,chain:B.chain&&B.p1>=0&&p>=0,brake:B.brake&&B.p1===0&&p===0};}
function updBuildGhost(){const o=B.o;if(!o)return;if(B.ghost){scene.remove(B.ghost);B.ghost=null;}
 if(o.complete){endMarker.visible=false;B.err='';return;}
 const pc=curPiece();let err='';let gen=null;if(!pieceAllowed(o.end,pc))err=_t('החלק הזה לא מתחבר לשיפוע הנוכחי',"This piece doesn't fit the current slope");else{gen=pieceGen(o.end,pc);err=checkPiece(o,gen);if(!err&&!canAfford(pieceCost(pc)))err=_t('אין מספיק כסף בקופה','Not enough cash');}
 B.err=err;if(gen)B.ghost=ghostTrack([{gen,chain:pc.chain,brake:pc.brake}],!err,null);
 const e=o.end;endMarker.visible=true;endMarker.position.set(e.x,e.h*QH+BASEY+1.4,e.z);endMarker.rotation.y=e.d*Math.PI/2;}
const SLOPE_SVG={'-2':'4,3 26,18','-1':'3,7 27,14','0':'3,10.5 27,10.5','1':'3,14 27,7','2':'4,18 26,3'};
function renderBuilder(){const o=B.o;if(!o)return;const el=$('builder'),p=o.end.p,e=o.end;
 const pb=(act,v,label,icon,on,dis)=>`<button class="pb${on?' on':''}" data-act="${act}" data-v="${v}"${dis?' disabled':''}>${icon}<span>${label}</span></button>`;
 const svg=v=>`<svg viewBox="0 0 30 21"><polyline points="${SLOPE_SVG[v]}" fill="none" stroke="#2a2140" stroke-width="3" stroke-linecap="round"/></svg>`;
 let h=`<button class="x" data-act="exit" title="${_t('סגירה','Close')}">✕</button><h3 class="t"><span class="ti">${ICON.coaster}</span><span id="bName"></span></h3>`;
 if(o.complete&&!o.err){const r=o.rt;h+=`<div class="sub">${_t('המסלול נסגר — רכבת ההרים מוכנה!','The track is complete — the coaster is ready!')}</div><div class="big3"><div><b>${r.ex.toFixed(2)}</b><small>${_t('ריגוש','Excitement')}</small></div><div><b>${r.in.toFixed(2)}</b><small>${_t('עוצמה','Intensity')}</small></div><div><b>${r.na.toFixed(2)}</b><small>${_t('בחילה','Nausea')}</small></div></div>
  <div class="row"><span>${_t('מהירות מרבית','Top speed')}</span><b>${Math.round(o.stats.maxV*3.6)} ${_t('קמ״ש','km/h')}</b></div><div class="row"><span>${_t('אורך המסלול','Track length')}</span><b>${Math.round(o.stats.len)} ${_t('מ׳','m')}</b></div><div class="row"><span>${_t('זמן נסיעה','Ride time')}</span><b>${Math.round(o.stats.time)} ${_t('שנ׳','s')}</b></div>
  <div class="btns"><button class="btn pri" data-act="exit">${_t('סיום ✓','Done ✓')}</button><button class="btn" data-act="undo">⌫ ${_t('עריכה (מחק אחרון)','Edit (delete last)')}</button></div>`;}
 else if(o.complete){h+=`<div class="sub">${_t('המסלול סגור, אבל יש בעיה:','The track is closed, but there is a problem:')}</div><div id="bMsg" class="err">${o.err}</div><div class="btns"><button class="btn" data-act="undo">⌫ ${_t('מחק את החלק האחרון','Delete the last piece')}</button></div>`;}
 else{const cost=pieceCost(curPiece());
  h+=`<div class="sub">${o.pieces.length-3} ${_t('חלקים','pieces')} · ${_t('גובה','height')} ${(e.h*QH).toFixed(1)} ${_t('מ׳','m')} · ${[_t('תלול למטה','steep down'),_t('בירידה','going down'),_t('מישורי','level'),_t('בעלייה','going up'),_t('תלול למעלה','steep up')][p+2]}</div>
  <div class="lab2">${_t('כיוון','Direction')}</div><div class="bgrid g3">${pb('curve','L',_t('שמאלה','Left'),`<span class="e">${ICON.turnL}</span>`,B.curve==='L',Math.abs(p)>1)}${pb('curve','S',_t('ישר','Straight'),`<span class="e">${ICON.straight}</span>`,B.curve==='S',false)}${pb('curve','R',_t('ימינה','Right'),`<span class="e">${ICON.turnR}</span>`,B.curve==='R',Math.abs(p)>1)}</div>
  <div class="lab2">${_t('שיפוע בסוף החלק','Slope at the end')}</div><div class="bgrid g5">${[-2,-1,0,1,2].map(v=>pb('slope',v,[_t('צלילה','Dive'),_t('ירידה','Down'),_t('מישור','Level'),_t('עלייה','Up'),_t('טיפוס','Climb')][v+2],svg(v),B.loop?v===0:B.curve!=='S'?v===p:v===B.p1,B.loop||B.curve!=='S'||Math.abs(v-p)>1)).join('')}</div>
  <div class="lab2">${_t('מיוחד','Special')}</div><div class="bgrid g3">${pb('loop',1,_t('לולאה','Loop'),`<span class="e">${ICON.loop}</span>`,B.loop,p!==0)}${pb('chain',1,_t('שרשרת מעלית','Chain lift'),`<span class="e">${ICON.chain}</span>`,B.chain&&!B.loop,B.loop||p<0||(B.curve==='S'&&B.p1<0))}${pb('brake',1,_t('בלמים','Brakes'),`<span class="e">${ICON.brake}</span>`,B.brake&&!B.loop&&B.curve==='S',B.loop||B.curve!=='S'||B.p1!==0||p!==0)}</div>
  <div id="bMsg" class="${B.err?'err':''}">${B.err||_t('החלק מוכן לבנייה','Ready to build this piece')}</div>
  <div class="btns"><button class="btn pri" data-act="build"${B.err?' disabled':''}>✓ ${_t('בנה חלק','Build piece')} · ${money(cost)}</button><button class="btn" data-act="undo"${o.pieces.length<=3?' disabled':''}>⌫ ${_t('מחק אחרון','Delete last')}</button></div>
  <div class="sec"><div class="h">${_t('הדרך חזרה לתחנה','Way back to the station')}</div><div class="sub" style="margin:0">${navText(o)}</div></div>
  <div class="sub" style="margin-top:8px">${_t('טיפ: בעלייה השרשרת נדלקת לבד, ואם הרכבת עדיין נתקעת כשהמסלול נסגר, תתווסף שרשרת אוטומטית במקום הבעייתי. לפני התחנה כדאי בלמים כדי שהפניות האחרונות לא יהיו חזקות מדי.',"Tip: the chain lift switches on by itself on climbs, and if the train still gets stuck when the track is closed, a chain is added automatically at the trouble spot. Put brakes before the station so the last turns aren't too strong.")}</div>`;}
 el.innerHTML=h;$('bName').textContent=o.name;}
function navText(o){const e=o.end,s=o.start,f=DIRV[e.d],r=[-f[1],f[0]],dx=s.x-e.x,dz=s.z-e.z,fw=Math.round((dx*f[0]+dz*f[1])/T*2)/2,rt=Math.round((dx*r[0]+dz*r[1])/T*2)/2,dh=-e.h*QH,rel=(s.d-e.d+4)%4;
 const a=[];a.push(fw>0?_t(`${fw} קדימה`,`${fw} ahead`):fw<0?_t(`${-fw} אחורה`,`${-fw} behind`):_t('אותו עומק','alongside'));a.push(rt>0?_t(`${rt} ימינה`,`${rt} right`):rt<0?_t(`${-rt} שמאלה`,`${-rt} left`):_t('באותו קו','in line'));a.push(dh<0?_t(`↓ ${(-dh).toFixed(1)} מ׳`,`↓ ${(-dh).toFixed(1)} m`):_t('בגובה הקרקע','at ground level'));
 a.push([_t('כיוון התחנה ✓','facing the station ✓'),_t('צריך לפנות שמאלה','turn left'),_t('צריך להסתובב','turn around'),_t('צריך לפנות ימינה','turn right')][rel]);return a.join(' · ');}
function buildPiece(){if(!B.o)return;const o=B.o,err=tryAddPiece(o,curPiece());if(err){sfx('err');B.err=err;renderBuilder();return;}
 sfx('build');if(o.complete){if(o.err){sfx('bad');}else{sfx('done');toast(_t(`🎢 ${o.name} מוכנה! ריגוש ${o.rt.ex.toFixed(1)}`,`🎢 ${o.name} is ready! Excitement ${o.rt.ex.toFixed(1)}`),'good',o);if(o.autoChain)toast(_t(`🔗 הוספתי שרשרת מעלית ל-${o.autoChain} חלקים בעלייה, כדי שהרכבת לא תיתקע`,`🔗 Added a chain lift to ${o.autoChain} climbing pieces so the train won't get stuck`),'good',o);if(!nearPath(o.gate))toast(_t(`חברו שביל לכניסה של ${o.name}`,`Connect a path to the entrance of ${o.name}`),'bad',o);}}
 const p=o.end.p;if(Math.abs(B.p1-p)>1)B.p1=p;if(B.curve!=='S'&&Math.abs(p)>1)B.curve='S';if(B.loop&&p!==0)B.loop=false;if(B.p1<0||p<0)B.chain=false;
 updBuildGhost();renderBuilder();}
function undoPiece(){if(!B.o)return;if(removeLastPiece(B.o)){sfx('bull');B.p1=B.o.end.p;}else sfx('err');updBuildGhost();renderBuilder();}
$('builder').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled||!B.o)return;const a=b.dataset.act,v=b.dataset.v;sfx('click');
 if(a==='exit'){exitBuilder();return;}if(a==='build'){buildPiece();return;}if(a==='undo'){undoPiece();return;}
 if(a==='curve'){B.curve=v;if(v!=='S')B.brake=false;}else if(a==='slope'){B.p1=+v;if(+v>0){B.chain=true;B.brake=false;}}else if(a==='loop'){B.loop=!B.loop;}else if(a==='chain'){B.chain=!B.chain;if(B.chain)B.brake=false;}else if(a==='brake'){B.brake=!B.brake;if(B.brake)B.chain=false;}
 updBuildGhost();renderBuilder();});

/* ================= bridge & tunnel builder ================= */
// A cursor stands on the end of the last piece (tile k, node n), facing d, at level h.
// Each button lays one piece on the next tile: straight, up a level, or down a level. Turns only change the heading.
const PB={on:false,k:-1,n:-1,h:0,d:0,hist:[],msg:'',autoUnder:false};
const _lp=new THREE.Plane(new THREE.Vector3(0,1,0),0),_lh=new THREE.Vector3();
function tileAtY(cx,cy,y){ndc.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(ndc,camera);_lp.constant=-y;if(!ray.ray.intersectPlane(_lp,_lh))return -1;const i=toTile(_lh.x),j=toTile(_lh.z);return inB(i,j)?ti(i,j):-1;}
// the piece under the pointer: bridges first (they are on top), then tunnels when they can be seen, then the ground
function pickNode(cx,cy){for(let lv=LVMAX;lv>=1;lv--){const k=tileAtY(cx,cy,lv*LV);if(k<0)continue;if(PE[nodeOf(k,lv)])return nodeOf(k,lv);if(PE[nodeOf(k,lv-1)]>=2)return nodeOf(k,lv-1);}
 if(S.under)for(let lv=-1;lv>=LVMIN;lv--){const k=tileAtY(cx,cy,lv*LV);if(k>=0&&PE[nodeOf(k,lv)])return nodeOf(k,lv);}
 return tileAtY(cx,cy,0);}
function camDir(){const fx=-Math.sin(CAM.yaw),fz=-Math.cos(CAM.yaw);let b=0,bv=-9;for(let d=0;d<4;d++){const v=DIRV[d][0]*fx+DIRV[d][1]*fz;if(v>bv){bv=v;b=d;}}return b;}
function pbStart(n){if(n===undefined||n<0)return;const k=n%NN,i=k%N,j=(k/N)|0,tunnel=(TOOL.item||'')==='tunnel';
 let cands=[];if(walk(k))cands.push(k);for(const [lv] of elsAt(k))cands.push(nodeOf(k,lv));
 cands.sort((a,b)=>tunnel?nLv(a)-nLv(b):nLv(b)-nLv(a));if(pcode(n))cands=[n,...cands.filter(m=>m!==n)];
 const cd=camDir(),order=[cd,(cd+1)%4,(cd+3)%4,(cd+2)%4];let best=null;
 for(const m of cands){const c=pcode(m),lv=nLv(m);for(const d of order){const h=exitH(c,lv,d);if(h<-90)continue;const a=i+DIRV[d][0],b=j+DIRV[d][1];if(!inB(a,b)||linkAt(b*N+a,h,(d+2)%4)>=0)continue;best={n:m,d,h};break;}if(best)break;}
 if(!best&&cands.length){const m=cands[0],c=pcode(m),lv=nLv(m);for(const d of order){const h=exitH(c,lv,d);if(h>-90){best={n:m,d,h};break;}}}
 if(!best){if(G.type[k]!==TY.GRASS&&G.type[k]!==TY.SCEN){sfx('err');toast(_t('התחילו מקצה של שביל, גשר או מנהרה — או ממשטח דשא','Start from the end of a path, bridge or tunnel — or from grass'),'bad');return;}best={n:-1,d:cd,h:0};}
 closePal();closeInfo();Object.assign(PB,{on:true,k,n:best.n,d:best.d,h:best.h,hist:[],msg:best.n<0?_t('התחלתם מהדשא — זכרו לחבר את הדרך לשביל','You started on grass — remember to connect it to a path'):''});gridLines.visible=true;CAM.x=tc(i);CAM.z=tc(j);CAM.follow=null;CAM.distT=Math.min(CAM.distT,70);
 if(PB.h<0&&!S.under){setUnder(true);PB.autoUnder=true;}pbMountView();
 setHint(_t('בונים חלק אחרי חלק · Backspace מחיקה · Esc סיום','Build piece by piece · Backspace delete · Esc finish'));sfx('click');pbView();renderPB();$('builder').hidden=false;}
function pbPlan(act){const i=PB.k%N,j=(PB.k/N)|0,d=PB.d,a=i+DIRV[d][0],b=j+DIRV[d][1];if(!inB(a,b))return {err:_t('כאן נגמר הפארק','The park ends here')};
 const k2=b*N+a,h=PB.h,lv=act==='D'?h-1:h,c=act==='S'?1:act==='U'?2+d:2+(d+2)%4,h2=act==='S'?h:act==='U'?h+1:h-1;
 if(lv<LVMIN)return {err:_t(`עמוק מדי — עד ${-LVMIN*LV} מ׳ מתחת לאדמה`,`Too deep — at most ${-LVMIN*LV} m underground`)};if(pTop(lv,c)>LVMAX)return {err:_t(`גבוה מדי — עד ${LVMAX*LV} מ׳`,`Too high — at most ${LVMAX*LV} m`)};
 const n2=nodeOf(k2,lv),cur=pcode(n2),base={k2,n2,lv,c,h2};
 if(cur===c)return {...base,join:true,cost:0};
 if(cur)return {err:_t('יש שם כבר חלק אחר',"There's already another piece there")};
 if(lv===0&&c===1){if(!canPath(k2))return {err:TRK[k2].some(e=>e.lo<3)?_t('מסילה של רכבת הרים חוסמת את הדרך','A coaster track is in the way'):elsAt(k2).some(([l])=>l===1)?_t('גשר נמוך מעל המשבצת — אין מקום לשביל','A low bridge is above this tile — no room for a path'):_t('השטח תפוס — אי אפשר לסלול כאן',"This spot is taken — can't build a path here")};return {...base,kind:'path',cost:pathCost(k2)};}
 const err=elErr(k2,lv,c);return err?{err}:{...base,kind:'el',cost:elCost(lv)};}
const pbInMount=()=>PB.h>0&&PB.n>=0&&elBuried(PB.k,nLv(PB.n),pcode(PB.n));
// while building a bridge through a mountain, see through it; switch back once the bridge comes out
function pbMountView(){if((TOOL.item||'').split(':')[0]!=='bridge')return;const m=pbInMount();if(m&&!S.under){setUnder(true);PB.autoUnder=true;}else if(!m&&PB.h>=0&&PB.autoUnder&&S.under){setUnder(false);PB.autoUnder=false;}}
function pbDo(act){if(!PB.on)return;const p=pbPlan(act);if(p.err){sfx('err');PB.msg=p.err;renderPB();return;}
 if(!p.join&&!canAfford(p.cost)){noMoney();return;}
 const k=p.k2,rec={prev:{k:PB.k,n:PB.n,h:PB.h,d:PB.d},kind:p.join?'move':p.kind,n:p.n2,k,cost:p.cost,ptype:G.type[k],pscen:G.scen[k],prot:G.rot[k],padd:G.add[k]};
 if(rec.kind==='path'&&!setPath(k)){sfx('err');return;}
 if(rec.kind==='el'){const e=placeEl(k,p.lv,p.c);if(e){sfx('err');PB.msg=e;renderPB();return;}}
 PB.hist.push(rec);PB.k=k;PB.n=p.n2;PB.h=p.h2;PB.msg=p.join?_t('התחברתם לדרך קיימת ✓','Joined an existing path ✓'):'';sfx(p.join?'click':'build');
 if(PB.h<0&&!S.under){setUnder(true);PB.autoUnder=true;}pbMountView();
 pbView();renderPB();}
function pbUndo(){if(!PB.on)return;const r=PB.hist.pop();if(!r){sfx('err');return;}const k=r.k,back=Math.round(r.cost*.75);
 if(r.kind==='el'&&PE[r.n]){removeEl(r.n,back);if(G.type[k]===TY.GRASS&&r.ptype!==TY.GRASS){G.type[k]=r.ptype;G.scen[k]=r.pscen;G.rot[k]=r.prot;G.add[k]=r.padd;}}
 else if(r.kind==='path'&&G.type[k]===TY.PATH){G.type[k]=r.ptype;G.wet[k]=0;G.scen[k]=r.pscen;G.rot[k]=r.prot;G.add[k]=0;G.litter[k]=0;earn(back,'build',true);S.dirtyPaths=S.dirtyScen=S.dirtyLitter=true;invalidateDF();}
 Object.assign(PB,r.prev);PB.msg='';sfx('bull');pbMountView();pbView();renderPB();}
function pbTurn(a){const c=PB.n>=0?pcode(PB.n):1;if(c>=2){sfx('err');return;}PB.d=(PB.d+(a==='L'?1:3))%4;PB.msg='';sfx('click');pbView();renderPB();}
function pbExit(){if(!PB.on)return;PB.on=false;endMarker.visible=false;hl.visible=hl2.visible=false;$('builder').hidden=true;
 const kind=(TOOL.item||'').split(':')[0];if(PB.autoUnder&&kind!=='tunnel'){setUnder(false);PB.autoUnder=false;}
 setHint(HINTS[kind]||'');}
function pbView(){if(!PB.on)return;const i=PB.k%N,j=(PB.k/N)|0,d=PB.d,y=PB.h*LV;{const cx=tc(i),cz=tc(j),dd=Math.hypot(cx-CAM.x,cz-CAM.z);if(dd>CAM.dist*.22){CAM.x+=(cx-CAM.x)*.6;CAM.z+=(cz-CAM.z)*.6;}}
 endMarker.visible=true;endMarker.position.set(tc(i)+DIRV[d][0]*T*.45,y+1.7,tc(j)+DIRV[d][1]*T*.45);endMarker.rotation.y=d*Math.PI/2;
 hl2.visible=true;hl2.position.set(tc(i),(PB.n>=0?nodeY(PB.n):0)+.32,tc(j));
 const a=i+DIRV[d][0],b=j+DIRV[d][1];if(inB(a,b))setHL(a,b,1,1,['S','U','D'].some(x=>!pbPlan(x).err),y+.3);else hl.visible=false;}
function renderPB(){if(!PB.on)return;const h=PB.h,slope=PB.n>=0&&pcode(PB.n)>=2,P={S:pbPlan('S'),U:pbPlan('U'),D:pbPlan('D')};
 const svg=v=>`<svg viewBox="0 0 30 21"><polyline points="${SLOPE_SVG[v]}" fill="none" stroke="#2a2140" stroke-width="3" stroke-linecap="round"/></svg>`;
 const btn=(a,label,v)=>{const p=P[a];return `<button class="pb" data-act="${a}"${p.err?' disabled':''}>${svg(v)}<span>${label}</span><small>${p.err?'—':p.join?_t('חיבור','Join'):money(p.cost)}</small></button>`;};
 const inM=pbInMount(),where=h>0?(inM?_t(`מנהרה בתוך ההר · ${h*LV} מ׳ מעל הקרקע`,`tunnel inside the hill · ${h*LV} m above ground`):_t(`גשר · ${h*LV} מ׳ מעל הקרקע`,`bridge · ${h*LV} m above ground`)):h<0?_t(`מנהרה · ${-h*LV} מ׳ מתחת לאדמה`,`tunnel · ${-h*LV} m underground`):_t('בגובה הקרקע','at ground level');
 const lines=[];if(PB.msg)lines.push(PB.msg);if(slope)lines.push(_t('כדי לפנות, בנו קודם חלק ישר','To turn, build a straight piece first'));for(const [a,l] of [['U',_t('למעלה','Up')],['S',_t('ישר','Straight')],['D',_t('למטה','Down')]])if(P[a].err&&P[a].err!==PB.msg)lines.push(`${l}: ${P[a].err}`);
 $('builder').innerHTML=`<button class="x" data-act="exit" title="${_t('סיום','Finish')}">✕</button><h3 class="t"><span class="ti">${ICON[h<0||inM?'tunnel':'bridge']}</span>${_t('בונה גשרים ומנהרות','Bridge & Tunnel Builder')}</h3>
  <div class="sub">${_t('עכשיו:','Now:')} ${where}</div>
  <div class="lab2">${_t('בנייה קדימה','Build forward')}</div><div class="bgrid g3">${btn('D',_t('למטה','Down'),'-1')}${btn('S',_t('ישר','Straight'),'0')}${btn('U',_t('למעלה','Up'),'1')}</div>
  <div class="lab2">${_t('פנייה','Turn')}</div><div class="bgrid g2">${['L','R'].map(a=>`<button class="pb" data-act="${a}"${slope?' disabled':''}><span class="e">${ICON[a==='L'?'turnL':'turnR']}</span><span>${a==='L'?_t('שמאלה','Left'):_t('ימינה','Right')}</span></button>`).join('')}</div>
  <div id="bMsg" class="${['S','U','D'].every(a=>P[a].err)?'err':''}" style="font-size:12.5px">${lines.join('<br>')||_t('בחרו לאן להמשיך','Choose where to go next')}</div>
  <div class="btns"><button class="btn" data-act="undo"${PB.hist.length?'':' disabled'}>⌫ ${_t('מחק אחרון','Delete last')}</button><button class="btn${S.under?' y':''}" data-act="under"><span class="si">${ICON.under}</span> ${_t('מתחת לאדמה','Underground')}</button><button class="btn pri" data-act="exit">${_t('סיום ✓','Done ✓')}</button></div>
  <div class="sub" style="margin-top:8px">${_t('טיפ: כדי לעבור מעל שביל צריך 4 מ׳ — שתי עליות. מנהרה עוברת מתחת לכל דבר: שבילים, מתקנים ורכבות הרים.','Tip: to pass over a path you need 4 m — two climbs. A tunnel goes under everything: paths, rides and roller coasters.')}</div>`;}
$('builder').addEventListener('click',e=>{if(!PB.on)return;const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const a=b.dataset.act;
 if(a==='exit'){sfx('click');pbExit();return;}if(a==='undo'){pbUndo();return;}
 if(a==='under'){sfx('click');setUnder(!S.under);PB.autoUnder=false;renderPB();return;}
 if(a==='L'||a==='R'){pbTurn(a);return;}pbDo(a);});

/* ================= info windows ================= */
let INFO=null;
const MOOD=h=>h>80?'😄':h>60?'🙂':h>40?'😐':h>20?'🙁':'😠';
const STATUS={open:[_t('פתוח','Open'),'g'],closed:[_t('סגור','Closed'),'y'],broken:[_t('מקולקל','Broken down'),'r'],build:[_t('בבנייה','Building'),'b'],test:[_t('ריצת ניסיון','Test run'),'b']};
const SICON={clean:'staff',mech:'wrench',guard:'guard',mascot:'mascot'};
function workerStatus(s){if(s.role==='clean')return s.state==='work'?(G.brk[s.k0]?_t('מתקן מה שנשבר','Fixing something broken'):_t('מנקה את השביל','Sweeping the path')):s.target>=0?_t('בדרך לנקות','On the way to clean'):_t('מסייר בפארק','Patrolling the park');
 if(s.role==='mech'){const o=OBJ.get(s.fix||s.insp);return s.state==='work'?(s.fix?_t('מתקן את ','Fixing ')+(o?o.name:_t('המתקן','the ride')):_t('בודק את ','Inspecting ')+(o?o.name:_t('המתקן','the ride'))):s.fix?_t('בדרך לתקן את ','On the way to fix ')+(o?o.name:_t('המתקן','the ride')):s.insp?_t('בדרך לבדוק את ','On the way to inspect ')+(o?o.name:_t('המתקן','the ride')):_t('מחכה לעבודה','Waiting for work');}
 if(s.role==='mascot')return s.state==='work'?_t('מופיע מול הקהל','Performing for the crowd'):s.target>=0?_t('בדרך אל התור','Heading to a queue'):_t('מסתובב ומשמח','Wandering around, cheering guests');return _t('מסייר בפארק','Patrolling the park');}
function closeInfo(){INFO=null;$('info').hidden=true;selRing.visible=false;CAM.follow=null;}
function showInfo(inf){INFO=inf;renderInfo();$('info').hidden=false;}
function bar(label,v,col){return `<div class="bar"><span>${label}</span><div class="b"><i style="width:${clamp(v,0,100)}%;background:${col}"></i></div><span>${Math.round(v)}</span></div>`;}
function guestStatus(g){const o=g.rideId?OBJ.get(g.rideId):null;switch(g.state){case 'enter':return _t('נכנס לפארק','Entering the park');case 'queue':return _t(`עומד בתור ל${o?o.name:''}`,`Queuing for ${o?o.name:''}`);case 'ride':return _t(`רוכב על ${o?o.name:''}`,`Riding ${o?o.name:''}`);case 'act':return g.toilet<5?_t('בשירותים','In the restroom'):_t('קונה בדוכן','Buying at a stall');case 'sit':return _t('נח על ספסל','Resting on a bench');case 'out':return _t('יוצא מהפארק','Leaving the park');case 'gone':return _t('עזב את הפארק','Left the park');}
 if(g.target)return g.target.kind==='exit'?_t('הולך הביתה','Heading home'):g.target.kind==='bench'?_t('מחפש ספסל','Looking for a bench'):_t(`בדרך אל ${g.target.name}`,`Heading to ${g.target.name}`);return _t('מטייל בפארק','Strolling around the park');}
function renderInfo(){const el=$('info');if(!INFO){el.hidden=true;return;}let h='<button class="x" data-act="close" title="'+_t('סגירה','Close')+'">✕</button>';
 if(INFO.type==='obj'){const o=OBJ.get(INFO.id);if(!o){closeInfo();return;}
  if(o.kind==='stall'){const d=o.def;h+=`<h3 class="t"><span class="ti">${ICON[o.type]}</span><span id="iName"></span></h3><div class="sub">${{toilet:_t('שירותים למבקרים','Restrooms for guests'),aid:_t('מבקרים שמרגישים סחרחורת מקבלים כאן טיפול','Guests who feel nauseous get treated here'),atm:_t('מבקרים שנגמר להם הכסף מושכים כאן עוד, ונשארים בפארק','Guests who run out of money withdraw more here and stay in the park')}[d.kind]||_t('דוכן מכירה · ','Stall · ')+d.item}</div>
   ${d.kind==='atm'?'':'<div class="row"><span>'+_t('מחיר','Price')+'</span><span class="stepper"><button data-act="p-">−</button><b id="iPrice"></b><button data-act="p+">+</button></span></div>'}
   <div class="row"><span>${{toilet:_t('ביקורים','Visits'),aid:_t('טיפולים','Treatments'),atm:_t('משיכות','Withdrawals')}[d.kind]||_t('נמכרו','Sold')}</span><b id="iSold"></b></div><div class="row"><span>${_t('הכנסות החודש','Income this month')}</span><b id="iM"></b></div><div class="row"><span>${_t('רווח כולל','Total profit')}</span><b id="iP"></b></div>
   ${o.front<0||!walk(o.front)?'<div class="sub" style="color:var(--red);margin-top:6px"><span class="si">'+ICON.warn+'</span> '+_t('אין שביל מול הקופה — אף אחד לא מגיע','No path at the counter — nobody can get here')+'</div>':''}
   <div class="btns"><button class="btn warn" data-act="demolish">${_t('הריסה','Demolish')}</button></div>`;}
  else{const r=rideRating(o),isC=o.kind==='coaster';h+=`<h3 class="t"><span class="ti">${isC?ICON.coaster:(THUMB['ride:'+o.type]?'<img src="'+THUMB['ride:'+o.type]+'" alt="">':ICON[o.type]||ICON.rides)}</span><span id="iName"></span></h3><div class="sub"><span class="chip" id="iStat"></span> · ${isC?_t('רכבת הרים','Roller coaster'):_t('מתקן','Ride')}${rideLinked(o)?'':o.qDead?' · <span style="color:var(--red)">'+_t('שביל התור לא מגיע לשביל!',"The queue line doesn't reach a path!")+'</span>':' · <span style="color:var(--red)">'+_t('אין שביל לכניסה!','No path to the entrance!')+'</span>'}${o.exit>=0&&rideLinked(o)&&!nearPath(o.exit)?' · <span style="color:var(--red)">'+_t('היציאה לא מחוברת לשביל — ',"The exit isn't connected to a path — ")+(nearPath(o.gate)?_t('יוצאים דרך הכניסה','guests leave through the entrance'):_t('יוצאים בסוף התור','guests leave at the end of the queue'))+'</span>':''}</div>`;
   if(r)h+=`<div class="big3"><div><b>${r.ex.toFixed(2)}</b><small>${_t('ריגוש','Excitement')}</small></div><div><b>${r.in.toFixed(2)}</b><small>${_t('עוצמה','Intensity')}</small></div><div><b>${r.na.toFixed(2)}</b><small>${_t('בחילה','Nausea')}</small></div></div>`;
   if(isC&&o.status==='build')h+=`<div class="sub">${_t('המסלול עוד לא הושלם','The track is not finished yet')}${o.err?': '+o.err:''}.</div><div class="btns"><button class="btn y" data-act="build"><span class="si">${ICON.crane}</span> ${_t('המשך בנייה','Continue building')}</button><button class="btn warn" data-act="demolish">${_t('הריסה','Demolish')}</button></div>`;
   else{h+=`<div class="row"><span>${_t('מחיר כרטיס','Ticket price')}</span><span class="stepper"><button data-act="p-">−</button><b id="iPrice"></b><button data-act="p+">+</button></span></div>
    <div class="row"><span>${_t('בתור עכשיו','In the queue now')}</span><b id="iQ"></b></div>${o.qPts?'':'<div class="sub" style="margin:-2px 0 4px">'+_t('אין שביל תור: רק 10 ממתינים ליד השער. בנו שביל תור בלשונית השבילים','No queue line: only 10 guests can wait at the gate. Build one in the Paths tab')+'</div>'}<div class="row"><span>${_t('רוכבים עד היום','Riders so far')}</span><b id="iR"></b></div><div class="row"><span>${_t('הכנסות החודש','Income this month')}</span><b id="iM"></b></div><div class="row"><span>${_t('הכנסות כולל','Total income')}</span><b id="iI"></b></div><div class="row"><span>${_t('אמינות','Reliability')}</span><b id="iRel"></b></div>
    <div class="row"><span>${_t('בדיקה אחרונה','Last inspection')}</span><b id="iInsp"></b></div><div class="row"><span>${_t('מכונאי בודק כל','Inspection every')}</span><span class="stepper"><button data-act="i-">−</button><b id="iIE"></b><button data-act="i+">+</button></span></div>`;
    if(isC&&o.stats){const s=o.stats;h+=`<div class="sec"><div class="h">${_t('נתוני המסלול','Track stats')}</div><div class="row"><span>${_t('מהירות מרבית','Top speed')}</span><b>${Math.round(s.maxV*3.6)} ${_t('קמ״ש','km/h')}</b></div><div class="row"><span>${_t('כוח G מרבי','Max G-force')}</span><b>${s.maxG.toFixed(2)}</b></div><div class="row"><span>${_t('נפילות · גובה מרבי','Drops · biggest drop')}</span><b>${s.drops} · ${Math.round(s.maxDrop)} ${_t('מ׳','m')}</b></div><div class="row"><span>${_t('היפוכים','Inversions')}</span><b>${s.inv}</b></div><div class="row"><span>${_t('זמן ריחוף','Airtime')}</span><b>${s.air.toFixed(1)} ${_t('שנ׳','s')}</b></div><div class="row"><span>${_t('אורך','Length')}</span><b>${Math.round(s.len)} ${_t('מ׳','m')}</b></div></div>
     <div class="sec"><div class="h">${_t('צבע','Color')}</div><div class="swatches">${COLS.map((c,i)=>`<button data-act="col" data-v="${i}" class="${i===o.col?'on':''}" style="background:${css(c[0])}" title="${_t('צבע','Color')} ${i+1}"></button>`).join('')}</div></div>`;}
    h+=`<div class="btns"><button class="btn" data-act="toggle" id="iTog"></button>${isC?'<button class="btn" data-act="build"><span class="si">'+ICON.blueprint+'</span> '+_t('עריכת מסלול','Edit track')+'</button>':''}<button class="btn warn" data-act="demolish">${_t('הריסה','Demolish')}</button></div>`;}}}
 else if(INFO.type==='guest'){const g=INFO.g;h+=`<h3 class="t"><span id="gMood"></span> <span id="iName"></span></h3><div class="sub" id="gStat"></div><div id="gBars"></div>
  <div class="row"><span>${_t('כסף בכיס','Cash in pocket')}</span><b id="gMoney"></b></div><div class="row"><span>${_t('הוציא בפארק','Spent in the park')}</span><b id="gSpent"></b></div><div class="row"><span>${_t('מתקנים שרכב','Rides taken')}</span><b id="gRides"></b></div><div class="row"><span>${_t('מחזיק','Carrying')}</span><b id="gItems"></b></div><div class="row"><span>${_t('אוהב מתקנים בעוצמה','Likes ride intensity')}</span><b>${g.inMin.toFixed(0)}–${g.inMax.toFixed(0)}</b></div>
  <div class="sec"><div class="h">${_t('מחשבות','Thoughts')}</div><ul class="thoughts" id="gTh"></ul></div><div class="btns"><button class="btn" data-act="follow">${_t('מעקב אחריו (F)','Follow (F)')}</button></div>`;}
 else if(INFO.type==='park'){const c=parkCounts();h+=`<h3 class="t"><span class="ti">${ICON.tent}</span>${_t('הפארק','The Park')}</h3><div class="row"><span>${_t('שם הפארק','Park name')}</span><input id="pName" maxlength="24" style="font:inherit;font-weight:700;border:2px solid var(--line);border-radius:8px;padding:3px 7px;width:150px"></div>
  <div class="row"><span>${_t('הפארק','Park')}</span><button class="btn" data-act="park" id="pOpen" style="padding:3px 10px"></button></div>
  <div class="row"><span>${_t('דמי כניסה','Entry fee')}</span><span class="stepper"><button data-act="e-">−</button><b id="pEntry"></b><button data-act="e+">+</button></span></div>
  <div class="big3"><div><b id="pG"></b><small>${_t('מבקרים','Guests')}</small></div><div><b id="pR"></b><small>${_t('דירוג','Rating')}</small></div><div><b id="pH"></b><small>${_t('שמחה ממוצעת','Avg. happiness')}</small></div></div>
  ${S.sandbox?'':'<div class="sec"><div class="h"><span class="si">'+ICON.trophy+'</span> '+_t('היעד','Goal')+'</div><div class="sub" style="margin:0" id="pGoal"></div></div>'}
  <div class="sec"><div class="h"><span class="si">${ICON.coin}</span> ${_t('כספים (החודש · חודש קודם)','Finances (this month · last month)')}</div><div id="pFin"></div></div>
  ${S.sandbox?'':`<div class="sec"><div class="h">${_t('🏦 הלוואה מהבנק','🏦 Bank loan')}</div><div class="row"><span>${_t('חוב לבנק · ריבית 1% לחודש','Owed to the bank · 1% interest a month')}</span><b id="pLoan"></b></div><div class="btns" style="margin-top:4px"><button class="btn" data-act="loan+">${_t('לקחת','Borrow')} ${money(LOAN_STEP)}</button><button class="btn" data-act="loan-">${_t('להחזיר','Repay')} ${money(LOAN_STEP)}</button></div></div>`}
  <div class="sec"><div class="h">${_t('📣 פרסום','📣 Marketing')}</div>${Object.entries(ADS).map(([k,a])=>`<div class="row"><span>${a.e} ${a.n} <small style="opacity:.7">· ${a.s}</small></span><button class="btn" data-act="ad" data-v="${k}" id="ad_${k}" style="padding:2px 9px;white-space:nowrap"></button></div>`).join('')}</div>
  <div class="sec"><div class="h">${_t('על מה המבקרים חושבים','What guests are thinking')}</div><ul class="thoughts" id="pTh"></ul></div>
  <div class="btns"><button class="btn pri" data-act="save"><span class="si">${ICON.save}</span> ${_t('שמירה','Save')}</button><button class="btn" data-act="menu">${_t('תפריט ראשי','Main menu')}</button></div>`;}
 else if(INFO.type==='worker'){const s=INFO.s;h+=`<h3 class="t"><span class="ti">${ICON[SICON[s.role]]||''}</span><span id="iName"></span></h3><div class="sub">${ROLE[s.role][0]} — ${ROLE[s.role][2]}</div><div class="row"><span>${_t('מה עושה עכשיו','Doing now')}</span><b id="wSt"></b></div>${s.role==='clean'||s.role==='mech'?`<div class="row"><span>${s.role==='clean'?_t('ניקה עד היום','Cleaned so far'):_t('תיקן עד היום','Fixed so far')}</span><b id="wDone"></b></div>`:''}${s.role==='mech'?'<div class="row"><span>'+_t('בדיקות עד היום','Inspections so far')+'</span><b id="wInsp"></b></div>':''}<div class="row"><span>${_t('משכורת','Wage')}</span><b>${money(WAGE[s.role])}${_t(' לחודש','/month')}</b></div><div class="btns"><button class="btn" data-act="wfollow">${_t('מעקב','Follow')}</button><button class="btn warn" data-act="fire" data-v="${s.id}">${_t('פיטורין','Fire')}</button></div>`;}
 else if(INFO.type==='staff'){h+=`<h3 class="t"><span class="ti">${ICON.staff}</span>${_t('הצוות','Staff')}</h3><div class="sub">${Object.values(ROLE).map(r=>`<b>${r[0]}</b>${_t(' ',': ')}${r[2]}.`).join(' ')}</div>
  <div class="btns" style="margin-top:0">${Object.keys(ROLE).map(r=>`<button class="btn pri" data-act="hire" data-v="${r}"><span class="si">${ICON[SICON[r]]||''}</span> ${ROLE[r][0]} · ${money(WAGE[r])}${_t(' לחודש','/month')}</button>`).join('')}</div><div class="sec" id="sList"></div>`;}
 el.innerHTML=h;const nm=el.querySelector('#iName');if(nm)nm.textContent=INFO.type==='worker'?_t(INFO.s.name+' ה'+ROLE[INFO.s.role][0],INFO.s.name+' ('+ROLE[INFO.s.role][0]+')'):INFO.type==='guest'?_t(`${INFO.g.name} (מבקר ${INFO.g.num})`,`${INFO.g.name} (guest #${INFO.g.num})`):OBJ.get(INFO.id)?.name||'';
 const pn=el.querySelector('#pName');if(pn){pn.value=S.name;pn.addEventListener('input',()=>{S.name=pn.value.trim()||_t('הפארק שלי','My Park');$('parkName').textContent=S.name;});pn.addEventListener('change',setParkSign);pn.addEventListener('keydown',e=>e.stopPropagation());}
 refreshInfo();}
const INSP_OPT=[80,160,240,400],INSP_L=[_t('חודש','month'),_t('חודשיים','2 months'),_t('3 חודשים','3 months'),_t('5 חודשים','5 months')];
function refreshInfo(){if(!INFO||$('info').hidden)return;const q=id=>$('info').querySelector('#'+id),set=(id,v)=>{const e=q(id);if(e)e.textContent=v;};
 if(INFO.type==='obj'){const o=OBJ.get(INFO.id);if(!o){closeInfo();return;}
  set('iPrice',o.price?money(o.price):_t('חינם','Free'));set('iM',money(o.mIncome));
  if(o.kind==='stall'){set('iSold',fmt(o.sold));set('iP',money(o.profit));return;}
  const st=STATUS[o.status]||STATUS.open,c=q('iStat');if(c){c.textContent=st[0];c.className='chip '+st[1];}
  set('iQ',_t(`${o.queue.length} מתוך ${qCap(o)} מקומות`,`${o.queue.length} of ${qCap(o)} spots`));{const dd=Math.floor((S.time-(o.insp??S.time))/(MONTH/30));set('iInsp',(dd<1?_t('היום','today'):_t(`לפני ${dd} ימים`,`${dd} days ago`))+(inspOver(o)>1?' ⚠️':''));set('iIE',INSP_L[INSP_OPT.indexOf(o.inspEvery||160)]||_t('חודשיים','2 months'));}set('iR',fmt(o.ridersTotal));set('iI',money(o.income));set('iRel',Math.round(o.rel*100)+'%');const tg=q('iTog');if(tg)tg.textContent=o.status==='open'?_t('סגירת המתקן','Close ride'):o.status==='broken'?_t('ממתין למכונאי…','Waiting for a mechanic…'):_t('פתיחת המתקן','Open ride');}
 else if(INFO.type==='guest'){const g=INFO.g;if(g.state==='gone'){set('gStat',_t('עזב את הפארק 👋','Left the park 👋'));return;}{const gm=q('gMood');if(gm)gm.innerHTML=moodIc(g.happy);}set('gStat',guestStatus(g));
  const bs=q('gBars');if(bs)bs.innerHTML=bar(_t('שמחה','Happiness'),g.happy,'#25a866')+bar(_t('אנרגיה','Energy'),g.energy,'#3a86ff')+bar(_t('רעב','Hunger'),g.hunger,'#ff8a1f')+bar(_t('צמא','Thirst'),g.thirst,'#3ab7ff')+bar(_t('שירותים','Toilet'),g.toilet,'#8f5cf7')+bar(_t('סחרחורת','Nausea'),g.nausea,'#e8433f');
  set('gMoney',money(g.money));set('gItems',[g.balloon?_t('בלון','Balloon'):'',g.map?_t('מפה','Map'):'',g.umb?_t('מטרייה','Umbrella'):''].filter(Boolean).join(' · ')||'—');set('gSpent',money(g.spent));set('gRides',g.rides);const th=q('gTh');if(th){th.innerHTML='';for(const t of g.th.length?g.th:[{txt:'...'}]){const li=document.createElement('li');li.innerHTML='<span class="si">'+(t.key?ICON[THI[t.key]]||'':'')+'</span><span></span>';li.lastChild.textContent=t.txt;th.appendChild(li);}}
  selRing.visible=g.state!=='ride'&&g.state!=='gone';selRing.position.set(g.x,.2+(g.y||0),g.z);}
 else if(INFO.type==='park'){const n=GUESTS.length;set('pG',fmt(n));set('pR',Math.round(S.rating));set('pH',n?Math.round(GUESTS.reduce((a,g)=>a+g.happy,0)/n):'—');set('pEntry',S.entry?money(S.entry):_t('חינם','Free'));
  set('pLoan',money(S.loan||0));for(const k in ADS){const b=q('ad_'+k);if(b){const m=(S.ads||{})[k]||0;b.textContent=m>0?_t(`פעיל · עוד ${m} ${m>1?'חודשים':'חודש'}`,`Active · ${m} more ${m>1?'months':'month'}`):_t(`${money(ADS[k].cost)} · ${ADS[k].mo} חודשים`,`${money(ADS[k].cost)} · ${ADS[k].mo} months`);b.disabled=m>0;}}
  const po=q('pOpen');if(po)po.textContent=S.parkOpen?_t('פתוח · לחצו לסגירה','Open · click to close'):_t('סגור · לחצו לפתיחה','Closed · click to open');
  set('pGoal',_t(`${fmt(n)}/400 מבקרים · דירוג ${Math.round(S.rating)}/650 · עד סוף אלול, שנה 2${S.won?' — הושג! 🏆':''}`,`${fmt(n)}/400 guests · rating ${Math.round(S.rating)}/650 · by the end of September, year 2${S.won?' — achieved! 🏆':''}`));
  const f=S.fin,l=S.last||mkFin(),fin=q('pFin');if(fin){const rows=[[_t('כרטיסים למתקנים','Ride tickets'),f.rides,l.rides,1],[_t('מכירות בדוכנים','Stall sales'),f.food,l.food,1],[_t('דמי כניסה','Entry fees'),f.entry,l.entry,1],[_t('משכורות','Wages'),f.wages,l.wages,-1],[_t('תחזוקה','Upkeep'),f.upkeep,l.upkeep,-1],[_t('מלאי לדוכנים','Stall stock'),f.stock,l.stock,-1],[_t('בנייה','Construction'),f.build,l.build,-1],[_t('ריבית על ההלוואה','Loan interest'),f.interest||0,l.interest||0,-1],[_t('פרסום','Marketing'),f.ads||0,l.ads||0,-1]];
   const net=x=>x.rides+x.food+x.entry-x.wages-x.upkeep-x.stock-x.build-(x.interest||0)-(x.ads||0);fin.innerHTML=rows.map(([a,b,c,s])=>`<div class="row"><span>${a}</span><b>${s<0&&b?'−':''}${fmt(b)} · <span style="opacity:.6">${s<0&&c?'−':''}${fmt(c)}</span></b></div>`).join('')+`<div class="row"><span><b>${_t('רווח נקי','Net profit')}</b></span><b class="${net(f)<0?'neg':''}">${fmt(net(f))} · <span style="opacity:.6">${fmt(net(l))}</span></b></div>`;}
  const th=q('pTh');if(th){th.innerHTML='';const top=Object.entries(TH).filter(e=>e[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,6);if(!top.length){const li=document.createElement('li');li.textContent=_t('עוד אין מספיק מבקרים','Not enough guests yet');th.appendChild(li);}for(const [k,v] of top){const li=document.createElement('li');li.innerHTML='<span class="si">'+(ICON[THI[k]]||'')+'</span><span></span>';li.lastChild.textContent=_t(`${v} מבקרים: ${THN[k][1]}`,`${v} ${v===1?'guest':'guests'}: ${THN[k][1]}`);th.appendChild(li);}}}
 else if(INFO.type==='worker'){const s=INFO.s;set('wSt',workerStatus(s));set('wDone',s.done);set('wInsp',s.inspN||0);selRing.visible=true;selRing.position.set(s.x,.2+(s.y||0),s.z);}
 else if(INFO.type==='staff'){const sl=q('sList');if(sl){const sig=STAFF.map(s=>s.id+':'+s.done).join(',');if(sl.dataset.sig===sig)return;sl.dataset.sig=sig;
  sl.innerHTML=STAFF.length?'':'<div class="sub">'+_t('עוד לא שכרתם עובדים.',"You haven't hired any staff yet.")+'</div>';for(const s of STAFF){const d=document.createElement('div');d.className='row';d.innerHTML=`<span><span class="si">${ICON[SICON[s.role]]||''}</span> <span class="nm"></span> · ${ROLE[s.role][0]}${s.role==='clean'?_t(' · ניקה ',' · cleaned ')+s.done:s.role==='mech'?_t(' · תיקן ',' · fixed ')+s.done:''}</span><button class="btn" data-act="fire" data-v="${s.id}" style="padding:2px 9px">${_t('פיטורין','Fire')}</button>`;d.querySelector('.nm').textContent=s.name;sl.appendChild(d);}}}}
$('info').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||!INFO)return;const a=b.dataset.act,v=b.dataset.v;sfx('click');
 if(a==='close'){closeInfo();return;}
 if(INFO.type==='obj'){const o=OBJ.get(INFO.id);if(!o)return;
  if(a==='p-'||a==='p+'){o.price=clamp(o.price+(a==='p+'?1:-1),0,o.kind==='stall'&&o.def.kind==='toilet'?5:o.kind==='stall'&&o.def.kind==='aid'?10:40);}
  else if(a==='i-'||a==='i+'){const q=INSP_OPT.indexOf(o.inspEvery||160);o.inspEvery=INSP_OPT[clamp((q<0?1:q)+(a==='i+'?1:-1),0,INSP_OPT.length-1)];}
  else if(a==='toggle'){if(o.status==='open')closeRide(o);else if(o.status==='closed')o.status='open';renderInfo();}
  else if(a==='demolish')askDemolish(o);else if(a==='build')enterBuilder(o);else if(a==='col'){recolorCoaster(o,+v);renderInfo();}
  refreshInfo();return;}
 if(a==='wfollow'&&INFO.type==='worker'){CAM.follow=INFO.s;CAM.distT=Math.min(CAM.distT,40);return;}
 if(a==='follow'&&INFO.type==='guest'){CAM.follow=INFO.g;CAM.distT=Math.min(CAM.distT,45);return;}
 if(a==='park'){S.parkOpen=!S.parkOpen;toast(S.parkOpen?_t('🟢 הפארק פתוח למבקרים','🟢 The park is open to guests'):_t('🔴 הפארק נסגר — המבקרים הולכים הביתה','🔴 The park is closed — guests are heading home'),S.parkOpen?'good':'bad');}
 if(a==='e-'||a==='e+')S.entry=clamp(S.entry+(a==='e+'?5:-5),0,100);
 if(a==='loan+'||a==='loan-'){const e=a==='loan+'?takeLoan():repayLoan();if(e){sfx('err');toast(e,'bad');}else{sfx('cash');toast(a==='loan+'?_t(`🏦 קיבלתם הלוואה של ${money(LOAN_STEP)}`,`🏦 You took out a loan of ${money(LOAN_STEP)}`):_t(`🏦 החזרתם לבנק ${money(LOAN_STEP)}`,`🏦 You repaid ${money(LOAN_STEP)} to the bank`),'good');}}
 if(a==='ad'){const e=startAd(v);if(e){sfx('err');toast(e,'bad');}else{sfx('cash');toast(_t(`${ADS[v].e} הקמפיין "${ADS[v].n}" יצא לדרך — יותר מבקרים יגיעו`,`${ADS[v].e} The "${ADS[v].n}" campaign has started — more guests are on the way`),'good');}}
 if(a==='save')saveGame();if(a==='menu')toMenu();
 if(a==='hire'){hire(v);sfx('cash');}if(a==='fire'){const i=STAFF.findIndex(s=>s.id===+v);if(i>=0){const s=STAFF[i];const o=s.fix&&OBJ.get(s.fix);if(o)o.mech=null;s.insp=null;STAFF.splice(i,1);if(INFO&&INFO.type==='worker')closeInfo();}}
 refreshInfo();});

/* ================= selection & input ================= */
const _sv=new THREE.Vector3();
function selectAt(cx,cy){let best=null,bd=18;for(const e of PICK){if(!e)continue;_sv.set(e.x,(e.y||0)+1.2,e.z).project(camera);const sx=(_sv.x+1)/2*innerWidth,sy=(1-_sv.y)/2*innerHeight,d=Math.hypot(sx-cx,sy-cy);if(d<bd&&_sv.z<1){bd=d;best=e;}}
 if(best){sfx('click');showInfo(best.role?{type:'worker',s:best}:{type:'guest',g:best});return;}
 ndc.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(ndc,camera);const roots=[];for(const o of OBJ.values()){if(o.grp)roots.push(o.grp);if(o.gateGrp&&o.kind==='ride')roots.push(o.gateGrp);}
 const hit=ray.intersectObjects(roots,true).find(h=>h.object.userData.oid);if(hit){sfx('click');showInfo({type:'obj',id:hit.object.userData.oid});return;}
 const p=groundAt(cx,cy);if(p){const i=toTile(p.x),j=toTile(p.z);if(inB(i,j)){const k=ti(i,j),own=G.type[k]===TY.QUEUE?QO[k]:G.own[k];if(own>=0&&OBJ.has(own)){sfx('click');showInfo({type:'obj',id:own});return;}}}
 if(INFO&&INFO.type!=='park'&&INFO.type!=='staff')closeInfo();}
const PT=new Map();let gest=null;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{if(S.mode!=='play')return;cv.setPointerCapture(e.pointerId);PT.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(PT.size===2){TOOL.painting=false;const [a,b]=[...PT.values()];gest={m:'pinch',d:Math.hypot(a.x-b.x,a.y-b.y)||1,cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,ang:Math.atan2(b.y-a.y,b.x-a.x)};return;}
 if(PT.size>2)return;const touch=e.pointerType!=='mouse';
 if(!touch&&e.button===2){gest={m:'pan',x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,right:true};return;}
 if(!touch&&e.button===1){gest={m:'orbit',x:e.clientX,y:e.clientY};return;}
 const [kind,ikey]=(TOOL.item||'').split(':');
 if(!B.o&&(TOOL.cat==='bull'||kind==='path'||kind==='queue'||kind==='add'||(kind==='scen'&&!(DECOR[ikey]&&DECOR[ikey].big))||kind==='pond'||(kind==='hill'&&!HILL_ITEMS[ikey].r))){TOOL.painting=true;const h=hoverAt(e.clientX,e.clientY);TOOL.lastK=-1;if(h){applyAt(h.i,h.j,false);TOOL.lastK=ti(h.i,h.j);}gest={m:'paint'};return;}
 gest={m:'maybe',sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY};});
cv.addEventListener('pointermove',e=>{const p=PT.get(e.pointerId);if(p){p.x=e.clientX;p.y=e.clientY;}if(S.mode!=='play')return;
 if(gest&&gest.m==='pinch'){if(PT.size<2)return;const [a,b]=[...PT.values()],d=Math.hypot(a.x-b.x,a.y-b.y)||1,cx=(a.x+b.x)/2,cy=(a.y+b.y)/2,ang=Math.atan2(b.y-a.y,b.x-a.x);
  CAM.distT=CAM.dist=clamp(CAM.distT*gest.d/d,22,300);camPan(cx-gest.cx,cy-gest.cy);let da=ang-gest.ang;if(da>Math.PI)da-=2*Math.PI;if(da<-Math.PI)da+=2*Math.PI;CAM.yawT-=da;CAM.yaw=CAM.yawT;Object.assign(gest,{d,cx,cy,ang});return;}
 if(gest&&gest.m==='pan'){camPan(e.clientX-gest.x,e.clientY-gest.y);gest.x=e.clientX;gest.y=e.clientY;return;}
 if(gest&&gest.m==='orbit'){CAM.yawT-=(e.clientX-gest.x)*.006;CAM.pitch=clamp(CAM.pitch-(e.clientY-gest.y)*.004,.42,1.38);gest.x=e.clientX;gest.y=e.clientY;return;}
 if(gest&&gest.m==='maybe'&&Math.hypot(e.clientX-gest.sx,e.clientY-gest.sy)>9){gest={m:'pan',x:e.clientX,y:e.clientY,sx:gest.sx,sy:gest.sy};return;}
 if(e.pointerType!=='mouse'&&!gest)return;
 const h=hoverAt(e.clientX,e.clientY);
 if(gest&&gest.m==='paint'&&TOOL.painting&&h&&inB(h.i,h.j)){const k=ti(h.i,h.j);if(k!==TOOL.lastK){applyAt(h.i,h.j,true);TOOL.lastK=k;}}});
function endPtr(e){PT.delete(e.pointerId);if(S.mode!=='play'){gest=null;return;}
 if(gest&&gest.m==='pinch'){if(PT.size===0)gest=null;else gest={m:'none'};return;}
 if(gest&&gest.m==='maybe'){const kind=(TOOL.item||'').split(':')[0];if(TOOL.cat==='select'||B.o)selectAt(e.clientX,e.clientY);else if(kind==='bridge'||kind==='tunnel')pbStart(pickNode(e.clientX,e.clientY));else{const h=hoverAt(e.clientX,e.clientY);if(h)applyAt(h.i,h.j,false);}}
 else if(gest&&gest.m==='pan'&&gest.right&&Math.hypot(e.clientX-gest.sx,e.clientY-gest.sy)<5){if(B.o)exitBuilder();else if(PB.on)pbExit();else if(TOOL.cat!=='select')setCat('select');}
 TOOL.painting=false;if(!PT.size)gest=null;}
cv.addEventListener('pointerup',endPtr);cv.addEventListener('pointercancel',endPtr);
cv.addEventListener("pointerleave",()=>{if(!PT.size){hl.visible=false;hl2.visible=hl3.visible=false;if(TOOL.ghost)TOOL.ghost.visible=false;TOOL.lastKey='';pbView();}});
cv.addEventListener('wheel',e=>{e.preventDefault();if(S.mode!=='play')return;CAM.distT=clamp(CAM.distT*Math.pow(1.0013,e.deltaY),22,300);},{passive:false});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||S.mode!=='play')return;KEYS.add(e.code);
 if(e.code==='Escape'){if(!$('modal').hidden){$('modal').hidden=true;return;}if(B.o){exitBuilder();return;}if(PB.on){pbExit();return;}if(TOOL.cat!=='select'){setCat('select');return;}closeInfo();return;}
 if(B.o){if(e.code==='Enter'){buildPiece();e.preventDefault();return;}if(e.code==='Backspace'||e.code==='Delete'){undoPiece();e.preventDefault();return;}}
 if(PB.on&&(e.code==='Backspace'||e.code==='Delete')){pbUndo();e.preventDefault();return;}
 if(e.code==='KeyR'){TOOL.rot=(TOOL.rot+1)%4;TOOL.manual=true;updateGhost(true);}
 if(e.code==='KeyQ')CAM.yawT+=Math.PI/2;if(e.code==='KeyE')CAM.yawT-=Math.PI/2;
 if(e.code==='Space'){setSpeed(S.speed?0:(S.lastSpeed||1));e.preventDefault();}
 if(e.code==='Digit1')setSpeed(1);if(e.code==='Digit2')setSpeed(2);if(e.code==='Digit3')setSpeed(4);
 if(e.code==='KeyF'&&INFO&&INFO.type==='guest'){CAM.follow=INFO.g;CAM.distT=Math.min(CAM.distT,45);}});
addEventListener('keyup',e=>KEYS.delete(e.code));addEventListener('blur',()=>KEYS.clear());
function setSpeed(v){if(v)S.lastSpeed=v;S.speed=v;for(const b of $('speed').children)b.classList.toggle('on',+b.dataset.s===v);}
$('speed').addEventListener('click',e=>{const b=e.target.closest('button');if(b){sfx('click');setSpeed(+b.dataset.s);}});
$('bar').addEventListener('click',e=>{const b=e.target.closest('.tb');if(!b)return;sfx('click');const c=b.dataset.cat;if(TOOL.cat===c&&CATS[c]&&$('pal').hidden){openPal(c);return;}setCat(c);});
$('palX').onclick=()=>{closePal();};
$('muteB').onclick=()=>{S.muted=!S.muted;$('muteB').classList.toggle('off',S.muted);$('muteB').firstChild.innerHTML=ICON[S.muted?'mute':'sound'];};
$('saveB').onclick=()=>saveGame();$('underB').onclick=()=>{sfx('click');setUnder(!S.under);PB.autoUnder=false;renderPB();};$('menuB').onclick=()=>toMenu();

/* ================= flow: title, start, loop ================= */
function showUI(on){for(const id of ['top','bar'])$(id).hidden=!on;if(!on){closePal();closeInfo();$('builder').hidden=true;setHint('');}}
function showTitle(){$('title').hidden=false;showParks(false);$('goLoad').hidden=!lsGet();showUI(false);}
function toMenu(){showModal(_t('לתפריט הראשי?','Back to the main menu?'),_t('הפארק יישמר, ותוכלו להמשיך ממנו אחר כך.','The park will be saved, and you can continue it later.'),[[_t('כן','Yes'),()=>{saveGame(true);if(B.o)exitBuilder(true);pbExit();if(S.under)setUnder(false);clearGhost();S.mode='title';showTitle();}],[_t('ביטול','Cancel'),null,'']]);}
function startPlay(fresh){S.mode='play';$('title').hidden=true;showUI(true);setCat('select');setSpeed(1);hud();
 if(fresh&&!S.sandbox){setTimeout(()=>toast(_t('👋 ברוכים הבאים! המבקרים כבר מגיעים לקרוסלה ולדוכנים.','👋 Welcome! Guests are already heading to the carousel and the stalls.'),'good'),600);setTimeout(()=>toast(_t('🎢 הוסיפו מתקנים ורכבות הרים, וחברו כל כניסה (המשבצת הצהובה) בשביל.','🎢 Add rides and roller coasters, and connect every entrance (the yellow tile) to a path.')),5000);setTimeout(()=>toast(_t('🧹 אל תשכחו לשכור מנקים ומכונאים בלשונית "צוות".',`🧹 Don't forget to hire cleaners and mechanics in the "Staff" tab.`)),11000);setTimeout(()=>toast(_t('🏗️ צריכים עוד מקום? קנו שטח בלשונית "קרקע". מתקנים חדשים נפתחים ככל שהפארק מרוויח.','🏗️ Need more room? Buy land in the "Land" tab. New rides unlock as the park earns money.')),17000);}
 if(fresh&&S.sandbox)setTimeout(()=>toast(_t('🏗️ בנייה חופשית — כסף ללא הגבלה. תבנו בגדול!','🏗️ Sandbox — unlimited money. Build big!'),'good'),600);}
$('unlBox').onclick=()=>{sfx('click');setCat('rides');};
$('goScen').onclick=()=>{sfx('click');newPark(false);startPlay(true);};
$('goFree').onclick=()=>{sfx('click');newPark(true);startPlay(true);};
$('goParks').onclick=()=>{sfx('click');showParks(true);};fillParks();
$('goLoad').onclick=()=>{sfx('click');try{loadGame(JSON.parse(lsGet()));startPlay(false);}catch(e){console.error(e);toast(_t('הקובץ השמור פגום','The saved game is corrupted'),'bad');}};
$('bunt').innerHTML=Array.from({length:18},(_,i)=>`<polygon points="${i*30},0 ${i*30+30},0 ${i*30+15},24" fill="${['#e8433f','#ffc23d','#3a86ff','#25a866','#8f5cf7','#ff6fa8'][i%6]}" stroke="#2a2140" stroke-width="1.5"/>`).join('');
const clock=new THREE.Clock();let uiT=0,litT=0,landT=1;
function frame(){requestAnimationFrame(frame);const rdt=Math.min(clock.getDelta(),.05);
 if(S.mode==='play'||S.mode==='title'){const dt=rdt*(S.mode==='title'?1.5:S.speed);let r=dt;while(r>1e-6){const h=Math.min(r,.05);simPark(h);r-=h;}
  if(S.dirtyPaths){rebuildPaths();S.dirtyHills=true;}if(S.dirtyHills){rebuildHills();hillsChangedLand();}landT+=rdt;if(S.dirtyLand&&landT>.25){landT=0;S.dirtyLand=false;rebuildLand();}HILLS.fallT.offset.y=(HILLS.fallT.offset.y-rdt*1.3)%1;if(S.dirtyScen)rebuildScenery();litT+=rdt;if(S.dirtyLitter&&litT>.4){litT=0;rebuildLitter();}
  drawPeople();sndTick(rdt);if(typeof wxFrame==='function')wxFrame(rdt);const t=performance.now()/1000;for(const f of FOUNT.values())f.userData.spray.scale.set(1+Math.sin(t*5)*.06,1+Math.sin(t*7)*.12,1+Math.cos(t*5)*.06);decorTick(t);
  if(S.mode==='title')CAM.yawT+=rdt*.05;
  uiT+=rdt;if(uiT>.25&&S.mode==='play'){uiT=0;hud();refreshInfo();}}
 camUpdate(rdt);renderer.render(scene,camera);}

window.claude?.hot?.snapshot?.(()=>({save:S.mode==='play'?serialize():null,muted:S.muted}));
async function boot(d){d=d||{};
 try{await Promise.race([Promise.all([document.fonts.load('62px "Secular One"'),document.fonts.load('700 16px Rubik')]),new Promise(r=>setTimeout(r,2500))]);}catch(e){}
 for(const k in signC)delete signC[k];setParkSign();
 for(const k of Object.keys(DESIGNS)){try{const D=genDesign(5,5,0,DESIGNS[k].code);const s=simulate(trackFrom(D.gens,true));if(s.ok)DESIGN_RT[k]=rateCoaster(s);}catch(e){console.warn(e);}}
 fillIcons();if(d.muted){S.muted=true;$('muteB').firstChild.innerHTML=ICON.mute;$('muteB').classList.add('off');}
 $('load').hidden=true;
 if(d.save){try{loadGame(d.save);startPlay(false);return;}catch(e){console.error(e);}}
 newPark(false);CAM.distT=CAM.dist=120;CAM.pitch=.75;S.mode='title';showTitle();}
frame();
window.claude?.hot?.ready?window.claude.hot.ready(boot):boot(window.claude?.hot?.data??{});
if(location.search.includes("debug"))window.__lp={DECOR,mkDecor,DMOVE,SCEN,setScen,elBuried,BTN,BTR,pbInMount,autoLift,pieceAt,simulate,trackFrom,genDesign,parseCode,pieceGen,pieceAllowed,checkPiece,DESIGNS,buildPark,PARKS,parkMap,PARK_K,setHill,stampHill,surfAt,MODE,CENV,HILLS,rideStage,rebuildHills,groundAt,RIDES,rideOK,tilesFree,checkPiece,setWater,PB,PE,pbStart,pbDo,pbUndo,pbTurn,pbExit,pbPlan,placeEl,removeEl,elErr,elsAt,nodeOf,nodeY,getDF,nbrs,setUnder,bulldozeTile,pickNode,showRiders,simPark,parkCounts,guestCap,canPath,nearPath,walk,neigh,S,OBJ,GUESTS,STAFF,TH,CAM,TOOL,B,G,placeRide,placeStall,buildDesign,setCat,pickItem,hire,setSpeed,applyAt,newPark,serialize,loadGame,enterBuilder,buildPiece,undoPiece,tryAddPiece,showInfo,setPath,startPlay,ti,tc,plotOf,plotOwned,plotBuyable,plotPrice,buyPlot,landStr,landFull,curTier,isLocked,itemTier,UNLOCK,checkUnlocks,earn,rebuildLand,LANDG,openPal,newPark,simPark,N,OI,OJ,OLD_N,inOrig,START_PLOTS,NPLOTS,ownedPlots,rideWH,rideAnchor,rideGate,remapSave,CCLOOP,updateGhost,camera,renderer,scene,TY,removeObj,QO,QD,qAnalyze,qCap,qPos,setQueue,canQueue,autoQueues,rideJoinK,rideLinked,leaveQueue,inspOver,takeLoan,repayLoan,startAd,ADS,raining,breakRide,closeRide,refreshInfo,renderInfo,INFO:()=>INFO};
