// Pistols, for the police in the street and the armed officers inside the malls. Whoever has one keeps it low in both
// hands, or points it at the player. Before a shot he takes aim for a moment, which a red line shows, so there is time to
// give up, run or get behind something. When somebody points it and when he may shoot is up to the file he belongs to.
//
// CITY.armed
//   arm(h)            gives somebody a pistol. Once, as soon as h is made, and after h.manner is set if there is one
//   step(h, dt, how)  once a frame. how: 'low', 'point' (at the player) or 'fire' (and shoot when the aim is good). True when a shot falls
//   pose(h)           the arms round the pistol. Once a frame, after the walking pose
//   sees(h, far)      is the player in sight from where h stands, no more than far metres off? Walls, cars and counters hide them
//   feet(h)           the height h stands at
CITY.armed=(()=>{
const AIM=1.5,AGAIN=1.7,SHOT=.34 // seconds of aiming before the first shot and between shots, and the health that a hit costs
const GRIP=.085,LONG=.145,TOP=.052 // from the wrist to the grip; the muzzle is so far in front of it and above it
const V3=T.Vector3,fight=CITY.combat,{hero,solids}=onfoot,chance=(a,b)=>a+Math.random()*(b-a)
const crouched=()=>hero.tall<1.5
// what he points at: the player's chest, or whoever sits at the wheel of the player's car
// or at the baboon he is to chase off (h.quarry)
const mark=(to,h)=>h?.quarry?to.copy(h.quarry.at).setY(h.quarry.at.y+.35):walk?to.set(person.x,hero.y+(crouched()?.7:1.1),person.z):to.set(pos.x+.36*cos(a),ride.y+1.05,pos.z-.36*sin(a))
const feet=h=>h.up??(mall?.on?0:gnd(h.x,h.z)-shoreDrop(h.x,h.z))

// ---------------------------------------------------------------- the sound of a shot, made here
function sound(seconds,f){ // f(t): the wave at t seconds, from -1 to 1
 let rate=24000,N=Math.floor(rate*seconds),view=new DataView(new ArrayBuffer(44+N*2)),word=(at,w)=>[...w].forEach((c,i)=>view.setUint8(at+i,c.charCodeAt(0)))
 word(0,'RIFF');view.setUint32(4,36+N*2,true);word(8,'WAVEfmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);word(36,'data');view.setUint32(40,N*2,true)
 for(let i=0;i<N;i++)view.setInt16(44+i*2,clamp(f(i/rate)*Math.min(1,(N-i)/300),-1,1)*32000,true)
 return new Audio(URL.createObjectURL(new Blob([view],{type:'audio/wav'})))}
{let low=0,hiss=k=>low+=((Math.random()*2-1)-low)*k
 takes.shot=[0,1].map(n=>sound(.7,t=>hiss(.9-.6*Math.min(1,t*6))*1.5*Math.exp(-t*(t<.05?6:9))+sin(2*PI*(95-60*t+8*n)*t)*.8*Math.exp(-t*16)))
 impactSounds.push(takes.shot)}

// ---------------------------------------------------------------- the pistol: the barrel towards +z, the hand at the middle
const model=(()=>{
 const steel=0x2a2e34,frame=0x15171a,dark=0x08090a,k=kit(),box=(colour,w,h,l,r,x,y,z,rx=0)=>k.solid('trim',colour,block3(w,h,l,r),x,y,z,rx)
 box(steel,.026,.03,.19,.005,0,TOP,LONG-.095) // the slide, with its grooves, the port on the right and the two sights
 for(let i=0;i<5;i++)box(dark,.0268,.02,.0025,.001,0,TOP,LONG-.182+i*.007)
 box(dark,.004,.013,.034,.0015,-.0118,TOP+.006,LONG-.09);box(dark,.004,.006,.006,.0015,0,TOP+.017,LONG-.008);box(dark,.016,.007,.007,.002,0,TOP+.017,LONG-.182)
 box(frame,.023,.02,.15,.004,0,TOP-.022,LONG-.105)
 box(frame,.03,.115,.046,.01,0,-.02,-.012,.26) // the grip leans back
 k.solid('trim',frame,new T.TorusGeometry(.019,.0033,6,16),0,TOP-.046,.043,0,PI/2);box(dark,.005,.02,.006,.002,0,TOP-.043,.036,-.3)
 k.solid('metal',0x77797c,new T.CylinderGeometry(.0085,.0085,.006,12),0,TOP+.002,LONG+.001,PI/2);k.solid('trim',0x000000,new T.CylinderGeometry(.0052,.0052,.0075,10),0,TOP+.002,LONG+.001,PI/2)
 let g=new T.Group();k.build(g,carMats);return g})()
const lineShape=new T.BoxGeometry(1,1,1).translate(0,0,.5),flashShape=new T.IcosahedronGeometry(1,0)
const glow=(color,opacity)=>new T.MeshBasicMaterial({color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false})
const red=glow(0xff3b24,.55),fire_=glow(0xffd27a,.9)
// h.pistol: raise 0 to 1, from low to pointed; aim: seconds he has been aiming, below 0 while he waits after a shot;
// shot: seconds since the last one, which went to `to`
function arm(h){
 let own=h.manner,give=o=>{o.visible=o.userData.solid=false;o.traverse(m=>m.frustumCulled=false);S.add(o);handheld.push(o);return o}
 h.pistol={raise:0,aim:0,shot:9,to:new V3(),gun:give(model.clone()),line:give(new T.Mesh(lineShape,red)),flash:give(new T.Mesh(flashShape,fire_))}
 h.pistol.line.renderOrder=h.pistol.flash.renderOrder=4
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
const busy=h=>limp(h)||!!h.climb||['stun','jack','leave'].includes(h.brawl?.act) // his hands are needed elsewhere
function step(h,dt,how='low'){
 let p=h.pistol,up=how!=='low'&&!busy(h);p.shot+=dt;p.raise=clamp(p.raise+(up?4.5:-3)*dt,0,1)
 if(!up||how!=='fire'){p.aim=p.aim<0?Math.min(0,p.aim+dt):Math.max(0,p.aim-dt*2);return false}
 if((p.aim+=dt)<AIM)return false
 p.aim=AIM-AGAIN-chance(0,.5);shoot(h);return true}
// Distance, running, a slide or a dodge make him miss, and a crouch a little. A driver sits behind steel: it hurts less, and
// never so much that it knocks them out at the wheel
function shoot(h){
 if(h.quarry){ // over its head, or into the ground in front of it
  let p=h.pistol,to=mark(p.to,h);p.shot=0;impactSound('shot',26,h);to.x+=chance(-.8,.8);to.z+=chance(-.8,.8);to.y+=Math.random()<.5?chance(.5,1.2):-.35;h.unit.errand?.shot(h.quarry);return}
 let p=h.pistol,at=mark(new V3()),d=hypot(at.x-h.x,at.z-h.z),pace=walk?hypot(vx,vz):measured
 let miss=.08+.022*d+(pace>4.2?.38:pace>1.5?.12:0)+(walk&&(hero.slide||hero.dodge||hero.tuck)?.45:0)+(walk&&crouched()?.1:0),hit=sees(h)&&Math.random()>miss
 p.shot=0;p.to.copy(at);impactSound('shot',26,h)
 if(!hit){p.to.add(new V3(chance(-.9,.9),chance(.1,.8),chance(-.9,.9)));at.set(h.x,feet(h)+1.4*h.scale,h.z);p.to.sub(at).multiplyScalar(1.6).add(at);return} // and on past the player
 if(!walk){impactSound('car',9,pos);if(fight.state().health>.4)fight.hurt(SHOT*.25,'shot');return}
 hero.jolt=-3;fight.hurt(SHOT,'shot');impactSound('punch',10,person)}

// ---------------------------------------------------------------- the arms, and the things themselves
const at_=new V3(),to_=new V3(),pole=new V3(),fore=new V3(),dir=new V3(),low_=new V3(),up_=new V3(0,1,0),nil=new V3(),mat=new T.Matrix4()
// how far up or down the player's chest is from his shoulders, as the slope of the line between them
const slope=h=>{let t=mark(at_,h);return(t.y-feet(h)-1.38*h.scale)/Math.max(1.5,hypot(t.x-h.x,t.z-h.z))}
function pose(h){ // 9 to 11 is his right arm, 12 to 14 the left
 if(busy(h))return
 let {q,scale:k,body:B}=h,r=h.yaw??h.r,s=sin(r),c=cos(r),A=(B?B.upper:.28)*k,E=(B?B.fore:.25)*k,mx=(q[9].x+q[12].x)/2,my=(q[9].y+q[12].y)/2,mz=(q[9].z+q[12].z)/2
 let p=h.pistol,t=ease(p.raise),kick=Math.max(0,1-p.shot/.16)*.045,y=clamp(slope(h)*.56,-.34,.42)+kick
 let hand=(j,a,b)=>{let [x,up,f]=a.map((v,i)=>v+(b[i]-v)*t);to_.set(mx+(c*x+s*f)*k,my+up*k,mz+(-s*x+c*f)*k);let side=j===9?-.6:.6;pole.set(c*side,-1,-s*side);fight.reach(q,j,to_.clone(),pole.clone(),A,E)}
 hand(9,[-.1,-.36,.3],[-.045,.07+y,.55]);hand(12,[.02,-.39,.33],[.02,.04+y,.52])}
function show(h){
 let p=h.pistol,{q,scale:k}=h,{gun,line,flash}=p,r=h.yaw??h.r;if(h.climb)return // in its holster
 fore.subVectors(q[11],q[10]).normalize();gun.position.copy(q[11]).addScaledVector(fore,GRIP*k);gun.position.y+=feet(h)
 if(limp(h))dir.copy(fore)
 else{
  let t=ease(p.raise);low_.set(sin(r)*.55,-.83,cos(r)*.55)
  if(t>0){mark(dir,h).sub(gun.position);dir.y-=TOP;dir.normalize();dir.lerp(low_,1-t);dir.y+=Math.max(0,1-p.shot/.16)*.12}else dir.copy(low_)
  dir.normalize()}
 gun.quaternion.setFromRotationMatrix(mat.lookAt(dir,nil,up_));gun.scale.setScalar(k);gun.visible=true
 if(p.raise<1||limp(h))return
 let aim=clamp(p.aim/AIM,0,1),gone=p.shot<.1;if(!gone&&!aim)return
 flash.position.set(0,TOP,LONG).applyQuaternion(gun.quaternion).multiplyScalar(k).add(gun.position)
 let l=gone?flash.position.distanceTo(p.to):mark(at_,h).distanceTo(flash.position),w=gone?.02:.004+.008*aim
 line.position.copy(flash.position);line.quaternion.copy(gone?gun.quaternion.clone().setFromRotationMatrix(mat.lookAt(p.to,flash.position,up_)):gun.quaternion);line.scale.set(w,w,l);line.visible=true
 flash.quaternion.copy(gun.quaternion);flash.scale.set(.11,.08,.2);flash.visible=p.shot<.06}
return {arm,step,pose,sees,feet,limp,sound}})()
