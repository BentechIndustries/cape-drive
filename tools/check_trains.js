// Climbs on to trains from a platform, tries it from the ground, stands in the way of one, rides on the roof, touches the
// live wire and meets a low bridge. Takes about a minute.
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
  const fine=()=>{CITY.combat.hurt(CITY.combat.state().health-1);tick(1)},rails=o=>h.y-o.matrix[13]
  // the platform beside a car: how far to the side, or 0
  const platform=(o,b=0)=>[1.9,-1.9].find(a=>{let [x,y,z]=at(o,a,1.1,b),f=onfoot.floor(x,z,y+.4)-o.matrix[13];return f>.6&&f<1.5&&onfoot.room(x,z,f+o.matrix[13]+.45,f+o.matrix[13]+1.7,.3)})||0
  const climb=o=>{tick(2,{w:true,' ':true});tick(70,{w:false,' ':false});return onfoot.carrier===o}
  // from a platform, standing and as a train comes in or leaves
  for(let [name,lo,hi] of [['at a stop',0,0],['from a train on the move',5,14]]){
   let found=null;for(let [x,z] of [[5623,1042],[7258,1246],[8145,4274]]){CITY.step(x,z,0);walk=true;person.set(x,0,z);onfoot.arrive()
    for(let t=1000;t<1900&&!found;t+=lo?.5:3){CITY.trainClock(t);CITY.step(x,z,0);for(let o of CITY.trains)if(o.v>=lo&&o.v<=hi&&hypot(o.x-x,o.z-z)<25){let d=o.speed*dt*3,a=platform(o,d);if(a){found=[o,a,d];break}}}}
   if(!found){out.push([name,'no platform',false]);continue}
   let [o,a,d]=found,side=Math.sign(a),v=o.v;put(at(o,side*2.1,1.1,d),Math.atan2(side*cos(o.r),-side*sin(o.r)));tick(2);let on=climb(o);out.push(['climb '+name,`${rails(o).toFixed(2)} m above the rails, ${v.toFixed(1)} m/s`,on&&rails(o)>3.6]);fine()}
  // from the ground the roof is out of reach, also with a run and a jump
  for(let [name,x,z,fast] of [['at a stop',7363,1262,false],['at full speed',5150,1050,true]])for(let side of [-1,1]){
   let o=near(x,z,fast);if(!o){out.push(['from the ground '+name,'no train',false]);continue}
   let far=fast?2.4:3.4;put(at(o,side*far,0,o.speed*dt*3),Math.atan2(side*cos(o.r),-side*sin(o.r)));let low=rails(o);if(low>.5)continue
   let most=0,on=false;for(let i=0;i<120&&(on||!h.grounded&&h.mode!=='perch'||rails(o)<.6);i++){ // up on a platform is another matter
    tick(1,{w:true,shift:!fast,' ':i%12<6})
    if(!on&&onfoot.carrier?.train){let f=h.move?.from;if(f&&onfoot.floor(f[0],f[2],f[1]+.1)>Math.max(f[1]-.1,o.matrix[13]+.6))break;on=true} // came down on one with Space already pressed
    most=Math.max(most,rails(o))};tick(1,{w:false,shift:false,' ':false})
   out.push([`from the ground ${name}`,`reached ${most.toFixed(2)} m, ${on?'got on':'stayed off'}`,!on]);tick(80);fine()}
  // on the track in front of it, and beside it
  for(let [name,a,lo,hi] of [['hit by the front',0,16,20],['hit at walking pace',0,.8,2],['touched by its side',1.6,16,20]]){
   let o=null;for(let t=1000;t<1900&&!o;t+=.5){CITY.trainClock(t);CITY.step(5150,1050,0);o=CITY.trains.find(o=>o.first&&o.v>lo&&o.v<hi&&onfoot.inBounds(o.x,o.z)&&hypot(o.x-5150,o.z-1050)<600)}
   if(!o){out.push([name,'no train',false]);continue}
   let way=o.speed<0?-1:1,b=a?0:way*(o.half[1]+1.5);put(at(o,a,0,b),o.r+PI);person.x+=0;let was=[person.x,person.z],ko=false,low=1;for(let i=0;i<25;i++){tick(1);let s=CITY.combat.state();ko=ko||s.out;low=Math.min(low,s.health)}
   tick(75);let s=CITY.combat.state(),gone=hypot(person.x-was[0],person.z-was[1]),clear=!CITY.trains.some(o=>{let [x,z]=where(o);return Math.abs(x)<o.half[0]&&Math.abs(z)<o.half[1]})
   out.push([name,`${ko?'knocked out':'health '+low.toFixed(2)}, ended ${gone.toFixed(1)} m away${clear?'':', inside the train'}`,clear&&(name.includes('front')?ko&&!s.out&&s.health>.6:name.includes('pace')?!ko&&low===1:low<.7)]);tick(60);fine()}
  // the roof
  {let o=near(5150,1050,true);if(o){put(at(o,.5,3.8,0),o.r);tick(20)}else out.push(['on the roof','no train',false])}
  let o=onfoot.carrier;if(o){let was=where(o),most=0;dt=1/20;for(let i=0;i<500&&onfoot.carrier;i++){tick(1);let now=where(o);most=Math.max(most,hypot(now[0]-was[0],now[1]-was[1]))};out.push(['standing for 25 s',`moved ${(most*100).toFixed(1)} cm, ${Math.round(o.v*3.6)} km/h`,onfoot.carrier===o&&most<.1])}
  dt=1/30;for(let [name,jump] of [['under the wire',false],['jump into the wire',true]]){
   let o=near(7342,1258,false);put(at(o,0,3.8,0),o.r);tick(5);tick(4,{' ':jump});tick(40,{' ':false});let {health}=CITY.combat.state();out.push([name,`health ${health.toFixed(2)}`,jump?health<.3:health===1&&!!onfoot.carrier])}
  // under a low bridge: a warning first, knocked off when standing, and nothing happens in a crouch
  for(let duck of [false,true]){
   let got=null,[X,Z]=[7790,1618];dt=1/20 // the roof boxes bring the head up to this bridge
   for(let t=1000;t<1900&&!got;t+=2){
    let far=o=>hypot(o.x-X,o.z-Z);CITY.trainClock(t);CITY.step(X,Z,0);let all=CITY.trains.filter(o=>o.v>12&&o.first&&far(o)>90&&far(o)<200).map(o=>[o,far(o)]);if(!all.length)continue
    CITY.trainClock(t+1);CITY.step(X,Z,0);let o=all.find(([o,d])=>far(o)<d)?.[0];if(!o)continue
    put(at(o,.6,3.8,0),o.r);tick(2);if(onfoot.carrier!==o)continue
    let warned=0,ko=false;for(let i=0;i<300&&!ko;i++){let low=/Low/.test(CITY.trainHint());if(low&&!ko)warned++;if(duck)h.sneak=low||warned>0;tick(1);ko=CITY.combat.state().out}
    got=[warned,ko];tick(50);fine()}
   out.push([duck?'low bridge in a crouch':'low bridge standing',got?`${(got[0]*dt).toFixed(1)} s of warning, ${got[1]?'knocked out':'unhurt'}`:'no bridge found',!!got&&got[1]===!duck])}
  return out})
 for(const [name,text,ok] of results)console.log(ok?'ok  ':'BAD ',name.padEnd(26),text)
 for(const e of errors)console.log('BAD  error on the page:',e)
 await browser.close();process.exit(errors.length||results.some(q=>!q[2])?1:0)})()
