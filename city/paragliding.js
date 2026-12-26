'use strict'
// Paragliding from the two launches on Lion's Head and the one on Signal Hill. Where the launches and landing fields
// are, and which way pilots fly, follows the South African Hang Gliding and Paragliding Association's site guides.
// Speeds and sinking rates are those of an ordinary beginner's wing. The wind, a steady westerly, and the other
// pilots are made up.
//
// Near a launch, E takes a wing out. It is then overhead while the player walks as usual (index.html, onFoot), and
// lifts off once the player runs down the slope. From there step() here moves the player until they touch something.
CITY.glide=(()=>{
const {hero}=onfoot,V3=T.Vector3
const WIND={x:3.6,z:1.1} // where the air goes, metres a second
const TRIM=10.5,SLOW=7,FAST=14,SINK=1.1,LIFTOFF=8.4,CEILING=800
// name, where the mat is, which way to run (0 is north, a quarter turn is west), its size, whether nets hold the slope
const SITES=[
 {id:'flylion',x:225,z:2037,yaw:1.62,wide:9,long:13,nets:true,car:[915,2290]},
 {id:'flylow',x:293,z:2466,yaw:1.72,wide:7,long:10,nets:true},
 {id:'flysignal',x:1590,z:226,yaw:1.4,wide:11,long:15,car:[1640,190]}]
const FIELDS=[{x:-1050,z:3002},{x:476,z:-640}] // the oval at Camps Bay, the lawn on the Sea Point promenade
const angle=t=>Math.atan2(sin(t),cos(t)),near=(x,z)=>SITES.find(s=>hypot(s.x-x,s.z-z)<16)

// ---------------------------------------------------------------- shapes
const shape=()=>({p:[],c:[]}),tri=(o,c,...v)=>{for(let q of v){o.p.push(q[0],q[1],q[2]);o.c.push(...c)}}
const quad=(o,c,a,b,d,e)=>{tri(o,c,a,b,d);tri(o,c,a,d,e)}
const built=o=>{let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('color',new T.Float32BufferAttribute(o.c,3));g.computeVertexNormals();return g}
const add=(o,g,c,x,y,z,rx=0)=>{g=g.toNonIndexed().rotateX(rx).translate(x,y,z);let a=g.attributes.position;for(let i=0;i<a.count;i++){o.p.push(a.getX(i),a.getY(i),a.getZ(i));o.c.push(...c)}}
const strand=(o,c,a,b,w)=>{let [x,y,z]=a,[X,Y,Z]=b;quad(o,c,[x-w,y,z],[x+w,y,z],[X+w,Y,Z],[X-w,Y,Z]);quad(o,c,[x,y,z-w],[x,y,z+w],[X,Y,Z+w],[X,Y,Z-w])}
// The wing is an arc over the pilot, 11 m from tip to tip, flying towards -z. Its lines meet at two straps.
const HANG=1.45,R_=7.2,CELLS=22,WIDE=.76
const rib=i=>{ // the outline of one rib: along the top to the back edge, and along the underside
 let t=(i/CELLS*2-1)*WIDE,k=t/WIDE,chord=2.65*Math.sqrt(1-.78*k*k),at=(f,h)=>[(R_+h)*sin(t),HANG+6.5-R_+(R_+h)*cos(t),-.95+.35*k*k+f*chord]
 return {top:[[0,.02],[.05,.12],[.2,.17],[.45,.14],[.75,.07],[1,0]].map(([f,h])=>at(f,h*chord)),under:[[0,.02],[.06,-.03],[.4,-.03],[1,0]].map(([f,h])=>at(f,h*chord))}}
function wing(o,lineWidth,tie=[.23,HANG,0]){
 for(let i=0;i<CELLS;i++){
  let a=rib(i),b=rib(i+1),k=Math.abs(i+.5-CELLS/2)/(CELLS/2),c=k>.82?.42:k>.5&&k<.62?.5:1
  for(let j=0;j<5;j++)quad(o,j===0?[.16,.16,.16]:[c,c,c],a.top[j],b.top[j],b.top[j+1],a.top[j+1])
  for(let j=0;j<3;j++)quad(o,j===0?[.1,.1,.1]:[c*.86,c*.86,c*.86],a.under[j+1],b.under[j+1],b.under[j],a.under[j])}
 for(let i=1;i<CELLS;i+=lineWidth>.01?3:2){let r=rib(i),s=i<CELLS/2?-tie[0]:tie[0];for(let j of [1,2,3])strand(o,[.3,.3,.3],[s,tie[1],tie[2]+.02*j],r.under[j],lineWidth)}
 return o}
function pilot(o){
 let suit=[.35,.35,.38],dark=[.09,.09,.1],skin=[.5,.32,.22]
 add(o,new T.BoxGeometry(.44,.62,.3),dark,0,1.02,.2,-.35);add(o,new T.BoxGeometry(.42,.2,.62),dark,0,.74,-.06,.12)
 add(o,new T.BoxGeometry(.38,.5,.2),suit,0,1.13,.02,-.3);add(o,new T.SphereGeometry(.15,9,7),[.9,.9,.9],0,1.55,.02);add(o,new T.SphereGeometry(.1,7,5),skin,0,1.51,-.07)
 for(let s of [-1,1]){add(o,new T.BoxGeometry(.15,.15,.5),suit,s*.12,.86,-.4,.1);add(o,new T.BoxGeometry(.12,.46,.12),suit,s*.12,.64,-.72,-.5);add(o,new T.BoxGeometry(.1,.1,.27),dark,s*.12,.42,-.86,-.2)
  add(o,new T.BoxGeometry(.09,.5,.09),suit,s*.27,1.5,-.08,.15);add(o,new T.BoxGeometry(.08,.1,.08),skin,s*.27,1.78,-.12)}
 return o}
const cloth=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x1c1c1c})

// ---------------------------------------------------------------- the launches and landing fields
{
 // a cloth laid on the slope, `a` across and `b` along the run
 let laid=(o,s,a0,b0,w,l,up,colour)=>{
  let c=cos(s.yaw),n=sin(s.yaw),at=(a,b)=>{let x=s.x+a*c-b*n,z=s.z-a*n-b*c;return [x,gnd(x,z)+up,z]},I=Math.ceil(w),J=Math.ceil(l)
  for(let i=0;i<I;i++)for(let j=0;j<J;j++){let col=colour((i+.5)/I,(j+.5)/J);if(!col)continue;let u=k=>a0+w*k/I,v=k=>b0+l*k/J;quad(o,col,at(u(i),v(j)),at(u(i+1),v(j)),at(u(i+1),v(j+1)),at(u(i),v(j+1)))}}
 let sock=(o,x,z)=>{let y=gnd(x,z),t=Math.atan2(WIND.x,WIND.z),L=1.9
  add(o,new T.CylinderGeometry(.04,.05,5,6),[.75,.75,.75],x,y+2.5,z)
  for(let k=0;k<5;k++)for(let i=0;i<8;i++){let at=(k,i)=>{let r=.3-.035*k,a=i*PI/4,f=k*L/5,d=r*cos(a);return [x+sin(t)*f+cos(t)*d,y+4.75-f*.22+r*sin(a),z+cos(t)*f-sin(t)*d]};quad(o,k%2?[.95,.95,.95]:[1,.24,.03],at(k,i),at(k,i+1),at(k+1,i+1),at(k+1,i))}}
 let put=(o,x,z)=>{let g=built(o),q=g.attributes.normal;for(let i=0;i<q.count;i++)if(q.getY(i)<0)q.setXYZ(i,-q.getX(i),-q.getY(i),-q.getZ(i))
  g.computeBoundingSphere();let m=new T.Mesh(g,cloth);m.boundingSphere=g.boundingSphere.clone();m.userData.still=true;m.userData.solid=false;m.receiveShadow=true;S.add(m);sectors.push([m,1])}
 for(let s of SITES){
  let o=shape(),side=s.wide/2,c=cos(s.yaw),n=sin(s.yaw),spot=(a,b)=>[s.x+a*c-b*n,s.z-a*n-b*c]
  if(s.nets){ // cords every 80 cm both ways, pegged over the loose ground
   let W=s.wide+10,L=s.long+12,a0=-W/2,b0=-s.long/2-4,cord=()=>[.055,.05,.03]
   for(let a=0;a<=W;a+=.8)laid(o,s,a0+a,b0,.05,L,.06,cord)
   for(let b=0;b<=L;b+=.8)laid(o,s,a0,b0+b,W,.05,.06,cord)}
  laid(o,s,-side,-s.long/2,s.wide,s.long,.1,(u,v)=>{let k=.9+.2*hash(Math.floor(u*9),Math.floor(v*9));return [.018*k,.085*k,.03*k]})
  // one pilot's wing spread out behind the mat, ready to go
  laid(o,s,-side-3,-s.long/2-4,10,3,.14,(u,v)=>Math.abs(v-.3-1.5*(u-.5)**2)<.36?(u*10&1?[.75,.06,.10]:[.9,.9,.9]):null)
  sock(o,...spot(side+2.5,-1));put(o)
  for(let [a,b,r] of [[side+1.2,-3,1.2],[side+2,-4,-2],[-side-1.5,-s.long/2+.5,0]]){let [x,z]=spot(a,b),h=spawnWalker(x,z,s.yaw+PI+r,0);if(h){h.idle=true;h.run=false;h.manner={pose(h){h.lift=footing(h.x,h.z)-townGnd(h.x,h.z)}};h.habits={sea:1};h.rank=hash(h.homeX,h.homeZ)}}}
 for(let f of FIELDS){let o=shape();sock(o,f.x,f.z);put(o)}
 // no shrubs or stones where people run
 let was=CITY.clearing
 CITY.clearing=(x,z)=>{for(let s of SITES){let X=x-s.x,Z=z-s.z,a=X*cos(s.yaw)-Z*sin(s.yaw),b=-X*sin(s.yaw)-Z*cos(s.yaw);if(Math.abs(a)<s.wide/2+5&&b>-s.long/2-6&&b<s.long/2+28)return true}return was?.(x,z)||false}}
// The oval lies just past the edge of the map. It is drawn like the rest, so whoever lands there can walk back in.
CITY.landing=(x,z)=>x<-840&&(hypot((x+1050)/72,(z-3002)/62)<1||x>-1060&&Math.abs(z-3003)<26)

// ---------------------------------------------------------------- the air
// Wind that meets a slope goes up along it, and down behind it. That fades with height above the ground.
function lift(x,z,y){
 let d=45,over=Math.max(0,y-gnd(x,z)),up=(WIND.x*(gnd(x+d,z)-gnd(x-d,z))+WIND.z*(gnd(x,z+d)-gnd(x,z-d)))/(2*d)
 return clamp(up*1.15,-1.4,2.9)*Math.exp(-over/95)*clamp((CEILING-y)/90,0,1)}

// How far past the edge of the map a place is. Pilots may go a little way out over the sea.
const ROAM=260
function beyond(x,z){
 if(inside(x,z,perimeter))return 0
 let best=1e9;perimeter.forEach(([X,Z],i)=>{let [u,v]=perimeter[(i+1)%perimeter.length],dx=u-X,dz=v-Z,t=clamp(((x-X)*dx+(z-Z)*dz)/(dx*dx+dz*dz||1),0,1);best=Math.min(best,hypot(x-X-t*dx,z-Z-t*dz))})
 return best}

// ---------------------------------------------------------------- flying
let kit=null,air=null,gone=null,falling=false,loosen=0,fold=0,far=false,note='',noteT=0,wasE=0
// The player's own lines meet higher up and further forward, at the top of the two risers beside the head
const EYE=1.68,TIE=[.24,EYE+.30,-.20],mine=new T.Mesh(built(wing(shape(),.004,TIE)),cloth.clone())
mine.material.color.set(0xff7a35)
const inScene=m=>{m.visible=false;m.frustumCulled=false;m.rotation.order='YXZ';m.userData.still=true;m.userData.solid=false;m.userData.moves=true;S.add(m);return m}
inScene(mine).castShadow=true
const say=t=>{note=t;noteT=6}
function drop(){ // out of the air, one way or another
 if(air){vx=0;vz=0}
 air=null;kit=null;hero.roll=0;far=false;hero.mode='foot'}
// From the wing, or in a fall, on to the banner of the plane in city/banner-plane.js, and from there back under the wing
const riding=()=>CITY.banner?.riding
function catchBanner(){
 if(!CITY.banner?.hold())return false
 let was=far;if(air)letGo();falling=false;far=was;loosen=0;return true}
function release(){
 let o=CITY.banner.letGo(),was=far;drop();if(!o)return
 kit={up:.25,head:o.heading,run:0};air={heading:o.heading,speed:LIFTOFF,bank:0,vy:-3,t:3,lift:0,wait:0,brake:0};far=was;gone=null;fold=0;hero.grounded=false}
function takeOff(heading,speed){
 air={heading,speed:Math.max(speed,LIFTOFF),bank:0,vy:.6,t:0,lift:0,wait:0,brake:0}
 hero.y+=.1;hero.grounded=false;hero.wall=hero.move=null;hero.tuck=hero.dodge=null;hero.slide=0;hero.skid=false;hero.run=0;kit.up=1}
// Let go in the air: the player falls from there as from anywhere else, and the empty wing blows away.
function letGo(){
 let h=air,to=[vx,vz]
 gone={at:mine.position.clone(),turn:mine.rotation.clone(),v:new V3(vx,h.vy+1.5,vz),t:0,side:h.bank<0?-1:1}
 drop();falling=true;loosen=1;[vx,vz]=to;vy=h.vy
 hero.top=hero.took=hero.y;hero.air=0;hero.grounded=hero.leap=false;hero.cool=.3}
function fall(dt){
 vy=Math.max(vy,-55) // the air holds a falling body back
 if(!walk||hero.grounded||hero.mode!=='foot'){falling=false;return false}
 if(onfoot.inBounds(person.x,person.z))return false // onFoot() in index.html does the rest
 // over the sea or past the edge of the map there is nothing to land on
 vy-=11.2*dt;hero.air+=dt;hero.clock+=dt;person.x+=vx*dt;person.z+=vz*dt;hero.y+=vy*dt
 let floor=footing(person.x,person.z)
 if(hero.y<=floor){hero.y=floor;falling=false;onfoot.settle();lost(floor)}else onfoot.settle()
 return true}
function lost(floor){say(floor<-.6?'You came down in the sea. Back to the launch':'You came down past the edge of the map. Back to the launch');vx=vy=vz=0;person.set(home.x,0,home.z);onfoot.clearCheckpoint();hero.x=NaN;fold=0}
function blowAway(dt){
 let g=gone,k=1-Math.exp(-dt*.5);g.t+=dt
 let floor=footing(g.at.x,g.at.z),down=g.at.y+EYE<floor+.4
 if(!down){g.v.x+=(WIND.x*1.3-g.v.x)*k;g.v.z+=(WIND.z*1.3-g.v.z)*k;g.v.y+=(-3.2-g.v.y)*k;g.at.addScaledVector(g.v,dt)
  g.turn.y+=g.side*.5*dt;g.turn.x=.5*sin(g.t*1.1);g.turn.z+=g.side*(.35+.3*sin(g.t*1.7))*dt}
 else g.flat=(g.flat||0)+dt // it settles on the ground and is gone a little later
 let s=1-.35*ease(g.t/3),flat=1-.93*ease((g.flat||0)/1.2)
 mine.position.copy(g.at);mine.rotation.copy(g.turn);mine.scale.set(s,flat,1);mine.visible=true
 if(g.t>60||g.flat>12)gone=null}
function land(floor,ground){
 let hard=Math.max(0,-air.vy)+ground*.25,k=Math.min(1,4.2/(ground||1)),h=air.heading
 hero.y=hero.top=hero.took=floor;hero.grounded=true;hero.mode='foot';hero.air=0;hero.roll=0;CITY.flow.land(clamp(hard,3,12))
 vx=-sin(h)*ground*k;vz=-cos(h)*ground*k;vy=0;impactSound(hard>4?'land':'run',hard,person)
 fold=1.6;air=null;kit=null;far=false
 let on=CITY.landing(person.x,person.z)||hypot(FIELDS[1].x-person.x,FIELDS[1].z-person.z)<45;say(on?'A clean landing on the field':'Landed')}
// Returns true while the wing carries the player, and nothing else should move them.
function step(dt,up,down,brake){
 if(riding()){if(walk&&person.x===hero.x&&person.z===hero.z&&CITY.banner.carry(dt))return true;if(riding())CITY.banner.letGo();drop();return false}
 if(falling&&fall(dt))return true
 if(!kit)return false
 if(!walk||person.x!==hero.x||person.z!==hero.z){drop();return false} // taken elsewhere by the map
 kit.up=Math.min(1,kit.up+dt/1.4)
 if(!air){
  let go=hypot(vx,vz),head=go>1?Math.atan2(-vx,-vz):yaw,wind=-(WIND.x*-sin(head)+WIND.z*-cos(head)),X=person.x,Z=person.z
  kit.head+=angle(yaw-kit.head)*(1-Math.exp(-dt*4))
  kit.run=go>4.6?kit.run+go*dt:0
  if(kit.up<1||hero.mode!=='foot'||kit.run<7||go+wind<LIFTOFF-1)return false
  let fall=hero.y-footing(X-sin(head)*5,Z-cos(head)*5)
  if(fall<.45&&hero.grounded)return false
  takeOff(head,go+wind)}
 let h=air,x=person.x,z=person.z;h.t+=dt
 // the steering, which takes over by itself at the edge of the map
 let turn=Number(!!(keys.a||keys.arrowleft))-Number(!!(keys.d||keys.arrowright)),slow=down||brake,fast=(up||keys.shift)&&!slow
 if((h.wait-=dt)<0){h.wait=.06;h.lift=lift(x,z,hero.y);h.edge=beyond(x,z)>ROAM}
 if(h.edge){let back=angle(Math.atan2(-(700-x),-(1300-z))-h.heading);if(Math.abs(back)>.3)turn=Math.sign(back)}
 h.bank+=(turn*(slow?.72:.58)-h.bank)*(1-Math.exp(-dt*1.7))
 let spin=9.8*Math.tan(h.bank)/Math.max(8,h.speed)*dt;h.heading+=spin;yaw+=spin
 let was=h.speed;h.brake+=((slow?1:0)-h.brake)*(1-Math.exp(-dt*5))
 h.speed+=((slow?SLOW:fast?FAST:TRIM)-h.speed)*(1-Math.exp(-dt*(slow?1.1:.6)))
 // speed given up by braking turns into height, and the other way round
 let swap=(was-h.speed)/dt*h.speed/9.8*.75
 let sink=SINK*(1+.055*Math.max(0,h.speed-TRIM)**1.6+(h.speed<8?.25*(8-h.speed):0))/cos(h.bank)**1.6
 let want=h.lift-sink+swap+(h.t<2.6?1.7:0);h.vy+=(want-h.vy)*(1-Math.exp(-dt*3.5))
 vx=-sin(h.heading)*h.speed+WIND.x;vz=-cos(h.heading)*h.speed+WIND.z;vy=h.vy
 let ground=hypot(vx,vz),wall=onfoot.solids.first(x,z,vx/ground,vz/ground,1.4,hero.y+1)
 if(wall&&wall[0]<.5+ground*dt){ // a building in the way: the wing folds and the pilot drops beside it
  drop();vx=wall[1]*1.5;vz=wall[2]*1.5;vy=-1;hero.top=hero.y;hero.air=.2;fold=1.6;say('Your paraglider folded against a wall');onfoot.settle();return true}
 person.x=x+vx*dt;person.z=z+vz*dt
 let y=hero.y+h.vy*dt,floor=onfoot.floor(person.x,person.z,Math.max(hero.y,y)+.4)
 if(y<=floor&&h.t<2.6&&floor-hero.y<.5)y=floor
 hero.y=y;hero.top=y;hero.clock+=dt;hero.grounded=false;hero.air=1;hero.roll=h.bank*.55;hero.pace=ground;for(let k of ['eye','dip','duck','tilt','jolt'])hero[k]*=Math.exp(-dt*6);running=false;stride*=Math.exp(-dt*6)
 if(y<=floor&&h.t>=2.6){
  land(floor,ground);onfoot.settle()
  if(floor<-.6||!onfoot.inBounds(person.x,person.z))lost(floor)
  return true}
 onfoot.settle();return true}
let home={x:SITES[0].x,z:SITES[0].z}
// E: take the wing out at a launch or pack it up again, and let go of it in the air
function key(){
 if(!walk||mall?.on)return false
 if(riding()){release();return true}
 if((air||falling)&&catchBanner())return true
 if(air){letGo();return true}
 if(kit){kit=null;fold=.8;return true}
 let s=near(person.x,person.z);if(!s||canEnter()||hero.mode!=='foot')return false
 home={x:person.x,z:person.z};kit={up:0,head:yaw,run:0};fold=0;gone=null;return true}

// ---------------------------------------------------------------- the sound of the wind, filtered noise
let hiss=null,tone=null
function whistle(){
 if(!motorCtx||muted&&!hiss)return
 if(!hiss){if(!air&&!riding())return
  let n=motorCtx.sampleRate*2,b=motorCtx.createBuffer(1,n,motorCtx.sampleRate),d=b.getChannelData(0),s=motorCtx.createBufferSource();for(let i=0;i<n;i++)d[i]=Math.random()*2-1
  s.buffer=b;s.loop=true;tone=motorCtx.createBiquadFilter();tone.type='bandpass';tone.Q.value=.6;hiss=motorCtx.createGain();hiss.gain.value=0;s.connect(tone).connect(hiss).connect(motorCtx.destination);s.start()}
 // it is set again in every frame and dies away by itself when the frames stop, as in a pause
 let now=motorCtx.currentTime,speed=riding()?CITY.banner.state.speed:air?air.speed:falling?hypot(vx,vy,vz):0,level=muted?0:.05*Math.min(5,(speed/TRIM)**2)*ambient9.value/60
 tone.frequency.setTargetAtTime(260+Math.min(speed,30)*42,now,.2);hiss.gain.cancelScheduledValues(now);hiss.gain.setTargetAtTime(level,now,.15);hiss.gain.setTargetAtTime(0,now+.35,.1)}

// ---------------------------------------------------------------- other pilots, by day
// `soar` goes to and fro along a slope in a long figure of eight. `down` flies from a launch to a landing field and
// then starts again.
const others=[
 {kind:'soar',x:95,z:2080,along:1.5,far:330,wide:45,y:500,T:150,tint:0x2f8fe0},
 {kind:'soar',x:60,z:2200,along:1.35,far:420,wide:60,y:555,T:185,tint:0xe23b3b},
 {kind:'soar',x:1330,z:330,along:1.75,far:320,wide:45,y:372,T:140,tint:0xf3c623},
 {kind:'down',at:[[225,2037,475],[60,2060,462],[-150,2250,420],[-330,2520,340],[-560,2760,250],[-800,2960,165],[-1000,3090,110],[-1130,3010,62],[-1090,2950,32],[-1035,3000,7]],T:235,tint:0x53b84a},
 {kind:'down',at:[[1590,226,331],[1440,200,338],[1250,80,300],[1050,-90,245],[850,-300,170],[640,-520,95],[470,-700,55],[410,-640,28],[476,-645,4]],T:190,tint:0xd9569b}]
for(let o of others)if(o.at)o.line=new T.CatmullRomCurve3(o.at.map(([x,z,y])=>new V3(x,y,z)),false,'centripetal')
const flock=new T.InstancedMesh(built(pilot(wing(shape(),.012))),cloth,others.length)
flock.frustumCulled=false;flock.userData.still=true;flock.userData.solid=false;others.forEach((o,i)=>flock.setColorAt(i,new T.Color(o.tint)));S.add(flock)
const a_=new V3(),b_=new V3(),place=(o,t,v)=>{
 if(o.line)return o.line.getPointAt(clamp(t/o.T,0,1),v)
 let u=t/o.T*2*PI,f=o.far*sin(u),w=o.wide*sin(2*u);return v.set(o.x+cos(o.along)*w+sin(o.along-PI/2)*f*.25,o.y+9*sin(u*3),o.z+f)}
let day=0
function flyOthers(dt,x,z){
 day+=dt;let n=0
 if(hour>7.5&&hour<SUN.set)others.forEach((o,i)=>{
  let T_=o.T+(o.line?25:0),t=(day+i*57)%T_;if(t>o.T)return // folding up, and on the way back
  place(o,t,a_);if(hypot(a_.x-x,a_.z-z)>4500)return
  place(o,t+.6,b_);let head=Math.atan2(a_.x-b_.x,a_.z-b_.z);if(o.line&&t>o.T-.7)head=o.head??head
  let turn=angle(head-(o.head??head))/Math.max(dt,.001);o.head=head;o.bank=(o.bank||0)+(clamp(turn*1.1,-.6,.6)-(o.bank||0))*(1-Math.exp(-dt*2))
  dummy.position.copy(a_);if(o.line)dummy.position.y=Math.max(a_.y,footing(a_.x,a_.z)-.35)
  dummy.rotation.set(0,head,o.bank,'YXZ');dummy.scale.set(1,1,1);dummy.updateMatrix();flock.setMatrixAt(n,dummy.matrix);flock.setColorAt(n,tints[i]);n++})
 dummy.rotation.order='XYZ';flock.count=n;flock.visible=n>0;flock.instanceMatrix.needsUpdate=true;flock.instanceColor.needsUpdate=true}
const tints=others.map(o=>new T.Color(o.tint))

// ---------------------------------------------------------------- every frame
function frame(dt,x,z){
 noteT-=dt;fold=Math.max(0,fold-dt);loosen=Math.max(0,loosen-dt*4);if(!walk&&kit)drop()
 whistle();flyOthers(dt,x,z);CITY.banner?.frame(dt)
 if(gone&&!kit){blowAway(dt);return}
 let up=kit?kit.up:clamp(fold/1.6,0,1);mine.visible=walk&&up>0
 if(!mine.visible)return
 let head=air?air.heading:kit?kit.head:mine.rotation.y,e=up*up*(3-2*up)
 // it comes up from the ground behind the pilot, and goes back there after landing
 mine.rotation.set((1-e)*1.45+(air?(air.brake-.2)*.07:0),head,air?air.bank:.03*sin(hero.clock*1.3));mine.scale.set(.45+.55*e,.55+.45*e,1)
 // in the air everything swings about the eye, before that about the chest
 let pivot=air?EYE:1.2;mine.position.set(0,-pivot,0).applyQuaternion(mine.quaternion);mine.position.x+=person.x;mine.position.y+=hero.y+pivot;mine.position.z+=person.z}

// ---------------------------------------------------------------- the player in the harness
// This is the body of the first person view, posed the same way in both views. From behind city/hero-look.js draws the
// player in its place. The straps, brake lines and handles are rods, laid again in every frame.
const gear=cloth.clone();gear.onBeforeCompile=onfoot.arms[0].hand.material.onBeforeCompile // whole when close to the eye
// In short lengths, or a riser that passes the eye would end in mid-air
const RODS=26,rods=inScene(new T.InstancedMesh(new T.CylinderGeometry(1,1,1,7,10),new T.MeshLambertMaterial({emissive:0x1c1c1c}),RODS));rods.material.onBeforeCompile=gear.onBeforeCompile
rods.setColorAt(0,new T.Color(1,1,1))
// The seat board with its padded back lies close under the thighs and along the back. Its origin is at the hips. LINE runs
// from the front edge up to the shoulders: up and back, half the width, and how thick the padding behind it is.
const LINE=[[.002,-.365,.196,0],[-.022,-.29,.212,.045],[-.040,-.20,.222,.062],[-.066,-.125,.228,.076],[-.102,-.055,.230,.090],[-.117,.02,.229,.100],[-.100,.088,.226,.108],[-.042,.130,.223,.116],[.052,.156,.219,.122],[.152,.196,.216,.120],[.252,.246,.212,.110],[.350,.288,.203,.090],[.432,.304,.182,.062],[.494,.306,.146,0]]
const seat=inScene(new T.Mesh((()=>{
 let o={p:[],n:[],c:[]},DARK=[.052,.056,.066],GREY=[.115,.12,.135],TRIM=[.56,.135,.03],PIPE=[.62,.62,.58],mix=(a,b,k)=>a.map((v,i)=>v*(1-k)+b[i]*k)
 let across=[-1,-.955,-.86,-.72,-.665,-.625,-.45,-.24,0,.24,.45,.625,.665,.72,.86,.955,1],N=52
 let spline=(k,t)=>{let x=t*(LINE.length-1),i=Math.min(LINE.length-2,Math.floor(x)),f=x-i,at=j=>LINE[clamp(j,0,LINE.length-1)][k],[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)];return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))}
 let line=t=>{let e=.004,[y,z,w,thick]=[0,1,2,3].map(k=>spline(k,t)),dy=spline(0,Math.min(1,t+e))-spline(0,Math.max(0,t-e)),dz=spline(1,Math.min(1,t+e))-spline(1,Math.max(0,t-e)),l=hypot(dy,dz);return{y,z,w,thick:Math.max(0,thick),ny:dz/l,nz:-dy/l}}
 // u across from -1 to 1. The sides come forward round the body, and the padding is roundest in the middle
 let at=(t,u,back)=>{let q=line(t),d=.055*u*u-(back?q.thick*(1-Math.abs(u)**2.6)**.6+.004:0);return new V3(u*q.w*(back?1.02:1),q.y+q.ny*d,q.z+q.nz*d)}
 let turn=(t,u,back)=>{let e=.006,a=at(Math.min(1,t+e),u,back).sub(at(Math.max(0,t-e),u,back)),b=at(t,Math.min(.985,u+.02),back).sub(at(t,Math.max(-.985,u-.02),back)),n=a.cross(b).normalize();return back?n.negate():n}
 for(let back of [false,true])for(let i=0;i<N;i++)for(let k=0;k<across.length-1;k++){
  let u=(across[k]+across[k+1])/2,v=Math.abs(u),t=(i+.5)/N,c=DARK
  if(back){ // orange sides with a light piping, a grey middle with seams across, and a bright strip below the shoulders
   c=v>.72&&t>.30?TRIM:v>.665&&t>.30?PIPE:v<.45?GREY:DARK
   if(v<.625&&t>.42&&i%6===0)c=mix(c,[.02,.02,.025],.65);if(i===43&&v<.66)c=[.55,.56,.57]}
  else c=v>.86?TRIM:mix(DARK,GREY,.4)
  let q=[[i,k],[i,k+1],[i+1,k+1],[i+1,k]].map(([a,b])=>[at(a/N,across[b],back),turn(a/N,across[b],back)]);if(!back)q.reverse()
  for(let j of [0,1,2,0,2,3]){o.p.push(...q[j][0].toArray());o.n.push(...q[j][1].toArray());o.c.push(...c)}}
 // the red handle of the reserve on the right
 add(o,new T.BoxGeometry(.012,.030,.11),[.62,.03,.02],.236,-.015,-.10);{let g=o.p.length/3-o.n.length/3,q=new T.BoxGeometry(.012,.030,.11).toNonIndexed().attributes.normal.array;o.n.push(...q.slice(0,g*3))}
 let g=new T.BufferGeometry();for(let [k,v] of [['position',o.p],['normal',o.n],['color',o.c]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));return g})(),gear))
const WEB=new T.Color(0x24282e),RISER=new T.Color(0xf0a020),BRAKE=new T.Color(0xff5a2a),GRIP=new T.Color(0xd8281c),STEEL=new T.Color(0xb9bec4)
const eye_=new V3(),swing=new T.Quaternion(),level=new T.Quaternion(),seen=new T.Quaternion(),place_=new V3(),UP=new V3(0,1,0),rodM=new T.Matrix4(),rodQ=new T.Quaternion(),rodS=new V3()
const swung=(m)=>{m.position.sub(eye_).applyQuaternion(swing).add(eye_);m.quaternion.premultiply(swing)}
const holding=()=>air?1:kit?ease((kit.up-.35)/.5):0
const drawBody=onfoot.hands
// Hanging from the banner: the body faces the cloth and trails behind the hands, and the view turns by itself
function hang(dt,r){
 let view=yaw;seen.copy(cam.quaternion);place_.copy(cam.position)
 cam.position.set(person.x,hero.y+EYE,person.z);yaw=r.face;cam.rotation.set(far?0:clamp(pitch,-1.5,.2),yaw,0,'YXZ');eye_.copy(cam.position)
 drawBody(dt);yaw=view;cam.position.copy(place_);cam.quaternion.copy(seen);swing.copy(r.q)
 for(let m of [onfoot.body.root,...onfoot.handMeshes()])swung(m)}
onfoot.hands=dt=>{
 let hold=walk?holding():0,hung=walk&&riding();onfoot.body.root.quaternion.identity()
 rods.visible=hold>.02&&!hung;seat.visible=!!air&&walk
 if(hung)return hang(dt,hung)
 if(!rods.visible)return drawBody(dt)
 let view=yaw;seen.copy(cam.quaternion);place_.copy(cam.position);swing.identity()
 if(air){ // the body faces where the wing goes, and the view turns by itself
  if(far)cam.position.set(person.x,hero.y+EYE,person.z)
  yaw=air.heading;cam.rotation.set(far?0:clamp(pitch,-1.5,.2),yaw,0,'YXZ')}
 eye_.copy(cam.position);drawBody(dt)
 yaw=view;cam.position.copy(place_);cam.quaternion.copy(seen)
 let head_=air?air.heading:kit.head,q=onfoot.body.q,ahead=new V3(-sin(head_),0,-cos(head_)),right=new V3(cos(head_),0,-sin(head_)),mix=(p,...v)=>{let o=p.clone();for(let i=0;i<v.length;i+=2)o.addScaledVector(v[i],v[i+1]);return o}
 level.setFromAxisAngle(UP,head_)
 if(air){
  swing.copy(mine.quaternion).multiply(rodQ.copy(level).invert())
  seat.position.copy(q[0]);seat.quaternion.copy(level);swung(seat)}
 // --- the rods, in the frame of the swinging body. A strap is a flat one, which lies across the body
 let n=0,rod=(a,b,w,c,flat=1)=>{
  let d=rodS.subVectors(b,a),l=d.length();rodQ.setFromUnitVectors(UP,d.multiplyScalar(1/(l||1))).multiply(level);rodM.compose(a.clone().add(b).multiplyScalar(.5).sub(eye_),rodQ,rodS.set(w,l,w*flat));rods.setMatrixAt(n,rodM);rods.setColorAt(n++,c)}
 let unswing=swing.clone().invert(),chest=mix(q[1],q[0],.62,q[1],-.62)
 for(let i of [0,1]){
  let s=i?1:-1,o=onfoot.arms[i],hook=mix(chest,ahead,.17,right,s*.17)
  let top=mine.localToWorld(new V3(s*TIE[0],TIE[1],TIE[2])).sub(eye_).applyQuaternion(unswing).add(eye_)
  for(let k of [0,1])rod(mix(hook,ahead,-.02*k),mix(top,ahead,.02-.045*k),.011,k?WEB:RISER,.25)
  rod(mix(hook,UP,-.035),mix(hook,UP,.035),.011,STEEL)
  let over=mix(q[1],right,s*.115,UP,.045,ahead,.02),front=mix(over,ahead,.105,UP,-.06)
  if(air){rod(over,front,.022,WEB,.14);rod(front,hook,.022,WEB,.14);rod(hook,mix(q[0],right,s*.2,ahead,.02),.02,WEB,.16);rod(mix(q[0],right,s*.2,ahead,.02,UP,-.04),mix(q[0],right,s*.05,ahead,.12,UP,.1),.018,WEB,.2)}
  // the handle lies across the fist, and its line runs up through a pulley on the riser to the back edge of the wing
  let at=p=>p.applyQuaternion(o.hand.quaternion).add(o.hand.position),grip=at(new V3(0,-.030,.092)),a=at(new V3(-.056,-.030,.092)),b=at(new V3(.056,-.030,.092)),pulley=mix(top,hook,.06,top,-.06,ahead,-.02,right,s*.02)
  let knot=grip.clone().lerp(pulley,Math.min(.45,.13/grip.distanceTo(pulley)))
  rod(a,b,.011,GRIP);rod(a,knot,.0055,GRIP);rod(b,knot,.0055,GRIP);rod(knot,pulley,.0032,BRAKE);rod(mix(pulley,UP,-.012),mix(pulley,UP,.012),.008,STEEL)}
 if(air)rod(mix(chest,ahead,.17,right,-.17),mix(chest,ahead,.17,right,.17),.016,WEB,.18)
 rods.count=n;rods.position.copy(eye_);rods.quaternion.copy(swing);rods.instanceMatrix.needsUpdate=true;rods.instanceColor.needsUpdate=true
 if(air)for(let m of [onfoot.body.root,...onfoot.handMeshes()])swung(m)
 }
// The view from behind the wing. On foot and in the first person it is footCamera() in index.html.
function camera(x,z){
 if(!far||!air&&!riding())return false
 let c=cos(pitch-.12),X=x+sin(yaw)*12*c,Z=z+cos(yaw)*12*c,Y=hero.y+3.6-sin(pitch-.12)*12
 cam.position.set(X,Math.max(Y,footing(X,Z)+1),Z);cam.lookAt(x,hero.y+3.6,z);return true}
// Both hands hold the brake handles, up beside the head, and pull down on the side of the turn
const arm=(()=>{let F_=new V3(),N_=new V3();return(i,loose,F,N)=>{
 if(walk&&riding())return CITY.banner.arm(i,loose,F,N)
 let q=walk?Math.max(holding(),ease(loosen)):0;if(!q)return loose
 let s=i?1:-1,pull=air?clamp(air.brake+Math.max(0,-s*air.bank*1.5),0,1):0,b=.008*sin(hero.clock*3+i),to=[s*(.31+.03*pull),-.05-.23*pull+b,-.42+.04*pull]
 F.lerp(F_.set(-s*.10,1,-.22-.3*pull),q);N.lerp(N_.set(-s*.3,-.1,-1),q)
 let mix=(a,b)=>a+(b-a)*q;return [mix(loose[0],to[0]),mix(loose[1],to[1]),mix(loose[2],to[2]),loose[3].map((c,k)=>mix(c,[1.35,1.7,.9][k])),mix(loose[4],0)]}})()
const gap='　 ·　 ',signed=v=>(v<0?'−':'+')+Math.abs(v).toFixed(1)
function hint(){
 if(riding())return `${Math.round(hero.y)} m${gap}${Math.round(CITY.banner.state.speed*3.6)} km/h${gap}C　View${gap}E　Let go and open paraglider`
 if((air||falling)&&CITY.banner?.within()!=null)return 'E　Grab the banner'
 if(air)return `${Math.round(hero.y)} m${gap}${Math.round(hypot(vx,vz)*3.6)} km/h${gap}${signed(air.vy)} m/s${gap}`+(air.edge?'Turning back at the edge of the map':`A D　Steer${gap}S　Brake, and slow down to land${gap}W　Faster${gap}C　View${gap}E　Exit paraglider`)
 if(kit)return kit.up<1?'Your paraglider is coming up':`Shift + W　Run down the slope to take off${gap}E　Pack up paraglider`
 if(noteT>0)return note
 return walk&&!canEnter()&&hero.mode==='foot'&&near(person.x,person.z)?`E　Take out a paraglider${gap}Shift　Run${gap}Space　Jump${gap}M　Map`:''}
// where fast travel to a launch puts the player and the car
const start=id=>SITES.find(s=>s.id===id&&s.car)
for(let [x,z,name,id] of [[225,2037,"Lion's Head paragliding",'flylion'],[1590,226,'Signal Hill paragliding','flysignal']])atlasPins.push([x,z,name,id,false,true])
for(let [x,z,name] of [[293,2466,"Lower paragliding launch"],[-1050,3002,'Camps Bay landing field'],[476,-640,'Sea Point landing field']])atlasPins.push([x,z,name])
// the button that otherwise leads back to the car
const button=()=>riding()?'Let go of the banner (E)':(air||falling)&&CITY.banner?.within()!=null?'Grab the banner (E)':air?'Exit paraglider (E)':(kit?'Pack up paraglider (E)':near(person.x,person.z)&&!canEnter()&&hero.mode==='foot'?'Take out a paraglider (E)':'')
return {button,step,frame,key,hint,camera,arm,start,near,sites:SITES,fields:FIELDS,wind:WIND,lift,release,view(){if(air||riding())far=!far},get flying(){return !!air||!!riding()},get harness(){return air&&!far?air.heading:null},get riding(){return !!riding()},get falling(){return falling},get kit(){return !!kit},get state(){return air}}})()
