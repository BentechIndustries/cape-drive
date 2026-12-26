'use strict'
// The paths on every mountain that has finer ground (CITY.fine in city/start.js) except the top of Table Mountain, whose own are
// in city/table.js, and those on ordinary ground in CITY.trails. A path is [kind, name, [[x, z], ...]]: 0 trodden, 1 paved,
// 2 steps, 3 an old jeep track of bare earth, 4 one with grass between the two ruts, 5 a narrow road of tar. Its surface lies on the ground, level from side to side, and carries whoever walks there.
// Nothing of it exists until the player is near: it is laid path by path and drawn square by square, and let go again behind.
{
const {sheet,quad4,upward,mesh,stone,stuff}=CITY.table.kit
const CELL=140,NEAR=4,STRIDE=8,REACH=CITY.small?220:380,BACK=REACH+120,LAY=REACH+260
const HALF=[.55,1.1,.9,1.45,1.4,2.1],earth=stuff(textures.coast_sand_01,.5),tar=stuff(textures.asphalt_02,.35)
const SAND=[1.25,1.02,.74],GRASS=[.62,.66,.34],BANK=[.62,.56,.38],SLAB=[1.9,1.86,1.78],PAVING=[2.25,2.1,1.88],TAR=[1.5,1.52,1.55]
const cellKey=(i,j)=>i*4096+j,at=v=>Math.floor(v/CELL)
const list=[...CITY.fine.filter(t=>t!==CITY.table).flatMap(t=>t.paths),...CITY.trails||[]]
const ways=list.map(([kind,name,p])=>{let x=p.map(q=>q[0]),z=p.map(q=>q[1]);return {kind,name,p,half:HALF[kind],box:[Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)],q:null}})
const squares=new Map,close=new Map
// a row of points every 1.6 m, eight numbers each: x, z, the way it runs, the heights of the left edge, the middle and the
// right edge, and how steep
function lay(w,e){
 let {p,half}=w,from=[0];for(let i=1;i<p.length;i++)from.push(from[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
 let total=from.at(-1),n=w.n=Math.max(2,Math.round(total/1.6)+1),q=w.q=new Float32Array(n*STRIDE)
 for(let k=0,i=1;k<n;k++){let s=total*k/(n-1);while(i<p.length-1&&from[i]<s)i++
  let t=clamp((s-from[i-1])/(from[i]-from[i-1]||1),0,1);q[k*STRIDE]=p[i-1][0]+(p[i][0]-p[i-1][0])*t;q[k*STRIDE+1]=p[i-1][1]+(p[i][1]-p[i-1][1])*t}
 for(let k=0;k<n;k++){let o=k*STRIDE,a=Math.max(0,k-1)*STRIDE,b=Math.min(n-1,k+1)*STRIDE,dx=q[b]-q[a],dz=q[b+1]-q[a+1],l=hypot(dx,dz)||1;dx/=l;dz/=l
  let x=q[o],z=q[o+1],g=[-half,0,half].map(e=>gnd(x-dz*e,z+dx*e)),hi=Math.max(...g)
  q[o+2]=dx;q[o+3]=dz;q[o+4]=hi-(hi-g[0])*.4+.05;q[o+6]=hi-(hi-g[2])*.4+.05;q[o+5]=Math.max((q[o+4]+q[o+6])/2,g[1]+.05)}
 for(let k=0;k<n;k++){let a=Math.max(0,k-1)*STRIDE,b=Math.min(n-1,k+1)*STRIDE;q[k*STRIDE+7]=Math.abs(q[b+5]-q[a+5])/(hypot(q[b]-q[a],q[b+1]-q[a+1])||1)}
 for(let k=1;k<n;k++){let o=k*STRIDE,x=(q[o]+q[o-STRIDE])/2,z=(q[o+1]+q[o-STRIDE+1])/2,c=cellKey(at(x),at(z)),m=half+1.8
  if(!squares.has(c))squares.set(c,[]);squares.get(c).push(e,k)
  for(let i=Math.floor((x-m)/NEAR);i<=Math.floor((x+m)/NEAR);i++)for(let j=Math.floor((z-m)/NEAR);j<=Math.floor((z+m)/NEAR);j++){let c=cellKey(i,j);if(!close.has(c))close.set(c,[]);close.get(c).push(e,k)}}}
// where a point lies on a piece of path: [along 0 to 1, across -1 to 1]
const on=(w,k,x,z)=>{let q=w.q,o=(k-1)*STRIDE,p=k*STRIDE,dx=q[p]-q[o],dz=q[p+1]-q[o+1],l=dx*dx+dz*dz||1,X=x-q[o],Z=z-q[o+1];return [(X*dx+Z*dz)/l,(Z*dx-X*dz)/Math.sqrt(l)/w.half]}
const around=(x,z)=>close.get(cellKey(Math.floor(x/NEAR),Math.floor(z/NEAR)))
const older=trailTop
trailTop=(x,z)=>{
 let best=older?older(x,z):NaN,l=around(x,z);if(!l)return best
 for(let i=0;i<l.length;i+=2){
  let w=ways[l[i]],k=l[i+1],[s,e]=on(w,k,x,z);if(s<-.02||s>1.02||e<-1||e>1)continue
  let q=w.q,o=(k-1)*STRIDE+(e<0?4:5),t=e<0?e+1:e,a=q[o]+(q[o+1]-q[o])*t,b=q[o+STRIDE]+(q[o+STRIDE+1]-q[o+STRIDE])*t,y=a+(b-a)*s;if(!(y<=best))best=y}
 return best}
// nothing grows on a path, and no stone lies on it
const clearing=CITY.clearing
CITY.clearing=(x,z)=>{
 if(clearing?.(x,z))return true
 let l=around(x,z);if(l)for(let i=0;i<l.length;i+=2){let w=ways[l[i]],[s,e]=on(w,l[i+1],x,z);if(s>-.6&&s<1.6&&Math.abs(e)<1+.8/w.half)return true}
 return false}
function make(c){
 let ground=sheet(),rock=sheet(),road=sheet(),l=squares.get(c)
 for(let e=0;e<l.length;e+=2){
  let w=ways[l[e]],k=l[e+1],q=w.q,A=(k-1)*STRIDE,B=k*STRIDE,h=w.half,steps=w.kind===2||w.kind<3&&q[B+7]>.62,s=steps||w.kind===1?rock:w.kind===5?road:ground,colour=w.kind===5?TAR:w.kind===1?PAVING:steps?SLAB:SAND,tone=.88+.2*hash(k,l[e])
  let P=(o,e,y)=>[q[o]-q[o+3]*e,y,q[o+1]+q[o+2]*e]
  let rise=q[B+5]-q[A+5],n=steps?Math.max(1,Math.round(Math.abs(rise)/.19)):1,mix=(t,e,y)=>{let a=P(A,e,0),b=P(B,e,0);return [a[0]+(b[0]-a[0])*t,y,a[2]+(b[2]-a[2])*t]}
  if(w.kind===4){ // rut, grass, rut
   let Y=(o,e)=>e<0?q[o+4]+(q[o+5]-q[o+4])*(e+1):q[o+5]+(q[o+6]-q[o+5])*e
   for(let [a,b,c] of [[-1,-.36,SAND],[-.36,0,GRASS],[0,.36,GRASS],[.36,1,SAND]])upward(s,P(A,a*h,Y(A,a)),P(B,a*h,Y(B,a)),P(B,b*h,Y(B,b)),P(A,b*h,Y(A,b)),c.map(v=>v*tone),.3)}
  else if(!steps)for(let [a,b] of [[0,1],[1,2]])upward(s,P(A,(a-1)*h,q[A+4+a]),P(B,(a-1)*h,q[B+4+a]),P(B,(b-1)*h,q[B+4+b]),P(A,(b-1)*h,q[A+4+b]),colour.map(v=>v*tone),w.kind===1?.45:.3)
  else for(let i=0;i<n;i++){ // a flat, and the riser up to it
   let y=[0,1,2].map(j=>q[A+4+j]+(q[B+4+j]-q[A+4+j])*(i+.5)/n),t=i/n,u=(i+1)/n,shade=.84+.3*hash(k*7+i,l[e])
   for(let [a,b] of [[0,1],[1,2]])upward(s,mix(t,(a-1)*h,y[a]),mix(u,(a-1)*h,y[a]),mix(u,(b-1)*h,y[b]),mix(t,(b-1)*h,y[b]),colour.map(v=>v*shade),.45)
   let r=rise/n;if(Math.abs(r)>.02){let f=rise>0?t:u,lo=j=>y[j]-Math.abs(r)-.03,a=mix(f,-h,lo(0)),b=mix(f,h,lo(2)),c=mix(f,h,y[2]),d=mix(f,-h,y[0]);let out=((b[2]-a[2])*q[A+2]-(b[0]-a[0])*q[A+3])*rise<0?[b,a,d,c]:[a,b,c,d];quad4(s,...out,colour.map(v=>v*.62),.45)}}
  // the edge that stands proud of the slope is held up by earth, or stones
  for(let e of [-1,1]){let i=e<0?4:6,out=o=>{let x=q[o]-q[o+3]*e*h,z=q[o+1]+q[o+2]*e*h,drop=Math.max(.1,q[o+i]-gnd(x-q[o+3]*e*.5,z+q[o+2]*e*.5)),far=h+.15+Math.min(1.4,drop*.8),X=q[o]-q[o+3]*e*far,Z=q[o+1]+q[o+2]*e*far;return [[x,q[o+i],z],[X,Math.min(q[o+i],gnd(X,Z)-.12),Z,.75]]},[a,b]=out(A),[c,d]=out(B);upward(s,a,c,d,b,steps?SLAB.map(v=>v*.8):BANK,.4)}}
 return [mesh(ground,earth,false,false,REACH),mesh(rock,stone,false,false,REACH),mesh(road,tar,false,false,REACH)].filter(Boolean)}
const made=new Map,waiting=ways.map((_,e)=>e)
const off=(b,x,z)=>hypot(Math.max(0,b[0]-x,x-b[2]),Math.max(0,b[1]-z,z-b[3])),far=(c,x,z)=>{let i=Math.floor((c+2048)/4096),j=c-i*4096;return off([i*CELL,j*CELL,(i+1)*CELL,(j+1)*CELL],x,z)}
let stood=[1e9,1e9]
function follow(x,z){ // one a frame, or all of them after a jump across the map
 let jump=hypot(x-stood[0],z-stood[1])>150;stood=[x,z]
 for(let i=0;i<waiting.length;i++)if(off(ways[waiting[i]].box,x,z)<LAY){let e=waiting.splice(i--,1)[0];lay(ways[e],e);if(!jump)return}
 for(let [c,l] of made)if(far(c,x,z)>BACK){for(let o of l){S.remove(o);o.geometry.dispose()}made.delete(c)}
 for(;;){
  let best=REACH,next=null
  for(let i=at(x-REACH);i<=at(x+REACH);i++)for(let j=at(z-REACH);j<=at(z+REACH);j++){let c=cellKey(i,j);if(made.has(c)||!squares.has(c))continue;let d=far(c,x,z);if(d<best){best=d;next=c}}
  if(next===null)return
  made.set(next,make(next));if(!jump)return}}
let distance=CITY.distance;CITY.distance=(x,z)=>{follow(x,z);distance(x,z)}
CITY.paths={ways,state:()=>({laid:ways.length-waiting.length,of:ways.length,squares:made.size})}
// Fast travel to places on these paths, on foot like that to Table Mountain, with the car at the kerb nearest to the last two numbers
const STARTS={sandybay:[-4320.5,12142.8,1.15,[-4209,12157]]},start=CITY.table.start
CITY.table.start=id=>{let s=STARTS[id];return s?{x:s[0],z:s[1],yaw:s[2],car:s[3]}:start(id)}
}
