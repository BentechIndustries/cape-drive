// Who climbs after the player, and the tikkop.
//
// Most people stay on the ground: they go round, throw stones (city/combat.js) or give up. Up drainpipes, over walls and
// onto roofs come only the skollies who mug and hijack (h.jacker), minibus drivers who aren't fat (h.girth, set in
// city/riders.js) and the tikkop. The two armed guards have their own rules in city/response.js. The climbing itself is
// in city/climbers.js.
//
// The tikkop is somebody on a bad trip. He runs and climbs faster than the player and takes a few blows. Four in five go for
// whoever comes near them on foot, and nobody can tell when and how. The fifth is too far gone to care about anybody who
// leaves him alone. About the city there is never more than one, always alone, with a long pause after him. Under the two
// bridges at the station end of Strand Street there are always two or three, who help one another: see THERE below. The
// others who live there are no threat to anybody: city/rough.js.
// To see him without the wait, open the browser's console, get out of the car and type CITY.chasers.now().
CITY.chasers=(()=>{
const {hero}=onfoot,fight=CITY.combat,{climbers}=CITY,chance=(a,b)=>a+Math.random()*(b-a),look=new T.Vector3()
const FAT=1.12 // h.girth from which somebody is too heavy to climb
const RATE={tikkop:3.5,jacker:2.2,driver:1.9} // metres of wall a second. The player does 2 to 2.5
const TIRED=9 // seconds without getting any nearer
const climbs=h=>!!h.tikkop&&(!h.local||h.angry)||!!h.jacker||h.driver&&!(h.girth>=FAT)
const far=h=>hypot(h.x-person.x,h.z-person.z)
const isUp=h=>h.up!==undefined&&h.up>footing(h.x,h.z)+.6

// ---------------------------------------------------------------- after the player
const after=new Set()
let clock=0
// Where somebody has to climb to, or null where walking will do. city/climbers.js asks
function goal(h,act){
 let b=h.brawl,up=isUp(h)
 if(act==='go')return up||h.scaling?[b.goal[0],footing(...b.goal),b.goal[1]]:null
 if(!walk||CITY.glide?.flying||fight.state().out||h.quit>clock||h.lostHim||far(h)>(h.tikkop?45:32))return null
 let y=hero.y,low=footing(person.x,person.z),p=climbers.perchOf()
 if(p)return Object.assign([p.x,p.foot,p.z],{hold:p})
 if(!hero.grounded)return h.want&&(h.scaling||up)?h.want:null // in the middle of a jump
 return y-low>1.1&&y-low<40||up||h.scaling||h.shut>1.5?[person.x,y,person.z]:null}
function move(h,dt){
 if(h.tikkop)approach(h,dt)
 climbers.move(h,dt,goal,h=>Math.min(h.brawl.pace,h.tikkop?6:4.2))
 if(h.tikkop&&h.brawl&&!h.rag&&!h.climb)hands(h,dt,h.trip.whim?.kind==='stop'&&h.brawl.act==='still'?'come':'')}
// Down the way they came, before they go off
function down(h){let b=h.brawl;b.goal=h.base||[h.x,h.z];b.t=0;h.way=null;h.lost=0;if(h.scaling){h.scaling='go';b.act='still'}else b.act='go';h.descends=true}
function tend(h,dt){
 let b=h.brawl;if(h.rag||b.rise||b.lay)return
 let up=isUp(h),d=far(h);if(h.up===undefined)h.base=[h.x,h.z]
 if((b.act==='leave'||b.act==='flee')&&up&&!h.stop){down(h);return}
 if(h.descends){
  if(!up&&!h.climb&&!h.scaling){h.descends=false;b.act='leave';b.t=0}
  else if((h.stuck+=dt)>20&&hidden(h)){climbers.rest(h);[h.x,h.z]=h.base||[h.x,h.z];h.descends=false;b.act='leave'}
  return}
 if(!b.fights)return
 h.shut=d>1.6&&d<14&&clearPath(h.x,h.z,person.x,person.z,.2)<1?(h.shut||0)+dt:0
 // no way up has been found twice in a row: they stay below until the player is somewhere else
 if(h.lost>0&&!h.wasLost&&++h.misses>1)h.quit=clock+1e9,h.quitAt=[person.x,hero.y,person.z]
 h.wasLost=h.lost>0
 if(h.quit>clock&&h.quitAt&&hypot(person.x-h.quitAt[0],hero.y-h.quitAt[1],person.z-h.quitAt[2])>5){h.quit=h.misses=0}
 let was=h.climbs;h.climbs=!!h.scaling||!(h.quit>clock)&&!(h.lost>0) // while this is so they don't stop to throw stones
 if(h.climbs&&!was&&b.act==='stone'){b.act='square';b.t=0}
 if(!h.scaling){h.stuck=0;h.near=1e9;return}
 let l=hypot(d,hero.y-(h.up??0));if(l<h.near-.8||l<2.2||h.climb?.hold){h.near=l;h.stuck=0}else if(l>h.near+6)h.near=l;else if(!climbers.planning(h))h.stuck+=dt
 if(h.stuck>TIRED&&!h.climb){h.quit=clock+1e9;h.quitAt=[person.x,hero.y,person.z];h.stuck=0;if(up)h.stop?b.act='leave':down(h)}}
function chase(dt){
 for(let h of fight.brawlers)if(!after.has(h)&&!h.move&&climbs(h)){
  if(!after.size&&!CITY.patrol.out())climbers.forget()
  after.add(h);h.move=move;h.rate=RATE[h.tikkop?'tikkop':h.jacker?'jacker':'driver'];h.quit=h.misses=h.stuck=0;h.near=1e9;h.descends=false}
 for(let h of after){
  if(!h.brawl||!people.includes(h)){after.delete(h);climbers.rest(h);h.move=null;h.climbs=h.descends=false;continue} // it is over
  if(h.local&&!h.angry&&!isUp(h)&&!h.climb&&!h.scaling){after.delete(h);climbers.rest(h);h.move=null;h.descends=false;continue} // calm again
  tend(h,dt)}
 if(after.size&&!CITY.patrol.out())climbers.think([...after].some(h=>h.scaling&&!h.way)?4:2.5)}

// ---------------------------------------------------------------- a kick downwards
// F for a player who holds on to a wall, a pipe, a pole or an edge: the knee comes up and the foot goes down on whoever is
// underneath, while the hands keep their hold. From the top of a wall, a roof or the arm of a lamp too, for a player who
// looks down at somebody there. A climber comes off the wall, anybody else reels. stamp() decides on it, kicks() moves the leg.
const KICK={up:.1,down:.18,back:.3,T:.6} // seconds until the knee is up, the foot is down, it leaves for the wall again and is there
const HIP=.87,LEG=1.2,HEAD=.15 // the hip above the soles, how far from it a sole gets with the arms stretched, and how far a head's skin is from its middle
let kicking=null,left=false
const turn=()=>hero.loose>=0?hero.loose?1:-1:left?1:-1 // which leg: each in turn, but the one beside a hand that is off the pipe
const free=(a,b)=>{let n=Math.ceil(a.distanceTo(b)/.09);for(let i=1;i<=n;i++){look.lerpVectors(a,b,i/n);if(onfoot.solidAt(look.x,look.z,look.y))return false}return true}
const hip=()=>new T.Vector3(person.x,hero.y+HIP,person.z)
// Where the foot meets somebody: on the head, or on the chest of somebody who is nearly as high up
function crown(h,H){
 let base=h.up??footing(h.x,h.z),q=h.q?.[2],near=q&&hypot(q.x-h.x,q.z-h.z)<.9,c=new T.Vector3(near?q.x:h.x,Math.min(base+(near?q.y:1.6*(h.scale||1)),H.y-.45),near?q.z:h.z)
 return c.add(look.subVectors(H,c).setLength(HEAD))}
// Where the foot is drawn up to before it goes down there: beside the hip, and out over them as far as it takes to get past an edge
function drawnUp(H,to,side,n){
 let c=cos(yaw),s=sin(yaw);for(let k of [.35,.8,1.1]){
  let w=new T.Vector3(H.x+(to.x-H.x)*k+(n?-n.nz*side*.12+n.nx*.08:c*side*.12),H.y-.42,H.z+(to.z-H.z)*k+(n?n.nx*side*.12+n.nz*.08:-s*side*.12))
  if(free(H,w)&&free(w,to))return w}
 return null}
// Whoever is in reach of a foot, at least so far below, and the way there
function beneath(deep){
 let best=null,least=9,H=hip(),n=climbers.holding()&&(hero.wall||hero.grip)
 for(let h of people){
  let b=h.brawl,down=hero.y-(h.up??footing(h.x,h.z));if(down<deep||down>2.5||far(h)>1.5||h.rag||h.tossed||h.rest||h.seated||h.jack||h.hauled||b?.out||b?.lay||b?.rise)continue
  let to=crown(h,H),d=to.distanceTo(H),cost=d-(h.climb||b?.fights?.5:0);if(d>=LEG||cost>=least)continue // before a passer-by, whoever is after them
  let off=n?(h.x-person.x)*-n.nz+(h.z-person.z)*n.nx:(h.x-person.x)*cos(yaw)-(h.z-person.z)*sin(yaw),side=Math.abs(off)>.12?Math.sign(off):turn()
  let from=drawnUp(H,to,side,n);if(from){least=cost;best={h,to,from,side}}}
 return best}
function stamp(){
 if(kicking&&kicking.t<KICK.back+.1)return true // the last one is still on its way
 let held=climbers.holding();if(held&&hero.mode==='climb'&&!hero.pipe)return true // running up a bare wall takes both feet
 if(!held&&!(hero.mode==='foot'&&hero.grounded&&pitch<-.6&&!hero.slide&&!hero.dodge&&fight.free()))return false
 let k=beneath(held?.25:.9);if(!k&&!held)return false
 if(!k){ // nobody there: down the way the player looks, past the wall
  let n=hero.wall||hero.grip,H=hip(),side=turn();cam.getWorldDirection(look);let {x,y,z}=look,into=Math.min(0,x*n.nx+z*n.nz);x-=n.nx*into;z-=n.nz*into;y=Math.min(y,-.75)
  let d=new T.Vector3(x,y,z).normalize(),from=drawnUp(H,H.clone().add(look.set(0,-.5,0)),side,n)||H.clone().setY(H.y-.42),to=from.clone().addScaledVector(d,.62)
  for(let l=.62;l>.1&&!free(from,to);)to.copy(from).addScaledVector(d,l-=.09)
  k={to,from,side}}
 left=k.side<0;let H=hip();kicking={...k,to:k.to.sub(H),from:k.from.sub(H),t:0,held,deep:held?.25:.9} // seen from the hip from here on, which may be on a moving car
 hero.kicks=true;impactSound('jump',3,person);return true}
// Called by city/combat.js once a frame, right before the body is drawn
function kicks(dt){
 let k=kicking;if(!k)return
 let stays=walk&&!fight.state().out&&(k.held?climbers.holding():hero.mode==='foot'&&hero.grounded)
 k.t+=dt;if(!stays)k.gone=(k.gone||0)+dt
 if(k.t>=KICK.T||k.gone>.08||!walk){kicking=null;hero.kicks=false;hero.stamp=hero.peek=0;return}
 hero.kicks=stays&&k.t<KICK.back
 let {up,down,back,T:end}=KICK,{t,from,to,side}=k,H=hip(),n=k.held&&(hero.wall||hero.grip)
 if(k.h&&!k.hit){let now=crown(k.h,H).sub(H);if(now.length()<LEG+.1)to.copy(now)} // they go on climbing meanwhile
 if(!k.hit&&t>=down){k.hit=true;let on=stays&&beneath(k.deep);if(on)strike(on);else if(!k.h)hero.jolt-=.6}
 let go=clamp((t-up)/(down-up),0,1)**2,home=ease((t-back)/(end-back)),D=new T.Vector3().subVectors(to,from).normalize()
 let p=look.lerpVectors(from,to,go-.45*home).add(H),w=ease(t/up)*(1-home)*(k.gone?1-k.gone/.08:1)
 // the toes point at the wall, or ahead, and up as far as the way of the kick leaves them
 let ix=n?-n.nx:-sin(yaw),iz=n?-n.nz:-cos(yaw),toe=new T.Vector3(ix*.8,-.6,iz*.8);toe.addScaledVector(D,-toe.dot(D));if(toe.length()<.2)toe.set(ix,0,iz)
 onfoot.legs[side>0?1:0].aim={x:p.x,y:p.y,z:p.z,w,toe:{x:toe.x,y:toe.y,z:toe.z},sole:{x:D.x,y:D.y,z:D.z},knee:n?[side*.9,.75,.15]:[side*.25,.6,1]}
 hero.stamp=side*w // the body moves over to the other side, or it would hide the leg from the eye
 hero.peek=-(.16+(k.h?.5*clamp((pitch+.9)/.9,0,1):0))*w // and the view goes down after the foot, further for a player who isn't looking at them
 hero.dip=Math.max(hero.dip,clamp(to.length()-.93,.06,.28)*ease((t-up)/(down-up))*(1-home))} // the body goes down with it, and the arms stretch
function strike({h}){
 let c=h.climb,n=climbers.holding()&&(hero.wall||hero.grip),x=h.x-person.x,z=h.z-person.z
 if(c){let o=c.stage==='down'?-1:1;x=(c.from[0]-c.to[0])*o;z=(c.from[2]-c.to[2])*o} // off the wall they are on
 else if(n&&(hypot(x,z)<.4||x*n.nx+z*n.nz<0)){x=n.nx;z=n.nz}
 else if(hypot(x,z)<.05){x=-sin(yaw);z=-cos(yaw)}
 // in the warehouse whoever goes limp is out of it for good, so there it takes a proper fall
 if(c&&h.up-onfoot.floor(h.x,h.z,h.up-.2)>(mall?.mission?3:1.2))fight.kickOff(h,x,z)
 else{fight.land(h,x,z,'stamp');let r=h.brawl?.reel;if(r)r.deep=.25}}

// ---------------------------------------------------------------- the tikkop
const FIRST=[90,240],AGAIN=[300,660] // seconds on foot until the first one, and from one to the next
const STAY=110 // how long he hangs about, if nobody gives him a reason to stay
const RUN=7.7,PACE=5.7 // his speed at a rush, and the one city/combat.js goes by, which adds to it when the player gets away
const STARE=1.5,CLOSE=10,CONE=.985 // how long a look he puts up with, from how near and how straight
const GONE=.2 // the share who are too far gone to go for anybody without a reason
const SEES=[12,18],TAKES=[.4,2.6] // from how far the others notice somebody on foot in plain sight, and how long they think about it
const CREW=3,JOIN=36,LATER=[.3,2.4],JOINS=.8 // how many there are at once, at the most. From how far others come along, how much later and how often
const TRUCE=[12,22] // seconds of peace when it is over
const VIEW=5 // seconds out of his sight until he has lost the player and climbs no further
fight.STYLES.tikkop={guard:.03,slip:.2,feint:.25,double:.7,moves:{jab:2,cross:3,hook:4,heavy:1.5,kick:1,charge:5},ring:1.5,rest:[.1,1.5],flank:1,nerve:0,lively:2.3,steady:.1,stand:[3,5],does:{through:3,shove:1.5,slip:.6,cover:.3}}
// Who they are follows the City's own count of people living on the street, of November 2018. Of those whose group was
// noted, 65 in a hundred are Coloured, 31 Black African and 5 white: [how many, which bodies of city/rough-data.js, which
// others as long as that isn't there]. No women among these, and nobody in office clothes.
const WHO=[[65,[30,31],[1,3]],[31,[32,35],[0,4]],[5,[36],[5]]]
const any=a=>a[Math.floor(Math.random()*a.length)]
function someBody(){
 let n=Math.random()*WHO.reduce((s,q)=>s+q[0],0),q=WHO.find(q=>(n-=q[0])<0),list=folk[30]?q[1]:q[2],other=list.filter(n=>!theirs().some(h=>h.look===n));return any(other.length?other:list)}
// Their worn clothes are in the picture already, so the colours only tell two with the same body apart
const HAIR={33:0x77736c,35:0x2a2624,36:0x9a9184},TINTS=[0xffffff,0xe2d8c6,0xc9d2da,0xd6c8c4,0xb9beae]
function dress(h){let c=n=>new T.Color(n);h.dye=[c(0xffffff),c(any(TINTS)),c(any(TINTS)),c(0xffffff),c(HAIR[h.look]||0x211c18),c(0xffffff),c(any(TINTS))]}
// h.trip holds how it goes with him. t: how long he has been about. lost: too far gone. mood: how near he is to losing his
// temper. base: where he hangs about. blind: seconds since he saw the player. shut: how often he found nowhere to go.
// whim: what he is doing on the way to the player. due: when he comes to help. fidget: what his hands do
let him=null,wait=chance(...FIRST),tried=0
const theirs=()=>him?[him,...locals]:locals
const mob=()=>theirs().filter(h=>h.angry&&!h.brawl?.out)

function sees(x,y,z,X,Y,Z){let n=Math.ceil(hypot(X-x,Y-y,Z-z)/.35);for(let i=1;i<n-1;i++){let k=i/n;if(onfoot.solidAt(x+(X-x)*k,z+(Z-z)*k,y+(Y-y)*k))return false}return true}
const height=h=>h.up??gnd(h.x,h.z)
const eyeToEye=h=>sees(h.x,height(h)+1.6,h.z,cam.position.x,cam.position.y,cam.position.z)
function hidden(h){
 let dx=h.x-cam.position.x,dz=h.z-cam.position.z,d=hypot(dx,dz);cam.getWorldDirection(look)
 return d>90||d>12&&dx*look.x+dz*look.z<0||d>16&&!eyeToEye(h)}
const calm=()=>walk&&!intro&&!arriving&&!mall?.mission&&fight.free()&&hero.grounded&&!CITY.glide?.flying&&!trouble()&&!locals.length&&CITY.patrol.idle()&&CITY.danger.state().phase==='idle'
 &&Math.abs(hero.y-gnd(person.x,person.z))<.6&&roadAt(person.x,person.z)[0]<40
// On the railway or right beside it, or on a platform
const TRACK=9
let lines=null
function byRails(x,z){
 lines??=CITY.rails.tracks.map(([,p])=>{let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);return {p,x0:Math.min(...xs)-TRACK,x1:Math.max(...xs)+TRACK,z0:Math.min(...zs)-TRACK,z1:Math.max(...zs)+TRACK}})
 return lines.some(l=>x>l.x0&&x<l.x1&&z>l.z0&&z<l.z1&&l.p.some(([a,b],i)=>{
  if(!i)return false
  let u=l.p[i-1][0]-a,w=l.p[i-1][1]-b,t=clamp(((x-a)*u+(z-b)*w)/(u*u+w*w||1),0,1);return hypot(a+t*u-x,b+t*w-z)<TRACK}))||CITY.rails.platforms.some(p=>inside(x,z,p))}
const pavement=(x,z)=>offRoad(x,z)&&openGround(x,z)&&!fight.blocked(x,z),ground=(x,z)=>pavement(x,z)&&!deckAt(x,z,1e9)&&!byRails(x,z)
// whether anybody is in a fight or running from one. The ones under the bridges don't count as long as they are calm
const trouble=()=>{for(let h of fight.brawlers)if(!h.local||h.angry||h.brawl.out)return true;return false}
// Somebody on a bad trip, at this place
function make(x,z,r){
 let h=CITY.carjack.someone(x,z);folkDeck.push(someBody());dressWalker(h);h.jacker=false // with the hair that goes with the body
 if(h.look>=30){dress(h);h.girth=chance(.97,1.03)}
 else{h.dye[1]=new T.Color(any([0x6d6a5c,0x4b5560,0x7c4a40,0x8f8a7c,0x3d4a3e,0x5a4a60,0xa39a86]));h.dye[2]=new T.Color(any([0x3a3f46,0x57534a,0x2f3540]));h.girth=.86}
 h.grit=Math.random()<.5?4:5;h.combos=1;h.stoop=.06;h.arms=1.5;h.tikkop=true;h.manner=eyes;h.r=r;people.push(h)
 h.trip={t:0,lost:Math.random()<GONE,sees:chance(...SEES),takes:chance(...TAKES),mood:0,stage:0,base:[x,z],pause:0,blind:0,shut:0,later:0,due:0,seen:false,gone:false}
 Object.assign(fight.involve(h,false,'tikkop'),{act:'still',wait:0});return h}
function appear(){
 for(let n=0;n<24;n++){
  let r=Math.random()*2*PI,d=chance(18,42),x=person.x+d*sin(r),z=person.z+d*cos(r)
  if(!ground(x,z)||Math.abs(gnd(x,z)-hero.y)>3||!hidden({x,z}))continue
  him=make(x,z,r+PI);return}}
function away(h){let {seen}=h.trip;if(h===him)him=null;else locals.splice(locals.indexOf(h),1);after.delete(h);climbers.rest(h);if(h.brawl){h.homeX=h.x;h.homeZ=h.z;fight.release(h)}moveAway(h);if(!h.local)wait=seen?chance(...AGAIN):45} // one whom nobody saw doesn't count

// His head: on the player once he has noticed, and otherwise never still for long
const eyes={bones(h){
 if(h.rag||h.tossed||h.brawl?.lay||h.brawl?.rise)return
 let yaw_=h.yaw??h.r,on=h.trip.stage||h.angry,p=h.q[2],to=on?Math.atan2(cam.position.x-h.x,cam.position.z-h.z)-yaw_:(h.gaze??yaw_)-yaw_+.25*sin(clock*7)*sin(clock*2.3)
 to=clamp(Math.atan2(sin(to),cos(to)),-1.1,1.1)
 let nod=on?clamp(Math.atan2(p.y+height(h)-cam.position.y,hypot(cam.position.x-h.x,cam.position.z-h.z)),-.7,.7):.12+.4*(h.trip.hand==='head'?h.trip.held:0)
 fRot[2].setFromAxisAngle(upVector,yaw_+to).multiply(tilt.setFromAxisAngle(xAxis,nod))}},tilt=new T.Quaternion()
// His hands, which are never still either. For each: how far to its own side from the middle of the shoulders, up and forward,
// and where the elbow points. The left one, then the right one
const HANDS={
 scratch:[[.12,-.36,.24],[.7,-1,-.1],[-.12,-.31,.27],[.9,-.6,.1]], // at the other arm
 head:[[.075,.22,.03],[1,.1,.5],[.075,.22,.03],[1,.1,.5]],
 talk:[null,null,[.2,-.1,.42],[.7,-1,0]], // to nobody
 hug:[[-.1,-.22,.2],[1,-.7,.1],[-.08,-.17,.24],[1,-.7,.1]],
 come:[[.44,.02,.34],[.6,-1,-.3],[.44,.02,.34],[.6,-1,-.3]]} // both arms out: what do you want?
const hand=new T.Vector3(),elbow=new T.Vector3()
function hands(h,dt,want){
 let o=h.trip,k=h.scale||1,{q,body:B}=h,u=sin(h.yaw),w=cos(h.yaw)
 if(want!==o.hand){o.held=Math.max(0,(o.held||0)-dt*5);if(!o.held)o.hand=want}else o.held=Math.min(1,(o.held||0)+dt*4)
 let g=HANDS[o.hand],m=o.held*o.held*(3-2*o.held);if(!g||!m)return
 for(let n of [0,1]){let at=g[n*2],out=g[n*2+1],side=n?1:-1,j=n?12:9;if(!at)continue
  let [x,y,z]=at
  if(o.hand==='scratch'){if(n){let r=.045*sin(clock*19);x+=r;y-=r*.5}}
  else if(o.hand==='head')x+=.02*sin(clock*5+n);else if(o.hand==='talk'){y+=.09*sin(clock*8);z+=.05*sin(clock*5.3)}
  else if(o.hand==='hug')y+=.012*sin(clock*6);else if(o.hand==='come'){y+=.17*Math.max(-.6,sin(clock*8.5+n*.5));z+=.06*sin(clock*8.5)}
  let a=side*x*k,f=z*k;hand.set(q[1].x+w*a+u*f,q[1].y+(y-.03)*k,q[1].z-u*a+w*f).lerp(q[j+2],1-m);elbow.set(w*side*out[0]+u*out[2],out[1],-u*side*out[0]+w*out[2])
  fight.reach(q,j,hand.clone(),elbow.clone(),B?B.upper*k:.28*k,B?B.fore*k:.25*k)}}
// As long as he is calm. Afterwards chase() has him moved by move() above
function drift(h,dt){fight.live(h,dt);let b=h.brawl;if(b&&!h.rag&&!b.rise&&!b.lay&&!b.out)hands(h,dt,b.act==='still'&&!h.trip.stage?h.trip.fidget?.kind||'':'')}

// Up and down a bit of pavement, in fits and starts, now slow and now nearly at a run
function wander(h,dt){
 let b=h.brawl,d=far(h),o=h.trip,{base,gone}=o
 if(b.act==='still'){
  if((o.pause-=dt)>0){h.twitch=(h.twitch||0)-dt;if(h.twitch<0){h.twitch=chance(.25,1.1);h.gaze=h.r+chance(-1.2,1.2)}
   if(!o.fidget||clock>o.fidget.until)o.fidget={kind:any(['','scratch','scratch','head','talk','talk','hug']),until:clock+chance(1.2,3.6)}
   h.r+=Math.atan2(sin(h.gaze-h.r),cos(h.gaze-h.r))*(1-Math.exp(-dt*9));return}
  let dx=person.x-base[0],dz=person.z-base[1],l=hypot(dx,dz)||1;if(l>11&&!gone&&!h.local){base[0]+=dx/l*Math.min(6,l-11);base[1]+=dz/l*Math.min(6,l-11)} // keeps to the player's bit of street
  for(let n=0;n<8;n++){
   let r=Math.random()*2*PI,s=chance(2,8),x=base[0]+s*sin(r),z=base[1]+s*cos(r);if(gone){let k=chance(.7,1.3);x=h.x-dx/l*9*k+chance(-4,4);z=h.z-dz/l*9*k+chance(-4,4)}
   if(!(h.local?stays(h,x,z):ground(x,z))||!gone&&hypot(x-person.x,z-person.z)<3.5||clearPath(h.x,h.z,x,z,.3)<1&&d<60)continue
   b.act='go';b.t=0;b.goal=[x,z];b.pace=Math.random()<.35?chance(2.8,4):chance(1.1,1.9);return}
  o.pause=.5;if(!o.seen&&++o.shut>12)o.gone=true;return}
 if(hypot(b.goal[0]-h.x,b.goal[1]-h.z)<.5||b.t>7){b.act='still';h.gaze=h.r;o.fidget=null;o.pause=Math.random()<.4?.2:chance(.8,h.local?6:3)}}
// How long the player has been looking straight at him
function watched(h){
 let d=far(h);if(!walk||d>CLOSE||h.rag)return false
 cam.getWorldDirection(look);let y=height(h)+1.35*h.scale,u=h.x-cam.position.x,v=y-cam.position.y,w=h.z-cam.position.z,l=hypot(u,v,w)||1
 v=clamp(look.y*l,v-.75,v+.4) // anywhere from his knees to his hair
 l=hypot(u,v,w)||1;return (u*look.x+v*look.y+w*look.z)/l>Math.min(CONE,1-.5*(.35/l)**2)&&eyeToEye(h)}
// Somebody on foot comes near. Four in five need no reason: they look, think about it and come. A stare is a reason for all of them
function bothered(h,dt){
 let b=h.brawl,o=h.trip,on=watched(h)
 if((o.lookT=(o.lookT||0)-dt)<=0){o.lookT=.2;o.near=!o.lost&&walk&&clock>o.later&&far(h)<o.sees&&Math.abs(hero.y-height(h))<3&&eyeToEye(h)}
 let up=Math.max(on?1/STARE:0,o.near?1/o.takes:0),peace=clock<truce||mob().length>0 // while others are at it, rage() decides who helps them
 o.mood=clamp(o.mood+dt*(up||-.45),0,peace?.6:1)
 let {mood,stage}=o
 if(mood>.3&&stage<1){stage=o.stage=1;b.act='still';b.arm=0} // he has noticed, and stares back
 if(!stage)return false
 let r=Math.atan2(person.x-h.x,person.z-h.z);h.r+=Math.atan2(sin(r-h.r),cos(r-h.r))*(1-Math.exp(-dt*9));b.act='still'
 if(mood>.62&&stage<2){stage=o.stage=2;if(on||o.takes>.9)says(h,on?'stare':'come')}
 if(mood>=1){
  if(!on&&Math.random()<.2){o.later=clock+chance(2,7);o.mood=.2} // or not yet
  else{rage(h,'He is coming for you! Fight him off, or get away');return true}}
 if(!mood){o.stage=0;o.pause=.4;h.gaze=h.r;o.takes=chance(...TAKES)}
 return true}
function says(h,words){impactSound('land',3,h);CITY.tempers?.shout(h,words)}
// He goes for the player. The others who hang about there come along, each in their own time, but seldom all of them
function rage(h,why){
 let b=h.brawl,o=h.trip,first=!mob().length;h.angry=true;h.jacker=true;if(h.move===drift)h.move=null;b.fights=true;b.hp=b.hp0=Math.min(b.hp,h.grit);b.pace=PACE;fight.draws(h);o.blind=0;o.due=0;o.whim=null;o.off=false;h.lostHim=false
 if(b.act==='go'||b.act==='still'||b.act==='flee'){b.act='square';b.t=0;b.wait=0;b.cool=chance(.1,.4)}
 if(first){
  if(why)CITY.response.tell(why)
  for(let q of theirs())if(q!==h&&!q.angry&&!q.trip.lost&&!q.brawl?.out&&hypot(q.x-h.x,q.z-h.z)<JOIN&&Math.random()<JOINS)q.trip.due=clock+chance(...LATER)}
 else{says(h,'come');fight.gang?.(mob(),{nerve:.5})}} // when one of them goes down, each of the others stays or runs
// On the way to the player nobody can tell what he does next, and it is seldom the same twice running.
// rush: flat out at them. stop: he stands there, shouts and throws his arms about. creep: a few slow steps, and then all at once.
// round: past them at a distance, to come from behind. off: away again, as if he had had enough. fight: whatever city/combat.js makes of it
const WHIMS={rush:[1.4,3],stop:[.6,1.6],creep:[.7,1.8],round:[1.2,2.4],off:[.7,1.5],fight:[.8,1.8]}
function start(h,kind){
 let b=h.brawl,o=h.trip;o.whim={kind,until:clock+chance(...WHIMS[kind]),side:Math.random()<.5?-1:1,wide:chance(3.4,4.8)};o.did=kind;o.off=false
 if(kind==='stop'&&Math.random()<.7)says(h,'come')
 b.pace=kind==='rush'?RUN:kind==='creep'?chance(1.2,1.9):kind==='round'?chance(4.6,6):kind==='off'?chance(3.4,4.8):PACE}
// Before city/climbers.js moves him
function approach(h,dt){
 let b=h.brawl,o=h.trip;if(!h.angry||!b.fights||h.scaling||h.climb||h.descends||h.rag||b.rise||b.lay||!(b.act==='square'||b.act==='go'||b.act==='still'&&o.whim))return
 let dx=person.x-h.x,dz=person.z-h.z,d=hypot(dx,dz)||1,quick=hypot(vx,vz)>2.6,flees=(vx*dx+vz*dz)/d>2,many=mob().length>1
 let own=()=>{o.whim=null;b.pace=PACE;if(b.act!=='square'){b.act='square';b.t=0;b.wait=0;b.cool=Math.min(b.cool,Math.random()<.5?0:.3)}}
 // Up a wall, round a corner or after the car: city/climbers.js and city/combat.js see to that
 if(!walk||Math.abs(hero.y-height(h))>1.1||o.blind>.6||d>24||h.shut>1.5||goal(h,'square'))return own()
 if(quick&&d<1.15&&clock>(h.shoveAt||0)&&!hero.slide&&!hero.tuck){ // he runs into the back of the player
  h.shoveAt=clock+2.6;fight.hurt(.07);impactSound('punch',7,person);hero.jolt=1.6;hero.roll+=(Math.random()-.5)*.3;vx*=.3;vz*=.3}
 let w=o.whim;if(w&&(clock>w.until||w.kind==='rush'&&d<1.5||w.kind==='creep'&&d<2||w.kind==='off'&&d>9)){let was=w.kind;w=null;own();if(was==='creep'&&d>1.5){start(h,'rush');w=o.whim}}
 if(!w){
  if(o.off){if(b.act!=='square')return;start(h,'off')}
  else if(d<(many?4:2.8))return own()
  else if(flees)start(h,'rush')
  else{let ways={rush:3,stop:d>3.4?1.7:.4,creep:d>4?1:0,round:many?3:1.3,fight:d<6?2:.4};if(o.did!=='rush')ways[o.did]=0
   let l=Object.keys(ways),n=Math.random()*l.reduce((t,k)=>t+ways[k],0);start(h,l.find(k=>(n-=ways[k])<0)||'rush')}
  w=o.whim}
 if(flees&&w.kind!=='rush'&&w.kind!=='fight'){start(h,'rush');w=o.whim}
 if(w.kind==='fight'){if(b.act!=='square'){b.act='square';b.t=0}return}
 if(w.kind==='stop'){b.act='still';h.r+=Math.atan2(sin(Math.atan2(dx,dz)-h.r),cos(Math.atan2(dx,dz)-h.r))*(1-Math.exp(-dt*11));return}
 if(b.act!=='go'){b.act='go';b.t=0}
 if(w.kind==='round'){let at=Math.atan2(-dx,-dz)+w.side*.7;b.goal=[person.x+w.wide*sin(at),person.z+w.wide*cos(at)]}
 else if(w.kind==='off')b.goal=[h.x-dx/d*4+dz/d*w.side*2,h.z-dz/d*4-dx/d*w.side*2]
 else b.goal=[person.x+vx*.12,person.z+vz*.12]}
function hunt(h,dt){
 let b=h.brawl,d=far(h),o=h.trip
 if(b.act==='strike'&&!h.struck){h.struck=true;fight.alarm(h.x,h.z,true)}
 // after a blow, his own or the player's, he may back off for a moment
 if(b.act==='recover'&&o.was==='strike'&&Math.random()<.25||b.hp<o.hp&&Math.random()<.3)o.off=true
 o.was=b.act;o.hp=b.hp
 if(b.out||h.descends)return
 if(fight.state().out){calmed(h);b.act='still';o.pause=chance(1,3);h.gaze=h.r;return}
 if((h.lookT=(h.lookT||0)-dt)<=0){h.lookT=.2;let on=walk&&d<48&&(d<2.5&&Math.abs(hero.y-height(h))<3||eyeToEye(h));if(on){o.blind=0;h.lostHim=false}else o.blind+=.2}
 if(o.blind>VIEW&&!h.climb&&!h.lostHim){h.lostHim=true;if(isUp(h)){calmed(h);down(h)}}} // on the ground city/combat.js follows the player's trail, for h.brawl.keen seconds
function calmed(h){let b=h.brawl,o=h.trip;h.angry=h.jacker=b.fights=false;b.gang=null;o.mood=o.stage=0;o.whim=null;b.hp0=b.hp;if(!h.local)o.gone=true}
let busy=false
function tikkop(dt){
 people_();for(let h of [...locals])live(h,dt)
 let n=mob().length;if(busy&&!n)truce=clock+chance(...TRUCE);busy=n>0
 if(him)return live(him,dt)
 if(!walk)return;if((wait-=dt)<=0&&(tried-=dt)<=0){tried=.5;if(calm())appear()}}
function live(h,dt){
 let b=h.brawl,o=h.trip;o.t+=dt;if(!b||!people.includes(h))return away(h)
 if(h.local){if(outside(h))return away(h)}
 else{
  let out=hidden(h);if(!out&&far(h)<40)o.seen=true
  if(o.t>STAY&&!h.angry)o.gone=true
  if(out&&!h.climb&&(o.gone&&far(h)>14||b.out&&b.t>4||far(h)>80||!walk&&far(h)>30&&!h.angry||fight.state().out))return away(h)}
 if(b.out)return
 if(h.descends)return
 if(h.angry){if(b.act==='leave'){calmed(h);b.act='still';o.pause=1;h.gaze=h.r;return}return hunt(h,dt)}
 if(!h.move)h.move=drift
 if(b.act!=='go'&&b.act!=='still'||b.hp<b.hp0){if(h.rag||b.rise||b.lay)return;return rage(h,'Now you have made him angry')} // the player was first
 if(o.due&&clock>o.due){o.due=0;if(walk&&mob().length&&mob().length<CREW&&far(h)<JOIN+10)return rage(h)}
 if(!bothered(h,dt))wander(h,dt)}

// ---------------------------------------------------------------- under the bridges
// A few of them live on the open ground under the two bridges over the station end of Strand Street, so whoever comes there
// always finds some. Each keeps to a few metres of his own, near enough to the others to come and help. The railway and the
// street run under both bridges too, so places() leaves out the tracks, the platforms, the road and the strip between its two
// halves. They come and go where the player can't see it.
// at: the middle of that ground. round: how far it goes. most: how many of them there are at once.
// home: where the others live, x, z and how far round it he keeps away (city/rough.js). knife: where one lies on the ground
const THERE=[{at:[4200,1112],round:34,most:2,home:[4201,1130.5,10]},{at:[4465,1182],round:66,most:3,home:[4459.5,1213.5,12],knife:[4462,1197]}]
const STEP=3,KERB=1.5 // metres from one possible place to the next, and from the road
const APART=6,TOGETHER=24,NEAR=112,NEXT=[20,45] // how far from one another at least and at most, from how near the player, and seconds after a knockout until somebody else comes
const locals=[]
let truce=0
const you=()=>walk?person:pos
function places(s){ // once, the first time the player comes near: a few milliseconds
 let [X,Z]=s.at,n=Math.ceil(s.round/STEP);s.next=0;s.spots=[];s.ground=new Set()
 for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
  let x=X+i*STEP,z=Z+j*STEP,d=hypot(x-X,z-Z)<=s.round&&hypot(x-s.home[0],z-s.home[1])>s.home[2]&&deckAt(x,z,1e9)
  if(d&&d.h>3&&!CITY.land.decks[d.s.n][4]?.own&&roadAt(x,z)[0]>KERB&&openGround(x,z)&&fitsUnder(x,z,2.5,.4)&&!CITY.median(x,z)&&!byRails(x,z)){s.spots.push([x,z]);s.ground.add(cellKey(i,j))}}}
const under=(s,x,z)=>s.ground.has(cellKey(Math.round((x-s.at[0])/STEP),Math.round((z-s.at[1])/STEP)))
// Is x, z on his ground, and all the way there? One whom a fight has led away only has to get back to it
const stays=(h,x,z)=>under(h.site,x,z)&&pavement(x,z)&&(!under(h.site,h.x,h.z)||[.2,.4,.6,.8].every(k=>under(h.site,h.x+(x-h.x)*k,h.z+(z-h.z)*k)))
function outside(h){ // gone, or due to go
 let b=h.brawl,p=you(),d=hypot(h.x-p.x,h.z-p.z);if(d>NEAR+4)return true
 if(h.climb||!b.out&&!h.angry&&hypot(h.x-h.trip.base[0],h.z-h.trip.base[1])<20||(h.trip.look=(h.trip.look||0)-1)>0)return false
 h.trip.look=15;return !(h.angry&&!b.out||b.out&&b.t<4||!hidden(h))}
// An Okapi on the ground among them (city/weapons.js). Once it has been taken, the next is there after the player has been away
function lay(s){
 let {weapons}=CITY
 if(s.laid)return
 s.laid=true
 if(weapons.lying.some(l=>l.o===s.blade))return
 let [x,z]=s.knife;s.blade=weapons.make('knife')
 weapons.loose(s.blade,look.set(x,gnd(x,z)+.05,z),new T.Quaternion(),[0,0,0])}
function people_(){
 if(mall?.on)for(let s of THERE)s.laid=false // whatever lay outside is cleared away indoors
 if(intro||arriving||mall?.on||mall?.mission)return
 let p=you()
 for(let s of THERE){
  if(hypot(s.at[0]-p.x,s.at[1]-p.z)>s.round+NEAR){s.laid=false;continue}
  if(!s.spots)places(s)
  if(s.knife)lay(s)
  let here=locals.filter(h=>h.site===s);for(let h of here)if(h.brawl?.out&&!h.trip.floored){h.trip.floored=true;s.next=clock+chance(...NEXT)}
  if(!s.spots.length||clock<s.next||here.filter(h=>!h.brawl?.out).length>=s.most||here.length>s.most+2)continue
  for(let n=0;n<20;n++){
   let [x,z]=any(s.spots)
   if(hypot(x-p.x,z-p.z)>NEAR||here.length&&!here.some(h=>hypot(h.trip.base[0]-x,h.trip.base[1]-z)<TOGETHER)||locals.some(h=>hypot(h.x-x,h.z-z)<APART||hypot(h.trip.base[0]-x,h.trip.base[1]-z)<APART)||fight.blocked(x,z)||!hidden({x,z}))continue
   let h=make(x,z,Math.random()*2*PI);h.local=true;h.site=s;h.trip.pause=chance(0,4);h.gaze=h.r;locals.push(h);break}}}

function step(dt){if(!dt)return;clock+=dt;tikkop(dt);chase(dt)}
return {step,stamp,kicks,dress,climbs,FAT,now(){wait=tried=0},trouble,locals,get tikkop(){return him||locals.find(h=>h.angry)},state:()=>({wait,...him?.trip,after:after.size})}})()
