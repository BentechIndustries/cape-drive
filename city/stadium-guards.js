// Security at Cape Town Stadium, day and night. Somebody stands at each of the three open gates, others walk round outside
// the fence, along the walkways of all three levels and past the front row. Up on the square they only warn: the stadium is
// closed. Whoever goes through a gate, over the fence or stays after two warnings is chased, over the stairs and through the
// stands, and the first guard to get through on the radio brings all the others. Out of their sight they lose the player.
//
// Knock out BEATEN of them and there is no security left to speak of: then the police come. Two officers walk in with
// pistols, and a car waits in the street. Someone who stands still at gunpoint is arrested. Knocked out or arrested, the
// player wakes up at the foot of the steps.
//
// What the guards notice, how they fight, call and chase is in city/mall-guards.js. This file has who stands where, the
// ways through the building, and what counts as going too far. The stadium itself is city/stadium.js. How the real one is
// guarded is not public, so all of this is made up.
//
// They follow the player up the ladders into the roof and out onto the glass. There are two ways up, on the two long sides:
// one of them climbs by the other one, and somebody waits at the foot of each.
CITY.stadiumGuards=(()=>{
const P=CITY.stadiumPlan,{at,flat,base,D,L4,L6,TIERS,HATCH,STAIRS,flights,square,DOORS,doorTop,spoke,skinU,fenceU,gates,OPEN,open2,land6,arc,glass,uIn}=P
const N=144,[cx,cz]=GP.stadium,{hero}=onfoot,fight=CITY.combat,{armed}=CITY,V3=T.Vector3
const AWAKE=240 // how near the player has to be, in metres from the middle, for any of this to go on
const SEEN={day:25,night:17} // how far a guard sees, in metres
const NOTICE=18,FIRST=11,SECOND=8 // on the square: how near a guard speaks to the player, and the seconds until the second warning and until they come
const BEATEN=4 // so many knocked out, and the police are called
const CALLED=9,SECONDS=22 // seconds until the officers walk in, and from the end of the first two until the next two
const GONE=6 // seconds outside until they give up the chase

// ---------------------------------------------------------------- where the player is
// i and u of city/stadium.js for a place
const TURN=(()=>{let [x,z]=flat(0,1),l=hypot(x-cx,z-cz);return [(x-cx)/l,(z-cz)/l]})() // towards i=0
const SIDE=(()=>{let [x,z]=flat(36,1),l=hypot(x-cx,z-cz);return [(x-cx)/l,(z-cz)/l]})() // towards i=36
function polar(x,z){let dx=x-cx,dz=z-cz,i=(Math.atan2(dx*SIDE[0]+dz*SIDE[1],dx*TURN[0]+dz*TURN[1])/(2*PI)*N+N)%N,q=spoke(i);return {i,u:(hypot(dx,dz)-q.in_)/q.w}}
// 0: elsewhere, 1: up on the square, 2: past the fence, or on the way over it
function zone(){
 if(!walk||CITY.glide?.flying)return 0
 let {x,z}=person,y=hero.y-base;if(hypot(x-cx,z-cz)>190)return 0
 let {i,u}=polar(x,z);if(u<fenceU(i)-.002)return 2
 if(y>D+1.2&&u<1.03)return 2
 return y>D-.4&&inside(x,z,square)?1:0}

// ---------------------------------------------------------------- the ways through the building
// Spots two or three metres apart on everything that can be walked on, worked out from the plan: only what is close to the
// player is solid, and the guards have to find their way from the other end of the building. ways()
// gives the finished map.
function* graph(m,{put,link,ladder}){
 // things in the way: from one point to another, so thick, on one level
 let things=new Map(),key=(x,z,y)=>Math.floor(x/4)+','+Math.floor(z/4)+','+y
 const block=(a,b,r,y)=>{for(let i=Math.floor((Math.min(a[0],b[0])-r)/4);i<=Math.floor((Math.max(a[0],b[0])+r)/4);i++)for(let j=Math.floor((Math.min(a[1],b[1])-r)/4);j<=Math.floor((Math.max(a[1],b[1])+r)/4);j++){let k=i+','+j+','+y;if(!things.has(k))things.set(k,[]);things.get(k).push([...a,...b,r])}}
 const off=(px,pz,[ax,az,bx,bz])=>{let dx=bx-ax,dz=bz-az,t=clamp(((px-ax)*dx+(pz-az)*dz)/(dx*dx+dz*dz||1),0,1);return hypot(px-ax-t*dx,pz-az-t*dz)}
 const clear=(a,b,y)=>{let l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/.3)||1;for(let s=0;s<=n;s++){let x=a[0]+(b[0]-a[0])*s/n,z=a[1]+(b[1]-a[1])*s/n;if(things.get(key(x,z,y))?.some(o=>off(x,z,o)<o[4]))return false}return true}
 const BODY=.34
 for(let i=1;i<N;i+=4)for(let [y,u] of [[D,.62],[L4,.64]])block(flat(i,u),flat(i,u+.012),.28+BODY,y) // pillars
 for(let i=1;i<N;i+=2){let u=skinU(i,D)-1.15/spoke(i).w;block(flat(i,u),flat(i,u),.45+BODY,D)} // the columns under the roof
 for(let [a,b] of OPEN.map(g=>[g-.75,g+.75])){let n=Math.floor((b-a)*arc(a+.75,.86)/1.45);for(let k=0;k<=n;k++){let i=a+(b-a)*k/n;block(flat(i,fenceU(i)-.006),flat(i,fenceU(i)+.006),.17+BODY,D)}} // the posts in the open gates
 // the long stairs, as far as their low side is in the way of a head on level 2
 for(let {run,mid} of STAIRS){let low=run.filter(([,y])=>y<D+2.7);for(let k=6;k<low.length;k+=3)block(flat(low[k-3][0],mid),flat(low[k][0],mid),1.42+BODY,D)}
 const spot=(i,u,y)=>{let [x,z]=flat(i,u);return {k:put(x,base+y,z),p:[x,z],y,i,u}}
 // rows of spots round the building, joined to their neighbours
 const rings=function*(y,lanes){
  let rows=[],n=N*2,near=(a,b)=>{if(a&&b&&clear(a.p,b.p,y))link(a.k,b.k)}
  for(let u of lanes){let r=[];for(let j=0;j<n;j++){let i=j/2,v=typeof u==='function'?u(i):u,p=flat(i,v);r.push(clear(p,p,y)?spot(i,v,y):null)}rows.push(r);yield}
  for(let [k,r] of rows.entries())for(let j=0;j<n;j++){let a=r[j],up=rows[k+1];near(a,r[(j+1)%n]);if(up)for(let e of [0,1,n-1])near(a,up[(j+e)%n]);if(j%60===59)yield}
  return rows}
 const tie=(a,rows,far,y)=>{for(let r of rows)for(let b of r)if(b&&Math.abs(b.p[0]-a.p[0])<far&&Math.abs(b.p[1]-a.p[1])<far&&hypot(b.p[0]-a.p[0],b.p[1]-a.p[1])<far&&clear(a.p,b.p,y))link(a.k,b.k)}
 // level 2: the walkway, the openings in its back wall and the passage under the skin
 let l2=yield* rings(D,[.372,.405,.44,.475,.51,.545,.58,.612,.65,.685,.72,.742]);yield
 let out=yield* rings(D,[i=>.8+1.4/spoke(i).w,i=>fenceU(i)-.45/spoke(i).w]);yield
 for(let [a,b] of open2){let i=(a+b)/2,q=[.742,.778,.8+.55/spoke(i).w].map(u=>spot(i,u,D));link(q[0].k,q[1].k);link(q[1].k,q[2].k);tie(q[0],l2.slice(-2),3.2,D);tie(q[2],out,4.2,D)}
 yield
 // levels 4 and 6, and the stairs to them
 let l4=yield* rings(L4,[.485,.52,.555,.59,.622,.665,.7,.735]);yield
 let l6=yield* rings(L6,[.572,.605,.64,.675,.71,.745,.78]);yield
 for(let s of STAIRS){
  let was=spot(s.i0-.5,s.mid,D),k=0;tie(was,out,4.2,D);if(!out.flat().some(b=>b&&hypot(b.p[0]-was.p[0],b.p[1]-was.p[1])<4.2))tie(was,l2,8,D)
  for(let [i,y] of s.run){if(k++%3&&!s.run.some(q=>q[0]>i&&Math.abs(q[1]-y)<.01))continue;let a=spot(i,s.mid,y);link(was.k,a.k);was=a
   if(Math.abs(y-L4)<.02&&i>s.d4[0]&&i<s.d4[1]&&!s.at4){s.at4=true;let m=(s.d4[0]+s.d4[1])/2,q=[spot(m,s.mid,L4),spot(m,.78,L4)];link(a.k,q[0].k);link(q[0].k,q[1].k);tie(q[1],l4.slice(-2),5,L4);was=q[0]}}
  let e=spot(s.i-.3,s.mid,L6),q=spot(s.i-.3,.79,L6);link(was.k,e.k);link(e.k,q.k);tie(q,l6.slice(-2),4,L6)}
 yield
 // the three tiers: along every row, and from one to the next where there is an aisle
 let rowsOf=[];for(let [t_,t] of TIERS.entries()){
  let rows=[],U=r=>t.u0+(t.u1-t.u0)*(r+(r?.24:t_?.46:.75))/t.n // not too close to the rail in front
  for(let r=0;r<t.n;r++){
   let row=[];for(let j=0;j<N*2;j++){let i=j/2,q=t_===2&&DOORS.includes(i)&&r&&r<=doorTop(i);row.push(q?null:spot(i,U(r),t.y(i,r)))}
   row.forEach((a,j)=>{let b=row[(j+1)%row.length];if(a&&b)link(a.k,b.k)});rows.push(row)
   if(r)for(let j=0;j<N*2;j+=8)link(row[j].k,rows[r-1][j].k)
   if(r%8===7)yield}
  rowsOf.push(rows)}
 let [low,mid,high]=rowsOf
 low.at(-1).forEach((a,j)=>{let b=l2[0][j];if(b)link(a.k,b.k)});mid.at(-1).forEach((a,j)=>{let b=l4[0][j];if(b)link(a.k,b.k)})
 for(let i of DOORS){let was=l6[0][i*2];for(let u of [.542,.51,.48,.4585]){let a=spot(i,u,L6+.3);link(was.k,a.k);was=a}link(was.k,high[0][i*2].k)}
 yield
 // into the roof: from the top row onto the bridge, up the ladder, along the walkway in there, up the second one and out of the hatch
 let ways=[]
 for(let h of HATCH){
  let on=(d,s,y)=>{let [x,Y,z]=h.sp(d,s,y);return {k:put(x,Y,z),p:[x,z],y,d}},chain=l=>{for(let n=1;n<l.length;n++)link(l[n-1].k,l[n].k)},inside_=d=>h.g(Math.min(0,d))-3.05
  let foot=on(-.45,0,h.yTop),bridge=[on(h.back+.5,0,h.yTop),on(-2.4,0,h.yTop),foot];chain(bridge);link(high.at(-1)[h.i*2].k,bridge[0].k)
  let up=on(.62,0,h.yWalk),way=[up,on(.8,1.15,h.yWalk)];for(let d=-.6;d>h.end+1.5;d-=2.5)way.push(on(d,1.15,inside_(d)));let foot2=on(h.end+.45,1.15,inside_(h.end+.45));way.push(foot2);chain(way);ladder(foot.k,up.k)
  let out_=on(h.end-.65,1.15,h.g(h.end-.65));ladder(foot2.k,out_.k);ways.push({out:out_,hole:h.sp(h.end+.8,1.15,0)})}
 yield
 // the glass itself
 {let rows=[],LANES=17;for(let r=0;r<LANES;r++){let row=[];for(let j=0;j<N*2;j++){
   let i=j/2,u=uIn(i)+.025+(.885-uIn(i)-.025)*r/(LANES-1),[x,z]=flat(i,u);row.push(ways.some(w=>hypot(w.hole[0]-x,w.hole[2]-z)<1.5)?null:spot(i,u,glass(i,u)))}
  rows.push(row);if(r%4===3)yield}
  let past=(a,b)=>ways.every(({hole:[x,,z]})=>Math.abs(x-a.p[0])>8||Math.abs(z-a.p[1])>8||off(x,z,[...a.p,...b.p])>1.05),near=(a,b)=>{if(a&&b&&past(a,b))link(a.k,b.k)}
  for(let [r,row] of rows.entries()){for(let j=0;j<N*2;j++){let n=N*2,up=rows[r+1];near(row[j],row[(j+1)%n]);if(up)for(let e of [0,1,n-1])near(row[j],up[(j+e)%n])}if(r%4===3)yield}
  for(let {out:a} of ways)for(let row of rows)for(let b of row)if(b&&Math.abs(b.p[0]-a.p[0])<5&&hypot(b.p[0]-a.p[0],b.p[1]-a.p[1])<5)near(a,b)}
 yield
 // the pitch, down the steps in front of the aisles
 let GRID=2.6;const field=function*(ok,y,x0,x1,z0,z1){let g=new Map();for(let i=Math.floor(x0/GRID);i*GRID<x1;i++){yield;for(let j=Math.floor(z0/GRID);j*GRID<z1;j++){let x=i*GRID,z=j*GRID;if(ok(x,z)){let h=y(x,z),a={k:put(x,base+h,z),p:[x,z],y:h};g.set(i+','+j,a);for(let [di,dj] of [[-1,0],[0,-1],[-1,-1],[-1,1]]){let b=g.get(i+di+','+(j+dj));if(b&&Math.abs(b.y-h)<2.2)link(a.k,b.k)}}}}return g}
 let grass=yield* field((x,z)=>polar(x,z).u<-.02,()=>0,cx-75,cx+75,cz-75,cz+75);yield
 for(let i=0;i<N;i+=4){let a=low[0][i*2],b=spot(i,-.0045,.66),c=spot(i,-.0135,.33),d=spot(i,-.026,0);link(a.k,b.k);link(b.k,c.k);link(c.k,d.k);for(let g of grass.values())if(hypot(g.p[0]-d.p[0],g.p[1]-d.p[1])<4)link(g.k,d.k)}
 // the square outside, with the flights of steps
 let edge=square.map((a,k)=>[...a,...square[(k+1)%square.length]]),X=square.map(p=>p[0]),Z=square.map(p=>p[1])
 let stepAt=(x,z)=>{for(let f of flights){let dx=x-f.p[0],dz=z-f.p[1],s=dx*f.tx+dz*f.tz,d=dx*f.nx+dz*f.nz;if(s>-.1&&s<f.l+.1&&d>-.1&&d<f.run)return D-(f.n-1-Math.floor(Math.max(0,d)/.36))*.16-.16}return D}
 let plain=yield* field((x,z)=>{if(!inside(x,z,square))return false;let {i,u}=polar(x,z);return (u-fenceU(i))*spoke(i).w>1.1&&!edge.some(e=>off(x,z,e)<.9)},stepAt,Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z));yield
 // through the open gates, between the posts
 let list=[...plain.values()]
 for(let g of OPEN){let [a,b]=[g-.75,g+.75],w=(b-a)*arc(g,.86),n=Math.floor(w/1.45)
  for(let k=0;k<n;k++){let i=a+(b-a)*(k+.5)/n,q=[-.95,0,.95].map(o=>spot(i,fenceU(i)+o/spoke(i).w,D));link(q[0].k,q[1].k);link(q[1].k,q[2].k);tie(q[0],out,3.6,D)
   for(let o of list)if(hypot(o.p[0]-q[2].p[0],o.p[1]-q[2].p[1])<3.4)link(o.k,q[2].k)}}}

// ---------------------------------------------------------------- up in the roof
// The ladders, each with its foot and its top. post: beside the bridge to the first one, where whoever comes down has to pass
const LADDERS=HATCH.flatMap(h=>{let on=(d,s,y)=>{let [x,Y,z]=h.sp(d,s,y);return {x,y:Y,z}},e=h.end
 return [{foot:on(-.45,0,h.yTop),top:on(.62,0,h.yWalk)},{foot:on(e+.45,1.15,h.g(e+.45)-3.05),top:on(e-.65,1.15,h.g(e-.65))}]})
const POSTS=HATCH.map(h=>{let i=h.i+1.7/arc(h.i,.73),u=TIERS[2].u0+(TIERS[2].u1-TIERS[2].u0)*18.46/20,[x,z]=flat(i,u);return {x,y:base+TIERS[2].y(i,18),z}})
const upThere=p=>p.y>base+TIERS[2].y(polar(p.x,p.z).i,19)+1.5
const away=(a,b)=>hypot(a.x-b.x,a.z-b.z),AGAIN=15 // seconds until they are told anew who goes where
let jobs=null
// Most go up after the player by the nearest way. One goes round by the other hatch, and one stays below at each of the two
function share(p){
 let [a,b]=away(POSTS[0],p)<away(POSTS[1],p)?[0,1]:[1,0],was=jobs?.of,of=new Map(),list=guards.filter(h=>h.duty?.k==='chase'&&!h.rag&&!h.brawl&&!h.climb&&!upThere({x:h.x,y:h.up,z:h.z}))
 let give=(how,far)=>{if(list.length<2)return;let h=list.find(h=>was?.get(h)?.how===how&&was.get(h).post===far.post)||list.reduce((m,h)=>far.by(h)<far.by(m)?h:m);list.splice(list.indexOf(h),1);of.set(h,{how,post:far.post})}
 give('hold',{post:b,by:h=>away(h,POSTS[b])});give('hold',{post:a,by:h=>-away(h,POSTS[a])});give('round',{post:b,by:h=>away(h,POSTS[b])})
 jobs={of,till:frame_+AGAIN}}
function reach(p,h){
 if(!upThere(p)){jobs=null;return p}
 if(!jobs||frame_>jobs.till)share(p)
 let job=jobs.of.get(h),at=job&&POSTS[job.post]
 if(job?.how==='hold')return {...at,hold:true}
 if(job?.how==='round'&&!job.past){if(upThere({x:h.x,y:h.up,z:h.z})||away(h,at)<2.5&&Math.abs(h.up-at.y)<1.5)job.past=true;else return at}
 for(let {foot,top} of LADDERS)if(away(p,foot)<1&&p.y>foot.y+.5&&p.y<top.y-.3)return top // on a ladder: up after them
 return p}

// ---------------------------------------------------------------- the guards
const guards=[]
function guard(i,u,y,more){
 let [x,z]=flat(i,u),n=guards.length,h={x,z,r:0,homeX:x,homeZ:z,span:0,dir:1,step:n*1.7,speed:1.05,run:false,idle:true,scale:1.02+(n*7%5)*.012,rag:null,up:base+y,guard:true,grit:4+n%3,rank:0,look3:n*.01,q:Array.from({length:15},()=>new V3()),keeper,...more}
 folkDeck.push([4,0,3,4][n%4]);dressWalker(h) // the fourth of the cast wears a cap
 let navy=new T.Color(0x18233a),black=new T.Color(0x15171b);h.dye[1]=navy;h.dye[2]=black;h.dye[3]=black;h.dye[6]=navy
 guards.push(h);return h}
const outward=i=>{let q=spoke(i);return Math.atan2(q.x,q.z)},metres=(i,m)=>fenceU(i)+m/spoke(i).w
// at the gates: one in front, one behind, and a third at the widest flight of steps. faces: which way he looks
for(let g of OPEN){let s=g===72?-1:1
 guard(g+s*.95,metres(g,2.2),D,{faces:outward(g),stays:false});guard(g-s*.55,metres(g,-1.6),D,{faces:outward(g),stays:true})
 if(g===72)guard(g-s*1.1,metres(g,3),D,{faces:outward(g),stays:false})}
// on their rounds: how far out, on which floor, and which way
for(let [i,u,y,way] of [[20,i=>metres(i,5),D,1],[110,i=>metres(i,5),D,-1],[4,()=>.7,D,1],[84,()=>.7,D,1],[50,()=>.69,L4,-1],[24,()=>.62,L6,1],[122,()=>.62,L6,-1],[60,i=>TIERS[0].u0+(TIERS[0].u1-TIERS[0].u0)*.75/TIERS[0].n,1,1]])
 guard(i,u(i),y,{tour:{i,u,y,way,pause:3+i%5}})
for(let h of guards){h.r=h.faces??0;people.push(h);pose(h)}

let warned=0,overstayed=false,speaker=null,downs=new Set(),police=null,out_=0,stood=0,outside=0,active=false,where=0,frame=0,wasOut=false,thrown=false
const say=s=>CITY.patrol.tell(s,false)
const watch=CITY.watch({place:{},scene:S,steps:[],guards,say,own:{graph,
 sure:onfoot.solids.sure,sight:()=>night>.5?SEEN.night:SEEN.day,stays:h=>h.stays&&hypot(h.x-person.x,h.z-person.z)>45,
 reach,help(){if(!police)callPolice()},
 entrance(){ // the top of a flight of steps, where the player doesn't look
  let l=flights.map(f=>{let x=(f.P[0]+f.Q[0])/2+f.nx*1.5,z=(f.P[1]+f.Q[1])/2+f.nz*1.5;return {x,y:base+D,z,nx:-f.nx,nz:-f.nz,far:hypot(x-person.x,z-person.z)}}).sort((a,b)=>a.far-b.far)
  return l.find(o=>o.far>45||o.far>18&&!armed.sees({x:o.x,z:o.z,up:o.y,scale:1},60))||l.at(-1)},
 still:()=>stood,arrest(){thrown=true;CITY.police.arrest('Out on bail. The stadium is closed')}}})
for(let h of guards)h.homeUp=h.up

// One of them in every frame, drawn or not. From crowdStep() in index.html, and from step() for those too far away to be drawn
function keeper(h,dt){h.drawn9=frame;tend(h,dt)}
function tend(h,dt){
 if(h.rag&&!h.brawl)fight.involve(h,true)
 if(h.brawl?.flung&&!onfoot.solids.sure(h.x,h.z))return // thrown down and left behind: far off there is no floor to hold them
 if(h.brawl)(h.move||fight.live)(h,dt)
 else if(!watch.act(h,dt))h.tour?stroll_(h,dt):post(h,dt)
 watch.arms(h)}
// at a gate, looking about
function post(h,dt){
 h.idle=true;h.run=false;h.speed=1;h.up=h.homeUp;h.lift=CITY.climbers.lift(h.x,h.z);h.step+=dt
 let to=h.faces+.7*sin(frame_*.23+h.step0)*(sin(frame_*.11+h.step0)>-.3?1:0);h.r+=Math.atan2(sin(to-h.r),cos(to-h.r))*(1-Math.exp(-dt*1.6));pose(h)}
let frame_=0
// round the building, with a stop now and then to look about
function stroll_(h,dt){
 let b=h.tour;h.up=base+b.y;h.lift=CITY.climbers.lift(h.x,h.z);b.pause-=dt
 let near=hypot(h.x-person.x,h.z-person.z)<1.2&&Math.abs(h.up-hero.y)<1.5&&walk
 if(b.pause<0){if(b.pause<-5)b.pause=18+Math.random()*30;h.idle=true;h.r+=dt*.8*sin(b.pause*1.3)}
 else if(near){h.idle=true;h.r+=Math.atan2(sin(Math.atan2(person.x-h.x,person.z-h.z)-h.r),cos(Math.atan2(person.x-h.x,person.z-h.z)-h.r))*(1-Math.exp(-dt*5))}
 else{
  h.idle=h.run=false;h.speed=1.05;let i=b.i+b.way*.02,[x0,z0]=flat(b.i,b.u(b.i)),[x1,z1]=flat(i,b.u(i));b.i=(b.i+b.way*.02*1.05*dt/hypot(x1-x0,z1-z0)+N)%N
  let [x,z]=flat(b.i,b.u(b.i)),r=Math.atan2(x1-x0,z1-z0);h.x=x;h.z=z;h.r+=Math.atan2(sin(r-h.r),cos(r-h.r))*(1-Math.exp(-dt*6))}
 h.homeX=h.x;h.homeZ=h.z;h.homeUp=h.up;h.step+=dt*(h.idle?1:6.3);pose(h)}

// ---------------------------------------------------------------- what counts as going too far
// Up on the square: a guard close by says that the stadium is closed, then says it again, and then has had enough
function warn(dt){
 let h=null,d=NOTICE;for(let g of guards){let e=hypot(g.x-person.x,g.z-person.z);if(e<d&&!g.brawl&&!g.rag&&Math.abs(g.up-hero.y)<2&&armed.sees(g)){d=e;h=g}}
 if(!h){warned=Math.max(0,warned-dt*.4);speaker=null;return}
 speaker=h;let was=warned;warned+=dt
 if(was<=0){CITY.tempers.shout(h,'closed');say('Security: the stadium is closed')}
 if(was<FIRST&&warned>=FIRST){CITY.tempers.shout(h,'back');say('Last warning. Leave the square')}
 if(warned>=FIRST+SECOND&&!overstayed){overstayed=true;CITY.tempers.shout(h,'stop')}
 if(!h.duty)turnTo(h,dt)}
const turnTo=(h,dt)=>watch.turnTo(h,person,dt,5)
function struck(h){watch.struck(h);if(h.police)stood=0}
// The police: a car in the street with its siren on, and officers on foot who come in through a gate
function callPolice(){
 police={t:0,sent:0,next:CALLED};say('Security has called the police');CITY.police.state().wanted||CITY.police.stir(2,1)}
function send(){
 let two=CITY.police.lend();police.next=police.t+SECONDS;if(!two)return
 for(let h of two)h.keeper=keeper
 police.sent++;police.two=two;watch.police(two)}
function release(){ // the officers go back to their car
 for(let h of guards)h.counted=false
 downs.clear();police=null;CITY.police.giveBack()}
// everybody back in place, as if nothing had happened
function reset(){jobs=null;for(let h of watch.extras())h.keeper=null;watch.reset();for(let h of guards){h.keeper=keeper;h.r=h.faces??h.r}release();warned=0;overstayed=false;outside=0;stood=0;speaker=null}
// at the foot of the steps in front of gate 7
function wake(){let f=flights[2],x=(f.p[0]+f.q[0])/2-f.nx*5,z=(f.p[1]+f.q[1])/2-f.nz*5;onfoot.backToRest([x,footing(x,z),z]);vx=vz=vy=0;yaw=Math.atan2(-f.nx,-f.nz)}
function step(dt){
 frame++;frame_+=dt
 let {x,z}=walk?person:pos,near=hypot(x-cx,z-cz)<AWAKE
 if(!near){if(active){active=false;reset();watch.gear(false)}return}
 active=true;where=zone()
 // knocked out or arrested up here: outside again, with nobody after the player
 let state=fight.state();if(state.out){if((out_+=dt)>1.2&&!wasOut&&(where||thrown)){wasOut=true;reset();CITY.police.stir(0);wake();if(!thrown)say('You were thrown out of the stadium')}}else{out_=0;wasOut=thrown=false}
 stood=walk&&hero.grounded&&hypot(vx,vz)<.5&&!fight.state().kick?stood+dt:0
 if(where===1&&!overstayed&&!watch.state().alarm)warn(dt);else if(!where){warned=0;speaker=null}
 if(where===2&&speaker&&!speaker.brawl&&!speaker.rag&&armed.sees(speaker)){watch.notice(speaker);speaker=null} // straight past the one who has just said that it is closed
 if(where)outside=0;else{outside+=dt;if(outside>GONE){overstayed=false;if(watch.state().alarm)watch.calm('Security has let you go')}}
 watch.step(dt,{shut:where===2||overstayed&&where===1,wild:false})
 for(let h of guards)if(h.brawl?.out&&!downs.has(h)){downs.add(h);if(downs.size>=BEATEN&&!police)callPolice()}
 if(police){
  police.t+=dt;if(where===2||where===1&&watch.state().alarm)CITY.police.tip()
  // they come in as long as security knows that the player is there, or somebody lies on the ground
  if(where&&!state.out&&police.t>police.next&&!watch.extras().length&&watch.state().ready){if(!watch.state().alarm)watch.raise();send()}
  let two=police.two;if(two&&!watch.extras().length){police.two=null;for(let h of two)h.keeper=null;CITY.police.giveBack();police.next=Math.max(police.next,police.t+SECONDS)}
  if(!where&&outside>GONE&&!police.two){if(!CITY.police.state().wanted)release()}}
 else if(downs.size&&!watch.state().alarm&&!guards.some(h=>h.brawl))downs.clear()
 for(let h of [...guards,...watch.extras()])if(h.drawn9!==frame-1)tend(h,dt) // too far off to be drawn
 watch.gear(night>.45)}
return {step,struck,guards,watch,zone,polar,reset,ways:()=>watch.map(),state:()=>({...watch.state(),where,warned,overstayed,downs:downs.size,police:police&&{t:police.t,sent:police.sent},stood})}})()
