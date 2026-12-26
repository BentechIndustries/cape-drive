// Fighting on foot, in the manner of Mirror's Edge: light, quick and tied to the running. Punches start in
// onfoot in index.html, which asks here what F should do. This file has the kicks, the dodge, the throw, the pull down
// and what people in the street do about it: some run away, some fight back.
//
// Someone who is involved carries h.brawl until they are back on their own route, and live() moves them instead
// of stroll(). Only security and the police carry weapons (city/response.js, city/mall-guards.js, city/police.js), never
// the player. All bodies in PEOPLE_PACK are adults.
CITY.combat=(()=>{
const {hero,arms,personAhead}=onfoot,{boxing}=CITY
const brawlers=new Set()
const chance=(a,b)=>a+Math.random()*(b-a) // rand() places things in the world, so it is left alone
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
let clock=0,health=1,hurtAt=-99,flash=0,slow=0,stop=0,eased=false,out=null,kick=null,nextJump=0,toss=null,falling=[],loose=null,barge=null,parry=null,safeUntil=0,ready=0

// ---------------------------------------------------------------- how much people can take
// Hits to knock someone out. It differs from person to person, and the two ranges overlap.
const isWoman=h=>h.woman??(h.look>=6&&h.look<12) // city/who.js says so. Otherwise by the order of tools/people/cast.py, then the men of city/residents.js
const gritOf=h=>{if(h.grit===undefined){h.grit=isWoman(h)?2+Math.floor(Math.random()*4):3+Math.floor(Math.random()*5);h.rolled=true}return h.grit} // set h.grit first to choose it
const STAND=2 // hits more for someone who fights back than for someone who runs, unless h.grit was chosen
const FIGHTS={men:.55,women:.2},MOST=4,FAR=30 // chance to hit back, most fighters at once, and how far to run from a man with h.tough
// ---------------------------------------------------------------- how people fight
// Everyone has a way of fighting, kept in h.style. Set h.style (or pass it to involve) to choose one.
// guard, slip: chance to block a punch or lean out of it. feint, double: chance that a punch is one of these. A double is a one-two or a one-two-three; h.combos (.55 for most people) makes that chance smaller or greater.
// moves: which attacks they like, and how much.
// ring: how far off they wait for their turn. rest: their pause between attacks. flank: how much they seek the player's
// back. nerve: chance to draw back when badly hurt. lively: how much they move about. steady: chance that a punch
// doesn't stop their swing. A guard only swings the baton, and uses the moves here while it is gone.
// stand: how many punches in a row get through before they do something about it. does: what that is, and how often. See fedUp().
const STYLES={
 brawler:{guard:.12,slip:.06,feint:.06,double:.4,moves:{jab:2,cross:2,hook:2,heavy:4,upper:1,kick:1,charge:3},ring:1.4,rest:[.5,1.5],flank:.25,nerve:.15,lively:.6,steady:.4,stand:[2,3],does:{cover:2,shove:2.4,through:2,turn:.4,back:.3}},
 boxer:{guard:.46,slip:.16,feint:.26,double:.75,moves:{jab:8,cross:4,hook:2.5,upper:2,heavy:.5},ring:1.55,rest:[.5,1.7],flank:.2,nerve:.4,lively:1,stand:[1,2],does:{cover:2.4,turn:3,slip:1.6,shove:.6}},
 dancer:{guard:.08,slip:.5,feint:.32,double:.45,moves:{jab:5,cross:1.5,hook:1,kick:5,upper:.5},ring:2,rest:[.7,1.8],flank:.6,nerve:.5,lively:1.7,stand:[2,3],does:{slip:3,back:1.6,turn:1,shove:.6,cover:.6}},
 wary:{guard:.36,slip:.2,feint:.14,double:.25,moves:{jab:4,cross:2,kick:3,hook:1,heavy:1,charge:.5},ring:2.1,rest:[.9,2.2],flank:1,nerve:.75,lively:.9,stand:[2,3],does:{cover:2.4,back:1.6,shove:1.8,slip:.7,turn:.5}},
 knife:{guard:0,slip:.34,feint:0,double:.34,moves:{stab:5,slash:4.4,kick:.8},ring:2.15,rest:[.6,1.7],flank:.6,nerve:.3,lively:1.5,stand:[1,2],does:{slip:2,back:2,through:2.6}},
 spray:{guard:0,slip:.2,feint:0,double:0,moves:{spray:1},ring:2.6,rest:[.4,1.1],flank:0,nerve:0,lively:.7,stand:[1,1],does:{back:1}},
 guard:{guard:.14,slip:0,feint:.1,double:.2,moves:{jab:1,cross:2,hook:2,heavy:1},ring:1.5,rest:[.5,1.5],flank:0,nerve:0,lively:.7,stand:[1,1],does:{cover:2,turn:2,shove:2}}}
const tool=h=>h.baton?'baton':h.knife?'knife':h.can?'spray':'' // what they have in the right hand. A pistol is another matter, see city/armed.js
// What somebody has in a pocket is in h.hides: 'knife', 'spray' or nothing. The file of that name knows who has one, and draws it
const things=h=>h.hides==='knife'?CITY.knives:h.hides==='spray'?CITY.spray:null
const styleOf=h=>h.knife?STYLES.knife:h.can?STYLES.spray:STYLES[h.style??=h.baton?'guard':h.tough?'brawler':h.guard?(Math.random()<.5?'boxer':'brawler'):['brawler','brawler','boxer','boxer','dancer','dancer','wary'][Math.floor(Math.random()*7)]]
// Attacks: how long they are drawn back, what they take, how far they carry the attacker, the pause after them, how far
// they reach and how hard they push the player away. A charge starts from further off, runs in a straight line and can
// only be stepped aside from or, at the last moment, thrown. A kick is swept away, not caught. A plain jab is over too quickly to be countered, so no ring
// comes up for it, and it hurts little.
const SWING={jab:{long:[.2,.3],hurt:.4,lunge:2.4,after:0},cross:{long:[.42,.6],hurt:.95,lunge:3.4,after:0},hook:{long:[.46,.68],hurt:1,lunge:3,after:0},upper:{long:[.42,.6],hurt:1.15,lunge:2.4,after:.1,reach:1.5},heavy:{long:[.86,1.05],hurt:1.6,lunge:4.4,after:.5},
 kick:{long:[.42,.62],hurt:.95,lunge:2.4,after:.2,reach:1.95,push:4.6},charge:{long:[.5,.65],hurt:1.1,lunge:0,after:.7,push:6}}
// Both hands against the chest: it hurts next to nothing, but it makes room, and the player needs a moment to get the fists up again
SWING.shove={long:[.2,.28],hurt:0,lunge:3.6,after:.1,reach:1.4,push:4.8}
// With a knife (city/knives.js), always in the right hand: a stab at the belly from beside the hip, and a cut across from the right. rush: the stab, from further off
Object.assign(SWING,{stab:{long:[.46,.64],hurt:1.75,lunge:3.8,after:.25,reach:1.8},slash:{long:[.44,.6],hurt:1.35,lunge:2.8,after:.1,reach:1.75},rush:{long:[.5,.66],hurt:1.75,lunge:6.6,after:.35,reach:1.85}})
// Pepper spray (city/spray.js): from a few steps away, for as long as SQUIRT says. Whoever isn't in front of it any more isn't hit
SWING.spray={long:[.5,.66],hurt:0,lunge:0,after:.4,reach:3};const SQUIRT=.62
const PUNCHES=['jab','cross','hook','upper','heavy'],quick=b=>b.swing===SWING.jab||b.swing===SWING.shove
// Jabs and hooks come from the left, the cross and the big swing from the right, and an uppercut or a kick from either. A right hook is rare.
// For the one in ten who is left-handed it is the other way round. LEFT: how often it is the left, or the right for them.
const LEFT={jab:1,hook:.9,upper:.5,kick:.3},handFor=(h,kind)=>tool(h)&&kind!=='kick'?0:+(Math.random()<(LEFT[kind]||0))^throwsWith(h)
const from=(h,hand)=>hand^throwsWith(h)?['jab','hook','upper']:['cross','upper'] // what that hand has to offer, once the other one has been used
// step: from further off, with a quick step in
SWING.step={...SWING.jab,long:[.3,.44],hurt:.8,lunge:6.5,reach:1.6}
// In a group two or three go for the player together, from different sides, while the rest stand round and close off the way out.
// front: who they are. APART: the time between the starts of two attacks, drawn anew each time, so that they overlap and each can still be seen coming.
const front=new Set(),APART=[.16,.6],CHARGES=[7,13] // CHARGES: seconds between two charges, whoever makes them
const together=()=>{let n=fighting().filter(h=>!h.crew).length;return n<2?1:n<4?2:3}
// blows: hits they count for, push, and whether they send someone reeling. Only a knockout makes a body go limp.
const BLOW={punch:[1,3],front:[1,3.6,true],slide:[1,3.4,true],fly:[1,3.4,true],drop:[1,3,true],wall:[2,5.4,true],toss:[4,1,true],pull:[3,1,true],riposte:[1,3.2,true],slam:[1,1.4],stamp:[1,2.6,true],smash:[3.5,1.6,true],club:[1.7,3.2],knife:[2.1,1.3],fall:[1,1],elbow:[2.5,2.4,true],sweep:[2.5,1,true],disarm:[3,2.8,true],low:[1.5,.9,true],stomp:[3,1.2,true],vault:[2,4.4,true],thrown:[1.3,2.8],shot:[0,.5]} // slam: driven into a wall by a kick. stamp: a foot down from a wall or a ladder. smash: by the player's own hands. fall: off a roof. elbow, sweep, disarm: see BACK. low: from a crouch, into the belly. stomp: both feet from above, and STOMP more for each metre
// What a bullet of the player's does depends on where it hits. One in the head is enough for anybody, also for those with h.tough.
// h.vest takes part of what goes into the trunk
const WOUND={head:Infinity,chest:2.6,belly:2.3,leg:1.4,arm:1.1},HIT_AT={head:1.6,chest:1.3,belly:1.05,leg:.5,arm:1.25}
const STOMP=1.1,HIGH={low:.95,slide:.6,sweep:.3,front:1.05,wall:1.2,fly:1.2,drop:1,stamp:1.6,stomp:1.4,club:1.55,knife:1.15} // HIGH: how far above their feet a blow lands, for topple()
const fighting=()=>[...brawlers].filter(h=>h.brawl.fights&&!h.brawl.out&&h.brawl.act!=='leave')

// The one rule for who hits back and who runs: about half of the men and one woman in five, never more than MOST at once. Others who start on somebody, such as
// city/riders.js, ask it too.
const willFight=h=>!h.peaceful&&(!!(h.guard||h.tough)||Math.random()<FIGHTS[isWoman(h)?'women':'men']&&fighting().length<MOST)
function involve(h,fights,style){
 if(h.brawl?.act==='watch')CITY.bystanders.end(h) // they were only looking on
 if(style)h.style=style
 if(h.brawl)return h.brawl
 if(h.guard||h.tough)fights=true // security, in city/mall.js, and the men of city/residents.js
 if(h.tough){h.homeX=h.x;h.homeZ=h.z;h.homeLeg=h.leg;h.homeAlong=h.along} // he comes back to where he was
 h.brawl={fights,act:fights?'square':'flee',t:0,wait:chance(.12,.5),hp:gritOf(h)+(fights&&h.rolled?STAND:0),cool:chance(.4,1.1),side:Math.random()<.5?-1:1,arm:0,rag:null,out:false,push:null,away:0,rise:null,look:0,hand:0,
  was:{run:h.run,speed:h.speed,idle:h.idle,rest:h.rest,r:h.r,dir:h.dir}}
 h.hides??=CITY.knives?.has(h)?'knife':CITY.spray?.has(h)?'spray':'';if(fights&&h.hides&&!tool(h))h.spare=clock+chance(...things(h).SOON)
 h.brawl.hp0=h.brawl.hp;h.idle=false;h.dir=1;if(was_back(h))h.r+=PI
 h.brawl.pace=fights?chance(3.9,4.8):chance(3.7,5.4);brawlers.add(h);return h.brawl}
// What somebody has in a pocket comes out soon, also for one who turns on the player only later: city/chasers.js
const draws=h=>{if(h.hides&&!tool(h))h.spare=clock+chance(...things(h).SOON)}
const was_back=h=>h.brawl.was.dir<0
// back on their own route, as if nothing had happened
function release(h){
 if(toss?.h===h)endToss()
 let b=h.brawl;brawlers.delete(h);front.delete(h);if(!b)return
 things(h)?.away(h)
 if(b.flung)caught(h)
 h.brawl=null;h.fists=h.open=0;h.frown=undefined;h.tossed=false;h.rag=h.hit=null;Object.assign(h,b.was,{x:h.homeX,z:h.homeZ,along:h.homeAlong||0,px:undefined,yaw:b.back?h.yaw:undefined});if(h.homeUp!==undefined)h.up=h.homeUp;if(h.path)h.leg=h.homeLeg
 pose(h)}
// Those who only look on (act 'watch') go back to their walk from where they stand, or into something worse
function unwatch(h){things(h)?.away(h);let b=h.brawl;brawlers.delete(h);h.brawl=null;h.frown=undefined;Object.assign(h,b.was)}
function resume(h){let y=h.yaw;unwatch(h);h.yaw=y;h.px=h.x;h.pz=h.z}
// Others see it or hear it: city/bystanders.js. defence: it hit somebody who had started it. level: 0 a blow, 1 somebody knocked out or thrown, 2 thrown off a ledge
// h: who it is done to. More people step in for a woman
const alarm=(x,z,defence,level,h)=>CITY.bystanders.see(x,z,defence,level,!defence&&!!h&&isWoman(h))

// What makes a blow heavy: the instant everything stands still, the jerk of the view and the sound. power 1 is a punch.
// At a run only the one who is hit stands still, and there is no slow motion either, so that the run goes on.
const FLOW=4 // m/s
const slower=(much,go=hypot(vx,vz))=>{if(go<FLOW)slow=Math.max(slow,much)}
function weight(power,h,go=hypot(vx,vz)){
 let still=Math.min(.13,.03+.03*power);if(go<FLOW||!h?.brawl)stop=Math.max(stop,still);else h.brawl.still=still
 hero.jolt=power>1.5?-1.6*power:1.5+power
 let hand=arms.findIndex(o=>o.blow<.3);hero.roll+=(hand<0?(Math.random()<.5?-1:1):hand?-1:1)*Math.min(.09,.03*power)
 impactSound('punch',Math.min(13,6+3*power),h);if(power>1.5)impactSound('land',Math.min(12,4*power),h)}
// Speed decides: how fast the player comes in, along the blow, is worth up to so many hits more
const FAST=[4,6.2],MORE={punch:1,slide:1,front:1,wall:1}
// and a kick from the air is all speed: next to nothing from a standing jump, four hits from a sprint
const airborne=into=>.25+3.75*clamp((into-2)/4.7,0,1)**2
// The player's punches: a jab, a cross, then a heavy one from THIRD, mostly the left hook. After a pause it starts at the jab again.
// path: when, and where the fist is then, seen from the eye: towards its own side, up, back. aim and palm: which way the forearm and the palm point at the wind-up and at the blow
// What hips, shoulders and head do meanwhile is in city/boxing.js
const STRAIGHT={aim:[[-.1,.1,-1],[-.06,.1,-1]],palm:[[-1,-.25,0],[-.25,-1,0]]}
const PUNCHED={
 jab:{hand:0,T:.34,lands:.1,path:[[0,.2,-.25,-.3],[.3,.05,-.1,-.65],[.4,.05,-.1,-.65],[1,.17,-.22,-.33]],...STRAIGHT},
 cross:{hand:1,T:.42,lands:.13,path:[[0,.21,-.25,-.27],[.1,.21,-.23,-.24],[.32,.035,-.08,-.72],[.43,.03,-.085,-.73],[1,.17,-.22,-.31]],...STRAIGHT},
 upper:{hand:0,T:.58,lands:.24,heavy:true,path:[[0,.2,-.25,-.3],[.19,.2,-.47,-.2],[.29,.15,-.4,-.36],[.42,.045,-.13,-.54],[.55,.03,.05,-.45],[.7,.08,-.06,-.36],[1,.17,-.23,-.32]],aim:[[-.1,-.25,-1],[-.1,1,-.45]],palm:[[0,.4,1],[0,.45,1]]},
 left:{hand:0,T:.48,lands:.2,elbow:1,heavy:true,path:[[0,.2,-.25,-.3],[.2,.4,-.2,-.24],[.42,.04,-.06,-.55],[.58,-.2,-.1,-.42],[1,.17,-.22,-.33]],aim:[[-.35,.1,-1],[-1,.02,-.4]],palm:[[-.6,-.8,.2],[.1,-1,.2]]}}
PUNCHED.right={...PUNCHED.left,hand:1,T:.5,lands:.21}
PUNCHED.low={hand:1,T:.48,lands:.18,path:[[0,.21,-.25,-.27],[.2,.2,-.36,-.16],[.38,.04,-.15,-.7],[.5,.04,-.15,-.69],[1,.18,-.23,-.31]],...STRAIGHT}
const THIRD={left:.74,upper:.21,right:.05},combo_={n:0,at:-9,last:''} // how often each comes. The two rare ones never twice running
let pressed=-9 // F during a punch, a throw, a vault or a roll counts as soon as the fists or the feet are free
function punch(kind){
 if(!kind)kind=CITY.weapons?.next()||undefined
 if(!kind){
  if(clock-combo_.at>1.1)combo_.n=0
  kind=['jab','cross'][combo_.n];if(!kind){let p=Math.random();kind=Object.keys(THIRD).find(k=>(p-=THIRD[k])<0)||'left';if(kind===combo_.last)kind='left';combo_.last=kind}
  combo_.n=(combo_.n+1)%3;combo_.at=clock}
 let p=PUNCHED[kind],o=arms[p.hand];o.from=o.blow<o.T+.25?o.now:null
 Object.assign(o,{kind,T:p.T,lands:p.lands,blow:0,struck:false,stop:0,aside:0,to:personAhead(2),off:[0,0,0]});boxing.punch(kind,p.hand,p.lands,p.T);if(!p.club)foil(o);return kind}
// The fist goes for the chin of whoever stands in front, or for the belly: how far that is from where the punch would end by itself.
// It is worked out until the fist lands. AIMS: at most so far to the side, up or down, and further or nearer, in metres
const AIMS=[.12,.17,.13],eyeE=new T.Euler(),eyeQ=new T.Quaternion()
function aimFist(o,p,hit,side){
 let h=o.to,q=h?.q;if(o.struck||!q||h.rag)return o.off
 let low=o.kind==='low',j=low?0:2,k=h.scale||1;s1.set(q[j].x+sin(h.yaw)*.1*k,q[j].y+(h.up??ground(h.x,h.z))+(low?.2:o.kind==='upper'?-.1:-.05)*k,q[j].z+cos(h.yaw)*.1*k)
 s1.sub(cam.position).applyQuaternion(eyeQ.setFromEuler(eyeE.set(cam.rotation.x,yaw,cam.rotation.z,'YXZ')).invert())
 return o.off=[1,2,3].map((n,i)=>{let end=through(p.path.map(v=>[v[0],v[n]]),hit)*(i?1:side);return clamp([s1.x,s1.y,s1.z+.05][i]-end,-AIMS[i],AIMS[i])})}
// Where the fist is now, for index.html, which draws the arm
const bF=V3(),bN=V3()
function blow(o){
 let p=PUNCHED[o.kind];if(p.club)return CITY.weapons.swing(o,p)
 let side=o.i?1:-1,t=o.blow/o.T,hit=o.lands/o.T,on=t<1?smooth(t*8):1-smooth((o.blow-o.T)/.25),k=smooth((t-.12)/(hit-.12))*(1-smooth((t-.68)/.32))
 let at=[1,2,3].map(j=>through(p.path.map(q=>[q[0],q[j]]),Math.min(t,1)));if(t>=hit)at=at.map((v,j)=>v+(p.path[0][j+1]-v)*o.stop) // stopped short by a wall
 o.elbow=(p.elbow||0)*on*smooth(t*6)*(1-smooth((t-.7)/.3))
 let [a,b]=p.aim,[c,d]=p.palm;bF.set(...a.map((v,j)=>v+(b[j]-v)*k));bN.set(...c.map((v,j)=>v+(d[j]-v)*k));bF.x*=side;bN.x*=side
 at[0]*=side;let u=smooth((t-.1)/(hit-.1))*(1-smooth((t-hit-.15)/.35)),off=aimFist(o,p,hit,side);at=at.map((v,j)=>v+off[j]*u);let now={at,f:bF,n:bN,on}
 if(o.from){let q=o.from,w=1-smooth(o.blow/.07);if(w<=0)o.from=null;else{now.at=at.map((v,j)=>v+(q.at[j]-v)*w);bF.lerp(q.f,w);bN.lerp(q.n,w);now.on=Math.max(on,q.on*w)}} // the same arm again, from where it was
 if(o.aside){let u=clock-o.aside,w=smooth(u/.1)*(1-smooth((u-.22)/.2));at=now.at=now.at.map((v,j)=>v+([side*.5,.05,-.42][j]-v)*w);bF.lerp(aF.set(side*.8,.55,-.4),w);bN.lerp(aN.set(-side*.3,-.7,-.5),w)} // knocked wide
 o.now={...now,f:bF.clone(),n:bN.clone()};return now}
// The shoulders of the player's body, for index.html
function shoulders(q){
 let [more,up]=parry?.back==='elbow'?at_(WITH_IT,parry.t):[0,0];boxing.shoulders(q,more)
 if(up){let [lx,lz]=looking();q[9].x+=lx*up;q[9].z+=lz*up;q[9].y+=up}
 CITY.weapons?.frame()}
// Blow for blow: what a punch into somebody else's blow still does, how much more theirs hurts, how long the player can't punch after it,
// and how often they follow it up with another one
const TRADE={gives:.35,takes:1.35,flinch:.3,again:.6}
// A blow reaches someone. (dx,dz) is the way it pushes them.
function land(h,dx,dz,kind,fist){
 if(kind==='punch')kind=parry?.struck&&parry.h===h?'riposte':fist==='low'?'low':PUNCHED[fist]?.club?PUNCHED[fist].club==='knife'?'knife':'club':kind
 let [hits,push,floors]=BLOW[kind],l=hypot(dx,dz)||1,go=hypot(vx,vz);dx/=l;dz/=l
 let air=kind==='drop'||kind==='fly',into=air||kind in MORE?Math.max(0,vx*dx+vz*dz):0,more=air?airborne(into)-1:Math.min(MORE[kind]||0,FAST.filter(v=>into>v).length)
  // a hook knocks them to the side it goes to, an uppercut lifts the chin
 let cut=kind==='knife',swung=cut||kind==='club',p=(kind==='punch'||swung||kind==='elbow'||kind==='disarm')&&PUNCHED[fist],to=p?.to??(p?.elbow?(p.hand?-1:1):0);if(p?.heavy&&(kind==='punch'||swung))hits+=.5
 if(to){let [lx,lz]=looking();dx+=-lz*to*1.3;dz+=lx*to*1.3;l=hypot(dx,dz);dx/=l;dz/=l}
 if(kind==='shot')hits=WOUND[fist]*(fist==='chest'||fist==='belly'?Math.sqrt(h.vest||1):1)
 hits+=more+(kind==='stomp'?STOMP*fist:0);push=air&&hits<1?push*(.35+.5*hits):push+.22*into;if(air&&hits<.8)floors=false;if(kind==='punch'&&more){floors=true;vx*=.35;vz*=.35} // thrown at a run it sends them reeling
 let thrown=kind==='toss'||kind==='pull'||kind==='sweep'||kind==='stomp';if(!thrown&&hits<Infinity&&holds(h))return 'missed' // on their way down already
 if(fist==='well'||parry?.back===kind&&parry.h===h&&parry.well)hits++
 if(swung&&parry?.back==='armed'&&parry.h===h){floors=true;if(parry.well)hits++}
 let b=h.brawl&&h.brawl.act!=='watch'?h.brawl:involve(h,willFight(h));if(kind!=='fall')alarm(h.x,h.z,h.jacker||h.robber,(!b.out&&(thrown||kind==='smash'||b.hp<=hits)?1:0)+(cut?1:0),h)
 if(b.act==='slip'&&b.t<.32&&kind!=='shot'&&kind!=='slide'&&kind!=='slam'&&kind!=='stamp'&&!thrown){impactSound('jump',1,h);return 'missed'} // it goes past
 if(!b.out&&kind!=='slam')CITY.response?.hit(h) // city/response.js keeps count
 if(h.rest){b.rise={t:0,T:.75,from:h.q.map(p=>p.clone())};h.rest=null;h.yaw=h.r} // up from the bench or the towel
 let belly=kind==='low'&&(!b.fights||clock-(b.lowAt??-9)>2.6);if(kind==='low'&&!belly&&b.act!=='block')cover(h,.5,1) // once they have had one there, they look out for the next
 if(kind==='low'&&!belly||b.act==='block'&&!belly&&dx*sin(h.r)+dz*cos(h.r)<-.2){ // forearms up: a punch does nothing, a kick opens the guard
  if(swung&&h.baton)impactSound('brick',9,h) // baton on baton
  if(kind==='punch'||kind==='low'||swung&&h.baton){b.jar=1;b.held=(b.held||0)+1;if(b.held>=b.takes)b.hold=Math.min(b.hold,b.t+.06);b.push=[dx*1.2,dz*1.2];vx-=dx*.9;vz-=dz*.9;impactSound('land',7,h);stop=.03;hero.jolt=-1.6;return}
  if(kind==='fly'||kind==='drop'){b.jar=1;b.held=(b.held||0)+1;b.push=[dx*3,dz*3];impactSound('land',9,h);stop=.06;return 'blocked'} // caught on the arms, and back they come
  if(kind==='front'){hits=more;push+=.6}
  if(swung)hits*=cut?.55:.4 // on the forearms, and they come down
  if(kind==='wall')hits=1+more
  b.calm=clock+1.4}
 // Whoever is already throwing a blow takes a plain punch without much harm and goes through with it. Hit them before that, or press R.
 let bullet=kind==='shot',trade=(kind==='punch'||swung||kind==='front')&&!b.out&&onItsWay(h);if(trade){hits*=TRADE.gives;floors=false}
 if(belly){b.lowAt=clock;hits*=h.vest||1;b.open=clock+(h.crew?.7:1.2);b.act='stun'}
 if(kind==='punch'||swung)hits=clock<b.open?hits+.5:hits*(kind==='club'?Math.sqrt(h.vest||1):h.vest||1) // h.vest: how much of a plain punch gets through
 b.hp=hits===Infinity?0:b.hp-hits;b.calm=Math.max(b.calm||0,clock+.5) // no dodging right after a hit
 b.taken=clock<b.open?0:clock-(b.takenAt||-9)<1.3?b.taken+1:1;b.takenAt=clock
 // nor does it always stop the swing of someone steady who has only just begun
 let swing=b.hp>0&&trade||kind==='punch'&&b.hp>0&&(b.act==='wind'||b.act==='strike')&&(b.sure||Math.random()<(h.steady??styleOf(h).steady??0))
 if(!swing){b.wait=0;b.arm=0;front.delete(h)}
 if(b.hp<=0||thrown||bullet&&fist==='arm')letsGo(h,dx,dz)
 if((bullet||cut&&!h.knife&&Math.random()<.6)&&!h.guard&&!h.crew&&!h.tough)b.fights=false
 if(cut)CITY.knives.cut(h,b.hp<=0&&!b.out)
 if(b.hp<=0){
  let k=bullet?1.2:push+.25*go+1.6;b.out=true;b.wait=bullet||cut?1e9:chance(14,22);b.t=0;b.act='down';b.guard=0;b.rise=b.lay=null;oneDown(h)
  if(kind!=='fall'&&kind!=='slam')earn(FOCUS.down)
  topple(h,dx*k,dz*k,'punch',{kind,fist,high:bullet?HIT_AT[fist]:HIGH[kind]??1.3,side:to});b.rag=h.rag;b.rock=null;h.hit=null;h.tossed=false;if(bullet)return;slower(.32,go);weight(thrown||kind==='slam'||kind==='smash'?1.5:3,h,go)
 }else if(thrown||kind==='fall'||bullet&&fist==='leg')layDown(h,kind,dx,dz)
 else if(swing){rock(h,dx,dz,fist||'jab',.4);weight(.4,h,go)}
 else if(b.lay){b.lay.t=Math.min(b.lay.t,.5);weight(1,h,go)} // still on the ground
 else{
  b.reel=floors?{T:Math.min(1.25,.62+.1*push),x:dx,z:dz,deep:Math.min(1,.5+.09*push),met:new Set()}:null;if(belly)Object.assign(b.reel,{T:h.crew?.6:1,deep:.95}) // folded over it, with nothing up
  let k=belly||bullet?1.2:floors?Math.min(kind==='front'?11.5:9,push*1.9+.3*go):3.1
  if(b.wide)b.wide.off??=clock
  h.hit=null;b.act='stun';b.t=0;b.push=[dx*k,dz*k];rock(h,dx,dz,belly||bullet&&fist==='belly'?'body':bullet?'cross':kind==='punch'?pitch<-.5&&fist!=='upper'?'body':fist:swung?p.as:kind==='elbow'||kind==='disarm'?'right':ROCK[kind]?kind:floors?'kick':'shove',(1+.35*Math.min(3,more))*(p?.heavy?1.15:1));if(bullet)return;weight(kind==='slam'?1.5:floors?1.8+.5*more:air?.6:p?.heavy?1.4:kind==='club'?1.3:1,h,go);if(kind==='club')impactSound('brick',4,h)
  if(b.fights&&!h.guard&&b.hp<=1&&Math.random()<.35)b.fights=false // had enough
  if(b.fights&&(kind==='punch'||swung)&&!floors&&b.taken>=(b.stand??=stands(h)))b.enough=clock+chance(.09,.17)}}

// ---------------------------------------------------------------- what the player can do
const ground=(x,z)=>mall?.on?0:gnd(x,z)-shoreDrop(x,z) // what somebody without a height of their own stands on
const looking=()=>[-sin(yaw),-cos(yaw)]
// going: on the way to a car is free as well, see walkOn() in city/boarding.js
const free=going=>walk&&!paused&&!out&&hero.mode==='foot'&&!hero.tuck&&!toss&&!parry&&!CITY.breakin?.gripped&&(going===true||!CITY.board?.on)
// Somebody the player is falling on, a metre or more further down and not too far to the side
function below(){
 let best=null,near=1.7
 for(let h of people){if(h.rag||h.tossed||h.seated||h.brawl?.rise||h.brawl?.lay)continue
  let deep=hero.y-(h.up??ground(h.x,h.z)),d=hypot(h.x-person.x,h.z-person.z);if(deep<1&&hero.top-hero.y<.8||deep<.6||deep>14||d>near||clearPath(person.x,person.z,h.x,h.z,.1,true)<1)continue
  near=d;best=h}
 return best}
// Both feet on them: they go down, and the fall is broken, all but the worst of a long one
function stomp(k,dt){
 let h=k.h,up=h.up??ground(h.x,h.z),deep=hero.y-up,dx=h.x-person.x,dz=h.z-person.z,d=hypot(dx,dz)
 if(h.rag||hero.grounded){kick=null;return}
 let left=Math.max(.05,(deep-1.2)/Math.max(3,-vy)),pullIn=1-Math.exp(-dt*9);vx+=(clamp(dx/left,-5,5)-vx)*pullIn;vz+=(clamp(dz/left,-5,5)-vz)*pullIn
 if(deep>1.3*(h.scale||1)||d>.85)return
 let high=hero.top-up,[lx,lz]=looking();kick={...k,kind:'stomped',t:0,T:.3};land(h,lx,lz,'stomp',high)
 vy=1.3;vx=lx*2.8;vz=lz*2.8;hero.top=hero.y;hero.jolt=-6;hero.dip=Math.max(hero.dip,.3);slower(.4,0);if(high>7)bruise((high-7)*.05)}
// F: decides on a kick. False leaves it to the fists.
function move(){
 if(walk&&!paused&&!out&&!toss&&!parry&&!kick&&hero.mode==='move'&&hero.move?.kind==='vault'&&hero.move.over!==false){kick={kind:'vault',t:0,T:.62,hand:hero.move.hand,hit:new Set()};impactSound('jump',3,person);return true} // with the legs that come over the wall
 if(!free()){let busy=!!toss||hero.mode==='move'||!!hero.tuck;if(busy&&walk&&!out)pressed=clock;return !!out||busy}
 if(kick||clock<flinch)return true
 let [lx,lz]=looking()
 if(hero.run){
  let w=hero.wall,ax=lx+w.nx*.5,az=lz+w.nz*.5,l=hypot(ax,az)||1,go=Math.max(7,hypot(vx,vz));if(ax*w.nx+az*w.nz<.15*l){ax+=w.nx*.6;az+=w.nz*.6;l=hypot(ax,az)||1}
  vx=ax/l*go;vz=az/l*go;vy=3;Object.assign(hero,{run:0,wall:null,cool:.45});for(let o of arms)o.pin=null
  kick={kind:'wall',t:0,T:.75,hit:new Set()};impactSound('jump',5,person);return true}
 let under=!hero.grounded&&vy<-1.5&&below();if(under){kick={kind:'stomp',t:0,T:3,h:under,hit:new Set()};impactSound('jump',4,person);return true}
 if(!hero.grounded&&hero.air>.1&&clock>nextJump){
  vx+=lx*1.2;vz+=lz*1.2;hero.cool=.3;kick={kind:'fly',t:0,T:.62,hit:new Set()};impactSound('jump',3,person);return true}
 if(hero.slide){kick={kind:'slide',t:0,T:9,hit:new Set()};return true}
 if(hero.sneak&&hero.tall<1.5){stepIn();punch('low');return true}
 let go=vx*lx+vz*lz,h=go>RUNNING&&personAhead(1.45+.45*go,.72)
 if(h&&hypot(h.x-person.x,h.z-person.z)>1.45+.2*go){pressed=clock;return true} // a step too early: the leg waits until it can reach
 if(h){kick={kind:'front',t:0,T:.52,hit:new Set(),side:(!!keys.d)-(!!keys.a)};impactSound('run',4,person);notice(.5);return true} // A or D: to that side
 stepIn();notice();return false}
const RUNNING=4.2 // m/s: from here on F is a kick
// A short step towards someone just out of reach, so that a blow meant for them arrives
function stepIn(){
 let h=hero.grounded&&hypot(vx,vz)<3.5&&personAhead(2.4,.8);if(!h)return
 let dx=h.x-person.x,dz=h.z-person.z,d=hypot(dx,dz);if(d<1.15)return
 let go=Math.min(5.5,(d-1)*8);hero.dodge={t:0,T:.12,ux:dx/d,uz:dz/d,go,side:0}}
function dodge(){
 if(!free()||!hero.grounded||hero.slide||hero.dodge||hero.run||clock<safeUntil+.12)return
 let s=(!!keys.d)-(!!keys.a),f=(!!(keys.w||keys.arrowup))-(!!(keys.s||keys.arrowdown));if(s)f=Math.min(0,f);else f=-1
 let [lx,lz]=looking(),n=hypot(s,f),ux=(s*-lz+f*lx)/n,uz=(s*lx+f*lz)/n
 hero.dodge={t:0,T:.21,ux,uz,go:s?7.4:6.2,side:-s};hero.dip=Math.max(hero.dip,.16);safeUntil=clock+.36;impactSound('run',4,person)
 // a blow already on its way goes past
 if(fighting().some(h=>(h.brawl.act==='wind'&&!h.brawl.feint&&h.brawl.t>h.brawl.long-.2||h.brawl.act==='strike'&&!h.brawl.done)&&hypot(h.x-person.x,h.z-person.z)<2.2))slow=.3}
// R: catch a punch just as it comes. The arm is pulled in, the player turns under it with the back to them, and
// they go over the shoulder onto the ground in front. Pressed at any other moment the hands close on nothing.
const coming=h=>h.brawl.act==='wind'&&!h.brawl.feint&&due(h)<=OPEN[0]||h.brawl.act==='strike'&&!h.brawl.done
// R as a blow comes is a counter, and it works as long as the ring on the screen is red: from OPEN until SHUT seconds
// before the blow lands. Whoever sees the red and presses at once is about right. Pressed earlier or later, the blow lands.
// With something to use close by, such as a drop, a wall or a car, that is where they go. In the open it is a throw over the
// shoulder or a parry. COUNTER is the chance of a throw, better the closer to HIT, where the ring meets the circle. After a
// parry the next one is a throw for sure. Somebody who kicks, or who has a baton or a knife, is never thrown but hit back: see BACK. Those two take better timing.
const COUNTER={perfect:.8,good:.55},ARRIVES=.08,HIT=.15,OPEN=[.42,.38],SHUT=[.02,.03] // OPEN, SHUT: for a fist, for a baton or a knife
const SHOWN=.7 // from so many seconds before it lands the ring shows a blow, and nothing but R stops it: see onItsWay()
const due=h=>{let b=h.brawl,run=b.kind==='charge'?Math.max(0,hypot(h.x-person.x,h.z-person.z)-.85)/6.4:ARRIVES;return b.act==='wind'?b.long-b.t+run:b.kind==='charge'?run:run-b.t}
const timing=h=>{let t=due(h),i=tool(h)?1:0;return t<SHUT[i]||t>OPEN[i]?'none':Math.abs(t-HIT)<=(i?.05:.06)?'perfect':'good'}
const onItsWay=h=>{let b=h.brawl;return b.act==='strike'?!b.done:b.act==='wind'&&due(h)<SHOWN}
// Whose blow the ring is for: the next to land, of those in view, but never a quick jab. A feint looks the same as a blow until it is pulled.
function threat(reach_=3.2){
 let [lx,lz]=looking(),best=null,near=9
 for(let h of fighting()){let b=h.brawl;if(h.rag||quick(b)||!(b.act==='wind'||b.act==='strike'&&!b.done))continue
  let dx=h.x-person.x,dz=h.z-person.z,d=hypot(dx,dz),t=due(h);if(t<near&&d<(b.kind==='charge'?5:reach_)&&(dx*lx+dz*lz)/(d||1)>.45&&Math.abs(hero.y-(h.up??ground(h.x,h.z)))<.7&&!between(h,GRAB)){near=t;best=h}}
 return best}
// Is something solid between the player and somebody, at any of these heights above the player's feet? Nobody is caught,
// pulled, thrown or hit through or over a wall. For a grab that goes from the knee up.
const GRAB=[.45,.65,.85,1.05,1.25]
function between(h,heights,x=person.x,z=person.z){
 let dx=h.x-x,dz=h.z-z,d=hypot(dx,dz);if(d<.05)return false
 return heights.some(y=>onfoot.solids.first(x,z,dx/d,dz/d,d,hero.y+y))}
const catchable=()=>{ // whose punch is it
 let h=threat(2.5);return h&&coming(h)&&(h.brawl.kind!=='charge'||due(h)<=OPEN[0])?h:null}
// W, A, S and D, as a direction in the world. Null when none is held.
function steer(){
 let s=(!!keys.d)-(!!keys.a),f=(!!(keys.w||keys.arrowup))-(!!(keys.s||keys.arrowdown)),[lx,lz]=looking()
 return s||f?Math.atan2(s*-lz+f*lx,s*lx+f*lz):null}
const turnTo=(to,from)=>Math.atan2(sin(to-from),cos(to-from))
// The way the keys ask for, measured from straight back past the player, which is 'away'. A caught arm is pulled and never
// pushed, so W with A or D is that side, and W alone is no wish at all: null, as with no key.
function wish(away){
 let at=steer(),way=at===null?0:turnTo(at,away)
 return at===null||Math.abs(way)>1.8&&!keys.a===!keys.d?null:Math.abs(way)>1.8?Math.sign(way)*1.6:way}
const TOSS={hold:.14,turned:.5,free:.86,slam:.98,miss:.5} // free: the hands let go, and the player can do the next thing while they are still in the air
// Both feet under the body: not in the air, in a slide or in a crouch
const creeping=()=>hero.grounded&&!hero.slide&&(hero.sneak||hero.tall<=1.7) // up from a crouch, behind a guard who has not noticed
const canGrab=()=>hero.grounded&&!hero.slide&&!hero.sneak&&hero.tall>1.7
// R in front of somebody who points a pistol at the player: a lunge for it, and at any time, not only as he strikes with it.
// sure: up to so many metres off, and with no shot about to come, it nearly always works. reach: from there on never.
// In between it gets less likely with every step. Whoever misses is shot at from right in front.
const SNATCH={sure:1.7,reach:2.6,tries:3.6,best:.93,least:.3,hot:.7,late:.45} // tries: from here on R is no attempt at it. hot, late: so near to a shot it is worth only that much
function gunpoint(far=SNATCH.reach){
 let [lx,lz]=looking(),best=null,near=far
 for(let h of people){if(!h.pistol||h.rag||h.tossed||h.climb||CITY.armed.aims(h)<0)continue
  let dx=h.x-person.x,dz=h.z-person.z,d=hypot(dx,dz);if(d<near&&d>.2&&(dx*lx+dz*lz)/d>.6&&Math.abs(hero.y-(h.up??ground(h.x,h.z)))<.7&&!between(h,GRAB)){near=d;best=h}}
 return best}
function odds(h){
 let d=hypot(h.x-person.x,h.z-person.z),{sure,reach,best,least,hot,late}=SNATCH
 return d>reach?0:(best+(least-best)*clamp((d-sure)/(reach-sure),0,1))*(CITY.armed.aims(h)>hot?late:1)}
function snatch(h){
 if(Math.random()>=odds(h)){toss={t:0,h:null,late:true,shy:h};impactSound('run',4,person);return}
 involve(h,true);earn(FOCUS.good);hitBack(h,true,'disarm')
 if(hero.dodge){let d=hero.dodge,l=Math.max(0,d.go*d.T-.15);d.T=.15;d.go=Math.min(9,l/d.T)}} // there before he can pull it back
// With something in the right hand that hand keeps it, whatever the player does. Grabs are done with the left one, and a counter is a blow
// with the thing itself: see 'armed' in BACK. Nobody is thrown over the shoulder then, except over an edge
const armed=()=>CITY.weapons?.inHand||''
let parried=false // the last counter was a parry, though it could have been a throw
function grab(){
 if(!free()||kick)return
 if(!canGrab()){let h=creeping()&&turned();if(h?.guard){hero.sneak=false;pull(h)}return}
 let h=catchable(),gun=!h&&!threat()&&gunpoint(SNATCH.tries);if(gun){snatch(gun);return}
 if(!h&&(h=turned())){pull(h);return}
 toss={t:0,h};if(!h)return
 let when=timing(h),away=Math.atan2(person.x-h.x,person.z-h.z)
 if(when==='none'){toss={t:0,h:null,late:true};impactSound('run',4,person);return} // the hands close on nothing, and the blow is still on its way
 earn(FOCUS[when])
 let sure=when==='perfect',low=h.brawl.kind==='kick',fixed=h.baton||h.knife&&!low||h.can||h.crew||h.brawl.whip
 if(armed()&&(fixed||low||!around(h,away)))return hitBack(h,sure,low&&!fixed&&(sure||Math.random()<COUNTER.good)?'sweep':'armed')
 if(h.baton||h.knife&&h.brawl.kind!=='kick'||h.crew||h.brawl.whip)return hitBack(h,when==='perfect',h.brawl.whip&&'disarm') // a pistol is always his to lose
 if(h.can){if(when==='perfect')return hitBack(h,true,'disarm');toss=null;return ward(h)} // knocked out of the hand, see meets()
 if(h.brawl.kind==='kick'){if(when==='perfect'||Math.random()<COUNTER.good)return hitBack(h,when==='perfect','sweep');toss=null;return ward(h)}
 let use=around(h,away);if(use?.wall)return smash(h,use.wall)
 if(!use&&!parried&&Math.random()>COUNTER[when]){parried=true;toss=null;return ward(h,when==='perfect')}
 let b=h.brawl,side=b.hand?-1:1 // over the shoulder on the side of the arm that was caught
 let s=sin(h.yaw??h.r),c=cos(h.yaw??h.r),o=h.q[0]
 Object.assign(toss,{side,yaw,pitch,well:when==='perfect',facing:h.yaw??h.r,away,
  // their pose at that moment, seen from their own hips: across, up, forward
  pose:h.q.map(p=>[(p.x-o.x)*c-(p.z-o.z)*s,p.y-o.y,(p.x-o.x)*s+(p.z-o.z)*c]),from:V3(o.x-person.x,o.y+(h.up??ground(h.x,h.z))-hero.y,o.z-person.z),last:null,swung:false})
 aim(toss)
 if(toss.shut&&armed())return hitBack(h,when==='perfect','armed')
 if(toss.shut){toss=null;return ward(h,when==='perfect')} // no room for a throw
 parried=false;hero.held=true;vx=vz=0;b.done=true;b.act='tossed';b.t=0;b.arm=1;h.tossed=true;h.hit=null;b.push=null
 slow=.3;safeUntil=clock+.3;others(h);hero.jolt=.8;impactSound('punch',4,h)}
// What there is to use, and which way. A key held decides: only what lies that way. Without one it is whatever hurts most.
function around(h,away){
 let want=wish(away),edge=ledge(away,want),wall=wallBy(h,away,want)
 return edge&&!(wall&&BLOW.smash[0]>FALL+edge.deep)?{edge}:wall?{wall}:null}
// A wall, the side of a car, a pole or anything else solid that they can be swung into past the player: beside or behind, never forwards
const carTurn=()=>a,SWUNG=2.3 // how far they can be swung
function wallBy(h,away,want){
 let best=null
 for(let n=0;n<16;n++){
  let a=(n%2?-1:1)*(.55+.16*(n>>1)),off=want===null?0:Math.abs(turnTo(a,want));if(off>.75)continue
  let u=sin(away+a),w=cos(away+a),d=.3;while(d<SWUNG&&!blocked(h.x+u*d,h.z+w*d))d+=.12
  if(d<.4||d>=SWUNG||best&&d+.5*off>=best.cost)continue
  let X=h.x+u*(d+.3),Z=h.z+w*(d+.3),car=inCar(X,Z,pos.x,pos.z,carTurn(),2.25,1.15)||nearbyCars.some(o=>inCar(X,Z,o.x,o.z,o.r,...room(o)))
  if(!car&&!onfoot.solids.first(h.x,h.z,u,w,d+.6,hero.y+1)&&!circleHit(h.x+u*d,h.z+w*d,.28))continue // nothing there to hit
  best={u,w,d,car,cost:d+.5*off}}
 return best}
// By the arm, round and past, and into it. live() sees them hit it.
function smash(h,wall){
 let b=h.brawl,side=b.hand?-1:1,{u,w,d}=wall,go=4.4*d+3.4
 toss=null;parried=false;parry={t:0,T:.42,h,side,swing:true};loose={h,side,last:true,t:1,gone:{since:-.16}}
 Object.assign(b,{done:true,act:'stun',t:0,arm:0,more:0,push:[u*go,w*go],calm:clock+1.2,wait:0,feint:false,reel:{T:.8,x:u,z:w,deep:.5,met:new Set(people),hard:true,car:wall.car}})
 h.hit=null;rock(h,u,w,'shove',1);others(h);vx*=.2;vz*=.2;safeUntil=clock+.35;hero.roll+=.07*side;hero.jolt=1.6;slow=.2;impactSound('punch',5,h)}
// A parry: the forearm goes out to meet the blow and turns it aside, away from the player's face. Their arm flies wide, the
// chest opens with it and they stumble after it. Timed perfectly, the other fist strikes straight back.
// Until b.open they can neither block nor slip away, and punches count for half a hit more: time for a jab, a cross and a heavy one.
// MEETS: where the two forearms touch, and where the player lets go, seen from the eye: towards the side the blow comes from, up, back.
const OPENED=1.7,STRAIGHTS=[[.15,-.1,-.46],[.46,-.04,-.34]],MEETS={jab:STRAIGHTS,cross:STRAIGHTS,hook:[[.25,-.04,-.36],[.5,0,-.36]],upper:[[.1,-.25,-.43],[.46,-.22,-.35]],heavy:[[.12,.04,-.42],[.46,.06,-.34]],kick:[[.08,-.5,-.5],[.44,-.5,-.36]]}
const lowBlow=k=>k==='kick'
function ward(h,strike){
 let b=h.brawl,side=b.hand?1:-1,meet=clamp(.07+.25*(due(h)-.1),.07,.16),dx=person.x-h.x,dz=person.z-h.z,l=hypot(dx,dz)||1,[lx,lz]=looking(),u=-lz*side,w=lx*side
 dx/=l;dz/=l
 parry={t:0,T:meet+(strike?.5:.36),h,side,strike,kind:MEETS[b.kind]?b.kind:'cross',meet,met:false,struck:false}
 Object.assign(b,{done:true,act:'stun',t:0,arm:0,more:0,push:null,calm:clock+OPENED,open:clock+OPENED,wait:0,feint:false,reel:null,rock:null,last:null,
  wide:{at:clock,meet,n:b.hand,kind:parry.kind,from:h.q[b.kind==='kick'?b.hand?8:5:b.hand?14:11].clone()}})
 h.hit=null;front.delete(h);vx*=.3;vz*=.3;safeUntil=clock+meet+.25
 if(hero.grounded)hero.dodge={t:0,T:meet+.06,ux:-u,uz:-w,go:1.3,side:0}} // half a step away from it
// The touch itself
function meets(k){
 let b=k.h.brawl,[lx,lz]=looking();k.met=true;hero.roll+=.06*k.side;hero.jolt=1.4;stop=.05;if(k.strike)slow=.22
 if(k.h.can)letsGo(k.h,-lx,-lz)
 if(b)b.push=[-lx*.8-lz*k.side*1.8,-lz*.8+lx*k.side*1.8] // their own weight carries them on, past the player
 impactSound('land',8,k.h);impactSound('punch',5,k.h)}
const meetAt=k=>{let [A,B]=MEETS[k.kind],v=smooth((k.t-k.meet)/.12);return A.map((a,i)=>(a+(B[i]-a)*v)*(i?1:k.side))}
// Counters for those who can't be thrown, each worth more than any punch and never the same one twice running.
// elbow: the baton is knocked aside, and the other elbow goes into the face. sweep: the leg they stand on is kicked away. disarm: the baton
// is twisted out of the hand, they get it over the head, and it is the player's. It takes them a while to draw their spare one.
// A knife goes the same way, and often drops at an elbow, too.
// armed: the left forearm knocks the blow aside, and what the player holds goes into them, by the blow that city/weapons.js names for it.
// Its times come from that blow, which sets off after `from`. Timed perfectly, whatever they held themselves falls to the ground.
// T: how long the player is busy, lands: when it hits, gone: when the baton leaves the player's hand
const BACK={elbow:{T:.5,lands:.27},sweep:{T:.56,lands:.27},disarm:{T:.86,lands:.55,gone:.64},armed:{T:.46,lands:.24,from:.12}},SPARE=[6,9] // SPARE: seconds without a baton
let lastBack=''
function hitBack(h,well,kind){
 let own=armed(),blow_=own&&kind!=='sweep'?CITY.weapons.counter(well):'';if(own&&kind!=='sweep')kind=blow_?'armed':'elbow' // an empty can is only good for a fist round it
 let b=h.brawl,dx=h.x-person.x,dz=h.z-person.z,l=hypot(dx,dz)||1,ways=['elbow','sweep'].filter(k=>k!==lastBack&&(k!=='sweep'||!h.lift))
 kind||=well&&tool(h)?'disarm':ways[Math.floor(Math.random()*ways.length)]||'elbow';lastBack=kind;dx/=l;dz/=l;toss=null
 let {T,lands,from:off}=BACK[kind],p=PUNCHED[blow_],come=l-(kind==='sweep'?.84:kind!=='armed'?.78:p?.95+.7*CITY.weapons.reach:1.25)
 if(p){lands=off+p.lands;T=off+p.T*.65}
 parry={t:0,T,lands,h,side:-1,back:kind,well,struck:false,low:b.kind==='kick',sprays:!own&&!!h.can,blow:blow_,loosens:!!own&&well};b.aside=tool(h)?{at:clock,arm:b.arm,strike:b.act==='strike'}:null // the left arm meets the blow
 if((come>.05||kind==='armed'&&come<-.05)&&hero.grounded)hero.dodge={t:0,T:lands*.8,ux:dx,uz:dz,go:clamp(come/(lands*.8),-2.4,4),side:0} // in close, or back to where there is room for a swing
 Object.assign(b,{done:true,act:'stun',t:0,arm:0,more:0,push:kind==='armed'?[dz*.7+dx*1.5,-dx*.7+dz*1.5]:[dz*.7,-dx*.7],calm:clock+OPENED,open:clock+lands+(h.crew?.95:OPENED),wait:0,feint:false,lay:null,reel:{T:lands+.35,x:dx,z:dz,deep:.2,met:new Set(people)}})
 h.hit=null;rock(h,dz,-dx,'shove',.6);front.delete(h);vx*=.3;vz*=.3;safeUntil=clock+lands+.12;hero.roll+=.05;hero.jolt=1.2;stop=.04
 impactSound(tool(h)||h.brawl.whip?'brick':'land',h.baton?6:h.knife?3:7,h);impactSound('punch',4,h)}
function hitsBack(k){
 let h=k.h,b=h.brawl,dx=h.x-person.x,dz=h.z-person.z;k.struck=true;if(!b||h.rag||hypot(dx,dz)>1.9)return
 if(k.back==='armed'){let o=arms[1];if(k.blow==='press'){CITY.spray.hit(h);alarm(h.x,h.z,h.jacker||h.robber,0,h);CITY.response?.hit(h);return}o.struck=true}
 if(k.back==='sweep'){ // the feet go one way, and the rest straight down
  let l=hypot(dx,dz)||1,r=h.yaw??h.r,s=sin(r),c=cos(r),o=h.q[0]
  falling.push({t:0,h,back:true,swept:true,side:0,well:k.well,facing:r,last:null,D:V3(dx/l,0,dz/l),gone:{x:person.x,y:hero.y,z:person.z,since:0},from:[o.x,o.z],
   pose:h.q.map(p=>[(p.x-o.x)*c-(p.z-o.z)*s,p.y,(p.x-o.x)*s+(p.z-o.z)*c])})
  Object.assign(b,{act:'tossed',t:0,reel:null,rock:null,push:null});h.tossed=true;hero.jolt=1.2;slow=.14;impactSound('punch',7,h);return}
 if(k.sprays){CITY.spray.back(h);return} // some of their own
 if(h.knife&&(k.back==='elbow'||k.back==='armed')&&(k.well||Math.random()<.6))letsGo(h,dx,dz)
 if(h.pistol&&k.back==='disarm')b.hp=Math.min(b.hp,2) // his own pistol, over the head
 if(k.back==='armed'){land(h,dx,dz,PUNCHED[k.blow].club==='knife'?'knife':'club',k.blow);return}
 land(h,dx,dz,k.back,'right')
 if(k.back==='disarm')impactSound('brick',11,h)}
// Where the right hand is while the player has the baton, seen from the eye, and which way the baton points: time, hand, way
const TAKEN=[[0,.1,-.2,-.42,-.2,.9,-.4],[.1,-.1,-.09,-.55,-.3,.85,-.45],[.3,.22,-.1,-.36,.25,.95,.1],[.42,.34,.06,-.24,.4,.75,.55],[.5,.24,.08,-.46,.35,.65,-.7],[.56,-.04,.01,-.6,-.5,.2,-.85],[.64,-.34,-.1,-.44,-.95,-.15,-.3],[.86,-.1,-.24,-.4,-.8,-.4,-.4]]
// and the elbow: time, hand, elbow. WITH_IT: how far the shoulders turn to the left with it, and how far this one comes up and forward
const ELBOW_IN=[[0,.2,-.25,-.4,.3,-.5,-.15],[.11,.21,-.14,-.2,.42,-.13,.1],[.19,.16,-.16,-.16,.33,-.1,-.2],[.27,.17,-.12,-.27,-.04,-.03,-.41],[.35,.04,-.17,-.24,-.17,-.06,-.36],[.5,.16,-.25,-.38,.28,-.5,-.15]],WITH_IT=[[0,0,0],[.12,-.35,.02],[.19,.45,.06],[.27,1.15,.16],[.36,1.3,.13],[.5,0,0]]
const at_=(keys,t)=>keys[0].slice(1).map((v,i)=>i+1).map(j=>through(keys.map(k=>[k[0],k[j]]),t))
// The baton itself: response.js draws one in the hand of each guard. This one is in the player's hand, in the air or on the ground.
function baton(){
 let o=new T.Group(),black=new T.MeshStandardMaterial({color:0x111214,roughness:.45}),bar=(r,a,b)=>{let m=new T.Mesh(new T.CylinderGeometry(r,r*1.06,b-a,10).translate(0,(a+b)/2,0),black);m.castShadow=true;o.add(m)}
 bar(.0165,-.09,.09);bar(.0135,.09,.47);bar(.0175,.455,.47);o.visible=o.userData.solid=false;return o}
// What somebody had in the hand falls to the ground when they go down, and city/weapons.js lets the player pick it up. h.keeps: they never lose it.
function letsGo(h,dx,dz){
 let l=Math.max(1,hypot(dx,dz));dx/=l;dz/=l
 if(!CITY.weapons||h.keeps)return
 if(h.pistol&&!h.pistol.gone){let o=CITY.weapons.make('pistol',{rounds:CITY.armed.lose(h)});CITY.weapons.loose(o,h.pistol.gun.position,h.pistol.gun.quaternion,[dx*.5+chance(-1,1),1.6,dz*.5+chance(-1,1)]);return}
 let id=tool(h);if(!id)return
 let p=h.q[11],side=chance(1.4,2)*(Math.random()<.5?-1:1);bare(h)
 CITY.weapons.loose(CITY.weapons.make(id),s1.set(p.x,p.y+(h.up??ground(h.x,h.z)),p.z),m1q.setFromUnitVectors(upVector,h.brawl?.club||upVector),[dx*.5-dz*side,1.4,dz*.5+dx*side])} // beside them, not under them
// They have a second baton, but nothing else twice
function bare(h){if(h.baton){h.baton=false;h.spare=clock+chance(...SPARE)}else things(h)?.lost(h)}
let taken=null
function takenStep(){
 let k=parry,has=k?.back==='disarm'&&k.t>.12&&k.t<BACK.disarm.gone
 if(has&&!taken){
  taken=k.h.pistol?CITY.weapons.make('pistol',{rounds:CITY.armed.lose(k.h)}):CITY.weapons.make(tool(k.h)||'baton');taken.traverse(m=>m.frustumCulled=false);arms[1].hand.add(taken);CITY.weapons.fit(taken)
  if(!k.h.pistol){if(!k.h.knife&&!k.h.can)taken.quaternion.setFromUnitVectors(upVector,V3(1,0,0));bare(k.h)}
  taken.visible=true}
 if(taken&&!has){arms[1].hand.remove(taken);CITY.weapons.take(taken);taken=null}} // now it is the player's
const m1q=new T.Quaternion()
function parryStep(dt){
 let k=parry,h=k.h;k.t+=dt
 if(!walk||out||k.t>k.T||h.rag&&!k.struck){parry=null;arms[1].pole=null;return}
 yaw+=turnTo(Math.atan2(person.x-h.x,person.z-h.z),yaw)*(1-Math.exp(-dt*9))
 if(k.kind==='kick'){let w=-.34*smooth(k.t/.08)*(1-smooth((k.t-.2)/.2));pitch+=w-(k.nod||0);k.nod=w} // down to the leg
 if(k.back){ // the view goes with it, and comes back
  let t=k.t,w=k.back==='sweep'?[through([[0,0],[.12,-.3],[.27,-.48],[.38,-.36],[.56,0]],t),through([[0,0],[.14,-.1],[.3,.12],[.56,0]],t)]:k.back==='armed'?[0,0]:k.back==='elbow'?[through([[0,0],[.14,-.03],[.27,-.02],[.5,0]],t),through([[0,0],[.13,-.09],[.27,.13],[.5,0]],t)]:[through([[0,0],[.4,.03],[.56,-.07],[.86,0]],t),through([[0,0],[.3,-.1],[.42,-.16],[.56,.2],[.86,0]],t)]
  k.view??=[0,0];pitch+=w[0]-k.view[0];yaw+=w[1]-k.view[1];k.view=w;hero.dip=Math.max(hero.dip,k.back==='sweep'?.26*sin(PI*clamp(t/.5,0,1)):k.back==='elbow'?.06*sin(PI*clamp(t/.4,0,1)):0)
  if(k.loosens&&t>.12){k.loosens=false;if(h.pistol&&h.brawl)h.brawl.hp=Math.min(h.brawl.hp,2);letsGo(h,h.x-person.x,h.z-person.z)}
  if(k.back==='armed'&&!k.off&&t>=BACK.armed.from){k.off=true;if(k.blow==='press')CITY.weapons.counter(k.well,true);else{punch(k.blow);arms[1].lands=9;arms[1].to=h}} // hitsBack() lands it, on them and nobody else
  if(!k.struck&&t>k.lands)hitsBack(k)}
 if(k.meet&&!k.met&&k.t>=k.meet)meets(k)
 if(k.strike&&!k.struck&&k.t>k.meet+.1){k.struck=true;punch(k.side>0?'jab':'cross')}}
// Where they land: the way the keys point, and without one over a drop, into somebody else who wants a fight, or straight
// back behind the player. Never forwards. If there is a wall, it is the nearest way that is free.
function aim(k){
 let way=wish(k.away);if(k.asked===way)return
 let first=k.asked===undefined,want=way??company(k);k.asked=way;k.over=ledge(k.away,way);k.path=null
 let open=k.over?turnTo(k.over.to,k.away):[0,.4,-.4,.8,-.8,1.2,-1.2,1.7,-1.7,2.4,-2.4,3.1].map(a=>want+a).find(a=>{let u=sin(k.away+a),w=cos(k.away+a)
  return Math.abs(a)<1.8&&[.6,1.2,1.8].every(d=>!blocked(person.x+u*d,person.z+w*d))&&clearPath(person.x,person.z,person.x+u*1.9,person.z+w*1.9,.3,true)===1&&!between({x:person.x+u*1.9,z:person.z+w*1.9},GRAB)})
 k.shut=open===undefined;if(k.shut&&!first){k.shut=false;return}open??=0 // walls all round
 let to=k.away+open,view=Math.atan2(-sin(to),-cos(to)),by=turnTo(view,k.yaw)
 if(Math.abs(by)>2.7)by=k.side*((k.side*by+2*PI)%(2*PI)) // all the way round: under the caught arm
 Object.assign(k,{by,way:Math.sign(by)||k.side,D:V3(sin(to),0,cos(to)),R:V3(-cos(to),0,sin(to)),turn:turnTo(to,k.facing)})}
// The way to somebody else close enough to be knocked over, or straight back
function company(k){
 let best=0,near=2.4
 for(let o of fighting()){let d=hypot(o.x-person.x,o.z-person.z),way=turnTo(Math.atan2(o.x-person.x,o.z-person.z),k.away);if(o!==k.h&&!o.rag&&!o.brawl.lay&&!o.brawl.rise&&d<near&&d>.7&&Math.abs(way)<1.8){near=d;best=way}}
 return best}
// A drop close enough to be thrown over, with or without a railing or a low wall in front of it: which way, how far the
// edge is and how deep it goes. Never forwards, and only the way the keys point to, if there is one.
const BRINK={near:1.6,deep:1.3,rail:1.25},FALL=2 // FALL: the hits a fall counts for, and one more for each metre
function ledge(away,want=null){
 let {floor,free,first}=onfoot.solids,{x,z}=person,y=hero.y,best=null,low=(X,Z)=>floor(X,Z,y+BRINK.rail)<y-BRINK.deep
 for(let a of [0,.35,-.35,.7,-.7,1.1,-1.1,1.5,-1.5]){
  let to=away+(want||0)+a;if(Math.abs(turnTo(to,away))>1.8||want!==null&&Math.abs(a)>.8)continue
  let u=sin(to),w=cos(to),d=.3;while(d<=BRINK.near&&!low(x+u*d,z+w*d))d+=.13
  if(d>BRINK.near||best&&d+.5*Math.abs(a)>=best.cost)continue
  let at=n=>[x+u*(d+n),z+w*(d+n)],X=at(.7)
  if(![.25,.5,.75,1].every(n=>low(...at(n)))||![-.4,.4].every(o=>[.4,.9].every(n=>{let [X,Z]=at(n);return low(X+w*o,Z-u*o)}))||[1.35,1.75].some(n=>first(x,z,u,w,d+1,y+n))||!free(...X,y,.3)||!inside(...X,perimeter)||pools.some(p=>inside(...X,p)))continue
  best={to,d,deep:y-floor(...X,y),cost:d+.5*Math.abs(a)}}
 return best}
// Over the edge: they keep the way and the turn of the throw and fall as fast as anything falls. What they land on hurts
// more the further down it is. city/climbers.js moves them until they are on their feet at the bottom.
function flingOff(h,k){
 let b=h.brawl,base=h.up??ground(h.x,h.z),{speed}=k,{D}=k
 b.flung={move:h.move,up:k.plain?undefined:h.up,top:k.gone.y,moving:false};h.up=k.gone.y;h.lift=CITY.climbers.lift(h.x,h.z);h.drop=0;h.from=undefined;h.shoved=false;h.move=plunge
 for(let p of h.q)p.y+=base-h.up
 topple(h,0,0);h.rag.grip=0;if(speed)h.rag.vel.forEach((v,i)=>v.copy(speed[i]).multiplyScalar(.8))
 let go=h.rag.vel.reduce((n,v)=>n+v.x*D.x+v.z*D.z,0)/15,rise=h.rag.vel.reduce((n,v)=>n+v.y,0)/15,more=clamp(go,2.4,3.6)-go
 for(let v of h.rag.vel){v.x+=D.x*more;v.z+=D.z*more;v.y+=clamp(rise,-1,1)-rise}
 Object.assign(b,{rag:h.rag,act:'down',t:0,wait:1e9,out:false,arm:0,guard:0,reel:null,rock:null,lay:null});h.hit=null;h.tossed=false;front.delete(h)
 CITY.response?.hit(h);alarm(h.x,h.z,h.jacker||h.robber,2,h)}
// Off a wall by a foot from above, city/chasers.js: limp, away from it by (dx,dz) and down, the head first
function kickOff(h,dx,dz){
 let l=hypot(dx,dz)||1,D=V3(dx/l,0,dz/l);if(!h.brawl)involve(h,willFight(h))
 h.climb=null;flingOff(h,{D,gone:{y:h.up}});for(let i of [1,2,9,12])h.rag.vel[i].addScaledVector(D,i===2?2.2:1.2)
 weight(2.2,h)}
function plunge(h,dt){
 let b=h.brawl,o=b.flung,was=h.drop||0;if(!o){h.move=null;return live(h,dt)}
 o.moving=true;try{CITY.climbers.move(h,dt,()=>null)}finally{o.moving=false}
 if(h.rag&&!o.down&&was>1&&!h.drop){ // down
  let deep=o.top-h.up;o.down=true;b.hp-=FALL+deep;b.t=0;b.out=b.hp<=0;b.wait=b.out?chance(14,22):1+.2*deep
  h.rag.impact=6+was;impactSound('punch',Math.min(12,5+was),h)}
 if(!h.rag&&!b.rise&&h.brawl&&(o.move||h.up===undefined)){h.move=o.move;b.flung=null}}
function caught(h){let o=h.brawl.flung;h.move=o.move;h.up=o.up;h.lift=undefined;h.drop=0;h.from=undefined} // back where they belong
// R behind someone, in a fight or just out walking: a quick step up to them, then both hands on the shoulders, and they are pulled over backwards to lie at the player's feet
const turned=()=>{
 let [lx,lz]=looking(),best=null,near=2.5
 for(let h of people){if(h.rag||h.tossed||h.rest||h.crew||h.brawl&&(h.brawl.out||h.brawl.rise||h.brawl.act==='still'))continue
  let dx=h.x-person.x,dz=h.z-person.z,d=hypot(dx,dz),r=h.yaw??h.r;if(d<near&&d>.2&&(dx*lx+dz*lz)/d>.75&&(dx*sin(r)+dz*cos(r))/d>.4&&Math.abs(hero.y-(h.up??ground(h.x,h.z)))<.5&&clearPath(person.x,person.z,h.x,h.z,.1,true)===1&&!between(h,GRAB)){near=d;best=h}}
 // not past someone who is squaring up in front
 return best&&fighting().some(h=>{let dx=h.x-person.x,dz=h.z-person.z,d=hypot(dx,dz);return h!==best&&!h.rag&&d<near&&(dx*lx+dz*lz)/d>.75})?null:best}
const PULL={free:.46,slam:.76,back:1.3} // free: as for a throw. back: how far the player steps back with them
// From a stand or a walk it takes that long. The faster the player comes in, the quicker it goes, up to QUICK times
const QUICK=1.7,hurry=()=>1+(QUICK-1)*clamp((hypot(vx,vz)-2)/3.3,0,1)
function pull(h){
 let unaware=h.guard&&!h.aware&&!h.brawl&&!h.crew,b=involve(h,willFight(h)),r=h.yaw??h.r,s=sin(r),c=cos(r),o=h.q[0]
 let d=hypot(h.x-person.x,h.z-person.z),at=[person.x,person.z],X=h.x-s*1.05,Z=h.z-c*1.05,near=d>1.2&&!circleHit(X,Z,.28)&&clearPath(...at,X,Z,.25,true)===1?[X,Z]:at
 let end=[PULL.back,1,.7,.4].map(n=>[near[0]-s*n,near[1]-c*n]).find(p=>!circleHit(...p,.28)&&clearPath(...near,...p,.25,true)===1&&!between({x:p[0],z:p[1]},GRAB,...near)&&Math.abs(gnd(...p)-gnd(...near))<.3)||near
 toss={t:0,h,back:true,rate:hurry(),at,near,far:end,end,side:1,yaw,pitch,facing:r,last:null,
  pose:h.q.map(p=>[(p.x-o.x)*c-(p.z-o.z)*s,p.y,(p.x-o.x)*s+(p.z-o.z)*c]),from:[o.x,o.z]}
 aimPull(toss)
 if(unaware)b.hp=Math.min(b.hp,BLOW.toss[0]) // taken by surprise, that is the end of it
 hero.held=true;vx=vz=0;b.done=true;b.act='tossed';b.t=0;b.arm=0;b.wait=0;b.reel=null;b.lay=null;h.tossed=true;h.hit=null;b.push=null
 slow=.2/toss.rate;safeUntil=clock+.25;others(h);hero.jolt=.6;impactSound('punch',3,h)}
// Pulled over backwards: first to one side of the player, then back past the hip on that side and down. A is left, D is right, and with neither it is the side with more room. With no room on either side the player steps straight back and they go down in front.
const BESIDE=[.8,.25] // where the hips end up: to the side, and behind the place the player pulls from
function aimPull(k){
 let want=(!!keys.d)-(!!keys.a);if(k.want===want)return
 k.want=want;let s=sin(k.facing),c=cos(k.facing),D=V3(-s,0,-c),[X,Z]=k.near,at=(side,back)=>[X-c*side-s*back,Z+s*side-c*back]
 let free=(x,z,u,w)=>clearPath(x,z,u,w,.2,true)===1&&!between({x:u,z:w},GRAB,x,z)
 let open=side=>{let hip=at(side*BESIDE[0],BESIDE[1]),head=at(side*BESIDE[0],BESIDE[1]+.85),by=at(side*BESIDE[0],-.4);return !blocked(...hip)&&!blocked(...head)&&free(X,Z,...by)&&free(...k.from,...by)&&free(...by,...head)&&free(X,Z,...hip)&&free(X,Z,...head)}
 let room=side=>clearPath(X,Z,...at(side*3,.4),.25,true),first=want||(room(1)>=room(-1)?1:-1),side=[first,-first].find(open)||0
 if(side){ // a step back, and out of their way
  k.end=[[-.2,.9],[-.2,.6],[0,.6],[0,.3]].map(([o,n])=>at(side*o,n)).find(p=>!circleHit(...p,.28)&&free(X,Z,...p)&&Math.abs(gnd(...p)-gnd(X,Z))<.3)||k.near
  k.to=at(side*BESIDE[0],BESIDE[1])}
 else{k.end=k.far;k.to=[k.far[0]+s*1.12,k.far[1]+c*1.12]}
 let mx=k.to[0]-s*.35-k.end[0],mz=k.to[1]-c*.35-k.end[1]
 Object.assign(k,{side,D,by:clamp(turnTo(Math.atan2(-mx,-mz),k.yaw),-.8,.8)})}
function pulled(h,dt,k){
 let t=Math.min(k.t,PULL.slam),facing=k.facing+k.side*.6*sin(PI*smooth((t-.03)/.6)),s=sin(facing),c=cos(facing),tall=k.pose[0][1]
 // fall: how far the whole body has tipped over its heels. The shoulders are pulled back ahead of that, and the hips give a little.
 let fall=1.47*smooth((t-.12)/.62)**1.35,lean=Math.min(1.5,fall+.42*sin(PI*smooth((t-.04)/.68))),sink=smooth((t-.3)/.44),S0=sin(k.facing),C0=cos(k.facing),dx=k.to[0]-k.from[0],dz=k.to[1]-k.from[1],way=Math.abs(dx*S0+dz*C0)
 let slide=Math.max(0,way-tall),along=(Math.min(way,tall)*sin(fall)+slide*smooth((t-.2)/.5))/(way||1),done=Math.min(1,along/(sin(1.47)*Math.min(way,tall)+slide)*(way||1)),over=k.side?smooth((t-.05)/.42):done
 let across=dx*C0-dz*S0,back=dx*S0+dz*C0,x=k.from[0]+C0*across*over+S0*back*done,z=k.from[1]-S0*across*over+C0*back*done,y=Math.max(.13,tall*cos(fall)-.1*sin(PI*sink))
 tipped(h,dt,k,{t,x,y,z,s,c,lean,sink,heel:tall*sin(fall)})
 h.x=x;h.z=z;h.yaw=h.r=facing}
// A body tipping over backwards as one. The hips are at x, y, z above the ground, the trunk leans by that angle, and the
// feet are heel in front of the hips. s and c: the way they face. sink: how far they are down, 0 to 1
function tipped(h,dt,k,{t,x,y,z,s,c,lean,sink,heel,lift:kicks=1}){
 let q=h.q,P=k.pose,B=h.body,C=cos(lean),S=sin(lean)
 let set=(i,a,u,f)=>q[i].set(x+c*a+s*f,Math.max(.06,u),z-s*a+c*f)
 for(let i of [0,1,2,3,6,9,12]){let a=P[i][0],u=P[i][1]-P[0][1],f=P[i][2],L=i===2?1-.2*(1-sink):1,cc=cos(lean*L),ss=sin(lean*L);set(i,a,y+u*cc+f*ss,f*cc-u*ss)}
 // the legs follow as one with the body, heels on the ground, and kick up as the back lands
 let A=B?B.upper*h.scale:.28,E=B?B.fore*h.scale:.25,L=B?B.thigh*h.scale:.4,N=B?B.shin*h.scale:.4
 for(let j of [3,6]){
  let p=P[j+2],on=heel+p[2]*(1-sink),lift=(j===3?.2:.09)*kicks*sin(PI*smooth((t-.4/kicks)/.4)),l=L+N,down=q[j].y-p[1]-lift,far=Math.sqrt(Math.max(.01,(l*.985)**2-down*down)),f=Math.min(on,far)
  s3.set(q[j].x+c*(p[0]-P[j][0])+s*f,p[1]+lift,q[j].z-s*(p[0]-P[j][0])+c*f);reach(q,j,s3.clone(),V3(s*.3,1,c*.3),L,N)}
 for(let j of [9,12]){let side=Math.sign(P[j][0])||1,p=P[j+2],w=smooth((t-.08)/.25),u=[side*.42,.12,.34],a=p[0]+(u[0]-p[0])*w,v=p[1]-P[0][1],f=p[2],e=P[j][1]-P[0][1]
  v+=(e+u[1]-v)*w;f+=(u[2]-f)*w;s3.set(x+c*a+s*(f*C-v*S),Math.max(.06,y+v*C+f*S),z-s*a+c*(f*C-v*S));reach(q,j,s3.clone(),V3(c*side,-.6,-s*side),A,E)}
 h.fists=0
 if(k.last&&dt>0)k.speed=q.map((p,i)=>V3().subVectors(p,k.last[i]).multiplyScalar(1/dt).clampLength(0,6))
 k.last=q.map(p=>p.clone())}
function pullStep(dt){
 let k=toss,h=k.h;k.t+=dt=dt*k.rate
 if(!walk||h.rag||h.brawl?.act!=='tossed'){endToss();return}
 if(k.t<.08)aimPull(k)
 vx=vz=0;let t=k.t,q=smooth(t/.13),e=smooth((t-.12)/(PULL.free-.12));person.x=k.at[0]+(k.near[0]-k.at[0])*q+(k.end[0]-k.near[0])*e;person.z=k.at[1]+(k.near[1]-k.at[1])*q+(k.end[1]-k.near[1])*e
 for(let n of [.22,.4])if(t>=n&&t-dt<n&&k.end!==k.near)impactSound('run',4,person)
 yaw=k.yaw+k.by*smooth((t-.04)/(PULL.free-.04));pitch=k.pitch+(through([[0,k.pitch],[.2,-.14],[PULL.free,-.3]],t)-k.pitch)*smooth(t/.15)
 hero.dip=through([[0,0],[.22,.05],[PULL.free,0]],t);hero.roll=(k.side||1)*through([[0,0],[.22,.07],[PULL.free,0]],t)
 if(t>=PULL.free)letGo()}
// R at a full run, coming up on somebody from behind: a hand on the shoulder, and the player pushes off them in passing.
// The run goes on. They are spun round, go over backwards beside the player's way, and are down much sooner than after a pull.
const PAST={speed:5.7,from:4,meet:1.05,far:1.15,aside:.95} // how fast the player has to be, from how far off R counts, how near the hand meets them, how far on and how far aside they land
function runUp(){
 let go=hypot(vx,vz);if(go<PAST.speed||!free()||kick||!canGrab()||catchable())return null
 let ux=vx/go,uz=vz/go,best=null,near=PAST.from
 for(let h of people){if(h.rag||h.tossed||h.rest||h.baton||h.crew||h.brawl&&(h.brawl.out||h.brawl.rise||h.brawl.act==='still'))continue
  let dx=h.x-person.x,dz=h.z-person.z,d=hypot(dx,dz),r=h.yaw??h.r;if(d>=near||d<.2||(dx*ux+dz*uz)/d<Math.max(.75,1-.25/d)||dx*sin(r)+dz*cos(r)<.3*d||Math.abs(hero.y-(h.up??ground(h.x,h.z)))>.5||clearPath(person.x,person.z,h.x,h.z,.1,true)<1||between(h,GRAB))continue
  near=d;best=h}
 return best}
function seize(){if(CITY.baboons?.tear())return;let h=runUp();if(h)barge={h,t:0,at:null,side:0};else grab()}
function bargeStep(dt){
 let k=barge,h=k.h,go=hypot(vx,vz)||1,ux=vx/go,uz=vz/go;k.t+=dt
 if(k.at!==null){ // a little out of their way
  let w=dt*2*(1-smooth((k.t-k.at)/.2));if(w>0)onfoot.carry(uz*k.side*w,-ux*k.side*w)
  if(k.t-k.at>.34||!walk||out)barge=null;return}
 let dx=h.x-person.x,dz=h.z-person.z,d=hypot(dx,dz)
 if(!free()||kick||k.t>.9||go<4||h.rag||h.tossed||h.rest||h.brawl?.out||dx*ux+dz*uz<0||d>PAST.from+.5){barge=null;return}
 if(d>PAST.meet)return
 // to the side they are on already, or that A or D asks for
 let off=dz*ux-dx*uz,open=side=>clearPath(h.x,h.z,h.x+ux*.9-uz*side*PAST.aside,h.z+uz*.9+ux*side*PAST.aside,.25,true),want=(!!keys.d)-(!!keys.a)
 let first=want||(Math.abs(off)>.15?Math.sign(off):open(1)>=open(-1)?1:-1),side=k.side=open(first)>=Math.min(1,open(-first))?first:-first
 let mx=ux*PAST.far-uz*side*PAST.aside,mz=uz*PAST.far+ux*side*PAST.aside,l=hypot(mx,mz)
 let b=involve(h,willFight(h)),r=h.yaw??h.r,s=sin(r),c=cos(r),o=h.q[0]
 falling.push({t:0,h,back:true,past:true,side,facing:r,last:null,D:V3(mx/l,0,mz/l),gone:{x:person.x,y:hero.y,z:person.z,since:0},
  pose:h.q.map(p=>[(p.x-o.x)*c-(p.z-o.z)*s,p.y,(p.x-o.x)*s+(p.z-o.z)*c]),from:[o.x,o.z]})
 b.done=true;b.act='tossed';b.t=0;b.arm=0;b.wait=0;b.reel=null;b.lay=null;h.tossed=true;h.hit=null;b.push=null
 k.at=k.t;hero.jolt=.8;hero.roll+=side*.05;impactSound('punch',7,h);impactSound('run',5,person)}
// The hands let go: the player is free, and the rest of the fall goes on without them
function letGo(){
 let k=toss;k.gone={x:person.x,y:hero.y,z:person.z,since:0,now:true};toss=null;hero.held=false;loose=k;falling.push(k)
 k.h.brawl.wait=0}
function fall(dt){
 // The hands count for themselves: the fall can be over early, when somebody hits the one who is falling
 if(loose&&((loose.gone.since+=dt)>.16||toss||!walk||hero.mode!=='foot'))loose=null
 for(let k of [...falling]){
  let h=k.h,b=h.brawl,end=k.back?PULL.slam:TOSS.slam;if(k.gone.now){k.gone.now=false;continue}k.t+=dt*(k.rate||1) // the frame they were let go in has been counted
  if(h.rag||b?.act!=='tossed'){falling.splice(falling.indexOf(k),1);if(!b?.lay)h.tossed=false;backDown(k);continue}
  // whoever stands where they come down
  if(k.back?k.side:k.t>.72&&!k.over)shove(h,k.D.x*4.5,k.D.z*4.5,k.met??=new Set(),.85)
  if(k.drops?!(h.limp?.landed||k.t>end+.6):k.t<end)continue // on the ground
  if(k.over){falling.splice(falling.indexOf(k),1);flingOff(h,k);continue}
  // nothing of this holds up a player who is already on to the next thing
  let speed=k.speed,was=[stop,slow,hero.roll,hero.jolt,vx,vz],near=clamp(1.6-hypot(h.x-person.x,h.z-person.z)/3,0,1);vx=vz=0
  land(h,k.D.x,k.D.z,k.swept?'sweep':k.back?'pull':'toss',k.well&&'well');[stop,slow,hero.roll,hero.jolt,vx,vz]=was;hero.jolt-=1.5*near
  if(h.rag&&speed&&!k.drops)h.rag.vel.forEach((v,i)=>v.copy(speed[i]).multiplyScalar(.5))
  impactSound('land',k.back?11:12,h);impactSound('punch',k.back?8:10,h);falling.splice(falling.indexOf(k),1)}}
// a smooth curve through [time, value] keys
function through(keys,t){
 let n=keys.length-1;if(t<=keys[0][0])return keys[0][1];if(t>=keys[n][0])return keys[n][1]
 let i=0;while(t>keys[i+1][0])i++
 let slope=k=>k<=0||k>=n?0:(keys[k+1][1]-keys[k-1][1])/(keys[k+1][0]-keys[k-1][0]),[a,p]=keys[i],[b,q]=keys[i+1],w=b-a,u=(t-a)/w,u2=u*u,u3=u2*u
 return p*(2*u3-3*u2+1)+slope(i)*w*(u3-2*u2+u)+q*(3*u2-2*u3)+slope(i+1)*w*(u3-u2)}
// Where the hips go, in metres ahead of the player, to the side and above the ground, and how far they have rolled over
const OVER={ahead:[[.3,-.46],[.5,-.32],[.68,-.1],[.82,.45],[.98,1.2]],side:[[.3,.22],[.5,.4],[.7,.36],[.98,.14]],up:[[.3,.86],[.5,.98],[.68,1.3],[.82,1.22],[.98,.24]],roll:[[.16,0],[.34,.3],[.5,.72],[.68,1.65],[.82,3.05],[.98,4.6]]}
// over an edge instead: higher, and out past it
const beyond=d=>({...OVER,ahead:[[.3,-.46],[.5,-.32],[.68,-.02],[.82,.5*(d+.45)],[.98,d+.5]],up:[[.3,.86],[.5,.98],[.68,1.42],[.82,1.72],[.98,1.62]],roll:[[.16,0],[.34,.3],[.5,.72],[.68,1.5],[.82,2.35],[.98,3.2]]})
const U_=V3(),F_=V3(),A_=V3()
function carry(h,dt,k){
 if(k.back)return pulled(h,dt,k)
 let o_=k.gone||{x:person.x,y:hero.y,z:person.z},b=h.brawl,t=Math.min(k.t,TOSS.slam),w=smooth((t-.06)/.34),yaw_=k.facing+k.turn*w,q=h.q,OVER_=k.over?k.path||=beyond(k.over.d):OVER
 let {D,R}=k,off=k.side*through(OVER_.side,t),fwd=through(OVER_.ahead,t)
 let X=k.from.x+(D.x*fwd+R.x*off-k.from.x)*w,Z=k.from.z+(D.z*fwd+R.z*off-k.from.z)*w,y=k.from.y+(through(OVER_.up,t)-k.from.y)*w
 h.x=o_.x+X;h.z=o_.z+Z;h.yaw=h.r=yaw_
 if(k.over){if(h.up===undefined){h.up=o_.y;k.plain=true}h.lift=CITY.climbers.lift(h.x,h.z)}
 let base=h.up??ground(h.x,h.z),down=k.over?0:smooth((t-.75)/.2),Y=y+(o_.y-base)*(1-down) // it ends on the ground that is there
 let s=sin(yaw_),c=cos(yaw_),roll=through(OVER_.roll,t),limp=smooth((t-.4)/.2)*(1-smooth((t-.86)/.12))
 let place=(i,from,angle)=>{ // joint i, hanging from joint 'from', rolled over by its own angle
  let p=k.pose[i],o=from<0?[0,0,0]:k.pose[from],a=p[0]-o[0],u=p[1]-o[1],f=p[2]-o[2],C=cos(angle),S=sin(angle),up=u*C-f*S,on=u*S+f*C
  q[i].set(c*a+s*on,up,-s*a+c*on);if(from<0){q[i].x+=h.x;q[i].y+=Y;q[i].z+=h.z}else q[i].add(q[from])}
 for(let i of [0,1,3,6,9,12])place(i,-1,roll)
 place(2,1,roll-.25*limp)
 for(let n of [0,1]){let j=n?6:3,lag=limp*(n?.75:.45);place(j+1,j,roll-lag);place(j+2,j+1,roll-lag-.7*limp);let a=n?12:9;place(a+1,a,roll-.7*limp);place(a+2,a+1,roll-1.1*limp)}
 // the caught arm stays in the player's hands, in front of the shoulder it went over
 let B=h.body,A=B?B.upper*h.scale:.28,E=B?B.fore*h.scale:.25,j=b.hand?12:9,hold=k.gone?0:1-smooth((k.t-TOSS.free+.17)/.17)
 if(hold>0){let g=gripAt(k.t);g.y-=base;s3.copy(q[j+2]).lerp(g,hold);reach(q,j,s3.clone(),V3(0,-1,0).addScaledVector(R,k.side*.6),A,E)}
 h.fists=1-smooth((k.t-.3)/.2)
 if(k.last&&dt>0)k.speed=q.map((p,i)=>V3().subVectors(p,k.last[i]).multiplyScalar(1/dt).clampLength(0,9))
 k.last=q.map(p=>p.clone())}
// An arm that would whip round past its own shoulder, or from one side of the trunk to the other, takes a few frames over it
function noWhip(h,dt,k){
 let {q}=h,B=h.body,A=B?B.upper*h.scale:.28,E=B?B.fore*h.scale:.25,was=k.arms,most=13*dt
 if(was&&dt>0)for(let n of [0,1]){let j=n?12:9,[elbow,hand]=was[n];s3.subVectors(q[j+2],q[j]);let far=s3.distanceTo(hand);if(far<=most)continue
  s3.lerp(hand,1-most/far);let near=.3-s3.length();if(near>0)s3.addScaledVector(elbow,near/elbow.length()) // round the shoulder, not through it
  reach(q,j,s3.add(q[j]).clone(),elbow.clone(),A,E)}
 k.arms=[9,12].map(j=>[V3().subVectors(q[j+1],q[j]),V3().subVectors(q[j+2],q[j])])}
// the grip, in the world: it starts where the fist was met and lags behind the turning view, so that it comes in over the shoulder
function gripAt(t){
 let k=toss,lag=through([[.08,0],[.3,.4],[.5,.2],[.7,.08]],t),far=through([[0,.56],[.3,.4],[.5,.33],[.72,.46],[.98,.6]],t),y=through([[0,-.14],[.3,-.2],[.5,-.2],[.7,-.28],[.98,-.72]],t),a=yaw-k.way*lag
 return V3(person.x-sin(a)*far,cam.position.y+y,person.z-cos(a)*far)}
// the player's side of it: the view turns, sinks under them, follows them down and comes up again
function throwStep(dt){
 if(toss.back)return pullStep(dt)
 let k=toss,h=k.h;k.t+=dt
 if(k.shy){if(k.t>.16){let o=k.shy;k.shy=null;k.missed=true;CITY.armed.startle(o);CITY.response?.hit(o)}return} // the hands close on nothing, and he pulls the trigger
 if(!h){let o=!k.missed&&k.t<.35&&turned();if(o)pull(o);else if(k.t>TOSS.miss)toss=null;return} // pressed a moment early still counts from behind
 if(!walk||h.rag||h.brawl?.act!=='tossed'){endToss();return}
 if(k.t<.1)aim(k) // the keys still count for a moment after R
 vx=vz=0;let t=k.t,q=smooth((t-TOSS.hold)/(TOSS.turned-TOSS.hold))
 yaw=k.yaw+k.by*q;pitch=k.pitch+(through([[0,k.pitch],[.3,-.12],[.5,-.16],[.68,-.1],[TOSS.free,-.34]],t)-k.pitch)*smooth(t/.2)
 hero.dip=through([[.1,0],[.5,.4],[.68,.3],[TOSS.free,.08]],t);hero.roll=k.side*through([[.12,0],[.34,-.16],[.55,-.1],[.76,.12],[TOSS.free,.03]],t)
 if(!k.swung&&t>.62){k.swung=true;slow=.25;impactSound('jump',5,person)} // they hang in the air for a moment
 if(t>=TOSS.free)letGo()}
// Both hands are full, and the others see it
function others(h){front.clear();for(let o of fighting())if(o!==h&&hypot(o.x-person.x,o.z-person.z)<3.5)o.brawl.cool=Math.min(o.brawl.cool,chance(0,.9))}
// Hit by somebody else before the lift: the grip goes, and the throw with it
function loseGrip(){
 let {h,t,back}=toss;if(!h||t>(back?.3:.42))return
 endToss();let b=h.brawl,dx=h.x-person.x,dz=h.z-person.z,l=hypot(dx,dz)||1;b.act='stun';b.t=0;b.arm=0;b.push=[dx/l*3,dz/l*3];b.cool=chance(.5,1)}
const holds=h=>toss?.h===h?toss:falling.find(k=>k.h===h) // the throw or pull that has them
const backDown=k=>{if(k.plain)k.h.up=k.h.lift=undefined} // the throw over the edge came to nothing
function endToss(){let h=toss?.h;hero.held=false;if(h)backDown(toss);toss=null;if(h){if(!h.brawl?.lay)h.tossed=false;if(h.brawl?.act==='tossed'){h.brawl.act='square';h.brawl.t=0;h.brawl.arm=0}}}
// Thrown but not out: they lie there for a moment with the breath gone, then get up again. Their own weight does the falling, with
// their wits about them: see down() in city/ragdoll.js
function layDown(h,kind,dx=0,dz=0){
 let b=h.brawl,D=CITY.ragdoll
 if(!D.limp(h)){let {speed}=holds(h)||0;D.down(h,speed?{speed,much:.5,landed:true}:{dx,dz,go:1.2,how:kind==='stomp'?{high:1.4,all:.5,more:.3,lift:-2.6}:{all:.7,more:0,lift:-3.6},gives:.5})}
 b.lay={t:0,T:h.tough?.8:chance(1.1,1.7)};b.act='down';b.t=0;b.arm=0;b.guard=0;b.push=b.rock=null;h.hit=null;h.tossed=true}
function lie(h,dt){
 let l=h.brawl.lay;l.t+=dt;h.fists=Math.max(0,(h.fists||0)-dt*6);integrateRag(h,dt)
 if(l.t>l.T){h.tossed=false;standUp(h)}}
// Out of the player's hands, or swept off their feet: from here on it is a fall like any other
function drops(h,k){
 let {D,side,speed}=k,[lx,lz]=looking();k.drops=true
 let rag=CITY.ragdoll.down(h,speed?{speed,gives:.8}:k.past?{dx:D.x,dz:D.z,go:4.2,how:{high:1.35,all:.6,more:.7,round:-side*6},gives:.7}
  :{dx:lz-D.x*.5,dz:-lx-D.z*.5,go:4.4,how:{high:.3,all:.12,more:1.1,wide:.4,lift:.6},gives:.8}) // the feet go to the player's left, and the rest straight down
 rag.quiet=1e9} // fall() makes the noise
// How their blow throws the player's head about: the way the fist goes, across from its own side, up and forward, and how hard.
// A kick to the belly bends the player over. The last one is the baton.
const FELT={jab:[.15,.1,.95,.4],cross:[.5,0,.85,.85],hook:[.95,.05,.3,1],upper:[.1,.95,.3,1.1],heavy:[.8,-.35,.5,1.7],kick:[0,-1,.15,.9],charge:[0,.3,1,1.2],shove:[0,.1,.9,.4],club:[.85,-.3,.4,1.4],stab:[.1,-.7,.6,1.35],slash:[.8,.05,.35,1.15]}
function felt(h){
 let b=h.brawl,[across,up,on,much]=FELT[h.baton&&b.kind!=='shove'?'club':b.kind]||FELT.cross,s=sin(h.yaw),c=cos(h.yaw),a=b.hand?-across:across
 let x=s*on+c*a,z=c*on-s*a;boxing.struck([x*cos(yaw)-z*sin(yaw),up,x*sin(yaw)+z*cos(yaw)],much)}
function hurt(h){
 if(CITY.breakin?.seated)return // the player sits in a car, and this was meant for the place beside it
 let dx=person.x-h.x,dz=person.z-h.z,l=hypot(dx,dz)||1
 if(h.brawl.kind==='shove'){ // back out of reach, with the fists out of the way
  if(onfoot.knocked(dx,dz,true)){}else if(hero.grounded&&!hero.slide)hero.dodge={t:0,T:.24,ux:dx/l,uz:dz/l,go:SWING.shove.push,side:0};else{vx+=dx/l*3;vz+=dz/l*3}
  flinch=clock+.45;pressed=-9;combo_.n=0;for(let o of arms)if(o.blow<o.T){o.blow=Math.max(o.blow,o.T*.7);o.struck=true}
  hero.jolt=-3;hero.dip=Math.max(hero.dip,.1);felt(h);stop=.04;impactSound('land',10,person);if(toss)loseGrip();return}
 let up=legsAt(h);if(h.knife&&h.brawl.kind!=='kick')CITY.knives.sound(person,1);if(!up){felt(h);let push=h.brawl.swing?.push??2.2;if(!onfoot.knocked(dx,dz,push>4)){vx+=dx/l*push;vz+=dz/l*push}}
 // a real blow in the middle of a punch of the player's own hurts more, and the punch is over
 let caught=!quick(h.brawl)&&arms.some(o=>PUNCHED[o.kind]&&o.blow<o.T);if(caught){flinch=clock+TRADE.flinch;pressed=-9;combo_.n=0;for(let o of arms)if(o.blow<o.T)o.blow=Math.max(o.blow,o.T*.7);if(!h.baton&&Math.random()<TRADE.again)h.brawl.more||=1}
 bruise(chance(.13,.2)*(h.baton?1.25:1)*(h.brawl.swing?.hurt??1)*(up?.5:1)*(caught?TRADE.takes:1));if(up)knockOff();else hero.jolt=-1.2} // pulled down by the legs
let flinch=-9
function bruise(much){
 health-=much;hurtAt=clock;flash=1;hero.jolt=-3.8;stop=Math.max(stop,.05)
 impactSound('punch',9,person);if(toss)loseGrip()
 knockedOut()}
// A bullet has hit the player. (dx,dz): the way it flew. It throws the view back from there, and costs them their hold on things
function shot(much,dx,dz){
 if(out)return
 let [lx,lz]=looking();boxing.struck([dz*lx-dx*lz,.1,-dx*lx-dz*lz],1.25);health-=much;hurtAt=clock;flash=1;flinch=clock+.2;hero.jolt=-2.6
 CITY.gunfire.play('body',cam.position,1.1);impactSound('punch',12,person);if(toss)loseGrip()
 if(hero.mode==='foot'&&hero.grounded){vx=vx*.6+dx*1.4;vz=vz*.6+dz*1.4}else if(!onfoot.knocked(dx,dz,true)&&Math.random()<.5)knockOff()
 knockedOut()}
function knockedOut(){if(health<=0){health=0;out={t:0,done:false};CITY.weapons?.lose();kick=null;if(toss)endToss();keys={};if(!onfoot.knocked(0,0,true))knockOff()}}
// Stopped by the police: down on the knees and the same dark moment with another word, but nobody is hurt. then() is called while it is dark
function arrest(word,then){if(!out){out={t:0,done:false,word,then};kick=null;if(toss)endToss();keys={}}}

// ---------------------------------------------------------------- people: finding a way
// Cars are not in circleHit, so they are looked at apart
const inCar=(x,z,X,Z,r,L,W)=>{let dx=x-X,dz=z-Z;return Math.abs(dx*sin(r)+dz*cos(r))<L&&Math.abs(dx*cos(r)-dz*sin(r))<W}
const room=o=>o.kind==='bus'?[4.75,1.5]:o.kind==='sixty60'?[1.25,.7]:[2.7,1.2] // half as long and half as wide as what nobody walks into
const blocked=(x,z,mine=true)=>circleHit(x,z,.28)||!inside(x,z,perimeter)||pools.some(p=>inside(x,z,p))||mine&&inCar(x,z,pos.x,pos.z,a,ours.half[1]+.29,ours.half[0]+.26)||nearbyCars.some(o=>inCar(x,z,o.x,o.z,o.r,...room(o)))||!!CITY.breakin?.door(x,z)
const TURNS=[0,.45,.9,1.4,1.9,2.5]
// Walks towards (dx,dz), round whatever is in the way. Returns false when shut in.
function go(h,dx,dz,speed,dt){
 let b=h.brawl,at=Math.atan2(dx,dz),l=speed*dt,here=blocked(h.x,h.z)
 b.look2=(b.look2||0)-dt
 if(b.look2<=0||b.way===undefined){b.look2=.12
  b.way=null
  for(let t of TURNS){for(let s of t?[b.side,-b.side]:[1]){let r=at+t*s,u=sin(r),w=cos(r);if((here||!blocked(h.x+u*l,h.z+w*l)&&!blocked(h.x+u*.45,h.z+w*.45))&&!blocked(h.x+u*1.1,h.z+w*1.1)){b.way=t*s;if(t)b.side=s;break}}if(b.way!==null)break}}
 h.speed=Math.max(speed,.5);h.run=speed>2.6
 if(b.way===null)return false
 let r=at+b.way,X=h.x+sin(r)*l,Z=h.z+cos(r)*l
 if(!here&&blocked(X,Z)){b.look2=0;return false}
 h.x=X;h.z=Z;return r}
// How long somebody goes on after a player who gets away from them, in seconds. Drawn once for each; other files may set b.keen.
const KEEN=[12,25],KEEN_CREW=45,OWNER=[8,14] // most people, the guards, and somebody who doesn't fight but wants their car back
const owner=h=>!!h.stop?.stolen&&(h.driver||!h.seat) // the player has taken their car
const keen=h=>h.brawl.keen??=h.crew?KEEN_CREW:h.tikkop?chance(25,40):h.brawl.fights||!owner(h)?chance(...KEEN):chance(...OWNER)
const heavy=h=>h.girth>1.1?.86:1
// On foot they run faster than their usual pace once the player is well ahead, and slower again when they tire
function catchUp(h,d,dt){
 let b=h.brawl;b.ahead=Math.max(0,(b.ahead||0)+(d>6?dt:-dt*2));return b.pace*(h.tough||h.crew?1:1+.36*heavy(h)*smooth((d-6)/5)*(1-.6*smooth((b.ahead-RUN.tires)/6)))}
// Where the player came along lately, a point every EVERY metres, on foot or in a car. Whoever has no straight way to them runs along it.
const WENT=[],EVERY=1.4
let points=0
function leaveTrail(){
 let p=walk?person:pos,q=WENT[WENT.length-1],l=q?hypot(p.x-q.x,p.z-q.z):EVERY;if(l<EVERY||walk&&!hero.grounded)return
 if(l>20)WENT.length=0 // somewhere else all at once
 WENT.push({x:p.x,z:p.z,n:++points});if(WENT.length>120)WENT.shift()}
// The way to run: straight at the player, or else to where they were, as far along as can be reached in a straight line
function trailTo(h,dx,dz,d){
 let b=h.brawl,open=q=>clearPath(h.x,h.z,q.x,q.z,.3)>=1,far=q=>hypot(q.x-h.x,q.z-h.z);b.saw??=clock
 if(clock>=(b.seek||0)){b.seek=clock+chance(.25,.4)
  if(!WENT.length||d<45&&open(walk?person:pos)){b.mark=0;b.saw=clock}
  else{let n=WENT[0].n,last=WENT.length-1,i=b.mark-n;if(!b.mark||i<0||far(WENT[i])>25){i=0;for(let j=1;j<=last;j++)if(far(WENT[j])<far(WENT[i]))i=j}
   let on=[16,9,5,3,2,1].find(k=>i+k<=last&&far(WENT[i+k])<30&&open(WENT[i+k]));i=Math.min(last,i+(on||(far(WENT[i])<1?1:0)));b.mark=n+i}}
 let q=b.mark&&WENT[b.mark-WENT[0]?.n];return q?[q.x-h.x,q.z-h.z]:[dx,dz]}
const PUFF=3.4 // seconds until they have their breath back
function spent(h,ran){let b=h.brawl;front.delete(h);b.ran=null;b.away=0;b.t=0;b.arm=0;b.act=ran?'puff':'leave';b.wait=0}
function handsOnKnees(h,k){
 let {q}=h,B=h.body,z=h.scale||1
 for(let j of [9,12]){let knee=q[j].distanceToSquared(q[4])<q[j].distanceToSquared(q[7])?q[4]:q[7],to=V3(sin(h.yaw)*.06,.05,cos(h.yaw)*.06).add(knee).lerp(q[j+2],1-k)
  reach(q,j,to,s4.subVectors(q[j],q[1]).setY(-.1).clone(),B?B.upper*z:.28*z,B?B.fore*z:.25*z)}}
// The player drives off. They run after the car, flat out at first. One that stands still they get to: they bang on it at the
// front door, and whoever wants a fight pulls the player out. They stop once it is too far ahead or their time is up.
const RUN={fast:[6.2,7.4],later:5.2,tires:8,far:110,still:.6} // metres a second, the same after `tires` seconds, metres until it is gone, seconds the car has to stand
const AT_CAR=11 // seconds that somebody who doesn't fight bangs on it
let halted=0
// One step towards the nearest front door, round the corners of the car and not through it. Returns the metres left.
function alongside(h,dt){
 let r=h.brawl.ran,c=cos(a),s=sin(a),dx=h.x-pos.x,dz=h.z-pos.z,right=dx*c-dz*s,back=dx*s+dz*c,side=r.side=right<0?-1:1,[W,L]=ours.half
 let round=Math.abs(right)<W+.3,at=round?side*(W+1):side*(W+.52),on=round?(back<0?-1:1)*(L+.6):.15
 let u=pos.x+at*c+on*s-h.x,w=pos.z-at*s+on*c-h.z,left=hypot(u,w),in_=Math.atan2(-dx,-dz);if(left>8)[u,w]=trailTo(h,u,w,left)
 if(left>1.5||round)r.t+=dt;else r.at=(r.at||0)+dt
 let top=r.top+(RUN.later-r.top)*smooth((r.t-RUN.tires)/6)
 if(left>.3){let way=go(h,u,w,Math.min(top,measured+left*3),dt);face(h,left<1.3&&!round?in_:way===false?Math.atan2(u,w):way,dt,12)}
 else{h.speed=1;face(h,in_,dt,12)}
 return round?9:left}
function afterCar(h,d,dt){
 let b=h.brawl,r=b.ran||={t:0,top:chance(...RUN.fast)*heavy(h),bang:0,next:0}
 if(r.t>keen(h)||d>RUN.far)return spent(h,true)
 if(r.at>AT_CAR&&!b.fights)return spent(h) // nobody opens
 if(alongside(h,dt)>1||clock<r.next)return
 if(r.bang<2||!b.fights||Math.random()<.3){r.bang++;r.next=clock+chance(.7,1.2);Object.assign(b,{act:'wind',kind:'hook',swing:SWING.hook,t:0,long:.28,done:false,feint:false,more:0})}
 else if(halted>RUN.still&&CITY.carjack?.haul(r.side)){b.ran=null;b.t=0;b.cool=1.2}
 else{r.bang=1;r.next=clock+.5}}
// A group that goes for the player together, for other files. They come from their own side, and one or two of them go round to
// the other. When one goes down, each of the rest stays with the chance `nerve`, or runs.
function gang(list,{nerve=.5,style}={}){
 let all=list.filter(h=>!h.rag),n=all.length,far=n>3?2:n>1?1:0,x=0,z=0;for(let h of all){x+=h.x-person.x;z+=h.z-person.z}
 let g={all,nerve},from=Math.atan2(x,z)
 all.forEach((h,i)=>{let b=involve(h,true,style),round=i>=n-far;b.gang=g;b.fights=true;if(b.act==='flee'||b.act==='watch'||b.act==='leave'){b.act='square';b.t=0}
  if(round){let s=(i-n+far)%2?-1:1;b.side=s;b.bend=1.25*s;b.slot={at:from+PI-s*.5,until:clock+7}}})
 return g}
function oneDown(h){
 let g=h.brawl.gang;if(!g)return
 for(let o of g.all){let b=o.brawl;if(o===h||!b||b.out||o.rag||b.gang!==g||Math.random()<g.nerve)continue
  Object.assign(b,{gang:null,fights:false,act:'flee',t:0,wait:chance(.15,.7),arm:0});front.delete(o)}}
// Does a car or a wall stand between h and the player, dx,dz away? Looked at seven times a second.
function shut(h,dx,dz,d){
 let b=h.brawl;if(clock<(b.shutAt||0))return b.shut
 b.shutAt=clock+.14;b.shut=false;for(let l=.4;l<d-.5&&!b.shut;l+=.3)b.shut=blocked(h.x+dx/d*l,h.z+dz/d*l)
 return b.shut}
// Round it, by one side only, or they would turn back halfway. The other side gets its turn if that takes too long.
function round_(h,dx,dz,speed,dt){
 let b=h.brawl,at=Math.atan2(dx,dz),free_=r=>[.03,.08,.2,.45,.7,1].every(l=>!blocked(h.x+sin(r)*l,h.z+cos(r)*l)),turn_=s=>{for(let t=0;t<2.9;t+=.2)if(free_(at+t*s))return t;return 9}
 if(!b.round||clock-b.round.seen>.5){let l=turn_(1),r=turn_(-1);b.round={side:l===r?b.side:l<r?1:-1,until:clock+5}}
 let k=b.round,t=turn_(k.side);k.seen=clock
 if(t===9||clock>k.until){k.side*=-1;k.until=clock+5;t=turn_(k.side)}
 return go(h,...t===9?[dx,dz]:[sin(at+t*k.side),cos(at+t*k.side)],speed,dt)}
const face=(h,r,dt,rate=10)=>{h.r+=Math.atan2(sin(r-h.r),cos(r-h.r))*(1-Math.exp(-dt*rate))}
const unseen=(x,z)=>{let p=walk?person:pos,dx=x-p.x,dz=z-p.z,d=hypot(dx,dz);cam.getWorldDirection(ahead);return d>95||d>14&&(dx*ahead.x+dz*ahead.z)<-.2*d||d>24&&clearPath(p.x,p.z,x,z,.45,true)<1}
const ahead=V3()

// ---------------------------------------------------------------- people: what they decide
// The player swings at someone: they may see it coming. Never twice in a row, so that a second punch gets through.
let noticed=0
function notice(slower=1){
 if(clock-noticed<.2)return;noticed=clock
 let h=personAhead(2.1,.7),b=h?.brawl
 if(!b||!b.fights||b.blind>0||b.out||b.rise||b.lay||h.rag||clock<b.open)return
 if(clock<(b.calm||0)||!['square','back','recover'].includes(b.act)||b.wait>0)return
 let s=styleOf(h),p=Math.random()/slower
 if(p<s.slip)slip(h);else if(p<s.slip+s.guard&&slower===1)cover(h,chance(.55,1),0,Math.random()*2<(s.does?.turn||0)/2)}
// Nobody stands there for blow after blow. After as many punches in a row as they can stand, they get their arms up, turn the next
// one aside, slip away, step back, push the player off or hit straight back, and no punch stops that.
const stands=h=>{let [a,b]=styleOf(h).stand||[2,3];return a+Math.floor(Math.random()*(b-a+1))}
function fedUp(h){
 let b=h.brawl,does=styleOf(h).does||STYLES.brawler.does,p=Math.random()*Object.values(does).reduce((n,v)=>n+v,0),way=Object.keys(does).find(k=>(p-=does[k])<=0)||'cover'
 b.enough=0;b.taken=0;b.stand=null;b.reel=null;h.hit=null
 if(way==='slip'){slip(h);if(b.act==='slip')return}
 if(way==='back'){b.act='back';b.t=0;b.hold=chance(.25,.45);b.arm=0;b.soon=true;return}
 if((way==='shove'||way==='through')&&answer(h,true,way==='shove'&&way))return
 cover(h,chance(.7,1.1),0,way==='turn')}
// A jumping kick is easy to see coming: whoever it is meant for may step aside or take it on the arms. Asked once for each jump.
const JUMP_REST=1.1
function seeJump(k){
 let [lx,lz]=looking(),far=1.5+.25*hypot(vx,vz);k.seen??=new Set()
 for(let h of brawlers){let b=h.brawl;if(!b.fights||b.blind>0||k.seen.has(h)||h.rag||b.out||b.rise||b.lay||b.wait>0||!['square','back','recover'].includes(b.act)||clock<(b.calm||0))continue
  let dx=h.x-person.x,dz=h.z-person.z,d=hypot(dx,dz);if(d>far||(dx*lx+dz*lz)/(d||1)<.7)continue
  k.seen.add(h);let s=styleOf(h),p=Math.random(),aside=s.slip*.9+.12
  if(p<aside)slip(h);else if(p<aside+s.guard*.8+.12)cover(h,chance(.6,.9),1)}}
// takes: how many punches they take on the arms before they answer. turns: the next one they turn aside, see foil()
// Some wait behind their arms for the next punch: a forearm meets it on the way, the player's arm flies wide, and their
// own blow follows while it is still out there. Not against a punch at a run, which goes through.
const FOILED=.4 // seconds without a fist for the player. The blow that follows can be dodged or countered as ever
function foil(o){
 let h=personAhead(1.75,.7),b=h?.brawl
 if(b?.act==='block'&&b.turns&&b.t>.08&&!h.rag&&hypot(vx,vz)<FLOW){b.turns=false;b.foil={at:clock+o.lands*.9,o,met:false}}}
function foiling(h){
 let b=h.brawl,f=b.foil,{o}=f;if(clock<f.at)return
 if(!f.met){
  f.met=true;if(b.act!=='block'||o.struck){b.foil=null;return}
  let n=o.i?1:0;o.struck=true;o.aside=clock;flinch=clock+FOILED;pressed=-9;combo_.n=0;hero.roll+=o.i?-.08:.08;hero.jolt=-2.2;stop=.04;impactSound('land',9,h);impactSound('punch',4,h)
  b.act='square';b.t=0;b.cool=.2
  if(h.crew||swinging()<together()){attack(h,tool(h)?0:pick(h,from(h,1-n).filter(k=>k!=='jab')));Object.assign(b,{feint:false,sure:true,more:0,long:chance(.42,.54)});if(!tool(h))b.hand=1-n;front.add(h)}}
 if(clock>f.at+.34)b.foil=null}
// The forearm that does it, on top of the stance: up against the inside of the player's wrist, and outwards with it
function foilArm(h){
 let b=h.brawl,f=b.foil,{q}=h,n=f.o.i?1:0,j=n?12:9,B=h.body,k=h.scale||1,u=clock-f.at,w=smooth((u+.08)/.07)*(1-smooth((u-.18)/.15));if(w<=0)return
 let [lx,lz]=looking(),out=n?1:-1;s3.copy(f.o.at);s3.x+=-lz*-out*.05+lx*.04;s3.z+=lx*-out*.05+lz*.04;s3.y+=.11-(h.up??ground(h.x,h.z));s3.sub(q[j+2]).multiplyScalar(w).add(q[j+2])
 reach(q,j,s3.clone(),V3(-lz*out*.35,-1,lx*out*.35),B?B.upper*k:.28*k,B?B.fore*k:.25*k)}
function cover(h,hold,held,turns=false){let b=h.brawl;b.act='block';b.t=0;b.arm=0;b.hold=hold;b.held=held;b.takes=held+(Math.random()<.5?1:2);b.turns=turns;b.calm=clock+hold+chance(.8,1.7)}
// Out of the way, mostly to the side, and then in again from there
function slip(h){
 let b=h.brawl,dx=h.x-person.x,dz=h.z-person.z,l=hypot(dx,dz)||1,ways=[b.side,-b.side]
 dx/=l;dz/=l
 for(let s of ways){let u=dz*s*.95+dx*.3,w=-dx*s*.95+dz*.3;if(blocked(h.x+u*.9,h.z+w*.9))continue
  b.act='slip';b.t=0;b.arm=0;b.dash=[u,w];b.side=s;b.calm=clock+chance(1.3,2.6);b.cool=Math.min(b.cool,chance(.1,.7));b.slot=null;impactSound('run',3,h);return}}
// Where everybody stands: angles round the player, spread out, so that nobody queues. Chosen anew every few seconds.
function places(){
 let view=Math.atan2(-sin(yaw),-cos(yaw)),turn_=x=>Math.atan2(sin(x),cos(x)),taken=[],sides=0,go_=hypot(vx,vz),cut=false
 let list=fighting().filter(h=>!h.rag&&!h.brawl.rise&&!h.brawl.lay&&h.brawl.act!=='still'&&hypot(h.x-person.x,h.z-person.z)<9)
 for(let h of list){let b=h.brawl,at=Math.atan2(h.x-person.x,h.z-person.z),s=styleOf(h)
  if(b.slot&&clock<b.slot.until){taken.push(b.slot.at);sides+=Math.sign(turn_(b.slot.at-view));continue}
  let to
  if(!front.has(h)&&!h.crew&&go_>1.6&&!cut){cut=true;to=Math.atan2(vx,vz)+chance(-.35,.35)} // in front of a player who backs off or runs
  else if(front.has(h)||h.crew||list.length===1)to=at+(Math.random()<.3?b.side*=-1:b.side)*chance(.3,.9)*s.lively
  else{let off=turn_(at-view),side=Math.abs(sides)>1?-Math.sign(sides):Math.sign(off)||1
   to=view+side*(Math.random()<s.flank?chance(1.5,2.6):chance(.6,1.25));sides+=side}
  for(let n=0;n<6;n++){let o=taken.find(o=>Math.abs(turn_(to-o))<.6);if(o===undefined)break;to=o+(Math.sign(turn_(to-o))||1)*.65}
  taken.push(to);b.slot={at:to,until:clock+(front.has(h)||list.length===1?chance(.8,2.2):chance(2,4.5))}}}
// Who goes for the player now. Free places go to those who have waited longest and stand on another side than the others.
function lineUp(){
 let able=h=>{let b=h.brawl;return b&&b.fights&&!(b.blind>0)&&!b.out&&!b.lay&&!b.rise&&!h.rag&&b.act!=='tossed'&&b.act!=='still'&&b.act!=='back'&&!(b.wait>0)&&hypot(h.x-person.x,h.z-person.z)<12}
 for(let h of front)if(!brawlers.has(h)||!able(h))front.delete(h);else h.brawl.waited=clock
 let n=together(),list=fighting().filter(h=>!h.crew&&!front.has(h)&&able(h)),at=h=>Math.atan2(h.x-person.x,h.z-person.z)
 while(front.size<n&&list.length){
  let worth=h=>Math.min(4,clock-(h.brawl.waited??clock-2))-.7*hypot(h.x-person.x,h.z-person.z)+[...front].reduce((m,o)=>Math.min(m,Math.abs(turnTo(at(h),at(o)))),1.6)
  let h=list.sort((a,b)=>worth(b)-worth(a)).shift();front.add(h);h.brawl.cool=Math.max(h.brawl.cool,chance(0,.5))}}
// Out of reach, or the player backs off: each makes up their own mind, again and again, and seldom the same twice running.
// step: a jab with a step in. follow: after them at a walk. cut: round to where they are going. bluff: the start of a charge and no more. wait. charge: now and then, one at a time.
function closing(h,dx,dz,d,dt){
 let b=h.brawl,s=styleOf(h),flee=-(vx*dx+vz*dz)/d // how fast the player gets away from them
 if(b.mood&&clock>b.mood.until)b.mood=null
 if(!b.mood){
  if(d<(h.can?2.7:1.75)||flee<.6&&d<(h.can?3:2.4))return false
  let m=s.moves,free_=clock-lastSwing>(h.crew?.12:gap)&&swinging()<together()&&b.cool<.5&&!h.baton,charge=free_&&m.charge&&d>2.6&&d<4.8&&clock>nextCharge
  let ways={step:free_&&d<3.1?3.2:0,follow:2,cut:flee>.6?1.2+s.flank:.4,bluff:free_&&d>2&&d<4&&!h.knife&&!h.can?.5+s.feint*2:0,wait:.8,charge:charge?.45*m.charge:0}
  if(b.did)ways[b.did]*=.25
  let l=Object.keys(ways),r=Math.random()*l.reduce((n,k)=>n+ways[k],0),kind=l.find(k=>(r-=ways[k])<=0)||'follow'
  b.did=kind
  if(kind==='step'){attack(h,h.knife?'rush':'step');return true}
  if(kind==='charge'){nextCharge=clock+chance(...CHARGES);attack(h,'charge');return true}
  if(kind==='bluff'){attack(h,'charge');b.bluff=true;b.did=kind;return true}
  b.mood={kind,side:Math.random()<.5?-1:1,until:clock+(kind==='wait'?chance(.4,1):chance(.7,1.5))}}
 let k=b.mood
 if(k.kind==='wait'){h.speed=1;return true}
 if(k.kind==='cut'){let l=hypot(vx,vz),ux=l>.6?vx/l:-dz/d*k.side,uz=l>.6?vz/l:dx/d*k.side,x=person.x+ux*2.1-h.x,z=person.z+uz*2.1-h.z,w=dx*uz-dz*ux // past them on one side, not through them
  if(hypot(x,z)<.5){b.mood=null;return false}
  let a=d<2.2?1.1*(w>0?-1:1):0;return go(h,x*cos(a)+z*sin(a),z*cos(a)-x*sin(a),Math.min(b.pace,l+1.8),dt)!==false}
 if(d<1.5){b.mood=null;return false}
 return go(h,dx,dz,Math.min(b.pace,Math.max(1.6,flee+.8)),dt)!==false}
// One of the attacks they like, seldom the same twice in a row, nor the one somebody else has just used
function pick(h,only){
 if(h.baton)return 'hook'
 if(h.can)return 'spray'
 if(h.knife&&only)only=['stab','slash']
 let m=styleOf(h).moves,l=Object.keys(m).filter(k=>k!=='charge'&&(!only||only.includes(k))),w=k=>m[k]*(k===h.brawl.kind?.2:1)*(k===lastKind?.4:1),p=Math.random()*l.reduce((n,k)=>n+w(k),0)
 for(let k of l)if((p-=w(k))<=0)return k
 return only?.[0]||'jab'}
function attack(h,as){
 let b=h.brawl,s=styleOf(h),kind=h.can?'spray':as||pick(h);lastKind=kind;gap=chance(...APART);b.mood=null;b.bluff=false
 b.swing=SWING[kind];b.kind=kind=kind==='step'?'jab':kind==='rush'?'stab':kind;b.act='wind';b.t=0;b.long=chance(...b.swing.long);b.hand=handFor(h,kind);b.done=false
 b.sure=false;let punch=kind!=='heavy'&&PUNCHES.includes(kind);b.feint=PUNCHES.includes(kind)&&!quick(b)&&Math.random()<s.feint;b.more=!h.baton&&(punch||h.knife&&kind!=='kick')&&Math.random()<s.double*(h.combos??(h.crew?1.2:.55))?Math.random()<.4?2:1:0
 if(b.more&&!b.feint&&!as&&!h.knife&&Math.random()<.7){b.kind='jab';b.swing=SWING.jab;b.hand=handFor(h,'jab');b.long=chance(...SWING.jab.long)} // a one-two mostly starts with a jab
 if(offScreen(h))b.long+=.22 // out of sight they give a little more time
 lastSwing=clock}
// Straight back after a block, a slip or some punches in a row. A punch doesn't stop this one: dodge it, catch it or kick. heavy: no quick jab
function answer(h,heavy,as){
 if(!h.crew&&swinging()>=together()||!walk||out||Math.abs(hero.y-(h.up??ground(h.x,h.z)))>1.1)return false
 if(h.knife||h.can)as=null // both hands would be needed for a push
 attack(h,as||pick(h,heavy&&Math.random()<.8?['cross','hook','upper']:['jab','cross','hook','upper']));let b=h.brawl;b.feint=false;b.sure=true;if(!quick(b))b.long=chance(.4,.52);front.add(h);return true}
// After a push or a step back: in again at once, from further off, with a blow that can be countered
function comeBack(h){let b=h.brawl;b.act='square';if(!answer(h,true))return false;if(!quick(b)&&!h.baton&&!h.can)b.swing={...b.swing,lunge:6.4,reach:Math.max(1.8,b.swing.reach||0)};return true}
const MISSED=.75 // how long somebody is open whose blow hit nothing: no covering up, and punches count for half a hit more, as after a counter
let lastSwing=-9,lastKind='',gap=0,nextCharge=0
const swinging=()=>{let n=0;for(let h of brawlers)if(!h.rag&&(h.brawl.act==='wind'||h.brawl.act==='strike'||h.brawl.act==='fake'))n++;return n}
function offScreen(h){let dx=h.x-person.x,dz=h.z-person.z,d=hypot(dx,dz)||1;return(-sin(yaw)*dx-cos(yaw)*dz)/d<.62}

// h goes into somebody, who stumbles the same way. Says whether anybody was there.
function shove(h,u,w,met,near=.62){
 for(let o of people)if(o!==h&&!o.rag&&!o.tossed&&!o.rest&&!o.tough&&!met.has(o)&&hypot(o.x-h.x,o.z-h.z)<near&&(o.x-h.x)*u+(o.z-h.z)*w>.45*hypot(u,w)*hypot(o.x-h.x,o.z-h.z)&&Math.abs((o.up||0)-(h.up||0))<1){
  met.add(o);let e=involve(o,willFight(o));if(e.out||e.rise||e.lay||e.act==='still')continue
  let v=hypot(u,w)||1;e.reel={T:.6,x:u/v,z:w/v,deep:.55,met:new Set([h,...met])};e.wait=0;e.act='stun';e.t=0;e.arm=0;e.push=[u*.75,w*.75];impactSound('punch',5,o);return true}
 return false}

// ---------------------------------------------------------------- stones
// Someone who can't get at the player, up a wall or on a roof, picks up a stone, or now and then
// a brick. A hit hurts, and may cost them their grip. At most three are at it together: GAP is the least time between two throws,
// PAUSE how long somebody waits before the next one of their own, BRICKS how often it is a brick.
// speed: how fast it is thrown, so also how much it drops. far: from how far off. hurt: the health it costs, of 1. grip: the
// chance to lose hold, at first and when hit again soon. knock: how hard it pushes
const STONES=10,GAP=.45,PAUSE=[.3,1.3],BRICKS=.25
// SEEK: how often there is none at their feet, so that they look round and fetch one from so many metres away
const SEEK=.55,REACH=[1,5]
const THROWN={stone:{speed:13,far:17,hurt:[.08,.13],grip:[.3,.65],knock:1.3},brick:{speed:10,far:11,hurt:[.13,.19],grip:[.45,.8],knock:2.2}}
const holdsOn=()=>hero.mode==='climb'||hero.mode==='hang'||hero.mode==='perch'
const rocks=Array.from({length:8},(_,i)=>({o:null,by:null,for:null,v:V3(),t:0,fly:false,lie:0,turn:i,kind:'stone'})),rockAt=V3(),rockV=V3()
let lastStone=-9,stoned=-9
const hands=()=>rocks.filter(o=>o.by).length // how many have something in the hand
const above=h=>hero.y-(h.up??ground(h.x,h.z))
// the legs hang within reach from below
const legsAt=h=>holdsOn()&&above(h)>=1.1&&above(h)<2.2
const outOfReach=h=>walk&&!out&&!CITY.glide?.flying&&above(h)>=1.1&&above(h)<15&&(holdsOn()||hero.mode==='foot'&&hero.grounded)
// one in ten is left-handed. As in brawl.hand, 0 is joints 9 to 11, which is the person's own right arm, and 1 is 12 to 14
const throwsWith=h=>h.knife||((h.step0||0)*7.3)%1>.9?1:0
// h.climbs: on the way up to the player, so not to be stopped for a stone
const throwsStones=h=>!h.baton&&!h.climbs&&(h.brawl.stones??=STONES)>0
function flight(h,wild,speed=THROWN.stone.speed,from,lead=.6){ // from the hand to the player's chest, in an arc. lead: how well they reckon with the way the player runs, 1 is exactly
 let up=h.up??ground(h.x,h.z),s=sin(h.yaw??h.r),c=cos(h.yaw??h.r),side=throwsWith(h)?.22:-.22;if(from)rockAt.copy(from);else rockAt.set(h.x+s*.5+c*side,up+1.8*(h.scale||1),h.z+c*.5-s*side)
 let T_=clamp(hypot(person.x-rockAt.x,hero.y+1-rockAt.y,person.z-rockAt.z)/speed,.3,1.4),off=()=>(Math.random()-.5)*wild*T_
 rockV.set((person.x+vx*T_*lead+off()-rockAt.x)/T_,(hero.y+1+off()-rockAt.y)/T_+4.9*T_,(person.z+vz*T_*lead+off()-rockAt.z)/T_);return T_}
function inSight(h,speed){
 let T_=flight(h,0,speed),n=Math.ceil(T_*13/.6);for(let i=1;i<n;i++){let t=T_*i/n,x=rockAt.x+rockV.x*t,z=rockAt.z+rockV.z*t;if(hypot(x-person.x,z-person.z)<.6)break;if(onfoot.solidAt(x,z,rockAt.y+rockV.y*t-4.9*t*t))return false}
 return true}
// Starts a throw if this is the moment for one.
function stone(h){
 if(insideNow)return false // no stones or bricks lie about inside a mall
 let b=h.brawl;if(!b)return false;if(b.act==='stone')return true
 let d=hypot(h.x-person.x,h.z-person.z)
 if(!outOfReach(h)||!throwsStones(h)||clock<(b.stoneAt||0)||clock-lastStone<GAP||d>THROWN.stone.far||d<1.6||legsAt(h)&&d<2.5||hands()>=3)return false
 let rock=rocks.find(o=>!o.by&&!o.for&&!o.fly&&!(o.lie>0));if(!rock)return false
 let spot=Math.random()<SEEK&&somewhereNear(h),far=spot?spot.far:hypot(d,above(h))
 let brick=Math.random()<BRICKS&&far<THROWN.brick.far&&inSight(spot||h,THROWN.brick.speed)
 if(!spot&&!brick&&!inSight(h)){b.stoneAt=clock+chance(.4,.9);if(b.slot)b.slot.at+=b.side*chance(.4,.9);return false} // from somewhere else, then
 rock.kind=brick?'brick':'stone';b.act='stone';b.t=0;b.arm=0;b.hand=throwsWith(h);b.thrown=b.pelts=false;b.find=null
 if(spot){rock.for=h;rock.lie=99;rock.at=spot;b.find={rock,t:0,r:h.r,from:h.r,look:chance(.5,.9),side:Math.random()<.5?-1:1}}
 else{rock.by=h;rock.at=null;lastStone=clock}
 return true}
// The same at a player on foot who stands or runs on the level: one stone from their feet, for city/response.js, which says
// when. A baton hangs at the belt meanwhile. Not with a wall or somebody else in the way.
const inTheWay=(h,wide)=>{let dx=person.x-h.x,dz=person.z-h.z,d=hypot(dx,dz)||1;return people.some(o=>{let x=o.x-h.x,z=o.z-h.z,on=(x*dx+z*dz)/d;return o!==h&&!o.rag&&on>0&&on<d&&Math.abs(x*dz-z*dx)/d<wide})}
const PELT=5 // metres: any nearer and they use their hands
function pelt(h){
 let b=h.brawl;if(insideNow||!walk||out||CITY.glide?.flying||b?.act!=='square'||clock-lastStone<GAP||hands()>=3)return false
 let dx=person.x-h.x,dz=person.z-h.z,d=hypot(dx,dz);if(d<PELT||d>THROWN.stone.far||Math.abs(above(h))>3||!inSight(h))return false
 if(inTheWay(h,.6))return false
 let rock=rocks.find(o=>!o.by&&!o.for&&!o.fly&&!(o.lie>0));if(!rock)return false
 Object.assign(rock,{kind:'stone',by:h,at:null});lastStone=clock;b.stones??=STONES
 Object.assign(b,{act:'stone',t:0,arm:0,hand:throwsWith(h),thrown:false,find:null,pelts:true});return true}
// A place within REACH where a stone or a brick may lie: off the road, best of all at the foot of a wall. They can walk
// straight to it and hit the player from there.
function somewhereNear(h){
 let best=null,most=-1,up=h.up??ground(h.x,h.z)
 for(let n=0;n<14;n++){
  let r=Math.random()*2*PI,l=chance(...REACH),u=sin(r),w=cos(r),x=h.x+u*l,z=h.z+w*l,y=h.up===undefined?gnd(x,z):onfoot.solids.floor(x,z,h.up+.5),d=hypot(x-person.x,z-person.z)
  if(Math.abs(y-up)>(h.up===undefined?.12*l+.1:.1)||d<2.7||d>THROWN.stone.far-1||h.up===undefined&&(roadAt(x,z)[0]<.3||deckAt(x,z,1e9)))continue
  let score=Math.random()+([0,1,2,3].some(i=>blocked(x+.75*sin(i*PI/2),z+.75*cos(i*PI/2)))?1:0);if(score<=most)continue
  let clear=true;for(let e=.3;e<=l+.1&&clear;e+=.3)clear=!blocked(h.x+u*e,h.z+w*e)
  let o={x,z,y,up:h.up,r:Math.atan2(person.x-x,person.z-z),scale:h.scale,step0:h.step0,far:hypot(d,hero.y-y)}
  if(clear&&inSight(o)){best=o;most=score}}
 return best}
// Looks to both sides, goes there and stops with the thing in front of the feet. True while that lasts.
function fetching(h,dt){
 let b=h.brawl,f=b.find;if(!f)return false
 f.t+=dt;b.t=-1;b.arm=0;h.speed=1
 if(!outOfReach(h)||f.t>6||f.rock.for!==h){b.find=null;b.act='square';b.t=0;b.stoneAt=clock+chance(.5,1.2);return true} // the player is down again
 let dx=f.rock.at.x-h.x,dz=f.rock.at.z-h.z,d=hypot(dx,dz),to=Math.atan2(dx,dz)
 if(f.t<f.look)f.r+=Math.atan2(sin(f.from+f.side*.9*sin(f.t/f.look*2*PI)-f.r),cos(f.from+f.side*.9*sin(f.t/f.look*2*PI)-f.r))*(1-Math.exp(-dt*9))
 else{
  if(d>.5){let r=go(h,dx,dz,Math.min(3.1,.9+2.2*d),dt);if(r!==false)to=r}
  f.r+=Math.atan2(sin(to-f.r),cos(to-f.r))*(1-Math.exp(-dt*11))
  if(d<=.5&&Math.abs(Math.atan2(sin(to-f.r),cos(to-f.r)))<.25&&clock-lastStone>=GAP&&hands()<3){ // down for it, unless three others are throwing
   let k=f.rock;k.for=null;k.by=h;k.lie=0;lastStone=clock;b.find=null;b.t=0;b.bent=f.r}}
 h.r=f.r;return true}
function throwing(h,dt){
 if(fetching(h,dt))return
 let b=h.brawl,held=rocks.find(o=>o.by===h);h.speed=1;if(held?.kind==='brick')b.t-=dt*.2 // it is heavy
 if(held?.at&&b.t<.45)h.r=b.bent??=h.r;else b.bent=undefined
 b.arm=0 // overarm() moves them
 if(b.t>THROW.out&&!b.thrown){b.thrown=true;b.stones--;let k=held;if(k){k.by=k.at=null;if(b.pelts&&inTheWay(h,.35)){k.fly=true;k.t=0;k.v.set(0,0,0)}else if(outOfReach(h)||above(h)>.5||b.pelts&&walk&&!out){flight(h,1+Math.random(),THROWN[k.kind].speed,k.o.position,b.pelts?chance(.6,1):.6);k.fly=true;k.t=0;k.v.copy(rockV);impactSound('jump',2,h)}}}
 if(b.t>THROW.end){b.act='square';b.t=0;b.stoneAt=clock+chance(...PAUSE)}}
// A clay brick with some old mortar on it, 222 by 106 by 73 mm, its corners knocked off
const brickLook=()=>{
 let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d');g.fillStyle='#a4523a';g.fillRect(0,0,64,64)
 for(let i=0;i<420;i++){g.fillStyle=['#8a4030','#b9654a','#7a382b','#c07a5c'][i%4];g.globalAlpha=.5;g.fillRect(Math.random()*64,Math.random()*64,1+Math.random()*3,1+Math.random()*2)}
 g.fillStyle='#b9b2a4';g.globalAlpha=.8;for(let i=0;i<26;i++)g.fillRect(Math.random()*22,Math.random()*64,2+Math.random()*7,1+Math.random()*4)
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 let o=new T.BoxGeometry(.222,.073,.106,6,2,3),p=o.attributes.position
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=(Math.abs(x)>.11)+(Math.abs(y)>.036)+(Math.abs(z)>.052),m=n>1?1-.035*(n-1)*(1+sin(x*91+y*57+z*73)):1;p.setXYZ(i,x*m,y*m,z*m)}
 o.computeVertexNormals();return [o,new T.MeshLambertMaterial({map})]}
let brickMade=null
// Its sound, made here: a dull clack with the short ring of fired clay, then a second, smaller knock. Three of them, to vary.
takes.brick=[0,1,2].map(n=>{
 let rate=48000,N=Math.floor(rate*.32),view=new DataView(new ArrayBuffer(44+N*2)),low=0
 let word=(at,w)=>[...w].forEach((c,i)=>view.setUint8(at+i,c.charCodeAt(0)))
 word(0,'RIFF');view.setUint32(4,36+N*2,true);word(8,'WAVEfmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);word(36,'data');view.setUint32(40,N*2,true)
 let tones=[[165,.5,38],[610,.34,70],[1130,.3,95],[1870,.2,130],[2740,.1,190]].map(([f,l,d])=>[f*(1+.07*(n-1)),l,d]),second=.075+.022*n
 for(let i=0;i<N;i++){let t=i/rate,v=0
  for(let [from,loud] of [[0,1],[second,.38]]){let u=t-from;if(u<0)continue;low+=((Math.random()*2-1)-low)*.45;v+=loud*Math.min(1,u*2500)*(low*.9*Math.exp(-u*85)+tones.reduce((a,[f,l,d])=>a+l*Math.exp(-u*d)*sin(2*PI*f*u),0))}
  view.setInt16(44+i*2,clamp(v*.62*Math.min(1,(N-i)/600),-1,1)*32000,true)}
 return new Audio(URL.createObjectURL(new Blob([view],{type:'audio/wav'})))})
impactSounds.push(takes.brick)
function stones(dt){
 for(let k of rocks){
  if(k.by&&(k.by.brawl?.act!=='stone'||k.by.rag))k.by=null
  if(k.for&&(k.for.brawl?.find?.rock!==k||k.for.brawl.act!=='stone'||k.for.rag)){k.for=null;k.lie=3} // left lying
  let who=k.by||k.for
  if(!k.o){if(!who)continue;let g=new T.IcosahedronGeometry(.055,1),p=g.attributes.position;for(let i=0;i<p.count;i++){let m=.8+.35*Math.abs(sin(p.getX(i)*90+p.getY(i)*70+k.turn));p.setXYZ(i,p.getX(i)*m*1.2,p.getY(i)*m*.8,p.getZ(i)*m)}g.computeVertexNormals();k.o=new T.Mesh(g,new T.MeshLambertMaterial({color:0x8b8378}));k.look={stone:[g,k.o.material]};k.o.castShadow=true;k.o.frustumCulled=false}
  if(who){let look=k.look[k.kind]??=brickMade??=brickLook();[k.o.geometry,k.o.material]=look}
  let brick=k.kind==='brick',home=who?.body?.lods[0].parent;if(home&&k.o.parent!==home)home.add(k.o) // the scene that the people are in
  k.o.visible=!!(k.fly||k.lie>0||k.by&&(k.at||k.by.brawl.t>THROW.grab))
  let p=k.o.position
  if(k.at&&(k.for||k.by?.brawl.t<THROW.grab)){p.set(k.at.x,k.at.y+(brick?.037:.04),k.at.z);k.o.rotation.set(0,k.turn*1.3+k.at.x,0);continue}
  if(k.by){let n=k.by.brawl.hand?14:11,q=k.by.q[n],f=k.by.q[n-1];p.copy(q).addScaledVector(m1.subVectors(q,f).normalize(),brick?.12:.09);if(brick)k.o.quaternion.setFromUnitVectors(zAxis,m1);p.y+=k.by.up??ground(k.by.x,k.by.z);continue}
  if(k.lie>0){k.lie-=dt;continue}
  if(!k.fly)continue
  k.t+=dt;let n=Math.max(1,Math.ceil(k.v.length()*dt/.15)),e=dt/n
  for(let i=0;i<n&&k.fly;i++){
   k.v.y-=9.81*e;p.addScaledVector(k.v,e)
   if(k.v.lengthSq()>16&&walk&&!out&&hypot(p.x-person.x,p.z-person.z)<.32&&p.y>hero.y+.1&&p.y<hero.y+1.75&&clock>safeUntil){hitByStone(k);break}
   let low=gnd(p.x,p.z);if(k.t>4||p.y<low+.04||onfoot.solidAt(p.x,p.z,p.y)){
    if(k.v.lengthSq()>(brick?2:9))brick?impactSound('brick',Math.min(14,1.4*k.v.length()),p):impactSound('land',2,p)
    p.addScaledVector(k.v,-e);if(k.t<4&&k.v.lengthSq()>3){let floor=p.y<low+.12,up=brick?.18:.3;if(floor)k.v.set(k.v.x*.4,-k.v.y*up,k.v.z*.4);else k.v.set(-k.v.x*.2,k.v.y*.3,-k.v.z*.2)}else{k.fly=false;k.lie=brick?5:2.5;if(brick){k.o.rotation.set(0,k.o.rotation.y,0);if(p.y<low+.25)p.y=low+.037}}}}
  if(k.fly){k.o.rotation.x+=dt*(brick?4:9);k.o.rotation.z+=dt*(brick?5.5:7)}}}
const zAxis=V3(0,0,1)
function hitByStone(k){
 let {x,z}=k.v,l=hypot(x,z)||1,again=clock-stoned<5,{hurt:much,grip,knock}=THROWN[k.kind];stoned=clock
 bruise(chance(...much));if(k.kind==='brick'){hero.jolt=-5;impactSound('brick',9,person)}hero.roll+=(Math.random()-.5)*.16;if(!onfoot.knocked(x,z,k.kind==='brick'||!!out)&&hero.mode==='foot'){vx+=x/l*knock;vz+=z/l*knock}
 k.v.multiplyScalar(-.15);k.v.y=1
 if(!out&&Math.random()<grip[again?1:0])knockOff()}
// The grip goes, and the player drops
function knockOff(){
 if(!holdsOn())return
 let w=hero.wall||hero.grip||hero.pipe;Object.assign(hero,{mode:'foot',pipe:null,wall:null,grip:null,grounded:false,air:.1,top:hero.y,took:hero.y,cool:1,leap:false})
 vx=(w?.nx||0)*1.6;vz=(w?.nz||0)*1.6;vy=0;for(let o of arms)o.pin=null}

// ---------------------------------------------------------------- people: one step
function live(h,dt){
 if(h.brawl.flung?.moving===false)return plunge(h,dt) // also where nobody asks h.move, as in city/mall.js
 let b=h.brawl,p=b.about||(walk?person:pos),dx=p.x-h.x,dz=p.z-h.z,d=hypot(dx,dz)||1e-3 // about: what they face or run from, if that is not the player, such as a baboon
 if(b.still>0){b.still-=dt;return} // see weight()
 if(walk&&b.ran){b.ran=null;if(!b.fights&&b.act==='square'){b.act='flee';b.t=0}} // out of the car again
 b.t+=dt;if(b.blind>0)b.blind-=dt;else if(h.spare||b.draw)drawSpare(h)
 if(h.rag){
  b.lay=null;h.tossed=false
  if(h.rag!==b.rag){b.rag=h.rag;b.out=true;b.hp=0;b.t=0;b.wait=chance(14,22);b.act='down';front.delete(h);if(h.tough){b.out=false;b.hp=gritOf(h);b.wait=1.2}else letsGo(h,h.x-p.x,h.z-p.z)} // the car
  if(!b.out)CITY.ragdoll.wake(h);integrateRag(h,dt)
  h.fists=Math.max(0,(h.fists||0)-dt*6)
  if(b.t>b.wait&&(!b.out||d>3))standUp(h)
  return}
 if(b.rise){getUp(h,dt);return}
 if(b.act==='watch'){CITY.bystanders.watch(h,dt);return}
 if(b.act==='duck'){CITY.bystanders.duck(h,dt);return}
 if(b.act==='jack'){CITY.carjack.carry(h,dt);return}
 if(b.act==='hauled'){CITY.riders.carry(h,dt);return}
 if(b.act==='drag'){b.belt=!!tool(h);CITY.breakin.carry(h,dt);return}
 if(b.act==='stone'&&h.baton)b.belt=true;else if(b.belt){b.belt=false;b.draw=clock}
 if(b.lay){lie(h,dt);return}
 if(b.act==='tossed'){let k=holds(h);if(k){if(k.back&&k.gone){if(!k.drops)drops(h,k);integrateRag(h,dt)}else{carry(h,dt,k);armsOut(h);noWhip(h,dt,k)}return}b.act='square';h.tossed=false}
 let away=Math.abs(hero.y-(h.up??ground(h.x,h.z))),legs=legsAt(h),level=walk&&away<1.1||legs,high=outOfReach(h)&&!legs
 if(b.wide&&!b.wide.off&&b.act==='stun'&&d>WIDE.near){ // the step they were taking with the blow
  let left=b.wide.at+b.wide.meet-clock,step=Math.min(d-WIDE.near,left>0?(d-WIDE.near)*dt/Math.max(dt,left):0,5*dt),X=h.x+dx/d*step,Z=h.z+dz/d*step;if(step>0&&!blocked(X,Z)){h.x=X;h.z=Z}}
 if(b.push){let k=Math.exp(-dt*(b.reel?.hard?4:7)),[u,w]=b.push,X=h.x+u*dt,Z=h.z+w*dt;let hits=blocked(X,Z);if(!hits){h.x=X;h.z=Z}b.push=hypot(u,w)<.2?null:[u*k,w*k]
  if(b.reel?.hard)face(h,Math.atan2(u,w),dt,13) // pulled along by the arm
  if(b.reel&&hypot(u,w)>2){
   if(hits&&!blocked(h.x,h.z)){let was_=b.reel;b.reel=null;b.push=null;let {hard,car}=was_;land(h,-u,-w,hard?'smash':'slam');if(hard){if(b.reel)Object.assign(b.reel,{x:u/hypot(u,w),z:w/hypot(u,w),deep:.35});impactSound('land',11,h);if(car)impactSound('car',8,h)}if(h.rag)return} // into a wall
   else if(shove(h,u,w,b.reel.met))b.push=[u*.4,w*.4]}} // into somebody else, who stumbles too
 if(b.act==='stun'){if(b.enough&&clock>b.enough&&level&&d<2.6&&!(clock<b.open)&&!(b.blind>0))fedUp(h);else if(b.t>(b.wide&&!b.wide.off?WIDE.T:b.reel?.T||.46)){b.enough=0;b.reel=null;b.act=b.fights?'square':'flee';b.t=0;b.cool=Math.max(b.cool,chance(.15,.7))
  if(b.fights&&!b.spent&&!h.tough&&b.hp<=Math.max(1,b.hp0*.34)&&!h.crew){b.spent=true;if(Math.random()<styleOf(h).nerve){b.act='back';b.hold=chance(1.4,2.8);front.delete(h)}}}}
 else if(b.blind>0&&b.act!=='still')CITY.spray.stumble(h,dt)
 else if(b.act==='flee'&&walk&&level&&d<3&&b.t>.9&&CITY.spray?.turns(h,dt)){Object.assign(b,{fights:true,act:'square',t:0,wait:0,cool:0});h.spare=clock;front.add(h)} // chased for long enough
 else if(b.act==='flee'){
  if(!walk&&owner(h)&&!b.ran&&!(b.wait>0)&&d<40){b.act='square';b.t=0;b.away=0} // that is their car
  if(b.wait>0){b.wait-=dt;h.speed=1}
  else{let r=b.panic>clock?go(h,...CITY.bystanders.apart(h,dx,dz,d),b.pace,dt):go(h,-dx+b.side*d*.25,-dz,b.pace,dt);if(r!==false)face(h,r,dt)
   else face(h,Math.atan2(dx,dz),dt)
   if((d>42||b.t>16&&d>14)&&!(b.panic>clock)){b.act='leave';b.t=0}}}
 else if(b.act==='leave'){
  if(b.fights&&walk&&d<6&&b.t>2&&flash>.2){b.act='square'}
  let hx=h.homeX-h.x,hz=h.homeZ-h.z;if(h.tough&&hypot(hx,hz)<.35){b.back=true;release(h);return}
  let r=h.tough?go(h,hx,hz,1.4,dt):go(h,-dx,-dz,1.4,dt);if(r!==false)face(h,r,dt,6)
  b.look3=(b.look3||0)-dt
  if(b.look3<0){b.look3=1;if(unseen(h.x,h.z)&&unseen(h.homeX,h.homeZ)){release(h);return}}}
 else if(b.act==='puff'){ // bent over, to get their breath back. Whoever comes near them now has them on their feet again
  h.speed=1;face(h,Math.atan2(dx,dz),dt,4);if(walk&&b.fights&&b.t>.6&&d<9&&away<1.5){b.act='square';b.t=0;b.away=0}else if(b.t>PUFF){b.act='leave';b.t=0}}
 else if(b.act==='still')h.speed=1.2 // city/response.js moves them: in and out of the bakkie
 else if(b.act==='go'){let u=b.goal[0]-h.x,w=b.goal[1]-h.z,r=go(h,u,w,b.pace,dt);face(h,b.eyes?Math.atan2(dx,dz):r===false?Math.atan2(u,w):r,dt)} // eyes: keeps looking at the player
 else if(b.wait>0){b.wait-=dt;h.speed=1;face(h,Math.atan2(dx,dz),dt)}
 else{ // squaring up
  let to=Math.atan2(dx,dz);if(b.act!=='strike'||b.kind!=='spray')face(h,to,dt,12);b.cool-=dt
  // give up on someone who has climbed out of reach or outrun them, after b.keen seconds
  let driving=!walk&&!h.tough&&!h.crew // then afterCar() decides
  b.away=!driving&&(h.tough?d>FAR:!walk||away>2&&!(high&&d<20&&throwsStones(h))||d>(h.crew?45:22)||b.mark&&clock-b.saw>4)?b.away+dt:Math.max(0,b.away-dt*2);if(b.away>(h.tough?1.5:!walk?1:keen(h)))spent(h,d>6&&!high&&!h.tough&&!h.crew)
  if(b.ran&&b.act!=='square')alongside(h,dt) // while they bang on it
  if(driving&&b.act==='square')afterCar(h,d,dt)
  else if(b.act==='square'){
   let style=styleOf(h),mine=front.has(h)||h.crew,ring=high?4.5+3*((h.step0||0)%1):mine?b.cool<.4?h.can?2.3:1.18:style.ring+(b.cool>.8?.25:0):2.35+.5*((h.step0||0)%1)
   if(high&&stone(h))return throwing(h,dt),pose(h)
   let behind=!high&&away<1.1&&d>1.2&&d<12&&shut(h,dx,dz,d),busy=mine&&!high&&!behind&&d<5.5&&away<.5&&!out&&walk&&closing(h,dx,dz,d,dt)
   let lost=!high&&d>2.4&&(d>7||behind)&&trailTo(h,dx,dz,d);if(!lost)b.mark=0
   if(busy);else if(lost&&b.mark){let r=go(h,...lost,catchUp(h,Math.max(d,8),dt),dt);if(r!==false)face(h,r,dt)}
   else if(behind)round_(h,dx,dz,Math.min(b.pace,3.4),dt)
   else if(d>(high?9:4.5)){ // not all along the same line: each comes round by an arc of their own
    b.bend??=b.side*chance(.1,.45+.55*style.flank);let k=b.bend*clamp((d-4)/7,0,1),u=dx*cos(k)+dz*sin(k),w=dz*cos(k)-dx*sin(k);if(go(h,u,w,high?b.pace:catchUp(h,d,dt),dt)===false)b.bend*=-.6}
   else{ // towards their own place: in or out, and round the player at the same time
    let at=Math.atan2(-dx,-dz),off=b.slot?Math.atan2(sin(b.slot.at-at),cos(b.slot.at-at)):0,out_=ring-d,round=Math.abs(off)<.12?0:clamp(off*2,-1,1)*(.75+.75*style.lively)*(mine&&b.cool<.4?.35:1)
    out_=Math.abs(out_)<.1?0:clamp(out_*2.4,-2.6,1.7)
    if(out_||round)go(h,(-dx*out_-dz*round)/d,(-dz*out_+dx*round)/d,Math.min(2.6,hypot(out_,round)),dt);else h.speed=1}
   let free_=clock-lastSwing>(h.crew?.12:gap)&&(h.crew||swinging()<together())
   // out of turn too, when the player is looking elsewhere
   if(!mine&&b.cool<=0&&free_&&d<3.2&&level&&!out&&offScreen(h)&&Math.random()<dt*(.35+style.flank))front.add(h)
   if(b.act==='square'&&mine&&free_&&!behind&&d<(h.baton?1.85:h.knife?1.75:h.can?2.75:1.6)&&level&&b.cool<=0&&!out)attack(h)}
  else if(b.act==='stone')throwing(h,dt)
  else if(b.act==='block'){h.speed=1;if(d<1.05)go(h,-dx,-dz,.8,dt);if(b.t>b.hold&&!b.foil){b.act='square';b.t=0;b.turns=false;if(!b.held||d>1.9||!answer(h,true,Math.random()<.35&&'shove'))b.cool=Math.max(b.cool,.3)}}
  else if(b.act==='slip'){let k=1-b.t/.42;if(k>0)go(h,...b.dash,2.9*k+.3,dt);else{b.act='square';b.t=0;if(d<1.9&&Math.random()<.75)answer(h,true)}}
  else if(b.act==='back'){b.guard=1;if(d<5)go(h,-dx+dz*b.side*.4,-dz-dx*b.side*.4,2.3,dt);else h.speed=1;if(b.t>b.hold){let soon=b.soon&&d<3;b.soon=false;b.act='square';b.t=0;b.cool=chance(.2,.9);if(soon)comeBack(h)}}
  else if(b.act==='fake'){b.arm=-1+smooth(b.t/.13);h.speed=1;if(b.t>.17){b.act='wind';b.t=0;b.arm=0;b.hand=1-b.hand;b.kind=pick(h,from(h,b.hand).filter(k=>k!=='jab'));b.swing=SWING[b.kind];b.long=chance(.36,.5)}}
  else if(b.kind==='charge'&&(b.act==='wind'||b.act==='strike')){ // head down, then straight on, wherever the player has gone by then
   if(b.act==='wind'){h.speed=1;b.arm=-smooth(b.t/.3);if(b.bluff&&b.t>.3){b.bluff=false;b.act='square';b.t=0;b.arm=0;b.cool=chance(.1,.7)}else if(b.t>b.long){b.act='strike';b.t=0;b.run=[dx/d,dz/d];impactSound('run',5,h)}}
   else{b.arm=1;let moved=go(h,...b.run,6.4,dt);h.r=Math.atan2(...b.run)
    if(!b.done&&d<.85&&level){b.done=true;if(clock>safeUntil&&!hero.slide&&!hero.tuck&&!between(h,[1.2]))hurt(h);b.t=Math.max(b.t,.45)}
    if(b.t>.62||moved===false||b.way){b.act='recover';b.t=0}}}
  else if(b.act==='wind'){b.arm=-smooth(b.t/(b.kind==='heavy'?.34:.2))*(b.kind==='heavy'?1.3:1);if(!b.ran){h.speed=1;if(h.can){if(d<1.9)go(h,-dx,-dz,1.3,dt)}else if(d>1.3)go(h,dx,dz,b.swing===SWING.step?3.4:1.4,dt)}if(b.feint&&b.t>.27){b.feint=false;b.act='fake';b.t=0}else if(b.t>b.long){b.act='strike';b.t=0}}
  else if(b.act==='strike'&&b.kind==='spray'){b.arm=1;h.speed=1;if(h.can&&level&&walk)CITY.spray.squirt(h,d,!b.done&&clock>safeUntil&&!hero.slide&&!between(h,[1.3]));if(b.t>SQUIRT){b.act=b.fights?'recover':'flee';b.t=b.arm=0;front.delete(h)}}
  else if(b.act==='strike'){
   b.arm=-1+2*smooth(b.t/.11);if(d>1.05&&b.t<.12&&!b.ran)go(h,dx,dz,b.swing?.lunge??3,dt)
   if(!b.done&&b.t>.08){b.done=true;if(b.ran)impactSound('car',5,h);else if(d<(h.baton?2:b.swing?.reach??1.7)&&level&&clock>safeUntil&&!hero.slide&&!hero.tuck&&(legs||!between(h,[b.kind==='kick'?.9:1.3])))hurt(h);else if(!quick(b)&&!b.more&&level)b.open=clock+MISSED}
   if(b.t>(b.more?.15:.2)){if(b.kind==='shove'&&Math.random()<.75&&comeBack(h));else if(b.more&&d<2){b.last={n:b.hand,kind:b.kind,at:clock};b.more--;if(!h.knife)b.hand=1-b.hand;b.kind=pick(h,from(h,b.hand));b.swing=SWING[b.kind];b.act='wind';b.t=0;b.arm=0;b.done=false;b.long=quick(b)?chance(.2,.28):chance(.34,.46);lastSwing=clock}else{b.act='recover';b.t=0}}}
  else if(b.act==='recover'){b.arm=1-smooth(b.t/.3);if(!b.ran)h.speed=1;if(b.t>.45+(b.swing?.after||0)){b.act='square';b.cool=(Math.random()<.22?chance(.1,.35):chance(...styleOf(h).rest))*(h.pause??1);b.t=0;b.arm=0;if(Math.random()<.6)front.delete(h)}}}
 if(d<.62&&hero.y-(h.up??ground(h.x,h.z))<1.6&&walk){let k=(.62-d)*Math.min(1,dt*12)/d,X=h.x-dx*k,Z=h.z-dz*k;if(!blocked(X,Z)){h.x=X;h.z=Z}}
 let blind=b.blind>0?smooth(b.blind/.6):0,bent=b.act==='puff'?smooth(b.t/.5)*(1-smooth((b.t-PUFF+.6)/.6)):0,stoop=h.stoop||0;h.stoop=stoop+bent*(.62+.04*sin(b.t*8))+blind*(.3+.05*sin(clock*9))
 if((b.reel||b.act==='stun'&&b.push&&b.push[0]*sin(h.r)+b.push[1]*cos(h.r)<0)&&h.beat!==undefined){let was=h.beat;pose(h);h.beat=2*was-h.beat}else pose(h) // the feet step backwards
 h.stoop=stoop
 if(b.foil)foiling(h)
 stance(h,dt);if(bent)handsOnKnees(h,bent);if(b.foil)foilArm(h);if(b.wide)turnedAside(h);if(b.reel)reel(h);if(b.rock)rocking(h,dt)
 if(parry?.back==='disarm'&&parry.h===h&&parry.t<.2){let B=h.body,k=h.scale;s3.set(-.12,-.16,-.6).applyQuaternion(cam.quaternion).add(cam.position);s3.y-=h.up??ground(h.x,h.z);reach(h.q,9,s3.clone(),V3(0,-1,0),B?B.upper*k:.28*k,B?B.fore*k:.25*k)} // by the wrist
 armsOut(h);trail(h,dt)}
// How a blow goes through somebody. Head, chest and hips are three springs in a row: the part that is hit goes first and
// pulls the next one along, the arms trail behind, and all of it comes to rest by itself. A second blow adds to the
// first. Each is a rotation in the world, as an axis times an angle.
// back: how fast the head tips the way of the blow. turn: how fast it turns to the side. chest: the same for the chest. up: the chin and heels lift.
// twist: how fast the chest turns with the head. In Mirror's Edge a hook turns head and trunk by 60 to 90°, and they face the player again after .4 s.
const ROCK={jab:{back:9,turn:7,chest:.8,twist:3},cross:{back:12,turn:17,chest:2.4,twist:11},left:{back:6,turn:30,chest:1.5,twist:18,roll:5},right:{back:6,turn:30,chest:1.5,twist:18,roll:5},upper:{back:19,turn:4,chest:3,twist:4,up:1},
 body:{back:-5,turn:1,chest:-9,sink:1},kick:{back:-7,turn:1,chest:-3},stamp:{back:14,turn:5,chest:4,sink:1},shove:{back:5,turn:4,chest:3,twist:3}}
function rock(h,x,z,kind,much=1){
 let r=ROCK[kind]||ROCK.jab,b=h.brawl,k=much*chance(.8,1.2),lean=chance(-.25,.25),l=hypot(x,z)||1,u=(x-z*lean)/l,w=(z+x*lean)/l
 let way=kind==='left'?-1:kind==='right'?1:kind==='cross'?1:Math.random()<.5?-1:1 // which way the face is turned
 let o=b.rock||=Object.assign({up:0,uv:0,sink:0,sv:0},Object.fromEntries(['head','chest','hips'].map(n=>[n,{a:V3(),v:V3()}])))
 o.head.v.add(V3(w*r.back*k,-way*r.turn*k*chance(.8,1.2),-u*r.back*k));if(r.roll)o.head.v.add(V3(-u*r.roll*k*way*.4,0,-w*r.roll*k*way*.4))
 o.chest.v.add(V3(w*r.chest*k,-way*(r.twist||0)*k,-u*r.chest*k));o.uv+=(r.up||0)*1.5*k;o.sv+=(r.sink||0)*1.6*k}
const kA=V3(),kB=V3(),kQ=new T.Quaternion()
const turned_=a=>{let l=a.length();return kQ.setFromAxisAngle(l>1e-5?kB.copy(a).multiplyScalar(1/l):upVector,l)}
function rocking(h,dt){
 let b=h.brawl,o=b.rock,{q}=h,B=h.body,s=h.scale||1,n=Math.ceil(dt*120)||1,e=dt/n
 let swing=(p,to,K,D)=>{kA.copy(to).sub(p.a).multiplyScalar(K).addScaledVector(p.v,-D);p.v.addScaledVector(kA,e);p.a.addScaledVector(p.v,e)}
 for(let i=0;i<n;i++){
  let H=s1.copy(o.head.a),C=s2.copy(o.chest.a)
  swing(o.head,s3.copy(C).multiplyScalar(.6),250,17);swing(o.chest,s3.copy(H).multiplyScalar(.3),120,14);swing(o.hips,s3.copy(C).multiplyScalar(.45),75,12)
  o.uv+=(-140*o.up-16*o.uv)*e;o.up+=o.uv*e;o.sv+=(-90*o.sink-15*o.sv)*e;o.sink+=o.sv*e}
 o.head.a.clampLength(0,1.3);o.chest.a.clampLength(0,1)
 if(o.head.a.lengthSq()+o.chest.a.lengthSq()+o.hips.a.lengthSq()<2e-4&&o.head.v.lengthSq()+o.chest.v.lengthSq()<.01){b.rock=null;return}
 // the hips go the way they tip, over feet that stay where they are
 let feet=[5,8].map(j=>q[j].clone()),knees=[4,7].map((j,i)=>q[j].clone().sub(q[i?6:3])),dx=-o.hips.a.z*.42*s,dz=o.hips.a.x*.42*s,dy=(.05*o.up-.09*Math.max(0,o.sink)-.12*hypot(o.hips.a.x,o.hips.a.z))*s
 for(let j=0;j<15;j++)if(j!==4&&j!==5&&j!==7&&j!==8){q[j].x+=dx;q[j].y+=dy;q[j].z+=dz}
 let by=turned_(s4.set(0,o.hips.a.y,0)).clone();for(let j of [3,6])q[j].sub(q[0]).applyQuaternion(by).add(q[0])
 if(B)for(let i of [0,1])reach(q,i?6:3,feet[i],knees[i].setY(knees[i].y*.1).addScaledVector(s4.set(sin(h.yaw),0,cos(h.yaw)),.12),B.thigh*s,B.shin*s)
 let O=q[0],hands=[11,14].map(j=>q[j].clone()),turn=turned_(o.chest.a).clone();for(let j of [1,2,9,10,11,12,13,14])q[j].sub(O).applyQuaternion(turn).add(O)
 // the arms are late, and swing out as the chest stops
 let A=B?B.upper*s:.28,E=B?B.fore*s:.25
 for(let i of [0,1]){let j=i?12:9,pole=s4.subVectors(q[j+1],q[j]).clone();s3.copy(hands[i]).lerp(q[j+2],.45);s3.y-=.1*Math.min(1,hypot(o.chest.a.x,o.chest.a.z)*3);reach(q,j,s3.clone(),pole,A,E)}
 let neck=q[1],own=kA.copy(o.head.a).sub(s1.copy(o.chest.a).multiplyScalar(.6)).clone(),nod=turned_(own).clone();q[2].sub(neck).applyQuaternion(nod).add(neck);q[2].y+=.04*o.up*s
 h.face.premultiply(turned_(o.head.a))}
// The arms stay outside the body: whatever a pose or the way between two poses does with them, elbows, wrists and hands are
// pushed out of the chest and the belly. The trunk is an oval, as deep and as wide as this person's own, at each height.
const TRUNK9=[[.16,.11,.17],[.15,.11,.17],[.14,.12,.17]]
function trunkOf(body){
 if(!body)return TRUNK9;if(body.trunk)return body.trunk
 let g=body.lods?.[0]?.geometry.attributes,q=body.q,bins=[0,1,2].map(()=>[[],[]]);if(!g?.boneAt)return body.trunk=TRUNK9
 for(let v=0;v<g.position.count;v+=2){
  let i=g.boneAt.getX(v),x=g.position.getX(v),y=g.position.getY(v);if(i>3&&i<8||Math.abs(x)>.19)continue
  let t=(y-q[0].y)/(q[1].y-q[0].y);if(t<-.05||t>1)continue
  let z=g.position.getZ(v)-q[0].z-(q[1].z-q[0].z)*t;bins[Math.min(2,Math.floor(Math.max(0,t)*3))][z>0?0:1].push(Math.abs(z))}
 return body.trunk=bins.map(([f,b],i)=>[...[f,b].map((l,n)=>l.length<9?TRUNK9[i][n]:l.sort((a,b)=>a-b)[Math.floor(l.length*(n?.9:.95))]),TRUNK9[i][2]])}
const oX=V3(),oY=V3(),oZ=V3(),oP=V3(),oH=V3(),oE=V3(),SAMPLES=[[1,0,.05],[.5,.5,.045],[0,1,.045],[-.32,1.32,.05]] // along the forearm: shares of elbow and wrist, and how thick
// how far a point has to move to be outside, in oH. False when it is outside already
function inTrunk(q,k,oval,p,thick){
 oH.subVectors(p,q[0]);let long=oY.dot(oH),t=long/k;if(t<-.12||t>1.06)return false
 let a=oH.dot(oX),f=oH.dot(oZ),u=clamp(t*3-.5,0,2),i=Math.min(1,Math.floor(u)),m=u-i,size=n=>oval[i][n]+(oval[i+1][n]-oval[i][n])*m
 let edge=smooth((t+.12)/.1)*(1-smooth((t-.94)/.12)),W=(size(2)+thick*.6)*edge,F=(size(f>0?0:1)+thick)*edge;if(W<.02)return false
 let r=hypot(a/W,f/F);if(r>=1)return false
 // straight out, but from deep inside to the front, where arms belong
 let deep=1-r,A=a/W,D=f/F+deep*.8,l=hypot(A,D)||1;oH.copy(oX).multiplyScalar(A/l*W-a).addScaledVector(oZ,D/l*(D>0?(size(0)+thick)*edge:F)-f);return true}
function armsOut(h){
 let {q}=h,B=h.body,s=h.scale||1,oval=trunkOf(B);oY.subVectors(q[1],q[0]);let long=oY.length()||1;oY.multiplyScalar(1/long);oX.subVectors(q[12],q[9]);oX.addScaledVector(oY,-oX.dot(oY)).normalize();oZ.crossVectors(oX,oY)
 let A=B?B.upper*s:.28,E=B?B.fore*s:.25
 for(let j of [9,12]){let moved=false
  for(let n=0;n<6;n++){let again=false
   for(let [e,w,thick] of SAMPLES){oP.copy(q[j+1]).multiplyScalar(e).addScaledVector(q[j+2],w);if(!inTrunk(q,long,oval,oP,thick*s))continue
    again=moved=true;if(e>0)q[j+1].addScaledVector(oH,e===1?1:.6);if(w>0)q[j+2].addScaledVector(oH,w>1?.8:w===1?1:.6)}
   if(!again)break
   oE.subVectors(q[j+1],q[j]);oP.copy(q[j+2]);reach(q,j,oP.clone(),oE.clone(),A,E)}}}
// A blow takes the arms out of whatever they were doing. They get to the new pose at the speed of an arm, not from one frame to the next
const LOOSE=5.5 // m/s, against the shoulders
function trail(h,dt){
 let b=h.brawl,{q}=h,B=h.body,s=h.scale||1,was=b.trail,loose=(b.act==='stun'||b.rock||b.reel||b.late)&&b.act!=='strike';b.late=false // a punch of their own is quicker
 if(was&&loose&&dt>0){let far=LOOSE*dt,free_=[]
  for(let i of [0,1]){let j=i?12:9;s3.subVectors(q[j+2],q[j]);let l=s3.distanceTo(was[i][1]);if(l<=far)continue
   free_[i]=[q[j+1].clone(),q[j+2].clone()]
   let k=far/l;s3.lerp(was[i][1],1-k).add(q[j]);s4.subVectors(q[j+1],q[j]).lerp(was[i][0],1-k);reach(q,j,s3.clone(),s4.clone(),B?B.upper*s:.28,B?B.fore*s:.25)}
  if(free_.length){armsOut(h)
   // no way round the body: then the new pose at once
   let oval=trunkOf(B),long=q[1].distanceTo(q[0])||1
   for(let i of [0,1])if(free_[i]){let j=i?12:9
    if(SAMPLES.some(([e,w])=>inTrunk(q,long,oval,oP.copy(q[j+1]).multiplyScalar(e).addScaledVector(q[j+2],w),.01*s))){q[j+1].copy(free_[i][0]);q[j+2].copy(free_[i][1])}else b.late=true}}}
 b.trail=was||[[V3(),V3()],[V3(),V3()]];for(let i of [0,1]){let j=i?12:9;b.trail[i][0].subVectors(q[j+1],q[j]);b.trail[i][1].subVectors(q[j+2],q[j])}}
// A heavy blow that is not the last one. They fold over it, the knees give, the chin goes down on the chest and the arms fly forward. They
// stumble back like that and come upright again. The neck goes along with the chest and bends from there, so the head stays on the shoulders.
const rAxis=V3(),rTurn=new T.Quaternion()
function reel(h){
 let b=h.brawl,r=b.reel,{q}=h,t=b.t/r.T,a=smooth(b.t/.09)*(1-smooth((t-.35)/.65))*r.deep;if(a<=0)return
 let B=h.body,k=h.scale||1,A=B?B.upper*k:.28*k,E=B?B.fore*k:.25*k,front=-(r.x*sin(h.yaw)+r.z*cos(h.yaw)) // 1: hit from the front, -1: in the back, which bends much less that way
 let fold=a*(front>0?.5+.35*front:.5+.2*front),nod=a*(front>0?.32+.3*front:.32),feet=[5,8].map(j=>q[j].clone()),knees=[4,7].map((j,i)=>q[j].clone().sub(q[i?6:3]))
 for(let j=0;j<15;j++)if(j<4||j===6||j>8){q[j].x+=r.x*.15*a*k;q[j].y-=.07*a*k;q[j].z+=r.z*.15*a*k}
 if(B)for(let i of [0,1])reach(q,i?6:3,feet[i],knees[i].setY(knees[i].y*.1).add(s4.set(sin(h.yaw)*.2,0,cos(h.yaw)*.2)),B.thigh*k,B.shin*k)
 let o=V3().copy(q[0]);rAxis.set(-r.z,0,r.x);for(let i of [1,2,9,10,11,12,13,14])q[i].sub(o).applyAxisAngle(rAxis,fold).add(o)
 s2.subVectors(q[2],q[1]);s3.copy(s2).multiplyScalar(.7).applyAxisAngle(rAxis,nod);q[2].copy(q[1]).addScaledVector(s2,.3).add(s3)
 h.face.premultiply(rTurn.setFromAxisAngle(rAxis,fold+nod));h.bow=V3().copy(rAxis).multiplyScalar(fold*.45)
 for(let j of [9,12]){s3.set(q[j].x-r.x*.42*k,q[j].y-.2*k,q[j].z-r.z*.42*k).lerp(q[j+2],1-Math.min(1,a*1.3));reach(q,j,s3.clone(),V3(0,-1,0),A,E)}}

// Somebody whose blow was turned aside: how long they are off balance, how far the trunk turns after the arm and leans on, in radians, and
// where both hands are, as metres to their own side, up and forward from the middle of the shoulders. Times count from the touch.
const WIDE={T:1.2,near:.98,twist:[[-.1,-.15],[0,-.5],[.1,0],[.24,.65],[.5,.55],[.8,.22],[1.1,0]],lean:[[-.1,.04],[0,.12],[.14,.28],[.32,.34],[.6,.2],[1.1,0]],
 arm:[[.1,.5,.08,.36],[.22,.7,.12,.02],[.5,.62,-.12,.02],[.8,.36,-.3,.2],[1.1,.13,.02,.3]],other:[[0,.13,.02,.28],[.12,.22,-.06,.32],[.3,.42,-.2,.28],[.55,.36,-.3,.26],[1.1,.13,.02,.3]],leg:[[.1,.42,.4,.5],[.24,.5,.22,.3],[.42,.26,.08,.18]]}
function turnedAside(h){
 let b=h.brawl,o=b.wide,{q}=h,B=h.body,k=h.scale||1,A=B?B.upper*k:.28*k,E=B?B.fore*k:.25*k,t=clock-o.at,u=t-o.meet,w=o.off?1-smooth((clock-o.off)/.15):1-smooth((u-.95)/.15),side=o.n?1:-1,j=o.n?12:9,leg=o.kind==='kick'
 if(w<=0||b.act!=='stun'&&!o.off){b.wide=null;return}
 let on=smooth(t/.05)*w,twist=side*through(WIDE.twist,u)*on*(leg?.7:1),lean=through(WIDE.lean,u)*on*(leg?.5:1),hip=q[0]
 rAxis.set(cos(h.yaw),0,-sin(h.yaw)) // leaning forward
 for(let i of [1,2,9,10,11,12,13,14]){s2.subVectors(q[i],hip).applyAxisAngle(upVector,twist*(i===2?.5:1)).applyAxisAngle(rAxis,lean);q[i].addVectors(hip,s2)}
 let s=sin(h.yaw+twist),c=cos(h.yaw+twist),mid=V3().copy(q[9]).add(q[12]).multiplyScalar(.5),at=(side,x,y,z)=>V3(mid.x+k*(c*side*x+s*z),mid.y+k*y,mid.z+k*(-s*side*x+c*z)),along=keys=>at_(keys,u)
 // the blow, as far as the player's forearm, and past it
 let limb=leg?o.n?6:3:j,L=leg?B?B.thigh*k:.4*k:A,M=leg?B?B.shin*k:.4*k:E,put=(to,out,much)=>{s3.copy(q[limb+2]).lerp(to,much);reach(q,limb,s3.clone(),out,L,M)}
 if(u<.2&&parry?.h===h&&parry.meet){
  let p=V3(...meetAt(parry)).applyQuaternion(cam.quaternion).add(cam.position);p.y-=h.up??ground(h.x,h.z)
  s2.subVectors(p,q[limb]);p.addScaledVector(s2,.08/s2.length()) // the wrist crosses the player's
  let v=smooth(t/o.meet),r=ROUND[o.kind];if(v<1){let via=r?at(side,r[3],r[4],r[5]):V3().copy(o.from).lerp(p,.5);p.multiplyScalar(v*v).addScaledVector(via,2*v*(1-v)).addScaledVector(o.from,(1-v)*(1-v))}
  let free=leg?V3():at(side,...along(WIDE.arm));o.at_=p.clone()
  if(u>.1&&!leg)p.lerp(free,smooth((u-.1)/.1))
  put(p,leg?V3(0,.6,0).add(s4.set(s,0,c)):V3(side*c*.8,-.6,-side*s*.8),smooth(t/.03)*w)}
 else if(!leg)put(at(side,...along(WIDE.arm)),V3(side*c*.5,-1,-side*s*.5),w)
 if(leg&&u>.1&&u<.6){let [x,y,z]=along(WIDE.leg),K=V3(hip.x+k*(c*side*x+s*z),y*k,hip.z+k*(-s*side*x+c*z));put(K,V3(s,.5,c),w*(1-smooth((u-.42)/.16)))} // swept away sideways, and down
 let n=o.n?9:12;s3.copy(q[n+2]).lerp(at(-side,...along(WIDE.other)),w);reach(q,n,s3.clone(),V3(-side*c*.6,-1,side*s*.6),A,E)
 h.fists=Math.min(h.fists,1-.7*smooth((u-.08)/.15)*w)}
// Punches that don't go straight: where the fist is drawn back to, where it comes past and where it hits, each as metres to
// its own side, up and forward from the middle of the shoulders. A hook comes round with the arm bent, an uppercut from below, the big
// swing from behind the ear and over the top. ELBOWS: how high the elbow points meanwhile, where it isn't down.
const ROUND={hook:[.42,.03,.04,.42,.1,.36,-.06,.1,.45],upper:[.2,-.5,.04,.12,-.3,.42,.02,.24,.44],heavy:[.33,.14,-.2,.44,.34,.26,-.02,.05,.6]},ELBOWS={hook:.12,heavy:.2}
// Hands and shoulders on top of the walking pose. Joints: 1 neck, 2 head, 9-11 left arm, 12-14 right arm
const s1=V3(),s2=V3(),s3=V3(),s4=V3()
function reach(q,j,target,out,A,E){ // shoulder, elbow, hand
 let sh=q[j];s1.copy(target).sub(sh);let d=clamp(s1.length(),.12,A+E-.008);s1.normalize()
 let along=(A*A-E*E+d*d)/(2*d),off=Math.sqrt(Math.max(0,A*A-along*along))
 s2.copy(out).addScaledVector(s1,-out.dot(s1)).normalize()
 q[j+1].copy(sh).addScaledVector(s1,along).addScaledVector(s2,off);q[j+2].copy(sh).addScaledVector(s1,d)}
// The throw, in seconds: they grab the thing off the ground, upright again, the hand lets go, back on guard. The keys below are
// [time, value...], in metres for a person of ordinary size: outward on the side of the throwing hand, up and forward.
const THROW={grab:.34,up:.72,out:1.31,end:1.85}
const HAND=[[.7,.2,-.2,.2],[.88,.34,-.34,-.1],[1.06,.36,.12,-.44],[1.19,.36,.24,-.42],[1.26,.38,.36,-.06],[1.31,.24,.44,.34],[1.4,.0,.04,.58],[1.53,-.2,-.4,.38],[1.85,-.12,-.3,.3]] // from the middle of the shoulders
const ELBOW=[[.7,.6,-1,-.2],[1,.8,-.2,-.6],[1.2,1,-.3,-.1],[1.31,1,.1,.1],[1.5,.9,.6,.2],[1.85,.7,-.8,0]] // the way it points
const OTHER=[[.7,.16,-.05,.3],[1.05,.1,.06,.56],[1.2,.14,.02,.52],[1.35,.26,-.2,.2],[1.55,.32,-.3,-.04],[1.85,.16,-.05,.28]] // the other hand: out in front, then pulled in
// the turn of the shoulders and of the hips, which go first; the trunk forward and to the throwing side; the hips forward
// and up; the front foot forward and up; the heel of the back foot
const BODY=[[.7,0,0,0,0,0,0,0,0,0],[.9,-.6,-.4,-.03,0,-.05,-.01,.03,.09,0],[1.08,-1.05,-.65,-.09,.03,-.03,-.02,.3,.13,0],[1.19,-.9,-.15,-.07,0,.09,-.05,.46,0,.1],[1.31,.2,.35,.12,-.07,.2,-.05,.46,0,.5],[1.5,.8,.45,.25,-.06,.25,-.06,.46,0,.75],[1.66,.45,.25,.12,-.02,.12,-.03,.24,.05,.3],[1.85,0,0,0,0,0,0,0,0,0]]
function keyed(l,t){ // a smooth line through the keys
 let i=1;while(i<l.length-1&&l[i][0]<t)i++
 let a=l[i-1],b=l[i],T_=b[0]-a[0],u=clamp((t-a[0])/T_,0,1),slope=(n,j)=>n>0&&n<l.length-1?(l[n+1][j]-l[n-1][j])/(l[n+1][0]-l[n-1][0])*T_:0
 return a.slice(1).map((v,j)=>{let w=b[++j],m=slope(i-1,j),n=slope(i,j);return v+u*(m+u*(3*(w-v)-2*m-n+u*(2*(v-w)+m+n)))})}
// Overarm, side on to begin with: the hand goes down, back and up behind its own shoulder, the other foot steps forward,
// the hips turn, then the shoulders, the arm comes over the top, lets go in front and ends across the body.
function overarm(h){
 let b=h.brawl,t=b.t,q=h.q,k=h.scale,B=h.body,s=sin(h.yaw),c=cos(h.yaw),W=smooth((t-.5)/.24)*(1-smooth((t-1.58)/.27));if(W<=0)return
 let side=b.hand?1:-1,own=b.hand?12:9,off=b.hand?9:12,rear=b.hand?6:3,front=b.hand?3:6
 let at=(o,a,y,f)=>V3(o.x+k*(c*a*side+s*f),o.y+k*y,o.z+k*(-s*a*side+c*f)),way=(a,y,f)=>at({x:0,y:0,z:0},a,y,f)
 let [chest,hips,lean,tilt,go_,rise,step,lift,heel]=keyed(BODY,t),feet=[rear,front].map(j=>q[j+2].clone())
 // the trunk
 let move=(j,a,y,f)=>q[j].copy(at(q[j],a*W,y*W,f*W)),wide=q[9].distanceTo(q[12])/2/k,narrow=q[3].distanceTo(q[6])/2/k
 for(let j of [0,1,2,3,6,9,12])move(j,j===0||j===3||j===6?0:j===2?tilt*1.5:tilt,rise,go_+(j===0||j===3||j===6?0:j===2?lean*1.35:lean))
 for(let [l,r,half,turned] of [[own,off,wide,chest],[rear,front,narrow,hips]]){
  let m=q[l].clone().add(q[r]).multiplyScalar(.5);turned*=W
  q[l].copy(at(m,half*cos(turned),0,half*sin(turned)));q[r].copy(at(m,-half*cos(turned),0,-half*sin(turned)))}
 // the legs: a step with the front foot, and the back one comes up on its toes
 let thigh=(B?B.thigh:.4)*k,shin=(B?B.shin:.4)*k
 reach(q,front,at(feet[1],0,lift*W,step*W),way(-.1,.2,1),thigh,shin);reach(q,rear,at(feet[0],0,.13*heel*W,.07*heel*W),way(.25,.2,1),thigh,shin)
 let n=b.hand;h.feet2[n].multiply(tip.setFromAxisAngle(xAxis,.95*heel*W))
 // the arms
 let mid=q[9].clone().add(q[12]).multiplyScalar(.5),A=(B?B.upper:.28)*k,E=(B?B.fore:.25)*k,rest=way(.7,-1,-.15)
 reach(q,own,q[own+2].clone().lerp(at(mid,...keyed(HAND,t)),W),rest.lerp(way(...keyed(ELBOW,t)),W),A,E)
 let [a,y,f]=keyed(OTHER,t);reach(q,off,q[off+2].clone().lerp(at(mid,-a,y,f),W),way(-.7,-.8,-.1),A,E)}
// How far the body of somebody is in their punch, for footing(): across to their left, up and forward, how the head tips and nods,
// how far shoulders and hips are turned, and how far each shoulder is up. The hips go AHEAD of the arm, in seconds. city/boxing.js has the measures.
const LIKE={stab:'low',slash:'right'} // whose hips and shoulders go with a knife
const AHEAD=.05,UPRIGHT=Array(9).fill(0),blowing=b=>b.act==='wind'||b.act==='strike'||b.act==='recover'||b.act==='fake'
function drive(h,late,dt){
 let b=h.brawl,to=UPRIGHT.slice(),add=(kind,hand,v,past,much=1)=>{
  let p=boxing.BODY[kind],s=hand?1:-1;if(!p)return
  p=boxing.between(p,v,past);[p[0]*s,p[1],p[2],.5*p[3]*s,.5*p[5],-p[6]*s,-p[7]*s,hand?0:p[8],hand?p[8]:0].forEach((o,i)=>to[i]+=o*much)}
 if(!b.wide&&!b.foil){
  let strike=b.act==='strike';if(blowing(b))add(h.baton?'cross':LIKE[b.kind]||b.kind,b.hand,strike?-1+2*smooth((b.t+AHEAD)/.11):Math.max(b.arm,-1.15),b.act==='recover'||strike&&b.t>.11,h.baton?.7:1)
  if(b.last)add(b.last.kind,b.last.n,late,true,.6)} // out of one punch into the next
 let was=b.body||=UPRIGHT.slice(),u=1-Math.exp(-dt*30);return b.body=was.map((o,i)=>o+(to[i]-o)*u)}
// Side on, one foot in front, knees a little bent. lead: 1 for the left foot, 0 for the right one of a left-hander. go_: from drive()
function footing(h,lead,much,go_=UPRIGHT){
 let {q,scale:k,body:B}=h,deep=h.baton?1.4:h.knife?1.3:1,far=.15*deep*much*k*(1-.6*(h.go||0)),low=.045*deep*much*k,s=sin(h.yaw),c=cos(h.yaw) // less far on the move, or the steps would cross
 let feet=[5,8].map(j=>q[j].clone()),knees=[4,7].map((j,i)=>q[j].clone().sub(q[i?6:3])),turn=(lead?-.24:.24)*deep*much
 let twist=(j,o,by)=>{let x=q[j].x-o.x,z=q[j].z-o.z;q[j].x=o.x+x*cos(by)+z*sin(by);q[j].z=o.z-x*sin(by)+z*cos(by)}
 let [side,up,on,,,shoulders,hips,...lift]=go_.map(v=>v*much),free=(lead?1:-1)*hips // free: how far the hip at the back comes forward
 for(let j of [0,1,2,3,6,9,10,11,12,13,14]){let m=(j===2?1:j&&j!==3&&j!==6?.85:.35)*k;q[j].x+=(c*side+s*on)*m;q[j].z+=(c*on-s*side)*m;q[j].y+=up*(m<.5*k?.8*k:m)-low}
 for(let j of [3,6])twist(j,q[0],turn*.6+hips)
 for(let j of [9,10,11,12,13,14]){twist(j,q[1],turn+shoulders);q[j].y+=lift[j>11?1:0]*k}
 for(let i of [0,1]){
  let on=i===lead?far:-far,out=i===lead?0:(i?1:-1)*.05*much*k
  feet[i].x+=c*out+s*on;feet[i].z+=c*on-s*out;knees[i].y*=.1;knees[i].x+=s*.12;knees[i].z+=c*.12
  // the back foot points outwards. On the side that comes forward the heel goes up, and the foot turns with the hip
  let heel=clamp(i===lead?-.6*free:free,0,.9),out_=(i?1:-1)*((i===lead?0:.5*much)-heel)
  feet[i].y+=.11*heel*k;feet[i].x+=s*.06*heel*k;feet[i].z+=c*.06*heel*k;knees[i].x-=c*(i?.1:-.1)*heel;knees[i].z+=s*(i?.1:-.1)*heel
  reach(q,i?6:3,feet[i],knees[i],B.thigh*k,B.shin*k);h.feet2[i].premultiply(tip.setFromAxisAngle(upVector,out_)).multiply(tip.setFromAxisAngle(xAxis,.8*heel))}}
// Somebody with a baton in the right hand. On guard it is cocked behind the shoulder, with the other hand held out, open, to keep
// the player off. Each has six places: on guard, drawn back, on the way, as it hits, knocked aside, and at the belt. Metres to their own side, up and forward from the middle of
// the shoulders for the hands, and directions for the elbow and for the end of the baton.
const CLUB={hand:[[.31,.1,-.03],[.35,.2,-.17],[.42,.26,.32],[.02,-.1,.55],[.6,-.08,.02],[.25,-.5,.02]],elbow:[[.9,-.6,-.3],[.9,-.05,-.55],[1,-.1,0],[.7,-.9,-.1],[.5,-1,-.3],[.6,.1,-1]],end:[[-.1,.68,-.72],[.1,.34,-.93],[.6,.7,.4],[-.42,-.16,.9],[.9,-.1,.35],[0,-1,-.15]],
 other:[[.1,-.03,.45],[.08,.02,.5],[.14,-.06,.3],[.16,-.12,.2]]}
// Somebody whose baton was taken draws a spare one as soon as h.spare comes: down to the belt, and up again with it. Whoever carries
// something else (h.hides) gets it out the same way.
// So does whoever put it away to drag the player out of a car or to throw a stone.
const DRAW=[.2,.35],BELT=.2
function drawSpare(h){
 let b=h.brawl
 if(!b.draw){if(h.spare&&clock>h.spare&&b.act==='square')b.draw=clock;return}
 let t=clock-b.draw;b.cool=Math.max(b.cool,.3)
 if(!tool(h)&&b.act!=='square')b.draw=0 // not now
 else if(!tool(h)&&t>DRAW[0]){h.spare=0;if(h.hides)things(h).out(h);else{h.baton=true;impactSound('brick',2,h)}}
 if(t>DRAW[0]+DRAW[1])b.draw=0}
// How far along those a blow is. v is b.arm, from -1 when drawn back to 1 as it hits
function between4([on,back,way,hit],v,strike){
 let u=(v+1)/2,w=1-u;return on.map((x,i)=>strike?w*w*back[i]+2*u*w*way[i]+u*u*hit[i]:x+((v<0?back:hit)[i]-x)*Math.abs(v))}
// The bones of that hand and the other, from h.manner.bones. The baton lies across the fist, so the wrist turns until it points the right way,
// as far as a wrist goes. With nothing to do it points where the hand does. Then h.manner.hold calls held() to put it there.
const gF=V3(),gT=V3(),gN=V3(),gM=new T.Matrix4(),gQ=new T.Quaternion(),gR=new T.Quaternion(),FINGERS=V3(0,-.8,.6),THUMB=V3(0,.6,.8),BENDS=.58 // the last: how far it can lean along the forearm, in radians
function handTo(bone,fingers,thumb,much){ // bone 5 is the right hand, 8 the left
 gN.crossVectors(thumb,fingers);gQ.setFromRotationMatrix(gM.makeBasis(fingers,gN,thumb));gN.crossVectors(THUMB,FINGERS)
 fRot[bone].slerp(gQ.multiply(gR.setFromRotationMatrix(gM.makeBasis(FINGERS,gN,THUMB)).invert()),much)}
const lies=h=>h.knife?CITY.knives.ASKEW:0
function grip(h){
 let b=h.brawl,much=b&&!h.rag&&!b.rise&&!b.lay&&b.club?b.guard||0:0,{q}=h;h.open=0;if(!tool(h))return;h.fists=1
 if(much<.02)return
 gF.subVectors(q[11],q[10]).normalize();gT.copy(THUMB).applyQuaternion(fRot[5]).lerp(b.club,much);let l=gT.dot(gF);gT.addScaledVector(gF,-l).normalize();l=sin(clamp(Math.asin(clamp(l,-1,1))-lies(h),-BENDS,BENDS));gT.multiplyScalar(Math.sqrt(1-l*l)).addScaledVector(gF,l)
 handTo(5,gF.addScaledVector(gT,-l).normalize(),gT,1)
 h.open=much*(1-Math.max(0,b.arm||0));gF.set(sin(h.yaw)*.3,.95,cos(h.yaw)*.3).normalize();handTo(8,gF,gT.set(-cos(h.yaw),0,sin(h.yaw)),h.open*.9)}
// Puts a baton in the right fist, along +y, or a knife, with its edge along +z, away from the palm. It hangs at the belt while they throw a stone, and while both hands have hold of the player, see carry() in city/breakin.js
function held(h,o){
 let k=h.scale,b=h.brawl;o.visible=true
 if(b&&(b.act==='drag'||b.act==='stone'||h.caller||h.baton&&b.draw&&clock-b.draw<DRAW[0])){let s=sin(h.yaw),c=cos(h.yaw);o.quaternion.setFromUnitVectors(upVector,gT.set(-.14*s,-1,-.14*c).normalize());o.position.copy(h.q[0]).add(gF.set(-BELT*c,.03,BELT*s).multiplyScalar(k))}
 else{
  let on=lies(h);gT.copy(THUMB).multiplyScalar(cos(on)).addScaledVector(FINGERS,sin(on)).applyQuaternion(fRot[5]);gF.copy(FINGERS).multiplyScalar(cos(on)).addScaledVector(THUMB,-sin(on)).applyQuaternion(fRot[5])
  o.quaternion.setFromRotationMatrix(gM.makeBasis(gN.crossVectors(gT,gF),gT,gF))
  o.position.copy(h.q[11]).addScaledVector(gF.copy(FINGERS).applyQuaternion(fRot[5]),.085*k).addScaledVector(gN.set(1,0,0).applyQuaternion(fRot[5]),.02*k)}
 o.position.y+=h.up??ground(h.x,h.z)}
function stance(h,dt){
 let b=h.brawl,q=h.q,k=h.scale,yaw_=h.yaw,s=sin(yaw_),c=cos(yaw_),up=b.act==='square'||b.act==='wind'||b.act==='strike'||b.act==='recover'||b.act==='block'||b.act==='slip'||b.act==='back'||b.act==='fake'||b.act==='stone'&&b.t>=0||b.act==='stun'&&b.fights
 let cover=b.act==='stun'&&!b.fights||b.blind>0&&b.act!=='still';if(b.blind>0)up=false // blind: both hands over the eyes
 let far=h.run&&b.act==='square'&&hypot(person.x-h.x,person.z-h.z)>3.4 // nobody runs with the hands up
 b.guard=(b.guard||0)+((up&&!far||cover?1:0)-(b.guard||0))*(1-Math.exp(-dt*9));b.club=null
 h.frown=(h.frown??CALM)+((b.out?CALM:b.fights?1:-.7)-(h.frown??CALM))*(1-Math.exp(-dt*6))
 let turnBy=(a,y,f)=>s4.set(c*a+s*f,y,-s*a+c*f) // across, up, forward
 if(b.act==='stun'){
  if(up)b.guard=Math.min(b.guard,1-.55*sin(PI*clamp(b.t/.4,0,1)))} // the hands drop for a moment
 h.fists=cover?0:smooth((b.guard-.15)/.35) // quickly, since half shut is only a straight line between the two
 if(b.guard<.02)return
 if(up&&b.act!=='stun')h.face.setFromAxisAngle(upVector,yaw_).multiply(tip.setFromAxisAngle(xAxis,.1)) // eyes on the player
 let B=h.body,A=B?B.upper*k:.28*k,E=B?B.fore*k:.25*k,late=b.last?1-smooth((clock-b.last.at)/.2):0,push=b.kind==='shove'&&(b.act==='wind'||b.act==='strike'||b.act==='recover') // late: the fist before this one, on its way back
 if(b.last&&late<=0)b.last=null
 if(push)h.fists*=.15
 let w=b.guard,lead=tool(h)||!throwsWith(h)?1:0,go_=drive(h,late,dt);if(B&&b.act!=='stone'&&b.kind!=='kick'&&!cover&&!legsAt(h))footing(h,lead,w,go_)
 if(up&&b.act!=='stun')h.face.multiply(tip.setFromAxisAngle(xAxis,-go_[4])).multiply(tip.setFromAxisAngle(zAxis,-go_[3]))
 for(let j of [9,12]){q[j].add(turnBy(0,-.01,.02*w));q[j+1].add(s4);q[j+2].add(s4)}
 let shield=b.shield=(b.shield||0)+((b.act==='block'?1:0)-(b.shield||0))*(1-Math.exp(-dt*20));b.jar=(b.jar||0)*Math.exp(-dt*9)
 // behind the forearms, or leaning out of the way of a punch
 if(shield>.02)for(let j of [1,2,9,12]){q[j].add(turnBy(0,-(j===2?.07:.04)*shield,(j===2?.02:.03)*shield-.07*b.jar));if(j>2){q[j+1].add(s4);q[j+2].add(s4)}}
 if(b.act==='slip'){let e=sin(PI*clamp(b.t/.42,0,1));for(let [j,m] of [[1,.2],[2,.3],[9,.17],[12,.17]]){let u=b.dash[0]*m*e,w=b.dash[1]*m*e;q[j].x+=u;q[j].z+=w;q[j].y-=.35*m*e;if(j>2)for(let o of [j+1,j+2]){q[o].x+=u;q[o].z+=w;q[o].y-=.35*m*e}}}
 let tip_=b.act==='wind'||b.act==='strike'||b.act==='recover'?b.arm:0,lean=(up_,f)=>{for(let [j,m] of [[1,1],[2,1.45],[9,1],[12,1]]){q[j].add(turnBy(0,up_*m,f*m));if(j>2){q[j+1].add(s4);q[j+2].add(s4)}}}
 if(b.kind==='kick'&&tip_){ // the knee comes up, then the foot straight out, leaning back
  let j=b.hand?6:3,side=b.hand?1:-1,v=tip_,K=smooth(Math.abs(v)*1.6),out_=v>0?v:0;lean(-.02*K,-.1*K)
  s3.copy(q[j]).add(turnBy((side*.02-side*.08*out_)*k,(-.42+.36*out_)*k,(.2+.62*out_)*k));let foot=q[j+2].clone().lerp(s3,K)
  if(B)reach(q,j,foot,turnBy(side*.15,.6,1).clone(),B.thigh*k,B.shin*k)}
 else if(b.kind==='charge'&&tip_){let K=Math.abs(tip_);lean(-.16*K,.3*K)}
 else if(push&&tip_)lean(-.05*Math.abs(tip_),tip_>0?.2*tip_:-.04)
 let stoop=b.act==='stone'?smooth(b.t/THROW.grab)*(1-smooth((b.t-THROW.grab-.04)/(THROW.up-THROW.grab-.04))):0
 if(stoop>.01){ // down for a stone
  let feet=[5,8].map(j=>q[j].clone())
  for(let j=0;j<15;j++){if(j===4||j===5||j===7||j===8)continue;let hip=j===0||j===3||j===6;q[j].add(turnBy(0,-(hip?.4:j===2?.78:.7)*k*stoop,(hip?-.14:j===2?.44:.34)*k*stoop))}
  if(B)for(let i of [0,1])reach(q,i?6:3,feet[i],turnBy(0,.2,1).clone(),B.thigh*k,B.shin*k)}
 let W=h.baton?b.act==='stone'?null:CLUB:h.knife?CITY.knives.hands(b):h.can?CITY.spray.hands:null // where the hands are with something in the right one
 for(let n of [0,1]){
  let side=n?1:-1,j=n?12:9,mine=b.hand===n&&(b.act==='fake'||b.act==='wind'||b.act==='strike'||b.act==='recover'),bob=.012*sin(clock*5+n*1.7+h.step0)
  let x=side*.13,y=.02+bob,z=.30 // fists by the chin, from the middle of the shoulders
  if(cover){x=side*.09;y=.13;z=.17}
  if(shield>.02){x+=(side*.075-x)*shield;y+=(.17-y)*shield;z+=(.235-.06*b.jar-z)*shield}
  if(mine&&(b.kind==='kick'||b.kind==='charge'));
  else if(push){let m=Math.abs(b.arm),[X,Y,Z]=b.arm<0?[.17,-.1,.13]:[.1,.01,.58];x+=(side*X-x)*m;y+=(Y-y)*m;z+=(Z-z)*m} // both hands flat against the chest
  else if(mine&&ROUND[b.kind]&&!W){
   let v=b.arm,[X0,Y0,Z0,X1,Y1,Z1,X2,Y2,Z2]=ROUND[b.kind]
   if(v<0){x+=(side*X0-x)*-v;y+=(Y0-y)*-v;z+=(Z0-z)*-v}else if(b.act==='recover'){x+=(side*X2-x)*v;y+=(Y2-y)*v;z+=(Z2-z)*v}
   else{let u=1-v;x=side*(u*u*X0+2*u*v*X1+v*v*X2);y=u*u*Y0+2*u*v*Y1+v*v*Y2;z=u*u*Z0+2*u*v*Z1+v*v*Z2}}
  else if(mine){let v=b.arm;if(v<0){x+=(side*.27-x)*-v;y+=(-.03-y)*-v;z+=(-.10-z)*-v}else{x+=(side*.02-x)*v;y+=(.09-y)*v;z+=(.62-z)*v}}
  if(!mine&&b.last?.n===n){let [X,Y,Z]=ROUND[b.last.kind]?.slice(6)||[.02,.09,.62];x+=(side*X-x)*late;y+=(Y-y)*late;z+=(Z-z)*late}
  s3.copy(q[9]).add(q[12]).multiplyScalar(.5).add(turnBy(x*k,y*k,z*k))
  if(mine&&b.arm>0&&legsAt(h))s3.y+=.45*b.arm // up at the legs
  let club=null,drawn=b.draw?clock-b.draw:0;if(drawn&&!n&&!W){let [x,y,z]=CLUB.hand[5];s3.lerp(s4.copy(q[9]).add(q[12]).multiplyScalar(.5).add(turnBy(side*x*k,y*k,z*k).clone()),smooth(drawn/DRAW[0]))}
  if(W&&shield<.5){
   let v=b.kind!=='kick'&&(b.act==='wind'||b.act==='strike'||b.act==='recover')?b.arm:0,off=b.aside,t=off&&clock-off.at;if(t>1)off=b.aside=null
   let at=l=>{let p=between4(l,v,b.act==='strike');if(drawn&&l[5])return p.map((o,i)=>l[5][i]+(o-l[5][i])*smooth((drawn-DRAW[0])/DRAW[1]));if(!off)return p;let x=l[4]||p;return between4(l,off.arm,off.strike).map((o,i)=>{o+=(x[i]-o)*smooth(t/.1);return o+(p[i]-o)*smooth((t-.6)/.35)})} // knocked aside, and back on guard
   let [x,y,z]=at(n?W.other:W.hand);club=n?[.7,-1,0]:at(W.elbow)
   s3.copy(q[9]).add(q[12]).multiplyScalar(.5).add(turnBy(side*x*k,y*k,z*k))
   if(!n){let [a,u,f]=at(W.end);b.club=V3().copy(turnBy(-a,u,f)).normalize();if(v>0&&legsAt(h))s3.y+=.45*v}}
  if(n===b.hand&&stoop>.01){ // to the thing on the ground, or to a stone at their feet
   let at=rocks.find(o=>o.by===h)?.at;at?s4.set(at.x,0,at.z):turnBy(side*.14,0,.45).add(s2.set(h.x,0,h.z));s4.y=.1;s3.lerp(s4,stoop)}
  let hand=q[j+2].clone().lerp(s3,w),out=mine&&!W&&ELBOWS[b.kind]?clamp(Math.abs(b.arm)*1.5,0,1):0,pole=(club?turnBy(side*club[0],club[1],club[2]):turnBy(side*(.7+.3*out),-1+out*(1+(ELBOWS[b.kind]||0)),-.15-.2*out)).clone()
  reach(q,j,hand,pole,A,E)}
 if(b.act==='stone')overarm(h)}
const tip=new T.Quaternion()

// ---------------------------------------------------------------- people: back on their feet
function standUp(h){
 let b=h.brawl,{q}=h,limp=CITY.ragdoll.limp(h)?.parts
 let plan=risePlan(h,q,limp?.awake?.near),to=RISE[plan.kind].to*(h.scale||1),[X,Z]=plan.at,spot=null,ok=(x,z)=>!blocked(x,z)&&clearPath(X,Z,x,z,.1,true)===1
 b.rise={t:0,T:b.out?2.5:h.tough?1.3:1.6,from:q.map(p=>p.clone()),plan,limp};if(h.rag)h.limp=h.rag;h.rag=b.rag=b.lay=null;h.hit=null
 // they stand up over the foot they put down. Against a wall they turn away from it, and nobody comes up on its other side
 for(let a of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,PI]){let r=plan.r+a,x=X+sin(r)*to,z=Z+cos(r)*to;if(ok(x,z)){plan.r=r;spot=[x,z];break}}
 for(let l=.3;l<3&&!spot;l+=.3)for(let i=0;i<10&&!spot;i++){let x=X+l*cos(i*.628),z=Z+l*sin(i*.628);if(ok(x,z))spot=[x,z]}
 [h.x,h.z]=spot??=[X,Z];plan.slide=[spot[0]-X-sin(plan.r)*to,spot[1]-Z-cos(plan.r)*to]
 h.r=h.yaw=plan.r;h.px=undefined;h.go=0
 b.act=b.out||!b.fights?'flee':'square'
 if(b.out){b.fights=false;b.hp=1;b.pace=2.4;b.out=false;b.act='leave'}
 b.wait=0;b.t=0;b.cool=chance(.5,1.2)}
// Getting up. A pose is read as the trunk, where hands and feet are, and which way elbows and knees point. The limbs are
// solved from that, so no bone ever changes its length. It goes from the way they really lie, through the keys below, to standing.
// Keys: time, then metres and degrees. ahead, high: the hips. tip: the trunk, -90 on the back and 90 on the front. lean: to the side of the hand they push up with.
// Hands and feet: ahead, to their own side, high. near: the side they push up with.
const RISE={
 back:{to:.36,ahead:[[0,0],[.3,0],[.55,.08],[.78,.26],[1,.36]],high:[[0,.12],[.28,.15],[.52,.34],[.76,.62],[1,.88]],tip:[[0,-88],[.28,-36],[.52,16],[.74,36],[1,6]],lean:[[0,0],[.28,20],[.52,24],[.78,6],[1,0]],
  hand:{near:[[0,-.1,.5,.05],[.18,-.24,.36,.04],[.55,-.22,.36,.04],[.78,.36,.24,.7],[1,.36,.25,.8]],far:[[0,0,.4,.1],[.28,.34,.2,.46],[.54,.42,.16,.56],[.78,.44,.2,.78],[1,.36,.25,.8]]},
  foot:{near:[[0,.7,.12,.08],[.28,.34,.2,.09],[.52,-.2,.18,.1],[.62,-.18,.17,.1],[.82,.26,.13,.16],[1,.36,.1,.08]],far:[[0,.7,.12,.08],[.26,.38,.12,.08],[1,.38,.12,.08]]}},
 front:{to:.46,ahead:[[0,0],[.28,-.06],[.55,.05],[.78,.32],[1,.46]],high:[[0,.12],[.28,.22],[.54,.44],[.78,.66],[1,.88]],tip:[[0,90],[.28,70],[.54,58],[.78,38],[1,6]],lean:[[0,0],[.54,7],[.78,4],[1,0]],
  hand:{near:[[0,.4,.3,.05],[.16,.42,.25,.04],[.58,.42,.25,.04],[.8,.5,.22,.74],[1,.46,.25,.8]],far:[[0,.4,.3,.05],[.16,.42,.25,.04],[.46,.42,.25,.04],[.66,.52,.16,.55],[1,.46,.25,.8]]},
  foot:{near:[[0,-.8,.12,.08],[.28,-.55,.14,.09],[.58,-.38,.14,.1],[.82,.34,.13,.17],[1,.46,.1,.08]],far:[[0,-.8,.12,.08],[.26,-.5,.14,.1],[.4,0,.16,.2],[.52,.46,.12,.08],[1,.46,.12,.08]]}}}
const TRUNK=[1,2,3,6,9,12],ENDS=[3,6,9,12],bA=V3(),bU=V3(),bG=V3(),bM=new T.Matrix4(),bQ=new T.Quaternion()
function basis(U,F,out){bA.crossVectors(U,F).normalize();bG.crossVectors(bA,U);bM.makeBasis(bA,U,bG);return out.setFromRotationMatrix(bM)}
function readPose(q){
 bU.subVectors(q[1],q[0]).normalize();bA.subVectors(q[12],q[9]);let F=V3().crossVectors(bA,bU).normalize(),turn=basis(bU,F,new T.Quaternion()),back=turn.clone().invert()
 return{hips:q[0].clone(),turn,trunk:TRUNK.map(i=>q[i].clone().sub(q[0]).applyQuaternion(back)),ends:ENDS.map(j=>q[j+2].clone()),
  poles:ENDS.map(j=>{let v=q[j+2].clone().sub(q[j]),m=q[j+1].clone().sub(q[j]);m.addScaledVector(v,-m.dot(v)/(v.lengthSq()||1));return m.length()>.02?m.normalize():F.clone().multiplyScalar(j<9?1:-1)})}}
function mixPose(a,b,w){
 if(w<=0)return a;if(w>=1)return b
 let v=(p,q)=>p.clone().lerp(q,w);return{hips:v(a.hips,b.hips),turn:a.turn.clone().slerp(b.turn,w),trunk:a.trunk.map((p,i)=>v(p,b.trunk[i])),ends:a.ends.map((p,i)=>v(p,b.ends[i])),poles:a.poles.map((p,i)=>v(p,b.poles[i]))}}
// How they lie: on the back or the front, which way they will face, and the side they push up with
function risePlan(h,q,near){
 let lie_=readPose(q),up=V3(0,1,0).applyQuaternion(lie_.turn),on=V3(0,0,1).applyQuaternion(lie_.turn),back=on.y>=0,head=hypot(up.x,up.z)>.2?Math.atan2(up.x,up.z):Math.atan2(on.x,on.z)*(back?-1:1)
 let left=V3(1,0,0).applyQuaternion(lie_.turn).y;near||=Math.abs(left)>.15?(left<0?1:-1):Math.random()<.5?1:-1 // the lower side, if they lie on one
 return{from:lie_,kind:back?'back':'front',r:back?head+PI:head,near,at:[q[0].x,q[0].z]}}
function getUp(h,dt){
 let b=h.brawl,r=b.rise,{q}=h;r.t+=dt;h.speed=1
 pose(h);let t=r.t/r.T;if(t>=1){b.rise=null;b.t=0;return}
 if(!r.plan){ // from a bench or a towel
  let links=bones.map(([i,j])=>[i,j,q[i].distanceTo(q[j])])
  for(let i=0;i<15;i++){let leg=i>=3&&i<=8,m=leg?smooth(t*1.7):i===0||i===1||i===2?smooth((t-.12)/.88):smooth((t-.05)/.95);q[i].lerpVectors(r.from[i],q[i],m)}
  for(let n=0;n<8;n++){for(let [i,j,l] of links){s1.subVectors(q[i],q[j]);let d=s1.length();if(d>1e-4){s1.multiplyScalar(.5*(l-d)/d);q[i].add(s1);q[j].sub(s1)}}for(let p of q)p.y=Math.max(p.y,.07)}
  return}
 let {plan}=r,K=RISE[plan.kind],k=h.scale||1,s=sin(plan.r),c=cos(plan.r),B=h.body,stand=readPose(q),n=plan.near
 let sized=ENDS.map(j=>[q[j].distanceTo(q[j+1]),q[j+1].distanceTo(q[j+2])]),gone=smooth(t/.5),X=plan.at[0]+plan.slide[0]*gone,Z=plan.at[1]+plan.slide[1]*gone,at=(f,a,y)=>V3(X+(s*f+c*a)*k,y*k,Z+(c*f-s*a)*k),key=l=>through(l,t)
 let tip_=key(K.tip)*PI/180,lean=key(K.lean)*PI/180*n
 let U=V3(s*sin(tip_),cos(tip_),c*sin(tip_)),F=V3(s*cos(tip_),-sin(tip_),c*cos(tip_)),A=V3(c,0,-s);U.multiplyScalar(cos(lean)).addScaledVector(A,sin(lean))
 let near_=j=>(j===6||j===12?1:-1)===n
 let limb=(j)=>{let side=j===6||j===12?1:-1,list=K[j<9?'foot':'hand'][side===n?'near':'far'],v=[1,2,3].map(i=>key(list.map(o=>[o[0],o[i]])));return at(v[0],v[1]*side,v[2])}
 let pole=j=>{let side=j===6||j===12?1:-1,near=side===n;if(j>=9)return V3(c*side*.6-s*.8,-.1,-s*side*.6-c*.8)
  let down=plan.kind==='front'?(near?1:1-smooth((t-.3)/.12)):near?smooth((t-.34)/.14):0;down*=1-smooth((t-.62)/.14) // that knee is on the ground
  return V3(s*(.35+.65*down)+c*side*.25,.9*(1-down)-.35*down,c*(.35+.65*down)-s*side*.25)}
 let keyed={hips:at(key(K.ahead),.05*n*smooth(t/.3)*(1-smooth((t-.6)/.3)),key(K.high)),turn:basis(U,F,new T.Quaternion()),trunk:stand.trunk,ends:ENDS.map(limb),poles:ENDS.map(pole)}
 let g=mixPose(mixPose(plan.from,keyed,smooth(t/.27)),stand,smooth((t-.72)/.28)),sizes=r.sizes??=ENDS.map(j=>[r.from[j].distanceTo(r.from[j+1]),r.from[j+1].distanceTo(r.from[j+2])]),grow=smooth(t/.3)
 // an elbow or a knee swings round at a natural speed, however far it has to go
 let bend=(from,to,want,m)=>{
  let along=V3().subVectors(to,from).normalize(),flat=v=>v.addScaledVector(along,-v.dot(along)).normalize(),d=flat(want.clone()),was=(r.bends??=[])[m];if(d.lengthSq()<.5)d=was||want
  if(was){let w=flat(was.clone()),by=Math.atan2(along.dot(bG.crossVectors(w,d)),w.dot(d)),most=dt*8;if(w.lengthSq()>.5&&Math.abs(by)>most)d=w.applyAxisAngle(along,Math.sign(by)*most)}
  return r.bends[m]=d}
 q[0].copy(g.hips);TRUNK.forEach((i,m)=>q[i].copy(g.trunk[m]).applyQuaternion(g.turn).add(g.hips))
 let low=Math.min(...[0,...TRUNK].map(i=>q[i].y));if(low<.09)for(let i of [0,...TRUNK])q[i].y+=.09-low
 ENDS.forEach((j,m)=>{let [a,e]=[0,1].map(i=>sizes[m][i]+(sized[m][i]-sizes[m][i])*grow);g.ends[m].y=Math.max(.05,g.ends[m].y);reach(q,j,g.ends[m],bend(q[j],g.ends[m],g.poles[m],m),a,e);q[j+1].y=Math.max(.05,q[j+1].y)})
 h.fists=0
 // the head goes with the trunk until they look up, and each foot with its shin until it stands flat
 h.face.slerp(g.turn,1-smooth((t-.45)/.45))
 for(let m of [0,1]){
  let j=m?6:3,off=1-(near_(j)?smooth((t-.68)/.14):smooth((t-(plan.kind==='back'?.12:.36))/.14));if(off<=0)continue
  h.feet2[m].slerp(basis(bU.subVectors(q[j+1],q[j+2]).normalize(),bF.set(0,0,1).applyQuaternion(g.turn),bQ),off)}
 if(r.limp){CITY.ragdoll.hand(h,r.limp);r.limp=null}}

// ---------------------------------------------------------------- the player's legs
// onfoot.legs belongs to the body. A kick only says where the ball of the foot goes, and which way the toes point.
const footAt=[V3(.12,-1.1,-.25),V3(.12,-1.1,-.25)],footW=[0,0],turnLegs=new T.Quaternion(),turnLegsE=new T.Euler()
// The leg sweep: time, and the ball of the foot to the right, above the ground, and back
const SWEEP=[[.04,.2,.2,-.15],[.15,.52,.2,-.42],[.27,.02,.24,-.86],[.35,-.36,.26,-.66],[.44,-.28,.2,-.3]]
function aimLegs(dt){
 let k=kick,t=k?k.t:0,legs=onfoot.legs;if(!legs)return
 let low_=parry?.back==='sweep'
 turnLegsE.set(low_?0:clamp(cam.rotation.x,-.9,.6)*(k?.kind==='slide'||k?.kind==='drop'?.35:.72),yaw,cam.rotation.z,'YXZ');turnLegs.setFromEuler(turnLegsE)
 // in a jump the foot goes for the chest of whoever is right in front, not over their head
 let low=null;if(k&&!k.spent&&(k.kind==='fly'||k.kind==='drop'||k.kind==='wall')){let h=personAhead(2.2,.75,2);if(h)low=1.15*(h.scale||1)+(h.up??ground(h.x,h.z))-cam.position.y}
 for(let i of [0,1]){
  let want=null,knee=null,toe=[.05,1,-.22]
  // seen from the eye: x right, y up, z back. The right foot kicks, the left is drawn up in a leap.
  if(low_){let t=parry.t;if(i&&t>.04&&t<.44){want=at_(SWEEP,t);want[1]+=hero.y-cam.position.y;toe=t<.2?[-.35,.15,-1]:[-1,.35,-.45]}} // from outside, low, and through
  else if(k?.kind==='slide'){if(i)want=[.08,-.24,-.98]}
  else if(k?.kind==='vault'){let on=t>.02&&t<.46;if(on&&(k.hand===undefined||k.hand!==i)){want=[(i?.1:-.1),-.42,-1.02];toe=[i?.1:-.1,1,-.3]}}
  else if(k?.kind==='stomp'||k?.kind==='stomped'){let q=k.kind==='stomp'?smooth(t/.12):1-smooth(t/.28);want=[(i?.11:-.11),-1.02-.1*q,-.3-.12*q];toe=[i?.1:-.1,.25,-1];if(q<.1)want=null}
  else if(k?.kind==='drop'){want=i?[.06,-.4,-1.28]:[-.1,-.62,-1.1];toe=i?[-.3,.9,-.35]:[-.55,.7,-.5];knee=i?[-.2,.7]:[-.95,.8]} // both legs out ahead, one straight, the other shorter with the knee a little bent
  else if(k){
   let q=k.kind==='front'?smooth(t/.17)*(1-smooth((t-.24)/.26)):smooth(t/.13)*(1-smooth((t-k.T+.2)/.2)),up=k.kind==='front'?smooth(t/.09):1
   if(i)want=[.09-.05*q,-.68+.44*q+.05*up,-.41-.52*q]
   else if(k.kind!=='front'){want=[-.16,-.78,-.48];toe=[-.1,-.35,-1]}
   if(k.kind==='front'?t>.38:t>k.T-.12)want=null}
  if(low!==null&&want&&(i||k.kind==='drop')){let y=clamp(low-(i?0:.18),-1.2,want[1]);if(y<want[1]){want[1]=y;want[2]=Math.max(want[2],-.2-Math.sqrt(Math.max(.1,(i?.92:.8)**2-(y+.68)**2)))}}
  footW[i]+=((want?1:0)-footW[i])*(1-Math.exp(-dt*(want?24:12)))
  if(want){s1.set(...want);if(footW[i]<.2)footAt[i].copy(s1);else footAt[i].lerp(s1,1-Math.exp(-dt*38));footAt[i].toe=toe}
  if(footW[i]<.02||!walk){footW[i]=0;legs[i].aim=null;continue}
  let p=s2.copy(footAt[i]).applyQuaternion(turnLegs).add(cam.position),d=s3.set(...footAt[i].toe||toe).normalize().applyQuaternion(turnLegs)
  legs[i].aim={x:p.x,y:p.y,z:p.z,w:footW[i],toe:{x:d.x,y:d.y,z:d.z},knee}}}
// Loose arms, called by drawHands for each hand: [x, y, z, curl, bind] seen from the eye, F
// fingers, N palm. bind 1 follows the view, 0 hangs from the body
const aF=V3(),aN=V3()
function arm(i,P,F,N){
 let side=i?1:-1,mix=(x,y,z,f,n,c,t)=>{P[0]+=(x-P[0])*t;P[1]+=(y-P[1])*t;P[2]+=(z-P[2])*t;F.lerp(aF.set(...f),t);N.lerp(aN.set(...n),t);P[3]=P[3].map((v,k)=>v+(c[k]-v)*t);if(P.length>4)P[4]+=(1-P[4])*t}
 CITY.carjack?.arm(i,mix);CITY.police?.arm(i,mix)
 if(ready>.02&&!toss?.h)mix(side*.20,-.255+.008*sin(clock*3+i*2),-.42-(i?0:.06),[-side*.3,.62,-1],[-side,-.15,.12],onfoot.fist,ready*.95)
 let grabs=toss&&!toss.h?smooth(toss.t/.1)*(1-smooth((toss.t-.3)/.2)):0 // whoever reaches out with the left hand has what is in the right one up and ready
 if(CITY.weapons?.pose(i,mix,Math.max(ready,grabs),onfoot.fist))P[3]=onfoot.fist.slice()
 if(kick&&kick.kind!=='slide'&&kick.kind!=='drop')mix(side*.31,-.29,-.40,[-side*.15,.5,-1],[-side*.7,-.6,-.1],onfoot.fist,smooth(kick.t/.1)*(1-smooth((kick.t-kick.T+.2)/.2)))
 if(hero.dodge)mix(side*.2,-.24,-.4,[-side*.3,.8,-1],[-side*.3,-.3,-1],onfoot.fist,smooth(hero.dodge.t/.06))
 if(parry?.back&&i&&parry.back!=='sweep'&&parry.back!=='armed'){
  let k=parry,t=k.t,on=smooth(t/.06)*(1-smooth((t-k.T+.12)/.12)),[x,y,z,a,b,c]=at_(k.back==='elbow'?ELBOW_IN:TAKEN,t)
  if(k.back==='elbow'){let [u,up]=at_(WITH_IT,t);arms[1].pole=on>.5?[a-.19*cos(u),b+.32-up,c-.1+.19*sin(u)+up]:null; // from the shoulder
   s1.set(x-a,y-b,z-c).normalize();mix(x,y,z,s1.toArray(),[0,-1,-.1],onfoot.fist,on)}
  else{ // the fingers go on from the forearm, and the thumb is on the side of the baton
   s1.set(a,b,c).normalize();s2.set(x-.18,y+.27,z);s2.addScaledVector(s1,-s2.dot(s1)).normalize();s3.crossVectors(s1,s2);let open=0;mix(x,y,z,s2.toArray(),s3.toArray(),onfoot.fist.map((v,j)=>v+([.2,.3,.2][j]-v)*open),on)}}
 if(parry?.back&&!i){let k=parry,a=smooth(k.t/.05),b=smooth((k.t-.03)/.13);mix(-.02-.4*b,-.12-.05*b,-.5+.06*b,[.25,1,-.45],[-.9,0,-.45],[.5,.6,.4],a*(1-smooth((k.t-.22)/.13)))} // the back of the forearm, from the middle outwards
 if(parry?.meet&&(parry.side>0)===!!i){ // the forearm stands up, or hangs down for a low blow, and tips outwards with it. The hand is a little beyond the point where they touch
  let k=parry,v=smooth((k.t-k.meet)/.12),[x,y,z]=meetAt(k),low=lowBlow(k.kind)?-1:1,f=[k.side*(-.1+.5*v),low,-.45+.1*v],l=hypot(...f)/.1
  mix(x+f[0]/l,y+f[1]/l,z+f[2]/l,f,[-k.side*(.9-.6*v),-.1,.35+.6*v],onfoot.fist,smooth(k.t/.06)*(1-smooth((k.t-k.meet-.2)/.14)))}
 let held=toss||(kick||parry&&!parry.swing?null:loose),off=held?.gone?1-smooth(held.gone.since/.14):1 // after letting go the hands drop away
 let has=i&&armed()
 if(toss&&!toss.h){if(!has)mix(side*(armed()?.02:.1),-.13-(i?.05:0),-.5,[-side*.35,.75,-1],[-side*.75,-.15,-.65],[1.05,1.2,.7],smooth(toss.t/.12)*(1-smooth((toss.t-.22)/.28)))} // nothing there
 else if(held?.back){ // a hand on each shoulder
  let k=held,on=smooth(k.t/.08)*off,h=k.h
  if(on>0&&k.last){s1.copy(h.q[i?9:12]);s1.y+=.05+(h.up??ground(h.x,h.z));s1.sub(cam.position).applyQuaternion(eyeTurn.copy(cam.quaternion).invert());if(has)mix(s1.x+.07,s1.y-.03,s1.z+.12,[-.3,.62,-1],[-1,-.15,.12],onfoot.fist,on) // the fist against the shoulder, with the thing upright beside it
   else mix(s1.x,s1.y+.03,s1.z+.07,[-side*.2,-.15,-1],[-side*.15,-1,-.1],[.55,.7,.4],on)}}
 else if(held){ // one hand on the wrist, the other further up the sleeve
  let k=held,q=k.h.q,j=k.h.brawl?.hand?12:9,near=(i?1:-1)===k.side,base=k.h.up??ground(k.h.x,k.h.z),on=smooth(k.t/.07)*off
  if(on>0&&k.last){
   s1.copy(q[j+2]).lerp(q[j+1],near?.62:.12);s1.y+=base;s2.subVectors(q[j+1],q[j+2]).normalize()
   s1.sub(cam.position).applyQuaternion(eyeTurn.copy(cam.quaternion).invert());s2.applyQuaternion(eyeTurn)
   // the palm lies on the arm from outside, fingers round it
   let palm=[-side,-.1,-.25],l=palm[0]*s2.x+palm[1]*s2.y+palm[2]*s2.z;palm=[palm[0]-s2.x*l,palm[1]-s2.y*l,palm[2]-s2.z*l]
   let f=[0,.55,-1],m=f[0]*s2.x+f[1]*s2.y+f[2]*s2.z;f=[f[0]-s2.x*m*.7,f[1]-s2.y*m*.7,f[2]-s2.z*m*.7]
   mix(s1.x-palm[0]*.045-f[0]*.07,s1.y-palm[1]*.045-f[1]*.07,s1.z-palm[2]*.045-f[2]*.07,f,palm,[.95,1.15,.7],on)}}
 if(barge&&((barge.at===null?(barge.h.x-person.x)*cos(yaw)-(barge.h.z-person.z)*sin(yaw):barge.side)>0)===!!i){ // out towards the nearer shoulder, a push off it, and back
  let k=barge,{h}=k,since=k.at===null?-1:k.t-k.at,up=h.up??ground(h.x,h.z),away=j=>hypot(h.q[j].x-cam.position.x,h.q[j].z-cam.position.z)
  let on=since<0?smooth(1-(hypot(h.x-person.x,h.z-person.z)-PAST.meet)/1.3):1-smooth((since-.14)/.2)
  if(since<.05){s1.copy(h.q[away(9)<away(12)?9:12]);s1.y+=up;s1.sub(cam.position).applyQuaternion(eyeTurn.copy(cam.quaternion).invert());s1.clampLength(0,.66);k.met=s1.toArray()}
  let [x,y,z]=k.met,push=smooth(since/.1);mix(x+side*.1*push,y-.04*push,Math.min(z,-.3)+.07,[-side*.25,1,-.4],[-side*.1,-.35,-1],[.15,.2,.25],on)}
 CITY.riders?.arm(i,mix);CITY.breakin?.arm(i,mix)
 if(has&&!CITY.weapons.aiming)P[3]=onfoot.fist.slice() // it never opens round what it holds
 return P}
const eyeTurn=new T.Quaternion()

// In the air it is the foot itself that has to touch them: a sole against somebody's trunk, head, arm or leg.
// Parts of a person: between which joints, and how thick
const LIMBS=[[0,1,.17],[1,2,.12],[9,10,.06],[10,11,.05],[12,13,.06],[13,14,.05],[3,4,.09],[4,5,.06],[6,7,.09],[7,8,.06]],SOLE=.1
const soles=[V3(),V3()],m1=V3(),m2=V3(),m3=V3()
function footMeets(k){
 let best=null
 for(let i of k.kind==='drop'?[0,1]:[1]){
  let now=m1.copy(footAt[i]).applyQuaternion(turnLegs).add(cam.position),was=k.seenAt===undefined?now:soles[i],steps=Math.min(4,Math.ceil(now.distanceTo(was)/.1)||1)
  if(footW[i]>.55)for(let h of people){
   if(best||h.rag||h.brawl?.rise||k.hit.has(h)||hypot(h.x-now.x,h.z-now.z)>1.2)continue
   let up=h.up??ground(h.x,h.z)
   for(let n=1;n<=steps&&!best;n++){let f=m2.lerpVectors(was,now,n/steps);f.y-=up
    for(let [a,b,r] of LIMBS){let A=h.q[a],D=m3.subVectors(h.q[b],A),u=clamp(((f.x-A.x)*D.x+(f.y-A.y)*D.y+(f.z-A.z)*D.z)/(D.lengthSq()||1),0,1);if(hypot(A.x+D.x*u-f.x,A.y+D.y*u-f.y,A.z+D.z*u-f.z)<r+SOLE&&!between(h,[f.y+up-hero.y])){best=h;break}}}}
  soles[i].copy(now)}
 k.seenAt=k.t;return best}

// ---------------------------------------------------------------- every frame
function step(dt){
 CITY.bystanders?.step(dt);CITY.gunfire?.step(dt);CITY.spray?.step(dt);CITY.armed?.signs(dt)
 clock+=dt
 if(out){ // knocked out: the picture goes, and comes back with the street quiet again
  out.t+=out.word?dt*.6:dt;keys={};vx*=Math.exp(-dt*6);vz*=Math.exp(-dt*6);hero.dip=Math.min(.62,out.t*1.6);hero.roll=out.word?0:Math.min(.5,out.t*.9)
  if(out.t>1.1&&!out.done){out.done=true;for(let h of [...brawlers])if(!h.seated)release(h);if(!out.word)health=.7;pitch=0;if(out.rest)onfoot.backToRest(out.rest);out.then?.()}
  if(out.t>2.1){out=null;hero.roll=0}}
 if(eased){hurtAt+=dt;eased=false} // no healing in slow motion, and the wait for it stands still too
 else if(clock-hurtAt>4)health=Math.min(1,health+dt*.12)
 let {x,z}=walk?person:pos
 for(let h of brawlers)if(!h.brawl||hypot(h.x-x,h.z-z)>118&&!h.seated)release(h) // a carjacker goes on driving
 if((step.tidy=(step.tidy||0)+dt)>1){step.tidy=0;let all=new Set(people);for(let h of brawlers)if(!all.has(h)){brawlers.delete(h);front.delete(h);let b=h.brawl;if(b?.flung)caught(h);h.brawl=null;h.fists=0;h.tossed=false;h.rag=h.hit=null;if(b)Object.assign(h,b.was,{x:h.homeX,z:h.homeZ,along:0,px:undefined,yaw:undefined})}}
 if(!walk)kick=null
 halted=walk||measured>.6?0:halted+dt
 if(clock-pressed<.3&&(parry||free())&&arms.every(o=>o.blow>=o.T*.62)){pressed=-9;onfoot.punch(hero.clicked)}
 boxing.step(dt,toss?0:ready,kick);leaveTrail()
 if(toss)throwStep(dt)
 if(barge)bargeStep(dt)
 fall(dt)
 if(parry)parryStep(dt)
 takenStep();CITY.weapons?.step(dt);keepsMoving(dt)
 stones(dt)
 if(walk&&(step.plan=(step.plan||0)-dt)<=0){step.plan=.3;if(brawlers.size){lineUp();places()}}
 // C in mid-air: a leg out in front until the ground, where the slide takes over
 if(!kick&&walk&&hero.skid&&!hero.grounded&&!hero.run&&!hero.tuck&&hero.mode==='foot'&&hero.air>.05){kick={kind:'drop',t:0,T:9,hit:new Set(),spent:clock<nextJump};impactSound('jump',2,person)}
 if(kick?.kind==='stomp')stomp(kick,dt)
 if(kick){
  let k=kick;k.t+=dt
  if(k.kind==='drop'&&hero.grounded&&k.T===9)k.T=k.t+.25 // the landing itself still counts
  let wide=k.kind==='slide',drop=k.kind==='drop',jump=drop||k.kind==='fly'||k.kind==='wall'
  if(jump&&!k.spent)seeJump(k)
  // a jump is good for one person, and then it takes a moment before the next
  let on=k.kind==='stomp'||k.kind==='stomped'?false:k.kind==='vault'?k.t>.08&&k.t<.55&&!k.hit.size:k.kind==='front'?k.t>.12&&k.t<.26&&!k.hit.size:k.t>.05&&!k.spent&&!(jump&&k.hit.size)
  if(on)CITY.baboons?.kicked(k)
  if(on){let h=jump?footMeets(k):personAhead({front:1.5,slide:1.35,vault:1.6}[k.kind],wide?.5:.6,k.kind==='vault'?1.9:1.1,k.hit)
   if(h&&!jump&&k.kind!=='vault'&&between(h,[wide?.35:.9]))h=null
   if(h){k.hit.add(h);let [lx,lz]=looking(),go=hypot(vx,vz),ux=go>2?vx/go:lx,uz=go>2?vz/go:lz
    if(k.side){let s=k.side*.9;[ux,uz]=[lx-lz*s,lz+lx*s]} // A or D: the kick sends them that way
    if(wide){let s=(h.x-person.x)*-uz+(h.z-person.z)*ux<0?-1:1;[ux,uz]=[ux-uz*s*.9,uz+ux*s*.9];vx*=.72;vz*=.72} // swept aside, so that the slide goes past
    let how=land(h,ux,uz,k.kind);if(jump)nextJump=clock+JUMP_REST
    if(how==='blocked'){vx*=-.3;vz*=-.3;hero.jolt=-1.6} // bounced off
    else if(how==='missed');
    else if(drop){slower(.16,go);vx*=.8;vz*=.8}else if(!wide){slower(.16,go);if(k.kind==='front'){vx*=.6;vz*=.6}else if(k.kind!=='vault'){vx*=.45;vz*=.45;vy=Math.max(vy,1.2)}}}}
  if(k.t>k.T||(wide?!hero.slide:drop?!hero.grounded&&!hero.skid&&k.t>.4||hero.tuck||hero.run:k.kind!=='front'&&k.kind!=='stomped'&&k.kind!=='vault'&&hero.grounded&&k.t>.12)||hero.mode!=='foot'&&k.kind!=='vault')kick=null}
 let close=fighting().filter(h=>!h.rag&&!(h.police&&CITY.police.calm)&&hypot(h.x-x,h.z-z)<5.5),near=close.length>0,up=(near||CITY.baboons?.close)&&walk&&!running&&hero.mode==='foot'&&hero.grounded&&!hero.slide&&!hero.tuck&&!hero.lies
 ready+=((up?1:0)-ready)*(1-Math.exp(-dt*7))
 let fight=api.fight=near&&walk&&!holdsOn();api.hint=[CITY.weapons?.hint,fight?`${CITY.weapons?.click?`Click　${CITY.weapons.click}　 ·　`:''}F　${CITY.weapons?.use||'Hit'}　 ·　Q　Dodge　 ·　R　Counter, on red　 ·　X　Slow motion　 ·　Shift　Run`:''].filter(Boolean).join('　 ·　')}
// Real time per frame, not game time: a blow that lands holds everything still for an instant, and there is a
// moment of slow motion for a dodge, a throw and the last blow
function tempo(elapsed){
 let f=focusing;if(f>0){focusing=Math.max(0,f-elapsed);focus=focusing/FOCUS.lasts;if(!focusing||!walk||out){focusing=0;if(!walk||out)focus=0}}
 eased=stop>0||slow>0||f>0;if(stop>0){stop-=elapsed;return .04}if(slow>0){slow-=elapsed;return .3}
 return f>0?1-(1-FOCUS.pace)*smooth((FOCUS.lasts-f)/.2)*smooth(f/.35):1}
// Slow motion that has to be earned, like Reaction Time in Mirror's Edge: X, once the ring round it is full. It fills while the
// player keeps up a run, and with every vault, wall run, slide and roll on the way, every counter and everybody who goes down.
// lasts: seconds of real time. pace: how fast everything goes meanwhile. The rest are shares of the ring: run for a second at FAST_RUN.
const FOCUS={lasts:3.5,pace:.33,run:1/38,move:.07,good:.14,perfect:.25,down:.1},FAST_RUN=5.2
let focus=0,focusing=0,moved='',movedAt=-9
const earn=n=>{if(focusing<=0)focus=Math.min(1,focus+n)}
function keepsMoving(dt){
 let go=hypot(vx,vz);if(!walk||out)return
 if(go>FAST_RUN)earn(FOCUS.run*(hero.rush||0)*dt)
 let now=hero.mode==='move'?hero.move?.kind:hero.run?'wall':hero.slide?'slide':hero.tuck&&!hero.tuck.wild?'roll':'';if(now===moved)return
 if(now&&clock-movedAt>.8){earn(FOCUS.move);movedAt=clock}moved=now}
function slowDown(){if(focus<1||focusing>0||!walk||paused||out)return;focusing=FOCUS.lasts;impactSound('jump',7,person)}

document.head.insertAdjacentHTML('beforeend',`<style>
#hurt9,#dark9{position:absolute;inset:0;pointer-events:none;opacity:0}#hurt9{z-index:3;background:radial-gradient(ellipse at center,transparent 42%,#a5150bb0 100%)}
#side9 i{position:absolute;z-index:3;pointer-events:none;top:24%;height:52%;width:9%;opacity:0}#side9 i:first-child{left:0;background:radial-gradient(ellipse at left,#ffb02ecc,transparent 70%)}#side9 i:last-child{right:0;background:radial-gradient(ellipse at right,#ffb02ecc,transparent 70%)}
#dark9{z-index:8;background:#0b1114;display:flex;align-items:center;justify-content:center;font:italic 900 34px Arial}
#catch9{position:absolute;left:50%;top:60%;transform:translateX(-50%);z-index:4;pointer-events:none;background:#2cb67d;color:#14252a;border-radius:8px;padding:7px 13px;font:bold 15px Arial}#catch9.bold{background:#ffb02e}#catch9[hidden],#ring9[hidden]{display:none}
#ring9{--sign:#fff;position:absolute;left:50%;top:60%;width:180px;height:180px;margin:-90px 0 0 -90px;z-index:4;pointer-events:none;overflow:visible}#ring9 circle{fill:none;stroke:var(--sign);stroke-width:4;filter:drop-shadow(0 0 1.5px #000)}#ring9 .spot{fill:#14252ab0;stroke-width:3}#ring9 .core{stroke:none;fill:var(--sign);opacity:0}#ring9 text{font:bold 24px Arial;fill:var(--sign);text-anchor:middle}#ring9 .key{transition:transform .06s ease-out}
#ring9.now{--sign:#ff2a1f}#ring9.now .key{transform:scale(1.4)}#ring9.now.best .key{transform:scale(1.62)}#ring9.now .core{opacity:1}#ring9.now text{fill:#fff}#ring9.now .spot{stroke:#fff}
#ring9.late{--sign:#9fabb0}#ring9.late .key{transform:scale(.82)}#ring9.late .edge{stroke-dasharray:5 5}#ring9.button text,#ring9.button .core{display:none}#ring9.button .spot{fill:none}#ring9.button{position:fixed;margin:0;top:0;left:0;z-index:9}
#touch #moves9 button[data-sign]{transition:transform .06s ease-out}#touch #moves9 button[data-sign~=now]{background:#ff2a1f;color:#fff;border-color:#fff;transform:scale(1.18)}#touch #moves9 button[data-sign~=best]{transform:scale(1.32)}#touch #moves9 button[data-sign~=late]{background:#5d686d;transform:scale(.9)}
#focus9{position:absolute;right:24px;bottom:26px;width:58px;height:58px;z-index:4;opacity:0;transition:opacity .3s;pointer-events:none;overflow:visible;border:0;padding:0;background:none}#focus9.on{opacity:1}body:has(#focus9.on) #hint{margin-right:62px}
#focus9 circle{fill:#14252a90;stroke:#ffffff40;stroke-width:5}#focus9 .got{fill:none;stroke:#fff;stroke-linecap:round;transform:rotate(-90deg)}#focus9 text{font:bold 21px Arial;fill:#ffffffa0;text-anchor:middle}
#focus9.full .got{stroke:#6fd3ff}#focus9.full text{fill:#fff}#focus9.full svg{animation:focus9 1.4s ease-in-out infinite}#focus9 svg{width:100%;height:100%;overflow:visible}@keyframes focus9{50%{transform:scale(1.13)}}
#slow9{position:absolute;inset:0;z-index:2;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,transparent 38%,#0d3a5cb8 100%)}
@media(prefers-reduced-motion:reduce){#focus9.full svg{animation:none}}</style>`)
document.body.insertAdjacentHTML('beforeend','<div id="hurt9"></div><div id="side9"><i></i><i></i></div><div id="dark9" role="status"></div><div id="catch9" hidden></div><svg id="ring9" viewBox="-90 -90 180 180" hidden><g class="key"><circle class="spot" r="24"/><circle class="core" r="20"/><text y="9">R</text></g><circle class="edge" r="80"/></svg><div id="slow9"></div><button id="focus9" tabindex="-1" aria-label="Slow motion"><svg viewBox="-30 -30 60 60"><circle r="24"/><circle class="got" r="24" pathLength="100" stroke-dasharray="0 100"/><text y="7.5">X</text></svg></button>')
const [hurtBox,darkBox,catchBox,ringBox]=['hurt9','dark9','catch9','ring9'].map(k=>document.getElementById(k)),edge=ringBox.querySelector('.edge')
// The counter: a ring closes on a circle with an R in it, which lights up red and grows for as long as R will counter,
// most of all when the ring is as big as the circle. The fist or the baton flashes red with it, see glint(). Grey and small
// means too late, which stays for a moment after the blow.
// Always at the same speed and in the same colours for a feint as well, until it is pulled. On a touch screen it is the
// button that lights up.
const SPOT=36,CLOSING=116,LATE=.45 // how big the ring is when it meets the circle, how much it shrinks in a second, how long the grey stays
let ringShown='',ringAt=null,ringOn=false,ringFor=null,missed=-9,grabButton=null
function ring(h){
 let t=h?due(h):0;if(h&&(t>=SHOWN||t<=0))h=null
 if(h){ringFor=h;missed=-9}
 else if(ringFor){if(ringFor.brawl?.done&&clock-hurtAt<.05)missed=clock;if(!ringFor.brawl||ringFor.brawl.done||!onItsWay(ringFor))ringFor=null}
 let late=!h&&!out&&clock-missed<LATE,on=!!h||late
 if(ringOn!==on){ringBox.toggleAttribute('hidden',!(ringOn=on));if(!on)grabButton?.removeAttribute('data-sign')}
 if(!on){ringAt=null;ringShown='';return}
 grabButton??=document.querySelector('#touch [data-does=r]')
 let place=document.body.classList.contains('afoot')&&grabButton?.offsetParent?'button':''
 if(place&&!ringAt){let b=grabButton.getBoundingClientRect();ringAt=true;ringBox.style.transform=`translate(${b.x+b.width/2-90}px,${b.y+b.height/2-90}px)`}else if(!place)ringBox.style.transform=''
 let good=h&&timing(h),how=late||t<SHUT[tool(h)?1:0]?'late':good==='perfect'?'now best':good==='good'?'now':'soon',shown=how+' '+place
 if(shown!==ringShown){ringBox.setAttribute('class',ringShown=shown);if(place)grabButton.setAttribute('data-sign',how)}
 edge.setAttribute('r',Math.max(4,late?18-(clock-missed)*20:SPOT+(t-HIT)*CLOSING).toFixed(1))}
let shownHurt=0,shownDark=0
// The ring round the X: there in a fight, when it is full, and for a moment whenever something has been earned
const focusBox=document.getElementById('focus9'),focusGot=focusBox.querySelector('.got'),slowBox=document.getElementById('slow9');let focusShown='',focusSeen=-9,focusWas=0,slowShown=0
focusBox.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();slowDown()})
function drawFocus(){
 if(focus>focusWas+.03)focusSeen=clock;if(Math.abs(focus-focusWas)>.004||focus===0||focus===1){if(focus!==focusWas)focusGot.setAttribute('stroke-dasharray',(100*focus).toFixed(1)+' 100');focusWas=focus}
 let show=walk&&!out&&!paused&&(focus>=1||focusing>0||clock-focusSeen<2.5||api.fight)?'on'+(focus>=1||focusing>0?' full':''):'';if(show!==focusShown){focusBox.className=focusShown=show;focusBox.style.pointerEvents=show.includes('full')&&CITY.touch?'auto':''}
 let deep=focusing>0?smooth((FOCUS.lasts-focusing)/.2)*smooth(focusing/.35):0;if(deep!==slowShown)slowBox.style.opacity=slowShown=deep}
// What is about to hit the player flashes red for as long as R will counter it
const GLINT={size:.34,color:0xff2417}
let glintOn=null,glintFor=null
{let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.18,'#ffb0a8');r.addColorStop(.42,'#ffffff70');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64)
  glintOn=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),color:GLINT.color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));glintOn.userData.solid=false;glintOn.renderOrder=5;glintOn.visible=false;S.add(glintOn)} // there from the start, so that the first blow doesn't wait for the graphics card
function glint(h){
 let on=h&&timing(h)!=='none'&&!quick(h.brawl)?h:null;if(!on){glintOn.visible=false;glintFor=null;return}
 let home=on.body?.lods[0].parent||S;if(glintOn.parent!==home)home.add(glintOn)
 if(glintFor!==on){glintFor=on;glintOn.userData.at=clock}
 let b=on.brawl,j=b.kind==='kick'?b.hand?8:5:b.kind==='charge'?1:b.hand?14:11,p=glintOn.position.copy(on.q[j]);p.y+=on.up??ground(on.x,on.z)
 if(tool(on)&&b.club&&b.kind!=='kick')p.addScaledVector(b.club,on.baton?.3:.14)
 s1.subVectors(cam.position,p).normalize();p.addScaledVector(s1,.09);glintOn.scale.setScalar((GLINT.size+(on.baton?.12:0))*(1+.7*Math.exp(-(clock-glintOn.userData.at)*14)));glintOn.visible=true}
const sideBoxes=[...document.getElementById('side9').children],shownSide=[0,0]
function draw(dt,elapsed){
 boxing.view();aimLegs(dt);CITY.chasers?.kicks(dt)
 flash*=Math.exp(-dt*5)
 // a glow at the edge of the picture for a blow that comes from out of sight there
 let from=[0,0];if(walk&&!out)for(let h of brawlers){let b=h.brawl;if(!b||h.rag||b.act!=='wind'&&b.act!=='strike'&&!(b.act==='stone'&&b.t>.45&&!b.thrown)||!offScreen(h))continue;let i=(h.x-person.x)*cos(yaw)-(h.z-person.z)*sin(yaw)>0?1:0;from[i]=Math.max(from[i],smooth(b.act==='strike'?1:b.act==='stone'?(b.t-.45)*3:b.t/b.long*1.3))}
 for(let i of [0,1])if(Math.abs(from[i]-shownSide[i])>.02||!from[i]&&shownSide[i])sideBoxes[i].style.opacity=shownSide[i]=from[i]
 let red=walk?clamp((1-health)*.95+flash*.35,0,1):0,dark=out?smooth((out.t-.35)/.6)*(1-smooth((out.t-1.5)/.6)):0
 if(Math.abs(red-shownHurt)>.004||!red&&shownHurt)hurtBox.style.opacity=shownHurt=red
 if(dark!==shownDark){darkBox.style.opacity=shownDark=dark;darkBox.textContent=dark?out.word||'Knocked out':''}
 let able=walk&&!out&&!toss&&!parry&&!kick&&canGrab(),next=able?threat():null;ring(next);glint(next);drawFocus()
 let gun=able&&!next?gunpoint():null,bold=!!gun&&odds(gun)<.6,soon=!gun?'':bold?'R　Grab the gun　 ·　Risky':'R　Grab the gun'
 catchBox.classList.toggle('bold',bold);if(catchBox.hidden===!!soon)catchBox.hidden=!soon
 if(soon&&catchBox.textContent!==soon)catchBox.textContent=soon}
// Bitten, or hit by something that did not come from the player, along (dx, dz): nobody is angry with anybody for it, and the police don't come
function maul(h,dx,dz,much){
 if(h.rag||h.seated||h.tossed)return
 let b=involve(h,false);if(b.lay||b.rise||b.out)return
 b.hp-=much;impactSound('punch',8,h)
 if(b.hp>0){layDown(h,'fall',dx,dz);return}
 letsGo(h,dx,dz);front.delete(h);topple(h,dx,dz,'punch');b.rag=h.rag;b.out=true;b.t=0;b.wait=chance(14,22);b.act='down'}
// a hard landing: n is the share of the health it costs
const fell=(n,how)=>{if(out)return;health-=n;hurtAt=clock;flash=1;knockedOut();if(out)out.rest=how==='fall'?onfoot.rested:how?.wake}
const api={moves:PUNCHED,tool,gang,grip,held,baton,MOST,arrest,fighting,go,face,unwatch,resume,count:k=>{let n=0;for(let h of brawlers)if(h.brawl?.act==='watch'&&(k==='near'?h.brawl.near:h.brawl.kind9===k))n++;return n},COUNTER,ledge,carried:h=>!!holds(h)?.over,hurt:fell,shot,kickOff,pelt,willFight,STYLES,styleOf,free,blocked,reach,alarm,attack,draws,brawlers,live,land,move,punch,blow,press:()=>{pressed=clock},hands:h=>toss?.h===h||barge?.h===h||parry?.h===h||loose?.h===h||kick?.h===h||!!kick?.hit.has(h),focus:slowDown,shoulders,dodge,grab:seize,arm,step,draw,tempo,hint:'',isWoman,gritOf,involve,release,state:()=>({health,kick:kick?.kind,out:!!out,falling:falling.length,toss:toss&&{t:toss.t,hit:!!toss.h,back:!!toss.back},parry:parry&&{t:parry.t,strike:parry.strike},ready,slow})}
Object.assign(api,{maul,knockOff,weight,safe:()=>clock<safeUntil}) // for city/baboons.js
return api})()
