// The police. Running people over is a matter for them: one of those who saw it phones, see city/witnesses.js, and a marked
// car comes with its siren on. So is knocking out more than one guard of ADT, a private company, or taking its bakkie. The
// longer it goes on and the more people get hurt, the more cars come.
//
// Two officers with pistols get out of each. They shout a warning and hold the player at gunpoint, from some way off.
// Whoever stands still is arrested, and that is all. They shoot at someone who goes on fighting, hits one of them or comes
// at them, stop soon after that stops, and never shoot at someone who only runs or drives away. Whoever fires at them, at their
// car or beside them gets no such patience: see battle() below. They go by what they see:
// out of their sight they look where the player was last, and give up in the end. city/patrol.js does the driving,
// city/armed.js the pistols, city/combat.js the fighting and city/climbers.js the walls. The markings are plain ones,
// without the badge of a real force.
CITY.police=(()=>{
const CARS=3 // how many come at most
// Running people over. The chance that the first, the second and any further one gets somebody to phone; the seconds after
// which one is forgotten; and the seconds until the police hear of it anyway when nobody was there to see the last of them
const PHONES=[.7,1],TOLL=90,HEARD=9
const SOFT=4.5 // slower than this, in metres a second, it was only a push
const CALL=2,FORGET=120 // so many guards of ADT knocked out, or bakkies stolen, until ADT call them. One is forgotten after so many quiet seconds
// How bad it has to be for the second and the third car. Each person run over counts 1, an officer knocked out or a stolen
// police car DOWN, and so does each TIME seconds that they are after the player
const MORE=[4,8],DOWN=2,TIME=35
const AFTER=6,NEXT=2 // seconds from the call until the first car sets out, and so many more for each further one
const FAR_OUT=75 // how far from the car they go after someone, in metres
const SIGHT=45,LOW=.5 // how far they see on foot, in metres, and the share of that for someone who crouches
const DRIVEN=[60,170],BESIDE=30 // how far they see from the car: somebody on foot, and a car. And so near they always know
const LOST=4 // seconds without a sign of the player until they say so
// and until they give up: on foot and in a car, so much longer for each further car, and if they have not seen the player at all yet
const GIVE_UP=[25,20],LONGER=5,LATE=60
const TOLD=3 // until they have seen the player themselves, people on the way tell them every so many seconds which way that was
const HOT=6,FAIR=2.2 // seconds that they go on shooting after the last blow, and that they give the player after the first warning
const GRIP=.8 // seconds between him standing right in front of the player and the arrest: time to go for his pistol
const NEAR=4.2,FAR=11.5,STAND=8 // how close and how far off they like to be, in metres, and best of all
const STILL=1.2,PATIENT=14 // seconds that the player stands still before one of them comes up, and that they put up with someone who walks about
const HIGH_UP=6,OVER=5 // seconds that the player stays up on something before one of them climbs up too, or behind a wall before one climbs over
// Once the player has shot at them, and once one of them was hit: so many seconds after the last shot they still don't arrest anybody, but
// shoot from behind whatever there is. How much longer they then look for the player, and how many of them shoot at the same time
const WAR=[40,100],DOGGED=1.7,GUNS=3
const HEARD_BY=40,SEEN_BY=70 // a shot is meant for them if one is so near, or so near and can see the player, in metres
const RANGE=[8,26],BEST=15,TO_COVER=22 // how near and how far off they fight, where they like it best, and how far they run for cover
const FALLEN=8 // seconds after both of a car were shot until another car may take its place, out of the player's sight
const GRIT=6,AGAIN=3 // the blows it takes to beat one, and one who was knocked out before
const V3=T.Vector3,fight=CITY.combat,{hero}=onfoot,{climbers,armed,witnesses}=CITY,{tell,corner,text}=CITY.patrol
const me=()=>walk?person:pos,angle=(from,to)=>Math.atan2(sin(to-from),cos(to-from))
// wanted: they are after the player. bad: how bad it is, see MORE. toll: the people run over lately. strikes: what ADT
// have against the player. met: they have seen the player. last: where that was, and blind: how many seconds ago. scene:
// where it all began. told: seconds since they last heard which way the player went, see TOLD. chased: the player knows
// that they are coming after the car. hot: seconds that they still shoot. still: how long the player has stood still.
// warned: seconds since the first warning. grim: one of them was knocked out, so there is no second warning. perched:
// how long the player has been up on something. rush: how much the player comes at them. pace: how fast the player moves.
// war: seconds that they still fight, see WAR, and worst: 1 after shots at them, 2 after one of them was hit. wound: when that was. dragged: the driver
// is hurt enough to be pulled out of the car. taker: the one who comes up to the player. taken: the player is under arrest
let wanted=false,bad=0,toll=0,strikes=0,met=false,last=null,blind=0,scene=null,told=0,chased=false,hot=0,still=0,warned=0,grim=false,perched=0,rush=0,pace=0,taker=null,taken=false,war=0,worst=0,wound=-1,shotOne='',dragged=false
let quiet=0,clock=0,spoke=0,arrived=false,indoors=false,hands=0
let phoned=-99 // when the player was last told that somebody phones. Not again for the next one who tries, right after
let pending=null // {t, x, z}: in so many seconds somebody phones about what happened there
const hurt=new WeakMap()

// ---------------------------------------------------------------- the officers, two to a car
const colour=(v,k=1)=>new T.Color(v).multiplyScalar(k)
const SKIN=[.62,.78,1,.55,.7,.9]
const officer=(p,i)=>({x:0,z:0,r:0,homeX:0,homeZ:0,span:0,dir:1,step:i*2.7,step0:i*2.7,speed:1,run:false,idle:true,scale:[1,1.03,.97,1.04,1.01,.98][i],rag:null,q:Array.from({length:15},()=>new V3()),gait:1,arms:.9,stoop:.01,
  face:new T.Quaternion(),feet2:[new T.Quaternion(),new T.Quaternion()],body:null,habits:{always:1},rank:0,look:4,guard:true,police:true,steady:0,pause:1,side:i%2?-1:1,
  // skin, shirt, trousers, boots, hair, eyes, and the seventh for cap and vest
  dye:[colour(0xffffff,SKIN[i]),colour(0x2c4a80),colour(0x141b2d),colour(0x101113),colour(0x1c1714),colour(0xffffff),colour(0x1d3f8a)]})
const level=()=>1+MORE.filter(n=>bad>=n).length
const units=Array.from({length:CARS},(_,n)=>{
 let crew=[officer(n,n*2),officer(n,n*2+1)],unit={}
 let p=CITY.patrol.make({id:'police',name:'police car',law:true,shared:true,kind:'sedan',paint:[.93,.94,.95],tag:[1,5,6][n],crew,far:FAR_OUT,get near(){return war?22:14},after:AFTER+n*NEXT,again:AGAIN,over,back(){},
  tend,dress:d=>dress(p,d),provoke:()=>provoke(p),shot:()=>{if(hypot(p.car.x-me().x,p.car.z-me().z)<SEEN_BY)provoke(p);open(1)},steal:()=>steal(p),livery:()=>markings(p).kit.copy(),ready:()=>folk[CREW],grit:h=>h.down?AGAIN+1:GRIT,
  aim:()=>p.errand?p.errand.at():p.hunt||last||null, // they only go by what they have seen
  level:()=>p.errand?hypot(p.errand.at().x-p.car.x,p.errand.at().z-p.car.z)<FAR_OUT:!walk?p.halted>.6&&hypot(pos.x-p.car.x,pos.z-p.car.z)<FAR_OUT&&Math.abs(ride.y-(p.car.level??0))<8:!CITY.glide?.flying&&!!last&&!p.hunt&&hypot(last.x-p.car.x,last.z-p.car.z)<FAR_OUT,
  words:{called:()=>p.errand?'The police are on their way to the baboons':war&&n?'':n?units[0].phase==='called'?'Several police cars are on their way':'More police are on their way':bad?'The police are on their way':'ADT have called the police',chase:()=>{if(chased)return '';chased=true;return 'The police are after you. Stop, or lose them'},hit:()=>war?'':'You hit the wrong car: the police are after you',here:()=>n||p.errand?'':war?'Armed police, and they will shoot':walk?'Armed police! Stand still, or run':'Armed police! Out of the car',another:'Another police car is on its way'}})
 for(let h of crew)h.unit=p
 return p})
const crew=units.flatMap(p=>p.crew),law=(s,long)=>tell(s,true,long),shout=(h,kind)=>CITY.tempers?.shout(h,kind)
const out=()=>units.some(p=>p.phase==='out')

// ---------------------------------------------------------------- how it starts and ends
const spot=()=>{let {x,z}=me();return {x,z,y:walk?hero.y:ride.y}}
function sync(){let n=wanted?level():0;units.forEach((p,i)=>{let e=p.errand;if(e&&!e.on()&&(p.phase==='idle'||p.phase==='leaving'))e=p.errand=null;p.wanted=e?e.on():i<n&&!p.lent})}
// Something else than the player that two of them are sent to, such as the baboons of city/baboons.js: at() is where it is, on() whether they
// are still needed, mark(h) what he points his pistol at, and shot(what) is called for each shot. False if all of them are busy
function errand(e){let p=!wanted&&units.findLast(p=>!p.lent&&!p.errand&&p.phase==='idle');if(p){p.errand=e;sync()}return !!p}
function drop(){for(let p of units){p.errand=null;for(let h of p.crew){h.quarry=h.stay=null;if(h.brawl)h.brawl.about=null}}} // the player comes first
// Two officers for a place that has its own guards, see city/stadium-guards.js. Null while all of them are on the road
function lend(){let p=units.findLast(p=>!p.lent&&!p.errand&&p.phase==='idle');if(p)p.lent=true;return p?.crew||null}
const giveBack=()=>{for(let p of units)p.lent=false}
const tip=()=>{if(wanted){last=spot();blind=0;told=0}} // somebody on the spot tells them where the player is
// The police know: where the player is, and that somebody has to come
function call(n){if(wanted)return;drop();wanted=true;bad=Math.max(n,worst?MORE[worst-1]:0);pending=null;witnesses.hush();last=scene=spot();blind=0;met=false;sync()}
const worse=n=>{bad+=n;sync()}
// The player's car has thrown somebody down, at so many metres a second: from pedestrianContact in index.html
function ranOver(h,speed){
 if(walk||speed<SOFT||h.jacker||h.robber||clock-(hurt.get(h)??-99)<6)return
 hurt.set(h,clock);quiet=0;fight.alarm(h.x,h.z,false,2)
 if(h.police){grim=true;worse(DOWN);provoke(h.unit);return}
 hurtBadly(h)}
// Somebody lies there, and it was the player: one of those who saw it phones
function hurtBadly({x,z}){
 let at=me();toll++;if(wanted){worse(1);last=spot();blind=Math.min(blind,LOST);return} // somebody tells them
 if(units.some(p=>p.car&&!p.car.lost&&hypot(p.car.x-at.x,p.car.z-at.z)<70&&clearPath(p.car.x,p.car.z,at.x,at.z,.5,true)===1)){call(toll);met=true;return} // on their way home, and right behind the player
 if(pending||witnesses.calling())return
 if(Math.random()<(PHONES[Math.ceil(toll)-1]??1))pending={t:.6+Math.random()*.8,x,z}}
// Cut down with a knife, see city/knives.js
function stabbed(h){if(h.jacker||h.robber||h.police||clock-(hurt.get(h)??-99)<6)return;hurt.set(h,clock);quiet=0;hurtBadly(h)}
function phone(dt){
 if(!pending||(pending.t-=dt)>0)return
 let {x,z,sure}=pending;pending=null
 if(sure){call(toll);return}
 if(witnesses.call(x,z,()=>call(Math.max(1,toll)),()=>{if(!wanted&&toll>1)pending={t:2,x,z}})){if(clock-phoned>30)law('Somebody is phoning the police',2);phoned=clock;return} // broken off: perhaps another one dares to
 if(toll>1)pending={t:HEARD,x,z,sure:true}}
// A guard of ADT was knocked out, or their bakkie stolen: from city/response.js
function strike(stolen){
 quiet=0;if(wanted)return
 if(++strikes>=CALL)call(0)
 else if(!stolen)law('One more, and ADT will call the police')}
function over(){wanted=met=chased=dragged=false;war=worst=bad=toll=strikes=hot=still=blind=0;last=scene=pending=null;grim=false;drop();for(let p of units)p.hunt=null;witnesses.hush();sync()}
// Every blow of the player that lands, from city/response.js. True while it is a matter for the police
function struck(h){
 if(h.police){quiet=0;if(!wanted||h.home)provoke(h.unit);hot=HOT;return true}
 if(out()&&!h.jacker&&!h.robber&&crew.some(o=>o.sees))hot=HOT // in front of their eyes
 return wanted}
function provoke(p){
 let i=units.indexOf(p);quiet=0;drop();if(!wanted){wanted=true;bad=Math.max(1,toll)}if(i)bad=Math.max(bad,MORE[i-1]);met=true;hot=HOT;blind=0;last=spot();scene??=last;p.rouse();sync()}
// The player has fired a pistol: somebody rings at once, and the officers who are there shoot back without another warning
function fired(){
 quiet=0;let hit=wound===clock,by=crew.filter(h=>people.includes(h)&&off_(h)<(h.sees?SEEN_BY:HEARD_BY)),p=units.find(p=>p.car&&!p.car.lost&&p.phase!=='out'&&off_(p.car)<HEARD_BY)||by.find(h=>h.on)?.unit
 wound=-1;if(out()){grim=true;hot=HOT}
 if(hit||p||by.length){
  if(p&&!wanted)provoke(p);open(hit?2:1)
  for(let h of by)if(h.safe&&!h.pistol.left&&Math.random()<.5)h.low=Math.max(h.low||0,.5+Math.random()*.6)} // heads down
 if(wanted){worse(.5);last=spot();blind=0;return}
 toll=Math.max(toll,2);if(!pending?.sure)pending={t:1+Math.random()*2,x:me().x,z:me().z,sure:true}}
// The player shoots at them. n: 1, or 2 if one of them was hit
function open(n){
 if(n>worst)law(n>1?`You have shot ${shotOne}. Now they shoot to stop you, and more are coming`:'You have fired at the police. Now they shoot to stop you, and more are coming')
 war=Math.max(war,WAR[n-1]);worst=Math.max(worst,n);grim=true;hot=Math.max(hot,HOT);bad=Math.max(bad,MORE[worst-1]);sync()}
// A bullet or a blow has hit an officer, or a guard with a pistol. If it was a bullet, fired() comes right after it
const wounded=h=>{wound=clock;shotOne=h.police?'an officer':'a guard'}
function steal(p){p.stolen();grim=true;provoke(p);worse(DOWN);law('You have stolen a police car')}
// The player goes into a mall, whose people are kept apart. True if they were after somebody: then security in there knows
function enter(){let was=wanted;indoors=true;over();for(let p of units)if(p.phase!=='idle')p.remove();return was}
function lost(){law('You have lost the police');over();for(let h of crew)if(h.on&&h.brawl)h.unit.send(h)}

// ---------------------------------------------------------------- what they know, once a frame
const patience=()=>(met?GIVE_UP[walk?0:1]+LONGER*(level()-1):LATE)*(worst?DOGGED:1)
function watch(dt){
 let at=me(),flying=!!CITY.glide?.flying,eyes=false,there=out(),knew=met
 for(let p of units){
  let {car,phase}=p;if(phase==='out')eyes||=p.crew.some(h=>h.on&&h.sees)
  else if(phase==='coming'||phase==='leaving'){let d=hypot(car.x-at.x,car.z-at.z);eyes||=d<(walk?8:BESIDE)||d<DRIVEN[walk?0:1]&&clearPath(car.x,car.z,at.x,at.z,.5,true)===1}}
 if(eyes)met=true
 // until the first of them is there, somebody at the place is still looking on, and the guards of ADT are
 else if(!met)eyes=hypot(at.x-scene.x,at.z-scene.z)<60||CITY.response.crew.some(h=>h.on&&h.brawl&&!h.brawl.out&&armed.sees(h,SIGHT))
 if(eyes&&!flying){if(knew&&blind>LOST)found(there);last=spot();blind=0}
 else{blind+=dt;if(!met&&!flying&&(told+=dt)>TOLD){told=0;last=spot()}if(met&&blind>LOST&&blind-dt<=LOST)law('The police have lost sight of you');if(blind>patience()){lost();return}}
 worse(met?dt/TIME:0)
 for(let p of units)seek(p)
 hot=Math.max(0,hot-dt*(there?1:.3))
 if(!there){still=0;return}
 // on their feet
 pace=walk?hypot(vx,vz):measured
 let [u,w]=walk?[vx,vz]:[carVX,carVZ],calm=walk&&hero.grounded&&pace<.5,off=false
 rush=Math.max(0,rush-dt*.5)
 for(let h of crew)if(h.on&&h.sees&&!h.rag){
  let dx=h.x-at.x,dz=h.z-at.z,d=hypot(dx,dz)||1,to=(u*dx+w*dz)/d
  if(walk){if(d<5&&to>3.6)rush+=dt*1.5;else if(d<1.8&&to>.8)rush+=dt;if(d>5&&to<-2.5)off=true} // running at him, or walking after him all the time
  else{if(d<15&&to>5&&Math.abs(u*dz-w*dx)/d<pace*.35)rush+=dt*2;if(d>7&&to<-3)off=true}} // straight at him in the car
 if(rush>.25)hot=Math.max(hot,3)
 if(calm||off)hot=Math.max(0,hot-dt*2) // hands down, or getting away
 if(war)hot=Math.max(hot,1)
 warned+=eyes?dt:0;still=calm&&eyes&&!hot?still+dt:pace>1||!eyes||hot?0:still
 perched=walk&&eyes&&hero.grounded&&hero.y-footing(at.x,at.z)>1.1?perched+dt:0
 // whose turn it is to shoot: the nearest, who keep at it until they have to get down
 if(war){let l=crew.filter(h=>fit(h)&&h.sees&&!(h.low>0)&&!h.pistol.load).sort((p,q)=>off_(p)-6*!!p.turn-off_(q)+6*!!q.turn).slice(0,GUNS);for(let h of crew)h.turn=l.includes(h)}
 // who comes up to the player: the nearest one, who keeps at it
 if(!fit(taker))taker=crew.filter(fit).reduce((a,h)=>!a||off_(h)<off_(a)?h:a,null)
 if(walk&&(spoke-=dt)<0&&eyes){let h=crew.find(h=>h.sees&&fit(h)&&(h!==taker||still<=STILL));if(h){spoke=3.4+Math.random()*2;shout(h,hot?'last':still>STILL?'easy':perched>2?'down':'halt')}}}
const off_=h=>hypot(h.x-me().x,h.z-me().z),fit=h=>!!h&&h.on&&!h.home&&!!h.brawl&&!h.brawl.out&&!h.rag&&!h.brawl.rise
function found(there){let h=there&&crew.find(h=>h.on&&h.sees);if(h){shout(h,'found');spoke=3}else law('The police have found you again')}
// A car that has got to where the player was last, and sees nobody there: round the streets near by
function seek(p){
 if(blind<LOST){p.hunt=null;return}
 if(p.phase!=='coming')return
 let to=p.hunt||last;if(hypot(p.car.x-to.x,p.car.z-to.z)<32)p.hunt=CITY.patrol.corners(45,45+blind*9,last)[0]||null}
// They have just got out: a private quarrel is over, and so is every other
function arrive(){
 arrived=true;for(let h of crew)h.stand=null;warned=still=perched=rush=0;blind=Math.min(blind,LOST-1);spoke=0;taker=null;CITY.response.callOff()
 for(let h of fight.brawlers){let b=h.brawl;if(h.police||h.crew||!b.fights||b.out||h.rag||h.seated||!['square','wind','back','block','recover'].includes(b.act))continue
  b.fights=false;b.act='flee';b.t=0;b.wait=Math.random()*.6;b.arm=0}}

// ---------------------------------------------------------------- one of them, in every frame
function look(h,dt){
 if((h.look3=(h.look3||0)-dt)>0)return
 h.look3=.12;let {x,z}=me(),d=hypot(x-h.x,z-h.z),r=h.yaw??h.r,ahead=((x-h.x)*sin(r)+(z-h.z)*cos(r))/(d||1),knows=blind<LOST
 h.sees=!CITY.glide?.flying&&(d<2.5||ahead>(knows?-.3:.1))&&armed.sees(h,SIGHT*(walk?1:2)*(knows?1:.75)*(walk&&hero.tall<1.5?LOW:1))}
function chaseOff(h,dt){ // sent out for something else than the player, see errand()
 let b=h.brawl,p=h.unit,e=p.errand;h.how='low';h.sees=h.takes=false;h.quarry=null
 if(!b){p.aboard(h);return}
 b.about=null;if(h.rag||b.rise||b.out||b.lay)return
 if(b.act==='still'){p.through(h,dt);return}
 b.wait=.3 // never with the fists
 if(h.home&&b.act==='go'){p.goHome(h);return}
 if(!e.on()||b.act==='leave'){p.send(h);return}
 if(b.act!=='square'&&b.act!=='go')return
 let old=h.stay,q=old&&old.wild&&old.mode!=='out'&&hypot(old.at.x-h.x,old.at.z-h.z)<45?old:e.mark(h),{x,z}=q?.at||e.at(),d=hypot(x-h.x,z-h.z)
 if(hypot(h.x-p.car.x,h.z-p.car.z)>FAR_OUT*1.5){p.send(h);return}
 // near enough and in sight, or held up by a fence: a shot over their heads is heard from there, too
 if(!q||q!==old&&(d>28||d>5&&clearPath(h.x,h.z,x,z,.2,true)<1)&&!(d<45&&b.act==='go'&&b.t>2)){h.stay=null;goTo(h,[x,z],4.9,false);return}
 hold(h);h.stay=h.quarry=q;b.about=q.at;h.how='fire'}
function tend(h,dt){
 if(h.unit.errand){chaseOff(h,dt);return}
 let b=h.brawl,p=h.unit;h.how='low';if(!war||b?.act!=='square')h.safe=false;if(!b){p.aboard(h);return} // released: the player was knocked out or arrested, or is far away
 if(!arrived)arrive()
 let {x,z}=me(),d=hypot(x-h.x,z-h.z)
 if(b.out&&!h.down){h.down=true;grim=true;hot=HOT;if(clock-(hurt.get(h)??-99)>3)worse(DOWN)}
 if(p.chase&&!walk&&(h.rag||b.rise||h.scaling)&&CITY.patrol.hidden(h.x,h.z,40)){p.aboard(h);return}
 if(h.rag||b.rise||b.out){h.sees=false;return}
 if(b.act==='jack'&&measured<2.5)return // city/carjack.js: pulling the player out of the car
 if(!last&&!h.home&&!h.scaling&&b.act!=='still'){p.send(h);return} // it is over: the player was arrested, here or by somebody else
 look(h,dt);b.wait=.3 // never with the fists
 if(hot||pace>1.2){if(!h.home&&!h.scaling&&!taken&&armed.whip(h,d,dt))return} // too close: he strikes with the pistol
 else if(b.whip)b.whip=false
 if(armed.bare(h)&&walk&&!h.home&&!h.scaling&&d<9&&h.sees){hold(h);b.wait=0;return} // the player has it now, so it is down to his fists
 h.takes=walk&&h===taker&&!h.home&&(still>STILL||!hot&&(perched>HIGH_UP||warned>PATIENT))
 if(h.scaling&&h.takes&&!h.climb&&d<1.9&&Math.abs(hero.y-armed.feet(h))<1.1){engage(h,d,dt);return} // up there with the player
 if(h.scaling){p.climbing(h,d);if(h.brawl&&!h.climb&&h.sees&&h.scaling!=='go')h.how=aim(h);return}
 if(b.act==='still'){if(h.scan>0)scan(h,dt);else p.through(h,dt);return}
 if(b.act==='leave'){p.send(h);return} // on his feet again, and done with fighting
 if(h.home&&b.act==='go'&&walk){p.goHome(h);return}
 if(!walk){
  if(h.sees&&!h.home&&!p.fled()||hot&&h.sees)h.how=aim(h)
  dragged=dragged||fight.state().health<.5
  if(war&&!dragged&&!p.fled()&&d<FAR_OUT&&!h.home){h.pull=0;battle(h,d,dt);return} // nobody walks up to a car that is shot from
  if(!p.fled()&&d<FAR_OUT&&p!==grabs()&&!h.home){engage(h,d,dt);return} // the two of one car pull the player out, and the others hold them at gunpoint
  p.sitting(h,d,()=>{if(!h.told){h.told=1.3;shout(h,'outcar');spoke=4}h.told-=dt;b.wait=.3;return h.told<.05});return}
 h.told=0;dragged=false
 if(h.pull){h.pull=0;hold(h)} // the player is out of the car
 if(b.act!=='square'&&b.act!=='go')return // he has just been hit
 let far=hypot(h.x-p.car.x,h.z-p.car.z);if(d>6&&far>FAR_OUT&&(far>FAR_OUT*2||!h.sees||pace>3)){p.send(h);return} // back to the car, and on with that
 if(h.sees)h.how=aim(h)
 if(war&&(h.sees||blind<1))battle(h,d,dt)
 else if(blind<1)engage(h,d,dt);else search(h,dt)}
const aim=h=>hot>0&&(grim||warned>FAIR)&&(!war||h.turn)?'fire':'point'
// whose two go up to the player's car
let first=null
function grabs(){let able=p=>p?.phase==='out'&&p.crew.some(h=>h.on&&!h.home&&h.brawl&&!h.brawl.out);if(!able(first))first=units.filter(able).sort((p,q)=>off_(p.car)-off_(q.car))[0]||null;return first}
const hold=h=>{let b=h.brawl;if(b.act!=='square'){b.act='square';b.t=0}b.eyes=false;h.to=null}
// Walks somewhere, round the car if that is in the way. b.t is the time without getting any nearer, after which
// city/climbers.js looks for a way over things. eyes: he keeps looking at the player
function goTo(h,to,pace,eyes){
 let b=h.brawl,left=hypot(to[0]-h.x,to[1]-h.z);if(b.act!=='go'){b.act='go';b.t=0;h.to=null}
 if(!h.to||hypot(to[0]-h.to[0],to[1]-h.to[1])>3){h.to=to;h.near=99}
 if(left<h.near-.5){h.near=left;b.t=0}
 b.goal=corner(h.unit.car,h,...to)||to;b.pace=pace;b.eyes=eyes;return left}
// The player is in sight: he keeps his distance, or comes up to someone who gives up
function engage(h,d,dt){
 let b=h.brawl,{x,z}=me(),level=!walk||Math.abs(hero.y-armed.feet(h))<1.1
 if(walk&&h.takes){
  if(!level&&d<5){hold(h);return} // city/climbers.js takes him up there, see wayTo
  h.shut=d>1.6&&clearPath(h.x,h.z,x,z,.2)<1?h.shut+dt:0 // a wall in between: over it, unless a way round turns up soon
  if(d>(h.up===undefined?1.25:1.9)){h.grip=0;goTo(h,[x,z],pace>1?4.9:d>6?3.4:2,true);return}
  hold(h);if((h.grip=(h.grip||0)+dt)>GRIP)arrest();return}
 let walks=b.act==='go',near=walk?NEAR:NEAR+1
 if(walks?h.sees&&d>near+1.2&&d<STAND+1.6:h.sees&&d>near&&d<FAR){hold(h);return}
 if((h.plan=(h.plan||0)-dt)<=0||!h.stand){h.plan=.5;h.stand=place(h)}
 // Held up, by a garden wall for one: they point their pistols over it, and after a while one of the two climbs over
 if(h.stand||!h.sees||d>32)h.shut=0
 else if(h.shut||walks&&b.t>1.2){h.shut+=dt;if(h.shut<OVER||h===h.unit.crew[0]){hold(h);return}}
 if(d>FAR+4||!h.stand&&(level||!h.sees))goTo(h,[last.x,last.z],d>FAR+4?4.9:3.2,false)
 else if(h.stand&&goTo(h,h.stand,d>FAR?3.4:2.3,h.sees)>.4)return
 else hold(h)}
// A place to stand: in sight of the player, some metres off, and not on the same side as any of the others
function place(h){
 let {x,z}=me(),a=Math.atan2(h.x-x,h.z-z),others=crew.filter(o=>o!==h&&fit(o)).map(o=>Math.atan2(o.x-x,o.z-z)),apart=Math.min(.9,4.4/(others.length+1))
 for(let gap of others.length?[apart,0]:[0])for(let r of [STAND,STAND-2,STAND+3])for(let off of [0,.45,-.45,.9,-.9,1.4,-1.4,2,-2]){
  if(others.some(o=>Math.abs(angle(o,a+off))<gap))continue
  let X=x+sin(a+off)*r,Z=z+cos(a+off)*r
  if(!fight.blocked(X,Z)&&clearPath(h.x,h.z,X,Z,.25)===1&&armed.sees({x:X,z:Z,up:h.up,scale:h.scale},FAR+6))return [X,Z]}
 return null}
// The player has shot at them: nobody comes near any more. They run to where something covers them up to the chest, shoot over it, and get
// down behind it after every few shots and to load
function battle(h,d,dt){
 let b=h.brawl,p=h.pistol,at=h.stand,there=at&&hypot(at[0]-h.x,at[1]-h.z)<.6
 h.shut=0
 if((h.plan=(h.plan||0)-dt)<=0||!at||b.act==='go'&&b.t>2.5||d<RANGE[0]-2&&h.plan<2){
  h.plan=2.4+Math.random()*2
  if(!(there&&at[2]&&h.sees&&d>RANGE[0]&&d<RANGE[1]&&covered(h.x,h.z))){at=h.stand=shelter(h);there=false}}
 h.safe=false
 if(!at){if(h.sees&&d>RANGE[0]&&d<RANGE[1])hold(h);else goTo(h,[last.x,last.z],4.2,h.sees);return}
 if(!there&&goTo(h,at,4.7,h.sees)>.5)return
 hold(h);h.safe=at[2]
 if(p.aim>=0)h.spent=false;else if(!p.left&&!h.spent){h.spent=true;h.low=.7+Math.random()}
 h.low=Math.max(0,(h.low||0)-dt);if(h.safe&&(h.low>0||p.load))h.how='low'}
// Is there something right in front of somebody at X, Z that stops a bullet at the height of the belly, and nothing that stops their own?
function covered(X,Z){
 let {x,z}=me(),dx=x-X,dz=z-Z,d=hypot(dx,dz)||1,y=footing(X,Z),to=walk?hero.y:ride.y,{meets}=onfoot.solids,line=(up,far)=>{let dy=to+up-y-up,l=hypot(d,dy);return meets(X,y+up,Z,dx/l,dy/l,dz/l,far)}
 return !!line(.6,1.7)&&!line(1.42,d-(walk?.5:2.6))}
// The best place to fight from: covered if there is one, near by, at a good distance, and not where another one stands
function shelter(h){
 let {x,z}=me(),spots=[],add=(X,Z)=>{
  let d=hypot(X-x,Z-z),way=hypot(X-h.x,Z-h.z);if(d<RANGE[0]||d>RANGE[1]||way>TO_COVER)return
  let near=crew.some(o=>o!==h&&fit(o)&&hypot((o.stand?.[0]??o.x)-X,(o.stand?.[1]??o.z)-Z)<1.5);spots.push([X,Z,-.25*way-.25*Math.abs(d-BEST)-9*near])}
 for(let o of new Set([...nearbyCars,...standing.filter(o=>hypot(o.x-h.x,o.z-h.z)<TO_COVER),...units.map(p=>p.car).filter(c=>c&&!c.lost)])){ // by the bonnet or the boot, on the far side, and behind either end
  if(o.speed>.3||!(o.half||FLEET[o.kind]))continue
  let [w,l]=o.half||FLEET[o.kind].half,s=sin(o.r),c=cos(o.r),side=(o.x-x)*c-(o.z-z)*s<0?-1:1,end=(o.x-x)*s+(o.z-z)*c<0?-1:1,put=(a,b)=>add(o.x+a*c+b*s,o.z-a*s+b*c)
  put(side*(w+.5),l*.72);put(side*(w+.5),-l*.72);for(let a of [0,w*.8,-w*.8])put(a,end*(l+.5))}
 let a=Math.atan2(h.x-x,h.z-z);for(let r of [BEST,BEST-4,BEST+5])for(let off of [0,.3,-.3,.65,-.65,1.1,-1.1])add(x+sin(a+off)*r,z+cos(a+off)*r)
 let best=null,top=-1e9
 for(let [X,Z,much] of spots.sort((p,q)=>q[2]-p[2])){
  if(much+6<=top)break
  if(fight.blocked(X,Z)||clearPath(h.x,h.z,X,Z,.25)<1||!armed.sees({x:X,z:Z,scale:h.scale},RANGE[1]+2))continue
  let safe=covered(X,Z);if(safe)much+=6;if(much>top){top=much;best=[X,Z,safe]}}
 return best}
// Down behind it: the hips go down and the feet stay where they are. After the walking pose, before the arms
const knee=new V3(),feet=[new V3(),new V3()]
function duck(h,dt){
 let to=h.on&&h.safe&&!armed.limp(h)&&(h.low>0||h.pistol.load>0)?1:0;h.duck=(h.duck||0)+(to-(h.duck||0))*(1-Math.exp(-dt*9));if(h.duck<.02||armed.limp(h))return
 let {q,body:B,scale:k}=h,r=h.yaw??h.r,s=sin(r),c=cos(r),u=h.duck;feet[0].copy(q[5]);feet[1].copy(q[8])
 for(let j=0;j<15;j++){if(j===4||j===5||j===7||j===8)continue;let on=(j===0||j===3||j===6?-.12:j===2?.16:.1)*k*u;q[j].y-=.46*k*u;q[j].x+=s*on;q[j].z+=c*on}
 for(let i of [0,1])fight.reach(q,i?6:3,feet[i],knee.set(s,.3,c),(B?B.thigh:.45)*k,(B?B.shin:.45)*k)}
// Both of a car were shot, and nobody is looking: another car takes its place
function relieve(dt){
 for(let p of units){
  let gone=worst&&wanted&&p.phase==='out'&&!p.lent&&p.crew.every(h=>!h.on||h.brawl?.out),away=o=>CITY.patrol.hidden(o.x,o.z,25)
  p.fallen=gone?(p.fallen||0)+dt:0;if(p.fallen>FALLEN&&away(p.car)&&p.crew.every(h=>!h.on||away(h))){p.fallen=0;p.remove()}}}
// Nobody sees the player: first to where that was last, then to corners round about, with a look round at each
function search(h,dt){
 let b=h.brawl
 if(!h.seek||h.seekFor!==last){h.seekFor=last;h.seek=[last.x+1.2*crew.indexOf(h),last.z]}
 if(goTo(h,h.seek,blind<LOST+3?4.2:2.4,false)>1.1&&b.t<6)return
 b.act='still';h.scan=1.5+Math.random();h.seek=null
 for(let n=0;n<12&&!h.seek;n++){let r=Math.random()*2*PI,l=5+Math.random()*12,X=last.x+l*sin(r),Z=last.z+l*cos(r);if(!fight.blocked(X,Z)&&clearPath(h.x,h.z,X,Z,.3)===1)h.seek=[X,Z]}}
function scan(h,dt){h.scan-=dt;h.r+=dt*1.9*cos(h.scan*2.1);if(h.scan<=0||h.sees){h.scan=0;hold(h)}}
// for city/climbers.js: where he has to climb to, or null where walking will do
function wayTo(h,act){
 let p=h.unit;if(h.home)return p.climbTo(h,act)
 if(p.errand)return null
 if(h.takes)return p.climbTo(h,'square')
 let up=h.up!==undefined&&h.up>footing(h.x,h.z)+.6;return !h.brawl.goal||!up&&(act==='square'||h.sees&&h.shut<OVER)?null:p.climbTo(h,'go')}
// Whatever the player carries, or has just dropped, stays with the police
function arrest(words){
 let n=toll,seize=fight.state().out?null:CITY.weapons?.seize();over();taken=true
 fight.arrest('Arrested',()=>{taken=false;let kept=seize?.();law((words||(n?'Out on bail. Next time, watch the road':'The police let you go with a warning'))+(kept?`. They kept your ${kept}`:''))})}
function step(dt){
 clock+=dt
 if(indoors){indoors=false;for(let h of crew)h.unit.aboard(h)}
 if((quiet+=dt)>FORGET){quiet=0;strikes=Math.max(0,strikes-1)}
 toll=Math.max(0,toll-dt/TOLL);war=Math.max(0,war-dt)
 witnesses.step(dt);phone(dt)
 if(!out())arrived=false
 if(wanted)watch(dt)
 relieve(dt);sync();for(let p of units)p.step(dt)
 let up=taken||out()&&walk&&!hot&&still>.3&&crew.some(h=>h.sees);api.calm=!hot
 hands+=((up?1:0)-hands)*(1-Math.exp(-dt*(up?6:10)))
 api.hint=out()&&wanted&&walk&&blind<LOST?(war?'':'Stand still　Give yourself up　 ·　')+'Shift　Run　 ·　Out of their sight they lose you':''
 wail(dt)}
// The player's own hands go up while they stand still at gunpoint. mix() is the one of arm() in city/combat.js
function arm(i,mix){if(hands<.02)return;let s=i?1:-1;mix(s*.27,-.06+.006*sin(clock*2+i),-.46,[s*.12,1,-.12],[-s*.15,.1,-1],[.12,.16,.1],ease(hands))}

// ---------------------------------------------------------------- the siren
// Up and down while it is far off, and quick close by. It comes from where the car is, and sounds higher on the way here.
// Unless this is called in every frame it dies away by itself.
let siren=null,howl=0
function wail(dt){
 let c=motorCtx,at=me(),car=null,d=1e9 // that of the nearest car
 for(let p of units)if(p.phase==='coming'&&!p.car.lost){let far=hypot(p.car.x-at.x,p.car.z-at.z);if(far<d-(p.car===siren?.car?0:12)){d=far;car=p.car}}
 if(!car||muted||paused||launching||c?.state!=='running'){
  if(siren){let {tone,loud,side}=siren;siren=null;loud.gain.cancelScheduledValues(c.currentTime);loud.gain.setTargetAtTime(0,c.currentTime,.07);tone.stop(c.currentTime+.5);tone.onended=()=>side.disconnect()}
  return}
 if(!siren){
  let tone=c.createOscillator(),soft=c.createBiquadFilter(),loud=c.createGain(),side=c.createStereoPanner()
  tone.type='sawtooth';soft.type='lowpass';loud.gain.value=0;tone.connect(soft).connect(loud).connect(side).connect(c.destination);tone.start();siren={tone,soft,loud,side}}
 if(siren.car!==car){siren.car=car;siren.was=null}
 let t=c.currentTime,view=cam.matrixWorld.elements,near=siren.was===null?0:clamp((siren.was-d)/(dt||1),-45,45);siren.was=d
 siren.fast=siren.fast?d<75:d<55;howl+=dt/(siren.fast?.36:4.6)
 let w=howl%1,pitch=siren.fast?700+800*(1-w):620+780*(w<.45?ease(w/.45):1-ease((w-.45)/.55))
 siren.tone.frequency.setTargetAtTime(pitch*343/(343-near*.8),t,.018)
 siren.soft.frequency.setTargetAtTime(2600/(1+d/90),t,.05);siren.side.pan.setTargetAtTime(clamp(((car.x-at.x)*view[0]+(car.z-at.z)*view[2])/(d+6),-.8,.8),t,.05)
 siren.loud.gain.cancelScheduledValues(t);siren.loud.gain.setTargetAtTime(ambient9.value/100*.13*(walk?1:.7)/(1+(d/26)**1.35),t,.05);siren.loud.gain.setTargetAtTime(0,t+.25,.08)}

// ---------------------------------------------------------------- the markings, in the car's own space: nose towards -z
// Made for each car when it is first needed. They share the pictures
const BLUE='#12399c',YELLOW='#f6c91c',kits=new Map(),art=[]
function markings(p){
 let made=kits.get(p);if(made)return made
 let kit=CITY.patrol.livery('sedan',art),lamps=[],d=FLEET.sedan,waist=through(d.waist),rear=through(d.tail)
 let doors=kit.decal(1024,256,g=>{
  g.fillStyle=BLUE;g.fillRect(0,34,1024,150);g.fillStyle=YELLOW;g.fillRect(0,192,1024,26);g.fillRect(0,12,1024,12)
  text(g,'POLICE',512,113,132,640,'#fff')})
 kit.sides(.84,-.96,.44,.85,doors)
 let sign=kit.decal(512,128,g=>text(g,'POLICE',256,70,112,490,BLUE))
 kit.sheet((u,v)=>{let z=-1.92+.36*v;return [.58-1.16*u,waist(z)+.05,z]},18,6,sign)
 kit.sheet((u,v)=>{let y=.885+.085*v,x=-.42+.84*u;return [x,y,rear(y)+d.bow[1]+.008]},14,3,sign)
 // the blue lights on the roof
 let dark=new T.MeshStandardMaterial({color:0x17191c,roughness:.5});kit.part(dark,1.14,.035,.27,0,1.462,.2);kit.part(dark,.17,.085,.24,0,1.51,.2)
 for(let s of [-1,1]){lamps.push(kit.lamp(0x2458ff,.47,.085,.24,s*.33,1.512,.2));kit.part(dark,.05,.07,.2,s*.42,1.42,.2)}
 made={kit,lamps};kits.set(p,made);return made}
function dress(p,d){
 let car=p.cars[0];if(!car&&!kits.has(p))return
 let {kit,lamps}=markings(p);if(!kit.place(car,d))return
 let going=p.phase!=='leaving';for(let i of [0,1]){let t=(p.clock*2.1+i*.5)%1;lamps[i].on(going&&(t<.09||t>.15&&t<.24||t>.3&&t<.39))}}

// ---------------------------------------------------------------- the uniform
const CREW=14
folkLoading?.then(()=>{if(!folk.ready)return
 let body=folk[CREW]=CITY.patrol.vest(folk[4]),sign=CITY.patrol.plain(512,256,g=>{text(g,'POLICE',256,108,124,480,'#fff');g.fillStyle=YELLOW;g.fillRect(26,186,460,16)})
 for(let h of crew){h.look=CREW;h.manner={hold:CITY.patrol.back(body,sign)};armed.arm(h);h.move=(h,dt)=>{climbers.move(h,dt,wayTo,h=>h.brawl.pace);if(h.brawl){duck(h,dt);if(armed.step(h,dt,h.on?h.how:'low')&&!h.quarry)fight.alarm(h.x,h.z,true);armed.pose(h)}}}})
const api={step,lend,giveBack,tip,arrest,strike,struck,wounded,fired,get fierce(){return war>0},stabbed,ranOver,enter,crew:units[0].crew,arm,hint:'',calm:true,mini(m){for(let p of units)p.mini(m,'#3f7dff','#fff')}, // crew: the two that city/mall-guards.js borrows
 state:()=>({...units[0].state(),wanted,bad,level:level(),toll,pending,met,strikes,hot,still,blind,war,worst,warned,last,perched,grim,units:units.map(p=>p.state())}),
 siren:()=>Math.min(...units.filter(p=>p.phase==='coming'&&!p.car.lost).map(p=>off_(p.car))), // how far off the nearest one with its siren on is, or Infinity
 stir(n,harm=0){let was=[war,worst];over();if(n>=CALL){[war,worst]=was;call(harm);return}strikes=n},all:crew}
api.errand=errand
return api})()
