// Security inside the malls: what the guards notice, how they pass it on, and who comes to help them. city/interior.js
// makes one watch for each mall and calls it in every frame; city/combat.js still does the fighting.
//
// CITY.watch(kit) returns
//   step(dt, {shut, wild})  senses, alarm and backup. shut: closed, and anyone inside is a burglar. wild: somebody has complained
//   act(h, dt)              moves a guard who isn't fighting; false when they are on their ordinary round
//   arms(h), gear()         the pose for what they hold, and the things themselves
//   noise(x, y, z, reach)   a sound that can be heard so many metres off through open air. For missions too
//   struck(h), raise(), calm(), reset(), state()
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
const AIM=1.5,AGAIN=1.7,SHOT=.34 // seconds of aiming before the first shot and between shots, and the health that a hit costs
const V3=T.Vector3,chance=(a,b)=>a+Math.random()*(b-a),bend=(from,to)=>Math.atan2(sin(to-from),cos(to-from))

// ---------------------------------------------------------------- sounds, made here
function sound(seconds,f){
 let rate=24000,N=Math.floor(rate*seconds),view=new DataView(new ArrayBuffer(44+N*2)),word=(at,w)=>[...w].forEach((c,i)=>view.setUint8(at+i,c.charCodeAt(0)))
 word(0,'RIFF');view.setUint32(4,36+N*2,true);word(8,'WAVEfmt ');view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,rate,true);view.setUint32(28,rate*2,true);view.setUint16(32,2,true);view.setUint16(34,16,true);word(36,'data');view.setUint32(40,N*2,true)
 for(let i=0;i<N;i++)view.setInt16(44+i*2,clamp(f(i/rate)*Math.min(1,(N-i)/300),-1,1)*32000,true)
 return new Audio(URL.createObjectURL(new Blob([view],{type:'audio/wav'})))}
{let low=0,hiss=k=>low+=((Math.random()*2-1)-low)*k
 // a squelch, a mumble behind it and a squelch
 takes.radio=[0,1].map(n=>sound(.9,t=>{let edge=t<.09||t>.8?1:.22,talk=sin(2*PI*(170+40*sin(t*17+n))*t)*Math.max(0,sin(t*(23+4*n)))*.35;return hiss(.6)*edge*.6+(edge<1?talk:0)}))
 takes.shot=[0,1].map(n=>sound(.7,t=>hiss(.9-.6*Math.min(1,t*6))*1.5*Math.exp(-t*(t<.05?6:9))+sin(2*PI*(95-60*t+8*n)*t)*.8*Math.exp(-t*16)))
 impactSounds.push(takes.radio,takes.shot)}

document.head.insertAdjacentHTML('beforeend',`<style>#radio9{position:absolute;left:50%;top:15%;transform:translateX(-50%);z-index:4;pointer-events:none;background:#14252ae0;color:#fff9ea;border-radius:6px;padding:9px 16px 13px;font:bold 15px Arial;overflow:hidden;white-space:nowrap}#radio9[hidden]{display:none}#radio9 i{position:absolute;left:0;bottom:0;height:5px;width:100%;transform-origin:left;background:#ff6a3d}</style>`)
document.body.insertAdjacentHTML('beforeend','<div id="radio9" role="status" hidden>A guard is calling for help<i></i></div>')
const callBox=document.getElementById('radio9'),callBar=callBox.querySelector('i')

CITY.watch=({place,scene,steps,guards,say})=>{
const {hero,solids}=onfoot,fight=CITY.combat,climbers=CITY.climbers
let clock=0,alarm=null,known=null,seenAt=-99,assault=false,trouble=-99,extras=[],noises=[],lastNoise=null,stride=0,quiet=false
const everyone=()=>extras.length?[...guards,...extras]:guards
const low=()=>hero.tall<1.5,me=()=>({x:person.x,y:hero.y,z:person.z})
const facing=h=>h.yaw??h.r,away=h=>hypot(person.x-h.x,person.z-h.z)
for(let h of guards)Object.assign(h,{homeUp:h.up,baton:true,hunch:0,aware:false,duty:null,radio:true,move,pause:1.15})

// ---------------------------------------------------------------- ways through the building
// Spots a metre apart on every floor, joined where someone can walk, with the escalators as lines of their own. They
// are looked for a little in every frame, once with the shutters up and once with them down.
// Kept as plain lists of numbers, because there are a hundred thousand of them.
const CELL=1,EIGHT=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]],FAR_=EIGHT.map(([i,j])=>hypot(i,j)*CELL),maps=new Map();let map=null
const cellOf=(x,z)=>(Math.floor(x/CELL)+8192)*32768+Math.floor(z/CELL)+16384
// n spots at x, y, z; to: up to eight spots next to each; more: the other links, as [spot, metres]; cells: the spots in a square,
// one after another through `next`
function newMap(){let room=4096;return {n:0,x:new Float32Array(room),y:new Float32Array(room),z:new Float32Array(room),to:new Int32Array(room*8).fill(-1),next:new Int32Array(room),cells:new Map(),more:new Map(),ends:[],ready:false}}
function put(m,x,y,z){
 if(m.n===m.x.length)for(let k of ['x','y','z','to','next']){let was=m[k];m[k]=new was.constructor(was.length*2);if(k==='to')m[k].fill(-1);m[k].set(was)}
 let k=m.n++,c=cellOf(x,z);m.x[k]=x;m.y[k]=y;m.z[k]=z;m.next[k]=m.cells.get(c)??-1;m.cells.set(c,k);return k}
const join=(m,a,b,d)=>{let l=m.more.get(a);l?l.push([b,d]):m.more.set(a,[[b,d]])}
const at=(m,k)=>({x:m.x[k],y:m.y[k],z:m.z[k]})
function spotAt(m,x,y,z){for(let k=m.cells.get(cellOf(x,z))??-1;k>=0;k=m.next[k])if(Math.abs(m.y[k]-y)<1)return k;return -1}
function* lay(m){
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
 let best=-1,near=1e9,look=(r,under)=>{for(let k of around(map,p,r)){let up=map.y[k]-p.y,d=hypot(map.x[k]-p.x,map.z[k]-p.z)+3*Math.abs(up);if((under?up<.5&&up>-4.4:Math.abs(up)<1.4)&&d<near&&(d<.8||r>1||open_(p,at(map,k)))){near=d;best=k}}return best>=0}
 look(1)||look(3)||perched&&look(4,true);return best} // someone up on a roof or a counter: the floor beside it
let run=0
function route(from,to){ // a short way, as a list of places, or null
 if(!map?.ready)return null
 let a=nearest(from),b=nearest(to,true);if(a<0||b<0)return null
 let m=map,{x:X,y:Y,z:Z,to:near,more}=m;if(!m.cost){m.cost=new Float32Array(m.n);m.back=new Int32Array(m.n);m.run=new Int32Array(m.n)}
 let {cost,back,run:mark}=m,id=++run,keys_=[],heap=[],bx=X[b],by=Y[b],bz=Z[b],left=k=>1.25*(Math.sqrt((X[k]-bx)**2+(Z[k]-bz)**2)+Math.abs(Y[k]-by)) // a little too eager, which saves most of the search
 let push=(c,k)=>{let i=heap.length;heap.push(k);keys_.push(c);while(i){let p=(i-1)>>1;if(keys_[p]<=c)break;heap[i]=heap[p];keys_[i]=keys_[p];i=p}heap[i]=k;keys_[i]=c}
 let pop=()=>{let t=heap[0],k=heap.pop(),c=keys_.pop(),n=heap.length;if(n){let i=0;for(;;){let u=2*i+1;if(u>=n)break;if(u+1<n&&keys_[u+1]<keys_[u])u++;if(keys_[u]>=c)break;heap[i]=heap[u];keys_[i]=keys_[u];i=u}heap[i]=k;keys_[i]=c}return t}
 let reach=(k,t,d)=>{let e=cost[k]+d;if(mark[t]!==id&&mark[t]!==-id||e<cost[t]-1e-3){mark[t]=id;cost[t]=e;back[t]=k;push(e+left(t),t)}}
 mark[a]=id;cost[a]=0;back[a]=-1;push(left(a),a)
 while(heap.length){
  let k=pop();if(k===b){let l=[];for(let q=k;q>=0;q=back[q])l.push(at(m,q));return l.reverse()}
  if(mark[k]===-id)continue;mark[k]=-id // done with
  for(let e=0;e<8;e++){let t=near[k*8+e];if(t>=0)reach(k,t,FAR_[e])}
  let l=more.get(k);if(l)for(let [t,d] of l)reach(k,t,d)}
 return null}
function chart(ms){ // the map for the shapes that count at the moment
 let key=solids.current();map=maps.get(key);if(!map){maps.set(key,map=newMap());map.go=lay(map)}
 if(map.ready)return
 let until=performance.now()+ms;while(performance.now()<until)if(map.go.next().done)break}
// Takes somebody towards a place. 'there', 'going', or 'lost' when no way leads to it
let plans=0
function follow(h,to,pace,dt,near=.35){
 let d=hypot(to.x-h.x,to.z-h.z),level=Math.abs(to.y-h.up)<.8;if(level&&d<near){h.route=null;stand(h);return 'there'}
 if((h.look4=(h.look4||0)-dt)<=0){h.look4=.25+.1*Math.random();h.direct=level&&d<10&&open_({x:h.x,y:h.up,z:h.z},to)}
 let aim=to
 if(!h.direct){
  let r=h.route,old=!r||hypot(r.to.x-to.x,r.to.z-to.z)+2*Math.abs(r.to.y-to.y)>(d>20?4:1.5)
  if(old&&clock>(h.planAt||0)&&plans<1){plans++;h.planAt=clock+chance(.8,1.3);let list=route({x:h.x,y:h.up,z:h.z},to);r=h.route=list?{list,i:0,to:{...to},look:0}:null;if(!r){h.stray=(h.stray||0)+1}else h.stray=0}
  if(!r){stand(h);return h.stray>2?'lost':'going'}
  while(r.i<r.list.length-1&&hypot(r.list[r.i].x-h.x,r.list[r.i].z-h.z)<.3)r.i++
  if((r.look-=dt)<=0){r.look=.2;let here={x:h.x,y:h.up,z:h.z};for(let k=Math.min(r.list.length-1,r.i+6);k>r.i;k--)if(open_(here,r.list[k])){r.i=k;break}} // corners are cut
  aim=r.list[r.i];if(r.i===r.list.length-1&&hypot(aim.x-h.x,aim.z-h.z)<.3){h.route=null;if(d>2.5||!level){h.stray=3;return 'lost'}stand(h);return 'there'}}
 let dx=aim.x-h.x,dz=aim.z-h.z,l=hypot(dx,dz)||1,go=Math.min(l,pace*dt),r=Math.atan2(dx,dz)
 h.r+=bend(h.r,r)*(1-Math.exp(-dt*9));h.idle=false;h.speed=pace;h.run=pace>2.6
 let wide=(h.squeeze=(h.squeeze||0)-dt)>0?.05:.2 // caught on a corner, or on each other: they squeeze past
 for(let off of [0,.5,-.5,1,-1,1.5,-1.5]){
  let x=h.x+sin(r+off)*go,z=h.z+cos(r+off)*go;if(!solids.free(x,z,h.up,wide)&&solids.free(h.x,h.z,h.up,wide)||solids.floor(x,z,h.up+.45)<h.up-.9)continue
  if(wide===.2&&everyone().some(o=>o!==h&&!o.rag&&Math.abs(o.up-h.up)<1&&hypot(o.x-x,o.z-z)<.5&&hypot(o.x-x,o.z-z)<hypot(o.x-h.x,o.z-h.z)))continue
  h.x=x;h.z=z;h.stuck=0;ride(h,dt);return 'going'}
 h.stuck=(h.stuck||0)+dt;if(h.stuck>.35)h.squeeze=.7;if(h.stuck>1.2){h.stuck=0;h.route=null;h.direct=false}
 stand(h);return 'going'}
const stand=h=>{h.idle=true;h.run=false;h.speed=1}
// the floor under their feet, and the steps of an escalator that carry them along
function ride(h,dt){for(let e of steps){let [s,t]=e.f.to(h.x,h.z),q=(s-e.foot)*e.dir;if(q<.1||q>e.l||Math.abs(t-e.t)>.52||Math.abs(h.up-e.rise(q))>.5)continue
 let v=e.way*.55*dt,x=h.x+e.f.dx*v,z=h.z+e.f.dz*v;if(solids.free(x,z,h.up,.2)){h.x=x;h.z=z}return}}
const turnTo=(h,p,dt,rate=6)=>{h.r+=bend(h.r,Math.atan2(p.x-h.x,p.z-h.z))*(1-Math.exp(-dt*rate))}

// ---------------------------------------------------------------- seeing and hearing
// From the eyes to the player's head: a counter hides someone who crouches behind it
function clear(h){
 let y0=h.up+1.6*h.scale,y1=hero.y+(low()?.9:1.5),dx=person.x-h.x,dz=person.z-h.z,d=hypot(dx,dz);if(d<.5)return true
 let n=Math.max(1,Math.ceil(d/3)),l=(d-.25)/n;for(let i=0;i<n;i++){let t=(i+.5)/n;if(solids.first(h.x+dx/d*l*i,h.z+dz/d*l*i,dx/d,dz/d,l,y0+(y1-y0)*t))return false}
 return true}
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
 for(let o of noises){let loud=hears(h,o);if(!loud)continue
  h.source={x:o.x,y:o.y,z:o.z};h.hunch=Math.max(h.hunch,Math.min(.85,h.hunch+.22+.45*loud))
  if(h.aware||alarm&&loud>.3){known={...h.source};seenAt=clock}}
 if((h.look3-=dt)>0)return
 let gap=.15;h.look3=gap
 let r=facing(h),ahead=((person.x-h.x)*sin(r)+(person.z-h.z)*cos(r))/(d||1),far=alarm?SEARCHING:SIGHT
 let sees=d<far&&dy<2.8&&(ahead>(alarm?.2:.5)||d<2.2&&ahead>-.1)&&clear(h);h.sees=sees
 if(sees){h.hunch+=gap*(d<3?9:3.4*(1-d/(far+4)))*(low()?.55:1)*(alarm?3:1);h.source=me();if(h.hunch>=1||h.aware)found(h)}
 else h.hunch=Math.max(0,h.hunch-gap*(h.duty?.05:.14))}
function found(h){
 known=me();seenAt=clock;h.hunch=1;if(h.aware)return
 h.aware=true;h.markAt=clock;if(h.gun||h.crew)return
 let calling=guards.some(o=>o.duty?.k==='radio')
 if(!alarm&&h.radio&&!calling&&!h.brawl){h.duty={k:'radio',t:0};impactSound('radio',7,h);say('Security! Stop right there!',3)}
 else if(!h.brawl)h.duty={k:'chase',t:0}}

// ---------------------------------------------------------------- the alarm
function raise(h){
 if(alarm)return
 alarm={at:clock,adt:false,guns:false};known??=me();seenAt=clock
 say(h?'The call got through. All of security is after you':'Security has been called',5);impactSound('radio',12,h||person)
 for(let g of guards)if(!g.rag&&!g.brawl&&g.duty?.k!=='chase')g.duty={k:'chase',t:-chance(.2,1.2)}}
function calm(text){
 alarm=null;known=null;assault=false;trouble=-99
 for(let h of guards){h.aware=false;h.hunch=0;h.sees=false;if(h.brawl&&!h.rag&&!h.brawl.out&&!h.brawl.rise&&!h.brawl.lay&&h.brawl.act!=='tossed')dismiss(h);if(!h.brawl&&!h.rag&&h.duty)h.duty={k:'home',t:0}}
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
   let t=clock-alarm.at;if(t>ADT_IN&&!alarm.adt&&map?.ready)alarm.adt=comeIn('adt');if(t>GUNS_IN&&!alarm.guns&&map?.ready)alarm.guns=comeIn('guns')
   if(!wild&&clock-seenAt>LOST&&t>GUNS_IN+LOST)calm('They have lost you')}
 }else if(guards.some(h=>h.aware||h.duty&&h.duty.k!=='home'))calm()
 noises=[]
 for(let h of guards)if(h.duty?.k==='radio'&&(h.rag||h.brawl)){h.radio=false;h.duty=null}
 let c=guards.find(h=>h.duty?.k==='radio');callBox.hidden=!c;if(c)callBar.style.transform=`scaleX(${clamp(c.duty.t/CALL,0,1)})`
 for(let h of [...extras])if(h.gone){extras.splice(extras.indexOf(h),1);remove(h)}
 if(extras.some(h=>h.want&&h.crew))climbers.think(2.5)
 if(haul)down(dt)
 bullets(dt)}

// ---------------------------------------------------------------- on their feet
const fighters=()=>everyone().filter(h=>h.brawl?.fights&&!h.brawl.out&&!h.gun).length
function dismiss(h){ // out of a fight where they stand, and not sent home by city/combat.js
 let {homeX,homeZ,homeUp}=h;if(h.steer||h.scaling)h.steer=h.scaling=null
 Object.assign(h,{homeX:h.x,homeZ:h.z,homeUp:h.up});h.brawl.back=true;fight.release(h);Object.assign(h,{homeX,homeZ,homeUp,idle:true,run:false,speed:1,route:null})}
function act(h,dt){
 let d=h.duty;if(!d&&h.hunch>.34&&h.source&&!quiet)d=h.duty={k:'look',t:0}
 if(!d)return false
 d.t+=dt;climbers.ground(h,dt)
 if(d.t<0)stand(h)
 else if(d.k==='look'){stand(h);turnTo(h,h.source,dt);if(d.t>1.5)h.duty=h.hunch>.5?{k:'check',t:0,to:{...h.source}}:d.t>2.6?null:d}
 else if(d.k==='check'){
  if(h.source&&h.hunch>.6&&hypot(h.source.x-d.to.x,h.source.z-d.to.z)>2){d.to={...h.source};d.at=0}
  if(!d.at){let r=follow(h,d.to,1.55,dt,1);if(r!=='going'||d.t>25)d.at=d.t}
  else{stand(h);h.r+=dt*1.3*sin((d.t-d.at)*1.7)*1.6;if(d.t-d.at>4.2)h.duty={k:'home',t:0}}}
 else if(d.k==='radio'){stand(h);turnTo(h,known||me(),dt);if(d.t>CALL){h.duty={k:'chase',t:0};raise(h)}}
 else if(d.k==='chase')h.gun?cover(h,dt):chase(h,dt)
 else if(d.k==='home'){let r=follow(h,{x:h.homeX,y:h.homeUp,z:h.homeZ},1.3,dt,.3)
  if(r==='there'||r==='lost'&&away(h)>25){Object.assign(h,{x:h.homeX,z:h.homeZ,up:h.homeUp,leg:h.homeLeg,along:0,idle:false,run:false,speed:1.05,duty:null,hunch:0,drop:0})}}
 else if(d.k==='leave'){let r=follow(h,h.door,h.gun?1.6:2,dt,.8);if(r!=='going'||d.t>60)h.gone=true}
 h.step+=dt;pose(h);return true}
function chase(h,dt){
 let d=h.duty,to=known||me(),near=away(h),level=Math.abs(hero.y-h.up)<1.1
 if(h.sees&&near<5&&level&&(h.look5=(h.look5||0)-dt)<=0){h.look5=.2
  if(fighters()<FIGHT&&open_({x:h.x,y:h.up,z:h.z},me())){let b=fight.involve(h,true);b.wait=.15;h.steer=false;h.duty=null;if(h.crew)b.pace=4.7;return}}
 let dy=Math.abs(hero.y-h.up);if(h.crew&&alarm&&near<11&&clock-seenAt<4&&(dy>1.1&&dy<4.2||climbers.perchOf())){fight.involve(h,true).wait=.15;h.steer=false;h.duty=null;h.brawl.pace=4.7;return} // crewMove() takes them up
 if(h.sees&&near<4&&fighters()>=FIGHT){stand(h);turnTo(h,me(),dt);return} // no room: they stand round
 if(d.sweep){stand(h);h.r+=dt*2.4*sin(d.sweep*2.2);if((d.sweep-=dt)<=0){d.sweep=0;d.to=null
   let l=map?.ready?[...around(map,to,14)].filter(k=>Math.abs(map.y[k]-to.y)<6):[];if(l.length)d.to=at(map,l[Math.floor(Math.random()*l.length)])} // where could they be?
  if(clock-seenAt<.5)d.sweep=d.to=null;return}
 if(clock-seenAt<.5)d.to=null
 let r=follow(h,d.to||to,d.to?2.4:4.6,dt,d.to?.5:.9);if(r==='there'&&!h.sees)d.sweep=chance(1.6,2.8)
 else if(r==='lost'){if(h.sees)turnTo(h,me(),dt);else d.sweep=chance(1.5,3);h.stray=0}}
// In a fight: this comes in place of CITY.combat.live(), which it calls. They keep to the floor that is under them, so a body
// that goes over a railing falls, and they run after the player instead of walking on air.
function move(h,dt){
 let b=h.brawl;if(!b)return
 let busy=b.rise||b.lay||b.out||h.rag||b.act==='tossed'||b.act==='stun'||b.act==='down'
 if(busy){
  if(h.steer){h.steer=false}h.shoved=b.act!=='down'||h.shoved
  if(b.out&&!h.slept){h.slept=true;b.wait=chance(...OUT);h.aware=false;h.duty=null}
  if(h.rag&&h.slept&&b.wait<30&&b.t<1)b.wait=chance(...OUT)
  if(b.act!=='tossed')climbers.ground(h,dt);climbers.live(h,dt);return}
 h.slept=false
 if(b.act==='leave'||!b.fights){let hp=b.hp;dismiss(h);if(h.gun)h.grit=Math.max(1,hp);h.duty={k:alarm||h.aware?'chase':'home',t:0};h.hunch=0;pose(h);return}
 climbers.ground(h,dt)
 if(h.gun){if(b.act==='square'||b.act==='still'){h.grit=Math.max(1,b.hp);dismiss(h);h.aware=true;h.duty={k:'chase',t:0};pose(h);return}climbers.live(h,dt);return}
 let p=me(),d=away(h),level=Math.abs(p.y-h.up)<1.1
 if(b.act==='square'||h.steer){
  if((h.look5=(h.look5||0)-dt)<=0){h.look5=.2
   let direct=level&&d<(h.steer?4.5:7)&&(d<1.3||open_({x:h.x,y:h.up,z:h.z},p));if(direct&&h.steer){h.steer=false;b.act='square';b.t=0}else if(!direct&&!h.steer){h.steer=true;b.act='still'}
   if(!direct&&(d>14||clock-seenAt>2)){dismiss(h);h.duty={k:'chase',t:0};pose(h);return}}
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
let armed=null
function gunmen(){return armed??=[0,1].map(i=>{
 let h={x:0,z:0,r:0,step:i*2.1,speed:1,run:false,idle:true,span:0,dir:1,scale:1.03+i*.03,rag:null,guard:true,gun:true,rank:0,move,q:Array.from({length:15},()=>new V3())}
 folkDeck.push(4);dressWalker(h);let c=v=>new T.Color(v);h.dye[1]=c(0x23262b);h.dye[2]=c(0x1b1d21);h.dye[3]=c(0x101113);h.dye[6]=c(0x0d0e10);if(folk[13])h.look=13;return h})}
// They come in by a door that the player can't see, as near as there is one
function comeIn(kind){
 let doors=place.doors.map(d=>({d,at:{x:d.in[0],y:place.levels[d.level||0],z:d.in[1]}})).map(o=>({...o,far:hypot(o.at.x-person.x,o.at.z-person.z)})).sort((a,b)=>a.far-b.far)
 let hid=o=>o.far>45||o.far>16&&(Math.abs(o.at.y-hero.y)>3||clearPath(person.x,person.z,o.at.x,o.at.z,.4)<1),o=doors.find(o=>hid(o)&&route(o.at,known||me()))||doors.at(-1)
 let two=kind==='adt'?CITY.response?.crew:gunmen();if(!two||kind==='adt'&&!folk[two[0].look])return true
 two.forEach((h,i)=>{
  let side=(i?1:-1)*.7,x=o.at.x-o.d.nz*side,z=o.at.z+o.d.nx*side;if(!solids.free(x,z,o.at.y,.26)){x=o.at.x;z=o.at.z}
  Object.assign(h,{x,z,up:o.at.y,homeX:x,homeZ:z,homeUp:o.at.y,r:Math.atan2(-o.d.nx,-o.d.nz),yaw:undefined,px:undefined,hit:null,rag:null,brawl:null,grit:kind==='adt'?7+Math.floor(Math.random()*3):6,duty:{k:'chase',t:-i*.4},door:{...o.at},gone:false,aware:false,hunch:0,look3:0,sees:false,route:null,steer:false,scaling:null,climb:null,want:null,lift:0,drop:0,lost:0,aim:0,slept:false,direct:false,look4:0,stray:0})
  if(kind==='adt'){h.was_??=h.move;h.move=crewMove;h.down=false}
  extras.push(h);people.push(h)})
 climbers.forget()
 say(kind==='adt'?'ADT armed response is in the building':assault?'Armed officers are here, and they will shoot':'Armed officers are here. Don\u2019t fight',5);impactSound('radio',9,person)
 return true}
function remove(h){if(h.brawl)dismiss(h);let i=people.indexOf(h);if(i>=0)people.splice(i,1);h.duty=h.rag=null;h.climb=h.scaling=h.want=null;if(h.was_){h.move=h.was_;h.was_=null;climbers.rest(h)}}
// The armed officers keep their distance and hold the player at gunpoint. They shoot only at someone who has laid
// hands on security, after a moment of aiming that shows, and running, sliding or getting behind something helps.
const shots=[]
function cover(h,dt){
 let d=away(h),good=h.sees&&d<(h.pointing?17:11)&&Math.abs(hero.y-h.up)<2.8
 if(!good||fight.state().out){h.aim=Math.max(0,h.aim-dt*2);h.pointing=false;if(d<6&&Math.abs(hero.y-h.up)<1.1&&clear(h)){stand(h);turnTo(h,me(),dt,9)}else if(follow(h,known||me(),3.8,dt,1.5)==='there')h.r+=dt*1.5;return}
 stand(h);turnTo(h,me(),dt,9);if(!h.pointing){h.pointing=true;if(!assault)say('Armed officer! Stay where you are!',3)}
 if(!assault){h.aim=0;return}
 h.aim+=dt;if(h.aim<AIM)return
 h.aim=AIM-AGAIN-chance(0,.5)
 let miss=.08+.022*d+(hypot(vx,vz)>4.2?.38:hypot(vx,vz)>1.5?.12:0)+(hero.slide||hero.dodge||hero.tuck?.45:0)+(low()?.1:0),hit=clear(h)&&Math.random()>miss
 let from=muzzle(h),to=new V3(person.x,hero.y+1.1,person.z);if(!hit)to.add(new V3(chance(-.9,.9),chance(.1,.8),chance(-.9,.9)))
 shots.push({from,to:to.sub(from).multiplyScalar(hit?1:1.6).add(from),t:0});impactSound('shot',26,h);noise(h.x,h.up,h.z,40)
 if(hit){hero.jolt=-3;fight.hurt(SHOT,'shot');impactSound('punch',10,person)}}
const muzzle=h=>{let r=facing(h);return new V3(h.x+sin(r)*.78-cos(r)*.05,h.up+1.42*h.scale,h.z+cos(r)*.78+sin(r)*.05)}
function bullets(dt){for(let s of [...shots])if((s.t+=dt)>.1)shots.splice(shots.indexOf(s),1)}

// ---------------------------------------------------------------- what they hold
const a1=new V3(),a2=new V3(),a3=new V3(),UP_=new V3(0,1,0),FWD=new V3(0,0,1),one=new V3(1,1,1),turn_=new T.Quaternion(),mat=new T.Matrix4()
const night_=()=>shining
let shining=false
function arms(h){ // on top of the walking pose. 9 to 11 is their right arm, 12 to 14 their left
 let b=h.brawl;if(h.rag||b&&b.act!=='still'||h.climb||h.crew)return
 let {q,scale:k,body:B}=h,r=facing(h),s=sin(r),c=cos(r),A=(B?B.upper:.28)*k,E=(B?B.fore:.25)*k,mx=(q[9].x+q[12].x)/2,my=(q[9].y+q[12].y)/2,mz=(q[9].z+q[12].z)/2
 let hand=(j,a,y,f)=>{a1.set(mx+(c*a+s*f)*k,my+y*k,mz+(-s*a+c*f)*k);a2.set(c*(j===9?-.6:.6),-1,-s*(j===9?-.6:.6));fight.reach(q,j,a1.clone(),a2.clone(),A,E)}
 if(h.gun){if(h.pointing){let y=clamp((hero.y+1.15-h.up-1.42*k)/Math.max(2,away(h))*.6,-.3,.3);hand(9,-.05,.02+y,.56);hand(12,.0,-.02+y,.5)}else{hand(9,-.1,-.36,.3);hand(12,.04,-.38,.32)}h.fists=1;return}
 if(shining)hand(12,.2,h.run?-.2:-.27,.36)
 if(h.duty?.k==='radio')hand(9,-.09,.13,.2)
 h.fists=.95}
const metal=(...parts)=>{ // [radius, radius at the far end, from, to, colour, flat] along +z
 let p=[],c=[],n=[],ix=[];for(let [r,r1,a,b,colour,w] of parts){let g=w?new T.BoxGeometry(r*2,r1*2,b-a).translate(w===1?0:w,0,(a+b)/2):new T.CylinderGeometry(r1,r,b-a,9).rotateX(PI/2).translate(0,0,(a+b)/2),o=p.length/3,q=new T.Color(colour)
  p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)c.push(q.r,q.g,q.b);for(let i of g.index.array)ix.push(i+o)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);return g}
let kit_=null
function makeKit(){
 let most=guards.length+4,add=(g,m,order=0)=>{let o=new T.InstancedMesh(g,m,most);o.count=0;o.frustumCulled=false;o.renderOrder=order;scene.add(o);return o}
 let solid=new T.MeshLambertMaterial({vertexColors:true}),fade=(g,k)=>{let p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){let v=k(p.getX(i),p.getY(i),p.getZ(i));c.push(v,v*.93,v*.78)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g}
 let light=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
 let cone=new T.ConeGeometry(1,1,20,6,true);cone.translate(0,-.5,0);cone.rotateX(-PI/2) // from the torch towards +z
 let disc=new T.CircleGeometry(1,24);disc.rotateX(-PI/2)
 kit_={torch:add(metal([.017,.017,-.1,.09,0x24272b],[.02,.029,.09,.15,0x3a3e44]),solid),lens:add(new T.CircleGeometry(.026,12).translate(0,0,.152),new T.MeshBasicMaterial({color:0xfff3cf,side:T.DoubleSide})),
  baton:add(metal([.0165,.0165,-.09,.09,0x15161a],[.0135,.0135,.09,.47,0x1b1d21]),solid),radio:add(metal([.028,.017,-.06,.06,0x1a1c20,1],[.005,.005,.06,.17,0x101114]),solid),
  gun:add(metal([.014,.019,-.03,.17,0x1b1d20,1],[.012,.05,-.03,.02,0x26282c,1]),solid),
  beam:add(fade(cone,(x,y,z)=>.036*(1-Math.min(1,z))**1.5),light,4),pool:add(fade(disc,(x,y,z)=>.2*(1-Math.min(1,hypot(x,z)))),light,4),
  line:add(new T.BoxGeometry(1,1,1).translate(0,0,.5),new T.MeshBasicMaterial({color:0xff3b24,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}),4),
  flash:add(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false}),4)}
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
  let hold=(j,out=.085)=>{fore.subVectors(q[j],q[j-1]).normalize();p.copy(q[j]).addScaledVector(fore,out*k);p.y+=h.up+(h.lift||0)}
  if(h.gun){hold(11);if(limp)dir.copy(fore);else if(h.pointing)dir.set(person.x-p.x,hero.y+1.1-p.y,person.z-p.z).normalize();else dir.set(s,-.9,c);set('gun',p,dir,k)
   if(h.pointing&&assault&&h.aim>0&&!limp){let l=hypot(person.x-p.x,hero.y+1.05-p.y,person.z-p.z);p.addScaledVector(dir,.18);set('line',p,dir,.004+.008*clamp(h.aim/AIM,0,1),.004+.008*clamp(h.aim/AIM,0,1),l)}}
  else if(!h.crew){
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
   // the baton is in the right hand once there is trouble, and on the belt until then
   if(h.duty?.k==='radio'&&!limp){hold(11,.07);set('radio',p,dir.set(0,1,0).addScaledVector(a2.set(s,0,c),.15),k)}
   if((h.aware||b)&&h.duty?.k!=='radio'){hold(11);if(limp)dir.copy(fore);else{let g=b?.guard||0,t=b?.arm||0,rise=(t<0?1.15-1.1*t:1.15-1.5*t)*g-.9*(1-g);dir.set(s*cos(rise)-.06*c,sin(rise),c*cos(rise)+.06*s)}set('baton',p,dir,k)}
   else{p.copy(q[3]).add(a2.set(-c*.09,.04,s*.09));p.y+=h.up;set('baton',p,limp?dir.subVectors(q[4],q[3]):dir.set(-s*.12,-1,-c*.12),k)}}
  let mark=limp?-1:h.aware&&clock-(h.markAt||-9)<1.8||h.duty?.k==='radio'?1:!h.aware&&!quiet&&h.hunch>.3?0:-1
  if(mark>=0&&far<40){let o=kit_.sprites[used]??=(()=>{let o=new T.Sprite(kit_.marks[0]);scene.add(o);return o})();used++;o.visible=true;o.material=kit_.marks[mark];o.position.set(q[2].x,q[2].y+h.up+.42,q[2].z);o.scale.setScalar(clamp(far*.03,.26,.6)*(mark?1:.7+.5*h.hunch))}}
 for(let i=used;i<kit_.sprites.length;i++)kit_.sprites[i].visible=false
 for(let o of shots){let d=a2.subVectors(o.to,o.from).clone(),l=d.length();set('line',o.from,d,.02,.02,l);if(o.t<.06)set('flash',o.from,d,.11,.08,.2)}
 for(let k in kit_){let o=kit_[k];if(o.isMesh){o.visible=o.count>0;if(o.count)o.instanceMatrix.needsUpdate=true}}}

// everyone back on their round, as if the player had never been here
function reset(){
 if(haul){haul=null;hero.held=false}
 for(let h of [...extras])remove(h);extras=[];alarm=known=null;assault=false;trouble=seenAt=-99;noises=[];lastNoise=null;shots.length=0;callBox.hidden=true;climbers.forget()
 for(let h of guards){if(h.brawl)fight.release(h);Object.assign(h,{x:h.homeX,z:h.homeZ,up:h.homeUp,leg:h.homeLeg,along:0,rag:null,hit:null,duty:null,aware:false,hunch:0,sees:false,radio:true,route:null,steer:false,drop:0,from:undefined,climb:null,slept:false,idle:false,run:false,speed:1.05,px:undefined,look3:Math.random()*.15,shoved:false,fists:0})}}
return {step,act,arms,gear,noise,struck,raise,calm,reset,route,extras:()=>extras,state:()=>({alarm:!!alarm,known,assault,quiet,ready:!!map?.ready,spots:map?.n,extras:extras.length,calling:guards.some(h=>h.duty?.k==='radio')})}}
})()
