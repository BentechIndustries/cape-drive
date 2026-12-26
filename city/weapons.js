'use strict'
// ---------------------------------------------------------------- things to pick up and use
// Whoever goes down, or has it twisted out of the hand, drops what they were holding. It lies on the ground and glows a little, and
// E picks it up. From then on the player has it in the right hand and F uses it. It stays there in a fight, also while the player
// counters, grabs or throws somebody. It hangs from the belt while climbing or driving, and G puts it there and takes it out again. Whoever is knocked out has lost it. The player carries one thing at a
// time, so picking up another drops the first. A tap of V drops it, too. Held down, V draws the arm back, and it flies when the key comes up.
//
// What each of them looks like and does is in a file of its own, such as city/batons.js, which signs up here with kind(id, {...}):
//   name          for the hint: 'the baton'. use: what F does with it: 'Swing'. click: what a click does, if that is something else
//   make()        one of them. long: the way it is longest, flat: the side that ends up on top on the ground, if it matters
//   fit(o)        puts it into the right hand, whose own +x points to the thumb and whose +z points along the fingers
//   belt(o,q,k)   its place on the body: q are the joints of the player's body, k points out from the right hip
//   next(o)       F: the name of a blow in combat.moves, which has club: id. swing(o,p) says where the hand is during it, see blow() in city/combat.js
//   press(o,click)   F or a click, for things that don't swing. True if that was all. click: it was not F
//   pose(i,mix,ready,fingers)   the arms while nothing is going on, i is 0 for the left one. True if the fist stays closed
//   hurls         what it is like to be hit by it when it is thrown, as kind and fist for land() in city/combat.js, if not like a stone
//   counter(o,well,go)   R in time: the name of the blow that goes with it, as for next(), 'press' if it is used some other way, which go then does, or nothing
//   step(dt,o), spent(o)        once a frame, and whether it is of no more use to anybody
CITY.weapons=(()=>{
const {hero,arms}=onfoot,{combat,boxing}=CITY,V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const NEAR=1.25,MOST=10,RUSTS=25 // how far E reaches, how many lie about at most, and the seconds after which one that is no use is gone
const kinds={}
// what hips, shoulders and the view do in a throw, for city/boxing.js
boxing.BODY.hurl={from:.3,
 //          side   up    on    lean  look  nod   turn  hips  lift
  load:[    .03,  .02, -.03,  .05, -.03,  .03, -.45, -.3,   .04],
  hit:[    -.04, -.03,  .09, -.1,   .04, -.05,  .8,   .7,   .03],
  past:[   -.06, -.08,  .1,  -.11,  .08, -.1,  1.05,  .9,   0]}
const TAP=.2,SPEED=15,FAR=16 // seconds up to which V only drops it, how fast it is thrown, and how far off somebody can be to be aimed at
let told=0,wind=null,hurl=9 // told: seconds for which the hint still says how to get rid of it. wind: V is down. hurl: seconds since it was let go of
let tuck=null,drawn=-9 // tuck: seconds since the hand set off for the belt with it. drawn: when it last came from there
let mine=null,lying=[],taking=null,clock=0,moved=0,away=0,fresh=0,put=false // away: seconds that it stays on the belt. fresh: it has only just come into the hand. put: the player has put it there
const sA=V3(),sB=V3(),sC=V3(),qA=new T.Quaternion(),eA=new T.Euler(),mA=new T.Matrix4(),mB=new T.Matrix4(),UP=V3(0,1,0)
const of=o=>kinds[o.userData.kind],home=()=>arms[1].hand.parent,inside=()=>mall?.on?mall:null
const kind=(id,k)=>{kinds[id]=k;if(k.moves)for(let n in k.moves)combat.moves[n]={hand:1,...k.moves[n],club:id}}
function make(id,more){let o=kinds[id].make();Object.assign(o.userData,{kind:id,solid:false},more);return o}
// On the ground it glows, so it needs a look of its own
function glow(o,much){
 let u=o.userData
 if(much&&!u.lit){let own=new Map();o.traverse(m=>{if(!m.isMesh)return;let c=own.get(m.material);if(!c){c=m.material.clone();c.emissive.setHex(0xff4a1c);own.set(m.material,c)}m.material=c});u.lit=[...own.values()]}
 for(let m of u.lit||[])m.emissiveIntensity=much}

// ---------------------------------------------------------------- on the ground
// Out of somebody's hand: where it is, how it is turned, how fast it goes, and whether it was thrown at somebody
function loose(o,at,turn,v,thrown=false){
 o.position.copy(at);o.quaternion.copy(turn);o.scale.setScalar(1);o.visible=true;home().add(o)
 lying.push({o,v:V3(...v),still:false,place:inside(),spin:(thrown?14:6)+5*Math.random(),thrown,own:thrown,t:0});if(lying.length>MOST)gone(lying[0])}
function gone(l){l.o.parent?.remove(l.o);for(let m of l.o.userData.lit||[])m.dispose();of(l.o).bin?.(l.o);lying=lying.filter(o=>o!==l)}
function fly(l,dt){for(let n=Math.max(1,Math.ceil(l.v.length()*dt/.2)),i=0;i<n&&!l.still&&lying.includes(l);i++)flies(l,dt/n)}
function flies(l,dt){
 let {o,v}=l,p=o.position;v.y-=9.81*dt
 if(l.thrown)for(let h of people){if(h.rag||hypot(h.x-p.x,h.z-p.z)>.42)continue;let up=p.y-(h.up??(mall?.on?0:gnd(h.x,h.z)));if(up<.2||up>1.95*(h.scale||1))continue
  l.thrown=false;combat.land(h,v.x,v.z,...of(o).hurls||['thrown']);v.multiplyScalar(-.15);v.y=1;break}
 let go=v.length(),to=sA.copy(v).divideScalar(go||1)
 if(l.thrown&&CITY.baboons?.shot(p,to,go*dt+.05,1.6)){l.thrown=false;v.multiplyScalar(-.15);v.y=1}
 // a wall, a fence or a car, however thin and however fast. A driver minds
 let met=l.thrown&&onfoot.solids.meets(p.x,p.y,p.z,to.x,to.y,to.z,go*dt+.06)
 if(met&&met.n[1]<.6){
  let [a,b,c]=met.n,into=v.x*a+v.y*b+v.z*c;v.x-=1.35*into*a;v.y-=1.35*into*b;v.z-=1.35*into*c;v.multiplyScalar(.5);l.thrown=false
  if(!met.on||!CITY.tempers?.pelted(met.on,p))impactSound('brick',8,p)
  return}
 if(!l.thrown&&onfoot.solidAt(p.x+v.x*dt*2,p.z+v.z*dt*2,p.y)){v.x*=-.3;v.z*=-.3}
 p.addScaledVector(v,dt);o.quaternion.premultiply(qA.setFromAxisAngle(sA.set(v.z,0,-v.x+1e-4).normalize(),dt*l.spin))
 let floor=onfoot.floor(p.x,p.z,p.y+.15)+.02;if(p.y>floor)return
 if(!mall?.on&&CITY.waterDepth(p.x,p.z,floor)>.12){CITY.splash('land',{x:p.x,z:p.z,up:floor},5);gone(l);return} // it sinks
 p.y=floor;l.thrown=false;impactSound('brick',Math.min(7,2+v.length()),p)
 if(v.length()<3){l.still=true;lay(o)}
 else v.set(v.x*.45,-v.y*.3,v.z*.45)}
// Along the ground, with its flat side up or down
function lay(o){
 let {long=UP,flat}=of(o);sA.copy(long).applyQuaternion(o.quaternion).setY(0);if(sA.lengthSq()<.01)sA.set(1,0,0);sA.normalize()
 if(!flat){o.quaternion.setFromUnitVectors(long,sA);return}
 sB.copy(flat).applyQuaternion(o.quaternion);sB.set(0,sB.y<0?-1:1,0)
 mA.makeBasis(sA,sB,sC.crossVectors(sA,sB));mB.makeBasis(long,flat,sC.crossVectors(long,flat)).transpose();o.quaternion.setFromRotationMatrix(mA.multiply(mB))}
// The one E would pick up now: close by, and nothing in the way of bending down for it. A second one of the same kind is only worth it if there is more in it
function atHand(){
 if(taking||!lying.length||!combat.free()||!hero.grounded||hero.slide)return null
 let best=null,near=NEAR
 for(let l of lying){let p=l.o.position,d=hypot(p.x-person.x,p.z-person.z);if(!l.still||l.place!==inside()||d>near||Math.abs(p.y-hero.y)>1||of(l.o).spent?.(l.o)||mine&&of(l.o)===of(mine)&&!of(mine).better?.(l.o,mine))continue;near=d;best=l}
 return best}
// E. True when there was one.
function pick(){let l=atHand();if(!l)return false;taking={t:0,l};return true}

// ---------------------------------------------------------------- in the hand
function take(o){if(mine)drop();glow(o,0);o.traverse(m=>m.frustumCulled=false);mine=o;put=false;tuck=null;fresh=.5;told=7;o.userData.belt=undefined;stow(false);of(o).taken?.(o)}
function stow(on){
 if(!mine||mine.userData.belt===on)return
 let first=mine.userData.belt===undefined;tuck=null;if(!on&&!first)drawn=clock;mine.userData.belt=on;mine.scale.setScalar(1);if(on)home().add(mine);else{arms[1].hand.add(mine);mine.visible=true;mine.position.set(0,0,0);mine.quaternion.identity();of(mine).fit(mine)}
 if(!first&&clock-moved>.4)impactSound('run',2,person);moved=clock}
// Out of the hand, or off the belt, at so many metres a second
function drop(v=[-sin(yaw)*.8+cos(yaw)*.5,.4,-cos(yaw)*.8-sin(yaw)*.5],thrown){
 if(!mine)return;let o=mine;o.getWorldPosition(sB);o.getWorldQuaternion(qA);o.parent?.remove(o);mine=wind=tuck=null;loose(o,sB.clone(),qA.clone(),v,thrown)}

// ---------------------------------------------------------------- dropped or thrown on purpose
// V goes down. In step() the arm is drawn back, unless the key comes up again first
function windUp(){if(mine&&walk&&!wind&&!taking&&!combat.state().out)wind={at:performance.now(),t:0,w:0,who:null,x:0,z:0,vx:0,vz:0}}
// V comes up: a tap drops it at the player's feet
function letFly(){
 if(!wind)return;let tap=performance.now()-wind.at<TAP*1e3
 if(!mine||paused||!walk){wind=null;return}
 if(tap){drop();impactSound('jump',1,person);return}
 if(engaged()){wind=null;return}
 wind.off=0;boxing.punch('hurl',1,RELEASE,.5)}
// It leaves the hand for what the dot in the middle is on, or for whoever is next to it: where they will be by then
const RELEASE=.1,eye=V3(),aim=V3()
function chest(h,v){return v.set(h.q[1].x,h.q[1].y+(h.up??(mall?.on?0:gnd(h.x,h.z)))+.15,h.q[1].z)}
function away_(){
 cam.updateMatrixWorld();cam.getWorldDirection(aim);eye.copy(cam.position);let h=wind.who,o=mine,speed=SPEED,d
 stow(false);o.getWorldPosition(sB)
 // not through a wall that the hand is in
 let to=sC.subVectors(sB,eye),long=to.length();to.divideScalar(long||1);let blocked=onfoot.solids.meets(eye.x,eye.y,eye.z,to.x,to.y,to.z,long+.1)
 if(blocked)o.position.copy(o.parent.worldToLocal(sB.copy(eye).addScaledVector(to,Math.max(0,blocked.d-.15))))
 if(h&&h.q&&!h.rag){let t=eye.distanceTo(chest(h,sC))/speed;sC.x+=wind.vx*t;sC.z+=wind.vz*t}
 else{d=Math.min(FAR,onfoot.solids.meets(eye.x,eye.y,eye.z,aim.x,aim.y,aim.z,FAR)?.d??FAR);sC.copy(eye).addScaledVector(aim,Math.max(2,d))}
 let way=sC.sub(sB);d=way.length();let t=d/speed;way.divideScalar(t||1)
 drop([way.x,way.y+.5*9.81*t,way.z],true);hurl=0;hero.jolt=.6;impactSound('jump',3,person)}
function winding(dt){
 hurl+=dt;if(!wind)return
 let w=wind;w.t+=dt
 if(!mine||engaged()&&w.t>.05&&!mine.userData.belt||combat.state().out||w.off===undefined&&!keys.v){wind=null;return}
 if(w.off!==undefined){w.w=1;if((w.off+=dt)>=RELEASE)away_();return}
 if(performance.now()-w.at<TAP*1e3*.5)return
 if(engaged()){wind=null;return}
 put=false;away=0;stow(false);w.w=Math.min(1,w.w+dt/.2)
 let h=onfoot.personAhead(FAR,.985,6)
 if(h&&h===w.who&&dt){let k=1-Math.exp(-dt*8);w.vx+=(clamp((h.x-w.x)/dt,-7,7)-w.vx)*k;w.vz+=(clamp((h.z-w.z)/dt,-7,7)-w.vz)*k}else w.vx=w.vz=0
 w.who=h;w.x=h?.x;w.z=h?.z}
// The arm: back over the shoulder, forwards, and down past the hip. turn: how far the forearm is tipped back, in radians
const BACK=[.27,.05,-.36,1.75],OUT=[.1,.02,-.62,.35],PAST=[-.04,-.36,-.44,-.7]
function throwing(mix,fingers){
 let on=wind?smooth(wind.w):1-smooth((hurl-.16)/.24);if(on<=0)return false
 let a=BACK,b=BACK,u=0;if(wind?.off!==undefined){b=OUT;u=wind.off/RELEASE;u*=u}else if(!wind){a=OUT;b=PAST;u=smooth(hurl/.18)}
 let [x,y,z,r]=a.map((v,i)=>v+(b[i]-v)*u);mix(x,y,z,[-.1,Math.sin(r),-Math.cos(r)],[-1,-.05,.05],wind?fingers:[.2,.3,.22],on);return true}
// Somebody who is knocked out loses it
function lose(){taking=wind=null;drop()}
// Arrested: what the player carries and what lies close by is taken away. The function that comes back does it, once it is dark, and
// gives the name of it, or nothing
function seize(){
 let near=lying.filter(l=>l.place===inside()&&hypot(l.o.position.x-person.x,l.o.position.z-person.z)<12)
 return ()=>{taking=null;let name=mine&&of(mine).name;if(mine){drop();gone(lying.at(-1))}for(let l of near)if(lying.includes(l)){name||=of(l.o).name;gone(l)}return name||''}}
const grip=()=>!!mine&&!mine.userData.belt&&!tuck
// G: on the belt, or back into the hand
function toggle(){if(!mine)return false;if(wind){wind=null;return true}put=!put;if(!put)away=0;tuck=put&&!mine.userData.belt?{t:0}:null;if(!tuck)stow(put||away>0);return true}
// F. True if that was all, false if it is a blow or nothing: see punch() in index.html
const press=click=>{if(wind){if(wind.off===undefined)wind=null;return true}return grip()&&!!of(mine).press?.(mine,click)} // F while the arm is drawn back: not after all
const next=()=>{if(!mine||put||!of(mine).next)return '';away=0;stow(false);return of(mine).next(mine)}
// R in time. go: do it now, for what doesn't swing
const counter=(well,go)=>grip()&&of(mine).counter?.(mine,well,go)||''
const swing=(o,p)=>kinds[p.club].swing(o,p)
const TUCK=.18,HIP=[.3,-.6,-.12,[-.05,-1,-.25],[-1,0,.1]] // seconds to the belt, and where the hand is there
// The arms between two blows, and the right one down for something on the ground. mix is from arm() in city/combat.js
function pose(i,mix,ready,fingers){
 if(i&&taking){let {o}=taking.l,w=smooth(taking.t/.16)*(1-smooth((taking.t-.24)/.2));sB.copy(o.position).sub(cam.position).applyQuaternion(qA.setFromEuler(eA.set(cam.rotation.x,yaw,cam.rotation.z,'YXZ')).invert())
  mix(clamp(sB.x,-.3,.45),Math.max(-.95,sB.y+.06),clamp(sB.z,-.8,-.25),[-.1,-.8,-.6],[-.3,-.6,.5],taking.t<.2?[.3,.4,.3]:fingers,w);return grip()}
 let held=(i||!wind?.w)&&!!mine&&!mine.userData.belt&&!!of(mine).pose?.(i,mix,ready,fingers)
 if(i&&!wind){let w=tuck?smooth(tuck.t/TUCK):1-smooth((clock-(mine?.userData.belt?moved:drawn))/.26);if(w>0)mix(...HIP,fingers,w)} // to the belt with it, or back up from there
 if(i&&throwing(mix,fingers))return !!wind
 return held}

// ---------------------------------------------------------------- in somebody else's hand
// In their right hand, and in h[key] as {o, own}, until takeBack(). city/combat.js moves the hand and puts it there (grip, held)
function give(h,key,o){
 let own=h.manner;o.userData.by=h;h[key]={o,own}
 h.manner={...own,bones(h,rest){own?.bones?.(h,rest);combat.grip(h)},hold(h){own?.hold?.(h);if(h[key])combat.held(h,o)}}}
function takeBack(h,key){let k=h[key];if(!k)return;h[key]=null;h.manner=k.own;k.o.userData.by=null;k.o.visible=false}

// ---------------------------------------------------------------- what swings
// For a baton or a knife. moves: its blows by name, each with keys: when, where the hand is, seen from the eye (right, up, back), and
// which way the thing points. guard: the last two between two blows. order: which follows which. answers: the blow that is a counter, and the one for a perfect one. long: from the hand to the part that
// hits, which goes for the head of whoever stands in front, or so far below it as `at` of the blow says. askew: how far it leans forward in the fist,
// in radians. drop: how far the hand is bent down from the forearm, for something that points forward. grasp(B,F,N): the way the
// fingers and the palm point round something that points along B, if it isn't held like a stick
const sD=V3(),F=V3(),N=V3()
const keyed=(keys,t)=>keys[0].slice(1).map((v,j)=>{let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++
 let a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(keys.length-1,i+2)],l=c[0]-b[0],u=clamp((t-b[0])/l,0,1),n=j+1
 let m0=c===a||c[0]===a[0]?0:(c[n]-a[n])/(c[0]-a[0])*l,m1=d[0]===b[0]?0:(d[n]-b[n])/(d[0]-b[0])*l,u2=u*u,u3=u2*u
 return (2*u3-3*u2+1)*b[n]+(u3-2*u2+u)*m0+(3*u2-2*u3)*c[n]+(u3-u2)*m1})
function swings({moves,guard:GUARD,order,answers=[order[0],order.at(-1)],long:LONG,askew=0,drop=0,grasp}){
const ASKEW=[Math.cos(askew),0,Math.sin(askew)];let turn=0,last=-9
// The fist round something that points along B, on a forearm that comes from the elbow
function fist(x,y,z,B){
 if(grasp)return grasp(B,F,N)
 sD.set(x-.2,y+.3,z+.02).normalize();sD.y-=drop;let up=sD.addScaledVector(B,-sD.dot(B)).normalize()
 N.crossVectors(B,up);F.copy(up).multiplyScalar(ASKEW[0]).addScaledVector(B,ASKEW[2])}
function aimed(o,p){
 let h=o.to,q=h?.q;if(o.struck||!q||h.rag)return o.off
 let k=h.scale||1,[x,y,z,a,b,c]=keyed(p.keys,p.lands);sA.set(a,b,c).normalize();fist(x,y,z,sA) // the middle of the fist is a little way from the wrist
 let hits=[x,y,z].map((v,i)=>v+LONG*sA.getComponent(i)+.082*F.getComponent(i)+.028*N.getComponent(i))
 sB.set(q[2].x,q[2].y+(h.up??gnd(h.x,h.z))+(p.heavy?.16:.04-(p.at||0))*k,q[2].z).sub(cam.position).applyQuaternion(qA.setFromEuler(eA.set(cam.rotation.x,yaw,cam.rotation.z,'YXZ')).invert())
 return o.off=hits.map((v,i)=>clamp(sB.getComponent(i)+(i>1?.08:0)-v,-[.12,.22,.16][i],[.12,.22,.16][i]))}
function swing(o,p){
 let t=Math.min(o.blow,p.T),v=keyed(p.keys,t),hit=p.lands,off=aimed(o,p),u=smooth((t-.05)/(hit-.05))*(1-smooth((t-hit-.05)/.2)),on=o.blow<p.T?smooth(o.blow/.05):1-smooth((o.blow-p.T)/.25)
 let at=[0,1,2].map(j=>v[j]+off[j]*u),B=sC.set(v[3],v[4],v[5]).normalize();if(o.stop)B.lerp(sA.set(GUARD[3],GUARD[4],GUARD[5]),o.stop*smooth((t-hit)/.08)).normalize() // bounced off something hard
 fist(at[0],at[1],at[2],B);o.elbow=p.out*on
 let now={at,f:F,n:N,on}
 if(o.from){let q=o.from,w=1-smooth(o.blow/.08);if(w<=0)o.from=null;else{now.at=at.map((a,j)=>a+(q.at[j]-a)*w);F.lerp(q.f,w);N.lerp(q.n,w);now.on=Math.max(on,q.on*w)}}
 o.now={...now,f:F.clone(),n:N.clone()};return now}
// On guard with it between two swings
function pose(i,mix,ready,fingers){
 if(!i)return false
 if(ready>.02){sC.set(GUARD[3],GUARD[4],GUARD[5]).normalize();let b=.008*sin(clock*3);fist(GUARD[0],GUARD[1],GUARD[2],sC);mix(GUARD[0],GUARD[1]+b,GUARD[2],F.toArray(),N.toArray(),fingers,ready*.95)}
 return true}
return {moves,swing,pose,counter:(o,well)=>answers[+!!well],next(){if(clock-last>1.1)turn=0;last=clock;return order[turn++%order.length]},
 fit(o){o.position.set(0,-.028,.082);mA.makeBasis(sB.set(0,-1,0),sA.set(...ASKEW),sC.set(-ASKEW[2],0,ASKEW[0]));o.quaternion.setFromRotationMatrix(mA)}}} // +y along it, and +z, an edge, away from the palm

// ---------------------------------------------------------------- once a frame
// busy: the right hand is needed for something else, so it goes on the belt. engaged: it stays where it is, but can't be thrown now
const fights=()=>!!combat.state().toss||!!combat.state().parry
const busy=()=>hero.mode!=='foot'||!walk||arms[1].pin||hero.held&&!combat.state().toss||CITY.glide?.flying||CITY.breakin?.on
const engaged=()=>busy()||fights()
function step(dt){
 clock+=dt
 for(let l of [...lying]){
  l.t+=dt;if(l.place!==inside()||l.t>RUSTS&&of(l.o).spent?.(l.o)){gone(l);continue}
  if(!l.still)fly(l,dt);else{let d=hypot(l.o.position.x-person.x,l.o.position.z-person.z);l.o.visible=d<90;glow(l.o,d<(l.own?45:14)&&!of(l.o).spent?.(l.o)?.5+.35*sin(clock*5):0)}}
 if(taking){taking.t+=dt;hero.dip=Math.max(hero.dip,.42*smooth(taking.t/.16)*(1-smooth((taking.t-.24)/.26)))
  if(taking.t>.2&&!taking.got){let {o}=taking.l;taking.got=true;taking.l={o:{position:o.position.clone()}};lying=lying.filter(l=>l.o!==o);o.parent?.remove(o);take(o);impactSound('brick',3,person)}
  if(taking.t>.46)taking=null}
 winding(dt);if(mine&&walk&&told>0&&!taking)told-=dt
 fresh=Math.max(0,fresh-dt)
 if(mine){away=busy()&&!(fresh&&walk)?.15:Math.max(0,away-dt);if(tuck&&(tuck.t+=dt)>=TUCK)tuck=null;stow(put&&!tuck||away>0);of(mine).step?.(dt,mine)}
 let l=atHand(),k=l&&of(l.o);api.hint=[k&&`E　Pick up the ${k.name}`,mine&&put&&`G　Take out the ${of(mine).name}`,wind?.w?'Let go of V　Throw　 ·　F　Not after all':mine&&!put&&told>0&&(of(mine).click&&!combat.fight?`Click　${of(mine).click}　 ·　F　${of(mine).use}　 ·　`:'')+'V　Drop it　 ·　Hold V　Throw it'].filter(Boolean).join('　 ·　');api.button=k?[k.word,`Pick up the ${k.name}`]:null}
// On the belt it hangs from the right hip. After the body is in its place
function frame(){
 if(!mine?.userData.belt)return
 let q=onfoot.body.q,k=sA.subVectors(q[3],q[6]).setY(0).normalize();mine.visible=walk;of(mine).belt(mine,q,k)}
// For the saved game: what the player carries, how much is left in it and whether it is on the belt, and the same thing back again
const note=()=>mine?{kind:mine.userData.kind,rounds:mine.userData.rounds,left:mine.userData.left,put}:null
function hold(q){
 if(!q||mine||!Object.hasOwn(kinds,q.kind))return
 let more={};for(let k of ['rounds','left'])if(Number.isFinite(q[k]))more[k]=q[k]
 take(make(q.kind,more));Object.assign(mine.userData,more);told=0;if(q.put){put=true;stow(true)}}
function empty(){taking=wind=null;mine?.parent?.remove(mine);mine=null;put=false;for(let l of [...lying])gone(l)}
const api={note,hold,empty,hint:'',button:null,give,takeBack,kind,swings,make,fit:o=>of(o).fit(o),loose,take,drop,lose,seize,pick,toggle,windUp,letFly,press,next,counter,swing,pose,step,frame,
 get held(){return mine?mine.userData.kind:''},get inHand(){return grip()?mine.userData.kind:''},get mine(){return mine},get lying(){return lying},get aiming(){return !!wind?.w},
 get reach(){return grip()&&of(mine).reach||0},get use(){return mine&&!put&&of(mine).use||''},get click(){return mine&&!put&&of(mine).click||''}}
return api})()
