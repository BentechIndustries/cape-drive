// Drives the Golf into one of each kind of thing that falls over (city/knock.js): too slowly, then fast enough. Checks that
// it stops or falls, comes to rest on the ground, is gone for someone on foot, and stands again later. Takes a few
// minutes. Needs Playwright with Chromium.
//   node tools/check_knock.js [part of the name of a place, to do only that one]
const {chromium}=require('playwright'),path=require('path')
;(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/city piece/.test(m.text()))errors.push(m.text())})
 await page.goto('file://'+path.resolve(__dirname,'../index.html'),{timeout:180000})
 await page.waitForFunction(()=>typeof CITY!=='undefined'&&CITY.playable&&CITY.knock,null,{timeout:180000,polling:300})
 await page.evaluate(()=>CITY.playable)
 const results=await page.evaluate(async only=>{
  launching=false;paused=true // the game's own loop stands still, the steps are made here
  const out=[],say=(name,ok,more='')=>out.push([name,!!ok,more]),wait=()=>new Promise(r=>setTimeout(r))
  // Sea Point is always there; the others stand in squares that load
  const PLACES={'Sea Point':[178,-60],'City Bowl':[3420,560],'Finsbury Avenue':[6270,6740],"Company's Garden":[3180,1000],'Tea garden':[2965,1185],'Camps Bay':[-730,3985]}
  const DONE=new Set(),step=(n,held)=>{keys=held;for(let i=0;i<n;i++){for(let k=0;k<3;k++)physics(1/180);CITY.knock.frame(1/60);CITY.crash.frame(1/60)}keys={}}
  for(const [place,[X,Z]] of Object.entries(PLACES).filter(([k])=>k.includes(only))){
   pos.set(X,0,Z);setDown()
   for(let i=0,calm=0;i<3000&&calm<20;i++){CITY.hurry?.();CITY.step(X,Z,1);const {jobs}=CITY.status();calm=jobs||!CITY.ready(X,Z)?0:calm+1;await wait()}
   const all=CITY.knock.near(X,Z,260),kinds=[...new Set(all.map(p=>p.kind))];say(place+': '+kinds.map(k=>all.filter(p=>p.kind===k).length+' '+k).join(', '),all.length)
   for(const kind of kinds){
    if(DONE.has(kind))continue
    const cars=nearbyCars.splice(0)
    // one with a clear way of 14 m up to it
    let found=null;for(const p of all.sort((p,q)=>Math.hypot(p.x-X,p.z-Z)-Math.hypot(q.x-X,q.z-Z))){if(p.kind!==kind||all.some(q=>q!==p&&q.kind!==kind&&Math.hypot(q.x-p.x,q.z-p.z)<.4))continue
     for(let i=0;i<24&&!found;i++){const r=i*Math.PI/12,at=d=>[p.x+Math.sin(r)*d,p.z+Math.cos(r)*d];let ok=true
      for(let d=2.6;d<15&&ok;d+=.8){const [x,z]=at(d);ok=!carHit(x,z,r)&&!houseAt(x,z)};for(let d=0;d<6&&ok;d++){const [x,z]=at(-d);ok=!houseAt(x,z)}
      if(ok&&Math.abs(gnd(...at(14))-gnd(p.x,p.z))<1.2)found={p,r,at}}if(found)break}
    if(!found){cars.forEach(c=>nearbyCars.push(c));continue}
    DONE.add(kind)
    const {p,r,at}=found,{least}=CITY.knock.KINDS[kind],start=(d,go)=>{const [x,z]=at(d);pos.set(x,0,z);a=r;v=go;sideways=steer=steeringVelocity=0;setDown();CITY.crash.repair();CITY.crash.turning(9)}
    const solidHere=()=>circleHit(p.x,p.z,.1)
    onfoot.harden(p.x,p.z,true)
    const wall=()=>{let n=0;for(let i=0;i<8;i++){const s=Math.sin(i*Math.PI/4),c=Math.cos(i*Math.PI/4),q=onfoot.solids.first(p.x-s*1.2,p.z-c*1.2,s,c,1.3,groundLevel+.6);if(q)n++}return n}
    const groundLevel=gnd(p.x,p.z)-(seaMask(p.x,p.z)?sinkAt(p.x,p.z):0),before=wall(),lit=lights9.length
    const arms=lights9.filter(([x,z,,l])=>Math.hypot((l?l.x:x)-p.x,(l?l.z:z)-p.z)<.4).length // two on a strip between two roads
    start(3.2,least*.6);step(40,{});say(kind+' holds at '+(least*.6*3.6).toFixed(0)+' km/h',!p.down)
    const fast=Math.max(12,least+4);start(6,fast);let t=performance.now(),worst=0,n=0
    for(let i=0;i<60;i++){const q=performance.now();step(1,{w:true});worst=Math.max(worst,performance.now()-q)}
    say(kind+' falls at '+(fast*3.6).toFixed(0)+' km/h',p.down,'car goes on at '+(v*3.6).toFixed(0)+' km/h, slowest step '+worst.toFixed(1)+' ms')
    if(!p.down){cars.forEach(c=>nearbyCars.push(c));continue}
    v=sideways=0;step(2,{}) // the car stops pushing it
    const b=CITY.knock.down.find(b=>b.props.includes(p));for(let i=0;i<900&&b.awake;i++)CITY.knock.frame(1/60)
    const low=Math.min(...b.pts.map(q=>{const w=q.clone().applyQuaternion(b.q).add(b.p);return w.y-as(b.p.y+.3,()=>footing(w.x,w.z))})),up=new THREE.Vector3(0,1,0).applyQuaternion(b.q).y
    say(kind+' comes to rest',!b.awake&&Math.abs(low)<.12,'after '+b.t.toFixed(1)+' s, '+(low*100).toFixed(1)+' cm off the ground, leaning '+(Math.acos(up)*57.3).toFixed(0)+' degrees, '+Math.hypot(b.p.x-p.x,b.p.z-p.z).toFixed(1)+' m away')
    say(kind+' leaves nothing behind',!solidHere()&&wall()<before||before===0&&!solidHere(),before+' sides solid on foot before, '+wall()+' after')
    if(kind==='lamp')say('no lamp to climb or light',!onfoot.lampsNear(p.x,p.z).some(l=>Math.hypot(l.x-p.x,l.z-p.z)<.4)&&arms>0&&lights9.length===lit-arms)
    pos.set(p.x+400,0,p.z);CITY.knock.frame(1/60);say(kind+' stands again',!p.down&&solidHere()&&wall()===before&&lights9.length===lit)
    cars.forEach(c=>nearbyCars.push(c))}}
  // along a whole row of loungers and umbrellas at Camps Bay, where the last square still stands
  if('Camps Bay'.includes(only)){const cars=nearbyCars.splice(0),row=CITY.knock.near(-742,4012,11).filter(p=>/lounger|umbrella/.test(p.kind)),r=Math.atan2(-.42,.907),before=CITY.knock.down.length
   pos.set(-742+Math.sin(r)*15,0,4012+Math.cos(r)*15);a=r;v=16;sideways=steer=steeringVelocity=0;setDown();CITY.crash.repair()
   let worst=0,all=0,high=0;const from=new Map()
   for(let i=0;i<150;i++){const q=performance.now();step(1,{w:true});const t=performance.now()-q;worst=Math.max(worst,t);all+=t
    for(const b of CITY.knock.down){if(!from.has(b))from.set(b,b.p.clone());high=Math.max(high,b.p.y-gnd(b.p.x,b.p.z))}}
   const hit=row.filter(p=>p.down).length,far=Math.max(0,...[...from].map(([b,q])=>Math.hypot(b.p.x-q.x,b.p.z-q.z)))
   say('a row of '+row.length+' deck chairs and umbrellas goes flying',hit>=8&&high>1.5&&far>8,hit+' hit, up to '+high.toFixed(1)+' m high and '+far.toFixed(0)+' m far, car goes on at '+(v*3.6).toFixed(0)+' km/h, step '+(all/150).toFixed(1)+' ms on average, '+worst.toFixed(1)+' at most')
   cars.forEach(c=>nearbyCars.push(c))}
  if(!only)for(const k in CITY.knock.KINDS)if(!DONE.has(k))say('no '+k+' with a clear way to it',false)
  return out},process.argv[2]||'')
 for(const [name,ok,more] of results)console.log(ok?'ok  ':'BAD ',name,more&&'· '+more)
 for(const e of errors)console.log('BAD  error on the page:',e)
 await browser.close();process.exit(errors.length||results.some(q=>!q[1])?1:0)})()
