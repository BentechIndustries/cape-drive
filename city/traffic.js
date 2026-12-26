// Moving cars on every street of the map. Nothing here is set up by hand for a district: at the start the street
// tables, the old one and those of every city/<area>.js, are joined into one network, and lanes, turns and cars are
// made from it around the player as they go. An area added later has traffic as soon as its streets are in the table.
const vehicles=[],nearbyCars=[]
let robotTime=0,passing=0
{
// Estimated spacing of the cars at the busiest time in metres, and free-flow speed in metres a second.
const PROFILES=new Map([
 ['Main Road',[41,11]],['Regent Road',[49,10]],['Helen Suzman Boulevard',[46,16]],
 ['Beach Road',[60,11]],['High Level Road',[85,12]],['Granger Bay Boulevard',[72,11]],
 ['Fritz Sonnenberg Road',[98,10]],['Bay Road',[117,9]],['Vlei Road',[135,9]],
 ['Bill Peters Drive',[140,8]],['Camps Bay Drive',[110,15]],['Portswood Road',[90,9]],['Ocean View Drive',[158,8]],
 ...['Nelson Mandela Boulevard','F.W. de Klerk Boulevard','Settlers Way','Hospital Bend','Rhodes Drive','Union Avenue','Edinburgh Drive','Black River Parkway'].map(n=>[n,[19,17]]),['Philip Kgosana Drive',[13,17]]])
// Scenic roads along the coast and over the mountain have just a car now and then: each side has one in LONELY metres. Name,
// speed, and for a name that also belongs to a busy street the part of the map that is meant: from x, z to x, z. Most of them
// are on the City's list of scenic drives. The last two come with Hout Bay and Kirstenbosch.
const LONELY=1400
const SCENIC=[['Victoria Road',15,[-4000,4450,-600,12400]],['Kloof Road',11,[-800,1700,900,3200]],['Lower Kloof Road',11],['Signal Hill Drive',10],
 ['Tafelberg Road',10],['Military Road',8,[2100,-200,2600,1100]],['Rhodes Memorial',8],["Chapman's Peak Drive",12],['Rhodes Drive',14,[1500,8000,5200,11000]]]
const scenic=(name,[x,z])=>SCENIC.find(([n,,a])=>n===name&&(!a||x>a[0]&&z>a[1]&&x<a[2]&&z<a[3]))
// the other streets go by their width: ten metres is a main road, seven a side street, six a lane
const profile=(name,w,way,shop)=>PROFILES.get(name)||(w>=9?[way?65:75,way?13:11]:w>=8||shop?[110,9]:w>=7?[240,7]:[420,6])
// cars at once: on a phone that has little memory (CITY.small, every iPhone), on low graphics, and otherwise
const most=()=>CITY.small?30:quality==='low'?60:95
const NARROW=5 // metres: two cars can't pass each other in a street narrower than this, so none drive there
// Quiet places get every car their streets ask for. Beyond the first 25, fewer than half of them come, so that the busiest
// parts of the city don't cost much more to draw than the rest.
const MOTORWAY=30 // roads with cars closer together than this are always busy, so nearly all of theirs come
const crowd=want=>{let calm=CITY.small?12:25;return Math.min(most(),want<calm?want:calm+(want-calm)*.44)}
const turnBy=(a,b)=>Math.atan2(sin(b-a),cos(b-a))
let seed=7;const rand9=()=>{seed=(seed*16807)%2147483647;return seed/2147483647} // rand() places things in the world, so it is left alone

// ---------------------------------------------------------------- the network
// A street runs between junctions, and a lane is one direction of such a stretch. Junctions a few metres apart, as
// where two halves of a road are crossed, count as one, so that nobody has to stop in the middle.
const lanes=[],spots=bucket(60),longs=bucket(60) // junctions by place, and the pieces of long stretches between two of them
// Is the way shut for a car at street level, by the ramp of a raised road or a bridge that is too low? 0 if it is free,
// or how high the car would have to climb. The foot of a ramp may reach a little over the street beside it.
const FOOT=1
const step=(x,z)=>{
 let most=0
 for(let s of deckCells.at(x,z)){let t=along(s,x,z);if(t!==t)continue
  let h=deckTop(s,clamp(t,0,1),x,z)-gnd(x,z);if(h>.25&&(s.fill||h-thick(s,x,z)<3.58))most=Math.max(most,s.fill?h:9)}
 return most}
const shut=(x,z)=>step(x,z)>FOOT
{
 const rows=[],heading=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1])
 R.forEach(([name,w,p],id)=>{if(w>=NARROW)rows.push({name,w,p,id,way:p.slice(1).map(([u,v],i)=>oneWayAt((u+p[i][0])/2,(v+p[i][1])/2,heading(p[i],[u,v])))})})
 for(let a of CITY.areas)a.R.forEach(([name,w,p,way,shop,aside],i)=>{if(w>=NARROW)rows.push({name,w,p,shop,aside,two:a.two?.[name]?.filter(q=>q[0]===+(p[0][1]<p.at(-1)[1])),id:1e5+a.firstStreet+i,way:p.slice(1).fill(way?1:0),
  strip:(v=>v-Math.floor(v)<.5?-1:1)(sin(i*127.1+3*311.7)*43758.5453)})}) // which side has the parked cars, as in tools/city.py
 // Where a point lies on a street, as [distance, street, number of the piece, how far along it]. up: its height on a raised road
 const onto=(q,most,o,up=0,street=false)=>{
  let best=[most];for(let r of around(q))if(r.o!==o&&!(street&&r.o.deck)&&Math.abs((r.o.deck?r.h:0)-up)<2){
   let [X,Z]=r.a,dx=r.b[0]-X,dz=r.b[1]-Z,t=clamp(((q[0]-X)*dx+(q[1]-Z)*dz)/(dx*dx+dz*dz||1),0,1),d=hypot(q[0]-X-t*dx,q[1]-Z-t*dz);if(d<best[0])best=[d,r.o,r.i,t,r]}
  return best}
 // the raised roads, whose ends are drawn on to the streets and to each other
 // Nobody drives on to the unfinished ones, which end in the air.
 CITY.land.decks.forEach(([w,p,,name,more],i)=>more?.own||name==='Unfinished flyover'||rows.push({name,w:w>9?10:7,p:p.map(q=>[...q]),two:CITY.areas.some(a=>a.two?.[name])&&[],id:-1-i,deck:true}))
 // a point just inside the edge of the map wherever a street crosses it
 const onMap=(x,z)=>inside(x,z,perimeter)||CITY.has(x,z)
 for(let o of rows)for(let i=o.p.length-1;i>0;i--){
  let a=o.p[i-1],b=o.p[i],A=onMap(a[0],a[1]);if(A===onMap(b[0],b[1])||hypot(b[0]-a[0],b[1]-a[1])<8)continue
  let lo=0,hi=1;for(let n=0;n<14;n++){let t=(lo+hi)/2;if(onMap(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]))===A)lo=t;else hi=t}
  let t=A?lo:hi,at=a.map((v,k)=>v+t*(b[k]-v));o.p=[...o.p.slice(0,i),at,...o.p.slice(i)];o.way?.splice(i-1,0,o.way[i-1])}
 let pieces
 const around=q=>pieces.at(...q),index=()=>{pieces=bucket(40)
  for(let o of rows)for(let i=1;i<o.p.length;i++){let a=o.p[i-1],b=o.p[i];pieces.add(Math.min(a[0],b[0])-3,Math.min(a[1],b[1])-3,Math.max(a[0],b[0])+3,Math.max(a[1],b[1])+3,{o,i,a,b,h:o.deck?(a[3]+b[3])/2:0})}}
 const corner=q=>Math.round(q[0]*10)*1e6+Math.round(q[1]*10)+(q[3]>1.5?.5:0),uses=new Map(),nodes=new Map()
 // puts in the corners that were noted in cuts, as [number of the piece + how far along it, point]
 const cut=()=>{for(let o of rows)if(o.cuts){for(let [k,q] of o.cuts.sort((a,b)=>b[0]-a[0])){let i=Math.floor(k);o.p=[...o.p.slice(0,i),q,...o.p.slice(i)];o.way?.splice(i-1,0,o.way[i-1])}o.cuts=null}}
 // Each area draws its streets a little past its border, so where two areas meet, both can have the last metres of a street.
 // Once is enough: twice, the cars on one would wait for those on the other, and none could start there. So both get the same
 // corners, and then each piece stays in the last row that has it, which is that of the area that was built later.
 index()
 for(let o of rows)if(o.id>=1e5)for(let q of [o.p[0],o.p.at(-1)]){
  let [,on,i,t,r]=onto(q,.3,o);if(on&&!on.deck&&on.name===o.name&&corner(q)!==corner(r.a)&&corner(q)!==corner(r.b))(on.cuts??=[]).push([i+t,q])}
 cut()
 const pair=(a,b)=>[corner(a),corner(b)].sort().join(),has=new Map()
 for(let o of rows)if(!o.deck)o.p.forEach((q,i,p)=>i&&has.set(pair(p[i-1],q),o))
 for(let o of rows.splice(0)){
  if(o.deck){rows.push(o);continue}
  let line=null
  o.p.forEach((q,i,p)=>{
   if(!i||has.get(pair(p[i-1],q))!==o){line=null;return}
   if(!line)rows.push(line={...o,p:[p[i-1]],way:[]});line.p.push(q);line.way.push(o.way[i-1])})}
 index()
 const use=(q,n)=>{let k=corner(q);uses.set(k,(uses.get(k)||0)+n)}
 const ground=new Set(rows.flatMap(o=>o.deck?[]:o.p.map(corner)))
 for(let {p} of rows)p.forEach((q,i)=>use(q,i&&i<p.length-1?1:1.5))
 // A side street often ends on another one between two of its corners, and a ramp a step beside the street it leaves.
 for(let o of rows)for(let e of [0,o.p.length-1]){
  let q=o.p[e],foot=o.deck&&q[3]<.6;if(foot?ground.has(corner(q)):uses.get(corner(q))>=2)continue
  let [,on,i,t,r]=onto(q,o.deck?2.7:1.2,o,q[3],foot);if(!on&&uses.get(corner(q))>=2)continue
  if(!on&&o.deck)[,on,i,t,r]=onto(q,2.7,o,q[3]);if(!on)continue
  let near=t*hypot(r.b[0]-r.a[0],r.b[1]-r.a[1])<1.5?r.a:(1-t)*hypot(r.b[0]-r.a[0],r.b[1]-r.a[1])<1.5?r.b:null
  let at=near||[r.a[0]+t*(r.b[0]-r.a[0]),r.a[1]+t*(r.b[1]-r.a[1]),0,on.deck?r.a[3]+t*(r.b[3]-r.a[3]):0]
  if(!near)(on.cuts??=[]).push([i+t,at])
  o.p=o.p.slice();o.p[e]=o.deck?[at[0],at[1],0,near||on.deck?at[3]||0:0]:at;use(at,2.5)}
 // An area draws its streets a little past its border, and the edge of the map runs behind their ends (tools/map_edge.py).
 // There the road goes on in real life, so cars leave and arrive.
 const brink=new Set()
 for(let o of rows)if(o.id>=1e5)for(let e of [0,o.p.length-1]){
  let q=o.p[e],r=heading(o.p[e?e-1:1],q);if(uses.get(corner(q))<2&&!CITY.has(q[0],q[1])&&[40,60,80].some(d=>!onMap(q[0]+d*sin(r),q[1]+d*cos(r))))brink.add(corner(q))}
 // Pieces of one street often end together on another that runs straight on there, or a few metres short of it.
 // reach: how far to look, from an end that nothing else meets
 for(let o of rows)for(let e of [o.p.length-1,0]){
  let q=o.p[e],k=corner(q),lone=uses.get(k)<2,way=o.way?.[e?e-1:0]||0,m=o.p[e?e-1:1],r=heading(m,q),up=o.deck?q[3]:0,reach=lone?(o.deck||way?16:5):1.2,best=[reach]
  if(o.deck&&!lone||brink.has(k))continue
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let c of pieces.at(q[0]+i*reach,q[1]+j*reach)){
   if(c.o===o||!o.deck&&c.o.deck||c.o.p.some(n=>corner(n)===k))continue
   let [X,Z]=c.a,dx=c.b[0]-X,dz=c.b[1]-Z,t=clamp(((q[0]-X)*dx+(q[1]-Z)*dz)/(dx*dx+dz*dz||1),0,1);if(Math.abs((c.o.deck?c.a[3]+t*(c.b[3]-c.a[3]):0)-up)>3)continue
   let x=X+t*dx,z=Z+t*dz,d=hypot(q[0]-x,q[1]-z)
   if(d>=best[0]||d>1.5&&(x-q[0])*sin(r)+(z-q[1])*cos(r)<-.5*d)continue
   let to=c.o.way?.[c.i-1]||0;if(d>1.5&&to&&cos(heading(c.a,c.b)-r)*to*(way*(e?1:-1)||1)<-.3)continue // not into the other half of the road
   best=[d,c,t,c.o.deck?[x,z,0,c.a[3]+t*(c.b[3]-c.a[3])]:[x,z]]}
  let [d,c,t,at]=best;if(!c)continue
  let near=[c.a,c.b].find(n=>hypot(n[0]-at[0],n[1]-at[1])<1.5)
  if(lone&&d>.05){at=near||at;o.p=o.p.slice();o.way=o.way?.slice();if(o.deck)at=[at[0],at[1],0,at[3]||0];if(e){o.p.push(at);o.way?.push(o.way.at(-1))}else{o.p.unshift(at);o.way?.unshift(o.way[0]);o.more=1;for(let u of o.cuts||[])u[0]++}
   if(!near)(c.o.cuts??=[]).push([c.i+(c.o.more||0)+t,at]);use(at,2.5)}
  else{(c.o.cuts??=[]).push([c.i+(c.o.more||0)+Math.min(t,.999),q]);use(q,1.5)}}
 cut()
 // The tables do not say which way a raised road runs. It goes on as the streets at its ends do, and a ramp as the raised road it joins.
 const ends=new Map() // the streets at each end of a raised road
 for(let o of rows)if(o.deck)for(let q of [o.p[0],o.p.at(-1)])ends.set(corner(q),[])
 for(let o of rows)o.p.forEach((q,i)=>ends.get(corner(q))?.push([o,i]))
 for(let n=0;n<12;n++)for(let o of rows)if(o.deck&&!o.way){
  let votes=0,known=0
  for(let e of [0,1]){let q=e?o.p.at(-1):o.p[0],r=e?heading(o.p.at(-2),q):heading(q,o.p[1])
   for(let [s,i] of ends.get(corner(q)))if(s!==o&&s.way)for(let j of [i-1,i])if(s.p[j]&&s.p[j+1]){let c=cos(heading(s.p[j],s.p[j+1])-r);if(Math.abs(c)>.8){let k=!o.name&&s.deck?3:1;known+=k;votes+=k*s.way[j]*Math.sign(c)}}}
  if(known)o.way=o.p.slice(1).fill(Math.abs(votes)>known*(o.name?.4:.2)?Math.sign(votes):0)}
 const node=q=>{let k=corner(q),n=nodes.get(k);if(!n)nodes.set(k,n={x:q[0],z:q[1],ends:[],gate:brink.has(k)});return n}
 const edges=[]
 for(let o of rows){
  let p=o.p,line=null,length=0,way=0,free=9
  const close=stub=>{
   if(line?.length>1&&(!stub||length>25)){let e={o,p:line,length,way:Math.abs(way)>.5*length?Math.sign(way):0,a:node(line[0]),b:node(line.at(-1))};edges.push(e);e.a.ends.push(e);e.b.ends.push(e)}
   length=way=0}
  p.forEach((q,i)=>{
   if(!onMap(q[0],q[1])){if(line?.length){let last=node(line.at(-1));close();last.gate=true}line=null;return}
   if(!line){line=[q];if(i)node(q).gate=true;return}
   let [X,Z]=p[i-1],[u,v]=q,l=hypot(u-X,v-Z);if(l<.05)return
   const go=to=>{if(!line.length){line=[to];return}let last=line.at(-1),d=hypot(to[0]-last[0],to[1]-last[1]);if(d<.05)return;line.push(to);length+=d;way+=d*(o.way?.[i-1]||0)}
   // Where the way is shut, the street ends short of that and begins again beyond it. free: metres since the last such place
   if(!o.deck)for(let t=0,n=Math.ceil(l/4),good=null;t<=n;t++){
    let at=[X+(u-X)*t/n,Z+(v-Z)*t/n]
    if(shut(...at)){if(line.length){if(good)go(good);close(true)}line=[];free=0}
    else{if(free<9&&(free+=l/n)>=9)go(at);good=at}}
   if(free>=9)go(q)
   if(uses.get(corner(q))>=2){close();if(free<9&&!o.deck&&shut(...q))line=[];else{line=[q];free=1e3}}})
  close()}
 // junctions a few metres apart are one
 const top=n=>{while(n.up)n=n.up;return n}
 for(let n of nodes.values())n.box=[n.x,n.z,n.x,n.z]
 for(let e of edges.filter(e=>e.length<15).sort((a,b)=>a.length-b.length)){
  let a=top(e.a),b=top(e.b);if(a===b){e.within=e.a!==e.b;continue}
  let A=a.box,B=b.box,box=[Math.min(A[0],B[0]),Math.min(A[1],B[1]),Math.max(A[2],B[2]),Math.max(A[3],B[3])]
  if(hypot(box[2]-box[0],box[3]-box[1])>34)continue
  b.up=a;a.box=box;e.within=true}
 const joins=new Map(),join=n=>{let t=top(n),c=joins.get(t);if(!c)joins.set(t,c={x:(t.box[0]+t.box[2])/2,z:(t.box[1]+t.box[3])/2,in:[],out:[]});return c}
 const lay=(e,dir)=>{
  let {o}=e,[from,to]=dir>0?[e.a,e.b]:[e.b,e.a],quiet=scenic(o.name,e.p[e.p.length>>1]),[spacing,speed]=quiet?[LONELY,quiet[1]]:profile(o.name,o.w,e.way,o.shop)
  let l={e,dir,start:from,end:to,name:o.name,id:o.id,spacing,speed,tail:join(from),head:join(to)};l.head.in.push(l);l.tail.out.push(l);lanes.push(l)}
 for(let e of edges)if(!e.within)for(let dir of e.way?[e.way]:[1,-1])lay(e,dir)
 const ends9=(l,last)=>{let p=l.dir>0===last?l.e.p.at(-1):l.e.p[0],m=l.dir>0===last?l.e.p.at(-2):l.e.p[1];return {x:p[0],z:p[1],up:l.e.o.deck?p[3]||0:0,r:last?heading(m,p):heading(p,m)}}
 // Cars turn round at the end of a cul-de-sac, and wherever a street leads only to places without a way back.
 const round=l=>{let m=l.e.way||l.end.gate?null:l.head.out.find(m=>m.e===l.e&&m.dir!==l.dir);if(!m||l.next.some(n=>n.to===m))return false;l.next.push({to:m,path:[l.end],round:true});return true}
 // How lanes lead on into each other
 const connect=()=>{
  // which can be reached from the end of each, and by which corners inside the junction
  for(let l of lanes)l.next=[]
  for(let c of joins.values())for(let l of c.in){
   let seen=new Map([[l.end,[l.end]]])
   for(let [n,path] of seen){
    for(let e of n.ends)if(e.within){let m=e.a===n?e.b:e.a;if(e.way&&(e.way>0)!==(e.a===n)||seen.has(m))continue;seen.set(m,[...path,m])}
    for(let m of c.out)if(m.start===n&&m.e!==l.e)l.next.push({to:m,path})}}
  for(let l of lanes)if(!l.next.length)round(l)
  // The two pieces of a road may stop a few metres short of each other, as at the foot of a ramp. And where one half of a
  // road ends, as at a bank that blocks it, cars cross over to the half that comes back.
  let led=new Set(lanes.flatMap(l=>l.next.map(n=>n.to))),blind=lanes.filter(l=>!l.next.length&&!l.end.gate),begin=lanes.filter(l=>!led.has(l)&&!l.start.gate)
  const gap=(l,m)=>{if(Math.abs(l.end.x-m.start.x)>21||Math.abs(l.end.z-m.start.z)>21)return 1e3;let a=ends9(l,true),b=ends9(m,false),d=hypot(b.x-a.x,b.z-a.z);return l.e===m.e||d>20||Math.abs(a.up-b.up)>1.5||cos(a.r-b.r)<-.1||d>3&&(b.x-a.x)*sin(a.r)+(b.z-a.z)*cos(a.r)<.2*d?1e3:d}
  const best=(list,cost)=>{let most=1e3,to=null;for(let m of list){let d=cost(m);if(d<most){most=d;to=m}}return to}
  for(let l of blind){let to=best(lanes,m=>gap(l,m));if(to)l.next.push({to,path:[l.end]})}
  for(let m of begin){let from=best(lanes,l=>gap(l,m));if(from&&!from.next.some(n=>n.to===m))from.next.push({to:m,path:[from.end]})}
  for(let l of blind)if(!l.next.length&&l.e.way){let to=best(begin,m=>{let d=hypot(l.end.x-m.start.x,l.end.z-m.start.z);return m===l||d>45||!l.e.o.deck!==!m.e.o.deck?1e3:d});if(to)l.next.push({to,path:[l.end]})}}
 // Keep only what lies on a round trip. A lane that leads nowhere else would fill up, and one that nothing leads to
 // would stay empty. Where a street leaves the map, cars leave and arrive, so that counts as going on. (This is
 // Tarjan's way of finding the parts of a network in which every place can be reached from every other.)
 const prune=()=>{for(let again=true;again;){
  let enter=lanes.filter(l=>l.start.gate),count=0,stack=[]
  for(let l of lanes){l.after=l.end.gate?enter:l.next.map(n=>n.to);l.at=l.low=0;l.part=null}
  for(let first of lanes){if(first.at)continue
   let work=[[first,0]];first.at=first.low=++count;stack.push(first);first.open=true
   while(work.length){
    let top=work.at(-1),[l]=top
    if(top[1]<l.after.length){let m=l.after[top[1]++]
     if(!m.at){m.at=m.low=++count;stack.push(m);m.open=true;work.push([m,0])}else if(m.open)l.low=Math.min(l.low,m.at)}
    else{work.pop();if(work.length){let up=work.at(-1)[0];up.low=Math.min(up.low,l.low)}
     if(l.low===l.at){let part=[],m,length=0;do{m=stack.pop();m.open=false;part.push(m);length+=m.e.length}while(m!==l);for(let m of part){m.part=l;m.on=length>120&&part.length>1}}}}}
  again=false;for(let l of lanes)if(!l.end.gate&&!l.next.some(n=>n.to.part===l.part)&&round(l))again=true}}
 connect();prune()
 // A small one-way street that still leads nowhere, or that nothing leads to, is open both ways for them.
 for(let n=0;n<4;n++){
  let odd=[...new Set(lanes.filter(l=>!l.on&&l.e.way&&!l.e.o.deck&&l.e.o.w<9&&l.name).map(l=>l.e))];if(!odd.length)break
  for(let e of odd){let dir=-e.way;e.way=0;lay(e,dir)}
  connect();prune()}
 for(let l of lanes){l.gate=l.end.gate;l.after=null}
 for(let l of lanes)if(!l.e.way)l.other=l.tail.in.find(m=>m.e===l.e&&m.dir!==l.dir&&m.on)
 for(let l of lanes)l.next=l.on?l.next.filter(n=>n.to.part===l.part):[]
 lanes.splice(0,lanes.length,...lanes.filter(l=>l.on))
 for(let l of lanes)for(let {to} of l.next)if(to.tail!==l.head){ // a step apart, but one junction for the cars
  let c=l.head,d=to.tail;c.x=(c.x+d.x)/2;c.z=(c.z+d.z)/2;for(let m of d.in)m.head=c;for(let m of d.out)m.tail=c
  c.in.push(...d.in);c.out.push(...d.out);d.in=[];d.out=[]}
 for(let c of joins.values()){c.in=c.in.filter(l=>l.on);c.out=c.out.filter(l=>l.on);if(c.in.length||c.out.length)spots.add(c.x,c.z,c.x,c.z,c)}
 // Halfway along the coast road the next junction can be half a kilometre off, so a long stretch brings its own two along. On a
 // lonely road it does so sooner, because cars turn up there up to 60 m beyond the distance from which they may come and go.
 let first=new Map();for(let l of lanes)if(!first.has(l.e))first.set(l.e,l)
 for(let [e,l] of first)if(e.length>130||l.spacing===LONELY){
  let ends=[l.tail,l.head],sooner=l.spacing===LONELY?60:0
  for(let i=1;i<e.p.length;i++){let a=e.p[i-1],b=e.p[i];longs.add(Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1]),{a,b,ends,sooner})}}
 CITY.taxis.plan(lanes);CITY.buses.plan(lanes)
}
// The traffic lights that work, on Beach Road
robots.forEach(([x,z],i)=>{
 for(let l of lanes){if(l.name!=='Beach Road')continue
  let p=l.dir>0?l.e.p:[...l.e.p].reverse()
  each(p,(_,__,d,r,X,Z)=>{
   let t=(x-X)*sin(r)+(z-Z)*cos(r)
   if(t>=0&&t<d&&Math.abs((x-X)*cos(r)-(z-Z)*sin(r))<1){
    let px=x+2.95*cos(r),pz=z-2.95*sin(r),y=gnd(px,pz)
    let post=new T.Mesh(cyl,new T.MeshLambertMaterial({color:0xe3a827}))
    post.scale.set(.105,3.5,.105);post.position.set(px,y+1.75,pz);S.add(post)
    let head=new T.Mesh(cube,new T.MeshLambertMaterial({color:0x172126}))
    head.scale.set(.49,1.28,.31);head.position.set(px,y+3.24,pz);head.rotation.y=r;S.add(head)
    let light={i,x,z,phase:0,lamps:signalColors.map((c,j)=>bulb(px-.18*sin(r),y+2.86+j*.38,pz-.18*cos(r),c,.151))};signals.push(light);(l.lights??=[]).push(light)}
   })}})

// ---------------------------------------------------------------- the lines cars follow
// Lanes and turns are both routes: points every metre and a half with the distance s along the route, the speed v that
// the bend allows and the height above the ground on a raised road. They are made when the player comes near.
const [W9,L9]=[0,1].map(i=>Math.max(...Object.values(FLEET).filter(d=>d!==FLEET.bus&&!d.only).map(d=>d.half[i]))) // room for the largest car
const sizeOf9=q=>q.big?FLEET.bus.half:[W9,L9] // on the way of a bus, room for that
const tracks=bucket(30)
for(let [,,p] of CITY.rails?.ways||[])for(let i=1;i<p.length;i++){let [a,b]=p[i-1],[u,v]=p[i];tracks.add(Math.min(a,u),Math.min(b,v),Math.max(a,u),Math.max(b,v),[a,b,u,v])}
const beside=(o,q)=>!(o.file&&q.on===o.on&&(merging(o)||o.file===2&&q.file&&merging(q)))&&Math.abs((o.aside||0)-(q.aside||0))>FLEET[o.kind].half[0]+FLEET[q.kind].half[0]+.15 // room to pass each other in one lane
// Motorways have three lanes painted on each half, FILE metres apart, and the line runs along the middle one. Cars use all
// three. Whoever turns off, and everybody where the road goes on narrower, is on the line again before the junction.
// l.files: from where to where there is room for that on a lane. o.file: 1, 2 or 3 from the right, 0 anywhere else.
// On the freeway and the bridges with an island city/freeway.js knows the lanes that are painted: the line runs along one of
// them, l.wide is how far apart they are, and l.side how many lie to the right and to the left of it.
let made9=0 // goes up whenever a road is made or taken away
const FILE=3.2,ease=(s,a,b)=>T.MathUtils.smoothstep(s,a,b)
// Everywhere else city/lanes.js knows them (l.ruled), on streets with two directions too.
const roomy=l=>!l.from&&(l.ruled||l.e.way&&l.spacing<MOTORWAY)&&(l.side?l.side[0]+l.side[1]>0:l.e.o.w>=9&&(l.centred??=Math.abs(offset(l.e,l.dir))<.1))
// The freeways of the island have two lanes beside a hard shoulder: how far to the left of the line each is. `two` in
// city/<area>.js also has the places where a third lane opens beside them: [does the road go south, from z, to z, over how
// many metres, where the two lanes run there]
const PAIR=[-2.95,1.1],pairOf=l=>(l.from?l.to:l).e?.o.two,wide9=l=>(l.from?l.to:l).wide||FILE
const has9=(l,n)=>n<=(pairOf(l)?2:3)&&(!l.side||n>=2-l.side[0]&&n<=2+l.side[1]) // is there a lane n on this road?
function fileAt(l,n,z=NaN){
 let two=pairOf(l);if(!two)return (n-2)*wide9(l)
 let i=Math.min(n,2)-1,q=two.find(q=>z>q[1]&&z<q[2]);return q?PAIR[i]+(q[4+i]-PAIR[i])*clamp((q[0]?z-q[1]:q[2]-z)/q[3],0,1):PAIR[i]}
function files(l){
 if(!roomy(l))return null
 let now=l.zones.length*1e6+made9;if(l.counted===now)return l.files
 l.counted=now;l.files=null
 let tight=l.lane.filter(p=>{ // another road runs right beside it
  let K=cellOf(p.x,p.z);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let q of cells.get(K+i*8192+j)||[])if(q.q!==l&&!q.q.from&&Math.abs(q.up-p.up)<2.5){
   let dx=q.x-p.x,dz=q.z-p.z,on=Math.abs(dx*sin(p.h)+dz*cos(p.h)),off=dx*cos(p.h)-dz*sin(p.h);if(on<3&&Math.abs(off)>.8&&(l.ruled?off<(l.side[1]+.5)*l.wide+.6&&off>-(l.side[0]+.5)*l.wide-.6:Math.abs(off)<8.8))return true}})
 l.tight=tight.length>0
 let taken=[...l.zones.map(z=>[z.a,z.b]),...tight.map(p=>[p.s-6,p.s+6]),...(l.stops||[]).map(q=>[q.s-25,q.s+5]),...(l.rails?[[l.rails-30,l.rails+10]]:[]),[l.total,l.total]].sort((a,b)=>a[0]-b[0]),from=0
 for(let [a,b] of taken){if(a-from>(l.ruled?130:180)&&(!l.files||a-from>l.files[1]-l.files[0]))l.files=[from,a];from=Math.max(from,b)}
 return l.files}
// the way straight on to the next piece of the same road
const free9=l=>{files(l);return roomy(l)&&!l.tight}
const straight=l=>free9(l)&&l.links?.find(k=>k.turn<.3&&free9(k.to))||null
// Does it stay on this road past the next junction? Pieces too short to change lanes on are looked beyond.
function stays(o){
 for(let i=o.on.from?-1:0;;i+=2){
  let l=i<0?null:o.path[i],k=o.path[i+1];if(l){let f=files(l);if(f&&f[1]<l.total-60)return false;if(!k)return !!straight(l);if(k!==straight(l))return false}
  else if(k!==o.on.to)return false
  let to=o.path[i+2];if(to&&!has9(to,o.file))return false;if(!to||files(to)&&files(to)[0]<60)return true}}
// how far to its side a car is, 0 to 1
function abreast(o){
 let l=o.on;if(!o.file)return 0
 if(l.from)return o.through===l?1:0
 let f=files(l),on=o.through===l,go=stays(o);if(!f)return on&&go?1:0
 return (on&&o.s<f[1]?1:ease(o.s,f[0],f[0]+40))*(go?1:1-ease(o.s,f[1]-60,f[1]-10))}
const aside9=o=>fileAt(o.on,o.file,o.z)*abreast(o)
const merging=o=>{let f=files(o.on);return f?o.s>f[1]-120&&!stays(o):o.through===o.on&&!stays(o)}
// Which lane a car takes: one that the car in front has not, and another when it is held up and there is room.
function pickFile(o,cars,at,dt){
 if(o.kind==='bus'){o.file=0;return}
 if(!files(o.on)){if(o.through!==o.on)o.file=0;return}
 let next=cars[at+1],list=[1,2,3].filter(n=>has9(o.on,n))
 if(o.file&&!list.includes(o.file))o.file=list.reduce((a,b)=>Math.abs(b-o.file)<Math.abs(a-o.file)?b:a) // the road has fewer lanes from here on
 if(!o.file){let n=Math.floor(hash(o.pace*1e3,o.tag)*list.length);o.file=list[next?.file===list[n]?(n+1)%list.length:n];o.stay=3}
 o.stay-=dt;if(o.stay>0||merging(o)||o.hustle&&o.hustle.phase!=='cruise')return
 for(let i=at+1;cars[i]&&cars[i].s-o.s<30;i++)if(cars[i].file===o.file&&cars[i].speed<o.on.speed*o.pace*.85){
  let free=[o.file-1,o.file+1].filter(n=>list.includes(n)&&cars.every(c=>c===o||Math.abs((c.aside||0)-fileAt(o.on,n,o.z))>2.4&&c.file!==n||c.s-o.s>22||o.s-c.s>14+2*Math.max(0,c.speed-o.speed)))
  o.stay=free.length?5:1;if(free.length)o.file=free[Math.floor(rand9()*free.length)];return}}
const moved9=(p,aside)=>{if(aside){p.x+=aside*cos(p.r);p.z-=aside*sin(p.r)}return p} // so far to the left of the line
function locate9(route,s){
 let p=route.lane,i=0,j=p.length-1
 while(j-i>1){let k=(i+j)>>1;if(p[k].s<s)i=k;else j=k}
 let a=p[i],b=p[j],f=clamp((s-a.s)/(b.s-a.s||1),0,1)
 return {x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f,r:Math.atan2(b.x-a.x,b.z-a.z),h:b.h,v:b.v,up:a.up+(b.up-a.up)*f,off:b.off}} // off: how far to the left of the middle of the street, on a lane
// each bend at its own pace, braking in good time for it
function pace(route,most){
 let q=route.lane,n=q.length,r=null
 q.forEach((p,i)=>{
  let a=q[Math.max(0,i-1)],b=q[Math.min(n-1,i+1)],c=q[Math.min(n-1,i+2)],turn=Math.abs(turnBy(Math.atan2(b.x-a.x,b.z-a.z),i<n-2?Math.atan2(c.x-b.x,c.z-b.z):Math.atan2(b.x-a.x,b.z-a.z)))
  p.v=clamp(Math.sqrt(2.4*Math.max(.8,(c.s-a.s)/2)/(turn||.001)),2.6,most)
  // the nose lags behind the line in a bend, as in driveCity
  let e=q[i||1],f=q[Math.max(0,i-1)],h=Math.atan2(e.x-f.x,e.z-f.z);r=r===null?h:r+turnBy(r,h)*(1-Math.exp((f.s-p.s)/2.2));p.h=r})
 for(let i=n-1;i--;)q[i].v=Math.min(q[i].v,Math.sqrt(q[i+1].v**2+4*(q[i+1].s-q[i].s)))
 route.total=q[n-1].s}
// Two halves of a road are sometimes drawn almost on top of each other. Then each keeps to its own side.
function halves(e,dir){
 let i=e.p.length>>1,[x,z]=e.p[i-1],[u,v]=e.p[i],r=Math.atan2(u-x,v-z)+(dir<0?PI:0);x=(x+u)/2;z=(z+v)/2
 return !e.o.deck&&roadCells.at(x,z).some(s=>{
  if(s.id===e.o.id||s.w<6)return false
  let c=cos(s.r-r),d=Math.abs((x-s.X)*cos(s.r)-(z-s.Z)*sin(s.r)),t=(x-s.X)*sin(s.r)+(z-s.Z)*cos(s.r);return Math.abs(c)>.96&&d<4&&t>0&&t<hypot(s.u-s.X,s.v-s.Z)})?1.3:0}
const offset=(e,dir)=>e.way?halves(e,dir):e.o.deck?1.5:e.o.w===7?1.23-.92*(e.o.strip||(hash(e.o.id,5)<.5?-1:1))*dir:e.o.w<6?1.15:e.o.w<7?1.36:(e.o.w<9?1.15:e.o.w>10?1.75:1.48)-(e.o.aside||0)*dir // seven-metre streets have a parking strip on only one side; aside: how far to the right of the line the middle of the lanes lies, where a street has that in its row
// how far short of a corner a lane ends, for room to turn
function setBack(e,n){
 const away=(e,n)=>{let p=e.a===n?e.p:[...e.p].reverse();return Math.atan2(p[1][0]-p[0][0],p[1][1]-p[0][1])}
 let r=away(e,n),back=.8
 for(let q of n.ends)if(q!==e||e.a===e.b){let t=Math.abs(turnBy(r,q===e?away(e,n)+PI/2:away(q,n)));if(t<2.75)back=Math.max(back,q.o.w/2/Math.max(.5,sin(t))+3.2)}
 return Math.min(back,13)}
const side=(e,dir,big)=>big&&!e.way&&e.o.w>7&&e.o.w<9?1.27:offset(e,dir)
// the lane that city/lanes.js has painted at a spot, for those who look along r: how far to the left of the middle it lies, how many lanes
// go that way, how wide they are and where the left edge of the outer one is. null where there is one each way, and on roads that have other tables
const ruled9=(e,x,z,r)=>e.o.deck||e.o.two||e.o.aside?null:CITY.lanes.place(x,z,r)
// Where a street gets wider or narrower, half of the way from its lane to the one that goes on from there
const halfway=(l,n,off)=>{let {e}=l,q=n.ends.length===2&&n.ends.find(q=>q!==e&&!q.way===!e.way&&q.o.name===e.o.name);return q?(off+tip9({e:q,dir:(q.a===n)===(n===l.start)?-1:1,bus:l.bus},n===l.start).off)/2:off}
const swing=l=>clamp(l.e.o.w/2-1.1,1.9,3.4) // half as wide as the bend in which cars turn round at the end of a street
// the way a lane heads at its start or its end, and how far to the left of the middle of the road it lies there
function tip9(l,last){
 let p=l.dir>0?l.e.p:[...l.e.p].reverse(),a=last?p.at(-2):p[0],b=last?p.at(-1):p[1],d=hypot(b[0]-a[0],b[1]-a[1])||1,t=Math.min(3,d/2)/d;if(last)t=1-t
 let x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,r=Math.atan2(b[0]-a[0],b[1]-a[1]),m=l.e.way&&CITY.freeway.lane(l.e.o,x,z);return {l,r,painted:!!m,off:m?m.off*l.dir:ruled9(l.e,x,z,r)?.[0]??side(l.e,l.dir,l.bus>0)}}
// Where a lane begins or ends beside a painted one: a ramp starts from the lane that it leaves and ends in the one that it joins,
// and a road with painted lanes takes over from a street without. Null where it runs straight on anyway.
function meets9(l,last){
 let me=tip9(l,last),before=m=>m.tail.in.filter(k=>k.next.some(n=>n.to===m)),list=(last?l.next.map(n=>n.to):before(l)).map(m=>tip9(m,!last)).filter(q=>cos(q.r-me.r)>.9).sort((a,b)=>cos(b.r-me.r)-cos(a.r-me.r))
 if(!list.length||list.some(q=>q.painted)&&(list.length>1||(last?before(list[0].l):list[0].l.next).length<2))return null
 return list[0].off}
function layLane(l){
 let {e,dir}=l,p=dir>0?e.p:[...e.p].reverse(),line=[[...p[0].slice(0,2),e.o.deck?p[0][3]:0]]
 for(let i=1;i<p.length;i++){ // corners rounded off
  let [x,z,,h=0]=p[i],q=p[i+1],o=p[i-1];if(!e.o.deck)h=0
  if(q){let a=hypot(x-o[0],z-o[1]),b=hypot(q[0]-x,q[1]-z),r=Math.atan2(x-o[0],z-o[1]),R=Math.atan2(q[0]-x,q[1]-z),t=Math.abs(turnBy(r,R))
   if(t>.08){let d=Math.min(.45*a,.45*b,9*Math.tan(t/2)),n=Math.ceil(t/.2)+1
    for(let k=0;k<=n;k++){let f=k/n,g=1-f;line.push([g*g*(x-d*sin(r))+2*f*g*x+f*f*(x+d*sin(R)),g*g*(z-d*cos(r))+2*f*g*z+f*f*(z+d*cos(R)),h])}
    continue}}
  line.push([x,z,h])}
 let run=[0];for(let i=1;i<line.length;i++)run.push(run[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
 let length=run.at(-1),i=1,at=s=>{s=clamp(s,0,length);while(i>1&&run[i-1]>s)i--;while(i<line.length-1&&run[i]<s)i++;let f=(s-run[i-1])/(run[i]-run[i-1]||1),a=line[i-1],b=line[i];return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]}
 let big=l.bus>0,back=(m,n)=>Math.min(m?.next.some(k=>k.round)?Math.max(setBack(e,n),swing(l)+6):setBack(e,n),length*.4),from=back(l.other,l.start),to=length-back(l,l.end),n=Math.max(1,Math.round((to-from)/1.5)),own=side(e,dir,big),begin=tip9(l,false).off,finish=tip9(l,true).off,first=halfway(l,l.start,begin),last=halfway(l,l.end,finish),lane=[],s=0
 if(l.start.gate)from=0;if(l.end.gate)to=length
 let wide=0,known=0,room=[9,9],tips=null,end=to,off=own,ruled=0,alone=0,across=0,free=[1,1],base=begin
 for(let k=0;k<=n;k++){
  let m=from+(to-from)*k/n,[x,z,up]=at(m),a=at(m-1),b=at(m+1),r=Math.atan2(b[0]-a[0],b[1]-a[1]),q=lane.at(-1),mine=e.way&&CITY.freeway.lane(e.o,x,z)
  if(mine){let [R,L]=dir>0?mine.sides:[...mine.sides].reverse(),to=mine.off*dir;tips??=[meets9(l,false),meets9(l,true)]
   tips.forEach((o,i)=>{if(o!==null)to=T.MathUtils.lerp(o,to,ease(i?end-m:m-from,0,Math.max(30,12*Math.abs(o-to))))})
   off=known?off+clamp(to-off,-.25,.25):to;known++;wide+=mine.wide;room=[Math.min(room[0],R),Math.min(room[1],L)]}
  else if(!known){let t=ruled9(e,x,z,r),to=t?t[0]:own
   base=q?base+clamp(to-base,-.2,.2):to;off=base+(first-begin)*ease(12-m,0,12)+(last-finish)*ease(m-length+12,0,12)
   if(m>25&&m<length-30||!ruled&&!alone){if(t){let L=clamp(Math.round((t[3]-t[2]/2-t[0])/t[2]),0,t[1]-1);ruled++;across+=t[2];free=[Math.min(free[0],t[1]-1-L),Math.min(free[1],L)]}else alone++}}
  let left=known?off:CITY.keepLeft?.(x,z,r,off)??off;x+=left*cos(r);z-=left*sin(r) // round the islands of a crossing set out by hand
  if(q)s+=hypot(x-q.x,z-q.z);lane.push({x,z,s,up,off:left})}
 l.ruled=!known&&ruled>0&&!alone;l.side=known?room:l.ruled?free:null;l.wide=known?wide/known:l.ruled?across/ruled:0;l.lane=lane;l.links=[];l.zones=[];l.cars=[];l.big=big;l.halts=undefined;pace(l,l.speed)
 l.stops=(l.lights||[]).map(light=>({light,s:lane.reduce((a,b)=>hypot(a.x-light.x,a.z-light.z)<hypot(b.x-light.x,b.z-light.z)?a:b).s-3.5}))
 // the stop line at its end, from city/stops.js: how far along the lane it lies
 {let q=lane.at(-1),p=lane.at(-2)||q,r=Math.atan2(q.x-p.x,q.z-p.z),t=l.gate?null:CITY.stopAt?.(q.x,q.z,r);l.halt=t?.stop?s+(t.x-q.x)*sin(r)+(t.z-q.z)*cos(r):null}
 l.rails=null;for(let q of lane)if(tracks.at(q.x,q.z).some(([a,b,u,v])=>{let t=clamp(((q.x-a)*(u-a)+(q.z-b)*(v-b))/((u-a)**2+(v-b)**2||1),0,1);return hypot(a+t*(u-a)-q.x,b+t*(v-b)-q.z)<1})){l.rails=q.s;break}}
// a smooth line through [x,z,heading] poses
function bend(poses){
 let lane=[{x:poses[0][0],z:poses[0][1],s:0}]
 for(let i=1;i<poses.length;i++){
  let [x,z,r]=poses[i-1],[X,Z,q]=poses[i],d=hypot(X-x,Z-z),k=d*(.35+.2*(1-cos(q-r))/2),n=Math.max(1,Math.ceil(d/1.2))
  for(let j=1;j<=n;j++){
   let t=j/n,u=1-t,a=u*u*u,b=3*u*u*t,c=3*u*t*t,e=t*t*t,last=lane.at(-1)
   let px=a*x+b*(x+k*sin(r))+c*(X-k*sin(q))+e*X,pz=a*z+b*(z+k*cos(r))+c*(Z-k*cos(q))+e*Z
   lane.push({x:px,z:pz,s:last.s+hypot(px-last.x,pz-last.z)})}}
 return lane}
// the turn from the end of one lane to the start of the next
function layLink(from,{to,path,round}){
 let a=from.lane.at(-1),b=to.lane[0],A=[a.x,a.z,locate9(from,from.total).r],B=[b.x,b.z,locate9(to,0).r],mid=[]
 if(round){ // out to the left, and then right round in a half circle
  let r=A[2],R=swing(from),u=sin(r),v=cos(r),x=(a.x+b.x)/2,z=(a.z+b.z)/2,on=4.4
  for(let t of [-1,0,1])mid.push([x+u*(on+R*cos(t*PI/2))-v*R*sin(t*PI/2),z+v*(on+R*cos(t*PI/2))+u*R*sin(t*PI/2),r-(t+1)*PI/2])}
 for(let i=1;i<path.length;i++){ // on the left of the short pieces inside the junction
  let n=path[i-1],m=path[i],r=Math.atan2(m.x-n.x,m.z-n.z),x=(n.x+m.x)/2+1.2*cos(r),z=(n.z+m.z)/2-1.2*sin(r),last=mid.at(-1)||A
  if((x-last[0])*sin(last[2])+(z-last[1])*cos(last[2])>4&&(B[0]-x)*sin(B[2])+(B[1]-z)*cos(B[2])>4&&(x-last[0])*sin(r)+(z-last[1])*cos(r)>2)mid.push([x,z,r])}
 let l={name:to.name,from,to,lane:bend([A,...mid,B]),zones:[],cars:[],big:from.bus>0&&to.bus>0,turn:Math.abs(turnBy(A[2],B[2]))},n=l.lane.length-1
 l.lane.forEach((p,i)=>p.up=a.up+(b.up-a.up)*i/n)
 pace(l,l.speed=Math.min(from.speed,to.speed));return l}

// ---------------------------------------------------------------- giving way
// The stretches where a car on one route would touch one on another: crossings, merges and turns past each other. Each
// is listed on both routes, from a to b along that one, measured at the middle of the car. Only cars from one side at a
// time may be in it, unless both run the same way for a while, as beside a ramp: there they fall in behind each other.
// A stretch with zone.wide is one where only a bus is in the way of others: cars pass each other there as usual.
// Two buses are not expected to meet in the bend of one street.
function meet9(l,q,p,o,dx,dz,pair){
 let hit=([w,h],[W,H])=>boxes9(dx,dz,p.u,p.v,w,h,o.u,o.v,W,H,pair?.12:.3),a=sizeOf9(l),b=sizeOf9(q)
 return pair&&l.big?hit(a,[W9,L9])||hit([W9,L9],b):hit(a,b)}
const cells=new Map(),cellOf=(x,z)=>(Math.floor(x/6)+4096)*8192+Math.floor(z/6)+4096
function add9(l){
 let close=[],K=null,zones=new Map(),mine=l.lane.map(p=>({q:l,s:p.s,x:p.x,z:p.z,u:sin(p.h),v:cos(p.h),up:p.up}))
 let reach=l.big?2:1
 for(let p of mine){
  let key=cellOf(p.x,p.z)
  if(key!==K){K=key;close.length=0;for(let i=-reach;i<=reach;i++)for(let j=-reach;j<=reach;j++)for(let o of cells.get(key+i*8192+j)||[])close.push(o)}
  for(let o of close){
   let dx=o.x-p.x,dz=o.z-p.z;if(dx*dx+dz*dz>(l.big||o.q.big?90:32)||Math.abs(o.up-p.up)>2.5)continue
   let q=o.q;if(q.from===l||l.from===q||q.to===l||l.to===q||q.from&&q.from===l.from&&(o.s<12||p.s<12))continue
   let pair=q.e&&q.e===l.e,near=pair?3:20;if(pair&&p.u*o.u+p.v*o.v<-.992)continue // side by side on one street
   let list=zones.get(q),z=list?.find(z=>o.s>z[1].a-near&&o.s<z[1].b+near&&p.s<z[0].b+near)
   let inside=z&&z[0].b===p.s&&o.s>=z[1].a&&o.s<=z[1].b // it can't grow, but cars may meet here where so far only a bus did
   if(inside&&!z[0].zone.wide||!meet9(l,q,p,o,dx,dz,pair))continue
   if(!list)zones.set(q,list=[])
   if(!z){let zone={in:[],asked:[-9,-9],wait:[0,0],wide:true};list.push(z=[{zone,side:0,a:p.s,b:p.s,of:q,on:l},{zone,side:1,a:o.s,b:o.s,of:l,on:q}])}
   if(z[0].zone.wide&&boxes9(dx,dz,p.u,p.v,W9,L9,o.u,o.v,W9,L9,pair?.12:.3))z[0].zone.wide=false
   if(p.u*o.u+p.v*o.v<.9)z[0].zone.cross=true
   z[0].b=Math.max(z[0].b,p.s);z[1].a=Math.min(z[1].a,o.s);z[1].b=Math.max(z[1].b,o.s)}}
 for(let [q,list] of zones)for(let [a,b] of list){a.mate=b;b.mate=a;a.zone.along=!a.zone.cross&&a.b-a.a>25;for(let z of [a,b]){z.a-=1.2;z.b+=1.2}l.zones.push(a);q.zones.push(b)}
 l.keys=new Set;for(let p of mine){let k=cellOf(p.x,p.z),c=cells.get(k);l.keys.add(k);if(c)c.push(p);else cells.set(k,[p])}
 l.live=true;made9++}
function drop9(l){
 for(let o of [...l.cars])remove(o)
 for(let z of l.zones)z.of.zones.splice(z.of.zones.indexOf(z.mate),1)
 for(let k of l.keys){let c=cells.get(k).filter(p=>p.q!==l);if(c.length)cells.set(k,c);else cells.delete(k)}
 made9++;l.live=false;l.lane=l.links=l.zones=l.keys=null}

// ---------------------------------------------------------------- the part of the network around the player
let live=new Set(),ready=[],queue=[],job=null,scanned=null,fresh=false
const unseen=()=>Math.max(265,reachOf()+20) // from this distance cars may come and go
function* build(c){ // in small steps, because a big junction takes several milliseconds
 let links=[];c.near=true
 for(let l of [...c.in,...c.out])if(!l.live){layLane(l);add9(l);yield}
 for(let l of c.in)for(let n of l.next){let k=layLink(l,n);links.push(k);add9(k);yield}
 for(let k of links)k.from.links.push(k)
 live.add(c);c.live=true
 for(let l of new Set([...c.in,...c.out]))if(l.tail.live&&l.head.live)ready.push(l)}
function unbuild(c){
 live.delete(c);c.live=c.near=false
 for(let l of c.in)for(let k of l.links.splice(0))drop9(k)
 for(let l of new Set([...c.in,...c.out])){let i=ready.indexOf(l);if(i>=0)ready.splice(i,1);if(!l.tail.near&&!l.head.near&&l.live)drop9(l)}}
function scout(x,z){ // which junctions should be there
 let reach=unseen(),far=reach+130,keep=new Map();scanned=[x,z,far];queue=[]
 for(let i=Math.floor((x-reach-60)/60);i<=(x+reach+60)/60;i++)for(let j=Math.floor((z-reach-60)/60);j<=(z+reach+60)/60;j++)for(let {a,b,ends,sooner} of longs.at(i*60+1,j*60+1)){
  let dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1),d=hypot(a[0]+t*dx-x,a[1]+t*dz-z)
  if(d<reach+60)for(let c of ends)if(d-sooner<(keep.get(c)??1e9))keep.set(c,d-sooner)}
 for(let i=Math.floor((x-far)/60);i<=(x+far)/60;i++)for(let j=Math.floor((z-far)/60);j<=(z+far)/60;j++)for(let c of spots.at(i*60+1,j*60+1)){let d=hypot(c.x-x,c.z-z);if(!c.near&&d<far){c.d=Math.min(d,keep.get(c)??d);queue.push(c)}}
 for(let [c,d] of keep)if(!c.near&&d<reach&&hypot(c.x-x,c.z-z)>=far){c.d=d;queue.push(c)}
 queue.sort((a,b)=>b.d-a.d)
 for(let c of [...live])if(hypot(c.x-x,c.z-z)>far+90&&!keep.has(c))unbuild(c)}
// Two commuter peaks, a steadier daytime flow on the coast and sparse overnight traffic.
function demand(route){
 let peak=Math.max(Math.exp(-(((hour-8)/1.5)**2)),Math.exp(-(((hour-17)/1.7)**2)))
 let day=clamp(Math.min(hour-5,22-hour)/2,0,1)
 return .18+day*(route.name==='Beach Road'?.62:.43)+peak*(route.name==='Beach Road'?.2:.39)}
let made=0
function place(l,s){ // a new car, unless there is no room
 if(s<0||s>l.total-4||l.cars.some(q=>Math.abs(q.s-s)<(files(l)?7:13))||l.zones.some(z=>s>z.a-1&&s<z.b+1))return null
 let n=made++,key=hash(l.id,n%997),kind=CITY.taxis.moving(['hatch','suv','taxi','sedan','bakkie','city','taxi','hatch','suv','halfton','sedan','bakkie'][n*5%12],l,n),p=locate9(l,s);kind=CITY.sixty60.moving(CITY.buses.moving(kind,l,n,s),l,n)
 let o={s,on:l,path:[l],speed:Math.min(l.speed*.7,p.v,Math.sqrt(3*(l.total-s))),pace:.9+.2*key,kind,paint:paintOf(kind,hash(n%997,3)),tag:n%8,run:[0,0,0,CITY.taxis.load(kind,hash(n%997,9))],wait:0,holds:null,x:p.x,z:p.z,r:p.h,up:p.up,fade:1}
 if(kind==='bus'){o.tag=CITY.buses.routeOf(l,n);o.due=CITY.buses.due();o.paint=[1,1,1];o.run[3]=0;o.dwell=0}
 let i=l.cars.findIndex(q=>q.s>s);if(files(l)&&kind!=='bus'){pickFile(o,[o,...i<0?[]:[l.cars[i]]],0,0);o.aside=aside9(o);moved9(o,o.aside)}
 l.cars.splice(i<0?l.cars.length:i,0,o);vehicles.push(o);return o}
function remove(o){for(let h of o.holds||[])h.zone.in=h.zone.in.filter(k=>k.o!==o);let c=o.on.cars,i=c.indexOf(o);if(i>=0)c.splice(i,1);i=vehicles.indexOf(o);if(i>=0)vehicles.splice(i,1);o.gone=true}
// clear of the player's car, which gets a start with nobody close behind or up to 120 m ahead in its lane
const crowds=(p)=>{let dx=p.x-pos.x,dz=p.z-pos.z,on=dx*sin(p.r)+dz*cos(p.r);return hypot(dx,dz)<14||on<120&&on>-25&&Math.abs(dx*cos(p.r)-dz*sin(p.r))<3}
// Where a road is blocked, by the player's car or anything else, a short queue stands and nobody joins it who has
// another way: jammed holds the lanes and turns with a car that hasn't moved for 20 s, longer than a red light, and
// the lanes that lead nowhere else. No new cars start there. It is all open again once the first car drives on.
let jammed=new Set()
function findJams(){
 jammed=new Set();let look=[]
 const shut=l=>{if(!jammed.has(l)){jammed.add(l);look.push(l)}}
 for(let o of vehicles)if(o.wait>20&&o.speed<.3)shut(o.on)
 for(let l of look)for(let k of l.from?[l]:l.tail.in.flatMap(q=>q.links||[]).filter(k=>k.to===l)){
  jammed.add(k);if(k.from.links.every(q=>jammed.has(q)))shut(k.from)}
 if(!jammed.size)return
 for(let o of vehicles)for(let i=1,d=o.on.total-o.s;i<o.path.length;d+=o.path[i++].total) // think again, while there is time to
  if(o.path[i].from&&d>25&&jammed.has(o.path[i])&&!o.holds?.some(h=>h.on===o.path[i])){o.path.length=i;break}}
let balanced=0,odd=0,shift=0 // where there should be one and a half cars, there are sometimes one and sometimes two
// the part of a lane that is near enough to matter, from l.lo to l.hi along it: a long one may run on for a kilometre
function measure9(l,x,z){
 l.measured=scanned;l.lo=1e9;l.hi=-1
 for(let p of l.lane)if(hypot(p.x-x,p.z-z)<scanned[2]){l.lo=Math.min(l.lo,p.s);l.hi=p.s}
 l.near=Math.max(0,l.hi-l.lo)}
// Cars on a lonely road don't come to make up a number. They turn up by chance just out of sight, as often as they would get
// there if the whole road had one every LONELY metres: from both sides, and more often the faster the player drives.
let last9=null
function passersBy(x,z,far){
 let [X,Z,since]=last9||[x,z,robotTime],dt=robotTime-since,ring=far+10+50*rand9();last9=[x,z,robotTime]
 for(let l of ready){if(l.spacing<LONELY||jammed.has(l))continue
  let often=demand(l)/LONELY,line=l.lane,out=null
  const come=(chance,s)=>l.owed=(l.owed||rand9()<chance)&&!place(l,s) // or a moment later, where there is no room for it
  if(l.start.gate&&hypot(line[0].x-x,line[0].z-z)<ring)come(often*l.speed*dt,0)
  for(let i=0;i<line.length;i+=4){
   let p=line[i],dx=x-p.x,dz=z-p.z,d=hypot(dx,dz),was=out;out=d>ring;if(was===null||was===out)continue
   let on=(dx*sin(p.h)+dz*cos(p.h))/d,closer=l.speed*on*dt-(dx*(x-X)+dz*(z-Z))/d // how much closer such a car and the player have come, in metres
   if(closer>0)come(often*closer/Math.max(.3,Math.abs(on)),p.s)}}}
function balance(x,z,all){
 let want=0,far=unseen(),busy=ready.filter(l=>l.spacing<LONELY),quiet=0
 for(let l of ready){if(l.measured!==scanned)measure9(l,x,z);l.want=demand(l)*l.near/l.spacing}
 for(let l of busy)want+=l.want
 let share=crowd(want)/(want||1);
 want=0;for(let l of busy)want+=l.want*=l.spacing<MOTORWAY?Math.max(share,.85):share
 let spot=l=>Math.max(8,l.lo)+rand9()*(Math.min(l.total-8,l.hi)-Math.max(8,l.lo))
 if(all){last9=null;for(let l of ready){let n=l.want+rand9();for(let k=1;k<=n;k++){let s=spot(l);if(s<l.total&&!crowds(locate9(l,s)))place(l,s)}}return}
 passersBy(x,z,far)
 for(let l of ready)if(l.spacing===LONELY){quiet+=l.cars.length;l.want=1/0} // none of these is too many
 if(want>most()-quiet){let k=(most()-quiet)/want;want=0;for(let l of busy)want+=l.want*=k}
 if((shift-=.2)<0){shift=15+30*rand9();odd=rand9()}
 want=Math.floor(want+odd)+quiet
 for(let o of [...vehicles])if(!o.seen&&hypot(o.x-x,o.z-z)>far+220)remove(o) // far down a long road
 CITY.buses.send(place,far)
 if(vehicles.length>want*1.12){let away=o=>!o.seen&&!o.due&&hypot(o.x-x,o.z-z)>far,o=vehicles.find(o=>away(o)&&o.on.cars.length>(o.on.want||0))||vehicles.find(away);if(o)remove(o)}
 if(vehicles.length>=want*.97)return
 // new cars go where most are missing, so that a long busy road gets its share and not just as many as each side street
 let short=l=>jammed.has(l)?0:Math.max(0,l.want-l.cars.length),sum=0;for(let l of busy)sum+=short(l)
 for(let i=0;i<12&&sum>0&&vehicles.length<want*.97;i++){
  let r=rand9()*sum,l=busy.find(l=>(r-=short(l))<0);if(!l)continue
  let before=short(l),s=spot(l),p=locate9(l,s)
  if(hypot(p.x-x,p.z-z)>far)place(l,s);else if(l.start.gate&&l.lo<8)place(l,0)
  sum+=short(l)-before}}
// The player has just been put down somewhere: with the next picture everything in view starts afresh.
function clearStart(){scanned=null}

// ---------------------------------------------------------------- driving
function choose(o,l){
 if(o.kind==='bus'){ // it keeps to its route
  let list=CITY.buses.ways(o,l.links),k=list[Math.floor(rand9()*list.length)];if(k?.to.bus&&!(k.to.bus&2**o.tag))o.tag=CITY.buses.routeOf(k.to,made);return k}
 let best=null,sum=0,open=l.links.some(k=>!jammed.has(k)),taxi=o.kind==='taxi'&&l.links.some(k=>k.to.taxi&&!(open&&jammed.has(k)))
 let bike=o.kind==='sixty60'&&l.links.some(k=>CITY.sixty60.fits(k.to)&&!(open&&jammed.has(k)))
 for(let k of l.links){if(taxi&&!k.to.taxi||bike&&!CITY.sixty60.fits(k.to)||open&&jammed.has(k))continue
  let on=l.spacing===LONELY&&k.to.spacing===LONELY&&k.turn<.5 // along the coast most drive on past the turn-offs
  let w=1/(on?200:k.to.spacing)*(k.turn<.5?3:k.turn>2.6?.04:1)*Math.max(.03,1-1.6*(k.to.cars.length*9+4)/(k.to.total+9));sum+=w
  if(rand9()*sum<w)best=k}
 return best}
// The routes ahead, for as far as matters: where it turns is decided well before it gets there.
function lookAhead(o){
 let path=o.path,end=-o.s,cut=path.findIndex(r=>!r.live);if(cut>0)path.length=cut // the rest is out of reach now
 for(let r of path)end+=r.total
 while(end<75){
  let l=path.at(-1);if(l.from){path.push(l.to);end+=l.to.total;continue}
  let k=l.head.live&&choose(o,l);if(!k)break
  path.push(k,k.to);end+=k.total+k.to.total}}
// how far a car is into a stretch, by the numbers of its own route
const lead=(o,z)=>{let i=o.path.indexOf(z.on);if(i<0)return 1e3;let d=o.s-z.a;while(i--)d-=o.path[i].total;return d}
// is a car somewhere behind another, on the way to where that one is?
const follows=(h,o)=>{let i=h.path.indexOf(o.on);return i>0||i===0&&h.s<o.s}
const around9=new Set() // the cars on shared stretches just ahead of the car being moved
// The shared stretches a car holds. It takes all that follow close on each other in one go, but no more than some 30 m of them, or waits in front of the
// first, so that nobody stops inside one to wait for the next. A bus takes a whole turn at once. Returns how far it may go.
function holdZones(o,room,behind,pushy){
 around9.clear()
 let list=[],off=0,brake=o.speed*o.speed/6+5,far=o.s+brake+45,path=o.path
 for(let r of path){if(off>far)break;for(let z of r.zones){if(z.zone.wide&&o.kind!=='bus'&&!z.zone.in.some(h=>h.o.kind==='bus')&&z.zone.asked[1-z.side]<robotTime-.3)continue;let a=off+Math.max(z.a,0),b=off+Math.min(z.b,r.total);if(b>=o.s&&a<far)list.push({z,r,a,b})}off+=r.total}
 let has=q=>q.z.zone.in.some(h=>h.o===o&&h.side===q.z.side),take=q=>{if(!has(q)){q.z.zone.in.push({o,side:q.z.side});o.holds.push(q.z)}}
 if(o.holds?.length)o.holds=o.holds.filter(h=>list.some(q=>q.z===h)||h.on===o.last&&h.b>=h.on.total&&o.s<FLEET[o.kind].half[1]+1.8||( // a tail may still be in the last one
  h.zone.in.splice(h.zone.in.findIndex(k=>k.o===o&&k.side===h.side),1),false))
 else o.holds=[]
 if(!list.length)return 1e3
 list.sort((a,b)=>a.a-b.a)
 for(let q of list)if(q.a<o.s+30)for(let h of q.z.zone.in)if(h.o!==o)around9.add(h.o)
 for(let i=0;i<list.length;i++){
  let q=list[i];if(has(q))continue
  if(q.a<=o.s+.3){take(q);continue}
  if(q.a>o.s+brake)break
  let end=q.b,j=i+1;while(j<list.length&&(q.r.from&&list[j].r===q.r?list[j].a<end+25:list[j].a<end+8&&(list[j].a<q.a+30||o.kind==='bus'&&list[j].r.from&&list[j].r===list[j-1].r)))end=Math.max(end,list[j++].b)
  let group=list.slice(i,j).filter(q=>!has(q)),wait=o.wait,first=o.on.from&&o.s<14||o.holds.length||behind?.holds?.length // whoever is in the way of others leaves first
  // A car that is turning off, or has just done so, comes before those behind it, and otherwise the longest wait wins.
  // If two have waited for each other for half a minute, one goes ahead; it still stops short of touching the other.
  if(end-o.s<room&&group.every(({z:{zone,side,of,mate},r})=>
   !(r.from&&of.from===r.from&&(r.from.cars.some(q=>q.path[1]===of&&(o.on!==r.from||q.s>o.s)&&o.on!==r)||of.cars.some(q=>q.s<mate.b&&(o.on!==r||q.s>o.s))))&&
   !zone.in.some(h=>h.o!==o&&h.side!==side&&!(wait>30&&h.o.wait>10)&&!(zone.along&&lead(h.o,mate)>9)&&!follows(h.o,o))&&!(zone.wide&&o.kind==='bus'&&of.cars.some(q=>q.s>mate.a&&q.s<mate.b))&&(first||pushy||zone.asked[1-side]<robotTime-.3||zone.wait[1-side]<=wait))){group.forEach(take);i=j-1;continue}
  if(wait>1.5&&end-o.s<room)for(let {z:{zone,side}} of group)if(zone.asked[side]<robotTime-.3||zone.wait[side]<=wait){zone.asked[side]=robotTime;zone.wait[side]=wait}
  return Math.max(0,q.a-.4-o.s)}
 return 1e3}
// Do two cars touch, the first standing at p? room is the space to keep between them.
function touch9(o,p,q,room){let [w,l]=FLEET[o.kind].half,[W,L]=FLEET[q.kind].half,dx=q.x-p.x,dz=q.z-p.z;return dx*dx+dz*dz<(l+L+.3)**2+4&&Math.abs(p.up-q.up)<2.5&&boxes9(dx,dz,sin(p.r),cos(p.r),w,l,sin(q.r),cos(q.r),W,L,room)}
// Two that have stood nose to nose for a while don't get out of it by themselves, so one of them reverses and lets the
// other go first: whoever has fewer cars behind it that have to go back as well.
const behind9=o=>{let c=o.on.cars[o.on.cars.indexOf(o)-1];if(c)return [c,o.s-c.s];let l=o.on.from;c=l?.cars?.at(-1);return c?[c,o.s+l.total-c.s]:null}
function giveWay(o,q){
 const queue=o=>{let n=0,b;while(n<9&&(b=behind9(o))&&b[1]<14){n++;o=b[0]}return n}
 if(q.on&&queue(q)<queue(o))return // the other one will
 o.back=8}
function backUp(o,dt){
 let step=Math.min(1.5*dt,o.back),b=behind9(o);o.speed=0
 if(b){let free=b[1]-FLEET[o.kind].half[1]-FLEET[b[0].kind].half[1]-.6;if(free<step){if(b[0].kind!=='bus'&&!(b[0].back>0))b[0].back=o.back+.5;step=Math.max(0,free)}}
 let l=o.on.from,s=o.s-step,p=s>=0?locate9(o.on,s):l?.live?locate9(l,l.total+s):null
 if(p){p.r=p.h;p=moved9(p,o.aside)}
 // nothing may be in the way behind it
 if(!p||vehicles.some(c=>c!==o&&c!==b?.[0]&&Math.abs(c.x-p.x)<12&&Math.abs(c.z-p.z)<12&&touch9(o,p,c,.05)&&!touch9(o,o,c,.05))||hypot(pos.x-p.x,pos.z-p.z)<4.6||walk&&hypot(person.x-p.x,person.z-p.z)<3)o.back=0
 else{
  o.s=s;o.back-=step
  if(s<0){o.on.cars.splice(o.on.cars.indexOf(o),1);l.cars.push(o);o.path.unshift(l);o.on=l;o.last=null;o.s=l.total+s}
  if(step===0&&(o.held9=(o.held9||0)+dt)>12)o.back=0}
 if(o.back>0)return
 o.back=o.held9=0;o.wait=0;o.yields=5
 for(let h of o.holds||[])h.zone.in=h.zone.in.filter(k=>k.o!==o);o.holds=null}
// where a car will be d metres further on
function ahead9(o,d){
 let s=o.s+d,i=0;while(i<o.path.length-1&&s>=o.path[i].total)s-=o.path[i++].total
 let p=locate9(o.path[i],Math.min(s,o.path[i].total));p.r=p.h;return moved9(p,o.aside)}
function driveCity(dt,x,z){
 robotTime+=dt;passing=0
 for(let l of signals){
 let t=(robotTime+9*l.i)%32;l.phase=t<17?0:t<20?1:2
 l.since=t-20 // seconds since it turned red
 l.lamps.forEach((o,j)=>o.material.color.setHex(j===l.phase?signalColors[j]:0x272929).multiplyScalar(j===l.phase?3:1))}
 let inside9=CITY.buses.look(dt)||walk&&CITY.passenger?.on||null // what the player rides in: there they are in nobody's way
 nearbyCars.length=0
 if(!traffic9.checked){clearStart();return}
 if(scanned&&hypot(x-scanned[0],z-scanned[1])>400)clearStart() // put down somewhere else
 if(!scanned){for(let o of [...vehicles])remove(o);fresh=true}
 if(!scanned||hypot(x-scanned[0],z-scanned[1])>25||scanned[2]!==unseen()+130)scout(x,z)
 for(let t=performance.now();(job||queue.length)&&(fresh||performance.now()-t<.8);){ // a little every frame, or all at once when the player has just been put down
  if(!job){let c=queue.pop();if(fresh&&c.d>unseen()+40){queue.push(c);break}job=build(c)}
  if(job.next().done)job=null}
 if(fresh){fresh=false;balance(x,z,true)}
 else if((balanced+=dt)>.2){balanced=0;findJams();balance(x,z)}
 // With the player on a bus that is stuck, those it is stuck with go too, sooner if they are out of view.
 let held=onfoot.carrier?.wait||0,stuck=vehicles.find(o=>o.wait>(o.due?60:20)&&o!==onfoot.carrier&&(!o.seen||held>28)&&hypot(o.x-x,o.z-z)>(held>15?6:60));if(stuck)remove(stuck)
 let gone=[],{hustle}=CITY;hustle?.begin(dt)
 for(let o of [...vehicles]){
 let route=o.on,cars=route.cars,at=cars.indexOf(o),L=FLEET[o.kind].half[1],q=moved9(locate9(route,o.s),o.aside),gap=1e3,room=1e3,slow=Math.min(q.v,route.speed)*o.pace,taxi=o.kind==='taxi'&&hustle
 lookAhead(o);pickFile(o,cars,at,dt)
 let follow=(other,d)=>{let l=FLEET[other.kind].half[1];if(other.speed<2)room=d-2-L-l;gap=d-2.6-L-l}
 let next=at+1;while(cars[next]&&beside(o,cars[next]))next++ // whoever has pulled over, or is being overtaken, is not in the way
 if(cars[next])follow(cars[next],cars[next].s-o.s)
 // side by side where the road narrows: the one behind drops back a little in good time
 if(o.file&&merging(o)&&cars[next]&&gap<5&&Math.abs((o.aside||0)-(cars[next].aside||0))>FLEET[o.kind].half[0]+FLEET[cars[next].kind].half[0]+.3&&o.s<(files(route)?.[1]||0)-50){gap=1e3;room=1e3;slow=Math.min(slow,Math.max(2,cars[next].speed*.75))}
 for(let i=1,d=route.total-o.s;i<o.path.length&&d<75;d+=o.path[i++].total){
  let r=o.path[i];slow=Math.min(slow,Math.sqrt((r.lane[0].v*o.pace)**2+4*Math.max(0,d)));if(gap>900){let c=r.cars.find(c=>!beside(o,c));if(c)follow(c,d+c.s)}}
 if(taxi){let most=slow;gap=Math.min(gap,hustle.plan(o,dt,most));slow*=q.v>route.speed*.95||o.hustle.rush<1?o.hustle.rush:1}
 if(o.kind==='sixty60'&&CITY.sixty60.plan)gap=Math.min(gap,CITY.sixty60.plan(o,dt)) // it may have something to deliver
 for(let l of route.stops||[])if((taxi?hustle.waits(o,l.light):l.light.phase)&&l.s>=o.s)gap=Math.min(gap,Math.max(0,l.s-o.s-L+2))
 if(route.halt&&!taxi&&o.halted!==route){ // everybody but the minibus taxis comes to a stop with the nose behind the line
  let d=Math.min(route.halt-L-.3,route.total-.2)-o.s
  if(d<-1.5)o.halted=route;else{gap=Math.min(gap,Math.max(0,d));if(d<.4&&o.speed<.2&&(o.pause=(o.pause||0)+dt)>.9){o.halted=route;o.pause=0}}}
 if(route.rails&&route.rails-6-L>o.s-1&&CITY.trains?.some(t=>{let p=locate9(route,route.rails);return hypot(t.x-p.x,t.z-p.z)<(t.v>1?120:16)}))gap=Math.min(gap,Math.max(0,route.rails-6-L-o.s))
 if(o.kind==='bus')gap=Math.min(gap,CITY.buses.call(o,dt));if(o.kind==='taxi'&&CITY.passenger)gap=Math.min(gap,CITY.passenger.gap(o,dt))
 let push=o.push>0,free=holdZones(o,room,cars[at-1],taxi&&o.wait>.6||inside9===o&&o.wait>2);if(!push)gap=Math.min(gap,free) // push: a bus that was held up for too long, city/myciti.js
 if(!push)for(let z of o.holds)if(z.zone.along){let mine=lead(o,z);for(let h of z.zone.in)if(h.side!==z.side){let d=lead(h.o,z.mate)-mine;if(d>0&&d<900)gap=Math.min(gap,Math.max(0,d-2.6-L-FLEET[h.o.kind].half[1]))}}
 let u=sin(q.r),b=cos(q.r),y=o.matrix?.[13],ridden=onfoot.carrier===o||inside9===o
 // with the player on it, it stops short of the edge of the map, of where cars leave it and of where the road leads nowhere
 let end=1e3;if(ridden){
  for(let i=0,d=-o.s;i<o.path.length&&d<75;d+=o.path[i++].total){let on=d+o.path[i].total;if(o.path[i].gate)end=Math.min(end,Math.max(0,on-35));else if(i===o.path.length-1&&on<74)end=Math.min(end,Math.max(0,on-6))}
  for(let d=0;d<o.speed*o.speed/6+8;d+=2){let p=ahead9(o,d);if(!onfoot.inBounds(p.x,p.z)){end=Math.min(end,Math.max(0,d-5));break}}
  gap=Math.min(gap,end)}
 o.edge=end<3
 // nor does it brake for someone who is coming down on it from above
 let {hero}=onfoot,over=ridden||walk&&hero.y-y>.6&&Math.abs((person.x-q.x)*u+(person.z-q.z)*b)<L+.3&&Math.abs((person.x-q.x)*b-(person.z-q.z)*u)<FLEET[o.kind].half[0]+.3
 function avoid(px,pz,limit){
 if(push)return
 let dx=px-q.x,dz=pz-q.z,d=dx*u+dz*b
 if(d>0&&d<26&&Math.abs(dx*b-dz*u)<limit+(o.kind==='bus'&&(limit>1.6||d>L)?.34:0))gap=Math.min(gap,d-L-(limit>1.6?3.4:1.6))}
 if(!(Math.abs(ride.y-y)>2.2))avoid(pos.x,pos.z,2.05);for(let c of CITY.garage?.blocks||[])if(!(Math.abs(c.y-y)>2.2))avoid(c.x,c.z,1.9);if(walk&&!inside9&&!over&&!(Math.abs(hero.y-y)>2.2))avoid(person.x,person.z,1.26)
 for(let h of CITY.combat?.brawlers||[])avoid(h.x,h.z,1.26)
 for(let b of CITY.sixty60.fallen||[])if(Math.abs(b.x-q.x)<27&&Math.abs(b.z-q.z)<27)avoid(b.x,b.z,1.3)
 for(let b of CITY.baboons?.list||[])if(Math.abs(b.at.y-y)<2.2&&b.mode!=='car'&&b.mode!=='ride')avoid(b.at.x,b.at.z,1.1)
 if(taxi&&hypot(q.x-x,q.z-z)<130)for(let h of people)if(!h.gaatjie&&Math.abs(h.x-q.x)<27&&Math.abs(h.z-q.z)<27&&!(Math.abs((h.up??y)-y)>2.2))avoid(h.x,h.z,1.15)
 for(let c of CITY.patrol?.cars()||[])if(!(Math.abs(c.level-y)>2.2))avoid(c.x,c.z,1.9)
 for(let c of CITY.patrol?.cars()||[])if(Math.abs(c.level-y)<2.2)around9.add({kind:c.kind,x:c.x,z:c.z,r:c.r,up:q.up})
 for(let t of hustle?.loose||[])if(Math.abs(t.x-q.x)<50&&Math.abs(t.z-q.z)<50)around9.add(t)
 if(taxi&&Math.abs(o.aside)>.25)for(let c of vehicles)if(Math.abs(c.x-q.x)<50&&Math.abs(c.z-q.z)<50)around9.add(c)
 // Whatever the rules above say, never drive into a car that is in the way.
 let far=Math.min(gap,o.speed*o.speed/6+2),turning=route.from||route
 for(let l of turning.links||[])if(l!==route)for(let c of l.cars)if(c.s<26)around9.add(c) // those just turning off
 for(let other of around9){
  if(push||other===o||other.on===route)continue
  let dx=other.x-q.x,dz=other.z-q.z;if(dx*dx+dz*dz>(far+L+3.5+(other.kind==='bus'?2:0))**2||touch9(o,o,other,0))continue
  for(let d=.5;d<far+1;d+=1)if(touch9(o,ahead9(o,d),other,.2)){far=Math.max(0,d-1);gap=Math.min(gap,far);if(far<1&&o.wait>25&&other.wait>25&&!other.back&&!o.back&&!ridden&&!o.stop&&!o.temper)giveWay(o,other);break}}
  if(o.yields>0){o.yields-=dt;if(!push)gap=0} // to the bakkie or the police car, city/patrol.js
 let mood=o.temper&&CITY.tempers.wish(o) // the player punches it: city/tempers.js
 if((o.stop||mood!=='bolt'&&mood!=='swerve')&&CITY.riders?.stays(o,dt))gap=0 // somebody has been pulled out, or the player stands beside it
 let target=mood==='brake'?0:Math.min(mood==='bolt'?slow*1.5:slow,Math.sqrt(Math.max(0,gap)*6))
 let before=o.speed
 o.speed+=clamp(target-o.speed,(mood==='brake'?-11:-7)*dt,(mood==='bolt'?5:mood==='swerve'?4:2.5)*dt)
 if(o.back>0)backUp(o,dt)
 else o.s+=Math.min(o.speed*dt,Math.max(0,gap))
 if(gap<.05)o.speed=0
 o.wait=o.speed<.3?o.wait+dt:Math.max(0,o.wait-4*dt)
 for(let i=cars.indexOf(o);cars[i+1]&&cars[i+1].s<o.s;i++){cars[i]=cars[i+1];cars[i+1]=o} // past somebody
 while(o.s>=o.on.total){ // on to the next route
  let r=o.on,next=o.path[1];if(!next){gone.push(o);o.s=r.total;break}
  o.s-=r.total;o.path.shift();o.last=r;r.cars.splice(r.cars.indexOf(o),1);next.cars.unshift(o);o.on=next
  o.through=o.file&&(next.from?straight(r)===next:o.through===r)?next:null}
 let p=locate9(o.on,o.s),step=o.speed*dt,halts=o.round&&o.round.phase!=='ride',turn=taxi?hustle.move(o,dt,step):halts?CITY.sixty60.move(o,step):0
 if(!taxi&&!halts&&(o.file||o.aside)){let was=o.aside||0,most=Math.min(1.5*dt,step*.14);o.aside=was+clamp(aside9(o)-was,-most,most);if(step>.001)turn=Math.atan2(o.aside-was,step);if(!o.file&&!o.aside)o.aside=0}
 moved9(p,(o.aside||0)+(o.sway||0)+(o.kerb||0));p.r+=turn
 let went=hypot(p.x-o.x,p.z-o.z);o.x=p.x;o.z=p.z;o.up=p.up
 // the line is made of short straight pieces, so the nose follows it over a car's length
 let bend=turnBy(o.r,p.r)*(1-Math.exp(-went/2.2));o.r+=bend;if(o.kind==='sixty60')CITY.sixty60.tilt?.(o,bend,dt)
 o.fade=o.on.gate?clamp((o.on.total-o.s)/30,0,1):o.on.start?.gate?clamp(o.s/20,0,1):1 // away over the edge of the map
 let distance=hypot(o.x-x,o.z-z)
 if(distance<120)skidOther(o,before-o.speed,dt)
 if(o.matrix&&distance>reachOf()+20)continue
 if(distance<30)nearbyCars.push(o)
 passing=Math.max(passing,(.24+.76*o.speed/11)/(1+distance*.075))
 standFleet(o);o.run[0]=(o.run[0]-o.speed*dt/FLEET[o.kind].wheel)%(2*PI);o.run[1]=target<Math.min(slow,o.speed+.3)?1.8:.05+.8*night;o.run[2]=.25+11*night}
 for(let o of gone)remove(o)
 hustle?.step(dt)}
Object.assign(globalThis,{driveCity,clearStart})
// A minibus that waited at the kerb sets off: it becomes one of the traffic on the lane beside it. Null if there is none.
function adopt(q){
 let best=null,near=4.5
 for(let l of ready)for(let p of l.lane){let d=hypot(p.x-q.x,p.z-q.z);if(d<near&&cos(p.h-q.r)>.8&&p.s<l.total-3){near=d;best=[l,p.s]}}
 if(!best)return null
 let [l,s]=best,p=locate9(l,s);s=clamp(s+(q.x-p.x)*sin(p.r)+(q.z-p.z)*cos(p.r),0,l.total-1);p=locate9(l,s)
 let o={s,on:l,path:[l],speed:0,pace:1,kind:q.kind,paint:q.paint,tag:q.tag,dents:q.dents,run:[...q.run],wait:0,holds:null,x:q.x,z:q.z,r:q.r,up:p.up,fade:1,matrix:q.matrix,kerb:(q.x-p.x)*cos(p.r)-(q.z-p.z)*sin(p.r)}
 let i=l.cars.findIndex(c=>c.s>s);l.cars.splice(i<0?l.cars.length:i,0,o);vehicles.push(o);return o}
CITY.traffic={lanes,shut,narrow:NARROW,build,remove,adopt,locate:locate9,beside,aside:aside9,files,
 // would a parked car stand on one of the lines that cars follow?
 crosses(x,z,r,w,l){
  let u=sin(r),v=cos(r),K=cellOf(x,z)
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let p of cells.get(K+i*8192+j)||[])if(p.up<2.5&&boxes9(p.x-x,p.z-z,u,v,w,l,p.u,p.v,W9,L9,-.1))return true
  return false}}
}
