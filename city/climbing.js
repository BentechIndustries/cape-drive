// How the body moves from one hold to the next: up on to a sill, from a sill to the edge above, and across to a drainpipe
// beside it. index.html finds the holds and decides when to go. Each move here is a move of the player (hero.move) that works
// out its own way: path(t) gives the place of the body, foot() that of a foot, and cues are what happens on the way, such as
// a hand that takes hold. What the hands hold stays where it is while the body goes past it.
CITY.climbing=(()=>{
const {hero,arms,reach:R}=onfoot,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),{sin,cos,PI}=Math
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},bump=(t,a,b,c)=>smooth((t-a)/(b-a))*(1-smooth((t-b)/(c-b))) // from 0 at a to 1 at b and back to 0 at c
// A smooth curve through points [time, value] that never goes beyond them, at rest at both ends
function curve(K,t){
 let n=K.length-1;if(t<=K[0][0])return K[0][1];if(t>=K[n][0])return K[n][1]
 let i=0;while(t>K[i+1][0])i++
 let slope=j=>(K[j+1][1]-K[j][1])/(K[j+1][0]-K[j][0]),at=j=>{if(!j||j===n)return 0;let a=slope(j-1),b=slope(j);return a*b<=0?0:2*a*b/(a+b)}
 let d=K[i+1][0]-K[i][0],u=(t-K[i][0])/d
 return K[i][1]+(K[i+1][1]-K[i][1])*u*u*(3-2*u)+at(i)*d*u*(1-u)**2-at(i+1)*d*u*u*(1-u)}
// Into the wall, and to the right as one faces it
const into=n=>V(-n.nx,0,-n.nz),across=n=>V(n.nz,0,-n.nx)

// ---------------------------------------------------------------- feet
const ANKLE=.093,SIDE=.14 // the ankle above the sole; a foot from the middle
// Where a foot is and how it lies there. A place is {on, y, side} with the hold n that it belongs to.
// edge: the ball of the foot on the edge, the heel over the drop. wall: the toes against the wall, at a height. loose: it hangs
// from the hip, back by so much. floor: flat on it, at a point. as: just as it was. Each gives the ankle, the turn of the shoe and the way the knee points.
function lies(q,i,hips){
 let s=i?1:-1,n=q.n,W=into(n),S_=across(n),U=V(0,1,0),turn=new T.Quaternion(),mix=(...p)=>{let o=V();for(let k=0;k<p.length;k+=2)o.addScaledVector(p[k],p[k+1]);return o}
 if(q.on==='edge')return{at:V(n.x,n.y+ANKLE+.01,n.z).addScaledVector(S_,q.side??s*SIDE).addScaledVector(W,-.06),turn:R.face(turn,mix(W,1,S_,s*.35),U),knee:mix(W,.5,S_,s*.8,U,.2)}
 if(q.on==='wall')return{at:V(q.x,q.y,q.z).addScaledVector(W,-.155),turn:R.face(turn,mix(W,.62,U,.78,S_,s*.25),mix(W,-.78,U,.62)),knee:mix(S_,s*.9,U,.75,W,.35)}
 if(q.on==='floor')return{at:V(q.x,q.y+ANKLE,q.z),turn:R.face(turn,mix(W,1,S_,s*.14),U),knee:mix(W,1,S_,s*.25,U,.3)}
 if(q.on==='as')return{at:q.at.clone(),turn:q.turn.clone(),knee:q.knee.clone()}
 let back=q.back||0;return{at:mix(hips,1,U,-.77+.03*i+(q.up||0),W,-back,S_,s*.09),turn:R.face(turn,mix(U,-.86,W,.5-back),mix(W,.8,U,.5)),knee:mix(W,1,S_,s*.1)}}
// A foot against the wall at height y, or hanging where there is no wall
function against(n,i,y,side=SIDE){
 let s=(i?1:-1)*side,W=into(n),S_=across(n),x=n.x+n.nx*.5+S_.x*s,z=n.z+n.nz*.5+S_.z*s,q=R.cut(x,z,W.x,W.z,1.1,y)
 return q?{on:'wall',n,y,x:x+W.x*q[0],z:z+W.z*q[0]}:{on:'loose',n}}
// Steps of one foot: [from, till, place]. Between two places it swings out a little.
function footOf(first,steps){
 return(t,i,hips)=>{
  let was=first,now=null;for(let q of steps)if(t>=q[0]){if(now)was=now[2];now=q}
  if(!now)return lies(was,i,hips)
  let k=smooth((t-now[0])/(now[1]-now[0])),a=lies(was,i,hips),b=lies(now[2],i,hips);if(k>=1)return b
  a.at.lerp(b.at,k).addScaledVector(into(now[2].n),-.09*sin(PI*k));a.turn.slerp(b.turn,k);a.knee.lerp(b.knee,k);return a}}

// ---------------------------------------------------------------- moves
function begin(m,feet,cues,then){
 let done=0;cues.sort((a,b)=>a[0]-b[0])
 let path=m.path;m.path=t=>{while(done<cues.length&&t>=cues[done][0])cues[done++][1]();return path(t)}
 m.foot=(i,hips)=>feet[i](m.t,i,hips);m.then=()=>{while(done<cues.length)cues[done++][1]();then()};R.begin(m);return true}
const sound=(kind,n)=>()=>impactSound(kind,n,person)
const settle=(mode,l)=>{hero.mode=mode;hero.grip=l;hero.held_=0;hero.tired=false;vx=vy=vz=0}
// Both palms on the wall above a sill one stands on, one after the other
function palm(l,i){
 let p=R.standAt(l),W=into(l),S_=across(l),s=(i?1:-1)*.27,x=p.x+S_.x*s,z=p.z+S_.z*s,y=l.y+1.42,q=R.cut(x,z,W.x,W.z,.8,y)
 if(q)R.pin(i,x+W.x*q[0],y,z+W.z*q[0],W.x,W.z,'wall');else arms[i].pin=null}
// How far the feet are below the edge, and the body out from it, on the way up: the arms pull until the chin is over the
// edge, the weight comes over the hands and they push, and then a leg does the rest
const UP=[[0,-1.93],[.09,-1.97],[.4,-1.24],[.55,-.98],[.68,-.86],[.88,-.28],[1.04,0]],OUT=[[0,.36],[.3,.33],[.58,.24],[.8,.25],[1.04,.2]]
// On to a sill or a ledge that is only as deep as a foot, from a hang on it or from below. The hands stay on it all the
// while, the feet walk up the wall, one comes up between the hands and the other follows.
function mount(l){
 let p=R.standAt(l);if(!R.clear(p,.08))return false
 R.onCar(l);let low=clamp(hero.y-l.y,-1.95,-.2),t0=0;while(low>-1.9&&t0<.86&&curve(UP,t0)<low)t0+=.01 // already some way up
 let W=into(l),S_=across(l),x0=person.x-l.x,z0=person.z-l.z,y0=hero.y-l.y,slow=Math.max(1,.55/(1.04-t0)),held=arms.every(o=>o.pin?.kind==='lip')
 let at=t=>{let d=curve(OUT,t),s=-.05*bump(t,.45,.62,.8)+.05*bump(t,.7,.86,1.02);return[l.nx*d+S_.x*s,curve(UP,t),l.nz*d+S_.z*s]},was=at(t0)
 let m={T:(1.04-t0)*slow,dx:W.x,dz:W.z,grip:l,lean:.1,path(t){
  t=t/slow+t0;let q=at(t),k=1-smooth((t-t0)/.22);m.lean=.08+.3*bump(t,.36,.6,.95);m.elbow=bump(t,.34,.52,.8)
  m.nod=bump(t,.16,.48,.95)*clamp(-.8-pitch,-1,0);m.roll=.05*bump(t,.44,.62,.82)-.045*bump(t,.7,.86,1.04)
  return[l.x+q[0]+(x0-was[0])*k,l.y+q[1]+(y0-was[1])*k,l.z+q[2]+(z0-was[2])*k]}}
 let edge={on:'edge',n:l},loose={on:'loose',n:l},after=(...q)=>q.filter(k=>k[1]>t0).map(k=>[(k[0]-t0)*slow,(k[1]-t0)*slow,k[2]])
 let feet=[footOf(loose,after([.02,.16,against(l,0,l.y-1.5)],[.3,.42,against(l,0,l.y-.84)],[.72,.95,edge])),footOf(loose,after([.08,.22,against(l,1,l.y-1.22)],[.46,.7,edge]))]
 let cues=[[.04,sound('climb',2)],[.2,sound('climb',2)],[.42,sound('climb',3)],[.68,sound('run',3)],[.8,()=>palm(l,0)],[.93,()=>{palm(l,1);impactSound('run',2.5,person)}]].filter(q=>q[0]>t0).map(q=>[(q[0]-t0)*slow,q[1]])
 begin(m,feet,cues,()=>settle('perch',l))
 if(!held)R.edge(l)
 return true}
// Where the edge is that of a roof or anything else that rises from there: a place to stand a little way up it, or null
function slopeFrom(l,rise=.06){
 let x=l.x-l.nx*.3,z=l.z-l.nz*.3,y=onfoot.floor(x,z,l.y+.5)
 return y>l.y+rise&&onfoot.inBounds(x,z)&&onfoot.room(x,z,y+.45,y+1.5)&&onfoot.room(l.x,l.z,l.y+.45,l.y+1.5,.2)?{x,y,z}:null}
// From the feet on such an edge on to the slope, one foot after the other. A fall forward on to it, as on to a flat roof,
// would come down in front of the edge again.
function stepOn(l){
 let p=slopeFrom(l,.12);if(!p)return false
 let {x,z}=person,y=hero.y,W=into(l),S_=across(l),T_=.5
 let m={T:T_,dx:W.x,dz:W.z,grip:l,lean:.12,path(t){
  let k=smooth(t/T_);m.nod=0;m.lean=.12+.1*bump(t/T_,0,.5,1);return[x+(p.x-x)*k,y+(p.y-y)*smooth(t/T_*1.15),z+(p.z-z)*k]}}
 let tread=(i,on)=>{let s=(i?1:-1)*.1,X=p.x+S_.x*s+W.x*on,Z=p.z+S_.z*s+W.z*on;return{on:'floor',n:l,x:X,y:onfoot.floor(X,Z,p.y+.4),z:Z}},stood={on:'edge',n:l}
 begin(m,[footOf(stood,[[.02,.26,tread(0,.12)]]),footOf(stood,[[.24,.48,tread(1,-.05)]])],[[.02,()=>{for(let o of arms)o.pin=null}],[.24,sound('run',2.5)]],()=>{R.letGo(.2);hero.y=p.y;hero.grounded=true;vx=W.x*1.2;vz=W.z*1.2})
 return true}
// From the feet on a sill to an edge overhead: the knees bend, the arms swing up, and the hands take it at the top of the jump
function leap(l,from){
 let p=R.hangAt(l),rise=p.y-hero.y;if(rise<.25||!R.clear(p))return false
 R.onCar(l);let {x,z}=person,y=hero.y,crouch=.13,fly=.2+.17*rise,W=into(l)
 let m={T:crouch+fly,dx:W.x,dz:W.z,grip:l,lean:.05,path(t){
  let u=clamp((t-crouch)/fly,0,1),k=smooth(u),o=.07*sin(PI*u);if(t<.2)hero.dip=Math.max(hero.dip,.17*sin(PI*t/.2))
  m.nod=.12*bump(t,crouch,crouch+fly*.5,crouch+fly);return[x+(p.x-x)*k+l.nx*o,y+rise*(1-(1-u)**2),z+(p.z-z)*k+l.nz*o]}}
 let stood={on:'edge',n:from},feet=[0,1].map(i=>footOf(stood,[[crouch+.02*i,crouch+.12+.02*i,{on:'loose',n:l,back:.12+.1*i}],[crouch+fly*.62,crouch+fly,{on:'loose',n:l,back:-.05}]]))
 begin(m,feet,[[.08,()=>{for(let o of arms)o.pin=null}],[crouch,sound('jump',4)],[crouch+fly*.3,()=>R.edge(l)],[crouch+fly*.92,sound('run',4)]],()=>{settle('hang',l);hero.dip=Math.max(hero.dip,.07)})
 return true}

// ---- across to a drainpipe beside the sill or the ledge
const REACH=[.3,1.4] // metres to one side
// The pipe that Space goes to, and the place in front of it. (dx,dz) is the way the player looks, side the key held down: 1 for
// D, -1 for A. Nothing while they turn to the other side, or away from the wall. From a floor (n: into the wall is the way
// they look) only where it takes more than a step to get there, and a pipe that lies ahead.
function pipeBeside(n,dx,dz,side=0,stands=false){
 let W=into(n),S_=across(n),look=dx*S_.x+dz*S_.z,on=dx*W.x+dz*W.z,best=null;if(!stands&&on<-.35)return null
 for(let way of [1,-1]){
  if(side&&side!==way||!side&&look*way<-.6)continue
  for(let a=REACH[0];a<=REACH[1];a+=.18){
   let x=person.x+S_.x*way*a,z=person.z+S_.z*way*a,o=onfoot.pipeAt(x,z,hero.y,W.x,W.z,.75,-1);if(!o||o.tree)continue
   let q=R.side(o);if(!q)continue
   let {p}=q,u=p.x-person.x,v=p.z-person.z,to=(u*S_.x+v*S_.z)*way,far=hypot(u,v);if(to<REACH[0]||far>REACH[1]+.25||Math.abs(p.y-hero.y)>.6||q.o.nx*n.nx+q.o.nz*n.nz<.5)continue
   if(stands&&(onfoot.floor(p.x,p.z,hero.y+.1)>hero.y-1.2||(u*dx+v*dz)/far<(hypot(vx,vz)>3?.6:.2)))continue
   if([.35,.65].some(k=>R.deep(person.x+u*k+n.nx*.1,person.z+v*k+n.nz*.1,hero.y+.5,hero.y+1.6)>.12))continue // something between
   let cost=far-look*way*.8;if(!best||cost<best.cost)best={...q,way,far,cost,n};break}}
 return best}
// One hand and one foot go over to it first, then the weight, and the others follow
function cross(q){
 let {o,p,way,far,n}=q,{x,y}=hero,z=person.z,W=into(n),S_=across(n),low=hero.mode==='hang',near=way>0?1:0,late=1-near,T_=.5+.32*far
 let from=hero.grip||{x:x+W.x*.2,y,z:z+W.z*.2,nx:n.nx,nz:n.nz},pole={x:o.x,y:p.y,z:o.z,nx:o.nx,nz:o.nz}
 let step=(i,h)=>({on:'wall',n:pole,y:p.y+h,x:o.x+across(o).x*(i?.13:-.13),z:o.z+across(o).z*(i?.13:-.13)}),stood=low?{on:'loose',n:from}:{on:'edge',n:from}
 // the view turns towards it a little, to see the hand take hold
 let look=way*(-sin(yaw)*S_.x-cos(yaw)*S_.z),glance=clamp(.55-Math.asin(clamp(look,-1,1)),0,.45),turned=0
 let m={T:T_,dx:-o.nx,dz:-o.nz,lean:.12,path(t){
  let u=t/T_,k=smooth((u-.26)/.66),e=sin(PI*k),g=glance*bump(u,0,.3,.9);yaw-=way*(g-turned);turned=g;m.roll=-way*.09*bump(u,.05,.45,1);m.nod=0;m.lean=.12+.08*e
  return[x+(p.x-x)*k+n.nx*.1*e,y+(p.y-y)*k-.07*e,z+(p.z-z)*k+n.nz*.1*e]}}
 let feet=[];feet[near]=footOf(stood,[[T_*.16,T_*.42,step(near,.45)]]);feet[late]=footOf(stood,[[T_*.55,T_*.86,step(late,.16)]])
 let hand=(i,h)=>()=>{R.pole(o,i,p.y+h);impactSound('climb',3,person)}
 begin(m,feet,[[T_*.06,hand(near,1.62)],[T_*.5,hand(late,1.34)],[T_*.42,sound('climb',2)],[T_*.86,sound('climb',2)]],()=>{R.take(o);vy=0})
 return true}
// For the hint and the button on a phone: looked for a few times a second
let asked=-9,beside=null
function near(){
 let h=hero,busy=!walk||h.held||h.kicks||h.mode==='foot'&&(!h.grounded||h.slide||h.tuck||h.beam);if(h.mode!=='hang'&&h.mode!=='perch'&&h.mode!=='foot'||busy)return beside=null
 if(h.clock-asked<.2&&h.clock>=asked)return beside
 asked=h.clock;return beside=pipeFor()}
function pipeFor(side=0,way){
 let h=hero,[dx,dz]=way||[-sin(yaw),-cos(yaw)];if(h.mode==='perch'&&pitch>.5&&!side)return null // looking up they mean the next sill
 if(h.grip)return h.grip.beam||h.grip.corner?null:pipeBeside(h.grip,dx,dz,side)
 return h.mode!=='foot'||!h.grounded||h.y-footing(person.x,person.z)<1.2?null:ledged(dx,dz)}
// Standing on a ledge, a balcony or a roof: a pipe on the wall ahead or to one side, over the drop
function ledged(dx,dz){
 for(let a of [0,.8,-.8,1.5,-1.5]){let u=dx*cos(a)-dz*sin(a),v=dz*cos(a)+dx*sin(a),q=R.cut(person.x,person.z,u,v,1.1,hero.y+1.2);if(!q||-(q[1]*u+q[2]*v)<.8)continue
  let found=pipeBeside({x:person.x,y:hero.y,z:person.z,nx:q[1],nz:q[2]},dx,dz,0,true);if(found)return found}
 return null}

return {into,across,smooth,begin,footOf,mount,slopeFrom,stepOn,leap,near,go(side,way){let q=pipeFor(side,way);return !!q&&cross(q)},curve,bump}})()
