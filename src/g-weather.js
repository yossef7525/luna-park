/* ================= weather: sun, clouds and rain ================= */
// The state changes only in game time (wxSim, called from the park simulation); the look follows it on every
// rendered frame (wxFrame, real seconds, also while paused). rain and cloud are smoothed intensities 0..1.
// A cycle is sun → clouds → (usually) rain → a short clearing spell → sun; rain comes about every 5½ game minutes.
const WX={kind:'sun',rain:0,cloud:0,t:0,next:rnd(100,230),clr:false};
const WX_T={sun:[100,230],cloud:[30,60],rain:[50,100]},WX_CLR=[15,30],WX_P=.9;   // seconds per state; chance clouds bring rain
function wxSet(kind,clr){WX.kind=kind;WX.clr=!!clr;WX.t=0;const d=clr?WX_CLR:WX_T[kind];WX.next=rnd(d[0],d[1]);}
const wxCloudT=()=>WX.kind==='sun'?0:WX.kind==='cloud'?.7:1;
function wxSim(dt){if(!(dt>0))return;WX.t+=dt;
 if(WX.t>=WX.next){if(WX.kind==='sun')wxSet('cloud');else if(WX.kind==='rain')wxSet('cloud',true);else if(!WX.clr&&Math.random()<WX_P)wxSet('rain');else wxSet('sun');}
 const tr=WX.kind==='rain'?1:0,tc=wxCloudT();
 WX.cloud+=(tc-WX.cloud)*(1-Math.exp(-dt/14));if(Math.abs(tc-WX.cloud)<.002)WX.cloud=tc;
 WX.rain+=(tr-WX.rain)*(1-Math.exp(-dt/(tr?7:5)));if(Math.abs(tr-WX.rain)<.002)WX.rain=tr;}
const wxRaining=()=>WX.kind==='rain'&&WX.rain>.35;
function wxReset(){WX.rain=WX.cloud=0;wxSet('sun');}
function wxSave(){const r=v=>Math.round(v*1000)/1000;return {k:WX.kind,c:WX.clr?1:0,t:r(WX.t),n:r(WX.next),r:r(WX.rain),cl:r(WX.cloud)};}
function wxLoad(o){if(!o||typeof o!=='object'||!WX_T[o.k]){wxReset();return;}const num=(v,a,b,d)=>Number.isFinite(v)?clamp(v,a,b):d;
 WX.kind=o.k;WX.clr=!!o.c;WX.next=num(o.n,1,1e4,60);WX.t=num(o.t,0,WX.next,0);WX.rain=num(o.r,0,1,0);WX.cloud=num(o.cl,0,1,0);}
// jump straight into a state, with rain and cloud already at its levels (for testing)
function wxForce(kind){if(!WX_T[kind])kind='sun';wxSet(kind);WX.cloud=wxCloudT();WX.rain=kind==='rain'?1:0;}

/* ----- the look ----- */
// Lights and fog are scaled from the values found on them, and a value that some other code changes is taken as
// the new base, so sun gives back exactly the original look. Rain is two sets of shader-driven streaks at
// fixed scales an octave apart, cross-faded by zoom, so drops stay put in the world while panning and zooming.
const WX_MAXD=7200,WX_MAXS=1400,WX_D0=22,WX_WF=2;
const WXV={c:0,r:0,time:0,ph:[0,0],wa:rnd(0,6.283),lt:null,rain:null,spl:null,sky:null,res:new THREE.Vector2(),
 sunC:new THREE.Color(0xe2e7ee),hemC:new THREE.Color(0xd0d8e0),hemG:new THREE.Color(0x55663f),a:{r:0,g:0,b:0}};
function wxTrack(get,k){return {get,k,o:null,base:null,last:null};}
function wxNum(e,f){const ob=e.get();if(!ob)return;if(ob!==e.o||ob[e.k]!==e.last){e.o=ob;e.base=ob[e.k];}ob[e.k]=e.last=e.base*f;}
function wxCol(e,to,t){const ob=e.get();if(!ob||!ob[e.k])return;const c=ob[e.k];if(ob!==e.o||!c.equals(e.last)){e.o=ob;e.base=c.clone();e.last=new THREE.Color();}
 if(t<=0)c.copy(e.base);else if(to.isColor)c.copy(e.base).lerp(to,t);
 else{const a=e.base.getRGB(WXV.a,THREE.SRGBColorSpace);c.setRGB(lerp(a.r,to[0],t),lerp(a.g,to[1],t),lerp(a.b,to[2],t),THREE.SRGBColorSpace);}   // fog: mixed in screen colours like the sky
 e.last.copy(c);}
// shared by rain and splashes: two fixed-size boxes (one per set) that wrap around the camera target
const WX_GL=`attribute vec4 aSeed;attribute float aLv;uniform vec2 uC,uW,uWt;
float h1(float n){return fract(sin(n)*43758.5453);}
vec2 wxBox(vec2 u,float W){return uC-W*.5+mod(u*W-uC+W*.5,W);}`;
function wxInit(){
 const hem=scene.children.filter(o=>o.isHemisphereLight||o.isAmbientLight);
 WXV.lt={sunI:wxTrack(()=>sun,'intensity'),sunC:wxTrack(()=>sun,'color'),
  hem:hem.map(h=>({h,i:wxTrack(()=>h,'intensity'),c:wxTrack(()=>h,'color'),g:h.isHemisphereLight?wxTrack(()=>h,'groundColor'):null})),
  fogC:wxTrack(()=>scene.fog,'color'),fogN:wxTrack(()=>scene.fog,'near'),fogF:wxTrack(()=>scene.fog,'far')};
 // an overcast dome just inside the sky sphere; fades in over the sky
 WXV.sky=new THREE.Mesh(new THREE.SphereGeometry(990,24,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,transparent:true,
  uniforms:{uH:{value:new THREE.Vector3()},uZ:{value:new THREE.Vector3()},uA:{value:0}},
  vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 vP;uniform vec3 uH,uZ;uniform float uA;void main(){float h=clamp(vP.y,0.,1.);gl_FragColor=vec4(mix(uH,uZ,pow(h,.6)),uA);}'}));
 WXV.sky.renderOrder=-1;WXV.sky.frustumCulled=false;WXV.sky.visible=false;scene.add(WXV.sky);
 const mk=(n,corners,vs,fs,un)=>{const g=new THREE.InstancedBufferGeometry(),sd=new Float32Array(n*4),lv=new Float32Array(n);
  for(let i=0;i<n*4;i++)sd[i]=Math.random();for(let i=0;i<n;i++)lv[i]=i&1;
  g.setAttribute('position',new THREE.Float32BufferAttribute(corners,3));g.setIndex([0,1,2,2,1,3]);
  g.setAttribute('aSeed',new THREE.InstancedBufferAttribute(sd,4));g.setAttribute('aLv',new THREE.InstancedBufferAttribute(lv,1));g.instanceCount=0;
  const u={uC:{value:new THREE.Vector2()},uW:{value:new THREE.Vector2(1,1)},uWt:{value:new THREE.Vector2()}};
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:Object.assign(u,un),vertexShader:WX_GL+vs,fragmentShader:fs,transparent:true,depthWrite:false,fog:false,side:THREE.DoubleSide}));
  m.frustumCulled=false;m.visible=false;scene.add(m);return m;};
 // a streak: the head falls through a box of height uH; the quad is widened across the streak on screen (uPx pixels)
 WXV.rain=mk(WX_MAXD,[-1,0,0,1,0,0,-1,1,0,1,1,0],`
uniform vec2 uPh,uLen,uWind,uRes;uniform float uH,uSlope,uPx,uNear,uFar,uRef,uA;varying float vA,vS,vE;
void main(){float W=mix(uW.x,uW.y,aLv),k=aSeed.y-mix(uPh.x,uPh.y,aLv),c=mod(floor(k),64.),yh=uH*fract(k),L=mix(uLen.x,uLen.y,aLv);
 vec2 b=wxBox(fract(aSeed.xz+vec2(h1(c*12.9898+aSeed.w*78.233),h1(c*39.425+aSeed.x*17.31))),W);
 float edge=1.-smoothstep(.6,.98,length(b-uC)/(W*.5));vec2 dr=uWind*uSlope;
 vec3 hd=vec3(b.x-dr.x*yh,yh,b.y-dr.y*yh),tl=hd+vec3(-dr.x*L,L,-dr.y*L);mat4 pv=projectionMatrix*viewMatrix;
 vec4 ch=pv*vec4(hd,1.),ct=pv*vec4(tl,1.);vS=position.x;vE=position.y;
 float a=uA*mix(uWt.x,uWt.y,aLv)*edge;
 if(ch.w<.5||ct.w<.5||a<=0.){gl_Position=vec4(2.,2.,2.,1.);vA=0.;return;}
 vec2 d=(ct.xy/ct.w-ch.xy/ch.w)*uRes;float l=length(d);d=l>1e-3?d/l:vec2(0.,1.);
 vec4 cp=position.y>.5?ct:ch;cp.xy+=vec2(-d.y,d.x)*position.x*uPx*clamp(uRef/ch.w,1.,2.)/uRes*cp.w;gl_Position=cp;
 vA=a*smoothstep(uNear,uNear*3.,ch.w)*(1.-smoothstep(uFar*.55,uFar,ch.w))*(.6+.4*aSeed.w);}`,
  'uniform vec3 uCol;varying float vA,vS,vE;void main(){float a=vA*(1.-vS*vS*.5)*mix(1.,.12,vE);if(a<.004)discard;gl_FragColor=vec4(uCol,a);}',
  {uPh:{value:new THREE.Vector2()},uLen:{value:new THREE.Vector2()},uWind:{value:new THREE.Vector2(1,0)},uRes:{value:new THREE.Vector2(1,1)},
   uH:{value:20},uSlope:{value:.17},uPx:{value:1.3},uNear:{value:2},uFar:{value:300},uRef:{value:60},uA:{value:.5},uCol:{value:new THREE.Vector3(.84,.88,.93)}});
 // splashes: rings that spread and fade on the ground, each born somewhere new every cycle
 WXV.spl=mk(WX_MAXS,[-1,-1,0,1,-1,0,-1,1,0,1,1,0],`
uniform vec2 uR;uniform float uT,uY,uA;varying vec2 vU;varying float vA;
void main(){float W=mix(uW.x,uW.y,aLv),P=.42+aSeed.w*.3,k=uT/P+aSeed.z,c=mod(floor(k),64.),f=fract(k);
 vec2 b=wxBox(fract(aSeed.xy+vec2(h1(c*7.13+aSeed.z*91.7),h1(c*3.71+aSeed.w*47.9))),W);
 float r=mix(uR.x,uR.y,aLv)*(.2+.8*sqrt(f));vU=position.xy;
 vA=uA*mix(uWt.x,uWt.y,aLv)*(1.-smoothstep(.55,.95,length(b-uC)/(W*.5)))*(1.-f)*(1.-f);
 gl_Position=projectionMatrix*viewMatrix*vec4(b.x+position.x*r,uY,b.y+position.y*r,1.);}`,
  'uniform vec3 uCol;varying vec2 vU;varying float vA;void main(){float d=length(vU),a=vA*smoothstep(.45,.8,d)*(1.-smoothstep(.8,1.,d));if(a<.004)discard;gl_FragColor=vec4(uCol,a);}',
  {uR:{value:new THREE.Vector2()},uT:{value:0},uY:{value:.17},uA:{value:.55},uCol:{value:new THREE.Vector3(.86,.9,.95)}});}
// the two zoom octaves nearest the zoom level L: set 0 shows the nearest even level, set 1 the nearest odd one -> [level, weight]
function wxOct(L,set){const j=set?2*Math.floor((L-1)/2+.5)+1:2*Math.round(L/2);return [j,Math.max(0,1-Math.abs(L-j))];}
function wxFrame(rdt){if(!WXV.lt)wxInit();rdt=Math.min(rdt||0,.1);WXV.time+=rdt;
 const k=1-Math.exp(-rdt/.9);WXV.c+=(WX.cloud-WXV.c)*k;WXV.r+=(WX.rain-WXV.r)*k;   // eased again in real time, so forced jumps and loads fade in
 if(Math.abs(WX.cloud-WXV.c)<1e-3)WXV.c=WX.cloud;if(Math.abs(WX.rain-WXV.r)<1e-3)WXV.r=WX.rain;
 const o=clamp(WXV.c,0,1),dk=clamp(WXV.r,0,1),lt=WXV.lt;
 // light: weaker, greyer sun; a slightly dimmer, greyer sky light; a closer grey fog
 wxNum(lt.sunI,1-.55*o-.2*dk);wxCol(lt.sunC,WXV.sunC,o);
 for(const h of lt.hem){wxNum(h.i,1-.08*o-.1*dk);wxCol(h.c,WXV.hemC,o*.8);if(h.g)wxCol(h.g,WXV.hemG,o*.6);}
 const fa=o*.93,hz=[lerp(.70,.60,dk),lerp(.74,.64,dk),lerp(.78,.68,dk)];
 wxCol(lt.fogC,hz,fa);wxNum(lt.fogN,1-.12*o-.28*dk);wxNum(lt.fogF,1-.1*o-.25*dk);
 const sk=WXV.sky;sk.visible=fa>.004;
 if(sk.visible){const U=sk.material.uniforms;sk.position.copy(camera.position);U.uA.value=fa;U.uH.value.set(...hz);U.uZ.value.set(lerp(.55,.45,dk),lerp(.6,.49,dk),lerp(.66,.54,dk));}
 // rain
 const R=WXV.rain,Sp=WXV.spl,show=dk>.02,d=CAM.dist;R.visible=show;Sp.visible=show&&d<165;if(!show)return;
 WXV.wa+=rdt*.04*Math.sin(WXV.time*.031);
 const p=CAM.pitch,cp=Math.cos(p),cx=CAM.x-Math.sin(CAM.yaw)*d*cp*.2,cz=CAM.z-Math.cos(CAM.yaw)*d*cp*.2,
  L=Math.log2(Math.max(1,d)/WX_D0),H=Math.max(10,d*Math.sin(p)*1.05+3),U=R.material.uniforms;
 renderer.getDrawingBufferSize(WXV.res);U.uRes.value.copy(WXV.res);
 for(let s=0;s<2;s++){const [j,wt]=wxOct(L,s),W=WX_D0*WX_WF*Math.pow(2,j),sc=W/(WX_WF*100),v=60*Math.pow(sc,.85);
  WXV.ph[s]=(WXV.ph[s]+rdt*v/H)%64;U.uW.value.setComponent(s,W);U.uWt.value.setComponent(s,wt);U.uPh.value.setComponent(s,WXV.ph[s]);U.uLen.value.setComponent(s,3*Math.pow(sc,.95));
  Sp.material.uniforms.uW.value.setComponent(s,W);Sp.material.uniforms.uWt.value.setComponent(s,wt);Sp.material.uniforms.uR.value.setComponent(s,.32*Math.pow(sc/.22,.55));}
 U.uC.value.set(cx,cz);U.uH.value=H;U.uWind.value.set(Math.cos(WXV.wa),Math.sin(WXV.wa));U.uPx.value=1.5*renderer.getPixelRatio();
 U.uNear.value=Math.max(1.5,d*.08);U.uFar.value=d*2.6;U.uRef.value=d*.6;U.uA.value=(.45+.3*dk)*(1+.3*clamp((d-60)/240,0,1));
 R.geometry.instanceCount=Math.round(WX_MAXD*Math.min(1,dk*1.15))&~1;
 if(Sp.visible){const V=Sp.material.uniforms;V.uC.value.set(cx,cz);V.uT.value=WXV.time;V.uA.value=.55*(1-clamp((d-110)/55,0,1));
  Sp.geometry.instanceCount=Math.round(WX_MAXS*dk*dk)&~1;}}
if(location.search.includes('debug'))window.__wx={WX,WXV,set:wxForce,sim:wxSim,frame:wxFrame,save:wxSave,load:wxLoad,reset:wxReset,raining:wxRaining};
