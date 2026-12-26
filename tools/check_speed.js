// How long the game's own work for a frame takes, without the graphics card, and how much it asks of that card. A thread's
// machine has no graphics card, so the numbers only mean something next to those of the game without a change: run it in both
// folders, one after the other and with nothing else running. Takes one to two minutes for each folder.
//   node tools/check_speed.js [folder] ["Claremont,Sea Point"]
// Needs Playwright with Chromium.
const {chromium}=require('playwright'),path=require('path')
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),PLACES=(process.argv[3]||'Claremont,Sea Point,Gardens').split(',')
;(async()=>{
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:1280,height:720}})
 p.on('pageerror',e=>console.log('error in the page: '+e.message));p.setDefaultTimeout(600000)
 await p.addInitScript(()=>{localStorage.setItem('cape-drive-graphics','standard');let s=7;Math.random=()=>(s=s*16807%2147483647)/2147483647;window.requestAnimationFrame=()=>1;window.looking=true}) // the same people and cars every time
 const from=Date.now();await p.goto('file://'+root+'/index.html',{waitUntil:'load',timeout:600000});console.log(`loaded in ${((Date.now()-from)/1e3).toFixed(0)} s`)
 await p.evaluate(()=>{
  const gl=renderer.getContext(),sum={calls:0,corners:0}
  for(const [k,n,many] of [['drawElements',1],['drawArrays',2],['drawElementsInstanced',1,4],['drawArraysInstanced',2,3]])gl[k]=(...a)=>{sum.calls++;sum.corners+=a[n]*(many?a[many]:1)} // counted, not drawn
  clock.getDelta=()=>1/60
  window.speedAt=async name=>{
   const at=startIn(name);if(!at)return null
   beginAt(at);if(launching)start9()
   const {x,z}=pos,from=performance.now();while((!CITY.ready(x,z)||CITY.status().jobs)&&performance.now()<from+12e4){CITY.hurry();CITY.step(x,z,.1);await new Promise(r=>setTimeout(r))}
   const there=performance.now()-from,t=[];for(let i=0;i<280;i++){if(i===40)sum.calls=sum.corners=0;const s=performance.now();draw(s);if(i>=40)t.push(performance.now()-s);if(i%10===9)await new Promise(r=>setTimeout(r))}
   t.sort((a,b)=>a-b);return [there/1e3,t[120],t[228],sum.calls/240,sum.corners/720e3]}})
 console.log('place'.padEnd(16)+['s to arrive','ms a frame','slowest 5%','draw calls','1000 triangles'].map(s=>s.padStart(16)).join(''))
 for(const n of PLACES){const r=await p.evaluate(n=>speedAt(n),n);console.log(n.padEnd(16)+(r?r.map((v,i)=>v.toFixed(i<3?1:0).padStart(16)).join(''):'  is not one of CITY.starts'))}
 await b.close()})()
