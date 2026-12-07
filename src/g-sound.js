/* ================= the sound of the crowd ================= */
// All synthesized: two looped babble beds rendered once (a few nearby talkers, and a crowd), plus short
// screams, laughs and cheers from rides, and a rain bed while it rains. Everything sits below the sfx() blips:
// the babble tops out near RMS .025, the rain near .02, and a single close scream peaks near .05.
const SND_AMB=.14,SND_RMS=.17,SND_ONE=.1,SND_CAP=6;
// formants [F1,F2,F3] in Hz for an adult man: a, e, i, o, u, schwa, ae, aw. Women and children scale them up.
const SND_VOW=[[730,1090,2440],[530,1840,2480],[270,2290,3010],[570,840,2410],[300,870,2240],[500,1500,2500],[660,1720,2410],[640,1000,2500]];
const SND_FG=[1,.5,.22],SND_Q=[5,8,11];
const SND={on:false,mst:null,t:0,k:0,live:0,maxLive:0,fired:0,kinds:{},n:0,rides:new Map(),v3:new THREE.Vector3()};
const sndF=(w,fs)=>SND_VOW[w].map(x=>x*fs);
const sndR=(a,b)=>a+Math.random()*(b-a);

// glottal-like source: harmonics falling as 1/n^1.15 (the browser band-limits the wave)
function sndWave(a){const n=48,re=new Float32Array(n),im=new Float32Array(n);for(let k=1;k<n;k++)im[k]=Math.pow(k,-1.15);return a.createPeriodicWave(re,im);}
function sndNoise(a){const b=a.createBuffer(1,a.sampleRate,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}

// one synthetic voice: glottal tone (plus a little breath) -> three formant filters -> envelope -> dest.
// o.f pitch points [t,Hz,glide], o.v vowel points [t,[F1,F2,F3],glide], o.e envelope points [t,level],
// o.vib [rate,depth Hz], o.br breath level, o.fr fricative points [t,level], o.amp, o.end
function sndVoc(a,w,nz,dest,t0,o,done){const os=a.createOscillator(),env=a.createGain(),N=[os,env],amp=o.amp||1;let ns=null,ng=null;
 os.setPeriodicWave(w);
 o.f.forEach(([t,hz,tc],i)=>i?os.frequency.setTargetAtTime(hz,t0+t,tc):os.frequency.setValueAtTime(hz,t0+t));
 if(o.vib){const l=a.createOscillator(),lg=a.createGain();l.frequency.value=o.vib[0];lg.gain.value=o.vib[1];l.connect(lg);lg.connect(os.frequency);l.start(t0);l.stop(t0+o.end);N.push(l,lg);}
 if(o.br||o.fr){ns=a.createBufferSource();ns.buffer=nz;ns.loop=true;N.push(ns);if(o.br){ng=a.createGain();ng.gain.value=o.br;ns.connect(ng);N.push(ng);}}
 SND_FG.forEach((fg,k)=>{const bp=a.createBiquadFilter(),g=a.createGain();bp.type='bandpass';bp.Q.value=SND_Q[k];g.gain.value=fg;
  o.v.forEach(([t,F,tc],i)=>i?bp.frequency.setTargetAtTime(F[k],t0+t,tc):bp.frequency.setValueAtTime(F[k],t0+t));
  os.connect(bp);if(ng)ng.connect(bp);bp.connect(g);g.connect(env);N.push(bp,g);});
 env.gain.setValueAtTime(0,t0);for(const [t,v] of o.e)env.gain.linearRampToValueAtTime(v*amp,t0+t);env.connect(dest);
 // s/sh/t: high noise while the voicing drops out
 if(o.fr){const hp=a.createBiquadFilter(),fg=a.createGain();hp.type='highpass';hp.frequency.value=4200;fg.gain.setValueAtTime(0,t0);for(const [t,v] of o.fr)fg.gain.linearRampToValueAtTime(v*amp,t0+t);ns.connect(hp);hp.connect(fg);fg.connect(dest);N.push(hp,fg);}
 os.start(t0);os.stop(t0+o.end);if(ns){ns.start(t0,Math.random()*.9);ns.stop(t0+o.end);}
 os.onended=()=>{for(const n of N)n.disconnect();if(done)done();};}

/* ----- babble: pseudo-talkers that never say a real word ----- */
// random vowels at a talking rhythm, short consonant gaps, falling pitch per phrase, pauses between phrases
function sndTalker(L,f0,fs){const f=[[0,f0]],v=[[0,sndF(5,fs)]],e=[],fr=[[0,0]],rate=sndR(.85,1.15);let t=Math.random()*1.5,last=5;
 while(t<L){const n=3+(Math.random()*9|0),base=f0*sndR(.9,1.1),ask=Math.random()<.2;let cl=true;e.push([t,0]);
  for(let k=0;k<n;k++){const d=sndR(.12,.28)*rate,st=Math.random()<.3,a=st?1:sndR(.55,.85),nc=Math.random()<.45;let w;do w=Math.random()*8|0;while(w===last);last=w;
   f.push([t,base*(1-.18*k/n)*(st?1.12:1)*(ask&&k===n-1?1.3:1)*sndR(.97,1.03),.04]);v.push([t+.01,sndF(w,fs),.025]);
   if(cl&&Math.random()<.4)fr.push([t,0],[t+.03,.22*a],[t+.07,0]);
   // cl: this syllable opens with a consonant (voicing near zero), nc: the next one does
   e.push([t+(cl?.05:.015),a],[t+d*.7,a*.8],[t+d,nc?.04:a*.4]);t+=d;cl=nc;}
  e.push([t+.06,0]);t+=.06+(Math.random()<.25?sndR(1,2.2):sndR(.25,.9));}
 return {f,v,e,fr,br:.04,end:t+.1};}
// talkers: [pitch Hz, formant scale (1 man, 1.17 woman, 1.33 child), level, pan, lowpass Hz, reverb send]
const SND_FEW=()=>[[118,1,1,-.5,6500,.12],[210,1.17,.9,.45,6000,.12],[285,1.33,.75,.1,6000,.15],[104,1,.7,.75,5000,.2],[225,1.17,.65,-.25,5000,.2]];
function sndCrowdVoices(){const v=[];for(let i=0;i<14;i++){const k=[0,1,2,1,0,1,0,2][i%8],dist=.25+i/13*1.6;
 v.push([[108,205,280][k]*sndR(.88,1.12),[1,1.17,1.33][k],1/(1+dist),sndR(-.9,.9),6500/(1+dist*1.4),.1+.25*dist]);}return v;}
// a short, soft outdoor reverb: decaying noise that darkens as it fades, scaled to unit energy
function sndIR(a){const sr=a.sampleRate,n=Math.floor(sr*1.3),b=a.createBuffer(2,n,sr);
 for(let c=0;c<2;c++){const d=b.getChannelData(c);let lp=0,e=0;for(let i=0;i<n;i++){const t=i/sr;lp+=(Math.random()*2-1-lp)*(.5-.45*t/1.3);d[i]=lp*Math.exp(-t/.28)*Math.min(1,t/.012);e+=d[i]*d[i];}
  const s=1/Math.sqrt(e||1);for(let i=0;i<n;i++)d[i]*=s;}return b;}
// render L seconds of talkers offline (off the main thread); the extra tail is folded back by sndWrap
function sndBabble(L,vs){const sr=AC.sampleRate,oc=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,Math.ceil((L+4.5)*sr),sr);
 const w=sndWave(oc),nz=sndNoise(oc),rev=oc.createConvolver();rev.normalize=false;rev.buffer=sndIR(oc);rev.connect(oc.destination);
 for(const [f0,fs,lv,pan,lp,send] of vs){const f=oc.createBiquadFilter(),s=oc.createGain();f.type='lowpass';f.frequency.value=lp;s.gain.value=send;let out=f;
  if(oc.createStereoPanner){out=oc.createStereoPanner();out.pan.value=pan;f.connect(out);}out.connect(oc.destination);out.connect(s);s.connect(rev);
  const o=sndTalker(L,f0,fs);o.amp=lv;sndVoc(oc,w,nz,f,0,o);}
 return new Promise((r,j)=>{oc.oncomplete=e=>r(e.renderedBuffer);const p=oc.startRendering();if(p&&p.catch)p.catch(j);}).then(b=>sndWrap(b,L));}
// fold the tail back onto the start so the loop has no seam, set a fixed loudness, and round off the rare
// peaks above .6 (a soft knee that never passes .9) instead of turning the whole bed down for them
function sndWrap(b,L){const sr=b.sampleRate,n=Math.round(L*sr),out=AC.createBuffer(2,n,sr),ch=[];let ss=0;
 for(let c=0;c<2;c++){const d=b.getChannelData(c),o=out.getChannelData(c);for(let i=0;i<n;i++)o[i]=d[i];for(let i=n;i<d.length;i++)o[(i-n)%n]+=d[i];
  for(let i=0;i<n;i++)ss+=o[i]*o[i];ch.push(o);}
 const k=SND_RMS/(Math.sqrt(ss/(2*n))||1);let s2=0,pk=0;
 for(const o of ch)for(let i=0;i<n;i++){let x=o[i]*k;const ax=Math.abs(x);if(ax>.6)x=Math.sign(x)*(.6+.3*Math.tanh((ax-.6)/.3));o[i]=x;s2+=x*x;pk=Math.max(pk,Math.abs(x));}
 out.rms=Math.sqrt(s2/(2*n));out.peak=pk;return out;}

/* ----- one-shots: screams, laughs, cheers ----- */
// who: adult man, adult woman or child -> [speaking pitch, formant scale]
function sndWho(kid){const r=Math.random();return kid||r<.15?[sndR(300,420),1.33]:r<.7?[sndR(210,290),1.17]:[sndR(110,160),1];}
function sndShape(kind){
 if(kind==='scr'){const [p0,fs]=sndWho(false),p=Math.min(760,p0*sndR(1.9,2.4)),d=sndR(.6,1.6),w=Math.random()<.6?0:2;  // "aaa" or "eee": up, hold, fall
  return {f:[[0,p*.7],[0,p*sndR(1,1.12),.07],[d*.55,p*.92,.2],[d*.78,p*.62,.12]],v:[[0,sndF(w,fs*1.08)],[d*.7,sndF(w?1:7,fs*1.08),.15]],
   e:[[.06,1],[d*.4,.8],[d*.8,.6],[d,0]],vib:[sndR(5.5,7.5),p*.035],br:.18,amp:1,end:d+.05};}
 if(kind==='wee'){const p=sndR(330,440)*1.25,fs=1.35,d=sndR(.45,.8);  // "wee": u glides to i, pitch up then down
  return {f:[[0,p*.85],[0,p*1.25,.09],[d*.6,p*.8,.12]],v:[[0,sndF(4,fs)],[.07,sndF(2,fs),.03]],e:[[.05,.8],[d*.65,.65],[d,0]],vib:[6,p*.015],br:.1,amp:.7,end:d+.05};}
 if(kind==='laugh'){const [p0,fs]=sndWho(Math.random()<.6),p=p0*1.3,k=4+(Math.random()*3|0),on=sndR(.075,.095),gap=sndR(.06,.08),f=[[0,p*1.15]],e=[];let t=0;  // breathy "ha-ha-ha", falling
  for(let i=0;i<k;i++){const a=1-i*.08;e.push([t,0],[t+.015,a],[t+on*.6,a*.7],[t+on,0]);f.push([t,p*(1.15-.35*i/k),.03]);t+=on+gap;}
  return {f,v:[[0,sndF(0,fs)]],e,br:.55,amp:.6,end:t+.05};}
 const [p0,fs]=sndWho(false),p=p0*1.6,d=sndR(.6,1.1);  // cheer: "yay" (e to i) or "woo" (u to o)
 return Math.random()<.5?{f:[[0,p*.85],[0,p*1.15,.08],[d*.6,p*.95,.15],[d*.8,p*.75,.1]],v:[[0,sndF(1,fs)],[d*.45,sndF(2,fs),.08]],e:[[.07,.9],[d*.7,.7],[d,0]],vib:[5,p*.02],br:.25,amp:.8,end:d+.05}
  :{f:[[0,p*.75],[0,p*1.25,.15],[d*.7,p*.85,.15]],v:[[0,sndF(4,fs)],[d*.3,sndF(3,fs),.12]],e:[[.1,.9],[d*.7,.75],[d,0]],vib:[5.5,p*.025],br:.25,amp:.8,end:d+.05};}
// a few people clapping: short filtered noise bursts at uneven times
function sndClaps(a,dest,t0,done){const ns=a.createBufferSource(),bp=a.createBiquadFilter(),g=a.createGain(),d=1.4;ns.buffer=SND.noise;ns.loop=true;bp.type='bandpass';bp.frequency.value=1400;bp.Q.value=.8;
 g.gain.setValueAtTime(0,t0);for(let t=sndR(.1,.2);t<d-.05;t+=sndR(.09,.2)){g.gain.setValueAtTime(sndR(.6,1.2)*(1-t/d*.6),t0+t);g.gain.setTargetAtTime(0,t0+t+.002,.012);}
 ns.connect(bp);bp.connect(g);g.connect(dest);ns.start(t0,Math.random()*.9);ns.stop(t0+d);ns.onended=()=>{ns.disconnect();bp.disconnect();g.disconnect();done();};}
// start n voices of one kind at gain g and pan p; returns false when the voice cap is full
function sndFire(kind,n,g,p){const free=SND_CAP-SND.live;if(free<1)return false;n=Math.max(1,Math.min(n,free));
 const a=AC,t0=a.currentTime+.03,bus=a.createGain(),pn=a.createStereoPanner?a.createStereoPanner():null;let left=n;
 bus.gain.value=g*SND_ONE/Math.sqrt(n);if(pn){pn.pan.value=p;bus.connect(pn);pn.connect(SND.mst);}else bus.connect(SND.mst);
 const done=()=>{SND.live--;if(--left===0){bus.disconnect();if(pn)pn.disconnect();}};
 SND.live+=n;SND.maxLive=Math.max(SND.maxLive,SND.live);SND.fired++;SND.kinds[kind]=(SND.kinds[kind]||0)+1;
 for(let i=0;i<n;i++){if(kind==='cheer'&&i===n-1&&n>1){sndClaps(a,bus,t0,done);continue;}sndVoc(a,SND.wave,SND.noise,bus,t0+(i?sndR(0,.3):0),sndShape(kind),done);}
 return true;}
/* ----- rain: a soft wash and the patter of single drops, following WX.rain (g-weather.js) ----- */
const SND_RAIN=.13;   // gain at full rain; with buffers at RMS SND_RMS this sits near the babble bed
// set a fixed loudness and round off peaks above .6, as sndWrap does
function sndNorm(b,rms){let ss=0,n=0;for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<d.length;i++)ss+=d[i]*d[i];n+=d.length;}
 const k=rms/(Math.sqrt(ss/n)||1);for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<d.length;i++){let x=d[i]*k;const ax=Math.abs(x);if(ax>.6)x=Math.sign(x)*(.6+.3*Math.tanh((ax-.6)/.3));d[i]=x;}}return b;}
// two seamless stereo loops: the wash is pinkish noise whose filter runs twice around the loop, so the seam is
// continuous; the patter is a few thousand tiny damped rings at random pitches, wrapped past the loop end
function sndRainBufs(a){const sr=a.sampleRate,wash=a.createBuffer(2,Math.floor(sr*3.1),sr),pat=a.createBuffer(2,Math.floor(sr*4.3),sr);
 for(let c=0;c<2;c++){let d=wash.getChannelData(c),n=d.length;const w=new Float32Array(n);for(let i=0;i<n;i++)w[i]=Math.random()*2-1;
  let b0=0,b1=0,b2=0;for(let p=0;p<2;p++)for(let i=0;i<n;i++){const x=w[i];b0=.99765*b0+x*.099046;b1=.963*b1+x*.2965164;b2=.57*b2+x*1.0526913;if(p)d[i]=b0+b1+b2+x*.1848;}
  d=pat.getChannelData(c);n=d.length;const nd=Math.floor(n/sr*650);
  for(let q=0;q<nd;q++){const big=Math.random()<.06,f=big?sndR(350,900):sndR(1000,5200),dec=big?sndR(.005,.011):sndR(.0012,.0045),wv=6.2832*f/sr,r=Math.exp(-1/(dec*sr)),
    cw=2*r*Math.cos(wv),r2=r*r,len=Math.min(n,Math.ceil(dec*sr*5));
   let y1=Math.pow(Math.random(),2.2)*(big?1.4:1)*Math.sin(wv),y2=0;   // a resonator struck so its ring starts at this amplitude
   for(let j=0,i=Math.random()*n|0;j<len;j++){const y=cw*y1-r2*y2;y2=y1;y1=y;d[i]+=y;if(++i===n)i=0;}}}
 return [sndNorm(wash,SND_RMS),sndNorm(pat,SND_RMS)];}
// built the first time it rains; both loops play from then on, silent while it is dry
function sndRainInit(){const a=AC,[wb,pb]=sndRainBufs(a),R=SND.rain={};
 const bq=(type,f,q)=>{const n=a.createBiquadFilter();n.type=type;n.frequency.value=f;n.Q.value=q;return n;};
 const chain=(b,nodes,g)=>{const s=a.createBufferSource();s.buffer=b;s.loop=true;let x=s;for(const nd of nodes){x.connect(nd);x=nd;}x.connect(g);g.connect(SND.mst);s.start(0,Math.random()*b.duration);};
 R.gW=a.createGain();R.gP=a.createGain();R.gW.gain.value=R.gP.gain.value=0;R.lpW=bq('lowpass',2400,.4);R.lpP=bq('lowpass',6000,.5);
 chain(wb,[bq('highpass',140,.5),R.lpW],R.gW);chain(pb,[bq('highpass',650,.6),R.lpP],R.gP);}
// louder with the rain; close up the patter of single drops comes forward, zoomed out mostly the soft wash
function sndRain(t){const r=typeof WX!=='undefined'?clamp(+WX.rain||0,0,1):0;
 if(!SND.rain){if(r<.005)return;sndRainInit();}
 const R=SND.rain,zf=1/(1+Math.pow(Math.max(0,CAM.dist-22)/90,1.3)),q=SND_RAIN*Math.pow(r,1.3);
 R.gW.gain.setTargetAtTime(q*(.85-.2*zf),t,.6);R.gP.gain.setTargetAtTime(q*(.25+.6*zf),t,.6);R.lpP.frequency.setTargetAtTime(2600+3600*zf,t,.6);}

// loudness from distance to the camera target and zoom; pan from where it is on screen
function sndGain(x,z){const e=Math.hypot(Math.hypot(x-CAM.x,z-CAM.z),CAM.dist*.45);return 1/(1+Math.pow(e/30,1.6));}
function sndPan(x,y,z){const v=SND.v3.set(x,y,z).project(camera);return v.z>1?0:clamp(v.x*.8,-.85,.85);}

/* ----- per-tick logic ----- */
function sndInit(){const a=AC;SND.wave=sndWave(a);SND.noise=sndNoise(a);
 SND.mst=a.createGain();SND.mst.gain.value=0;SND.mst.connect(a.destination);
 SND.lp=a.createBiquadFilter();SND.lp.type='lowpass';SND.lp.frequency.value=4000;SND.lp.Q.value=.5;SND.lp.connect(SND.mst);
 SND.gFew=a.createGain();SND.gCrowd=a.createGain();SND.gFew.gain.value=SND.gCrowd.gain.value=0;SND.gFew.connect(SND.lp);SND.gCrowd.connect(SND.lp);
 // different loop lengths so the two beds rarely line up the same way
 Promise.all([sndBabble(7.7,SND_FEW()),sndBabble(9.3,sndCrowdVoices())]).then(([f,c])=>{SND.bufs=[f,c];
  for(const [b,g] of [[f,SND.gFew],[c,SND.gCrowd]]){const s=a.createBufferSource();s.buffer=b;s.loop=true;s.connect(g);s.start(0,Math.random()*b.duration);}}).catch(e=>console.warn('crowd sound',e));
 // the rain loops take a few dozen ms to make: do it now, while idle, rather than the moment rain starts
 (window.requestIdleCallback||(f=>setTimeout(f,3000)))(()=>{if(!SND.rain)sndRainInit();},{timeout:6000});}
// babble follows the guests within ~40 m of the camera target and the zoom; a few guests get only the few-talkers bed
function sndAmb(t){let n=0;for(const g of GUESTS){if(g.state==='gone')continue;const dx=g.x-CAM.x,dz=g.z-CAM.z;if(dx*dx+dz*dz<1600)n++;}
 const zf=1/(1+Math.pow(Math.max(0,CAM.dist-22)/90,1.3)),dens=1-Math.exp(-n/28),q=SND_AMB*zf*(S.speed===0?.5:1);
 SND.gFew.gain.setTargetAtTime(q*Math.min(1,n/4)*(1-.6*dens),t,.5);SND.gCrowd.gain.setTargetAtTime(q*dens,t,.5);
 SND.lp.frequency.setTargetAtTime(1600+5400*zf,t,.5);SND.n=n;}
// rides: screams while a thrill ride or coaster runs, giggles on gentle ones, a cheer after an exciting run
function sndRides(dt,t){const sp=Math.sqrt(Math.max(1,S.speed)),cand=[];
 for(const o of OBJ.values()){if(o.kind!=='ride'&&o.kind!=='coaster')continue;
  let m=SND.rides.get(o.id);if(!m){m={ph:o.phase,cd:0,n:0,y:0,st:-1,dr:0};SND.rides.set(o.id,m);}
  const was=m.ph,run=o.phase==='run'&&o.riders.length>0;m.ph=o.phase;
  let x,y,z,rate=0,kind='',n=1;
  if(o.kind==='ride'){const d=o.def;if(d.cat==='zoo')continue;const p=o.grp.position;x=p.x;y=p.y+3;z=p.z;
   if(was==='run'&&o.phase!=='run'&&m.n&&d.ex>=5&&Math.random()<Math.min(.6,(d.ex-4.6)/3)){kind='cheer';n=Math.min(m.n,3+(Math.random()*2|0));}
   else if(run){if(d.in>=3.3){const s=clamp((d.in-3)/5.5,0,1);rate=.04+.5*s*s;kind='scr';n=Math.random()<s*.6?2+(Math.random()*3|0):1;}
    else{rate=d.cat==='kids'?.14:.05;kind=d.cat==='kids'&&Math.random()<.6?'wee':'laugh';}}}
  else{if(!o.cars.length)continue;const c=o.cars[0].g.getWorldPosition(SND.v3);x=c.x;y=c.y;z=c.z;
   // falling speed of the head car, in sim time so it doesn't depend on the game speed
   const ds=S.time-m.st,vy=m.st>=0&&ds>0&&ds<2?(y-m.y)/ds:0;m.y=y;m.st=S.time;
   const ri=o.rt?clamp((o.rt.in-1.5)/6,.35,1):.6,dr=run?clamp((-vy-2.5)/9,0,1):0,fa=run?clamp((o.v-9)/14,0,1):0;
   if(was==='run'&&o.phase==='unload'&&m.n&&o.rt&&o.rt.ex>=5&&Math.random()<Math.min(.7,(o.rt.ex-4.5)/3)){kind='cheer';n=Math.min(m.n,3+(Math.random()*2|0));}
   else if(run){kind='scr';rate=(.1+2.2*dr+.9*fa)*ri;n=1+Math.floor(Math.random()*(1+3*Math.max(dr,fa)));if(dr>.45&&m.dr<.25)rate=99;}  // top of a big drop: everyone screams
   m.dr=dr;}
  m.n=run?o.riders.length:o.phase==='unload'?m.n:0;
  if(!kind||S.speed===0)continue;
  if(kind!=='cheer'&&(t<m.cd||Math.random()>rate*dt*sp))continue;
  // far rides speak up less often, so the few voice slots go mostly to what is near
  const g=sndGain(x,z);if(g<.03||Math.random()>g*3)continue;
  cand.push({kind,n,g,x,y,z,m,co:o.kind==='coaster'});}
 // at most one new sound per tick, the loudest; the others keep their turn for later
 if(cand.length){const c=cand.reduce((a,b)=>b.g>a.g?b:a);if(sndFire(c.kind,Math.min(c.n,4),c.g,sndPan(c.x,c.y,c.z)))c.m.cd=t+(c.kind!=='scr'?sndR(2.5,4.5):c.co?sndR(1.2,2.6):sndR(2,4));}
 if(++SND.k%40===0)for(const id of SND.rides.keys())if(!OBJ.has(id))SND.rides.delete(id);}
// a hidden tab freezes the game but not the audio clock: go quiet at once
document.addEventListener('visibilitychange',()=>{if(document.hidden&&SND.mst){SND.on=false;SND.mst.gain.setTargetAtTime(0,AC.currentTime,.03);}});

// called every rendered frame with the real (unscaled) time step
function sndTick(rdt){const on=S.mode==='play'&&!S.muted&&!document.hidden;
 if(!AC){if(!on||!S.gest)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}}  // never before a gesture
 if(!SND.mst){if(!on)return;sndInit();}
 const t=AC.currentTime;
 if(on!==SND.on){SND.on=on;SND.mst.gain.setTargetAtTime(on?1:0,t,on?.25:.03);}  // mute bites within ~0.1 s
 SND.t+=rdt;if(SND.t<.25)return;const dt=SND.t;SND.t=0;if(!on)return;
 if(AC.state==='suspended')AC.resume();
 sndAmb(t);sndRides(dt,t);sndRain(t);}
if(location.search.includes('debug'))window.__snd={SND,sndTick,sndFire,sndShape,sndVoc,sndBabble,sndGain,sndRain,sndRainBufs};
