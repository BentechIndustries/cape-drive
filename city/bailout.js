'use strict'
// Jumping out of the Golf while it moves. Slowly, the player just steps out. From FAST on they dive out of the door and
// tumble along with the speed the car had: further, rougher and with more harm the faster it went. Nobody is at the
// wheel then, so the car rolls on, slows down in gear and stops where it stops, or at the first thing it hits.
// fall() is for somebody on foot who loses their balance, on top of a car or on a wall.
CITY.bail=(()=>{
const FAST=5           // m/s, about 18 km/h: from here on it is a jump
const SAFE=8.3,DEADLY=42 // no harm up to here, and knocked out from here on: 30 and 150 km/h, which takes nitro or the supercar
const DRAG=8.5         // how quickly the road slows a tumbling body, in m/s each second
const IN_GEAR=1.6      // the same for the empty car, on top of its usual drag
const {hero}=onfoot,V3=T.Vector3,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const seat=new V3()
let rolling=null,since=9

// ---------------------------------------------------------------- out of the door
// called in enter(). True if the player jumped, or is still tumbling and can't get in
function out(back){
 if(walk)return !back&&!!hero.tuck?.wild
 let speed=hypot(carVX,carVZ);if(speed<FAST||measured<FAST)return false
 let X,Z,side=0
 as(ride.y,()=>{for(let s of [.86,-.86,.51,-.51].map(d=>d+Math.sign(d)*ours.half[0])){ // the driver's door first, on the right
  X=pos.x+s*cos(a);Z=pos.z-s*sin(a)
  if(onfoot.inBounds(X,Z)&&freeWalk(X,Z)&&clearPath(pos.x,pos.z,X,Z,.16)===1){side=Math.sign(s);break}}})
 if(!side)return true // no room on either side, so they stay in
 let u=carVX+side*cos(a)*2.2,w=carVZ-side*sin(a)*2.2
 stopHorn();jumpLatch=!!keys[' '];stride=gait=0
 since=0
 onfoot.clearCheckpoint();person.set(X,0,Z);hero.y=ride.y;walk=true;yaw=followYaw=travel=a;pitch=-.12;zoom=1;orbit=intro=boost=0;lastTrack=null
 as(ride.y,()=>onfoot.arrive())
 let go=hypot(u,w),rough=clamp((go-6)/24,0,1),R=Math.max(.75,go/DRAG),ux=u/go,uz=w/go
 // R: how long they roll, T: until they are up again
 hero.tuck={wild:true,dive:true,t:0,R,T:R+.3+1.1*rough,ux,uz,v0:go,go,rough,side,turns:Math.max(1,Math.round(R*1.15)),way:-ux*sin(a)-uz*cos(a)<0?-1:1,spin:0,hits:0,
  harm:clamp((go-SAFE)/(DEADLY-SAFE),0,1.2),duck:.3,rush:1,k:1}
 hero.grounded=false;hero.took=hero.top=hero.y;hero.air=0;vx=u;vz=w;vy=1.5
 impactSound('jump',6,person);coast();measured=0;return true}

// ---------------------------------------------------------------- over and over. onFoot() calls this instead of its own roll
function tumble(q,dt){
 if(q.topple)return overBalance(q,dt)
 hero.cool=.2 // nothing to take hold of meanwhile
 if(q.X!==undefined)struck(q)
 if(q.dive){if(hero.grounded){q.dive=false;thump(q,.5)}}
 else q.t+=dt*q.rush
 let p=clamp(q.t/q.R,0,1),angle=q.turns*(1-(1-p)**1.6),rest=clamp((q.t-q.R)/(q.T-q.R),0,1)
 if(CITY.combat.state().out){q.k*=Math.exp(-dt*2);q.out=true;q.harm=0}else if(q.out){hero.tuck=null;vx=vz=0;return} // they wake up on their feet
 q.go=q.v0*(1-p)*q.k;vx=q.ux*q.go;vz=q.uz*q.go
 while(q.hits<q.turns&&angle>=q.hits+.45){q.hits++;thump(q,1)
  if(q.harm)CITY.combat.hurt(q.harm/q.turns)
  if(q.go>7&&hero.grounded){vy=Math.min(2.2,q.go*.055);hero.grounded=false;hero.air=0;hero.took=hero.top=hero.y}}
 q.spin=2*PI*angle*q.way
 // on their side for a moment before they get up
 let up=smooth((rest-.35)/.65)
 q.duck=q.dive?.35:rest?1.05*(1-up):.95+.22*q.rough*Math.abs(sin(q.spin/2))
 q.lean=q.side*q.rough*(rest?.5*(1-up):q.dive?.25:.5*sin(angle*PI*1.3+.6))
 if(rest)pitch*=Math.exp(-dt*4)
 q.X=person.x;q.Z=person.z;q.want=q.go*dt
 if(q.t>=q.T)hero.tuck=null}
// ---------------------------------------------------------------- lost their balance
// On a car, a wall or a lamp: the arms go round, the feet go, and over they go, by (ux,uz) with a push along (vx_,vz_).
// Coming off a car they have its speed as well, and roll along the road until that is gone. The view lies over on one
// side and rocks there, but never goes right round.
const TOTTER=.3,ROAD=9.5,LONGEST=1.7 // seconds on the edge, how quickly the road slows them, and the longest they roll
function fall(ux,uz,vx_=ux*1.5,vz_=uz*1.5){
 let l=hypot(ux,uz)||1;ux/=l;uz/=l
 hero.tuck={wild:true,topple:true,phase:'totter',t:0,T:9,ux,uz,vx:vx_,vz:vz_,go:0,spin:0,duck:0,lean:0,tip:0,rough:0,side:ux*cos(yaw)-uz*sin(yaw)<0?-1:1,k:1,rush:1,hits:0,shoves:0,vy:0}
 vx=vz=0;impactSound('run',4,person)}
// Knocked off their feet by something heavy: the same, but at once and into the air
function thrown(ux,uz,vx_,vy_,vz_){
 fall(ux,uz,vx_,vz_);let q=hero.tuck;q.phase='air';q.vy=vy_;vx=vx_;vy=vy_;vz=vz_;hero.grounded=false;hero.took=hero.top=hero.y;hero.air=0}
function overBalance(q,dt){
 hero.cool=.2;q.t+=dt
 let across=q.ux*cos(yaw)-q.uz*sin(yaw),on=-q.ux*sin(yaw)-q.uz*cos(yaw) // to the right, and forward
 if(CITY.combat.state().out)q.out=true;else if(q.out){hero.tuck=null;vx=vz=0;return}
 if(q.phase==='totter'){
  let k=smooth(q.t/TOTTER);q.lean=-across*.38*k;q.tip=-on*.3*k;q.flail=1;q.loose=true;vx=vz=0
  if(q.t<TOTTER&&hero.grounded)return
  if(hero.grounded){person.x+=q.ux*.22;person.z+=q.uz*.22;vy=1.1}
  vx=q.vx;vz=q.vz;hero.grounded=false;hero.took=hero.top=hero.y;hero.air=0;q.phase='air';q.t=0;q.vy=vy;impactSound('jump',4,person);return}
 if(q.phase==='air'){
  if(!hero.grounded){
   let k=smooth(q.t/.5);q.vy=vy;q.lean=-(across+.25*q.side)*(.38+.75*k);q.tip=-on*(.3+.45*k);q.duck=.5*k;return}
  if(onfoot.carrier&&!onfoot.carrier.train&&q.shoves++<3){vx=q.vx;vz=q.vz;vy=1.6;hero.grounded=false;q.t=.3;impactSound('land',5,person);return} // still on the car: they slide on, over its side
  let go=hypot(vx,vz),rough=clamp((go-3)/17,0,1),R=Math.min(LONGEST,Math.max(.25,go/ROAD))
  if(go>.3){q.ux=vx/go;q.uz=vz/go}
  Object.assign(q,{phase:'down',loose:false,flail:0,t:0,go,v0:go,rough,R,T:R+.55+.45*rough,turns:Math.round(R*2.2),harm:clamp((go-2.5)/36,0,1)**1.15,X:undefined})
  if(q.harm>.01)CITY.combat.hurt(q.harm*.5)
  hero.top=hero.y;impactSound('land',clamp(4+go*.5-q.vy*.5,5,14),person);hero.jolt-=1.5+3*rough;hero.dip=Math.max(hero.dip,.1);return}
 if(q.X!==undefined)struck(q)
 let p=clamp(q.t/q.R,0,1),roll=q.turns*(1-(1-p)**1.6),rest=clamp((q.t-q.R)/(q.T-q.R),0,1),up=smooth((rest-.3)/.7)
 if(q.out)q.k*=Math.exp(-dt*2)
 q.go=q.v0*(1-p)*q.k;vx=q.ux*q.go;vz=q.uz*q.go
 while(q.hits<q.turns&&roll>=q.hits+.5){q.hits++;impactSound('land',clamp(q.go*.55,3,11),person);hero.jolt-=1+2*q.rough
  if(q.harm>.01&&!q.out)CITY.combat.hurt(q.harm*.5/q.turns)
  if(q.go>8&&hero.grounded){vy=1;hero.grounded=false;hero.air=0;hero.took=hero.top=hero.y}}
 let rock=sin(roll*2*PI)*(1-p)*(.18+.3*q.rough)
 q.lean=-q.side*(1.12+rock)*(1-up);q.tip=(-.12+.6*rock)*(1-up);q.duck=(1.12+.12*Math.abs(rock))*(1-up)
 pitch*=Math.exp(-dt*3*(1-up)) // the eyes come up to the road ahead
 q.X=person.x;q.Z=person.z;q.want=q.go*dt
 if(q.t>=q.T&&!q.out)hero.tuck=null}
function thump(q,k){let power=clamp(q.go*.55*k,3,14);impactSound('land',power,person);hero.jolt-=k*(1.5+4*q.rough);hero.roll+=q.side*q.rough*.12*(q.hits%2?1:-1)}
// Did something stand in the way during the last step? Along a wall they roll on, straight into it they stop short.
function struck(q){
 let dx=person.x-q.X,dz=person.z-q.Z,moved=hypot(dx,dz);if(q.want<.004||moved>q.want*.92)return
 let left=moved/q.want
 if(left>.5){q.ux=dx/moved;q.uz=dz/moved;q.k*=left;return}
 let hard=q.go;q.k*=.15;q.ux*=-1;q.uz*=-1;q.rush=2.5
 if(hard>3){impactSound('car',hard,person);hero.jolt-=4}
 if(onfoot.inBounds(person.x-q.ux*.6,person.z-q.uz*.6))onfoot.fallHurt(hard*.8)} // the edge of the map hurts nobody

// for the first moment the eye is still on its way out of the car
function camera(){
 if(!walk||since>=.2)return
 if(ours.seat)seat.copy(ours.seat);else seat.set(.34,1.2,.2)
 seat.applyQuaternion(ride.q);seat.x+=pos.x;seat.y+=ride.h;seat.z+=pos.z
 cam.position.lerpVectors(seat,cam.position,smooth(since/.2))}

// ---------------------------------------------------------------- the empty car
// false if it stands still anyway
function coast(){if(Math.abs(v)<.5)return false;rolling={t:0,at:[pos.x,pos.z]};return true}
function step(dt){
 since+=dt;if(!walk&&hero.tuck?.wild)hero.tuck=null // put back in the car half way through
 if(!rolling||!dt)return
 let r=rolling,done=()=>{rolling=null;api.speed=0}
 if(!walk||mall?.on)return done() // somebody is at the wheel again
 if(hypot(pos.x-r.at[0],pos.z-r.at[1])>30){v=0;return done()} // put somewhere else by the map
 r.t+=dt
 for(let o of vehicles)if(o.matrix&&Math.abs(o.x-pos.x)<50&&Math.abs(o.z-pos.z)<50&&!nearbyCars.includes(o))nearbyCars.push(o)
 let was=v;v-=Math.sign(v)*Math.min(Math.abs(v),(IN_GEAR+Math.max(0,r.t-12))*dt) // even a long hill comes to an end
 CITY.carjack.advance({},dt);api.speed=CITY.carjack.speed;r.at=[pos.x,pos.z]
 if(Math.abs(was)>3&&v*was<=0)impactSound('car',Math.abs(was),pos)
 let still=Math.abs(v)<.15;if(still)CITY.carjack.halt();else CITY.carjack.solid()
 if(still)done()}
const api={out,fall,thrown,tumble,camera,coast,step,speed:0,stop(){if(rolling){rolling=null;api.speed=0;CITY.carjack.halt()}},get rolling(){return !!rolling}}
return api})()
