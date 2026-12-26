'use strict'
// Stop streets, for the whole map. Where a smaller street meets a bigger one without traffic lights or a circle, it gets
// a stop line, STOP on the road and a red sign on the left kerb. Nothing is set up by hand for a district: a street that
// is added to a table later has its stops from then on. Where OpenStreetMap has the stops of a crossing
// (city/stops-data.js), those count, and the rule only fills in what it leaves open.
//   CITY.stops()        every way into a junction: {x, z, r, w, name, on, stop, light, yields}. x, z is the middle of the
//                       street where the line goes and r the heading of those who arrive there; stop is true or false
//                       painted: the street was modelled by hand and has the line and the word already, but not the sign
//   CITY.stopAt(x,z,r)  the stop line that a driver at x, z with heading r is coming to or stands at, or undefined
{
const {min,max,abs}=Math,head=(a,b)=>Math.atan2(b[0]-a[0],b[1]-a[1]),turn=(a,b)=>Math.atan2(sin(b-a),cos(b-a))
const LEAST=5 // the narrowest street that counts; anything less is a service lane or a drive
const FREE=1.8 // from the edge of the bigger street to the line
const gap=(x,z,a,b)=>{let dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return [hypot(a[0]+t*dx-x,a[1]+t*dz-z),t]}
let all=null,cells=null,marked=null,ways=null // ways: the numbers of the one-way streets of the areas
function mapped(){ // what the map has, by place
 if(marked)return marked
 marked={};for(let k in CITY.mappedStops){let l=CITY.mappedStops[k],b=marked[k]=bucket(30);for(let i=0;i<l.length;i+=2)b.add(l[i],l[i+1],l[i],l[i+1],[l[i],l[i+1]])}
 for(let [x,z] of CITY.ownStops||[])marked.stop.add(x,z,x,z,[x,z]) // seen by whoever modelled the street
 return marked}
// The pieces of street near a spot come from roadCells, which the whole game shares. How far is it to one, and which way does it go?
const off=(x,z,s)=>gap(x,z,[s.X,s.Z],[s.u,s.v]),wayOf=s=>s.id<1e5?oneWayAt((s.X+s.u)/2,(s.Z+s.v)/2,s.r):ways.has(s.id)?1:0
// Does the spot lie on a street that is crossed there? r is the heading of the street it belongs to, id its name, or its number if it has none.
const crossed=(x,z,r,id,room=0)=>roadCells.at(x,z).some(s=>s.w>=LEAST&&(s.n||s.id)!==id&&abs(sin(s.r-r))>=.5&&off(x,z,s)[0]<s.w/2+room)
function around(k,x,z,r){let out=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(let q of mapped()[k].at(x+i*30,z+j*30))if(hypot(q[0]-x,q[1]-z)<r)out.push(q);return out}
CITY.lightsAt=(x,z,r=26)=>around('lights',x,z,r).length>0

// ---------------------------------------------------------------- the streets and where they meet
function network(){
 let rows=[],pieces=bucket(40),corners=new Map(),nodes=new Map(),edges=[],long=new Map()
 const key=q=>Math.round(q[0]*10)*1e6+Math.round(q[1]*10),hold=q=>{let k=key(q),l=corners.get(k);l?l.push(q):corners.set(k,[q]);return q},uses=q=>corners.get(key(q)).length
 ways=new Set()
 R.forEach(([name,w,p],id)=>{if(w>=LEAST)rows.push({id:name||id,name,w,p,way:p.slice(1).map((q,i)=>oneWayAt((q[0]+p[i][0])/2,(q[1]+p[i][1])/2,head(p[i],q)))})})
 let had=new Set()
 for(let a of CITY.areas)for(let [k,[name,w,p,way]] of a.R.entries())if(w>=LEAST){ // two areas can both hold a piece of street: it counts once
  let id=1e5+a.firstStreet+k,part=[p[0]],put=()=>{if(part.length>1)rows.push({id:name||id,name,w,p:part,way:part.slice(1).fill(way?1:0),area:a.name})}
  if(way)ways.add(id)
  for(let i=1;i<p.length;i++){let k=[key(p[i-1]),key(p[i])].sort().join();if(had.has(k)){put();part=[p[i]]}else{had.add(k);part.push(p[i])}}
  put()}
 // Streets often meet where one of them has no corner, or neither: they get one there.
 const cut=(s,t,q)=>(s.o.cuts??=[]).push([s.i+t,hold([...q])])
 for(let o of rows){
  o.p=o.p.map(q=>hold([...q]))
  for(let i=1;i<o.p.length;i++){
   let a=o.p[i-1],b=o.p[i],s={o,i,a,b,l:hypot(b[0]-a[0],b[1]-a[1])},box=[min(a[0],b[0])-2,min(a[1],b[1])-2,max(a[0],b[0])+2,max(a[1],b[1])+2]
   for(let X=Math.floor(box[0]/40);X<=box[2]/40;X++)for(let Z=Math.floor(box[1]/40);Z<=box[3]/40;Z++)for(let q of pieces.at(X*40+1,Z*40+1))if(q.o!==o){ // two that cross between their corners
    let ux=b[0]-a[0],uz=b[1]-a[1],vx=q.b[0]-q.a[0],vz=q.b[1]-q.a[1],D=ux*vz-uz*vx;if(abs(D)<.35*s.l*q.l)continue
    let dx=q.a[0]-a[0],dz=q.a[1]-a[1],t=(dx*vz-dz*vx)/D,u=(dx*uz-dz*ux)/D,x=a[0]+t*ux,z=a[1]+t*uz
    if(min(t,1-t)*s.l<=1.5||min(u,1-u)*q.l<=1.5||Math.floor(x/40)!==X||Math.floor(z/40)!==Z)continue
    cut(s,t,[x,z]);cut(q,u,[x,z])}
   pieces.add(...box,s)}}
 for(let o of rows)for(let [e,q] of o.p.entries()){
  let on=new Map(),end=!e||e===o.p.length-1
  for(let s of pieces.at(...q))if(s.o!==o){let [d,t]=gap(...q,s.a,s.b);if(d<(on.get(s.o)?.d??1.5)&&(end||abs(sin(head(s.a,s.b)-head(o.p[e-1],o.p[e+1])))>.35))on.set(s.o,{d,s,t})}
  for(let [r,{s,t}] of on){
   let k=key(q);if(r.p.some(c=>key(c)===k)||r.cuts?.some(([,c])=>key(c)===k))continue
   let near=t*s.l<1.5?s.a:(1-t)*s.l<1.5?s.b:null,[x,z]=near||[s.a[0]+t*(s.b[0]-s.a[0]),s.a[1]+t*(s.b[1]-s.a[1])],all=corners.get(k)
   corners.delete(k);for(let c of all){c[0]=x;c[1]=z;hold(c)}
   if(!near)cut(s,t,q)}}
 for(let o of rows)if(o.cuts)for(let [k,q] of o.cuts.sort((a,b)=>b[0]-a[0])){let i=Math.floor(k);o.p.splice(i,0,q);o.way.splice(i-1,0,o.way[i-1])}
 const node=q=>{let k=key(q),n=nodes.get(k);if(!n)nodes.set(k,n={x:q[0],z:q[1],ends:[]});return n}
 for(let o of rows){
  let line=[o.p[0]],len=0,way=0,total=0
  for(let i=1;i<o.p.length;i++){
   let q=o.p[i],l=hypot(q[0]-o.p[i-1][0],q[1]-o.p[i-1][1]);line.push(q);len+=l;total+=l;way+=l*o.way[i-1]
   if(uses(q)<2&&i<o.p.length-1)continue
   if(len>.05){let e={o,p:line,len,way:abs(way)>.5*len?Math.sign(way):0,a:node(line[0]),b:node(q)};edges.push(e);e.a.ends.push(e);e.b.ends.push(e)}
   line=[q];len=way=0}
  if(total<130&&o.p.length>5&&hypot(o.p[0][0]-line[0][0],o.p[0][1]-line[0][1])<.5)for(let e of edges)if(e.o===o){e.ring=true;rings.push(e.p)} // a whole circle that is one street in the table
  // or one of its halves
  if(total<130&&o.p.length>5&&o.way.every(w=>w)){let bent=0;for(let i=2;i<o.p.length;i++)bent+=turn(head(o.p[i-2],o.p[i-1]),head(o.p[i-1],o.p[i]));if(abs(bent)>2.4&&total/abs(bent)<22)for(let e of edges)if(e.o===o){e.ring=true;rings.push(e.p)}}
  long.set(o.id,(long.get(o.id)||0)+total)}
 // the ring of a traffic circle: one way, short, and always bending the same way. Slip roads are like that too, and nobody stops there either, nor at the end of any other one-way street without a name.
 for(let e of edges)if(e.way&&e.len<130){let sum=0,bent=0;for(let i=2;i<e.p.length;i++){let t=turn(head(e.p[i-2],e.p[i-1]),head(e.p[i-1],e.p[i]));sum+=t;bent+=abs(t)}e.ring||=bent>.5&&abs(sum)>.8*bent&&e.len/bent<34}
 for(let e of edges)if(e.ring&&e.way&&[e.a,e.b].every(n=>n.ends.some(o=>o!==e&&o.ring)))rings.push(e.p) // part of a circle, and no slip road
 return {nodes,edges,long}}

// ---------------------------------------------------------------- who stops
function plan(){
 let {nodes,edges,long}=network(),joins=new Map()
 // Junctions a few metres apart, as where both halves of a wide road are crossed, are one: nobody stops in the middle.
 const top=n=>{while(n.up)n=n.up;return n}
 for(let n of nodes.values())n.box=[n.x,n.z,n.x,n.z]
 for(let e of edges.filter(e=>e.len<16&&e.a.ends.length>2&&e.b.ends.length>2).sort((a,b)=>a.len-b.len)){
  let a=top(e.a),b=top(e.b);if(a===b){e.within=true;continue}
  let A=a.box,B=b.box,box=[min(A[0],B[0]),min(A[1],B[1]),max(A[2],B[2]),max(A[3],B[3])];if(hypot(box[2]-box[0],box[3]-box[1])>34)continue
  b.up=a;a.box=box;e.within=true}
 for(let e of edges)if(!e.within)for(let from of e.a===e.b?[true]:[true,false]){
  let n=top(from?e.a:e.b),p=from?e.p:[...e.p].reverse(),i=1,s=0;while(i<p.length-1&&(s+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))<8)i++
  if(!joins.has(n))joins.set(n,[]);joins.get(n).push({e,o:e.o,p,out:head(p[0],p[i]),comes:!e.way||e.way>0!==from,goes:!e.way||e.way>0===from})}
 // Nobody stops in a traffic circle, nor where a road only parts into its two halves or they come together again, nor where
 // one-way streets run into each other at a slant. Gives back the arms of those who just drive on there.
 const straight=(a,b,most)=>PI-abs(turn(a.out,b.out))<most
 const drivers=(arms,main)=>{
  let whole=main.find(a=>!a.e.way),from=arms.filter(a=>a.e.way&&a.comes),to=arms.filter(a=>a.e.way&&a.goes)
  if(whole){for(let a of from)for(let b of to)if(straight(a,whole,1)&&straight(b,whole,1)&&[whole,b].some(o=>o.o.id===a.o.id))return [whole,a]}
  else if(arms.length===3&&arms.every(a=>a.e.way&&!a.e.ring)&&from.every(a=>to.every(b=>straight(a,b,.6))))return from
  return []}
 all=[]
 for(let [n,arms] of joins){if(arms.length<3)continue
  // The street that goes on is the widest and straightest way through, and of two alike the longer street.
  let x=(n.box[0]+n.box[2])/2,z=(n.box[1]+n.box[3])/2,best=null
  arms.forEach((A,i)=>{for(let B of arms.slice(0,i)){if(!(A.comes&&B.goes||B.comes&&A.goes))continue
   let bend=PI-abs(turn(A.out,B.out)),same=A.o.id===B.o.id,far=min(long.get(A.o.id),long.get(B.o.id)),score=3*min(A.o.w,B.o.w)-bend*(same?5:12)+(same?4:0)+min(4,Math.log2(1+far/200))
   if(!best||score>best.score)best={score,arms:[A,B]}}})
  if(!best)continue
  // the lights of the next junction are not this one's
  let on=drivers(arms,best.arms),every=around('all',x,z,3).length>0,lit=CITY.lightsAt(x,z,on.length&&arms.length===3?3:26),ring=arms.some(a=>a.e.ring),list=[]
  for(let a of arms){if(!a.comes)continue
   let main=best.arms.includes(a),free=(a.e.ring||on.includes(a))&&!lit,across=arms.filter(b=>b!==a&&(abs(sin(b.out-a.out))>.3||!main&&best.arms.includes(b)))
   let clear=(x,z,r)=>!crossed(x,z,r,a.o.id,FREE)&&across.every(b=>{for(let i=1;i<b.p.length&&i<8;i++)if(gap(x,z,b.p[i-1],b.p[i])[0]<b.o.w/2+FREE)return false;return true})
   let far=0,at=null;for(;far<22&&far<a.e.len-5;far+=.5){at=spot(a.p,far);if(clear(...at))break;at=null}
   let none=!at;if(none){if(!free)continue;at=spot(a.p,far=0)}
   let [X,Z,r]=at
   let own=k=>around(k,X,Z,k==='lights'?18:15).some(m=>{let d=hypot(m[0]-a.p[0][0],m[1]-a.p[0][1]);return d>1.5&&!(free&&d>a.e.len/2)&&a.p.some((c,i)=>i&&gap(...m,a.p[i-1],c)[0]<2.7)})
   let light=lit||own('lights'),yields=own('yields'),mapped=!none&&(every&&!light||own('stop')||own('all'))
   let rule=!main&&!free&&!light&&!yields&&!ring&&!(a.e.way&&!a.o.name)&&best.arms.every(b=>abs(turn(a.out,b.out))>.6)
   list.push({out:a.out,rule,q:{x:X,z:Z,r,w:a.o.w,way:!!a.e.way,name:a.o.name,on:best.arms[0].o.name||best.arms[1].o.name,area:a.o.area,p:begin(a.p),len:a.e.len,far,ring:!!a.e.ring,light,yields,mapped,through:free&&!light&&!mapped&&(!!a.e.ring||!yields),stop:false,post:null,span:null}})}
  let known=list.filter(o=>o.q.mapped) // where the map has some of the stops, the rule only adds the one on the other side
  for(let {q,rule,out} of list){q.stop=q.mapped||rule&&(!known.length||known.some(k=>abs(turn(k.out,out))>2.4));all.push(q)}}
 // a line further back than the corner, as seen from above: [x, z of the junction, the heading of those who arrive, how many metres before it]
 for(let [x,z,r,far] of CITY.laterStops||[]){let q=all.find(q=>hypot(q.x-x,q.z-z)<3&&cos(q.r-r)>.95);if(q){back(q,far-q.far);q.stop=true;q.through=q.yields=false}}
 let near=bucket(9);for(let q of all)if(q.stop){if(near.at(q.x,q.z).some(o=>hypot(o.x-q.x,o.z-q.z)<4.5))q.stop=false;else near.add(q.x-5,q.z-5,q.x+5,q.z+5,q)} // where two areas meet, both can have the street
 cells=bucket(20)
 for(let q of all){
  if(!q.area){let a=CITY.areas.find(a=>q.x>a.box[0]&&q.x<a.box[2]&&q.z>a.box[1]&&q.z<a.box[3]&&CITY.in(q.x,q.z,a.scene));if(a)q.area=a.name;else if(q.stop&&q.w<10)back(q,4)} // in Sea Point a crossing is painted in front of it
  if(q.stop)cells.add(q.x-14,q.z-14,q.x+14,q.z+14,q)}}
// the first 45 m of a street from a junction: nobody looks further, and the rest need not be kept
function begin(p){let i=1,s=0;while((s+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))<45&&i<p.length-1)i++;return p.slice(0,i+1)}
// the place so many metres along a line, with the heading back to its start
function spot(p,s){
 for(let i=1;i<p.length;i++){let [X,Z]=p[i-1],[u,v]=p[i],l=hypot(u-X,v-Z);if(s<=l||i===p.length-1){let t=l?min(s/l,1):0;return [X+(u-X)*t,Z+(v-Z)*t,Math.atan2(X-u,Z-v)]}s-=l}}
function back(q,s){if(q.far+s<q.len-5){q.far+=s;[q.x,q.z,q.r]=spot(q.p,q.far);q.post=null}} // further from the crossing
CITY.stops=()=>{if(!all)plan();return all}
CITY.stopAt=(x,z,r)=>{CITY.stops();return cells.at(x,z).find(q=>{if(cos(q.r-r)<.8)return false
 let dx=q.x-x,dz=q.z-z,on=dx*sin(q.r)+dz*cos(q.r);return on>-1.5&&on<14&&abs(dx*cos(q.r)-dz*sin(q.r))<q.w/2+.5})}

// ---------------------------------------------------------------- on the road
// The sign stands on the left kerb, a little before the line.
// Where that is in the road that is crossed at a slant, on the tar, or in a house, it stands further back or further out.
// On a divider, where a street goes through it, it stands in the middle (CITY.middle in city/pavement.js).
const SPOTS=[0,.6,1.2,1.8,2.4].flatMap(o=>[0,.8,1.6,2.4,3.2,4,4.8].map(s=>[.6+s,.6+o,s+1.6*o])).sort((a,b)=>a[2]-b[2])
const post=(q,tar)=>{
 if(!q.post){let at=([s,o])=>[q.x-s*sin(q.r)+(q.w/2+o)*cos(q.r),q.z-s*cos(q.r)-(q.w/2+o)*sin(q.r)];q.post=at(SPOTS.find(p=>roadAt(...at(p))[0]>.4&&!tar?.(...at(p))&&!houseAt(...at(p)))||SPOTS[0])
  if(tar&&CITY.median(...q.post))q.post=CITY.middle(...q.post,tar,7)||q.post}
 return q.post}
// Some streets are modelled by hand with their stops: city/finsbury.js and others say where, and nothing is drawn twice.
const byHand=q=>(CITY.ownStops||[]).some(([x,z])=>hypot(x-q.x,z-q.z)<9)
CITY.coreStops=()=>CITY.stops().filter(q=>q.stop&&!q.area&&!byHand(q)&&!CITY.has(q.x,q.z))
CITY.stopPost=q=>post(q)
// Is this line for those who come to the junction on this street, up to 34 m before it and no more than 7 m past the place to stop?
const before=(q,[x,z,r])=>{
 for(let i=1,s=0;i<q.p.length&&s<34;i++){
  let a=q.p[i-1],b=q.p[i],l=hypot(b[0]-a[0],b[1]-a[1]),h=head(b,a),[d,t]=gap(x,z,a,b),left=(x-a[0])*cos(h)-(z-a[1])*sin(h),on=s+t*l
  if(d<q.w/2&&on>q.far-7&&on<min(34,q.len-(q.way?2:5))&&abs(cos(r-h))<.5&&(q.ring||left>-1.2&&left<1.2+(q.way?0:q.w/4)))return true
  s+=l}
 return false}
// Do people cross the road here, or up to 9 m behind the line? Then it belongs further back. len: how much of the road the line spans
const walked=(crossings,x,z,r,len)=>crossings.some(m=>{
 let dx=m[0]-x,dz=m[1]-z,on=dx*sin(r)+dz*cos(r),side=abs(dx*cos(r)-dz*sin(r));if(on<-9)return false
 if(m[4]===.12){let q=sin(r)*cos(m[2])-cos(r)*sin(m[2]);if(abs(q)>.7)on=(dx*cos(m[2])-dz*sin(m[2]))/q-abs(cos(m[2]-r))*len/2} // where it lies at a slant, to the nearer end of the stop line
 return m[4]===.12?on<1.2&&abs(cos(m[2]-r))<.5&&side<(m[3]+len)/2-1:on<1.9&&side<len/2})
// The plain lines that stay. Some lie on the road that is crossed or on a crossing: these go back, against the traffic. Of two
// behind each other only the first that is met stays. kept: those with lights or a yield sign; the others are for people who cross.
const rings=[] // the lines of the traffic circles
const inRing=(x,z)=>rings.some(p=>hypot(p[0][0]-x,p[0][1]-z)<90&&p.some((q,i)=>i&&gap(x,z,p[i-1],q)[0]<2))
let placed=null // what is there already: neighbouring areas share some streets
function tidy(lines,kept,crossings,stops,area){
 let list=[];placed??=bucket(20)
 for(let m of lines){
  let [x,z,r,len]=m,least=1.5,on=null
  for(let s of roadCells.at(x,z)){if(s.w<LEAST||abs(cos(s.r-r))>.5||off(x,z,s)[0]>s.w/2)continue
   let way=wayOf(s),v=(x-s.X)*cos(s.r)-(z-s.Z)*sin(s.r),side=way?0:s.w/4,d=abs(abs(v)-side);if(d<least){least=d;on={h:(way||v)<0?s.r+PI:s.r,id:s.n||s.id,side}}}
  if(!on){list.push({m,x,z,r});continue}
  let at=d=>{ // so far back along the street, and the way it runs there
   let X=x-d*sin(on.h),Z=z-d*cos(on.h),best=null
   for(let s of roadCells.at(X,Z))if((s.n||s.id)===on.id&&s.w>=LEAST&&abs(sin(s.r-on.h))<.7){let [e,t]=off(X,Z,s);if(e<s.w/2+FREE&&!(best?.e<=e))best={s,e,t,h:cos(s.r-on.h)<0?s.r+PI:s.r}}
   if(!best)return [X,Z,on.h]
   let {s,t,h}=best;return [s.X+t*(s.u-s.X)+on.side*cos(h),s.Z+t*(s.v-s.Z)-on.side*sin(h),h]}
  let steps=[...Array(21).keys()].map(k=>k/2).filter(s=>!crossed(...at(s),on.id,.3))
  if(!(steps[0]<=6))continue // it is in the middle of a junction
  if(inRing(x,z))continue // nobody stops in a traffic circle
  let s=steps.find(s=>!walked(crossings,...at(s),len))??(kept.has(m)?steps[0]:-1);if(s<0)continue
  let [X,Z,h]=at(s);list.push({m,x:X,z:Z,h,r:h+PI/2})}
 let ahead=(o,q)=>cos(o.h-q.h)>.7&&abs((o.x-q.x)*cos(q.h)-(o.z-q.z)*sin(q.h))<1.5?(o.x-q.x)*sin(q.h)+(o.z-q.z)*cos(q.h):1e9 // how far o lies ahead of q
 stops=stops.map(([x,z,q])=>{let mid=q.way?0:q.w/4;return {x:x+mid*cos(q.r),z:z-mid*sin(q.r),h:q.r}})
 return list.filter((o,i)=>!stops.some(q=>hypot(q.x-o.x,q.z-o.z)<1.5)&&(o.h===undefined||!stops.some(q=>abs(ahead(o,q))<8)&&!list.some((q,j)=>{if(q===o||q.h===undefined)return false;let d=ahead(o,q);return d<6&&(d>.01||d>-.01&&j<i)}))).map(({m,x,z,r})=>[x,z,r,...m.slice(3)]).filter(([x,z,r])=>{
  if(placed.at(x,z).some(o=>o.area!==area&&hypot(o.x-x,o.z-z)<1.5&&abs(sin(o.r-r))<.3))return false
  placed.add(x-2,z-2,x+2,z+2,{x,z,r,area});return true})}
// Where two crossings share some of the road, a stripe that would lie on another one is left out. Says for one stripe after the other whether it is painted.
CITY.stripes=()=>{
 let cells=bucket(8),lap=([x,z,r,len,wid],[X,Z,R,Len,Wid])=>[r,r+PI/2,R,R+PI/2].every(u=>abs((X-x)*sin(u)+(Z-z)*cos(u))<(len*abs(cos(u-r))+wid*abs(sin(u-r))+Len*abs(cos(u-R))+Wid*abs(sin(u-R)))/2-.05)
 return (...m)=>{if(cells.at(m[0],m[1]).some(o=>lap(o,m)))return false;cells.add(m[0]-3,m[1]-3,m[0]+3,m[1]+3,m);return true}}
// A square of the map arrives. tools/city.py has put a plain line at most crossings; it stays only at traffic lights, where one gives way
// and before a crossing for people.
// Marks with a seventh value of 1 were placed by hand and stay as they are.
CITY.layStops=(area,i,j,data,tar)=>{
 if(data.stops)return;data.stops=[]
 let x0=i*500,z0=j*500,free=CITY.stripes(),marks=(data.marks||[]).filter(m=>m[5]||m[6]||m[4]<.5||m[4]>.65||free(...m)),crossings=[...marks.filter(m=>!m[5]&&(m[4]===.12||m[4]>.5&&m[4]<.65)),...data.beyond||[]],lines=marks.filter(m=>m[4]>.28&&m[4]<.35&&m[3]>1.5&&!m[5]&&!m[6]),kept=new Set(),other=new Set()
 // Where the tar is narrower than the table says, the line lies further back, and where the street has none at all there is no line.
 let place=q=>{let s=[0,1,2,3,4,5,6].find(s=>CITY.lanes.tar(bar(q,s),data,i,j));if(s)back(q,s);return s!==undefined}
 for(let q of CITY.stops()){
  if(q.x<x0-40||q.x>x0+540||q.z<z0-40||q.z>z0+540)continue
  if(q.stop&&q.light&&(data.signals||[]).some(o=>hypot(o[0]-q.x,o[1]-q.z)<q.w/2+3&&cos(o[2]-q.r)>.7))q.stop=false // the traffic light at that very line counts
  let inside=q.area===area&&q.x>=x0&&q.x<x0+500&&q.z>=z0&&q.z<z0+500
  if(!q.stop&&!q.through&&(q.light||q.yields))for(let m of lines)if(before(q,m))(q.light&&q.area===area&&!inside?other:kept).add(m) // the line at a traffic light comes with the square it is in
  if(inside&&q.stop&&inRing(q.x,q.z))q.stop=false // it has no room before the circle
  if(!inside||!q.stop||byHand(q))continue
  for(let n=0;n<12&&walked(crossings,q.x,q.z,q.r,q.w);n++)back(q,1) // the line and the lettering come before a crossing
  if(place(q)){q.post=null;post(q,tar);data.stops.push([q.x,q.z,q])}}
 if(marks.length)data.marks=[...marks.filter(m=>!lines.includes(m)),...tidy(lines.filter(m=>kept.has(m)||!other.has(m)&&!CITY.lightsAt(m[0],m[1],20)&&crossings.some(c=>{let dx=c[0]-m[0],dz=c[1]-m[1];return abs(dx*cos(m[2])-dz*sin(m[2]))<7&&abs(dx*sin(m[2])+dz*cos(m[2]))<m[3]/2+1&&(c[4]>.5||abs(cos(c[2]-m[2]))>.8)})),kept,crossings,data.stops,area)]
 // At a traffic light there is always one, right before the post, also where the map has none. Where the paint round it was placed by hand, that is all there is.
 for(let q of CITY.stops())if(q.light&&!q.stop&&!q.through&&!q.painted&&q.area===area&&q.x>=x0&&q.x<x0+500&&q.z>=z0&&q.z<z0+500&&!byHand(q)&&!(data.marks??=[]).some(m=>m[6]&&hypot(m[0]-q.x,m[1]-q.z)<9||m[4]>.28&&m[4]<.35&&!m[5]&&before(q,m))){
  let on=max(-6,min(0,...(data.signals||[]).filter(o=>cos(o[2]-q.r)>.7&&hypot(o[0]-q.x,o[1]-q.z)<q.w/2+6).map(o=>(o[0]-q.x)*sin(q.r)+(o[1]-q.z)*cos(q.r)-.5)));if(on)back(q,-on)
  let busy=()=>walked(crossings,q.x,q.z,q.r,q.w);for(let n=0;n<12&&busy();n++)back(q,1)
  if(!busy()&&place(q))data.marks.push(bar(q))}}
// The line of a stop, from side to side of the lanes of those who come: how far to the left of the middle of the street, and its length.
// span: between these two instead, where city/lanes.js has found the middle line of a road with two halves. mid: how far to the left the middle
// line lies, if one side has more lanes than the other
CITY.stopSpan=({w,way,span,mid=0})=>span?[(span[0]+span[1])/2,span[1]-span[0]]:[way?0:(mid+w/2)/2,(way?w:w/2-mid)-.35]
const bar=(q,s=0)=>{let [x,z,r]=s?spot(q.p,q.far+s):[q.x,q.z,q.r],[mid,len]=CITY.stopSpan(q);return [x+mid*cos(r),z-mid*sin(r),r+PI/2,len,.3,0]}
CITY.stopLine=q=>paintLine(...bar(q).slice(0,5),PAINT)
// Lettering and signs of some stops. Gives back two meshes, one with every STOP on the road and one with every sign, for the caller to
// put in its place. near: what stands there already, as CITY.kerbside in city/pavement.js takes it.
let sheet=null
CITY.drawStops=(list,near)=>{
 let words=[],v=[],n=[],u=[]
 if(!sheet){ // the red octagon, and its grey back
  let cv=document.createElement('canvas'),g=cv.getContext('2d');cv.width=512;cv.height=256
  let ring=(x,r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++)g.lineTo(x+r*cos((i+.5)*PI/4),128+r*sin((i+.5)*PI/4));g.fill()}
  ring(128,136,'#f2f0ea');ring(128,125,'#b8251f');ring(384,136,'#8f9392')
  g.fillStyle='#f4f2ec';g.font='bold 78px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('STOP',128,134,206)
  let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;map.userData.cut=.4
  sheet=onLand(new T.MeshStandardMaterial({map,alphaTest:.4,roughness:.5,side:T.DoubleSide,envMapIntensity:.4}))}
 for(let q of list){
  let {x,z,r,w,way}=q,s=sin(r),c=cos(r),mid=way?CITY.stopSpan(q)[0]:min(w/4,w/2-STOP.w/2-.1)
  if(!q.painted)for(let [e,wide] of q.lanes||[[mid,STOP.w+.3]])words.push([x-STOP.before*s+e*c,z-STOP.before*c-e*s,r,{k:min(1,(wide-.3)/STOP.w)}]) // in every lane
  let [X,Z]=post(q),e=CITY.kerbside('street sign',X,Z,near);if(!q.fixed)e&&=CITY.boardSpot(e.x,e.z,r+PI/2,.375,1.82,near,r);let left=e&&(e.x-x)*c-(e.z-z)*s
  if(!e||hypot(e.x-X,e.z-Z)>6||left<w/2&&!q.fixed)continue // no room for it. fixed: where the real one stands
  X=e.x;Z=e.z;near.placed?.push({kind:'stop sign',x:X,z:Z,from:[X,Z],turn:r+PI/2,half:.375})
  shape(mastPole,0x8f9392,X,1.1875,Z,.06,2.375,.06);furniture.push([X,Z,X,Z,.05,false])
  for(let f of [1,-1])for(let [i,j] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){let d=f>0?.042:.034;v.push(X-f*i*.375*c-d*s,2.2+j*.375,Z+f*i*.375*s-d*c);n.push(-f*s,0,-f*c);u.push((f>0?.25:.75)+i*.234,.5+j*.468)}}
 let signs=null
 if(v.length){let g=new T.BufferGeometry();g.userData.air=true;for(let [k,a,m] of [['position',v,3],['normal',n,3],['uv',u,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,m));signs=new T.Mesh(g,sheet);signs.userData.still=true}
 return {words:words.length?stopWords(words):null,signs}}
}
