'use strict' // keeps the names of the functions below out of the game's own
// Some 10,000 things hang in the scene, and nearly all of them have their numbers at the right place already: they lie at 0, 0, 0,
// not turned and not scaled. three.js works out the place of every single one again in each frame, and turns the ball round
// each into the world twice, for the picture and for the shadows. For those that lie at 0, 0, 0 nothing comes of it, so here
// they are passed over. Whether one lies there is looked up every time, so anything may start to move without telling.
if(isGL){
const usual=T.Object3D.prototype.updateMatrixWorld,{add,remove}=S,{intersectsObject,intersectsSphere}=T.Frustum.prototype
let stale=true,from=0,seen=null
const atRest=o=>{let p=o.position,q=o.quaternion,s=o.scale;return p.x===0&&p.y===0&&p.z===0&&q._w===1&&q._x===0&&q._y===0&&q._z===0&&s.x===1&&s.y===1&&s.z===1}
// o.lies9: matrixWorld is the plain one, and stays that as long as o is a child of the scene and atRest
S.add=function(...list){for(let o of list)if(o)o.lies9=false;stale=true;return add.apply(this,list)}
S.remove=function(...list){stale=true;return remove.apply(this,list)}
// What is too far away to be drawn, some 7,000 of the things, is left out of the scene while the picture is made: only looking at
// each of them to find that it is hidden took a good part of the time. cullSectors in index.html and city/distance.js decide
// what is hidden, and say so with CITY.hide(o, true or false). Things that move or have parts of their own always stay in.
CITY.hide=(o,out)=>{if(o.out9!==out){o.out9=out;stale=true}}
CITY.inSight=()=>{
 if(stale||from!==S.children.length){stale=false;from=S.children.length;seen=S.children.filter(o=>!(o.out9===true&&(o.lies9===true||!o.matrixAutoUpdate)&&o.children.length===0))}
 return seen}
S.updateMatrixWorld=function(force){
 if(force||!atRest(this)||this.parent)return usual.call(this,force)
 this.matrixWorldNeedsUpdate=false
 for(let o of this.children){
  if(o.matrixWorldAutoUpdate!==true)continue
  if(o.lies9===true&&o.matrixAutoUpdate&&!o.matrixWorldNeedsUpdate&&o.children.length===0&&atRest(o))continue
  o.updateMatrixWorld(false)
  o.lies9=o.isMesh===true&&!o.isSkinnedMesh&&o.matrixAutoUpdate&&o.children.length===0&&atRest(o)}}
T.Frustum.prototype.intersectsObject=function(o){
 if(o.lies9!==true)return intersectsObject.call(this,o)
 let of=o.boundingSphere===undefined?o.geometry:o;if(of.boundingSphere===null)of.computeBoundingSphere()
 return intersectsSphere.call(this,of.boundingSphere)}
}
