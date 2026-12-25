// Checks the streets that are built plot by plot with city/plots.js: every wall, fence and gate has to end against another
// one or a house, with no opening left in it, and nothing solid may stand in the road.
//
//   node tools/check_walls.js
//
// Needs Playwright with Chromium. Prints each loose end as metres along the street and to its side, and exits with 1.
const {chromium}=require('playwright'),path=require('path')
;(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width:64,height:48}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{localStorage.setItem('cape-drive-graphics','low');window.requestAnimationFrame=()=>1}) // nothing is drawn
 await page.goto('file://'+path.resolve(__dirname,'../index.html'),{waitUntil:'load',timeout:180000})
 let bad=0
 for(const name of await page.evaluate(()=>Object.keys(CITY.plotted))){
  const {loose,hits,points}=await page.evaluate(async name=>{
   const {loose,at,lanes,length}=CITY.plotted[name],hits=[];let points=0
   for(let from=0;from<length;from+=60){
    const [x,z]=at(from+30,0),start=performance.now();walk=true;person.set(x,gnd(x,z),z);let calm=0
    while(calm<4&&performance.now()-start<40000){CITY.hurry();CITY.step(x,z,.5);await new Promise(r=>setTimeout(r,1));calm=CITY.ready(x,z)&&CITY.status().jobs<=1?calm+1:0}
    for(let d=from+1;d<Math.min(from+60,length);d++)for(const o of lanes){const [u,v]=at(d,o),[p,q]=at(d+1,o);points++;if(fixedCarHit(u,v,Math.atan2(p-u,q-v)))hits.push([d,o])}}
   return {loose:loose(),hits,points}},name)
  console.log(`${name}: ${loose.length} loose wall ends, ${hits.length} of ${points} places on the road blocked`)
  for(const e of loose)console.log('  loose',e.join(', '));for(const e of hits)console.log('  blocked',e.join(', '))
  bad+=loose.length+hits.length}
 for(const e of errors)console.log('error',e)
 await browser.close();process.exit(bad||errors.length?1:0)})()
