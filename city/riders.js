// People in cars. Everyone at the wheel can be pulled out of a car that stands or crawls. Some then fight and others run. That
// works only at the driver's door, which is on the right. From the left of a minibus the player gets hold of a passenger,
// and whichever way it starts, everybody in it comes out: the driver and some of the men to fight, the others not (joins).
// city/combat.js does the fighting; this file gets people out of the car and, when it is over, back in.
//
// Seated people are part of the car's own mesh (fleetCar in index.html) and cost no draw call. run[3] of a car says who
// is in it: 16 times its size is the number of passengers plus a fraction, which picks clothes and skin. It is negative
// when the driver is out, and 0 for an empty car. tone() and shirt() are the same sums as in fleetPaint, so whoever
// gets out looks like whoever sat there.
CITY.riders=(()=>{
const {hero}=onfoot,fight=CITY.combat,V3=T.Vector3
const REACH=1.15,FAST=2.2 // how far from the bodywork the player can stand, and how fast the car may roll
const HAUL=.42,GAP=.45 // seconds to drag someone out, and between one passenger getting out and the next
const SHY=9 // seconds a driver waits for somebody who stands next to the car
const TAXI_DRIVER=12 // the seat number of a minibus driver
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},part=v=>v-Math.floor(v),angle=(a,b)=>Math.atan2(sin(b-a),cos(b-a))
const riders=new Set(),stops=new Set()
// On a raised deck, such as the rank above the station, people get out as high as the car stands, and mind the edge
const level=o=>o.matrix?.[13]-gnd(o.x,o.z)>1.5?o.matrix[13]:undefined,floorOf=h=>h.up??gnd(h.x,h.z),blocked=(o,p)=>as(o.matrix[13]+.3,()=>fight.blocked(...p))
const upThere=(h,dt)=>CITY.climbers.move(h,dt,()=>null,()=>2)
let haul=null,shown=false,best=null

// ---------------------------------------------------------------- the car, seen from its middle: to its left, and forward
const at=(o,left,on)=>{let u=sin(o.r),w=cos(o.r);return [o.x+on*u+left*w,o.z+on*w-left*u]}
const own=(o,x,z)=>{let u=sin(o.r),w=cos(o.r),dx=x-o.x,dz=z-o.z;return [dx*w-dz*u,dx*u+dz*w]}
const seatOf=d=>-(d.cowl+(d.stripe||d.cab&&!d.posts.length?1:1.18)) // how far forward the front seats are
// where the door on one side is: the front one, or the sliding door on the left of a minibus
const slides=(o,side)=>o.kind==='taxi'&&side>0
const doorAt=(o,side)=>{let d=FLEET[o.kind];return slides(o,side)?-(d.posts[0][0]+d.posts[1][0])/2:seatOf(d)}
// Alone in a car it depends, by the rule that city/combat.js has for people in the street
const wouldFight=h=>fight.willFight?.(h)??Math.random()<.5
const load=o=>{let w=Math.abs(o.run?.[3]||0)*16;return {n:o.kind==='taxi'?Math.floor(w+.001):0,id:part(w)}}
const gone=o=>o.gone||o.active===false||(o.parked?!standing.includes(o):!traffic9.checked)

// ---------------------------------------------------------------- who can be pulled out
// Minibuses are left to city/garage.js, unless it asks for the driver of one (only)
function candidate(only){
 if(!walk||haul||hero.held||!fight.free()||!hero.grounded)return null
 let lx=-sin(yaw),lz=-cos(yaw),{x,z}=person,found=null,near=9
 for(let list of [nearbyCars,CITY.taxis.waiting])for(let o of list){
  if(o.kind==='bus'||o.kind==='sixty60'||o.kind==='taxi'&&!only||Math.abs(o.x-x)>5||Math.abs(o.z-z)>5||!(o.run?.[3]>0)||(o.speed||0)>FAST||o.stop||o.up>.3||gone(o)||CITY.patrol?.of(o))continue
  if(!o.matrix||Math.abs(hero.y-o.matrix[13])>1.2)continue
  if(only&&o!==only)continue
  let [left,on]=own(o,x,z),side=left<0?-1:1,W=FLEET[o.kind].half[0],off=Math.abs(left)-W,door=doorAt(o,side)
  if(side>0)continue // the driver sits on the right, and comes out only there
  if(off<0||off>REACH||Math.abs(on-door)>(only?2:1.35))continue
  let [X,Z]=at(o,side*W*.5,door),dx=X-x,dz=Z-z,d=hypot(dx,dz)||1;if(!only&&(dx*lx+dz*lz)/d<.35||d>near)continue
  near=d;found={o,side,d}}
 // the Golf comes first when it is the nearer of the two
 return found&&!only&&canEnter()&&person.distanceTo(pos)<near+.6?null:found}

// ---------------------------------------------------------------- the people
const tone=(id,seat)=>{ // 0 dark to 1 fair, in steps that the bodies can match. The minibus drivers of Cape Town are mostly Xhosa and Cape Malay men
 if(seat===TAXI_DRIVER)return id<.55?0:1
 let t=part(id*5+seat*.618);if(seat)return t<.66?0:t<.995?1:2 // their passengers are mostly Black and Coloured commuters
 return t<.25?0:t<.55?1:2} // who drives a car of their own follows what people earn, see city/who.js. fleetPaint in index.html has the same steps
const LOOKS=[[4,9,7,0],[3,11,1,10,6],[5,2,8]],DRIVERS=[[0,4],[3,1]] // bodies of PEOPLE_PACK
const shirt=(id,seat)=>new T.Color(...[[7.3,.37],[11.1,.61],[17.9,.83]].map(([a,b])=>.06+.5*part(id*a+seat*b)))
function someone(o,seat,id){
 let list=(seat===TAXI_DRIVER?DRIVERS:LOOKS)[tone(id,seat)],h={x:o.x,z:o.z,r:o.r,homeX:o.x,homeZ:o.z,span:0,dir:1,step:Math.random()*6,speed:1.4,run:false,idle:true,scale:.95+Math.random()*.1,rag:null,q:Array.from({length:15},()=>new V3()),habits:{always:1},rank:0}
 folkDeck.push(list[Math.floor(part(id*23+seat*.37)*list.length)]);dressWalker(h) // which takes the top one
 h.dye[1]=shirt(id,seat);h.seat=seat
 if(seat===TAXI_DRIVER){h.driver=true;h.girth=[.94,1,1.32,1.05,1.6][Math.floor(part(id*41)*5)]} // from slim to fat: city/chasers.js lets only the lighter ones climb
 return h}
// Who sits where, by number: 0 or 12 the driver, and passengers from 1 up. The last one in gets out first.
function count(st){let {o}=st;o.run[3]=(st.n+st.id)/16*(st.driver?1:-1);if(!st.driver&&!st.n)o.run[3]=0}
function empty(st,passenger){
 let seat=passenger?st.n--:st.o.kind==='taxi'?TAXI_DRIVER:0;if(!passenger)st.driver=false
 count(st);let h=CITY.seated?.take(st.o,seat)||someone(st.o,seat,st.id);h.up=level(st.o);if(h.up!==undefined){h.lift=CITY.climbers.lift(h.x,h.z);h.move=upThere}
 h.stop=st;st.out.add(h);riders.add(h);people.push(h);return h}
// a free spot beside the car for someone to stand: at their own door, or else wherever there is room
function room(o,side,on){
 let L=FLEET[o.kind].half[1]
 for(let [s,f] of [[side,on],[side,on-1],[side,on+1],[-side,on],[-side,on-1]]){let p=at(o,s*1.5,f);if(!blocked(o,p))return {side:s,on:f}}
 return {side,on,end:-L-.7}} // walls on both sides: round the back
const spot=(o,p,out)=>p.end?at(o,p.side*.4,p.end-out+1.5):at(o,p.side*out,p.on)
function climbOut(st,passenger){
 let {o}=st,side=passenger?1:-1,h=empty(st,passenger),p=room(o,side,doorAt(o,side));h.place=p;h.t=0;h.back=false
 ;[h.x,h.z]=spot(o,p,.55);h.r=o.r+p.side*PI/2;h.homeX=h.x;h.homeZ=h.z
 let b=fight.involve(h,joins(st,h));b.act='still';b.wait=0;open(st,p.side);pose(h)}
// Who of a minibus fights: the driver, and up to three passengers, nearly all of them men. Of the rest most run and some look on.
function joins(st,h){
 if(st.timid)return false
 if(h.seat===TAXI_DRIVER)return true
 if(!h.seat)return st.all?!fight.isWoman(h)||Math.random()<.3:wouldFight(h)
 let yes=(st.mad||0)<3&&Math.random()<(fight.isWoman(h)?st.woman?0:.07:.6);if(yes){st.mad=(st.mad||0)+1;if(fight.isWoman(h))st.woman=true}
 return yes}
// Looking on: a few metres from the car, on the side away from the player, for some seconds. Then they run too, or get back in.
function aside(h){
 let {o}=h.stop,b=h.brawl,{x,z}=walk?person:pos,a=Math.atan2(h.x-x,h.z-z)
 for(let k of [0,.6,-.6,1.2,-1.2]){let p=[h.x+3.5*sin(a+k),h.z+3.5*cos(a+k)];if(blocked(o,p)||Math.abs(own(o,...p)[0])<FLEET[o.kind].half[0]+.6&&Math.abs(own(o,...p)[1])<FLEET[o.kind].half[1]+.6)continue
  h.aside=9+Math.random()*9;b.act='go';b.t=0;b.goal=p;b.pace=2.2;CITY.tempers?.shout(h,'looking');return}
 b.act='flee';b.t=0;b.wait=.1}
// Everybody in it gets out by themselves, to fight or, if timid, to run. city/tempers.js calls this for a car that stands.
function storm(o,timid){
 if(o.kind==='bus'||o.kind==='sixty60'||o.stop||gone(o)||!(o.run?.[3]>0))return false
 let {n,id}=load(o),st=o.stop={o,n,id,driver:true,out:new Set(),doors:[],next:0,t:0,all:true,timid};stops.add(st);o.speed=0;return true}

// E: the driver comes out. Of a minibus (only) everybody follows, unless the player drives off with them.
function use(only){
 let c=candidate(only);if(!c)return false
 let {o,side}=c,{n,id}=load(o),st=o.stop={o,n,id,driver:true,hauled:true,out:new Set(),doors:[],next:.5,t:0,all:o.kind==='taxi'};stops.add(st);o.speed=0
 let passenger=slides(o,side),h=empty(st,passenger),d=FLEET[o.kind],on=doorAt(o,side),[,along]=own(o,person.x,person.z)
 open(st,side);h.place={side,on};[h.x,h.z]=at(o,side*d.half[0]*.42,on);h.homeX=h.x;h.homeZ=h.z
 let b=fight.involve(h,joins(st,h));b.act='hauled';b.wait=0;h.tossed=true
 // towards the back of the car, clear of the open door, or to the side where the player is not
 haul={h,o,side,on,t:0,go:slides(o,side)?along>on?-1:1:along>on?-1:0,yaw,pitch};hero.held=true;hero.jolt=1.2
 // a step back, to make room for them
 hero.dodge={t:0,T:.26,ux:side*cos(o.r),uz:-side*sin(o.r),go:2.4,side:0}
 impactSound('jump',4,person);CITY.response?.hit(h);fight.alarm(h.x,h.z,false,0,h);place(h,0);return true}
// Dragged out of the seat, head and shoulders first. k runs from 0 to 1.
const mid=new V3()
function place(h,k){
 let {o,side,on,go}=haul,d=FLEET[o.kind],W=d.half[0],left=side*(W*.42+(W*.58+.5)*k)
 ;[h.x,h.z]=at(o,left,on+go*.55*k);h.r=o.r+angle(0,side*PI/2)*.8*k
 h.rest='seat';restPose(h);h.rest=null;h.flat=false
 let lift=(o.matrix[13]+d.belt-.34-floorOf(h)-.53*h.scale)*(1-k)+.22*k,lean=.95*smooth(k*1.2),C=cos(lean),S=sin(lean),X=side*cos(o.r),Z=-side*sin(o.r)
 mid.copy(h.q[0]);for(let p of h.q){let a=(p.x-mid.x)*X+(p.z-mid.z)*Z,y=p.y-mid.y,A=a*C+y*S,Y=y*C-a*S;p.x+=(A-a)*X;p.z+=(A-a)*Z;p.y=Math.max(.07,mid.y+Y+lift)}
 h.px=h.x;h.pz=h.z}
function carry(h,dt){ // called by combat.js while someone is being dragged
 if(haul?.h!==h){h.tossed=false;h.brawl.act='square';return}
 haul.t+=dt;let k=smooth(haul.t/HAUL);place(h,k)
 yaw=haul.yaw+angle(haul.yaw,Math.atan2(person.x-h.x,person.z-h.z))*k*.8;pitch=haul.pitch+(-.42-haul.pitch)*k // the view goes down with them
 if(haul.t<HAUL)return
 let {o,side,go}=haul,b=h.brawl,u=sin(o.r),w=cos(o.r);h.tossed=false
 h.rest='seat';fling(h,(side*w+go*.6*u)*3.6,(-side*u+go*.6*w)*3.6,null,'punch');h.rest=null // thrown down as from a seat
 Object.assign(b,{rag:h.rag,act:'down',t:0,wait:.75,out:false});h.hit=null;hero.jolt=-1.5;drop()}
function drop(){haul=null;hero.held=false}

// ---------------------------------------------------------------- back in again
function send(h){
 let b=h.brawl,p=h.place=room(h.stop.o,h.seat&&h.seat!==TAXI_DRIVER?1:-1,doorAt(h.stop.o,h.seat&&h.seat!==TAXI_DRIVER?1:-1))
 Object.assign(b,{act:'go',t:0,fights:false,wait:0,goal:spot(h.stop.o,p,1.5),pace:Math.max(1.9,Math.min(3.4,b.pace))});h.detour=false}
function aboard(h){
 let st=h.stop;riders.delete(h);st.out.delete(h)
 if(h.brawl){h.homeX=h.x;h.homeZ=h.z;fight.release(h)}
 h.rag=h.hit=null;let i=people.indexOf(h);if(i>=0)people.splice(i,1)
 if(st.over||st.stolen)return
 if(h.seat&&h.seat!==TAXI_DRIVER)st.n++;else st.driver=true
 count(st)}
function tend(h,dt){
 let b=h.brawl,st=h.stop,{o}=st;if(!b){aboard(h);return} // released: the player was knocked out, or is far away
 if(h.rag||b.rise||b.act==='hauled'||st.over||h.scaling||st.stolen&&b.act!=='still'&&!h.aside)return // h.scaling: on a wall or a roof, see city/climbers.js
 let {x,z}=walk?person:pos
 if(h.aside){ // looking on
  h.aside-=dt;let d=hypot(x-h.x,z-h.z)
  if(b.act==='go'&&(b.t>4||hypot(b.goal[0]-h.x,b.goal[1]-h.z)<.4))b.act='still'
  if(b.act==='still')h.r+=clamp(angle(h.r,Math.atan2(x-h.x,z-h.z)),-6*dt,6*dt)
  if(d<3||h.aside<=0||b.act!=='go'&&b.act!=='still'){h.aside=0;if(b.act==='go'||b.act==='still'){b.act='flee';b.t=0;b.wait=0}}
  return}
 if(b.act==='still'){
  h.t+=dt/GAP;let k=smooth(h.t);[h.x,h.z]=spot(o,h.place,h.back?1.5-.95*k:.55+.95*k);h.r=o.r+h.place.side*(h.back?-PI/2:PI/2)
  if(h.t>=1){if(h.back)aboard(h);else if(!b.fights&&h.seat&&h.seat!==TAXI_DRIVER&&Math.random()<.4)aside(h)
   else{b.act=b.fights?'square':'flee';b.t=0;b.wait=.1}}
  return}
 if(b.act==='flee')h.scared=true
 // whoever ran away comes back for the car once the player has left it
 if(b.act==='leave'){if(!h.scared||hypot(x-o.x,z-o.z)>18)send(h);return}
 if(b.act==='go'){
  if(h.scared&&hypot(x-h.x,z-h.z)<8){b.act='flee';b.t=0;h.detour=false;return}
  // somebody who can't find the way in, however close, is let in after a while
  if(!b.fights){h.waited=(h.waited||0)+dt;h.near=hypot(o.x-h.x,o.z-h.z)<5?(h.near||0)+dt:0;if(h.near>9||h.waited>(h.scared?50:25)){aboard(h);return}}
  if(h.detour){if(b.t>4||hypot(b.goal[0]-h.x,b.goal[1]-h.z)<.6){h.detour=false;if(b.fights){b.act='square';b.t=0}else b.goal=spot(o,h.place,1.5)}return}
  let round=CITY.response?.corner(o,h,...b.goal);if(round){h.detour=true;b.goal=round;b.t=0;return}
  if(hypot(b.goal[0]-h.x,b.goal[1]-h.z)<.5){b.act='still';h.back=true;h.t=0}
  return}
 h.waited=0
 if(b.act==='square'&&hypot(x-h.x,z-h.z)>2.2){let round=CITY.response?.corner(o,h,x,z);if(round){h.detour=true;b.act='go';b.t=0;b.goal=round}}}

// ---------------------------------------------------------------- every frame, after the traffic has moved
function step(dt){
 if(haul&&(!walk||!haul.h.brawl||haul.h.brawl.act!=='hauled'))drop()
 for(let st of stops){
  let off=st.stolen&&!walk&&Math.abs(v)>1.5&&![...st.out].some(h=>h.brawl?.act==='still') // driving off, with nobody halfway out
  for(let q of st.doors)q.k=clamp(q.k+(st.t>.45||off?-dt/.3:dt/.22),0,1) // they swing open, and shut once everybody is back in
  if(gone(st.o)){st.over=true;finish(st);continue}
  if(st.stolen){ // passengers wait for a chance to jump out
   if(st.n&&!walk&&Math.abs(v)>1.5){st.next=Math.max(st.next,.5);continue}
   if(st.shut&&![...st.out].some(h=>h.brawl?.act==='still')&&(st.t+=dt)>.8){finish(st);for(let h of st.out)st.out.delete(h);continue}}
  if(st.all&&(st.n||st.driver)&&!st.shut&&(st.next-=dt)<=0){st.next=GAP
   // passengers and the driver use different doors, so the driver does not have to wait
   if(st.driver)climbOut(st,false);if(st.n)climbOut(st,true)
   if(!st.n&&!st.driver)st.shut=true}
  if(!st.all)st.shut=true
  if(st.shut&&!st.out.size&&(st.t+=dt)>.8)finish(st)}
 for(let h of riders)tend(h,dt)
 best=CITY.garage?.near()?null:candidate();if(shown!==!!best){shown=!!best;box.hidden=!shown;if(best)CITY.doors.ready(best.o,best.side)}
 CITY.doors.step()}
// The player drives off in it. st: those who were already on their way out, or null; o: the car as the player's own
function stolen(st,o){
 if(!st){let {n,id}=load(o);if(!n)return;st={o,n,id,out:new Set(),doors:[],t:0};stops.add(st)}
 Object.assign(st,{o,driver:false,all:true,stolen:true,shut:!st.n,next:1.2});o.stop=st;o.open=st.doors.length?st.doors:null;count(st)}
// Pushed out at their own door by a player who gets in on the other side. Returns the driver.
function shove(o){
 if(!storm(o))return null
 let {stop:st}=o;climbOut(st,false);return [...st.out][0]}
function finish(st){st.o.open=null;stops.delete(st);if(st.o.stop===st)st.o.stop=null}
// city/traffic.js asks whether a car should stay where it is: somebody got out, or the player stands beside it
function stays(o,dt){
 if(CITY.passenger?.holds(o))return false
 if(o.stop){o.wait=Math.min(o.wait,19);return true}
 if(!walk||CITY.buses.within())return false
 let dx=person.x-o.x,dz=person.z-o.z,d=dx*dx+dz*dz;if(d>36){o.shy=0;return false}
 if(o.speed>1.6||o.up>.3)return false
 let [left,on]=own(o,person.x,person.z),[W,L]=FLEET[o.kind].half
 if(Math.abs(left)>W+1.5||Math.abs(on)>L+.4)return false
 o.shy=(o.shy||0)+dt;return o.shy<SHY}

// ---------------------------------------------------------------- doors, which city/doors.js draws
function open(st,side){if(!st.doors.some(q=>q.side===side)){st.doors.push({side,k:0});st.o.open=st.doors}}

// ---------------------------------------------------------------- the player's hands, and the prompt
const eye=new T.Quaternion(),to=new V3()
function arm(i,mix){ // combat.js draws them: one hand in the collar, one on the arm
 if(!haul)return
 let {h,t}=haul;to.copy(h.q[i?12:9]).lerp(h.q[1],.35);to.y+=floorOf(h);to.sub(cam.position).applyQuaternion(eye.copy(cam.quaternion).invert())
 to.z=Math.min(to.z,-.25);to.clampLength(0,.62);let s=i?1:-1;mix(to.x,to.y,to.z,[-s*.2,.2,-1],[-s*.5,-.6,-.4],[1.3,1.6,.9],smooth(t/.08)*(1-smooth((t-HAUL+.06)/.12)))}
document.body.insertAdjacentHTML('beforeend','<div id="pull9" hidden>E　Pull out</div>')
document.head.insertAdjacentHTML('beforeend','<style>#pull9{position:absolute;left:50%;top:60%;transform:translateX(-50%);z-index:4;pointer-events:none;background:#007749;color:#fff9ea;border-radius:8px;padding:7px 13px;font:bold 15px Arial}#pull9[hidden]{display:none}</style>')
const box=document.getElementById('pull9')
return {use,storm,step,stolen,shove,get hauling(){return !!haul},someone,load,stays,carry,arm,riders,stops,candidate,get hint(){return best?'E　Pull '+(slides(best.o,best.side)?'a passenger':'the driver')+' out':''}}})()
