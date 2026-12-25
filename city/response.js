// Armed response. Beat up too many people and somebody calls it in: a marked bakkie comes by road and two guards get
// out with batons. city/combat.js does the fighting; this file counts the trouble, drives the bakkie, after the player's
// car too, and sends the two of them out and home again.
//
// The bakkie is the double cab of FLEET with a livery on top. Livery and uniforms are drawn here. The company's name
// stands in COMPANY and nowhere else.
CITY.response=(()=>{
const COMPANY='ADT',SERVICE='ARMED RESPONSE'
// Each person the player attacks may be the one that gets somebody to call. The chance is CHANCE for the first, twice
// that for the second in quick succession and so on, so the fourth makes it certain. After QUIET seconds without a
// blow one of them is forgotten every FORGET seconds; hitting the same person again within SAME seconds is no new one.
// Once the call has been made it stands: the guards keep at it until the player is knocked out, has knocked out both
// of them, or has got away.
const CHANCE=.25,MOST=5,QUIET=15,FORGET=30,SAME=60
const FAR_OUT=75 // how far from the bakkie the guards go after someone, in metres
const AWAY=300 // and this far from where it was called to, the player has got away
const VAIN=3 // times they get out without coming near the player, who must be shut off from them
const LATE=45 // seconds they keep looking for a car that they have not caught sight of yet
const LOSE=20,CLEAR=400 // seconds out of their sight, or metres of lead, that shake off the bakkie when it chases the player's car
const LOST=20 // seconds without a guard on the same floor before the mall gives up looking
// How hard the two are to beat: the fewest blows it takes, with up to two more; how often one goes on with a swing when
// punched; and how long they wait between swings, where 1 is as long as anybody else.
const GRIT=7,STEADY=.7,PAUSE=.7
const AGAIN=4 // the blows it takes to beat one who was already knocked out and is provoked once more
const HIGH=40 // how far up a wall or a roof they come after the player, in metres
const V3=T.Vector3,fight=CITY.combat,climbers=CITY.climbers
const angle=(from,to)=>Math.atan2(sin(to-from),cos(to-from)),chance=(a,b)=>a+Math.random()*(b-a),me=()=>walk?person:pos
let angry=false,heat=0,wanted=false,wild=false,entered=false,quiet=0,phase='idle',timer=0,car=null,path=null,goal=null,tries=[],reach=360,blocked=0,held=0,back=0,inWay=[],was=null,clock=0,scene=null,vain=0,met=false,lost=0,chase=false,close=false,unseen=0,halted=0
const seen=new WeakMap(),cars=[]

// ---------------------------------------------------------------- how much trouble
// combat.js calls this for every blow of the player that lands
function hit(h){
 quiet=0;if(h.jacker)return // hitting a carjacker is self-defence
 if(h.crew){if(!wanted||!h.brawl.fights)provoke();return} // they had given up
 let last=seen.get(h);seen.set(h,clock);if(clock-last<SAME)return
 let n=heat=Math.min(MOST,heat+1);if(Math.random()>=CHANCE*n)return
 if(!mall?.on)wanted=true;else if(!wild){wild=true;met=false;lost=0}}
// The player punches the bakkie, or a guard who had given up: both are after the player again at once, whether they were
// walking back, getting in, sitting inside or driving off. Even one who was knocked out has some fight left.
function provoke(){
 quiet=0;heat=Math.min(MOST,heat+1);wanted=true;vain=0
 if(phase!=='out'){angry=true;return}
 if(scene){scene=[me().x,me().z]}
 for(let h of crew){
  if(!h.on){outOf(h);continue}
  let b=h.brawl;if(!b||b.out||b.fights&&b.act!=='go'&&b.act!=='leave')continue
  if(h.down){h.down=false;b.hp=AGAIN;b.pace=4.7}
  b.fights=true;b.away=0;h.stuck=0;h.near=99
  if(h.in){h.in=false;h.step_=1-h.step_} // back out of the door
  else if(h.scaling==='go')h.scaling='square'
  else if(b.act==='go'&&!h.pull||b.act==='leave'){b.act='square';b.t=0;b.pace=Math.max(b.pace,4.7);h.detour=false}}}
// The player drives off in the bakkie, see city/garage.js. From then on `car` is only the place where it stood (lost). The
// two of them go after the player on foot, and once they are left behind another bakkie comes.
function steal(){
 cars.length=0;car={...car,matrix:Float32Array.from(car.matrix),run:[0,0,0,0],speed:0,lost:true};kit.visible=false
 provoke();heat=MOST;tell(`You have stolen the bakkie of ${COMPANY}`)}
function another(){
 let {x,z}=me();remove();if(!wanted)return
 phase='called';scene=[x,z];vain=0;timer=5;reach=360;tries=[];tell(`${COMPANY} is sending another bakkie`)}
function forget(dt){clock+=dt;if((quiet+=dt)>QUIET)heat=Math.max(0,heat-dt/FORGET)}
// Inside the mall its own guards deal with it, and nobody calls the bakkie. city/mall.js asks here in every frame
// whether they should, and says if one of them is near enough to come. Going in also sends home a bakkie that is on
// its way.
function inside_(dt,near){
 if(!entered){entered=true;heat=0;wanted=wild=false;if(phase!=='idle')remove()}
 forget(dt)
 if(wild&&!fight.state().out){if(near){met=true;lost=0}else if(met&&(lost+=dt)>LOST){wild=false;heat=0}} // hidden from all of them, or none left standing
 return wild}

// ---------------------------------------------------------------- finding a way
const hidden=(x,z,far=110)=>{
 let p=cam.position,dx=x-p.x,dz=z-p.z,d=hypot(dx,dz);if(d>reachOf()+15)return true
 cam.getWorldDirection(look);return d>far&&dx*look.x+dz*look.z<-.2*d||d>70&&clearPath(p.x,p.z,x,z,.5,true)<1}
const look=new V3()
// street corners out of sight between two distances from the player, in any order
function corners(near,far){
 let {x,z}=me(),{nodes,edges}=CITY.gps.network(),list=[]
 nodes.forEach(n=>{let d=hypot(n.x-x,n.z-z);if(d>near&&d<far&&n.out.some(e=>edges[e].open&&edges[e].w>=5))list.push(n)})
 for(let i=list.length;i-->1;){let j=Math.floor(Math.random()*(i+1));[list[i],list[j]]=[list[j],list[i]]}
 return list}
const LONG=2.62,OUT=.3 // half the length of the bakkie, and the step between the tracks it can choose from
// Other cars: those of the traffic and the player's own. Would the bakkie touch one, standing at x, z?
// As long as they are after the player no traffic rule counts: against one-way streets, turning round in the road and
// overtaking on the other side. On the way home they drive like anybody else.
const rush=()=>phase!=='leaving'
const sight=()=>Math.max(60,car.speed*car.speed/9+20)
const others=()=>[...vehicles.filter(q=>traffic9.checked&&Math.abs(q.x-car.x)<sight()&&Math.abs(q.z-car.z)<sight()&&Math.abs((q.matrix?.[13]??0)-(car.level??0))<2.5),{x:pos.x,z:pos.z,r:a,half:[ours.half[0]+.01,ours.half[1]+.14]},...CITY.garage?.blocks||[]]
const touches=(x,z,r,q,room)=>{let dx=q.x-x,dz=q.z-z,[w,l]=FLEET.bakkie.half,[W,L]=q.half||FLEET[q.kind].half;return dx*dx+dz*dz<40&&boxes9(dx,dz,sin(r),cos(r),w,l,sin(q.r),cos(q.r),W,L,room)}
const tight=(x,z,r)=>[-.75,.75].some(t=>fixedCarHit(x+t*sin(r),z+t*cos(r),r))||inWay.some(q=>touches(x,z,r,q,.35))
function laneBend(poses,minR){ // a smooth line through [x,z,r] poses, or null if it is too tight
 let lane=[{x:poses[0][0],z:poses[0][1],s:0}],R=1e3
 for(let i=1;i<poses.length;i++){
  let [x,z,r]=poses[i-1],[X,Z,q]=poses[i],d=hypot(X-x,Z-z),k=d*(.35+.2*(1-cos(q-r))/2),n=Math.max(1,Math.ceil(d/1.2))
  for(let j=1;j<=n;j++){
   let t=j/n,u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,e=t*t*t,last=lane.at(-1)
   let px=a*x+b*(x+k*sin(r))+c*(X-k*sin(q))+e*X,pz=a*z+b*(z+k*cos(r))+c*(Z-k*cos(q))+e*Z
   let l=hypot(px-last.x,pz-last.z),h=l>.01?Math.atan2(px-last.x,pz-last.z):r,was=last.r??poses[0][2],turn=Math.abs(Math.atan2(sin(h-was),cos(h-was)))
   if(turn>.03)R=Math.min(R,l/turn)
   if(R<minR)return null
   lane.push({x:px,z:pz,s:last.s+l,r:h})}}
 return lane.length>1&&lane.at(-1).s>.05?{lane,total:lane.at(-1).s,R}:null}
// Turns a route of city/gps.js into a line to drive: on the left, round parked cars, with corners rounded off and a
// speed for every metre. `from` is where the bakkie stands now.
function lay(way,from,middle,fast){ // middle: down the middle of the road, as a carjacker drives. fast: after the player
 let q=[],mean=(a,n)=>a.map((_,i)=>{let m=Math.min(n,i,a.length-1-i),x=0,z=0;for(let k=-m;k<=m;k++){x+=a[i+k].x;z+=a[i+k].z}return {...a[i],x:x/(2*m+1),z:z/(2*m+1)}})
 way.line.forEach(([x,z],i)=>{if(!i)return;let [X,Z]=way.line[i-1],l=hypot(x-X,z-Z),n=Math.max(1,Math.round(l));for(let k=i>1?1:0;k<=n;k++)q.push({x:X+(x-X)*k/n,z:Z+(z-Z)*k/n,e:way.runs[i-1]})})
 if(q.length<4)return null
 let turn=a=>a.forEach((p,i)=>{let b=a[Math.max(0,i-1)],c=a[Math.min(a.length-1,i+1)];p.r=hypot(c.x-b.x,c.z-b.z)>.01?Math.atan2(c.x-b.x,c.z-b.z):a[i-1]?.r??0})
 q=mean(mean(q,3),3);turn(q)
 // how far left of the middle: the lane where that is free, otherwise the nearest track past what stands there
 let lane=p=>middle?0:p.e.single?p.e.w>=9?1:0:clamp(p.e.w/4-.1,.8,1.6),at=(p,o)=>[p.x+o*cos(p.r),p.z-o*sin(p.r)]
 let bad=q.map(p=>tight(...at(p,lane(p)),p.r)),tracks=[],wide=inWay.length?12:8;for(let k=-wide;k<=wide;k++)tracks.push(k*OUT)
 let cost=[],back=[]
 q.forEach((p,i)=>{
  let close=false;for(let k=-10;k<=10&&!close;k++)close=!!bad[i+k]
  let room=Math.max(0,p.e.w/2-.9),here=tracks.map(o=>(o-lane(p))**2*.2+(Math.abs(o)>room?(Math.abs(o)-room)*8:0)+(close&&tight(...at(p,o),p.r)?60:0))
  if(!i){cost=here;back.push(null);return}
  let from=[],next=here.map((c,k)=>{let best=k;for(let j of [k-1,k+1])if(cost[j]+.5<cost[best]+(best===k?0:.5))best=j;from.push(best);return c+cost[best]+(best===k?0:.5)})
  cost=next;back.push(from)})
 let k=cost.indexOf(Math.min(...cost));for(let i=q.length;i--;){let [x,z]=at(q[i],tracks[k]);q[i].X=x;q[i].Z=z;if(i)k=back[i][k]}
 q=mean(q.map(p=>({x:p.X,z:p.Z,e:p.e})),2)
 if(from){
  turn(q);let p=q[0]
  if(cos(p.r-from.r)<.1){let to=q[Math.min(4,q.length-1)],bend=laneBend([[from.x,from.z,from.r],[to.x,to.z,to.r]],.4);if(bend)q=[...bend.lane.map(b=>({x:b.x,z:b.z,e:p.e})),...q.slice(5)]}
  else{let dx=from.x-p.x,dz=from.z-p.z;q.forEach((o,i)=>{let t=1-ease(i/12);o.x+=dx*t;o.z+=dz*t})}}
 let s=0;q=q.filter((p,i)=>!i||hypot(p.x-q[i-1].x,p.z-q[i-1].z)>.05);turn(q)
 q.forEach((p,i)=>{if(i)s+=hypot(p.x-q[i-1].x,p.z-q[i-1].z);p.s=s})
 q.forEach((p,i)=>{let b=q[Math.max(0,i-2)],c=q[Math.min(q.length-1,i+2)];p.v=clamp(Math.sqrt((fast?8:4.4)*(c.s-b.s)/(Math.abs(angle(b.r,c.r))||.001)),3,p.e.w>=9?fast?38:17:p.e.w>=6?fast?28:14:fast?15:10)})
 for(let i=q.length-1;i--;)q[i].v=Math.min(q[i].v,Math.sqrt(q[i+1].v**2+(fast?14:8)*(q[i+1].s-q[i].s)))
 return {lane:q,total:s,at:0}}
// In a hurry other cars and people are driven round without waiting: each car stands where the bakkie will meet it
function ahead(){
 let u=sin(car.r),w=cos(car.r);return people.filter(h=>hypot(h.x-car.x,h.z-car.z)<sight()).map(h=>({x:h.x,z:h.z,r:0,half:[.5,.5]})).concat(others().filter(q=>!q.half).flatMap(q=>{
  let d=(q.x-car.x)*u+(q.z-car.z)*w,s=q.speed||0,on=s*cos(q.r-car.r),t=Math.max(0,d)/(Math.max(car.speed,10,on+6)-on);if(d<-7||t>6)return []
  return (s<.3?[0]:[-1,-.5,0,.5,1]).map(k=>Math.max(0,t+k)).map(t=>({...q,x:q.x+sin(q.r)*s*t,z:q.z+cos(q.r)*s*t}))}))}
function sendTo(x,z,from){
 let way=CITY.gps.route(from.x,from.z,from.r??null,{x,z},false,rush());if(!way||way.total<2)return false
 let p=lay(way,from.r===undefined?null:from,false,rush());if(!p)return false
 path=p;goal={x,z};blocked=back=0;return true}

// ---------------------------------------------------------------- the bakkie
function appear(){
 let {x,z}=me()
 for(let n=0;n<3&&tries.length;n++){
  let c=tries.pop();if(!hidden(c.x,c.z)||deckAt(c.x,c.z,1e9)||!inside(c.x,c.z,perimeter))continue
  let way=CITY.gps.route(c.x,c.z,null,{x,z},false,true);if(!way||way.total>reach||way.off>FAR_OUT)continue
  if(!sendTo(x,z,{x:c.x,z:c.z}))continue
  let p=path.lane[0];if(!hidden(p.x,p.z)||vehicles.some(o=>hypot(o.x-p.x,o.z-p.z)<9))continue
  car={kind:'bakkie',x:p.x,z:p.z,r:p.r,paint:[.92,.93,.94],tag:3,run:[0,0,0,.6],speed:8,s:0};cars.push(car);standFleet(car);return true}
 return false}
function remove(){
 for(let h of crew)aboard(h)
 cars.length=0;car=path=goal=scene=null;phase='idle';timer=blocked=held=back=0;chase=close=angry=false;kit.visible=false}
function drive(dt,stopAt){
 let o=car,{lane}=path,i=path.i||0;while(i<lane.length-2&&lane[i+1].s<path.at)i++;path.i=i
 let slow=Math.min(lane[i].v,lane[i+1]?.v??0),brake=d=>Math.sqrt(9*Math.max(0,d)),gap=stopAt-path.at,u=sin(o.r),w=cos(o.r),free=gap
 let stop=(x,z,wide,room)=>{let dx=x-o.x,dz=z-o.z,d=dx*u+dz*w;if(d>0&&d<28&&Math.abs(dx*w-dz*u)<wide&&d-LONG-room<gap){gap=d-LONG-room;o.by={x,z,r:0,half:[.4,.4]};o.room=d-LONG}}
 let near=others(),lead=chase&&!walk?Math.max(0,carVX*u+carVZ*w):0,most=Math.sqrt(9*Math.max(0,gap)+lead*lead) // behind a car that is itself on the move
 if(lead)gap=1e3
 if(back>0){backwards(dt,near);return}
 // never into another car: the line ahead is tried out as far as it needs to stop
 o.by=null
 for(let q of near){
  let keep=q.half?7:2.2,after=(q.x-o.x)*u+(q.z-o.z)*w<0&&cos(q.r-o.r)>.5 // far enough from the player's car to pull out past it
  if(hypot(q.x-o.x,q.z-o.z)>o.speed*o.speed/9+16||touches(o.x,o.z,o.r,q,0))continue
  for(let d=.4,j=i,end=o.speed*o.speed/9+keep+3;d<end;d+=.4){
   while(j<lane.length-2&&lane[j+1].s<path.at+d)j++
   let a=lane[j],b=lane[j+1],f=clamp((path.at+d-a.s)/(b.s-a.s||1),0,1)
   let x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f,r=a.r+angle(a.r,b.r)*f,later=q.speed>.3&&!after?q.speed*Math.min(1.8,d/Math.max(o.speed,2)):0
   // and where that car will be by then, so that two on the move don't meet
   let soon=rush()&&q.speed>.3&&d>1.5?q.speed*d/Math.max(o.speed,4):0 // in a hurry it counts where that car will be when the bakkie gets there
   if(soon?touches(x,z,r,{...q,x:q.x+sin(q.r)*soon,z:q.z+cos(q.r)*soon},.2):touches(x,z,r,q,.2)||later&&(touches(x,z,r,{...q,x:q.x+sin(q.r)*later,z:q.z+cos(q.r)*later},.3)||touches(x,z,r,{...q,x:q.x+sin(q.r)*later/2,z:q.z+cos(q.r)*later/2},.3))){if(q.half&&lead){most=Math.min(most,Math.sqrt(9*Math.max(0,d-keep)+lead*lead));if(d<keep)most=Math.min(most,lead*.9)}else if(d-keep<gap){gap=d-keep;o.by=q;o.room=d}break}}}
 if(walk&&onfoot.carrier!==o&&!CITY.buses.within())stop(person.x,person.z,1.4,1.6)
 // nor into people: anyone on the line ahead, or about to step onto it, as far as it needs to stop
 let brakes=o.speed*o.speed/16+12
 for(let h of people){
  let dx=h.x-o.x,dz=h.z-o.z,d=hypot(dx,dz);if(d>brakes+6||dx*u+dz*w<-LONG)continue
  if(d<28)stop(h.x,h.z,1.15,1.2)
  let go=!h.rag&&!h.idle?1.2*clamp(d/Math.max(o.speed,4),0,1.5):0,X=h.x+sin(h.r)*go,Z=h.z+cos(h.r)*go
  for(let j=i;j<lane.length&&lane[j].s<path.at+brakes;j+=2){let p=lane[j];if(hypot(p.x-h.x,p.z-h.z)<1.4||go&&hypot(p.x-X,p.z-Z)<1.4){let room=p.s-path.at-LONG-1.4;if(room<gap){gap=room;o.by={x:h.x,z:h.z,r:0,half:[.4,.4]};o.room=room}break}}}
 let target=Math.min(slow,brake(gap),most);if(gap<.1)target=0
 let was=o.speed
 o.speed+=clamp(target-o.speed,-9*dt,(rush()?hypot(o.x-me().x,o.z-me().z)>70?8:6:3.4)*dt);if(o.speed<.05&&!target)o.speed=0
 skidOther(o,was-o.speed,dt)
 let go=Math.min(o.speed*dt,Math.max(0,path.total-path.at)),at=path.at,before=[o.x,o.z,o.r];path.at+=go;o.s+=go;if(rush()&&path.at>12)o.again=0
 while(i<lane.length-2&&lane[i+1].s<path.at)i++
 let a=lane[i],b=lane[i+1],f=clamp((path.at-a.s)/(b.s-a.s||1),0,1);o.x=a.x+(b.x-a.x)*f;o.z=a.z+(b.z-a.z)*f
 if(go)o.r+=angle(o.r,Math.atan2(b.x-a.x,b.z-a.z))*(1-Math.exp(-go/1.9))
 if(go&&near.some(q=>touches(o.x,o.z,o.r,q,0)&&!touches(...before,q,0))){[o.x,o.z,o.r]=before;path.at=at;o.speed=go=0} // somebody turned in just in front
 blocked=o.speed<.3&&free>2?blocked+dt:0;held=blocked?held+dt:Math.max(0,held-go/4)
 // A car that stays where it is has to be driven round, such as one the player left there, which is on no street (on). Others get a little longer, or the time of a red light.
 if(o.by&&!(chase&&!walk&&o.by.half)&&blocked>(rush()?1.5:o.by.half||!o.by.on?4:o.by.on.stops?.length?16:8)){back=Math.max(.01,7-o.room+3*(o.again||0));path.back=0}
 o.run[0]=(o.run[0]-go/FLEET.bakkie.wheel)%(2*PI);o.run[1]=target<o.speed-.2||!o.speed?1.8:.05+.8*night}
// Room to turn out comes first, as far as there is any behind. Then a new line past whatever stands there, or on another
// way when leaving; if there is none, it waits and tries again later.
function backwards(dt,near){
 let o=car,u=sin(o.r),w=cos(o.r),go=Math.min(back,(rush()?4:1.6)*dt),x=o.x-u*go,z=o.z-w*go,behind=q=>{let dx=q.x-o.x,dz=q.z-o.z,d=-(dx*u+dz*w);return d>0&&d<LONG+1&&Math.abs(dx*w-dz*u)<1.3}
 o.run[1]=.05+.8*night
 if(rush()&&!(clock<o.shut))for(let q of near)if(q.kind&&(q===o.by||hypot(q.x-o.x,q.z-o.z)<18&&cos(q.r-o.r)<.5))q.yields=3 // the traffic waits for them to get out, city/traffic.js
 if(!near.some(q=>touches(x-u*.3,z-w*.3,o.r,q,.1)&&!touches(o.x,o.z,o.r,q,0))&&!fixedCarHit(x-u*.4,z-w*.4,o.r)&&!(walk&&behind(person))&&!people.some(behind)){
  o.x=x;o.z=z;o.speed=0;o.run[0]=(o.run[0]+go/FLEET.bakkie.wheel)%(2*PI);path.back+=go;if((back-=go)>.001)return}
 if(path.back<.4&&back>1){o.shut=clock+5;for(let q of near)if(q.yields)q.yields=0} // no room behind: then the others go first
 back=0;let old=path,to=goal
 inWay=near.filter(q=>q.half||q.speed<.3);if(o.by?.half)inWay.push(o.by)
 // a car that comes head on closes up while they back away: it counts where it is, and a little further on
 if(rush()){inWay.push(...ahead());if(o.by?.kind)for(let d of [0,2.5])inWay.push({...o.by,x:o.by.x+sin(o.by.r)*d,z:o.by.z+cos(o.by.r)*d})}
 let found=sendTo(to.x,to.z,o)&&!path.lane.some(p=>p.s<26&&tight(p.x,p.z,p.r));inWay=[]
 if(found&&!rush()){o.again=0;return}
 o.again=Math.min(3,(o.again||0)+1) // further back next time
 if(found)return
 if(phase==='leaving')leave()
 else if(!sendTo(to.x,to.z,o)){path=old;goal=to;path.at=Math.max(0,path.at-path.back);path.i=0;blocked=0}}
// where on its way it should stop: near the player, or at the end
function halt(){let {x,z}=me();for(let i=path.i||0;i<path.lane.length;i++){let p=path.lane[i];if(hypot(p.x-x,p.z-z)<12)return Math.max(p.s,0)}return path.total}

// ---------------------------------------------------------------- the two guards
const colour=(v,k=1)=>new T.Color(v).multiplyScalar(k)
const crew=[0,1].map(i=>({x:0,z:0,r:0,homeX:0,homeZ:0,span:0,dir:1,step:i*2.3,step0:i*2.3,speed:1,run:false,idle:true,scale:1.02+i*.035,rag:null,q:Array.from({length:15},()=>new V3()),gait:1,arms:.9,stoop:.01,
  face:new T.Quaternion(),feet2:[new T.Quaternion(),new T.Quaternion()],body:null,habits:{always:1},rank:0,look:4,guard:true,baton:true,crew:true,steady:STEADY,pause:PAUSE,side:i?-1:1,
  // skin, shirt, trousers, boots, hair, eyes, and the seventh for cap and vest
  dye:[i?colour(0xffffff,.62):colour(0xffffff,.95),colour(0x5b7391),colour(0x18233a),colour(0x17181a),colour(0x2a221d),colour(0xffffff),colour(0x141a26)]}))
const door=(side,out,back=0)=>{let u=sin(car.r),w=cos(car.r);return [car.x+(.62-back)*u-side*out*w,car.z+(.62-back)*w+side*out*u]}
function getOut(){
 phase='out';timer=0;car.run[3]=0;chase=false;scene=[me().x,me().z];climbers.forget() // nobody at the wheel
 for(let h of crew){h.down=false;outOf(h)}}
function outOf(h){ // the driver on the right, the other on the left
 h.side=h===crew[0]?1:-1
 let [x,z]=door(h.side,.95);Object.assign(h,{x,z,homeX:x,homeZ:z,r:car.r-h.side*PI/2,yaw:undefined,px:undefined,hit:null,rag:null,grit:h.down?AGAIN:GRIT+Math.floor(Math.random()*3),step_:0,late:h.side<0?.35:0,shut:0,back:0,stuck:0,near:99,down:false,in:false,detour:false,pull:0,on:true,mark:null});climbers.rest(h)
 people.push(h);let b=fight.involve(h,true);b.act='still';b.wait=0;b.pace=4.7+Math.random()*.4;b.cool=chance(.3,.9);pose(h)}
function aboard(h){
 h.on=false;climbers.rest(h);if(h.brawl){h.homeX=h.x;h.homeZ=h.z;fight.release(h)}
 h.rag=h.hit=null;let i=people.indexOf(h);if(i>=0)people.splice(i,1)}
function send(h){let b=h.brawl;h.pull=0;if(car.lost){h.stuck=0;if(hidden(h.x,h.z,40))aboard(h);else if(!wanted&&!h.scaling)b.act='leave';return}b.act='go';h.way=null;if(h.scaling){h.scaling='go';b.act='still'}b.t=0;b.fights=false;b.wait=0;h.detour=false
 // to the nearer side of the bakkie, one behind the other if both come from there
 h.side=(h.x-car.x)*-cos(car.r)+(h.z-car.z)*sin(car.r)<0?-1:1;h.back=crew.some(o=>o!==h&&o.on&&o.brawl?.act==='go'&&o.side===h.side)?1:0
 b.goal=door(h.side,1.45,h.back);b.pace=h.down?1.9:walk?3.4:6.2}
// Where a guard has to climb to, for city/climbers.js: after a player who is up on something or behind a wall, and back
// down to the bakkie. Null where walking will do.
function climbTo(h,act){
 let b=h.brawl,up=h.up!==undefined&&h.up>footing(h.x,h.z)+.6
 if(act==='go'){
  if(!up&&(hypot(b.goal[0]-h.x,b.goal[1]-h.z)<1.6||!h.scaling&&b.t<5))return null // held up on the ground: a proper way round, too
  return [b.goal[0],footing(...b.goal),b.goal[1]]}
 if(!walk||CITY.glide?.flying||fight.state().out||hypot(person.x-h.x,person.z-h.z)>45)return null
 let y=onfoot.hero.y,low=footing(person.x,person.z),p=climbers.perchOf()
 if(p)return Object.assign([p.x,p.foot,p.z],{hold:p})
 if(!onfoot.hero.grounded&&!p)return h.want&&(h.scaling||up)?h.want:null // in the middle of a jump
 return y-low>1.1&&y-low<HIGH||up||h.scaling||h.stuck>2||h.shut>1.5?[person.x,y,person.z]:null}
// A car may stand between someone and where they want to go, such as the bakkie between a guard and the player: the
// corner to go round it by, or null. city/riders.js uses this too
function corner(car,h,x,z){
 let u=sin(car.r),w=cos(car.r),own=(x,z)=>{x-=car.x;z-=car.z;return [x*w-z*u,x*u+z*w]},[a,l]=own(h.x,h.z),[A,L]=own(x,z) // to its left, and forward
 if(car.lost||a*A>0||Math.abs(a-A)<.1)return null
 let at=l+(L-l)*a/(a-A);let long=FLEET[car.kind].half[1];if(Math.abs(at)>long-.3||Math.abs(l)>long+.2)return null
 let end=(at>0?1:-1)*(long+.55),side=Math.sign(a)*1.6;return [car.x+side*w+end*u,car.z-side*u+end*w]}
// The player sits in the car. When it stands still they go up to its door, bang on it and pull the player out. Once it
// drives off they run back to the bakkie to go after it.
const golf=(right,back)=>[pos.x+right*cos(a)+back*sin(a),pos.z-right*sin(a)+back*cos(a)]
function sitting(h,d,dt){
 let b=h.brawl,home=b.act==='go'&&!h.pull&&!h.detour
 b.away=0;if(b.act==='leave'){b.act='square';b.t=0}
 if(car.lost&&(measured>2.5||d>35)){if(d>20&&hidden(h.x,h.z,40)||d>90)aboard(h);return} // running after their own bakkie
 if(home||measured>2.5||d>35){
  if(!home)send(h)
  if(d>FAR_OUT||measured>2.5)pursue()
  if(chase&&hidden(h.x,h.z,40)){aboard(h);return} // out of the player's sight, they are in
  goHome(h);return}
 if(b.act!=='square'&&b.act!=='go')return // in the middle of a swing
 let dx=h.x-pos.x,dz=h.z-pos.z,right=dx*cos(a)-dz*sin(a),back=dx*sin(a)+dz*cos(a),side=right<0?-1:1,other=crew.find(o=>o!==h&&o.on&&o.pull)
 let at=other&&Math.sign(other.pull)===side&&Math.abs(other.pull)===1?2:1 // the second one stands behind the first
 if(!h.pull){h.near=99;h.stuck=0;h.bang=0;h.pull=side*at}
 h.detour=false;b.wait=0
 side=Math.sign(h.pull);at=Math.abs(h.pull)
 let place=golf(side*(ours.half[0]+.51),at===1?.15:1.3),left=hypot(place[0]-h.x,place[1]-h.z)
 if(left<h.near-.4){h.near=left;h.stuck=0}else h.stuck+=dt
 if(h.stuck>7){send(h);return}
 if(left>(b.act==='go'?.4:.9)){if(b.act!=='go'){b.act='go';b.t=0}b.pace=5;b.goal=right*side<ours.half[0]+.31?golf(side*(ours.half[0]+1.01),Math.abs(back)>ours.half[1]?Math.sign(back)*(ours.half[1]+.94):back):place;return}
 h.stuck=0;vain=0
 if(b.act==='go'){b.act='square';b.t=0}
 if(at===2||halted<.5||b.t<.35){b.wait=.2;return} // turning to the car
 if(h.bang<2){h.bang++;Object.assign(b,{act:'wind',kind:'hook',t:0,long:.4,done:false,feint:false,more:0});h.thud=true;return}
 if(CITY.carjack.haul(side)){b.act='square';b.t=0;b.cool=1.3;h.pull=0}else h.bang=1}
function pursue(){if(!chase){chase=true;unseen=0;tell(`${COMPANY} is coming after you`)}}
function goHome(h){
 let b=h.brawl;b.goal=door(h.side,1.45,h.back);let left=hypot(b.goal[0]-h.x,b.goal[1]-h.z)
 if(left<.55||left<1.6&&b.t>12){b.act='still';h.in=true;h.step_=0;h.r=car.r+h.side*PI/2}
 else if(b.t>45||b.t>15&&hidden(h.x,h.z,40)&&hidden(car.x,car.z,40))aboard(h)}
function tend(h,dt){
 let b=h.brawl;if(!b){aboard(h);return} // released: the player was knocked out, or is far away
 let {x,z}=me(),d=hypot(x-h.x,z-h.z)
 if(b.out)h.down=true
 if(h.thud&&b.act==='strike'){h.thud=false;impactSound('car',5,h)}
 if(chase&&!walk&&(h.rag||b.rise||h.scaling)&&hidden(h.x,h.z,40)){aboard(h);return} // the other one has helped him in
 if(h.rag||b.rise)return
 if(h.scaling){ // city/climbers.js moves them. Sent home if they get no further, or are led too far away
  let y=h.up??0,m=h.mark;if(!m||hypot(h.x-m[0],y-m[1],h.z-m[2])>1.2||h.climb?.hold){h.mark=[h.x,y,h.z];h.stuck=0}else if(!climbers.planning(h))h.stuck+=dt
  if(d<2.5&&Math.abs(onfoot.hero.y-y)<3)vain=0
  if(h.scaling!=='go'&&(h.stuck>9||d>6&&hypot(h.x-car.x,h.z-car.z)>FAR_OUT))send(h)
  if(!walk&&h.scaling!=='go')send(h) // down again: the player is in the car
  if(h.scaling==='go'&&h.stuck>(hidden(h.x,h.z,40)?6:40))aboard(h)
  return}
 if(b.act==='still'){ // out of the door, or back in
  if(h.late>0){h.late-=dt;return}
  h.step_+=dt/.5;let t=ease(h.step_),k=h.in?1.45-.5*t:.95+.5*t;[h.x,h.z]=door(h.side,k,h.back)
  if(h.step_>=1){if(h.in){h.in=false;aboard(h)}else{b.act='square';b.t=0;b.wait=.25}}
  return}
 if(!walk){sitting(h,d,dt);return}
 if(h.pull){h.pull=0;if(b.act==='go'){b.act='square';b.t=0;b.wait=0}} // the player is out of the car
 if(b.act==='leave'){send(h);return}
 if(b.act==='go'&&h.detour){if(b.t>4||!corner(car,h,x,z)||hypot(b.goal[0]-h.x,b.goal[1]-h.z)<.6){h.detour=false;b.act='square';b.t=0}return}
 if(b.act==='square'&&d>3&&!climbTo(h,'square')){let to=corner(car,h,x,z);if(to){h.detour=true;b.act='go';b.t=0;b.goal=to;return}}
 if(b.act==='go'){goHome(h);return}
 if(d<2.5)vain=0
 h.shut=d>1.6&&d<14&&clearPath(h.x,h.z,x,z,.2)<1?h.shut+dt:0 // a wall between them: over it, unless a way round turns up soon
 // called back when they can't get at the player, or are led too far from the bakkie
 if(d<3||d<h.near-1){h.near=Math.max(d,2.5);h.stuck=0}else if(!climbers.planning(h))h.stuck+=dt
 if(d>h.near+6)h.near=d // the player ran on: a new start
 if(h.stuck>9||d>6&&hypot(h.x-car.x,h.z-car.z)>FAR_OUT)send(h)}

// ---------------------------------------------------------------- every frame, before anything else moves
const level=()=>!walk?halted>.6&&hypot(pos.x-car.x,pos.z-car.z)<FAR_OUT&&Math.abs(ride.y-(car.level??0))<8:!CITY.glide?.flying&&hypot(person.x-car.x,person.z-car.z)<FAR_OUT&&Math.abs(onfoot.hero.y-footing(person.x,person.z))<(onfoot.carrier?2.2:HIGH) // near enough to get at
function step(dt){
 forget(dt);let {x,z}=me()
 if(entered){entered=wild=false;heat=0;for(let h of crew)aboard(h)} // back out of the mall, whose people are kept apart
 if(was&&hypot(x-was[0],z-was[1])>150){heat=0;wanted=false;if(phase!=='idle')remove()} // fast travel
 was=[x,z];halted=walk||measured>1.5?0:halted+dt
 let out=fight.state().out;if(out||scene&&!chase&&hypot(x-scene[0],z-scene[1])>AWAY){heat=0;wanted=false} // that settles it
 if(phase==='idle'){if(wanted&&!out&&folk[CREW]){phase='called';scene=[x,z];vain=0;timer=2.5;reach=360;tries=[];tell(`Someone has called ${COMPANY}`)}return}
 timer-=dt
 if(phase==='called'){
  if(!wanted){phase='idle';scene=null;return}
  if(timer>0)return
  // from near by if there is a street out of sight, otherwise from further and further off
  if(!tries.length){tries=corners(90,reach);if(!tries.length){timer=2;reach=Math.min(900,reach*1.4);return}}
  if(appear()){phase='coming';timer=0}else if(!tries.length)reach=Math.min(900,reach*1.4)
  return}
 if(hypot(car.x-x,car.z-z)>900)return car.lost?another():remove()
 if(angry&&phase!=='out'){
  back=0;if(path&&car.speed>.3)drive(dt,path.at)
  else{angry=false;car.speed=0;getOut();tell(`You hit the wrong bakkie: ${COMPANY} is after you`)}
 }else if(phase==='coming'){
  if(!wanted){leave();return}
  let far=hypot(car.x-x,car.z-z)
  if(!chase&&!walk)pursue()
  if(far<60)close=true
  if(chase){
   unseen=far<60||far<200&&clearPath(car.x,car.z,x,z,.5,true)===1?0:unseen+dt
   if(unseen>(close?LOSE:LATE)||far>CLEAR){heat=0;wanted=false;tell(`You have shaken off ${COMPANY}`);leave();return}}
  let end=halt();drive(dt,end)
  if(goal&&(goal.wait=(goal.wait||0)+dt)>1&&!back&&(car.by||hypot(goal.x-x,goal.z-z)>14)){let kept=goal,stood=blocked;inWay=ahead();if(!sendTo(x,z,car))kept.wait=0;inWay=[];blocked=stood}
  if(car.speed<.3&&timer<=0){
   if(level()&&!out&&(path.at>=halt()-1.5||blocked>3||held>15)){if(path.at>=path.total-2||held>15||hypot(car.x-x,car.z-z)<45){getOut();tell(`${COMPANY} ${SERVICE.toLowerCase()} is here`)}}
   else if(held>20&&hidden(car.x,car.z)){let at=scene;remove();scene=at;phase='called';timer=1;tries=[]}} // held up out of sight: another one comes
 }else if(phase==='out'){
  car.speed=0;car.run[1]=.05+.8*night
  for(let h of crew)if(h.on)tend(h,dt)
  let on=crew.filter(h=>h.on)
  if(!on.length&&car.lost)return another()
  if(!on.length){
   car.run[3]=.6
   if(crew.every(h=>h.down)||!chase&&(hypot(car.x-x,car.z-z)>FAR_OUT||++vain>=VAIN)){heat=0;wanted=false}
   if(wanted){phase='coming';timer=chase?0:2;sendTo(x,z,car)}else leave()}
 }else if(phase==='leaving'){
  if(path)drive(dt,path.total)
  if(hidden(car.x,car.z))return remove()
  if(!path||path.at>=path.total-1)leave()}
 if(!car||car.lost)return
 standFleet(car);car.level=car.matrix[13]
 car.run[2]=.6+11*night
 let d=hypot(car.x-x,car.z-z);if(d<30)nearbyCars.push(car)
 if(phase==='out')climbers.think(crew.some(h=>h.scaling&&!h.way)?4:2.5) // now that the bakkie is among the things that stand in the way
 passing=Math.max(passing,(.24*(car.speed>0)+.76*Math.min(1.4,car.speed/11))/(1+d*.075))
 dress(d)}
// off to somewhere out of sight; the way is looked for a few corners at a time
function leave(){
 phase='leaving';path=scene=null;chase=false
 if(!tries.length)tries=corners(200,480)
 for(let n=0;n<3&&tries.length;n++){let c=tries.pop();if(sendTo(c.x,c.z,car)&&path.total<900)return;path=null}}

// ---------------------------------------------------------------- the livery, in the bakkie's own space: nose towards -z
const kit=new T.Group();kit.matrixAutoUpdate=false;kit.visible=false;kit.userData.solid=false
const lamps_=[0,1].map(()=>new T.MeshBasicMaterial({color:0xff9a1a})),glows=[]
const NAVY='#16356e',AMBER='#f2a81d'
function text(g,s,x,y,size,wide,color){g.fillStyle=color;g.font=`900 ${size}px "Arial Black",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y,wide)}
// the lettering takes the dents of the bodywork under it
const hits_={dentA:{value:new T.Vector4()},dentB:{value:new T.Vector4()},sill:{value:FLEET.bakkie.belt}}
const decal=(w,h,paint)=>{
 let m=new T.MeshStandardMaterial({map:picture(w,h,paint),transparent:true,roughness:.35,envMap:env,envMapIntensity:.7,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,hits_);s.vertexShader='uniform vec4 dentA,dentB;\n'+DENTS_V+s.vertexShader
  .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n tilt(objectNormal,position,dentA);tilt(objectNormal,position,dentB);')
  .replace('#include <begin_vertex>','#include <begin_vertex>\n transformed.xz+=dentA.zw*pushed(position,dentA)+dentB.zw*pushed(position,dentB);')}
 return m}
// a sheet bent over the body: at(u,v) with u to the reader's right and v up. from and to: only this part of it
function sheet_(at,n,m,material,from=0,to=1){
 let p=[],t=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){let u=from+(to-from)*i/n;p.push(...at(u,j/m));t.push(u,j/m);if(i<n&&j<m){let k=j*(n+1)+i;ix.push(k,k+1,k+n+2,k,k+n+2,k+n+1)}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2));g.setIndex(ix);g.computeVertexNormals()
 let o=new T.Mesh(g,material);o.receiveShadow=true;kit.add(o);return o}
{
 let d=FLEET.bakkie,wide=through(d.side),waist=through(d.waist),rear=through(d.tail),L=2.625
 let doors=decal(1024,256,g=>{
  g.fillStyle=NAVY;g.beginPath();g.moveTo(60,14);g.lineTo(1024,14);g.lineTo(964,196);g.lineTo(0,196);g.fill()
  g.fillStyle=AMBER;g.beginPath();g.moveTo(-4,208);g.lineTo(960,208);g.lineTo(948,240);g.lineTo(-14,240);g.fill()
  text(g,COMPANY,300,108,150,420,'#fff');text(g,SERVICE,722,108,60,390,'#fff')})
 // on each side in three parts, because the front door can open: ahead of it, on it and behind it, see plan() in city/doors.js
 for(let s of [1,-1]){
  let at=(u,v)=>{let y=.55+.47*v,z=s>0?.94-2.2*u:-1.26+2.2*u;return [s*(wide(y)*(1-(z<0?.06:.045)*Math.abs(z/L)**3)+.008),y,z]},[a,b]=[d.cowl+.2,d.posts[0][0]].map(z=>s>0?(.94-z)/2.2:(z+1.26)/2.2).sort((a,b)=>a-b)
  sheet_(at,12,8,doors,0,a);sheet_(at,12,8,doors,b,1);let o=sheet_(at,14,8,doors,a,b);o.userData.door=-s;o.matrixAutoUpdate=false}
 let sign=decal(512,128,g=>text(g,COMPANY,256,70,122,480,NAVY)),small=decal(1024,128,g=>text(g,`${COMPANY} ${SERVICE}`,512,68,92,1000,NAVY))
 sheet_((u,v)=>{let z=-2.12+.4*v;return [.62-1.24*u,waist(z)+.056,z]},10,4,sign)
 sheet_((u,v)=>{let y=.88+.13*v,x=-.46+.92*u;return [x,y,rear(y)+d.bow[1]+.007]},6,2,small)
 // amber lights on the roof, as private security has
 let dark_=new T.MeshStandardMaterial({color:0x17191c,roughness:.5}),part=(m,w,h,l,x,y,z)=>{let o=new T.Mesh(new T.BoxGeometry(w,h,l),m);o.position.set(x,y,z);o.castShadow=true;kit.add(o);return o}
 part(dark_,1.12,.035,.27,0,1.815,-.02);part(dark_,.2,.09,.25,0,1.87,-.02);for(let s of [-1,1]){part(lamps_[s>0?1:0],.44,.085,.24,s*.33,1.872,-.02);part(dark_,.05,.06,.2,s*.44,1.775,-.02)
  let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d'),f=g.createRadialGradient(32,32,0,32,32,32);f.addColorStop(0,'#ffb347');f.addColorStop(.3,'#ff9a1a55');f.addColorStop(1,'#ff9a1a00');g.fillStyle=f;g.fillRect(0,0,64,64)
  let o=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));o.position.set(s*.33,1.89,-.02);kit.add(o);glows.push(o)}
 S.add(kit)}
// what is lettered on the front doors swings with them. open: as in o.open of a car
function swing(kit,open){for(let o of kit.children){let side=o.userData.door;if(side){CITY.doors.moved('bakkie',side,open?.find(q=>q.side===side)?.k||0,o.matrix);o.matrixWorldNeedsUpdate=true}}}
function dress(d){
 kit.visible=d<reachOf()*.8;if(!kit.visible)return
 for(let [i,k] of ['dentA','dentB'].entries())hits_[k].value.fromArray(car.dents?.[i]||[0,0,0,0])
 kit.matrix.fromArray(car.matrix);kit.matrixWorldNeedsUpdate=true;swing(kit,car.open)
 let going=phase!=='leaving';for(let i of [0,1]){let t=(clock*1.7+i*.5)%1,on=going&&(t<.12||t>.2&&t<.32)?1:0;lamps_[i].color.setHex(0xff9a1a).multiplyScalar(on?5:.28);glows[i].visible=!!on;glows[i].scale.setScalar(1.1+1.5*night)}}

// ---------------------------------------------------------------- the uniform
// One of the twelve bodies again, with a vest: the front and back of the shirt stand out a little and take the
// colour of the cap. The name goes on the back, and the baton in the right hand.
const CREW=13,BATON=.56,GRIP=.085
const batons=[],names=[]
function uniform(from){
 let vest=(p,arms,part)=>part>.5&&part<1.5&&arms<.3&&p.y>1.02&&p.y<1.53&&Math.abs(p.x)<.215
 let lods=from.lods.map(m=>{
  let g=new T.InstancedBufferGeometry(),old=m.geometry;for(let k in old.attributes)g.setAttribute(k,old.attributes[k]);g.setIndex(old.index)
  let P=old.attributes.position.clone(),D=old.attributes.part.clone(),{normal:N,boneAt,boneBy}=old.attributes,p=new V3(),n=new V3()
  for(let i=0;i<P.count;i++){
   let arms=0;for(let j=0;j<4;j++){let k=boneAt.getComponent(i,j);if(k>2&&k<9)arms+=boneBy.getComponent(i,j)}
   p.fromBufferAttribute(P,i);if(!vest(p,arms,D.getX(i)))continue
   n.fromBufferAttribute(N,i);p.addScaledVector(n,.022);P.setXYZ(i,p.x,p.y,p.z);D.setX(i,6)}
  g.setAttribute('position',P);g.setAttribute('part',D)
  let rows=new T.InstancedBufferAttribute(new Float32Array(FOLK_MAX),1);rows.setUsage(T.DynamicDrawUsage);g.setAttribute('row',rows)
  let mesh=new T.InstancedMesh(g,m.material,FOLK_MAX);mesh.customDepthMaterial=m.customDepthMaterial;mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.count=0;mesh.visible=mesh.userData.solid=false;S.add(mesh);return mesh})
 // the name lies on the back of the vest
 let P=lods[0].geometry.attributes.position,D=lods[0].geometry.attributes.part,behind=(x,y)=>{let z=0;for(let i=0;i<P.count;i++)if(D.getX(i)===6&&P.getY(i)<1.54&&hypot(P.getX(i)-x,P.getY(i)-y)<.07)z=Math.min(z,P.getZ(i));return z-.012}
 let material=decal(512,256,g=>{text(g,COMPANY,256,96,150,460,'#fff');text(g,SERVICE,256,204,52,470,AMBER)})
 for(let i of [0,1]){
  let o=sheet_((u,v)=>{let x=.135-.27*u,y=1.255+.15*v;return [x,y,behind(x,y)]},8,4,material);kit.remove(o);o.frustumCulled=false
  let stick=new T.Group(),black=new T.MeshStandardMaterial({color:0x111214,roughness:.45}),bar=(r,a,b)=>{let m=new T.Mesh(new T.CylinderGeometry(r,r*1.06,b-a,10).translate(0,(a+b)/2,0),black);m.castShadow=true;stick.add(m)}
  bar(.0165,-.09,.09);bar(.0135,.09,BATON-.09);bar(.0175,BATON-.105,BATON-.09)
  for(let k of [o,stick]){k.visible=k.userData.solid=false;S.add(k);handheld.push(k)}
  names.push(o);batons.push(stick)}
 return {...from,lods}}
const up=new V3(0,1,0),dirV=new V3(),tmp=new V3()
for(let h of crew)h.move=(h,dt)=>climbers.move(h,dt,climbTo,h=>h.brawl.pace)
crew.forEach((h,i)=>h.manner={
 bones(h){h.fists=1},
 hold(h){
  let lift=h.up??gnd(h.x,h.z),b=h.brawl,o=names[i],B=h.body,stick=batons[i],{q,scale:k}=h
  o.quaternion.copy(fRot[1]);o.scale.setScalar(k);o.position.copy(B.q[1]).multiplyScalar(-k).applyQuaternion(fRot[1]).add(q[1]);o.position.y+=lift;o.visible=true
  let fore=tmp.subVectors(q[11],q[10]).normalize(),yaw_=h.yaw??h.r
  if(h.rag||b?.rise)dirV.copy(fore) // still tied to the wrist
  else{ // up by the shoulder on guard, back over it to wind up, then down across
   let g=b?.guard||0,t=b?.arm||0,rise=(t<0?1.15-1.1*t:1.15-1.5*t)*g-.9*(1-g)
   dirV.set(sin(yaw_)*cos(rise)-.06*cos(yaw_),sin(rise),cos(yaw_)*cos(rise)+.06*sin(yaw_)).normalize()}
  stick.position.copy(q[11]).addScaledVector(fore,GRIP*k);stick.position.y+=lift;stick.quaternion.setFromUnitVectors(up,dirV);stick.visible=true}})
folkLoading?.then(()=>{if(folk.ready){folk[CREW]=uniform(folk[4]);for(let h of crew)h.look=CREW}})

// ---------------------------------------------------------------- telling the player
document.head.insertAdjacentHTML('beforeend','<style>#called9{position:absolute;left:50%;top:15%;transform:translateX(-50%);z-index:4;pointer-events:none;background:#14252ae0;color:#fff9ea;border-left:4px solid #f2a81d;border-radius:6px;padding:9px 16px;font:bold 16px Arial;opacity:0;transition:opacity .3s}#called9.on{opacity:1}</style>')
document.body.insertAdjacentHTML('beforeend','<div id="called9" role="status"></div>')
const note=document.getElementById('called9');let hide=0
function tell(s){note.textContent=s;note.classList.add('on');clearTimeout(hide);hide=setTimeout(()=>note.classList.remove('on'),4200)}
// on the small round map
function mini(m){if(!car||car.lost||phase==='leaving')return;m.fillStyle=clock%.6<.3?'#f2a81d':'#fff9ea';m.strokeStyle='#14252a';m.lineWidth=3;m.beginPath();m.arc(car.x,car.z,8,0,7);m.stroke();m.fill()}
return {step,hit,mini,corner,lay,tell,inside:inside_,provoke,steal,swing,cars,crew,
 // the lettering and lamps, once more, for the bakkie that the player has taken
 livery(){let o=kit.clone();o.traverse(q=>{if(q.isSprite)q.visible=false});o.visible=true;S.add(o);return o},
 state:()=>({chase,unseen,halted,heat,wanted,wild,phase,quiet,blocked,at:path?.at,total:path?.total,speed:car?.speed,car}),stir:n=>{heat=n;wanted=n>0;quiet=0}}})()
