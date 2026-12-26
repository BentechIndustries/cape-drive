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
  if(h[0]+h[1]>=.4)for(let j=0;j<cuts;j++){let [x,y,z]=mix(A,B,(j+.5)/cuts),list=lapped(s,e,x,z,y)?gaps:shut;list.at(-1)?.[1]===j?list.at(-1)[1]=j+1:list.push([j,j+1])}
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
    // Where two roads draw together the walls between them stop before they touch. One of the two closes the slit that is left.
    for(let [a,b] of gaps)for(let j=a;j<b;j++){let [x,y,z]=mix(A,B,(j+.5)/cuts);if(!joined(s,x,z,y)&&joined(s,x+out(e)[0]*.5,z+out(e)[2]*.5,y,o=>o.n>s.n))strip(j/cuts,(j+1)/cuts,w=>e*w/2,w=>e*(w/2+.6),-.04,top,13,'road')}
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
const lanesOf=w=>Math.max(1,Math.round((w-1.5)/3.6)),SHOULDER=.45
// The lanes of the freeway, counted and measured by eye in aerial pictures. For each road: where it starts and ends, how
// many lanes it has, the edge they are measured from (1 the left one, -1 the right one), the shoulder between that edge
// and the first line, and the width of a lane. Where two of them change along the road there is a pair, for its start and its
// end, or `at` says how far along: [metres, lanes, shoulder, width], ... Where two roads run together the edge is the outer
// one of each, so that their lines run on into those of the road that they make. dash: how long the dashes between the lanes
// are, from how far along they are different, and how long they are there. stripes: the wedge between this road and the one
// that it runs together with has yellow arrowheads, counted from the start of the road, or from its end when -1. closed:
// from here to there boxes close off the left of a ramp. open: how far along another lane opens on the left, and on the right.
// arrows: how far along they lie, and what each lane from left to right has: s straight on, l and r a turn, L and R both.
const GAP={1.5:3,3:4,4.5:7.5} // between dashes of this length: in the city, on the way into it, and further out
const LANES=[
 [[2815,-605],[3402,-101],3,1,1.5,3.65],[[3423,-36],[2809,-586],3,1,2.1,3.6], // Helen Suzman Boulevard
 // Nelson Mandela Boulevard, away from the city
 [[3596,-186],[3818,-212],4,1,.5,3.5],[[3818,-212],[4311,122],4,1,0,0,{at:[[0,4,.5,3.5],[60,3.55,1.7,3.6],[110,3,2.3,3.6]],dash:[3]}],
 [[4311,122],[4714,461],2,-1,[1.9,1.6],[3.6,3.7],{dash:[3,95,1.5],stripes:1}],[[4714,461],[4661,647],2,-1,1.6,3.7],
 [[4661,647],[4463,1089],2,-1,[1.6,1.1],3.7,{dash:[1.5,440,4.5],stripes:-1}],[[4463,1089],[4468,1123],2,-1,1.1,3.7,{dash:[4.5],stripes:1}],
 [[4468,1123],[4475,1192],3,-1,1.1,3.7,{dash:[4.5]}],[[4475,1192],[4530,1309],3,-1,1.1,3.7,{dash:[4.5]}],[[4530,1309],[4662,1455],3,-1,1.1,3.7,{dash:[4.5]}],[[4662,1455],[4773,1575],3,-1,1.1,3.7],
 // and towards it
 [[4761,1584],[4597,1406],3,-1,1.1,3.7,{dash:[1.5,150,4.5]}],[[4597,1406],[4487,1269],3,-1,1.1,3.7,{dash:[4.5]}],[[4487,1269],[4453,1122],3,-1,1.1,3.7,{dash:[4.5],stripes:1}],
 [[4453,1122],[4440,869],2,-1,[1.1,1.6],3.7,{dash:[4.5,115,1.5],stripes:1}],[[4440,869],[4456,829],2,-1,1.6,3.7],[[4456,829],[4613,653],2,-1,1.6,3.7],[[4613,653],[4626,632],2,-1,1.6,3.7],
 [[4626,632],[4238,155],2,-1,[1.6,2.35],[3.7,3.65],{dash:[1.5,575,3]}],// at the end of which a lane opens on each side for those who turn off at the lights
 [[4238,155],[3762,-130],3,1,0,0,{at:[[0,3,2.7,3.65],[250,3,2.8,3.67],[330,3,2.1,3.68],[395,3,2.1,3.68],[420,3,2.7,3.65],[440,3,3.3,3.65],[500,3,3.9,3.65],[520,3,4.1,3.7],[563,3,4.9,3.7]],
  dash:[3,430,1.5],open:[395,445],arrows:[[370,'LsR'],[437,'lssR'],[513,'lssRr'],[552,'lssRr']]}],
 // the ramps to and from the N1, and those by the railway
 [[4311,122],[4722,422],2,1,2.3,3.6,{dash:[3,95,1.5]}],[[4722,422],[4840,521],2,1,[2.3,2.1],3.6],[[4794,539],[4238,155],2,1,[2.1,2.7],[3.6,3.65],{dash:[1.5,590,3]}],
 [[4453,1122],[4374,786],2,1,0,0,{at:[[0,2,1.24,3.7],[40,2,.6,3.6]],dash:[4.5,115,1.5]}],
 [[4390,757],[4470,1089],2,1,.6,3.6,{dash:[1.5,270,4.5]}],[[4470,1089],[4468,1123],2,1,[.6,1.8],[3.6,3.7],{dash:[4.5]}],
 [[4487,1269],[4253,1095],1,1,[1.8,2.1],[3.7,4.1]],[[4469,1119],[4662,1455],1,1,0,0,{at:[[268,1,4.3,3.7],[389,1,1.8,3.7]],closed:[8,268]}]]
// How the lanes lie r metres along a road, where it is w wide: how many, the shoulder, the width of a lane, and how far
// the last line is from the edge that they are measured from.
const layouts=new Map(),near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<4
const between=(rows,r)=>{let i=rows.findIndex(q=>q[0]>r),b=rows.at(i),a=i>0?rows[i-1]:b;return a.map((v,j)=>a===b?v:v+(b[j]-v)*(r-a[0])/(b[0]-a[0]))} // rows of [r, ...]
function layout(pieces){
 let n=pieces[0].n;if(layouts.has(n))return layouts.get(n)
 let E=ends(pieces),start=new Map(),long=0;for(let s of pieces){start.set(s,long);long+=s.l}
 let [,,most,from,edge,wide,more={}]=LANES.find(([p,q])=>near(p,E[0])&&near(q,E[1]))||[,,Math.max(...pieces.map(s=>lanesOf(s.w0))),1,.75,0]
 let pair=v=>v.length?v:[v,v],[A,B]=pair(edge),[C,D]=pair(wide),rows=more.at||[[0,most,A,C],[long,most,B,D]]
 let at=(w,r)=>{
  let [,n,S,L]=between(rows,r);L||=(w-1.5)/n
  // where the road is too narrow the shoulder gives way first, then the lanes get narrower, and at last there is one fewer
  let over=S+n*L+SHOULDER-w,give=clamp(over,0,S-SHOULDER);S-=give;over-=give
  if(over>.01){let least=2*SHOULDER+2.9*n;L=w>=least||n<2?L-over/n:Math.min(2.9+(least-w)*.3,(w-2*SHOULDER)/(n-1))}
  return {n,S,L,far:Math.min(w-SHOULDER,S+n*L)}}
 let o={from,most,more,start,at};layouts.set(n,o);return o}
// what a piece q of the freeway has at a point: how far it is from the edge that the lanes are measured from, and those lanes
const across=(q,x,z)=>{let o=layout(deckPieces[q.n]),t=clamp(along(q,x,z),0,1),w=q.w0+(q.w1-q.w0)*t;return {o,w,road:q.n,d:w/2-o.from*((x-q.x)*q.dz-(z-q.z)*q.dx),...o.at(w,o.start.get(q)+t*q.l)}}
// For the traffic: the lane that runs on into the next road, the second one from that edge. off: how far it lies to the left of
// the middle of the road, wide: how wide it is, sides: how many lanes there are to its right and to its left.
// street: what the traffic knows of the road, which is a raised one when its id is less than 0.
function lane(street,x,z){
 if(street.id>=0)return street.way&&street.w>=9&&ONWARD.find(o=>o.p.some(([u,v],i)=>{if(!i)return false;let [a,b]=o.p[i-1],l=Math.hypot(u-a,v-b),t=((x-a)*(u-a)+(z-b)*(v-b))/l;return t>-1&&t<l+1&&Math.abs((x-a)*(v-b)-(z-b)*(u-a))/l<1}))?.lane||null
 let q=deckCells.at(x,z).find(q=>{let t=q.n===-1-street.id&&along(q,x,z);return t===t&&t!==false});if(!q||unfinished(q))return null
 if(!q.freeway){ // one half of a road with an island: its lanes lie between its left edge and that. Cars drive on the one in the middle, or the right one of two
  let half=CITY.islands.sides.get(q.n);if(!half)return null
  let {o,w}=across(q,x,z),r=o.start.get(q)+clamp(along(q,x,z),0,1)*q.l,n=half.lanes,right=CITY.islands.side(q.n,r)?.[0]??w/2,room=w/2+right,first=n===2?Math.min(room/2,3.6):room/n
  let closed=HATCHED.some(([u,v,from,to])=>touch(ends(deckPieces[q.n])[0],[u,v])&&r>from-30&&r<to)
  return n===1?{off:(w/2-right)/2,wide:3.2,sides:[0,0]}:n===2?{off:(w/2-first-right)/2,wide:room/2,sides:[0,1]}:{off:w/2-first*1.5,wide:first,sides:[1,closed?0:1]}}
 let {o,w,S,L,far}=across(q,x,z),count=Math.floor((far-S)/L+.4),two=count>1,sides=[Math.max(0,count-2),two?1:0]
 return {off:o.from*(w/2-S-L*(two?1.5:.5)),wide:L,sides:o.from>0?sides:sides.reverse()}}
// Lines between the lanes of every raised road, broken ones along the edge of a road where another one joins it, and solid
// ones between two directions. The freeway also has a yellow line on its left and a white one on its right.
// Where people cross the foot of a ramp: [the end of the road, x, z, metres from there to the two lines]
const CROSSINGS=[[3423,-35,1.2,4.6]]
// The westbound half of the Voortrekker Road bridge has its left lane closed off with stripes.
// [x, z of the start of the road, from, to, over how many metres it narrows at each end]
const HATCHED=[[7564,1138,172,1e3,30,0],[7248,1236,0,190,0,45]]
function paint(pieces,part){
 let [first]=pieces;if(CITY.land.decks[first.n][4]?.own||unfinished(first)&&!surfaced(pieces))return
 let at=[0],most=Math.max(...pieces.map(s=>s.w)),fw=first.freeway,half=CITY.islands.sides.get(first.n)
 for(let s of pieces)at.push(at.at(-1)+s.l)
 let long=at.at(-1),find=r=>{let i=0;while(i<pieces.length-1&&at[i+1]<=r)i++;return i}
 // the lines begin behind the place where people cross
 let foot=Math.max(0,...CROSSINGS.filter(([x,z])=>touch(ends(pieces)[0],[x,z])).map(c=>c[3]+.6))
 // a point r metres along the road and o to the left of its middle, on piece i
 let spot=(i,r,o)=>{let s=pieces[i],t=clamp((r-at[i])/s.l,0,1),k=1/Math.max(.7,s.ax*s.dz-s.az*s.dx),m=1/Math.max(.7,s.bx*s.dz-s.bz*s.dx),x=s.x+s.ax*k*o+(s.u+s.bx*m*o-s.x-s.ax*k*o)*t,z=s.z+s.az*k*o+(s.v+s.bz*m*o-s.z-s.az*k*o)*t;return [x,deckTop(s,t,x,z),z]}
 let wide=(i,r)=>{let s=pieces[i];return s.w0+(s.w1-s.w0)*clamp((r-at[i])/s.l,0,1)}
 let stroke=(a,b,f,w,col)=>{let c=C3(col),mid=(a+b)/2
  for(let i=find(a);i<pieces.length&&at[i]<b-.01;i++){let p=Math.max(a,at[i]),q=Math.min(b,at[i+1]),s=pieces[i];if(q-p<.01)continue
   let to=(part((s.x+s.u)/2,(s.z+s.v)/2).paint??={v:[],c:[],m:[],r:[]}),F=[f(wide(i,p),p),f(wide(i,q),q)],Q=[[p,-1,0],[p,1,0],[q,1,1],[q,-1,1]].map(([r,e,k])=>{let v=spot(i,r,F[k]+e*w/2);v[1]+=.03;return v})
   for(let k of [0,2,1,0,3,2]){to.v.push(...Q[k]);to.c.push(c.r,c.g,c.b);to.m.push((k===1||k===2?1:-1)*w/2,(k>1?q:p)-mid,w/2,(b-a)/2);to.r.push(Math.atan2(s.dx,s.dz))}}}
 // is the line f at r on the top of the road, and not on another road that goes over it?
 let shown=(r,f)=>{let i=find(r),s=pieces[i],[x,y,z]=spot(i,r,f(wide(i,r),r));return s.h0+s.h1>.1&&!others(s,x,z,y).some(o=>before(o,s)&&!half?.other.has(o.n)&&!follows(o.n,s.n))}
 let dashes=(f,on,off,w,test=shown)=>{for(let r=Math.max(off/2,foot);r+on<=long;r+=on+off)if(test(r+on/2,f))stroke(r,r+on,f,w,LINE)}
 // from where the test holds to where it stops, to within a quarter of a metre
 let solidLine=(f,w,col,test=shown)=>{
  let n=Math.max(1,Math.round(long/2)),d=long/n,at=k=>test(clamp(k*d,.05,long-.05),f),was=false,from=0
  for(let k=0;k<=n;k++){let now=at(k);if(now===was)continue
   let a=k-1,b=k;if(k)for(let i=0;i<3;i++){let m=(a+b)/2;if(at(m)===now)b=m;else a=m}
   if(now)from=b*d;else stroke(from,a*d,f,w,col);was=now}
  if(was)stroke(from,long,f,w,col)}
 // what runs beside the road at r on side e: another road that goes the same way, or the other way?
 let beside=(r,e,way=1)=>{let i=find(r),s=pieces[i],[x,y,z]=spot(i,r,e*(wide(i,r)/2+.5));return [s,others(s,x,z,y).filter(o=>(o.dx*s.dx+o.dz*s.dz)*way>.2&&!follows(o.n,s.n))]}
 let point=(r,f)=>{let i=find(r);return spot(i,r,f(wide(i,r),r))}
 if(bothWays.has(first.name))solidLine(()=>0,.13,LINE)
 else if(CITY.areas.some(a=>a.two?.[first.name])){solidLine(()=>2.4,.12,SIDE);dashes(()=>-1.3,3,6,.12)} // the freeways of the island: two lanes and a hard shoulder, painted as tools/city.py does it on the ground before and after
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
  let o=layout(pieces),e=o.from,{dash:[a,till=long,b=a]=[1.5],stripes,closed,open:[more,last]=[1e4,1e4],arrows=[]}=o.more,line=f=>(w,r)=>e*(w/2-f(o.at(w,r),r,w)/stretch(r)),here=r=>o.at(wide(find(r),r),r)
  // Where the road bends its cross-section is longer by this much, as spot() draws it. The shoulders and lanes are not.
  function stretch(r){let i=find(r),s=pieces[i],t=clamp((r-at[i])/s.l,0,1);return (1-t)/Math.max(.7,s.ax*s.dz-s.az*s.dx)+t/Math.max(.7,s.bx*s.dz-s.bz*s.dx)}
  // the other roads of the freeway that run together with this one at r on the line f
  let both=(r,f)=>{let i=find(r),s=pieces[i],[x,y,z]=spot(i,r,f(wide(i,r),r));return others(s,x,z,y).filter(q=>q.freeway&&!follows(q.n,s.n)&&q.dx*s.dx+q.dz*s.dz>.2).map(q=>across(q,x,z))}
  // A line is left out where it would run among the lanes of the other one, and one of two along the edges that lie on each other.
  let clear=(r,f,by)=>{let s=pieces[find(r)];return !both(r,f).some(q=>q.d>q.S+by&&q.d<q.far-by||by<.2&&q.road<s.n&&[q.S,q.far].some(v=>Math.abs(q.d-v)<=by))}
  for(let [from,to,l] of [[0,till,a],[till,long,b]])for(let j=1;j<o.most;j++)dashes(line(q=>q.S+q.L*j),l,GAP[l],.15,(r,f)=>{let q=here(r);return r>from&&r<to&&j<q.n-.5&&q.S+q.L*j<q.far-.6*q.L&&clear(r,f,.5)})
  // where a lane opens the line along the edge moves out to the wall and ends there, and dashes go on in its place
  solidLine(line((q,r)=>T.MathUtils.lerp(q.S,SHOULDER,clamp((r-more)/35,0,1))),.15,e>0?SIDE:LINE,(r,f)=>r>foot&&r<more+40&&clear(r,f,.1));solidLine(line((q,r,w)=>T.MathUtils.lerp(q.far,w-SHOULDER,clamp((r-last)/25,0,1))),.15,e>0?LINE:SIDE,(r,f)=>r>foot&&r<last+47&&clear(r,f,.1))
  dashes(line(q=>q.S),b,GAP[b],.15,r=>r>more);dashes(line(q=>q.far),b,GAP[b],.15,r=>r>last)
  for(let [r,list] of arrows){let {n,S,L}=here(r),s=pieces[find(r)],to=(part((s.x+s.u)/2,(s.z+s.v)/2).paint??={v:[],c:[],m:[],r:[]}),w=wide(find(r),r),x=(r>more?[SHOULDER]:[]).concat(Array.from({length:Math.round(n)+1},(_,i)=>S+i*L),r>last?[w-SHOULDER]:[])
   for(let i=0;i<list.length;i++)arrow(to,(a,q)=>{let v=spot(find(r+a),r+a,w/2-(x[i]+x[i+1])/2+q);v[1]+=.03;return v},Math.atan2(s.dx,s.dz),list[i],LINE)}
  // yellow arrowheads against the traffic, up to where the roads part. a, b: how far the last lines of the two are from the middle
  if(stripes)for(let k=3;k<long;k+=3){
   let r=stripes>0?k:long-k,w=wide(find(r),r)/2,a=w-here(r).far,b=Math.max(...both(r,()=>-e*(w+.5)).map(o=>o.far-o.d))-w-.5
   if(a-b>.6&&a-b<9)for(let c of [a,b])bar(r,r-(a-b)*.35,e*c,e*(a+b)/2,.55,SIDE)}
  if(closed)for(let r=closed[0];r<closed[1];r+=5){let w=wide(find(r),r),a=w/2-.45,b=w/2-here(r).S+.1,box=[[r,a],[r+1,a],[r+5,b],[r+4,b]];box.forEach((p,i)=>{let n=box[(i+1)%4];bar(p[0],n[0],p[1],n[1],.13,SIDE)})}
 }else if(CITY.areas.some(o=>o.two?.[first.name])){ // a freeway of the island: as tools/city.py paints it on the ground before and after
  solidLine(()=>2.4,.12,SIDE);dashes(()=>-1.3,2.8,6.2,.11)
 }else{ // lanes change in number with the width of the road
  let lanes=w=>Math.max(1,Math.round(w/3.5))
  for(let n=2;n<=lanes(most);n++)for(let j=1;j<n;j++)dashes(w=>w*(j/n-.5),1.5,3,.13,(r,f)=>lanes(wide(find(r),r))===n&&shown(r,f))
  for(let e of [1,-1]){let line=way=>(r,f)=>{let [s,l]=beside(r,e,way);return l.length>0&&!l.some(o=>before(o,s))&&shown(r,f)}
   dashes(w=>e*(w/2-.1),1.5,1.5,.2,line(1));solidLine(w=>e*(w/2-.1),.16,LINE,line(-1))}}
 // two lines across the road for people who cross on foot, a and b metres from its start or, when negative, from its end
 for(let [x,z,a,b] of CROSSINGS)for(let [e,p] of ends(pieces).entries())if(touch(p,[x,z]))for(let d of [a,b]){let r=e?long-d:d,w=wide(find(r),r);bar(r,r,w/2-.35,-w/2+.35,.2,LINE)}
 // a line from o metres left of the middle at r to u metres at q
 function bar(r,q,o,u,w,col){let c=C3(col),s=pieces[find(r)],n=Math.ceil(Math.hypot(q-r,u-o)/3),to=(part((s.x+s.u)/2,(s.z+s.v)/2).paint??={v:[],c:[],m:[],r:[]})
  for(let j=0;j<n;j++){let P=[[j/n,-1],[j/n,1],[(j+1)/n,1],[(j+1)/n,-1]].map(([t,e])=>{let R=r+(q-r)*t,O=o+(u-o)*t,l=Math.hypot(q-r,u-o)||1,rr=R-e*w/2*(u-o)/l,oo=O+e*w/2*(q-r)/l,v=spot(clamp(find(clamp(rr,0,long)),0,pieces.length-1),rr,oo);v[1]+=.03;return v}),L=Math.hypot(q-r,u-o)
   for(let k of [0,2,1,0,3,2]){to.v.push(...P[k]);to.c.push(c.r,c.g,c.b);to.m.push((k===1||k===2?1:-1)*w/2,((k>1?j+1:j)/n-.5)*L,w/2,L/2);to.r.push(Math.atan2(s.dx,s.dz))}}}
}

// An arrow on a lane, 5 m long. place(a, o) is the spot a metres along and o to the left of its tail, kind: a letter as in LANES.
const HEAD=[[3.3,-.42],[5,0],[3.3,.42]],BRANCH=[[2.7,-.1],[3.9,.4],[3.75,.66],[2.7,.1]],BARB=[[3.4,.9],[4.15,.22],[4.95,1.2]]
function arrow(to,place,r,kind,col){
 let c=C3(col),side=/l/i.test(kind)?1:/r/i.test(kind)?-1:0,on=/[sLR]/.test(kind),back=on?1.6:0
 let fill=p=>{for(let i=2;i<p.length;i++)for(let [a,o] of [p[0],p[i-1],p[i]]){to.v.push(...place(a,o));to.c.push(c.r,c.g,c.b);to.m.push(o,a,0,9);to.r.push(r)}}
 for(let a=0;a<(on?3.3:2.7);a+=1.1)fill([[a,-.1],[Math.min(a+1.1,on?3.3:2.7),-.1],[Math.min(a+1.1,on?3.3:2.7),.1],[a,.1]])
 if(on)fill(HEAD);if(side)for(let p of [BRANCH,BARB]){let q=p.map(([a,o])=>[a-back,o*side]);fill(side>0?q:q.reverse())}}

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
// The lights by the convention centre, where the freeway ends, measured in an aerial picture. MOUTH: what is tar there, but for
// the island ISLE before the slip road into Walter Sisulu Avenue. SOUTH: the kerb round the convention centre, with the railing
// right behind it. What is painted there comes further down.
const SOUTH=[[3762.4,-119.9],[3750,-119],[3740,-118.2],[3730,-117.2],[3722,-116.2],[3716,-114.4],[3711,-111.5],[3707.4,-107],[3705.7,-101],[3706.2,-96],[3705.5,-89.7]]
const NORTH=[[3762.4,-140.6],[3749,-141],[3735,-140.9],[3722,-140.6]],NOSE=[[3709,-138.4],[3707.5,-136.9],[3700,-135.4],[3690,-133.6],[3680,-131.7],[3672,-129.8],[3663.6,-126.7]] // a drive joins in between them
const MOUTH=[...NORTH,[3714,-139.6],...NOSE,[3672,-118.6],[3695.5,-97.6],[3701,-93.5],...[...SOUTH].reverse(),[3765,-120],[3765,-140]],ISLE=[[3681.8,-115.8],[3683,-116.8],[3697.2,-118.3],[3697.8,-117.4],[3693.6,-104.9],[3692.6,-104.8]]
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
 [DRY,[[3080,-500],[3180,-480],[3232,-420],[3290,-290],[3400,-150],[3380,-140],[3262,-262],[3222,-352],[3160,-440],[3080,-460]]],
 [0,MOUTH,true],[3,ISLE,true]]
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
// a long vehicle that never moves, its nose towards r. f(kit) draws it: kit.b(along, across, foot, long, wide, high, colour), and may say how far its nose is from the middle
function vehicle(x,z,r,L,W,f){
 let d=[Math.sin(r),Math.cos(r)],e=[d[1],-d[0]],st=store('trim',x,z),g=gnd(x,z),b=(a,o,y,l,w,h,col,type=13)=>block(st,x+d[0]*a+e[0]*o,z+d[1]*a+e[1]*o,g+y,h,w,l,...d,C3(col),type,.3)
 let nose=(f(b)||L/2)-W/2;furniture.push([x-d[0]*(L/2-W/2),z-d[1]*(L/2-W/2),x+d[0]*nose,z+d[1]*nose,W/2,false])}
const wheels=(b,list,W)=>{for(let a of list)b(a,0,-.4,.95,W-.06,1.32,0x1c1c1d)}
const BODY=[0xe9e6dc,0xe4e0d2,0xdfe3e2],STRIPE=[0x2f6b52,0xb98a2c,0x2c5f86]
const bus=(x,z,r)=>vehicle(x,z,r,11.8,2.5,b=>{let k=hash(x,z),c=BODY[Math.floor(k*3)];wheels(b,[-3.4,3.1],2.5);b(0,0,.38,11.8,2.46,1,c);b(0,0,1.38,11.5,2.42,.95,0x23292c);b(0,0,2.33,11.8,2.46,.55,c);b(0,0,.95,11.84,2.5,.22,STRIPE[Math.floor(hash(z,x)*3)]);b(-1.5,0,2.88,2.6,1.5,.22,0xc9cbc8)})
const BOX=[0xa04a35,0x35618a,0x8a8d8c,0x4c7a5a,0xb7702f,0xd9d6cb],CAB=[0xe8e6df,0xe8e6df,0xb23a2c,0x2f5f8f,0xd8d6cc]
const truck=(x,z,r)=>vehicle(x,z,r,15,2.5,b=>{let k=hash(x,z),q=hash(z,x),load=q<.38;b(-1.6,0,1.15,11.8,2.45,.24,0x4a4643);wheels(b,[-6.3,-5,-3.7],2.45);if(load)b(-1.6,0,1.4,11.7,2.44,2.55,BOX[Math.floor(k*6)],21)
 if(k<.62){let c=CAB[Math.floor(q*5)];wheels(b,[3.6,6.4],2.45);b(6.1,0,.75,2.3,2.46,2.35,c);b(6.32,0,1.75,1.9,2.5,.8,0x22282b);b(4.2,0,.8,2.6,1,.4,0x333130)}else for(let e of [-1,1])b(3,e*.8,0,.2,.2,1.2,0x55524e);if(k>=.62)return 4.3}) // a trailer on its own ends there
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
 let st=store('trim',x,z),r=3.3,g=gnd(x,z),c=[[-r,-r],[r,-r],[r,r],[-r,r]].map(([a,b])=>[x+a*.86+b*.5,z-a*.5+b*.86]);c.forEach((p,k)=>{let q=c[(k+1)%4],n=[(p[0]+q[0])/2-x,(p[1]+q[1])/2-z];let h=g+2.34-gnd(...p);pole(0x3f7d6d,p[0],h/2,p[1],.1,h,.1);furniture.push([...p,...p,.1,false])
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
 let box=[i*TILE,j*TILE,(i+1)*TILE,(j+1)*TILE],here=([x,z])=>x>=box[0]&&x<box[2]&&z>=box[1]&&z<box[3]
 if(i===7&&j===-1&&data.curbs)data.curbs=data.curbs.flatMap(c=>outside(c,[[3769,-141],...MOUTH,[3769,-119]]))
 resurface(data,box)
 if(area!==CITY.areas.find(a=>a.name==='bowl')?.name)return
 for(let t of THINGS)if(here(t))(data.local??=[]).push(t)
 for(let c of CARS)if(here(c)&&free(c[0],c[1],2,1.6))data.cars.push(c)
 data.trees=(data.trees||[]).concat(scrubs(box))})

// ---------------------------------------------------------------- where it goes on along the ground
// East of its two outer ramps the freeway keeps its two lanes each way, but the tables take it for a street with three. And it
// ends at the lights by the convention centre with five lanes, where they have a street of ten metres. ONWARD: the middle of
// these roads as in the tables, and the lane that the traffic drives on, as lane() gives it.
const ONWARD=[{p:[[4840.1,521.3],[4846.9,525.2],[4860.9,532.9],[4871.5,538.4],[4882.2,543.8],[4893,549],[4903.9,554],[4914.9,558.7],[4922.4,561.6],[4933.6,565.7],[4945,569.5],[4956.5,573.1],[4968,576.5],[4979.5,579.7],[4995,583.6],[5022.3,590],
   [5038,593.2],[5049.8,595.3],[5061.6,597.3],[5077.4,599.6],[5093.3,601.7],[5109.2,603.6],[5129.1,605.5],[5145,606.8],[5157,607.6],[5165,607.9],[5173,608],[5185,607.8],[5193,607.5],[5200.9,606.9],[5212.8,605.7],[5223,604.2]],lane:{off:-2.5,wide:3.6,sides:[0,1]}},
 {p:[[5108,620.2],[5048.6,611.4],[5028.9,608.1],[5013.2,605],[4997.6,601.7],[4982,598.1],[4966.5,594.2],[4951,590.1],[4912.5,579.3],[4893.3,573.7],[4878,569],[4859,562.8],[4843.9,557.6],[4793.8,539.4]],lane:{off:-2.5,wide:3.6,sides:[0,1]}},
 {p:[[3762.4,-130],[3746.7,-129.9],[3735,-129.3],[3727.7,-128.5]],lane:{off:-.4,wide:3.8,sides:[2,2]}},
 {p:[[3727.7,-128.5],[3714,-129.3],[3703.6,-127.7],[3690,-125],[3673.7,-122.2],[3664.1,-121.7],[3647.5,-116.1]],lane:{off:1.9,wide:3.8,sides:[2,1]}}]
// What is painted at the lights: [line, colour as in data.marks, broken?], and arrows as [x, z, heading, what it says]
const LINES=[[[[3762.4,-136],[3743,-135.7]],0,1],[[[3743,-135.7],[3735,-135.4],[3720,-134.3],[3710,-132.9],[3700,-131],[3690,-129.1],[3680,-127.2],[3671.3,-125.4]],0],
 [[[3762.4,-132.2],[3743,-132]],0,1],[[[3743,-132],[3735,-131.6],[3720,-130.4],[3710,-128.9],[3700,-127],[3690,-125],[3675.4,-122.3]],0],
 [[[3762.4,-128.5],[3743,-128.5]],0,1],[[[3743,-128.5],[3735,-128],[3720,-126.5],[3710,-125],[3700,-123.3],[3690,-121.6],[3678.9,-119.8]],0],
 [[[3762.4,-124.8],[3743,-124.7],[3730,-123.9],[3720,-122.9],[3709.5,-121.1]],0,1],[[[3749,-140.4],[3740,-139.9],[3730,-139.1],[3720,-138.1],[3712.5,-137]],0,1],[[[3712.5,-137],[3700,-134.9],[3690,-133.1],[3680,-131.2],[3672,-129.3],[3668.6,-128.4]],0],
 [[[3709.5,-121.1],[3698.2,-118.9]],0],[[[3709.5,-120.9],[3704,-119.2],[3699.6,-116.4],[3698,-114.2]],0],[[[3709.2,-117.3],[3705.5,-114.9],[3702.6,-111.6],[3701,-108.8]],0]]
const ARROWS=[[3731.4,-137.2,-1.63,'r'],[3731.6,-133.2,-1.63,'R'],[3731.8,-129.5,-1.64,'s'],[3732.2,-125.8,-1.64,'s'],[3732.6,-121.2,-1.65,'l'],[3692,-131.3,-1.76,'r'],[3692.2,-127.4,-1.76,'R'],[3692.4,-123.7,-1.76,'s'],[3692.8,-120.2,-1.74,'s'],[3703.3,-117.2,-.53,'l'],[3708.6,-114.9,-.5,'l']]
// what is left of a line outside an outline
function outside(line,p){
 let runs=[],run=null;line.forEach((q,k)=>{if(!k){if(!within(...q,p))runs.push(run=[q]);return}
  let a=line[k-1],n=Math.ceil(2*Math.hypot(q[0]-a[0],q[1]-a[1]))
  for(let i=1;i<=n;i++){let at=[a[0]+(q[0]-a[0])*i/n,a[1]+(q[1]-a[1])*i/n],out=!within(...at,p);if(out&&!run)runs.push(run=[at]);else if(run&&(!out||i===n))run.push(at);if(!out)run=null}})
 return runs.filter(r=>r.length>1)}
CITY.local.push((area,i,j,data)=>{
 if(j!==1&&j!==-1||i<7||i>10||i===8||!data.marks||data.onward)return;data.onward=true // the square can be asked for again
 let here=(x,z)=>Math.floor(x/TILE)===i&&Math.floor(z/TILE)===j
 // a line, o to the left of p, from a to b metres along it. The 1 at the end of a mark says that it was placed by hand
 let draw=(p,col,broken,o=0,from=0,to=1e4)=>{let run=0;each(p,(_,__,L,r,X,Z)=>{
  let S=Math.sin(r),C=Math.cos(r),add=(a,n)=>{let x=X+(a+n/2)*S+o*C,z=Z+(a+n/2)*C-o*S;if(run+a>=from&&run+a+n<=to&&here(x,z))data.marks.push([x,z,r,n,.15,col,1])}
  if(broken)for(let a=(4.5-(run+3)%4.5)%4.5;a<L;a+=4.5)add(a,1.5);else{let n=Math.ceil(L/6);for(let k=0;k<n;k++)add(L*k/n,L/n+.05)}
  run+=L})}
 if(j===1){
  for(let {p} of ONWARD.slice(0,2))data.marks=data.marks.filter(([x,z,,,w,,own])=>{let on=false;if(!own&&w<.13)each(p,(_,__,L,r,X,Z)=>{let a=(x-X)*Math.sin(r)+(z-Z)*Math.cos(r);on||=a>-2&&a<L+2&&Math.abs((x-X)*Math.cos(r)-(z-Z)*Math.sin(r))<4.8});return !on})
  // beyond 315 m another road leaves the one going out, and before 92 m one runs into the one coming in: no yellow line there
  if(area==='port')for(let [{p},from,to] of [[ONWARD[0],0,315],[ONWARD[1],92,1e4]]){draw(p,0,true,-.7);draw(p,0,false,-4.3);draw(p,1,false,2.9,from,to)}
  return}
 if(area!=='bowl'||i!==7)return
 // the lights: stop and give way lines, kerbs, railing, lamps
 for(let [p,col,broken] of LINES)draw(p,col,broken)
 data.marks.push([3675.1,-122.5,.93,18.2,.4,0,1]);for(let k=0;k<13;k++)data.marks.push([3695.6+k*.88,-109.9+k*.23,1.31,.5,.3,0,1])
 data.curbs.push(SOUTH,NORTH,NOSE,[...ISLE,ISLE[0]])
 data.walls=(data.walls||[]).filter(([x,z])=>!(x>3704&&x<3760&&z>-126&&z<-92))
 each(SOUTH.slice(0,-1),(_,__,L,r,X,Z)=>{let n=Math.round(L/2.4);for(let k=0;k<n;k++){let a=L*(k+.5)/n;data.walls.push([X+a*Math.sin(r)+.8*Math.cos(r),Z+a*Math.cos(r)-.8*Math.sin(r),r,1,.69])}})
 data.lamps.push([3738,-141.8,.016],[3705.5,-137.6,.2],[3734.5,-116.6,-2.97],[3708.4,-107.4,-2.1],[3690.5,-111.5,-2.6])
 data.signals=data.signals.map(q=>within(q[0],q[1],MOUTH)?[3683.4,-115.8,q[2]]:q);data.signals.push([3666.2,-129,-1.336]);data.signs.push([3684.2,-115.2,-1.336,'Nelson Mandela Boulevard'],[3746.4,-141.9,-1.565,'Nelson Mandela Boulevard'])
 ;(data.local??=[]).push([3712,-122,32,()=>{for(let [x,z,r,kind] of ARROWS)arrow(lines,(a,o)=>[x+a*Math.sin(r)+o*Math.cos(r),.014,z+a*Math.cos(r)-o*Math.sin(r)],r,kind,SIDE)
  for(let k=0;k<3;k++){let x=3700.6+k*2.5,h=.95-k*.27;for(let e of [1,-1])paintLine(x+.5,-119.1-.42*k+e*h/2,Math.atan2(-1.1,-e*h),Math.hypot(1.1,h),.3,SIDE)}}])})
return {deck,paint,lane,bothWays,furnish,unfinished}})()
