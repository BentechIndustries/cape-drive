'use strict'
// Where things and people belong beside a road. The map tables give bus stops, benches and bins as points that are a few
// metres out, which can put them inside a garden wall, in a house or on the strip between the two halves of a road.
// CITY.kerbside moves such a thing to the nearest free piece of pavement. CITY.median tells that strip from a pavement, so
// that nobody walks there. Things that stand well are left where the map has them.
{
const STRIP=24,ISLAND=7 // the widest strip between halves of one street, and between two streets with other names
const REACH=14,ALONG=24 // things further from a road stand in a park or a square; how far along the kerb to look
// how far the middle stands from the kerb, and the room it needs round it
const KINDS={bus_stop:[.9,.4],waste_basket:[1,.32],bench:[1.35,.5],picnic_table:[1.6,1],myciti:[.5,.35]}
const foot=(s,x,z)=>{let dx=s.u-s.X,dz=s.v-s.Z,t=clamp(((x-s.X)*dx+(z-s.Z)*dz)/(dx*dx+dz*dz||1),0,1);return [s.X+t*dx,s.Z+t*dz]}
// from a place to the middle of a road: the direction, and the distance to its edge
const toward=(s,x,z)=>{let [a,b]=foot(s,x,z),l=hypot(a-x,b-z)||1e-6;return [(a-x)/l,(b-z)/l,l-s.w/2]}
CITY.median=(x,z)=>{
 if(roadAt(x,z)[0]<0)return false
 // every pair counts, not only the nearest road: at a junction the tip of the strip lies nearest to the street that crosses
 let near=[];for(let s of roadCells.at(x,z)){let q=toward(s,x,z);if(q[2]<STRIP)near.push([s,q])}
 // a street that bends back on itself has houses in between
 let built=([a,b,l])=>{for(let t=0;t<l;t+=2)if(houseAt(x+a*t,z+b*t))return true;return false}
 for(let i=0;i<near.length;i++)for(let j=0;j<i;j++){
  let [s,A]=near[i],[o,B]=near[j]
  if(A[2]+B[2]>(s.n&&o.n===s.n?STRIP:ISLAND)||A[0]*B[0]+A[1]*B[1]>-.8||Math.abs(sin(o.r-s.r))>.35)continue
  if(!built(A)&&!built(B))return true}
 return false}

const side=(a,b,x,z)=>(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])
const crosses=(p,q,[x,z,u,v])=>side(p,q,x,z)*side(p,q,u,v)<0&&side([x,z],[u,v],...p)*side([x,z],[u,v],...q)<0
const within=(x,z,m,[X,Z,u,v,r=0])=>{let dx=u-X,dz=v-Z,t=clamp(((x-X)*dx+(z-Z)*dz)/(dx*dx+dz*dz||1),0,1);return hypot(x-X-t*dx,z-Z-t*dz)<m+r}
// walls: garden walls. solids: everything else that has been built there so far. Both as [x, z, u, v, thickness].
// gateway: is a place in front of a gate? Gives {x, z, r, moved, shelter}: r is the way the road runs with the thing on its left, or null where there is no room.
CITY.kerbside=(kind,x,z,{walls=[],solids=[],placed=[],gateway,shelter=false}={})=>{
 let [D,m]=KINDS[kind]||KINDS.waste_basket,stop=kind==='bus_stop'||kind==='myciti',[d,s]=roadAt(x,z)
 let near=l=>l.filter(e=>!e.car&&within(x,z,ALONG+REACH+6,e));walls=near(walls);solids=near(solids)
 let along=(x,z,s)=>{let [a,b]=foot(s,x,z);return (x-a)*cos(s.r)-(z-b)*sin(s.r)<0?s.r+PI:s.r}
 let free=(x,z)=>!houseAt(x,z)&&![...walls,...solids].some(e=>within(x,z,m,e))&&!placed.some(e=>hypot(e.x-x,e.z-z)<1.5)
 let cut=(p,q)=>{if(walls.some(e=>crosses(p,q,e))||stop&&solids.some(e=>crosses(p,q,e)))return true
  let l=hypot(q[0]-p[0],q[1]-p[1]);for(let t=0;t<l;t+=.7)if(houseAt(p[0]+(q[0]-p[0])*t/l,p[1]+(q[1]-p[1])*t/l))return true
  return false}
 // the roof and the back wall of a shelter reach 4 m along the kerb and 2.4 m in from the sign
 let roomy=(x,z,r)=>{let to=(a,b)=>[x+a*sin(r)+b*cos(r),z+a*cos(r)-b*sin(r)],p=[to(.2,.5),to(-4.3,.5),to(-4.3,2.45),to(.2,2.45)]
  if(p.some((q,i)=>cut(q,p[(i+1)%4]))||cut(p[0],p[2]))return false
  let [a,b]=to(-2,1.5);return ![...walls,...solids].some(e=>hypot(e[0]-a,e[1]-b)<1.2)&&[-4,-2,0].every(t=>roadAt(...to(t,1.9))[0]>.6)}
 if(!s||d>REACH)return {x,z,r:s?along(x,z,s):0,moved:false,shelter}
 let [ex,ez]=toward(s,x,z),fair=d>=.35&&free(x,z)&&!cut([x,z],[x+ex*(d-.1),z+ez*(d-.1)])&&!CITY.median(x,z),good=fair&&(!stop||d<(shelter?.8:1.7))
 if(good&&(!shelter||roomy(x,z,along(x,z,s))))return {x,z,r:along(x,z,s),moved:false,shelter}
 let [a,b]=foot(s,x,z),dx=sin(s.r),dz=cos(s.r),own=(x-a)*dz-(z-b)*dx<0?-1:1,tries=[]
 for(let t=0;t<=ALONG;t+=1.5)for(let k of t?[-1,1]:[1])for(let e of [own,-own])tries.push([t*k,e,t+(e===own?0:10)])
 tries.sort((p,q)=>p[2]-q[2])
 let find=shelter=>{for(let [t,e] of tries){
  if(kind==='myciti'&&(Math.abs(t)>9||e!==own))continue // the bus stops for it where the map has it
  let X=a+t*dx+e*(s.w/2+D)*dz,Z=b+t*dz-e*(s.w/2+D)*dx,o=roadAt(X,Z)[1];if(!o)continue
  let [u,v]=foot(o,X,Z),l=hypot(X-u,Z-v)||1;X=u+(X-u)/l*(o.w/2+D);Z=v+(Z-v)/l*(o.w/2+D)
  if(Math.abs(roadAt(X,Z)[0]-D)>.15||!free(X,Z)||gateway?.(X,Z,m)||!fitsUnder(X,Z,2.9)||CITY.median(X,Z))continue
  let q=toward(o,X,Z);if(cut([X,Z],[X+q[0]*(D-.1),Z+q[1]*(D-.1)]))continue
  let r=along(X,Z,o);if(shelter&&!roomy(X,Z,r))continue
  return {x:X,z:Z,r,moved:true,shelter}}}
 let stay={x,z,r:along(x,z,s),moved:false,shelter:false}
 return find(shelter)||shelter&&(good?stay:find(false))||(fair?stay:null)}
}
