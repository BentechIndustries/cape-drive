// Finds buildings and landmarks that are drawn but can be walked, climbed or driven through.
//
//   node tools/check_solid.js                 every landmark, and a sample of ordinary buildings in every district
//   node tools/check_solid.js "Clock Tower"   only places whose name contains this
//   node tools/check_solid.js --at 3434,-1056 one spot, in game metres
//
// Needs Playwright with Chromium. At each place it looks round from a ring of points, at three heights. Where a wall is
// drawn, it asks whether the shapes used on foot have it too, and whether the car would stop there. What is drawn is
// read from the meshes themselves, not from the code under test. It ends with exit code 1 if something is missing.
const {chromium}=require('playwright'),path=require('path')
const args=process.argv.slice(2),at=args[0]==='--at'?args[1].split(',').map(Number):null,only=at?null:args[0]
const WORKERS=+process.env.WORKERS||2

// ---- runs in the page
function prepare(){
 const ray=new T.Raycaster(),from=new T.Vector3(),way=new T.Vector3(),n=new T.Vector3()
 const wait=ms=>new Promise(r=>setTimeout(r,ms))
 CITY.chooser?.leave() // behind the start screen the streets round the start go on loading. They and the place to check would push each other out
 const moves=o=>{for(;o;o=o.parent)if(o===rig||o===body_()||o.userData.moves)return true;return false},body_=()=>onfoot.body.root
 window.goTo=async(x,z)=>{
  walk=true;person.set(x,0,z);let t=performance.now()
  do{CITY.hurry?.();CITY.step(x,z,.5);await wait(5)}while(!CITY.settled(x,z)&&performance.now()-t<180000);CITY.mustBeReady(x,z)
  onfoot.hero.x=NaN;onfoot.harden(x,z,true);for(let i=0;i<60;i++)onfoot.harden(x,z)
  S.updateMatrixWorld(true)}
 // the same mesh without its normals and colours, which the page throws away once the graphics card has them
 const bares=new WeakMap(),bare=o=>{
  let g=bares.get(o.geometry);if(!g){g=new T.BufferGeometry();g.setAttribute('position',o.geometry.attributes.position);g.setIndex(o.geometry.index);g.boundingSphere=o.geometry.boundingSphere;bares.set(o.geometry,g)}
  return Object.create(o,{geometry:{value:g}})}
 // everything drawn near a point that stands at its own height, leaves and flat things on the ground left out, and the fence
 // round the map, which is no use to climb: the edge itself stops everybody
 window.drawnNear=(x,z,r)=>{
  let out=[],look=o=>{
   if(o===rig||o===onfoot.body.root||CITY.edgeFence?.includes(o)||o.visible===false&&o.userData.solid===false)return
   for(let c of o.children)look(c)
   let m=[o.material].flat()[0],g=o.geometry
   if(!o.isMesh||o.isSkinnedMesh||!o.userData.still||!g.attributes.position?.array||m.isMeshBasicMaterial||m.polygonOffset||m.isShaderMaterial||foliageSet.has(g)||g===palmBlade)return
   if(o.isInstancedMesh&&!o.frustumCulled)return // crowds, cars and trains
   if(!o.isInstancedMesh){if(!g.boundingSphere)g.computeBoundingSphere();let s=g.boundingSphere.clone().applyMatrix4(o.matrixWorld);if(hypot(s.center.x-x,s.center.z-z)-s.radius>r)return}
   out.push(bare(o))}
  for(let o of S.children)look(o)
  return out}
 window.covered=(x,z,things=drawnNear(x,z,3))=>{if(houseAt(x,z))return true;ray.set(from.set(x,gnd(x,z)+1,z),way.set(0,1,0));ray.far=200;return ray.intersectObjects(things,false).length>0}
 window.probe=(x,z,reach,rays=24)=>{
  let things=drawnNear(x,z,reach+2),missing=[],open=[],seen=0
  for(let i=0;i<rays;i++){
   let a=i/rays*2*PI,X=x+reach*sin(a),Z=z+reach*cos(a),dx=-sin(a),dz=-cos(a),low=null
   if(covered(X,Z,things))continue // inside something
   for(let h of [.5,1.3,4]){
    let y=gnd(X,Z)+h;ray.set(from.set(X,y,Z),way.set(dx,0,dz));ray.far=reach
    let hits=ray.intersectObjects(things,false).filter(q=>q.face&&Math.abs(n.copy(q.face.normal).transformDirection(q.object.matrixWorld).y)<.5)
    let hit=hits[0];if(!hit)continue;seen++
    let px=X+dx*hit.distance,pz=Z+dz*hit.distance;onfoot.harden(px,pz,true) // as it is once someone has walked up to it
    let q=onfoot.solids.first(X,Z,dx,dz,reach,y)
    if(!q||q[0]>hit.distance+.2)missing.push([+px.toFixed(1),+(y-gnd(px,pz)).toFixed(1),+pz.toFixed(1),hit.object.geometry.type+(hit.object.isInstancedMesh?' x'+hit.object.count:'')+' '+hit.object.material.type+' solid '+(hit.object.userData.solid??hit.object.parent?.userData.solid)])
    if(h===.5)low=hit.distance
    if(h===1.3&&low!==null&&Math.abs(low-hit.distance)<.6&&!circleHit(px,pz,.9))open.push([+px.toFixed(1),+pz.toFixed(1)])}}
  return {seen,missing,open}}
 window.placesToCheck=()=>{
  let list=atlasPins.map(([x,z,name])=>[name,x,z,26]),named=new Set()
  list.push(['Cape Town Stadium',GP.stadium[0],GP.stadium[1],150],['Green Point Lighthouse',GP.lighthouse[0],GP.lighthouse[1],14])
  for(let a of CITY.areas)a.tiles.forEach(([i,j],k)=>{if(k%4===1)list.push([`${a.name} ${i}_${j}`,(i+.5)*500,(j+.5)*500,45])})
  for(let [x,z] of [[150,250],[500,100],[900,-300],[1500,-900],[2100,-700]])list.push([`Sea Point and Green Point ${x},${z}`,x,z,45])
  return list}}

async function open_(b){
 let p=await b.newPage({viewport:{width:320,height:200}}),errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{localStorage.setItem('cape-drive-graphics','low');window.requestAnimationFrame=()=>1;window.looking=true})
 await p.goto('file://'+path.resolve(__dirname,'../index.html'),{waitUntil:'load',timeout:180000})
 await p.evaluate(prepare);p.errors=errors;return p}
module.exports={open_,chromium,LAUNCH:{args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}}
if(require.main===module)(async()=>{
 let b=await chromium.launch(module.exports.LAUNCH),pages=await Promise.all(Array.from({length:at||only?1:WORKERS},()=>open_(b)))
 let list=at?[['this spot',...at,26]]:(await pages[0].evaluate(()=>placesToCheck())).filter(q=>!only||q[0].toLowerCase().includes(only.toLowerCase()))
 let bad=0,walls=0,next=0
 await Promise.all(pages.map(async p=>{for(let q;q=list[next++];){
  let [name,x,z,r]=q,o=await p.evaluate(async([x,z,r])=>{await goTo(x,z);return probe(x,z,r)},[x,z,r])
  walls+=o.seen;if(o.missing.length||o.open.length)bad++
  if(o.missing.length)console.log(`${name}: ${o.missing.length} of ${o.seen} walls are not solid on foot, first at x ${o.missing[0][0]}, z ${o.missing[0][2]}, ${o.missing[0][1]} m up (${o.missing[0][3]})`)
  if(o.open.length)console.log(`${name}: a car can drive through ${o.open.length} walls, first at x ${o.open[0][0]}, z ${o.open[0][1]}`)}}))
 for(let p of pages)for(let e of p.errors){console.log('page error:',e);bad++}
 console.log(`${list.length} places, ${walls} walls looked at, ${bad?bad+' with something missing':'all solid'}`)
 await b.close();process.exit(bad?1:0)})()
