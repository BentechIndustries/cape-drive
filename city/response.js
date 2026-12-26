// Armed response. Beat up too many people and somebody calls it in: a marked bakkie comes by road and two guards get
// out with batons. city/combat.js does the fighting and city/patrol.js the driving; this file counts the trouble and says
// what the two of them do outside. Knock out one of them, or take their bakkie, and the other phones the police (city/police.js),
// who come unless the player stops him. The police are the only help they call.
//
// The bakkie is the double cab of FLEET with a livery on top. Livery and uniforms are drawn here. The company's name
// stands in COMPANY and nowhere else.
CITY.response=(()=>{
const COMPANY='ADT',SERVICE='ARMED RESPONSE'
// Each person the player attacks may be the one that gets somebody to call. The chance is CHANCE for the first, twice
// that for the second in quick succession and so on, so the fourth makes it certain. After QUIET seconds without a
// blow one of them is forgotten every FORGET seconds; hitting the same person again within SAME seconds is no new one.
// Once the call has been made it stands: the guards keep at it until the player is knocked out, has knocked out both
// of them, or has got away.
const CHANCE=.25,MOST=5,QUIET=15,FORGET=30,SAME=60
const FAR_OUT=75 // how far from the bakkie the guards go after someone, in metres
const VAIN=3 // times they get out without coming near the player, who must be shut off from them
// They keep after a player who gets away: LOSE seconds out of their sight, then SEARCH seconds of looking through the
// streets round there. Only a lead of CLEAR metres shakes them off at once.
const LOSE=35,SEARCH=25,CLEAR=600
const LOST=20 // seconds without a guard on the same floor before the mall gives up looking
// How hard the two are to beat: the fewest blows it takes, with up to two more; how often one goes on with a swing when
// punched; and how long they wait between swings, where 1 is as long as anybody else.
const GRIT=9,STEADY=.7,PAUSE=.7
// One is down, or the bakkie is gone: another one gets out of reach, OFF metres away or for BACKS seconds, and phones the police. SOON seconds
// without a blow and he starts, and RETRY seconds after the last blow once he was stopped
const SOON=1.2,RETRY=6,OFF=9,BACKS=2.4
const AGAIN=4 // the blows it takes to beat one who was already knocked out and is provoked once more
// Mostly they run after the player, but every STONES.every seconds that one of them is some way off, he may stop and throw a stone
// instead: chance says how often he does. From how far: PELT and THROWN in city/combat.js
const STONES={every:[2,3.5],chance:.35}
const V3=T.Vector3,fight=CITY.combat,climbers=CITY.climbers,{tell,corner}=CITY.patrol
const me=()=>walk?person:pos
let heat=0,wild=false,entered=false,quiet=0,clock=0,met=false,lost=0
const seen=new WeakMap()

// ---------------------------------------------------------------- the two guards, and their bakkie
const colour=(v,k=1)=>new T.Color(v).multiplyScalar(k)
const crew=[0,1].map(i=>({x:0,z:0,r:0,homeX:0,homeZ:0,span:0,dir:1,step:i*2.3,step0:i*2.3,speed:1,run:false,idle:true,scale:1.02+i*.035,rag:null,q:Array.from({length:15},()=>new V3()),gait:1,arms:.9,stoop:.01,
  face:new T.Quaternion(),feet2:[new T.Quaternion(),new T.Quaternion()],body:null,habits:{always:1},rank:0,look:4,guard:true,baton:true,crew:true,vest:.6,steady:STEADY,pause:PAUSE,side:i?-1:1,
  // skin, shirt, trousers, boots, hair, eyes, and the seventh for cap and vest
  dye:[i?colour(0xffffff,.62):colour(0xffffff,.95),colour(0x5b7391),colour(0x18233a),colour(0x17181a),colour(0x2a221d),colour(0xffffff),colour(0x141a26)]}))
const p=CITY.patrol.make({id:'adt',name:'armed response bakkie',kind:'bakkie',paint:[.92,.93,.94],crew,far:FAR_OUT,near:12,after:2.5,lose:LOSE,search:SEARCH,clear:CLEAR,away:CLEAR,tend,dress,provoke,steal,livery:()=>kit.copy(),
 ready:()=>folk[CREW],grit:h=>h.down?AGAIN:GRIT+Math.floor(Math.random()*3),again:AGAIN,batons:true,
 over(){heat=0;p.wanted=false},
 level:()=>!walk?p.halted>.6&&hypot(pos.x-p.car.x,pos.z-p.car.z)<FAR_OUT&&Math.abs(ride.y-(p.car.level??0))<8:!CITY.glide?.flying&&hypot(person.x-p.car.x,person.z-p.car.z)<FAR_OUT&&Math.abs(onfoot.hero.y-footing(person.x,person.z))<(onfoot.carrier?2.2:CITY.patrol.HIGH), // near enough to get at
 // both are in again: after a player who has run on, too
 back(){
  let {x,z}=me(),gone=crew.every(h=>h.down)
  if(!gone&&!p.chase){if(hypot(p.car.x-x,p.car.z-z)>FAR_OUT)p.pursue();else gone=++p.vain>=VAIN}
  if(gone){heat=0;p.wanted=false}},
 words:{called:`Someone has called ${COMPANY}`,chase:`${COMPANY} is coming after you`,search:`${COMPANY} has lost sight of you and is searching the streets`,shaken:`You have shaken off ${COMPANY}`,hit:`You hit the wrong bakkie: ${COMPANY} is after you`,here:`${COMPANY} ${SERVICE.toLowerCase()} is here`}})
const {outOf,aboard,send,goHome,climbTo}=p

// ---------------------------------------------------------------- how much trouble
// combat.js calls this for every blow of the player that lands
function hit(h){
 if(h.party)CITY.strollers.struck(h) // their bodyguards see to it at once, whoever else comes later
 if((h.police||h.gun)&&!mall?.on)CITY.police?.wounded(h)
 if(mall?.on)mall.struck?.(h) // city/mall-guards.js: security sees or hears it
 if(h.keeper){(h.site||CITY.stadiumGuards).struck(h);return} // guards with a place of their own look after themselves
 quiet=0;if(h.crew)h.calm=0
 if(!mall?.on&&CITY.police?.struck(h)||h.police)return // no longer a matter for a private company
 if(h.jacker||h.robber)return // hitting a carjacker or a robber is self-defence
 if(h.crew){if(!mall?.on&&(!p.wanted||!h.brawl.fights))provoke();return} // they had given up
 let last=seen.get(h);seen.set(h,clock);if(clock-last<SAME)return
 let n=heat=Math.min(MOST,heat+1);if(Math.random()>=CHANCE*n)return
 if(!mall?.on)p.wanted=true;else if(!wild){wild=true;met=false;lost=0}}
// Somebody with a radio calls them, such as a car guard
function report(){quiet=0;if(!mall?.on&&!CITY.police?.state().wanted){heat=Math.min(MOST,heat+1);p.wanted=true}}
// The player punches the bakkie, or a guard who had given up
function provoke(){quiet=0;heat=Math.min(MOST,heat+1);p.rouse()}
// The police have come, and ADT leave it to them
function callOff(){heat=0;p.wanted=false;for(let h of crew)if(h.on&&h.brawl?.fights&&!h.brawl.out)send(h)}
// The player drives off in the bakkie, see city/garage.js
function steal(){p.stolen();provoke();heat=MOST;for(let h of crew){h.calm=0;h.tried=false}tell(`You have stolen the bakkie of ${COMPANY}`)}
function forget(dt){clock+=dt;if((quiet+=dt)>QUIET)heat=Math.max(0,heat-dt/FORGET)}
// Inside the mall its own guards deal with it, and nobody calls the bakkie. city/mall.js asks here in every frame
// whether they should, and says if one of them is near enough to come. Going in also sends home a bakkie that is on
// its way.
function inside_(dt,near){
 if(!entered){entered=true;heat=0;p.wanted=false;wild=!!CITY.police?.enter();met=false;lost=0;if(p.phase!=='idle')p.remove()} // someone the police are after is known in there, too
 forget(dt)
 if(wild&&!fight.state().out){if(near){met=true;lost=0}else if(met&&(lost+=dt)>LOST){wild=false;heat=0}} // hidden from all of them, or none left standing
 return wild}

// ---------------------------------------------------------------- the call to the police
// h.calm: seconds since he was last hit. h.tried: he was stopped once. h.off: he is getting out of reach, for so many seconds now.
// h.ringing: on the phone, which city/witnesses.js does. True while there is nothing else for him to do
const standing_=h=>h.on&&h.brawl&&!h.brawl.out&&!h.rag&&!h.down
function phones(h,d,dt){
 let b=h.brawl;h.calm=(h.calm||0)+dt
 if(h.ringing){
  if(h.caller)return true
  h.ringing=false;h.home=false;h.stuck=0;h.near=99;if(b.act==='still'){b.act='square';b.t=0}b.fights=true;return false}
 if(h.off!==undefined){
  if(b.act!=='go'){h.off=undefined;h.tried=true;return false} // hit on the way
  if((h.off+=dt)<BACKS&&d<OFF&&hypot(b.goal[0]-h.x,b.goal[1]-h.z)>.5)return true
  h.off=undefined;h.ringing=true;h.pull=0
  CITY.witnesses.ring(h,{at:me,says:['dial',p.car.lost?'taken':'backup'],done:()=>CITY.police.summon(),cut(){
   h.tried=true;h.calm=0;let b=h.brawl;if(b&&(b.out||h.rag))tell('He never got through to the police');else if(b?.act==='stun')tell('You cut him off, but he will try again')}})
  tell('An '+COMPANY+' guard is phoning the police. Stop him!',true);return true}
 if(!p.wanted||h.calm<(h.tried?RETRY:SOON)||h.in||h.scaling||h.climb||b.act!=='square'&&b.act!=='go')return false
 if(!p.car.lost&&!crew.some(o=>o.down)||crew.some(o=>o!==h&&(o.ringing||o.off!==undefined))||CITY.police.state().wanted)return false
 let goal=[h.x,h.z],{x,z}=me()
 if(d<OFF&&h.up===undefined){ // straight away from the player, or as near to that as there is room
  let from=Math.atan2(h.x-x,h.z-z),far=0
  for(let turn of [0,.5,-.5,1,-1,1.5,-1.5]){let u=sin(from+turn),w=cos(from+turn),l=OFF*clearPath(h.x,h.z,h.x+u*OFF,h.z+w*OFF,.3)-.5;if(l>far+1){far=l;goal=[h.x+u*l,h.z+w*l]}}}
 h.off=0;h.home=h.detour=false;h.pull=0;b.act='go';b.t=0;b.pace=5;b.eyes=false;b.goal=goal;return true}

// ---------------------------------------------------------------- one of them, in every frame
function tend(h,dt){
 let b=h.brawl;if(!b){aboard(h);return} // released: the player was knocked out, or is far away
 let {x,z}=me(),d=hypot(x-h.x,z-h.z),{car}=p
 if(b.out&&!h.down){h.down=true;for(let o of crew)if(o!==h){o.calm=0;o.tried=false}} // knocked out: the other one phones the police
 if(h.thud&&b.act==='strike'){h.thud=false;impactSound('car',5,h)}
 if(p.chase&&!walk&&(h.rag||b.rise||h.scaling)&&CITY.patrol.hidden(h.x,h.z,40)){aboard(h);return} // the other one has helped him in
 if(h.rag||b.rise){h.off=undefined;return}
 if(standing_(h)&&phones(h,d,dt))return
 if(b.act==='jack'&&measured<2.5)return // city/carjack.js: pulling the player out of the car
 if(h.scaling){p.climbing(h,d);return}
 if(b.act==='still'){p.through(h,dt);return}
 // the player sits in the car: they bang on it twice before they pull
 if(!walk){p.sitting(h,d,()=>{if(h.bang>1)return true;h.bang++;Object.assign(b,{act:'wind',kind:'hook',t:0,long:.4,done:false,feint:false,more:0});h.thud=true});return}
 if(h.pull){h.pull=0;if(b.act==='go'){b.act='square';b.t=0;b.wait=0}} // the player is out of the car
 if(b.act==='leave'){send(h);return}
 if(b.act==='square'&&d>5&&(h.stone=(h.stone??1)-dt)<0){h.stone=STONES.every[0]+Math.random()*(STONES.every[1]-STONES.every[0]);if(p.wanted&&b.fights&&Math.random()<STONES.chance&&!climbTo(h,'square')&&fight.pelt(h))return}
 if(b.act==='go'&&h.detour){if(b.t>4||!corner(car,h,x,z)||hypot(b.goal[0]-h.x,b.goal[1]-h.z)<.6){h.detour=false;b.act='square';b.t=0}return}
 if(b.act==='square'&&d>3&&!climbTo(h,'square')){let to=corner(car,h,x,z);if(to){h.detour=true;b.act='go';b.t=0;b.goal=to;return}}
 if(b.act==='go'){goHome(h);return}
 if(d<2.5)p.vain=0
 h.shut=d>1.6&&d<14&&clearPath(h.x,h.z,x,z,.2)<1?h.shut+dt:0 // a wall between them: over it, unless a way round turns up soon
 // called back when they can't get at the player, or are led too far from the bakkie
 if(d<3||d<h.near-1){h.near=Math.max(d,2.5);h.stuck=0}else if(!climbers.planning(h))h.stuck+=dt
 if(d>h.near+6)h.near=d // the player ran on: a new start
 if(h.stuck>9||d>6&&hypot(h.x-car.x,h.z-car.z)>FAR_OUT)send(h)}
function step(dt){
 forget(dt)
 if(entered){entered=wild=false;heat=0;for(let h of crew)aboard(h)} // back out of the mall, whose people are kept apart
 p.step(dt)}

// ---------------------------------------------------------------- the livery, in the bakkie's own space: nose towards -z
const NAVY='#16356e',AMBER='#f2a81d',{text}=CITY.patrol,kit=CITY.patrol.livery('bakkie'),lamps=[]
{
 let d=FLEET.bakkie,waist=through(d.waist),rear=through(d.tail)
 let doors=kit.decal(1024,256,g=>{
  g.fillStyle=NAVY;g.beginPath();g.moveTo(60,14);g.lineTo(1024,14);g.lineTo(964,196);g.lineTo(0,196);g.fill()
  g.fillStyle=AMBER;g.beginPath();g.moveTo(-4,208);g.lineTo(960,208);g.lineTo(948,240);g.lineTo(-14,240);g.fill()
  text(g,COMPANY,300,108,150,420,'#fff');text(g,SERVICE,722,108,60,390,'#fff')})
 kit.sides(.94,-1.26,.55,1.02,doors)
 let sign=kit.decal(512,128,g=>text(g,COMPANY,256,70,122,480,NAVY)),small=kit.decal(1024,128,g=>text(g,`${COMPANY} ${SERVICE}`,512,68,92,1000,NAVY))
 kit.sheet((u,v)=>{let z=-2.12+.4*v;return [.62-1.24*u,waist(z)+.056,z]},18,6,sign)
 kit.sheet((u,v)=>{let y=.88+.13*v,x=-.46+.92*u;return [x,y,rear(y)+d.bow[1]+.007]},14,3,small)
 // amber lights on the roof, as private security has
 let dark_=new T.MeshStandardMaterial({color:0x17191c,roughness:.5})
 kit.part(dark_,1.12,.035,.27,0,1.815,-.02);kit.part(dark_,.2,.09,.25,0,1.87,-.02)
 for(let s of [-1,1]){lamps.push(kit.lamp(0xff9a1a,.44,.085,.24,s*.33,1.872,-.02));kit.part(dark_,.05,.06,.2,s*.44,1.775,-.02)}}
function dress(d){
 if(!kit.place(p.cars[0],d))return
 let going=p.phase!=='leaving';for(let i of [0,1]){let t=(p.clock*1.7+i*.5)%1;lamps[i].on(going&&(t<.12||t>.2&&t<.32))}}

// ---------------------------------------------------------------- the uniform
// The name goes on the back of the vest, and the baton in the right hand
const CREW=13
const batons=[],names=[]
function uniform(from){
 let body=CITY.patrol.vest(from),material=CITY.patrol.plain(512,256,g=>{text(g,COMPANY,256,96,150,460,'#fff');text(g,SERVICE,256,204,52,470,AMBER)})
 for(let i of [0,1]){
  let stick=fight.baton();stick.visible=stick.userData.solid=false;S.add(stick);handheld.push(stick)
  names.push(CITY.patrol.back(body,material));batons.push(stick)}
 return body}
for(let h of crew)h.move=(h,dt)=>climbers.move(h,dt,(h,act)=>act==='stone'?null:climbTo(h,act),h=>h.brawl.pace)
crew.forEach((h,i)=>h.manner={
 bones:fight.grip,
 hold(h){names[i](h);if(h.baton)fight.held(h,batons[i])}})
folkLoading?.then(()=>{if(folk.ready){folk[CREW]=uniform(folk[4]);for(let h of crew)h.look=CREW}})
// are they after the player? 'search' while they have lost sight
const after=()=>!p.wanted||p.phase==='idle'?'':p.search?'search':'on'
return {step,after,hit,report,corner,lay:p.lay,tell,inside:inside_,callOff,crew,mini:m=>p.mini(m,AMBER,'#fff9ea'),
 state:()=>({...p.state(),heat,wild,quiet}),stir:n=>{heat=n;p.wanted=n>0;quiet=0}}})()
