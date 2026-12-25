// Climbs on to trains, standing and at full speed, rides on the roof and touches the live wire. Takes about a minute.
// Needs Playwright with Chromium.
//   node tools/check_trains.js
const {chromium}=require('playwright'),path=require('path')
;(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('file://'+path.resolve(__dirname,'../index.html'),{timeout:180000})
 await page.waitForFunction(()=>typeof CITY!=='undefined'&&CITY.playable&&CITY.crash,null,{timeout:180000,polling:300})
 await page.evaluate(()=>CITY.playable)
 const results=await page.evaluate(()=>{
  // the game's own loop stands still, each step is made here and nothing is drawn
  window.requestAnimationFrame=()=>0;renderer.render=()=>{};help.hidden=true;launching=paused=false;hour=15
  let dt=1/30;clock.getDelta=()=>dt;const h=onfoot.hero,out=[],tick=(n,k={})=>{for(let i=0;i<n;i++){Object.assign(keys,k);draw()}}
  const at=(o,a,y,b)=>{let M=o.matrix;return [0,1,2].map(i=>M[i]*a+M[4+i]*y+M[8+i]*b+M[12+i])},where=o=>{let x=person.x-o.x,z=person.z-o.z;return [x*cos(o.r)-z*sin(o.r),x*sin(o.r)+z*cos(o.r)]}
  const put=([x,y,z],way)=>{walk=true;for(let k in keys)keys[k]=false;person.set(x,0,z);vx=vy=vz=0;CITY.step(x,z,0);onfoot.arrive();person.x=x;person.z=z;h.y=h.top=onfoot.floor(x,z,y+.3);h.grounded=true;onfoot.settle();yaw=way;pitch=0;CITY.combat.hurt(CITY.combat.state().health-1)}
  const near=(x,z,fast)=>{for(let t=1000;t<1300;t+=2){CITY.trainClock(t);CITY.step(x,z,0);let o=CITY.trains.find(o=>hypot(o.x-x,o.z-z)<12&&(fast?o.v>16:!o.v));if(o)return o}}
  for(let [x,z,fast] of [[7363,1262,false],[5150,1050,true]])for(let side of [-1,1]){
   let o=near(x,z,fast),name=(fast?'at full speed':'at a stop')+(side<0?', left':', right');if(!o){out.push([name,'no train',false]);continue}
   let d=o.speed*dt*3;put(at(o,side*2.4,1.1,d),Math.atan2(side*cos(o.r),-side*sin(o.r)));tick(2);tick(2,{w:true,' ':true});tick(70,{w:false,' ':false})
   let on=onfoot.carrier===o,up=h.y-o.matrix[13];out.push([name,`${up.toFixed(2)} m above the rails`,on&&up>3.6])}
  let o=onfoot.carrier;if(o){let was=where(o),most=0;dt=1/20;for(let i=0;i<500&&onfoot.carrier;i++){tick(1);let now=where(o);most=Math.max(most,hypot(now[0]-was[0],now[1]-was[1]))};out.push(['standing for 25 s',`moved ${(most*100).toFixed(1)} cm, ${Math.round(o.v*3.6)} km/h`,onfoot.carrier===o&&most<.1])}
  dt=1/30;for(let [name,jump] of [['under the wire',false],['jump into the wire',true]]){
   let o=near(7342,1258,false);put(at(o,0,3.8,0),o.r);tick(5);tick(4,{' ':jump});tick(40,{' ':false});let {health}=CITY.combat.state();out.push([name,`health ${health.toFixed(2)}`,jump?health<.3:health===1&&!!onfoot.carrier])}
  return out})
 for(const [name,text,ok] of results)console.log(ok?'ok  ':'BAD ',name.padEnd(26),text)
 for(const e of errors)console.log('BAD  error on the page:',e)
 await browser.close();process.exit(errors.length||results.some(q=>!q[2])?1:0)})()
