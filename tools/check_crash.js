// Drives the Golf into walls, posts and the corner of a car, and checks that it never ends up inside them, that
// glancing hits go on and square ones stop. Also that the number plates and badges stay on the dented body, that the side gives as well: windows, mirror, wheels and paint, that other cars are dented too, and that shadows lie under what throws them. Takes about a minute. Needs Playwright with Chromium.
//   node tools/check_crash.js
const {chromium}=require('playwright'),path=require('path')
;(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('file://'+path.resolve(__dirname,'../index.html'),{timeout:180000})
 await page.waitForFunction(()=>typeof CITY!=='undefined'&&CITY.playable&&CITY.crash,null,{timeout:180000,polling:300})
 await page.evaluate(()=>CITY.playable)
 const results=await page.evaluate(()=>{
  launching=false;paused=true // the game's own loop stands still, the steps are made here
  // Beach Road in Sea Point, looking along it. Lines are given as across, ahead, across, ahead
  const X=178.2,Z=-60,A=2.904,f=[-sin(A),-cos(A)],r=[cos(A),-sin(A)],at=(s,l)=>[X+f[0]*l+r[0]*s,Z+f[1]*l+r[1]*s],cars=nearbyCars.splice(0),out=[]
  const box=s=>[[s,12,s+1.8,12],[s+1.8,12,s+1.8,16],[s+1.8,16,s,16],[s,16,s,12]]
  function run(name,lines,turn,speed,secs,held,good){
   const items=lines.map(([s,l,q,m])=>solid(...at(s,l),...at(q,m),.01,true));pos.set(X,0,Z);a=A+turn/57.3;v=speed;sideways=steer=steeringVelocity=0;setDown();CITY.crash.repair();CITY.crash.turning(9);keys={}
   let deep=0,end=0;for(let i=0;i<secs*180;i++){for(const [key,from] of held)keys[key]=i>=from*180;physics(1/180);if(i%3===2)CITY.crash.frame(1/60);deep=Math.max(deep,CITY.crash.depth())}
   const ahead=(pos.x-X)*f[0]+(pos.z-Z)*f[1],q={ahead,speed:v*3.6,dented:CITY.crash.dented,deep};items.forEach(offGrid);keys={}
   out.push([name,q,deep<.01&&good(q)])}
  const gas=[['w',0]],wall=[[-6,14,6,14]],side=[[1.6,-3,1.6,40]]
  run('square into a wall',wall,0,16,2,gas,q=>q.ahead<12.2&&q.dented)
  run('into a post with the middle',[[0,12,0,12]],0,14,2,gas,q=>q.ahead<10.2&&q.dented)
  run('dead end',[[-1.2,0,-1.2,14],[1.2,0,1.2,14],[-1.2,14,1.2,14]],0,14,2,gas,q=>q.ahead<12.2)
  for(const d of [8,20,35])run('along a wall at '+d+' degrees',side,-d,16,2,gas,q=>q.ahead>25&&q.speed>40)
  run('along a wall with nitro',side,-15,40,1.5,[...gas,['shift',0]],q=>q.ahead>40)
  for(const o of [.2,.5,.8])run('corner of a car, '+o+' m of it',box(.89-o),0,12,2.5,gas,q=>q.ahead>20)
  run('more than half of a car',box(-.4),0,12,2,gas,q=>q.ahead<10.3)
  run('back away from a wall',wall,0,12,4,[['w',0],['s',1.5]].slice(1),q=>q.ahead<8)
  // the side: thrown against a wall with the handbrake, and scraped along one. Then a repair has to put it all back
  const paint=hull.children.find(o=>o.material===carMats.paint&&o.geometry.attributes.wear).geometry.attributes.wear,scraped=()=>{let n=0;for(let i=0;i<paint.count;i++)n+=paint.array[2*i+1]>.15;return n},gives=()=>{const {windows,mirrors,wheels}=CITY.crash.broken;return `${windows} windows, ${mirrors} mirrors, ${wheels} wheels, ${scraped()} points scraped`}
  run('sideways into a wall',[[5,-60,5,90]],-30,25,3,[[' ',0],['a',0]],q=>{const b=CITY.crash.broken;q.side=gives();return b.windows>0&&b.windows<3&&b.mirrors===1&&b.wheels>0&&scraped()>300})
  run('scraping along a wall',[[1.6,-60,1.6,90]],-8,20,2.5,[...gas,['d',0]],q=>{const b=CITY.crash.broken;q.side=gives();return !b.windows&&b.mirrors===1&&scraped()>200})
  CITY.crash.repair();{const b=CITY.crash.broken,left=b.windows+b.mirrors+b.wheels+scraped()+wheels.filter(w=>w.pivot.rotation.z).length;out.push(['side repaired',{near:left,far:left},!left])}
  // plates and badges: how far they are from the body behind them. One point in ten may be more than 10 cm off, where the bumper is torn away behind it
  const parts=hull.children.filter(o=>o.isMesh),plates=parts.filter(o=>o.geometry.type==='PlaneGeometry'),body=parts.filter(o=>!plates.includes(o)),ray=new T.Raycaster(),from=new T.Vector3(),into=new T.Vector3()
  const sum=()=>parts.reduce((n,o)=>o.geometry.attributes.position.array.reduce((m,k,i)=>m+k*(i%13),n),0)
  CITY.crash.repair();const whole=sum()
  for(const [name,hit] of [['tail',{at:[0,1.94],n:[0,-1],flat:true}],['corner of the tail',{at:[.6,1.94],n:[-.4,-.9]}],['nose',{at:[0,-1.94],n:[0,1],flat:true}],['corner of the nose',{at:[.6,-1.94],n:[-.4,.9]}]]){
   CITY.crash.repair();for(let i=0;i<3;i++)CITY.crash.dent(14,hit);S.updateMatrixWorld(true);for(const o of body){o.geometry.computeBoundingSphere();o.geometry.computeBoundingBox()}
   let gaps=[];for(const o of plates){into.set(0,0,-1).transformDirection(o.matrixWorld);const p=o.geometry.attributes.position
    for(let i=0;i<p.count;i+=5){from.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).addScaledVector(into,-.5);ray.set(from,into);const gap=(ray.intersectObjects(body,false)[0]?.distance??9)-.5;gaps.push(gap)}}
   gaps.sort((p,q)=>p-q);const near=gaps[0],far=gaps[Math.floor(gaps.length*.9)]
   out.push(['plates after hitting the '+name,{near,far},near>-.003&&far<.1])}
  CITY.crash.repair();const left=Math.abs(sum()-whole);out.push(['repaired',{near:left,far:left},left<.001])
  // driving into the tail of another car, one of each kind, dents it there and nowhere else
  for(const kind in FLEET){
   const [x,z]=at(0,14+FLEET[kind].half[1]),o={kind,x,z,r:A,paint:[1,1,1],tag:0,edges:[]};standFleet(o);nearbyCars.push(o)
   run('into the back of a '+kind,[],0,14,1.5,gas,q=>{const [hit,other]=o.dents||[[],[]];q.other=o.dents&&`pushed in ${Math.abs(hit[3]*100).toFixed(0)} cm`;return q.dented&&Math.abs(hit[1])>FLEET[kind].half[1]*.8&&Math.abs(hit[3])>.05&&hit[1]*hit[3]<0&&!other[2]&&!other[3]});nearbyCars.length=0}
  for(const kind in FLEET)if(kind!=='bus'){
   const [x,z]=at(0,14+FLEET[kind].half[0]),o={kind,x,z,r:A+Math.PI/2,paint:[1,1,1],tag:0,edges:[]};standFleet(o);nearbyCars.push(o)
   run('into the side of a '+kind,[],0,18,1.5,gas,q=>{const [hit]=o.dents||[[]];q.other=o.dents&&`pushed in ${Math.abs(hit[2]*100).toFixed(0)} cm`;return Math.abs(hit[0])>FLEET[kind].half[0]*.8&&Math.abs(hit[2])>SHATTER&&hit[0]*hit[2]<0});nearbyCars.length=0}
  // Some things are lifted onto the hills by the graphics card, others carry their own height. The shadow has to do as its owner does, or it lies metres away
  const lifted=m=>!!m?.userData.onLand&&m.customProgramCacheKey()[0]==='L',loose=[];S.traverse(o=>{if(o.isMesh&&o.castShadow&&lifted([o.material].flat()[0])!==lifted(o.customDepthMaterial))loose.push(o)})
  out.push(['shadows as high as what throws them',{loose:loose.length},!loose.length])
  cars.forEach(c=>nearbyCars.push(c));return out})
 for(const [name,q,ok] of results)console.log(ok?'ok  ':'BAD ',name.padEnd(42),q.loose!==undefined?`${q.loose} that are not`:q.far!==undefined?`${(q.near*100).toFixed(1)} to ${(q.far*100).toFixed(1)} cm off`:`ahead ${q.ahead.toFixed(1)} m, ${q.speed.toFixed(0)} km/h, dented ${q.dented}, ${(q.deep*100).toFixed(1)} cm inside${q.other?', other car '+q.other:''}${q.side?', '+q.side:''}`)
 for(const e of errors)console.log('BAD  error on the page:',e)
 await browser.close();process.exit(errors.length||results.some(q=>!q[2])?1:0)})()
