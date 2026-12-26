'use strict' // keeps the names of the functions below out of the game's own
// What is far away is drawn more simply, or not at all once it is only a few points on the screen. city/city.js does this
// for the squares it loads; this file has the shapes for that, and looks after everything that is always there: Sea
// Point, Green Point, the harbour and landmarks. index.html calls CITY.distance(x, z) in every frame.
{
// Meshes left out of the wide shadow map, whose points are a metre across: balconies, poles, kerbs, signs.
CITY.noWideShadow=new Set()
// Meshes with nothing near enough for the sharp one, such as whole rows of distant trees. They cast only while the wide
// one is drawn, because each would cost a draw call in every frame even with nothing in it.
CITY.onlyWideShadow=new Set()
// ---------------------------------------------------------------- plain shapes
// A shape for trees and poles from some 90 m on: about a third of the leaf cards, each larger, or a post with four sides.
const plainShapes=new Map()
CITY.plainShape=g=>{
 if(!plainShapes.has(g)){
  let o=make(g);plainShapes.set(g,o);if(o){g.boundingSphere||g.computeBoundingSphere();o.boundingSphere=g.boundingSphere;if(foliageSet.has(g)||g===palmBlade)foliageSet.add(o)}}
 return plainShapes.get(g)}
function make(g){
 let q=g.parameters,p=g.attributes.position
 if(g.type==='CylinderGeometry')return q.radialSegments>5?new T.CylinderGeometry(q.radiusTop,q.radiusBottom,q.height,4,1,true):null
 if(!foliageSet.has(g)&&g!==palmBlade||!p?.array)return null
 if(g.type==='PlaneGeometry'){ // a palm leaf: fewer steps along it, bent the same way
  let W=q.widthSegments,H=q.heightSegments,n=Math.min(3,W-1),o=new T.PlaneGeometry(1,1,n,H);if(n<1)return null
  for(let j=0;j<=H;j++)for(let i=0;i<=n;i++)for(let k of ['position','normal','uv']){let from=g.attributes[k],to=o.attributes[k],a=j*(W+1)+Math.round(i*W/n),b=j*(n+1)+i;for(let c=0;c<to.itemSize;c++)to.array[b*to.itemSize+c]=from.array[a*from.itemSize+c]}
  return o}
 let cards=p.count/6;if(g.index||cards%1||cards<9)return null
 let step=3,o=new T.BufferGeometry(),take=[];for(let i=Math.floor(step/2);i<cards;i+=step)take.push(i)
 let grow=Math.sqrt(cards/take.length)*.92
 for(let [name,a] of Object.entries(g.attributes)){
  let s=a.itemSize,to=new Float32Array(take.length*6*s)
  take.forEach((c,i)=>{
   to.set(a.array.subarray(c*6*s,c*6*s+6*s),i*6*s)
   if(name==='position')for(let k=0;k<3;k++){let mid=(a.array[c*18+k]+a.array[c*18+6+k])/2;for(let v=0;v<6;v++)to[i*18+v*3+k]=mid*(k===1?1:.92)+(to[i*18+v*3+k]-mid)*grow}})
  o.setAttribute(name,new T.BufferAttribute(to,s))}
 return o}

// ---------------------------------------------------------------- what is always there
const FEW=400,LEAST=220 // seen up to 400 times its radius away, some five points on a screen, but at least this far
// Flat things are lost sooner: road paint, and streets and lawns, which have the plain hills under them. Something else
// can bring its own limit in metres in userData.within. A mesh of many copies (InstancedMesh) is left alone unless it
// has userData.range: from how far to how far away it is drawn. Two of them, a fine one up to where a plain one begins,
// save most of the work for things that are seen from far.
const PAINT_WITHIN=1200,GROUND_WITHIN=4500
const things=[],tiles=[],at=new T.Vector3()
// late: what a landmark that came later has put into the scene
function gather(late){
 let whole=new Set([...sectors.map(q=>q[0]),...[...cells.meshes].map(q=>q[0]),water,hills,shadow,sky9])
 let look=o=>{
  if(o===car||whole.has(o)||o.visible===false||o.userData.moves)return
  for(let c of o.children)look(c)
  let g=o.geometry,range=o.userData.range;if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh&&!range||[o.material].flat()[0].isShaderMaterial)return
  if(range){if(!o.boundingSphere)o.computeBoundingSphere();things.push({o,ball:o.boundingSphere,on:true,from:range[0],within:range[1]});return}
  if(o.userData.tile){tiles.push({o,fine:g,coarse:null});return}
  // without a name for its shape and always drawn, it may be a shape that is filled in during play. One with
  // polygonOffset, such as the tyre marks, has to say so itself with userData.moves
  let m=[o.material].flat()[0],kind=m.userData.kind!==undefined
  if(!o.frustumCulled&&g.type==='BufferGeometry'&&!m.polygonOffset)return
  if(!g.boundingSphere){if(!g.attributes.position?.array)return;g.computeBoundingSphere()}
  things.push({o,ball:g.boundingSphere,on:true,within:o.userData.within||(kind?GROUND_WITHIN:m.polygonOffset&&m.transparent?PAINT_WITHIN:1e9)})}
 for(let o of late||S.children)look(o)
 for(let [o] of sectors)if(!foliageSet.has(o.geometry)&&o.geometry!==palmBlade)CITY.noWideShadow.add(o)
 for(let [o,kind] of cells.meshes)if(kind!=='shell')CITY.noWideShadow.add(o)
 for(let {o,ball} of things)if(ball.radius*o.matrixWorld.getMaxScaleOnAxis()<2)CITY.noWideShadow.add(o)}
CITY.gatherLate=late=>{for(let o of late)o.updateMatrixWorld(true);gather(late);last=[1e9,1e9]}
// A tile of the open slopes with corners 40 m apart instead of 14. Its rim stays as it is, so it fits its neighbours.
function coarse(g){
 const STEP=40,p=g.attributes.position.array,ix=g.index.array,n=ix.length,key=i=>Math.round(p[i*3]*20)*1e7+Math.round(p[i*3+2]*20),ids=new Map(),id=new Int32Array(n)
 for(let i=0;i<n;i++){let k=key(ix[i]);if(!ids.has(k))ids.set(k,ids.size);id[i]=ids.get(k)}
 let sides=new Map(),side=(a,b)=>a<b?a*1e6+b:b*1e6+a
 for(let i=0;i<n;i+=3)for(let k=0;k<3;k++){let s=side(id[i+k],id[i+(k+1)%3]);sides.set(s,(sides.get(s)||0)+1)}
 let rim=new Set();for(let [s,c] of sides)if(c===1){rim.add(Math.floor(s/1e6));rim.add(s%1e6)}
 // every corner inside goes to the first one found in its cell
 let cell=new Map(),to=new Int32Array(ids.size).fill(-1)
 for(let j=0;j<n;j++){let a=id[j],i=ix[j];if(to[a]>=0)continue;if(rim.has(a)){to[a]=i;continue}
  let k=Math.floor(p[i*3]/STEP)*1e5+Math.floor(p[i*3+2]/STEP);if(!cell.has(k))cell.set(k,i);to[a]=cell.get(k)}
 let index=[];for(let i=0;i<n;i+=3){let [a,b,c]=[0,1,2].map(k=>to[id[i+k]]);if(a===b||b===c||c===a)continue
  if((p[b*3]-p[a*3])*(p[c*3+2]-p[a*3+2])-(p[c*3]-p[a*3])*(p[b*3+2]-p[a*3+2])<0)index.push(a,b,c)}
 let o=new T.BufferGeometry(),used=new Map(),order=[];index=index.map(i=>{if(!used.has(i)){used.set(i,order.length);order.push(i)}return used.get(i)})
 for(let [name,a] of Object.entries(g.attributes)){let s=a.itemSize,v=new Float32Array(order.length*s);order.forEach((i,k)=>v.set(a.array.subarray(i*s,i*s+s),k*s));o.setAttribute(name,new T.BufferAttribute(v,s))}
 o.setIndex(index);o.boundingSphere=g.boundingSphere;return o}
const FAR_TILE=1400

// Everything is looked at about four times a second: a part of it in each frame, and all of it after a jump across the map.
const ROUND=15
let last=[1e9,1e9],next=0
addEventListener('DOMContentLoaded',()=>{if(!isGL)return;S.updateMatrixWorld();gather()})
CITY.distance=(x,z)=>{
 CITY.arrange(x,z)
 let jump=hypot(x-last[0],z-last[1])>40,many=jump?things.length:Math.ceil(things.length/ROUND);last=[x,z]
 // by layer, because `visible` belongs to whoever made the thing. The place is read each time, as some of them move
 for(let i=0;i<many;i++){
  if(next>=things.length)next=0
  let t=things[next++],{o,ball}=t;at.copy(ball.center).applyMatrix4(o.matrixWorld);let r=ball.radius*o.matrixWorld.getMaxScaleOnAxis(),d=hypot(at.x-x,at.z-z)-r,far=Math.min(t.within,Math.max(LEAST,r*FEW))
  let on=d<(t.on?far*1.05:far)&&d>=(t.from||-1e9);if(on!==t.on){t.on=on;on?o.layers.enable(0):o.layers.disable(0);CITY.hide(o,!on)}}
 let made=0
 for(let t of tiles){
  let {center:c,radius:r}=t.fine.boundingSphere,d=hypot(c.x-x,c.z-z)-r,g=t.fine
  if(d>FAR_TILE){if(!t.coarse&&!made++)t.coarse=coarse(t.fine);g=t.coarse||g}
  if(t.o.geometry!==g)t.o.geometry=g}}
}
