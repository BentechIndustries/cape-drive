'use strict'
// Ordinary streets whose homes are made up by rule where the data has holes. tools/homes.py decides everything that stands
// on them and puts it into the tables of the map squares (homes: [block, ...]); this file only draws it, with the kit in
// city/plots.js, the way city/finsbury.js draws its own street. A block is one straight piece of a street with places
// [d, o] of its own; a house may stand at an angle and has its own too. Nothing is worked out before a square arrives.
{
const GREENS=[[0xd4ea86,0xb8d674,0xe4f0a0,0xa6c668],[0xa2c468,0x8cb05a],[0xc8de80,0xb0cc70,0xfffdf0],[0x9cc070,0x88ac60,0xc87fa0]]
const TREES={plane:{bark:0xada088,low:.42},broad:{low:.36,bark:0x9a8c78},young:{low:.3,limbs:4,twigs:1}}
const middle=p=>{let A=0,x=0,z=0;for(let i=0;i<p.length;i++){let [a,b]=p[i],[c,d]=p[(i+1)%p.length],k=a*d-c*b;A+=k;x+=(a+c)*k;z+=(b+d)*k}return [x/3/A,z/3/A]} // the centre of a ring, as shapely gives it
// a wire that sags between two places in the air. One that would hang over a street so low that a bus catches it is left out
function wire(x,y,z,u,v,w,sag,t){let m=[(x+u)/2,(z+w)/2],my=(y+v)/2-sag
 for(let i=1;i<16;i++){let k=i/8,[a,c,d]=k<1?[x+(m[0]-x)*k,y+(my-y)*k,z+(m[1]-z)*k]:[m[0]+(u-m[0])*(k-1),my+(v-my)*(k-1),m[1]+(w-m[1])*(k-1)];if(c-gnd(a,d)<4.5&&roadAt(a,d)[0]<0)return}
 let b=(a,c,d,e,f,g)=>beam(0x23282a,a,c-gnd(a,d),d,e,f-gnd(e,g),g,t,airTube);b(x,y,z,m[0],my,m[1]);b(m[0],my,m[1],u,v,w)}
// poles with a crossbar, and the wires that hang between them and go over to the houses
function mast([x,z,h,timber,lamp,r,to]){
 let Y=gnd(x,z)+h,c=[Math.cos(r),-Math.sin(r)]
 shape(mastPole,timber?0x5b4a3a:0xb4b5b0,x,h/2,z,.2,h,.2);shape(airCube,timber?0x4a3e33:0x6f6a60,x,h-.55,z,1.1,.1,.1,0,r);telephonePole(x,z,.1,h,{y:h-.55,l:.55,ax:c[0],az:c[1]},lamp?[Math.sin(r),Math.cos(r)]:null);if(lamp)lampPost(x,z,r,6.4,1.6,true)
 for(let [u,w,g,house] of to)if(house===0)wire(x,Y-1.1,z,u,gnd(u,w)+g,w,.3,.02);else for(let k of [-.45,-.15,.15,.45])wire(x+c[0]*k,Y-.45,z+c[1]*k,u+c[0]*k,gnd(u,w)+g-.45,w+c[1]*k,.4,.022)}
// The trees along the street go into the table of trees as a kind of their own, so that far away each is a single crown.
const LIMBED=9,grown=new Map()
// The kind to give a tree that is drawn by grow(x, z) when it is near, as a row [x, z, 9, height, width]
CITY.limbTree=(x,z,grow)=>{grown.set(x+','+z,{x,z,grow});return LIMBED};CITY.growing=CITY.limbTree
// CITY.clearPosts may have moved one away from a sign
CITY.limbed=(x,z)=>{let g=grown.get(x+','+z),best=9;if(!g)for(let q of grown.values()){let d=(q.x-x)**2+(q.z-z)**2;if(d<=best+.1){best=d;g=q}}g?.grow(x,z)}
const FLATS={look:'flats',brick:false,bay:3.2,frac:.5,trim:0xefece4,dark:0,rails:false,whole:false,shops:false,top:.5} // in the words of city/fronts.js
const within=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const made=new Map() // blocks that reach into several squares are prepared once
// The roads of the map are here and there wider than the plan a block was drawn on: walls, masts and garages step back to the kerb.
const kept=(x,z,room=.12)=>roadAt(x,z)[0]<room&&CITY.offRoad(x,z,room,1.6)||[x,z]
// A house or a garage goes back as a whole until people can walk past it, as every other building does (PAVEMENT in index.html).
function clearKerb(h){
 let O=h.O,[u,w]=h.U
 for(let n=0;n<12;n++){let far=0,by=null
  for(let {r:[a,b,c,e],y} of h.wings)if(!y)for(let t=0;t<1;t+=.25)for(let [d,o] of [[a+(b-a)*t,c],[b,c+(e-c)*t],[b+(a-b)*t,e],[a,e+(c-e)*t]]){
   let x=O[0]+d*u-o*w,z=O[1]+d*w+o*u,[gap,i,j]=kerbGap(x,z),[X,Z]=kept(x,z,.25),way=hypot(X-x,Z-z)
   if(PAVEMENT-gap>Math.max(far,way,.02)){far=PAVEMENT-gap;by=[i*far,j*far]}else if(way>far){far=way;by=[X-x,Z-z]}}
  if(!by)return O
  O=[O[0]+by[0],O[1]+by[1]];if(hypot(O[0]-h.O[0],O[1]-h.O[1])>3)return null}
 return O}
function prepare(b){
 let K=CITY.kit(b.O,b.U,{sparse:1}),{at,pave}=K,parts=[],rows=[]
 // the end of a wall goes back along the longest piece that meets there, so that others still end against it
 let meet=new Map(),key=q=>q[0].toFixed(1)+','+q[1].toFixed(1),step=q=>{
  let p=at(...q),e=kept(...p),way=Math.hypot(e[0]-p[0],e[1]-p[1]);if(!way)return q
  for(let [l,u,w] of meet.get(key(q)).sort((a,c)=>c[0]-a[0]))for(let s=.1;s<Math.min(l,way*2.2+.1);s+=.05){let r=[q[0]+u*s,q[1]+w*s];if(roadAt(...at(...r))[0]>=.12)return r}
  return K.back(...e)}
 for(let l of b.lines)l.forEach((q,i)=>{for(let r of [l[i-1],l[i+1]])if(r){let k=key(q),L=Math.hypot(r[0]-q[0],r[1]-q[1])||1;meet.has(k)||meet.set(k,[]);meet.get(k).push([L,(r[0]-q[0])/L,(r[1]-q[1])/L])}})
 b.lines=b.lines.map(l=>l.map(([d,o,...more])=>[...step([d,o]),...more]))
 b.poles=b.poles.map(([x,z,h,timber,lamp,r,to])=>[...kept(x,z,.25),h,timber,lamp,r,to.map(([u,w,g,house])=>[...(house===0?[u,w]:kept(u,w,.25)),g,house])])
 // a wall that ended at a house which has gone back goes on to it
 for(let h of b.houses){let was=CITY.kit(h.O,h.U),O=clearKerb(h)||h.O,by=[O[0]-h.O[0],O[1]-h.O[1]];h.O=O;if(hypot(...by)<.05)continue
  let now=CITY.kit(O,h.U),on=(k,p)=>h.wings.some(w=>!w.y&&K.inRect(...k.back(...p),w.r,.28)),look=l=>l.find(q=>q[2]&&!['gate','house','open'].includes(q[2]))?.slice(2)
  for(let l of b.lines)for(let q of [l[0],l.at(-1)]){let p=at(q[0],q[1]);if(!look(l)||!on(was,p)||on(now,p))continue
   let to=K.back(p[0]+by[0],p[1]+by[1]);if(q===l[0])l.unshift([...to,...look(l)]);else l.splice(-1,1,[q[0],q[1],...look(l)],to)}}
 let add=(d,o,r,fn)=>parts.push([...at(d,o),r+3,fn]),over=(r,more,fn)=>add((r[0]+r[1])/2,(r[2]+r[3])/2,Math.hypot(r[1]-r[0],r[3]-r[2])/2+more,fn)
 let kits=b.houses.map(h=>[CITY.kit(h.O,h.U),h]),solid=kits.flatMap(([k,h])=>h.wings.filter(w=>!w.y).map(w=>[k,w])),inside=(x,z,m)=>solid.some(([k,w])=>K.inRect(...k.back(x,z),w.r,m))
 for(let [k,h] of kits){rows.push(...k.rows(h))
  if(h.wings.every(w=>w.post))for(let w of h.wings)parts.push([...k.at((w.r[0]+w.r[1])/2,(w.r[2]+w.r[3])/2),6,()=>k.shelter(w)])} // a roof on posts alone is no building
 for(let l of b.lines)for(let [p,r,fn] of K.parts(l))add(p[0],p[1],r,fn)
 for(let g of b.gravel)over(g,0,()=>pave(...g))
 for(let p of b.paved)over(p,0,()=>pave(...p.slice(0,5),.02))
 for(let p of b.pools)over(p,1,()=>K.pool(p))
 for(let [d0,d1,o0,o1,size,k] of b.beds)for(let n=Math.ceil((d1-d0)/14),i=0;i<n;i++){let a=d0+(d1-d0)*i/n,c=d0+(d1-d0)*(i+1)/n;add((a+c)/2,(o0+o1)/2,8,()=>K.bed(a,c,o0,o1,size,GREENS[k]))}
 for(let [d,o,w] of b.balls)add(d,o,1,()=>{let [x,z]=at(d,o);if(roadAt(x,z)[0]>w*.35)shape(shrub,new T.Color(0xc4dc84),x,w*.42,z,w*1.1,w*.95,w*1.1,0,d)})
 let trees=b.trees.map(([d,o,kind,h,w,lean])=>{let [x,z]=at(d,o);grown.set(x+','+z,{x,z,grow:(X,Z)=>{let [d,o]=K.back(X,Z);K.tree(d,o,{twigs:2,...TREES[kind],h,w,lean,thick:Math.min(.8,h*.046)})}});return [x,z,LIMBED,h,w]})
 for(let p of b.poles)parts.push([p[0],p[1],4,()=>toppling('mast',p[0],p[1],()=>mast(p))])
 K.keepOpen(...b.paved,...b.lines.flatMap(l=>K.gateways(l)))
 return {b,K,parts,rows,solid,inside,trees}}
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(!data.homes||data.housed)return
 data.housed=true
 let x0=i*500,z0=j*500,mine=(x,z)=>x>=x0&&x<x0+500&&z>=z0&&z<z0+500
 let blocks=data.homes.map(b=>{let k=area+b.id;if(!made.has(k))made.set(k,prepare(b));b.poles=made.get(k).b.poles;return made.get(k)}) // masts step back from the kerb in prepare(), and the next square has to know them where they went
 let find=(x,z,test)=>blocks.some(({b,K})=>{let [d,o]=K.back(x,z);return d>-20&&d<b.length+20&&Math.abs(o)<60&&test(d,o,b,K)}),zone=(x,z,m=0)=>find(x,z,(d,o,b,K)=>b.zones.some(r=>K.inRect(d,o,r,m)))
 let gone=blocks.flatMap(k=>k.b.gone)
 data.B=data.B.filter(b=>{let [x,z]=middle(b[2]);return !gone.some(p=>Math.abs(p[0]-x)<.4&&Math.abs(p[1]-z)<.4)})
 // the blocks of flats and other large buildings among them that somebody has looked at keep the outline of the map
 for(let {b} of blocks)for(let [x,z,look] of b.flats||[]){let i=data.B.findIndex(q=>!q.draw&&!q.front&&q[5]!=='roof'&&within(x,z,q[2]));if(i<0)continue
  let q=data.B[i]=[look.floors,...data.B[i].slice(1,6)],[u,w]=look.move||[0,0];q[2]=q[2].map(([a,c])=>[a+u,c+w]);q.front={...FLATS,...look,flat:look.roof===undefined};q.wall=q.paint=look.wall;if(look.roof!==undefined)q.roof=look.roof}
 for(let {rows} of blocks)for(let b of rows){let xs=b[2].map(q=>q[0]),zs=b[2].map(q=>q[1]);if(mine((Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2))data.B.push(Object.assign([...b],{paint:b.paint,draw:b.draw}))}
 data.walls=(data.walls||[]).filter(r=>!zone(r[0],r[1],2.5))
 // bare earth in the gardens is lawn here
 let [v,t]=data.ground[8],[w,u]=data.ground[7],keep=[]
 for(let i=0;i<t.length;i+=3){let p=[0,1,2].map(k=>[v[2*t[i+k]],v[2*t[i+k]+1]]);if(zone((p[0][0]+p[1][0]+p[2][0])/30,(p[0][1]+p[1][1]+p[2][1])/30,6))for(let q of p){u.push(w.length/2);w.push(...q)}else keep.push(t[i],t[i+1],t[i+2])}
 data.ground[8]=[v,keep]
 // a pool that a wall, a house or a drive runs through is given up
 let dry=blocks.flatMap(k=>k.b.dry||[]);if(dry.length&&data.ground[9]){let [v,t]=data.ground[9],keep=[]
  for(let i=0;i<t.length;i+=3){let x=0,z=0;for(let k=0;k<3;k++){x+=v[2*t[i+k]]/30;z+=v[2*t[i+k]+1]/30}
   if(dry.some(r=>x>r[0]-.2&&x<r[2]+.2&&z>r[1]-.2&&z<r[3]+.2))for(let k=0;k<3;k++){u.push(w.length/2);w.push(v[2*t[i+k]],v[2*t[i+k]+1])}else keep.push(t[i],t[i+1],t[i+2])}
  data.ground[9]=[v,keep]}
 let along=(d,b)=>b.zones.some(z=>d>z[0]&&d<z[1])
 data.lamps=(data.lamps||[]).filter(r=>!find(r[0],r[1],(d,o,b)=>along(d,b)&&Math.abs(o)<7))
 data.cars=(data.cars||[]).filter(r=>!find(r[0],r[1],(d,o,b)=>b.paved.some(p=>p[1]-p[0]>2&&Math.min(Math.abs(p[2]),Math.abs(p[3]))<4&&(p[2]+p[3])*o>0&&Math.abs(o)<7&&d>p[0]-2.6&&d<p[1]+2.6))) // nobody parks across a drive
 data.cars=data.cars.filter(r=>!find(r[0],r[1],(d,o,b)=>d>0&&d<b.length&&Math.abs(o)<b.width/2-1.6)) // or in the middle of the road
 let left=data.cars.map(r=>blocks.map(({b,K})=>[b,...K.back(r[0],r[1])]).filter(([b,d,o])=>d>0&&d<b.length&&o<0&&o>-7))
 data.cars=data.cars.filter(r=>!find(r[0],r[1],(d,o,b)=>o>0&&o<7&&left.some(l=>l.some(q=>q[0]===b&&Math.abs(q[1]-d)<7)))) // or opposite another car, where nobody could pass
 // The trees along the street are ours. Those in the gardens stay, and one that would stand in a house, a drive or a pool
 // moves to the nearest place that is free, so that a leafy suburb stays as leafy as it is.
 let street=(x,z)=>find(x,z,(d,o,b)=>b.zones.some(z=>d>z[0]&&d<z[1]&&(z[2]+z[3])*o>0&&Math.abs(o)<Math.min(Math.abs(z[2]),Math.abs(z[3]))+3.2))
 let [pv,pt]=data.ground[9]||[[],[]],wet=(x,z)=>{for(let i=0;i<pt.length;i+=3)if(Math.hypot((pv[2*pt[i]]+pv[2*pt[i+1]]+pv[2*pt[i+2]])/30-x,(pv[2*pt[i]+1]+pv[2*pt[i+1]+1]+pv[2*pt[i+2]+1])/30-z)<2.4)return true;return false}
 let taken=(x,z)=>find(x,z,(d,o,b,K)=>b.zones.some(q=>K.inRect(d,o,q,1))&&!K.clearOf(d,o,.6)||b.pools.some(p=>K.inRect(d,o,p,1.2)))||wet(x,z)||blocks.some(k=>k.inside(x,z,1.6))
 data.trees=(data.trees||[]).flatMap(r=>{
  if(street(r[0],r[1]))return []
  if(!taken(r[0],r[1]))return [r]
  for(let far=1;far<=7;far++)for(let n=0;n<12;n++){let a=n*Math.PI/6+r[0],x=r[0]+far*Math.cos(a),z=r[1]+far*Math.sin(a);if(zone(x,z)&&!street(x,z)&&!taken(x,z)&&!houseAt(x,z))return [[x,z,...r.slice(2)]]}
  return []})
 data.trees.push(...blocks.flatMap(k=>k.trees).filter(t=>mine(t[0],t[1])))
 data.local=[...(data.local||[]),...blocks.flatMap(k=>k.parts).filter(r=>mine(r[0],r[1]))]})

// for tools/check_walls.js: one entry for each block
CITY.plotted??={}
let seen={}
for(let [area,name,id,x,z,ux,uz,length,width] of CITY.homes){
 let n=seen[name]=(seen[name]||0)+1,at=(d,o)=>[x+d*ux-o*uz,z+d*uz+o*ux]
 CITY.plotted[name+(n>1?' '+n:'')]={at,lanes:[1.8-width/2,.2],length:Math.floor(length),loose:()=>{
  let {b,K}=made.get(area+id),near=[...made.values()].filter(k=>k.b!==b&&Math.hypot(k.b.O[0]-b.O[0],k.b.O[1]-b.O[1])<400)
  let walls=near.flatMap(k=>k.b.lines.flatMap(l=>l.slice(1).map((q,i)=>[k.K.at(l[i][0],l[i][1]),k.K.at(q[0],q[1])])))
  let far=([px,pz],[[a,c],[e,f]])=>{let l=(e-a)**2+(f-c)**2||1,t=Math.max(0,Math.min(1,((px-a)*(e-a)+(pz-c)*(f-c))/l));return Math.hypot(px-a-t*(e-a),pz-c-t*(f-c))}
  return K.loose(b.lines.filter(l=>l[0][2]!=='house'),[]).filter(([d,o,open])=>{let p=at(d,o);return open||b.lines.flat().filter(q=>Math.hypot(q[0]-d,q[1]-o)<.05).length<2&&!walls.some(w=>far(p,w)<.3)&&![...made.values()].some(k=>k.inside(...p,.35))&&![[.4,0],[-.4,0],[0,.4],[0,-.4]].some(([a,c])=>houseAt(...at(d+a,o+c)))})}}}
}
