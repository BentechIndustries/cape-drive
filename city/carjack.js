// Carjackers. Very rarely somebody runs up to the Golf while it stands still, drags the player out and races off in it.
// The player can drive off first, get out and fight, stop them before they are in the seat, or pull them out again
// wherever the car is held up. If they get away, they leave the Golf by the road some streets further on.
//
// CHANCE is how likely it is in every EVERY seconds at the wheel. To see one without the wait, open the browser's
// console, type CITY.carjack.now() and stop the car.
CITY.carjack=(()=>{
const CHANCE=.01,EVERY=20*60
const GRAB=1.7,DRAG=.5,FREE=1.1,BOARD=1.9,SEATED=2.5,AWAY=2.9 // seconds at the door before they pull, and then since the pull: the player lies on the ground, can move, and they climb in, sit and drive off
const SLOW=3 // the player can pull them out again below this speed, in m/s
const FAR=[450,1000] // how far they drive, in metres
const {hero}=onfoot,fight=CITY.combat,V3=T.Vector3,UP=new V3(0,1,0)
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},angle=(from,to)=>Math.atan2(sin(to-from),cos(to-from)),chance=(a,b)=>a+Math.random()*(b-a)
const loose=new Set() // those it is over for, until they are out of sight
let due=false,phase='idle',h=null,side=1,t=0,still=0,tried=0,goal=null,path=null,seat=null,from=null,last=null,bumped=0,parked=null,picky=0

// ---------------------------------------------------------------- places at the Golf: to its right, and towards its back
const at=(right,back)=>[pos.x+right*cos(a)+back*sin(a),pos.z-right*sin(a)+back*cos(a)]
const own=(x,z)=>[(x-pos.x)*cos(a)-(z-pos.z)*sin(a),(x-pos.x)*sin(a)+(z-pos.z)*cos(a)]
const door=out=>at(side*out,.15)
const beside=()=>ours.half[0]-.89
const standable=(x,z)=>as(ride.y,()=>onfoot.inBounds(x,z)&&freeWalk(x,z)&&clearPath(pos.x,pos.z,x,z,.16)===1)
const landing=()=>[[2.1,1.1],[2.1,.2],[1.75,1],[1.75,0]].map(([r,b])=>at(side*(r+beside()),b)).find(p=>standable(...p))
const busy=()=>phase==='board'||phase==='drive'

// ---------------------------------------------------------------- somebody comes
// Any of the bodies on the street, each as likely as the next, in the clothes of dressWalker(). Only the woman in a
// headscarf, number 10, is left out, so that nobody's religious dress is made to stand for crime.
function someone(x,z){
 let o={x,z,r:0,homeX:x,homeZ:z,span:0,dir:1,step:Math.random()*6,speed:1.4,run:false,idle:true,scale:chance(.95,1.05),rag:null,q:Array.from({length:15},()=>new V3()),habits:{always:1},rank:0,jacker:true}
 let n=Math.floor(Math.random()*11);folkDeck.push(n<10?n:11);dressWalker(o);return o} // which takes the top one
const look=new V3()
function appear(){
 for(let s of [1,-1]){side=s;if(fight.blocked(...door(1.4))||!landing())continue
  let [X,Z]=door(1.4)
  for(let n=0;n<14;n++){
   let r=Math.random()*2*PI,d=chance(13,30),x=pos.x+d*sin(r),z=pos.z+d*cos(r),dx=x-cam.position.x,dz=z-cam.position.z,l=hypot(dx,dz)
   cam.getWorldDirection(look);if(l<5||dx*look.x+dz*look.z>.1*l) continue // where the player can't see them arrive
   if(fight.blocked(x,z)||Math.abs(gnd(x,z)-gnd(pos.x,pos.z))>3||deckAt(x,z,1e9)||clearPath(x,z,X,Z,.3)<1)continue
   if(!goal&&!(goal=somewhere()))return
   h=someone(x,z);h.r=Math.atan2(X-x,Z-z);people.push(h)
   Object.assign(fight.involve(h,true),{act:'go',wait:0,pace:chance(4.9,5.5),goal:[X,Z]});phase='coming';t=picky=0;return}}}
function coming(dt){
 let b=h.brawl;if(h.rag||b.rise)return over() // knocked down by a car
 if(walk){b.act='square';b.t=0;return over()} // the player got out: they fight
 let d=hypot(h.x-pos.x,h.z-pos.z);t+=dt
 if(t>25||d>38)return giveUp()
 // round the car: to the end of it that is nearer, then across behind or in front, then up to the door
 let [right,back]=own(h.x,h.z),out=right*side,end=(Math.sign(back)||1)*2.9,round=out<1.4&&(Math.abs(back)>2.45?at(side*1.8,end):out>0?at(side*1.9,back):at(-side*1.8,end))
 b.goal=round||door(1.4)
 // caught on the edge of something: a small step past it
 if(hypot(h.x-(h.wasX??1e9),h.z-h.wasZ)>.25||!round&&hypot(b.goal[0]-h.x,b.goal[1]-h.z)<.6){h.wasX=h.x;h.wasZ=h.z;h.caught=0}
 else if((h.caught+=dt)>.3){h.caught=0
  let to=Math.atan2(b.goal[0]-h.x,b.goal[1]-h.z)
  search:for(let l of [.3,.5,.8])for(let e of [0,.6,-.6,1.2,-1.2,1.8,-1.8]){let x=h.x+l*sin(to+e),z=h.z+l*cos(to+e);if(!fight.blocked(x,z)&&clearPath(h.x,h.z,x,z,.05,true)===1){h.x=x;h.z=z;b.look2=0;break search}}}
 if(!round&&measured<1.5&&hypot(b.goal[0]-h.x,b.goal[1]-h.z)<.4){
  phase='door';due=false;t=0;from=[pos.x,pos.z];b.act='jack';impactSound('punch',4,h)
  CITY.response.tell('Someone is after your Golf! Drive off, or get out and fight (E)')}}
function giveUp(){Object.assign(h.brawl,{act:'leave',t:0,fights:false});over()}
function over(){if(h){h.seated=false;loose.add(h)}h=null;phase='idle';still=t=0;goal=path=null;hero.held=false}
function vanish(o){if(o.brawl){o.homeX=o.x;o.homeZ=o.z;fight.release(o)}moveAway(o);loose.delete(o)}
// everything back to normal at once: a new start, fast travel or the button that leads back to the car
function cancel(){if(busy())halt();if(phase==='haul')over();if(h){let o=h;over();vanish(o)}parked=null}

// ---------------------------------------------------------------- at the door, and out of it
function atDoor(){
 let b=h.brawl
 if(b.act!=='jack')return over()
 if(walk){b.act='square';b.t=0;b.wait=.2;return over()}
 if(hypot(pos.x-from[0],pos.z-from[1])>.35||measured>1.8){ // off they come
  let u=carVX*.5+side*cos(a)*1.4,w=carVZ*.5-side*sin(a)*1.4;fling(h,u,w,null,'punch')
  Object.assign(b,{act:'down',t:0,wait:chance(1.2,2),rag:h.rag,out:false,fights:false});return over()}
 ;[h.x,h.z]=door(1.32);h.r=a+side*PI/2 // facing the car
 if(t<GRAB)return
 let p=landing();if(!p)return giveUp()
 pulled(p);phase='drag';t=0}
// The player is dragged out onto p, and leaves the car as in enter()
function pulled(p){
 stopHorn();jumpLatch=!!keys[' '];measured=carVX=carVZ=vx=vz=vy=stride=gait=0;followYaw=travel=a;zoom=1
 seat=(ours.seat?ours.seat.clone():new V3(.34,1.2,.2)).applyQuaternion(ride.q).add(new V3(pos.x,ride.h,pos.z))
 onfoot.clearCheckpoint();hero.y=ride.y;person.set(p[0],0,p[1]);walk=true;v=boost=slip=sideways=0;lastTrack=null;yaw=a;pitch=0;steeringVelocity=steer=orbit=0;intro=0
 hero.held=true;hero.jolt=-3;impactSound('punch',7,person)}
// lying beside the car
function fall(){let k=smooth(t/DRAG);hero.dip=.95*k;hero.roll=.35*k*side;yaw=a+angle(a,Math.atan2(person.x-pos.x,person.z-pos.z))*k;pitch=.16*k-.26*smooth((t-DRAG)/(FREE-DRAG));vx=vz=0}
// The guards of city/response.js pull the player out too, but nobody drives off. False if there is no room beside the car.
function haul(s){
 if(walk||phase!=='idle')return false
 side=s;let p=landing();if(!p){side=-s;p=landing()}if(!p)return false
 pulled(p);phase='haul';t=0;return true}
function dragged(){
 if(!walk)return cancel()
 if(fight.state().out)hero.held=false
 let b=h.brawl
 if(t<FREE)fall()
 else hero.held=false
 if(b.act!=='jack')return over() // the player got to them in time
 if(t>=BOARD){phase='board';h.seated=true}}
// the first part of the way the eye is still in the car
function camera(){
 if(phase!=='drag'&&phase!=='haul'||t>=DRAG)return
 let k=smooth(t/DRAG);cam.position.lerpVectors(seat,cam.position,k)}

// ---------------------------------------------------------------- their way through the streets
function somewhere(){
 let {nodes,edges}=CITY.gps.network(),list=[];nodes.forEach(n=>{let d=hypot(n.x-pos.x,n.z-pos.z);if(d>FAR[0]*.7&&d<FAR[1]*.8&&n.out.some(e=>edges[e].w>=6))list.push(n)})
 // one a time, since it takes some milliseconds. A way with a spot too tight for the car is only taken after many tries
 let n=list[Math.floor(Math.random()*list.length)],way=n&&routeTo(n),lane=way&&CITY.response.lay(way,{x:pos.x,z:pos.z,r:a+PI},true)?.lane
 return lane&&(++picky>12||!lane.some(p=>fixedCarHit(p.x,p.z,p.r+PI)))?n:null}
// One-way streets count for nothing, unless the short cut is a path too narrow for a car.
function routeTo(to){
 for(let anyWay of [true,false]){
  let way=CITY.gps.route(pos.x,pos.z,anyWay?null:a+PI,to,anyWay)
  if(way&&way.off<25&&way.total>20&&way.total<FAR[1]*1.5&&way.runs.every(e=>e.w>=5.5))return way}
 return null}
function setOff(){
 let way=routeTo(goal),lane=way&&CITY.response.lay(way,{x:pos.x,z:pos.z,r:a+PI},true)?.lane
 path=lane&&{lane,i:0,off:0,back:0,stuck:0,times:0,lost:0,again:path?.again||0};return !!path}
// Which keys they press: a driver who aims for a point some way ahead, in the middle of the road, far too fast
function steerFor(dt){
 let {lane}=path,n=lane.length,k={},gap=i=>hypot(lane[i].x-pos.x,lane[i].z-pos.z)
 for(let j=path.i,m=Math.min(n-1,j+12),best=gap(j);j<m;){let d=gap(++j);if(d<best){best=d;path.i=j}}
 let i=path.i,speed=Math.abs(v),reach=clamp(3.5+.42*speed,4.5,14),j=i;while(j<n-1&&lane[j].s<lane[i].s+reach)j++
 let to=lane[j],most=30;for(let q=i;q<n&&lane[q].s<lane[i].s+60;q++)most=Math.min(most,Math.sqrt((lane[q].v>=(lane[q].e.w>=6?14:10)?26:lane[q].v*1.35)**2+11*(lane[q].s-lane[i].s))) // flat out wherever lay() sees no bend
 most=Math.min(most,Math.sqrt(12*Math.max(0,lane[n-1].s-lane[i].s-2)))
 // round the other cars, on whichever side has room, and in a wider arc after each time they got stuck
 let want=0,more=Math.min(3,path.times)*.5,u=-sin(a),w=-cos(a),mine=(pos.x-lane[i].x)*cos(lane[i].r)-(pos.z-lane[i].z)*sin(lane[i].r)
 for(let o of nearbyCars){
  let dx=o.x-pos.x,dz=o.z-pos.z,on=dx*u+dz*w;if(on<-4.5||on>9+speed*1.5||Math.abs((o.level??o.matrix?.[13]??ride.y)-ride.y)>2.2)continue
  let q=i;while(q<n-1&&lane[q].s<lane[i].s+on)q++
  let c=cos(lane[q].r),s=sin(lane[q].r),left=(o.x-lane[q].x)*c-(o.z-lane[q].z)*s;if(on<0?Math.abs(left-mine)<1.5||Math.abs(left)>2.4:Math.abs(left-path.off)>2.6+more)continue // beside it, stay there until it is behind
  let free=e=>!fixedCarHit(lane[q].x+e*c,lane[q].z-e*s,lane[q].r+PI),e=[3.1+more,2.4,4].flatMap(d=>[left-d,left+d].sort((a,b)=>Math.abs(a-mine)-Math.abs(b-mine))).find(free)
  if(e===undefined)most=Math.min(most,Math.max(0,on-6));else want=e}
 path.off+=clamp(want-path.off,-5*dt,5*dt)
 let X=to.x+path.off*cos(to.r),Z=to.z-path.off*sin(to.r),e=angle(a+PI,Math.atan2(X-pos.x,Z-pos.z)),ahead=Math.max(3,hypot(X-pos.x,Z-pos.z))
 // held up: back a little and try again
 if(path.back>0){path.back-=dt;k.s=true;k[e>0?'d':'a']=true;return k}
 path.stuck=speed<.8?path.stuck+dt*(most>2?1:.3):Math.max(0,path.stuck-dt*.5)
 if(path.stuck>1.1){path.stuck=0;if(path.times>1&&slipPast())return k;path.back=chance(1.5,1.9)+.35*path.times;path.times++}
 let turn=Math.abs(e)>1.6?Math.sign(e)*.6:Math.atan(4.8*sin(e)/ahead);if(Math.abs(turn-steer)>.015)k[turn>steer?'a':'d']=true
 if(v<most)k.w=true;else if(v>most+1.2){k.s=true;if(Math.abs(e)>.35&&speed>9)k[' ']=true} // the back steps out
 if(k.w&&most-v>7&&Math.abs(e)<.12&&speed>8)k.shift=true
 return k}
// Stuck in a narrow place for the third time, and too far off for the player to see: past it in one go
function slipPast(){
 if(hypot(person.x-pos.x,person.z-pos.z)<70)return false
 for(let p of path.lane.slice(path.i+2,path.i+16))if(!carHit(p.x,p.z,p.r+PI)){
  pos.set(p.x,0,p.z);a=travel=p.r+PI;car.rotation.y=a;v=steer=sideways=steeringVelocity=path.off=path.times=0;setDown(ride.y);last=[pos.x,pos.z];return true}
 return false}
// The Golf itself, with its own physics. For that moment the player's keys and state are put aside.
function advanceCar(k,dt){
 let mine=[keys,walk,measured],n=Math.ceil(dt*100)
 keys=k;walk=false
 try{for(let i=0;i<n;i++)as(ride.y,()=>advance(dt/n))}
 finally{api.speed=measured;[keys,walk,measured]=mine}}
function drive(dt){
 let b=h.brawl
 if(!walk||last&&hypot(pos.x-last[0],pos.z-last[1])>30)return cancel()
 if(!b||b.act!=='jack')return leaveCar(false) // should not happen
 let {lane,i,times}=path,off=hypot(pos.x-lane[i].x,pos.z-lane[i].z)
 path.lost=off>9?path.lost+dt:0
 if(path.lost>2.5&&path.again<3){let n=path.again+1;if(setOff())path.again=n;else return leaveCar(true)}
 let end=lane.at(-1).s-lane[i].s<7&&Math.abs(v)<4
 if(end||times>7||t>150)return leaveCar(true)
 for(let o of vehicles)if(o.matrix&&Math.abs(o.x-pos.x)<50&&Math.abs(o.z-pos.z)<50&&!nearbyCars.includes(o))nearbyCars.push(o) // or it would go through those the player is far from
 advanceCar(steerFor(dt),dt);last=[pos.x,pos.z];bump(dt);solid()}
// the Golf is solid for the player's feet and hands, so that shape has to come along
function solid(done){
 let near=hypot(person.x-pos.x,person.z-pos.z)<9
 if(done||!parked||hypot(pos.x-parked[0],pos.z-parked[1])>(near?.2:5)){parked=[pos.x,pos.z];onfoot.parkGolf()}}
function bump(dt){ // the player in the way is pushed aside
 bumped-=dt;let [right,back]=own(person.x,person.z);if(bumped>0||Math.abs(v)<2||Math.abs(right)>1.3||Math.abs(back)>2.5||Math.abs(hero.y-ride.y)>1)return
 let s=right<0?-1:1,k=2.5+Math.min(6,Math.abs(v)*.35);bumped=.8;person.x+=s*cos(a)*(1.35-Math.abs(right));person.z-=s*sin(a)*(1.35-Math.abs(right))
 vx=carVX*.35+s*cos(a)*k;vz=carVZ*.35-s*sin(a)*k;hero.jolt=-4;hero.roll+=s*.2;impactSound('car',7,person)}
function halt(){v=boost=steer=slip=sideways=steeringVelocity=carVX=carVZ=api.speed=0;lamps.forEach(o=>o.material.emissive.setHex(0));solid(true)}
// They stop somewhere and run for it. tell: say where the car is
function leaveCar(tell){
 let o=h,b=o.brawl;halt();side=fight.blocked(...door(1.5))?-1:1
 if(tell){let name=nearest(pos.x,pos.z)[1];CITY.response.tell('Your Golf was left '+(name?'on '+name:'by the road')+'. It is the red dot on the map')}
 over();[o.x,o.z]=door(1.5);o.px=undefined;if(b)Object.assign(b,{act:'flee',t:0,wait:0,fights:false,pace:5.2})}

// ---------------------------------------------------------------- E: pull them out again
const reachable=()=>busy()&&walk&&Math.abs(v)<SLOW&&fight.free()&&canEnter()
// called first thing in enter(). True if that is all there is to do
function enter(back){
 if(back){if(phase!=='idle')cancel();return false}
 if(phase==='haul')return true
 if(!busy()||!walk)return false
 if(!reachable())return true
 let o=h,b=o.brawl,[right]=own(person.x,person.z);side=right<0?-1:1;if(fight.blocked(...door(1.45)))side=-side
 halt();over();[o.x,o.z]=door(1);o.r=a+PI-side*PI/2;o.rest='seat';restPose(o)
 let k=3.4;fling(o,side*cos(a)*k,-side*sin(a)*k,null,'punch');o.rest=null;o.flat=false
 Object.assign(b,{act:'down',t:0,wait:.9,rag:o.rag,out:false,fights:true});o.hit=null;hero.jolt=1.4;return true}

// ---------------------------------------------------------------- how they stand, reach in and sit. combat.js calls this while h.brawl.act is 'jack'
const to=new V3(),pole=new V3(),tilt=new T.Quaternion(),stand=Array.from({length:15},()=>new V3())
function arms_(o,right,y,back,wide,k){ // both hands to a place in the car's own space, by how much
 let B=o.body,A=B?B.upper*o.scale:.28,E=B?B.fore*o.scale:.25,low=gnd(o.x,o.z)
 for(let n of [0,1]){let j=n?12:9;to.set(right,y,back+(n?wide:-wide)).applyQuaternion(ride.q);to.x+=pos.x;to.z+=pos.z;to.y+=ride.h-low
  to.lerpVectors(o.q[j+2],to,k);fight.reach(o.q,j,to.clone(),pole.set(0,-1,0).clone(),A,E)}}
function sit(o){
 ;[o.x,o.z]=at(.34,.26);o.r=a+PI;o.rest='seat';restPose(o);o.rest=null;o.flat=false
 let {q}=o,B=o.body,A=B?B.upper*o.scale:.28,E=B?B.fore*o.scale:.25,shin=B?B.shin*o.scale:.42,u=-sin(a),w=-cos(a),low=gnd(o.x,o.z)
 for(let n of [0,1]){let j=n?12:9,f=n?8:5;q[f].copy(q[f-1]);q[f].x+=u*shin*.77;q[f].z+=w*shin*.77;q[f].y-=shin*.64 // feet on the pedals
  let [X,Z]=at(.34+(n?-.17:.17),-.02);to.set(X,.93,Z);fight.reach(q,j,to.clone(),pole.set(0,-1,0).clone(),A,E);o.feet2[n].setFromAxisAngle(UP,o.r)}
 tilt.setFromUnitVectors(UP,ride.up)
 for(let p of q){p.x-=pos.x;p.z-=pos.z;p.applyQuaternion(tilt);p.x+=pos.x;p.z+=pos.z;p.y+=ride.h-low}}
function carry(o,dt){
 if(o!==h){o.brawl.act='square';return}
 if(phase==='door'||phase==='drag'){
  pose(o);let k=phase==='door'?smooth(t/.35):1-smooth((t-DRAG)/.35)
  if(phase==='door'&&t<GRAB)arms_(o,side*(.62+.05*sin(t*17)),.98,.12,.16,k) // tugging at the player through the window
  else if(t<DRAG+.35){let [r,b]=own(person.x,person.z),f=smooth(t/DRAG);arms_(o,side*.62+(r-side*.62)*f*.7,.98-.4*f,.12+(b-.12)*f*.7,.12,k)}
  return}
 let k=phase==='board'?smooth((t-BOARD)/(SEATED-BOARD)):1
 if(k<1){[o.x,o.z]=door(1.32);o.r=a+side*PI/2;pose(o);o.q.forEach((p,i)=>stand[i].copy(p).setY(p.y+gnd(o.x,o.z)))}
 sit(o);if(k<1){let low=gnd(o.x,o.z);o.q.forEach((p,i)=>{p.y+=low;p.lerpVectors(stand[i],p,k);p.y-=low})}
 o.px=o.x;o.pz=o.z;o.yaw=o.r}

// ---------------------------------------------------------------- every frame, before the physics
function step(dt){
 for(let o of loose){if(o.brawl){o.homeX=o.x;o.homeZ=o.z}else vanish(o)}
 if(!dt)return
 if(phase==='haul'){t+=dt;if(!walk||t>=FREE||fight.state().out)over();else fall();return}
 if(h&&!h.brawl)return cancel() // released: the player was knocked out, or is far away
 if(phase==='idle'){
  if(walk||ours!==GOLF){still=0;return} // only the Golf is worth it to them
  if(!due&&Math.random()<1-(1-CHANCE)**(dt/EVERY))due=true
  still=measured<1.2?still+dt:0
  if(due&&still>.8&&(tried-=dt)<=0&&!intro&&!arriving&&Math.abs(ride.y-gnd(pos.x,pos.z))<1&&!CITY.guards?.safe(pos.x,pos.z)){tried=.3;appear()}
  return}
 if(phase==='coming')return coming(dt)
 t+=dt
 if(phase==='door')atDoor()
 else if(phase==='drag')dragged()
 else if(phase==='board'){
  if(!walk)return cancel()
  if(t>=AWAY){if(!setOff())return leaveCar(false);phase='drive';t=0;last=parked=null}}
 else drive(dt)}
const api={step,carry,camera,enter,haul,cancel,
 // the player takes another car while somebody races off in the Golf: it stops where it is
 giveUp(){if(busy())leaveCar(true);else if(phase!=='idle')cancel()},someone,advance:advanceCar,halt,solid,speed:0, // the middle three also for city/bailout.js
 now(){due=true;tried=0},get driving(){return phase==='drive'},state:()=>({phase,due,t,h,path,goal,loose:loose.size}),
 get hint(){return !busy()?'':reachable()?'E　Pull them out of your Golf':'Your Golf　'+Math.round(person.distanceTo(pos))+' m　 ·　Shift　Run'}}
return api})()
