// Taking a car that isn't the player's, which is never done in a moment. A parked car is locked: the player walks up to a front
// door, pushes a flat strip of steel down beside the glass and fishes for the lock until it gives, opens the door, climbs in,
// and turns a screwdriver in the ignition until the engine catches. Where the people have only just got out, such as armed
// response, the key is still there, which saves the lock but not the rest. city/garage.js knows which car is which (guard)
// and takes over once the engine runs. Moving away from the door, fighting back, a blow or E lets go of the car, and the
// next try starts again. Once they sit in it, whoever attacks them drags them out onto the ground instead. Nothing on the
// screen tells the player any of this.
CITY.breakin=(()=>{
const {hero}=onfoot,fight=CITY.combat,V3=T.Vector3
// seconds: at the lock, for the door, to climb in, and until the engine runs. From, to
const LOCK=[2,3.2],OPEN=.5,IN=.45,START={lock:[1.2,1.6],key:[1.7,2.3]}
const REACHED=.3,CATCH=.38 // when the hand has the key, and how long before the end the engine catches
const PACE=2.4,OUT=.55 // how fast they walk to the door, and how far from the bodywork they stand
const HERE={1:-.05,'-1':.1},BACK=.52 // how far behind the lock they stand: at a left door further to the front, so that the right hand reaches it, and then a step back, clear of the door as it opens
const LONG=.52,DEEP=.27,AWAY=.2 // the strip, how far down it goes, and how far it leans away from the glass
const BRING=.26,GIVES=.4,TAKE=.2 // seconds: until the hand has brought the strip, and how long before the end the lock gives and the hand takes it away again
const HIP=[.5,-.66,.15] // where the strip comes from and goes to: away from the car, up, and to the right of the player
const NEAR=4.5,DASH=4.4 // somebody after them goes for the open door from so many metres, at this speed
const HOLD=.3,DRAG=.56,LIES=.38,RISE=.45 // seconds: until they have hold of the player, on the way out, on the ground, and up again
const TALL=1.68,LOW=.5,HURTS=.08 // how high the eyes are, standing and on the ground, and the health it costs
const LETS_GO=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ']
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},angle=(from,to)=>Math.atan2(sin(to-from),cos(to-from)),some=([a,b])=>a+Math.random()*(b-a)
let job=null // {o, how, side, phase, t, times, ...}
let left=null // {at, t}: out of the seat again, without the car
let drop=null // {q, t}: the job they let go of, while their hands go down again
let foe=null // {h, list, pace, in, t}: who is on the way to the open door while they sit in the car, and then leaning in
let out=null // {h, o, s, line, ...}: dragged out of the seat, and on the ground
const closing=new Set() // doors that fall shut by themselves: {o, doors}
const ring=(...q)=>CITY.knock.sound(...q) // see MADE in city/knock.js

// ---------------------------------------------------------------- what they work with
const metal=new T.MeshStandardMaterial({color:0xaab0b4,metalness:.75,roughness:.32,envMap:env}),tint=(color,roughness=.5)=>new T.MeshStandardMaterial({color,roughness})
const plain=o=>{o.traverse(q=>{q.frustumCulled=q.userData.solid=false;q.userData.still=q.userData.moves=true});o.visible=false;S.add(o);return o}
const strip=plain(new T.Mesh(block3(.022,LONG,.003,.001),metal))
// The ignition, on the dashboard to the right of the steering wheel, with its front towards z. In it is the key with its tag, or a screwdriver
const ignition=new T.Group(),key=new T.Group(),tag=new T.Group(),screwdriver=new T.Group()
{
 let part=(to,g,m,x,y,z,flat)=>{let o=new T.Mesh(flat?g.rotateX(PI/2):g,m);o.position.set(x,y,z);to.add(o)},dark=tint(0x101214),tube=(a,b,l)=>new T.CylinderGeometry(a,b,l,18)
 part(ignition,tube(.022,.025,.014),dark,0,0,.004,true);part(ignition,tube(.014,.014,.006),metal,0,0,.011,true)
 part(key,block3(.0026,.009,.03,.0008),metal,0,0,.018);part(key,block3(.009,.03,.048,.0035),dark,0,0,.05);for(let y of [-.006,.006])part(key,block3(.0012,.008,.013,.0005),tint(0x4a4f55),-.0046,y,.04)
 part(tag,new T.TorusGeometry(.011,.0013,6,18),metal,0,-.009,0);part(tag,block3(.027,.046,.004,.0015),tint(0x16356e),0,-.041,0);part(tag,block3(.0272,.008,.0044,.001),tint(0xf2a81d),0,-.052,0);tag.position.set(0,-.004,.071);key.add(tag)
 part(screwdriver,tube(.0032,.0032,.06),metal,0,0,.035,true);part(screwdriver,tube(.011,.013,.082),tint(0xb3231c,.35),0,0,.1,true);part(screwdriver,tube(.0085,.0115,.012),dark,0,0,.06,true)
 ignition.add(key,screwdriver);ignition.matrixAutoUpdate=false;plain(ignition)}

// ---------------------------------------------------------------- places at the car, in its own space: to the right, up and back
const world=(o,[x,y,z],to)=>{let e=o.matrix;return to.set(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14])}
const spot=(o,x,z)=>{let e=o.matrix;return [e[0]*x+e[8]*z+e[12],e[2]*x+e[10]*z+e[14]]}
const own=(o,h=person)=>{let e=o.matrix,dx=h.x-e[12],dz=h.z-e[14];return [dx*e[0]+dz*e[2],dx*e[8]+dz*e[10]]}
const heading=o=>Math.atan2(o.matrix[8],o.matrix[10])
const doorOf=(o,side)=>o.open?.find(q=>q.side===side)
// the steering wheel, which has its place in the player's own seat (see spec in city/garage.js), and the ignition next to it
const wheelAt=o=>{let [x,y,z]=CITY.garage.spec(o.kind).off;return [x+.34,y+.875,z-.075]}
const lockAt=o=>{let [x,y,z]=wheelAt(o);return [x+.245,y-.09,z-.085]}
// Where the player stands at the door on one side, and the way there round the corners of the car. Null if there is no room
function way(o,side){
 let [W,L]=FLEET[o.kind].half,p=CITY.doors.plan(o.kind,side),[x,z]=own(o),s=-side,X=s*(W+OUT),lock=p.slide?p.z0+.14:p.z1-.14,Z=lock+(!p.slide&&doorOf(o,side)?.k>.5?BACK:HERE[side]),list=[]
 if(x*s<W+.2){
  let end=(z<0?-1:1)*(L+.5);if(Math.abs(z)<L+.2)list.push([x,end]) // on the other side: first to the end of it
  list.push([X,end])}
 list.push([X,Z]);list=list.map(q=>spot(o,...q))
 let from=[person.x,person.z],long=0
 if(fight.blocked(...list.at(-1)))return null
 for(let q of list){if(clearPath(...from,...q,.16)<1)return null;long+=hypot(q[0]-from[0],q[1]-from[1]);from=q}
 return {side,plan:p,lock,list,long}}

// ---------------------------------------------------------------- from E to the engine running
function start(o,how='lock'){
 if(job)return
 let near=own(o)[0]<0?1:-1,w=way(o,near)||way(o,-near)
 if(!w){let p=CITY.doors.plan(o.kind,near);w={side:near,plan:p,lock:p.slide?p.z0+.14:p.z1-.14,list:[],long:0}} // hemmed in: from where they are
 left=drop=null;job={o,how,...w,phase:'walk',t:0,times:{lock:how==='lock'?some(LOCK):0,open:OPEN,in:IN,start:some(START[how])},health:fight.state().health,least:1e9,caught:0,down:new Set(LETS_GO.filter(k=>keys[k])),click:0}
 hero.held=true;CITY.doors.ready(o,w.side)}
function over(){ // a hold on somebody keeps them where they are
 if(foe?.h.brawl?.act==='drag')Object.assign(foe.h.brawl,{act:'square',t:0})
 job=foe=hero.lead=null;hero.held=!!fight.state().toss?.hit;strip.visible=ignition.visible=false}
// Lets go of the car. True if they can't, because somebody has hold of them. all: whatever is going on, as for a new start
function stop(all){
 if(out||foe?.in){if(!all)return true;if(out)upAgain()}
 if(!job)return
 let {o,phase}=job;if(seated())left={at:cam.position.clone(),t:0};else if(phase!=='walk')drop={q:job,t:0}
 hush(.05);shut(o);over()}
const seated=()=>job?.phase==='in'||job?.phase==='start'
const shut=o=>{if(o.open&&!o.stop)closing.add({o,doors:o.open})} // city/riders.js shuts those that people got out of
// The doors that stand open here, as lines on the ground. Nobody in a fight walks through one, see blocked() in city/combat.js
let panels=[]
function setPanels(){
 panels=[];for(let o of new Set([job?.o,...[...closing].map(c=>c.o)]))for(let {side,k} of o?.open||[]){
  let p=CITY.doors.plan(o.kind,side);if(p.slide||k<.3)continue
  let e=mark.set(...p.on([p.z1,p.belt-.08])).applyMatrix4(CITY.doors.moved(o.kind,side,k,place));panels.push([...spot(o,...p.hinge),...spot(o,e.x,e.z)])}}
const door=(x,z)=>panels.some(([a,b,c,d])=>{let u=c-a,w=d-b,t=clamp(((x-a)*u+(z-b)*w)/(u*u+w*w),0,1);return hypot(a+u*t-x,b+w*t-z)<.27})
// Somebody stands where the door swings, such as whoever has just dragged the player out: it waits for them
const inWay=({o,doors})=>hypot(person.x-o.x,person.z-o.z)<40&&doors.some(({side})=>{
 let p=CITY.doors.plan(o.kind,side),[hx,hz]=p.hinge
 return people.some(h=>{if(h.seated||Math.abs(h.x-o.x)>4||Math.abs(h.z-o.z)>4)return false;let [x,z]=own(o,h);return x*-side>Math.abs(hx)-.2&&(p.slide?x*-side<FLEET[o.kind].half[0]+.4&&z>p.z0-.2&&z<p.z1+.2:hypot(x-hx,z-hz)<p.z1-p.z0+.25)})})
function given_up(){
 let {o,how,phase,down}=job
 if(!walk||mall?.on||hypot(person.x-o.x,person.z-o.z)>9||CITY.garage.guard(o)!==how||!fight.free()||hero.dodge||!hero.grounded)return true
 let {health}=fight.state();if(health<job.health-.005)return true;job.health=health
 if(phase!=='walk'&&phase!=='lock')return false // W is already meant for the car
 for(let k of LETS_GO)if(!keys[k])down.delete(k);else if(!down.has(k))return true // a key that was already down has to be let go first
 return false}
const mark=new V3(),eye=new V3()
const look=(to,up,dt,k=9)=>{let e=1-Math.exp(-dt*k);yaw+=angle(yaw,to)*e;pitch+=(clamp(up,-1.1,.5)-pitch)*e}
const lookAt=(p,dt,k)=>{let dx=p.x-person.x,dz=p.z-person.z;look(Math.atan2(-dx,-dz),Math.atan2(p.y-(hero.y+1.62),hypot(dx,dz)),dt,k)}
// how far down the strip is: pushed in, then up and down in short tries, a jerk when it has caught, and out again
function depth(t,T){
 let tries=t-.65,fish=clamp(tries*4,0,1)*(.035*sin(tries*7.3)+.02*sin(tries*17.1)*(sin(tries*2.1)>0?1:.2)),end=t-T+GIVES
 return .03+(DEEP-.03)*smooth((t-.22)/.42)*(1-.3*smooth(end/.07)-.7*smooth((end-.08)/.16))+fish*(1-smooth((end+.2)/.2))}
// how much of the way between the player's side and the lock is left
const apart=q=>Math.max(1-smooth(q.t/BRING),smooth((q.t-q.times.lock+TAKE)/TAKE),drop?.q===q?smooth(drop.t/TAKE):0)
// a step on the way to a place, at up to so many metres a second. Returns how far it was
function towards([x,z],pace,dt){
 let dx=x-person.x,dz=z-person.z,d=hypot(dx,dz),go=Math.min(pace,d/dt);hero.lead=d>.01?[dx/d*go,dz/d*go]:null;return d}
const next=phase=>{job.phase=phase;job.t=0}
function open(){
 let {o,side,plan}=job,list=o.stop?.doors||o.open||[];o.open=list;for(let c of closing)if(c.o===o)closing.delete(c) // it may still be falling shut after the last try
 if(!doorOf(o,side))list.push({side,k:0})
 CITY.patrol?.of(o)?.rules.provoke() // they see it, even if they had given up
 if(doorOf(o,side).k>.9){job.times.open=0;return climb()}
 next('open');ring('door','opens',.5,o);hero.jolt=.7
 let [x,z]=own(o),to=spot(o,x-side*.1,plan.slide?z:job.lock+BACK);job.back=clearPath(person.x,person.z,...to,.16)===1&&to}
function climb(){next('in');job.yaw=yaw;job.pitch=pitch}
function step(dt){
 for(let c of closing){if(inWay(c))continue
  let done=true;for(let q of c.doors){q.k=Math.max(0,q.k-dt/.35);if(q.k)done=false}
  if(done){closing.delete(c);if(c.o.open===c.doors){c.o.open=null;ring('door','shuts',.7,c.o)}}
  if(c.o.kit)CITY.patrol.swing(c.o.kit,c.o.open)}
 if(job||closing.size||panels.length)setPanels()
 if(left&&(left.t+=dt)>.25)left=null
 if(drop&&((drop.t+=dt)>TAKE||!walk||hypot(person.x-drop.q.o.x,person.z-drop.q.o.z)>5)){drop=null;if(!job)strip.visible=false}
 if(out&&dt)return thrown(dt)
 if(!job||!dt)return
 if(foe?.in?!walk||fight.state().out:given_up())return stop(true)
 if(seated()&&caught(dt))return
 let q=job,{o,side,plan,times}=q;q.t+=dt;hero.held=true;hero.lead=null
 world(o,plan.on([q.lock,plan.belt+.04]),mark)
 if(q.phase==='walk'){
  let far=0,from=[person.x,person.z];for(let p of q.list){far+=hypot(p[0]-from[0],p[1]-from[1]);from=p}
  if(far<q.least-.04){q.least=far;q.caught=0}else if((q.caught+=dt)>.5){ // caught on something. Close to the door that will do
   if(far>.7)return stop()
   q.list.length=0}
  if(q.list.length&&towards(q.list[0],PACE,dt)<(q.list.length>1?.2:.05)){q.list.shift();if(!q.list.length)hero.lead=null}
  lookAt(mark,dt,7);if(q.list.length||q.t<=.25)return
  if(q.how==='key'||doorOf(o,side)?.k>.9)open();else next('lock')
 }else if(q.phase==='lock'){
  lookAt(mark,dt)
  if(!q.pushed&&q.t>.22){q.pushed=true;ring('lock','slide',.4,o)}
  if(q.t>.7&&q.t<times.lock-GIVES-.12&&(q.click-=dt)<=0){q.click=.16+Math.random()*.38;ring('lock',Math.random()<.25?'slide':'pick',.3+Math.random()*.2,o)}
  if(!q.gave&&q.t>times.lock-GIVES){q.gave=true;ring('lock','gives',.6,o)}
  if(q.t>=times.lock)open()
 }else if(q.phase==='open'){
  doorOf(o,side).k=clamp((q.t-.08)/(OPEN-.1),0,1);if(q.back)towards(q.back,1.3,dt)
  if(q.t>=OPEN)climb()
 }else if(q.phase==='in'){
  let k=smooth(q.t/IN);yaw=q.yaw+angle(q.yaw,heading(o)-.16)*k;pitch=q.pitch+(-.42-q.pitch)*k
  if(q.t>=IN)next('start')
 }else{
  let runs=q.t>times.start-CATCH;if(runs)look(heading(o),-.05,dt,12);else look(heading(o)-.16,-.42,dt)
  if(!q.turned&&q.t>REACHED){q.turned=true;ring('lock','pick',.4,o);crank(times.start-CATCH-REACHED,o.kind)}
  if(runs&&!q.runs){q.runs=true;fire(o.kind)}
  if(q.t<times.start)return
  let doors=o.open,mine=(over(),CITY.garage.take(o,true)&&CITY.garage.mine);hush(.35)
  if(!mine)shut(o);else if(!mine.stop){o.open=null;mine.open=doors;shut(mine)}}}

// ---------------------------------------------------------------- dragged out
// Whoever is after the player comes to the open door, leans in, gets hold of them with both hands and throws them down beside
// the car. The theft goes on until those hands are there, so an engine that catches just in time still saves the thief.
const AFTER=['square','wind','fake','recover','block','slip'],feet=h=>h.up??gnd(h.x,h.z)
const after=h=>{let b=h.brawl;return b.fights&&!(b.wait>0)&&!b.out&&!b.rise&&!b.lay&&!h.rag&&!h.scaling&&!h.climb&&AFTER.includes(b.act)}
const wait=()=>{for(let {brawl:b} of fight.brawlers)if(b?.fights)b.cool=Math.max(b.cool,.5)} // nobody strikes at the empty place by the door, or at somebody on the ground
// the free edge of the open door, in the car's own space
const edge=(o,side,plan)=>mark.set(...plan.on([plan.z1,plan.belt-.08])).applyMatrix4(CITY.doors.moved(o.kind,side,1,place))
// Where somebody stands who leans in, `far` from the bodywork: before the opening, and clear of the door that stands open next to it
function doorway(o,side,plan,far){
 let x=(FLEET[o.kind].half[0]+far)/hypot(o.matrix[0],o.matrix[2]);if(plan.slide)return [-side*x,(plan.z0+plan.z1)/2]
 let e=edge(o,side,plan),[hx,hz]=plan.hinge;return [-side*x,hz+(e.z-hz)*(x-Math.abs(hx))/(Math.abs(e.x)-Math.abs(hx))+.36]}
// The way there for h, round the edge of the door if that is in between. Null from the other side of the car, from too far off or through a wall
function wayIn(h){
 let {o,side,plan}=job,s=-side,[x,z]=own(o,h),to=doorway(o,side,plan,side>0?.2:.5),list=[to]
 if(x*s<to[0]*s-.2||Math.abs(feet(h)-hero.y)>.5+.4*hypot(h.x-person.x,h.z-person.z))return null // the street may be steep
 if(!plan.slide){
  let e=edge(o,side,plan),[hx,hz]=plan.hinge,X=e.x+s*.35,Z=e.z+.13,of=(a,b,c,d,u,w)=>(c-a)*(w-b)-(d-b)*(u-a) // on which side of a line
  if(of(hx,hz,X,Z,x,z)*of(hx,hz,X,Z,...to)<0&&of(x,z,...to,hx,hz)*of(x,z,...to,X,Z)<0)list.unshift([e.x+s*.45,e.z+.35])}
 // straight there, or else along the car at some distance and then in
 for(let way of [list,[...list.slice(0,-1),[to[0]+s*.7,to[1]+.4],to]]){
  let from=[h.x,h.z],long=0;way=way.map(q=>spot(o,...q))
  if(way.every(q=>{long+=hypot(q[0]-from[0],q[1]-from[1]);let free=long<NEAR&&clearPath(...from,...q,.16)===1;from=q;return free}))return {h,list:way,long,pace:1.5,t:0}}
 return null}
const faceOf=(h,from)=>{let q=h.q[2],x=q.x-from.x,z=q.z-from.z;return [Math.atan2(-x,-z),Math.atan2(feet(h)+q.y-from.y,hypot(x,z))]}
// True from when they are there
function caught(dt){
 wait()
 if(foe&&(foe.h.brawl?.act!=='drag'||foe.h.rag))foe=null
 if(!foe){
  for(let h of fight.brawlers)if(after(h)){let q=wayIn(h);if(q&&(!foe||q.long<foe.long))foe=q}
  if(foe)Object.assign(foe.h.brawl,{act:'drag',t:0,arm:0})}
 if(!foe?.in)return false
 if(!foe.t){hush(.06);foe.yaw=yaw;foe.pitch=pitch;impactSound('punch',5,foe.h)}
 foe.t+=dt;let k=smooth(foe.t/HOLD),[to,at]=faceOf(foe.h,cam.position)
 yaw=foe.yaw+angle(foe.yaw,to)*k;pitch=foe.pitch+(clamp(at-.26,-.5,.1)-foe.pitch)*k
 if(foe.t>=HOLD)dragOut()
 return true}
function dragOut(){
 let {o,side,plan}=job,{h}=foe,s=-side,W=FLEET[o.kind].half[0],z=own(o,h)[1],eye_=cam.position.clone(),Y=CITY.garage.spec(o.kind).seat.y
 // Beside the car, past whoever has hold of them. Where they stood to open the door there is room in any case
 let room=([u,w])=>{let [X,Z]=spot(o,s*(W+u),z+w);return onfoot.inBounds(X,Z)&&onfoot.solids.free(X,Z,hero.y,.3)&&Math.abs(onfoot.floor(X,Z,hero.y+.5)-hero.y)<.5&&clearPath(person.x,person.z,X,Z,.16)===1&&[X,Z]}
 let to=null;for(let q of [[.8,1.3],[.8,1.05],[.6,1.3],[1,1.05],[.6,1.05]])if(to=room(q)){person.x=to[0];person.z=to[1];break}
 hero.y=onfoot.floor(person.x,person.z,hero.y+.5);onfoot.settle()
 // a step back for them, as far as there is room between this car and the next
 let back=[.72,.55,.42,.32].map(u=>spot(o,...doorway(o,side,plan,u))).find(p=>!fight.blocked(...p))||[h.x,h.z]
 out={h,s,t:0,from:[h.x,h.z],back,deep:foe.deep,yaw,pitch,line:new T.CubicBezierCurve3(eye_,world(o,[s*(W-.28),Y*.92,z+.3],new V3()),world(o,[s*(W+.5),Y*.76,z+.65],new V3()),new V3(person.x,hero.y+LOW,person.z))}
 foe=null;shut(o);over();hero.held=true;hero.jolt=-2;impactSound('punch',8,person)}
// on the way out, on the ground, and up again
function thrown(dt){
 let q=out,{h}=q,{health,out:gone}=fight.state();if(!walk||mall?.on||gone)return upAgain()
 let was=q.t;q.t+=dt;hero.held=true;hero.lead=null;vx=vz=0;hero.lies=q.t>DRAG*.55&&q.t<DRAG+LIES+RISE*.3;wait()
 if(was<DRAG&&q.t>=DRAG){
  impactSound('land',11,person);hero.jolt=-4;fight.hurt(Math.max(0,Math.min(HURTS,health-.05)))
  if(h.brawl?.act==='drag')Object.assign(h.brawl,{act:'square',t:0,arm:0,slot:null,wait:LIES+RISE,cool:.7})} // they stand over the player with their fists up
 if(q.t>=DRAG+LIES+RISE)upAgain(TALL-(cam.position.y-hero.y))}
function upAgain(dip=0){
 let b=out.h.brawl;if(b?.act==='drag')Object.assign(b,{act:'square',t:0})
 out=null;hero.held=!!fight.state().toss?.hit;hero.lies=false;if(dip>0){CITY.flow.sink(-dip);hero.dipping=0;pitch+=dip*.35}} // the knees do the rest
// Where the eyes are meanwhile
function eyeOut(to){
 let {t,line}=out,u=t/DRAG;if(u<1)return line.getPoint(u**1.5,to)
 let since=t-DRAG;return to.set(person.x,hero.y+LOW-.05*Math.exp(-since*9)*sin(since*24)+(TALL-LOW-.25)*smooth((since-LIES)/RISE),person.z)}
// city/combat.js calls this for whoever it is, in place of moving them itself
const axis=new V3(),chest=new V3(),pole=new V3(),nod=new T.Quaternion(),UP=new V3(0,1,0),RIGHT=new V3(1,0,0)
function carry(h,dt){
 let b=h.brawl,grip=foe?.in||out?.h===h&&out.t<DRAG*.8;h.fists=clamp((h.fists||0)+(grip?7:-6)*dt,0,1);h.idle=false;b.club=b.wide=null
 if(foe?.h===h){
  if(foe.list.length){ // on the way, faster and faster
   let [x,z]=foe.list[0],dx=x-h.x,dz=z-h.z,d=hypot(dx,dz),l=Math.min(d,(foe.pace=Math.min(DASH,foe.pace+14*dt))*dt)
   if(d>.01){h.x+=dx/d*l;h.z+=dz/d*l;h.r+=angle(h.r,Math.atan2(dx,dz))*(1-Math.exp(-dt*14))}
   if(d-l<.03)foe.list.shift();h.speed=foe.pace;h.run=foe.pace>2.6;pose(h);foe.in=!foe.list.length;return}
  let k=smooth(foe.t/HOLD);foe.deep=job.side>0?1.05:.8;bend(h,cam.position,foe.deep*k,k,dt);return}
 if(out?.h!==h){b.act='square';b.t=0;return}
 let u=out.t/DRAG,k=smooth(u);h.x=out.from[0]+(out.back[0]-out.from[0])*k;h.z=out.from[1]+(out.back[1]-out.from[1])*k
 bend(h,eyeOut(mark),out.deep*(1-smooth(u/.6))+.12*smooth(u/.6),1-smooth((u-.74)/.26),dt)
 b.late=true;b.trail=[9,12].map(j=>[h.q[j+1].clone().sub(h.q[j]),h.q[j+2].clone().sub(h.q[j])])} // the arms go on from here
// Turned to the player's eyes and bent forward from the hips, over feet that stay where they are, both hands on their chest
function bend(h,eyes,deep,k,dt){
 let dx=eyes.x-h.x,dz=eyes.z-h.z,d=hypot(dx,dz)||1,low=feet(h);h.r=Math.atan2(dx,dz);h.yaw+=angle(h.yaw,h.r)*(1-Math.exp(-dt*12));h.speed=1;h.run=false;pose(h)
 let {q,body:B,scale:s=1}=h,S=sin(h.yaw),C=cos(h.yaw),soles=[5,8].map(j=>q[j].clone())
 for(let j of [0,1,2,3,6,9,10,11,12,13,14]){q[j].x-=S*.15*deep*s;q[j].z-=C*.15*deep*s;q[j].y-=.1*deep*s}
 axis.set(C,0,-S);for(let j of [1,2,9,10,11,12,13,14])q[j].sub(q[0]).applyAxisAngle(axis,deep).add(q[0])
 q[2].sub(q[1]).applyAxisAngle(axis,-.7*deep).add(q[1]) // they look up at the player
 h.face.setFromAxisAngle(UP,h.r).multiply(nod.setFromAxisAngle(RIGHT,clamp(Math.atan2(low+q[2].y-eyes.y,d),-.5,.7)))
 for(let i of [0,1])fight.reach(q,i?6:3,soles[i],pole.set(S,.25,C).clone(),B?B.thigh*s:.4,B?B.shin*s:.4)
 for(let i of [0,1]){let j=i?12:9,way=Math.sign((q[j].x-q[1].x)*dz-(q[j].z-q[1].z)*dx)||1
  // one hand in the collar and one on the shoulder: at the lower edge of what the player sees
  chest.set(...(way>0?[.12,-.165,-.3]:[-.085,-.205,-.29])).applyQuaternion(cam.quaternion).add(eyes);chest.y-=low
  fight.reach(q,j,chest.lerp(q[j+2],1-k).clone(),pole.set(dz/d*way*.6,-1,-dx/d*way*.6).clone(),B?B.upper*s:.28,B?B.fore*s:.25)}}

// ---------------------------------------------------------------- what the player sees: the way into the seat, the strip and the ignition
const place=new T.Matrix4(),tilt=new T.Matrix4()
const BELOW=[.05,-.32,.26],near=q=>q.how==='key'?0:1-smooth(q.t/REACHED) // the screwdriver comes up from here with the hand. How much of the way is left
const LEAN=.3 // the ignition faces up a little
const turned=q=>1.1*smooth((q.t-REACHED)/.12)*(1-.4*smooth((q.t-q.times.start+CATCH)/.12)) // how far the key is turned. It springs back once the engine runs
function camera(){
 if(out){ // out of the door and down to the ground, with the eyes on who did it
  let q=out,since=q.t-DRAG,up_=smooth((since-LIES)/RISE);eyeOut(cam.position)
  if(!q.h.rag&&q.h.brawl){let [to,at]=faceOf(q.h,cam.position),e=q.t<.1?q.t/.1:1;q.yaw+=angle(q.yaw,to)*e;q.pitch+=(clamp(at-.34,-.6,.42)-q.pitch)*e}
  yaw=q.yaw;pitch=q.pitch;cam.rotation.set(pitch+CITY.flow.jolt*.022,yaw,q.s*.3*smooth(q.t/DRAG)*(1-up_),'YXZ');return}
 if(left)cam.position.lerp(left.at,1-smooth(left.t/.25))
 let q=job||drop?.q;if(!q)return
 let {o,plan,times}=q
 if(q.phase==='in'||q.phase==='start'){
  world(o,CITY.garage.spec(o.kind).seat.toArray(),eye);if(q.phase==='in'){cam.position.lerp(eye,smooth(q.t/IN));return}
  // the car trembles as the starter turns the engine over, and gives a jerk when it catches
  let on=q.t-times.start+CATCH,shake=q.turned?on>0?.006*Math.exp(-on*7)*sin(on*70):.0016*sin(q.t*52):0;cam.position.copy(eye);cam.position.y+=shake
  let twist=turned(q),tool=q.how==='key'?key:screwdriver
  key.visible=tool===key;screwdriver.visible=!key.visible;tool.rotation.z=-twist;tag.rotation.set(0,0,twist+.12*sin(q.t*9)*Math.exp(-q.t));ignition.visible=true
  {let [x,y,z]=BELOW.map(v=>v*near(q)),C=cos(LEAN),S=sin(LEAN);tool.position.set(x,y*C-z*S,y*S+z*C)}
  ignition.matrix.fromArray(o.matrix).multiply(place.makeTranslation(...lockAt(o))).multiply(tilt.makeRotationX(-LEAN));ignition.matrixWorldNeedsUpdate=true;return}
 strip.visible=q.phase==='lock';if(!strip.visible)return
 // It goes down between the glass and the door, and stands away from the glass above that. What is inside the door is left off
 let a=plan.on([q.lock,plan.belt]),b=plan.on([q.lock,plan.belt+.25]),lean=Math.atan2(a[0]-b[0],b[1]-a[1])+q.side*AWAY,y=depth(q.t,times.lock),far=apart(q),top=LONG-y,low=-y*smooth(far*3)-.004
 q.up=[-sin(lean),cos(lean),0]
 let along=u=>[a[0]-q.side*(.006+HIP[0]*far)+q.up[0]*u,a[1]+HIP[1]*far+q.up[1]*u,a[2]+q.side*HIP[2]*far]
 q.grip=along(top-.05);place.makeRotationZ(lean).setPosition(...along((top+low)/2))
 tilt.fromArray(o.matrix).multiply(place).multiply(place.makeRotationY(PI/2)).decompose(strip.position,strip.quaternion,strip.scale);strip.scale.y=(top-low)/LONG}
const to=new V3(),back=new T.Quaternion()
const seen=p=>to.copy(p).sub(cam.position).applyQuaternion(back.copy(cam.quaternion).invert())
function hand(p,f,n,curl,k,mix){ // the wrist lies behind what the hand holds
 let F=hypot(...f),N=hypot(...n);seen(p);to.x-=f[0]/F*.07+n[0]/N*.045;to.y-=f[1]/F*.07+n[1]/N*.045;to.z-=f[2]/F*.07+n[2]/N*.045
 mix(to.x,to.y,to.z,f,n,curl,k)}
// A hand round something. How it lies in the right hand, as seen from the wrist: towards the thumb, out of the back of the hand and along
// the fingers. at: a point of it, along: the way it runs there, to: another direction. The left hand is a mirror image. thumb: how far it is bent
const GRIPS={
 strip:{at:[0,-.024,.095],along:[1,0,0],to:[0,-1,0],curl:[.8,1.75,.7]}, // in the fist
 wheel:{at:[0,-.0285,.095],along:[1,0,0],to:[0,-1,0],curl:[.6,1.65,.5],thumb:.1}, // across the palm
 key:{at:[.0515,-.019,.1],along:[.1,-.4,.91],to:[1,0,0],curl:[1,1.3,.8],thumb:.08}, // between the thumb and the side of the first finger
 tool:{at:[.058,-.019,.1],along:[.21,-.565,.8],to:[1,0,0],curl:[.95,1.25,.75],thumb:-.13}} // like a pen
const inHand=new T.Matrix4(),inView=new T.Matrix4(),g1=new V3(),g2=new V3(),g3=new V3(),thumbs=[null,null]
const frame=(m,a,b)=>{g3.crossVectors(a.normalize(),b).normalize();return m.makeBasis(a,b.crossVectors(g3,a),g3)}
// `along` and `to` of the grip come to lie along these two directions, given in the space of the car
function grasp(i,o,grip,p,along,to_,k,mix){
 let s=i?1:-1,own_=([x,y,z],v)=>v.set(s*x,y,z),way_=([x,y,z],v)=>{let e=o.matrix;return v.set(e[0]*x+e[4]*y+e[8]*z,e[1]*x+e[5]*y+e[9]*z,e[2]*x+e[6]*y+e[10]*z).applyQuaternion(back.copy(cam.quaternion).invert())}
 frame(inHand,own_(grip.along,g1),own_(grip.to,g2));frame(inView,way_(along,g1),way_(to_,g2));inView.multiply(inHand.transpose())
 let e=inView.elements;seen(world(o,p,mark)).sub(own_(grip.at,g1).applyMatrix4(inView));thumbs[i]=grip.thumb===undefined?null:[grip.thumb,k]
 mix(to.x,to.y,to.z,[e[8],e[9],e[10]],[-e[4],-e[5],-e[6]],grip.curl,k)}
const thumb=(i,bent)=>{let q=thumbs[i];return q?bent+(q[0]-bent)*q[1]:bent}
const RIM=[.18,.42,2.62] // the steering wheel: its radius, how far it leans, and where the left hand holds it, counted from the right
function arm(i,mix){ // city/combat.js calls this for each hand
 thumbs[i]=null;let side=i?1:-1,up_=out?1-smooth((out.t-DRAG*.7)/.2):foe?.in?smooth(foe.t/.2):0;if(!out)works(i,mix)
 if(up_>0)mix(side*.21+.008*sin(hero.clock*21+i),-.2+.012*sin(hero.clock*17+i*2),-.42,[-side*.35,.9,-1],[-side*.35,-.25,-1],[.35,.45,.3],up_)} // both of them against whoever leans in
function works(i,mix){ // the right one works, the left one leans on the car or holds the wheel
 let q=job||drop?.q;if(!q)return
 let {o,plan,side,times}=q,stays=job?1:1-smooth(drop.t/TAKE)
 if(q.phase==='lock'){
  if(i){if(q.grip)grasp(1,o,GRIPS.strip,q.grip,q.up,[-side*.4,0,-side*.92],smooth(q.t/.08),mix)}
  else hand(world(o,plan.on([q.lock-side*.3,plan.belt+.06]),mark),[.2,1,-.35],[.1,-.3,-1],[.14,.22,.18],smooth(q.t/BRING)*(1-smooth((q.t-times.lock+TAKE)/TAKE))*stays,mix)
 }else if(q.phase==='open'){ // on the edge of the door as it swings
  if(!i)return
  let k=doorOf(o,side)?.k||0;mark.set(...plan.on([plan.slide?plan.z0:plan.z1,plan.belt-.08])).applyMatrix4(CITY.doors.moved(o.kind,side,k,place))
  hand(world(o,mark.toArray(),mark),[-.2,.35,-1],[-.2,-1,-.2],[.8,1,.7],smooth(q.t/.1)*(1-smooth((q.t-OPEN+.15)/.15))*stays,mix)
 }else if(q.phase==='in'){let r=i?1:-1;mix(r*.27,-.66,-.17,[-r*.12,-1,-.55],[-r,0,.15],[.35,.4,.25],smooth(q.t/.12)) // down, also with somebody after them
 }else if(q.phase==='start'){
  if(!i){
   let [x,y,z]=wheelAt(o),[R,lean,at]=RIM,c=cos(at),s=sin(at),C=cos(lean),S=sin(lean)
   grasp(0,o,GRIPS.wheel,[x+R*c,y+R*s*C,z-R*s*S],[s,-c*C,c*S],[-.75*c,-.75*s*C-.5*S,.75*s*S-.5*C],smooth(q.t/.2),mix);return}
  // the hand turns with what it holds
  let on=q.t-times.start+CATCH,t=turned(q),[x,y,z]=lockAt(o).map((v,j)=>v+BELOW[j]*near(q)),has=q.how==='key',out=has?.052:.1,C=cos(LEAN),S=sin(LEAN)
  grasp(1,o,GRIPS[has?'key':'tool'],[x,y+out*S,z+out*C],[0,-S,-C],[-cos(t),sin(t)*C,-sin(t)*S],smooth(q.t/(has?REACHED:.1))*(1-smooth((on-.12)/.2)),mix)}}

// ---------------------------------------------------------------- the starter motor, and the engine as it catches
const voices=new Set(),STROKES=8.2 // compression strokes a second
function voice(buffer,volume){
 let c=motorCtx,set=motor9.value/65;if(!buffer||!c||muted||paused||!set||c.state!=='running')return null
 let src=c.createBufferSource(),gain=c.createGain(),o={src,gain};src.buffer=buffer;gain.gain.value=volume*set;src.connect(gain).connect(CITY.mix('car'))
 src.onended=()=>{voices.delete(o);gain.disconnect()};voices.add(o);src.start();return o}
function hush(time){let t=motorCtx?.currentTime;for(let {src,gain} of voices){gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,time/3);src.stop(t+time*1.5)}}
const RATE=22050
function made(long,draw){let b=motorCtx.createBuffer(1,Math.ceil(long*RATE),RATE);draw(b.getChannelData(0));return b}
// the whine of its gears, which every stroke of the engine slows down, with a thump and a little rattle
function crank(long,kind){
 if(!motorCtx||long<=0)return
 let {tone,loud}=CITY.garage.spec(kind)
 voice(made(long,d=>{
  let beat=0,spun=0,grit=0
  for(let i=0;i<d.length;i++){
   let t=i/RATE,up=1-Math.exp(-t*16);beat+=STROKES*up/RATE;let s=beat%1,hard=sin(PI*s)**2
   spun+=2*PI*(330+190*tone)*up*(1-.24*hard)/RATE;grit+=(Math.random()*2-1-grit)*.35
   d[i]=((.42*sin(spun)+.3*sin(2*spun)+.2*sin(3*spun)+.1*sin(5*spun))*(.45+.55*hard)+.5*sin(spun/7)*hard+.55*sin(2*PI*68*t)*Math.exp(-s*7)+.35*grit*(.4+.6*hard))*Math.min(1,t/.02,(long-t)/.03)*.5}}),.24*loud)}
// It catches: one cylinder after another fires, faster and faster, and the burst sinks to where the sound of the car itself takes over
const FIRES=[[0,13],[.07,24],[.24,66],[.4,58],[.75,34],[1.1,27]],SWELL=[[0,.5],[.2,1],[.42,.7],[.75,.3],[1.1,0]]
const NOTES=[[82,.9,.03],[164,.8,.022],[330,.55,.014],[690,.35,.008],[1450,.16,.004]] // hertz, how loud, and in how many seconds each fades
function fire(kind){
 if(!motorCtx)return
 let {tone,loud,full}=CITY.garage.spec(kind),long=1.1,n=Math.round(RATE*.09),pace=through(FIRES),swell=through(SWELL)
 if(full&&CITY.v12.start){voice(CITY.v12.start,.45*loud);return} // the supercar has an engine of its own
 // three strokes that differ in their rasp, and then many of them one after another
 let strokes=[0,1,2].map(()=>Float32Array.from({length:n},(_,i)=>{let u=i/RATE,s=.3*(Math.random()*2-1)*Math.exp(-u/.009);for(let [f,a,k] of NOTES)s+=a*sin(2*PI*f*(.6+.4*tone)*u)*Math.exp(-u/k);return s*Math.min(1,u/.001)}))
 voice(made(long,d=>{
  for(let t=.01,k=0;t<long;t+=1/(pace(t)*(.92+.16*Math.random())),k++){let from=Math.round(t*RATE),power=swell(t)*(.75+.5*Math.random())*.4,one=strokes[k%3];for(let i=Math.min(n,d.length-from);i--;)d[from+i]+=one[i]*power}}),.5*loud)}

return {start,stop,step,camera,arm,thumb,strip,ignition,carry,door,get on(){return !!(job||out)},
 get gripped(){return !!(out||foe?.in)}, // somebody has hold of the player
 get seated(){return !!out||seated()}, // the player isn't on their feet, whatever `walk` and `person` say
 state:()=>job?{phase:job.phase,how:job.how,t:job.t,times:job.times,side:job.side,ways:job.list.length,o:job.o,foe:foe&&(foe.in?'in':'comes')}:out&&{phase:'dragged',t:out.t,times:{}}}})()
