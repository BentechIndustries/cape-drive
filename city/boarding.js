'use strict'
// Getting into a car that is open to the player, and out of any car. The game goes from driving to walking and back at once, in
// enter() of index.html. This file shows what lies between: the door swings open, the player swings into the seat or out of it, and
// the door falls shut. From the driver's seat all that is seen through their eyes. In the other views the camera flies out of
// their eyes to its place behind the car, or from there into their eyes, and shows them doing it, see act() in city/hero-look.js.
// It is quick on purpose: a little over half a second until they can drive or walk. Whoever stands further along the car
// goes to the door first. Breaking into a car is something else, see city/breakin.js.
CITY.board=(()=>{
const {hero}=onfoot,{plan,moved}=CITY.doors,look9=CITY.heroLook,V3=T.Vector3
// seconds, from and to: the door opens, the body moves, the door falls shut, the camera flies
const GO={out:{open:[.03,.25],body:[.1,.6],shut:[.5,.78],fly:[.06,.8]},in:{open:[.03,.25],body:[.14,.66],shut:[.56,.84],fly:[.05,.86]}}
const HANDS=1.02 // until both hands are on the steering wheel
const SLIP=.34 // without room for a door the view just glides over in this time
const ASIDE=.6,BACK=-.02 // where they stand: from the bodywork, and behind the rear edge of the door
const PACE=5.2,FAR=7.5 // how fast they go to the door, and from how far
const TURN=.35 // how far the view has turned away from the car once they are out
const NEAR=.8 // from their eyes to the camera: any closer and the picture would be full of hair
const LONG=.4996,ARM=.52 // from the hips to the neck, and how far a hand gets from its shoulder
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},part=(t,[a,b])=>clamp((t-a)/(b-a),0,1),angle=(from,to)=>Math.atan2(sin(to-from),cos(to-from))
// a door swings by smooth(k), see moved() in city/doors.js. This one falls shut faster and faster instead
const falling=q=>.5-sin(Math.asin(clamp(2*q*q-1,-1,1))/3)
const ring=(which,loud)=>CITY.knock.sound('door',which,loud,pos)
let job=null // {out, side, s, t, from, first, ...}
let way=null // {o, list, ...}: on the way to the door
const last={p:new V3(),q:new T.Quaternion(),fov:60},home={p:new V3(),q:new T.Quaternion(),fov:60} // the picture of the last frame, and where the camera would be without all this

// ---------------------------------------------------------------- the car, and the places beside its doors
// o: a car that stands somewhere, or nothing for the one the player has. a: its heading, as that of the player's car
const carOf=o=>o?{kind:o.golf?'golf':o.kind,x:o.x,z:o.z,a:o.golf?o.r:o.r+PI,half:o.half||FLEET[o.kind].half}:{kind:ours===GOLF?'golf':ours.kind,x:pos.x,z:pos.z,a,half:ours.half}
const there=(c,X,Z)=>[c.x+X*cos(c.a)+Z*sin(c.a),c.z-X*sin(c.a)+Z*cos(c.a)]
const own=(c,x,z)=>{let u=x-c.x,w=z-c.z;return [u*cos(c.a)-w*sin(c.a),u*sin(c.a)+w*cos(c.a)]}
const beside=(c,side)=>{if(FLEET[c.kind]&&!FLEET[c.kind].side)return null;let p=plan(c.kind,side);return p.slide?null:[-side*(c.half[0]+ASIDE),p.z1+BACK,side]} // nobody gets to the wheel through the sliding door of a minibus
// for enter() in index.html: where to get out, metres to the right and backwards, and by which door. The driver's own comes first
const spots=()=>{let c=carOf();if(ours.bike)return [[-.85,.15,0],[.85,.15,0]];return [-1,1].map(side=>beside(c,side)).filter(Boolean)}
// How far a door can swing here, 0 to 1, up to a wall or another car
function swing(c,side){
 let p=plan(c.kind,side),[hx,hz]=p.hinge,from=there(c,hx-side*.12,hz+.1);for(let k of [1,.8,.62,.48]){
  let e=eye.set(...p.on([p.z1,p.belt-.08])).applyMatrix4(moved(c.kind,side,k,turned));if(clearPath(...from,...there(c,e.x,e.z),.08)===1)return k}
 return 0}

// ---------------------------------------------------------------- to the door
// True if they are on their way. Whoever stands at the door already, or can't get to one, gets in from where they are
function approach(o){
 if(way)return !!way.list
 if(!walk||hero.mode!=='foot'||!hero.grounded||hero.y-footing(person.x,person.z)>.6)return false
 let c=carOf(o),[x,z]=own(c,person.x,person.z),near=x<0?1:-1,best=null
 for(let side of [near,-near]){
  let to=beside(c,side);if(!to)continue
  let s=-side,[W,L]=c.half,list=[],from=[person.x,person.z],long=0,free=true
  if(hypot(x-to[0],z-to[1])<.45)return false
  if(x*s<W+.2){let end=(z<0?-1:1)*(L+.5);if(Math.abs(z)<L+.2)list.push([x,end]);list.push([to[0],end])}
  list.push(to);list=list.map(q=>there(c,q[0],q[1]))
  for(let q of list){free&&=clearPath(...from,...q,.16)===1;long+=hypot(q[0]-from[0],q[1]-from[1]);from=q}
  if(free&&long<FAR&&!CITY.combat.blocked(...from)){best={o,list,at:there(c,-side*c.half[0]*.6,to[1]-.4)};break}}
 if(!best)return false
 way=Object.assign(best,{t:0,least:1e9,caught:0,health:CITY.combat.state().health,down:new Set(KEYS.filter(k=>keys[k]))});hero.held=true;return true}
const KEYS=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ']
function letGo(){way=null;hero.lead=null;hero.held=false}
function walkOn(dt){
 let q=way,fresh=false;q.t+=dt;for(let k of KEYS)if(!keys[k])q.down.delete(k);else if(!q.down.has(k))fresh=true
 // a key, a blow or anything else that they do instead ends it
 if(fresh||!walk||mall?.on||!CITY.combat.free(true)||hero.dodge||!hero.grounded||CITY.combat.state().health<q.health-.005||q.o&&(q.o.gone||q.o.active===false))return letGo()
 let to=q.list[0],dx=to[0]-person.x,dz=to[1]-person.z,d=hypot(dx,dz),pace=Math.min(PACE*smooth(.3+q.t*4),d/dt);hero.held=true;hero.lead=d>.01?[dx/d*pace,dz/d*pace]:null
 yaw+=angle(yaw,Math.atan2(person.x-q.at[0],person.z-q.at[1]))*(1-Math.exp(-dt*8));pitch+=(-.2-pitch)*(1-Math.exp(-dt*6))
 if(d>q.least+1)return letGo() // something has moved them away
 if(d<(q.list.length>1?.25:.06)){q.list.shift();q.least=1e9;q.caught=0}
 else if(d<q.least-.03){q.least=d;q.caught=0}else if((q.caught+=dt)>.35)q.list.length=0 // caught on something: from here, then
 if(q.list.length)return
 let {o}=q;letGo();way={};o?CITY.garage.take(o):enter();way=null} // `way` is set, so that approach() lets them

// ---------------------------------------------------------------- in and out
function begin(out,side){
 let was=job;if(job)stop()
 let c=carOf(),mine=CITY.garage.mine,o=ours===GOLF?CITY.ownDoors.golf:mine,most=side&&!mine?.stop?swing(c,side):0
 job={out,s:-side,t:0,o,c,door:null,most,from:{p:last.p.clone(),q:last.q.clone(),fov:last.fov},first:view===CITY.camera.INSIDE,view,had:!!mine?.stop?.doors.some(q=>q.side===side),
  off:c.kind==='golf'?[0,0,0]:ours.off,plan:side?plan(c.kind,side):null,opened:false,shut:false}
 if(!most&&!job.had)job.s=0 // no door
 else if(most){job.door={side,k:0};job.k0=was?.door?.side===side&&was.o===o?was.door.k:0;o.open=[job.door];if(c.kind!=='golf')CITY.doors.cut(c.kind,[side],!!o.dents)}
 job.end=!job.s?SLIP:out?Math.max(GO.out.shut[1],GO.out.fly[1]):HANDS
 if(out){hero.held=true;hero.lead=null;if(job.s)yaw=a-job.s*TURN}}
// called by enter() once the player stands outside, and once they sit inside. side: of the door they use, or 0
const getOut=side=>begin(true,side)
function getIn(){
 let c=carOf(),[x,z]=own(c,last.p.x,last.p.z),side=x<0?1:-1,to=beside(c,side)
 begin(false,to&&hypot(x-to[0],z-to[1])<.75&&last.p.y-ride.y<2.4?side:0)}
function stop(){ // all at once: they are where they were going
 if(way?.list)letGo()
 if(!job)return
 let {o,door,out}=job;if(door&&o.open?.[0]===door)o.open=null
 if(out){hero.held=!!CITY.combat.state().toss?.hit;ours.body.rotation.z=0}job=null}
// how much of the way into the seat is done, 0 to 1
const inside=()=>{let {out,t,s}=job,k=smooth(part(t,s?GO[out?'out':'in'].body:[0,SLIP]));return out?1-k:k}
const busy=()=>!!job&&(job.out?inside()>0:inside()<1)
function step(dt){
 if(way?.list&&dt)walkOn(dt)
 ready9()
 if(!job||!dt)return
 let q=job,{door,o,most}=q,T9=GO[q.out?'out':'in'];q.t+=dt
 if(q.out!==walk||q.view!==view||mall?.on||q.out&&(hero.tuck||CITY.combat.state().out))return stop()
 if(door){
  let up=part(q.t,T9.open),down=part(q.t,T9.shut);door.k=down?most*falling(down):Math.max(q.k0,most*up);if(o.open?.[0]!==door)q.door=null
  if(up&&!q.opened){q.opened=true;ring('opens',.45)}
  if(down>=1&&!q.shut){q.shut=true;o.open=null;ring('shuts',.75)}}
 if(q.out){
  if(q.s&&!q.rose&&inside()<.6){q.rose=true;ours.body.rotation.z+=q.s*.013} // the car comes up on its springs on that side
  ours.body.rotation.z*=Math.exp(-dt*6)
  if(!busy()&&hero.held&&!q.free){q.free=true;hero.held=!!CITY.combat.state().toss?.hit}
  else if(!q.free)hero.held=true
 }else if(q.s&&!q.sank&&inside()>.55){q.sank=true;ours.body.rotation.z-=q.s*.016}
 if(q.t>=q.end)stop()}
// The shapes of a car with its door open are made ahead, as somebody slows down to get out
let asked=''
function ready9(){let mine=CITY.garage.mine;if(!mine||ours.bike||walk||measured>6)return;let key=mine.kind+!!mine.dents;if(key!==asked){asked=key;CITY.doors.ready(mine,-1)}}
// E while it lasts: they stop on the way to the door. After that there is no going back
function press(){if(way?.list){letGo();return true}return busy()}

// ---------------------------------------------------------------- the pose, in the space of `driver`, from standing beside the door (u=0) to sitting at the wheel (u=1)
// It is worked out in the space of the car, as if the door were the right one: X to that side, up, and backwards.
const Q=()=>new T.Quaternion(),me={q:Array.from({length:15},()=>new V3()),lies:[Q(),Q()],hands:[0,1].map(()=>({at:new V3(),turn:Q(),fingers:Array.from({length:5},()=>[0,1,2].map(()=>new V3()))})),head:Q()}
const eye=new V3(),eyeAt=new V3(),stood=new V3(),turned=new T.Matrix4(),back=new T.Matrix4(),v1=new V3(),v2=new V3(),v3=new V3(),v4=new V3(),m1=new T.Matrix4(),q1=Q(),q2=Q(),q3=Q(),e1=new T.Euler(0,0,0,'YXZ'),AROUND=Q().setFromAxisAngle(new V3(0,1,0),PI)
const track=(u,...tables)=>tables.map(t=>through(t)(u))
// the hand whose fingers point along f and whose back faces n
function lay(h,f,n){v1.copy(f).normalize();v2.copy(n).addScaledVector(v1,-n.dot(v1)).normalize();return h.turn.setFromRotationMatrix(m1.makeBasis(v3.crossVectors(v2,v1),v2,v1))}
const held=[0,1].map(()=>({at:new V3(),turn:Q(),fingers:Array.from({length:5},()=>[0,1,2].map(()=>new V3()))}))
function mixHand(h,g,k){if(k<=0)return;h.at.lerp(g.at,k);h.turn.slerp(g.turn,k);h.fingers.forEach((f,i)=>f.forEach((d,j)=>d.lerp(g.fingers[i][j],k).normalize()))}
function pose(u,q){
 let {s,off:[ox,oy,oz],plan:p,c,out,t}=q,sit=look9.seated;look9.sit()
 // in the seat, in the space of the car. From a left door that is the passenger's seat, and they slide over from there
 let H=[Math.abs(sit.q[0].x+ox),sit.q[0].y+oy,sit.q[0].z+oz],W=Math.abs(p.on([(p.z0+p.z1)/2,p.belt-.15])[0]),floor=c.kind==='golf'?.355:p.sill+.08
 let over=s<0?smooth((u-.8)/.2):1,to=(v,X,Y,Z)=>v.set(s*X-ox,Y-oy,Z-oz);if(s<0)u=Math.min(1,u/.84)
 // outside, where their eyes are when they stand
 stood.copy(out?home.p:q.from.p).applyMatrix4(back);let e=[s*(stood.x+ox),stood.y+oy,stood.z+oz],ground=e[1]-1.68
 let faces=q.faces??=s*angle(a,out?yaw:Math.atan2(-v1.set(0,0,-1).applyQuaternion(q.from.q).x,-v1.z)),up=smooth(u*1.6)
 if(out)faces=s*angle(a,yaw)
 let [psi,nod]=track(u,out?[[0,faces],[.2,-.75],[.45,-.95],[.72,-.5],[1,0]]:[[0,faces],[.25,.55],[.5,0],[.7,-.12],[1,0]],[[0,-.05],[.28,-.25],[.5,-.42],[.68,-.36],[.86,-.1],[1,0]])
 // from the neck to the eyes, further on somebody who stands upright
 let high=.285-.082*up,ahead=.09+.017*up,E=[-sin(psi)*(ahead*cos(nod)-high*sin(nod)),high*cos(nod)+ahead*sin(nod),-cos(psi)*(ahead*cos(nod)-high*sin(nod))]
 let N=[e[0]-E[0],e[1]-E[1],e[2]-E[2]] // the neck of whoever stands there, right for u=0
 let [px,py,pz,lx,lz]=track(u,[[0,N[0]],[.25,W+.36],[.5,W-.02],[.68,H[0]+.16],[.86,H[0]+.03],[1,H[0]]],[[0,N[1]-LONG],[.25,ground+.86],[.5,(ground+.86)*.26+(H[1]+.1)*.74],[.68,H[1]+.04],[.86,H[1]+.005],[1,H[1]]],
  [[0,N[2]],[.3,H[2]*.6+N[2]*.4],[.6,H[2]+.03],[1,H[2]]],[[0,0],[.25,.03],[.5,.11],[.68,.16],[.86,.06],[1,0]],[[0,0],[.25,-.12],[.5,-.2],[.68,-.15],[.86,-.01],[1,.087]])
 let slide=(s<0?2*H[0]*over:0),J=me.q,neck=[px+lx,py+Math.sqrt(LONG*LONG-lx*lx-lz*lz),pz+lz],hop=s<0?.05*sin(PI*over)*(over<1):0
 to(J[0],px-slide,py+hop,pz);to(J[1],neck[0]-slide,neck[1]+hop,neck[2]);to(eyeAt,neck[0]+E[0]-slide,neck[1]+E[1]+hop,neck[2]+E[2])
 let r=s*psi,right=v4.set(cos(r),0,-sin(r)).clone(),fore=new V3(-sin(r),0,-cos(r));J[2].copy(J[1]).addScaledVector(fore,.03).y+=.25
 me.head.setFromEuler(e1.set(nod,r,0)).multiply(AROUND)
 // legs. The one next to the car goes in first and comes out last; the other steps up to the sill and waits there
 let stance=(k,Y)=>[N[0]+E[0]*.2+k*.115*cos(faces),Y,N[2]+E[2]*.2-k*.115*sin(faces)],A=ground+.093,F=[H[1]-.035,H[2]-.745]
 let inner=[[0,...stance(-1,A)],[.1,...stance(-1,A)],[.22,W+.16,Math.max(floor+.1,A+.1),H[2]-.12],[.34,W-.1,floor+.17,H[2]-.34],[.5,H[0]+.05,floor+.13,H[2]-.58],[.68,H[0]-.105,...F]]
 let outer=[[0,...stance(1,A)],[.05,...stance(1,A)],[.14,(N[0]+W+.3)/2,A+.05,H[2]],[.24,W+.3,A,H[2]-.16],[.5,W+.3,A,H[2]-.16],[.6,W+.16,floor+.08,H[2]-.3],[.7,W-.06,floor+.17,H[2]-.46],[.82,H[0]+.2,floor+.13,H[2]-.64],[.95,H[0]+.095,...F]]
 for(let i of [0,1]){ // 0 the right leg, 1 the left one
  let w=i?-1:1,j=i?6:3,mine=w===s?outer:inner,foot=track(u,...[1,2,3].map(k=>mine.map(f=>[f[0],f[k]]))),n=i?0:1
  J[j].copy(J[0]).addScaledVector(right,w*.11);to(J[j+2],foot[0]-slide,foot[1],foot[2])
  let ins=smooth((u-(w===s?.62:.2))/.3);J[j+1].copy(J[j]).addScaledVector(fore,.36).addScaledVector(right,w*.05);J[j+1].y+=.1+.14*ins
  q1.setFromEuler(e1.set(0,r-w*.1,0)).multiply(AROUND);me.lies[n].copy(q1).slerp(sit.lies[n],ins)}
 // shoulders, and the arms hanging from them
 for(let i of [0,1]){
  let w=i?-1:1,j=i?12:9,n=i?0:1,h=me.hands[n],S9=J[j].copy(J[1]).addScaledVector(right,w*.19);S9.y-=.03
  h.at.copy(S9).addScaledVector(fore,.12).addScaledVector(right,w*.05);h.at.y-=.47;lay(h,eye.copy(fore).multiplyScalar(.4).setY(-1),new V3().copy(right).multiplyScalar(w).addScaledVector(fore,.2));look9.fingers(h,n,.35)
  // on the door from outside or inside, on the steering wheel
  let door=w===s,k=q.door?.k??(q.had&&p?1:0),reach=(at,f,b,loose,k_)=>{
   if(k_<=0)return
   let g=held[n];moved(c.kind,-s,k,turned);g.at.set(...at).applyMatrix4(turned);g.at.x-=ox;g.at.y-=oy;g.at.z-=oz
   lay(g,f.transformDirection(turned),b.transformDirection(turned));look9.fingers(g,n,loose);g.at.addScaledVector(v1,-.075).addScaledVector(v2,.03);g.at.sub(S9).clampLength(0,ARM).add(S9);mixHand(h,g,k_)}
  let handle=p.on([p.z1-.13,p.belt-.095]),rest=p.on([(p.z0+p.z1)/2+.17,p.belt-.2]);handle[0]+=s*.03;rest[0]-=s*.115
  if(door&&!out)reach(handle,new V3(-s*.7,.1,-.6),new V3(s*.4,.9,0),.2,smooth(t/.05)*(1-smooth((t-.17)/.1)))
  let wheel=s>0?out?smooth((u-(door?.86:.5))/.14):smooth((u-(door?.98:.55))/(door?.02:.35))*(door?smooth((t-GO.in.shut[1]-.02)/.14):1):smooth((over-.5)/.5)
  mixHand(h,sit.hands[n],wheel)
  if(door)reach(rest,new V3(s*.45,-.1,-.85),new V3(-s*.2,1,0),.15,out?smooth(t/.05)*(1-smooth((t-.2)/.12)):s>0?smooth((t-GO.in.shut[0]+.05)/.1)*(1-smooth((t-GO.in.shut[1])/.12)):0)
  // the elbows point down and out
  J[j+2].copy(h.at);J[j+1].copy(S9).lerp(h.at,.5).addScaledVector(right,w*.14).addScaledVector(fore,-.06).y-=.16}
 // the last bit into the seat ends in just the pose they drive in
 let k=smooth((u-.8)/.2)*over;if(k){for(let j=0;j<9;j++)if(j!==2)J[j].lerp(sit.q[j],k);for(let j of [9,10,12,13])J[j].lerp(sit.q[j],k);me.head.slerp(sit.head,k)}}

// ---------------------------------------------------------------- the camera. Called in every frame, once it is where it would be
const aim=Q(),AIM=new T.Matrix4(),UP=new V3(0,1,0)
function camera(dt){
 if(job){
  let q=job,{from,s,out,t}=q,u=inside();home.p.copy(cam.position);home.q.copy(cam.quaternion);home.fov=cam.fov
  driver.updateWorldMatrix(true,false);back.copy(driver.matrixWorld).invert()
  let [seat,feet]=out?[from,home]:[home,from] // the two ends: the car's own view, and the eyes of whoever stands beside it
  if(s)pose(u,q)
  if(q.first||!s){
   let k=smooth(s?u:out?1-t/SLIP:t/SLIP)
   if(s){cam.position.copy(eyeAt).applyMatrix4(driver.matrixWorld);cam.position.lerp(seat.p,smooth((u-.82)/.18)).lerp(feet.p,1-smooth(u/.06))}
   else cam.position.copy(feet.p).lerp(seat.p,k)
   cam.quaternion.copy(feet.q).slerp(seat.q,k)
   if(s){let dip=sin(PI*u);cam.quaternion.multiply(q1.setFromEuler(e1.set(-.46*dip,0,-s*.08*dip)))} // eyes on the sill, the head to one side
   cam.fov=feet.fov+(seat.fov-feet.fov)*k
  }else{
   // k: how far from the eyes. On the way the camera looks at the player
   let k=smooth(part(t,GO[out?'out':'in'].fly));if(out)k=1-k
   cam.position.copy(feet.p).lerp(seat.p,k);v1.copy(me.q[1]).applyMatrix4(driver.matrixWorld)
   aim.setFromRotationMatrix(AIM.lookAt(cam.position,v1,UP));cam.quaternion.copy(feet.q).slerp(aim,smooth(k*3.2)).slerp(seat.q,smooth((k-.3)/.7));cam.fov=feet.fov+(seat.fov-feet.fov)*k}
  cam.updateProjectionMatrix()}
 last.p.copy(cam.position);last.q.copy(cam.quaternion);last.fov=cam.fov}
// In place of the body on foot and of the figure at the wheel. False: those are drawn as ever
const seen={p:new V3(),q:Q()}
function draw(dt){
 if(!job||!look9.ready)return false
 if(!job.s)return job.out // nothing to see yet of who gets out without a door
 let {out,first,t}=job,u=inside()
 if(!(out?u>0:t<HANDS)){ // on their feet, while the camera is still on its way into their eyes
  if(first||!out)return false
  seen.p.copy(cam.position);seen.q.copy(cam.quaternion);cam.position.copy(home.p);cam.quaternion.copy(home.q);cam.updateMatrixWorld();onfoot.hands(dt);cam.position.copy(seen.p);cam.quaternion.copy(seen.q);look9.frame(dt);if(seen.p.distanceTo(home.p)<NEAR)look9.root.visible=false;return true}
 if(!out)onfoot.hands(dt) // which puts the body on foot away
 driver.visible=true;look9.act(me,first,1-u);if(!first&&cam.position.distanceTo(v1.copy(eyeAt).applyMatrix4(driver.matrixWorld))<NEAR)look9.root.visible=false
 return true}
return {spots,approach,getIn,getOut,stop,step,press,camera,draw,
 get on(){return !!way?.list||busy()},
 get close(){return !!job}, // the camera may come close to things
 get holds(){return !!job&&!job.out&&job.t<(job.s?GO.in.body[1]-.04:SLIP)}, // not at the wheel yet
 // how far the eyes are in the car, for the light in there, see pose() in city/cockpit.js. Nothing: as ever
 get inside(){return job&&job.first?smooth((inside()-.35)/.45):undefined},
 state:()=>job&&{out:job.out,side:-job.s,t:job.t,u:inside(),k:job.door?.k,most:job.most}}})()
