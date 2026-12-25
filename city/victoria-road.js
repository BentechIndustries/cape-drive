'use strict';
// Victoria Road under the Twelve Apostles, from Bakoven to Suikerbossie: how wide it is, its lines, and what stands along it.
// Read by eye off Street View (September 2026) and aerial pictures, which were looked at only. Its line comes from OpenStreetMap.
// Everything is measured along the road in metres from Bakoven, and across it from the middle: minus is the side of the
// mountain, on the left going south, plus is the side of the sea. city/atlantic.js draws what stands beside the tar.
(()=>{
// ---------------------------------------------------------------- the tar. tools/victoria_road.py reads these three tables
// Where the middle of the real road lies beside the mapped line, because a third lane was added on one side: [metres along, aside]
const SHIFT=[[0,0],[4660,0.4],[4725,2.4],[4920,2.4],[5040,2.2],[5110,0],[8000,0]]
// how far the tar reaches on the side of the mountain and of the sea, changing evenly from row to row
const WIDE=[[389,5,5],[430,5.8,5.8],[4660,5.8,5.8],[4725,7.5,5.4],[5040,7.5,5.4],[5110,5.8,5.8],[6170,5.8,5.8],[6218,5,5],[6844,5,5],[6880,5.8,5.8],[7360,5.8,5.8],[7404,5,5]]
// lay-bys of gravel on the side of the sea: from, to, how far out, how long they take to widen
const LAYBYS=[[4668,4744,15,22]]

// ---------------------------------------------------------------- the line of the road
const AREAS=['bakoven','victoria','llandudno'],STEP=2,CELL=40
let path=[];{
 let rows=CITY.areas.filter(a=>AREAS.includes(a.name)).flatMap(a=>a.R.filter(r=>r[0]==='Victoria Road')),end=[-1039.3,5345],row
 while(row=rows.find(r=>Math.hypot(r[2][0][0]-end[0],r[2][0][1]-end[1])<1.6)){rows.splice(rows.indexOf(row),1);path.push(...row[2].slice(path.length?1:0));end=row[2].at(-1)}}
// points STEP metres apart, and the way to the sea at each
const X=[],Z=[],U=[],V=[];{
 let run=0,want=0
 for(let i=1;i<path.length;i++){let [a,b]=path[i-1],[u,v]=path[i],l=Math.hypot(u-a,v-b);for(;want<=run+l;want+=STEP){let t=(want-run)/l;X.push(a+(u-a)*t);Z.push(b+(v-b)*t)}run+=l}
 for(let k=0;k<2;k++)for(let a of [X,Z]){let was=a.slice();for(let i=2;i<a.length-2;i++)a[i]=(was[i-2]+4*was[i-1]+6*was[i]+4*was[i+1]+was[i+2])/16}
 for(let i=0;i<X.length;i++){let a=Math.max(0,i-2),b=Math.min(X.length-1,i+2),x=X[b]-X[a],z=Z[b]-Z[a],l=Math.hypot(x,z);U.push(-z/l);V.push(x/l)}}
const LONG=(X.length-1)*STEP
const between=(list,s)=>{let q=Math.max(0,Math.min(X.length-1.001,s/STEP)),i=Math.floor(q);return list[i]+(list[i+1]-list[i])*(q-i)}
// the place at s along and o across, and the way to the sea there
const at=(s,o=0)=>{let u=between(U,s),v=between(V,s);return [between(X,s)+u*o,between(Z,s)+v*o,u,v]}
const heading=s=>Math.atan2(between(V,s),-between(U,s)) // of someone who drives south, as in paintLine()
const cells=new Map;for(let i=0;i<X.length;i++)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){let k=(Math.floor(X[i]/CELL)+a)*4096+Math.floor(Z[i]/CELL)+b,l=cells.get(k);if(!l)cells.set(k,[i,i]);else{l[0]=Math.min(l[0],i);l[1]=Math.max(l[1],i)}}
// [along, across] of a place, or null further than some 40 m off
function near(x,z){
 let l=cells.get(Math.floor(x/CELL)*4096+Math.floor(z/CELL));if(!l)return null
 let best=1e9,n=0;for(let i=l[0];i<=l[1];i++){let d=(X[i]-x)**2+(Z[i]-z)**2;if(d<best){best=d;n=i}}
 let u=U[n],v=V[n],a=x-X[n],b=z-Z[n],o=a*u+b*v,t=a*v-b*u // t: how far on along the road
 return [n*STEP+t,o]}
// a value that changes evenly from row to row of a table [metres along, value...]
const ramp=(rows,s,k=1)=>{if(s<=rows[0][0])return rows[0][k];for(let i=1;i<rows.length;i++)if(s<rows[i][0]){let a=rows[i-1],b=rows[i];return a[k]+(b[k]-a[k])*(s-a[0])/(b[0]-a[0])}return rows.at(-1)[k]}
// where this file draws the road. Bakoven, the junction at Llandudno and the last metres are built like other streets
const MINE=[[392,6170],[6880,7360]],mine=s=>MINE.some(([a,b])=>s>a&&s<b)

// The ground was levelled for a narrower road. Without this the outer edge of the tar and the barrier would dip into the
// slope between two points of the grid.
CITY.levels.push((land,W)=>{
 let {x:X0,z:Z0}=CITY.grid,C=14,ground=(x,z)=>{let u=(x-X0)/C,v=(z-Z0)/C,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,k=j*W+i;return (land[k]*(1-f)+land[k+1]*f)*(1-g)+(land[k+W]*(1-f)+land[k+W+1]*f)*g}
 let way=[],soft=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};for(let s=0;s<=LONG;s+=4){let y=0;for(let k=-3;k<4;k++)y+=ground(...at(Math.max(0,Math.min(LONG,s+k*4))));way.push(y/7)}
 let done=new Map
 for(let s=0;s<=LONG;s+=4)for(let o=-28;o<=28;o+=4){let [x,z]=at(s,o),i=Math.round((x-X0)/C),j=Math.round((z-Z0)/C),k=j*W+i;if(done.has(k))continue
  let n=near(X0+i*C,Z0+j*C);if(!n||!mine(n[0])){done.set(k,null);continue}
  let side=n[1]<0?1:2,over=Math.abs(n[1])-ramp(WIDE,n[0],side),q=Math.max(0,Math.min(way.length-1.001,n[0]/4)),f=Math.floor(q),y=way[f]+(way[f+1]-way[f])*(q-f)-(side===2?Math.max(0,over-2)*.3:0)
  let here=MINE.reduce((t,[a,b])=>Math.max(t,Math.min(soft(a,a+25,n[0]),soft(b,b-25,n[0]))),0)
  done.set(k,mixed(land[k],y,(1-soft(4,11,over))*here))}
 for(let [k,y] of done)if(y!==null)land[k]=y})
const mixed=(a,b,t)=>a+(b-a)*t

// ---------------------------------------------------------------- lines
// d: dashes, 3 m every 9 m. A line beside them forbids overtaking for that side: m the mountain's, s the sea's, b both.
const LINES=[[392,'d'],[820,'s'],[1060,'d'],[1240,'m'],[1420,'b'],[1660,'m'],[1860,'d'],[2140,'b'],[2560,'b'],[2820,'d'],[3000,'b'],[3180,'d'],[3420,'m'],[3640,'b'],[3834,''],[3853,'b'],[4030,'s'],[4262,'d'],[4345,'m'],[4440,'b'],[4860,'m'],[5040,'d'],[5400,'b'],[5620,'d'],[5840,'b'],[6880,'b'],[7100,'m']]
const kindAt=s=>{let k='';for(let [a,b] of LINES)if(s>=a)k=b;return k}
const THIRD=[[4735,5040]] // two lanes on the mountain's side
const EDGE={mountain:[[0,3.7],[4660,3.7],[4725,6.75],[5040,6.75],[5110,3.7],[8000,3.7]],sea:[[0,3.7],[8000,3.7]]}
const WHITE_=0,YELLOW_=1,marks=new Map
const mouths=[] // of side streets: metres along, side, half as wide as the mouth
{
 for(let a of CITY.areas)if(AREAS.includes(a.name))for(let [name,w,p] of a.R)if(name!=='Victoria Road')for(let [q,o] of [[p[0],p[1]],[p.at(-1),p.at(-2)]]){let n=near(...q),m=near(...o);if(n&&Math.abs(n[1])<2&&mine(n[0]))mouths.push([n[0],Math.sign(m?m[1]:1),w/2+4])}
 let put=(s,o,l,w,c)=>{ // a piece of a line round s; o: how far across, a number or a table of its own
  let of=typeof o==='number'?()=>o:q=>c===YELLOW_&&o===EDGE.mountain?-ramp(o,q):ramp(o,q),[x,z]=at(s,of(s)),[a,b]=at(s-l/2,of(s-l/2)),[u,v]=at(s+l/2,of(s+l/2)),k=Math.floor(x/500)+'_'+Math.floor(z/500)
  if(!marks.has(k))marks.set(k,[]);marks.get(k).push([(a+u)/2,(b+v)/2,Math.atan2(u-a,v-b),Math.hypot(u-a,v-b)+.02,w,c])}
 let open=(s,side)=>mouths.some(m=>m[1]===side&&Math.abs(s-m[0])<m[2]),crossed=s=>mouths.some(m=>Math.abs(s-m[0])<m[2]-1)
 for(let [a,b] of MINE)for(let s=a+2;s<b;s+=4){
  if(!open(s,-1))put(s,EDGE.mountain,4,.13,YELLOW_);if(!open(s,1))put(s,EDGE.sea,4,.13,YELLOW_)
  let k=kindAt(s);if(!crossed(s)){if(k==='m'||k==='b')put(s,-.2,4,.1,WHITE_);if(k==='s'||k==='b')put(s,.2,4,.1,WHITE_)}}
 for(let [a,b] of MINE)for(let s=a+1.5;s<b;s+=9){if(kindAt(s)&&!crossed(s))for(let k of [-.75,.75])put(s+k,0,1.5,.1,WHITE_)
  if(THIRD.some(([c,d])=>s>c&&s<d))for(let k of [-.75,.75])put(s+k,-3.5,1.5,.1,WHITE_)}
}
// The squares bring lines from tools/city.py that follow the corners of the map. These take their place.
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(!AREAS.includes(area))return
 let old=([x,z,r,l,w])=>{if(l!==4.05&&!(l===3&&w===.11))return false;let n=near(x,z);return n&&mine(n[0])&&Math.abs(n[1])<8&&Math.abs(Math.sin(r-heading(n[0])))<.3}
 data.marks=(data.marks||[]).filter(m=>!old(m))
 if(area==='victoria')data.marks.push(...marks.get(i+'_'+j)||[])})

CITY.victoriaRoad={at,near,heading,ramp,mine,parts:MINE,mouths,long:LONG,wide:WIDE,laybys:LAYBYS}
})()
