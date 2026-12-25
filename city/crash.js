// What happens when the car the player drives hits something: the Golf, or another one from city/garage.js. slide() is called by the physics for every step that would end inside
// a wall, a pole or another car: it pushes the car out, takes away the speed into the obstacle and turns the car,
// so that a glancing hit scrapes past and only a square one stops it. The rest of the file is what is seen and heard:
// dents, broken bits, dust, sparks, the jolt of the picture and the noise. `node tools/check_crash.js` tests it.
{
const BOUNCE=.2,RUB=.28,INERTIA=1.5 // how much speed comes back, friction along the wall, and yaw inertia per unit of mass in m²
const CLIP=.85,CLIP_AWAY=1.3 // caught by this much of its width at most, the car slips off to the side. More when the player steers away
const BANG=2.5         // m/s into the obstacle before it counts as a crash
const DEEP=.4,CABIN=.12 // the deepest a dent gets, in metres, and sideways next to the cabin, or the door would come through the dashboard
let spin=0,quiet=0,scrape=0,rubbed=null,kick=0,kickT=9,kickRoll=0,seen=null

// ---------------------------------------------------------------- contact
// How far the car is inside a line with radius r, and the way out. All in the car's own axes: x right, z to the back.
function overlap(o,x,z,c,s){
 let dx=(o.u-o.x)/2,dz=(o.v-o.z)/2,X=o.x+dx-x,Z=o.z+dz-z,px=X*c-Z*s,pz=X*s+Z*c,ux=dx*c-dz*s,uz=dx*s+dz*c,r=o.r||0,HALF=ours.half,w=HALF[0]+r,h=HALF[1]+r
 let ox=w+Math.abs(ux)-Math.abs(px),oz=h+Math.abs(uz)-Math.abs(pz),len=hypot(ux,uz),turn=px*uz-pz*ux
 let oc=len>.05?(w*Math.abs(uz)+h*Math.abs(ux)-Math.abs(turn))/len:Infinity
 if(ox<0||oz<0||oc<0)return null
 // the middle of the part of the line that is inside the car
 let from=-1,to=1;for(let [p,u,m] of [[px,ux,w],[pz,uz,h]])if(Math.abs(u)>1e-6){let i=(-m-p)/u,j=(m-p)/u;from=Math.max(from,Math.min(i,j));to=Math.min(to,Math.max(i,j))}
 let t=clamp((from+to)/2,-1,1),at=[clamp(px+ux*t,-HALF[0],HALF[0]),clamp(pz+uz*t,-HALF[1],HALF[1])],out=[-Math.sign(px||1),-Math.sign(pz||1)]
 let n,depth
 if(oc<=Math.min(ox,oz)*1.05){let k=Math.sign(turn||1)/len;n=[-uz*k,ux*k];depth=oc}
 else if(ox<oz){n=[out[0],0];depth=ox}
 else{n=[0,out[1]];depth=oz}
 // The side of a car pushes outwards, or a narrow one would catch the Golf between its own two sides, and a side met end on
 // leaves it to the tail or the nose, or a square hit would turn the car
 let odd=false
 if(o.car&&len>.05){let X=o.car.x-x,Z=o.car.z-z,mx=-uz/len,mz=ux/len,k=Math.sign(mx*(px-X*c+Z*s)+mz*(pz-X*s-Z*c));odd=k*(mx*n[0]+mz*n[1])<.4}
 // ends: how far across the car it reaches, when it is the nose or the tail that met it
 return {n,depth,at,odd,car:o.car,ends:Math.abs(n[1])>.75&&[px-Math.abs(ux)-r,px+Math.abs(ux)+r],oz}}
function worst(x,z,angle){
 let c=cos(angle),s=sin(angle),best=null,spare=null,from=9,to=-9,test=o=>{let q=overlap(o,x,z,c,s);if(q?.odd){if(!spare||q.depth<spare.depth)spare=q}else if(q&&q.depth>.0005){if(q.ends){from=Math.min(from,q.ends[0]);to=Math.max(to,q.ends[1])}if(!best||q.depth>best.depth)best=q}return false}
 local(x,z,ours.half[1]+.64,test)
 for(let o of nearbyCars){
  let dx=x-o.x,dz=z-o.z;if(dx*dx+dz*dz>(ours.half[1]+4)**2||aloft!==GROUNDED&&o.matrix&&Math.abs(o.matrix[13]-aloft)>2.2)continue
  let [W,L]=FLEET[o.kind].half,C=cos(o.r),S_=sin(o.r),p=[[-W,-L],[W,-L],[W,L],[-W,L]].map(([i,j])=>[o.x+i*C+j*S_,o.z-i*S_+j*C])
  p.forEach(([X,Z],i)=>{let [u,v]=p[(i+1)%4];test({x:X,z:Z,u,v,r:0,car:o})})}
 if(!best&&spare?.depth>.01)best=spare
 if(best?.ends){ // only a corner of the car? All that it touches counts, or the side of a parked car would look like a post
  let right=ours.half[0]-from,left=ours.half[0]+to,ox=Math.min(right,left),out=right<left?-1:1
  let away=Number(!!(keys.a||keys.arrowleft))-Number(!!(keys.d||keys.arrowright)) // 1 to the left
  if(ox<(away&&-away===out?CLIP_AWAY:CLIP)){best.n=[out*.8,Math.sign(best.n[1])*.6];best.depth=Math.min(ox/.8,best.oz/.6);best.clip=true}}
 return best}
// Bins, signs, poles and the like give way when they are hit hard enough: city/knock.js has them fall, and here the car
// loses the speed that takes. What it is too slow for stays in its way like a wall.
function plough(x,z,angle){
 let c=cos(angle),s=sin(angle),struck=[]
 local(x,z,ours.half[1]+.64,o=>{let q=overlap(o,x,z,c,s);if(q&&q.depth>.0005)struck.push([o,q]);return false})
 for(let [o,q] of struck){
  let thing=CITY.knock.at(o);if(!thing)continue
  let Vx=-s*v+c*sideways,Vz=-c*v-s*sideways,speed=hypot(Vx,Vz),nx=q.n[0]*c+q.n[1]*s,nz=-q.n[0]*s+q.n[1]*c,into=-(Vx*nx+Vz*nz)
  if(q.at[1]*v<0&&Math.abs(q.at[1])>ours.half[1]-.4)into=Math.max(into,Math.abs(v)*.95) // the end that goes first, even if it is a corner
  if(into<thing.least)continue
  let {mass,snap,loud}=thing,left=Math.max(0,1-(into*1.2*mass/(mass+ours.mass)+snap)/speed)
  CITY.knock.fell(thing,Vx/speed,Vz/speed,speed);v*=left;sideways*=left;spin+=clamp(q.at[0]*Math.sign(q.at[1])*mass*into*.36/ours.mass,-.5,.5)
  if(quiet<=0&&into*loud>1)crash(into*loud,{x:x+q.at[0]*c+q.at[1]*s,z:z-q.at[0]*s+q.at[1]*c,nx,nz,at:q.at,n:q.n})}}
// Moves the car to x, z as far as it can go. Returns false when there is no way out, and then nothing has changed.
function slide(x,z,angle){
 if(CITY.knock)plough(x,z,angle)
 let Vx=-sin(angle)*v+cos(angle)*sideways,Vz=-cos(angle)*v-sin(angle)*sideways,w=spin,hard=0,hit=null,clip=false,was=v
 for(let i=0;i<8;i++){
  let q=worst(x,z,angle);if(!q)break
  if(i===7)return false
  let c=cos(angle),s=sin(angle),nx=q.n[0]*c+q.n[1]*s,nz=-q.n[0]*s+q.n[1]*c,rx=q.at[0]*c+q.at[1]*s,rz=-q.at[0]*s+q.at[1]*c
  let lever=(rz*nx-rx*nz)*(q.clip?.4:1),ease=1+lever*lever/INERTIA,push=(q.depth+.001)/ease
  x+=nx*push;z+=nz*push;angle+=clamp(push*lever/INERTIA,-.05,.05)
  let into=(Vx+w*rz)*nx+(Vz-w*rx)*nz
  if(into<0){
   let J=-(1+(into<-BANG?BOUNCE:0))*into/ease;Vx+=J*nx;Vz+=J*nz;w+=J*lever/INERTIA
   let along=Vx*-nz+Vz*nx,f=clamp(-along,-RUB*J,RUB*J);Vx+=f*-nz;Vz+=f*nx
   if(-into>hard){hard=-into;hit={car:q.car,x:x+rx,z:z+rz,nx,nz,at:q.at,n:q.n,flat:q.ends&&q.ends[1]-q.ends[0]>1.2}}}
  hit||={x:x+rx,z:z+rz,nx,nz,at:q.at,n:q.n};clip||=!!q.clip}
 if(CITY.trainHit?.(x,z,angle))return false
 pos.set(x,0,z);a=angle;if(!hit)return true // only the rougher test for traffic thought so
 spin=clamp(w,-2.6,2.6);v=-sin(a)*Vx-cos(a)*Vz;sideways=cos(a)*Vx-sin(a)*Vz
 // pressing on past the corner of something keeps the car creeping instead of losing all it gains
 if(clip&&was>0&&(keys.w||keys.arrowup)&&!keys[' '])v=Math.max(v,Math.min(was,2.5))
 else if(hard<BANG&&was*v<0)v=0 // leaning on something is not bouncing off it
 let pace=hypot(Vx,Vz);if(pace>3){scrape=Math.min(1,pace/14);rubbed=hit}
 if(hard>BANG&&quiet<=0)crash(hard,hit)
 return true}
function turning(dt){quiet-=dt;let t=spin*dt;spin*=Math.exp(-dt*5);if(Math.abs(spin)<.01)spin=0;return t}

// ---------------------------------------------------------------- bits of glass, plastic and paint, and sparks
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
function pool(n,shape,mat){let o=new T.InstancedMesh(shape,mat,n);o.count=0;o.frustumCulled=false;o.userData.solid=false;o.userData.still=true;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.setColorAt(0,new T.Color(1,1,1));S.add(o);return {o,n,list:[]}}
const bits=pool(90,new T.TetrahedronGeometry(.8),new T.MeshLambertMaterial({color:0xffffff})),sparks=pool(60,new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xffffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
const COLORS=[0xb3161c,0xb3161c,0xdfe9ec,0xdfe9ec,0xeef4f5,0x17191b,0x17191b,0xe8891c].map(c=>new T.Color(c)),HOT=[0xffc36a,0xffe6b0,0xff9a3d].map(c=>new T.Color(c))
const between=(p,q)=>p+Math.random()*(q-p),spot=new T.Vector3(),flat=new T.Quaternion(),aim=new T.Vector3(),ahead=new T.Vector3(0,0,1),size=new T.Vector3(),m9=new T.Matrix4()
// a point beside the flat car, on the slope it stands on
const lifted=(x,y,z)=>spot.set(x,y,z).applyMatrix4(rig.matrix).clone()
function toss(set,q){if(set.list.length>=set.n)set.list.shift();set.list.push(q)}
function scatter(power,h){
 let n=Math.round(clamp(power*3,8,60)),tx=-h.nz,tz=h.nx
 for(let i=0;i<n;i++){
  let e=between(-.7,.7),out=between(.2,1)*(1+power*.2),side=between(-1,1)*(1.5+power*.24)
  let long=between(.04,.08+Math.min(.12,power*.008))
  toss(bits,{p:lifted(h.x+tx*e+h.nx*.05,between(.35,.8),h.z+tz*e+h.nz*.05),v:new T.Vector3(h.nx*out+tx*side,between(1.2,2.8+power*.26),h.nz*out+tz*side),r:new T.Euler(between(0,6),between(0,6),0),w:[between(-14,14),between(-14,14)],s:[long,long*between(.1,.3),long*between(.4,1)],c:COLORS[Math.floor(Math.random()*COLORS.length)],t:0,T:between(5,9)})}}
function strike(n,h){
 for(let i=0;i<n;i++){let back=measured*.35
  toss(sparks,{p:lifted(h.x,between(.4,.7),h.z),v:new T.Vector3(h.nx*between(.4,2)-sin(travel)*back+between(-1,1),between(.4,2.4),h.nz*between(.4,2)-cos(travel)*back+between(-1,1)),c:HOT[i%3],t:0,T:between(.18,.45)})}}
function fly(dt){
 let floor=(x,z)=>as(ride.y,()=>footing(x,z))
 for(let set of [bits,sparks]){
  if(!set.list.length&&!set.o.count)continue
  set.list=set.list.filter(q=>(q.t+=dt)<q.T)
  set.list.forEach((q,i)=>{
   if(!q.down){q.v.y-=9.81*dt;q.p.addScaledVector(q.v,dt)}
   if(set===bits){
    if(!q.down){q.r.x+=q.w[0]*dt;q.r.y+=q.w[1]*dt;let y=floor(q.p.x,q.p.z)+.012
     if(q.p.y<y&&q.v.y<0){q.p.y=y;q.v.x*=.5;q.v.z*=.5;q.v.y*=-.3;q.w=q.w.map(k=>k*.5);if(q.v.y<.4){q.down=true;q.r.x=q.r.z=0}}}
    m9.compose(q.p,flat.setFromEuler(q.r),size.set(...q.s).multiplyScalar(Math.min(1,(q.T-q.t)*2)))}
   else m9.compose(q.p,flat.setFromUnitVectors(ahead,aim.copy(q.v).normalize()),size.set(.012,.012,.03+q.v.length()*.02).multiplyScalar(1-q.t/q.T*.6))
   set.o.setMatrixAt(i,m9);set.o.setColorAt(i,q.c)})
  set.o.count=set.list.length;set.o.instanceMatrix.needsUpdate=set.o.instanceColor.needsUpdate=true}}
// dust
const puff=(()=>{let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,255,255,.95)');q.addColorStop(.5,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})()
const clouds=Array.from({length:20},()=>{let o=new T.Sprite(new T.SpriteMaterial({map:puff,color:0xd2cbbf,transparent:true,depthWrite:false,opacity:0}));o.visible=false;o.userData.solid=false;S.add(o);return {o,t:9,T:1,v:new T.Vector3(),k:0}})
let nextCloud=0
function smoke(power,h){
 for(let i=0,n=Math.round(clamp(power*.75,3,14));i<n;i++){let q=clouds[nextCloud++%clouds.length],e=between(-.7,.7)
  q.o.position.copy(lifted(h.x-h.nz*e*1.5,between(.4,1),h.z+h.nx*e*1.5));q.v.set(h.nx*between(.3,1.4)-h.nz*e,between(1.2,3.4),h.nz*between(.3,1.4)+h.nx*e);q.t=0;q.T=between(1,2.1);q.k=clamp(power/16,.3,1);q.o.visible=true}}
function drift(dt){
 let light=clamp(sin((hour-6)/12*PI)*1.6,.09,1) // sprites take no light, so dim them at night
 for(let q of clouds)if(q.o.visible){q.t+=dt;let t=q.t/q.T;if(t>=1){q.o.visible=false;continue}
  q.v.multiplyScalar(Math.exp(-dt*1.6));q.o.position.addScaledVector(q.v,dt);q.o.scale.setScalar((.7+2.6*Math.sqrt(t))*(.6+.6*q.k));q.o.material.opacity=.8*q.k*(1-t);q.o.material.color.setHex(0xd2cbbf).multiplyScalar(light)}}

// ---------------------------------------------------------------- dents
// Every point of the body near the hit moves in, unevenly. How far depends only on where it is on the car, and changes
// gradually, so that what is mounted on a panel, such as lamps, badges and mirrors, goes along with it. The number plates
// and badges are planes of their own, turned to face outwards: they are cut finer to bend with the panel behind them.
// The first position of each point is kept: no dent gets deeper than DEEP, and a new start or fast travel repairs the car.
const WIDE=16,HIGH=5 // how finely a plate is cut
const trim=[...plainDash.children,...hull.getObjectByName('cabin').children].filter(o=>o.isMesh) // the ends of the dashboard and the inside of the doors, seen in first person
// The paint and its dark inner side are two meshes on one set of points, which must be moved and put back only once.
const panels=[...hull.children.filter(o=>o.isMesh),...trim].filter((o,i,all)=>all.findIndex(b=>b.geometry.attributes.position===o.geometry.attributes.position)===i).map(o=>{
 let q=o.geometry.parameters
 if(o.geometry.type==='PlaneGeometry'){o.geometry.dispose();o.geometry=new T.PlaneGeometry(q.width,q.height,WIDE,HIGH)}
 o.updateMatrix()
 return {o,inner:trim.includes(o),give:o.material===carMats.paint?1.12:1,plate:!!q&&o.geometry.type==='PlaneGeometry',p:o.geometry.attributes.position,n:o.geometry.attributes.normal,out:o.matrix.clone(),back:o.matrix.clone().invert()}})
// What is behind a plate may be a plain block that stays flat, or a panel that buckles. So each point of the plate goes in
// only as far as the shallower of the two, and it stands off up to 2 cm more.
function onTop({p,home}){
 let P=p.array,H=home.p,shift=i=>[0,1,2].map(k=>P[3*i+k]-H[3*i+k]),side=WIDE+1,ends=[0,WIDE,HIGH*side,HIGH*side+WIDE].map(shift)
 for(let i=0;i<p.count;i++){
  let u=i%side/WIDE,w=Math.floor(i/side)/HIGH,own=shift(i),flat=[0,1,2].map(k=>(ends[0][k]*(1-u)+ends[1][k]*u)*(1-w)+(ends[2][k]*(1-u)+ends[3][k]*u)*w),m=flat[2]>own[2]?flat:own // the plate faces along its own z
  P[3*i]=H[3*i]+m[0];P[3*i+1]=H[3*i+1]+m[1];P[3*i+2]=H[3*i+2]+m[2]+Math.min(.018,hypot(...m)*.1)}}
const at9=new T.Vector3(),now9=new T.Vector3()
let dented=false
function dent(power,h){
 let amount=clamp((power-1.5)*.034,.04,.43),R_=clamp(.42+power*.028,.45,.95),[hx,hz]=h.at,[nx,nz]=h.n,wide=h.flat?.62:1 // a wall pushes in the whole nose, a post only part of it
 for(let q of panels){
  let {p,n,inner,give,out,back}=q,moved=false;q.home??={p:p.array.slice(),n:n.array.slice()};let H=q.home.p
  for(let i=0;i<p.count;i++){
   let {x:X,y:Y,z:Z}=at9.fromArray(H,3*i).applyMatrix4(out),d=hypot((X-hx)*wide,(Y-.62)*.85,Z-hz)/R_
   if(d>=1)continue
   let f=(1-d*d)**2,g=.68+.2*sin(X*11+Z*7+Y*3)+.17*sin(Y*13-X*6+Z*9)
   now9.fromBufferAttribute(p,i).applyMatrix4(out)
   let k=amount*f*g*(inner?clamp((Math.abs(X)-.56)*7,0,1):1),ux=(now9.x-X)/give+nx*k,uz=(now9.z-Z)/give+nz*k,l=hypot(ux,uz),e=l>DEEP?DEEP/l:1,most=CABIN+(DEEP-CABIN)*clamp((Math.abs(Z-.3)-1.15)*3,0,1)
   ux=clamp(ux*e,-most,most)*give;uz*=e*give // the paint goes in a little further, or it would show through the grille and trim on it
   now9.set(X+ux,Y,Z+uz).applyMatrix4(back).toArray(p.array,3*i)
   let a_=n.array[3*i]+f*.55*sin(Y*23+Z*15),b=n.array[3*i+1]+f*.55*sin(X*19+Z*21),c=n.array[3*i+2]+f*.4*sin(X*16+Y*14),m=hypot(a_,b,c)||1
   n.array[3*i]=a_/m;n.array[3*i+1]=b/m;n.array[3*i+2]=c/m;moved=true}
  if(moved&&q.plate)onTop(q)
  if(moved){p.needsUpdate=n.needsUpdate=true;dented=true}}}
// The other cars are drawn many at a time from one shape, so theirs is not changed. o.dents holds two hits, and the graphics card
// moves the bodywork as it draws (DENTS_V in index.html). A hit near an older one makes that deeper, a third replaces the shallower.
function dentOther(power,o,h){
 if(o.golf){let c=cos(o.r),s=sin(o.r),X=h.x-o.x,Z=h.z-o.z;return dent(power,{at:[X*c-Z*s,X*s+Z*c],n:[-h.nx*c+h.nz*s,-h.nx*s-h.nz*c],flat:h.flat})} // the Golf, left standing somewhere
 if(!o.matrix)return
 let e=o.matrix,[W,L]=FLEET[o.kind].half,own=(x,z)=>[x*e[0]+z*e[2],x*e[8]+z*e[10]],[x,z]=own(h.x-e[12],h.z-e[14]),[nx,nz]=own(-h.nx,-h.nz)
 if(Math.abs(nz)>Math.abs(nx))z=-Math.sign(nz)*L;else x=-Math.sign(nx)*W
 x=clamp(x,-W,W);z=clamp(z,-L,L)
 let amount=clamp((power-1.5)*.027,.05,.32),size=q=>hypot(q[2],q[3]),list=o.dents??=[[0,0,0,0],[0,0,0,0]]
 let q=list.find(q=>size(q)&&hypot(q[0]-x,q[1]-z)<.7)||list.reduce((p,q)=>size(q)<size(p)?q:p),more=size(q)&&hypot(q[0]-x,q[1]-z)<.7
 if(!more)q.fill(0)
 let share=amount/(amount+size(q)),cabin=Math.abs(z)<L*.55?.17:.3 // people sit beside the doors
 q[0]+=(x-q[0])*share;q[1]+=(z-q[1])*share;q[2]=clamp(q[2]+nx*amount,-cabin,cabin);q[3]=clamp(q[3]+nz*amount,-.38,.38)}
function repair(){
 spin=scrape=kick=0;if(!dented)return;dented=false
 for(let {p,n,home} of panels)if(home){p.array.set(home.p);n.array.set(home.n);p.needsUpdate=n.needsUpdate=true}}
reset.addEventListener('click',repair)

// ---------------------------------------------------------------- sound
// The recorded knock is a quarter of a second long, so a crunch and falling glass made from noise go with it.
let hiss=null,rasp=null
function hissAt(at,long,loud,type,freq,q=1){
 let s=motorCtx.createBufferSource(),f=motorCtx.createBiquadFilter(),g=motorCtx.createGain();s.buffer=hiss;f.type=type;f.frequency.value=freq;f.Q.value=q
 g.gain.setValueAtTime(loud,at);g.gain.exponentialRampToValueAtTime(.0005,at+long);s.connect(f);f.connect(g);g.connect(motorCtx.destination);s.start(at,Math.random());s.stop(at+long)}
const canHear=()=>{
 if(!motorCtx||motorCtx.state!=='running')return false
 if(!hiss){hiss=motorCtx.createBuffer(1,motorCtx.sampleRate*2,motorCtx.sampleRate);let d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 return true}
function noise(power){
 let set=motor9.value/65;if(!set)return // the slider for the car's sounds, 65 at first
 impactSound('car',power*1.3,pos);if(power>8)impactSound('land',power,pos)
 if(muted||!canHear())return
 let t=motorCtx.currentTime,k=clamp(power/20,.1,1),burst=(at,long,loud,...f)=>hissAt(at,long,loud*set,...f)
 burst(t,.18+.25*k,.55*k,'lowpass',240);burst(t,.12+.4*k,.3*k,'bandpass',1100,.8);burst(t+.03,.1+.3*k,.16*k,'bandpass',2600,3)
 if(power>7)for(let i=0;i<9*k+3;i++)burst(t+.06+Math.random()*.6*k,.04+Math.random()*.09,.1*k,'bandpass',4200+Math.random()*4500,14)}
function grind(){
 let loud=muted||paused||walk?0:.13*scrape*motor9.value/65;if(!rasp&&!loud||!canHear())return
 if(!rasp){let s=motorCtx.createBufferSource(),f=motorCtx.createBiquadFilter();rasp=motorCtx.createGain();rasp.gain.value=0;s.buffer=hiss;s.loop=true;f.type='bandpass';f.frequency.value=1700;f.Q.value=1.4;s.connect(f);f.connect(rasp);rasp.connect(motorCtx.destination);s.start()}
 rasp.gain.setTargetAtTime(loud,motorCtx.currentTime,.03)}

// ---------------------------------------------------------------- all of it together
function crash(power,h){
 quiet=.28;noise(power);scatter(power,h);smoke(power,h);strike(Math.round(power),h);if(ours===GOLF)dent(power,h);else dentOther(power*.8,CITY.garage.mine,{...h,nx:-h.nx,nz:-h.nz});if(h.car)dentOther(power,h.car,h)
 kick=clamp(power*.016,.03,.34)*(still?.2:1);kickT=0;kickRoll=h.at[0]>.2?-1:h.at[0]<-.2?1:Math.random()<.5?-1:1
 // the body dips towards what it hit
 ours.body.rotation.x+=clamp(h.n[1]*power*-.006,-.09,.09);ours.body.rotation.z+=clamp(h.n[0]*power*.006,-.09,.09)}
// once a frame, after the camera has been placed
function frame(dt){
 if(seen&&seen[2]===ours&&ours===GOLF&&hypot(pos.x-seen[0],pos.z-seen[1])>30)repair()
 seen=[pos.x,pos.z,ours]
 if(walk)scrape=0
 grind();if(scrape>.2&&rubbed&&Math.random()<dt*70*scrape)strike(3,rubbed)
 scrape=Math.max(0,scrape-dt*7);fly(dt);drift(dt)
 if(kickT<.8){kickT+=dt
  if(!walk){let k=kick*Math.exp(-kickT*6.5);cam.position.y+=k*.8*sin(kickT*47);cam.position.x+=k*.5*sin(kickT*39);cam.position.z+=k*.5*cos(kickT*35);cam.rotateZ(kickRoll*k*.16*cos(kickT*24))}}}
CITY.crash={dent,dentOther,depth:()=>worst(pos.x,pos.z,a)?.depth||0,slide,turning,frame,repair,get spin(){return spin},get dented(){return dented}}
}
