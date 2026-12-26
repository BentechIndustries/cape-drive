// Tries to get a car onto every reservoir, dam and pond, and to leave the water again on foot.
//
//   node tools/check_water.js                 all of them, takes about two minutes
//   node tools/check_water.js molteno         only those whose name contains this
//   node tools/check_water.js --at 2500,2505  only the one nearest this spot, in game metres
//
// Needs Playwright with Chromium. At each basin of city/ponds-data.js it
//   1. fills the ground round it from outside, in steps of half a metre, with all that a car gets past which is as narrow as
//      the narrowest one in the game, and asks whether that comes to the basin,
//   2. drives at it with nitro from every side, turns the wheel both ways at the edge, and flies at it as after a jump,
//   3. looks whether the water is level, over its bed and below the edge,
//   4. puts someone in the water, who has to find a way out.
// Water that the squares only have as a colour on the ground lies as steep as the land and stops nobody. Where that is drawn, it
// does 1 and drives at it. If a car gets onto it, give it a row in tools/ponds.py. Ends with exit code 1 if something is wrong.
const fs=require('fs'),path=require('path'),{open_,chromium,LAUNCH}=require('./check_solid.js')
const args=process.argv.slice(2),at=args[0]==='--at'?args[1].split(',').map(Number):null,only=at?null:args[0]?.toLowerCase()
const WORKERS=+process.env.WORKERS||2,POND=11,LEAST=4 // the surface of a pond in the squares, and how many m2 of it are worth a look

// The ponds of the squares, as lists of triangles that share corners
function painted(){
 let root=path.resolve(__dirname,'../city'),tris=[],of=new Map,find=i=>{while(tris[i].up!==i)i=tris[i].up;return i}
 for(let area of fs.readdirSync(root,{withFileTypes:true}))if(area.isDirectory())for(let f of fs.readdirSync(path.join(root,area.name))){
  if(!/^-?\d+_-?\d+\.js$/.test(f))continue
  let s=fs.readFileSync(path.join(root,area.name,f),'utf8'),[p=[],ix=[]]=JSON.parse(s.slice(s.indexOf('{'),s.lastIndexOf('}')+1)).ground?.[POND]||[]
  for(let i=0;i<ix.length;i+=3){
   let t=[0,1,2].map(k=>[p[2*ix[i+k]]/10,p[2*ix[i+k]+1]/10]),me=tris.push({t,up:tris.length})-1
   for(let q of t){let k=q.join();if(of.has(k))tris[find(me)].up=find(of.get(k));else of.set(k,me)}}}
 let groups=new Map;tris.forEach(({t},i)=>{let k=find(i);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(t)})
 return [...groups.values()]}

// ---- runs in the page
function prepare(){
 paused=true;launching=false;nearbyCars.splice(0)
 const area=t=>Math.abs((t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[2][0]-t[0][0])*(t[1][1]-t[0][1]))/2,mid=t=>[(t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3]
 const narrow=Math.min(...[GOLF,...Object.values(FLEET).filter(d=>d!==FLEET.sixty60)].map(o=>o.half[0]))-.01,box=CITY.basin.box
 // what to look at: [name, middle, outline, triangles if it is only painted]
 window.allWater=paint=>{
  let list=CITY.ponds.map((p,n)=>{let rim=p.rim||p.shape,[a,b,c,d]=box(rim);return {name:p.name,n,x:(a+c)/2,z:(b+d)/2,rim}})
  for(let t of paint){
   t=t.filter(q=>!CITY.inPond(...mid(q)));let size=t.reduce((s,q)=>s+area(q),0);if(size<LEAST)continue
   let [a,b,c,d]=box(t.flat());list.push({name:'painted water',x:(a+c)/2,z:(b+d)/2,rim:[[a,b],[c,b],[c,d],[a,d]],paint:t})}
  return list}
 const within=o=>o.paint?(x,z)=>o.paint.some(t=>inside(x,z,t))&&CITY.pond(x,z):CITY.ponds[o.n].kind==='own'?(x,z)=>CITY.stream(x,z)>-Infinity:(x,z)=>inside(x,z,o.rim)&&CITY.basin.lowest(x,z)!==undefined
 // 1. where a car gets to from outside, as a grid
 function fill(o,wet){
  const STEP=.5,FAR=14,[a,b,c,d]=box(o.rim),x0=a-FAR,z0=b-FAR,W=Math.ceil((c-a+2*FAR)/STEP),D=Math.ceil((d-b+2*FAR)/STEP),seen=new Uint8Array(W*D);let todo=[]
  const go=(i,j)=>{if(i<0||j<0||i>=W||j>=D||seen[j*W+i])return;let x=x0+i*STEP,z=z0+j*STEP;seen[j*W+i]=1;if(!circleHit(x,z,narrow)&&!houseAt(x,z))todo.push([i,j,x,z])}
  for(let i=0;i<W;i++)go(i,0),go(i,D-1);for(let j=0;j<D;j++)go(0,j),go(W-1,j)
  todo=todo.filter(([,,x,z])=>!CITY.inPond(x,z)) // the next pond may be near
  let size=0;for(let i=0;i<W;i+=2)for(let j=0;j<D;j+=2)if(wet(x0+i*STEP,z0+j*STEP))size+=4*STEP*STEP
  for(let q;q=todo.pop();){let [i,j,x,z]=q;if(wet(x,z))return {size,leak:[+x.toFixed(1),+z.toFixed(1)]};go(i+1,j);go(i-1,j);go(i,j+1);go(i,j-1)}
  return {size}}
 // is the car at the line that keeps it out?
 const atShore=()=>local(pos.x,pos.z,3,q=>{if(!q.shore)return false;let u=q.u-q.x,w=q.v-q.z,t=clamp(((pos.x-q.x)*u+(pos.z-q.z)*w)/(u*u+w*w||1),0,1);return hypot(pos.x-q.x-t*u,pos.z-q.z-t*w)<2.6})
 // 2. at full speed. Two runs to each part of the edge, one of them through the air
 function charge(o,wet){
  let rim=CITY.basin.finer(o.rim,1),n=rim.length,out={runs:0,came:0}
  const runs=Math.min(24,Math.max(8,Math.round(n/12)))
  for(let k=0;k<runs;k++){
   let i=Math.floor((k+.5)/runs*n),[ex,ez]=rim[i],[px,pz]=rim[(i+n-2)%n],[qx,qz]=rim[(i+2)%n],l=hypot(qx-px,qz-pz)||1,nx=(qz-pz)/l,nz=-(qx-px)/l
   if(inside(ex+nx*.3,ez+nz*.3,o.rim))nx*=-1,nz*=-1
   for(let fly of o.paint?[0]:[0,1]){
    let turn=((k*7)%5-2)*.14,ux=nx*cos(turn)-nz*sin(turn),uz=nx*sin(turn)+nz*cos(turn),from=[34,26,19,14,10,7,5].find(f=>{let x=ex+ux*f,z=ez+uz*f;return !wet(x,z)&&!houseAt(x,z)&&!carHit(x,z,Math.atan2(ux,uz))&&[.25,.5,.75].every(t=>!houseAt(ex+ux*f*t,ez+uz*f*t))})
    if(!from)continue
    walk=false;pos.set(ex+ux*from,0,ez+uz*from);a=Math.atan2(ux,uz);sideways=steer=steeringVelocity=0;v=fly?44:26;setDown();CITY.crash.repair();CITY.crash.turning(9);if(fly){ride.y+=5;ride.vy=3;ride.air=5}
    keys={w:true,shift:true};out.runs++;let came=false,still=0
    for(let s=0;s<180*5;s++){
     if(s>300||still>40)keys={w:true,shift:true,[s%360<180?'a':'d']:true} // along the edge, to look for a gap
     physics(1/180);still=measured<.4?still+1:0;if(!came&&s%5===0)came=o.paint?hypot(pos.x-ex,pos.z-ez)<4:atShore()
     if(wet(pos.x,pos.z)){keys={};v=0;CITY.crash.repair();return {...out,over:[+pos.x.toFixed(1),+pos.z.toFixed(1),fly?'through the air':'on its wheels']}}}
    if(came)out.came++}}
  keys={};v=0;CITY.crash.repair();return out}
 // 3. what is drawn: the first thing on the way down from the sky
 const ray=new T.Raycaster(),from=new T.Vector3(),down=new T.Vector3(0,-1,0),drawn=(x,z,y)=>{ray.set(from.set(x,y+9,z),down);let hits=[];for(let o of CITY.banks.meshes)o.raycast(ray,hits);return Math.max(-Infinity,...hits.map(q=>q.point.y))} // also what the game leaves out of the picture because it is far off
 function lies(o,wet){
  let p=CITY.ponds[o.n],[a,b,c,d]=box(o.rim),wrong=[],level=null,step=clamp((c-a)/40,.35,2),deep=0
  if(p.kind==='dry')return wrong
  for(let x=a;x<=c;x+=step)for(let z=b;z<=d;z+=step){let y=CITY.stream(x,z);if(!wet(x,z)||y===-Infinity)continue
   level??=y;deep=Math.max(deep,y-CITY.basin.lowest(x,z));if(Math.abs(y-level)>.01&&!wrong.length)wrong.push(`the water stands ${Math.abs(y-level).toFixed(2)} m higher or lower at ${x.toFixed(1)}, ${z.toFixed(1)}`)}
  if(level===null)return ['there is no water in it']
  if(deep<.1)wrong.push('the water does not cover its bed')
  if(p.kind==='own')return wrong
  let rim=CITY.basin.finer(o.rim,3);for(let [i,[a,b]] of rim.entries()){
   let [c,d]=rim[(i+1)%rim.length],l=hypot(c-a,d-b),x=(a+c)/2,z=(b+d)/2;if(l<.5)continue
   let k=inside(x+(d-b)/l*.08,z-(c-a)/l*.08,o.rim)?.08:-.08,top=p.kind==='bank'?gnd(x,z):drawn(x+(d-b)/l*k,z-(c-a)/l*k,level)
   if(top<level+.02){wrong.push(`the edge at ${x.toFixed(1)}, ${z.toFixed(1)} is not above the water`);break}}
  return wrong}
 // 4. from the middle of its longest sides straight out, with Space tapped at the wall
 function leaves(o,wet){
  let p=CITY.ponds[o.n];if(p.kind==='dry'||!inside(o.x,o.z,bounds))return true
  let ring=p.inner?.[0]||p.shape,sides=ring.map((q,i)=>[q,ring[(i+1)%ring.length]]).map(([q,r])=>[q,r,hypot(r[0]-q[0],r[1]-q[1])]).sort((q,r)=>r[2]-q[2]).slice(0,8)
  for(let [q,r,l] of sides){
   let x=(q[0]+r[0])/2,z=(q[1]+r[1])/2,nx=-(r[1]-q[1])/l,nz=(r[0]-q[0])/l,s=inside(x+nx*.1,z+nz*.1,ring)?1:-1,far=[2.2,1.2,.6].find(f=>wet(x+nx*s*f,z+nz*s*f));if(!far)continue
   walk=true;person.set(x+nx*s*far,0,z+nz*s*far);onfoot.arrive();yaw=Math.atan2(nx*s,nz*s);pitch=0
   for(let n=0;n<60*14;n++){keys={w:true,...(n%45<8&&{' ':true})};physics(1/60);if(n%20===0)onfoot.harden(person.x,person.z)
    let {hero}=onfoot;if(hero.mode==='foot'&&hero.grounded&&!inside(person.x,person.z,o.rim)&&hero.y>(p.level??gnd(person.x,person.z))-.35){keys={};return true}}}
  keys={};return false}
 window.tryWater=async o=>{
  await goTo(o.x,o.z);if(typeof o.n==='number')for(let q of CITY.basin.finer(o.rim,120))await goTo(...q)
  await goTo(o.x,o.z);let wet=within(o),r=fill(o,wet);if(!r.size)return {gone:true};if(!r.leak)Object.assign(r,charge(o,wet));r.wrong=[];walk=true;if(o.paint)return r
  r.wrong=lies(o,wet);paused=false;if(!leaves(o,wet))r.wrong.push('whoever is in the water cannot get out');paused=true;return r}}

;(async()=>{
 let b=await chromium.launch(LAUNCH),paint=painted(),pages=await Promise.all(Array.from({length:at?1:WORKERS},async()=>{let p=await open_(b);await p.evaluate(`LEAST=${LEAST};(${prepare})()`);return p}))
 let list=await pages[0].evaluate(paint=>allWater(paint),paint)
 if(at)list=list.sort((p,q)=>Math.hypot(p.x-at[0],p.z-at[1])-Math.hypot(q.x-at[0],q.z-at[1])).slice(0,1)
 if(only)list=list.filter(o=>o.name.toLowerCase().includes(only))
 let bad=0,next=0,all=0,told=new Set
 await Promise.all(pages.map(async p=>{for(let o;o=list[next++];){
  let r=await p.evaluate(o=>tryWater(o),o),where=`${o.name} at ${Math.round(o.x)}, ${Math.round(o.z)}`,wrong=r.wrong||[];if(r.gone)continue;all++
  if(r.leak)wrong.unshift(`a car can drive onto it, at ${r.leak.join(', ')}`)
  if(r.over)wrong.unshift(`a car came over the edge ${r.over[2]}, at ${r.over[0]}, ${r.over[1]}`)
  if(wrong.length){bad++;for(let w of wrong.slice(0,4))console.log(`${where}: ${w}`)}
  else console.log(`${where}: ${Math.round(r.size)} m2, no way onto it, ${r.came} of ${r.runs} cars came to its edge and were stopped`)}}))
 for(let p of pages)for(let e of p.errors)if(!told.has(e)){told.add(e);console.log('page error:',e);bad++}
 console.log(`${all} reservoirs, dams and ponds, ${bad?bad+' with something wrong':'no car gets onto any of them'}`)
 await b.close();process.exit(bad||!all?1:0)})()
