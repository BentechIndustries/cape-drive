'use strict'
// A wingsuit that somebody left on Signal Hill, beside the grass where the paragliders take off. Until it is found it has
// its own place on the map, a tall banner and a column of orange smoke. Whoever puts it on (E) keeps it, also the next time
// they play. From then on Space in the air spreads the arms, wherever there is some air below: off a low roof for a
// moment, off the stadium for a few seconds, off Lion's Head for more than a minute. The suit, its picture and its sounds are made here. How it flies is
// made up to be fun, with the glide of about 3 to 1 that real suits have.
//
// The rest of the game asks CITY.glide about everything that flies. This file stands in front of city/paragliding.js
// there, and passes on whatever is not about the suit. The movement is step(), at 180 steps a second; once the player
// touches the ground, onFoot() in index.html or city/bailout.js takes over with their speed.
// To try it: CITY.suit.give() in the console, then jump off something high and press Space again.
CITY.suit=(()=>{
const {hero}=onfoot,glide=CITY.glide,V3=T.Vector3,EYE=1.68
const angle=t=>Math.atan2(sin(t),cos(t)),near=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-dt*k)),V=(x=0,y=0,z=0)=>new V3(x,y,z)
const read=k=>{try{return localStorage.getItem('cape-drive-'+k)}catch{return null}},keep=(k,v)=>{try{localStorage.setItem('cape-drive-'+k,v)}catch{}}
let owned=read('wingsuit')==='1',flights=Number(read('wingsuit-flights'))||0,far=read('wingsuit-view')==='far'
let on=null       // the flight, from the arms going out until the feet or the belly touch something
let rolled=null   // the first second after that, while the speed goes
let gone=null     // the parachute, once nobody hangs from it
let rest=null     // the tilt of the view after a flight, until it is level again
let home=null     // where the player last stood, to go back to from the sea
let want=0,latch=false,note='',noteT=0,ready=false,readyT=0

// ================================================================ how it flies
// The speed `V` goes along a path that points up or down by the angle `path`. The arms and legs aim for a path: a shallow
// one, a steep one with W, and up again with S. They get there as fast as the lift allows, and that grows with the speed.
// So height becomes speed in a dive, and speed becomes height when the player pulls out of it.
const G=9.8,DRAG=.0022,SPREAD_=.0035,PULL=5,LIFT=.075,MOST=32 // drag, more of it in a flare, drag of the lift; and the most lift there is, in m/s²
const GLIDE=-.32,DIVE=-.95,CLIMB=.3,DROP=-1.1 // the paths, and the one right after a jump, until there is speed
const KICK=.9,PUSH=16 // for so many seconds the opening wings catch the air: a push of up to so many m/s², and more lift. So a low roof is enough
const BANK=1.08,SHARP=1.35 // how far they lean into a curve, and how much tighter than in real life it gets
function air(o,dt,c,turn){ // c: 1 dives, -1 pulls up
 let V=o.V,k=o.kick=Math.max(0,o.kick-dt/KICK),q=Math.max(Math.min(1,k*3),ease((V-7)/6)),to=c>0?GLIDE+(DIVE-GLIDE)*c:GLIDE-(CLIMB-GLIDE)*c;to=Math.min(to,DROP+(to-DROP)*q)+.15*k*(1-Math.abs(c))
 o.bank=near(o.bank,turn*BANK*(.35+.65*q),3.2,dt)
 let lift=Math.min(Math.max(0,(to-o.path)*2.2*(1+2*k)*V+G*cos(o.path))/cos(o.bank),MOST,LIFT*(1+3*k)*V*V)
 let drag=(DRAG+SPREAD_*Math.max(0,-c))*V*V+PULL*lift*lift/(V*V+1)
 o.V=Math.max(3,V-(drag+G*sin(o.path)-PUSH*k)*dt);o.load=lift
 o.path=clamp(o.path+(lift*cos(o.bank)-G*cos(o.path))/V*dt,-1.5,1.2)
 let spin=lift*sin(o.bank)*SHARP/(V*Math.max(.35,cos(o.path)))*dt;o.heading+=spin;return spin}
function START(){ // off to where the player looks, unless they jump sideways or backwards
 let go=hypot(vx,vz),way=go>1?Math.atan2(-vx,-vz):yaw;if(Math.abs(angle(yaw-way))<1)way=yaw
 go=Math.max(4.5,go);let V=hypot(go,vy);return{V,path:Math.atan2(vy,go),heading:way,bank:0,load:0,kick:clamp((16-V)/8,0,1)}} // who already falls fast needs no push
// Is there height enough to glide? The first moment of the flight must touch nothing, and end with some air below. That
// takes a drop of a storey or two, or a slope that falls away: a hop on the pavement stays a hop.
function clear(o,x,y,z){
 for(let t=0;t<1.2;t+=.05){
  air(o,.05,0,0);let go=o.V*cos(o.path)*.05;x-=sin(o.heading)*go;z-=cos(o.heading)*go;y+=o.V*sin(o.path)*.05
  if(y+EYE-.5<onfoot.floor(x,z,y+EYE))return false}
 return y-onfoot.floor(x,z,y+EYE)>1.1}
const airborne=()=>walk&&!mall?.on&&hero.mode==='foot'&&!hero.grounded&&!hero.run&&!CITY.combat?.state().out
const canSpread=()=>owned&&airborne()&&!glide.flying&&!glide.kit&&clear(START(),person.x,hero.y,person.z)
// The same from the edge of something, for a run and a jump where the player is looking
function canJump(){
 if(!owned||!walk||mall?.on||!hero.grounded||hero.mode!=='foot'||glide.kit||onfoot.carrier)return false
 let u=-sin(yaw),w=-cos(yaw),{x,z}=person
 return [3,7].some(d=>onfoot.floor(x+u*d,z+w*d,hero.y+.5)<hero.y-5)&&clear({V:8,path:-.2,heading:yaw,bank:0,load:0,kick:1},x+u*4,hero.y,z+w*4)}

function spread(){
 on={...START(),t:0,ctl:0,held:true,nose:1.2,lean:0,open:0,shake:0,look:0,still:0,wall:0,hit:0,chute:null,was:[0,1].map(i=>onfoot.arms[i].at.clone().sub(cam.position))}
 hero.wall=hero.move=null;hero.tuck=hero.dodge=null;hero.slide=hero.run=0;hero.skid=hero.sneak=false;hero.legs=hero.lifting=0;hero.beam=null;hero.spin=0
 rolled=gone=null;want=0;whoosh(.5,1700,170,.3);impactSound('jump',8,person)
 if(flights<9)keep('wingsuit-flights',++flights)}
// Out of the air. What moves the player next is up to whoever calls this.
function stop(){
 rest=far?null:{t:0,tilt:on.tilt||0,roll:on.tip||0};on=null;hero.roll=0;hero.mode='foot';hero.tall=1.72;hero.grounded=false;hero.cool=.3;hero.tapped=false;jumpLatch=true;onfoot.body.fresh=true;for(let o of onfoot.arms)o.fresh=true}
// Where the ground slopes, only the speed towards it counts
function slope(x,z,floor){
 if(Math.abs(floor-footing(x,z))>.3)return [0,1,0]
 let d=1.2,a=(footing(x-d,z)-footing(x+d,z))/(2*d),b=(footing(x,z-d)-footing(x,z+d))/(2*d),l=hypot(a,1,b);return [a/l,1/l,b/l]}
const braced=()=>hero.clock-hero.brace<2.6 // pressed with the ground close, it holds until they are down
function touch(floor){ // the belly or the feet are on the ground. After a short glide off a low roof they need no flare
 let short=on.t<5,{x,z}=person,n=slope(x,z,floor),into=Math.max(0,-(vx*n[0]+vy*n[1]+vz*n[2])),go=hypot(vx,vz),ux=vx/(go||1),uz=vz/(go||1),eye=hero.y+EYE
 let chute=on.chute?.full>.6,roll=braced(),hard=hypot(into,chute?0:.9*Math.max(0,go-13)) // what a landing at this speed is like: a fall that ends as fast
 if(chute)drop(true);stop()
 hero.y=floor+.01;hero.duck=clamp(floor+EYE-eye,0,1.3);hero.air=1;hero.took=floor
 if(roll){ // over the shoulder. touchDown() in index.html does it, and knows it by the height they came from
  vy=-Math.max(2,hard);hero.top=floor+3;hero.brace=hero.clock;rolled={t:0,go}}
 else if(chute||hard<(short?9:7)&&go<(short?20:15.5)){let k=Math.min(1,6.4/(go||1));vx*=k;vz*=k;vy=-into;hero.top=floor+.5;hero.brace=-9}
 else{hero.top=floor;vy=0;onfoot.fallHurt(into,false);impactSound('car',clamp(go*.5,6,18),person);CITY.bail.thrown(ux,uz,vx,1.6,vz)} // they tumble along as if out of a car
 if(flights===1&&!CITY.combat?.state().out)say(`The wingsuit is yours. Jump off anything high, then ${CITY.touch?'tap Jump':'press Space'} in the air`)}
// After a roll at speed they come out of it running, not at a stop
function runOut(dt){
 let r=rolled,q=hero.tuck;r.t+=dt;if(q&&!q.wild&&q.go!==undefined){r.seen=true;q.go=Math.max(q.go>4.4?4.4:q.go,6.5+(Math.min(r.go,20)-6.5)*Math.exp(-r.t*2.4))}
 if(r.t>1.4||r.seen&&!q)rolled=null}
// In the water, or past the edge of the map: back to where they jumped
function lost(sea){
 let to=home;if(on?.chute)canopy.visible=false;gone=null;stop();vx=vy=vz=0;if(sea)impactSound('land',14,person)
 veil(.25,()=>{if(to)onfoot.backToRest(to);say(sea?'You came down in the sea. Back to where you jumped':'You came down past the edge of the map. Back to where you jumped',5)},!!to)}
const seaLevel=()=>water.geometry.attributes.position.getY(0)

// What the next moment runs into: a wall in front of the head, the belly or either elbow
function ahead(){
 let go=hypot(vx,vz);if(go<1)return null
 let dx=vx/go,dz=vz/go,h=on.heading,upright=on.chute?.full||0,wide=.62*on.open*(1-upright)
 for(let [s,d] of [[0,0],[0,-.35-upright*.9],[-wide,0],[wide,0]]){
  let q=onfoot.solids.first(person.x+s*cos(h),person.z-s*sin(h),dx,dz,go*.034+.4,hero.y+EYE+d-s*sin(on.bank));if(q)return q}
 return null}
function bump(q){
 let into=-(vx*q[1]+vz*q[2]);if(into<=0)return false
 let o=on
 if(into<6&&!o.chute){ // a glancing blow: off it again, shaken and slower
  vx+=q[1]*into*1.3;vz+=q[2]*into*1.3;o.heading=Math.atan2(-vx,-vz);o.V*=.82;o.shake=1;o.hit=.3
  impactSound('car',into+6,person);hero.jolt=3;CITY.combat?.hurt(.05+into*.02,'fall');return false}
 if(o.chute)drop(true);stop();hero.top=hero.y;hero.air=.2;vx=q[1]*2;vz=q[2]*2;vy=Math.min(0,vy)*.3
 impactSound('car',clamp(into,6,18),person);hero.jolt=6;if(!o.chute)onfoot.fallHurt(into,false);else say('The parachute folded against a wall');return true}

// ---------------------------------------------------------------- the parachute
const TRIM=9.5,SLOW=4.2,FAST=12.5,LOW=13 // metres a second, and the least height to open it from
const height=()=>hero.y+EYE-.4-onfoot.floor(person.x,person.z,hero.y+EYE)
function openOrRoll(){ // Space, or E
 let o=on;if(o.chute){hero.brace=hero.clock;return}
 // the lowest it gets over the next second: with the ground close there is no time for it, only for a roll
 let up=height();for(let t of [.5,1]){let x=person.x+vx*t,z=person.z+vz*t;up=Math.min(up,hero.y+EYE+vy*t*.7-onfoot.floor(x,z,hero.y+EYE))}
 if(up<LOW){hero.brace=hero.clock;return}
 o.chute={t:0,full:0,speed:0,brake:0,spin:0,side:0,vy:0};whoosh(.16,3200,900,.32)}
function hang(dt,c,turn){
 let o=on,q=o.chute;q.t+=dt
 if(q.t<.5){air(o,dt,0,turn*.3);return} // the small chute pulls the big one out
 if(!q.full){q.speed=hypot(vx,vz);q.vy=vy;q.spin=2.6;whump()}
 let k=q.full=Math.max(1e-3,ease((q.t-.5)/1.05)),slow=c<-.3,fast=c>.3,was=q.speed
 q.brake=near(q.brake,slow?1:0,5,dt);o.bank=near(o.bank,turn*(slow?.75:.6),2.4,dt);let spin=o.bank*1.25*k*dt;o.heading+=spin
 q.speed=near(q.speed,slow&&k===1?SLOW:fast?FAST:TRIM,k<1?3.4*k:slow?1.15:.7,dt)
 let swap=k<1?0:(was-q.speed)/dt*q.speed/9.8*.62 // speed given up by braking holds the player up for a moment
 let sink=4.3+.5*Math.max(0,q.speed-TRIM)+(q.speed<6?.55*(6-q.speed):0)
 q.vy=near(q.vy,swap-sink/cos(o.bank)**1.4,k<1?3.6*k:3,dt)
 vx=-sin(o.heading)*q.speed+glide.wind.x*.6*k;vz=-cos(o.heading)*q.speed+glide.wind.z*.6*k;vy=q.vy
 o.V=hypot(vx,vy,vz);o.path=Math.atan2(vy,hypot(vx,vz));return spin}
// The canopy goes its own way
function drop(down=false){let q=on.chute;gone={down,t:0,flat:0,at:canopy.position.clone(),turn:canopy.quaternion.clone(),size:canopy.scale.clone(),v:V(vx*.3,Math.min(0,vy),vz*.3),full:q.full}}
function cut(){
 if(on.chute.full<1||!onfoot.inBounds(person.x,person.z))return
 drop();let v=vy;stop();vy=v;hero.top=hero.took=hero.y;hero.air=0}

// ================================================================ the movement
// True while the suit or its parachute carries the player, and nothing else should move them
function step(dt,up,down,jump){
 let press=!!jump&&!latch;latch=!!jump
 if(veiled?.hold){vx=vy=vz=0;hero.top=hero.y;onfoot.settle();return true} // where they went down, until the picture is dark
 if(!on){
  if(rolled)runOut(dt)
  if(owned&&!glide.flying&&!glide.kit){
   // the hands go first: a pole, an edge or the roll of an ordinary jump
   if(press&&airborne())want=hero.clock+.1;else if(want&&!airborne())want=0
   if(want&&hero.clock>=want){want=0;if(canSpread())spread()}}
  if(!on){let took=glide.step(dt,up,down,jump);if(glide.flying)hero.tapped=false;return took}}
 if(!walk||person.x!==hero.x||person.z!==hero.z){if(on.chute)canopy.visible=false;stop();rest=null;return false} // taken elsewhere by the map
 let o=on,{x,z}=person,tilt=CITY.thumbs?.tilt,turn=Number(!!(keys.a||keys.arrowleft))-Number(!!(keys.d||keys.arrowright)),c=Number(!!up)-Number(!!down)
 if(tilt){turn=Math.abs(tilt[0])<.15?0:-tilt[0];c=Math.abs(tilt[1])<.2?0:tilt[1]}
 o.t+=dt;hero.clock+=dt;hero.tapped=false;if(press)openOrRoll()
 if((o.look-=dt)<0){o.look=.15;o.edge=!inside(x,z,perimeter)&&glide.lift&&outside(x,z)>140}
 if(o.edge&&home){let back=angle(Math.atan2(x-home[0],z-home[2])-o.heading);if(Math.abs(back)>.3)turn=Math.sign(back)} // it turns back by itself out there
 if(CITY.combat?.state().out)turn=c=0
 if(c<=0)o.held=false;else if(o.held)c=0 // W is still down from the run-up: that is no dive, until it is let go and pressed again
 o.ctl=near(o.ctl,c,5,dt);o.open=Math.min(1,o.open+dt/.32);o.hit=Math.max(0,o.hit-dt);o.shake*=Math.exp(-dt*3)
 let spin
 if(o.chute)spin=hang(dt,c,turn);else spin=air(o,dt,o.ctl,turn)
 if(!(o.chute?.t>=.5)){let go=o.V*cos(o.path);vx=-sin(o.heading)*go;vz=-cos(o.heading)*go;vy=o.V*sin(o.path)}
 yaw+=spin||0
 // how the body lies: along the path, the chest up in a flare, and upright under the parachute, where it swings
 if(o.chute?.full){let q=o.chute,to=PI/2+.12*q.brake;q.spin+=((to-o.nose)*15-q.spin*(1.6+2*q.full))*dt;o.nose+=q.spin*dt;o.lean=near(o.lean,o.bank*1.2,4,dt)}
 else o.nose=near(o.nose,o.path+.10+.42*Math.max(0,-o.ctl),6,dt)
 if((o.wall-=dt)<0&&!o.hit){o.wall=1/60;let q=ahead();if(q&&bump(q))return true;strangers()}
 person.x=x+vx*dt;person.z=z+vz*dt;let y=hero.y+vy*dt,eye=y+EYE,low=Math.max(.42,1.62*sin(clamp(o.nose,0,PI/2))+.1)
 if(vy>0){let roof=onfoot.floor(person.x,person.z,eye+.3);if(roof>eye-vy*dt-.05){y=hero.y;o.path=Math.min(o.path,-.2);if(o.V>12){o.shake=1;hero.jolt=3;impactSound('car',o.V*.4,person)}o.V*=.6}} // against a roof from below
 hero.y=y;hero.top=y;hero.grounded=false;hero.air=1;hero.pace=hypot(vx,vz);hero.roll=0
 for(let k of ['eye','dip','duck','tilt','jolt','lean','poise','tip','back','rush'])hero[k]*=Math.exp(-dt*6)
 running=false;stride*=Math.exp(-dt*6);jumpLatch=!!jump
 let floor=onfoot.floor(person.x,person.z,y+EYE-.05),sea=seaLevel()
 if(floor<sea-.4&&y+EYE-low<sea){onfoot.settle();lost(true);return true}
 if(y+EYE-low<=floor){
  if(!onfoot.inBounds(person.x,person.z)){onfoot.settle();lost(floor<sea+2);return true}
  if(o.t<.5&&!o.chute){stop();hero.top=y;hero.air=.2}else touch(floor)} // hardly off yet: an ordinary fall
 onfoot.settle();return true}
function outside(x,z){
 let best=1e9;perimeter.forEach(([X,Z],i)=>{let [u,v]=perimeter[(i+1)%perimeter.length],dx=u-X,dz=v-Z,t=clamp(((x-X)*dx+(z-Z)*dz)/(dx*dx+dz*dz||1),0,1);best=Math.min(best,hypot(x-X-t*dx,z-Z-t*dz))});return best}
// Somebody in the way goes down too
function strangers(){
 if(height()>2.6)return
 for(let h of people){if(h.rag||h.seated||hypot(h.x-person.x,h.z-person.z)>.8||Math.abs(hero.y-(h.up??gnd(h.x,h.z)))>1.7)continue
  fling(h,vx*.45,vz*.45,null,'punch');on.V*=.75;on.shake=1;hero.jolt=3;return}}
// E: put the suit on, open the parachute, let go of it
function key(back){
 if(walk&&!mall?.on){
  if(on){on.chute?cut():openOrRoll();return true}
  if(!owned&&beside()){take();return true}}
 return glide.key(back)}
const say=(t,s=7)=>{note=t;noteT=s}

// ================================================================ the suit
// Everything is laid out round the eye of somebody who lies flat in the air: x to the right, y up from their back and z
// down to their feet. `me` is turned the way they fly.
const CHAR=[.017,.02,.027],SUN=[.95,.17,.008],PALE=[.80,.76,.66],GREY=[.055,.06,.07]
const skin=(()=>{ // Table Mountain at sunset, across both wings: the left tip is at the left edge of the picture
 let W=CITY.small?512:1024,H=W/2,cv=document.createElement('canvas');cv.width=W;cv.height=H;let g=cv.getContext('2d'),P=(x,y)=>[x*W,(1-y)*H]
 g.fillStyle='#fff';g.fillRect(0,0,W,H) // the strip at the bottom stays white, for everything that has one colour
 let sky=g.createLinearGradient(0,0,0,H*.8);sky.addColorStop(0,'#c81f1f');sky.addColorStop(.4,'#f2641a');sky.addColorStop(1,'#ffc23d');g.fillStyle=sky;g.fillRect(0,0,W,H*.8)
 g.fillStyle='#ffe3a0';g.beginPath();g.arc(...P(.5,.62),W*.062,0,7);g.fill()
 let far_=[[0,.42],[.10,.46],[.16,.55],[.205,.655],[.235,.60],[.27,.565],[.305,.60],[.335,.70],[.36,.735],[.64,.725],[.665,.66],[.70,.56],[.735,.52],[.78,.60],[.80,.665],[.82,.67],[.845,.58],[.89,.50],[.95,.46],[1,.40]] // Devil's Peak, the table, Lion's Head, Signal Hill
 let ridge=(line,c,drop)=>{g.fillStyle=c;g.beginPath();g.moveTo(...P(0,.2));for(let [x,y] of line)g.lineTo(...P(x,y-drop));g.lineTo(...P(1,.2));g.fill()}
 ridge(far_,'#1b2027',0);g.strokeStyle='#fff4de';g.lineWidth=W*.006;g.lineJoin='round';g.beginPath();far_.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](...P(x,y)));g.stroke()
 for(let i=0;i<150;i++){let y=.25+.17*hash(i,5)**1.7;g.fillStyle=i%5?'#ffd48a':'#ffffff';g.globalAlpha=.35+.6*hash(i,7);g.fillRect(...P(hash(i,6),y),W/380,W/380)}g.globalAlpha=1 // the lights of the city
 g.strokeStyle='#00000026';g.lineWidth=Math.max(1,W/700);for(let i=1;i<24;i++){let x=i/24*W;g.beginPath();g.moveTo(x,0);g.lineTo(x,H*.8);g.stroke()} // the seams of the cells
 let t=CITY.drawnOnce(new T.CanvasTexture(cv));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})()
const cloth=new T.MeshStandardMaterial({map:skin,vertexColors:true,roughness:.72,side:T.DoubleSide,envMap:env,envMapIntensity:.4})
cloth.onBeforeCompile=onfoot.arms[0].hand.material.onBeforeCompile // whole when close to the eye
const dress=m=>{m.frustumCulled=false;m.userData.still=true;m.userData.solid=false;m.userData.moves=true;m.castShadow=true;return m}
const scene=o=>{o.visible=false;o.traverse(dress);S.add(o);return o}
const PLAIN=[.5,.05] // the white strip of the picture

// ---------------------------------------------------------------- a mesh made of rings and sheets, filled again in every frame
const model=()=>({p:[],n:0,uv:[],c:[],ix:[]})
// a sheet of rows by cols corners; colour(i,j) and place in the picture uv(i,j). Returns where it starts.
function sheet(o,rows,cols,colour,uv,flip){
 let at=o.n;for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){o.c.push(...colour(i,j));o.uv.push(...(uv?uv(i,j):PLAIN));o.p.push(0,0,0)}
 for(let i=1;i<rows;i++)for(let j=1;j<cols;j++){let d=at+i*cols+j,b=d-1,c=d-cols,a=c-1;o.ix.push(...flip?[a,c,b,b,c,d]:[a,b,c,b,d,c])}
 o.n+=rows*cols;return at}
const finish=(o,moving)=>{let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));if(moving)g.attributes.position.setUsage(T.DynamicDrawUsage)
 g.setAttribute('uv',new T.Float32BufferAttribute(o.uv,2));g.setAttribute('color',new T.Float32BufferAttribute(o.c,3));g.setIndex(o.ix);g.computeVertexNormals();return g}
const AROUND=14
// rings along the body, [z, half the width, half the thickness, y, colour], for the parts that keep their shape
function hull(o,rings,box=2){
 let at=sheet(o,rings.length,AROUND+1,i=>rings[i][4]||CHAR,null,true)
 rings.forEach(([z,w,h,y],i)=>{for(let k=0;k<=AROUND;k++){let a=k/AROUND*2*PI,c=cos(a),s=sin(a),r=1/(Math.abs(c)**box+Math.abs(s)**box)**(1/box);o.p.splice((at+i*(AROUND+1)+k)*3,3,w*r*c,y+h*r*s,z)}})}
const trunk=(()=>{
 let o=model()
 hull(o,[[.168,.002,.002,0],[.17,.05,.05,0],[.2,.075,.07,0,GREY],[.25,.12,.085,0],[.31,.19,.10,0],[.46,.185,.112,-.005],[.62,.155,.10,-.005],[.78,.165,.105,0],[.92,.13,.095,0],[.985,.03,.04,0],[.99,.002,.002,0]])
 hull(o,[[.275,.02,.01,.13,GREY],[.28,.125,.055,.135,GREY],[.33,.15,.075,.14,GREY],[.335,.151,.076,.14,SUN],[.35,.153,.078,.14,SUN],[.355,.152,.078,.14,GREY],[.56,.155,.08,.135,GREY],[.565,.156,.081,.135,PALE],[.572,.156,.081,.135,PALE],[.577,.155,.08,.135,GREY],[.70,.135,.07,.13,GREY],[.735,.10,.04,.125,GREY],[.74,.02,.01,.12,GREY]],4) // the parachute
 return new T.Mesh(finish(o),cloth)})()
// the helmet: its face looks along -z. Its chin is under the eyes
const helm=(()=>{
 let g=new T.Group(),o=model()
 hull(o,[[.115,.02,.03,.03],[.105,.06,.075,.03],[.075,.095,.115,.028],[.03,.118,.142,.022],[-.02,.124,.150,.012],[-.028,.1245,.1505,.011,SUN],[-.040,.1245,.1505,.009,SUN],[-.048,.124,.150,.008],[-.08,.114,.138,-.004],[-.115,.088,.110,-.018],[-.138,.05,.066,-.032],[-.146,.01,.01,-.036]],2.2)
 let shell=new T.Mesh(finish(o),cloth),visor=new T.Mesh(new T.SphereGeometry(1,18,8,PI*1.18,PI*.64,PI*.30,PI*.31).scale(.1275,.153,.1500).rotateX(.1),new T.MeshStandardMaterial({color:0x14181c,roughness:.08,metalness:.85,envMap:env,envMapIntensity:1.3,side:T.DoubleSide}))
 visor.position.set(0,-.004,.004);g.add(shell,visor);return g})()
helm.position.set(0,-.03,.05)

// ---------------------------------------------------------------- arms, legs and wings
const UPPER=.285,FORE=.262,THIGH=.405,SHIN=.395,SPAN=14,CHORD=8,TAIL=8
const limbs=model(),side=i=>i?1:-1
// how thick the arm and the leg are at each ring: how far along the first bone or, from 1 on, the second
const ARM_=[[-.22,.002],[-.14,.06],[0,.088],[.25,.084],[.6,.070],[1,.060],[1.35,.057],[1.8,.047],[1.93,.049],[2,.040]],LEG_=[[0,.112],[.3,.104],[.7,.085],[1,.074],[1.4,.070],[1.85,.054],[2,.056]]
const parts=[0,1].map(i=>({
 arm:sheet(limbs,ARM_.length,AROUND+1,k=>k>7?SUN:CHAR,null,true),leg:sheet(limbs,LEG_.length,AROUND+1,k=>k>4?GREY:CHAR,null,true),boot:sheet(limbs,5,AROUND+1,k=>k>3?SUN:GREY,null,true),
 wing:[0,1].map(low=>sheet(limbs,SPAN+1,CHORD+1,()=>low?[.72,.72,.72]:[1,1,1],(a,b)=>[.5+side(i)*(.045+.455*a/SPAN),1-.76*b/CHORD],!!low===!!i))}))
const tail=[0,1].map(low=>sheet(limbs,TAIL+1,CHORD+1,(a,b)=>{let k=Math.abs(a/TAIL*2-1),q=low?.72:1;return (b/CHORD>.55+.3*k&&b/CHORD<.80+.12*k?SUN:CHAR).map(v=>v*q)},null,!low))
const sleeves=new T.Mesh(finish(limbs,true),cloth),spot=sleeves.geometry.attributes.position.array
sleeves.receiveShadow=trunk.receiveShadow=true
const me=scene(new T.Group());me.add(trunk,helm,sleeves);me.children.forEach(o=>o.traverse(dress))
const a1=V(),a2=V(),a3=V(),b1=V(),b2=V(),b3=V(),q1=new T.Quaternion(),q2=new T.Quaternion(),m1=new T.Matrix4()
const put=(k,x,y,z)=>{k*=3;spot[k]=x;spot[k+1]=y;spot[k+2]=z}
function ring(at,p,axis,w,h=w){ // round a point of a limb
 let u=b1.set(0,1,0);if(Math.abs(axis.y)>.9)u.set(0,0,1);let r=b2.crossVectors(axis,u).normalize();u.crossVectors(r,axis)
 for(let k=0;k<=AROUND;k++){let t=k/AROUND*2*PI,c=w*cos(t),s=h*sin(t);put(at+k,p.x+r.x*c+u.x*s,p.y+r.y*c+u.y*s,p.z+r.z*c+u.z*s)}}
// two bones from A to C, bent towards pole. C comes closer if it is out of reach
function bend(A,C,pole,l1,l2,M){
 let to=a1.subVectors(C,A),d=to.length(),most=l1+l2-.004;if(d>most){C.copy(A).addScaledVector(to,most/d);d=most}to.normalize()
 let along=(l1*l1-l2*l2+d*d)/(2*d),off=Math.sqrt(Math.max(0,l1*l1-along*along)),p=a2.copy(pole).addScaledVector(to,-pole.dot(to)).normalize()
 return M.copy(A).addScaledVector(to,along).addScaledVector(p,off)}
function limb(at,list,A,M,C,from=-1){ // up to `from` it is left out, where it would be right in front of the eyes
 list.forEach(([k,w],n)=>{let first=k<1,p=first?a1.lerpVectors(A,M,k):a1.lerpVectors(M,C,k-1),d=a2.subVectors(M,A).normalize(),e=a3.subVectors(C,M).normalize();d.lerp(e,clamp((k-.6)/.8,0,1)).normalize();ring(at+n*(AROUND+1),p,d,k<from?0:w)})}
// Seen from the eyes the view is a little behind them, and goes right into them as the parachute comes out: from 0 to 1
const eyes_=o=>o.chute?ease(o.chute.t/.4):0
// How the body is drawn. Seen from the eyes the chest does not come up in a flare, nor the legs under the parachute: they would hide the ground
const lies=o=>far?o.nose:Math.min(o.nose-.34*Math.max(0,-o.ctl)*(1-(o.chute?.full||0)),PI/2+.10)
const J=[0,1].map(()=>({sh:V(),el:V(),wr:V(),hip:V(),kn:V(),an:V(),toe:V()})),lead=V(),trail_=V(),L_=V(),R_=V()
// One frame of the body. `out` is how far the wings are spread, `up` how far it hangs upright under the parachute.
function pose(o,near_){
 let up=o.chute?.full||0,out=ease(o.open)*(1-ease(up*2.2)),eyed=near_?eyes_(o):0,wing=out*(1-eyed),dive=Math.max(0,o.ctl)*(1-up),flare=Math.max(0,-o.ctl)*(1-up),t=hero.clock,V=o.V,brake=o.chute?.brake||0,bank=o.bank
 for(let i of [0,1]){
  let s=side(i),j=J[i],turn=clamp(-s*bank,-1,1) // the wing on the inside of a curve is drawn in a little
  near_?j.sh.set(s*.20,-.07+.19*eyed,.18+.21*eyed):j.sh.set(s*.185,.0,.31);j.hip.set(s*.10,-.01,.82)
  // seen from the eyes the arms reach further forward, or they would never be in the picture
  let a=near_?1.0-.30*dive-.14*flare:.10-.62*dive+.14*flare;a-=.10*Math.max(0,-turn)
  let shiver=.004*Math.min(2,V/30)*sin(t*47+i*2),pull=clamp(brake+Math.max(0,-turn)*1.1,0,1)
  j.wr.set(s*cos(a),(near_?.10:-.05)+.10*dive-(near_?.10:.16)*flare+.05*turn+shiver,-sin(a)).multiplyScalar(.525*out+.33*(1-out)).add(j.sh)
  if(up)j.wr.lerp(a3.set(s*(near_?.36:.25),-.23,-.17+.30*pull),ease(up*1.6))
  bend(j.sh,j.wr,b3.set(s*.35*up,-.25-.3*up,-1+1.6*up),UPPER,FORE,j.el)
  let w=(.30-.23*dive+.05*flare)*(1-up)+.09*up,k=.02+.30*flare*(1-up)+(up?.10+.05*sin(t*1.7+i*1.3):0)
  j.an.set(s*sin(w),-k,cos(w)).multiplyScalar(.795).add(j.hip);bend(j.hip,j.an,b3.set(s*.25,-1,0),THIGH,SHIN,j.kn)
  j.toe.set(s*.05,-.35-.75*up,1-.75*up).normalize().multiplyScalar(.19).add(j.an)
  let r=parts[i];limb(r.arm,ARM_,j.sh,j.el,j.wr);limb(r.leg,LEG_,j.hip,j.kn,j.an)
  a3.subVectors(j.toe,j.an);[[-.30,.045,.05],[0,.056,.056],[.45,.048,.04],[.95,.046,.03],[1.10,.002,.002]].forEach(([k,w,h],n)=>{lead.copy(j.an).addScaledVector(a3,k);ring(r.boot+n*(AROUND+1),lead,b3.copy(a3).normalize(),w,h)})
  // the wing: from the arm back to a line between the wrist and the knee, thick in front and thin behind
  for(let n=0;n<=SPAN;n++){
   let u=n/SPAN,q=u*2;q<1?lead.lerpVectors(j.sh,j.el,q):lead.lerpVectors(j.el,j.wr,q-1)
   trail_.copy(j.kn);trail_.x+=s*.05;trail_.z-=.02;a3.copy(j.wr);a3.z+=.20*wing+.02;trail_.lerp(a3,u);trail_.z-=.13*sin(PI*u)*wing // hollow between the wrist and the knee
   trail_.lerp(a3.copy(lead).setComponent(2,lead.z+(near_?0:.05)),(1-wing)*(near_?1:.9))
   for(let k=0;k<=CHORD;k++){
    let x=k/CHORD,cell=Math.abs(sin(PI*u*7)),thick=(2.6*Math.sqrt(x)*(1-x)+.02)*.075*(1-.6*u)*(.86+.14*cell)*wing
    let flap=(.004+.010*Math.min(2,V/30)*(1+flare+.8*o.shake))*x*x*wing*(sin(u*9-t*58+i*2)+.6*sin(u*17+t*83))
    a1.lerpVectors(lead,trail_,x);put(r.wing[0]+n*(CHORD+1)+k,a1.x,a1.y+thick+flap+.01*wing,a1.z);put(r.wing[1]+n*(CHORD+1)+k,a1.x,a1.y-thick*.45+flap-.01*wing,a1.z)}}}
 // between the legs
 let [l,r]=J,closed=1-out*.86;
 for(let n=0;n<=TAIL;n++){let u=n/TAIL,m=u*2-1
  for(let k=0;k<=CHORD;k++){
   let x=k/CHORD,z=.05+x*1.93,at=(j,v)=>z<1?v.lerpVectors(j.hip,j.kn,z):v.lerpVectors(j.kn,j.an,z-1);at(l,L_);at(r,R_);a1.lerpVectors(L_,R_,u);a1.z-=x*x*.20*(1-m*m)
   let puff=.055*sin(PI*Math.min(1,x*1.15))*(1-m*m)*out,flap=.012*Math.min(2,V/30)*x*x*(1-m*m)*(sin(m*5-t*52)+.5*sin(m*9+t*77))*out
   put(tail[0]+n*(CHORD+1)+k,a1.x,a1.y+puff+flap,a1.z);put(tail[1]+n*(CHORD+1)+k,a1.x,a1.y-puff*.5+flap-.006,a1.z)}}
 sleeves.geometry.attributes.position.needsUpdate=true;sleeves.geometry.computeVertexNormals()}

// ---------------------------------------------------------------- the parachute: seven cells, square, flying towards -z
const CELLS=14,WIDE_=.60,ROUND=6.3,TOP=5.1,RISE=.42
const canopy=(()=>{
 let o=model(),rib=i=>{let t=(i/CELLS*2-1)*WIDE_,puff=i%2?1:.80,at=(f,h)=>[(ROUND+h)*sin(t),TOP-ROUND+(ROUND+h)*cos(t),-1.0+f*2.75];return{top:[[0,.05],[.06,.24],[.22,.36],[.5,.30],[.78,.15],[1,.02]].map(([f,h])=>at(f,h*puff)),under:[[0,.05],[.05,-.03],[.45,-.04],[1,0]].map(([f,h])=>at(f,h))}}
 let line=(from,to,n)=>{for(let i=0;i<CELLS;i++){let a=rib(i),b=rib(i+1),cell=Math.floor(i/2),tint=cell===3?PALE:cell%2?CHAR:SUN
  for(let k=1;k<a[n].length;k++){let dark=k===1?[.04,.04,.045]:tint.map(v=>v*(n==='under'?.8:1)),at=o.n;for(let v of [a[n][k-1],b[n][k-1],b[n][k],a[n][k]]){o.p.push(...v);o.c.push(...dark);o.uv.push(...PLAIN)}o.n+=4;o.ix.push(at,at+1,at+2,at,at+2,at+3)}}}
 line(0,0,'top');line(0,0,'under')
 let strand=(a,b,w,c)=>{for(let [x,z] of [[w,0],[0,w]]){let at=o.n;for(let v of [[a[0]-x,a[1],a[2]-z],[a[0]+x,a[1],a[2]+z],[b[0]+x,b[1],b[2]+z],[b[0]-x,b[1],b[2]-z]]){o.p.push(...v);o.c.push(...c);o.uv.push(...PLAIN)}o.n+=4;o.ix.push(at,at+1,at+2,at,at+2,at+3)}}
 for(let s of [-1,1])for(let z of [.08,.20])strand([s*.17,0,.06],[s*.23,RISE,z],.014,GREY)
 for(let i=0;i<=CELLS;i+=2){let r=rib(i),s=i<CELLS/2?-1:1;for(let k of [1,2,3])strand([s*.23,RISE,k===1?.08:.20],r.under[k],.0045,[.5,.5,.48])}
 return scene(new T.Mesh(finish(o),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x1c1c1c})))})()
const pilot=scene(new T.Group()),string=new T.Mesh(new T.CylinderGeometry(.006,.006,1,4).translate(0,.5,0),new T.MeshLambertMaterial({color:0xd8d2c4}))
{let c=new T.Mesh(new T.SphereGeometry(.36,12,5,0,2*PI,0,PI*.42),new T.MeshLambertMaterial({color:0xff6a10,side:T.DoubleSide,emissive:0x2a1000}));pilot.add(string,c);pilot.userData.cap=c;pilot.traverse(dress)}
const UP=V(0,1,0)
function drawCanopy(dt){
 let o=on,q=o?.chute
 if(q){
  let e=me.position,tug=a1.set(-vx,-vy,-vz).normalize().addScaledVector(UP,.8).normalize(),k=ease(q.full*1.15) // it streams out behind them, then swings up over their heads
  tug.lerp(UP,k).normalize();q1.setFromUnitVectors(UP,tug);q2.setFromEuler(eul.set((q.brake-.15)*.10,o.heading,o.bank*.9,'YXZ'))
  canopy.quaternion.copy(q1).multiply(q2);a2.set(0,.04,.31).applyQuaternion(me.quaternion).add(e);canopy.position.copy(a2)
  let puff=1+.10*sin(Math.min(PI,q.t*3.2))*(1-k),w=(.05+.95*k**1.6)*puff;canopy.scale.set(w,.35+.65*k,.18+.82*k);canopy.visible=q.t>.3
  let reach=q.t<.5?ease(q.t/.45)*3.4:3.4+3.2*k;pilot.visible=q.t<4;pilot.position.copy(a2);pilot.quaternion.copy(q1);if(k>.6){pilot.position.addScaledVector(tug,TOP*.98);reach=1.7;pilot.quaternion.multiply(q2.setFromEuler(eul.set(1.1,0,0)));pilot.rotation.y=o.heading}
  string.scale.y=reach;pilot.userData.cap.position.y=reach-.1;return}
 pilot.visible=false
 if(!gone){canopy.visible=false;return}
 let g=gone,floor=footing(g.at.x,g.at.z);g.t+=dt;g.v.x=near(g.v.x,glide.wind.x*(g.down?0:.5),.7,dt);g.v.z=near(g.v.z,glide.wind.z*(g.down?0:.5),.7,dt);g.v.y=near(g.v.y,-3.4,1.2,dt)
 if(g.at.y>floor+.1){g.at.addScaledVector(g.v,dt);g.at.y=Math.max(g.at.y,floor+.08)}else g.flat+=dt
 canopy.position.copy(g.at);canopy.visible=true;pilot.visible=false
 if(g.down){ // over backwards behind whoever landed, until the cloth lies on the ground there
  let k=ease(g.t/1.7),far_=TOP*sin(1.4),b=a1.set(0,0,1).applyQuaternion(g.turn),X=g.at.x+b.x*far_,Z=g.at.z+b.z*far_,lie=Math.acos(clamp((footing(X,Z)+.2-g.at.y)/TOP,-.5,.9))
  canopy.quaternion.copy(g.turn).multiply(q1.setFromAxisAngle(a2.set(1,0,0),lie*k));canopy.scale.set(g.size.x*(1-.12*k),g.size.y*(1-.06*k),g.size.z*(1-.9*k))}
 else{let k=ease(g.flat/1.5);canopy.quaternion.copy(g.turn);canopy.scale.set(g.size.x*(1-.2*k),g.size.y*(1-.95*k),g.size.z)}
 // it stays until nobody looks
 if(g.flat>12||g.t>70){let to=a1.copy(g.at).sub(cam.position);if(to.length()>90||to.dot(cam.getWorldDirection(a2))<-8)gone=null}}

// ---------------------------------------------------------------- the suit on the ground and at the wheel
// From the moment the suit is found it stays on: gloves, sleeves, trousers and boots take its colours, on foot and in the
// player's seat. What is in the colour of the wrist tape or the shoes turns orange, the rest black. The colours sit in the
// corners of the meshes, so they are simply exchanged, and put back by forget().
const dyed=new Map(),tape=new T.Color(HERO.wrap).toArray(),HEM=[.80,.13,.012],DARK=[.040,.044,.052],JEANS=[.15,.155,.165] // JEANS: the same black on a picture of cloth
let dressed=false
function dress_(o,black){
 let a=o.geometry?.attributes.color;if(!a||dyed.has(a))return
 dyed.set(a,a.array.slice());let c=a.array,n=a.itemSize
 for(let v=0;v<c.length;v+=n){let k=c[v]/tape[0],hem=k>.5&&[1,2].every(i=>Math.abs(c[v+i]-tape[i]*k)<.02);for(let i of [0,1,2])c[v+i]=hem?HEM[i]*Math.min(1,k):black[i]}
 a.needsUpdate=true}
function dressUp(yes){
 if(dressed===yes||yes&&!onfoot.body.parts)return // the body is there a little after the game has started
 dressed=yes
 if(!yes){for(let [a,was] of dyed){a.array.set(was);a.needsUpdate=true}dyed.clear();return}
 for(let o of onfoot.arms){dress_(o.hand,DARK);dress_(o.fore,DARK)}
 for(let {o} of onfoot.body.parts)if(o.material.colorWrite)dress_(o,JEANS)
 let seat=o=>{if(o!==head){dress_(o,DARK);o.children.forEach(seat)}};seat(driver)}
const eul=new T.Euler(),walkHands=onfoot.hands,curls=[[.16,.24,.20],[1.35,1.7,.9]]
function drawFlight(dt){
 let o=on,up=o.chute?.full||0,near_=!far
 // the way the body lies: turned to the heading, tipped to the side as a whole under the parachute, and rolled about its own length in a curve
 me.position.set(person.x,hero.y+EYE,person.z)
 me.quaternion.setFromEuler(eul.set(0,o.heading,o.lean*up,'YXZ')).multiply(q1.setFromEuler(eul.set(lies(o),0,o.bank*(1-up)*(near_?.66:1),'XYZ')))
 pose(o,near_);helm.rotation.x=-clamp(o.nose,-.7,1.6)*.92;helm.visible=!near_;trunk.visible=!near_||eyes_(o)>.9;trunk.position.set(0,near_?.12:0,near_?.08:0);me.visible=true
 onfoot.body.root.scale.setScalar(1e-3);if(CITY.heroLook)CITY.heroLook.covered=true
 rods_(o,up)
 for(let i of [0,1]){
  let s=side(i),j=J[i],{hand,fore,bones,curl}=onfoot.arms[i];fore.scale.setScalar(1e-3);hand.scale.setScalar(1.04)
  let F=a1.subVectors(j.wr,j.el).normalize(),N=b3.set(0,-1,0);if(up>.4){F.set(-s*.12,-.25,-1).normalize();N.set(-s*.2,-1,.1)}
  let y=a2.copy(N).negate();y.addScaledVector(F,-y.dot(F)).normalize();let x=a3.crossVectors(y,F);q2.setFromRotationMatrix(m1.makeBasis(x,y,F));hand.quaternion.copy(me.quaternion).multiply(q2)
  hand.position.copy(j.wr).addScaledVector(F,-.012).applyQuaternion(me.quaternion).add(me.position)
  if(o.open<1&&!up&&near_){let k=ease(o.open);hand.position.lerp(a2.copy(cam.position).add(o.was[i]),1-k)} // on their way out from wherever they were
  let to=curls[up>.4?1:0];for(let k=0;k<3;k++)curl[k]=near(curl[k],to[k]+(up?0:.05*sin(hero.clock*31+k+i)),12,dt)
  for(let f=0;f<4;f++)for(let k=0;k<3;k++)bones[1+f*3+k].rotation.x=curl[k]*(1+.07*(f-1))
  let shut=up>.4?1:0;bones[13].rotation.set(shut?.4:.05,-s*(shut?.5:.12),0);bones[14].rotation.set(shut?.15:.02,-s*(shut?.95:.15),0);bones[15].rotation.set(0,-s*(shut?.45:.1),0)
  onfoot.arms[i].at.copy(hand.position)}}
// the brake lines, from the fists up to the back of the canopy, with a yellow handle each
const lines=scene(new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6),new T.MeshLambertMaterial({emissive:0x222222}),4));lines.setColorAt(0,new T.Color())
const YELLOW=new T.Color(0xffc21a),CORD=new T.Color(0xe8e2d4)
function rods_(o,up){
 lines.visible=up>.5;if(!lines.visible)return
 lines.position.copy(me.position);let n=0,rod=(A,B,w,c)=>{let d=b1.subVectors(B,A),l=d.length();q2.setFromUnitVectors(UP,d.multiplyScalar(1/(l||1)));lines.setMatrixAt(n,m1.compose(b2.addVectors(A,B).multiplyScalar(.5),q2,b3.set(w,l,w)));lines.setColorAt(n++,c)}
 for(let i of [0,1]){
  let s=side(i),j=J[i],fist=L_.copy(j.wr).add(a3.set(-s*.012,-.03,-.09)).applyQuaternion(me.quaternion),a=R_.set(s*.07,0,0).applyQuaternion(me.quaternion),top=trail_.set(s*.23,RISE+.1,.20).multiply(canopy.scale).applyQuaternion(canopy.quaternion).add(canopy.position).sub(me.position)
  rod(a1.copy(fist).sub(a),a2.copy(fist).add(a),.012,YELLOW);rod(fist,top,.004,CORD)}
 lines.instanceMatrix.needsUpdate=lines.instanceColor.needsUpdate=true}
const punch=onfoot.punch;onfoot.punch=click=>{if(!on)punch.call(onfoot,click)} // no punches or kicks with the arms in the wings
onfoot.hands=dt=>{
 if(on&&walk)return drawFlight(dt)
 if(me.visible){me.visible=lines.visible=false;if(CITY.heroLook)CITY.heroLook.covered=false}
 walkHands(dt)}

// ---------------------------------------------------------------- specks in the air, which show the speed where nothing else is close
const SPECKS=CITY.small?26:46,ROOM=[30,20,44],specks=(()=>{
 let g=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(SPECKS*6),3);a.setUsage(T.DynamicDrawUsage);g.setAttribute('position',a)
 return scene(new T.LineSegments(g,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.2,depthWrite:false,fog:false})))})()
specks.castShadow=false
function drawSpecks(){
 let fast=on&&!on.chute?clamp((on.V-16)/30,0,1):0;specks.visible=fast>0;if(!fast)return
 let a=specks.geometry.attributes.position,c=cam.position,wrap=(v,m,r)=>((v-m)%r+r*1.5)%r-r/2
 for(let i=0;i<SPECKS;i++){let x=wrap(hash(i,1)*ROOM[2],c.x,ROOM[2]),y=wrap(hash(i,2)*ROOM[1],c.y,ROOM[1]),z=wrap(hash(i,3)*ROOM[2],c.z,ROOM[2]),k=.012+.016*fast;if(hypot(x,y,z)<2.5)y+=3;a.setXYZ(i*2,x,y,z);a.setXYZ(i*2+1,x+vx*k,y+vy*k,z+vz*k)}
 a.needsUpdate=true;specks.position.copy(c);specks.material.opacity=.07+.2*fast}

// ================================================================ the view
// From the eyes, or with C from behind. The view turns along with the flight. The mouse looks round freely, and a moment
// after it rests the eyes come back to where the player is going.
const LOOK=1.1 // how far the head turns to either side, or the player would look into their own back
let seenYaw=0,seenPitch=0,wide=0,trail=null
function camera(x,z){
 if(!on){trail=null;return glide.camera(x,z)}
 let o=on,up=o.chute?.full||0,eyed=eyes_(o),away=o.chute?ease(o.chute.t/1.1):0,eye=hero.y+EYE+hero.eye-hero.dip-hero.duck,fast=clamp((o.V-14)/40,0,1)*(1-up),f=1-up
 wide=near(wide,(13*o.open*f+11*fast),4,frameT);cam.fov+=wide;cam.updateProjectionMatrix()
 if(!far)yaw=o.heading+clamp(angle(yaw-o.heading),-LOOK,LOOK)
 let t=hero.clock,low=height(),rush=clamp(1-low/26,0,1)*clamp((o.V-15)/20,0,1)*f,s=(.0012+.0045*fast*fast+.006*rush+.03*o.shake)*(o.open||0),jx=s*(sin(t*61)+.7*sin(t*97+1)),jy=s*(sin(t*71+2)+.6*sin(t*113))
 o.rush=rush
 if(far){
  let view=yaw,down=clamp(pitch*.9-.20+o.path*.55*(1-away),-1.4,.9),d=(2.7+o.V*.03)*(1-away)+10.5*away,rise=(.7+.2*fast)*(1-away)+3.0*away
  let k=1-Math.exp(-frameT*9);trail??={d,rise,down,bank:0};for(let [n,v] of [['d',d],['rise',rise],['down',down],['bank',o.bank]])trail[n]+=(v-trail[n])*k
  let c=cos(trail.down),X=x+sin(view)*trail.d*c,Z=z+cos(view)*trail.d*c,Y=eye+trail.rise-sin(trail.down)*trail.d
  cam.position.set(X,Math.max(Y,footing(X,Z)+.7),Z);cam.lookAt(x-sin(view)*2*f+jx*2,eye+.25+up*2.4+jy*2,z-cos(view)*2*f);cam.rotateZ(trail.bank*.22*f);return true}
 // a little behind the eyes, so that the arms and the front of the wings are in the picture. Looking down it goes back in front of the shoulders
 let nod=clamp(pitch+o.path*.62*f*ease(o.t/.7)+Math.max(0,o.nose-PI/2-.1)*.45*up+hero.jolt*.02,-1.5+.45*up,1.5),k=ease(o.open)*f*(1-eyed),h=o.heading,cp=cos(lies(o)),sp=sin(lies(o))
 let back=.14*k,over=.22*k
 cam.position.set(x+sin(h)*(back*cp+over*sp),eye-back*sp+over*cp,z+cos(h)*(back*cp+over*sp));o.tilt=nod-pitch;o.tip=o.bank*.5*f+o.lean*.4*up;cam.rotation.set(nod+jy,yaw+jx,o.tip+.006*sin(t*2.1)*o.open,'YXZ');return true}
function level(dt){ // after a landing the wide and tilted view becomes the usual one in a moment, not at once
 wide=near(wide,0,6,dt);if(wide>.05&&walk&&!glide.flying){cam.fov+=wide;cam.updateProjectionMatrix()}
 if(!rest)return
 rest.t+=dt;if(rest.t>.8||!walk||glide.flying){rest=null;return}
 let k=Math.exp(-rest.t*7);cam.rotateX(rest.tilt*k);cam.rotateZ(rest.roll*k)}
function eyes(dt){ // the look ahead comes back by itself
 let o=on;if(!o)return
 let off=angle(yaw-o.heading);if(Math.abs(off-seenYaw)+Math.abs(pitch-seenPitch)>.0015)o.still=0;else o.still+=dt
 if(o.still>1.5&&!o.chute){let k=1-Math.exp(-dt*2.2*ease((o.still-1.5)/.8));yaw-=off*k;pitch-=pitch*k}
 seenYaw=angle(yaw-o.heading);seenPitch=pitch}

// ================================================================ sounds, all made of noise
let sound_=null
const noise=()=>{let c=motorCtx,n=c.sampleRate*2,b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return b}
const volume=()=>muted?0:ambient9.value/60
function listen(){
 if(sound_||!motorCtx)return sound_
 let c=motorCtx,b=noise(),loop=()=>{let s=c.createBufferSource();s.buffer=b;s.loop=true;s.start(0,Math.random()*2);return s},chain=(...a)=>a.reduce((p,q)=>(p.connect(q),q)),pass=(type,f,Q=.7)=>{let o=c.createBiquadFilter();o.type=type;o.frequency.value=f;o.Q.value=Q;return o},gain=v=>{let g=c.createGain();g.gain.value=v;return g}
 let rush=gain(0),tone=pass('bandpass',400,.5),deep=gain(0),flap=gain(0),beat=gain(.5),lfo=c.createOscillator(),depth=gain(.5)
 chain(loop(),tone,rush,c.destination);chain(loop(),pass('lowpass',150),deep,c.destination);chain(loop(),pass('bandpass',850,.6),beat,flap,c.destination)
 lfo.type='sawtooth';lfo.frequency.value=17;chain(lfo,depth,beat.gain);lfo.start();return sound_={b,rush,tone,deep,flap,lfo}}
// The gains are set again in every frame and die away when the frames stop, as in a pause
function wind(){
 if(!on&&!sound_)return
 let q=listen();if(!q)return
 let o=on,now=motorCtx.currentTime,up=o?.chute?.full||0,V=o?o.V:0,k=(V/34)**1.6,set=(g,v)=>{g.gain.cancelScheduledValues(now);g.gain.setTargetAtTime(v*1.7*volume(),now,.08);g.gain.setTargetAtTime(0,now+.35,.1)}
 q.tone.frequency.setTargetAtTime(230+Math.min(V,62)*(26+16*(o?.rush||0)),now,.1);q.lfo.frequency.setTargetAtTime(11+V*.27,now,.1)
 set(q.rush,o?Math.min(.55,.13*k+.12*(o.rush||0)+.012):0);set(q.deep,o?Math.min(.8,.30*k*(1+.5*Math.max(0,-o.ctl))+.25*o.shake):0);set(q.flap,o?(1-up)*o.open*Math.min(.3,.045*k+.09*Math.max(0,-o.ctl)*Math.min(1,k)+.05*Math.abs(o.bank))+up*.02:0)}
function whoosh(long,from,to,loud){ // a puff of cloth and air
 let q=listen();if(!q||paused)return
 let c=motorCtx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),t=c.currentTime;s.buffer=q.b;f.type='lowpass';f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+long)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(loud*volume(),t+.02);g.gain.exponentialRampToValueAtTime(.0008,t+long);s.connect(f).connect(g).connect(c.destination);s.start(t,Math.random());s.stop(t+long+.05)}
function whump(){ // the parachute fills: a crack, a thud and the cells that slap open
 let q=listen();if(!q||paused)return
 whoosh(.10,5200,1400,.30);whoosh(.75,900,70,.85);[.12,.21,.29,.40,.52].forEach((d,i)=>setTimeout(()=>on&&whoosh(.08,2400-300*i,500,.2-.03*i),d*1000))
 let c=motorCtx,o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.frequency.setValueAtTime(74,t);o.frequency.exponentialRampToValueAtTime(34,t+.4);g.gain.setValueAtTime(.4*volume(),t);g.gain.exponentialRampToValueAtTime(.001,t+.45);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.5)
 hero.jolt=-4}
function zip(){ // pulled shut in one go: many small clicks, faster and higher
 let q=listen();if(!q)return
 let c=motorCtx,n=Math.floor(c.sampleRate*.62),b=c.createBuffer(1,n,c.sampleRate),d=b.getChannelData(0),p=0;for(let i=0;i<n;i++){let t=i/n;p+=(70+150*t)/c.sampleRate;d[i]=(Math.random()*2-1)*Math.exp(-(p%1)*7)*sin(PI*t)**.4}
 let s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.Q.value=1.1;f.frequency.setValueAtTime(2100,c.currentTime);f.frequency.linearRampToValueAtTime(4300,c.currentTime+.6);g.gain.value=.4*volume();s.connect(f).connect(g).connect(c.destination);s.start()}

// ================================================================ where it lies
// Beside the grass where the paragliders take off on Signal Hill, on the side of the car park, so that whoever comes to
// fly walks past it, and the slope to try it on is right there. The strip of orange cloth on a pole shows from the road.
const SPOT=(()=>{
 let {x,z,yaw:a,wide}=glide.sites.find(s=>s.id==='flysignal'),at=(r,f)=>{let X=x+cos(a)*r-sin(a)*f,Z=z-sin(a)*r-cos(a)*f;return[X,footing(X,Z),Z]}
 let [X,y,Z]=at(wide/2+1.4,-11),dx=footing(X-.6,Z)-footing(X+.6,Z),dz=footing(X,Z-.6)-footing(X,Z+.6)
 return{x:X,y,z:Z,up:V(dx/1.2,1,dz/1.2).normalize(),out:a,pole:at(wide/2+2.5,-11.6)}})()
const beside=()=>!owned&&walk&&hero.grounded&&hypot(person.x-SPOT.x,person.z-SPOT.z)<2.2&&Math.abs(hero.y-SPOT.y)<2.1
const left=(()=>{
 let g=new T.Group(),o=model(),box=(w,h,d,x,y,z,c,ry=0,rx=0)=>{let b=new T.BoxGeometry(w,h,d).rotateX(rx).rotateY(ry).translate(x,y,z),p=b.attributes.position,at=o.n;for(let i=0;i<p.count;i++){o.p.push(p.getX(i),p.getY(i),p.getZ(i));o.c.push(...c);o.uv.push(...PLAIN)}o.n+=p.count;for(let i of b.index.array)o.ix.push(at+i)}
 // a long bag, unzipped, its lid thrown back
 let bag=[.045,.05,.055];box(1.15,.05,.52,0,.03,0,bag);for(let s of [-1,1]){box(1.15,.16,.035,0,.10,s*.255,bag);box(.035,.16,.52,s*.565,.10,0,bag)}
 box(1.13,.02,.42,0,.13,-.46,[.07,.075,.08],0,.45);box(1.17,.012,.02,0,.185,.255,[.5,.48,.4])
 g.add(new T.Mesh(finish(o),cloth))
 // the suit in it, folded so that the picture shows, with the parachute and the helmet on top
 let full=new T.Group(),f=model(),A=9,B=13,at=sheet(f,A,B,()=>[1,1,1],(i,j)=>[.14+.72*j/(B-1),.98-.72*i/(A-1)],true)
 for(let i=0;i<A;i++)for(let j=0;j<B;j++){let u=j/(B-1)*2-1,v=i/(A-1)*2-1,edge=Math.max(Math.abs(u)**6,Math.abs(v)**6);f.p.splice((at+i*B+j)*3,3,u*.53,.20*(1-edge*.8)+.012*sin(u*11+v*4)+.01*sin(v*13-u*3),v*.235)}
 full.add(new T.Mesh(finish(f),cloth))
 let hat=helm.clone();hat.rotation.set(0,.7,0);hat.position.set(.36,.36,.02);hat.visible=true;full.add(hat)
 let pack=new T.Mesh(trunk.geometry,cloth);full.userData.pack=pack
 // a luggage label on the zip
 let cv=document.createElement('canvas');cv.width=256;cv.height=160;let c=cv.getContext('2d');c.fillStyle='#e9d9ae';c.fillRect(0,0,256,160);c.fillStyle='#fff8';c.fillRect(0,0,256,5);c.fillStyle='#5a4a2a';c.beginPath();c.arc(22,80,8,0,7);c.fill()
 c.fillStyle='#1d2b52';c.font='italic bold 34px "Comic Sans MS","Segoe Print","Bradley Hand",cursive';c.save();c.rotate(-.05);c.fillText('Run. Jump.',48,58);c.fillText('Arms out!',52,98);c.font='italic 23px "Comic Sans MS","Segoe Print","Bradley Hand",cursive';c.fillText('back by Monday',52,134);c.restore()
 let tx=CITY.drawnOnce(new T.CanvasTexture(cv));tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8
 let tag=new T.Mesh(new T.PlaneGeometry(.30,.19).rotateX(-PI/2+.32),new T.MeshLambertMaterial({map:tx,side:T.DoubleSide,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.12}));tag.position.set(-.24,.255,.12);tag.rotation.y=.16;full.add(tag)
 g.add(full);g.userData.full=full;scene(g);g.visible=true
 for(let m of [g.children[0],...full.children])m.receiveShadow=true
 return g})()
const ribbon=(()=>{
 let n=12,g=new T.BufferGeometry(),ix=[];for(let i=0;i<n;i++)ix.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3);g.setAttribute('position',new T.BufferAttribute(new Float32Array((n+1)*6),3).setUsage(T.DynamicDrawUsage));g.setIndex(ix)
 let m=scene(new T.Mesh(g,new T.MeshBasicMaterial({color:0xff5a0c,side:T.DoubleSide})));m.castShadow=false
 let stick=new T.Mesh(new T.CylinderGeometry(.012,.016,2.05,6).translate(0,1,0),new T.MeshLambertMaterial({color:0xb9bdbd}));dress(stick);stick.position.set(0,0,0);m.add(stick);return m})()
left.position.set(SPOT.x,SPOT.y,SPOT.z);left.quaternion.setFromUnitVectors(V(0,1,0),SPOT.up).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),SPOT.out+.35));ribbon.position.set(...SPOT.pole)
let clock_=0
// What shows it from far away until somebody has taken it: a banner on a pole, and orange smoke that rises above the hill
const lettered=(w,h,px,draw)=>{let cv=document.createElement('canvas');cv.width=w*px;cv.height=h*px;draw(cv.getContext('2d'),cv.width,cv.height);let t=CITY.drawnOnce(new T.CanvasTexture(cv));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.25})}
const flag=(()=>{
 let g=new T.Group(),W=1.15,H=4.6,cloth_=lettered(W,H,128,(c,w,h)=>{
  c.fillStyle='#ff5a0c';c.fillRect(0,0,w,h);c.fillStyle='#14181c';c.fillRect(0,h-w*.32,w,w*.32);c.translate(w/2,(h-w*.32)/2);c.rotate(-PI/2);c.fillStyle='#fff';c.font=`900 ${w*.72}px Arial`;c.textAlign='center';c.textBaseline='middle';c.fillText('WINGSUIT',0,w*.04,h*.86)})
 let pole=new T.Mesh(new T.CylinderGeometry(.03,.045,6.4,8).translate(0,3.2,0),new T.MeshLambertMaterial({color:0xb9bdbd}));g.add(pole)
 for(let turn of [0,PI]){let m=new T.Mesh(new T.PlaneGeometry(W,H),cloth_);m.rotation.y=turn;m.position.set(W/2+.05,4,turn?-.012:.012);g.add(m)}
 g.position.set(...SPOT.pole);g.position.x-=sin(SPOT.out)*1.2;g.position.z-=cos(SPOT.out)*1.2;g.rotation.y=SPOT.out;return scene(g)})()
const PUFFS=CITY.small?36:64,RISE_=130,smoke=(()=>{
 let cv=document.createElement('canvas');cv.width=cv.height=64;let c=cv.getContext('2d'),q=c.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,.75)');q.addColorStop(.5,'rgba(255,255,255,.35)');q.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=q;c.fillRect(0,0,64,64)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(PUFFS*3),3).setUsage(T.DynamicDrawUsage))
 let m=scene(new T.Points(g,new T.PointsMaterial({map:new T.CanvasTexture(cv),color:0xff6a1a,size:11,transparent:true,opacity:.5,depthWrite:false,fog:false})));m.castShadow=false;m.position.set(SPOT.pole[0]+cos(SPOT.out)*10,SPOT.pole[1],SPOT.pole[2]-sin(SPOT.out)*10);return m})() // a few steps to the side, out of the player's face
function drawSmoke(){
 let a=smoke.geometry.attributes.position,w=glide.wind;for(let i=0;i<PUFFS;i++){let u=(i/PUFFS+clock_/30)%1,k=1+u*5;a.setXYZ(i,w.x*u*u*18+k*.8*sin(i*2.4+clock_*.5),.6+u*RISE_,w.z*u*u*18+k*.8*cos(i*1.7+clock_*.4))}a.needsUpdate=true}
// The place on the map, and where fast travel to it puts the player: a few steps before the bag, with the car in the car park
const PIN=[SPOT.x,SPOT.z,'Wingsuit','flysuit',false,true],START_={x:SPOT.x+sin(SPOT.out)*4.5,z:SPOT.z+cos(SPOT.out)*4.5,yaw:SPOT.out,car:glide.sites.find(s=>s.id==='flysignal').car}
function mark(){let i=atlasPins.indexOf(PIN);if(owned&&i>=0)atlasPins.splice(i,1);else if(!owned&&i<0)atlasPins.push(PIN);if(owned&&atlasPick===PIN)pickAtlas(null)}
mark()
// It used to lie on the roof of the stadium. Whoever climbs up there for it finds a board that tells where it is now
const BOARDS=CITY.stadiumPlan.HATCH.map(({sp,end,g})=>{
 let W=1.5,H=.95,board=lettered(W,H,340,(c,w,h)=>{
  c.fillStyle='#ff5a0c';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.fillRect(w*.03,h*.045,w*.94,h*.91);c.textAlign='center';c.fillStyle='#14181c';c.font=`900 ${h*.17}px Arial`;c.fillText('WINGSUIT',w/2,h*.25);c.font=`700 ${h*.105}px Arial`;c.fillText('has moved to',w/2,h*.41)
  c.fillStyle='#d8480a';c.font=`900 ${h*.19}px Arial`;c.fillText('SIGNAL HILL',w/2,h*.63);c.fillStyle='#14181c';c.font=`600 ${h*.082}px Arial`;c.fillText('Next to the paragliders. It is on the map.',w/2,h*.83,w*.88)})
 let d=end-2.7,[x,y,z]=sp(d,0,g(d)),[u,,v]=sp(end+.5,0,0),o=new T.Group(),leg=new T.MeshLambertMaterial({color:0x4a4e50})
 let face_=new T.Mesh(new T.PlaneGeometry(W,H),board),back=new T.Mesh(new T.BoxGeometry(W+.04,H+.04,.03),leg);face_.position.set(0,.95,.02);back.position.set(0,.95,0);o.add(face_,back)
 for(let e of [-.55,.55]){let l=new T.Mesh(new T.BoxGeometry(.05,1.5,.05),leg);l.position.set(e,.6,-.04);o.add(l)}
 o.position.set(x,y,z);o.rotation.y=Math.atan2(u-x,v-z);return scene(o)})
const atBoard=()=>!owned&&walk&&hero.grounded&&BOARDS.some(o=>o.visible&&o.position.distanceTo(V(person.x,hero.y,person.z))<4)
function mini(m){if(!owned){m.fillStyle='#ff5a0c';m.strokeStyle='#fff';m.lineWidth=2.5;m.beginPath();m.arc(SPOT.x,SPOT.z,8,0,7);m.fill();m.stroke()}}
function drawSpot(x,z){
 for(let o of BOARDS)o.visible=!owned&&hypot(x-o.position.x,z-o.position.z)<160
 let away_=hypot(x-SPOT.x,z-SPOT.z);flag.visible=!owned&&away_<900;smoke.visible=!owned&&away_<3500;if(smoke.visible){smoke.material.size=11*Math.max(1,away_/450);smoke.material.opacity=Math.min(.8,.5+away_/5000);drawSmoke()} // thicker from far off, or nobody would see it from the city
 let d=hypot(x-SPOT.x,z-SPOT.z);left.visible=d<150;left.userData.full.visible=!owned;ribbon.visible=d<420;if(!ribbon.visible||d>260)return
 let a=ribbon.geometry.attributes.position,t=clock_,w=Math.atan2(glide.wind.x,glide.wind.z);for(let i=0;i<=12;i++){let u=i/12,s=u*1.5,sway=.16*u*sin(t*6.5-u*7)+.07*u*sin(t*11+u*5),X=sin(w)*s*.94+cos(w)*sway,Z=cos(w)*s*.94-sin(w)*sway,Y=1.98-.42*u*u+.05*u*sin(t*4.3-u*4);a.setXYZ(i*2,X,Y,Z);a.setXYZ(i*2+1,X,Y-.085,Z)}
 a.needsUpdate=true}
// The picture goes dark for a moment
const veil_=document.createElement('div');veil_.style.cssText='position:fixed;inset:0;z-index:3;background:#05080a;opacity:0;pointer-events:none;transition:opacity .28s';document.body.append(veil_)
let veiled=null
const veil=(long,then,hold)=>{veiled={t:0,long:.3+long,then,hold};veil_.style.opacity=1}
function give(){owned=true;keep('wingsuit','1');mark()}
function take(){
 veil(.45,()=>{give();say(CITY.touch?'Wingsuit on. Run off the edge, then tap Jump in the air to spread your arms':'Wingsuit on. Run off the edge, then press Space in the air to spread your arms',14)});hero.dip=.45;setTimeout(zip,180)}

// ================================================================ what the player reads
const gap='　 ·　 ',tip=document.createElement('div');tip.id='suittip9';tip.className='hint9';tip.style.cssText='left:50%;top:24%;transform:translateX(-50%);width:max-content;max-width:84vw;text-align:center';document.body.append(tip)
document.head.insertAdjacentHTML('beforeend','<style>@media(max-height:480px){#suittip9{left:calc(50% + 20px)!important;top:20px!important;transform:translateX(-50%) translateX(-60px)!important;max-width:calc(100vw - 480px)!important}}</style>') // on a phone held sideways, between the round map and the buttons
const kmh=()=>Math.round(on.V*3.6)
function hint(){
 if(on){
  let up=Math.max(0,Math.round(height())),o=on;if(o.edge)return `${up} m up${gap}Turning back at the edge of the map`
  if(o.chute)return `${up} m up${gap}A D　Steer${gap}S　Brake, and slow down to land${gap}W　Faster${gap}C　View${gap}E　Let go`
  return up<LOW+6&&o.t>2?`${up} m up${gap}S　Slow down${gap}Space　Roll as you land`:`${up} m up${gap}${kmh()} km/h${gap}A D　Steer${gap}W　Dive${gap}S　Pull up${gap}Space　Parachute${gap}C　View`}
 if(ready&&airborne())return 'Space　Spread your arms'
 if(noteT>0)return note
 if(beside())return 'E　Put on the wingsuit'
 if(atBoard())return `The wingsuit is on Signal Hill${gap}M　Map`
 if(ready&&flights<6)return `Run off the edge${gap}Space in the air　Spread your arms`
 return glide.hint()}
function tips(){ // the same for a touch screen, which has no line of keys
 let t='';if(CITY.touch&&showTouch.checked&&walk)t=on?on.chute?on.chute.t<5&&flights<4?'Pull the stick down to slow down and land':'':height()<LOW+6&&on.t>2?'Pull down to slow down, tap Jump to roll':on.t<7&&flights<4?'Stick up dives, down pulls up. Jump opens the parachute':'':ready&&airborne()?'Tap Jump to spread your arms':noteT>0?note:beside()?'Tap Use to put on the wingsuit':atBoard()?'The wingsuit is on Signal Hill, see the map':ready&&flights<6?'Run off the edge, then tap Jump in the air':''
 if(tip.textContent!==t&&t)tip.textContent=t;tip.classList.toggle('on',!!t)}
const button=()=>on?on.chute?'Let go of the parachute (E)':'Open the parachute (E)':beside()?'Put on the wingsuit (E)':glide.button()

// ================================================================ every frame
let frameT=1/60
function frame(dt,x,z){
 clock_+=dt;frameT=Math.max(dt,1e-3);noteT=Math.max(0,noteT-dt);glide.frame(dt,x,z)
 if(on&&!walk){canopy.visible=false;stop()}
 if(veiled){let v=veiled;v.t+=dt;if(v.t>v.long){veiled=null;veil_.style.opacity=0;v.then()}}
 if(owned&&walk&&!on&&hero.grounded&&hero.mode==='foot'&&!onfoot.carrier&&!mall?.on&&onfoot.inBounds(x,z))home=[x,hero.y,z]
 if((readyT-=dt)<0){readyT=.2;ready=!on&&owned&&(airborne()?hero.air>.15&&canSpread():canJump())}
 dressUp(owned)
 if(on)eyes(dt);else level(dt)
 wind();drawSpot(x,z);drawSpecks();tips()
 if(on||gone||canopy.visible)drawCanopy(dt)}

const own=value=>({value,writable:true}),get=f=>({get:f})
CITY.glide=Object.create(glide,{start:own(id=>id==='flysuit'?START_:glide.start(id)),step:own(step),frame:own(frame),key:own(key),camera:own(camera),hint:own(hint),button:own(button),
 view:own(()=>{if(on){far=!far;keep('wingsuit-view',far?'far':'near')}else glide.view()}),arm:own((i,loose,F,N)=>on?loose:glide.arm(i,loose,F,N)),
 short:get(()=>on?on.chute?'Let go':'Parachute':beside()?'Put on':''),flying:get(()=>!!on||glide.flying),paragliding:get(()=>glide.flying),speed:get(()=>on?on.V:undefined)})
// More lines for Flying in the pause menu, in the form of KEYS in city/pause.js, once the suit has been found
const KEYS=[
 ['Space','With the wingsuit, spread your arms in the air. Press again for the parachute','Jump'],
 ['W S','Dive, and pull up. Pull up just before landing',['Stick up or down','Dive, and pull up. Pull up just before landing']],
 ['Space','Close to the ground, roll as you land','Jump']]
return {mini,get keys(){return owned?KEYS:[]},give,take,spread,spot:SPOT,left,me,pose,canJump,canSpread,forget(){owned=false;mark();flights=0;keep('wingsuit','0');keep('wingsuit-flights',0)},get owned(){return owned},get on(){return !!on},get state(){return on},get home(){return home},get far(){return far},set far(v){far=v}}})()
