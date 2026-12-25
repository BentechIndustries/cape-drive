// Breaking into a parked car. A car that isn't the player's is locked: they walk up to a front door, push a flat strip of
// steel down beside the glass and fish for the lock until it gives, open the door and climb in. city/garage.js decides
// which cars are locked and takes over once the player is inside. The Golf, a car they have already driven and one whose
// driver was pulled out are open. Moving away, fighting back or E lets go of it, and the next try starts again.
CITY.breakin=(()=>{
const {hero}=onfoot,fight=CITY.combat,V3=T.Vector3
const LOCK=[3.2,4.6] // seconds at the lock: from, to
const OPEN=.5,IN=.45 // and then for the door, and to climb in
const PACE=2.4,OUT=.62 // how fast they walk to the door, and how far from the bodywork they stand
const LONG=.52,DEEP=.27 // the strip, and how far down it goes
const LETS_GO=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','f','q','r']
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},angle=(from,to)=>Math.atan2(sin(to-from),cos(to-from))
let job=null // {o, side, phase, t, T, ...}
const closing=new Set() // doors that fall shut by themselves: {o, doors}

const strip=new T.Mesh(block3(.022,LONG,.003,.001),new T.MeshStandardMaterial({color:0xaab0b4,metalness:.75,roughness:.32,envMap:env}))
strip.visible=strip.frustumCulled=strip.userData.solid=false;strip.userData.still=strip.userData.moves=true;S.add(strip)

// ---------------------------------------------------------------- places at the car, in its own space: to the right, up and back
const world=(o,[x,y,z],to)=>{let e=o.matrix;return to.set(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14])}
const spot=(o,x,z)=>{let e=o.matrix;return [e[0]*x+e[8]*z+e[12],e[2]*x+e[10]*z+e[14]]}
const own=o=>{let e=o.matrix,dx=person.x-e[12],dz=person.z-e[14];return [dx*e[0]+dz*e[2],dx*e[8]+dz*e[10]]}
// Where the player stands at the door on one side, and the way there round the corners of the car. Null if there is no room
function way(o,side){
 let [W,L]=FLEET[o.kind].half,p=CITY.doors.plan(o.kind,side),[x,z]=own(o),s=-side,X=s*(W+OUT),lock=p.slide?p.z0+.14:p.z1-.14,Z=lock+(p.slide?-.05:.1),list=[]
 if(x*s<W+.2){
  let end=(z<0?-1:1)*(L+.5);if(Math.abs(z)<L+.2)list.push([x,end]) // on the other side: first to the end of it
  list.push([X,end])}
 list.push([X,Z]);list=list.map(q=>spot(o,...q))
 let from=[person.x,person.z],long=0
 if(fight.blocked(...list.at(-1)))return null
 for(let q of list){if(clearPath(...from,...q,.16)<1)return null;long+=hypot(q[0]-from[0],q[1]-from[1]);from=q}
 return {side,plan:p,lock,list,long}}

// ---------------------------------------------------------------- from E to the driver's seat
function start(o){
 if(job)return
 let near=own(o)[0]<0?1:-1,w=way(o,near)||way(o,-near)
 if(!w){let p=CITY.doors.plan(o.kind,near);w={side:near,plan:p,lock:p.slide?p.z0+.14:p.z1-.14,list:[],long:0}} // hemmed in: from where they are
 job={o,...w,phase:'walk',t:0,T:LOCK[0]+Math.random()*(LOCK[1]-LOCK[0]),health:fight.state().health,least:1e9,caught:0,down:new Set(LETS_GO.filter(k=>keys[k])),click:0,yaw,pitch}
 hero.held=true;CITY.doors.ready(o,w.side)}
function stop(){
 if(!job)return
 let {o}=job;if(o.open)shut(o)
 job=hero.lead=null;hero.held=false;strip.visible=false}
const shut=o=>{if(o.open)closing.add({o,doors:o.open})}
function given_up(){
 let {o,phase,down}=job
 if(!walk||mall?.on||hypot(person.x-o.x,person.z-o.z)>9||!standing.includes(o)||o.active===false||!fight.free()||hero.dodge||!hero.grounded)return true
 let {health}=fight.state();if(health<job.health-.005)return true;job.health=health
 if(phase==='open'||phase==='in')return false
 for(let k of LETS_GO)if(!keys[k])down.delete(k);else if(!down.has(k))return true // a key that was already down has to be let go first
 return false}
const mark=new V3(),low=new V3(),high=new V3(),eye=new V3(),turn=new T.Quaternion()
function lookAt(p,dt,k=9){
 let dx=p.x-person.x,dz=p.z-person.z,y=p.y-(hero.y+1.62),e=1-Math.exp(-dt*k)
 yaw+=angle(yaw,Math.atan2(-dx,-dz))*e;pitch+=(clamp(Math.atan2(y,hypot(dx,dz)),-1.1,.5)-pitch)*e}
// how far down the strip is: pushed in, then up and down in short tries, and pulled up when it has caught
function depth(t,T){
 let tries=t-.5,fish=clamp(tries*4,0,1)*(.035*sin(tries*7.3)+.02*sin(tries*17.1)*(sin(tries*2.1)>0?1:.2))
 return .03+(DEEP-.03)*smooth(t/.5)+fish*(1-smooth((t-T+.5)/.2))-.12*smooth((t-T+.16)/.14)}
// a step on the way to a place, at up to so many metres a second. Returns how far it was
function towards([x,z],pace,dt){
 let dx=x-person.x,dz=z-person.z,d=hypot(dx,dz),go=Math.min(pace,d/dt);hero.lead=d>.01?[dx/d*go,dz/d*go]:null;return d}
function step(dt){
 for(let c of closing){let done=true;for(let q of c.doors){q.k=Math.max(0,q.k-dt/.35);if(q.k)done=false}
  if(done){if(c.o.open===c.doors){c.o.open=null;knock(.5,380,.12)}closing.delete(c)}}
 if(!job)return
 if(!dt)return
 if(given_up())return stop()
 let q=job,{o,side,plan}=q;q.t+=dt;hero.held=true;hero.lead=null
 world(o,plan.on([q.lock,plan.belt+.04]),mark)
 if(q.phase==='walk'){
  let far=0,from=[person.x,person.z];for(let p of q.list){far+=hypot(p[0]-from[0],p[1]-from[1]);from=p}
  if(far<q.least-.04){q.least=far;q.caught=0}else if((q.caught+=dt)>.5){ // caught on something. Close to the door that will do
   if(far>.7){CITY.garage.say('Something is in the way of the door');return stop()}
   q.list.length=0}
  if(q.list.length&&towards(q.list[0],PACE,dt)<(q.list.length>1?.2:.05)){q.list.shift();if(!q.list.length)hero.lead=null}
  lookAt(mark,dt,7);if(!q.list.length&&q.t>.25){q.phase='lock';q.t=0;scrape()}
  return}
 if(q.phase==='lock'){
  lookAt(mark,dt)
  if(q.t>.55&&q.t<q.T-.3&&(q.click-=dt)<=0){q.click=.16+Math.random()*.38;if(Math.random()<.25)scrape();else knock(.12+Math.random()*.14,2300+Math.random()*1700,.03)}
  if(q.t>=q.T){q.phase='open';q.t=0;strip.visible=false;knock(.7,900,.05);knock(.5,240,.1);hero.jolt=.7;o.open=[{side,k:0}]
   // a step back, out of the way of the door
   let [x,z]=own(o),to=spot(o,x-side*.1,z+(plan.slide?0:.42));q.back=clearPath(person.x,person.z,...to,.16)===1&&to}
  return}
 if(q.phase==='open'){
  o.open[0].k=clamp((q.t-.08)/(OPEN-.1),0,1);if(q.back)towards(q.back,1.3,dt)
  if(q.t>=OPEN){q.phase='in';q.t=0;q.yaw=yaw;q.pitch=pitch}
  return}
 let e=o.matrix,k=smooth(q.t/IN);yaw=q.yaw+angle(q.yaw,Math.atan2(e[8],e[10]))*k;pitch=q.pitch*(1-k)
 if(q.t>=IN){let doors=o.open;job=hero.lead=null;hero.held=false
  if(CITY.garage.take(o,true)){o.open=null;let {mine}=CITY.garage;mine.open=doors;shut(mine)}else shut(o)}}

// ---------------------------------------------------------------- what the player sees: the strip, the hands, and the way into the seat
function camera(){
 if(!job)return
 let q=job,{o,plan}=q
 if(q.phase==='in'){world(o,CITY.garage.spec(o.kind).seat.toArray(),eye);cam.position.lerp(eye,smooth(q.t/IN));return}
 strip.visible=q.phase==='lock';if(!strip.visible)return
 let y=depth(q.t,q.T),up=high;world(o,plan.on([q.lock,plan.belt]),low);world(o,plan.on([q.lock,plan.belt+.25]),up);up.sub(low).normalize()
 let e=o.matrix,s=-q.side // it lies flat on the glass and rocks a little
 strip.position.copy(low).addScaledVector(up,LONG/2-y);strip.position.x+=e[0]*s*.006;strip.position.z+=e[2]*s*.006
 strip.quaternion.setFromUnitVectors(V3.prototype.set.call(eye,0,1,0),up)
 turn.setFromAxisAngle(up,Math.atan2(e[0],e[2]));strip.quaternion.premultiply(turn)
 q.grip=(q.grip||new V3()).copy(low).addScaledVector(up,LONG-y-.05)}
const to=new V3(),back=new T.Quaternion()
const seen=p=>to.copy(p).sub(cam.position).applyQuaternion(back.copy(cam.quaternion).invert())
function hand(p,f,n,curl,k,mix){ // the wrist lies behind what the hand holds
 let F=hypot(...f),N=hypot(...n);seen(p);to.x-=f[0]/F*.07+n[0]/N*.045;to.y-=f[1]/F*.07+n[1]/N*.045;to.z-=f[2]/F*.07+n[2]/N*.045
 mix(to.x,to.y,to.z,f,n,curl,k)}
function arm(i,mix){ // city/combat.js calls this for each hand: the right one works, the left one leans on the car
 if(!job)return
 let q=job,{o,plan,side}=q
 if(q.phase==='lock'){
  let k=smooth(q.t/.22)
  if(i){if(q.grip)hand(q.grip,[-.45,.3,-1],[-1,-.15,.25],[1.05,1.2,.8],k,mix)}
  else hand(world(o,plan.on([q.lock-side*.3,plan.belt+.06]),mark),[.2,1,-.35],[.1,-.3,-1],[.14,.22,.18],k,mix)
 }else if(q.phase==='open'&&i){ // on the edge of the door as it swings
  let z=plan.slide?plan.z0:plan.z1,p=plan.on([z,plan.belt-.08]),[hx,hz]=plan.hinge,a=plan.slide?0:-side*1.2*smooth(o.open[0].k),x=p[0]-hx,w=p[2]-hz
  if(plan.slide)p[2]+=1.05*smooth(o.open[0].k);else{p[0]=hx+x*cos(a)+w*sin(a);p[2]=hz-x*sin(a)+w*cos(a)}
  hand(world(o,p,mark),[-.2,.35,-1],[-.2,-1,-.2],[.8,1,.7],1-smooth((q.t-OPEN+.15)/.15),mix)}}

// ---------------------------------------------------------------- small sounds: metal on metal
function noise(volume,hz,long,sharp,at=0){
 let c=motorCtx;if(!c||muted||paused||c.state!=='running')return
 let n=Math.ceil(long*c.sampleRate),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(sharp?Math.exp(-5*i/n):sin(PI*i/n))
 let s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=hz;f.Q.value=sharp?3:1.4;g.gain.value=volume
 s.connect(f).connect(g).connect(c.destination);s.start(c.currentTime+at)}
const knock=(volume,hz,long)=>noise(volume,hz,long*2,true)
function scrape(){noise(.1,3400,.16,false);noise(.07,4300,.12,false,.13)}

return {start,stop,step,camera,arm,strip,get on(){return !!job},get share(){return !job||job.phase==='walk'?0:job.phase==='lock'?clamp(job.t/job.T,0,1):1},state:()=>job&&{phase:job.phase,t:job.t,T:job.T,side:job.side,ways:job.list.length,o:job.o}}})()
