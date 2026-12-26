// Car guards. There is one in every real car park, and none on the streets.
// When the player drives by slowly, the nearest one goes to a free bay, waves the car in and helps with hand signals. While
// the player is away they watch the car. T, or a button on a touch screen, tips them. It is only a gesture, since the
// game has no money. Whoever steals a car in front of them has them running after it, and armed response on the way.
// They remember it: carjackers stay away from a guard who was tipped, and one who got nothing grumbles.
//
// All of them are invented. The bodies come from PEOPLE_PACK, with a reflective vest made from their own shirt.
CITY.guards=(()=>{
const MOST=CITY.small?2:3          // at most so many at once
const SEEN=112                     // set up this far from the player
const LOT=8,ACROSS=20              // a car park has at least so many bays, and none further than this from the next
const SHIFT=[7,23]                 // the hours they work
const SLOW=9,CALL=42               // they wave to a car slower than this, in m/s, and nearer than this
const ROUND=[45,25]                // how far from where they stand they go to help with a bay, and on a stroll
const TIP=[3.4,5.5]                // how near they have to be for a tip, on foot and from the car
const V3=T.Vector3,chance=(a,b)=>a+Math.random()*(b-a),any=l=>l[Math.floor(Math.random()*l.length)]
const angle=(from,to)=>Math.atan2(sin(to-from),cos(to-from)),off=(o,x,z)=>hypot(o.x-x,o.z-z)

// ---------------------------------------------------------------- who they are
// body: one of the twelve, by number. dye: skin, shirt, trousers, shoes and hair
const CREW=[
 {name:'Sipho',body:0,dye:[0xffffff,0x55606b,0xb9c4d0,0xb0aca4,0x2e2724],scale:1,
  hello:['Molo! There is a good spot right here.'],bye:['Sharp sharp! Drive safe.']},
 {name:'Mama Thandi',body:9,dye:[0xffffff,0x7d5f86,0x9aa0ad,0xc9c2b8,0xa9a6a2],scale:.98,girth:1.3,
  hello:['Come, my dear, I kept this one for you.'],bye:['Go well! And put on your seat belt.'],grumble:['Not even a smile? I stood in the sun for you!']},
 {name:'Uncle Faizel',body:3,dye:[0xffffff,0xb8a88c,0xa79c86,0xffffff,0xb9b6b0],scale:1.02,girth:1.15,
  hello:['Salaam! Best parking in Cape Town, this one.'],bye:['Shukran! Greet the family.'],grumble:['Yoh. And I even chased the seagulls off your bonnet.']},
 {name:'Blessing',body:4,dye:[0xffffff,0x8f9a86,0xffffff,0xffffff,0x2a2320,0x25344f],scale:1,
  hello:['Good day! Plenty of space here, come see.'],bye:['Be blessed! See you next time.']},
 {name:'Papa Jean',body:0,dye:[0xd2c6c0,0xe6dcc6,0x6a6660,0x5a4a40,0xc9c7c4],scale:1.05,girth:1.1,
  hello:['Bonjour! This place, it is perfect for you.'],come:['Doucement, doucement…'],stop:['Voilà! Stop.'],bye:['Merci! Bonne route!'],grumble:['Ah non! For parking like that, nothing?']},
 {name:'Oom Gert',body:2,dye:[0xf6e6dc,0x8c9aa6,0xb7a98c,0xb09a86,0xd6d2ca],scale:.99,girth:1.2,
  hello:['Môre! Bring her in here, plenty of room.'],stop:['Whoa! Lekker, just there.'],bye:['Mooi ry! Enjoy the day.'],grumble:['Ag, never mind. My knees do this for free.']},
 {name:'Lindiwe',body:9,dye:[0xf2e4dc,0x4a7f86,0xffffff,0xffffff,0x2a2422],scale:1,
  hello:['Hey! You are lucky, one spot left.'],bye:['Enjoy! Nice car, by the way.']},
 {name:'Tendai',body:3,dye:[0xb99a8a,0x84483f,0x7b8696,0xcfcac2,0x2b2523],scale:1.03,
  hello:['Hello hello! Parking this side.'],bye:['Thank you, travel well!']}]
const SAYS={
 hello:['Parking here! Right here!','I have a space for you!'],
 come:['Come, come, come…','Still coming, lots of room…','Nice and easy, come…'],
 side:['This way a bit, this way…','A little to this side…'],stop:['Stop, stop! Perfect.','That’s it! Stop there.'],
 good:['Beautiful parking!','Ten out of ten.'],watch:['I’m watching it for you.','It’s safe with me. Take your time.','Go enjoy, I’ll look after it.'],
 back:['Still here, not a scratch.','Welcome back! All safe.'],
 thanks:['Thank you so much!','Ah, you are a star!','Appreciate it, really.'],bye:['Drive safely!'],
 grumble:['Haibo! Not even a coin?','Eish… and I watched it so nicely.','Okay, okay. I see how it is.'],
 grudge:['You again… Fine, park here.','I remember you. Maybe today, hm?'],friend:['My favourite driver! Come, come!','Ah, it’s you! Best spot for you.'],
 thief:['Hey! That is not your car!','Stop! Thief!','Haibo! I am watching that car!','Get out of there! Now!','That car belongs to somebody!'],
 radio:['Armed response? Somebody stole a car here!','Control, come in! A car is being stolen!'],
 hurt:['Hey! I’m only here to help!']}

// What they think of the player, by place: 1 after a tip, -1 after nothing
const KEY='cape-drive-guards';let mind={};try{mind=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
function remember(id,n){delete mind[id];mind[id]=n;for(let k of Object.keys(mind).slice(0,-60))delete mind[k];try{localStorage.setItem(KEY,JSON.stringify(mind))}catch{}}

// ---------------------------------------------------------------- the vest
// The triangles of the shirt once more, a little further out, with a picture of a vest on them. The outline is cut out by
// the see-through parts of that picture: the front on its left half, the back on its right.
const LOW=.98,HIGH=1.56,WIDE=.27
function vestPicture(hue,[above,below],ink='#20262b'){
 let c=document.createElement('canvas');c.width=512;c.height=256;let g=c.getContext('2d'),X=(x,back)=>128+(back?256:0)+x/WIDE*128,Y=y=>256*(HIGH-y)/(HIGH-LOW)
 for(let back of [0,1]){
  g.save();g.beginPath();g.rect(back*256,0,256,256);g.clip()
  g.fillStyle=hue;g.fillRect(back*256,0,256,Y(1.0))
  g.fillStyle='#d9dde0';for(let y of [1.09,1.21])g.fillRect(back*256,Y(y+.045),256,Y(y)-Y(y+.045))
  for(let s of [-1,1])g.fillRect(X(s*.115,back)-10,0,20,Y(1.21))
  if(back){g.fillStyle=ink;g.font='900 25px Arial';g.textAlign='center';g.fillText(above,X(0,1),Y(1.395));g.fillText(below,X(0,1),Y(1.34),92)}
  else{g.fillStyle='#30363a';g.fillRect(X(0)-1.5,0,3,Y(1))}
  g.globalCompositeOperation='destination-out'
  g.beginPath();g.moveTo(X(-.075,back),0);g.lineTo(X(.075,back),0);g.lineTo(X(0,back),Y(back?1.47:1.33));g.fill() // the neck
  g.restore()}
 let t=new T.CanvasTexture(c);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const vestMaterial=(hue,words=['CAR','GUARD'],ink)=>clothMaterial(vestPicture(hue,words,ink))
function clothMaterial(picture){
 let m=folkMaterial(picture),older=m.onBeforeCompile
 // part 5 is never dyed, but shines like an eye; cloth does not
 m.onBeforeCompile=(s,r)=>{older.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('?.18:roughness','?.6:roughness').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.07;')}
 m.customProgramCacheKey=()=>'car guard';return m}
// own: the material with the picture. low: how far down that picture goes. A jacket covers the top of the trousers as well
function vested(from,own,low=LOW,jacket=false){
 let p=new V3(),n=new V3()
 return {...from,lods:from.lods.map(m=>{
  let a=m.geometry.attributes,ix=m.geometry.index,count=a.position.count,g=new T.InstancedBufferGeometry(),extra=[],to=new Map(),index=[...ix.array]
  let shirt=i=>{let arm=0;for(let j=0;j<4;j++){let k=a.boneAt.getComponent(i,j);if(k>2&&k<9)arm+=a.boneBy.getComponent(i,j)}
   let part=a.part.getX(i),y=a.position.getY(i);return part>.5&&part<(jacket?2.5:1.5)&&arm<.55&&y>(jacket?low:.82)&&y<HIGH&&Math.abs(a.position.getX(i))<.235}
  for(let t=0;t<ix.count;t+=3){let v=[0,1,2].map(k=>ix.getX(t+k));if(!v.every(shirt))continue
   let back=v.reduce((s,i)=>s+a.normal.getZ(i),0)<0?1:0 // a point on the side belongs to both halves
   for(let i of v){let k=i*2+back;if(!to.has(k)){to.set(k,count+extra.length);extra.push([i,back])}index.push(to.get(k))}}
  for(let k of ['position','normal','part','uv','boneAt','boneBy','fist','fistTurn']){
   let old=a[k];if(!old)continue
   let size=old.itemSize,out=new Float32Array((count+extra.length)*size);for(let i=0;i<count;i++)for(let c=0;c<size;c++)out[i*size+c]=old.getComponent(i,c)
   extra.forEach(([i,back],e)=>{let o=(count+e)*size;p.fromBufferAttribute(a.position,i)
    if(k==='position'){n.fromBufferAttribute(a.normal,i);p.addScaledVector(n,.019);out.set([p.x,p.y,p.z],o)}
    else if(k==='part')out[o]=5
    else if(k==='uv'){let u=clamp(p.x/WIDE*.25+.25,.004,.496);out[o]=back?1-u:u;out[o+1]=(HIGH-p.y)/(HIGH-low)}
    else for(let c=0;c<size;c++)out[o+c]=old.getComponent(i,c)})
   g.setAttribute(k,new T.BufferAttribute(out,size))}
  g.setIndex(index);g.addGroup(0,ix.count,0);g.addGroup(ix.count,index.length-ix.count,1)
  let rows=new T.InstancedBufferAttribute(new Float32Array(FOLK_MAX),1);rows.setUsage(T.DynamicDrawUsage);g.setAttribute('row',rows)
  let mesh=new T.InstancedMesh(g,[m.material,own],FOLK_MAX);mesh.customDepthMaterial=m.customDepthMaterial;mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.count=0;mesh.visible=mesh.userData.solid=false;S.add(mesh);return mesh})}}
const LOOK=20,HUES={0:'#c9e52b',2:'#ff7a1c',3:'#c9e52b',4:'#ff7a1c',9:'#c9e52b'} // their places in `folk`: 20 and the number of the body
let ready=false
folkLoading?.then(()=>{if(!folk.ready)return;for(let i in HUES)folk[LOOK+ +i]=vested(folk[i],vestMaterial(HUES[i]));ready=true}) // now, so that prepare() has the materials too

// The same vest in another colour and with other words on the back, for people of another file. place: where in `folk` it goes.
// It shares the shapes of the guards' own
function reworded(place,body,hue,words,ink){
 let own=vestMaterial(hue,words,ink),from=folk[LOOK+body]
 folk[place]={...from,lods:from.lods.map(m=>{
  let g=new T.InstancedBufferGeometry(),rows=new T.InstancedBufferAttribute(new Float32Array(FOLK_MAX),1);for(let k in m.geometry.attributes)g.setAttribute(k,m.geometry.attributes[k])
  rows.setUsage(T.DynamicDrawUsage);g.setAttribute('row',rows);g.setIndex(m.geometry.index);for(let q of m.geometry.groups)g.addGroup(q.start,q.count,q.materialIndex)
  let mesh=new T.InstancedMesh(g,[m.material[0],own],FOLK_MAX);mesh.customDepthMaterial=m.customDepthMaterial;mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.count=0;mesh.visible=mesh.userData.solid=false;S.add(mesh);return mesh})}}

// ---------------------------------------------------------------- places for them
// The car parks met so far. bays: [x, z, r, whether it is free]. post: the guard's place, once it is known
const lots=[],known=new Set(),bayCells=bucket(ACROSS)
function addBays(list){
 for(let b of list){
  let [x,z]=b,mine=null;b.lot=null
  for(let o of new Set([-1,0,1].flatMap(i=>[-1,0,1].flatMap(j=>[...bayCells.at(x+i*ACROSS,z+j*ACROSS)]))))if(o.lot!==mine&&hypot(o[0]-x,o[1]-z)<ACROSS){
   if(!mine){mine=o.lot;continue}
   let [big,small]=mine.bays.length<o.lot.bays.length?[o.lot,mine]:[mine,o.lot] // this bay joins two of them
   for(let q of small.bays){q.lot=big;big.bays.push(q)}
   if(!big.post)big.post=small.post;else if(small.post?.h&&!big.post.h){big.post=small.post}else if(small.post?.h&&!small.post.h.brawl)dismiss(small.post)
   lots.splice(lots.indexOf(small),1);mine=big}
  if(!mine)lots.push(mine={bays:[],post:null,again:0})
  b.lot=mine;mine.bays.push(b);bayCells.add(x,z,x,z,b)}}
addBays([...vacant.filter(b=>b[3]===true).map(([x,z,r])=>[x,z,r,true]),...standing.filter(o=>o.lot===true&&!o.town&&o.level===undefined).map(o=>[o.x,o.z,o.r,false])])
vacant=null
const onPavement=(x,z)=>roadAt(x,z)[0]>.45&&!circleHit(x,z,.3)&&!houseAt(x,z)&&!deckAt(x,z,1e9)&&inside(x,z,perimeter)
const wayTo=(p,q)=>{let l=hypot(q.x-p.x,q.z-p.z),n=Math.ceil(l/.5);for(let i=1;i<n;i++)if(!onPavement(p.x+(q.x-p.x)*i/n,p.z+(q.z-p.z)*i/n))return false;return true}
const isFree=b=>!fixedCarHit(b.x,b.z,b.r)&&!nearbyCars.some(o=>{let x=o.x-b.x,z=o.z-b.z;return o.speed<.5&&Math.abs(x*b.u+z*b.w)<4.3&&Math.abs(z*b.u-x*b.w)<1.7})
// a bay with the spot where the guard stands: at its head or behind it
function bayOf([x,z,r]){
 if(!fitsUnder(x,z,1.9,2)||fixedCarHit(x,z,r)||CITY.traffic?.crosses(x,z,r,.9,2))return null
 let u=-sin(r),w=-cos(r),b={x,z,r,u,w}
 for(let f of [3.3,-3.3])for(let e of [0,1.2,-1.2]){let X=x-w*e+u*f,Z=z+u*e+w*f;if(onPavement(X,Z)){b.at={x:X,z:Z};return b}}
 return null}
// the same for a bay of a car park, worked out once. Where there was no spot, what stands round it may still have been loading
function bayAt(b){if(!b.bay&&!(b.again>clock_)){b.bay=bayOf(b);b.again=clock_+20}return b.bay}
// The place for the guard of a car park, as near its middle as there is a free bay, or null
function postAt({bays:all}){
 let X=0,Z=0;for(let [x,z] of all){X+=x/all.length;Z+=z/all.length}
 let list=all.filter(b=>b[3]).sort((p,q)=>hypot(p[0]-X,p[1]-Z)-hypot(q[0]-X,q[1]-Z)),first=null,bays=[]
 for(let b of list){
  if(first&&off(first,b[0],b[1])>32)continue
  let bay=bayAt(b);if(!bay||first&&!wayTo(first.at,bay.at))continue
  first||=bay;bays.push(bay);if(bays.length>7)break}
 if(!first)return null
 let {x,z}=first.at;return {id:Math.round(x)+','+Math.round(z),x,z,bays,who:CREW[Math.floor(hash(x,z)*8)],h:null}}

// ---------------------------------------------------------------- a guard
const on=[] // those who are out now
function arrive(p){
 let {who,x,z}=p,b=p.bays[0],col=v=>new T.Color(v),dye=who.dye.slice(0,5).map(col)
 let h={x,z,r:Math.atan2(b.x-x,b.z-z),homeX:x,homeZ:z,homeLeg:0,span:0,dir:1,step:2,step0:hash(x,z)*6,speed:1.5,run:false,idle:true,scale:who.scale,girth:who.girth,rag:null,q:Array.from({length:15},()=>new V3()),gait:1,arms:.8,stoop:.01,
  face:new T.Quaternion(),feet2:[new T.Quaternion(),new T.Quaternion()],body:null,look:LOOK+who.body,habits:{always:1},rank:0,peaceful:true,manner:signing,dye:[...dye,col(0xffffff),col(who.dye[5]??0x23262c)],
  sign:'none',since:0,hands:[null,null],turnTo:null}
 Object.assign(p,{h,mood:mind[p.id]||0,said:0,bay:null,met:false,sore:false,rest:chance(4,12),thanked:-99});h.post=p;people.push(h);on.push(p);pose(h)}
function dismiss(p){moveAway(p.h);p.h=null;on.splice(on.indexOf(p),1);if(speaker===p)hush()}
// After a car thief: how near the theft has to be, how far and how long they run after the car, and how long they talk on the radio
const NOTICE=32,GIVE_UP=[45,9],TALK=3
const able=p=>p.h&&!p.h.brawl&&!p.h.rag&&!p.h.hit
const sign=(p,s)=>{if(p.h.sign!==s){p.h.sign=s;p.h.since=0}}
function walkTo(p,spot,dt,pace=1.6){ // true once there
 let h=p.h,l=off(spot,h.x,h.z)
 if(l<.12||h.along>=(h.far??1e9)-pace*dt*1.5){h.idle=true;h.far=h.along=undefined;h.path=null;h.goal=null;h.homeX=h.x;h.homeZ=h.z;return true}
 if(h.goal!==spot){
  if(!wayTo(h,spot)){h.idle=true;h.goal=null;return true} // somebody has parked in the way
  h.goal=spot;h.path=[[h.x,h.z],[spot.x,spot.z]];h.leg=h.homeLeg=0;h.along=0;h.far=l}
 h.dir=1;h.speed=pace;h.idle=false;return false}
function turn(h,x,z){if(h.idle)h.r=Math.atan2(x-h.x,z-h.z)}

// ---------------------------------------------------------------- hand signals
// Where each hand goes, from the shoulder: [outwards, up, forwards] in metres, then the way the fingers and the palm point,
// as [to the side of that arm, up, forwards]. Nothing leaves the arm hanging. t is the time since the signal began.
const HIPS=[[.035,-.4,.04],[-.5,-.6,.6],[-1,0,0],1],BACK=[[-.13,-.43,-.13],null,null,1]
const SIGNS={
 none:()=>[null,null],hips:()=>[HIPS,HIPS],behind:()=>[BACK,BACK],
 hail:(t,h)=>[[[.17+.15*sin(t*7),.43,.12],[.25*sin(t*7),1,0],[0,0,1]],toward(h,1)],
 come:t=>{let k=t*5.2,o=[[.03,.05+.1*sin(k),.33+.1*cos(k)],[-.1,.85+.3*sin(k),.35*cos(k)],[0,.2,-1]];return [o,o]},
 left:t=>[null,[[.42+.07*sin(t*6),.1,.14],[.6,.8,0],[.8,-.4,.3]]],right:t=>[[[.42+.07*sin(t*6),.1,.14],[.6,.8,0],[.8,-.4,.3]],null],
 stop:()=>{let o=[[.0,.1,.43],[0,1,.1],[0,0,1]];return [o,o]},
 radio:()=>[[[-.07,.06,.17],null,null],null],
 thanks:()=>[[[-.13,-.17,.17],[-1,.25,.1],[0,0,-1]],null],
 bye:t=>[[[.16+.1*sin(t*8),.3,.2],[.3*sin(t*8),1,0],[0,0,1]],null],
 // for the bodyguards and the rich people of city/strollers.js
 clasp:()=>[[[-.14,-.43,.15],null,null],[[-.13,-.41,.18],null,null]],palm:()=>[[[.0,.08,.43],[0,1,.1],[0,0,1]],null],
 bag:()=>[[[.02,-.17,.2],null,null],null],talk:t=>[null,[[.06+.05*sin(t*2.1),-.2+.07*sin(t*3.7),.27+.06*sin(t*2.9)],null,null]],
 catch:()=>[[[.03,-.14,.4],[0,.1,1],[0,1,0]],null],
 grumble:t=>{let k=t<1.5?sin(clamp(t/1.5,0,1)*PI):0;if(t>1.6)return SIGNS.hips();let o=[[.24,-.3+.3*k,.2+.1*k],[.6,.1,.8],[0,1,0]];return [o,o]}}
function toward(h,n){let b=h.post.bay;if(!b)return null
 let s=sin(h.yaw),c=cos(h.yaw),x=b.x-h.x,z=b.z-h.z,l=hypot(x,z)||1,side=(x*c-z*s)/l*(n?1:-1),f=(x*s+z*c)/l;return [[.45*Math.max(side,-.35),-.16,.45*Math.max(f,.1)],null,null]}
const s0=new V3(),s1=new V3(),s2=new V3(),s3=new V3(),basis=new T.Matrix4(),restBasis=[-1,1].map(n=>new T.Matrix4().makeBasis(new V3(0,-.8,.6),new V3(0,.6,.8),new V3(-1,0,0)).transpose())
const spin=new T.Quaternion(),UP=new V3(0,1,0),SIDE=new V3(1,0,0)
const signing={
 pose(h,dt){
  if(!h.body||h.hit)return
  h.since+=dt;let want=SIGNS[h.sign](h.since,h),{q,scale:k,body:B,yaw}=h,s=sin(yaw),c=cos(yaw),ease=1-Math.exp(-dt*9)
  let turned=(o,a,y,f)=>o.set(c*a+s*f,y,c*f-s*a) // to their left, up, forward
  for(let n of [0,1]){
   let side=n?1:-1,j=n?12:9,m=h.hands[n]||={at:new V3(),w:0,turn:new T.Quaternion(),flat:0},to=want[n]
   if(to){let [[a,y,f],F,P]=to;s0.set(a,y,f);if(m.w<.02)m.at.copy(s0);else m.at.lerp(s0,ease)
    if(F&&P){ // a frame from the way the fingers and the palm point
     turned(s1,F[0]*side,F[1],F[2]).normalize();turned(s2,P[0]*side,P[1],P[2]);s2.addScaledVector(s1,-s2.dot(s1)).normalize();if(!n)s2.negate()
     spin.setFromRotationMatrix(basis.makeBasis(s1,s3.crossVectors(s2,s1),s2).multiply(restBasis[n]));if(m.flat<.02)m.turn.copy(spin);else m.turn.slerp(spin,ease)}}
   m.w+=((to?1:0)-m.w)*ease;m.flat+=((to?.[1]?1:0)-m.flat)*ease;if(m.w<.02)continue
   let A=B.upper*k,E=B.fore*k,hand=turned(s0,m.at.x*side*k,m.at.y*k,m.at.z*k).add(q[j]).lerp(q[j+2],1-m.w).sub(q[j]),d=clamp(hand.length(),.12,A+E-.006);hand.normalize()
   let on_=(A*A-E*E+d*d)/(2*d),pole=turned(s1,side*(m.at.y<-.25?1:.6),m.at.y<-.25?0:-1,-.4);pole.addScaledVector(hand,-pole.dot(hand)).normalize()
   q[j+1].copy(q[j]).addScaledVector(hand,on_).addScaledVector(pole,Math.sqrt(Math.max(0,A*A-on_*on_)));q[j+2].copy(q[j]).addScaledVector(hand,d)}
  // the head: to whoever it is about, with a shake or a nod
  if(h.eyes){let to=clamp(angle(yaw,Math.atan2(h.eyes.x-h.x,h.eyes.z-h.z)),-1.1,1.1);h.gaze=(h.gaze||0)+(to-(h.gaze||0))*(1-Math.exp(-dt*6))}
  else if(h.gaze)h.gaze*=Math.exp(-dt*3)
  if(h.eyes){let t=h.since,shake=h.sign==='grumble'&&t<2.6?.3*sin(t*9):0,nod=(h.sign==='thanks'?.3*Math.max(0,sin(Math.min(t*4,PI))):0)+.05
   h.face.setFromAxisAngle(UP,yaw+h.gaze+shake).multiply(spin.setFromAxisAngle(SIDE,nod))}},
 bones(h){
  if(h.brawl&&!h.post?.theft&&!h.wards||h.rag)return
  for(let n of [0,1]){let m=h.hands[n];if(!m||m.w*m.flat<.02)continue
   let fore=n?7:4,j=n?13:10,along=s0.set(0,-1,0).copy(h.body.dir[n?3:1]).applyQuaternion(m.turn),arm=s1.subVectors(h.q[j+1],h.q[j]).normalize() // the forearm turns along, so that the cuff does not twist
   fRot[fore].slerp(spin.setFromUnitVectors(along,arm).multiply(m.turn),m.w*m.flat*.7);fRot[n?8:5].slerp(m.turn,m.w*m.flat)}}}

// ---------------------------------------------------------------- what they say, over their heads
document.head.insertAdjacentHTML('beforeend',`<style>#guard9{position:absolute;left:0;top:0;z-index:3;pointer-events:none;max-width:min(250px,60vw);background:#14252ae0;color:#fff9ea;border-bottom:3px solid #c9e52b;border-radius:10px;padding:7px 12px;font:600 15px Arial;opacity:0;transition:opacity .25s}
#guard9.on{opacity:1}#guard9 b{display:block;font-size:11px;color:#c9e52b;margin-bottom:1px}</style>`)
document.body.insertAdjacentHTML('beforeend','<div id="guard9" role="status"><b></b><span></span></div>')
const bubble=document.getElementById('guard9'),[whoSays,line]=bubble.children;let speaker=null,until=0,clock_=0,last='',quiet=0
function say(p,kind,long=3.2){
 let own=p.who[kind],list=own&&(!SAYS[kind]||Math.random()<.6)?own:SAYS[kind],s=any(list);if(s===last)s=any(list)
 last=s;speaker=p;until=clock_+long;p.said=clock_;whoSays.textContent=p.who.name;line.textContent=s;bubble.classList.add('on')
 clearTimeout(quiet);quiet=setTimeout(hush,long*1000+2500)} // for when the street stands still, as inside the mall
function hush(){speaker=null;bubble.classList.remove('on')}
function place(){
 if(!speaker)return
 let h=speaker.h;if(clock_>until||!h||h.brawl&&!speaker.theft||h.rag||off(cam.position,h.x,h.z)>60)return hush()
 s0.copy(h.q[2]).setY(h.q[2].y+gnd(h.x,h.z)+.34).project(cam);let W=innerWidth,H=innerHeight,w=bubble.offsetWidth,t=bubble.offsetHeight,x=(s0.x+1)/2*W,y=(1-s0.y)/2*H
 if(s0.z>1){x=W-x;y=H*.3} // behind the camera: at the edge they are nearer to
 bubble.style.transform=`translate(${Math.round(clamp(x-w/2,10,W-w-10))}px,${Math.round(clamp(y-t,84,H*.62))}px)`}
function whistle(p){ // two short notes through the fingers
 let set=motor9.value/65;if(muted||paused||!set||!motorCtx||motorCtx.state!=='running')return
 let ear=walk?person:pos,g=motorCtx.createGain(),o=motorCtx.createOscillator(),t=motorCtx.currentTime,loud=.09*set/(1+.05*off(p.h,ear.x,ear.z));o.type='sine'
 g.gain.setValueAtTime(0,t);for(let [a,b] of [[0,.16],[.24,.55]]){g.gain.linearRampToValueAtTime(loud,t+a+.03);g.gain.setValueAtTime(loud,t+b-.05);g.gain.linearRampToValueAtTime(0,t+b)}
 o.frequency.setValueAtTime(1750,t);o.frequency.linearRampToValueAtTime(2350,t+.16);o.frequency.setValueAtTime(2300,t+.24);o.frequency.linearRampToValueAtTime(1500,t+.55)
 o.connect(g);g.connect(motorCtx.destination);o.start(t);o.stop(t+.6);o.onended=()=>g.disconnect()}

// ---------------------------------------------------------------- the bay, marked on the ground, and the coin
const mark=(()=>{
 let c=document.createElement('canvas');c.width=128;c.height=256;let g=c.getContext('2d');g.strokeStyle='#fff';g.lineWidth=11;g.lineCap='round'
 for(let [x,z,a,b] of [[10,10,1,1],[118,10,-1,1],[10,246,1,-1],[118,246,-1,-1]]){g.beginPath();g.moveTo(x+a*30,z);g.lineTo(x,z);g.lineTo(x,z+b*46);g.stroke()}
 let o=new T.Mesh(new T.PlaneGeometry(1,1,4,10),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),color:0xd8f23a,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}))
 o.frustumCulled=false;o.visible=o.userData.solid=false;S.add(o);return o})()
let marked=null
function outline(b){ // follows the ground
 if(b===marked)return;marked=b;if(!b)return
 let P=mark.geometry.attributes.position,i=0
 for(let j=0;j<=10;j++)for(let k=0;k<=4;k++){let e=(k/4-.5)*2.2,f=(.5-j/10)*4.9,x=b.x-b.w*e+b.u*f,z=b.z+b.u*e+b.w*f;P.setXYZ(i++,x,footing(x,z)+.035,z)}
 P.needsUpdate=true;mark.geometry.computeVertexNormals()}
mark.material.side=T.DoubleSide
const coin=new T.Mesh(new T.CylinderGeometry(.013,.013,.003,16),new T.MeshStandardMaterial({color:0xe0b64a,metalness:.7,roughness:.3}));coin.visible=coin.userData.solid=false;S.add(coin)
let flying=null
function toss(p){flying={p,t:0,from:walk?new V3(person.x-.3*sin(yaw),onfoot.hero.y+1.25,person.z-.3*cos(yaw)):new V3(pos.x,ride.y+1.1,pos.z)}}
function coinStep(dt){
 if(!flying)return
 let {p,from}=flying,t=(flying.t+=dt)/.6;if(t>=1||!p.h){flying=null;coin.visible=false;if(p.h){impactSound('jump',1,p.h);sign(p,'thanks');say(p,'thanks')}return}
 s0.copy(p.h.q[11]);s0.y+=gnd(p.h.x,p.h.z);coin.position.lerpVectors(from,s0,t);coin.position.y+=.9*t*(1-t);coin.rotation.set(t*22,t*5,0);coin.visible=true}

// ---------------------------------------------------------------- the player's car
let visit=null // the car somebody looks after: {p, x, z, tipped, mine: whether the player sits in it again}
let was=null,scanAt=0,lastX=1e9,lastZ=1e9
// how the car stands to a bay: along it, beside it, and turned against it
function fit(b){let x=pos.x-b.x,z=pos.z-b.z,e=angle(b.r,a);return {f:x*b.u+z*b.w,s:-x*b.w+z*b.u,e:Math.abs(e)>PI/2?PI-Math.abs(e):Math.abs(e)}}
const parkedIn=b=>{let {f,s,e}=fit(b);return Math.abs(f)<1.2&&Math.abs(s)<.8&&e<.35}
const baysOf=p=>lots.find(l=>l.post===p)?.bays.filter(b=>b[3])||[]
// Of the whole car park, the one that is easiest to reach for both: some way ahead of the car, and not too far from the guard
function choose(p){
 let go=v<-.5?-1:1,list=[]
 for(let b of baysOf(p)){let x=b[0]-pos.x,z=b[1]-pos.z,d=hypot(x,z),ahead=-(x*sin(a)+z*cos(a))*go,walk_=off(p.h,b[0],b[1]);if(d>CALL||ahead<-7||walk_>ROUND[0])continue
  list.push([Math.abs(d-14)+.5*walk_+(ahead<0?8:0),b])}
 for(let [,b] of list.sort((p,q)=>p[0]-q[0]).slice(0,14)){let bay=bayAt(b);if(bay&&isFree(bay)&&wayTo(p.h,bay.at))return bay}
 return null}
// the free bay that the player is turning into, if it is another one than the guard had in mind
function entering(p){
 for(let b of baysOf(p)){if(hypot(b[0]-pos.x,b[1]-pos.z)>5)continue
  let bay=bayAt(b);if(!bay||bay===p.bay)continue
  let {f,s,e}=fit(bay);if(Math.abs(f)<4.5&&Math.abs(s)<1.2&&e<.5&&hypot(f,s)<off(p.bay,pos.x,pos.z)&&isFree(bay))return bay}
 return null}
function help(p,dt){ // the player is at the wheel, near and slow
 let h=p.h,b=p.bay
 if(b&&p.done&&!parkedIn(b)&&off(b,pos.x,pos.z)>4){p.bay=null;p.done=p.stopped=false;p.quiet=clock_+9;sign(p,'none');return} // it has left that bay again
 if(b&&!p.done&&!(p.peek>clock_)){p.peek=clock_+.3;let other=entering(p);if(other){p.bay=b=other;p.stopped=false;p.was=undefined}}
 // they stay with one bay until the car has passed it or somebody else has taken it
 let gone=b&&!p.done&&(b.x-pos.x)*sin(a)+(b.z-pos.z)*cos(a)>(measured>2?8:14)
 if(!b&&!(p.look>clock_)||gone||b&&(off(b,pos.x,pos.z)>CALL+4||!parkedIn(b)&&!isFree(b))){p.look=clock_+1;p.bay=b=choose(p);p.done=p.stopped=false}
 h.eyes=pos
 if(!b){turn(h,pos.x,pos.z);sign(p,'none');return}
 let {f,s,e}=fit(b),d=hypot(f,s),still=measured<.35
 if(!walkTo(p,b.at,dt,d<20?3:2)){greet(p);sign(p,'hail');return}
 turn(h,pos.x,pos.z);greet(p)
 if(parkedIn(b)&&still){if(!p.done){p.done=true;sign(p,'stop');say(p,'good')}else if(h.since>1.6&&h.sign==='stop')sign(p,'none');return}
 let near=d<11,closing=p.was!==undefined&&Math.abs(f)<Math.abs(p.was)-1e-4;p.was=f
 if(!near){sign(p,'hail');return}
 if(Math.abs(s)<.8&&Math.abs(f)<1.1&&e<.35){if(closing||still){sign(p,'stop');if(!p.stopped){p.stopped=true;say(p,'stop')}}return}
 // which way, as they see it
 let aside=Math.abs(s)>.75&&Math.abs(f)<5&&Math.abs(s)<4,X=b.w*Math.sign(s),Z=-b.u*Math.sign(s),mine=X*cos(h.yaw)-Z*sin(h.yaw)
 if(h.since>.7||h.sign==='hail'||h.sign==='none')sign(p,aside&&Math.abs(mine)>.45?(mine>0?'left':'right'):'come')
 if(clock_-p.said>4.5)say(p,aside?'side':'come',2.4)}
function greet(p){if(p.met)return;p.met=true;whistle(p);sign(p,'hail');say(p,p.mood<0?'grudge':p.mood>0&&Math.random()<.6?'friend':'hello')}
function leave(){
 let {p,tipped}=visit;visit=null;if(!able(p))return
 p.h.idle=true;p.h.eyes=pos;turn(p.h,pos.x,pos.z);p.quiet=clock_+9
 if(tipped){sign(p,'bye');say(p,'bye')}
 else{p.mood=-1;remember(p.id,-1);sign(p,'grumble');say(p,'grumble',4)}}
function idle(p,dt){
 let h=p.h,me=walk?person:pos,d=off(me,h.x,h.z)
 if(p.quiet>clock_){turn(h,pos.x,pos.z);return}
 if(h.sign==='thanks'||h.sign==='catch'){if(h.since<2.2){turn(h,me.x,me.z);return}sign(p,'none')}
 h.eyes=d<9?me:null
 let own=visit?.p===p
 if(own&&walk&&!visit.mine){
  let far=off(person,visit.x,visit.z);visit.far=Math.max(visit.far||0,far)
  if(!visit.spoke&&visit.t>.6){visit.spoke=true;say(p,'watch')}
  else if(visit.far>22&&far<9&&!visit.back){visit.back=true;sign(p,'bye');say(p,'back')}}
 if(h.sign==='bye'&&h.since>2)sign(p,'none')
 if(d<4&&h.idle){turn(h,me.x,me.z);return}
 if(h.goal&&!walkTo(p,h.goal,dt,1.1))return
 if((p.rest-=dt)<0){p.rest=chance(7,18)
  if(own||Math.random()<.5)sign(p,any(['none','hips','behind']))
  else{let b=bayAt(any(baysOf(p).filter(b=>off(h,b[0],b[1])<ROUND[1]&&off(p,b[0],b[1])<ROUND[0]))||p.bays[0])||p.bays[0];if(off(b.at,h.x,h.z)>1){sign(p,'none');walkTo(p,b.at,dt,1.1);return}}
  h.r+=chance(-.7,.7)}
 if(h.idle&&p.rest>99)p.rest=9}

// ---------------------------------------------------------------- somebody steals a car
// From city/garage.js, as the player gets into a car that is not theirs. The nearest guard runs up to it, shouts and bangs
// on it. When it gets away from them, or won't stop, they call armed response. Knock them down before that, and nobody does.
function stolen(o){
 let p=on.filter(p=>!p.theft&&(able(p)||p.h.brawl?.act==='watch')&&off(p.h,o.x,o.z)<NOTICE).sort((p,q)=>off(p.h,o.x,o.z)-off(q.h,o.x,o.z))[0];if(!p)return
 let h=p.h,{x,z}=h;h.path=h.goal=null;h.far=h.along=undefined;h.idle=true
 if(h.brawl)CITY.bystanders.end(h)
 let b=CITY.combat.involve(h,false);b.act='still';b.t=0
 p.theft={b,t:0,stage:'run',next:0,bang:.3,home:{x,z}};h.move=chase;h.eyes=pos;p.mood=-1;remember(p.id,-1);whistle(p);sign(p,'hail')}
const after=p=>p.theft&&p.h.brawl===p.theft.b&&!p.h.rag&&p.h.brawl.act==='still'
function drop(p){p.theft=null;if(p.h.move===chase)p.h.move=undefined}
function chase(h,dt){ // in place of the usual walk, in every frame that they are drawn
 let p=h.post,F=CITY.combat;if(!after(p)){drop(p);F.live(h,dt);return}
 let q=p.theft,d=off(h,pos.x,pos.z),run=q.stage==='run',to=run?pos:q.home,left=run?d-2.3:off(h,to.x,to.z),r=false
 q.t+=dt
 if(run&&(q.t>GIVE_UP[1]||d>GIVE_UP[0])){q.stage='radio';q.t=0;sign(p,'radio');say(p,'radio',TALK)}
 else if(run&&(q.next-=dt)<0){q.next=2.6;say(p,'thief',2.2)}
 else if(q.stage==='radio'&&q.t>TALK){q.stage='home';q.t=0;sign(p,'none');CITY.response.report()}
 if(q.stage!=='radio'&&q.t>.35&&left>.25)r=F.go(h,to.x-h.x,to.z-h.z,Math.min(run?5.4:1.5,left/dt),dt)
 if(r===false){h.speed=1.2;h.run=false}
 h.eyes=q.stage==='home'?null:pos
 if(q.stage==='run'){sign(p,left<1||q.t<.35?'stop':'hail');if(left<1&&measured<3&&(q.bang-=dt)<0){q.bang=1.1;impactSound('car',2,h)}}
 F.face(h,r===false?Math.atan2(to.x-h.x,to.z-h.z):r,dt,8)
 pose(h);signing.pose(h,dt)
 if(q.stage==='home'&&(left<.4||q.t>30)){drop(p);F.resume(h);h.idle=true;h.homeX=h.x;h.homeZ=h.z;p.quiet=clock_+90}} // no help with parking for the thief

// ---------------------------------------------------------------- every frame
function scan(x,z){
 let jump=hypot(x-lastX,z-lastZ)>90,open=hour>=SHIFT[0]&&hour<SHIFT[1],made=0;lastX=x;lastZ=z
 for(let [id,bays] of CITY.offStreet(x,z,SEEN+60))if(!known.has(id)){known.add(id);addBays(bays())}
 cam.getWorldDirection(s0)
 let hidden=(X,Z)=>{let u=X-cam.position.x,w=Z-cam.position.z,d=hypot(u,w);return jump||d>75||d>6&&u*s0.x+w*s0.z<-.2*d}
 let here=lots.filter(l=>l.bays.length>=LOT&&l.bays.some(b=>hypot(b[0]-x,b[1]-z)<SEEN))
 for(let l of here)if(!l.post&&clock_>l.again&&(made++<1||jump)){l.post=postAt(l);l.again=clock_+6} // what stands round it may still be loading
 for(let p of [...on]){if(off(p.h,x,z)>SEEN+30||!open&&hidden(p.h.x,p.h.z)&&visit?.p!==p)if(!p.h.brawl)dismiss(p)}
 if(!open)return
 for(let p of here.map(l=>l.post).filter(p=>p&&!p.h&&off(p,x,z)<SEEN).sort((p,q)=>off(p,x,z)-off(q,x,z))){
  if(on.length>=MOST){let far=on.reduce((a,b)=>off(b.h,x,z)>off(a.h,x,z)?b:a);if(off(far.h,x,z)<off(p,x,z)+25||!hidden(far.h.x,far.h.z)||far.h.brawl||visit?.p===far)break;dismiss(far)}
  if(!hidden(p.x,p.z)||off(person,p.x,p.z)<2||off(pos,p.x,p.z)<3||!onPavement(p.x,p.z))continue
  arrive(p)}}
function within(){ // the guard to tip
 let me=walk?person:pos,best=null,most=TIP[walk?0:1]
 if(walk?Math.abs(onfoot.hero.y-gnd(person.x,person.z))>1||CITY.glide?.flying||CITY.chasers.trouble():measured>2)return null
 for(let p of on){let d=off(me,p.h.x,p.h.z);if(d<most&&able(p)&&clock_-p.thanked>45&&!(visit?.p===p&&visit.tipped)){most=d;best=p}}
 return best}
let near=null
function step(dt){
 if(!ready||!dt||launching)return
 clock_+=dt;let x=walk?person.x:pos.x,z=walk?person.z:pos.z
 if((scanAt-=dt)<0){scanAt=.5;scan(x,z)}
 // in and out of the car
 if(was!==null&&was!==walk){
  if(walk&&measured<1.5&&!CITY.carjack.driving){let to=q=>q.bay&&q.done?0:off(pos,q.h.x,q.h.z),p=on.filter(able).reduce((m,q)=>to(q)<(m?to(m):24)?q:m,null) // whoever has just waved them in, or the nearest
   if(p&&!(visit&&off(visit,pos.x,pos.z)<6))visit={p,x:pos.x,z:pos.z,tipped:clock_-p.thanked<60,t:0}}
  if(visit)visit.mine=!walk&&off(visit,pos.x,pos.z)<6}
 was=walk
 if(visit){visit.t+=dt;let d=off(visit,pos.x,pos.z);if(visit.p.h===null||visit.mine&&d>70)visit=null;else if(visit.mine&&d>8)leave()}
 let target=null
 for(let p of on){let h=p.h
  if(after(p))continue
  if(p.theft)drop(p)
  if(!able(p)){p.away=true;if(h.rag||h.hit||h.brawl?.hp<h.brawl?.hp0)p.sore=true;h.sign='none';h.goal=h.path=null;h.eyes=null;continue}
  if(p.away){p.away=false;h.idle=true;h.goal=h.path=null;h.far=h.along=undefined}
  if(p.sore){p.sore=false;if(p.mood>-1){p.mood=-1;remember(p.id,-1)}if(off(h,x,z)<25)say(p,'hurt')}
  let d=off(h,pos.x,pos.z),calls=!walk&&!intro&&!arriving&&measured<SLOW&&d<CALL&&!(p.quiet>clock_)&&visit?.p!==p&&Math.abs(ride.y-gnd(pos.x,pos.z))<2&&!CITY.patrol?.chasing()
  // only the nearest one
  if(calls&&!on.some(q=>q!==p&&able(q)&&off(q.h,pos.x,pos.z)<d)){help(p,dt);if(p.bay&&!p.done)target=p.bay}
  else{if(p.bay){p.bay=null;p.done=p.stopped=false;sign(p,'none');if(h.goal){h.idle=true;h.goal=null}}if(d>80)p.met=false;idle(p,dt)}}
 outline(target||(mark.material.opacity>.02?marked:null));let m=mark.material;m.opacity+=((target?.62+.2*sin(clock_*4):0)-m.opacity)*(1-Math.exp(-dt*6));mark.visible=m.opacity>.02
 coinStep(dt);near=within();place()}
function tip(){
 let p=near;if(!p||paused||flying)return false
 p.thanked=clock_;p.mood=1;remember(p.id,1);if(visit?.p===p)visit.tipped=true;p.quiet=0
 let h=p.h;h.idle=true;h.goal=null;let me=walk?person:pos;turn(h,me.x,me.z);h.eyes=me;sign(p,'catch');toss(p);return true}
// Somebody's own body with a jacket painted on it, see city/strollers.js. picture: the front on its left half and the back on its right
const tailored=(place,body,picture,low)=>{folk[place]=vested(folk[body],clothMaterial(picture),low,true)}
return {forget(){mind={};store9.drop(KEY)},step,tip,stolen,on,lots,signing,reworded,tailored,
 // nobody goes for a car next to a guard who was tipped
 safe:(x,z)=>on.some(p=>p.mood>0&&able(p)&&off(p.h,x,z)<40),
 get near(){return near?.who.name},get hint(){return near?'T　Tip '+near.who.name:''},state:()=>({visit,marked,flying})}})()
