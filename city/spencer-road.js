// Spencer Road in Salt River, modelled by hand from Street View (2017, 2022 and 2026) and aerial pictures.
// Loaded after city/woodstock.js. It replaces what the woodstock tables hold for this one street and is applied
// when their squares arrive, so the tables can be made again by tools/city.py without losing it.
//
// Places are given as [u, v] in metres: u runs along the front of number 6 from Albert Road to the station,
// v is the distance behind that front, so the street itself is at v = -1.5 to -9.7. Heights are above the ground there.
{
const O=[7383.1,1476.8],U=[.62446,-.78106],at=(u,v)=>[O[0]+u*U[0]-v*U[1],O[1]+u*U[1]+v*U[0]]
const back=(x,z)=>[(x-O[0])*U[0]+(z-O[1])*U[1],(z-O[1])*U[0]-(x-O[0])*U[1]]
const r1=v=>Math.round(v*10)/10,put=(u,v)=>at(u,v).map(r1),AREA='woodstock'
CITY.ownStops=[...CITY.ownStops||[],at(92,-9.8)] // painted below, and there is no sign: city/stops.js leaves it to us
const within=(u,v,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>v)!==(p[j][1]>v)&&u<(p[j][0]-p[i][0])*(v-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}

// ---------------------------------------------------------------- the street itself: 8 m between the kerbs, not 5
{
 let rows=CITY.areas.find(a=>a.name===AREA)?.R||[],road=rows.find(r=>r[0]==='Spencer Road'),side=rows.find(r=>r[0]==='Penryn Street')
 if(road){
  let p=road[2],corner=put(91.8,-5.4);road[1]=8
  road[2]=[p[0],put(-27,-1.2),put(-22,-5),put(-14,-5.6),put(80,-5.6),corner,put(102,-4.7),put(143,-4.7),put(148.5,-5.4),put(151.6,-8.4),put(152.1,-12),...p.slice(-2)]
  if(side){let q=side[2],d=v=>Math.hypot(v[0]-corner[0],v[1]-corner[1]);q[d(q[0])<d(q.at(-1))?0:q.length-1]=corner}}
}

// ---------------------------------------------------------------- building kit
const GREY=0x666d77,CREAM=0xe0cd9f,TAN=0xb99c66,PINK=0xd59d8a,STEEL=0x33373b,SHEET=0x68635b
const up=(u,v,y)=>{let [x,z]=at(u,v);return [x,y,z]}
const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
// Openings for the mission in city/warehouse.js, each [u0, u1, v0, v1, y0, y1]. A wall that runs through one gets a hole
// there, in place of any window it touches. The city itself has none.
let openings=[]
function opened(a,b,y0,y1,holes){
 let L=len(a,b);for(let [u0,u1,v0,v1,l,h] of openings){
  let t=[0,1];for(let [p,d,lo,hi] of [[a[0],b[0]-a[0],u0,u1],[a[1],b[1]-a[1],v0,v1]]){if(Math.abs(d)<1e-6){if(p<lo||p>hi)t[1]=-1}else{let q=[(lo-p)/d,(hi-p)/d].sort((m,n)=>m-n);t=[Math.max(t[0],q[0]),Math.min(t[1],q[1])]}}
  let s=[t[0]*L,t[1]*L],y=[Math.max(l,y0),Math.min(h,y1)];if(s[1]-s[0]<.5||y[1]-y[0]<.2)continue
  holes=[...holes.filter(q=>q.s[1]<=s[0]||q.s[0]>=s[1]||q.y[1]<=y[0]||q.y[0]>=y[1]),{s,y,fill:'open'}]}
 return holes}
// Everything drawn that hands could hold by its upper edge: sills, copings, cornices. The mission asks for the list,
// because there the walls that stop a body are flat. In the city the drawn shapes themselves are solid.
let edges=null
const block=(s,x,z,y,h,w,d,nx,nz,...look)=>{edges?.push([x,z,y+h,w,d,nx,nz]);window.block(s,x,z,y,h,w,d,nx,nz,...look)}
// A wall from a to b with openings cut into it. Seen from outside, a is on the left.
// holes: {s:[from,to] along the wall, y:[from,to], ...}; what fills them is set by `fill`.
function wall(a,b,y0,y1,col,holes=[],{kind=8,brick=0,seed=.3}={}){
 if(openings.length)holes=opened(a,b,y0,y1,holes)
 let L=len(a,b),t=[(b[0]-a[0])/L,(b[1]-a[1])/L],[ax,az]=at(...a),[bx,bz]=at(...b),tx=(bx-ax)/L,tz=(bz-az)/L,nx=-tz,nz=tx,mid=at((a[0]+b[0])/2,(a[1]+b[1])/2)
 let shell=store('shell',...mid),trim=store('trim',...mid),paint=C3(col),K=[brick?0:kind,seed,0,brick?1:0]
 let P=(s,y,d=0)=>[ax+s*tx-d*nx,y,az+s*tz-d*nz]
 let face=(s0,s1,l,h)=>quad(shell,[P(s0,l),P(s1,l),P(s1,h),P(s0,h)],[nx,0,nz],paint,[[s0,l,L,3],[s1,l,L,3],[s1,h,L,3],[s0,h,L,3]],NOWIN,K)
 let cuts=[...new Set([0,L,...holes.flatMap(h=>h.s)].map(s=>Math.max(0,Math.min(L,s))))].sort((p,q)=>p-q)
 for(let i=1;i<cuts.length;i++){let [s0,s1]=[cuts[i-1],cuts[i]],m=(s0+s1)/2,y=y0;if(s1-s0<.004)continue
  for(let h of holes.filter(h=>h.s[0]<m&&h.s[1]>m).sort((p,q)=>p.y[0]-q.y[0])){if(h.y[0]>y)face(s0,s1,y,h.y[0]);y=h.y[1]}
  if(y<y1)face(s0,s1,y,y1)}
 for(let h of holes){
  let [s0,s1]=h.s,[l,e]=h.y,w=s1-s0,H=e-l,d=h.deep??.2,m=(s0+s1)/2,dark=C3(col).multiplyScalar(.8),plain=[13,seed,0,0],box4=[[0,5],[1,5],[1,6],[0,6]]
  if(h.fill==='open')continue
  // the sides of the opening
  quad(shell,[P(s0,l),P(s0,l,d),P(s0,e,d),P(s0,e)],[tx,0,tz],dark,box4,NOWIN,plain);quad(shell,[P(s1,l,d),P(s1,l),P(s1,e),P(s1,e,d)],[-tx,0,-tz],dark,box4,NOWIN,plain)
  quad(shell,[P(s0,e,d),P(s1,e,d),P(s1,e),P(s0,e)],[0,-1,0],dark,box4,NOWIN,plain);if(l>.02)quad(shell,[P(s0,l),P(s1,l),P(s1,l,d),P(s0,l,d)],[0,1,0],dark,box4,NOWIN,plain) // where it goes down to the street, the street is its floor: a second one would flicker
  let c=P(m,0,d),[win,k,shade]=h.fill==='roller'?[NOWIN,[6,seed,0,0],h.col??0x858b90]:h.fill==='door'?[NOWIN,[7,seed,0,0],h.col??0x3b4148]:h.fill==='plain'?[NOWIN,[13,seed,0,0],h.col??0x2c3034]:[[h.cols||4,h.rows||5,h.bar??.016,h.cloth??.1],[19,hash(m,l),0,0],h.col??STEEL]
  panel(shell,c[0],c[2],l,e,w,nx,nz,C3(shade),win,k,H)
  if(h.sill!==false&&!h.fill){let q=P(m,0,-.05);block(trim,q[0],q[2],l-.13,.14,w+.24,.3,nx,nz,C3(h.sill??0x5d646d),13)}
  if(h.bars){let q=P(m,0,-.14);panel(store('rail',...mid),q[0],q[2],l-.12,e+.12,w+.2,nx,nz,C3(h.bars),NOWIN,[17,seed,0,0],H+.24)}}}
// evenly spaced windows for a wall of length L
const rowOf=(L,pitch,w,ys,more={},edge=.8)=>{let n=Math.max(1,Math.floor((L-2*edge+pitch-w)/pitch)),o=(L-(n-1)*pitch)/2;return ys.flatMap(y=>Array.from({length:n},(_,i)=>({s:[o+i*pitch-w/2,o+i*pitch+w/2],y,...more})))}
// all the walls of an outline; side(i,L,a,b) gives the openings of one of them, or null for no wall
const turned=p=>{let s=0;p.forEach(([a,b],i)=>{let [c,d]=p[(i+1)%p.length];s+=a*d-c*b});return s>0}
function walls(p,y0,y1,col,side=()=>[],look){let q=turned(p)?[...p].reverse():p;q.forEach((a,i)=>{let b=q[(i+1)%q.length],h=side(i,len(a,b),a,b);if(h)wall(a,b,y0,y1,col,h,look)})}
function slab(p,y,col,type=10,down=false){ // a flat roof or a ceiling
 let w=p.map(q=>at(...q)),s=store('shell',...w[0])
 for(let t of T.ShapeUtils.triangulateShape(w.map(q=>new T.Vector2(...q)),[])){let q=t.map(i=>w[i]),u=(q[1][1]-q[0][1])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][1]-q[0][1])>0;if(u===down)q.reverse()
  quad(s,q.map(([x,z])=>[x,y,z]),[0,down?-1:1,0],C3(col),q,NOWIN,[type,.4,0,0])}}
const mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
// a ridged roof over four corners: a-b is one eave, d-c the other. ends: colour of the gable walls
function ridged([a,b,c,d],y,rise,col,{ends,over=.35,type=21,at:k=.5,gables=[1,1]}={}){
 let A=mix(a,d,k),B=mix(b,c,k),L=len(A,B),e=[(B[0]-A[0])/L*over*gables[0],(B[1]-A[1])/L*over*gables[0]],f=[(B[0]-A[0])/L*over*gables[1],(B[1]-A[1])/L*over*gables[1]],s=store('shell',...at(...A))
 let out=(p,q)=>{let l=len(p,q);return [p[0]+(p[0]-q[0])/l*over,p[1]+(p[1]-q[1])/l*over]},low=(p,q)=>y-rise*over/len(p,q)
 let less=p=>[p[0]-e[0],p[1]-e[1]],more=p=>[p[0]+f[0],p[1]+f[1]]
 for(let [p,q] of [[a,b],[d,c]])roofSlope(s,[up(...less(out(p,A)),low(p,A)),up(...more(out(q,B)),low(q,B)),up(...more(B),y+rise),up(...less(A),y+rise)],C3(col),type,.35,.09)
 if(ends!==undefined)for(let [p,q,m,g] of [[a,d,A,gables[0]],[c,b,B,gables[1]]])if(g!==null){let w=[p,m,q].map(r=>up(...r,0)),l=len(p,q),n=[-(w[2][2]-w[0][2])/l,0,(w[2][0]-w[0][0])/l],inn=back(w[1][0]+n[0],w[1][2]+n[2]),o=m===A?B:A
  let flip=len(inn,o)<len(m,o);let z=[up(...p,y-.02),up(...q,y-.02),up(...m,y+rise-.02)],t=[[0,3,l,3],[l,3,l,3],[l/2,3+rise,l,3]];if(flip){z=[z[1],z[0],z[2]];n=n.map(v=>-v)}
  quad(s,z,n,C3(ends),t,NOWIN,[8,.3,0,0])}
 return {A,B}}
// a patch lying on one slope of a ridged roof: from u0 to u1 along it, and from k0 to k1 of the way up from the eave
function patch(a,b,A,B,y,rise,u0,u1,k0,k1,col,type,off=.05){let L=len(a,b),p=(s,k)=>{let m=mix(mix(a,b,s/L),mix(A,B,s/L),k);return up(...m,y+rise*k+off)};roofSlope(store('trim',...at(...a)),[p(u0,k0),p(u1,k0),p(u1,k1),p(u0,k1)],C3(col),type,.2)}
function hipped(u0,u1,v0,v1,y,rise,col,caps,type=21){
 let o=.35,a=[u0-o,v0-o],b=[u1+o,v0-o],c=[u1+o,v1+o],d=[u0-o,v1+o],w=u1-u0,h=v1-v0,k=Math.min(w,h)/2,A=w>h?[u0+k,(v0+v1)/2]:[(u0+u1)/2,v0+k],B=w>h?[u1-k,(v0+v1)/2]:[(u0+u1)/2,v1-k],s=store('shell',...at(...A)),Y=y+rise
 for(let q of w>h?[[a,b,B,A],[d,c,B,A],[a,d,A],[b,c,B]]:[[a,d,B,A],[b,c,B,A],[a,b,A],[d,c,B]])roofSlope(s,q.map((p,i)=>up(...p,i<2?y:Y)),C3(col),type,.3,.08)
 if(caps!==undefined)for(let [p,q] of [[A,B],...(w>h?[[a,A],[d,A],[b,B],[c,B]]:[[a,A],[b,A],[c,B],[d,B]])]){let [x,z]=at(...p),[X,Z]=at(...q);beam(caps,x,(p===A?Y:y)+.04-gnd(x,z),z,X,Y+.04-gnd(X,Z),Z,.2)}}
const slab3=(u,v,y,h,w,d,col,type=13,s='trim')=>{let [x,z]=at(u,v);block(store(s,x,z),x,z,y,h,w,d,-U[1]*-1,-U[0],C3(col),type,.3)} // w along the street, d across it
const bar=(c,a,b,w=.06,g)=>{let [x,z]=at(a[0],a[1]),[X,Z]=at(b[0],b[1]);beam(c,x,a[2],z,X,b[2],Z,w,g)}
const post=(c,u,v,h,w=.1,y=0)=>{let [x,z]=at(u,v);pole(c,x,y+h/2,z,w,h,w)}
const stop=(a,b,r=.1)=>furniture.push([...at(...a),...at(...b),r,false])
const heading=(du,dv)=>{let [x,z]=at(du,dv);return Math.atan2(x-O[0],z-O[1])}
const ALONG=heading(1,0),ACROSS=heading(0,1)
function fence(p,h,col,{foot=0,posts=3,plinth}={}){ // see-through railings along a line, standing on an optional low wall
 for(let i=1;i<p.length;i++){let L=len(p[i-1],p[i]),n=Math.ceil(L/posts);for(let k=0;k<n;k++){
  let a=mix(p[i-1],p[i],k/n),b=mix(p[i-1],p[i],(k+1)/n),m=mix(a,b,.5),[x,z]=at(...m),[ax,az]=at(...a),[bx,bz]=at(...b),l=L/n,tx=(bx-ax)/l,tz=(bz-az)/l,g=Math.min(gnd(ax,az),gnd(bx,bz))
  panel(store('rail',x,z),x,z,g+foot,g+h,l,-tz,tx,C3(col),NOWIN,[17,.3,0,0],h-foot)
  if(foot)block(store('trim',x,z),x,z,g-.2,foot+.2,l+.02,.2,-tz,tx,C3(plinth??0xcfc4a2),8,.4)
  post(col,a[0],a[1],h+.06,.07);if(k===n-1)post(col,b[0],b[1],h+.06,.07);stop(a,b)}}}
// lettering, drawn on a canvas. (nu, nv) is the way it faces
function sign(u,v,y,w,h,[nu,nv],paint){
 let cv=document.createElement('canvas'),k=Math.min(512/Math.max(w,h),256);cv.width=Math.round(w*k);cv.height=Math.round(h*k);paint(cv.getContext('2d'),cv.width,cv.height)
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,alphaTest:.4,roughness:.6,envMapIntensity:.4})),[x,z]=at(u,v)
 o.position.set(x,y,z);o.rotation.y=heading(nu,nv);o.userData.still=true;o.geometry.userData.air=y>2;plaques.add(o)}
const words=(text,bg,fg,font='bold',size=.7)=>(g,w,h)=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let l=[].concat(text);l.forEach((s,i)=>{g.font=`${font} ${h/l.length*size}px Arial`;g.fillText(s,w/2,h*(i+.53)/l.length,w*.92)})}

// ---------------------------------------------------------------- number 6, the long factory
const EAVE=9.7,PITCH=2.5
const hole=(u,w,y0,y1,more)=>({s:[u-w/2,u+w/2],y:[y0,y1],...more})
// the street front is walked from the station end, so an opening at u stands at `from - u` along the wall
const front=(u0,u1,y0,y1,col,holes,look)=>wall([u1,0],[u0,0],y0,y1,col,holes.map(h=>({...h,s:[u1-h.s[1],u1-h.s[0]]})),look)
const pipe=(u,top=EAVE)=>slab3(u,-.09,0,top,.13,.13,0x5f6670)
const tall=(list,w=1.35,y=[6.7,9.1],cols=4)=>list.map(u=>hole(u,w,...y,{cols,rows:5}))
const ledge=(u0,u1,y,h,d,col=0x6f7680)=>slab3((u0+u1)/2,-d/2,y,h,u1-u0,d,col,8)
function yardSide(a,b,more={},change=h=>h){ // cream: three rows of windows between ribs, small ones on the ground floor and the tallest at the top
 let L=len(a,b),n=Math.max(1,Math.round(L/3.6)),p=L/n,holes=[]
 for(let i=0;i<n;i++)for(let [y,w,rows] of [[[1.3,2.4],.24,2],[[4,5.5],.37,2],[[6.8,9],.37,4]])holes.push({s:[(i+.5)*p-p*w,(i+.5)*p+p*w],y,cols:w<.3?4:6,rows,bar:.02,sill:0xcfc5a6,...more})
 for(let i=0;i<=n;i++){let u=a[0]+(b[0]-a[0])*Math.min(L-.2,Math.max(.2,i*p))/L;slab3(u,a[1]+.08,0,EAVE-.3,.34,.2,0xdac693,8)}for(let y of [3.35,6.2])slab3((a[0]+b[0])/2,a[1]+.05,y,.22,L,.12,0xdac693,8)
 wall(a,b,-1,EAVE,CREAM,change(holes,L))}
const S1=[[0,0],[42.6,0],[42.6,13.6],[5.1,13.6]],N1=[[47,0],[102.8,0],[102.8,13.5],[87.1,13.5],[87.1,11.4],[47,11.4]]
function southRange(){
 // Albert Road end up to the driveway
 let lower=[hole(1.5,1.15,.05,3.1,{fill:'door',col:0x3d444c}),...[5,9.5,13.1].map(u=>hole(u,1.7,1.6,3.9,{cols:6,rows:6,bars:0x4b5158})),hole(18.5,.95,.05,2.5,{fill:'plain'}),hole(22.2,3.3,0,3.4,{fill:'roller',deep:.35,col:0xb4b7b8}),
  ...[25.35,27.45,29.8,32.1,34.4,36.7].map(u=>hole(u,1.35,1.8,4.05,{cols:4,rows:5}))]
 front(0,42.6,-1,4.95,GREY,lower)
 front(0,47,4.95,EAVE,GREY,[...tall([2.3,5.2,8.7,12,15.5],1.05,[7,9],3),...tall([19.2,21.3,23.3,25.35,27.45,29.8,32.1,34.4,36.7,39,42.1,44.1,46])])
 ledge(0,42.6,4.18,.1,.07);ledge(0,20.4,-.5,1.4,.07,0x5f666f);ledge(24,29,-.5,1.4,.07,0x5f666f);ledge(41.1,42.6,0,4.95,.12,0x69707a)
 for(let u of [.2,17.4,28.65,41])pipe(u)
 wall([0,0],[5.1,13.6],-1,EAVE,CREAM);yardSide([5.1,13.6],[42.6,13.6]);wall([42.6,13.6],[42.6,0],-1,4.95,GREY,[hole(9.4,1.1,1.5,3.6,{cols:4,rows:6})]);wall([42.6,13.6],[42.6,11.4],4.9,EAVE,CREAM)
 let r=ridged([[0,0],[42.6,0],[42.6,13.6],[5.1,13.6]],EAVE,PITCH,SHEET,{ends:CREAM,gables:[1,0]}),a=[0,0],b=[42.6,0],{A,B}=r
 // solar panels and roof lights
 let c=[5.1,13.6],d=[42.6,13.6],K=EAVE,R=PITCH
 patch(a,b,A,B,K,R,0,13.4,.02,.99,0x484c51,21,.04);patch(c,d,A,B,K,R,0,11,.02,.99,0x484c51,21,.04)
 for(let [u0,u1] of [[.8,4.9],[5.9,9],[10,13]])patch(a,b,A,B,K,R,u0,u1,.1,.92,0x20283a,15,.13)
 for(let [u0,u1] of [[.5,3.6],[4.6,10]])patch(c,d,A,B,K,R,u0,u1,.1,.92,0x20283a,15,.13)
 for(let u of [5.4,9.5])patch(a,b,A,B,K,R,u-.4,u+.4,.1,.92,0xd6dedc,13,.1)
 patch(a,b,A,B,K,R,27,28,.05,.95,0x55534f,21);for(let u of [17.6,22.9])patch(a,b,A,B,K,R,u-.3,u+.3,.62,.8,0x3a4148,13)
 for(let [u,v] of [[10,6.5],[27.4,6.6]])vent(u,v)
 // the driveway goes through underneath: ceiling with beams, pipes and the red fire hydrant
 slab([[42.6,0],[47,0],[47,12.6],[42.6,12.6]],4.8,0x4c5157,13,true);slab3(44.8,.12,4.45,.5,4.4,.24,GREY,8)
 for(let v of [3.2,6.4,9.6,12.4])slab3(44.8,v,4.42,.4,4.4,.3,0x555c65,8);slab3(44.8,1.7,4.5,.32,.28,3,0x555c65,8)
 wall([47,11.4],[42.6,11.4],4.4,EAVE,CREAM,tall([2.2],3,[7.3,8.8]))
 bar(0x9aa0a6,[42.75,.9,0],[42.75,.9,4.3],.13);bar(0x9aa0a6,[42.75,.9,4.3],[42.75,11,4.3],.13);bar(0x7a828b,[42.7,2.1,1.4],[42.7,2.1,4.2],.05);bar(0x7a828b,[42.7,4.2,.4],[42.7,4.2,4.2],.05)
 {let [x,z]=at(43.05,.75),c=0xb23a2c;pole(c,x,.55,z,.17,1.1,.17);pole(c,x,.08,z,.36,.12,.36);pole(c,x,.45,z,.32,.2,.32);pole(c,x,.8,z,.3,.12,.3);rock(c,x,1.13,z,.3,.26,.3);bar(c,[42.8,.75,1.02],[43.4,.45,1.02],.13);bar(c,[43.05,.75,.55],[43.05,.3,.55],.13);stop([43.05,.75],[43.05,.75],.2)}
 // the Svencraft banner hangs out from the wall just south of it
 slab3(40.5,-.62,3.5,2.7,.1,.86,0x4a432f);for(let y of [3.7,6])bar(0x3b3f43,[40.5,0,y],[40.5,-1.05,y],.05)
 let banner=(g,w,h)=>{g.fillStyle='#575038';g.fillRect(0,0,w,h);g.fillStyle='#8f8a3e';g.fillRect(w*.82,0,w*.18,h);g.fillStyle='#c9bd6e';for(let i=0;i<3;i++)g.fillRect(w*(.14+i*.22),h*.045,w*.16,h*.012);g.fillRect(w*.12,h*.075,w*.62,h*.008);g.save();g.translate(w*.43,h*.54);g.rotate(Math.PI/2);g.fillStyle='#f3f1e6';g.font=`bold ${w*.5}px Arial`;g.textAlign='center';g.textBaseline='middle';g.fillText('SVENCRAFT',0,0,h*.8);g.restore()}
 sign(40.56,-.62,4.85,.86,2.7,[1,0],banner);sign(40.44,-.62,4.85,.86,2.7,[-1,0],banner)
 slab3(1,-.62,3.7,2.7,.1,.86,0x2c2b26);sign(1.06,-.62,5.05,.86,2.7,[1,0],banner);sign(.94,-.62,5.05,.86,2.7,[-1,0],banner)}
function vent(u,v,y=EAVE+PITCH){let [x,z]=at(u,v);furnitureTank2(x,y-.25,z,.42,.75,0x4d4b48);furnitureTank2(x,y+.4,z,.56,.3,0x5b5854)}
function furnitureTank2(x,y,z,r,h,col,n=10,cap=.12,kind=13,s=store('trim',x,z)){
 for(let i=0;i<n;i++){let a=i/n*6.28319,b=(i+1)/n*6.28319,A=[x+r*Math.cos(a),z+r*Math.sin(a)],E=[x+r*Math.cos(b),z+r*Math.sin(b)],m=(a+b)/2,w=r*(b-a)
  quad(s,[[E[0],y,E[1]],[A[0],y,A[1]],[A[0],y+h,A[1]],[E[0],y+h,E[1]]],[Math.cos(m),0,Math.sin(m)],C3(col),[[i*w,3],[i*w+w,3],[i*w+w,3+h],[i*w,3+h]],NOWIN,[kind,0,0,0])
  quad(s,[[A[0],y+h,A[1]],[x,y+h+cap,z],[E[0],y+h,E[1]]],[0,1,0],C3(col),[[0,3],[1,3],[1,4]],NOWIN,[13,0,0,0])}}
function northRange(){
 // painted brick between the driveway and the entrance
 let six=[48.3,50.6,52.9,55.2,57.5,59.8]
 front(47,61.5,-1,4.95,GREY,[...six.map(u=>hole(u,1.5,.75,1.9,{cols:5,rows:3,sill:0x70777f})),...six.map(u=>hole(u,1.5,3.05,4.7,{cols:3,rows:2,sill:0x70777f}))],{kind:20})
 for(let u of six)slab3(u,-.02,1.9,.24,1.7,.06,0x596069,20)
 // entrance, with three narrow windows over it
 front(61.5,69.5,-1,4.95,GREY,[hole(67.2,2.2,.05,2.6,{fill:'door',col:0x2a2f35,deep:.4}),hole(63.4,1.2,1.3,2.6,{cols:3,rows:3})])
 front(47,69.5,4.95,EAVE,GREY,[...tall([48.4,50.7,53,55.3,57.6,59.9]),...tall([62.4,64.8,67.2])])
 for(let u of [63.8,65.6,67.4])slab3(u,-.03,3.3,1.5,.55,.08,0x2f343a);ledge(47,69.5,4.9,.12,.08)
 for(let i=0;i<5;i++){let k=i/4;slab3(67.2,-.25-.25*i,3.02-.28*k*k,.05,2.9,.27,0x2f4456)}for(let u of [65.8,68.6])bar(0x2b2f33,[u,0,3.1],[u,-1.35,2.7],.05)
 // six bays with a beam, piers and a canopy
 let bays=[72.1,75.45,78.8,82.15,85.5]
 front(69.5,93.8,-1,6.5,GREY,[...bays.map(u=>hole(u,2.75,1.5,2.9,{cols:3,rows:3,deep:.28,cloth:.5})),hole(90.4,5,0,2.9,{fill:'roller',deep:.45,col:0x8c939a}),...bays.map(u=>hole(u,2.75,5,6.25,{cols:3,rows:1,deep:.28,cloth:.6})),hole(90.4,5,5,6.25,{cols:5,rows:1,deep:.28})])
 front(69.5,93.8,6.5,EAVE,GREY,tall([71.6,74.6,77.6,80.6,83.6,86.6,89.6,92.3],1.3,[7,9.2]))
 ledge(69.5,93.8,3.05,.28,.3);ledge(69.5,93.8,6.42,.18,.75);for(let u of [70,73.77,77.12,80.47,83.82,87.3,93.5])ledge(u-.2,u+.2,3.3,3.15,.28);for(let u of [73.77,77.12,80.47,83.82])ledge(u-.2,u+.2,-.5,3.6,.1)
 // the block at the station end
 front(93.8,102.8,-1,EAVE,GREY,[hole(97.45,3,0,3.6,{fill:'roller',deep:.3}),hole(100.7,3,0,3.6,{fill:'roller',deep:.3}),hole(99.1,6.3,4.4,6.1,{cols:14,rows:2,cloth:.6}),...tall([96.5,98.9,101.2],1.6,[7,9.1],5)])
 ledge(95.8,102.8,3.72,.3,.35);for(let u of [47.1,69.6,94.1])pipe(u)
 wall([102.8,13.5],[102.8,0],-1,EAVE,CREAM);wall([102.8,13.5],[102.8,13.5+1e-3],0,1,CREAM)
 wall([47,0],[47,11.4],-1,4.95,GREY,[{s:[3.4,4.6],y:[.1,2.4],fill:'plain',col:0x1d2125},{s:[3.2,4.8],y:[2.9,3.9],cols:5,rows:2}])
 yardSide([47,11.4],[87.1,11.4],{},(h,L)=>[...h.filter(q=>q.s[1]<L-3.7),...[[4,5.4],[7,8.8]].map(y=>hole(L-1.02,1,...y,{cols:3,rows:4,sill:0xcfc5a6})),hole(L-1.02,1.1,.72,3,{fill:'plain',col:0x3a3833,deep:.5,sill:false})])
 let N=[[42.6,0],[93,0],[93,11.4],[42.6,11.4]],{A,B}=ridged(N,EAVE,PITCH,SHEET,{ends:CREAM,gables:[0,0]})
 for(let u of [44.7,59.5,69,75.1,82.2,88.3])patch(N[3],N[2],A,B,EAVE,PITCH,u-42.6-.45,u-42.6+.45,.3,.68,0xcfd2c4,13)
 for(let u of [47.4,59.4,71.7,84.9])vent(u,5.6)
 ridged([[92.2,0],[102.8,0],[102.8,13.5],[92.2,13.5]],EAVE,PITCH+.35,0x6e695f,{ends:CREAM,over:.5})
 // lift house on the yard slope
 let lift=[[46.6,7.6],[55.4,7.6],[55.4,11.42],[46.6,11.42]];walls(lift,EAVE,13,CREAM,(i,L)=>L>5?[]:[{s:[1.5,2.3],y:[10.6,11.8],cols:2,rows:2}]);slab(lift,13,0x524e48)}
function northWing(){
 let p=[[87.1,11.4],[100.3,11.4],[100.8,31.6],[88.6,32]]
 walls(p,-1,EAVE,CREAM,(i,L,a,b)=>{
  if(a[1]<12&&b[1]<12)return null
  let rows=rowOf(L,3.6,L>15?2.9:1.2,[[1.1,2.5],[4.2,5.7],[7.3,8.8]],{cols:6,rows:2,sill:0xcfc5a6});if(Math.max(a[0],b[0])>90)return rows
  // the yard corner as in the picture: one wide window high up, behind bars
  let s=v=>Math.abs(v-a[1])/Math.abs(b[1]-a[1])*L,w=[s(15.2),s(18.8)].sort((p,q)=>p-q)
  return [...rows.filter(h=>h.y[0]>2||h.s[1]<Math.min(s(14),s(27.3))||h.s[0]>Math.max(s(14),s(27.3))),{s:w,y:[1.95,3.55],cols:8,rows:3,bar:.03,cloth:0},{s:[s(24),s(27)].sort((p,q)=>p-q),y:[0,3.1],fill:'roller',deep:.3,col:0x9a9d9c}]})
 ridged([[87.1,9],[88.6,32],[100.8,31.6],[100.3,9]],EAVE,PITCH+.2,0x5e5a54,{ends:CREAM,gables:[null,1]});slab([[87,11.3],[93,11.3],[93,13.6],[87,13.6]],EAVE,0x5e5a54,21)
 // the head of the stairs in the corner stands out of the roof
 let top=[[87.3,14.2],[91,14.2],[91,17.6],[87.55,17.6]];walls(top,EAVE-.4,11.9,CREAM);slab(top,11.92,0x57534d,21);yardCorner()}
// The corner of the yard where the north wing meets the hall, after a photograph taken there: concrete steps up to a door
// with a barred gate and stairs behind it, the barred window, pipes, a horn speaker and patched plaster
function yardCorner(){
 let on=(v,d=0)=>[87.1+(v-11.4)*.0728-d,v],grey=0x7c828a,white=0xe9e9e4,cream=0xe6d7b0,stone=0x9b968a
 let rod=(c,a,b,w)=>bar(c,a,b,w),lay=(v0,v1,y0,y1,c)=>{let m=on((v0+v1)/2,.01),[x,z]=at(...m);block(store('trim',x,z),x,z,y0,y1-y0,v1-v0,.02,-U[0],-U[1],C3(c),8,.3)}
 slab3(86.15,12.05,0,.72,1.75,1.3,stone,8);for(let i=0;i<3;i++)slab3(86.42,12.87+.34*i,0,.54-.18*i,1.2,.34,stone,8);slab3(86.1,14.1,0,.07,1.1,.6,0x8b8c7c,8)
 for(let [a,b] of [[[85.32,11.5,.72],[85.32,12.66,.72]],[[85.32,12.66,.72],[85.84,12.66,.72]],[[85.84,12.7,.72],[85.84,13.75,.1]]]){for(let h of [.45,.92])rod(grey,[a[0],a[1],a[2]+h],[b[0],b[1],b[2]+h],.045);for(let p of [a,b])rod(grey,p,[p[0],p[1],p[2]+.92],.045)}
 // the gate stands open against the wall of the wing
 {let a=[86.66,11.5],b=[86.98,12.55],p=(k,y)=>[...mix(a,b,k),y];for(let y of [.8,1.34,1.88,2.42,2.95])rod(0x6f655c,p(0,y),p(1,y),.035);for(let k of [0,.25,.5,.75,1])rod(0x6f655c,p(k,.8),p(k,2.95),k%1?.025:.045)}
 for(let i=0;i<=19;i++){let v=15.05+i*.205;rod(white,[...on(v,.13),1.8],[...on(v,.13),3.72],.022);rod(white,[...on(v,.13),3.72],[...on(v+.05,.22),3.82],.022)}for(let y of [1.95,2.75,3.5])rod(white,[...on(14.9,.12),y],[...on(19.1,.12),y],.03)
 rod(cream,[...on(14.5,.07),4],[...on(31,.07),4.15],.08);rod(cream,[...on(14.5,.07),4],[...on(14.5,.07),4.35],.08);rod(cream,[...on(14.2,.05),0],[...on(14.2,.05),3.35],.05)
 rod(cream,[...on(19.7,.1),.1],[...on(19.7,.1),EAVE],.13);for(let d of [-.22,.22])rod(grey,[...on(19.7+d,.24),0],[...on(19.7+d,.24),1.5],.05);for(let y of [.5,1,1.5])rod(grey,[...on(19.48,.24),y],[...on(19.92,.24),y],.05)
 rod(cream,[84.75,11.5,0],[84.75,11.5,EAVE],.12) // down the wall of the hall
 rod(0x1d1d1f,[...on(14,.05),8.6],[...on(13.95,.05),4.9],.035);rod(0x1d1d1f,[...on(13.95,.05),4.9],[...on(14,.05),4.5],.07);rod(0x1d1d1f,[...on(14,.05),4.5],[...on(14.1,.05),3.55],.03);rod(0x1d1d1f,[...on(14,.05),8.6],[86.2,11.46,8.9],.03)
 {let [x,z]=at(...on(14.85,.16));rock(0xcdbd98,x,3.8,z,.22,.22,.22);rod(0x4a3a2c,[...on(14.85,.2),3.8],[...on(14.85,.29),3.78],.16)}
 lay(12.35,13.2,2.55,3.75,0xefe6cc);lay(13.3,13.8,2.6,3.45,0xece2c6);lay(12.1,12.3,2.9,3.8,0xd3ab7c);lay(14.42,14.75,3.45,3.75,0xa9a69f);lay(16,17.1,3.98,4.02,0xf1ecdd)}
function rearRanges(){
 let two=[[1.2,2.6],[4.6,5.9]],win=(L)=>L>4?rowOf(L,3.3,2,two,{cols:4,rows:2,sill:0xcfc5a6}):[]
 let W=[[5.1,13.6],[15.4,13.6],[20.3,26],[10.3,26.8]],M=[[31.3,13.6],[41.4,13.6],[41,22.9],[31.2,22.9]],R=[[10.3,26.8],[20.3,26],[31.2,22.9],[41,22.9],[40.5,29.4],[15.2,39.7]]
 for(let p of [W,M])walls(p,-1,7.2,CREAM,(i,L,a,b)=>Math.min(a[1],b[1])>22||Math.max(a[1],b[1])<14?null:win(L))
 walls(R,-1,7.2,CREAM,(i,L)=>win(L))
 ridged([[5.1,12.5],[10.3,27.5],[20.6,27],[15.4,12.5]],7.2,2.3,0x8d897f,{ends:CREAM});ridged([[31.3,12.5],[31.2,24.5],[41,24.5],[41.4,12.5]],7.2,2.2,0x716f68,{ends:CREAM});ridged([[10.3,26.8],[41,22.4],[40.5,29.4],[15.2,39.7]],7.2,2.4,0x98958c,{ends:CREAM})}

// ---------------------------------------------------------------- the yard behind and the places next door
const tank=(u,v)=>()=>{let [x,z]=at(u,v);furnitureTank2(x,-.5,z,4.7,9,0xa9aeb0,28,.5,21,store('shell',x,z))}
const shed=(p,q,y,rise,col,roof,look={},side=()=>[])=>()=>{walls(p,-1,y,col,side,look);ridged(q,y,rise,roof,{ends:look.ends??col})}
const flat=(p,y,col,roof=0x9a968d,side=()=>[],look)=>()=>{walls(p,-1,y,col,side,look);slab(p,y-.02,roof)}
const rect=(u0,u1,v0,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],long=(u0,u1,v0,v1)=>rect(u0,u1,v0,v1),deep=(u0,u1,v0,v1)=>[[u0,v0],[u0,v1],[u1,v1],[u1,v0]]
const some=(pitch,w,ys,more)=>(i,L)=>L>3?rowOf(L,pitch,w,ys,more):[]
const parapet=(p,y,h,col,cap=0xe9e6dc)=>{ // a low wall round a flat roof, with a coping
 walls(p,y,y+h,col);let q=turned(p)?p:[...p].reverse();q.forEach((a,i)=>wall(a,q[(i+1)%q.length],y,y+h,col))
 q.forEach((a,i)=>{let b=q[(i+1)%q.length],m=at(...mix(a,b,.5)),A=at(...a),B=at(...b),l=len(a,b);block(store('trim',...m),...m,y+h,.1,l+.2,.34,(B[1]-A[1])/l,-(B[0]-A[0])/l,C3(cap),13)})}
function undertaker(){walls(rect(104.2,116,5.9,15.6),-1,3.3,0xddd0b0,some(3.2,1.3,[[1,2.4]],{cols:2,rows:2}));hipped(104.2,116,5.9,15.6,3.3,2.6,0x3d444a,0x9c4535)}
function brickShed(){
 let p=rect(120.3,127.3,.6,34);walls(p,-1,4.3,0x6b4a35,()=>[],{brick:1});ridged(deep(120.3,127.3,.6,34),4.3,1.7,0xb9c0c4,{over:.4,gables:[1,1]})
 let s=store('shell',...at(123.8,.6)),a=up(127.3,.6,4.28),b=up(120.3,.6,4.28),c=up(123.8,.6,6),n=[U[1],0,-U[0]];quad(s,[a,b,c],n,C3(0x6b4a35),[[0,4.3,7,3],[7,4.3,7,3],[3.5,6,7,3]],NOWIN,[0,.3,0,1])}
function whiteHouse(){walls(rect(131.5,141,5,15),-1,5.6,0xe4e5e2,some(3,1.2,[[1,2.3],[3.6,4.9]],{cols:2,rows:2}));hipped(131.5,141,5,15,5.6,1.8,0xc9cdce)}

function number19(){
 let p=[[92.4,-25.8],[95.1,-12.5],[106,-12.5],[106.2,-28.6]],white={col:0xe8e8e4,cols:2,rows:2,sill:0xd8d4c8,cloth:.7}
 walls(p,-1,8.5,TAN,(i,L,a,b)=>{
  let street=a[1]>-13&&b[1]>-13,penryn=Math.min(a[0],b[0])<93&&Math.max(a[0],b[0])<96;if(!street&&!penryn)return []
  // Spencer Road side is seen from u = 106 on the left to the corner; Penryn Street from the corner on the left
  return street?[...[1.9,5.2,8.3].map(s=>hole(s,1.25,5.75,7.3,white)),hole(8.6,1.2,1.7,3.4,{cols:3,rows:3,bars:0xd9d5c8}),hole(5.4,1,.05,2.4,{fill:'door',col:0x4a4d50}),hole(2.4,1.2,2,2.8,{cols:2,rows:1})]
   :[...[2.3,5.6,8.9,12].map(s=>hole(L-s,1.35,5.75,7.3,white)),hole(L-3,1.7,1.7,3.5,{cols:4,rows:3,bars:0x3d4043}),hole(L-6.7,2.7,0,2.8,{fill:'plain',deep:.8,col:0x141617}),hole(L-10.2,1.7,1.7,3.5,{cols:4,rows:3,bars:0x3d4043})]})
 slab(p,8.48,0xdedfdd,21);parapet(p,8.5,1,TAN,0xefece2)
 let q=turned(p)?[...p].reverse():p;q.forEach((a,i)=>{let b=q[(i+1)%q.length],m=at(...mix(a,b,.5)),A=at(...a),B=at(...b),l=len(a,b),n=[-(B[1]-A[1])/l,(B[0]-A[0])/l];if(Math.min(a[1],b[1])<-27&&a[0]>93&&b[0]>93)return;let s=store('trim',...m);block(s,m[0]+n[0]*.08,m[1]+n[1]*.08,5.35,.18,l+.2,.2,...n,C3(0xe7e0cd),13);block(s,m[0]+n[0]*.1,m[1]+n[1]*.1,8.4,.3,l+.3,.28,...n,C3(0xe7e0cd),13)})
 // lettering on the Penryn Street wall
 let k=s=>mix([95.1,-12.5],[92.4,-25.8],s/13.57),n=[-.98,.2],o=(s,d)=>{let c=k(s);return [c[0]+n[0]*d,c[1]+n[1]*d]}
 sign(...o(1.15,.04),2.1,1.2,1,n,words('19',null,'#ece8dc','bold',1))
 sign(...o(6.6,.09),3.75,2.9,1.3,n,(g,w,h)=>{g.fillStyle='#e9e9e6';g.fillRect(0,0,w,h);g.fillStyle='#d9693a';g.fillRect(w*.05,h*.2,w*.32,h*.6);g.fillStyle='#fff';g.font=`bold ${h*.2}px Arial`;g.textAlign='center';g.fillText('FRAM',w*.21,h*.57);g.fillStyle='#33373d';g.font=`bold ${h*.2}px Arial`;g.fillText('FELDMAN',w*.69,h*.3,w*.55);g.fillText('MOTORS',w*.69,h*.55,w*.55);g.font=`bold ${h*.1}px Arial`;g.fillText('MECHANICAL REPAIRS',w*.69,h*.78,w*.55)})
 sign(...o(.75,.08),3,.9,.22,n,words('PENRYN ST','#f2f0e8','#23282c'))}
function lowWorkshop(){ // the long low tan front with barred windows
 let p=[[106,-9.6],[125,-9.4],[123.2,-14.6],[119.5,-14.8],[119.5,-13],[106,-13]],bars={bars:0xe5e2d8,col:0xd4d2c8,sill:false,cloth:.05}
 walls(p,-1,5.2,TAN,(i,L,a,b)=>a[1]>-10&&b[1]>-10?null:[])
 // openings are drawn on the front only; from the street the station end is on the right
 let holes=[hole(15,1.7,1.65,3.45,{cols:4,rows:4,...bars}),hole(11.5,1.25,1.65,3.2,{cols:3,rows:3,...bars}),hole(8.6,1.1,1.65,3.2,{cols:3,rows:3,...bars}),hole(6.4,1.8,0,2.8,{fill:'roller',deep:.25}),hole(1.9,.8,1.7,3,{cols:2,rows:3,...bars})]
 wall([106,-9.55],[125,-9.35],-1,5.2,TAN,holes)
 slab(p,5.18,0x5f7f93,21);for(let u of [110.5,115.9,119.1,124.8]){let [x,z]=at(u,-9.33);block(store('trim',x,z),x,z,-.5,4.7,.35,.16,-U[1],U[0],C3(0xb0935e),8,.3)}
 slab3(115.5,-9.42,4.1,1.12,19,.14,TAN,8)
 sign(109.2,-9.34,3.4,1.5,.6,[0,1],(g,w,h)=>{g.fillStyle='#2c4a86';g.fillRect(0,0,w,h);g.fillStyle='#e8c84a';g.beginPath();g.arc(w*.14,h*.5,h*.26,0,7);g.fill();g.fillStyle='#fff';g.fillRect(w*.3,h*.24,w*.62,h*.14);g.fillRect(w*.3,h*.52,w*.5,h*.12)})}
function gym(){let p=[[106.2,-28.6],[106,-13],[119.4,-13],[119.4,-28.5]];walls(p,-1,7.4,0xc6c5b8,()=>[],{kind:21});ridged(deep(106.1,119.4,-28.6,-13),7.4,1.1,0xdfe0de,{ends:0xc6c5b8,over:.15})}

function clinic(){
 let steps=[[16.6,28,6.9],[28,31.8,6.45],[31.8,35.5,6]]
 for(let [a,b,h] of steps){
  let wins=[24.4,29.6,33.6].filter(u=>u>a&&u<b).map((u,i)=>hole(b-u,2.3,1.1,2.8,{cols:3,rows:2,col:0xa9aca8,cloth:.6,sill:false}))
  // the street is on the +v side here, so walk the other way
  wall([a,-17.2],[b,-17.2],1,h,PINK,wins.map(q=>({...q,s:[b-a-q.s[1],b-a-q.s[0]]})));wall([a,-17.2],[b,-17.2],-1,1,0xb9705c,[],{kind:20})
  slab3((a+b)/2,-17.345,4.9,h-4.9,b-a,.25,PINK,8);slab3((a+b)/2,-17.33,h,.1,b-a+.1,.4,0xc27f6b);if(h<6.8)slab3(a+.12,-17.33,5,h-4.6,.24,.3,PINK,8)
  for(let v of [5.2,4.1])if(b>30)slab3(b-1,-17.17,v,.18,.35,.08,0x7d4a3e)}
 for(let u of [16.69,35.42])slab3(u,-17.3,-1,5.95,.18,.18,PINK,8) // the ends of the front, down to the ground
 let hall=rect(16.6,35.5,-31,-17.3);walls(hall,-1,5.3,PINK,(i,L,a,b)=>a[1]>-18&&b[1]>-18?null:[]);ridged([[16.6,-31],[35.5,-31],[35.5,-17.4],[16.6,-17.4]],5.3,.5,0xb7aa96,{over:0,ends:PINK})
 let low=[[7.2,-33.5],[16.6,-33.5],[16.6,-17.2],[12.2,-17.2],[12.1,-22.8],[9.8,-23.4],[9.4,-26.6],[7.2,-29.8]];walls(low,-1,4.4,PINK,some(4,1.4,[[1.2,2.5]],{cols:2,rows:2}));slab(low,4.38,0xb2b0a7);parapet(low,4.4,.35,PINK,0xc27f6b)
 // walled court at the park end, with the red door
 for(let [a,b,y,h] of [[35.5,36.58,-.8,3.8],[37.62,39.1,-.8,3.8],[36.56,37.64,2.2,.8]])slab3((a+b)/2,-17.3,y,h,b-a,.24,PINK,8);slab3(37.1,-17.3,0,2.2,1.04,.07,0x8e2f2b,7);for(let [a,b] of [[[39,-17.2],[39,-33.5]],[[39,-33.5],[16.6,-33.5]],[[2.7,-33.5],[9.4,-16.9]]]){let m=at(...mix(a,b,.5)),A=at(...a),B=at(...b),l=len(a,b);block(store('trim',...m),...m,-.8,3.2,l,.2,-(B[1]-A[1])/l,(B[0]-A[0])/l,C3(PINK),8,.3);stop(a,b)}
 stop([35.5,-17.2],[39,-17.2]);slab3(37.3,-24,0,3.2,2.2,6,0xe9dcd2,8)
 // red porch
 hipped(16.7,20.5,-17,-14.9,2.9,1,0xb4473a,undefined,21);for(let u of [16.8,20.4]){slab3(u,-14.9,-.2,3.1,.3,.3,PINK,8);stop([u,-14.9],[u,-14.9],.2)}
 // the sign and the city badge
 sign(24.4,-17.12,3.75,3,1.3,[0,1],(g,w,h)=>{g.fillStyle='#8fae4a';g.fillRect(0,0,w,h);g.fillStyle='#e9ebe4';g.fillRect(w*.015,h*.03,w*.97,h*.88);g.fillStyle='#5d6a55';g.font=`bold ${h*.13}px Arial`;g.textAlign='right';g.fillText('SPENCER ROAD CLINIC',w*.96,h*.2);g.fillStyle='#8b9088';for(let i=0;i<7;i++){g.fillRect(w*.05,h*(.34+i*.075),w*(.3+.12*((i*7)%3)),h*.025);if(i<4)g.fillRect(w*.62,h*(.3+i*.075),w*.34,h*.025)}g.strokeStyle='#5d6a55';g.lineWidth=h*.02;g.beginPath();g.arc(w*.07,h*.16,h*.07,0,7);g.stroke()})
 sign(24.4,-17.1,5.7,.95,.95,[0,1],(g,w,h)=>{let c=(r,s)=>{g.fillStyle=s;g.beginPath();g.arc(w/2,h/2,w*r,0,7);g.fill()};c(.48,'#8f4b40');c(.4,'#39404a');g.fillStyle='#b59b52';g.fillRect(w*.38,h*.28,w*.24,h*.4);g.fillStyle='#7b8d99';g.fillRect(w*.44,h*.34,w*.12,h*.26)})}

const WHITE=0xb7b9bb
function corner(){ // the shops on the Albert Road corner, with curved gables
 let p=[[-24.1,-72.1],[-47.6,-66],[-27.7,-15.3],[-23.8,-12.8],[3.5,-12.7],[-.8,-23.4],[-10.8,-19.6],[-26.2,-57.8]]
 walls(p,-1,5.6,WHITE,(i,L,a,b)=>{
  if(a[1]>-13&&b[1]>-13)return [hole(L-2.6,2.2,.1,3.1,{fill:'plain',col:0x5a5c5c}),hole(L-6,1.3,.1,2.6,{fill:'door',col:0x55504a}),hole(L-9,1.6,.6,2.8,{cols:3,rows:3,col:0x8d8a80}),hole(L-6.2,3.4,3,3.9,{cols:8,rows:3,col:0xb9b096,sill:false}),hole(L-14,2.8,.3,2.8,{cols:2,rows:1}),hole(L-18.4,2.8,.3,2.8,{cols:2,rows:1}),hole(L-23,2.8,.3,2.8,{cols:2,rows:1})]
  return L>25?rowOf(L,5.2,3.8,[[.3,2.8]],{cols:3,rows:1,sill:false}):[]})
 slab(p,5.58,0x8a8880,21)
 // parapet of the street front: two curved tops between piers
 let [bx,bz]=at(0,-12.62),s=store('shell',bx,bz),n=[-U[1],0,U[0]],line=[],arch=(u0,u1,lo,hi)=>{for(let i=0;i<=10;i++){let k=i/10;line.push([u0+(u1-u0)*k,lo+(hi-lo)*Math.sin(k*Math.PI)])}}
 arch(-22.8,-14.6,6.3,8);line.push([-14.5,7],[-9.4,7]);arch(-9.3,2.6,6.7,8.4)
 for(let i=1;i<line.length;i++){let [u,h]=line[i-1],[w,g]=line[i];if(w-u<.01)continue
  for(let [v,sg] of [[-12.62,1],[-12.9,-1]]){let q=[up(u,v,5.5),up(w,v,5.5),up(w,v,g),up(u,v,h)],t=[[u+30,5,27,3],[w+30,5,27,3],[w+30,5+g-5.5,27,3],[u+30,5+h-5.5,27,3]];if(sg<0){q.reverse();t.reverse()}quad(s,q,n.map(c=>c*sg),C3(WHITE),t,NOWIN,[8,.4,0,0])}
  let a=up(u,-12.76,h),b=up(w,-12.76,g);bar(0xe6e7e6,[u,-12.76,h-gnd(a[0],a[2])],[w,-12.76,g-gnd(b[0],b[2])],.3)}
 for(let u of [-23.2,-14.55,-9.35,3])slab3(u,-12.75,-.4,9.1,.7,.5,0xd9dada,8);slab3(3,-12.75,8.7,.2,.95,.75,0xe6e7e6);slab3(-10,-12.55,5.4,.2,27.2,.28,0xe3e4e4)
 for(let u of [-20.6,-17.2])slab3(u,-12.58,5.85,.9,.9,.06,0x4e5357)
 // stepped side wall towards the clinic
 for(let i=0;i<5;i++){let a=mix([3.5,-12.7],[-.8,-23.4],i/5),b=mix([3.5,-12.7],[-.8,-23.4],(i+1)/5),m=at(...mix(a,b,.5)),A=at(...a),B=at(...b),l=len(a,b);block(store('trim',...m),...m,5.4,2.3-i*.45,l,.24,-(B[1]-A[1])/l,(B[0]-A[0])/l,C3(0xe3e4e4),8,.4)}
 // pavement roof on square columns, tiled
 let a=[-24,-9.75],b=[-9.4,-9.75];roofSlope(store('trim',...at(-16,-11)),[up(...a,3.3),up(...b,3.3),up(-9.4,-12.6,4.5),up(-24,-12.6,4.5)],C3(0x8a6a56),11,.3,.12)
 slab3(-16.7,-9.95,2.95,.35,14.6,.3,0xd9dada,8);for(let i=0;i<6;i++){let u=-23.6+i*2.8;slab3(u,-9.95,-.4,3.4,.42,.42,0xd9dada,8);stop([u,-9.95],[u,-9.95],.24)}}
function flowerHouse(){ // cream block with the green barrel roof opposite
 let p=[[-2.7,.9],[-17.2,2.1],[-19.4,4.7],[-4.1,42.2],[11.2,36]],y=10.4,c=0xd9c79c
 walls(p,-1,3.4,0xe3d8b4,(i,L)=>L>30?rowOf(L,5,3.4,[[.4,2.8]],{cols:3,rows:1}):L>12?[hole(4,1,.05,2.4,{fill:'plain',col:0xd9d8cf}),hole(9.5,.9,.6,3,{cols:1,rows:4})]:[],{kind:20})
 walls(p,3.4,y,c,(i,L)=>L>8?rowOf(L,2.9,1.05,[[4.5,6.1],[7.6,9.2]],{cols:2,rows:2,col:0xe4e2d8,sill:0xeeeadc}):[])
 let A=[[-19.4,4.7],[-4.1,42.2]],B=[[-1.2,.9],[11.2,36]],n=10,s=store('shell',...at(-5,18)),q=(e,k)=>{let g=(1-Math.cos(k*Math.PI))/2;return up(...mix(A[e],B[e],g),y+2.4*Math.sin(k*Math.PI))}
 for(let i=0;i<n;i++)roofSlope(s,[q(0,i/n),q(1,i/n),q(1,(i+1)/n),q(0,(i+1)/n)],C3(0x6f9a78),21,.4)
 for(let e of [0,1])for(let i=1;i<n;i++){let t=[q(e,0),q(e,i/n),q(e,(i+1)/n)];t[0]=up(...A[e],y);let m=t.map(v=>v),d=e?1:-1,N=[d*U[1]*-1*1,0,d*U[0]];if((m[1][0]-m[0][0])*0===0){let u=new T.Vector3(...m[1]).sub(new T.Vector3(...m[0])).cross(new T.Vector3(...m[2]).sub(new T.Vector3(...m[0])));if(u.x*N[0]+u.z*N[2]<0)m.reverse()}quad(s,m,N,C3(c),[[0,3,1,3],[1,3,1,3],[1,4,1,3]],NOWIN,[8,.3,0,0])}
 // tall white screen on the corner, and a canopy over the pavement
 for(let [a,b] of [[[-6.6,.95],[-17.6,1.85]],[[-17.6,1.85],[-20.1,4.9]]]){let m=at(...mix(a,b,.5)),A=at(...a),B=at(...b),l=len(a,b);block(store('trim',...m),...m,y-.2,3.3,l+.1,.35,-(B[1]-A[1])/l,(B[0]-A[0])/l,C3(0xf0efe9),8,.3)}
 slab3(-14.5,.9,3.35,.22,7,1.7,0xd8c9a0,8)}
function trimShop(){ // closes the view at the far side of Albert Road
 let p=[[-41.9,3],[-47.3,-10.8],[-64,-8.5],[-61.7,6.3]],a=[-47.3,-10.8],b=[-41.9,3],n=[.931,-.364],o=(s,d)=>{let c=mix(a,b,s);return [c[0]+n[0]*d,c[1]+n[1]*d]},base=1.35
 walls(p,0,5.2,0xe9e8e3,(i,L,c,d)=>c[0]>-48&&d[0]>-48?rowOf(L,4.6,4,[[1.6,3.8]],{cols:2,rows:1,sill:false}):[]);slab(p,5.18,0xa39a8a,21)
 let m=at(...o(.5,.05)),A=at(...a),B=at(...b),l=len(a,b),f=[-(B[1]-A[1])/l,(B[0]-A[0])/l];if(f[0]*(at(...o(.5,1))[0]-m[0])+f[1]*(at(...o(.5,1))[1]-m[1])<0)f=f.map(v=>-v)
 let s=store('trim',...m);block(s,...m,5,1.2,l,.3,...f,C3(0xf0efea),8,.3);block(s,...m,6.1,.9,l*.45,.3,...f,C3(0xf0efea),8,.3)
 let w=at(...o(.5,1.3));block(s,...w,4.1,.75,l+.3,2.6,...f,C3(0xeeede8),8,.3);for(let k of [.02,.26,.5,.74,.98]){let c=at(...o(k,2.45));block(s,...c,.6,3.6,.26,.26,...f,C3(0xf2f1ec),13);stop(o(k,2.45),o(k,2.45),.18)}
 sign(...o(.5,.24),6.35,5.4,.85,n,words('TRIM SHOP',null,'#4b4a47'));sign(...o(.5,2.66),4.48,11,.5,n,words('TRIM SHOP     FACTORY SHOP',null,'#7a7873'));sign(...o(.5,.26),3.75,8,.75,n,words('FACTORY SHOP',null,'#3a3937'))}

function gatehouse(){walls(rect(158.6,162.4,-3.6,4.2),-1,2.5,0xe9e8e2);ridged(deep(158.6,162.4,-3.6,4.2),2.5,.9,0x8b8d88,{ends:0xe9e8e2,over:.3})}
function warehouse(){let p=[[23.3,51.8],[168.3,45.6],[170.5,76.3],[24.2,80.7]];walls(p,-1,3,0x8f4c39,()=>[],{brick:1});walls(p,3,8.5,0xdfe2e2,()=>[],{kind:21});ridged(p,8.5,3.2,0xe6e8e8,{ends:0xdfe2e2})
 let q=[[5,62.2],[23.3,51.8],[24.2,83],[13.8,83.7]];walls(q,4.5,8.3,0xdfe2e2,()=>[],{kind:21});slab(q,8.3,0xe6e8e8,21);slab(q,4.5,0xaeb2b2,13,true);for(let [u,v] of [[6.2,62.6],[14.5,82.6],[10,72.6]]){post(0x7d4a3e,u,v,5.6,.4);stop([u,v],[u,v],.25)}}

// ---------------------------------------------------------------- which rows of the tables these replace
// [outline, storeys, wall colour from far away, how it is drawn]
const HOMES=[
 [S1,3,GREY,southRange],[N1,3,GREY,northRange],[[[87.1,11.4],[100.3,13.5],[100.8,31.6],[88.6,32]],3,CREAM,northWing],
 [[[5.1,13.6],[15.4,13.6],[20.3,26],[31.2,22.9],[31.3,13.6],[41.4,13.6],[41,22.9],[40.5,29.4],[15.2,39.7]],2,CREAM,rearRanges],
 [long(49,63.7,14,31),2,CREAM,shed(long(49,63.7,14,31),long(49,63.7,14,31),4.6,2.5,CREAM,0x514b45,{},some(5.5,3.4,[[1.2,2.8]],{cols:5,rows:2}))],
 [long(45.2,61,31.1,37.2),1,CREAM,flat(long(45.2,61,31.1,37.2),4,CREAM,0x8d979c)],
 [long(45.8,60.6,38,47.3),2,0xb9bdbd,shed(long(45.8,60.6,38,47.3),long(45.8,60.6,38,47.3),6,1.6,0xb9bdbd,0xa7adb0,{kind:21})],
 [long(60.6,99.9,37,46),2,CREAM,shed(long(60.6,99.9,37,46),long(60.6,99.9,37,46),5.4,1.7,CREAM,0xe2e4e4)],
 [Array.from({length:12},(_,i)=>[40+4.7*Math.cos(i*Math.PI/6),41.4+4.7*Math.sin(i*Math.PI/6)]),3,0xa9aeb0,tank(40,41.4)],[Array.from({length:12},(_,i)=>[28.3+4.7*Math.cos(i*Math.PI/6),42.2+4.7*Math.sin(i*Math.PI/6)]),3,0xa9aeb0,tank(28.3,42.2)],
 [rect(104.2,116,5.9,15.6),1,0xddd0b0,undertaker],[rect(120.3,127.3,.6,34),1,0x6b4a35,brickShed],[rect(131.5,141,5,15),2,0xe4e5e2,whiteHouse],
 [long(131.2,144.3,19,32.3),2,0xc7c9c6,shed(long(131.2,144.3,19,32.3),deep(131.2,144.3,19,32.3),5,1.4,0xc7c9c6,0x9da6a9)],
 [rect(104.3,120.2,17.8,34.6),1,0xc9b48c,flat(rect(104.3,120.2,17.8,34.6),4.2,0xc9b48c,0x8f9294)],[rect(100.9,104.2,14.2,34.8),1,CREAM,flat(rect(100.9,104.2,14.2,34.8),3.6,0xc39b78,0xb9c4c2)],
 [[[92.4,-25.8],[95.1,-12.5],[106,-12.5],[106.2,-28.6]],3,TAN,number19],[[[106,-9.6],[125,-9.4],[123.2,-14.6],[119.5,-14.8],[119.5,-13],[106,-13]],1,TAN,lowWorkshop],[[[106.2,-28.6],[106,-13],[119.4,-13],[119.4,-28.5]],2,0xd9cda9,gym],
 [[[87.6,-59.4],[94.2,-28.3],[118.2,-33.3],[111.6,-64.4]],2,0xd2c6a4,shed([[87.6,-59.4],[94.2,-28.3],[118.2,-33.3],[111.6,-64.4]],[[87.6,-59.4],[94.2,-28.3],[118.2,-33.3],[111.6,-64.4]],4.8,2.2,0xd2c6a4,0x77736a,{},some(6,2,[[1.4,2.9]],{cols:4,rows:3}))],
 [[[7.2,-33.5],[35.5,-33.5],[35.5,-17.2],[12.2,-17.2],[12.1,-22.8],[9.4,-26.6]],2,PINK,clinic],
 [[[-24.1,-72.1],[-47.6,-66],[-27.7,-15.3],[-23.8,-12.8],[3.5,-12.7],[-.8,-23.4],[-10.8,-19.6],[-26.2,-57.8]],2,WHITE,corner],
 [[[-2.7,.9],[-17.2,2.1],[-19.4,4.7],[-4.1,42.2],[11.2,36]],4,0xd9c79c,flowerHouse],
 [[[-21.1,-57.6],[-9.1,-27.6],[2.2,-32.1],[-9.7,-62]],2,0x8a5a45,shed([[-21.1,-57.6],[-9.1,-27.6],[2.2,-32.1],[-9.7,-62]],[[-21.1,-57.6],[-9.1,-27.6],[2.2,-32.1],[-9.7,-62]],6.2,2,0x8a5a45,0x7d7768,{brick:1,ends:0x8a5a45},some(4.2,2,[[1,2.4],[4,5.5]],{cols:4,rows:2,col:0xd9d6cc}))],
 [rect(158.6,162.4,-3.6,4.2),1,0xe9e8e2,gatehouse],
 [[[23.3,51.8],[168.3,45.6],[170.5,76.3],[24.2,80.7]],3,0xdfe2e2,warehouse],
 [[[-41.9,3],[-47.3,-10.8],[-64,-8.5],[-61.7,6.3]],2,0xe9e8e3,trimShop]]

// ---------------------------------------------------------------- the street: poles, fences, trees and paint
const POLES=[[-30,-11.6,8.6],[18.3,-10.2,8.8,1],[39.8,-10.1,8.8,1],[66,-10.3,8.8],[94.6,-9.4,8.8,1],[117.5,-8.6,8.8,1],[144,-8.8,8.8]]
function woodPole(u,v,h,lamp){
 let [x,z]=at(u,v),[p,q]=at(u,v+1);shape(mastPole,0x75685a,x,h/2,z,.24,h,.24);telephonePole(x,z,.12,h,{y:h-.95,l:.65,ax:p-x,az:q-z})
 for(let [y,w] of [[h-.25,1.7],[h-.95,1.3]]){bar(0x5f5548,[u,v-w/2,y],[u,v+w/2,y],.12,airTube);for(let k of [-.46,-.2,.2,.46]){let [X,Z]=at(u,v+k*w);shape(mastPole,0xd8d5cc,X,y+.13,Z,.08,.16,.08)}}
 {let [X,Z]=at(u+.02,v+.2);shape(mastBox,0x9aa0a3,X,h*.62+.275,Z,.24,.55,.34,0,ALONG)}
 if(lamp){bar(0x9ba2a5,[u,v,h-2.2],[u,v+2.1,h-1.7],.08,airTube);let [X,Z]=at(u,v+2.3);box(0x7d8588,X,h-1.72,Z,.26,.13,.75,0,ACROSS);lights9.push([X,Z,h-1.8])}}
function wires(a,b){for(let k of [-.78,-.34,.34,.78]){let last;for(let i=0;i<=6;i++){let t=i/6,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+k,a[2]+(b[2]-a[2])*t-.1-3.2*t*(1-t)*len(a,b)/40];if(last)bar(0x26282a,last,p,.022,airTube);last=p}}}
function planter(u,v,six){ // tapered concrete tub
 let [x,z]=at(u,v),s=store('trim',x,z),t=(w,y)=>[[-w,-w],[w,-w],[w,w],[-w,w]].map(([a,b])=>up(u+a,v+b,y)),lo=t(.27,.28),hi=t(.47,1.25),c=C3(0xb3aea1)
 slab3(u,v,-.1,.3,.6,.6,0xb3aea1,8);for(let i=0;i<4;i++){let j=(i+1)%4,q=[lo[i],lo[j],hi[j],hi[i]],n=new T.Vector3((hi[i][0]+hi[j][0])/2-x,0,(hi[i][2]+hi[j][2])/2-z).normalize(),e=new T.Vector3(...q[1]).sub(new T.Vector3(...q[0])).cross(new T.Vector3(...q[3]).sub(new T.Vector3(...q[0])));if(e.dot(n)<0)q.reverse();quad(s,q,n.toArray(),c,[[0,3],[1,3],[1,4],[0,4]],NOWIN,[8,.3,0,0])}
 let q=t(.4,1.18).reverse();quad(s,q,[0,1,0],C3(0x4a3a2c),[[0,3],[1,3],[1,4],[0,4]],NOWIN,[13,0,0,0]);stop([u,v],[u,v],.45)
 shape(shrub,new T.Color().setScalar(.8),x,1.55,z,1,.8,1,0,u);if(six)sign(u,v-.5,.8,.45,.62,[0,-1],words('6',null,'#34332f','bold',1.1))}
function bareTree(u,v){
 let grow=(p,d,l,w,n)=>{let q=[p[0]+d[0]*l,p[1]+d[1]*l,p[2]+d[2]*l];bar(0x4c4038,p,q,w);if(n)for(let i=0;i<(n>2?3:2);i++){let k=hash(q[0]*3+i,q[1]*7+n),j=hash(q[2]*5,i+n*3),e=[d[0]*.5+(k-.5)*1.7,d[1]*.5+(j-.5)*1.5,.28+.55*hash(k*9,j*7)],m=Math.hypot(...e);grow(q,e.map(c=>c/m),l*(.62+.2*k),w*.62,n-1)}}
 grow([u,v,0],[.12,-.1,.98],1.9,.34,4);stop([u,v],[u,v],.2)}
const line=(u,v,U2,V2,wid,c=YELLOW)=>{let l=len([u,v],[U2,V2]),[x,z]=at((u+U2)/2,(v+V2)/2),[X,Z]=at(U2,V2),[A,B]=at(u,v);paintLine(x,z,Math.atan2(X-A,Z-B),l,wid,c)}
const bracket=(u0,u1,v,d)=>{line(u0,v,u0,v+d,.1);line(u0,v+d,u1,v+d,.1);line(u1,v,u1,v+d,.1)}
const arrow=(u,v)=>plaques.add(roadArrows([[...at(u,v),heading(1,0)]])) // the street is one way, from Albert Road to the station
const KERBS=[[[-25.4,4.2],[-22.5,3],[-19.6,.6],[-17.5,-1.5],[41,-1.5]],[[48.5,-1.5],[64.8,-1.5]],[[70,-1.5],[86.5,-1.5]],[[94.2,-1.5],[95.5,-1.5]],[[103,-1.5],[113.5,-1.5]],[[120,-1.5],[136,-1.5]],[[141.5,-1.5],[150.6,-1.5]],[[-31.3,-10.4],[-24.5,-9.9],[-14,-9.7],[-12,-8.2],[1.9,-8.2],[3.6,-9.7],[83.6,-9.7],[85.4,-11],[86.3,-14.2]],[[92.3,-14.2],[93.3,-11.2],[95.4,-9.4],[98,-7.8],[145.6,-7.8],[147.5,-9.2],[147.6,-12.2],[137.1,-60],[123.6,-115]],[[155.2,-12.2],[144.3,-60],[130.8,-115]]]
const GROWN=[[57,-14.5,9.5,8.8],[62.5,-17,10,9.2],[67.5,-14,9.5,8.8],[70.5,-19.5,9,8],[56,-20.5,8.5,7.5],[50.5,-22,7,6.6],[76.5,-13.8,7,6.6],[81.3,-13.2,5.4,4.4],[82.2,-18,5.4,4.4],[79.4,-42.3,7,6.6],[80,-33,5.2,4.4],[80.9,-22.6,3.4,2.4],[78,-50,4.6,3.6],[51.5,-45,5,4.6],[51,-38,5,4.4],[62,-42.5,4.2,3.6],[36.4,-46.4,4.2,3.8],[29.4,-42,3,2.6],[29.4,-39.3,3,2.8],[121.4,-31.5,4,3.6],[121.6,-36.5,4.2,3.8],[119.8,-41,4,3.4]] // the trees: along the front, across it, height and width
// The yard at the end: its brick wall runs on to a white pier, a steel gate slides across to the gatehouse, and a white wall
// follows the railway from there to the warehouse. Beyond it Foundry Road goes down to the station between two fences.
const wire=(a,b,y)=>{let L=len(a,b),n=Math.ceil(L*5),p=(i,e)=>{let m=mix(a,b,i/n),k=i*1.25+e*Math.PI;return [m[0],m[1]+.2*Math.cos(k),y+.24+.2*Math.sin(k)]};for(let i=0;i<n;i++)for(let e of [0,1])bar(0x8d9294,p(i,e),p(i+1,e),.014)} // coils of razor wire
const run=(a,b,h,col,type=8,t=.23)=>{let n=Math.max(1,Math.ceil(len(a,b)/4));for(let i=0;i<n;i++){let p=mix(a,b,i/n),q=mix(a,b,(i+1)/n),m=at(...mix(p,q,.5)),A=at(...p),B=at(...q),l=len(p,q);block(store('trim',...m),...m,Math.min(gnd(...A),gnd(...B))-.4,h+.4,l+.02,t,-(B[1]-A[1])/l,(B[0]-A[0])/l,C3(col),type,.3)}stop(a,b)}
const PIER=[149.2,.3],HUT=[158.6,4.2],RAILWAY=[[157.6,-117.1],[170.8,-95.7],[176.6,-83.7],[176.4,-66.9],[178.7,-49.6],[189.8,-14.5],[196.8,12.9],[201.3,42.3],[204,78],[171.6,89]],FOUNDRY=[[158.4,-4.4],[157.6,-9.5],[154.9,-23],[151,-39.4],[146.6,-58]],LOT=[[143.8,-12.8],[140,-30],[133.6,-59],[124.4,-94],[100.4,-90.5]]
const inSteps=(line,step,fn)=>line.slice(1).flatMap((b,i)=>{let a=line[i],n=Math.ceil(len(a,b)/step);return Array.from({length:n},(_,k)=>{let p=mix(a,b,k/n),q=mix(a,b,(k+1)/n);return [...mix(p,q,.5),len(p,q)/2+1,()=>fn(p,q)]})})
const YARD=[
 [153,2,9,()=>{slab3(149.3,.3,0,2.75,.7,.5,0xeeeeea,8);slab3(147.7,.2,1.75,.72,3,.28,0xeeeeea,8);stop([149,.3],[149.6,.3],.3);fence([[149.6,.4],HUT],2.3,0x8f979b,{posts:4.6})}],
 [162,2,9,()=>{let q=[up(157.2,-3.4,2.3),up(157.2,4.2,2.3),up(158.7,4.2,2.6),up(158.7,-3.4,2.6)];roofSlope(store('trim',...at(158,0)),q,C3(0x7c7f7a),21,.2,.05);slab3(158.55,3.1,0,2.1,.08,1.9,0x5c6366,6)
  slab3(160.4,5,0,3.6,2,.5,0x7a5236,20);run([162.4,4],[171.6,9.2],2.2,0xe6e5df)}],
 ...inSteps([[171.6,9.2],[174,23.2],[176.2,43.4],[176.4,60],[170,64]],12,(a,b)=>run(a,b,2.2,0xe6e5df)),
 // black palisade along the pavement of Foundry Road, with its gate to the car park; netting on timber posts round the lot across it
 ...inSteps([[158.6,-3.4],...FOUNDRY],9,(a,b)=>fence([a,b],1.9,0x1d2022,{posts:2.8})),[143,-61,8,()=>{fence([[146,-60.6],[144.6,-66]],2,0x1d2022,{posts:3})}],
 ...inSteps([[144.6,-66],[131.9,-113.1]],12,(a,b)=>fence([a,b],1.9,0x2f5a45,{posts:3})),
 ...inSteps([[125.6,-10.4],...LOT],8,(a,b)=>netting(a,b)),
 // the railway's own fence of concrete palings, between the car park and the tracks, with a way through at the station
 ...inSteps(RAILWAY,12,(a,b)=>run(a,b,1.9,0xa7a59c,21,.12)),
 [136.5,-13.6,6,()=>{let [x,z]=at(136.5,-13.9);block(store('trim',x,z),x,z,-.1,2.7,6,2.4,-U[1],U[0],C3(0x1f5a2c),21,.3);stop([133.5,-13.9],[139.5,-13.9],1.2)}]] // a green container
const netting=(a,b)=>{let L=len(a,b),[x,z]=at(...mix(a,b,.5)),[ax,az]=at(...a),[bx,bz]=at(...b);panel(store('rail',x,z),x,z,gnd(x,z)+.05,gnd(x,z)+1.5,L,-(bz-az)/L,(bx-ax)/L,C3(0x6f7a6c),NOWIN,[22,.3,0,0],1.45);for(let k of [0,.5])post(0x6d5b46,...mix(a,b,k),1.7,.13);stop(a,b)}
const PARTS=[ // [u, v, reach, draw]
 ...KERBS.flatMap(k=>k.slice(1).flatMap((b,i)=>{let a=k[i],n=Math.ceil(len(a,b)/24);return Array.from({length:n},(_,j)=>{let p=mix(a,b,j/n),q=mix(a,b,(j+1)/n),m=mix(p,q,.5);return [...m,2,()=>{let l=len(p,q),c=Math.ceil(l/1.5);for(let e=0;e<c;e++){let [x,z]=at(...mix(p,q,(e+.5)/c));box([0x6d6961,0x78736a,0x625e57][Math.floor(hash(x,z)*3)],x,.03,z,.24,.15,l/c-.012,0,heading(q[0]-p[0],q[1]-p[1]))}}]})})),
 ...POLES.map(([u,v,h,l])=>[u,v,3,()=>woodPole(u,v,h,l)]),...POLES.slice(1).map((p,i)=>[(p[0]+POLES[i][0])/2,p[1],20,()=>wires(POLES[i],p)]),
 [94.6,-6,8,()=>wires([94.6,-9.4,8.8],[94.8,0,8.9])],[121,-1,3,()=>{post(0x7d8184,119.6,-.3,7,.2);stop([119.6,-.3],[119.6,-.3],.12);post(0x7d8184,102.9,-.6,2.6,.06);sign(102.95,-.6,2.3,.6,.6,[1,0],words('▬','#c0392b','#fff'))}],
 [44.8,3,8,()=>{ // gates of the driveway at number 6
  fence([[46.8,1.2],[46.8,5.4]],2.7,0x9ca1a5,{posts:2.1});fence([[42.75,6.2],[44.3,6.2]],2.7,0x9ca1a5,{posts:1.2});sign(46.74,1.78,2.1,1.1,1,[-1,0],(g,w,h)=>{g.fillStyle='#e6e6e2';g.fillRect(0,0,w,h);g.fillStyle='#c8553f';g.fillRect(0,0,w*.5,h);g.fillStyle='#fff';g.font=`bold ${h*.34}px Arial`;g.textAlign='center';g.fillText('TOG',w*.25,h*.6,w*.44);g.fillStyle='#444';g.font=`${h*.13}px Arial`;g.fillText('Touch of Glass',w*.75,h*.4,w*.44)})}],
 [48,-.7,2,()=>planter(47.6,-.75,1)],[40,-.7,2,()=>planter(39.6,-.75)],[25,-.7,2,()=>planter(24.5,-.75)],
 [112,2,12,()=>{ // undertaker's yard: rolling gate, low wall, shade sail and the dead tree
  fence([[119.9,-.1],[113.4,-.1]],2.2,0xa4a9ab,{posts:3.2});fence([[113.4,-.1],[109.6,-.1]],2.1,0x2c3032,{foot:1,plinth:0xd8cba6});fence([[109,-.1],[103,-.1]],2.1,0x2c3032,{posts:2});bareTree(112.4,1.1)
  for(let [u,v] of [[103.4,.6],[110,.6],[103.4,5.2],[110,5.2]]){post(0x2e4a48,u,v,2.8,.09);stop([u,v],[u,v],.05)}let s=store('trim',...at(106.7,3)),m=up(106.7,2.9,3.5),c=[up(103.3,.5,2.7),up(110.1,.5,2.7),up(110.1,5.3,2.7),up(103.3,5.3,2.7)];for(let i=0;i<4;i++)roofSlope(s,[c[i],c[(i+1)%4],m],C3(0x4fa5a3),13,.2,.03)}],
 [135,1,14,()=>{let w=(a,b)=>{let m=at(...mix(a,b,.5)),A=at(...a),B=at(...b),l=len(a,b);block(store('trim',...m),...m,-.4,2.4,l,.23,-(B[1]-A[1])/l,(B[0]-A[0])/l,C3(0x6a4a3c),20,.3);stop(a,b)};w([127.3,.2],[128.2,.2]);w([131.6,.2],[149,.2]);wire([127.3,.2],[149,.2],2.4)
  slab3(129.9,.2,0,2.3,3.4,.08,0xd9dbd8,6);stop([128.2,.2],[131.6,.2])
  let q=[up(127.4,1,3.3),up(131.4,1,3.3),up(131.4,15,3.3),up(127.4,15,3.3)];roofSlope(store('trim',...at(129.4,8)),q,C3(0x7fa9c4),21,.2,.06);for(let v of [1.4,8,14.6])for(let u of [127.6,131.2]){post(0x7d8184,u,v,3.2,.09);stop([u,v],[u,v],.05)}}],
 ...YARD,
 // the park: green railings on two sides, grey palisade towards the clinic, play frames and benches
 [70,-11.4,16,()=>fence([[56.2,-11.4],[83.6,-11.4],[84.4,-13]],1.75,0x4f8038)],[80,-35,24,()=>fence([[84.4,-13],[75.8,-58]],1.75,0x4f8038)],[56,-48,24,()=>fence([[75.8,-58],[60,-50],[37,-43],[35,-33.6]],1.9,0x9aa09c)],[48,-15,11,()=>fence([[39.1,-17],[55,-17],[56.2,-11.4]],1.9,0x9aa09c)],
 [5,-14.5,6,()=>fence([[3.6,-12.8],[9.2,-15.8]],2.1,0xb6babb)],
 [61,-29,6,()=>{for(let [a,b] of [[[59,-27.7],[65.5,-27.7]],[[62.3,-28.6],[62.3,-24.6]]]){for(let d of [-.5,.5])for(let y of [1.1,2.1]){let k=a[1]===b[1];bar(0x8a5a34,k?[a[0],a[1]+d,y]:[a[0]+d,a[1],y],k?[b[0],b[1]+d,y]:[b[0]+d,b[1],y],.1)}for(let p of [a,b,mix(a,b,.5)]){post(0x8a5a34,...p,2.3,.14);stop(p,p,.1)}}bar(0x3d7a45,[65.5,-27.7,1.5],[68.2,-27.7,.2],.5)}],
 [58,-34.5,3,()=>{for(let u of [56.6,60])for(let d of [-.9,.9])bar(0xc79a3a,[u,-34.5+d,0],[u,-34.5,2.3],.08);bar(0xc79a3a,[56.6,-34.5,2.3],[60,-34.5,2.3],.08);for(let u of [57.6,59]){for(let e of [-.2,.2])bar(0x4a4d50,[u+e,-34.5,2.3],[u+e,-34.5,.55],.02);let [x,z]=at(u,-34.5);box(0x2f3335,x,.52,z,.24,.05,.5,0,ALONG)}}],
 ...[[76.2,-40],[79,-25.7],[72,-14.5]].map(([u,v])=>[u,v,2,()=>{let [x,z]=at(u,v);box(0xd9dad4,x,.45,z,.45,.07,1.7,0,ACROSS);box(0xd9dad4,...(([a,b])=>[a,.8,b])(at(u-.25,v)),.06,.35,1.7,0,ACROSS);for(let e of [-.65,.65]){let [a,b]=at(u,v+e),[c,d]=at(u-.25,v+e);box(0xb9bab4,a,.19,b,.4,.46,.06,0,ACROSS);box(0xb9bab4,c,.46,d,.05,1,.06,0,ACROSS)}stop([u,v-.7],[u,v+.7],.2)}]),
 // bus shelter on the red paving
 [-3.5,-10.7,4,()=>{for(let u of [-5.4,-1.6]){post(0x9da3a5,u,-11.3,2.4,.1);post(0x9da3a5,u,-10.2,2.4,.1);stop([u,-11.3],[u,-10.2],.06)}slab3(-3.5,-10.75,2.4,.14,4.5,1.6,0x9da3a5);{let [x,z]=at(-3.5,-11.35);panel(store('rail',x,z),x,z,.35,2.2,3.7,-U[1],U[0],C3(0xffffff),NOWIN,[14,.2,0,0],1.85)}slab3(-3.5,-11,.42,.07,2.6,.4,0xa33a30);bar(0xa33a30,[-1.6,-10.1,.1],[-1.6,-11.2,2.4],.12);stop([-5.4,-11.35],[-1.6,-11.35],.06)}],
 // the yard of number 6: marked bays along the hall, the wing and the white shed, and the two vents on the roof of the shed
 [76,22,16,()=>{for(let i=0;i<9;i++)line(65+i*2.45,11.9,65+i*2.45,16.2,.1,PAINT);for(let i=0;i<4;i++)line(83.6,18.4+i*2.6,87.4,18.4+i*2.6,.1,PAINT);for(let i=0;i<6;i++)line(72.6+i*2.5,31.6,72.6+i*2.5,36,.1,PAINT)}],
 [53,20,9,()=>{line(48.6,12.3,48.6,13.8,.1,PAINT);for(let u of [52.7,59.8]){let [x,z]=at(u,20.4);furnitureTank2(x,6.3,z,.34,.5,0x3f3932,8);furnitureTank2(x,6.8,z,.5,.16,0x4a433b,8)}}],
 // paint
 [20,-5,30,()=>{for(let [a,b] of [[16.5,18],[22.8,24.3],[37.8,39.3],[47.6,49]])bracket(a,b,-1.75,-.65);bracket(12.2,19.7,-9.5,.6);bracket(38.4,41.8,-9.5,.6);bracket(-12,2,-8,2.4);bracket(-23.3,-14.6,-9.4,2);line(4,-2,-18,-2,.1);arrow(8.6,-5.6)
  for(let i=0;i<8;i++)line(20.9+i*2.5,-16.6,20.9+i*2.5,-12.8,.1,PAINT);line(38.7,-17,38.7,-10,.12,PAINT);line(-26.8,-9.5,-23,-1.6,.25,PAINT)}],
 [85,-5,30,()=>{for(let [a,b] of [[63,64],[69.3,71],[91.4,94]])bracket(a,b,-1.75,-.65);bracket(107,112.8,-1.75,-.65);arrow(88.4,-5.6);line(97,-7.55,110.5,-7.55,.08,0xb5483c);line(115.3,-7.55,144.8,-7.55,.08,0xb5483c);line(119.7,-1.8,144.8,-1.8,.08,0xb5483c)
  line(90.7,-9.9,93.8,-9.7,.3,PAINT);line(90.6,-10,88.9,-18.5,.12,PAINT);stopWord(...at(92,-12.2),heading(.1,1));line(82.5,-9.5,85.2,-10.2,.1);line(85.2,-10.2,86.2,-13,.1);line(94.3,-10,98,-8,.1);arrow(144,-4.6)}],
 ...GROWN.map(([u,v,h,w])=>[u,v,w/2,()=>broadleaf(...at(u,v),h,w)])]
// Loose steel plates over the gutter across the yard of number 6. They clatter under wheels, and a little under feet
const GUTTER={u:72.45,v:[17.4,30.4],wide:.56}
PARTS.push([GUTTER.u,24,8,()=>{
 slab3(GUTTER.u,23.9,0,.012,GUTTER.wide+.16,13.2,0x2a2825);let v=GUTTER.v[0]
 for(let i=0;v<GUTTER.v[1]-.4;i++){let l=.95+.5*hash(i,4),[x,z]=at(GUTTER.u+.04*(hash(i,1)-.5),v+l/2),s=.045*(hash(i,2)-.5),c=[0x6e4a34,0x7d5238,0x5f4436,0x85593c][Math.floor(hash(i,7)*4)]
  let d=[U[0]*Math.cos(s)-U[1]*Math.sin(s),U[1]*Math.cos(s)+U[0]*Math.sin(s)];block(store('trim',x,z),x,z,.012,.018+.012*hash(i,3),GUTTER.wide,l-.03,-d[1],d[0],C3(c),13,.3);v+=l}}])
{
 let takes_=null,out=null,last=new Map(),next=0
 // A thick steel plate: deep tones that don't fit together and ring on, over a thud, with little above 1.5 kHz, or it
 // sounds like a cowbell. Each blow is followed by the plate dropping back into its frame a few times.
 const TONES=[74,113,167,236,318,431,587,803,1120,1540] // in Hz. Lower is heavier
 function make(ctx,seed){
  let R=ctx.sampleRate,n=Math.floor(R*1.9),b=ctx.createBuffer(1,n,R),d=b.getChannelData(0),turn=2*Math.PI/R
  let hits=[[0,1]],t=0,gap=.125+.04*hash(seed,20);for(let k=1;k<6;k++){t+=gap;gap*=.7+.1*hash(seed,k);hits.push([t,.62*.68**k*(1+.5*hash(k,seed))])}
  for(let [t0,a] of hits){
   let from=Math.floor(t0*R),shift=1+.02*(hash(t0,seed)-.5),dull=0,soft=0
   TONES.forEach((f,i)=>{ // each tone is a decaying sine, worked out from its last two values
    let w=turn*f*(.94+.12*hash(seed,i))*shift,r=Math.exp(-(2.6+i*1.5)/R),k=2*r*Math.cos(w),q=r*r,x1=0,x2=-Math.sin(w)/r,g=.26*a*Math.exp(-Math.abs(i-3)*.2)
    for(let j=from;j<n;j++){d[j]+=g*x1;let x=k*x1-q*x2;x2=x1;x1=x}})
   for(let j=from,end=Math.min(n,from+R*.25);j<end;j++){let s=(j-from)/R;dull+=.09*(Math.random()*2-1-dull);soft+=.09*(dull-soft);d[j]+=a*(5*soft*Math.exp(-s*55)+.7*Math.sin(2*Math.PI*56*s)*Math.exp(-s*18))}}
  let top=0;for(let v of d)top=Math.max(top,Math.abs(v));for(let i=0;i<n;i++)d[i]=Math.tanh(d[i]/top*1.7)*.95*Math.min(1,(n-i)/9000);return b}
 function clatter(loud,rate=1){
  let c=motorCtx;if(!c||muted||c.state!=='running')return
  takes_??=[1,2,3].map(s=>make(c,s))
  if(!out){out=c.createDynamicsCompressor();out.threshold.value=-10;out.ratio.value=10;out.attack.value=.002;out.release.value=.2;out.connect(CITY.mix('hit'))} // the wheels follow each other faster than a plate stops ringing
  let s=c.createBufferSource(),g=c.createGain();s.buffer=takes_[Math.floor(Math.random()*3)];s.playbackRate.value=rate*(.93+.14*Math.random());g.gain.value=loud*.75;s.connect(g).connect(out);s.start();CITY.plates.heard++}
 const over=(key,x,z,pace,foot)=>{ // true when this wheel or foot has just come onto the plates
  let [u,v]=back(x,z),on=Math.abs(u-GUTTER.u)<GUTTER.wide/2+pace*.02&&v>GUTTER.v[0]&&v<GUTTER.v[1],was=last.get(key);last.set(key,[u,on])
  if(!was||Math.abs(was[0]-u)>4)return false
  return !was[1]&&(on||v>GUTTER.v[0]&&v<GUTTER.v[1]&&(was[0]-GUTTER.u)*(u-GUTTER.u)<0)}
 CITY.plates={heard:0,step(){
  if(paused||launching)return
  if(!walk){let s=Math.sin(heading_()),c=Math.cos(heading_());if(Math.abs(back(pos.x,pos.z)[0]-GUTTER.u)>12)return last.clear()
   for(let f of ours.axles)for(let a of [-ours.track,ours.track])if(over(f+','+a,pos.x-s*f+c*a,pos.z-c*f-s*a,measured)&&measured>.4&&performance.now()>next){next=performance.now()+45;clatter(Math.min(1,.45+measured*.07),1.05-Math.min(.15,measured*.01))}}
  else if(onfoot.hero.y<.3&&over('foot',person.x,person.z,0))clatter(Math.min(.3,.08+Math.hypot(vx,vz)*.03),1.12)}}
 const heading_=()=>travel
}
const CARS=[[8.4,-2.5],[13.6,-2.5],[31.5,-2.5],[52.5,-2.6],[59,-2.6],[74.6,-2.6],[80.6,-2.6],[86,-2.6],[106.5,-2.4],[97,-11.1],...[22.2,24.7,29.7,32.2,37.2].map(u=>[u,-14.5,1]),[44.5,-14,0],[70.9,14.4,1],[80.9,14.2,1],[75.3,28.6,1],[80.2,28.6,1],[68.8,34,1],[84.9,33,1],[25,19.5,1],[89.3,-41,2]]

// ---------------------------------------------------------------- ground
// Convex pieces laid one over the other: [surface as in GROUND, corners]. 0 is tar, 2 red brick, 4 worn tar and concrete, 8 dry grass.
const LAID=[[0,[[-31.6,-10.4],[-24.5,-9.9],[-17,-9.4],[-17,-1.6],[-19.6,.6],[-22.5,3],[-25.6,4.2]]],[0,[[-22,-14],[152,-14],[152,.8],[-19.5,.8]]],[8,[[39.1,-17.3],[84.2,-13.2],[75.6,-60],[46,-60]]],[8,[[2.5,-34],[46,-34],[46,-60],[-8,-60]]],[0,[[-.8,-27],[5.4,-27],[10,-15.6],[10,-9.7],[3.4,-9.7]]],[4,[[4,0],[103,0],[103,37],[15,40.5]]],[4,[[103,0],[152,0],[152,40],[103,40]]],
 [0,[[146.5,-60],[154,-12],[143,-12],[133,-60]]],[0,[[134,-116],[147,-60],[133,-60],[120,-116]]],
 [8,[[55,-17.4],[83.4,-17.4],[84.4,-11.4],[56,-11.4]]],[8,[[125,-9.4],[144.6,-9.4],[136.5,-50],[118.5,-50]]],
 [0,[[10,-17.1],[55,-17.1],[55,-9.6],[10,-9.6]]],
 [0,[[-27.8,-9.8],[-20,-9.7],[-17,-1.5],[-24,3.5]]],[0,[[-21,-9.7],[88,-9.7],[88,-1.5],[-19,-1.5]]],[0,[[87.9,-9.7],[95.5,-9.4],[98,-7.8],[98,-1.5],[87.9,-1.5]]],[0,[[97.9,-7.8],[146.6,-7.8],[146.6,-1.5],[97.9,-1.5]]],
 [0,[[86.3,-14.3],[92.3,-14.3],[95.5,-9.4],[83.6,-9.6]]],[0,[[146.5,-8.2],[154,-10],[153.2,-3.5],[150.6,-1.5],[146.5,-1.5]]],[0,[[138.9,-60],[143.8,-60],[155.2,-12.2],[153.6,-8],[147.8,-9],[147.6,-12.2]].map(([u,v],i)=>i===0?[137.1,-60]:i===1?[144.3,-60]:[u,v])],[0,[[123.6,-115],[130.8,-115],[144.3,-60],[137.1,-60]]],
 [2,[[-9.2,-12.7],[3.4,-12.7],[3.6,-9.6],[-9.2,-9.6]]],[2,[[-14,-9.75],[3.6,-9.75],[1.9,-8.2],[-12,-8.2]]],
 [4,[[149.4,.4],[158.6,4.2],[171.5,9.4],[176.2,44],[150,46]]],[0,[[148.6,-7.4],[156.6,-7.6],[158.6,4.2],[149.4,.4]]]]
// what the tables put here is cleared inside this outline
const CLEAR=[[-26,-13],[-19.8,4.8],[-4.3,42.4],[24,50],[101,48.5],[152,42],[157,-8],[146,-60],[131.5,-116],[122.5,-116],[134,-60],[125,-50],[119,-66],[87,-60],[84,-22],[76,-58],[60,-50],[4,-37],[0,-64],[-22,-58]]
CITY.carve=(ground,box,laid)=>{ // cuts each piece out of every surface and lays it in its own, or leaves a hole where that is null. The pieces are convex, and later ones lie on top
 let cut=(p,[a,b],[c,d],keep)=>{let out=[],o=p[p.length-1],m=((c-a)*(o[1]-b)-(d-b)*(o[0]-a))*keep;for(let q of p){let n=((c-a)*(q[1]-b)-(d-b)*(q[0]-a))*keep;if(m*n<0){let k=m/(m-n);out.push([o[0]+(q[0]-o[0])*k,o[1]+(q[1]-o[1])*k])}if(n>=0)out.push(q);o=q;m=n}return out}
 let size=p=>{let s=0,o=p[p.length-1];for(let q of p){s+=o[0]*q[1]-q[0]*o[1];o=q}return s/2},some=p=>p.length>2&&Math.abs(size(p))>1e-4
 let edges=[[box[0],box[1]],[box[2],box[1]],[box[2],box[3]],[box[0],box[3]]],shapes=[],cells=new Map,CELL=30,whole=[1e9,-1e9,1e9,-1e9]
 let round=p=>{let r=[1e9,-1e9,1e9,-1e9];for(let [x,z] of p){if(x<r[0])r[0]=x;if(x>r[1])r[1]=x;if(z<r[2])r[2]=z;if(z>r[3])r[3]=z}return r},apart=(a,b)=>a[0]>=b[1]||a[1]<=b[0]||a[2]>=b[3]||a[3]<=b[2]
 let each=(r,fn)=>{for(let x=Math.floor(r[0]/CELL);x<=Math.floor(r[1]/CELL);x++)for(let z=Math.floor(r[2]/CELL);z<=Math.floor(r[3]/CELL);z++)fn(x*4096+z)}
 for(let [layer,corners] of laid){
  let p=[...corners];if(size(p)<0)p.reverse()
  for(let i=0;i<4&&p.length>2;i++)p=cut(p,edges[i],edges[(i+1)%4],1)
  if(p.length<3||size(p)<.01)continue
  let r=round(p),n=shapes.push([layer,p,r])-1;whole=[Math.min(whole[0],r[0]),Math.max(whole[1],r[1]),Math.min(whole[2],r[2]),Math.max(whole[3],r[3])]
  each(r,k=>cells.has(k)?cells.get(k).push(n):cells.set(k,[n]))}
 // what the shapes from number `from` on leave of a convex shape, or nothing at all if none of them is over it
 let left=(p,r,from)=>{
  let over=new Set;each(r,k=>{for(let n of cells.get(k)||[])if(n>=from&&!apart(r,shapes[n][2]))over.add(n)});if(!over.size)return
  let parts=[p],hit=false
  for(let n of [...over].sort((a,b)=>a-b)){let [,q,s]=shapes[n],next=[]
   for(let t of parts){if(apart(round(t),s)){next.push(t);continue}
    let rest=t,off=[];for(let i=0;i<q.length&&rest.length>2;i++){let a=q[i],b=q[(i+1)%q.length],o=cut(rest,a,b,-1);if(some(o))off.push(o);rest=cut(rest,a,b,1)}
    if(some(rest)){hit=true;next.push(...off)}else next.push(t)}
   parts=next}
  return hit?parts:undefined}
 let made=ground.map(([v,index],k)=>{
  let points=v,out=[],add=p=>{if(points===v)points=[...v];let n=points.length/2;for(let q of p)points.push(q[0]*10,q[1]*10);for(let i=2;i<p.length;i++)out.push(n,n+i-1,n+i)}
  for(let i=0;i<index.length;i+=3){
   let t=[index[i],index[i+1],index[i+2]],p=t.map(n=>[v[2*n]/10,v[2*n+1]/10]),r=round(p),parts=apart(r,whole)?undefined:left(p,r,0)
   if(parts)parts.forEach(add);else out.push(...t)}
  shapes.forEach(([layer,p,r],n)=>{if(layer===k)(left(p,r,n+1)||[p]).forEach(add)})
  return points===v&&out.length===index.length?null:[points,out]})
 made.forEach((m,k)=>{if(m)ground[k]=m})}

// For city/warehouse.js, which plays in this building in a scene of its own. cut: the openings it needs, see above
CITY.spencer={clear:CLEAR,laid:LAID,within,draw(cut,reach,hold){
 openings=cut;edges=hold;try{for(let [,,,draw] of HOMES)draw()}finally{openings=[];edges=null}
 for(let [u,v,,fn] of PARTS)if(reach(u,v))fn()}}

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!==AREA)return
 let box=[i*500,j*500,i*500+500,j*500+500],mine=(x,z)=>x>=box[0]&&x<box[2]&&z>=box[1]&&z<box[3],near=[[-70,-120],[-70,85],[160,-120],[160,85]].map(q=>at(...q))
 if(Math.max(...near.map(q=>q[0]))<box[0]||Math.min(...near.map(q=>q[0]))>box[2]||Math.max(...near.map(q=>q[1]))<box[1]||Math.min(...near.map(q=>q[1]))>box[3])return
 if(data.spencer)return;data.spencer=true // the square can be asked for again
 let middle=p=>{let u=p.map(q=>back(...q));return [(Math.min(...u.map(q=>q[0]))+Math.max(...u.map(q=>q[0])))/2,(Math.min(...u.map(q=>q[1]))+Math.max(...u.map(q=>q[1])))/2]}
 // a building goes when it stands on the site of one drawn here
 data.B=data.B.filter(b=>{let [u,v]=middle(b[2]);return !HOMES.some(([p])=>within(u,v,p)||p.every(([a,c])=>b[2].length&&within(a,c,b[2].map(q=>back(...q)))))&&!(within(u,v,CLEAR)&&u<101&&v>0)})
 for(let [p,floors,paint,draw] of HOMES){let q=p.map(c=>put(...c)),x=q.reduce((s,c)=>s+c[0],0)/q.length,z=q.reduce((s,c)=>s+c[1],0)/q.length;if(!mine(x,z))continue
  let b=[floors,Math.round(Math.abs(p.reduce((s,[a,c],i)=>s+a*p[(i+1)%p.length][1]-p[(i+1)%p.length][0]*c,0)/2)),q,'',999,'local'];b.paint=paint;b.draw=()=>draw();data.B.push(b)}
 // the street is wider here than on the map, which leaves its name plate and two poles out in the junction
 for(let [k,spot] of [['signals',[-23.8,4.7]],['signs',[-16.4,-.7]],['lamps',[-32.4,-14.5]]])for(let r of data[k]||[]){let [u,v]=back(r[0],r[1]);if(u>-30&&u<-22&&v>-9&&v<-1.5){let [x,z]=put(...spot);r[0]=x;r[1]=z;r.kept=true}}
 let outside=r=>!within(...back(r[0],r[1]),CLEAR)
 for(let k of ['lamps','cars','trees','walls','things','marks','signs'])data[k]=(data[k]||[]).filter(r=>k==='signs'&&r[3]!=='Spencer Road'&&r[3]!=='Penryn Street'||r.kept||outside(r))
 let runs=[];for(let c of data.curbs){let run=[];for(let q of c.flatMap((q,i)=>{if(!i)return [q];let a=c[i-1],n=Math.ceil(Math.hypot(q[0]-a[0],q[1]-a[1])/2);return near_(a,q)?Array.from({length:n},(_,k)=>mix(a,q,(k+1)/n)):[q]})){let [u,v]=back(...q);if(within(u,v,CLEAR)||u>-34&&u<-17&&v>-10.6&&v<4.4||u>-24&&u<-17&&v>-13&&v<5){if(run.length>1)runs.push(run);run=[]}else run.push(q)}if(run.length>1)runs.push(run)}
 data.curbs=runs
 for(let [u,v,turn] of CARS){let q=put(u,v);if(mine(...q))data.cars.push([...q,turn===1?ACROSS+(hash(u,v)<.7?0:Math.PI):turn===2?heading(-.18,-1):ALONG])}
 for(let [u,v,h,w] of GROWN){let q=at(u,v);if(mine(...q))(data.woods??=[]).push([...q,0,h,w])} // how they look from further off
 {let q=put(165.6,-3.4);if(mine(...q))data.trees.push([...q,1,6.2])} // the palm behind the gatehouse
 data.local=PARTS.map(([u,v,r,fn])=>[...at(u,v),r,fn]).filter(r=>mine(r[0],r[1]))
 CITY.carve(data.ground,box,LAID.map(([layer,p])=>[layer,p.map(q=>at(...q))]))})
function near_(a,b){let [u,v]=back(...a),[w,q]=back(...b);return Math.max(u,w)>-40&&Math.min(u,w)<170&&Math.max(v,q)>-130&&Math.min(v,q)<60}
}
