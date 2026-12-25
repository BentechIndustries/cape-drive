// People in cars. Everyone at the wheel can be pulled out of a car that stands or crawls, and then fights. From the left
// of a minibus the player gets hold of a passenger, and whichever way it starts, everybody in it comes out to fight.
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
let haul=null,shown=false,best=null

// ---------------------------------------------------------------- the car, seen from its middle: to its left, and forward
const at=(o,left,on)=>{let u=sin(o.r),w=cos(o.r);return [o.x+on*u+left*w,o.z+on*w-left*u]}
const own=(o,x,z)=>{let u=sin(o.r),w=cos(o.r),dx=x-o.x,dz=z-o.z;return [dx*w-dz*u,dx*u+dz*w]}
const seatOf=d=>-(d.cowl+(d.stripe?1:1.18)) // how far forward the front seats are
// where the door on one side is: the front one, or the sliding door on the left of a minibus
const slides=(o,side)=>o.kind==='taxi'&&side>0
const doorAt=(o,side)=>{let d=FLEET[o.kind];return slides(o,side)?-(d.posts[0][0]+d.posts[1][0])/2:seatOf(d)}
const load=o=>{let w=Math.abs(o.run?.[3]||0)*16;return {n:o.kind==='taxi'?Math.floor(w+.001):0,id:part(w)}}
const gone=o=>o.gone||o.active===false||(o.parked?!standing.includes(o):!traffic9.checked)

// ---------------------------------------------------------------- who can be pulled out
function candidate(){
 if(!walk||haul||!fight.free()||!hero.grounded)return null
 let lx=-sin(yaw),lz=-cos(yaw),{x,z}=person,found=null,near=9
 for(let list of [nearbyCars,CITY.taxis.waiting])for(let o of list){
  if(Math.abs(o.x-x)>5||Math.abs(o.z-z)>5||!(o.run?.[3]>0)||(o.speed||0)>FAST||o.stop||o.up>.3||gone(o)||CITY.response?.cars.includes(o))continue
  if(!o.matrix||Math.abs(hero.y-o.matrix[13])>1.2)continue
  let [left,on]=own(o,x,z),side=left<0?-1:1,W=FLEET[o.kind].half[0],off=Math.abs(left)-W,door=doorAt(o,side)
  if(off<0||off>REACH||Math.abs(on-door)>(slides(o,side)?1.7:1.35))continue
  let [X,Z]=at(o,side*W*.5,door),dx=X-x,dz=Z-z,d=hypot(dx,dz)||1;if((dx*lx+dz*lz)/d<.35||d>near)continue
  near=d;found={o,side,d}}
 // the Golf comes first when it is the nearer of the two
 return found&&canEnter()&&person.distanceTo(pos)<near+.6?null:found}

// ---------------------------------------------------------------- the people
const tone=(id,seat)=>{ // 0 dark to 1 fair, in steps that the bodies can match. The minibus drivers of Cape Town are mostly Xhosa and Cape Malay men
 if(seat===TAXI_DRIVER)return id<.55?0:1
 let t=part(id*5+seat*.618);return t<.4?0:t<.75?1:2}
const LOOKS=[[4,9,7,0],[3,11,1,10,6],[5,2,8]],DRIVERS=[[0,4],[3,1]] // bodies of PEOPLE_PACK
const shirt=(id,seat)=>new T.Color(...[[7.3,.37],[11.1,.61],[17.9,.83]].map(([a,b])=>.06+.5*part(id*a+seat*b)))
function someone(o,seat,id){
 let list=(seat===TAXI_DRIVER?DRIVERS:LOOKS)[tone(id,seat)],h={x:o.x,z:o.z,r:o.r,homeX:o.x,homeZ:o.z,span:0,dir:1,step:Math.random()*6,speed:1.4,run:false,idle:true,scale:.95+Math.random()*.1,rag:null,q:Array.from({length:15},()=>new V3()),habits:{always:1},rank:0}
 folkDeck.push(list[Math.floor(part(id*23+seat*.37)*list.length)]);dressWalker(h) // which takes the top one
 h.dye[1]=shirt(id,seat);h.seat=seat;return h}
// Who sits where, by number: 0 or 12 the driver, and passengers from 1 up. The last one in gets out first.
function count(st){let {o}=st;o.run[3]=(st.n+st.id)/16*(st.driver?1:-1);if(!st.driver&&!st.n)o.run[3]=0}
function empty(st,passenger){
 let seat=passenger?st.n--:st.o.kind==='taxi'?TAXI_DRIVER:0;if(!passenger)st.driver=false
 count(st);let h=someone(st.o,seat,st.id);h.stop=st;st.out.add(h);riders.add(h);people.push(h);return h}
// a free spot beside the car for someone to stand: at their own door, or else wherever there is room
function room(o,side,on){
 let L=FLEET[o.kind].half[1]
 for(let [s,f] of [[side,on],[side,on-1],[side,on+1],[-side,on],[-side,on-1]]){let p=at(o,s*1.5,f);if(!fight.blocked(...p))return {side:s,on:f}}
 return {side,on,end:-L-.7}} // walls on both sides: round the back
const spot=(o,p,out)=>p.end?at(o,p.side*.4,p.end-out+1.5):at(o,p.side*out,p.on)
function climbOut(st,passenger){
 let {o}=st,side=passenger?1:-1,h=empty(st,passenger),p=room(o,side,doorAt(o,side));h.place=p;h.t=0;h.back=false
 ;[h.x,h.z]=spot(o,p,.55);h.r=o.r+p.side*PI/2;h.homeX=h.x;h.homeZ=h.z
 let b=fight.involve(h,true);b.act='still';b.wait=0;open(st,p.side);pose(h)}

// E: whoever is nearest to the door comes out
function use(){
 let c=candidate();if(!c)return false
 let {o,side}=c,{n,id}=load(o),st=o.stop={o,n,id,driver:true,out:new Set(),doors:[],next:.5,t:0,all:o.kind==='taxi'};stops.add(st);o.speed=0
 let passenger=slides(o,side)&&n>0,h=empty(st,passenger),d=FLEET[o.kind],on=doorAt(o,side),[,along]=own(o,person.x,person.z)
 open(st,side);h.place={side,on};[h.x,h.z]=at(o,side*d.half[0]*.42,on);h.homeX=h.x;h.homeZ=h.z
 let b=fight.involve(h,true);b.act='hauled';b.wait=0;h.tossed=true
 // towards the back of the car, clear of the open door, or to the side where the player is not
 haul={h,o,side,on,t:0,go:slides(o,side)?along>on?-1:1:along>on?-1:0,yaw,pitch};hero.held=true;hero.jolt=1.2
 // a step back, to make room for them
 hero.dodge={t:0,T:.26,ux:side*cos(o.r),uz:-side*sin(o.r),go:2.4,side:0}
 impactSound('jump',4,person);CITY.response?.hit(h);fight.alarm(h.x,h.z);place(h,0);return true}
// Dragged out of the seat, head and shoulders first. k runs from 0 to 1.
const mid=new V3()
function place(h,k){
 let {o,side,on,go}=haul,d=FLEET[o.kind],W=d.half[0],left=side*(W*.42+(W*.58+.5)*k)
 ;[h.x,h.z]=at(o,left,on+go*.55*k);h.r=o.r+angle(0,side*PI/2)*.8*k
 h.rest='seat';restPose(h);h.rest=null;h.flat=false
 let lift=(o.matrix[13]+d.belt-.34-gnd(h.x,h.z)-.53*h.scale)*(1-k)+.22*k,lean=.95*smooth(k*1.2),C=cos(lean),S=sin(lean),X=side*cos(o.r),Z=-side*sin(o.r)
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
 if(st.over)return
 if(h.seat&&h.seat!==TAXI_DRIVER)st.n++;else st.driver=true
 count(st)}
function tend(h,dt){
 let b=h.brawl,st=h.stop,{o}=st;if(!b){aboard(h);return} // released: the player was knocked out, or is far away
 if(h.rag||b.rise||b.act==='hauled'||st.over)return
 let {x,z}=walk?person:pos
 if(b.act==='still'){
  h.t+=dt/GAP;let k=smooth(h.t);[h.x,h.z]=spot(o,h.place,h.back?1.5-.95*k:.55+.95*k);h.r=o.r+h.place.side*(h.back?-PI/2:PI/2)
  if(h.t>=1){if(h.back)aboard(h);else{b.act='square';b.t=0;b.wait=.1}}
  return}
 if(b.act==='leave'){send(h);return}
 if(b.act==='go'){
  if(h.detour){if(b.t>4||hypot(b.goal[0]-h.x,b.goal[1]-h.z)<.6){h.detour=false;if(b.fights){b.act='square';b.t=0}else b.goal=spot(o,h.place,1.5)}return}
  let round=CITY.response?.corner(o,h,...b.goal);if(round){h.detour=true;b.goal=round;b.t=0;return}
  h.waited=(h.waited||0)+dt
  if(hypot(b.goal[0]-h.x,b.goal[1]-h.z)<.5){b.act='still';h.back=true;h.t=0}
  else if(h.waited>25)aboard(h)
  return}
 h.waited=0
 if(b.act==='square'&&hypot(x-h.x,z-h.z)>2.2){let round=CITY.response?.corner(o,h,x,z);if(round){h.detour=true;b.act='go';b.t=0;b.goal=round}}}

// ---------------------------------------------------------------- every frame, after the traffic has moved
function step(dt){
 if(haul&&(!walk||!haul.h.brawl||haul.h.brawl.act!=='hauled'))drop()
 for(let st of stops){
  if(gone(st.o)){st.over=true;finish(st);continue}
  if(st.all&&(st.n||st.driver)&&!st.shut&&(st.next-=dt)<=0){st.next=GAP
   // passengers and the driver use different doors, so the driver does not have to wait
   if(st.driver)climbOut(st,false);if(st.n)climbOut(st,true)
   if(!st.n&&!st.driver)st.shut=true}
  if(!st.all)st.shut=true
  if(st.shut&&!st.out.size&&(st.t+=dt)>.8)finish(st)}
 for(let h of riders)tend(h,dt)
 best=candidate();if(shown!==!!best){shown=!!best;box.hidden=!shown}}
function finish(st){for(let d of st.doors)S.remove(d);st.doors.length=0;stops.delete(st);if(st.o.stop===st)st.o.stop=null}
// city/traffic.js asks whether a car should stay where it is: somebody got out, or the player stands beside it
function stays(o,dt){
 if(o.stop){o.wait=Math.min(o.wait,19);return true}
 if(!walk)return false
 let dx=person.x-o.x,dz=person.z-o.z,d=dx*dx+dz*dz;if(d>36){o.shy=0;return false}
 if(o.speed>1.6||o.up>.3)return false
 let [left,on]=own(o,person.x,person.z),[W,L]=FLEET[o.kind].half
 if(Math.abs(left)>W+1.5||Math.abs(on)>L+.4)return false
 o.shy=(o.shy||0)+dt;return o.shy<SHY}

// ---------------------------------------------------------------- open doors, in the car's own space: nose towards -z
// The car is one mesh, so the open door is a panel of its own and the hole a dark sheet over the shut one.
const dark=new T.MeshStandardMaterial({color:0x08090a,roughness:1,side:T.DoubleSide}),trim=new T.MeshStandardMaterial({color:0x101214,roughness:.5}),glass=new T.MeshStandardMaterial({color:0x0c1216,roughness:.08,envMap:env,transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide}),shapes=new Map(),paints=new Map(),amber=new T.MeshStandardMaterial({color:FLEET.taxi.stripe,roughness:.5,side:T.DoubleSide}),sticker=new T.MeshStandardMaterial({map:plates9,roughness:.4,side:T.DoubleSide})
function shape(kind,side){
 let key=kind+side,made=shapes.get(key);if(made)return made
 let d=FLEET[kind],wide=through(d.side),rail=through(d.rail),slide=kind==='taxi'&&side>0,low=d.side[0][0]+.1,belt=d.belt-.02
 let z0=slide?d.posts[0][0]:d.brow?d.cowl-.06:d.cowl+.2,z1=slide?d.posts[1][0]:d.posts[0]?.[0]??d.cab-.1,s=-side // x points to the car's right
 // over a wheel the panel ends at the arch. u, v is its place on the markings of a minibus, which run along its side
 let foot_=z=>Math.max(low,...d.axles.map(c=>{let r=d.wheel+.055;return Math.abs(z-c)<r?d.wheel+Math.sqrt(r*r-(z-c)**2):0})),[X,Y,U,V]=MARKINGS.side
 let sheet=(lift,x0,o0,from=foot_,to=belt)=>{
  let p=[],uv=[],ix=[],n=16,m=6;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){let z=z0+(z1-z0)*i/n,y=mixed([from.call?from(z):from],[to],j/m)[0];uv.push((X+U*(d.marks?.[0]-z)/2.46)/512,1-(Y+V*(d.marks?.[1]-y)/.27)/1280);p.push(s*(wide(y)*(1-.045*Math.abs(z/d.half[1])**3)+lift)-x0,y,z-o0);if(i<n&&j<m){let k=j*(n+1)+i;ix.push(...s>0?[k,k+n+1,k+1,k+1,k+n+1,k+n+2]:[k,k+1,k+n+1,k+1,k+n+2,k+n+1])}}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(d.marks)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
 let hx=s*wide(belt),hz=z0,bar=(a,b)=>{let A=new V3(...a),B=new V3(...b),g=new T.CylinderGeometry(.018,.018,A.distanceTo(B),6);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V3(0,1,0),B.clone().sub(A).normalize()));g.translate(...A.add(B).multiplyScalar(.5));return g}
 // the frame of the window leans in to the roof
 let foot=z=>[0,belt,z-hz],head=z=>[s*(d.roofW+.05)-hx,rail(z)-(d.brow?.[0]??.05),z-hz],front=slide?z0+.03:Math.max(z0+.12,d.rail[0][0]+.05)
 let pane=new T.BufferGeometry(),[A,B,C,D]=[foot(z0+.03),head(front),head(z1-.03),foot(z1-.03)];pane.setAttribute('position',new T.Float32BufferAttribute([A,B,C,A,C,D].flat(),3));pane.computeVertexNormals()
 made={slide,hx,hz,s,pane,hole:sheet(.042,0,0),panel:sheet(.02,hx,hz),marks:d.marks?[[sheet(.026,hx,hz,1.13,1.19),amber],[sheet(.026,hx,hz,d.marks[1]-.27,d.marks[1]),sticker]]:[],frame:[bar(foot(z0+.03),head(front)),bar(head(front),head(z1-.03)),bar(head(z1-.03),foot(z1-.03))]}
 shapes.set(key,made);return made}
function open(st,side){
 if(st.doors.some(g=>g.userData.side===side))return
 let {o}=st,q=shape(o.kind,side),g=new T.Group(),leaf=new T.Group(),key=o.paint.join(),paint=paints.get(key)
 if(!paint)paints.set(key,paint=new T.MeshStandardMaterial({color:new T.Color(...o.paint),roughness:.25,envMap:env,envMapIntensity:1,side:T.DoubleSide}))
 let hole=new T.Mesh(q.hole,dark);g.add(hole,leaf);leaf.add(new T.Mesh(q.panel,paint),...q.marks.map(([f,m])=>new T.Mesh(f,m)),...q.frame.map(f=>new T.Mesh(f,trim)),new T.Mesh(q.pane,glass))
 leaf.position.set(q.hx,0,q.hz);if(q.slide)leaf.position.add(mid.set(q.s*.09,0,1.05));else leaf.rotation.y=q.s*1.25
 g.traverse(m=>{m.castShadow=m.receiveShadow=!!m.isMesh&&m.material!==glass});g.userData={side,solid:false};g.matrixAutoUpdate=false;g.matrix.fromArray(o.matrix);S.add(g);st.doors.push(g)}

// ---------------------------------------------------------------- the player's hands, and the prompt
const eye=new T.Quaternion(),to=new V3()
function arm(i,mix){ // combat.js draws them: one hand in the collar, one on the arm
 if(!haul)return
 let {h,t}=haul;to.copy(h.q[i?12:9]).lerp(h.q[1],.35);to.y+=gnd(h.x,h.z);to.sub(cam.position).applyQuaternion(eye.copy(cam.quaternion).invert())
 to.z=Math.min(to.z,-.25);to.clampLength(0,.62);let s=i?1:-1;mix(to.x,to.y,to.z,[-s*.2,.2,-1],[-s*.5,-.6,-.4],[1.3,1.6,.9],smooth(t/.08)*(1-smooth((t-HAUL+.06)/.12)))}
document.body.insertAdjacentHTML('beforeend','<div id="pull9" hidden>E　Pull out</div>')
document.head.insertAdjacentHTML('beforeend','<style>#pull9{position:absolute;left:50%;top:60%;transform:translateX(-50%);z-index:4;pointer-events:none;background:#007749;color:#fff9ea;border-radius:8px;padding:7px 13px;font:bold 15px Arial}#pull9[hidden]{display:none}</style>')
const box=document.getElementById('pull9')
return {use,step,stays,carry,arm,riders,stops,candidate,get hint(){return best?'E　Pull '+(slides(best.o,best.side)?'a passenger':'the driver')+' out':''}}})()
