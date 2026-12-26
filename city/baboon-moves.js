'use strict'
// ---------------------------------------------------------------- how a baboon moves
// Each pose says where it wants the back, the head and the four hands to be, at a given time since it began. The baboon eases
// towards that (`quick`: how fast), so that poses run into each other. On top of it come the stride, the look of the head, the
// swing of the tail and the give of the legs after a jump. `hold` says which hands and feet carry weight: these stay
// where they stand in the world and take real steps, the others go where the pose puts them.
//
// Measures are those of a big male standing at the origin: x to its left, y up, z the way it faces, in metres and radians.
CITY.baboonMoves=!CITY.baboonBody?null:(()=>{
const {V,N,LIMB,STAND,A,M,ramp,mix,gait,stride,planted}=CITY.baboonBody
const back_=(c,p,l,b,h,n)=>{c[N.pitch]=p;c[N.loinP]=l;c[N.backP]=b;c[N.chestP]=h;c[N.neckP]=n}
// i: 0 left hand, 1 right hand, 2 left foot, 3 right foot; x is measured outwards from the middle
const at=(c,i,x,y,z,pitch=0,turn=0,roll=0,grip=0,out=0)=>{let o=LIMB+i*8;c[o]=i%2?-x:x;c[o+1]=y;c[o+2]=z;c[o+3]=pitch;c[o+4]=turn;c[o+5]=roll;c[o+6]=grip;c[o+7]=out}
const hold=(b,l,r,f,g=f)=>{let h=b.holds;h[0]=l;h[1]=r;h[2]=f;h[3]=g}
const wave=(b,often,k=0)=>sin(b.clock*often*2*PI+b.seed*7+k)
// a line through points in time: [[t,v],...]
const along=(t,...k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return mix(k[i-1][1],k[i][1],ramp(k[i-1][0],k[i][0],t));return k.at(-1)[1]}
function sitting(b,c){ // on its bottom, the knees up in front of it
 c[N.y]=.195;c[N.z]=-.17;back_(c,-1.13,0,.13,.2,.12);hold(b,0,0,0)
 at(c,2,.15,.03,.12,-.2,.3,0,0,.5);at(c,3,.15,.03,.1,-.2,.3,0,0,.5);c[N.lift]=.42;c[N.bend]=.12;c[N.curl]=-.1;c[N.sway]=.5*Math.sign(b.seed-4.5)}
function upright(b,c){ // on its hind legs
 c[N.y]=.555;c[N.z]=-.255;back_(c,-.92,-.12,-.05,.08,.05);hold(b,0,0,1);c[N.lift]=-.1;c[N.bend]=1.1;c[N.curl]=.3
 at(c,0,.2,.62,.2,.35,0,0,.3,.3);at(c,1,.2,.62,.2,.35,0,0,.3,.3)}

const POSES={
 stand(b,c){hold(b,1,1,1);c[N.x]=.012*wave(b,.07);c[N.headP]=.06+.05*wave(b,.05);c[N.sway]=.18*wave(b,.11)},
 walk(b,c){hold(b,1,1,1);c[N.headP]=.1;c[N.sway]=.12*wave(b,.5);b.quick=7},
 run(b,c){hold(b,1,1,1);c[N.headP]=.12;c[N.neckP]=.18;c[N.y]=.545;b.quick=10},
 // it stops dead: hands braced in front, the bottom low
 brake(b,c){hold(b,1,1,1);c[N.y]=.44;c[N.z]=-.33;back_(c,-.2,.12,.1,0,-.1);c[N.lift]=.8;b.low=1;b.quick=13},
 sit(b,c){sitting(b,c);let k=b.seed%1
  if(k<.45){at(c,0,.15,.31,.27,.85,-.2,0,.4,.1);at(c,1,.15,.32,.25,.85,-.2,0,.4,.1)} // arms over the knees
  else if(k<.8){c[N.chestP]=.42;c[N.backP]=.28;at(c,0,.05,.036,.27,.1,0,0,0,.2);at(c,1,.06,.036,.24,.1,0,0,0,.2)} // hands on the ground between the feet
  else{at(c,0,.15,.31,.27,.85,-.2,0,.4,.1);at(c,1,.09,.2,.18,.5,0,0,.5,.2)}
  c[N.loinP]+=.012*wave(b,.28);c[N.headP]=.1+.06*wave(b,.06);b.quick=5},
 // it picks something up and puts it in its mouth, and chews
 eat(b,c,t){sitting(b,c);c[N.chestP]=.34;c[N.backP]=.2;let u=t%3.4,m=b.mouth,s=b.seed%1<.5?1:0,g=s?-1:1
  let up=along(u,[0,0],[.7,0],[1.1,1],[1.5,1],[1.9,0]),pick=along(u,[0,0],[.35,1],[.75,1],[1,0])
  at(c,s,mix(mix(.08,.1,pick),g*m.x+.01,up),mix(mix(.27,.07,pick),m.y-.03,up),mix(mix(.27,.34,pick),m.z+.03,up),mix(.5,-.7,up),mix(0,-.5,up),0,.9,.3)
  at(c,1-s,.12,.3,.25,.7,-.3,0,.5,.25);c[N.headP]=mix(.55,.16,Math.max(up,ramp(2,2.4,u)))+.1*pick
  c[N.jaw]=up>.6?.28*(1-ramp(1.25,1.45,u)):u>1.45||u<.5?.07+.07*wave(b,2.6):0;b.quick=9},
 // on three legs, nose to the ground, one hand busy
 forage(b,c,t){let u=t%2.6,s=Math.floor(t/2.6)%2,m=b.mouth;hold(b,s?1:0,s?0:1,1);back_(c,.13,.04,.06,.12,.42);c[N.y]=.555;c[N.headP]=.75
  let up=along(u,[0,0],[1.1,0],[1.5,1],[1.8,1],[2.2,0]),dig=u<1.1?.03*sin(u*22):0
  at(c,s,mix(.02,(s?-1:1)*m.x,up),mix(.04+Math.max(0,dig),m.y-.04,up),mix(.46+dig,m.z+.02,up),mix(.1,-.6,up),0,0,mix(.5,.9,up),.2)
  c[N.headP]=mix(.82,.42,up);c[N.neckP]=mix(.45,.15,up);c[N.jaw]=up>.7?.25:.06+.06*wave(b,2.7);b.quick=8},
 // through the hair of another, hand over hand, with its face close to it
 groom(b,c,t){sitting(b,c);c[N.chestP]=.36;c[N.backP]=.2;c[N.headP]=.62+.05*wave(b,.4);let w=t*2*PI*1.35
  at(c,0,.07+.02*sin(w),.44+.03*sin(w*.5),.36+.02*cos(w),.1,-.4,0,.5+.35*sin(w*2),.3);at(c,1,.06+.02*sin(w+2.6),.42+.03*cos(w*.5),.37+.02*cos(w+2.6),.1,-.4,0,.5+.35*sin(w*2+2),.3)
  c[N.jaw]=Math.max(0,wave(b,3))*.07;c[N.brow]=.5+.5*wave(b,.7);b.quick=9},
 // and whoever is being groomed lets it all hang
 enjoy(b,c){sitting(b,c);c[N.chestP]=.42;c[N.backP]=.3;c[N.neckP]=.4;c[N.headP]=.72+.04*wave(b,.2);c[N.headY]=.25;at(c,0,.12,.036,.2,.1,0,0,0,.35);at(c,1,.13,.036,.17,.1,0,0,0,.35);b.quick=3.5},
 scratch(b,c,t){sitting(b,c);let s=b.seed%1<.5?0:1,g=s?-1:1,u=sin(t*2*PI*6.5);c[N.roll]=g*.12;c[N.chestR]=g*.14;c[N.chestY]=-g*.18;c[N.headR]=-g*.22;c[N.headP]=.3;c[N.headY]=g*.3
  at(c,s,.19,.31+.035*u,.03,1.3,-1.1,0,.7+.3*u,1.6);at(c,1-s,.12,.036,.24,.1,0,0,0,.2);b.quick=12},
 lie(b,c){c[N.y]=.13;c[N.z]=-.25;c[N.roll]=1.2;back_(c,0,.1,.1,.05,-.1);hold(b,0,0,0);c[N.headR]=.5;c[N.headP]=.15;at(c,0,.34,.05,.3,.4,0,1.2,.2);at(c,1,-.3,.05,.2,.4,0,-1.2,.2);at(c,2,.38,.05,-.2,.6,0,1.2);at(c,3,-.4,.05,-.32,.6,0,-1.2);c[N.lift]=-.3;c[N.bend]=.2;b.quick=3},
 // the mouth wide open, all teeth out, the lids pale: the last warning
 yawn(b,c,t){hold(b,1,1,1);let k=along(t,[0,0],[.45,1],[1.15,1],[1.6,0]);back_(c,-.05,-.04,-.05,-.1*k,-.35*k);c[N.headP]=.05-.62*k;c[N.headR]=.1*k;c[N.jaw]=1.02*k;c[N.brow]=1.3*k;b.quick=11},
 // low in front, staring, the brows going up and down
 glare(b,c,t){hold(b,1,1,1);let nod=ramp(.2,.9,.5+.5*sin(t*2*PI*1.6));back_(c,.14,.02,.05,.06,-.1);c[N.y]=.53;c[N.headP]=-.04+.1*nod;c[N.brow]=t*2.4%1<.45?1.5:-.4;c[N.jaw]=.1;c[N.lift]=.75;b.low=.6;b.quick=11},
 // a hop and both... one hand hits the ground
 slap(b,c,t){let u=t%.62,s=Math.floor(t/.62)%2;hold(b,s?1:0,s?0:1,1);let up=along(u,[0,0],[.2,1],[.3,0]);back_(c,.12-.16*up,0,.03,.05,-.08);c[N.y]=.53;at(c,s,.15,.035+.3*up,.33+.05*up,-.4*up+.1,0,0,-.3*up);c[N.headP]=.02;c[N.brow]=1;c[N.jaw]=.3+.2*up;c[N.lift]=.8;b.low=.6;b.quick=20},
 rear(b,c){upright(b,c);c[N.headP]=.02;b.quick=9},
 // on its hind legs, one arm after the other coming round from the side
 swipe(b,c,t){upright(b,c);let u=t%.36/.36,s=Math.floor(t/.36)%2,g=s?-1:1,k=ramp(.25,.8,u),wind=1-ramp(0,.4,u)
  c[N.chestY]=g*mix(-.4,.45,k);c[N.backY]=c[N.chestY]*.6;c[N.chestP]=.25;at(c,s,mix(.42,-.08,k),mix(1.02,.72,k),mix(.05,.56,ramp(.2,.6,u))-.12*ramp(.8,1,u),mix(-.4,.7,k),-.4,0,mix(-.5,.8,k),mix(1.2,.6,k));at(c,1-s,.24,.85,.12,-.2,0,0,.3,1)
  c[N.headP]=.05;c[N.jaw]=.45;c[N.brow]=-.8;b.quick=22},
 // the stone: down for it, up on its hind legs with the arm back, and over the shoulder
 pick(b,c,t){hold(b,1,0,1);let d=along(t,[0,0],[.18,1],[.34,1],[.5,.5]);back_(c,.2*d,.05,.08,.12*d,.25*d);c[N.y]=.55-.04*d;at(c,1,.13,mix(.3,.045,d),.42,.1,0,0,mix(-.2,.9,ramp(.15,.3,t)),.2);c[N.headP]=.1+.45*d;b.quick=16},
 hurl(b,c,t){upright(b,c);let w=along(t,[0,0],[.3,1],[.36,1],[.52,0]),k=ramp(.33,.5,t),end=ramp(.5,.8,t)
  c[N.chestY]=mix(-.5*w,.6,k)*(1-end);c[N.backY]=c[N.chestY]*.7;c[N.loinY]=c[N.chestY]*.3;c[N.chestP]=.08+.45*k*(1-end*.6);c[N.backP]=.05+.2*k;c[N.pitch]=-.98+.16*k;c[N.y]=.565
  at(c,1,mix(mix(.2,.27,w),-.1,k),mix(mix(.75,1.2,w),mix(1.32,.68,ramp(.46,.62,t)),k),mix(mix(.2,-.3,w),mix(.38,.5,ramp(.44,.56,t)),k),mix(-.5*w,.8,k),0,0,mix(.95,-.3,ramp(.4,.44,t)),mix(1.3,.7,k))
  at(c,0,mix(.2,.22,w),mix(mix(.8,1.12,w),.7,k),mix(.25,.42*w+.1,1-k),-.3,0,0,.1,.8);c[N.headP]=.02;c[N.headY]=-.4*c[N.chestY];c[N.jaw]=.35;c[N.brow]=-.7;b.quick=26},
 // gathering itself for a jump, and in the air
 crouch(b,c){hold(b,1,1,1);c[N.y]=.4;c[N.z]=-.33;back_(c,-.06,.2,.2,.02,-.2);c[N.headP]=-.08;c[N.lift]=.7;b.low=1;b.quick=20},
 leap(b,c,t){hold(b,0,0,0);let r=ramp(.02,.16,t),l=b.landing||0;c[N.y]=.55;back_(c,-.2+.25*l,-.16+.4*l,-.14+.3*l,-.08,-.12);c[N.headP]=-.06
  at(c,0,.15,mix(.35,.62-.35*l,r),mix(.45,.78-.15*l,r),-.7,0,0,-.35,.2);at(c,1,.15,mix(.35,.6-.35*l,r),mix(.45,.8-.15*l,r),-.7,0,0,-.35,.2)
  at(c,2,.12,mix(.1,.34,r),mix(-.55,-.82+.75*l,r),.9-1.1*l);at(c,3,.13,mix(.1,.32,r),mix(-.5,-.78+.75*l,r),.9-1.1*l);c[N.lift]=.2;c[N.bend]=.5;c[N.jaw]=b.wild?.55:.05;c[N.brow]=-.5;b.quick=18},
 fall(b,c,t){hold(b,0,0,0);let w=t*15;c[N.y]=.5;back_(c,.1*sin(w*.6),-.1,-.05,0,-.1);at(c,0,.26,.24+.1*sin(w),.36+.1*cos(w),-.3);at(c,1,.26,.24+.1*sin(w+2),.36+.1*cos(w+2),-.3);at(c,2,.2,.16+.09*sin(w+1),-.3+.12*cos(w+1),.3);at(c,3,.2,.16+.09*sin(w+4),-.3+.12*cos(w+4),.3);c[N.lift]=.9;c[N.bend]=.6;b.quick=12},
 // up a wall or a tree: flat against it, elbows and knees out
 climb(b,c){hold(b,1,1,1);c[N.y]=.36;c[N.z]=-.3;back_(c,-.06,.02,.04,.04,-.35);c[N.headP]=-.35;c[N.lift]=-.4;c[N.bend]=.35;c[N.curl]=.2
  for(let i=0;i<4;i++)c[LIMB+i*8+7]=i<2?.9:1.1;b.quick=13},
 // clinging to somebody, biting and shaking
 cling(b,c,t){hold(b,0,0,0);let w=t*2*PI,s=sin(w*4.6),n=sin(w*2.3+1);c[N.y]=.3+.02*n;c[N.x]=.03*s;c[N.z]=-.27;back_(c,-.15+.12*n,.12,.14,.1,-.05);c[N.yaw]=.14*s;c[N.chestY]=-.2*s;c[N.roll]=.1*n
  at(c,0,.17,.1,.3+.03*n,-.5,.2,0,.8,.7);at(c,1,.17,.1,.27-.03*n,-.5,.2,0,.8,.7);at(c,2,.15,.07,-.22+.03*s,-.1,0,0,.6,.9);at(c,3,.15,.07,-.26-.03*s,-.1,0,0,.6,.9)
  c[N.headP]=.3+.12*n;c[N.headY]=.45*sin(w*5.2);c[N.headR]=.2*s;c[N.jaw]=.28+.3*sin(w*4.1);c[N.brow]=-1;c[N.lift]=.7;c[N.bend]=.8;b.quick=22},
 // a snap at whatever is in front of its nose, from all fours
 bite(b,c,t){hold(b,1,1,1);let g=along(t,[0,0],[.12,1],[.32,1],[.5,0]);back_(c,-.04,-.08*g,-.08*g,-.1*g,-.25*g);c[N.z]=-.29+.12*g;c[N.y]=.55;c[N.headP]=-.12*g;c[N.headY]=g*.4*sin(t*34);c[N.jaw]=along(t,[0,0],[.1,.95],[.17,.1],[.3,.2],[.5,0]);c[N.brow]=-1;c[N.lift]=.8;b.low=.5;b.quick=26},
 flinch(b,c,t){hold(b,1,1,1);let k=along(t,[0,0],[.07,1],[.45,0]);back_(c,-.12*k,.2*k,.25*k,.2*k,-.2*k);c[N.y]=.57-.1*k;c[N.z]=-.29-.08*k;c[N.headP]=-.2*k;c[N.headY]=.7*k*(b.hurtFrom||1);c[N.jaw]=.7*k;c[N.brow]=k;b.quick=22},
 // thrown through the air: everything flies about
 flail(b,c,t){hold(b,0,0,0);let w=t*11;c[N.y]=.4;back_(c,.3*sin(w*.5),.25,.2*sin(w*.7),.2,.3*sin(w));at(c,0,.3,.3+.2*sin(w),.3,.4);at(c,1,.32,.25+.2*sin(w+2),.25,.4);at(c,2,.26,.12+.15*sin(w+1),-.35,.5);at(c,3,.24,.16+.15*sin(w+3),-.4,.5);c[N.headP]=.5*sin(w*.8);c[N.jaw]=.4;c[N.lift]=.6*sin(w);b.quick=16},
 // out cold on its side
 out(b,c){hold(b,0,0,0);c[N.y]=.125;c[N.z]=-.24;c[N.roll]=1.42;back_(c,0,.14,.16,.1,.2);c[N.headR]=1.25;c[N.headP]=.2;c[N.headY]=.15;c[N.jaw]=.16
  at(c,0,.4,.07,.33,.8,0,1.4,.3);at(c,1,-.36,.05,.2,.8,0,-1.4,.3);at(c,2,.42,.07,-.16,1,0,1.4,.2);at(c,3,-.44,.05,-.34,1,0,-1.4,.2);c[N.lift]=-.45;c[N.bend]=.15;c[N.curl]=.1;c[N.sway]=.5;b.quick=7},
 // on the back of its mother, or holding on under her
 ride(b,c){hold(b,0,0,0);c[N.y]=.24;c[N.z]=-.27;back_(c,-.12,.05,.05,-.05,-.25);c[N.headP]=-.12+.08*wave(b,.13);c[N.headY]=.5*wave(b,.09);at(c,0,.2,.0,.2,.2,.3,0,.7,.8);at(c,1,.2,.0,.17,.2,.3,0,.7,.8);at(c,2,.24,-.05,-.12,.2,.5,0,.7,1);at(c,3,.24,-.05,-.16,.2,.5,0,.7,1);c[N.lift]=-.2;c[N.bend]=.9;b.quick=6}}

// ---------------------------------------------------------------- one step in time
const q=new T.Quaternion,p=new V,e=new T.Euler(0,0,0,'YXZ')
const turnTo=d=>Math.atan2(sin(d),cos(d))
function look(b,c,dt){ // the head follows whatever it watches, and the back helps when it is far round
 let y=c[N.headY],x=c[N.headP]
 if(b.look){p.copy(b.look).sub(b.at).applyQuaternion(q.copy(b.q).invert()).multiplyScalar(1/b.size);let o=b.eyes,dx=p.x-o.x,dy=p.y-o.y,dz=p.z-o.z,far=hypot(dx,dz);y=clamp(Math.atan2(dx,dz),-1.35,1.35);x=clamp(-Math.atan2(dy,far),-.95,.85)}
 let k=1-Math.exp(-dt*(b.wild?13:6)),w=b.watch=(b.watch||0)+((b.look?1:0)-(b.watch||0))*Math.min(1,dt*6)
 b.headY=(b.headY||0)+(y-(b.headY||0))*k;b.headP=(b.headP||0)+(x-(b.headP||0))*k
 c[N.headY]=mix(c[N.headY],b.headY,w);c[N.headP]=mix(c[N.headP],b.headP,w);if(w>0){c[N.chestY]+=w*.16*b.headY;c[N.backY]+=w*.1*b.headY;c[N.neckY]+=w*.25*b.headY}}
function step(b,dt){
 let c=b.c,want=b.want,base=b.base||=Float32Array.from(STAND);b.holds||=[1,1,1,1];b.carry||=[1,1,1,1];b.mouth||=new V(0,.6,.6);b.eyes||=new V(0,.8,.5);b.clock=(b.clock||0)+dt;b.t+=dt
 want.set(STAND);b.quick=8;b.low=0;POSES[b.pose](b,want,b.t)
 let k=1-Math.exp(-dt*b.quick*(b.hurry||1));for(let i=0;i<want.length;i++)base[i]+=(want[i]-base[i])*k
 gait(b,dt);c.set(base)
 let k4=1-Math.exp(-dt*Math.max(9,b.quick)),load=0
 for(let i=0;i<4;i++){let h=b.carry[i]+=(b.holds[i]-b.carry[i])*k4;load+=h/4;if(b.holds[i]<.5&&h<.6)loose(b,c,i)}
 stride(b,c,load)
 for(let i=0;i<4;i++)if(b.carry[i]>.01)planted(b,c,i,b.carry[i])
 look(b,c,dt)
 // the legs give when it lands, and the tail comes after
 b.sinking+=(-b.sink*190-b.sinking*17)*dt;b.sink=clamp(b.sink+b.sinking*dt,-.05,.26)
 let turn=turnTo((b.r||0)-(b.wasR??b.r??0))/Math.max(dt,1e-3);b.wasR=b.r||0;let j=1-Math.exp(-dt*7);b.lagY+=(clamp(-turn*.13,-1.1,1.1)-b.lagY)*j;b.lagP+=(clamp((b.vel.y||0)*-.1*(b.climbing?0:1)-(b.sinking||0)*.25,-.7,.7)-b.lagP)*j}
// a hand or foot that carries nothing is kept track of, so that it can take a step from where it is
function loose(b,c,i){let l=b.limbs[i],o=LIMB+i*8;l.p.set(c[o],c[o+1]-(i<2?.033:.028),c[o+2]).multiplyScalar(b.size).applyQuaternion(b.q).add(b.at);l.from.copy(l.p);l.to.copy(l.p);l.swing=false}
// after solve(): where the mouth, the eyes and the right hand have got to, in the measures of the pose
function feel(b){b.mouth.set(0,-.065,.165).applyMatrix4(M[5]).add(A[5]);b.eyes.set(0,.035,.1).applyMatrix4(M[5]).add(A[5])}
const palm=(b,s,out)=>out.set(0,-.045,.035).applyMatrix4(M[CITY.baboonBody.B.hand+s*9]).add(A[CITY.baboonBody.B.hand+s*9]).multiplyScalar(b.size).applyQuaternion(b.q).add(b.at)
const pose=(b,name,again)=>{if(b.pose!==name||again){b.pose=name;b.t=0}}
return {POSES,step,feel,palm,pose,turnTo}
})()
