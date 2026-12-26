// Victoria Wharf, the shopping centre of the V&A Waterfront, modelled by hand from the outside.
// Walls and roofs were traced from satellite pictures and measured against Street View of August 2025: rows of white
// gabled sheds, long galleries under a glass lantern, arched ends, and a timber walkway upstairs along the square and the quay, seen on aerial and street pictures of 2016 to 2025.
// Loaded after city/waterfront.js. It replaces the plain outline of the map when that square arrives, so the tables
// can be made again by tools/city.py without losing it. None of the pictures are in the game.
//
// Three grids are used, because the building bends twice. A place is [a, b] in metres: a runs along the front, b into
// the building. BREAKWATER starts at the main entrance, CINEMA at the west corner, EAST at the corner of the hotel.
(()=>{
const grid=(x,z,ux,uz)=>({ux,uz,at:(a,b)=>[x+a*ux-b*uz,z+a*uz+b*ux],back:(X,Z)=>[(X-x)*ux+(Z-z)*uz,(Z-z)*ux-(X-x)*uz]})
const turned=f=>({ux:-f.uz,uz:f.ux,at:(a,b)=>f.at(-b,a)}) // the same grid with a pointing into the building
const BREAKWATER=grid(3175,-1407.1,.807,-.5906),CINEMA=grid(3142.1,-1336.4,.964,-.2659),EAST=grid(3377.4,-1460.7,.989,.1479)
const NAME='Victoria Wharf Shopping Centre',DECK=5.1,TOP=9.3,EAVE=9.45,RIDGE=13.8
const WHITE=0xf3f3ef,TAUPE=0xa39d91,ROOF=0xa3c4b4,SHEET=0x8f989d,PALE=0xd9dcd8,WOOD=0x94694a,STEEL=0xeef0ee,FLAT=0xb4b5b0

// Ways in, for city/mall.js: x, z, width, the way the door faces, name
const door=(f,a,b,w,side,name)=>[...f.at(a,b),w,-f.uz*side,f.ux*side,name]
CITY.wharfDoors=[door(BREAKWATER,0,0,9,-1,'Breakwater Boulevard'),door(BREAKWATER,1.6,141.7,9,1,'Amphitheatre'),door(EAST,-15.3,128.6,7,1,'Quay 5'),door(BREAKWATER,205.3,6.8,7,-1,'Table Bay'),door(CINEMA,52.3,111,4.2,1,'Food court')]

// Upstairs a timber walkway runs along the whole front on the square and the quay, from the cinemas to the hotel, and is
// 4 to 6 m deep all the way. OUTLINE is the corner by the tree on the square, where it is roofed over and stands out
// over the shops, up to its round end. INNER are the shopfronts behind the walkway, corner by corner.
const at=(f,...list)=>list.map(q=>f.at(...q))
const CORNER=[[3250.9,-1254.5],[3257.3,-1284.2]],BULB=[3255.2,-1260.2,5.7]
const OUTLINE=[[3250.3,-1254.4],...Array.from({length:10},(_,i)=>{let u=(100-i*13.8)*Math.PI/180;return [BULB[0]+BULB[2]*Math.cos(u),BULB[1]+BULB[2]*Math.sin(u)]}),[3255.7,-1262.1],[3250.2,-1279.6],[3256.3,-1283.6]]
const UNDER=at(CINEMA,[83.1,107.9],[86,105],[86,82])
const INNER=[...at(CINEMA,[2.3,104.5],[55.2,104.5],[55.2,102],[83.6,102],[83.6,79]),
 ...at(BREAKWATER,[-9.6,135.7],[14.5,135.7],[14.5,141],[28.8,141],[28.8,146.9],[43,146.9],[43,154.8],[58,154.8],[58,156.2],[81.4,156.5]),
 ...at(EAST,[-24.4,128.4],[-24.4,122.7],[-7,122.7],[-7,121.7],[-.5,121.7],[-.5,113.2],[9.5,113.2],[9.5,104.7],[19.5,104.7],[19.5,96],[34.2,96])]
const WALK=[[3173,-1233.6],[3396.2,-1354.9],[3399.6,-1376.9]] // the corners of the outline where it begins and ends, and the one after
const ENTRANCE=[BREAKWATER,[[9.7,-.4],[-9.6,.4]],4.2] // over the main entrance, a short one

// Sheds, ridge along b: [grid, a0, a1, b0, b1, look at b0, look at b1, rooflights]. Looks: 1 gable with a round window, 2 open truss over a terrace
const SHEDS=[]
for(let [a,c] of [[-65,-48.5],[-48.5,-32.5],[-32.5,-17.2]])SHEDS.push([BREAKWATER,a,c,a<-60?8.3:a<-40?7.5:6.6,35,1,0])
for(let [a,c] of [[13.6,29.3],[29.3,45]])SHEDS.push([BREAKWATER,a,c,a<20?3.5:2.7,27,1,0])
for(let i=0;i<9;i++)SHEDS.push([BREAKWATER,54.3+i*16.05,54.3+(i+1)*16.05,10.6,27,1,0])
for(let [a,c] of [[212,227],[227,242],[242,256.5]])SHEDS.push([BREAKWATER,a,c,10.8,a<240?31:26,1,0])
for(let [a,c] of [[12,27],[27,42],[42,57],[57,70]])SHEDS.push([BREAKWATER,a,c,47,87,0,0,1])
for(let [a,c] of [[86,100],[100,115],[115,131],[131,146]])SHEDS.push([BREAKWATER,a,c,45,88,0,0,1])
for(let [a,c,b] of [[10.4,24.3,146.9],[24.3,38.5,152.8],[38.5,53.5,160.8],[53.5,68.8,162]])SHEDS.push([BREAKWATER,a,c,99,b,0,2,1])
for(let [a,c,b] of [[-6.2,4.1,127.6],[4.1,14.1,119.1],[14.1,24,110.7],[24,34.2,102]])SHEDS.push([EAST,a,c,74,b,0,2,1])
for(let [a,c] of [[-43,-33.5],[-33.5,-24]])SHEDS.push([EAST,a,c,-14,22,0,0,1])
for(let [a,c] of [[54.8,69.2],[69.2,83.6]])SHEDS.push([CINEMA,a,c,67,108,0,2])
SHEDS.push([CINEMA,34,49,71,110.6,0,2])

let Y=0 // floor level of the mall
const at3=(f,a,b,y)=>{let [x,z]=f.at(a,b);return [x,Y+y,z]}
// a flat piece in any position: its corners in order, and a rough direction that it faces
function face(kind,p,out,colour,type=8,win=NOWIN,seed=.3,size){
 let [A,B,D]=[p[0],p[1],p.at(-1)],u=[0,1,2].map(i=>B[i]-A[i]),v=[0,1,2].map(i=>D[i]-A[i]),n=unit(cross(u,v)),k=n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0
 if(k){p=[...p].reverse();n=n.map(t=>-t)}
 let lu=hypot(...u),U=u.map(t=>t/lu),V=unit(cross(cross(U,v),U)),uv=(k?p.slice().reverse():p).map(q=>{let d=[0,1,2].map(i=>q[i]-A[i]);return [d[0]*U[0]+d[1]*U[1]+d[2]*U[2],d[0]*V[0]+d[1]*V[1]+d[2]*V[2]]})
 let w=size?.[0]??Math.max(...uv.map(q=>q[0])),h=size?.[1]??Math.max(...uv.map(q=>q[1]));uv=uv.map(q=>[...q,w,h]);if(k)uv.reverse()
 quad(store(kind,p[0][0],p[0][2]),p,n,C3(colour),uv,win,[type,seed,0,0])}
const glazed=(kind,p,out,nx,ny,colour=WHITE,bar=.045)=>{paneOf(p,out);face(kind,p,out,colour,19,[nx,ny,bar,.25])}
const ahead=(f,s)=>[-f.uz*s,0,f.ux*s],aside=(f,s)=>[f.ux*s,0,f.uz*s]
// a square bar between two points
function beam(kind,p,q,w,colour=WHITE){
 let d=unit(p.map((v,i)=>q[i]-v)),s=unit(cross(d,Math.abs(d[1])>.95?[1,0,0]:[0,1,0])),t=cross(s,d),o=(e,i,j)=>e.map((v,k)=>v+(s[k]*i+t[k]*j)*w/2)
 for(let [i,j,k,l] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])face(kind,[o(p,i,j),o(q,i,j),o(q,k,l),o(p,k,l)],s.map((v,m)=>v*(i+k)+t[m]*(j+l)),colour)
 if(w>=.18)for(let [e,k] of [[p,-1],[q,1]])face(kind,[o(e,-1,-1),o(e,1,-1),o(e,1,1),o(e,-1,1)],d.map(v=>v*k),colour)} // thick ones are closed at their ends
function column(f,a,b,y0,y1,r){for(let i=0;i<10;i++){let u=i*PI/5,v=u+PI/5,m=(u+v)/2;face('trim',[at3(f,a+r*cos(u),b+r*sin(u),y0),at3(f,a+r*cos(v),b+r*sin(v),y0),at3(f,a+r*cos(v),b+r*sin(v),y1),at3(f,a+r*cos(u),b+r*sin(u),y1)],[f.ux*cos(m)-f.uz*sin(m),0,f.uz*cos(m)+f.ux*sin(m)],WHITE)}}
const boxAt=(kind,f,a,b,y,w,h,d,colour,type=8)=>{let [x,z]=f.at(a,b);block(store(kind,x,z),x,z,Y+y,h,w,d,-f.uz,f.ux,C3(colour),type,.3)}
const railing=(f,a0,b0,a1,b1,y)=>{let p=f.at(a0,b0),q=f.at(a1,b1),l=hypot(q[0]-p[0],q[1]-p[1]);panel(store('rail',...p),(p[0]+q[0])/2,(p[1]+q[1])/2,Y+y,Y+y+1.1,l,(q[1]-p[1])/l,-(q[0]-p[0])/l,C3(WHITE),NOWIN,[17,.3,0,0],1.1)}

// a railing between two points of the floor, level or sloping: rails that run along, posts and a handrail
function rails(p,q){
 let l=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);if(l<.15)return
 let w=hypot(q[0]-p[0],q[2]-p[2]),n=[(q[2]-p[2])/w,0,-(q[0]-p[0])/w],up=(c,h)=>[c[0],c[1]+h,c[2]],h=.96
 quad(store('rail',p[0],p[2]),[up(p,.1),up(q,.1),up(q,h),up(p,h)],n,C3(WHITE),[[.05,0,9,l],[.05,l,9,l],[.65,l,9,l],[.65,0,9,l]],NOWIN,[17,.3,0,0])
 beam('trim',up(p,1.02),up(q,1.02),.08);let k=Math.max(1,Math.round(l/1.7));for(let i=0;i<=k;i++){let c=p.map((v,j)=>v+(q[j]-v)*i/k);beam('trim',up(c,0),up(c,1),.06)}}
const flatRail=(p,q)=>rails([p[0],Y+DECK,p[1]],[q[0],Y+DECK,q[1]])
// a level surface of any outline, facing up or down, its boards or sheets running one way all over
function level(poly,y,up,colour,type=8,f=BREAKWATER){
 for(let t of T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(...p)),[])){let c=t.map(i=>poly[i]),turn=(c[1][0]-c[0][0])*(c[2][1]-c[0][1])-(c[1][1]-c[0][1])*(c[2][0]-c[0][0]);if(turn>0===up>0)c.reverse()
  quad(store('shell',...c[0]),c.map(p=>[p[0],Y+y,p[1]]),[0,up,0],C3(colour),c.map(p=>{let [a,b]=f.back(...p);return [b+500,a+500,1e3,1e3]}),NOWIN,[type,.3,0,0])}}
// a stair in two flights side by side with a round landing where it turns. o is on the edge of the walkway, between the
// flights, d points away from the building; hand is the side of the upper flight. A short bridge as long as gap leaves
// room at the foot of the lower one.
function stair(o,d,hand,gap,w=1.75){
 let n=15,run=.3,far=n*run,M=DECK/2,rise=M/n,e=[-d[1]*hand,d[0]*hand],P=(s,t,y)=>[o[0]+d[0]*(s+gap)+e[0]*t,Y+y,o[1]+d[1]*(s+gap)+e[1]*t],out=[d[0],0,d[1]],back=[-d[0],0,-d[1]],side=k=>[e[0]*k,0,e[1]*k],foot=-Y-.05
 for(let i=0;i<n;i++){let s=i*run,q=s+run,y=DECK-rise*(i+1),z=rise*(i+1)
  if(i<n-1){face('shell',[P(s,.05,y),P(q,.05,y),P(q,w,y),P(s,w,y)],[0,1,0],WOOD);face('shell',[P(s,-.05,z),P(q,-.05,z),P(q,-w,z),P(s,-w,z)],[0,1,0],WOOD)}
  else{face('shell',[P(s,.05,M),P(q,.05,M),P(q,w,M),P(s,w,M)],[0,1,0],WOOD);face('shell',[P(s,-.05,M),P(q,-.05,M),P(q,-w,M),P(s,-w,M)],[0,1,0],WOOD)}
  face('shell',[P(s,.05,y),P(s,w,y),P(s,w,y+rise),P(s,.05,y+rise)],out,PALE);face('shell',[P(s,-.05,i?z-rise:foot),P(s,-w,i?z-rise:foot),P(s,-w,z),P(s,-.05,z)],back,PALE)
  // the sides of the steps; the lower flight is closed down to the ground
  for(let [t,k] of [[.05,-1],[w,1]])face('shell',[P(s,t,y-.34),P(q,t,y-.34-(i<n-1?rise:0)),P(q,t,y),P(s,t,y)],side(k),WHITE)
  for(let [t,k] of [[-.05,1],[-w,-1]])face('shell',[P(s,t,foot),P(q,t,foot),P(q,t,z),P(s,t,z)],side(k),WHITE)
  face('shell',[P(s,.05,y-.34),P(q,.05,y-.34-(i<n-1?rise:0)),P(q,w,y-.34-(i<n-1?rise:0)),P(s,w,y-.34)],[-d[0]*.3,-1,-d[1]*.3],PALE)}
 {let B=(y)=>[P(-gap,.05,y),P(0,.05,y),P(0,w,y),P(-gap,w,y)];face('shell',B(DECK),[0,1,0],WOOD);face('shell',B(DECK-.34),[0,-1,0],PALE);for(let [t,k] of [[.05,-1],[w,1]]){face('shell',[P(-gap,t,DECK-.34),P(0,t,DECK-.34),P(0,t,DECK),P(-gap,t,DECK)],side(k),WHITE);if(gap>1)rails(P(-gap,t-k*.06,DECK),P(0,t-k*.06,DECK))}}
 let m=10,A=(i,y,r=w)=>{let u=-PI/2+PI*i/m;return P(far+r*cos(u),r*sin(u),y)}
 for(let i=0;i<m;i++){let u=-PI/2+PI*(i+.5)/m,o_=[d[0]*cos(u)+e[0]*sin(u),0,d[1]*cos(u)+e[1]*sin(u)]
  face('shell',[A(i,M),A(i+1,M),P(far,0,M)],[0,1,0],WOOD);face('shell',[A(i,M-.34),A(i+1,M-.34),P(far,0,M-.34)],[0,-1,0],PALE);face('shell',[A(i,M-.34),A(i+1,M-.34),A(i+1,M),A(i,M)],o_,WHITE);rails(A(i,M,w-.06),A(i+1,M,w-.06))}
 face('shell',[P(far,-w,foot),P(far,-.05,foot),P(far,-.05,M),P(far,-w,M)],out,WHITE);face('shell',[P(far,0,M-.34),P(far,w,M-.34),P(far,w,M),P(far,0,M)],back,WHITE)
 for(let t of [.1,w-.06])rails(P(0,t,DECK),P(far,t,M));for(let t of [-.1,.06-w])rails(P(.15,t,0),P(far,t,M))
 let [cx,,cz]=P(far+.6,.6,0),g=grid(cx,cz,1,0);column(g,0,0,-.3,M-.3,.2)
 // cars stop at it
 let line=(s0,t0,s1,t1,r)=>{let [x,,z]=P(s0,t0,0),[u,,v]=P(s1,t1,0);furniture.push([x,z,u,v,r,false])}
 line(.6,-w/2,far-w/2,-w/2,w/2);line(.1,-w,.1,-.1,.1);line(far,-w,far,-.1,.1);line(far+.6,.6,far+.6,.6,.35)}
// a trellis over tables: posts along its outer side and rafters across
function trellis(f,a0,a1,b0,b1,y,from=-.3){
 for(let b of [b0+.15,b1-.2])beam('trim',at3(f,a0,b,y),at3(f,a1,b,y),.2)
 let n=Math.round((a1-a0)/1.3);for(let i=0;i<=n;i++){let a=a0+.1+(a1-a0-.2)*i/n;beam('trim',at3(f,a,b0,y+.17),at3(f,a,b1+.35,y+.17),.12)}
 let k=Math.round((a1-a0)/4.8);for(let i=0;i<=k;i++){let a=a0+.15+(a1-a0-.3)*i/k;boxAt('trim',f,a,b1-.2,from,.16,y-from-.1,.16,0x6e4a33);if(from<1){let [x,z]=f.at(a,b1-.2);furniture.push([x,z,x,z,.12,false])}}}
function lettered(words,x,y,z,turn,w){let tx=new T.CanvasTexture(lettering(words));tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8
 let o=new T.Mesh(new T.PlaneGeometry(w,w/2),new T.MeshStandardMaterial({map:tx,transparent:true,alphaTest:.3,roughness:.6}));o.position.set(x,Y+y,z);o.rotation.y=turn;plaques.add(o)}

// a flat-arched window with a white surround, on a wall whose middle point and facing are given
function archWindow(x,z,y,w,h,nx,nz){
 let P=(u,v,o)=>[x+u*nz+o*nx,Y+y+v,z-u*nx+o*nz],n=6,rise=w*.16,ring=(g,o)=>{let p=[P(-w/2-g,-g,o),P(w/2+g,-g,o)];for(let i=0;i<=n;i++){let t=1-2*i/n;p.push(P(t*(w/2+g),h-rise+g+rise*(1-t*t),o))}return p}
 face('trim',ring(.24,.07),[nx,0,nz],WHITE);glazed('trim',ring(0,.1),[nx,0,nz],4,3)}
function roundWindow(f,a,b,y,r,side){
 let ring=(q,o)=>Array.from({length:18},(_,i)=>at3(f,a+q*cos(i*PI/9),b+o*side,y+q*sin(i*PI/9)))
 face('trim',ring(r*1.4,.1),ahead(f,side),WHITE);face('trim',ring(r,.14),ahead(f,side),0xc9cbc7)}

// ---------------------------------------------------------------- a shed: two slopes, a vent along the ridge and its ends
function shed(f,a0,a1,b0,b1,look0,look1,lights,eave=EAVE,ridge=RIDGE,tone=ROOF){
 let m=(a0+a1)/2,w=(a1-a0)/2,o0=b0-(look0?.35:0),o1=b1+(look1?.35:0),at=(t,b,lift=0)=>at3(f,m+t*w,b,ridge-Math.abs(t)*(ridge-eave)+lift)
 for(let s of [-1,1]){let up=[f.ux*s*.5,1,f.uz*s*.5]
  face('shell',[at(s,o0),at(s,o1),at(0,o1),at(0,o0)],up,tone,21)
  if(eave>TOP)face('shell',[at3(f,m+s*w,b0,TOP-.6),at3(f,m+s*w,b1-(look1===2?5.75:0),TOP-.6),at3(f,m+s*w,b1-(look1===2?5.75:0),eave),at3(f,m+s*w,b0,eave)],aside(f,s),WHITE)
  // a strip of rooflights on the side away from the sun
  if(lights&&s>0){let e=b0+3,g=b1-(look1===2?9:3),k=Math.round((g-e)/1.6);glazed('trim',[at(.3,e,.1),at(.3,g,.1),at(.62,g,.1),at(.62,e,.1)],up,k,3,0x8d9494,.05)}}
 // the raised vent on the ridge
 for(let [b,o,look] of [[b0,o0,look0],[b1,o1,look1]])if(look===1)for(let s of [-1,1])face('shell',[at(s,b,-.03),at(s,o,-.03),at(0,o,-.03),at(0,b,-.03)],[-f.ux*s*.5,-1,-f.uz*s*.5],WHITE)
 let v0=b0+(b1-b0)*.2,v1=b1-(b1-b0)*.12,h=1.15,q=1.25
 for(let s of [-1,1]){face('shell',[at3(f,m+s*q,v0,ridge-.75),at3(f,m+s*q,v1,ridge-.75),at3(f,m+s*q,v1,ridge+.35),at3(f,m+s*q,v0,ridge+.35)],aside(f,s),0xdfe1de)
  face('shell',[at3(f,m+s*(q+.25),v0-.2,ridge+.3),at3(f,m+s*(q+.25),v1+.2,ridge+.3),at3(f,m,v1+.2,ridge+h),at3(f,m,v0-.2,ridge+h)],[f.ux*s*.4,1,f.uz*s*.4],tone)
  face('shell',[at3(f,m+s*(q+.25),v0-.2,ridge+.27),at3(f,m+s*(q+.25),v1+.2,ridge+.27),at3(f,m,v1+.2,ridge+h-.03),at3(f,m,v0-.2,ridge+h-.03)],[-f.ux*s*.4,-1,-f.uz*s*.4],0xdfe1de)}
 for(let [b,s] of [[v0,-1],[v1,1]])face('shell',[at3(f,m-q,b,ridge-.75),at3(f,m+q,b,ridge-.75),at3(f,m+q,b,ridge+.35),at3(f,m,b,ridge+h),at3(f,m-q,b,ridge+.35)],ahead(f,s),0xe8eae7)
 for(let [b,s,look] of [[b0,-1,look0],[b1,1,look1]]){
  let wall=b-(look===2?5.75*s:0),tri=[at3(f,a0,wall,TOP-.5),at3(f,a1,wall,TOP-.5),at3(f,a1,wall,eave),at3(f,m,wall,ridge),at3(f,a0,wall,eave)]
  if(look===2)glazed('shell',tri,ahead(f,s),8,3);else face('shell',tri,ahead(f,s),look?TAUPE:0xe6e7e3)
  if(!look)continue
  // white edge of the gable
  for(let t of [-1,1]){let c=[at3(f,m+t*w,b+.16*s,eave-.55),at3(f,m,b+.16*s,ridge-.62),at3(f,m,b+.16*s,ridge+.12),at3(f,m+t*w,b+.16*s,eave+.12)];face('trim',c,ahead(f,s),WHITE);if(look===2)face('trim',c.map(p=>[p[0]+f.uz*s*.05,p[1],p[2]-f.ux*s*.05]),ahead(f,-s),WHITE)}
  if(look===1){eaves(f,a0,a1,Math.min(b,b-1.4*s),Math.max(b,b-1.4*s),TOP-.5) // the wall below does not always reach out as far as the gable
   roundWindow(f,m,b,eave+(ridge-eave)*.42,.85,s);boxAt('trim',f,m,b+.1*s,eave-.7,w*2,.75,.4,WHITE)}
  else{ // round columns and an open truss of white timber
   for(let t of [-1,0,1])column(f,m+t*(w-.55),b-.6*s,DECK,eave-.2,t?.42:.3)
   beam('trim',at3(f,a0,b-.3*s,eave-.2),at3(f,a1,b-.3*s,eave-.2),.42);beam('trim',at3(f,m,b-.3*s,eave),at3(f,m,b-.3*s,ridge-.3),.22)
   for(let t of [-1,1]){beam('trim',at3(f,m,b-.3*s,eave),at3(f,m+t*w*.5,b-.3*s,(eave+ridge)/2-.2),.2);beam('trim',at3(f,m+t*w*.5,b-.3*s,eave),at3(f,m+t*w*.5,b-.3*s,(eave+ridge)/2-.2),.2)
    face('trim',[at(t,b-6*s,-.12),at(t,o1,-.12),at(0,o1,-.12),at(0,b-6*s,-.12)],[0,-1,0],0xe9eae6)}}}}

// the flat underside of a roof that stands out over its wall
function eaves(f,a0,a1,b0,b1,y){face('shell',[at3(f,a0,b0,y),at3(f,a1,b0,y),at3(f,a1,b1,y),at3(f,a0,b1,y)],[0,-1,0],WHITE)}

// ---------------------------------------------------------------- a gallery: white slopes with a glass lantern along the ridge
// ends: which of its two ends stand open to the sky and get a gable, -1 for b0 and 1 for b1. The others run into an archEnd or a roof.
function gallery(f,a0,a1,b0,b1,eave,ridge,half,vents,ends=[]){
 let m=(a0+a1)/2,w=(a1-a0)/2,step=ridge-(ridge-eave)*half/w,n=Math.round((b1-b0)/1.5)
 for(let s of [-1,1]){let S=(a,b,y)=>at3(f,m+s*a,b,y),up=[f.ux*s*.5,1,f.uz*s*.5]
  face('shell',[S(w+.3,b0,eave-.12),S(w+.3,b1,eave-.12),S(half,b1,step),S(half,b0,step)],up,ROOF,21)
  eaves(f,m+s*w,m+s*(w+.3),b0,b1,eave-.14)
  face('shell',[S(w,b0,TOP-.6),S(w,b1,TOP-.6),S(w,b1,eave),S(w,b0,eave)],aside(f,s),TAUPE)
  glazed('shell',[S(half,b0,step),S(half,b1,step),S(half,b1,step+1),S(half,b0,step+1)],aside(f,s),n,1,0xcfd4d3,.06)
  glazed('shell',[S(half+.2,b0,step+1),S(half+.2,b1,step+1),S(0,b1,ridge+1.6),S(0,b0,ridge+1.6)],up,n,2,0xaab2b3,.06)
  // tall arched windows under the eaves, and small green vents on the slope
  for(let b=b0+7;b<b1-5;b+=5.6){let [x,z]=f.at(m+s*w,b);if(eave-TOP>3)archWindow(x,z,TOP+.6,3,eave-TOP-1.3,f.ux*s,f.uz*s)}
  if(vents)for(let b=b0+12;b<b1-6;b+=9.5){let t=.68,y=eave+(ridge-eave)*(1-t);boxAt('trim',f,m+s*w*t,b,y+.05,.75,.45,1.9,0x2c8a5e)}}
 for(let s of ends){let b=s<0?b0:b1,piece=(p,y,q,Y)=>face('shell',[at3(f,m-p,b,y),at3(f,m+p,b,y),at3(f,m+q,b,Y),at3(f,m-q,b,Y)],ahead(f,s),WHITE)
  piece(w,TOP-.6,w,eave);piece(w,eave,half,step);piece(half,step,half,step+1);piece(half+.2,step+1,.02,ridge+1.6)}
 beam('shell',at3(f,m,b0,ridge+1.65),at3(f,m,b1,ridge+1.65),.3)}
// the open arched end of a gallery: a white lattice arch in front of a wall of glass
function archEnd(f,a0,a1,b,s,eave,ridge,half,deep,words,open=0){ // open: people walk through its sides, up to this height
 let m=(a0+a1)/2,w=(a1-a0)/2,step=ridge-(ridge-eave)*half/w,inner=b-deep*s+(open?.12*s:0),shape=(o,k)=>[[-w,DECK],[w,DECK],[w,eave],[half,step],[half,step+1],[0,ridge+1.6],[-half,step+1],[-half,step],[-w,eave]].map(([a,y])=>at3(f,m+a*k,o,y))
 // the wall of glass, in upright strips so that its bars stay square
 let h=a=>{a=Math.abs(a);return a<half?step+1+(ridge+.6-step)*(1-a/half):ridge-(ridge-eave)*a/w}
 let cuts=[-w,-w*.75,-w*.5,-half,0,half,w*.5,w*.75,w];for(let i=1;i<cuts.length;i++){let [p,q]=[cuts[i-1],cuts[i]],e=(q-p)*1e-3;glazed('shell',[at3(f,m+p,inner,DECK),at3(f,m+q,inner,DECK),at3(f,m+q,inner,h(q-e)),at3(f,m+p,inner,h(p+e))],ahead(f,s),2,8)}
 // the roof carried out over the terrace, lined on the inside
 for(let t of [-1,1]){let S=(a,o,y)=>at3(f,m+t*a,o,y)
  face('trim',[S(w,inner,eave-.2),S(w,b,eave-.2),S(half,b,step-.1),S(half,inner,step-.1)],[0,-1,0],0xe4e6e2);let from=open||DECK;face('trim',[S(w-.02,inner,from),S(w-.02,b,from),S(w-.02,b,eave),S(w-.02,inner,eave)],aside(f,-t),WHITE)
  if(open){face('shell',[S(w+.02,inner,from),S(w+.02,b,from),S(w+.02,b,eave),S(w+.02,inner,eave)],aside(f,t),WHITE);beam('trim',S(w,inner,from),S(w,b,from),.3)}
  // piers, eaves and the raised ridge in outline
  boxAt('shell',f,m+t*(w-.35),b-.4*s,DECK-.2,1.5,eave-DECK+.3,1.3,WHITE);boxAt('trim',f,m+t*(w-.35),b-.4*s,eave,1.9,.35,1.7,WHITE)
  for(let [p,q] of [[[w,eave],[half,step]],[[half,step-.1],[half,step+1]],[[half,step+1],[0,ridge+1.6]]])beam('trim',S(p[0],b,p[1]),S(q[0],b,q[1]),.5)}
 let r=w-1.4,base=Math.min(eave-2.2,step-r-.1),R=(q,u,o=0)=>at3(f,m+q*cos(u),b-.1*s+o,base+q*sin(u)),n=18
 for(let i=0;i<n;i++){let u=PI*i/n,v=PI*(i+1)/n;for(let q of [r,r-1])beam('trim',R(q,u),R(q,v),.2);beam('trim',R(i%2?r:r-1,u),R(i%2?r-1:r,v),.12)}
 for(let t of [-1,1])beam('trim',at3(f,m+t*(r-.5),b-.1*s,DECK),at3(f,m+t*(r-.5),b-.1*s,base),.5)
 for(let i=1;i<7;i++)beam('trim',at3(f,m,inner+.4*s,base+1.5),at3(f,m+(r-1)*cos(PI*i/7),inner+.4*s,Math.min(base+(r-1)*sin(PI*i/7),h((r-1)*cos(PI*i/7))-.3)),.1)
 if(words){let [x,z]=f.at(m,inner+.55*s);lettered(words,x,base+2.2,z,Math.atan2(-f.uz*s,f.ux*s),6.4)}}
function lettering(words){let c=document.createElement('canvas');c.width=512;c.height=256;let g=c.getContext('2d');g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';g.font='600 82px Georgia';words.forEach((t,i)=>g.fillText(t,256,128+(i-(words.length-1)/2)*96,500));return c}

// the glass ridge carried on over the terrace in front of an arched end: both of its sides and its top, seen from below too
function lantern(f,m,b0,b1,half,step,tip,n){for(let s of [-1,1])for(let k of [1,-1]){let S=(a,b,y)=>at3(f,m+s*(a-(k<0?.04:0)),b,y-(k<0?.04:0))
 glazed('shell',[S(half,b0,step-.05),S(half,b1,step-.05),S(half,b1,step+1),S(half,b0,step+1)],aside(f,s*k),n,1,0xcfd4d3,.06)
 glazed('shell',[S(half+.2,b0,step+1),S(half+.2,b1,step+1),S(.02,b1,tip),S(.02,b0,tip)],[f.ux*s*.5*k,k,f.uz*s*.5*k],n,2,0xaab2b3,.06)}}

// a square glass pyramid on a white base
function pyramid(f,a,b,half,y0,y1,tip,spire){
 let c=[[-1,-1],[1,-1],[1,1],[-1,1]],P=(i,h,k=1)=>at3(f,a+c[i%4][0]*half*k,b+c[i%4][1]*half*k,h)
 for(let i=0;i<4;i++){let d=[c[i][0]+c[(i+1)%4][0],c[i][1]+c[(i+1)%4][1]],out=[f.ux*d[0]-f.uz*d[1],0,f.uz*d[0]+f.ux*d[1]],up=[out[0],1.5,out[2]]
  face('shell',[P(i,y0),P(i+1,y0),P(i+1,y1),P(i,y1)],out,WHITE)
  if(spire){let k=.62,t=y1+(tip-y1)*.3;face('shell',[P(i,y1,1.03),P(i+1,y1,1.03),P(i+1,t,k),P(i,t,k)],up,ROOF);glazed('shell',[P(i,t,k),P(i+1,t,k),P(i+1,tip,.14),P(i,tip,.14)],up,10,8,0xc4cbca,.07)
   for(let [q,h0,h1] of [[.14,tip-.4,tip+2.2],[.1,tip+2.6,tip+4.4]])glazed('shell',[P(i,h0,q),P(i+1,h0,q),P(i+1,h1,q),P(i,h1,q)],out,4,3,WHITE,.07)
   face('shell',[P(i,tip+2.2,.17),P(i+1,tip+2.2,.17),P(i+1,tip+2.7,.1),P(i,tip+2.7,.1)],up,ROOF);face('shell',[P(i,tip+4.4,.13),P(i+1,tip+4.4,.13),at3(f,a,b,tip+7)],up,ROOF)}
  else glazed('shell',[P(i,y1),P(i+1,y1),at3(f,a,b,tip)],up,8,5,0xc4cbca,.06)}}

// ---------------------------------------------------------------- the long outline: ground floor, terrace, upper floor
const near=(p,q)=>hypot(p[0]-q[0],p[1]-q[1])<1.3
function walls(line){
 let find=p=>line.findIndex(q=>near(p,q)),[c0,c1]=CORNER.map(find),[w0,w1,w2]=WALK.map(find)
 let ground=[...line.slice(0,c0),...UNDER,...line.slice(c1+1)],deck=[...line.slice(0,c0),...OUTLINE,...line.slice(c1+1)]
 let [ef,corners,ed]=ENTRANCE,moved=new Set(),upper=[]
 for(let i=w2;i<w0;i++){let p=line[i],q=ef.back(...p);if(corners.some(c=>near(c,q))){p=ef.at(q[0],q[1]+ed);moved.add(p);moved.add(line[i])}upper.push(p)}
 let shops=new Set(INNER);upper.push(...INNER)
 // the walkway's own corners, from the wall of the cinemas at one end to the shopfronts by the hotel at the other
 let from=deck.indexOf(line[w0]),to=deck.indexOf(line[w1]),walk=[CINEMA.at(2.5,104.5),...deck.slice(from),...deck.slice(0,to+1),INNER.at(-1)]
 let sign=area2(line)>0?1:-1,seen=[...CITY.wharfDoors]
 level(deck,DECK,1,WOOD,21);level(upper,TOP,1,FLAT,10)
 level([line[c0-1],...OUTLINE,line[c1+1],...[...UNDER].reverse()],DECK-.46,-1,PALE)
 // The railing stands a little way in from the edge. Its lengths meet in the corners, at a post that nobody squeezes past.
 let way_=walk.slice(1).map((q,i)=>{let p=walk[i],l=hypot(q[0]-p[0],q[1]-p[1]);return [(q[0]-p[0])/l,(q[1]-p[1])/l,l]}),within=([x,z],[a,b],d=.08)=>[x-b*sign*d,z+a*sign*d]
 let stand=walk.map((p,i)=>{let a=way_[i-1],b=way_[i];if(!a||!b)return within(p,a||b);let k=1+a[0]*b[0]+a[1]*b[1];return k<.3?within(p,b):within(within(p,a,.08/k),b,.08/k)})
 stand.slice(1,-1).forEach(([x,z])=>beam('trim',[x,Y+DECK,z],[x,Y+DECK+1.08,z],.14))
 for(let i=1;i<walk.length;i++){let [p,q]=[walk[i-1],walk[i]],d=way_[i-1],l=d[2],on=t=>within([p[0]+d[0]*t,p[1]+d[1]*t],d)
  let gaps=STAIRS.map(o=>[(o[0][0]-p[0])*d[0]+(o[0][1]-p[1])*d[1],o]).filter(([t,o])=>t>0&&t<l&&hypot(p[0]+d[0]*t-o[0][0],p[1]+d[1]*t-o[0][1])<.6).map(([t,o])=>(-o[1][1]*d[0]+o[1][0]*d[1])*o[2]>0?[t+.05,t+1.75]:[t-1.75,t-.05])
  let t=0;for(let [a,b] of [...gaps.sort((a,b)=>a[0]-b[0]),[l,l]]){if(a-t>.2)flatRail(t?on(t):stand[i-1],a<l?on(a):stand[i]);t=b}}
 let edges=(poly,fn)=>poly.forEach((p,i)=>{let q=poly[(i+1)%poly.length],l=hypot(q[0]-p[0],q[1]-p[1]);if(l<.4)return;let nx=(q[1]-p[1])/l*sign,nz=-(q[0]-p[0])/l*sign;fn(p,q,l,nx,nz,(p[0]+q[0])/2,(p[1]+q[1])/2)})
 edges(deck,(p,q,l,nx,nz,x,z)=>block(store('trim',x,z),x+nx*.1,z+nz*.1,Y+DECK-.5,.48,l+.2,.5,nx,nz,C3(WHITE),8,hash(x,z)))
 edges(ground,(p,q,l,nx,nz,x,z)=>{
  let s=store('shell',x,z),t=store('trim',x,z),[a]=CINEMA.back(x,z),service=a<6||x>3385&&z<-1495,k=hash(x,z)
  let way=seen.find(d=>hypot(d[0]-x,d[1]-z)<l/2+2&&nx*d[3]+nz*d[4]>.9)
  // the shop doors stand on the paving, or on a plinth where the street climbs
  let foot=service?.45:Math.min(.45,Math.max(...[p,[x,z],q].map(c=>gnd(c[0]+nx*.5,c[1]+nz*.5)))-Y)
  panel(s,x,z,Y-3,Y+foot,l,nx,nz,C3(0xcfcdc6),NOWIN,[8,k,0,0])
  if(service){panel(s,x,z,Y+.45,Y+DECK-.05,l,nx,nz,C3(0xb5b0a5),NOWIN,[8,k,0,0])}
  else{panel(s,x,z,Y+foot,Y+DECK-.05,l,nx,nz,C3(WHITE),[5.2,.86,.1,3.55-foot],[5,k,0,0],DECK-foot,0,l,Y+foot)}
  if(way){ // glass doors under a flat canopy
   let [X,Z,w]=way,o=.12;face('trim',[[X+nx*o-nz*w/2,Y,Z+nz*o+nx*w/2],[X+nx*o+nz*w/2,Y,Z+nz*o-nx*w/2],[X+nx*o+nz*w/2,Y+3.4,Z+nz*o-nx*w/2],[X+nx*o-nz*w/2,Y+3.4,Z+nz*o+nx*w/2]],[nx,0,nz],WHITE,19,[Math.round(w/1.1),2,.05,0])
   block(t,X+nx*.8,Z+nz*.8,Y+3.45,.22,w+1.4,1.7,nx,nz,C3(WHITE));for(let e of [-1,1])block(t,X+nx*.2+e*nz*(w/2+.35),Z+nz*.2-e*nx*(w/2+.35),Y-.5,DECK+.4,.7,.7,nx,nz,C3(WHITE))}
  let n=Math.max(1,Math.round(l/7.8));for(let i=0;i<=n;i++){let u=(i/n-.5)*(l-.8),X=x+u*nz,Z=z-u*nx;if(way&&hypot(X-way[0],Z-way[1])<way[2]/2+.6)continue;block(t,X+nx*.12,Z+nz*.12,Y-1.2,DECK+1.15,.8,.5,nx,nz,C3(WHITE),8,k,false)}
  // a railing where the floor above steps back
  if(moved.has(p)&&moved.has(q))panel(store('rail',x,z),x-nx*.1,z-nz*.1,Y+DECK+.1,Y+DECK+1.2,l,nx,nz,C3(WHITE),NOWIN,[17,k,0,0],1.1)})
 edges(upper,(p,q,l,nx,nz,x,z)=>{
  let s=store('shell',x,z),t=store('trim',x,z),k=hash(x,z)
  if(shops.has(p)&&shops.has(q)){ // shopfronts along the walkway, between white piers
   panel(s,x,z,Y+DECK,Y+DECK+3.1,l,nx,nz,C3(WHITE),l>1.5?[Math.min(5.2,l),.86,.1,2.7]:NOWIN,[l>1.5?5:8,k,0,0],3.1,0,l,Y+DECK);panel(s,x,z,Y+DECK+3.1,Y+TOP,l,nx,nz,C3(WHITE),NOWIN,[8,k,0,0]);return}
  if(moved.has(p)&&moved.has(q)){glazed('shell',[[p[0],Y+DECK,p[1]],[q[0],Y+DECK,q[1]],[q[0],Y+TOP,q[1]],[p[0],Y+TOP,p[1]]],[nx,0,nz],Math.max(1,Math.round(l/1.3)),2);return}
  panel(s,x,z,Y+DECK-.1,Y+TOP,l,nx,nz,C3(TAUPE),NOWIN,[8,k,0,0])
  let n=Math.max(1,Math.round(l/7.8));for(let i=0;i<=n;i++){let u=(i/n-.5)*(l-.8);block(t,x+u*nz+nx*.1,z-u*nx+nz*.1,Y+DECK,TOP-DECK,.8,.42,nx,nz,C3(WHITE),8,k,false)}
  if(l>4)for(let i=0;i<n;i++){let u=((i+.5)/n-.5)*(l-.8);archWindow(x+u*nz,z-u*nx,DECK+1.25,Math.min(2.5,l/n*.45),1.7,nx,nz)}
  block(t,x+nx*.12,z+nz*.12,Y+TOP-.35,.5,l+.3,.6,nx,nz,C3(WHITE),8,k)})}

// The footbridge over Breakwater Boulevard, from the terrace of the mall to the shops across the road: a white steel
// truss with a slight arch. It stands on two pairs of concrete feet, one on each pavement, clear of both roads.
function footbridge(){
 let f=BREAKWATER,b0=-47.3,b1=-.2,w=1.9,n=20,top=b=>DECK+.02+1.1*(1-((b-(b0+b1)/2)/((b1-b0)/2))**2),low=b=>top(b)-1.35,at=i=>b0+(b1-b0)*i/n
 for(let i=0;i<n;i++){let p=at(i),q=at(i+1),y=(b,d)=>top(b)-d
  face('trim',[at3(f,-w,p,y(p,0)),at3(f,w,p,y(p,0)),at3(f,w,q,y(q,0)),at3(f,-w,q,y(q,0))],[0,1,0],0x8b8780);face('trim',[at3(f,-w,p,y(p,.22)),at3(f,w,p,y(p,.22)),at3(f,w,q,y(q,.22)),at3(f,-w,q,y(q,.22))],[0,-1,0],0x9a9c9b)
  for(let s of [-1,1]){face('trim',[at3(f,s*w,p,y(p,.3)),at3(f,s*w,q,y(q,.3)),at3(f,s*w,q,y(q,-.08)),at3(f,s*w,p,y(p,-.08))],aside(f,s),WHITE);railing(f,s*(w-.03),p,s*(w-.03),q,(top(p)+top(q))/2)
   beam('trim',at3(f,s*w*.6,p,low(p)),at3(f,s*w*.6,q,low(q)),.2);beam('trim',at3(f,s*w*(i%2?1:.6),p,i%2?y(p,.2):low(p)),at3(f,s*w*(i%2?.6:1),q,i%2?low(q):y(q,.2)),.11)}
  beam('trim',at3(f,-w*.6,p,low(p)),at3(f,w*.6,p,low(p)),.1)}
 for(let b of [-41.6,-15.6])for(let s of [-1,1]){let [x,z]=f.at(s*1.9,b),g=gnd(x,z)-Y
  boxAt('trim',f,s*1.9,b,g-.3,1,1.4,1.7,WHITE);boxAt('trim',f,s*1.8,b,g+1.1,.8,1.1,1.3,WHITE);furniture.push([x,z,x,z,.75,false])
  for(let d of [-5,-1.7,1.7,5]){let e=Math.max(b0+.3,b+d);beam('trim',at3(f,s*1.75,b,g+2.1),at3(f,s*w*(Math.abs(d)>2?.6:1),e,Math.abs(d)>2?low(e):top(e)-.2),.2)}
  if(s>0){beam('trim',at3(f,-1.75,b,g+2.15),at3(f,1.75,b,g+2.15),.18);beam('trim',at3(f,-1.75,b,g+2.2),at3(f,w*.6,b,low(b)),.13);beam('trim',at3(f,1.75,b,g+2.2),at3(f,-w*.6,b,low(b)),.13)}}}
// glass houses of the restaurants along the quay side
function pergola(f,a0,a1,b,deep){
 let h=3.5,n=Math.round((a1-a0)/4);boxAt('trim',f,(a0+a1)/2,b+deep/2,h-.1,a1-a0,.3,deep,WHITE)
 for(let i=0;i<=n;i++){let a=a0+.15+(a1-a0-.3)*i/n;boxAt('trim',f,a,b+deep-.15,-.6,.16,h+.6,.16,WHITE);let [x,z]=f.at(a,b+deep-.15);furniture.push([x,z,x,z,.12,false])
  if(i<n){let c=a+(a1-a0-.3)/n;glazed('trim',[at3(f,a+.3,b+.5,h+.24),at3(f,c-.3,b+.5,h+.24),at3(f,c-.3,b+deep-.6,h+.24),at3(f,a+.3,b+deep-.6,h+.24)],[0,1,0],3,5,WHITE,.06)}}
 railing(f,a0,b+deep-.15,a1,b+deep-.15,0)}

function wharf(line){
 Y=Math.max(...CITY.wharfDoors.map(d=>gnd(d[0],d[1])))+.04
 walls(line)
 for(let s of SHEDS)shed(...s)
 let f=BREAKWATER,g=EAST,c=CINEMA
 // the main gallery from the footbridge to the amphitheatre, crossed by a narrow one
 gallery(f,-9.6,9.6,4.2,135.7,14,18,2.9,true);archEnd(f,-9.6,9.6,0,-1,14,18,2.9,4.2,['VICTORIA','WHARF']);archEnd(f,-9.6,9.6,141.5,1,14,18,2.9,5.8,['VICTORIA','WHARF'],8.7)
 for(let s of [-1,1])for(let [p,q] of [[0,4.2],[135.7,141.5]]){let S=(a,b,y)=>at3(f,s*a,b,y),st=18-4*2.9/9.6,up=[f.ux*s*.5,1,f.uz*s*.5];face('shell',[S(9.9,p,13.9),S(9.9,q,13.9),S(2.9,q,st),S(2.9,p,st)],up,ROOF,21);eaves(f,s*9.6,s*9.9,p,q,13.87);if(s>0)lantern(f,0,p,q,2.9,st,19.6,3);if(!p)face('shell',[S(9.62,p,DECK),S(9.62,q+.45,DECK),S(9.62,q+.45,13.85),S(9.62,p,13.85)],aside(f,s),WHITE)}
 pyramid(f,0,92,4.6,17,19.4,22.4)
 gallery(turned(f),92.3,99.3,-132,-9.6,10.8,12.6,1.6,false,[-1,1])
 // the long roof behind the shops on Breakwater Boulevard, and the round-topped one
 shed(turned(f),26,39.5,-184,-11.5,0,0,0,10.2,13.4)
 {let P=(i,b)=>at3(f,78.5+4.6*cos(PI*i/10),b,9.4+4.4*sin(PI*i/10));for(let i=0;i<10;i++)face('shell',[P(i,45),P(i,86),P(i+1,86),P(i+1,45)],[f.ux*cos(PI*(i+.5)/10),sin(PI*(i+.5)/10),f.uz*cos(PI*(i+.5)/10)],ROOF,21);for(let [b,s] of [[45,-1],[86,1]])face('shell',Array.from({length:11},(_,i)=>P(i,b)),ahead(f,s),WHITE)}
 // the glass vault by the hotel
 gallery(f,199,211.6,6.8,32,11.4,14.6,2.2,false,[1]);archEnd(f,199,211.6,6.8,-1,11.4,14.6,2.2,.3)
 // east wing: the wide gallery to Quay 5, the pyramid with its lantern, the glazed spine and the round room
 gallery(g,-24.46,-6.94,69,122.7,13.6,17.6,3.4,false,[-1]);archEnd(g,-24.4,-7,128.4,1,13.6,17.6,3.4,5.7,['VICTORIA','WHARF'],8.7)
 for(let s of [-1,1]){let S=(a,b,y)=>at3(g,-15.7+s*a,b,y),st=17.6-4*3.4/8.7,up=[g.ux*s*.5,1,g.uz*s*.5];face('shell',[S(9,122.7,13.5),S(9,128.4,13.5),S(3.4,128.4,st),S(3.4,122.7,st)],up,ROOF,21);eaves(g,-15.7+s*8.7,-15.7+s*9,122.7,128.4,13.47);if(s>0)lantern(g,-15.7,122.7,128.4,3.4,st,19.2,4)}
 pyramid(g,-15.5,55.5,13.2,TOP-.5,12.2,19,true)
 gallery(g,-20.2,-9.2,-22,42.3,10.4,12.6,2.4,false,[-1,1]);for(let b of [-1,24])pyramid(g,-14.7,b,4.8,TOP,12.4,15.6)
 {let n=16,R=13.4,P=(i,r,y)=>at3(g,-16+r*cos(i*PI/8),-34+r*sin(i*PI/8),y);for(let i=0;i<n;i++){let m=(i+.5)*PI/8,o=[g.ux*cos(m)-g.uz*sin(m),0,g.uz*cos(m)+g.ux*sin(m)],up=[o[0],2,o[2]]
  face('shell',[P(i,R,TOP-.5),P(i+1,R,TOP-.5),P(i+1,R,11.4),P(i,R,11.4)],o,WHITE);face('shell',[P(i,R+.4,11.3),P(i+1,R+.4,11.3),P(i+1,3.6,14.6),P(i,3.6,14.6)],up,0xa3a7a5,21);glazed('shell',[P(i,3.6,14.5),P(i+1,3.6,14.5),P(i+1,3.6,16),P(i,3.6,16)],o,2,2,WHITE,.06);glazed('shell',[P(i,3.8,16),P(i+1,3.8,16),P(i+1,.3,17.8),P(i,.3,17.8)],up,2,3,WHITE,.06)}}
 // the cinemas: three tall sheds, two of them longer than the third
 for(let [a,b,e] of [[.3,17,65],[17,33.4,65],[33.4,50,65]])shed(c,a,b,-.8,e,1,0,0,13,16.8,SHEET)
 for(let [a,b] of [[.3,17],[17,33.4]])shed(c,a,b,65,93,0,1,0,12,15.6,SHEET)
 for(let b=5;b<90;b+=5.4){let [x,z]=c.at(.3,b);archWindow(x,z,TOP+.9,2.3,1.6,-c.ux,-c.uz)}
 gallery(c,50.1,54.7,20,104.7,10.6,12.2,1.2,false,[-1,1])
 {let h=turned(c);shed(h,13,28,-70,-54.8,0,0,0,10.4,13);shed(h,45,62,-82,-54.8,0,0,0,10.4,13.4)}
 footbridge()
 for(let o of STAIRS)stair(...o)
 square()
 pergola(f,11,24,147,9);pergola(f,25,52,161.4,8.5);pergola(f,54,68,162.6,8)}

// the side towards the square: the ceilings over the walkway, the open end of the narrow gallery, the roof of the corner by the tree
const STAIRS=[[[3258.05,-1262.35],[-.133,-.991],-1,.36],[CINEMA.at(29.6,110.95),[.2659,.964],1,1.9]]
function square(){
 let c=CINEMA,f=BREAKWATER,g=EAST,box=(f,a0,a1,b0,b1)=>level(at(f,[a0,b0],[a1,b0],[a1,b1],[a0,b1]),TOP-.42,-1,PALE,8,f)
 // where the shops step back further than the glass gable above them
 for(let q of [[9.62,14.5,135.7,141.2],[24.3,28.8,141,147],[38.5,43,146.9,155],[53.5,58,154.8,156.3]])box(f,...q);for(let q of [[-6.2,-.5,121.6,121.9],[-.5,4.1,113.2,121.9],[4.1,9.5,113,113.3],[9.5,14.1,104.7,113.3],[19.5,24,96,104.9]])box(g,...q)
 // the narrow gallery ends in an open gable between two tall white piers, over the way in to the food court
 {let m=52.4,w=2.3,b0=104.7,b1=110.5,half=1.2,eave=10.6,step=12.2-1.6*half/w,S=(s,a,b,y)=>at3(c,m+s*a,b,y)
  for(let s of [-1,1]){boxAt('shell',c,m+s*3.05,110.1,-.6,1.4,12,1.5,WHITE);boxAt('trim',c,m+s*3.05,110.1,11.4,1.7,.3,1.8,WHITE)
   for(let [k,o] of [[1,0],[-1,-.14]])face('shell',[S(s,w+.3,b0,eave-.12+o),S(s,w+.3,b1,eave-.12+o),S(s,half,b1,step+o),S(s,half,b0,step+o)],[c.ux*s*.5*k,k,c.uz*s*.5*k],k>0?ROOF:PALE,21)
   for(let k of [1,-1])glazed('shell',[S(s,half+.1,b0,step+.9+k*.02),S(s,half+.1,b1,step+.9+k*.02),S(s,0,b1,13.8+k*.02),S(s,0,b0,13.8+k*.02)],[c.ux*s*.5*k,k,c.uz*s*.5*k],5,2,0xaab2b3,.06)
   for(let k of [1,-1])glazed('shell',[S(s,half+k*.02,b0,step),S(s,half+k*.02,b1,step),S(s,half+k*.02,b1,step+.95),S(s,half+k*.02,b0,step+.95)],aside(c,s*k),5,1,0xcfd4d3,.06)
   beam('trim',S(s,w+.2,b1,eave-.1),S(s,half,b1,step),.26);beam('trim',S(s,half,b1,step-.1),S(s,half,b1,step+.95),.26);beam('trim',S(s,half,b1,step+.9),S(s,0,b1,13.85),.26)}
  beam('trim',S(-1,w+.2,b1,eave-.1),S(1,w+.2,b1,eave-.1),.26);let [x,z]=c.at(m,b1+.2);lettered(['VICTORIA','WHARF'],x,9.7,z,Math.atan2(-c.uz,c.ux),3.6)}
 // the flat roof round the corner by the tree, on round columns that go down to the square
 let edge=[c.at(83.65,108.2),...OUTLINE.map(([x,z],i)=>i<11?[BULB[0]+(x-BULB[0])*1.07,BULB[1]+(z-BULB[1])*1.07]:[x,z]),f.at(-6.1,141.7),f.at(-9.65,141.7)],roof=[...edge,f.at(-9.65,135.75),c.at(83.65,79),c.at(83.65,102)],low=8.75,high=9.42
 level(roof,high,1,PALE,10);level(roof,low,-1,WHITE)
 for(let i=0;i<roof.length;i++){let [p,q]=[roof[i],roof[(i+1)%roof.length]],l=hypot(q[0]-p[0],q[1]-p[1]),way=area2(roof)>0?1:-1,n=[(q[1]-p[1])/l*way,0,-(q[0]-p[0])/l*way];face('shell',[[p[0],Y+low,p[1]],[q[0],Y+low,q[1]],[q[0],Y+high,q[1]],[p[0],Y+high,p[1]]],n,WHITE)}
 let post=(x,z,r,y0,y1)=>{let g=grid(x,z,1,0);column(g,0,0,y0,y1,r);if(y0<0){furniture.push([x,z,x,z,r,false]);for(let i=0;i<10;i++){let u=i*PI/5,v=u+PI/5,o=r+.07,b=r+.2;face('trim',[at3(g,b*cos(u),b*sin(u),-.3),at3(g,b*cos(v),b*sin(v),-.3),at3(g,o*cos(v),o*sin(v),1),at3(g,o*cos(u),o*sin(u),1)],[cos(u+.3),.1,sin(u+.3)],0x565c60);face('trim',[at3(g,o*cos(u),o*sin(u),1),at3(g,o*cos(v),o*sin(v),1),at3(g,0,0,1)],[0,1,0],0x565c60)}}}
 post(3260.2,-1261.9,.42,-.3,low);for(let u of [20,58,96])post(BULB[0]+5.1*cos(u*PI/180),BULB[1]+5.1*sin(u*PI/180),.3,-.3,low)
 for(let t of [.42,.72,.98])post(3255.7-5.5*t+.45,-1262.1-17.5*t,.32,-.3,low);post(3255.6,-1284.1,.32,-.3,low)
 // trellises over the tables, one up on the walkway and one below it
 trellis(c,56.6,83,107.6,110.6,8.2);trellis(c,56.6,83,108.7,110.6,4.2)
 trellis(c,3.5,24,105,110.4,8.2,DECK);trellis(c,35.2,47.6,108.5,112.6,4.2)
 // the round base on the square with its mast. The Christmas tree stands here in December
 {let [x,z]=[3266.7,-1273.3],h=grid(x,z,1,0);for(let k=0;k<3;k++){let r=2.5-k*.4,y=.24*(k+1)-Y,n=20;for(let i=0;i<n;i++){let u=i*PI/10,v=u+PI/10;face('shell',[at3(h,r*cos(u),r*sin(u),y-.3),at3(h,r*cos(v),r*sin(v),y-.3),at3(h,r*cos(v),r*sin(v),y),at3(h,r*cos(u),r*sin(u),y)],[cos(u+.15),0,sin(u+.15)],0x767d82);face('shell',[at3(h,r*cos(u),r*sin(u),y),at3(h,r*cos(v),r*sin(v),y),at3(h,0,0,y)],[0,1,0],0x8b9296)}}
  furniture.push([x,z,x,z,2.4,false]);column(h,0,0,.5,13.5,.17);beam('trim',at3(h,-4,-1.4,9.4),at3(h,4,1.4,9.4),.16,0x5b3a2a)
  for(let i=0;i<=6;i++)if(i!==3){let t=(i-3)/3;beam('trim',at3(h,4*t,1.4*t,9.4),at3(h,1.9*t,.7*t,1),.025,0xc9c9c4);for(let k=0;k<4;k++){let q=.12+k*.2,a=4*t+(1.9-4)*t*q,b=1.4*t+(.7-1.4)*t*q,y=9.4-8.4*q,col=[0xc8332b,0x2f6db0,0xe5b52f,0x2d8a56,0xf0efe9][(i*3+k)%5];for(let s of [1,-1])face('trim',[at3(h,a,b,y),at3(h,a,b,y-.45),at3(h,a+.55,b+.12,y-.22)],[-.2*s,0,s],col)}}}}

// ---------------------------------------------------------------- the amphitheatre on the square: a timber stage under a round roof that is cut off
// straight along its back, and five rows of seats round it from the square on the south-west to the one on the north-east
const STAGE=[3246,-1232.5],CUT=[.79,.613],BACK=3.7 // which way the straight side faces, and how far from the middle it is
const stageEdge=r=>{let w=Math.acos(BACK/r),m=Math.atan2(CUT[1],CUT[0]),n=18;return Array.from({length:n+1},(_,i)=>{let u=m+w+(2*PI-2*w)*i/n;return [r*cos(u),r*sin(u)]})}
function stage(){
 let [x,z]=STAGE,was=Y,f=grid(x,z,1,0);Y=gnd(x,z);let P=(q,y)=>at3(f,q[0],q[1],y),R=(r,u,y)=>at3(f,r*cos(u),r*sin(u),y)
 let around_=(list,fn)=>list.forEach((p,i)=>{let q=list[(i+1)%list.length],l=hypot(q[0]-p[0],q[1]-p[1]);fn(p,q,[(q[1]-p[1])/l,0,-(q[0]-p[0])/l],i)})
 let FLOOR=.9,LOW=5.9,floor=stageEdge(6.3),lid=stageEdge(7),mid=k=>lid.map(p=>[p[0]*k,p[1]*k]),lift=p=>.5*(1-(p[0]*CUT[0]+p[1]*CUT[1])/7) // the roof rises a little towards the seats
 let world=list=>list.map(p=>[p[0]+x,p[1]+z])
 level(world(floor),FLOOR,1,0x86654c,21,f);around_(floor,(p,q,n)=>face('shell',[P(p,-.3),P(q,-.3),P(q,FLOOR),P(p,FLOOR)],n,0xcfc4ae,20))
 // the roof: a shallow dome with a white rim, and boards underneath
 {let top=[lid,mid(.62),mid(.25)],h=[.5,1.15,1.45];for(let k=0;k<2;k++)around_(lid,(_,__,n,i)=>{let j=(i+1)%lid.length,c=(l,i)=>P(top[l][i],LOW+h[l]+lift(top[l][i]));face('shell',[c(k,i),c(k,j),c(k+1,j),c(k+1,i)],[n[0]*.2,1,n[2]*.2],0xe4e3dc)})
  let m=P([0,0],LOW+1.55+.5);around_(lid,(_,__,n,i)=>{let j=(i+1)%lid.length,c=i=>P(top[2][i],LOW+h[2]+lift(top[2][i]));face('shell',[c(i),c(j),m],[0,1,0],0xe4e3dc)
   face('shell',[P(lid[i],LOW+lift(lid[i])),P(lid[j],LOW+lift(lid[j])),P(lid[j],LOW+.55+lift(lid[j])),P(lid[i],LOW+.55+lift(lid[i]))],n,WHITE)
   face('shell',[P(lid[i],LOW+lift(lid[i])),P(lid[j],LOW+lift(lid[j])),P([0,0],LOW+.5)],[0,-1,0],0xb9ae9c)})
  for(let i=1;i<lid.length-1;i+=3)beam('trim',P([0,0],LOW+.42),P(lid[i].map(v=>v*.98),LOW+lift(lid[i])-.06),.16,0x9a958c)}
 // the wall behind the stage with a leaning white pier at each end
 let g=grid(x+CUT[0]*(BACK-.45),z+CUT[1]*(BACK-.45),-CUT[1],CUT[0]);boxAt('shell',g,0,0,FLOOR-.05,8.6,LOW-FLOOR+.35,.35,0x33383b)
 for(let s of [-1,1]){boxAt('shell',g,s*4.75,.05,-.3,.85,LOW+.6,1.15,0xe9e8e2);boxAt('shell',g,s*4.75,.05,-.3,1.05,1.1,1.4,0x565c60)
  // a big screen on each side, dark by day
  let [X,Z]=g.at(s*6.1,-1),k=grid(X,Z,.35*g.ux-s*.94*g.uz,.35*g.uz+s*.94*g.ux);boxAt('trim',k,0,0,FLOOR+1.6,3.2,3.5,.28,0x24282b);for(let t of [-1.2,1.2])boxAt('trim',k,t,0,-.3,.14,FLOOR+2,.14,0x4a5155)}
 // a railing along the front of the stage, open at both ends where steps go up
 for(let i=3;i<floor.length-4;i++)rails(P(floor[i].map(v=>v*.985),FLOOR),P(floor[i+1].map(v=>v*.985),FLOOR))
 for(let i of [1,floor.length-3]){let p=floor[i],q=floor[i+1],mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,l=hypot(mx,mz),h=grid(x+mx,z+mz,-mz/l,mx/l);for(let k=0;k<2;k++)boxAt('shell',h,0,-.2-k*.36,-.3,1.7,.3*(2-k)+.3,.42,0xb9b2a4)}
 // the seats: concrete steps with timber benches, five up from the stage and four down on the outside
 let from=2.09,to=5.46,n=26,RISE=.3,rows=5,first=9,deep=1.1,rim=first+rows*deep,A=i=>from+(to-from)*i/n,CONCRETE=0xa9a196,EDGE=0x8f877c
 let ring=(r0,r1,y,i,colour,type=8)=>face('shell',[R(r0,A(i),y),R(r0,A(i+1),y),R(r1,A(i+1),y),R(r1,A(i),y)],[0,1,0],colour,type),riser=(r,y0,y1,i,s,colour=EDGE)=>{let u=(A(i)+A(i+1))/2;face('shell',[R(r,A(i),y0),R(r,A(i+1),y0),R(r,A(i+1),y1),R(r,A(i),y1)],[s*cos(u),0,s*sin(u)],colour)}
 let H=rows*RISE,steps=4,down=H/(steps+1),run=.36
 for(let i=0;i<n;i++){let aisle=i===6||i===13||i===19
  for(let k=0;k<rows;k++){let r=first+k*deep,y=(k+1)*RISE;riser(r,k?y-RISE:-.3,y,i,-1);ring(r,k<rows-1?r+deep:rim+.8,y,i,CONCRETE)
   if(!aisle){ring(r+.06,r+.52,y+.09,i,0x6f5745,21);riser(r+.06,y,y+.09,i,-1,0x5a4638);riser(r+.52,y,y+.09,i,1,0x5a4638)}}
  for(let k=0;k<=steps;k++){let r=rim+.8+k*run,y=H-k*down;riser(r,k<steps?y-down:-.3,y,i,1);if(k<steps)ring(r,r+run,y-down,i,CONCRETE)}
  }
 // both ends are closed
 for(let [i,s] of [[0,-1],[n,1]]){let u=A(i),o=[-sin(u)*s,0,cos(u)*s],col=(r0,r1,y)=>face('shell',[R(r0,u,-.3),R(r1,u,-.3),R(r1,u,y),R(r0,u,y)],o,EDGE)
  for(let k=0;k<rows;k++)col(first+k*deep,k<rows-1?first+(k+1)*deep:rim+.8,(k+1)*RISE);for(let k=0;k<steps;k++)col(rim+.8+k*run,rim+.8+(k+1)*run,H-(k+1)*down)}
 // and so are the ends of the benches at the aisles
 for(let i of [0,6,7,13,14,19,20,n])for(let k=0;k<rows;k++){let r=first+k*deep+.06,y=(k+1)*RISE,u=A(i);for(let s of [-1,1])face('trim',[R(r,u,y),R(r+.46,u,y),R(r+.46,u,y+.09),R(r,u,y+.09)],[-sin(u)*s,0,cos(u)*s],0x5a4638)}
 // cars stop at the stage and at the seats
 let stop=(a,b)=>furniture.push([a[0],a[2],b[0],b[2],.12,false]),last=rim+.8+steps*run
 around_(floor,(p,q)=>stop(P(p,0),P(q,0)));for(let i=0;i<n;i++)for(let r of [first,last])stop(R(r,A(i),0),R(r,A(i+1),0));for(let i of [0,n])stop(R(first,A(i),0),R(last,A(i),0))
 for(let s of [-1,1]){let [X,Z]=g.at(s*6.1,-1);furniture.push([X-1.3*g.ux,Z-1.3*g.uz,X+1.3*g.ux,Z+1.3*g.uz,.2,false])}
 Y=was}

CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='waterfront')return
 let b=data.B.find(b=>b[3]===NAME);if(!b||b.draw)return
 let hall=data.B.find(b=>Math.hypot(b[2][0][0]-3253.3,b[2][0][1]+1234.4)<.3) // the stage is in the map as an ordinary house
 if(hall){hall[0]=1;hall[5]='local';hall.paint=0xe9ece9;hall[2]=stageEdge(6.3).map(p=>[STAGE[0]+p[0],STAGE[1]+p[1]]);hall.draw=stage}
 b[0]=3;b.paint=0xe4e3dd;b.draw=()=>wharf(b[2])
 // nothing may stand inside the new terraces
 let clear=[[10,69,146,171],[-4,4,-39,0]],free=r=>{let [a,c]=BREAKWATER.back(r[0],r[1]);return !clear.some(q=>a>q[0]&&a<q[1]&&c>q[2]&&c<q[3])&&![[...STAGE,17],[3266.7,-1273.3,3.5],[3256.5,-1263.5,8],[...CINEMA.at(29.6,115.5),5.2]].some(q=>hypot(r[0]-q[0],r[1]-q[1])<q[2])}
 for(let k of ['lamps','trees','things','signs'])if(data[k])data[k]=data[k].filter(free)
 // the trees along the front are palms, as in the pictures
 for(let t of data.trees||[]){let [a,c]=BREAKWATER.back(t[0],t[1]);if(a>-70&&a<60&&c>-34&&c<0)t[2]=1,t[3]=6+t[0]%2,t[4]=0}
 data.trees?.push([...BREAKWATER.at(8,-9).map(v=>Math.round(v*10)/10),1,8],[...BREAKWATER.at(-9,-10).map(v=>Math.round(v*10)/10),1,7])})
})()
