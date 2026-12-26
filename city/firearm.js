'use strict'
// ---------------------------------------------------------------- a pistol in the player's hands
// Out of the hand of an officer (R when he strikes, see whip() in city/armed.js), or picked up after one has gone down: see city/weapons.js. It is held in both hands,
// and in one at a run. Every click is a shot to where the small dot in the middle of the picture is. It kicks, so quick shots go
// high and wide, and so do shots at a run or in the air. There are only the rounds that were left in it. After the last one
// the slide stays open, and a click throws it at somebody. F hits with the pistol itself and uses no rounds, as an officer does
// when somebody is right in front of him.
{
const {weapons,gunfire,pistol,combat,boxing}=CITY,{BORE,MUZZLE}=pistol,{hero,arms}=onfoot,V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},wild=()=>(Math.random()+Math.random()+Math.random()-1.5)*1.15
const AGAIN=.13,LEAST=4 // seconds between two shots, and how many are left at least in one that somebody drops
const HOLD=[.075,-.175,-.48],LOW=[.2,-.33,-.42] // the middle of the right hand, seen from the eye (right, up, back): while standing or walking, and at a run
const TURN=.4 // the wrist is straight behind the grip, so the knuckles are on its right and the hand is turned so far away from the barrel
let since=9,nod=0,bloom=0,early=-9,clock=0,both=0,raised=0
const vA=V3(),vB=V3(),vC=V3(),vD=V3(),qA=new T.Quaternion(),eA=new T.Euler(),pull=V3()
const dot=document.createElement('div');dot.id='dot9';document.body.append(dot)
document.head.insertAdjacentHTML('beforeend','<style>#dot9{position:absolute;z-index:4;left:50%;top:50%;width:5px;height:5px;margin:-2.5px;border-radius:50%;background:#fff;box-shadow:0 0 3px #000a;pointer-events:none;opacity:0;transition:opacity .15s}</style>')

const pace=()=>hypot(vx,vz),fast=()=>smooth((pace()-4.6)/1.4)
const hitting=()=>arms[1].blow<arms[1].T*.8
function press(o,click){
 if(!click)return false // F: a blow, see WHIPS
 let u=o.userData;raised=1.1
 if(since<AGAIN||hitting()){early=clock;return true} // a little too soon counts as soon as it can
 if(u.rounds<1){if(u.dry){cast(o);return true}u.dry=true;gunfire.play('click',cam.position,.6);since=0;return true}
 shoot(o);return true}
function shoot(o){
 let u=o.userData,off=.0035+.0016*pace()+(hero.grounded?0:.012)+bloom*.02
 cam.updateMatrixWorld();cam.getWorldDirection(vA);vB.set(wild()*off,wild()*off,0).applyQuaternion(cam.quaternion);vA.add(vB).normalize()
 o.updateWorldMatrix(true,false);let at=o.localToWorld(vC.set(0,BORE,MUZZLE)).clone(),met=gunfire.fire(cam.position,vA,null,{at,mouth:v=>o.localToWorld(v.set(0,BORE,MUZZLE+.05))})
 u.rounds--;since=0;bloom=Math.min(1,bloom+.34);nod+=.021+.012*Math.random();pull.set(wild()*.35,.55,1)
 yaw+=wild()*.006;hero.roll+=wild()*.012
 if(met.kind==='person')combat.land(met.h,vA.x,vA.z,'shot',met.part)
 CITY.madeNoise?.('shot');if(!mall?.on)CITY.police?.fired?.()}
// An empty one still flies
function cast(o){cam.getWorldDirection(vA);hero.jolt=.6;arms[1].blow=9;weapons.drop([vA.x*13+vx*.6,vA.y*13+1.6,vA.z*13+vz*.6],true);impactSound('jump',2,person)}

// The view goes up with the shot, and most of the way back by itself
let seen=0
function step(dt,o){
 clock+=dt;since+=dt;bloom=Math.max(0,bloom-dt*1.9);raised=Math.max(0,raised-dt);pull.multiplyScalar(Math.exp(-dt*13))
 let to=nod;nod*=Math.exp(-dt*8.5);let up=seen+(to-seen)*(1-Math.exp(-dt*70));if(weapons.inHand==='pistol')pitch=clamp(pitch+(up-seen)*(up<seen?.72:1),-1.35,1.35);seen=up
 if(clock-early<.15&&since>=AGAIN&&!hitting()&&weapons.inHand==='pistol'&&o.userData.rounds>0){early=-9;shoot(o)}
 let want=fast()>.5&&!raised||hero.slide||!hero.grounded?0:1;both+=(want-both)*(1-Math.exp(-dt*11))
 o.work?.(o.userData.rounds<1?1:since<.035?1:Math.max(0,1-(since-.035)/.045))}
setInterval(()=>{let on=(weapons.inHand==='pistol'||weapons.aiming)&&walk&&!paused;if((dot.style.opacity==='1')!==on)dot.style.opacity=on?'1':'0'},100)

// ---------------------------------------------------------------- hitting with it
// Down across the face from the right, then back again from the left. Written like the swings in city/batons.js: when, where the wrist is,
// and which way the barrel points. The first counts for as much as the heavy blow of an officer
const GUARD=[.069,-.175,-.394,0,0,-1]
const WHIPS={
 whip:{T:.56,lands:.21,as:'right',to:-1,out:.45,heavy:true,keys:[[0,...GUARD],[.11,.29,.05,-.24,.25,.9,-.1],[.16,.24,.07,-.36,.15,.75,-.6],[.21,.06,-.03,-.52,-.35,.25,-.9],[.27,-.13,-.16,-.47,-.75,-.15,-.6],[.35,-.17,-.24,-.39,-.75,-.2,-.5],[.56,...GUARD]]},
 whipback:{T:.52,lands:.2,as:'left',to:1,out:.4,keys:[[0,...GUARD],[.1,-.15,-.06,-.32,-.75,.4,-.3],[.15,-.09,-.03,-.44,-.6,.3,-.75],[.2,.1,-.06,-.54,.05,.1,-1],[.26,.28,-.11,-.45,.6,0,-.75],[.34,.31,-.17,-.37,.55,-.05,-.8],[.52,...GUARD]]}}
boxing.BODY.whip=boxing.BODY.fore;boxing.BODY.whipback=boxing.BODY.back
// The hand round the grip: the top of the pistol is up, or towards the player while the barrel points up
const TOP_=V3(0,.6,.8)
function grasp(B,F,N){let left=vA.crossVectors(TOP_,B).normalize();F.copy(B).multiplyScalar(cos(TURN)).addScaledVector(left,-sin(TURN));N.copy(left).multiplyScalar(cos(TURN)).addScaledVector(B,sin(TURN))}
const {moves,swing,next,counter}=weapons.swings({moves:WHIPS,guard:GUARD,order:['whip','whipback'],answers:['whipback','whip'],long:.09,grasp})

// Both arms. The barrel points at what the dot is on, some way off, and the left hand lies round the right one
function pose(i,mix,ready,fingers){
 let low=fast()*(1-smooth(raised*4)),b=.004*sin(clock*2.1),sway=.012*Math.min(1,pace()/3)*sin(clock*7.5),k=smooth(both)
 let g=vA.set(...HOLD).lerp(vB.set(...LOW),low);g.x+=.03*(1-k)+sway*.6+.02*pull.x;g.y+=b+Math.abs(sway)*.5+.022*pull.y;g.z+=.055*pull.z
 let along=vC.set(-g.x/14,(-.075-g.y)/14+.17*pull.y,-1).lerp(vB.set(-.3,.42,-1),low*.9).normalize(),left=vB.set(-1,.1*low,0);left.addScaledVector(along,-left.dot(along)).normalize()
 let f=vD.copy(along).multiplyScalar(cos(TURN)).addScaledVector(left,-sin(TURN)),n=left.multiplyScalar(cos(TURN)).addScaledVector(along,sin(TURN))
 if(i){mix(g.x-.082*f.x-.028*n.x,g.y-.082*f.y-.028*n.y,g.z-.082*f.z-.028*n.z,f.toArray(),n.toArray(),fingers,1);return true}
 if(k>.02){ // palm against the fingers of the other hand, from the left and a little below
  let F=vD.set(.36,.1,-1).normalize();mix(g.x-.034-.09*F.x,g.y-.014-.09*F.y,g.z-.03-.09*F.z,F.toArray(),[.93,.1,.36],[1.25,1.5,.9],k)}
 return false}
weapons.kind('pistol',{name:'pistol',word:'Pistol',use:'Hit',click:'Shoot',reach:.12,long:V3(0,0,1),flat:V3(1,0,0),press,pose,step,moves,swing,next,counter,
 make:()=>pistol.make(),spent:o=>o.userData.rounds<1,better:(a,b)=>a.userData.rounds>b.userData.rounds,taken(o){o.userData.rounds=Math.max(LEAST,o.userData.rounds??LEAST);since=9;nod=seen=bloom=0;gunfire.load();gunfire.ready()},
 fit(o){o.position.set(0,-.028,.082);o.quaternion.setFromAxisAngle(V3(1,0,0),TURN).multiply(qA.setFromAxisAngle(V3(0,0,1),-PI/2))}, // its grip runs along the thumb side of the fist, the barrel past the knuckles
 belt(o,q,k){o.position.copy(q[3]).addScaledVector(k,.045);o.position.x+=k.z*.1;o.position.z-=k.x*.1;o.position.y+=.05;o.quaternion.setFromUnitVectors(V3(0,0,1),vA.set(k.x*.1,-1,k.z*.1).normalize())}})}
