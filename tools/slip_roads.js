// Slip roads that leave a raised road while it is still up in the air. The map has them on the ground from their first metre, so
// they began at the foot of a wall. This gives each of them a ramp: level with the raised road as long as the two lie side by side,
// and then down to the ground in an even slope. Streets that branch off such a ramp climb with it. Writes city/slip-roads.js.
//
//   node tools/slip_roads.js          again after tools/city.py join or tools/flyovers.py, and after adding a place below
//
// Needs Playwright with Chromium. It opens the game without city/slip-roads.js, because it measures what is there without.
const {open_,chromium,LAUNCH}=require('./check_solid.js'),fs=require('fs'),FILE=__dirname+'/../city/slip-roads.js'

// where the step is, and a point of the street about 10 m further, in game metres. A fifth number: by how many metres from the start
// the ramp has to be down, where it would run on over a crossing
const PLACES=JSON.parse(fs.readFileSync(__dirname+'/slip_roads.json','utf8'))

// ---- runs in the page
function ramps(places,mine=[]){
 const STEEP=.075,rows=[],notes=[],near=(q,r)=>Math.hypot(q[0]-r[0],q[1]-r[1])
 const streets=[];CITY.streets((name,w,p)=>{if(p.length<2||!places.some(q=>p.some((r,i)=>i&&Math.min(r[0],p[i-1][0])<q[0]+250&&Math.max(r[0],p[i-1][0])>q[0]-250&&Math.min(r[1],p[i-1][1])<q[1]+250&&Math.max(r[1],p[i-1][1])>q[1]-250)))return // only those near
  const pts=[];for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[c,d]=p[i],l=Math.hypot(c-a,d-b);for(let t=0;t<l;t++)pts.push([a+(c-a)*t/l,b+(d-b)*t/l])}pts.push(p.at(-1).slice(0,2));streets.push({name,w,pts})})
 // the raised road at a spot, the one nearest to a height
 const deck=(x,z,y)=>{let best=null;for(const s of deckCells.at(x,z)){if(s.n<0)continue;const t=along(s,x,z);if(t!==t)continue;const v=deckTop(s,clamp(t,0,1),x,z);if(best===null||Math.abs(v-y)<Math.abs(best-y))best=v}return best}
 const ramp=(x,z)=>{let best=null,least=1e9;for(const r of rows)for(const q of r.run){const d=Math.hypot(q[0]-x,q[1]-z);if(d<r.w/2&&d<least){least=d;best=q[2]}}return best}
 const top=(x,z,y)=>{const a=deck(x,z,y),b=ramp(x,z);return a===null?b:b===null?a:Math.abs(a-y)<Math.abs(b-y)?a:b}
 const way=(p,i)=>{const a=p[Math.max(0,i-3)],b=p[Math.min(p.length-1,i+3)],l=near(a,b)||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l]}
 // the street from the raised road on, and those that go on from its end the same way
 const follow=(st,k,dir)=>{let line=dir>0?st.pts.slice(k):st.pts.slice(0,k+1).reverse(),used=[st]
  while(line.length<140){const end=line.at(-1),to=way(line,line.length-1),next=streets.filter(o=>!used.includes(o)).flatMap(o=>[[o,o.pts],[o,[...o.pts].reverse()]]).filter(([,p])=>near(p[0],end)<1.5&&way(p,0)[0]*to[0]+way(p,0)[1]*to[1]>.8)
   next.sort((a,b)=>Math.abs(a[0].w-st.w)-Math.abs(b[0].w-st.w));if(!next.length)break;used.push(next[0][0]);line=[...line,...next[0][1].slice(1)]}
  return line}
 const lay=(st,k,dir,where,most=1e9)=>{ // k: the last metre of the street that is still up
  const line=follow(st,Math.max(0,Math.min(st.pts.length-1,k-dir*4)),dir),w=st.w+.5;let y=null,held=0
  const run=line.map(([x,z],i)=>{const [a,b]=way(line,i),g=gnd(x,z)
   if(y===null)y=top(x,z,g+2)
   if(i-held<3&&i<24){let v=null;for(const o of i<9?[0,w/2-1.2,1.2-w/2]:[w/2-1.2,1.2-w/2]){const q=top(x-b*o,z+a*o,y);if(q!==null&&(v===null||Math.abs(q-y)<Math.abs(v-y)))v=q}
    if(v!==null&&v-g<7&&Math.abs(v-y)<.35){y=i?clamp(v,y-.09,y+.09):v;held=i;return [x,z,y,g]}}
   return [x,z,null,g]})
  const high=run[held][2]-run[held][3],L=Math.min(Math.max(12,1.5*high/STEEP),line.length-1-held,Math.max(12,most-held))
  for(let i=held+1;i<run.length;i++){const t=Math.min(1,(i-held)/L);run[i][2]=run[i][3]+high*(1-t*t*(3-2*t))}
  for(let i=0;i<held;i++)if(run[i][2]===null)run[i][2]=run[i-1]?.[2]??run[held][2]
  const kept=run.slice(0,held+Math.ceil(L)+1);rows.push({w,run:kept,name:st.name})
  notes.push(`${where} ${st.name||'slip road'}: ${high.toFixed(1)} m down in ${L.toFixed(0)} m, steepest ${Math.max(...kept.slice(1).map((q,i)=>Math.abs(q[2]-kept[i][2]))).toFixed(3)}, ${held} m level with the raised road`)}
 for(const [x,z,u,v,most] of places){let best=null
  for(const st of streets){let i=0,j=0;st.pts.forEach((q,n)=>{if(near(q,[x,z])<near(st.pts[i],[x,z]))i=n;if(near(q,[u,v])<near(st.pts[j],[u,v]))j=n});const d=near(st.pts[i],[x,z])+near(st.pts[j],[u,v]);if(i!==j&&(!best||d<best.d))best={d,st,i,dir:Math.sign(j-i)}}
  if(!best||best.d>4){notes.push(`${x},${z}: no street there`);continue}
  lay(best.st,best.i,best.dir,`${x},${z}`,most)}
 // streets that branch off the new ramps
 for(let round=0;round<3;round++){const from=rows.length
  for(const st of streets){let was=null
   for(let i=0;i<st.pts.length;i++){const [x,z]=st.pts[i],g=gnd(x,z),r=ramp(x,z),on=r!==null&&r-g>.35&&r-g<4.5,off=r===null&&deck(x,z,g)===null
    if(was!==null&&was.on&&off||was!==null&&was.off&&on){const k=on?i:i-1,dir=on?-1:1,q=st.pts[k],to=st.pts[Math.max(0,Math.min(st.pts.length-1,k+dir*12))]
     if(near(q,to)>5&&rows.length<60)lay(st,k,dir,`  then ${q.map(Math.round)}`);else notes.push(`  a step stays at ${q.map(Math.round)} ${st.name}`)}
    was={on,off}}}
  if(rows.length===from)break}
 return {notes,decks:rows.map(({w,run,name})=>{
  const p=run.filter((_,i)=>i%4===0||i===run.length-1).map(([x,z,y,g],i,l)=>[+x.toFixed(1),+z.toFixed(1),+(i===l.length-1?g:y-.02).toFixed(2),+Math.max(0,i===l.length-1?0:y-.02-g).toFixed(2)])
  return [+w.toFixed(1),p,[0,0,0,p.length-1],name]})}}

if(require.main===module)(async()=>{
 fs.writeFileSync(FILE,'')
 const b=await chromium.launch(LAUNCH),p=await open_(b),{notes,decks}=await p.evaluate(`(${ramps})(${JSON.stringify(PLACES)})`);await b.close()
 console.log(notes.join('\n'))
 fs.writeFileSync(FILE,`// The ramps of slip roads that leave a raised road while it is still up in the air, in the form of CITY.land.decks: width, [x, z,\n// height, height above the ground]. Made by tools/slip_roads.js from the places in tools/slip_roads.json. Loaded after city/land.js.\nCITY.land.decks.push(\n${decks.map(d=>JSON.stringify(d)).join(',\n')})\n`)})()
