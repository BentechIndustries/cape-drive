// People who see the player being violent. Everybody has a nature of their own (natureOf), which stays the same:
//
//   runner  gets away, or backs off if it is only a scuffle some way off
//   loud    backs off to a few metres and shouts
//   film    keeps a distance and holds up a phone
//   helper  steps in, if not enough others have. Mostly a man
//   calm    stops and looks on, or doesn't care and walks on
//
// What each of them does also depends on how bad it is: fear() adds up what they see with what has happened in the last
// minute. Only those who can see it or are near enough to hear it take any notice. city/combat.js says when something
// happens (alarm), moves everybody who runs or fights, and asks watch() here to move those who look on (act 'watch').
// A shot is another matter. Whatever their nature, everybody who hears it (shots) runs, or ducks (act 'duck') and runs later.
CITY.bystanders=(()=>{
const {hero}=onfoot,fight=CITY.combat,chance=(a,b)=>a+Math.random()*(b-a)
const SHARE={men:{runner:.28,loud:.2,film:.14,helper:.16,calm:.22},women:{runner:.52,loud:.17,film:.11,helper:.07,calm:.13}} // out of all men, and of all women
const HELP={near:15,most:2} // from how near helpers step in, and how many in one go
// When it is a woman who is attacked, others join them: how many of the men of each nature, from further off, and more in one go. Of the women it is so many times less
const FOR_HER={joins:{helper:1,loud:.55,film:.4,calm:.45,runner:.06},women:.3,near:26,most:4}
const SIGHT=34,HEAR=[10,16,24] // metres. HEAR: a punch, somebody knocked out or thrown, somebody thrown off a ledge
const BAD=[0,1,2],ADDS=[.3,.9,1.6],CALMS=.045 // how bad each of the three is, what it leaves behind, and how fast that goes away, per second
const PANIC=2.6 // the fear from which most of those who looked on run as well
const KEEP={runner:9,loud:5.5,film:4.6,calm:3.4} // how much room they leave the player
const SHOT={far:75,most:26,ducks:[.5,.3],near:10} // how far off people run from a shot, how many at most, and how many of them duck: within so many metres, and further off
const FILMING=4,CURIOUS=3 // most phones, and most people who come nearer for a better look
let clock=0,dread=0,helped=[],lastWord=-9
const you=()=>walk?person:pos
const feet=h=>h.up??(mall?.on?0:gnd(h.x,h.z))
const any=a=>a[Math.floor(Math.random()*a.length)]
function natureOf(h){
 if(h.nature)return h.nature
 let n=Math.random(),share=SHARE[fight.isWoman(h)?'women':'men'];for(let k in share)if((n-=share[k])<0){h.nature=k;break}
 h.nature??='calm';if(h.nature==='helper'&&h.peaceful)h.nature=Math.random()<.5?'loud':'runner'
 return h.nature}

// ---------------------------------------------------------------- they notice
// How somebody knows of it: 2 has seen it, 1 has only heard it, 0 not at all
function notices(h,x,z,level){
 let d=hypot(h.x-x,h.z-z);if(d>SIGHT||walk&&Math.abs(feet(h)-hero.y)>4)return 0
 let r=h.yaw??h.r,ahead=(x-h.x)*sin(r)+(z-h.z)*cos(r)>-.5*d,heard=d<HEAR[level]
 return d<3||(ahead||heard)&&clearPath(x,z,h.x,h.z,.5,true)===1?2:heard?1:0}
// Something happened at x, z. defence: the player hit back at somebody who had started it. level: 0 a blow, 1 somebody is
// knocked out or thrown, 2 thrown off a ledge. her: the player has attacked a woman
function see(x,z,defence,level=0,her=false){
 CITY.strollers?.trouble(x,z,level,defence);if(!defence)dread=Math.min(4,dread+ADDS[level])
 let fear=BAD[level]+.5*dread
 for(let h of people){
  if(h.rag||h.rest||h.tough||h.guard||h.party||h.post?.theft||h.crew||h.seated||h.tikkop||h.brawl&&h.brawl.act!=='watch')continue // guards have eyes and ears of their own
  if(h.saw&&clock-h.saw.at<9&&fear<h.saw.fear+.7&&!(her&&!h.saw.her)){if(h.brawl)h.brawl.until=Math.max(h.brawl.until,clock+chance(5,9));continue}
  let how=notices(h,x,z,level);if(!how)continue
  h.saw={at:clock,fear,her};react(h,hypot(h.x-x,h.z-z),fear,how,defence,her)}}
function react(h,d,fear,how,defence,her){
 let nature=natureOf(h),p=Math.random(),near=d<3.5
 if(her&&!h.peaceful&&d<FOR_HER.near&&Math.random()<FOR_HER.joins[nature]*(fight.isWoman(h)?FOR_HER.women:1)&&mayHelp(FOR_HER.most))return help(h,true)
 if(how===1){if(nature==='runner'&&fear>1||fear>PANIC)run(h,d);else if(p<.6)look(h,nature==='film'?'calm':nature,fear,3);return} // round the corner: they stop and listen
 if(nature==='runner')return d>13&&fear<.8?look(h,'runner',fear):run(h,d)
 if(nature==='helper'&&!defence&&d<HELP.near&&mayHelp())return help(h)
 if(nature==='helper')nature='loud'
 if(nature==='calm')return fear>PANIC&&p<.5?run(h,d):fear<1.2&&p<.3?undefined:look(h,'calm',fear)
 if(fear>PANIC&&p<.75||near&&p<.4)return run(h,d)
 if(nature==='loud'&&!defence&&fear>1.4&&p<.12&&!fight.isWoman(h)&&!h.peaceful&&d<HELP.near&&mayHelp())return help(h) // has had enough of it
 look(h,nature,fear)}
function run(h,d){end(h);fight.involve(h,false).wait=chance(.1,.4)+d*.025} // the nearest are off first
// Somebody fired at x, z. The nearest are off first, and those who were fighting have had enough
function shots(x,z,who){
 CITY.strollers?.trouble(x,z,3,false,who);dread=Math.min(4,dread+.8);let list=[]
 for(let h of people){
  let b=h.brawl;if(h===who||h.rag||h.rest||h.tough||h.guard||h.party||h.crew||h.police||h.seated||h.tikkop||h.driver)continue
  let d=hypot(h.x-x,h.z-z);if(d>SHOT.far)continue
  if(b?.act==='duck')b.until=Math.max(b.until,clock+chance(1.5,3.5))
  else if(b&&b.act!=='watch'){if(b.fights){b.fights=false;if(b.act==='square'||b.act==='back'){b.act='flee';b.t=0;b.wait=chance(.05,.3)}}b.from=[x,z];b.panic=clock+chance(5,9)}
  else list.push([d,h])}
 list.sort((a,b)=>a[0]-b[0]).length=Math.min(list.length,SHOT.most)
 for(let [d,h] of list){
  end(h);let b=fight.involve(h,false);b.wait=.06+d/343+chance(0,.4);b.from=[x,z];b.panic=clock+chance(6,12);b.pace=chance(4.4,5.9)*(h.stoop>.1?.7:1);h.saw={at:clock,fear:5}
  if(Math.random()<SHOT.ducks[d<SHOT.near?0:1]){b.act='duck';b.until=clock+chance(2,5.5);b.down=0}
  else if(Math.random()<.4)say(h,'shots')}}
// The way to run from it: away from where it was fired and from the player, or off to the side if they stand in between
function apart(h,dx,dz,d){
 let b=h.brawl,ax=h.x-b.from[0],az=h.z-b.from[1],l=hypot(ax,az)||1,u=ax/l-dx/d,w=az/l-dz/d
 return hypot(u,w)<.5?[-az/l*b.side,ax/l*b.side]:[u,w]}
// Down on their haunches, the head between the arms, until it has been quiet for a moment
function duck(h,dt){
 let b=h.brawl;if(b.wait>0){b.wait-=dt;h.speed=1.2;pose(h);return}
 let up=clock>b.until;b.down=clamp(b.down+dt*(up?-2.6:4.2),0,1);h.speed=1.2;pose(h)
 if(up&&!b.down){b.act='flee';b.t=0;b.wait=0;b.panic=clock+chance(4,8);return}
 let {q,scale:k=1,body:B}=h,w=b.down*b.down*(3-2*b.down),s=sin(h.yaw),c=cos(h.yaw),low=.47*k*w,shake=.006*sin(clock*31+h.step0)*w,feet=[q[5].clone(),q[8].clone()]
 let move=(i,y,f)=>{q[i].x+=s*f*k*w+c*shake;q[i].z+=c*f*k*w-s*shake;q[i].y+=y*k*w-low}
 for(let i of [0,3,6])move(i,0,-.17)
 move(1,-.12,.15);move(2,-.23,.3);for(let i of [9,10,11,12,13,14])move(i,-.14,.17)
 let fall=B?[B.thigh,B.shin]:[.4,.4];[3,6].forEach((j,n)=>fight.reach(q,j,feet[n],hand.set(s+c*(n?.35:-.35),.1,c-s*(n?.35:-.35)).clone(),fall[0]*k,fall[1]*k))
 for(let [j,side] of [[9,-1],[12,1]]){hand.copy(q[2]);hand.x+=c*side*.075*k-s*.05;hand.z-=s*side*.075*k+c*.05;hand.y+=.05*k;hand.lerp(q[j+2],1-w);fight.reach(q,j,hand.clone(),elbow.set(c*side*.9+s*.7,-.35,-s*side*.9+c*.7).clone(),B?B.upper*k:.28,B?B.fore*k:.25)}
 h.face.setFromAxisAngle(upVector,h.yaw).multiply(tip.setFromAxisAngle(xAxis,.95*w))}
const mayHelp=(most=HELP.most)=>{helped=helped.filter(o=>o.h.brawl&&clock-o.at<30);return helped.length<most&&fight.fighting().length<fight.MOST-2+most/2}
function help(h,her){
 end(h);let b=fight.involve(h,true);b.wait=her?chance(.2,1):chance(.5,1.5);helped.push({h,at:clock});say(h,her?'her':'helping',true)}

// ---------------------------------------------------------------- they look on
function look(h,kind,fear,long){
 if(kind==='film'&&(h.manner&&h.manner!==phone||h.brawl?.kind9!=='film'&&fight.count('film')>=FILMING))kind='loud'
 let b=h.brawl
 if(!b){b=fight.involve(h,false);b.act='watch';b.spot=[h.x,h.z,h.yaw??h.r];b.wait=0;b.t=0;b.keep=KEEP[kind]*chance(.85,1.35);b.words=chance(.3,2.5);b.late9=chance(.1,.7)
  if(kind!=='runner'&&fight.count('near')<CURIOUS&&Math.random()<.5)b.near=b.keep+chance(3,5)}
 b.kind9=kind;b.fear=fear;b.until=clock+(long||chance(8,16));if(kind==='film')h.manner=phone
 // what they do with their hands: folded arms, a hand to the mouth, or nothing
 b.hands=kind==='film'?'film':kind==='loud'?'':Math.random()<.45?fear>1?'mouth':'fold':''}
function end(h){ // back to somebody the rest of the game can use
 if(h.manner===phone)h.manner=undefined
 let b=h.brawl;if(b?.act==='watch')fight.unwatch(h)}
// Back to where they were, and on with their walk
function done(h,dt){
 let b=h.brawl,[x,z]=b.spot,dx=x-h.x,dz=z-h.z,d=hypot(dx,dz);b.home=(b.home||0)+dt
 if(d<.06||b.home>9){if(h.manner===phone)h.manner=undefined;fight.resume(h);return}
 let r=fight.go(h,dx,dz,Math.min(1.35,d/dt),dt);if(r===false)b.home+=dt*4;else fight.face(h,r,dt,7)
 pose(h)}
function watch(h,dt){
 let b=h.brawl,p=you(),dx=p.x-h.x,dz=p.z-h.z,d=hypot(dx,dz)||.01,kind=b.kind9;b.t+=dt
 if(b.t<b.late9){h.speed=1.2;pose(h);return} // it takes a moment to sink in
 if(clock>b.until||d>48){b.hands='';return done(h,dt)}
 b.home=0
 // the player comes for them
 let closing=(vx*-dx+vz*-dz)/d;if(!walk)closing=0
 if(walk&&d<b.keep&&closing>2.4&&Math.random()<dt*(kind==='calm'?1.5:5)||d<2&&b.fear>1&&kind!=='calm'){run(h,0);return}
 let at=Math.atan2(dx,dz),away=0
 if(d<b.keep-(b.away?0:.7))away=1;else if(b.near&&d>b.near+(b.closer?0:2))away=-1
 b.away=away>0;b.closer=away<0
 let moved=false
 if(away){moved=fight.go(h,-dx*away,-dz*away,away>0?d<2.6?2.3:1.5:1.25,dt);h.run=false
  if(moved===false&&away>0&&d<1.8&&walk){b.stuck=(b.stuck||0)+dt;if(b.stuck>.5){run(h,0);return}}else b.stuck=0}
 else h.speed=1.2
 fight.face(h,at,dt,8)
 if(kind==='loud'&&(b.words-=dt)<0){b.words=chance(3,6);if(say(h,b.fear>1?'horror':'shame'))b.point=1.5}
 if(kind==='film'&&(b.words-=dt)<0){b.words=chance(7,14);say(h,'film')}
 let was=h.beat;pose(h);if(b.away&&moved!==false&&was!==undefined)h.beat=2*was-h.beat // the feet step backwards
 h.face.setFromAxisAngle(upVector,h.yaw+clamp(Math.atan2(sin(at-h.yaw),cos(at-h.yaw)),-.9,.9)).multiply(tip.setFromAxisAngle(xAxis,.06))
 gesture(h,dt)}
function say(h,words,now){
 if(hypot(h.x-you().x,h.z-you().z)>22||clock-lastWord<(now?.4:1.8))return false
 lastWord=clock;CITY.tempers?.shout(h,words);return true}

// ---------------------------------------------------------------- their hands
const tip=new T.Quaternion(),hand=new T.Vector3(),elbow=new T.Vector3()
// across from the middle of the chest (towards that arm's own side), up from the shoulders, forward; then where the elbow points
const HANDS={
 film:[[.1,.1,.4],[.5,-1,.1],[.06,.05,.38],[.5,-1,.1]],
 fold:[[-.01,-.27,.19],[1,-.75,.05],[.01,-.21,.23],[1,-.75,.05]],
 mouth:[[.04,.09,.17],[.8,-1,.3],[.01,-.25,.2],[1,-.8,.05]],
 point:[[.17,.03,.6],[.7,-1,0],null]}
function gesture(h,dt){
 let b=h.brawl,q=h.q,B=h.body,k=h.scale||1,s=sin(h.yaw),c=cos(h.yaw);b.point=Math.max(0,(b.point||0)-dt)
 let want=b.point>0?'point':b.hands||'';if(want!==b.doing){b.held9=Math.max(0,(b.held9||0)-dt*5);if(!b.held9)b.doing=want}else b.held9=Math.min(1,(b.held9||0)+dt*3.2)
 let g=HANDS[b.doing],w=b.held9;if(!g||!w)return
 w=w*w*(3-2*w)
 for(let n of [1,0]){let o=g[n?0:2],e=g[n?1:3],side=n?1:-1,j=n?12:9;if(!o)continue
  let a=side*o[0]*k,f=o[2]*k,y=q[1].y+(o[1]-.03)*k;if(b.doing==='point')y+=.05*sin(clock*13)*k
  hand.set(q[1].x+c*a+s*f,y,q[1].z-s*a+c*f).lerp(q[j+2],1-w);elbow.set(c*side*e[0]+s*e[2],e[1],-s*side*e[0]+c*e[2])
  fight.reach(q,j,hand.clone(),elbow.clone(),B?B.upper*k:.28,B?B.fore*k:.25)}}
// The phone lies in the right hand, on its side, with the camera towards the player
const phones=Array.from({length:FILMING},()=>{
 let o=new T.Group(),box=(w,h,d,z,m)=>{let b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.z=z;o.add(b)}
 box(.152,.074,.009,0,new T.MeshStandardMaterial({color:0x17181b,roughness:.45}));box(.142,.066,.002,-.005,new T.MeshBasicMaterial({color:0x9fc4dc}))
 o.visible=false;o.userData.solid=false;S.add(o);handheld.push(o);return o})
const phone={hold(h){
 let b=h.brawl;if(b?.kind9!=='film'||b.act!=='watch'){h.manner=undefined;return}
 let o=b.doing==='film'&&b.held9>.7&&phones.find(o=>!o.visible);if(!o)return
 let s=sin(h.yaw),c=cos(h.yaw);o.position.copy(h.q[14]).lerp(h.q[11],.5);o.position.x+=s*.05;o.position.z+=c*.05;o.position.y+=feet(h)+(h.lift||0)+.085;o.rotation.set(0,h.yaw,0);o.visible=true}}

function step(dt){clock+=dt;if(mall?.on)CITY.tempers?.speak(dt);dread=Math.max(0,dread-dt*CALMS)}
return {see,shots,apart,duck,watch,step,natureOf,end,state:()=>({dread,clock})}})()
