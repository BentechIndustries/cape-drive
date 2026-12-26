// The people at the minibus taxi rank above Cape Town Station: those who stand in line on the islands and get in one after
// another, those whom the taxis bring in the morning, the gaatjies who call out where a taxi goes, the marshals, the traders at
// their tables, and passers-by. city/rank-life.js drives the taxis and asks here who gets in and out. Places are [u, v] on the
// grid of the station, as in city/rank.js.
//
// They belong to the people of the street (people in index.html), but stand on the deck: h.up says how high. With h.led set
// they are moved from here. Whoever gets into a fight is let go, and taken away once nobody looks.
CITY.rank.people=(()=>{
const {g,TOP,ground,SELLERS,places,cars,share,FULL,DOOR,seats,line:{R0}}=CITY.rank,[W]=FLEET.taxi.half
const WALK=81.6,ROOM=.8,MOST=8 // the covered walk that nearly everybody comes by, from one to the next in a line, and how many fit in one
const FLOW=[.007,.02,.07],LINE=[.4,1.6,5] // by how many go there: how many come in a second at the busiest hour, and how many wait at the start
const STROLL=20,CROWD=CITY.small?55:115 // passers-by, and everybody together, at most
const few=CITY.small?.5:1
const chance=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.floor(Math.random()*a.length)],turnOf=(a,b)=>Math.atan2(sin(b-a),cos(b-a)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const mine=new Set(),strays=[],strollers=[],posts=[]
let on=false,me=null

// ---------------------------------------------------------------- one of them
const inFight=(h,dt)=>CITY.climbers.move(h,dt,()=>null,()=>2) // up here they have to mind the edges
function put(h){let [x,z]=g.at(h.u,h.v);h.x=h.homeX=x;h.z=h.homeZ=z;h.up=ground(h.u,h.v)+(h.stepUp||0);h.lift=CITY.climbers.lift(x,z)}
// to: the heading as [u, v] goes, 0 along u. look: which body, or none for one of the commuters
function make(u,v,to,list,look){
 let [x,z]=g.at(u,v),h=CITY.riders.someone({x,z,r:R0+to},1+Math.floor(Math.random()*FULL),Math.random())
 if(look!==undefined){h.look=look;h.body=null}
 Object.assign(h,{u,v,led:true,idle:false,move:inFight,speed:chance(1.2,1.5),bias:chance(-.35,.35)});put(h);enlist(h,list);mine.add(h);people.push(h);pose(h);return h}
function enlist(h,list){if(h.list)h.list.splice(h.list.indexOf(h),1);h.list=list;list?.push(h)}
function drop(h){enlist(h,null);mine.delete(h);let i=people.indexOf(h);if(i>=0)people.splice(i,1)}
// Is somebody not free to go on with what they do? Those who only look on, or were pushed, stay in line. Whoever fights, runs or lies on the ground is let go.
function busy(h){
 if(h.hit||h.brawl?.act==='watch')return true
 if(!h.brawl&&!h.rag)return false
 if(h.list!==strays){enlist(h,strays);h.led=false;h.manner=undefined;h.stepUp=0}
 return true}
// Can somebody come or go at that place without the player seeing it? far: from so many metres it does no harm
function hidden(x,z,far=95){
 let d=hypot(x-cam.position.x,z-cam.position.z);if(d>far)return true
 fleetBall.center.set(x,TOP+1,z);fleetBall.radius=1.4;return d>8&&!fleetView.intersectsSphere(fleetBall)}
const face=(h,to,dt)=>{h.r+=turnOf(h.r,R0+to)*(1-Math.exp(-dt*5))}
// straight on from one point of h.way to the next. True at the last one
function follow(h,dt,pace=h.speed){
 let left=pace*dt
 while(h.way.length){
  let [u,v]=h.way[0],a=u-h.u,b=v-h.v,d=hypot(a,b)
  if(d>left){h.u+=a/d*left;h.v+=b/d*left;h.r=R0+Math.atan2(b,a);put(h);return false}
  h.u=u;h.v=v;left-=d;h.way.shift()}
 put(h);return true}
// or round the others who are about, as people walk in the street
function send(h,points){Object.assign(h,{path:points.map(p=>g.at(...p)),leg:0,along:0,dir:1,aside:0,over:0,held:0,across:undefined})}
function wander(h,dt){
 h.dir=1;if(as(h.up+.3,()=>stroll(h,dt,me)))h.step+=dt*6.3
 ;[h.u,h.v]=g.back(h.x,h.z);put(h);let i=h.path.length-2,[a,b]=h.path.slice(-2);return h.leg===i&&h.along>hypot(b[0]-a[0],b[1]-a[1])-.35}

// ---------------------------------------------------------------- the lines
for(let b of places){
 Object.assign(b,{line:[],going:[],coming:[],due:0,pause:0,room:b.kerb?b.v>70?3:4:MOST})
 // from the head of the line to the door, which is on the left: at half the lanes that means round the nose
 let out=b.v-W-.36;b.door=b.kerb?b.v+DOOR:b.nose+FLEET.taxi.half[1]-DOOR
 if(b.kerb)b.steps=[[b.u-W-.32,b.door]]
 else if(b.side>0)b.steps=[[b.door+.1,out+.1],[b.door,out]]
 else{let e=b.isle[0]-b.isle[1]+.36;b.steps=[[b.nose+.2,e],[b.nose-.72,b.v+.5],[b.nose-.72,b.v-.7],[b.nose+.4,out],[b.door,out]]}}
// the k-th place in a line, and which way it looks
function spot(b,k){
 if(b.kerb)return b.v>70?[83.85,b.door-(k?.25+ROOM*k:0)]:[83.4,b.v-.9-ROOM*k]
 let [m,w]=b.isle;return [b.door+.86+ROOM*k,m+b.side*(w-.36)]}
const ahead=b=>b.kerb?PI/2:PI
const posted=v=>{let k=(v+56)/6.33,i=Math.floor(k);return -56+6.33*i+clamp((k-i)*6.33,1,5.33)} // between two columns of the walk
// from the walk to where they cross the lane that taxis leave by, and on along the island to the end of the line
function wayTo(b,from){
 let off=chance(-.35,.35);from=[from[0]+off,from[1]]
 if(b.kerb)return b.v>70?[from,[82.2,78.6],[82.95,81],[82.95,b.v-3.2]]:[from,[WALK+off,posted(b.v-5)],[83.4,posted(b.v-5)]]
 let v=posted(b.isle[0]);return [from,[WALK+off,v],[83.6,v]]}
function onIsland(b){
 let [m,,a]=b.isle,[u]=spot(b,b.line.length),s=b.side*.6;return [[83.6,posted(m)],[a+.4,m],[a+1.5,m-s],[a+3.3,m-s],[a+4.3,m],...u>a+4.6?[[u,m]]:[]]}
// may somebody step off the kerb at v? Not in front of a taxi that is on its way
const clear=v=>!cars.some(o=>o.speed>.4&&o.u<(o.phase==='out'?99:93)&&o.v<v+3&&o.v>v-4-3*o.speed)
const starts=[78,60,40,20,0,-20,-40,-57].map(v=>[WALK,v])
function arrive(b){
 let [,to]=b.kerb?[0,b.v]:b.isle,list=(b.v>70?starts.slice(0,3):starts).filter(p=>hidden(...g.at(...p),48))
 if(!list.length)return false
 let [u,v]=list.sort((p,q)=>Math.abs(p[1]-to)-Math.abs(q[1]-to))[Math.random()<.7?0:Math.min(1,list.length-1)],h=make(u,v,PI/2,b.coming);send(h,wayTo(b,[u,v]));h.leg9=0;return h}
function come(b,h,dt){
 if(busy(h))return
 if(h.leg9===0){if(wander(h,dt)){if(b.kerb)enlist(h,b.line);else{h.leg9=1;h.due=0}}}
 else if(h.leg9===1){face(h,0,dt);if((h.due-=dt)<0){h.due=.3;if(clear(h.v)){h.leg9=2;h.speed=1.55;send(h,onIsland(b))}}} // waits at the kerb
 else if(wander(h,dt)||h.u>spot(b,b.line.length)[0]-.2&&h.u>b.isle[2]+3.9){h.speed=1.3;enlist(h,b.line)}}
function wait_(b,dt){
 b.line.slice().forEach((h,k)=>{
  if(busy(h))return
  k=b.line.indexOf(h);let [u,v]=spot(b,k),a=u-h.u,c=v-h.v,d=hypot(a,c),front=b.line[k-1]
  // moves up once there is a gap in front
  if(d>.05&&(h.up9||d>1.2||!front||hypot(front.u-h.u,front.v-h.v)>ROOM+.3)){h.up9=true;h.way=[[u,v]];if(follow(h,dt,Math.min(h.speed,.3+d*2)))h.up9=false}
  else{h.up9=false;face(h,ahead(b)+h.bias,dt)}
  h.there=d<.4})}

// ---------------------------------------------------------------- in and out of a taxi
// called while one stands at the front of the lane
function board(b,o,dt){
 let h=b.line[0];if((b.pause-=dt)<0&&h?.there&&!h.brawl&&!h.hit&&seats(o)+b.going.length<FULL){enlist(h,b.going);h.way=b.steps.map(p=>[...p]);h.speed=1.5;h.in=0;b.pause=chance(1.2,2.4)}}
function getIn(b,o,dt){
 b.going.slice().forEach(h=>{
  if(busy(h))return
  let i=b.going.indexOf(h),front=b.going[i-1]
  if(!o||o.phase!=='load'){if(h.in<.3){h.stepUp=0;enlist(h,b.line);b.line.unshift(b.line.pop())}else drop(h);return} // it has gone without them
  if(front&&hypot(front.u-h.u,front.v-h.v)<.75){h.go=(h.go||0)*.9;return}
  if(h.way.length&&!follow(h,dt))return
  // up the step and through the door
  let to=b.kerb?0:PI/2;h.r=R0+to;h.in+=dt/.7;let k=smooth(h.in),[u,v]=b.steps.at(-1);h.stepUp=.38*smooth(k*1.6);h.u=u+.8*k*cos(to);h.v=v+.8*k*sin(to);put(h)
  if(h.in<1)return
  let n=seats(o)+1,all=CITY.seated.sitters.get(o);if(!all)CITY.seated.sitters.set(o,all={})
  drop(h);o.run[3]+=1/16;Object.assign(h,{led:false,up:undefined,lift:undefined,move:undefined,stepUp:0,seat:n});all[n]=h})}
// Where the taxis let people out beside the road, and the ways from there: to the walk past the roofs, or out to the bridge
const AWAY=[[[206.5,145],[204,142.4],[150,142.4],[146.9,139],[146.9,82],[147.8,78],[147.8,-57]],[[380,145],[425,145.8]]]
function letOut(o){ // the next one gets out. False when nobody is left
 let n=seats(o);if(!n)return false
 let id=Math.abs(o.run[3])*16%1,h=CITY.seated.take(o,n);o.run[3]-=1/16
 if(!on||mine.size>=CROWD||hypot(o.x-me.x,o.z-me.z)>75){return n>1}
 let u=o.u+DOOR*cos(o.h),v=o.v-W-.35;h??=CITY.riders.someone(o,n,id);people.push(h);mine.add(h)
 Object.assign(h,{u,v,led:true,idle:false,rest:null,flat:false,drop:0,move:inFight,speed:chance(1.3,1.6),bias:0,yaw:undefined,px:undefined,r:R0-PI/2});put(h);enlist(h,strollers);h.leaves=true
 send(h,[[u,v],[u+chance(-.6,.6),145+chance(-.3,.3)],...Math.random()<.65?AWAY[0]:AWAY[1]]);pose(h);return n>1}

// ---------------------------------------------------------------- passers-by
const PATHS=[[[WALK,-57],[WALK,71]],[[WALK,71],[WALK,-57]],[[147.6,-57],[147.8,78]],[[-14,160.8],[204,160.8]],[[33,-66.5],[139,-66.5]],[[81.7,79.5],[82.95,81],[82.95,116]],[[34.8,140],[34.8,161],[80,160.8]],[[-4,80],[78,80]],[[-15.5,66],[-15.5,-60]],[[208,145],[395,145]]]
function stroller(first){
 for(let n=0;n<6;n++){
  let path=any(PATHS),i=Math.floor(Math.random()*(path.length-1)),t=Math.random(),[a,b]=[path[i],path[i+1]],p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];if(!first&&!hidden(...g.at(...p)))continue
  let h=make(...p,0,strollers);send(h,path);Object.assign(h,{leg:i,along:t*hypot(b[0]-a[0],b[1]-a[1]),dir:Math.random()<.5?-1:1,speed:chance(1.15,1.6),leaves:false});return}}
function amble(h,dt){
 if(busy(h))return
 let {dir}=h;if(as(h.up+.3,()=>stroll(h,dt,me)))h.step+=dt*6.3;[h.u,h.v]=g.back(h.x,h.z);put(h)
 if((h.leaves||strollers.length>want())&&hidden(h.x,h.z,h.leaves?60:95))drop(h)}
const want=()=>Math.round(STROLL*few*share('stroll'))+strollers.filter(h=>h.leaves).length

// ---------------------------------------------------------------- those who work there
// [u, v, heading, what they are, from which hour to which]
const MARSHALS=[[137.6,80.6,-.5],[83.45,2.3,.2],[83.45,-14.3,.2],[211,145.2,1.4]]
const CALLS={Khayelitsha:['Khayelitsha! Khayelitsha!','Site C, Site B, Khayelitsha!','Khaye, Khaye, Khaye!'],'Mitchells Plain':['Mitchells Plain! Plain, Plain!','Town Centre, Mitchells Plain!'],Gugulethu:['Gugs, Gugs, Gugs!','Gugulethu! NY1, NY1!'],Nyanga:['Nyanga, Nyanga!','Nyanga terminus!'],
 'Wynberg via Mowbray':['Mowbray, Claremont, Wynberg!','Wynberg, Wynberg!'],'Sea Point / Camps Bay':['Sea Point! Camps Bay!'],Bellville:['Bellville, Bellville!','Bellville station, Bellville!'],'Hanover Park':['Hanover Park, Hanover Park!'],Langa:['Langa, Langa, Langa!'],Delft:['Delft, Delft!','Delft, one more!']}
const HURRY=['One more, one more!','Come, come, let’s go!','Two seats, two seats!','Sharp, sharp, get in!']
const post=(kind,p,hours,more)=>posts.push({kind,p,hours,h:null,...more})
for(let [u,v,[a,b]] of SELLERS)post('trader',[u,v,Math.atan2(b,a)],[chance(5.5,8),chance(17.5,20)])
for(let p of MARSHALS)post('marshal',p,[5,20.5])
for(let b of places)if(b.pull>1)post('gaatjie',b.kerb?[83.5,b.v+1.7,-1.2]:[b.isle[2]+1.2,b.isle[0]+b.side*.55,PI-.6*b.side],[b.pull>2?4.5:6,b.pull>2?22:20],{b})
const VESTS=[[30,0,'#ff7a1c'],[31,3,'#c9e52b']] // place among the bodies, which body, colour
function hire(q){
 let look
 if(q.kind==='marshal'){let [place,body,hue]=VESTS[posts.indexOf(q)%2];if(!folk[place]){if(!folk[20])return;CITY.guards.reworded(place,body,hue,['TAXI RANK','MARSHAL'])}look=place}
 else if(q.kind==='gaatjie')look=any([0,4,3,1])
 let h=q.h=make(...q.p,q.at=[],look);h.speed=1.2;h.idle=true
 if(q.kind==='marshal')Object.assign(h,{manner:CITY.guards.signing,sign:'none',since:0,hands:[null,null],peaceful:true})
 if(q.kind==='gaatjie'){h.gaatjie={held:false};h.manner=calling}}
// one arm up, and round and round, for as long as h.calls
const calling={pose(h,dt){h.wave=clamp((h.wave||0)+(h.calls>0?dt:-dt)*3,0,1);h.calls=(h.calls||0)-dt;if(h.wave<=0||!h.body)return
 let {q,scale:k,body:B}=h,s=sin(h.yaw),c=cos(h.yaw),t=performance.now()/1000+h.step0,w=smooth(h.wave)
 let limb=(i,j,n,side,up,ahead)=>{let d=hypot(side,up,ahead),x=(c*side+s*ahead)/d*n,y=up/d*n,z=(c*ahead-s*side)/d*n,l;aim.set(q[i].x+x,q[i].y+y,q[i].z+z);q[j].lerp(aim,w);l=q[j].distanceTo(q[i])||1;q[j].sub(q[i]).multiplyScalar(n/l).add(q[i])}
 limb(9,10,B.upper*k,-.5,-.1,.65);limb(10,11,B.fore*k,-.15+.4*sin(t*7),.85,.4+.25*cos(t*7))}}
const aim=new T.Vector3()
let voice=1 // seconds until somebody may call again
function work(q,dt){
 let h=q.h,open=hour>=q.hours[0]&&hour<q.hours[1]
 if(!h||!mine.has(h)){q.h=null;if(open&&(q.due=(q.due||0)-dt)<0){q.due=1;let [x,z]=g.at(q.p[0],q.p[1]);if(hidden(x,z))hire(q)}return}
 if(busy(h)){if(h.list===strays)q.h=null;return}
 if(!open&&hidden(h.x,h.z)){drop(h);return}
 let [u,v,to]=q.p
 if(hypot(h.u-u,h.v-v)>.1){h.way=[[u,v]];h.idle=false;follow(h,dt,1);return}
 h.idle=true
 if(q.kind==='gaatjie'){
  let o=q.b.taxis[0],loads=o?.phase==='load'&&!o.shut;h.r+=turnOf(h.r,R0+to+h.bias+(loads?.5*sin(performance.now()/2600+h.step0):0))*(1-Math.exp(-dt*2))
  if(loads&&voice<0&&hypot(h.x-me.x,h.z-me.z)<26&&Math.random()<dt*1.5){voice=chance(1.2,3.5);h.calls=chance(2,3);CITY.hustle.call({x:h.x,z:h.z,hustle:{g:h}},seats(o)>8&&Math.random()<.5?HURRY:CALLS[q.b.name]||[q.b.name+'! '+q.b.name+'!'])}
  else if(loads&&!(h.calls>-3)&&Math.random()<dt*.3)h.calls=chance(1.5,3)}
 else if(q.kind==='marshal'){
  // waves the next taxi on
  let o=cars.find(o=>o.speed>.6&&o.phase!=='load'&&Math.abs(o.u-h.u)<13&&Math.abs(o.v-h.v)<13&&!(h.since<1&&h.sign==='none'));h.eyes=o||null
  if((o?'come':'none')!==h.sign&&(h.keep=(h.keep||0)-dt)<0){h.sign=o?'come':'none';h.since=0;h.keep=chance(1.6,3)}
  let at=o?Math.atan2(o.v-h.v,o.u-h.u):to;h.r+=turnOf(h.r,R0+at)*(1-Math.exp(-dt*3))}
 else face(h,to+h.bias*1.3+.4*sin(performance.now()/4100+h.step0),dt*.4)
 put(h)}

// ---------------------------------------------------------------- every frame, before the taxis
function fill(){
 for(let b of places){
  let s=share('people')*few,n=Math.min(b.room,Math.round(LINE[b.pull-1]*s+chance(-.4,.4)));b.due=chance(0,1)/(FLOW[b.pull-1]*s+1e-4)
  for(let k=0;k<n;k++){let [u,v]=spot(b,k);make(u,v,ahead(b)+chance(-.3,.3),b.line)}
  if(Math.random()<FLOW[b.pull-1]*s*25){let from=any(starts),h=make(...from,PI/2,b.coming);send(h,wayTo(b,from));h.leg9=0}}
 for(let n=want();n-->0;)stroller(true)
 for(let q of posts)if(hour>=q.hours[0]&&hour<q.hours[1])hire(q)}
function empty(){for(let h of [...mine])if(!busy(h)||!h.brawl&&!h.rag)drop(h);for(let q of posts)q.h=null;on=false}
let was=null
function step(dt){
 me=walk?person:pos;let [u,v]=g.back(me.x,me.z),far=hypot(Math.max(-17-u,0,u-262),Math.max(-66-v,0,v-163)),jump=was!==null&&Math.abs((hour-was+36)%24-12)>.5;was=hour
 for(let h of strays.slice())if(!h.brawl&&!h.rag&&!h.hit&&(h.idle=true)&&hidden(h.x,h.z)||hypot(h.x-me.x,h.z-me.z)>170)drop(h)
 if(on&&(jump||far>150))empty() // jump: somebody set the clock
 if(!on){if(!folk.ready||far>138)return;on=true;fill()}
 voice-=dt
 for(let b of places){
  let s=FLOW[b.pull-1]*share('people')*few
  if((b.due-=dt)<0){if(b.line.length+b.coming.length>=b.room||mine.size>=CROWD||arrive(b))b.due=-Math.log(1-Math.random())/(s+1e-5);else b.due=1.5}
  for(let h of b.coming.slice())come(b,h,dt)
  wait_(b,dt);getIn(b,b.taxis[0],dt)}
 for(let h of strollers.slice())amble(h,dt)
 if(strollers.length<want())stroller()
 for(let q of posts)work(q,dt)}
return {step,board,letOut,mine,strays,strollers,posts,spot,arrive,empty,get on(){return on}}})()
