// Finds fences, railings, garden walls and hedges that are not finished: a run that stops in the open, a single piece that
// closes off nothing, a run that hangs above the ground or sinks
// into it where the ground slopes, one that stands in a road or on the pavement, and one that goes along a street at a slant
// ("askew": how many degrees off, and how many metres it drifts from the kerb). Also places that have a fence in real life and none here:
// the schools, hospitals, military sites, depots and substations in city/site-fences-data.js.
//
//   node tools/check_fences.js                      the whole map, a few minutes
//   node tools/check_fences.js --at 3040,2210,150   within 150 m of a spot, in game metres; the radius may be left out
//   node tools/check_fences.js --all                also what is let through, with the reason
//
// Run it after building a place. A run is finished when every end meets a building, a gate or another run, or faces the
// other side of an entrance. If a real fence ends nowhere, leave it out or carry it on to where it would go.
//
// Needs Playwright with Chromium. It builds everything in the squares again and looks at the pieces drawn, not at the
// code that drew them, so a new way of drawing a fence is covered too. Each line of the output has the place, the
// length of the run and the code it came from. It ends with exit code 1 if anything is unfinished.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs')
const args=process.argv.slice(2),all=args.includes('--all'),json=args.includes('--json'),at=args.includes('--at')?args[args.indexOf('--at')+1].split(',').map(Number):null
const WORKERS=+process.env.WORKERS||3
const FENCED=.7 // of the edge of a place that has a fence in real life
const KERB=.7 // a fence this near to the kerb stands on the pavement
// what has no pavement beside it, or goes along something else than the street
const PLACED=['^wall freeway','spencer-road\\.js:','^railing rondebosch']
const ENTRANCE=9 // an opening up to this wide between two ends that face each other is a way in

// what looks like a fence and is not one, by the code that draws it
const LEAVE=[['city\\.js:','the parapet of a raised road begins where the road leaves the ground'],['(^| )raise ','ledges and balconies of a building'],
 ['^terminal freeway','the sloped end of a freeway wall, which comes down to the road'],['^gateway ','the leaves of a gate that stands open'],['^flight |^handrail ','the steps of an outside stair, and the rail beside them, which ends with them'],['^islands_ |^shopFront |^totem ','pumps and shop fronts'],['^deck |harbour\\.js:','rails of bridges and quays, which end where the quay does'],
 ['^walkway |^footbridge ','rails of a raised walk, which end where it comes back to the ground'],['^guardRail ','a guard rail, which comes down to the ground at both ends'],['^bath ','the rim of a pool'],
 ['^playground |^drawStop |^busStop |^planter ','play frames, bus stops and tubs'],['^glass camps-bay','glass fronts of restaurants'],['^dugout ','a shelter for the players, open to the field'],['stairs\\.js:','kerbs and handrails of steps, which end where the steps do'],
 ['^(shelter|board) claremont-blocks\\.js:','a bus shelter and a notice board'],['^gateLeaf |^cabinet street-kit|^billboard street-kit','the leaves of a gate that stands open, steel boxes and boards on posts'],['^lychgate ','the low walls beside the gate, under its roof'],['vineyards\\.js:','vines, whose leaves hang on wires above the ground']]
// the same for code without a name: a line that holds this
const LINES=[['// the gate, ','a gate that stands open'],['GP.nets','tennis nets'],['?0xd8481f:0xf3ecd8','barriers across a road where the map ends'],['bar(0x8a5a34,k?[a[0]','a climbing frame'],['K.strip([d+e*.8,o+.3]','the leaves of a gate that stands open'],['K.strip([0,-6.3],[0,6.3]','tennis nets'],['const shelter=','a shelter for the players, open at the front'],
 ['// the wall under a bank','a wall that holds up a bank, which runs into the slope at both ends']]

// and single spots where an end is right: [x, z, radius, why]
const SPOTS=[[6701,5915.6,8,'cricket nets, open where the bowler runs in'],[3448.5,-866.6,2,'the wall beside the curved steps of the Silo District, which ends on the top step, level with the terrace'],[3471.2,-878,1,'the railing of a landing, open to the curved steps'],[3467.9,-880.4,1,'the same, one flight up'],[3474.3,-876.7,1,'the handrail at the foot of the ramp beside those steps'],[3444.4,-860.4,3,'the yellow frame round Table Mountain, on two legs'],
 [7687,9246,18,'the rail on the kerb of Main Road by Palm Grove in Kenilworth, on posts'],
 [6858,7118,6,'cricket nets again, beside the oval opposite the Vineyard Hotel'],
 [-727.3,4207.5,1.5,'the wall beside the brick steps to the parking area behind the shopping centre in Camps Bay, which ends on the top step'],
 [6812.8,6660.7,1.5,'where a solid fence takes over from the wall'],[6412,6567.2,1.5,'the gate across the drive at the end of Finsbury Avenue'],
 [3278.4,12657.6,2,'the white wall beside the oaks of Groot Constantia, which ends among the trees by the farm track'],
 [7186.6,6945.6,3,'a letting board on posts, at the corner of Protea Road and Corwen Street'],[7254,6995.6,3,'a brick wall to sit on, under the offices at that end of Corwen Street'],
 [8133.8,7559.2,1.5,'the low white rail beside the path to Claremont Police Station, which ends on the grass as the real one does'],[8121,7559.2,1.5,'the same on the other side of the path'],
 [7715.3,6946.3,1.5,'the gate of the park in Stegmann Road, which stands open'],[7613.4,6980,1.5,'the gate of the car park at the railway end of Stegmann Road, which stands open']]

// ---- runs in the page, right after quad() and shape() are defined, so that what is built while it loads is seen as well
function watch(){
 Error.stackTraceLimit=14
 const helpers=/^(quad|panel|block|slab|strip|side|face|box|box_|boxes|shape|pole|beam|stretch|run|run_|line|lines|kit|corner|pillar|work|piece|each|capture|window|at3|run|steps|fn|panels|solid|rail|bar|lined|lowWall|column|turned|lines_|parts)$/
 const where=()=>{const l=new Error().stack.split('\n').slice(3).map(l=>[/at (?:[\w.]+\.)?([\w$]+) \(/.exec(l)?.[1]||'',/([\w.-]+:\d+):\d+\)?$/.exec(l)?.[1]||'']).filter(q=>q[1]&&!q[1].startsWith('check_')&&!helpers.test(q[0]));return (l[0]||['','?']).join(' ').trim()}
 const W=window.fenceWatch={sheets:[],tops:[],on:true}
 const real=quad;window.quad=function(s,q,n,col,uv,win,kind){
  if(W.on&&s.p&&q.length>3){
   if(Math.abs(n[1])<.3){const tx=n[2],tz=-n[0],k=q.map(p=>p[0]*tx+p[2]*tz),lo=Math.min(...k),hi=Math.max(...k)
    if(hi-lo>.2){const A=q.filter((_,i)=>k[i]<lo+.05),B=q.filter((_,i)=>k[i]>hi-.05),y=(l,f)=>f(...l.map(p=>p[1])),a=A[0],b=B[0]
     if(y(A,Math.max)-y(A,Math.min)<8)W.sheets.push({x:a[0],z:a[2],u:b[0],v:b[2],a0:y(A,Math.min),a1:y(A,Math.max),b0:y(B,Math.min),b1:y(B,Math.max),n:[n[0],n[2]],rail:(s.kind==='rail'||kind[0]===17||kind[0]===22)&&kind[0]!==14,glass:kind[0]===14,leaf:kind[0]===18,from:where()})}}
   else if(n[1]>.7)W.tops.push(q.map(p=>[p[0],p[2],p[1]]))}
  return real(s,q,n,col,uv,win,kind)}
 // boxes that stand on the ground are lifted by it when they are drawn, so their height is above the ground
 const form=shape;window.shape=function(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  if(W.on&&g===cube&&!rx&&!rz&&Math.max(w,d)>.9&&y-h/2<.35&&y+h/2>.5){const along=w>d?[Math.cos(ry),-Math.sin(ry)]:[Math.sin(ry),Math.cos(ry)],l=Math.max(w,d)/2
   W.sheets.push({x:x-along[0]*l,z:z-along[1]*l,u:x+along[0]*l,v:z+along[1]*l,low:y-h/2,high:y+h/2,thin:Math.min(w,d)<.95,n:[along[1],-along[0]],from:where()})}
  return form(g,c,x,y,z,w,h,d,rx,ry,rz)}
 // a rail between posts
 const rod=beam;window.beam=function(c,x,y,z,u,h,v,w){
  if(W.on&&Math.hypot(u-x,v-z)>.9&&Math.abs(h-y)<.3&&y>.3&&y<2.2){const l=Math.hypot(u-x,v-z);W.sheets.push({x,z,u,v,low:.1,high:Math.max(y,h),thin:true,n:[(v-z)/l,-(u-x)/l],from:where()})}
  return rod(c,x,y,z,u,h,v,w)}}

// ---- runs in the page once it has loaded
function prepare(){
 const W=fenceWatch,tables=[],tile=CITY.tile
 CITY.step=()=>{} // the game would forget what is far from the player
 CITY.tile=(area,i,j,data)=>{if(tables.some(t=>t[0]===area&&t[1]===i&&t[2]===j))return;W.on=false;tile(area,i,j,data);W.on=true;tables.push([area,i,j,data])}
 const solids=W.solids=[],empty=()=>{for(const e of furniture.splice(0))solids.push(e);blocks.length=shopfronts.length=lights9.length=yardPlants.length=0;batches.clear();for(const k in signQuads)signQuads[k].length=0;for(const k in lines)lines[k].length=0}
 for(const e of furniture)solids.push(e)
 const base=[W.sheets,W.tops,solids.slice()] // drawn while the page loaded: Sea Point and Green Point
 // at: [x, z, half the width, half the depth, radius or 0]
 const far=(at,x,z)=>Math.max(Math.abs(x-at[0])-at[2],Math.abs(z-at[1])-at[3])
 window.load=async at=>{
  for(const a of CITY.areas)await Promise.all(a.tiles.filter(([i,j])=>!at||far(at,(i+.5)*500,(j+.5)*500)<330).map(([i,j])=>new Promise(ok=>{const s=document.createElement('script');s.src=`city/${a.name}/${i}_${j}.js`;s.onload=s.onerror=()=>{s.remove();ok()};document.head.append(s)})))
  return tables.map(t=>[t[1],t[2]])}
 window.build=at=>{
  const was=[bins,plaques],near=(x,z,r)=>far(at,x,z)<r+50;empty()
  W.sheets=base[0].filter(s=>near((s.x+s.u)/2,(s.z+s.v)/2,5+Math.hypot(s.u-s.x,s.v-s.z)/2));for(const s of W.sheets)s.g=s.bar=undefined;W.tops=base[1].filter(q=>near(q[0][0],q[0][1],5));solids.length=0;for(const e of base[2])if(near((e[0]+e[2])/2,(e[1]+e[3])/2,5+Math.hypot(e[2]-e[0],e[3]-e[1])/2))solids.push(e)
  try{plaques=new T.Group()
   for(const [,,,data] of tables)for(const [x,z,r,fn] of data.local||[])if(near(x,z,r)){bins=new Map();fn();empty()}
   bins=new Map();const it=CITY.joinWalls(tables.flatMap(t=>(t[3].walls||[]).filter(w=>near(w[0],w[1],30))),undefined,[at[0]-at[2]-30,at[1]-at[3]-30,at[0]+at[2]+30,at[1]+at[3]+30]);let r;while(!(r=it.next()).done);for(const w of r.value.runs){CITY.drawWall(w);if(bins.size>40)bins=new Map()}empty()
  }finally{[bins,plaques]=was}drawn.clear()}
 // the buildings near a place, drawn for the walls and floors that a fence may end at
 const drawn=new Set();const raiseNear=(x,z)=>{for(const [,,,data] of tables)for(const b of data.B)if(!drawn.has(b)&&b[2].some(p=>Math.hypot(p[0]-x,p[1]-z)<45)){drawn.add(b);const from=W.sheets.length,was=[bins,plaques];bins=new Map();plaques=new T.Group();try{raise(b)}catch{}[bins,plaques]=was;for(const s of W.sheets.slice(from))s.house=true}empty()}

 window.judge=(at,ENTRANCE,leave,placed,KERB)=>{const LEAVE=leave.map(k=>new RegExp(k)),PLACED=placed.map(k=>new RegExp(k))
  const land=window.gnd,gnd=(x,z)=>CITY.basin?.lowest(x,z)??land(x,z) // beside a reservoir a railing stands on the bank that was dug there, below the grid of heights
  const CELL=4,grid=new Map(),name=(i,j)=>i*1e6+j,floor=Math.floor
  const reach=(s,x,z)=>{const p=s.u-s.x,q=s.v-s.z,l=p*p+q*q,t=l?Math.max(0,Math.min(1,((x-s.x)*p+(z-s.z)*q)/l)):0;return [Math.hypot(x-s.x-t*p,z-s.z-t*q),t]}
  const put=s=>{s.L=Math.hypot(s.u-s.x,s.v-s.z);const x0=floor(Math.min(s.x,s.u)/CELL),x1=floor(Math.max(s.x,s.u)/CELL),z0=floor(Math.min(s.z,s.v)/CELL),z1=floor(Math.max(s.z,s.v)/CELL);for(let i=x0;i<=x1;i++)for(let j=z0;j<=z1;j++){const k=name(i,j);if(!grid.has(k))grid.set(k,[]);grid.get(k).push(s)}}
  const round=(x,z,r=1)=>{const out=new Set(),n=Math.ceil(r/CELL);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const s of grid.get(name(floor(x/CELL)+i,floor(z/CELL)+j))||[])if(reach(s,x,z)[0]<=r)out.add(s);return [...out]}
  // heights above the ground at both ends and the kind of thing it is
  const ready=s=>{
   if(s.low===undefined){const g=gnd(s.x,s.z),h=gnd(s.u,s.v);s.la=s.a0-g;s.ha=s.a1-g;s.lb=s.b0-h;s.hb=s.b1-h}else{s.la=s.lb=s.low;s.ha=s.hb=s.high}
   if(Math.min(s.la,s.lb)>1.3||Math.max(s.ha,s.hb)<.45)return false
   s.tall=Math.max(s.ha,s.hb)>3.6;return true}
  let list=W.sheets.filter(ready);for(const s of list)put(s)
  // what stops a person or a car but was drawn some other way: posts and beams
  for(const [x,z,u,v,r] of solids){const s={x,z,u,v,la:0,lb:0,ha:1,hb:1,solid:true,r,from:'solid'};put(s)}
  // a barrier is thin: one sheet to look through, or two faces back to back
  const barrier=s=>{
   if(s.bar!==undefined)return s.bar
   if(s.solid||s.leaf||s.glass||s.tall||s.house||s.L<.9||Math.max(s.ha,s.hb)<.55)return s.bar=false
   if(LEAVE.some(k=>k.test(s.from)))return s.bar=false
  if(s.rail||s.thin)return s.bar=true
   const mx=(s.x+s.u)/2,mz=(s.z+s.v)/2
   return s.bar=round(mx-s.n[0]*.4,mz-s.n[1]*.4,.62).some(o=>o!==s&&o.n&&o.n[0]*s.n[0]+o.n[1]*s.n[1]<-.95&&Math.abs(o.L-s.L)<1&&(mx-o.x)*s.n[0]+(mz-o.z)*s.n[1]>.02)}
  const mine=s=>{const x=(s.x+s.u)/2,z=(s.z+s.v)/2;return at[4]?reach(s,at[0],at[1])[0]<at[4]:x>=at[0]-at[2]&&x<at[0]+at[2]&&z>=at[1]-at[3]&&z<at[1]+at[3]}
  const bars=list.filter(barrier).filter(mine)
  // runs: everything that touches
  let groups=0;const size=new Map(),ends=new Map(),mark=(s,g)=>{const todo=[s];s.g=g;let l=0,x=s;while(todo.length){const c=todo.pop();l+=c.L;if(c.L>x.L)x=c
   for(const [X,Z] of [[c.x,c.z],[c.u,c.v]])for(const o of round(X,Z,.6))if(o.g===undefined&&barrier(o)){o.g=g;todo.push(o)}}size.set(g,l)}
  for(const s of bars)if(s.g===undefined)mark(s,++groups)
  // side by side with this one: its other face, its cap, or the same piece again
  const same=(s,o)=>{const p=(s.u-s.x)/s.L,q=(s.v-s.z)/s.L;if(o.L<.05)return false;if(Math.abs(((o.u-o.x)*q-(o.v-o.z)*p)/o.L)>.17)return false
   const t=[(o.x-s.x)*p+(o.z-s.z)*q,(o.u-s.x)*p+(o.v-s.z)*q].sort((a,b)=>a-b),over=Math.min(t[1],s.L)-Math.max(t[0],0);return over>.5*Math.min(o.L,s.L)}
  const home=(x,z)=>{if(houseAt(x,z))return true;for(const r of [.35,.7,1])for(let i=0;i<16;i++)if(houseAt(x+r*Math.cos(i*Math.PI/8),z+r*Math.sin(i*Math.PI/8)))return true;return false}
  const goesOn=(s,x,z,d)=>{ // does anything carry on from this end, other than back along it?
   const seen=new Set([s]),todo=round(x,z,.62).filter(o=>o!==s&&!same(s,o));for(const o of todo)seen.add(o)
   while(todo.length){const o=todo.pop();if(o.tall)return true
    for(const [X,Z] of [[o.x,o.z],[o.u,o.v]]){const p=X-x,q=Z-z,l=Math.hypot(p,q);if(l>=1.1&&(p*d[0]+q*d[1])/l>-.95)return true
     if(l<2.5)for(const e of round(X,Z,.45))if(!seen.has(e)&&!same(s,e)){seen.add(e);todo.push(e)}}}
   return false}
  const across=(s,x,z,d)=>{ // the other side of an entrance
   for(let t=1;t<=ENTRANCE;t+=.5){const w=.5+t*.3,X=x+d[0]*t,Z=z+d[1]*t;if(houseAt(X,Z)||round(X,Z,w).some(o=>o.g!==s.g&&(barrier(o)||o.tall||o.house)||o.g===s.g&&!same(s,o)&&barrier(o)))return t}
   return 0}
  const edge=(x,z,d)=>{const X=x+d[0]*1.6,Z=z+d[1]*1.6;return !inside(X,Z,perimeter)||Math.abs(gnd(X,Z)-gnd(x,z))>1.1}
  const sand=(x,z)=>beaches.some(p=>p.some(([X,Z],i)=>{const [U,V]=p[(i+1)%p.length],l=(U-X)**2+(V-Z)**2||1,t=Math.max(0,Math.min(1,((x-X)*(U-X)+(z-Z)*(V-Z))/l));return Math.hypot(x-X-t*(U-X),z-Z-t*(V-Z))<12})) // a railing along the sea ends where the beach begins
  const faults=[],passed=[],told=[]
  const tell=(kind,s,x,z,more)=>{const to=kind.startsWith('ok')?passed:faults;if(told.some(t=>t[0]===kind&&Math.hypot(t[1]-x,t[2]-z)<1.6))return;told.push([kind,x,z]);to.push({kind,x:+x.toFixed(1),z:+z.toFixed(1),run:+size.get(s.g).toFixed(1),from:s.from,g:s.g,more})}
  const open=[]
  for(const s of bars){if(s.L<.9||size.get(s.g)<(s.rail?2.4:7))continue // a board or a block, both faces counted, is no wall
   const d=[(s.u-s.x)/s.L,(s.v-s.z)/s.L]
   for(const [x,z,k] of [[s.x,s.z,-1],[s.u,s.v,1]]){const e=[d[0]*k,d[1]*k];if(home(x,z)||goesOn(s,x,z,e))continue;open.push([s,x,z,e])}}
  for(const [,x,z] of open)raiseNear(x,z)
  for(const s of W.sheets)if(s.house&&ready(s))put(s)
  // the gates of schools, depots and the like, which may stand at a corner
  const gates=(CITY.sites||[]).flatMap(s=>s[3].flatMap(g=>[[g[0],g[1]],[g[2],g[3]]])).filter(g=>Math.abs(g[0]-at[0])<at[2]+5&&Math.abs(g[1]-at[1])<at[3]+5)
  for(const [s,x,z,e] of open){if(goesOn(s,x,z,e))continue
   const t=gates.some(g=>Math.hypot(g[0]-x,g[1]-z)<1.3)||across(s,x,z,e);tell(t?'ok entrance':edge(x,z,e)?'ok edge':sand(x,z)?'ok beach':'open end',s,x,z,t||undefined)}
  // across a road or along the middle of one: half a metre inside the kerb or more. A bridge over it does not count
  for(const s of bars){if(size.get(s.g)<2.4||s.L<.3)continue
   const n=Math.max(2,Math.ceil(s.L/.6)),hit=[];for(let i=0;i<=n;i++){const x=s.x+(s.u-s.x)*i/n,z=s.z+(s.v-s.z)*i/n;if(roadAt(x,z)[0]<-.5&&fitsUnder(x,z,2.2,.1))hit.push([x,z])}
   if(hit.length*s.L/n>.6)tell('in the road',s,...hit[hit.length>>1])}
  // on the pavement: along the street within a metre of the kerb. Askew: it runs with its street, but comes nearer to the kerb
  // or falls back from it by more than a metre, on ground where the street itself goes straight on
  const askew=new Map(),tracks=(x,z)=>(CITY.railFences||[]).some(([,l])=>l.some((q,i)=>{if(!i)return false;const p=l[i-1],u=q[0]-p[0],v=q[1]-p[1],t=Math.max(0,Math.min(1,((x-p[0])*u+(z-p[1])*v)/(u*u+v*v||1)));return Math.hypot(p[0]+u*t-x,p[1]+v*t-z)<1.2})) // a railway fence follows the tracks
  for(const s of bars){if(size.get(s.g)<4||s.L<1.2||PLACED.some(k=>k.test(s.from))||CITY.siteFence?.((s.x+s.u)/2,(s.z+s.v)/2,1.2)||tracks((s.x+s.u)/2,(s.z+s.v)/2))continue
   const at=t=>roadAt(s.x+(s.u-s.x)*t,s.z+(s.v-s.z)*t),[a,b,c]=[at(0),at(.5),at(1)],lean=(c[0]-a[0])/s.L;if(Math.max(a[0],c[0])>9||!a[1]||!c[1]||a[1].id!==c[1].id||b[1]?.id!==a[1].id)continue
   if(Math.abs(lean)<.35&&Math.min(a[0],b[0],c[0])>-.5&&Math.max(a[0],b[0],c[0])<KERB&&s.L>2)tell('on the pavement',s,(s.x+s.u)/2,(s.z+s.v)/2,+b[0].toFixed(2))
   if(Math.abs(lean)<.05||Math.abs(lean)>.21||Math.abs(b[0]-(a[0]+c[0])/2)>.3)continue
   const way=Math.sign(lean*((s.u-s.x)*(a[1].u-a[1].X)+(s.v-s.z)*(a[1].v-a[1].Z))),k=s.g+' '+a[1].id+' '+way+' '+Math.round(s.n?.[0]*2)+' '+Math.round(s.n?.[1]*2),q=askew.get(k)||{all:0,s,lean:0};q.all+=Math.abs(c[0]-a[0]);if(Math.abs(lean)>q.lean){q.lean=Math.abs(lean);q.s=s}askew.set(k,q)}
  for(const {all,s,lean} of askew.values())if(all>1.5)tell('askew',s,(s.x+s.u)/2,(s.z+s.v)/2,Math.round(Math.asin(lean)*180/Math.PI)+' degrees, '+all.toFixed(1)+' m')
  // hanging or sunk: along the foot of each piece whose heights are its own
  const tops=new Map();for(const q of W.tops){const xs=q.map(p=>p[0]),zs=q.map(p=>p[1]);if(Math.max(...xs)-Math.min(...xs)>60||Math.max(...zs)-Math.min(...zs)>60)continue
   for(let i=floor(Math.min(...xs)/CELL);i<=floor(Math.max(...xs)/CELL);i++)for(let j=floor(Math.min(...zs)/CELL);j<=floor(Math.max(...zs)/CELL);j++){const k=name(i,j);if(!tops.has(k))tops.set(k,[]);tops.get(k).push(q)}}
  const floorAt=(x,z,y)=>(tops.get(name(floor(x/CELL),floor(z/CELL)))||[]).some(q=>Math.max(...q.map(p=>p[2]))>y-.25&&Math.min(...q.map(p=>p[2]))<y+.3&&inside(x,z,q))
  for(const s of list){if(s.solid||s.low!==undefined||s.house||s.tall||s.L<1||!s.leaf&&!(s.bar&&size.get(s.g)>=2.4)||!mine(s)||home((s.x+s.u)/2,(s.z+s.v)/2)||LEAVE.some(k=>k.test(s.from)))continue
   const n=Math.max(2,Math.ceil(s.L/.5));let hang=0,deep=0,sunk=0,worst=null
   for(let i=0;i<=n;i++){const t=Math.max(.03,Math.min(.97,i/n)),x=s.x+(s.u-s.x)*t,z=s.z+(s.v-s.z)*t,g=gnd(x,z),y0=s.a0+(s.b0-s.a0)*t,y1=s.a1+(s.b1-s.a1)*t
    if(y0-g>.14&&!floorAt(x-s.n[0]*.03,z-s.n[1]*.03,y0)&&!round(x,z,.6).some(o=>{if(o===s||o.solid)return false;const k=reach(o,x,z)[1],l=o.la+(o.lb-o.la)*k,h=o.ha+(o.hb-o.ha)*k;return l<.14&&h>y0-g-.15})){hang+=s.L/n;if(y0-g>deep){deep=y0-g;worst=[x,z]}}
    if(y1-g<.2&&!s.leaf)sunk+=s.L/n;}
   if(s.g===undefined){s.g=++groups;size.set(s.g,s.L)}
   if(hang>.5&&deep<1.6&&Math.min(s.la,s.lb)<.9)tell('hangs',s,...worst,+deep.toFixed(2))
   else if(sunk>.5&&sunk<s.L*.9)tell('sinks',s,(s.x+s.u)/2,(s.z+s.v)/2)}
  // a run with nothing but open ends is a stray piece
  const by=new Map();for(const f of faults)if(f.kind==='open end'){if(!by.has(f.g))by.set(f.g,[]);by.get(f.g).push(f)}
  for(const [g,l] of by)if(l.length>1&&size.get(g)<40&&!passed.some(p=>p.g===g))for(const f of l)f.kind='stray piece'
  // the places that ought to have a fence: how much of the edge of each has one, or a building, within reach
  const sites=(CITY.sites||[]).map(([,name,lines,,edge])=>{let has=0,all=0;edge.forEach((a,i)=>{const b=edge[(i+1)%edge.length],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/4))
   for(let k=0;k<n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;if(at[4]?Math.hypot(x-at[0],z-at[1])>at[4]:x<at[0]-at[2]||x>=at[0]+at[2]||z<at[1]-at[3]||z>=at[1]+at[3])continue
    all++;if(home(x,z)||round(x,z,10).some(s=>s.house||s.tall||s.leaf||barrier(s)))has++}});return [has,all,name,...lines[0][0]]})
  return {faults,passed,sites,runs:new Set(bars.filter(s=>size.get(s.g)>=2.4).map(s=>s.g)).size}}}

module.exports={watch,prepare}
if(require.main===module)(async()=>{
 const spot=at&&[at[0],at[1],at[2]||80,at[2]||80,at[2]||80],index=path.resolve(__dirname,'../index.html'),MARK='function panel('
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']})
 const errors=[],out={faults:[],passed:[],runs:0},places=[],text=fs.readFileSync(index,'utf8');if(!text.includes('\n'+MARK))throw Error('index.html no longer has "'+MARK+'"')
 const leave=[...LEAVE.map(([k])=>k),...[index,...fs.readdirSync(path.join(__dirname,'../city')).filter(f=>f.endsWith('.js')).map(f=>path.join(__dirname,'../city',f))].flatMap(f=>fs.readFileSync(f,'utf8').split('\n').flatMap((l,i)=>LINES.some(([k])=>l.includes(k))?[path.basename(f).replace('.','\\.')+`:${i+1}$`]:[]))]
 const open_=async()=>{
  const page=await browser.newPage({viewport:{width:64,height:48}});page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(0)
  await page.addInitScript(`window.watchFences=${watch}`)
  await page.addInitScript(()=>{localStorage.setItem('cape-drive-graphics','low');window.requestAnimationFrame=()=>1;window.looking=true}) // nothing is drawn
  await page.route('**/index.html',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:text.replace('\n'+MARK,'\nwatchFences();'+MARK)}))
  await page.goto('file://'+index,{waitUntil:'load',timeout:180000});await page.evaluate(prepare);return page}
 // a square kilometre at a time, or the memory of the page does not hold it
 let fields=spot&&[spot],squares=[]
 await Promise.all(Array.from({length:spot?1:WORKERS},async()=>{
  const page=await open_();squares=await page.evaluate(at=>load(at),spot)
  fields??=[...new Set([...squares,[0,-1],[1,-1],[2,-2],[3,-2],[0,0],[1,0]].map(([i,j])=>Math.floor(i/2)+','+Math.floor(j/2)))].map(k=>k.split(',').map(v=>(+v+.5)*1000)).map(([x,z])=>[x,z,500,500,0])
  for(let f;f=fields.shift();){const t=Date.now();await page.evaluate(at=>build(at),f);const o=await page.evaluate(([at,e,l,p,k])=>judge(at,e,l,p,k),[f,ENTRANCE,leave,PLACED,KERB]);out.faults.push(...o.faults.filter(f=>!SPOTS.some(q=>Math.hypot(f.x-q[0],f.z-q[1])<q[2])));out.passed.push(...o.passed);out.runs+=o.runs;o.sites.forEach(([has,all,...of],i)=>{places[i]??=[0,0,...of];places[i][0]+=has;places[i][1]+=all})
   if(process.env.TIMES)console.error(f[0],f[1],Date.now()-t,o.faults.length)}}))
 for(const [has,all,name,x,z] of places)if(all>8&&has<all*FENCED)out.faults.push({kind:'no fence round',x,z,run:(all-has)*4,from:(name||'a place without a name')+', fence missing on so many metres of its edge'})
 if(json)console.log(JSON.stringify(out))
 else{
  const kinds={};for(const f of out.faults)kinds[f.kind]=(kinds[f.kind]||0)+1
  for(const f of [...out.faults,...all?out.passed:[]].sort((a,b)=>a.from<b.from?-1:1))console.log(`${f.kind} at x ${f.x}, z ${f.z}${f.kind==='hangs'?`, ${f.more} m above the ground`:''}, run of ${f.run} m: ${f.from}`)
  console.log(`${squares.length} squares, ${out.runs} runs of fence, wall, railing or hedge, ${out.faults.length?Object.entries(kinds).map(([k,n])=>n+' '+k).join(', '):'all of them finished'}`)}
 for(const e of errors)console.log('page error:',e)
 await browser.close();process.exit(out.faults.length||errors.length?1:0)})()
