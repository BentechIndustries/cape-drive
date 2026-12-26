// How minibus taxis drive. They go faster than the rest, overtake, cut back in close to the nose, slip through a light that
// has just changed, and pull over wherever somebody on the pavement holds out a hand. The gaatjie, who calls the
// passengers and slides the door, rides in the open doorway and shouts where they are going. The taxi hoots at everybody it could take along.
//
// city/traffic.js asks here for taxis only: plan() before a taxi moves, waits() at a red light, and move() for how far it
// is from the middle of its lane. That is o.aside, in metres, more than 0 to the left, where the kerb is. Everything
// that keeps cars out of each other and off people stays in city/traffic.js. A close call is fine, a crash is not.
//
// o.hustle.phase: 'cruise', 'in' (on the way to the kerb), 'stand', 'out' (back into the lane), 'pass' (overtaking).
// A taxi with o.calm set, or with trouble of its own (o.stop, o.temper, o.kerb), drives like any other car.
CITY.hustle=(()=>{
const NEAR=120 // how close to the player they put on this show, in metres
const HAIL=.55,DROP=.3 // the chance that somebody the taxi passes wants to get in, or that somebody gets out there
const REST=[14,34],STAND=[1.6,3] // seconds between two stops, and at the kerb besides the time for getting in and out
const STOPS=3 // taxis that pull over at the same time
const BRAKE=4.6 // how hard they brake for a passenger, in m/s2
const HASTE=1.2,RUSH=1.45 // how much faster than others they go on a clear street, and while overtaking
const LOUD=.5,EVERY=1.3,HOOT=[5,12] // hooting: how loud, the least time between any two, and between two of one taxi, in seconds
const CALLS={town:['Caaape Town! Cape Town!','Kaap! Kaap! Kaap!','Town, town, town!'],sea:['Sea Point! Sea Point!','Caaape Town! Cape Town!','Camps Bay, Camps Bay!'],south:['Mowbray! Mowbray, Kaap!','Claremont! Wynberg!','Wynberg, Wynberg!','Caaape Town! Cape Town!']}
const HURRY=['Come, come, come!','One more, one more!','Let’s go, driver!','Sharp, sharp!']
const any=a=>a[Math.floor(Math.random()*a.length)],from=([a,b])=>a+Math.random()*(b-a),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const [W,L]=FLEET.taxi.half,DOOR=.15 // the middle of the sliding door, forward of the middle of the taxi
const at=(o,left,on)=>[o.x+on*sin(o.r)+left*cos(o.r),o.z+on*cos(o.r)-left*sin(o.r)]
const me=()=>walk?person:pos,far=o=>{let p=me();return hypot(o.x-p.x,o.z-p.z)}
const busy=new Set(),guests=new Set() // taxis with somebody at the door, and people who are only here because they got out
const loose=[] // taxis that are out of their lane, for city/traffic.js
const seats=o=>Math.floor(Math.abs(o.run[3])*16+.001)
const free=o=>!o.calm&&!o.stop&&!o.temper&&!o.kerb&&!(o.up>.3)

// ---------------------------------------------------------------- the lane
const facing=(l,dir)=>l.opposite??=CITY.traffic.lanes.find(k=>k.e===l.e&&k.dir===-dir)||false
// a stretch without crossings or people turning in
const clear=(l,a,b)=>a>=0&&b<=l.total&&!l.zones.some(z=>b>z.a&&a<z.b)&&!(l.rails&&b>l.rails-8&&a<l.rails+8)
// Is there room for the taxi so far to the left of its lane? Lampposts, trees, walls and parked cars are all in circleHit.
function fits(l,s,left){
 let p=CITY.traffic.locate(l,clamp(s,0,l.total)),u=sin(p.r),w=cos(p.r),x=p.x+left*w,z=p.z-left*u
 for(let d=-2;d<=2;d++)if(circleHit(x+d*u,z+d*w,.9))return false
 return true}
// how far aside it is on the way from q.start to the kerb and back, at s
const curve=(q,s)=>q.aside*(s<q.at?smooth((s-q.start)/(q.at-1-q.start)):1-smooth((s-q.at-.6)/11))
function berth(o,l,s){
 let room=l.e.o.w/2-CITY.traffic.locate(l,s).off-W,q={at:s,start:Math.max(s-13,o.s),aside:0}
 for(let more of [.3,.05,-.3]){ // two wheels on the kerb, if need be
  q.aside=room+more;if(q.aside<.9||s-o.s<9)break
  let ok=true;for(let d=-13;ok&&d<=11;d+=2)ok=fits(l,s+d,curve(q,s+d));if(ok)return q.aside}
 return .2} // no room, so it stops where it is

// ---------------------------------------------------------------- somebody at the side of the road
const plain=h=>h.path&&!h.run&&!h.fare&&!h.brawl&&!h.rag&&!h.hit&&!h.rest&&!h.idle&&!h.tough&&!h.guard&&!h.crew&&!h.manner&&!h.up&&!h.stop&&!guests.has(h)
function look(o){
 let l=o.on,m=o.hustle,u=sin(o.r),w=cos(o.r),least=o.speed*o.speed/2/BRAKE+4
 let behind=!walk&&(me().x-o.x)*u+(me().z-o.z)*w<-3 // with the player on its tail it has even less patience
 for(let h of people){
  let dx=h.x-o.x,dz=h.z-o.z;if(Math.abs(dx)>45||Math.abs(dz)>45)continue
  let on=dx*u+dz*w,left=dx*w-dz*u;if(on<4||on>42||left<1.6||left>8)continue
  if(m.saw!==h){m.saw=h;hoot(o,'here')}
  if(m.rest>0||busy.size>=STOPS||l.from||o.file||on<least||!plain(h)||m.asked.has(h))continue
  m.asked.add(h);if(m.asked.size>40)m.asked.clear()
  let want=Math.random(),n=seats(o),drop=want>1-DROP&&n>2;if(!drop&&(want>HAIL*(behind?1.5:1)||n>10))continue
  let s=o.s+on-DOOR;if(!clear(l,s-L-2,s+L+4)||s+13>l.total||s-o.s<least||(l.stops||[]).some(q=>Math.abs(q.s-s)<12)||h.hailed>robotTime-90)continue
  let p=CITY.traffic.locate(l,s),aside=berth(o,l,s),reach=aside+W+.45,X=p.x+reach*cos(p.r),Z=p.z-reach*sin(p.r)
  if(hypot(h.x-p.x,h.z-p.z)>9||Math.abs(gnd(X,Z)-gnd(h.x,h.z))>.8||clearPath(h.x,h.z,X,Z,.2)<1)continue
  h.hailed=robotTime;Object.assign(m,{phase:'in',at:s,start:Math.max(s-13,o.s),lane:l,aside,h,drop,t:0,stay:from(STAND),spot:[h.x,h.z]});busy.add(o);CITY.doors.ready(o,1)
  if(!drop)hail(h,o);return}}
// They look at the taxi, and out goes the arm on the side of the road: h.fare is what they are doing
const waving={pose(h){
 let f=h.fare;if(!f||f.act!=='wave'||!h.body)return
 let {q,scale:k,body:B}=h,s=sin(h.yaw),c=cos(h.yaw),up=f.up=Math.min(1,(f.up||0)+.08),a=.95*smooth(up),beat=.1*sin(performance.now()/130)
 let set=(i,j,n,ab,on)=>{let side=sin(ab),down=-cos(ab);q[j].set(q[i].x+n*(c*side+s*on),q[i].y+n*down,q[i].z+n*(-s*side+c*on))}
 set(12,13,B.upper*k,a,.25*up);set(13,14,B.fore*k,a+.35*up+beat*up,.3*up)}}
function hail(h,o){
 h.fare={o,act:'wave',path:h.path,leg:h.leg,along:h.along,dir:h.dir,speed:h.speed};h.idle=true;h.manner=waving}
// back to what they were doing, on the same stretch of pavement
function release(h){
 let f=h.fare;if(!f)return
 h.fare=null;h.idle=false;if(h.manner===waving)h.manner=undefined
 if(f.path){h.path=f.path;h.leg=f.leg;h.along=f.along;h.dir=f.dir;h.speed=f.speed}}
const line=(...p)=>p.filter((q,i)=>!i||hypot(q[0]-p[i-1][0],q[1]-p[i-1][1])>.3)
function send(h,points){let path=line([h.x,h.z],...points);if(path.length<2)path.push([h.x+.31,h.z]);Object.assign(h,{path,leg:0,along:0,dir:1,idle:false})}
// One gets in: they are off the street until the player is elsewhere, and then back where they live
function board(o,h){
 let i=people.indexOf(h);release(h);o.run[3]+=1/16
 if(i<0)return
 people.splice(i,1)
 if(guests.delete(h))return
 h.leg=h.homeLeg??0;h.along=0;h.x=h.homeX;h.z=h.homeZ;h.yaw=undefined;indoors.push(h)}
// One gets out and goes the way of the passer-by who is there
function alight(o,by){
 let n=seats(o);if(n<1||!by.path)return
 let [x,z]=at(o,W+.35,DOOR),h=CITY.riders.someone(o,n,Math.abs(o.run[3])*16%1);o.run[3]-=1/16
 let path=by.fare?.path||by.path,near=path.reduce((b,q,i)=>hypot(q[0]-x,q[1]-z)<hypot(path[b][0]-x,path[b][1]-z)?i:b,0),go=Math.random()<.5?path.slice(near):path.slice(0,near+1).reverse()
 if(go.length<4)go=go[0]===path[near]&&near>4?path.slice(0,near+1).reverse():path.slice(near)
 Object.assign(h,{x,z,homeX:x,homeZ:z,run:false,idle:false,speed:1.4,homeLeg:0,r:o.r+PI/2});send(h,go);guests.add(h);people.push(h);pose(h)}

// ---------------------------------------------------------------- the gaatjie
const riding={pose(h){ // one arm holds on to the roof of the taxi, the other waves people in
 let g=h.gaatjie;if(!g||!h.body)return
 let {q,scale:k,body:B}=h,s=sin(h.yaw),c=cos(h.yaw),t=performance.now()/1000
 let limb=(i,j,n,side,up,on)=>{let d=hypot(side,up,on);side/=d;up/=d;on/=d;q[j].set(q[i].x+n*(c*side+s*on),q[i].y+n*up,q[i].z+n*(c*on-s*side))}
 if(g.held){limb(12,13,B.upper*k,.5,.55,-.35);limb(13,14,B.fore*k,.1,.85,-.55)}
 let wave=.35*sin(t*8);limb(9,10,B.upper*k,-.45,-.35,.7);limb(10,11,B.fore*k,-.25+wave,.45,.7)}}
function crew(o){
 let m=o.hustle,g=m.g
 if(!g){
  g=m.g=CITY.riders.someone(o,12,hash(o.tag+3,Math.floor(o.pace*1e4)));g.driver=false;g.gaatjie={held:true};g.manner=riding;g.idle=true;g.speed=1.2;people.push(g)}
 return g}
// He hangs in the doorway while it rolls, and steps down when it stands. k: 0 in the doorway, 1 on the pavement
function place(o,g,k){
 let [x,z]=at(o,W+.16+.45*k,DOOR+.28+.55*k),r=o.r+PI/2-.5*k
 g.lift=(o.matrix?Math.max(0,o.matrix[13]-gnd(x,z)):0)+.36*(1-smooth(k*1.6));Object.assign(g,{x,z,r,homeX:x,homeZ:z,dir:1,yaw:r,px:x,pz:z});g.gaatjie.held=k<.4}
function dismiss(m){let g=m.g;m.g=null;if(!g)return;if(g.brawl||g.rag){g.gaatjie=null;g.manner=undefined;g.lift=0;guests.add(g);return}let i=people.indexOf(g);if(i>=0)people.splice(i,1)}
function door(o,want,dt){
 let m=o.hustle;if(o.stop)return false
 m.door=clamp((m.door||0)+(want?dt/.55:-dt/.5),0,1)
 if(m.door>0){m.leaf??=[{side:1,k:0}];m.leaf[0].k=m.door;o.open=m.leaf}else if(o.open===m.leaf)o.open=null
 return m.door===1}

// ---------------------------------------------------------------- overtaking
// What is ahead in the lane: the player's Golf, or the next car if that one is nearer
function ahead(o){
 let l=o.on,i=l.cars.indexOf(o),c=l.cars[i+1],best=c&&!CITY.traffic.beside(o,c)?{d:c.s-o.s,v:c.speed,half:FLEET[c.kind].half,left:c.aside||0,c}:null
 let g=golf(o);if(g&&g.on>0&&Math.abs(g.left)<1.7&&g.speed>-1&&(!best||g.on<best.d))best={d:g.on,v:g.speed,half:[.89,1.96],left:g.left,golf:true}
 return best}
// the Golf as seen from the lane of a taxi: how far on, how far left, and how fast the same way. Null if it is not near or up on a bridge
function golf(o){
 let dx=pos.x-o.x,dz=pos.z-o.z;if(dx*dx+dz*dz>8100||Math.abs(ride.y-(o.matrix?.[13]??ride.y))>2.5)return null
 let s=o.s+dx*sin(o.r)+dz*cos(o.r),p=CITY.traffic.locate(o.on,clamp(s,0,o.on.total)),u=sin(p.r),w=cos(p.r)
 for(let n=0;n<2;n++){s+=(pos.x-p.x)*sin(p.r)+(pos.z-p.z)*cos(p.r);p=CITY.traffic.locate(o.on,clamp(s,0,o.on.total))}u=sin(p.r);w=cos(p.r)
 return {on:s-o.s,left:(pos.x-p.x)*w-(pos.z-p.z)*u,speed:-(sin(a)*u+cos(a)*w)*v}} // the nose of the Golf points along -a
function overtake(o,most){
 let m=o.hustle,l=o.on,b=ahead(o);if(o.file||l.from||l.e.o.deck||l.e.o.w<8||!b||b.d>32||b.v>most*HASTE*.92)return
 if(b.c&&(b.c.hustle&&b.c.hustle.phase!=='cruise'||b.c.wait>1&&b.c.kind!=='bus'))return // a queue is waited out
 let opp=facing(l,l.dir),mine=CITY.traffic.locate(l,o.s).off,out=opp?mine+(opp.live?CITY.traffic.locate(opp,opp.total-o.s).off:mine):l.e.o.w/2+mine-W-.4
 let need=W+b.half[0]+(b.golf?.55:.3)-b.left;if(need>out||need<1.2)return
 let fast=l.speed*RUSH,gain=Math.max(2.5,fast-b.v),t=(b.d+b.half[1]+L+3)/gain+1.2,way=t*(fast+o.speed)/2+14
 if(!clear(l,o.s-2,o.s+way)||(l.stops||[]).some(q=>q.s>o.s-5&&q.s<o.s+way))return
 // somebody in front of the one it passes needs to leave a gap
 let i=l.cars.indexOf(o)+(b.c?2:1),c=l.cars[i];if(c&&c.s-o.s<b.d+15)return
 if(opp){
  if(!opp.live||!clear(opp,opp.total-o.s-way,opp.total-o.s+2))return
  let end=opp.total-o.s-way // nobody comes that far before it is back
  for(let q of vehicles){let k=q.path.indexOf(opp);if(k<0)continue
   let s=q.s;for(let j=0;j<k;j++)s-=j?q.path[j].total:q.path[0].total
   if(k&&s>0)s=0
   if(s<opp.total-o.s+6&&s+t*Math.max(q.speed,opp.speed)*1.15+8>end)return}}
 let g=golf(o);if(g&&!b.golf&&g.on>0&&g.on<way+Math.max(0,-g.speed)*t+10)return
 if(standing.some(q=>q.active!==false&&hypot(q.x-o.x,q.z-o.z)<8&&(q.x-o.x)*sin(o.r)+(q.z-o.z)*cos(o.r)>0&&Math.abs((q.x-o.x)*cos(o.r)-(q.z-o.z)*sin(o.r)+need)<1.9))return
 for(let d=4;d<way;d+=4)if(!fits(l,o.s+d,-need))return
 Object.assign(m,{phase:'pass',want:-need,lane:l,t:0,b});hoot(o,'pass')}
// Can it go back into its lane? For the Golf it leaves just enough to brake in.
function gapFor(o,push){
 let mine={kind:o.kind,aside:0}
 let l=o.on,i=l.cars.indexOf(o),g=golf(o)
 for(let j=i-1;j>=0;j--){let c=l.cars[j],d=o.s-c.s;if(d>45)break;if(CITY.traffic.beside(c,mine))continue
  if(d-2.6-L-FLEET[c.kind].half[1]<Math.max(push?.6:1.2,(c.speed**2-o.speed**2)/(push?14:9)+(push?.6:1)))return false;break}
 for(let j=i+1;j<l.cars.length;j++){let c=l.cars[j],d=c.s-o.s;if(CITY.traffic.beside(c,mine))continue;if(d<L+FLEET[c.kind].half[1]+2.8)return false;break}
 if(g&&Math.abs(g.left)<2.2){
  if(g.on>-L-2&&g.on<L+3)return false
  if(g.on<0&&g.speed>0&&-g.on<L+2.6+Math.max(0,g.speed**2-o.speed**2)/14+(o.speed<3?g.speed*.35:0))return false}
 return true}

// ---------------------------------------------------------------- a taxi, before it moves. Returns how far it may go
function plan(o,dt,most){
 let m=o.hustle??={phase:'cruise',rest:from([2,14]),asked:new Set(),next:from([1,6])},gap=1e3;m.rest-=dt;m.next-=dt;m.rush=o.calm||o.on.from?1:HASTE
 if((m.phase==='in'||m.phase==='stand'||m.phase==='out')&&(o.stop||o.temper||o.on!==m.lane))abandon(o)
 let near=far(o)<NEAR
 if(m.phase==='cruise'){
  o.aside=o.aside||0
  if(near&&free(o)&&(m.look=(m.look||0)-dt)<0){m.look=.3;look(o);if(m.phase==='cruise'&&o.speed>3)overtake(o,most)}
  if(o.wait>2.5&&near)hoot(o,'wait')}
 if(m.phase==='pass'){
  m.t+=dt;m.rush=RUSH
  let b=m.b,done=b.golf?(g=>!g||g.on<-L-2.2)(golf(o)):b.c.gone||b.c.on!==m.lane||b.c.s<o.s-L-b.half[1]-2.7
  if(done||m.back){if(m.back||gapFor(o)){if(!m.back&&b.golf)hoot(o,'cut');m.back=true;m.want=0;if(Math.abs(o.aside)<.05){o.aside=0;m.back=false;m.phase='cruise'}}}
  // it didn't work out: brake and fall in behind again
  else if(m.t>9||o.on!==m.lane){m.rush=.45;if(gapFor(o)){m.want=0;m.back=true}}}
 if(m.phase==='in'){
  gap=Math.max(0,m.at-o.s);if(m.h&&(m.h.brawl||m.h.rag||!people.includes(m.h)))lose(m)
  if(gap<9&&!m.shouted){m.shouted=true;call(o,CALLS[region(o)])}
  if(gap<.5&&o.speed<.4||gap<3&&o.wait>1.5){m.phase='stand';m.t=0;m.step=0}}
 if(m.phase==='stand'){gap=0;o.wait=0;serve(o,dt)}
 if(m.phase==='out'){
  // stays put until there is room, but not for long: then it pushes in and the others have to brake
  if(m.aside>1&&o.s<m.at+1.2&&o.speed<1&&!gapFor(o,m.t>3)){gap=0;o.wait=0;if((m.t+=dt)>3)hoot(o,'wait')}
  else if(!m.hooted){m.hooted=true;hoot(o,'cut')}
  if(o.s>m.at+12){o.aside=0;finish(o)}}
 let hang=m.g||m.phase==='stand'||m.phase==='in'&&gap<14
 if(hang||m.door){let open=m.phase==='in'&&gap<14||m.phase==='stand'||m.phase==='out'&&o.speed<3.2&&o.s<m.at+5;door(o,open,dt)
  if(m.phase==='cruise'||!open&&m.door<.45)dismiss(m)
  else if(m.door>.7||m.g){let g=crew(o);if(g.brawl||g.rag||!people.includes(g))dismiss(m)}}
 return gap}
// at the kerb: the ones who get out first, then the ones who get in
function serve(o,dt){
 let m=o.hustle,h=m.h;m.t+=dt
 m.down=clamp((m.down||0)+(m.step<3?dt:-dt)/.5,0,1)
 if(h&&(h.brawl||h.rag||!people.includes(h))){lose(m);h=null}
 if(m.step===0&&m.door>=1&&(m.down>.9||!m.g)){m.step=1;m.t=0
  if(m.drop&&h)alight(o,h)
  else if(h){let [X,Z]=at(o,W+.4,DOOR-.1);h.fare.act='walk';h.speed=1.75;h.manner=undefined;send(h,[[X,Z],at(o,W-.4,DOOR-.1)])}}
 else if(m.step===1){
  let [X,Z]=at(o,W+.4,DOOR-.1),there=h&&!m.drop&&hypot(h.x-X,h.z-Z)<.5
  if(there){board(o,h);m.h=null;call(o,HURRY)}
  if(!m.h||m.drop?m.t>m.stay:m.t>12){lose(m);m.step=3;m.t=0}}
 else if(m.step===3&&m.down<=0){m.phase='out';m.t=0;m.hooted=false}}
function lose(m){if(m.h&&!m.drop)release(m.h);m.h=null}
function finish(o){let m=o.hustle;lose(m);busy.delete(o);Object.assign(m,{phase:'cruise',rest:from(REST),shouted:false,down:0,back:false})}
function abandon(o){let m=o.hustle;if(o.open===m.leaf)o.open=null;m.door=0;dismiss(m);finish(o)}

// How far aside it is after moving by `went`, and which way that turns its nose
function move(o,dt,went){
 let m=o.hustle,was=o.aside||0
 if(m.phase==='in'||m.phase==='stand'||m.phase==='out')o.aside=curve(m,o.s)
 else{let want=m.phase==='pass'?m.want:o.file?CITY.traffic.aside(o):0,most=Math.min(3.1*dt,went*.36);o.aside=was+clamp(want-was,-most,most)}
 return went>.001?clamp(Math.atan2(o.aside-was,went),-.4,.4):0}
// A light that has turned amber or has just turned red is no reason to stop. Later it stands for a moment and then goes when
// nobody is coming; the places to give way still hold.
function waits(o,light){
 if(!free(o))return light.phase>0
 if(light.phase<2||light.since<1.6)return false
 let m=o.hustle;if(o.wait>2.4&&far(o)<NEAR)m.jumped=robotTime
 return !(robotTime-m.jumped<5)}

// ---------------------------------------------------------------- hooting and shouting
let recording=null,asked=false,quiet=0
const KINDS={here:[[0,.09],[.17,.12]],wait:[[0,.55]],pass:[[0,.13]],cut:[[0,.1],[.16,.32]]}
function hoot(o,kind){
 let m=o.hustle,d=far(o);if(quiet>0||m.next>(kind==='here'||kind==='wait'?0:3)||d>95)return
 m.next=from(HOOT);quiet=EVERY;m.hoots=(m.hoots||0)+1
 if(muted||paused||launching||!motorCtx||motorCtx.state!=='running')return
 if(!recording){if(!asked){asked=true;motorCtx.decodeAudioData(Uint8Array.from(atob(horn.src.split(',')[1]),c=>c.charCodeAt(0)).buffer).then(b=>recording=b).catch(()=>console.warn('Could not load the hooter'))}return}
 let p=me(),t=motorCtx.currentTime+.01,gain=motorCtx.createGain(),soft=motorCtx.createBiquadFilter(),side=motorCtx.createStereoPanner(),view=cam.matrixWorld.elements
 soft.type='lowpass';soft.frequency.value=9000/(1+d/14);side.pan.value=clamp(((o.x-p.x)*view[0]+(o.z-p.z)*view[2])/(d+4),-.8,.8)
 let loud=LOUD*ambient9.value/100*(1/(1+(d/11)**1.5)-1/(1+(95/11)**1.5));gain.gain.value=0;gain.connect(soft).connect(side).connect(motorCtx.destination)
 let src=motorCtx.createBufferSource();src.buffer=recording;src.loop=true;src.loopStart=recording.duration*.3;src.loopEnd=recording.duration*.7;src.playbackRate.value=1.12+.3*hash(o.tag+1,Math.floor(o.pace*1e4)) // every taxi has its own
 for(let [a,l] of KINDS[kind]){gain.gain.setValueAtTime(0,t+a);gain.gain.linearRampToValueAtTime(loud,t+a+.012);gain.gain.setValueAtTime(loud,t+a+l);gain.gain.linearRampToValueAtTime(0,t+a+l+.03)}
 let [a,l]=KINDS[kind].at(-1);src.connect(gain);src.start(t,recording.duration*.3);src.stop(t+a+l+.06);src.onended=()=>side.disconnect()}
const region=o=>o.z>1900&&o.x>4800?'south':o.x<1900?'sea':'town'
const box=document.createElement('div');box.id='gaatjie9';box.hidden=true;document.body.append(box)
document.head.insertAdjacentHTML('beforeend','<style>#gaatjie9{position:absolute;left:0;top:0;z-index:3;pointer-events:none;background:#fff9ea;color:#14252a;border-radius:12px;padding:5px 11px;font:bold 14px Arial;white-space:nowrap}#gaatjie9[hidden]{display:none}</style>')
let said=null;const mouth=new T.Vector3()
function call(o,words){if(said||far(o)>38)return;said={o,t:2.2};box.textContent=any(words)}
function speak(dt){
 if(!said)return
 said.t-=dt;let {o}=said,g=o.hustle.g;if(said.t<=0||o.gone||launching){said=null;box.hidden=true;return}
 let [x,z]=g?[g.x,g.z]:at(o,W,DOOR);mouth.set(x,g?.up??gnd(x,z)+(g?.lift||0),z);mouth.y+=2.05;mouth.project(cam)
 box.hidden=!g||mouth.z>1||Math.abs(mouth.x)>.95||Math.abs(mouth.y)>.95
 box.style.transform=`translate(${(mouth.x+1)/2*innerWidth|0}px,${(1-mouth.y)/2*innerHeight|0}px) translate(-50%,-100%)`}

// ---------------------------------------------------------------- every frame, before and after the cars have moved
function begin(dt){
 quiet-=dt;loose.length=0
 for(let o of vehicles)if(Math.abs(o.aside||0)>.25&&o.hustle&&o.hustle.phase!=='cruise')loose.push(o)
 for(let q of CITY.rank?.loose||[])loose.push(q) // those on their way to the rank above the station, or back from it
 for(let o of busy)if(o.gone||!vehicles.includes(o))abandon(o)}
function step(dt){
 for(let o of busy){let m=o.hustle;if(m.g)place(o,m.g,m.phase==='stand'?smooth(m.down||0):0)
  if(m.h?.fare?.act==='wave')m.h.r=Math.atan2(o.x-m.h.x,o.z-m.h.z),m.h.dir=1}
 for(let h of guests)if(!h.brawl&&hypot(h.x-me().x,h.z-me().z)>128){guests.delete(h);let i=people.indexOf(h);if(i>=0)people.splice(i,1)}
 speak(dt)}
return {plan,move,waits,begin,step,loose,busy,guests,hoot,call,riding,free}})()
