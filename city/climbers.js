// People who climb after the player: up drainpipes, over walls and onto roofs, and down again.
//
// The first part is the climbing itself, which the men of city/warehouse.js share. The second finds a way through the
// city, where nothing is prepared: it tries out the solid shapes round the two of them bit by bit, a little in every
// frame. The third takes somebody along that way. city/response.js uses it for the two guards.
//
// h.up is the height somebody's feet are at. It is undefined for people who are simply on the ground.
CITY.climbers=(()=>{
const {hero,solids}=onfoot,{free,floor}=solids
// ---------------------------------------------------------------- one wall
// h.climb: {stage:'up'|'across'|'down', from and to: [x,y,z], over: the height to cross at, in: how far from `from`
// towards `to` the body is, near: how far it may get at most}. slip is how often a grip fails on the way down; leave() may end the climb at the top.
function climb(h,dt,rate,leave,slip=.03){
 let c=h.climb,d=hypot(c.to[0]-c.from[0],c.to[2]-c.from[2])||1,ux=(c.to[0]-c.from[0])/d,uz=(c.to[2]-c.from[2])/d
 h.run=false;h.r=Math.atan2(ux,uz)
 if(c.stage==='up'){
  let was=h.up;h.up=Math.min(Math.max(c.over,h.up),h.up+rate*dt);h.pose_+=(h.up-was)*4.6;c.t+=h.up-was;if(c.t>1.1){c.t=0;impactSound('climb',3,h)}
  // as close to the wall as it lets them
  let near=a=>free(c.from[0]+ux*a,c.from[2]+uz*a,h.up,.22);c.in??=0;if(!near(c.in))c.in=Math.max(0,c.in-dt*4);else if(c.in<Math.min(d-.3,c.edge??c.near??9)&&near(c.in+.05))c.in=Math.min(c.in+Math.min(.05,dt*2),c.edge??9)
  h.x=c.from[0]+ux*c.in;h.z=c.from[2]+uz*c.in
  if(h.up>=c.over-1e-3&&!c.hold){let l=leave&&leave();if(l)h.climb=l;else{if(c.edge!==undefined)c.wire??=(c.edge+.18)/d;c.stage='across';c.s=c.in||0}}}
 else if(c.stage==='across'){let slow=c.wire!==undefined&&Math.abs((c.s||0)-c.wire*d)<.5
  c.wading=slow;if(slow){let was=h.pose_;h.pose_+=dt*3.2;if(Math.floor(h.pose_/PI)!==Math.floor(was/PI))impactSound('climb',2,h)}
  c.s=(c.s||0)+dt*(slow?.3*(.5+Math.abs(sin(h.pose_))*.8):Math.max(2,rate));let k=Math.min(1,c.s/d);h.x=c.from[0]+ux*d*k;h.z=c.from[2]+uz*d*k;h.up=Math.max(h.up,c.over-.02);if(k>=1){
   [h.x,,h.z]=c.to // to the hair, because some spots are right at an edge
   // down a high wall hand under hand. Now and then a grip slips
   if(h.up-c.to[1]>2.3&&Math.random()>=slip){c.stage='down';c.in=d;c.slip=Math.random()<slip?c.to[1]+1+Math.random()*2:-1e9}else{h.climb=null;h.drop=0}}}
 else{ // facing the wall, and as close to it as they can get
  h.r=Math.atan2(-ux,-uz);let was=h.up;h.up-=Math.max(3.2,rate*1.5)*dt;h.pose_+=(was-h.up)*4.6;c.t+=was-h.up;if(c.t>1.1){c.t=0;impactSound('climb',3,h)}
  if(h.up<c.to[1]+1.3)c.in=Math.min(d,c.in+dt*2) // and off it again at the foot, where the way goes on
  let a=c.in-Math.min(.05,dt*2),X=c.from[0]+ux*a,Z=c.from[2]+uz*a;if(h.up>=c.to[1]+1.3&&a>0&&free(X,Z,h.up,.22)&&Math.abs(floor(X,Z,was+.3)-c.to[1])<.6)c.in=a
  h.x=c.from[0]+ux*c.in;h.z=c.from[2]+uz*c.in
  let f=floor(h.x,h.z,was+.3);if(h.up<=f){h.up=f;h.climb=null;h.drop=0}else if(h.up<c.slip){h.climb=null;h.drop=0}}}
// Joints on the wall: hands reach up in turn, knees come up on the other side
const l1=new T.Vector3(),l2=new T.Vector3(),l3=new T.Vector3()
function limb(q,j,to,pole,A,E){
 l1.subVectors(to,q[j]);let d=clamp(l1.length(),.1,A+E-.008);l1.normalize();let a=(A*A-E*E+d*d)/(2*d),o=Math.sqrt(Math.max(0,A*A-a*a))
 l2.copy(pole).addScaledVector(l1,-pole.dot(l1)).normalize();q[j+1].copy(q[j]).addScaledVector(l1,a).addScaledVector(l2,o);q[j+2].copy(q[j]).addScaledVector(l1,d)}
function onWall(h){
 let {q,scale:k,body:B}=h;if(!B)return
 let s=sin(h.yaw),c=cos(h.yaw),turn=(a,y,f)=>l3.set(c*a+s*f,y,c*f-s*a).clone(),p=h.pose_
 for(let n of [0,1]){let side=n?1:-1,w=sin(p+n*PI)
  limb(q,n?12:9,q[n?12:9].clone().add(turn(side*.06,.36+.2*w,.26)),turn(side,-.5,-.3),B.upper*k,B.fore*k)
  limb(q,n?6:3,q[n?6:3].clone().add(turn(side*.1,-.6+.2*w,.2)),turn(side*.7,.1,.8),B.thigh*k,B.shin*k)}
 h.fists=.35}
function falling(h){let {q,scale:k,body:B}=h;if(!B||CITY.ragdoll.limp(h))return;let s=sin(h.yaw),c=cos(h.yaw);for(let n of [0,1]){let side=n?1:-1;limb(q,n?12:9,q[n?12:9].clone().add(l3.set(c*side*.4+s*.1,.25,c*.1-s*side*.4)),l1.clone().set(0,-1,0),B.upper*k,B.fore*k)}}
// A limp body falls by itself, see city/ragdoll.js. Here it is only told what is under it by now
function sinks(h,rag){
 let y=h.up+h.q[0].y,f=floor(h.q[0].x,h.q[0].z,y+.35),down=-rag.vel[0].y;if(f<h.up-.35)h.from??=h.up
 h.up=f;if(h.from===undefined)return h.drop=0,false
 if(y-f>.5||down>1.5){h.drop=Math.max(h.drop||0,down,.01);return true}
 touchDown(h,h.from-f);return false}
function touchDown(h,fell){
 h.drop=0;h.from=undefined;if(fell>1.5)impactSound('land',Math.min(12,3+fell),h)
 let b=h.brawl;if(fell>3.5&&b&&!b.out&&!h.rag&&h.shoved){b.hp=Math.min(b.hp,fell>6?1:2);b.lay=b.rise=null;CITY.combat.land(h,Math.random()-.5,Math.random()-.5,'fall')}
 h.shoved=false}
function ground(h,dt){ // down to whatever is under them, and whether they are still in the air
 let rag=CITY.ragdoll.limp(h);if(rag?.parts)return sinks(h,rag)
 let {x,z}=h,f=floor(x,z,h.up+.5)
 if(h.up<f+.35&&!(h.drop>1)){h.up=f;h.drop=0;h.from=undefined;h.shoved=false;return false}
 h.from??=h.up;h.drop=(h.drop||0)+11*dt;h.up-=h.drop*dt
 if(h.up<=f){let fell=h.from-f;h.up=f;touchDown(h,fell);return false}
 return true}

// ---------------------------------------------------------------- a way through the city
// Spots where someone can stand, in squares of CELL metres and on every level. The links between them are worked out
// when the search gets there: on foot, over something, or by a drainpipe.
const CELL=.6,BARE=3.6 // a wall without a pipe is hard work above this height, so they go a long way round to a pipe
const LIMIT=16000,WIDE=34 // spots looked at before it gives up, and how far to the sides it looks, in metres
const cells=new Map(),pipes=new Map();let run=0,job=null,extra=null
const queue=[]
const index=v=>Math.floor(v/CELL),key=(i,j)=>(i+32768)*65536+j+32768
function spots(i,j){
 let k=key(i,j),list=cells.get(k);if(list)return list
 cells.set(k,list=[]);let x=(i+.5)*CELL,z=(j+.5)*CELL;if(!onfoot.inBounds(x,z))return list
 for(let top=1e4,n=0,low=footing(x,z)+.02;n<40;n++){let y=floor(x,z,top);if(free(x,z,y,.24))list.push({x,z,y,i,j,run:0});if(y<=low)break;top=y-.28}
 return list}
// the spot someone stands on, or the nearest that isn't behind a wall
function spotAt(x,y,z,reach=1.1){
 let best=null,near=reach,I=index(x),J=index(z)
 for(let i=I-2;i<=I+2;i++)for(let j=J-2;j<=J+2;j++)for(let n of spots(i,j)){let d=hypot(n.x-x,n.z-z)+Math.abs(n.y-y)*1.4;if(d<near&&(d<.15||across({x,z},n,Math.max(y,n.y)))){near=d;best=n}}
 return best}
// is there room straight up from a spot to this height?
function clearUp(n,h){n.roof??=n.y;while(n.roof<h&&!n.shut)if(free(n.x,n.z,n.roof+.4,.2))n.roof+=.4;else n.shut=true;return n.roof+.3>=h}
const clearDown=(n,h)=>floor(n.x,n.z,h+.4)<n.y+.2 // and nothing in the way, such as the edge of a roof
function across(a,b,h){let m=Math.ceil(hypot(b.x-a.x,b.z-a.z)/.3);for(let s=1;s<m;s++)if(!free(a.x+(b.x-a.x)*s/m,a.z+(b.z-a.z)*s/m,h,.24))return false;return true}
const over=(a,b,most)=>{let hi=Math.max(a.y,b.y);for(let h=hi;h<=hi+most;h+=.35){if(!clearUp(a,h)||!clearUp(b,h))return null;if(across(a,b,h)&&clearDown(a,h)&&clearDown(b,h))return h}return null}
const onFoot=(a,b)=>{ // even ground from one to the next, or a slope such as a tiled roof
 let dy=Math.abs(a.y-b.y);if(dy>.75)return false
 let x=(a.x+b.x)/2,z=(a.z+b.z)/2,y=(a.y+b.y)/2,f=floor(x,z,Math.max(a.y,b.y)+.3);return Math.abs(f-y)<(dy>.45?.16:.32)&&free(x,z,Math.max(f,y),.24)}
const effort=(up,down,pipe)=>1.5+(pipe?up*1.9:up<BARE?up*2:BARE*2+(up-BARE)*5)+(pipe||down<BARE?down*1.2:BARE*1.2+(down-BARE)*3)
// where a drainpipe starts and where it leads to
function pipeWay(o){
 let w=pipes.get(o);if(w!==undefined)return w
 pipes.set(o,w=null)
 let x=o.x+o.nx*(o.off+.34),z=o.z+o.nz*(o.off+.34),y=floor(x,z,o.y0+1.2);if(y<o.y0-1.6||o.y1-y<2||!free(x,z,y,.2))return null
 let foot={x,z,y}
 for(let d=.4;d<3;d+=.3){
  let X=o.x-o.nx*d,Z=o.z-o.nz*d,f=floor(X,Z,o.y1+1.3);if(f<o.y1-1.6)continue
  let top=spotAt(X,f,Z,.7);if(!top||Math.abs(top.y-f)>.5||top.y<y+2)continue
  for(let h=Math.max(top.y,o.y1-.4);h<top.y+2.4;h+=.3)if(across(foot,top,h)){w={foot,top,over:h,pipe:o,base:spotAt(x,y,z,1)};break}
  if(w)break}
 if(w&&!w.base)w=null
 pipes.set(o,w);return w}
function links(n){
 if(n.links&&!(extra&&Math.abs(n.i-extra.i)<4&&Math.abs(n.j-extra.j)<4))return n.links
 let out=[]
 for(let [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
  let flat=false
  for(let far=1;far<=(di&&dj?1:3)&&!flat;far++)for(let m of spots(n.i+di*far,n.j+dj*far)){
   let d=hypot(m.x-n.x,m.z-n.z),dy=Math.abs(m.y-n.y)
   if(far===1&&onFoot(n,m)){flat=true;out.push({to:m,cost:d+dy*.5});continue}
   if(di&&dj||far>1&&dy<.3&&across(n,m,n.y)&&clearDown(m,n.y))continue
   let h=over(n,m,dy>4?1.6:3.2);if(h!==null)out.push({to:m,over:h,cost:d+effort(h-n.y,h-m.y)})}}
 for(let o of holdsNear(n.x,n.z,3)){if(!o.pipe||o.raw||o.ladder?.lean)continue
  let w=Math.abs(o.x-n.x)+Math.abs(o.z-n.z)<5&&pipeWay(o);if(!w)continue
  if(w.base===n)out.push({to:w.top,over:w.over,way:w,cost:1+effort(w.over-n.y,w.over-w.top.y,true)})
  if(w.top===n)out.push({to:w.base,over:w.over,way:w,down:true,cost:1+effort(w.over-n.y,w.over-w.base.y,true)})}
 if(!extra)n.links=out
 return out}
// From one spot to another, in steps. Ends in a list of {x,y,z}, with .climb on those where a climb starts, or in null
function* search(a,b){
 let id=++run,heap=[],count=0,x0=Math.min(a.x,b.x)-WIDE,x1=Math.max(a.x,b.x)+WIDE,z0=Math.min(a.z,b.z)-WIDE,z1=Math.max(a.z,b.z)+WIDE
 let left=n=>hypot(n.x-b.x,n.z-b.z)*1.4+Math.max(0,b.y-n.y)*2.2+Math.max(0,n.y-b.y)*1.3 // on the high side, so that it doesn't look everywhere
 let push=(c,n)=>{let k=heap.length;heap.push([c,n]);while(k){let p=(k-1)>>1;if(heap[p][0]<=c)break;[heap[p],heap[k]]=[heap[k],heap[p]];k=p}}
 let pop=()=>{let t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let k=0;for(;;){let u=2*k+1,v=u+1,s=k;if(u<heap.length&&heap[u][0]<heap[s][0])s=u;if(v<heap.length&&heap[v][0]<heap[s][0])s=v;if(s===k)break;[heap[s],heap[k]]=[heap[k],heap[s]];k=s}}return t[1]}
 Object.assign(a,{run:id,cost:0,prev:null,by:null,shut_:false});push(left(a),a)
 while(heap.length){
  let n=pop();if(n.shut_)continue;n.shut_=true
  if(n===b){
   let list=[];for(let k=n;k;k=k.prev)list.push(k);list.reverse()
   return list.flatMap((k,i)=>{let l=list[i+1]?.by,s={x:k.x,y:k.y,z:k.z};if(!l||l.over===undefined)return [s];let w=l.way
    if(w&&!l.down)return [s,{...w.foot,climb:{over:l.over,to:[l.to.x,l.to.y,l.to.z],pipe:true}}] // to the foot of the pipe first
    s.climb={over:l.over,to:w?[w.foot.x,w.foot.y,w.foot.z]:[l.to.x,l.to.y,l.to.z]};return [s]})}
  if(++count>LIMIT)return null
  for(let l of links(n)){let m=l.to,c=n.cost+l.cost;if(m.x<x0||m.x>x1||m.z<z0||m.z>z1)continue
   if(m.run!==id){m.run=id;m.cost=1e9;m.shut_=false}
   if(!m.shut_&&c<m.cost-1e-4){m.cost=c;m.prev=n;m.by=l;push(c+left(m),m)}}
  yield}
 return null}
// h.want=[x,y,z]: where to. The way comes in h.way when it has been found, or h.lost says that there is none
const planning=h=>job?.h===h||queue.includes(h),plan=h=>{if(!planning(h))queue.push(h)}
function think(ms){
 let until=performance.now()+ms
 while(performance.now()<until){
  if(!job){
   let h=queue.shift();if(!h)return
   if(!h.want||!h.brawl)continue
   let [x,y,z]=h.want,a=spotAt(h.x,h.up??footing(h.x,h.z),h.z,1.6),b=spotAt(x,y,z,.6);extra=null
   if(!b&&free(x,z,y,.2))extra=b={x,y,z,i:index(x),j:index(z),run:0},spots(b.i,b.j).push(b) // on something narrow, such as the top of a wall
   b||=spotAt(x,y,z,1.6)
   if(!a||!b){h.lost=2;continue}
   job={h,want:h.want,go:search(a,b)}}
  let r=job.go.next();if(!r.done)continue
  let {h,want}=job;job=null;if(extra){let l=spots(extra.i,extra.j);l.splice(l.indexOf(extra),1);extra=null}
  if(!r.value)h.lost=4;else{h.way={list:r.value,i:0,want,look:0,held:0};h.lost=0}}}
// Something stands here that wasn't there before, or the other way round: look again
function doubt(x,z){let I=index(x),J=index(z),n=7;for(let i=I-n;i<=I+n;i++)for(let j=J-n;j<=J+n;j++){let k=key(i,j);if(Math.max(Math.abs(i-I),Math.abs(j-J))<4)cells.delete(k);else for(let s of cells.get(k)||[])s.links=null}
 pipes.clear();if(job){queue.unshift(job.h);job=null}extra=null}
function forget(){cells.clear();pipes.clear();job=null;queue.length=0;extra=null}

// ---------------------------------------------------------------- along it
function straight(h,to){ // over level ground
 let d=hypot(to.x-h.x,to.z-h.z),n=Math.ceil(d/.3),y=h.up
 for(let s=1;s<=n;s++){let x=h.x+(to.x-h.x)*s/n,z=h.z+(to.z-h.z)*s/n,f=floor(x,z,y+.45);if(Math.abs(f-y)>.42||!free(x,z,f,.24))return false;y=f}
 return Math.abs(y-to.y)<.5}
// One step along h.way. False when it has ended or leads nowhere any more
function walk_(h,dt,pace){
 let w=h.way,{list}=w
 for(let n;(n=list[w.i])&&!n.climb&&Math.abs(n.y-h.up)<.8;w.i++,w.look=0){ // past a spot when the next one can be reached from here
  let d=hypot(n.x-h.x,n.z-h.z),next=list[w.i+1];if(d>.4||d>.05&&next&&!straight(h,next))break}
 if(w.i>=list.length)return false
 if((w.look-=dt)<=0){w.look=.15;let aim=w.i;for(let k=w.i;k<Math.min(list.length,w.i+9);k++){if(!straight(h,list[k]))break;aim=k;if(list[k].climb)break}w.i=aim} // and no turning back for the ones in between
 let to=list[w.i],dx=to.x-h.x,dz=to.z-h.z,d=hypot(dx,dz)
 if(to.climb&&d<.2&&Math.abs(to.y-h.up)<.8){
  h.run=false;h.speed=1
  if(people.some(o=>o!==h&&o.climb&&hypot(o.x-h.x,o.z-h.z)<.9&&o.up<h.up+2.1&&o.up>h.up-.5))return true // one after the other
  let c=to.climb;h.climb={t:0,from:[h.x,h.up,h.z],to:c.to,over:Math.max(c.over,h.up),near:c.pipe&&.05,stage:c.over>h.up+.45?'up':'across'}
  w.i++;w.look=0;h.r=Math.atan2(c.to[0]-h.x,c.to[2]-h.z);return true}
 h.speed=pace;h.run=pace>2.6
 let r=Math.atan2(dx,dz),l=Math.min(d,pace*dt);h.r+=Math.atan2(sin(r-h.r),cos(r-h.r))*(1-Math.exp(-dt*12))
 for(let off of [0,.5,-.5,1,-1]){let X=h.x+sin(r+off)*l,Z=h.z+cos(r+off)*l;if(!free(X,Z,h.up,.2)&&free(h.x,h.z,h.up,.2)||floor(X,Z,h.up+.45)<h.up-1.1)continue
  h.x=X;h.z=Z;w.held=off?w.held+dt*.5:Math.max(0,w.held-dt);return true}
 h.run=false;h.speed=1;return (w.held+=dt)<.7}

// ---------------------------------------------------------------- the player, hanging on a wall
// Out of reach from the ground and from any roof: up after them, until the baton reaches their legs.
const REACH=1.85
const holding=()=>hero.mode==='climb'||hero.mode==='hang'||hero.mode==='perch'
// the wall they are on, as {x,z,nx,nz,foot: the ground below}. A lamp post is climbed after somebody on its arm, too
function perchOf(){
 let n=holding()&&(hero.wall||hero.grip),x=person.x,z=person.z
 if(n){for(let d of [0,.15,.3,.5]){let X=x+n.nx*d,Z=z+n.nz*d,foot=floor(X,Z,hero.y-.3);if(free(X,Z,foot,.2))return {x:X,z:Z,nx:n.nx,nz:n.nz,foot}}return null}
 let b=hero.beam?.lamp&&hero.beam;return b?{x:b.x-b.ax*.36,z:b.z-b.az*.36,nx:-b.ax,nz:-b.az,foot:b.g}:null}
function knockOff(){
 let w=holding()&&(hero.wall||hero.grip);if(hero.mode!=='foot'&&!w)return
 Object.assign(hero,{mode:'foot',pipe:null,wall:null,grip:null,beam:null,sway:0,swing:0,grounded:false,air:.1,top:hero.y,took:hero.y,cool:1,leap:false})
 vx=(w?.nx||.6)*1.6;vz=(w?.nz||.6)*1.6;vy=0;for(let o of onfoot.arms)o.pin=null}
// up at the legs with the baton, one hand on the wall. Without one: a pull at an ankle, which may take more than one go. On a
// ladder (city/mall-guards.js) the hands hold better: it always takes two, which leaves time for a kick
function swing(h,dt){
 let b=h.brawl||{},c=h.climb,gap=hero.y-h.up,near=c.hold&&gap>.6&&gap<REACH+.35&&hypot(person.x-h.x,person.z-h.z)<(hero.beam?2.6:1.3)&&!CITY.combat.state().out
 if(c.swing===undefined){if(!near)return;if((c.cool=(c.cool??(c.ladder?.8:.35))-dt)<=0)c.swing=0;return}
 let t=c.swing+=dt,up=t<.42?-Math.min(1,t/.25):-1+1.4*Math.min(1,(t-.42)/.1);b.guard=1;b.arm=up
 let {q,scale:k,body:B}=h,s=sin(h.yaw),e=cos(h.yaw);if(B)limb(q,9,q[9].clone().add(l3.set(-e*.16+s*(.1+.16*up),.3+.26*Math.max(up,-.5),s*.16+e*(.1+.16*up))),l1.clone().set(-e,-.4,s),B.upper*k,B.fore*k)
 if(t>.5&&!c.hit){c.hit=true;if(near){CITY.combat.hurt(h.baton?.08+Math.random()*.05:.03);impactSound(h.baton?'punch':'climb',9,person);hero.roll+=.12;let hard=h.baton&&!c.ladder||c.pulled;if(hero.mode==='foot'&&hero.grounded&&!hero.beam)hero.jolt=-1.5;else if(onfoot.knocked(person.x-h.x,person.z-h.z,hard))c.pulled=true;else if(hard||!c.ladder&&Math.random()<.45)knockOff();else{c.pulled=true;hero.jolt=-1.5}}}
 if(t>.8){c.swing=undefined;c.hit=false;c.cool=.5+Math.random()*.5;b.guard=b.arm=0}}
const back_=c=>{let [a,b]=[c.from,c.to],d=hypot(b[0]-a[0],b[2]-a[2]);return {t:0,from:b,to:[a[0],c.foot,a[2]],over:0,stage:'down',in:d-(c.in||0),slip:-1e9}} // down again the way they came

// ---------------------------------------------------------------- somebody who can climb
// In place of CITY.combat.live(), which this calls. While h.scaling is set the person is moved from here, and brawl.act
// is 'still'; h.scaling is the act they go back to. goal(h) gives [x,y,z] to go to that way, or null to leave it to
// combat.js; it isn't asked for in the middle of a climb.
let who=null
const blocked=(x,z,r)=>!free(x,z,who.up,Math.min(r,.28))||!who.rag&&!who.brawl?.push&&floor(x,z,who.up+.45)<who.up-1.1 // nobody steps off a roof by himself
const lift=(x,z)=>mall?.on?0:drawnSink(x,z)+shelfAt(x,z)-gnd(x,z) // people are drawn on the town's own ground, which on a beach is the sand below the wall
function live(h,dt){let {live}=CITY.combat;if(h.up===undefined){live(h,dt);return}who=h;atHeight=blocked;try{live(h,dt)}finally{who=atHeight=null}h.lift=lift(h.x,h.z)}
const land=h=>{if(mall?.on){h.up=Math.max(h.up||0,0);h.lift=0}else h.up=h.lift=undefined;h.drop=0;h.climb=h.way=null}
const rest=h=>{land(h);h.scaling=h.want=null;h.lost=0;h.shoved=false;h.from=undefined}
const RATE=2.7 // metres of wall a second, unless h.rate says otherwise
function move(h,dt,goal,pace){
 let b=h.brawl,rate=h.rate??RATE;h.pose_??=0;if(h.lost>0)h.lost-=dt
 let busy=b.rise||b.lay||b.act==='tossed'||b.act==='stun'||b.act==='down'||b.out||h.rag
 if(busy){
  h.scaling=null;if(h.up===undefined){live(h,dt);return}
  h.climb=h.way=null;if(b.act!=='down')h.shoved=true // a fall that the player caused does harm
  if(b.act==='tossed'&&CITY.combat.carried(h)){live(h,dt);return} // in the player's hands, on the way over an edge
  let air=ground(h,dt);live(h,dt);if(air&&!h.rag&&!b.lay)falling(h);return}
 if(h.climb){
  let c=h.climb
  if(c.hold){let p=perchOf();if(p&&hypot(p.x-c.at[0],p.z-c.at[1])<(hero.beam?1:.8)&&h.scaling!=='go')c.over=hero.y-REACH;else if(c.swing===undefined){h.climb=back_(c);h.way=null}
   if(c.hold&&h.climb===c&&h.up>c.over+.4)h.up=Math.max(c.over,h.up-rate*dt)}
  climb(h,dt,rate,null,0);let up=h.climb?.stage==='up'||h.climb?.stage==='down'
  live(h,dt);if(up){onWall(h);if(h.climb.hold)swing(h,dt)}
  return}
 let act=h.scaling||b.act,to=goal(h,act)
 if(!to){if(h.scaling){b.act=h.scaling;b.t=0;h.scaling=null}h.way=null;if(h.up!==undefined&&!ground(h,dt)&&h.up<footing(h.x,h.z)+.1&&Math.abs(h.up-gnd(h.x,h.z))<.3)land(h);live(h,dt);return}
 h.up??=footing(h.x,h.z)
 let air=ground(h,dt),level=Math.abs(h.up-to[1])<1,d=hypot(to[0]-h.x,to[2]-h.z)
 let taken=to.hold&&people.some(o=>o!==h&&o.climb?.hold),low=to.hold&&hero.y-to[1]<=REACH+.35 // only one at a time goes up, and only if the legs are out of reach from below
 let there=to.hold&&level&&d<(taken?2.6:low?1.5:h.ended?1.4:.5)
 if(!air&&there){ // at the foot of the wall that the player is on
  let p=to.hold;if(!low&&!taken){
   if(d>.1){let l=Math.min(1,dt*2.5/d);h.x+=(p.x-h.x)*l;h.z+=(p.z-h.z)*l;if(d>.3){live(h,dt);return}} // the last bit, close to the wall
   h.scaling??=b.act;b.act='still';h.way=null
   h.climb={hold:true,near:.05,at:[p.x,p.z],foot:h.up,t:0,stage:'up',over:hero.y-REACH,from:[h.x,h.up,h.z],to:[h.x-p.nx*1.2,h.up,h.z-p.nz*1.2]};live(h,dt);return}}
 if(there&&!air&&taken&&!low){ // waits below for the one who is up there
  if(!h.scaling){h.scaling=act;h.stuck=0}b.act='still';b.away=0;h.way=null;h.run=false;let r=Math.atan2(to[0]-h.x,to[2]-h.z);if(d>.3)h.r+=Math.atan2(sin(r-h.r),cos(r-h.r))*(1-Math.exp(-dt*8));live(h,dt);h.speed=1;return}
 who=h;atHeight=blocked;let open=!air&&!to.hold&&level&&act!=='go'&&d<(h.scaling?3:4.2)&&(d<1||clearPath(h.x,h.z,to[0],to[2],.2)>1-.5/d);who=atHeight=null
 if(open||there&&!air){b.away=0;h.way=null;if(h.scaling){b.act=h.scaling;b.t=0;h.scaling=null}live(h,dt);return} // the rest is a fight like any other
 if(act!=='square'&&act!=='go'){live(h,dt);return} // in the middle of a blow
 h.ended=false;h.want=to;if(!(h.lost>0))b.away=0 // no giving up while there is a way
 let old=h.way&&hypot(h.way.want[0]-to[0],h.way.want[1]-to[1],h.way.want[2]-to[2])>(d<8?1.2:3)
 if((!h.way||old)&&!(h.lost>0))plan(h)
 if(h.way&&!air){
  if(!h.scaling){h.scaling=act;h.way.i=nearest(h)}
  b.act='still';if(!walk_(h,dt,pace(h))){if(h.way.held>=.7)doubt(h.x,h.z);else h.ended=true;h.way=null} // something stands there that wasn't there before
  live(h,dt);return}
 if(h.scaling&&!h.way&&h.lost>0){b.act=h.scaling;b.t=0;h.scaling=null}
 if(!h.scaling&&!air&&h.up<footing(h.x,h.z)+.1&&!mall?.on){h.up=h.lift=undefined}
 live(h,dt);if(air)falling(h)}
// they have gone on while the way was being looked for
function nearest(h){let {list}=h.way,best=0,near=1e9;for(let i=0;i<list.length;i++){let d=hypot(list[i].x-h.x,list[i].z-h.z)+Math.abs(list[i].y-h.up);if(d<near&&(!i||straight(h,list[i]))){near=d;best=i}if(list[i].climb)break}return best}
return {live,lift,climb,limb,onWall,swing,REACH,falling,ground,move,rest,think,planning,forget,perchOf,holding,state:()=>({cells:cells.size,queue:queue.length,job:!!job})}})()
