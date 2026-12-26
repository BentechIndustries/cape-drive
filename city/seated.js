// People in the cars near by. From far off they are a few plain shapes in the mesh of the car (fleetCar in index.html). Close
// to the camera the same bodies as in the street take their place, dressed by someone() of city/riders.js, which goes by the
// number in run[3]. Whoever is pulled out or gets out is that same person (take), so nothing changes in front of the player.
CITY.seated=(()=>{
const V3=T.Vector3
// how near the camera, and how many at most. Everybody in the nearest car is drawn whatever the number.
const LIMITS={low:[8,5],standard:[14,14],high:[20,26]},MORE=2 // metres further off before they go again
const LEFT=9 // room that is kept free in the crowd
const sitters=new Map() // car: {seat number: person}
const m=new T.Matrix4(),turn=new T.Quaternion(),to=new V3(),pole=new V3(),up=new V3(0,1,0)
// Where they sit in each kind of car, by number, in the car's own space: 0 or 12 the driver, 1 up the passengers of a minibus
const places={}
function seats(kind){
 if(places[kind])return places[kind]
 let d=FLEET[kind],W=Math.max(...d.side.map(q=>q[1])),X=W*.42,Z=d.cowl+(d.stripe||d.cab&&!d.posts.length?1:1.18),rail=through(d.rail),list=new Map()
 // hips on the seat, or lower where the head would touch the roof
 let add=(n,x,z,drive)=>list.set(n,{x,z:z+.1,hip:Math.min(d.belt-.42+.13,rail(z+.15)+d.crown-.95-.02),drive}),floor=d.side[0][0]+.2
 add(d.stripe?12:0,X,Z,true);add(1,-X,Z)
 if(d.stripe){let rows=[-.1,.7,1.48,2.16],all=rows.flatMap((z,i)=>(i<3?[-.53,0,.53]:[-.57,-.19,.19,.57]).map(x=>[x,z]));[3,8,10,0,5,12,7,2,9,6].forEach((k,i)=>add(i+2,...all[k]))}
 return places[kind]={list,floor,wheel:[X,d.belt+.04,d.cowl+.73],driver:d.stripe?12:0}}

// The pose is made in the car's own space, nose towards -z, and then goes wherever the car is, tilted as it is
function sit(h,o,seat){
 let S9=seats(o.kind),p=S9.list.get(seat);h.x=h.z=0;h.r=PI;h.rest='seat';restPose(h)
 let {q,body:B}=h,k=h.scale,drop=p.hip-q[0].y,A=B?B.upper*k:.28,E=B?B.fore*k:.25
 for(let v of q){v.x+=p.x;v.y+=drop;v.z+=p.z}
 // feet on the floor, further forward where the seat is low
 for(let n of [0,1]){let knee=q[n?7:4],foot=q[n?8:5],l=knee.distanceTo(foot),down=Math.min(l*.97,Math.max(.12,knee.y-S9.floor-.07));foot.set(knee.x,knee.y-down,knee.z-Math.sqrt(l*l-down*down))}
 if(p.drive){let [X,Y,Z]=S9.wheel;for(let n of [0,1]){to.set(X+(n?-.165:.165),Y,Z);CITY.combat.reach(q,n?12:9,to.clone(),pole.set(n?-.5:.5,-1,0).clone(),A,E)}}
 m.fromArray(o.matrix);turn.setFromRotationMatrix(m);h.r=o.r
 for(let v of q)v.applyMatrix4(m)
 h.x=(q[0].x+q[1].x)/2;h.z=(q[0].z+q[1].z)/2;h.yaw=o.r;let low=gnd(h.x,h.z);for(let v of q)v.y-=low
 h.face.premultiply(turn);h.drop=2}

const crowd=o=>{let {n,id}=CITY.riders.load(o),list=[],S9=seats(o.kind);if(o.run[3]>0)list.push(S9.driver);for(let i=1;i<=n;i++)list.push(i);return {list,id}}
const guards=o=>CITY.patrol?.of(o)?.crew // the two in the bakkie or the police car
function person_(o,seat,id){
 let all=sitters.get(o);if(!all)sitters.set(o,all={});let h=all[seat];if(h)return h
 if(guards(o)){let c=guards(o)[seat?1:0];h={...c,q:Array.from({length:15},()=>new V3()),face:new T.Quaternion(),feet2:[new T.Quaternion(),new T.Quaternion()],body:null,brawl:null,rag:null,hit:null,manner:null,climb:null,up:undefined,lift:undefined,fists:0}}
 else h=CITY.riders.someone(o,seat,id)
 return all[seat]=h}
// Somebody gets out: the person that was drawn there, if there was one
function take(o,seat){
 let all=sitters.get(o),h=all?.[seat];if(!h)return null
 delete all[seat];h.rest=null;h.flat=false;h.drop=0;h.yaw=h.px=undefined;return h}

const near=[]
function draw(dt){
 if(!folk.ready||mall?.on)return
 let [reach,most]=LIMITS[quality]||LIMITS.standard,{x,z}=cam.position;near.length=0
 for(let list of [nearbyCars,CITY.taxis.waiting,CITY.garage.cars])for(let o of list){
  if(o.kind==='bus'||o.kind==='sixty60'||!o.matrix||!o.run?.[3]||o.active===false||o.gone)continue
  let d=Math.max(0,hypot(o.x-x,o.z-z)-FLEET[o.kind].half[1]);if(d<reach+(o.seated?MORE:0)&&!near.some(q=>q[1]===o))near.push([d-(o.seated?1:0),o])}
 near.sort((p,q)=>p[0]-q[0]);let left=most,seen=new Set()
 for(let [,o] of near){
  let {list,id}=crowd(o);if(guards(o))list=[0,1]
  if(!list.length||seen.size&&list.length>left||folkCount+list.length>FOLK_MAX-LEFT)continue
  left-=list.length;seen.add(o);o.seated=true
  for(let seat of list){if(!seats(o.kind).list.has(seat))continue;let h=person_(o,seat,id);h.step+=dt;sit(h,o,seat);drawWalker(h)}}
 for(let [o] of sitters)if(!seen.has(o)){o.seated=false;if(o.gone||hypot(o.x-x,o.z-z)>120)sitters.delete(o)}}
// a car that the player takes over is another record from then on
function move(from,o){let all=sitters.get(from);if(all){sitters.delete(from);sitters.set(o,all);o.seated=from.seated}}
return {draw,take,move,seats,sitters}})()
