// Finds buildings and garden walls that stand on the railway, so that trains run through them, tracks that lie across a
// street, and footbridges and raised roads where somebody could touch the live wires from above.
//
//   node tools/check_rails.js                    every line on the map, about a minute
//   node tools/check_rails.js --at x,z,radius    only what is near one spot, in game metres; this also looks at the
//                                              fences and walls that are drawn there by hand
//
// Needs Playwright with Chromium. It opens the game, loads the squares of the map with everything that city/*.js changes in
// them, and goes along every line a metre at a time, as wide as a train where trains run and as wide as the sleepers along
// other tracks. A siding that ends in a shed is as it should be, and so are roofs over the line. It ends with exit code 1
// if it finds something. After a new area, run it, then tools/rail_buildings.py, which mends most of what it finds.
//
// A track across a street is usually a siding that was lifted long ago and is still on the map. Look at pictures of the place:
// take it out in segments() of tools/city.py, or, where rails do lie in the tar, add the place to LEVEL in tools/rails.py.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{LAUNCH}=require('./check_solid.js')
const args=process.argv.slice(2),at=args[0]==='--at'?args[1].split(',').map(Number):null
// buildings that the line runs underneath, by where their middle is: Cape Town Station, the Grandstand of Newlands Stadium
const UNDER=[[3600,4210,560,960],[7755,7785,6065,6095]]

async function look([at,UNDER]){
 const tile=CITY.tile,seen=[],HALF={train:1.5,track:1.35},END=4,near=(x,z,r=0)=>!at||Math.hypot(x-at[0],z-at[1])<(at[2]||150)+r
 CITY.step=()=>{};CITY.tile=(area,i,j,data)=>{tile(area,i,j,data);seen.push([area,data])}
 for(const a of CITY.areas)await Promise.all(a.tiles.filter(([i,j])=>near((i+.5)*500,(j+.5)*500,360)).map(([i,j])=>new Promise(ok=>{const s=document.createElement('script');s.src=`city/${a.name}/${i}_${j}.js`;s.onload=s.onerror=()=>{s.remove();ok()};document.head.append(s)})))
 const {tracks,ways}=CITY.rails,cells=new Map(),key=(x,z)=>Math.floor(x/10)+','+Math.floor(z/10),middle=[];let metres=0
 for(const [kind,name,l] of [...ways.map(w=>['train',w[0],w[2]]),...tracks.map(t=>['track','a siding',t[1]])]){
  const all=l.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-l[i][0],q[1]-l[i][1]),0);let done=0
  for(let i=1;i<l.length;i++){const [a,b]=[l[i-1],l[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.01)continue
   const n=Math.max(1,Math.round(L)),x=(b[1]-a[1])/L,z=-(b[0]-a[0])/L
   for(let k=0;k<n;k++){const s=done+L*k/n,X=a[0]+(b[0]-a[0])*k/n,Z=a[1]+(b[1]-a[1])*k/n;if(!near(X,Z))continue
    middle.push([X,Z,kind,name]);if(kind==='track'&&(s<END||s>all-END))continue;metres++
    for(const e of [-1,0,1]){const q=[X+x*e*HALF[kind],Z+z*e*HALF[kind],kind,name],c=key(q[0],q[1]);if(!cells.has(c))cells.set(c,[]);cells.get(c).push(q)}}
   done+=L}}
 const out=[],told=new Set(),say=(what,x,z,hit,kind,name)=>{const k=what+Math.round(x)+Math.round(z);if(!told.has(k)){told.add(k);out.push({what,x:+x.toFixed(1),z:+z.toFixed(1),hit,kind,name})}}
 for(const [,data] of seen){
  for(const b of data.B||[]){if(b[5]==='roof'||b[5]==='grandstand')continue
   const xs=b[2].map(q=>q[0]),zs=b[2].map(q=>q[1]),x=xs.reduce((a,v)=>a+v)/xs.length,z=zs.reduce((a,v)=>a+v)/zs.length;if(UNDER.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d))continue
   const hits=[];for(let i=Math.floor(Math.min(...xs)/10);i<=Math.max(...xs)/10;i++)for(let j=Math.floor(Math.min(...zs)/10);j<=Math.max(...zs)/10;j++)for(const q of cells.get(i+','+j)||[])if(CITY.in(q[0],q[1],[b[2]]))hits.push(q)
   const run=hits.find(q=>q[2]==='train');if(run||hits.length>2)say('building '+(b[3]||b[5]||''),x,z,hits.length,...(run||hits[0]).slice(2))}
 }
 // garden walls as they are drawn, joined up from the stretches in the tables
 const it=CITY.joinWalls(seen.flatMap(([,data])=>data.walls||[]));let r;while(!(r=it.next()).done);
 for(const {a,b} of r.value.runs){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L*2);let hit=0,first
  for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n,c=[];for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)c.push(...cells.get(key(x+i*10,z+j*10))||[]);const q=c.find(q=>Math.hypot(q[0]-x,q[1]-z)<.7);if(q){hit++;first??=[x,z,q]}}
  if(first)say(`garden wall of ${L.toFixed(0)} m`,first[0],first[1],hit,first[2][2],first[2][3])}
 // tracks in the tar of a street, other than the real crossings and the bridges of the line
 const streets=new Map(),level=CITY.rails.level||[],part=(a,b,x,z)=>{const u=b[0]-a[0],v=b[1]-a[1],t=((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1),k=Math.max(0,Math.min(1,t));return [Math.hypot(a[0]+k*u-x,a[1]+k*v-z),t]}
 for(const r of [...R,...CITY.areas.flatMap(a=>a.R)])for(let i=1;i<r[2].length;i++){const [a,b]=[r[2][i-1],r[2][i]],m=r[1]/2;for(let x=Math.floor((Math.min(a[0],b[0])-m)/50);x<=(Math.max(a[0],b[0])+m)/50;x++)for(let z=Math.floor((Math.min(a[1],b[1])-m)/50);z<=(Math.max(a[1],b[1])+m)/50;z++){const c=x+','+z;if(!streets.has(c))streets.set(c,[]);streets.get(c).push([r,i])}}
 const across=new Map();for(const [x,z,kind,name] of middle){
  if(CITY.inDip?.(x,z)||level.some(([a,b,r])=>Math.hypot(a-x,b-z)<r)||(CITY.rails.over||[]).some(([a,b])=>part(a,b,x,z)[0]<16))continue
  for(const [r,i] of streets.get(Math.floor(x/50)+','+Math.floor(z/50))||[]){const [d,t]=part(r[2][i-1],r[2][i],x,z);if(d>r[1]/2-.3||t<0&&i===1||t>1&&i===r[2].length-1)continue
   const k=(r[0]||'street')+kind+Math.round(x/40)+','+Math.round(z/40);if(!across.has(k))across.set(k,{what:r[0]||'a street without a name',x:+x.toFixed(1),z:+z.toFixed(1),hit:0,kind,name,street:true});across.get(k).hit++;break}}
 out.push(...across.values())
 // the wires under footbridges and raised roads: nobody who stands on one may reach them
 const shocks=[],touch=(x,z,y,what)=>{if(at&&Math.hypot(x-at[0],z-at[1])>at[2]+20||shocks.some(q=>q.what===what&&Math.hypot(q.x-x,q.z-z)<6)||!CITY.liveWire(x,z,y,y+1.72,.3))return
  shocks.push({what,x:+x.toFixed(1),z:+z.toFixed(1),shock:true})}
 for(const [w,p] of CITY.rails.foot)for(let i=1;i<p.length;i++){const [a,b]=[p[i-1],p[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.01)continue
  for(let t=0;t<=l;t+=.3)for(let k=-1;k<=1;k+=.25){const o=k*(w/2-.35);touch(a[0]+((b[0]-a[0])*t-(b[1]-a[1])*o)/l,a[1]+((b[1]-a[1])*t+(b[0]-a[0])*o)/l,a[2]+(b[2]-a[2])*t/l,'footbridge')}}
 for(const [old,p] of CITY.rails.tracks)if(!old)for(let i=1;i<p.length;i++){const [a,b]=[p[i-1],p[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1
  for(let t=0;t<l;t+=.5){const x=a[0]+(b[0]-a[0])*t/l,z=a[1]+(b[1]-a[1])*t/l,d=deckAt(x,z,1e9);if(d&&!d.s.fill&&d.h>4)touch(x,z,d.y,d.s.name||'raised road')}}
 out.push(...shocks)
 return {out,squares:seen.length,metres}}

// fences and walls as they are drawn near a spot: none may cross a line that trains run on. Bridges are higher up
function drawn([x,z,r=150]){
 const out=[],told=new Set();build([x,z,r,r,0])
 for(const f of fenceWatch.sheets){if(f.house||f.leaf||(f.a0??f.low+gnd(f.x,f.z))-gnd(f.x,f.z)>3)continue
  const e=[f.u-f.x,f.v-f.z];if(Math.hypot(f.x-x,f.z-z)>r)continue
  for(const w of CITY.rails.ways)for(let i=1;i<w[2].length;i++){const [a,b]=[w[2][i-1],w[2][i]],q=[b[0]-a[0],b[1]-a[1]],D=e[0]*q[1]-e[1]*q[0];if(Math.abs(D)<1e-6)continue
   const t=((a[0]-f.x)*q[1]-(a[1]-f.z)*q[0])/D,u=((a[0]-f.x)*e[1]-(a[1]-f.z)*e[0])/D;if(t<0||t>1||u<0||u>1)continue
   const X=f.x+e[0]*t,Z=f.z+e[1]*t,k=Math.round(X/3)+','+Math.round(Z/3);if(!told.has(k)){told.add(k);out.push({what:'fence drawn by '+f.from,x:+X.toFixed(1),z:+Z.toFixed(1),hit:1,kind:'train',name:w[0]})}}}
 return out}

if(require.main===module)(async()=>{
 const browser=await chromium.launch(LAUNCH),page=await browser.newPage({viewport:{width:64,height:48}});page.setDefaultTimeout(0);page.on('pageerror',e=>console.error(e.message))
 await page.addInitScript(()=>{localStorage.setItem('cape-drive-graphics','low');window.requestAnimationFrame=()=>1})
 await page.goto('file://'+path.resolve(__dirname,'../index.html'))
 const {out,squares,metres}=await page.evaluate(look,[at,UNDER])
 if(at){const {watch,prepare}=require('./check_fences.js'),index=path.resolve(__dirname,'../index.html'),two=await browser.newPage({viewport:{width:64,height:48}});two.setDefaultTimeout(0)
  await two.addInitScript(`window.watchFences=${watch}`);await two.addInitScript(()=>{localStorage.setItem('cape-drive-graphics','low');window.requestAnimationFrame=()=>1})
  await two.route('**/index.html',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(index,'utf8').replace('\nfunction panel(','\nwatchFences();function panel(')}))
  await two.goto('file://'+index);await two.evaluate(prepare);out.push(...await two.evaluate(`(async()=>{const at=${JSON.stringify([at[0],at[1],at[2]||150])};await load([at[0],at[1],at[2],at[2],0]);return (${drawn})(at)})()`))}
 await browser.close()
 for(const f of out)console.log(f.shock?`${f.what} at ${f.x}, ${f.z}: the live wires are within reach`:`${f.what} at ${f.x}, ${f.z}: ${f.street?`${f.kind==='train'?'the '+f.name:f.name} lies across it`:f.kind==='train'?'trains of the '+f.name+' run through it':'stands on '+f.name} (${f.hit} points)`)
 console.log(`${squares} squares, ${(metres/1000).toFixed(1)} km of line, ${out.length?out.length+' to look at':'nothing on the rails, no track across a street, no wire within reach'}`);process.exitCode=out.length?1:0})()
