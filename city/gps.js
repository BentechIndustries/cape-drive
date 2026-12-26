// Directions to a place picked on the map. The network is worked out from the street tables of index.html and
// city/*.js when it is first needed, so new streets are used without further work here. Raised roads come from
// CITY.land.decks. They meet other roads only at their ends, not where they pass over them.
{
const SNAP=1,TURN=24,LOST=24
const headingOf=(x,z,u,v)=>Math.atan2(u-x,v-z),bend=(from,to)=>{let d=(to-from)%(2*PI);return d>PI?d-2*PI:d<-PI?d+2*PI:d} // above 0 is to the left
const onto=(x,z,a,b,c,d)=>{let l=(c-a)**2+(d-b)**2,t=l?clamp(((x-a)*(c-a)+(z-b)*(d-b))/l,0,1):0;return [hypot(x-a-t*(c-a),z-b-t*(d-b)),t]}

// ---------------------------------------------------------------- the street network
// It takes long enough to be seen as a stop, so step() works it out a little in every frame before anybody asks for it.
let net=null,work=null
function build(until=1/0){work??=lay();do{if(work.next().done){work=null;return}}while(performance.now()<until)}
function* lay(){
 let streets=[...R.map(([name,w,p])=>({name,w,p,old:true})),...CITY.allStreets().map(([name,w,p,way])=>({name,w,p,way})),
  ...(CITY.land.decks||[]).filter(d=>!d[4]?.own).map(([w,p,flags,name])=>({name:name||'',w,p:p.map(q=>[q[0],q[1]]),way:CITY.freeway.bothWays.has(name)?0:1,raised:true,flags}))]
 let segments=bucket(40),nodes=[],spots=new Map(),cuts=streets.map(()=>[])
 for(let [i,s] of streets.entries()){if(i%60===0)yield;let run=0;s.at=[0];each(s.p,(x,z,l,r,X,Z,u,v)=>{
  segments.add(Math.min(X,u)-8,Math.min(Z,v)-8,Math.max(X,u)+8,Math.max(Z,v)+8,{i,X,Z,u,v,l,run,id:segments.n=(segments.n||0)+1});run+=l;s.at.push(run)})}
 // inside(), with the sides of the perimeter sorted into rows 40 m deep
 let rows=new Map();perimeter.forEach((q,i)=>{let o=perimeter[(i||perimeter.length)-1];for(let k=Math.floor(Math.min(q[1],o[1])/40);k<=Math.floor(Math.max(q[1],o[1])/40);k++)rows.has(k)?rows.get(k).push([...q,...o]):rows.set(k,[[...q,...o]])})
 let within=(x,z)=>{let hit=false;for(let [u,v,c,d] of rows.get(Math.floor(z/40))||[])if((v>z)!==(d>z)&&x<(c-u)*(z-v)/(d-v)+u)hit=!hit;return hit}
 // two streets that cross, and a street that ends against the side of another, meet there
 let tried=new Set(),near=(x,z)=>segments.at(x,z)
 for(let [i,s] of streets.entries()){
  if(i%8===0)yield
  if(!s.raised)each(s.p,(x,z,l,r,X,Z,u,v)=>{
   let dx=u-X,dz=v-Z,run=s.at[s.p.findIndex(q=>q[0]===X&&q[1]===Z)],found=new Set()
   for(let k=0,n=Math.ceil(l/20);k<=n;k++)for(let o of near(X+dx*k/n,Z+dz*k/n))found.add(o)
   for(let o of found){
    if(o.i<=i||streets[o.i].raised)continue
    let ex=o.u-o.X,ez=o.v-o.Z,D=dx*ez-dz*ex;if(Math.abs(D)<1e-6)continue
    let t=((o.X-X)*ez-(o.Z-Z)*ex)/D,q=((o.X-X)*dz-(o.Z-Z)*dx)/D
    if(t<0||t>1||q<0||q>1)continue
    let at=[X+t*dx,Z+t*dz];cuts[i].push([run+t*l,...at]);cuts[o.i].push([o.run+q*o.l,...at])}})
  for(let [k,[x,z]] of [s.p[0],s.p.at(-1)].entries()){
   if(s.flags?.[k])continue // closed, or it ends in the air
   let best=null,d=1e9
   for(let o of near(x,z)){if(o.i===i||streets[o.i].raised&&!(s.raised&&(o.run<.1||o.run+o.l>streets[o.i].at.at(-1)-.1)))continue;let [e,t]=onto(x,z,o.X,o.Z,o.u,o.v),reach=s.raised?3.5:streets[o.i].w/2+2;if(e<reach&&e<d){d=e;best=[o,t]}}
   if(best){let [o,t]=best,X=o.X+t*(o.u-o.X),Z=o.Z+t*(o.v-o.Z);cuts[o.i].push([o.run+t*o.l,X,Z]);cuts[i].push([k?s.at.at(-1)+d:-d,X,Z])}}}
 let node=(x,z,reach)=>{
  let i=Math.floor(x/2),j=Math.floor(z/2)
  for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)for(let k of spots.get(a*1e5+b)||[])if(hypot(nodes[k].x-x,nodes[k].z-z)<reach)return k
  let k=nodes.push({x,z,out:[]})-1,c=i*1e5+j;spots.has(c)?spots.get(c).push(k):spots.set(c,[k]);return k}
 // directed edges: the way back, where there is one, sits next to the way out
 let edges=[],cells=bucket(60)
 for(let [i,s] of streets.entries()){
  if(i%8===0)yield
  let line=[...s.p.map((q,k)=>[s.at[k],...q]),...cuts[i]].sort((a,b)=>a[0]-b[0]),last=-1
  for(let [,x,z] of line){
   let k=node(x,z,s.raised?.2:SNAP);if(k===last)continue
   if(last>=0){
    let A=nodes[last],B=nodes[k],mx=(A.x+B.x)/2,mz=(A.z+B.z)/2
    if(within(mx,mz)&&!A.out.some(e=>edges[e].b===k)){
     let r=headingOf(A.x,A.z,B.x,B.z),l=hypot(A.x-B.x,A.z-B.z),way=s.old?oneWayAt(mx,mz,r):s.way?1:0
     let ease=s.w>=10?1.35:s.w>=7?1.15:s.w>4.5?1:s.name?.8:.5
     let make=(a,b,r,open)=>{let id=edges.push({a,b,r,l,cost:l/ease,name:s.name,w:s.w,open,single:way!==0,ring:false,back:0})-1;nodes[a].out.push(id);return id}
     let e=make(last,k,r,way>=0),f=make(k,last,r+PI,way<=0);edges[e].back=f;edges[f].back=e
     cells.add(Math.min(A.x,B.x),Math.min(A.z,B.z),Math.max(A.x,B.x),Math.max(A.z,B.z),e)}}
   last=k}}
 yield
 // keep to the largest connected part, so nobody is sent to a stub that leads nowhere
 let part=new Int32Array(nodes.length).fill(-1),sizes=[]
 nodes.forEach((_,k)=>{if(part[k]>=0)return;let todo=[k],n=0;part[k]=sizes.length;while(todo.length){n++;for(let e of nodes[todo.pop()].out){let b=edges[e].b;if(part[b]<0){part[b]=sizes.length;todo.push(b)}}}sizes.push(n)})
 let main=sizes.indexOf(Math.max(...sizes))
 let whole={nodes,edges,cells,main:e=>part[edges[e].a]===main}
 yield* findRings(whole)
 net=whole}
// Roundabouts are not marked in the tables. They are the short, round, one-way loops.
function* findRings({nodes,edges}){
 let n=0
 for(let [id,e] of edges.entries()){
  if(!e.open||!e.single||e.ring||e.l>40)continue
  if(++n%20===0)yield
  let follow=(k,path,left)=>{
   if(k===e.a)return path
   if(path.length>60)return null
   for(let f of nodes[k].out){let o=edges[f];if(!o.open||!o.single||o.l>left||path.includes(f)||Math.abs(bend(edges[path.at(-1)].r,o.r))>1.2)continue;let got=follow(o.b,[...path,f],left-o.l);if(got)return got}
   return null}
  let loop=follow(e.b,[id],200);if(!loop||loop.length<6)continue
  let P=loop.reduce((t,f)=>t+edges[f].l,0),A=Math.abs(area2(loop.map(f=>[nodes[edges[f].a].x,nodes[edges[f].a].z])))
  if(4*PI*A/(P*P)>.86)for(let f of loop)edges[f].ring=true}}

// ---------------------------------------------------------------- finding the way
// the nearest street to a point, and how far along it. A heading prefers the side of the road that runs that way.
function snap(x,z,heading=null,free=false){
 let best=null,score=1e9,seen=new Set()
 for(let ring=0;ring<22;ring++){
  if(best&&score<(ring-1)*60)break
  for(let i=-ring;i<=ring;i++)for(let j=-ring;j<=ring;j++){if(Math.max(Math.abs(i),Math.abs(j))!==ring)continue
   for(let id of net.cells.at(x+i*60,z+j*60)){
    if(seen.has(id)||!net.main(id))continue;seen.add(id)
    let e=net.edges[id],A=net.nodes[e.a],B=net.nodes[e.b],[d,t]=onto(x,z,A.x,A.z,B.x,B.z),s=Math.max(0,d-e.w/2)+d*.05
    if(heading!==null&&d<30)s+=(e.single&&!free?1-cos((e.open?e.r:e.r+PI)-heading):1-Math.abs(cos(e.r-heading)))*5
    if(s<score){score=s;best={id,t,d,x:A.x+t*(B.x-A.x),z:A.z+t*(B.z-A.z)}}}}}
 return best}
// A place on a divided street counts as reached from either side of it.
function ends(x,z){
 let best=snap(x,z);if(!best)return []
 let e=net.edges[best.id],list=[best];if(!e.single||!e.name)return list
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let id of net.cells.at(x+i*20,z+j*20)){
  let o=net.edges[id];if(o.name!==e.name||!net.main(id)||list.some(p=>p.id===id))continue
  let A=net.nodes[o.a],B=net.nodes[o.b],[d,t]=onto(best.x,best.z,A.x,A.z,B.x,B.z);if(d<18&&t>0&&t<1&&cos((o.open?o.r:o.r+PI)-(e.open?e.r:e.r+PI))<-.7)list.push({id,t,d,x:A.x+t*(B.x-A.x),z:A.z+t*(B.z-A.z)})}
 return list}
// Shortest way over directed edges, so turns can cost something. strict keeps to one-way streets.
// free: either way along any street, and turning round in the road, for those who don't care about the rules
function search(from,to,heading,strict,free){
 let {nodes,edges}=net,open=e=>!strict||edges[e].open,price=e=>edges[e].cost*(edges[e].open||free?1:12),goal=to[0],ends=new Map(),est=k=>Math.max(0,hypot(nodes[k].x-goal.x,nodes[k].z-goal.z)-20)/1.35
 for(let {id,t} of to){if(open(id))ends.set(id,t);if(open(edges[id].back))ends.set(edges[id].back,1-t)}
 let G=new Map(),via=new Map(),heap=[]
 let push=(f,e)=>{let i=heap.push([f,e])-1;while(i){let p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}}
 let pop=()=>{let top=heap[0],end=heap.pop();if(heap.length){heap[0]=end;let i=0;for(;;){let c=2*i+1;if(c>=heap.length)break;if(heap[c+1]?.[0]<heap[c][0])c++;if(heap[i][0]<=heap[c][0])break;[heap[c],heap[i]]=[heap[i],heap[c]];i=c}}return top}
 let done=null,doneAt=1e12
 for(let [id,left] of [[from.id,1-from.t],[edges[from.id].back,from.t]]){
  if(!open(id))continue
  let turnBack=heading!==null&&cos(edges[id].r-heading)<-.2?free?25:150:0
  if(ends.has(id)&&ends.get(id)>=1-left){let g=turnBack+price(id)*(ends.get(id)-1+left);if(g<doneAt){doneAt=g;done=[id]}}
  let g=turnBack+price(id)*left;G.set(id,g);push(g+est(edges[id].b),id)}
 while(heap.length){
  let [f,id]=pop(),g=G.get(id);if(f>=doneAt)break
  let e=edges[id];if(f>g+est(e.b)+1e-6)continue
  for(let n of nodes[e.b].out){
   if(n===e.back||!open(n))continue
   let turn=Math.abs(bend(e.r,edges[n].r))>.6?TURN:0
   if(ends.has(n)){let total=g+turn+price(n)*ends.get(n);if(total<doneAt){doneAt=total;done=[n,id]}}
   let h=g+turn+price(n);if(h<(G.get(n)??1e12)){G.set(n,h);via.set(n,id);push(h+est(edges[n].b),n)}}}
 if(!done)return null
 let path=[done[0]];if(done[1]!==undefined)for(let e=done[1];e!==undefined;e=via.get(e))path.unshift(e)
 return path}
function route(x,z,heading,to,foot,free){
 if(!net)build()
 let from=snap(x,z,heading,free),goals=ends(to.x,to.z);if(!from||!goals.length)return null
 let path=free?search(from,goals,heading,false,true):!foot&&search(from,goals,heading,true)||search(from,goals,foot?null:heading,false);if(!path)return null
 let {nodes,edges}=net,end=goals.find(g=>g.id===path.at(-1)||edges[g.id].back===path.at(-1)),line=[[from.x,from.z]],s=[0],runs=[]
 path.forEach((id,i)=>{let e=edges[id],q=i===path.length-1?[end.x,end.z]:[nodes[e.b].x,nodes[e.b].z];s.push(s.at(-1)+hypot(q[0]-line.at(-1)[0],q[1]-line.at(-1)[1]));line.push(q);runs.push(e)})
 let way={line,s,runs,total:s.at(-1),join:from.d,off:hypot(end.x-to.x,end.z-to.z),foot}
 way.turns=turnsOf(way);return way}
const pointAt=(way,d)=>{
 let {line,s}=way,i=1;d=clamp(d,0,way.total);while(i<s.length-1&&s[i]<d)i++
 let t=(d-s[i-1])/(s[i]-s[i-1]||1);return [line[i-1][0]+t*(line[i][0]-line[i-1][0]),line[i-1][1]+t*(line[i][1]-line[i-1][1])]}
const headingAt=(way,a,b)=>headingOf(...pointAt(way,a),...pointAt(way,b))
// where to say something: the junctions at which carrying straight on, or following the bend, would be wrong
function turnsOf(way){
 let {nodes}=net,{runs,s}=way,turns=[]
 let nameAfter=i=>{for(let k=i;k<runs.length&&s[k]-s[i]<45;k++)if(runs[k].name&&!runs[k].ring)return runs[k].name;return ''}
 for(let i=1;i<runs.length;i++){
  let was=runs[i-1],now=runs[i]
  if(now.ring&&!was.ring){
   let j=i,exits=0;while(j<runs.length&&runs[j].ring){if(nodes[runs[j].b].out.some(e=>!net.edges[e].ring&&!net.edges[net.edges[e].back].ring&&net.edges[e].open))exits++;j++}
   if(j<runs.length)turns.push({at:s[i],end:s[j],kind:'round',exit:Math.max(1,exits),name:nameAfter(j)});i=j;continue}
  if(now.ring)continue
  let others=nodes[now.a].out.filter(e=>net.edges[e]!==now&&net.edges[e].b!==was.a),same=was.name&&was.name===now.name;if(!others.length&&same)continue
  let into=headingAt(way,s[i]-12,s[i]-.01),angle=bend(into,headingAt(way,s[i]+.01,s[i]+12)),size=Math.abs(angle)
  let straighter=others.some(e=>Math.abs(bend(into,net.edges[e].r))<size-.35)
  if(size>(straighter?.4:.75)&&(straighter||!same))turns.push({at:s[i],end:s[i],angle,name:nameAfter(i)})}
 // a wide junction is crossed in several short pieces: say it once
 let out=[]
 for(let t of turns){
  let last=out.at(-1)
  if(last&&!last.kind&&!t.kind&&t.at-last.end<28&&(last.angle*t.angle>0||Math.min(Math.abs(last.angle),Math.abs(t.angle))<.9)){
   last.end=t.end;last.name=t.name;last.angle=last.angle*t.angle>0&&Math.abs(last.angle+t.angle)>2.7?Math.sign(t.angle)*PI:bend(headingAt(way,last.at-12,last.at-.01),headingAt(way,t.at+.01,t.at+12))
   continue}
  out.push(t)}
 return out.filter(t=>t.kind||Math.abs(t.angle)>.4)}

// ---------------------------------------------------------------- while under way
let trip=null,notice=0
const me=()=>walk?person:pos,facing=()=>(walk?yaw:a)+PI
const far=d=>d>=995?(d/1000).toFixed(d<9950?1:0)+' km':d>=95?Math.round(d/50)*50+' m':Math.max(10,Math.round(d/10)*10)+' m'
const reachOf=to=>to.id==='stadium'?165:walk?30:45
function start(pin){
 trip={to:{x:pin[0],z:pin[1],name:pin[2],id:pin[3],pin},way:null,at:0,best:0,lost:0,wait:0};notice=0;replan();show()}
function stop(){trip=null;notice=0;show()}
function replan(){let {x,z}=me();trip.way=route(x,z,facing(),trip.to,walk);trip.at=trip.best=trip.lost=0;trip.wait=1.5;trip.foot=walk}
// how far along the route the player is, looking only near the last answer so that crossings do not confuse it
function follow(x,z){
 let {line,s}=trip.way,best=1e9,at=trip.at
 for(let i=1;i<line.length;i++){if(s[i]<trip.at-90)continue;if(s[i-1]>trip.at+260)break
  let [d,t]=onto(x,z,...line[i-1],...line[i]);if(d<best-.01){best=d;at=s[i-1]+t*(s[i]-s[i-1])}}
 trip.at=at;return best}
let shownAs=''
function say(kind,big,small,turn=0){
 let key=kind+big+small+Math.round(turn*20);if(key===shownAs)return
 shownAs=key;if(gpsIcon.dataset.kind!==kind){gpsIcon.dataset.kind=kind;gpsIcon.innerHTML=icon(kind)}
 gpsIcon.style.transform=turn?`rotate(${turn}rad)`:'';if(gpsBig.textContent!==big)gpsBig.textContent=big;gpsSmall.textContent=small}
function show(){document.body.classList.toggle('guided',!!trip||notice>0);if(!trip&&!notice)shownAs=''}
function point(x,z,to){return -bend(facing(),headingOf(x,z,to[0],to[1]))}
const KINDS=t=>t.kind==='round'?'gpsRound':Math.abs(t.angle)>2.6?'gpsBack':(Math.abs(t.angle)<.8?'gpsSlight':'gpsTurn')+(t.angle>0?'Left':'Right')
const WORDS=t=>{let into=t.name?' into '+t.name:''
 if(t.kind==='round')return `At the circle, take the ${['first','second','third','fourth','fifth','sixth'][t.exit-1]||'next'} exit`+into
 return Math.abs(t.angle)>2.6?'Make a U-turn':(Math.abs(t.angle)<.8?'Keep ':'Turn ')+(t.angle>0?'left':'right')+into}
function step(dt,x,z){
 if(!net&&!launching)build(performance.now()+1.5)
 if(notice>0&&!paused){notice-=dt;if(notice<=0){notice=0;show()}}
 if(!trip||paused||launching||arriving)return
 let {to}=trip,direct=hypot(x-to.x,z-to.z)
 trip.wait-=dt
 if(trip.foot!==walk)replan()
 let way=trip.way,off=way?follow(x,z):1e9
 // the last bit, where no street goes all the way
 let last=way&&way.off>40&&(trip.at>way.total-25||direct<way.off+20)||!way||way.join>60&&direct<way.join
 if(direct<reachOf(to)&&(!way||way.off>40||way.total-trip.at<60)||way&&way.off<=40&&off<LOST&&way.total-trip.at<14){
  trip=null;notice=6;say('gpsFlag',to.name,'You have arrived');show();return}
 trip.last=last
 if(last){
  say('gpsAhead',far(direct),`Head for ${to.name}`,point(x,z,[to.x,to.z]))
  if(way&&direct>way.off+120&&trip.wait<0)replan();return}
 trip.best=Math.max(trip.best,trip.at)
 // off the route, or going back along it: find another way from here
 trip.lost=off>LOST||trip.at<trip.best-45?trip.lost+dt:0
 if(trip.lost>.7&&trip.wait<0){replan();way=trip.way;if(!way)return;off=follow(x,z);trip.best=trip.at}
 let left=far(way.total-trip.at+way.off)+` to ${to.name}`
 if(off>LOST){let q=pointAt(way,trip.at);trip.join=q;say('gpsAhead',`${far(off)} to ${way.runs[Math.max(0,way.s.findIndex(d=>d>trip.at)-1)]?.name||'the road'}`,left,point(x,z,q));return}
 trip.join=null
 if(cos(headingAt(way,trip.at,trip.at+10)-facing())<-.35&&!way.foot){say('gpsBack','Turn around',left);return}
 let next=way.turns.find(t=>t.at>trip.at-4)
 if(next)say(KINDS(next),`${next.at-trip.at<12?'Now':far(next.at-trip.at)}  ·  ${WORDS(next)}`,left)
 else say('gpsAhead','Carry straight on',left)}

// ---------------------------------------------------------------- drawing it
const BLUE='#1268e8'
function trace(g,line,fx,fz){g.beginPath();line.forEach((q,i)=>i?g.lineTo(fx(q[0]),fz(q[1])):g.moveTo(fx(q[0]),fz(q[1])))}
// what is left of a route, from the player on
const rest=(way,at)=>[pointAt(way,at),...way.line.filter((_,i)=>way.s[i]>at)]
function flag(g,x,z,k=1){
 g.beginPath();g.arc(x,z-15*k,9*k,PI*.8,PI*2.2);g.lineTo(x,z);g.closePath();g.fillStyle='#007749';g.fill();g.lineWidth=2.5*k;g.strokeStyle='#fff';g.stroke()
 g.beginPath();g.arc(x,z-15*k,3.2*k,0,7);g.fillStyle='#fff';g.fill()}
let plan=null // the way to the landmark picked on the map, before anyone sets off
function paint(g,fx,fz){
 let from=me(),pin=atlasPick,to=pin?{x:pin[0],z:pin[1]}:trip?.to
 let way=pin&&trip?.to.pin!==pin?plan:trip?.way;if(!to)return
 g.save();g.lineJoin=g.lineCap='round'
 if(way){
  let at=way===trip?.way?trip.at:0,line=rest(way,at)
  trace(g,line,fx,fz);g.lineWidth=9;g.strokeStyle='#fff';g.stroke();g.lineWidth=5.5;g.strokeStyle=BLUE;g.stroke()
  g.lineWidth=4;g.setLineDash([1,8])
  if(hypot(line[0][0]-from.x,line[0][1]-from.z)>25){trace(g,[[from.x,from.z],line[0]],fx,fz);g.stroke()}
  if(way.off>25){trace(g,[way.line.at(-1),[to.x,to.z]],fx,fz);g.stroke()}}
 g.restore()}
function paintFlag(g,fx,fz){let q=atlasPick||trip&&[trip.to.x,trip.to.z];if(q&&(!atlasPick||atlasPick[4]))flag(g,fx(q[0]),fz(q[1]),1.25)}
function mini(m,x,z,heading){
 if(!trip)return
 let {way,to}=trip
 m.save();m.lineJoin=m.lineCap='round'
 if(way&&!trip.last){
  let line=[pointAt(way,trip.at)];for(let i=0;i<way.line.length;i++)if(way.s[i]>trip.at&&way.s[i]<trip.at+420)line.push(way.line[i])
  if(trip.join)line.unshift([x,z])
  trace(m,line,u=>u,v=>v);m.lineWidth=15;m.strokeStyle='#fff';m.stroke();m.lineWidth=10;m.strokeStyle='#2b7dff';m.stroke()}
 if(way?way.total-trip.at<420||trip.last:true){
  let q=way&&way.off<=40?way.line.at(-1):[to.x,to.z]
  if(trip.last||way.off>25){m.setLineDash([2,12]);m.lineWidth=7;m.strokeStyle='#2b7dff';trace(m,[trip.last?[x,z]:way.line.at(-1),[to.x,to.z]],u=>u,v=>v);m.stroke();m.setLineDash([])}}
 // the flag stays on the rim while the place is further than the little map shows
 let d=hypot(to.x-x,to.z-z),k=Math.min(1,100/(d||1));m.translate(x+(to.x-x)*k,z+(to.z-z)*k);m.rotate(-heading);flag(m,0,0,1.5);m.restore()}

// ---------------------------------------------------------------- choosing where to go
Object.assign(glyphs,{gpsAhead:'M12 21V4M5 11l7-7 7 7',gpsTurnLeft:'M18 21v-8a3 3 0 0 0-3-3H4m6-6l-6 6 6 6',gpsTurnRight:'M6 21v-8a3 3 0 0 1 3-3h11m-6-6l6 6-6 6',
 gpsSlightLeft:'M15 21v-7L6 5m0 8V5h8',gpsSlightRight:'M9 21v-7l9-9m0 8V5h-8',gpsBack:'M7 21V9a5 5 0 0 1 10 0v9m-4-4l4 4 4-4',gpsRound:'M12 22v-5a5 5 0 1 1 5-5h4m-3-3l3 3-3 3',gpsFlag:'M6 21V4h12l-3 4 3 4H6'})
document.head.insertAdjacentHTML('beforeend',`<style>
#gps{position:absolute;z-index:5;top:20px;left:50%;transform:translateX(-50%);display:none;align-items:center;gap:14px;box-sizing:border-box;max-width:min(480px,44vw);padding:10px 10px 10px 16px;border-radius:14px;background:#14252aee;color:#fffcf4;box-shadow:0 4px 14px #0c18292b}
body.guided:not(.launching) #gps{display:flex}
#gpsIcon{flex:none;color:#7db4ff}#gpsIcon svg{width:36px;height:36px;stroke-width:2.6}
#gpsText{min-width:0}#gpsBig{font:bold 17px/1.25 Arial}#gpsSmall{margin-top:3px;font:500 13px/1.25 Arial;color:#c5d4d8}
#gpsStop{display:flex;align-items:center;justify-content:center;flex:none;width:38px;height:38px;border:0;box-shadow:none;border-radius:9px;background:#ffffff14;color:inherit}#gpsStop:hover{background:#ffffff2b}
@media(max-width:850px){#gps{top:64px;max-width:94vw;width:max-content;gap:10px;padding:8px 8px 8px 12px}#gpsIcon svg{width:28px;height:28px}#gpsBig{font-size:15px}#gpsSmall{font-size:12px}body.guided #roadCall{top:142px}body.guided #hour9{top:142px}body.guided #stats9{top:176px}}
@media(max-height:480px){#gps{top:8px;max-width:40vw}body.guided #roadCall{top:61px}body.guided #hour9{top:82px}}
#atlasGo #atlasWay{background:${BLUE};color:#fff}#atlasGo #atlasWay:hover{background:#3b85f0}#atlasFar{font:500 13px Arial;color:#c5d4d8;margin-top:-4px}#atlasGo [hidden]{display:none}
#atlasFind{position:absolute;left:20px;top:72px;width:min(270px,calc(100vw - 104px))}
#atlasFind input{box-sizing:border-box;width:100%;height:42px;padding:0 13px;border:0;border-radius:10px;background:#14252aee;color:#fffcf4;font:500 14px Arial;user-select:text}#atlasFind input::placeholder{color:#c5d4d8}#atlasFind input:focus{outline:2px solid #2cb67d}
#atlasFound{margin-top:6px;border-radius:10px;overflow:hidden;background:#14252af5}#atlasFound button{display:block;width:100%;height:auto;padding:10px 13px;border:0;border-radius:0;box-shadow:none;background:none;color:#fffcf4;font:bold 14px Arial;text-align:left}#atlasFound button:hover,#atlasFound button.on{background:#ffffff24}
#atlasFound span{display:block;margin-top:2px;font:500 12px Arial;color:#c5d4d8}#atlasFound p{margin:0;padding:11px 13px;font:500 13px Arial}
</style>`)
atlas.insertAdjacentHTML('beforebegin',`<div id="gps" role="status"><div id="gpsIcon"></div><div id="gpsText"><div id="gpsBig"></div><div id="gpsSmall"></div></div><button id="gpsStop"></button></div>`)
atlasGoName.insertAdjacentHTML('afterend','<span id="atlasFar"></span><button id="atlasWay"></button>')
atlas.insertAdjacentHTML('beforeend','<div id="atlasFind"><input id="atlasQuery" type="text" placeholder="Find a suburb, street or landmark" aria-label="Find a suburb, street or landmark" autocomplete="off" spellcheck="false" maxlength="60"><div id="atlasFound" hidden></div></div>')
buttonFace(gpsStop,'close','Stop directions');gpsStop.onclick=stop
const areaOf=(x,z)=>CITY.district?.(x,z)||(inGP(x,z)?'Green Point':'Sea Point')
// any spot on land can be a destination. It is named after the street it is on.
function spot(u,v){
 let x=(u-innerWidth/2)/atlasView.k+atlasView.x,z=(v-innerHeight/2)/atlasView.k+atlasView.z
 if(atlasPick?.[4]&&hypot(atlasPick[0]-x,atlasPick[1]-z)*atlasView.k<16||!inside(x,z,perimeter))return null
 if(!net)build()
 let near=snap(x,z);return [x,z,near&&near.d<60&&net.edges[near.id].name||areaOf(x,z),undefined,true]}
// called whenever the map's choice changes
function picked(pin){
 plan=null;if(!pin)return
 let on=trip&&(trip.to.pin===pin||trip.to.x===pin[0]&&trip.to.z===pin[1]),{x,z}=me()
 if(!on)plan=route(x,z,facing(),{x:pin[0],z:pin[1]},walk)
 let way=on?trip.way:plan,left=way?way.total-(on?trip.at:0)+way.off:hypot(x-pin[0],z-pin[1])
 atlasFar.textContent=far(left)+' away';atlasWay.textContent=on?'Stop directions':'Directions here';atlasGoNow.hidden=!pin[5]}
atlasWay.onclick=()=>{let pin=atlasPick;if(!pin)return;if(atlasWay.textContent==='Stop directions'){stop();pickAtlas(null)}else{start(pin);showAtlas(false)}}
// the map opens on the running trip, so it can be stopped there
function opened(){atlasQuery.value='';found([]);if(trip)pickAtlas(trip.to.pin)}

// One entry a street. Streets that share a name but lie apart, such as the Victoria Roads, are kept apart.
let index=null
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’.]/g,'')
function list(){
 let named=new Map()
 for(let [n,,p] of [...R,...CITY.allStreets()]){if(!n)continue;let q=p.filter(([x,z])=>inside(x,z,perimeter));if(q.length)named.has(n)?named.get(n).push(q):named.set(n,[q])}
 index=[]
 for(let [name,parts] of named){
  let groups=[]
  for(let p of parts){let ends=[p[0],p.at(-1)],near=groups.filter(g=>g.some(q=>ends.some(e=>q.some(o=>hypot(o[0]-e[0],o[1]-e[1])<250))||[q[0],q.at(-1)].some(e=>p.some(o=>hypot(o[0]-e[0],o[1]-e[1])<250))));groups=[...groups.filter(g=>!near.includes(g)),[p,...near.flat()]]}
  for(let g of groups){let all=g.flat(),mx=all.reduce((t,q)=>t+q[0],0)/all.length,mz=all.reduce((t,q)=>t+q[1],0)/all.length,at=all.reduce((p,q)=>hypot(q[0]-mx,q[1]-mz)<hypot(p[0]-mx,p[1]-mz)?q:p);index.push({name,key:plain(name),pin:[...at,name,undefined,true]})}}
 index.sort((p,q)=>p.name.localeCompare(q.name))}
let hits=[],mark=0
function found(now,text=''){
 hits=now;mark=0;atlasFound.hidden=!text;atlasFound.replaceChildren(...hits.map(({name,pin},i)=>{let b=document.createElement('button'),s=document.createElement('span');b.textContent=name;s.textContent=pin[5]?'Fast travel':areaOf(pin[0],pin[1]);b.append(s);b.classList.toggle('on',!i);b.onclick=()=>choose(i);return b}))
 if(text&&!hits.length){let p=document.createElement('p');p.textContent='Nothing by that name';atlasFound.append(p)}}
function choose(i){
 let hit=hits[i];if(!hit)return
 atlasQuery.value=hit.name;atlasQuery.blur();found([]);atlasView={x:hit.pin[0],z:hit.pin[1],k:Math.max(atlasView.k,.7)};pickAtlas(hit.pin);moveAtlas(0,0)}
atlasQuery.oninput=()=>{
 if(!index)list()
 let q=plain(atlasQuery.value.trim()),all=[...atlasPins.map(pin=>({name:pin[2],key:plain(pin[2]),pin})),...index]
 found(q?[...all.filter(o=>o.key.startsWith(q)),...all.filter(o=>!o.key.startsWith(q)&&o.key.includes(q))].slice(0,6):[],q)}
atlasQuery.onkeydown=e=>{
 e.stopPropagation()
 if(e.key==='Enter')choose(mark)
 else if(e.key==='Escape'){atlasQuery.value='';found([]);atlasQuery.blur()}
 else if((e.key==='ArrowDown'||e.key==='ArrowUp')&&hits.length){e.preventDefault();mark=(mark+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;[...atlasFound.children].forEach((b,i)=>b.classList.toggle('on',i===mark))}}
CITY.gps={step,paint,paintFlag,mini,spot,picked,opened,start,stop,route,state:()=>trip,network:()=>{if(!net)build();return net}}
}
