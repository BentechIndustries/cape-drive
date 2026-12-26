// Finds what stops a car or a person although nothing is drawn there: the opposite of tools/check_solid.js.
//
//   node tools/check_invisible.js                     the whole map, a few minutes
//   node tools/check_invisible.js --at 6350,7130,120  only round this spot, in game metres; the last number is how far (150)
//   node tools/check_invisible.js --json              every find as a line of JSON
//
// Needs Playwright with Chromium. In each square it takes everything the car collides with, and walks along it in steps
// of half a metre. At each step something has to be drawn within NEAR metres, between ankle and head height. What is
// drawn is read from the meshes themselves, not from the code under test. Cars are left out: they come and go.
// It ends with exit code 1 if it finds anything.
const {open_,chromium,LAUNCH}=require('./check_solid.js')
const WORKERS=+process.env.WORKERS||3,args=process.argv.slice(2),json=args.includes('--json'),k=args.indexOf('--at'),at=k<0?null:args[k+1].split(',').map(Number)

// ---- runs in the page
function prepare(){
 const NEAR=.5,STEP=.5,LOW=.12,HIGH=2.1
 const edge=new Set();each(bounds,(_,__,l,r,x,z,u,v)=>edge.add([x,z,u,v].join()))
 const quay=new Set();for(let p of HARBOUR.stop)each(p,(_,__,l,r,x,z,u,v)=>quay.add([x,z,u,v].join())) // ends at water
 const m=new T.Matrix4(),one=new T.Matrix4()
 // the part of a triangle between two heights, seen from above
 const cut=(P,y,s)=>{let out=[];P.forEach((a,i)=>{let b=P[(i+1)%P.length],u=(a[1]-y)*s,v=(b[1]-y)*s;if(u>=0)out.push(a);if(u*v<0){let t=u/(u-v);out.push([a[0]+(b[0]-a[0])*t,y,a[2]+(b[2]-a[2])*t])}});return out}
 const away=(P,x,z)=>{ // how far a point is from it
  let best=1e9,side=0,all=P.length>2
  P.forEach((a,i)=>{let b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[2]-a[2],t=clamp(((x-a[0])*dx+(z-a[2])*dz)/(dx*dx+dz*dz||1),0,1),c=dx*(z-a[2])-dz*(x-a[0]);best=Math.min(best,hypot(a[0]+t*dx-x,a[2]+t*dz-z));if(side*c<0||!c)all=false;side=side||c})
  return all?0:best}
 // where the ground ends at a channel or at water can be seen as well
 const beds=new Map(),bed=(x,z)=>Math.floor(x/9)+','+Math.floor(z/9);for(let {kind,list} of CITY.courses||[])if(kind)for(let q of list){let k=bed(q.x,q.z);beds.has(k)?beds.get(k).push(q):beds.set(k,[q])}
 const channel=(x,z)=>[-9,0,9].some(a=>[-9,0,9].some(b=>beds.get(bed(x+a,z+b))?.some(q=>{let u=x-q.x,v=z-q.z,s=u*q.nx+v*q.nz;return s<q.l&&s>-q.r&&Math.abs(v*q.nx-u*q.nz)<2})))
 const brink=(x,z,g)=>gnd(x,z)<g-.4||channel(x,z)||HARBOUR.sea.some(p=>inside(x,z,p[0])&&!p.slice(1).some(h=>inside(x,z,h)))||CITY.wet(x,z)||GP.ponds.some(p=>inside(x,z,p))
 window.invisible=(x0,z0,x1,z1)=>{
  let spots=[],cells=new Map(),seen=new Set()
  for(let list of grid.values())for(let o of list){
   if(seen.has(o)||o.car||quay.has([o.x,o.z,o.u,o.v].join())||lawns.spinners.some(q=>q.x===o.x&&q.z===o.z))continue;seen.add(o) // the merry-go-round moves
   if(Math.max(o.x,o.u)<x0||Math.min(o.x,o.u)>x1||Math.max(o.z,o.v)<z0||Math.min(o.z,o.v)>z1)continue
   let l=hypot(o.u-o.x,o.v-o.z),n=Math.max(1,Math.round(l/STEP))
   for(let i=l?0:n;i<=n;i++){
    let t=i/n,x=o.x+(o.u-o.x)*t,z=o.z+(o.v-o.z)*t;if(x<x0||x>=x1||z<z0||z>=z1)continue
    let g=gnd(x,z)-(o.hi===undefined&&seaMask(x,z)?sinkAt(x,z):0),lo=Math.max(o.lo??-1e9,g+LOW),hi=Math.min(o.hi??1e9,Math.max(o.lo??-1e9,g)+HIGH);if(hi<lo)continue // under the ground, in nobody's way
    spots.push({o,x,z,reach:o.r+NEAR,lo,hi,drawn:!!houseAt(x,z)||[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>brink(x+a*1.2,z+b*1.2,g))})}}
  for(let s of spots)if(!s.drawn)for(let i=Math.floor(s.x-s.reach);i<=Math.floor(s.x+s.reach);i++)for(let j=Math.floor(s.z-s.reach);j<=Math.floor(s.z+s.reach);j++){let k=i*1e5+j;cells.has(k)?cells.get(k).push(s):cells.set(k,[s])}
  let big=new T.Box3(new T.Vector3(x0-3,-1e3,z0-3),new T.Vector3(x1+3,1e4,z1+3)),box=new T.Box3()
  const face=P=>{
   let a=Math.min(P[0][0],P[1][0],P[2][0]),b=Math.max(P[0][0],P[1][0],P[2][0]),c=Math.min(P[0][2],P[1][2],P[2][2]),d=Math.max(P[0][2],P[1][2],P[2][2])
   if(b<x0-3||a>x1+3||d<z0-3||c>z1+3)return
   let lo=Math.min(P[0][1],P[1][1],P[2][1]),hi=Math.max(P[0][1],P[1][1],P[2][1]);a=Math.max(a,x0-3);b=Math.min(b,x1+3);c=Math.max(c,z0-3);d=Math.min(d,z1+3)
   for(let i=Math.floor(a);i<=Math.floor(b);i++)for(let j=Math.floor(c);j<=Math.floor(d);j++){let l=cells.get(i*1e5+j);if(l)for(let s of l){
    if(s.drawn||hi<s.lo||lo>s.hi)continue
    let Q=cut(cut(P,s.lo,1),s.hi,-1);if(Q.length&&away(Q,s.x,s.z)<s.reach)s.drawn=true}}}
  const look=o=>{
   if(o===rig||o===onfoot.body.root||o.userData.moves||o.userData.plain)return // what is only hidden because it is far away counts
   for(let c of o.children)look(c)
   let g=o.geometry,p=g?.attributes.position?.array;if(!o.isMesh||!p||o.isSkinnedMesh)return
   if(!g.boundingBox)g.computeBoundingBox()
   let ix=g.index?.array,n=ix?ix.length:p.length/3,all=o.isInstancedMesh&&(o.userData.all||{at:o.instanceMatrix.array,n:o.count}),key=[o.material].flat()[0].customProgramCacheKey?.()||'',lift=key[0]==='L' // onLand() in index.html: the graphics card adds the height of the ground to every corner
   for(let q=0;q<(all?all.n:1);q++){
    m.copy(o.matrixWorld);if(all)m.multiply(one.fromArray(all.at,q*16));if(!box.copy(g.boundingBox).applyMatrix4(m).intersectsBox(big))continue
    let e=m.elements,at=k=>{k=(ix?ix[k]:k)*3;let x=p[k],y=p[k+1],z=p[k+2],X=e[0]*x+e[4]*y+e[8]*z+e[12],Z=e[2]*x+e[6]*y+e[10]*z+e[14];return [X,e[1]*x+e[5]*y+e[9]*z+e[13]+(lift&&X>x0-9&&X<x1+9&&Z>z0-9&&Z<z1+9?gnd(X,Z):0),Z]}
    for(let k=0;k<n;k+=3)face([at(k),at(k+1),at(k+2)])}}
  for(let o of S.children)look(o)
  // neighbouring steps of the same thing make one find
  let out=[],of=new Map()
  for(let s of spots){if(s.drawn)continue
   let l=of.get(s.o),last=l?.at(-1);if(!l)of.set(s.o,l=[])
   if(last&&hypot(last.b[0]-s.x,last.b[1]-s.z)<STEP*1.6)last.b=[s.x,s.z],last.n++;else l.push({a:[s.x,s.z],b:[s.x,s.z],n:1,r:s.o.r})}
  for(let [o,l] of of)for(let e of l){let mid=[(e.a[0]+e.b[0])/2,(e.a[1]+e.b[1])/2];out.push({kind:edge.has([o.x,o.z,o.u,o.v].join())?'edge of the map':o.tree?'tree':o.mast?'mast':o.hi!==undefined?'raised road':'solid',at:mid.map(v=>+v.toFixed(1)),from:e.a.map(v=>+v.toFixed(1)),to:e.b.map(v=>+v.toFixed(1)),long:+(e.n*STEP).toFixed(1),r:o.r,road:+roadAt(...mid)[0].toFixed(1)})}
  return {seen:spots.length,out}}
 // like goTo in check_solid.js, without the shapes for climbing, which are not looked at here
 window.build=async(x,z)=>{walk=true;person.set(x,0,z);let t=performance.now();do{CITY.hurry?.();CITY.step(x,z,.5);await new Promise(r=>setTimeout(r,1))}while(!CITY.settled(x,z)&&performance.now()-t<180000);CITY.mustBeReady(x,z);S.updateMatrixWorld(true)}
 window.squares=()=>{let s=new Map(CITY.areas.flatMap(a=>a.tiles.map(q=>[q.join(),q])));for(let q of grid.values())for(let o of q)if(!s.has(`${Math.floor(o.x/500)},${Math.floor(o.z/500)}`))s.set(`${Math.floor(o.x/500)},${Math.floor(o.z/500)}`,[Math.floor(o.x/500),Math.floor(o.z/500)]);return [...s.values()]}}

if(require.main===module)(async()=>{
 let b=await chromium.launch(LAUNCH),pages=await Promise.all(Array.from({length:WORKERS},()=>open_(b)));for(let p of pages)await p.evaluate(prepare)
 let list=await pages[0].evaluate(()=>squares()),finds=[],steps=0,done=0
 if(at){let [x,z,r=150]=at;list=list.filter(([i,j])=>i*500<x+r&&i*500+500>x-r&&j*500<z+r&&j*500+500>z-r)}
 list.sort((a,b)=>a[0]-b[0]||a[1]-b[1]) // neighbours one after the other, so that little has to be built twice
 let run=Math.ceil(list.length/WORKERS)
 await Promise.all(pages.map(async(p,n)=>{for(let [i,j] of list.slice(n*run,n*run+run)){
  // a quarter at a time: walls and trees are only drawn close by
  let o=await p.evaluate(async([i,j])=>{let all={seen:0,out:[]};for(let [a,b] of [[0,0],[1,0],[1,1],[0,1]]){let x=i*500+a*250,z=j*500+b*250;await build(x+125,z+125);let o=invisible(x,z,x+250,z+250);all.seen+=o.seen;all.out.push(...o.out)}return all},[i,j]);steps+=o.seen;finds.push(...o.out);if(json)for(let f of o.out)console.log(JSON.stringify(f));else process.stderr.write(`\r${++done} of ${list.length}`)}}))
 if(at)finds=finds.filter(f=>Math.hypot(f.at[0]-at[0],f.at[1]-at[1])<(at[2]||150))
 finds.sort((a,b)=>a.road-b.road)
 if(!json)for(let f of finds)console.log(`${f.kind}: nothing drawn from x ${f.from[0]}, z ${f.from[1]} to x ${f.to[0]}, z ${f.to[1]}${f.road<0?', in the road':''}`)
 let errors=pages.flatMap(p=>p.errors);for(let e of errors)console.log('page error:',e)
 if(!json)console.log(`${list.length} squares, ${steps} steps, ${finds.length?finds.length+' places that stop you with nothing drawn':'everything that stops you can be seen'}`)
 await b.close();process.exit(finds.length||errors.length?1:0)})()
module.exports={prepare}
