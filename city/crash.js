// What happens when the car the player drives hits something: the Golf, or another one from city/garage.js. slide() is called by the physics for every step that would end inside
// a wall, a pole or another car: it pushes the car out, takes away the speed into the obstacle and turns the car,
// so that a glancing hit scrapes past and only a square one stops it. The rest of the file is what is seen and heard:
// dents, broken bits, dust, sparks, the jolt of the picture and the noise. `node tools/check_crash.js` tests it.
{
const BOUNCE=.2,RUB=.28,INERTIA=1.5 // how much speed comes back, friction along the wall, and yaw inertia per unit of mass in m²
const CLIP=.85,CLIP_AWAY=1.3 // caught by this much of its width at most, the car slips off to the side. More when the player steers away
const BANG=2.5         // m/s into the obstacle before it counts as a crash
const DEEP=.4,CABIN=.13,ARCHES=.24 // the deepest a dent gets, in metres, then sideways beside the driver, or an elbow would come through the door, and along the rest of the side
let last=0,spin=0,quiet=0,scrape=0,rubbed=null,kick=0,kickT=9,kickRoll=0,seen=null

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
 // sides: from where to where along the car it touches, when it is the side that met it
 // The corners of the bodywork are rounder than the box, so there it reaches a little further in.
 let sides=Math.abs(n[0])>.75&&[pz+uz*from,pz+uz*to].sort((p,q)=>p-q).map((k,i)=>k+(i?r:-r)),end=HALF[1]-.75
 if(sides)sides=[Math.min(Math.max(sides[0],-HALF[1]),sides[1]>end?end:9),Math.max(Math.min(sides[1],HALF[1]),sides[0]<-end?-end:-9)]
 return {n,depth,at,odd,sides,car:o.car,ends:Math.abs(n[1])>.75&&[px-Math.abs(ux)-r,px+Math.abs(ux)+r],oz}}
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
// What lies about takes a little speed off the car that pushes it along, and never stops it. dx, dz: how hard it pushes back, in m/s
function held(dx,dz){
 let c=cos(a),s=sin(a),along=-s*dx-c*dz;if(along*v<0)v+=clamp(along*.6,-Math.abs(v)*.25,Math.abs(v)*.25)
 sideways+=clamp((c*dx-s*dz)*.5,-.4,.4)}
// Moves the car to x, z as far as it can go. Returns false when there is no way out, and then nothing has changed.
function slide(x,z,angle){
 if(CITY.knock)plough(x,z,angle)
 CITY.sixty60.ram?.(x,z,angle) // a motorbike goes over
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
   if(-into>hard){hard=-into;hit={car:q.car,x:x+rx,z:z+rz,nx,nz,at:q.at,n:q.n,sides:q.sides,flat:q.ends&&q.ends[1]-q.ends[0]>1.2}}}
  hit||={x:x+rx,z:z+rz,nx,nz,at:q.at,n:q.n,sides:q.sides};clip||=!!q.clip}
 if(CITY.trainHit?.(x,z,angle))return false
 pos.set(x,0,z);a=angle;if(!hit)return true // only the rougher test for traffic thought so
 spin=clamp(w,-2.6,2.6);v=-sin(a)*Vx-cos(a)*Vz;sideways=cos(a)*Vx-sin(a)*Vz
 // pressing on past the corner of something keeps the car creeping instead of losing all it gains
 if(clip&&was>0&&(keys.w||keys.arrowup)&&!keys[' '])v=Math.max(v,Math.min(was,2.5))
 else if(hard<BANG&&was*v<0)v=0 // leaning on something is not bouncing off it
 let pace=hypot(Vx,Vz);if(pace>3){scrape=Math.min(1,pace/14);rubbed=hit}
 if(hard>BANG&&(quiet<=0||hard>last*1.25))crash(hard,hit) // the side often slaps against what the nose has just met
 return true}
function turning(dt){quiet-=dt;let t=spin*dt;spin*=Math.exp(-dt*5);if(Math.abs(spin)<.01)spin=0;return t}

// ---------------------------------------------------------------- bits of glass, plastic and paint, and sparks
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
function pool(n,shape,mat){let o=new T.InstancedMesh(shape,mat,n);o.count=0;o.frustumCulled=false;o.userData.solid=false;o.userData.still=true;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.setColorAt(0,new T.Color(1,1,1));S.add(o);return {o,n,list:[]}}
const crumbs=pool(170,new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:0xffffff})) // of window glass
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
 for(let set of [bits,crumbs,sparks]){
  if(!set.list.length&&!set.o.count)continue
  set.list=set.list.filter(q=>(q.t+=dt)<q.T)
  set.list.forEach((q,i)=>{
   if(!q.down){q.v.y-=9.81*dt;q.p.addScaledVector(q.v,dt)}
   if(set!==sparks){
    if(!q.down){q.r.x+=q.w[0]*dt;q.r.y+=q.w[1]*dt;let y=floor(q.p.x,q.p.z)+.012
     if(q.p.y<y&&q.v.y<0){q.p.y=y;q.v.x*=.5;q.v.z*=.5;q.v.y*=-.3;q.w=q.w.map(k=>k*.5);if(q.v.y<.4){q.down=true;q.r.x=q.r.z=0}}}
    m9.compose(q.p,flat.setFromEuler(q.r),size.set(...q.s).multiplyScalar(Math.min(1,(q.T-q.t)*2)))}
   else m9.compose(q.p,flat.setFromUnitVectors(ahead,aim.copy(q.v).normalize()),size.set(.012,.012,.03+q.v.length()*.02).multiplyScalar(1-q.t/q.T*.6))
   set.o.setMatrixAt(i,m9);set.o.setColorAt(i,q.c)})
  set.o.count=set.list.length;set.o.instanceMatrix.needsUpdate=set.o.instanceColor.needsUpdate=true}}
// a side window falls out in crumbs, most of them down beside the door
const GLASS=[0xdcebe6,0xb9d3cb,0xf2f8f6,0x9dbdb4].map(c=>new T.Color(c)),RED9=[0xb3161c,0x8d0d0b,0xc9cfd1].map(c=>new T.Color(c))
function glassFalls(h,along){
 for(let i=0;i<60;i++){let e=between(-.45,.45),s=between(.008,.022)
  toss(crumbs,{p:lifted(h.x+along[0]*e-h.nx*.1,between(.92,1.25),h.z+along[1]*e-h.nz*.1),v:new T.Vector3(carVX*.6+h.nx*between(-.8,2)+along[0]*between(-1,1),between(-.4,1.6),carVZ*.6+h.nz*between(-.8,2)+along[1]*between(-1,1)),r:new T.Euler(between(0,6),between(0,6),0),w:[between(-14,14),between(-14,14)],s:[s,s*.7,s],c:GLASS[i%4],t:0,T:between(9,16)})}}
// what a lamp or a mirror breaks into, n pieces of least to most metres
function shed(p,h,colors,n,least,most){
 for(let i=0;i<n;i++){let s=between(least,most)
  toss(crumbs,{p:p.clone(),v:new T.Vector3(carVX*.5+h.nx*between(.2,1.8)+between(-.9,.9),between(.5,2.2),carVZ*.5+h.nz*between(.2,1.8)+between(-.9,.9)),r:new T.Euler(between(0,6),between(0,6),0),w:[between(-14,14),between(-14,14)],s:[s,s*(n>1?.25:.6),s*(n>1?between(.4,1):.5)],c:colors[i%colors.length],t:0,T:between(9,16)})}}
// dust
const puff=(()=>{let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,255,255,.95)');q.addColorStop(.5,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new T.CanvasTexture(c)})()
const clouds=Array.from({length:20},()=>{let o=new T.Sprite(new T.SpriteMaterial({map:puff,color:0xd2cbbf,transparent:true,depthWrite:false,opacity:0}));o.visible=false;o.userData.solid=false;S.add(o);return {o,t:9,T:1,v:new T.Vector3(),k:0}})
let nextCloud=0
function smoke(power,h){
 for(let i=0,n=Math.round(clamp(power*.75,3,14));i<n;i++){let q=clouds[nextCloud++%clouds.length],e=between(-.7,.7)
  q.o.position.copy(lifted(h.x-h.nz*e*1.5,between(.4,1),h.z+h.nx*e*1.5));q.v.set(h.nx*between(.3,1.4)-h.nz*e,between(1.2,3.4),h.nz*between(.3,1.4)+h.nx*e);q.t=0;q.T=between(1,2.1);q.k=clamp(power/16,.3,1);q.o.visible=true}}
function drift(dt){
 let light=clamp(sunAt(hour).y*1.6,.09,1) // sprites take no light, so dim them at night
 for(let q of clouds)if(q.o.visible){q.t+=dt;let t=q.t/q.T;if(t>=1){q.o.visible=false;continue}
  q.v.multiplyScalar(Math.exp(-dt*1.6));q.o.position.addScaledVector(q.v,dt);q.o.scale.setScalar((.7+2.6*Math.sqrt(t))*(.6+.6*q.k));q.o.material.opacity=.8*q.k*(1-t);q.o.material.color.setHex(0xd2cbbf).multiplyScalar(light)}}

// ---------------------------------------------------------------- dents
// Every point of the body near the hit moves in, unevenly. How far depends only on where it is on the car, and changes
// gradually, so that what is mounted on a panel, such as lamps, badges and mirrors, goes along with it. That takes points close
// together (finer() in index.html). What lies one behind the other goes in alike, or a lamp would sink into the nose. The paint
// goes in a hair more than what is on it, and a number plate a hair less, so that nothing comes through between two points.
// The first position of each point is kept: no dent gets deeper than DEEP, and a new start or fast travel repairs the car.
const wearOf=g=>{let q=new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2);g.setAttribute('wear',q);return q} // crumpled and scraped, see WEAR_F in index.html
const trim=[...plainDash.children,...hull.getObjectByName('cabin').children].filter(o=>o.isMesh) // the ends of the dashboard and the inside of the doors, seen in first person
const bodywork=hull.children.filter(o=>o.isMesh),isPlate=o=>o.geometry.type==='PlaneGeometry'
for(let g of new Set(bodywork.map(o=>o.geometry))){
 let own=bodywork.filter(o=>o.geometry===g);if(own[0].material===carMats.glass)continue // jag() counts its points
 let {width,height}=g.parameters||{},f=isPlate(own[0])?new T.PlaneGeometry(width,height,16,5):finer(g,()=>own[0].material===carMats.cloth?.15:.045);for(let o of own)o.geometry=f;g.dispose()}
// The paint and its dark inner side are two meshes on one set of points, which must be moved and put back only once.
const panels=[...bodywork,...trim].filter((o,i,all)=>all.findIndex(b=>b.geometry.attributes.position===o.geometry.attributes.position)===i).map(o=>{
 o.updateMatrix();let inner=trim.includes(o),plate=!inner&&isPlate(o)
 return {o,inner,plate,more:plate?-1:!inner&&(o.material===carMats.paint||o.material===carMats.cloth)?1:0,p:o.geometry.attributes.position,n:o.geometry.attributes.normal,wear:o.material===carMats.paint||o.material===carMats.trim&&!inner?wearOf(o.geometry):null,out:o.matrix.clone(),back:o.matrix.clone().invert()}})
const keep=q=>q.home??=(q.shift=new Float32Array(2*q.p.count),{p:q.p.array.slice(),n:q.n.array.slice()}) // as it was, and how far each point has been pushed along x and z since
const at9=new T.Vector3(),now9=new T.Vector3(),upTo=(l,most)=>1/(1+(l/most)**4)**.25 // l times this never gets over most
let dented=false
function dent(power,h){
 // A door is thinner than a nose. What meets the side pushes it in over the length that it touches: a post makes a deep, tall
 // crease, a wall flattens everything from wheel to wheel.
 let side=h.sides,[z0,z1]=side||[h.at[1],h.at[1]],long=z1-z0,narrow=side&&long<.6
 let amount=clamp((power-1.5)*(side?narrow?.05:.042:.034),.04,.43),R_=clamp(.42+power*.028,.45,.95),[hx,hz]=h.at,[nx,nz]=h.n,wide=h.flat?.62:1,tall=narrow?.55:.85 // a wall pushes in the whole nose, a post only part of it
 if(side)R_*=narrow?.8:.75
 for(let q of panels){
  let {p,n,wear,inner,more,out,back,gone}=q,moved=false,H=keep(q).p,{shift}=q
  for(let i=0;i<p.count;i++){
   if(gone?.[i])continue
   let {x:X,y:Y,z:Z}=at9.fromArray(H,3*i).applyMatrix4(out),d=hypot((X-hx)*wide,(Y-.62)*tall,side?Math.max(0,z0-Z,Z-z1):Z-hz)/R_
   if(d>=1)continue
   let f=(1-d*d)**2,on=X*nx+Z*nz,u=X-on*nx,w=Z-on*nz,g=.68+.2*sin(u*11+w*7+Y*3)+.17*sin(Y*13-u*6+w*9)
   let k=amount*f*g*(inner?clamp((Math.abs(X)-.56)*7,0,1):1),ux=shift[2*i]+=nx*k,uz=shift[2*i+1]+=nz*k
   let room=Math.max((.62-Y)*5,(-.6-Z)*4,(Z-.4)*4),most=CABIN+(ARCHES-CABIN)*clamp(room,0,1)+(DEEP-ARCHES)*clamp((Math.abs(Z)-1.55)*4,0,1)
   let l=hypot(ux,uz),e=upTo(l,DEEP);l*=e;e*=1+more*(.03+.004/Math.max(l,.02))
   now9.set(X+ux*e*upTo(Math.abs(ux*e),most),Y,Z+uz*e).applyMatrix4(back).toArray(p.array,3*i)
   let bend=side?.6:1,a_=n.array[3*i]+f*bend*.55*sin(Y*23+Z*15),b=n.array[3*i+1]+f*bend*.55*sin(X*19+Z*21),c=n.array[3*i+2]+f*.4*sin(X*16+Y*14),m=hypot(a_,b,c)||1
   n.array[3*i]=a_/m;n.array[3*i+1]=b/m;n.array[3*i+2]=c/m;moved=true
   if(wear){wear.array[2*i]=Math.min(1,wear.array[2*i]+f*amount*4);wear.array[2*i+1]=Math.min(.8,wear.array[2*i+1]+f*f*amount*(side?1.5:.9))}}
  if(moved){p.needsUpdate=n.needsUpdate=true;if(wear)wear.needsUpdate=true;dented=true}}
 if(side)sideGives(power,h,narrow);lampsGive(h);jag()}

// ---------------------------------------------------------------- what else gives when the side is hit
// The windows fall out, the mirror comes off, the wheel is knocked askew, and whatever slides along the side scrapes off its paint.
const glazing=panels.find(q=>q.o.material===carMats.glass),MIRROR=[.775,.93,-.55]
const windows=[1,-1].flatMap(s=>sidePanes.map(q=>({s,z:q.z,ring:q.ring,from:q.from+(s<0?q.ring:0),out:false}))) // the left side is in the mesh after the right one, ring by ring
// The points of each mirror, in every mesh that has some
const lens=panels.find(q=>q.o.material===carMats.lens),pipe=panels.find(q=>q.o.material===carMats.metal),apart=(q,i)=>[0,1,2].map(k=>q.p.array[3*i+k]-(q.home?.p||q.p.array)[3*i+k])
const headlamps=[.572,.357,-.357,-.572].map(x=>({x,off:false,list:[]}));for(let i=0;i<lens.p.count;i++)headlamps.reduce((a,b)=>Math.abs(b.x-lens.p.getX(i))<Math.abs(a.x-lens.p.getX(i))?b:a).list.push(i)
const outlet=(()=>{let best=0;for(let i=0;i<pipe.p.count;i++)if(pipe.p.getX(i)<-.4&&pipe.p.getY(i)<.3&&pipe.p.getZ(i)>pipe.p.getZ(best))best=i;return best})(),flame=jet.position.clone() // where the flame of the nitro comes out
const mirrors=[1,-1].map(s=>({s,off:false,parts:panels.map(q=>{let list=[];for(let i=0;i<q.p.count;i++){let [x,y,z]=q.p.array.subarray(3*i,3*i+3);if(!q.plate&&!q.inner&&x*s>MIRROR[0]&&y>.912&&y<1.04&&z>-.64&&z<-.46)list.push(i)}return [q,list]}).filter(q=>q[1].length)}))
// The points of the side that something flat can reach. Those that stand out most are scraped first, and a shallow dent still is, but not a deep one.
const flanks=[1,-1].map(s=>panels.filter(q=>q.wear).map(q=>{let list=[];for(let i=0;i<q.p.count;i++)if(q.p.array[3*i]*s>.7&&q.p.array[3*i+1]<.95)list.push(i);return [q,list]}))
const hide=(q,i)=>{(q.gone??=new Uint8Array(q.p.count))[i]=1}
const stands=h=>h.golf||[pos.x,pos.z,a] // where the Golf is: driven, or left somewhere and hit by another car
function sideGives(power,h,narrow){
 let s=Math.sign(h.at[0]),[z0,z1]=h.sides,hard=power*(narrow?1.4:1)
 for(let w of windows)if(!w.out&&w.s===s&&hard>6&&w.z[0]-.12<z1&&w.z[1]+.12>z0){
  w.out=true;keep(glazing);for(let k=0;k<5;k++)for(let i=0;i<w.ring;i++)if(k||i%2)hide(glazing,w.from+k*2*w.ring+i)
  let mid=(w.z[0]+w.z[1])/2,[X,Z,r]=stands(h),c=cos(r),S_=sin(r);glassFalls({...h,x:X+s*.78*c+mid*S_,z:Z-s*.78*S_+mid*c},[S_,c]);tinkle()}
 if(z0<MIRROR[2]+.25&&z1>MIRROR[2]-.25)snap(s,h)
 wheels.forEach((w,i)=>{let z=AXLES[i>>1];if((i%2?1:-1)===s&&z0-.3<z&&z1+.3>z&&hard>5){let k=w.askew=Math.min(1,(w.askew||0)+(hard-3)*.09);w.pivot.rotation.z=s*k*.16;w.pivot.position.x=s*(.7-.09*k)}})}
function snap(s,h){
 let m=mirrors[s>0?0:1];if(m.off)return;m.off=dented=true
 for(let [q,list] of m.parts){keep(q);for(let i of list){hide(q,i);q.p.setXYZ(i,s*MIRROR[0],MIRROR[1],MIRROR[2])}q.p.needsUpdate=true}
 let [X,Z,r]=stands(h),c=cos(r),S_=sin(r),x=X+s*.9*c+MIRROR[2]*S_,z=Z-s*.9*S_+MIRROR[2]*c
 for(let [long,color] of [[.13,COLORS[5]],[.1,COLORS[5]],[.09,GLASS[2]],[.05,GLASS[2]]])toss(bits,{p:lifted(x,.97,z),v:new T.Vector3(carVX*.5+h.nx*between(.3,1.5),between(1,2.4),carVZ*.5+h.nz*between(.3,1.5)),r:new T.Euler(between(0,6),between(0,6),0),w:[between(-14,14),between(-14,14)],s:[long,long*.45,long*.7],c:color,t:0,T:between(9,14)})}
// What is left of a broken window: shards along the edge of the opening, which may have moved
function jag(){
 let P=glazing.p.array;for(let w of windows)if(w.out){
  let mid=[0,0,0],n=w.ring/2-1,at=i=>3*(w.from+2*(i%n));for(let i=0;i<n;i++)for(let k=0;k<3;k++)mid[k]+=P[at(i)+k]/n
  for(let i=0;i<w.ring/2;i++){let t=hash((i%n)*7.3+w.s,w.z[0]);t=t>.72?.1+.7*(t-.72):.13*t;for(let k=0;k<3;k++)P[3*(w.from+2*i+1)+k]=P[at(i)+k]+(mid[k]-P[at(i)+k])*t}
  for(let r=1;r<5;r++)for(let i=0;i<w.ring;i++)for(let k=0;k<3;k++)P[3*(w.from+r*2*w.ring+i)+k]=P[at(0)+k]
  glazing.p.needsUpdate=true}}
// The glass of a headlamp breaks when it is pushed in
function lampsGive(h){
 let [x,y,z]=apart(pipe,outlet);jet.position.set(flame.x+x,flame.y+y,flame.z+z)
 for(let m of headlamps){
  let i=m.list[0];if(m.off||hypot(...apart(lens,i))<BREAKS.lamp)continue
  m.off=true;keep(lens);let at=[0,1,2].map(k=>lens.p.array[3*i+k]),[X,Z,r]=stands(h),c=cos(r),S_=sin(r)
  for(let j of m.list){hide(lens,j);lens.p.setXYZ(j,...at)}lens.p.needsUpdate=true
  shed(lifted(X+at[0]*c+at[2]*S_,at[1],Z-at[0]*S_+at[2]*c),h,GLASS,9,.012,.045);tinkle()}}
function scuff(pace,h,dt){
 let s=Math.sign(h.at[0]),[z0,z1]=h.sides;if(pace>.3&&z0<MIRROR[2]&&z1>MIRROR[2])snap(s,h)
 for(let [q,list] of flanks[s>0?0:1]){
  let P=q.p.array,H=q.home?.p||P,W=q.wear.array,any=false
  for(let i of list){if(q.gone?.[i])continue;let z=P[3*i+2],f=clamp(1-(.822-(.65*H[3*i]+.35*P[3*i])*s-.02*Math.abs(z/1.85)**3)/.065,0,1)*clamp(1-Math.max(z0-z,z-z1)/.4,0,1)
   if(f>0){W[2*i+1]=Math.max(W[2*i+1],Math.min(.7*f,W[2*i+1]+f*pace*dt*1.3));any=true}}
  if(any)q.wear.needsUpdate=dented=true}}
// The other cars are drawn many at a time from one shape, so theirs is not changed. o.dents holds two hits, and the graphics card
// moves the bodywork as it draws (DENTS_V in index.html). A hit near an older one makes that deeper, a third replaces the shallower.
// pushedIn() is the same sum: how far a point of the car goes in, as a share of the dent d. Nothing moves above the sill.
function pushedIn(d,sill,x,y,z){
 let l=hypot(d[2],d[3]);if(l<.001||y>sill-.02)return 0
 let R=.55+1.3*l,f=1-hypot((x-d[0])*(Math.abs(d[3])>Math.abs(d[2])?.55:1),(y-.62)*.85,z-d[1])**2/R**2;if(f<=0)return 0
 let on=(x*d[2]+z*d[3])/l/l,u=x-on*d[2],w=z-on*d[3]
 return f*f*(.72+.16*sin(u*11+w*7+y*3)+.12*sin(y*13-u*6+w*9))*(1-ease((y-sill+.2)/.18))}
const shoved=(dents,sill,x,y,z)=>{let k=dents.map(d=>pushedIn(d,sill,x,y,z));return [2,3].map(i=>dents[0][i]*k[0]+dents[1][i]*k[1])}
// What breaks off at these dents: the lamps, 0 in front and 1 behind, and the mirrors, 2. The graphics card leaves out the same ones
function broken(kind,dents){
 let {sill:{value:sill},lamps,mirror:{value:{x,y}}}=FLEET[kind].crush
 return [1,-1].flatMap(s=>[...lamps.value.map((q,i)=>{let [u,w]=shoved(dents,sill,s*q.x,q.y,q.z);return {what:i,gone:hypot(u,w)>BREAKS.lamp,from:[s*q.x,q.y,q.z],at:[s*q.x+u,q.y,q.z+w]}}),
  {what:2,gone:x<5&&dents.some(d=>Math.abs(d[2])>BREAKS.mirror&&d[0]*s>0&&Math.abs(d[1]-y)<BREAKS.reach+Math.abs(d[2])),from:[s*(x+.1),sill+.1,y],at:[s*(x+.1),sill+.1,y]}])}
// Meshes of their own that belong to a car of the fleet take its dents here: the inside of the doors of the one that the
// player drives, and the lettering of the armed response bakkie
function follow(group,kind,dents){
 let key=dents?.flat().join()||'';if((group.userData.dents||'')===key)return
 group.userData.dents=key;let sill=FLEET[kind].crush.sill.value
 group.traverse(({isMesh,geometry:g,position:{x:X,y:Y,z:Z}})=>{
  if(!isMesh)return
  let {position:p,normal:n}=g.attributes,home=g.userData.home??={p:p.array.slice(),n:n.array.slice()};p.array.set(home.p);n.array.set(home.n);p.needsUpdate=n.needsUpdate=true
  if(dents)for(let i=0;i<p.count;i++){
   let x=p.getX(i)+X,y=p.getY(i)+Y,z=p.getZ(i)+Z,m=[n.getX(i),n.getY(i),n.getZ(i)];if(y>sill-.02)continue
   for(let d of dents){let k=pushedIn(d,sill,x,y,z);if(!k)continue
    let slope=[[.02,0,0],[0,.02,0],[0,0,.02]].map(([a,b,c])=>(pushedIn(d,sill,x+a,y+b,z+c)-k)/.02),into=m[0]*d[2]+m[2]*d[3];m=unit(m.map((v,j)=>v-slope[j]*into))
    p.setX(i,p.getX(i)+d[2]*k);p.setZ(i,p.getZ(i)+d[3]*k)}
   n.setXYZ(i,...m)}})}
function dentOther(power,o,h){
 if(o.golf){let c=cos(o.r),s=sin(o.r),X=h.x-o.x,Z=h.z-o.z;let at=[X*c-Z*s,X*s+Z*c],n=[-h.nx*c+h.nz*s,-h.nx*s-h.nz*c]
  return dent(power,{at,n,flat:h.flat,nx:-h.nx,nz:-h.nz,golf:[o.x,o.z,o.r],sides:Math.abs(n[0])>.75&&[Math.max(-1.96,at[1]-.6),Math.min(1.96,at[1]+.6)]})} // the Golf, left standing somewhere
 if(!o.matrix||o.kind==='sixty60')return
 let e=o.matrix,[W,L]=FLEET[o.kind].half,own=(x,z)=>[x*e[0]+z*e[2],x*e[8]+z*e[10]],[x,z]=own(h.x-e[12],h.z-e[14]),[nx,nz]=own(-h.nx,-h.nz)
 if(Math.abs(nz)>Math.abs(nx))z=-Math.sign(nz)*L;else x=-Math.sign(nx)*W
 x=clamp(x,-W,W);z=clamp(z,-L,L)
 let amount=clamp((power-1.5)*(Math.abs(nx)>Math.abs(nz)?.034:.027),.05,.32),size=q=>hypot(q[2],q[3]),list=o.dents??=[[0,0,0,0],[0,0,0,0]],whole=broken(o.kind,list)
 let q=list.find(q=>size(q)&&hypot(q[0]-x,q[1]-z)<.7)||list.reduce((p,q)=>size(q)<size(p)?q:p),more=size(q)&&hypot(q[0]-x,q[1]-z)<.7
 if(!more)q.fill(0)
 let share=amount/(amount+size(q)),cabin=Math.abs(z)<L*.55?.2:.3,was=Math.abs(q[2]) // people sit beside the doors
 q[0]+=(x-q[0])*share;q[1]+=(z-q[1])*share;q[2]=clamp(q[2]+nx*amount,-cabin,cabin);q[3]=clamp(q[3]+nz*amount,-.38,.38)
 if(was<=SHATTER&&Math.abs(q[2])>SHATTER&&o.kind!=='bus'){let k=hypot(e[8],e[10]);glassFalls(h,[e[8]/k,e[10]/k]);tinkle()} // the graphics card takes the window out, see fleetGlass
 broken(o.kind,list).forEach(({what,gone,at},i)=>{if(!gone||whole[i].gone)return
  let p=new T.Vector3(...at).applyMatrix4(m9.fromArray(e));if(what<2){shed(p,h,what?RED9:GLASS,14,.015,.06);tinkle()}else{let {stripe,cab,chrome}=FLEET[o.kind];shed(p,h,[stripe||cab&&!chrome?COLORS[5]:new T.Color(...o.paint)],1,.19,.2);shed(p,h,GLASS,6,.015,.05)}})
 if(o.kit)follow(o.kit,o.kind,list);if(o===CITY.garage.mine)follow(ours.trim,o.kind,list)}
function repair(){
 spin=scrape=kick=0;if(!dented)return;dented=false
 for(let w of windows)w.out=false;for(let m of [...mirrors,...headlamps])m.off=false;jet.position.copy(flame)
 wheels.forEach((w,i)=>{if(w.askew){w.askew=w.pivot.rotation.z=0;w.pivot.position.x=i%2?.7:-.7}})
 for(let {p,n,wear,gone,home,shift} of panels){if(home){p.array.set(home.p);n.array.set(home.n);shift.fill(0);p.needsUpdate=n.needsUpdate=true}gone?.fill(0);if(wear){wear.array.fill(0);wear.needsUpdate=true}}}
reset.addEventListener('click',repair)

// ---------------------------------------------------------------- sound
// The recorded knock is a quarter of a second long, so a crunch and falling glass made from noise go with it.
let hiss=null,rasp=null
function hissAt(at,long,loud,type,freq,q=1){
 let s=motorCtx.createBufferSource(),f=motorCtx.createBiquadFilter(),g=motorCtx.createGain();s.buffer=hiss;f.type=type;f.frequency.value=freq;f.Q.value=q
 g.gain.setValueAtTime(loud,at);g.gain.exponentialRampToValueAtTime(.0005,at+long);s.connect(f);f.connect(g);g.connect(CITY.mix('hit'));s.start(at,Math.random());s.stop(at+long)}
const canHear=()=>{
 if(!motorCtx||motorCtx.state!=='running')return false
 if(!hiss){hiss=motorCtx.createBuffer(1,motorCtx.sampleRate*2,motorCtx.sampleRate);let d=hiss.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 return true}
function noise(power){
 let set=motor9.value/65;if(!set)return // the slider for the car's sounds, 65 at first
 CITY.mix.duck(.5*clamp(power/16,0,1),.2);impactSound('car',power*1.3,pos);if(power>8)impactSound('land',power,pos)
 if(muted||!canHear())return
 let t=motorCtx.currentTime,k=clamp(power/20,.1,1),burst=(at,long,loud,...f)=>hissAt(at,long,loud*set,...f)
 burst(t,.18+.25*k,.55*k,'lowpass',240);burst(t,.12+.4*k,.3*k,'bandpass',1100,.8);burst(t+.03,.1+.3*k,.16*k,'bandpass',2600,3)
 if(power>7)for(let i=0;i<9*k+3;i++)burst(t+.06+Math.random()*.6*k,.04+Math.random()*.09,.1*k,'bandpass',4200+Math.random()*4500,14)}
function tinkle(){
 let set=motor9.value/65;if(!set||muted||!canHear())return;let t=motorCtx.currentTime+.02
 hissAt(t,.16,.3*set,'highpass',3200);for(let i=0;i<16;i++)hissAt(t+.05+Math.random()**2*.9,.03+Math.random()*.06,.09*set,'bandpass',5200+Math.random()*5500,18)}
function grind(){
 let loud=muted||paused||walk?0:.13*scrape*motor9.value/65;if(!rasp&&!loud||!canHear())return
 if(!rasp){let s=motorCtx.createBufferSource(),f=motorCtx.createBiquadFilter();rasp=motorCtx.createGain();rasp.gain.value=0;s.buffer=hiss;s.loop=true;f.type='bandpass';f.frequency.value=1700;f.Q.value=1.4;s.connect(f);f.connect(rasp);rasp.connect(CITY.mix('hit'));s.start()}
 rasp.gain.setTargetAtTime(loud,motorCtx.currentTime,.03)}

// ---------------------------------------------------------------- all of it together
function crash(power,h){
 quiet=.28;last=power;noise(power);scatter(power,h);smoke(power,h);strike(Math.round(power),h);if(ours===GOLF)dent(power,h);else dentOther(power*.8,CITY.garage.mine,{...h,nx:-h.nx,nz:-h.nz});if(h.car)dentOther(power,h.car,h)
 kick=clamp(power*.016,.03,.34)*(still?.2:1);kickT=0;kickRoll=h.at[0]>.2?-1:h.at[0]<-.2?1:Math.random()<.5?-1:1
 // the body dips towards what it hit
 ours.body.rotation.x+=clamp(h.n[1]*power*-.006,-.09,.09);ours.body.rotation.z+=clamp(h.n[0]*power*.006,-.09,.09);if(ours.bike)CITY.sixty60.struck(power)}
const jolt=k=>{if(kickT>.12){kick=k*(still?.2:1);kickT=0;kickRoll=Math.random()<.5?-1:1}} // over a bump
// once a frame, after the camera has been placed
function frame(dt){
 if(seen&&seen[2]===ours&&ours===GOLF&&hypot(pos.x-seen[0],pos.z-seen[1])>30)repair()
 seen=[pos.x,pos.z,ours]
 if(walk)scrape=0
 grind();if(scrape>.2&&rubbed&&Math.random()<dt*70*scrape)strike(3,rubbed)
 if(ours===GOLF&&scrape>.2&&rubbed?.sides)scuff(scrape,rubbed,dt)
 scrape=Math.max(0,scrape-dt*7);fly(dt);drift(dt)
 if(kickT<.8){kickT+=dt
  if(!walk){let k=kick*Math.exp(-kickT*6.5);cam.position.y+=k*.8*sin(kickT*47);cam.position.x+=k*.5*sin(kickT*39);cam.position.z+=k*.5*cos(kickT*35);cam.rotateZ(kickRoll*k*.16*cos(kickT*24))}}}
// the middle of the glass of lamp i of the Golf, also when it is pushed in, or null once it is broken: for city/headlights.js
const lampAt=i=>headlamps[i].off?null:[0,1,2].map(k=>lens.p.array[3*headlamps[i].list[0]+k])
CITY.crash={lampAt,dent,held,jolt,dentOther,pushedIn,lost:broken,follow,depth:()=>worst(pos.x,pos.z,a)?.depth||0,slide,turning,frame,repair,get spin(){return spin},get dented(){return dented},get broken(){return {windows:windows.filter(w=>w.out).length,mirrors:mirrors.filter(m=>m.off).length,lamps:headlamps.filter(m=>m.off).length,wheels:wheels.filter(w=>w.askew).length}}}
}
