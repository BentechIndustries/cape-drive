'use strict'
// ---------------------------------------------------------------- flow
// What makes running, vaulting, jumping and landing one movement. onFoot() in index.html decides what the player does.
// This file decides how it goes: the way through a vault or a pull-up, how speed builds up and is lost again, and how
// the view gives. One rule holds for all of it: neither the body nor the eye ever jumps from one speed to another.
{
const {hero}=onfoot,EYE=1.68 // the eye above the feet, as in index.html
const OVER=.66 // on the way over a wall the body lies low, and the eye passes this far above it
const TOP=7.2,START=5.3 // metres a second: a full sprint, and what the first few steps reach
const BUILD=3.2 // seconds of sprinting from one to the other
const WIDE=65,WIDER=5 // degrees of view on foot, and how many more at a sprint
let dipped=0 // hero.dip as this file left it

// ---- the way through a move
// a smooth curve through points [time, place, speed]: the place and the speed at time t
function along(way,t){
 let i=0;while(i<way.length-2&&t>way[i+1][0])i++
 let [t0,p,v]=way[i],[t1,q,w]=way[i+1],T=t1-t0,u=clamp((t-t0)/T,0,1),k=1-u
 return [k*k*(1+2*u)*p+u*u*(3-2*u)*q+u*k*T*(k*v-u*w),6*u*k*(q-p)/T+k*(1-3*u)*v+u*(3*u-2)*w]}
// Is there room further on behind a wall, so that a vault pressed at the last moment needs no braking?
function beyond(m,ux,uz,more){
 let [x,y,z]=m.to
 for(;more>.08;more-=.12)if([.5,1].every(k=>{let X=x+ux*more*k,Z=z+uz*more*k;return onfoot.inBounds(X,Z)&&onfoot.solids.free(X,Z,y,.24)&&onfoot.floor(X,Z,y+.45)<y+.1}))return more
 return 0}
// How high a wall can be, above the feet, and still be taken in one go: a sprint clears a higher one than a jog
const clears=v=>1.35+clamp((v-4.8)*.15,0,.26)
// Plans a vault or a pull-up when it begins. It starts with the speed the body has and ends with the one it leaves with (m.out).
//   way: metres towards the far end. high: metres up. view: how far the eye goes up, which is less, because the knees come up
//   side: the speed past the edge, which fades out. hand: 0 left or 1 right, for a vault with only this hand on the wall
function plan(m){
 let D=hypot(m.to[0]-m.from[0],m.to[2]-m.from[2]),ux=D>.01?(m.to[0]-m.from[0])/D:m.dx,uz=D>.01?(m.to[2]-m.from[2])/D:m.dz
 let come=Math.max(0,vx*ux+vz*uz),out=m.then||m.brink?0:m.out,rise=m.to[1]-m.from[1],h=hero,T
 let eye=h.eye-h.dip-h.duck,lift=clamp(vy,-2.5,5),nod=lift-h.dipping-h.ducking;dipped=h.eye=h.rising=h.dip=h.dipping=0
 if(m.kind==='vault'){
  let mean=(come+out)/2||1,least=.12+.1*Math.max(0,rise),more=beyond(m,ux,uz,clamp(mean*least-D,0,.6));D+=more;m.to[0]+=ux*more;m.to[2]+=uz*more
  T=Math.max(D/mean,least);let at=T*clamp((m.far-.1)/D,.4,.85),wall=T*clamp((m.far+.1)/D,.45,.88),low=Math.max(.03,rise+OVER-EYE)
  if(m.over&&rise<1.3&&come>4.6)m.hand=gait%2<1?0:1
  m.way=[[0,0,come],[T,D,out]];m.high=[[0,0,lift],[at,rise,0],[T,rise,0]]
  m.view=m.over?[[0,eye,nod],[wall,low,0],[T,low-.02,-.3]]:[[0,eye,nod],[T,rise-clamp(.2+.32*rise,.2,.5),.8]]
  let k=clamp((pitch+1)/.8,0,1);m.nod=[[0,h.tilt,0],[.42*T,-.19*k,0],[T,-.04*k,.5*k]];m.past=T*(m.far+.2)/D // looks at the hands, and lets go when the wall is behind
 }else{
  let quick=come>3.4,near=clamp(m.far-.36,0,D),sprung=m.low?Math.min(4.2,2.4*rise):lift // m.low: from the ground, with a jump
  T=m.T||(quick?.3:.42)+Math.max(0,rise)*(quick?.18:.23)
  let there=near>.02?clamp(2*near/Math.max(come,1.6),.08,.4):0;T+=Math.max(0,there-.2);let over=Math.max(there+.01,.42*T)
  m.way=[...near>.02?[[0,0,come],[there,near,0]]:[[0,near,0]],[over,near,0],[T,D,out]]
  m.high=[[0,0,sprung],[.84*T,rise,0],[T,rise,0]]
  m.view=m.over&&out?[[0,eye,nod],[.84*T,Math.max(.1,rise+OVER+.06-EYE),0],[T,Math.max(.08,rise+OVER+.04-EYE),-.3]]:[[0,eye,nod],[.8*T,rise-.34,.2],[T,rise-.22,out?.8:.4]]}
 m.T=T;m.long=D;m.rose=rise;m.side=vz*ux-vx*uz}
// m.t seconds into it, and on at the same speed for the rest of the last step. from and to may have moved with a car since it began
function carry(m){
 let {from,to,T,long}=m,t=Math.min(m.t,T),[far,go]=along(m.way,t),k=(far+go*(m.t-t))/(long||1),X=to[0]-from[0],Z=to[2]-from[2],off=m.side*t*(1-t/T)**2/(long||1)
 let tilt=(to[1]-from[1]-m.rose)*t/T,[high,up]=along(m.high,t),[view,nod]=along(m.view,t)
 if(m.nod)hero.tilt=along(m.nod,t)[0];if(t>m.past)for(let o of onfoot.arms)o.pin=null
 person.x=from[0]+X*k-Z*off;person.z=from[2]+Z*k+X*off;hero.y=from[1]+high+tilt;hero.duck=high-view;hero.ducking=up-nod}
// Once in every step with the legs up in a jump, or on their way down again: how much further the feet come up under the body in it.
// onFoot() raises the feet by that much and the knees take it up, so that the eye flies on as if nothing had happened
const LEGS=.65
function lift(dt,on){let was=hero.legs;ease('legs','lifting',on?LEGS:0,22,dt);if(!on&&hero.legs<.004)hero.legs=hero.lifting=0;return hero.legs-was}
// On the far side of a wall the legs reach for the ground at once, so that the body steps down from it instead of falling
function reach(m){if(m.over){let v=Math.min(2,7*Math.max(0,hero.duck));vy=-v;hero.ducking-=v}}

// ---- speed
// what a sprint aims for. hero.rush goes from 0 to 1 while it lasts, vaults and jumps included, and is lost by stopping
const sprint=()=>START+(TOP-START)*(1-(1-hero.rush)**2)
const build=(dt,on)=>{hero.rush=clamp(hero.rush+(on?dt/BUILD:-dt*1.3),0,1)}
// How hard the feet grip, for a speed wanted towards (wx,wz): a start takes a few steps and a stop from a run one or two.
// A turn grips at once
function grip(wx,wz,d){
 let v=hypot(vx,vz),w=hypot(wx,wz)
 return !w?v>3?9:13:v<d*w-.25&&vx*wx+vz*wz>=.6*v*w?v<2?9:6.5:13}
// Coming down from more than about 2.6 m without a roll or a slide costs speed, up to three fifths of it
function stagger(fell){let k=clamp(1-(fell-2.6)*.16,.4,1);if(k<1){vx*=k;vz*=k;hero.rush*=k**3}}

// ---- the view
// A spring that never swings past its rest. h[at] is the place and h[by] the speed, w how stiff it is
const ease=(at,by,to,w,dt)=>{let h=hero;h[by]+=(w*w*(to-h[at])-2*w*h[by])*dt;h[at]+=h[by]*dt}
let give=12.5 // how stiff the knees are: softer the harder the landing
const land=hard=>{give=clamp(15-.42*hard,8.5,13);hero.dipping+=hard} // the eye goes on down as fast as it came, and the knees stop it
const sink=far=>{dipped=hero.dip-=far} // how far the body still was above the ground in the step in which it lands: the knees take over from there
const push=up=>{give=28;hero.dipping+=up} // off the ground: the legs stretch before the head goes up
let was=[0,0],jolted=0,fov=WIDE,soft=0
// Once in every step of onFoot(). duck: how far down the body wants the eye, w how fast
function settle(dt,duck,w){
 let h=hero,planned=h.mode==='move'&&(h.move.way||h.move.path) // path: a move of its own, which sets duck itself
 // something else has moved the eye: a throw leads it all the way, a dodge or a slide sets it at a stroke, which becomes a push as far down
 if(h.dip-dipped>.08){h.dipping+=(h.dip-dipped)*2.7*give;h.dip=dipped}else if(h.dip!==dipped)h.dipping=0
 ease('dip','dipping',0,give,dt);dipped=h.dip;ease('eye','rising',0,20,dt)
 if(planned)soft=.45;else{soft=Math.max(0,soft-dt);ease('duck','ducking',duck,soft&&duck<.1?10:duck<h.duck?w*.6:w,dt)} // down fast, up again without haste
 // into a turn, by the pull to the side
 let go=[vx,vz],pull=dt&&h.mode==='foot'&&h.grounded?((go[0]-was[0])*cos(yaw)-(go[1]-was[1])*sin(yaw))/dt:0;was=go
 h.bank+=(clamp(-pull*.0022,-.035,.035)-h.bank)*(1-Math.exp(-dt*6))
 jolted+=(h.jolt-jolted)*(1-Math.exp(-dt*45))}
// Once a frame: the faster, the wider. The degrees of view. The arms, the legs, the wind and the breath go with it
function look(dt){
 CITY.limbs.tick(dt);CITY.airs(dt)
 let free=(hero.mode==='foot'||hero.mode==='move')&&!CITY.glide?.flying,k=free?clamp((hypot(vx,vz,hero.grounded?0:vy*.6)-4.2)/(TOP-4.2),0,1):0
 return fov+=(WIDE+WIDER*k*k*(3-2*k)-fov)*(1-Math.exp(-dt*2.4))}

// ---- time
// Seconds since the last frame. by is what the clock says, now when the browser shows this frame, in milliseconds. That is the
// steadier of the two: the clock also has in it how long the work for a frame had to wait, which makes even movement stutter
let shown=NaN
function tick(by,now=NaN){let gone=(now-shown)/1000;shown=now;return Math.abs(gone-by)<.02?gone:by}
CITY.flow={plan,carry,lift,reach,clears,along,sprint,build,grip,stagger,land,sink,push,settle,look,tick,get jolt(){return jolted}}
}
