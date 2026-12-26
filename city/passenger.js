// Riding along in a minibus taxi. Whoever stands beside one gets in with a tap on E, and one that comes past stops for a
// wave. The player sits in the middle of the first row, where no other passenger ever does (seats() in city/seated.js), and
// looks out while the taxi drives its route. E asks the driver to stop, wherever that is.
//
// The taxi stays one of the traffic: this file only tells city/traffic.js how far it may still go (gap), and how far
// towards the kerb it stands (o.kerb). o.calm asks for an ordinary drive meanwhile. The feet stay tied to it by onfoot.carrier, as on the roof of a car.
// At the rank above the station (o.rank) city/rank-life.js drives the taxi, and says whether it takes anybody in just now.
CITY.passenger=(()=>{
const {hero}=onfoot,EYE=1.68,SITS=.44 // eye height on foot, and how much lower it is in a seat (onFoot in index.html)
const SEAT=[0,-.02],HEAD=.7 // x and z of the seat, and the eyes above the hips
const NEAR=50,WAITS=12 // metres from which a taxi sees a wave, and seconds it stands there
const say=(o,kind)=>CITY.tempers?.shout(o,kind)
let on=null,phase='',t=0,from=null,hailed=null,since=0,want=null,doors=null
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const own=(o,x,y,z)=>{let e=o.matrix,a=x-e[12],b=y-e[13],c=z-e[14];return [e[0]*a+e[1]*b+e[2]*c,e[4]*a+e[5]*b+e[6]*c,e[8]*a+e[9]*b+e[10]*c]}
const world=(o,x,y,z)=>{let e=o.matrix;return [e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]]}
const beside=(o,left,ahead)=>{let u=sin(o.r),w=cos(o.r);return [o.x+ahead*u+left*w,o.z+ahead*w-left*u]}
const doorway=()=>-(FLEET.taxi.posts[0][0]+FLEET.taxi.posts[1][0])/2 // the sliding door on the left, from the middle forward

// ---------------------------------------------------------------- waving one down
// a taxi that comes towards the player, close enough to its lane and with room to stop
function coming(){
 if(on||hailed)return null
 let best=null,near=NEAR
 for(let o of vehicles){
  if(o.kind!=='taxi'||Math.abs(o.x-person.x)>NEAR||Math.abs(o.z-person.z)>NEAR||!o.on||!o.matrix||o.gone||o.stop||o.up>.3||!(o.run[3]>0)||o.speed<1.5||Math.abs(o.matrix[13]-hero.y)>1.5)continue
  let u=sin(o.r),w=cos(o.r),dx=person.x-o.x,dz=person.z-o.z,far=dx*u+dz*w;if(Math.abs(dx*w-dz*u)>6.5||far<o.speed**2/6+4||far>near)continue
  near=far;best=o}
 return best}
function hail(o){
 let u=sin(o.r),w=cos(o.r);hailed=o;o.calm=true;since=0;want={o,left:(person.x-o.x)*u+(person.z-o.z)*w-doorway()};say(o,'fare')}

// ---------------------------------------------------------------- in and out
function ride(o){
 if(on||!walk)return false
 if(o.rank){if(!CITY.rank.takes(o)){say(o,'front');return false}}
 else if(!o.on){let was=o;o=CITY.traffic.adopt(o);if(!o){say(was,'full');return false}CITY.garage.away(was);CITY.seated?.move(was,o)} // it waited at the kerb and sets off now
 on=o;o.calm=true;phase='in';t=0;hailed=null;want={o,left:0};doors=o.door>0?null:o.open=[{side:1,k:0}] // the door of one that is loading is open already
 from=own(o,person.x,hero.y,person.z);Object.assign(hero,{mode:'sit',grounded:true,slide:0,tuck:null,dodge:null,run:0});vx=vy=vz=0
 onfoot.board(o);if(hypot(sin(yaw-o.r-PI),0)>.7||cos(yaw-o.r-PI)<0)from.turn=[yaw,Math.atan2(sin(o.r+PI-yaw),cos(o.r+PI-yaw))]
 say(o,'welcome');return true}
// E while riding
function ask(){
 if(phase!=='ride')return
 phase='ask';want=null;say(on,'off')}
// The next place to stand: not in a junction, and with enough road left to pull up gently
function choose(){
 let o=on,need=o.speed**2/5+2.5;if(o.rank){if(o.s<o.bay?.way.wait-20||o.speed<.6||!o.bay)want={o,left:o.speed>.6?need:0};return} // not on the last bit, before the bridge
 if(o.on.from||o.speed>.6&&o.on.total-o.s<need+7)return
 want={o,left:o.speed>.6?need:0}}
function off(){
 let o=on,at=null,y=o.matrix[13]+.3,high=f=>as(y,f)
 for(let [l,f] of [[1.7,doorway()],[1.7,doorway()-1],[1.7,doorway()+1.4],[-1.7,0],[-1.7,-1],[0,-3.4],[0,3.5]]){let p=beside(o,l,f);if(onfoot.inBounds(...p)&&high(()=>!circleHit(...p,.34)&&!trafficHit(...p,o.r,[.3,.9]))){at=p;break}}
 if(!at){t=0;return} // nowhere to put a foot down: a moment later, perhaps
 done();person.x=at[0];person.z=at[1];hero.y=high(()=>footing(...at));yaw=o.r+(Math.abs(own(o,at[0],0,at[1])[0])>.5?-PI/2*Math.sign(own(o,at[0],0,at[1])[0]):0);pitch=0
 hero.grounded=true;hero.top=hero.took=hero.y;vx=vy=vz=0;onfoot.settle();leaving={o,t:0}}
let leaving=null // the door of the one the player has just got out of closes
function done(){if(hero.mode==='sit')hero.mode='foot';let o=on;on=null;phase='';want=null;onfoot.alight();if(o&&!o.gone){o.wait=0;o.calm=false}}

// ---------------------------------------------------------------- every step on foot, in place of walking
function sit(){
 let o=on,{list}=CITY.seated.seats('taxi'),hip=list.get(12).hip,k=phase==='in'?smooth(t/.9):1,to=[SEAT[0],hip+HEAD-EYE+SITS,SEAT[1]]
 let p=to.map((v,i)=>from[i]+(v-from[i])*k);if(k<1)p[1]+=.12*sin(PI*k)
 let [x,y,z]=world(o,...p);person.x=x;person.z=z;hero.y=hero.top=hero.took=y;hero.grounded=true;vx=vy=vz=0}
// every frame, after the traffic
function step(dt){
 if(leaving){let q=leaving,d=q.o.open?.[0];q.t+=dt;if(d&&q.t>.4)d.k=Math.max(0,d.k-dt/.5);if(!d||!d.k||q.o.gone){if(q.o.open===doors)q.o.open=null;leaving=null}}
 if(hailed){since+=dt;if(hailed.gone||hailed.stop||since>WAITS+8||hypot(hailed.x-person.x,hailed.z-person.z)>NEAR+6||!walk||hailed.speed<.2&&since>WAITS){hailed.calm=false;hailed=want=null}}
 if(!on)return
 let o=on
 if(!walk||o.gone||mall?.on||hypot(o.x-person.x,o.z-person.z)>9){ // put somewhere else by the map, or back in the Golf
  if(o.open===doors)o.open=null;let sat=hero.mode==='sit';done();if(sat&&walk&&o.gone){hero.y=as(hero.y,()=>footing(person.x,person.z));onfoot.settle()}return}
 t+=dt
 if(phase==='in'){
  if(doors)doors[0].k=t<1?Math.min(1,doors[0].k+dt/.35):Math.max(0,doors[0].k-dt/.5)
  if(from.turn&&t<.9)yaw+=from.turn[1]*(smooth(t/.9)-smooth((t-dt)/.9))
  if(t>1.7){phase='ride';if(doors)o.open=null;want=null}}
 else if(phase==='ride'){if(o.edge&&o.speed<.2){phase='out';t=0;want={o,left:0};doors=o.open=[{side:1,k:0}]}} // it goes no further than the edge of the map
 else if(phase==='ask'){if(!want)choose();else if(o.speed<.15&&(want.left<1.5||o.wait>2)){phase='out';t=0;want.left=0;doors=o.open=[{side:1,k:0}]}}
 else{if(doors)doors[0].k=Math.min(1,doors[0].k+dt/.4);if(t>.75)off()}}
// The taxi is another record from now on: it has left the traffic for the rank, or come back from there
function move(was,o){if(on!==was)return;on=o;if(want)want.o=o;o.calm=true;o.open=was.open;onfoot.board(o)}
// It goes no further, so the player has to get off
function end(o){if(on!==o||phase==='out')return;say(o,'terminus');phase='out';t=0;want={o,left:0};if(o.door>0)doors=null;else doors=o.open=[{side:1,k:0}]}
// For city/traffic.js: metres that this taxi may still go
function gap(o,dt){
 let mine=want?.o===o;if(mine)want.left-=o.speed*dt;if(o.rank&&o.phase!=='out')return mine?Math.max(0,want.left):1e3 // no kerb to pull over to among the lanes
 // over to the kerb to stop there, and back into the lane on the way on
 let side=mine&&want.left<14?.5:0,was=o.kerb||0;if(was||side)o.kerb=was+(side-was)*(1-Math.exp(-o.speed*dt/5));if(!side&&Math.abs(o.kerb)<.01)o.kerb=0
 return mine?Math.max(0,want.left):1e3}
const holds=o=>on===o // the driver doesn't wait for somebody who is in the taxi
return {get entering(){return phase==='in'},ride,move,end,hail,coming,ask,sit,step,gap,holds,get on(){return on},get phase(){return phase},
 get hint(){return !on?'':phase==='ride'?'E　Ask the driver to stop　 ·　Look around with the mouse':phase==='ask'?'The driver stops at the next safe place':''}}})()
