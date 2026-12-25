// Can the player get out of the car wherever a game can begin or fast travel goes? At every such place it waits for the
// streets to be there, lets the traffic drive for a while, gets out through the E key and walks away. Run it after adding a
// suburb: node tools/check_starts.js     (add part of a name for only that one, and a number for the tries at each, 8 if left out)
// Needs Playwright with Chromium. It ends with exit code 1 if the player was stuck anywhere.
const {open_,chromium,LAUNCH}=require('./check_solid.js')
const args=process.argv.slice(2),tries=+args.find(v=>+v)||8,only=args.find(v=>!+v)||''
;(async()=>{
 const browser=await chromium.launch(LAUNCH),page=await open_(browser);let bad=0
 const pins=await page.evaluate(()=>{CITY.chooser?.leave();start9();return atlasPins.filter(p=>p[5]).map(p=>p[2])})
 for(const name of pins.filter(n=>n.toLowerCase().includes(only.toLowerCase()))){
  const {stuck,at}=await page.evaluate(async([name,tries])=>{
   const wait=ms=>new Promise(r=>setTimeout(r,ms)),stuck=[],pin=atlasPins.find(p=>p[5]&&p[2]===name);let at
   for(let n=0;n<tries;n++){
    visit(pin[3],pin);arriving=0;const x=walk?person.x:pos.x,z=walk?person.z:pos.z;at=[Math.round(pos.x),Math.round(pos.z),walk?'on foot':nearest(pos.x,pos.z)[1]]
    for(let calm=0,end=performance.now()+6e4;calm<6&&performance.now()<end;){CITY.hurry();CITY.step(x,z,.5);calm=CITY.settled(x,z)&&!CITY.status().jobs?calm+1:0;await wait(calm?20:2)}
    setDown();for(let t=0;t<2+n*3;t+=.05)driveCity(.05,x,z)
    if(!walk)enter()
    if(!walk){stuck.push('cannot get out');continue}
    // walk away in the best of eight directions
    const far=Math.max(...[0,1,2,3,4,5,6,7].map(k=>{const r=k*PI/4;return 8*as(onfoot.hero.y,()=>clearPath(person.x,person.z,person.x+8*sin(r),person.z+8*cos(r),.3))}))
    if(far<6||!onfoot.inBounds(person.x,person.z))stuck.push('shut in after '+far.toFixed(1)+' m')}
   return {stuck,at}},[name,tries])
  console.log(stuck.length?'STUCK ':'ok    ',name.padEnd(24),at.join(', '),stuck.length?`${stuck.length} of ${tries}: ${[...new Set(stuck)].join('; ')}`:'');bad+=stuck.length}
 console.log(bad?`${bad} times stuck`:`${pins.length} places, ${tries} tries at each: always out of the car`)
 await browser.close();process.exit(bad?1:0)})()
