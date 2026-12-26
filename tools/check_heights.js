// Compares the buildings that were made by hand with the City's laser survey (city/heights.js), and lists those that are
// a storey or more too high or too low. Buildings of the rules follow the survey by themselves (city/levels.js).
//
//   node tools/check_heights.js                 every building on the map, some five minutes
//   node tools/check_heights.js 3700,200        only the 500 m square this spot is in, in game metres; more spots can follow
//
// Both heights are the mean of the roof above the mean of the ground, over the outline the map has. The survey is right to
// about 10 cm up to 13 m. Above that its number is worked out, and marked "worked out" here. Look at the building before
// changing one: it may have been built or rebuilt since 2023, or the outline takes in a yard or a second building.
//
// Needs Playwright with Chromium. JSON=file writes the list to a file too.
const {open_,chromium,LAUNCH}=require('./check_solid.js')
const LIMIT=2.4,WORKERS=+process.env.WORKERS||3,at=process.argv.slice(2).map(q=>q.split(',').map(v=>Math.floor(v/500)).join())

// ---- runs in the page
function prepare(){
 let roofs=[];const real=quad
 window.quad=function(s,q,n,...rest){if(n[1]>.2&&Array.isArray(s.p))roofs.push(q.map(v=>[...v]));return real(s,q,n,...rest)}
 const tables=[],survey=new Map,tile=CITY.tile,measured=CITY.measured
 const keep=(key,B)=>survey.set(key,B.map((b,i)=>({i,name:b[3],use:b[5],ring:b[2].map(p=>[...p]),tall:b.tall,towers:!!b.towers})))
 CITY.measured=(key,B)=>{measured(key,B);keep(key,B)}
 CITY.tile=(area,i,j,data)=>{tile(area,i,j,data);tables.push([area+'/'+i+'_'+j,i,j,data])}
 window.fetchAll=async near=>{ // near: only the squares round these
  for(let a of CITY.areas)await Promise.all(a.tiles.filter(([i,j])=>!near.length||near.some(q=>{let [u,v]=q.split(',');return Math.abs(u-i)<2&&Math.abs(v-j)<2})).map(([i,j])=>new Promise(ok=>{let s=document.createElement('script');s.src=`city/${a.name}/${i}_${j}.js`;s.onload=s.onerror=()=>{s.remove();ok()};document.head.append(s)})))
  let own=new Map();for(let b of B){let [x,z]=b[2][0],k=Math.floor(x/500)+','+Math.floor(z/500);own.has(k)?own.get(k).push(b):own.set(k,[b])}
  for(let [k,B] of own){let [i,j]=k.split(',').map(Number),key='Sea Point/'+k // these were measured before this ran: their rows still have it
   survey.set(key,B.filter(b=>b.front||b.draw).map((b,n)=>({i:n,name:b[3],use:b[5],ring:b[2],tall:b.tall,towers:!!b.towers})));tables.push([key,i,j,{B}])}
  let once=new Map(tables.map(t=>[t[0],t]));tables.splice(0,tables.length,...once.values());tables.sort((a,b)=>a[0]<b[0]?-1:1)
  return tables.map(t=>t.slice(0,3))}
 const over=(q,x,z)=>{ // the height of a face right above or below a spot, or nothing
  for(let k=1;k<q.length-1;k++){let [a,b,c]=[q[0],q[k],q[k+1]],d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);if(Math.abs(d)<1e-6)continue
   let u=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d,v=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d;if(u>=-1e-6&&v>=-1e-6&&u+v<=1+1e-6)return u*a[1]+v*b[1]+(1-u-v)*c[1]}}
 window.compare=n=>{
  let [key,,,data]=tables[n],was=[bins,plaques],rows=survey.get(key)||[];roofs=[];bins=new Map();plaques=new T.Group()
  try{for(let b of data.B)raise(b);for(let l of data.local||[])l[3]()}finally{[bins,plaques]=was}
  blocks.length=furniture.length=lights9.length=yardPlants.length=shopfronts.length=0;batches.clear();for(let k in signQuads)signQuads[k].length=0;for(let k in lines)lines[k].length=0
  let cells=new Map;for(let q of roofs){let X=q.map(v=>v[0]),Z=q.map(v=>v[2]);for(let i=Math.floor(Math.min(...X)/10);i<=Math.floor(Math.max(...X)/10);i++)for(let j=Math.floor(Math.min(...Z)/10);j<=Math.floor(Math.max(...Z)/10);j++){let k=i+','+j;cells.has(k)?cells.get(k).push(q):cells.set(k,[q])}}
  let out=[]
  for(let s of rows){
   if(!s.tall||s.towers)continue
   let X=s.ring.map(p=>p[0]),Z=s.ring.map(p=>p[1]),x0=Math.min(...X),x1=Math.max(...X),z0=Math.min(...Z),z1=Math.max(...Z),step=Math.max(.8,Math.min(x1-x0,z1-z0)/12),n=0,ground=0,hits=[],hand=0,rule=0,row=null
   for(let x=x0+step/2;x<x1;x+=step)for(let z=z0+step/2;z<z1;z+=step){if(!inside(x,z,s.ring))continue
    n++;let g=gnd(x,z),y=-1e9;ground+=g
    let b=data.B.find(b=>inside(x,z,b[2]));if(b){if(b.draw||b.front){hand++;row=b}else rule++}
    for(let q of cells.get(Math.floor(x/10)+','+Math.floor(z/10))||[]){let h=over(q,x,z);if(h>y)y=h}
    if(y>g+1.6)hits.push(y)}
   if(n<12||rule>n*.3||hits.length<n*.7)continue
   let made=hits.reduce((a,b)=>a+b,0)/hits.length-ground/n,x=X.reduce((a,b)=>a+b)/X.length,z=Z.reduce((a,b)=>a+b)/Z.length
   out.push({key,i:s.i,name:row?.[3]||s.name||'',use:s.use,x:Math.round(x),z:Math.round(z),area:Math.round(n*step*step),made:+made.toFixed(1),survey:s.tall,covered:+(hits.length/n).toFixed(2),drop:+(Math.max(...s.ring.map(p=>gnd(...p)))-Math.min(...s.ring.map(p=>gnd(...p)))).toFixed(1),kind:row?row.draw?'draw':'front':'other',floors:row?.[0],given:row?.front?.floors||0})}
  roofs=[];return out}}

(async()=>{
 let b=await chromium.launch(LAUNCH),all=[],errors=[],next=0
 await Promise.all(Array.from({length:WORKERS},async()=>{
  let p=await open_(b);await p.evaluate(prepare);let list=await p.evaluate(near=>fetchAll(near),at)
  for(let n;(n=next++)<list.length;)if(!at.length||at.includes(list[n][1]+','+list[n][2]))all.push(...await p.evaluate(n=>compare(n),n))
  errors.push(...p.errors)}))
 await b.close()
 let off=all.filter(o=>Math.abs(o.made-o.survey)>=LIMIT).sort((a,b)=>Math.abs(b.made-b.survey)-Math.abs(a.made-a.survey))
 for(let o of off)console.log(`${(o.made-o.survey>0?'+':'')+(o.made-o.survey).toFixed(1)} m  made ${o.made}, survey ${o.survey}${o.survey>13?' (worked out)':''}  at ${o.x}, ${o.z}  ${o.area} m2  ${o.kind} ${o.floors??''}  ${o.name}`)
 for(let e of errors)console.log('page error:',e)
 console.log(`${all.length} buildings made by hand, ${off.length} a storey or more off`)
 if(process.env.JSON)require('fs').writeFileSync(process.env.JSON,JSON.stringify(all))
 process.exit(errors.length?1:0)})()
