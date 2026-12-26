// Walks paths of the mountains from end to end (CITY.fine and CITY.trails), and drives the tarred ones both ways. Says where somebody
// gets stuck, falls or is hurt, and goes on behind it. All paths of one name are taken, however many pieces they have.
//   node tools/check_trails.js "Elephant's Eye Trail" "Alfies path" ...
//   node tools/check_trails.js --drive "Constantiaberg Mast Road"
//   node tools/check_trails.js --way "from the road to the cave" x,z x,z        the shortest way over all paths between two points
// About 4 km a minute. Needs Playwright with Chromium.
const {chromium}=require('playwright'),path=require('path')
;(async()=>{
 const args=process.argv.slice(2),browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width:320,height:200}}),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>m.text().startsWith('..')&&console.log(m.text()))
 await page.goto('file://'+path.resolve(__dirname,'../index.html'),{timeout:180000})
 await page.waitForFunction(()=>typeof CITY!=='undefined'&&CITY.playable&&CITY.crash,null,{timeout:180000,polling:300})
 await page.evaluate(()=>CITY.playable)
 const bad=await page.evaluate(async args=>{
  window.requestAnimationFrame=()=>0;renderer.render=()=>{};composeFrame=()=>{};help.hidden=true;launching=paused=false;hour=12
  let dt=1/20,bad=0;clock.getDelta=()=>dt;const h=onfoot.hero,all=[...CITY.fine.flatMap(f=>f.paths),...CITY.trails||[]],say=t=>console.log('.. '+t),at=()=>`${person.x.toFixed(0)}, ${person.z.toFixed(0)}`
  const tick=(n,k={})=>{Object.assign(keys,k);for(let i=0;i<n;i++)draw()},still=()=>{for(let k in keys)keys[k]=false}
  const long=l=>l.reduce((s,q,i)=>i?s+hypot(q[0]-l[i-1][0],q[1]-l[i-1][1]):0,0)
  const even=(l,d)=>{let out=[l[0]];for(let i=1;i<l.length;i++){let [a,b]=[l[i-1],l[i]],n=Math.max(1,Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/d));for(let k=1;k<=n;k++)out.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return out}
  const put=(x,z,[u,w]=[x-1,z])=>{walk=true;still();let l=hypot(u-x,w-z)||1;pos.set(x-(u-x)/l*14,0,z-(w-z)/l*14);person.set(x,0,z);vx=vy=vz=0;for(let i=0;i<40;i++)CITY.distance(x,z);CITY.step(x,z,0);onfoot.arrive();person.x=x;person.z=z;h.y=h.top=onfoot.floor(x,z,gnd(x,z)+1);h.grounded=true;onfoot.settle()}
  const stroll=l=>{let stops=[],life=CITY.combat.state().health;l=even(l,4);put(...l[0],l[1]);for(let i=1;i<l.length;i++){let [x,z]=l[i],best=1e9,stuck=0;for(;;){let dx=x-person.x,dz=z-person.z,d=hypot(dx,dz);if(d<.9)break;if(d<best-.05){best=d;stuck=0}else if(++stuck>50){stops.push(at());put(x,z,l[i+1]);break}yaw=Math.atan2(-dx,-dz);pitch=0;tick(1,{w:true,shift:true})}
    let now=CITY.combat.state().health;if(now<life-.01)stops.push('hurt at '+at());life=now}still();return stops}
  const drive=l=>{let stops=[],p=even(l,3),i=0,wait=0,far=0,top=0;walk=false;let set=k=>{let [x,z]=p[k],q=p[Math.min(p.length-1,k+2)];still();v=0;pos.set(x,0,z);a=Math.atan2(-(q[0]-x),-(q[1]-z));setDown();for(let n=0;n<40;n++)CITY.distance(x,z);CITY.step(x,z,0)};set(0)
   for(let n=0;n<60000&&i<p.length-3;n++){while(i<p.length-1&&hypot(p[i][0]-pos.x,p[i][1]-pos.z)<Math.max(4,v*.45))i++
    let [x,z]=p[i],turn=Math.atan2(-(x-pos.x),-(z-pos.z))-a;turn=Math.atan2(sin(turn),cos(turn));tick(1,{w:v<7,s:v>10,a:turn>.04,d:turn<-.04});top=Math.max(top,Math.abs(v))
    let off=Math.min(...p.slice(Math.max(0,i-8),i+3).map(q=>hypot(q[0]-pos.x,q[1]-pos.z)));far=Math.max(far,off);if(Math.abs(v)<.4)wait++;else wait=0
    if(wait>80||off>12){stops.push(`${pos.x.toFixed(0)}, ${pos.z.toFixed(0)}${off>12?' off the road':''}`);i=Math.min(p.length-3,i+3);set(i);wait=0}}
   still();walk=true;say(`   up to ${(top*3.6).toFixed(0)} km/h, at most ${far.toFixed(1)} m beside the middle`);return stops}
  const tell=(name,l,stops)=>{bad+=stops.length;say(`${stops.length?'BAD':'ok '} ${name}, ${Math.round(long(l))} m, ${gnd(...l[0]).toFixed(0)} to ${gnd(...l.at(-1)).toFixed(0)} m high${stops.length?', stuck at '+stops.join(' | '):''}`)}
  let joined=list=>{list=list.map(l=>[...l]);for(let again=true;again;){again=false;for(let i=0;i<list.length&&!again;i++)for(let j=0;j<list.length&&!again;j++)if(i!==j)for(let f of [0,1]){let b=f?[...list[j]].reverse():list[j],e=list[i].at(-1);if(hypot(e[0]-b[0][0],e[1]-b[0][1])<2){list[i].push(...b);list.splice(j,1);again=true;break}}
    if(!again)for(let i=0;i<list.length&&!again;i++)for(let j=i+1;j<list.length;j++)if(hypot(list[i][0][0]-list[j][0][0],list[i][0][1]-list[j][0][1])<2){list[i]=[...list[i].reverse(),...list[j]];list.splice(j,1);again=true;break}}return list}
  let wheels=false;for(let i=0;i<args.length;i++){
   if(args[i]==='--drive'){wheels=true;continue}
   if(args[i]==='--way'){let name=args[++i],[from,to]=[args[++i],args[++i]].map(s=>s.split(',').map(Number)),nodes=new Map,key=p=>Math.round(p[0])+','+Math.round(p[1]),of=q=>{let k=key(q);if(!nodes.has(k))nodes.set(k,[q,[],1e9,null]);return nodes.get(k)}
    for(let [,,l] of all){let p=even(l,5);p.forEach((q,k)=>{if(!k)return;let A=of(p[k-1]),B=of(q),d=hypot(q[0]-p[k-1][0],q[1]-p[k-1][1]);A[1].push([B,d]);B[1].push([A,d])})}
    let boxes=new Map,cell=(q,f)=>{for(let u=-1;u<2;u++)for(let w=-1;w<2;w++)f((Math.floor(q[0]/4)+u)+','+(Math.floor(q[1]/4)+w))};for(let n of nodes.values()){let k=Math.floor(n[0][0]/4)+','+Math.floor(n[0][1]/4);boxes.set(k,[...boxes.get(k)||[],n])}
    for(let n of nodes.values())cell(n[0],k=>{for(let m of boxes.get(k)||[]){let d=hypot(m[0][0]-n[0][0],m[0][1]-n[0][1]);if(m!==n&&d<3.5)n[1].push([m,d+2])}})
    let list=[...nodes.values()],close=p=>list.reduce((a,b)=>hypot(a[0][0]-p[0],a[0][1]-p[1])<hypot(b[0][0]-p[0],b[0][1]-p[1])?a:b),A=close(from),Z=close(to),open=new Set([A]);A[2]=0
    while(open.size){let q=[...open].reduce((a,b)=>a[2]<b[2]?a:b);open.delete(q);if(q===Z)break;for(let [r,d] of q[1])if(q[2]+d<r[2]){r[2]=q[2]+d;r[3]=q;open.add(r)}}
    if(Z[2]>1e8){say('BAD '+name+': no way over the paths');bad++;continue}let l=[];for(let q=Z;q;q=q[3])l.unshift(q[0]);tell(name,l,stroll(l));continue}
   let mine=joined(all.filter(p=>p[1]===args[i]).map(p=>p[2]));if(!mine.length){say('BAD no path called '+args[i]);bad++}
   for(let l of mine){if(wheels){tell(args[i]+', one way',l,drive(l));tell(args[i]+', and back',l,drive([...l].reverse()))}else tell(args[i],l,stroll(l))}}
  return bad},args)
 for(const e of errors)console.log('BAD error on the page:',e);await browser.close();process.exit(errors.length||bad?1:0)})()
