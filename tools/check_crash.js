// Drives the Golf into walls, posts and the corner of a car, and checks that it never ends up inside them, that
// glancing hits go on and square ones stop. Takes about a minute. Needs Playwright with Chromium.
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
   const items=lines.map(([s,l,q,m])=>solid(...at(s,l),...at(q,m),.05,true));pos.set(X,0,Z);a=A+turn/57.3;v=speed;sideways=steer=steeringVelocity=0;setDown();CITY.crash.repair();CITY.crash.turning(9);keys={}
   let deep=0,end=0;for(let i=0;i<secs*180;i++){for(const [key,from] of held)keys[key]=i>=from*180;physics(1/180);deep=Math.max(deep,CITY.crash.depth())}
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
  cars.forEach(c=>nearbyCars.push(c));CITY.crash.repair();return out})
 for(const [name,q,ok] of results)console.log(ok?'ok  ':'BAD ',name.padEnd(36),`ahead ${q.ahead.toFixed(1)} m, ${q.speed.toFixed(0)} km/h, dented ${q.dented}, ${(q.deep*100).toFixed(1)} cm inside`)
 for(const e of errors)console.log('BAD  error on the page:',e)
 await browser.close();process.exit(errors.length||results.some(q=>!q[2])?1:0)})()
