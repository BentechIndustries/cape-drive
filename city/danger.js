// How dangerous a street is, and what that is like for somebody who walks or drives there.
//
// Where: every suburb has a number from 0 to 1 in city/who.js, after the robberies that the police count there, and SPOTS
// adds the places that keep coming up in the news. When: HOURS, highest for those who are still out late at night. The two
// multiplied are risk(). mood is how much of it can be felt: it never quite goes away by day in a bad street, and there is
// next to none of it at the Waterfront.
//
// Most of what happens is only a feeling. Lamps are dead or failing, fewer people are out, the town goes quiet, and dogs, a
// siren or a shot can be heard from far off. People look round after the player. Men stand on a corner and stop talking.
// Somebody walks behind, or straight at the player, and passes. Nearly always nothing comes of it, and most of the people in
// worn clothes are just people. Once in a while two to four of them do want the phone: see "the robbery" below.
//
// To see something without the wait, open the browser's console, get out of the car and type CITY.danger.now(), or
// CITY.danger.now('tail'), 'toward', 'snatch', 'corner', and at the wheel of a car that stands still 'window'.
CITY.danger=(()=>{
const {hero}=onfoot,fight=CITY.combat,chance=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.floor(Math.random()*a.length)]
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},turnTo=(from,to)=>Math.atan2(sin(to-from),cos(to-from))
const me=()=>walk?person:pos,far=h=>{let p=me();return hypot(h.x-p.x,h.z-p.z)},tell=s=>CITY.response.tell(s),say=(h,kind)=>CITY.tempers.shout(h,WORDS[kind])
const WORDS={
 rob:['Phone. Give me the phone.','Phone and wallet. Now.','Don’t shout. Just give the phone.','Where’s your phone? Give it here.'],quick:['Quick, quick!','Give it! I’m not asking again.','Come, come, come!'],gotit:['Let’s go!','Run!','Go, go, go!'],nothing:['Nothing? Voetsek!','You’ve got nothing? Get out of here!'],scared:['Leave it! Let’s go!','Somebody’s coming, go!'],
 corner:['Aweh.','Howzit, my bru.','Got a few rand for me, please?','Molo.','Sharp, sharp.'],warn:['Don’t walk here at night, hey.','Put that phone away, my friend.','They robbed someone here just now. Be careful.','Careful on this road, please.'],
 snatch:['My phone! Stop him!','Stop him! He took my phone!','Help! Thief!'],thanks:['Thank you! Thank you so much!','Enkosi! You got my phone back!','Baie dankie, hey!']}
let clock=0

// ---------------------------------------------------------------- how dangerous
// x, z, how many metres round it, how much more dangerous than the streets about it, and the least it counts at any hour,
// because round the station and on the mountain people are robbed by day as well. Sources are in README.md.
const SPOTS=[
 [3349,503,110,.2,.25],[3529,663,130,.2,.35], // Strand Street at Long Street, and the Golden Acre
 [3760,800,170,.2,.35],[3640,1010,120,.15,.3], // the Station deck and the Grand Parade
 [5903,988,160,.25,.3], // Lower Church Street and its bridge
 [2259,392,170,.3,.35],[1660,133,260,.2,.35], // Military Road and the road up Signal Hill
 [960,2980,280,.2,.35],[6856,4090,260,.15,.35]] // Tafelberg Road, and the paths from Rhodes Memorial to the King's Blockhouse
// Most robberies in the street are reported from 5 to 7 in the morning and from 7 to 9 in the evening. After 11 there are
// few, but then hardly anybody is out, so for somebody who is the risk is highest
const HOURS=[[0,1],[4,1],[5.5,.95],[7,.55],[8,.28],[10,.2],[16,.2],[18,.38],[19.5,.62],[21,.85],[23,1]]
const known=new Map()
function area(x,z){ // of the suburb, blended over 45 metres where two of them meet
 let i=Math.round(x/20),j=Math.round(z/20),k=i*8192+j,v=known.get(k)
 if(v===undefined){v=0;for(let [u,w,s] of [[0,0,.4],[45,0,.15],[-45,0,.15],[0,45,.15],[0,-45,.15]])v+=s*CITY.who.at(i*20+u,j*20+w)[6];known.set(k,v)}
 return v}
function place(x,z,now=hour){ // [where, when]
 let more=0,least=0;for(let [X,Z,r,m,l] of SPOTS){let k=smooth(1.6-1.6*hypot(x-X,z-Z)/r);more=Math.max(more,m*k);least=Math.max(least,l*k)}
 return [Math.min(1,area(x,z)+more),Math.max(least,shareAt(HOURS,now))]}
const risk=(x,z,now)=>{let [a,b]=place(x,z,now);return a*b}
let mood=0,company=0,guarded=false,threat=0 // threat: how close somebody is who may be after the player
const DAYTIME=.42 // how much of a bad street can be felt at the safest hour
const near=[] // everybody within NEAR metres
const NEAR=26,COMPANY=[1.25,.09,.35] // on a street full of people it hardly happens

// ---------------------------------------------------------------- the street
// Lamps that nobody mends, more of them where it is dangerous and people are poor. 0: dead. Over 1: failing
const DEAD=.8,FAILING=.3
function fault(x,z){
 let much=area(x,z)*CITY.who.at(x,z)[4]/100,n=hash(x*.37+3,z*.71);return n<DEAD*much?0:n<(DEAD+FAILING)*much?2+(n*977)%1:1}
function lamp(o){ // o: a line of lights9. How much light it gives now
 let k=o.fault??=fault(o[0],o[1]);if(k<=1)return k
 let t=(clock/(9+7*(k%1))+k*5)%1;return t<.34?0:t<.44?hash(Math.floor(clock*14),k)<.5?0:.6:1}
// People who live or work here see to it that they are home before dark. For outNow() in index.html. Not where the bars are
const HOMEWARD=[[0,1],[5,1],[6.5,0],[18,0],[20.5,.8],[22,1]],EMPTY=.55,BARS=new Set(['Long Street','Kloof Street','Bree Street','Lower Main Road'])
let evening=0,seen=null
function out(h){
 if(seen!==hour){seen=hour;evening=shareAt(HOMEWARD,hour)}
 return 1-EMPTY*evening*(h.unsafe??=BARS.has(roadAt(h.homeX,h.homeZ)[1]?.n)?0:area(h.homeX,h.homeZ))}
// and those who are still out walk faster
const HURRY=.3
function hurry(h){if(!h.path||h.run||h.brawl||h.manner||h.fare||h.rag||!h.why)return;h.pace0??=h.speed;h.speed=h.pace0*(1+HURRY*mood*(mood>.35))}

// ---------------------------------------------------------------- what can be heard
const quiet=()=>muted||paused||launching||motorCtx?.state!=='running'
function voice(src,pan,loud,dull,after=0){ // through the wall of the night: soft, dull and from one side
 let c=motorCtx,t=c.currentTime+.02,tone=c.createBiquadFilter(),gain=c.createGain(),side=c.createStereoPanner(),echo=c.createDelay(.5),back=c.createGain()
 tone.type='lowpass';tone.frequency.value=dull;gain.gain.value=loud*ambient9.value/100*(walk?1:.45);side.pan.value=pan;echo.delayTime.value=.23;back.gain.value=.22
 src.connect(tone).connect(gain).connect(side).connect(c.destination);gain.connect(echo).connect(back).connect(side);src.onended=()=>setTimeout(()=>side.disconnect(),700);src.start(t+after);return t+after}
function recording(name,loud,dull){ // decoded for every use, since the longest of them takes megabytes once it is
 if(quiet())return
 motorCtx.decodeAudioData(Uint8Array.from(atob(any(CITY.nightSounds[name])),c=>c.charCodeAt(0)).buffer).then(b=>{
  if(quiet())return
  let src=motorCtx.createBufferSource();src.buffer=b;src.playbackRate.value=chance(.94,1.05);voice(src,chance(-.85,.85),loud,dull)}).catch(()=>console.warn('Could not play a sound of the night',name))}
// Somebody whistles through their fingers: nearly a pure tone that goes up and comes down again. x, z: where, or nothing for far off
function whistle(x,z){
 if(quiet())return
 let c=motorCtx,o=c.createOscillator(),d=x===undefined?60:Math.max(4,hypot(x-me().x,z-me().z)),e=cam.matrixWorld.elements,pan=x===undefined?chance(-.8,.8):clamp(((x-me().x)*e[0]+(z-me().z)*e[2])/(d+3),-.8,.8)
 let shape=c.createGain(),low=chance(1500,1750),t=c.currentTime+.02,notes=Math.random()<.5?[[0,.16],[.24,.34]]:[[0,.42]];shape.gain.value=0;o.connect(shape)
 for(let [at,long] of notes){let s=t+at;o.frequency.setValueAtTime(low,s);o.frequency.exponentialRampToValueAtTime(low*1.62,s+long*.45);o.frequency.exponentialRampToValueAtTime(low*(notes.length>1&&!at?1.55:1.08),s+long)
  shape.gain.setValueAtTime(0,s);shape.gain.linearRampToValueAtTime(1,s+.03);shape.gain.setValueAtTime(1,s+long-.05);shape.gain.linearRampToValueAtTime(0,s+long)}
 let src={connect:n=>shape.connect(n),start:s=>{o.start(s);o.stop(s+.75)},set onended(f){o.onended=f}};voice(src,pan,.34/(1+(d/16)**1.4)+.012,9000/(1+d/22))}
function alarm(){ // of a car, some streets away
 if(quiet())return
 let c=motorCtx,o=c.createOscillator(),t=c.currentTime+.02,n=Math.round(chance(9,22)),fast=chance(.19,.3),low=chance(620,760);o.type='square'
 for(let i=0;i<n*2;i++)o.frequency.setValueAtTime(i%2?low*1.42:low,t+i*fast)
 let src={connect:g=>o.connect(g),start:s=>{o.start(s);o.stop(s+n*2*fast)},set onended(f){o.onended=f}};voice(src,chance(-.85,.85),.022,900)}
function tap(){ // knuckles on glass
 if(quiet())return
 let c=motorCtx;for(let i of [0,1,2]){let t=c.currentTime+.02+i*.17,o=c.createOscillator(),g=c.createGain();o.frequency.value=1250;o.type='triangle';g.gain.setValueAtTime(.2*ambient9.value/100,t);g.gain.exponentialRampToValueAtTime(.0008,t+.07);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.09)}}
// What there is, how often against the others, and the hours for it. A shot is rare, and never two within five minutes
const NOISES=[
 {w:5,go:()=>recording('dogs',chance(.12,.3),chance(1500,3200)),when:()=>night>.5},
 {w:1.6,go:()=>recording('siren',chance(.09,.22),chance(1100,2200))},
 {w:1,go:()=>recording('glass',chance(.14,.32),chance(2400,4200)),when:()=>night>.5},
 {w:1.1,go:()=>alarm()},
 {w:1.1,go:()=>whistle(),when:()=>mood>.45},
 {w:.7,go:()=>{shotAt=clock;recording('bang',chance(.22,.45),chance(900,1800))},when:()=>night>.7&&mood>.6&&clock-shotAt>300}]
let shotAt=-999,noise=chance(10,25)
function noises(dt){
 if((noise-=dt)>0)return
 noise=chance(9,30)/clamp(mood,.12,1)*(night<.5?2:1);if(mood<.18)return
 let list=NOISES.filter(o=>!o.when||o.when()),n=Math.random()*list.reduce((s,o)=>s+o.w,0);for(let o of list)if((n-=o.w)<0)return o.go()}
// Under everything a very low note, which grows as somebody comes nearer, and near the end a heart
let hum=null,beat=0
function dread(dt){
 let c=motorCtx;if(quiet()){if(hum)hum.level=0;return}
 if(!hum){if(threat<.05)return
  let gain=c.createGain(),low=c.createBiquadFilter();gain.gain.value=0;low.type='lowpass';low.frequency.value=260
  for(let [f,k,type] of [[55,.5,'sawtooth'],[55.7,.5,'sawtooth'],[82.6,.22,'sawtooth'],[220.8,.05,'sine']]){let o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.value=k;o.connect(g).connect(low);o.start()}
  low.connect(gain).connect(c.destination);hum={gain,level:0}}
 let want=.11*smooth((threat-.12)/.75);if(Math.abs(want-hum.level)>.002||!want&&hum.level){hum.level=want;hum.gain.gain.setTargetAtTime(want*ambient9.value/100,c.currentTime,want?1.1:1.8)}
 if(threat<.6||(beat-=dt)>0)return
 beat=60/(62+45*threat);for(let [at,k] of [[0,1],[.2,.6]]){let t=c.currentTime+.02+at,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(72,t);o.frequency.exponentialRampToValueAtTime(41,t+.13);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2*k*(threat-.45)*ambient9.value/100,t+.015);g.gain.exponentialRampToValueAtTime(.0008,t+.17);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.2)}}
let still=1 // how much of the noise of the town is left
document.head.insertAdjacentHTML('beforeend',`<style>#dread9{position:absolute;inset:0;z-index:2;pointer-events:none;background:radial-gradient(ellipse at center,transparent 48%,#020308 118%)}#dread9[hidden]{display:none}
body.nophone9 #map{filter:grayscale(1) brightness(.12)}#nophone9{display:none;position:absolute;pointer-events:none;color:#fff9ea;font:bold 13px Arial;text-align:center;text-shadow:0 1px 3px #000}body.nophone9 #nophone9{display:grid;place-content:center}</style>`)
document.body.insertAdjacentHTML('beforeend','<div id="dread9" hidden></div>')
map.insertAdjacentHTML('afterend','<div id="nophone9">No phone</div>')
const dreadBox=document.getElementById('dread9'),noPhone=document.getElementById('nophone9');let shown=0

// ---------------------------------------------------------------- where the player looks
const look=new T.Vector3()
const facing=(x,z)=>{cam.getWorldDirection(look);let dx=x-cam.position.x,dz=z-cam.position.z,d=hypot(dx,dz)||1;return [(dx*look.x+dz*look.z)/d/(hypot(look.x,look.z)||1),d]} // 1 for straight ahead, and how far
const clear=(x,z,u,w)=>clearPath(x,z,u,w,.3)===1
const hidden=(x,z)=>{let [c,d]=facing(x,z);return d>88||d>13&&c<-.15||d>19&&clearPath(cam.position.x,cam.position.z,x,z,.45,true)<1}
const inView=(h,most=45)=>{let [c,d]=facing(h.x,h.z);return c>.72&&d<most&&clearPath(cam.position.x,cam.position.z,h.x,h.z,.45,true)===1}
const level=(x,z)=>!deckAt(x,z,1e9)&&Math.abs(gnd(x,z)-gnd(me().x,me().z))<4
// One try at a place out of the player's sight from which somebody can walk over, straight or round one corner. dir: which way
// it should lie from the player, give or take wide. {x, z, via: the corner}
function corner(from,to,dir=0,wide=PI){
 let p=me(),r=dir+chance(-wide,wide),d=chance(from,to),x=p.x+d*sin(r),z=p.z+d*cos(r)
 if(fight.blocked(x,z)||houseAt(x,z)||!level(x,z)||!hidden(x,z)||near.some(o=>hypot(o.x-x,o.z-z)<1))return null
 if(clear(x,z,p.x,p.z))return {x,z,via:[]}
 for(let n=0;n<5;n++){let a=Math.random()*2*PI,l=chance(4,20),u=p.x+l*sin(a),w=p.z+l*cos(a);if(!fight.blocked(u,w)&&clear(u,w,p.x,p.z)&&clear(x,z,u,w))return {x,z,via:[[u,w]]}}
 return null}
// A new person there, who is on nobody's list. p: who, as from CITY.who
function somebody(x,z,p){
 let h=CITY.carjack.someone(x,z);h.jacker=false;CITY.who.wear(h,p);h.r=Math.atan2(me().x-x,me().z-z);people.push(h);made.add(h);return h}
const POOR={worn:true} // one of the bodies in worn-out clothes, city/worn-data.js
const man=(x,z,poor=.65)=>Math.random()<poor?CITY.who.poor(POOR):{...CITY.who.person(x,z),woman:false}
const made=new Set() // everybody who is only here for this, until they are gone again

// ---------------------------------------------------------------- heads and hands
// h.eyesOn: 'you', somebody else, or an angle to one side. Without it they look where they like
const headTo=new T.Quaternion(),tilt=new T.Quaternion()
function turnHead(h){
 let b=h.brawl;if(h.rag||h.tossed||h.flat||b&&(b.lay||b.rise||b.out||b.fights))return
 let now=performance.now()/1000,dt=Math.min(.1,now-(h.eyed??now)),yaw_=h.yaw??h.r,on=h.eyesOn,to=0,nod=.04;h.eyed=now
 h.eyeing=clamp((h.eyeing||0)+(on===undefined?-dt:dt)*2.6,0,1);if(!h.eyeing)return
 if(on==='you'){let p=walk?cam.position:pos,y=walk?cam.position.y:ride.y+1.1;to=Math.atan2(p.x-h.x,p.z-h.z)-yaw_;nod=clamp(Math.atan2((h.up??gnd(h.x,h.z))+h.q[2].y-y,hypot(p.x-h.x,p.z-h.z)),-.6,.6)}
 else if(typeof on==='number'){to=on;nod=.22}
 else if(on)to=Math.atan2(on.x-h.x,on.z-h.z)-yaw_
 to=clamp(Math.atan2(sin(to),cos(to)),-1.2,1.2);let k=1-Math.exp(-dt*6);h.headAt=(h.headAt??0)+(to-(h.headAt??0))*k;h.nodAt=(h.nodAt??0)+(nod-(h.nodAt??0))*k
 fRot[2].slerp(headTo.setFromAxisAngle(upVector,yaw_+h.headAt).multiply(tilt.setFromAxisAngle(xAxis,h.nodAt)),smooth(h.eyeing))}
const eyes={bones:turnHead}
// Right hand and left: across from the middle of the chest towards that arm's own side, up from the shoulders, forward, and
// where the elbow points. A null leaves the arm alone
const HANDS={
 pockets:[[[.17,-.47,.07],[.9,-.5,-.6]],[[.17,-.47,.07],[.9,-.5,-.6]]],
 pouch:[[[.055,-.36,.16],[1,-.6,-.25]],[[.055,-.36,.16],[1,-.6,-.25]]],
 phone:[[[.05,-.17,.3],[.7,-1,.1]],null],
 give:[[[.1,-.1,.56],[.5,-1,0]],null],
 smoke:[[[.03,.13,.17],[.8,-1,.25]],[[.17,-.47,.07],[.9,-.5,-.6]]],
 head:[[[.13,.2,.06],[1,-.1,.4]],[[.13,.2,.06],[1,-.1,.4]]],
 handle:[[[.1,-.42,.5],[.6,-1,-.3]],null],
 peer:[[[.15,.11,.27],[1,-.5,0]],[[.15,.11,.27],[1,-.5,0]]],
 fold:[[[-.01,-.27,.19],[1,-.75,.05]],[[.01,-.21,.23],[1,-.75,.05]]]}
const pocket=h=>h.look===40||h.look===43?'pouch':'pockets' // the two in a hoodie have one in front
const hand=new T.Vector3(),elbow=new T.Vector3()
function hands(h,dt){
 let want=h.does||'';if(want!==h.doing){h.held9=Math.max(0,(h.held9||0)-dt*4.5);if(!h.held9)h.doing=want}else h.held9=Math.min(1,(h.held9||0)+dt*2.6)
 let w=smooth(h.held9||0),{q,body:B,scale:k}=h;if(!w||!h.doing||!B)return
 let s=sin(h.yaw),c=cos(h.yaw),talk=h.doing==='talk',t=clock+(h.step0||0)*3
 for(let n of [1,0]){
  let j=n?12:9,side=n?1:-1,o=talk?n===(h.step0*9|0)%2?[[.12+.05*sin(t*2.1),-.2+.07*sin(t*3.7),.27+.06*sin(t*2.9)],[.8,-1,0]]:null:HANDS[h.doing]?.[n?0:1];if(!o)continue
  let [at,e]=o,a=side*at[0]*k,f=at[2]*k,y=q[1].y+(at[1]-.03)*k
  hand.set(q[1].x+c*a+s*f,y,q[1].z-s*a+c*f).lerp(q[j+2],1-w);elbow.set(c*side*e[0]+s*e[2],e[1],-s*side*e[0]+c*e[2]);fight.reach(q,j,hand.clone(),elbow.clone(),B.upper*k,B.fore*k)}}
// The knees give and the trunk bends from the hips, for a look into a car
function bow(h,dt){
 let to=h.part?.bow||0,k=h.bent=(h.bent||0)+(to-(h.bent||0))*(1-Math.exp(-dt*5)),{q,body:B,scale:l}=h;if(k<.01||!B)return
 for(let i of [0,1,2,3,6,9,10,11,12,13,14])q[i].y-=.13*k*l
 for(let j of [3,6])fight.reach(q,j,q[j+2].clone(),elbow.set(sin(h.yaw),.2,cos(h.yaw)).clone(),B.thigh*l,B.shin*l)
 elbow.set(cos(h.yaw),0,-sin(h.yaw));for(let i of [1,2,9,10,11,12,13,14])q[i].sub(q[0]).applyAxisAngle(elbow,k).add(q[0])}
// A phone that lights up the hand, and the glow of a cigarette
const thing=(g,m)=>{let o=new T.Mesh(g,m);o.visible=false;o.frustumCulled=false;o.userData.solid=false;S.add(o);handheld.push(o);return o}
const phones=[0,1].map(()=>thing(new T.BoxGeometry(.074,.152,.01),new T.MeshBasicMaterial({color:0x8fb4cc})))
const embers=[0,1].map(()=>thing(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xff5a18})))
function hold(h){
 let up=(h.up??gnd(h.x,h.z))+(h.lift||0),s=sin(h.yaw??h.r),c=cos(h.yaw??h.r),p=h.q[14]
 if(h.doing==='phone'&&h.held9>.6){let o=phones.find(o=>!o.visible);if(o){o.position.set(p.x+s*.05,p.y+up+.07,p.z+c*.05);o.rotation.set(-.5,h.yaw,0,'YXZ');o.material.color.setHex(0x8fb4cc).multiplyScalar(1+1.6*night);o.visible=true}}
 if(h.smokes&&!h.brawl&&night>.3){let o=embers.find(o=>!o.visible);if(o){let d=hypot(h.x-cam.position.x,h.z-cam.position.z),draws=h.doing==='smoke'&&h.held9>.8;o.position.set(p.x+s*.08,p.y+up+.03,p.z+c*.08);o.scale.setScalar(Math.max(.007,d*.00075)*(draws?1.7:1));o.material.color.setRGB(draws?6:2.2,draws?1.5:.45,.12);o.visible=true}}}
eyes.hold=hold

// ---------------------------------------------------------------- people look round after the player
const staring=new Map(),STARE=.75 // how likely somebody is to do it who passes in the worst of streets
const MOST=()=>mood>.6?4:2
function stares(){
 for(let [h,t] of staring){
  if(clock<t&&far(h)<18&&h.manner===eyes&&!h.brawl)continue
  h.eyesOn=undefined;if(clock>t+.8||h.manner!==eyes||h.brawl){staring.delete(h);if(h.manner===eyes&&!h.part)h.manner=undefined}}
 if(mood<.16||staring.size>=MOST()||!walk&&measured>9)return
 for(let h of near){
  if(!h.path||h.run||clock<(h.looked||0)||!CITY.who.ours(h)||far(h)>15)continue
  h.looked=clock+chance(5,12);if(Math.random()>STARE*mood||!clear(h.x,h.z,me().x,me().z))continue
  h.manner=eyes;h.eyesOn='you';staring.set(h,clock+chance(2.5,7));if(staring.size>=MOST())return}}

// ---------------------------------------------------------------- men on a corner
// They stand together and talk, and stop when the player comes near. By day some greet, and anybody can be among those. sour: these don't.
const groups=[],HEARS=14
function gather(){ // one try at a place on a pavement by a wall, out of sight
 let p=me(),r=Math.random()*2*PI,d=chance(42,95),x=p.x+d*sin(r),z=p.z+d*cos(r),kerb=roadAt(x,z)[0]
 if(kerb<1.2||kerb>7||!level(x,z)&&Math.abs(gnd(x,z)-gnd(p.x,p.z))>14||deckAt(x,z,1e9)||!hidden(x,z)||groups.some(g=>hypot(g.x-x,g.z-z)<45))return
 if(area(x,z)<.3||![[0,0],[1.1,0],[-1.1,0],[0,1.1],[0,-1.1]].every(([u,w])=>openGround(x+u,z+w)&&offRoad(x+u,z+w)&&!fight.blocked(x+u,z+w)))return
 let wall=[0,1,2,3,4,5,6,7].find(i=>houseAt(x+3*sin(i*PI/4),z+3*cos(i*PI/4)));if(wall===undefined)return
 let late=night>.5,n=any([2,2,3,3,4]),g={x,z,men:[],late,sour:late||Math.random()<.65*smooth((area(x,z)-.4)/.45),turn:0,near:false,least:99,done:false},from=Math.random()*2*PI,l=[0,0,.46,.58,.68][n]
 for(let i=0;i<n;i++){let a=from+i*2*PI/n,h=somebody(x+l*sin(a),z+l*cos(a),g.sour||Math.random()<.5?man(x,z):CITY.who.person(x,z));h.r=h.stand=a+PI;h.mates=g;h.manner=stander;h.rests=any([pocket(h),pocket(h),pocket(h),'fold','']);h.does=h.rests;h.smokes=late&&i===0&&Math.random()<.6;h.puff=chance(2,6);h.alert=0;g.men.push(h);pose(h)}
 groups.push(g)}
const stander={bones:turnHead,hold,pose(h,dt){
 let g=h.mates;if(!g||h.brawl)return
 let you=g.near&&clock>h.alert,want=you&&h.bold&&g.d<9?Math.atan2(me().x-h.x,me().z-h.z):h.stand
 h.r+=turnTo(h.r,want)*(1-Math.exp(-dt*2.2));h.eyesOn=you?'you':g.says&&g.says!==h?g.says:g.men.find(o=>o!==h)
 h.frown=you&&g.sour?.75:undefined
 if(h.smokes&&(h.puff-=dt)<0)h.puff=chance(6,11)
 h.does=h.smokes&&h.puff>0&&h.puff<1.7?'smoke':!you&&g.says===h?'talk':h.rests
 hands(h,dt)}}
function corners(dt){
 for(let i=groups.length-1;i>=0;i--){
  let g=groups[i];g.men=g.men.filter(h=>h.mates===g&&people.includes(h));let d=g.d=hypot(g.x-me().x,g.z-me().z)
  if(!g.men.length||d>150||d>105&&hidden(g.x,g.z)||g.late!==night>.5&&hidden(g.x,g.z)&&d>40){for(let h of g.men)if(!h.brawl)drop(h);else h.mates=null;groups.splice(i,1);continue}
  if((g.turn-=dt)<0){g.turn=chance(1.8,4.5);g.says=any(g.men)}
  // one of them has been attacked: the others don't stand by
  let hit=g.men.find(h=>h.brawl&&h.brawl.act!=='watch');if(hit){for(let h of g.men){h.mates=null;if(h!==hit&&!h.rag&&Math.random()<.75)Object.assign(fight.involve(h,fight.willFight(h)),{wait:chance(.2,.9)})}groups.splice(i,1);continue}
  if((g.check=(g.check||0)-dt)>0)continue
  g.check=.3;let on=d<HEARS&&(walk||measured<9)&&clear(g.x,g.z,me().x,me().z)
  if(on&&!g.near){for(let h of g.men){h.alert=clock+chance(.1,1.4);h.bold=Math.random()<.6}}
  if(on||d>HEARS+5)g.near=on
  if(!walk)continue
  g.least=Math.min(g.least,d);if(g.done||g.least>9||d<g.least+2.5)continue
  g.done=true // the player has gone past
  if(!g.sour){if(Math.random()<.45)say(any(g.men),'corner')}
  else if(Math.random()<.4*mood){let h=any(g.men);whistle(h.x,h.z);if(Math.random()<.5)setTimeout(()=>whistle(),chance(1200,2600))} // and somebody answers
  if(g.sour&&g.men.length>2&&!tail&&!job&&Math.random()<.4*mood)followFrom(any(g.men))}
 let most=mood>.5?2:mood>.24?1:0;if(groups.length<most&&(gather.wait=(gather.wait??2)-dt)<0){for(let n=0;n<3;n++)gather();if(groups.length)gather.wait=chance(.3,.6)*(groups.length>=most?40:1)}}

// ---------------------------------------------------------------- those who are up to something
// h.part: what they are doing. role, to: where they go, pace, face: which way they turn when they stand. Everything about
// walking and being hit is city/combat.js's: they are in its list, with act 'go', until somebody lays a hand on them.
const cast=new Set()
function enlist(h,role,more){
 h.mates=null;staring.delete(h);let b=fight.involve(h,false);Object.assign(b,{act:'go',fights:false,wait:0,t:0,goal:[h.x,h.z]});h.smokes=false;h.does='';h.frown=undefined
 h.move=move;h.manner=eyes;h.eyesOn=undefined;h.part={role,to:null,pace:1.5,t:0,via:[],...more};cast.add(h);return h.part}
function move(h,dt){
 let b=h.brawl,o=h.part;if(!o||h.rag||b.act!=='go'||b.rise||b.lay||b.out){hitBack(h);fight.live(h,dt);return}
 if(b.still>0){b.still-=dt;return}
 b.t+=dt;o.t+=dt;let r=false
 if(o.role==='off'){let p=me(),dx=h.x-p.x,dz=h.z-p.z,c=cos(o.turn),s=sin(o.turn);r=fight.go(h,dx*c+dz*s,dz*c-dx*s,o.pace,dt);if(r===false)o.turn=chance(-1.5,1.5)}
 else if(o.to){let dx=o.to[0]-h.x,dz=o.to[1]-h.z,d=hypot(dx,dz);if(d>.3&&o.pace>.2)r=fight.go(h,dx,dz,Math.min(o.pace,Math.max(.6,d*2.4)),dt)}
 if(r!==false)fight.face(h,r,dt,6);else{h.speed=1.2;h.run=false;if(o.face!==undefined)fight.face(h,o.face==='you'?Math.atan2(me().x-h.x,me().z-h.z):o.face,dt,6)}
 pose(h);bow(h,dt);hands(h,dt)}
// They are out to rob somebody. Some of them carry a knife (city/knives.js says who), and draws() has them get it out once it
// comes to a fight. Nobody tries it with a player who has a pistol in the hand.
function crook(h){if(h.robber)return h;h.robber=h.jacker=true;h.hides=CITY.knives?.has(h)?'knife':'';return h}
const draws=h=>{if(h.hides)h.spare=.01},pistol=()=>CITY.weapons?.inHand==='pistol'
// The player or a car has hit them: from here on it is a fight like any other
function hitBack(h){
 let o=h.part,b=h.brawl;h.part=h.move=null;h.eyesOn=undefined;h.does='';h.frown=undefined
 if(b&&!b.out&&!h.rag&&(b.fights=o?.role==='robber'||fight.willFight(h)))draws(h);if(o?.role==='robber'&&job)job.hit=true}
function leave(h,pace=chance(1.35,1.75),turn=chance(-.6,.6)){let o=h.part;if(!o)return;Object.assign(o,{role:'off',pace,turn,t:0,to:null,bow:0});h.eyesOn=undefined;h.does='';h.frown=undefined}
function drop(h){cast.delete(h);made.delete(h);staring.delete(h);if(h.brawl)fight.unwatch(h);h.part=h.move=h.mates=null;h.manner=undefined;h.eyesOn=undefined;moveAway(h)}
function tidy(){
 for(let h of cast){
  if(h.part?.role==='off'&&far(h)>20&&hidden(h.x,h.z)){drop(h);continue}
  if(h.part?.role==='home'){let [x,z]=h.part.to;if(hypot(x-h.x,z-h.z)<.4||h.part.t>12){cast.delete(h);h.part=h.move=null;h.manner=undefined;h.eyesOn=undefined;fight.resume(h)}continue} // a passer-by goes on with their walk
  if(h.brawl){if(made.has(h)){h.homeX=h.x;h.homeZ=h.z}continue}
  cast.delete(h);h.part=h.move=null;h.robber=h.jacker=false;h.manner=undefined;h.eyesOn=undefined;if(made.has(h))drop(h)}
 for(let h of made)if(!people.includes(h)){made.delete(h);cast.delete(h)}
 for(let h of made)if(!h.brawl&&!h.mates)drop(h)}

// ---------------------------------------------------------------- somebody walks behind the player
const trail=[] // where the player has walked, as [x, z, metres so far]
let tail=null
function record(){
 let q=trail.at(-1);if(!walk||Math.abs(hero.y-gnd(person.x,person.z))>.9){trail.length=0;return}
 if(!q||hypot(q[0]-person.x,q[1]-person.z)>.6){if(q&&hypot(q[0]-person.x,q[1]-person.z)>4)trail.length=0;trail.push([person.x,person.z,q?q[2]+hypot(q[0]-person.x,q[1]-person.z):0]);if(trail.length>90)trail.shift()}}
function follow(){ // one try at a place on the player's own way, some way back
 let end=trail.at(-1);if(!end)return false
 let back=chance(15,30),q=trail.find(q=>end[2]-q[2]<back);if(!q||end[2]-q[2]<13||!hidden(q[0],q[1])||fight.blocked(q[0],q[1]))return false
 followFrom(somebody(q[0],q[1],man(q[0],q[1],.75)),q[2]);return true}
function followFrom(h,s){tail=h;enlist(h,'tail',{s:s??trail[0]?.[2]??0,act:'walk',gap:chance(9,14),until:chance(38,105),looks:0,seen:0,idle:0,fast:0,told:0,hid:0});h.tread=.8}
function tailStep(dt){
 let h=tail,o=h.part,end=trail.at(-1);if(!o||o.role!=='tail'){tail=null;return}
 let d=far(h),pace=hypot(vx,vz)
 if(!walk||!end&&(o.lost=(o.lost||0)+dt)>4||d>50||o.t>o.until&&o.act==='walk'){tail=null;leave(h);return}
 if(!end){o.to=null;return}
 let q=trail.find(q=>q[2]>o.s);if(q&&hypot(q[0]-h.x,q[1]-h.z)<.8){o.s=q[2];q=trail.find(q=>q[2]>o.s)}
 let behind=q?end[2]-q[2]+hypot(q[0]-h.x,q[1]-h.z):d
 // the player looks round. He looks away, and after that he may think better of it
 if((o.look=(o.look||0)-dt)<0){o.look=.15;o.watched=inView(h)}
 if(o.watched){o.seen+=dt;o.hid=0;if(o.seen>.3&&!o.caught){o.caught=true;o.looks++;o.gap+=chance(1,3);if(Math.random()<.28*o.looks){tail=null;leave(h,1.5,any([-1,1])*chance(1,1.5));return}h.eyesOn=any([-1,1,.9,-.9]);h.does=Math.random()<.4?'phone':pocket(h)}}
 else if((o.hid+=dt)>1.6){o.caught=false;o.seen=0;h.eyesOn='you';h.does=pocket(h)}
 o.idle=pace<.35?o.idle+dt:0;o.fast=pace>3.6?o.fast+dt:0
 if(o.act==='walk'){
  o.to=q||null;o.pace=clamp(pace+(behind-o.gap)*.35,0,2.5)
  if(o.fast>.7){o.runs??=Math.random()<.4;if(o.runs&&o.fast<6.5&&behind>6)o.pace=4.7}
  if(o.idle>1.1&&behind<o.gap+4){o.act='wait';o.for=chance(3.5,8);o.to=null;if(!o.watched){h.eyesOn=any([-1,1]);h.does=Math.random()<.5?'phone':pocket(h)}}
 }else if(o.act==='wait'){
  o.to=null;if(pace>.8)o.act='walk'
  else if((o.for-=dt)<0){let dx=person.x-h.x,dz=person.z-h.z,l=hypot(dx,dz)||1,s=any([-1.2,1.2]);dx/=l;dz/=l;o.act='past';o.pace=1.75;o.way=[[person.x-dz*s,person.z+dx*s],[person.x-dz*s+dx*28,person.z+dz*28+dx*s]];h.does=pocket(h)}
 }else{ // he comes past after all
  let [a,b]=o.way,on=o.on||hypot(a[0]-h.x,a[1]-h.z)<.9;if(on&&!o.on)o.on=true;o.to=on?b:a;h.eyesOn=d<8?'you':undefined;if(on&&d>9||o.t>o.until+25){tail=null;leave(h,1.7,0);return}}
 if(d<17&&!o.looks)o.told+=dt;if(o.told>5&&o.told<90){o.told=99;tell('There are footsteps behind you')}
 fear(d<24?.22+.3*(1-d/24):0)}
const fear=n=>{if(n>worst)worst=n}
let worst=0

// ---------------------------------------------------------------- somebody comes straight at the player, and walks past
let comer=null
function toward(){
 let dir=heading(),q=corner(24,52,dir,.8);if(!q)return false
 comer=somebody(q.x,q.z,man(q.x,q.z,.7));enlist(comer,'toward',{via:q.via,pace:chance(1.55,1.85),side:any([-1,1])*chance(.75,1)});comer.does=pocket(comer);return true}
const heading=()=>hypot(vx,vz)>.5&&walk?Math.atan2(vx,vz):Math.atan2(-sin(yaw),-cos(yaw))
function comerStep(dt){
 let h=comer,o=h.part;if(!o||o.role!=='toward'){comer=null;return}
 let d=far(h),p=me();if(!walk||o.t>45||d>70){comer=null;leave(h);return}
 round(h,o,dt);if(o.via.length){o.to=o.via[0];return}
 if(!o.past){
  let dx=p.x-h.x,dz=p.z-h.z,l=d||1,lead=clamp(d/4,0,2),X=p.x+vx*lead-dz/l*o.side,Z=p.z+vz*lead+dx/l*o.side;o.to=[X,Z]
  if(d<13)h.eyesOn='you';h.frown=d<13?.6:undefined
  if(d<6||o.t>30){let u=X-h.x,w=Z-h.z,k=hypot(u,w)||1;o.past=[X+u/k*26,Z+w/k*26]} // from here on straight ahead
 }else{o.to=o.past;if(d>7)h.eyesOn=h.frown=undefined;else if(d<2.4&&!o.said){o.said=true;if(Math.random()<.25)say(h,night>.5?'warn':'corner')}if(d>13||o.t>40){comer=null;leave(h,o.pace,0);return}}
 let ahead=(h.x-p.x)*vx+(h.z-p.z)*vz>-1||!o.past;fear(d<20?(.15+.38*(1-d/20))*(ahead?1:.5):0)}

// ---------------------------------------------------------------- somebody else's phone
let theft=null
function snatch(){
 let list=people.filter(h=>h.path&&!h.run&&far(h)>9&&far(h)<58&&CITY.who.ours(h)&&inView(h,60));if(!list.length)return false
 let v=any(list),r=Math.random()*2*PI,d=chance(12,26),x=v.x+d*sin(r),z=v.z+d*cos(r)
 if(fight.blocked(x,z)||houseAt(x,z)||!level(x,z)||!hidden(x,z)||!clear(x,z,v.x,v.z))return false
 let h=crook(somebody(x,z,CITY.who.poor(POOR)));enlist(h,'thief',{pace:chance(4.7,5.3)});theft={h,v,at:null};return true}
function theftStep(dt){
 let {h,v}=theft,o=h.part
 if(!theft.at){
  if(!o||o.role!=='thief'||o.t>9||v.brawl||v.rag||!people.includes(v)){if(o)leave(h,4.6);theft=null;return}
  o.to=[v.x,v.z];if(hypot(v.x-h.x,v.z-h.z)>.85)return
  theft.at=clock;theft.loot=true;let spot=[v.x,v.z];enlist(v,'victim',{to:null,face:Math.atan2(h.x-v.x,h.z-v.z),spot});v.own=true;say(v,'snatch');fight.alarm(v.x,v.z,true,0)
  let away=Math.atan2(v.x-h.x,v.z-h.z)+chance(-.7,.7);o.role='off';o.pace=chance(5,5.5);o.turn=0;o.way=away;h.does='phone';impactSound('jump',2,h);return}
 let t=clock-theft.at,p=v.part
 if(p?.role==='victim'){ // a few steps after him, then hands on the head
  v.eyesOn=h;p.pace=3.6;p.to=t<2.4&&people.includes(h)?[h.x,h.z]:null;p.face=Math.atan2(h.x-v.x,h.z-v.z);v.does=t>2.4&&t<8?'head':''
  if(t>10){p.role='home';p.to=p.spot;p.pace=1.3;p.t=0;v.does='';v.eyesOn=undefined}}
 // the player has stopped him
 if(theft.loot&&(h.brawl?.out||h.rag)&&far(h)<3){theft.loot=false;tell('You stopped the thief');if(p&&people.includes(v)){v.eyesOn='you';p.role='victim';theft.at=clock-5;p.face='you';say(v,'thanks')}}
 if(t>16&&(!p||p.role!=='victim')||t>40)theft=null}

// ---------------------------------------------------------------- at the window of a car that stands still
let knocker=null,parked9=0
function window_(){
 let q=null;for(let n=0;n<4&&!q;n++)q=corner(13,28)
 if(!q)return false
 let [x,z]=beside(nearSide(q.via[0]?{x:q.via[0][0],z:q.via[0][1]}:q));if(fight.blocked(x,z))return false
 let h=knocker=somebody(q.x,q.z,CITY.who.poor(POOR));enlist(h,'window',{via:q.via,pace:chance(1.7,2.1),act:'come',bad:!gone&&Math.random()<.3});h.does=pocket(h);return true}
// He comes to the window on his own side of the car: 1 is the left, where nobody sits, and -1 the driver's
const nearSide=h=>(pos.x-h.x)*cos(a)-(pos.z-h.z)*sin(a)>0?1:-1
const beside=side=>{let w=side*(ours.half[0]+.7);return [pos.x-cos(a)*w-sin(a)*.5,pos.z+sin(a)*w-cos(a)*.5]}
function knockStep(dt){
 let h=knocker,o=h.part;if(!o||o.role!=='window'){knocker=null;return}
 if(o.act==='come'&&hypot(pos.x-h.x,pos.z-h.z)>4.5)o.side=nearSide(h)
 let [x,z]=beside(o.side??=nearSide(h));if(walk||measured>1.6||o.t>40||CITY.carjack.state?.().phase!=='idle'){if(o.act!=='come'&&!walk)tell('You leave him standing there');knocker=null;leave(h);return}
 if(o.act==='come'){
  round(h,o,dt);o.to=o.via[0]||[x,z]
  h.eyesOn='you';if(hypot(x-h.x,z-h.z)<.45){o.act='try';o.at=o.t;o.to=null;o.face=Math.atan2(pos.x-h.x,pos.z-h.z);impactSound('car',1,h);tell('Somebody is trying your door. Drive off!')}
 }else if(o.act==='try'){h.does='handle';if(o.t-o.at>1.5){o.act='look';o.at=o.t;o.bow=.95;h.does='peer';tap()}}
 else if(o.t-o.at>(o.bad?2.2:3.4)){
  knocker=null;if(!o.bad)return leave(h)
  recording('glass',.7,9000);impactSound('car',5,h);crook(h);fight.alarm(h.x,h.z,true,0);lose(h,'Smash and grab! He has your phone');leave(h,5.1)}
 fear(o.act==='come'?.3:.62)}

// ---------------------------------------------------------------- the robbery
// Two to four of them, who don't seem to know each other: one from the front, the others from behind. They close in at a
// walk, one says what they want, and then it is up to the player: stand still and hand it over, run, or fight. They give up
// when the player is off early, when there are many people or guards about, and sometimes for no reason that shows.
const WORST=7*60 // seconds on foot from one to the next, in the worst of places at the worst of hours, without REST
const REST=[8*60,12*60],BLUFF=.22,GIVE=3.3 // the quiet after one, how often nothing comes of it, and how long to stand still
const SLOT=[0,PI-.65,.65-PI,PI/2] // where round the player each of them wants to stand
let job=null,rest=chance(2.5,5)*60,hint=''
const busy=()=>{for(let h of fight.brawlers)if(!h.part&&!h.local&&h.brawl.act!=='watch')return true;return false}
const calm=()=>walk&&!intro&&!arriving&&!launching&&fight.free()&&hero.grounded&&!hero.held&&!onfoot.carrier&&!CITY.glide?.flying&&!CITY.passenger?.on&&!CITY.chasers.tikkop&&CITY.patrol.idle()&&!pistol()
 &&Math.abs(hero.y-gnd(person.x,person.z))<.8&&!busy()
// By way of the corner, until the player is in plain sight
function round(h,o,dt){
 if(!o.via.length)return
 let [x,z]=o.via[0];if(hypot(x-h.x,z-h.z)<1.3){o.via.shift();return}
 if((o.peek=(o.peek||0)-dt)<0){o.peek=.3;if(clear(h.x,h.z,me().x,me().z))o.via.length=0}}
function begin(){
 let mountain=roadAt(person.x,person.z)[0]>9||area(person.x,person.z)<.55&&gnd(person.x,person.z)>110
 job={phase:'gather',want:mountain?any([1,2,2,3]):any([2,2,3,3,3,4]),men:[],t:0,dir:heading(),down:0,still:0,broke:0,ran:0,bluff:Math.random()<BLUFF}
 // whoever follows the player already is one of them, and so may be the men on the corner
 if(tail&&job.want>1){let h=tail;tail=null;join(h,1,[])}
 for(let g of groups)if(g.sour&&g.d<32&&g.men.length>1)for(let h of [...g.men])if(job.men.length<job.want-1&&Math.random()<.6&&!h.brawl)join(h,job.men.length+1,[])}
function join(h,n,via){crook(h);enlist(h,'robber',{slot:SLOT[n],n,via,does:any([pocket(h),pocket(h),''])});h.tread=.5;job.men.push(h)}
function crew(dt){ // finding the others, a try or two in every frame
 if(!calm()||job.t>10){if(job.men.length>1||job.want===1&&job.men.length)return closeIn();return over(false)}
 for(let n=0;n<2;n++){
  let first=!job.men.some(h=>h.part?.n===0),q=first?corner(17,44,job.dir,.75):corner(13,23,job.dir+PI,1.2);if(!q)continue
  let h=somebody(q.x,q.z,CITY.who.poor(POOR))
  let n9=first?0:[1,2,3].find(i=>!job.men.some(h=>h.part?.n===i))??3;join(h,n9,q.via);if(job.men.length>=job.want)return closeIn()}}
function closeIn(){job.phase='closing';job.t=0;job.men.forEach((h,i)=>{if(h.part)h.part.after=i*chance(.3,1.4)});if(Math.random()<.4)whistle()}
function approach(dt){
 let pace=hypot(vx,vz),least=99,close=0,{x,z}=person,behind=Math.min(99,...job.men.filter(h=>h.part?.n).map(far))
 if(pace>.5)job.dir+=turnTo(job.dir,Math.atan2(vx,vz))*(1-Math.exp(-dt*2))
 for(let h of job.men){
  let o=h.part;if(!o)return attack()
  let d=far(h),u=sin(job.dir),w=cos(job.dir),at=job.dir+o.slot,l=d>7?2.1:1.35,lead=d>8?clamp(d/3,0,2.4):.25;least=Math.min(least,d);if(d<3)close++
  round(h,o,dt)
  o.pace=d>8?clamp(pace+.65,1.6,2.55):clamp(1.25*pace+.5,1.8,3.4);o.face='you';h.eyesOn=d<12?'you':undefined;h.frown=d<9?.8:undefined;h.does=o.does
  o.to=job.t<o.after?null:o.via[0]||[x+vx*lead+l*sin(at),z+vz*lead+l*cos(at)]
  // The one in front stands there as if he waited for somebody, until the others are close. If they aren't yet when the player
  // comes past him, he lets that happen and is one of those behind
  if(!o.n&&!o.via.length&&!o.sprung){
   if(d>14)o.to=[x+u*11,z+w*11];else if(behind<5.5||behind===99||(h.x-x)*u+(h.z-z)*w<-2.5)o.sprung=true
   else{o.to=null;o.face=h.r;h.eyesOn=undefined;h.frown=undefined;h.does='phone'}}}
 fear(clamp(.3+.6*(1-least/18),0,.95))
 job.ran=pace>4?job.ran+dt:0
 if(!walk||!hero.grounded&&hero.y-gnd(person.x,person.z)>2.5||job.t>42)return callOff()
 if(company>=8||guarded||CITY.police?.siren?.()<160||job.bluff&&least<7)return callOff()
 if(pistol())return callOff(true)
 if(job.ran>.9)return least<5||Math.random()<.3?attack(true):callOff()
 if(close>=Math.min(2,job.men.length)||least<1.8&&job.t>26)demand()}
function demand(){
 job.phase='stop';job.t=0;let h=job.men.reduce((a,b)=>far(a)<far(b)?a:b),was=h.part.slot;for(let o of job.men)if(o.part.slot===0)o.part.slot=was;h.part.slot=0;job.first=h // whoever is nearest does the talking
 say(h,gone?'nothing':'rob');if(gone)return
 job.told=false
 fight.alarm(person.x,person.z,true,0);CITY.witnesses?.call?.(person.x,person.z,()=>{if(job?.phase==='stop'){say(job.first,'scared');callOff(true)}})}
function stopped(dt){
 let pace=hypot(vx,vz),f=job.first
 for(let h of job.men){
  let o=h.part;if(!o)return attack()
  if(h===f)job.dir=Math.atan2(h.x-person.x,h.z-person.z)
  let l=h===f?job.phase==='hand'?.8:1.4:1.5,at=job.dir+o.slot;o.to=[person.x+l*sin(at),person.z+l*cos(at)];o.pace=clamp(1.3*pace+.7,1.5,3.6);o.face='you';h.eyesOn='you';h.frown=1;h.does=h===f&&!gone?'give':h.does==='give'?'':h.does}
 fear(1);hint=gone||job.phase==='hand'?'':'Stand still　Hand over the phone　 ·　Shift　Run　 ·　F　Fight'
 if(!walk||hero.mode==='move')return callOff(true)
 if(CITY.police?.siren?.()<120||guarded||pistol()){say(f,'scared');return callOff(true)}
 job.broke=pace>2.5?job.broke+dt:0;if(job.broke>.3)return Math.random()<.8?attack(true):callOff()
 if(gone){if(job.t>1.6){vx-=sin(job.dir)*3;vz-=cos(job.dir)*3;hero.jolt=-3;impactSound('land',7,person);callOff()}return} // nothing left to take: a push, and off they go
 if(job.phase==='hand'){if(job.t>.7){lose(f,'They have your phone');impactSound('jump',2,person);say(f,'gotit');scatter()}return}
 if(job.t>1.4&&!job.told){job.told=true;tell('They want your phone. Stand still to hand it over, run, or fight')}
 job.still=pace<.5&&job.t>1.4?job.still+dt:0
 if(job.still>GIVE){job.phase='hand';job.t=0;return}
 if(job.t>3.6&&!job.again){job.again=true;say(f,'quick')}
 if(job.t>8.5)attack()} // neither the one nor the other
function attack(chase){
 if(pistol())return scatter()
 job.phase='fight';job.until=clock+(chase?chance(7,11):26);job.t=0
 for(let h of job.men){let b=h.brawl;h.part=h.move=null;h.eyesOn=undefined;h.does='';h.frown=undefined;if(!b||b.out||h.rag)continue
  let hp=b.hp+2;Object.assign(b,{fights:true,wait:0,cool:chance(.2,1),pace:chase?chance(5.2,6.2):chance(4,4.8),hp,hp0:hp});draws(h);if(b.act==='go'){b.act='square';b.t=0}}
 fight.gang?.(job.men.filter(h=>h.brawl?.fights),{nerve:.5})
 tell(chase?'Run!':'They are attacking you. Fight, or run')}
const gives=h=>Object.assign(h.brawl,{fights:false,act:'flee',t:0,wait:0,arm:0,pace:chance(4.5,5.3)})
function fighting(){
 let list=job.men.filter(h=>h.brawl&&people.includes(h)),up=list.filter(h=>h.brawl.fights&&!h.brawl.out&&h.brawl.act!=='leave'),down=list.filter(h=>h.brawl.out).length
 if(!fight.gang&&down>job.down)for(let h of up)if(Math.random()<.55)gives(h) // a friend on the ground
 job.down=down;fear(up.length?.8:0)
 if(!job.robbed&&fight.state().out){job.robbed=true;if(!gone)lose(null,'They took your phone while you were out')}
 if(!up.length||clock>job.until){for(let h of up)if(['square','back','recover'].includes(h.brawl.act))gives(h);over(true)}}
function scatter(){for(let h of job.men){h.part=h.move=null;h.eyesOn=undefined;h.does='';h.frown=undefined;if(h.brawl&&!h.brawl.out){gives(h);h.brawl.side=any([-1,1])}}over(true)}
function callOff(run){for(let h of job.men)if(h.part)leave(h,run?chance(4,4.8):chance(1.4,1.8),chance(-1.1,1.1));over(run||job.phase==='stop')}
function over(real){job=null;hint='';rest=real?chance(...REST):chance(3,6)*60}

// ---------------------------------------------------------------- without a phone: no map, no directions and no car that comes when called
const GONE=170;let gone=null
function lose(h,words){gone={h,until:clock+GONE};document.body.classList.add('nophone9');noPhone.style.cssText=`left:${map.offsetLeft}px;top:${map.offsetTop}px;width:${map.offsetWidth}px;height:${map.offsetHeight}px`;if(CITY.gps?.state?.())CITY.gps.stop();tell(words)}
function back(words){gone=null;document.body.classList.remove('nophone9');tell(words)}
function phone(){
 if(!gone)return
 let h=gone.h;if(h&&!people.includes(h))h=gone.h=null
 if(h&&(h.brawl?.out||h.rag)&&walk&&far(h)<2.6)back('You have your phone back')
 else if(clock>gone.until)back('You have another phone')}
// For whatever needs one. Says so, and returns true if there is none
function without(what){if(!gone)return false;tell(`Your phone is gone, so there is ${what}`);return true}

// ---------------------------------------------------------------- what comes next
// Every now and then one of these, more often the worse the street is. w: how often against the others, times day in daylight
const EVENTS={
 tail:{w:3.2,day:.5,may:()=>!tail&&company<9,go:follow},
 toward:{w:2.4,may:()=>!comer,go:toward},
 snatch:{w:.8,may:()=>!theft&&company>0,go:snatch},
 warn:{w:.9,may:()=>night>.4,go(){let h=near.find(h=>h.path&&!h.run&&CITY.who.ours(h)&&!h.poor&&far(h)<7&&inView(h));if(h)say(h,'warn');return !!h}}}
let next=chance(25,50),wanted=null,tries=0
function events(dt){
 if(wanted){if(--tries<0||EVENTS[wanted].go())wanted=null;return}
 if((next-=dt)>0||mood<.2)return
 next=chance(26,64)/clamp(mood,.2,1);if(job||!calm())return
 let list=Object.entries(EVENTS).filter(([,o])=>o.may()),much=o=>o.w*(night>.35?1:o.day??1),n=Math.random()*list.reduce((s,[,o])=>s+much(o),0);for(let [k,o] of list)if((n-=much(o))<0){wanted=k;tries=90;break}}

let scan=0,slowly=0,windowRest=60
function step(dt){
 if(!dt)return
 clock+=dt;worst=0;record()
 if((scan-=dt)<0){
  scan=.25;let {x,z}=me(),[where,when]=place(x,z);near.length=0
  for(let h of people)if(Math.abs(h.x-x)<NEAR&&Math.abs(h.z-z)<NEAR&&hypot(h.x-x,h.z-z)<NEAR)near.push(h)
  company=near.filter(h=>!h.part&&!h.rest&&!h.rag&&!h.mates).length;guarded=near.some(h=>(h.guard||h.crew)&&!h.rag&&far(h)<20)
  mood+=(where*(DAYTIME+(1-DAYTIME)*when)-mood)*.35
  for(let h of near)hurry(h)
  stares()
  if(!job&&rest<=0&&calm()&&!guarded){let [a,b,c]=COMPANY,n=where*when*clamp(a-b*company,c,a);if(Math.random()<.25/WORST*n**1.5)begin()}}
 if((slowly-=dt)<0){slowly=.5;tidy();phone()}
 if(walk)rest-=dt
 noises(dt);corners(dt);if(!paused)events(dt)
 if(tail)tailStep(dt);if(comer)comerStep(dt);if(theft)theftStep(dt)
 // at the wheel, in a queue or at the kerb
 windowRest-=dt;parked9=!walk&&measured<.6?parked9+dt:0
 if(knocker)knockStep(dt)
 else if(parked9>3&&windowRest<0&&mood>.4&&!intro&&!arriving&&Math.random()<dt*mood/(night>.5?18:50)&&CITY.carjack.state?.().phase==='idle'&&window_())windowRest=chance(7,13)*60
 hint=''
 if(job){job.t+=dt;if(job.men.length&&!job.men.some(h=>people.includes(h)))over(true);else({gather:crew,closing:approach,stop:stopped,hand:stopped,fight:fighting})[job.phase](dt)}
 threat+=(worst-threat)*(1-Math.exp(-dt*(worst>threat?1.6:.7)));dread(dt)
 let want=1-.45*mood*night-.4*smooth(threat);still+=(want-still)*(1-Math.exp(-dt*.9))
 let dark=threat<.06?0:.62*smooth((threat-.06)/.94);if(Math.abs(dark-shown)>.012||!dark&&shown){shown=dark;dreadBox.hidden=!dark;dreadBox.style.opacity=dark}}
return {step,lamp,out,risk,area,without,get hint(){return hint},get hush(){return still},get gloom(){return 1-.34*mood*night},
 now(what='robbery'){if(what==='robbery'){rest=0;if(!job)begin()}else if(what==='window')return window_();else if(what==='corner'){for(let n=0;n<400&&!groups.length;n++)gather();return groups.length}else{wanted=what;tries=400}},
 state:()=>({phase:job?.phase||'idle',mood,threat,risk:risk(me().x,me().z),company,guarded,rest,next,wanted,job,tail,comer,theft,knocker,groups,cast,made,gone,clock})}})()
