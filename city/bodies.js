// People are solid to one another, to the player and to a car that creeps along. For everyone who is drawn:
//
// Someone out walking (stroll in index.html) looks a few steps ahead, moves over in good time, to their own left if they can, and goes
// back to their line afterwards. Where there is no room they wait, then squeeze past with a shoulder's width, then turn back.
// Someone in a fight is kept out of everybody else, a little every frame, and slides round whoever is in the way.
// Someone on the ground is in the way with the whole length of the body, not only with the hips.
// The player slides round whoever is standing there. A walker who is run into gives way by a step, somebody with a place of
// their own (h.tough) doesn't. Whoever is stuck between people can squeeze past after a moment, so a crowd is no trap.
//
// step() runs once a frame before anybody moves and lists who takes up which room. All sizes are in metres.
CITY.bodies=(()=>{
const {solids}=onfoot
const WIDE=.6,LOW=.44,NARROW=.47 // least distance between two who stand, from a joint of someone lying or sitting, and when squeezing past
const ROOMY=.8,EASE=1.4,FAST=6 // fighters like this much room and drift apart at EASE m/s. FAST: how quickly two who overlap are parted
const SIDE=[0,-.35,.35,-.7,.7,-1.05,1.05,-1.4,1.4,-1.75,1.75],FARTHEST=1.8,PATIENCE=[.7,2.2] // how far they move over, and the seconds until they squeeze and until they turn back
const JOINTS=[0,1,2,4,5,7,8]
const discs=[];let count=0,mobile=[],ids=0
const feet=h=>h.up??gnd(h.x,h.z)
const flying=b=>b.act==='tossed'||b.act==='jack'||b.act==='hauled'||b.act==='drag'
const lying=h=>!!(h.rag||h.rest||h.brawl&&(h.brawl.lay||h.brawl.rise||h.brawl.out))
function disc(h,x,z,y,low){let o=discs[count]||(discs[count]={});count++;o.h=h;o.x=x;o.z=z;o.y=y;o.low=low}
function step(list,dt,may){
 count=0;mobile.length=0
 for(let h of list){
  let b=h.brawl;if(h.climb||h.ride||h.seated||h.drop>1||b&&flying(b))continue
  h.body9??=++ids
  if(lying(h)){let y=feet(h);for(let i of JOINTS)if(h.q[i].y-y<1.1)disc(h,h.q[i].x,h.q[i].z,y,true);continue}
  disc(h,h.x,h.z,feet(h),false)
  if(b&&b.act!=='still')mobile.push(h)}
 for(let h of mobile)part(h,dt,may)
 if(walk)you(dt,may);else{pressed=0;creep(dt,may)}}
// Out of whoever overlaps, and round them: a push straight back would leave two who meet head on standing there
function part(h,dt,may){
 let b=h.brawl,y=feet(h),px=0,pz=0,gx=h.x-(b.wasX??h.x),gz=h.z-(b.wasZ??h.z),go=hypot(gx,gz);b.wasX=h.x;b.wasZ=h.z
 for(let i=0;i<count;i++){let o=discs[i];if(o.h===h||Math.abs(o.y-y)>1)continue
  let dx=h.x-o.x,dz=h.z-o.z;if(Math.abs(dx)>ROOMY||Math.abs(dz)>ROOMY)continue
  let l=hypot(dx,dz),both=!o.low&&o.h.brawl&&o.h.brawl.act!=='still',least=o.low?LOW:WIDE,room=both?ROOMY:least;if(l>=room)continue
  if(l<.01){let a=h.body9*2.4;dx=sin(a)*.01;dz=cos(a)*.01;l=.01}
  let deep=least-l,far=deep>0?Math.min(deep*(both?.5:1),FAST*dt):Math.min((room-l)*.5,EASE*dt);dx/=l;dz/=l
  px+=dx*far;pz+=dz*far
  if(go>1e-4&&(gx*dx+gz*dz)<-.6*go){let s=(gx*dz-gz*dx)*-1;s=Math.abs(s)<.15*go?b.side:Math.sign(s);px-=dz*s*far*.8;pz+=dx*s*far*.8}}
 if(!px&&!pz)return
 for(let [u,w] of [[px,pz],[px,0],[0,pz]])if((u||w)&&may(h,h.x+u,h.z+w)){h.x+=u;h.z+=w;b.wasX+=u;b.wasZ+=w;return}}

// ---------------------------------------------------------------- the player
const TOUCH=.46,SLIM=.2,PRESSED=[.5,1.2] // distance from the player on foot, the same once they squeeze, and the seconds from which and until which it shrinks
const GIVES=.6 // the share of an overlap that a walker makes up for. The rest is the player's
let pressed=0,round=null,lately={x:0,z:0}
const strolls=h=>!!h.path&&!h.idle&&!h.brawl&&!h.hit&&!h.tough
const fits=(x,z)=>onfoot.inBounds(x,z)&&solids.free(x,z,onfoot.hero.y,.27)
function you(dt,may){
 let H=onfoot.hero;if(H.mode!=='foot'||H.held||CITY.glide?.flying||CITY.buses?.aboard()){pressed=0;return}
 let room=TOUCH-(TOUCH-SLIM)*clamp((pressed-PRESSED[0])/(PRESSED[1]-PRESSED[0]),0,1),go=hypot(vx,vz),px=0,pz=0,near=0,first=null,shut=false
 for(let i=0;i<count;i++){let o=discs[i],{h}=o;if(o.low||Math.abs(o.y-H.y)>1.3||CITY.combat?.hands(h))continue
  let dx=person.x-h.x,dz=person.z-h.z,l=hypot(dx,dz);if(l>=TOUCH)continue
  near++;if(l>=room)continue
  if(l<.01){dx=cos(yaw)*.01;dz=-sin(yaw)*.01;l=.01}
  dx/=l;dz/=l;let deep=room-l,into=-(vx*dx+vz*dz),mine=deep
  if(!h.tough){let gives=deep*(strolls(h)?GIVES:.5),X=h.x-dx*gives,Z=h.z-dz*gives // a step out of the way, if there is room for it
   if(may(h,X,Z)){mine-=gives;if(strolls(h)){h.aside=(h.aside||0)-(dx*cos(h.across??h.r)-dz*sin(h.across??h.r))*gives}else{h.x=X;h.z=Z}}}
  px+=dx*mine;pz+=dz*mine
  if(into>0){let keep=h.tough||h.brawl?0:strolls(h)||go>4?.6:.3;vx+=dx*into*(1-keep);vz+=dz*into*(1-keep)
   if(into>3&&round?.h!==h){impactSound('land',5,h);H.jolt=-.9;H.roll+=(dx*cos(yaw)-dz*sin(yaw))*.05}} // shouldered aside at a run
  if(!first||l<first.l)first={h,l,dx,dz,deep,into}}
 if(first){let {h,dx,dz,deep,into}=first,side=round?.h===h?round.s:Math.sign(vz*dx-vx*dz)||(h.body9%2?1:-1);round={h,s:side} // and past them, on the side where the player already is
  let by=into>.2?Math.max(deep*.8,dt*.9):0
  for(let [s,k] of by?[[side,1],[-side,1],[0,1],[0,0]]:[[0,1],[0,0]]){let X=person.x+px*k-dz*s*by,Z=person.z+pz*k+dx*s*by
   if(k&&!fits(X,Z))continue
   if(s)round.s=s;else shut=!!by;if(k){person.x=X;person.z=Z;onfoot.settle()}break}}
 else if(!near)round=null
 let gone=hypot(person.x-lately.x,person.z-lately.z),k=gone>2?1:1-Math.exp(-dt*3);lately.x+=(person.x-lately.x)*k;lately.z+=(person.z-lately.z)*k
 pressed=near?gone<.2&&(shut||near>1||pressed>PRESSED[0])&&(keys.w||keys.s||keys.a||keys.d||keys.arrowup||keys.arrowdown||CITY.thumbs?.tilt)?pressed+dt:pressed:Math.max(0,pressed-dt*2)}
// The car the player drives. At a walking pace it pushes people out of the way and stops at somebody who stays where they are.
// Anything faster knocks them over: pedestrianContact in index.html.
const PACE=2.4
function inCar(h,x,z,r,wide=0){
 let c=cos(r),s=sin(r),dx=h.x-x,dz=h.z-z,side=dx*c-dz*s,long=dx*s+dz*c,w=ours.half[0]+.25+wide,l=ours.half[1]+.25+wide
 return Math.abs(side)<w&&Math.abs(long)<l?{side,long,out:[w-Math.abs(side),l-Math.abs(long)],c,s}:null}
function bars(x,z,r){
 if(walk||Math.abs(v)>PACE)return false
 for(let i=0;i<count;i++){let {h,low,y}=discs[i];if(!low&&h.tough&&Math.abs(y-ride.y)<1.5&&inCar(h,x,z,r)&&!inCar(h,pos.x,pos.z,a))return true}
 return false}
function creep(dt,may){
 if(measured>PACE)return
 for(let i=0;i<count;i++){let {h,low,y}=discs[i];if(low||h.tough||strolls(h)||Math.abs(y-ride.y)>1.5||h.brawl&&h.brawl.act==='still')continue
  let q=inCar(h,pos.x,pos.z,a);if(!q)continue
  let far=Math.min(FAST*dt,Math.min(...q.out)),across=q.out[0]<q.out[1],n=Math.sign(across?q.side:q.long)||1,X=h.x+(across?q.c*n:q.s*n)*far,Z=h.z+(across?-q.s*n:q.c*n)*far
  if(may(h,X,Z)){h.x=X;h.z=Z}}}

// Inside a building and up on a roof the solid shapes at the height of their own feet count, and there has to be a floor
const indoor=(h,x,z)=>{let y=feet(h);return solids.free(x,z,y,.27)&&solids.floor(x,z,y+.45)>y-.5}
const open=(h,x,z)=>mall?.on||h.up!==undefined&&h.up>footing(h.x,h.z)+.4?indoor(h,x,z):!CITY.combat.blocked(x,z)

// ---------------------------------------------------------------- out walking
// X, Z: where the line of their walk has them next. r: the way that line runs, way: 1 along it or -1 back. Returns null to
// stay where they are, or else the spot next to the line. h.aside is how far they are off it, h.over how far they want to be.
const spot=[0,0]
function pass(h,X,Z,r,way,dt,player){
 h.across??=r;h.across+=Math.atan2(sin(r-h.across),cos(r-h.across))*(1-Math.exp(-dt*6)) // round a corner without a jump
 h.aside??=0;h.over??=0
 let nx=cos(h.across),nz=-sin(h.across),ux=sin(r)*way,uz=cos(r)*way,y=feet(h),see=h.run?4.2:3.2
 // everybody ahead, as [how far on, how far to the side of the line, room needed]
 let ahead=[]
 let look=(x,z,low,o)=>{let dx=x-X,dz=z-Z,on=dx*ux+dz*uz;if(on<-.35||on>see)return
  let off=dx*nx+dz*nz;if(Math.abs(off)>2.4)return
  // someone going the same way at least as fast is not in the way
  if(o&&!low&&on>.7&&!o.idle&&!o.brawl&&o.path&&o.speed>=h.speed-.05&&sin(o.yaw??o.r)*ux+cos(o.yaw??o.r)*uz>.7)return
  // meet: someone comes the other way. gap is how far they already are to my right
  let meet=o&&!low&&o.path&&!o.idle&&!o.brawl&&!o.hit&&sin(o.yaw??o.r)*ux+cos(o.yaw??o.r)*uz<-.7,gap=way*(h.aside-off)
  // each goes half the way, to their own left, or on to the side where they already are
  let to=meet&&Math.abs(gap)<.7?off-(gap>-.1?way:-way)*(.35-Math.abs(gap)/2):off
  ahead.push([to,off,low?LOW:o?WIDE:.75,meet&&(o.body9||0)>h.body9])}
 for(let i=0;i<count;i++){let o=discs[i];if(o.h!==h&&Math.abs(o.y-y)<1&&Math.abs(o.x-X)<4.4&&Math.abs(o.z-Z)<4.4)look(o.x,o.z,o.low,o.h)}
 if(player&&walk&&Math.abs(onfoot.hero.y-y)<1.2)look(player.x,player.z,false,null)
 let tight=(h.held||0)>PATIENCE[0]
 h.look9=(h.look9??rand9(h))-dt
 if(ahead.length?h.look9<=0:h.over&&h.look9<=0){h.look9=.18
  // First as if everybody does their share. If that leaves no room, say next to someone on the ground, one of the two goes
  // all the way round and the other carries on
  let best=null
  for(let alone of h.held>.3?[true]:[false,true]){
   let least=1e9
   for(let s of [...SIDE,h.aside+.35,h.aside-.35]){
    if(Math.abs(s)>FARTHEST)continue
    let gap=9;for(let [to,off,room,waits] of ahead)if(!alone||!waits)gap=Math.min(gap,Math.abs((alone?off:to)-s)-(tight?Math.min(room,NARROW):room))
    if(gap<-1e-6)continue
    let cost=Math.abs(s)+.6*Math.abs(s-h.aside)-(Math.sign(s-h.aside)===way?.25:0);if(cost>=least||s&&!roomAt(h,X,Z,nx*s,nz*s,ux,uz))continue // way: the left of the line, for the way they are going
    best=s;least=cost}
   if(best!==null)break}
  h.shut=best===null;if(best!==null)h.over=best}
 let to=h.over-h.aside,side=Math.min(Math.abs(to),dt*(h.run?1.5:.75))*Math.sign(to),aside=h.aside+side
 let x=X+nx*aside,z=Z+nz*aside,least=tight?NARROW-.03:WIDE-.08,close=false
 // never a step closer to someone who is already this near
 let near=(ox,oz,low)=>{let d=hypot(x-ox,z-oz);return d<(low?LOW-.06:least)&&d<hypot(h.x-ox,h.z-oz)-1e-5}
 for(let i=0;i<count&&!close;i++){let o=discs[i];if(o.h!==h&&Math.abs(o.y-y)<1&&Math.abs(o.x-x)<.7&&Math.abs(o.z-z)<.7)close=near(o.x,o.z,o.low)}
 if(close){ // standing, but still able to step sideways
  h.held=(h.held||0)+dt
  if(h.held>PATIENCE[1]+(h.body9||0)%5*.3){h.held=0;h.dir*=-1;h.over=h.aside;return null}
  let sx=h.x+nx*side,sz=h.z+nz*side,ok=true
  for(let i=0;i<count&&ok;i++){let o=discs[i];if(o.h!==h&&Math.abs(o.y-y)<1){let d=hypot(sx-o.x,sz-o.z);if(d<(o.low?LOW-.06:least)&&d<hypot(h.x-o.x,h.z-o.z)-1e-5)ok=false}}
  if(ok&&side){h.aside=aside;h.x=sx;h.z=sz}
  return null}
 h.held=Math.max(0,(h.held||0)-dt*.5);h.aside=aside;spot[0]=x;spot[1]=z;return spot}
const rand9=h=>((h.body9||0)*.37)%1*.18
// Is the pavement wide enough there, now and a step further on? Never out into the road, unless the walk itself crosses one
function roomAt(h,X,Z,dx,dz,ux,uz){
 for(let on of [.2,1]){let x=X+dx+ux*on,z=Z+dz+uz*on
  if(mall?.on?!indoor(h,x,z):circleHit(x,z,.27)||roadAt(x,z)[0]<.35&&roadAt(X+ux*on,Z+uz*on)[0]>.35)return false}
 return true}
return {step:(list,dt)=>step(list,dt,open),pass,bars,discs:()=>discs.slice(0,count),WIDE,LOW}})()
