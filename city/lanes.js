'use strict'
// Lane lines, centre lines and edge lines, for the whole map. They are worked out from the street tables and not from the
// paint in the squares' files: those come one street at a time, rounded to 10 cm, so solid lines jumped sideways at every
// joint, and where a road splits into two halves each half painted all its lanes across the other's. Here the pieces of a
// street that go on into each other are one line, and streets know who lies beside them.
//
//   CITY.lanes.tile(area, i, j, data)   puts new lines into data.marks, in place of those in the file
//   CITY.lanes.crossings(data, i, j)    before the stop lines are laid: crossings go from kerb to kerb, and there is one in a place
//   CITY.lanes.clear(data, i, j)        once everything else is on the road: cuts the lines at crossings, stop lines and islands
//   CITY.lanes.tar(line, data, i, j)     does a line across the road lie on the tar of this square?
//   CITY.lanes.core(paint, painted)     calls paint(x, z, r, length, width, colour) for Sea Point and Green Point, where
//                                       painted lists the crossings and stop lines that are there. Gives back their arrows
//   CITY.lanes.place(x, z, r)            how the lanes lie for a driver at a place who looks along r: see there
//
// How many lanes a street has comes from city/lanes-data.js, which tools/lanes.py makes from OpenStreetMap, with the arrows that show
// where each of them leads. It has the numbers by place, so a street that is built later finds its own.
// The rules:
// * A two-way street of 10 m or more has a solid white line down the middle (no overtaking), a smaller one that has a line
//   in its file gets dashes of 3 m every 9 m. Streets of homes have none.
// * Between two lanes that go the same way there are dashes of 1.5 m every 4.5 m, and a solid line for the last 27 m before a stop
//   line. All lanes of a street are as wide as each other, and the middle line lies between the two sides, wherever that is. A street
//   has as many lanes as in real life, or as many as fit: 2.45 m is the least, 2.9 m on a motorway.
// * Where the number changes, it does so in a junction, where nobody sees it, or the new lane opens over some 25 m: one that only
//   turns left on the left, any other in the middle of the road. Its line starts as soon as a car fits in it.
// * Arrows stand in front of a junction, in every lane that has one in real life: yellow behind a stop line, and further back in white.
// * Where the two halves of a road lie so close that their tar is one, a solid line runs between them, on from the middle of
//   the two-way street they come from, and the lanes share what is left on each side.
// * Where one street runs into another at a slant, only the bigger one keeps its lines on the tar they share.
// * Lines stop at crossings, but not for lanes and drives under 5 m, and never run through a zebra or a stop line.
// * A street modelled by hand has its own lines, and the rule adds none beside them. Yellow lines along a kerb are no reason to leave out the
//   middle line, and where the lines by hand end on the open road, the middle line goes on from there without a gap.
// * And they stay on the tar. Some islands between two halves, and some roads that are narrower than their table says, only show in the ground.
{
const {min,max,abs,sin,cos,hypot,round,floor,ceil,atan2,sign,PI}=Math
const LEAST=5,WIDE=10 // the narrowest street that breaks a line, and the narrowest main road
const LANE=2.45,FAST=2.9,USUAL=4.2 // how wide a lane is at least, and on a motorway, and what it takes where nobody knows their number
const TIGHT=2.1 // a lane that opens or ends has its lines as long as it is this wide
const SOLID=.11,PIECE=4.5,HELD=27 // HELD: the length of the solid lines before a stop line, and how far one set of arrows is from the next
const BEHIND=1.65 // from the stop line to the tip of an arrow
const BAY=2.25 // the parking bays that index.html marks out along the streets of 10 m in Sea Point and Green Point
const STRIP=2.04 // and the cars that tools/city.py parks along both sides of others
const UNBROKEN=['Rhodes Avenue'] // narrower streets with a solid line down the middle, as in SOLID of tools/city.py
const NEXT=6,JOIN=13 // how far the lines of the rule stay from the end of one placed by hand, and how long the piece may be that joins the two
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
  let c={id:chains.length,w:o.w,way:o.way,p:[],s:[],rows:[],pairs:null,halves:null,forks:null,lines:null,arrows:null,parts:null,stops:null,track:null,mid:null};chains.push(c)
  for(let m={o:a,e},was=new Set();m&&!was.has(m.o);m=next.get(key(m.o,1-m.e))){
   let q=m.e?[...m.o.p].reverse():m.o.p,from=c.s.at(-1)||0;was.add(m.o);m.o.chain=c
   for(let v of q){let l=c.p.at(-1),d=l?hypot(v[0]-l[0],v[1]-l[1]):0;if(l&&d<.85&&v===q[0])continue;c.p.push(v);c.s.push(l?c.s.at(-1)+d:0)}
   c.rows.push({o:m.o,from,to:c.s.at(-1)})}
  c.length=c.s.at(-1);c.rank=c.w*1e4+min(c.length,9e3)-c.id*1e-4;c.main=c.w===2*MAIN.half}
 // how wide the same street goes on where a chain begins and ends because the width changes
 for(let c of chains)c.onward=[0,1].map(e=>{let q=c.p.at(e?-1:0),out=head(q,c.p.at(e?-2:1)),own=c.rows.at(e?-1:0).o
  return ends.at(...q).find(m=>m.o.chain!==c&&m.o.name===own.name&&m.o.way===own.way&&hypot(m.q[0]-q[0],m.q[1]-q[1])<.8&&abs(turn(out,m.out))>2.4)?.o.w??c.w})
 // Who is near is looked up in roadCells, which has every piece of street for the whole game. Here each of them learns which chain it is
 // in, and between which two points: from i-1 to i, or -i if the chain runs the other way. A list of our own would take 5 MB.
 for(let c of chains)for(let i=1,n=0;i<c.p.length;i++){
  while(n<c.rows.length-1&&c.s[i]>c.rows[n].to+.01)n++
  let [a,b]=c.p[i-1],[u,v]=c.p[i],best=null,least=2
  for(let s of roadCells.at((a+u)/2,(b+v)/2))if(s.id===c.rows[n].o.no){
   let on=hypot(s.X-a,s.Z-b)+hypot(s.u-u,s.v-v),back=hypot(s.X-u,s.Z-v)+hypot(s.u-a,s.v-b),d=min(on,back);if(d<least){least=d;best=[s,on<=back?i:-i]}}
  if(best){best[0].chain=c;best[0].at=best[1]}}
 // The two halves of a road, where they come out of the same two-way street, belong together however steeply they part. forks: where that is, the
 // two-way street, which end of it, and its heading there
 for(let o of rows)if(!o.way)for(let e of [0,1]){
  let on=head(o.p.at(e?-2:1),o.p.at(e?-1:0)),l=meet(o,e).filter(m=>m.o.way&&abs(turn(on,m.out))<.9),a=l.filter(m=>m.e===0),b=l.filter(m=>m.e===1)
  if(a.length===1&&b.length===1&&abs(turn(a[0].out,b[0].out))<1){(a[0].o.chain.pairs??=new Set).add(b[0].o.chain);(b[0].o.chain.pairs??=new Set).add(a[0].o.chain);let of=o.chain,end=hypot(of.p[0][0]-a[0].q[0],of.p[0][1]-a[0].q[1])<1?0:1;for(let m of [a[0],b[0]]){(m.o.chain.forks??=[]).push([m.q[0],m.q[1],of,end,on]);(of.halves??=new Set).add(m.o.chain)}}}
 survey()
 // where people stop at its junctions. s: how far along the chain; y: 0 for those who drive along it, 1 for those who come towards them
 for(let q of CITY.stops()){let u=under(q.x,q.z,q.r);if(u)(u.c.stops??=[]).push({s:u.s,y:u.y,q})}}
// The numbers of lanes come by place. Puts them on to the chains: parts from here to there, with n lanes for those who drive along the
// chain and for the others, ways, the arrows of both, and kind, all as in tools/lanes.py
function survey(){
 for(let [f,b,kind,fa,ba,x,z,...d] of CITY.lanesData||[]){
  x/=10;z/=10;let runs=new Map() // two areas can both have the street: each has a chain of its own there
  for(let i=0;i<d.length;i+=2){
   let dx=d[i]/10,dz=d[i+1]/10,r=atan2(dx,dz),n=max(1,ceil(hypot(dx,dz)/5))
   for(let k=i?1:0;k<=n;k++){
    let X=x+dx*k/n,Z=z+dz*k/n,here=new Map(),least=1.1
    for(let q of roadCells.at(X,Z)){let c=q.chain;if(!c||c.w<7||c.way===(b?1:0)||abs(sin(q.r-r))>.3||abs((X-q.X)*cos(q.r)-(Z-q.Z)*sin(q.r))>1.5)continue
     let m=piece(q),t=(X-m.a)*sin(m.r)+(Z-m.b)*cos(m.r),u=max(0,min(m.l,t)),on=cos(m.r-r)>0,e=hypot(m.a+u*sin(m.r)-X,m.b+u*cos(m.r)-Z)
     if(e<1.5&&(b||on)&&!(here.get(c)?.e<=e)){here.set(c,{on,e,s:c.s[m.i-1]+u});least=min(least,e)}}
    for(let [c,{on,e,s}] of here){if(e>least+.4)continue
     let run=runs.get(c)
     if(!run||run.on!==on||abs(s-run.last)>14){runs.set(c,run={on,from:s,to:s,n:on?[f,b]:[b,f],ways:on?[fa,ba]:[ba,fa],kind});(c.parts??=[]).push(run)}
     run.last=s;run.from=min(run.from,s);run.to=max(run.to,s)}}
   x+=dx;z+=dz}}
 CITY.lanesData=null
 for(let c of chains){if(!c.parts)continue
  let l=c.parts.filter(q=>q.to-q.from>2).sort((p,q)=>p.from-q.from);c.parts=null
  for(let {from,to,n,ways,kind} of l){let p=c.parts?.at(-1)
   if(p&&from<p.to){if(to<=p.to+1)continue;from=p.to}
   if(p&&from-p.to<9&&p.kind===kind&&n.every((v,i)=>v===p.n[i]&&ways[i]===p.ways[i]))p.to=to;else(c.parts??=[]).push({from,to,n,ways,kind})}}}
// The street under a spot for somebody who looks along r: its chain, how far along, y (0 if the chain runs their way, else 1), and how
// far to the left of its middle they are
function under(x,z,r){
 let best=null,least=1e9
 for(let q of roadCells.at(x,z)){let c=q.chain;if(!c||abs(sin(q.r-r))>.35)continue
  let {a,b,r:h,l,i}=piece(q),S=sin(h),C=cos(h),X=x-a,Z=z-b,t=max(0,min(l,X*S+Z*C)),d=hypot(X-t*S,Z-t*C),y=cos(h-r)<0?1:0
  if(d<least&&d<c.w/2+.5&&!(c.way&&y)){least=d;best={c,s:c.s[i-1]+t,y,v:(X*C-Z*S)*(y?-1:1)}}}
 return best}
// one step to the left of the line at each of its points, with mitred corners
const mitres=c=>c.p.map((q,i)=>{
 let a=i?head(c.p[i-1],q):null,b=i<c.p.length-1?head(q,c.p[i+1]):null;a??=b;b??=a
 let t=turn(a,b)/2,k=1/max(.6,cos(t));return [k*cos(a+t),-k*sin(a+t)]})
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

// ---------------------------------------------------------------- the lanes of one street, metre by metre
// A street has two sides, y: 0 for those who drive along the chain, 1 for those who come towards them. The lanes of a side are counted as
// its drivers see them, from the kerb on their left to the middle, and each has a number that it keeps along the street, so that its lines
// run on where another lane opens or ends beside it. Arrows are digits as in tools/lanes.py, null if nothing is known.
const digits=(text,n)=>text?[...text].map(Number):Array(n).fill(null),ways=a=>(a&1)+(a>>1&1)+(a>>2&1)
// the arrows of the lanes if there is room for only n of them
function fit(l,n){
 l=[...l]
 while(l.length>n){
  let i=l.findIndex(a=>a>7);if(i<0)i=l.findIndex((a,k)=>k&&a===l[k-1]) // a lane that ends goes first, then one of two alike
  if(i<0){i=1;for(let k=2;k<l.length;k++)if(ways(l[k-1]|l[k])<ways(l[i-1]|l[i]))i=k;l[i-1]|=l[i]}
  l.splice(i,1)}
 return l}
// Where a street gets narrower, n of these lanes don't go on. How many of them are on the left?
function dropped(l,n){let a=0,b=0;while(a+b<n){let r=l.at(-1-b);if(r!==4&&r!==8&&(l[a]===1||l[a]===9))a++;else b++}return a}
const average=(l,m)=>{let sum=[0];for(let v of l)sum.push(sum.at(-1)+v);return l.map((_,k)=>{let a=max(0,k-m),b=min(l.length-1,k+m);return (sum[b+1]-sum[a])/(b+1-a)})}
// Gives back the stretches, list, as survey() has them and a guess where it has nothing, and for each metre and side {ids, e, of}: the numbers
// of its lanes, their edges as distances to the left of the line, from the kerb inwards, and the arrows of each
function divide(c,{n,step,open},mids){
 let half=c.w/2,core=c.rows.some(q=>q.o.area==='core'),bay=c.w===WIDE&&core?BAY:0
 let left=mids.filter(q=>q&&q.v>.5).length<=mids.filter(q=>q&&q.v<-.5).length // the outer kerb: on the left, unless the map has the halves the other way round
 let kerbs=mids.map(q=>q?1:2),room=mids.map((q,k)=>(q?max(1,min(c.w,left?half-q.m:half+q.m)):c.w)-bay*kerbs[k])
 let six=ceil(6/step),low=room.map((_,k)=>min(...room.slice(max(0,k-six),k+six+1)))
 // the numbers from the map, those of the next stretch where there are none for a few metres, and otherwise as many as usually fit
 let reach=c.way?40:12,usual=!c.way?[1,1]:[c.w>=WIDE?max(1,round([...room].sort((a,b)=>a-b)[(n+1)>>1]/USUAL)):core&&c.w>=7.4?2:1,0]
 let list=[],guess=(from,to)=>list.push({from,to,n:usual,ways:['',''],kind:1})
 for(let p of c.parts||[]){
  let q={...p,a:p.from,b:p.to},last=list.at(-1) // a, b: from where to where the arrows are
  if(!last){if(q.from>reach)guess(0,q.from-=reach);else q.from=0}
  else if(q.from-last.to>2*reach){last.to+=reach;guess(last.to,q.from-=reach)}
  else last.to=q.from=(last.to+q.from)/2
  list.push(q)}
 let last=list.at(-1);if(!last)guess(0,c.length);else if(c.length-last.to>reach){last.to+=reach;guess(last.to,c.length)}else last.to=c.length
 // as many of them as there is room for
 let secs=[]
 for(let q of list){
  let least=q.kind===2?FAST:LANE,[f,b]=q.n,most=k=>floor(low[k]/least+.01)
  if(!c.way){while(f+b>max(2,most(0))){let d=f-b;if(d>=0)f--;if(d<=0)b--}
   secs.push({from:q.from,to:q.to,lanes:[fit(digits(q.ways[0],q.n[0]),max(1,f)),fit(digits(q.ways[1],q.n[1]),max(1,b))]});continue}
  let runs=[];for(let k=ceil(q.from/step);k<=min(n,q.to/step);k++){let m=max(1,min(f,most(k)));if(runs.at(-1)?.m===m)runs.at(-1).to=k;else runs.push({m,from:k,to:k})}
  for(let i=1;i<runs.length-1;i++){let {m,from,to}=runs[i],a=runs[i-1].m,b=runs[i+1].m;if((to-from)*step<15&&(m-a)*(m-b)>0)runs[i].m=m>a?max(a,b):min(a,b)} // not for a few metres
  runs=runs.filter((r,i)=>!i||r.m!==runs[i-1].m)
  runs.forEach((r,i)=>secs.push({from:i?r.from*step:q.from,to:runs[i+1]?runs[i+1].from*step:q.to,lanes:[fit(digits(q.ways[0],f),r.m),[]]}))}
 let at=Array.from({length:n+1},()=>[null,null]) // for each metre and side: the stretch, and how far each lane is open, if not all are
 for(let y of [0,1]){let next=0
  secs.forEach((q,i)=>{let l=q.lanes[y],p=secs[i-1]?.ids[y],d=l.length-(p?.length??0),a=p&&dropped(d>0?l:secs[i-1].lanes[y],abs(d));(q.ids??=[])[y]=!p?l.map(()=>next++):d<=0?p.slice(a,a+l.length):l.map((_,k)=>k<a||k>=a+p.length?next++:p[k-a])
   for(let k=max(0,ceil(q.from/step));k<=min(n,q.to/step);k++)at[k][y]=[q]})
  for(let k=0;k<=n;k++)at[k][y]??=at[k-1]?.[y]||[secs[0]]
  for(let i=1;i<secs.length;i++){
   let p=secs[i-1],q=secs[i],d=q.ids[y].length-p.ids[y].length,to=ceil(q.from/step),gap=null;if(!d)continue
   for(let j=0;gap===null&&j<=12/step;j++)for(let k of [to-j,to+j])if(k>=0&&k<=n&&!open[k])gap??=k
   if(gap!==null){for(let k=min(gap,to);k<max(gap,to);k++)at[k][y]=[k<gap?p:q];continue}
   let [more,less]=d>0?[q,p]:[p,q],len=floor(min(24*abs(d),40,(less.to-less.from)*.7)/step)
   for(let j=0;j<len;j++){let k=d>0?to-1-j:to+j;if(k>=0&&k<=n)at[k][y]=[more,more.ids[y].map(id=>less.ids[y].includes(id)?1:1-(j+.5)/len)]}}}
 let share=at.map(q=>q.map(([o,w],y)=>w||o.ids[y].map(()=>1))),count=share.map(q=>q.flat().reduce((a,b)=>a+b,0))
 let strip=room.map((v,k)=>c.w>=WIDE&&!bay&&(v-STRIP*kerbs[k])/count[k]>=2.75&&(list.find(q=>k*step<=q.to+.01)||last).kind===1?STRIP:0) // cars are parked there
 let wide=average(room.map((v,k)=>v-strip[k]*kerbs[k]),six),top=average(room.map((v,k)=>left?half-bay-strip[k]:bay+strip[k]-half+v-strip[k]*kerbs[k]),six)
 return {list,rows:at.map((q,k)=>q.map(([o],y)=>{let v=y?top[k]-wide[k]:top[k],e=[v];for(let w of share[k][y])e.push(v+=(y?1:-1)*w*wide[k]/count[k]);return {ids:o.ids[y],e,of:o.lanes[y]}}))}}

// What else depends on the lanes: the arrows, the way cars go, and how the lanes lie where people stop
const tall=way=>way===1||way===4||way===5?3.9:4.5 // how long an arrow is, from tip to tail
function arrange(c,{n,step,at,open},list,rows,spot,clear){
 let metre=s=>max(0,min(n,round(s/step))),wide=(e,i)=>abs(e[i+1]-e[i])
 // The first set stands behind the stop line and the others behind it, as far as the map has them. [x, z, r, way, yellow, s]
 c.arrows=[]
 for(let q of list)for(let y of [0,1]){if(!q.ways[y])continue
  let d=y?-1:1,[from,to]=y?[q.b,q.a]:[q.a,q.b],held=null,off=h=>abs(h.s-to)
  for(let h of c.stops||[])if(h.y===y&&(h.s-to)*d>-25&&(h.s-to)*d<30&&(!held||off(h)<off(held)))held=h
  let stop=held&&(held.q.stop||held.q.light),tip=held?held.s-d*(stop?BEHIND:3):to-d*4
  for(let j=0;j<20&&![0,1.5,3,4.5].every(t=>open[round((tip-d*t)/step)]);j++)tip-=d
  for(let j=0;j<3;j++){let s=tip-d*HELD*j;if(j&&(s-from)*d<5)break
   let {ids,of}=rows[metre(s-d)][y]
   ids.forEach((id,i)=>{let way=of[i],l=tall(way),m=s-d*l/2,k=metre(m),{ids,e}=rows[k][y],g=ids.indexOf(id);if(!way||g<0||wide(e,g)<TIGHT||m<0||m>c.length)return
    let v=(e[g]+e[g+1])/2;if(!open[k]||!clear(k,v))return
    c.arrows.push([...spot(m,v),head(spot(m-d*.5,v),spot(m+d*.5,v)),way,j||!stop?0:1,m])})}}
 // Cars keep to the left one of two lanes, to the second of more, and on a street with two sides to the one next to the middle, but not where that one
 // only turns off. For each side a list of places, five numbers each: s, how far to the left that lane lies as they see it, how many lanes there are,
 // how wide they are and where they begin on the left. null if there is only one each way.
 c.track=[0,1].map(y=>{
  let g=y?-1:1,l=rows.map(q=>{let {ids,e,of}=q[y],m=ids.length,both=m+q[1-y].ids.length;if(!m||!c.way&&both<3)return [c.w>10?1.75:c.w>=9?1.48:1.15,m,c.w/2,c.w/2]
   let to=c.way?m>2?1:0:m-1,on=of.map((a,i)=>i).filter(i=>(!of[i]||of[i]<8&&of[i]&2)&&wide(e,i)>=TIGHT),i=on.length?on.reduce((a,b)=>abs(b-to)<abs(a-to)?b:a):to
   return [g*(e[i]+e[i+1])/2,m,wide(e,i),g*e[0]]})
  if(c.way?y||l.every(q=>abs(q[0])<.15):rows.every(([a,b])=>a.ids.length+b.ids.length<3))return null
  let v=average(l.map(q=>q[0]),ceil(10/step)),out=[]
  for(let i=0;i<=n;){out.push(i*step,v[i],...l[i].slice(1));let j=i+1,lo=-1e9,hi=1e9 // as few as keep within 3 cm of it
   for(;j<=n&&l[j][1]===l[i][1]&&abs(l[j][3]-l[i][3])<.3;j++){let t=(v[j]-v[i])/(j-i);if(t<lo||t>hi)break;lo=max(lo,(v[j]-.03-v[i])/(j-i));hi=min(hi,(v[j]+.03-v[i])/(j-i))}
   i=i===n?n+1:max(i+1,min(n,j-1))}
  return new Float32Array(out)})
 for(let h of c.stops||[]){let q=rows[metre(h.s)],{e}=q[h.y],g=h.y?-1:1;if(q[0].ids.length+q[1].ids.length<(c.way?2:3))continue
  h.q.lanes=e.slice(1).map((v,i)=>[g*(v+e[i])/2,abs(v-e[i])]).filter(([,w])=>w>=TIGHT);if(!c.way)h.q.mid=g*e.at(-1)}}

// ---------------------------------------------------------------- the lines of one street
// how far to the left the middle line of a two-way street lies where it parts into two halves, for those who come along it
const middleAt=([,,o,end])=>{if(!o.mid)lay(o);return end?o.mid[1]:-o.mid[0]}
function stretches(n,ok,least){let out=[];for(let k=0;k<=n;k++)if(ok(k)){let a=k;while(k<n&&ok(k+1))k++;if(k-a>=least)out.push([a,k])}return out}
function lay(c){
 let seen=look(c),{n,step,at,open,sides}=seen,out=c.lines=[],bent=mitres(c) // [x, z, r, length, width, colour, kind, s, between]: kind 0 is there only if the file has it, 1 always, 2, 3, 5 and 6 are edges, 7, between two halves, if no kerb is in the way. between: 1 for a solid line between two lanes that go the same way
 let put=(a,b,wid,col,kind,s,l=hypot(b[0]-a[0],b[1]-a[1]),between=0)=>{if(l>.02)out.push([(a[0]+b[0])/2,(a[1]+b[1])/2,head(a,b),l,wid,col,kind,s,between])}
 let spot=(s,e)=>{let i=find(c,s),t=(s-c.s[i])/(c.s[i+1]-c.s[i]||1),[a,b]=c.p[i],[u,v]=c.p[i+1],[p,q]=bent[i],[P,Q]=bent[i+1];return [a+t*(u-a)+e*(p+t*(P-p)),b+t*(v-b)+e*(q+t*(Q-q))]}
 // A line from s to s, cut at the corners of the street. e: how far to the left of its middle, metre by metre or everywhere
 let off=(e,s)=>{if(typeof e==='number')return e;let k=min(n-1,floor(s/step)),f=s/step-k;return e[k]+f*(e[k+1]-e[k])||e[k]||e[k+1]||0}
 let solid=(e,a,b,wid,col,kind,between)=>{
  let stops=[a,...c.s.filter(s=>s>a+.05&&s<b-.05),b];for(let i=1;i<stops.length;i++){let l=stops[i]-stops[i-1],m=ceil(l/PIECE-.01);for(let k=0;k<m;k++){let s=stops[i-1]+l*k/m,t=stops[i-1]+l*(k+1)/m;put(spot(s,off(e,s)),spot(t,off(e,t)),wid,col,kind,(s+t)/2,undefined,between)}}}
 let dashes=(e,ok,len,gap,kind,held=[])=>{let half=len/2 // held: from where to where the line is solid
  for(let [a,b] of stretches(n,ok,2*gap/step)){a*=step;b*=step
   let full=[];for(let [p,q] of held.map(([p,q])=>[max(a,p<a+3?a:ceil((p+half)/gap)*gap-half),min(b,q>b-3?b:floor((q-half)/gap)*gap+half)]).filter(([p,q])=>q-p>2).sort((p,q)=>p[0]-q[0]))if(p<=full.at(-1)?.[1]+gap)full.at(-1)[1]=max(full.at(-1)[1],q);else full.push([p,q])
   for(let [p,q] of full)solid(e,p,q,SOLID,0,kind,1)
   for(let s=ceil((a+half)/gap)*gap;s+half<=b;s+=gap)if(!full.some(([p,q])=>s+half>p+.1&&s-half<q-.1))put(spot(s-half,off(e,s-half)),spot(s+half,off(e,s+half)),SOLID,0,kind,s,len)}}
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
  for(let f of c.forks||[])m+=sign(cos(at[k].r-f[4]))*middleAt(f)*max(0,1-abs(best.v)/8)*max(0,1-hypot(f[0]-at[k].x,f[1]-at[k].z)/60)
  // nor is it for a slip road to draw
  if(onTar(at[k],m,(o,q)=>o!==c&&o!==best.o&&o.way&&o.rank>(cos(q.r-at[k].r)>0?c:best.o).rank&&abs(sin(q.r-at[k].r))<.75,-.8))return null
  return {o:best.o,v:best.v,lean:best.lean,m}}
 let mids=at.map((_,k)=>middle(k))
 let {list,rows}=c.w>=7&&!c.main?divide(c,seen,mids):{};c.track=[null,null]
 if(rows){
  // the lines between lanes that go the same way, each by the numbers of the two beside it
  let between=new Map(),full=(e,i)=>abs(e[i+1]-e[i])>=TIGHT
  rows.forEach((q,k)=>q.forEach(({ids,e},y)=>{for(let i=1;i<ids.length;i++){let id=[y,ids[i-1],ids[i]].join(),l=between.get(id);l||between.set(id,l={y,e:new Array(n+1).fill(NaN),ok:new Array(n+1).fill(false)});l.e[k]=e[i];l.ok[k]=open[k]&&full(e,i-1)&&full(e,i)&&k*step>=1&&c.length-k*step>=1&&!c.forks?.some(f=>hypot(f[0]-at[k].x,f[1]-at[k].z)<3)&&clear(k,e[i])}})) // the next chain can have other lanes
  for(let {y,e,ok} of between.values())dashes(e,k=>ok[k],1.5,4.5,1,(c.stops||[]).filter(h=>h.y===y&&(h.q.stop||h.q.light)).map(h=>y?[h.s-6,h.s+HELD]:[h.s-HELD,h.s+6]))
  arrange(c,seen,list,rows,spot,clear)}
 if(!c.way)c.mid=rows?[0,n].map(k=>rows[k][0].e.at(-1)):[0,0]
 if(!c.way&&c.w>=7){
  let mid=rows?rows.map(([{e}])=>e.at(-1)):0,more=rows?.some(([a,b])=>a.ids.length+b.ids.length>2)
  if(c.w>=WIDE||more||c.rows.some(({o})=>UNBROKEN.includes(o.name)))for(let [a,b] of stretches(n,k=>open[k]&&clear(k,mid?mid[k]:0),6/step))solid(mid,a*step,b*step,SOLID,0,c.w>=WIDE||more?1:0)
  else dashes(0,k=>open[k]&&clear(k,0),3,9,0)
  if(c.main)dashes(MAIN.along(...c.p[0])[0]<MAIN.along(...c.p.at(-1))[0]?3.3:-3.3,k=>open[k],1.5,4.5,1)} // Main Road in Sea Point has two lanes on one side
 if(c.way){
  // the middle line, once for both halves
  let forked=k=>c.forks?.some(f=>hypot(f[0]-at[k].x,f[1]-at[k].z)<25)
  let mine=k=>{let q=mids[k];return q&&q.o.id>c.id&&sides[sign(q.v||-1)][k]&&(max(c.w,q.o.w)>=WIDE||c.forks||c.w===7.4)}
  for(let k=0;k<=n;k++){if(!mine(k))continue
   let from=k,line=[];for(;k<=n&&mine(k)&&(k===from||abs(mids[k].m-mids[k-1].m)<(forked(k)?2:.7*step+.1));k++){let {x,z,r}=at[k],m=mids[k].m;line.push([x+m*cos(r),z-m*sin(r)])}
   for(let e of [0,1]){let p=n=>line.at(e?-1-n:n);while(line.length>7&&abs(turn(head(p(0),p(2)),head(p(2),p(6))))>.2){if(e)line.pop();else{line.shift();from++}}} // no hook where a half turns away at its end
   k--;if((line.length-1)*step<(c.forks?5:12))continue
   if(islanded(c)&&abs(mids[from+(line.length>>1)].v)>6)continue // there is a paved island
   let size=line.length,smooth=line.map((_,i)=>{let w=min(5,i,size-1-i),x=0,z=0;for(let j=-w;j<=w;j++){x+=line[i+j][0];z+=line[i+j][1]}return [x/(2*w+1),z/(2*w+1)]})
   for(let [X,Z,o,end,r] of c.forks||[])for(let e of [0,1]){ // on from the line of the street that forks
    let by=middleAt([X,Z,o,end]),f=[X+by*cos(r),Z-by*sin(r)],[x,z]=smooth.at(-e),d=hypot(f[0]-x,f[1]-z),m=round(d/step);if(d>8||m&&abs(turn(head(smooth.at(e?-4:3),[x,z]),head([x,z],f)))>.6)continue
    if(d<1.5)smooth[e?size-1:0]=f
    else for(let i=1;i<=m;i++){let q=[x+(f[0]-x)*i/m,z+(f[1]-z)*i/m];if(e)smooth.push(q);else{smooth.unshift(q);from--}}
    size=smooth.length}
   let bend=[0];while(bend.at(-1)<size-1){let i=bend.at(-1),j=i+1 // as few pieces as keep within 2 cm of it
    while(j<size-1&&(j+1-i)*step<=PIECE){let a=smooth[i],b=smooth[j+1],h=head(a,b);if(!smooth.slice(i+1,j+1).every(p=>abs((p[0]-a[0])*cos(h)-(p[1]-a[1])*sin(h))<.02))break;j++}
    put(smooth[i],smooth[j],SOLID,0,7,min(c.length,max(0,(from+(i+j)/2)*step)));bend.push(j)}}}
 // yellow lines along the edges, where the file has them
 let edged=c.w===7.4&&c.rows[0].o.area==='core'?[1,.28]:0 // Beach Road and Helen Suzman Boulevard have both
 let slide=(off,e)=>c.onward.every(w=>w===c.w)?off:at.map((_,i)=>off+e*c.onward.reduce((sum,w,j)=>sum+(w-c.w)/4*max(0,1-(j?n-i:i)*step/9),0)) // where the width changes they meet half way
 if(c.edged||edged)for(let e of [1,-1])for(let [k,d] of edged?[edged]:[[e>0?2:3,.7],[e>0?5:6,.35]]){let off=e*(c.w/2-d)
  let ok=i=>open[i]&&!onTar(at[i],off,(o,q)=>o!==c||elsewhere(q,at[i].s),-.6)&&(!mids[i]||sign(mids[i].v||-1)!==e||abs(mids[i].v)>(c.w+mids[i].o.w)/2+GAP)
  for(let [a,b] of stretches(n,ok,6/step))solid(slide(off,e),a*step,b*step,k===2||k===3?.12:.1,1,k)}
 return out}
const islanded=c=>c.rows.some(({o})=>o.name==='Somerset Road'||o.area==='core'&&o.name==='Main Road')

// ---------------------------------------------------------------- into the squares
// how far a point is from a street, and on which side
function beside(o,x,z){let best=[1e9,0,0];for(let i=1;i<o.p.length;i++){let [a,b]=o.p[i-1],[u,v]=o.p[i],l=hypot(u-a,v-b),r=atan2(u-a,v-b),t=max(0,min(l,(x-a)*sin(r)+(z-b)*cos(r))),X=x-a-t*sin(r),Z=z-b-t*cos(r),d=hypot(X,Z);if(d<best[0])best=[d,X*cos(r)-Z*sin(r),r]}return best}
const ours=m=>m[4]===.11&&m[5]===0||m[5]===1&&(m[4]===.12&&m[3]===4.05||m[4]===.1&&(m[3]===1.15||m[3]===4.05))
// A freeway that tools/city.py measured lane by lane keeps the lines of its file: `two` in the table of its area has its name. Its slip
// roads, which have none, belong to it. So do the halves of these, whose lines were measured one by one (tools/main_road.py): a square can't see the paint of the next one
const MEASURED={claremont:['Main Road']},ARROWED={claremont:['Main Road','Stanhope Road']} // and these have all their arrows
const ELSEWHERE=[[7091.7,7033.4,7089,7035.6,2.34,14.2,2.6]] // near which spot, and then the middle, heading, length and depth of crossings that the neighbouring area has too, by hand: Cavendish Street at Main Road
const freeways=new Map()
function measured(area){
 let set=freeways.get(area);if(set)return set
 let two=CITY.areas.find(a=>a.name===area)?.two,own=MEASURED[area],list=(two||own)&&byArea.get(area)?.filter(Boolean)||[];freeways.set(area,set=list.filter(o=>o.way&&(two?.[o.name]||own?.includes(o.name))))
 for(let s of set)for(let o of list)if(o.way&&!o.name&&!set.includes(o)&&[o.p[0],o.p.at(-1)].some(e=>s.p.some(q=>hypot(q[0]-e[0],q[1]-e[1])<1)))set.push(o)
 return set}
// Is a line beside one that was placed by hand along the road? Then that one is the measured one, and there is no room for this one.
// A yellow line at the kerb says nothing about the others: only what would lie on top of it goes.
function byHand9(marks){
 let exact=marks.filter(m=>m[6]&&m[3]>1.4&&!across(m))
 return l=>exact.some(m=>{let dx=l[0]-m[0],dz=l[1]-m[1],s=sin(m[2]),c=cos(m[2]);return abs(dx*s+dz*c)<(l[3]+m[3])/2+(m[5]?1:l[3]===1.5||l[3]===3?10:NEXT)&&abs(dx*c-dz*s)<(m[5]?1:3.6)&&abs(sin(l[2]-m[2]))<.35})}
// paint across the road: zebras, the two lines of a crossing, stop lines
// Lines by hand along the road can be .12 wide too, so that width alone doesn't tell
const across=m=>m[5]===0&&(m[4]===.3||m[4]===.32||m[4]===.12&&m[3]>2&&athwart(m)||m[4]>.4&&m[4]<.7)
// How much of a stop line lies on the left of the solid line down the middle, from where to where along it. Its rotation is the heading
// of those who stop and a quarter turn. null if it doesn't get to that line
function half(b,lines){
 let lo=-b[3]/2,hi=b[3]/2,S=sin(b[2]),C=cos(b[2])
 for(let l of lines){
  if(l[4]!==SOLID||l[5]||l[7]||l[3]===1.5||l[3]===3||hypot(l[0]-b[0],l[1]-b[1])>(l[3]+b[3])/2+1)continue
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
// Two solid lines of which one goes on from the other, a little to the side: both are turned until they meet in the middle
function meetEnds(list,most){
 for(let l of list)for(let o of list){if(o===l||hypot(o[0]-l[0],o[1]-l[1])>(l[3]+o[3])/2+1||cos(l[2]-o[2])**2<.92)continue
  let end=(m,w)=>[m[0]+w*m[3]/2*sin(m[2]),m[1]+w*m[3]/2*cos(m[2])],w=(o[0]-l[0])*sin(l[2])+(o[1]-l[1])*cos(l[2])>0?1:-1,e=cos(l[2]-o[2])>0?-w:w,a=end(l,w),b=end(o,e),d=hypot(a[0]-b[0],a[1]-b[1])
  if(d<.05||d>most)continue
  let mid=[(a[0]+b[0])/2,(a[1]+b[1])/2]
  for(let [m,v] of [[l,w],[o,e]]){let [x,z]=end(m,-v),dx=v*(mid[0]-x),dz=v*(mid[1]-z);m[0]=(x+mid[0])/2;m[1]=(z+mid[1])/2;m[2]=atan2(dx,dz);m[3]=hypot(dx,dz)}}}
const laidHere=new WeakSet() // the lines that come from here, and not from a street modelled by hand
// what a track (see arrange) has at s: how far to the left, how many lanes, how wide and from where
function knot(l,s){let a=0,b=l.length/5-1;while(b-a>1){let m=(a+b)>>1;l[5*m]<=s?a=m:b=m}let t=b>a?max(0,min(1,(s-l[5*a])/(l[5*b]-l[5*a]||1))):0;return [l[5*a+1]+t*(l[5*b+1]-l[5*a+1]),l[5*a+2],l[5*a+3],l[5*a+4]]}
// Moves the first arrows up to the stop line that is there in the end, and leaves out those that something else is painted on
const apart=([x,z,r,len,wid],[X,Z,R,Len,Wid])=>[r,r+PI/2,R,R+PI/2].some(u=>abs((X-x)*sin(u)+(Z-z)*cos(u))>=(len*abs(cos(u-r))+wid*abs(sin(u-r))+Len*abs(cos(u-R))+Wid*abs(sin(u-R)))/2)
const settle=(arrows,bars)=>arrows.flatMap(([x,z,r,way,yellow])=>{
 let S=sin(r),C=cos(r),l=tall(way),by=null
 if(yellow)for(let b of bars){let dx=b[0]-x,dz=b[1]-z,on=dx*S+dz*C-l/2-BEHIND;if(b[4]>.28&&b[4]<.35&&abs(cos(b[2]-r))<.5&&abs(dx*C-dz*S)<b[3]/2+.3&&abs(on)<14&&!(abs(by)<=abs(on)&&by!==null))by=on}
 if(by){x+=by*S;z+=by*C}
 return bars.every(b=>apart([x,z,r,l,1],[b[0],b[1],b[2],b[3],b[4]+.5]))?[[x,z,r,way,yellow]]:[]})
// The solid lines that a street modelled by hand leaves open at its end go on into those of the rule: gives back the pieces between them
function joined(lines,marks){
 let ends=(l,k)=>[l[0]+k*l[3]/2*sin(l[2]),l[1]+k*l[3]/2*cos(l[2])],white=marks.filter(m=>m[6]&&!m[5]&&m[3]>1.9&&m[4]<.2&&!across(m)),out=[]
 let far=(q,p)=>hypot(q[0]-p[0],q[1]-p[1]),free=(l,k,list)=>{let q=ends(l,k);return !list.some(o=>o!==l&&abs(sin(o[2]-l[2]))<.5&&[-1,1].some(e=>far(ends(o,e),q)<.5&&((o[0]-q[0])*(q[0]-l[0])+(o[1]-q[1])*(q[1]-l[1])>0)))}
 // a broken line has the next piece of itself ahead or behind, a few metres on
 let broken=m=>white.some(o=>{if(o===m||abs(o[3]-m[3])>.1||m[3]>4)return false;let dx=o[0]-m[0],dz=o[1]-m[1],u=abs(dx*sin(m[2])+dz*cos(m[2])),v=abs(dx*cos(m[2])-dz*sin(m[2]));return v<.4&&u>m[3]+.6&&u<m[3]+7})
 let solid=lines.filter(l=>laidHere.has(l)&&!l[5]&&!l[7]&&l[3]!==1.5&&l[3]!==3)
 for(let l of solid)for(let k of [-1,1]){
  let q=ends(l,k),h=k>0?l[2]:l[2]+PI,best=null,least=JOIN
  for(let m of white){if(hypot(m[0]-l[0],m[1]-l[1])>(m[3]+l[3])/2+JOIN||abs(sin(m[2]-l[2]))>.35)continue
   for(let e of [-1,1]){let p=ends(m,e),d=far(p,q),u=(p[0]-q[0])*sin(h)+(p[1]-q[1])*cos(h),v=abs((p[0]-q[0])*cos(h)-(p[1]-q[1])*sin(h)),away=e*cos(m[2]-h)<0 // its end that looks this way
    if(away&&u>.3&&d<least&&v<.2*u+.3){least=d;best=[m,e,p]}}}
  if(!best||!free(l,k,solid)||!free(best[0],best[1],white)||broken(best[0]))continue
  let p=best[2],r=head(q,p),n=ceil(least/2),clear=true
  for(let i=0;i<=n;i++){let x=q[0]+(p[0]-q[0])*i/n,z=q[1]+(p[1]-q[1])*i/n
   if(roadCells.at(x,z).some(s=>s.w>=LEAST&&abs(sin(s.r-r))>.35&&hypot(...((dx,dz,t)=>[s.X+t*(s.u-s.X)-x,s.Z+t*(s.v-s.Z)-z])(0,0,max(0,min(1,((x-s.X)*(s.u-s.X)+(z-s.Z)*(s.v-s.Z))/((s.u-s.X)**2+(s.v-s.Z)**2||1)))))<s.w/2))clear=false}
  if(clear)out.push([(p[0]+q[0])/2,(p[1]+q[1])/2,r,least,SOLID,0])}
 return out}
// does a line lie across the street it is on, and not along it?
// One over both halves of a road has its middle on the island
const athwart=m=>[0,-.3,.3].some(t=>{let x=m[0]+t*m[3]*sin(m[2]),z=m[1]+t*m[3]*cos(m[2]);return under(x,z,m[2]+PI/2)||under(x,z,m[2]-PI/2)})
const away=(s,x,z)=>{let dx=s.u-s.X,dz=s.v-s.Z,t=max(0,min(1,((x-s.X)*dx+(z-s.Z)*dz)/(dx*dx+dz*dz||1)));return hypot(s.X+t*dx-x,s.Z+t*dz-z)} // how far it is to a piece of a street
// The other half of a road whose tar is one: how far to the left its middle lies, for somebody who looks along r, and its width. null if there is none, or an island between
function otherHalf(x,z,r){
 let h=r,u=under(x,z,r);if(!u?.c.way){h=r+PI;u=under(x,z,h)}if(!u?.c.way)return null
 let best=null;for(let q of roadCells.at(x,z)){let o=q.chain;if(!o||o===u.c||!o.way)continue
  let m=piece(q),S=sin(m.r),C=cos(m.r),X=x-m.a,Z=z-m.b,t=X*S+Z*C;if(cos(m.r-h)>-.94||t<-1||t>m.l+1)continue
  let v=(Z-t*C)*sin(r)-(X-t*S)*cos(r);if(abs(v)<(u.c.w+o.w)/2+GAP&&!(abs(best?.v)<=abs(v)))best={v,w:o.w}}
 return best}
// Arrows that tools/main_road.py drew by hand, as a stem, a branch for each turn and two short strokes for each head. They are painted like
// all the others, so this takes the strokes out of data.marks and gives back the arrows
function pointers(data){
 let is=(m,wid,len)=>m[6]&&m[4]===wid&&len.some(l=>abs(m[3]-l)<.03),stems=data.marks.filter(m=>is(m,.14,[2.1,3.2,3.3,4.4])),out=[],gone=new Set()
 if(!stems.length)return out
 for(let m of stems){let S=sin(m[2]),C=cos(m[2]),on=m[3]===3.2||m[3]===4.4,used=[m],way=on?2:0
  for(let o of data.marks){if(o[5]!==m[5]||hypot(o[0]-m[0],o[1]-m[1])>3.4)continue
   let dx=o[0]-m[0],dz=o[1]-m[1],u=dx*S+dz*C-m[3]/2+(on?1.5:.4),v=dx*C-dz*S // from the middle of the arrow as it was laid out, ahead and to the left
   if(abs(v)>1.1||u<-.2||u>1.7)continue
   if(is(o,.14,[1.141])){way|=v>0?1:4;used.push(o)}else if(o[6]&&o[4]===.13&&o[3]<.9)used.push(o)}
  if(!way)continue // its branch is in the next square
  for(let o of used)gone.add(o)
  let d=on?0:.3;out.push([m[0]+d*S,m[1]+d*C,m[2],way,m[5],[]])}
 data.marks=data.marks.filter(m=>!gone.has(m));return out}
// Where a slip road and a freeway have one tar, only the outer one of their two yellow lines goes on, and the broken line of the slip road ends
// at the first lane of the freeway. The lines in the file run on across each other. one: is it a line of these streets?
function merged(data){
 let along=(m,o)=>{let S=sin(m[2]),C=cos(m[2]),dx=o[0]-m[0],dz=o[1]-m[1];return [dx*S+dz*C,dx*C-dz*S]},gone=new Set()
 let yellow=data.marks.filter(m=>m[5]===1&&m[3]>3&&m[4]<.15&&under(m[0],m[1],m[2])?.c.way),dashes=data.marks.filter(m=>m[6]&&!m[5]&&m[4]<.125&&m[3]<3.1)
 for(let m of yellow)for(let o of yellow){if(o===m||cos(o[2]-m[2])<.93)continue
  let [u,w]=along(m,o),v=(w-along(o,m)[1])/2;if(abs(u)>(m[3]+o[3])/2-1||v<-.1||v>7||v<.1&&(gone.has(o)||yellow.indexOf(o)>yellow.indexOf(m)))continue
  if(v>.6&&data.ground?.[0]&&leaving([[m[0]+v/2*cos(m[2]),m[1]-v/2*sin(m[2]),m[2]+PI/2,v,.12,1]],data.ground[0],floor(m[0]/500)*500,floor(m[1]/500)*500).size)continue // grass between them
  gone.add(m);break}
 // nor does the concrete strip beside a yellow line go on without it
 for(let m of [...gone])for(let o of data.marks)if(o[5]===3&&abs(sin(o[2]-m[2]))<.1){let [u,v]=along(m,o);if(abs(u)<m[3]/2+.3&&abs(v)<1)gone.add(o)}
 // the file has one street after the other, so a run of dashes is one street's: the one that most of them lie on
 let runs=[];for(let m of dashes){let l=runs.at(-1)?.at(-1);l&&hypot(l[0]-m[0],l[1]-m[1])<20&&cos(l[2]-m[2])>.9?runs.at(-1).push(m):runs.push([m])}
 for(let run of runs){let votes=new Map();for(let m of run){let c=under(m[0],m[1],m[2])?.c;if(c)votes.set(c,(votes.get(c)||0)+1)}
  let own=[...votes].sort((a,b)=>b[1]-a[1]||a[0].rank-b[0].rank)[0]?.[0];if(!own)continue
  for(let m of run)if(roadCells.at(m[0],m[1]).some(q=>{let o=q.chain;if(!o?.way||o===own||o.rank<own.rank)return false
   let a=piece(q),S=sin(a.r),C=cos(a.r),X=m[0]-a.a,Z=m[1]-a.b,t=X*S+Z*C;return cos(a.r-m[2])>.93&&t>=0&&t<=a.l&&abs(X*C-Z*S)<o.w/2-.3}))gone.add(m)}
 // and where two runs come together, the first one's dashes stay
 runs.forEach((run,k)=>{for(let m of run)if(!gone.has(m)&&runs.slice(0,k).some(l=>l.some(o=>{if(gone.has(o)||cos(o[2]-m[2])<.93)return false;let [u,v]=along(m,o);return abs(u)<(m[3]+o[3])/2-.3&&abs(v)<1.6})))gone.add(m)})
 if(gone.size)data.marks=data.marks.filter(m=>!gone.has(m))}
CITY.lanes={
 crossings(data,i,j){
  let marks=data.marks;if(!marks?.length)return
  if(!rows)network()
  let bar=m=>!m[5]&&m[4]>=.12&&m[4]<=.2&&m[3]>3&&athwart(m),stripe=m=>!m[5]&&m[4]>=.5&&m[4]<=.65&&m[3]>1.5&&m[3]<5
  // the crossings: their middle, the heading of the road, from where to where they go to its left, and what they are painted with
  let list=[],used=new Set(),alone=[] // alone: one line of a crossing without the other
  for(let hand of [true,false])for(let m of marks){if(used.has(m)||!!m[6]!==hand||!bar(m)&&!stripe(m))continue
   if(bar(m)){
    let o=marks.find(o=>o!==m&&!used.has(o)&&bar(o)&&!!o[6]===hand&&abs(sin(o[2]-m[2]))<.1&&abs(o[3]-m[3])<2&&(d=>d>1.8&&d<4.5)(abs((o[0]-m[0])*cos(m[2])-(o[1]-m[1])*sin(m[2])))&&abs((o[0]-m[0])*sin(m[2])+(o[1]-m[1])*cos(m[2]))<1.5)
    if(!o){ // its other line is in the next square
     let k=hand?0:[2.6,-2.6].find(k=>floor((m[0]+k*cos(m[2]))/500)!==i||floor((m[1]-k*sin(m[2]))/500)!==j)
     if(!k){if(!hand&&m[4]===.12&&m[3]>4)alone.push(m);continue}
     o=[m[0]+k*cos(m[2]),m[1]-k*sin(m[2]),...m.slice(2)];(data.beyond??=[]).push(o);used.add(m)
     list.push({x:(m[0]+o[0])/2,z:(m[1]+o[1])/2,r:m[2]-PI/2,from:-m[3]/2,to:m[3]/2,deep:1.3,of:[m,o],hand,cut:true});continue} // cut: the next square has to come to the same end
    used.add(m);used.add(o);list.push({x:(m[0]+o[0])/2,z:(m[1]+o[1])/2,r:m[2]-PI/2,from:-m[3]/2,to:m[3]/2,deep:1.3,of:[m,o],hand});continue}
   let S=sin(m[2]),C=cos(m[2]),all=[m],at=o=>[(o[0]-m[0])*C-(o[1]-m[1])*S,(o[0]-m[0])*S+(o[1]-m[1])*C]
   for(let k=0;k<all.length;k++)for(let o of marks)if(!all.includes(o)&&stripe(o)&&!!o[6]===hand&&abs(sin(o[2]-m[2]))<.1&&hypot(o[0]-all[k][0],o[1]-all[k][1])<1.5)all.push(o)
   for(let o of all)used.add(o);if(all.length<3)continue
   let v=all.map(o=>at(o)[0]),mid=(min(...v)+max(...v))/2;list.push({x:m[0]+mid*C,z:m[1]-mid*S,r:m[2],from:min(...v)-mid-.3,to:max(...v)-mid+.3,deep:m[3]/2,of:all,hand})}
  // one in a place: those by hand stay, and of the others the first
  let gone=new Set(alone),stay=[]
  for(let [x,z,X,Z,r,len] of ELSEWHERE)if(floor(x/500)===i&&floor(z/500)===j)for(let k of [-1.3,1.3])(data.beyond??=[]).push([X+k*cos(r),Z-k*sin(r),r,len,.12,0]) // for the stop line, which comes before it
  for(let q of list){
   let far=o=>{let dx=q.x-o.x,dz=q.z-o.z,v=dx*cos(o.r)-dz*sin(o.r),u=dx*sin(o.r)+dz*cos(o.r),half=(q.to-q.from)/2;return abs(sin(q.r-o.r))<.4&&abs(u)<q.deep+o.deep+.3&&min(v+half,o.to)-max(v-half,o.from)>.4*min(2*half,o.to-o.from)}
   let onto=o=>q.of.some(m=>bar(m)&&o.of.some(n=>{if(!bar(n))return false // two of them can lie across each other where streets meet at a slant
    let c=sin(m[2])*cos(n[2])-cos(m[2])*sin(n[2]),dx=n[0]-m[0],dz=n[1]-m[1];return abs(c)>.1&&abs((dx*cos(n[2])-dz*sin(n[2]))/c)<m[3]/2-.4&&abs((dx*cos(m[2])-dz*sin(m[2]))/c)<n[3]/2-.4}))
   if(!q.hand&&(stay.some(far)||stay.some(onto)||ELSEWHERE.some(([x,z])=>hypot(q.x-x,q.z-z)<3))){for(let m of q.of)gone.add(m);continue}
   stay.push(q)}
  // They reach the kerb on both sides. Where the two halves of a road have one surface, people cross both
  let kerb=(x,z,s,c)=>{let best=1e9;for(let l of data.curbs||[])for(let i=1;i<l.length;i++){ // how far it is to the next one that way
   let [a,b]=l[i-1],[u,v]=l[i];if(min(a,u)>x+30||max(a,u)<x-30||min(b,v)>z+30||max(b,v)<z-30)continue
   let p=u-a,q=v-b,d=s*q-c*p;if(abs(d)<1e-6)continue
   let t=((a-x)*q-(b-z)*p)/d,k=((a-x)*c-(b-z)*s)/d;if(k>=0&&k<=1&&t>-1&&t<best)best=t}return best}
  let more=[]
  for(let q of stay){if(q.hand||gone.has(q.of[0]))continue
   let S=sin(q.r),C=cos(q.r),half=otherHalf(q.x,q.z,q.r),over=half?half.v+sign(half.v)*half.w/2:0,grown=[0,0] // over: where the other half ends
   for(let side of [1,-1]){
   let end=side>0?q.to:-q.from,most=over*side>0?abs(over)-end+1:8,near=q.cut&&over*side>0?1e9:kerb(q.x+side*end*C,q.z-side*end*S,side*C,-side*S),reach=near<=most?near-.2:over*side>0?abs(over)-.2-end:0,edge=side*(end+reach)
   let X=q.x+side*(end+reach/2)*C,Z=q.z-side*(end+reach/2)*S
   if(reach<.5||reach>3&&!(over*side>0&&near>most)&&roadCells.at(X,Z).some(s=>s.w>=LEAST&&abs(sin(s.r-q.r))>.35&&away(s,X,Z)<s.w/2))continue // not into a side street
   // with a crossing of its own on the other half, this one's stands in for it
   let a=side>0?q.to:edge,b=side>0?edge:q.from
   if(stay.some(p=>p!==q&&p.hand&&hypot(p.x-(q.x+(a+b)/2*C),p.z-(q.z-(a+b)/2*S))<7))continue
   if(!CITY.lanes.tar([q.x+(a+b)/2*C,q.z-(a+b)/2*S,q.r+PI/2,b-a,.12,0],data,i,j))continue
   if(over*side>0&&stripe(q.of[0])&&data.ground?.[0]&&leaving([[q.x+(a+b)/2*C,q.z-(a+b)/2*S,q.r+PI/2,b-a-1,.12,1]],data.ground[0],i*500,j*500).size)continue // no stripes over an island
   for(let p of stay)if(p!==q&&!p.hand&&!gone.has(p.of[0])){let dx=p.x-q.x,dz=p.z-q.z,v=dx*C-dz*S,u=dx*S+dz*C;if(abs(u)<q.deep+p.deep+2.5&&v>a-1&&v<b+1&&abs(sin(p.r-q.r))<.4)for(let m of p.of)gone.add(m)}
   grown[side>0?1:0]=reach
   if(stripe(q.of[0]))for(let v=side>0?q.to+.9:q.from-.9;side>0?v<edge-.1:v>edge+.1;v+=1.2*side)more.push([q.x+v*C,q.z-v*S,q.r,q.of[0][3],q.of[0][4],0])}
   // one that would end in the middle of a wide junction, with tar and no kerb ahead, goes altogether
   if(!q.cut&&bar(q.of[0])&&[1,-1].some(side=>{if(grown[side>0?1:0])return false
    let v=(side>0?q.to:-q.from)+1.7,X=q.x+side*v*C,Z=q.z-side*v*S
    return kerb(q.x+side*(v-1.7)*C,q.z-side*(v-1.7)*S,side*C,-side*S)>2&&roadCells.at(X,Z).some(s=>s.w>=LEAST&&abs(sin(s.r-q.r))<.35&&away(s,X,Z)<s.w/2)&&!stay.some(p=>p!==q&&!gone.has(p.of[0])&&abs(sin(p.r-q.r))<.4&&hypot(p.x-X,p.z-Z)<(p.to-p.from)/2+1)})){for(let m of q.of)gone.add(m);continue}
   let [a,b]=grown;if(a+b&&bar(q.of[0]))for(let m of q.of){gone.add(m);let k=cos(m[2]-q.r-PI/2)<0?-1:1,mid=k*(b-a)/2;let l=[m[0]+mid*sin(m[2]),m[1]+mid*cos(m[2]),m[2],m[3]+a+b,...m.slice(4)],n=data.beyond?.indexOf(m)??-1;if(n<0)more.push(l);else data.beyond[n]=l}}
  // where a street is narrower than the map says, a crossing doesn't begin on the pavement
  if(data.ground?.[0])for(let q of stay)if(!q.hand&&!q.cut&&bar(q.of[0])&&!q.of.some(m=>gone.has(m))){
   let off=leaving(q.of,data.ground[0],i*500,j*500);if(!q.of.every(m=>(off.get(m)?.size||0)>.2*(parts(m)+1)))continue
   for(let m of q.of)gone.add(m);more.push(...onTheTar(q.of,data.ground[0],i*500,j*500,false).filter(m=>m[3]>3))}
  if(!gone.size&&!more.length)return
  data.marks=[...marks.filter(m=>!gone.has(m)),...more]},
 tile(area,i,j,data){
  if(!data.marks)return
  if(!rows)network()
  let list=byArea.get(area)?.filter(Boolean)||[],x0=i*500,z0=j*500,inside_=(x,z)=>x>=x0&&x<x0+500&&z>=z0&&z<z0+500
  let kept=measured(area).filter(o=>o.p.some((q,k)=>k&&max(q[0],o.p[k-1][0])>x0-9&&min(q[0],o.p[k-1][0])<x0+509&&max(q[1],o.p[k-1][1])>z0-9&&min(q[1],o.p[k-1][1])<z0+509))
  if(kept.length)for(let m of data.marks)if(!across(m)&&kept.some(o=>{let [d,,r]=beside(o,m[0],m[1]);return d<o.w/2+2&&abs(sin(r-m[2]))<.35}))m[6]=1
  // where the file itself has lines measured by hand, as on Main Road in Claremont (tools/main_road.py), none are added
  let there=byHand9(data.marks)
  let old=data.marks.filter(m=>!m[6]&&ours(m)),has=new Map()
  let here=list.filter(o=>o.w>=7&&o.p.some((q,k)=>k&&max(q[0],o.p[k-1][0])>x0&&min(q[0],o.p[k-1][0])<x0+500&&max(q[1],o.p[k-1][1])>z0&&min(q[1],o.p[k-1][1])<z0+500))
  let boxes=here.map(o=>[min(...o.p.map(q=>q[0])),min(...o.p.map(q=>q[1])),max(...o.p.map(q=>q[0])),max(...o.p.map(q=>q[1]))])
  for(let m of old){let best=null,least=.35 // which street a line in the file belongs to
   here.forEach((o,k)=>{let b=boxes[k],[x,z]=m;if(x<b[0]-8||x>b[2]+8||z<b[1]-8||z>b[3]+8)return
    let [,v,r]=beside(o,x,z),e=m[5]?m[4]===.12?o.w/2-.7:o.w/2-.35:o.way?o.w/6:0,d=abs(abs(v)-e)+abs(sin(r-m[2]))*3;if(d<least){least=d;best=[o,v]}})
   if(best){let [o,v]=best,s=has.get(o);s||has.set(o,s=new Set());s.add(m[5]?m[4]===.12?'edges':v>0?'left':'right':'line')}}
  let lines=[],firm=[],split=[]
  for(let c of new Set(here.map(o=>o.chain))){
   if(!c.edged&&c.rows.some(({o})=>has.get(o)?.size&&[...has.get(o)].some(k=>k!=='line'))){c.edged=true;c.lines=null}
   c.lines??lay(c)
   let mine=c.rows.filter(q=>q.o.area===area),painted=(q,k)=>q&&has.get(q.o)?.has(k)
   for(let l of c.lines){if(!inside_(l[0],l[1]))continue
    let q=mine.find(q=>l[7]>=q.from-.01&&l[7]<=q.to+.01);if(!q||kept.includes(q.o)||there(l))continue
    let n=c.rows.indexOf(q),kind=l[6],on=k=>painted(q,k)||[n-1,n+1].some(m=>painted(c.rows[m],k)&&q.to-q.from<60)
    if(kind===0?on('line'):kind===1?true:kind===7?!kerbed(l,data.curbs||[]):kind<4?on('edges'):on(kind===5?'left':'right')){let m=l.slice(0,6);if(l[8])m.push(0,1);laidHere.add(m);lines.push(m);if(kind===1)firm.push(m);if(kind===7)split.push(m)}}} // the eighth value: 1 for a solid line between two lanes that go the same way
  // at a fork the line between the two halves can reach past the end of the middle line that it goes on from
  for(let l of split){let from=-l[3]/2,to=l[3]/2,s=sin(l[2]),c=cos(l[2])
   for(let m of firm){let dx=m[0]-l[0],dz=m[1]-l[1],t=dx*s+dz*c,k=m[3]/2;if(abs(dx*c-dz*s)>.35||abs(sin(l[2]-m[2]))>.2||t-k>=to||t+k<=from)continue;if(t<(from+to)/2)from=max(from,t+k);else to=min(to,t-k)}
   if(to-from<l[3]-.01){let mid=(from+to)/2;if(to-from<.3)lines.splice(lines.indexOf(l),1);else{l[0]+=mid*s;l[1]+=mid*c;l[3]=to-from}}}
  // no solid line right beside one of the median in the file
  {let median=data.marks.filter(m=>m[4]===.14&&m[3]>3);if(median.length)lines=lines.filter(l=>l[5]||l[3]===1.5||l[3]===3||!median.some(m=>{let dx=m[0]-l[0],dz=m[1]-l[1],s=sin(l[2]),c=cos(l[2]);return abs(sin(m[2]-l[2]))<.15&&abs(dx*s+dz*c)<(m[3]+l[3])/2-.5&&abs(dx*c-dz*s)<1.4}))}
  // where one street goes on in another, the solid middle lines of both end in the same place
  meetEnds(firm,.7)
  data.marks=[...data.marks.filter(m=>m[6]||!ours(m)),...lines]
  if(!MEASURED[area])merged(data) // Main Road there has yellow lines along both kerbs
  // the arrows, each with the lines beside it
  data.arrows=[];for(let c of new Set(here.map(o=>o.chain)))for(let [x,z,r,way,yellow,s] of c.arrows||[])if(inside_(x,z)&&c.rows.some(q=>q.o.area===area&&!ARROWED[area]?.includes(q.o.name)&&s>=q.from-.01&&s<=q.to+.01))data.arrows.push([x,z,r,way,yellow,lines.filter(l=>hypot(l[0]-x,l[1]-z)<4.5)])
  let own=pointers(data);data.arrows=[...data.arrows.filter(([x,z,r])=>!own.some(m=>{let dx=m[0]-x,dz=m[1]-z;return cos(m[2]-r)**2>.85&&abs(dx*sin(r)+dz*cos(r))<40&&abs(dx*cos(r)-dz*sin(r))<8})),...own]
  // and no car is parked in a lane
  if(data.cars)data.cars=data.cars.filter(([x,z,r])=>{let u=under(x,z,r)||under(x,z,r+PI);if(!u?.c.track)return true
   let {c,s,y,v}=u;if(!c.way&&v<0){y=1-y;v=-v}let q=c.track[y]&&knot(c.track[y],s);return !q||q[1]<(c.way?2:1)||v>q[3]+.6||v<q[3]-q[1]*q[2]-.6})},
 clear(data,i,j){
  if(!data.marks)return
  let lane=m=>!m[6]&&(m[4]===.11&&!m[5]||m[4]===.12&&!m[5]&&!across(m)||m[5]===1&&m[4]<=.12),lines=data.marks.filter(lane),rest=data.marks.filter(m=>!lane(m))
  // the streets modelled by hand have painted theirs by now
  {let there=byHand9(rest);lines=lines.filter(l=>!laidHere.has(l)||!there(l))}
  meetEnds(lines.filter(l=>!laidHere.has(l)&&l[4]===.12&&!l[5]&&l[3]>1.6),.45)
  let left=new Set(lines);lines=[...lines,...joined(lines,rest)]
  if(data.ground?.[0])lines=[...lines.filter(l=>!laidHere.has(l)),...onTheTar(lines.filter(l=>laidHere.has(l)),data.ground[0],i*500,j*500)]
  // a stop line reaches to the middle line, wherever that is
  rest=rest.map(b=>{if(b[6]||!across(b)||!(b[4]>.28&&b[4]<.35))return b
   let u=under(b[0],b[1],b[2]-PI/2),h=u&&!u.c.way&&u.c.stops?.find(h=>h.y===u.y&&h.q.mid!==undefined&&abs(h.s-u.s)<25);if(!h)return b
   let [mid,len]=CITY.stopSpan({w:u.c.w,mid:h.q.mid}),d=mid-u.v;return [b[0]+d*sin(b[2]),b[1]+d*cos(b[2]),b[2],len,...b.slice(4)]})
  // only those on their own side of the middle line stop
  rest=rest.map(b=>{let part=!b[6]&&across(b)&&b[4]>.28&&b[4]<.35&&half(b,lines);if(!part)return b;let [x,z,r,,...more]=b,m=(part[0]+part[1])/2;return [x+m*sin(r),z+m*cos(r),r,part[1]-part[0],...more]})
  // where a street modelled by hand is narrower than the map says, none lies on its pavement
  if(data.ground?.[0]){let short=b=>!b[6]&&across(b)&&b[4]>.28&&b[4]<.35;rest=[...rest.filter(b=>!short(b)),...onTheTar(rest.filter(short),data.ground[0],i*500,j*500,false)]}
  let stop=([x,z,q])=>{let [mid,len]=CITY.stopSpan(q);return [x+mid*cos(q.r),z-mid*sin(q.r),q.r+PI/2,len,.3,0]}
  for(let o of data.stops||[]){let part=half(stop(o),lines),[mid]=CITY.stopSpan(o[2]);if(part)o[2].span=part.map(t=>mid+t)}
  // where the two halves of a road come to a junction at different angles, their stop lines end where they would cross
  {let short=rest.filter(b=>!b[6]&&across(b)&&b[4]>.28&&b[4]<.35)
   for(let a of short)for(let b of short){if(a===b||hypot(a[0]-b[0],a[1]-b[1])>9)continue
    let q=sin(a[2])*cos(b[2])-cos(a[2])*sin(b[2]),dx=b[0]-a[0],dz=b[1]-a[1];if(abs(q)<.1)continue
    let t=[(dx*cos(b[2])-dz*sin(b[2]))/q,(dx*cos(a[2])-dz*sin(a[2]))/q];if([a,b].some((l,k)=>abs(t[k])>l[3]/2-.3))continue
    ;[a,b].forEach((l,k)=>{let w=t[k]>0?-1:1,len=abs(t[k])+l[3]/2-.25,m=t[k]+w*(.25+len/2);l[0]+=m*sin(l[2]);l[1]+=m*cos(l[2]);l[3]=len})}}
  let bars=[...rest.filter(across),...(data.stops||[]).map(stop),...ELSEWHERE.filter(([x,z])=>floor(x/500)===i&&floor(z/500)===j).map(([,,...b])=>[...b,0])]
  for(let b of [...bars])if(b[4]===.12&&!bars.some(o=>o!==b&&o[4]===.12&&hypot(o[0]-b[0],o[1]-b[1])<3.5))for(let k of [-2.6,2.6])bars.push([b[0]+k*cos(b[2]),b[1]-k*sin(b[2]),...b.slice(2)]) // the other line of this crossing is in the next square
  // and none runs on between the two lines of a crossing
  for(let b of [...bars])if(b[4]===.12&&b[3]>3&&athwart(b)){let o=bars.find(o=>o!==b&&o[4]===.12&&abs(sin(o[2]-b[2]))<.1&&(d=>d>.8&&d<4.5)((o[0]-b[0])*cos(b[2])-(o[1]-b[1])*sin(b[2]))&&abs((o[0]-b[0])*sin(b[2])+(o[1]-b[1])*cos(b[2]))<1.5);if(o)bars.push([(b[0]+o[0])/2,(b[1]+o[1])/2,b[2],b[3],hypot(o[0]-b[0],o[1]-b[1]),0])}
  for(let b of bars)lines=lines.flatMap(l=>hypot(l[0]-b[0],l[1]-b[1])<(l[3]+max(b[3],b[4]))/2+1?trim(l,b):[l])
  // and those by hand end at a zebra and at a crossing from the map as well
  {let hand=m=>m[6]&&m[3]>1.4&&(m[4]<.13&&m[5]<2||m[5]===3)&&!across(m),stripes=bars.filter(b=>b[4]>.4&&b[4]<.7&&!b[5]||b[4]===.12&&!b[6])
   if(stripes.length)rest=rest.flatMap(m=>{if(!hand(m))return [m];let l=[m];for(let b of stripes)if(hypot(m[0]-b[0],m[1]-b[1])<(m[3]+max(b[3],b[4]))/2+1)l=l.flatMap(q=>trim(q,b));return l})
   // nor does a dash run through a stop line
   let stops=bars.filter(b=>b[4]>.28&&b[4]<.35&&!b[5]);if(stops.length)rest=rest.filter(m=>!(m[6]&&!m[5]&&m[3]>1.4&&m[3]<3.2&&m[4]<.13&&!across(m)&&stops.some(b=>trim(m,b)[0]!==m)))}
  // stop lines are as thick as each other everywhere, those by hand too
  data.marks=[...rest.map(b=>!b[5]&&b[4]>.2&&b[4]<.45&&b[3]>1.5?[...b.slice(0,4),.3,...b.slice(5)]:b),...lines]
  if(!data.arrows)return
  data.arrows=settle(data.arrows.filter(a=>!a[5].length||a[5].some(l=>left.has(l))),bars) // a street modelled by hand has lines of its own, and arrows too if it has any
  if(data.ground?.[0]){let on=data.arrows.map(a=>[a[0],a[1],a[2],tall(a[3])]),off=leaving(on,data.ground[0],i*500,j*500);data.arrows=data.arrows.filter((_,k)=>!off.has(on[k]))}},
 tar(l,data,i,j){return !data.ground?.[0]||(leaving([l],data.ground[0],i*500,j*500).get(l)?.size||0)<=parts(l)/4},
 core(paint,painted){
  if(!rows)network()
  let bars=bucket(12),arrows=[];for(let b of painted)if(b[4]>.25&&b[4]<.7){let m=max(b[3],b[4])/2+4;bars.add(b[0]-m,b[1]-m,b[0]+m,b[1]+m,b)}
  for(let c of chains){let mine=c.rows.filter(q=>q.o.area==='core');if(!mine.length||c.w<7)continue
   for(let l of lay(c)){if(!mine.some(q=>l[7]>=q.from&&l[7]<=q.to)||l[6]===7&&kerbed(l,curbs))continue;let list=[l];for(let b of bars.at(l[0],l[1]))list=list.flatMap(q=>trim(q,b));for(let q of list)paint(...q.slice(0,6))}
   for(let a of c.arrows||[])if(mine.some(q=>a[5]>=q.from&&a[5]<=q.to))arrows.push(...settle([a],bars.at(a[0],a[1])))
   c.lines=c.arrows=null}
  return arrows},
 // How the lanes lie for a driver at x, z who looks along r: how far to the left of the middle of the street the lane is that cars keep to, how many
 // lanes go that way and how wide they are. null where the street has only one each way.
 place(x,z,r){
  if(!rows)network()
  let u=under(x,z,r);if(!u||u.c.w<7)return null
  let {c,s,y}=u;if(!c.track)lay(c);return c.track[y]&&knot(c.track[y],s)},
 get chains(){if(!rows)network();return chains},lay,look}
}
