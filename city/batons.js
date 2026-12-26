'use strict'
// ---------------------------------------------------------------- batons to pick up
// A guard who goes down, or whose baton is twisted out of the hand, has dropped it. It lies on the ground and glows a little, and
// E picks it up. From then on F swings it instead of the fists: across from the right, back again from the left, then down from
// above. It reaches further than a fist and does more. It is on the belt whenever the right hand is needed for something else, and
// whoever is knocked out has lost it. city/combat.js calls loose() when somebody drops theirs, next() and swing() for the player's
// blows, and pose() for the arm between them.
CITY.batons=(()=>{
const {hero,arms}=onfoot,{boxing,combat}=CITY,V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const NEAR=1.25,MOST=8,LONG=.4 // how far E reaches, how many lie about at most, and from the hand to the part that hits
// The three swings. keys: when, where the hand is, seen from the eye (right, up, back), and which way the baton points.
// as: whose blow it feels like to whoever takes it, in ROCK of city/combat.js. out: how far the elbow goes out
const GUARD=[.27,-.2,-.38,.12,.9,-.35]
const SWINGS={
 fore:{T:.5,lands:.18,as:'right',to:-1,out:.55,keys:[[0,...GUARD],[.08,.4,.0,-.2,.5,.62,.6],[.14,.32,.01,-.42,.86,.32,-.35],[.18,.1,-.05,-.52,.1,.16,-1],[.23,-.14,-.13,-.48,-.8,-.02,-.6],[.31,-.27,-.2,-.36,-.95,.12,.05],[.5,...GUARD]]},
 back:{T:.5,lands:.19,as:'left',to:1,out:.35,keys:[[0,...GUARD],[.09,-.2,-.06,-.3,-.72,.6,.35],[.14,-.1,-.03,-.45,-.78,.2,-.6],[.19,.12,-.06,-.54,-.02,.14,-1],[.25,.34,-.1,-.46,.85,-.02,-.5],[.33,.42,-.16,-.32,.9,.16,.2],[.5,...GUARD]]},
 over:{T:.64,lands:.28,as:'cross',out:.3,heavy:true,keys:[[0,...GUARD],[.14,.2,.13,-.2,-.05,.5,.85],[.22,.13,.16,-.38,-.05,.96,.1],[.28,.05,.0,-.55,0,.25,-.97],[.35,.0,-.24,-.53,0,-.5,-.87],[.45,-.02,-.36,-.42,-.05,-.7,-.7],[.64,...GUARD]]}}
const ORDER=['fore','back','over']
for(let k in SWINGS)combat.moves[k]={...SWINGS[k],hand:1,club:true}
// what hips, shoulders and the view do, for city/boxing.js. The backhand opens up to the right, so its shoulder goes back.
Object.assign(boxing.BODY,{
 //          side   up    on    lean  look  nod   turn  hips  lift
 fore:{from:.42,
  load:[    .05, -.02, -.02,  .07, -.08,  .01, -.5,  -.36,  .02],
  hit:[    -.04, -.04,  .08, -.14,  .09, -.02,  .66,  .58,  .03],
  past:[   -.08, -.05,  .08, -.16,  .26, -.03, 1.1,   .92,  .02]},
 back:{from:.45,
  load:[   -.06, -.03, -.01, -.08,  .1,   0,    .95,  .7,   .03],
  hit:[     .03, -.03,  .08,  .13, -.06, -.01,  .4,   .3,   .02],
  past:[    .07, -.03,  .06,  .16, -.24, -.01, -.3,  -.2,   0]},
 over:{from:.5,
  load:[    .03,  .03, -.03,  .05, -.03,  .1,  -.4,  -.3,   .09],
  hit:[    -.03, -.05,  .1,  -.08,  .03, -.1,   .8,   .7,   .02],
  past:[   -.05, -.13,  .12, -.1,   .05, -.22, 1.05,  .9,  -.03]}})

let mine=null,lying=[],taking=null,turn=0,last=-9,clock=0,belt=0,away=0 // away: seconds that it stays on the belt
const sA=V3(),sB=V3(),sC=V3(),sD=V3(),qA=new T.Quaternion(),eA=new T.Euler(),UP=V3(0,1,0)
const home=()=>arms[1].hand.parent,inside=()=>mall?.on?mall:null
const glow=(o,much)=>{let m=o.children[0].material;if(much)m.emissive.setHex(0xff4a1c);m.emissiveIntensity=much}

// ---------------------------------------------------------------- on the ground
// Out of somebody's hand: where it was, which way it pointed, and how fast it goes
function loose(at,way,v,o=combat.baton()){
 o.position.copy(at);o.quaternion.setFromUnitVectors(UP,sA.copy(way).normalize());o.visible=true;home().add(o)
 lying.push({o,v:V3(v[0],v[1],v[2]),still:false,place:inside(),spin:6+5*Math.random()});if(lying.length>MOST)gone(lying[0])}
function gone(l){l.o.parent?.remove(l.o);l.o.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});lying=lying.filter(o=>o!==l)}
function fly(l,dt){
 let {o,v}=l,p=o.position;v.y-=9.81*dt
 if(onfoot.solidAt(p.x+v.x*dt*2,p.z+v.z*dt*2,p.y)){v.x*=-.3;v.z*=-.3}
 p.addScaledVector(v,dt);o.quaternion.premultiply(qA.setFromAxisAngle(sA.set(v.z,0,-v.x+1e-4).normalize(),dt*l.spin))
 let floor=onfoot.floor(p.x,p.z,p.y+.15)+.02;if(p.y>floor)return
 p.y=floor;impactSound('brick',Math.min(7,2+v.length()),p)
 if(v.length()<3){l.still=true;sA.copy(UP).applyQuaternion(o.quaternion).setY(0);if(sA.lengthSq()<.01)sA.set(1,0,0);o.quaternion.setFromUnitVectors(UP,sA.normalize())}
 else v.set(v.x*.45,-v.y*.3,v.z*.45)}
// The one E would pick up now: close by, and nothing in the way of bending down for it
function atHand(){
 if(mine||taking||!lying.length||!combat.free()||!hero.grounded||hero.slide)return null
 let best=null,near=NEAR
 for(let l of lying){let p=l.o.position,d=hypot(p.x-person.x,p.z-person.z);if(!l.still||l.place!==inside()||d>near||Math.abs(p.y-hero.y)>1)continue;near=d;best=l}
 return best}
// E. True when there was one.
function pick(){let l=atHand();if(!l)return false;taking={t:0,l};return true}

// ---------------------------------------------------------------- in the hand
function hold(o){glow(o,0);o.traverse(m=>m.frustumCulled=false);mine=o;turn=0;stow(false)}
// In the fist it lies a little askew, the way a stick does
const ASKEW=[Math.cos(.44),0,Math.sin(.44)]
function stow(on){
 if(!mine||!!mine.userData.belt===on&&mine.parent)return
 mine.userData.belt=on;if(on)home().add(mine);else{arms[1].hand.add(mine);mine.position.set(0,-.028,.082);mine.quaternion.setFromUnitVectors(UP,sA.set(...ASKEW))}
 if(clock-belt>.4)impactSound('run',2,person);belt=clock}
// Somebody who is knocked out loses it
function lose(){
 if(taking)taking=null
 if(!mine)return;mine.getWorldPosition(sB);mine.getWorldQuaternion(qA);sC.copy(UP).applyQuaternion(qA);mine.parent?.remove(mine);mine=null;loose(sB,sC,[-sin(yaw)*.8,.5,-cos(yaw)*.8])}
const next=()=>{away=0;stow(false);if(clock-last>1.1)turn=0;last=clock;return ORDER[turn++%3]}
// Where the hand is in a swing, for blow() in city/combat.js. The part that hits goes for the head of whoever stands in front
const keyed=(keys,t)=>keys[0].slice(1).map((v,j)=>{let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++
 let a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(keys.length-1,i+2)],l=c[0]-b[0],u=clamp((t-b[0])/l,0,1),n=j+1
 let m0=c===a||c[0]===a[0]?0:(c[n]-a[n])/(c[0]-a[0])*l,m1=d[0]===b[0]?0:(d[n]-b[n])/(d[0]-b[0])*l,u2=u*u,u3=u2*u
 return (2*u3-3*u2+1)*b[n]+(u3-2*u2+u)*m0+(3*u2-2*u3)*c[n]+(u3-u2)*m1})
const F=V3(),N=V3()
// The fist round a baton that points along B, on a forearm that comes from the elbow
function fist(x,y,z,B){
 sD.set(x-.2,y+.3,z+.02).normalize();let up=sD.addScaledVector(B,-sD.dot(B)).normalize()
 N.crossVectors(B,up);F.copy(up).multiplyScalar(ASKEW[0]).addScaledVector(B,ASKEW[2])}
function aimed(o,p){
 let h=o.to,q=h?.q;if(o.struck||!q||h.rag)return o.off
 let k=h.scale||1,[x,y,z,a,b,c]=keyed(p.keys,p.lands);sA.set(a,b,c).normalize();fist(x,y,z,sA) // the middle of the fist is a little way from the wrist
 let hits=[x,y,z].map((v,i)=>v+LONG*sA.getComponent(i)+.082*F.getComponent(i)+.028*N.getComponent(i))
 sB.set(q[2].x,q[2].y+(h.up??gnd(h.x,h.z))+(p.heavy?.16:.04)*k,q[2].z).sub(cam.position).applyQuaternion(qA.setFromEuler(eA.set(cam.rotation.x,yaw,cam.rotation.z,'YXZ')).invert())
 return o.off=hits.map((v,i)=>clamp(sB.getComponent(i)+(i>1?.08:0)-v,-[.12,.22,.16][i],[.12,.22,.16][i]))}
function swing(o,p){
 let t=Math.min(o.blow,p.T),v=keyed(p.keys,t),hit=p.lands,off=aimed(o,p),u=smooth((t-.05)/(hit-.05))*(1-smooth((t-hit-.05)/.2)),on=o.blow<p.T?smooth(o.blow/.05):1-smooth((o.blow-p.T)/.25)
 let at=[0,1,2].map(j=>v[j]+off[j]*u),B=sC.set(v[3],v[4],v[5]).normalize();if(o.stop)B.lerp(sA.set(GUARD[3],GUARD[4],GUARD[5]),o.stop*smooth((t-hit)/.08)).normalize() // bounced off something hard
 fist(at[0],at[1],at[2],B);o.elbow=p.out*on
 let now={at,f:F,n:N,on}
 if(o.from){let q=o.from,w=1-smooth(o.blow/.08);if(w<=0)o.from=null;else{now.at=at.map((a,j)=>a+(q.at[j]-a)*w);F.lerp(q.f,w);N.lerp(q.n,w);now.on=Math.max(on,q.on*w)}}
 o.now={...now,f:F.clone(),n:N.clone()};return now}
// The right arm between two swings: on guard with it, and down for one on the ground. mix is from arm() in city/combat.js.
// True when the fist stays closed round it.
function pose(mix,ready,fingers){
 if(taking){let {o}=taking.l,w=smooth(taking.t/.16)*(1-smooth((taking.t-.24)/.2));sB.copy(o.position).sub(cam.position).applyQuaternion(qA.setFromEuler(eA.set(cam.rotation.x,yaw,cam.rotation.z,'YXZ')).invert())
  mix(clamp(sB.x,-.3,.45),Math.max(-.95,sB.y+.06),clamp(sB.z,-.8,-.25),[-.1,-.8,-.6],[-.3,-.6,.5],taking.t<.2?[.3,.4,.3]:fingers,w);return !!mine}
 if(!grip())return false
 if(ready>.02){sC.set(GUARD[3],GUARD[4],GUARD[5]).normalize();let b=.008*sin(clock*3);fist(GUARD[0],GUARD[1],GUARD[2],sC);mix(GUARD[0],GUARD[1]+b,GUARD[2],F.toArray(),N.toArray(),fingers,ready*.95)}
 return true}
const grip=()=>!!mine&&!mine.userData.belt

// ---------------------------------------------------------------- once a frame
const busy=()=>hero.mode!=='foot'||!walk||arms[1].pin||hero.held||combat.state().toss||!!combat.state().parry||CITY.glide?.flying
function step(dt){
 clock+=dt
 for(let l of [...lying]){
  if(l.place!==inside()){gone(l);continue}
  if(!l.still)fly(l,dt);else{let d=hypot(l.o.position.x-person.x,l.o.position.z-person.z);l.o.visible=d<90;glow(l.o,d<14?.5+.35*sin(clock*5):0)}}
 if(taking){taking.t+=dt;hero.dip=Math.max(hero.dip,.42*smooth(taking.t/.16)*(1-smooth((taking.t-.24)/.26)))
  if(taking.t>.2&&!taking.got){let {o}=taking.l;taking.got=true;taking.l={o:{position:o.position.clone()}};lying=lying.filter(l=>l.o!==o);o.parent?.remove(o);hold(o);impactSound('brick',3,person)}
  if(taking.t>.46)taking=null}
 if(mine){away=busy()?.15:Math.max(0,away-dt);stow(away>0)}
 api.hint=atHand()?'E　Pick up the baton':'';api.button=api.hint?['Baton','Pick up the baton']:null}
// On the belt it hangs from the right hip. After the body is in its place
function frame(){
 if(!mine?.userData.belt)return
 let q=onfoot.body.q,k=sA.subVectors(q[3],q[6]).setY(0).normalize();mine.visible=walk
 mine.position.copy(q[3]).addScaledVector(k,.1);mine.position.y+=.06;mine.quaternion.setFromUnitVectors(UP,sB.set(k.z*.18,-1,-k.x*.18).normalize())}
const api={hint:'',button:null,loose,lose,pick,next,swing,pose,step,frame,get held(){return !!mine},get inHand(){return grip()},get lying(){return lying}}
return api})()
