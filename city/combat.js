// Fighting on foot, in the manner of Mirror's Edge: light, quick and tied to the running. Punches start in
// onfoot in index.html, which asks here what F should do. This file has the kicks, the dodge, the caught punch,
// and what people in the street do about it: some run away, some fight back.
//
// Someone who is involved carries h.brawl until they are back on their own route, and live() moves them instead
// of stroll(). Nobody carries a weapon. All bodies in PEOPLE_PACK are adults.
CITY.combat=(()=>{
const {hero,arms,armLook,personAhead}=onfoot
const brawlers=new Set()
const chance=(a,b)=>a+Math.random()*(b-a) // rand() places things in the world, so it is left alone
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
let clock=0,health=1,hurtAt=-99,flash=0,slow=0,out=null,combo=0,comboAt=-9,kick=null,grabbing=null,safeUntil=0,ready=0,turn=null

// ---------------------------------------------------------------- how much people can take
// Hits to knock someone out. It differs from person to person, and the two ranges overlap.
const isWoman=h=>h.look>=6 // the order of tools/people/cast.py
const gritOf=h=>h.grit??=isWoman(h)?2+Math.floor(Math.random()*4):3+Math.floor(Math.random()*5)
const FIGHTS=.5,JOINS=.12,RUNS=.7,MOST=4 // chance to hit back, for a bystander to step in or run, and most fighters at once
// blows: hits they count for, push, and whether they take someone off their feet
const BLOW={punch:[1,3],front:[1,3.6,true],slide:[1,3.4,true],fly:[2,5.4,true],wall:[3,6.6,true],catch:[2,4.4,true]}
const fighting=()=>[...brawlers].filter(h=>h.brawl.fights&&!h.brawl.out&&h.brawl.act!=='leave')

function involve(h,fights){
 if(h.brawl)return h.brawl
 h.brawl={fights,act:fights?'square':'flee',t:0,wait:chance(.12,.5),hp:gritOf(h),cool:chance(.4,1.1),side:Math.random()<.5?-1:1,arm:0,rag:null,out:false,push:null,away:0,rise:null,look:0,hand:0,
  was:{run:h.run,speed:h.speed,idle:h.idle,r:h.r,dir:h.dir}}
 h.idle=false;h.dir=1;if(was_back(h))h.r+=PI
 h.brawl.pace=fights?chance(3.9,4.8):chance(3.7,5.4);brawlers.add(h);return h.brawl}
const was_back=h=>h.brawl.was.dir<0
// back on their own route, as if nothing had happened
function release(h){
 let b=h.brawl;brawlers.delete(h);if(turn===h)turn=null;if(!b)return
 h.brawl=null;h.rag=h.hit=null;Object.assign(h,b.was,{x:h.homeX,z:h.homeZ,along:0,px:undefined,yaw:undefined});if(h.path)h.leg=h.homeLeg
 pose(h)}
// Those nearby who see it: most run, a few step in, the rest carry on
function alarm(x,z){
 for(let h of people){
  if(h.brawl||h.rag||h.rest||h.shrug>clock)continue
  let d=hypot(h.x-x,h.z-z);if(d>16||d>5&&clearPath(x,z,h.x,h.z,.5,true)<1)continue
  let p=Math.random()
  if(p<JOINS&&fighting().length<MOST-1)involve(h,true).wait=chance(.5,1.4)
  else if(p<JOINS+RUNS)involve(h,false)
  else h.shrug=clock+15}}

// A blow reaches someone. (dx,dz) is the way it pushes them.
function land(h,dx,dz,kind){
 let [hits,push,floors]=BLOW[kind],l=hypot(dx,dz)||1,go=hypot(vx,vz);dx/=l;dz/=l
 if(h.rest){fling(h,dx*push*1.3,dz*push*1.3,null,'punch');alarm(h.x,h.z);return}
 let b=h.brawl||involve(h,Math.random()<FIGHTS&&fighting().length<MOST);alarm(h.x,h.z)
 b.hp-=hits;b.wait=0;b.arm=0;if(turn===h)turn=null
 if(kind==='punch'){combo=clock-comboAt<1.3?combo+1:1;comboAt=clock}
 if(b.hp<=0||floors){
  b.out=b.hp<=0
  let k=push+.25*go+(b.out?.8:0);b.wait=b.out?chance(14,22):chance(.9,1.9);b.t=0;b.act='down'
  fling(h,dx*k,dz*k,null,'punch');b.rag=h.rag;h.hit=null
  if(b.out)slow=.32
 }else{
  h.hit={t:0,x:dx,z:dz};b.act='stun';b.t=0;b.push=[dx*2.4,dz*2.4];b.look=Math.random()<.5?-1:1;impactSound('punch',6,h)
  if(b.fights&&b.hp===1&&Math.random()<.35)b.fights=false}} // had enough

// ---------------------------------------------------------------- what the player can do
const looking=()=>[-sin(yaw),-cos(yaw)]
const free=()=>walk&&!paused&&!out&&hero.mode==='foot'&&!hero.tuck
// F: decides on a kick. False leaves it to the fists.
function move(){
 if(!free())return !!out
 if(kick)return true
 let [lx,lz]=looking()
 if(hero.run){
  let w=hero.wall,ax=lx+w.nx*.5,az=lz+w.nz*.5,l=hypot(ax,az)||1,go=Math.max(7,hypot(vx,vz));if(ax*w.nx+az*w.nz<.15*l){ax+=w.nx*.6;az+=w.nz*.6;l=hypot(ax,az)||1}
  vx=ax/l*go;vz=az/l*go;vy=3;Object.assign(hero,{run:0,wall:null,cool:.45});for(let o of arms)o.pin=null
  kick={kind:'wall',t:0,T:.75,hit:new Set()};impactSound('jump',5,person);return true}
 if(!hero.grounded&&hero.air>.1){
  vx+=lx*1.2;vz+=lz*1.2;hero.cool=.3;kick={kind:'fly',t:0,T:.62,hit:new Set()};impactSound('jump',3,person);return true}
 if(hero.slide){kick={kind:'slide',t:0,T:9,hit:new Set()};return true}
 if(combo>=2&&clock-comboAt<1.3){combo=0;kick={kind:'front',t:0,T:.52,hit:new Set()};return true}
 return false}
function dodge(){
 if(!free()||!hero.grounded||hero.slide||hero.dodge||hero.run||clock<safeUntil+.12)return
 let s=(!!keys.d)-(!!keys.a),f=(!!(keys.w||keys.arrowup))-(!!(keys.s||keys.arrowdown));if(s)f=Math.min(0,f);else f=-1
 let [lx,lz]=looking(),n=hypot(s,f),ux=(s*-lz+f*lx)/n,uz=(s*lx+f*lz)/n
 hero.dodge={t:0,T:.21,ux,uz,go:s?7.4:6.2,side:-s};hero.dip=Math.max(hero.dip,.16);safeUntil=clock+.36;impactSound('run',4,person)
 // a blow already on its way goes past
 if(fighting().some(h=>(h.brawl.act==='wind'&&h.brawl.t>h.brawl.long-.2||h.brawl.act==='strike'&&!h.brawl.done)&&hypot(h.x-person.x,h.z-person.z)<2.2))slow=.3}
const swinging=h=>h.brawl.act==='wind'&&h.brawl.t>.1||h.brawl.act==='strike'&&!h.brawl.done
function grab(){
 if(!free()||grabbing||kick)return
 let [lx,lz]=looking(),h=null,near=2.35
 for(let o of fighting()){let dx=o.x-person.x,dz=o.z-person.z,d=hypot(dx,dz);if(swinging(o)&&d<near&&(dx*lx+dz*lz)/(d||1)>.45&&Math.abs(hero.y-gnd(o.x,o.z))<1.1){near=d;h=o}}
 grabbing={t:0,T:h?.62:.5,h}
 if(h){slow=.42;safeUntil=clock+.7;h.brawl.done=true;h.brawl.act='caught';h.brawl.t=0}}
function hurt(h){
 let dx=person.x-h.x,dz=person.z-h.z,l=hypot(dx,dz)||1
 health-=chance(.13,.2);hurtAt=clock;flash=1;hero.jolt=-3.2;hero.roll+=h.brawl.hand?-.11:.11;vx+=dx/l*2.2;vz+=dz/l*2.2;combo=0
 impactSound('punch',9,person)
 if(health<=0){out={t:0,done:false};kick=grabbing=null;keys={}}}

// ---------------------------------------------------------------- people: finding a way
// Cars are not in circleHit, so they are looked at apart
const inCar=(x,z,X,Z,r,L,W)=>{let dx=x-X,dz=z-Z;return Math.abs(dx*sin(r)+dz*cos(r))<L&&Math.abs(dx*cos(r)-dz*sin(r))<W}
const blocked=(x,z)=>circleHit(x,z,.28)||!inside(x,z,perimeter)||pools.some(p=>inside(x,z,p))||inCar(x,z,pos.x,pos.z,a,2.25,1.15)||traffic9.checked&&nearbyCars.some(o=>inCar(x,z,o.x,o.z,o.r,2.7,1.2))
const TURNS=[0,.45,.9,1.4,1.9,2.5]
// Walks towards (dx,dz), round whatever is in the way. Returns false when shut in.
function go(h,dx,dz,speed,dt){
 let b=h.brawl,at=Math.atan2(dx,dz),l=speed*dt,here=blocked(h.x,h.z)
 b.look2=(b.look2||0)-dt
 if(b.look2<=0||b.way===undefined){b.look2=.12
  b.way=null
  for(let t of TURNS){for(let s of t?[b.side,-b.side]:[1]){let r=at+t*s,u=sin(r),w=cos(r);if((here||!blocked(h.x+u*.45,h.z+w*.45))&&!blocked(h.x+u*1.1,h.z+w*1.1)){b.way=t*s;if(t)b.side=s;break}}if(b.way!==null)break}}
 h.speed=Math.max(speed,.5);h.run=speed>2.6
 if(b.way===null)return false
 let r=at+b.way,X=h.x+sin(r)*l,Z=h.z+cos(r)*l
 if(!here&&blocked(X,Z)){b.look2=0;return false}
 h.x=X;h.z=Z;return r}
const face=(h,r,dt,rate=10)=>{h.r+=Math.atan2(sin(r-h.r),cos(r-h.r))*(1-Math.exp(-dt*rate))}
const unseen=(x,z)=>{let p=walk?person:pos,dx=x-p.x,dz=z-p.z,d=hypot(dx,dz);cam.getWorldDirection(ahead);return d>95||d>14&&(dx*ahead.x+dz*ahead.z)<-.2*d||d>24&&clearPath(p.x,p.z,x,z,.45,true)<1}
const ahead=V3()

// ---------------------------------------------------------------- people: one step
function live(h,dt){
 let b=h.brawl,p=walk?person:pos,dx=p.x-h.x,dz=p.z-h.z,d=hypot(dx,dz)||1e-3
 b.t+=dt
 if(h.rag){
  if(h.rag!==b.rag){b.rag=h.rag;b.out=true;b.hp=0;b.t=0;b.wait=chance(14,22);b.act='down';if(turn===h)turn=null} // the car
  let n=Math.ceil(dt*100);for(let i=0;i<n;i++)integrateRag(h,dt/n)
  if(b.t>b.wait&&(!b.out||d>3))standUp(h)
  return}
 if(b.rise){getUp(h,dt);return}
 let away=Math.abs(hero.y-gnd(h.x,h.z)),level=walk&&away<1.1
 if(b.push){let k=Math.exp(-dt*7),[u,w]=b.push,X=h.x+u*dt,Z=h.z+w*dt;if(!blocked(X,Z)){h.x=X;h.z=Z}b.push=hypot(u,w)<.2?null:[u*k,w*k]}
 if(b.act==='stun'){if(b.t>.46){b.act=b.fights?'square':'flee';b.t=0;b.cool=Math.max(b.cool,chance(.15,.7))}}
 else if(b.act==='caught'){face(h,Math.atan2(dx,dz),dt)}
 else if(b.act==='flee'){
  if(b.wait>0){b.wait-=dt;h.speed=1}
  else{let r=go(h,-dx+b.side*d*.25,-dz,b.pace,dt);if(r!==false)face(h,r,dt)
   else face(h,Math.atan2(dx,dz),dt)
   if(d>42||b.t>16&&d>14){b.act='leave';b.t=0}}}
 else if(b.act==='leave'){
  if(b.fights&&walk&&d<6&&b.t>2&&flash>.2){b.act='square'}
  let r=go(h,-dx,-dz,1.4,dt);if(r!==false)face(h,r,dt,6)
  b.look3=(b.look3||0)-dt
  if(b.look3<0){b.look3=1;if(unseen(h.x,h.z)&&unseen(h.homeX,h.homeZ)){release(h);return}}}
 else if(b.wait>0){b.wait-=dt;h.speed=1;face(h,Math.atan2(dx,dz),dt)}
 else{ // squaring up
  let to=Math.atan2(dx,dz);face(h,to,dt,12);b.cool-=dt
  // give up on someone who has got in the car, climbed out of reach or outrun them
  b.away=!walk||away>2||d>22?b.away+dt:Math.max(0,b.away-dt*2);if(b.away>(walk?6:1)){b.act='leave';b.t=0}
  if(b.act==='square'){
   if(!turn||!turn.brawl||turn.brawl.out)turn=h
   let mine=turn===h,ring=mine&&b.cool<.35?1.18:2.5
   if(d>ring+.12){let s=d>4.5?b.pace:Math.min(2.3,.8+(d-ring)*1.6);go(h,dx,dz,s,dt)}
   else if(d<ring-.3)go(h,-dx,-dz,1.3,dt)
   else{go(h,-dz*b.side,dx*b.side,.7,dt);if(Math.random()<dt*.4)b.side*=-1}
   // nobody stands inside anybody else
   for(let o of brawlers)if(o!==h&&!o.rag){let u=h.x-o.x,w=h.z-o.z,l=hypot(u,w);if(l<.8&&l>1e-3){let X=h.x+u/l*dt*1.4,Z=h.z+w/l*dt*1.4;if(!blocked(X,Z)){h.x=X;h.z=Z}}}
   if(mine&&d<1.6&&level&&b.cool<=0&&!out){b.act='wind';b.t=0;b.long=chance(.46,.68);b.hand=b.hand?0:1;b.done=false}}
  else if(b.act==='wind'){b.arm=-smooth(b.t/.2);h.speed=1;if(d>1.3)go(h,dx,dz,1.4,dt);if(b.t>b.long){b.act='strike';b.t=0}}
  else if(b.act==='strike'){
   b.arm=-1+2*smooth(b.t/.11);if(d>1.05&&b.t<.12)go(h,dx,dz,3,dt)
   if(!b.done&&b.t>.08){b.done=true;if(d<1.7&&level&&clock>safeUntil&&!hero.slide&&!hero.tuck)hurt(h)}
   if(b.t>.2){b.act='recover';b.t=0}}
  else if(b.act==='recover'){b.arm=1-smooth(b.t/.3);h.speed=1;if(b.t>.45){b.act='square';b.cool=chance(.5,1.5);b.t=0;b.arm=0;let q=fighting().filter(o=>o!==h&&!o.rag&&!o.brawl.rise);turn=q.length?q[Math.floor(Math.random()*q.length)]:h}}}
 if(d<.62&&hero.y-gnd(h.x,h.z)<1.6&&walk){let k=(.62-d)*Math.min(1,dt*12)/d,X=h.x-dx*k,Z=h.z-dz*k;if(!blocked(X,Z)){h.x=X;h.z=Z}}
 pose(h);stance(h,dt)}

// Hands and shoulders on top of the walking pose. Joints: 1 neck, 2 head, 9-11 left arm, 12-14 right arm
const s1=V3(),s2=V3(),s3=V3(),s4=V3()
function reach(q,j,target,out,A,E){ // shoulder, elbow, hand
 let sh=q[j];s1.copy(target).sub(sh);let d=clamp(s1.length(),.12,A+E-.008);s1.normalize()
 let along=(A*A-E*E+d*d)/(2*d),off=Math.sqrt(Math.max(0,A*A-along*along))
 s2.copy(out).addScaledVector(s1,-out.dot(s1)).normalize()
 q[j+1].copy(sh).addScaledVector(s1,along).addScaledVector(s2,off);q[j+2].copy(sh).addScaledVector(s1,d)}
function stance(h,dt){
 let b=h.brawl,q=h.q,k=h.scale,yaw_=h.yaw,s=sin(yaw_),c=cos(yaw_),up=b.act==='square'||b.act==='wind'||b.act==='strike'||b.act==='recover'||b.act==='stun'&&b.fights||b.act==='caught'
 let cover=b.act==='stun'&&!b.fights
 b.guard=(b.guard||0)+((up||cover?1:0)-(b.guard||0))*(1-Math.exp(-dt*9))
 let turnBy=(a,y,f)=>s4.set(c*a+s*f,y,-s*a+c*f) // across, up, forward
 if(b.act==='stun'){ // the head and shoulders go with the blow
  let e=Math.sin(PI*Math.min(1,b.t/.46))*Math.exp(-b.t*2),u=h.hit?.x??0,w=h.hit?.z??0
  for(let [j,m] of [[1,.14],[2,.26],[9,.14],[12,.14],[10,.12],[13,.12],[11,.1],[14,.1]]){q[j].x+=u*m*e;q[j].z+=w*m*e;q[j].y-=.05*e}
  h.face.multiply(tip.setFromAxisAngle(upVector,b.look*.7*e))}
 if(b.guard<.02)return
 let B=h.body,A=B?B.upper*k:.28*k,E=B?B.fore*k:.25*k,twist=b.arm*(b.hand?1:-1)
 // the punching shoulder goes back, then through
 let w=b.guard;for(let [j,n] of [[9,-1],[12,1]]){q[j].add(turnBy(0,-.01,(n*twist*.11+.02)*w));q[j+1].add(s4);q[j+2].add(s4)}
 if(b.arm>0)for(let j of [1,2]){q[j].add(turnBy(0,-.02*b.arm,.07*b.arm))}
 for(let n of [0,1]){
  let side=n?1:-1,j=n?12:9,mine=b.hand===n&&(b.act==='wind'||b.act==='strike'||b.act==='recover'||b.act==='caught'),bob=.012*sin(clock*5+n*1.7+h.step0)
  let x=side*.13,y=.02+bob,z=.30 // fists by the chin, from the middle of the shoulders
  if(cover){x=side*.09;y=.13;z=.17}
  if(mine){let v=b.act==='caught'?.8:b.arm;if(v<0){x+=(side*.27-x)*-v;y+=(-.03-y)*-v;z+=(-.10-z)*-v}else{x+=(side*.02-x)*v;y+=(.09-y)*v;z+=(.62-z)*v}}
  s3.copy(q[9]).add(q[12]).multiplyScalar(.5).add(turnBy(x*k,y*k,z*k))
  let hand=q[j+2].clone().lerp(s3,w),pole=turnBy(side*.7,-1,-.15).clone()
  reach(q,j,hand,pole,A,E)}}
const tip=new T.Quaternion()

// ---------------------------------------------------------------- people: back on their feet
function standUp(h){
 let b=h.brawl,{q}=h
 b.rise={t:0,T:b.out?1.9:1.05,from:q.map(p=>p.clone())};h.rag=b.rag=null;h.hit=null
 h.x=q[0].x;h.z=q[0].z
 if(blocked(h.x,h.z))search:for(let r=.3;r<3;r+=.3)for(let i=0;i<10;i++){let X=q[0].x+r*cos(i*.628),Z=q[0].z+r*sin(i*.628);if(!blocked(X,Z)){h.x=X;h.z=Z;break search}}
 let up=s1.subVectors(q[1],q[0]);h.r=Math.atan2(up.x,up.z);h.yaw=h.r;h.px=undefined;h.go=0
 b.act=b.out||!b.fights?'flee':'square'
 if(b.out){b.fights=false;b.hp=1;b.pace=2.4;b.out=false;b.act='leave'}
 b.wait=0;b.t=0;b.cool=chance(.5,1.2)}
function getUp(h,dt){
 let b=h.brawl,r=b.rise,{q}=h;r.t+=dt;h.speed=1
 pose(h);let t=r.t/r.T;if(t>=1){b.rise=null;b.t=0;return}
 let links=bones.map(([i,j])=>[i,j,q[i].distanceTo(q[j])])
 // knees and feet gather under the body first, then the trunk comes up
 for(let i=0;i<15;i++){let leg=i>=3&&i<=8,m=leg?smooth(t*1.7):i===0||i===1||i===2?smooth((t-.12)/.88):smooth((t-.05)/.95);q[i].lerpVectors(r.from[i],q[i],m)}
 for(let n=0;n<8;n++){for(let [i,j,l] of links){s1.subVectors(q[i],q[j]);let d=s1.length();if(d>1e-4){s1.multiplyScalar(.5*(l-d)/d);q[i].add(s1);q[j].sub(s1)}}for(let p of q)p.y=Math.max(p.y,.07)}}

// ---------------------------------------------------------------- the player's legs
// Seen in a kick or a slide. Drawn with the material of the arms, in the clothes of HERO.
const legs=[]
{
 let tone=c=>new T.Color(c).toArray(),cloth_=tone(0x2a2e36),hem=tone(0x1d2026),shoe=tone(HERO.wrap),dark=shoe.map(v=>v*.55),sole=tone(0xf1ede4)
 let tube=(rows,shape)=>{let p=[],col=[],ix=[],m=20;rows.forEach(([z,w,h,y,c],r)=>{for(let i=0;i<=m;i++){let t=i/m*2*PI,[X,Y,C]=shape?shape(w*cos(t),h*sin(t),c,h):[w*cos(t),h*sin(t),c];p.push(X,Y+y,z);col.push(...C);if(r&&i<m){let q=r*(m+1)+i;ix.push(q-m-1,q-m,q,q-m,q+1,q)}}})
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g.computeVertexNormals();return g}
 let thigh=tube([[-.06,.001,.001,0,cloth_],[-.05,.05,.05,0,cloth_],[-.01,.083,.085,0,cloth_],[.14,.08,.082,0,cloth_],[.3,.068,.07,0,cloth_],[.41,.059,.063,0,cloth_],[.45,.05,.054,0,cloth_],[.475,.001,.001,0,cloth_]])
 let shin=tube([[-.05,.001,.001,0,cloth_],[-.04,.035,.036,0,cloth_],[-.01,.056,.06,0,cloth_],[.08,.058,.063,-.008,cloth_],[.18,.054,.058,-.01,cloth_],[.3,.046,.047,-.004,cloth_],[.375,.044,.044,0,cloth_],[.38,.046,.046,0,hem],[.4,.046,.046,0,hem],[.402,.034,.036,0,sole],[.44,.034,.038,0,sole],[.445,.001,.001,0,sole]])
 // from the heel to the toe, flat underneath
 let foot=tube([[-.075,.001,.001,-.03,shoe],[-.07,.026,.03,-.03,shoe],[-.055,.036,.05,-.018,shoe],[-.02,.04,.062,-.006,shoe],[.02,.041,.06,-.008,shoe],[.05,.043,.05,-.018,dark],[.054,.043,.049,-.019,shoe],[.09,.047,.042,-.027,shoe],[.094,.047,.041,-.028,dark],[.13,.05,.034,-.034,shoe],[.165,.046,.028,-.039,shoe],[.19,.033,.022,-.043,shoe],[.2,.001,.001,-.05,shoe]],(x,y,c,h)=>y<-h*.42?[x*1.12,Math.max(y,-h*.8),sole]:[x,y,c])
 for(let i of [0,1]){
  let o={i,w:0,at:V3((i?1:-1)*.12,-1.15,-.1),parts:[thigh,shin,foot].map(g=>new T.Mesh(g,armLook))}
  for(let m of o.parts){m.userData.still=true;m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;S.add(m)}
  legs.push(o)}}
const lq=new T.Quaternion(),le=new T.Euler(),lm=new T.Matrix4(),lx_=V3(),ly=V3(),lz_=V3()
function along(m,from,dir,back){lz_.copy(dir).normalize();lx_.crossVectors(back,lz_).normalize();ly.crossVectors(lz_,lx_);m.quaternion.setFromRotationMatrix(lm.makeBasis(lx_,ly,lz_));m.position.copy(from)}
function drawLegs(dt){
 let slide=hero.slide>0&&hero.lean>.15,k=kick,show=walk&&!intro
 for(let o of legs){
  let side=o.i?1:-1,want=null,toe=null,t=k?k.t:0
  // where the foot goes, seen from the eye: x right, y up, z back
  if(k&&k.kind!=='slide'){
   let q=k.kind==='front'?smooth(t/.17)*(1-smooth((t-.24)/.26)):smooth(t/.13)*(1-smooth((t-k.T+.2)/.2)),draw_=k.kind==='front'?smooth(t/.09):1
   if(o.i)want=[.09-.05*q,-.80+.44*q+.05*draw_,-.34-.52*q],toe=[.05,1,-.22],o.show=Math.max(q,.02+.6*draw_*(t<.24))
   else if(k.kind!=='front')want=[-.16,-.70,-.36],toe=[-.1,-.35,-1],o.show=q}
  else if(slide){let beat=.006*sin(clock*33+o.i);if(o.i)want=k?[.07,-.30+beat,-.93]:[.13,-.47+beat,-.90];else want=[-.15,-.60+beat,-.66];toe=[side*.12,1,-.35];o.show=1}
  o.w+=((want&&show?1:0)-o.w)*(1-Math.exp(-dt*(want?26:13)))
  if(o.w<.03||!show){for(let m of o.parts){m.scale.setScalar(1e-3);m.position.set(0,0,2).applyQuaternion(cam.quaternion).add(cam.position)}o.at.set(side*.12,-1.1,-.25);continue}
  let q=want||[side*.12,-1.1,-.2];s1.set(...q);o.at.lerp(s1,1-Math.exp(-dt*(want?38:12)));if(toe)o.toe=toe
  le.set(clamp(cam.rotation.x,-.9,.6)*(slide?.35:.72),yaw,cam.rotation.z,'YXZ');lq.setFromEuler(le)
  let hip=V3(side*.1,slide?-.56:-.66,slide?-.02:.04).applyQuaternion(lq).add(cam.position),ankle=o.at.clone().applyQuaternion(lq).add(cam.position)
  let A=.44,E=.42,d=s1.subVectors(ankle,hip).length();if(d>A+E-.01){ankle.copy(hip).addScaledVector(s1.normalize(),A+E-.01);d=A+E-.01}s1.normalize()
  let run=(A*A-E*E+d*d)/(2*d),off=Math.sqrt(Math.max(0,A*A-run*run)),bend=s2.set(side*.25,1,-.35).applyQuaternion(lq);bend.addScaledVector(s1,-bend.dot(s1)).normalize()
  let knee=hip.clone().addScaledVector(s1,run).addScaledVector(bend,off),front=V3(0,1,.0).applyQuaternion(lq),toeW=V3(...(o.toe||[0,1,-.3])).applyQuaternion(lq)
  for(let m of o.parts)m.scale.setScalar(1)
  along(o.parts[0],hip,s3.subVectors(knee,hip),front);along(o.parts[1],knee,s3.subVectors(ankle,knee),front)
  // the top of the shoe faces back up the leg
  s3.subVectors(knee,ankle);along(o.parts[2],ankle,toeW,s3.clone().normalize())}}
// Loose arms, called by drawHands for each hand: [x, y, z, curl] seen from the eye, F fingers, N palm
const aF=V3(),aN=V3()
function arm(i,P,F,N){
 let side=i?1:-1,mix=(x,y,z,f,n,c,t)=>{P[0]+=(x-P[0])*t;P[1]+=(y-P[1])*t;P[2]+=(z-P[2])*t;F.lerp(aF.set(...f),t);N.lerp(aN.set(...n),t);P[3]=P[3].map((v,k)=>v+(c[k]-v)*t)}
 let g=grabbing
 if(ready>.02&&!g)mix(side*.21,-.33+.008*sin(clock*3+i*2),-.42-(i?0:.06),[-side*.3,.62,-1],[-side,-.15,.12],[1.3,1.45,.85],ready*.95)
 if(kick&&kick.kind!=='slide')mix(side*.31,-.29,-.40,[-side*.15,.5,-1],[-side*.7,-.6,-.1],[.9,1,.6],smooth(kick.t/.1)*(1-smooth((kick.t-kick.T+.2)/.2)))
 if(hero.dodge)mix(side*.2,-.24,-.4,[-side*.3,.8,-1],[-side*.3,-.3,-1],[.4,.5,.3],smooth(hero.dodge.t/.06))
 if(g){ // out to meet the fist, close on it, then down and across
  let t=g.t/g.T,o=smooth(t/.18),pull=g.h?smooth((t-.36)/.34):0,back=1-smooth((t-.72)/.28),close=g.h?smooth((t-.14)/.14):0
  mix(side*.11-.02-.34*pull,-.13-(i?.05:0)-.27*pull,-.56+.16*pull,[-side*.35,.75-.6*pull,-1],[-side*.75,-.15,-.65],[.25+.8*close,.35+.85*close,.2+.5*close],o*back)}
 return P}

// ---------------------------------------------------------------- every frame
function step(dt){
 clock+=dt
 if(out){ // knocked out: the picture goes, and comes back with the street quiet again
  out.t+=dt;keys={};vx*=Math.exp(-dt*6);vz*=Math.exp(-dt*6);hero.dip=Math.min(.62,out.t*1.6);hero.roll=Math.min(.5,out.t*.9)
  if(out.t>1.1&&!out.done){out.done=true;for(let h of [...brawlers])release(h);health=.7;pitch=0}
  if(out.t>2.1){out=null;hero.roll=0}}
 if(clock-hurtAt>4)health=Math.min(1,health+dt*.12)
 let {x,z}=walk?person:pos
 for(let h of brawlers)if(!h.brawl||hypot(h.x-x,h.z-z)>118)release(h)
 if((step.tidy=(step.tidy||0)+dt)>1){step.tidy=0;let all=new Set(people);for(let h of brawlers)if(!all.has(h)){brawlers.delete(h);if(turn===h)turn=null;let b=h.brawl;h.brawl=null;h.rag=h.hit=null;if(b)Object.assign(h,b.was,{x:h.homeX,z:h.homeZ,along:0,px:undefined,yaw:undefined})}}
 if(!walk){kick=grabbing=null;combo=0}
 if(kick){
  let k=kick;k.t+=dt
  let on=k.kind==='front'?k.t>.12&&k.t<.26&&!k.hit.size:k.t>.05,wide=k.kind==='slide'
  if(on){let h=personAhead({front:1.75,slide:1.55,fly:1.7,wall:1.95}[k.kind],wide?.5:.6,k.kind==='fly'||k.kind==='wall'?1.9:1.1,k.hit)
   if(h){k.hit.add(h);let [lx,lz]=looking(),go=hypot(vx,vz);land(h,go>2?vx:lx,go>2?vz:lz,k.kind);hero.jolt=1.6;if(!wide){slow=Math.max(slow,.16);if(k.kind!=='front'){vx*=.45;vz*=.45;vy=Math.max(vy,1.2)}}}}
  if(k.t>k.T||(wide?!hero.slide:k.kind!=='front'&&hero.grounded&&k.t>.12)||hero.mode!=='foot')kick=null}
 if(grabbing){
  let g=grabbing;g.t+=dt
  if(g.h&&!g.thrown&&g.t>.24){g.thrown=true;let [lx,lz]=looking();if(g.h.brawl&&!g.h.rag)land(g.h,lz*.9-lx*.25,-lx*.9-lz*.25,'catch');hero.jolt=1.4;hero.roll+=.07} // over to the left
  if(g.t>g.T)grabbing=null}
 let near=fighting().some(h=>!h.rag&&hypot(h.x-x,h.z-z)<5.5),up=near&&walk&&!running&&hero.mode==='foot'&&hero.grounded&&!hero.slide&&!hero.tuck
 ready+=((up?1:0)-ready)*(1-Math.exp(-dt*7))
 api.hint=near&&walk?'F　Hit　 ·　Q　Dodge　 ·　R　Catch a punch　 ·　Two hits, then F　Kick　 ·　Shift　Run':''}
// Real time per frame, not game time: a moment of slow motion for a dodge, a catch and the last blow
function tempo(elapsed){if(slow<=0)return 1;slow-=elapsed;return .3}

document.head.insertAdjacentHTML('beforeend',`<style>
#hurt9,#dark9{position:absolute;inset:0;pointer-events:none;opacity:0}#hurt9{z-index:3;background:radial-gradient(ellipse at center,transparent 42%,#a5150bb0 100%)}
#dark9{z-index:8;background:#0b1114;display:flex;align-items:center;justify-content:center;font:italic 900 34px Arial}
#catch9{position:absolute;left:50%;top:60%;transform:translateX(-50%);z-index:4;pointer-events:none;background:#ff7743;color:#14252a;border-radius:8px;padding:7px 13px;font:bold 15px Arial}#catch9[hidden]{display:none}</style>`)
document.body.insertAdjacentHTML('beforeend','<div id="hurt9"></div><div id="dark9" role="status"></div><div id="catch9" hidden>R　Catch</div>')
const [hurtBox,darkBox,catchBox]=['hurt9','dark9','catch9'].map(k=>document.getElementById(k))
let shownHurt=0,shownDark=0
function draw(dt,elapsed){
 drawLegs(dt)
 flash*=Math.exp(-elapsed*5)
 let red=walk?clamp((1-health)*.95+flash*.35,0,1):0,dark=out?smooth((out.t-.35)/.6)*(1-smooth((out.t-1.5)/.6)):0
 if(Math.abs(red-shownHurt)>.004||!red&&shownHurt)hurtBox.style.opacity=shownHurt=red
 if(dark!==shownDark){darkBox.style.opacity=shownDark=dark;darkBox.textContent=dark?'Knocked out':''}
 let [lx,lz]=looking(),soon=walk&&!out&&!grabbing&&[...brawlers].some(h=>swinging(h)&&!h.rag&&((h.x-person.x)*lx+(h.z-person.z)*lz)>.45*hypot(h.x-person.x,h.z-person.z)&&hypot(h.x-person.x,h.z-person.z)<2.35)
 if(catchBox.hidden===soon)catchBox.hidden=!soon}
const api={brawlers,live,land,move,dodge,grab,arm,step,draw,tempo,hint:'',isWoman,gritOf,involve,release,state:()=>({health,kick:kick?.kind,out:!!out,combo,grabbing:!!grabbing,ready,slow})}
return api})()
