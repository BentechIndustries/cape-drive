// Drives the Golf into one of each kind of thing that falls over (city/knock.js): too slowly, then fast enough, then once
// more where it lies, and with a wall behind it. Checks that it stops or falls, never goes through the car nor stays on it,
// comes to rest on the ground, is gone for someone on foot, is still solid for the car, and stands again later. Takes a few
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
  const DONE=new Set(),pose=()=>{car.position.copy(pos);car.rotation.y=a;poseCar(1/60)}
  const step=(n,held)=>{keys=held;for(let i=0;i<n;i++){for(let k=0;k<3;k++)physics(1/180);pose();CITY.crash.frame(1/60);CITY.knock.frame(1/60)}keys={}}
  // The Golf from above, every 4 cm: how high its roof and its floor are, from the triangles it is drawn with. With it, how
  // deep a thing is in the car, measured where its beads are, and where it is, in the car's own axes
  const W=1.1,L=2.2,CELL=.04,rows=Math.ceil(2*L/CELL),roof=new Float32Array(Math.ceil(2*W/CELL)*rows).fill(-9),under=roof.slice().fill(9)
  for(const o of hull.children)if(o.isMesh&&o.visible){o.updateMatrix();const q=o.geometry.attributes.position,ix=o.geometry.index,t=[0,1,2].map(()=>new THREE.Vector3())
   for(let i=0,n=ix?ix.count:q.count;i<n;i+=3){const [A,B,C]=t.map((p,k)=>p.fromBufferAttribute(q,ix?ix.getX(i+k):i+k).applyMatrix4(o.matrix)),D=(B.z-C.z)*(A.x-C.x)+(C.x-B.x)*(A.z-C.z);if(Math.abs(D)<1e-9)continue
    const span=(k,e)=>[Math.max(0,Math.floor((Math.min(A[k],B[k],C[k])+e)/CELL)),Math.min(Math.ceil(2*e/CELL)-1,Math.ceil((Math.max(A[k],B[k],C[k])+e)/CELL))],[x0,x1]=span('x',W),[z0,z1]=span('z',L)
    for(let j=x0;j<=x1;j++)for(let k=z0;k<=z1;k++){const x=(j+.5)*CELL-W,z=(k+.5)*CELL-L,u=((B.z-C.z)*(x-C.x)+(C.x-B.x)*(z-C.z))/D,v=((C.z-A.z)*(x-C.x)+(A.x-C.x)*(z-C.z))/D;if(u<0||v<0||u+v>1)continue
     const y=u*A.y+v*B.y+(1-u-v)*C.y,at=j*rows+k;roof[at]=Math.max(roof[at],y);under[at]=Math.min(under[at],y)}}}
  const within=(x,y,z)=>{const at=Math.floor((x+W)/CELL)*rows+Math.floor((z+L)/CELL);return Math.abs(x)<W&&Math.abs(z)<L?Math.min(roof[at]-y,y-under[at]):-1}
  const own=new THREE.Matrix4(),inAxes=p=>{car.updateMatrix();return p.clone().applyMatrix4(own.multiplyMatrices(rig.matrix,car.matrix).invert())}
  const depth=b=>Math.max(...b.beads.map(q=>{const {x,y,z}=inAxes(new THREE.Vector3(q.x,q.y,q.z).applyQuaternion(b.q).add(b.p));let d=within(x,y,z);if(d>0)for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])for(let k=CELL;k<d;k+=CELL)if(within(x+i*k,y,z+j*k)<=0)d=k;return d}))
  // drives on for so many steps, or until `end`, and says what b, once it is there, did to the car: how deep it was in it, for how long it was on it or right by it, how high a wheel went, and the least speed
  const drive=(n,held,b,end)=>{const out={deep:0,long:0,lift:0,least:99};for(let i=0;i<n&&!end?.();i++){step(1,held);const q=b();if(!q)continue
   const p=inAxes(q.p);out.deep=Math.max(out.deep,depth(q));out.lift=Math.max(out.lift,...CITY.knock.lifts);out.least=Math.min(out.least,v);if(Math.abs(p.x)<1.6&&Math.abs(p.z)<2.8)out.long+=1/60}return out}
  for(const [place,[X,Z]] of Object.entries(PLACES).filter(([k])=>k.includes(only))){
   pos.set(X,0,Z);setDown()
   for(let i=0,calm=0;i<3000&&calm<20;i++){CITY.hurry?.();CITY.step(X,Z,1);calm=CITY.settled(X,Z)?calm+1:0;await wait()}
   const all=CITY.knock.near(X,Z,260),kinds=[...new Set(all.map(p=>p.kind))];say(place+': '+kinds.map(k=>all.filter(p=>p.kind===k).length+' '+k).join(', '),all.length)
   for(const kind of kinds){
    if(DONE.has(kind))continue
    const cars=nearbyCars.splice(0)
    // one with a clear way of 14 m up to it, and of 80 m past it, or as long a way as there is
    let found=null;for(const p of all.sort((p,q)=>Math.hypot(p.x-X,p.z-Z)-Math.hypot(q.x-X,q.z-Z))){if(p.kind!==kind||all.some(q=>q!==p&&q.kind!==kind&&Math.hypot(q.x-p.x,q.z-p.z)<.4))continue
     for(let i=0;i<24&&!(found?.past>=80);i++){const r=i*Math.PI/12,at=d=>[p.x+Math.sin(r)*d,p.z+Math.cos(r)*d];let ok=true
      for(let d=2.6;d<15&&ok;d+=.8){const [x,z]=at(d);ok=!carHit(x,z,r)&&!houseAt(x,z)};for(let d=0;d<6&&ok;d++){const [x,z]=at(-d);ok=!houseAt(x,z)}
      if(!ok||Math.abs(gnd(...at(14))-gnd(p.x,p.z))>1.2)continue
      let past=3;while(past<80&&!fixedCarHit(...at(-past),r)&&!houseAt(...at(-past)))past++
      if(!found||past>found.past)found={p,r,at,past}}if(found?.past>=80)break}
    if(!found){cars.forEach(c=>nearbyCars.push(c));continue}
    DONE.add(kind)
    const {p,r,at,past}=found,{least,light}=CITY.knock.KINDS[kind],start=(d,go)=>{const [x,z]=at(d);pos.set(x,0,z);a=r;v=go;sideways=steer=steeringVelocity=0;setDown();CITY.crash.repair();CITY.crash.turning(9);pose()}
    const solidHere=()=>circleHit(p.x,p.z,.1)
    onfoot.harden(p.x,p.z,true)
    const wall=()=>{let n=0;for(let i=0;i<8;i++){const s=Math.sin(i*Math.PI/4),c=Math.cos(i*Math.PI/4),q=onfoot.solids.first(p.x-s*1.2,p.z-c*1.2,s,c,1.3,groundLevel+.6);if(q)n++}return n}
    const groundLevel=gnd(p.x,p.z)-(seaMask(p.x,p.z)?sinkAt(p.x,p.z):0),before=wall(),lit=lights9.length
    const arms=lights9.filter(([x,z,,l])=>Math.hypot((l?l.x:x)-p.x,(l?l.z:z)-p.z)<.4).length // two on a strip between two roads
    start(3.2,least*.6);step(40,{});say(kind+' holds at '+(least*.6*3.6).toFixed(0)+' km/h',!p.down)
    const fast=Math.max(12,least+4);start(6,fast);let t=performance.now(),worst=0,n=0
    const seen={deep:0,long:0};for(let i=0;i<60;i++){const q=performance.now();step(1,{w:true});worst=Math.max(worst,performance.now()-q)
     const b=CITY.knock.down.find(b=>b.props.includes(p));if(b){seen.deep=Math.max(seen.deep,depth(b));const o=inAxes(b.p);if(Math.abs(o.x)<1.6&&Math.abs(o.z)<2.8)seen.long+=1/60}}
    say(kind+' falls at '+(fast*3.6).toFixed(0)+' km/h',p.down,'car goes on at '+(v*3.6).toFixed(0)+' km/h, slowest step '+worst.toFixed(1)+' ms')
    if(!p.down){cars.forEach(c=>nearbyCars.push(c));continue}
    const b=CITY.knock.down.find(b=>b.props.includes(p)),more=drive(330,{w:true},()=>CITY.knock.down.includes(b)&&b,()=>Math.hypot(pos.x-p.x,pos.z-p.z)>past-1)
    say(kind+' stays outside of the car and leaves it',Math.max(seen.deep,more.deep)<.1&&seen.long+more.long<5.5,'at most '+(Math.max(seen.deep,more.deep)*100).toFixed(0)+' cm in it, '+(seen.long+more.long).toFixed(1)+' s on it or by it')
    pos.set(b.p.x+40,0,b.p.z);v=sideways=0;setDown();pose();for(let i=0;i<900&&b.awake;i++)CITY.knock.frame(1/60)
    const low=Math.min(...b.pts.map(q=>{const w=q.clone().applyQuaternion(b.q).add(b.p);return w.y-as(b.p.y+.3,()=>footing(w.x,w.z))})),up=new THREE.Vector3(0,1,0).applyQuaternion(b.q).y
    say(kind+' comes to rest',!b.awake&&Math.abs(low)<.12,'after '+b.t.toFixed(1)+' s, '+(low*100).toFixed(1)+' cm off the ground, leaning '+(Math.acos(up)*57.3).toFixed(0)+' degrees, '+Math.hypot(b.p.x-p.x,b.p.z-p.z).toFixed(1)+' m away')
    say(kind+' leaves nothing behind',!solidHere()&&wall()<before||before===0&&!solidHere(),before+' sides solid on foot before, '+wall()+' after')
    if(kind==='lamp')say('no lamp to climb or light',!onfoot.lampsNear(p.x,p.z).some(l=>Math.hypot(l.x-p.x,l.z-p.z)<.4)&&arms>0&&lights9.length===lit-arms)
    // Where it lies the car runs into it again, or over it: at the middle of it, from where the way is clear, and across a post, not along it
    const long=b.rods.map(([A,B])=>B.clone().sub(A)).sort((p,q)=>q.length()-p.length())[0]?.applyQuaternion(b.q)||new THREE.Vector3(),along=r=>Math.abs(Math.sin(r)*long.x+Math.cos(r)*long.z)
    let way=null;for(const r of [...Array(24).keys()].map(i=>i*Math.PI/12).sort((p,q)=>along(p)-along(q))){if(way!==null)break;let ok=true;for(let d=-4;d<9&&ok;d+=.6){const x=b.p.x+Math.sin(r)*d,z=b.p.z+Math.cos(r)*d;ok=!carHit(x,z,r)&&!houseAt(x,z)}if(ok)way=r}
    if(way!==null){const was=b.p.clone(),go=10;pos.set(was.x+Math.sin(way)*6,0,was.z+Math.cos(way)*6);a=way;v=go;sideways=steer=steeringVelocity=0;setDown();CITY.crash.repair();CITY.crash.turning(9);pose();CITY.knock.frame(1/60)
     const q=drive(50,{w:true},()=>CITY.knock.down.includes(b)&&b),far=was.distanceTo(b.p)
     say(kind+' is still solid where it lies',(far>.5||q.lift>.02)&&q.deep<.1&&q.least>go*.6,(far>.5?'pushed '+far.toFixed(1)+' m':'driven over, a wheel goes up '+(q.lift*100).toFixed(0)+' cm')+', at most '+(q.deep*100).toFixed(0)+' cm in the car, which slows to '+(q.least*3.6).toFixed(0)+' km/h at the least')}
    pos.set(p.x+400,0,p.z);CITY.knock.frame(1/60);say(kind+' stands again',!p.down&&solidHere()&&wall()===before&&lights9.length===lit)
    // with a wall right behind it, it can only go up and over the car. It lies still in the end, on the car or beside it, however long the gas is held
    if(light){const X=p.x-Math.sin(r)*1.6,Z=p.z-Math.cos(r)*1.6,c=Math.cos(r)*6,s=Math.sin(r)*6,block=solid(X-c,Z+s,X+c,Z-s,.12),mine=()=>CITY.knock.down.find(b=>b.props.includes(p))
     start(6,fast);const q=drive(540,{w:true},mine),b=mine();let moves=0;if(b)drive(120,{w:true},()=>{moves+=Math.abs(b.v.y)/120;return b})
     say(kind+' lies still between the car and a wall',b&&q.deep<.35&&moves<.4,'at most '+(q.deep*100).toFixed(0)+' cm in the car, then goes up and down at '+moves.toFixed(2)+' m/s')
     offGrid(block);pos.set(p.x+400,0,p.z);CITY.knock.frame(1/60)}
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
