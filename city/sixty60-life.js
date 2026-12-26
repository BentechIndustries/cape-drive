// What the riders of the Sixty60 bikes (city/sixty60.js) do. They lean into bends and put a foot down when they stand. Every
// now and then one near the player pulls over, takes the bag to a door or a gate, waits there and comes back. And a bike that is hit by the player's car goes
// over, and its rider with it.
//
// city/traffic.js asks here for these bikes only: plan() for how far one may go before it moves, and move() for how far it is
// from the middle of its lane while it pulls over, which is o.aside, more than 0 to the left, where the kerb is.
//
// o.round.phase: 'ride', 'in' (on the way to the kerb), 'stand', 'out' (back into the lane).
Object.assign(CITY.sixty60,(()=>{
const {SEAT,TEAL}=CITY.sixty60,V3=T.Vector3
const NEAR=110,MOST=2 // how close to the player they stop for somebody, in metres, and how many at the same time
const REST=[25,70],WAIT=[4,8] // seconds between two orders, and at the door
const ROOM=1.85 // so far out of its lane that even a bus gets past
const DOOR=[3,9] // metres from the bike to where the walk ends
const CLOSE={low:[12,1],standard:[20,3],high:[28,4]} // how near the camera the rider is a real body, and how many at most
const LIES=40 // seconds before a bike that lies in the road is taken away
const from=([a,b])=>a+Math.random()*(b-a),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const me=()=>walk?person:pos,far=o=>hypot(o.x-me().x,o.z-me().z),off=l=>h=>{let i=l.indexOf(h);if(i>=0)l.splice(i,1)}
const leave=off(people),W=FLEET.sixty60.half[0]

// ---------------------------------------------------------------- the rider, close up
const PLACE=50 // their place in `folk`: the body with the long sleeves, for the jacket under the vest
folkLoading?.then(()=>{if(folk[20])CITY.guards.reworded(PLACE,3,TEAL,['SIXTY','60'],'#ffffff')}) // now, so that prepare() makes the materials ready too
const show=o=>{o.frustumCulled=false;o.visible=o.userData.solid=false;o.traverse(q=>{q.castShadow=true});S.add(o);handheld.push(o);return o}
const helmets=[],bags=[]
function helmet(){
 let g=new T.Group(),shell=new T.SphereGeometry(1,24,16).scale(.137,.15,.166),p=[],ix=[]
 for(let i=0;i<=16;i++)for(let j=0;j<=6;j++){let t=(i/8-1)*1.2,y=j/3-1,q=Math.sqrt(1-(y*.45+.03)**2);p.push(.141*q*sin(t),.15*(y*.45+.03),.171*q*cos(t));if(i&&j){let a=i*7+j;ix.push(a,a-7,a-1,a-1,a-7,a-8)}}
 let v=new T.BufferGeometry();v.setAttribute('position',new T.Float32BufferAttribute(p,3));v.setIndex(ix);v.computeVertexNormals()
 g.add(new T.Mesh(shell,new T.MeshPhysicalMaterial({color:TEAL,roughness:.3,clearcoat:.8,envMap:env})),new T.Mesh(v,new T.MeshStandardMaterial({color:0x0b0d0f,roughness:.08,envMap:env,envMapIntensity:1.4,side:T.DoubleSide})))
 return show(g)}
// the paper bag with the groceries, whose handles are at its own middle
function bag(){
 let g=new T.Group(),c=document.createElement('canvas');c.width=c.height=128;let q=c.getContext('2d');q.fillStyle='#b88a58';q.fillRect(0,0,128,128);q.fillStyle='#0b5f78';q.textAlign='center';q.font='900 32px Arial';q.fillText('Sixty60',64,74,112)
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 let body=new T.Mesh(new T.BoxGeometry(.3,.32,.17),new T.MeshStandardMaterial({map,roughness:.8}));body.position.y=-.25;g.add(body)
 for(let z of [-.05,.05]){let h=new T.Mesh(new T.TorusGeometry(.055,.006,5,12,PI),new T.MeshStandardMaterial({color:0xa87a4a,roughness:.8}));h.position.set(0,-.09,z);h.scale.y=1.5;g.add(h)}
 return show(g)}
const next=(list,make)=>list.find(o=>!o.visible)||(list.push(make()),list.at(-1))
const at3=new V3()
const gear={hold(h){
 let up=CITY.armed.feet(h),o=next(helmets,helmet)
 o.quaternion.copy(fRot[2]);o.scale.setScalar(h.scale);o.position.copy(h.q[2]).add(at3.set(0,-.03,.012).multiplyScalar(h.scale).applyQuaternion(fRot[2]));o.position.y+=up;o.visible=true
 if(!h.bag||h.rag||h.brawl)return
 o=next(bags,bag);o.position.copy(h.q[11]);o.position.y+=up-.07;o.position.x+=.03*sin(h.r);o.position.z+=.03*cos(h.r);o.rotation.set(0,h.r+PI/2,0);o.visible=true}}
const body=o=>{
 let r=o.round??=fresh(),h=r.h;if(h)return h
 h=r.h=CITY.riders.someone(o,0,(o.pace*37)%1)
 Object.assign(h,{look:folk[PLACE]?PLACE:3,body:null,manner:gear,habits:{},speed:1.6})
 for(let [i,c] of [[1,0x1d1f23],[2,0x20262b],[3,0x15171a]])h.dye[i]=new T.Color(c)
 return h}
// The pose is made in the space of the bike, nose towards -z, and then goes wherever that is, tilted as it is
const m=new T.Matrix4(),turn=new T.Quaternion(),to=new V3(),pole=new V3(),tip=new T.Quaternion()
function ride(h,o){
 h.x=h.z=0;h.r=PI;h.rest='seat';restPose(h)
 let {q,body:B,scale:k}=h,reach=CITY.combat.reach,R=B?B.q:FOLK_BASE,len=(i,j)=>R[i].distanceTo(R[j])*k,down=o.round.foot||0
 to.set(SEAT.hip[0],SEAT.hip[1],SEAT.hip[2]).sub(q[0]);for(let v of q)v.add(to)
 let spine=q[1].distanceTo(q[0]),lean=.27;to.set(0,spine*cos(lean),-spine*sin(lean)).add(q[0]).sub(q[1]);for(let i of [1,2,9,10,11,12,13,14])q[i].add(to)
 for(let n of [0,1]){
  let s=n?-1:1,j=n?6:3,[x,y,z]=SEAT.foot,t=n?down:0 // the left foot goes to the ground
  reach(q,j,to.set(s*(x+.14*t),y+.06-(y-.04)*t,z+.02-.1*t).clone(),pole.set(s*.25,.6,-1).clone(),len(j,j+1),len(j+1,j+2))
  j=n?12:9;[x,y,z]=SEAT.hand;reach(q,j,to.set(s*x,y+.03,z+.05).clone(),pole.set(s*.7,-.45,.5).clone(),B?B.upper*k:.28,B?B.fore*k:.25)}
 m.fromArray(o.matrix);turn.setFromRotationMatrix(m);h.r=o.r;for(let v of q)v.applyMatrix4(m)
 h.x=(q[0].x+q[1].x)/2;h.z=(q[0].z+q[1].z)/2;h.yaw=o.r;let low=gnd(h.x,h.z);for(let v of q)v.y-=low
 h.face.premultiply(turn);h.drop=2;h.fists=1}
// The shade where a tyre meets the road. Tyres are too thin for the shadow of the sun, and without this the bike seems to hover.
const treads=new T.InstancedMesh(contactGeo,Object.assign(contacts.material.clone(),{opacity:.95}),32),lies=new T.Matrix4(),across=new V3(),over=new V3(),along=new V3()
treads.frustumCulled=false;treads.count=0;treads.visible=false;S.add(treads)
function tread(o){
 let m=o.matrix;along.set(m[8],m[9],m[10]);across.set(m[10],0,-m[8]).normalize();over.crossVectors(along,across) // on the slope of the road, also when the bike leans
 for(let a of FLEET.sixty60.axles)if(treads.count<32)treads.setMatrixAt(treads.count++,lies.makeBasis(across,over,along).scale(to.set(.45,1,.95)).setPosition(m[12]+m[8]*a+over.x*.015,m[13]+m[9]*a+.015,m[14]+m[10]*a))}
const shown=new Set()
function draw(){
 treads.count=0;treads.visible=false;if(!folk.ready||mall?.on)return
 let [reach,most]=CLOSE[quality]||CLOSE.standard,{x,z}=cam.position,near=[]
 let {cars,left}=CITY.garage // the one the player rides, and those they left
 for(let o of [...nearbyCars,...cars,...left])if(o.kind==='sixty60'&&o.matrix&&!o.gone){let d=hypot(o.x-x,o.z-z);if(d<45&&!o.roll&&o.matrix[5]>.6)tread(o);if(o.run[3]>0&&d<reach+(o.seated?2:0))near.push([d,o])}
 if(treads.count){treads.visible=true;treads.instanceMatrix.needsUpdate=true}
 near.sort((p,q)=>p[0]-q[0]);near.length=Math.min(near.length,most)
 for(let o of shown)if(!near.some(q=>q[1]===o)){o.seated=false;shown.delete(o)}
 for(let [,o] of near){if(folkCount>=FOLK_MAX-6){o.seated=false;continue}let h=body(o);ride(h,o);drawWalker(h);o.seated=true;shown.add(o)}}
// off the bike and onto their feet
function dismount(o){
 let h=body(o);o.seated=false;shown.delete(o);Object.assign(h,{rest:null,flat:false,drop:0,fists:0,yaw:undefined,px:undefined});o.round.load=o.run[3]||o.round.load;o.run[3]=0;return h}

// ---------------------------------------------------------------- an order to deliver
const fresh=()=>({phase:'ride',rest:from([3,30]),look:0}),busy=new Set()
const clear=(l,a,b)=>a>=0&&b<=l.total&&!l.zones.some(z=>b>z.a&&a<z.b)&&!(l.rails&&b>l.rails-8&&a<l.rails+8)
const curve=(q,s)=>q.aside*(s<q.at?smooth((s-q.start)/(q.at-.6-q.start)):1-smooth((s-q.at-.6)/9))
const beside=(p,left)=>[p.x+left*cos(p.r),p.z-left*sin(p.r)]
// How far to the left of its lane it can stand at s, with the way there and back free of posts, trees and parked cars. 0 where there is no room
function berth(o,l,s,start){
 let room=l.e.o.w/2-CITY.traffic.locate(l,s).off-W
 for(let more of [-.1,.5,1.1]){ // on the pavement, if need be
  let q={at:s,start,aside:room+more};if(q.aside<ROOM)continue
  let ok=true;for(let d=start-s;ok&&d<=9;d+=1.2){let p=CITY.traffic.locate(l,clamp(s+d,0,l.total));ok=!circleHit(...beside(p,curve(q,s+d)),.5)}
  if(ok)return q.aside}
 return 0}
// The door or the gate straight across the pavement: the last free spot in front of a wall. Null where there is none within reach.
function doorAt(p,aside){
 let last=null,kerb=beside(p,aside+W+.35),y=gnd(...kerb)
 for(let d=aside+W+.35;d<aside+DOOR[1];d+=.25){
  let [x,z]=beside(p,d);if(circleHit(x,z,.32)||houseAt(x,z))return last&&d-aside>DOOR[0]&&clearPath(...kerb,...last,.25)===1?{kerb,door:last}:null
  if(Math.abs(gnd(x,z)-y)>.7||d>aside+2&&roadAt(x,z)[0]<.2)return null
  last=[x,z]}
 return null}
function look(o,r){
 let l=o.on,least=o.speed*o.speed/6+8;if(l.from||o.file||l.e.o.deck||o.up>.3)return
 for(let on=least;on<least+30;on+=2.5){
  let s=o.s+on;if(!clear(l,s-4,s+10)||(l.stops||[]).some(q=>Math.abs(q.s-s)<14))continue
  let start=Math.max(s-11,o.s),aside=berth(o,l,s,start);if(!aside)continue
  let way=doorAt(CITY.traffic.locate(l,s),aside);if(!way)continue
  Object.assign(r,way,{phase:'in',at:s,start,aside,lane:l,t:0,step:0,wait:from(WAIT)});busy.add(o);return}}
function send(h,[x,z]){let d=hypot(x-h.x,z-h.z);Object.assign(h,{path:[[h.x,h.z],d>.3?[x,z]:[h.x+.31,h.z]],leg:0,along:0,dir:1,idle:false,goal9:[x,z]})}
const there=(h,t)=>hypot(h.goal9[0]-h.x,h.goal9[1]-h.z)<.35||t>14 // or somebody has stood in the way for long
function deliver(o,r,dt){
 r.t+=dt;let {h}=r
 if(r.step===0){if(r.t<.7)return
  h=dismount(o);let [x,z]=r.kerb;Object.assign(h,{x,z,r:o.r+PI/2,homeX:x,homeZ:z,homeLeg:0,bag:true});send(h,r.door);people.push(h);pose(h);r.step=1;r.t=0;return}
 if(r.step<4&&!people.includes(h))r.step=9
 if(r.step===9){if(far(o)>70&&!o.seen)CITY.traffic.remove(o);return} // gone for good: the bike stays where it is until nobody looks
 if(h.rag||h.brawl||h.hit){r.hurt=true;r.t=0;h.bag=false;return}
 if(r.hurt){r.hurt=false;if(hypot(h.x-r.kerb[0],h.z-r.kerb[1])>14||clearPath(h.x,h.z,...r.kerb,.2)<1){thrown.add(h);r.h=null;r.step=9;return}
  r.step=3;r.t=0;h.manner=gear;send(h,r.kerb);return}
 if(r.step===1&&there(h,r.t)){r.step=2;r.t=0;h.idle=true;h.homeX=h.x;h.homeZ=h.z}
 else if(r.step===2){h.r=o.r+PI/2;if(r.t>r.wait*.6)h.bag=false;if(r.t>r.wait){send(h,r.kerb);r.step=3;r.t=0}}
 else if(r.step===3&&there(h,r.t)){leave(h);o.run[3]=r.load;r.step=4;r.t=0}
 else if(r.step===4&&r.t>.9){r.phase='out';r.t=0}}
// Room to go back into the lane: nobody just behind, on it or in the player's car
function gapFor(o){
 let l=o.on,u=sin(o.r),w=cos(o.r),on=(pos.x-o.x)*u+(pos.z-o.z)*w
 return !l.cars.some(c=>c!==o&&c.s>o.s-6-c.speed*1.8&&c.s<o.s+5&&Math.abs(c.aside||0)<1)&&!(on>-22&&on<5&&Math.abs((pos.x-o.x)*w-(pos.z-o.z)*u)<6&&!walk&&Math.abs(v)>1)}
function plan(o,dt){
 let r=o.round??=fresh(),stop=o.speed<.4;r.foot=clamp((r.foot||0)+(stop?dt/.35:-dt/.3),0,1)
 if(r.phase==='ride'){r.rest-=dt;if(r.rest<0&&busy.size<MOST&&!o.temper&&!o.stop&&(r.look-=dt)<0){r.look=.4;if(far(o)<NEAR)look(o,r)}
  if(r.phase==='ride')return 1e3}
 if(o.on!==r.lane){finish(o);return 1e3}
 if(r.phase==='in'){let gap=Math.max(0,r.at-o.s);if(gap<.5&&stop||gap<3&&o.wait>1.5){r.phase='stand';r.t=0}return gap}
 if(r.phase==='stand'){o.wait=0;deliver(o,r,dt);return 0}
 if(o.s<r.at+1&&o.speed<1&&!gapFor(o)&&(r.t+=dt)<8){o.wait=0;return 0}
 if(o.s>r.at+10){o.aside=0;finish(o)}
 return 1e3}
function finish(o){let r=o.round;busy.delete(o);if(!r)return;if(r.h&&people.includes(r.h)&&!r.h.rag&&!r.h.brawl)leave(r.h);if(!(o.run[3]>0)&&r.load)o.run[3]=r.load;r.phase='ride';r.rest=from(REST)}
function move(o,went){let was=o.aside||0;o.aside=curve(o.round,o.s);return went>.001?clamp(Math.atan2(o.aside-was,went),-.4,.4):0}
// into the bend, or over on its stand. bend: how far it has just turned, to the left when more than 0
function tilt(o,bend,dt){let want=o.run[3]>0?clamp(o.speed*bend/Math.max(dt,.004)/9.81,-.45,.45)+.05*(o.round?.foot||0):.13;o.lean=(o.lean||0)+(want-(o.lean||0))*(1-Math.exp(-dt*5))}

// ---------------------------------------------------------------- knocked over
const fallen=[],thrown=new Set(),flat=new T.Matrix4(),ON=.27 // half the width of the box on the back, which it comes to lie on
// The player's car, about to stand at x, z and turned by angle: does it meet a bike?
function ram(x,z,angle){
 let c=cos(angle),s=sin(angle),[w,l]=ours.half,Vx=-s*v+c*sideways,Vz=-c*v-s*sideways
 for(let o of [...nearbyCars]){
  if(o.kind!=='sixty60'||!o.matrix||Math.abs(o.matrix[13]-ride.y)>1.6)continue
  let u=sin(o.r),k=cos(o.r),hit=[-1,-.5,0,.5,1].some(t=>{let X=o.x+t*u*.95-x,Z=o.z+t*k*.95-z;return Math.abs(X*c-Z*s)<w+.42&&Math.abs(X*s+Z*c)<l+.42})
  let rx=Vx-o.speed*u,rz=Vz-o.speed*k,power=hypot(rx,rz),dx=o.x-x,dz=o.z-z;if(!hit||power<2.6||rx*dx+rz*dz<=0)continue
  topple(o,Vx,Vz,power);v*=.88;sideways*=.88}}
function topple(o,Vx,Vz,power){
 let u=sin(o.r),k=cos(o.r),side=Math.sign(Vx*k-Vz*u)||1,on=o.run[3]>0,h=on?dismount(o):null,share=.55
 off(nearbyCars)(o);busy.delete(o);CITY.traffic.remove(o)
 fallen.push({kind:o.kind,paint:o.paint,tag:o.tag,run:[o.run[0],0,0,0],x:o.x,z:o.z,r:o.r,up:o.up,vx:Vx*share+o.speed*u*.4,vz:Vz*share+o.speed*k*.4,roll:(o.lean||0),side,drop:1.5+power*.25,spin:(Math.random()-.5)*Math.min(3,power*.35),t:0,matrix:new Float32Array(o.matrix)})
 impactSound('car',Math.min(5,2+power*.3),o)
 if(!h)return
 h.x=o.x;h.z=o.z;h.r=o.r;h.homeX=o.x+2.2*k;h.homeZ=o.z-2.2*u;h.idle=true;h.rest='seat';restPose(h);for(let p of h.q)p.y+=.35
 people.push(h);thrown.add(h);fling(h,Vx*.6+o.speed*u*.5,Vz*.6+o.speed*k*.5);h.rest=null;h.bag=false;CITY.police?.ranOver(h,power)}
// The player takes it. Whoever sits on it is pushed off, to the other side. A rider who is at a door with the groceries sees it go
function unseat(o){
 let r=o.round??=fresh(),i=fallen.indexOf(o);busy.delete(o);if(i>=0){fallen.splice(i,1);return} // one that lies in the road
 let fight=CITY.combat,{h}=r
 if(o.run[3]>0){
  let k=cos(o.r),u=sin(o.r),side=(person.x-o.x)*k-(person.z-o.z)*u>0?-1:1;h=dismount(o)
  h.x=o.x+side*.45*k;h.z=o.z-side*.45*u;h.r=o.r;h.homeX=o.x+2.2*side*k;h.homeZ=o.z-2.2*side*u;h.idle=true;h.rest='seat';restPose(h);for(let p of h.q)p.y+=.35
  people.push(h);let b=fight.involve(h,fight.willFight(h));fling(h,side*k*3,-side*u*3,null,'punch');h.rest=null;Object.assign(b,{rag:h.rag,act:'down',t:0,wait:.75,out:false})
 }else if(h&&people.includes(h)){h.idle=true;if(!h.brawl&&!h.rag)fight.involve(h,fight.willFight(h))}else h=null
 CITY.traffic.remove(o);if(!h)return
 r.h=null;h.bag=false;thrown.add(h);CITY.response?.hit(h);fight.alarm(h.x,h.z,false,0,h)}
function lie(o,dt){
 o.t+=dt;let speed=hypot(o.vx,o.vz),slow=Math.max(0,1-7*dt/(speed||1))
 if(speed>.05){let x=o.x+o.vx*dt,z=o.z+o.vz*dt;if(circleHit(x,z,.5))o.vx=o.vz=0;else{o.x=x;o.z=z}o.vx*=slow;o.vz*=slow;o.r+=o.spin*dt;o.spin*=slow}
 // pushed along by the car
 if(!walk&&Math.abs(v)>1&&Math.abs(ride.y-o.matrix[13])<1.6){let c=cos(a),s=sin(a),X=o.x-pos.x,Z=o.z-pos.z;if(Math.abs(X*c-Z*s)<ours.half[0]+.5&&Math.abs(X*s+Z*c)<ours.half[1]+.5&&(-s*X-c*Z)*v>0){o.vx=-s*v*1.05;o.vz=-c*v*1.05}}
 o.drop+=9*dt;let end=1.42;o.roll+=o.side*o.drop*dt;if(Math.abs(o.roll)>end){o.roll=o.side*end;o.drop=o.drop>2?-o.drop*.22:0}
 if(speed>.05||o.t<3){
  o.lift=ON*Math.abs(sin(o.roll));standFleet(o) // and then over on its side: to the left turns it round its own long axis
  flat.fromArray(o.matrix).multiply(m.makeRotationZ(o.roll)).toArray(o.matrix)}
 if(o.t>LIES)o.going=1-(o.t-LIES)/1.5
 return o.t<LIES+1.5&&far(o)<160}
function step(dt){
 for(let o of busy)if(o.gone||!vehicles.includes(o))finish(o)
 for(let i=fallen.length;i--;)if(!lie(fallen[i],dt))fallen.splice(i,1)
 for(let h of thrown)if(!people.includes(h))thrown.delete(h);else if(!h.brawl&&far(h)>90){thrown.delete(h);leave(h)}}
return {plan,move,tilt,draw,step,ram,unseat,fallen,busy}})())
