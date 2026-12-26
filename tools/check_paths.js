// Walks over the paths of a mountain from one place to another, the shortest way there is, and says where somebody gets stuck,
// falls or leaves the path. For all paths that city/paths.js draws. A kilometre takes some ten seconds.
//   node tools/check_paths.js x,z x,z [x,z ...]      from the path nearest to the first place to that nearest to the next, and on
// Needs Playwright with Chromium.
const {chromium}=require('playwright'),path=require('path'),places=process.argv.slice(2).map(a=>a.split(',').map(Number))
if(places.length<2||places.some(p=>p.length!==2||p.some(isNaN))){console.log('node tools/check_paths.js x,z x,z [x,z ...]');process.exit(2)}
const walkThem=places=>{
 window.requestAnimationFrame=()=>0;renderer.render=()=>{};help.hidden=true;launching=paused=false;hour=12
 clock.getDelta=()=>1/20;const h=onfoot.hero,out=[]
 const tick=(n,k={})=>{for(let i=0;i<n;i++){Object.assign(keys,k);draw()}}
 const put=(x,z)=>{walk=true;for(let k in keys)keys[k]=false;pos.set(x+6,0,z);person.set(x,0,z);vx=vy=vz=0;for(let i=0;i<40;i++)CITY.distance(x,z);CITY.step(x,z,0);onfoot.arrive();person.x=x;person.z=z;h.y=h.top=onfoot.floor(x,z,gnd(x,z)+1);h.grounded=true;onfoot.settle()}
 const here=()=>`${person.x.toFixed(0)}, ${person.z.toFixed(0)} at ${h.y.toFixed(0)} m`
 let nodes=new Map,key=p=>Math.round(p[0]*2)+','+Math.round(p[1]*2),all=[]
 for(let [,,p] of [...CITY.fine.filter(t=>t!==CITY.table).flatMap(t=>t.paths),...CITY.trails||[]])p.forEach((q,i)=>{let k=key(q);if(!nodes.has(k)){nodes.set(k,[q,[],1e9,null]);all.push(nodes.get(k))}if(i){let a=nodes.get(key(p[i-1])),b=nodes.get(k),d=hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]);a[1].push([b,d]);b[1].push([a,d])}})
 for(let a of all)if(a[1].length===1)for(let b of all)if(a!==b&&hypot(a[0][0]-b[0][0],a[0][1]-b[0][1])<4){a[1].push([b,1]);b[1].push([a,1])} // ends that meet another path along its length
 let close=p=>all.reduce((a,b)=>hypot(a[0][0]-p[0],a[0][1]-p[1])<=hypot(b[0][0]-p[0],b[0][1]-p[1])?a:b)
 for(let leg=1;leg<places.length;leg++){
  for(let a of all){a[2]=1e9;a[3]=null}
  let A=close(places[leg-1]),Z=close(places[leg]),open=new Set([A]),name=`${A[0].map(Math.round)} to ${Z[0].map(Math.round)}`;A[2]=0
  while(open.size){let q=null;for(let o of open)if(!q||o[2]<q[2])q=o;open.delete(q);if(q===Z)break;for(let [r,d] of q[1])if(q[2]+d<r[2]){r[2]=q[2]+d;r[3]=q;open.add(r)}}
  if(Z[2]>1e8){out.push([name,'no way over the paths',false]);continue}
  let line=[];for(let q=Z;q;q=q[3])line.unshift(q[0]);put(...line[0]);let from=h.y,bad=''
  for(let [x,z] of line){let best=1e9,stuck=0;while(!bad){let dx=x-person.x,dz=z-person.z,d=hypot(dx,dz);if(d<.8)break;if(d<best-.05){best=d;stuck=0}else if(++stuck>60){bad='stuck on the way to '+[x,z].map(Math.round);break}yaw=Math.atan2(-dx,-dz);pitch=0;tick(1,{w:true,shift:true})}if(!bad&&CITY.combat.state().health<1)bad='hurt';if(bad)break}
  tick(1,{w:false,shift:false});out.push([name,`${Math.round(Z[2])} m, from ${from.toFixed(0)} m to ${here()} ${bad}`,!bad])}
 return out}
;(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width:320,height:180}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(900000)
 await page.goto('file://'+path.resolve(__dirname,'../index.html'),{timeout:180000})
 await page.waitForFunction(()=>typeof CITY!=='undefined'&&CITY.playable&&CITY.crash,null,{timeout:180000,polling:300});await page.evaluate(()=>CITY.playable)
 const results=await page.evaluate(walkThem,places)
 for(const [name,text,ok] of results)console.log(ok?'ok  ':'BAD ',name.padEnd(32),text)
 for(const e of errors)console.log('BAD  error on the page:',e)
 await browser.close();process.exit(errors.length||results.some(q=>!q[2])?1:0)})()
