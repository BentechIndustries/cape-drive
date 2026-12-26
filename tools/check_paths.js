// Walks the main paths of a mountain from end to end with the game's own legs, over the paths of the map (CITY.fine and the
// footpaths of the city squares), and says where they stop somebody.
//   node tools/check_paths.js                  # all of WALKS
//   node tools/check_paths.js saddle summit    # some of them
// Needs Playwright with Chromium. Each walk takes about a minute.
const {chromium}=require('playwright'),path=require('path')
const WALKS={ // where each begins and ends, and what it passes on the way
 saddle:[[4712,3420],[4413,4490],[4509,4712]],
 summit:[[4579,4756],[4630,4600],[5104,4300]],
 ravine:[[5856,6015],[5617,5900],[4937,5248],[4400,4880],[4509,4712]],
 contour:[[4937,5248],[5400,4760],[5680,4270],[6055,3845]],
 mowbray:[[6069,3860],[5830,3990],[5137,4035],[4680,4270]],
 kirstenbosch:[[4937,5248],[4600,6000],[4760,6600],[4860,6960]],
 woodcutters:[[5512,5246],[5150,5500],[4937,5248]],
 tracks:[[5560,6330],[5480,6430],[5480,5800],[5900,5200],[6060,4900],[6060,4500],[6060,3900]],
 blockhouse:[[4945,3337],[5600,3600],[6055,3845],[6460,3700],[6850,4000]]}
;(async()=>{
 const names=process.argv.slice(2);let list=Object.keys(WALKS).filter(n=>!names.length||names.includes(n))
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width:320,height:200}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('file://'+path.resolve(__dirname,'../index.html'),{timeout:180000})
 await page.waitForFunction(()=>typeof CITY!=='undefined'&&CITY.playable&&CITY.crash,null,{timeout:180000,polling:300})
 await page.evaluate(()=>CITY.playable);let bad=errors.length
 for(const name of list){
  const [ok,text]=await page.evaluate(stops=>{
   window.requestAnimationFrame=()=>0;renderer.render=()=>{};help.hidden=true;launching=paused=false;hour=12
   let dt=1/20;clock.getDelta=()=>dt;const h=onfoot.hero,key=p=>Math.round(p[0]*2)+','+Math.round(p[1]*2)
   const tick=(n,k={})=>{for(let i=0;i<n;i++){Object.assign(keys,k);draw()}}
   if(!window.pathNet){ // every point of every path, joined along the paths and where one ends at another
    let nodes=new Map,all=[],cells=new Map,cell=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8),node=q=>{let k=key(q);if(!nodes.has(k)){let n=[q,[],1e9,null];nodes.set(k,n);all.push(n);let c=cell(...q);if(!cells.has(c))cells.set(c,[]);cells.get(c).push(n)}return nodes.get(k)}
    let rows=[...CITY.fine.flatMap(f=>f.paths.map(p=>p[2])),...CITY.areas.flatMap(a=>[...a.P,...a.R].map(r=>r[2]))]
    for(let p of rows)for(let i=0;i<p.length;i++){let b=node(p[i]);if(!i)continue;let a=node(p[i-1]),l=hypot(a[0][0]-b[0][0],a[0][1]-b[0][1]),n=Math.max(1,Math.ceil(l/5)),was=a
     for(let k=1;k<=n;k++){let q=k===n?b:node([a[0][0]+(b[0][0]-a[0][0])*k/n,a[0][1]+(b[0][1]-a[0][1])*k/n]);was[1].push([q,l/n]);q[1].push([was,l/n]);was=q}}
    for(let a of all){let i=Math.floor(a[0][0]/8),j=Math.floor(a[0][1]/8);let reach=a[1].length<2?7:3.6;for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)for(let b of cells.get((i+u)+','+(j+v))||[])if(a!==b){let d=hypot(a[0][0]-b[0][0],a[0][1]-b[0][1]);if(d<reach){a[1].push([b,d+1]);b[1].push([a,d+1])}}}
    window.pathNet=all}
   let all=window.pathNet,close=p=>all.reduce((a,b)=>hypot(a[0][0]-p[0],a[0][1]-p[1])<hypot(b[0][0]-p[0],b[0][1]-p[1])?a:b),line=[],long=0
   for(let i=1;i<stops.length;i++){let A=close(stops[i-1]),Z=close(stops[i]);for(let n of all){n[2]=1e9;n[3]=null}A[2]=0
    let heap=[[0,A]],push=e=>{let i=heap.push(e)-1;while(i){let p=i-1>>1;if(heap[p][0]<=e[0])break;heap[i]=heap[p];i=p}heap[i]=e},pop=()=>{let t=heap[0],e=heap.pop(),n=heap.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=e[0])break;heap[i]=heap[c];i=c}heap[i]=e}return t}
    while(heap.length){let [d,q]=pop();if(d>q[2])continue;if(q===Z)break;for(let [r,l] of q[1])if(d+l<r[2]){r[2]=d+l;r[3]=q;push([r[2],r])}}
    if(Z[2]>1e8)return [false,`no way over the paths from ${stops[i-1]} to ${stops[i]}`];long+=Z[2];let part=[];for(let q=Z;q;q=q[3])part.unshift(q[0]);line.push(...part)}
   let [x,z]=line[0];walk=true;for(let k in keys)keys[k]=false;pos.set(x+6,0,z);person.set(x,0,z);vx=vy=vz=0;for(let i=0;i<40;i++)CITY.distance(x,z);CITY.step(x,z,0);onfoot.arrive();person.x=x;person.z=z;h.y=h.top=onfoot.floor(x,z,gnd(x,z)+1);h.grounded=true;onfoot.stay?.()
   let stuck=[],low=h.y,top=h.y,over=0
   for(let [x,z] of line){let best=1e9,still=0;for(;;){let dx=x-person.x,dz=z-person.z,d=hypot(dx,dz);if(d<1)break;if(d<best-.05){best=d;still=0}else if(++still>50){tick(1,{w:false,shift:false})
      let why=`${person.x.toFixed(0)},${person.z.toFixed(0)}`;if(stuck.at(-1)?.[1]!==why)stuck.push([1,why]);person.x=x;person.z=z;h.y=h.top=onfoot.floor(x,z,gnd(x,z)+1);h.grounded=true;break}
      yaw=Math.atan2(-dx,-dz);tick(1,{w:true,shift:true});top=Math.max(top,h.y);low=Math.min(low,h.y);if(CITY.combat.state().health<1){over++;CITY.combat.heal?.()}}
    if(stuck.length>12)break}
   tick(1,{w:false,shift:false})
   return [!stuck.length,`${Math.round(long)} m, between ${(low+5.9).toFixed(0)} and ${(top+5.9).toFixed(0)} m above the sea${stuck.length?', stopped at '+stuck.map(s=>s[1]).join(' '):''}${over?', hurt':''}`]},WALKS[name])
  console.log(ok?'ok  ':'BAD ',name.padEnd(14),text);if(!ok)bad++}
 for(const e of errors)console.log('BAD  error on the page:',e)
 await browser.close();process.exit(bad||errors.length?1:0)})()
