// Who guards Genadendal, the president's house in Rondebosch, day and night. All of it is made up for the game.
//
// Twelve guards: at the gate on Klipper Road, at the front door, on the terrace, and on their rounds along the drive, through
// the gardens and inside the fence. Six of them carry a pistol under the jacket, the others a baton. Whoever hangs about at the
// gate or right against the wall is told twice to move on, and then they come out. Inside the fence nobody is warned. A guard
// calls the others, or a camera that has the player in view for a moment does, or the fence itself, for whoever climbs over it,
// and a siren goes. A weapon in the hand at the gate does the same. They hold the player at gunpoint, and someone who stands still is arrested. They only shoot at someone who
// has laid hands on one of them. The police are there soon after, with two officers on foot and a car in the street.
//
// It ends when the player gets away from the fence, or out of everybody's sight for long enough. Knocked out or arrested, the
// player wakes up across the road from the gate.
//
// What the guards notice, how they fight, call and chase is in city/mall-guards.js, and the pistols are in city/armed.js. This
// file has who stands where, the ways through the grounds, the cameras, and what counts as going too far. Where the fence, the
// gate and the cameras are is in city/genadendal-plan.js, and what they look like in city/genadendal.js.
CITY.genadendalGuards=(()=>{
const P=CITY.genadendal,{FLOOR,TERRACE,HOUSE,DECK,STEPS,RING,WICKET,BOOTH,OTHERS,CAMERAS,front,deg}=P
const {hero}=onfoot,fight=CITY.combat,{armed}=CITY,V3=T.Vector3
const AWAKE=110 // how near the fence the player has to be, in metres, for any of this to go on
const SEEN={day:34,night:24} // how far a guard sees, in metres
const NOTICE=16,FIRST=6,SECOND=5 // at the gate: how near a guard speaks to the player, and the seconds until the second warning and until they come
const AGAINST=1.5 // so close to the fence, in metres, somebody is up to something
const LENS={reach:34,wide:.8,time:1} // how far a camera sees, how far to each side, and how many seconds it takes
const CALLED=7,SECONDS=20 // seconds from the alarm until the officers walk in, and from the end of the first two until the next two
const WIRE=.7 // seconds until the alarm on the fence goes, for somebody who has come in any other way than by the wicket
const HELD=1.6 // seconds that somebody has to stand still for a guard beside them to make the arrest
const CLEAR=22,GONE=6 // so many metres from the fence for so many seconds, and they give up the chase
const DRAWN={pistol:18,knife:9} // how near the gate somebody with one of these in the hand may come, in metres
const GRIT=6,BAIL='Out on bail. Stay away from Genadendal'

// ---------------------------------------------------------------- where the player is
const U=[Math.cos(deg),Math.sin(deg)],O=front(0,0)
const street=(x,z)=>[(x-O[0])*U[0]+(z-O[1])*U[1],-(x-O[0])*U[1]+(z-O[1])*U[0]] // d and o of front() for a place
const off=(x,z,[a,b],[c,d])=>{let u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);return hypot(x-a-t*u,z-b-t*v)}
const toFence=(x,z)=>{let best=1e9;RING.forEach((a,i)=>best=Math.min(best,off(x,z,a,RING[(i+1)%RING.length])));return best}
const within=(x,z)=>inside(x,z,RING)
// 0: elsewhere, 1: at the gate or right against the fence, 2: inside, or on the way over
function zone(x,z,d){
 if(CITY.glide?.flying)return 0
 if(within(x,z))return 2
 if(!walk)return 0
 let up=hero.y-footing(x,z);if(d<1&&up>1.1)return 2
 if(up>4)return 0
 let [s,o]=street(x,z);return d<AGAINST||s>12.5&&s<25&&o>-.5&&o<3.4?1:0}

// ---------------------------------------------------------------- the ways through the grounds
// Spots some two and a half metres apart, worked out from the plan, because only what is close to the player is solid
const HEDGES=[[7441.9,5343,7441.9,5356],[7441.9,5360.4,7441.9,5396]]
const box=(x0,x1,z0,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]]
const SHUT=[HOUSE,box(DECK[0],DECK[1]+3.4,DECK[2]-.3,DECK[3]+.3),...OTHERS.map(q=>box(...q)),[[0,2],[1,2],[1,3],[0,3]].map(([i,j])=>front(BOOTH[i],BOOTH[j])),
 box(7386.8,7392.6,5343,5364.2), // the bed in the forecourt with its walls
 box(7395,7400.4,5351,5365.4), // the porch
 [[7490,5358],[7501,5359],[7493.4,5411],[7483.6,5409]],box(7503,7534.5,5371.5,5411.5)] // the long beds and the roses
const SPOTS=[[7436.6,5349,.5],[7480,5366,.8],[7479,5400,.8],[7450,5341.8,1.2],[7455,5341.8,1.2]]
const BODY=.55
function open(x,z){
 if(!within(x,z)||toFence(x,z)<.95)return false
 for(let l of SHUT)if(inside(x,z,l)||l.some((a,i)=>off(x,z,a,l[(i+1)%l.length])<BODY))return false
 return !HEDGES.some(([a,b,c,d])=>off(x,z,[a,b],[c,d])<BODY+.45)&&!SPOTS.some(([a,b,r])=>hypot(x-a,z-b)<r+BODY)}
const free=(a,b)=>{let n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/.45)||1;for(let s=1;s<n;s++)if(!open(a[0]+(b[0]-a[0])*s/n,a[1]+(b[1]-a[1])*s/n))return false;return true}
let lawn=[] // every spot on the ground, for reach()
function* graph(m,{put,link}){
 const GRID=2.5,cells=new Map(),X=RING.map(q=>q[0]),Z=RING.map(q=>q[1]);lawn=[]
 const spot=(x,z,y=footing(x,z))=>({k:put(x,y,z),p:[x,z],y})
 const chain=l=>{for(let i=1;i<l.length;i++)link(l[i-1].k,l[i].k);return l}
 const tie=(a,far)=>{for(let b of lawn)if(hypot(b.p[0]-a.p[0],b.p[1]-a.p[1])<far)link(a.k,b.k)}
 for(let i=Math.floor(Math.min(...X)/GRID);i*GRID<Math.max(...X);i++){
  for(let j=Math.floor(Math.min(...Z)/GRID);j*GRID<Math.max(...Z);j++){
   let x=i*GRID,z=j*GRID;if(!open(x,z))continue
   let a=spot(x,z);cells.set(i+','+j,a);lawn.push(a)
   for(let [u,v] of [[-1,0],[0,-1],[-1,-1],[-1,1]]){let b=cells.get((i+u)+','+(j+v));if(b&&free(a.p,b.p))link(a.k,b.k)}}
  yield}
 // out by the wicket, and along the pavement in front of the wall
 let w=(WICKET[0]+WICKET[1])/2,out=chain([-2.6,-1.3,0,1.2,2.3].map(o=>spot(...front(w,o))));tie(out[0],3.6);yield
 let walk_=[];for(let d=-1;d<=27;d+=2)walk_.push(spot(...front(d,2.3)));chain(walk_);for(let q of walk_)if(hypot(q.p[0]-out[4].p[0],q.p[1]-out[4].p[1])<2)link(q.k,out[4].k)
 // the porch
 let porch=chain([spot(7393.7,5358.2),spot(7395.9,5358.2,FLOOR),spot(7398.4,5358.2,FLOOR)]);let strip=[];for(let z=5341.4;z<5368;z+=2.4)strip.push(spot(7393.75,z));chain(strip);tie(strip[0],3.4);tie(strip.at(-1),3.4);link(porch[0].k,strip[7].k) // between the bed and the porch
 for(let s of [-1,1])link(porch[1].k,spot(7396.4,5358.2+s*2.4,FLOOR).k)
 yield
 // the terrace and the flight down to the lawn
 let deck=[];for(let z=DECK[2]+1.4;z<DECK[3]-1;z+=2.2)deck.push(spot(DECK[1]-1.3,z,TERRACE));chain(deck)
 let down=[spot(STEPS.x-.4,STEPS.z,TERRACE)];for(let i=2;i<44;i+=4){let x=STEPS.x+.25+(i+.5)*STEPS.deep,y=TERRACE-(i+1)*STEPS.rise,g=footing(x,STEPS.z);if(y<g+.05)break;down.push(spot(x,STEPS.z,y))}
 let last=down.at(-1).p[0]+1.6;down.push(spot(last,STEPS.z));for(let x=last+1.8;x<7444;x+=1.8)down.push(spot(x,STEPS.z));chain(down)
 for(let q of deck)if(Math.abs(q.p[1]-STEPS.z)<2)link(q.k,down[0].k)
 for(let q of down.slice(-3))for(let b of lawn)if(hypot(b.p[0]-q.p[0],b.p[1]-q.p[1])<3&&free(b.p,q.p))link(q.k,b.k)}
// Nobody climbs onto a roof: they wait at the foot of the wall
let foot={x:NaN,z:NaN,at:null}
function reach(p){
 if(p.y<footing(p.x,p.z)+1.8||onDeck(p)||!lawn.length)return p
 if(!(hypot(p.x-foot.x,p.z-foot.z)<1)){let b=lawn.reduce((a,b)=>hypot(a.p[0]-p.x,a.p[1]-p.z)<hypot(b.p[0]-p.x,b.p[1]-p.z)?a:b);foot={x:p.x,z:p.z,at:{x:b.p[0],y:b.y,z:b.p[1]}}}
 return foot.at}
const onDeck=p=>Math.abs(p.y-TERRACE)<1&&(p.x>DECK[0]&&p.x<STEPS.x+12&&p.z>DECK[2]&&p.z<DECK[3]||p.x>7395&&p.x<7401)||p.x>STEPS.x&&p.x<STEPS.x+12&&Math.abs(p.z-STEPS.z)<2

// ---------------------------------------------------------------- the guards
const guards=[],NAVY=0x18233a,BLACK=0x15171b,SUIT=0x1b1c20,SKINS=[0x9a7a68,0xf2dccc,0x7d6154,0xb08a74]
// kind: 'suit' or 'uniform'. at: a post, as [x, z, the way he looks, height]. tour: the places he walks to, one after another
function guard(kind,gun,{at,tour,from=0,stays=false}){
 let n=guards.length,suit=kind==='suit',[x,z,r=0,y]=at||tour[from],body=suit?3-n%2:[4,0,3][n%3],col=v=>new T.Color(v),top=suit?SUIT:NAVY
 guards.push({x,z,r,faces:r,homeX:x,homeZ:z,span:0,dir:1,step:n*1.7,step0:n*1.7,speed:1.05,run:false,idle:true,scale:1.03+(n*7%5)*.014,girth:suit?1.1:1.04,rag:null,up:y??0,ground:y===undefined,guard:true,grit:GRIT+n%3,vest:.7,rank:0,look3:n*.01,q:Array.from({length:15},()=>new V3()),gait:1,arms:.8,stoop:0,
  face:new T.Quaternion(),feet2:[new T.Quaternion(),new T.Quaternion()],body:null,look:suit?(body===3?16:17):body,habits:{always:1},dye:[col(SKINS[n%4]),col(top),col(suit?SUIT:BLACK),col(0x141416),col(0x1c1816),col(0xffffff),col(top)],keeper,gun,out:0,stays,tour,leg:0,to:from,pause:0})}
const post=(d,o,r)=>[...front(d,o),r-deg]
// at the gate: one outside beside the wicket, one behind it and one at the gatehouse
guard('uniform',false,{at:post(20.6,.75,0)});guard('uniform',true,{at:post(20.9,-1.7,.35),stays:true});guard('uniform',true,{at:post(23.6,-3.6,-.5)})
// at the front door, and on the terrace
guard('suit',true,{at:[7396.3,5355.6,-PI/2,FLOOR],stays:true});guard('suit',true,{at:[7396.3,5360.8,-PI/2,FLOOR]});guard('suit',true,{at:[DECK[1]-1.3,5361.4,PI/2,TERRACE]})
// on their rounds: the drive, the forecourt, the gardens twice, and along the fence from both ends
guard('uniform',false,{tour:[[7418,5672],[7424,5630],[7419,5583],[7404,5540],[7399,5492],[7419,5583]]})
guard('suit',true,{tour:[[7393,5335],[7393.8,5368],[7391,5388],[7412,5402],[7428,5404],[7404,5404]]})
guard('uniform',false,{tour:[[7435,5337],[7452,5349],[7452,5392],[7436,5398],[7436,5366]]})
guard('uniform',false,{tour:[[7482,5414],[7471,5392],[7471,5350],[7486,5350],[7504,5364],[7536,5364],[7537,5414]]})
const FENCE=[[7549,5398],[7549,5362],[7537,5321],[7517,5294],[7470,5284],[7416,5284],[7440,5310],[7470,5300],[7520,5320]]
guard('uniform',false,{tour:FENCE});guard('uniform',false,{tour:[[7537,5440],[7514,5470],[7503,5513],[7454,5513],[7443,5529],[7410,5520],[7367,5480],[7440,5450],[7500,5430]]})

const say=s=>CITY.patrol.tell(s,false)
let warned=0,overstayed=false,speaker=null,police=null,out_=0,stood=0,outside=0,active=false,where=0,frame=0,clock=0,wasOut=false,thrown=false,lens=0,wire=-1,alarmed=-1,howl=0,shown=0
const watch=CITY.watch({place:{},scene:S,steps:[],guards,say,own:{graph,reach,called:'in the grounds',
 sure:onfoot.solids.sure,sight:()=>night>.5?SEEN.night:SEEN.day,stays:h=>h.stays&&hypot(h.x-person.x,h.z-person.z)>45,
 entrance(){ // from the pavement in front of the wall, or through the wicket when the player can't see that
  let l=[[-1,2.3,1,0],[27,2.3,-1,0],[22.3,-2.6,0,1]].map(([d,o,u,v])=>{let [x,z]=front(d,o);return {x,z,y:footing(x,z),nx:u*U[0]-v*U[1],nz:u*U[1]+v*U[0],far:hypot(x-person.x,z-person.z)}}).sort((a,b)=>a.far-b.far)
  return l.find(o=>o.far>40||o.far>14&&!armed.sees({x:o.x,z:o.z,up:o.y,scale:1},60))||l.at(-1)},
 still:()=>stood,arrest(){thrown=true;CITY.police.arrest(BAIL)}}})
// The pistol stays under the jacket until something is wrong
for(let h of guards)if(h.gun){
 h.baton=false;armed.arm(h);let own=h.manner
 h.manner={...own,bones(h,rest){if(h.out>.4)own.bones(h,rest);else h.fists=0},hold(h){if(h.out>.4)own.hold(h);else h.pistol.gun.visible=false}}}

// a siren over the grounds, made here
{let turn=0;takes.wail9=[0,1].map(()=>{turn=0;return armed.sound(1.7,t=>{turn+=2*PI*(620+330*sin(2*PI*t/1.7-PI/2))/24000;return .55*Math.sign(sin(turn))*.5+.35*sin(turn)})});impactSounds.push(takes.wail9)}

// One of them in every frame, drawn or not. From crowdStep() in index.html, and from step() for those too far away to be drawn
function keeper(h,dt){h.drawn9=frame;tend(h,dt)}
function tend(h,dt){
 if(h.rag&&!h.brawl)fight.involve(h,true)
 if(h.brawl)(h.move||fight.live)(h,dt)
 else if(!watch.act(h,dt)){h.tour?round(h,dt):stand(h,dt);if(h.pistol)armed.step(h,dt)}
 if(h.gun){let up=h.aware||watch.state().alarm||h.duty?.k==='chase'||overstayed&&where===1;h.out=clamp(h.out+(up?3.5:-1.5)*dt,0,1);if(h.out<=.4&&!h.brawl)return}
 watch.arms(h)}
const turn=(h,to,dt,rate)=>h.r+=Math.atan2(sin(to-h.r),cos(to-h.r))*(1-Math.exp(-dt*rate))
// at a post, looking about
function stand(h,dt){
 watch.stand(h);h.up=h.homeUp;h.lift=CITY.climbers.lift(h.x,h.z);h.step+=dt
 if(h!==speaker)turn(h,h.faces+.7*sin(clock*.23+h.step0)*(sin(clock*.11+h.step0)>-.3?1:0),dt,1.6)
 pose(h)}
// on a round, with a stop at every place to look about
function round(h,dt){
 h.lift=CITY.climbers.lift(h.x,h.z)
 if(h===speaker)watch.stand(h)
 else if(h.pause>0){h.pause-=dt;watch.stand(h);h.r+=dt*.7*sin(h.pause*1.1)}
 else{let [x,z]=h.tour[h.to],how=watch.follow(h,{x,y:footing(x,z),z},1.15,dt,.8);if(how!=='going'){h.to=(h.to+1)%h.tour.length;h.pause=2+Math.random()*7}}
 h.homeX=h.x;h.homeZ=h.z;h.homeUp=h.up;h.step+=dt*(h.idle?1:6.3);pose(h)}

// ---------------------------------------------------------------- what counts as going too far
const near=(x,z)=>{let h=null,d=NOTICE;for(let g of guards){let e=hypot(g.x-x,g.z-z);if(e<d&&!g.brawl&&!g.rag&&Math.abs(g.up-hero.y)<4&&armed.sees(g)){d=e;h=g}}return h}
// At the gate or against the wall: twice they say it, and then they have had enough
function warn(dt){
 let h=near(person.x,person.z);if(!h){warned=Math.max(0,warned-dt*.4);speaker=null;return}
 speaker=h;let was=warned;warned+=dt
 if(was<=1&&warned>1){CITY.tempers.shout(h,'residence');say('Guard: this is a private residence. Move along')}
 if(was<FIRST&&warned>=FIRST){CITY.tempers.shout(h,'residence2');say('Last warning. Get away from the gate')}
 if(warned>=FIRST+SECOND&&!overstayed){overstayed=true;CITY.tempers.shout(h,'stop')}
 if(!h.duty)watch.turnTo(h,person,dt,5)}
// a camera that has the player in view. It takes longer to make out someone who crouches
function lenses(dt){
 let hit=false,{x,z}=person
 for(let [a,b,r] of CAMERAS){let dx=x-a,dz=z-b,d=hypot(dx,dz);if(d>LENS.reach||d<1||Math.abs(Math.atan2(sin(Math.atan2(dx,dz)-r),cos(Math.atan2(dx,dz)-r)))>LENS.wide)continue
  if(armed.sees({x:a+sin(r)*.7,z:b+cos(r)*.7,up:footing(a,b)+2.5,scale:1},LENS.reach)){hit=true;break}}
 lens=hit?lens+dt*(hero.tall<1.5?.45:1):Math.max(0,lens-dt*.5)
 if(!hit||lens<LENS.time)return
 if(!watch.state().alarm){watch.raise();say('A camera has seen you. Every guard is on the way')}
 else if((shown-=dt)<0){shown=.6;watch.noise(x,hero.y,z,260)}} // it tells them where the player is
function struck(h){watch.struck(h);if(!watch.state().alarm)watch.raise();if(h.police||h.gun)stood=0}
// The police: a car in the street with its siren on, and officers on foot who come in by the gate
function send(){
 let two=CITY.police.lend();police.next=clock+SECONDS;if(!two)return
 for(let h of two){h.keeper=keeper;h.site=api}
 police.two=two;watch.police(two)}
const letGo=l=>{for(let h of l){h.keeper=null;h.site=null}}
function release(){if(police?.two)letGo(police.two);police=null;CITY.police.giveBack()}
// everybody back in place, as if nothing had happened
function reset(){
 letGo(watch.extras());watch.reset();release()
 for(let h of guards){h.r=h.faces;h.out=0;h.pause=0;if(h.gun){h.baton=false;Object.assign(h.pistol,{raise:0,aim:0,left:0,load:0,gone:null,rounds:armed.ROUNDS});h.pistol.gun.visible=false}}
 warned=lens=0;overstayed=false;outside=stood=0;speaker=null;alarmed=-1}
// across the road from the gate
function wake(){let [x,z]=front(17,16);onfoot.backToRest([x,footing(x,z),z]);vx=vz=vy=0;yaw=Math.atan2(-U[1],U[0])}
function arrive(){for(let h of guards){if(h.ground){h.up=h.homeUp=footing(h.x,h.z)}else h.homeUp=h.up;people.push(h);pose(h)}}
function leave(){reset();for(let h of guards){let i=people.indexOf(h);if(i>=0)people.splice(i,1)}watch.gear(false)}
function step(dt){
 frame++;clock+=dt
 let {x,z}=walk?person:pos,rough=hypot(x-7450,z-5480)<360,d=rough?toFence(x,z):1e9,here=rough&&(d<AWAKE||within(x,z))&&!mall?.on&&!!folk[16]&&!!folk[17]
 if(!here){if(active){active=false;leave()}return}
 if(!active){active=true;arrive()}
 let was=where;where=zone(x,z,d)
 if(where!==2)wire=-1;else if(was!==2){let [s,o]=street(x,z);wire=walk&&s>WICKET[0]-1&&s<WICKET[1]+1&&o>-3?-1:0}
 // knocked out or arrested in here: outside again, with nobody after the player
 let state=fight.state();if(state.out){if((out_+=dt)>1.2&&!wasOut&&(where||thrown||watch.state().alarm)){wasOut=true;reset();CITY.police.stir(0);wake();if(!thrown)say('You were carried out of Genadendal')}}else{out_=0;wasOut=thrown=false}
 stood=walk&&hero.grounded&&hypot(vx,vz)<.5&&!state.kick?stood+dt:0
 if(!state.out){
  let hand=walk&&CITY.weapons?.inHand
  if(hand in DRAWN&&!watch.state().alarm&&!where&&d<DRAWN[hand]||hand in DRAWN&&where===1&&!overstayed){let h=near(x,z);if(h){overstayed=true;where=1;CITY.tempers.shout(h,'guns');watch.raise();say('They have seen your weapon')}}
  if(where===1&&!overstayed&&!watch.state().alarm)warn(dt);else if(!where){warned=0;speaker=null}
  if(where===2&&walk){
   lenses(dt)
   if(wire>=0&&!watch.state().alarm&&(wire+=dt)>WIRE){watch.raise();say('You have set off the alarm on the fence')}
   // whoever gives up is not beaten, but arrested by the first who gets there
   if(watch.state().alarm&&!watch.state().assault&&!CITY.police.fierce&&stood>HELD&&guards.some(h=>!h.rag&&!h.brawl?.out&&h.aware&&hypot(h.x-x,h.z-z)<2.2&&Math.abs(h.up-hero.y)<1.2)){thrown=true;CITY.police.arrest(BAIL)}
   if(speaker&&!speaker.brawl&&!speaker.rag&&armed.sees(speaker))watch.notice(speaker) // straight past the one who has just said no
   speaker=null
   if(!watch.state().alarm&&guards.some(h=>h.gun&&h.aware)){watch.raise();say('An armed guard has seen you')}}
  if(where===2&&!walk&&alarmed<0)alarmed=0} // with a car through the fence
 let alarm=watch.state().alarm
 if(where||d<CLEAR)outside=0;else if((outside+=dt)>GONE){overstayed=false;alarmed=-1;if(alarm)watch.calm('The guards of Genadendal have let you go')}
 watch.step(dt,{shut:where===2||overstayed&&where===1||alarm&&d<CLEAR,wild:false})
 alarm=watch.state().alarm
 if(alarm||alarmed>=0&&where===2){
  if(alarmed<0)howl=0;alarmed=Math.max(0,alarmed)+dt
  if(alarmed<24&&(howl-=dt)<0){howl=1.68;impactSound('wail9',9,{x:7412,z:5400})}
  if(!police&&alarmed>CALLED&&(where===2||overstayed||watch.state().assault)){police={next:clock+2,two:null};CITY.police.state().wanted||CITY.police.stir(2,1)}
 }else alarmed=-1
 if(police){
  if(where===2)CITY.police.tip()
  if(police.two&&!watch.extras().length){letGo(police.two);police.two=null;CITY.police.giveBack();police.next=Math.max(police.next,clock+SECONDS)}
  if(where===2&&walk&&!state.out&&alarm&&clock>police.next&&!police.two&&watch.state().ready)send()
  if(!where&&outside>GONE&&!police.two&&!CITY.police.state().wanted)release()}
 for(let h of [...guards,...watch.extras()])if(h.drawn9!==frame-1)tend(h,dt) // too far off to be drawn
 watch.gear(night>.45)}
const api={step,struck,guards,watch,zone,reset,open,ways:()=>watch.map(),state:()=>({...watch.state(),where,warned,overstayed,alarmed,lens,police:!!police,stood,active})}
for(let h of guards)h.site=api
return api})()
