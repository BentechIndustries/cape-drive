// Cape Town Stadium, outside and inside. Up the wide steps onto the raised square, through a gate, up one of the six
// stairs behind the skin and out over the top tier. Behind its last row a ladder goes into the hollow roof, and a hatch
// at the end of the walkway in there leads out onto the glass.
//
// Known: the outline and the three flights of steps from the map; 290 by 265 m, 50 m high, a skin of 26 to 38 m, 72
// bays, three tiers, walkways on levels 2 and 6, the upper one 25 m up, and a glass roof whose inner 16 m are clear, all
// from the architects and the stadium's fact sheet. Photographs gave the look of the seats, stairs, roof and columns.
// Guessed: heights in between, the number of rows, the walkway on level 4, and everything about the way onto the roof.
//
// index.html calls CITY.stadium() where the Green Point landmarks are built.
CITY.rests??=[] // where a climber wakes after a deadly fall
CITY.stadium=()=>{
const [cx,cz,,A,E]=GP.stadium,N=144 // two steps round for each of the 72 bays
const turn=-3.356,as_=sin(turn),ac=cos(turn) // along the pitch, as the map has it. The outline alone is too round to tell
// ---- places. i runs round the building, 0 to 144, from the north end by the west side; it need not be whole. u runs from
// the front row, 0, to the outermost edge, 1. Heights are above the pitch.
const phi=i=>i/N*2*PI
const memo=new Map(),spoke=i=>{let q=memo.get(i);if(q)return q
 let c=cos(phi(i)),s=sin(phi(i)),out=1/hypot(c/A,s/E),in_=(Math.abs(c/70)**3+Math.abs(s/50)**3)**(-1/3)
 q={x:c*as_+s*ac,z:c*ac-s*as_,in_,w:out-in_,k:cos(2*phi(i))};if(memo.size<4e4)memo.set(i,q);return q}
const flat=(i,u)=>{let q=spoke(i),r=q.in_+u*q.w;return [cx+q.x*r,cz+q.z*r]}
let base=0;for(let i=0;i<N;i+=4)base=Math.max(base,gnd(...flat(i,.02)));base+=.12
const at=(i,u,y)=>{let [x,z]=flat(i,u);return [x,base+(typeof y==='function'?y(i):y),z]}
const arc=(i,u)=>{let [x,z]=flat(i-.5,u),[X,Z]=flat(i+.5,u);return hypot(X-x,Z-z)} // metres in one step round
// ---- heights
const D=6.5,L4=18.9,L6=25 // the raised square with level 2, and the walkways on levels 4 and 6
const top=i=>43.5-5.5*spoke(i).k // the rim dips at the two ends
const uIn=i=>.05*(1-spoke(i).k),glassIn=i=>37.5-2*spoke(i).k,RIM=.9
const glass=(i,u)=>glassIn(i)+(top(i)-.3-glassIn(i))*(u-uIn(i))/(RIM-uIn(i)),under=(i,u)=>glass(i,u)-3.4
const skinU=(i,y)=>{let t=clamp((y-11)/(top(i)-11),0,1),k=.93+.07*sin(PI*Math.min(1,t*1.25)*.62);return 1-(1-k)*(spoke(i).in_+spoke(i).w)/spoke(i).w}
// ---- tiers: rows from front to back
const TIERS=[
 {u0:0,u1:.36,n:30,y:(i,r)=>1+(D-1)*(r/29)**1.12},
 {u0:.27,u1:.47,n:17,y:(i,r)=>11.9+(L4-11.9)*r/16},
 {u0:.44,u1:.745,n:20,y:(i,r)=>25.6+(9.3-3.6*spoke(i).k)*r/19}]
const rowU=(t,r)=>t.u0+(t.u1-t.u0)*r/t.n
const AISLE=4 // an aisle every so many steps
const DOORS=[];for(let i=2;i<N;i+=8)DOORS.push(i) // the openings from level 6 into the top tier

// ---- triangles by kind of surface and by eighth of the building
const bins_=new Map(),bin=(kind,i)=>{let k=kind+','+Math.floor(((i%N)+N)%N/18);if(!bins_.has(k))bins_.set(k,{kind,v:[],c:[],t:[]});return bins_.get(k)}
const tones=new Map(),tone=h=>typeof h==='object'?h:tones.get(h)||(tones.set(h,C3(h)),tones.get(h))
function put(b,p,col,uv){
 let c=tone(col);for(let k=2;k<p.length;k++)for(let j of [0,k-1,k]){b.v.push(...p[j]);b.c.push(c.r,c.g,c.b);if(uv)b.t.push(...uv[j])}}
// from i0 to i1 in whole steps, leaving out the gaps [from, to]
function steps(i0,i1,gaps,f){
 let cuts=[[i0,i1]]
 for(let [a,b] of gaps||[])for(let o of [-N,0,N])cuts=cuts.flatMap(([p,q])=>b+o<=p||a+o>=q?[[p,q]]:[[p,a+o],[b+o,q]].filter(([m,n])=>n-m>1e-4))
 for(let [p,q] of cuts)for(let i=p;i<q-1e-6;){let j=Math.min(q,Math.floor(i+1e-6)+1);f(i,j);i=j}}
// a strip round the building between two lines [u, y]
const hv=(q,i)=>typeof q==='function'?q(i):q
function round(kind,[u0,y0],[u1,y1],col,gaps,from=0,to=N,uv){
 steps(from,to,gaps,(i,j)=>put(bin(kind,i),[at(i,hv(u0,i),y0),at(j,hv(u0,j),y0),at(j,hv(u1,j),y1),at(i,hv(u1,i),y1)],typeof col==='function'?col(i):col,uv?.(i,j)))}
// a box between two points, w wide and h high; the points are the middle of its underside
function bar(kind,i,a,b,w,h,col,ends=true){
 let d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=hypot(d[0],d[2]),sx,sz,ux=0,uy=h,uz=0
 if(l<.01*Math.abs(d[1])){sx=w/2;sz=0;ux=0;uy=0;uz=h}else{sx=-d[2]/l*w/2;sz=d[0]/l*w/2}
 let q=(p,s,k)=>[p[0]+s*sx+k*ux,p[1]+k*uy,p[2]+s*sz+k*uz],B=bin(kind,i)
 for(let [s,k,S,K] of [[-1,0,1,0],[1,0,1,1],[1,1,-1,1],[-1,1,-1,0]])put(B,[q(a,s,k),q(a,S,K),q(b,S,K),q(b,s,k)],col)
 if(ends)for(let p of [a,b])put(B,[q(p,-1,0),q(p,1,0),q(p,1,1),q(p,-1,1)],col)}
const post=(i,[x,y,z],h,w,col,kind='near')=>bar(kind,i,[x,y,z-w/2],[x,y+h,z-w/2],w,w,col,false)
// a rail 1.05 m high along a line of points on the floor
function rail(i,line,col=0xb9bdbd,every=2){
 let left=0
 for(let k=1;k<line.length;k++){
  let a=line[k-1],b=line[k],l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);if(l<.05)continue
  for(let h of [.5,1])bar('near',i,[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.05,.05,col,false)
  for(let s=left;s<l;s+=every)post(i,a.map((q,m)=>q+(b[m]-q)*s/l),1.02,.05,col)
  left=(Math.ceil((l-left)/every)*every-(l-left))%every}
 post(i,line.at(-1),1.02,.05,col)}

const CONCRETE=0x8f908e,PALE=0xa3a4a1,DARK=0x55575a,SOFFIT=0x8c8a83,GATE=0x3c4448,STEEL=0xe6e8e6,GRATE=0x7f8587,TAN=0xb7a88c,YELLOW=0xd9a514

// ================================================================ what is seen from far away
// ---- the skin: twelve pale bands with a dark line between them. Only its outside is drawn here, so that from inside one
// looks through the thin inner copy below at the city.
{const pale=C3(0xeef1f0),seam=C3(0xa3acb0),b=bin('skin',0),B=bin('veil',0)
 for(let j=0;j<12;j++)for(let [t,u,c] of [[j/12,(j+.93)/12,pale],[(j+.93)/12,(j+1)/12,seam]]){let y=t=>i=>11+(top(i)-11)*t
  for(let i=0;i<N;i++){let q=[at(i,skinU(i,y(t)(i)),y(t)),at(i+1,skinU(i+1,y(t)(i+1)),y(t)),at(i+1,skinU(i+1,y(u)(i+1)),y(u)),at(i,skinU(i,y(u)(i)),y(u))];put(b,q,c);put(B,[...q].reverse(),c)}}}
// ---- the rim: a gutter with an open steel ring over it
const RIM_OUT=i=>skinU(i,top(i))
// its outer wall stands 15 cm inside the skin, with a lip over the gap: in one place with it, the two flickered along the top
const RIM_IN=i=>RIM_OUT(i)-.15/spoke(i).w
round('shell',[RIM_IN,top],[RIM_IN,i=>top(i)-1.5],PALE);round('shell',[RIM_OUT,top],[RIM_IN,top],PALE);round('shell',[RIM_OUT,i=>top(i)-1.5],[RIM,i=>top(i)-1.5],0xcfd3d1);round('shell',[RIM,i=>top(i)-1.5],[RIM,i=>top(i)-.3],STEEL)
for(let i=0;i<N;i++){
 let o=j=>at(j,RIM_OUT(j)-.004,i=>top(i)-.05),q=j=>at(j,RIM+.004,i=>top(i)-.05)
 bar('shell',i,o(i),o(i+1),.38,.38,STEEL,false);bar('shell',i,q(i),q(i+1),.32,.32,STEEL,false);i%2?bar('shell',i,o(i),q(i+1),.24,.24,STEEL,false):bar('shell',i,q(i),o(i+1),.24,.24,STEEL,false)}
// ---- the roof: panes with a pale coat, then 16 m of clear glass round the opening
const HATCH=[36,108].map(i=>({i,u:.36,ladder:.8})) // the way up is on both long sides
const over=(i,m,u)=>i+m/arc(i,u) // so many metres further round
const panes=(i,u,j,U)=>{let m=u=>[i,j].map(k=>[k*2,u*24]);let [a,b]=m(u),[d,c]=m(U);return [a,b,c,d]}
{const CLEAR=i=>uIn(i)+.2
 let cuts=[...Array.from({length:7},(_,k)=>k/6)]
 const strip=(kind,u,U,col,gaps)=>steps(0,N,gaps,(i,j)=>{let a=hv(u,i),b=hv(u,j),c=hv(U,j),d=hv(U,i);put(bin(kind,i),[at(i,a,glass(i,a)),at(j,b,glass(j,b)),at(j,c,glass(j,c)),at(i,d,glass(i,d))],col,panes(i,a,j,c))})
 // bands of glass; the one with the hatches is cut where they are
 let edge=HATCH[0].u,W=spoke(36).w,lines=[CLEAR,edge,edge+1.2/W,...cuts.map(k=>.44+(RIM-.44)*k)]
 for(let k=1;k<lines.length;k++)strip('glass',lines[k-1],lines[k],0xd3dedb,k===2?HATCH.map(h=>[over(h.i,.55,edge),over(h.i,1.75,edge)]):null)
 for(let k=0;k<4;k++)strip('clear',i=>uIn(i)+k*.05,i=>uIn(i)+(k+1)*.05,0xffffff)}
// ---- the pale membrane under it, and the face of it round the opening
{const lines=[i=>uIn(i)+.012,.2,.36,.5,.62,.74,.8-1.4/spoke(36).w,.8,.87,.93]
 for(let k=1;k<lines.length;k++){let u=lines[k-1],U=lines[k];round('belly',[u,i=>under(i,hv(u,i))],[U,i=>under(i,hv(U,i))],0xd8d0bd,k===7?HATCH.map(h=>[over(h.i,-.75,.8),over(h.i,.75,.8)]):null)}
 round('belly',[.93,i=>under(i,.93)],[.93,i=>top(i)-1.5],0xd8d0bd)
 round('shell',[i=>uIn(i)+.012,i=>under(i,uIn(i))],[uIn,i=>glassIn(i)-.9],0xe9e6da);round('shell',[uIn,i=>glassIn(i)-.9],[uIn,i=>glassIn(i)+.12],STEEL)}
// ---- the bowl as three plain slopes, for whoever looks in from the hills. The rows take its place close by.
for(let t of TIERS){round('far',[t.u0+.004,i=>t.y(i,0)-.5],[t.u1,i=>t.y(i,t.n-1)-.55],0xa4a8a8);if(t.u1<.7)round('far',[t.u1+.002,i=>t.y(i,t.n-1)-.6],[t.u1+.002,i=>t.y(i,t.n-1)+4],DARK)}
// ---- the raised square, traced from the map and satellite pictures: [east, north] in half metres from a corner
const spot=([a,b])=>[2099+a*.4953,-1709.3+b*.4953]
const FLIGHTS=[[[180,520],[240,482]],[[985,848],[880,912]],[[605,1112],[500,975]]] // the outer foot of each flight of steps
const square=[],sides=[],flights=FLIGHTS.map(([a,b])=>{
 let [p,q]=[spot(a),spot(b)],l=hypot(q[0]-p[0],q[1]-p[1]),tx=(q[0]-p[0])/l,tz=(q[1]-p[1])/l,nx=-tz,nz=tx
 if((cx-p[0])*nx+(cz-p[1])*nz<0){nx=-nx;nz=-nz}
 let low=1e9;for(let s=0;s<=l;s+=3)low=Math.min(low,gnd(p[0]+tx*s,p[1]+tz*s))
 let n=Math.ceil((base+D-low)/.16),run=n*.36;return {p,q,l,tx,tz,nx,nz,n,run,P:[p[0]+nx*run,p[1]+nz*run],Q:[q[0]+nx*run,q[1]+nz*run]}})
{let ring=(a,b,n)=>{let ia=dirOf(spot(a)),ib=dirOf(spot(b));if(ib<ia)ib+=N;for(let k=0;k<=n;k++){let i=ia+(ib-ia)*k/n;square.push(flat(i,1+6.5/spoke(i).w))}}
 function dirOf([x,z]){let dx=x-cx,dz=z-cz,a=dx*as_+dz*ac,b=dx*ac-dz*as_;return (Math.atan2(b,a)/(2*PI)*N+N)%N}
 let [w,e,s]=flights,go=f=>square.push(f.p,f.P,f.Q,f.q)
 go(w);square.push(spot([285,548]))
 // the narrow part round the north. i runs the other way round or the same way, whichever goes by the north end
 let a=dirOf(spot([412,465])),b=dirOf(spot([912,690])),d=((b-a)%N+N)%N,north=((0-a)%N+N)%N<d;if(!north)d-=N
 for(let k=0;k<=40;k++){let i=a+d*k/40;square.push(flat(i,1+6.5/spoke(i).w))}
 square.push(spot([920,735]));go(e);go(s)}
const inner=Array.from({length:N},(_,i)=>flat(i,.9)),TILE=12
{const v2=p=>new T.Vector2(...p),pts=[...square,...inner]
 // cut into tiles, because the search for the ground underfoot looks at every triangle that reaches into its square
 const cut=(p,k,v,s)=>{let o=[];for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length],x=(a[k]-v)*s,y=(b[k]-v)*s;if(x>=0)o.push(a);if(x>=0!==y>=0){let t=x/(x-y);o.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])}}return o}
 const tiled=(p,f)=>{let X=p.map(q=>q[0]),Z=p.map(q=>q[1]);for(let i=Math.floor(Math.min(...X)/TILE);i*TILE<Math.max(...X);i++)for(let j=Math.floor(Math.min(...Z)/TILE);j*TILE<Math.max(...Z);j++){let q=p;for(let c of [[0,i*TILE,1],[0,i*TILE+TILE,-1],[1,j*TILE,1],[1,j*TILE+TILE,-1]])if(q.length)q=cut(q,...c);if(q.length>2)f(q)}}
 for(let t of T.ShapeUtils.triangulateShape(square.map(v2),[inner.map(v2)]))tiled(t.map(k=>pts[k]),q=>put(bin('ground',0),q.map(([x,z])=>[x,base+D,z]),0xffffff,q.map(([x,z])=>[x/6,z/6])))
 // the pitch
 let field=Array.from({length:N/2},(_,i)=>flat(i*2,.004));for(let k=0;k<field.length;k++)tiled([[cx,cz],field[k],field[(k+1)%field.length]],q=>put(bin('turf',0),q.map(([x,z])=>[x,base,z]),0xffffff,q.map(([x,z])=>{let a=(x-cx)*as_+(z-cz)*ac,b=(x-cx)*ac-(z-cz)*as_;return [.5+b/110,.5+a/150]})))}
// its walls, with a parapet along the top
for(let k=0;k<square.length;k++){
 let a=square[k],b=square[(k+1)%square.length],f=flights.find(f=>f.P===a&&f.Q===b);if(f)continue
 let l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/6)),flank=flights.some(f=>f.p===a&&f.P===b||f.Q===a&&f.q===b)
 for(let s=0;s<n;s++){let [p,q]=[s,s+1].map(s=>[a[0]+(b[0]-a[0])*s/n,a[1]+(b[1]-a[1])*s/n]),Y=base+D
  put(bin('shell',0),[[p[0],Math.min(gnd(...p),Y)-.6,p[1]],[q[0],Math.min(gnd(...q),Y)-.6,q[1]],[q[0],Y,q[1]],[p[0],Y,p[1]]],0x9b978d)
  bar('shell',0,[p[0],Y,p[1]],[q[0],Y,q[1]],.3,1.05,PALE)}
 if(!flank)furniture.push([...a,...b,.15,true])}
for(let f of flights){
 let {p,q,n,nx,nz}=f,Y=base+D
 for(let k=0;k<n;k++){let y=Y-(n-1-k)*.16-.16,m=k*.36,P=[p[0]+nx*m,p[1]+nz*m],Q=[q[0]+nx*m,q[1]+nz*m],up=[nx*.36,nz*.36],c=k%2?0x929391:0x898a88
  put(bin('steps',0),[[P[0],y-.16,P[1]],[Q[0],y-.16,Q[1]],[Q[0],y,Q[1]],[P[0],y,P[1]]],0x87847c);put(bin('steps',0),[[P[0],y,P[1]],[Q[0],y,Q[1]],[Q[0]+up[0],y,Q[1]+up[1]],[P[0]+up[0],y,P[1]+up[1]]],c)}
 for(let s=1;s<f.l/12;s++){let m=s*f.l/Math.ceil(f.l/12),x=p[0]+f.tx*m,z=p[1]+f.tz*m;rail(0,[[x+nx*.4,Y-n*.16+.16,z+nz*.4],[x+nx*f.run,Y,z+nz*f.run]],0x8d9294,3)} // handrails
 furniture.push([...p,...q,.15,true])}

// ================================================================ what is only drawn close by
// ---- rows of concrete, and the seats on them
const seatsUv=(i,j,u)=>{let l=arc((i+j)/2,u)*(j-i)/4;return [[0,0],[l,0],[l,1],[0,1]]}
TIERS.forEach((t,T_)=>{
 let step=r=>i=>t.y(i,r),upper=T_===2
 for(let r=0;r<t.n;r++){
  let u=rowU(t,r),U=rowU(t,r+1),gaps=null
  if(upper&&r)gaps=DOORS.filter(i=>r<doorTop(i)).map(i=>doorAt(i))
  round('near',[u,step(r)],[U,step(r)],i=>i%2?CONCRETE:0x8a8b89,gaps)
  if(r)round('near',[u,step(r-1)],[u,step(r)],SOFFIT,gaps)
  if(r===t.n-1&&!upper)continue // the last step is the walkway
  if(upper&&r===t.n-1)round('near',[U-.001,step(r)],[U-.001,i=>t.y(i,r)-.9],SOFFIT) // the wall behind the top row stands at U
  // seats, with a gap at each aisle
  let aisles=[];for(let i=0;i<=N;i+=AISLE){let w=.62/arc(i,u);aisles.push([i-w,i+w])}
  if(!r)continue // people walk along the front
  let s=u+(U-u)*.6,b=u+(U-u)*.68
  steps(0,N,[...aisles,...gaps||[]],(i,j)=>{let y=k=>t.y(k,r),B=bin('seats',i),uv=seatsUv(i,j,u)
   put(B,[at(i,s,y(i)+.42),at(j,s,y(j)+.42),at(j,b,y(j)+.82),at(i,b,y(i)+.82)],0xffffff,uv)
   put(B,[at(i,s-.45*(U-u),y(i)+.4),at(j,s-.45*(U-u),y(j)+.4),at(j,s,y(j)+.42),at(i,s,y(i)+.42)],0xb9bcbc,uv)})
  // a step halfway up each riser, where it is too high for one stride
  for(let i=0;i<N;i+=AISLE){let h=t.y(i,r)-t.y(i,r-1);if(h<.3||gaps?.some(([a,b])=>i>a&&i<b))continue
   let w=.6/arc(i,u),m=u-(U-u)*.42,y=t.y(i,r-1)+h/2
   put(bin('near',i),[at(i-w,m,y),at(i+w,m,y),at(i+w,u,y),at(i-w,u,y)],0xb4b4ae)
   put(bin('near',i),[at(i-w,m,y-h/2),at(i+w,m,y-h/2),at(i+w,m,y),at(i-w,m,y)],SOFFIT)
   for(let e of [i-w,i+w])put(bin('near',i),[at(e,m,y-h/2),at(e,u,y-h/2),at(e,u,y),at(e,m,y)],SOFFIT)}}
 // the parapet in front
 let y0=i=>t.y(i,0),f=t.u0-.003
 if(T_){round('near',[f,i=>y0(i)-1.1],[f,i=>y0(i)+.95],PALE);round('near',[f+.003,y0],[f+.003,i=>y0(i)+.95],PALE);round('near',[f,i=>y0(i)+.95],[f+.003,i=>y0(i)+.95],PALE)}
 else round('near',[0,-.3],[0,i=>y0(i)],PALE)})
function doorAt(i){let w=1.3/arc(i,.5);return [i-w,i+w]}
function doorTop(i){let r=1;while(r<7&&TIERS[2].y(i,r)-.35<L6+.3+2.2)r++;return r} // row 7 is the last one that ends inside the wall of the walkway
// rail along the front of the lowest row, open at the aisles, where steps go down to the grass
for(let i=0;i<N;i+=AISLE){let w=.7/arc(i,.01),line=[];for(let k=0;k<=4;k++)line.push(at(i+w+(AISLE-2*w)*k/4,.004,1));rail(i,line)
 for(let k of [0,1])steps(i-w,i+w,null,(a,b)=>{let u=-.009*(k+1),y=.66-k*.33;put(bin('near',i),[at(a,u,y),at(b,u,y),at(b,u+.009,y),at(a,u+.009,y)],0xb4b4ae);put(bin('near',i),[at(a,u,y-.33),at(b,u,y-.33),at(b,u,y),at(a,u,y)],SOFFIT)})}
// ---- signs: boards in the middle of the straight piece of wall from i to j at u, y high. `out` says that a board is on the
// outer side of the wall. One with words for its `back` hangs from the ceiling.
const SIGNS=[],sign=(i,j,u,y,w,h,text,more={})=>SIGNS.push({p:at(i,u,y),q:at(j,u,y),w,h,text,bg:'#24445c',...more})
// ---- the openings into the top tier, each between two walls and under a flat ceiling. Where the underside of the tier is
// higher, there is a wall over the way in, with the sign on it. At the two ends it is lower: there the flat ceiling goes on
// until the slope of the tier has come up to it, and the sign hangs a little further out.
const tierUnder=i=>u=>{let t=TIERS[2];return t.y(i,(u-t.u0)/(t.u1-t.u0)*t.n)-1},recess=[]
for(let i of DOORS){
 let [a,b]=doorAt(i),t=TIERS[2],n=doorTop(i),Y=L6+.3,u0=rowU(t,1),B=bin('near',i),uf=.553
 put(B,[at(a,u0,Y),at(b,u0,Y),at(b,uf,Y),at(a,uf,Y)],0x868786);put(B,[at(a,u0,Y),at(b,u0,Y),at(b,u0,k=>t.y(k,0)),at(a,u0,k=>t.y(k,0))],SOFFIT);put(B,[at(a,uf,L6),at(b,uf,L6),at(b,uf,Y),at(a,uf,Y)],SOFFIT)
 for(let e of [a,b]){
  for(let r=1;r<n;r++){let u=rowU(t,r),U=rowU(t,r+1),o=over(e,e<i?-.07:.07,u);bar('near',i,at(o,u,Y),at(o,U,Y),.14,t.y(e,r)+.95-Y,PALE)}
  if(rowU(t,n)<uf)put(B,[at(e,rowU(t,n),Y),at(e,uf,Y),at(e,uf,t.y(e,n)-.3),at(e,rowU(t,n),t.y(e,n)-.3)],PALE)}
 let u=rowU(t,n),H=k=>t.y(k,n)-.35,rest=tierUnder(i)(uf)-H(i),end=rest>=0?uf:rowU(t,n+.65/(t.y(i,1)-t.y(i,0)))
 bar('near',i,at(a,u-.05/spoke(i).w,H),at(b,u-.05/spoke(i).w,H),.14,1.3,PALE);put(B,[at(a,u,H),at(b,u,H),at(b,end,H),at(a,end,H)],SOFFIT)
 if(rest>=0)put(B,[at(a,uf,H),at(b,uf,H),at(b,uf,tierUnder(b)(uf)),at(a,uf,tierUnder(a)(uf))],PALE)
 else{recess.push([a,b,end]);for(let e of [a,b])put(B,[at(e,uf,tierUnder(e)(uf)),at(e,uf,H),at(e,end,H)],PALE)}
 let text='Blocks '+(601+(i-2)/2)+' – '+(604+(i-2)/2)
 if(rest>.5)sign(a,b,uf,H(i)+Math.min(.34,rest/2),2.2,.4,text,{out:true})
 else{let y=L6+2.45,v=uf+1/spoke(i).w;while(tierUnder(i)(v)<y+.32)v+=.1/spoke(i).w
  sign(a,b,v,y,2.2,.4,text,{out:true,back:'Level 6'});for(let s of [-.8,.8]){let [x,,z]=at(over(i,s,v),v+.035/spoke(i).w,0);bar('near',i,[x,base+y+.2,z],[x,base+tierUnder(i)(v)+.03,z],.04,.04,DARK,false)}}}
// ---- floors, ceilings and walls
const doors=DOORS.map(doorAt)
round('near',[.36,D],[.6,D],0x7b7c7b);round('near',[.6,D],[.8,D],0x818281);round('near',[.8,D],[.9,D],0x868786)
round('near',[.27,11],[.55,11],SOFFIT);round('near',[.55,11],[.8,11],SOFFIT)
round('near',[TIERS[1].u1,L4],[.65,L4],0x7b7c7b);round('near',[.65,L4],[.8,L4],0x818281)
round('near',[.44,24.5],[.62,24.5],SOFFIT);round('near',[.62,24.5],[.8,24.5],SOFFIT)
round('near',[.553,L6],[.68,L6],0x7b7c7b);round('near',[.68,L6],[.8,L6],0x818281);round('near',[.8,24.5],[.8,L6],PALE)
round('near',[.553,L6],[.553,i=>tierUnder(i)(.553)],PALE,doors)
round('near',[.553,i=>tierUnder(i)(.553)],[.745,i=>tierUnder(i)(.745)],SOFFIT,recess) // under the top tier
for(let [a,b,u] of recess)round('near',[u,i=>tierUnder(i)(u)],[.745,i=>tierUnder(i)(.745)],SOFFIT,null,a,b)
round('near',[.8,11],[.8,L4],PALE)
// ---- six long stairs between the walls and the skin
const doors4=[],land6=[],STAIRS=[]
for(let k=0;k<6;k++){
 let i0=k*24+7,i=i0,y=D,U0=.8,W=2.7,mid=.8+1.4/spoke(i0).w,rise=.17,go=(m,h)=>{ // m metres further, h higher at once
  let j=over(i,m,mid),u0=k=>U0+.02/spoke(k).w,u1=k=>U0+W/spoke(k).w,b=bin('near',i)
  if(h)put(b,[at(i,u0(i),y),at(i,u1(i),y),at(i,u1(i),y+h),at(i,u0(i),y+h)],0x87847c)
  y+=h
  for(let a=i,n=Math.max(1,Math.ceil((j-i)*2)),s=0;s<n;s++){let p=a+(j-a)*s/n,q=a+(j-a)*(s+1)/n
   put(b,[at(p,u0(p),y),at(q,u0(q),y),at(q,u1(q),y),at(p,u1(p),y)],h?0x979896:0x8b8c8a)}
  let was=line.at(-1);if(!was||m>1||line.n++%6===5)line.push(at(i,u1(i)-.06/spoke(i).w,y));edge.push([i,y,j,m>1]);i=j},line=[],edge=[];line.n=0
 let flight=(n,to)=>{let h=(to-y)/n;for(let s=0;s<n;s++)go(.29,h)}
 for(let s=1;s<=4;s++){flight(18,D+(L4-D)*s/4);if(s<4)go(1.5,0)}
 let d0=i;go(3.2,0);doors4.push([over(d0,.5,.8),over(i,-.5,.8)])
 flight(18,L4+3.05);go(1.5,0);flight(18,L6);d0=i;go(3,0);land6.push([d0,i])
 line.push(at(i,U0+(W-.06)/spoke(i).w,y));rail(i0+3,line,0xb9bdbd,2.4)
 let end=at(i,.8+.05/spoke(i).w,y);rail(i,[line.at(-1),end])
 STAIRS.push({i0,d4:doors4.at(-1),i,mid,run:edge.map(([i,y,j])=>[(i+j)/2,y])}) // run: the middle of every step
 // the slab under it and its outer side, with the yellow and black warning on its low end
 let low=y=>y-.42
 for(let q=0;q<edge.length;q+=6){let [a,ya]=edge[q],e=edge[Math.min(edge.length-1,q+6)],b=e[0],yb=e[1];if(q+6>=edge.length)b=edge.at(-1)[2]
  let u0=.8+.02/spoke(a).w,u1=k=>.8+W/spoke(k).w,B=bin('near',a);ya=Math.max(D,low(ya));yb=Math.max(D,low(yb))
  put(B,[at(a,u0,ya),at(b,u0,yb),at(b,u1(b),yb),at(a,u1(a),ya)],SOFFIT)
  let n=6;for(let s=0;s<n;s++){let p=a+(b-a)*s/n,r=a+(b-a)*(s+1)/n,z=(ya+(yb-ya)*s/n),Z=(ya+(yb-ya)*(s+1)/n),near=Z<D+2.3
   put(B,[at(p,u1(p),z),at(r,u1(r),Z),at(r,u1(r),Z+.5),at(p,u1(p),z+.5)],near?(s%2?YELLOW:0x222222):PALE)}}}
// walls behind the walkways. On level 2 they stand open every few metres, on level 4 only at the stairs
const open2=[];for(let i=0;i<N;i+=3)open2.push([i+.2,i+1.7])
round('near',[.8,D],[.8,D+3],PALE,open2);round('near',[.8,D+3],[.8,11],PALE)
round('near',[.8,L4],[.8,L4+2.6],PALE,doors4);round('near',[.8,L4+2.6],[.8,24.5],PALE)
{let line=[],flush=i=>{if(line.length>1)rail(i,line);line=[]} // the edge of level 6, open where the stairs come up
 steps(0,N,land6,(i,j)=>{let p=at(i,.798,L6);if(line.length&&hypot(line.at(-1)[0]-p[0],line.at(-1)[2]-p[2])>.05||i%6===0)flush(i-1);if(!line.length)line.push(p);line.push(at(j,.798,L6))});flush(N-1)}
// ---- pillars, lamps and stalls on the walkways
const ground=(p,y)=>base+y-gnd(...p)
for(let i=1;i<N;i+=4)for(let [y,h,u] of [[D,4.5,.62],[L4,5.6,.64]])bar('near',i,at(i,u,y),at(i,u+.012,y),.55,h,PALE)
for(let i=3;i<N;i+=4)for(let [y,u] of [[10.9,.56],[10.9,.72],[24.4,.58],[24.4,.72]])bar('glow',i,at(i-.6,u,y),at(i+.6,u,y),.22,.08,0xfff3d8,false)
for(let i=1;i<N;i+=8)lights9.push([...flat(i,.6),ground(flat(i,.6),10.7)],[...flat(i+4,.7),ground(flat(i+4,.7),L6+4)]) // these shine at night
const STALLS=['Braai & Rolls','Koeksisters','Coffee','Gatsby Corner','Cold Drinks','Biltong Bar'],WARE=[0x8a3b2c,0x2f5d50,0x3b4a63,0x8a6a2c]
for(let i=5,n=0;i<N;i+=12)for(let y of [D,L4]){ // pushed against the wall, between two openings of level 2
 let m=y===D?i-(i%3)+2.35:i,w=y===D?2.6:4.4;if(y===L4&&doors4.some(([a,b])=>m>a-2&&m<b+2))continue
 let e=w/2/arc(m,.78),B=(u,U,y0,y1,col)=>{let p=[at(m-e,u,y0),at(m+e,u,y0),at(m+e,U,y0),at(m-e,U,y0)],q=p.map(a=>[a[0],a[1]+y1-y0,a[2]]),b=bin('near',m);for(let s=0;s<4;s++)put(b,[p[s],p[(s+1)%4],q[(s+1)%4],q[s]],col);put(b,q,col);put(b,p,col)}
 let c=WARE[n%4];B(.755,.765,y,y+1.05,c);B(.752,.768,y+1.05,y+1.12,0xd8d5cb);B(.765,.797,y+2.5,y+3,c);B(.79,.797,y,y+2.5,DARK)
 sign(m-e,m+e,.765,y+2.75,w,.44,STALLS[n++%6],{bg:'#'+c.toString(16).padStart(6,'0')})}
// ---- the columns that carry the roof, just inside the skin
for(let i=1;i<N;i+=2){let u=y=>skinU(i,y)-1.15/spoke(i).w,Y=[D,12,18,25,31,under(i,.86)+.4],r=k=>k<1?.6:.42
 for(let k=1;k<Y.length;k++)bar('near',i,at(i,u(Y[k-1]),Y[k-1]),at(i,u(Y[k]),Y[k]),.42,.05+r(k),TAN,false)}
// ---- the fence under the edge of the skin, with the gates. Three of the twelve are open, each at the top of a flight of
// steps, and city/stadium-guards.js has somebody at every one of them. The others are locked: two leaves of steel bars as high
// as the fence beside them, which can still be climbed.
const fenceU=i=>skinU(i,11)-.004,gates=[],OPEN=[36,72,96];for(let i=0;i<N;i+=12)gates.push([i-.75,i+.75])
const OPEN_NAMES=OPEN.map(i=>i/12+1),OTHERS='Closed|Use gate '+OPEN_NAMES.slice(0,-1).join(', ')+' or '+OPEN_NAMES.at(-1)
steps(0,N,gates,(i,j)=>{let B=bin('near',i),n=Math.round((j-i)*22)
 for(let h of [.25,2.3])bar('near',i,at(i,fenceU(i),D+h),at(j,fenceU(j),D+h),.05,.06,DARK,false)
 for(let k=0;k<n;k++){let p=at(i+(j-i)*k/n,fenceU(i),D);put(B,[p,[p[0]+.035,p[1],p[2]],[p[0]+.035,p[1]+2.5,p[2]],[p[0],p[1]+2.5,p[2]]],DARK)}})
gates.forEach(([a,b],g)=>{let w=(b-a)*arc(a+.75,.86),n=Math.floor(w/1.45),i=a+.75,open=OPEN.includes(i)
 if(!open){
  let u=fenceU(i),B=bin('near',i),m=q=>a+(b-a)*q/w,bars=Math.round(w/.13) // q metres along the gate
  for(let [p,q] of [[.17,w/2-.03],[w/2+.03,w-.17]]){
   for(let h of [.08,1.15,2.36])bar('near',i,at(m(p),u,D+h),at(m(q),u,D+h),.06,.1,GATE,false)
   for(let q_ of [p,q])bar('near',i,at(m(q_),u-.0004,D+.05),at(m(q_),u+.0004,D+.05),.07,2.45,GATE)}
  for(let k=2;k<bars-1;k++){let q=w*k/bars;if(Math.abs(q-w/2)<.08)continue;let p=at(m(q),u,D+.1),o=at(m(q+.035),u,D+.1);put(B,[p,o,[o[0],o[1]+2.3,o[2]],[p[0],p[1]+2.3,p[2]]],GATE)}
  bar('near',i,at(m(w/2-.13),u,D+1.02),at(m(w/2+.13),u,D+1.02),.13,.17,YELLOW) // the lock
  for(let s of [1,-1])sign(m(w/2-2.9),m(w/2-.5),u+s*.05/spoke(i).w,D+1.72,2.7,.36,OTHERS,{out:s>0,bg:'#a3271f'})
 }else for(let k=0;k<=n;k++){let e=a+(b-a)*k/n;bar('near',i,at(e,fenceU(i)-.006,D),at(e,fenceU(i)+.006,D),.28,1.05,k%n?0x9aa0a2:DARK)}
 for(let e of [a,b])bar('near',i,at(e,fenceU(i)-.002,D),at(e,fenceU(i)+.002,D),.3,3.1,DARK)
 bar('near',i,at(a,fenceU(i),D+3.1),at(b,fenceU(i),D+3.1),.3,.6,0x24445c)
 for(let s of [1,-1])sign(a,b,fenceU(i)+s*.15/spoke(i).w,D+3.4,4.6,.5,'Gate '+(g+1),{out:s>0})})

// ---- the cables under the membrane, one for each bay
for(let i=1;i<N;i+=2)for(let k=0,n=6,u=k=>uIn(i)+.02+(.9-uIn(i))*k/n;k<n;k++){let p=k=>at(i,u(k),under(i,u(k))-.2);bar('near',i,p(k),p(k+1),.26,.24,0x5f5b50,false)}

// ================================================================ the way onto the roof
// ---- steel in the hollow of the roof: a truss on each of the 72 lines
for(let i=1;i<N;i+=2){let lo=u=>at(i,u,under(i,u)+.12),hi=u=>at(i,u,glass(i,u)-.3),a=uIn(i)+.02,n=9,u=k=>a+(.9-a)*k/n
 for(let k=0;k<n;k++){bar('roof',i,lo(u(k)),lo(u(k+1)),.2,.16,STEEL,false);bar('roof',i,hi(u(k)),hi(u(k+1)),.2,.18,STEEL,false);bar('roof',i,k%2?hi(u(k)):lo(u(k)),k%2?lo(u(k+1)):hi(u(k+1)),.12,.12,STEEL,false)}}
for(let h of HATCH){
 let {i}=h,q=spoke(i),[x0,z0]=flat(i,h.ladder),tx=q.z,tz=-q.x,W=q.w
 // d metres outwards from the ladder and s metres to the side
 let sp=(d,s,y)=>[x0+q.x*d+tx*s,base+y,z0+q.z*d+tz*s],uAt=d=>h.ladder+d/W
 let plate=(d0,d1,s0,s1,y,col=GRATE)=>{let f=hv,Y=typeof y==='function'?y:()=>y,n=Math.max(1,Math.ceil(Math.abs(d1-d0)/4))
  for(let k=0;k<n;k++){let a=d0+(d1-d0)*k/n,b=d0+(d1-d0)*(k+1)/n;for(let t of [0,.08])put(bin('roof',i),[sp(a,s0,Y(a)-t),sp(b,s0,Y(b)-t),sp(b,s1,Y(b)-t),sp(a,s1,Y(a)-t)],col)
   for(let s of [s0,s1])put(bin('roof',i),[sp(a,s,Y(a)-.08),sp(b,s,Y(b)-.08),sp(b,s,Y(b)),sp(a,s,Y(a))],col)}
  for(let d of [d0,d1])put(bin('roof',i),[sp(d,s0,Y(d)-.08),sp(d,s1,Y(d)-.08),sp(d,s1,Y(d)),sp(d,s0,Y(d))],col)}
 const ladder=(d,s,y0,y1,side)=>{ // side: 1 when the climber stands on the outer side of it
  for(let e of [-.22,.22])bar('roof',i,sp(d,s+e,y0),sp(d,s+e,y1),.05,.05,YELLOW,false)
  let n=0;for(let y=y0+.3;y<y1;y+=.3,n++)bar('roof',i,sp(d,s-.22,y),sp(d,s+.22,y),.035,.035,YELLOW,false)
  let D_=d+.09*side*-1;put(bin('roof',i),[sp(D_,s-.9,y0),sp(D_,s+.9,y0),sp(D_,s+.9,y1-.02),sp(D_,s-.9,y1-.02)],0xa9adae) // the steel sheet it is bolted to
  let [x,,z]=sp(D_,s,0);addHold({pipe:true,bare:true,x,z,nx:q.x*side,nz:q.z*side,y0:base+y0,y1:base+y1,off:.09,col:C3(YELLOW),ladder:{y:base+y0+.3175,step:.3,n,w:.22}},ownHolds)}
 let t=TIERS[2],yTop=t.y(i,19),back=(t.u1-h.ladder)*W,walk=d=>under(i,uAt(d))+.35,yWalk=walk(0)
 // 1. a gap in the wall behind the top row, and a steel bridge from it
 plate(back-.3,.12,-.9,.9,yTop);for(let s of [-.86,.86])rail(i,[sp(back+.1,s,yTop),sp(.06,s,yTop)],YELLOW,1.1)
 // 2. up the ladder, through the membrane and onto the walkway in the roof
 ladder(0,0,yTop,yWalk,-1)
 plate(0,1.7,-1.5,1.65,()=>yWalk);let end=(h.u-h.ladder)*W
 plate(end-.1,0,.65,1.65,walk)
 rail(i,[sp(1.65,1.6,yWalk),sp(1.65,-1.45,yWalk),sp(.03,-1.45,yWalk),sp(.03,-.62,yWalk)],YELLOW,1.4);{let l=[];for(let d=1.65;d>end-.05;d-=3)l.push(sp(d,1.62,walk(Math.min(0,d))));l.push(sp(end-.05,1.62,walk(end)));rail(i,l,YELLOW,2);l=[];for(let d=-.0;d>end+1.4;d-=3)l.push(sp(d,.68,walk(d)));rail(i,l,YELLOW,2)}
 for(let d=-3;d>end;d-=6)bar('glow',i,sp(d,1.15,walk(d)+2.55),sp(d-1.2,1.15,walk(d-1.2)+2.55),.12,.07,0xfff3d8,false)
 // 3. up the second ladder and out of the hatch
 let g=d=>glass(i,uAt(d));ladder(end,1.15,walk(end),g(end)+.02,1)
 for(let s of [.55,1.75])bar('roof',i,sp(end,s,g(end)-.12),sp(end+1.2,s,g(end+1.2)-.12),.1,.3,STEEL)
 bar('roof',i,sp(end+1.2,.55,g(end+1.2)-.12),sp(end+1.2,1.75,g(end+1.2)-.12),.1,.3,STEEL)
 put(bin('roof',i),[sp(end+1.25,.55,g(end+1.2)+.18),sp(end+1.25,1.75,g(end+1.2)+.18),sp(end+1.75,1.75,g(end+1.2)+1.2),sp(end+1.75,.55,g(end+1.2)+1.2)],STEEL) // the lid
 sign(over(i,1,t.u1),over(i,2.5,t.u1),t.u1,yTop+.86,1.6,.52,'Roof access|Staff only',{bg:'#d9a514',ink:'#151515'})
 CITY.rests.push(sp(back-1.2,0,yTop),sp(.8,1.1,yWalk),sp(end-1.5,1.15,g(end-1.5)));h.sp=sp;h.end=end;h.g=g;h.yTop=yTop;h.back=back;h.yWalk=yWalk}
// the wall behind the top row, open at the two bridges
{let t=TIERS[2],gaps=HATCH.map(h=>[over(h.i,-.8,t.u1),over(h.i,.8,t.u1)]),y=i=>t.y(i,19);round('near',[t.u1,i=>y(i)-1],[t.u1,i=>y(i)+1.15],PALE,gaps);round('near',[t.u1+.003,i=>y(i)-1],[t.u1+.003,i=>y(i)+1.15],PALE,gaps);round('near',[t.u1,i=>y(i)+1.15],[t.u1+.003,i=>y(i)+1.15],PALE,gaps)}
CITY.rests.push(at(STAIRS[0].i-.3,.78,L6),at(STAIRS[3].i-.3,.78,L6))
for(let {i0} of STAIRS){sign(i0-1,i0,.8,D+3.6,3.4,.6,'Levels 4 and 6 ↑');sign(i0-1,i0,.8,D+3.6,3.4,.6,'Levels 4 and 6 →',{out:true})}
// ---- two screens under the roof, at the ends, and rugby posts on the pitch
for(let i of [0,72]){let u=.3,y=under(i,u)-6.2,B=bin('near',i);bar('shell',i,at(i-3.4,u,y),at(i+3.4,u,y),.5,5.4,0x17191b);for(let e of [-2.5,2.5])bar('shell',i,at(i+e,u,y+5.4),at(i+e,u,under(i,u)),.15,.15,STEEL,false)}
for(let s of [-50,50]){let p=(a,y)=>[cx+as_*s+ac*a,base+y,cz+ac*s-as_*a];for(let a of [-2.8,2.8])post(0,p(a,0),13,.16,0xf2f2ee);bar('near',0,p(-2.8,3),p(2.8,3),.12,.12,0xf2f2ee,false)}

// ================================================================ meshes
const canvas=(w,h,draw)=>{let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));let t=CITY.drawnOnce(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const tile=t=>{t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const paneTex=tile(canvas(128,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);g.strokeStyle='#93a3a2';g.lineWidth=5;g.strokeRect(0,0,128,128)}))
const clearTex=tile(canvas(128,128,g=>{g.fillStyle='rgba(205,228,228,.22)';g.fillRect(0,0,128,128);g.strokeStyle='#f2f4f2';g.lineWidth=12;g.strokeRect(0,0,128,128)}))
const paving=tile(canvas(256,256,g=>{g.fillStyle='#838482';g.fillRect(0,0,256,256);for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=`rgba(${(i*7+j*5)%3?'255,255,255':'0,0,0'},.05)`;g.fillRect(i*64+1,j*64+1,62,62)}g.strokeStyle='#6d6e6c';g.lineWidth=2;for(let i=0;i<4;i++){g.strokeRect(i*64,0,64,256);g.strokeRect(0,i*64,256,64)}}))
// 8 seats, 4 m; the real ones are in a random mix of pale greys
const seatTex=tile(canvas(512,64,g=>{g.fillStyle='#4b4d4e';g.fillRect(0,0,512,64);['#e4e6e6','#cfd2d3','#edeeed','#b9bdbf','#e4e6e6','#d8dada','#c4c8ca','#eceded'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.roundRect(i*64+5,3,54,64,10);g.fill()})}))
const turfTex=canvas(1024,1024,g=>{ // 110 m across, 150 m along
 let X=m=>512+m*1024/110,Y=m=>512+m*1024/150
 g.fillStyle='#3f7a2c';g.fillRect(0,0,1024,1024);for(let k=-13;k<13;k++){g.fillStyle=k%2?'#44822f':'#397028';g.fillRect(0,Y(k*5.5),1024,Y(5.5)-512)}
 g.fillStyle='#8c8f8a';g.beginPath();for(let k=0;k<=144;k++){let [x,z]=flat(k,0),q=spoke(k),r=q.in_-4;g.lineTo(X(r*sin(phi(k))),Y(r*cos(phi(k))))}g.rect(1024,0,-1024,1024);g.fill('evenodd')
 g.strokeStyle='#f4f6ef';g.lineWidth=2;let line=(a,b,c,d)=>{g.beginPath();g.moveTo(X(a),Y(b));g.lineTo(X(c),Y(d));g.stroke()}
 g.strokeRect(X(-34),Y(-57),X(34)-X(-34),Y(57)-Y(-57));for(let m of [-50,-28,0,28,50])line(-34,m,34,m);g.setLineDash([14,14]);for(let m of [-10,10])line(-34,m,34,m);for(let m of [-45,45])line(-34,m,34,m);for(let a of [-29,-19,19,29])line(a,-50,a,50)})
turfTex.anisotropy=16
const L=o=>new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,...o})
const looks={
 skin:L({side:T.FrontSide,emissive:0x20262a}),veil:L({side:T.FrontSide,transparent:true,opacity:.5,depthWrite:false,emissive:0x2c3236}),
 shell:L({emissive:0x1b1d1e}),far:L({emissive:0x0c0d0e}),steps:L({}),ground:L({map:paving}),turf:L({map:turfTex}),
 glass:L({map:paneTex,emissive:0x14181a}),clear:new T.MeshLambertMaterial({map:clearTex,side:T.DoubleSide,transparent:true,vertexColors:true,depthWrite:false}),
 belly:L({emissive:0x75694c}),near:L({emissive:0x1b1b1a}),seats:L({map:seatTex,emissive:0x0c0c0c}),roof:L({emissive:0x1c1c1a}),
 glow:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})}
const CLOSE={near:230,seats:230,roof:150,glow:200,veil:200},whole=new Map(),out={}
for(let {kind,v,c,t} of bins_.values()){
 let key=CLOSE[kind]?kind+whole.size:kind;if(!whole.has(key))whole.set(key,{kind,v:[],c:[],t:[]})
 let q=whole.get(key);for(let [a,b] of [[q.v,v],[q.c,c],[q.t,t]])for(let k=0;k<b.length;k++)a.push(b[k])}
for(let {kind,v,c,t} of whole.values()){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));if(t.length)g.setAttribute('uv',CITY.sentOnce(new T.Float32BufferAttribute(t,2)));g.computeVertexNormals()
 let paint=new Uint8Array(v.length/3*4).fill(255);for(let k=0;k<v.length;k++)paint[(k/3|0)*4+k%3]=Math.round(clamp(c[k],0,1)*255)
 g.setAttribute('color',CITY.sentOnce(new T.BufferAttribute(paint,4,true)))
 if(kind==='skin'){let n=g.attributes.normal;for(let k=0;k<n.count;k++){let x=v[k*3]-cx,z=v[k*3+2]-cz,l=hypot(x,z),t=(v[k*3+1]-base-11)/32,y=t*.8-.35,m=hypot(1,y);n.setXYZ(k,x/l/m,y/m,z/l/m)}} // smooth
 {let from=g.attributes.normal.array,to=new Int8Array(v.length/3*4);for(let k=0;k<v.length;k++)to[(k/3|0)*4+k%3]=Math.round(from[k]*127);g.setAttribute('normal',CITY.sentOnce(new T.BufferAttribute(to,4,true)))}
 let o=new T.Mesh(g,looks[kind]);Object.assign(o.userData,{still:true,stadium:kind});if(CLOSE[kind])o.userData.within=CLOSE[kind]
 if(/seats|veil|far/.test(kind)){o.userData.solid=false;g.computeBoundingSphere();CITY.sentOnce(g.attributes.position)}
 o.castShadow=!/seats|veil|clear|glow|turf|ground|far/.test(kind);o.receiveShadow=!/glow|glass|clear/.test(kind);S.add(o);(out[kind]??=[]).push(o)}
// by day light comes through the skin and the roof, after dark there are only the lamps inside
{const by=Object.entries({skin:[0x20262a,0x2b2b28],belly:[0x6b6350,0x211e17],near:[0x1b1b1a,0x24231f],seats:[0x0c0c0c,0x181816],roof:[0x1c1c1a,0x2a2925]}).map(([k,c])=>[looks[k],...c.map(h=>new T.Color(h))])
 out.skin[0].onBeforeRender=(_,__,eye)=>{
  for(let o of out.far)o.visible=hypot(eye.position.x-cx,eye.position.z-cz)>175 // all the rows are there by then
  for(let [m,day,dark] of by)m.emissive.copy(day).lerp(dark,night)}}
// ---- signs, all from one picture
{let faces=SIGNS.flatMap(s=>s.back?[s,{...s,text:s.back}]:[s]),cols=2,rows=Math.ceil(new Set(faces.map(s=>s.text+s.bg)).size/cols),W=512,H=64,cell=new Map(),p=[],uv=[]
 let tex=canvas(W*cols,H*rows,g=>{g.textAlign='center';g.textBaseline='middle';for(let s of faces){let k=s.text+s.bg;if(cell.has(k))continue;let n=cell.size,x=n%cols*W,y=Math.floor(n/cols)*H;cell.set(k,[n%cols,Math.floor(n/cols)])
  g.fillStyle=s.bg;g.fillRect(x,y,W,H);g.fillStyle=s.ink||'#fff';let l=s.text.split('|');g.font=`600 ${l.length>1?27:40}px Arial`;l.forEach((q,m)=>g.fillText(q,x+W/2,y+H/2+(m-(l.length-1)/2)*30,W-30))}})
 const DEEP=.07,box=[[-1,-1],[1,-1],[1,1],[-1,1]] // the front stands so far off the wall, and the board reaches a little into it
 for(let s of SIGNS){let e=s.out?1:-1,l=hypot(s.q[0]-s.p[0],s.q[2]-s.p[2]),tx=(s.q[0]-s.p[0])/l*e,tz=(s.q[2]-s.p[2])/l*e,[x,y,z]=s.p.map((v,k)=>(v+s.q[k])/2)
  let on=([m,n],d)=>[x+tx*m*s.w/2-tz*d,y+n*s.h/2,z+tz*m*s.w/2+tx*d],face=(text,P,plain)=>{let [a,b]=cell.get(text+s.bg);for(let j of [0,1,2,0,2,3]){let [m,n]=plain?[-.98,-.9]:box[j];p.push(...P[j]);uv.push((a+.5+m/2)/cols,1-(b+.5-n/2)/rows)}}
  let front=box.map(c=>on(c,DEEP)),back=box.map(c=>on(c,s.back?0:-.05));face(s.text,front);if(s.back)face(s.back,[1,0,3,2].map(k=>back[k]))
  for(let k=0;k<4;k++)face(s.text,[back[k],back[(k+1)%4],front[(k+1)%4],front[k]],true)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
 let o=new T.Mesh(g,new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,emissive:0x111111}));Object.assign(o.userData,{still:true,solid:false,within:200,stadium:'signs'});o.receiveShadow=true;S.add(o)}
// The functions above live on in the plan, and with them everything they can reach. The lists take 40 MB.
bins_.clear();whole.clear();memo.clear()
CITY.stadiumPlan={at,flat,base,D,L4,L6,TIERS,HATCH,STAIRS,flights,square,DOORS,doorTop,spoke,skinU,fenceU,gates,OPEN,open2,land6,arc,glass,uIn}
}
