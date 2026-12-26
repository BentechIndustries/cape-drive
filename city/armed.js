// People with a pistol: the police in the street and the armed officers inside the malls. Whoever has one keeps it low in both
// hands, or points it at the player. Before he shoots he cocks it and takes aim for a moment, and a red arc round the middle of
// the picture shows from which side, so there is time to give up, run, get behind something or jump aside. Then come one to three
// quick shots. After fifteen he has to load. When somebody points it and when he may shoot is up to the file he belongs to.
// The pistol itself is in city/pistol.js, and what a shot does in city/gunfire.js.
//
// CITY.armed
//   arm(h)            gives somebody a pistol. Once, as soon as h is made, and after h.manner is set if there is one
//   step(h, dt, how)  once a frame. how: 'low', 'point' (at the player) or 'fire' (and shoot when the aim is good). True when a shot falls
//   pose(h)           the arms round the pistol. Once a frame, after the walking pose
//   signs(dt)         the red arcs. Once a frame
//   lose(h), bare(h)  it has been taken away from him, or he has dropped it, and whether that is so. He has another the next time he comes
//   whip(h, d, dt)    the player is right in front of him: he strikes with it. R at the right moment takes it away from him
//   aims(h)           is he pointing it at the player? How near he is to a shot, from 0 to 1, or -1 if he isn't
//   startle(h)        the player reached for it and missed: he fires at once
//   sees(h, far)      is the player in sight from where h stands, no more than far metres off? Walls, cars and counters hide them
//   feet(h)           the height h stands at
CITY.armed=(()=>{
const AIM=1.3,AGAIN=1.5,HIT=.21 // seconds of aiming before the first shot and before the next few, and the health that a hit costs
const ROUNDS=15,LOAD=2.3 // shots in a magazine, and the seconds it takes to change it
const QUIET=9 // if nobody has shot at the player for so many seconds, the first shot goes past them
const GRIP=.085 // from the wrist to the grip
const V3=T.Vector3,fight=CITY.combat,{pistol,gunfire}=CITY,{BORE,MUZZLE}=pistol,{hero,solids}=onfoot,chance=(a,b)=>a+Math.random()*(b-a)
let clock=0,under=-99 // when somebody last shot at the player
const crouched=()=>hero.tall<1.5
// what he points at: the player's chest, or whoever sits at the wheel of the player's car
// or at the baboon he is to chase off (h.quarry)
const mark=(to,h)=>h?.quarry?to.copy(h.quarry.at).setY(h.quarry.at.y+.35):walk?to.set(person.x,hero.y+(crouched()?.7:1.1),person.z):to.set(pos.x+.36*cos(a),ride.y+1.05,pos.z-.36*sin(a))
const feet=h=>h.up??(mall?.on?0:gnd(h.x,h.z)-shoreDrop(h.x,h.z))

// ---------------------------------------------------------------- sounds, and what somebody holds
function sound(seconds,f){ // f(t): the wave at t seconds, from -1 to 1
 let rate=24000,N=Math.floor(rate*seconds),view=new DataView(new ArrayBuffer(44+N*2)),word=(at,w)=>[...w].forEach((c,i)=>view.setUint8(at+i,c.charCodeAt(0)))
 word(0,'RIFF');view.setUint32(4,36+N*2,true);word(8,'WAVEfmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);word(36,'data');view.setUint32(40,N*2,true)
 for(let i=0;i<N;i++)view.setInt16(44+i*2,clamp(f(i/rate)*Math.min(1,(N-i)/300),-1,1)*32000,true)
 return new Audio(URL.createObjectURL(new Blob([view],{type:'audio/wav'})))}
// h.pistol: raise 0 to 1, from low to pointed. aim: seconds he has been aiming, below 0 while he waits after a few shots. left: how
// many more are to come at once, and next: when. shot: seconds since the last one. rounds: what is left in it. load: seconds until
// the new magazine is in
function arm(h){
 let own=h.manner,gun=pistol.make();gun.visible=false;S.add(gun);handheld.push(gun)
 h.pistol={raise:0,aim:0,left:0,next:0,shot:9,rounds:ROUNDS,load:0,gun,mouth:new V3(),at:-9}
 h.manner={...own,bones(h,rest){own?.bones?.(h,rest);h.fists=1},hold(h){own?.hold?.(h);show(h)}};return h}

// ---------------------------------------------------------------- seeing and shooting
// From the eyes to the player's head, so a car or a counter hides someone who crouches behind it
function sees(h,far=40){
 let to=walk?person:pos,dx=to.x-h.x,dz=to.z-h.z,d=hypot(dx,dz),y0=feet(h)+1.6*h.scale;if(d>far)return false
 // the shapes of the things close to the player are known. From further off the outlines of the houses have to do
 if(!mall?.on&&(!walk||d>25&&Math.abs(hero.y-y0)<4)&&clearPath(h.x,h.z,to.x,to.z,.3,true)<1)return false
 if(!walk||d<.5)return true
 let y1=hero.y+(crouched()?.9:1.5),n=Math.max(1,Math.ceil(d/3)),l=(d-.25)/n
 for(let i=0;i<n;i++)if(solids.first(h.x+dx/d*l*i,h.z+dz/d*l*i,dx/d,dz/d,l,y0+(y1-y0)*(i+.5)/n))return false
 return true}
const limp=h=>{let b=h.brawl;return !!h.rag||!!b&&(!!b.rise||!!b.lay||!!b.out||b.act==='tossed'||b.act==='down')}
// Taken away, or dropped. The next time he comes he has another
function bare(h){let p=h.pistol;if(p?.gone&&p.gone!==h.brawl){p.gone=null;p.rounds=ROUNDS}return !!p?.gone}
function lose(h){let p=h.pistol;p.gone=h.brawl||true;p.gun.visible=false;return p.rounds}
// Too close to shoot: from behind the ear and over the top, with the pistol in the fist
const WHIPS={wind:1,strike:1,recover:1},NEAR=1.75
function whip(h,d,dt){
 let b=h.brawl;if(!b||bare(h))return false
 if(b.whip&&WHIPS[b.act]){b.wait=0;return true}
 b.whip=false;h.rest_=Math.max(0,(h.rest_||0)-dt)
 if(!walk||d>NEAR||h.rest_||fight.state().out||busy(h)||h.climb||Math.abs(hero.y-feet(h))>1)return false
 h.rest_=chance(.7,1.4);b.wait=0;fight.attack(h,'heavy');Object.assign(b,{whip:true,hand:0,feint:false,more:0,sure:true,long:chance(.72,.9)});return true}
const busy=h=>limp(h)||!!h.climb||['stun','jack','leave'].includes(h.brawl?.act) // his hands are needed elsewhere
function step(h,dt,how='low'){
 if(h.brawl?.blind>0)how='low' // pepper spray in the eyes
 let p=h.pistol;if(bare(h)){p.raise=p.aim=p.left=0;p.shot=9;return false}
 if(h.brawl?.whip&&!WHIPS[h.brawl.act])h.brawl.whip=false
 let able=!busy(h)&&!h.brawl?.whip,up=how!=='low'&&able&&!p.load;p.shot+=dt;p.raise=clamp(p.raise+(up?5:-3.4)*dt,0,1)
 if(p.load&&able)fill(h,dt);else if(p.rounds<1&&able&&p.shot>.5)p.load=LOAD
 if(!up||how!=='fire'){p.left=0;p.aim=p.aim<0?Math.min(0,p.aim+dt):Math.max(0,p.aim-dt*2);return false}
 if(!h.quarry)aimers.set(h,clock)
 if((p.left?p.next-dt<=0:p.aim+dt>=AIM)&&gunfire.inLine(mouth(h),mark(new V3(),h),h)){p.next=Math.max(p.next,.2);p.aim=Math.min(p.aim,AIM-.2);return false} // somebody else is in the way
 if(p.left){if((p.next-=dt)>0)return false;p.left--;p.next=chance(.2,.32);shoot(h);return true}
 let was=p.aim;p.aim+=dt;if(was<.1&&p.aim>=.1)gunfire.play('cock',mouth(h),.5)
 if(p.aim<AIM)return false
 let d=hypot(me().x-h.x,me().z-h.z);p.string=0;p.left=Math.min(p.rounds-1,Math.floor(Math.random()*(d<16?3:2)));p.next=chance(.22,.34);p.aim=AIM-AGAIN-chance(0,.7);shoot(h);return true}
// The player can go for it while it is pointed at them, see snatch() in city/combat.js
function aims(h){let p=h.pistol;return !p||h.quarry||bare(h)||busy(h)||h.brawl?.whip||p.raise<.6?-1:p.left?1:clamp(p.aim/AIM,0,1)}
function startle(h){let p=h.pistol;if(aims(h)<0||p.rounds<1)return;aimers.set(h,clock);under=clock;p.string=0;p.left=0;p.aim=AIM-AGAIN-chance(0,.4);shoot(h);fight.alarm(h.x,h.z,true)}
// A new magazine: the empty one falls out, the full one goes in, and the slide springs forward
function fill(h,dt){
 let p=h.pistol,was=p.load,past=t=>was>t&&p.load<=t;p.load-=dt
 if(past(LOAD-.35))gunfire.play('out',mouth(h),.55);if(past(.75))gunfire.play('in',mouth(h),.6);if(past(.25)){gunfire.play('rack',mouth(h),.6);p.rounds=ROUNDS}
 if(p.load<=0)p.load=0}
const me=()=>walk?person:pos,wild=()=>{let u=0;for(let i=0;i<4;i++)u+=Math.random()-.5;return u*1.73} // about 1 either way, seldom more than 2
// The end of the barrel as it was last drawn, or about there
const mouth=h=>{let p=h.pistol;return clock-p.at<.1?p.mouth:p.mouth.set(h.x+.55*sin(h.yaw??h.r),feet(h)+1.4*h.scale,h.z+.55*cos(h.yaw??h.r))}
// Distance, running and the kick of the shot before make him miss, and a slide, a jump or a step to the side just then always do.
// A driver sits behind steel: it hurts less, and never so much that it knocks them out at the wheel
function shoot(h){
 if(h.quarry){ // over its head, or into the ground in front of it
  let p=h.pistol,from=mouth(h),to=mark(new V3(),h);p.string=(p.string||0)+1;p.shot=0;p.rounds--;to.x+=chance(-.7,.7);to.z+=chance(-.7,.7);to.y+=Math.random()<.5?chance(.8,1.4):-.35;gunfire.fire(from,to.sub(from),h);h.unit.errand?.shot(h.quarry);return}
 let p=h.pistol,from=mouth(h),at=mark(new V3()),dx=at.x-from.x,dz=at.z-from.z,d=hypot(dx,dz)||1,pace=walk?hypot(vx,vz):measured
 let off=.05+.018*d+(pace>4.2?.42:pace>1.5?.14:0)+(walk&&crouched()?.05:0)+.07*(p.string||0),side=wild()*off,up=wild()*off*.6
 if(clock-under>QUIET||walk&&(hero.slide||hero.dodge||hero.tuck||!hero.grounded))side=(Math.random()<.5?-1:1)*chance(.45,1.1)
 under=clock;p.string=(p.string||0)+1;p.shot=0;p.rounds--
 at.x+=dz/d*side;at.z-=dx/d*side;at.y+=up
 let met=gunfire.fire(from,at.sub(from),h);if(met.kind!=='player')return
 if(!walk){if(fight.state().health>.4)fight.hurt(HIT*.4,'shot');return}
 fight.shot(HIT,dx/d,dz/d)}

// ---------------------------------------------------------------- the arms, and the things themselves
const at_=new V3(),to_=new V3(),pole=new V3(),fore=new V3(),dir=new V3(),low_=new V3(),up_=new V3(0,1,0),nil=new V3(),mat=new T.Matrix4()
// how far up or down the player's chest is from his shoulders, as the slope of the line between them
const slope=h=>{let t=mark(at_,h);return(t.y-feet(h)-1.38*h.scale)/Math.max(1.5,hypot(t.x-h.x,t.z-h.z))}
function pose(h){ // 9 to 11 is his right arm, 12 to 14 the left
 if(busy(h)||bare(h)||h.brawl?.whip)return
 let {q,scale:k,body:B}=h,r=h.yaw??h.r,s=sin(r),c=cos(r),A=(B?B.upper:.28)*k,E=(B?B.fore:.25)*k,mx=(q[9].x+q[12].x)/2,my=(q[9].y+q[12].y)/2,mz=(q[9].z+q[12].z)/2
 let p=h.pistol,t=ease(p.raise),kick=recoil(p),y=clamp(slope(h)*.5,-.34,.4)+kick*.075,z=kick*.05
 if(kick>.02)for(let j of [2,9,12]){let k=.022*kick*t*(j===2?1.3:1);q[j].x-=s*k;q[j].z-=c*k} // it throws his shoulders back
 let hand=(j,a,b)=>{let [x,up,f]=a.map((v,i)=>v+(b[i]-v)*t);to_.set(mx+(c*x+s*f)*k,my+up*k,mz+(-s*x+c*f)*k);let side=j===9?-.6:.6;pole.set(c*side,-1,-s*side);fight.reach(q,j,to_.clone(),pole.clone(),A,E)}
 if(p.load){let u=clamp(1-p.load/LOAD,0,1),down=ease(clamp((u-.05)/.2,0,1))*(1-ease(clamp((u-.5)/.2,0,1)));hand(9,[-.05,-.14,.34],[-.05,-.14,.34]);hand(12,[.02,-.2-.3*down,.3-.16*down],[.02,-.2-.3*down,.3-.16*down]);return} // the left hand gets a new magazine from the belt
 hand(9,[-.1,-.36,.3],[-.03,.13+y,.49-z]);hand(12,[.02,-.39,.33],[.03,.095+y,.465-z])}
// 1 at the shot, and nothing again a quarter of a second later
const recoil=p=>p.shot<.03?p.shot/.03:Math.max(0,1-(p.shot-.03)/.22)**2
function show(h){
 let p=h.pistol,{q,scale:k}=h,{gun}=p,r=h.yaw??h.r;if(h.climb||bare(h))return // in its holster, or gone
 fore.subVectors(q[11],q[10]).normalize();gun.position.copy(q[11]).addScaledVector(fore,GRIP*k);gun.position.y+=feet(h)
 if(limp(h))dir.copy(fore)
 else if(h.brawl?.whip)dir.set(sin(r)*.5,.75,cos(r)*.5).addScaledVector(fore,.7).normalize() // like a club
 else{
  let t=ease(p.raise);low_.set(sin(r)*.55,-.83,cos(r)*.55);if(p.load)low_.set(sin(r)*.8+cos(r)*.25,.5,cos(r)*.8-sin(r)*.25)
  if(t>0){mark(dir,h).sub(gun.position);dir.y-=BORE;dir.normalize();dir.lerp(low_,1-t);dir.y+=.3*recoil(p)*t}else dir.copy(low_)
  dir.normalize()}
 gun.quaternion.setFromRotationMatrix(mat.lookAt(dir,nil,up_));gun.scale.setScalar(k);gun.visible=true
 gun.work(p.rounds<1||p.load>.25?1:p.shot<.04?1:Math.max(0,1-(p.shot-.04)/.045))
 p.mouth.set(0,BORE,MUZZLE).applyQuaternion(gun.quaternion).multiplyScalar(k).add(gun.position);p.at=clock}

// ---------------------------------------------------------------- who is about to shoot
// A red arc round the middle of the picture for each of them, on the side where he stands. It grows until the shot
const aimers=new Map(),ARCS=4
document.head.insertAdjacentHTML('beforeend','<style>#aim9{position:absolute;z-index:4;left:50%;top:50%;width:min(62vh,62vw);height:min(62vh,62vw);transform:translate(-50%,-50%);pointer-events:none;overflow:visible}#aim9 path{fill:none;stroke:#ff4a2e;stroke-linecap:round;opacity:0}</style>')
document.body.insertAdjacentHTML('beforeend',`<svg id="aim9" viewBox="-100 -100 200 200" aria-hidden="true">${'<path/>'.repeat(ARCS)}</svg>`)
const arcs=[...document.querySelectorAll('#aim9 path')]
function signs(dt){
 clock+=dt;let n=0
 for(let [h,t] of aimers){
  let p=h.pistol;if(clock-t>.12||!p){aimers.delete(h);continue}
  let u=p.left||p.shot<.12?1:clamp(p.aim/AIM,0,1);if(u<.12||n===ARCS)continue
  let {x,z}=me(),dx=h.x-x,dz=h.z-z,c=cos(yaw),s=sin(yaw),turn=Math.atan2(dx*c-dz*s,-dx*s-dz*c),w=.05+.2*u*u,o=arcs[n++],hot=p.shot<.09
  o.setAttribute('d',`M${(-98*sin(w)).toFixed(1)} ${(-98*cos(w)).toFixed(1)}A98 98 0 0 1 ${(98*sin(w)).toFixed(1)} ${(-98*cos(w)).toFixed(1)}`)
  o.setAttribute('transform',`rotate(${(turn*180/PI).toFixed(1)})`);o.style.strokeWidth=hot?5:1.4+1.8*u;o.style.stroke=hot?'#fff1c9':'#ff4a2e';o.style.opacity=.25+.7*u}
 for(;n<ARCS;n++)if(arcs[n].style.opacity!=='0')arcs[n].style.opacity='0'}
return {arm,step,pose,signs,lose,bare,whip,aims,startle,sees,feet,limp,sound,ROUNDS}})()
