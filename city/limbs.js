'use strict'
// ---------------------------------------------------------------- limbs
// What players see of their own arms and legs in a jump, a fall, a landing, a roll and a vault and when they run into a wall,
// and how the view leans with the weight of the body. poseBody(), drawHands() and footCamera() in index.html ask for it here.
// Four rules hold for all of it: one hand is ahead of the other, the legs go on running in the air, the feet reach for the
// ground before it comes, and a quarter of a second after that the view is level again.
// Places are in metres from the eye: x to the right, y up, z back. Hands and feet: 0 left, 1 right.
{
const {hero,arms}=onfoot,DEG=PI/180,PULL=11.2 // PULL: how fast a jump comes down again, as in onFoot()
const vec=()=>new T.Vector3(),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},mid=(a,b,k)=>a+(b-a)*k,mix=(a,b,k)=>a.map((v,j)=>v+(b[j]-v)*k)
const sum=(...p)=>{let o=vec();for(let i=0;i<p.length;i+=2)o.addScaledVector(p[i],p[i+1]);return o}
const hump=(t,up,from,to)=>smooth(t/up)*(1-smooth((t-from)/(to-from))) // comes up, stays, and is gone again
const between=(row,t)=>{ // from pose to pose, in a row of [when, pose]
 let i=0;while(i<row.length-2&&t>row[i+1][0])i++
 let [a,p]=row[i],[b,q]=row[i+1],k=smooth((t-a)/(b-a));return p.map((v,j)=>v+(q[j]-v)*k)}

// ---- poses of a right hand. A left one is the mirror image
// where it is, which way the fingers point, which way the palm looks, and how far the three joints of the fingers bend
const LEAD=[.14,-.06,-.60, -.12,.60,-1, -.30,-1,-.62, .05,.10,.08] // stretched out in front in a jump
const TRAIL=[.50,-.42,-.26, .80,-.05,-1, 0,-1,.20, .22,.32,.22] // the other one meanwhile, low and out to the side
const DOWN=[.37,-.34,-.45, .32,.02,-1, -.08,-1,-.10, .08,.14,.10] // the first of them again, on the way down
const NEXT=[.21,-.24,-.55, -.10,.34,-1, -.22,-1,-.35, .08,.14,.10] // and the second, which comes forward for the first step
const WIDE=[.47,-.17,-.46, .46,.42,-1, 0,-1,-.25, .04,.08,.06] // both, in a deep fall
const REST=[.13,-.33,-.50, -.22,-.10,-1, -.10,-1,-.05, .06,.12,.10] // on landing: one goes for the ground
const POISE=[.41,-.25,-.44, .42,.22,-1, -.05,-1,-.10, .10,.16,.12] // and the other keeps the balance
const REACH=[.17,-.03,-.56, -.04,1,-.50, 0,-.55,-1, .06,.12,.10] // up a wall, for the hand that takes hold a moment later
const BALL=[.13,-.23,-.31, -.50,.35,-1, -.20,-1,0, .50,.70,.45] // thrown about, with the arms round the knees
// a roll over the right shoulder, by how much of it is over. Flat on the ground, away from it, and pushing off again beside the body
const ROLL=[
 [[0,DOWN],[.13,[.30,-.15,-.53, -.10,1,-.42, .05,-.45,-1, .04,.08,.06]],[.32,[.36,-.12,-.44, .30,1,-.10, .10,0,-1, .05,.10,.08]],
  [.55,[.45,-.36,-.32, .30,.30,-1, -.30,-1,-.10, .18,.28,.20]],[.82,[.34,-.36,-.44, .05,.05,-1, -.10,-1,-.05, .10,.16,.12]],[1,NEXT]],
 [[0,DOWN],[.19,[.24,-.22,-.50, -.30,.95,-.55, -.05,-.55,-1, .05,.10,.08]],[.38,[-.03,-.14,-.40, -1,.24,-.36, -.05,-.55,-1, .16,.26,.20]],
  [.64,[-.01,-.17,-.43, -1,.10,-.34, 0,-.85,-.60, .20,.30,.22]],[.86,[.33,-.29,-.45, .20,.12,-1, -.10,-1,-.10, .10,.16,.12]],[1,DOWN]]]
// ---- and of the legs in a jump: the thigh so many degrees ahead of straight down, the knee bent by so many, the toes up by so many
// as the foot leaves the ground, half way, and reaching for the ground. The leg that goes ahead first, and the one that pushes off
const STRIDE=[[[60,94,-8],[26,50,-22],[58,26,24]],[[-24,32,-55],[10,72,-38],[80,22,36]]]
const STEP=[[20,24,8],[33,26,14]] // reaching for it after a short flight
// the feet in a roll, by how much of it is over: metres to their own side, up and ahead, from the eye
const TUMBLE=[[[0,[.10,-.80,.45]],[.3,[.13,-.62,.54]],[.5,[.13,-.44,.56]],[.68,[.12,-.47,.74]],[.85,[.11,-.62,.60]],[1,[.10,-.80,.40]]],
 [[0,[.10,-.80,.45]],[.3,[.12,-.56,.60]],[.5,[.11,-.36,.62]],[.68,[.10,-.33,.86]],[.85,[.10,-.50,.80]],[1,[.10,-.80,.50]]]]

// ---- what is going on
const view={roll:0,rolling:0,tilt:0,tilting:0}
const fly={on:false,w:0,t:0,left:0,long:1,lead:0,run:0,far:0,drop:0,reach:0,feet:0,u:0} // w: how much of it is seen in the arms. reach, feet: how far hands and feet are on their way to the ground
let vault=null,palms=null,landing=null,down=0,up=[0,0] // down: how much of a landing is seen in the arms. up: how far each reaches up a wall
// seconds until the feet are down, if nothing gets in the way
function soon(){
 let t=fly.left
 for(let i=0;i<2;i++){let g=onfoot.floor(person.x+vx*t,person.z+vz*t,hero.y+.1);t=(vy+Math.sqrt(Math.max(0,vy*vy+2*PULL*Math.max(0,hero.y-g))))/PULL}
 return t}
const spring=(at,by,to,w,dt)=>{for(let n=Math.ceil(dt*70),d=dt/n;n--;){view[by]+=(w*w*(to-view[at])-2*w*view[by])*d;view[at]+=view[by]*d}} // never swings past
// Once a frame, before the view and the body are drawn
function tick(dt){
 if(!(dt>0))return
 let h=hero,flying=CITY.glide?.flying,air=h.mode==='foot'&&!h.grounded&&!h.run&&!h.tuck&&!flying,look=clamp((pitch+1)/.8,0,1),roll=0,tilt=0
 if(air){
  if(!fly.on)Object.assign(fly,{on:true,t:0,left:.3,lead:gait%2<1?0:1,run:smooth((hypot(vx,vz)-1.5)/3)})
  fly.t+=dt;fly.left=soon();fly.long=fly.t+fly.left;fly.u=fly.t/fly.long
  fly.far=Math.max(smooth((fly.long-.6)/.6),smooth((Math.abs(vy-PULL*fly.left)-4.8)/3.4));fly.drop=smooth((-vy-5)/3.5);fly.reach=1-smooth((fly.left-.03)/.3);fly.feet=1-smooth((fly.left-.08)/(.22+.2*fly.far))
  if(!h.skid){
   let side=fly.lead?-1:1
   roll=side*(.03+.05*fly.far)*smooth(fly.t/.25)*(1-.8*fly.reach);tilt=.025*hump(fly.u,.15,.15,.5)-(.03+.06*fly.far)*smooth((fly.u-.35)/.4)*look}
 }else fly.on=false
 let w=air?smooth((fly.long-.3)/.25):0;fly.w+=(w-fly.w)*(1-Math.exp(-dt*(w>fly.w?15:9)))
 // a vault with one hand goes on until the feet are down behind the wall
 let m=h.mode==='move'?h.move:null
 if(m?.kind==='vault'&&m.hand!==undefined&&m!==vault?.m){ // it comes off the wall at 2 m/s, see reach() in city/flow.js
  let deep=clamp(m.to[1]-onfoot.floor(m.to[0]+m.dx*.8,m.to[2]+m.dz*.8,m.to[1]+.2),.3,1.4);vault={m,t:0,T:m.T+(Math.sqrt(4+2*PULL*deep)-2)/PULL,k:m.hand?-1:1,dx:m.dx,dz:m.dz,top:m.to[1],q:0}}
 if(vault){vault.t+=dt;vault.q=vault.t/vault.T;if(vault.q>=1||m!==vault.m&&!air)vault=null;else roll=vault.k*.21*hump(vault.q,.3,.42,1)}
 if(m?.kind==='pull'&&!m.path){let q=m.t/m.T,a=m.first?-1:1;roll=a*(.08*hump(q,.25,.25,.55)-.13*hump(q-.42,.25,.3,.58))} // towards the hand that is first, and the other way as the knee comes over
 if(h.tuck&&!h.tuck.flail&&!h.tuck.wild)roll=-.17*sin(PI*clamp(h.tuck.t/h.tuck.T,0,1)) // over the shoulder
 if(landing&&(landing.t+=dt)>=landing.T)landing=null
 down=landing?hump(landing.t,.07,.10+.1*landing.power,landing.T):0
 arms.forEach((o,i)=>{let to=m&&o.pin?.wait>0?1:0;up[i]+=(to-up[i])*(1-Math.exp(-dt*(to?28:8)))})
 catchWall(dt);if(palms)tilt-=.05*hump(palms.t-palms.met,.06,.06,.4)
 spring('roll','rolling',flying?0:roll,h.mode==='move'?17:13,dt);spring('tilt','tilting',flying?0:tilt,12,dt)}
// Running into a wall both palms come up and catch the body, the left one first
let caught=-9 // when they last did, by hero.clock
function catchWall(dt){
 let h=hero,{x,z}=person,go=hypot(vx,vz),first=onfoot.solids.first,on=h.mode==='foot'&&h.grounded&&!h.tuck&&!h.dodge&&!h.slide&&!h.sneak&&!h.held&&arms.every(o=>o.blow>=o.T)
 let drop=()=>{for(let o of arms)if(o.pin?.palm)o.pin=null;palms=null}
 if(!palms){
  if(!on||go<3.4||h.clock-caught<1||arms.some(o=>o.pin)||!CITY.combat?.free()||CITY.combat.fighting().length)return
  let ux=vx/go,uz=vz/go,far=.36+go*.21,hit=first(x,z,ux,uz,far,h.y+1.42);if(!hit||-(ux*hit[1]+uz*hit[2])<.75||!first(x,z,ux,uz,far+.1,h.y+1.75))return
  palms={t:0,met:.18,ix:-hit[1],iz:-hit[2]}}
 let was=palms.t;palms.t+=dt;caught=h.clock;if(was<palms.met&&palms.t>=palms.met)impactSound('climb',3,person)
 let {t,ix,iz}=palms;if(!on||t>.72||vx*ix+vz*iz<-.5)return drop()
 for(let o of arms){
  if(o.pin&&!o.pin.palm)return drop()
  let s=o.i?1:-1,from=o.i?.07:0,till=o.i?.72:.62;if(t<from||t>till){if(o.pin)o.pin=null;continue}
  if(o.pin)continue
  let px=x-iz*s*.21,pz=z+ix*s*.21,y=h.y+(o.i?1.65:1.58),q=first(px,pz,ix,iz,2.4,y);if(!q)return drop()
  o.pin={x:px+ix*q[0],y,z:pz+iz*q[0],dx:ix,dz:iz,kind:'wall',fx:0,fz:0,age:0,palm:true}}}
const land=power=>{landing={t:0,T:.32+.35*power,power,first:fly.lead}} // the hands come down with the body

// ---- arms. P: [x, y, z, how the fingers bend, bind], F fingers, N palm, as in drawHands(), which calls this for each hand
function arm(i,P,F,N,free){
 let s=i?1:-1,h=hero
 let to=(p,w)=>{if(w<=0)return;P[0]+=(p[0]*s-P[0])*w;P[1]+=(p[1]-P[1])*w;P[2]+=(p[2]-P[2])*w
  F.x+=(p[3]*s-F.x)*w;F.y+=(p[4]-F.y)*w;F.z+=(p[5]-F.z)*w;N.x+=(p[6]*s-N.x)*w;N.y+=(p[7]-N.y)*w;N.z+=(p[8]-N.z)*w;P[3]=P[3].map((c,k)=>c+(p[9+k]-c)*w)}
 if(fly.w>.004){
  let lead=i===fly.lead,up=smooth(fly.t/(lead?.22:.3)),a=lead?mix(LEAD,DOWN,fly.reach):mix(mix(NEXT,TRAIL,fly.run),NEXT,Math.max(fly.reach,.45*smooth((fly.u-.4)/.4)))
  if(lead){let q=fly.t*6.4;a[0]+=.07*fly.u+.014*sin(q);a[1]-=.10*fly.u-.02*sin(q+1)} // it sinks a little all the way, and is never quite still
  if(fly.drop){let q=fly.t*7.2+i*PI,b=WIDE.slice();b[0]+=.04*cos(q);b[1]+=.085*sin(q);b[2]+=.05*cos(q);b[4]+=.2*sin(q);a=mix(a,b,fly.drop*(1-.6*fly.reach))}
  to(a,fly.w*up*free)}
 if(landing){let mine=i===landing.first;to(mine?REST:POISE,down*free*(mine?.6+.4*landing.power:.75))}
 to(REACH,up[i])
 let r=h.tuck;if(r&&!r.flail)to(r.wild||r.topple?BALL:between(ROLL[i],clamp(r.t/r.T,0,1)),smooth(r.t*11)*smooth((r.T-r.t)*9))
 return P}

// ---- legs
// metres ahead of the hip and below it
const swung=([a,b],b9)=>{a*=DEG;b=a-b*DEG;return[sin(a)*b9.thigh+sin(b)*b9.shin,cos(a)*b9.thigh+cos(b)*b9.shin]}
// how far the trunk leans, in the air. With the feet out ahead for the landing the body sits back
const sit=()=>.05-.30*fly.feet*fly.far
// a leg in the air: [metres ahead, metres down, how far the toes are up]
function stride(n,b){
 let i=n===1-fly.lead?0:1,[off,half,down]=STRIDE[i],a=mix(mix(off,half,smooth(fly.u/.55)),mix(STEP[i],down,.25+.75*fly.far),fly.feet)
 if(fly.drop){let q=fly.t*5.6+n*PI,k=fly.drop*(1-fly.feet);a=mix(a,[24+20*sin(q),40+16*sin(q+1),-20],k)} // in a deep fall they pedal slowly
 return[...swung(a,b),a[2]*DEG]}
// Over a wall with one hand on it the body swings round that hand: hips and legs go out to the other side and come in again in front.
// neck: where it hangs from. Returns the hips
function swing(neck,long){
 let {q,k,dx,dz,top}=vault,W=vec().set(dx,0,dz),S=vec().set(-dz*k,0,dx*k),a=PI*(1-smooth((q-.02)/.42)),c=mid(.995,clamp((neck.y-top-.16)/long,.12,.80),hump(q,.25,.62,1)),r=Math.sqrt(1-c*c)
 return sum(neck,1,W,long*r*cos(a),S,long*r*sin(a),vec().set(0,1,0),-long*c)}
function over(n,hips,floor,foot){
 let {q,k,dx,dz,top}=vault,W=vec().set(dx,0,dz),S=vec().set(-dz*k,0,dx*k),U=vec().set(0,1,0),far=(n?1:-1)===k // the leg away from the hand goes first and is stretched
 let a=PI*(1-smooth((q-(far?0:.08))/.46)),up=hump(q,far?.3:.36,far?.64:.70,1),out=far?mid(.40,.80,up):mid(.12,.56,up)
 let dir=sum(W,cos(a),S,sin(a)),at=sum(hips,1,dir,out,U,far?mid(-.66,.15,up):mid(-.72,-.04,up),S,far?.05:-.06)
 at.y=Math.max(at.y,(q>.12&&q<.72?top:floor)+foot)
 return{at,toe:sum(U,.35+.6*up,dir,1-.6*up),top:sum(U,1-.7*up,dir,-.25-.6*up),knee:sum(U,1,dir,.35,S,far?0:-.3)}}
// In a roll the feet stay on the ground until the body has tipped over them, come up against the sky, and one of them is down first.
// F, R, U: ahead, right and up as the body lies now. by: the way the legs face
function tumble(n,{eye,base,F,R,U,by,floor,foot}){
 let D=vec().set(-sin(by),0,-cos(by)),L=vec().set(cos(by),0,-sin(by)),u=clamp(hero.tuck.t/hero.tuck.T,0,1),s=n?1:-1,off=1-smooth((u-.16)/.16),on=smooth((u-(n?.70:.78))/.17)
 let [x,y,z]=between(TUMBLE[n],u)
 let at=sum(eye,1,R,x*s,U,y,F,z),up=vec().set(0,1,0),ground=sum(base,1,L,s*.11,D,on>off?(n?.46:-.06):-.04);ground.y=floor+foot
 let k=Math.max(off,on);at.lerp(ground,k);at.y=Math.max(at.y,floor+foot)
 return{at,toe:sum(U,1-k,F,.4*(1-k),D,k),top:sum(F,-(1-k),U,.3*(1-k),up,k),knee:sum(U,1,F,.6,R,s*.3)}}

CITY.limbs={tick,land,arm,sit,stride,swing,over,tumble,view,get up(){return fly.w},get landed(){return Math.max(down,...up)},get curled(){let u=hero.tuck.t/hero.tuck.T;return hump(u,.2,.75,1)},get vaulting(){return !!vault},get rolling(){return !!hero.tuck&&!hero.tuck.flail&&!hero.tuck.wild&&!hero.tuck.topple},
 state:()=>({fly:{...fly},vault:vault&&{q:vault.q,T:vault.T,k:vault.k},palms:palms&&{...palms},landing:landing&&{...landing},view:{...view}})}
}
