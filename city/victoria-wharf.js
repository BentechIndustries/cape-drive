// Victoria Wharf, the shopping centre of the V&A Waterfront, modelled by hand from the outside.
// Walls and roofs were traced from satellite pictures and measured against Street View of August 2025: rows of white
// gabled sheds, long galleries under a glass lantern, arched ends, and terraces on the quay side.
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
const WHITE=0xf3f3ef,TAUPE=0xa39d91,ROOF=0xf4f5f3,STEEL=0xeef0ee,FLAT=0xb4b5b0

// Ways in, for city/mall.js: x, z, width, the way the door faces, name
const door=(f,a,b,w,side,name)=>[...f.at(a,b),w,-f.uz*side,f.ux*side,name]
CITY.wharfDoors=[door(BREAKWATER,0,0,9,-1,'Breakwater Boulevard'),door(BREAKWATER,1.6,141.7,9,1,'Amphitheatre'),door(EAST,-15.3,128.6,7,1,'Quay 5'),door(BREAKWATER,205.3,6.8,7,-1,'Table Bay'),door(CINEMA,52.3,111,4.2,1,'Food court')]

// Upstairs the terraces cut into the outline: these corners of the outline move inwards, [grid, corners, how far along b]
const TERRACES=[
 [BREAKWATER,[[9.7,-.4],[-9.6,.4]],4.2],
 [BREAKWATER,[[-6,141.7],[9.3,141.7],[9.4,146.9],[24.2,147],[24.2,152.8],[38.6,152.9],[38.5,160.7],[53.6,161],[53.5,162.4],[68.8,162]],-6],
 [EAST,[[-19.8,128.8],[-10.9,128.4],[-10.9,127.8],[2.5,127.8],[4,127.4],[4.2,119.3],[14.3,119],[14,110.7],[23.9,110.7],[24,102.2],[34.2,101.9]],-6],
 [CINEMA,[[55.4,108.3],[83.1,107.9],[88.5,105.9],[89.3,104.2],[89.6,102.8]],-6]]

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
SHEDS.push([CINEMA,34,49,71,110.6,0,1])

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
 for(let [i,j,k,l] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])face(kind,[o(p,i,j),o(q,i,j),o(q,k,l),o(p,k,l)],s.map((v,m)=>v*(i+k)+t[m]*(j+l)),colour)}
function column(f,a,b,y0,y1,r){for(let i=0;i<10;i++){let u=i*PI/5,v=u+PI/5,m=(u+v)/2;face('trim',[at3(f,a+r*cos(u),b+r*sin(u),y0),at3(f,a+r*cos(v),b+r*sin(v),y0),at3(f,a+r*cos(v),b+r*sin(v),y1),at3(f,a+r*cos(u),b+r*sin(u),y1)],[f.ux*cos(m)-f.uz*sin(m),0,f.uz*cos(m)+f.ux*sin(m)],WHITE)}}
const boxAt=(kind,f,a,b,y,w,h,d,colour,type=8)=>{let [x,z]=f.at(a,b);block(store(kind,x,z),x,z,Y+y,h,w,d,-f.uz,f.ux,C3(colour),type,.3)}
const railing=(f,a0,b0,a1,b1,y)=>{let p=f.at(a0,b0),q=f.at(a1,b1),l=hypot(q[0]-p[0],q[1]-p[1]);panel(store('rail',...p),(p[0]+q[0])/2,(p[1]+q[1])/2,Y+y,Y+y+1.1,l,(q[1]-p[1])/l,-(q[0]-p[0])/l,C3(WHITE),NOWIN,[17,.3,0,0],1.1)}

// a flat-arched window with a white surround, on a wall whose middle point and facing are given
function archWindow(x,z,y,w,h,nx,nz){
 let P=(u,v,o)=>[x+u*nz+o*nx,Y+y+v,z-u*nx+o*nz],n=6,rise=w*.16,ring=(g,o)=>{let p=[P(-w/2-g,-g,o),P(w/2+g,-g,o)];for(let i=0;i<=n;i++){let t=1-2*i/n;p.push(P(t*(w/2+g),h-rise+g+rise*(1-t*t),o))}return p}
 face('trim',ring(.24,.07),[nx,0,nz],WHITE);glazed('trim',ring(0,.1),[nx,0,nz],4,3)}
function roundWindow(f,a,b,y,r,side){
 let ring=(q,o)=>Array.from({length:18},(_,i)=>at3(f,a+q*cos(i*PI/9),b+o*side,y+q*sin(i*PI/9)))
 face('trim',ring(r*1.4,.1),ahead(f,side),WHITE);face('trim',ring(r,.14),ahead(f,side),0xc9cbc7)}

// ---------------------------------------------------------------- a shed: two slopes, a vent along the ridge and its ends
function shed(f,a0,a1,b0,b1,look0,look1,lights,eave=EAVE,ridge=RIDGE){
 let m=(a0+a1)/2,w=(a1-a0)/2,o0=b0-(look0?.35:0),o1=b1+(look1?.35:0),at=(t,b,lift=0)=>at3(f,m+t*w,b,ridge-Math.abs(t)*(ridge-eave)+lift)
 for(let s of [-1,1]){let up=[f.ux*s*.5,1,f.uz*s*.5]
  face('shell',[at(s,o0),at(s,o1),at(0,o1),at(0,o0)],up,ROOF,21)
  if(eave>TOP)face('shell',[at3(f,m+s*w,b0,TOP-.6),at3(f,m+s*w,b1-(look1===2?6:0),TOP-.6),at3(f,m+s*w,b1-(look1===2?6:0),eave),at3(f,m+s*w,b0,eave)],aside(f,s),WHITE)
  // a strip of rooflights on the side away from the sun
  if(lights&&s>0){let e=b0+3,g=b1-(look1===2?9:3),k=Math.round((g-e)/1.6);glazed('trim',[at(.3,e,.1),at(.3,g,.1),at(.62,g,.1),at(.62,e,.1)],up,k,3,0x8d9494,.05)}}
 // the raised vent on the ridge
 let v0=b0+(b1-b0)*.2,v1=b1-(b1-b0)*.12,h=1.15,q=1.25
 for(let s of [-1,1]){face('shell',[at3(f,m+s*q,v0,ridge-.75),at3(f,m+s*q,v1,ridge-.75),at3(f,m+s*q,v1,ridge+.35),at3(f,m+s*q,v0,ridge+.35)],aside(f,s),0xdfe1de)
  face('shell',[at3(f,m+s*(q+.25),v0-.2,ridge+.3),at3(f,m+s*(q+.25),v1+.2,ridge+.3),at3(f,m,v1+.2,ridge+h),at3(f,m,v0-.2,ridge+h)],[f.ux*s*.4,1,f.uz*s*.4],ROOF)}
 for(let [b,s] of [[v0,-1],[v1,1]])face('shell',[at3(f,m-q,b,ridge-.75),at3(f,m+q,b,ridge-.75),at3(f,m+q,b,ridge+.35),at3(f,m,b,ridge+h),at3(f,m-q,b,ridge+.35)],ahead(f,s),0xe8eae7)
 for(let [b,s,look] of [[b0,-1,look0],[b1,1,look1]]){
  let wall=b-(look===2?6*s:0),tri=[at3(f,a0,wall,TOP-.5),at3(f,a1,wall,TOP-.5),at3(f,a1,wall,eave),at3(f,m,wall,ridge),at3(f,a0,wall,eave)]
  if(look===2)glazed('shell',tri,ahead(f,s),8,3);else face('shell',tri,ahead(f,s),look?TAUPE:0xe6e7e3)
  if(!look)continue
  // white edge of the gable
  for(let t of [-1,1]){let c=[at3(f,m+t*w,b+.16*s,eave-.55),at3(f,m,b+.16*s,ridge-.62),at3(f,m,b+.16*s,ridge+.12),at3(f,m+t*w,b+.16*s,eave+.12)];face('trim',c,ahead(f,s),WHITE)}
  if(look===1){roundWindow(f,m,b,eave+(ridge-eave)*.42,.85,s);boxAt('trim',f,m,b+.1*s,eave-.7,w*2,.75,.4,WHITE)}
  else{ // round columns and an open truss of white timber
   for(let t of [-1,0,1])column(f,m+t*(w-.55),b-.6*s,DECK,eave-.2,t?.42:.3)
   beam('trim',at3(f,a0,b-.3*s,eave-.2),at3(f,a1,b-.3*s,eave-.2),.42);beam('trim',at3(f,m,b-.3*s,eave),at3(f,m,b-.3*s,ridge-.3),.22)
   for(let t of [-1,1]){beam('trim',at3(f,m,b-.3*s,eave),at3(f,m+t*w*.5,b-.3*s,(eave+ridge)/2-.2),.2);beam('trim',at3(f,m+t*w*.5,b-.3*s,eave),at3(f,m+t*w*.5,b-.3*s,(eave+ridge)/2-.2),.2)
    face('trim',[at(t,b-6*s,-.12),at(t,o1,-.12),at(0,o1,-.12),at(0,b-6*s,-.12)],[0,-1,0],0xe9eae6)}}}}

// ---------------------------------------------------------------- a gallery: white slopes with a glass lantern along the ridge
// ends: which of its two ends stand open to the sky and get a gable, -1 for b0 and 1 for b1. The others run into an archEnd or a roof.
function gallery(f,a0,a1,b0,b1,eave,ridge,half,vents,ends=[]){
 let m=(a0+a1)/2,w=(a1-a0)/2,step=ridge-(ridge-eave)*half/w,n=Math.round((b1-b0)/1.5)
 for(let s of [-1,1]){let S=(a,b,y)=>at3(f,m+s*a,b,y),up=[f.ux*s*.5,1,f.uz*s*.5]
  face('shell',[S(w+.3,b0,eave-.12),S(w+.3,b1,eave-.12),S(half,b1,step),S(half,b0,step)],up,ROOF,21)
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
function archEnd(f,a0,a1,b,s,eave,ridge,half,deep,words){
 let m=(a0+a1)/2,w=(a1-a0)/2,step=ridge-(ridge-eave)*half/w,inner=b+deep*s*-1,shape=(o,k)=>[[-w,DECK],[w,DECK],[w,eave],[half,step],[half,step+1],[0,ridge+1.6],[-half,step+1],[-half,step],[-w,eave]].map(([a,y])=>at3(f,m+a*k,o,y))
 // the wall of glass, in upright strips so that its bars stay square
 let h=a=>{a=Math.abs(a);return a<half?step+1+(ridge+.6-step)*(1-a/half):ridge-(ridge-eave)*a/w}
 let cuts=[-w,-w*.75,-w*.5,-half,0,half,w*.5,w*.75,w];for(let i=1;i<cuts.length;i++){let [p,q]=[cuts[i-1],cuts[i]],e=(q-p)*1e-3;glazed('shell',[at3(f,m+p,inner,DECK),at3(f,m+q,inner,DECK),at3(f,m+q,inner,h(q-e)),at3(f,m+p,inner,h(p+e))],ahead(f,s),2,8)}
 // the roof carried out over the terrace, lined on the inside
 for(let t of [-1,1]){let S=(a,o,y)=>at3(f,m+t*a,o,y)
  face('trim',[S(w,inner,eave-.2),S(w,b,eave-.2),S(half,b,step-.1),S(half,inner,step-.1)],[0,-1,0],0xe4e6e2);face('trim',[S(w-.02,inner,DECK),S(w-.02,b,DECK),S(w-.02,b,eave),S(w-.02,inner,eave)],aside(f,-t),WHITE)
  // piers, eaves and the raised ridge in outline
  boxAt('shell',f,m+t*(w-.35),b-.4*s,DECK-.2,1.5,eave-DECK+.3,1.3,WHITE);boxAt('trim',f,m+t*(w-.35),b-.4*s,eave,1.9,.35,1.7,WHITE)
  for(let [p,q] of [[[w,eave],[half,step]],[[half,step-.1],[half,step+1]],[[half,step+1],[0,ridge+1.6]]])beam('trim',S(p[0],b,p[1]),S(q[0],b,q[1]),.5)}
 let r=w-1.4,base=Math.min(eave-2.2,step-r-.1),R=(q,u,o=0)=>at3(f,m+q*cos(u),b-.1*s+o,base+q*sin(u)),n=18
 for(let i=0;i<n;i++){let u=PI*i/n,v=PI*(i+1)/n;for(let q of [r,r-1])beam('trim',R(q,u),R(q,v),.2);beam('trim',R(i%2?r:r-1,u),R(i%2?r-1:r,v),.12)}
 for(let t of [-1,1])beam('trim',at3(f,m+t*(r-.5),b-.1*s,DECK),at3(f,m+t*(r-.5),b-.1*s,base),.5)
 for(let i=1;i<7;i++)beam('trim',at3(f,m,inner+.4*s,base+1.5),at3(f,m+(r-1)*cos(PI*i/7),inner+.4*s,Math.min(base+(r-1)*sin(PI*i/7),h((r-1)*cos(PI*i/7))-.3)),.1)
 if(words){let [x,z]=f.at(m,inner+.55*s),tx=new T.CanvasTexture(lettering(words));tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8
  let o=new T.Mesh(new T.PlaneGeometry(6.4,3.2),new T.MeshStandardMaterial({map:tx,transparent:true,alphaTest:.3,roughness:.6}));o.position.set(x,Y+base+2.2,z);o.rotation.y=Math.atan2(-f.uz*s,f.ux*s);plaques.add(o)}}
function lettering(words){let c=document.createElement('canvas');c.width=512;c.height=256;let g=c.getContext('2d');g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';g.font='600 82px Georgia';words.forEach((t,i)=>g.fillText(t,256,128+(i-(words.length-1)/2)*96,500));return c}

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
 let upper=line.map(p=>{for(let [f,list,d] of TERRACES){let q=f.back(...p);if(list.some(c=>near(c,q))){let r=f.at(q[0],q[1]+d);r.moved=true;return r}}return p})
 let sign=area2(line)>0?1:-1,seen=[...CITY.wharfDoors]
 let lid=(poly,y,colour)=>{for(let t of T.ShapeUtils.triangulateShape(poly.map(p=>new T.Vector2(...p)),[]))face('shell',t.map(i=>[poly[i][0],Y+y,poly[i][1]]),[0,1,0],colour,10)}
 lid(line,DECK,0x9d8d79);lid(upper,TOP,FLAT)
 let edges=(poly,fn)=>poly.forEach((p,i)=>{let q=poly[(i+1)%poly.length],l=hypot(q[0]-p[0],q[1]-p[1]);if(l<.4)return;let nx=(q[1]-p[1])/l*sign,nz=-(q[0]-p[0])/l*sign;fn(p,q,l,nx,nz,(p[0]+q[0])/2,(p[1]+q[1])/2)})
 edges(line,(p,q,l,nx,nz,x,z)=>{
  let s=store('shell',x,z),t=store('trim',x,z),[a]=CINEMA.back(x,z),service=a<6||x>3385&&z<-1495,k=hash(x,z)
  let way=seen.find(d=>hypot(d[0]-x,d[1]-z)<l/2+2&&nx*d[3]+nz*d[4]>.9)
  panel(s,x,z,Y-3,Y+.45,l,nx,nz,C3(0xcfcdc6),NOWIN,[8,k,0,0])
  if(service){panel(s,x,z,Y+.45,Y+DECK,l,nx,nz,C3(0xb5b0a5),NOWIN,[8,k,0,0])}
  else{panel(s,x,z,Y+.45,Y+DECK,l,nx,nz,C3(WHITE),[5.2,.86,.1,3.1],[5,k,0,0],DECK-.45,0,l,Y+.45)}
  if(way){ // glass doors under a flat canopy
   let [X,Z,w]=way,o=.12;face('trim',[[X+nx*o-nz*w/2,Y,Z+nz*o+nx*w/2],[X+nx*o+nz*w/2,Y,Z+nz*o-nx*w/2],[X+nx*o+nz*w/2,Y+3.4,Z+nz*o-nx*w/2],[X+nx*o-nz*w/2,Y+3.4,Z+nz*o+nx*w/2]],[nx,0,nz],WHITE,19,[Math.round(w/1.1),2,.05,0])
   block(t,X+nx*.8,Z+nz*.8,Y+3.45,.22,w+1.4,1.7,nx,nz,C3(WHITE));for(let e of [-1,1])block(t,X+nx*.2+e*nz*(w/2+.35),Z+nz*.2-e*nx*(w/2+.35),Y-.5,DECK+.4,.7,.7,nx,nz,C3(WHITE))}
  let n=Math.max(1,Math.round(l/7.8));for(let i=0;i<=n;i++){let u=(i/n-.5)*(l-.8),X=x+u*nz,Z=z-u*nx;if(way&&hypot(X-way[0],Z-way[1])<way[2]/2+.6)continue;block(t,X+nx*.12,Z+nz*.12,Y-1.2,DECK+1.2,.8,.5,nx,nz,C3(WHITE),8,k,false)}
  block(t,x+nx*.1,z+nz*.1,Y+DECK-.5,.62,l+.2,.5,nx,nz,C3(WHITE),8,k)
  // a railing where the floor above steps back
  if([p,q].every(c=>upper[line.indexOf(c)].moved))panel(store('rail',x,z),x-nx*.1,z-nz*.1,Y+DECK+.1,Y+DECK+1.2,l,nx,nz,C3(WHITE),NOWIN,[17,k,0,0],1.1)})
 edges(upper,(p,q,l,nx,nz,x,z)=>{
  let s=store('shell',x,z),t=store('trim',x,z),k=hash(x,z)
  if(p.moved&&q.moved){glazed('shell',[[p[0],Y+DECK,p[1]],[q[0],Y+DECK,q[1]],[q[0],Y+TOP,q[1]],[p[0],Y+TOP,p[1]]],[nx,0,nz],Math.max(1,Math.round(l/1.3)),2);return}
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
 gallery(f,-9.6,9.6,4.2,135.7,14,18,2.9,true);archEnd(f,-9.6,9.6,0,-1,14,18,2.9,4.2,['VICTORIA','WHARF']);archEnd(f,-9.6,9.6,141.5,1,14,18,2.9,5.8,['VICTORIA','WHARF'])
 for(let s of [-1,1])for(let [p,q] of [[0,4.2],[135.7,141.5]]){let S=(a,b,y)=>at3(f,s*a,b,y),st=18-4*2.9/9.6,up=[f.ux*s*.5,1,f.uz*s*.5];face('shell',[S(9.9,p,13.9),S(9.9,q,13.9),S(2.9,q,st),S(2.9,p,st)],up,ROOF,21);glazed('shell',[S(3.1,p,st+1),S(3.1,q,st+1),S(0,q,19.6),S(0,p,19.6)],up,3,2,0xaab2b3,.06);face('shell',[S(9.62,p,DECK),S(9.62,q,DECK),S(9.62,q,14),S(9.62,p,14)],aside(f,s),WHITE)}
 pyramid(f,0,92,4.6,17,19.4,22.4)
 gallery(turned(f),92.3,99.3,-132,-9.6,10.8,12.6,1.6,false,[-1,1])
 // the long roof behind the shops on Breakwater Boulevard, and the round-topped one
 shed(turned(f),26,39.5,-184,-11.5,0,0,0,10.2,13.4)
 {let P=(i,b)=>at3(f,78.5+4.6*cos(PI*i/10),b,9.4+4.4*sin(PI*i/10));for(let i=0;i<10;i++)face('shell',[P(i,45),P(i,86),P(i+1,86),P(i+1,45)],[f.ux*cos(PI*(i+.5)/10),sin(PI*(i+.5)/10),f.uz*cos(PI*(i+.5)/10)],ROOF,21);for(let [b,s] of [[45,-1],[86,1]])face('shell',Array.from({length:11},(_,i)=>P(i,b)),ahead(f,s),WHITE)}
 // the glass vault by the hotel
 gallery(f,199,211.6,6.8,32,11.4,14.6,2.2,false,[1]);archEnd(f,199,211.6,6.8,-1,11.4,14.6,2.2,.3)
 // east wing: the wide gallery to Quay 5, the pyramid with its lantern, the glazed spine and the round room
 gallery(g,-24.4,-7,69,122.7,13.6,17.6,3.4,false,[-1]);archEnd(g,-24.4,-7,128.4,1,13.6,17.6,3.4,5.7,['VICTORIA','WHARF'])
 for(let s of [-1,1]){let S=(a,b,y)=>at3(g,-15.7+s*a,b,y),st=17.6-4*3.4/8.7,up=[g.ux*s*.5,1,g.uz*s*.5];face('shell',[S(9,122.7,13.5),S(9,128.4,13.5),S(3.4,128.4,st),S(3.4,122.7,st)],up,ROOF,21);glazed('shell',[S(3.6,122.7,st+1),S(3.6,128.4,st+1),S(0,128.4,19.2),S(0,122.7,19.2)],up,4,2,0xaab2b3,.06)}
 pyramid(g,-15.5,55.5,13.2,TOP-.5,12.2,19,true)
 gallery(g,-20.2,-9.2,-22,42.3,10.4,12.6,2.4,false,[-1,1]);for(let b of [-1,24])pyramid(g,-14.7,b,4.8,TOP,12.4,15.6)
 {let n=16,R=13.4,P=(i,r,y)=>at3(g,-16+r*cos(i*PI/8),-34+r*sin(i*PI/8),y);for(let i=0;i<n;i++){let m=(i+.5)*PI/8,o=[g.ux*cos(m)-g.uz*sin(m),0,g.uz*cos(m)+g.ux*sin(m)],up=[o[0],2,o[2]]
  face('shell',[P(i,R,TOP-.5),P(i+1,R,TOP-.5),P(i+1,R,11.4),P(i,R,11.4)],o,WHITE);face('shell',[P(i,R+.4,11.3),P(i+1,R+.4,11.3),P(i+1,3.6,14.6),P(i,3.6,14.6)],up,0xa3a7a5,21);glazed('shell',[P(i,3.6,14.5),P(i+1,3.6,14.5),P(i+1,3.6,16),P(i,3.6,16)],o,2,2,WHITE,.06);glazed('shell',[P(i,3.8,16),P(i+1,3.8,16),P(i+1,.3,17.8),P(i,.3,17.8)],up,2,3,WHITE,.06)}}
 // the cinemas: three tall sheds, two of them longer than the third
 for(let [a,b,e] of [[.3,17,65],[17,33.4,65],[33.4,50,65]])shed(c,a,b,-.8,e,1,0,0,13,16.8)
 for(let [a,b] of [[.3,17],[17,33.4]])shed(c,a,b,65,93,0,1,0,12,15.6)
 for(let b=5;b<90;b+=5.4){let [x,z]=c.at(.3,b);archWindow(x,z,TOP+.9,2.3,1.6,-c.ux,-c.uz)}
 gallery(c,50.1,54.7,20,110.8,10.6,12.2,1.2,false,[-1,1])
 {let h=turned(c);shed(h,13,28,-70,-54.8,0,0,0,10.4,13);shed(h,45,62,-82,-54.8,0,0,0,10.4,13.4)}
 footbridge()
 pergola(f,11,24,147,9);pergola(f,25,52,161.4,8.5);pergola(f,54,68,162.6,8)}

// ---------------------------------------------------------------- the amphitheatre on the square: a round roof over the stage, with steps on the west side
const STAGE=[3247,-1232]
function stage(){
 let [x,z]=STAGE,was=Y,f=grid(x,z,1,0);Y=gnd(x,z)
 let P=(i,r,y)=>at3(f,r*cos(i*PI/10),r*sin(i*PI/10),y),ring=(r0,y0,r1,y1,colour,type=8,from=0,to=20,down=0)=>{for(let i=from;i<to;i++){let u=(i+.5)*PI/10,flat=Math.abs(y1-y0)<.01;face('shell',[P(i,r0,y0),P(i+1,r0,y0),P(i+1,r1,y1),P(i,r1,y1)],down?[0,-1,0]:flat?[0,1,0]:[cos(u)*(r0>=r1?1:-1),r0===r1?0:2,sin(u)*(r0>=r1?1:-1)],colour,type)}}
 ring(6.4,-.4,6.4,.7,0xb9a78e);ring(6.4,.7,0,.7,0x8d7a63)
 ring(7.6,5.1,.3,7.4,0xe9ece9,21);ring(7.6,4.8,7.6,5.15,WHITE);ring(7.6,4.8,0,4.8,0xb98e5e,21,0,20,1)
 for(let i of [-6,-3,0,3,6,9]){let u=i*PI/10+.3;column(f,5.9*cos(u),5.9*sin(u),.7,4.9,.26)}
 ring(5.4,.7,5.4,4.8,0x3b4144,8,-4,4) // the back wall, seen from the steps through the columns
 for(let i=-4;i<4;i++){let u=(i+.5)*PI/10;face('shell',[P(i,5.3,.7),P(i+1,5.3,.7),P(i+1,5.3,4.8),P(i,5.3,4.8)],[-cos(u),0,-sin(u)],0x4a5155)}
 for(let k=0;k<4;k++){let r=9.6+k*1.3,h=.42*(k+1);for(let i=7;i<13;i++){let u=(i+.5)*PI/10;face('shell',[P(i,r,h-.45),P(i+1,r,h-.45),P(i+1,r,h),P(i,r,h)],[-cos(u),0,-sin(u)],0xa9735c,20);face('shell',[P(i,r,h),P(i+1,r,h),P(i+1,r+1.3,h),P(i,r+1.3,h)],[0,1,0],0xb98d77)
  if(k===3){face('shell',[P(i,r+1.3,-.4),P(i+1,r+1.3,-.4),P(i+1,r+1.3,h),P(i,r+1.3,h)],[cos(u),0,sin(u)],0xa9735c,20)}}}
 for(let e of [7,13]){let u=e*PI/10,s=e===7?1:-1;face('shell',[P(e,9.6,-.4),P(e,14.8,-.4),P(e,14.8,1.68),P(e,9.6,.42)],[sin(u)*s,0,-cos(u)*s],0xa9735c,20)}
 Y=was}

CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='waterfront')return
 let b=data.B.find(b=>b[3]===NAME);if(!b||b.draw)return
 let hall=data.B.find(b=>Math.hypot(b[2][0][0]-3253.3,b[2][0][1]+1234.4)<.3) // the stage is in the map as an ordinary house
 if(hall){hall[0]=1;hall[5]='local';hall.paint=0xe9ece9;hall[2]=Array.from({length:12},(_,i)=>[STAGE[0]+6.4*Math.cos(i*Math.PI/6),STAGE[1]+6.4*Math.sin(i*Math.PI/6)]);hall.draw=stage}
 b[0]=3;b.paint=0xe4e3dd;b.draw=()=>wharf(b[2])
 // nothing may stand inside the new terraces
 let clear=[[10,69,146,171],[-4,4,-39,0]],free=r=>{let [a,c]=BREAKWATER.back(r[0],r[1]);return !clear.some(q=>a>q[0]&&a<q[1]&&c>q[2]&&c<q[3])}
 for(let k of ['lamps','trees','things','signs'])if(data[k])data[k]=data[k].filter(free)
 // the trees along the front are palms, as in the pictures
 for(let t of data.trees||[]){let [a,c]=BREAKWATER.back(t[0],t[1]);if(a>-70&&a<60&&c>-34&&c<0)t[2]=1,t[3]=6+t[0]%2,t[4]=0}
 data.trees?.push([...BREAKWATER.at(8,-9).map(v=>Math.round(v*10)/10),1,8],[...BREAKWATER.at(-9,-10).map(v=>Math.round(v*10)/10),1,7])})
})()
