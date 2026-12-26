'use strict'
// The footpaths of Hout Bay between the gardens and through its gated complexes stay open from end to end. The garden walls
// that a rule puts along the streets (city/walls.js) make room for them, and with them the gates, hedges, trees and lamps, so
// that nobody walks down a path and stands behind a wall or on the wrong side of a gate. The gates of the complexes stand
// where the open map has them, and all of them are open: a street is never shut off, on neither side.
{
const CELL=8,SIDE=.5,cells=new Map(),cell=(x,z)=>Math.floor(x/CELL)*65536+Math.floor(z/CELL) // SIDE: metres kept free beside a path
let laid=false
function start(){
 laid=true
 for(let row of CITY.areas.find(a=>a.name==='houtbay')?.P||[]){let half=row[1]/2,p=row.at(-1)
  for(let k=1;k<p.length;k++){let q=[...p[k-1],...p[k],half],seen=new Set(),n=Math.ceil(hypot(q[2]-q[0],q[3]-q[1])/4)
   for(let i=0;i<=n;i++)for(let u of [-3,3])for(let v of [-3,3])seen.add(cell(q[0]+(q[2]-q[0])*i/n+u,q[1]+(q[3]-q[1])*i/n+v))
   for(let c of seen){if(!cells.has(c))cells.set(c,[]);cells.get(c).push(q)}}}}
// is this on a footpath, or within m metres of it?
const on=(x,z,m)=>{if(!laid)start();return !!cells.get(cell(x,z))?.some(([a,b,c,d,half])=>{let u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);return hypot(x-a-t*u,z-b-t*v)<half+m})}
// the roads through the valley, and whether a spot is on one of them
const THROUGH=/^(Harbour Road|(Hout Bay )?Main Road|Princess Street|Victoria (Avenue|Road)|Chapman's Peak Drive|(Baviaanskloof|Valley|Bayview|Karbonkel|Hout Bay) Road|Empire Avenue)$/,roads=[]
function through(x,z){
 if(!roads.length)for(let [name,w,p] of CITY.areas.find(a=>a.name==='houtbay').R)if(THROUGH.test(name))for(let k=1;k<p.length;k++)roads.push([...p[k-1],...p[k],w/2])
 return roads.some(([a,b,c,d,half])=>{if(Math.abs(x-a)>250||Math.abs(z-b)>250)return false;let u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);return hypot(x-a-t*u,z-b-t*v)<half})}
const had=CITY.wayThrough;CITY.wayThrough=(x,z)=>!!had?.(x,z)||x<2600&&z>10300&&on(x,z,SIDE)
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='houtbay')return
 if(data.walls)data.walls=data.walls.filter(([x,z,r])=>![-1.2,-.6,0,.6,1.2].some(t=>on(x+t*sin(r),z+t*cos(r),SIDE))) // a stretch is 2.4 m long
 if(data.trees)data.trees=data.trees.filter(([x,z,kind,,w=1])=>!on(x,z,kind===CITY.kinds.BUSH?Math.min(1.2,w/2):.3))
 for(let [name,m] of [['lamps',.3],['signs',.3],['signals',.3],['things',.4],['cars',1]])if(data[name])data[name]=data[name].filter(q=>!on(q[0],q[1],m))
 // nobody parks in the lane of a road that everybody drives along. A car placed by hand carries a fourth value and stays
 if(data.cars)data.cars=data.cars.filter(q=>q[3]||!through(q[0],q[1]))})

// ---------------------------------------------------------------- the gates of the complexes
// [x, z, 1 for a boom], from OpenStreetMap by way of Overture (© OpenStreetMap contributors, ODbL)
const GATES=[[-3975.1,12342],[-3478,14214],[-3667.6,12246],[-3482.2,12313.6],[-3580.9,13640],[-3345.8,12366],[-3120.5,13676.6],[-2804.1,14111.2],[-2203.8,14151.6],[-2255.9,14085.5],[-2531.3,14168.4,1],[-2491.6,13905.2],[-2483.3,13656.3],[-2478.1,13475.7],[-2474.6,13487.6],[-2416.2,13810.7],[-2535.6,12717],[-2828.3,13943.1],[-2965.1,13899.5],[-3011.3,12717.6,1],
 [-3005.9,12711.1,1],[-2957.2,12350.3],[-2440.4,11472.1],[-2434.9,11596.6],[-2450.7,11730.4],[-3235.5,10520.9],[-3101.6,10643.2],[-3071.2,10892.4],[-3191.9,11868.5],[-3209.6,11795.1],[-3217.3,11788.1],[-3439.2,11344.5],[-623.4,10603.1],[-889.4,10568.6],[-812.3,10876.1],[-826.2,11572.7],[-909.3,11868.3],[-1071.7,11065.1,1],[-1081,11065.8,1],[-1158.9,11120.2],
 [-1165.3,11120.7],[-1758,11224],[-1762.7,11223.5],[-1747,11224.7],[-1726.7,11241.8],[-1523,11227.7],[-1367.1,10920.7],[-1458.5,12149.6],[-1426.6,12110.4],[-1783,13781.5,1],[-2004.8,14432.7],[-2108.9,14616.3,1],[-1952.2,14524.5],[-939.2,11995.9],[-932.6,12007.9],[-894.1,11930.4],[597,10438.6],[222.4,11222.5],[289.4,11250.5],[5,11116.5],[-92.8,11497.3]]
const K=CITY.kit([0,0],[1,0]),FAR=13,WALLS=[0xe9e6dc,0xf1efe8,0xd8cdb8,0xcfcabf],LEAF9=0x23282a
const within=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
// the street a gate stands on: how wide it is, its heading there, and whether the complex lies ahead (1) or behind (-1)
function streetAt(x,z){let best=1.3,to=null
 for(let r of CITY.areas.find(a=>a.name==='houtbay').R){let p=r[2];if(Math.abs(p[0][0]-x)>2600)continue
  let s=0,at=null;for(let k=1;k<p.length;k++){let [a,b]=p[k-1],[c,d]=p[k],u=c-a,v=d-b,l=hypot(u,v)||1,t=clamp(((x-a)*u+(z-b)*v)/(l*l),0,1),g=hypot(x-a-t*u,z-b-t*v);if(g<best){best=g;at=s+t*l;to={w:r[1],d:[u/l,v/l],at}}s+=l}
  if(at!==null)to.inside=at<s/2?1:-1}
 return to}
// a wall goes from the pillar out to the garden wall or the house beside it. Without one there is nothing to hold a gate
function wing(x,z,out,from,data,houses){
 for(let t=from+.3;t<=from+FAR;t+=.25){let u=x+out[0]*t,v=z+out[1]*t
  if(houses.some(b=>within(u,v,b[2])))return t+.05
  if((data.walls||[]).some(([a,b,r])=>{let e=u-a,f=v-b,m=e*sin(r)+f*cos(r);return Math.abs(m)<1.25&&Math.abs(e*cos(r)-f*sin(r))<.3}))return t
  if(roadAt(u,v)[0]<.35||on(u,v,.2))return 0}
 return 0}
const boom=(x,z,way,L)=>toppling('sign',x,z,()=>{ // it stands up, over the road's edge
 let up=1.33,n=5,v=[way[0]*cos(up),sin(up),way[1]*cos(up)];box(0xd9dbd8,x,.55,z,.34,1.1,.34,0,Math.atan2(...way))
 for(let i=0;i<n;i++){let m=(i+.5)*L/n;shape(cube,i%2?0xc8322e:0xf2f1ec,x+v[0]*m,1.02+v[1]*m,z+v[2]*m,.08,.08,L/n,Math.atan2(-v[1],v[2]),Math.asin(v[0]),0)}furniture.push([x,z,x,z,.17,false])})
function gate(x,z,isBoom,data){
 let st=streetAt(x,z);if(!st)return null
 let {w,d,inside}=st,half=w/2+.5,houses=data.B.filter(b=>!b.open&&Math.abs(b[2][0][0]-x)<60&&Math.abs(b[2][0][1]-z)<60),col=WALLS[Math.floor(hash(x,z)*4)],sides=[-1,1].map(e=>{let out=[d[1]*e,-d[0]*e];return {out,to:wing(x,z,out,half,data,houses)}})
 if(!isBoom&&sides.some(q=>!q.to))return null
 return ()=>{
  for(let {out,to} of sides){let P=[x+out[0]*half,z+out[1]*half]
   if(to){K.pillar(...P,2.15,col,.42);if(to-half>.5)K.stretch(P,[x+out[0]*to,z+out[1]*to],'wall',{h:1.9,col,cap:col})}
   if(!isBoom)K.stretch([P[0]+d[0]*inside*.3,P[1]+d[1]*inside*.3],[P[0]+d[0]*inside*w*.5,P[1]+d[1]*inside*w*.5],'gate',{h:1.75,type:17,col:LEAF9})}
  if(isBoom){let {out}=sides[inside>0?0:1],q=[x+out[0]*(half+.25)+d[0]*inside*.9,z+out[1]*(half+.25)+d[1]*inside*.9];boom(...q,[-out[0],-out[1]],w*.85)}}}

// ---------------------------------------------------------------- Baye du Bois
// Sixteen houses behind white walls between Baviaanskloof Road and the river, with a sliding gate at each end of their street.
// Drawn after an aerial picture, looked at only
const WHITE9=0xf1f0eb,BAYE=[[-2284,14147],[-2275,14136],[-2262,14121],[-2255,14126],[-2250,14133],[-2227,14162],[-2218,14173],[-2201,14188],[-2222,14206],[-2246,14204],[-2292,14166],[-2294,14158]]
const AROUND=[[[-2279.5,14141.95],[-2282.8,14147.8]],[[-2255.4,14132.9],[-2252,14135],[-2245.6,14143.2],[-2241,14149],[-2235.6,14154.6],[-2229.7,14163.2],[-2224.6,14168.2]],[[-2220.6,14173.8],[-2218.7,14175],[-2203.3,14188.3],[-2213.5,14197.4],[-2222,14197.5]],[[-2230.4,14203.6],[-2245,14202],[-2262,14189],[-2270,14181],[-2284,14170],[-2291.8,14159.2]]]
const LEAVES=[[[-2280,14142.3],[-2283,14147.3]],[[-2225.1,14168.3],[-2229.5,14164]]] // the gates, slid open behind the walls
const baye=[]
for(let l of AROUND)l.slice(1).forEach((q,k)=>{let p=l[k];baye.push([(p[0]+q[0])/2,(p[1]+q[1])/2,K.span(p,q)/2+2,()=>{K.stretch(p,q,'wall',{h:2,col:WHITE9,cap:0xfaf9f6});for(let e of k?[q]:[p,q])K.pillar(...e,2.15,WHITE9,.4)}])})
for(let [p,q] of LEAVES)baye.push([p[0],p[1],6,()=>K.stretch(p,q,'gate',{h:1.8,type:17,col:LEAF9})])
baye.push([-2274.9,14137,1,()=>K.pillar(-2274.95,14137.05,2.15,WHITE9,.4)])

CITY.local.push((area,i,j,data)=>{
 if(area!=='houtbay')return
 let mine=(x,z)=>Math.floor(x/500)===i&&Math.floor(z/500)===j,put=(x,z,r,fn)=>(data.local??=[]).push([x,z,r,fn])
 if(i===-5&&j===28){if(data.walls)data.walls=data.walls.filter(w=>!within(w[0],w[1],BAYE));for(let q of baye)put(...q)}
 for(let [x,z,b] of GATES)if(mine(x,z)){let fn=gate(x,z,b,data);if(fn)put(x,z,16,fn)}})
}
