// Muggers. Once in a while somebody on the street walks straight up to the player and starts a fight. The player sees
// them come and can run, hit first or fight. From the first blow on it is a fight like any other, in city/combat.js.
//
// EVERY is the one number to change: how many minutes on foot pass between two of them, on average. To see one without
// the wait, open the browser's console, get out of the car and type CITY.mugging.now().
CITY.mugging=(()=>{
const EVERY=60
const NIGHT=1.5 // so many times as likely when it is dark
const REST=5 // and never within so many minutes of the last one
const WARN=13,START=5 // metres away: a warning, and the moment they go for the player
const NEAR=9,FAR=32 // how far off somebody may be when they make up their mind
const {hero}=onfoot,fight=CITY.combat,chance=(a,b)=>a+Math.random()*(b-a),look=new T.Vector3()
const past=new Map() // those it is over for, and whether they came for this only
let due=false,phase='idle',h=null,fresh=false,t=0,tried=0,looked=0,rest=0,warned=false

const far=o=>hypot(o.x-person.x,o.z-person.z)
const reachable=(x,z)=>!deckAt(x,z,1e9)&&Math.abs(gnd(x,z)-hero.y)<3&&clearPath(x,z,person.x,person.z,.3)===1
// a quiet moment in a street: not on a wall or a roof, in a fight, under a wing or out on the mountain
const calm=()=>walk&&!intro&&!arriving&&fight.free()&&hero.grounded&&!CITY.glide?.flying&&!fight.brawlers.size&&CITY.response.state().phase==='idle'
 &&Math.abs(hero.y-gnd(person.x,person.z))<.6&&roadAt(person.x,person.z)[0]<40

// Anybody out walking may be the one, each as likely as the next. Left out are people with a part of their own, those who
// sit or lie down, and the woman in a headscarf, number 10, so that nobody's religious dress is made to stand for crime.
function passer(){
 cam.getWorldDirection(look)
 let list=people.filter(o=>{
  if(!o.path||o.look===10||o.brawl||o.rag||o.hit||o.rest||o.idle||o.tough||o.guard||o.crew||o.manner||o.up)return false
  let d=far(o);return d>NEAR&&d<FAR&&(o.x-person.x)*look.x+(o.z-person.z)*look.z>.3*d}) // in view, so that they can be seen coming
 while(list.length){let [o]=list.splice(Math.floor(Math.random()*list.length),1);if(reachable(o.x,o.z))return o}
 return null}
// Nobody about, as at night: someone comes from out of sight
function newcomer(){
 cam.getWorldDirection(look)
 for(let n=0;n<14;n++){
  let r=Math.random()*2*PI,d=chance(18,FAR),u=sin(r),w=cos(r),x=person.x+d*u,z=person.z+d*w
  if(u*look.x+w*look.z>-.1||fight.blocked(x,z)||!reachable(x,z))continue
  let o=CITY.carjack.someone(x,z);o.r=r+PI;people.push(o);return o}
 return null}
function begin(){
 h=passer();fresh=false
 if(!h&&++looked>8){h=newcomer();fresh=!!h} // first some seconds of waiting for a passer-by
 if(!h)return
 h.jacker=true // they started it, so nobody calls the armed response and nobody takes their side
 Object.assign(fight.involve(h,true),{act:'go',wait:0,goal:[person.x,person.z]})
 h.pace0=h.brawl.pace;h.stride=chance(1.9,2.3);phase='coming';t=looked=0;warned=false}
function coming(dt){
 let b=h.brawl,d=far(h);t+=dt
 if(b.act!=='go')return start() // the player was first
 if(!walk||CITY.glide?.flying||t>30||d>FAR+12){ // gone, or no way to get there. If nobody noticed, somebody else tries later
  Object.assign(b,{act:'leave',t:0,fights:false});if(!warned)due=true;return over()}
 b.goal=[person.x,person.z];b.pace=clamp(1.3*hypot(vx,vz),h.stride,4) // keeps up with someone out for a walk, not with a runner
 if(!warned&&d<WARN){
  warned=true;let behind=(person.x-h.x)*sin(yaw)+(person.z-h.z)*cos(yaw)<.3*d
  CITY.response.tell(behind?'Someone is coming up behind you':'Someone is coming straight at you')}
 if(d<START&&clearPath(h.x,h.z,person.x,person.z,.2)===1){Object.assign(b,{act:'square',t:0,cool:chance(.5,1)});start()}}
function start(){
 h.brawl.pace=h.pace0;phase='fight';t=0
 CITY.response.tell('You are being mugged! Fight back, or run (Shift)')}
function fighting(){
 let b=h.brawl
 if(b.act==='strike'&&!h.struck){h.struck=true;fight.alarm(h.x,h.z,true)} // people nearby see it
 if(!b.fights||b.out||b.act==='leave')over()}
function over(){if(h)past.set(h,fresh);h=null;phase='idle';rest=REST*60}
// A passer-by goes back to their route. Someone who came for this only is gone once out of sight.
function tidy(){
 for(let [o,extra] of past){
  if(o.brawl){if(extra){o.homeX=o.x;o.homeZ=o.z}continue}
  past.delete(o);o.struck=false;if(extra)moveAway(o);else o.jacker=false}}

function step(dt){
 tidy()
 if(!dt)return
 if(h&&!h.brawl)over() // released: the player was knocked out, or is far away
 if(phase==='coming')return coming(dt)
 if(phase==='fight')return fighting()
 if(!walk)return
 rest-=dt
 if(!due&&rest<=0&&Math.random()<dt/(EVERY*60)*(1+(NIGHT-1)*night))due=true
 if(due&&(tried-=dt)<=0){tried=.5;if(calm()){begin();if(h)due=false}}}
return {step,now(){due=true;tried=rest=0},state:()=>({phase,due,h,fresh,t,past:past.size})}})()
