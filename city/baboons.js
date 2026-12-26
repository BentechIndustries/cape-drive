'use strict'
// ---------------------------------------------------------------- the baboons
// Chacma baboons, in troops and as big males who go about alone. Most of the time they sit about, eat, groom each other and
// wander on, and whoever leaves them alone has nothing to fear. They are not tame, though. Now and then a troop goes for
// everybody in sight just like that. It always does when one of them is hit or run over, and when somebody stays too close to
// them for too long. Then they come at a gallop, faster than anyone can run, jump on people and bite, throw whatever lies about
// and climb straight up any wall, roof or car on the way. Somebody phones the police, who drive out and send them up the
// mountain with a few shots over their heads.
//
// They live on the mountains and along their edges, see HOMES, and never on Lion's Head, on Signal Hill or down in the city.
// Their shape is in city/baboon-body.js and their movements are in city/baboon-moves.js. This file has what goes on in their
// heads, and how they get from one place to another. To see an attack without the wait, go to a troop, open the browser's
// console and type CITY.baboons.now().
if(CITY.baboonMoves)CITY.baboons=(()=>{
const {V,A,M,B:BONE,bodies,meshes,born,solve,store,plant,troop,SHELLS,FURRY,MOST,ramp,mix}=CITY.baboonBody,{step:animate,feel,palm,pose,turnTo}=CITY.baboonMoves
const fight=CITY.combat,{hero,solids}=onfoot,tell=CITY.patrol.tell
const chance=(a,b)=>a+Math.random()*(b-a),any=l=>l[Math.floor(Math.random()*l.length)]

// ---------------------------------------------------------------- where they live
// x and z of the middle, how far round it they keep, and how many. 1 is a big male on his own. Some of these places lie where the
// map is not open yet: nobody comes near them there, and once somebody can, they are at home
const HOMES=[
 ["Chapman's Peak Drive",-1868,15474,40,13],["Chapman's Peak Drive, further up",-1262,16120,42,1],['Hout Bay harbour',-3440,14700,45,1],
 ['Hout Bay, The Old Road',-1385,13880,42,9],['Hout Bay, above the village',-880,12020,42,1],['Hout Bay, under the Vlakkenberg',-190,12010,40,10],
 ['Suikerbossie',-3205,10828,40,11],['Victoria Road above Llandudno',-3532,9010,40,10],['Victoria Road under the Twelve Apostles',-2492,7610,38,1],
 ['Karbonkelberg, Rocket Road',-5200,12600,45,10],['Karbonkelberg, the radar station',-5950,13474,42,1],
 ['Constantia Nek',1748,10622,42,12],["Devil's Peak, above Rhodes Memorial",6450,4930,42,8],
 ['Table Mountain, near the cableway',1800,4770,45,13],["Table Mountain, Maclear's Beacon",3735,5660,45,9],['Table Mountain, the back table',3300,7000,45,8],
 ['The Pipe Track above Camps Bay',402,5421,40,9],['The slopes above Llandudno',-2900,9900,45,1],['Orange Kloof',650,9830,45,10],
 ['Cecilia Forest',3440,9330,45,10],['Constantia, De Hel',2860,11590,42,12],['Groot Constantia',3640,12290,42,1],['Klein Constantia',2560,13430,45,11],['Buitenverwachting',3050,13930,42,9]]
// Lion's Head and Signal Hill, from corner to corner: no baboon sets foot there
const NEVER=[[-887,939,1638,3976],[726,-1262,2910,-468]],barred=(x,z)=>NEVER.some(b=>x>b[0]&&x<b[2]&&z>b[1]&&z<b[3])
const LEASH=150 // so far from the middle of their home they turn round, whoever they are after

// ---------------------------------------------------------------- how it goes
const WAKE=250,SLEEP=330 // how near the player comes before they are there, and how far off nobody sees that they are gone, in metres
const CLOSE=70 // so near to the player the real shapes of walls, roofs and rocks count. Further off the outlines have to do
const TOP={male:11.6,female:10.8,young:9.8,baby:6} // metres a second at a full gallop
const GRIT={male:6,female:4,young:2.6,baby:1.5} // how many blows it takes to beat one
const BULLET=10 // as many blows as one bullet is worth: enough for the biggest of them
const JUMPS=7.5,LEAP=3.4 // how far down they jump rather than climb, and how far they jump at somebody, in metres
const MOODY=.4,FUSE=[9,50] // the chance that a troop is in a bad mood, and the seconds with somebody near until it breaks out by itself
const TEMPER=[55,85],LONGEST=130 // how long they rage, and at most if they are made angry again, in seconds
const HANGS=2 // how many of them at most hang on to the player at once
const HURT={leap:.05,bite:.03,swipe:.05,stone:[.06,.11]} // the health it costs, of 1
let clock=0,alive=[],hint='',nearWild=false,state=fight.state()
const homes=HOMES.map(([name,x,z,r,n])=>({name,x,z,r,n:CITY.small?Math.ceil(n*.6):n,cx:x,cz:z,mood:'calm',all:[],nerve:0,till:0,fuse:1e9,moves:0,phone:'',shots:0}))
const me=()=>walk?person:pos,off=(a,b)=>hypot(a.x-b.x,a.z-b.z),flying=()=>!!CITY.glide?.flying||!!mall?.on

// ---------------------------------------------------------------- one of them
// kind: whose body it has. sort: male, female, young or baby. mode: 'ground' on its feet, 'wall', 'hop' through the air, 'flung' by somebody,
// 'cling' to somebody, 'car' on top of one, 'ride' on its mother, 'out' cold. r: which way it faces. to: where it is going, at most `pace`
// fast, and `still` what it does once it is there. act: what it is up to, until `until`
const HAIR=[[1,1,1],[.9,.88,.86],[1.08,1.03,.96],[.82,.8,.79],[1.02,.94,.84]]
function make(home,sort,mother=null){
 let body=sort==='young'?'female':sort,b=born(body),s=sort==='young'?chance(.66,.8):chance(.94,1.05),dark=sort==='male'?chance(.8,.95):sort==='baby'?chance(.7,.95):chance(.92,1.12)
 Object.assign(b,{sort,home,mother,mum:mother,size:b.size*s,headed:sort==='young'?1.13:1,tint:any(HAIR).map(v=>v*dark),mode:'ground',r:Math.random()*6.3,speed:0,to:null,pace:1.2,least:.4,still:'sit',next:'',face:null,until:clock+chance(1,9),act:'',prey:null,
  hp:GRIT[sort],top:TOP[sort]*chance(.95,1.04),n:new V(0,0,1),ease:0,close:false,wild:false,scared:0,round:0,swerve:0,stuck:0,pair:null,lofty:sort==='male'?.5:sort==='young'?.55:.35,force:sort==='male'?1:sort==='female'?.75:.55,ground:paw,seen:false,d:99,voiced:0,throws:0})
 if(mother)mother.child=b
 return b}
const heading=(b,p)=>Math.atan2(p.x-b.at.x,p.z-b.at.z)
function wake(home){
 let {n}=home,males=n===1?1:n>9?2:1,babies=n<5?0:Math.round(n*.2),young=Math.round((n-males-babies)*.4),females=n-males-babies-young,list=[]
 while(males-->0)list.push(make(home,'male'))
 for(let i=0;i<females;i++){let m=make(home,'female');list.push(m);if(i<babies)list.push(make(home,'baby',m))}
 while(young-->0)list.push(make(home,'young'))
 Object.assign(home,{all:list,mood:'calm',nerve:0,shots:0,phone:'',cx:home.x,cz:home.z,moves:clock+chance(50,110),fuse:Math.random()<MOODY?chance(...FUSE):1e9})
 for(let b of list){if(b.mother){b.mode='ride';b.at.copy(b.mother.at);continue}
  let p=spotFor(b,home.x,home.z,home.r*.6)||{x:home.x,y:footing(home.x,home.z),z:home.z};b.at.copy(p);b.still=any(['sit','sit','eat','forage','lie']);settle(b)}
 alive=homes.flatMap(h=>h.all)}
function rest(home){for(let b of home.all)drop(b);home.all=[];home.mood='calm';alive=homes.flatMap(h=>h.all);calmPeople(home)}
function settle(b){slopeOf(b);stand(b,1);plant(b)}

// ---------------------------------------------------------------- the ground, walls and what is on top of them
const surface=(x,z,y)=>solids.floor(x,z,y)
const wet=(x,z)=>gnd(x,z)<1.1||pools.some(p=>inside(x,z,p))
// where a hand or foot comes down
function paw(p,b){
 if(b.mode==='wall'){let k=(p.x-b.at.x)*b.n.x+(p.z-b.at.z)*b.n.z;p.x-=b.n.x*k;p.z-=b.n.z*k;return}
 let u=b.up,y=b.at.y-((p.x-b.at.x)*u.x+(p.z-b.at.z)*u.z)/Math.max(.3,u.y),k=.3*b.size
 if(!b.close||b.d>45||b.mode!=='ground'){p.y=y;return}
 let f=surface(p.x,p.z,y+k);p.y=f>y-k?f:y}
// how the ground lies under it
const lie=new V(0,1,0)
function slopeOf(b){
 let s=.3*b.size,S=sin(b.r),C=cos(b.r),{x,y,z}=b.at,f=(X,Z)=>{let h=b.close?surface(X,Z,y+.4*b.size):gnd(X,Z);return Math.abs(h-y)<.5*b.size||!b.close?h:y}
 let along=(f(x+S*s,z+C*s)-f(x-S*s,z-C*s))/(2*s),over=(f(x+C*s*.55,z-S*s*.55)-f(x-C*s*.55,z+S*s*.55))/(1.1*s);b.rise=along
 lie.set(-S*along-C*over,1,-C*along+S*over).normalize()}
const X=new V,Y=new V,Z=new V,basis=new T.Matrix4,want=new T.Quaternion
function frame(up,ahead,out){Y.copy(up);Z.copy(ahead).addScaledVector(Y,-ahead.dot(Y)).normalize();X.crossVectors(Y,Z);return out.setFromRotationMatrix(basis.makeBasis(X,Y,Z))}
const way=new V,sky=new V(0,1,0)
function stand(b,k){b.up.lerp(lie,Math.min(1,k*1.2)).normalize();b.q.slerp(frame(b.up,way.set(sin(b.r),0,cos(b.r)),want),k)}
// somewhere to sit: on the ground, or up on a wall, a rock or a roof. Not in the road, nor where it is too steep
const steep=(x,z)=>hypot(gnd(x+1.5,z)-gnd(x-1.5,z),gnd(x,z+1.5)-gnd(x,z-1.5))/3
const fits=(x,z)=>!barred(x,z)&&!wet(x,z)&&steep(x,z)<1&&roadAt(x,z)[0]>1&&!houseAt(x,z)&&!circleHit(x,z,.45)
function spotFor(b,x,z,r,least=0){
 for(let n=0;n<16;n++){
  let a=Math.random()*2*PI,l=least+(r-least)*Math.sqrt(Math.random()),X=x+l*sin(a),Z=z+l*cos(a);if(!fits(X,Z)||Math.abs(gnd(X,Z)-gnd(x,z))>r*.9)continue
  let y=footing(X,Z)
  if(solids.sure(X,Z)){
   if(!solids.free(X,Z,y,.2))continue
   if(Math.random()<b.lofty){let t=Math.random()*2*PI,u=sin(t),w=cos(t),hit=solids.first(X,Z,u,w,9,y+.45),p=hit&&topOf(X,Z,u,w,hit[0],y);if(p&&!p.none&&p.y-y>.5&&p.y-y<7&&roadAt(p.x,p.z)[0]>.3)return {...p,face:t+PI}}}
  return {x:X,y,z:Z}}
 return null}
// the top of what stands s metres off, seen from the height y
function topOf(x,z,u,w,s,y,most=36){
 let h=.4;while(h<most&&solids.first(x,z,u,w,s+.6,y+h))h+=h<3?.25:.5
 if(h>=most)return null
 let best=null;for(let k of [.1,.25,.5,.8]){let X=x+u*(s+k),Z=z+w*(s+k),f=surface(X,Z,y+h+.35);if(f>y+.3&&(!best||f>best.y+.15))best={x:X,y:f,z:Z}}
 return best||{none:true,h}}

// ---------------------------------------------------------------- through the air, from here to there
// top: a height it has to clear. wall: the wall it lands on, by its normal, and dir: 1 to go up it, -1 to go down. then: what comes after
const G=14
function hop(b,x,y,z,{top=-1e9,wall=null,dir=1,then=null,r=b.r}={}){
 let A=b.at,d=hypot(x-A.x,z-A.z),peak=Math.max(A.y,y,top)+(wall?.05:.14+.045*d),up=Math.sqrt(2*(peak-A.y)/G),T_=up+Math.sqrt(2*(peak-y)/G),k=Math.max(1,.17/T_,d/10.5/T_)
 let to=wall?frame(way.set(wall[0],0,wall[1]).normalize().clone(),sky,new T.Quaternion):frame(sky,way.set(sin(r),0,cos(r)).clone(),new T.Quaternion)
 b.hop={x0:A.x,y0:A.y,z0:A.z,x,y,z,g:G/k/k,v:G*up/k,T:T_*k,t:0,q0:b.q.clone(),q1:to,wall,dir,then};b.mode='hop';b.climbing=false;b.wide=1;if(b.to)b.stuck=0;b.r=r;pose(b,'leap',true)}
const nose=new T.Quaternion,xAxis_=new V(1,0,0)
function fly(b,dt){
 let h=b.hop,k=Math.min(1,(h.t+=dt)/h.T),t=Math.min(h.t,h.T)
 if(b.act==='spring'&&b.prey&&k<1){let c=chestOf(b.prey),left=b.prey.me?h.T-t:0,[mx,mz]=left?moving(b.prey):[0,0],u=c.x+mx*left-sin(b.r)*.34-h.x,w=c.z+mz*left-cos(b.r)*.34-h.z,l=hypot(u,w),go=Math.min(l,(b.prey.me?2:6)*dt);if(l>.01&&l<2.5){h.x+=u/l*go;h.z+=w/l*go}} // it steers a little on the way
 b.at.set(mix(h.x0,h.x,k),h.y0+h.v*t-h.g*t*t/2,mix(h.z0,h.z,k));if(k===1)b.at.set(h.x,h.y,h.z)
 b.vel.set((h.x-h.x0)/h.T,h.v-h.g*t,(h.z-h.z0)/h.T);b.q.slerpQuaternions(h.q0,h.q1,ramp(0,1,k))
 let flat=hypot(b.vel.x,b.vel.z);if(!h.wall&&flat>1.5)b.q.multiply(nose.setFromAxisAngle(xAxis_,clamp(-Math.atan2(b.vel.y,flat)*.6,-.8,.8)*sin(PI*Math.min(1,k*1.05))))
 b.landing=ramp(.45,.95,k)
 if(k<1)return
 b.hop=null;b.landing=0
 if(h.wall){b.mode='wall';b.n.set(h.wall[0],0,h.wall[1]).normalize();b.up.copy(b.n);b.dir=h.dir;b.climbing=true;b.wide=1.45;b.lost=0;b.climbed=0;pose(b,'climb');plant(b)}
 else{b.mode='ground';b.ease=0;b.sinking+=Math.min(3.2,Math.max(0,-b.vel.y)*.42);b.speed=Math.min(flat,b.to?b.pace:2);if(b.d<30&&b.vel.y<-3)impactSound('land',Math.min(9,-b.vel.y),b.at,.5*b.size);slopeOf(b);plant(b)}
 h.then?.(b)}

// ---------------------------------------------------------------- on its feet
// the ground ends here: down in one jump, or backwards down the wall if that is too far
function down(b,u,w){
 let {x,y,z}=b.at,far=.55+b.speed*.2
 for(let k of [far,far+.6,far+1.3]){let X=x+u*k,Z=z+w*k,f=surface(X,Z,y+.3);if(y-f<JUMPS&&!wet(X,Z)&&solids.free(X,Z,f,.15)&&!solids.first(x,z,u,w,k+.15,y+.5)){hop(b,X,f,Z);return}}
 let hit=solids.first(x+u*1.2,z+w*1.2,-u,-w,1.7,y-.9);if(hit){let k=1.2-hit[0];hop(b,x+u*k,y-.75,z+w*k,{wall:[hit[1],hit[2]],dir:-1});return}
 turnAway(b)}
function turnAway(b,much=1.3){b.round=chance(.5,1);b.swerve=(Math.random()<.5?-1:1)*much;b.speed*=.3;b.stuck+=.5}
// something stands in the way: up on it in one jump if it is low, and up its side if it is not
function over(b,s,n,u,w){
 let {x,y,z}=b.at,top=topOf(x,z,u,w,s,y)
 if(!top||!b.wild&&!b.scared&&!top.none&&top.y-y>2.4&&Math.random()<.5){turnAway(b);return}
 if(top.none){ // a fence, with nothing on it to stand on
  if(top.h<3.6)for(let k of [.8,1.3,1.9]){let X=x+u*(s+k),Z=z+w*(s+k),f=surface(X,Z,y+1);if(f>y-4&&!wet(X,Z)&&solids.free(X,Z,f,.15)){hop(b,X,f,Z,{top:y+top.h+.15});return}}
  turnAway(b);return}
 if(top.y-y<2.3){hop(b,top.x,top.y,top.z);return}
 hop(b,x+u*s,y+.6*b.size,z+w*s,{wall:n,dir:1})}
function walkOn(b,dt){
 let {at}=b,near=b.close,aim=b.r,go_=0,quick=b.wild||b.scared
 if(b.to){
  let dx=b.to.x-at.x,dz=b.to.z-at.z,d=hypot(dx,dz)
  if(d<b.least)b.to=null
  else{
   dx/=d;dz/=d
   for(let o of b.home.all)if(o!==b&&o.mode==='ground'&&o!==b.pair){let u=at.x-o.at.x,w=at.z-o.at.z,l=hypot(u,w),room=.55*(b.size+o.size);if(l<room&&l>.01&&d>.8){let k=1.3*(1-l/room)/l;dx+=u*k;dz+=w*k}} // room for each other
   aim=Math.atan2(dx,dz);if(b.round>0){b.round-=dt;aim+=b.swerve}
   let miss=Math.abs(turnTo(aim-b.r));go_=Math.min(b.pace,b.rush?99:Math.sqrt(16*d)+.3)*(miss>1.3?.2:miss>.6?.6:1)}}
 else if(b.face!==null)aim=b.face
 let turn=turnTo(aim-b.r),rate=(quick?8:3.6)*dt;b.r+=clamp(turn,-rate,rate)
 b.speed+=clamp(go_-b.speed,-28*dt,(quick?20:6)*dt);if(b.speed<.03&&!go_)b.speed=0
 let u=sin(b.r),w=cos(b.r),go=b.speed*dt/Math.sqrt(1+(b.rise||0)**2)
 if(near&&go>0){
  let far=.32*b.size+.12+b.speed*.12,hit=solids.first(at.x,at.z,u,w,far,at.y+.3*b.size+.1)
  if(!hit&&!solids.free(at.x+u*far*.8,at.z+w*far*.8,at.y-.2,.1*b.size+.04))hit=[far*.55,-u,-w]
  if(hit){over(b,hit[0],[hit[1],hit[2]],u,w);if(b.mode!=='ground')return;b.vel.set(0,0,0);return}}
 let X=at.x+u*go,Z=at.z+w*go
 if(go>0&&(wet(X,Z)||barred(X,Z)||!near&&(circleHit(X,Z,.2)&&!circleHit(at.x,at.z,.2)||houseAt(X,Z)&&!houseAt(at.x,at.z)))){turnAway(b,1.8);b.vel.set(0,0,0);if(b.stuck>3)b.to=null;return}
 let f=near?surface(X,Z,at.y+.55):gnd(X,Z)
 if(near&&at.y-f>.6&&go>0){down(b,u,w);return}
 let step=f-(at.y-b.ease)-(b.rise||0)*go;if(near&&Math.abs(step)>.05)b.ease-=step // a kerb or a stair is taken by the legs
 b.ease=clamp(b.ease*Math.exp(-dt*11),-.35,.35);b.vel.set((X-at.x)/dt,0,(Z-at.z)/dt);at.set(X,f+b.ease,Z);b.vel.y=(b.rise||0)*hypot(b.vel.x,b.vel.z)
 if(near||(b.tick=(b.tick||0)+1)%6===0)slopeOf(b);else lie.copy(b.up)
 stand(b,1-Math.exp(-dt*13));b.stuck=b.to&&b.speed<.3?b.stuck+dt:Math.max(0,b.stuck-dt)
 if(b.stuck>4){b.stuck=0;b.to=null}}

// ---------------------------------------------------------------- up a wall, or down
function climbOn(b,dt){
 let {at,n}=b,go=(b.dir>0?1:.8)*(b.wild||b.scared?5.8:3.4)*Math.sqrt(b.size);b.speed+=clamp(go-b.speed,-20*dt,20*dt);b.climbed+=dt
 at.y+=b.dir*b.speed*dt;b.vel.set(0,b.dir*b.speed,0)
 let hit=solids.first(at.x+n.x*1.3,at.z+n.z*1.3,-n.x,-n.z,2.2,at.y+(b.dir>0?.5:.1)*b.size)
 if(hit){let k=clamp(1.3-hit[0],-6*dt,6*dt);at.x+=n.x*k;at.z+=n.z*k;b.lost=0
  n.lerp(way.set(hit[1],0,hit[2]),1-Math.exp(-dt*10)).normalize();b.up.copy(n)}
 else if(b.dir>0){
  for(let k of [.35,.7,1.1]){let X=at.x-n.x*k,Z=at.z-n.z*k,f=surface(X,Z,at.y+1.9);if(f>at.y-.5){hop(b,X,f,Z,{r:Math.atan2(-n.x,-n.z)});return}}
  b.lost+=dt}
 b.q.slerp(frame(b.up,sky,want),1-Math.exp(-dt*16))
 let low=surface(at.x+n.x*.35,at.z+n.z*.35,at.y+.3)
 if(b.dir<0&&at.y-low<.7*b.size+.1||b.lost>.3||b.climbed>14){if(at.y-low>JUMPS&&b.dir>0){b.dir=-1;b.lost=0;b.climbed=0;return}let X=at.x+n.x*.8,Z=at.z+n.z*.8;hop(b,X,surface(X,Z,at.y+.3),Z,{r:Math.atan2(n.x,n.z)})}}

// ---------------------------------------------------------------- thrown by a fist, a foot or a car
const spin=new T.Quaternion,axle=new V
function throwOff(b,x,y,z){drop(b);b.mode='flung';b.climbing=false;b.wide=1;b.hop=null;b.landing=0;b.bounced=false;b.to=null;b.car=undefined;b.vel.set(x,y,z);pose(b,b.soft?'fall':'flail',true)}
function tumble(b,dt){
 let {at,vel}=b,k=hypot(vel.x,vel.z);vel.y-=13*dt
 if(k>.5&&b.close){let hit=solids.first(at.x,at.z,vel.x/k,vel.z/k,k*dt+.25,at.y+.3);if(hit){if(k>4&&b.d<40)impactSound('land',Math.min(12,k*1.6),at);vel.x*=-.25;vel.z*=-.25}}
 at.addScaledVector(vel,dt);let f=b.close?surface(at.x,at.z,at.y+.6):gnd(at.x,at.z)
 if(!b.soft&&k>1)b.q.premultiply(spin.setFromAxisAngle(axle.set(vel.z/k,0,-vel.x/k),dt*Math.min(9,k*1.5)))
 if(at.y>f||vel.y>0)return
 at.y=f;if(b.d<40)impactSound('land',Math.min(12,2+k),at,b.soft?.4:1)
 if(!b.soft&&!b.bounced&&vel.y<-3){b.bounced=true;vel.y*=-.28;vel.x*=.55;vel.z*=.55;return}
 if(!b.soft)b.r=Math.atan2(-vel.x||.01,-vel.z||0)
 b.mode='ground';b.speed=0;b.vel.set(0,0,0);b.ease=0;b.sinking+=1.5;b.stuck=0;slopeOf(b)
 if(b.hp<=0){stand(b,1);b.mode='out';b.until=clock+chance(9,15);pose(b,'out');b.look=null;return}
 if(!b.soft){b.act='dazed';b.until=clock+chance(.35,.7);pose(b,'flinch',true)}else if(b.wild)next(b)
 plant(b);b.soft=false}

// ---------------------------------------------------------------- who they go for
// prey: {me} the player, {h} somebody, {car} in the traffic. `spot` is where that is just now, and how far off
const ME={me:true},mine=()=>!state.out&&!flying()
const valid=(p,b)=>p.me?mine()&&off(me(),b.home)<LEASH+25:p.h?people.includes(p.h)&&!p.h.rag&&!p.h.seated&&!p.h.brawl?.out&&off(p.h,b.home)<LEASH:vehicles.includes(p.car)&&off(p.car,b.home)<LEASH&&(p.car.speed||0)<9
const spot={x:0,y:0,z:0,d:0,dy:0}
function locate(p,b){
 let q=p.me?me():p.h||p.car;spot.x=q.x;spot.z=q.z;spot.y=p.me?walk?hero.y:ride.y:p.h?p.h.up??footing(q.x,q.z):p.car.matrix?.[13]??footing(q.x,q.z)
 spot.d=hypot(q.x-b.at.x,q.z-b.at.z);spot.dy=spot.y-b.at.y;return spot}
const upright=h=>!h.rag&&!h.seated&&!h.rest&&!h.caller&&!h.brawl?.out&&!h.brawl?.lay&&!h.brawl?.rise&&!h.tossed&&!h.climb&&!h.scaling
function pick(b){
 let list=[],{all}=b.home,after=p=>all.filter(o=>o!==b&&o.prey&&(p.me?o.prey.me:p.h?o.prey.h===p.h:o.prey.car===p.car)).length
 if(valid(ME,b)&&off(me(),b.at)<60)list.push([ME,4/(1+after(ME)*.45)*(off(me(),b.at)<16?1.6:1)])
 for(let h of people)if(upright(h)&&hypot(h.x-b.at.x,h.z-b.at.z)<42)list.push([{h},(h.police?.6:1)/(1+after({h})*1.5)])
 for(let c of nearbyCars)if(FLEET[c.kind]?.rail&&(c.speed||0)<7&&off(c,b.at)<24&&vehicles.includes(c))list.push([{car:c},.5/(1+after({car:c}))])
 let k=Math.random()*list.reduce((s,q)=>s+q[1],0);for(let [p,w] of list)if((k-=w)<=0)return p
 return null}
const hanging=()=>alive.filter(b=>b.mode==='cling'&&b.on.me)
const coming=()=>alive.filter(b=>b.prey?.me&&(b.act==='gather'||b.act==='spring'||b.mode==='cling')).length
function next(b){ // what now?
 if(!b.prey||!valid(b.prey,b))b.prey=pick(b)
 b.to=null;b.rush=false;b.throws=0;b.phase=''
 if(!b.prey){b.act='';b.until=clock+chance(.5,1.5);return}
 let {d,dy}=locate(b.prey,b),k=Math.random(),free=!b.prey.me||coming()<HANGS+1
 if(b.sort==='young')k=k*.6+.4
 b.act=dy>2&&d<14?k<.5?'charge':'stone':free&&k<.52?'charge':k<.74&&d>3.5&&d<24?'stone':k<.86?'circle':b.close&&d<30?'high':'charge'
 if(b.act==='high'&&!goHigh(b))b.act='charge'
 b.until=clock+(b.act==='charge'?8:b.act==='circle'?chance(1.2,2.8):b.act==='high'?9:3);b.side=Math.random()<.5?-1:1}
// up on something near the prey, to throw things from there
function goHigh(b){
 let {x,y,z}=spot
 for(let n=0;n<7;n++){let a=Math.random()*2*PI,u=sin(a),w=cos(a),hit=solids.first(x,z,u,w,15,y+.5),p=hit&&hit[0]>2&&topOf(x,z,u,w,hit[0],y);if(p&&!p.none&&p.y-y>1.6&&p.y-y<11){b.to={x:p.x+u*.3,z:p.z+w*.3};b.least=.7;return true}}
 return false}

// ---------------------------------------------------------------- on the attack
const chest=new V
function chestOf(p){ // the middle of the prey
 if(p.me)return walk?chest.set(person.x,hero.y+(hero.tall<1.5?.6:1.05),person.z):chest.set(pos.x,ride.y+1.1,pos.z)
 if(p.h)return chest.set(p.h.x,(p.h.up??footing(p.h.x,p.h.z))+1.1*(p.h.scale||1),p.h.z)
 return chest.set(p.car.x,(p.car.matrix?.[13]??gnd(p.car.x,p.car.z))+1,p.car.z)}
const lookAt=(b,p)=>{(b.look||=new V).copy(p.me&&walk?cam.position:chestOf(p))}
function fury(b,dt){
 b.wild=true;b.face=null
 if(b.mode==='cling'){gnaw(b,dt);return}
 if(b.mode==='car'){pound(b,dt);return}
 if(b.mode!=='ground')return
 if(b.act==='dazed'){if(clock>b.until)next(b);return}
 if(b.act==='away'){if(!b.to||clock>b.until){b.voiced=0;next(b)}return}
 if(b.act==='worry'){b.still='bite';b.face=b.victim?heading(b,b.victim):null;if(b.t>.5&&!b.bit){b.bit=true;if(b.victim)fight.maul(b.victim,sin(b.r),cos(b.r),.5*b.force);say(b,'snarl')}if(clock>b.until){b.victim=null;b.prey=null;leave(b)}return}
 if(!b.prey||!valid(b.prey,b)||b.prey.h&&!upright(b.prey.h)){b.prey=null;if(!b.act||clock>b.until)next(b);if(!b.prey){b.still=b.sort==='male'?'glare':'stand';if(!b.to&&off(b.at,b.home)>b.home.r){b.to={x:b.home.cx,z:b.home.cz};b.pace=5;b.least=4}return}}
 let p=b.prey,s=locate(p,b),{d,dy}=s;lookAt(b,p)
 // Whoever runs from them gets no rest: none of them stops to throw, circle or show off, they all run after
 let chase=p.me&&walk&&(vx*(s.x-b.at.x)+vz*(s.z-b.at.z))/(d||1)>3
 if(chase&&b.act!=='gather'){if(b.act!=='charge'){b.act='charge';b.phase=''}b.until=Math.max(b.until,clock+2)}
 if(b.act==='charge'){
  b.to={x:s.x,z:s.z};b.least=.6;b.pace=b.top;b.rush=true
  if(p.me&&!walk||p.car){if(d<4.4&&b.speed>2||d<3)aboard(b,p.car||null);else if(clock>b.until)next(b);return}
  if(p.me&&holding()&&d<1.5&&dy<2.5&&dy>-.5){b.to=null;grabLeg(b);return}
  let reach=LEAP*Math.sqrt(b.size)*(p.me?1:.85);if(d<reach&&dy<1.4&&dy>-6){
   if(p.me&&coming()>HANGS){if(!chase)b.act='circle',b.until=clock+chance(.8,2);return}
   if(Math.abs(turnTo(heading(b,s)-b.r))>.6){b.pace=2;return}
   if(b.speed>5)spring(b);else{b.act='gather';b.until=clock+.13;b.to=null}}
  else if(clock>b.until||d<2&&dy>=1.4)next(b);return}
 if(b.act==='gather'){b.still='crouch';b.face=heading(b,s);if(clock>b.until)spring(b);return}
 if(b.act==='circle'){
  let a=Math.atan2(b.at.x-s.x,b.at.z-s.z)+b.side*.75,r=5.2+1.5*(b.seed%1);b.to={x:s.x+r*sin(a),z:s.z+r*cos(a)};b.pace=5.5;b.least=.5;if(clock>b.until){if(Math.random()<.35&&d<9){b.act='show';b.to=null;b.still=any(['glare','slap','rear','yawn']);b.until=clock+(b.still==='yawn'?1.5:chance(.6,1.1));say(b,'bark')}else next(b)}return}
 if(b.act==='show'){b.face=heading(b,s);if(clock>b.until)next(b);return}
 if(b.act==='high'){b.pace=b.top;b.rush=false;if(!b.to){if(b.at.y>s.y+1.2&&d<22){b.act='stone';b.phase='';b.throws=-2}else next(b)}else if(clock>b.until)next(b);return}
 if(b.act==='stone'){
  b.to=null;b.face=heading(b,s)
  if(!b.phase){if(d<3||d>26){b.act='charge';b.until=clock+7;return}b.still='stand';if(b.speed>.4||Math.abs(turnTo(b.face-b.r))>.35)return;b.phase='pick';b.still='pick';pose(b,'pick',true);take(b)}
  else if(b.phase==='pick'){if(b.t>.5){b.phase='hurl';b.still='hurl';pose(b,'hurl',true)}}
  else{if(b.t>=.42)hurl(b,p);if(b.t>.85){b.throws++;b.phase='';if(b.throws>0&&Math.random()<.6)next(b)}}
  return}
 next(b)}
// how fast the prey goes, along x and z
const moving=p=>{if(p.me)return walk?[vx,vz]:[carVX,carVZ];let {h,car}=p,r=h?h.yaw??h.r:car.r,go=h?h.brawl?h.brawl.act==='flee'?h.brawl.pace:0:h.idle?0:1.2:car.speed||0;return [sin(r)*go,cos(r)*go]}
// the jump at somebody. They may get out of the way until it lands
function spring(b){
 let p=b.prey,c=chestOf(p),k=.34,x=c.x,z=c.z;b.to=null
 let [u,w]=moving(p);x+=u*k*.8;z+=w*k*.8
 let dx=x-b.at.x,dz=z-b.at.z,d=hypot(dx,dz)||1;b.act='spring';hop(b,x-dx/d*.34,c.y-.15,z-dz/d*.34,{r:Math.atan2(dx,dz),then:strikes})
 if(p.me){let more=Math.max(0,b.hop.T-k*.8);b.hop.x+=u*more;b.hop.z+=w*more} // it aims where the player will be when it lands, however fast they run
 if(b.d<40)say(b,Math.random()<.6?'snarl':'scream')}
function strikes(b){
 let p=b.prey;if(!p||!valid(p,b))return fallShort(b)
 let c=chestOf(p),dx=c.x-b.at.x,dz=c.z-b.at.z,d=hypot(dx,dz,c.y-b.at.y)
 if(d>1.05||p.me&&(fight.safe()||hero.slide||!walk)||p.h&&!upright(p.h))return fallShort(b)
 if(p.me){
  let from=hypot(dx,dz)||1;hurtMe(HURT.leap*b.force);if(hero.grounded){vx+=dx/from*3*b.force;vz+=dz/from*3*b.force}hero.dip=Math.max(hero.dip,.16)
  if(holding())fight.knockOff()
  if(state.out||fight.state().out||hanging().length>=HANGS||b.sort==='young'&&Math.random()<.5)return fallShort(b)
  let lx=-sin(yaw),lz=-cos(yaw),ahead=(-dx*lx-dz*lz)/from,side=(dx*lz-dz*lx)/from,taken=hanging().map(o=>o.on.at)
  let at=ahead>.35?'front':side>0?'right':'left';if(taken.includes(at))at=['front','right','left'].find(k=>!taken.includes(k));b.on={me:true,at};b.until=clock+chance(1.8,3.4)}
 else{let h=p.h;b.on={h};b.until=clock+chance(.7,1.1);scare(h,b)}
 b.mode='cling';b.act='cling';b.bites=clock+.22;b.vel.set(0,0,0);b.speed=0;b.look=null;pose(b,'cling')}
function fallShort(b){b.soft=true;throwOff(b,sin(b.r)*2.6,.5,cos(b.r)*2.6)}
const holding=()=>walk&&(hero.mode!=='foot'||!!(hero.wall||hero.grip||hero.pipe||hero.run))
function grabLeg(b){b.still='bite';b.act='show';b.until=clock+.5;hurtMe(HURT.swipe);fight.knockOff()} // off the wall with whoever hangs there
function hurtMe(n){fight.hurt(n,'baboon');hero.jolt=-2.6;hero.roll+=chance(-.09,.09);impactSound('punch',7,person)}
function gnaw(b,dt){
 let {on}=b;if(!on){fallShort(b);return}
 if(on.me){
  if(!mine()||!walk){letGo(b);return}
  if(hero.grounded){let k=Math.exp(-dt*1.8);vx*=k;vz*=k} // it weighs thirty kilos and pulls
  if(clock>b.bites){b.bites=clock+chance(.4,.6);hurtMe(HURT.bite*b.force);if(Math.random()<.5)say(b,'snarl')}
  if(clock>b.until)letGo(b);return}
 let h=on.h;if(!people.includes(h)||h.rag||h.brawl?.out){letGo(b);b.prey=null;return}
 if(h.brawl?.lay||clock>b.until){ // down they go
  if(!h.brawl?.lay)fight.maul(h,sin(b.r),cos(b.r),1.3*b.force)
  let r=(h.yaw??h.r)+(Math.random()<.5?1:-1)*1.5,X=h.x+.75*sin(r),Z=h.z+.75*cos(r)
  b.on=null;b.at.set(h.x,(h.up??footing(h.x,h.z))+1,h.z);b.victim=h;b.bit=false;hop(b,X,surface(X,Z,b.at.y),Z,{r:r+PI,then:b=>{b.act='worry';b.until=clock+1;b.still='bite';pose(b,'bite',true)}})}}
function letGo(b){ // off again, and away for a moment
 let {on}=b,q=on?.me?me():on?.h||b.at;b.on=null;b.act='';b.at.set(q.x,(on?.me?hero.y:footing(q.x,q.z))+.9,q.z);let a=on?.me?yaw+PI+chance(-2.4,2.4):Math.random()*6.3
 for(let n=0;n<5;n++){let X=q.x+2.6*sin(a),Z=q.z+2.6*cos(a),f=surface(X,Z,b.at.y+.3);if(b.at.y-f<4&&!solids.first(q.x,q.z,sin(a),cos(a),2.8,b.at.y)){hop(b,X,f,Z,{r:a,then:leave});return}a+=1.3}
 b.soft=true;throwOff(b,sin(a)*2,1.5,cos(a)*2)}
function drop(b){b.on=null;if(b.pair){b.pair.pair=null;b.pair=null}}
function leave(b){ // a few quick jumps back, before it comes again
 if(!b.wild)return
 let q=b.prey&&valid(b.prey,b)?locate(b.prey,b):{x:b.at.x-sin(b.r),z:b.at.z-cos(b.r)},a=Math.atan2(b.at.x-q.x,b.at.z-q.z)+chance(-.9,.9),l=chance(5,9);b.act='away';b.until=clock+2.2;b.to={x:b.at.x+l*sin(a),z:b.at.z+l*cos(a)};b.pace=b.top*.85;b.least=1;b.rush=true}

// ---------------------------------------------------------------- on top of a car
// Its shape from above, in its own measures: x to the right, z to the back. Where the metal is, and how high
const HATCH={waist:[[-1.97,.74],[-1.1,.94],[2,.94]],rail:[[-.3,1.37],[1.5,1.36]],top:[-.35,1.35]}
const shapeOf=c=>{let d=FLEET[c?c.kind:ours.kind];return d?.rail&&d.top?d:HATCH}
const deck=(d,z)=>z>d.top[0]-.1&&z<d.top[1]+.15?through(d.rail)(z)+.03:through(d.waist)(z)
const carM=new T.Matrix4,one=new V(1,1,1),seat=new V
const under=new V,carOf=c=>c?carM.fromArray(c.matrix):carM.compose(under.set(pos.x,ride.h,pos.z),ride.q,one)
function aboard(b,c){
 if(c&&!c.matrix){next(b);return}
 let d=shapeOf(c),same=alive.filter(o=>o!==b&&o.car===c&&(o.mode==='car'||o.mode==='hop')),onHood=o=>o.lz<d.top[0]-.3,hood=same.length?!onHood(same[0]):Math.random()<(c?.4:.75),lz=hood?d.top[0]-chance(.62,.8):chance(d.top[0]+.35,d.top[1]-.15),lx=chance(-.3,.3),turned=hood?PI:chance(-1,1)
 if(same.length>1||Math.abs(c?c.speed:measured)>9){if(b.wild)next(b);return}
 b.car=c;b.lx=lx;b.lz=lz;b.ly=deck(d,lz);b.hr=turned;b.to=null;seat.set(lx,b.ly,lz).applyMatrix4(carOf(c));let r=heading(b,seat)
 hop(b,seat.x,seat.y,seat.z,{r,then:b=>{b.mode='car';b.act='pound';b.until=clock+chance(3.5,8);b.hit=clock+.4;b.was=null;b.pull=0;b.still='slap';pose(b,'glare');impactSound('car',7,b.at)}})}
const spun=new T.Quaternion,upAxis=new V(0,1,0)
function pound(b,dt){
 let c=b.car;if(c&&!vehicles.includes(c)||!c&&walk&&b.wild){jumpDown(b);return}
 carOf(c);b.at.set(b.lx,b.ly,b.lz).applyMatrix4(carM);b.q.setFromRotationMatrix(carM).multiply(spun.setFromAxisAngle(upAxis,PI+b.hr));b.up.set(0,1,0).applyQuaternion(b.q)
 let e=carM.elements;b.r=Math.atan2(-e[8],-e[10])+b.hr
 let go=c?[sin(c.r)*c.speed,cos(c.r)*c.speed]:[carVX,carVZ],fast=hypot(...go),was=b.was||go,pull=hypot(go[0]-was[0],go[1]-was[1])/Math.max(dt,.004);b.was=go;b.pull=mix(b.pull,pull,.25);b.vel.set(0,0,0)
 if(b.pull>9.5&&fast>5||fast>26){b.soft=false;throwOff(b,go[0]*.9+chance(-2,2),2.6,go[1]*.9+chance(-2,2));say(b,'scream');b.hp-=1;return} // it can't hold on any longer
 if(!b.wild){if(fast>3||clock>b.until)jumpDown(b);return}
 b.look=c?null:(b.look||new V).copy(cam.position)
 if(clock>b.hit){b.hit=clock+.62;let k=Math.random();pose(b,k<.6?'slap':k<.8?'bite':'glare',true);if(k<.8){impactSound('car',6+4*b.force,b.at);if(!c){hero.jolt=-1;ride.vy+=.12}}if(k>.7)say(b,'snarl')}
 if(clock>b.until&&fast<9)jumpDown(b)}
function jumpDown(b){
 let a=b.r+(Math.random()<.5?1:-1)*1.57
 for(let k of [0,PI]){let X=b.at.x+1.9*sin(a+k),Z=b.at.z+1.9*cos(a+k),f=surface(X,Z,b.at.y+.2);if(!k&&!solids.free(X,Z,f,.15))continue
  b.car=undefined;b.until=clock+chance(3,8);b.act='';b.still='sit';hop(b,X,f,Z,{r:a+k,then:leave});return}}

// ---------------------------------------------------------------- what they throw
const things=['stone','stone','stick','stone','orange','stone','tin'].map(kind=>{
 let g=kind==='stick'?new T.CylinderGeometry(.014,.02,.42,7):kind==='tin'?new T.CylinderGeometry(.033,.033,.115,14):new T.IcosahedronGeometry(kind==='orange'?.04:.055,kind==='orange'?2:1)
 if(kind==='stone'){let p=g.attributes.position;for(let i=0;i<p.count;i++){let m=.8+.35*Math.abs(sin(p.getX(i)*90+p.getY(i)*70));p.setXYZ(i,p.getX(i)*m*1.2,p.getY(i)*m*.85,p.getZ(i)*m)}g.computeVertexNormals()}
 let o=new T.Mesh(g,new T.MeshStandardMaterial({color:{stone:0x8b8378,stick:0x6b5138,orange:0xe07a18,tin:0xb23a2c}[kind],roughness:kind==='tin'?.35:.85,metalness:kind==='tin'?.6:0}));o.userData.solid=false;o.visible=false;o.castShadow=true;o.frustumCulled=false;S.add(o)
 return {o,kind,v:new V,by:null,who:null,fly:false,lie:0,t:0}})
function take(b){let k=things.find(k=>!k.by&&!k.fly&&k.lie<=0);if(k){k.by=b;b.thing=k}}
const hand=new V
function hurl(b,p){
 let k=b.thing;if(!k)return
 b.thing=null;k.by=null;palmOf(b,hand);k.o.position.copy(hand);let c=chestOf(p),d=hypot(c.x-hand.x,c.z-hand.z),speed=clamp(9+d*.55,11,19),t=d/speed;c.y+=.25
 let [u,w]=moving(p);c.x+=u*t*.75;c.z+=w*t*.75
 let miss=.018*d+(p.me&&hypot(vx,vz)>4?.25:0);c.x+=chance(-1,1)*miss;c.z+=chance(-1,1)*miss;c.y+=chance(-.7,.8)*miss
 t=Math.max(.05,hypot(c.x-hand.x,c.z-hand.z)/speed);k.v.set((c.x-hand.x)/t,(c.y-hand.y)/t+9.81*t/2,(c.z-hand.z)/t);k.fly=true;k.t=0;k.who=b;impactSound('jump',3,b.at,.7);if(Math.random()<.4)say(b,'bark')}
function throwing(dt){
 for(let k of things){
  let {o}=k;if(k.by){let b=k.by;if(b.mode!=='ground'||!b.phase||b.thing!==k||!alive.includes(b)){k.by=null;if(b.thing===k)b.thing=null;o.visible=false}else{o.visible=b.seen&&(b.phase==='hurl'||b.t>.24);if(o.visible)palmOf(b,o.position)}continue}
  if(k.lie>0){k.lie-=dt;if(k.lie<=0)o.visible=false;continue}
  if(!k.fly)continue
  o.visible=true;k.t+=dt;o.rotation.x+=dt*11;o.rotation.z+=dt*7;let n=Math.max(1,Math.ceil(k.v.length()*dt/.2)),e=dt/n,q=o.position
  for(let i=0;i<n&&k.fly;i++){
   k.v.y-=9.81*e;q.addScaledVector(k.v,e);let hard=k.v.lengthSq()>16
   if(hard&&mine()&&walk&&hypot(q.x-person.x,q.z-person.z)<.34&&q.y>hero.y+.1&&q.y<hero.y+hero.tall+.05&&!fight.safe()){hurtMe(chance(...HURT.stone));let l=hypot(k.v.x,k.v.z)||1;if(hero.mode==='foot'){vx+=k.v.x/l*1.2;vz+=k.v.z/l*1.2}if(holding()&&Math.random()<.5)fight.knockOff();k.v.multiplyScalar(-.15);k.v.y=1;break}
   if(hard&&!walk&&hypot(q.x-pos.x,q.z-pos.z)<1.5&&q.y>ride.y+.2&&q.y<ride.y+1.5){impactSound('car',9,pos);hero.jolt=-1;k.v.multiplyScalar(-.25);k.v.y=1.5;break}
   if(hard){let h=people.find(h=>upright(h)&&hypot(q.x-h.x,q.z-h.z)<.32&&Math.abs(q.y-(h.up??gnd(h.x,h.z))-.95)<.9);if(h){fight.maul(h,k.v.x,k.v.z,.9);scare(h,k.who);k.v.multiplyScalar(-.15);break}}
   let low=footing(q.x,q.z);if(k.t>4||q.y<low+.04||onfoot.solidAt(q.x,q.z,q.y)){
    if(k.v.lengthSq()>6)impactSound(k.kind==='tin'?'car':'land',k.kind==='tin'?2:3,q)
    q.addScaledVector(k.v,-e);if(k.t<4&&k.v.lengthSq()>3){if(q.y<low+.15)k.v.set(k.v.x*.45,-k.v.y*.3,k.v.z*.45);else k.v.set(-k.v.x*.2,k.v.y*.3,-k.v.z*.2)}else{k.fly=false;k.lie=6;q.y=Math.max(low+.03,surface(q.x,q.z,q.y)+.03)}}}}}

// ---------------------------------------------------------------- when nobody bothers them
const LIKES={male:{sit:5,stand:1,eat:2,lie:1.2,scratch:.8,yawn:.35,move:2},female:{sit:3,eat:3,forage:3,groom:4,lie:.8,scratch:.8,move:1.6},young:{sit:1.4,eat:2,forage:3,scratch:1,play:3,move:2.2},baby:{sit:1}}
const LASTS={sit:[8,24],stand:[3,7],eat:[7,20],lie:[14,40],scratch:[2,4],yawn:[1.6,1.7],forage:[5,9],play:[3,6]}
const low=b=>b.at.y-footing(b.at.x,b.at.z)<.3
function travel(b,p,still,pace=chance(1,1.5)){b.to=p;b.least=.35;b.pace=pace*Math.sqrt(b.size)*1.1;b.next=still;b.facing=p.face??null;b.face=null;b.rush=false}
function goSit(b,r=16){let h=b.home,p=spotFor(b,h.cx,h.cz,r);if(!p)return false;travel(b,p,Math.random()<.6?'sit':'eat');return true}
function partWays(b){let o=b.pair;if(!o)return;b.pair=o.pair=null;for(let q of [b,o])if(q.still==='groom'||q.still==='enjoy'){q.still='sit';q.until=clock+chance(1,8)}}
function choose(b){
 let h=b.home;partWays(b)
 if(off(b.at,{x:h.cx,z:h.cz})>24&&goSit(b,15))return
 if(b.still==='forage'&&Math.random()<.72){let a=b.r+chance(-.9,.9),l=chance(.8,2.6),p={x:b.at.x+l*sin(a),z:b.at.z+l*cos(a)};if(fits(p.x,p.z)){travel(b,p,'forage',.8);return}}
 let list=LIKES[b.sort],k=Math.random()*Object.values(list).reduce((s,v)=>s+v,0),what='sit';for(let q in list)if((k-=list[q])<0){what=q;break}
 if(what==='move'){if(goSit(b))return;what='sit'}
 if(what==='groom'){let o=any(h.all.filter(o=>o!==b&&o.sort!=='baby'&&!o.pair&&!o.to&&o.mode==='ground'&&low(o)&&['sit','eat','lie','stand'].includes(o.still)&&off(o.at,b.at)<14&&Math.abs(o.at.y-b.at.y)<.8));if(o){groom(b,o);return}what='sit'}
 if(what==='play'){let o=any(h.all.filter(o=>o!==b&&o.sort==='young'&&o.mode==='ground'&&!o.play&&off(o.at,b.at)<18)),p=o&&spotFor(o,o.at.x,o.at.z,9,4);if(p){b.play=o;b.still='stand';b.until=clock+chance(3,7);partWays(o);travel(o,p,'stand',5.5);return}what='forage'}
 if(!low(b)&&(what==='forage'||what==='lie'))what='sit'
 b.still=what;b.until=clock+chance(...LASTS[what])}
function groom(b,o){ // beside its back, close enough for the hands to reach
 let side=Math.random()<.5?-1:1,s=o.size,cx=o.at.x-sin(o.r)*.12*s,cz=o.at.z-cos(o.r)*.12*s,a=o.r+side*2.35,l=.36*b.size+.2*s;b.pair=o;o.pair=b;o.still='enjoy';o.until=b.until=clock+chance(16,36);o.face=null
 travel(b,{x:cx+l*sin(a),z:cz+l*cos(a),face:a+PI},'groom',1.1);b.least=.14}
function calm(b,dt){
 b.wild=false
 if(b.mode==='car'){pound(b,dt);if(b.mode==='car'){pose(b,'sit');b.look=!b.car&&!walk?(b.look||new V).copy(cam.position):null}return}
 if(b.mode==='cling'){letGo(b);return}
 if(b.mother){child(b);return}
 if(b.mode!=='ground')return
 if(b.act&&b.act!=='warn'){b.act='';b.phase='';b.prey=null;b.to=null;b.still='stand';b.until=clock+chance(.5,3)}
 // someone they keep an eye on
 let d=off(me(),b.at),seen=d<(b.sort==='male'?24:11)&&!flying();if(seen&&(b.sort==='male'||(b.seed*7+clock*.13)%1<.6))lookAt(b,ME);else b.look=null
 if(b.act==='warn'){warn(b);return}
 if(b.play){let o=b.play;if(clock>b.until||!alive.includes(o)||o.mode!=='ground'){b.play=null;b.to=null;b.until=clock}else if(off(o.at,b.at)<.8){b.play=null;b.to=null;let p=spotFor(b,b.at.x,b.at.z,9,4);if(p){travel(b,p,'forage',5.8);if(!o.play&&!o.mother){o.play=b;o.to=null;o.until=clock+4}}}else{b.to={x:o.at.x,z:o.at.z};b.least=.6;b.pace=5.8}return}
 if(b.to){b.until=clock;return}
 if(b.next){b.still=b.next;b.next='';b.face=b.facing;if(b.still==='groom'){if(b.pair&&off(b.pair.at,b.at)<1.2)b.until=b.pair.until;else{partWays(b);b.still='sit';b.until=clock+3}}else b.until=clock+chance(...(LASTS[b.still]||[4,9]));return}
 if(walk&&!flying()&&d<(b.sort==='male'?1.8:2.8)){shy(b);return}
 if(clock>b.until)choose(b)}
function shy(b){ // whoever comes too close makes them move over
 let a=heading(b,me())+PI+chance(-.6,.6),l=chance(4,7);partWays(b);for(let n=0;n<4;n++){let X=b.at.x+l*sin(a),Z=b.at.z+l*cos(a);if(fits(X,Z)){travel(b,{x:X,z:Z},'sit',b.sort==='male'?2:4.4);b.scared=.6;if(Math.random()<.3)say(b,b.sort==='male'?'grunt':'scream');return}a+=1.2}}
// a young one stays with its mother: on her back while she walks, and round about her while she sits
function child(b){
 let m=b.mother
 if(b.mode==='ride'){
  if(!alive.includes(m)||m.mode==='flung'||m.mode==='out'){b.mode='ground';b.at.copy(m.at);b.mother=null;b.act='';return}
  if(m.mode==='ground'&&!m.to&&!m.pair&&m.home.mood==='calm'&&clock>b.until&&low(m)){let a=m.r+chance(-1.6,1.6),X=m.at.x+.8*sin(a),Z=m.at.z+.8*cos(a);hop(b,X,surface(X,Z,b.at.y+.2),Z,{r:a,then:b=>{b.still='sit';b.next='';b.to=null;b.until=clock+chance(1,3)}})}
  return}
 if(b.mode!=='ground')return
 let d=off(m.at,b.at);if(m.to||m.home.mood!=='calm'||m.mode!=='ground'||d>5){b.to={x:m.at.x,z:m.at.z};b.pace=b.top*.8;b.least=.3;b.rush=true;if(d<1&&(m.mode==='ground'||m.mode==='car'))getOn(b);return}
 b.rush=false;if(b.to||clock<b.until)return
 if(Math.random()<.2&&d<1){getOn(b);return}
 let a=Math.random()*6.3,l=chance(.7,2.2);b.to={x:m.at.x+l*sin(a),z:m.at.z+l*cos(a)};b.least=.15;b.pace=chance(1.4,3);b.still=any(['sit','eat','forage','stand']);b.until=clock+chance(2,6)}
function getOn(b){b.mode='ride';b.to=null;b.until=clock+chance(6,22);pose(b,'ride')}

// ---------------------------------------------------------------- the last warning
// The biggest male near by comes between whoever is too close and the others: a stare, a slap on the ground, all his teeth
function warn(b){
 let p=me(),d=off(p,b.at);lookAt(b,ME);b.face=heading(b,p)
 if(d>11||flying()){b.act='';b.to=null;b.until=clock+chance(1,4);b.still='sit';return}
 if(b.to){if(d<3.2)b.to=null;else{b.to={x:p.x,z:p.z};b.least=3;return}}
 if(clock>b.until){b.warned++;b.still=['glare','slap','yawn','slap'][b.warned%4];pose(b,b.still,true);b.until=clock+(b.still==='yawn'?1.7:1.3);if(b.still==='slap')say(b,'bark')}}
function crowded(h,dt){
 let p=me(),near=99,run=walk?hypot(vx,vz):measured;for(let b of h.all)if(b.mode==='ground'&&b.sort!=='baby')near=Math.min(near,off(p,b.at))
 if(flying()||walk&&Math.abs(hero.y-(h.all[0]?.at.y||0))>25)near=99
 h.near=near;let more=!walk?0:near<2.6?.26:near<4.2?.1:0;if(near<7&&run>4.5&&walk)more+=.3;if(near<14&&!walk&&!horn.paused&&horn.currentTime>0)more+=.35
 h.nerve=Math.max(0,h.nerve+(more||-.07)*dt)
 if(h.nerve>.25&&near<9&&!h.all.some(b=>b.act==='warn')){let m=h.all.filter(b=>b.sort==='male'&&b.mode==='ground').sort((a,b)=>off(a.at,p)-off(b.at,p))[0];if(m){partWays(m);m.act='warn';m.next='';m.warned=0;m.until=clock+1.2;m.still='glare';m.to=off(m.at,p)>4?{x:p.x,z:p.z}:null;m.least=3;m.pace=4.5;say(m,'bark')}}
 if(h.nerve>1)rage(h)}

// ---------------------------------------------------------------- the whole troop
function rage(h){
 if(h.mood==='gone'&&h.till>clock+6)return
 if(h.mood==='wild'){h.till=Math.min(h.start+LONGEST,Math.max(h.till,clock+30));return}
 Object.assign(h,{mood:'wild',start:clock,till:clock+chance(...TEMPER),nerve:.5,shots:0,phone:'',phoneAt:clock+chance(3,5),alarm:0})
 if(off(me(),h)<h.r+75)tell(h.n>1?'The baboons are attacking! Run, or fight back':'The baboon is attacking! Run, or fight back')
 h.all.forEach((b,i)=>{partWays(b);b.next='';b.play=null;b.prey=null;if(b.mode==='flung'||b.mode==='out')return;b.to=null;b.act='dazed';b.still=b.sort==='male'?'glare':'stand';b.until=clock+.15+.12*i*Math.random()+Math.min(1.2,off(me(),b.at)*.02);if(i<4)say(b,i?any(['scream','bark']):'bark')})}
function soothe(h){
 Object.assign(h,{mood:'calm',nerve:0,fuse:chance(90,240),cx:h.x,cz:h.z,moves:clock+chance(50,110)})
 for(let b of h.all){b.wild=false;b.scared=0;b.prey=null;b.mother=b.mum}
 calmPeople(h)}
// up the mountain, as far from all this as they get
function scatter(h){
 if(h.mood==='gone')return
 h.mood='gone';h.till=clock+chance(45,70);calmPeople(h);h.all.forEach((b,i)=>flee(b,i<3))}
function flee(b,loud){
 let p=me(),best=null,most=-1e9;for(let n=0;n<14;n++){let a=n/14*2*PI+Math.random()*.4,l=chance(55,95),X=b.at.x+l*sin(a),Z=b.at.z+l*cos(a);if(barred(X,Z)||wet(X,Z)||off({x:X,z:Z},b.home)>LEASH)continue;let k=gnd(X,Z)*1.1+hypot(X-p.x,Z-p.z)*.55-(houseAt(X,Z)?25:0)-(roadAt(X,Z)[0]<3?20:0);if(k>most){most=k;best={x:X,z:Z}}}
 if(b.mode==='cling')letGo(b);else if(b.mode==='car')jumpDown(b)
 b.wild=false;b.scared=30;b.prey=null;b.phase='';b.act='flee';b.to=best;b.goal=best;b.pace=b.top;b.least=4;b.rush=true;b.next='';b.face=null;b.look=null;b.still='sit';if(loud)say(b,'scream')}
function gone(b,dt){
 if(b.mode==='cling'){letGo(b);return}
 if(b.mode==='car'){pound(b,dt);if(b.mode==='car')jumpDown(b);return}
 if(b.mother){child(b);return}
 if(b.mode!=='ground')return
 if(b.act!=='flee'){flee(b);return}
 b.scared=Math.max(b.scared,.5)
 if(b.to)return
 if(b.goal&&off(b.at,b.goal)>12&&b.stuck<1){b.to=b.goal;return}
 b.goal=null;b.scared=0;b.still='sit';if(off(me(),b.at)<16&&walk){flee(b);return}lookAt(b,ME)}
function troopStep(h,dt){
 let p=me(),d=off(p,h)
 if(h.mood==='calm'){
  crowded(h,dt);if(h.mood!=='calm')return
  // in a bad mood they only wait for somebody to come by
  if(h.fuse<1e8&&!flying()&&d<h.r+12&&(h.fuse-=dt)<0){h.fuse=1e9;rage(h);return}
  if(clock>h.moves){h.moves=clock+chance(60,130);for(let n=0;n<8;n++){let a=Math.random()*6.3,l=h.r*Math.sqrt(Math.random()),X=h.x+l*sin(a),Z=h.z+l*cos(a);if(fits(X,Z)&&off({x:X,z:Z},{x:h.cx,z:h.cz})>14){h.cx=X;h.cz=Z;for(let b of h.all)if(!b.mother)b.until=Math.min(b.until,clock+chance(0,7));break}}} // the whole troop moves on
  // a car that stands still among them is something to sit on
  if(walk||measured>1)h.sit=0
  else if(!flying()&&(h.sit=(h.sit||0)+dt)>5){h.sit=-chance(6,14);let b=any(h.all.filter(b=>b.mode==='ground'&&!b.mother&&!b.child&&!b.pair&&!b.act&&off(b.at,pos)<18));if(b){b.next='';aboard(b,null)}}
 }else if(h.mood==='wild'){
  let able=h.all.some(b=>b.sort!=='baby'&&b.mode!=='out'&&b.act!=='flee');if(state.out||!able){scatter(h);return}if(clock>h.till){soothe(h);return}
  if((h.alarm-=dt)<0){h.alarm=.7;panic(h)}
  phone(h)}
 else if(clock>h.till)soothe(h)}

// ---------------------------------------------------------------- everybody else
const bystander=h=>!h.rag&&!h.seated&&!h.rest&&!h.guard&&!h.tough&&!h.crew&&!h.police&&!h.jacker&&!h.robber&&!h.move&&!h.caller
function scare(h,b){
 if(!bystander(h))return
 let w=fight.involve(h,false);if(w.fights)return
 if(!w.about){w.wait=Math.min(w.wait||0,chance(.05,.35));CITY.tempers?.shout(h,'baboon')}
 w.about=b.at;w.of=b.home;if(w.act==='leave'){w.act='flee';w.t=0}}
function panic(h){
 for(let o of people){if(!bystander(o))continue;let best=null,near=34;for(let b of h.all)if(b.wild&&b.mode!=='out'){let d=hypot(b.at.x-o.x,b.at.z-o.z);if(d<near){near=d;best=b}}
  if(best&&(near<15||clearPath(best.at.x,best.at.z,o.x,o.z,.3,true)===1))scare(o,best)}}
function calmPeople(h){for(let o of fight.brawlers)if(o.brawl?.of===h)o.brawl.about=o.brawl.of=null}
// Somebody who sees it phones the police. If nobody is there to do it, a driver who came past does, a little later
function phone(h){
 if(h.phone==='told'||clock<h.phoneAt)return
 if(h.phone==='later'){report(h);return}
 if(h.phone)return
 let b=h.all.find(b=>b.wild&&b.mode!=='out')||h.all[0],broken=()=>{if(h.phone==='calling'){h.phone='';h.phoneAt=clock+2}}
 if(CITY.witnesses.call(b.at.x,b.at.z,()=>report(h),broken)){h.phone='calling';if(off(me(),b.at)<90)tell('Somebody is phoning the police',true)}
 else{h.phone='later';h.phoneAt=clock+chance(6,9)}}
function report(h){
 if(h.mood!=='wild'){h.phone='told';return}
 let near=o=>{let best=null,least=1e9;for(let b of h.all){if(b.mode==='out'||b.mode==='ride'||b.mode==='cling')continue;let d=hypot(b.at.x-o.x,b.at.z-o.z)-(b.wild?25:0);if(d<least){least=d;best=b}}return best}
 let ok=CITY.police.errand({at:()=>near(me())?.at||h,on:()=>h.mood==='wild'&&h.all.length>0,mark:o=>{let b=near(o);return b&&hypot(b.at.x-o.x,b.at.z-o.z)<60?b:null},shot:b=>shot(h,b)})
 if(ok){h.phone='told';h.till=Math.max(h.till,clock+45)}else{h.phone='later';h.phoneAt=clock+8}} // they are still at it when the police get there
// The officers shoot over their heads and into the ground in front of them. That is enough
function shot(h,b){
 h.shots++;h.till=Math.max(h.till,clock+12)
 for(let o of h.all)if(o.wild&&off(o.at,b.at)<30&&(o===b||Math.random()<.3)&&o.mode!=='out')flee(o,true)
 if(h.shots>=4||!h.all.some(o=>o.wild&&o.sort!=='baby')){scatter(h);tell(h.n>1?'The police have chased the baboons up the mountain':'The police have chased the baboon up the mountain',true)}}

// ---------------------------------------------------------------- what the player does to them
const BLOWS={jab:1,cross:1.2,left:1.9,right:1.9,upper:1.7,low:1.2,front:2.4,slide:2,fly:3,drop:2.4,wall:3,vault:2.2,throw:1.7}
function hit(b,x,z,blow,push,lift=2.4){
 let l=hypot(x,z)||1;b.hp-=blow;b.hurtFrom=Math.random()<.5?-1:1;b.soft=false;let k=push/Math.sqrt(b.size);throwOff(b,x/l*k,lift,z/l*k);say(b,'scream');rage(b.home);b.home.till=Math.max(b.home.till,clock+25)}
// The nearest one in front of the player within reach, or one that hangs on to them
function ahead(reach,cone=.5){
 let held=hanging()[0];if(held)return held
 let lx=-sin(yaw),lz=-cos(yaw),best=null,near=reach
 for(let b of alive){if(b.mode==='out'||b.mode==='flung'||b.mode==='ride')continue;let dx=b.at.x-person.x,dz=b.at.z-person.z,l=hypot(dx,dz)||1,d=l-.25*b.size,y=b.at.y-hero.y;if(d>near||y<-1||y>1.7||(dx*lx+dz*lz)/l<(d<.5?.2:cone))continue
  if(d>.1&&solids.first(person.x,person.z,dx/l,dz/l,d-.1,hero.y+.7))continue
  near=d;best=b}
 return best}
function strike(kind,reach,other){ // a fist, or a foot: true if a baboon got it
 let b=alive.length&&walk&&ahead(reach);if(!b)return false
 if(other&&b.mode!=='cling'&&off(other,person)<off(b.at,person))return false
 if(b.mode==='cling')placeOnMe(b)
 let lx=-sin(yaw),lz=-cos(yaw),blow=BLOWS[kind]||1;hit(b,lx*.8+(b.at.x-person.x)*.2,lz*.8+(b.at.z-person.z)*.2,blow,3+blow*1.5,1.6+blow*.5);fight.weight(blow>2?1.8:blow>1.5?1.4:1,{x:b.at.x,z:b.at.z});return true}
function kicked(k){ // the kicks of city/combat.js, as long as the leg is out
 if(!alive.length)return
 let reach=k.kind==='slide'?1.35:1.6,b=ahead(reach,.45);if(!b||k.hit.has(b))return
 if(strike(k.kind,reach))k.hit.add(b)}
function shotBy(p,u,far,blow=BULLET){ // a bullet of the player's, or something thrown, from p along u: the nearest one in its way
 let best=null,d=far;for(let b of alive){if(b.mode==='out')continue;let x=b.at.x-p.x,y=b.at.y+.38*b.size-p.y,z=b.at.z-p.z,s=x*u.x+y*u.y+z*u.z;if(s>0&&s<d&&hypot(x-u.x*s,y-u.y*s,z-u.z*s)<.3*b.size+.08){d=s;best=b}}
 if(!best)return null
 hit(best,u.x,u.z,blow,5,2);return {d}}
function tear(){ // R: whatever hangs on to the player, or is about to, is torn off and thrown
 if(!walk)return false
 let lx=-sin(yaw),lz=-cos(yaw),b=hanging()[0]||alive.find(b=>b.act==='spring'&&b.mode==='hop'&&off(b.at,person)<1.9&&(b.at.x-person.x)*lx+(b.at.z-person.z)*lz>0);if(!b)return false
 if(b.mode==='cling')placeOnMe(b);hit(b,lx,lz,BLOWS.throw,8.5,3.4);fight.weight(1.5,{x:b.at.x,z:b.at.z});return true}
function runOver(){ // by the player's car
 let c=cos(a),s=sin(a),go=hypot(carVX,carVZ);if(walk||go<2.6)return
 for(let b of alive){if(b.mode!=='ground'&&b.mode!=='hop'&&b.mode!=='out'||off(b.at,pos)>6)continue;let dx=b.at.x-pos.x,dz=b.at.z-pos.z,x=dx*c-dz*s,z=dx*s+dz*c,r=.2*b.size
  if(Math.abs(x)>ours.half[0]+r||Math.abs(z)>ours.half[1]+r||Math.abs(b.at.y-ride.y)>1.1||dx*carVX+dz*carVZ<0)continue
  impactSound('car',Math.min(20,3+go),b.at);let side=Math.sign(x)||1;hit(b,carVX*.8+side*c*go*.4,carVZ*.8-side*s*go*.4,go*.42,go*.75,1.5+go*.2)}}

// ---------------------------------------------------------------- one after the other, once in every frame
function think(b,dt){
 let h=b.home;b.close=off(me(),b.at)<CLOSE&&solids.sure(b.at.x,b.at.z);b.scared=Math.max(0,b.scared-dt)
 if(b.mode==='out'){if(clock>b.until){b.hp=GRIT[b.sort]*.5;b.mode='ground';plant(b);flee(b,true)}return}
 if(h.mood==='wild'){
  if(b.act==='flee'||b.child?.mode==='ride'||b.sort==='baby'){b.wild=false;gone(b,dt)} // mothers get their young ones away
  else fury(b,dt)}
 else if(h.mood==='gone')gone(b,dt)
 else calm(b,dt)
 if(b.mode==='ground')walkOn(b,dt);else if(b.mode==='wall')climbOn(b,dt);else if(b.mode==='hop')fly(b,dt);else if(b.mode==='flung')tumble(b,dt)
 // what that looks like
 if(b.mode==='ground'&&!(b.act==='dazed'&&b.pose==='flinch'&&b.t<.45)){let fast=b.speed>1.9*Math.sqrt(b.size),brakes=!b.to&&b.speed>3;pose(b,brakes?'brake':b.speed>.14?fast?'run':'walk':b.still)}
 else if(b.mode==='wall')pose(b,'climb')
 // room for the player
 if(b.mode==='ground'&&walk&&b.d<3){let dx=b.at.x-person.x,dz=b.at.z-person.z,d=hypot(dx,dz),room=.3+.22*b.size;if(d<room&&d>.01&&Math.abs(b.at.y-hero.y)<1){let k=(room-d)*Math.min(1,dt*12)/d;b.at.x+=dx*k;b.at.z+=dz*k}}}
function turn(dt){
 clock+=dt;state=fight.state();let {x,z}=me()
 for(let h of homes){let d=hypot(h.x-x,h.z-z);if(!h.all.length){if(d<WAKE&&!barred(h.x,h.z))wake(h)}else if(d>SLEEP)rest(h)}
 throwing(dt);api.close=false;hint='';nearWild=false
 if(!alive.length)return
 for(let h of homes)if(h.all.length)troopStep(h,dt)
 for(let b of alive)think(b,dt)
 runOver();chat(dt)
 if(!walk||flying())return
 let wild=alive.filter(b=>b.wild&&b.mode!=='out'&&off(b.at,person)<16);nearWild=wild.length>0;api.close=wild.some(b=>off(b.at,person)<5)
 hint=nearWild?(hanging().length?'R　Throw it off　 ·　':'')+'F　Hit　 ·　Q　Dodge　 ·　Shift　Run':homes.some(h=>h.mood==='calm'&&h.all.length&&h.nerve>.3&&h.near<9)?'Too close　 ·　Back off, or they attack':''}

// ---------------------------------------------------------------- drawing them
// Those that hang on to somebody go where that one goes, and are put there after the camera has found its place
const back=new T.Quaternion,tipped=new T.Quaternion
function hangOn(b,x,y,z,r,lean){b.at.set(x,y,z);b.q.setFromAxisAngle(upAxis,r).multiply(tipped.setFromAxisAngle(xAxis_,lean));b.r=r;b.up.copy(sky)}
function placeOnMe(b){
 let lx=-sin(yaw),lz=-cos(yaw),rx=-lz,rz=lx,{x,y,z}=cam.position,s=b.size,shake=.02*sin(clock*23+b.seed),k=b.on?.at==='right'?1:b.on?.at==='left'?-1:0
 if(k)hangOn(b,x+lx*.42+rx*k*.36,y-.72*s-.1+shake,z+lz*.42+rz*k*.36,yaw-k*.7,-PI/2+.5)
 else hangOn(b,x+lx*.5,y-.72*s-.02+shake,z+lz*.5,yaw,-PI/2+.32)
 ;(b.look||=new V).set(x,y-.06,z)} // right in the player's face
function placeOn(b){
 if(!b.on)return
 if(b.on.me)placeOnMe(b)
 else{let h=b.on.h,r=h.yaw??h.r,y=h.up??footing(h.x,h.z);hangOn(b,h.x+sin(r)*.05,y+(1.28-.42*b.size)*(h.scale||1),h.z+cos(r)*.05,r,-PI/2+.22)}}
function rideOn(b){ // from the bones of its mother, who has just been worked out
 let m=b.mother;seat.set(0,.105,-.02).applyMatrix4(M[BONE.back]).add(A[BONE.back]).multiplyScalar(m.size).applyQuaternion(m.q);b.at.copy(m.at).add(seat);b.q.copy(m.q).multiply(back.setFromRotationMatrix(M[BONE.back]));b.r=m.r}
const palms=new WeakMap(),palmOf=(b,out)=>out.copy(palms.get(b)||b.at)
const front=new V,place=new T.Matrix4,size=new V,here=new V
const NEAR=15,MID=46,SEEN=230 // metres to the camera for each of the three bodies
let owed=0
function show(){
 let dt=Math.min(owed,.1);owed=0;for(let m of meshes){m.count=0;m.visible=false}
 if(!alive.length||mall?.on)return
 cam.getWorldDirection(front);let c=cam.position,gx=Math.round(c.x),gz=Math.round(c.z)
 for(let b of alive){if(b.mode==='cling')placeOn(b);else if(b.mode==='ride')b.at.copy(b.mother.at);let dx=b.at.x-c.x,dy=b.at.y-c.y,dz=b.at.z-c.z;b.d=hypot(dx,dy,dz);let on=b.d<SEEN&&(b.d<14||dx*front.x+dy*front.y+dz*front.z>-1);if(on&&!b.seen&&b.mode==='ground')plant(b);b.seen=on}
 let fur=new Set(alive.filter(b=>b.seen&&b.d<26&&b.mode!=='ride').sort((a,b)=>a.d-b.d).slice(0,FURRY)),row=0
 for(let b of alive){
  if(!b.seen||row>=MOST){b.t+=dt;continue} // one that nobody looks at gets on with what it does all the same
  if(b.mode==='ride'){solve(b.mother);rideOn(b);pose(b,'ride')}
  if(dt>0||!b.mouth)animate(b,Math.max(dt,1e-3));solve(b);feel(b);if(b.phase)palms.set(b,palm(b,1,palms.get(b)||new V))
  let k=bodies[b.kind],furry=fur.has(b)&&k.coat;store(b,row,furry?1:0);place.compose(here.set(b.at.x-gx,b.at.y,b.at.z-gz),b.q,size.setScalar(b.size))
  let put=(m,layer)=>{let i=m.count++;m.setMatrixAt(i,place);m.geometry.attributes.row.setX(i,row);if(layer)m.geometry.attributes.layer.setX(i,layer)}
  put(b.d<NEAR?k.near:b.d<MID?k.mid:k.far);if(furry)for(let i=1;i<=SHELLS;i++)put(k.coat,i/SHELLS)
  row++}
 for(let m of meshes)if(m.count){m.visible=true;m.userData.all=m.count;m.position.set(gx,0,gz);m.updateMatrixWorld();m.instanceMatrix.needsUpdate=m.geometry.attributes.row.needsUpdate=true;if(m.geometry.attributes.layer)m.geometry.attributes.layer.needsUpdate=true}
 troop.needsUpdate=true}
// the wide shadow map of the city is too coarse for them and is not drawn every frame
for(let m of meshes){m.onBeforeShadow=(r,o,cam_,light)=>{if(light===wideSun.shadow.camera)m.count=0};m.onAfterShadow=()=>{m.count=m.userData.all||0}}

// ---------------------------------------------------------------- their voices, worked out here. There are no recordings
// A bark in two halves, "wa-hoo", the grunts of a troop at peace, a scream and a snarl. Each is a rough buzz of the throat and some
// breath through the hollows of the mouth. A part: seconds, pitch from the start to the end, hollows [Hz, how sharp, how loud], breath,
// shake and how loud
const RATE=22050,SOUNDS={
 bark:[[.19,[175,265,190],[[760,5,1],[1300,6,.6],[2700,7,.3]],.3,0,1],[.05],[.27,[170,150,105],[[430,5,1],[880,6,.45],[2300,7,.1]],.2,0,.6]],
 grunt:[[.13,[88,72],[[390,4,1],[980,5,.4]],.16,0,.8],[.09],[.12,[84,66],[[370,4,1],[930,5,.35]],.16,0,.7],[.1],[.13,[80,62],[[360,4,1],[900,5,.3]],.16,0,.6]],
 scream:[[.75,[620,1180,940,1240,760],[[1450,4,1],[2900,5,.75],[4300,6,.35]],.35,15,.9]],
 snarl:[[.5,[125,165,110],[[620,3,1],[1550,4,.6],[3000,5,.35]],.65,27,.9]]}
function voice(kind){
 let out=[],lift=chance(.92,1.1)
 for(let [long,pitch,holes,air,shake,loud] of SOUNDS[kind]){
  let n=Math.floor(RATE*long),wob=0,at=0;if(!pitch){for(let i=0;i<n;i++)out.push(0);continue}
  let f=holes.map(([hz,q,g])=>({f:2*Math.sin(PI*hz*lift/RATE/2),d:1/q,g,low:0,band:0})),line=through(pitch.map((v,i)=>[i/(pitch.length-1),v*lift])),some=[],top=1e-6
  for(let i=0;i<n;i++){
   let t=i/n;wob+=.003*(Math.random()*2-1-wob*2);at+=line(t)*(1+wob*3+(shake?.06*Math.sin(2*PI*shake*i/RATE):0))/RATE;let q=at%1,half=Math.floor(at)%2
   let buzz=(q<.12?q/.12:Math.exp(-(q-.12)*5))*(half?.6:1)-.24,x=buzz+(Math.random()*2-1)*air*(q<.5?1:.4),y=0
   for(let o of f){for(let e=0;e<2;e++){o.low+=o.f*o.band;o.band+=o.f*(x-o.low-o.d*o.band)}y+=o.band*o.g*o.d*2.4}
   y*=Math.min(1,t*14)*Math.pow(Math.max(0,1-t),.55)*(shake?.75+.25*Math.sin(2*PI*shake*i/RATE+1):1);some.push(y);top=Math.max(top,Math.abs(y))}
  for(let y of some)out.push(Math.tanh(1.5*y/top)*loud)}
 return Float32Array.from(out)}
const LIST=['bark','bark','grunt','grunt','scream','scream','snarl','snarl'],voices=[];let bus=null,said=[]
function ready(){ // one voice at a time, so that no frame waits for them
 let ctx=motorCtx;if(voices.length===LIST.length||muted||paused||launching||!ctx||ctx.state!=='running')return
 if(!bus){bus=ctx.createDynamicsCompressor();bus.threshold.value=-14;bus.ratio.value=5;bus.connect(CITY.mix('street'))}
 let kind=LIST[voices.length],v=voice(kind),b=ctx.createBuffer(1,v.length,RATE);b.copyToChannel(v,0);voices.push({kind,b})}
const LOUD={bark:.5,grunt:.12,scream:.34,snarl:.3},ear=new V
function say(b,kind){
 if(clock<b.voiced||b.d>140||voices.length<LIST.length||muted||paused||motorCtx?.state!=='running')return
 said=said.filter(t=>t>clock-.35);if(said.length>2)return
 b.voiced=clock+.6;said.push(clock)
 let ctx=motorCtx,p=me(),d=off(b.at,p),src=ctx.createBufferSource(),gain=ctx.createGain(),tone=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.()
 src.buffer=any(voices.filter(v=>v.kind===kind)).b;src.playbackRate.value=chance(.94,1.07)*(b.sort==='male'?.95:b.sort==='female'?1.12:b.sort==='young'?1.3:1.75);gain.gain.value=LOUD[kind]*ambient9.value/100*1.6*chance(.8,1.1)/(1+(d/(kind==='bark'?16:8))**1.5);tone.type='lowpass';tone.frequency.value=9500/(1+d*.03)
 src.connect(tone).connect(gain);if(pan){cam.getWorldDirection(ear);pan.pan.value=clamp(((b.at.x-p.x)*-ear.z+(b.at.z-p.z)*ear.x)/(d||1),-1,1)*.75*Math.min(1,d/3);gain.connect(pan).connect(bus)}else gain.connect(bus)
 src.onended=()=>{gain.disconnect();pan?.disconnect()};src.start()}
let talk=2
function chat(dt){ready();if((talk-=dt)>0)return;let near=alive.filter(b=>b.d<45&&b.mode!=='out'&&b.sort!=='baby');talk=nearWild?chance(.5,1.6):chance(2,7);if(near.length)say(any(near),nearWild?any(['bark','scream','snarl']):Math.random()<.93?'grunt':'bark')}

// ---------------------------------------------------------------- once a frame
// They move with the fight, so that they slow down with it, and are drawn when the camera has found its place
const stepped=fight.step;fight.step=dt=>{stepped(dt);if(mall?.on||!(dt>0))return;for(let left=Math.min(dt,.15);left>1e-5;left-=.05)turn(Math.min(left,.05));owed+=dt;api.hint=hint}
const before=CITY.step;CITY.step=(...q)=>{let r=before(...q);show();return r}
const api={get list(){return alive},homes,hint:'',close:false,strike,kicked,tear,shot:shotBy,rage,scatter,voice,
 // for the browser's console: the troop nearest to the player goes wild
 now(){let h=homes.filter(h=>h.all.length).sort((a,b)=>off(a,me())-off(b,me()))[0];if(!h)return 'There are no baboons near here. They live at: '+HOMES.map(h=>h[0]).join(', ');h.mood='calm';h.till=0;rage(h);return h.name}}
return api})()
