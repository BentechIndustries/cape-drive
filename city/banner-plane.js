'use strict'
// An Easter egg: a small plane with a long banner behind it. It only comes while the player is under the paraglider, by
// day, on some flights and never on the first moment of one. It passes close by, then goes to and fro along the seafront
// between Three Anchor Bay and Camps Bay, waits for whoever chases it, and can be caught by the banner (E). Nothing in
// the game says so before the player is within reach. The plane and the banner are modelled by eye on a picture of
// the real one over Sea Point: a white tail-wheel plane, a dark cloth, wide white letters and two gold stars
// above them, all drawn here.
//
// city/paragliding.js calls frame() in every frame and carry() while the player hangs from the banner.
// To look at it: take off, then CITY.banner.come() in the console.
CITY.banner=(()=>{
const {hero}=onfoot,V3=T.Vector3
const EVERY=.34,LATEST=3 // the share of flights it comes to, and after how many without it, it surely does
const SOON=[14,40] // seconds after take-off
const SPEED=13,TOWING=17,TURN=95 // metres a second, alone and with somebody on the banner; the tightest turn, in metres
const ROPE=30,LONG=36,HIGH=6,REACH=8,ARM=.40,EYE=1.68
const LOW=85,RIDE=62,TOP=330,CLEAR=75 // heights over the sea, and over the ground below
const angle=t=>Math.atan2(sin(t),cos(t)),near=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-dt*k))

// ---------------------------------------------------------------- the way along the coast
// The waterline from north to south, by eye. One lane runs 70 m off it and the way back 150 m further out.
const SHORE_=[[470,-690],[300,-470],[150,-180],[70,30],[-10,215],[-230,330],[-430,480],[-650,680],[-690,900],[-730,1130],[-905,1400],[-895,1620],[-790,1840],[-690,2060],[-730,2300],[-830,2560],[-1000,2790],[-960,3000],[-830,3200]]
const LANES=(()=>{
 let line=new T.CatmullRomCurve3(SHORE_.map(([x,z])=>new V3(x,0,z)),false,'centripetal').getSpacedPoints(90)
 let lane=off=>line.map((p,i)=>{let a=line[Math.max(0,i-3)],b=line[Math.min(90,i+3)],l=hypot(b.x-a.x,b.z-a.z);return [p.x-(b.z-a.z)/l*off,p.z+(b.x-a.x)/l*off]})
 return [...lane(70),...lane(220).reverse()]})()
const closest=(x,z,from=0,to=LANES.length)=>{let best=from,d=1e9;for(let i=from;i<to;i++){let q=hypot(LANES[i][0]-x,LANES[i][1]-z);if(q<d){d=q;best=i}}return [best,d]}

// ---------------------------------------------------------------- the plane, a high-wing two-seater that flies towards -z
const scene=o=>{o.visible=false;o.frustumCulled=false;o.userData.still=true;o.userData.solid=false;o.userData.moves=true;S.add(o);return o}
const plane=scene(new T.Group()),prop=new T.Group()
{
 const p=[],c=[],white=[1,1,1],navy=[.035,.06,.09],dark=[.03,.035,.04],glass=[.05,.09,.12],metal=[.35,.36,.38]
 const quad=(k,A,B,C,D)=>{for(let v of [A,B,C,A,C,D]){p.push(...v);c.push(...k)}}
 const add=(g,k,x,y,z,rx=0,ry=0,rz=0)=>{g=(g.index?g.toNonIndexed():g).applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z));let a=g.attributes.position;for(let i=0;i<a.count;i++){p.push(a.getX(i),a.getY(i),a.getZ(i));c.push(...k)}}
 const rod=(a,b,w,k)=>{let d=new V3(...b).sub(new V3(...a)),g=new T.CylinderGeometry(w,w,d.length(),5).applyQuaternion(new T.Quaternion().setFromUnitVectors(new V3(0,1,0),d.clone().normalize()));add(g,k,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)}
 // the body: rings of eight points, [z, half the width, underside, top]
 const rings=[[-2.45,.20,-.22,.16],[-2.3,.38,-.42,.30],[-1.35,.43,-.50,.36],[-.95,.44,-.52,.62],[-.55,.44,-.52,.86],[.75,.43,-.50,.86],[1.35,.36,-.43,.50],[3,.21,-.24,.38],[4.1,.06,-.04,.32]]
 const ring=([z,w,lo,hi])=>[[-.55,0],[.55,0],[1,.25],[1,.68],[.6,1],[-.6,1],[-1,.68],[-1,.25]].map(([a,b])=>[a*w,lo+(hi-lo)*b,z])
 for(let i=1;i<rings.length;i++){let a=ring(rings[i-1]),b=ring(rings[i]);for(let k=0;k<8;k++){
  let n=(k+1)%8,cabin=i>=4&&i<=6,k_=i<=2&&(k===0||k===1||k===7)?navy:cabin&&k>2&&k<6?glass:white // dark under the nose, and a roof of glass
  quad(k_,a[k],a[n],b[n],b[k])
  if(cabin&&(k===2||k===6)&&i<6){let s=k===2?1:-1,x=s*.452;quad(glass,[x,.12,rings[i-1][0]+.06],[x,Math.min(rings[i-1][3],.80)-.06,rings[i-1][0]+.1],[x,.74,rings[i][0]-.05],[x,.12,rings[i][0]-.05])}}}
 {let a=ring(rings[0]);for(let k=1;k<7;k++)quad(dark,a[0],a[k+1],a[k],a[0])}
 // a wing section from s to e: chord, thickness and rounded ends. Upright ones make the fin.
 const slab=(half,front,back,y,thick,k,below,upright)=>{
  let N=10,at=(u,f,h)=>{let end=Math.sqrt(Math.max(0,1-Math.max(0,(Math.abs(u)-.86)/.14)**2)),m=(front+back)/2,z=m+(front-m+(back-front)*f)*(.45+.55*end),x=u*half,Y=y+h*thick*(.35+.65*end);return upright?[Y-y,y+(u+1)*half,z+(u+1)*.28]:[x,Y+Math.abs(x)*.022,z]}
  let over=[[0,.1],[.12,.72],[.35,1],[.7,.55],[1,.04]],under=[[0,.1],[.2,-.18],[1,0]]
  for(let i=0;i<N;i++){let u=i/N*2-1,v=(i+1)/N*2-1
   for(let [list,flip] of [[over,0],[under,1]])for(let j=1;j<list.length;j++){let [f,h]=list[j-1],[F,H]=list[j],q=[at(u,f,h),at(v,f,h),at(v,F,H),at(u,F,H)];quad(flip?below:k,...flip?q.reverse():q)}}}
 slab(5.35,-1.0,.6,.88,.20,white,navy);slab(1.45,3.15,4.05,.2,.07,white,white);slab(.68,3.0,4.15,.2,.08,white,white,true)
 for(let s of [-1,1]){
  rod([s*.42,-.42,-.55],[s*2.6,.92,-.6],.035,white);rod([s*.42,-.42,.35],[s*2.6,.92,.2],.03,white)
  rod([s*.35,-.45,-.75],[s*.88,-1.02,-.85],.045,white);rod([s*.35,-.45,-.05],[s*.88,-1.02,-.85],.035,white)
  add(new T.CylinderGeometry(.36,.36,.24,16),dark,s*.95,-1.05,-.85,0,0,PI/2);add(new T.CylinderGeometry(.12,.12,.26,8),metal,s*.95,-1.05,-.85,0,0,PI/2)}
 rod([0,.1,3.7],[0,-.2,4.1],.025,metal);add(new T.CylinderGeometry(.12,.12,.08,10),dark,0,-.22,4.12,0,0,PI/2)
 add(new T.SphereGeometry(.13,8,6),[.32,.2,.13],0,.48,-.25);add(new T.BoxGeometry(.4,.45,.25),navy,0,.12,-.2) // the pilot
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
 plane.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x24272a})))
 let nose=new T.Mesh(new T.SphereGeometry(.17,10,7).scale(1,1,1.3),new T.MeshLambertMaterial({color:0x20262c}));nose.position.set(0,-.03,-2.5);plane.add(nose)
 // two blades that turn too fast to see are a faint disc with two darker streaks
 let disc=new T.Mesh(new T.CircleGeometry(.98,28),new T.MeshBasicMaterial({color:0x20262a,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false})),blade=new T.Mesh(new T.PlaneGeometry(1.9,.13),new T.MeshBasicMaterial({color:0x14181a,transparent:true,opacity:.4,side:T.DoubleSide,depthWrite:false}))
 prop.add(disc,blade);prop.position.set(0,-.03,-2.56);plane.add(prop)
 plane.traverse(o=>{o.frustumCulled=false;o.userData.still=true;o.userData.solid=false})}

// ---------------------------------------------------------------- the banner and its rope
// Both sides of the cloth can be read, so the picture holds both, one above the other: the white strips are at the end
// that trails, whichever side shows. The points move in every frame, but there are few of them.
const COLS=CITY.small?28:44,ROWS=3
const print=(()=>{
 let W=CITY.small?1024:2048,H=Math.round(W*HIGH/LONG),cv=document.createElement('canvas');cv.width=W;cv.height=H*2;let g=cv.getContext('2d')
 const word=[...'MAVERICKS'],END=.045,DARK='#414c59',tall=.46*H,wide=1.22 // the letters' height, and how much wider than usual they are
 g.font=`bold ${H}px Arial,Helvetica,sans-serif`;g.textBaseline='alphabetic';let k=tall/(g.measureText('E').actualBoundingBoxAscent||H*.72),sizes=word.map(c=>g.measureText(c).width*k*wide)
 for(let side of [0,1]){
  let from=side?END*W:0,room=W*(1-END),edge=.028*W,gap=(room-2*edge-sizes.reduce((a,b)=>a+b))/(word.length-1),x=from+edge
  g.fillStyle=DARK;g.fillRect(0,side*H,W,H);g.fillStyle='#f6f8f9'
  word.forEach((c,i)=>{g.save();g.translate(x,side*H+H*.92);g.scale(k*wide,k);g.fillText(c,0,0);g.restore();x+=sizes[i]+gap})
  g.fillStyle='#d2a75f';for(let s of [-1,1]){ // two stars over the middle of the word
   g.beginPath();for(let i=0;i<10;i++){let a=i*PI/5,r=H*(i%2?.075:.18);g.lineTo(from+room/2+s*.072*room+r*sin(a),side*H+H*.265-r*cos(a))}g.fill()}
  g.fillStyle='#f6f8f9';let end=side?0:W-END*W;g.clearRect(end,side*H,END*W,H);for(let i=0;i<5;i++)g.fillRect(end,side*H+H*(i+.06)/5,END*W,H*.88/5)} // five loose strips
 let t=CITY.drawnOnce(new T.CanvasTexture(cv));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})()
const cloth=(()=>{
 let n=(COLS+1)*(ROWS+1),g=new T.BufferGeometry(),uv=[],ix=[]
 for(let s of [0,1])for(let i=0;i<=COLS;i++)for(let j=0;j<=ROWS;j++)uv.push(s?1-i/COLS:i/COLS,(s?0:.5)+(.004+.992*j/ROWS)/2)
 for(let s of [0,1])for(let i=0;i<COLS;i++)for(let j=0;j<ROWS;j++){let a=s*n+i*(ROWS+1)+j,b=a+ROWS+1;ix.push(...s?[a,a+1,b,b,a+1,b+1]:[a,b,a+1,b,b+1,a+1])}
 for(let [name,k] of [['position',3],['normal',3]]){let a=new T.BufferAttribute(new Float32Array(n*2*k),k);a.setUsage(T.DynamicDrawUsage);g.setAttribute(name,a)}
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix)
 let m=new T.MeshLambertMaterial({map:print,emissive:0xffffff,emissiveMap:print,emissiveIntensity:.32,alphaTest:.5});return scene(new T.Mesh(g,m))})()
const SAG=5,LINES=SAG+4 // the rope in five pieces, the pole at the front of the cloth and three lines to it
const ropes=scene(new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5),new T.MeshLambertMaterial({color:0x3a3d40}),LINES))

// ---------------------------------------------------------------- flying it
const STEP_=2,KEPT=64 // the way it came, a point every two metres, newest at `head`. The banner follows along that.
const trail=new Float32Array(KEPT*3)
let on=null,riding=null,clock_=0,flight=null,without=0,load=0
const V=(x=0,y=0,z=0)=>new V3(x,y,z),a_=V(),b_=V(),c_=V(),grip_=V(),side_=V()
function note(x,y,z){on.head=(on.head+1)%KEPT;trail.set([x,y,z],on.head*3)}
// where the plane was `d` metres ago
function back(d,v){
 let o=on;if(d<o.over){let k=o.over?d/o.over:0,i=o.head*3;return v.set(o.x+(trail[i]-o.x)*k,o.y+(trail[i+1]-o.y)*k,o.z+(trail[i+2]-o.z)*k)}
 let q=(d-o.over)/STEP_,n=Math.min(KEPT-2,Math.floor(q)),f=Math.min(1,q-n),i=(o.head-n+KEPT)%KEPT*3,j=(o.head-n-1+KEPT)%KEPT*3
 return v.set(trail[i]+(trail[j]-trail[i])*f,trail[i+1]+(trail[j+1]-trail[i+1])*f,trail[i+2]+(trail[j+2]-trail[i+2])*f)}
// A point of the cloth: `u` from its front to its end, `h` from the lower edge up. It hangs under the plane, ripples
// more towards the end, and is pulled down where somebody holds on.
function point(u,h,v){
 let d=ROPE+u*LONG,t=clock_;back(d+3,b_);back(d-3,v);let dx=v.x-b_.x,dz=v.z-b_.z,l=hypot(dx,dz)||1
 back(d,v);let wide=(.12+.75*u)*(1-.45*load),wave=wide*(sin(d*.42-t*5.2+h*.8)+.4*sin(d*.95-t*8.3+h*1.7))+.25*u*sin(t*.9)
 v.x-=dz/l*wave;v.z+=dx/l*wave
 let pull=riding||on.let?load*Math.exp(-(((u-on.at)*LONG/7)**2)):0
 v.y+=-5.5*(1-Math.exp(-d/18))+(h-.5)*HIGH+(.10+.25*u)*sin(d*.33-t*3.1)-pull*(1.5-.9*h)-load*1.2
 return v}
function start(x,y,z,heading){
 on={x,y,z,heading,bank:0,vy:0,speed:SPEED,phase:'meet',t:0,head:0,over:0,at:.5,lane:0,wag:0,let:false,free:0}
 for(let i=KEPT-1;i>=0;i--)note(x+sin(heading)*i*STEP_,y,z+cos(heading)*i*STEP_)
 load=0;aim.setFromProjectionMatrix(m_.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))}
const aim=new T.Frustum(),m_=new T.Matrix4(),ball=new T.Sphere()
const seen=(x,y,z,r=45)=>{aim.setFromProjectionMatrix(m_.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));ball.center.set(x,y,z);ball.radius=r;return aim.intersectsSphere(ball)}
// It turns up some 550 m off on the sea side, behind the player's back if there is a way, with nothing in between.
function come(){
 if(!walk||!CITY.glide.paragliding||riding)return false
 let {x,z}=person,y=Math.max(LOW,hero.y+5),best=null
 for(let r of [560,700])for(let a of [PI*.12,PI*.88,PI*.3,PI*.7,PI*.5]){ // from north to south, by way of the west
  let X=x-sin(a)*r,Z=z-cos(a)*r,high=-1e9;for(let k=0;k<=10;k++)high=Math.max(high,gnd(X+(x-X)*k/10*.85,Z+(z-Z)*k/10*.85))
  let cost=Math.max(0,high+CLEAR-y)*.1+(seen(X,y,Z)?3:0)+r/900;if(!best||cost<best.cost)best={X,Z,cost,high}}
 y=Math.max(y,best.high+CLEAR);start(best.X,y,best.Z,Math.atan2(best.X-x,best.Z-z));return true}
function leave(){if(riding)CITY.glide.release();on=null;plane.visible=cloth.visible=ropes.visible=false}
function advance(dt){
 let o=on,{x,z}=person,far=hypot(o.x-x,o.z-z),flying=CITY.glide.paragliding,tx,tz,want
 clock_+=dt;o.t+=dt;load=near(load,riding?1:0,riding?3:1.2,dt)
 if(o.phase==='meet'){ // past the player, on the side of the sea
  let fx=-sin(o.heading),fz=-cos(o.heading),ahead=(x-o.x)*fx+(z-o.z)*fz
  o.pass??=fz<0?-1:1;tx=x-fz*o.pass*42;tz=z+fx*o.pass*42;want=Math.max(LOW,hero.y+4)
  if(ahead<60){tx=o.x+fx*90;tz=o.z+fz*90} // straight on, so that the banner passes by as well
  if(ahead<-25||o.t>80||!flying||riding){o.phase='coast';let south=-cos(o.heading)>0,half=LANES.length/2;o.lane=south?closest(o.x,o.z,0,half)[0]:closest(o.x,o.z,half)[0]}}
 if(o.phase==='coast'){
  let n=LANES.length,at=()=>LANES[o.lane];for(let i=0;i<4&&hypot(at()[0]-o.x,at()[1]-o.z)<75;i++)o.lane=(o.lane+1)%n
  // it turns round for somebody it has left behind, into the lane the other way
  o.stay=(o.stay||0)-dt
  if(!riding&&flying&&far>420&&far<2200&&o.stay<0&&(x-o.x)*-sin(o.heading)+(z-o.z)*-cos(o.heading)<0){o.lane=n-1-o.lane;o.stay=40}
  ;[tx,tz]=at();want=riding?RIDE:flying&&far<1000?clamp(hero.y-6,LOW,TOP):130}
 let turn=clamp(angle(Math.atan2(o.x-tx,o.z-tz)-o.heading)*.6,-o.speed/TURN,o.speed/TURN);o.turn=near(o.turn||0,turn,1.2,dt);o.heading+=o.turn*dt
 o.speed=near(o.speed,riding?TOWING:SPEED,.4,dt)
 // well over whatever lies ahead
 if((o.look=(o.look||0)-dt)<=0){o.look=.4;o.floor=-1e9;for(let d=0;d<=320;d+=40){let g=gnd(o.x-sin(o.heading)*d,o.z-cos(o.heading)*d);if(g>1)o.floor=Math.max(o.floor,g+CLEAR-d*.12)}}
 let up=Math.max(want,o.floor)-o.y;o.vy=near(o.vy,clamp(up*.25,riding?-3:-1.5,o.floor>o.y?5:2),.9,dt)
 let go=o.speed*dt;o.x-=sin(o.heading)*go;o.z-=cos(o.heading)*go;o.y+=o.vy*dt;o.over+=go;while(o.over>=STEP_){o.over-=STEP_;note(o.x+sin(o.heading)*o.over,o.y,o.z+cos(o.heading)*o.over)}
 o.wag=Math.max(0,o.wag-dt)
 // it is only there for paragliders: gone once nobody flies and nobody looks, and at dusk
 let over=!flying||hour<7||hour>SUN.set+.6;if(!riding&&(over||far>2600)&&(far>3000||!seen(o.x,o.y,o.z,80)))leave()}

// ---------------------------------------------------------------- holding on
// How far along the cloth the player can take hold, or null
function within(){
 if(!on||riding||!walk||clock_<on.free)return null // not again straight after letting go
 let best=null,near_=REACH,y=hero.y+2;if(hypot(on.x-person.x,on.z-person.z)>ROPE+LONG+REACH+5)return null
 for(let i=1;i<24;i++){let u=i/24;point(u,0,a_);let d=hypot(a_.x-person.x,a_.z-person.z,Math.max(0,a_.y-y,y-a_.y-HIGH));if(d<near_){near_=d;best=u}}
 return best}
// The player hangs from the lower edge, on the side of the sea, and so looks through under the cloth at the city.
const facing=()=>{point(Math.min(1,on.at+.08),0,b_);point(Math.max(0,on.at-.08),0,c_);let to=Math.atan2(b_.x-c_.x,b_.z-c_.z);return to+(riding?.side??1)*PI/2}
function hold(){
 let u=within();if(u===null)return false
 on.at=u;on.let=true;on.wag=1.6;let land=-PI/2;riding={t:0,from:[person.x,hero.y,person.z],lean:-.1,swing:0,side:1}
 if(cos(facing()-land)<0)riding.side=-1
 riding.face=facing();clothSound();return true}
function carry(dt){
 let r=riding;r.t+=dt;advance(dt);if(!on||!riding)return false
 // the body swings back in the wind, and more in a turn
 let rest=.30+.05*sin(clock_*1.9);r.swing+=((rest-r.lean)*5.5-r.swing*1.1)*dt;r.lean+=r.swing*dt
 let face=facing(),spin=angle(face-r.face);r.face=face;yaw+=spin;r.spin=spin/Math.max(dt,1e-4)
 point(on.at,0,grip_);tilt()
 let e=ease(r.t/.55),eye=side_.set(sin(face)*.27,-ARM,cos(face)*.27).applyQuaternion(r.q).add(grip_)
 let x=r.from[0]+(eye.x-r.from[0])*e,y=r.from[1]+(eye.y-EYE-r.from[1])*e,z=r.from[2]+(eye.z-r.from[2])*e
 vx=dt?(x-person.x)/dt:0;vz=dt?(z-person.z)/dt:0;vy=0;person.x=x;person.z=z
 hero.y=hero.top=hero.took=y;hero.clock+=dt;hero.grounded=false;hero.air=1;hero.pace=on.speed;hero.roll=.05*sin(clock_*1.3);for(let k of ['eye','dip','duck','tilt','jolt'])hero[k]*=Math.exp(-dt*6);running=false;stride*=Math.exp(-dt*6)
 onfoot.settle();return true}
// The lean of the hanging body: its feet trail behind, along the cloth
const axis=V();function tilt(){let r=riding;axis.set(-sin(r.face),0,-cos(r.face));return (r.q??=new T.Quaternion()).setFromAxisAngle(axis,r.lean*-r.side)}
function letGo(){let o=on;riding=null;if(o){o.stay=8;o.wag=2.5;o.free=clock_+3};return o&&{heading:o.heading,speed:o.speed}}
// Both hands on the edge, above the head
function arm(i,loose,F,N){
 let q=riding?ease(riding.t/.4):0;if(!q)return loose
 let s=i?1:-1,mix=(a,b)=>a+(b-a)*q;F.lerp(a_.set(-s*.08,1,-.25),q);N.lerp(b_.set(-s*.1,.25,-1),q)
 return [mix(loose[0],s*.21),mix(loose[1],ARM-.09),mix(loose[2],-.29),loose[3].map((c,k)=>mix(c,[1.35,1.7,.9][k])),mix(loose[4],0)]}

// ---------------------------------------------------------------- sound: a small engine, heard from about 600 m
let engine=null
function drone(){
 if(!motorCtx||!on&&!engine||muted&&!engine)return
 let c=motorCtx,now=c.currentTime
 if(!engine){
  let gain=c.createGain(),low=c.createBiquadFilter();gain.gain.value=0;low.type='lowpass';low.frequency.value=700;low.connect(gain).connect(CITY.mix('street'))
  let tones=[[1,.5,'sawtooth'],[2.01,.3,'square'],[.5,.35,'triangle']].map(([k,v,type])=>{let o=c.createOscillator(),g=c.createGain();o.type=type;g.gain.value=v;o.connect(g).connect(low);o.start();return [o,k]});engine={gain,low,tones,far:0}}
 let far=on?hypot(on.x-cam.position.x,on.y-cam.position.y,on.z-cam.position.z):1e4,come=clamp((engine.far-far)*6,-30,30);engine.far=near(engine.far,far,6,.016)
 let level=muted||!on?0:.085*Math.min(1,(60/(far+25))**1.25)*clamp((650-far)/200,0,1)*ambient9.value/60
 for(let [o,k] of engine.tones)o.frequency.setTargetAtTime(74*k*(1+come/340)*(riding?1.09:1),now,.12)
 engine.low.frequency.setTargetAtTime(240+90000/(far+110),now,.1);engine.gain.gain.cancelScheduledValues(now);engine.gain.gain.setTargetAtTime(level,now,.15);engine.gain.gain.setTargetAtTime(0,now+.35,.1)}
function clothSound(){impactSound('land',3,person)}

// ---------------------------------------------------------------- every frame
const lineM=new T.Matrix4(),lineQ=new T.Quaternion(),UP=V(0,1,0),span=V(),mid=V()
const line=(n,a,b,w)=>{let l=span.subVectors(b,a).length()||1e-3;lineQ.setFromUnitVectors(UP,span.divideScalar(l));mid.addVectors(a,b).multiplyScalar(.5).sub(ropes.position);ropes.setMatrixAt(n,lineM.compose(mid,lineQ,span.set(w,l,w)))}
const hook=V(),knot=V(),low=V(),high=V(),half=V()
function draw_(){
 let o=on,far=hypot(o.x-cam.position.x,o.z-cam.position.z);plane.visible=cloth.visible=ropes.visible=true
 o.bank=near(o.bank,clamp(Math.atan(o.turn*o.speed/9.8)*1.3,-.5,.5),4,.016)
 plane.position.set(o.x,o.y+.12*sin(clock_*.8),o.z);plane.rotation.set(clamp(o.vy/o.speed,-.25,.25)+.05,o.heading,o.bank+.22*sin(o.wag*7)*Math.min(1,o.wag),'YXZ');prop.children[1].rotation.z=clock_*31
 plane.updateMatrixWorld()
 // the cloth, in metres from its own front, so that it stays exact far from the middle of the map
 point(0,.5,knot);cloth.position.copy(knot);ropes.position.copy(knot)
 let p=cloth.geometry.attributes.position,q=cloth.geometry.attributes.normal,n=p.count/2,R=ROWS+1
 for(let i=0,k=0;i<=COLS;i++)for(let j=0;j<R;j++,k++){point(i/COLS,j/ROWS,a_).sub(knot);p.setXYZ(k,a_.x,a_.y,a_.z);p.setXYZ(n+k,a_.x,a_.y,a_.z)}
 for(let i=0,k=0;i<=COLS;i++)for(let j=0;j<R;j++,k++){
  let l=Math.max(0,i-1)*R+j,r=Math.min(COLS,i+1)*R+j,d=i*R+Math.max(0,j-1),u=i*R+Math.min(ROWS,j+1)
  a_.set(p.getX(r)-p.getX(l),p.getY(r)-p.getY(l),p.getZ(r)-p.getZ(l));b_.set(p.getX(u)-p.getX(d),p.getY(u)-p.getY(d),p.getZ(u)-p.getZ(d));a_.cross(b_).normalize();q.setXYZ(k,a_.x,a_.y,a_.z);q.setXYZ(n+k,-a_.x,-a_.y,-a_.z)}
 p.needsUpdate=q.needsUpdate=true
 // lines stay as wide as about a pixel from afar
 let w=Math.max(.018,far*.00045);hook.set(0,-.2,4.15).applyMatrix4(plane.matrixWorld);point(0,0,low);point(0,1,high);back(ROPE-4,knot);knot.y=(low.y+high.y)/2+.2
 c_.copy(hook);for(let i=1;i<=SAG;i++){let k=i/SAG;half.lerpVectors(hook,knot,k).y-=4.4*k*(1-k);line(i-1,c_,half,w);c_.copy(half)}
 line(SAG,knot,low,w*.8);line(SAG+1,knot,high,w*.8);line(SAG+2,knot,point(0,.5,c_),w*.8);line(SAG+3,low,high,Math.max(.05,w));ropes.instanceMatrix.needsUpdate=true}
function frame(dt){
 let flying=CITY.glide.paragliding
 if(flying&&!flight){let due=Math.random()<EVERY||without>=LATEST-1;flight={t:0,at:due?SOON[0]+Math.random()*(SOON[1]-SOON[0]):Infinity};without=due?without:without+1}
 else if(!flying&&flight&&!CITY.glide.falling)flight=null
 if(flight&&!on&&(flight.t+=dt)>flight.at&&hour>7.5&&hour<SUN.set){if(closest(person.x,person.z)[1]<1500){flight.at=Infinity;without=0;come()}else flight.t=flight.at-3}
 if(on&&!riding)advance(dt)
 drone();if(on)draw_()}
return {frame,come,within,hold,carry,letGo,arm,leave,lanes:LANES,get riding(){return riding},get state(){return on}}})()
