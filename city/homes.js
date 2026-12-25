'use strict'
// Ordinary streets whose homes are made up by rule. tools/homes.py decides everything that stands on them and writes
// city/homes-data.js; this file only draws that table with the kit in city/plots.js, the way city/finsbury.js draws its own.
// Each street comes in straight blocks with places [d, o] of their own; a house may stand at an angle and has its own too.
{
const GREENS=[[0xd4ea86,0xb8d674,0xe4f0a0,0xa6c668],[0xa2c468,0x8cb05a],[0xc8de80,0xb0cc70,0xfffdf0],[0x9cc070,0x88ac60,0xc87fa0]]
const TREES={plane:{bark:0xada088,low:.42},dark:{leaf:[0x9cc070,0x88ac60],round:.95,low:.24,bark:0x7a6a5a},broad:{low:.36,bark:0x9a8c78},young:{low:.3,limbs:4}}
CITY.plotted??={}
const middle=p=>{let A=0,x=0,z=0;for(let i=0;i<p.length;i++){let [a,b]=p[i],[c,d]=p[(i+1)%p.length],k=a*d-c*b;A+=k;x+=(a+c)*k;z+=(b+d)*k}return [x/3/A,z/3/A]} // the centre of a ring, as shapely gives it
for(let street of CITY.homes){
 let parts=[],rows=[],blocks=[] // parts: [x, z, reach, what to draw]
 for(let b of street.blocks){
  let K=CITY.kit(b.O,b.U),{at,pave}=K,add=(d,o,r,fn)=>parts.push([...at(d,o),r+3,fn]),over=(r,more,fn)=>add((r[0]+r[1])/2,(r[2]+r[3])/2,Math.hypot(r[1]-r[0],r[3]-r[2])/2+more,fn)
  let kits=b.houses.map(h=>[CITY.kit(h.O,h.U),h]),solid=kits.flatMap(([k,h])=>h.wings.filter(w=>!w.y).map(w=>[k,w])),inside=(x,z,m)=>solid.some(([k,w])=>K.inRect(...k.back(x,z),w.r,m))
  for(let [k,h] of kits)rows.push(...k.rows(h),...(h.wings.every(w=>w.post)?[{post:1,k,h}]:[]))
  for(let l of b.lines)for(let [p,r,fn] of K.parts(l))add(p[0],p[1],r,fn)
  for(let g of b.gravel)over(g,0,()=>pave(...g))
  for(let p of b.paved)over(p,0,()=>pave(...p.slice(0,5),.02))
  for(let p of b.pools)over(p,1,()=>K.pool(p))
  for(let [d0,d1,o0,o1,size,k] of b.beds)for(let n=Math.ceil((d1-d0)/14),i=0;i<n;i++){let a=d0+(d1-d0)*i/n,c=d0+(d1-d0)*(i+1)/n;add((a+c)/2,(o0+o1)/2,8,()=>K.bed(a,c,o0,o1,size,GREENS[k]))}
  for(let [d,o,w] of b.balls)add(d,o,1,()=>{let [x,z]=at(d,o);shape(shrub,new T.Color(0xc4dc84),x,w*.42,z,w*1.1,w*.95,w*1.1,0,d)})
  for(let [d,o,kind,h,w,lean] of b.trees)add(d,o,w/2,()=>K.tree(d,o,{...TREES[kind],h,w,lean,thick:Math.min(.8,h*.046)}))
  K.keepOpen(...b.paved,...b.lines.flatMap(l=>K.gateways(l)))
  blocks.push({b,K,solid,inside})}
 // a roof on posts alone is no building: it is drawn as a piece
 for(let r of rows.filter(r=>r.post)){let w=r.h.wings[0].r;parts.push([...r.k.at((w[0]+w[1])/2,(w[2]+w[3])/2),6,()=>r.k.shelter(r.h.wings[0])])}
 rows=rows.filter(r=>!r.post)

 // poles with a crossbar, and the wires that hang between them and go over to the houses
 let line=(x,y,z,u,v,w,sag,t)=>{let m=[(x+u)/2,(z+w)/2],my=(y+v)/2-sag,b=(a,c,d,e,f,g)=>beam(0x23282a,a,c-gnd(a,d),d,e,f-gnd(e,g),g,t);b(x,y,z,m[0],my,m[1]);b(m[0],my,m[1],u,v,w)}
 street.poles.forEach(([x,z,h,timber,lamp,r],i)=>parts.push([x,z,4,()=>{
  pole(timber?0x5b4a3a:0xb4b5b0,x,h/2,z,.2,h,.2);box(timber?0x4a3e33:0x6f6a60,x,h-.55,z,1.1,.1,.1,0,r);furniture.push([x,z,x,z,.12,false]);if(lamp)lampPost(x,z,r,6.4,1.6)
  for(let [a,b] of street.wires)if(a===i){
   if(Array.isArray(b))line(x,gnd(x,z)+h-1.1,z,b[0],gnd(b[0],b[1])+b[2],b[1],.3,.02)
   else{let [u,w,g]=street.poles[b],c=[Math.cos(r),-Math.sin(r)];for(let k of [-.45,-.15,.15,.45])line(x+c[0]*k,gnd(x,z)+h-.45,z+c[1]*k,u+c[0]*k,gnd(u,w)+g-.45,w+c[1]*k,.4,.022)}}}]))

 let find=(x,z,test)=>blocks.some(({b,K})=>{let [d,o]=K.back(x,z);return test(d,o,b,K)}),zone=(x,z,m=0)=>find(x,z,(d,o,b,K)=>b.zones.some(r=>K.inRect(d,o,r,m)))
 let box_=parts.reduce((s,[x,z])=>[Math.min(s[0],x),Math.max(s[1],x),Math.min(s[2],z),Math.max(s[3],z)],[1e9,-1e9,1e9,-1e9])
 let gone=new Set(street.gone.map(p=>p.join()))
 CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
  let x0=i*500,z0=j*500,mine=(x,z)=>x>=x0&&x<x0+500&&z>=z0&&z<z0+500
  if(area!==street.area||x0>box_[1]+20||x0+500<box_[0]-20||z0>box_[3]+20||z0+500<box_[2]-20||(data.homes??=[]).includes(street.name))return
  data.homes.push(street.name)
  let near=(x,z)=>street.gone.some(p=>Math.hypot(p[0]-x,p[1]-z)<.4)
  data.B=data.B.filter(b=>!near(...middle(b[2])))
  for(let b of rows){let xs=b[2].map(q=>q[0]),zs=b[2].map(q=>q[1]);if(mine((Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2))data.B.push(Object.assign([...b],{paint:b.paint,draw:b.draw}))}
  data.walls=(data.walls||[]).filter(r=>!zone(r[0],r[1],2.5))
  // bare earth in the gardens is lawn here
  let [v,t]=data.ground[8],[w,u]=data.ground[7],keep=[]
  for(let i=0;i<t.length;i+=3){let p=[0,1,2].map(k=>[v[2*t[i+k]],v[2*t[i+k]+1]]);if(zone((p[0][0]+p[1][0]+p[2][0])/30,(p[0][1]+p[1][1]+p[2][1])/30,6))for(let q of p){u.push(w.length/2);w.push(...q)}else keep.push(t[i],t[i+1],t[i+2])}
  data.ground[8]=[v,keep]
  data.lamps=(data.lamps||[]).filter(r=>!find(r[0],r[1],(d,o,b)=>d>0&&d<b.length&&Math.abs(o)<7))
  data.cars=(data.cars||[]).filter(r=>!find(r[0],r[1],(d,o,b)=>b.paved.some(p=>p[1]-p[0]>2&&Math.min(Math.abs(p[2]),Math.abs(p[3]))<4&&(p[2]+p[3])*o>0&&Math.abs(o)<7&&d>p[0]-2.6&&d<p[1]+2.6))) // nobody parks across a drive
  data.trees=(data.trees||[]).filter(r=>!find(r[0],r[1],(d,o,b,K)=>d>-3&&d<b.length+3&&(Math.abs(o)<7||b.zones.some(q=>K.inRect(d,o,q,1))&&!K.clearOf(d,o,.6)||b.pools.some(p=>K.inRect(d,o,p,1.2))))&&!blocks.some(k=>k.inside(r[0],r[1],2.4)))
  data.local=[...(data.local||[]),...parts.filter(r=>mine(r[0],r[1]))]})

 // for tools/check_walls.js: one entry for each block
 blocks.forEach(({b,K,inside},n)=>CITY.plotted[street.name+(n?' '+(n+1):'')]={loose:()=>K.loose(b.lines,[]).filter(([d,o,open])=>open||!inside(...K.at(d,o),.35)&&![[.4,0],[-.4,0],[0,.4],[0,-.4]].some(([a,c])=>houseAt(...K.at(d+a,o+c)))),at:K.at,lanes:[-1.7,.2],length:Math.floor(b.length)})}
}
