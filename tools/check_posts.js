// Finds lampposts, street signs, traffic lights, stop signs and telephone poles that stand in a building or go through a
// balcony, a canopy, a porch or a roof. The arm of a lamp and the board of a sign count too. It also finds posts that
// stand side by side: any two within 1.4 m, and two lamps within 8 m.
//
//   node tools/check_posts.js                 the whole map, about three minutes
//   node tools/check_posts.js 3700,200        only the 500 m square this spot is in, in game metres; more spots can follow
//   node tools/check_posts.js --move          looks for the nearest free place along the same kerb as well, and writes it
//                                             into the tables in city/. Look at the change, and run the check again
//
// Needs Playwright with Chromium. It builds every building again, close-up parts included, and holds the pieces against
// all posts of the map tables where the game puts them. Lamps that a street modelled by hand draws itself are not looked
// at. It ends with exit code 1 if anything is in the way of another.
const {open_,chromium,LAUNCH}=require('./check_solid.js'),fs=require('fs'),path=require('path')
const WORKERS=+process.env.WORKERS||2,args=process.argv.slice(2),move=args.includes('--move')
const at=args.filter(q=>/^-?[\d.]+,-?[\d.]+$/.test(q)).map(q=>q.split(',').map(v=>Math.floor(v/500)).join())

// ---- runs in the page
function prepare(){
 const CELL=6,tables=[],tile=CITY.tile,helpers=/^(quad|panel|block|slab|strip|lid|face|part|parapetRing|window)\b/
 let made=[];const real=quad
 const where=()=>new Error().stack.split('\n').slice(3).map(l=>[/at (?:\w+\.)?([\w$]+) \(/.exec(l)?.[1]||'',/([\w.-]+:\d+):\d+\)?$/.exec(l)?.[1]||'']).filter(q=>q[1]&&!helpers.test(q[0])).slice(0,2).map(q=>q.join(' ').trim()).join(' < ')
 window.quad=function(s,q,n,col,uv,win,kind){if(Array.isArray(s.p))made.push([q.map(v=>[...v]),where()]);return real(s,q,n,col,uv,win,kind)}
 CITY.tile=(area,i,j,data)=>{tile(area,i,j,data);tables.push([area,i,j,data])}
 const posts=[],grid=new Map(),name=(i,j)=>i*100003+j
 function add(kind,x,z,h,arm=0,r=0){
  let o={kind,x,z,h,arm,r};posts.push(o);o.lines=linesOf(o,x,z)
  let R=Math.max(.2,Math.abs(arm));for(let i=Math.floor((x-R)/CELL);i<=Math.floor((x+R)/CELL);i++)for(let j=Math.floor((z-R)/CELL);j<=Math.floor((z+R)/CELL);j++){let k=name(i,j);grid.has(k)?grid.get(k).push(o):grid.set(k,[o])}}
 // the post, its arm to one side or its board to both, and a short cross at the height of a person, for a wall it stands in
 function linesOf({h,arm,r},x,z){
  let y=gnd(x,z),s=sin(r),c=cos(r),out=[[[x,y+.35,z],[x,y+h,z]]]
  if(arm>0)out.push([[x,y+h,z],[x+(arm+.15)*s,y+h+.1,z+(arm+.15)*c]])
  if(arm<0)out.push([[x+arm*s,y+2.5,z+arm*c],[x-arm*s,y+2.5,z-arm*c]])
  for(let [a,b] of [[.1,0],[0,.1]])out.push([[x-a,y+1.5,z-b],[x+a,y+1.5,z+b]])
  return out}
 window.fetchAll=async()=>{
  Error.stackTraceLimit=12
  for(let a of CITY.areas)await Promise.all(a.tiles.map(([i,j])=>new Promise(ok=>{let s=document.createElement('script');s.src=`city/${a.name}/${i}_${j}.js`;s.onload=s.onerror=()=>{s.remove();ok()};document.head.append(s)})))
  let own=new Map();for(let b of B){let [x,z]=b[2][0],k=Math.floor(x/500)+','+Math.floor(z/500);own.has(k)?own.get(k).push(b):own.set(k,[b])}
  for(let [k,B] of own)tables.push(['Sea Point',...k.split(',').map(Number),{B}])
  let once=new Map(tables.map(t=>[t.slice(0,3).join(),t]));tables.splice(0,tables.length,...once.values())
  tables.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]||a[2]-b[2]) // both pages have to agree on the order
  let lamp=(x,z,r,h=7.2,reach=1.5,both)=>{if(!fitsUnder(x,z,h+.3)||!fitsUnder(x+reach*sin(r),z+reach*cos(r),h+.3))return;add('lamp',x,z,h,reach,r);if(both)add('lamp',x,z,h,reach,r+PI)}
  for(let {lamps=[],signs=[],signals=[],stops=[],homes=[]} of tables.map(t=>t[3])){
   for(let l of lamps)lamp(...l)
   for(let [x,z,r] of signs)if(fitsUnder(x,z,2.7))add('street sign',x,z,2.6,-.72,r)
   for(let [x,z] of signals)if(fitsUnder(x,z,4))add('traffic light',x,z,3.9)
   for(let q of stops)add('stop sign',...CITY.stopPost(q[2]),2.55)
   for(let b of homes||[])for(let [x,z,h,,lit] of b.poles||[])if(!posts.some(o=>o.kind==='pole'&&o.x===x&&o.z===z)){add('pole',x,z,h);posts.at(-1).lamp=!!lit}}
  for(let [x,z,r] of CITY.older.lamps)lamp(x,z,r,8.4,1.86);for(let [x,z,r] of CITY.older.signs)add('street sign',x,z,2.6,-.72,r)
  return tables.map(([area,i,j])=>[area,i,j])}
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 const meets=(P,Q,a,b,c)=>{ // where the line from P to Q goes through a triangle, from 0 to 1
  let D=sub(Q,P),e=sub(b,a),f=sub(c,a),h=cross(D,f),k=dot(e,h);if(Math.abs(k)<1e-9)return null
  let s=sub(P,a),u=dot(s,h)/k,q=cross(s,e),v=dot(D,q)/k,t=dot(f,q)/k;return u>=0&&v>=0&&u+v<=1&&t>=0&&t<=1?t:null}
 const through=(lines,{q})=>{for(let [P,Q] of lines){let t=meets(P,Q,q[0],q[1],q[2]);if(t===null&&q[3])t=meets(P,Q,q[0],q[2],q[3]);if(t!==null)return P[1]+(Q[1]-P[1])*t}return null}
 // every piece of one square: the walls and slabs, and the boxes that are not only sticks
 function build(data){
  let was=[bins,plaques],out=[];made=[];bins=new Map();plaques=new T.Group();lights9.length=0;batches.clear()
  try{for(let b of data.B)raise(b);for(let l of data.local||[])l[3]()}finally{[bins,plaques]=was}
  for(let [q,from] of made)if(q.length>2)out.push({q,from});made=[] // a face with two corners is only a line
  let M=new T.Matrix4(),v=new T.Vector3()
  for(let [g,l] of batches)if(g.type==='BoxGeometry')for(let e of l){let m=e[0].elements,s=[0,4,8].map(k=>hypot(m[k],m[k+1],m[k+2])).sort((a,b)=>b-a);if(s[1]<.4)continue
   let c=[];for(let i=0;i<8;i++){v.set(i&1?.5:-.5,i&2?.5:-.5,i&4?.5:-.5).applyMatrix4(e[0]);c.push([v.x,v.y,v.z])}
   for(let f of [[0,1,3,2],[4,5,7,6],[0,1,5,4],[2,3,7,6],[0,2,6,4],[1,3,7,5]])out.push({q:f.map(i=>c[i]),from:'a box of '+s.map(v=>v.toFixed(1)).join(' x ')+' m'})}
  blocks.length=furniture.length=lights9.length=yardPlants.length=shopfronts.length=0;batches.clear();for(let k in signQuads)signQuads[k].length=0;for(let k in lines)lines[k].length=0
  for(let e of out){let X=e.q.map(p=>p[0]),Z=e.q.map(p=>p[2]);e.box=[Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z)]}
  return out}
 const built=(x,z)=>{let h=houseAt(x,z);return h&&!h.o.open} // a deck or a square can have lamps on it
 window.checkTable=(n,move)=>{
  let pieces=build(tables[n][3]),hits=new Map()
  for(let e of pieces){let [x0,z0,x1,z1]=e.box;if((x1-x0)*(z1-z0)>4e5)continue
   for(let i=Math.floor(x0/CELL);i<=Math.floor(x1/CELL);i++)for(let j=Math.floor(z0/CELL);j<=Math.floor(z1/CELL);j++)for(let o of grid.get(name(i,j))||[]){
    if(hits.has(o))continue;let y=through(o.lines,e);if(y!==null)hits.set(o,{kind:o.kind,x:o.x,z:o.z,high:y-gnd(o.x,o.z),from:e.from})}}
  for(let o of posts)if(built(o.x,o.z)&&!hits.has(o)&&Math.floor(o.x/500)===tables[n][1]&&Math.floor(o.z/500)===tables[n][2])hits.set(o,{kind:o.kind,x:o.x,z:o.z,high:0,from:'inside the outline of a building'})
  if(move)for(let [o,hit] of hits){
   // along the kerb it stands at, or out to it from a place in the middle of the pavement
   let [d,s]=roadAt(o.x,o.z);if(!s)continue
   let near=pieces.filter(({box:[x0,z0,x1,z1]})=>x0<o.x+14&&x1>o.x-14&&z0<o.z+14&&z1>o.z-14),want=o.kind==='street sign'?1:.65
   let free=(x,z,room)=>{let l=roadAt(x,z)[0],lines=linesOf(o,x,z);for(let [a,b] of [[room,0],[-room,0],[0,room],[0,-room]])lines.push(lines[0].map(p=>[p[0]+a,p[1],p[2]+b]))
    return Math.abs(l-Math.min(d,want))<.3&&!built(x,z)&&!posts.some(p=>p!==o&&hypot(p.x-x,p.z-z)<1.6)&&!near.some(e=>through(lines,e)!==null)}
   let u=sin(s.r),v=cos(s.r),line=(o.x-s.X)*u+(o.z-s.Z)*v,off=((o.x-s.X)*v-(o.z-s.Z)*u<0?-1:1)*(s.w/2+Math.min(d,want))
   for(let room of [.4,.15])for(let t=0;t<=9&&!hit.to;t+=.5)for(let k of t?[1,-1]:[1]){let l=line+k*t,x=s.X+l*u+off*v,z=s.Z+l*v-off*u;if(free(x,z,room)){hit.to=[x,z];break}}}
  return [tables[n][3].B.length,[...hits.values()]]}
 window.countPosts=()=>posts.length
 window.sideBySide=()=>{ // a lamp with two arms is in the list twice
  let out=[],lit=o=>o.kind==='lamp'||o.lamp,R=8;for(let o of posts)for(let i=Math.floor((o.x-R)/CELL);i<=Math.floor((o.x+R)/CELL);i++)for(let j=Math.floor((o.z-R)/CELL);j<=Math.floor((o.z+R)/CELL);j++)for(let q of grid.get(name(i,j))||[]){
   let d=hypot(o.x-q.x,o.z-q.z);if(o.x<q.x||o.x===q.x&&o.z<=q.z||d<.05||d>(lit(o)&&lit(q)?7.9:1.4))continue
   let line=[o.kind,q.kind,o.x,o.z,d];if(!out.some(l=>l[2]===o.x&&l[3]===o.z&&l[4]===d))out.push(line)}
  return out}}

(async()=>{
 let b=await chromium.launch(LAUNCH),found=new Map(),errors=[],next=0,buildings=0,posts=0,beside=[]
 await Promise.all(Array.from({length:WORKERS},async()=>{
  let p=await open_(b);await p.evaluate(prepare);let list=await p.evaluate(()=>fetchAll());posts=await p.evaluate(()=>countPosts());beside=await p.evaluate(()=>sideBySide())
  for(let n;(n=next++)<list.length;){
   if(at.length&&!at.includes(list[n][1]+','+list[n][2]))continue
   let [count,hits]=await p.evaluate(([n,m])=>checkTable(n,m),[n,move]);buildings+=count
   for(let h of hits){let k=[h.kind,h.x,h.z].join();if(!found.has(k)||!h.to)found.set(k,h)}} // free in one square and not in the next is not free
  errors.push(...p.errors)}))
 let one=v=>Math.round(v*10)/10
 for(let h of found.values())console.log(`${h.kind} at x ${one(h.x)}, z ${one(h.z)}, ${h.high.toFixed(1)} m above its foot: ${h.from}${move?h.to?', moves to x '+one(h.to[0])+', z '+one(h.to[1]):', no free place near it':''}`)
 for(let [a,b,x,z,d] of beside)console.log(`${a} and ${b} side by side at x ${one(x)}, z ${one(z)}, ${d.toFixed(1)} m apart`)
 for(let e of errors)console.log('page error:',e)
 console.log(`${posts} posts, ${buildings} buildings, ${found.size||'none'} in the way of another, ${beside.length||'no'} pairs side by side`)
 if(move)rewrite([...found.values()].filter(h=>h.to))
 await b.close();process.exit(found.size||beside.length||errors.length?1:0)})()

// The rows of the tables start with x and z. A telephone pole is in several of them, and as the end of the wires to it as well.
function rewrite(moves){
 const city=path.join(__dirname,'../city'),left=new Set(moves),num=v=>String(v).replace(/[.-]/g,'\\$&')+'(?:\\.0)?'
 for(const area of fs.readdirSync(city)){if(!fs.statSync(path.join(city,area)).isDirectory())continue
  for(const name of fs.readdirSync(path.join(city,area))){
   if(!/^-?\d+_-?\d+\.js$/.test(name))continue
   const [i,j]=name.slice(0,-3).split('_').map(v=>v*500),near=moves.filter(m=>m.x>i-100&&m.x<i+600&&m.z>j-100&&m.z<j+600);if(!near.length)continue
   const file=path.join(city,area,name),was=fs.readFileSync(file,'utf8');let text=was
   for(const m of near)text=text.replace(new RegExp(`\\[${num(m.x)},${num(m.z)}(?=,)`,'g'),()=>{left.delete(m);return '['+m.to.map(v=>v.toFixed(m.kind==='pole'?2:1)).join(',')})
   if(text!==was)fs.writeFileSync(file,text)}}
 for(const m of left)console.log(`not in the tables: ${m.kind} at x ${m.x.toFixed(1)}, z ${m.z.toFixed(1)}. Code puts it there, or CITY.spread has moved it`)}
