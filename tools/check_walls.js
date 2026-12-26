// Checks the streets that are built plot by plot with city/plots.js: every wall, fence and gate has to end against another
// one or a house, with no opening left in it, and nothing solid may stand in the road. Then the same for the walls that
// city/walls.js draws round ordinary gardens, in one place of each suburb, where no plant may stand in the way of a gate. A parked car may take one side of a road, not both.
//
//   node tools/check_walls.js --at 7036,6965,150   the streets and gardens within 150 m of a spot, in game metres, for a
//                                            place that was built or changed; the radius may be left out
//   node tools/check_walls.js [list] [1/4]     all of them. list: say where each fault in the suburbs is; 1/4: only the first
//                                            quarter, so that four can run at the same time
//
// An electric fence has to go all the way round: it may not end in the open, or at a garage that it could go over, and a wall
// between two plots gets only one.
//
// Needs Playwright with Chromium. Prints each loose end as metres along the street and to its side, and exits with 1.
const {chromium}=require('playwright'),path=require('path')
const SUBURBS=[['Newlands',6840,6439],['Claremont',7036,6965],['Gardens',2686,2949],['Camps Bay',-331,4164],['Fresnaye',224,1063],['Observatory',6269,1767],['Kenilworth',7950,8950],['Wynberg',7250,10450],['Plumstead',7350,11850],['Diep River',7300,13050]]
;(async()=>{
 const near=process.argv.includes('--at')&&process.argv[process.argv.indexOf('--at')+1].split(',').map(Number),list=near||process.argv.includes('list'),[part,parts]=(process.argv.find(a=>/^\d+\/\d+$/.test(a))||'1/1').split('/').map(Number),mine=(_,i)=>i%parts===part-1
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width:64,height:48}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{localStorage.setItem('cape-drive-graphics','low');window.requestAnimationFrame=()=>1;window.looking=true}) // nothing is drawn
 await page.goto('file://'+path.resolve(__dirname,'../index.html'),{waitUntil:'load',timeout:180000})
 // electric fences: from every end of one another has to go on, and a wall has only one. A fence may end at a home, but
 // where it meets a garage or a shed on both sides it has to go over it. CITY.wired holds all that are drawn
 await page.evaluate(()=>{const told=new Set();window.fenceFaults=(at,length)=>{
  const all=[...CITY.wired.values()].filter(w=>Math.hypot(w.u-w.x,w.v-w.z)>.05),gaps=[],twice=[],low=new Map(),[ox,oz]=at(0,0),[dx,dz]=at(1,0).map((v,i)=>v-[ox,oz][i])
  const near=(x,z)=>{const d=(x-ox)*dx+(z-oz)*dz,o=(z-oz)*dx-(x-ox)*dz;return d>-3&&d<length+3&&Math.abs(o)<52&&[+d.toFixed(1),+o.toFixed(1)]}
  const reach=(w,x,z)=>{const p=w.u-w.x,q=w.v-w.z,t=Math.max(0,Math.min(1,((x-w.x)*p+(z-w.z)*q)/(p*p+q*q)));return Math.hypot(x-w.x-t*p,z-w.z-t*q)}
  const once=(x,z,kind)=>{const k=kind+Math.round(x)+','+Math.round(z);return !told.has(k)&&!!told.add(k)}
  const building=(x,z)=>{for(let r=0;r<.7;r+=.3)for(let i=0;i<8;i++){const h=houseAt(x+r*Math.cos(i*Math.PI/4),z+r*Math.sin(i*Math.PI/4));if(h)return h}}
  for(const w of all)for(const [x,z] of [[w.x,w.z],[w.u,w.v]]){
   const spot=near(x,z);if(!spot||all.some(o=>o!==w&&reach(o,x,z)<.35))continue
   const h=building(x,z);if(!h){if(once(x,z,'end'))gaps.push([...spot,'ends in the open'])}
   else if(h.o?.[0]<2&&h.o[1]<60)low.has(h)?low.get(h).push(spot):low.set(h,[spot])}
  for(const [h,ends] of low)if(ends.length>1&&once(h.b[0],h.b[1],'low'))gaps.push([...ends[0],'stops at a garage or a shed and goes on behind it'])
  all.forEach((w,i)=>{const L=Math.hypot(w.u-w.x,w.v-w.z);for(const o of all.slice(i+1)){
   if(o.x0>w.x1+1.3||o.x1<w.x0-1.3||o.z0>w.z1+1.3||o.z1<w.z0-1.3)continue
   if(Math.abs((w.u-w.x)*(o.v-o.z)-(w.v-w.z)*(o.u-o.x))>.2*L*Math.hypot(o.u-o.x,o.v-o.z))continue
   const side=[];for(let t=.25;t<L;t+=.5){const x=w.x+(w.u-w.x)*t/L,z=w.z+(w.v-w.z)*t/L;if(reach(o,x,z)<1.3)side.push([x,z])}
   if(side.length<5)continue
   const [x,z]=side[side.length>>1],spot=near(x,z);if(spot&&once(x,z,'two'))twice.push([...spot,side.length/2+' m'])}})
  return {gaps,twice}}})
 let bad=0
 for(const name of (await page.evaluate(near=>Object.keys(CITY.plotted).filter(name=>{const {at,length}=CITY.plotted[name];if(!near)return true;for(let d=0;d<length+10;d+=10)if(Math.hypot(at(d,0)[0]-near[0],at(d,0)[1]-near[1])<(near[2]||150))return true}),near)).filter(mine)){
  const {loose,hits,points,gaps,twice}=await page.evaluate(async name=>{
   const {loose,at,lanes,length}=CITY.plotted[name],hits=[],edge=(x,z)=>[[-6,0],[6,0],[0,-6],[0,6]].some(([a,b])=>!inside(x+a,z+b,perimeter));let points=0 // the barrier round the map closes its roads
   for(let from=0;from<length;from+=60){
    const [x,z]=at(from+30,0),start=performance.now();walk=true;person.set(x,gnd(x,z),z);let calm=0
    while(calm<4&&performance.now()-start<180000){CITY.hurry();CITY.step(x,z,.5);await new Promise(r=>setTimeout(r,1));calm=CITY.settled(x,z)?calm+1:0}CITY.mustBeReady(x,z)
    for(let d=from+1;d<Math.min(from+60,length);d++){let shut=[],cars=[];for(const o of lanes){const [u,v]=at(d,o),[p,q]=at(d+1,o);points++;if(fixedCarHit(u,v,Math.atan2(p-u,q-v))&&!edge(u,v))(standing.some(c=>Math.hypot(c.x-u,c.z-v)<4.8)?cars:shut).push([d,o])}
     hits.push(...shut);if(shut.length+cars.length===lanes.length)hits.push(...cars)}}
   // the ends of the streets that meet it or run past it
   for(let d=-12;d<length+12;d++)for(let o=-45;o<45;o++){const [u,v]=at(d,o),[off,s]=roadAt(u,v);if(!s||off>-1.6||lanes.some(l=>Math.abs(l-o)<3))continue;points++;if(fixedCarHit(u,v,Math.atan2(s[2]-s[0],s[3]-s[1]))&&!edge(u,v)&&!standing.some(c=>Math.hypot(c.x-u,c.z-v)<4.8))hits.push([d,o])}
   const {gaps,twice}=fenceFaults(at,length)
   return {loose:loose().filter(([d,o])=>!CITY.siteFence(...at(d,o),.8)),hits,points,gaps,twice}},name) // a wall may also end at the fence of a school
  console.log(`${name}: ${loose.length} loose wall ends, ${hits.length} of ${points} places on the road blocked, ${gaps.length} gaps in electric fences, ${twice.length} walls with two of them`)
  for(const e of loose)console.log('  loose',e.join(', '));for(const e of hits)console.log('  blocked',e.join(', '))
  for(const e of gaps)console.log('  gap',e.join(', '));for(const e of twice)console.log('  two fences',e.join(', '))
  bad+=loose.length+hits.length+gaps.length+twice.length}
 // ordinary streets: a wall has to end at another one, at a gate or at a house, and the way through a gate stays clear
 for(const [name,x,z,r] of (near?[['Gardens round this spot',near[0],near[1],near[2]||150]]:SUBURBS).filter(mine)){
  const {runs,gates,open,plants,road}=await page.evaluate(async([x,z,r])=>{
   const start=performance.now();walk=true;person.set(x,gnd(x,z),z);let calm=0
   while(calm<4&&performance.now()-start<180000){CITY.hurry();CITY.step(x,z,.5);await new Promise(r=>setTimeout(r,1));calm=CITY.settled(x,z)?calm+1:0}CITY.mustBeReady(x,z)
   const runs=CITY.wallsNear(x,z,r+30),near=runs.filter(w=>Math.hypot(w.a[0]-x,w.a[1]-z)<r),way=CITY.gateways(runs),open=[],plants=[],road=[]
   const reach=(w,[u,v])=>{const p=w.b[0]-w.a[0],q=w.b[1]-w.a[1],l=p*p+q*q,t=l?Math.max(0,Math.min(1,((u-w.a[0])*p+(v-w.a[1])*q)/l)):0;return Math.hypot(u-w.a[0]-t*p,v-w.a[1]-t*q)}
   for(const w of near){if(Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1])<.05)continue
    for(const e of [w.a,w.b]){if(!runs.some(o=>o!==w&&reach(o,e)<.4)&&![...CITY.fencesBy(...e)].some(([a,b])=>reach({a,b},e)<.4)&&![0,1,2,3,4,5,6,7].some(i=>houseAt(e[0]+.7*Math.cos(i*Math.PI/4),e[1]+.7*Math.sin(i*Math.PI/4))))open.push([...e.map(n=>+n.toFixed(1)),w.back?'side':'front'])
     if(roadAt(...e)[0]<.2)road.push(e.map(n=>+n.toFixed(1)))}}
   for(const [u,v] of CITY.plantsNear(x,z,r))if(way(u,v,.2))plants.push([u,v].map(n=>+n.toFixed(1)))
   return {runs:near.length,gates:near.filter(w=>w.gate).length,open,plants,road}},[x,z,r||130])
  const front=open.filter(e=>e[2]==='front')
  console.log(`${name}: ${runs} pieces of wall, ${gates} gates, ${front.length} open ends along the street, ${open.length-front.length} side walls that stop in the garden, ${plants.length} plants in the way, ${road.length} walls in the road`)
  if(list)for(const e of [...open,...plants,...road])console.log('  ',e.join(', '))
  bad+=front.length+plants.length+road.length}
 for(const e of errors)console.log('error',e)
 await browser.close();process.exit(bad||errors.length?1:0)})()
