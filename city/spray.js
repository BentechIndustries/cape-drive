'use strict'
// ---------------------------------------------------------------- pepper spray
// Most women who stand up to the player have a can of it, and so do a few men. They keep their distance, hold it out and spray for
// a moment. Q takes the player out of the way, and R at the right moment knocks it out of the hand, or takes it off them and gives
// them some of their own. Whoever is hit sees next to nothing for a while: people stumble about with their hands over the eyes, and
// the player can't run. After that she is off. A woman who is chased may turn round and use it, too. Lying on the ground it can be
// picked up like anything else (city/weapons.js), and F sprays until the can is empty.
CITY.spray=(()=>{
const {weapons,combat:fight,gunfire}=CITY,{hero}=onfoot,V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),chance=(a,b)=>a+Math.random()*(b-a),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const SHARE={women:.65,men:.05},SOON=[.2,.7] // who has one, of those in a fight, which is a guess. SOON: seconds until it is out
const REACH=3,WIDE=.23,BLIND=[5,7],GUARDS=.45 // how far it goes, how wide, as an angle to each side, how many seconds it lasts, and what part of that for guards and officers
const BURST=.5,FILLED=[4,8],AGAIN=.62 // seconds that a press of F sprays, how many of those are in a can, and seconds until the next

// ---------------------------------------------------------------- the can
// Measures in metres from the middle of the fist: +y is up, and it sprays towards +z
let model=null
function make(){
 if(!model){
  let c=document.createElement('canvas');c.width=256;c.height=128;let g=c.getContext('2d');g.fillStyle='#17181a';g.fillRect(0,0,256,128);g.fillStyle='#c5281c';g.fillRect(0,14,256,12);g.fillRect(0,104,256,8)
  g.fillStyle='#fff';g.font='900 25px Arial';g.textAlign='center';for(let x of [64,192]){g.fillText('PEPPER',x,58);g.fillText('SPRAY',x,84)}
  let label=new T.CanvasTexture(c);label.colorSpace=T.SRGBColorSpace;label.anisotropy=4
  let look=o=>new T.MeshStandardMaterial({roughness:.4,...o}),black=look({color:0x141416}),red=look({color:0xb8241a}),tin=look({color:0xb9bec4,metalness:.7,roughness:.3}),add=(s,m,y,z=0)=>{let o=new T.Mesh(s,m);o.position.set(0,y,z);model.add(o)}
  model=new T.Group();add(new T.CylinderGeometry(.0185,.0185,.092,20,1,true),look({map:label}),-.014);add(new T.CylinderGeometry(.0185,.0175,.003,20),tin,-.0615);add(new T.CylinderGeometry(.0135,.0185,.008,20),tin,.036)
  add(new T.CylinderGeometry(.0165,.0175,.022,20),red,.051);add(new T.BoxGeometry(.013,.007,.026),black,.0645,-.004);add(new T.CylinderGeometry(.0035,.0045,.007,10).rotateX(PI/2),black,.052,.0185)}
 let o=model.clone();o.traverse(m=>{m.frustumCulled=false;m.castShadow=true});return o}

// ---------------------------------------------------------------- the mist and its sounds
gunfire.learn('hiss',.62,(noise,soft)=>{let a=soft(),b=soft();return t=>{let n=noise(),x=a(n,.8)-b(n,.16);return x*Math.min(1,t/.02)*(1-smooth((t-.5)/.12))*(.85+.15*sin(2*PI*31*t))}})
const vA=V3(),vB=V3(),mouth=V3(),way=V3();let owed=0
// One frame of it, out of the nozzle of o in the direction way
function mist(o,dt){
 gunfire.ready();o.updateWorldMatrix(true,false);o.localToWorld(mouth.set(0,.052,.03));owed+=dt*62
 for(;owed>1;owed--){vA.copy(way);vA.x+=chance(-.1,.1);vA.y+=chance(-.07,.07);vA.z+=chance(-.1,.1)
  gunfire.puff('smoke',mouth,{size:[.06,chance(.4,.62)],life:chance(.34,.54),alpha:1,colour:0xf2a765,v:vA.multiplyScalar(chance(7,9)).toArray(),drag:2.6,lift:-.1})}}
const cough=(h,loud=.7)=>gunfire.play(h!==person&&fight.isWoman(h)?'coughs':'cough',h===person?cam.position:vB.set(h.x,(h.up??(mall?.on?0:gnd(h.x,h.z)))+1.5,h.z),loud)

// ---------------------------------------------------------------- in somebody else's hand
const has=h=>!(h.guard||h.tough||h.crew||h.pistol||h.peaceful)&&Math.random()<SHARE[fight.isWoman(h)?'women':'men']
// Where the hands are, like CLUB in city/combat.js: on guard, drawn back, on the way, as it sprays, knocked aside and at the belt
const hands={hand:[[.16,-.1,.36],[.12,.06,.42],[.08,.08,.5],[.03,.1,.6],[.6,-.1,.1],[.25,-.45,.05]],elbow:[[.8,-1,-.2],[.8,-1,-.2],[.7,-1,0],[.6,-1,0],[.6,-1,-.3],[.6,.1,-1]],end:[[0,1,.1],[0,1,0],[0,1,0],[0,1,0],[.9,.4,.2],[0,1,.2]],
 other:[[.1,.02,.42],[.16,-.02,.36],[.18,-.04,.32],[.2,-.06,.28]]}
const stock=[];let told=0
function out(h){
 let o=stock.find(o=>!o.userData.by);if(!o){o=make();o.userData.solid=false;o.scale.setScalar(1.2);o.visible=false;S.add(o);handheld.push(o);stock.push(o)}
 weapons.give(h,'can',o);if(fight.isWoman(h))CITY.tempers?.shout(h,'mace')
 if(told++<3)CITY.response.tell('Pepper spray! Get out of the way with Q, or press R on red')}
const away=h=>weapons.takeBack(h,'can')
function lost(h){away(h);h.hides='';if(h.brawl&&!h.guard&&Math.random()<.8)h.brawl.fights=false}
// Every frame while h sprays. hits: whether the player could be hit just now
function squirt(h,d,hits){
 let b=h.brawl,s=sin(h.r),c=cos(h.r);if(!b.hissed){b.hissed=true;gunfire.play('hiss',h.can.o.position,.8)}
 way.set(s,hero.y+hero.tall*.93-(h.up??(mall?.on?0:gnd(h.x,h.z)))-1.25*(h.scale||1),0);way.y=clamp(way.y/Math.max(1,d),-.5,.5);way.z=c;mist(h.can.o,squirt.dt)
 if(b.t>.52)b.hissed=false
 if(!hits||b.t<.1||d>REACH)return
 let dx=person.x-h.x,dz=person.z-h.z;if(Math.abs(Math.atan2(dx*c-dz*s,dx*s+dz*c))>WIDE+.12/d)return
 b.done=true;b.fights=false;b.pace=Math.max(b.pace,5);h.hides='' // one good spray, and off
 blinded()}
// Chased and nearly caught up with: they turn round, once
const turns=(h,dt)=>h.hides==='spray'&&!h.brawl.turned&&hypot(vx,vz)>1.5&&Math.random()<dt*1.6&&(h.brawl.turned=true)
// Somebody has it in the eyes
function hit(h){
 let b=h.brawl,T_=chance(...BLIND)*(h.crew||h.guard||h.tough||h.pistol?GUARDS:1);if(!b||b.out||h.rag)return
 if(!(b.blind>1))CITY.tempers?.shout(h,'eyes')
 b.blind=Math.max(b.blind||0,T_);b.sore=.5;b.astray=Math.random()*7;b.arm=0;b.reel=null;b.feint=false;b.more=0;if(b.act!=='still'&&b.act!=='tossed'){b.act='square';b.t=0}
 if(!h.guard&&!h.crew&&!h.tough&&!h.pistol&&Math.random()<.7)b.fights=false
 if(!b.fights&&b.act==='square')b.act='flee'}
// Hands over the eyes, a few steps this way and that. city/combat.js bends them and lifts their arms
function stumble(h,dt){
 let b=h.brawl;b.astray+=dt*chance(-2.4,2.6);let r=b.astray;h.run=false
 if(fight.go(h,sin(r),cos(r),.75,dt)===false)b.astray+=2;else fight.face(h,r,dt,2.5)
 if((b.sore-=dt)<0){b.sore=chance(1.3,2.8);cough(h)}}
// Taken off them, and straight into their own face
function back(h){
 if(!h.brawl)return
 let o=onfoot.arms[1].hand.children.find(o=>o.userData.kind==='spray');way.set(h.x-person.x,0,h.z-person.z).normalize();if(o){mist(o,.2);gunfire.play('hiss',cam.position,.9)}
 hit(h);fight.alarm(h.x,h.z,true,0)}

// ---------------------------------------------------------------- in the player's eyes
// The picture swims and goes red, the lids shut and only open a little at first, and nobody runs like that
document.head.insertAdjacentHTML('beforeend',`<style>#eyes9{position:absolute;inset:0;z-index:2;overflow:hidden;pointer-events:none}#eyes9[hidden]{display:none}#eyes9 b{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,#c8643055 0,#a03a1c99 60%,#5a1408d0 100%)}
#eyes9 i{position:absolute;left:-20%;width:140%;height:80%;background:#120504;box-shadow:0 0 60px 34px #120504}#eyes9 i:first-of-type{bottom:100%;border-radius:0 0 50% 50%/0 0 34% 34%}#eyes9 i:last-of-type{top:100%;border-radius:50% 50% 0 0/34% 34% 0 0}</style>`)
document.body.insertAdjacentHTML('beforeend','<div id="eyes9" hidden><b></b><i></i><i></i></div>')
const box=document.getElementById('eyes9'),[haze]=box.getElementsByTagName('b'),lids=[...box.getElementsByTagName('i')],calm=matchMedia('(prefers-reduced-motion:reduce)').matches,plain=matchMedia('(pointer:coarse)').matches // a phone has no time to blur the picture
let sore=0,T_=1,next=0,blink=0,shut=0,clock=0
function blinded(){
 if(fight.state().out)return
 T_=sore=Math.max(sore,chance(...BLIND));next=.55;blink=1.1;hero.jolt=-2;fight.hurt(.06);impactSound('jump',4,person)}
function eyes(dt){
 if(!sore)return
 sore=Math.max(0,sore-dt);let out=fight.state().out;if(out||!walk)sore=Math.min(sore,.6)
 let u=sore/T_,much=smooth(sore/2.6)
 if((blink-=dt)<0){blink=chance(.8,1.7)+(1-u);shut=1}
 shut=Math.max(0,shut-dt*(u>.6?2.6:4));let close=clamp(Math.max(smooth((u-.9)/.05),smooth(shut*1.4)*smooth(sore/.8),.42*smooth(u*1.5)),0,1)
 if((next-=dt)<0&&!out){next=chance(1.6,2.8);cough(person,.55);if(!calm)CITY.boxing.struck([0,-.5,.2],.5)}
 if(!calm&&walk&&hero.mode==='foot')yaw+=dt*.32*much*sin(clock*1.7)
 box.hidden=!sore;haze.style.opacity=.9*much;haze.style.backdropFilter=haze.style.webkitBackdropFilter=plain||much<.03?'':`blur(${(9*much).toFixed(1)}px)`
 lids[0].style.transform=`translateY(${68*close}%)`;lids[1].style.transform=`translateY(${-64*close}%)`}

// ---------------------------------------------------------------- in the player's hand
const HOLD=[.17,-.2,-.42],OUT=[.07,-.13,-.6];let since=9,raised=0,met=null
function press(o){
 let u=o.userData;if(since<AGAIN)return true
 if(u.left<1){CITY.response.tell('The can is empty');weapons.drop();return true}
 u.left--;since=0;met=new Set();gunfire.play('hiss',cam.position,.8);return true}
// R in time: a burst straight into their eyes, while the left arm keeps their blow away
function counter(o,well,go){
 let u=o.userData;if(go){u.left--;since=0;met=new Set();gunfire.play('hiss',cam.position,.8)}
 return go||u.left>0?'press':''}
function step(dt,o){
 since+=dt;let on=since<BURST&&weapons.inHand==='spray';raised+=((since<BURST+.25?1:0)-raised)*(1-Math.exp(-dt*17));if(!on||since<.06)return
 cam.getWorldDirection(way);mist(o,dt)
 for(let h of people){
  let dx=h.x-person.x,dz=h.z-person.z,d=hypot(dx,dz);if(d>REACH||met.has(h)||h.rag||h.seated||d<.01||Math.abs(hero.y-(h.up??(mall?.on?0:gnd(h.x,h.z))))>1.3)continue
  let off=Math.atan2(dx*way.z-dz*way.x,dx*way.x+dz*way.z);if(Math.abs(off)>WIDE+.2/d||Math.abs(way.y)>.75||clearPath(person.x,person.z,h.x,h.z,.1,true)<1)continue
  met.add(h);CITY.response?.hit(h);fight.alarm(h.x,h.z,!!(h.jacker||h.robber),0,h);fight.involve(h,fight.willFight(h));hit(h)}}
const f=V3()
function pose(i,mix,ready,fingers){
 if(!i)return false
 let k=raised,b=.005*sin(clock*2.3),v=HOLD.map((a,j)=>a+(OUT[j]-a)*k);f.set(-.08*k-.12*(1-k),.1-.05*k,-1).normalize();mix(v[0],v[1]+b,v[2],f.toArray(),[-1,.05,.1],fingers,1);return true}
weapons.kind('spray',{name:'pepper spray',word:'Spray',use:'Spray',make,press,counter,step,pose,better:(a,b)=>a.userData.left>b.userData.left,spent:o=>o.userData.left===0,
 taken(o){o.userData.left??=Math.round(chance(...FILLED));since=9;raised=0},
 fit(o){o.position.set(0,-.028,.082);o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V3(0,-1,0),V3(1,0,0),V3(0,0,1)))}, // upright in the fist, the thumb on top
 belt(o,q,k){o.position.copy(q[3]).addScaledVector(k,.06);o.position.y+=.05;o.quaternion.setFromUnitVectors(V3(0,1,0),vA.set(k.x*.12,1,k.z*.12).normalize())}})
return {SOON,hands,make,has,out,away,lost,squirt,turns,stumble,hit,back,step(dt){clock+=dt;squirt.dt=dt;eyes(dt)},get blinded(){return sore>.4}}})()
