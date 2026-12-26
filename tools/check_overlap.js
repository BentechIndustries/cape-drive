// Finds walls and roofs drawn twice in the same place. The graphics card can't tell which of the two is in front, so
// they flicker as you move.
//
//   node tools/check_overlap.js                 every building on the map, a minute or two
//   node tools/check_overlap.js 3700,200        only the 500 m square this spot is in, in game metres; more spots can follow
//
// Needs Playwright with Chromium. It builds every building again, close-up parts included, and compares the pieces that
// lie in one plane, 4 mm apart at most, and face the same way. Pieces that look the same don't count, nor do places
// that nobody can see because they are inside something or under the ground. It names the lines of code that drew the
// two. It ends with exit code 1 if any overlap is larger than LIMIT, in square metres.
const {open_,chromium,LAUNCH}=require('./check_solid.js')
const LIMIT=4,WORKERS=+process.env.WORKERS||2,at=process.argv.slice(2).map(q=>q.split(',').map(v=>Math.floor(v/500)).join())

// ---- runs in the page
function prepare(){
 const GAP=.004,LEAST=.1,CELL=20,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],helpers=/^(quad|panel|block|slab|strip|lid|parapetRing|window)\b/
 let made=[];const real=quad
 const where=()=>new Error().stack.split('\n').slice(3).map(l=>[/at (?:\w+\.)?([\w$]+) \(/.exec(l)?.[1]||'',/([\w.-]+:\d+):\d+\)?$/.exec(l)?.[1]||'']).filter(q=>q[1]&&!helpers.test(q[0])).slice(0,2).map(q=>q.join(' ').trim()).join(' < ')
 window.quad=function(s,q,n,col,uv,win,kind){if(Array.isArray(s.p))made.push({q:q.map(v=>[...v]),n:[...n],type:kind[0],col:col.getHex(),from:where()});return real(s,q,n,col,uv,win,kind)}
 // every square's table, as the game gets it
 const tables=[],tile=CITY.tile;CITY.tile=(area,i,j,data)=>{tile(area,i,j,data);tables.push([area,i,j,data])}
 window.fetchAll=async()=>{
  Error.stackTraceLimit=12
  for(let a of CITY.areas)await Promise.all(a.tiles.map(([i,j])=>new Promise(ok=>{let s=document.createElement('script');s.src=`city/${a.name}/${i}_${j}.js`;s.onload=s.onerror=()=>{s.remove();ok()};document.head.append(s)})))
  let own=new Map();for(let b of B){let [x,z]=b[2][0],k=Math.floor(x/500)+','+Math.floor(z/500);own.has(k)?own.get(k).push(b):own.set(k,[b])}
  for(let [k,B] of own)tables.push(['Sea Point',...k.split(',').map(Number),{B}])
  // the game may have loaded one of these squares by itself at the same time
  let once=new Map(tables.map(t=>[t.slice(0,3).join(),t]));tables.splice(0,tables.length,...once.values())
  tables.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]||a[2]-b[2]) // both pages have to agree on the order
  return tables.map(([area,i,j])=>[area,i,j])}
 const clip=(P,A,B)=>{let out=[],s=p=>(B[0]-A[0])*(p[1]-A[1])-(B[1]-A[1])*(p[0]-A[0]);P.forEach((a,i)=>{let b=P[(i+1)%P.length],u=s(a),v=s(b);if(u>=0)out.push(a);if(u*v<0){let t=u/(u-v);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}});return out}
 const size=p=>{let s=0;p.forEach((a,i)=>{let b=p[(i+1)%p.length];s+=a[0]*b[1]-b[0]*a[1]});return s/2},flat=(e,u,w)=>{let p=e.q.map(v=>[dot(v,u),dot(v,w)]);return size(p)<0?p.reverse():p}
 function overlaps(){
  let cells=new Map(),pairs=[],seen=new Set()
  made.forEach((e,id)=>{e.id=id;e.d=dot(e.n,e.q[0]);let l=hypot(e.n[0],e.n[2]);e.u=l>.1?[e.n[2]/l,0,-e.n[0]/l]:[1,0,0];e.w=[e.n[1]*e.u[2]-e.n[2]*e.u[1],e.n[2]*e.u[0]-e.n[0]*e.u[2],e.n[0]*e.u[1]-e.n[1]*e.u[0]]
   let X=e.q.map(v=>v[0]),Z=e.q.map(v=>v[2]);for(let i=Math.floor(Math.min(...X)/CELL);i<=Math.floor(Math.max(...X)/CELL);i++)for(let j=Math.floor(Math.min(...Z)/CELL);j<=Math.floor(Math.max(...Z)/CELL);j++){let k=i+','+j;cells.has(k)?cells.get(k).push(e):cells.set(k,[e])}})
  // A wall right behind the point that faces the other way has the point inside it: the back of a ledge.
  // Going out from a point, whatever is left without having been entered was around the point, so nobody sees it. A
  // window or a sign stuck to a wall counts as one with it
  const inside_=(p,n)=>{let far=Math.abs(n[1])>.99?0:60,done=new Set(),hits=[]
   for(let t=0;t<=far;t+=CELL/2)for(let e of cells.get(Math.floor((p[0]+n[0]*t)/CELL)+','+Math.floor((p[2]+n[2]*t)/CELL))||[]){
    if(done.has(e))continue;done.add(e);let c=dot(e.n,n);if(Math.abs(c)<.05)continue
    let k=(e.d-dot(e.n,p))/c,behind=c<-.99&&k<-.02&&k>-.04;if(k<.001&&!behind)continue
    let o=[p[0]+n[0]*k,p[1]+n[1]*k,p[2]+n[2]*k],P=flat(e,e.u,e.w),m=[dot(o,e.u),dot(o,e.w)];if(P.every((a,i)=>{let b=P[(i+1)%P.length];return (b[0]-a[0])*(m[1]-a[1])-(b[1]-a[1])*(m[0]-a[0])>=0})){if(behind)return true;hits.push([k-(c>0?.02:0),c>0?-1:1])}}
   let deep=0,last={};for(let [k,way] of hits.sort((a,b)=>a[0]-b[0])){let same=k-(last[way]??-9)<.25;last[way]=k;if(same)continue;deep+=way;if(deep<0)return true}
   return false}
  for(let list of cells.values()){
   let planes=new Map();for(let e of list){let k=e.n.map(v=>Math.round(v*50)).join();planes.has(k)?planes.get(k).push(e):planes.set(k,[e])}
   for(let l of planes.values()){l.sort((a,b)=>a.d-b.d);for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length&&l[j].d-l[i].d<.3;j++){
    let a=l[i],b=l[j];if(a.type===b.type&&a.col===b.col||dot(a.n,b.n)<.9999||Math.max(...b.q.map(p=>Math.abs(dot(a.n,p)-a.d)))>GAP)continue
    let id=a.id*1e7+b.id;if(seen.has(id))continue;seen.add(id)
    let P=flat(a,a.u,a.w),Q=flat(b,a.u,a.w);for(let k=0;k<Q.length&&P.length>2;k++)P=clip(P,Q[k],Q[(k+1)%Q.length])
    let area=P.length>2?size(P):0;if(area<LEAST)continue
    let m=[0,1].map(k=>P.reduce((s,p)=>s+p[k],0)/P.length),p=[0,1,2].map(k=>a.u[k]*m[0]+a.w[k]*m[1]+a.n[k]*(a.d+.03))
    if(p[1]<gnd(p[0],p[2])||inside_(p,a.n))continue
    pairs.push([[a.from,b.from].sort().join('  and  '),area,p.map(v=>+v.toFixed(1))])}}}
  return pairs}
 window.checkTable=n=>{
  let data=tables[n][3],was=[bins,plaques];made=[];bins=new Map();plaques=new T.Group()
  try{for(let b of data.B)raise(b);for(let l of data.local||[])l[3]()}finally{[bins,plaques]=was}
  blocks.length=furniture.length=lights9.length=yardPlants.length=shopfronts.length=0;batches.clear();for(let k in signQuads)signQuads[k].length=0;for(let k in lines)lines[k].length=0
  let out=overlaps(),count=data.B.length;made=[];return [count,out]}}

(async()=>{
 let b=await chromium.launch(LAUNCH),kinds=new Map(),errors=[],next=0,buildings=0
 await Promise.all(Array.from({length:WORKERS},async()=>{
  let p=await open_(b);await p.evaluate(prepare);let list=await p.evaluate(()=>fetchAll())
  for(let n;(n=next++)<list.length;){
   if(at.length&&!at.includes(list[n][1]+','+list[n][2]))continue
   let [count,out]=await p.evaluate(n=>checkTable(n),n);buildings+=count
   for(let [k,area,place] of out){let o=kinds.get(k);if(!o)kinds.set(k,o={n:0,area:0,worst:0});o.n++;o.area+=area;if(area>o.worst){o.worst=area;o.place=place}}}
  errors.push(...p.errors)}))
 let bad=0;for(let [k,o] of [...kinds].sort((a,b)=>b[1].area-a[1].area)){if(o.worst>LIMIT)bad++;console.log(`${o.worst>LIMIT?'TOO MUCH':'small   '} ${o.n} times, ${o.area.toFixed(1)} m2, the largest ${o.worst.toFixed(1)} m2 at x ${o.place[0]}, z ${o.place[2]}, height ${o.place[1]}: ${k}`)}
 for(let e of errors)console.log('page error:',e)
 console.log(`${buildings} buildings, ${bad?bad+' kinds of overlap to fix':'nothing that would flicker'}`)
 await b.close();process.exit(bad||errors.length?1:0)})()
