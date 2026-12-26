'use strict'
// The player on a Sixty60 bike. city/garage.js makes it the one they drive, like any other car, and asks here for what is
// different on two wheels: no seat, doors or steering wheel, a body that leans into the bend and puts a foot down when it
// stands, a stand to lean on, and a fall in a hard crash. How to get hold of one is unseat() in city/sixty60-life.js.
Object.assign(CITY.sixty60,(()=>{
const {shape,SEAT}=CITY.sixty60,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion()
const MOST=.8,STAND=.13,LIES=1.42,WIDE=.27 // how far it leans in a bend, on its stand and on its side, in radians, and how high its middle is then
const THROWN=6.5 // from a blow of so many m/s on they come off
const toward=(from,to,dt,k)=>from+(to-from)*(1-Math.exp(-dt*k)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
let last=null,lean=0,foot=0,down=false,coasted=false,was=0,pace=[0,0],blow=null

// what the bike has instead of a cabin, for spec() in city/garage.js. The space of the driver is that of the bike
function saddle(){
 let [W,L]=shape.half,t=.25,wheel=new T.Group() // there is no steering wheel: the handlebars are part of the model
 return {bike:true,track:t,points:shape.axles.flatMap(z=>[-t,t].map(x=>({x,z}))),boom:-1.5,rise:.12,front:[0,1.3,-.62],back:[0,1.7,1.1],
  hull:{side:W-.1,long:L-.04,floor:.2,bonnet:1,roof:1.4,cab:[-.2,.9]},shade:new T.Matrix4().makeScale(W*.7/.89,L/1.96,1),
  off:[0,0,0],seat:V(0,1.66,.02),trim:new T.Group(),wheel,tilt,pose,hurl}}

// Once a frame, before it is drawn. More than 0 is to the left, where the stand is
function tilt(dt,mine){
 let {body}=ours
 if(last!==mine){last=mine;lean=walk?STAND:0;foot=0;down=coasted=false;was=a;blow=null}
 if(dt){
  let rolling=!!CITY.bail?.rolling,want=STAND
  if(!walk){let turn=Math.atan2(sin(a-was),cos(a-was))/dt;down=coasted=false;foot=clamp(foot+(measured<.7?dt/.3:-dt/.25),0,1);want=clamp(v*turn/9.81,-MOST,MOST)+.06*foot;pace=[carVX,carVZ]}
  else{foot=0;if(rolling){coasted=true;if(Math.abs(v)<4)down=true;want=0}else if(coasted)down=true // nobody has put the stand out
   if(down)want=LIES}
  lean=toward(lean,want,dt,down?6:walk?8:7);was=a}
 // it stands upright on a street that slopes to one side
 body.rotation.z=lean-(down?0:ride.lean);body.position.y=down?WIDE*Math.abs(sin(lean)):0}

// ---------------------------------------------------------------- the player on it, for city/hero-look.js, in the space of the bike
const it={q:Array.from({length:15},()=>V()),lies:[Q(),Q()],hands:[0,1].map(()=>({at:V(),turn:Q(),fingers:Array.from({length:5},()=>[0,1,2].map(()=>V()))})),head:Q()}
const X=V(),Y=V(),F=V(),M=new T.Matrix4(),e=new T.Euler(0,0,0,'YXZ'),AROUND=Q().setFromAxisAngle(V(0,1,0),PI)
const BAR=[[.27,1.06,-.4],[.4,1.043,-.33]] // the right grip of the model, from the inside to its end
function pose(){
 let {q}=it,[hx,hy,hz]=SEAT.hip,k=smooth(foot),fast=clamp(measured/26,0,1),bow=.24+.16*fast
 q[0].set(hx,hy+.03,hz);q[1].set(0,.4996*cos(bow),-.4996*sin(bow)).add(q[0]);q[2].copy(q[1]).y+=.25
 for(let i of [0,1]){ // 0 the right side, 1 the left
  let s=i?-1:1,j=i?6:3,t=i?k:0,[x,y,z]=SEAT.foot
  q[j].set(s*.11,q[0].y,hz);q[j+2].set(s*(x+.13*t),y+.09-(y-.02)*t,z+.03-.1*t);q[j+1].set(s*(.24+.08*t),.85,-.4)
  F.set(s*.12,-.04,-1).normalize();X.set(0,1,0).cross(F).normalize();it.lies[1-i].setFromRotationMatrix(M.makeBasis(X,Y.crossVectors(F,X),F))
  j=i?12:9;q[j].set(s*.19,q[1].y-.03,q[1].z)
  let h=it.hands[1-i],[b,c]=BAR;X.set(-(c[0]-b[0]),-s*(c[1]-b[1]),-s*(c[2]-b[2])).normalize() // along the grip, to the left
  F.set(0,-.3,-1);F.addScaledVector(X,-F.dot(X)).normalize();Y.crossVectors(F,X)
  h.turn.setFromRotationMatrix(M.makeBasis(X,Y,F));h.at.set(0,.03,-.1).applyQuaternion(h.turn);h.at.x+=s*(b[0]+c[0])/2;h.at.y+=(b[1]+c[1])/2;h.at.z+=(b[2]+c[2])/2;CITY.heroLook.fingers(h,1-i,0)
  q[j+2].copy(h.at);q[j+1].copy(q[j]).lerp(h.at,.5);q[j+1].x+=s*.16;q[j+1].y-=.12;q[j+1].z+=.05}
 // the eyes stay nearly level and look into the bend
 it.head.setFromEuler(e.set(-.04,clamp(steer*1.4,-.5,.5),-lean*.55)).multiply(AROUND)
 return it}

// ---------------------------------------------------------------- off it in a crash
const struck=power=>{if(!walk&&power>THROWN)blow=pace.slice()} // from city/crash.js, in the middle of a step of the physics
// before the next step: over the handlebars, or down beside it with a wall ahead
function hurl(){
 let q=blow;blow=null;if(!q||walk)return
 let go=hypot(...q),ux=go>.5?q[0]/go:-sin(a),uz=go>.5?q[1]/go:-cos(a),{hero}=onfoot,at=[pos.x,pos.z],up=1.05,free=clearPath(pos.x,pos.z,pos.x+ux*3,pos.z+uz*3,.25)===1,V9=[ux*go*.7,2.4,uz*go*.7]
 if(!free){
  let side=0;as(ride.y,()=>{for(let s of [-.95,.95]){let x=pos.x+s*cos(a)+.3*sin(a),z=pos.z-s*sin(a)+.3*cos(a);if(onfoot.inBounds(x,z)&&freeWalk(x,z)&&clearPath(pos.x,pos.z,x,z,.16)===1){side=s;at=[x,z];break}}})
  if(!side)return // walls all round, so they stay on
  up=.6;ux=side*cos(a)*.8+sin(a)*.6;uz=-side*sin(a)*.8+cos(a)*.6;V9=[ux*Math.min(5,go*.35),1.6,uz*Math.min(5,go*.35)]}
 CITY.board?.stop();stopHorn();jumpLatch=!!keys[' '];stride=gait=0;onfoot.clearCheckpoint();person.set(at[0],0,at[1]);hero.y=ride.y+up;walk=true;yaw=followYaw=travel=a;pitch=-.12;zoom=1;orbit=intro=boost=slip=sideways=0;lastTrack=null
 as(hero.y,()=>onfoot.arrive());hero.y=ride.y+up;CITY.bail.thrown(ux,uz,...V9);v=measured=steer=steeringVelocity=0;down=true}
return {saddle,struck,get fell(){return down}}})())
