// The low kerbed island between the two directions of a raised road. Where a road has two halves, CITY.land.decks holds
// each half as a road of its own, 10.5 m wide, and the two touch or lie partly on top of each other. The real bridges are
// narrower than that: two lanes each way, and an island in between that runs from one end to the other. Looked up in aerial
// pictures. Loaded before city/freeway.js, which paints the lanes beside it, and city/city.js, which draws it.
CITY.islands=(()=>{
const HIGH=.14
// name of the road: [width of the island, lanes on each side, more]. blocks: its kerb is painted in black and white. line:
// a white line runs along it. only: it is there within r of these points [x, z, r] and paint takes its place elsewhere. gap, step: how far apart the two halves may be, and how much higher one may be.
const ROADS={
 'Jutland Avenue':[1.7,2],'Duncan Road':[1.3,2,{line:true}],'Container Road':[1.3,2,{line:true}],'Voortrekker Road':[1.9,3,{line:true}],'Rhodes Drive':[1.2,2],
 'Malta Road':[1.4,2,{blocks:true}],'Main Road':[1.2,2,{blocks:true,only:[[7841,3277,15]]}],'Stanhope Road':[1.2,3,{blocks:true,gap:1.6,step:1.35}],
 'F.W. de Klerk Boulevard':[0,1]}
const sides=new Map(),runs=[],near=(list,x,z)=>list.some(([a,b,r])=>Math.hypot(a-x,b-z)<r)
const spot=(pieces,at,r)=>{let i=0;while(i<pieces.length-1&&at[i+1]<=r)i++;let s=pieces[i],t=clamp((r-at[i])/s.l,0,1);return {s,x:s.x+s.dx*s.l*t,z:s.z+s.dz*s.l*t,y:s.y0+(s.y1-s.y0)*t,h:s.h0+(s.h1-s.h0)*t}}
const length=pieces=>{let at=[0];for(let s of pieces)at.push(at.at(-1)+s.l);return at}
// the place on another road straight across from p: how far along it is, and how far away
function across(p,pieces,at){
 let best=null
 pieces.forEach((s,i)=>{let t=clamp(((p.x-s.x)*s.dx+(p.z-s.z)*s.dz)/s.l,0,1),x=s.x+s.dx*s.l*t,z=s.z+s.dz*s.l*t,d=Math.hypot(x-p.x,z-p.z)
  if(!best||d<best.d)best={d,x,z,s,r:at[i]+t*s.l,y:s.y0+(s.y1-s.y0)*t,end:!i&&t===0||i===pieces.length-1&&t===1}})
 return best}
for(let one of deckPieces){let look=ROADS[one[0].name];if(!look||one[0].freeway)continue
 let [wide,lanes,more={}]=look,at=length(one),long=at.at(-1)
 for(let two of deckPieces){if(two[0].n===one[0].n||two[0].freeway||two[0].n<one[0].n&&ROADS[two[0].name]||Math.hypot(two[0].x-one[0].x,two[0].z-one[0].z)>900)continue
  let at2=length(two),steps=Math.max(1,Math.round(long/3)),list=[],apart=[]
  for(let k=0;k<=steps;k++){let r=long*k/steps,p=spot(one,at,r),q=across(p,two,at2);if(q.end&&q.d>7||q.d>13||p.s.dx*q.s.dx+p.s.dz*q.s.dz>-.8||Math.abs(p.y-q.y)>(more.step||1.1))continue
   apart.push(q.d-(p.s.w+q.s.w)/2);list.push({r,k,p,q,d:q.d,level:Math.abs(p.y-q.y)<(more.step||.35)})}
  if(list.length<8||apart.sort((a,b)=>a-b)[apart.length>>1]>(more.gap??.8))continue
  let there=a=>wide&&a.level&&a.d>6.4&&a.d<12.6&&!(more.only&&!near(more.only,a.p.x,a.p.z))
  let run=[],close=()=>{if(run.length>4)runs.push({name:one[0].name,more,points:run});else for(let a of run)a.w=0;run=[]}
  for(let a of list){a.w=0;if(run.length&&a.k!==run.at(-1).k+1)close();if(there(a)){a.w=Math.max(wide,a.d-(a.p.s.w+a.q.s.w)/2+.6);run.push(a)}else close()}
  close()
  // for the paint: how far from its own middle each half reaches
  for(let [n,key,pieces] of [[one[0].n,'r',one],[two[0].n,'q',two]]){let rows=list.map(a=>[key==='r'?a.r:a.q.r,a.d/2-a.w/2,a.w>0]).sort((a,b)=>a[0]-b[0]);if(!sides.has(n))sides.set(n,{lanes,line:more.line,first:key==='r',other:new Set(),rows:[]})
   let o=sides.get(n);o.rows.push(...rows);o.rows.sort((a,b)=>a[0]-b[0]);o.other.add(key==='r'?two[0].n:one[0].n)}}}
// an island carries on from one pair of roads to the next
for(let i=0;i<runs.length;i++)for(let j=0;j<runs.length;j++){let a=runs[i],b=runs[j];if(!a||!b||a===b||a.name!==b.name)continue
 let e=a.points.at(-1).p,f=b.points[0].p;if(Math.hypot(e.x-f.x,e.z-f.z)<8){a.points.push(...b.points.slice(1));runs.splice(j,1);i=-1;break}}
// Its pieces join the raised roads, so that wheels and feet go over it and no wall is built where it lies.
let id=0
for(let o of runs){let P=o.points.map(a=>{let x=(a.p.x+a.q.x)/2,z=(a.p.z+a.q.z)/2,f=b=>deckTop(b.s,clamp(((x-b.s.x)*b.s.dx+(z-b.s.z)*b.s.dz)/b.s.l,0,1),x,z);return {x,z,w:a.w,y:Math.max(f(a.p),f(a.q)),fill:a.p.s.fill,step:Math.abs(f(a.p)-f(a.q))}})
 o.pieces=P.slice(1).map((q,i)=>{let p=P[i],l=Math.hypot(q.x-p.x,q.z-p.z)||.01,g=gnd(p.x,p.z),k=gnd(q.x,q.z);return {x:p.x,z:p.z,u:q.x,v:q.z,dx:(q.x-p.x)/l,dz:(q.z-p.z)/l,l,w:(p.w+q.w)/2,w0:p.w,w1:q.w,y0:p.y+HIGH,y1:q.y+HIGH,h0:p.y+HIGH-g,h1:q.y+HIGH-k,fill:p.fill,step:Math.max(p.step,q.step),n:-2-id,name:o.name,island:true,a:0,b:0}});id++
 o.pieces.forEach((s,i)=>{let line=(a,b)=>{let x=a.dz+b.dz,z=-a.dx-b.dx,l=Math.hypot(x,z)||1;return [x/l,z/l]};[s.ax,s.az]=line(o.pieces[i-1]||s,s);[s.bx,s.bz]=line(s,o.pieces[i+1]||s)
  deckCells.add(Math.min(s.x,s.u)-3,Math.min(s.z,s.v)-3,Math.max(s.x,s.u)+3,Math.max(s.z,s.v)+3,s)})}
// How far the half n reaches from its middle towards the other one, r metres along it, and whether there is an island: [metres, island]. Null
// where it has the road to itself.
function side(n,r){let rows=sides.get(n)?.rows;if(!rows)return null
 let i=rows.findIndex(q=>q[0]>=r);if(i<0)return r-rows.at(-1)[0]<3?rows.at(-1).slice(1):null;if(!i)return rows[0][0]-r<3?rows[0].slice(1):null
 let a=rows[i-1],b=rows[i];if(b[0]-a[0]>8)return null
 return [a[1]+(b[1]-a[1])*(r-a[0])/(b[0]-a[0]||1),a[2]&&b[2]]}
const TOP=0x7d776b,KERB=0x8f897c,DARK=0x2b2b2c,LIGHT=0xdedbd1
function draw(part){
 for(let {pieces,more} of runs){let run=0
  pieces.forEach((s,i)=>{let parts=part((s.x+s.u)/2,(s.z+s.v)/2),k=1/Math.max(.7,s.ax*s.dz-s.az*s.dx),m=1/Math.max(.7,s.bx*s.dz-s.bz*s.dx)
   let at=(t,o,y=0)=>{let a=[s.x+s.ax*k*o*s.w0,s.z+s.az*k*o*s.w0],b=[s.u+s.bx*m*o*s.w1,s.v+s.bz*m*o*s.w1],X=a[0]+(b[0]-a[0])*t,Z=a[1]+(b[1]-a[1])*t;return [X,deckTop(s,t,X,Z)+y,Z]}
   let side_=[s.dz,0,-s.dx],face=(q,n,c)=>{let e=[0,1,2].map(i=>q[1][i]-q[0][i]),f=[0,1,2].map(i=>q[3][i]-q[0][i]),r=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...r)||1,turn=r[0]*n[0]+r[1]*n[1]+r[2]*n[2]<0
    quad(store('trim',0,0),turn?[q[0],q[3],q[2],q[1]]:q,r.map(v=>v/l*(turn?-1:1)),C3(c),[[run,5],[run+s.l,5],[run+s.l,6],[run,6]],NOWIN,[8,.3,0,0])}
   piece(parts,['trim'],(s.x+s.u)/2,(s.z+s.v)/2,s.l/2+2,()=>capture(parts,()=>{
    let n=more.blocks?Math.max(1,Math.round(s.l/1)):1,edge=o=>.5-.16/((s.w0+s.w1)/2)*o
    face([at(0,-edge(1)),at(1,-edge(1)),at(1,edge(1)),at(0,edge(1))],[0,1,0],TOP)
    for(let e of [-1,1])for(let j=0;j<n;j++){let c=more.blocks?(Math.round(run)+j)%2?DARK:LIGHT:KERB,a=j/n,b=(j+1)/n,out=side_.map(v=>v*e)
     face([at(a,e*.5),at(b,e*.5),at(b,e*edge(1)),at(a,e*edge(1))],[0,1,0],c);face([at(a,e*.5,-HIGH-.12-s.step),at(b,e*.5,-HIGH-.12-s.step),at(b,e*.5),at(a,e*.5)],out,c)}
    for(let t of [0,1])if(t?i===pieces.length-1:!i)face([at(t,-.5,-HIGH-.12-s.step),at(t,.5,-HIGH-.12-s.step),at(t,.5),at(t,-.5)],[s.dx*(t?1:-1),0,s.dz*(t?1:-1)],KERB)}))
   run+=s.l})}}
return {runs,sides,side,draw}})()
