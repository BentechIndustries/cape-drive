// The raised freeway of the Foreshore, shaped after pictures from the street and the air. Its roads, widths and heights
// are rows of CITY.land.decks, made by tools/foreshore_decks.py. This file gives them their concrete: one box girder with
// thin wings under each road, on a single row of double columns, and low walls with a slot through them.
// city/city.js calls CITY.freeway.deck() for every raised road that index.html marks as freeway.
CITY.freeway=(()=>{
const CONCRETE=0x918b7f,BARE=0x8a8478,TAR=0xffffff,WHITE=0xd9d6cc,EDGE=.28,KERB=.36,SLOT=.58,RAIL=.92,TAPER=3.2
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],minus=(a,b)=>a.map((v,i)=>v-b[i]),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),up=(p,y)=>[p[0],p[1]+y,p[2]]
// a face that looks towards m, whichever way round its corners are given
function face(q,m,col,uv,kind=8,into='trim'){
 let r=cross(minus(q[1],q[0]),minus(q.at(-1),q[0]));if(r.every(v=>Math.abs(v)<1e-9))r=cross(minus(q[2],q[1]),minus(q[0],q[1]))
 let l=Math.hypot(...r)||1,f=r[0]*m[0]+r[1]*m[1]+r[2]*m[2]<0;r=r.map(v=>v/l*(f?-1:1))
 quad(store(into,0,0),f?[...q].reverse():q,r,C3(col),f?[...uv].reverse():uv,NOWIN,[kind,.3,0,0])}
// the unfinished ends. The one that would have carried on from Helen Suzman Boulevard was surfaced and painted, the others never were.
const unfinished=s=>s.name==='Unfinished flyover',surfaced=p=>Math.hypot(p[0].x-3081,p[0].z+503)<5
// the shape under a road w wide, from its middle to its edge: [share of the width, depth]
const UNDER=[[GIRDER.half-.02,GIRDER.deep],[GIRDER.half,GIRDER.wing+.05],[.385,.46],[.5,.24]]
// Another raised road at the same height beside this one, going the same way. Walls and edge lines stop there.
// Between roads in opposite directions there is always a wall.
const joined=(s,x,z,y,only)=>deckCells.at(x,z).some(o=>{if(o.n===s.n||only&&!only(o)||o.dx*s.dx+o.dz*s.dz<.2)return false;let t=along(o,x,z);return t===t&&Math.abs(deckTop(o,clamp(t,0,1),x,z)-y)<1.1})

// Is there another road beside the edge e of a road, or right under it, so that a wall there would stand in its lanes? One that
// this road runs into or comes from doesn't count: the wall goes on along it. Of two edges that lie on each other one keeps
// its wall. A finished road and a strip that was never opened have blocks on the kerb between them, and no wall.
const lapped=(s,e,x,z,y)=>[0,.5].some(d=>{let X=x+s.dz*e*d,Z=z-s.dx*e*d
 return joined(s,X,Z,y,o=>{if(follows(o.n,s.n))return false
  let more=(o.w0+(o.w1-o.w0)*clamp(along(o,X,Z),0,1))/2-e*((x-o.x)*o.dz-(z-o.z)*o.dx) // how far it reaches beyond the edge
  return more>(unfinished(o)!==unfinished(s)?-.5:o.n<s.n?-.06:.06)})})

function deck(pieces,{part,alone}){
 let n=pieces.length,row=CITY.land.decks[pieces[0].n],[start,end]=row[2],raw=unfinished(pieces[0]),bare=raw&&!surfaced(pieces),top=bare?BARE:TAR,run=0,post=6
 // a point on piece s at its joint e, o metres to the left of the middle
 let corner=(s,e,o)=>{let k=1/Math.max(.7,e?s.bx*s.dz-s.bz*s.dx:s.ax*s.dz-s.az*s.dx),X=(e?s.u:s.x)+(e?s.bx:s.ax)*k*o,Z=(e?s.v:s.z)+(e?s.bz:s.az)*k*o;return [X,deckTop(s,e,X,Z),Z]}
 // The edge of piece i on side e: its outer line from A to B, its inner one from C to D, and in steps of a metre or so
 // where it has a wall (shut) and where another road joins (gaps), so that no wall stands across a lane.
 let known=new Map(),edge=(i,e)=>{let key=2*i+(e>0);if(known.has(key))return known.get(key)
  let s=pieces[i],p=(j,d)=>corner(s,j,e*((j?s.w1:s.w0)/2-d)),A=p(0,0),B=p(1,0),h=[A,B].map(p=>p[1]-gnd(p[0],p[2])),cuts=Math.max(1,Math.round(s.l)),shut=[],gaps=[]
  if(h[0]+h[1]>=.9)for(let j=0;j<cuts;j++){let [x,y,z]=mix(A,B,(j+.5)/cuts),list=lapped(s,e,x,z,y)?gaps:shut;list.at(-1)?.[1]===j?list.at(-1)[1]=j+1:list.push([j,j+1])}
  let o={A,B,C:p(0,EDGE),D:p(1,EDGE),h,cuts,shut,gaps};known.set(key,o);return o}
 // does the wall on side e carry on past the joint after piece i, or before it?
 let after=(i,e)=>i<n-1&&edge(i+1,e).shut[0]?.[0]===0,before=(i,e)=>i>0&&edge(i-1,e).shut.at(-1)?.[1]===edge(i-1,e).cuts
 pieces.forEach((s,i)=>{
  let parts=part((s.x+s.u)/2,(s.z+s.v)/2),from=run,to=run+s.l
  let at=(e,o)=>corner(s,e,o),W=e=>e?s.w1:s.w0
  let spot=(t,f)=>mix(at(0,f(W(0))),at(1,f(W(1))),t) // t of the way along the piece
  let foot=p=>[p[0],Math.min(gnd(p[0],p[2])-.6,p[1]-.7),p[2]]
  let map=(a,b,c,d)=>[[a,5+c],[b,5+c],[b,5+d],[a,5+d]]
  // a strip along the piece between two lines f and g, drawn y above the road
  let strip=(t0,t1,f,g,y,col,kind=13,into='shell')=>face([spot(t0,f),spot(t1,f),spot(t1,g),spot(t0,g)].map(p=>up(p,y)),[0,1,0],col,map(from+s.l*t0,from+s.l*t1,f(s.w),g(s.w)),kind,into)
  piece(parts,['trim','shell','road'],(s.x+s.u)/2,(s.z+s.v)/2,Math.hypot(s.l,Math.max(s.w0,s.w1))/2+2,()=>capture(parts,()=>{
   let strips=Math.min(s.h0,s.h1)<3?4:1;for(let j=0;j<strips;j++)strip(0,1,w=>w*(j/strips-.5),w=>w*((j+1)/strips-.5),0,top,bare?8:13,bare?'shell':'road')
   let out=e=>[s.dz*e,0,-s.dx*e],low=(e,o,d)=>up(at(e,o),-d)
   if(!s.fill){
    let [box]=UNDER;face([low(0,-box[0]*W(0),box[1]),low(1,-box[0]*W(1),box[1]),low(1,box[0]*W(1),box[1]),low(0,box[0]*W(0),box[1])],[0,-1,0],CONCRETE,map(from,to,0,2*box[0]*s.w))
    for(let e of [-1,1])for(let j=1;j<UNDER.length;j++){let [a,d]=UNDER[j-1],[b,c]=UNDER[j];face([low(0,e*a*W(0),d),low(1,e*a*W(1),d),low(1,e*b*W(1),c),low(0,e*b*W(0),c)],j===1?out(e):[out(e)[0]*.1,-1,out(e)[2]*.1],CONCRETE,map(from,to,j===1?0:a*s.w,j===1?1.2:b*s.w))}}
   // where the road stops or turns into a solid ramp its end is a face of concrete
   for(let e of [0,1])if(e?i===n-1||s.fill!==pieces[i+1].fill:!i||s.fill!==pieces[i-1].fill){
    let d=e?1:-1,w=W(e),look=[s.dx*d,0,s.dz*d];if(s.h0+s.h1<1)continue
    if(s.fill)face([foot(at(e,-w/2)),foot(at(e,w/2)),at(e,w/2),at(e,-w/2)],look,CONCRETE,map(0,w,0,4))
    else for(let k of [-1,1])for(let j=0;j<UNDER.length;j++){let [a,c]=j?UNDER[j-1]:[0,GIRDER.deep],[b,q]=UNDER[j];if(b<a)continue
     face([at(e,k*a*w),at(e,k*b*w),low(e,k*b*w,q),low(e,k*a*w,c)],look,CONCRETE,map(a*w,b*w,2,0))}}
   for(let e of [-1,1]){
    let {A,B,C,D,h,cuts,shut,gaps}=edge(i,e);if(Math.max(...h)<.12)continue
    let bank=(a,b)=>{let p=mix(A,B,a),q=mix(A,B,b);face(s.fill?[foot(p),foot(q),q,p]:[up(p,-.24),up(q,-.24),q,p],out(e),CONCRETE,map(from+s.l*a,from+s.l*b,s.fill?0:3,s.fill?2:3.24))}
    if(!shut.length)bank(0,1);else for(let [a,b] of gaps)bank(a/cuts,b/cuts)
    // A wall that begins or stops near the ground slopes down to the road there. High up it stops at a blunt end, where
    // another road joins.
    for(let [a,b] of shut){let t0=a/cuts,t1=b/cuts,low=t=>h[0]+(h[1]-h[0])*t<1.3,first=low(t0)&&!(a?0:before(i,e)),last=low(t1)&&!(b<cuts?0:after(i,e)),k=Math.min(TAPER/s.l,(t1-t0)/(first&&last?2:1))
     let part=(draw,a,b,...more)=>b-a>.01&&draw(mix(A,B,a),mix(A,B,b),mix(C,D,a),mix(C,D,b),out(e),from+s.l*a,...more)
     if(first)part(terminal,t0,t0+k,.08,RAIL);if(last)part(terminal,t1-k,t1,RAIL,.08);part(wall,first?t0+k:t0,last?t1-k:t1)}
    // black and white blocks between a finished road and a strip that was never opened
    if(!raw)for(let [a,b] of gaps){let N=Math.max(1,Math.round(s.l*(b-a)/cuts/1.1));for(let j=0;j<N;j++){let t=(a+(b-a)*j/N)/cuts,u=(a+(b-a)*(j+1)/N)/cuts,[x,y,z]=mix(A,B,(t+u)/2)
     if(joined(s,x+out(e)[0]*.5,z+out(e)[2]*.5,y,unfinished))strip(t,u,w=>e*(w/2-.32),w=>e*(w/2),.05,Math.round(from+s.l*t)%2?0x2a2a2b:WHITE)}}}
   // the outside of a wall and of the road under it, in one face down to the ground or to the wing of the girder
   function side(A,B,out,run,y0,y1){let l=Math.hypot(B[0]-A[0],B[2]-A[2]);face([s.fill?foot(A):up(A,-.24),s.fill?foot(B):up(B,-.24),up(B,y1),up(A,y0)],out,CONCRETE,map(run,run+l,s.fill?0:3,s.fill?2.4:3.6))}
   function stop(A,B,C,D){solid((A[0]+C[0])/2,(A[2]+C[2])/2,(B[0]+D[0])/2,(B[2]+D[2])/2,EDGE/2,s.fill,false,s.fill?Math.min(A[1],B[1])-20:Math.min(A[1],B[1])-.7,Math.max(A[1],B[1])+RAIL)}
   // the sloped end of a wall, solid concrete from y0 high at A to y1 at B
   function terminal(A,B,C,D,out,run,y0,y1){
    let l=Math.hypot(B[0]-A[0],B[2]-A[2]),a=up(A,y0),b=up(B,y1),c=up(C,y0),d=up(D,y1),L=[s.dx,0,s.dz]
    side(A,B,out,run,y0,y1);face([C,D,d,c],out.map(v=>-v),CONCRETE,map(run,run+l,0,RAIL));face([a,b,d,c],[0,1,0],CONCRETE,map(run,run+l,0,EDGE))
    face([A,C,c,a],L.map(v=>-v),CONCRETE,map(0,EDGE,0,y0));face([B,D,d,b],L,CONCRETE,map(0,EDGE,0,y1));stop(A,B,C,D)}
   function wall(A,B,C,D,out,run){
    let l=Math.hypot(B[0]-A[0],B[2]-A[2]),inn=out.map(v=>-v),uv=(a,b)=>map(run,run+l,a,b),L=[s.dx,0,s.dz],bar=(y0,y1,below)=>{let q=[A,B,C,D].map(p=>up(p,y0)),r=[A,B,C,D].map(p=>up(p,y1))
     if(below)face([q[0],q[1],r[1],r[0]],out,CONCRETE,uv(y0,y1));else side(A,B,out,run,y1,y1);face([q[2],q[3],r[3],r[2]],inn,CONCRETE,uv(y0,y1));face([r[0],r[1],r[3],r[2]],[0,1,0],CONCRETE,uv(0,EDGE));if(below)face([q[0],q[1],q[3],q[2]],[0,-1,0],CONCRETE,uv(0,EDGE))
     face([q[0],q[2],r[2],r[0]],L.map(v=>-v),CONCRETE,map(0,EDGE,y0,y1));face([q[1],q[3],r[3],r[1]],L,CONCRETE,map(0,EDGE,y0,y1))}
    bar(0,KERB);bar(SLOT,RAIL,true)
    let N=Math.max(1,Math.round(l/2.9));for(let j=0;j<N;j++){let t=(j+.5)/N,p=mix(mix(A,B,t),mix(C,D,t),.5);block(store('trim',0,0),p[0],p[2],p[1]+KERB,SLOT-KERB,.5,EDGE-.03,out[0],out[2],C3(CONCRETE),8,.3,false)}
    stop(A,B,C,D)}
   if(raw)for(let [e,tip] of [[0,!i&&start===2],[1,i===n-1&&end===2]])if(tip)stump(o=>at(e,o),e?[s.dx,s.dz]:[-s.dx,-s.dz],W(e))
   let g=gnd(s.u,s.v),y=at(1,0)[1];run+=s.l
   if(!s.fill&&i<n-1&&y-g>4.2&&run-post>29&&s.w1>4&&roadAt(s.u,s.v)[0]>2.6&&[-.2,-.1,0,.1,.2].every(o=>alone(s.u+s.w1*o*s.bx,s.v+s.w1*o*s.bz,y))){post=run;column(s.u,s.v,g,y-GIRDER.deep+.1,s,Math.min(.9,s.w1*.068))}}))
  for(let [e,shut] of [[0,!i&&start===1],[1,i===n-1&&end===1]])if(shut){ // the map ends here
   let a=at(e,-W(e)/2),b=at(e,W(e)/2),d=Math.hypot(b[0]-a[0],b[2]-a[2]);capture(parts,()=>{for(let k=0;k<6;k++)block(store('trim',0,0),a[0]+(b[0]-a[0])*(k+.5)/6,a[2]+(b[2]-a[2])*(k+.5)/6,a[1],.9,d/6-.05,.4,s.dx,s.dz,C3(k%2?0xd8481f:0xf3ecd8),8,.3)});solid(a[0],a[2],b[0],b[2],.3,false,false,a[1]-1,a[1]+1)}})}

// ---------------------------------------------------------------- paint
// The rows of CITY.land.decks carry no driving direction. These bridges are two-way in OpenStreetMap (Overture
// release 2026-12-16.0). The other raised roads are one-way, in the order of their points.
const bothWays=new Set(['Strubens Road','Melbourne Road','Station Road','Old Marine Drive'])
const LINE=0xe4e0d4,SIDE=0xe0ab2e
// Where two roads run together the wider one keeps its lines, or else the first of them.
const before=(o,s)=>Math.abs(o.w-s.w)>.6?o.w>s.w:o.n<s.n
const others=(s,x,z,y)=>deckCells.at(x,z).filter(o=>{if(o.n===s.n||o.island||unfinished(o))return false;let t=along(o,x,z);return t===t&&Math.abs(deckTop(o,clamp(t,0,1),x,z)-y)<1.1})
// Two roads that share an end run into each other, and one that begins where another stops carries it on.
const ends=pieces=>[[pieces[0].x,pieces[0].z],[pieces.at(-1).u,pieces.at(-1).v]],touch=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<2
const follows=(a,b)=>{let [A,B]=ends(deckPieces[a]),[C,D]=ends(deckPieces[b]);return touch(B,C)||touch(D,A)}
const lanesOf=w=>Math.max(1,Math.round((w-1.5)/3.6)),SHOULDER=.75
// How the lanes lie on a road of the freeway. They keep their distance from one edge, on the left (1) or the right (-1),
// also where the road gets wider or narrower, so that no line jumps sideways. Where two roads run together that is the
// outer edge of each, and `twin` is the other one.
const layouts=new Map()
function layout(pieces){
 let n=pieces[0].n;if(layouts.has(n))return layouts.get(n)
 let a=pieces[0].w0,b=pieces.at(-1).w1,[A,B]=[lanesOf(a),lanesOf(b)],o={from:1,twin:null,lanes:Math.max(A,B)},broad=a>b+.3?0:1;layouts.set(n,o)
 let one=(a-2*SHOULDER)/A,two=(b-2*SHOULDER)/B;o.lane=w=>A===B?(w-2*SHOULDER)/A:one+(two-one)*clamp((w-a)/(b-a),0,1)
 let E=ends(pieces)
 for(let q of deckPieces){if(q===pieces||!q[0].freeway||unfinished(q[0]))continue
  let F=ends(q),e=touch(E[0],F[0])?0:touch(E[1],F[1])?1:-1;if(e<0)continue
  let w=e?q.at(-1).w1:q[0].w0;if(Math.abs(w-(e?b:a))>1.5||e!==broad)continue
  // which side is the other one on, a little way off
  let at=(P,d)=>{for(let i=0;i<P.length;i++){let s=P[e?P.length-1-i:i];if((d-=s.l)<0)return [s.x,s.z,s]}let s=P[e?0:P.length-1];return [s.x,s.z,s]}
  let [x,z,s]=at(pieces,70),[u,v]=at(q,70);o.from=(u-x)*s.dz-(v-z)*s.dx>0?-1:1;o.twin=q[0].n}
 return o}
// what lies across the road s at a point: how far the point is from the outer edge of the road n
const fromEdge=(n,x,z)=>{let o=layouts.get(n)||layout(deckPieces[n]);for(let q of deckCells.at(x,z))if(q.n===n){let t=along(q,x,z);if(t===t){let w=q.w0+(q.w1-q.w0)*clamp(t,0,1);return {d:w/2-o.from*((x-q.x)*q.dz-(z-q.z)*q.dx),w,o}}}return null}
// Lines between the lanes of every raised road, broken ones along the edge of a road where another one joins it, and solid
// ones between two directions. The freeway also has a yellow line on its left edge and a white one on its right.
// Where people cross the foot of a ramp: [the end of the road, x, z, metres from there to the two lines]
const CROSSINGS=[[3423,-35,1.2,4.6]]
// The westbound half of the Voortrekker Road bridge has its left lane closed off with stripes.
// [x, z of the start of the road, from, to, over how many metres it narrows at each end]
const HATCHED=[[7564,1138,172,1e3,30,0],[7248,1236,0,190,0,45]]
function paint(pieces,part){
 let [first]=pieces;if(CITY.land.decks[first.n][4]?.own||unfinished(first)&&!surfaced(pieces))return
 let at=[0],most=Math.max(...pieces.map(s=>s.w)),fw=first.freeway,half=CITY.islands.sides.get(first.n),twin=fw?layout(pieces).twin:null
 for(let s of pieces)at.push(at.at(-1)+s.l)
 let long=at.at(-1),find=r=>{let i=0;while(i<pieces.length-1&&at[i+1]<=r)i++;return i}
 // the lines between the lanes begin behind the place where people cross
 let foot=Math.max(0,...CROSSINGS.filter(([x,z])=>touch(ends(pieces)[0],[x,z])).map(c=>c[3]+.6))
 // a point r metres along the road and o to the left of its middle, on piece i
 let spot=(i,r,o)=>{let s=pieces[i],t=clamp((r-at[i])/s.l,0,1),k=1/Math.max(.7,s.ax*s.dz-s.az*s.dx),m=1/Math.max(.7,s.bx*s.dz-s.bz*s.dx),x=s.x+s.ax*k*o+(s.u+s.bx*m*o-s.x-s.ax*k*o)*t,z=s.z+s.az*k*o+(s.v+s.bz*m*o-s.z-s.az*k*o)*t;return [x,deckTop(s,t,x,z),z]}
 let wide=(i,r)=>{let s=pieces[i];return s.w0+(s.w1-s.w0)*clamp((r-at[i])/s.l,0,1)}
 let stroke=(a,b,f,w,col)=>{let c=C3(col),mid=(a+b)/2
  for(let i=find(a);i<pieces.length&&at[i]<b-.01;i++){let p=Math.max(a,at[i]),q=Math.min(b,at[i+1]),s=pieces[i];if(q-p<.01)continue
   let to=(part((s.x+s.u)/2,(s.z+s.v)/2).paint??={v:[],c:[],m:[],r:[]}),F=[f(wide(i,p),p),f(wide(i,q),q)],Q=[[p,-1,0],[p,1,0],[q,1,1],[q,-1,1]].map(([r,e,k])=>{let v=spot(i,r,F[k]+e*w/2);v[1]+=.03;return v})
   for(let k of [0,2,1,0,3,2]){to.v.push(...Q[k]);to.c.push(c.r,c.g,c.b);to.m.push((k===1||k===2?1:-1)*w/2,(k>1?q:p)-mid,w/2,(b-a)/2);to.r.push(Math.atan2(s.dx,s.dz))}}}
 // is the line f at r on the top of the road, and not on another road that goes over it?
 let shown=(r,f)=>{let i=find(r),s=pieces[i],[x,y,z]=spot(i,r,f(wide(i,r),r));return s.h0+s.h1>.1&&!others(s,x,z,y).some(o=>before(o,s)&&!half?.other.has(o.n)&&!follows(o.n,s.n)&&o.n!==twin)}
 let dashes=(f,on,off,w,test=shown)=>{for(let r=Math.max(off/2,foot);r+on<=long;r+=on+off)if(test(r+on/2,f))stroke(r,r+on,f,w,LINE)}
 let solidLine=(f,w,col,test=shown)=>{let n=Math.max(1,Math.round(long/2)),from=-1;for(let k=0;k<=n;k++){let ok=k<n&&test((k+.5)*long/n,f);if(ok&&from<0)from=k;if(!ok&&from>=0){stroke(from*long/n,k*long/n,f,w,col);from=-1}}}
 // what runs beside the road at r on side e: another road that goes the same way, or the other way?
 let beside=(r,e,way=1)=>{let i=find(r),s=pieces[i],[x,y,z]=spot(i,r,e*(wide(i,r)/2+.5));return [s,others(s,x,z,y).filter(o=>(o.dx*s.dx+o.dz*s.dz)*way>.2&&!follows(o.n,s.n))]}
 let point=(r,f)=>{let i=find(r);return spot(i,r,f(wide(i,r),r))}
 if(bothWays.has(first.name))solidLine(()=>0,.13,LINE)
 else if(half){ // One of the two halves of a road. Its lanes lie between its left edge and the middle, or the island there.
  let n=half.lanes,reach=(w,r)=>CITY.islands.side(first.n,r)?.[0]??w/2,room=(w,r)=>w/2+reach(w,r)
  let line=j=>(w,r)=>w/2-(n===2?Math.min(room(w,r)/2,3.6):room(w,r)*j/n)
  let closed=HATCHED.find(([x,z])=>touch(ends(pieces)[0],[x,z]))
  for(let j=1;j<n;j++)dashes(line(j),1.5,3,.13,(r,f)=>shown(r,f)&&room(wide(find(r),r),r)>6.4&&!(closed&&j===1&&r>closed[2]&&r<closed[3]))
  let isle=r=>CITY.islands.side(first.n,r)
  if(half.first)solidLine((w,r)=>-reach(w,r),.16,LINE,(r,f)=>{let k=isle(r);return !!k&&!k[1]&&shown(r,f)})
  if(half.line)solidLine((w,r)=>.3-reach(w,r),.12,LINE,(r,f)=>!!isle(r)?.[1]&&shown(r,f))
  if(closed)hatch()
 // yellow stripes over the lane on the left, which nobody may drive on, with a line round them that narrows to a point
  function hatch(){let [,,from,to,in_,out]=closed;to=Math.min(to,long)
   let deep=r=>Math.min(1,in_?(r-from)/in_:1,out?(to-r)/out:1),left=w=>w/2-.45,o=(w,r)=>left(w)-(room(w,r)/3-.45)*clamp(deep(r),0,1)
   for(let r=from;r<to-.1;r+=6)stroke(r,Math.min(to,r+6),o,.15,SIDE);solidLine(left,.15,SIDE,r=>r>from&&r<to)
   for(let r=from+2;r<to-1;r+=2.4){let w=wide(find(r),r),a=left(w),b=o(w,r);if(a-b>.5)bar(r+(a-b)*.8>to?to:r+(a-b)*.8,r,a,b,.28,SIDE)}}
 }else if(fw){
  let o=layout(pieces),e=o.from,line=j=>w=>e*(w/2-SHOULDER-o.lane(w)*j)
  // Where two roads run together each paints the half on its own side of the middle. Lines of the two that come too close become one.
  let mine=(r,f)=>{if(twin===null)return true
   let [x,,z]=point(r,f),q=fromEdge(twin,x,z);if(!q)return true
   let i=find(r),w=wide(i,r),d=w/2-e*f(w,r);if(d>q.d+.35)return false
   if(first.n<twin)return true
   let lane=q.o.lane(q.w),k=Math.round((q.d-SHOULDER)/lane),off=Math.abs(q.d-SHOULDER-k*lane);return k<1||off>2.1||q.d-off>w+q.w}
  for(let j=1;j<o.lanes;j++)dashes(line(j),4,5,.16,(r,f)=>{let w=wide(find(r),r);return w-2*SHOULDER-o.lane(w)*j>.6*o.lane(w)&&shown(r,f)&&mine(r,f)})
  for(let k of [1,-1]){let edge=w=>k*(w/2-SHOULDER)
   // between two roads that run together the edge lines stop where the roads begin to overlap
   solidLine(edge,.15,k>0?SIDE:LINE,(r,f)=>{if(!shown(r,f))return false
    let l=beside(r,k)[1];if(twin!==null&&k!==e){let i=find(r),[x,,z]=spot(i,r,k*(wide(i,r)/2-1.2));return !fromEdge(twin,x,z)}
    return !l.length})}
  for(let k of [1,-1])if(twin===null||k===e)dashes(w=>k*(w/2-.1),4,2,.2,(r,f)=>{let [s,l]=beside(r,k);return l.length>0&&!l.some(o=>before(o,s))&&shown(r,f)})
 }else{ // lanes change in number with the width of the road
  let lanes=w=>Math.max(1,Math.round(w/3.5))
  for(let n=2;n<=lanes(most);n++)for(let j=1;j<n;j++)dashes(w=>w*(j/n-.5),1.5,3,.13,(r,f)=>lanes(wide(find(r),r))===n&&shown(r,f))
  for(let e of [1,-1]){let line=way=>(r,f)=>{let [s,l]=beside(r,e,way);return l.length>0&&!l.some(o=>before(o,s))&&shown(r,f)}
   dashes(w=>e*(w/2-.1),1.5,1.5,.2,line(1));solidLine(w=>e*(w/2-.1),.16,LINE,line(-1))}}
 // two lines across the road for people who cross on foot, a and b metres from its start or, when negative, from its end
 for(let [x,z,a,b] of CROSSINGS)for(let [e,p] of ends(pieces).entries())if(touch(p,[x,z]))for(let d of [a,b]){let r=e?long-d:d,w=wide(find(r),r);bar(r,r,w/2-.35,-w/2+.35,.2,LINE)}
 // a line from o metres left of the middle at r to u metres at q
 function bar(r,q,o,u,w,col){let c=C3(col),i=find(r),k=find(q),s=pieces[i],n=5,to=(part((s.x+s.u)/2,(s.z+s.v)/2).paint??={v:[],c:[],m:[],r:[]})
  for(let j=0;j<n;j++){let P=[[j/n,-1],[j/n,1],[(j+1)/n,1],[(j+1)/n,-1]].map(([t,e])=>{let R=r+(q-r)*t,O=o+(u-o)*t,l=Math.hypot(q-r,u-o)||1,rr=R-e*w/2*(u-o)/l,oo=O+e*w/2*(q-r)/l,v=spot(clamp(find(clamp(rr,0,long)),0,pieces.length-1),rr,oo);v[1]+=.03;return v}),L=Math.hypot(q-r,u-o)
   for(let k of [0,2,1,0,3,2]){to.v.push(...P[k]);to.c.push(c.r,c.g,c.b);to.m.push((k===1||k===2?1:-1)*w/2,((k>1?j+1:j)/n-.5)*L,w/2,L/2);to.r.push(Math.atan2(s.dx,s.dz))}}}
}

// two fluted shafts side by side with a deep groove between them, r: half the width of one
function column(x,z,g,top,s,r){
 let A=[s.bx,s.bz],L=[-s.bz,s.bx],P=(a,l)=>[x+a*A[0]+l*L[0],z+a*A[1]+l*L[1]],store_=store('trim',0,0),y0=g-1,seedy=hash(x,z)
 let ring=(c,lines)=>lines.map((q,i)=>{let p=P(c+q[0],q[1]),o=lines[(i+1)%lines.length],u=P(c+o[0],o[1]),l=Math.hypot(u[0]-p[0],u[1]-p[1]),n=[(u[1]-p[1])/l,-(u[0]-p[0])/l],m=[(p[0]+u[0])/2,(p[1]+u[1])/2],mid=P(c,0);if((m[0]-mid[0])*n[0]+(m[1]-mid[1])*n[1]<0)n=[-n[0],-n[1]];panel(store_,...m,y0,top,l+.01,...n,C3(CONCRETE),NOWIN,[8,seedy,0,0],3,i)})
 let d=r*1.25,c=.35,f=.16,shaft=[[-r+c,-d],[-f,-d],[0,-d+.14],[f,-d],[r-c,-d],[r,-d+c],[r,-f],[r-.14,0],[r,f],[r,d-c],[r-c,d],[f,d],[0,d-.14],[-f,d],[-r+c,d],[-r,d-c],[-r,f],[-r+.14,0],[-r,-f],[-r,-d+c]]
 for(let e of [-1,1])ring(e*(r+.12),shaft)
 block(store_,x,z,y0,top-y0,.5,d*1.1,...L,C3(0x6f6a60),8,.3,false)
 let a=P(-r-.12,0),b=P(r+.12,0);solid(...a,...b,r*1.1,true,false,y0,top)}

// The raw end of an unfinished road: the girder sticks out further than the road on it, and a row of blocks stands on
// the edge. The middle stays open.
function stump(at,f,w){
 let [box]=UNDER,half=box[0]*w,st=store('trim',0,0),put=(o,out,y,h,l,d,col=CONCRETE)=>{let p=at(o);block(st,p[0]+f[0]*out,p[2]+f[1]*out,p[1]+y,h,l,d,...f,C3(col),8,hash(o,out))}
 put(0,.5,-GIRDER.deep,.95,2*half,1.1,0xaaa598);put(0,.25,-.96,.6,2*half+.5,.6,0x8a8479)
 let n=w>10?2:1,room=w/2-EDGE-1.75,l=room/n*.62
 for(let e of [-1,1])for(let k=0;k<n;k++){let o=e*(1.75+room*(k+.5)/n),p=at(o);put(o,-.45,0,.5,l,.8,0xb0ab9e);solid(p[0]-f[0]*.45-f[1]*(l/2-.35),p[2]-f[1]*.45+f[0]*(l/2-.35),p[0]-f[0]*.45+f[1]*(l/2-.35),p[2]-f[1]*.45-f[0]*(l/2-.35),.4,false,false,p[1]-.5,p[1]+.5)}}

// ---------------------------------------------------------------- lamps and signs over the road
// Tall masts with an arm to each side stand along the right-hand wall, which is the middle of the freeway.
const MAST=10.5,STEEL=0x8d969a
function mast(x,y,z,d){
 let st=store('trim',0,0),e=[-d[1],d[0]];block(st,x,z,y+.2,MAST,.2,.2,...d,C3(STEEL),13,.3,false);block(st,x,z,y+MAST+.1,.1,3.6,.1,...d,C3(STEEL),13,.3)
 for(let k of [-1,1]){let X=x+e[0]*k*2.1,Z=z+e[1]*k*2.1;block(st,X,Z,y+MAST+.08,.16,.9,.34,...d,C3(0x565e62),13);block(st,X,Z,y+MAST+.02,.06,.7,.26,...d,C3(0xebe4cc),13);lights9.push([X,Z,MAST,undefined,y])}}
// Direction signs on frames across the road: [a place on the road, the way you drive there, what the boards say from left to
// right]. Where the frames stand is after pictures; the wording is only what the roads lead to.
const NATIONAL='#1c4f9c',CITYWARD='#1d6b45'
const SIGNS=[[4240,85,[1,1],[['N1','Paarl',NATIONAL],['N2','Airport',NATIONAL]]],[4400,176,[1,1],[['N1','Paarl',NATIONAL],['N2','Airport',NATIONAL]]],
 [2862,-590,[1,0],[['','City Centre',CITYWARD],['N1 N2','Freeways',NATIONAL]]],[4200,125,[-1,-1],[['M6','Waterfront',CITYWARD],['M6','Sea Point',CITYWARD]]],[4452,1030,[0,-1],[['N1','Paarl',NATIONAL],['','City Centre',CITYWARD]]]]
function furnish(part){
 let glow=[],all=deckPieces.filter(p=>p[0].freeway),opposite=(s,x,z)=>[2,5,8].some(d=>deckCells.at(x-s.dz*d,z+s.dx*d).some(o=>o.n<s.n&&o.dx*s.dx+o.dz*s.dz<-.6&&along(o,x-s.dz*d,z+s.dx*d)===along(o,x-s.dz*d,z+s.dx*d)&&Math.abs(o.y0-s.y0)<2.5))
 for(let pieces of all){if(unfinished(pieces[0])&&!surfaced(pieces))continue
  let run=12;for(let s of pieces){run+=s.l;if(run<44||s.w<6.5||Math.min(s.h0,s.h1)<1.5)continue
   let o=-(s.w1/2-EDGE/2),x=s.u+s.bx*o,z=s.v+s.bz*o,y=deckTop(s,1,x,z);if(joined(s,x,z,y)||opposite(s,x,z)||deckOver(x,z,y+1)<y+14)continue
   run=0;glow.push(...capture(part(x,z),()=>piece(bins,['trim'],x,z,3,()=>mast(x,y+RAIL-.1,z,[s.dx,s.dz]))).lights)}}
 lights9.push(...glow)
 let c=document.createElement('canvas'),g=c.getContext('2d'),P=[],N=[],U=[],boards=SIGNS.flatMap(s=>s[3]);c.width=512;c.height=256*boards.length
 boards.forEach(([road,to,col],i)=>{let y=i*256;g.fillStyle=col;g.fillRect(0,y,512,256);g.strokeStyle='#f4f4ee';g.lineWidth=8;g.strokeRect(12,y+12,488,232);g.fillStyle='#f4f4ee';g.textAlign='center';g.textBaseline='middle'
  if(road){g.font='bold 76px Arial';g.fillText(road,256,y+82,440)}g.font='bold 62px Arial';g.fillText(to,256,y+(road?172:128),440)})
 let nth=0;for(let [x,z,way,list] of SIGNS){let best=null,l=Math.hypot(...way)
  for(let pieces of all)for(let s of pieces){let d=Math.hypot((s.x+s.u)/2-x,(s.z+s.v)/2-z);if((s.dx*way[0]+s.dz*way[1])/l>.5&&(!best||d<best[0]))best=[d,s]}
  let s=best[1],X=(s.x+s.u)/2,Z=(s.z+s.v)/2,y=deckTop(s,.5,X,Z),half=s.w/2-EDGE/2,left=[s.dz,-s.dx],W=Math.min(5,(s.w-1)/list.length-.3),H=W/2,back=[-s.dx,-s.dz]
  capture(part(X,Z),()=>piece(bins,['trim'],X,Z,s.w/2+2,()=>{let st=store('trim',0,0);for(let k of [-1,1])block(st,X+left[0]*half*k,Z+left[1]*half*k,y+RAIL-.05,5.4+H,.3,.3,...back,C3(STEEL),13,.3,false)
   for(let h of [5.9,5.7+H])block(st,X,Z,y+h,.22,2*half,.22,...back,C3(STEEL),13)
   list.forEach((_,k)=>{let o=(list.length-1-2*k)*(W+.3)/2,A=X+left[0]*o+back[0]*.3,B=Z+left[1]*o+back[1]*.3;block(st,A,B,y+5.6,H+.3,W+.1,.1,...back,C3(0x7d8589),13)
    let u=nth++,t=[back[1],-back[0]],q=(a,b)=>{P.push(A+back[0]*.07+t[0]*a*W/2,y+5.75+H*(b+1)/2,B+back[1]*.07+t[1]*a*W/2);N.push(back[0],0,back[1]);U.push((a+1)/2,1-(u+(1-b)/2)/boards.length)};q(-1,-1);q(1,-1);q(1,1);q(-1,-1);q(1,1);q(-1,1)})}))}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('normal',new T.Float32BufferAttribute(N,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2))
 let tex=CITY.drawnOnce(new T.CanvasTexture(c));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;let o=new T.Mesh(geo,new T.MeshStandardMaterial({map:tex,roughness:.6}));o.userData.solid=false;S.add(o)}

// ---------------------------------------------------------------- the ground underneath
// What lies under and between the raised roads, laid out by hand after pictures: [ground layer, outline, bare].
// The layers are those of data.ground: 13 dry ground and gravel, 14 old asphalt and concrete. bare: a yard without streets
// or pavements of its own, where the drives of the map go under one surface.
const DRY=13,YARD=14
// The bus yard lies between the two halves of F.W. de Klerk Boulevard, the truck yard beside Martin Hammerschlag Way.
const buses=[[4404,244],[4430,229],[4519,286],[4629,355],[4612,392],[4592,404],[4529,371],[4517,356],[4501,340],[4447,298],[4421,277],[4402,262]]
const depot=[[3122,-312],[3222,-352],[3262,-262],[3208,-190],[3172,-184],[3140,-250]]
const trucks=[[4640,664],[4640,1000],[4530,1000],[4505,870],[4478,842],[4531,782],[4540,761]]
const carports=[[3408,-140],[3436,-128],[3446,-84],[3428,-70],[3400,-96]]
const AREAS=[
 [YARD,buses,true],[YARD,trucks,true],[YARD,depot,true],[YARD,carports],
 [YARD,[[4640,860],[4900,860],[4900,908],[4640,908]]],[YARD,[[4640,944],[4800,944],[4740,1000],[4640,1000]]],
 [YARD,[[4644,526],[4690,512],[4690,580],[4652,640],[4632,640]]], // stores between the two roads
 [YARD,[[4300,170],[4340,160],[4428,222],[4394,266],[4300,196]]], // the car park beside the bus yard
 [DRY,[[4604,404],[4650,376],[4900,470],[4900,560],[4760,560],[4604,480]]],
 [DRY,[[4700,540],[4900,560],[4900,690],[4600,690],[4640,656]]],
 [DRY,[[4440,290],[4500,350],[4600,400],[4612,470],[4560,480],[4400,300]]],[DRY,[[4390,150],[4560,215],[4640,300],[4720,420],[4660,420],[4560,320],[4400,225]]],
 [DRY,[[4370,690],[4440,690],[4470,800],[4440,870],[4420,1010],[4370,1010]]],
 [DRY,[[4140,30],[4290,120],[4270,160],[4120,50]]],
 [DRY,[[3080,-500],[3180,-480],[3232,-420],[3290,-290],[3400,-150],[3380,-140],[3262,-262],[3222,-352],[3160,-440],[3080,-460]]]]
const TILE=500,within=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
const bounds=p=>[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))]
const cut=AREAS.map(([to,p,bare])=>({to,p,bare,box:bounds(p),parts:T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]).map(t=>{let [a,b,c]=t.map(i=>p[i]);return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0?[a,c,b]:[a,b,c]})}))
// a convex outline split along the line from a to b: [the part to the right of it, the rest]
function split(p,a,b){
 let inn=[],out=[],side=q=>(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0])
 p.forEach((q,i)=>{let r=p[(i+1)%p.length],s=side(q),t=side(r);if(s>=0)inn.push(q);if(s<=0)out.push(q);if(s*t<0){let k=s/(s-t),m=[q[0]+(r[0]-q[0])*k,q[1]+(r[1]-q[1])*k];inn.push(m);out.push(m)}})
 return [inn,out].map(o=>o.length>2&&Math.abs(o.reduce((s,q,i)=>{let r=o[(i+1)%o.length];return s+q[0]*r[1]-r[0]*q[1]},0))>.02?o:null)}
function resurface(data,box){
 for(let c of cut){if(c.box[0]>box[2]||c.box[2]<box[0]||c.box[1]>box[3]||c.box[3]<box[1])continue
  let moved=[]
  data.ground.forEach((layer,k)=>{if(k===c.to||k===11||k===2||!c.bare&&(!k||k>12))return
   let [v,index]=layer,V=[],I=[],changed=false,keep=p=>{let n=V.length/2;for(let q of p)V.push(q[0]*10,q[1]*10);for(let i=2;i<p.length;i++)I.push(n,n+i-1,n+i)}
   for(let i=0;i<index.length;i+=3){let t=[0,1,2].map(j=>[v[2*index[i+j]]/10,v[2*index[i+j]+1]/10]),b=bounds(t),rest=[t]
    if(b[0]<c.box[2]&&b[2]>c.box[0]&&b[1]<c.box[3]&&b[3]>c.box[1])for(let q of c.parts)rest=rest.flatMap(p=>{let left=[],inn=p;for(let j=0;j<3&&inn;j++){let [a,o]=split(inn,q[j],q[(j+1)%3]);if(o)left.push(o);inn=a}if(!inn)return [p];moved.push(inn);changed=true;return left})
    for(let p of rest)keep(p)}
   if(changed)data.ground[k]=[V,I]})
  if(moved.length){let [v,index]=data.ground[c.to]||[[],[]],V=[...v],I=[...index];for(let p of moved){let n=V.length/2;for(let q of p)V.push(q[0]*10,q[1]*10);for(let i=2;i<p.length;i++)I.push(n,n+i-1,n+i)}data.ground[c.to]=[V,I]}
  if(c.bare){data.curbs=data.curbs.filter(p=>!within(...p[p.length>>1],c.p));for(let k of ['marks','lamps','trees','signs','rest'])if(data[k])data[k]=data[k].filter(([x,z])=>!within(x,z,c.p))}}}

// ---------------------------------------------------------------- what stands there
const free=(x,z,h=4,r=2)=>roadAt(x,z)[0]>r&&!houseAt(x,z)&&fitsUnder(x,z,h,r)
// a long vehicle that never moves, its nose towards r. f(kit) draws it: kit.b(along, across, foot, long, wide, high, colour)
function vehicle(x,z,r,L,W,f){
 let d=[Math.sin(r),Math.cos(r)],e=[d[1],-d[0]],st=store('trim',x,z),g=gnd(x,z),b=(a,o,y,l,w,h,col,type=13)=>block(st,x+d[0]*a+e[0]*o,z+d[1]*a+e[1]*o,g+y,h,w,l,...d,C3(col),type,.3)
 f(b);furniture.push([x-d[0]*(L/2-W/2),z-d[1]*(L/2-W/2),x+d[0]*(L/2-W/2),z+d[1]*(L/2-W/2),W/2,false])}
const wheels=(b,list,W)=>{for(let a of list)b(a,0,-.4,.95,W-.06,1.32,0x1c1c1d)}
const BODY=[0xe9e6dc,0xe4e0d2,0xdfe3e2],STRIPE=[0x2f6b52,0xb98a2c,0x2c5f86]
const bus=(x,z,r)=>vehicle(x,z,r,11.8,2.5,b=>{let k=hash(x,z),c=BODY[Math.floor(k*3)];wheels(b,[-3.4,3.1],2.5);b(0,0,.38,11.8,2.46,1,c);b(0,0,1.38,11.5,2.42,.95,0x23292c);b(0,0,2.33,11.8,2.46,.55,c);b(0,0,.95,11.84,2.5,.22,STRIPE[Math.floor(hash(z,x)*3)]);b(-1.5,0,2.88,2.6,1.5,.22,0xc9cbc8)})
const BOX=[0xa04a35,0x35618a,0x8a8d8c,0x4c7a5a,0xb7702f,0xd9d6cb],CAB=[0xe8e6df,0xe8e6df,0xb23a2c,0x2f5f8f,0xd8d6cc]
const truck=(x,z,r)=>vehicle(x,z,r,15,2.5,b=>{let k=hash(x,z),q=hash(z,x),load=q<.38;b(-1.6,0,1.15,11.8,2.45,.24,0x4a4643);wheels(b,[-6.3,-5,-3.7],2.45);if(load)b(-1.6,0,1.4,11.7,2.44,2.55,BOX[Math.floor(k*6)],21)
 if(k<.62){let c=CAB[Math.floor(q*5)];wheels(b,[3.6,6.4],2.45);b(6.1,0,.75,2.3,2.46,2.35,c);b(6.32,0,1.75,1.9,2.5,.8,0x22282b);b(4.2,0,.8,2.6,1,.4,0x333130)}else for(let e of [-1,1])b(3,e*.8,0,.2,.2,1.2,0x55524e)})
// a row of them side by side: n vehicles from [x, z], a step apart towards `along`, each facing `face`
function* line([x,z],along,n,step,share=1){for(let i=0;i<n;i++){let q=[x+Math.sin(along)*i*step,z+Math.cos(along)*i*step];if(hash(q[0]*3,q[1])<share)yield q}}
const THINGS=[] // [x, z, reach, how to draw it], drawn with the square they stand on
const row=(draw,from,along,face,n,step,share,p)=>{for(let q of line(from,along,n,step,share))if(!p||within(...q,p))THINGS.push([...q,9,()=>{let d=[Math.sin(face),Math.cos(face)];if([-7,-3.5,0,3.5,7].every(a=>roadAt(q[0]+d[0]*a,q[1]+d[1]*a)[0]>1.6&&!houseAt(q[0]+d[0]*a,q[1]+d[1]*a)&&fitsUnder(q[0]+d[0]*a,q[1]+d[1]*a,4.2,1.3)))draw(...q,face)}])}
const EAST=1.95 // the buses stand nose to the freeway
for(let [from,n] of [[[3150,-306],11],[[3176,-284],11],[[3160,-322],4]])row(bus,from,EAST+.02,EAST-.62,n,5.2,.86,depot)
row(truck,[4514,846],3.02,1.72,13,3.5,.9);row(truck,[4540,812],1.57,.05,13,3.6,.8);row(truck,[4548,900],1.57,3.1,12,3.6,.85);row(truck,[4528,760],2.36,2.36-.9,8,4,.8);row(truck,[4650,884],1.57,1.6,7,17,.9);row(truck,[4650,890],1.57,1.6,7,17,.75)
row(bus,[4470,262],2.18,2.18,3,16,.7,buses)
// the bus yard: a long line down the middle, bays for waiting, and a shelter along the edge
const PAINT9=0xd8d5ca,stripe=(a,b,w=.12,col=PAINT9)=>paintLine((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],b[1]-a[1]),Math.hypot(b[0]-a[0],b[1]-a[1]),w,col,.012)
const DOWN=[.832,.555],OVER=[.555,-.832],yard=(a,b)=>[4500+DOWN[0]*a+OVER[0]*b,300+DOWN[1]*a+OVER[1]*b] // a: along the yard to the south-east, b: across it to the north-east
THINGS.push([...yard(0,6),70,()=>{stripe(yard(-62,6),yard(98,6),.4);for(let i=0;i<9;i++)stripe(yard(56+i*4,-20),yard(51+i*4,-9))
 for(let i=0;i<7;i++)stripe(yard(-60+i*2.4,10),yard(-57+i*2.4,16),.35,0xc99a2f)}])
THINGS.push([...yard(66,-25),26,()=>{let [x,z]=yard(66,-25),st=store('trim',x,z),g=gnd(x,z);block(st,x,z,g,.18,44,3.4,...OVER,C3(0xa9a498),8,.2);if(!fitsUnder(x,z,3.6,2))return
 block(st,x,z,g+2.85,.16,44,3.2,...OVER,C3(0x7e8a90),21,.2);for(let i=-3;i<=3;i++){let q=yard(66+i*7,-25);pole(0x5d676c,q[0],1.5,q[1],.14,2.8,.14);furniture.push([...q,...q,.12,false])}}])
// green shade nets on posts over the cars at the loose end of the freeway
for(let i=0;i<3;i++)for(let j=0;j<2;j++){let x=3414+i*8+j*4,z=-108+i*7-j*15;THINGS.push([x,z,6,()=>{if(!free(x,z,3.4,3))return
 let st=store('trim',x,z),r=3.3,g=gnd(x,z),c=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([a,b])=>[x+a*.86+b*.5,z-a*.5+b*.86]);c.forEach((p,k)=>{let q=c[(k+1)%4],n=[(p[0]+q[0])/2-x,(p[1]+q[1])/2-z];pole(0x3f7d6d,p[0],1.15,p[1],.1,2.3,.1);furniture.push([...p,...p,.1,false])
  for(let d of [1,-1])face([[p[0],g+2.3,p[1]],[q[0],g+2.3,q[1]],[x,g+3.3,z]],[n[0]*.2*d,d,n[1]*.2*d],0x2c7a62,[[0,5],[6,5],[3,8]],13)})}])}
// cars on the rough car park between the roads: [middle, heading of a row, cars in it]
const CARS=[[[4332,196],2.18,26],[[4338,187],2.18,18],[[4392,224],2.18,8]].flatMap(([[x,z],r,n])=>Array.from({length:n},(_,i)=>[x+Math.sin(r)*i*2.8,z+Math.cos(r)*i*2.8,r+Math.PI/2])).filter(([x,z])=>hash(x,z)<.72)
// low scrub and a few small trees on the dry ground
const VELD=cut.filter(c=>c.to===DRY)
function scrubs(box){let out=[];for(let c of VELD)for(let x=Math.ceil(c.box[0]/9)*9;x<c.box[2];x+=9)for(let z=Math.ceil(c.box[1]/9)*9;z<c.box[3];z+=9){
 let X=x+(hash(x,z)-.5)*8,Z=z+(hash(z,x)-.5)*8,k=hash(x*3,z*5);if(k>.3||X<box[0]||X>=box[2]||Z<box[1]||Z>=box[3]||!within(X,Z,c.p)||cut.some(o=>o.to===YARD&&within(X,Z,o.p))||!free(X,Z,3.5,2.4))continue
 out.push(k<.07?[X,Z,3,3+k*12,3+k*10]:[X,Z,7,.9+k*2,1.6+k*7])}return out}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(data.freeway||i<5||i>9||j<-2||j>2||!data.ground)return;data.freeway=true // the square can be asked for again
 let box=[i*TILE,j*TILE,(i+1)*TILE,(j+1)*TILE],here=([x,z])=>x>=box[0]&&x<box[2]&&z>=box[1]&&z<box[3];resurface(data,box)
 if(area!==CITY.areas.find(a=>a.name==='bowl')?.name)return
 for(let t of THINGS)if(here(t))(data.local??=[]).push(t)
 for(let c of CARS)if(here(c)&&free(c[0],c[1],2,1.6))data.cars.push(c)
 data.trees=(data.trees||[]).concat(scrubs(box))})
return {deck,paint,bothWays,furnish,unfinished}})()
