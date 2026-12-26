// The minibus taxi rank above Cape Town Station at work. Taxis turn off the bridge of Christiaan Barnard Street, come up Station
// Deck Road, queue along the east side of the yard, turn in under the roofs when their lane has room, load, and go back out to
// the traffic. city/rank.js has the place itself, with its lanes, islands and stalls, as [u, v] on the grid of the station.
//
// A taxi up here is not one of the traffic of city/traffic.js. It follows one of WAYS: a line of straight pieces and bends from the
// bridge through one lane and back to the bridge. o.s is how far along it the middle of the taxi is. All ways are the same up
// to GATE, the head of the queue, and there a taxi gets its lane. Those that arrive are the taxis of the traffic that reach the
// bridge, and new ones when it is out of sight. On the way out they are handed back (CITY.traffic.remove and adopt).
Object.assign(CITY.rank,(()=>{
const {g,TOP,high,KERB,LANES,KERBS,ISLES,SELLERS}=CITY.rank,{E,F}=CITY.gridKit,V3=T.Vector3
const [W,L]=FLEET.taxi.half,[NOSE,TAIL]=FLEET.taxi.axles.map(Math.abs) // half its width and length, and how far the axles are from the middle
const R0=Math.atan2(...E),turnOf=(a,b)=>Math.atan2(sin(b-a),cos(b-a)) // the heading of u, as headings go in the rest of the game
const level=u=>u<427?high(u):6.5 // how high the ground is, up to the bridge
const chance=(a,b)=>a+Math.random()*(b-a)

// ---------------------------------------------------------------- the lines they follow
// From corners [u, v, radius of the bend] to pieces [where it starts, its length, u, v, heading, how much it turns in a metre]
function lay(p){
 let out=[],s=0,cut=0,legs=p.slice(1).map(([u,v],i)=>[hypot(u-p[i][0],v-p[i][1]),Math.atan2(v-p[i][1],u-p[i][0])])
 legs.forEach(([l,h],i)=>{
  let [u,v]=p[i],next=legs[i+1],t=next?turnOf(h,next[1]):0,r=p[i+1][2]||50,far=r*Math.tan(Math.abs(t)/2),d=l-cut-far
  if(d<-.01)console.warn('The rank: no room for a bend at',p[i+1]);out.push([s,d,u+cut*cos(h),v+cut*sin(h),h,0]);s+=d
  if(t){out.push([s,r*Math.abs(t),u+(l-far)*cos(h),v+(l-far)*sin(h),h,Math.sign(t)/r]);s+=r*Math.abs(t)}
  cut=far})
 return {p:out,total:s,i:0}}
// the place and the heading s metres along it
function on(w,s){
 let {p,i}=w;while(i>0&&s<p[i][0])i--;while(i<p.length-1&&s>=p[i+1][0])i++;w.i=i
 let [a,,u,v,h,k]=p[i],d=s-a;if(!k)return [u+d*cos(h),v+d*sin(h),h]
 let e=h+k*d;return [u+(sin(e)-sin(h))/k,v-(cos(e)-cos(h))/k,e]}
// both axles are on the line, so the tail cuts the corners as it does in real life
function stand(w,s){let [a,b]=on(w,s+NOSE),[c,d]=on(w,s-TAIL),t=TAIL/(NOSE+TAIL);return [c+(a-c)*t,d+(b-d)*t,Math.atan2(b-d,a-c)]}

const TOWN=[[466.5,133.9],[456.1,148.2,9],[427.3,148.2],[404,147.6],[290,147.3],[205,147.3,30],[186,145.2,20],[140.3,145.2,4.6]] // off the bridge and to the queue
const HOME=[[88,72,14],[90.8,84,14],[90.8,157.6,5],[262,157.7],[330,157.6],[400,157.1],[427.3,153.2],[453.9,153.5,6.5],[451.6,165.7],[450.6,176]] // and out again
const PLACES=[...LANES.map(l=>({...l,at:[l.nose+L,l.v]})),...KERBS.map(k=>({...k,most:1,kerb:true,at:[k.u,k.v]}))]
for(let b of PLACES){
 let {v}=b,[u]=b.at,mid
 if(b.kerb){ // up the west lane, in to the kerb and out again
  let far=v>70,x=far?90.8:88;mid=[[140.3,76.5,10],[143.7,64.5,10],[143.7,-55.7,5],[88,-55.7,5]]
  if(far&&v<95)mid.push([88,71,8],[u,v-7,8],[u,v+3.4,7],[x,v+10,7]);else mid.push(...far?HOME.slice(0,2):[],[x,v-9.6,7],[u,v-3.8,7],[u,v+3.4,7],[x,v+9.6,7])
  b.way=lay([...TOWN,...mid,...HOME.slice(far?2:0)])}
 else{
  if(v>60)mid=[[140.3,72.2,5],[114.5,73,6],[106,v,6],[88,v,4.2]]
  else if(v>48)mid=[[140.3,72.2,5],[109,72.2,4.4],[109,v,4.2],[88,v,4.2]]
  else if(v>30)mid=[[140.3,72.2,5],[111,72.2,4.5],[111,61.2,4.5],[135.7,61.2,4.4],[135.7,v,4.2],[88,v,4.2]]
  else mid=[[140.3,76.5,10],[143.7,64.5,10],[143.7,v,4.2],[88,v,4.2]]
  b.way=lay([...TOWN,...mid,...HOME])}
 let w=b.way,P=w.p,[a]=P[P.findIndex(q=>!q[5]&&Math.abs(q[4]+PI/2)<.01&&Math.abs(q[2]-140.3)<.01)],top=on(w,a)[1]
 w.gate=a+top-79.6
 // where the first of them stands, and from where it is in the road that they all leave by
 let i=P.findIndex(b.kerb?q=>!q[5]&&Math.abs(q[2]-u)<.01&&q[0]>w.gate:q=>!q[5]&&Math.abs(q[3]-v)<.01&&Math.abs(Math.abs(q[4])-PI)<.01&&q[0]>w.gate)
 w.stop=P[i][0]+(b.kerb?v-P[i][3]:P[i][2]-u)
 // near the end of the road it waits for the traffic on the bridge
 let last=P.findLast(q=>!q[5]&&Math.abs(q[4])<.05&&q[1]>9);w.wait=last[0]+443.2-last[2];w.end=w.total-6
 // how fast it may go at each metre, and slowing down in time for what comes next
 let n=Math.ceil(w.total)+1,q=w.pace=new Float32Array(n)
 for(let j=0;j<n;j++){let [x,y,h]=on(w,j),k=P[w.i][5];q[j]=Math.min(k?Math.sqrt(2.3/Math.abs(k)):99,y>143&&x>150?10:y>86?7:x>91&&x<140&&y<70&&Math.abs(cos(h))>.9?3.4:x<92?5:6.4)}
 for(let j=n-1;j--;)q[j]=Math.min(q[j],Math.sqrt(q[j+1]**2+4.4))}
const FIRST=PLACES[0].way,GATE=FIRST.gate
{let q=Object.values(PLACES).map(b=>b.way.gate-GATE);if(q.some(d=>Math.abs(d)>.01))console.warn('The rank: the lanes do not begin at one place')}

// ---------------------------------------------------------------- how much goes on, by the hour
// [hour, share], joined by straight lines, as in busyHours of index.html. Guesses, not counts: in the morning taxis bring people and go
// back for more nearly empty, round noon more of them wait than there is work for, and in the evening the people wait.
const HOURS={
 taxis:[[0,.12],[2,.04],[4.3,.12],[5.5,.65],[6.5,.9],[9,1],[11,.85],[15,.85],[16.5,.6],[18.5,.6],[20,.4],[22,.25]], // in the lanes
 queue:[[0,0],[5,.15],[7,.5],[10,1],[14,1],[15.5,.6],[16.5,.25],[18.5,.2],[20,.3],[22,.1]], // in the queue for one
 people:[[0,.04],[4.3,.04],[6,.2],[9,.25],[12,.35],[15,.55],[16,.9],[17,1],[18.5,1],[19.5,.6],[21,.22],[23,.07]], // who wait for a taxi
 bring:[[0,.1],[4.5,.4],[5.5,.95],[8.5,.95],[10,.5],[15,.35],[18,.25],[22,.1]], // taxis that arrive with people in them
 full:[[0,.5],[4,.25],[5,.12],[8.5,.15],[11,.85],[14,1],[21,1],[23,.6]], // how many of the seats a driver wants taken before setting off
 stroll:[[0,.05],[4.5,.1],[6,.8],[7.5,1],[9.5,.75],[15,.8],[16.5,1],[18.5,1],[20,.4],[22,.15]]} // who just pass by
const share=k=>shareAt(HOURS[k],hour)
const PULL={Khayelitsha:3,'Mitchells Plain':3,Gugulethu:3,Nyanga:3,Delft:2,Langa:2,Philippi:2,'Samora Machel':2,'Hanover Park':2,Mfuleni:2,Manenberg:2,Dunoon:2,'Wynberg via Mowbray':2,Bellville:2} // how many go there: many, some, and else a few
for(let b of PLACES)Object.assign(b,{pull:PULL[b.name]||1,taxis:[],rest:0})
// how many taxis a lane should have, and how many wait in the queue
const wanted=b=>b.rest>0?0:Math.min(b.most,Math.round((b.pull*.9+.35*hash(b.v,3))*share('taxis')*(CITY.small?.5:1)))
const waiting=()=>Math.round((CITY.small?5:11)*share('queue'))

// ---------------------------------------------------------------- a taxi
// o.phase: 'in' (on the way to the queue, or in it), 'lane' (to its place under the roofs), 'load', 'go' (waits until the road is clear), 'out'.
// o.out: it still has people in it who get out beside the road on the way in.
const FULL=11,DOOR=.15 // how many passengers fit in, and the middle of the sliding door, forward of the middle of the taxi
const cars=[],loose=[];let made=0,running=false
const wayOf=o=>o.bay?.way||FIRST
function place(o){
 let [u,v,h]=stand(wayOf(o),o.s),[x,z]=g.at(u,v),r=R0+h,y=level(u),k=cos(h)*(level(u-1)-level(u+1))/2,c=cos(r+PI),s=sin(r+PI),n=1/Math.sqrt(1+k*k),e=o.matrix??=new Float32Array(16)
 if(o.kerb){let a=o.kerb;x+=a*cos(r);z-=a*sin(r)}
 Object.assign(o,{u,v,h,x,z,r,y,turning:o.phase==='out'&&u<97&&Math.abs(cos(h))>.03})
 e[0]=c;e[1]=0;e[2]=-s;e[4]=-k*n*s;e[5]=n;e[6]=-k*n*c;e[8]=s*n;e[9]=k*n;e[10]=c*n;e[12]=x;e[13]=y;e[14]=z;e[15]=1 // on a slope of k, down towards the nose
 if(o.shaking){let {roll,nose}=o.shaking;e[1]+=roll;e[9]+=nose}}
// a new one s metres along, with n passengers. was: one of the traffic, which it goes on from
function add(s,bay,n,was){
 let id=++made,o={kind:'taxi',paint:was?.paint||paintOf('taxi',0),tag:was?.tag??Math.floor(hash(id,3)*8),dents:was?.dents,run:was?[...was.run]:[0,.05,.25,(n+.05+.9*hash(id,7))/16],w:W,l:L,
  s,bay:bay||null,phase:bay?'lane':'in',speed:was?.speed||0,wait:0,nap:0,t:0,keen:.88+.24*hash(id,5),rank:true,pace:1+hash(id,2)*.1,calm:true,hustle:{next:chance(2,25)}}
 o.out=!bay&&seats(o)>0;cars.push(o);bay?.taxis.push(o);place(o);return o}
function drop(o){o.gone=true;for(let list of [cars,o.bay?.taxis||[]]){let i=list.indexOf(o);if(i>=0)list.splice(i,1)}if(o.open)o.open=null}
const seats=o=>Math.floor(Math.abs(o.run[3])*16+.001)

// ---------------------------------------------------------------- what is in its way
const things=[] // of this moment, as boxes: {u, v, h: heading, w and l: half its width and length, y: height, soft: a person}
function lookRound(){
 things.length=0;for(let o of cars)things.push(o)
 let box=(x,z,r,half,y)=>{let [u,v]=g.back(x,z);things.push({u,v,h:r-R0,w:half[0],l:half[1],y})}
 box(pos.x,pos.z,a,ours.half,ride.y);for(let c of CITY.garage?.blocks||[])box(c.x,c.z,c.r,c.half||FLEET[c.kind].half,c.y)
 if(cars.some(o=>o.u>405))for(let o of vehicles)if(o.matrix&&o.up>3&&Math.abs(o.x-JOIN[0])<75&&Math.abs(o.z-JOIN[1])<75)box(o.x,o.z,o.r,FLEET[o.kind].half,o.matrix[13])
 for(let h of people)if(h.up>5&&!h.aboard){let [u,v]=g.back(h.x,h.z),r=h.up>high(u)+.1?.14:.27;things.push({u,v,h:0,w:r,l:r,y:h.up,soft:true})} // who stands behind the kerb lets it pass closely
 if(walk&&onfoot.hero.mode!=='sit'){let [u,v]=g.back(person.x,person.z);things.push({u,v,h:0,w:.32,l:.32,y:onfoot.hero.y,soft:true,me:true})}}
const JOIN=g.at(455,152)
const meets=(u,v,h,q,room)=>boxes9(q.u-u,q.v-v,cos(h),sin(h),W,L,cos(q.h),sin(q.h),q.w,q.l,room)
// How much room o leaves beside something. One that turns out into the road swings its tail out: whoever comes up behind it keeps
// well back and lets it go, and whoever is already beside it goes first
function apart(o,q){
 if(q.soft)return .16
 let ahead=(q.u-o.u)*cos(o.h)+(q.v-o.v)*sin(o.h);if(q.turning&&!o.turning)return ahead>2?.7:.03
 return o.turning&&q.phase==='out'&&ahead<-1||o.wait>8&&!o.turning?.03:.25}
// How far it can go before it would touch something, up to `far` metres
const close=[]
function free(o,far){
 close.length=0
 for(let q of things){if(q===o)continue
  let e=q.u-o.u,f=q.v-o.v,l=far+L+q.l+1;if(e*e+f*f>l*l||Math.abs(q.y-o.y)>1.9||meets(o.u,o.v,o.h,q,0))continue
  close.push(q)}
 if(!close.length)return far
 let w=wayOf(o),hit=d=>{let [u,v,h]=stand(w,o.s+d);return close.some(q=>meets(u,v,h,q,apart(o,q)))}
 for(let d=Math.min(.6,far),last=0;;last=d,d=Math.min(far,d+1.2)){
  if(hit(d)){let lo=last,hi=d;for(let i=0;i<4;i++){let m=(lo+hi)/2;if(hit(m))hi=m;else lo=m}return Math.max(0,lo-(close.some(q=>q.soft)?.7:.5))}
  if(d>=far)return far}}

// ---------------------------------------------------------------- people in and out: city/rank-people.js, once the player is near enough to see any
const crowd=()=>CITY.rank.people?.on?CITY.rank.people:null
// The sliding door. Only a few of the nearest show it (o.shows), since a taxi with an open door is drawn by itself
function door(o,open,dt){
 o.door=clamp((o.door||0)+(open?dt/.6:-dt/.5),0,1)
 if(o.door>0&&o.shows){o.leaf??=[{side:1,k:0}];o.leaf[0].k=o.door;o.open=o.leaf}else if(o.leaf&&o.open===o.leaf)o.open=null
 return o.door}
function showDoors(){
 let {x,z}=cam.position,far=o=>hypot(o.x-x,o.z-z),list=cars.filter(o=>(o.phase==='load'||o.out&&o.speed===0||o.door>0)&&far(o)<48).sort((p,q)=>far(p)-far(q)-(p.shows?4:0)+(q.shows?4:0)).slice(0,CITY.small?3:6)
 for(let o of cars)o.shows=list.includes(o)}
function arrived(o){Object.assign(o,{phase:'load',t:0,shut:false,want:clamp(Math.round(FULL*share('full')*chance(.75,1.25)),1,FULL),patience:chance(110,240)})}
function loading(b,o,dt){
 if(o.stop||o.temper?.mood==='fight')return
 let c=crowd(),n=seats(o),none=share('full')<.3,rider=CITY.passenger?.on===o,late=o.t>o.patience;o.t+=dt
 if(!o.shut){
  if(c){if(!rider||!late)c.board(b,o,rider?dt*1.7:dt)}else if(n<FULL&&Math.random()<dt*[.01,.03,.09][b.pull-1]*share('people'))o.run[3]+=1/16
  o.shut=o.t>6&&(!c||!b.going.length&&(n>=FULL||!b.line.length||rider&&late))&&(n>=o.want&&!rider||late&&(n>0||none||rider))} // in the morning some go back empty
 if(!door(o,!o.shut,dt)&&o.shut){o.phase='go';o.t=0}}
// Does the driver take the player in? Only the one that is loading, and then it doesn't wait much longer (city/passenger.js)
function takes(o){if(o.phase!=='load'||o.shut)return false;o.patience=Math.min(o.patience,o.t+chance(9,14));return true}
// Along the road up to the deck: the places where those who bring people stop, the foremost first
const ROAD=FIRST.p.find(q=>!q[5]&&q[1]>60&&Math.abs(q[2]-290)<2),STOPS=[220.5,228,235.5,243,250.5,258].map(u=>ROAD[0]+ROAD[2]-u),HOLD=STOPS.at(-1)-9
function letOut(o,dt){
 if(!o.drop||o.drop===HOLD)o.drop=STOPS.find(s=>s>o.s+o.speed**2/3&&!cars.some(q=>q!==o&&q.drop===s))||HOLD
 if(o.speed||o.drop===HOLD||o.drop-o.s>.5)return
 let rider=CITY.passenger?.on===o;if(rider&&o.empty)CITY.passenger.end(o)
 if(door(o,!o.empty||rider,dt)===1&&!o.empty&&(o.t-=dt)<0){o.t=chance(.8,1.5);if(!(CITY.rank.people?.letOut(o)??(o.run[3]-=1/16,seats(o)>0)))o.empty=true}
 if(o.empty&&!o.door){o.out=false;o.drop=undefined}}

// ---------------------------------------------------------------- driving
// The road past the west end of the roofs, which all lanes come out on: is there room to turn into it at v? Two from lanes side by side
// would get in each other's way, so whoever has set off counts as well.
// After some time it pushes in, and the others brake.
const clearRoad=(o,v)=>{let far=o.t>9?.4:1.5;return !cars.some(q=>q!==o&&q.phase==='out'&&q.u<97&&q.v>v-8-far*q.speed&&q.v<v+5.8)}
// and is nobody coming on the bridge, on the side that they turn into?
function clearBridge(){
 for(let o of vehicles){if(!(o.up>3)||!o.matrix||cos(o.r-R0-PI/2)<.4)continue
  let [u,v]=g.back(o.x,o.z);if(u>445&&u<485&&v>108&&v<168&&(v>146||146-v<4+o.speed*3.4))return false}
 return !cars.some(q=>q.phase==='out'&&q.passed)}
let first=null // of those on their way to the bridge
function limit(o,w){
 if(o.stop||!(o.run[3]>0)||o.temper&&CITY.tempers.wish(o)==='brake')return o.s
 if(o.phase==='in')return o.out?o.drop??HOLD:GATE
 if(o.phase!=='out')return w.stop
 if(!o.passed&&!(o===first&&o.s>w.wait-14&&clearBridge()))return w.wait
 o.passed=true;return w.end}
function drive(o,dt){
 let w=wayOf(o),d=limit(o,w)-o.s,was=o.speed;o.wait=was<.3?o.wait+dt:0
 if(was===0&&(d<.06||(o.nap-=dt)>0)){o.run[1]=.05+.8*night;return}
 let far=Math.min(d,was*was/4.4+4),room=far>0?free(o,far):0,gap=room<far?room:Math.max(0,d);o.blocked=room<far
 if(CITY.passenger)gap=Math.min(gap,CITY.passenger.gap(o,dt));if(CITY.riders.stays(o,dt))gap=0
 let most=w.pace[Math.min(w.pace.length-1,Math.max(0,o.s|0))]*o.keen,to=Math.min(most,Math.sqrt(4.4*gap))
 o.speed+=clamp(to-was,-7*dt,2.3*dt);if(gap<.05)o.speed=0
 let go=Math.min(o.speed*dt,gap);if(o.speed<.08&&gap<.35){o.speed=0;o.nap=.15+.15*hash(made,o.s)}
 if(go>0){o.s+=go;place(o);o.run[0]=(o.run[0]-go/FLEET.taxi.wheel)%(2*PI)}
 o.run[1]=to<Math.min(most,was)-.2||o.speed===0?1.8:.05+.8*night;o.run[2]=.25+11*night}

// ---------------------------------------------------------------- from the traffic on the bridge and back to it
// the lane of the bridge that ends where they turn off (city/taxis.js lets minibuses take it)
let gateLane
function arrivals(){
 gateLane??=CITY.traffic.lanes.find(l=>{let [u,v]=g.back(...l.dir>0?l.e.p.at(-1):l.e.p[0]);return l.e.o.deck&&l.taxi&&hypot(u-454.8,v-151.3)<3})||null;if(!gateLane)return
 for(let i=gateLane.cars?.length;i-->0;){
  let o=gateLane.cars[i],left=gateLane.total-o.s;if(o.kind!=='taxi'||left>17||left<9||o.stop||o.temper||Math.abs(o.aside||0)>.2||onfoot.carrier===o&&CITY.passenger?.on!==o)continue
  let [u,v]=g.back(o.x,o.z),[a,b,h]=on(FIRST,0),s=(u-a)*cos(h)+(v-b)*sin(h);if(s<TAIL||s>14||cars.some(q=>q.phase==='in'&&Math.abs(q.s-s)<7))continue
  CITY.traffic.remove(o);let q=add(s,null,0,o);if(CITY.passenger?.on===o){q.out=true;CITY.passenger.move(o,q)}CITY.seated?.move(o,q);return q}}
// On to the lane that leaves the bridge. Where the traffic has none it is simply gone, as soon as nobody can see it
function leave(o){
 let q=CITY.traffic.adopt(o)
 if(q){q.speed=o.speed;q.run=[...o.run];CITY.seated?.move(o,q);CITY.passenger?.move?.(o,q);drop(o)}
 else if(unseen(o.x,o.z)||o.wait>25&&CITY.passenger?.on!==o)drop(o)}
// May one appear or vanish there? Out of view, or so far off that it is only a few dots
function unseen(x,z){
 let d=hypot(x-cam.position.x,z-cam.position.z);if(d>210)return true
 fleetBall.center.set(x,8,z);fleetBall.radius=5;return d>45&&!fleetView.intersectsSphere(fleetBall)}

// ---------------------------------------------------------------- every frame, after the traffic
let owed=0,look=0
const brought=()=>Math.random()<share('bring')?Math.floor(chance(5,FULL+1)):0
function fill(){
 for(let b of PLACES){if(share('people')>.8&&b.pull>1&&Math.random()<.5)b.rest=chance(5,50) // one has just left
  let n=wanted(b);for(let k=0;k<n;k++){let o=add(b.way.stop-k*6.3,b,k?0:Math.floor(chance(0,share('full')*8)));if(!k){arrived(o);o.t=chance(0,o.patience)}}}
 for(let k=0,n=waiting();k<n;k++)add(GATE-k*6.4,null,0)
 for(let s=GATE-waiting()*6.4-25;s>30;s-=chance(35,120))add(s,null,s<STOPS[0]-40?brought():0)}
function clear(){for(let o of [...cars])drop(o);loose.length=0;running=false}
function step(dt){
 let me=walk?person:pos,[u,v]=g.back(me.x,me.z),far=hypot(Math.max(-20-u,0,u-455),Math.max(-62-v,0,v-163)),reach=reachOf()+25
 if(!traffic9.checked||mall?.on||far>reach+(running?40:0)){if(running)clear();return}
 if(!running){running=true;fill()}
 lookRound();loose.length=0;CITY.rank.people?.step(dt)
 let next=null
 for(let b of PLACES){b.rest-=dt;let o=b.taxis[0];if(!o)continue
  if(o.phase==='lane'&&o.speed===0&&b.way.stop-o.s<.4)arrived(o)
  else if(o.phase==='load')loading(b,o,dt)
  else if(o.phase==='go'&&(o.t+=dt)&&clearRoad(o,b.kerb?b.v+6:b.v)){o.phase='out';b.taxis.shift();b.rest=share('people')<.8?0:b.pull===3?chance(35,75):b.pull===2?chance(15,50):0}} // in the evening it takes a while until the next one comes
 first=null;let left=o=>wayOf(o).wait-o.s
 for(let o of cars)if(!o.bay){if(!o.out&&(!next||o.s>next.s))next=o}else if(o.phase==='out'&&!o.passed&&(!first||left(o)<left(first)))first=o
 if(next&&next.s>GATE-40){let best=null,most=0;for(let b of PLACES){let n=(wanted(b)-b.taxis.length)/b.pull**.5+.1*hash(b.v,made);if(wanted(b)>b.taxis.length&&n>most){most=n;best=b}}
  if(best){next.bay=best;next.phase='lane';best.taxis.push(next)}}
 let short=PLACES.reduce((n,b)=>n+Math.max(0,wanted(b)-b.taxis.length),0)+waiting()-cars.filter(o=>o.phase==='in').length
 if(short>0&&!arrivals()&&(owed+=dt)>6&&!cars.some(o=>o.phase==='in'&&o.s<20)){let [x,z]=g.at(...on(FIRST,4));if(unseen(x,z)){owed=0;add(4,null,brought()).speed=8}}
 if((look-=dt)<0){look=.4;showDoors()}
 for(let o of [...cars]){
  if(o.out)letOut(o,dt)
  o.hustle.next-=dt;if(o.phase==='load'?!o.shut&&Math.random()<dt/60:o.phase==='out'&&o.blocked&&o.wait>2.5)CITY.hustle.hoot(o,o.phase==='load'?'here':'wait')
  drive(o,dt);if(o.shaking)place(o)
  let d=hypot(o.x-me.x,o.z-me.z);if(d<30)nearbyCars.push(o)
  if(o.speed)passing=Math.max(passing,(.24+.76*o.speed/11)/(1+d*.075))
  if(o.u>415)loose.push({kind:'taxi',x:o.x,z:o.z,r:o.r,up:o.y-gnd(o.x,o.z)})
  if(o.phase==='out'&&o.s>=wayOf(o).end-3)leave(o)
  else if((o.wait>45&&o.phase==='out'||!(o.run[3]>0)&&!o.stop)&&unseen(o.x,o.z))drop(o)}} // stuck, or nobody at the wheel any more
function remove(o){if(!o.rank)return false;drop(o);return true}
return {cars,loose,step,remove,takes,share,seats,FULL,DOOR,places:PLACES,line:{lay,on,stand,GATE,level,R0,free,things,close,lookRound,clearRoad},wanted,waiting,HOURS,add,drop,clear}
})())
