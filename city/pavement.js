'use strict'
// Where things and people belong beside a road. The map tables give bus stops, benches and bins as points that are a few
// metres out, which can put them inside a garden wall, in a house or on the strip between the two halves of a road.
// CITY.kerbside moves such a thing to the nearest free piece of pavement. CITY.median tells that strip from a pavement, so
// that nobody walks there. Things that stand well are left where the map has them. CITY.spread sees to it that no lamp or
// sign stands right next to another post.
{
const STRIP=24,ISLAND=7 // the widest strip between halves of one street, and between two streets with other names
const REACH=14,ALONG=24 // things further from a road stand in a park or a square; how far along the kerb to look
// how far the middle stands from the kerb, and the room it needs round it
const KINDS={bus_stop:[.9,.4],waste_basket:[1,.32],bench:[1.35,.5],picnic_table:[1.6,1],myciti:[.5,.35]}
const foot=(s,x,z)=>{let dx=s.u-s.X,dz=s.v-s.Z,t=clamp(((x-s.X)*dx+(z-s.Z)*dz)/(dx*dx+dz*dz||1),0,1);return [s.X+t*dx,s.Z+t*dz]}
// from a place to the middle of a road: the direction, and the distance to its edge
const toward=(s,x,z)=>{let [a,b]=foot(s,x,z),l=hypot(a-x,b-z)||1e-6;return [(a-x)/l,(b-z)/l,l-s.w/2]}
// the two roads with such a strip between them, or null
const strip=(x,z)=>{
 if(roadAt(x,z)[0]<0)return null
 // every pair counts, not only the nearest road: at a junction the tip of the strip lies nearest to the street that crosses
 let near=[],best=null;for(let s of roadCells.at(x,z)){let q=toward(s,x,z);if(q[2]<STRIP)near.push([s,q])}
 // a street that bends back on itself has houses in between
 let built=([a,b,l])=>{for(let t=0;t<l;t+=2)if(houseAt(x+a*t,z+b*t))return true;return false}
 for(let i=0;i<near.length;i++)for(let j=0;j<i;j++){
  let [s,A]=near[i],[o,B]=near[j]
  if(A[2]+B[2]>(s.n&&o.n===s.n?STRIP:ISLAND)||A[0]*B[0]+A[1]*B[1]>-.8||Math.abs(sin(o.r-s.r))>.35||best&&A[2]+B[2]>=best[0][2]+best[1][2])continue
  if(!built(A)&&!built(B))best=[A,B]}
 return best}
CITY.median=(x,z)=>!!strip(x,z)

const side=(a,b,x,z)=>(b[0]-a[0])*(z-a[1])-(b[1]-a[1])*(x-a[0])
const crosses=(p,q,[x,z,u,v])=>side(p,q,x,z)*side(p,q,u,v)<0&&side([x,z],[u,v],...p)*side([x,z],[u,v],...q)<0
const within=(x,z,m,[X,Z,u,v,r=0])=>{let dx=u-X,dz=v-Z,t=clamp(((x-X)*dx+(z-Z)*dz)/(dx*dx+dz*dz||1),0,1);return hypot(x-X-t*dx,z-Z-t*dz)<m+r}
// walls: garden walls. solids: everything else that has been built there so far. Both as [x, z, u, v, thickness].
// gateway: is a place in front of a gate? Gives {x, z, r, moved, shelter}: r is the way the road runs with the thing on its left, or null where there is no room.
CITY.kerbside=(kind,x,z,{walls=[],solids=[],placed=[],gateway,shelter=false}={})=>{
 let [D,m]=KINDS[kind]||KINDS.waste_basket,stop=kind==='bus_stop'||kind==='myciti',[d,s]=roadAt(x,z)
 let near=l=>l.filter(e=>!e.car&&within(x,z,ALONG+REACH+6,e));walls=near(walls);solids=near(solids)
 let along=(x,z,s)=>{let [a,b]=foot(s,x,z);return (x-a)*cos(s.r)-(z-b)*sin(s.r)<0?s.r+PI:s.r}
 let free=(x,z)=>!houseAt(x,z)&&![...walls,...solids].some(e=>within(x,z,m,e))&&!busy(x,z,placed)
 let cut=(p,q)=>{if(walls.some(e=>crosses(p,q,e))||stop&&solids.some(e=>crosses(p,q,e)))return true
  let l=hypot(q[0]-p[0],q[1]-p[1]);for(let t=0;t<l;t+=.7)if(houseAt(p[0]+(q[0]-p[0])*t/l,p[1]+(q[1]-p[1])*t/l))return true
  return false}
 // the roof and the back wall of a shelter reach 4 m along the kerb and 2.4 m in from the sign
 let roomy=(x,z,r)=>{let to=(a,b)=>[x+a*sin(r)+b*cos(r),z+a*cos(r)-b*sin(r)],p=[to(.2,.5),to(-4.3,.5),to(-4.3,2.45),to(.2,2.45)]
  if(p.some((q,i)=>cut(q,p[(i+1)%4]))||cut(p[0],p[2]))return false
  let [a,b]=to(-2,1.5);return ![...walls,...solids].some(e=>hypot(e[0]-a,e[1]-b)<1.2)&&[-4,-2,0].every(t=>roadAt(...to(t,1.9))[0]>.6)}
 if(!s||d>REACH)return {x,z,r:s?along(x,z,s):0,moved:false,shelter}
 if(kind==='street sign'&&CITY.median(x,z)&&free(x,z))return {x,z,r:along(x,z,s),moved:false,shelter} // a stop sign where a street goes through a divider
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

// ---------------------------------------------------------------- no two posts side by side
// The map tables give every street its own lamps, name signs and traffic lights, without a look at what the next street
// has at the same corner or on the strip between the halves of a wide road. Every square goes through CITY.spread when it
// arrives, after the streets that are modelled by hand, so a new district needs nothing of its own. A lamp that stands in
// a road is left out. Sea Point and Green Point, which are there from the start, ask CITY.lampRoom before they put up a
// lamp and CITY.aside where to put a sign.
const ROOM=1.5 // between two posts of any kind
const ALONE=14,CORNER=9,ACROSS=8 // between lamps along one street, round a corner, and on both sides of a road
const BACK=7 // on a strip this wide the lamps of both roads share one post with two arms
// Two lamps, [x, z, r] with the arm along r. 0: both can stay. 1: one is too many. 2: they stand back to back.
function pair(a,b){
 let u=b[0]-a[0],v=b[1]-a[1],d=hypot(u,v);if(d>=ALONE)return 0
 let same=cos(a[2]-b[2]),ahead=u*sin(a[2])+v*cos(a[2])
 if(same<-.75&&ahead<=.3&&ahead>-BACK)return 2
 return d<(Math.abs(same)<=.75?CORNER:same>0&&Math.abs(ahead)<5?ALONE:ACROSS)?1:0}
const busy=(x,z,posts)=>posts.some(p=>hypot(p.x-x,p.z-z)<ROOM+(p.room||0))
CITY.lampRoom=(lamp,lamps,posts=[])=>!lamps.some(l=>pair(l,lamp))&&!busy(lamp[0],lamp[1],posts)
// The nearest place that is clear of all posts: along the kerb, or round the corner. null where there is no room.
CITY.aside=(x,z,posts)=>{
 let [d,s]=roadAt(x,z);if(!s||d<0||!busy(x,z,posts))return [x,z]
 let free=(X,Z,least,most)=>{let l=roadAt(X,Z)[0];return l>least&&l<most&&!houseAt(X,Z)&&!busy(X,Z,posts)}
 // on a strip between two halves along the middle of it, which bends as they do, elsewhere along the kerb
 let isle=strip(x,z)?.[0],u=isle?isle[1]:sin(s.r),v=isle?-isle[0]:cos(s.r)
 for(let t=.5;t<=9;t+=.5)for(let k of [1,-1]){let X=x+k*t*u,Z=z+k*t*v,halves=isle&&strip(X,Z);if(isle&&!halves)continue
  if(halves){let [[a,b,l],[,,m]]=halves;X+=a*(l-m)/2;Z+=b*(l-m)/2}
  if(halves?free(X,Z,.35,99):free(X,Z,d-.3,d+.3))return [X,Z]}
 for(let t=1;t<=6;t+=.5)for(let i=0;i<16;i++){let X=x+t*sin(i*PI/8),Z=z+t*cos(i*PI/8);if(free(X,Z,.4,d+.8))return [X,Z]}
 return null}
// What stands on the strip between two halves of a road, or on an island in it, stands in the middle between its two kerbs. The
// map gives it with one of the streets, close to that one's kerb. tar(x, z): is there tar? Gives back [x, z], or null where there is no such
// strip, or a wider one than `most`. Something on the tar itself is taken off it first, away from the road.
const ISLE=5 // the widest that counts between two streets that are not halves of one road
const middle=(x,z,tar,most)=>{
 let [d,s]=roadAt(x,z);if(!s||d>most)return null
 let u,v,far=(k,want=true)=>{for(let t=.1;t<=most;t+=.1)if(tar(x+k*u*t,z+k*v*t)===want)return t;return null},moved=null
 if(tar(x,z)){
  [u,v]=toward(s,x,z);let t=far(-1,false);if(!t)return null
  t+=[.45,.1].find(k=>!tar(x-u*(t+k),z-v*(t+k))&&!houseAt(x-u*(t+k),z-v*(t+k)))||0;x-=u*t;z-=v*t;moved=[x,z]}
 let halves=strip(x,z);[u,v]=halves?halves[0]:toward(s,x,z)
 let a=far(1),b=a&&far(-1);if(!b||a+b>most||!halves&&(a+b>ISLE||roadAt(x-u*(b+.6),z-v*(b+.6))[0]>0))return moved
 return [x+u*(a-b)/2,z+v*(a-b)/2]}
// A lamp is [x, z, r, height, reach, both]: r is the way its arm points, and `both` gives it another arm the other way.
// near: the tables of the squares round this one. fixed: posts that stay where they are, {x, z, room}. Changes the lamps,
// signs and traffic lights of `data` and leaves every post of the square in data.posts, as {x, z, kind}.
CITY.middle=middle
CITY.spread=(data,near,fixed=[],tar=()=>false)=>{
 let poles=o=>(o.homes||[]).flatMap(b=>b.poles||[]),post=kind=>([x,z])=>({x,z,kind})
 for(let kind of ['signs','signals','lamps'])data[kind]=(data[kind]||[]).map(q=>{let at=middle(q[0],q[1],tar,9);return at?[...at,...q.slice(2)]:q})
 // one that is part of a telephone pole counts as having two arms already, since nothing can be added to it
 let hung=o=>poles(o).filter(p=>p[4]).map(([x,z,,,,r])=>[x,z,r,,,true]),old=[...near.flatMap(o=>[...(o.lamps||[]),...hung(o)]),...hung(data)]
 let box=[1e9,1e9,-1e9,-1e9];for(let [x,z] of [...(data.lamps||[]),...(data.signs||[])])box=[Math.min(box[0],x),Math.min(box[1],z),Math.max(box[2],x),Math.max(box[3],z)]
 let by=([x,z])=>x>box[0]-ALONE&&z>box[1]-ALONE&&x<box[2]+ALONE&&z<box[3]+ALONE;old=old.filter(by)
 let lamps=[],first=l=>l[3]?99:roadAt(l[0],l[1])[1]?.w||0 // where two streets meet, the wider one keeps its lamp, but one of a kind of its own stays
 for(let [l] of (data.lamps||[]).filter(l=>roadAt(l[0],l[1])[0]>=0).map(l=>[l,first(l)]).sort((a,b)=>b[1]-a[1])){
  let clash=[...old,...lamps].map(o=>[o,pair(o,l)]).filter(q=>q[1]);if(!clash.length){lamps.push(l);continue}
  let [o,how]=clash[0],i=lamps.indexOf(o);if(clash.length>1||how<2||o[5]||i<0)continue
  let x=(o[0]+l[0])/2,z=(o[1]+l[1])/2;let at=roadAt(x,z)[0]>.3&&!houseAt(x,z)?[x,z]:o.slice(0,2);lamps[i]=[...at,o[2],o[3],o[4],true]}
 let lights=[];for(let q of data.signals||[])if(!lights.some(o=>hypot(o[0]-q[0],o[1]-q[1])<3&&cos(o[2]-q[2])>.7))lights.push(q)
 let posts=[...near.flatMap(o=>o.posts||[]).filter(p=>by([p.x,p.z])),...fixed],own=[]
 let put=(kind,list)=>{let l=list.map(post(kind));posts.push(...l);own.push(...l)}
 put('traffic light',lights);put('stop sign',(data.stops||[]).map(r=>CITY.stopPost(r[2])));put('pole',poles(data))
 lamps=lamps.flatMap(([x,z,...more])=>{let at=CITY.aside(x,z,posts);return at?[[...at,...more]]:[]});put('lamp',lamps)
 // a crossing where two districts meet can have its names from both
 let known=near.flatMap(o=>o.signs||[]).filter(by),signs=[]
 for(let [x,z,r,name,...more] of data.signs||[]){
  if(known.some(o=>o[3]===name&&hypot(o[0]-x,o[1]-z)<25))continue
  let q=[...CITY.aside(x,z,posts)||[x,z],r,name,...more];signs.push(q);put('street sign',[q])}
 Object.assign(data,{lamps,signs,signals:lights,posts:own})}
}
