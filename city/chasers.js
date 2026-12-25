// Who climbs after the player, and the tikkop.
//
// Most people stay on the ground: they go round, throw stones (city/combat.js) or give up. Up drainpipes, over walls and
// onto roofs come only the skollies who mug and hijack (h.jacker), minibus drivers who aren't fat (h.girth, set in
// city/riders.js) and the tikkop. The two armed guards have their own rules in city/response.js. The climbing itself is
// in city/climbers.js.
//
// The tikkop is somebody on a bad trip. He runs and climbs faster than the player, but a blow or two floors him. He minds
// his own business until somebody stares at him. There is never more than one, always alone, with a long pause after him.
// To see him without the wait, open the browser's console, get out of the car and type CITY.chasers.now().
CITY.chasers=(()=>{
const {hero}=onfoot,fight=CITY.combat,{climbers}=CITY,chance=(a,b)=>a+Math.random()*(b-a),look=new T.Vector3()
const FAT=1.12 // h.girth from which somebody is too heavy to climb
const RATE={tikkop:3.5,jacker:2.2,driver:1.9} // metres of wall a second. The player does 2 to 2.5
const TIRED=9 // seconds without getting any nearer
const climbs=h=>!!h.tikkop||!!h.jacker||h.driver&&!(h.girth>=FAT)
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
 if(h.tikkop)sprint(h,dt)
 climbers.move(h,dt,goal,h=>Math.min(h.brawl.pace,h.tikkop?6:4.2))}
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
  if(!after.size&&CITY.response.state().phase!=='out')climbers.forget()
  after.add(h);h.move=move;h.rate=RATE[h.tikkop?'tikkop':h.jacker?'jacker':'driver'];h.quit=h.misses=h.stuck=0;h.near=1e9;h.descends=false}
 for(let h of after){
  if(!h.brawl||!people.includes(h)){after.delete(h);climbers.rest(h);h.move=null;h.climbs=h.descends=false;continue} // it is over
  tend(h,dt)}
 if(after.size&&CITY.response.state().phase!=='out')climbers.think([...after].some(h=>h.scaling&&!h.way)?4:2.5)}

// F, for a player who hangs on a wall or a pipe: a foot in the face of whoever comes up right underneath
let stamped=-9
function stamp(){
 if(!climbers.holding()||clock-stamped<.55)return false
 let best=null,near=1.15;for(let h of people){let dy=hero.y-(h.up??1e9),d=far(h);if(h.climb&&!h.rag&&h.brawl&&dy>.5&&dy<2.35&&d<near){near=d;best=h}}
 stamped=clock;hero.jolt=-1.3;impactSound('jump',3,person);if(!best)return true
 let n=hero.wall||hero.grip,x=n?.nx??0,z=n?.nz??1;fight.land(best,x,z,'slam');return true}

// ---------------------------------------------------------------- the tikkop
const FIRST=[90,240],AGAIN=[300,660] // seconds on foot until the first one, and from one to the next
const STAY=110 // how long he hangs about, if nobody gives him a reason to stay
const RUN=7.7,STARE=1.5,CLOSE=10,CONE=.985 // his speed; how long a look he puts up with, from how near and how straight
const VIEW=5 // seconds out of his sight until he has lost the player
fight.STYLES.tikkop={guard:.03,slip:.26,feint:.3,double:.55,moves:{jab:3,hook:4,heavy:1,kick:1,charge:4},ring:1.5,rest:[.15,1.1],flank:.9,nerve:0,lively:2.1,steady:.1}
// Any man, dark or fair: which body, and how its skin is tinted, from the darkest to the lightest it is given
const FACES=[[0,[1.02,.98,.95],[1.75,1.6,1.5]],[1,[.62,.56,.52],[1,1,1]],[2,[.55,.42,.34],[1,1,1]],[3,[.66,.6,.56],[1.12,1.06,1]],[4,[1,.96,.93],[1.7,1.55,1.42]],[5,[.55,.42,.34],[1,1,1]]]
let him=null,wait=chance(...FIRST),tried=0,t=0,seen=false,mood=0,stage=0,base=null,pause=0,blind=0,gone=false,shut_=0 // shut_: how often he found nowhere to go
const any=a=>a[Math.floor(Math.random()*a.length)]

function sees(x,y,z,X,Y,Z){let n=Math.ceil(hypot(X-x,Y-y,Z-z)/.35);for(let i=1;i<n-1;i++){let k=i/n;if(onfoot.solidAt(x+(X-x)*k,z+(Z-z)*k,y+(Y-y)*k))return false}return true}
const height=h=>h.up??gnd(h.x,h.z)
const eyeToEye=h=>sees(h.x,height(h)+1.6,h.z,cam.position.x,cam.position.y,cam.position.z)
function hidden(h){
 let dx=h.x-cam.position.x,dz=h.z-cam.position.z,d=hypot(dx,dz);cam.getWorldDirection(look)
 return d>90||d>12&&dx*look.x+dz*look.z<0||d>16&&!eyeToEye(h)}
const calm=()=>walk&&!intro&&!arriving&&!mall?.mission&&fight.free()&&hero.grounded&&!CITY.glide?.flying&&!fight.brawlers.size&&CITY.response.state().phase==='idle'&&CITY.mugging.state().phase==='idle'
 &&Math.abs(hero.y-gnd(person.x,person.z))<.6&&roadAt(person.x,person.z)[0]<40
const ground=(x,z)=>offRoad(x,z)&&openGround(x,z)&&!fight.blocked(x,z)&&!deckAt(x,z,1e9)
function appear(){
 for(let n=0;n<24;n++){
  let r=Math.random()*2*PI,d=chance(18,42),x=person.x+d*sin(r),z=person.z+d*cos(r)
  if(!ground(x,z)||Math.abs(gnd(x,z)-hero.y)>3||!hidden({x,z}))continue
  let h=CITY.carjack.someone(x,z),[body,dark,light]=any(FACES),k=Math.random();h.look=body;h.body=null;h.jacker=false
  h.dye[0]=new T.Color(...dark.map((v,i)=>v+(light[i]-v)*k));h.dye[1]=new T.Color(any([0x6d6a5c,0x4b5560,0x7c4a40,0x8f8a7c,0x3d4a3e,0x5a4a60,0xa39a86]));h.dye[2]=new T.Color(any([0x3a3f46,0x57534a,0x2f3540]))
  h.girth=.86;h.grit=2;h.stoop=.06;h.arms=1.5;h.tikkop=true;h.manner=eyes;h.r=r+PI;people.push(h)
  Object.assign(fight.involve(h,false,'tikkop'),{act:'still',wait:0})
  him=h;base=[x,z];t=mood=stage=pause=blind=shut_=0;seen=gone=false;return}}
function away(){if(!him)return;let h=him;him=null;after.delete(h);climbers.rest(h);if(h.brawl){h.homeX=h.x;h.homeZ=h.z;fight.release(h)}moveAway(h);wait=seen?chance(...AGAIN):45} // one whom nobody saw doesn't count

// His head: on the player once he has noticed, and otherwise never still for long
const eyes={bones(h){
 if(h!==him||h.rag||h.tossed||h.brawl?.lay||h.brawl?.rise)return
 let yaw_=h.yaw??h.r,on=stage||h.angry,p=h.q[2],to=on?Math.atan2(cam.position.x-h.x,cam.position.z-h.z)-yaw_:(h.gaze??yaw_)-yaw_+.25*sin(clock*7)*sin(clock*2.3)
 to=clamp(Math.atan2(sin(to),cos(to)),-1.1,1.1)
 let nod=on?clamp(Math.atan2(p.y+height(h)-cam.position.y,hypot(cam.position.x-h.x,cam.position.z-h.z)),-.7,.7):.12
 fRot[2].setFromAxisAngle(upVector,yaw_+to).multiply(tilt.setFromAxisAngle(xAxis,nod))}},tilt=new T.Quaternion()

// Up and down a bit of pavement, in fits and starts, now slow and now nearly at a run
function wander(dt){
 let h=him,b=h.brawl,d=far(h)
 if(b.act==='still'){
  if((pause-=dt)>0){h.twitch=(h.twitch||0)-dt;if(h.twitch<0){h.twitch=chance(.25,1.1);h.gaze=h.r+chance(-1.2,1.2)}
   h.r+=Math.atan2(sin(h.gaze-h.r),cos(h.gaze-h.r))*(1-Math.exp(-dt*9));return}
  let dx=person.x-base[0],dz=person.z-base[1],l=hypot(dx,dz)||1;if(l>11&&!gone){base[0]+=dx/l*Math.min(6,l-11);base[1]+=dz/l*Math.min(6,l-11)} // keeps to the player's bit of street
  for(let n=0;n<8;n++){
   let r=Math.random()*2*PI,s=chance(2,8),x=base[0]+s*sin(r),z=base[1]+s*cos(r);if(gone){let k=chance(.7,1.3);x=h.x-dx/l*9*k+chance(-4,4);z=h.z-dz/l*9*k+chance(-4,4)}
   if(!ground(x,z)||!gone&&hypot(x-person.x,z-person.z)<3.5||clearPath(h.x,h.z,x,z,.3)<1&&d<60)continue
   b.act='go';b.t=0;b.goal=[x,z];b.pace=Math.random()<.35?chance(2.8,4):chance(1.1,1.9);return}
  pause=.5;if(!seen&&++shut_>12)gone=true;return}
 if(hypot(b.goal[0]-h.x,b.goal[1]-h.z)<.5||b.t>7){b.act='still';h.gaze=h.r;pause=Math.random()<.4?.2:chance(.8,3)}}
// How long the player has been looking straight at him
function watched(){
 let h=him,d=far(h);if(!walk||d>CLOSE||h.rag)return false
 cam.getWorldDirection(look);let y=height(h)+1.35*h.scale,u=h.x-cam.position.x,v=y-cam.position.y,w=h.z-cam.position.z,l=hypot(u,v,w)||1
 v=clamp(look.y*l,v-.75,v+.4) // anywhere from his knees to his hair
 l=hypot(u,v,w)||1;return (u*look.x+v*look.y+w*look.z)/l>Math.min(CONE,1-.5*(.35/l)**2)&&eyeToEye(h)}
function rage(why){
 let h=him,b=h.brawl;h.angry=true;h.jacker=true;b.fights=true;b.hp=b.hp0=Math.min(b.hp,h.grit);b.pace=RUN;blind=0;h.lostHim=false
 if(b.act==='go'||b.act==='still'||b.act==='flee'){b.act='square';b.t=0;b.wait=0;b.cool=chance(.1,.4)}
 h.last=[person.x,person.z];if(why)CITY.response.tell(why)}
function bothered(dt){
 let h=him,b=h.brawl,on=watched();mood=clamp(mood+dt*(on?1/STARE:-.45),0,1)
 if(mood>.3&&stage<1){stage=1;b.act='still';b.arm=0} // he has noticed, and stares back
 if(stage){
  let r=Math.atan2(person.x-h.x,person.z-h.z);h.r+=Math.atan2(sin(r-h.r),cos(r-h.r))*(1-Math.exp(-dt*9));b.act='still'
  if(mood>.62&&stage<2){stage=2;impactSound('land',3,h);CITY.response.tell('“Hey! Wat kyk jy? What are you looking at?”')}
  if(mood>=1){rage('He is coming for you! Hit him, knock him off or get out of his sight');return true}
  if(!mood){stage=0;pause=.4;h.gaze=h.r}
  return true}
 return false}
// Before city/climbers.js moves him: flat out at somebody who runs, and to where he last saw them
function sprint(h,dt){
 let b=h.brawl;if(!h.angry||h.scaling||h.climb||h.descends||h.rag||b.rise||b.lay||b.act!=='square'&&b.act!=='go'||!walk)return
 let d=far(h),level=Math.abs(hero.y-height(h))<1.1,lost=blind>.6
 let fast=hypot(vx,vz)>2.6,run=lost?hypot(h.last[0]-h.x,h.last[1]-h.z)>1.2:level&&(fast?d>.8:d>5)&&!(h.shut>1.5)&&!goal(h,'square')
 if(run){if(b.act!=='go'){b.act='go';b.t=0}b.goal=lost?h.last:[person.x+vx*.12,person.z+vz*.12]
  if(level&&!lost&&d<1.15&&fast&&clock>(h.shoveAt||0)&&!hero.slide&&!hero.tuck){ // he runs into the back of the player
   h.shoveAt=clock+2.6;fight.hurt(.07);impactSound('punch',7,person);hero.jolt=1.6;hero.roll+=(Math.random()-.5)*.3;vx*=.3;vz*=.3}}
 else if(b.act==='go'){b.act='square';b.t=0;b.wait=0;b.cool=Math.min(b.cool,.12)}}
function hunt(dt){
 let h=him,b=h.brawl,d=far(h)
 if(b.act==='strike'&&!h.struck){h.struck=true;fight.alarm(h.x,h.z,true)}
 if(b.out||h.descends)return
 if((h.lookT=(h.lookT||0)-dt)<=0){h.lookT=.2;let on=walk&&d<48&&(d<2.5&&Math.abs(hero.y-height(h))<3||eyeToEye(h));if(on){blind=0;h.last=[person.x,person.z];h.lostHim=false}else blind+=.2}
 if(blind>VIEW&&!h.climb){h.lostHim=true;if(!h.told){h.told=true;CITY.response.tell('He has lost you')}
  h.angry=h.jacker=false;b.fights=false;mood=stage=0;gone=true;if(isUp(h))down(h);else{b.act='still';pause=1.2;h.gaze=h.r;h.told=false}}}
function tikkop(dt){
 let h=him
 if(!h){if(!walk)return;if((wait-=dt)<=0&&(tried-=dt)<=0){tried=.5;if(calm())appear()}return}
 let b=h.brawl;t+=dt;if(!b||!people.includes(h))return away()
 let out=hidden(h);if(!out&&far(h)<40)seen=true
 if(t>STAY&&!h.angry)gone=true
 if(out&&!h.climb&&(gone&&far(h)>14||b.out&&b.t>4||far(h)>80||!walk&&far(h)>30||fight.state().out))return away()
 if(b.out)return
 if(h.descends)return
 if(h.angry){if(b.act==='leave'){h.angry=h.jacker=b.fights=false;gone=true;b.act='still';pause=1;h.gaze=h.r;mood=stage=0;return}return hunt(dt)}
 if(b.act!=='go'&&b.act!=='still'||b.hp<b.hp0){if(h.rag||b.rise||b.lay)return;return rage('Now you have made him angry')} // the player was first
 if(!bothered(dt))wander(dt)}

function step(dt){if(!dt)return;clock+=dt;tikkop(dt);chase(dt)}
return {step,stamp,climbs,FAT,now(){wait=tried=0},get tikkop(){return him},state:()=>({wait,mood,stage,seen,gone,blind,after:after.size})}})()
