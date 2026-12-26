// Looks for steps in the road surface where a bridge, a flyover or a ramp begins, ends or lies over another one. It goes along the
// middle of every street in both directions, metre by metre, and climbs onto raised roads by the same rule as a car (deckAt).
//
//   node tools/check_bumps.js                    the whole map, about a minute and a half
//   node tools/check_bumps.js --at x,z,radius    only the streets near a place
//
// A step where a street leaves a raised road is taken out by a line in tools/slip_roads.json and `node tools/slip_roads.js`. Not
// every one can be: where two ramps lie over each other at different heights the raised road itself has to change, in city/land.js.
const {open_,chromium,LAUNCH}=require('./check_solid.js')
const i=process.argv.indexOf('--at'),AT=i>0?process.argv[i+1].split(',').map(Number):null

// ---- runs in the page
function walk(at){
 const STEP=.3,found=[];let metres=0
 const go=(name,p)=>{let y=null,was=0,up=false
  for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],l=Math.hypot(c-a,d-b)
   for(let t=0;t<l;t++){const x=a+(c-a)*t/l,z=b+(d-b)*t/l,D=deckAt(x,z,y===null?99:y),g=gnd(x,z),h=D&&D.y>g-.1?D.y:g;metres++
    if(y!==null){const rise=h-y // 3 m and more: the street began on a flyover above it
     if(Math.abs(rise-was)>STEP&&Math.abs(rise)<3&&(D||up)){const o=found.find(o=>Math.hypot(o.x-x,o.z-z)<9)
      if(!o)found.push({x,z,rise:Math.abs(rise),name:name||'a street without a name'});else o.rise=Math.max(o.rise,Math.abs(rise))}
     was=Math.abs(rise)>STEP?0:rise}
    y=h;up=!!D}}}
 const all=(name,w,p)=>{if(p.length<2||at&&!p.some((q,i)=>i&&Math.min(q[0],p[i-1][0])<at[0]+at[2]&&Math.max(q[0],p[i-1][0])>at[0]-at[2]&&Math.min(q[1],p[i-1][1])<at[1]+at[2]&&Math.max(q[1],p[i-1][1])>at[1]-at[2]))return
  go(name,p);go(name,[...p].reverse())}
 for(const r of R)all(...r)
 CITY.streets(all)
 return {metres,found:found.filter(o=>!at||Math.hypot(o.x-at[0],o.z-at[1])<at[2]).sort((a,b)=>b.rise-a.rise)}}

;(async()=>{
 if(AT)AT[2]??=150
 const b=await chromium.launch(LAUNCH),p=await open_(b),{metres,found}=await p.evaluate(`(${walk})(${JSON.stringify(AT)})`);await b.close()
 for(const o of found)console.log(`${o.rise.toFixed(2)} m  ${o.name}  at ${o.x.toFixed(1)}, ${o.z.toFixed(1)}`)
 console.log(`${(metres/1000).toFixed(0)} km, ${found.length} steps`);process.exit(found.length?1:0)})()
