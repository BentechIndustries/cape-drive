'use strict'
// Rich people who stroll along the beach road in Camps Bay, with bodyguards. One or two of them walk side by side, talk, and
// stop now and then to look at the sea. One man in a black suit walks ahead of them and one behind, each with a pistol under
// his jacket.
//
// Whoever walks past is left alone. If the player stays close, one of the guards steps in between and asks for room, and in
// the end shoves them away. Pistols come out when the player carries a weapon near them, attacks somebody close by or won't
// go away: one guard takes the rich people off along the road, the other covers them. They shoot only at a player who hits one
// of them, fires a pistol near them or charges at them, and stop soon after that stops. Then they go on with their walk.
//
// city/combat.js does the fighting and the falling, city/armed.js the pistols, city/car-guards.js the hand signals and the
// way a jacket is made. city/bystanders.js tells about trouble near by, and city/response.js about blows.
CITY.strollers=(()=>{
const HOURS=[8,22] // they are out between these
const MOST=CITY.small?1:2,APART=55 // how many parties at once, and how far from each other they set out, in metres
const PACE=1.15 // m/s
const AGAIN=[25,60],AFTER=[120,240] // seconds until the next party comes, and after trouble
const GONE=170 // metres from the player at which they are taken away
const SIDE=.34,AHEAD=3.2,BEHIND=-2.8 // half the distance between two who walk side by side, and where the guards walk
const ROOM=1.9,WARY=3.4 // so close to them, in metres, the player is too close, and the same after trouble
const LET=.9,SHOVE=6,SHOVES=2 // seconds they put up with that, seconds until the first shove, and how many before the pistols come out
const HOT=4.5 // seconds they go on shooting after the last blow or shot
const CALM=7 // seconds without anything until the pistols go away
const ARMED={pistol:14,knife:7} // how near somebody with one of these in the hand may come, in metres. Anything else: 4
const GRIT=7 // the blows it takes to knock out a bodyguard
// Where they walk: [metres southwards along the road, metres from its middle towards the sea], clear of lamps, palms and tables
const LANES=[
 [[198,7],[238,7],[244,7.4],[260,7.7],[264,7.5],[604,7.5],[620,7.7],[634,8.4],[648,8.4],[664,8.6],[670,9],[678,9.7],[718,9.7],[726,9],[740,8.3],[756,7.5],[790,7.6],[800,7.3],[902,7.3]],
 [[424,-7.9],[602,-7.9]]] // past the restaurants
const V3=T.Vector3,fight=CITY.combat,{armed,guards}=CITY,{signing}=guards,{hero}=onfoot,{spot}=CITY.beachRoad
const chance=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.floor(Math.random()*a.length)]
const me=()=>walk?person:pos,far=(h,p=me())=>hypot(h.x-p.x,h.z-p.z)
const lanes=LANES.map(l=>{
 let o=s=>{let i=1;while(i<l.length-1&&l[i][0]<s)i++;let [a,b]=[l[i-1],l[i]];return a[1]+(b[1]-a[1])*clamp((s-a[0])/(b[0]-a[0]),0,1)}
 return {o,from:l[0][0],to:l.at(-1)[0],at:(s,d=0)=>spot(s,o(s)+d)}})
let clock=0,wait=1,spoke=-9

// ---------------------------------------------------------------- what they wear
const BLACK=0x1b1c20,BLAZER=0xd6c6a4,SUITS={3:16,2:17},LINEN=18 // places in `folk`: a suit on body 3 and on body 2, and a light blazer on body 2
const LOW=.84,TOP=1.56,WIDE=.27 // as in city/car-guards.js
function jacket(cloth,edge,shirt,tie){
 let c=document.createElement('canvas');c.width=1024;c.height=512
 let g=c.getContext('2d'),X=(x,back)=>256+(back?512:0)+x/WIDE*256,Y=y=>512*(TOP-y)/(TOP-LOW)
 let shape=(points,back=0)=>{g.beginPath();for(let [x,y] of points)g.lineTo(X(x,back),Y(y));g.closePath()}
 for(let back of [0,1]){
  g.save();g.beginPath();g.rect(back*512,0,512,512);g.clip()
  g.fillStyle=cloth;g.fillRect(back*512,0,512,Y(LOW+.015));g.strokeStyle=edge;g.lineWidth=2.5
  if(back){g.beginPath();g.moveTo(X(0,1),Y(1.46));g.lineTo(X(0,1),Y(LOW));g.stroke()}
  else{
   g.fillStyle=shirt;shape([[-.075,TOP],[.075,TOP],[.07,1.42],[0,1.17],[-.07,1.42]]);g.fill()
   if(tie){g.fillStyle=tie;shape([[-.02,1.475],[.02,1.475],[.012,1.445],[.026,1.24],[0,1.17],[-.026,1.24],[-.012,1.445]]);g.fill()}
   for(let s of [-1,1]){
    g.fillStyle=cloth;shape([[s*.066,1.5],[s*.125,1.405],[s*.098,1.385],[s*.108,1.365],[0,1.165],[s*.056,1.4]]);g.fill();g.stroke() // the lapels
    g.strokeRect(X(s*.115)-34,Y(1.01),68,13)} // the pockets
   g.beginPath();g.moveTo(X(0),Y(1.165));g.lineTo(X(.012),Y(LOW));g.stroke()
   g.fillStyle=edge;for(let y of [1.13,1.05]){g.beginPath();g.arc(X(.012),Y(y),4.5,0,2*PI);g.fill()}
   g.globalCompositeOperation='destination-out';shape([[-.05,LOW],[.075,LOW],[.014,.95]]);g.fill()} // open below the last button
  g.globalCompositeOperation='destination-out';shape(back?[[-.075,TOP],[.075,TOP],[0,1.49]]:[[-.06,TOP],[.06,TOP],[0,1.455]],back);g.fill() // the neck
  g.restore()}
 let t=new T.CanvasTexture(c);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
let ready=false
folkLoading?.then(()=>{
 if(!folk.ready)return
 let suit=jacket('#1b1c20','#3a3c42','#eceef0','#0c0d10');for(let i in SUITS)guards.tailored(SUITS[i],+i,suit,LOW)
 guards.tailored(LINEN,2,jacket('#c4b592','#978763','#f6f4ee'),LOW);ready=true})

// What they have on and with them. It hangs on the head or in a hand, and is only there while its owner is drawn
const cloth=(color,roughness=.7,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide})
const thing=(...parts)=>{let o=new T.Group();for(let [g,m] of parts){let q=new T.Mesh(g,m);q.castShadow=true;o.add(q)}o.visible=false;o.userData.solid=false;S.add(o);handheld.push(o);return o}
const DARK=cloth(0x0b0c0e,.18,.2),GOLD=cloth(0xd8b04a,.3,.8)
const box=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z)
const THINGS={
 glasses:()=>thing(...[-1,1].flatMap(s=>[[new T.SphereGeometry(.03,14,8).scale(1,.72,.2).translate(s*.034,-.003,0),DARK],[box(.004,.007,.085,s*.066,.004,-.042),DARK]]),[box(.02,.005,.005,0,.006,.002),DARK],[box(.02,.007,.005,.06,.004,0),DARK],[box(.02,.007,.005,-.06,.004,0),DARK]),
 hat:()=>thing([new T.LatheGeometry([[0,.1],[.05,.1],[.082,.085],[.098,.045],[.104,0],[.14,-.003],[.175,-.011],[.2,-.02]].map(p=>new T.Vector2(...p)),28),cloth(0xeadfc4,.9)],[new T.CylinderGeometry(.1005,.106,.026,28,1,true).translate(0,.014,0),cloth(0x20232a)]),
 bag:()=>thing([box(.24,.16,.09,0,-.2,0),cloth(0xa8402f,.45)],[box(.244,.045,.094,0,-.135,0),cloth(0x8d3325,.45)],[new T.TorusGeometry(.085,.007,6,18,PI).translate(0,-.125,0),cloth(0x8d3325,.45)],[box(.03,.03,.1,0,-.16,0),GOLD]),
 shopping:()=>thing([box(.27,.31,.1,0,-.36,0),cloth(0xf4f1ea,.8)],[box(.272,.03,.102,0,-.32,0),GOLD],[new T.TorusGeometry(.07,.004,5,14,PI).scale(1,2.6,1).translate(0,-.205,0),cloth(0x1c1d20)])}
// Where the eyes of a body are, and the top, the middle and the width of its head with the hair, as it stands in its file
const faces=new Map()
function face(look){
 let f=faces.get(look);if(f)return f
 let {position:p,part}=folk[look].lods[0].geometry.attributes,eye=new V3(),n=0,top=0,wide=0,from=9,to=-9
 for(let i=0;i<p.count;i++)top=Math.max(top,p.getY(i))
 for(let i=0;i<p.count;i++){let y=p.getY(i);if(y<top-.26)continue
  if(part.getX(i)>4.5&&part.getX(i)<5.5){eye.y+=y;eye.z=Math.max(eye.z,p.getZ(i));n++}
  if(y>top-.1){wide=Math.max(wide,Math.abs(p.getX(i)));from=Math.min(from,p.getZ(i));to=Math.max(to,p.getZ(i))}}
 eye.y/=n||1;faces.set(look,f={eye,top,middle:(from+to)/2,wide,long:(to-from)/2});return f}
const at_=new V3(),low_=new V3()
function onHead(h,o,y,z,tip=0){
 let rest=h.body.q[2],k=h.scale;at_.set(0,y,z).sub(rest).multiplyScalar(k).applyQuaternion(fRot[2]).add(h.q[2]);at_.y+=armed.feet(h)+(h.lift||shelfAt(h.x,h.z))
 o.position.copy(at_);o.quaternion.copy(fRot[2]);if(tip)o.rotateX(tip);o.scale.setScalar(k);o.visible=true}
function inHand(h,o,j,share){at_.copy(h.q[j+1]).lerp(h.q[j+2],share);o.position.set(at_.x,at_.y+armed.feet(h)+(h.lift||shelfAt(h.x,h.z)),at_.z);o.rotation.set(0,h.yaw+PI/2,0);o.scale.setScalar(h.scale);o.visible=true}
function wear(h){
 let t=h.things,{eye,top,middle,wide,long}=face(h.plain);if(far(h,cam.position)>70)return
 if(t.glasses)onHead(h,t.glasses,eye.y+.002,eye.z+.012)
 if(t.hat){onHead(h,t.hat,top-.062,middle);t.hat.scale.x*=wide/.092;t.hat.scale.z*=long/.092}
 if(h.rag||h.brawl?.lay||h.brawl?.out)return
 if(t.bag)inHand(h,t.bag,9,.45)
 if(t.shopping)inHand(h,t.shopping,12,1.12)}

// ---------------------------------------------------------------- who they are
// body: whose body in `folk`, look: the same with other clothes on. dye: skin, top, trousers or skirt, shoes, hair
const PEOPLE={
 tycoon:{body:2,look:LINEN,dye:[0xfff4ea,BLAZER,0x3a4a68,0x8a5a36,0xb9b4ac],scale:1.02,girth:1.14,has:['glasses']},
 wife:{body:11,dye:[0xffffff,0xf3ead8,0xf3ead8,0xffffff,0x3a2a20],has:['glasses','hat','bag'],carries:'bag'},
 heiress:{body:11,dye:[0xfff2e6,0xc2334d,0xf6f3ec,0xffffff,0x8a5f36],scale:1.03,has:['glasses','bag','shopping'],carries:'bag'},
 investor:{body:2,dye:[0xf0d6c4,0xf7f6f2,0x55607a,0xffffff,0x2a2320],scale:1.04,has:['glasses']},
 friend:{body:11,dye:[0xe9d2c2,0x2f7f86,0x23272e,0xffffff,0x17120f],scale:.98,has:['glasses','hat','shopping']}}
const PARTIES=[['tycoon','wife'],['heiress'],['investor','heiress'],['investor'],['wife','friend'],['tycoon']]
// two men for each party
const TEAMS=[[{body:3,skin:0x9a7a68,scale:1.08,girth:1.16},{body:2,skin:0xf2dccc,scale:1.07,girth:1.1}],[{body:3,skin:0xf0dccf,scale:1.06,girth:1.1},{body:3,skin:0x7d6154,scale:1.1,girth:1.18}]]
const col=v=>new T.Color(v)
function someone({body,look=body,dye,scale=1,girth=1},more){
 return {x:0,z:0,r:0,homeX:0,homeZ:0,homeLeg:0,span:0,dir:1,step:Math.random()*6,step0:Math.random()*6,speed:PACE,run:false,idle:false,led:true,scale,girth,rag:null,q:Array.from({length:15},()=>new V3()),gait:1,arms:.8,stoop:0,
  face:new T.Quaternion(),feet2:[new T.Quaternion(),new T.Quaternion()],body:null,look,plain:body,habits:{always:1},rank:0,dye:[...dye.map(col),col(0xffffff),col(0x23262c)],things:{},sign:'none',since:0,hands:[null,null],move,...more}}
const made={}
function rich(name){
 if(made[name])return made[name]
 let o=PEOPLE[name],h=made[name]=someone(o,{peaceful:true,grit:2,rests:o.carries||'none',manner:{...signing,hold:wear}})
 for(let k of o.has)h.things[k]=THINGS[k]();return h}
const teams=[]
function team(i){return teams[i]??=TEAMS[i].map(o=>{
 let h=someone({...o,look:SUITS[o.body],dye:[o.skin,BLACK,BLACK,0x141416,0x1c1816]},{guard:true,grit:GRIT,vest:.7,rests:'none',manner:{...signing}});h.things.glasses=THINGS.glasses()
 armed.arm(h);let own=h.manner
 // under the jacket until he draws it
 h.manner={...own,bones(h,rest){if(h.drawn>.4)own.bones(h,rest);else{signing.bones(h);h.fists=0}},hold(h){wear(h);if(h.drawn>.4)own.hold(h);else atHip(h)}};return h})}
function atHip(h){let {gun}=h.pistol,r=h.yaw??h.r;gun.position.set(h.q[0].x-cos(r)*.17,h.q[0].y+armed.feet(h),h.q[0].z+sin(r)*.17);gun.rotation.set(PI/2,r,0,'YXZ');gun.visible=false}

// ---------------------------------------------------------------- a party
// {rich, team, lane, s: how far along it they are, way: 1 southwards or -1, mood, ...}. mood: 'stroll', 'close' (the player is too
// close, and `block` stands in between), 'danger', or 'back' (on their way to where they walked). fear: seconds until 'danger' ends.
// hot: seconds that they shoot. at: where it comes from. you: whether it is the player
const parties=[],all=P=>[...P.rich,...P.team],lost=h=>h.gunless||=armed.bare(h)
const dead=h=>h.brawl?.wait>1e8 // shot or stabbed, and won't get up again, see city/combat.js
const down=h=>!!h.rag||!!h.brawl&&(h.brawl.out||!!h.brawl.rise||!!h.brawl.lay)
const middle=P=>P.lane.at(P.s)
const unseen=(x,z)=>{let e=cam.position,dx=x-e.x,dz=z-e.z,d=hypot(dx,dz);cam.getWorldDirection(low_);return d>90||d>22&&(dx*low_.x+dz*low_.z)<-.15*d||d>30&&clearPath(e.x,e.z,x,z,.45,true)<1}
const STEP=2 // metres between the points of the line somebody walks along
function setOut(near=45,most=115,shown=false){
 let free=PARTIES.filter(p=>!p.some(n=>made[n]?.party)),n=TEAMS.findIndex((_,i)=>!parties.some(P=>P.n===i)),options=[]
 if(!free.length||n<0)return null
 for(let lane of lanes)for(let s=lane.from+8;s<lane.to-8;s+=4){
  let [x,z]=lane.at(s),d=hypot(x-me().x,z-me().z)
  if(d<near||d>most||!shown&&!unseen(x,z)||!CITY.settled?.(x,z)&&CITY.settled||parties.some(P=>{let [u,w]=middle(P);return hypot(u-x,w-z)<APART}))continue
  let [u,w]=lane.at(s+1);options.push({lane,s,way:hypot(u-me().x,w-me().z)<d?1:-1})}
 if(!options.length)return null
 let P={...any(options),n,rich:any(free).map(rich),team:team(n),mood:'stroll',pause:0,next:chance(12,30),close:0,shoves:0,warned:0,wary:0,fear:0,hot:0,at:null,you:false,block:null,turn:0,says:null,over:false,trouble:false,greeted:false}
 P.rich.forEach((h,i)=>{h.slot=0;h.beside=P.rich.length>1?(i?SIDE:-SIDE):0});P.team.forEach((h,i)=>{h.slot=i?BEHIND:AHEAD;h.beside=i?.15:-.15})
 for(let h of all(P)){
  Object.assign(h,{party:P,path:line(P.lane,h.beside),rag:null,brawl:null,hit:null,aside:0,over:0,held:0,across:undefined,yaw:undefined,px:undefined,sign:h.rests,eyes:null,drawn:0,gunless:false,how:'hip',to:null,run:false,up:undefined})
  if(h.pistol)Object.assign(h.pistol,{raise:0,aim:0,left:0,load:0,gone:null,rounds:armed.ROUNDS})
  let [x,z]=P.lane.at(P.s+P.way*h.slot,h.beside);h.x=h.homeX=x;h.z=h.homeZ=z;ontoLine(h);people.push(h);pose(h)}
 parties.push(P);return P}
function line(lane,d){let l=[];for(let s=lane.from;s<=lane.to;s+=STEP)l.push(lane.at(s,d));return l}
// how far along the lane somebody is
const along=h=>{let a=h.path[h.leg],b=h.path[h.leg+1];return h.party.lane.from+STEP*(h.leg+(b?clamp(h.along/hypot(b[0]-a[0],b[1]-a[1]),0,1):0))}
// goes on along their line from the point of it that is nearest to where they stand
function ontoLine(h){
 let best=1e9,{path}=h
 for(let i=0;i<path.length-1;i++){let [a,b]=[path[i],path[i+1]],u=b[0]-a[0],w=b[1]-a[1],l=hypot(u,w),t=clamp(((h.x-a[0])*u+(h.z-a[1])*w)/l,0,l),d=hypot(h.x-a[0]-u/l*t,h.z-a[1]-w/l*t);if(d<best){best=d;h.leg=i;h.along=t;h.across=Math.atan2(u,w);h.aside=h.over=(h.x-a[0]-u/l*t)*cos(h.across)-(h.z-a[1]-w/l*t)*sin(h.across)}}}
function takeAway(P){
 for(let h of all(P)){if(h.brawl){h.homeX=h.x;h.homeZ=h.z;fight.release(h)}h.party=null;h.rag=null;moveAway(h)}
 parties.splice(parties.indexOf(P),1);wait=chance(...P.trouble?AFTER:AGAIN)}

// ---------------------------------------------------------------- the walk
const turnTo=(h,r,dt)=>{h.dir=1;h.r+=Math.atan2(sin(r-h.r),cos(r-h.r))*(1-Math.exp(-dt*4))}
function stroll_(P,dt){
 let you=me(),{lane}=P
 if(P.pause>0){P.pause-=dt;if(P.pause<=0)P.next=chance(25,60)}
 else{
  let late=Math.max(...all(P).map(h=>(P.s+P.way*h.slot-along(h))*P.way));if(late<3)P.s+=P.way*PACE*dt
  if((P.way>0?lane.to-P.s:P.s-lane.from)<AHEAD+4){P.way*=-1;for(let h of P.team)h.slot=h.slot===AHEAD?BEHIND:AHEAD} // and back, with the other guard in front
  if((P.next-=dt)<0)P.pause=chance(10,25)}
 // they talk
 if((P.turn-=dt)<0){P.turn=chance(2,5);P.says=P.rich.length>1&&Math.random()<.75?any(P.rich):null}
 let [x,z]=lane.at(P.s),[u,w]=lane.at(P.s,1),sea=Math.atan2(u-x,w-z)
 for(let h of all(P)){
  let left=(P.s+P.way*h.slot-along(h))*P.way,moving=P.pause<=0||Math.abs(left)>.35;h.homeX=h.x;h.homeZ=h.z
  if(moving&&left>-.4){h.speed=clamp(PACE+left*.7,.35,2.1);h.dir=P.way;if(stroll(h,dt,you))h.step+=dt*6.3;h.dir=P.way}
  else if(h.guard)turnTo(h,sea+(h.slot>0?1.9:-1.9)*(P.way>0?-1:1),dt) // they keep an eye on both ways along the road
  else turnTo(h,sea+(h.beside?-.2*Math.sign(h.beside):0),dt)
  if(h.guard){sign(h,moving?'none':'clasp');h.eyes=far(h,you)<7?you:null}
  else{let other=P.rich.find(o=>o!==h);h.eyes=P.says?other:null;sign(h,P.says===h&&h.rests==='none'?'talk':h.rests)}}
 if(!P.greeted&&!P.wary&&walk&&far(P.rich[0])<3.5){P.greeted=true;if(Math.random()<.6)say(P.rich[0],'rich')}}
function sign(h,s){if(h.sign!==s){h.sign=s;h.since=0}}
function say(h,kind,gap=1.8){if(clock-spoke<gap||far(h)>26)return;spoke=clock;CITY.tempers?.shout(h,kind)}

// ---------------------------------------------------------------- when something is wrong
// From here on they are in the list of city/combat.js, with act 'go', and move() takes them to h.to
function enlist(h){
 let b=h.brawl;if(!b){b=fight.involve(h,!!h.guard);Object.assign(b,{act:'go',t:0,wait:0,goal:[h.x,h.z]});h.to=null;if(h.gunless)armed.lose(h)}
 h.homeX=h.x;h.homeZ=h.z;return b}
const settle=P=>{for(let h of all(P))if(h.brawl&&!down(h)){fight.resume(h);h.led=true;h.idle=h.run=false}}
function move(h,dt){
 let b=h.brawl;h.homeX=h.x;h.homeZ=h.z
 if(b.act!=='go'||h.rag||b.rise||b.lay||b.out||b.blind>0){fight.live(h,dt);if(!h.brawl)return}
 else if(b.still>0){b.still-=dt;return}
 else{
  let r=false;b.t+=dt
  if(h.to){let dx=h.to[0]-h.x,dz=h.to[1]-h.z,d=hypot(dx,dz);if(d>.25)r=fight.go(h,dx,dz,Math.min(h.pace,Math.max(.6,d*2.4)),dt)}
  let to=h.eyes?Math.atan2(h.eyes.x-h.x,h.eyes.z-h.z):null
  if(r===false){h.speed=1.2;h.run=false}
  if(to!==null&&(r===false||h.guard&&!h.run))fight.face(h,to,dt);else if(r!==false)fight.face(h,r,dt)
  pose(h);signing.pose(h,dt)}
 if(!h.pistol)return
 let up=h.how!=='hip'&&!lost(h);h.drawn=clamp((h.drawn||0)+(up?3:-2.5)*dt,0,1)
 if(lost(h)){h.drawn=0;return}
 armed.step(h,dt,h.drawn<1?'low':h.how)
 if(h.drawn>0&&!down(h)){ // the hand goes to the hip and comes back with it
  let was=[10,11,13,14].map(j=>h.q[j].clone()),w=h.drawn*h.drawn*(3-2*h.drawn);armed.pose(h);if(w<1)[10,11,13,14].forEach((j,i)=>h.q[j].lerpVectors(was[i],h.q[j].clone(),w))}}
// at: where it is, you: whether the player is behind it, hot: seconds of shooting
function alarm(P,at,you,hot=0,words='guns'){
 let fresh=P.mood!=='danger'
 if(fresh){P.mood='danger';P.block=null;P.trouble=true;P.pause=0;P.hot=0;let h=any(P.team);if(!down(h))say(h,words,.3);let r=P.rich.find(h=>!down(h));if(r)r.cry=clock+chance(.8,1.6)}
 P.fear=Math.max(P.fear,CALM);P.hot=Math.max(P.hot,hot);if(fresh||you||!P.you){P.at={x:at.x,z:at.z};P.you=you}}
function danger(P,dt){
 let you=me(),{lane}=P,at=P.you?you:P.at,close=P.team.filter(h=>!down(h)),d=Math.min(...all(P).map(h=>far(h,you)))
 for(let h of all(P))enlist(h)
 // what the player does. Whoever stands still or only gets away is not shot at any longer
 let u=walk?vx:carVX,w=walk?vz:carVZ,go=hypot(u,w),off=go<.5
 for(let h of close){
  h.looks=(h.looks||0)-dt;if(h.looks<=0){h.looks=.15;h.sees=armed.sees(h,40)}
  let dx=h.x-you.x,dz=h.z-you.z,l=hypot(dx,dz)||1,to=(u*dx+w*dz)/l
  if(P.you&&h.sees&&to>(walk?3.6:5)&&l<(walk?5:16)&&Math.abs(u*dz-w*dx)/l<go*.4)P.hot=Math.max(P.hot,2) // straight at him
  if(to<-1.5)off=true}
 P.hot=Math.max(0,P.hot-dt*(off?2.6:1));P.fear-=dt
 if(P.you&&d<ROOM+2&&(go>.5||menace()))P.fear=Math.max(P.fear,3);if(menace()&&d<16&&close.some(h=>h.sees))P.fear=Math.max(P.fear,3)
 if(P.hot||all(P).some(down))P.fear=Math.max(P.fear,2)
 // the rich hurry off along the road, away from it
 let first=P.rich.find(h=>!down(h))||P.rich[0],s=nearest_(P,first),[ax,az]=lane.at(clamp(s+3,lane.from,lane.to)),[bx,bz]=lane.at(clamp(s-3,lane.from,lane.to))
 P.flee=P.flee&&P.fear>0?P.flee:hypot(ax-at.x,az-at.z)>hypot(bx-at.x,bz-at.z)?1:-1
 let stays=P.rich.some(down) // nobody is left behind
 for(let h of P.rich){
  if(down(h))continue
  let b=h.brawl;if(b.act==='flee'||b.act==='leave'||b.act==='square'||b.act==='watch'){b.act='go';b.t=0}
  let gone=far(h,at)>30||stays&&far(h,at)>9,t=clamp(nearest_(P,h)+P.flee*6,lane.from+1,lane.to-1)
  h.to=gone?null:lane.at(t,h.beside);h.pace=h.plain===11?3.5:4;h.eyes=gone?at:null;sign(h,h.rests)
  if(h.cry&&clock>h.cry){h.cry=0;say(h,'richfear',.5)}}
 // One guard goes with them, the other covers them
 let escort=close.length>1?close.reduce((a,h)=>far(h,first)<far(a,first)?h:a):null
 for(let h of close){
  let b=h.brawl,l=far(h,you),bare=lost(h);if(b.act==='leave'||b.act==='flee'||b.act==='back')b.act='go'
  if(bare){ // down to his fists
   if(P.you&&P.hot&&walk&&l<7){b.fights=true;if(b.act==='go'){b.act='square';b.t=0;b.wait=0}continue}
  }else if(P.you&&P.hot&&walk&&armed.whip(h,l,dt))continue
  if(b.act==='square'){b.act='go';b.t=0}
  if(b.act!=='go')continue
  let aims=P.you&&h.sees&&l<32;h.how=aims?P.hot&&l<28?'fire':h!==escort||l<9?'point':'low':'low';h.eyes=P.you?you:P.at;sign(h,'none')
  let ward=far(h,first),dx=at.x-first.x,dz=at.z-first.z,e=hypot(dx,dz)||1
  if(h===escort){h.to=[first.x+dx/e*1.3,first.z+dz/e*1.3];h.pace=ward>4?4.4:3.4}
  else if(P.hot&&(!h.sees||l>24)&&ward<25){h.to=[you.x,you.z];h.pace=3}
  else if(ward>14&&!P.hot){h.to=[first.x+dx/e*6,first.z+dz/e*6];h.pace=2.6}
  else if(l<3.2&&!P.hot){h.to=[h.x+(h.x-you.x)/l*1.5,h.z+(h.z-you.z)/l*1.5];h.pace=1.6} // a step back, so that nobody gets hold of it
  else h.to=null}
 if(P.you&&walk&&close.length&&P.hot<=0&&d<12&&clock-spoke>4)say(close.find(h=>h.how==='point')||close[0],'guns')
 if(P.fear<=0){P.mood='back';P.t=0;P.flee=0;P.wary=90;P.s=clamp(nearest_(P,first),lane.from+8,lane.to-8);if(close[0]&&far(close[0])<20)say(close[0],'clear')}}
function nearest_(P,h){let s=0,best=1e9;for(let q=P.lane.from;q<=P.lane.to;q+=1){let [x,z]=P.lane.at(q),d=hypot(x-h.x,z-h.z);if(d<best){best=d;s=q}}return s}
const menace=()=>{let k=walk&&CITY.weapons?.inHand;return k?ARMED[k]||4:0}
// Everybody back into place, the pistols under the jackets
function back(P,dt){
 P.t+=dt;let there=true
 for(let h of all(P)){
  let b=enlist(h);if(down(h)){there=false;continue}
  if(b.act!=='go'){if(['square','leave','flee','back','watch'].includes(b.act))b.act='go';else{there=false;continue}}
  h.how='hip';h.eyes=null;sign(h,h.rests);h.to=P.lane.at(P.s+P.way*h.slot,h.beside);h.pace=1.7
  if(hypot(h.to[0]-h.x,h.to[1]-h.z)>.5||h.drawn>0)there=false}
 if(there||P.t>14&&!all(P).some(h=>down(h)||h.drawn>0)){settle(P);for(let h of all(P))ontoLine(h);P.mood='stroll';P.next=chance(8,20)}}
// The player stays too close to them
function tooClose(P,dt){
 let you=me(),r=P.rich.reduce((a,h)=>far(h)<far(a)?h:a),d=far(r),h=P.block
 if(P.mood==='stroll'){
  P.close=clamp(P.close+(walk&&d<(P.wary?WARY:ROOM)&&Math.abs(hero.y-armed.feet(r))<1.5?dt:-dt),0,9);if(P.close<LET)return
  P.mood='close';P.warned=P.away=P.shoves=0;h=P.block=P.team.reduce((a,h)=>far(h)<far(a)?h:a);say(h,'aside',.3)}
 let b=enlist(h);if(down(h)){alarm(P,you,true,HOT);return}
 P.warned+=dt;P.away=walk&&d<4.2?0:P.away+dt
 if(P.away>1.2){fight.resume(h);h.led=true;h.idle=h.run=false;ontoLine(h);P.block=null;P.mood='stroll';P.close=0;P.wary=Math.max(P.wary,30);h.sign='none';return}
 // the others stop and look on
 for(let o of all(P))if(o!==h){turnTo(o,Math.atan2(you.x-o.x,you.z-o.z),dt);o.eyes=you;sign(o,o.rests);o.homeX=o.x;o.homeZ=o.z}
 if(b.kind!=='shove'&&(b.act==='wind'||b.act==='strike')||['square','back','flee','leave'].includes(b.act)){b.act='go';b.t=0;b.arm=0}
 if(b.act!=='go')return
 let dx=r.x-you.x,dz=r.z-you.z,l=hypot(dx,dz)||1,gap=Math.min(1.15,l*.6);h.to=[you.x+dx/l*gap,you.z+dz/l*gap];h.pace=2.6;h.eyes=you;h.how='hip';sign(h,far(h)<2.6?'palm':'none')
 if(P.warned>SHOVE+P.shoves*3.2&&far(h)<1.7){if(P.shoves++>=SHOVES){alarm(P,you,true);return}say(h,'aside',.5);sign(h,'none');fight.attack(h,'shove');b.more=0;b.feint=false}
 else if(P.warned>3&&!P.shoves&&!P.again){P.again=true;say(h,'aside',.5)}else if(P.warned<3)P.again=false}

// ---------------------------------------------------------------- what others tell them
// Violence at x, z, from city/bystanders.js. level: 0 a blow, 1 somebody is down, 2 worse, 3 a shot. by: who fired, if not the player
function trouble(x,z,level,defence,by){
 if(by?.party)return
 for(let P of parties){
  if(P.over||P.mood==='danger'&&!P.hot&&level<3&&defence)continue
  let d=Math.min(...all(P).map(h=>hypot(h.x-x,h.z-z)));if(d>[8,14,20,45][level])continue
  let you=!defence&&!by;alarm(P,you?me():{x,z},you,you&&level>2&&(d<25&&P.team.some(h=>!down(h)&&armed.sees(h,30)))?HOT:0)}}
// The player has hit one of them, from city/response.js
function struck(h){let P=h.party;if(P&&!P.over)alarm(P,me(),true,HOT,'hit')}
function step(dt){
 clock+=dt;if(!ready||mall?.on)return
 let open=hour>=HOURS[0]&&hour<HOURS[1],out=fight.state().out
 for(let P of [...parties]){
  let [x,z]=middle(P),d=Math.min(hypot(x-me().x,z-me().z),far(P.rich[0]))
  if(out&&P.mood!=='stroll')P.over=true // the player has been knocked out or arrested. They are gone when the picture comes back
  if(d>GONE||P.mood!=='stroll'&&d>112||!open&&P.mood==='stroll'&&unseen(x,z)||P.over&&!all(P).some(h=>h.brawl)||far(P.rich[0])>45&&all(P).some(dead)&&all(P).every(h=>unseen(h.x,h.z))){takeAway(P);continue}
  if(P.over)continue
  for(let h of all(P))if(h.rag&&!h.brawl){enlist(h);if(!walk&&far(h,pos)<9)struck(h);else alarm(P,h,false)} // run over
  P.wary=Math.max(0,P.wary-dt)
  let far_=Math.min(...all(P).map(h=>far(h)))
  if((P.mood==='stroll'||P.mood==='close')&&far_<menace()&&Math.abs(hero.y-armed.feet(P.team[0]))<4&&P.team.some(h=>armed.sees(h,16)))alarm(P,me(),true)
  if(P.mood==='stroll'||P.mood==='close')tooClose(P,dt)
  if(P.mood==='stroll')stroll_(P,dt);else if(P.mood==='danger')danger(P,dt);else if(P.mood==='back')back(P,dt)}
 if(open&&!out&&parties.length<MOST&&(wait-=dt)<0)wait=setOut()?chance(...AGAIN):2}
return {step,trouble,struck,now:(near=12)=>!!setOut(near,60,true), // now(): a party close to the player at once, for a look at them
 state:()=>parties.map(P=>({mood:P.mood,s:P.s,way:P.way,hot:P.hot,fear:P.fear,pause:P.pause,shoves:P.shoves,rich:P.rich,team:P.team})),get list(){return parties}}})()
