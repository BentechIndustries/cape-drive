'use strict'
// What stands along the side streets of Rondebosch and belongs to no plot there. The plots, their homes and the blocks of
// flats are in tools/real_homes.py, from which tools/homes.py makes the tables that city/homes.js draws.
{
// the tall clipped hedge of the sports ground of the boys' high school on White Road, close behind its fence: two ends
const HEDGES=[[[7936.7,5816.4],[7904.6,5886]]]
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||data.sideStreets)return
 data.sideStreets=true
 for(let [[x,z],[u,v]] of HEDGES){let l=Math.hypot(u-x,v-z),K=CITY.kit([x,z],[(u-x)/l,(v-z)/l],{sparse:1}),n=Math.ceil(l/12)
  for(let [p,r,fn] of K.parts([...Array.from({length:n},(_,k)=>[l*k/n,0,'hedge',{h:2.1,t:1.1}]),[l,0]])){let [a,b]=K.at(...p);if(Math.floor(a/500)===i&&Math.floor(b/500)===j)(data.local??=[]).push([a,b,r+3,fn])}}})
}
