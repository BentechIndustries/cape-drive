// Walks up the steps of the lower cable station, rides a cabin to the top, walks out on to Table Mountain and rides down again.
// With "paths" it walks up Platteklip Gorge and from the upper station to Maclear's Beacon instead. Each takes about a minute.
//   node tools/check_cableway.js [paths]
// Needs Playwright with Chromium.
const {chromium}=require('playwright'),path=require('path')
;(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('file://'+path.resolve(__dirname,'../index.html'),{timeout:180000})
 await page.waitForFunction(()=>typeof CITY!=='undefined'&&CITY.playable&&CITY.crash,null,{timeout:180000,polling:300})
 await page.evaluate(()=>CITY.playable)
 const results=await page.evaluate(paths=>{
  window.requestAnimationFrame=()=>0;renderer.render=()=>{};help.hidden=true;launching=paused=false;hour=12
  let dt=1/20;clock.getDelta=()=>dt;const h=onfoot.hero,out=[],[one,two]=CITY.cableway.cabins
  const tick=(n,k={})=>{for(let i=0;i<n;i++){Object.assign(keys,k);draw()}}
  const put=(x,z)=>{walk=true;for(let k in keys)keys[k]=false;pos.set(x+6,0,z);person.set(x,0,z);vx=vy=vz=0;for(let i=0;i<40;i++)CITY.distance(x,z);CITY.step(x,z,0);onfoot.arrive();person.x=x;person.z=z;h.y=h.top=onfoot.floor(x,z,gnd(x,z)+1);h.grounded=true;onfoot.settle()}
  const here=()=>`${person.x.toFixed(1)}, ${person.z.toFixed(1)} at ${h.y.toFixed(1)} m`
  // walks from point to point; false when it does not get there
  const go=(line,near=.35,run=false)=>{for(let [x,z] of line){let best=1e9,stuck=0;for(;;){let dx=x-person.x,dz=z-person.z,d=hypot(dx,dz);if(d<near)break;if(d<best-.05){best=d;stuck=0}else if(++stuck>60){tick(1,{w:false,shift:false});return false}yaw=Math.atan2(-dx,-dz);pitch=0;tick(1,{w:true,shift:run})}}tick(1,{w:false,shift:false});return true}
  const fine=()=>CITY.combat.state().health===1
  if(paths){
   put(2843,4352);let walkOf=(name,from,to)=>{ // the way with the fewest metres over the paths of the map
    let nodes=new Map,key=p=>Math.round(p[0]*2)+','+Math.round(p[1]*2),all=[];for(let [,,p] of CITY.table.paths)p.forEach((q,i)=>{let k=key(q);if(!nodes.has(k)){nodes.set(k,[q,[],1e9,null]);all.push(nodes.get(k))}if(i){let a=nodes.get(key(p[i-1])),b=nodes.get(k),d=hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]);a[1].push([b,d]);b[1].push([a,d])}})
    for(let a of all)for(let b of all)if(a!==b&&a[1].length===1&&hypot(a[0][0]-b[0][0],a[0][1]-b[0][1])<3){a[1].push([b,1]);b[1].push([a,1])} // ends that meet another path along its length
    let close=p=>all.reduce((a,b)=>hypot(a[0][0]-p[0],a[0][1]-p[1])<hypot(b[0][0]-p[0],b[0][1]-p[1])?a:b),A=close(from),Z=close(to),open=new Set([A]);A[2]=0
    while(open.size){let q=[...open].reduce((a,b)=>a[2]<b[2]?a:b);open.delete(q);if(q===Z)break;for(let [r,d] of q[1])if(q[2]+d<r[2]){r[2]=q[2]+d;r[3]=q;open.add(r)}}
    if(Z[2]>1e8){out.push([name,'no way over the paths',false]);return}
    let line=[];for(let q=Z;q;q=q[3])line.unshift(q[0]);put(...line[0]);let low=h.y,ok=go(line,.7,true);out.push([name,`${Math.round(Z[2])} m, from ${low.toFixed(0)} m to ${here()}`,ok&&fine()])}
   walkOf('Platteklip Gorge',[2849,4361],[2093,5095]);walkOf("to Maclear's Beacon",[1677,4634],[3747,5638]);return out}
  // nothing of the mountain is in the way of the cabins between the stations
  {let low=1e9,where='';for(let i=0;i<=1200;i++){let t=.006+.988*i/1200;for(let side of [-1,1]){let q=CITY.cableway.lineAt(t,side);for(let [u,v] of [[0,0],[2.2,0],[-2.2,0],[0,2.2],[0,-2.2]]){let free=q.y-.42-gnd(q.x+u,q.z+v);if(free<low){low=free;where=`${low.toFixed(1)} m over the ground at ${q.x.toFixed()}, ${q.z.toFixed()}`}}}}out.push(['free way for the cabins',where,low>1])}
  // the second cabin stands below while the first is on top
  CITY.cableway.set(150+1);put(1680.4,3570.5);CITY.cableway.set(150+1)
  let IN=[[1680.4,3575],[1680.4,3583.2],[1688.3,3583.2],[1688.3,3585.1],[1679.8,3585.1]],UP=[[1674.2,3584.6],[1674.2,3587.2],[1682.6,3587.2],[1687.4,3590.5],[1687.4,3595.4],[1688.6,3596.6]]
  out.push(['in at the ivy wall',here(),go(IN.slice(0,2))]);out.push(['up to the terrace',here(),go([IN[2],[1688.1,3579.5]])&&Math.abs(h.y-333.4)<.2]);out.push(['up to the hall',here(),go([[1688.1,3583],...IN.slice(3),[1677.8,3585.2]])&&h.y>336.9])
  CITY.cableway.set(150+1);out.push(['up to the gallery',here(),go(UP)&&h.y>340.3])
  CITY.cableway.set(150+1);tick(2);out.push(['into the cabin',here(),go([[1688.6,3599]])&&onfoot.carrier===two])
  CITY.cableway.set(150+27);let spot=()=>hypot(person.x-two.x,person.z-two.z).toFixed(2),was=spot(),lost=false;for(let i=0;i<151*20&&!lost;i++){tick(1);lost=onfoot.carrier!==two}
  tick(30);out.push(['the ride up',`${here()}, ${was} and ${spot()} m from the middle`,!lost&&Math.abs(h.y-1060.3)<.2&&fine()])
  let U=[[1664,4574.6],[1662,4590],[1660.6,4601.4],[1663.6,4606]];out.push(['out of the station',here(),go(U)]);out.push(['stands on the mountain',here(),Math.abs(h.y-gnd(person.x,person.z))<.6])
  CITY.cableway.set(2*178-20);tick(2);let back=go([[1660.6,4601.4],[1662,4590],[1664,4576],[1664,4571.6]]);out.push(['back into the cabin',here(),back&&onfoot.carrier===two])
  CITY.cableway.set(2*178-1);for(let i=0;i<152*20;i++)tick(1);out.push(['the ride down',here(),Math.abs(h.y-340.4)<.2&&fine()]);out.push(['out below',here(),go([...UP.slice().reverse(),...IN.slice(0,4).reverse(),[1680.4,3571]])])
  CITY.cableway.set(75);tick(5);put(1680.4,3570.5);go([...IN,...UP]);out.push(['the gate is shut',here(),!go([[1688.6,3599.5]])])
  return out},process.argv[2]==='paths')
 for(const [name,text,ok] of results)console.log(ok?'ok  ':'BAD ',name.padEnd(26),text)
 for(const e of errors)console.log('BAD  error on the page:',e)
 await browser.close();process.exit(errors.length||results.some(q=>!q[2])?1:0)})()
