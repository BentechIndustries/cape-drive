'use strict'
// ---------------------------------------------------------------- the view from the driver's seat
// The inside of the Golf as the driver sees it: a dashboard with working dials, doors, a mirror, pedals and legs. It
// is only drawn in this view, in place of the plain dashboard that the car shows from outside.
// CITY.camera switches views. The numbers in `view`: 0 behind the car, 1 further back, 2 on the bonnet, 3 inside.
{
const INSIDE=3,ORDER=[0,INSIDE,1,2],EYE=new T.Vector3(.34,1.165,.25)
const room=new T.Group();room.name='cabin';room.visible=false;hull.add(room)
const BLACK=0x1c1e21,SOFT=0x2c2e32,GREY=0x43464b,CHROME=0xb9bdc0
// where the dials sit: seen through the upper half of the steering wheel, square to the eye
const FACE=[.34,.838,-.372],BACK=-Math.atan2(EYE.y-FACE[1],EYE.z-FACE[2])
{
 let k=kit(),slab=(c,w,h,d,r,x,y,z,rx=0,ry=0,rz=0,both=false,m='cloth')=>k.solid(m,c,block3(w,h,d,r),x,y,z,rx,ry,rz,both)
 // dashboard: a padded top up to the windscreen, an upright face and the shelf under it
 slab(BLACK,1.47,.05,.45,.022,0,.893,-.635,.03)
 slab(SOFT,.86,.19,.05,.02,-.3,.795,-.42,-.08);slab(SOFT,.16,.19,.05,.02,.655,.795,-.42,-.08)
 slab(BLACK,1.46,.035,.3,.016,0,.69,-.5,.05);slab(BLACK,1.46,.05,.03,.014,0,.7,-.35,.05)
 slab(BLACK,1.46,.3,.03,.01,0,.53,-.72)
 // hood over the dials, open towards the driver
 slab(BLACK,.43,.03,.22,.014,.34,.935,-.485);for(let s of [-1,1])slab(BLACK,.03,.17,.16,.013,.34+s*.2,.85,-.45,-.12)
 slab(BLACK,.4,.03,.12,.013,.34,.752,-.42)
 // vents: a pair in the middle, one at each end
 for(let [x,w] of [[-.13,.13],[.02,.13],[-.645,.12],[.655,.12]]){
  slab(0x08090a,w,.062,.012,.005,x,.84,-.391,-.08);for(let y of [.822,.834,.846,.858])slab(GREY,w-.014,.005,.012,.002,x,y,-.386+(.84-y)*.08,.35)
  slab(GREY,.007,.05,.008,.002,x,.84,-.378,-.08)}
 // radio, heater and switches between them
 slab(0x08090a,.19,.052,.012,.004,-.055,.762,-.385,-.08);for(let s of [-1,1])k.solid('trim',GREY,new T.CylinderGeometry(.012,.013,.022,18),-.055+s*.078,.762,-.372,PI/2)
 for(let i=0;i<5;i++)slab(GREY,.015,.011,.012,.002,-.091+i*.018,.75,-.376)
 for(let i=0;i<4;i++)slab(0x08090a,.028,.028,.014,.004,-.225-i*.036,.84,-.388,-.08)
 // the lid in front of the passenger, with its catch
 k.ribbon('trim',0x050506,[[-.24,.735],[-.24,.8],[-.57,.8],[-.57,.735],[-.24,.735]].map(([x,y])=>({p:[x,y,-.3925-(y-.795)*.08],n:[0,0,1]})),.004,{both:false})
 slab(CHROME,.05,.012,.008,.003,-.405,.785,-.39,0,0,0,false,'metal')
 // console, gear lever gaiter and handbrake
 slab(BLACK,.21,.17,.3,.03,0,.62,-.4,-.25);slab(BLACK,.2,.04,.6,.018,0,.605,-.14)
 k.solid('cloth',0x141516,new T.ConeGeometry(.062,.1,20),0,.665,-.2);slab(SOFT,.035,.035,.26,.014,.03,.655,.16,.16);k.solid('cloth',0x08090a,new T.SphereGeometry(.02,14,10),.03,.675,.03)
 // doors: card, top roll, armrest, pocket, window winder and catch
 for(let [z0,z1] of [[-.72,.325],[.345,1.42]]){let l=z1-z0,z=(z0+z1)/2
  slab(SOFT,.025,.56,l,.01,.742,.61,z,0,0,0,true);slab(BLACK,.05,.04,l,.018,.738,.893,z,0,0,0,true);slab(0x4a4d54,.012,.2,l-.12,.005,.728,.72,z,0,0,0,true)}
 slab(BLACK,.07,.045,.4,.02,.7,.665,-.06,.04,0,0,true);slab(BLACK,.05,.13,.5,.02,.715,.41,-.3,0,0,0,true)
 k.solid('metal',CHROME,new T.CylinderGeometry(.016,.018,.02,18),.715,.58,-.2,0,0,PI/2,true);k.rod('metal',CHROME,[[.704,.58,-.2],[.698,.56,-.15],[.696,.545,-.11]],.006,true);k.solid('trim',BLACK,new T.SphereGeometry(.013,12,8),.683,.545,-.11,0,0,0,true)
 slab(CHROME,.012,.024,.09,.005,.722,.8,-.42,0,0,0,true,'metal')
 // sun visors, mirror and the lamp in the roof
 for(let s of [-1,1])slab(0x5c5f63,.38,.014,.13,.006,s*.3,1.338,-.1,-.16)
 slab(BLACK,.235,.066,.022,.01,0,1.243,-.262,.1,.22);k.rod('trim',BLACK,[[0,1.255,-.275],[0,1.3,-.25],[0,1.33,-.2]],.006);slab(0xcfd2cc,.1,.016,.05,.007,0,1.35,.12)
 // trim along the edge of the roof, over the seam between roof and sides
 k.rod('cloth',GREY,[[0,-.262],[.2,-.257],[.4,-.24],[.52,-.222],[.585,-.195],[.61,-.13],[.614,.2],[.612,.7],[.606,1.2],[.6,1.3],[.56,1.35],[.4,1.375],[0,1.39]].map(([x,z])=>[x,1.334,z]),.014,true,6)
 // pedals
 for(let [x,w,h,y] of [[.235,.055,.05,.47],[.335,.06,.05,.47],[.44,.045,.12,.44]]){slab(0x0a0b0c,w,h,.014,.005,x,y,-.6,-.5);k.rod('trim',0x1d1f21,[[x,y,-.61],[x,y+.12,-.67]],.007)}
 // the driver from the knees down
 for(let s of [-1,1]){let x=.34+s*.1,X=.34+s*.085
  let A=new T.Vector3(x,.62,-.12),B=new T.Vector3(X,.43,-.45),d=B.clone().sub(A),g=new T.CapsuleGeometry(.058,d.length(),6,16),e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()),'YXZ'),m=A.add(B).multiplyScalar(.5)
  k.solid('cloth',0x27303e,g,m.x,m.y,m.z,e.x,e.y,e.z)
  slab(HERO.wrap,.088,.075,.25,.034,X,.405,-.52,.5);slab(0xeeeae0,.09,.022,.255,.01,X,.373,-.535,.5)}
 k.build(room,carMats)}
// the face of the mirror. It shows the sky and light around the car, not the traffic behind: that would mean drawing the city twice.
const glass9=new T.MeshStandardMaterial({color:0x8d979c,metalness:1,roughness:.08,envMap:env,envMapIntensity:.8})
{let g=new T.PlaneGeometry(.21,.05),m=new T.Mesh(g,glass9);m.position.set(.003,1.244,-.2495);m.rotation.set(.1,.22,0,'YXZ');room.add(m)}
// ---- dials
const SWEEP=2.36,W=1024,H=384,TOP=200,REVS=7
function faces(lit){return g=>{
 g.fillStyle=lit?'#000':'#0b0c0e';g.fillRect(0,0,W,H);g.textAlign='center';g.textBaseline='middle'
 let dial=(x,y,r,n,step,label,name,size,red=Infinity,span=SWEEP)=>{
  if(!lit){g.fillStyle='#060708';g.beginPath();g.arc(x,y,r+8,0,7);g.fill();g.strokeStyle='#4b5054';g.lineWidth=5;g.stroke()}
  for(let i=0;i<=n;i++){let t=-span+2*span*i/n,big=i%step===0,q=big?.84:.91;g.strokeStyle=g.fillStyle=i>=red?'#ff4a2a':lit?'#a9d8b4':'#f2f2ea';g.lineWidth=big?6:3
   g.beginPath();g.moveTo(x+sin(t)*r*.98,y-cos(t)*r*.98);g.lineTo(x+sin(t)*r*q,y-cos(t)*r*q);g.stroke()
   if(big){g.font=`bold ${size}px Arial`;g.fillText(label(i),x+sin(t)*r*.66,y-cos(t)*r*.66)}}
  g.fillStyle=lit?'#a9d8b4':'#c9ccc6';g.font='bold 20px Arial';g.fillText(name,x,y+r*.42)}
 dial(212,192,170,20,2,i=>i*10,'km/h',27)
 dial(812,192,170,28,4,i=>i/4,'x1000 r/min',36,25)
 dial(512,108,78,12,3,i=>i?(i+5)%12+1:'','',24,99,PI)
 // fuel and water, which stay where they are
 for(let [y,a,b,at] of [[262,'E','F',.7],[326,'C','H',.45]]){
  g.fillStyle=lit?'#7fae8c':'#e8e8e0';g.font='bold 20px Arial';g.fillText(a,428,y);g.fillText(b,596,y);for(let i=0;i<5;i++)g.fillRect(450+i*30,y-9,4,18)
  g.fillStyle='#ff5a2c';g.fillRect(448+at*124,y-15,6,30)}}}
const card=new T.MeshStandardMaterial({map:picture(W,H,faces(false)),emissiveMap:picture(W,H,faces(true)),emissive:0xffffff,emissiveIntensity:0,roughness:.6,envMap:env,envMapIntensity:.25})
const board=new T.Group();board.position.set(...FACE);board.rotation.x=BACK;room.add(board)
const wide9=.35,tall=wide9*H/W,at=(x,y)=>[(x/W-.5)*wide9,(.5-y/H)*tall];board.add(new T.Mesh(new T.PlaneGeometry(wide9,tall),card))
const red=new T.MeshStandardMaterial({color:0xff4a22,emissive:0xff3a14,emissiveIntensity:.35,roughness:.6}),white=new T.MeshStandardMaterial({color:0xf2f2ea,emissive:0xa9d8b4,emissiveIntensity:.1,roughness:.6})
function needle(x,y,long,w,m){
 let o=new T.Mesh(new T.BoxGeometry(w,long*1.2,.0015),m),turn=new T.Group();o.position.y=long*.4;turn.add(o);turn.position.set(...at(x,y),.004);board.add(turn);return turn}
const speedo=needle(212,192,.052,.0024,red),revs=needle(812,192,.052,.0024,red),hours=needle(512,108,.014,.003,white),minutes=needle(512,108,.021,.002,white)
for(let [x,r] of [[212,.0075],[812,.0075],[512,.004]]){let o=new T.Mesh(new T.CylinderGeometry(r,r,.004,20),carMats.trim);o.geometry.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(o.geometry.attributes.position.count*3).fill(.01),3));o.rotation.x=PI/2;o.position.set(...at(x,x===512?108:192),.005);board.add(o)}
// ---- gear lever, with the golf ball on top
const lever=new T.Group();lever.position.set(0,.64,-.2);room.add(lever)
{let k=kit();k.rod('metal',0x9a9fa2,[[0,0,0],[0,.13,.02]],.006);k.solid('trim',0xf1f0ea,new T.SphereGeometry(.0225,20,14),0,.148,.022);k.build(lever,carMats)
 // its dimples, dark spots spread evenly over the ball
 let n=70,dots=new T.InstancedMesh(new T.CircleGeometry(.0021,8),new T.MeshStandardMaterial({color:0xb4b3ab,roughness:.9}),n),m=new T.Matrix4(),o=new T.Object3D()
 for(let i=0;i<n;i++){let y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),t=i*2.39996;o.position.set(r*cos(t),y,r*sin(t)).multiplyScalar(.0227);o.lookAt(o.position.x*2,o.position.y*2,o.position.z*2);o.updateMatrix();dots.setMatrixAt(i,o.matrix)}
 dots.position.set(0,.148,.022);lever.add(dots)}
// ---- the middle of the steering wheel
const badge=new T.MeshStandardMaterial({color:0xa0a4a6,map:picture(128,128,g=>{g.scale(.25,.25);roundel(g)}),transparent:true,alphaTest:.3,roughness:.4,envMap:env,envMapIntensity:.6})
const hub=new T.Group();hub.visible=false;helm.add(hub)
{let k=kit();k.solid('trim',BLACK,block3(.15,.085,.03,.014),0,-.004,.016);k.solid('trim',BLACK,new T.CylinderGeometry(.03,.034,.012,24),0,0,.032,PI/2)
 for(let s of [-1,1])k.solid('trim',GREY,new T.CylinderGeometry(.008,.009,.008,14),s*.055,0,.033,PI/2)
 k.build(hub,carMats)
 let o=new T.Mesh(new T.PlaneGeometry(.036,.036),badge);o.position.z=.0385;hub.add(o)}
for(let g of [room,hub])g.traverse(o=>{if(o.isMesh)o.castShadow=false})

// ---- the hands and forearms you have on foot, closed around the rim
const flesh=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,envMap:env,envMapIntensity:.45}),own=[],plainArms=[]
arms.forEach((m,i)=>{
 let o=onfoot.arms[i],root=o.bones[0].clone(true),bones=[],hand=new T.SkinnedMesh(o.hand.geometry,flesh),fore=new T.Mesh(o.fore.geometry,flesh)
 root.position.set(0,0,0);root.traverse(b=>{b.rotation.set(0,0,0);bones.push(b)});hand.add(root);hand.updateMatrixWorld(true);hand.bind(new T.Skeleton(bones))
 plainArms.push(...m.hand.children,...m.fore.children);own.push(hand,fore)
 // fingers away from the driver, palm to the hub; the rim lies across the roots of the fingers
 let F=new T.Vector3(-.2,.7*m.s,-1).normalize(),Y=new T.Vector3(1,0,0).addScaledVector(F,-F.x).normalize(),X=new T.Vector3().crossVectors(Y,F)
 hand.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,Y,F));hand.position.set(0,-.027,.084).applyQuaternion(hand.quaternion).negate()
 for(let f=0;f<4;f++)[.8,1.45,.95].forEach((c,j)=>bones[1+f*3+j].rotation.x=c)
 let side=m.s;[[.4,.55],[.35,-.1],[.25,-.1]].forEach(([x,y],j)=>bones[13+j].rotation.set(x,side*y,0))
 fore.rotation.set(-PI/2,0,0);fore.scale.z=.9
 m.hand.add(hand);m.fore.add(fore)
 for(let q of [hand,fore]){q.visible=q.castShadow=false;q.receiveShadow=true;q.frustumCulled=false}})

// ---- what moves
const GATE=[[0,0],[-.13,-.12],[-.13,.12],[0,-.12],[0,.12]],spin=new T.Euler(0,0,0,'YXZ'),turnQ=new T.Quaternion()
// light bounces around in a real car, and the bonnet is not all sky from up close
// and at night there is no sky to reflect. [material, strength in here]; outside they get back what they had.
const TONES=[[carMats.lining,.6],[carMats.paint,.4],[carMats.cloth,.5],[carMats.trim,.6],[carMats.metal,1.1],[flesh,.45],[glass9,.8],[badge,.6]].map(q=>[...q,q[0].envMapIntensity])
let lit=false,revving=0,heave=0,side=0,was=0,rate=0
const toward=(from,to,dt,k)=>from+(to-from)*(1-Math.exp(-dt*k))
function pose(dt){
 let on=view===INSIDE&&!walk,golf=ours===GOLF // another car has its own dashboard, see city/garage.js
 room.visible=on&&golf;hub.visible=on&&!ours.wheel;head.visible=!on;plainDash.visible=!room.visible;if(!golf)CITY.garage.inside(on)
 for(let o of own)o.visible=on;for(let o of plainArms)o.visible=!on
 if(on||lit)for(let [m,here,there] of TONES)m.envMapIntensity=on?here*(.14+.86*skyU.day.value):there
 if(on!==lit){lit=on;carMats.lining.color.setHex(on?0x54575b:0x17181a)}
 if(!on||ours.wheel)return // the supercar has a display instead
 let share=Math.min(1.1,measured/[1,9,17,26,42][gearNum]/ours.geared),gas=keys.w||keys.arrowup
 revving=toward(revving,850+(shiftTime>0?.75:1)*5300*share+(gas?250:0),dt,9)
 speedo.rotation.z=SWEEP-2*SWEEP*clamp(measured*3.6/TOP,0,1);revs.rotation.z=SWEEP-2*SWEEP*clamp(revving/1000/REVS,0,1)
 hours.rotation.z=-hour/12*2*PI;minutes.rotation.z=-(hour%1)*2*PI
 let [x,z]=v<-.1?[.13,.12]:measured<.3?GATE[0]:GATE[gearNum];lever.rotation.z=toward(lever.rotation.z,-x,dt,14);lever.rotation.x=toward(lever.rotation.x,z,dt,14)
 card.emissiveIntensity=.04+.75*night;red.emissiveIntensity=.35+.6*night;white.emissiveIntensity=.1+.6*night}
// The head is fixed to the car, apart from a little give when it speeds up, brakes and turns.
function look(dt){
 orbit=clamp(Math.atan2(sin(orbit),cos(orbit)),-2.5,reversing.on?2.8:2.5);pitch=clamp(pitch,-1.1,.6);followYaw=a
 if(dt){rate=toward(rate,clamp((v-was)/dt,-12,12),dt,10);was=v}
 heave=toward(heave,rate*.0028,dt,7);side=toward(side,clamp(steer*measured*.006,-.035,.035),dt,5)
 // looking back, you lean towards the middle to see past the headrest
 let back=clamp((Math.abs(orbit)-1.2)/.9,0,1);back*=back*(3-2*back)
 let {body,seat}=ours,E=seat||EYE;body.updateWorldMatrix(true,false)
 cam.position.set(E.x+side-.2*back,E.y-.01*Math.abs(side)/.035,E.z+heave-.06*back).applyMatrix4(body.matrixWorld)
 turnQ.setFromRotationMatrix(body.matrixWorld);spin.set(pitch-.1,orbit+clamp(steer,-.5,.5)*.16,0)
 cam.quaternion.setFromEuler(spin).premultiply(turnQ)}

// ---- choosing and locking the view
let before=null
const straight=()=>{orbit=pitch=lookHold=0;followYaw=a;zoom=1}
CITY.camera={INSIDE,pose,look,EYE,room,moving:[board,lever], // moving: what city/garage.js takes along into another car
 get inside(){return view===INSIDE},
 get locked(){return before!==null},
 // the view to go back to, which is also the one to remember when the page is reloaded
 get own(){return before??view},
 next(){if(before!==null||walk)return false;view=ORDER[(ORDER.indexOf(view)+1)%ORDER.length];straight();return true},
 // For missions: lock() keeps the player in first person, in the car as well as on foot, until unlock() gives them back
 // the view they had. While it is locked, C and the camera button do nothing.
 lock(){if(before===null){before=view;if(view!==INSIDE){view=INSIDE;straight()}}},
 unlock(){if(before!==null){if(view!==before){view=before;straight()}before=null}}}
camera9.onclick=()=>{CITY.camera.next();camera9.blur()}
}
