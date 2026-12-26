'use strict' // keeps the names of the functions below out of the game's own
// Lays the ground of a square anew where a street is modelled by hand: CITY.lay(data, pieces, square). Every piece is [outline, surface]:
// a convex outline of [x, z] points in metres and the number of a surface in GROUND of index.html, such as 0 for a road, 2 for
// red brick, 4 for a path of tar, 5 for grey brick and 7 for lawn. Whatever is mapped there is cut out and the piece goes in,
// so nothing shows through or flickers; a later piece lies over an earlier one. Without a number it only cuts.
// square: [x0, z0, x1, z1], the edges of the square, beyond which its neighbour has the ground.
// CITY.lay.strip(left, right, surface): pieces for a band between two lines with the same number of points, such as two kerbs.
// Load this file before the streets that use it.
{
const area=p=>{let a=0;for(let i=0,j=p.length-2;i<p.length;j=i,i+=2)a+=p[j]*p[i+1]-p[i]*p[j+1];return a/2}
// what of p lies to the left of the line from a to b, and what to the right
function split(p,ax,az,bx,bz){
 let l=[],r=[],side=i=>(bx-ax)*(p[i+1]-az)-(bz-az)*(p[i]-ax),n=p.length,last=side(n-2)
 for(let i=0,j=n-2;i<n;j=i,i+=2){
  let s=side(i);if(s>0&&last<0||s<0&&last>0){let k=last/(last-s),x=p[j]+(p[i]-p[j])*k,z=p[j+1]+(p[i+1]-p[j+1])*k;l.push(x,z);r.push(x,z)}
  if(s>=0)l.push(p[i],p[i+1]);if(s<=0)r.push(p[i],p[i+1]);last=s}
 return [l,r]}
const SMALL=.4 // square decimetres: slivers under this are left out. The tables are in decimetres
CITY.lay=(data,pieces,square)=>{
 let layers=data.ground.map(g=>g&&{v:g[0],ix:g[1],own:null}),box=pieces.reduce((b,[p])=>p.reduce((b,[x,z])=>[Math.min(b[0],x*10),Math.min(b[1],z*10),Math.max(b[2],x*10),Math.max(b[3],z*10)],b),[1e9,1e9,-1e9,-1e9])
 // the triangles that can be touched at all, as lists of their own, each with its box
 const boxed=t=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(let k=0;k<t.length;k+=2){if(t[k]<a)a=t[k];if(t[k]>c)c=t[k];if(t[k+1]<b)b=t[k+1];if(t[k+1]>d)d=t[k+1]}return {t,a,b,c,d}}
 for(let l of layers)if(l){let {v,ix}=l,keep=[],near=[]
  for(let i=0;i<ix.length;i+=3){let [a,b,c]=[2*ix[i],2*ix[i+1],2*ix[i+2]]
   if(Math.max(v[a],v[b],v[c])<box[0]||Math.min(v[a],v[b],v[c])>box[2]||Math.max(v[a+1],v[b+1],v[c+1])<box[1]||Math.min(v[a+1],v[b+1],v[c+1])>box[3])keep.push(ix[i],ix[i+1],ix[i+2])
   else near.push(boxed([v[a],v[a+1],v[b],v[b+1],v[c],v[c+1]]))}
  l.keep=keep;l.near=near;l.changed=false}
 for(let [outline,surface] of pieces){
  let p=outline.flatMap(([x,z])=>[x*10,z*10]),all=boxed(p);if(square&&(all.c<=square[0]*10||all.a>=square[2]*10||all.d<=square[1]*10||all.b>=square[3]*10))continue
  if(area(p)<0){p=outline.toReversed().flatMap(([x,z])=>[x*10,z*10])}
  if(square&&(all.a<square[0]*10||all.c>square[2]*10||all.b<square[1]*10||all.d>square[3]*10)){let [a,b,c,d]=square.map(v=>v*10);for(let e of [[a,b,c,b],[c,b,c,d],[c,d,a,d],[a,d,a,b]])if(p.length>5)[p]=split(p,...e)}
  if(p.length<6||area(p)<SMALL)continue
  let piece=boxed(p),{a:x0,b:z0,c:x1,d:z1}=piece
  for(let l of layers)if(l){let out=null,near=l.near
   for(let i=0;i<near.length;i++){let e=near[i]
    if(e.c<=x0||e.a>=x1||e.d<=z0||e.b>=z1){if(out)out.push(e);continue}
    let rest=[],q=e.t;for(let k=0,j=p.length-2;k<p.length&&q.length>5;j=k,k+=2){let [inside,outside]=split(q,p[j],p[j+1],p[k],p[k+1]);if(outside.length>5&&Math.abs(area(outside))>SMALL)rest.push(outside);q=inside}
    if(q.length<6||Math.abs(area(q))<SMALL){if(out)out.push(e);continue}
    out??=near.slice(0,i);for(let r of rest)out.push(boxed(r))}
   if(out){l.near=out;l.changed=true}}
  if(surface!==undefined&&surface>=0){let l=layers[surface]||=({v:[],ix:[],keep:[],near:[]});l.near.push(piece);l.changed=true}}
 data.ground=layers.map((l,k)=>{
  if(!l?.changed)return data.ground[k]
  let v=[...l.v],ix=l.keep,seen=new Map(),put=(x,z)=>{let key=Math.round(x*20)*4194304+Math.round(z*20),i=seen.get(key);if(i===undefined){seen.set(key,i=v.length/2);v.push(x,z)}return i}
  for(let {t:p} of l.near)for(let i=2;i+3<p.length;i+=2)if(Math.abs((p[i]-p[0])*(p[i+3]-p[1])-(p[i+1]-p[1])*(p[i+2]-p[0]))>SMALL*.1)ix.push(put(p[0],p[1]),put(p[i],p[i+1]),put(p[i+2],p[i+3]))
  return [v,ix,...(data.ground[k]||[]).slice(2)]})
 for(let i=0;i<data.ground.length;i++)data.ground[i]??=[[],[]]}
CITY.lay.strip=(left,right,surface)=>left.slice(1).map((q,i)=>[[left[i],q,right[i+1],right[i]],surface])
}
