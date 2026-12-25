// Walks up every public flight of steps (city/flights.js) and looks for what is in the way: a building, a road, a wall, a
// post or a tree.
//
//   node tools/check_steps.js              every flight, about ten minutes
//   node tools/check_steps.js 1/9          only the first ninth, one to two minutes. Three parts can run at the same time
//   node tools/check_steps.js --at x,z,r   only those within r metres of a spot, in game metres
//
// Needs Playwright with Chromium. It ends with exit code 1 if a flight is blocked, runs into a building or lies in a road.
const {open_,chromium,LAUNCH}=require('./check_solid.js'),args=process.argv.slice(2),flag=args.indexOf('--at')
const near=flag<0?null:args[flag+1].split(',').map(Number),[part,parts]=(args.find(a=>/^\d+\/\d+$/.test(a))||'1/1').split('/').map(Number)

// ---- runs in the page
async function walkUp(k){
 const row=CITY.flights.rows[k],half=row[0]/2,seen={house:0,road:0,shut:[],plants:0,L:0,steps:0}
 const go=async(x,z)=>{walk=true;person.set(x,gnd(x,z),z);let calm=0;const start=performance.now()
  while(calm<4&&performance.now()-start<40000){CITY.hurry();CITY.step(x,z,.5);await new Promise(r=>setTimeout(r,1));calm=CITY.ready(x,z)&&CITY.status().jobs<=1?calm+1:0}}
 for(let i=3;i<row.length;i+=2)if(!CITY.flights.laid[k])await go(row[i],row[i+1])
 for(const {line,steps} of CITY.flights.laid[k]||[]){ // in parts where a street, a house or the edge of the game cuts it
  const at=[0];for(let i=1;i<line.length;i++)at.push(at[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
  const L=at.at(-1),spot=(s,o)=>{let i=1;while(i<at.length-1&&at[i]<s)i++;const [a,b]=line[i-1],[c,d]=line[i],l=at[i]-at[i-1]||1,t=(s-at[i-1])/l,x=(c-a)/l,z=(d-b)/l;return [a+(c-a)*t-o*z,b+(d-b)*t+o*x]}
  seen.L+=L;seen.steps+=steps;seen.at??=spot(L/2,0);if(!steps)continue
  for(let from=0;from<L;from+=120){ // a long flight is longer than what is drawn round one spot
   await go(...spot(Math.min(L,from+60),0))
   for(let s=from+.1;s<Math.min(L,from+120);s+=.3){
    let free=false
    for(const o of [0,-half+.4,half-.4]){
     const [x,z]=spot(s,o),d=deckAt(x,z,1e9),y=d?d.y:gnd(x,z)
     if(!o){if(houseAt(x,z))seen.house++;if(roadAt(x,z)[0]<.1&&d)seen.road++;if(CITY.plantsNear(x,z,.35).length)seen.plants++}
     if(!free&&!as(y,()=>circleHit(x,z,.28)))free=true}
    if(!free)seen.shut.push(spot(s,0).map(v=>+v.toFixed(1)))}}}
 return seen}

(async()=>{
 const b=await chromium.launch(LAUNCH),p=await open_(b);await p.evaluate(`window.walkUp=${walkUp}`)
 let list=await p.evaluate(()=>CITY.flights.rows.map((r,k)=>[k,r[3],r[4]]))
 list=near?list.filter(q=>Math.hypot(q[1]-near[0],q[2]-near[1])<(near[2]||50)):list.sort((a,b)=>Math.floor(a[1]/250)-Math.floor(b[1]/250)||a[2]-b[2]).filter((_,i,l)=>Math.floor(i*parts/l.length)===part-1)
 let bad=0,flat=0,none=0,steps=0
 for(const [k] of list){
  const r=await p.evaluate(k=>walkUp(k),k),say=[];if(!r.at){none++;continue}if(!r.steps){flat++;continue}
  steps+=r.steps
  if(r.house>1)say.push(`${(r.house*.3).toFixed(1)} m in a building`)
  if(r.road>1)say.push(`${(r.road*.3).toFixed(1)} m in a road`)
  if(r.shut.length)say.push(`blocked at ${r.shut.slice(0,4).map(q=>q.join(', ')).join('; ')}${r.shut.length>4?' and on':''}`)
  if(r.plants)say.push(`${r.plants} plants on it`)
  if(say.length){bad++;console.log(`flight ${k} at ${r.at.map(v=>v.toFixed(1)).join(', ')}, ${r.L.toFixed(0)} m, ${r.steps} steps: ${say.join('; ')}`)}}
 for(const e of p.errors)console.log('error',e)
 console.log(`${list.length} flights: ${none} beyond the edge of the game or without room, ${flat} on level ground, ${list.length-none-flat} that climb with ${steps} steps, ${bad} of them with something in the way`)
 await b.close();process.exit(bad||p.errors.length?1:0)})()
