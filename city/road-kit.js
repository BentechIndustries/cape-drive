'use strict'
// Roads that are wider than the map has them, and not equally wide from end to end or on both sides of their line. A
// street file hands over what was measured along its street, and this lays the tar and the pavements, moves the kerbs, the
// lamps and the signs, paints the lines, parks the cars and gives the traffic its lanes. city/kloof.js is the first with it.
//
// Places are [s, d]: metres along the street from its first point in the map, and metres to the right of its line, below
// zero on the left. The street comes from CITY.fronts.survey(). Its lists, all by s:
//  kerbs: [from, left, right], how far the kerbs are from the line. A change starts TURN metres before and ends as many after.
//  lanes: [from, width, shift], the road as the traffic has it, with its middle so far to the right of the line.
//  walks: [side, from, to, edge, layer], what lies between the kerb and `edge` metres from the line; layer is the
//         number of a surface in GROUND in index.html. Where nothing is listed there is a pavement of WIDE metres.
//  tar:   [from, to, layer], where the road is paved with something else
//  isles: [s0, s1, d0, d1, layer], kerbed islands in the road
//  bays:  [side, from, to, share, ahead], parking bays along the kerb, and how many of them are taken; ahead: 1 on the
//         left of a one-way street, where the cars face the way the street runs
//  yards: [s0, s1, d0, d1, layer], paved ground beside the pavement
//  paint: [kind, s0, s1, d0, d1, yellow], see PAINT_ below. d can differ at the two ends
// For a road that is narrower than the map has it, and one out of town:
//  mouths: [side, from, to], where side streets and drives come in. Everywhere else the ground beside the kerb takes the
//         place of the map's road. Without this list the road is never made narrower.
//  ease:  half the length of a change in `kerbs`, if not TURN. Half the distance between its rows gives a smooth line.
//  rough: [side, from, to, edge, layer], what lies beyond the pavement, or beyond the kerb where there is none
//  keepWalls: true leaves the garden walls of the map where they are clear of the pavement
{
const TURN=3,WIDE=2.4,ROAD=0,BRICK=2,BAY=5.6
const clamp1=t=>Math.max(0,Math.min(1,t))
const ramp=(list,k,s,by=TURN)=>{let v=list[0][k];for(let q of list)v+=(q[k]-v)*clamp1((s-q[0]+by)/2/by);return v}
const near=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1],boxOf=p=>[0,1,2,3].map(k=>Math[k<2?'min':'max'](...p.map(q=>q[k%2])))
// the sides of an outline without hollows, each as a function that is above zero on its inner side
const sides=p=>{let m=[0,1].map(k=>p.reduce((n,q)=>n+q[k],0)/p.length);return p.map((q,i)=>{let r=p[(i+1)%p.length],l=Math.hypot(r[0]-q[0],r[1]-q[1])||1,f=(x,z)=>((r[0]-q[0])*(z-q[1])-(r[1]-q[1])*(x-q[0]))/l;return f(...m)<0?(x,z)=>-f(x,z):f})}
const shape=(p,layer,road)=>({p,layer,road,box:boxOf(p),lines:sides(p)})
const {slice,fan,size}=CITY.fronts
// Cuts the shapes out of the surfaces of a square and lays each piece in the layer of its shape. from: may this surface be
// cut for this shape?
function carve(data,shapes,from){
 let laid={}
 data.ground.forEach((layer,k)=>{
  let [v,index]=layer||[[],[]],keep=[],rest=[]
  for(let i=0;i<index.length;i+=3){
   let t=[0,1,2].map(n=>[v[2*index[i+n]]/10,v[2*index[i+n]+1]/10]),box=boxOf(t),left=[t],hit=false
   for(let q of shapes)if(q.layer!==k&&near(box,q.box)&&from(k,q))left=left.flatMap(p=>{
    let outer=[],inner=p;for(let f of q.lines){outer.push(slice(inner,(x,z)=>-f(x,z)));inner=slice(inner,f);if(inner.length<3||size(inner)<.004)return [p]}
    hit=true;(laid[q.layer]??=[]).push(inner);return outer.filter(o=>o.length>2&&size(o)>.004)})
   if(hit)rest.push(...left);else keep.push(index[i],index[i+1],index[i+2])}
  if(keep.length<index.length)data.ground[k]=fan(v,keep,rest)})
 for(let k in laid)data.ground[k]=fan(data.ground[k]?.[0]||[],data.ground[k]?.[1]||[],laid[k])
 for(let k=0;k<data.ground.length;k++)data.ground[k]??=[[],[]]} // a square needs a list for every surface up to its last

CITY.road=st=>{
 const P=st.row[2],at=[0];for(let i=1;i<P.length;i++)at.push(at[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]))
 // straight across the street at each corner of its line, a little longer where it bends
 const across=P.map((p,i)=>{let n=[[i-1,i],[i,i+1]].filter(([a,b])=>P[a]&&P[b]).map(([a,b])=>{let l=at[b]-at[a];return [-(P[b][1]-P[a][1])/l,(P[b][0]-P[a][0])/l]}),[a,b=a]=n,k=1+a[0]*b[0]+a[1]*b[1];return [(a[0]+b[0])/k,(a[1]+b[1])/k]})
 const place=st.place=(s,d)=>{let i=at.findIndex(v=>Math.abs(v-s)<.02);return i<0?st.spot(s,d):[P[i][0]+d*across[i][0],P[i][1]+d*across[i][1]]}
 const turn=st.ease||TURN,shut=(side,s)=>!!st.mouths&&!st.mouths.some(m=>m[0]===side&&s>m[1]&&s<m[2])
 st.kerb=(s,d)=>ramp(st.kerbs,d<0?1:2,s,turn)
 st.turn=(s,d=0)=>{let [a,b]=place(s-1.5,d),[u,v]=place(s+1.5,d);return Math.atan2(u-a,v-b)} // which way the street runs there
 const {from,to}=st,walk=(side,s)=>st.walks.find(w=>w[0]===side&&s>=w[1]&&s<w[2])
 // the street in slabs that end wherever something changes
 const cuts=[from,to,...at,...st.kerbs.flatMap(q=>[q[0]-turn,q[0]+turn]),...[...st.walks,...st.rough||[],...st.mouths||[]].flatMap(w=>[w[1],w[2]]),...(st.tar||[]).flatMap(w=>[w[0],w[1]])].filter(s=>s>=from&&s<=to).sort((a,b)=>a-b)
  .filter((s,i,l)=>at.includes(s)||s===from||s===to||!at.some(v=>Math.abs(v-s)<.9)&&!(i&&s-l[i-1]<.3))
 const slabs=[];cuts.forEach((a,i)=>{let b=cuts[i+1];if(b===undefined||b-a<.05)return
  let m=(a+b)/2,tar=(st.tar||[]).find(q=>m>q[0]&&m<q[1])?.[2]??ROAD,k=(s,e)=>e*st.kerb(s,e);slabs.push(shape([place(a,k(a,-1)),place(a,k(a,1)),place(b,k(b,1)),place(b,k(b,-1))],tar,true))
  for(let e of [-1,1]){let w=walk(e,m),edge=w?w[3]:WIDE+Math.max(st.kerb(a,e),st.kerb(b,e));if(edge>Math.max(st.kerb(a,e),st.kerb(b,e))+.05)slabs.push(shape([place(a,k(a,e)),place(a,e*edge),place(b,e*edge),place(b,k(b,e))],w?w[4]:BRICK,shut(e,m)))
   let r=(st.rough||[]).find(r=>r[0]===e&&m>=r[1]&&m<r[2]),n=Math.max(edge,st.kerb(a,e),st.kerb(b,e));if(r&&r[3]>n+.05)slabs.push(shape([place(a,e*Math.max(edge,k(a,e)*e)),place(a,e*r[3]),place(b,e*r[3]),place(b,e*Math.max(edge,k(b,e)*e))],r[4],shut(e,m)))}})
 for(let [a,b,c,d,layer] of st.yards||[])slabs.push(shape([place(a,c),place(a,d),place(b,d),place(b,c)],layer))
 // inside a tight bend the ends of a slab can cross. Such a one is left out, for its sides would not close round anything
 slabs.splice(0,slabs.length,...slabs.filter(q=>q.lines.every(f=>q.p.every(v=>f(...v)>-.02))))
 const roads=new Set([ROAD,...(st.tar||[]).map(q=>q[2])])
 // moves what stands beside the road out to the real kerb
 const out=(s,d,lamp)=>{let a=Math.abs(d),k=st.kerb(s,d),w=st.was,far=Math.max(k+1.6,w+3.6);return a>=far||a<w-.3?d:Math.sign(d)*(lamp&&a<w+1.6?k+.35:a<w?k+a-w:k+(a-w)*(far-k)/(far-w))}
 const move=(x,z,lamp)=>{if(!st.near(x,z))return [x,z];let [s,d]=st.along(x,z);if(s<=from||s>=to)return [x,z];let o=out(s,d,lamp);return o===d?[x,z]:place(s,o)} // what stays keeps its place to the letter: off a corner of the line, place() would not find it again
 st.lay=(data,i,j)=>{
  let sq=[i*500,j*500,i*500+500,j*500+500],own=(x,z)=>x>=sq[0]&&x<sq[2]&&z>=sq[1]&&z<sq[3]
  carve(data,slabs.filter(q=>near(q.box,sq)),(k,q)=>k!==ROAD||q.road) // the mouths of side streets stay
  let isles=(st.isles||[]).map(([a,b,c,d,layer=BRICK])=>shape([place(a,c),place(a,d),place(b,d),place(b,c)],layer));carve(data,isles.filter(q=>near(q.box,sq)),k=>roads.has(k))
  data.curbs=(data.curbs||[]).map(c=>c.flatMap((p,n)=>{ // a corner in the kerb wherever its distance changes
   let q=c[n-1],more=[];if(q&&st.near(...p)&&st.near(...q)){let [s0,d0]=st.along(...q),[s1,d1]=st.along(...p);if(Math.abs(d0)<4.2&&Math.abs(d1)<4.2&&d0*d1>0){more=cuts.filter(s=>s>Math.min(s0,s1)+.1&&s<Math.max(s0,s1)-.1).map(s=>place(s,d0));if(s1<s0)more.reverse()}}
   return [...more,p]}).map(p=>move(...p)))
  for(let q of isles){let m=q.p.reduce((n,p)=>[n[0]+p[0]/4,n[1]+p[1]/4],[0,0]);if(own(...m))data.curbs.push([...q.p,q.p[0]])}
  for(let kind of ['lamps','signs','signals','things'])for(let r of data[kind]||[])[r[0],r[1]]=move(r[0],r[1],kind==='lamps')
  // the lines and the parked cars of the map give way, and so do its garden walls along the pavement and trees in the road
  let over=([x,z])=>{if(!st.near(x,z))return false;let [s,d]=st.along(x,z);return s>from&&s<to&&Math.abs(d)<st.was+.3&&shut(Math.sign(d),s)} // where the map's wider road was
  let on=(x,z,m=0)=>{if(!st.near(x,z))return false;let [s,d]=st.along(x,z);return s>from&&s<to&&Math.abs(d)<st.kerb(s,d)+m}
  data.marks=(data.marks||[]).filter(q=>!on(q[0],q[1],.5)&&!(st.mouths&&over(q)));data.cars=(data.cars||[]).filter(q=>!on(q[0],q[1],.3));if(data.trees)data.trees=data.trees.filter(q=>!on(q[0],q[1],.6))
  // a garden wall that loses its front loses its sides too: the last number is the same for all pieces round one house
  if(data.walls){let beside=([x,z,r],far)=>{if(!st.near(x,z))return false;let [s,d]=st.along(x,z);if(st.keepWalls&&Math.abs(d)>(walk(Math.sign(d),s)?.[3]??st.kerb(s,d))+.2)return false;return s>=from&&s<=to&&Math.abs(d)<far&&(far>9||Math.abs(Math.sin(r-st.turn(s)))<.5)},fronts=new Set(data.walls.filter(w=>beside(w,9)).map(w=>w[4]));data.walls=data.walls.filter(w=>!(beside(w,9)||fronts.has(w[4])&&beside(w,45)))}
  let line=(s,d,r,l,w,c=0)=>{let [x,z]=place(s,d);if(own(x,z))data.marks.push([x,z,st.turn(s)+r,l,w,c,1])} // the 1 says that a line was drawn by hand, see city/lanes.js
  for(let [kind,...v] of st.paint||[])PAINT_[kind](line,...v)
  for(let [side,a,b,share=.88,ahead] of st.bays||[]){
   let n=Math.max(1,Math.round((b-a)/BAY)),L=(b-a)/n,inner=s=>side*(st.kerb(s,side)-2.15)
   for(let i=0;i<=n;i++){let s=a+i*L;line(s,inner(s)+side*.55,Math.PI/2,1.1,.1);line(s,inner(s),0,.7,.1)}
   for(let i=0;i<n;i++){let s=a+(i+.5)*L,d=side*(st.kerb(s,side)-1.05),[x,z]=place(s,d);if(own(x,z)&&hash(s*3.7,side+a)<share){let r=st.turn(s,d);data.cars.push([x,z,side>0||ahead?r:r+Math.PI])}}}}
 // The row of the street in the map: cut wherever the traffic gets another width, along the middle of its lanes. The side
 // streets that end on the old line end on the new one.
 for(let area of CITY.areas){let k=area.R.indexOf(st.row);if(k<0)continue
  let [name,,,...more]=st.row,round=q=>q.map(v=>Math.round(v*10)/10),mid=s=>round(place(s,ramp(st.lanes,2,s,9))),stops=[...at,...st.lanes.flatMap(q=>[q[0]-9,q[0],q[0]+9]).filter(s=>s>1&&s<at.at(-1)-1)]
  for(let a of CITY.areas)for(let r of a.R)if(r!==st.row)for(let e of [0,r[2].length-1]){
   let q=r[2][e];if(!st.near(...q))continue;let [s,d]=st.along(...q);if(Math.abs(d)>.3)continue
   let v=stops.find(v=>Math.abs(v-s)<.8);if(v===undefined)stops.push(v=s);r[2]=[...r[2]];r[2][e]=mid(v)}
  stops=[...new Set(stops)].sort((a,b)=>a-b).filter((s,i,l)=>!i||s-l[i-1]>.8||at.includes(s))
  let wide=st.lanes.filter((q,i,l)=>q[1]!==l[i-1]?.[1]),rows=wide.map(([a,w],i)=>{let b=wide[i+1]?.[0]??at.at(-1);return [name,w,stops.filter(s=>s>=(i?a:0)&&s<=b).map(mid),...more]})
  area.R.splice(k,1,rows[0]);area.R.push(...rows.slice(1));CITY.fronts.count();break}}

const PAINT_={
 line(put,s0,s1,d0,d1=d0,c){let n=Math.max(1,Math.ceil((s1-s0)/7));for(let i=0;i<n;i++){let l=(s1-s0)/n,s=s0+(i+.5)*l;put(s,d0+(d1-d0)*(i+.5)/n,Math.atan2(-(d1-d0),s1-s0),l+.02,.12,c)}},
 dashes(put,s0,s1,d0,d1=d0,c){for(let s=s0+1.5;s<s1-1.4;s+=9)put(s,d0+(d1-d0)*(s-s0)/(s1-s0),0,3,.12,c)},
 // the line before a crossing, where nobody may overtake
 zigzag(put,s0,s1,d,_,c){for(let s=s0,i=0;s+2<=s1;s+=2,i++)put(s+1,d,i%2?.24:-.24,2.1,.12,c)},
 // slanted stripes between two lines: d0 and d1 are the two edges
 hatch(put,s0,s1,d0,d1,c=1){for(let s=s0+.8;s<s1-.5;s+=1.9)put(s,(d0+d1)/2,-.9*Math.sign(d1-d0),Math.abs(d1-d0)/Math.sin(.9),.3,c)},
 zebra(put,s0,s1,d0,d1){for(let d=d0+.4;d<d1-.2;d+=1.1)put((s0+s1)/2,d,0,s1-s0,.55)},
 stop(put,s,_,d0,d1,c,wide=.3){put(s,(d0+d1)/2,Math.PI/2,Math.abs(d1-d0),wide,c)},
 // one of the two thin lines between which people cross at the lights
 across(put,s,_,d0,d1){put(s,(d0+d1)/2,Math.PI/2,Math.abs(d1-d0),.14)},
 // an arrow in a lane: from its tail to its point, along d0; d1 is 1 for cars that drive away from the start of the street,
 // turn is -1, 0 or 1 for a point to the left, ahead or to the right of who drives there
 arrow(put,s0,s1,d0,d1,c,turn=0){let p=d1>0?s1:s0,e=d1>0?1:-1;put((s0+s1)/2,d0,0,Math.abs(s1-s0),.14,c)
  if(!turn)for(let k of [-1,1])put(p-e*.42,d0+k*.2,-e*k*.45,1,.16,c);else{let o=d0+e*turn*.55;put(p,(d0+o)/2,Math.PI/2,.7,.14,c);for(let k of [-1,1])put(p+k*.2,o-e*turn*.05,Math.PI/2+k*e*turn*.8,.75,.14,c)}},
 box(put,s0,s1,d0,d1){for(let d of [d0,d1])put((s0+s1)/2,d,0,s1-s0,.12,1);for(let s of [s0,s1])put(s,(d0+d1)/2,Math.PI/2,Math.abs(d1-d0),.12,1)
  let l=Math.hypot(s1-s0,d1-d0),a=Math.atan2(d1-d0,s1-s0);for(let e of [-1,1])put((s0+s1)/2,(d0+d1)/2,e*a,l,.12,1)}}
}
