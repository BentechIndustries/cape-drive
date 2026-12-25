// Checks the streets that are built plot by plot with city/plots.js: every wall, fence and gate has to end against another
// one or a house, with no opening left in it, and nothing solid may stand in the road. Then the same for the walls that
// city/walls.js draws round ordinary gardens, in one place of each suburb, where no plant may stand in the way of a gate. A parked car may take one side of a road, not both.
//
//   node tools/check_walls.js [list] [1/4]     list: say where each fault in the suburbs is; 1/4: only the first quarter,
//                                            so that four can run at the same time
//
// Needs Playwright with Chromium. Prints each loose end as metres along the street and to its side, and exits with 1.
const {chromium}=require('playwright'),path=require('path')
const SUBURBS=[['Newlands',6840,6439],['Claremont',7036,6965],['Gardens',2686,2949],['Camps Bay',-331,4164],['Fresnaye',224,1063],['Observatory',6269,1767]]
;(async()=>{
 const list=process.argv.includes('list'),[part,parts]=(process.argv.find(a=>/^\d+\/\d+$/.test(a))||'1/1').split('/').map(Number),mine=(_,i)=>i%parts===part-1
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width:64,height:48}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{localStorage.setItem('cape-drive-graphics','low');window.requestAnimationFrame=()=>1}) // nothing is drawn
 await page.goto('file://'+path.resolve(__dirname,'../index.html'),{waitUntil:'load',timeout:180000})
 let bad=0
 for(const name of (await page.evaluate(()=>Object.keys(CITY.plotted))).filter(mine)){
  const {loose,hits,points}=await page.evaluate(async name=>{
   const {loose,at,lanes,length}=CITY.plotted[name],hits=[],edge=(x,z)=>[[-6,0],[6,0],[0,-6],[0,6]].some(([a,b])=>!inside(x+a,z+b,perimeter));let points=0 // the barrier round the map closes its roads
   for(let from=0;from<length;from+=60){
    const [x,z]=at(from+30,0),start=performance.now();walk=true;person.set(x,gnd(x,z),z);let calm=0
    while(calm<4&&performance.now()-start<40000){CITY.hurry();CITY.step(x,z,.5);await new Promise(r=>setTimeout(r,1));calm=CITY.ready(x,z)&&CITY.status().jobs<=1?calm+1:0}
    for(let d=from+1;d<Math.min(from+60,length);d++){let shut=[],cars=[];for(const o of lanes){const [u,v]=at(d,o),[p,q]=at(d+1,o);points++;if(fixedCarHit(u,v,Math.atan2(p-u,q-v))&&!edge(u,v))(standing.some(c=>Math.hypot(c.x-u,c.z-v)<4.8)?cars:shut).push([d,o])}
     hits.push(...shut);if(shut.length+cars.length===lanes.length)hits.push(...cars)}}
   // the ends of the streets that meet it or run past it
   for(let d=-12;d<length+12;d++)for(let o=-45;o<45;o++){const [u,v]=at(d,o),[off,s]=roadAt(u,v);if(!s||off>-1.6||lanes.some(l=>Math.abs(l-o)<3))continue;points++;if(fixedCarHit(u,v,Math.atan2(s[2]-s[0],s[3]-s[1]))&&!edge(u,v)&&!standing.some(c=>Math.hypot(c.x-u,c.z-v)<4.8))hits.push([d,o])}
   return {loose:loose(),hits,points}},name)
  console.log(`${name}: ${loose.length} loose wall ends, ${hits.length} of ${points} places on the road blocked`)
  for(const e of loose)console.log('  loose',e.join(', '));for(const e of hits)console.log('  blocked',e.join(', '))
  bad+=loose.length+hits.length}
 // ordinary streets: a wall has to end at another one, at a gate or at a house, and the way through a gate stays clear
 for(const [name,x,z] of SUBURBS.filter(mine)){
  const {runs,gates,open,plants,road}=await page.evaluate(async([x,z])=>{
   const start=performance.now();walk=true;person.set(x,gnd(x,z),z);let calm=0
   while(calm<4&&performance.now()-start<60000){CITY.hurry();CITY.step(x,z,.5);await new Promise(r=>setTimeout(r,1));calm=CITY.ready(x,z)&&CITY.status().jobs<=1?calm+1:0}
   const runs=CITY.wallsNear(x,z,160),near=runs.filter(w=>Math.hypot(w.a[0]-x,w.a[1]-z)<130),way=CITY.gateways(runs),open=[],plants=[],road=[]
   const reach=(w,[u,v])=>{const p=w.b[0]-w.a[0],q=w.b[1]-w.a[1],l=p*p+q*q,t=l?Math.max(0,Math.min(1,((u-w.a[0])*p+(v-w.a[1])*q)/l)):0;return Math.hypot(u-w.a[0]-t*p,v-w.a[1]-t*q)}
   for(const w of near){if(Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1])<.05)continue
    for(const e of [w.a,w.b]){if(!runs.some(o=>o!==w&&reach(o,e)<.4)&&![0,1,2,3,4,5,6,7].some(i=>houseAt(e[0]+.7*Math.cos(i*Math.PI/4),e[1]+.7*Math.sin(i*Math.PI/4))))open.push([...e.map(n=>+n.toFixed(1)),w.back?'side':'front'])
     if(roadAt(...e)[0]<.2)road.push(e.map(n=>+n.toFixed(1)))}}
   for(const [u,v] of CITY.plantsNear(x,z,130))if(way(u,v,.2))plants.push([u,v].map(n=>+n.toFixed(1)))
   return {runs:near.length,gates:near.filter(w=>w.gate).length,open,plants,road}},[x,z])
  const front=open.filter(e=>e[2]==='front')
  console.log(`${name}: ${runs} pieces of wall, ${gates} gates, ${front.length} open ends along the street, ${open.length-front.length} side walls that stop in the garden, ${plants.length} plants in the way, ${road.length} walls in the road`)
  if(list)for(const e of [...open,...plants,...road])console.log('  ',e.join(', '))
  bad+=front.length+plants.length+road.length}
 for(const e of errors)console.log('error',e)
 await browser.close();process.exit(bad||errors.length?1:0)})()
