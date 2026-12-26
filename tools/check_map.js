// Looks at the whole map (M) and stops at anything drawn over the sea: streets, bridges and buildings outside the coast
// of the island. Run it after adding or changing an area, and look at the picture it saves.
//
//   node tools/check_map.js [picture.jpg]     (without a name the picture goes to the temporary folder)
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),os=require('os')
const out=process.argv[2]||path.join(os.tmpdir(),'cape-drive-map.jpg')
;(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
 const page=await browser.newPage({viewport:{width:1800,height:2000}})
 await page.addInitScript(()=>{window.requestAnimationFrame=()=>0})
 let faults=0;page.on('pageerror',e=>{faults++;console.log('error',e.message)})
 await page.goto('file://'+path.resolve(__dirname,'../index.html'),{waitUntil:'load',timeout:200000})
 // every square is read, so that the buildings of all areas are looked at
 const areas=await page.evaluate(()=>CITY.areas.map(a=>[a.name,a.tiles]))
 const found=await page.evaluate(()=>{
  // a grid over the coast, so that a point is only tried against the sides near its own height
  let rows=new Map(),at=z=>Math.floor(z/50)
  for(let p of CITY.coast)p.forEach((q,i)=>{let o=p[(i||p.length)-1];for(let k=at(Math.min(q[1],o[1]));k<=at(Math.max(q[1],o[1]));k++)rows.has(k)?rows.get(k).push([o,q]):rows.set(k,[[o,q]])})
  window.onLand=(x,z)=>{let odd=false;for(let [[a,b],[c,d]] of rows.get(at(z))||[])if((b>z)!==(d>z)&&x<a+(z-b)/(d-b)*(c-a))odd=!odd;return odd}
  window.offshore=(x,z)=>{if(onLand(x,z))return 0;let best=1e9;for(let k=-2;k<3;k++)for(let [[a,b],[c,d]] of rows.get(at(z)+k)||[]){let t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2||1)));best=Math.min(best,Math.hypot(a+t*(c-a)-x,b+t*(d-b)-z))}return best}
  let bad=new Map(),line=(area,name,p)=>{for(let i=1;i<p.length;i++){let [x,z]=p[i-1],[u,v]=p[i],l=Math.hypot(u-x,v-z)||1;for(let t=0;t<=l;t+=5){let X=x+(u-x)*t/l,Z=z+(v-z)*t/l,d=offshore(X,Z);if(d>4){let k=area+': '+(name||'a street without a name'),o=bad.get(k);if(!o)bad.set(k,o=[0,0,X,Z]);o[0]+=5;if(d>o[1]){o[1]=d;o[2]=X;o[3]=Z}}}}}
  for(let a of CITY.areas)for(let [n,,p] of a.R)line(a.name,n,p)
  return [...bad].map(([k,[l,d,x,z]])=>`${k}, about ${l} m, up to ${d>1e8?'more than 100':Math.round(d)} m out, at ${Math.round(x)},${Math.round(z)}`)})
 let houses=0,wet=[]
 for(const [name] of areas){
  const dir=path.resolve(__dirname,'../city',name);if(!fs.existsSync(dir))continue
  const rows=[];for(const f of fs.readdirSync(dir)){const text=fs.readFileSync(path.join(dir,f),'utf8'),from=text.indexOf('{'),q=JSON.parse(text.slice(from,text.lastIndexOf('}')+1));for(const b of q.B||[])rows.push(b[2])}
  houses+=rows.length
  wet.push(...await page.evaluate(([name,rows])=>rows.map(p=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length]).filter(([x,z])=>offshore(x,z)>4).map(([x,z])=>`${name}: a building at ${Math.round(x)},${Math.round(z)}`),[name,rows]))}
 // the map as the player sees it, zoomed out to the whole island
 const picture=await page.evaluate(()=>{
  let xs=CITY.coast[0].map(p=>p[0]),zs=CITY.coast[0].map(p=>p[1]),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs)
  CITY.photoMap=null // drawn, because the pictures from above may be older than a new area
  if(!atlasOpen)showAtlas(true);atlasView={x:(l+r)/2,z:(t+b)/2,k:Math.min(innerWidth/(r-l),innerHeight/(b-t))*.94};paintAtlas();return atlasSheet.toDataURL('image/jpeg',.9)})
 fs.writeFileSync(out,Buffer.from(picture.split(',')[1],'base64'))
 for(const s of [...found,...wet])console.log('over the sea:',s)
 console.log(`${areas.length} areas, ${houses} buildings, ${found.length} streets and ${wet.length} buildings over the sea. Picture: ${out}`)
 await browser.close();process.exit(found.length||wet.length||faults?1:0)})()
