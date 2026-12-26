// Streams the wider city round the player. The city comes in 500 m squares, one file each, and each square is
// shown in steps: plain blocks far away, real facades and surfaced ground nearer, and shopfronts, balconies, cars, lamps,
// trees and garden walls close by. Everything is built a few milliseconds per frame and dropped once well behind.
{
const SIZE=500,HALF=250
const DATA=CITY.small?[1000,1300]:[2700,3300],near_=()=>({low:CITY.small?[350,500]:[450,650],standard:[650,900],high:[1100,1400]})[quality],CLOSE=()=>({low:[150,230],standard:[230,330],high:[360,480]})[quality]
// The older districts keep the number lists their meshes were made from. Nothing reads them again.
cells.clear();terrain.length=tint.length=segments.length=shopfronts.length=0
// Their ground and streets were drawn even when behind the player: give them bounds, so they are skipped there.
for(let o of S.children)if(o.isMesh&&!o.frustumCulled&&o.material.userData?.kind!==undefined){
 o.geometry.computeBoundingSphere();let s=o.geometry.boundingSphere;s.radius+=130;o.frustumCulled=true}
renderer.prepareSheet?.() // the 2D fallback reads the static batches before they are released
batches.clear();batches.plain=true;for(let k in lines)lines[k].length=0;for(let k in signQuads)signQuads[k].length=0;yardPlants.length=0

// ---------------------------------------------------------------- geometry helpers
const fresh=kind=>({kind,p:[],n:[],c:[],a:[],b:[],t:[],i:[]})
const collector=(...want)=>({made:{},has:()=>true,get(k){let kind=/^[a-z]+/.exec(k)[0];return want.includes(kind)?this.made[kind]??=fresh(kind):unseen}})
const free=function(){this.array=null}
function attribute(g,name,array,size,normalized=false,half=false){let a=half?new T.Float16BufferAttribute(array,size):new T.BufferAttribute(array,size,normalized);a.onUpload(free);g.setAttribute(name,a)}
let lastV=NaN,lastH=0;const toHalf=v=>v===lastV?lastH:(lastV=v,lastH=T.DataUtils.toHalfFloat(clamp(v,-65000,65000)))
// building parts, packed into 52 bytes a corner instead of 84
function* partMesh(s){
 if(!s?.p.length)return null
 let g=new T.BufferGeometry(),n=s.p.length/3,N=new Int8Array(n*4),K=new Uint8Array(n*4),B=new Uint16Array(n*4),H=new Uint16Array(n*4)
 for(let i=0;i<n;i++){for(let k=0;k<3;k++){N[4*i+k]=Math.round(s.n[3*i+k]*127);K[4*i+k]=Math.round(clamp(s.c[3*i+k],0,1)*255)}K[4*i+3]=255}
 yield
 for(let k=0;k<4;k++)for(let i=0;i<n;i++){B[4*i+k]=toHalf(s.b[4*i+k]);H[4*i+k]=toHalf(s.t[4*i+k])}
 yield
 let P=new Float32Array(s.p);g.setAttribute('position',new T.BufferAttribute(P,3));g.computeBoundingSphere() // kept: on foot these are solid
 attribute(g,'normal',N,4,true);attribute(g,'color',K,4,true);attribute(g,'fa',new Float32Array(s.a),4);attribute(g,'fb',B,4,false,true);attribute(g,'fc',H,4,false,true)
 let index=new T.BufferAttribute(n>65535?new Uint32Array(s.i):new Uint16Array(s.i),1);g.setIndex(index)
 let o=new T.Mesh(g,s.kind==='rail'?cells.railMat:cells.mat);o.receiveShadow=true;o.castShadow=s.kind!=='rail';if(s.kind==='rail')o.renderOrder=2;o.userData.still=true;o.userData.pieces=s.pieces||[]
 return o}
const lifted=(o,x,z,r)=>{ // the ground shader raises these, so their bounds have to know
 let lo=1e9,hi=0;for(let i=-1;i<=1;i+=.25)for(let j=-1;j<=1;j+=.25){let h=gnd(x+i*r,z+j*r);lo=Math.min(lo,h);hi=Math.max(hi,h)}
 return new T.Sphere(new V(x,(lo+hi)/2,z),hypot(r*1.42,(hi-lo)/2+12))}
function flatMesh(points,uvScale,material,tones){
 let g=CITY.flatShape(CITY.weld(points,tones),uvScale)
 let o=new T.Mesh(g,material);o.receiveShadow=true;o.customDepthMaterial=landDepth;return o}
// The graphics card lifts flat things by the grid of heights. Where the ground is drawn at a height of its own (the sixth entry
// in CITY.shelves), each triangle goes there by the place of its middle. sink() does it for paint, whose triangles share no corners.
const middle3=(v,i,n,k=0)=>(v[i+k]+v[i+k+n]+v[i+k+2*n])/3
function sink(g){for(let v=g.attributes.position.array,i=0;i<v.length;i+=9){let floor=shelfFloor(middle3(v,i,3),middle3(v,i,3,2));if(floor)for(let k=i;k<i+9;k+=3)v[k+1]+=floor(v[k],v[k+2])-townGnd(v[k],v[k+2])}}
// The ground does share them, so the corners of the triangles on such a floor are kept apart from those of the ones beside it.
function groundMesh(points,uvScale,material){
 let low=null,floors=[];for(let i=0;i<points.length;i+=6){let f=shelfFloor(middle3(points,i,2),middle3(points,i,2,1));if(f){if(!floors.includes(f))floors.push(f);(low??=new Uint8Array(points.length/2)).fill(floors.indexOf(f)+1,i/2,i/2+3)}}
 let {xz,index,tone}=CITY.weld(points,low),g=CITY.flatShape({xz,index},uvScale)
 if(low)for(let v=g.attributes.position.array,i=0;i<tone.length;i++)if(tone[i]){let x=xz[2*i],z=xz[2*i+1];v[3*i+1]=floors[tone[i]-1](x,z)-townGnd(x,z)}
 let o=new T.Mesh(g,material);o.receiveShadow=true;o.customDepthMaterial=landDepth;return o}
const unpack=([v,index],from=0,to=index.length)=>{let out=[];for(let i=from;i<to;i++)out.push(v[2*index[i]]/10,v[2*index[i]+1]/10);return out}

// ---------------------------------------------------------------- squares and quarters
const squares=new Map(),key=(area,i,j)=>area+i+'_'+j
// Read only loaded tiles under the player. Packed ground coordinates are decimetres.
CITY.softSurface=(x,z)=>{
 for(let sq of squares.values()){
  if(!sq.data||Math.abs(sq.x-x)>HALF||Math.abs(sq.z-z)>HALF)continue
  for(let k in softLayers){
   let layer=sq.data.ground[k];if(!layer)continue
   let [v,index]=layer
   for(let i=0;i<index.length;i+=3){
    let a=index[i]*2,b=index[i+1]*2,c=index[i+2]*2
    if(groundTriangleAt(x*10,z*10,v[a],v[a+1],v[b],v[b+1],v[c],v[c+1]))return softLayers[k]
   }
  }
 }
}
for(let a of CITY.areas)for(let [i,j] of a.tiles){
 let sq={area:a.name,i,j,x:(i+.5)*SIZE,z:(j+.5)*SIZE,state:'none',data:null,ground:null,groundJob:false,flat:null,quarters:[]}
 for(let k=0;k<4;k++)sq.quarters.push({sq,x:(i+(k&1?.75:.25))*SIZE,z:(j+(k&2?.75:.25))*SIZE,B:[],blocks:null,shell:null,close:null,woods:null,busy:false,solids:[],closeSolids:[]})
 squares.set(key(a.name,i,j),sq)}
// "core": the buildings of Sea Point and Green Point. They are known from the start and never forgotten, and
// their ground, trees and garden walls are index.html's, so only the facades and what hangs on them come and go.
for(let b of CITY.later){
 let xs=b[2].map(q=>q[0]),zs=b[2].map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),x=(x0+x1)/2,z=(z0+z1)/2,i=Math.floor(x/SIZE),j=Math.floor(z/SIZE),name=key('core',i,j),sq=squares.get(name)
 if(!sq){
  sq={area:'core',core:true,i,j,x:(i+.5)*SIZE,z:(j+.5)*SIZE,state:'ready',data:{B:[],ground:[]},ground:null,flat:null,quarters:[],reach:HALF,over:0,paths:null,walls:[[],[],[],[]],gateway:CITY.coreGateway}
  for(let k=0;k<4;k++)sq.quarters.push({sq,x:(i+(k&1?.75:.25))*SIZE,z:(j+(k&2?.75:.25))*SIZE,B:[],things:{},blocks:null,shell:null,close:null,woods:null,busy:false,solids:[],closeSolids:[],reach:HALF/2,over:0})
  squares.set(name,sq)}
 let q=sq.quarters[(x>=sq.x?1:0)+(z>=sq.z?2:0)],r=hypot(x1-x0,z1-z0)/2+3
 sq.data.B.push(b);q.B.push(b)
 for(let cell of [sq,q])cell.reach=Math.max(cell.reach,3+Math.max(cell.x-x0,x1-cell.x,cell.z-z0,z1-cell.z))
 q.over=Math.max(q.over,Math.max(Math.abs(x-q.x),Math.abs(z-q.z))+r-HALF/2);sq.over=Math.max(sq.over,q.over)}
CITY.later=null
const away=(x,z,cx,cz,h)=>hypot(Math.max(0,Math.abs(x-cx)-h),Math.max(0,Math.abs(z-cz)-h))
// The map sometimes has one building inside another: a tower and the car park under it, or a station drawn twice.
// One that is no taller than the building round it can't be seen, so it goes. A taller one stands on the other as
// its podium, set back a little so that their walls don't lie in the same place
// (CITY.setBack in city/levels.js).
function untangle(B){
 let list=B.filter(b=>b[5]!=='roof').map(b=>{let xs=b[2].map(q=>q[0]),zs=b[2].map(q=>q[1]);return {b,high:b.tall||3.1*(b[0]||1),size:Math.abs(area2(b[2])),x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}})
 let within=(o,h)=>{ // most of o's outline, pulled in a little, lies in h
  if(o.x0<h.x0-2||o.x1>h.x1+2||o.z0<h.z0-2||o.z1>h.z1+2||o.size>h.size*1.01)return false
  let all=0,hit=0,s=area2(o.b[2])>0?1:-1
  each([...o.b[2],o.b[2][0]],(x,z,l,r,X,Z)=>{for(let d=Math.min(1,l/2);d<l;d+=2){all+=1;if(inside(X+d*sin(r)-s*.4*cos(r),Z+d*cos(r)+s*.4*sin(r),h.b[2]))hit+=1}})
  return hit>all*.8}
 let gone=new Set()
 for(let o of list.sort((a,b)=>a.size-b.size))for(let h of list)if(h!==o&&!gone.has(h.b)&&within(o,h)){
  if(o.high<=h.high+1.5){gone.add(o.b);break}
  o.b.podium=h.b}
 for(let {b} of list)if(b.podium)b[2]=CITY.setBack(b[2])
 return B.filter(b=>!gone.has(b))}
// What is the ground at a place? Shrubs and stones stay off tar, paving, paths, water and sports fields, and nothing at all is planted or
// built in a pool. The surfaces are the layers of `data.ground`: 6 is sand, 7 and 8 are grass, 12 mown sports turf, 9 swimming pools and
// hard courts, 11 ponds. A square's triangles are sorted into cells the first time it is asked.
const SOFT=new Set([6,7,8]),WET=new Set([9,11]),POND=new Set([11,18]),PAVED=10,cellAt=(x,z)=>Math.floor(x/PAVED)*65536+Math.floor(z/PAVED)
const intoCells=(cells,t)=>{let [a,b,c,d,e,f]=t;for(let x=Math.floor(Math.min(a,c,e)/PAVED);x<=Math.floor(Math.max(a,c,e)/PAVED);x++)for(let z=Math.floor(Math.min(b,d,f)/PAVED);z<=Math.floor(Math.max(b,d,f)/PAVED);z++){let k=x*65536+z;cells.has(k)?cells.get(k).push(t):cells.set(k,[t])}}
// the triangles of some of the layers, for each square
function sorted(takes){
 let made=new WeakMap,of=data=>{let cells=made.get(data);if(cells)return cells;made.set(data,cells=new Map)
  data.ground.forEach(([v,index],layer)=>{if(takes(layer))for(let i=0;i<index.length;i+=3)intoCells(cells,[0,1,2].flatMap(k=>[v[2*index[i+k]]/10,v[2*index[i+k]+1]/10]))});return cells}
 of.again=data=>made.delete(data);return of}
const tarCells=sorted(k=>k===0),pavedCells=sorted(k=>!SOFT.has(k)),wetCells=sorted(k=>WET.has(k)),pondCells=sorted(k=>POND.has(k)),parkCells=sorted(k=>k===7||k===12)
const onTriangle=(x,z,[a,b,c,d,e,f])=>{let p=(c-a)*(z-b)-(d-b)*(x-a),q=(e-c)*(z-d)-(f-d)*(x-c),r=(a-e)*(z-f)-(b-f)*(x-e);return p>=0&&q>=0&&r>=0||p<=0&&q<=0&&r<=0}
const covers=(cells,x,z)=>{let l=cells.get(cellAt(x,z));if(l)for(let t of l)if(onTriangle(x,z,t))return true;return false}
// a place, or a circle of `m` metres round it
function touches(cells,x,z,m){
 if(!cells.size)return false
 if(m){let any=false;for(let i=Math.floor((x-m)/PAVED);i<=Math.floor((x+m)/PAVED);i++)for(let j=Math.floor((z-m)/PAVED);j<=Math.floor((z+m)/PAVED);j++)any||=cells.has(i*65536+j)
  if(!any)return false
  for(let i=0;i<8;i++)if(covers(cells,x+m*cos(i*PI/4),z+m*sin(i*PI/4)))return true}
 return covers(cells,x,z)}
// The tables that know the ground at a place, looked up by number: garden walls ask thousands of times
const tables=new Map,NONE=[],tablesAt=(x,z)=>tables.get(Math.floor(x/SIZE)*65536+Math.floor(z/SIZE))||NONE
function setTable(sq,data){let k=sq.i*65536+sq.j,l=(tables.get(k)||NONE).filter(d=>d!==sq.data);if(data)l.push(data);tables.set(k,l);sq.data=data}
const groundAt=(x,z,m,cells)=>{if(CITY.river?.(x,z,0)<0)return true;for(let d of tablesAt(x,z))if(touches(cells(d),x,z,m))return true;return false}
CITY.paved=(x,z,m=1)=>groundAt(x,z,m,pavedCells)
// tar only, while the table of a square is still being laid out. Beyond its edges a street counts, as wide as its own table says
const tarOf=(i,j,data)=>{let cells=tarCells(data);return (x,z)=>Math.floor(x/SIZE)===i&&Math.floor(z/SIZE)===j?covers(cells,x,z):roadAt(x,z)[0]<0}
// Water, or a court: from the map, the older middle of the map, and the pools of streets modelled by hand or by rule,
// which put their outlines into CITY.basins as soon as they are known.
const basins=new Map;let known=0
const handed=new Set // the blocks of made-up homes whose pools are in there
function basinCells(){for(;known<CITY.basins.length;known++){let ring=CITY.basins[known];for(let i=2;i<ring.length;i++)intoCells(basins,[...ring[0],...ring[i-1],...ring[i]])}return basins}
// is there water within d of a house front? Then no stoep stands there, nor the posts of its roof
CITY.wetBefore=(x,z,nx,nz,l,d)=>{let n=Math.ceil(l/1.2);for(let i=0;i<=n;i++)for(let k of [.3,.65,1]){let a=(i/n-.5)*l;if(CITY.wet(x+a*nz+k*d*nx,z-a*nx+k*d*nz,.1))return true}return false}
// and whether a tree stands there: its trunk would come up through the roof of a veranda
CITY.treeBefore=(x,z,nx,nz,l,d)=>{
 for(let q of squares.values())if(q.data?.trees&&Math.abs(q.x-x)<HALF+l+d&&Math.abs(q.z-z)<HALF+l+d)
  for(let t of q.data.trees)if(t[2]!==7&&t[2]!==CITY.kinds.BUSH){let X=t[0]-x,Z=t[1]-z,out=X*nx+Z*nz;if(out>-.3&&out<d+.4&&Math.abs(X*nz-Z*nx)<l/2+.4)return true}
 return false}
CITY.wet=(x,z,m=0)=>touches(basinCells(),x,z,m)||touches(wetCells(GP),x,z,m)||groundAt(x,z,m,wetCells)
// open water and nothing else: a pond or a swimming pool, no courts. For city/splash.js
CITY.pond=(x,z)=>covers(basinCells(),x,z)||covers(pondCells(GP),x,z)||tablesAt(x,z).some(d=>covers(pondCells(d),x,z))
// A park, a green or a sports field: layers 7 and 12. Layer 8 is the grass under everything else, gardens too. The wall of
// a garden neither stands before a park nor goes through one.
CITY.park=(x,z)=>{for(let d of tablesAt(x,z))if(covers(parkCells(d),x,z))return true;return false}
// A square of data has just come. While somebody plays it is taken in bit by bit, in CITY.step(), because all at once it held up the
// picture for a moment, and two often come together. Until then it counts as asked for. The tools in tools/ get it at once.
const arrived=[],WANTED=350;let taking=null,turns=false // WANTED: how near a square has to be to come before everything else
CITY.tile=(area,i,j,data)=>{
 let sq=squares.get(key(area,i,j));if(!sq)return
 let work=takeIn(sq,area,i,j,data);if(CITY.playing&&!launching&&!window.looking){arrived.push({sq,run:work});return}
 for(;;)if(work.next().done)return}
function* takeIn(sq,area,i,j,data){
 CITY.roundKerbs(area,i,j,data);yield;CITY.lanes.tile(area,i,j,data);yield
 CITY.measured(area+'/'+i+'_'+j,data.B);data.B=untangle(data.B)
 let green=parkCells(data) // before a garden that is laid out by hand puts its lawn into the same layer
 if(data.walls)data.walls=data.walls.filter(([x,z,r,side])=>![-1,0,1].some(k=>touches(wetCells(data),x+k*sin(r),z+k*cos(r),.2))&&!covers(green,x+4*side*cos(r),z-4*side*sin(r))) // no garden wall through a pool
 for(let b of data.homes||[])if(!handed.has(area+b.id)){handed.add(area+b.id);CITY.kit(b.O,b.U).basins(b.pools)}
 // Filter before building meshes or collision lists. Hand-surveyed streets
 // then add their own trees from street-level references.
 if(data.trees)data.trees=data.trees.filter(treeFilter(area+'/'+i+'_'+j))
 // and those that stand in the pavement or on a middle strip (tools/street_trees.py). They keep their kind: a 1 at the end says so
 let row=CITY.streetTrees?.[area+'/'+i+'_'+j];if(row){data.trees??=[];for(let k=0;k<row.length;k+=4)data.trees.push([row[k]/10,row[k+1]/10,0,row[k+2]/10,row[k+3]/10,1])}
 let mapped=new Set(data.trees),ruled=new Set(data.walls)
 for(let change of CITY.local||[]){change(area,i,j,data);yield} // streets modelled by hand
 data.B=data.B.filter(offPavement)
 CITY.publicSteps?.(area,i,j,data);yield // the steps between them (city/public-steps.js), once every house stands where it stays
 // a street with trees planted by hand has all of its own: none from the map between them
 let own=(data.trees||[]).filter(t=>!mapped.has(t)&&t[2]!==CITY.kinds.BUSH);if(own.length&&row)data.trees=data.trees.filter(t=>!t[5]||!own.some(o=>hypot(o[0]-t[0],o[1]-t[1])<13))
 // what the buildings are that the map has no use for (tools/building_uses.py), but for those made by hand
 let uses=CITY.uses?.at[area+'/'+i+'_'+j]
 if(uses){let of=new Map;for(let k=0;k<uses.length;k+=3)of.set(uses[k]*131072+uses[k+1],CITY.uses.kinds[uses[k+2]])
  for(let b of data.B)if(b[5]==='yes'&&!b.front&&!b.draw&&b.wall===undefined){let [x,z]=b.corner||b[2][0];b[5]=of.get(Math.round(x*10)*131072+Math.round(z*10))||'yes'}} // corner: where the map has it, if it has been moved since
 // a shop or an office has no garden: the walls made up along the street stay with the homes
 if(ruled.size){let shut=data.B.filter(b=>/^(retail|commercial|supermarket|office)$/.test(b[5])&&!(b[5]==='office'&&b[0]<3&&b[1]<330)).map(b=>[extent(b[2]),b[2]])
  let faces=([x,z,r,e])=>shut.some(([[X,Z,R],p])=>hypot(X-x,Z-z)<R+13&&[1,3,5,7,9,11].some(d=>inside(x+e*d*cos(r),z-e*d*sin(r),p)))
  if(shut.length)data.walls=data.walls.filter(w=>!ruled.has(w)||!faces(w))}
 for(let cells of [wetCells,pondCells,pavedCells])cells.again(data) // they may have given up a pool
 data.B=CITY.onLevels(data.B) // their storeys, now that all of them have their place and their use (city/levels.js)
 let tar=tarOf(i,j,data);CITY.lanes.crossings(data,i,j);CITY.layStops(area,i,j,data,tar);yield
 CITY.lanes.clear(data,i,j)
 for(let b of data.B)addHouse(b[2],b)
 let near=([x,z])=>x>sq.x-HALF-6&&x<sq.x+HALF+6&&z>sq.z-HALF-6&&z<sq.z+HALF+6,shelters=CITY.stopPosts(near)
 CITY.spread(data,[CITY.older,...beside(sq).filter(o=>o!==sq&&o.data).map(o=>o.data)],shelters.map(([x,z,room])=>({x,z,room})),tar)
 // The map does not say which way a bench faces. Near the shore it looks out to sea: at the nearest point of the coast.
 for(let q of data.things||[])if(q[3]==='bench'&&!q[2]){let best=150;each(CITY.land.coast,(x,z,l,r)=>{let t=clamp((q[0]-x)*sin(r)+(q[1]-z)*cos(r),-l/2,l/2),X=x+t*sin(r)-q[0],Z=z+t*cos(r)-q[1],d=hypot(X,Z);if(d<best){best=d;q[2]=Math.atan2(X,Z)||1e-6}})}
 if(data.trees){
  let posts=[...data.posts.map(p=>[p.x,p.z,p.kind==='traffic light'?.4:.3]).filter(near),...(data.things||[]).filter(r=>r[3]==='bus_stop').map(r=>{let e=CITY.kerbside('bus_stop',r[0],r[1],{placed:data.posts})||{x:r[0],z:r[1]};return [e.x,e.z,.4]}),...shelters]
  data.trees=data.trees.flatMap(t=>{let p=roadAt(t[0],t[1])[0]>.1?t:CITY.offRoad(t[0],t[1],.4,4);return p===t?[t]:p?[[...p,...t.slice(2)]]:[]}) // none stands in a road
  data.trees=CITY.clearPosts(data.trees,posts,CITY.besideRoad)}
 if(data.trees?.some(t=>t[2]===7))data.trees=data.trees.filter(([x,z,kind,,w])=>kind!==7||!touches(pavedCells(data),x,z,w*.4)) // low bushes of the slopes
 data.ground=data.ground?.map(([v,index])=>[new Float32Array(v),new (v.length>131072?Uint32Array:Uint16Array)(index)]) // half the memory of lists
 setTable(sq,data);sq.state='ready';scrub.cell='' // the shrubs round the player are planted again, off the paving
 let quarter=(x,z)=>sq.quarters[(x>=sq.x?1:0)+(z>=sq.z?2:0)]
 // A building belongs to one quarter, but its far walls may be several quarters away.
 sq.reach=HALF
 // no tree or bush stands in a house and comes out of its roof, unless it was planted in a court or a deck of a bigger place made by hand
 if(data.trees)data.trees=CITY.oneByOne(data.trees)
 if(data.trees)data.trees=data.trees.filter(t=>{let b=houseAt(t[0],t[1])?.o;return !b||b.open||b.draw&&b[1]>=180})
 for(let q of sq.quarters){q.B=[];q.things={};q.reach=HALF/2}
 for(let b of data.B){
  let xs=b[2].map(q=>q[0]),zs=b[2].map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
  let q=quarter((x0+x1)/2,(z0+z1)/2)
  for(let cell of [sq,q])cell.reach=Math.max(cell.reach,3+Math.max(cell.x-x0,x1-cell.x,cell.z-z0,z1-cell.z))
  q.B.push(b)}
 for(let kind of ['lamps','walks','cars','trees','marks','arrows','signs','signals','stops','things','local','woods','rest'])for(let r of data[kind]||[])(quarter(r[0],r[1]).things[kind]??=[]).push(r)
 // A kerb runs on through several quarters, and each draws its own part. Left whole, it was drawn with the quarter it begins
 // in, so that one half a kilometre long was missing beside the player and stopped dead at the edge of the square.
 for(let path of data.curbs||[]){let run=null,own=null
  for(let k=1;k<path.length;k++){
   let [x,z]=path[k-1],[u,v]=path[k],cuts=[0,1]
   for(let [a,b,m] of [[x,u,sq.x],[z,v,sq.z]])if((a-m)*(b-m)<0)cuts.push((m-a)/(b-a))
   cuts.sort((a,b)=>a-b)
   for(let i=1;i<cuts.length;i++){
    let [s,e]=[cuts[i-1],cuts[i]],at=t=>t===0?path[k-1]:t===1?path[k]:[x+(u-x)*t,z+(v-z)*t],q=quarter(x+(u-x)*(s+e)/2,z+(v-z)*(s+e)/2)
    if(q!==own){own=q;let [X,Z]=at(s);(q.things.curbs??=[]).push(run=[path[0][2]?[X,Z,path[0][2]]:[X,Z]])} // each part keeps the paint of the whole
    run.push(at(e))}}}
 // a long building, such as the mall, reaches far out of the quarter that owns it
 sq.over=0
 for(let q of sq.quarters){q.over=0
  for(let [x,z,r] of [...q.B.map(reach),...(q.things.local||[])])q.over=Math.max(q.over,Math.max(Math.abs(x-q.x),Math.abs(z-q.z))+r-HALF/2)
  sq.over=Math.max(sq.over,q.over)}
 sq.paths=null}
function forget(sq){ // the square is far behind: give everything back
 for(let q of sq.quarters){dropClose(q);dropWoods(q);dropShell(q);dropMesh(q.blocks);q.blocks=null;q.B=[];q.things={}}
 dropGround(sq);dropMesh(sq.flat);sq.flat=null
 for(let b of sq.data.B){let xs=b[2].map(q=>q[0]),zs=b[2].map(q=>q[1])
  for(let x=Math.floor(Math.min(...xs)/20);x<=Math.floor(Math.max(...xs)/20);x++)for(let z=Math.floor(Math.min(...zs)/20);z<=Math.floor(Math.max(...zs)/20);z++){let l=houseCells.at(x*20+1,z*20+1),i=l.findIndex(h=>h.o===b);if(i>=0)l.splice(i,1)}}
 // how far its buildings reach is not known again until it is back. Kept, one far wall would hold up CITY.ready everywhere
 sq.reach=HALF;for(let q of sq.quarters)q.reach=HALF/2
 setTable(sq,null);sq.paths=sq.walls=null;sq.state='none'}
function dropMesh(o){if(!o)return;S.remove(o);o.traverse(m=>{if(m.isInstancedMesh)m.dispose();else if(m.geometry){m.geometry.dispose();if(m.userData.own){m.material.map?.dispose();m.material.dispose()}}})}
function unsolid(list){for(let o of list)offGrid(o);list.length=0}
function dropWoods(q){CITY.onlyWideShadow.delete(q.woods);dropMesh(q.woods);q.woods=null}
function dropShell(q){holdSets.delete(q.holds);q.holds=null;dropMesh(q.shell);q.shell=null;unsolid(q.solids)}
function dropClose(q){if(q.cars){let gone=new Set(q.cars),keep=standing.filter(s=>!gone.has(s));standing.length=0;for(let s of keep)standing.push(s);q.cars=null}if(q.close)for(let o of q.close.children){CITY.noWideShadow.delete(o);CITY.onlyWideShadow.delete(o)}dropMesh(q.close);q.close=null;waySets.delete(q.ways);q.ways=null;q.arranged=null;unsolid(q.closeSolids);for(let h of q.people||[])moveAway(h);q.people=null
 for(let l of q.lights||[]){let i=lights9.indexOf(l);if(i>=0)lights9.splice(i,1)}q.lights=null;if(q.loose)CITY.knock.remove(q.loose);q.loose=null;if(q.woods)fill(q.woods)}
function dropGround(sq){if(!sq.ground)return;S.remove(sq.ground);for(let o of sq.ground.children){o.geometry.dispose();o.material.dispose()}sq.town.dispose();sq.ground=null;if(sq.flat)sq.flat.visible=true}

// ---------------------------------------------------------------- far away: blocks and flat colour
const LAYER=[0x6e6f71,0x9c9184,0xa88a7a,0x9c9184,0x858585,0x9c9184,0xe4dac6,0x5f7440,0x6a6a49,0x3f7480,0xa8492f,0x24444a,0x5f7f45,0x6b645c,0x77797a,0x6e3f38,0x64754a,0x33513f,0x4aa0ae,0x8a6254,0x86888a,0x957d6f,0xb39f83,0x8f745c,0x74726f,0xa8705f,0x8c7462,0x96846c,0x9c9b98,0x8b8078,0x9c968c]
// Open ground (an alpha of 0 in the colour) looks as city/terrain.js draws it, or a hillside in a square would be one shade
// with a hard edge to the mountain above it. The slope is worked out at the corners, which are 42 m apart at most.
const flatMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,metalness:0,envMapIntensity:.55})
flatMat.onBeforeCompile=s=>{
 s.uniforms.groundPhoto=groundPhoto;s.uniforms.peakPhoto={value:peakPhoto};Object.assign(s.uniforms,NEARBY)
 s.vertexShader='varying vec3 vUp;\n'+PIN+s.vertexShader.replace('#include <begin_vertex>',PINV+`
  vAt.y=gnd(vAt.xz);vUp=vec3(gnd(vAt.xz-vec2(14.,0.))-gnd(vAt.xz+vec2(14.,0.)),28.,gnd(vAt.xz-vec2(0.,14.))-gnd(vAt.xz+vec2(0.,14.)));`)
 s.fragmentShader='varying vec3 vUp;\n'+PIN+NOISE+HILLSIDE+ROCK+OPEN+s.fragmentShader.replace('#include <color_fragment>',`
  vec3 nu=normalize(vUp);
  if(vColor.a<.5){float far=length(cameraPosition-vAt);diffuseColor.rgb=openGround(vAt,nu,far,rockAt(vAt,nu));}
  else diffuseColor.rgb*=vColor.rgb;`)
 .replace('#include <normal_fragment_maps>','normal=normalize((viewMatrix*vec4(nu,0.)).xyz);')}
onLand(flatMat)
function* flatGround(sq){
 let pos=[],tones=[]
 for(let k=0;k<sq.data.ground.length;k++){let layer=sq.data.ground[k],c=C3(LAYER[k]),tone=((k===8?0:255)<<24|Math.round(c.b*255)<<16|Math.round(c.g*255)<<8|Math.round(c.r*255))>>>0;for(let i=0;i<layer[1].length;i+=1500){let v=drape(unpack(layer,i,Math.min(i+1500,layer[1].length)),42,true);for(let q of v)pos.push(q);for(let n=v.length/2;n--;)tones.push(tone);yield}}
 let o=flatMesh(pos,0,flatMat,tones);o.geometry.boundingSphere=lifted(o,sq.x,sq.z,HALF);o.position.y=-.06
 o.userData.solid=false;sq.flat=o;S.add(o);if(sq.ground)o.visible=false}
// height and colours of a building as a plain block, or nothing for sheds and roofs on posts. tools/skyline.js asks too.
CITY.farBlock=b=>{
 let [levels,area,p,,,type]=b;if(type==='roof'||area<30)return null
 let ground=gnd(...p[0]),k=hash(...(b.corner||p[0])),floors=levels||(area<150?1:2),fh=type==='office'?3.2:3,small=floors<3&&!b.draw
 let colour=b.paint!==undefined?C3(b.paint):C3(floors>4?LATE.concat(PLASTER)[Math.floor(k*16)]:COTTAGE.concat(PLASTER)[Math.floor(k*20)]).multiplyScalar(.9)
 return {ground,k,floors,fh,small,colour,top:ground+floors*fh+.6,tiled:small&&k>.4}}
const TILED=0x9a5a42,FLAT=0x9a968d
// Too far away for windows, so these do without the facade shader: plain colours, a little darker and bluer for the
// glass, so that nothing changes when the facades take over.
const blockMat=onLand(new T.MeshLambertMaterial({vertexColors:true}),false),GLAZED=[.9,.93,.99]
for(let m of [blockMat,flatMat]){ // never seen: prepare() finds them and makes their programs while the game loads
 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(9),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(9),3));g.setAttribute('color',new T.BufferAttribute(new Uint8Array(12),4,true))
 let o=new T.Mesh(g,m);o.visible=o.userData.solid=false;S.add(o)}
function plainMesh(s){
 if(!s.p.length)return null
 let g=new T.BufferGeometry(),n=s.p.length/3,N=new Int8Array(n*4),K=new Uint8Array(n*4)
 for(let i=0;i<n;i++){let wall=s.n[3*i+1]<.5;for(let j=0;j<3;j++){N[4*i+j]=Math.round(s.n[3*i+j]*127);K[4*i+j]=Math.round(clamp(s.c[3*i+j]*(wall?GLAZED[j]:1),0,1)*255)}K[4*i+3]=255}
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(s.p),3));g.computeBoundingSphere();attribute(g,'position',g.attributes.position.array,3);attribute(g,'normal',N,4,true);attribute(g,'color',K,4,true)
 let index=new T.BufferAttribute(n>65535?new Uint32Array(s.i):new Uint16Array(s.i),1);index.onUpload(free);g.setIndex(index)
 let o=new T.Mesh(g,blockMat);o.receiveShadow=o.castShadow=o.userData.still=true;return o}
function* blocksOf(q){
 let s=fresh('shell'),n=0
 for(let b of q.B){
  let far=CITY.farBlock(b);if(!far)continue
  let {ground:g,k,floors,fh,top,colour:col,small}=far,p=b[2],type=b[5],sign=area2(p)>0?1:-1
  each([...p,p[0]],(x,z,l,r)=>panel(s,x,z,g-4,top,l,cos(r)*sign,-sin(r)*sign,col,[small?3:3.2,type==='office'?.8:.5,.95,2.42],[l<1.5||b.draw&&floors<2?0:1,k,k>.6?1:0,.5],fh,0,l,g))
  let roof=C3(b.roof??(far.tiled?TILED:FLAT))
  for(let t of T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(...v)),[])){let v=t.map(j=>p[j]);if((v[1][1]-v[0][1])*(v[2][0]-v[0][0])-(v[1][0]-v[0][0])*(v[2][1]-v[0][1])<=0)v.reverse();quad(s,v.map(([a,c])=>[a,top,c]),[0,1,0],roof,v,NOWIN,[10,k,0,0])}
  if(++n%12===0)yield}
 let o=plainMesh(s);if(o){o.userData.solid=false;q.blocks=o;S.add(o);if(q.shell)o.visible=false;else if(shadowed(q))shadowsStale=true}else q.blocks=new T.Group()
 standIns(q.sq)}

// ---------------------------------------------------------------- the horizon: squares that are not loaded
// From a hill or a roof the rest of the city shows as plain boxes, one mesh for sixteen squares, until its blocks are there.
// city/skyline.js has them all; tools/skyline.js makes it and says how it is packed.
if(CITY.skyline){
 let {colours,squares:packed}=CITY.skyline,box=new T.BoxGeometry(1,1,1).translate(0,.5,0),index=[...box.index.array];index.splice(18,6);box.setIndex(index);box.deleteAttribute('uv') // nobody sees them from below
 let tint=Array.from({length:colours.length/6},(_,i)=>[0,2,4].map(k=>parseInt(colours.substr(i*6+k,2),16)/255*.86)) // windows make a real front a little darker
 let mat=new T.MeshLambertMaterial(),roofs=[FLAT,TILED].map(c=>C3(c).toArray()),e=new Float32Array(16);e[15]=1
 mat.onBeforeCompile=s=>{s.vertexShader='attribute vec3 roof;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\nif(normal.y>.5)vColor=roof;')}
 // One mesh for every BLOCK by BLOCK squares: a mesh for each square was some 150 draw calls from anywhere in the city.
 const BLOCK=4,meshes=new Map()
 for(let [name,text] of Object.entries(packed)){
  let sq=squares.get(name);if(!sq)continue
  let k=Math.floor(sq.i/BLOCK)+','+Math.floor(sq.j/BLOCK),d=Uint8Array.from(atob(text),c=>c.charCodeAt(0));if(!meshes.has(k))meshes.set(k,[]);meshes.get(k).push([sq,d])}
 for(let list of meshes.values()){
  let all=list.reduce((n,[,d])=>n+d.length/11,0),g=box.clone(),top=new Float32Array(all*3),o=new T.InstancedMesh(g,mat,all),size=v=>(v/255)**2*300,from=0;o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(all*3),3)
  for(let [sq,d] of list){
   let n=d.length/11
   for(let i=from,q=0;q<d.length;i++,q+=11){
    let r=d[q+9]/256*PI,s=sin(r),c=cos(r),w=size(d[q+7]),l=size(d[q+8]),h=d[q+6]/2
    e[0]=w*c;e[2]=-w*s;e[5]=h+12;e[8]=l*s;e[10]=l*c // the hills under a city that isn't loaded lie up to 10 m low
    e[12]=(d[q]+256*d[q+1])/10-50+sq.i*SIZE;e[13]=(d[q+2+2]+256*d[q+5])/10-62;e[14]=(d[q+2]+256*d[q+3])/10-50+sq.j*SIZE
    o.instanceMatrix.array.set(e,i*16);o.instanceColor.array.set(tint[d[q+10]&127],i*3);top.set(roofs[d[q+10]>>7],i*3)}
   sq.far={o,from,n};from+=n}
  g.setAttribute('roof',new T.InstancedBufferAttribute(top,3));o.computeBoundingSphere();o.userData.still=true;o.userData.solid=false;o.matrixAutoUpdate=false;o.userData.squares=list.map(([sq])=>sq);S.add(o)}
 CITY.skyline=null}
// Each quarter's boxes go as soon as its own blocks or facades are there. Left up until the whole square is done, they
// stick out of the finished buildings. They come back when the square is given up.
function standIns(sq){
 if(!sq.far)return
 let {o,from,n}=sq.far,done=0;if(sq.data)sq.quarters.forEach((q,k)=>{if(!q.B.length||q.blocks||q.shell)done|=1<<k})
 if(done===(sq.done||0))return
 sq.done=done;o.visible=o.userData.squares.some(s=>(s.done||0)<15);let to=o.instanceMatrix.array.subarray(from*16,(from+n)*16),all=sq.boxes??=to.slice(),side=null
 if(done){ // the boxes are in the order of the table; if skyline.js is older than the square, go by where they stand
  side=[];for(let b of sq.data.B)if(CITY.farBlock(b))side.push(sq.quarters.findIndex(q=>q.B.includes(b)))
  if(side.length!==n)side=Array.from({length:n},(_,i)=>(all[i*16+12]>=sq.x?1:0)+(all[i*16+14]>=sq.z?2:0))}
 to.set(all);if(side)for(let i=0;i<n;i++)if(done>>side[i]&1)to.fill(0,i*16,i*16+12)
 o.instanceMatrix.addUpdateRange(from*16,n*16);o.instanceMatrix.needsUpdate=true}

// ---------------------------------------------------------------- nearer: ground with its real surfaces, and whole facades
// Two squares have to agree along their border, or paving stops there in a straight line. So the margin takes in all that is
// blurred across it, and 500 m is a whole number of the 20 m that the blur works in. It is drawn again (`remap`) once every
// square around is known.
function townMap(sq){ // as in index.html: how close the nearest building is, for one square
 let n=512,edge=70,span=SIZE+2*edge,box_=new V(sq.x-HALF-edge,sq.z-HALF-edge,span),list=[...squares.values()].filter(o=>o.data&&Math.abs(o.x-sq.x)<=SIZE&&Math.abs(o.z-sq.z)<=SIZE).flatMap(o=>o.data.B)
 let sheet=()=>{let c=document.createElement('canvas');c.width=c.height=n;return c}
 let one=(color,blur,wide)=>{let c=sheet(),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,n,n);g.setTransform(n/span,0,0,n/span,-box_.x*n/span,-box_.y*n/span);g.fillStyle=g.strokeStyle=color;g.lineWidth=9
  g.beginPath();for(let b of list){let p=b[2];if(!p.some(([x,z])=>x>box_.x-9&&x<box_.x+span+9&&z>box_.y-9&&z<box_.y+span+9))continue;let q=area2(p)<0?[...p].reverse():p;q.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.closePath()}
  g.fill();if(wide)g.stroke()
  for(let k=1;k<blur;k*=2){let d=document.createElement('canvas');d.width=d.height=c.width/2;let q=d.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,d.width,d.width);c.width=c.height=1;c=d}
  return c}
 let c=sheet(),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,n,n);g.globalCompositeOperation='lighter';g.imageSmoothingQuality='high'
 for(let o of [one('#800000',1.6),one('#7f0000',13,true)]){g.drawImage(o,0,0,n,n);o.width=o.height=1} // browsers are slow to give up canvases
 plantingBeds(g,box_.x,box_.y,n/span,beside(sq).flatMap(o=>o.data?.trees||[]).filter(([x,z])=>Math.abs(x-sq.x)<HALF+3&&Math.abs(z-sq.z)<HALF+3))
 let t=sq.town||new T.CanvasTexture(c);t.dispose();t.image=c;t.needsUpdate=true;t.flipY=false;t.anisotropy=2;renderer.initTexture(CITY.drawnOnce(t)) // now, not when somebody looks that way
 sq.whole=bordered(sq);return [t,box_]}
const bordered=sq=>beside(sq).every(o=>o.data||o.state==='failed')
function* remap(sq){townMap(sq);sq.whole=true;yield}
function* realGround(sq){
 let floor=seams(sq.x-HALF,sq.z-HALF,sq.x+HALF,sq.z+HALF),[town,box_]=townMap(sq),city={townMap:{value:town},townBox:{value:box_}},group=new T.Group();yield
 for(let k=0;k<sq.data.ground.length;k++){let layer=sq.data.ground[k],flat=[];if(!layer[1].length)continue
  for(let i=0;i<layer[1].length;i+=900){let part=drapeOnGrid(unpack(layer,i,Math.min(i+900,layer[1].length)));floor.add(k,part);for(let q of part)flat.push(q);yield}
  let m=onLand(groundMaterial(GROUND[k],'top',city,sq.area==='signal')),o=groundMesh(flat,GROUND[k].k,m);o.geometry.boundingSphere=lifted(o,sq.x,sq.z,HALF);group.add(o);yield}
 let [under,flat]=yield* floor.floor([...tablesAt(sq.x,sq.z).filter(d=>d!==sq.data),GP].map(d=>d.ground));if(under.length||flat.length){for(let i=0;i<under.length;i+=900){for(let q of drapeOnGrid(under.slice(i,i+900)))flat.push(q);yield}
  let o=groundMesh(flat,GROUND[8].k,onLand(groundMaterial(GROUND[8],'top',city,sq.area==='signal')));o.position.y=-SEAM;o.renderOrder=1;o.geometry.boundingSphere=lifted(o,sq.x,sq.z,HALF);group.add(o);yield} // drawn last, so almost all of it is hidden and costs nothing
 group.userData.solid=false;sq.town=town;sq.ground=group;S.add(group);if(sq.flat)sq.flat.visible=false}
toppling.boards=()=>plaques===S?[]:plaques.children
// run something that writes into the shared lists of index.html, and hand back only what it added
function capture(parts,fn){
 let was=bins,f=furniture.length,b=blocks.length,y=yardPlants.length,l=lights9.length,k=knockables.length,plates=new T.Group(),old=plaques,had=ways,made=holdSet()
 bins=parts;plaques=plates;ways=made
 try{fn()}finally{bins=was;plaques=old;ways=had;shopfronts.length=0}
 return {plates,ways:made,furniture:furniture.splice(f),blocks:blocks.splice(b),plants:yardPlants.splice(y),lights:lights9.splice(l),knockables:knockables.splice(k)}}
// Draws the same parts for a place of its own, such as city/silo.js: fn writes into the shared lists, and all of it comes
// back as one group of finished meshes. Nothing of it is added to the city.
CITY.apart=fn=>{
 let parts=collector('shell','trim','rail'),group=new T.Group(),marks={}
 let got=capture(parts,fn);if(got.plates.children.length)group.add(...got.plates.children)
 for(let k in parts.made){let it=partMesh(parts.made[k]),r;while(!(r=it.next()).done);if(r.value)group.add(r.value)}
 for(let [g,list] of batches){let leaf=foliageSet.has(g),o=new T.InstancedMesh(g,materials.get(g)||mat,list.length);list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)});onLand(o.material);o.customDepthMaterial=leaf?shadeOf(g):landDepth;o.castShadow=o.receiveShadow=true;group.add(o)}
 batches.clear();clearSigns();for(let k in lines){marks[k]=lines[k].splice(0)}
 if(marks.v.length)group.add(paintMesh(marks))
 return group}
// which triangles belong to one building or stretch of wall, and how far round it they reach
function piece(parts,kinds,x,z,r,fn){
 let from=kinds.map(k=>parts.made[k]?.i.length||0);fn()
 kinds.forEach((k,i)=>{let s=parts.made[k];if(s&&s.i.length>from[i])(s.pieces??=[]).push([x,z,r,from[i],s.i.length])})}
const reach=b=>b.reach||extent(b[2]) // b.reach: [x, z, radius] of a house whose walls stand far out from it
const extent=p=>{let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs);return [(a+b)/2,(c+d)/2,hypot(b-a,d-c)/2+3]}
const clearSigns=()=>{for(let k in signQuads)signQuads[k].length=0}
function* shellOf(q){
 let parts=collector('shell'),got=[],held=holdSet()
 for(let b of q.B){
  let keep=b[6],made;if(!Array.isArray(keep))b[6]=1;piece(parts,['shell'],...reach(b),()=>{holds=held;try{made=capture(parts,()=>raise(b))}finally{holds=null}});if(keep===undefined)b.length=6;else b[6]=keep
  clearSigns();batches.clear()
  // Some hand-modelled facades stand back from their mapped footprint.
  if(b.carWalls){for(let [a,c] of b.carWalls)q.solids.push(solid(...a,...c))}
  else got.push(...made.blocks)
  made.plates.children.forEach(o=>{o.geometry.dispose();if(!o.userData.shared){o.material.map.dispose();o.material.dispose()}});yield}
 let o=yield* partMesh(parts.made.shell)
 for(let [,,,,p] of got){each([...p,p[0]],(_,__,l,r,x,z,u,v)=>q.solids.push(solid(x,z,u,v)));yield}
 q.holds=held;holdSets.add(held);settlePipes(held)
 q.shell=o||new T.Group();q.shell.userData.solid=false;S.add(q.shell);if(q.blocks)q.blocks.visible=false;if(shadowed(q))if(q.blocks)shadowsRough=true;else shadowsStale=true;standIns(q.sq)}

// ---------------------------------------------------------------- close by: everything you can touch
const paintMat=onLand(roadPaint(.86))
function paintMesh(paint){let g=new T.BufferGeometry(),n=paint.v.length/3,N=new Int8Array(n*4);for(let i=0;i<n;i++)N[4*i+1]=127;let P=new T.BufferAttribute(new Float32Array(paint.v),3);g.setAttribute('position',P);g.computeBoundingSphere();P.onUpload(free);attribute(g,'normal',N,4,true);attribute(g,'color',new Float32Array(paint.c),3);attribute(g,'mark',new Float32Array(paint.m),4);attribute(g,'lie',new Float32Array(paint.r),1);sink(g);let o=new T.Mesh(g,paintMat);o.receiveShadow=true;return o}
const signMat=onLand(signMaterial(),false)
const leafDepth=new Map(),PAINTS=[PAINT,YELLOW,0xa8392f,0x8f8b80,0x8a5a4c]
// A set of lights on the left kerb, facing the traffic that arrives along r: a yellow pole and a black board with a white edge and a round
// top. arrows: a second column for the lane that turns, on the left (-1) or right (1) of the first. both: the same again for the other way
function signal(x,z,r,arrows=0,both=0){
 if(!fitsUnder(x,z,4))return
 pole(0xe4ad30,x,1.6,z,.105,3.2,.105)
 for(let a of both?[r,r+PI]:[r]){
  let nx=-sin(a),nz=-cos(a),at=(k,o)=>[x+nx*k+nz*o,z+nz*k-nx*o],plate=(c,o,y0,y1,w,k)=>{let [X,Z]=at(k,o);shape(airCube,c,X,(y0+y1)/2,Z,w,y1-y0,.05,0,a);shape(mastPole,c,X,y1,Z,w,.05,w,0,a+PI/2,PI/2)}
  let lamp=(c,o,y)=>{let [X,Z]=at(.2,o);rock(c,X,y,Z,.24,.24,.18)}
  for(let [c,m,k] of [[0x3c4144,.06,.07],[0xeceae2,.05,.1],[0x202425,0,.13]]){plate(c,0,2.29-m,3.2,.52+2*m,k);if(arrows)plate(c,arrows*.42,2.29-m,2.84,.32+2*m,k)} // grey from behind
  if(arrows){lamp(0x1f5f41,arrows*.42,2.52);lamp(0x4d3a22,arrows*.42,2.82)}
  for(let j=0;j<3;j++)lamp([0x31ff99,0x634326,0x712a20][j],0,2.52+j*.33)}}
function plainTree(x,z,h,w){ // back gardens and woods: one crown on a trunk
 if(!fitsUnder(x,z,h,w*.45))return
 let k=hash(z,x),t=.12+h*.028;w=clamp(w,h*.5,h*1.1)
 shape(gumTrunk,0xb8a894,x,h*.32,z,t*1.15,h*.64,t*1.15,0,k*6);treeFoot(x,z,t/2,[[x,0,z,t*.57],[x,h*.6,z,t*.36]])
 // Match the wider olive and taller plane silhouettes even in distant gardens.
 let low=h<8
 shape(shrub,new T.Color().setHSL(low?.26:.22,.13,.68+.2*hash(x,z)),x,h*(low?.63:.7),z,w*1.08,h*(low?.62:.79),w*.94,0,k*20)}
// the garden walls of a square, joined up with those of its neighbours, and shared out among its quarters
const beside=sq=>[...squares.values()].filter(o=>Math.abs(o.x-sq.x)<=SIZE&&Math.abs(o.z-sq.z)<=SIZE)
// laid out again if more neighbours have arrived since, and not before those next to the quarter are there
const laid=sq=>beside(sq).filter(o=>o.data).length,settled=q=>beside(q.sq).every(o=>o.data||o.state==='failed'||away(q.x,q.z,o.x,o.z,HALF)>HALF/2+80)
function* wallsOf(sq){
 let near=[],edge=HALF+80,count=laid(sq);for(let o of beside(sq))if(o.data?.walls)for(let w of o.data.walls)if(Math.abs(w[0]-sq.x)<edge&&Math.abs(w[1]-sq.z)<edge)near.push(w)
 let walls=[[],[],[],[]]
 let {runs,gates}=yield* CITY.joinWalls(near,(x,z)=>x>=sq.x-HALF&&x<sq.x+HALF&&z>=sq.z-HALF&&z<sq.z+HALF,[sq.x-HALF,sq.z-HALF,sq.x+HALF,sq.z+HALF])
 sq.gateway=CITY.gateways(gates)
 for(let w of runs)walls[((w.a[0]+w.b[0])/2>=sq.x?1:0)+((w.a[1]+w.b[1])/2>=sq.z?2:0)].push(w)
 sq.walls=walls;sq.laid=count}
// Where areas overlap, each has a square of its own in the same place, with the same walls: only the first one draws them
const drawsWalls=sq=>sq.core||[...squares.values()].find(o=>!o.core&&o.x===sq.x&&o.z===sq.z&&o.state!=='failed')===sq
function namePlates(list){ // the post stops at the bottom edge of the board, or it shows through the lettering
 let names=[...new Set(list.map(a=>a[3]))],rows=Math.ceil(names.length/2),cv=document.createElement('canvas');cv.width=1024;cv.height=rows*52;let g=cv.getContext('2d')
 names.forEach((s,i)=>{let x=i%2*512,y=(i>>1)*52;g.fillStyle='#f4f2ea';g.fillRect(x,y,512,52);g.strokeStyle='#17372c';g.lineWidth=3;g.strokeRect(x+4,y+4,504,44);g.fillStyle='#17372c';g.font='bold 30px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(s.toUpperCase(),x+256,y+27,484)})
 let tx=CITY.drawnOnce(new T.CanvasTexture(cv));tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;let v=[],u=[],n=[]
 for(let [x,z,r,name] of list){
  shape(mastPole,0x6c716f,x,1.1875,z,.06,2.375,.06);furniture.push([x,z,x,z,.05,false])
  let k=names.indexOf(name),U=k%2/2,Y=1-(k>>1)/rows
  for(let f of [1,-1])for(let [i,j] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){v.push(x+f*i*.72*sin(r)+f*-.02*-cos(r),2.5+j*.125,z+f*i*.72*cos(r)+f*-.02*sin(r));n.push(f*-cos(r),0,f*sin(r));u.push(U+(1-i)/4,Y-(1-j)/2/rows)}}
 let q=new T.BufferGeometry();q.userData.air=true;q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2))
 let o=new T.Mesh(q,onLand(new T.MeshStandardMaterial({map:tx,roughness:.5,side:T.DoubleSide,envMapIntensity:.4})));o.userData.own=true;return o}
// ---------------------------------------------------------------- trees further out
// Well before a quarter is near enough for closeOf(), its trees stand there as one simple crown on a trunk each, in one
// mesh for the whole quarter. Close by, arrange() trades them for the real ones tree by tree, not a whole street at once.
const WOODS=()=>({low:CITY.small?[600,750]:[900,1050],standard:[1200,1400],high:[1800,2100]})[quality]
const sizeOf=(x,z,kind,high,wide)=>{let h=high||(kind===1?6.5+3.5*hash(z,x):4.6+3.4*hash(z,x));return [h,wide||h*(.75+.3*hash(x,z))]}
// the middle colour of the leaves on a card, to give another species its own with the same card
const middles=new Map(),middle=g=>{
 let {map}=materials.get(g);if(!middles.has(map)){
  let cv=document.createElement('canvas'),c=new T.Color(),sum=[0,0,0,1e-6];cv.width=cv.height=32;let b=cv.getContext('2d',{willReadFrequently:true});b.drawImage(map.image,0,0,32,32)
  let d=b.getImageData(0,0,32,32).data;for(let i=0;i<d.length;i+=4)if(d[i+3]>100){c.setRGB(d[i]/255,d[i+1]/255,d[i+2]/255,T.SRGBColorSpace);sum[0]+=c.r;sum[1]+=c.g;sum[2]+=c.b;sum[3]++}
  middles.set(map,sum.slice(0,3).map(v=>v/sum[3]))}
 return middles.get(map)}
const SHADE=.6 // the many leaves of a real crown shade each other, those of the simple one do not
let simple=null // the crown, as leaf cards that face outwards all round, and its trunk: two crossed strips that end below the ground
function simpleTree(){
 if(simple)return simple
 const CARDS=10,leaf=middle(shrub),bark=C3(0x8d8070).toArray(),p=[],n=[],u=[],c=[],o=new T.Object3D(),v=new T.Vector3()
 for(let i=0;i<CARDS;i++){
  let y=1-2*(i+.5)/CARDS,a=i*2.39996,w=Math.sqrt(1-y*y),far=.7+.65*hash(i+2,5);o.position.set(w*cos(a)*.3*far,y*.28*far,w*sin(a)*.3*far);o.lookAt(o.position.x*2,o.position.y*2,o.position.z*2);o.rotateZ(hash(i,7)*6);o.rotateX(1.5*(hash(i+4,1)-.5));o.rotateY(1.5*(hash(i,9)-.5));o.scale.setScalar(.56+.34*hash(i,1));o.updateMatrix()
  for(let [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   v.set(s-.5,t-.5,0).applyMatrix4(o.matrix);p.push(v.x,v.y,v.z);u.push(s,t);let k=SHADE*(.62+.5*clamp(v.y+.5,0,1));c.push(k,k,k);v.y+=.12;v.normalize();n.push(v.x,v.y,v.z)}}
 for(let [x,z] of [[.018,0],[0,.018]])for(let [s,y] of [[-1,-5],[1,-5],[1,0],[-1,-5],[1,0],[-1,0]]){p.push(s*x,y,s*z);n.push(0,.6,0);u.push(.5,.5);c.push(...bark.map((v,k)=>v/leaf[k]/.8))}
 simple=new T.BufferGeometry();for(let [k,a,s] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])simple.setAttribute(k,new T.Float32BufferAttribute(a,s))
 foliageSet.add(simple);return simple}
// middle, height and width of the one crown that covers about the same as the real tree, with its leaves and their tint
function crownOf(x,z,kind,h,w){
 let c=new T.Color(),k=hash(x,z),q=hash(z,x),wild=(dull=.14)=>c.setHSL(.2+.06*k,dull,.82+.2*q)
 if(kind===1)return [h,1.9,3.9,palmBlade,c.setScalar(.8)]
 if(kind===2)return [h*.75,h*.52,clamp(w,2.6,h*.62)*.95,gumLeaf,c.setHSL(.205,.14,.84)]
 if(kind===3){let low=h<8;return [h*(low?.63:.7),h*(low?.62:.79),clamp(w,h*.5,h*1.1)*1.02,shrub,c.setHSL(low?.26:.22,.13,.68+.2*k)]}
 if(kind===4)return [h*.87,h*.2,w*.8,CITY.plantLeaves[kind],wild()]
 if(kind===5)return [h*.8,h*.3,w*.76,CITY.plantLeaves[kind],wild()]
 if(kind===6)return [h*.69,h*.6,w*.95,gumLeaf,wild()]
 if(kind===10)return [h*.55,h*.92,w*.72,CITY.plantLeaves[kind],wild(.1)]
 if(kind===8){let far=x>5800&&z>3300?.08:.27,b=.78+.5*(k-.5),lee=h*far+w*.1;return [h*.78,h*.4,w,domeLeaf,c.setHSL(.21+.05*k,.09,.86+.16*q),-lee*cos(b),-lee*sin(b)]}
 if(kind===9||kind===15)return [h*.7,h*.62,w*.98,canopy,c.setHSL(.2,.3,.78+.18*k)]
 if(kind===12||kind===13)return [h*.66,h*(kind===12?.62:.74),w*(kind===12?.9:1.05),domeLeaf,c.setHSL(.25+.05*k,.12,.8+.16*q)]
 if(kind===7)return [h*.25,h*.45,w,CITY.plantLeaves[kind],wild(.2)]
 if(kind===11)return [h*.62,h*.66,w*.92,CITY.plantLeaves[kind],wild(.1)]
 if(z<0&&x<3000&&h<7)return [h*.66,h*.76,clamp(w,h*.8,h*1.5)*1.07,domeLeaf,c.setHSL(.25+.05*k,.12,.82+.16*q)]
 let plane=h>9||h>6&&k>.52
 return [h*(plane?.67:.62),h*(plane?.76:.64),clamp(w,.48*h,(plane?1.03:1.27)*h)*.97,plane?canopy:domeLeaf,c.setHSL(plane?.22:.26,.13,(.75+.16*k)*.88)]}
const shadeOf=g=>{let m=materials.get(g);if(!leafDepth.has(g))leafDepth.set(g,onLand(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:m.map,alphaTest:.38,side:T.DoubleSide})));return leafDepth.get(g)}
function* woodsOf(q){
 let trees=q.things.trees||[],more=q.things.woods||[],n=trees.length+more.length;if(!n){q.woods=new T.Group();return}
 let at=new Float32Array(n*16),tint=new Float32Array(n*3),of=new Int32Array(n),got=0,own=middle(shrub),d=new T.Object3D()
 for(let i=0;i<n;i++){
  let [x,z,kind,high,wide]=i<trees.length?trees[i]:more[i-trees.length],[h,w]=sizeOf(x,z,kind,high,wide)
  if(!fitsUnder(x,z,h,w*.45))continue
  let [y,H,W,leaf,c,dx=0,dz=0]=crownOf(x,z,kind,h,w),m=middle(leaf)
  d.position.set(x+dx,y,z+dz);d.scale.set(W,H,W);d.rotation.y=hash(x,z)*20;d.updateMatrix();d.matrix.toArray(at,got*16)
  tint.set([c.r*m[0]/own[0],c.g*m[1]/own[1],c.b*m[2]/own[2]],got*3);of[got++]=i<trees.length?i:-1
  if(i%80===79)yield}
 let o=new T.InstancedMesh(simpleTree(),fading(materials.get(shrub),'whole'),n);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3)
 o.userData={solid:false,plain:true,all:{at,tint,of,n:got}};o.customDepthMaterial=shadeOf(shrub);o.castShadow=o.receiveShadow=true;o.casting=0;onlyNear(o)
 o.boundingSphere=lifted(null,q.x,q.z,HALF/2+30);fill(o);q.woods=o;q.arranged=null;S.add(o)
 if(away(pos.x,pos.z,q.x,q.z,HALF/2)<600)shadowsRough=true}
const casts=m=>{m.castShadow=m.casting>0;if(m.casting||CITY.noWideShadow.has(m))CITY.onlyWideShadow.delete(m);else CITY.onlyWideShadow.add(m)}
const upload=m=>{casts(m);m.visible=m.count>0;for(let b of [m.instanceMatrix,m.instanceColor]){b.clearUpdateRanges();b.addUpdateRange(0,m.count*b.itemSize);b.needsUpdate=true}}
function fill(o,wanted){ // all of them, or those that `wanted` picks by their place in the list of trees
 let {at,tint,of,n}=o.userData.all||{n:0},k=0;if(!n)return
 o.material=fading(materials.get(shrub),wanted?'crown':'whole')
 for(let i=0;i<n;i++)if(!wanted||of[i]>=0&&wanted[of[i]]){o.instanceMatrix.array.set(at.subarray(i*16,i*16+16),k*16);o.instanceColor.array.set(tint.subarray(i*3,i*3+3),k++*3)}
 o.count=k;upload(o)}

// Trees, poles and kerbs of a quarter are drawn in two lots: the full shape near the player and a plain one further out.
// In both, those that can throw a shadow into the sharp shadow map come first, and only they are drawn into it.
// Trees further out still are a single crown each. One shape turns into the next grain by grain, between the two distances
// given here, so that nothing jumps while driving. SIMPLE has to end before CLOSE() begins.
const CAST=140,DETAIL={low:[64,84],standard:[92,116],high:[150,185]},SIMPLE={low:[98,122],standard:[148,180],high:[255,300]}
const SPARE=15 // both shapes are there this many metres before and after, because arrange() comes round only now and then
// Trees that stand together change over in a third of that way, some groups early and some late, so that few are speckled at a time.
const RINGS={detail:{value:new T.Vector2()},simple:{value:new T.Vector2()}}
// near: goes where the plain shape comes. far: comes there and goes where the single crown comes. only: a near shape that
// has no plain one. crown: the single crown. A negative red in the instance's colour says that no crown takes over from it.
const ROLES={near:['0.','detail_'],last:['detail_','0.'],far:['detail_','simple_*own'],only:['0.','simple_*own'],crown:['simple_','0.'],whole:null},faded=new Map()
function fading(m,role){
 onLand(m);if(!ROLES[role])return m
 if(!faded.has(m))faded.set(m,{});let made=faded.get(m);if(made[role])return made[role]
 let [comes,goes]=ROLES[role],o=made[role]=m.clone(),base=m.onBeforeCompile
 o.onBeforeCompile=(s,r)=>{
  base.call(m,s,r);s.uniforms.ringD=RINGS.detail;s.uniforms.ringS=RINGS.simple
  s.vertexShader='uniform vec2 ringD,ringS;varying vec2 vGrain;\n'+s.vertexShader.replace('#include <color_vertex>',`#include <color_vertex>
 {float own=1.;
#ifdef USE_INSTANCING_COLOR
 own=step(0.,instanceColor.r);vColor.r=abs(vColor.r);
#endif
 float d=distance(cameraPosition.xz,instanceMatrix[3].xz),own_=.35+.35*sin(dot(instanceMatrix[3].xz,vec2(.05,.037))),detail_=smoothstep(own_,own_+.3,(d-ringD.x)/(ringD.y-ringD.x)),simple_=smoothstep(own_,own_+.3,(d-ringS.x)/(ringS.y-ringS.x));vGrain=vec2(${comes==='0.'?'1.':comes},${goes});}`)
  s.fragmentShader='varying vec2 vGrain;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 {float grain=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(grain>=vGrain.x&&vGrain.x<1.||grain<vGrain.y)discard;}`)}
 o.customProgramCacheKey=()=>m.customProgramCacheKey()+role
 return o}
const onlyNear=o=>{o.onBeforeShadow=(r,_,c,light)=>{if(light===sun.shadow.camera){o.shown=o.count;o.count=o.casting}};o.onAfterShadow=(r,_,c,light)=>{if(light===sun.shadow.camera)o.count=o.shown}}
function byDistance(o,far){o.far=far;o.casting=o.count;onlyNear(o);if(far){far.casting=0;onlyNear(far)}}
function arrange(q,x,z){
 let [n0,n1]=DETAIL[quality],[s0,s1]=SIMPLE[quality],middle=(n0+n1)/2,trees=q.things.trees||[],own=new Uint8Array(trees.length),away_=new Float32Array(trees.length)
 q.arranged=[x,z,quality]
 trees.forEach(([u,v],i)=>{away_[i]=hypot(u-x,v-z);own[i]=q.woods&&!q.sq.gateway?.(u,v,.3)?1:0}) // own: a single crown takes over
 if(q.woods)fill(q.woods,own.map((v,i)=>v&&away_[i]>s0-SPARE?1:0))
 for(let o of q.close.children){
  let all=o.userData.all;if(!all)continue
  let far=o.far,n=all.n,counts=[0,0,0,0],lot=new Uint8Array(n) // bits: near, near and casting, far, far and casting
  for(let i=0;i<n;i++){
   let t=all.of[i],d=t<0?hypot(all.at[i*16+12]-x,all.at[i*16+14]-z):away_[t],b=0
   if(!(t>=0&&own[t]&&d>s1+SPARE)){
    if(!far||d<n1+SPARE)b|=d>CAST||far&&d>=middle?1:2
    if(far&&d>n0-SPARE)b|=d>CAST||d<middle?4:8}
   lot[i]=b;if(b&1)counts[0]++;if(b&2)counts[1]++;if(b&4)counts[2]++;if(b&8)counts[3]++}
  let next=[counts[1],0,counts[3],0]
  let put=(to,k,i)=>{let red=all.tint[i*3],t=all.of[i];to.instanceMatrix.array.set(all.at.subarray(i*16,i*16+16),k*16);to.instanceColor.array.set(all.tint.subarray(i*3,i*3+3),k*3);if(t<0||!own[t])to.instanceColor.array[k*3]=-(red||1e-4)}
  for(let i=0;i<n;i++){let b=lot[i];if(b&1)put(o,next[0]++,i);if(b&2)put(o,next[1]++,i);if(b&4)put(far,next[2]++,i);if(b&8)put(far,next[3]++,i)}
  o.casting=counts[1];o.count=counts[0]+counts[1];if(far){far.casting=counts[3];far.count=counts[2]+counts[3]}
  upload(o);if(far)upload(far)}}
// The older trees round Sea Point stand in cells of their own and change from full to plain in the same way.
CITY.treeRing=()=>[DETAIL[quality][0]-SPARE,DETAIL[quality][1]+SPARE]
for(let [o,,tree] of sectors){
 let plain=tree&&CITY.plainShape(o.geometry);if(!plain)continue
 let far=o.userData.far=new T.InstancedMesh(plain,fading(o.material,'last'),o.count);far.instanceMatrix=o.instanceMatrix;far.instanceColor=o.instanceColor;far.boundingSphere=o.boundingSphere
 far.customDepthMaterial=o.customDepthMaterial;far.receiveShadow=true;far.visible=false;far.userData.plain=true;if(!foliageSet.has(o.geometry)&&o.geometry!==palmBlade)CITY.noWideShadow.add(far);S.add(far);o.material=fading(o.material,'near')}
// one quarter a frame, once the player has gone a few metres
CITY.arrange=(x,z)=>{
 RINGS.detail.value.set(...DETAIL[quality]);RINGS.simple.value.set(...SIMPLE[quality])
 let most=0,next=null
 for(let sq of squares.values())if(sq.data)for(let q of sq.quarters)if(q.close?.children.length){
  let a=q.arranged,d=!a||a[2]!==quality?1e9:hypot(a[0]-x,a[1]-z)
  if(d>1e8)arrange(q,x,z);else if(d>8&&d>most){most=d;next=q}}
 if(next)arrange(next,x,z)}
// how many straight kerb stones a line needs: the longer the better, but none may dip into the ground where that bends
function pieces(x,z,l,r){
 let n=Math.ceil(l/9),g=e=>gnd(x+e*sin(r),z+e*cos(r)),bent=()=>{for(let i=0,a=g(-l/2);i<n;i++){let b=g(((i+1)/n-.5)*l);if(Math.abs(g(((i+.5)/n-.5)*l)-(a+b)/2)>.02)return true;a=b}return false}
 while(l/n>1.4&&bent())n=Math.ceil(n*1.6);return n}
function* closeOf(q){
 let parts=collector('trim','rail'),group=new T.Group(),solids=[],pile=new Map(),plants=[],t=q.things,mid=lifted(null,q.x,q.z,HALF/2+30)
 clearSigns();for(let k in lines)lines[k].length=0
 let signs={p:[],n:[],u:[],e:[],c:[]},paint={v:[],c:[],m:[],r:[]},glow=[],loose=[],barred=holdSet()
 // each step borrows the shared lists and empties them again before giving the frame back
 let work=fn=>{
  let got=capture(parts,fn);for(let e of new Set([...got.ways.cells.values()].flat()))addHold(e,barred);for(let e of got.lights)glow.push(e);for(let e of got.knockables)loose.push(e);for(let e of got.furniture)solids.push(e);for(let e of got.plants)plants.push(e);for(let o of [...got.plates.children])group.add(o),o.userData.own=!o.userData.shared
  for(let k in signs){for(let v of signQuads[k])signs[k].push(v);signQuads[k].length=0}
  for(let k in paint){for(let v of lines[k])paint[k].push(v);lines[k].length=0}
  for(let [g,a] of batches){if(!pile.has(g))pile.set(g,[]);let to=pile.get(g);for(let e of a)to.push(e)}batches.clear()}
 for(let b of q.B)if(b[6]!==1){piece(parts,['trim','rail'],...reach(b),()=>work(()=>raise(b)));yield}
 if(!q.sq.core&&(!q.sq.walls||q.sq.laid!==laid(q.sq)))yield* wallsOf(q.sq);let walls=drawsWalls(q.sq)?q.sq.walls[q.sq.quarters.indexOf(q)]:[],gateway=q.sq.gateway,walled=CITY.gateways([],q.sq.walls.flat()),trees=(t.trees||[]).filter(r=>!gateway(r[0],r[1],.3));CITY.offWalls(trees,walled,gateway);q.grown=trees.map(([x,z])=>[x,z])
 let edges=q.sq.walls.flat().filter(w=>!w.gate).map(({a,b})=>[...a,...b,.15]),posts=beside(q.sq).flatMap(o=>o.data?.posts||[]).filter(p=>Math.abs(p.x-q.x)<HALF/2+30&&Math.abs(p.z-q.z)<HALF/2+30),taken=(skip='-')=>[...posts.filter(p=>!p.kind.endsWith(skip)),...q.placed];q.placed=[]
 let steps=(list,n,fn)=>{let out=[];for(let i=0;i<(list?.length||0);i+=n)out.push(()=>work(()=>{for(let r of list.slice(i,i+n))fn(...r)}));return out}
 for(let run of [...walls.reduce((l,w,i)=>(i%8?l.at(-1).push(w):l.push([w]),l),[]).map(l=>()=>piece(parts,['trim','rail'],...extent(l.flatMap(w=>[w.a,w.b])),()=>work(()=>{for(let w of l)CITY.drawWall(w)}))),...steps(t.cars,20,(...car)=>{let n=standing.length;parked(...car);for(let o of standing.slice(n)){standFleet(o);o.town=true;o.lot=q.sq.area==='signal';o.active=isParked(o);(q.cars??=[]).push(o)}}),...steps(t.lamps,20,(x,z,r,h=7.2,reach=1.5,both=false,slim=false)=>CITY.lampKinds?.[h]?CITY.lampKinds[h](x,z,r):h==='tall'?tallLamp(x,z,r):both==='bow'?CITY.bowLamp(x,z,r,h,reach):lampPost(x,z,r,h,reach,false,both,slim)),...steps(t.signals,20,(x,z,...look)=>toppling('signal',x,z,()=>signal(x,z,...look))),
  ...(t.local||[]).map(([x,z,r,fn])=>()=>piece(parts,['trim','rail'],x,z,r,()=>work(fn))),
  ...steps(trees.map(r=>[t.trees.indexOf(r),...r]),12,(nth,x,z,kind,high,wide,street,lean)=>{let [h,w]=sizeOf(x,z,kind,high,wide);kind>3?CITY.plants[kind](x,z,h,w,lean):kind===1?(wide?fanPalm(x,z,h,w):tree(x,z,h)):kind===2?bluegum(x,z,h,w):kind===3?plainTree(x,z,h,w):streetTree(x,z,h,w)
   for(let a of batches.values())for(let i=a.length;i--&&a[i][2]===undefined;)a[i][2]=nth}),...steps(t.marks,60,(x,z,r,len,wid,c)=>paintLine(x,z,r,len,wid,PAINTS[c])),
  ...steps(t.curbs,6,(...path)=>each(path,(x,z,l,r)=>{if(l<.21)return;let two=path[0][2],n=two?Math.ceil(l):pieces(x,z,l,r);for(let i=0;i<n;i++){let e=((i+.5)/n-.5)*l;box(two?i%2?0x232425:0xe4e1d6:i%2?0x98948a:0x8f8b80,x+e*sin(r),.028,z+e*cos(r),.2,.13,l/n+.004,0,r)}})),
  ...steps(t.things,10,(x,z,r,kind,row)=>{
   if(kind==='bus_stop'&&CITY.buses.isStop(x,z)||!fitsUnder(x,z,2.9))return
   let e=CITY.kerbside(kind,x,z,{walls:edges,solids,gateway,placed:taken(),shelter:!!row?.[3]});if(!e)return
   q.placed.push({kind,...e,from:[x,z]});if(kind==='myciti'){CITY.buses.drawStop(e,row);return}
   if(e.moved){x=e.x;z=e.z;r=e.r-PI/2}
   toppling({bus_stop:'stop',waste_basket:'bin'}[kind]||'bench',x,z,()=>{
   if(kind==='bus_stop'){pole(0x414b52,x,1.085,z,.085,2.17,.085);box(0x214a6a,x,2.49,z,.53,.7,.077);box(0xf5f1e3,x,2.5,z,.44,.24,.084);box(0xe7513a,x,2.22,z,.53,.103,.081)}
   else if(kind==='waste_basket'){pole(0x19664a,x,.44,z,.51,.93,.51);pole(0x134631,x,.87,z,.56,.1,.56)}
   else{box(0xb99b7b,x,.45,z,1.7,.08,.5,0,r);box(0xb99b7b,x-.25*sin(r),.8,z-.25*cos(r),1.7,.4,.06,0,r);for(let s of [-.7,.7]){box(0x4b4f50,x+s*cos(r),.22,z-s*sin(r),.08,.44,.45,0,r);box(0x4b4f50,x-.24*sin(r)+s*cos(r),.55,z-.24*cos(r)-s*sin(r),.06,.12,.04,0,r)}furniture.push([x,z,x,z,.4,false])}})})]){run();yield}
 // street names and stop signs come last: they look for a place where nothing sticks through their board
 for(let [x,z] of t.signals||[])q.placed.push({kind:'traffic light',x,z,from:[x,z]})
 let stems=[],leaves=[],others=[],plates=[],near={walls:edges,solids,gateway,placed:taken('sign'),others,posts:stems,leaves,drawn:[parts.made.trim,parts.made.rail]}
 for(let [g,l] of pile){
  let leaf=foliageSet.has(g);if(!leaf&&g.type!=='CylinderGeometry')continue
  if(!g.boundingBox)g.computeBoundingBox();let {min,max}=g.boundingBox,wide=(max.x-min.x)/2,high=(max.y-min.y)/2
  for(let [{elements:e}] of l){let r=wide*hypot(e[0],e[1],e[2]),h=high*hypot(e[4],e[5],e[6]);if(leaf?e[13]-h*.7<2.4&&e[13]+h*.7>2.1:e[13]-h<1&&e[13]+h>1.8)(leaf?leaves:stems).push([e[12],e[14],leaf?r*.9:r])}}
 for(let {quarters} of squares.values())for(let k of quarters)if(k!==q)for(let e of k.placed||[])if(e.half&&Math.abs(e.x-q.x)<HALF/2+9&&Math.abs(e.z-q.z)<HALF/2+9)others.push(e)
 for(let [x,z,r,name] of t.signs||[]){if(!fitsUnder(x,z,2.7))continue
  let e=roadAt(x,z)[0]>=0?{x,z}:CITY.kerbside('street sign',x,z,near);e&&=CITY.boardSpot(e.x,e.z,r,.72,2.375,near)
  if(e){plates.push([e.x,e.z,r,name]);let post={kind:'street sign',x:e.x,z:e.z,from:[x,z],turn:r,half:.72};q.placed.push(post);near.placed.push(post)}yield}
 if(plates.length)work(()=>{let o=namePlates(plates);o.geometry.boundingSphere=mid;group.add(o);topplingNames(o)});yield
 if(t.arrows){let o=CITY.drawArrows(t.arrows);o.geometry.boundingSphere=mid;group.add(o);yield}
 if(t.stops)work(()=>{for(let r of t.stops)if(!r[2].painted)CITY.stopLine(r[2]);let n=near.placed.length,{words,signs}=CITY.drawStops(t.stops.map(r=>r[2]),near);q.placed.push(...near.placed.slice(n));for(let o of [words,signs])if(o){o.geometry.boundingSphere=mid;group.add(o)}if(signs)topplingNames(signs)});yield
 let cover=(t.trees||[]).reduce((a,[,,,,w=5])=>a+PI*w*w/4,0)/HALF**2
 work(()=>{for(let [x,z,k,c] of plants.splice(0))if(CITY.bushStays(x,z,cover)&&!CITY.wet(x,z,k*.6)&&!gateway(x,z,k*.6)&&!walled(x,z,k*.6)){q.grown.push([x,z]);if(walled(x,z,k*1.1))k*=.55; // its leaves reach 1.1 k out, and may not come through the wall
  shape(c>.86?bloom:shrub,new T.Color().setScalar(.8+.3*c),x,k*.42,z,k*1.25,k,k*1.25,0,c*6)}});yield
 for(let k of ['trim','rail']){let o=yield* partMesh(parts.made[k]);if(o){group.add(o);CITY.noWideShadow.add(o)}}
 if(signs.p.length){let g=new T.BufferGeometry();for(let [k,v,n] of SIGN_PARTS)attribute(g,k,new Float32Array(signs[v]),n);g.computeBoundingSphere();let o=new T.Mesh(g,signMat);o.receiveShadow=true;group.add(o)}
 if(paint.v.length){let o=paintMesh(paint);o.geometry.boundingSphere=mid;group.add(o)}
 yield
 for(let [g,list] of pile){
  let o=new T.InstancedMesh(g,materials.get(g)||mat,list.length),leaf=foliageSet.has(g)||g===palmBlade;list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)})
  let plain=CITY.plainShape(g),far=null,look=o.material;o.material=fading(look,plain?'near':'only');o.customDepthMaterial=leaf?shadeOf(g):landDepth;o.castShadow=o.receiveShadow=true;o.boundingSphere=mid
  if(plain){far=new T.InstancedMesh(plain,fading(look,'far'),list.length);far.instanceColor=new T.InstancedBufferAttribute(new Float32Array(list.length*3),3);far.customDepthMaterial=o.customDepthMaterial;far.castShadow=far.receiveShadow=true;far.boundingSphere=mid;far.count=0;far.userData.plain=true;group.add(far)}
  o.userData.all={at:o.instanceMatrix.array.slice(),tint:o.instanceColor.array.slice(),of:Int32Array.from(list,e=>e[2]??-1),n:list.length};byDistance(o,far)
  if(!leaf){CITY.noWideShadow.add(o);if(far)CITY.noWideShadow.add(far)}
  if(g===cyl)for(let [m] of list){let e=m.elements;if(e[13]-e[5]/2<1)solids.push([e[12],e[14],e[12],e[14],e[0]/2,false])}
  group.add(o);yield}
 for(let e of solids)if(hypot(e[0]-pos.x,e[1]-pos.z)>3.4)q.closeSolids.push(solidEntry(e)) // never on top of the Golf
 yield
 // people on the pavements, more of them where there are shops
 q.people=[];let closed=(x,z)=>CITY.keepOut?.some(l=>inside(x,z,l)) // grounds no passer-by gets into, as outlines, such as in city/genadendal-plan.js
 for(let [x,z,r,,,ahead=-.8] of [...t.lamps||[],...t.walks||[]]){ // a row of walks is like one of lamps. ahead: how far in front of the post they walk
  let dx=cos(r),dz=-sin(r),busy=roadAt(x,z)[1]?.shop,line=[];for(let i=-16;i<=16;i++)line.push([x+ahead*sin(r)+i*dx,z+ahead*cos(r)+i*dz,r+PI/2])
  for(let i=0;i<(busy?3:1);i++)if(hash(x+i*7,z)<(busy?.55:.3)){
   let walk=stretch(line,16+Math.round((hash(z,x+i)-.5)*20),(i-1)*.45,14),h=walk&&!walk.path.some(p=>closed(p[0],p[1]))&&spawnWalker(...walk.path[walk.base],r+PI/2,0)
   if(h){Object.assign(h,{path:walk.path,leg:walk.base,homeLeg:walk.base,along:0,shops:busy?1:0});q.people.push(h);moveIn(h)}}
  yield}
 for(let spot of t.rest||[]){if(closed(spot[0],spot[1]))continue;let h=restPerson(...spot);if(h){q.people.push(h);moveIn(h)}}
 q.lights=glow;lights9.push(...glow);q.loose=loose;CITY.knock.add(loose,q)
 q.ways=barred;waySets.add(barred);yield
 for(let on of holdSets)if(on.x0<barred.x1+2&&on.x1>barred.x0-2&&on.z0<barred.z1+2&&on.z1>barred.z0-2)settlePipes(on,barred)
 group.userData.solid=false;q.close=group;S.add(group)}

// ---------------------------------------------------------------- raised roads
// Drawn from the same pieces that deckAt() in index.html drives on, gathered into one mesh per 250 m.
const deckMeshes=[]
{
 let cells9=new Map(),col=C3(0xa7a39a),tar=C3(0xffffff),K=[8,.3,0,0],uv=[[0,5],[6,5],[6,9],[0,9]]
 let part=(x,z)=>{let k=Math.floor(x/250)+','+Math.floor(z/250);if(!cells9.has(k))cells9.set(k,collector('trim','shell','road'));return cells9.get(k)}
 // is there another deck beside this point that a car could drive on to?
 // One that carries on from the end of this road reaches a little into it, which is no reason to stop the wall there. from: the piece
 let open=(x,z,y,n,from)=>deckCells.at(x,z).some(s=>{let t=s.n===n?NaN:along(s,x,z);return t===t&&!(from&&(t<0||t>1)&&Math.abs(s.dx*from.dx+s.dz*from.dz)>.85)&&Math.abs(deckTop(s,clamp(t,0,1),x,z)-y)<1.1})
 // no lower deck that a pillar would come down on
 let alone=(x,z,y)=>deckCells.at(x,z).every(s=>{let t=along(s,x,z);return t!==t||deckTop(s,clamp(t,0,1),x,z)>y-.1})
 // nor a track that trains run on, with room for somebody on the side of a train
 let routes=(CITY.rails?.ways||[]).map(o=>o[2]),clear=(x,z)=>!routes.some(p=>p.some(([u,v],i)=>{if(!i)return false;let [a,b]=p[i-1];if(Math.min(a,u)>x+3||Math.max(a,u)<x-3||Math.min(b,v)>z+3||Math.max(b,v)<z-3)return false
  let t=clamp(((x-a)*(u-a)+(z-b)*(v-b))/((u-a)**2+(v-b)**2||1),0,1);return hypot(a+t*(u-a)-x,b+t*(v-b)-z)<3}))
 for(let pieces of deckPieces)if(pieces[0].freeway)CITY.freeway.deck(pieces,{part,alone:(x,z,y)=>alone(x,z,y)&&clear(x,z)})
 CITY.freeway.furnish(part)
 for(let pieces of deckPieces)CITY.freeway.paint(pieces,part)
 CITY.islands.draw(part)
 for(let pieces of deckPieces)if(!pieces[0].freeway&&!CITY.land.decks[pieces[0].n][4]?.own){let post=0,run=0,n=pieces.length,[start,end]=CITY.land.decks[pieces[0].n][2]
  pieces.forEach((s,i)=>{let {w}=s,parts=part((s.x+s.u)/2,(s.z+s.v)/2),k=1/Math.max(.7,s.ax*s.dz-s.az*s.dx),m=1/Math.max(.7,s.bx*s.dz-s.bz*s.dx),ends=[[s.x,s.z,[s.ax*k,s.az*k],0],[s.u,s.v,[s.bx*m,s.bz*m],1]]
   let at=(e,o)=>{let [x,z,q,t]=ends[e],k=(e?s.w1:s.w0)/w,X=x+q[0]*o*k,Z=z+q[1]*o*k;return [X,deckTop(s,t,X,Z),Z]},face=(q,m,c=col,k=K,into='trim')=>{let t=[0,1,2].map(i=>q[1][i]-q[0][i]),u=[0,1,2].map(i=>q[3][i]-q[0][i]),r=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]],l=hypot(...r)||1,f=r[0]*m[0]+r[1]*m[1]+r[2]*m[2]<0;r=r.map(v=>v/l*(f?-1:1));quad(store(into,0,0),f?[q[0],q[3],q[2],q[1]]:q,r,c,uv,NOWIN,k)}
   let move=(p,y)=>[p[0],p[1]+y,p[2]],foot=p=>[p[0],Math.min(gnd(p[0],p[2])-.6,p[1]-.7),p[2]],under=p=>s.fill?foot(p):move(p,-.7)
   piece(parts,['trim','road'],(s.x+s.u)/2,(s.z+s.v)/2,hypot(s.l,w)/2+1,()=>capture(parts,()=>{
    let strips=Math.min(s.h0,s.h1)<1.5?4:1;for(let j=0;j<strips;j++){let a=w*(j/strips-.5),b=w*((j+1)/strips-.5);face([at(0,a),at(1,a),at(1,b),at(0,b)],[0,1,0],tar,[13,0,0,0],'road')}
    if(!s.fill){let a=-w/2,b=w/2;face([at(0,a),at(1,a),at(1,b),at(0,b)].map(p=>move(p,-.7)),[0,-1,0])}
    for(let e of [0,1])if(e?i===n-1||s.fill&&!pieces[i+1].fill:!i||s.fill&&!pieces[i-1].fill){let a=at(e,-w/2),b=at(e,w/2),d=e?1:-1;if(s.h0+s.h1>1)face([under(a),under(b),b,a],[s.dx*d,0,s.dz*d]);if(s.fill&&s.h0+s.h1>5)solid(a[0],a[2],b[0],b[2],.14,true,false,Math.min(a[1],b[1])-20,Math.min(a[1],b[1])-.75)}
    for(let e of [-1,1]){
     let o=e*w/2,A=at(0,o),B=at(1,o),out=[s.dz*e,0,-s.dx*e],h=[A,B].map(p=>p[1]-gnd(p[0],p[2]));if(Math.max(...h)<.12)continue
     // beside another deck the face ends a little lower, or it would show through the road there as a line of dots
     let low=[0,.5,1].some(t=>open(A[0]+(B[0]-A[0])*t,A[2]+(B[2]-A[2])*t,A[1]+(B[1]-A[1])*t,s.n))?-.05:0
     face([under(A),under(B),move(B,low),move(A,low)],out)
     if(h[0]+h[1]<.9)continue
     // CITY.deckGaps: [x, z, metres] where another file has steps up to the road
     // the wall stops where another deck joins, or a road beside a ramp that is still low, checked every metre or so, so that
     // none stands across a lane
     let E=at(0,o-e*.28),F=at(1,o-e*.28),mix=(p,q,t)=>p.map((v,j)=>v+(q[j]-v)*t),cuts=Math.max(1,Math.round(s.l)),shut=[]
     for(let j=0;j<cuts;j++){let [x,y,z]=mix(A,B,(j+.5)/cuts);if(open(x,z,y,s.n,s)||open(x+out[0]*.25,z+out[2]*.25,y,s.n,s)||CITY.deckGaps?.some(q=>hypot(q[0]-x,q[1]-z)<q[2])||y-gnd(x,z)<1.1&&roadAt(x+out[0]*.6,z+out[2]*.6)[0]<0)continue;shut.at(-1)?.[1]===j?shut.at(-1)[1]=j+1:shut.push([j,j+1])}
     for(let [from,to] of shut){let [A_,B_,C,D]=[mix(A,B,from/cuts),mix(A,B,to/cuts),mix(E,F,from/cuts),mix(E,F,to/cuts)];wall(A_,B_,C,D)}
     function wall(A,B,C,D){
     let [u,v]=[A,B].map(p=>move(p,.85)),[c,d]=[C,D].map(p=>move(p,.85));face([A,B,v,u],out);face([C,D,d,c],out.map(v=>-v));face([u,v,d,c],[0,1,0]);face([A,C,c,u],[-s.dx,0,-s.dz]);face([B,D,d,v],[s.dx,0,s.dz])
     solid((A[0]+C[0])/2,(A[2]+C[2])/2,(B[0]+D[0])/2,(B[2]+D[2])/2,.14,s.fill,false,s.fill?Math.min(A[1],B[1])-20:Math.min(A[1],B[1])-.7,Math.max(A[1],B[1])+.85)}}
    run+=s.l;let g=gnd(s.u,s.v),y=at(1,0)[1]
    if(!s.fill&&i<n-1&&y-g>3.6&&run-post>26&&roadAt(s.u,s.v)[0]>w*.17+.8&&[-.3,-.15,0,.15,.3].every(o=>alone(s.u+w*o*s.bx,s.v+w*o*s.bz,y))&&[-.17,-.08,0,.08,.17].every(o=>clear(s.u+w*o*s.bx,s.v+w*o*s.bz))){post=run;let x=s.bx,z=s.bz;block(store('trim',0,0),s.u,s.v,g-1,y-g+.35,w*.35,1.3,s.dx,s.dz,col,8,.3,false);solid(s.u-w*.17*x,s.v-w*.17*z,s.u+w*.17*x,s.v+w*.17*z,.6,true,false,g-1,y-.75)}}))
   for(let [e,shut] of [[0,!i&&start===1],[1,i===n-1&&end===1]])if(shut){ // the map ends here
    let a=at(e,-w/2),b=at(e,w/2),d=hypot(b[0]-a[0],b[2]-a[2]);capture(parts,()=>{for(let k=0;k<6;k++)block(store('trim',0,0),a[0]+(b[0]-a[0])*(k+.5)/6,a[2]+(b[2]-a[2])*(k+.5)/6,a[1],.9,d/6-.05,.4,s.dx,s.dz,C3(k%2?0xd8481f:0xf3ecd8),8,.3)});solid(a[0],a[2],b[0],b[2],.3,false,false,a[1]-1,a[1]+1)}})}
 // The surfaces are meshes of their own that cast no shadow: the girder under them does, and their own fell on them in stripes.
 // The road itself has the tarmac of the streets it joins, and their paint.
 let tarmac=onLand(groundMaterial(GROUND[0],'deck'),false),paintOn=onLand(roadPaint(.92,true),false)
 for(let parts of cells9.values()){
  for(let k of ['trim','shell','road']){let it=partMesh(parts.made[k]),r;while(!(r=it.next()).done);if(r.value){r.value.userData.solid=false;if(k!=='trim')r.value.castShadow=false;if(k==='road')r.value.material=tarmac;S.add(r.value);deckMeshes.push(r.value)}}
  if(parts.paint){let o=paintMesh(parts.paint);o.material=paintOn;o.userData.solid=false;S.add(o)}}}

// ---------------------------------------------------------------- the loop
const shadowed=q=>hypot(q.x-shadowAt[0],q.z-shadowAt[1])<1400 // is it on the wide shadow map?
let job=null,jobs=[],shadowsStale=false,shadowsRough=false,shadowAt=[1e9,1e9],shadowTime=0,urgent=0,think=0
// parked cars are gone from view before their quarter is dropped; the camera can hang back 12 m
CITY.carReach=()=>CLOSE()[1]-12
// the buildings within r of a point, as [row of its table, name of the district]
CITY.buildingsNear=(x,z,r)=>{
 let out=[]
 for(let s of squares.values())if(s.data&&away(x,z,s.x,s.z,HALF)<r+60)for(let q of s.quarters)if(away(x,z,q.x,q.z,HALF/2)<r+60)for(let b of q.B)if(b[2].some(p=>hypot(p[0]-x,p[1]-z)<r+60))out.push([b,s.core?undefined:s.area])
 return out}
// The places for a parked car that are off the street, by quarter, for the quarters shown close up within r: a name for the quarter,
// and [x, z, r, whether parked() left it free] for each (city/car-guards.js)
CITY.offStreet=(x,z,r)=>quarters().filter(q=>q.close&&q.things.cars&&away(x,z,q.x,q.z,HALF/2)<r).map(q=>[q.sq.area+q.x+','+q.z,()=>q.things.cars.filter(c=>c[4]===undefined&&!c[5]&&c[3]!=='sale'&&(c[3]||roadAt(c[0],c[1])[0]>1.2)).map(([x,z,r])=>[x,z,r,hash(x+5.3,z-2.9)>=PARKED])])
// the garden walls that stand round a place, and what grows there (tools/check_walls.js)
CITY.wallsNear=(x,z,r)=>[...squares.values()].flatMap(s=>(s.walls||[]).flat()).filter(w=>hypot(w.a[0]-x,w.a[1]-z)<r||hypot(w.b[0]-x,w.b[1]-z)<r)
// the kerbs of every quarter that is loaded, as {x, z: its middle, reach, paths} (tools/check_ground.js)
CITY.kerbs=()=>quarters().filter(q=>q.sq.data&&q.things.curbs).map(q=>({x:q.x,z:q.z,reach:HALF/2,paths:q.things.curbs}))
// bus stops, benches, bins, street signs and traffic lights as they stand: {kind, x, z, from: where the map has them}
CITY.thingsNear=(x,z,r)=>quarters().flatMap(q=>q.close&&q.placed||[]).filter(e=>hypot(e.x-x,e.z-z)<r)
CITY.plantsNear=(x,z,r)=>quarters().flatMap(q=>q.close&&q.grown||[]).filter(p=>hypot(p[0]-x,p[1]-z)<r)
// does a garden wall stand within d of a house front? Then there is no room for a stoep
const coreWalls=CITY.wallBefore
CITY.wallBefore=(x,z,nx,nz,l,d)=>{
 if(!CITY.has(x,z))return coreWalls(x,z,nx,nz,l,d)
 for(let s of squares.values())if(s.data?.walls&&Math.abs(x-s.x)<HALF+4&&Math.abs(z-s.z)<HALF+4)for(let w of s.data.walls){
  let p=w[0]-x,q=w[1]-z;if(Math.abs(p)>30||Math.abs(q)>30)continue
  let out=p*nx+q*nz;if(out>-.3&&out<d+.3&&Math.abs(p*nz-q*nx)<l/2+1.2)return true}
 return false}
CITY.hurry=()=>{urgent=3;think=0}
// true once the ground and the buildings right around a point are there. Asking keeps the work going at full pace.
// Whoever is put down there could walk through a tree that is only a stand-in yet (woodsOf), and through poles and garden walls that
// are missing. So the quarters within SOLID metres have to be there close up too, as closeOf() makes them.
const SOLID=45,firm=(q,x,z)=>q.close||!q.B.length&&!Object.keys(q.things).length||away(x,z,q.x,q.z,q.reach)>SOLID
CITY.ready=(x,z)=>{
 urgent=Math.max(urgent,.5)
 return [...squares.values()].every(s=>s.state==='failed'||away(x,z,s.x,s.z,s.reach||HALF)>90||
  s.data&&(s.ground||s.core||away(x,z,s.x,s.z,HALF)>90)&&s.quarters.every(q=>(q.shell||!q.B.length||away(x,z,q.x,q.z,q.reach)>90)&&firm(q,x,z)))&&
 [...squares.values()].every(s=>!s.data||s.quarters.every(q=>q.woods||!q.things.trees||away(x,z,q.x,q.z,HALF/2)>300))}
// how much of that is done, from 0 to 1, for the bar on the loading screen
CITY.ready.share=(x,z)=>{
 let done=0,all=0
 for(let s of squares.values())if(s.state!=='failed'&&away(x,z,s.x,s.z,s.reach||HALF)<=90){all+=5;done+=(s.data?1:0)+(s.ground||s.core||away(x,z,s.x,s.z,HALF)>90?1:0);if(s.data){let near=s.quarters.filter(q=>q.B.length&&away(x,z,q.x,q.z,q.reach)<=90);done+=near.length?2*near.filter(q=>q.shell).length/near.length:2;done+=s.quarters.filter(q=>firm(q,x,z)).length/4}}
 return all?done/all:1}
CITY.status=()=>({data:[...squares.values()].filter(s=>s.data).length,ground:[...squares.values()].filter(s=>s.ground).length,waiting:[...squares.values()].filter(s=>s.ground&&!s.whole).length,shells:quarters().filter(q=>q.shell).length,close:quarters().filter(q=>q.close).length,jobs:jobs.length+(job?1:0)})
// true once nothing more is on its way to a point either. For the tools, which would otherwise judge a street that is half built
CITY.settled=(x,z)=>CITY.ready(x,z)&&![...jobs,job].some(j=>j?.owner&&away(x,z,j.owner.x,j.owner.z,j.owner.reach||HALF)<150)&&
 ![...squares.values()].some(s=>(s.state==='none'||s.state==='asked')&&away(x,z,s.x,s.z,HALF)<400)
CITY.mustBeReady=(x,z)=>{
 if(CITY.ready(x,z))return
 let left=[...squares.values()].filter(s=>away(x,z,s.x,s.z,s.reach||HALF)<300).map(s=>`${s.area}/${s.i}_${s.j} ${s.state}${s.data?`, ground ${!!(s.ground||s.core)}, walls ${s.quarters.filter(q=>q.shell||!q.B.length).length} and trees ${s.quarters.filter(q=>q.woods||!q.things.trees).length} of 4`:''}`)
 throw Error(`the streets at ${Math.round(x)}, ${Math.round(z)} did not load in time: ${left.join('; ')}. ${JSON.stringify(CITY.status())}`)}
const quarters=()=>[...squares.values()].flatMap(s=>s.quarters)
function fetchSquare(sq){
 if(!CITY.partsHere(sq.x,sq.z,HALF*1.5))return CITY.callParts(sq.x,sq.z,HALF*1.5) // the landmarks on it come first, because they change it
 sq.state='asked';let s=document.createElement('script');s.src=`city/${sq.area}/${sq.i}_${sq.j}.js`
 s.onload=()=>s.remove();s.onerror=()=>{s.remove();sq.state='failed';setTimeout(()=>sq.state='none',5000)};document.head.append(s)}
function plan(x,z){
 jobs=[];let near=near_(),close=CLOSE(),woods=WOODS(),want=(d,owner,flag,make)=>{if(!owner[flag])jobs.push({d,owner,flag,make})}
 let asked=0
 for(let sq of squares.values()){
  let d=away(x,z,sq.x,sq.z,HALF);if(sq.state==='asked')asked++
  standIns(sq)
  if(sq.state==='none'&&d<(CITY.small&&!CITY.playing?250:DATA[0]))jobs.push({d:d-1e4,fetch:sq})
  if(sq.data&&d>DATA[1]&&job?.sq!==sq&&!sq.core){forget(sq);continue}
  if(!sq.data)continue
  if(d>near[1]&&sq.ground)dropGround(sq)
  if(!sq.core)want(d+300,sq,'flat',()=>flatGround(sq));if(!sq.core&&d<near[0])want(d,sq,'ground',()=>realGround(sq));if(sq.ground&&!sq.whole&&bordered(sq))want(d+60,sq,'whole',()=>remap(sq))
  for(let q of sq.quarters){
   let e=away(x,z,q.x,q.z,q.reach),running=job?.owner===q
   if(e>near[1]&&q.shell&&!running){dropShell(q);if(q.blocks)q.blocks.visible=true}
   if(e>close[1]&&q.close&&!running)dropClose(q)
   if(e>woods[1]&&q.woods&&!running)dropWoods(q)
   if(!q.B.length&&!Object.keys(q.things).length)continue
   // the far trees go before most else: they are quick to make, and one that turns up late on the road ahead is the first thing one sees
   want(e+280,q,'blocks',()=>blocksOf(q));if(e<near[0])want(e-20,q,'shell',()=>shellOf(q));if(e<close[0]&&settled(q))want(e+40,q,'close',()=>closeOf(q));if(e<woods[0])want(e*.35-40,q,'woods',()=>woodsOf(q))}}
 for(let j of jobs.filter(j=>j.fetch).sort((a,b)=>a.d-b.d))if(asked++<6)fetchSquare(j.fetch)
 jobs=jobs.filter(j=>!j.fetch).sort((a,b)=>b.d-a.d)}
CITY.scene=()=>S
// what a landmark that came later has put into the scene
CITY.partCame=late=>{CITY.gatherLate?.(late);shadowsStale=true}
// true once the last step was for another place. Who loads the streets round a start stops then: two at once, as with a tool in
// tools/ that walks through the city behind the start screen, would keep throwing each other's streets away.
let stepAt=null
CITY.elsewhere=(x,z)=>!!stepAt&&hypot(stepAt.x-x,stepAt.z-z)>1
CITY.step=(x,z,dt)=>{
 stepAt={x,z};think-=dt;urgent=Math.max(0,urgent-dt)
 if(think<0){think=.4;if(!CITY.has(x,z)&&![...squares.values()].some(s=>away(x,z,s.x,s.z,HALF)<DATA[0]))return;plan(x,z)}
 // more time per frame while something right beside the player is still missing
 let limit=performance.now()+(arriving?120:urgent?45:job&&job.d<130?11:4.5) // arriving: the picture is covered, so nobody sees a slow one
 // Squares that have arrived. One close by is wanted at once, for everything there waits for it. The others take turns with the building
 // jobs, frame by frame: there can be dozens of them after a jump, and the ground under the player must not wait for them all
 if(arrived.length||taking)for(let far=null;performance.now()<limit;){
  if(!taking){
   if(!arrived.length)break
   let k=0,near=1e9;arrived.forEach((w,i)=>{let d=away(x,z,w.sq.x,w.sq.z,HALF);if(d<near){near=d;k=i}});taking=arrived.splice(k,1)[0]}
  if((jobs.length||job)&&away(x,z,taking.sq.x,taking.sq.z,HALF)>WANTED){far??=turns=!turns;if(!far)break}
  try{if(taking.run.next().done){taking=null;think=Math.min(think,.05)}}catch(e){console.error('city square',e);taking.sq.state='failed';taking=null}
  if(far)break}
 while(performance.now()<limit){
  if(!job){let j=jobs.pop();if(!j)break;if(j.owner[j.flag])continue;let sq=j.owner.sq||j.owner;if(!sq.data)continue;job={...j,sq,run:j.make()}}
  try{if(job.run.next().done)job=null}catch(e){console.error('city piece',job.sq.i,job.sq.j,job.flag,e);job.owner[job.flag]=new T.Group();job=null}}
 shadowTime+=dt}
// The wide shadow map covers 2.3 km. In the city it moves with the player in steps and is redrawn when buildings arrive.
// Facades that take the place of plain blocks throw nearly the same shadow, so those can wait.
CITY.wideShadow=(x,z)=>{
 let far=hypot(x-shadowAt[0],z-shadowAt[1])>420;if(!far&&!(shadowsStale&&shadowTime>4)&&!(shadowsRough&&shadowTime>20))return true
 if(far)shadowAt=[Math.round(x/200)*200,Math.round(z/200)*200]
 shadowTime=0;shadowsStale=shadowsRough=false
 onTexels(wideSun,wideSun.target.position.set(shadowAt[0],gnd(...shadowAt),shadowAt[1]));wideSun.position.copy(wideSun.target.position).addScaledVector(sunDir,2400);wideSun.target.updateMatrixWorld();wideSun.shadow.needsUpdate=true;return true}

// What can be stood on or climbed near a point: a list of [mesh or part of one, x, z, reach], the same parts every time.
// The meshes themselves are marked userData.solid=false, so that index.html does not take them whole as well.
const partOf=(o,x,z,r,from,to)=>[{geometry:o.geometry,material:o.material,userData:o.userData,isInstancedMesh:o.isInstancedMesh,getMatrixAt:(k,m)=>o.userData.all?m.fromArray(o.userData.all.at,k*16):o.getMatrixAt(k,m),count:o.userData.all?.n??o.count,part:[from,to]},x,z,r]
CITY.solidSources=(x,z)=>{
 let out=[]
 for(let o of deckMeshes)if(hypot(o.geometry.boundingSphere.center.x-x,o.geometry.boundingSphere.center.z-z)-o.geometry.boundingSphere.radius<62)for(let s of o.userData.solids??=o.userData.pieces.map(p=>partOf(o,...p)))if(hypot(s[1]-x,s[2]-z)-s[3]<62)out.push(s)
 for(let sq of squares.values()){if(!sq.data||away(x,z,sq.x,sq.z,HALF)>70+sq.over)continue
  for(let q of sq.quarters){if(away(x,z,q.x,q.z,HALF/2)>70+q.over)continue
   for(let o of q.cars||[])if(hypot(o.x-x,o.z-z)<62)out.push([o,o.x,o.z,2.7])
   for(let o of [q.shell,...(q.close?.children||[])])if(o?.isMesh&&!o.userData.plain&&!foliageSet.has(o.geometry)&&o.geometry!==palmBlade){
    let u=o.userData;if(!o.isInstancedMesh&&!u.pieces){ // one of its own: a gate, a glass front, a board
     if(!o.material.polygonOffset&&o.geometry.attributes.position.array){if(!u.whole){o.updateWorldMatrix(true,false);if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();let {center:c,radius:r}=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);u.whole=[o,c.x,c.z,r]}if(hypot(u.whole[1]-x,u.whole[2]-z)-u.whole[3]<62)out.push(u.whole)}
     continue}
    if(!u.solids){
     if(o.isInstancedMesh){ // cars, poles and kerbs, a few at a time
      let m=new T.Matrix4(),n=u.all?.n??o.count;u.solids=[];for(let i=0;i<n;i+=8){let P=[];for(let k=i;k<Math.min(n,i+8);k++){if(u.all)m.fromArray(u.all.at,k*16);else o.getMatrixAt(k,m);P.push([m.elements[12],m.elements[14]])}u.solids.push(partOf(o,...extent(P),i,Math.min(n,i+8)))}}
     else u.solids=u.pieces.map(p=>partOf(o,...p))}
    for(let s of u.solids)if(hypot(s[1]-x,s[2]-z)-s[3]<62)out.push(s)}}}
 return out}

// ---------------------------------------------------------------- maps and names
// Which suburb a point is in, by the OpenStreetMap boundaries that tools/suburbs.py collects. Off the land, the nearest within 400 m.
for(let row of CITY.suburbs)row[1]=row[1].map(p=>{let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);return {p,b:[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]}})
CITY.district=(x,z)=>{
 let best=400,name=null
 for(let [n,list] of CITY.suburbs)for(let {p,b} of list)if(x>=b[0]&&z>=b[1]&&x<=b[2]&&z<=b[3]&&CITY.ring(x,z,p))return n
 for(let [n,list] of CITY.suburbs)for(let {p,b} of list){
  if(hypot(x-clamp(x,b[0],b[2]),z-clamp(z,b[1],b[3]))>=best)continue
  p.forEach(([u,v],i)=>{let [e,f]=p.at(i-1),t=clamp(((x-e)*(u-e)+(z-f)*(v-f))/((u-e)**2+(v-f)**2||1),0,1),d=hypot(e+t*(u-e)-x,f+t*(v-f)-z);if(d<best){best=d;name=n}})}
 return name}
// strictly inside one, for the map on M
CITY.suburbAt=(x,z)=>CITY.suburbs.find(([,list])=>list.some(({p,b})=>x>=b[0]&&z>=b[1]&&x<=b[2]&&z<=b[3]&&CITY.ring(x,z,p)))?.[0]
const outlines=list=>{let o=new Path2D();for(let q of list){(area2(q)<0?[...q].reverse():q).forEach((c,i)=>i?o.lineTo(...c):o.moveTo(...c));o.closePath()}return o}
// CITY.footprints: outlines of buildings drawn by hand that the map data leaves out (SKIP in tools/city.py), for both maps
let byHand=null
CITY.houses=which=>[...[...squares.values()].filter(s=>s.data&&!s.core&&(!which||which(s))).map(s=>s.paths??=outlines(s.data.B.map(b=>b[2]))),...(which?[]:[byHand??=outlines(CITY.footprints||[])])] // which: only the squares it is true of
const streetList=[...CITY.allStreets(),...CITY.land.decks.filter(d=>!d[4]?.own).map(([w,p,,name])=>[name,w,p])].map(([n,w,p])=>{let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);return {w,p,b:[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]}})
CITY.minimap=(m,x,z,r)=>{ // r: how far round the point
 m.fillStyle='#48544e';for(let s of squares.values())if(s.data&&!s.core&&away(x,z,s.x,s.z,HALF)<r){CITY.houses();m.fill(s.paths)}
 if(byHand)m.fill(byHand)
 m.strokeStyle='#f7ebd5';for(let {w,p,b} of streetList)if(x>b[0]-r&&z>b[1]-r&&x<b[2]+r&&z<b[3]+r){m.beginPath();for(let q of p)m.lineTo(...q);m.lineWidth=w*.82;m.stroke()}}
}
