'use strict'
// Jumping out of the Golf while it moves. Slowly, the player just steps out. From FAST on they dive out of the door and
// tumble along with the speed the car had: further, rougher and with more harm the faster it went. Nobody is at the
// wheel then, so the car rolls on, slows down in gear and stops where it stops, or at the first thing it hits.
CITY.bail=(()=>{
const FAST=5           // m/s, about 18 km/h: from here on it is a jump
const SAFE=8.3,DEADLY=42 // no harm up to here, and knocked out from here on: 30 and 150 km/h, which takes nitro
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
 as(ride.y,()=>{for(let s of [1.75,-1.75,1.4,-1.4]){ // the driver's door first, on the right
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
 seat.set(.34,1.2,.2).applyQuaternion(ride.q);seat.x+=pos.x;seat.y+=ride.h;seat.z+=pos.z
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
const api={out,tumble,camera,coast,step,speed:0,get rolling(){return !!rolling}}
return api})()
