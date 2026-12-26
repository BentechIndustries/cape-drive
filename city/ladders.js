// Up and down a ladder, rung by rung. The hands grip the rungs in turn and the feet stand on them: a hand and the foot of the
// other side go together, past the rung that the other two are on, so that there are always a hand and a foot that hold.
// A ladder is a hold like a drainpipe (addHold in index.html) with .ladder={y,step,n,w}: the height of its lowest rung, the
// metres from one to the next, how many there are, and how far each rail is from the middle. lean: metres into the wall
// for each metre up, where it stands at a slant. index.html calls step() while the player is on one, foot() for each foot
// and hands() for both hands.
CITY.ladders=(()=>{
const {hero,arms,reach:R}=onfoot,{sin,cos,PI}=Math,{into,across,smooth,curve,bump}=CITY.climbing,V3=T.Vector3
const UP=1.3,FAST=1.8,DOWN=1.5,SLIDE=5.5 // metres a second
const LOW=.1 // a foot goes on to the next rung when the one it is on is no higher than this above the body's lowest point
const OVER=.52 // so far below the floor at the top the first foot goes over on to it
const HANDS=.14,FEET=.1,ANKLE=.093,BAR=.0175 // from the middle, the ankle above the sole, and half a rung
let L=null // the climb under way: {o, q, k, arms, feet, top, floor, sway, ...}

// ---------------------------------------------------------------- where the ladder is
const slant=o=>o.ladder.lean||0
const line=(o,y)=>{let a=o.off-slant(o)*(y-o.ladder.y);return[o.x+o.nx*a,o.z+o.nz*a]} // the middle of it at a height
const body=(o,y)=>{let s=slant(o),[x,z]=line(o,y+(s?.75:.9)),d=s?.3:R.arm;return[x+o.nx*d,z+o.nz*d]} // with the feet at this height. One bends over a ladder at a slant
const rung=(q,k)=>q.y+k*q.step
const groundOf=o=>{let q=o.ladder,[x,z]=line(o,q.y),g=onfoot.floor(x+o.nx*.3,z+o.nz*.3,q.y+.05);return g>q.y-q.step-.3?g:null} // what it stands on, if anything
const lowest=(q,y,floor)=>{let k=Math.ceil((y+LOW-q.y)/q.step);return k<=0&&floor!==null&&y-floor<.15?-1:k} // the rung for the lower foot. -1: the ground
const span=q=>Math.round((1.2-.35*(q.lean||0))/q.step) // so many rungs from a foot to the hand that goes with it
// The floor it leads to: straight on, or to one side. {x,y,z} is its edge and (dx,dz) the way on to it. to: where one stands,
// or null at the top of a wall, which has to be got over
function topOf(o){
 if(o.ladder.top)return o.ladder.top
 let W=into(o),S_=across(o),[x,z]=line(o,o.y1),wall=null
 for(let [dx,dz] of [[W.x,W.z],[S_.x,S_.z],[-S_.x,-S_.z]])for(let d=.06;d<1;d+=.06){
  let X=x+dx*d,Z=z+dz*d,g=onfoot.floor(X,Z,o.y1+.45);if(g<o.y1-.6)continue
  let u=X+dx*.34,v=Z+dz*.34,y=onfoot.floor(u,v,g+.45),edge={x:X-dx*.05,y:g,z:Z-dz*.05,dx,dz,nx:-dx,nz:-dz,to:[u,y,v]}
  if(Math.abs(y-g)<.15&&onfoot.room(u,v,y+.45,y+1.6))return o.ladder.top=edge
  if(dx===W.x&&g>o.y1-.2)wall??={...edge,to:null}}
 return wall}
// The one in front of somebody, in reach of the hands. It comes before any edge that could be climbed there
function near(x,z,y,dx,dz,far=.95){
 let best=null
 for(let o of holdsNear(x,z,3)){if(!o.ladder||y+1.75<o.y0||y+.6>o.y1||-(dx*o.nx+dz*o.nz)<.5)continue
  let [u,v]=line(o,Math.max(o.ladder.y,y+(slant(o)?.3:.9))),d=hypot(u-x,v-z);if(d>far||!o.free&&(x-u)*o.nx+(z-v)*o.nz<0||d>.2&&((u-x)*dx+(v-z)*dz)/d<.5)continue
  best=o;far=d}
 return best}
// The one somebody walks straight into, from further off the faster they go. One that starts higher up than that takes a
// jump. The W that has brought them down a ladder does not take them up it again. f: above 0 while they walk forward
let brought=false
const atFeet=(o,y)=>!!o&&o.ladder.y-y<1
function met(x,z,y,dx,dz,f,go){
 if(!(f>0)){brought=false;return null}
 let o=brought?null:near(x,z,y,dx,dz,.65+go*.05);return atFeet(o,y)&&dx*o.nx+dz*o.nz<-.8&&Math.abs((x-o.x)*o.nz-(z-o.z)*o.nx)<.3?o:null}
// Where the body goes when the hands take hold of it, or null without room for it. See placeOn in index.html
function spot(o){
 let low=o.y0-.9,g=groundOf(o),y=Math.max(clamp(hero.y,low,Math.max(low,o.y1-1.6)),(g??-1e9)+.02),[x,z]=body(o,y)
 return onfoot.inBounds(x,z)&&R.deep(x,z,y+(slant(o)?.95:.25),y+1.78)<=0?{x,y,z}:null}

// ---------------------------------------------------------------- what each hand and foot is on
// {on:'rung',k}, {on:'top'}: the edge of the floor above, {on:'ground'}, {on:'rail'}: down along it, {on:'loose'}, or {on:'was'}: where it was
function grip(i,p){
 let {o,W,S}=L,s=i?1:-1;if(p.on==='was')return p
 if(p.on==='top'){let t=L.top,a=s*.23;return{x:t.x-t.dz*a,y:t.y,z:t.z+t.dx*a,dx:t.dx,dz:t.dz,kind:'ledge'}}
 let rail=p.on==='rail',y=rail?hero.y+(i?1.42:1.2):rung(L.q,p.k),[x,z]=line(o,y),a=s*(rail?L.q.w:HANDS);return{x:x+S.x*a,y,z:z+S.z*a,dx:W.x,dz:W.z,kind:rail?'rail':'rung'}}
const mix=(...p)=>{let o=new V3();for(let k=0;k<p.length;k+=2)o.addScaledVector(p[k],p[k+1]);return o},U=new V3(0,1,0)
function stand(i,p,hips=onfoot.body.q[0]){
 let {o,W,S}=L,s=i?1:-1,turn=new T.Quaternion();if(p.on==='was')return{at:p.at.clone(),turn:p.turn.clone(),knee:p.knee.clone()}
 if(p.on==='loose')return{at:mix(hips,1,U,-.76+.05*i,W,.1-.12*i,S,s*.1),turn:R.face(turn,mix(W,.7,U,-.7),mix(W,.7,U,.7)),knee:mix(W,1,S,s*.1)}
 if(p.on==='ground'){let [x,z]=line(o,L.q.y);return{at:mix(new V3(x,L.floor+ANKLE,z),1,W,-.26,S,s*.11),turn:R.face(turn,mix(W,1,S,s*.1),U),knee:mix(W,1,S,s*.3)}}
 let rail=p.on==='rail',y=rail?hero.y+(i?.1:.16):rung(L.q,p.k)+BAR,[x,z]=line(o,y),c=new V3(x,y,z)
 if(rail)return{at:mix(c,1,S,s*(L.q.w+.075),W,-.05,U,ANKLE),turn:R.face(turn,mix(W,1,U,.25,S,-s*.12),mix(U,1,W,-.25)),knee:mix(W,.6,S,s,U,.2)}
 return{at:mix(c,1,S,s*FEET,W,-.1,U,ANKLE-.012),turn:R.face(turn,mix(W,1,U,.1,S,s*.14),mix(U,1,W,-.1)),knee:mix(W,.7,S,s*.62,U,.35)}}
// A limb on its way from one place to the next comes off it, goes past the one in between and on to its own
const limb=(arm,i)=>({arm,i,was:null,now:null,u:1,T:.2,rang:true})
function hold(l,p,T_){ // on to another place
 if(l.now&&l.now.on===p.on&&l.now.k===p.k)return
 l.was=l.now?l.u<1||l.now.on==='rail'||l.now.on==='loose'?{on:'was',...(l.arm?reachOf(l):l.last||stand(l.i,l.now))}:l.now:p
 l.now=p;l.u=l.was===p?1:0;l.T=T_;l.rang=l.u===1}
function reachOf(l){
 let b=grip(l.i,l.now);if(l.u>=1)return b
 let a=grip(l.i,l.was),k=smooth(l.u),e=sin(PI*l.u),{W,S}=L,s=l.i?1:-1,out=-.075*e,at=(p,q)=>p+(q-p)*k
 return{x:at(a.x,b.x)+W.x*out+S.x*s*.02*e,y:at(a.y,b.y)+.03*e,z:at(a.z,b.z)+W.z*out+S.z*s*.02*e,dx:b.dx,dz:b.dz,kind:b.kind,open:e}}
function foot(i,hips){
 if(!holding())take(hero.pipe)
 let l=L.feet[i],b=stand(i,l.now,hips)
 if(l.u<1){let a=stand(i,l.was,hips),k=smooth(l.u),e=sin(PI*l.u);b.at.lerpVectors(a.at,b.at,k).addScaledVector(L.W,-.12*e).addScaledVector(U,.02*e);b.turn=a.turn.slerp(b.turn,k).premultiply(new T.Quaternion().setFromAxisAngle(L.S,-.45*e));b.knee.lerpVectors(a.knee,b.knee,k)}
 l.last={at:b.at.clone(),turn:b.turn.clone(),knee:b.knee.clone()};return b}
const pinned=(i,g,age)=>arms[i].pin={open:0,fx:0,fz:0,...g,age}
function hands(){
 if(!holding())take(hero.pipe)
 for(let l of L.arms)if(l.i!==hero.loose)pinned(l.i,reachOf(l),arms[l.i].pin?.age??0)}

// ---------------------------------------------------------------- climbing
const holding=()=>L&&L.o===hero.pipe&&!L.gone
const pairs=()=>L.k[0]<=L.k[1]?[0,1]:[1,0] // the lower one first. 0: left hand and right foot, 1: right hand and left foot
const place=(k,arm)=>arm?k+L.reach>=L.q.n?L.top?{on:'top'}:{on:'rung',k:L.q.n-1}:{on:'rung',k:k+L.reach}:k<0?L.floor!==null?{on:'ground'}:{on:'loose'}:{on:'rung',k:Math.min(k,L.q.n-1)}
function goOn(n,k,T_){L.k[n]=k;hold(L.arms[n],place(k,true),T_);hold(L.feet[1-n],place(k),T_);L.busy=n}
function settle(T_=.17,y=hero.y){let k=lowest(L.q,y,L.floor),n=L.k[0]>L.k[1]?1:0;goOn(n,k,T_);goOn(1-n,k+1,T_)} // all four on rungs, as near as can be
function take(o,y){ // the player has got hold of it, or is about to
 let q=o.ladder;L={o,q,W:into(o),S:across(o),reach:span(q),floor:groundOf(o),top:topOf(o),k:[0,1],sway:0,roll:0,busy:0,idle:0,sliding:false,arms:[limb(true,0),limb(true,1)],feet:[limb(false,0),limb(false,1)]};settle(0,y)}
// Hand i on its way to a ladder: the rung it goes to. y is as for a pole, see grabPipe in index.html
function grasp(o,i,y){
 let q=o.ladder,k=lowest(q,y-(i?1.74:1.3),groundOf(o))+i+span(q),t=k>=q.n&&topOf(o),a=(i?1:-1)*(t?.23:HANDS),h=rung(q,Math.min(k,q.n-1)),[x,z]=line(o,h),S_=across(o)
 if(t)R.pin(i,t.x-t.dz*a,t.y,t.z+t.dx*a,t.dx,t.dz,'ledge');else R.pin(i,x+S_.x*a,h,z+S_.z*a,-o.nx,-o.nz,'rung')}
function step(dt,{f,s,press,dive,lx,lz}){
 let h=hero,o=h.pipe;if(!holding())take(o)
 if(L.over)f>0?f=-1:L.over=false // the W that took them over the edge still means down
 let {q}=L,way=s*Math.sign(-(lx*o.nx+lz*o.nz)||1),low=L.floor??onfoot.floor(person.x,person.z,h.y+.1),fast=!!keys.shift
 // Shift + S: down the rails, and slower again before the ground comes
 let slip=f<0&&fast&&!q.lean&&!L.over,rate=slip?-Math.min(SLIDE,1.5+Math.sqrt(16*Math.max(0,h.y-low-.12))):f>0?fast?FAST:UP:f<0?-DOWN:0
 h.top=h.y;h.turn=0
 if(h.saved){vy=Math.min(rate,vy+h.brake*dt);if(vy>=rate||vy>-1)h.saved=false}else vy+=(rate-vy)*(1-Math.exp(-dt*(slip&&vy<=0&&vy>rate?6:12)))
 h.slip=(slip||h.saved)&&vy<-2
 if(press&&(h.clock-h.caught<.4||f>0&&lx*o.nx+lz*o.nz<.1))press=false // still the tap that caught it, or W + Space once more
 if(press&&way)return void(R.aside(way,h.y+1.93)||R.along(o,way,lx,lz))
 if(press)return R.leap(o,lx,lz)
 if(dive)return R.letGo()
 // --- the body: lifted by each step, and over the foot that stands
 let y=h.y+vy*(h.slip?1:1-.28*cos(2*PI*(h.y-q.y-LOW)/q.step))*dt,most=L.top?1e9:rung(q,q.n-1-L.reach)-LOW
 if(f>0&&L.top&&y>L.top.y-(L.top.to?OVER:.85)){if(L.top.to?off():R.offTop(o))return;y=h.y;vy=0}
 else if(vy>0&&(y>most||R.deep(person.x,person.z,y+1.3,y+1.78)>.03)){y=h.y;vy=0}
 else if(vy<0&&y<=low+.02)return ground(low,-vy)
 else if(vy<0&&L.floor===null&&y<q.y-1.25){y=h.y;if(h.saved){let v=vy;R.letGo(.3);vy=v;return}vy=0} // it ends in the air
 h.y=y
 // --- the hands and feet
 if(h.slip!==L.sliding){L.sliding=h.slip;if(h.slip)for(let l of [...L.arms,...L.feet])hold(l,{on:'rail'},.13);else settle(.15)}
 if(!h.slip){
  let [a,b]=pairs(),T_=clamp(.84*q.step/Math.max(.1,Math.abs(vy)),.13,.24),free=n=>L.arms[n].u>=.6&&L.feet[1-n].u>=.6
  if(vy>.05&&rung(q,L.k[a])-h.y<LOW&&free(b))goOn(a,L.k[a]+2,T_)
  else if(vy<-.05&&rung(q,L.k[b])-h.y>LOW+2*q.step-.02&&free(a))goOn(b,L.k[b]-2,T_)}
 for(let l of [...L.arms,...L.feet])if(l.u<1){l.u=l.T?Math.min(1,l.u+dt/l.T):1;if(!l.rang&&l.u>.85){l.rang=true;ring(l)}}
 L.idle=Math.abs(vy)>.2?0:L.idle+dt
 let to=h.slip||L.idle>.25?0:L.busy?1:-1 // over the foot that stands: the right one while the left one moves
 L.sway+=(to-L.sway)*(1-Math.exp(-dt*9));L.roll=-.022*L.sway
 let w=h.wall,ease=Math.exp(-dt*16),[x,z]=body(o,h.y);w.u=(w.u||0)*ease;w.v=(w.v||0)*ease
 person.x=x+w.u+L.S.x*.028*L.sway;person.z=z+w.v+L.S.z*.028*L.sway}
// The sound of a rung: a shoe rings, a hand only taps
function ring(l){
 let p=l.now;if(p.on==='rung'){CITY.knock.tap('tin',l.arm?1.35:.95,l.arm?.07:.17,l.arm?.03:.07);if(!l.arm){CITY.knock.tap('steel',2.3,.05,.05);CITY.madeNoise?.('climb')}}
 else if(p.on==='top')impactSound('climb',2,person);else if(p.on==='ground')impactSound('run',2.5,person)}

// ---------------------------------------------------------------- on and off
const tread=()=>impactSound('run',2.5,person)
const asIs=(i,n)=>({on:'as',n,...(L.feet[i].last||stand(i,L.feet[i].now))}) // a foot where it is now
const flat=(n,t,i,d)=>{let S_=across(n),s=(i?1:-1)*.12,x=t.x+t.dx*d+S_.x*s,z=t.z+t.dz*d+S_.z*s;return{on:'floor',n,x,y:onfoot.floor(x,z,t.y+.4),z}} // on the floor above, d metres in from the edge
function afoot(y,dx,dz,go){let h=hero;h.mode='foot';h.y=h.top=h.took=y;h.grounded=true;h.pipe=h.wall=null;h.slip=h.saved=false;h.cool=.12;vx=dx*go;vz=dz*go;vy=0;for(let a of arms)a.pin=null}
// The feet are back on the ground. From one at a slant that takes a step back
function ground(y,v){
 let h=hero,{o}=L,hard=v>2.4,sound=()=>impactSound(hard?'land':'run',hard?v:3,person);brought=!!L.over
 if(!slant(o)){h.y=y;R.letGo(.3);h.grounded=true;if(v>SLIDE+2)onfoot.fallHurt(v,false);if(hard)h.dip=Math.max(h.dip,.14);sound();return}
 let {x}=person,z=person.z,Y=h.y,[u,v_]=line(o,o.ladder.y),X=u+o.nx*.5,Z=v_+o.nz*.5,T_=.36,n={x:u,y,z:v_,nx:o.nx,nz:o.nz},foot_=i=>{let s=(i?1:-1)*.11,S_=across(n);return{on:'floor',n,x:X+S_.x*s,y,z:Z+S_.z*s}}
 L.gone=true
 CITY.climbing.begin({T:T_,dx:-o.nx,dz:-o.nz,lean:.1,path(q){let k=smooth(q/T_);return[x+(X-x)*k,Y+(y-Y)*k,z+(Z-z)*k]}},[0,1].map(i=>CITY.climbing.footOf(asIs(i,n),[[.02+.14*i,.2+.14*i,foot_(i)]])),[[.05,()=>{for(let a of arms)a.pin=null}],[.2,tread],[.34,tread]],()=>afoot(y,o.nx,o.nz,.3))}
// Over the top: the hands on the floor, one foot goes over on to it, the weight comes after it, and then the other foot
function off(){
 let {o,top:t}=L,h=hero,{x}=person,z=person.z,y=h.y,[X,Y,Z]=t.to,n={x:t.x,y:t.y,z:t.z,nx:t.nx,nz:t.nz},first=L.k[0]<=L.k[1]?1:0,T_=.95
 if(!R.clear({x:X,y:Y,z:Z},.16))return false
 let feet=[],m={T:T_,dx:t.dx,dz:t.dz,lean:.1,path(q){
  let k=curve([[0,0],[.22,.05],[.62,.72],[T_,1]],q),up=curve([[0,0],[.3,.42],[.66,.9],[T_,1]],q);m.lean=.05+.42*bump(q,.08,.42,.86);m.nod=-.36*bump(q,.04,.36,.86);m.roll=(first?-1:1)*.05*(bump(q,.05,.3,.55)-bump(q,.42,.66,.92))
  return[x+(X-x)*k,y+(Y-y)*up,z+(Z-z)*k]}}
 feet[first]=CITY.climbing.footOf(asIs(first,n),[[.03,.36,flat(n,t,first,.15)]]);feet[1-first]=CITY.climbing.footOf(asIs(1-first,n),[[.44,.8,flat(n,t,1-first,.3)]])
 for(let l of L.arms)if(l.now.on!=='top')hold(l,{on:'top'},.12);hands();L.gone=true
 return CITY.climbing.begin(m,feet,[[.36,tread],[.56,()=>{arms[1-first].pin=null}],[.66,()=>{arms[first].pin=null}],[.8,tread]],()=>afoot(Y,t.dx,t.dz,keys.w||keys.arrowup?1.3:.4))}
// The ladder that starts at the edge ahead, for somebody on the floor above who goes that way
function below(dx,dz){
 let {x,z}=person,y=hero.y
 for(let o of holdsNear(x,z,2.5)){if(!o.ladder||Math.abs(o.y1-y)>.7)continue
  let t=topOf(o);if(!t?.to||Math.abs(t.y-y)>.4)continue
  let u=t.x-x,v=t.z-z,far=-(u*t.dx+v*t.dz);if(far<-.6||far>.8||Math.abs(u*t.dz-v*t.dx)>.5||-(dx*t.dx+dz*t.dz)<.5)continue
  return{o,t}}
 return null}
// Is there a ladder to go up or down just ahead? Asked a few times a second, for the hint and the phone's buttons
let asked=-9,seen=''
function ahead(){
 let h=hero;if(!h.grounded||h.mode!=='foot'||h.tuck||h.slide||h.beam)return''
 if(Math.abs(h.clock-asked)<.2)return seen
 asked=h.clock;let dx=-sin(yaw),dz=-cos(yaw),o=near(person.x,person.z,h.y,dx,dz);return seen=o?atFeet(o,h.y)?'Up':'High':below(dx,dz)?'Down':''}
// Down on to it: they turn round on the edge, a foot feels for a rung, the hands take the edge, and the other foot follows
function down(dx,dz){
 let q=below(dx,dz);if(!q)return false
 let {o,t}=q,h=hero,{x}=person,z=person.z,Y=h.y,y=t.y-OVER-.08,[X,Z]=body(o,y),T_=1.1;if(!R.clear({x:X,y,z:Z},.14)&&!slant(o))return false
 take(o,y)
 let n={x:t.x,y:t.y,z:t.z,nx:t.nx,nz:t.nz},[a,b]=pairs(),feet=[],on=i=>({on:'as',n,...stand(i,L.feet[i].now)}),hand=i=>()=>{pinned(i,grip(i,L.arms[i].now),0);impactSound('climb',2.5,person)}
 let m={T:T_,dx:t.dx,dz:t.dz,square:true,lean:.1,path(q){
  let k=curve([[0,0],[.42,.6],[.8,1],[T_,1]],q),low=curve([[0,0],[.26,.04],[.66,.5],[T_,1]],q);m.lean=.05+.3*bump(q,.1,.45,.95);m.nod=-.55*bump(q,.12,.45,1.05);m.roll=.04*(bump(q,.1,.35,.6)-bump(q,.5,.75,1))
  return[x+(X-x)*k,Y+(y-Y)*low,z+(Z-z)*k]}}
 feet[1-a]=CITY.climbing.footOf(flat(n,t,1-a,.12),[[.14,.46,on(1-a)]]);feet[a]=CITY.climbing.footOf(flat(n,t,a,.16),[[.56,.9,on(a)]])
 for(let l of arms)l.pin=null
 return CITY.climbing.begin(m,feet,[[.3,hand(b)],[.46,()=>ring(L.feet[1-a])],[.5,hand(a)],[.9,()=>ring(L.feet[a])]],()=>{R.take(o);L.over=true;vy=0})}

return {step,foot,hands,grasp,spot,near,met,below,ahead,down,get lean(){return slant(hero.pipe)?.1+.3*slant(hero.pipe):-.2},get at(){return L},get roll(){return L?.roll||0}}})()
