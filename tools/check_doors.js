// Finds front doors and garage doors that touch a window, signs and building names that touch a door or a window or are
// cut by something built on the wall, and canopies over a door that touch a window or run into a balcony.
//
//   node tools/check_doors.js                 every building on the map, a minute or two
//   node tools/check_doors.js 3700,200        only the 500 m square this spot is in, in game metres; more spots can follow
//   DOORS=1 node tools/check_doors.js ...     lists every place, not only the largest of each kind
//
// Needs Playwright with Chromium. It builds every building again and works out where the facade shader paints the windows
// of each wall, surround and sill included. Every door within REACH metres in front of such a wall is held against them,
// and so is every sign. It ends with exit code 1 if anything touches. Shop doors are part of the shop window and don't count.
const {open_,chromium,LAUNCH}=require('./check_solid.js')
const WORKERS=+process.env.WORKERS||2,at=process.argv.slice(2).map(q=>q.split(',').map(v=>Math.floor(v/500)).join())

// ---- runs in the page
function prepare(){
 const REACH=.35,LEAST=.02,CELL=12,DOORS=[6,7,24]
 let walls=[],doors=[],signs=[],blocks_=[],inside_=false;const real=panel,realBlock=block,realSign=shopSign
 const where=()=>new Error().stack.split('\n').slice(3).map(l=>[/at (?:\w+\.)?([\w$]+) \(/.exec(l)?.[1]||'',/([\w.-]+:\d+):\d+\)?$/.exec(l)?.[1]||'']).filter(q=>q[1]&&!/^(quad|panel|block|slab|window\.\w+)\b/.test(q[0])).slice(0,2).map(q=>q.join(' ').trim()).join(' < ')
 window.panel=function(s,x,z,y0,y1,w,nx,nz,col,win,kind,fh=3,u0=0,full=w,base=y0){
  let o={x,z,y0,y1,w,nx,nz,win,type:kind[0],seed:kind[1],fh,u0,full,base}
  if(o.type>=1&&o.type<=4)walls.push(o);else if(DOORS.includes(o.type)&&w>.5&&w<6.5&&y1-y0>1.2&&y1-y0<4.5)doors.push({...o,from:where()})
  return real(s,x,z,y0,y1,w,nx,nz,col,win,kind,fh,u0,full,base)}
 window.block=function(s,x,z,y0,h,w,d,nx,nz,...rest){blocks_.push({x,z,y0,y1:y0+h,w,d,nx,nz,from:where()});return realBlock(s,x,z,y0,h,w,d,nx,nz,...rest)}
 // inside_: the shops of a tower are hidden in the block that it stands on
 window.shopSign=function(x,y,z,w,h,nx,nz,k){if(!inside_)signs.push({x,z,y0:y-h/2,y1:y+h/2,w,nx,nz,from:where()});return realSign(x,y,z,w,h,nx,nz,k)}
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
  // the game forgets squares far from the player, and a house is built differently where it doesn't know its neighbours
  for(let [,i,j,near] of tables)if(Math.abs(i-tables[n][1])<2&&Math.abs(j-tables[n][2])<2)for(let b of near.B)if(!houseCells.at(...b[2][0]).some(h=>h.o===b))addHouse(b[2],b)
  let data=tables[n][3],was=[bins,plaques],out=[];walls=[];doors=[];signs=[];blocks_=[];bins=new Map();plaques=new T.Group()
  try{for(let b of data.B){inside_=!!b.podium;raise(b)}inside_=false;for(let l of data.local||[])l[3]()}finally{[bins,plaques]=was}
  blocks.length=furniture.length=lights9.length=yardPlants.length=shopfronts.length=0;batches.clear();for(let k in signQuads)signQuads[k].length=0;for(let k in lines)lines[k].length=0
  for(let o of plaques.children){ // names on walls and hand-made signs; label: the size of the lettering on a clear board
   let g=o.geometry?.parameters;if(o.geometry?.type!=='PlaneGeometry'||o.rotation.x||o.userData.solid===false&&!o.userData.own)continue
   let [w,h]=o.userData.label||[g.width,g.height],{x,y,z}=o.position,r=o.rotation.y
   signs.push({x,z,y0:y-h/2,y1:y+h/2,w,nx:Math.sin(r),nz:Math.cos(r),name:!!o.userData.label,from:o.userData.label?'building name':'sign of its own'})}
  let key=(x,z)=>Math.floor(x/CELL)+','+Math.floor(z/CELL)
  // o seen from in front of q: [how far along, how far out]
  let from=(q,o)=>{let u=o.x-q.x,v=o.z-q.z;return [u*q.nz-v*q.nx,u*q.nx+v*q.nz]}
  let sorted=list=>{let cells=new Map();for(let o of list)for(let k of new Set(Array.from({length:Math.ceil(o.w/4)+1},(_,i)=>{let a=(i/Math.ceil(o.w/4)-.5)*o.w;return key(o.x+a*o.nz,o.z-a*o.nx)})))cells.has(k)?cells.get(k).push(o):cells.set(k,[o]);return cells}
  let near=(cells,d)=>{let out=new Set();for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let o of cells.get(key(d.x+i*CELL,d.z+j*CELL))||[])if(o!==d)out.add(o);return out}
  let shared=(a,w,y0,y1,q)=>Math.max(0,Math.min(q[1],a+w/2)-Math.max(q[0],a-w/2))*Math.max(0,Math.min(q[3],y1)-Math.max(q[2],y0))
  let W=sorted(walls),D=sorted(doors),K=sorted(blocks_)
  let onWindows=(d,back=0)=>{let area=0,cut=''
   for(let o of near(W,d)){let [a,far]=from(o,d);far-=back;if(o.nx*d.nx+o.nz*d.nz<.99||far<-.01||far>REACH)continue
    for(let q of windows(o,a-d.w/2,a+d.w/2))area+=shared(a,d.w,d.y0,d.y1,q)}
   return area}
  let add=(d,what,area)=>{if(area>LEAST)out.push([what+' < '+d.from,area,[d.x,d.y0,d.z].map(v=>+v.toFixed(1))])}
  let onDoors=d=>{let area=0;for(let o of near(D,d)){let [a,far]=from(o,d);if(o.nx*d.nx+o.nz*d.nz>.99&&far>-.05&&far<REACH)area+=shared(a,d.w,d.y0,d.y1,[-o.w/2,o.w/2,o.y0,o.y1])}return area}
  for(let d of doors)add(d,'door on a window',onWindows(d))
  for(let d of signs){
   add(d,'sign on a door',onDoors(d));add(d,'sign on a window',onWindows(d));let area=0,cut=''
   for(let o of near(K,d)){let side=Math.abs(o.nx*d.nx+o.nz*d.nz)
    let w=side>.99?o.w:side<.01?o.d:0,deep=side>.99?o.d:o.w;if(!w)continue
    let [a,far]=from(d,o);if(Math.abs(far)<deep/2-.005){let m=shared(a,w,o.y0,o.y1,[-d.w/2,d.w/2,d.y0,d.y1]);if(m)cut=o;area+=m}}
   add(d,'sign cut by a block'+(cut&&' '+cut.from),area)}
  for(let o of doors)for(let d of near(K,o)){ // a canopy: a flat block on the wall right above a door
   let [a,far]=from(o,d);if(o.nx*d.nx+o.nz*d.nz<.99||d.d<.45||d.y1-d.y0>.3||d.w<o.w||d.w>8||Math.abs(a)>.3||Math.abs(far-d.d/2)>.2||d.y0<o.y1-.4||d.y0>o.y1+.7)continue
   add(d,'canopy on a window',onWindows(d,d.d/2));let area=0,cut=''
   for(let q of near(K,d))if(q.from!==d.from&&q.d>.9&&q.y1-q.y0<.35&&Math.abs(q.nx*d.nx+q.nz*d.nz)>.99){let [a,far]=from(d,q);if(Math.abs(far)<(q.d+d.d)/2-.05)area+=shared(a,q.w,q.y0-.03,q.y1+.03,[-d.w/2,d.w/2,d.y0,d.y1])}
   add(d,'canopy in a balcony',area)}
  let count=[data.B.length,doors.length,signs.length];walls=[];doors=[];signs=[];blocks_=[];return [...count,out]}}

(async()=>{
 let b=await chromium.launch(LAUNCH),kinds=new Map(),errors=[],next=0,buildings=0,doors=0,signs=0
 await Promise.all(Array.from({length:WORKERS},async()=>{
  let p=await open_(b);await p.evaluate(prepare);let list=await p.evaluate(()=>fetchAll())
  for(let n;(n=next++)<list.length;){
   if(at.length&&!at.includes(list[n][1]+','+list[n][2]))continue
   let [count,all,boards,out]=await p.evaluate(n=>checkTable(n),n);buildings+=count;doors+=all;signs+=boards
   for(let [k,area,place] of out){let o=kinds.get(k);if(!o)kinds.set(k,o={n:0,area:0,worst:0});o.n++;o.area+=area;if(area>o.worst){o.worst=area;o.place=place}
    if(process.env.DOORS)console.log(`${area.toFixed(2)} m2 at x ${place[0]}, z ${place[2]}: ${k}`)}}
  errors.push(...p.errors)}))
 let bad=0;for(let [k,o] of [...kinds].sort((a,b)=>b[1].n-a[1].n)){bad+=o.n;console.log(`${o.n} times, the worst covers ${o.worst.toFixed(1)} m2 at x ${o.place[0]}, z ${o.place[2]}: ${k}`)}
 for(let e of errors)console.log('page error:',e)
 console.log(`${buildings} buildings, ${doors} doors, ${signs} signs, ${bad||'nothing'} in the way of another`)
 await b.close();process.exit(bad||errors.length?1:0)})()
