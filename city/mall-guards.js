// Security inside the malls: what the guards notice, how they pass it on, and who comes to help them. city/interior.js
// makes one watch for each mall and calls it in every frame; city/combat.js still does the fighting. A place out in the city
// can have one too, see `own` below. city/stadium-guards.js is the first.
//
// CITY.watch(kit) returns
//   step(dt, {shut, wild})  senses, alarm and backup. shut: closed, and anyone inside is a burglar. wild: somebody has complained
//   act(h, dt)              moves a guard who isn't fighting; false when they are on their ordinary round
//   arms(h), gear()         the pose for what they hold, and the things themselves
//   noise(x, y, z, reach)   a sound that can be heard so many metres off through open air. For missions too
//   struck(h), raise(), calm(), reset(), state()
// kit.own, for a place in the city, whose shapes are only solid round the player:
//   graph(m, {put, link, ladder})  fills the map of ways at once, in place of trying out the floor. ladder(foot, top) joins
//                         two spots by a ladder, which guards go up and down one behind the other
//   sure(x, z)              are all the shapes there solid by now? If not, guards keep to the ways on the map
//   sight()                 how far a guard sees, in metres
//   reach(p, h)             where guard h goes for a player at p: p itself, or the foot of what no guard goes up. With hold:
//                         that is his post, and he stays there to guard the way down
//   help()                  the player has been out of everybody's reach for a while
//   stays(h)                this one stays at his post when all the others are called
//   entrance()              where the police come in, as {x, y, z, nx, nz}
//   called                  how the message says where the police are, if not 'in the building'
//   still()                 the seconds that the player has stood still, and arrest()
// A guard h has: aware (knows of the player), hunch (0 to 1, how near he is to noticing), duty (what he is doing) and
// radio (false once it is broken). `known` is where security believes the player to be, never more than they have seen or heard.
;(()=>{
const SIGHT=18,SEARCHING=28 // how far a guard sees in the light of the torch, and once the alarm is out, in metres
const HEARD={run:13,walk:4.5,crouch:1.2} // how far the player's steps carry, if city/ has nothing better in CITY.noise
const THROUGH=1.8,STOREY=10 // a wall makes a sound this many times further off, another floor adds so many metres
const CALL=2.8 // seconds that a call on the radio takes
const LOST=40 // seconds without a sign of the player before they give up
const ADT_IN=16,GUNS_IN=30 // seconds from the call until these arrive
const FIGHT=4 // most who fight at once; the others stand round
const OUT=[45,70] // seconds that a guard stays down
const V3=T.Vector3,chance=(a,b)=>a+Math.random()*(b-a),bend=(from,to)=>Math.atan2(sin(to-from),cos(to-from))

// ---------------------------------------------------------------- the sound of a radio, made here
{let low=0,hiss=k=>low+=((Math.random()*2-1)-low)*k
 // a squelch, a mumble behind it and a squelch
 takes.radio=[0,1].map(n=>CITY.armed.sound(.9,t=>{let edge=t<.09||t>.8?1:.22,talk=sin(2*PI*(170+40*sin(t*17+n))*t)*Math.max(0,sin(t*(23+4*n)))*.35;return hiss(.6)*edge*.6+(edge<1?talk:0)}))
 impactSounds.push(takes.radio)}

document.head.insertAdjacentHTML('beforeend',`<style>#radio9{position:absolute;left:50%;top:15%;transform:translateX(-50%);z-index:4;pointer-events:none;background:#14252ae0;color:#fff9ea;border-radius:6px;padding:9px 16px 13px;font:bold 15px Arial;overflow:hidden;white-space:nowrap}#radio9[hidden]{display:none}#radio9 i{position:absolute;left:0;bottom:0;height:5px;width:100%;transform-origin:left;background:#ff6a3d}</style>`)
document.body.insertAdjacentHTML('beforeend','<div id="radio9" role="status" hidden>A guard is calling for help<i></i></div>')
const callBox=document.getElementById('radio9'),callBar=callBox.querySelector('i')

CITY.watch=({place,scene,steps,guards,say,own=null})=>{
const {hero,solids}=onfoot,fight=CITY.combat,climbers=CITY.climbers,{armed}=CITY
let clock=0,alarm=null,known=null,seenAt=-99,assault=false,trouble=-99,extras=[],noises=[],lastNoise=null,stride=0,quiet=false
const everyone=()=>extras.length?[...guards,...extras]:guards
const low=()=>hero.tall<1.5,me=()=>({x:person.x,y:hero.y,z:person.z})
const facing=h=>h.yaw??h.r,away=h=>hypot(person.x-h.x,person.z-h.z),sure=h=>!own||own.sure(h.x,h.z)
const onFloor=(h,dt)=>{if(sure(h))climbers.ground(h,dt);if(own)h.lift=climbers.lift(h.x,h.z)}
// The baton is in the right hand once there is trouble, as city/combat.js holds it, and on the belt until then. h.club: where it is
const drawn=h=>h.baton&&(h.aware||h.brawl)&&h.duty?.k!=='radio'&&!(h.climb?.ladder&&h.climb.swing===undefined)
const manner={bones(h){if(drawn(h))fight.grip(h)},hold(h){if(drawn(h))fight.held(h,h.club)}}
for(let h of guards)Object.assign(h,{homeUp:h.up,manner,club:{position:new V3(),quaternion:new T.Quaternion(),visible:false},baton:true,spare:0,hunch:0,aware:false,duty:null,radio:true,move,pause:1.15})

// ---------------------------------------------------------------- ways through the building
// Spots a metre apart on every floor, joined where someone can walk, with the escalators as lines of their own. They
// are looked for a little in every frame, once with the shutters up and once with them down.
// Kept as plain lists of numbers, because there are a hundred thousand of them.
const CELL=1,EIGHT=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],FAR_=EIGHT.map(([i,j])=>hypot(i,j)*CELL),maps=new Map();let map=null
const cellOf=(x,z)=>(Math.floor(x/CELL)+8192)*32768+Math.floor(z/CELL)+16384
// n spots at x, y, z; to: up to eight spots next to each; more: the other links, as [spot, metres]; cells: the spots in a square,
// one after another through `next`
function newMap(){let room=4096;return {n:0,far:null,x:new Float32Array(room),y:new Float32Array(room),z:new Float32Array(room),to:new Int32Array(room*8).fill(-1),next:new Int32Array(room),cells:new Map(),more:new Map(),rungs:new Map(),ends:[],ready:false}}
function put(m,x,y,z){
 if(m.n===m.x.length)for(let k of ['x','y','z','to','next']){let was=m[k];m[k]=new was.constructor(was.length*2);if(k==='to')m[k].fill(-1);m[k].set(was)}
 let k=m.n++,c=cellOf(x,z);m.x[k]=x;m.y[k]=y;m.z[k]=z;m.next[k]=m.cells.get(c)??-1;m.cells.set(c,k);return k}
const join=(m,a,b,d)=>{let l=m.more.get(a);l?l.push([b,d]):m.more.set(a,[[b,d]])}
const at=(m,k)=>({x:m.x[k],y:m.y[k],z:m.z[k]})
// both ways between two spots, for own.graph
function link(m,a,b){for(let [p,q] of [[a,b],[b,a]]){let e=0;while(e<8&&m.to[p*8+e]>=0&&m.to[p*8+e]!==q)e++;if(e<8)m.to[p*8+e]=q;else join(m,p,q,hypot(m.x[a]-m.x[b],m.z[a]-m.z[b])+Math.abs(m.y[a]-m.y[b]))}}
function ladder(m,a,b){let l={foot:at(m,a),top:at(m,b)},d=2.5*(l.top.y-l.foot.y);m.rungs.set(a+','+b,l);m.rungs.set(b+','+a,l);join(m,a,b,d);join(m,b,a,d)}
function spotAt(m,x,y,z){for(let k=m.cells.get(cellOf(x,z))??-1;k>=0;k=m.next[k])if(Math.abs(m.y[k]-y)<1)return k;return -1}
function* lay(m){
 if(own?.graph){yield* own.graph(m,{put:(...p)=>put(m,...p),link:(a,b)=>link(m,a,b),ladder:(a,b)=>ladder(m,a,b)});m.flat=m.n;m.uneven=true;m.ready=true;return}
 let todo=[]
 for(let h of guards){let x=(Math.floor(h.homeX/CELL)+.5)*CELL,z=(Math.floor(h.homeZ/CELL)+.5)*CELL,y=solids.floor(x,z,h.homeUp+.3);if(Math.abs(y-h.homeUp)<.3&&solids.free(x,z,y,.26)&&spotAt(m,x,y,z)<0)todo.push(put(m,x,y,z))}
 while(todo.length){
  let a=todo.pop(),ax=m.x[a],ay=m.y[a],az=m.z[a]
  for(let e=0;e<8;e++){
   if(m.to[a*8+e]>=0)continue
   let [i,j]=EIGHT[e],x=ax+i*CELL,z=az+j*CELL,b=spotAt(m,x,ay,z),mx=ax+i*CELL/2,mz=az+j*CELL/2
   let y=solids.floor(x,z,ay+.3);if(Math.abs(y-ay)>.3||!onfoot.inBounds(x,z)||!solids.free(mx,mz,ay,.26)||Math.abs(solids.floor(mx,mz,ay+.3)-ay)>.3||b<0&&!solids.free(x,z,y,.26))continue
   if(b<0)todo.push(b=put(m,x,y,z))
   m.to[a*8+e]=b;m.to[b*8+EIGHT.findIndex(q=>q[0]===-i&&q[1]===-j)]=a}
  yield}
 m.flat=m.n // from here on, the escalators
 for(let e of steps){let last=-1,first=-1
  for(let q=-1.1;q<e.l+1.11;q+=(e.l+2.2)/Math.ceil((e.l+2.2)/.9)){let [x,z]=e.f.at(e.foot+e.dir*q,e.t),k=put(m,x,e.rise(clamp(q,0,e.l)),z)
   if(last>=0){let d=hypot(x-m.x[last],z-m.z[last])+Math.abs(m.y[k]-m.y[last]),up=e.way*e.dir>0;join(m,last,k,up?d:d*2);join(m,k,last,up?d*2:d)} // against the steps only if they must
   if(first<0)first=k;last=k}
  m.ends.push(first,last)}
 for(let e of m.ends){let p=at(m,e);for(let k of around(m,p,2))if(k<m.flat&&Math.abs(m.y[k]-p.y)<.3&&open_(p,at(m,k))){let d=hypot(m.x[k]-p.x,m.z[k]-p.z);join(m,e,k,d);join(m,k,e,d)}}
 m.ready=true}
function* around(m,{x,z},r){for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)for(let k=m.cells.get(cellOf(x+i*CELL,z+j*CELL))??-1;k>=0;k=m.next[k])yield k}
// level ground, or a slope, all the way from one place to another
function open_(a,b,most=99){
 let d=hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.35),y=a.y;if(d>most)return false
 for(let s=1;s<=n;s++){let x=a.x+(b.x-a.x)*s/n,z=a.z+(b.z-a.z)*s/n,f=solids.floor(x,z,y+.4);if(Math.abs(f-y)>.4||!solids.free(x,z,f,.24))return false;y=f}
 return Math.abs(y-b.y)<.6}
function nearest(p,perched){
 let best=-1,near=1e9,look=(r,under)=>{for(let k of around(map,p,r)){let up=map.y[k]-p.y,d=hypot(map.x[k]-p.x,map.z[k]-p.z)+3*Math.abs(up);if((under?up<.5&&up>-4.4:Math.abs(up)<1.4)&&d<near&&(d<.8||r>1&&!own||own&&!own.sure(p.x,p.z)||open_(p,at(map,k)))){near=d;best=k}}return best>=0}
 look(1)||look(3)||perched&&look(4,true)||own&&look(4);return best} // someone up on a roof or a counter: the floor beside it
let run=0
function route(from,to){ // a short way, as a list of places, or null. A place with .ladder is an end of one that the way goes on by
 if(!map?.ready)return null
 let a=nearest(from),b=nearest(to,true);if(a<0||b<0)return null
 let m=map,{x:X,y:Y,z:Z,to:near,more}=m;if(!m.cost){m.cost=new Float32Array(m.n);m.back=new Int32Array(m.n);m.run=new Int32Array(m.n)}
 let {cost,back,run:mark}=m,id=++run,keys_=[],heap=[],bx=X[b],by=Y[b],bz=Z[b],keen=own?1.6:1.25,left=k=>keen*(Math.sqrt((X[k]-bx)**2+(Z[k]-bz)**2)+Math.abs(Y[k]-by)) // a little too eager, which saves most of the search
 let push=(c,k)=>{let i=heap.length;heap.push(k);keys_.push(c);while(i){let p=(i-1)>>1;if(keys_[p]<=c)break;heap[i]=heap[p];keys_[i]=keys_[p];i=p}heap[i]=k;keys_[i]=c}
 let pop=()=>{let t=heap[0],k=heap.pop(),c=keys_.pop(),n=heap.length;if(n){let i=0;for(;;){let u=2*i+1;if(u>=n)break;if(u+1<n&&keys_[u+1]<keys_[u])u++;if(keys_[u]>=c)break;heap[i]=heap[u];keys_[i]=keys_[u];i=u}heap[i]=k;keys_[i]=c}return t}
 let reach=(k,t,d)=>{let e=cost[k]+d;if(mark[t]!==id&&mark[t]!==-id||e<cost[t]-1e-3){mark[t]=id;cost[t]=e;back[t]=k;push(e+left(t),t)}}
 mark[a]=id;cost[a]=0;back[a]=-1;push(left(a),a)
 while(heap.length){
  let k=pop();if(k===b){let l=[];for(let q=k,on=-1;q>=0;on=q,q=back[q]){let s=at(m,q);if(on>=0&&m.rungs.size)s.ladder=m.rungs.get(q+','+on);l.push(s)}return l.reverse()}
  if(mark[k]===-id)continue;mark[k]=-id // done with
  for(let e=0;e<8;e++){let t=near[k*8+e];if(t>=0)reach(k,t,m.uneven?Math.sqrt((X[k]-X[t])**2+(Z[k]-Z[t])**2)+Math.abs(Y[k]-Y[t]):FAR_[e])}
  let l=more.get(k);if(l)for(let [t,d] of l)reach(k,t,d)}
 return null}
function chart(ms){ // the map for the shapes that count at the moment
 let key=own||solids.current();map=maps.get(key);if(!map){maps.set(key,map=newMap());map.go=lay(map)}
 if(map.ready)return
 let until=performance.now()+ms;while(performance.now()<until)if(map.go.next().done)break}
// Takes somebody towards a place. 'there', 'going', or 'lost' when no way leads to it
let plans=0
function follow(h,to,pace,dt,near=.35){
 let d=hypot(to.x-h.x,to.z-h.z),level=Math.abs(to.y-h.up)<.8;if(level&&d<near){h.route=null;stand(h);return 'there'}
 if((h.look4=(h.look4||0)-dt)<=0){h.look4=.25+.1*Math.random();h.direct=level&&d<10&&sure(h)&&open_({x:h.x,y:h.up,z:h.z},to)}
 let aim=to
 if(!h.direct){
  let r=h.route,old=!r||hypot(r.to.x-to.x,r.to.z-to.z)+2*Math.abs(r.to.y-to.y)>(d>60?12:d>20?4:1.5)
  if(old&&clock>(h.planAt||0)&&plans<1){plans++;h.planAt=clock+chance(.8,1.3)*(d>60?3:1);let list=route({x:h.x,y:h.up,z:h.z},to);r=h.route=list?{list,i:0,to:{...to},look:0}:null;if(!r){h.stray=(h.stray||0)+1}else h.stray=0}
  if(!r){stand(h);return h.stray>2?'lost':'going'}
  while(r.i<r.list.length-1&&!r.list[r.i].ladder&&hypot(r.list[r.i].x-h.x,r.list[r.i].z-h.z)<.3)r.i++
  if((r.look-=dt)<=0&&sure(h)){r.look=.2;let here={x:h.x,y:h.up,z:h.z},most=r.i;while(most<Math.min(r.list.length-1,r.i+6)&&!r.list[most].ladder)most++;for(let k=most;k>r.i;k--)if(open_(here,r.list[k])){r.i=k;break}} // corners are cut
  let wait=atLadder(h,r,dt);if(wait)return wait
  aim=r.list[r.i];if(r.i===r.list.length-1&&hypot(aim.x-h.x,aim.z-h.z)<.3){h.route=null;if(d>2.5||!level){h.stray=3;return 'lost'}stand(h);return 'there'}}
 let dx=aim.x-h.x,dz=aim.z-h.z,l=hypot(dx,dz)||1,go=Math.min(l,pace*dt),r=Math.atan2(dx,dz)
 h.r+=bend(h.r,r)*(1-Math.exp(-dt*9));h.idle=false;h.speed=pace;h.run=pace>2.6
 if(!sure(h)){if(everyone().some(o=>o!==h&&!o.rag&&Math.abs(o.up-h.up)<1&&hypot(o.x-h.x,o.z-h.z)<.8&&(o.x-h.x)*dx+(o.z-h.z)*dz>0))go*=.7 // not side by side in one place
  h.x+=dx/l*go;h.z+=dz/l*go;h.up+=(aim.y-h.up)*go/l;h.drop=0;return 'going'} // far off: along the ways on the map
 let wide=(h.squeeze=(h.squeeze||0)-dt)>0?.05:.2 // caught on a corner, or on each other: they squeeze past
 for(let off of [0,.5,-.5,1,-1,1.5,-1.5]){
  let x=h.x+sin(r+off)*go,z=h.z+cos(r+off)*go;if(!solids.free(x,z,h.up,wide)&&solids.free(h.x,h.z,h.up,wide)||solids.floor(x,z,h.up+.45)<h.up-(h.stuck>.6?1.7:.9))continue // or down off a rail, if they have ended up on one
  if(wide===.2&&everyone().some(o=>o!==h&&!o.rag&&Math.abs(o.up-h.up)<1&&hypot(o.x-x,o.z-z)<.5&&hypot(o.x-x,o.z-z)<hypot(o.x-h.x,o.z-h.z)))continue
  h.x=x;h.z=z;h.stuck=0;ride(h,dt);return 'going'}
 h.stuck=(h.stuck||0)+dt;if(h.stuck>.35)h.squeeze=.7;if(h.stuck>1.2){h.stuck=0;h.route=null;h.direct=false}
 stand(h);return level&&d<2.6&&everyone().some(o=>o!==h&&hypot(o.x-to.x,o.z-to.z)<near+.3&&Math.abs(o.up-to.y)<1)?'there':'going'} // somebody else has that place already
const stand=h=>{h.idle=true;h.run=false;h.speed=1}

// ---------------------------------------------------------------- ladders
const RUNG=2,GAP=2.1,PLACE=1.1 // metres of ladder a second, from one climber's feet to the next one's, and from one who waits to the next
// Near the ladder that comes next on their way: they line up in front of it, and the first goes when it is free
function atLadder(h,r,dt){
 let spot=null;for(let k=r.i;k<Math.min(r.list.length,r.i+5)&&!spot;k++)if(r.list[k].ladder)spot=r.list[k]
 if(!spot||Math.abs(spot.y-h.up)>1)return null
 let q=spot.ladder,l=hypot(spot.x-h.x,spot.z-h.z);if(l>6)return null
 let first=o=>o!==h&&o.line?.q===q&&clock-o.line.t<.2&&Math.abs(o.up-h.up)<1&&(o.line.l<l||o.line.l===l&&o.step0<h.step0)
 h.line={q,l,t:clock}
 let before=everyone().filter(first).length,up=q.foot.y>=spot.y-.01
 if(before?l<PLACE*(before+.4):l<.3&&!clearOf(h,q,up)){stand(h);turnTo(h,up?q.top:q.foot,dt);return 'going'}
 if(l<.3&&!before){h.climb={ladder:q,up,over:up?0:1,t:0,stage:'up',from:[q.foot.x,q.foot.y,q.foot.z],to:[q.top.x,q.top.y,q.top.z]};h.line=null;while(r.list[r.i]!==spot)r.i++;r.i++;return 'going'}
 return null}
const onIt=(h,q)=>everyone().filter(o=>o!==h&&o.climb?.ladder===q)
const clearOf=(h,q,up)=>onIt(h,q).every(o=>o.climb.up===up&&(up?o.up-q.foot.y:q.top.y-o.up)>GAP)
// Up or down it, hand over hand, and over the edge at the top. h.climb: {ladder, up, over: 0 at its foot, 1 on the floor above},
// with stage, from and to for the kick from above, as in city/climbers.js.
// Under a player who is on it, or who stands at the top of it, they stop and go for the legs. A kick from above throws them off (city/chasers.js)
function rungs(h,dt){
 let c=h.climb,{foot,top}=c.ladder,wall=Math.atan2(top.x-foot.x,top.z-foot.z),was=h.up,L=hypot(top.x-foot.x,top.z-foot.z)
 if(h.brawl){dismiss(h);h.duty={k:'chase',t:0}}
 h.stuck=h.drop=0;h.from=undefined;h.run=false;h.r+=bend(h.r,wall)*(1-Math.exp(-dt*12));h.pose_??=0
 let by=(p,far)=>hypot(person.x-p.x,person.z-p.z)<far,out=fight.state().out
 // down again, when the player is back down there or somebody above has turned round
 if(c.up&&!c.over&&(known&&known.y<Math.min(foot.y+1,h.up-1.2)&&clock-seenAt<3||onIt(h,c.ladder).some(o=>!o.climb.up&&o.up>h.up))){c.up=false;h.route=null}
 c.hold=c.up&&!out&&!(c.pass>clock)&&!c.over&&(by(foot,.9)||by(top,.8))&&hero.y>h.up+.5&&hero.y<top.y+1
 let edge=c.over>0&&c.over<1||c.over===1&&h.up>=top.y-.01||c.up&&h.up>=top.y-.01
 if(c.up&&!edge){
  let most=top.y;for(let o of onIt(h,c.ladder))if(o.up>h.up)most=Math.min(most,o.up-GAP)
  if(c.hold)most=Math.min(most,hero.y-climbers.REACH)
  h.up=most<h.up?Math.max(foot.y,most,h.up-RUNG*dt):Math.min(most,h.up+RUNG*dt)
 }else if(!edge){
  let least=foot.y;for(let o of onIt(h,c.ladder))if(o.up<h.up)least=Math.max(least,o.up+GAP)
  h.up=Math.max(Math.min(h.up,least),h.up-RUNG*dt);if(h.up<=foot.y+.01){h.up=foot.y;h.climb=null}
 }else{ // between the ladder and the floor
  c.over=clamp(c.over+(c.up?1:-1)*1.3*dt/L,0,1);h.up=top.y;if(c.up&&c.over===1)h.climb=null}
 let k=c.over,ease_=1-Math.exp(-dt*9),x=foot.x+(top.x-foot.x)*k,z=foot.z+(top.z-foot.z)*k;h.x+=(x-h.x)*(edge?1:ease_);h.z+=(z-h.z)*(edge?1:ease_)
 let hangs=h.climb&&!edge;h.idle=hangs;h.speed=1.05;h.step+=dt*(hangs?1:6.3)
 h.pose_+=(h.up-was)*4.6;c.t+=Math.abs(h.up-was);if(c.t>1.1){c.t=0;impactSound('climb',3,h)}
 h.lift=climbers.lift(h.x,h.z);pose(h)
 if(hangs){climbers.onWall(h);climbers.swing(h,dt);if(c.hit&&hero.grounded)c.pass=clock+1.6}} // the way is free for a moment
// Nobody stands inside somebody else
function apart(h,dt){
 if(h.climb||h.rag||!sure(h))return
 for(let o of everyone()){
  if(o===h||o.rag||o.climb||Math.abs(o.up-h.up)>1)continue
  let dx=h.x-o.x,dz=h.z-o.z,d=hypot(dx,dz);if(d>=.64)continue
  if(d<.02){dx=sin(h.step0*7);dz=cos(h.step0*7);d=1}
  let l=Math.min(.64-hypot(h.x-o.x,h.z-o.z),1.1*dt),r=Math.atan2(dx,dz)
  for(let off of [0,.8,-.8,1.5,-1.5]){let x=h.x+sin(r+off)*l,z=h.z+cos(r+off)*l;if(!solids.free(x,z,h.up,.2)||Math.abs(solids.floor(x,z,h.up+.45)-h.up)>.45)continue;h.x=x;h.z=z;return}}}

// ---------------------------------------------------------------- a player out of reach
// On a roof, a wall or a kiosk where nobody follows, they don't crowd together below: each takes a place of his own on
// another side, so that every way down is watched, and they shout.
const SIDES=12,ROUND=34,HELP=18 // places round the player, how far off at most, and seconds until they call for help
let ring_=null,above=0
function sides(p,y){
 if(ring_&&hypot(p.x-ring_.x,p.z-ring_.z)<2.5&&Math.abs(y-ring_.y)<1.5||ring_&&clock-ring_.t<1)return ring_.list
 let near=Array(SIDES).fill(null),m=map
 for(let k=0;k<m.flat;k++){let dx=m.x[k]-p.x,dz=m.z[k]-p.z;if(Math.abs(dx)>ROUND||Math.abs(dz)>ROUND||Math.abs(m.y[k]-y)>3)continue
  let d=hypot(dx,dz),s=Math.floor((Math.atan2(dx,dz)/(2*PI)+.5)*SIDES)%SIDES;if(d>1.6&&d<ROUND&&!(near[s]?.d<=d))near[s]={...at(m,k),d}}
 let list=[];for(let s of near.filter(Boolean).sort((a,b)=>a.d-b.d))if(list.every(o=>hypot(o.x-s.x,o.z-s.z)>1.3))list.push(s)
 ring_={x:p.x,y,z:p.z,t:clock,list};return list}
const shoutUp=h=>{if(h.sees&&clock>(shoutUp.at||0)){shoutUp.at=clock+chance(4,8);CITY.tempers?.shout(h,'comedown')}}
const watchFrom=(h,to,dt)=>{let r=follow(h,to,4.2,dt,.7);if(r!=='going'){stand(h);turnTo(h,known||me(),dt);shoutUp(h)}return r}
const tooHigh=h=>Math.abs(hero.y-h.up)>1.3&&(hero.grounded||climbers.holding())
// Whether h watches from below. to: where he would go; how: what follow() has just said about the way there
function besiege(h,to,dt,how){
 let s=h.siege,p=known||me()
 if(!s){if(!how||how==='going'&&!everyone().some(o=>o.siege&&hypot(h.x-to.x,h.z-to.z)<5)||Math.abs(p.y-h.up)<1.3||clock-seenAt>4||!map?.ready)return false;s=h.siege={x:p.x,y:p.y,z:p.z,at:null}}
 if(hypot(p.x-s.x,p.z-s.z)>4||Math.abs(p.y-s.y)>1.5||clock-seenAt>15||Math.abs(p.y-h.up)<1.3){h.siege=null;return false}
 if(!s.at||s.shut&&clock>s.shut){
  let list=sides(p,to.y),free=list.filter(q=>!everyone().some(o=>o!==h&&o.siege?.at===q)&&!(s.shut&&q===s.at));s.shut=0
  s.at=(free.length?free:list).reduce((a,b)=>!a||hypot(b.x-h.x,b.z-h.z)<hypot(a.x-h.x,a.z-h.z)?b:a,null);if(!s.at){h.siege=null;return false}}
 if(watchFrom(h,s.at,dt)==='lost')s.shut||=clock+1
 return true}
// the floor under their feet, and the steps of an escalator that carry them along
function ride(h,dt){for(let e of steps){let [s,t]=e.f.to(h.x,h.z),q=(s-e.foot)*e.dir;if(q<.1||q>e.l||Math.abs(t-e.t)>.52||Math.abs(h.up-e.rise(q))>.5)continue
 let v=e.way*.55*dt,x=h.x+e.f.dx*v,z=h.z+e.f.dz*v;if(solids.free(x,z,h.up,.2)){h.x=x;h.z=z}return}}
const turnTo=(h,p,dt,rate=6)=>{h.r+=bend(h.r,Math.atan2(p.x-h.x,p.z-h.z))*(1-Math.exp(-dt*rate))}

// ---------------------------------------------------------------- seeing and hearing
function noise(x,y,z,reach){noises.push({x,y,z,reach})}
function listen(dt){ // what the player has done since the last frame
 let n=CITY.noise;if(n){if(lastNoise!==null&&n.n!==lastNoise)noise(n.x,n.y,n.z,n.reach);lastNoise=n.n;return}
 let pace=hypot(vx,vz);if(!hero.grounded||pace<.4){stride=Math.min(stride,.5);if(hero.grounded&&listen.air>.35)noise(person.x,hero.y,person.z,Math.min(20,6+12*listen.air));listen.air=hero.grounded?0:(listen.air||0)+dt;return}
 stride+=pace*dt;if(stride>(pace>4.2?1.5:.75)){stride=0;noise(person.x,hero.y,person.z,pace>4.2?HEARD.run:low()?HEARD.crouch:HEARD.walk)}}
function hears(h,o){
 let dx=o.x-h.x,dz=o.z-h.z,d=hypot(dx,dz);if(d>o.reach)return 0
 let up=Math.abs(o.y-h.up)>2.5;if(up)d+=STOREY;else if(d>1&&solids.first(h.x,h.z,dx/d,dz/d,d-.3,h.up+1.5))d*=THROUGH
 return Math.max(0,1-d/o.reach)}
function sense(h,dt){
 let b=h.brawl;if(h.rag||b&&(b.out||b.rise||b.lay)){h.hunch=0;return}
 let d=away(h),dy=Math.abs(hero.y-h.up)
 if(b?.fights&&d<7&&dy<2.8){found(h);return}
 if(own&&d>60){h.sees=false;h.hunch=Math.max(0,h.hunch-dt*.1);return}
 for(let o of noises){let loud=hears(h,o);if(!loud)continue
  h.source={x:o.x,y:o.y,z:o.z};h.hunch=Math.max(h.hunch,Math.min(.85,h.hunch+.22+.45*loud))
  if(h.aware||alarm&&loud>.3){known={...h.source};seenAt=clock}}
 if((h.look3-=dt)>0)return
 let gap=.15;h.look3=gap
 let r=facing(h),ahead=((person.x-h.x)*sin(r)+(person.z-h.z)*cos(r))/(d||1),far=own?own.sight()*(alarm?1.5:1):alarm?SEARCHING:SIGHT
 let sees=d<far&&dy<(own?9:2.8)&&(ahead>(alarm?.2:.5)||d<2.2&&ahead>-.1)&&armed.sees(h);h.sees=sees
 if(sees){h.hunch+=gap*(d<3?9:3.4*(1-d/(far+4)))*(low()?.55:1)*(alarm?3:1);h.source=me();if(h.hunch>=1||h.aware)found(h)}
 else h.hunch=Math.max(0,h.hunch-gap*(h.duty?.05:.14))}
function found(h){
 known=me();seenAt=clock;h.hunch=1;if(h.aware)return
 h.aware=true;h.markAt=clock;if(h.pistol||h.crew)return
 let calling=guards.some(o=>o.duty?.k==='radio')
 if(!alarm&&h.radio&&!calling&&!h.brawl){h.duty={k:'radio',t:0};impactSound('radio',7,h);say('Security! Stop right there!',3)}
 else if(!h.brawl)h.duty={k:'chase',t:0}}

// ---------------------------------------------------------------- the alarm
function raise(h){
 if(alarm)return
 alarm={at:clock,adt:false,guns:false};known??=me();seenAt=clock
 say(h?'The call got through. All of security is after you':'Security has been called',5);impactSound('radio',12,h||person)
 for(let g of guards)if(!g.rag&&!g.brawl&&g.duty?.k!=='chase'&&!own?.stays(g))g.duty={k:'chase',t:-chance(.2,1.2)}}
function calm(text){
 alarm=null;known=null;assault=false;trouble=-99
 above=0;for(let h of guards){h.aware=false;h.hunch=0;h.sees=false;h.siege=null;if(h.brawl&&!h.rag&&!h.brawl.out&&!h.brawl.rise&&!h.brawl.lay&&h.brawl.act!=='tossed')dismiss(h);if(!h.brawl&&!h.rag&&h.duty)h.duty={k:'home',t:0}}
 for(let h of extras){h.aware=false;h.sees=false;if(h.brawl&&!h.rag&&!h.brawl.out&&!h.climb)dismiss(h);h.duty={k:'leave',t:0}}
 if(text)say(text,4)}
// Every blow of the player that lands, from city/response.js. Whoever sees it, or hears it close by, knows
function struck(h){
 assault=true;trouble=clock+25;noise(h.x,h.up||0,h.z,8)
 if(h.duty?.k==='radio'){h.radio=false;h.duty=null;callBox.hidden=true;say('You stopped the call',3)}
 if(h.guard)h.hitBy=clock}
function step(dt,{shut,wild}){
 clock+=dt;plans=0;chart(2.5);listen(dt)
 if(fight.state().out){if(haul)hero.held=false;haul=null;noises=[];callBox.hidden=true;return}
 if(!known)known=null
 let on=shut||wild||alarm||clock<trouble;quiet=!on
 if(on){
  if(wild&&!alarm)raise()
  for(let h of everyone())sense(h,dt)
  if(alarm){
   let t=clock-alarm.at;if(!own){if(t>ADT_IN&&!alarm.adt&&map?.ready)alarm.adt=comeIn('adt');if(t>GUNS_IN&&!alarm.guns&&map?.ready)alarm.guns=comeIn('guns')}
   if(!wild&&clock-seenAt>LOST&&(own||t>GUNS_IN+LOST))calm('They have lost you')}
 }else if(guards.some(h=>h.aware||h.duty&&h.duty.k!=='home'))calm()
 noises=[]
 for(let h of guards)if(h.duty?.k==='radio'&&(h.rag||h.brawl)){h.radio=false;h.duty=null}
 let c=guards.find(h=>h.duty?.k==='radio');callBox.hidden=!c;if(c)callBar.style.transform=`scaleX(${clamp(c.duty.t/CALL,0,1)})`
 for(let h of [...extras])if(h.gone){extras.splice(extras.indexOf(h),1);remove(h)}
 if(extras.some(h=>h.want&&h.crew))climbers.think(2.5)
 if(haul)down(dt)
 // still up there, where nobody gets to him
 if(own?.help&&alarm){above=everyone().some(h=>h.siege)?above+dt:Math.max(0,above-dt*.3);if(above>HELP){above=-1e9;own.help()}}}

// ---------------------------------------------------------------- on their feet
const fighters=()=>everyone().filter(h=>h.brawl?.fights&&!h.brawl.out&&!h.pistol).length
function dismiss(h){ // out of a fight where they stand, and not sent home by city/combat.js
 let {homeX,homeZ,homeUp}=h;if(h.steer||h.scaling)h.steer=h.scaling=null
 Object.assign(h,{homeX:h.x,homeZ:h.z,homeUp:h.up});h.brawl.back=true;fight.release(h);Object.assign(h,{homeX,homeZ,homeUp,idle:true,run:false,speed:1,route:null})}
function act(h,dt){
 if(h.climb?.ladder){rungs(h,dt);return true}
 if(!h.duty&&extras.includes(h))h.duty={k:alarm?'chase':'leave',t:0} // they have no round to go back to, and lose their duty when they are knocked out
 let d=h.duty;if(!d&&h.hunch>.34&&h.source&&!quiet)d=h.duty={k:'look',t:0}
 if(!d)return false
 d.t+=dt;onFloor(h,dt)
 if(d.t<0)stand(h)
 else if(d.k==='look'){stand(h);turnTo(h,h.source,dt);if(d.t>1.5)h.duty=h.hunch>.5?{k:'check',t:0,to:{...h.source}}:d.t>2.6?null:d}
 else if(d.k==='check'){
  if(h.source&&h.hunch>.6&&hypot(h.source.x-d.to.x,h.source.z-d.to.z)>2){d.to={...h.source};d.at=0}
  if(!d.at){let r=follow(h,d.to,1.55,dt,1);if(r!=='going'||d.t>25)d.at=d.t}
  else{stand(h);h.r+=dt*1.3*sin((d.t-d.at)*1.7)*1.6;if(d.t-d.at>4.2)h.duty={k:'home',t:0}}}
 else if(d.k==='radio'){stand(h);turnTo(h,known||me(),dt);if(d.t>CALL){h.duty={k:'chase',t:0};raise(h)}}
 else if(d.k==='chase')h.pistol?cover(h,dt):chase(h,dt)
 else if(d.k==='home'){let r=follow(h,{x:h.homeX,y:h.homeUp,z:h.homeZ},1.3,dt,.3)
  if(r==='there'||r==='lost'&&away(h)>25){Object.assign(h,{x:h.homeX,z:h.homeZ,up:h.homeUp,leg:h.homeLeg,along:0,idle:false,run:false,speed:1.05,duty:null,hunch:0,drop:0})}}
 else if(d.k==='leave'){let r=follow(h,h.door,h.pistol?1.6:2,dt,.8);if(r!=='going'||d.t>60)h.gone=true}
 if(h.pistol&&d.k!=='chase')armed.step(h,dt)
 if(h.climb?.ladder){rungs(h,0);return true}
 apart(h,dt);h.step+=dt;pose(h);return true}
function chase(h,dt){
 let d=h.duty,near=away(h),level=Math.abs(hero.y-h.up)<1.1,to=known||me();if(own)to=own.reach(to,h)
 if(h.sees&&near<5&&level&&(h.look5=(h.look5||0)-dt)<=0){h.look5=.2
  if(fighters()<FIGHT&&open_({x:h.x,y:h.up,z:h.z},me())){let b=fight.involve(h,true);b.wait=.15;h.steer=false;h.duty=null;if(h.crew)b.pace=4.7;return}}
 let dy=Math.abs(hero.y-h.up);if(h.crew&&alarm&&near<11&&clock-seenAt<4&&(dy>1.1&&dy<4.2||climbers.perchOf())){fight.involve(h,true).wait=.15;h.steer=false;h.duty=null;h.brawl.pace=4.7;return} // crewMove() takes them up
 if(h.sees&&near<4&&fighters()>=FIGHT){stand(h);turnTo(h,me(),dt);return} // no room: they stand round
 if(to.hold){h.siege=null;d.sweep=d.to=null;watchFrom(h,to,dt);return}
 if(besiege(h,to,dt))return
 if(d.sweep){stand(h);h.r+=dt*2.4*sin(d.sweep*2.2);if((d.sweep-=dt)<=0){d.sweep=0;d.to=null
   let l=map?.ready?[...around(map,to,14)].filter(k=>Math.abs(map.y[k]-to.y)<6):[];if(l.length)d.to=at(map,l[Math.floor(Math.random()*l.length)])} // where could they be?
  if(clock-seenAt<.5)d.sweep=d.to=null;return}
 if(clock-seenAt<.5)d.to=null
 let r=follow(h,d.to||to,d.to?2.4:4.6,dt,d.to?.5:.9);if(!d.to&&besiege(h,to,dt,r))return
 if(r==='there'&&!h.sees)d.sweep=chance(1.6,2.8)
 else if(r==='lost'){if(h.sees)turnTo(h,me(),dt);else d.sweep=chance(1.5,3);h.stray=0}}
// In a fight: this comes in place of CITY.combat.live(), which it calls. They keep to the floor that is under them, so a body
// that goes over a railing falls, and they run after the player instead of walking on air.
function move(h,dt){
 let b=h.brawl;if(!b)return
 let busy=b.rise||b.lay||b.out||h.rag||b.act==='tossed'||b.act==='stun'||b.act==='down'
 if(h.climb?.ladder){if(busy)h.climb=null;else{rungs(h,dt);return}}
 if(busy){
  if(h.steer){h.steer=false}h.shoved=b.act!=='down'||h.shoved
  if(b.out&&!h.slept){h.slept=true;b.wait=chance(...OUT);h.aware=false;h.duty=null}
  if(h.rag&&h.slept&&b.wait<30&&b.t<1)b.wait=chance(...OUT)
  if(b.act!=='tossed'&&sure(h))climbers.ground(h,dt);climbers.live(h,dt);return}
 h.slept=false
 if(b.act==='leave'||!b.fights){let hp=b.hp;dismiss(h);if(h.pistol)h.grit=Math.max(1,hp);h.duty={k:alarm||h.aware?'chase':'home',t:0};h.hunch=0;pose(h);return}
 if(sure(h))climbers.ground(h,dt)
 if(h.pistol){armed.step(h,dt);if(b.act==='square'||b.act==='still'){h.grit=Math.max(1,b.hp);dismiss(h);h.aware=true;h.duty={k:'chase',t:0};pose(h);return}climbers.live(h,dt);return}
 let p=me(),d=away(h),level=Math.abs(p.y-h.up)<1.1
 if(b.act==='square'||h.steer){
  if((h.look5=(h.look5||0)-dt)<=0){h.look5=.2
   let direct=level&&d<(h.steer?4.5:7)&&(d<1.3||open_({x:h.x,y:h.up,z:h.z},p));if(direct&&h.steer){h.steer=false;b.act='square';b.t=0}else if(!direct&&!h.steer){h.steer=true;b.act='still'}
   if(!direct&&(d>14||clock-seenAt>2||own&&tooHigh(h))){dismiss(h);h.duty={k:'chase',t:0};pose(h);return}}
  if(h.steer){b.away=0;follow(h,known||p,b.pace,dt,.8);if(h.idle)turnTo(h,p,dt);h.idle=false}}
 climbers.live(h,dt)}

// ---------------------------------------------------------------- backup
// Up on a kiosk or a counter ADT take hold of the player, and both go down to the floor beside it. Stepping away in time stops it.
const SEIZE=.6,HAUL=.75
let haul=null
function seize(h,dt,d){
 let b=h.brawl;if(haul||!hero.grounded||hero.held||hero.dodge||d>1.35||Math.abs(hero.y-h.up)>.6||fight.state().out){h.grip4=0;return false}
 if((h.grip4=(h.grip4||0)+dt)<SEIZE)return false
 let k=nearest(me(),true);if(k<0)return false
 let to=at(map,k);if(hero.y-to.y<1.1)return false
 h.grip4=0;haul={h,t:0,from:me(),to};b.act='still';b.arm=0;b.push=null;hero.held=true;impactSound('punch',5,h);say('ADT have pulled you down',4);return true}
function down(dt){
 let {h,from,to}=haul,t=haul.t+=dt,p=Math.min(1,t/HAUL),y=from.y+.25*sin(p*PI)+(to.y-from.y)*p*p,l=hypot(to.x-from.x,to.z-from.z)||1
 person.set(from.x+(to.x-from.x)*p,person.y,from.z+(to.z-from.z)*p);hero.y=hero.top=hero.took=y;vx=vz=vy=0
 h.x=person.x+(to.x-from.x)/l*.6;h.z=person.z+(to.z-from.z)/l*.6;h.up=y;h.drop=0;h.px=undefined
 if(p<1&&!h.rag)return
 hero.held=false;hero.x=NaN;hero.jolt=-4;let foot=solids.floor(h.x,h.z,to.y+.5);if(!solids.free(h.x,h.z,foot,.2)){h.x=to.x;h.z=to.z}h.up=to.y
 if(h.brawl&&!h.rag){h.brawl.act='square';h.brawl.t=0;h.brawl.wait=.9;h.scaling=null}
 haul=null;impactSound('land',9,person);fight.hurt(.12)}
const crewMove=(h,dt)=>{
 let b=h.brawl,d=away(h),dy=Math.abs(hero.y-h.up),perch=climbers.perchOf(),busy=b.rise||b.lay||b.out||h.rag||b.act==='tossed'||b.act==='stun'||b.act==='down'
 if(haul?.h===h){fight.live(h,dt);return}
 if(!busy&&!h.climb&&seize(h,dt,d))return
 if(h.climb||!busy&&b.act!=='leave'&&d<14&&(dy>1.1&&dy<4.2||perch)&&alarm){ // up after the player, by the shortest way
  if(h.steer){h.steer=false;b.act='square'}
  climbers.move(h,dt,()=>perch?Object.assign([perch.x,perch.foot,perch.z],{hold:perch}):hero.grounded||h.climb?[person.x,hero.y,person.z]:h.want,()=>b.pace);return}
 if(h.scaling){b.act=h.scaling;b.t=0;h.scaling=h.way=null}
 move(h,dt)}
// They come in by a door that the player can't see, as near as there is one
function comeIn(kind,two=(kind==='adt'?CITY.response:CITY.police)?.crew){
 if(!two||!folk[two[0].look])return true
 let o=own?{at:own.entrance()}:doorFor();o.d??=o.at
 two.forEach((h,i)=>{
  let side=(i?1:-1)*.7,x=o.at.x-o.d.nz*side,z=o.at.z+o.d.nx*side;if(sure({x,z})&&!solids.free(x,z,o.at.y,.26)){x=o.at.x;z=o.at.z}
  Object.assign(h,{x,z,up:o.at.y,homeX:x,homeZ:z,homeUp:o.at.y,r:Math.atan2(-o.d.nx,-o.d.nz),yaw:undefined,px:undefined,hit:null,rag:null,brawl:null,siege:null,line:null,grit:kind==='adt'?9+Math.floor(Math.random()*3):6,baton:kind==='adt',spare:0,duty:{k:'chase',t:-i*.4},door:{...o.at},gone:false,aware:false,hunch:0,look3:0,sees:false,route:null,steer:false,scaling:null,climb:null,want:null,lift:0,drop:0,lost:0,pointing:false,slept:false,direct:false,look4:0,stray:0})
  h.was_??=h.move;h.move=kind==='adt'?crewMove:move;h.down=false
  extras.push(h);people.push(h)})
 climbers.forget()
 {let spot_=own?.called||'in the building';say(kind==='adt'?'ADT armed response is in the building':assault?`The police are ${spot_}, and they will shoot`:`The police are ${spot_}. Don\u2019t fight`,5)};impactSound('radio',9,person)
 return true}
function doorFor(){
 let doors=place.doors.map(d=>({d,at:{x:d.in[0],y:place.levels[d.level||0],z:d.in[1]}})).map(o=>({...o,far:hypot(o.at.x-person.x,o.at.z-person.z)})).sort((a,b)=>a.far-b.far)
 let hid=o=>o.far>45||o.far>16&&(Math.abs(o.at.y-hero.y)>3||clearPath(person.x,person.z,o.at.x,o.at.z,.4)<1),o=doors.find(o=>hid(o)&&route(o.at,known||me()))||doors.at(-1)
 return o}
function remove(h){if(h.brawl)dismiss(h);let i=people.indexOf(h);if(i>=0)people.splice(i,1);h.duty=h.rag=null;h.climb=h.scaling=h.want=null;if(h.was_){h.move=h.was_;h.was_=null;climbers.rest(h)}}
// The two officers of city/police.js keep their distance and hold the player at gunpoint. They shoot only at someone who
// has laid hands on security, after a moment of aiming that shows, and running, sliding or getting behind something helps.
// Where the place has it, they arrest somebody who stands still: the nearest of them walks up.
function cover(h,dt){
 let d=away(h),fierce=!!CITY.police?.fierce,still=own&&!fierce?own.still():0 // nobody arrests who has just shot at them
 if(still>1&&h.sees&&Math.abs(hero.y-h.up)<1.1&&!extras.some(o=>o!==h&&o.pistol&&!o.brawl&&!o.rag&&away(o)<d)){
  h.pointing=true;armed.step(h,dt,'point');if(d<1.7){stand(h);turnTo(h,me(),dt,9);if(still>2)own.arrest();return}
  follow(h,me(),d>6?3.2:1.8,dt,1.4);return}
 if(!h.sees||d>(h.pointing?17:11)||Math.abs(hero.y-h.up)>2.8||fight.state().out){
  h.pointing=false;armed.step(h,dt);if(d<6&&Math.abs(hero.y-h.up)<1.1&&armed.sees(h)){stand(h);turnTo(h,me(),dt,9)}else{let to=own?own.reach(known||me(),h):known||me();if(!besiege(h,to,dt)){let r=follow(h,to,3.8,dt,1.5);if(!besiege(h,to,dt,r)&&r==='there')h.r+=dt*1.5}}return}
 h.siege=null
 stand(h);turnTo(h,me(),dt,9);if(!h.pointing){h.pointing=true;if(!assault)say('Police! Stay where you are!',3)}
 if(armed.step(h,dt,(assault||fierce)&&still<1?'fire':'point'))noise(h.x,h.up,h.z,40)}

// ---------------------------------------------------------------- what they hold
const a1=new V3(),a2=new V3(),a3=new V3(),UP_=new V3(0,1,0),FWD=new V3(0,0,1),one=new V3(1,1,1),turn_=new T.Quaternion(),mat=new T.Matrix4()
const night_=()=>shining
let shining=false
function arms(h){ // on top of the walking pose. 9 to 11 is their right arm, 12 to 14 their left
 if(h.climb?.ladder)return
 if(h.pistol){armed.pose(h);return}
 let b=h.brawl;if(h.rag||b&&b.act!=='still'||h.climb||h.crew)return
 let {q,scale:k,body:B}=h,r=facing(h),s=sin(r),c=cos(r),A=(B?B.upper:.28)*k,E=(B?B.fore:.25)*k,mx=(q[9].x+q[12].x)/2,my=(q[9].y+q[12].y)/2,mz=(q[9].z+q[12].z)/2
 let hand=(j,a,y,f)=>{a1.set(mx+(c*a+s*f)*k,my+y*k,mz+(-s*a+c*f)*k);a2.set(c*(j===9?-.6:.6),-1,-s*(j===9?-.6:.6));fight.reach(q,j,a1.clone(),a2.clone(),A,E)}
 if(shining)hand(12,.2,h.run?-.2:-.27,.36)
 if(h.duty?.k==='radio')hand(9,-.09,.13,.2)
 h.fists=.95}
const metal=(...parts)=>{ // [radius, radius at the far end, from, to, colour, flat] along +z
 let p=[],c=[],n=[],ix=[];for(let [r,r1,a,b,colour,w] of parts){let g=w?new T.BoxGeometry(r*2,r1*2,b-a).translate(w===1?0:w,0,(a+b)/2):new T.CylinderGeometry(r1,r,b-a,9).rotateX(PI/2).translate(0,0,(a+b)/2),o=p.length/3,q=new T.Color(colour)
  p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)c.push(q.r,q.g,q.b);for(let i of g.index.array)ix.push(i+o)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);return g}
let kit_=null
function makeKit(){
 let most=guards.length+4,add=(g,m,order=0)=>{let o=new T.InstancedMesh(g,m,most);o.count=0;o.frustumCulled=false;o.renderOrder=order;if(own)Object.assign(o.userData,{still:true,solid:false});scene.add(o);return o}
 let solid=new T.MeshLambertMaterial({vertexColors:true}),fade=(g,k)=>{let p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){let v=k(p.getX(i),p.getY(i),p.getZ(i));c.push(v,v*.93,v*.78)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g}
 let light=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
 let cone=new T.ConeGeometry(1,1,20,6,true);cone.translate(0,-.5,0);cone.rotateX(-PI/2) // from the torch towards +z
 let disc=new T.CircleGeometry(1,24);disc.rotateX(-PI/2)
 kit_={torch:add(metal([.017,.017,-.1,.09,0x24272b],[.02,.029,.09,.15,0x3a3e44]),solid),lens:add(new T.CircleGeometry(.026,12).translate(0,0,.152),new T.MeshBasicMaterial({color:0xfff3cf,side:T.DoubleSide})),
  baton:add(metal([.0165,.0165,-.09,.09,0x15161a],[.0135,.0135,.09,.47,0x1b1d21]),solid),radio:add(metal([.028,.017,-.06,.06,0x1a1c20,1],[.005,.005,.06,.17,0x101114]),solid),
  beam:add(fade(cone,(x,y,z)=>.036*(1-Math.min(1,z))**1.5),light,4),pool:add(fade(disc,(x,y,z)=>.2*(1-Math.min(1,hypot(x,z)))),light,4)}
 // a mark over the head of somebody who is about to notice, or has
 let mark=(s,colour)=>new T.SpriteMaterial({map:(()=>{let e=document.createElement('canvas');e.width=e.height=64;let g=e.getContext('2d');g.font='900 58px Arial';g.textAlign='center';g.textBaseline='middle';g.lineWidth=9;g.strokeStyle='#14252a';g.strokeText(s,32,34);g.fillStyle=colour;g.fillText(s,32,34);return new T.CanvasTexture(e)})(),transparent:true,depthWrite:false})
 kit_.marks=[mark('?','#ffc93c'),mark('!','#ff6a3d')];kit_.sprites=[]}
const set=(k,p,dir,sx=1,sy=sx,sz=sx)=>{let o=kit_[k];if(o.count>=o.instanceMatrix.count)return;turn_.setFromUnitVectors(FWD,a3.copy(dir).normalize());mat.compose(p,turn_,one.set(sx,sy,sz));o.setMatrixAt(o.count++,mat)}
function gear(dark){
 shining=dark;if(!kit_)makeKit()
 for(let k in kit_)if(kit_[k].isMesh)kit_[k].count=0
 let used=0,p=new V3(),dir=new V3(),fore=new V3()
 for(let h of everyone()){
  let far=hypot(h.x-cam.position.x,h.z-cam.position.z);if(far>70||!h.body)continue
  let {q,scale:k}=h,r=facing(h),s=sin(r),c=cos(r),b=h.brawl,limp=h.rag||b&&(b.rise||b.lay||b.act==='tossed'||b.act==='down')
  let hold=(j,out=.085)=>{fore.subVectors(q[j],q[j-1]).normalize();p.copy(q[j]).addScaledVector(fore,out*k);p.y+=h.up+(own?0:h.lift||0)}
  if(!h.crew&&!h.pistol){
   if(dark){
    hold(14);if(limp)dir.copy(fore)
    else if(h.aware&&h.sees)dir.set(person.x-p.x,hero.y+1-p.y,person.z-p.z).normalize()
    else{let sweep=h.duty?.k==='radio'?0:.22*sin(clock*.9+h.step0*4),w=r+sweep;dir.set(sin(w)*cos(.17),-sin(.17),cos(w)*cos(.17));if(b)dir.y=-.08}
    set('torch',p,dir,k);set('lens',p,dir,k)
    if(far<55){ // the light stops at a wall, and lies on the floor where the beam meets it
     let flat=hypot(dir.x,dir.z)||1e-3,reach=7;p.addScaledVector(dir,.15*k)
     let wall=far<35&&solids.first(p.x,p.z,dir.x/flat,dir.z/flat,reach,Math.max(h.up+.12,p.y+dir.y*2)),at=typeof wall==='number'?wall:Array.isArray(wall)?wall[0]:wall?.s??(wall?2.5:reach),l=Math.max(.6,Math.min(reach,at/flat)),wide=1.25*l/7
     let y0=p.y;set('beam',p,dir,wide,wide,l)
     let t=dir.y<-.02?(y0-h.up-.03)/-dir.y:99;if(t*flat<at&&t<14){dummy.position.set(p.x+dir.x*t,h.up+.035,p.z+dir.z*t);let w=.16+.18*t;dummy.rotation.set(0,Math.atan2(dir.x,dir.z),0,'YXZ');dummy.scale.set(w*1.1,1,Math.min(2.6,w/Math.max(.3,-dir.y*3)));dummy.updateMatrix();if(kit_.pool.count<kit_.pool.instanceMatrix.count)kit_.pool.setMatrixAt(kit_.pool.count++,dummy.matrix)}}}
   if(h.duty?.k==='radio'&&!limp){hold(11,.07);set('radio',p,dir.set(0,1,0).addScaledVector(a2.set(s,0,c),.15),k)}
   if(drawn(h)){p.copy(h.club.position);p.y+=own?0:h.lift||0;set('baton',p,dir.copy(UP_).applyQuaternion(h.club.quaternion),k)}
   else if(h.baton||h.spare){p.copy(q[3]).add(a2.set(-c*.09,.04,s*.09));p.y+=h.up;set('baton',p,limp?dir.subVectors(q[4],q[3]):dir.set(-s*.12,-1,-c*.12),k)}}
  let mark=limp?-1:h.aware&&clock-(h.markAt||-9)<1.8||h.duty?.k==='radio'?1:!h.aware&&!quiet&&h.hunch>.3?0:-1
  if(mark>=0&&far<40){let o=kit_.sprites[used]??=(()=>{let o=new T.Sprite(kit_.marks[0]);o.userData.solid=false;scene.add(o);return o})();used++;o.visible=true;o.material=kit_.marks[mark];o.position.set(q[2].x,q[2].y+h.up+.42,q[2].z);o.scale.setScalar(clamp(far*.03,.26,.6)*(mark?1:.7+.5*h.hunch))}}
 for(let i=used;i<kit_.sprites.length;i++)kit_.sprites[i].visible=false
 for(let k in kit_){let o=kit_[k];if(o.isMesh){o.visible=o.count>0;if(o.count)o.instanceMatrix.needsUpdate=true}}}

// everyone back on their round, as if the player had never been here
function reset(){
 if(haul){haul=null;hero.held=false}
 ring_=null;above=0;for(let h of [...extras])remove(h);extras=[];alarm=known=null;assault=false;trouble=seenAt=-99;noises=[];lastNoise=null;callBox.hidden=true;climbers.forget()
 for(let h of guards){if(h.brawl)fight.release(h);Object.assign(h,{x:h.homeX,z:h.homeZ,up:h.homeUp,leg:h.homeLeg,along:0,rag:null,hit:null,duty:null,baton:true,spare:0,aware:false,hunch:0,sees:false,radio:true,route:null,steer:false,drop:0,from:undefined,climb:null,siege:null,line:null,slept:false,idle:false,run:false,speed:1.05,px:undefined,look3:Math.random()*.15,shoved:false,fists:0})}}
return {step,act,arms,gear,notice:found,follow,stand,turnTo,police:two=>comeIn('guns',two),map:()=>map,noise,struck,raise,calm,reset,route,extras:()=>extras,state:()=>({alarm:!!alarm,known,assault,quiet,ready:!!map?.ready,spots:map?.n,extras:extras.length,calling:guards.some(h=>h.duty?.k==='radio')})}}
})()
