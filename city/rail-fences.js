'use strict'
// The fences along the railway. Where they run is in city/rail-fences-data.js, which tools/rail_fences.py works out from the
// tracks, streets and houses. They look as they do from the street: grey steel palisade most of the way, dark railings along
// Newmarket Street, wire netting in Rondebosch, agaves along White Road, and walls and hedges in Newlands.
if(CITY.railFences){
const kit=CITY.kit([0,0],[1,0],{sparse:1}),PART=24,EDGE=1.1
const LOOK={palisade:['bars',{h:2.1,col:0x8f989c,piers:3}],dark:['bars',{h:2.3,col:0x23282a,piers:3}],mesh:['mesh',{h:1.8,col:0x7d8580}],
 planted:['hedge',{h:1.05,t:.9,col:0x6c8a58}],wall:['wall',{h:2.6,col:0x9a9b98,cap:0x8b8c89}],hedge:['hedge',{h:2,t:1}]}
// does the ground bend so much that pieces of 2.5 m would hang over it? So it does where the line comes to the N2
const steep=([a,b],[c,d])=>{let l=hypot(c-a,d-b),at=t=>gnd(a+(c-a)*t/l,b+(d-b)*t/l);for(let t=1.25;t<l-1.25;t+=.6)if(Math.abs(at(t-1.25)+at(t+1.25)-2*at(t))>.16)return true;return false}
const parts=[],cells=new Map(),name=(x,z)=>Math.floor(x/20)+','+Math.floor(z/20)
for(let [look,line] of CITY.railFences){
 let [kind,opts]=LOOK[look],cut=[] // long lines in parts, so that what is far away is not drawn
 for(let i=0;i<line.length;i++){let p=line[i],q=line[i+1];cut.push(p);if(!q)break
  let n=Math.ceil(hypot(q[0]-p[0],q[1]-p[1])/PART);if(steep(p,q))n=Math.ceil(hypot(q[0]-p[0],q[1]-p[1])/1.2)
  for(let k=1;k<n;k++)cut.push([p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n])}
 for(let i=1;i<cut.length;i++){let [a,b]=[cut[i-1],cut[i]],l=hypot(b[0]-a[0],b[1]-a[1])
  for(let t=0,n=Math.ceil(l/4);t<=n;t++){let x=a[0]+(b[0]-a[0])*t/n,z=a[1]+(b[1]-a[1])*t/n,k=name(x,z);if(!cells.has(k))cells.set(k,[]);cells.get(k).push([x,z])}}
 parts.push(...kit.parts(cut.map((p,i)=>i<cut.length-1?[...p,kind,opts]:p)))}
// is there a railway fence within r metres? r is at most 18
const by=(x,z,r)=>{for(let i of [-1,0,1])for(let j of [-1,0,1])for(let q of cells.get(name(x+i*20,z+j*20))||[])if(hypot(q[0]-x,q[1]-z)<r+1)return true;return false}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 let mine=parts.filter(([[x,z]])=>Math.floor(x/500)===i&&Math.floor(z/500)===j)
 if(data.trees)data.trees=data.trees.filter(r=>!by(r[0],r[1],EDGE))
 if(data.cars)data.cars=data.cars.filter(r=>!by(r[0],r[1],1.6))
 if(!mine.length||CITY.areas.find(a=>a.tiles.some(t=>t[0]===i&&t[1]===j))?.name!==area)return // a square can belong to two areas
 data.local=[...(data.local||[]),...mine.map(([[x,z],r,draw])=>[x,z,r+2,draw])]})
}
