// What people do when the player punches their car, standing beside it or on top of it. The fist is tried against the
// bodywork here (aim, called from blowLands in index.html). A blow shakes the car and leaves a small dent. The driver
// hoots and shouts at the first one. After that it depends on them: brake hard, swerve or speed off to shake the player
// down, get out and fight, or get out and run. city/traffic.js asks wish() how the car should drive meanwhile, and
// city/riders.js lets people out and back in. The guards of city/response.js and the officers of city/police.js stop and get out at once.
CITY.tempers=(()=>{
const REACH=1.45,DOWN=2 // how far the fist gets from the eye, and down onto the car the player stands on
const COOL=14 // seconds after the last blow until a driver has got over it
const SCARED=28 // metres. Drivers nearer than this to a shot speed off.
// How likely each reaction is, for cars and for minibus taxis, with the player on the roof or beside the car
const MOODS={
 top:{car:{brake:3,swerve:3,bolt:3,fight:2,run:1},taxi:{brake:1,swerve:1.5,bolt:1,fight:6},bike:{bolt:3,brake:1}},
 side:{car:{bolt:4,shout:2,fight:3,run:1},taxi:{shout:1,bolt:.5,fight:7},bike:{bolt:4,shout:1}}} // on a bike with an order to deliver there is no time for a fight
const LAST={brake:1.3,swerve:3.2,bolt:6,shout:3} // how long each goes on, in seconds
const WORDS={hello:['Hallo!','Aweh!','Howzit!','Alles reg?','Hello, my friend!'],molo:['Molo!','Molo! Unjani?','Hello, my friend!','Hello!'],
  enough:['Los hom!','Hey! Stop it!','Yeka!','Nee, man! Los dit!','That is enough!'],stare:['Hey! Wat kyk jy?','What are you looking at?!','Wat wil jy hê?!'],come:['Hey, jy! Kom hier!','Gee my daai foon!','Hey! Where are you going?!','Kom, kom, kom!','Come here! Come here!'], // city/rough.js and city/chasers.js
  baboon:['Baboons! Run!','Haibo! It is biting!','Get it off! Get it off!','Voetsek! Voetsek!'],
 car:['Hey! Get off my car!','Voetsek!','What are you doing?!','Are you mad?!','Leave my car alone!'],taxi:['Hey! Get off my taxi!','Voetsek!','Haibo!','You want to fight?!'],bus:['Hey! Leave the bus alone!'],bike:['Hey! I am working here!','Voetsek!','What are you doing?!','Are you mad?!','Hey! Leave the bike!'],run:['Take it! Just take it!','Help!'],thief:['Hey! That is not your car!','Thief! Stop!','Haibo! They are stealing that car!','Somebody call the police!'],fare:['Hop in!','Where to?','Room for one more!'],full:['Not leaving yet, sorry!'],front:['Take the one in front, please!','The front one goes first, my friend!','Not loading yet. Get in at the front!'],terminus:['Cape Town! Everybody off, please!','Last stop, my friend!'],welcome:['Move up, move up!','Heita! Hold on tight.','Close the door nicely, please!'],off:['Sharp, I will stop just now.','Next stop, no problem.','OK, getting off here!'],stolen:['Hey! Where are you taking us?!','Stop! Let us out!','Haibo! Stop the taxi!','Driver?! That is not our driver!'],looking:['Hey! Leave them alone!','Yoh! What is wrong with you?!','Somebody call the police!','Haibo!'],shame:['Hey! Stop that!','Hey! Leave them alone!','Haibo! What are you doing?!','Yoh! What is wrong with you?!'],horror:['Somebody call the police!','Stop it! Stop!','You are going to kill somebody!','Haibo! Help them!'],her:['Hey! Leave her alone!','Get away from her!','You hit women?!','Haibo! Try that with me!','Voetsek! Don\u2019t touch her!'],mace:['Get away from me!','Leave me alone!','Don\u2019t touch me!','Stay back! I have pepper spray!'],eyes:['My eyes!','Eina! My eyes!','I can\u2019t see!'],blade:['Phone! Wallet! Now!','Give me everything!','Don\u2019t make me use this!'],keepoff:['Stay back!','Come closer and I cut you!','Voetsek! I have a knife!'],shots:['They are shooting!','Get down! Get down!','Gunshots! Run!','Haibo! They are shooting!','Hulle skiet! Hardloop!','Bayadubula! Balekani!'],film:['I am filming this!','I have got you on video!','This is going online, my friend.'],helping:['Hey! That is enough!','Leave them alone!','Come, try that with me!'],adt:['Hey! Get away from the vehicle!'],police:['Police! Step away from the car!'],
 closed:['Evening. The stadium is closed.','Sorry, no entry today.','Can I help you? We are closed.','Stadium is closed, my friend.'],back:['I said closed. Back down the steps!','Last warning. Move along!','You can\u2019t be here. Go!'],stop:['Hey! Stop!','Security! Stop right there!','Come back here!','You can\u2019t go in there!'],
 // city/genadendal-guards.js
 comedown:['Come down from there!','Get down! Now!','You have to come down some time!','There\u2019s no way out up there!'],
 residence:['This is a private residence. Move along, please.','You can\u2019t stop here. Keep walking, please.','No visitors today. Please move on.'],residence2:['Last warning! Away from the gate!','I won\u2019t ask again. Move!','Step away from the wall! Now!'],
 // the officers of city/police.js, and the people in city/witnesses.js who phone them
 halt:['Police! Don\u2019t move!','Stop! Police!','Stay where you are!','Hands where I can see them!'],dial:['Hello? Police?','Hello, police? Come quickly!'],call:['Somebody is driving into people!','They just ran somebody over!','Please hurry! People are hurt!','Yes, I can still see the car!'],backup:['Send the police! My partner is down!','He knocked my partner out!','We need the police here, now!'],taken:['They took our bakkie!','Send the police! He has our bakkie!'],last:['Stop, or we shoot!','Get down! Now!','Last warning!'],easy:['Easy now. Stay like that.','Keep your hands up!','Good. Don\u2019t move.'],down:['Come down from there!','Get down here! Slowly!'],found:['There! Stop!','Police! Stop right there!'],outcar:['Out of the car! Now!','Engine off! Get out!'],
 // city/strollers.js: the bodyguards, and those they look after
 aside:['Step back, please.','Give them some space, please.','That’s close enough.','Keep your distance, my friend.'],guns:['Back off! Now!','Get back! Get back!','Don’t come any closer!','Hands where I can see them!'],hit:['Down! Everybody down!','Get them out of here!','Contact! Move, move!'],clear:['All clear. Let’s keep moving.','We’re clear. This way, please.'],
 rich:['Lovely day for a walk.','Good day!','What a view, hey?'],richfear:['Oh my God!','Get us out of here!','Do something! We pay you for this!'],
 // city/danger.js
 rob:['Phone. Give me the phone.','Phone and wallet. Now.','Don’t shout. Just give the phone.','Where’s your phone? Give it here.'],quick:['Quick, quick!','Give it! I’m not asking again.','Come, come, come!'],gotit:['Let’s go!','Run!','Go, go, go!'],nothing:['Nothing? Voetsek!','You’ve got nothing? Get out of here!'],scared:['Leave it! Let’s go!','Somebody’s coming, go!'],
 corner:['Aweh.','Howzit, my bru.','Got a few rand for me, please?','Molo.','Sharp, sharp.'],warn:['Don’t walk here at night, hey.','Put that phone away, my friend.','They robbed someone here just now. Be careful.','Careful on this road, please.'],
 snatch:['My phone! Stop him!','Stop him! He took my phone!','Help! Thief!'],thanks:['Thank you! Thank you so much!','Enkosi! You got my phone back!','Baie dankie, hey!']}
const {hero}=onfoot,moved=new Set(),any=a=>a[Math.floor(Math.random()*a.length)]
const own=(o,x,z)=>{let u=sin(o.r),w=cos(o.r),dx=x-o.x,dz=z-o.z;return [dx*w-dz*u,dx*u+dz*w]} // to its left, and forward
const kindOf=o=>o.kind==='bus'?'bus':o.kind==='taxi'?'taxi':o.kind==='sixty60'?'bike':'car'
const manned=o=>o.run?.[3]>0 // somebody at the wheel. Of a bus it says how far the doors are open
const theirs=o=>CITY.patrol?.of(o)?.rules

// ---------------------------------------------------------------- the blow
const look=new T.Vector3()
const heightAt=(d,on)=>{let roof=d.rail?Math.max(...d.rail.map(p=>p[1]))+.03:d.half[1]>4?3:d.half[1]<1.2?1.5:2;return -on>(d.cowl??-9)&&-on<(d.zb??9)?roof:d.belt||roof}
// The car the fist meets, and where. Null when there is none.
function aim(){
 if(!walk)return null
 let e=cam.position,on_=onfoot.carrier;cam.getWorldDirection(look)
 let list=[...nearbyCars,...standing.filter(o=>Math.abs(o.x-e.x)<8&&Math.abs(o.z-e.z)<8&&!nearbyCars.includes(o))]
 for(let t=.3;t<(on_?DOWN:REACH);t+=.08){
  let x=e.x+look.x*t,y=e.y+look.y*t,z=e.z+look.z*t
  for(let o of list){
   if(!o.matrix||o.gone||t>REACH&&o!==on_)continue
   let d=FLEET[o.kind],[left,on]=own(o,x,z);if(Math.abs(left)>d.half[0]||Math.abs(on)>d.half[1]||y<o.matrix[13]+.2||y>o.matrix[13]+heightAt(d,on))continue
   return {o,x,z,left,on,above:on_===o}}}
 // on the roof, looking down ahead: they stoop for it
 return on_&&on_.matrix&&look.y<-.35?{o:on_,x:e.x,z:e.z,left:0,on:0,above:true}:null}
function struck({o,x,z,left,on,above},power=1){
 let [W,L]=FLEET[o.kind].half,u=sin(o.r),w=cos(o.r),parked=!o.on
 impactSound('car',above?4:5,person);impactSound('punch',5,person)
 // it rocks on its springs, away from the blow
 let s=o.shaking??={roll:0,nose:0,vr:0,vn:0};s.vr+=.5*power*(above?left/W*.7||.25:-Math.sign(left)*Math.min(1,Math.abs(left)/W));s.vn+=.12*power*(above?1:on/L);moved.add(o)
 if(!above&&o.kind!=='bus'){ // the dents are in the sides, so a blow on the roof leaves none
  let end=(L-Math.abs(on))<(W-Math.abs(left)),k=end?Math.sign(on):Math.sign(left);CITY.crash?.dentOther(1.5+power,o,{x,z,nx:end?u*k:w*k,nz:end?w*k:-u*k})}
 if(theirs(o)){if(manned(o))shout(o,theirs(o).id);theirs(o).provoke();return} // the two may be out on foot: then nobody in it answers
 if(!manned(o)||o.stop)return
 upset(o,above,parked)}

// ---------------------------------------------------------------- what they make of it
function pick(table,not){let list=Object.entries(table).filter(([k])=>k!==not),n=Math.random()*list.reduce((t,[,v])=>t+v,0);for(let [k,v] of list)if((n-=v)<0)return k;return list[0][0]}
function upset(o,above,parked){
 let m=o.temper??={hits:0,mood:null,t:0,calm:0},kind=kindOf(o);m.hits++;m.calm=COOL;moved.add(o)
 if(m.mood==='fight'||m.mood==='run')return
 hoot(o,m.hits>1?1.1:.5)
 if(m.hits===1||!(m.mood&&m.t>0))shout(o,kind)
 // the first blow is only a fright, though a taxi driver may have had enough already
 if(m.hits===1&&!(kind==='taxi'&&Math.random()<.5)){start(o,above&&!parked?'brake':'shout');return}
 if(m.t>0&&m.mood!=='shout')return // still at it
 let mood=kind==='bus'?'brake':pick(MOODS[above?'top':'side'][kind],m.hits>2?m.mood:null)
 if(kind!=='bus'&&kind!=='bike'&&m.hits>5)mood='fight'
 if(parked&&(mood==='bolt'||mood==='swerve'||mood==='brake'))mood='fight' // a taxi that waits at the rank
 start(o,mood)}
function start(o,mood){let m=o.temper;m.mood=mood;m.t=LAST[mood]||30;m.side=Math.random()<.5?-1:1;if(mood==='run')shout(o,'run')}
// How the car should drive, for city/traffic.js
const wish=o=>{let m=o.temper;return !m||m.t<=0?null:m.mood==='fight'||m.mood==='run'?'brake':m.mood==='shout'?null:m.mood}

// A shot was fired here: whoever is near drives off as fast as they can
function scare(x,z){for(let o of nearbyCars){
 if(!o.on||o.stop||o.kind==='bus'||theirs(o)||!(o.run?.[3]>0)||hypot(o.x-x,o.z-z)>SCARED)continue
 let m=o.temper??={hits:0,mood:null,t:0,calm:0};m.calm=COOL;moved.add(o);if(m.mood!=='fight'&&m.mood!=='run'&&m.mood!=='bolt')start(o,'bolt')}}

// ---------------------------------------------------------------- hooting and shouting
const box=document.createElement('div');box.id='shout9';box.hidden=true;document.body.append(box)
document.head.insertAdjacentHTML('beforeend','<style>#shout9{position:absolute;left:0;top:0;z-index:4;pointer-events:none;background:#fff9ea;color:#14252a;border-radius:12px;padding:6px 12px;font:bold 15px Arial;white-space:nowrap}#shout9[hidden]{display:none}</style>')
let said=null;const at=new T.Vector3()
// o: a car, or somebody on foot
function shout(o,kind){if(said&&said.o===o&&said.t>1.2)return;said={o,t:2.4,driver:!o.q&&o.kind!=='bus'&&manned(o)};box.textContent=any(WORDS[kind])}
// Whoever was at the wheel of car o and has got out of it
const outOf=o=>{let p=CITY.patrol?.of(o);return p?p.crew.find(h=>h.on):people.find(h=>h.stop?.o===o&&(h.driver||!h.seat))}
function speak(dt){
 if(!said)return
 if(said.driver&&!manned(said.o)){said.driver=false;said.o=outOf(said.o);if(!said.o){said=null;box.hidden=true;return}} // the words go with the driver, and never stay with an empty car
 said.t-=dt;let {o}=said;if(said.t<=0||o.gone||!walk&&CITY.garage?.mine!==o&&!o.police&&!o.caller||o.q&&o.rag){said=null;box.hidden=true;return}
 if(o.q)at.set(o.x,(o.up??(mall?.on?0:gnd(o.x,o.z)))+2.05,o.z);else at.set(o.x,o.matrix[13]+heightAt(FLEET[o.kind],0)+.45,o.z)
 if(onfoot.carrier===o){at.x+=sin(o.r)*2.2;at.z+=cos(o.r)*2.2}
 at.project(cam);let off=at.z>1||at.x<-1||at.x>1
 // from behind the player, or right under them, it stands at the lower edge
 let x=off?innerWidth/2:clamp((at.x+1)/2*innerWidth,140,innerWidth-140),y=off?innerHeight*.78:clamp((1-at.y)/2*innerHeight,90,innerHeight*.78)
 box.hidden=false;box.style.transform=`translate(${x|0}px,${y|0}px) translate(-50%,-100%)`}
let hooting=null
function hoot(o,long){
 if(muted||hooting)return
 let s=hooting=horn.cloneNode();s.loop=false;s.volume=clamp(.55/(1+hypot(o.x-person.x,o.z-person.z)*.08),0,1);s.playbackRate=.85+.3*Math.abs(o.x*7.3%1);s.play().catch(()=>{});setTimeout(()=>{s.pause();hooting=null},long*1000)}

// ---------------------------------------------------------------- every frame, before the traffic moves
function step(dt){
 speak(dt)
 for(let o of moved){
  let s=o.shaking,m=o.temper
  if(s){
   s.vr+=(-150*s.roll-7*s.vr)*dt;s.vn+=(-150*s.nose-7*s.vn)*dt;s.roll+=s.vr*dt;s.nose+=s.vn*dt
   if(Math.abs(s.vr)+Math.abs(s.vn)<.004&&Math.abs(s.roll)+Math.abs(s.nose)<.0006)o.shaking=null
   if(!o.on&&!o.rank&&!theirs(o))standFleet(o)} // parked cars are not moved by anyone else
  if(m){
   m.t-=dt;m.calm-=dt
   let mood=wish(o),want=mood==='swerve'?m.side*.55*sin(m.t*4.2)*ease((LAST.swerve-m.t)*3)*ease(m.t*3)*clamp((o.speed-1)/4,0,1):0,was=o.sway||0
   o.sway=was+clamp(want-was,-2.6*dt,2.6*dt);if(mood==='swerve'&&onfoot.carrier===o)hero.rocking+=(o.sway-was)*2.4
   if((m.mood==='fight'||m.mood==='run')&&!o.stop&&(o.speed||0)<.4){
    if(!CITY.riders.storm(o,m.mood==='run'))m.t=0
    m.mood=null;m.t=0;m.hits=0}
   if(m.calm<=0&&!o.sway){o.temper=null}}
  if(o.gone||!o.shaking&&!o.temper){o.sway=0;moved.delete(o)}}}
// Something thrown has met car o at p. False if it isn't one of these
function pelted(o,p){if(!o.matrix||!FLEET[o.kind])return false;let [left,on]=own(o,p.x,p.z);struck({o,x:p.x,z:p.z,left,on},.5);return true}
return {aim,struck,pelted,scare,wish,shout,speak,step}})()
