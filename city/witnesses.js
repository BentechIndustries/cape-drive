// Somebody who saw what the player did phones the police. They stop, put their phone to their ear and talk, and only when
// they have said what they had to do the police know. Whoever drives or runs at them before that ends the call.
//
// CITY.witnesses
//   call(x, z, done, cut)  one of those who saw what happened at x, z phones. done() when the police know, cut() when it was
//                          broken off. False if there is nobody
//   ring(h, how)           h phones, whoever they are, and stands their ground. how: {at(), says: [first words, the rest], done, cut}, where at()
//                          is what they look at. What they wear and carry stays on them, and a blow ends the call
//   calling()              is anyone who saw something on the phone?
//   step(dt), hush()       once a frame, and nobody is any longer
CITY.witnesses=(()=>{
const SEES=48,HEARS=20 // how far off somebody notices, in metres: who sees it, and who only hears it
const BEST=15 // so far from it is near enough to be seen phoning, and far enough to dare to
const LONG=[4,6] // seconds on the phone until the police know
const LOOKS=.8,AFTER=1.6 // seconds before they take out the phone, and after the last word
const WARY=[3.5,10] // how near the player comes before they run, on foot and in a car, in metres
const V3=T.Vector3,fight=CITY.combat,calls=new Set(),me=()=>walk?person:pos,{feet}=CITY.armed
// ---------------------------------------------------------------- who
// Not those who have their hands full, sit, fight or lie on the ground, nor anybody in a uniform
const able=h=>!h.rag&&!h.rest&&!h.seated&&!h.guard&&!h.tough&&!h.tikkop&&!h.jacker&&!h.move&&!h.caller&&(!h.manner||h.brawl?.act==='watch')&&(!h.brawl||h.brawl.act==='watch'||h.brawl.act==='flee')&&!!(h.path||h.idle||h.brawl)
const look=new V3()
// in front of the player's eyes?
function shown(h){let p=cam.position,dx=h.x-p.x,dz=h.z-p.z,d=hypot(dx,dz);cam.getWorldDirection(look);return d<70&&dx*look.x+dz*look.z>.72*d*hypot(look.x,look.z)&&clearPath(p.x,p.z,h.x,h.z,.3,true)===1}
function call(x,z,done,cut){
 let best=null,least=1e9,{x:X,z:Z}=me()
 for(let h of people){
  let d=hypot(h.x-x,h.z-z);if(d>SEES||!able(h)||hypot(h.x-X,h.z-Z)<WARY[walk?0:1]+1||d>HEARS&&clearPath(x,z,h.x,h.z,.3,true)<1)continue
  let k=Math.abs(d-BEST)+(shown(h)?0:16)+Math.random()*8;if(k<least){least=k;best=h}}
 if(!best)return false
 let {brawl}=best,spot=!brawl?[best.x,best.z]:brawl.act==='watch'?brawl.spot:null // where their own walk was broken off
 let b=fight.involve(best,false);b.act='still';b.t=b.wait=0
 best.caller={b,x,z,spot,done,cut,t:-LOOKS,T:LONG[0]+Math.random()*(LONG[1]-LONG[0]),words:.4,said:0,up:0,told:false};best.move=talk;best.manner=phone;calls.add(best);return true}
function ring(h,{at,says,done,cut}){
 let b=h.brawl,{move,manner}=h;b.act='still';b.t=b.wait=b.arm=0
 h.caller={b,at,says,done,cut,own:{move,manner},t:-LOOKS,T:LONG[0]+Math.random()*(LONG[1]-LONG[0]),words:.4,said:0,up:0,told:false}
 h.move=talk;h.manner={...manner,bones:phone.bones,hold(h){manner?.hold?.(h);phone.hold(h)}};calls.add(h)}

// ---------------------------------------------------------------- on the phone
const mine=h=>!!h.caller&&h.brawl===h.caller.b&&!h.rag&&h.caller.b.act==='still'
function end(h){let c=h.caller;h.caller=null;h.fists=0;if(c?.own)Object.assign(h,c.own);if(h.move===talk)h.move=undefined;if(h.manner===phone)h.manner=undefined;calls.delete(h);if(c&&!c.told)c.cut?.()}
function step(dt){
 let p=me(),[u,w]=walk?[vx,vz]:[carVX,carVZ]
 for(let h of calls){
  if(!mine(h)){end(h);continue} // knocked down, for one
  let c=h.caller,dx=h.x-p.x,dz=h.z-p.z,d=hypot(dx,dz)||.01;c.t+=dt
  if(!c.own&&!c.told&&d<WARY[walk?0:1]&&(u*dx+w*dz)/d>1.8){c.b.act='flee';c.b.t=0;c.b.wait=0;end(h);continue}
  if(c.t>c.words&&!c.told){c.words=c.t+2.5;CITY.tempers?.shout(h,(c.says||['dial','call'])[c.said++?1:0])}
  if(!c.told&&c.t>=c.T){c.told=true;c.done()}
  if(c.t>c.T+AFTER){end(h);if(c.own)continue;if(c.spot&&hypot(h.x-c.spot[0],h.z-c.spot[1])<.3)fight.resume(h);else{c.b.act='flee';c.b.t=0}}}} // on with their walk, or away from here
// in every frame that they are drawn: they turn to where it happened, the phone at the right ear and the other arm across
const hand=new V3(),elbow=new V3()
function talk(h,dt){
 if(!mine(h)){end(h);fight.live(h,dt);return}
 let c=h.caller,{x,z}=c.at?.()||c,on=c.t>0&&c.t<c.T+AFTER*.5;c.up=clamp(c.up+(on?3:-3)*dt,0,1);c.b.t+=dt
 h.speed=1.2;h.run=false;fight.face(h,Math.atan2(x-h.x,z-h.z)+.25*sin(c.t*.9),dt,5);pose(h)
 if(!c.up)return
 let {q,body:B,scale:k}=h,r=h.yaw??h.r,s=sin(r),e=cos(r),up=ease(c.up),nod=.012*sin(c.t*5)
 let arm=(j,side,out,y,on_,bend)=>{hand.set(q[1].x+(side*out*e+s*on_)*k,q[1].y+(y+nod)*k,q[1].z+(-side*out*s+e*on_)*k).lerp(q[j+2],1-up);elbow.set(side*bend[0]*e+s*bend[2],bend[1],-side*bend[0]*s+e*bend[2]);fight.reach(q,j,hand.clone(),elbow.clone(),B?B.upper*k:.28,B?B.fore*k:.25)}
 arm(9,-1,.125,.13,.07,[.75,-1,.35]);arm(12,1,-.02,-.24,.2,[1,-.75,.05])}
// the phone itself, upright beside the cheek
const phones=[0,1].map(()=>{
 let o=new T.Group(),part=(w,h,d,x,m)=>{let b=new T.Mesh(new T.BoxGeometry(w,h,d),m);b.position.x=x;o.add(b)}
 part(.009,.15,.074,0,new T.MeshStandardMaterial({color:0x17181b,roughness:.45}));part(.002,.138,.066,.005,new T.MeshBasicMaterial({color:0xbfe0f2}))
 o.visible=o.userData.solid=false;S.add(o);handheld.push(o);return o})
const phone={bones(h){h.fists=.6*(h.caller?.up||0)},hold(h){
 let c=h.caller,o=c&&c.up>.55&&phones.find(o=>!o.visible);if(!o)return
 let r=h.yaw??h.r,s=sin(r),e=cos(r);o.position.copy(h.q[11]);o.position.x+=(.03*e+.02*s)*h.scale;o.position.z+=(-.03*s+.02*e)*h.scale;o.position.y+=feet(h)+(h.lift||0)+.06*h.scale;o.rotation.set(-.45,r,0,'YXZ');o.visible=true}}
return {call,ring,step,calling:()=>[...calls].some(h=>!h.caller?.own),hush(){for(let h of calls){h.caller.told=true;end(h)}},state:()=>[...calls].map(h=>({x:h.x,z:h.z,t:h.caller.t,T:h.caller.T}))}})()
