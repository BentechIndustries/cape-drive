// Gets out of the player's own car and in again. Breaks into every kind of car that stands at the kerb, which takes some seconds,
// drives it, brakes, gets out, in again and out, stands on its roof, and holds and taps E at a minibus taxi with people in it. Somebody attacks the player at the lock, and in the seat, from
// where they are dragged out. Then it gets the player's own car back: on foot with H, and by fast travel. H in another car must do nothing. Takes
// about a minute. Needs Playwright.
//   node tools/check_drive.js
const {chromium}=require('playwright'),path=require('path')
;(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('file://'+path.resolve(__dirname,'../index.html'),{timeout:180000})
 await page.waitForFunction(()=>typeof CITY!=='undefined'&&CITY.playable&&CITY.garage&&CITY.passenger,null,{timeout:180000,polling:300})
 await page.evaluate(()=>CITY.playable)
 // Beach Road in Sea Point. The city is built around it first
 await page.evaluate(()=>{launching=false;window.requestAnimationFrame=()=>0;composeFrame=()=>{};clock.getDelta=()=>1/30;paused=false;pos.set(178.2,0,-60);a=2.904;setDown();CITY.hurry?.()})
 for(let i=0;i<60;i++){const ready=await page.evaluate(()=>{for(let i=0;i<2;i++)draw();return CITY.ready?.(pos.x,pos.z)!==false});if(ready&&i>8)break;await page.waitForTimeout(100)}
 const results=await page.evaluate(()=>{
  const X=178.2,Z=-60,R=2.904+Math.PI,s=sin(R),c=cos(R),out=[],{hero}=onfoot,{garage,passenger}=CITY
  // no traffic, and nobody who saw the last theft and comes to stop the next, so that nothing gets in the way. Those from a taxi stay
  let foe=null // but for this one
  const go=n=>{for(let i=0;i<n;i++){for(const h of [...CITY.combat.brawlers])if(!h.stop&&h!==foe)CITY.combat.release(h);for(const h of [...people])if(!h.stop&&!h.seat&&h!==foe&&Math.hypot(h.x-X,h.z-Z)<30)moveAway(h);for(const o of [...vehicles])if(o!==passenger.on&&!o.stop)CITY.traffic.remove(o);draw()}}
  CITY.response.hit=()=>{} // and no armed response, whose bakkie would stop right there
  const press=(key,n)=>{onkeydown({key,preventDefault(){},repeat:false});go(n);onkeyup({key,preventDefault(){}});go(2)},e=n=>press('e',n)
  const stand=(x,z)=>{person.set(x,0,z);hero.y=footing(x,z);hero.grounded=true;go(12)}
  let last=null
  const parked=(kind,load=0)=>{const o=last={kind,x:X,z:Z,r:R,paint:[.8,.2,.1],tag:1,edges:[],run:[0,0,0,load]};standFleet(o);standing.push(o);if(load)CITY.taxis.waiting.push(o);stand(X-(FLEET[kind].half[0]+.7)*c,Z+(FLEET[kind].half[0]+.7)*s);return o}
  const steal=()=>{e(1);let n=1;while(walk&&n<300){go(1);n++}return n} // E, and how many frames it takes to be at the wheel
  // out, in again at once because it is open now, and out. How far the door swings: 0 if it doesn't open, stays open, or E does nothing
  const door=()=>{let k=0;for(let n=0;n<33;n++){k=Math.max(k,CITY.board.state()?.k||0);go(1)}return CITY.board.state()||(garage.mine||CITY.ownDoors.golf).open?0:k}
  const outAndIn=()=>[true,false,true].reduce((k,to)=>{e(1);return walk===to?Math.min(k,door()):0},1)
  // the Golf waits some way behind, out of the way, and those who got out of the last car are gone
  const again=()=>{for(const h of [...CITY.riders.riders])CITY.combat.release(h);v=0;go(2);if(!walk)e(1);garage.reset(false);if(standing.includes(last))standing.splice(standing.indexOf(last),1);pos.set(X-14*s,0,Z-14*c);setDown();v=0;walk=true;go(2)}
  v=0;go(3);{const k=outAndIn();out.push(['out of the Golf and in',{'the door opens':k},k>.4])}again()
  for(const kind of Object.keys(FLEET)){
   if(kind==='bus'||kind==='sixty60')continue // nobody can take a bus, and a delivery bike has no doors: see below
   parked(kind);const wait=steal(),sat=wait>90&&!walk&&ours.kind===kind,x=pos.x,z=pos.z
   keys.w=true;go(75);const speed=v*3.6,far=hypot(pos.x-x,pos.z-z);keys.w=false;keys.s=true;let n=0;while(v>.3&&n<200){go(1);n++}keys.s=false;v=0;go(2)
   const k=outAndIn()
   const roof=onfoot.floor(pos.x,pos.z,50);hero.x=person.x=pos.x;hero.z=person.z=pos.z;hero.y=hero.top=hero.took=roof+.5;hero.grounded=false;go(30)
   out.push([kind,{'broken into':wait/30,speed,far,brakes:n/30,'the door opens':k,roof:hero.y-ride.y},sat&&k>.4&&speed>15&&far>5&&n<90&&hero.grounded&&Math.abs(hero.y-roof)<.05&&roof-ride.y>1.1])
   garage.golfAgain();go(3);if(ours.kind!=='golf'||garage.left.length!==1)out.push(['back to the Golf from it',{left:garage.left.length},false]);again()}
  // a delivery bike with its rider on it: they come off, it leans into the bend, and a wall throws the player off
  {const o=last={kind:'sixty60',x:X,z:Z,r:R,paint:[.9,.9,.9],tag:1,run:[0,0,0,.03],speed:0,on:CITY.traffic.lanes.find(l=>l.cars),holds:[],pace:.5,up:0};standFleet(o);stand(X-c,Z+s);nearbyCars.push(o)
   garage.press();garage.release();const sat=!walk&&ours.kind==='sixty60',off=people.some(h=>h.rag);go(14);keys.w=true;go(60);const speed=v*3.6;keys.a=true;go(8);const lean=ours.body.rotation.z;keys.a=keys.w=false
   pos.set(X,0,Z);a=2.904;setDown();v=15;steer=0;const at=(q,l)=>[X-sin(a)*l+cos(a)*q,Z-cos(a)*l-sin(a)*q],wall=solid(...at(-3,8),...at(3,8),.01,true);for(let n=0;n<60&&!walk;n++)go(1);const fell=walk;go(60);offGrid(wall)
   out.push(['a delivery bike',{'rider off':+off,speed,lean,'thrown off':+fell,'lies at':ours.body.rotation.z},sat&&off&&speed>20&&lean>.2&&fell&&ours.body.rotation.z>1.2]);hero.tuck=null;again()}
  // a car whose people got out by themselves has its key in it still, so it takes less time, but some
  {const o=parked('sedan');o.run[3]=.5/16;o.parked=true;CITY.riders.storm(o,true);go(75);const how=garage.guard(o),n=steal();out.push(['a car with the key in it',{'has the':how,seconds:n/30},how==='key'&&n>60&&n<150&&!walk&&ours.kind==='sedan']);again()}
  parked('sedan');e(1);go(45);const at=CITY.breakin.state()?.phase;keys.w=true;go(1);keys.w=false;go(2);out.push(['walking away from the lock',{phase:at,on:CITY.breakin.on},at==='lock'&&!CITY.breakin.on&&walk&&!hero.held]);standing.pop();again()
  // a blow lets go of the car as well, and whoever attacks the player in the seat drags them out onto the ground. The screen says nothing about any of it
  const says=()=>{const box=document.getElementById('take9');return box.hidden?garage.hint.includes('E　')?garage.hint:'':box.textContent}
  {parked('hatch');let said=says();e(1);go(30);said+=says();const was=CITY.breakin.state()?.phase;CITY.combat.hurt(.1);go(2);said+=says()
   out.push(['a blow at the lock',{phase:was,on:CITY.breakin.on,'on the screen':said||'nothing'},was==='lock'&&!CITY.breakin.on&&walk&&!hero.held&&!said]);standing.pop();again()}
  for(const [kind,side] of ['hatch','supercar'].flatMap(k=>[[k,-1],[k,1]])){ // the doors of the supercar go up
   const o=parked(kind),w=FLEET[kind].half[0],at=(across,back)=>[X+side*across*c-back*s,Z-side*across*s-back*c],seen=new Set();stand(...at(w+.7,0));e(1)
   for(let n=0;CITY.breakin.on&&CITY.breakin.state().phase!=='start'&&n<300;n++)go(1)
   foe=CITY.carjack.someone(...at(w+1.2,2));people.push(foe);CITY.combat.involve(foe,true).wait=0
   for(let n=0;CITY.breakin.on&&n<300;n++){seen.add(CITY.breakin.state().phase);go(1)}
   const here=walk&&!hero.held&&!hero.lies&&standing.includes(o),hurt=CITY.combat.state().health<1;go(20)
   out.push([`dragged out of the ${side<0?'right':'left'} door of the ${kind}`,{phases:[...seen].join(' '),eye:cam.position.y-hero.y,away:hypot(person.x-X,person.z-Z)},here&&hurt&&seen.has('dragged')&&Math.abs(cam.position.y-hero.y-1.68)<.12&&!CITY.combat.blocked(person.x,person.z)])
   CITY.combat.release(foe);moveAway(foe);foe=null;standing.splice(standing.indexOf(o),1);again()}
  parked('taxi',.9);e(2);go(5);out.push(['tapping E at a taxi',{phase:passenger.phase,near:hypot(person.x-X,person.z-Z),mode:hero.mode},walk&&!!passenger.on&&hero.mode==='sit'&&ours.kind==='golf'])
  walk=false;go(2);again() // back in the Golf, which ends the ride
  parked('taxi',.9);e(20);go(100);out.push(['holding E at a taxi',{inside:+!walk,seats:garage.mine?.run[3]??0,near:hypot(person.x-X,person.z-Z)},ours.kind==='taxi'&&!walk])
  // the player's own car
  const from=(x,z)=>hypot(pos.x-x,pos.z-z)
  again();parked('hatch');steal();press('h',2)
  go(60);out.push(['H in another car does nothing',{moved:from(X,Z),left:garage.left.length,offered:+garage.missed},ours.kind==='hatch'&&!walk&&from(X,Z)<1&&garage.left.length===0&&!!garage.golf&&!garage.missed])
  again();parked('hatch');steal();e(1);stand(X+70*s,Z+70*c);press('h',2)
  out.push(['H on foot, 70 m away',{away:from(person.x,person.z),'from the edge of the road':roadAt(pos.x,pos.z)[0]},ours.kind==='golf'&&walk&&from(person.x,person.z)<25&&roadAt(pos.x,pos.z)[0]<0&&!carHit(pos.x,pos.z,a)&&garage.left.length===1])
  again();parked('sedan');steal();const there=CITY.places.find(p=>p.suburb&&hypot(p.x-X,p.z-Z)>2000);visit(there.id);go(2)
  out.push(['fast travel from another car',{away:from(there.x,there.z),left:garage.left.length},ours.kind==='sedan'&&!walk&&from(there.x,there.z)<1&&garage.left.length===0&&hypot(garage.golf.x-X,garage.golf.z-Z)<30])
  walk=true;person.set(pos.x+3,0,pos.z);visit(CITY.places.find(p=>p.suburb&&hypot(p.x-there.x,p.z-there.z)>2000).id);go(2)
  out.push(['fast travel on foot',{left:garage.left.length},ours.kind==='golf'&&!walk&&garage.left.length===1])
  return out})
 for(const [name,q,good] of results)console.log(good?'ok  ':'FAIL',name,Object.entries(q).map(([k,n])=>k+' '+(typeof n==='number'?n.toFixed(2):n)).join(', '))
 for(const m of errors)console.log('FAIL',m)
 await browser.close();process.exit(errors.length||results.some(r=>!r[2])?1:0)
})()
