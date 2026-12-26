// Any car in the game can be driven: parked, or taken from whoever sits in it. pos, a, v and ride in index.html are always about
// the car the player drives, and `ours` says which kind that is. This file changes `ours`: it stands the Golf aside, puts
// another car in its place with a driver's seat of its own, and leaves cars behind where the player gets out for good.
//
// A driven car of the fleet is drawn like all the others (cars, which showFleet reads), from the record `mine`. Only what
// belongs to the driver is a model of its own: the player, the steering wheel, the dials and a dashboard.
// E: city/riders.js pulls people out, and this file gets the player in. With a minibus taxi a tap is to ride along
// (city/passenger.js) and holding is to hijack it. H on foot brings the player's own car to them, see call().
CITY.garage=(()=>{
const {hero}=onfoot,fight=CITY.combat,V3=T.Vector3
const REACH=1.25 // how far from the bodywork the player can stand
const HOLD=.35 // seconds E is held to hijack a minibus
const REACH_ROAD=400 // metres to a road that the Golf can come to
const KEPT=8 // cars left behind that stay where they are
// pull, fade, top, brakes, grip, lock, geared, mass, tone and loud as in GOLF of index.html. sway is less, because here the whole
// car leans and not only the body. pull and fade give each kind the 0 to 100 km/h of a real one, such as 10.7 seconds for a
// Hilux 2.8 and 12 for a Polo Vivo 1.4. Everything has a lower top speed than in real life, by as much as the Golf, which
// does 117 km/h here and 182 on the road. So nothing keeps up with the player's own car, except the one supercar of
// city/supercar.js, which leaves it behind even on nitro. slick is its share of the air resistance of the others, and shifts and
// full are the speeds in m/s at which its gears change and run out. alarm: it always has one
const DRIVES={
 hatch:{name:'hatchback',pull:5.8,fade:.04,top:34,brakes:.95,grip:.95,lock:1,sway:.6,geared:.97,mass:980,tone:1.04,loud:.85},
 city:{name:'city car',pull:5.9,fade:.063,top:31,brakes:.95,grip:.93,lock:1.12,sway:.7,geared:.9,mass:800,tone:1.16,loud:.8},
 sedan:{name:'sedan',pull:6.6,fade:.055,top:35,brakes:1,grip:.97,lock:1.02,sway:.6,geared:1.06,mass:1300,tone:.93,loud:.75},
 suv:{name:'SUV',pull:6.1,fade:.045,top:34,brakes:.92,grip:.9,lock:1,sway:.95,geared:1,mass:1500,tone:.88,loud:.8},
 bakkie:{name:'bakkie',pull:7.1,fade:.075,top:34,brakes:.82,grip:.84,lock:1.05,sway:1.05,geared:.94,mass:1950,tone:.74,loud:1.1},
 halfton:{name:'small bakkie',pull:6.4,fade:.065,top:32,brakes:.86,grip:.84,lock:1,sway:.85,geared:.88,mass:1000,tone:.97,loud:1.05},
 taxi:{name:'minibus taxi',pull:5.8,fade:.065,top:30,brakes:.78,grip:.8,lock:1.12,sway:1.25,geared:.9,mass:2300,tone:.7,loud:1.15},
 sixty60:{name:'Sixty60 bike',pull:5.6,fade:.09,top:26,brakes:.85,grip:.95,lock:.6,sway:.8,geared:.78,mass:220,tone:1.38,loud:.8}, // the rest of it is in city/bike-ride.js
 supercar:{name:'supercar',pull:17,fade:.1,top:62.5,brakes:1.25,grip:1.25,lock:1.05,sway:.35,geared:1,mass:1770,tone:1,loud:.85,slick:.6,alarm:true,
  shifts:[0,14,22,30.5,39,47.5,56,Infinity],full:[1,14,22,30.5,39,47.5,56,64]}}
const IDLE=1,LIMIT=9.25 // thousands of turns a minute, of the supercar
const specs={}
const body=new T.Group(),seat=new T.Group() // what leans, and in it everything that is placed from the steering wheel
body.add(seat)
function spec(kind){
 if(specs[kind])return specs[kind]
 if(CITY[kind]?.saddle)return specs[kind]={kind,...DRIVES[kind],half:FLEET[kind].half,axles:FLEET[kind].axles,body,...CITY[kind].saddle()}
 let d=FLEET[kind],[W,L]=d.half,t=W-(d.flare||0)*.4-.115,[f,b]=d.axles,S9=Math.max(...d.side.map(q=>q[1])),tall=Math.max(...d.rail.map(q=>q[1]))
 let off=[S9*.42-.34,d.belt+.02-.875,d.cowl+.775],{EYE}=CITY.camera
 return specs[kind]={kind,...DRIVES[kind],half:[W,L],track:t,axles:d.axles,points:[[-t,f],[t,f],[-t,b],[t,b]].map(([x,z])=>({x,z})),
  boom:(L-1.96)*1.5+(tall-1.4)*.6,rise:(tall-1.4)*.75,front:[0,d.belt+.4,d.cowl-.25],back:[0,d.belt+.5,L+.05],
  hull:{side:W-.05,long:L-.04,floor:.2,bonnet:d.belt,roof:tall+.04,cab:[d.cowl+.1,d.cab||d.deck||L]},
  shade:new T.Matrix4().makeScale(W/.89,L/1.96,1),off,seat:new V3(EYE.x+off[0],EYE.y+off[1],EYE.z+off[2]),body,...CITY[kind]?.cabin?.()||{trim:trim(d,S9,CITY.doors.plan(kind,-1).z1)}}}

// ---------------------------------------------------------------- the driver's seat
const BLACK=0x1c1e21,SOFT=0x2c2e32,GREY=0x43464b
const slab=(k,c,w,h,d,r,x,y,z,rx=0,both=false)=>k.solid('cloth',c,block3(w,h,d,r),x,y,z,rx,0,0,both)
// the dashboard and the doors of one kind, in the space of the car. z1: how far back its front doors go
function trim(d,W,z1){
 let k=kit(),door=kit(),wide=through(d.side),{belt,cowl}=d,low=d.side[0][0],w=2*wide(belt)*.93-.12,X=W*.42,face=cowl+.36
 slab(k,BLACK,w,.05,.31,.02,0,belt-.005,cowl+.225);slab(k,SOFT,w-.02,.2,.05,.02,0,belt-.1,face-.005,-.08);slab(k,BLACK,w-.04,.24,.05,.02,0,belt-.31,face-.05,.2)
 // vents, a radio and the lid in front of the passenger
 for(let [x,q] of [[X-.36,.12],[-(X-.36),.12],[w/2-.09,.1],[-w/2+.09,.1]]){slab(k,0x08090a,q,.055,.012,.005,x,belt-.055,face+.024,-.08);for(let i of [-1,0,1])slab(k,GREY,q-.014,.005,.012,.002,x,belt-.055+i*.014,face+.03,.35)}
 slab(k,0x08090a,.19,.06,.012,.004,0,belt-.13,face+.03,-.08);for(let s of [-1,1])k.solid('trim',GREY,new T.CylinderGeometry(.012,.013,.022,18),s*.075,belt-.13,face+.04,PI/2)
 k.ribbon('trim',0x050506,[[-X+.2,-.19],[-X+.2,-.09],[-X-.17,-.09],[-X-.17,-.19],[-X+.2,-.19]].map(([x,y])=>({p:[x,belt+y,face+.022-(y+.1)*.08],n:[0,0,1]})),.004,{both:false})
 // the inside of the front doors, a row of short pieces that follow the side of the car
 let bend=z=>1-(z<0?.06:.045)*Math.abs(z/d.half[1])**3,end=cowl+1.55
 for(let [from,to,on] of [[cowl+.3,Math.min(z1,end),door],[z1,end,k]])for(let n=Math.round((to-from)/.25),i=0;i<n;i++){let l=(to-from)/n,z=from+(i+.5)*l,x=wide(belt-.2)*bend(z)-.075;l+=on===door&&i===n-1?0:.02
  slab(on,SOFT,.03,belt-low-.2,l,.008,x,(belt+low)/2+.06,z,0,on===k);slab(on,BLACK,.05,.04,l,.012,x-.004,belt-.03,z,0,on===k)}
 {let z=cowl+1.0,x=wide(belt-.2)*bend(z)-.115;slab(door,BLACK,.07,.045,.42,.02,x,belt-.22,z);door.solid('metal',0xb9bdc0,block3(.012,.024,.09,.005),x+.02,belt-.1,z-.3)}
 let g=new T.Group();k.build(g,carMats,door);g.traverse(o=>{o.castShadow=false;if(o.isMesh)o.geometry=finer(o.geometry,()=>.08,belt)});return g} // fine enough to bend with the doors
// Under the dials, the pedals and the gear lever's gaiter. Placed as in the Golf.
const around=new T.Group();seat.add(around)
{let k=kit();slab(k,BLACK,.43,.03,.2,.014,.34,.93,-.475);for(let s of [-1,1])slab(k,BLACK,.03,.15,.15,.013,.34+s*.2,.855,-.45,-.12)
 slab(k,BLACK,.4,.03,.1,.013,.34,.755,-.415);k.rod('trim',BLACK,[[.34,.86,-.1],[.34,.79,-.4]],.03)
 slab(k,BLACK,.17,.05,.36,.018,0,.6,-.17);k.solid('cloth',0x141516,new T.ConeGeometry(.055,.09,20),0,.665,-.2)
 for(let [x,w,h,y] of [[.235,.055,.05,.47],[.335,.06,.05,.47],[.44,.045,.12,.44]]){slab(k,0x0a0b0c,w,h,.014,.005,x,y,-.56,-.5);k.rod('trim',0x1d1f21,[[x,y,-.57],[x,y+.12,-.63]],.007)}
 k.build(around,carMats);around.traverse(o=>{o.castShadow=false})}
const column=helm.parent,{moving,room}=CITY.camera,rim=helm.children.filter(o=>o.isMesh)
// a car with a steering wheel of its own has its own dials and pedals too, and no gear lever, see cabin() in city/supercar.js
function fit(){let {wheel}=ours;for(let o of [...rim,...moving,around])o.visible=!wheel;if(wheel)helm.add(wheel)}

// ---------------------------------------------------------------- the Golf, standing somewhere
const aside=new T.Group();aside.matrixAutoUpdate=false;aside.userData.solid=false;aside.visible=false;S.add(aside)
const still=column.clone(true);still.traverse(o=>{if(o.material===undefined)return;o.castShadow=false});hull.add(still);still.visible=false
const shade=new T.Mesh(shadow.geometry,shadow.material.clone());shade.matrixAutoUpdate=false;shade.frustumCulled=false;shade.visible=false;shade.userData.still=true;S.add(shade)
// ---------------------------------------------------------------- the player's own car
// The Golf, until the supercar has been parked in the garage of city/home-garage.js. Then that is the one a new game starts with, that H
// brings and that Reset goes back to, and the Golf waits in the garage. Parking the Golf there turns it round again. `own` marks the record
// of the supercar that belongs to the player.
const KEY='cape-drive-garage',SUPER='supercar'
let kept_=store9.read(KEY)||{}
let bought=kept_.supercar===true,favourite=bought&&kept_.car===SUPER?SUPER:'golf'
// The one on Strathmore Road is gone from when it is stolen until it is the player's own. Then another stands there, in the next of these
// colours. `sold` counts them. A stolen one that is left behind for good goes back there, as before
const PAINTS=[FLEET[SUPER].colour,0x2f8f3a,0x1f5fc4,0xf2c21b,0x7a3fb0,0xe9e7e0,0xb3121d,0x23b5a8,0x2a2c30]
let sold=bought?Math.max(1,kept_.sold|0):0
const paintOf=n=>new T.Color(PAINTS[n%PAINTS.length]).toArray()
const isOwn=()=>favourite==='golf'?ours===GOLF:!!mine?.own
const ownCar=()=>favourite==='golf'?golf:left.find(o=>o.own) // where it stands, or nothing while it is `ours`
const ownName=()=>favourite==='golf'?'Golf':DRIVES[SUPER].name

let golf=null // where it stands, or null while the player drives it
let mine=null // the car of the fleet that the player drives
const cars=[],left=[],taken=[] // to draw; left behind; and the parked cars that are gone because the player took them
let roll=0,moves=0,boarding=false
const turned=r=>Math.atan2(sin(r),cos(r))
const edges=(o,lo)=>{ // the outline of a car for collisions, with the corners rounded off
 let [W,L]=o.half||FLEET[o.kind].half,s=sin(o.r),b=cos(o.r),w=W-.24,l=L-.24,p=[[-W,-l],[-W,l],[-w,L],[w,L],[W,l],[W,-l],[w,-L],[-w,-L],[-W,-l]].map(([a,f])=>[o.x+f*s+a*b,o.z+f*b-a*s]),up=lo-gnd(o.x,o.z)>1
 o.edges=[];for(let i=1;i<p.length;i++){let e=up?solid(...p[i-1],...p[i],0,false,false,lo,lo+1.4):solid(...p[i-1],...p[i],0,false);e.car=o;o.edges.push(e)}}
const lift=o=>{for(let e of o.edges||[])offGrid(e);o.edges=[]}
function standGolf(){
 car.updateMatrix();aside.matrix.multiplyMatrices(rig.matrix,car.matrix);aside.matrixWorldNeedsUpdate=true
 hull.rotation.set(0,0,0);for(let {pivot} of wheels)aside.add(pivot);aside.add(hull);aside.visible=true;still.visible=true;plainDash.visible=true;room.visible=false
 shade.matrix.copy(shadow.matrix);shade.matrixWorldNeedsUpdate=true;shade.visible=true
 lamps.forEach(o=>o.material.emissive.setHex(0))
 golf={golf:true,kind:'golf',name:'Golf',x:pos.x,z:pos.z,r:a,y:ride.y,half:GOLF.half};edges(golf,ride.y)
 seat.add(driver,column,...moving);car.add(body)}
function takeGolf(){ // it is `ours` again, where it stood
 lift(golf);car.add(hull);for(let {pivot} of wheels)car.add(pivot);hull.add(driver,column);room.add(...moving);car.remove(body)
 aside.visible=still.visible=shade.visible=false;ours=GOLF;fit()
 let g=golf;golf=null;put(g.x,g.z,g.r,g.y)}
function put(x,z,r,y){
 pos.set(x,0,z);a=turned(r);car.position.copy(pos);car.rotation.set(0,a,0);v=steer=steeringVelocity=sideways=slip=boost=0;gearNum=1
 setDown(y-gnd(x,z)>1?y:GROUNDED);ours.body.rotation.set(0,0,0);standCar(0)}

// Something can't get past a car the player left in the road, so it goes elsewhere. q: one of `blocks`, or null for the car
// they drive now. find: gives the place and the heading, or null if there is none, and is asked while the car itself is not in the way
function shift(q,find){
 if(q)lift(q)
 let at=find();if(!at){if(q)edges(q,q.y);return}
 let [x,z,r]=at,y=footing(x,z);if(!q){put(x,z,r+PI,y);onfoot.parkGolf();return}
 let turn=q.golf?r+PI-q.r:r-q.r,M=new T.Matrix4().makeTranslation(x,y,z).multiply(new T.Matrix4().makeRotationY(turn)).multiply(new T.Matrix4().makeTranslation(-q.x,-q.y,-q.z))
 q.x=x;q.z=z;q.r=turned(q.r+turn)
 if(q.golf){q.y=y;for(let o of [aside,shade]){o.matrix.premultiply(M);o.matrixWorldNeedsUpdate=true}}
 else{new T.Matrix4().fromArray(q.matrix).premultiply(M).toArray(q.matrix);q.s=++moves;onfoot.soften(q);if(q.kit){q.kit.matrix.fromArray(q.matrix);q.kit.matrixWorldNeedsUpdate=true}}
 edges(q,y)}

// ---------------------------------------------------------------- from one car to the next
// The car the player has now stays where it is
function park(){
 CITY.carjack.giveUp();CITY.bail?.stop()
 if(ours===GOLF){standGolf();return}
 let o=mine;mine=null;cars.length=0;pull(moversEntry);body.remove(ours.trim);if(ours.wheel)helm.remove(ours.wheel)
 o.run[0]%=100;o.run[1]=o.run[2]=0;o.level=undefined;o.parked=o.left=true;o.active=true;o.town=false;o.matrix=Float32Array.from(o.matrix);edges(o,o.matrix[13]);standing.push(o);left.push(o)
 // the oldest go first, and rather those out of sight
 if(left.length>KEPT){let old=left.filter(q=>!q.own&&!q.kept&&q!==o),far=old.find(q=>hypot(q.x-pos.x,q.z-pos.z)>90)||old[0];if(far)drop(far)}}
const pull=e=>{let i=onfoot.movers.indexOf(e);if(i>=0)onfoot.movers.splice(i,1)}
function drop(o){lift(o);if(FLEET[o.kind].only)for(let q of taken)if(q.kind===o.kind)q.taken=false // it is back where it was parked
 if(o.kit)S.remove(o.kit);onfoot.soften(o);o.left=false;o.active=false;for(let list of [left,standing]){let i=list.indexOf(o);if(i>=0)list.splice(i,1)}}
const moversEntry={x:0,z:0,r:3,solids:()=>mine?onfoot.solidOf(mine):[]}
// a parked car that is there no longer
function away(o){o.active=false;o.taken=true;for(let e of o.edges)offGrid(e);onfoot.soften(o);taken.push(o);let i=CITY.taxis.waiting.indexOf(o);if(i>=0)CITY.taxis.waiting.splice(i,1)}
// What a car without a driver has against being taken, see city/breakin.js. A parked one is locked ('lock'). Where the people got out
// by themselves, such as armed response, the key is still in it ('key'), but it takes a moment to get in and start it. The player's own
// cars, and one they pulled the driver out of, go at once ('')
const guard=o=>o.golf||o.left||o.run?.[3]>0?'':CITY.patrol?.of(o)||o.stop&&!o.stop.hauled?'key':!o.stop&&!o.run?.[3]&&o.active!==false&&standing.includes(o)?'lock':''
// The player gets into a car that nobody sits at the wheel of. ready: they are in the seat, and its engine is running
function take(o,ready){
 if(!walk||mall?.on)return false
 let how=guard(o);if(how&&!ready){CITY.breakin.start(o,how);return true}
 if(!ready&&CITY.board?.approach(o))return true // to its door first
 if(o.golf){if(!golf)return false;park();takeGolf();return getIn()}
 if(!o.left&&!CITY.patrol?.of(o))CITY.guards?.stolen(o) // in front of a car guard
 let y=o.matrix[13],r=o.r,force=CITY.patrol?.of(o)?.rules,was={kind:o.kind,x:o.x,z:o.z,r,paint:o.paint,tag:o.tag,dents:o.dents,matrix:Float32Array.from(o.matrix),s:0,run:[0,0,0,Math.min(0,o.run?.[3]||0)],force:force?.id||o.force,kit:force?force.livery():o.kit,own:o.own,kept:o.kept}
 let stop=o.stop
 park()
 if(force)force.steal()
 else if(o.left){o.kit=null;drop(o)}
 else if(standing.includes(o))away(o)
 else if(o.kind==='sixty60')CITY.sixty60.unseat(o) // and whoever sits on it
 else if(!CITY.rank?.remove(o))CITY.traffic.remove(o)
 mine=was;dress();CITY.seated?.move(o,mine);put(was.x,was.z,r+PI,y)
 if(stop)CITY.riders.stolen(stop,mine);else if(was.run[3]<0)CITY.riders.stolen(null,mine)
 pose()
 if(how==='lock')broken(mine)
 return getIn(ready)}
// `mine` becomes the car that everything in index.html drives
function dress(){ours=spec(mine.kind);body.position.y=0;cars.push(mine);seat.position.set(...ours.off);body.add(ours.trim);CITY.crash?.follow(ours.trim,mine.kind,mine.dents);fit();onfoot.movers.push(moversEntry);roll=0;turns=3.8} // it roars once as it starts
function getIn(ready){boarding=true;enter();boarding=false;if(!ready)CITY.board?.getIn();best=null;show();return !walk}
// For the saved game (save9 in index.html): note() is what to remember of the cars, and resume() puts them back: the one the player
// drives, those they left somewhere, and the Golf where it stood.
const brief=o=>({kind:o.kind,x:o.x,z:o.z,r:o.r,y:o.matrix[13],paint:o.paint,tag:o.tag,force:o.force,own:o.own,kept:o.kept})
function note(){
 let q={left:left.map(brief)};if(golf)q.golf=[golf.x,golf.z,golf.r,golf.y]
 return mine?{...q,...brief(mine)}:{...q,kind:'golf'}}
const sound_=q=>!!DRIVES[q?.kind]&&Array.isArray(q.paint)&&q.paint.length===3&&q.paint.every(Number.isFinite)
function resume(q){
 if(!q||ours!==GOLF)return
 for(let o of Array.isArray(q.left)?q.left:[]){
  if(!sound_(o)||![o.x,o.z,o.r,o.y].every(Number.isFinite)||left.length>=3*KEPT)continue
  let own=o.own&&o.kind===SUPER;if(own&&(!bought||left.some(c=>c.own)))continue
  leaveCar({kind:o.kind,x:o.x,z:o.z,r:turned(o.r),paint:[...o.paint],tag:o.tag|0,force:o.force,own,kept:!!o.kept},o.y)}
 if(!sound_(q)||q.golf?.length!==4||!q.golf.every(Number.isFinite))return
 let at=[pos.x,pos.z,a,ride.y],on=walk;put(...q.golf);park()
 mine={kind:q.kind,x:at[0],z:at[1],r:at[2]-PI,paint:q.paint,tag:q.tag|0,matrix:new Float32Array(16),s:0,run:[0,0,0,0],force:q.force,own:bought&&q.own!==false&&q.kind===SUPER&&!left.some(c=>c.own),kept:!!q.kept,kit:CITY.patrol?.named(q.force)?.livery()}
 dress();put(...at);walk=on;pose()}
// The player stands with the Golf and nothing else, for resume() to begin from
function clear(){
 CITY.breakin?.stop(true);CITY.board?.stop()
 if(ours!==GOLF){let o=mine;park();drop(o);takeGolf()}
 for(let o of [...left])drop(o)}
// Start afresh: the Golf is all they have
function forget(){clear();favourite='golf';bought=false;sold=0;kept_={};store9.drop(KEY)
 for(let o of taken)o.taken=false;taken.length=0}

// ---------------------------------------------------------------- the player's own car, wherever they are
// H on foot: the Golf comes to the nearest road and hoots. In another car H does nothing. The button with the car on it puts
// the player at the wheel.
const HERE=25 // the Golf is not called from nearer than this
const BACK=150 // nearer than this the button puts the player into the Golf where it is parked
let flash=0
const golfFar=()=>{let g=ownCar()||pos;return hypot(g.x-person.x,g.z-person.z)}
// The free spot on a road nearest to x, z for a car of this size, `clear` metres off that point: at the kerb and off the
// lanes where that is not much further. Somebody on a raised road, at height y, gets one there. r: the way it faces
function roadside(x,z,y,half,clear){
 let on=deckAt(x,z,y),deck=on&&!on.s.fill&&on.h>1.5&&y-on.y<1.5?on.s.n:-1,spots=[],best=null
 let piece=(name,w,l,r,X,Z,way)=>{for(let to of way?[way]:[1,-1]){let h=to>0?r:r+PI,s=sin(h),c=cos(h);for(let [off,more] of [[w/2-half[0]-.2,0],[w/4,14]])for(let t=Math.min(3,l/2);t<=Math.max(l-3,l/2);t+=3){
  let u=X+t*sin(r)+off*c,v=Z+t*cos(r)-off*s,d=hypot(u-x,v-z);if(d<REACH_ROAD&&d>clear)spots.push([d+more,u,v,h,name])}}}
 if(deck>=0)for(let s of deckPieces[deck])piece(s.name,s.w,s.l,Math.atan2(s.dx,s.dz),s.x,s.z,1)
 else{
  let near=(X,Z,l)=>hypot(X-x,Z-z)<REACH_ROAD+l/2
  for(let [name,w,p] of R)if(name&&w>=5)each(p,(X,Z,l,r,A,B)=>{if(near(X,Z,l))piece(name,w,l,r,A,B,oneWayAt(X,Z,r))})
  for(let [name,w,p,way] of CITY.allStreets())if(name&&w>=5)each(p,(X,Z,l,r,A,B)=>{if(near(X,Z,l))piece(name,w,l,r,A,B,way?1:0)})}
 spots.sort((p,q)=>p[0]-q[0])
 for(let [d,u,v,r,name] of spots){
  if(best&&best.d<=d)break
  let h=GROUNDED,over=deckAt(u,v,deck<0?1e9:y+.1*hypot(u-x,v-z));if(deck<0){if(over&&!over.s.fill)continue}else if(over?.s.n===deck)h=over.y;else continue
  if(as(h,()=>fixedCarHit(u,v,r,half)||!roomAt(u,v,r))||CITY.trainHit?.(u,v,r)||vehicles.some(o=>hypot(o.x-u,o.z-v)<half[1]+FLEET[o.kind].half[1]+.6)||people.some(q=>hypot(q.x-u,q.z-v)<half[1]+.5))continue
  let e=d+(deck<0&&CITY.traffic.crosses(u,v,r,...half)?8:0);if(!best||e<best.d)best={d:e,x:u,z:v,r,y:h,name}}
 return best}
// `ours` is the player's own car again, with nobody in it, where it stood
function own(){CITY.board?.stop();if(isOwn()){CITY.carjack.cancel();CITY.bail?.stop();return}
 park();if(favourite==='golf')takeGolf();else takeSuper(ownCar()||keepSuper(pos.x,pos.z,a-PI))}
function takeSuper(o){let {x,z,r}=o,y=o.matrix[13];drop(o);mine={kind:SUPER,x,z,r,paint:o.paint,tag:o.tag,dents:o.dents,matrix:Float32Array.from(o.matrix),s:0,run:[0,0,0,0],own:true};dress();put(x,z,r+PI,y);pose()}
// the player's supercar, standing at x, z
function keepSuper(x,z,r){
 let q=kept_.paint,o={kind:SUPER,x,z,r:turned(r),paint:q?.length===3&&q.every(Number.isFinite)?[...q]:paintOf(0),tag:0,own:true}
 return leaveCar(o)}
// a car that the player left. y: its height, where that is not the ground, such as on a raised road
function leaveCar(o,y){
 Object.assign(o,{matrix:new Float32Array(16),s:++moves,run:[0,0,0,0],parked:true,left:true,active:true,town:false})
 standFleet(o);o.matrix=Float32Array.from(o.matrix);if(y-o.matrix[13]>1)o.matrix[13]=y
 if(o.force&&(o.kit=CITY.patrol?.named(o.force)?.livery())){o.kit.matrixAutoUpdate=false;o.kit.matrix.fromArray(o.matrix);o.kit.matrixWorldNeedsUpdate=true}
 edges(o,o.matrix[13]);standing.push(o);left.push(o);return o}
// Like fast travel, this repairs it
function mend(){CITY.crash?.repair();if(mine?.dents){mine.dents=undefined;CITY.crash?.follow(ours.trim,mine.kind)}}
function bring(x,z,r,y){put(x,z,r,y);mend()}
// The car that the player is in becomes their own one. False if it was that already, or can't be
function keep(){
 if(ours===GOLF?favourite==='golf':mine?.kind!==SUPER||isOwn())return false
 if(ours===GOLF)favourite='golf'
 else{
  if(!mine.own){ // one more is theirs, in place of the one they had
   let was=left.find(o=>o.own);if(was)drop(was)
   sold++;for(let i=taken.length;i--;)if(taken[i].kind===SUPER){taken[i].taken=false;taken.splice(i,1)}
   kept_.paint=[...mine.paint]}
  favourite=SUPER;bought=mine.own=true}
 remember();return true}
const remember=()=>store9.write(KEY,{supercar:bought,car:favourite,sold,paint:kept_.paint})
// Any other car that is parked in the garage is the player's to keep too: it stays wherever they leave it, and a new start finds it in
// the garage again if there is room. True if it wasn't kept before
function keepAny(){if(!mine||mine.own||mine.kept)return false;return mine.kept=true}
function fetchKept(){
 for(let o of left){if(!o.kept||CITY.homeGarage.holds(o.x,o.z))continue
  let at=CITY.homeGarage.free([...left.filter(q=>q!==o),...golf?[golf]:[],pos]);if(!at)return;shift(o,()=>at)}}
// The other one of the two waits in the garage. near: also when it stands within sight of the player
function stow(near=false){
 if(!bought||!CITY.homeGarage.free)return
 let q=favourite===SUPER?golf:left.find(o=>o.own),{free,...home}=CITY.homeGarage
 if(favourite===SUPER?!golf:mine?.own)return // the player is in it
 if(q&&(home.holds(q.x,q.z)||!near&&hypot(q.x-person.x,q.z-person.z)<90&&walk||!near&&hypot(q.x-pos.x,q.z-pos.z)<90))return
 let at=free([...left.filter(o=>o!==q),...golf&&golf!==q?[golf]:[],...near?[]:[pos]]);if(!at)return
 if(q)shift(q,()=>at);else keepSuper(...at)}
function begin(){let at=[pos.x,pos.z,a,ride.y],[x,z,r]=CITY.homeGarage.free([]);put(x,z,r+PI,GROUNDED);park();mine=null;takeSuper(keepSuper(at[0],at[1],at[2]-PI));put(...at);if(cityReady&&launching)clearStart();pose()}
function comeTo(){let p=roadside(person.x,person.z,hero.y,(ownCar()||ours).half||FLEET[SUPER].half,3.2);if(p)bring(p.x,p.z,p.r+PI,p.y);return p}
const heightOfOwn=()=>{let o=ownCar();return !o?ride.y:o.golf?o.y:o.matrix[13]}
function call(){
 if(paused||launching||mall?.mission||walk&&CITY.danger?.without('nothing to call your car with'))return
 if(mall?.on)return say('Your own car can’t come in here')
 if(!walk){
  if(isOwn())say('This is your own car')
  return} // the player stays in the car they are in
 if(CITY.passenger?.on||onfoot.carrier)return say('Get off first, then call your own car')
 if(golfFar()<HERE&&Math.abs(heightOfOwn()-hero.y)<6)return say('Your '+ownName()+' is right here')
 own();let p=comeTo();onfoot.parkGolf()
 if(!p)return say('No road near enough for your '+ownName()+'. It waits '+far(pos)+' away')
 flash=.9;say('Your '+ownName()+' is '+far(pos)+' away'+(p.name?' on '+p.name:''))}
// hoots twice, and the tail lights blink with it
function greet(dt){
 let was=flash;flash=Math.max(0,flash-dt);let lit=flash>.65||flash>0&&flash<.35;if(ours===GOLF)lamps.forEach(o=>o.material.emissive.setHex(lit?0xff1805:0));else mine.run[1]=lit?1.8:.05
 if(muted||!(was>.89||was>=.35&&flash<.35))return
 let s=horn.cloneNode();s.loop=false;s.volume=clamp(.5/(1+hypot(pos.x-cam.position.x,pos.z-cam.position.z)*.02),0,1);s.play().catch(()=>{});setTimeout(()=>s.pause(),150)}
// The button with the car on it, or a menu: straight to the wheel of their own car. It stays where it was parked if that is not far, or if no road is near
function golfAgain(){
 let away=golfFar()>BACK;own();if(away)comeTo()
 if(cityReady&&!launching&&CITY.ready&&!CITY.ready(pos.x,pos.z))coverJump(currentStreet||'')}
// Once a frame from poseCar. The model is one of many of its kind, so it leans as a whole, with everything in it.
const all=new T.Matrix4()
function pose(){
 ours.tilt?.(lastDt,mine);car.updateMatrix();body.updateMatrix();all.multiplyMatrices(rig.matrix,car.matrix).multiply(body.matrix)
 let R=FLEET[mine.kind].wheel,go=walk&&!CITY.bail?.rolling?0:v*lastDt,e=all.elements,m=mine.matrix
 if(hypot(m[12]-e[12],m[14]-e[14])>.004||Math.abs(m[0]-e[0])>.0005||Math.abs(m[13]-e[13])>.004){mine.s=++moves;m.set(e);if(mine.kit){mine.kit.matrix.copy(all);mine.kit.matrixWorldNeedsUpdate=true}}
 mine.x=pos.x;mine.z=pos.z;mine.r=turned(a-PI);mine.speed=0
 roll=((roll-go/R)%(2*PI)+2*PI)%(2*PI)
 mine.run[0]=100*(1+Math.round((clamp(steer,-.69,.69)+.7)/.01))+roll
 let lit=!walk||CITY.bail?.rolling,wail=siren>0&&siren%.7<.35
 mine.run[1]=flash>.65||flash>0&&flash<.35?1.8:!lit?0:ours.braking&&!walk?1.8:.05+.8*night;mine.run[2]=wail?9:lit?.6+11*night:0
 if(ours.full)turns+=(IDLE+(LIMIT-IDLE)*(walk?0:clamp(measured/ours.full[gearNum],(keys.w||keys.arrowup)&&!keys[' ']?.32:0,1))-turns)*(1-Math.exp(-lastDt*(shiftTime?30:measured<1&&turns>1.5?3:12)))
 moversEntry.x=pos.x;moversEntry.z=pos.z;moversEntry.r=ours.half[1]+.4}
let lastDt=0,turns=1
// The player starts again in their own car. travelled: they went somewhere else on the map, and what they left behind stays there.
// Whoever sits at the wheel of another car then arrives in that one, and the Golf waits where it is
function reset(travelled){
 CITY.breakin?.stop(true);CITY.board?.stop();lastDt=siren=flash=0;press9=null;best=null
 if(travelled&&mine&&!walk){CITY.carjack.cancel();CITY.bail?.stop();return}
 own();mend()
 if(travelled)return
 for(let o of [...left])if(!o.own&&!o.kept)drop(o)
 for(let o of taken)o.taken=false // city/... keepParked brings them back
 taken.length=0;stow(true);fetchKept()}

// ---------------------------------------------------------------- what is within reach
const gap=o=>{let [W,L]=o.half||FLEET[o.kind].half,u=sin(o.r),w=cos(o.r),dx=person.x-o.x,dz=person.z-o.z;return hypot(Math.max(0,Math.abs(dx*w-dz*u)-W),Math.max(0,Math.abs(dx*u+dz*w)-L))}
let best=null,close=[],look=0
const busy=()=>!walk||mall?.on||CITY.breakin.on||CITY.board?.on||!fight.free()||!hero.grounded||hero.mode!=='foot'||CITY.glide?.flying||onfoot.carrier
// {o, how}: 'drive' for a car without a driver, 'taxi' for a minibus with one. The people in other cars are for city/riders.js
function near(){
 if(busy())return null
 let found=null,most=REACH
 let see=(o,how,y)=>{if(Math.abs(hero.y-y)>1.2)return;let d=gap(o);if(d<most){most=d;found={o,how,d}}}
 for(let o of close)if(o.active!==false&&o.matrix&&!(o.run?.[3]>0))see(o,'drive',o.matrix[13])
 for(let o of nearbyCars){
  if(o.kind==='bus'||!o.matrix||o.gone||(o.speed||0)>2.2||o.up>.3)continue
  if(o.kind==='sixty60'){see(o,'drive',o.matrix[13]);continue} // also with its rider on it
  if(CITY.patrol?.of(o)){if(o.run[3]===0)see(o,'drive',o.matrix[13]);continue}
  if(!(o.run?.[3]>0))see(o,'drive',o.matrix[13]);else if(o.kind==='taxi'&&!o.stop)see(o,'taxi',o.matrix[13])}
 for(let o of CITY.sixty60.fallen||[])if(!(o.going<1))see(o,'drive',o.matrix[13])
 for(let o of CITY.taxis.waiting)if(o.kind==='taxi'&&o.active!==false&&o.matrix&&!o.stop&&o.run[3]>0)see(o,'taxi',o.matrix[13])
 if(golf)see(golf,'drive',golf.y)
 if(!found){let o=canEnter()||CITY.riders.candidate()?null:CITY.passenger?.coming();return o?{o,how:'hail',d:0}:null}
 // the car the player got out of comes first when it is the nearer of the two, and so does somebody within arm's reach
 if(canEnter()&&gap({x:pos.x,z:pos.z,r:a,half:ours.half})<=found.d+.05)return null
 let c=CITY.riders.candidate();if(c&&found.how==='drive'&&gap(c.o)<found.d)return null
 return found}

// ---------------------------------------------------------------- E
let press9=null // {o, how, t}: E is down
function press(){
 if(CITY.passenger?.on){CITY.passenger.ask();return true}
 if(CITY.breakin.on){CITY.breakin.stop();return true}
 if(CITY.board?.press())return true
 if(busy()||press9)return !!press9
 best=near()
 if(!best){
  let c=CITY.riders.candidate();if(!c||!CITY.riders.use())return false
  press9={o:c.o,how:'pull',t:0};return true}
 if(best.how==='hail'){CITY.passenger.hail(best.o);best=null;return true}
 if(best.how==='taxi'){press9={...best,t:0};best.o.shy=0;return true}
 return take(best.o)||true}
function release(){let q=press9;if(q?.sure)return;press9=null;if(q?.how==='taxi'&&q.t<HOLD&&!busy())CITY.passenger?.ride(q.o)}
function held(dt){
 let q=press9;q.t+=dt
 if(q.how==='pull'){ // kept down: they come out, and the player gets in
  if(q.o.gone||q.t>2.5||!walk){press9=null;return}
  if(!CITY.riders.hauling&&q.t>.2){press9=null;if(!busy()&&gap(q.o)<3&&take(q.o))yell()}
  return}
 if(q.o.gone||gap(q.o)>REACH+1||busy()){press9=null;return}
 if(q.t>=HOLD){press9=null;hijack(q.o)}}
// The driver is pulled out at their own door, on the right. From the other side the player slides in and pushes them out.
function hijack(o){
 if(CITY.riders.use(o)){press9={o,how:'pull',t:0,sure:true};return} // the bar was full, so letting go now changes nothing
 let h=CITY.riders.shove(o);if(!h)return
 CITY.response?.hit(h);fight.alarm(h.x,h.z,false,0,h);if(take(o,true))yell()}
function yell(){if(mine?.run[3])CITY.tempers?.shout(mine,'stolen')}

// ---------------------------------------------------------------- those who see it, and the alarm of the car
let siren=0,blast=0
function broken(o){
 let seen=people.some(h=>!h.rag&&hypot(h.x-o.x,h.z-o.z)<13),loud=DRIVES[o.kind].alarm||Math.random()<.35
 if(loud)siren=9
 if(seen||loud){CITY.response?.hit({});if(seen&&Math.random()<.7)fight.alarm(o.x,o.z)}
 if(seen)CITY.tempers?.shout(people.reduce((p,h)=>hypot(h.x-o.x,h.z-o.z)<hypot(p.x-o.x,p.z-o.z)?h:p),'thief')}
function wail(dt){
 if(siren<=0)return
 siren-=dt;if((blast-=dt)>0||muted||paused)return
 blast=.7;let s=horn.cloneNode();s.loop=false;s.volume=clamp(.35/(1+hypot(pos.x-cam.position.x,pos.z-cam.position.z)*.04),0,1);s.playbackRate=1.22;s.play().catch(()=>{});setTimeout(()=>s.pause(),340)}

// ---------------------------------------------------------------- the prompt
document.head.insertAdjacentHTML('beforeend','<style>#take9{position:absolute;left:50%;top:60%;transform:translateX(-50%);z-index:4;pointer-events:none;display:flex;gap:8px;font:bold 15px Arial;color:#fff9ea;white-space:nowrap}#take9[hidden]{display:none}#take9 b{color:inherit}#take9 span{position:relative;overflow:hidden;background:#007749;border-radius:8px;padding:7px 13px}#take9 span+span{background:#8c1f22}#take9 i{position:absolute;left:0;top:0;bottom:0;width:100%;background:#ffffff55;transform-origin:left;transform:scaleX(0)}#take9 b{position:relative}</style>')
document.body.insertAdjacentHTML('beforeend','<div id="take9" hidden></div>')
const box=document.getElementById('take9');let shown='',told=0
function say(s){told=3.5;shown=null;box.hidden=false;box.innerHTML='<span><b></b></span>';box.querySelector('b').textContent=s} // for a moment, instead of the prompt
const nameOf=o=>o.golf?'the Golf':'the '+((CITY.patrol?.of(o)?.rules||CITY.patrol?.named(o.force))?.name||DRIVES[o.kind].name)
const verb=o=>o?.kind==='sixty60'?'Ride ':'Drive '
const toOf=o=>o.rank&&o.phase==='load'?' to '+o.bay.name:'' // at the rank above the station every lane has its route
// A car that has to be broken into says nothing. That E starts on it, and lets go of it again, is for the player to find out
const secret=()=>CITY.breakin.on||best?.how==='drive'&&!!guard(best.o),offer=()=>secret()?null:best
function show(){
 if(told>0&&!press9&&!offer())return
 told=0
 let q=press9?.how==='taxi'?press9:offer(),text=!q?'':q.how==='drive'?nameOf(q.o):q.how,far=text==='taxi'&&toOf(q.o),E=showTouch.checked?'':' E',one=E?'E　':'' // a finger has no E
 if(text+far+E!==shown){shown=text+far+E;box.hidden=!text;if(text)box.innerHTML=text==='taxi'?`<span><b>Tap${E}　Ride along${far}</b></span><span><i></i><b>Hold${E}　Hijack</b></span>`:`<span><b>${one}${text==='hail'?'Wave down the taxi':verb(q.o)+text}</b></span>`}
 if(text==='taxi')box.querySelector('i').style.transform=`scaleX(${press9?clamp(press9.t/HOLD,0,1):0})`}
function step(dt){
 lastDt=dt;ours.hurl?.();told-=dt;wail(dt);if(flash)greet(dt)
 if((look-=dt)<=0){look=.1;close=walk?standing.filter(o=>Math.abs(o.x-person.x)<5&&Math.abs(o.z-person.z)<5):[]}
 if(close.some(o=>DRIVES[o.kind]?.full))CITY.v12.work() // so that it can be heard as soon as the engine catches
 if(press9)held(dt)
 CITY.breakin.step(dt)
 best=press9?null:near();show()}
const far=o=>Math.round(hypot(o.x-person.x,o.z-person.z))+' m'
return {say,keep,stow,mend,begin,guard,press,release,step,away,shift,pose,reset,note,resume,clear,forget,keepAny,golfAgain,call,take,near,cars,left,spec,hijack,
 // is there any use in calling their own car?
 get missed(){return !mall?.on&&walk&&!onfoot.carrier&&!CITY.glide?.flying&&golfFar()>HERE},
 moved(){}, // the Golf stays solid where it was left, and the car of the player is one of onfoot.movers
 dots(){let o=ownCar();return isOwn()||!o?walk?[[pos.x,pos.z,'#ff593b']]:[]:[...walk?[[pos.x,pos.z,'#3f9be0']]:[],[o.x,o.z,'#ff593b']]},
 get hint(){
  if(CITY.passenger?.hint)return CITY.passenger.hint
  let q=offer(),home=(favourite==='golf'?'Golf':'Supercar')+'　'+far(ownCar()||pos)+(walk&&golfFar()>HERE?'　 ·　H　Call it':'')
  if(q)return q.how==='hail'?'E　Wave down the taxi':q.how==='taxi'?'Tap E　Ride along'+toOf(q.o)+'　 ·　Hold E　Hijack':'E　'+verb(q.o)+nameOf(q.o)
  return secret()?home:isOwn()&&ours===GOLF?undefined:canEnter()?'E　'+verb(mine)+(mine?nameOf(mine):'the Golf'):home},
 // the word on the button of the touch screen, and what it does, see city/touch.js. No word: the plain button
 button(){let q=CITY.passenger?.on?'stop':secret()?'secret':best?.how;return q==='drive'&&best.o.kind==='sixty60'?['Ride','Ride the bike']:q&&{secret:[''],stop:['Get off','Ask the driver to stop'],taxi:['Ride','Ride along, or hold to hijack'],hail:['Wave','Wave down the taxi'],drive:['Get in','Get in the car']}[q]},
 // what stands in the way of traffic: the Golf, and cars left in the road
 get blocks(){let list=golf?[golf]:[];for(let o of left)list.push(Object.assign(o,{y:o.matrix[13]}));return list},
 // the colour of the supercar that is there to be stolen
 get paint(){return paintOf(sold)},
 // whether the player has a car of this kind that is not their own, or left one somewhere
 has(kind){return [mine,...left].some(o=>o?.kind===kind&&!o.own)},
 // whether the one of the two that isn't the player's first choice stands somewhere, or they are in it
 get placed(){return favourite===SUPER||!!mine?.own||left.some(o=>o.own)},
 get isOwn(){return isOwn()},get bought(){return bought},get favourite(){return favourite},get golf(){return golf},get mine(){return mine},get boarding(){return boarding},get held(){return press9},
 // thousands of turns a minute, for a car with gears of its own, and once a frame the view from its driver's seat
 get turns(){return turns},inside(on){if(on)ours.show?.(Math.round(measured*3.6),v<-.1?'R':measured<.3?'N':gearNum,turns)}}})()
CITY.garage.resume(CITY.drove);CITY.weapons.hold(CITY.held)
