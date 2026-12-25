// Finds front doors and garage doors that touch a window.
//
//   node tools/check_doors.js                 every building on the map, a minute or two
//   node tools/check_doors.js 3700,200        only the 500 m square this spot is in, in game metres; more spots can follow
//   DOORS=1 node tools/check_doors.js ...     lists every place, not only the largest of each kind
//
// Needs Playwright with Chromium. It builds every building again and works out where the facade shader paints the windows
// of each wall, surround and sill included. Every door within REACH metres in front of such a wall is held against them.
// It ends with exit code 1 if anything touches. Shop doors are part of the shop window and don't count.
const {open_,chromium,LAUNCH}=require('./check_solid.js')
const WORKERS=+process.env.WORKERS||2,at=process.argv.slice(2).map(q=>q.split(',').map(v=>Math.floor(v/500)).join())

// ---- runs in the page
function prepare(){
 const REACH=.35,LEAST=.02,CELL=12,DOORS=[6,7,24]
 let walls=[],doors=[];const real=panel
 const where=()=>new Error().stack.split('\n').slice(3).map(l=>[/at (?:\w+\.)?([\w$]+) \(/.exec(l)?.[1]||'',/([\w.-]+:\d+):\d+\)?$/.exec(l)?.[1]||'']).filter(q=>q[1]&&!/^(quad|panel|block|slab)\b/.test(q[0])).slice(0,2).map(q=>q.join(' ').trim()).join(' < ')
 window.panel=function(s,x,z,y0,y1,w,nx,nz,col,win,kind,fh=3,u0=0,full=w,base=y0){
  let o={x,z,y0,y1,w,nx,nz,win,type:kind[0],seed:kind[1],fh,u0,full,base}
  if(o.type>=1&&o.type<=4)walls.push(o);else if(DOORS.includes(o.type)&&w>.5&&w<6.5&&y1-y0>1.2&&y1-y0<4.5)doors.push({...o,from:where()})
  return real(s,x,z,y0,y1,w,nx,nz,col,win,kind,fh,u0,full,base)}
 // the windows of a wall between a0 and a1 along it, as the shader paints them: [from, to, low, high]
 const windows=(o,a0,a1)=>{
  let out=[],n=Math.max(1,Math.floor(o.full/o.win[0]+.5)),bw=o.full/n,shift=o.u0+o.w/2
  for(let i=Math.max(0,Math.floor((a0+shift)/bw)-1);i<=Math.min(n-1,Math.floor((a1+shift)/bw)+1);i++)for(let f=Math.max(0,Math.floor((o.y0-o.base)/o.fh));o.base+f*o.fh<o.y1-.01;f++){
   let half=bw*o.win[1]/2,low=o.win[2],high=o.win[3],side=0;if(o.type===4)half=Math.min(half,.56)
   if(o.type===1){let q=i*.618+o.seed*7;if(q-Math.floor(q)<.24){half=Math.min(half,.42);low=Math.max(low,1.35)}}
   if(o.type===1)side=.1;if(o.type===4)side=.17
   let mid=(i+.5)*bw-shift,y=o.base+f*o.fh,q=[Math.max(mid-half-side,-o.w/2),Math.min(mid+half+side,o.w/2),Math.max(y+low-(side?.11:0),o.y0),Math.min(y+high+(o.type===4?.24:0),o.y1)]
   if(q[1]>q[0]&&q[3]>q[2])out.push(q)}
  return out}
 const tables=[],tile=CITY.tile;CITY.tile=(area,i,j,data)=>{tile(area,i,j,data);tables.push([area,i,j,data])}
 window.fetchAll=async()=>{
  Error.stackTraceLimit=12
  for(let a of CITY.areas)await Promise.all(a.tiles.map(([i,j])=>new Promise(ok=>{let s=document.createElement('script');s.src=`city/${a.name}/${i}_${j}.js`;s.onload=s.onerror=()=>{s.remove();ok()};document.head.append(s)})))
  let own=new Map();for(let b of B){let [x,z]=b[2][0],k=Math.floor(x/500)+','+Math.floor(z/500);own.has(k)?own.get(k).push(b):own.set(k,[b])}
  for(let [k,B] of own)tables.push(['Sea Point',...k.split(',').map(Number),{B}])
  // a square the game fetched by itself in the meantime is there twice
  let once=new Map(tables.map(t=>[t.slice(0,3).join(),t]));tables.splice(0,tables.length,...once.values())
  tables.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]||a[2]-b[2]) // both pages have to agree on the order
  return tables.map(([area,i,j])=>[area,i,j])}
 window.checkTable=n=>{
  let data=tables[n][3],was=[bins,plaques],out=[];walls=[];doors=[];bins=new Map();plaques=new T.Group()
  try{for(let b of data.B)raise(b);for(let l of data.local||[])l[3]()}finally{[bins,plaques]=was}
  blocks.length=furniture.length=lights9.length=yardPlants.length=shopfronts.length=0;batches.clear();for(let k in signQuads)signQuads[k].length=0;for(let k in lines)lines[k].length=0
  let cells=new Map(),key=(x,z)=>Math.floor(x/CELL)+','+Math.floor(z/CELL)
  for(let o of walls)for(let k of new Set(Array.from({length:Math.ceil(o.w/4)+1},(_,i,)=>{let a=(i/Math.ceil(o.w/4)-.5)*o.w;return key(o.x+a*o.nz,o.z-a*o.nx)})))cells.has(k)?cells.get(k).push(o):cells.set(k,[o])
  for(let d of doors){
   let seen=new Set(),area=0
   for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let o of cells.get(key(d.x+i*CELL,d.z+j*CELL))||[]){
    if(seen.has(o))continue;seen.add(o)
    let u=d.x-o.x,v=d.z-o.z,out=u*o.nx+v*o.nz,a=u*o.nz-v*o.nx;if(o.nx*d.nx+o.nz*d.nz<.99||out<-.01||out>REACH)continue
    for(let q of windows(o,a-d.w/2,a+d.w/2))area+=Math.max(0,Math.min(q[1],a+d.w/2)-Math.max(q[0],a-d.w/2))*Math.max(0,Math.min(q[3],d.y1)-Math.max(q[2],d.y0))}
   if(area>LEAST)out.push([d.from,area,[d.x,d.y0,d.z].map(v=>+v.toFixed(1))])}
  let count=[data.B.length,doors.length];walls=[];doors=[];return [...count,out]}}

(async()=>{
 let b=await chromium.launch(LAUNCH),kinds=new Map(),errors=[],next=0,buildings=0,doors=0
 await Promise.all(Array.from({length:WORKERS},async()=>{
  let p=await open_(b);await p.evaluate(prepare);let list=await p.evaluate(()=>fetchAll())
  for(let n;(n=next++)<list.length;){
   if(at.length&&!at.includes(list[n][1]+','+list[n][2]))continue
   let [count,all,out]=await p.evaluate(n=>checkTable(n),n);buildings+=count;doors+=all
   for(let [k,area,place] of out){let o=kinds.get(k);if(!o)kinds.set(k,o={n:0,area:0,worst:0});o.n++;o.area+=area;if(area>o.worst){o.worst=area;o.place=place}
    if(process.env.DOORS)console.log(`${area.toFixed(2)} m2 at x ${place[0]}, z ${place[2]}: ${k}`)}}
  errors.push(...p.errors)}))
 let bad=0;for(let [k,o] of [...kinds].sort((a,b)=>b[1].n-a[1].n)){bad+=o.n;console.log(`${o.n} doors, the worst covers ${o.worst.toFixed(1)} m2 at x ${o.place[0]}, z ${o.place[2]}: ${k}`)}
 for(let e of errors)console.log('page error:',e)
 console.log(`${buildings} buildings, ${doors} doors, ${bad||'none'} touching a window`)
 await b.close();process.exit(bad||errors.length?1:0)})()
