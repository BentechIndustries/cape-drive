'use strict'
// ---------------------------------------------------------------- the Cape fur seals of the Seal Landing
// They sleep in a heap on the stone platform of city/seal-landing.js, two of them in old tyres. Now and then one lifts its
// head, barks, shuffles into the water for a swim or comes out again. Whoever climbs over the railing sees them leave: they
// gallop to the edge and dive, and come back once the platform has been empty for a while. Nothing can hurt them. They are in
// no list of things that can be hit, and where one can't get out of the way in time the player is moved aside.
//
// All seals are one instanced mesh, bent in the vertex shader: `bend` is lift of the head, curl of the whole body, turn of the
// head and beat of the tail, and `kind` is how much of a bull it is, how wet, and how far the flippers are spread.
// The barks are worked out here, like the tyres in city/car-sounds.js. There are no recordings.
if(isGL){
const P=CITY.sealLanding,LEVEL=water.geometry.attributes.position.getY(0),[HX,HZ]=P.at(11,-3.5)
const NEAR=170,SEEN=320 // metres: from here on they move, and from here on they are drawn
const FLEE=4.6,SHY=1.35 // how close is too close, on the platform and behind the railing
const chance=(a,b)=>a+(b-a)*Math.random(),angle=d=>Math.atan2(Math.sin(d),Math.cos(d))

// ---------------------------------------------------------------- the body: one metre from tail to nose along z, its middle line at nought
function shapeOf(){
 let p=[],n=[],c=[],add=(g,colour)=>{g=g.index?g.toNonIndexed():g;let a=g.attributes.position,b=g.attributes.normal;for(let i=0;i<a.count;i++){p.push(a.getX(i),a.getY(i),a.getZ(i));n.push(b.getX(i),b.getY(i),b.getZ(i));let q=colour(a.getX(i),a.getY(i),a.getZ(i));c.push(q,q,q)}}
 // z, height of the middle, half width, half height
 const R=[[-.512,-.05,.001,.001],[-.5,-.05,.014,.013],[-.46,-.045,.038,.034],[-.38,-.03,.066,.06],[-.27,-.012,.1,.09],[-.13,0,.128,.112],[.02,.002,.142,.124],[.14,.008,.138,.126],[.23,.018,.112,.112],[.3,.03,.086,.09],[.355,.04,.071,.075],[.4,.046,.068,.07],[.44,.044,.058,.058],[.468,.034,.041,.041],[.492,.028,.032,.031],[.51,.027,.018,.018],[.515,.027,.001,.001]]
 const N=CITY.small?10:14,q=[],ix=[];R.forEach(([z,y,w,h])=>{for(let k=0;k<N;k++){let a=k/N*2*PI;q.push(w*sin(a),y+h*cos(a)*(cos(a)<0?.94:1),z)}})
 for(let i=1;i<R.length;i++)for(let k=0;k<N;k++){let a=(i-1)*N+k,b=(i-1)*N+(k+1)%N;ix.push(a,a+N,b,b,a+N,b+N)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.setIndex(ix);g.computeVertexNormals()
 add(g,(x,y,z)=>.72+.1*Math.sin(x*41+z*23)*Math.sin(z*37-y*19)+1.6*clamp(-y-.01,0,.12)+(z>.46?.25:0)) // paler below and on the muzzle
 let blob=(w,h,d,x,y,z,colour,rx=0,ry=0,rz=0,m=7)=>{let o=new T.SphereGeometry(1,m,Math.max(4,m-2));o.scale(w,h,d);o.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z));add(o,()=>colour)}
 for(let s of [-1,1]){
  blob(.036,.012,.14,s*.17,-.094,.075,.5,.02,-s*.95,s*.12,8);blob(.034,.024,.075,s*.1,-.074,.13,.8,0,-s*.7,s*.5) // front flipper and its shoulder
  blob(.026,.009,.085,s*.036,-.066,-.525,.4,.1,s*.32,0) // hind flipper
  blob(.008,.0095,.008,s*.044,.066,.443,.02,0,0,0,6);blob(.004,.005,.017,s*.066,.064,.385,.85,.5,s*.4,0,5)} // eye and ear
 blob(.012,.009,.008,0,.037,.51,.04,0,0,0,6)
 g=new T.BufferGeometry();for(let [k,v] of [['position',p],['normal',n],['color',c]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));return g}
const BEND=`attribute vec4 bend;attribute vec3 kind;varying float vWet;
void arc(inout vec2 p,inout vec2 n,float from,float len,float a){ // p.x runs along the body, p.y is the way it bends
 if(abs(a)<1e-3||p.x<=from)return;float t=clamp((p.x-from)/len,0.,1.),over=max(p.x-from-len,0.),r=len/a,s=sin(a*t),c=cos(a*t),h=p.y;
 p=vec2(from+r*s+over*c-h*s,r*(1.-c)+over*s+h*c);n=vec2(n.x*c-n.y*s,n.x*s+n.y*c);}
void seal(inout vec3 p,inout vec3 n){
 float mane=kind.x*smoothstep(0.,.17,p.z)*(1.-smoothstep(.3,.43,p.z));p.xy*=1.+mane*.5;
 if(abs(p.x)>.112&&p.y<-.055&&p.z>-.08&&p.z<.22){float o=abs(p.x)-.112;p.x=sign(p.x)*(.112+o*kind.z);p.z-=o*(1.-kind.z)*.9;}
 vec2 a=p.zy,b=n.zy;arc(a,b,.335,.08,-bend.x*.62);arc(a,b,.1,.22,bend.x);p.zy=a;n.zy=b;
 a=vec2(-p.z,p.y);b=vec2(-n.z,n.y);arc(a,b,.05,.4,bend.w);p.z=-a.x;p.y=a.y;n.z=-b.x;n.y=b.y;
 a=p.zx;b=n.zx;arc(a,b,.22,.16,bend.z);arc(a,b,-.08,.36,bend.y);p.zx=a;n.zx=b;
 a=vec2(-p.z,p.x);b=vec2(-n.z,n.x);arc(a,b,.08,.4,bend.y);p.z=-a.x;p.x=a.y;n.z=-b.x;n.x=b.y;}
`
const bent=s=>{s.vertexShader=BEND+s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normal,sealAt=position;seal(sealAt,objectNormal);vWet=kind.y;').replace('#include <begin_vertex>','vec3 transformed=position,sealN=normal;seal(transformed,sealN);vWet=kind.y;')}
const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,envMapIntensity:.5})
skin.onBeforeCompile=s=>{bent(s);s.fragmentShader='varying float vWet;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.28,vWet);diffuseColor.rgb*=mix(1.,.55,vWet);')}
skin.customProgramCacheKey=()=>'seal'
const dark=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});dark.onBeforeCompile=bent;dark.customProgramCacheKey=()=>'seal shadow'

// ---------------------------------------------------------------- who lies where: along the quay, away from the water, heading in degrees, roll, length, bull
// the last number names the ones it lies across
const BEDS=[[10.2,-4.7,20,0,1.5,0],[10.35,-4.0,28,.2,1.6,0],[10.9,-3.2,12,1.35,1.55,0],[12.1,-4.75,100,0,1.45,0],[12.45,-3.55,165,0,1.65,.1],[11.25,-4.2,72,.1,1.4,0,[0,1,3]],
 [9.1,-2.3,-35,0,1.55,0],[9.7,-1.35,4,1.5,1.5,0],[11.0,-2.0,200,0,1.45,0,[2]],[13.1,-1.9,118,0,2.15,1],[14.0,-3.3,78,0,1.5,0],[8.95,-4.2,95,-1.3,1.35,0],[13.2,-4.35,40,1.4,1.5,0],[11.9,-1.1,185,0,1.7,.15]]
const FEWER=[4,6,8,11,13]
const beds=BEDS.map(([u,v,a,roll,long,bull,on],i)=>({u,v,a:a*PI/180,roll,long,bull,on:on||[],i})).filter(b=>!CITY.small||!FEWER.includes(b.i))
const heading=(du,dv)=>{let [x,z]=P.at(0,0),[X,Z]=P.at(du,dv);return Math.atan2(X-x,Z-z)}
const FUR=[0x97836b,0x86725b,0xa18d75,0x75664f,0xa89882,0x8c7a63]
const seals=[]
function born(o){let s=Object.assign({x:0,z:0,y:0,r:0,roll:0,pitch:0,state:'rest',t:chance(0,9),lift:0,curl:0,look:0,tail:0,wet:0,spread:1,want:{lift:.08,curl:0,look:0},phase:chance(0,7),breath:chance(1.1,1.7),way:null,pace:0,voice:chance(0,1),up:0,near:99},o);s.tint=FUR[seals.length%FUR.length];seals.push(s);return s}
const heapOf=b=>b.on.some(i=>seals.some(s=>s.bed?.i===i&&s.state==='rest'))?.23:0
function lie(s){let b=s.bed;[s.x,s.z]=P.at(b.u,b.v);s.r=heading(Math.cos(b.a),Math.sin(b.a));s.roll=b.roll;s.state='rest';s.wet=0;s.want.curl=s.curl=chance(-.35,.35)}
for(let b of beds){let s=born({bed:b,long:b.long,bull:b.bull});lie(s)}
for(let s of seals)s.y=P.STONE+s.long*(Math.abs(s.roll)>.6?.13:.112)+heapOf(s.bed)
for(let [u,v] of P.tyres){let [x,z]=P.at(u,v);born({x,z,y:LEVEL+.42,r:chance(0,6),curl:1.25,long:1.15,bull:0,state:'tyre',want:{lift:-.15,curl:1.25,look:.3}})}
for(let i=0;i<(CITY.small?2:4);i++){let [x,z]=P.at(12+7*cos(i*1.6),-15+4*sin(i*1.6));born({x,z,y:LEVEL-.1,long:chance(1.35,1.7),bull:0,state:'swim',wet:1,way:null,loop:i*1.6,stay:Infinity})}

const COUNT=seals.length,mesh=new T.InstancedMesh(shapeOf(),skin,COUNT),bends=new T.InstancedBufferAttribute(new Float32Array(COUNT*4),4).setUsage(T.DynamicDrawUsage),kinds=new T.InstancedBufferAttribute(new Float32Array(COUNT*3),3).setUsage(T.DynamicDrawUsage)
mesh.geometry.setAttribute('bend',bends);mesh.geometry.setAttribute('kind',kinds);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.customDepthMaterial=dark
mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;Object.assign(mesh.userData,{still:true,moves:true,solid:false})
// the wide shadow map of the city is too coarse for them and is not drawn every frame
mesh.onBeforeShadow=(r,o,cam_,light)=>{mesh.count=light===wideSun.shadow.camera?0:COUNT};mesh.onAfterShadow=()=>{mesh.count=COUNT}
seals.forEach((s,i)=>mesh.setColorAt(i,C3(s.tint)));S.add(mesh)
const place=new T.Matrix4,turned=new T.Quaternion,size=new T.Vector3,spot=new T.Vector3,euler=new T.Euler(0,0,0,'YXZ')
function show(){
 seals.forEach((s,i)=>{let L=s.long*(1+.006*sin(s.phase*s.breath));mesh.setMatrixAt(i,place.compose(spot.set(s.x,s.y,s.z),turned.setFromEuler(euler.set(-s.pitch,s.r,s.roll)),size.set(L*(1+.02*sin(s.phase*s.breath)),L*(1+.025*sin(s.phase*s.breath)),s.long)))
  bends.setXYZW(i,s.lift,s.curl,s.look,s.tail);kinds.setXYZ(i,s.bull,s.wet,s.spread)})
 mesh.instanceMatrix.needsUpdate=bends.needsUpdate=kinds.needsUpdate=true}

// ---------------------------------------------------------------- the ways into the water and out of it
const l_=hypot(P.ledge[1][0]-P.ledge[0][0],P.ledge[1][1]-P.ledge[0][1]),out=[(P.ledge[1][1]-P.ledge[0][1])/l_,-(P.ledge[1][0]-P.ledge[0][0])/l_],mid=[(P.ledge[0][0]+P.ledge[1][0])/2,(P.ledge[0][1]+P.ledge[1][1])/2]
const off=(d,s=0)=>[mid[0]+out[0]*d-out[1]*s,mid[1]+out[1]*d+out[0]*s]
const EXITS=[[off(-.5,-1.2),off(.7,-1.2),off(2.6,-1.4)],[off(-.5,1),off(.7,1),off(2.6,1.3)],[[14.4,-2.4],[17,-2.6]]]
const LANDING=[off(2.4,0),off(.7,0),off(-.7,0)]
const world=q=>{let [x,z]=P.at(...q);return {x,z}}
function leave(s,from,hurry){
 let best=null,most=-1e9;for(let e of EXITS){let q=world(e[0]),d=hypot(q.x-s.x,q.z-s.z),far=from?hypot(q.x-from.x,q.z-from.z):Math.random()*3,k=far*1.4-d;if(k>most){most=k;best=e}}
 s.state='go';s.hurry=hurry;s.way=best.map(world);s.after='swim';s.stay=hurry?chance(16,34):chance(25,70);s.want.curl=0}
const home=s=>{s.state='go';s.hurry=false;s.way=[...LANDING.map(world),world([s.bed.u,s.bed.v])];s.after='rest'}

// ---------------------------------------------------------------- what each one does
const ease_=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-dt*k))
const floorOf=s=>P.floor(s.x,s.z)
function splash(s,what='land'){CITY.splash?.(what,{x:s.x,z:s.z,up:LEVEL},7)}
function head(s,aim,speed,turn,dt){let d=angle(aim-s.r);s.r+=clamp(d,-turn*dt,turn*dt);s.x+=sin(s.r)*speed*dt;s.z+=cos(s.r)*speed*dt;return d}
let visitor=0 // how long nobody has been down there
function act(s,dt,guest){
 s.phase+=dt;s.t-=dt;let w=s.want,g=guest?hypot(guest.x-s.x,guest.z-s.z):99;s.near=g
 if(s.state==='rest'){
  let base=P.STONE+s.long*(Math.abs(s.roll)>.6?.13:.112)+heapOf(s.bed);s.y=ease_(s.y,base,5,dt);s.wet=Math.max(0,s.wet-dt/70);s.pitch=ease_(s.pitch,0,6,dt);s.spread=ease_(s.spread,1,3,dt);s.tail=ease_(s.tail,0,3,dt);s.roll=ease_(s.roll,s.bed.roll,1.6,dt)
  if(guest&&(guest.on?g<FLEE:g<SHY)){leave(s,guest,true);if(Math.random()<.5)call(s,true);return}
  if(guest&&g<7&&Math.abs(s.roll)<.6){ // it keeps an eye on whoever stands at the railing
   if(s.t<0){s.t=chance(2,7);w.lift=chance(.1,1);if(Math.random()<.25)call(s)}
   w.look=w.lift>.35?clamp(angle(Math.atan2(guest.x-s.x,guest.z-s.z)-s.r),-1.1,1.1):0
  }else if(s.t<0){
   let k=Math.random();s.t=chance(4,16);w.look=0
   if(k<.3){w.lift=chance(.5,1.15);w.look=chance(-.8,.8);s.t=chance(2,5);if(Math.random()<.5)call(s)}
   else if(k<.4)w.curl=chance(-.6,.6)
   else if(k<.415&&!CITY.small)leave(s,null,false)
   else w.lift=chance(-.08,.12)}
 }else if(s.state==='tyre'){
  s.y=LEVEL+.42+.03*sin(townUniform.clockT.value*.9+s.long*9);if(s.t<0){s.t=chance(5,18);w.lift=Math.random()<.35?chance(.4,.9):-.15}
 }else if(s.state==='go'){
  let q=s.way[0],d=hypot(q.x-s.x,q.z-s.z),f=floorOf(s),wet=f===null
  let speed=wet?1.7:s.hurry?2.5:.62,aim=Math.atan2(q.x-s.x,q.z-s.z),turn=s.hurry?7:2.4;s.pace+=dt*(wet?5:s.hurry?11:6.5)
  let miss=Math.abs(angle(aim-s.r));head(s,aim,speed*(miss>1?.15:miss>.5?.6:1),turn,dt);s.roll=ease_(s.roll,0,6,dt);w.look=0;w.curl=clamp(angle(aim-s.r),-.7,.7)
  if(wet){
   if(!s.under){s.under=true;s.fall=0}
   s.fall=(s.fall||0)-9.81*dt;let deep=LEVEL-.16;if(s.y>deep){s.y=Math.max(deep-.25,s.y+s.fall*dt);s.pitch=ease_(s.pitch,-.7,6,dt);if(s.y<=LEVEL-.02){s.fall=0;if(!s.wetNow){s.wetNow=true;splash(s)}}}else{s.y=ease_(s.y,deep,2.5,dt);s.pitch=ease_(s.pitch,0,2.5,dt)}
   if(s.wetNow)s.wet=1;s.spread=ease_(s.spread,.25,4,dt);s.tail=.35*sin(s.pace*1.3);w.lift=.15
  }else{ // on land it throws its weight forward from the chest on to the hips and back
   s.under=s.wetNow=false;let hop=Math.max(0,sin(s.pace)),stand=f+s.long*.118
   if(stand>s.y+.05&&s.y<stand){s.y=Math.min(stand,s.y+3.2*dt);s.pitch=ease_(s.pitch,.75,9,dt)}else{s.y=ease_(s.y,stand+hop*(s.hurry?.1:.05),stand<s.y?9:12,dt);s.pitch=ease_(s.pitch,.16*sin(s.pace),12,dt)}
   s.spread=ease_(s.spread,.75,4,dt);s.tail=.3*Math.max(0,-sin(s.pace));w.lift=.75}
  if(d<(s.way.length>1?.45:s.after==='rest'?.12:.8)){s.way.shift();if(!s.way.length){
   if(s.after==='swim'){s.state='swim';s.loop=chance(0,6);s.t=s.stay}
   else s.state='settle'}}
  if(s.after==='rest'&&guest?.on)leave(s,guest,true)
 }else if(s.state==='settle'){ // turn round until it lies as it likes, and flop down
  let aim=heading(Math.cos(s.bed.a),Math.sin(s.bed.a)),d=head(s,aim,0,2,dt);s.y=ease_(s.y,P.STONE+s.long*.115,6,dt);s.pitch=ease_(s.pitch,.1*sin(s.phase*6),6,dt);if(Math.abs(d)<.05){s.state='rest';s.t=chance(3,9);w.lift=.05;w.curl=chance(-.35,.35)}
 }else if(s.state==='swim'){
  if(s.bed&&(s.stay-=dt)<0&&visitor>12&&seals.filter(o=>o.state==='go'&&o.after==='rest').length<3){home(s);return}
  s.loop+=dt*.13;let q=world([12+8*cos(s.loop+s.voice*2),-14.5+4.2*sin(s.loop*1.0+s.voice*2)]),aim=Math.atan2(q.x-s.x,q.z-s.z),d=head(s,aim+.5*sin(s.phase*.5),1.25+.35*sin(s.phase*.6),1.3,dt)
  // up for air, then under for a while with only the back showing
  let dive=sin(s.phase*.55+s.voice*6),to=LEVEL-(dive>.15?.09:.09+.34*(.15-dive));s.pitch=ease_(s.pitch,clamp((to-s.y)*3,-.45,.4),3,dt);s.y=ease_(s.y,to,2,dt)
  s.wet=1;s.roll=ease_(s.roll,-clamp(d,-1,1)*.6,3,dt);s.spread=ease_(s.spread,.3+.4*Math.max(0,sin(s.phase*3)),6,dt);s.tail=.32*sin(s.phase*5.2);w.lift=dive>.15?.55:.05;w.curl=clamp(d,-.6,.6);w.look=0
  if(floorOf(s)!==null){let [cx,cz]=P.at(12,-15);s.r=Math.atan2(cx-s.x,cz-s.z);s.x+=sin(s.r)*dt*2;s.z+=cos(s.r)*dt*2}}
 s.lift=ease_(s.lift,w.lift+(s.open||0)*.12,s.hurry&&s.state==='go'?8:3,dt);s.curl=ease_(s.curl,w.curl,2.5,dt);s.look=ease_(s.look,w.look,3,dt)
 s.open=Math.max(0,(s.open||0)-dt*2.5)}
// nobody walks through a seal
function aside(){
 let h=onfoot.hero;if(h.mode!=='foot'||!h.grounded||h.move)return
 for(let s of seals){if(s.state==='swim'||s.state==='tyre'||Math.abs(h.y-(s.y-s.long*.1))>.8)continue
  let a=clamp((person.x-s.x)*sin(s.r)+(person.z-s.z)*cos(s.r),-s.long*.42,s.long*.42),dx=person.x-s.x-a*sin(s.r),dz=person.z-s.z-a*cos(s.r),d=hypot(dx,dz),least=.36+s.long*.12;if(d>=least)continue
  if(d<.01){dx=1;dz=0;d=1}
  let x=person.x,z=person.z,k=Math.min(least-d,.12)/d;onfoot.carry(dx*k,dz*k);if(hypot(person.x-x,person.z-z)<.01&&s.state==='rest')leave(s,person,true)}}

// ---------------------------------------------------------------- voices
const RATE=22050,voices=[];let bus=null
// a hoarse bark, or the drawn out bleat of a cow: a rough buzz of the throat and some breath, through the hollows of the mouth
function voice(kind,k){
 let bark=kind==='bark',long=bark?chance(.2,.3):chance(.6,1),n=Math.floor(RATE*long),out=new Float32Array(n),f0=bark?150-45*k:255-60*k,at=0,shake=chance(17,26),wob=0
 let holes=(bark?[[520,5,1],[1050,6,.75],[2300,7,.28]]:[[680,6,1],[1350,8,.7],[2600,8,.3]]).map(([hz,q,g])=>({f:2*Math.sin(PI*hz*(1.1-.2*k)/RATE),d:1/q,g,low:0,band:0}))
 for(let i=0;i<n;i++){
  let t=i/n,rise=bark?1+.35*Math.sin(PI*Math.min(1,t*1.3)):1+.22*Math.sin(PI*Math.min(1,t*1.6))-.18*t
  wob+=.002*(Math.random()*2-1-wob*2);at+=f0*rise*(1+wob*3+(bark?0:.05*Math.sin(2*PI*shake*i/RATE)))/RATE;let q=at%1,half=Math.floor(at)%2 // every other beat of the throat is weaker, which makes it hoarse
  let buzz=(q<.12?q/.12:Math.exp(-(q-.12)*5))*(half?.55:1)-.24,air=(Math.random()*2-1)*(bark?.34:.2)*(q<.5?1:.4),x=buzz+air,y=0
  for(let o of holes){for(let e=0;e<2;e++){o.low+=o.f/2*o.band;let high=x-o.low-o.d*o.band;o.band+=o.f/2*high}y+=o.band*o.g*o.d*2.4}
  let env=Math.min(1,t*(bark?14:9))*Math.pow(Math.max(0,1-t),bark?.7:.55)*(bark?1:.82+.18*Math.sin(2*PI*shake*i/RATE+1));out[i]=y*env}
 let top=1e-6;for(let x of out)top=Math.max(top,Math.abs(x));for(let i=0;i<n;i++)out[i]*=.9/top
 return {kind,data:out}}
const LIST=[['bark',.1],['bark',.45],['bark',.8],['bark',1],['bleat',.1],['bleat',.5],['bleat',.9]]
CITY.sealVoices=()=>LIST.map(q=>voice(...q)) // for listening to them outside the game
function ready(){ // one clip a time, so that no frame waits for them
 let ctx=motorCtx;if(muted||paused||launching||!ctx||ctx.state!=='running')return false
 if(!bus){bus=ctx.createDynamicsCompressor();bus.threshold.value=-14;bus.ratio.value=5;bus.connect(CITY.mix('street'))}
 if(voices.length<LIST.length){let v=voice(...LIST[voices.length]),b=ctx.createBuffer(1,v.data.length,RATE);b.copyToChannel(v.data,0);voices.push({kind:v.kind,b});return false}
 return true}
let talk=[]
function call(s,loud){
 let bull=s.bull>.5,kind=bull||Math.random()<.45?'bark':'bleat',times=kind==='bark'?1+Math.floor(chance(1,bull?6:4)):1
 for(let i=0,t=0;i<times;i++){talk.push({s,kind,at:t,loud});t+=chance(.3,.42)}
 if(talk.length>14)talk.length=14}
function speak(dt,x,z){
 for(let q of talk)q.at-=dt
 let due=talk.filter(q=>q.at<=0);if(!due.length)return;talk=talk.filter(q=>q.at>0)
 for(let {s,kind,loud} of due){s.open=1;let d=hypot(s.x-x,s.z-z);if(d>75||voices.length<LIST.length||muted||paused||motorCtx?.state!=='running')continue
  let ctx=motorCtx,pick=voices.filter(v=>v.kind===kind),src=ctx.createBufferSource(),gain=ctx.createGain(),tone=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.()
  src.buffer=pick[Math.min(pick.length-1,Math.floor((s.bull>.5?.6:s.voice*.8)*pick.length+Math.random()))].b;src.playbackRate.value=(s.bull>.5?.82:1.02+.18*s.voice)*chance(.95,1.06)
  gain.gain.value=(loud?.3:.22)*chance(.75,1.1)/(1+(d/7)**1.6);tone.type='lowpass';tone.frequency.value=9000/(1+d*.045)
  src.connect(tone).connect(gain);if(pan){let way=new T.Vector3;cam.getWorldDirection(way);pan.pan.value=clamp(((s.x-x)*-way.z+(s.z-z)*way.x)/(d||1),-1,1)*.7*Math.min(1,d/3);gain.connect(pan).connect(bus)}else gain.connect(bus)
  src.onended=()=>{gain.disconnect();pan?.disconnect()};src.start()}}

// ---------------------------------------------------------------- once a frame
let chat=2;const look=new T.Vector3,before=CITY.step
function live(x,z,dt){
 let d=hypot(x-HX,z-HZ);cam.getWorldDirection(look)
 mesh.visible=d<SEEN&&(d<45||(HX-cam.position.x)*look.x+(HZ-cam.position.z)*look.z>-20)
 if(d>NEAR||paused)return
 dt=Math.min(dt,.05);if(!(dt>0))return
 // on: down on the platform with them. Whoever stands on the quay above or on the steps doesn't count
 let guest=null;if(walk&&d<30){let f=P.floor(person.x,person.z),y=onfoot.hero.y;if(Math.abs(y-P.STONE)<1.5)guest={x:person.x,z:person.z,on:f===P.STONE||f===P.LEDGE}}
 visitor=guest?.on?0:visitor+dt
 for(let s of seals)act(s,dt,guest)
 // those on the move give each other room
 for(let s of seals)if(s.state==='go')for(let o of seals)if(o!==s&&o.state==='go'){let dx=s.x-o.x,dz=s.z-o.z,q=hypot(dx,dz);if(q<.7&&q>.01){s.x+=dx/q*dt*.8;s.z+=dz/q*dt*.8}}
 if(guest)aside()
 if(d<75){ready();if((chat-=dt)<0){chat=chance(1.2,6.5);let up=seals.filter(s=>s.state==='rest');if(up.length)call(up[Math.floor(Math.random()*up.length)])}speak(dt,x,z)}
 if(mesh.visible)show()}
show()
CITY.step=(x,z,dt)=>{let r=before(x,z,dt);live(x,z,dt);return r}
CITY.seals={list:seals,live,call}
}
