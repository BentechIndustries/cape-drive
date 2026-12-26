'use strict'
// Lane lines, centre lines and edge lines, for the whole map. They are worked out from the street tables and not from the
// paint in the squares' files: those come one street at a time, rounded to 10 cm, so solid lines jumped sideways at every
// joint, and where a road splits into two halves each half painted all its lanes across the other's. Here the pieces of a
// street that go on into each other are one line, and streets know who lies beside them.
//
//   CITY.lanes.tile(area, i, j, data)   puts new lines into data.marks, in place of those in the file
//   CITY.lanes.clear(data, i, j)        once everything else is on the road: cuts the lines at crossings, stop lines and islands
//   CITY.lanes.tar(line, data, i, j)     does a line across the road lie on the tar of this square?
//   CITY.lanes.core(paint, painted)     calls paint(x, z, r, length, width, colour) for Sea Point and Green Point, where
//                                       painted lists the crossings and stop lines that are there
//
// The rules:
// * A two-way street of 10 m or more has a solid white line down the middle (no overtaking), a smaller one that has a line
//   in its file gets dashes of 3 m every 9 m. Streets of homes have none.
// * One-way streets of 10 m have lanes, with dashes of 1.5 m every 4.5 m. The lanes are counted from the outer kerb.
// * Where the two halves of a road lie so close that their tar is one, a solid line runs between them, on from the middle of
//   the two-way street they come from. A lane line starts only where there is room for a whole lane beside it. That is how
//   lanes open and close: next to the middle line, with all the others running on.
// * Where one street runs into another at a slant, only the bigger one keeps its lines on the tar they share.
// * Lines stop at crossings, but not for lanes and drives under 5 m, and never run through a zebra or a stop line.
// * And they stay on the tar. Some islands between two halves, and some roads that are narrower than their table says, only show in the ground.
{
const {min,max,abs,sin,cos,hypot,round,floor,ceil,atan2,sign,PI}=Math
const LEAST=5,WIDE=10 // the narrowest street that breaks a line, and the narrowest main road
const LEASTLANE=2.9 // a one-way street gets as many lanes as fit in it with this width
const LANE=2.6,TIGHT=2.1 // a lane line starts with this much room to the middle line, and ends when there is less than TIGHT
const SOLID=.11,PIECE=4.5
const BAY=2.25 // the parking bays that index.html marks out along the streets of 10 m in Sea Point and Green Point
const UNBROKEN=['Rhodes Avenue'] // narrower streets with a solid line down the middle, as in SOLID of tools/city.py
const GAP=4 // two halves this far apart may still have one surface: the map leaves out narrow islands. The kerbs tell, see tile()
const turn=(a,b)=>atan2(sin(b-a),cos(b-a)),head=(a,b)=>atan2(b[0]-a[0],b[1]-a[1])
let rows=null,chains=null,squares=null // squares: the areas that have a file for a square
const byArea=new Map()

// ---------------------------------------------------------------- the streets, joined up
function network(){
 rows=[];chains=[];squares=new Map(CITY.areas.map(a=>[a.name,new Set(a.tiles.map(q=>q.join()))]))
 let add=(no,name,w,p,way,area)=>{ // no: the number that the pieces of the street have in roadCells
  let q=[p[0]];for(let c of p.slice(1))if(hypot(c[0]-q.at(-1)[0],c[1]-q.at(-1)[1])>.05)q.push(c)
  let o={id:rows.length,no,name,w,p:way<0?q.reverse():q.length<p.length?q:p,way:abs(way),area,chain:null};rows.push(o);return o}
 R.forEach(([name,w,p],i)=>{if(w<LEAST)return;let k=p.length>>1;add(i,name,w,p,oneWayAt((p[k-1][0]+p[k][0])/2,(p[k-1][1]+p[k][1])/2,head(p[k-1],p[k])),'core')})
 for(let a of CITY.areas)byArea.set(a.name,a.R.map(([name,w,p,way],i)=>w<LEAST?null:add(1e5+a.firstStreet+i,name,w,p,way?1:0,a.name)))
 rows=rows.filter(o=>o.p.length>1)
 // which ends meet
 let ends=bucket(4)
 for(let o of rows)for(let e of [0,1]){let q=o.p.at(e?-1:0),b=o.p.at(e?-2:1);ends.add(q[0]-1,q[1]-1,q[0]+1,q[1]+1,{o,e,q,out:head(q,b)})}
 let meet=(o,e)=>{let q=o.p.at(e?-1:0);return ends.at(...q).filter(m=>m.o!==o&&hypot(m.q[0]-q[0],m.q[1]-q[1])<.8)}
 let best=(o,e)=>{let out=head(o.p.at(e?-1:0),o.p.at(e?-2:1)),pick=null,score=.75
  for(let m of meet(o,e)){if(m.o.w!==o.w||m.o.way!==o.way||m.o.way&&m.e===e)continue
   let s=PI-abs(turn(out,m.out))+(m.o.name===o.name?0:.2)+(m.o.area===o.area?0:.05);if(s<score){score=s;pick=m}}
  return pick}
 let next=new Map(),key=(o,e)=>2*o.id+e
 for(let o of rows)for(let e of [0,1]){let m=best(o,e);if(m&&best(m.o,m.e)?.o===o)next.set(key(o,e),m)}
 for(let o of rows){if(o.chain)continue
  let a=o,e=0,seen=new Set([o]);for(let m;(m=next.get(key(a,e)))&&!seen.has(m.o);){a=m.o;e=1-m.e;seen.add(a)} // back to where it begins
  let c={id:chains.length,w:o.w,way:o.way,p:[],s:[],rows:[],pairs:null,halves:null,forks:null,lines:null};chains.push(c)
  for(let m={o:a,e},was=new Set();m&&!was.has(m.o);m=next.get(key(m.o,1-m.e))){
   let q=m.e?[...m.o.p].reverse():m.o.p,from=c.s.at(-1)||0;was.add(m.o);m.o.chain=c
   for(let v of q){let l=c.p.at(-1),d=l?hypot(v[0]-l[0],v[1]-l[1]):0;if(l&&d<.85&&v===q[0])continue;c.p.push(v);c.s.push(l?c.s.at(-1)+d:0)}
   c.rows.push({o:m.o,from,to:c.s.at(-1)})}
  c.length=c.s.at(-1);c.rank=c.w*1e4+min(c.length,9e3)-c.id*1e-4;c.main=c.w===2*MAIN.half}
 // Who is near is looked up in roadCells, which has every piece of street for the whole game. Here each of them learns which chain it is
 // in, and between which two points: from i-1 to i, or -i if the chain runs the other way. A list of our own would take 5 MB.
 for(let c of chains)for(let i=1,n=0;i<c.p.length;i++){
  while(n<c.rows.length-1&&c.s[i]>c.rows[n].to+.01)n++
  let [a,b]=c.p[i-1],[u,v]=c.p[i],best=null,least=2
  for(let s of roadCells.at((a+u)/2,(b+v)/2))if(s.id===c.rows[n].o.no){
   let on=hypot(s.X-a,s.Z-b)+hypot(s.u-u,s.v-v),back=hypot(s.X-u,s.Z-v)+hypot(s.u-a,s.v-b),d=min(on,back);if(d<least){least=d;best=[s,on<=back?i:-i]}}
  if(best){best[0].chain=c;best[0].at=best[1]}}
 // The two halves of a road, where they come out of the same two-way street, belong together however steeply they part
 for(let o of rows)if(!o.way)for(let e of [0,1]){
  let on=head(o.p.at(e?-2:1),o.p.at(e?-1:0)),l=meet(o,e).filter(m=>m.o.way&&abs(turn(on,m.out))<.9),a=l.filter(m=>m.e===0),b=l.filter(m=>m.e===1)
  if(a.length===1&&b.length===1&&abs(turn(a[0].out,b[0].out))<1){(a[0].o.chain.pairs??=new Set).add(b[0].o.chain);(b[0].o.chain.pairs??=new Set).add(a[0].o.chain);for(let m of [a[0],b[0]]){(m.o.chain.forks??=[]).push(m.q);(o.chain.halves??=new Set).add(m.o.chain)}}}}
// the outline at a distance e to the left of the line, with mitred corners
function aside(c,e){
 let n=c.p.length;return c.p.map(([x,z],i)=>{
  let a=i?head(c.p[i-1],c.p[i]):null,b=i<n-1?head(c.p[i],c.p[i+1]):null;a??=b;b??=a
  let t=turn(a,b)/2,r=a+t,k=e/max(.6,cos(t));return [x+k*cos(r),z-k*sin(r)]})}
// a piece of street from roadCells the way its chain has it: from a, b with heading r for l metres, to point i
const piece=({chain:c,at,r})=>{let i=abs(at),[a,b]=c.p[i-1];return {a,b,r:at<0?r+PI:r,l:c.s[i]-c.s[i-1],i}}
function find(c,s){let a=0,b=c.s.length-1;while(b-a>1){let m=(a+b)>>1;c.s[m]<=s?a=m:b=m}return a}
const along=(c,q,s)=>{let i=find(c,s),l=c.s[i+1]-c.s[i]||1,t=(s-c.s[i])/l;return [q[i][0]+t*(q[i+1][0]-q[i][0]),q[i][1]+t*(q[i+1][1]-q[i][1])]}

// Neighbouring areas share some streets. Is this one there, in a square that its area has a file for?
function laid(c,s,x,z){let q=c.rows.find(q=>s<=q.to+.01)||c.rows.at(-1);return q.o.area==='core'||!!squares.get(q.o.area)?.has(floor(x/500)+','+floor(z/500))}

// ---------------------------------------------------------------- who lies beside and across a street, metre by metre
function look(c){
 let n=max(2,ceil(c.length)),step=c.length/n,at=[],cross=new Map()
 for(let k=0;k<=n;k++){
  let s=k*step,i=find(c,s),r=head(c.p[i],c.p[i+1]),[x,z]=along(c,c.p,s),S=sin(r),C=cos(r),near=new Map()
  for(let q of roadCells.at(x,z)){let o=q.chain;if(!o||o===c)continue
   let {a,b,r,l,i}=piece(q),t=(x-a)*sin(r)+(z-b)*cos(r),k=max(0,min(l,t)),X=a+k*sin(r)-x,Z=b+k*cos(r)-z,d=hypot(X,Z)
   if(!(d>=near.get(o)?.d))near.set(o,{o,d,v:X*C-Z*S,u:X*S+Z*C,r,end:i===1&&t<0||i===o.p.length-1&&t>l,on:o.s[i-1]+k})}
  let here={s,x,z,r,beside:[]}
  for(let q of near.values()){
   if(!laid(q.o,q.on,x,z))continue
   let slant=abs(sin(q.r-r)),half=c.pairs?.has(q.o)&&c.forks.some(f=>hypot(f[0]-x,f[1]-z)<45),own=c.halves?.has(q.o)||q.o.halves?.has(c)
   if(slant>.35&&!half&&!own){if(q.d<q.o.w/2+1){let l=cross.get(q.o);l||cross.set(q.o,l=[]);l.push([k,q])}continue}
   if(q.end&&abs(q.u)>.6||abs(q.u)>max(1,(half?12:3)*slant,c.way&&q.o.way&&cos(q.r-r)<0?abs(q.v)*.45:0)||abs(q.v)>=(c.w+q.o.w)/2+(c.way&&q.o.way&&cos(q.r-r)<0?GAP:0))continue
   here.beside.push({o:q.o,v:q.v,lean:cos(turn(r,q.r+(cos(q.r-r)<0?PI:0))/2),against:c.way&&q.o.way&&cos(q.r-r)<0})}
  at.push(here)}
 // the stretches without lines, for the crossings
 let open=new Array(n+1).fill(true),sides={1:[...open],[-1]:[...open]} // and for a middle line on the left and on the right, which a slip road from the other side doesn't break
 for(let [o,l] of cross)for(let i=0;i<l.length;){let j=i;while(j+1<l.length&&l[j+1][0]-l[j][0]<4)j++
  let a=l[i][0],b=l[j][0],close=l.slice(i,j+1).reduce((m,q)=>q[1].d<m[1].d?q:m)[1]
  let into=close.on<c.w/2+3||close.on>o.length-c.w/2-3 // the other street ends here
  let last=a*step<8||b*step>c.length-8,back=o.w>c.w||last||!into?4:.5;back=ceil(back/step)
  if(!(last&&into&&c.w>o.w)){let slip=o.way&&into&&l.slice(i,j+1).some(q=>abs(sin(q[1].r-at[q[0]].r))<.75),from=slip&&sign(l.slice(i,j+1).reduce((m,q)=>abs(q[1].v)>abs(m)?q[1].v:m,0)||1)
   for(let k=max(0,a-back);k<=min(n,b+back);k++){open[k]=false;for(let e of [1,-1])if(!slip||e===from)sides[e][k]=false}}
  i=j+1}
 return {n,step,at,open,sides}}

// is the spot e to the side of a street on the tar of one of the others?
const onTar=({x,z,r},e,others,edge)=>{x+=e*cos(r);z-=e*sin(r);return roadCells.at(x,z).some(q=>{let o=q.chain;if(!o)return false;let m=piece(q),S=sin(m.r),C=cos(m.r),X=x-m.a,Z=z-m.b,t=X*S+Z*C,k=max(0,min(m.l,t));return hypot(X-k*S,Z-k*C)<o.w/2+edge&&!(t<-.3&&m.i===1||t>m.l+.3&&m.i===o.p.length-1)&&others(o,m)})}

// ---------------------------------------------------------------- the lines of one street
function stretches(n,ok,least){let out=[];for(let k=0;k<=n;k++)if(ok(k)){let a=k;while(k<n&&ok(k+1))k++;if(k-a>=least)out.push([a,k])}return out}
function lay(c){
 let {n,step,at,open,sides}=look(c),out=c.lines=[] // [x, z, r, length, width, colour, kind, s]: kind 0 is there only if the file has it, 1 always, 2, 3, 5 and 6 are edges, 7, between two halves, if no kerb is in the way
 let put=(a,b,wid,col,kind,s,l=hypot(b[0]-a[0],b[1]-a[1]))=>{if(l>.02)out.push([(a[0]+b[0])/2,(a[1]+b[1])/2,head(a,b),l,wid,col,kind,s])}
 let solid=(q,a,b,wid,col,kind)=>{ // along an outline, from s to s, cut at its corners
  let stops=[a,...c.s.filter(s=>s>a+.05&&s<b-.05),b];for(let i=1;i<stops.length;i++){let l=stops[i]-stops[i-1],m=ceil(l/PIECE);for(let k=0;k<m;k++){let s=stops[i-1]+l*k/m,t=stops[i-1]+l*(k+1)/m;put(along(c,q,s),along(c,q,t),wid,col,kind,(s+t)/2)}}}
 let dashes=(e,ok,len,gap,kind)=>{let q=aside(c,e),half=len/2
  for(let [a,b] of stretches(n,ok,2*gap/step)){a*=step;b*=step;for(let s=ceil((a+half)/gap)*gap;s+half<=b;s+=gap)put(along(c,q,s-half),along(c,q,s+half),SOLID,0,kind,s,len)}}
 // a bigger street on the same tar keeps its lines, this one loses its own there
 let elsewhere=(q,s)=>abs(c.s[q.i]-q.l/2-s)>q.l/2+25 // a street that comes back to itself, as at a circle
 let family=o=>c.pairs?.has(o)||c.halves?.has(o)||o.halves?.has(c)
 let clear=(k,e)=>at[k].beside.every(q=>q.against||q.o.rank<c.rank||c.halves?.has(q.o)||abs(e-q.v)>q.o.w/2+.4)&&!onTar(at[k],e,(o,q)=>o===c?q.i<find(c,at[k].s)&&elsewhere(q,at[k].s):o.rank>c.rank&&!family(o)&&!at[k].beside.some(q=>q.o===o),.4)
 // the line between two halves that go opposite ways, to one side of this one's middle
 let outer=c.w/2,middle=k=>{let best=null;for(let q of at[k].beside)if(q.against&&(!best||abs(q.v)<abs(best.v)-.5||abs(q.v)<abs(best.v)+.5&&q.o.rank>best.o.rank))best=q
  // with another street in between that goes the same way, the line is that one's
  if(best&&at[k].beside.some(q=>!q.against&&q.o.way&&q.v*sign(best.v||-1)>-.3&&abs(q.v)<abs(best.v)&&(abs(q.v)>.3||q.o.rank>c.rank)))return null
  if(!best)return null
  let m=best.v/2+sign(best.v||-1)*(c.w-best.o.w)/4*min(1,abs(best.v)/3)
  // nor is it for a slip road to draw
  if(onTar(at[k],m,(o,q)=>o!==c&&o!==best.o&&o.way&&o.rank>(cos(q.r-at[k].r)>0?c:best.o).rank&&abs(sin(q.r-at[k].r))<.75,-.8))return null
  return {o:best.o,v:best.v,lean:best.lean,m}}
 let mids=at.map((_,k)=>middle(k))
 if(!c.way){if(c.w>=7){
  if(c.w>=WIDE||c.rows.some(({o})=>UNBROKEN.includes(o.name)))for(let [a,b] of stretches(n,k=>open[k]&&clear(k,0),6/step))solid(c.p,a*step,b*step,SOLID,0,c.w>=WIDE?1:0)
  else dashes(0,k=>open[k]&&clear(k,0),3,9,0)
  if(c.main)dashes(MAIN.along(...c.p[0])[0]<MAIN.along(...c.p.at(-1))[0]?3.3:-3.3,k=>open[k],1.5,4.5,1)}} // Main Road in Sea Point has two lanes on one side
 else{
  // how many lanes, and how wide: from the room there is along most of the street
  let left=mids.filter(q=>q&&q.v>.5).length>mids.filter(q=>q&&q.v<-.5).length?-1:1 // the outer kerb: on the left, unless the map has the halves the other way round
  let bay=c.w===WIDE&&c.rows.some(q=>q.o.area==='core')?BAY:0 // no lane where cars are parked
  let room=mids.map(q=>q?min(c.w,outer+abs(q.m))-bay:c.w-2*bay).sort((a,b)=>a-b)[(n+1)>>1]
  let count=c.w>=WIDE?max(1,floor(room/LEASTLANE)):c.rows[0].o.area==='core'&&c.w>=7.4?2:1,lane=(c.w>=WIDE?room:c.w)/count
  for(let i=1;i<count;i++){
   let e=left*(outer-bay-i*lane),far=k=>mids[k]&&sign(mids[k].v||-1)===-left?(left*e+min(outer,abs(mids[k].m)))*mids[k].lean:9,ok=new Array(n+1).fill(false)
   for(let [a,b] of stretches(n,k=>open[k]&&clear(k,e)&&far(k)>=TIGHT,12/step)){while(a<b&&far(a)<LANE)a++;while(b>a&&far(b)<LANE)b--;if((b-a)*step>=12)ok.fill(true,a,b+1)}
   dashes(e,k=>ok[k],1.5,4.5,1)}
  // the middle line, once for both halves
  let forked=k=>c.forks?.some(f=>hypot(f[0]-at[k].x,f[1]-at[k].z)<25)
  let mine=k=>{let q=mids[k];return q&&q.o.id>c.id&&sides[sign(q.v||-1)][k]&&(max(c.w,q.o.w)>=WIDE||c.forks||c.w===7.4)}
  for(let k=0;k<=n;k++){if(!mine(k))continue
   let from=k,line=[];for(;k<=n&&mine(k)&&(k===from||abs(mids[k].m-mids[k-1].m)<(forked(k)?2:.7*step+.1));k++){let {x,z,r}=at[k],m=mids[k].m;line.push([x+m*cos(r),z-m*sin(r)])}
   for(let e of [0,1]){let p=n=>line.at(e?-1-n:n);while(line.length>7&&abs(turn(head(p(0),p(2)),head(p(2),p(6))))>.2){if(e)line.pop();else{line.shift();from++}}} // no hook where a half turns away at its end
   k--;if((line.length-1)*step<(c.forks?5:12))continue
   if(islanded(c)&&abs(mids[from+(line.length>>1)].v)>6)continue // there is a paved island
   let size=line.length,smooth=line.map((_,i)=>{let w=min(5,i,size-1-i),x=0,z=0;for(let j=-w;j<=w;j++){x+=line[i+j][0];z+=line[i+j][1]}return [x/(2*w+1),z/(2*w+1)]})
   for(let f of c.forks||[])for(let e of [0,1]){ // on from the line of the street that forks
    let [x,z]=smooth.at(-e),d=hypot(f[0]-x,f[1]-z),m=round(d/step);if(d>8||m&&abs(turn(head(smooth.at(e?-4:3),[x,z]),head([x,z],f)))>.6)continue
    if(!m)smooth[e?size-1:0]=f
    else for(let i=1;i<=m;i++){let q=[x+(f[0]-x)*i/m,z+(f[1]-z)*i/m];if(e)smooth.push(q);else{smooth.unshift(q);from--}}
    size=smooth.length}
   let bend=[0];while(bend.at(-1)<size-1){let i=bend.at(-1),j=i+1 // as few pieces as keep within 2 cm of it
    while(j<size-1&&(j+1-i)*step<=PIECE){let a=smooth[i],b=smooth[j+1],h=head(a,b);if(!smooth.slice(i+1,j+1).every(p=>abs((p[0]-a[0])*cos(h)-(p[1]-a[1])*sin(h))<.02))break;j++}
    put(smooth[i],smooth[j],SOLID,0,7,min(c.length,max(0,(from+(i+j)/2)*step)));bend.push(j)}}}
 // yellow lines along the edges, where the file has them
 let edged=c.w===7.4&&c.rows[0].o.area==='core'?[1,.28]:0 // Beach Road and Helen Suzman Boulevard have both
 if(c.edged||edged)for(let e of [1,-1])for(let [k,d] of edged?[edged]:[[e>0?2:3,.7],[e>0?5:6,.35]]){let off=e*(c.w/2-d),q=aside(c,off)
  let ok=i=>open[i]&&!onTar(at[i],off,(o,q)=>o!==c||elsewhere(q,at[i].s),-.6)&&(!mids[i]||sign(mids[i].v||-1)!==e||abs(mids[i].v)>(c.w+mids[i].o.w)/2+GAP)
  for(let [a,b] of stretches(n,ok,6/step))solid(q,a*step,b*step,k===2||k===3?.12:.1,1,k)}
 return out}
const islanded=c=>c.rows.some(({o})=>o.name==='Somerset Road'||o.area==='core'&&o.name==='Main Road')

// ---------------------------------------------------------------- into the squares
// how far a point is from a street, and on which side
function beside(o,x,z){let best=[1e9,0,0];for(let i=1;i<o.p.length;i++){let [a,b]=o.p[i-1],[u,v]=o.p[i],l=hypot(u-a,v-b),r=atan2(u-a,v-b),t=max(0,min(l,(x-a)*sin(r)+(z-b)*cos(r))),X=x-a-t*sin(r),Z=z-b-t*cos(r),d=hypot(X,Z);if(d<best[0])best=[d,X*cos(r)-Z*sin(r),r]}return best}
const ours=m=>m[4]===.11&&m[5]===0||m[5]===1&&(m[4]===.12&&m[3]===4.05||m[4]===.1&&m[3]===1.15)
// A freeway that tools/city.py measured lane by lane keeps the lines of its file: `two` in the table of its area has its name. Its slip
// roads, which have none, belong to it
const freeways=new Map()
function measured(area){
 let set=freeways.get(area);if(set)return set
 let two=CITY.areas.find(a=>a.name===area)?.two,list=two&&byArea.get(area)?.filter(Boolean)||[];freeways.set(area,set=list.filter(o=>o.way&&two[o.name]))
 for(let s of set)for(let o of list)if(o.way&&!o.name&&!set.includes(o)&&[o.p[0],o.p.at(-1)].some(e=>s.p.some(q=>hypot(q[0]-e[0],q[1]-e[1])<1)))set.push(o)
 return set}
// paint across the road: zebras, the two lines of a crossing, stop lines
const across=m=>m[5]===0&&(m[4]===.3||m[4]===.32||m[4]===.12&&m[3]>2||m[4]>.4&&m[4]<.7)
// How much of a stop line lies on the left of the solid line down the middle, from where to where along it. Its rotation is the heading
// of those who stop and a quarter turn. null if it doesn't get to that line
function half(b,lines){
 let lo=-b[3]/2,hi=b[3]/2,S=sin(b[2]),C=cos(b[2])
 for(let l of lines){
  if(l[4]!==SOLID||l[5]||l[3]===1.5||l[3]===3||hypot(l[0]-b[0],l[1]-b[1])>(l[3]+b[3])/2+1)continue
  let s=sin(l[2]),c=cos(l[2]),q=S*c-C*s,dx=l[0]-b[0],dz=l[1]-b[1];if(abs(q)<.5)continue
  let t=(dx*c-dz*s)/q;if(abs((dx*C-dz*S)/q)>l[3]/2+.6)continue
  if(t<b[3]/2-1.5)lo=max(lo,t+.05);else hi=min(hi,t-.05)}
 return hi-lo<b[3]-.1?[lo,hi]:null}
// what is left of a line, [x, z, r, length, …], outside a painted shape and a little room round it
function trim(l,m){
 let [x,z,r,len]=l,dx=x-m[0],dz=z-m[1],S=sin(m[2]),C=cos(m[2]),u=dx*S+dz*C,v=dx*C-dz*S,du=cos(r-m[2]),dv=sin(r-m[2]),lo=-1e9,hi=1e9,free=m[4]>.4?.5:.35
 for(let [q,d,h] of [[u,du,m[3]/2+(m[4]>.28&&m[4]<.35?0:free)],[v,dv,m[4]/2+free]]){if(abs(d)<1e-6){if(abs(q)>h)return [l];continue}let a=(-h-q)/d,b=(h-q)/d;lo=max(lo,min(a,b));hi=min(hi,max(a,b))}
 if(lo>=hi||lo>=len/2||hi<=-len/2)return [l]
 let part=(a,b)=>b-a<.4?[]:[[x+(a+b)/2*sin(r),z+(a+b)/2*cos(r),r,b-a,...l.slice(4)]]
 return l[3]===1.5||l[3]===3?[]:[...part(-len/2,lo),...part(hi,len/2)]}
// is there a kerb of the list close to a line between two halves? Then the middle has an island of its own, up to GAP wide
const kerbed=([x,z,r,len],curbs)=>curbs.some(p=>p.some((q,k)=>{if(!k)return false;let [a,b]=p[k-1],[u,v]=q;if(min(a,u)>x+5||max(a,u)<x-5||min(b,v)>z+5||max(b,v)<z-5)return false
 return [-.5,0,.5].some(t=>{let X=x+t*len*sin(r),Z=z+t*len*cos(r),dx=u-a,dz=v-b,f=max(0,min(1,((X-a)*dx+(Z-b)*dz)/(dx*dx+dz*dz||1)));return hypot(a+f*dx-X,b+f*dz-Z)<GAP/2+.3})}))
// Which of these lines, [x, z, r, length, width, yellow], leave the tar, layer 0 of the ground in a square? Gives back for each of them the
// numbers of its places that do, of the n+1 from one end to the other with n=parts(l). White ones need .3 m of tar on both sides as well.
// What lies in the next square, over x0+500 or z0+500, counts as tar. Only the triangles near a line are looked at.
const parts=l=>max(2,ceil(l[3]))
function leaving(lines,[v,index],x0,z0){
 let cells=new Map(),off=new Map()
 for(let l of lines){let [x,z,r,len,,yellow]=l,n=parts(l)
  for(let k=0;k<=n;k++)for(let e of yellow?[0]:[-.3,.3]){let t=(k/n-.5)*(len-.04),X=x+t*sin(r)+e*cos(r),Z=z+t*cos(r)-e*sin(r),key=floor(X/8)*1e5+floor(Z/8)
   if(X<x0+.1||X>x0+499.9||Z<z0+.1||Z>z0+499.9)continue
   let q=[X,Z,l,k,false],list=cells.get(key);list?list.push(q):cells.set(key,[q])}}
 for(let i=0;i<index.length;i+=3){
  let [a,b,c,d,e,f]=[0,1,2].flatMap(k=>[v[2*index[i+k]]/10,v[2*index[i+k]+1]/10])
  for(let I=floor(min(a,c,e)/8);I<=max(a,c,e)/8;I++)for(let J=floor(min(b,d,f)/8);J<=max(b,d,f)/8;J++)for(let q of cells.get(I*1e5+J)||[]){if(q[4])continue
   let [x,z]=q,s=(c-a)*(z-b)-(d-b)*(x-a),t=(e-c)*(z-d)-(f-d)*(x-c),u=(a-e)*(z-f)-(b-f)*(x-e);q[4]=s>=0&&t>=0&&u>=0||s<=0&&t<=0&&u<=0}}
 for(let list of cells.values())for(let [,,l,k,on] of list)if(!on)off.has(l)?off.get(l).add(k):off.set(l,new Set([k]))
 return off}
// Keeps the lines on the tar: a dash that leaves it goes, and of a solid line the part that does
function onTheTar(lines,ground,x0,z0,broken=true){
 let off=leaving(lines,ground,x0,z0)
 return lines.flatMap(l=>{
  let gone=off.get(l);if(!gone)return [l]
  let [x,z,r,len]=l,n=parts(l),best=[0,0];if(broken&&(len===1.5||len===3))return []
  for(let k=0;k<=n;k++)if(!gone.has(k)){let a=k;while(k<n&&!gone.has(k+1))k++;if(k-a>best[1]-best[0])best=[a,k]}
  let [a,b]=best.map(k=>(k/n-.5)*len);return b-a<.6?[]:[[x+(a+b)/2*sin(r),z+(a+b)/2*cos(r),r,b-a,...l.slice(4)]]})}
const laidHere=new WeakSet() // the lines that come from here, and not from a street modelled by hand
CITY.lanes={
 tile(area,i,j,data){
  if(!data.marks)return
  if(!rows)network()
  let list=byArea.get(area)?.filter(Boolean)||[],x0=i*500,z0=j*500,inside_=(x,z)=>x>=x0&&x<x0+500&&z>=z0&&z<z0+500
  let kept=measured(area).filter(o=>o.p.some((q,k)=>k&&max(q[0],o.p[k-1][0])>x0-9&&min(q[0],o.p[k-1][0])<x0+509&&max(q[1],o.p[k-1][1])>z0-9&&min(q[1],o.p[k-1][1])<z0+509))
  if(kept.length)for(let m of data.marks)if(!across(m)&&kept.some(o=>{let [d,,r]=beside(o,m[0],m[1]);return d<o.w/2+2&&abs(sin(r-m[2]))<.35}))m[6]=1
  // where the file itself has lines measured by hand, as on Main Road in Claremont (tools/main_road.py), none are added
  let exact=data.marks.filter(m=>m[6]&&m[3]>1.4&&!across(m)),there=l=>exact.some(m=>{let dx=l[0]-m[0],dz=l[1]-m[1],s=sin(m[2]),c=cos(m[2]);return abs(dx*s+dz*c)<(l[3]+m[3])/2+10&&abs(dx*c-dz*s)<3.6&&abs(sin(l[2]-m[2]))<.35})
  let old=data.marks.filter(m=>!m[6]&&ours(m)),has=new Map()
  let here=list.filter(o=>o.w>=7&&o.p.some((q,k)=>k&&max(q[0],o.p[k-1][0])>x0&&min(q[0],o.p[k-1][0])<x0+500&&max(q[1],o.p[k-1][1])>z0&&min(q[1],o.p[k-1][1])<z0+500))
  let boxes=here.map(o=>[min(...o.p.map(q=>q[0])),min(...o.p.map(q=>q[1])),max(...o.p.map(q=>q[0])),max(...o.p.map(q=>q[1]))])
  for(let m of old){let best=null,least=.35 // which street a line in the file belongs to
   here.forEach((o,k)=>{let b=boxes[k],[x,z]=m;if(x<b[0]-8||x>b[2]+8||z<b[1]-8||z>b[3]+8)return
    let [,v,r]=beside(o,x,z),e=m[5]?m[4]===.12?o.w/2-.7:o.w/2-.35:o.way?o.w/6:0,d=abs(abs(v)-e)+abs(sin(r-m[2]))*3;if(d<least){least=d;best=[o,v]}})
   if(best){let [o,v]=best,s=has.get(o);s||has.set(o,s=new Set());s.add(m[5]?m[4]===.12?'edges':v>0?'left':'right':'line')}}
  let lines=[]
  for(let c of new Set(here.map(o=>o.chain))){
   if(!c.edged&&c.rows.some(({o})=>has.get(o)?.size&&[...has.get(o)].some(k=>k!=='line'))){c.edged=true;c.lines=null}
   c.lines??lay(c)
   let mine=c.rows.filter(q=>q.o.area===area),painted=(q,k)=>q&&has.get(q.o)?.has(k)
   for(let l of c.lines){if(!inside_(l[0],l[1]))continue
    let q=mine.find(q=>l[7]>=q.from-.01&&l[7]<=q.to+.01);if(!q||kept.includes(q.o)||there(l))continue
    let n=c.rows.indexOf(q),kind=l[6],on=k=>painted(q,k)||[n-1,n+1].some(m=>painted(c.rows[m],k)&&q.to-q.from<60)
    if(kind===0?on('line'):kind===1?true:kind===7?!kerbed(l,data.curbs||[]):kind<4?on('edges'):on(kind===5?'left':'right')){let m=l.slice(0,6);laidHere.add(m);lines.push(m)}}}
  data.marks=[...data.marks.filter(m=>m[6]||!ours(m)),...lines]},
 clear(data,i,j){
  if(!data.marks)return
  let lane=m=>!m[6]&&(m[4]===.11&&!m[5]||m[5]===1&&m[4]<=.12),lines=data.marks.filter(lane),rest=data.marks.filter(m=>!lane(m))
  if(data.ground?.[0])lines=[...lines.filter(l=>!laidHere.has(l)),...onTheTar(lines.filter(l=>laidHere.has(l)),data.ground[0],i*500,j*500)]
  // only those on their own side of the middle line stop
  rest=rest.map(b=>{let part=!b[6]&&across(b)&&b[4]>.28&&b[4]<.35&&half(b,lines);if(!part)return b;let [x,z,r,,...more]=b,m=(part[0]+part[1])/2;return [x+m*sin(r),z+m*cos(r),r,part[1]-part[0],...more]})
  // where a street modelled by hand is narrower than the map says, none lies on its pavement
  if(data.ground?.[0]){let short=b=>!b[6]&&across(b)&&b[4]>.28&&b[4]<.35;rest=[...rest.filter(b=>!short(b)),...onTheTar(rest.filter(short),data.ground[0],i*500,j*500,false)]}
  let stop=([x,z,q])=>{let [mid,len]=CITY.stopSpan(q);return [x+mid*cos(q.r),z-mid*sin(q.r),q.r+PI/2,len,.3,0]}
  for(let o of data.stops||[]){let part=half(stop(o),lines),[mid]=CITY.stopSpan(o[2]);if(part)o[2].span=part.map(t=>mid+t)}
  let bars=[...rest.filter(across),...(data.stops||[]).map(stop)]
  for(let b of [...bars])if(b[4]===.12&&!bars.some(o=>o!==b&&o[4]===.12&&hypot(o[0]-b[0],o[1]-b[1])<3.5))for(let k of [-2.6,2.6])bars.push([b[0]+k*cos(b[2]),b[1]-k*sin(b[2]),...b.slice(2)]) // the other line of this crossing is in the next square
  for(let b of bars)lines=lines.flatMap(l=>hypot(l[0]-b[0],l[1]-b[1])<(l[3]+max(b[3],b[4]))/2+1?trim(l,b):[l])
  data.marks=[...rest,...lines]},
 tar(l,data,i,j){return !data.ground?.[0]||(leaving([l],data.ground[0],i*500,j*500).get(l)?.size||0)<=parts(l)/4},
 core(paint,painted){
  if(!rows)network()
  let bars=bucket(12);for(let b of painted)if(b[4]>.25&&b[4]<.7){let m=max(b[3],b[4])/2+4;bars.add(b[0]-m,b[1]-m,b[0]+m,b[1]+m,b)}
  for(let c of chains){let mine=c.rows.filter(q=>q.o.area==='core');if(!mine.length||c.w<7)continue
   for(let l of lay(c)){if(!mine.some(q=>l[7]>=q.from&&l[7]<=q.to)||l[6]===7&&kerbed(l,curbs))continue;let list=[l];for(let b of bars.at(l[0],l[1]))list=list.flatMap(q=>trim(q,b));for(let q of list)paint(...q.slice(0,6))}
   c.lines=null}},
 get chains(){if(!rows)network();return chains},lay,look}
}
