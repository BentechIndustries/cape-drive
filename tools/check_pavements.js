// Checks where bus stops, benches, bins, lampposts, street signs and traffic lights stand, and where people walk. Nothing may stand in a road
// or a house, a bus stop has to be at the kerb with no wall between it and the road, and nobody may walk on the strip
// between the two halves of a divided road, where only signs, lights and lampposts stand. No two posts may stand right next to
// each other, and no two lampposts nearer than 7 m. It visits every part of the map that has such things.
//
//   node tools/check_pavements.js [list] [1/4]     list: say where each fault is; 1/4: only the first quarter, so that
//                                                four can run at the same time
//
// Needs Playwright with Chromium. Exits with 1 if anything is wrong.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs')
;(async()=>{
 const list=process.argv.includes('list'),[part,parts]=(process.argv.find(a=>/^\d+\/\d+$/.test(a))||'1/1').split('/').map(Number)
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width:64,height:48}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.addInitScript(()=>{localStorage.setItem('cape-drive-graphics','low');window.requestAnimationFrame=()=>1;window.looking=true}) // nothing is drawn
 await page.goto('file://'+path.resolve(__dirname,'../index.html'),{waitUntil:'load',timeout:180000})
 // the middles of the 250 m quarters that have mapped things or divided roads in them
 const city=path.resolve(__dirname,'../city'),mapped=fs.readdirSync(city).filter(d=>fs.statSync(path.join(city,d)).isDirectory()).flatMap(d=>fs.readdirSync(path.join(city,d)).filter(f=>f.endsWith('.js')).flatMap(f=>[...fs.readFileSync(path.join(city,d,f),'utf8').matchAll(/\[(-?[\d.]+), ?(-?[\d.]+), ?-?[\d.]+, ?"(?:bus_stop|bench|waste_basket)"/g)].map(m=>[+m[1],+m[2]])))
 const stops=await page.evaluate(mapped=>{
  const cells=new Set(),add=(x,z)=>{if(CITY.has(x,z))cells.add(Math.floor(x/250)+','+Math.floor(z/250))}
  for(const s of [...CITY.myciti,...mapped])add(s[0],s[1])
  CITY.streets((n,w,p)=>each(p,(x,z,l,r)=>{for(const k of [-1,1]){const a=x+k*(w/2+1)*Math.cos(r),b=z-k*(w/2+1)*Math.sin(r);if(CITY.median(a,b))add(a,b)}}))
  return [...cells].map(c=>c.split(',').map(n=>(+n+.5)*250))},mapped)
 const seen={things:0,moved:0,people:0},faults=new Map(),todo=stops.sort((a,b)=>a[0]-b[0]||a[1]-b[1]).filter((_,i,l)=>Math.floor(i*parts/l.length)===part-1)
 if(part===1){ // the first part of the map, which is there from the start
  const r=await page.evaluate(()=>{const n=v=>+v.toFixed(1),out=[],things=locations.filter(q=>/bus_stop|bench|waste/.test(q[0])&&!CITY.has(q[1],q[2])),folk=people.filter(h=>h.path)
   for(const [kind,x,z] of things){if(roadAt(x,z)[0]<.3)out.push([kind+' in the road',n(x),n(z)]);if(houseAt(x,z))out.push([kind+' in a house',n(x),n(z)]);if(CITY.median(x,z))out.push([kind+' between two halves of a road',n(x),n(z)])}
   for(const h of folk)if([h.path[0],h.path.at(-1),[h.x,h.z]].some(q=>CITY.median(...q)))out.push(['person between two halves of a road',n(h.x),n(h.z)])
   return {out,things:things.length,people:folk.length}})
  seen.things+=r.things;seen.people+=r.people;for(const e of r.out)faults.set(e.join(', '),e[0])}
 for(const [x,z] of todo){
  const r=await page.evaluate(async([x,z])=>{
   const start=performance.now();walk=true;person.set(x,gnd(x,z),z);let calm=0
   while(calm<3&&performance.now()-start<180000){CITY.hurry();CITY.step(x,z,.5);await new Promise(r=>setTimeout(r,1));calm=CITY.settled(x,z)?calm+1:0}CITY.mustBeReady(x,z)
   const here=(a,b)=>Math.abs(a-x)<=125&&Math.abs(b-z)<=125,out=[],n=v=>+v.toFixed(1),things=CITY.thingsNear(x,z,180).filter(e=>here(e.x,e.z))
   const walls=CITY.wallsNear(x,z,260).filter(w=>!w.gate),turn=(a,b,u,v)=>(b[0]-a[0])*(v-a[1])-(b[1]-a[1])*(u-a[0])
   const behind=(a,b)=>{const [d,s]=roadAt(a,b);if(!s||d>14)return false
    const dx=s.u-s.X,dz=s.v-s.Z,t=clamp(((a-s.X)*dx+(b-s.Z)*dz)/(dx*dx+dz*dz||1),0,1),p=[a,b],q=[s.X+t*dx,s.Z+t*dz]
    return walls.some(w=>turn(p,q,...w.a)*turn(p,q,...w.b)<0&&turn(w.a,w.b,...p)*turn(w.a,w.b,...q)<0)}
   for(const e of things){const [d]=roadAt(e.x,e.z),post=/sign|light/.test(e.kind);if(d<(post?0:.3))out.push([e.kind+' in the road',n(e.x),n(e.z)]);if(houseAt(e.x,e.z))out.push([e.kind+' in a house',n(e.x),n(e.z)])
    if(behind(e.x,e.z))out.push([e.kind+' behind a garden wall',n(e.x),n(e.z)]);if(!post&&CITY.median(e.x,e.z))out.push([e.kind+' between two halves of a road',n(e.x),n(e.z)])}
   const was=things.filter(e=>behind(...e.from)).map(e=>[e.kind,n(e.from[0]),n(e.from[1]),n(e.x),n(e.z)])
   for(const l of lights9)if(here(l[3]?.x,l[3]?.z)&&behind(l[3].x,l[3].z))out.push(['lamppost behind a garden wall',n(l[3].x),n(l[3].z)])
   const lamps=new Map(lights9.filter(l=>l[3]&&here(l[3].x,l[3].z)).map(l=>[l[3].x+' '+l[3].z,{kind:'lamppost',x:l[3].x,z:l[3].z}])),posts=[...lamps.values(),...things.filter(e=>/sign|light|bus_stop|myciti/.test(e.kind))]
   posts.forEach((e,i)=>{for(const o of posts.slice(0,i))if(Math.hypot(o.x-e.x,o.z-e.z)<(o.kind==='lamppost'&&e.kind===o.kind?7:1))out.push([o.kind+' right beside a '+e.kind,n(e.x),n(e.z)])})
   const folk=people.filter(h=>h.path&&here(h.x,h.z));for(const h of folk){const ends=[h.path[0],h.path.at(-1),[h.x,h.z]].filter(q=>CITY.median(...q));if(ends.length)out.push(['person between two halves of a road',n(h.x),n(h.z)])}
   return {out,was,things:things.length,moved:things.filter(e=>e.moved).length,people:folk.length,ms:Math.round(performance.now()-start)}},[x,z])
  for(const k in seen)seen[k]+=r[k];for(const e of r.out)faults.set(e.join(', '),e[0]);if(list)for(const e of r.was)console.log('  was behind a wall:',e.join(', '))}
 console.log(`${todo.length} places, ${seen.things} things (${seen.moved} moved to a pavement), ${seen.people} people walking, ${faults.size} faults`)
 const sums={};for(const k of faults.values())sums[k]=(sums[k]||0)+1;for(const k in sums)console.log(' ',sums[k],k)
 if(list)for(const e of faults.keys())console.log('   ',e)
 for(const e of new Set(errors))console.log('error',e)
 await browser.close();process.exit(faults.size||errors.length?1:0)})()
