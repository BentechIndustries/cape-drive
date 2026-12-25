// Landmarks of the city modelled by hand: City Hall, the Table Bay Hotel, St George's Cathedral,
// the South African Museum, Mutual Heights, the Slave Lodge, the Groote Kerk, the Mount Nelson Hotel, and at the Waterfront the Watershed,
// the Two Oceans Aquarium, the MyCiTi station, No 5 Silo, the Radisson Red and the shops across Breakwater Boulevard.
// Outlines come from the map; roofs were traced from satellite pictures, and fronts and proportions follow photographs.
// Heights are estimates unless a comment says otherwise. None of the pictures are in the game.
// Loaded after city/victoria-wharf.js and applied when the square of a building arrives, like that file.
(()=>{
// A place is [a, b] in metres: a runs along the front, b into the building.
const grid=(x,z,ux,uz)=>{let l=Math.hypot(ux,uz);ux/=l;uz/=l;return {ux,uz,at:(a,b)=>[x+a*ux-b*uz,z+a*uz+b*ux],back:(X,Z)=>[(X-x)*ux+(Z-z)*uz,(Z-z)*ux-(X-x)*uz]}}
let Y=0 // ground level of the building being drawn
const at3=(f,a,b,y)=>{let [x,z]=f.at(a,b);return [x,Y+y,z]},ahead=(f,s)=>[-f.uz*s,0,f.ux*s],aside=(f,s)=>[f.ux*s,0,f.uz*s],up=[0,1,0]
// Surfaces are drawn from the front only. Roofs and large pieces get a plain back as well, for whoever stands under or
// behind them: a second piece, because drawing everything from both sides costs far more. tools/check_undersides.js looks
// for places where one is missing.
const FLAT=[1,1,1,1] // for pieces that lie on a wall and need no back
let hollow=false // a dome or a ring that someone can stand under
const wide=p=>{let s=[0,0,0];for(let i=2;i<p.length;i++){let [a,b]=[p[i-1],p[i]].map(q=>[0,1,2].map(k=>q[k]-p[0][k]));cross(a,b).forEach((v,k)=>s[k]+=v/2)}return hypot(...s)}
const lined=(s,p,n,colour,uv,type,seed)=>quad(s,[...p].reverse(),n.map(t=>-t),C3(colour),[...uv].reverse(),NOWIN,[type,seed,0,0])
// a flat piece in any position: its corners in order, and a rough direction that it faces
function face(kind,p,out,colour,type=8,win=NOWIN,seed=.3){
 let [A,B,D]=[p[0],p[1],p.at(-1)],u=[0,1,2].map(i=>B[i]-A[i]),v=[0,1,2].map(i=>D[i]-A[i]),n=unit(cross(u,v))
 if(n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0){p=[p[0],...p.slice(1).reverse()];n=n.map(t=>-t);[u]=[[0,1,2].map(i=>p[1][i]-A[i])]}
 let lu=hypot(...u),U=u.map(t=>t/lu),V=unit(cross(n,U)),uv=p.map(q=>{let d=[0,1,2].map(i=>q[i]-A[i]);return [d[0]*U[0]+d[1]*U[1]+d[2]*U[2],d[0]*V[0]+d[1]*V[1]+d[2]*V[2]]})
 // measured upright where the piece stands upright, so that slates and courses lie level
 if(Math.abs(n[1])<.95&&Math.abs(U[1])>.05){let t=unit(cross(up,n)),s=cross(n,t);uv=p.map(q=>{let d=[0,1,2].map(i=>q[i]-A[i]);return [d[0]*t[0]+d[1]*t[1]+d[2]*t[2],d[0]*s[0]+d[1]*s[1]+d[2]*s[2]]})}
 let lo=[0,1].map(i=>Math.min(...uv.map(q=>q[i]))),w=Math.max(...uv.map(q=>q[0]))-lo[0],h=Math.max(...uv.map(q=>q[1]))-lo[1]
 let s=store(kind,p[0][0],p[0][2]),at=uv.map(q=>[q[0]-lo[0],q[1]-lo[1],w,h]);quad(s,p,n,C3(colour),at,win,[type,seed,0,0])
 if(kind!=='rail'&&type!==19&&win===NOWIN&&(kind==='shell'||hollow||wide(p)>1.2))lined(s,p,n,colour,at,8,seed)}
const glazed=(kind,p,out,nx,ny,colour,bar=.045)=>face(kind,p,out,colour,19,[nx,ny,bar,.3])
const box_=(kind,f,a,b,y,w,h,d,colour,type=8)=>{let [x,z]=f.at(a,b);block(store(kind,x,z),x,z,Y+y,h,w,d,-f.uz,f.ux,C3(colour),type,.3)}
// a turned shape on a vertical axis: [radius, height] from the bottom up, with n sides
function turned(kind,x,z,shape,n,colour,type=8,turn=0){
 hollow=Math.min(...shape.map(q=>q[0]))<1&&shape[0][0]>1||shape[0][0]>1.5
 for(let k=1;k<shape.length;k++){let [r0,y0]=shape[k-1],[r1,y1]=shape[k]
  for(let i=0;i<n;i++){let u=turn+i*2*PI/n,v=u+2*PI/n,m=(u+v)/2,P=(r,t,y)=>[x+r*cos(t),Y+y,z+r*sin(t)],p=[P(r0,u,y0),P(r0,v,y0),P(r1,v,y1),P(r1,u,y1)]
   if(r1<.02)p.pop();if(r0<.02)p.shift();face(kind,p,[cos(m)*Math.max(.02,Math.abs(y1-y0)),r0-r1,sin(m)*Math.max(.02,Math.abs(y1-y0))],Array.isArray(colour)?colour[k-1]:colour,type)}}
 hollow=false}
const column=(f,a,b,y0,y1,r,colour,n=10)=>{let [x,z]=f.at(a,b);turned('trim',x,z,[[r*1.35,y0],[r*1.35,y0+r*.5],[r,y0+r*.8],[r*.86,y1-r*1.5],[r*1.4,y1-r*.4],[r*1.4,y1]],n,colour)}
// a hipped roof over a rectangle; the ridge runs along the longer side, or along a if it is told how far the hips come in
function hip(f,a0,a1,b0,b1,y,h,colour,type=11,in0,in1,wall=0xd9cba6){
 let across=a1-a0<b1-b0,m=across?(a0+a1)/2:(b0+b1)/2,w=across?(a1-a0)/2:(b1-b0)/2,l0=across?b0:a0,l1=across?b1:a1;in0??=w;in1??=w
 let P=(l,s,t)=>across?at3(f,m+s*w,l,y+t*h):at3(f,l,m+s*w,y+t*h),side=s=>across?aside(f,s):ahead(f,s),end=s=>across?ahead(f,s):aside(f,s),tilt=v=>[v[0]*h,w,v[2]*h]
 for(let s of [-1,1])face('shell',[P(l0,s,0),P(l1,s,0),P(l1-in1,0,1),P(l0+in0,0,1)],tilt(side(s)),colour,type)
 for(let [l,s,i] of [[l0,-1,in0],[l1,1,in1]])face('shell',[P(l,-1,0),P(l,1,0),P(l-s*i,0,1)],i<.1?end(s):tilt(end(s)),i<.1?wall:colour,i<.1?8:type)}
// a window with a round, pointed ('point') or straight head on a wall: the middle of its foot, its size, and the way the wall faces
function opening(x,z,y,w,h,nx,nz,stone,{round=true,glass=true,nxw=2,nyw=4,bar=0xe9e2cf,rim=.26,dark=0x15181a}={}){
 let P=(u,v,o)=>[x+u*nz+o*nx,Y+y+v,z-u*nx+o*nz],n=round?8:0,r=w/2,ring=(g,o)=>{let p=[P(-r-g,round?0:-g,o),P(r+g,round?0:-g,o)];if(round==='point'){let q=w+g,s=h-w*.866,e=Math.acos(r/q);for(let i=0;i<=4;i++){let t=e*i/4;p.push(P(q*cos(t)-r,s+q*sin(t),o))}for(let i=3;i>=0;i--){let t=e*i/4;p.push(P(r-q*cos(t),s+q*sin(t),o))}return p}if(!round)return [...p,P(r+g,h+g,o),P(-r-g,h+g,o)];for(let i=0;i<=n;i++){let t=PI*i/n;p.push(P((r+g)*cos(t),h-r+(r+g)*sin(t),o))}return p}
 if(rim)face('trim',ring(rim,.07),[nx,0,nz],stone,8,FLAT);glass?glazed('trim',ring(0,.1),[nx,0,nz],nxw,nyw,bar):face('trim',ring(0,.1),[nx,0,nz],dark,8,FLAT)}
const triangles=(p,fn)=>{for(let t of T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(...v)),[])){let v=t.map(j=>p[j]);if((v[1][1]-v[0][1])*(v[2][0]-v[0][0])-(v[1][0]-v[0][0])*(v[2][1]-v[0][1])<=0)v.reverse();fn(v)}}
const flat=(p,y,colour,type=10)=>triangles(p,v=>face('shell',v.map(([x,z])=>[x,Y+(typeof y==='function'?y(x,z):y),z]),up,typeof colour==='function'?colour(v):colour,type))
// walk around an outline: middle, length, outward normal, the two corners
const around=(p,fn)=>{let s=area2(p)>0?1:-1;each([...p,p[0]],(x,z,l,r,X,Z,u,v)=>l>.05&&fn(x,z,l,cos(r)*s,-sin(r)*s,[X,Z],[u,v]))}
const strip=(kind,x,z,l,nx,nz,y0,y1,colour,type=8,win=NOWIN,seed=.3,fh=y1-y0)=>{
 let s=store(kind,x,z);panel(s,x,z,Y+y0,Y+y1,l,nx,nz,C3(colour),win,[type,seed,0,.5],fh);if(kind!=='shell')return
 let P=(t,y)=>[x+t*nz,Y+y,z-t*nx],h=y1-y0;lined(s,[P(-l/2,y0),P(l/2,y0),P(l/2,y1),P(-l/2,y1)],[nx,0,nz],colour,[[0,0,l,h],[l,0,l,h],[l,h,l,h],[0,h,l,h]],8,seed)}
// a moulding that stands d out from a wall
const ledge=(x,z,l,nx,nz,y,h,d,colour)=>block(store('trim',x,z),x+nx*d/2,z+nz*d/2,Y+y,h,l+d*.9,d,nx,nz,C3(colour),8,.3)

// ================================================================ City Hall, 1905: honey-coloured Bath stone on a base of Table Mountain sandstone
const HALL=grid(3597.75,1023.55,.765,.643),HONEY=0xc9ae82,PALE=0xd9c49c,ROCK=0xaaa69b,SLATE=0x5d646b,GRANITE_=0x3b3e48
// what fills the corners over a round arch: the wall between b0 and b1, from the arch up to y1
function arched(g,t,b0,b1,r,ys,y1,colour){
 let n=8,P=(i,b,y)=>at3(g,t+r*cos(i*PI/n),b,y??ys+r*sin(i*PI/n))
 for(let i=0;i<n;i++){for(let [b,s] of [[b0,-1],[b1,1]])face('trim',[P(i,b),P(i+1,b),P(i+1,b,y1),P(i,b,y1)],ahead(g,s),colour,8,FLAT)
  let m=(i+.5)*PI/n;face('trim',[P(i,b0),P(i+1,b0),P(i+1,b1),P(i,b1)],[-g.ux*cos(m),-sin(m),-g.uz*cos(m)],colour,8,FLAT)}}
// a stone balustrade along a, from a0 to a1, with its foot at y
function balusters(g,a0,a1,b,y,h=1.05){
 let l=a1-a0,m=(a0+a1)/2,n=Math.max(1,Math.round(l/.42));box_('trim',g,m,b,y,l,.18,.3,PALE);box_('trim',g,m,b,y+h-.18,l,.18,.34,PALE)
 for(let i=0;i<n;i++)box_('trim',g,a0+(i+.5)*l/n,b,y+.18,.16,h-.36,.16,PALE)}
const urn=(x,z,y,k=1)=>turned('trim',x,z,[[.34,0],[.34,.3],[.16,.45],[.4,.95],[.36,1.2],[.14,1.5],[.12,2.4],[.02,2.9]].map(q=>[q[0]*k,y+q[1]*k]),8,PALE)
// something upright to climb, on the side of a wall that faces the front of a grid
const upright=(g,a,b,y0,y1,more,to=holds)=>{if(!to)return;let [x,z]=g.at(a,b);addHold({pipe:true,x,z,nx:g.uz,nz:-g.ux,y0:Y+y0,y1:Y+y1,off:.17,col:C3(0x8f9496),...more},to)}
const TOWER=22.6 // how far the middle of the clock tower is behind the front
// On foot the tower is a climb that has to be worked out. All of it is part of the building; only the timbers and the open
// trapdoor in the belfry are made up.
//  1 the terrace, the pedestal of the giant columns, the balcony over the entrance
//  2 up a flagpole and on to the pediment
//  3 a running leap from the end of its ridge to the stone gable at the foot of the tower, and from that to the belfry ledge
//  4 in through an arch, over the bell frame, and out through the trapdoor beside the clocks
//  5 the minute hand lifts whoever stands on it, past the dial to the gable above it
//  6 over the dome to the lantern
// Whoever gets there finds ropes down.
function cityHall(p,carWalls){
 let f=HALL;Y=gnd(...f.at(0,20))
 let EAVES=15,FLOOR=8.2,BASE=2.9
 around(p,(x,z,l,nx,nz,start,end)=>{
  let [a,b]=f.back(x,z),centre=b<5.4&&Math.abs(a)<12.2,front=nx*-f.uz+nz*f.ux<-.5,pavilion=front&&Math.abs(a)>29.8
  if(centre)return // open behind the columns
  carWalls.push([start,end])
  strip('shell',x,z,l,nx,nz,-4,BASE,ROCK,18);strip('shell',x,z,l,nx,nz,BASE,EAVES,HONEY)
  ledge(x,z,l,nx,nz,BASE,.25,.16,PALE);ledge(x,z,l,nx,nz,FLOOR-1.2,.75,.12,PALE);ledge(x,z,l,nx,nz,FLOOR-.35,.5,.4,PALE);ledge(x,z,l,nx,nz,EAVES-1.15,.3,.2,PALE);ledge(x,z,l,nx,nz,EAVES-.35,.45,.75,PALE)
  for(let i=0,n=Math.round(l/.7);i<n&&l>2;i++){let t=((i+.5)/n-.5)*l;block(store('trim',x,z),x+t*nz+nx*.25,z-t*nx+nz*.25,Y+EAVES-.62,.27,.24,.5,nx,nz,C3(PALE),8,.3,false)} // the brackets under the cornice
  // the balustrade along the eaves
  strip('trim',x,z,l,nx,nz,EAVES,EAVES+.25,PALE);ledge(x,z,l,nx,nz,EAVES+1.05,.2,.25,PALE);let m=Math.round(l/.42);if(l>1.2)for(let i=0;i<m;i++){let t=((i+.5)/m-.5)*l;block(store('trim',x,z),x+t*nz,z-t*nx,Y+EAVES+.25,.8,.17,.17,nx,nz,C3(PALE),8,.3,false)}
  if(l<2.6)return
  let n=Math.max(1,Math.round(l/4.3)),w=l/n
  for(let i=0;i<n;i++){let t=((i+.5)/n-.5)*l,X=x+t*nz,Z=z-t*nx,k=Math.min(1.75,w*.42)
   // low windows in the rough stone, tall ones with a panel under the sill above them
   opening(X,Z,.75,k*.8,1.75,nx,nz,ROCK,{round:false,rim:.18,nyw:2});opening(X,Z,3.75,k,3,nx,nz,PALE,{nyw:3});ledge(X,Z,k+.7,nx,nz,3.45,.2,.22,PALE)
   if(pavilion){ // square-headed under a gable, with a balcony on brackets
    let g=grid(X,Z,-nz,nx),h=FLOOR+1,q=k/2+.55
    opening(X,Z,h,k,3,nx,nz,PALE,{round:false,nyw:3});box_('trim',g,0,-.15,h+3.35,k+1.3,.25,.5,PALE);face('trim',[at3(g,-q-.1,-.38,h+3.6),at3(g,q+.1,-.38,h+3.6),at3(g,0,-.38,h+4.4)],[nx,0,nz],PALE)
    for(let s of [-1,1])face('trim',[at3(g,s*(q+.1),-.4,h+3.6),at3(g,s*(q+.1),0,h+3.6),at3(g,0,0,h+4.4),at3(g,0,-.4,h+4.4)],[g.ux*s,1,g.uz*s],PALE)
    let W=Math.min(w-.7,k+1.5)/2;box_('trim',g,0,-.5,FLOOR-.15,W*2,.3,1,PALE);for(let s of [-1,1]){box_('trim',g,s*(W-.3),-.35,FLOOR-1.1,.35,.95,.7,PALE);box_('trim',g,s*(W-.12),-.5,FLOOR+.15,.24,1,1,PALE)}
    balusters(g,-W+.24,W-.24,-.85,FLOOR+.15,1)}
   else{opening(X,Z,FLOOR+1,k,4,nx,nz,PALE);ledge(X,Z,.4,nx,nz,FLOOR+4.85,.55,.22,PALE)}}
  // piers of rough stone below, half columns above
  for(let i=0;i<=n;i++){let t=(i/n-.5)*l*(1-1/l),X=x+t*nz,Z=z-t*nx,wide=Math.min(1.35,w*.36);block(store('trim',X,Z),X+nx*.12,Z+nz*.12,Y-.3,FLOOR-.9,wide,.34,nx,nz,C3(ROCK),18,.3,false)
   block(store('trim',X,Z),X+nx*.1,Z+nz*.1,Y+FLOOR+.15,.75,.75,.34,nx,nz,C3(PALE),8,.3,false);block(store('trim',X,Z),X+nx*.08,Z+nz*.08,Y+FLOOR+.9,EAVES-FLOOR-2.6,.55,.3,nx,nz,C3(PALE),8,.3,false);block(store('trim',X,Z),X+nx*.12,Z+nz*.12,Y+EAVES-1.7,.55,.72,.4,nx,nz,C3(PALE),8,.3,false)}})
 flat(p.filter(q=>{let [a,b]=f.back(...q);return b>5||Math.abs(a)>13}),EAVES-.1,0x77787a)
 // slate roofs, from the satellite picture
 hip(f,-29.5,29.5,7,17.5,EAVES,5.2,SLATE);hip(f,-33,-19.5,18,51,EAVES,5.6,SLATE);hip(f,-16.5,31,30,51.5,EAVES,7.4,SLATE);hip(f,28,41,16,26,EAVES,3.4,SLATE)
 for(let [a,b,h] of [[-24,12.2,8],[-14,12.2,8],[14,12.2,8],[24,12.2,8],[-26,34,8.2],[36,20,6]]){box_('trim',f,a,b,EAVES+2,1.3,h-3,.9,HONEY);box_('trim',f,a,b,EAVES+h-1,1.6,.35,1.2,PALE)}
 for(let a of [-26,-21.5,-17,17,21.5,26]){box_('trim',f,a,8.6,EAVES+1,1.7,1.7,2,0x3c4146);hip(f,a-1,a+1,7.4,10.4,EAVES+2.7,.8,SLATE,11)}
 // the two end pavilions: an attic with a gable to each street under a steep roof, with an iron cresting between two cowls
 for(let s of [-1,1]){let [a0,a1]=s<0?[-42.4,-29.8]:[29.8,42.4],m=(a0+a1)/2
  for(let [x0,x1,y0,y1,b0,b1] of [[a0+.7,a1-.7,EAVES,EAVES+3.4,1,14]])box_('shell',f,(x0+x1)/2,(b0+b1)/2,y0,x1-x0,y1-y0,b1-b0,HONEY)
  hip(f,a0+.4,a1-.4,.7,14.3,EAVES+3.4,6,SLATE);box_('trim',f,m,7.5,EAVES+9.2,.5,.25,3.4,0x33373b);for(let b of [6,6.75,7.5,8.25,9])box_('trim',f,m,b,EAVES+9.4,.06,.75,.06,0x33373b);box_('trim',f,m,7.5,EAVES+10,.06,.06,3.2,0x33373b)
  for(let b of [5.6,9.4])turned('trim',...f.at(m,b),[[.42,EAVES+8.7],[.42,EAVES+9.5],[.3,EAVES+9.6],[.3,EAVES+10.3],[.44,EAVES+10.4],[.12,EAVES+11],[.03,EAVES+11.7]],8,0x33373b)
  let gable=(X,Z,nx,nz)=>{let g=grid(X,Z,-nz,nx) // b runs into the building
   box_('shell',g,0,.5,EAVES,5.2,5,1.4,HONEY);opening(...g.at(0,-.2),EAVES+1.2,1.6,3,nx,nz,PALE,{round:false});box_('trim',g,0,.2,EAVES+4.7,5.8,.4,1.9,PALE)
   face('shell',[at3(g,-2.9,-.4,EAVES+5.1),at3(g,2.9,-.4,EAVES+5.1),at3(g,0,-.4,EAVES+7.6)],[nx,0,nz],PALE);for(let t of [-1,1])face('shell',[at3(g,t*2.9,-.4,EAVES+5.1),at3(g,t*2.9,1.4,EAVES+5.1),at3(g,0,1.4,EAVES+7.6),at3(g,0,-.4,EAVES+7.6)],[g.ux*t,1,g.uz*t],PALE)
   for(let [t,y] of [[-2.7,5.1],[2.7,5.1],[0,7.5]]){let q=g.at(t,.2);turned('trim',...q,[[.3,EAVES+y],[.18,EAVES+y+.5],[.36,EAVES+y+.95],[.02,EAVES+y+1.7]],6,PALE)}}
  gable(...f.at(m,.9),f.uz,-f.ux);gable(...f.at(s<0?a0+.9:a1-.9,7.5),f.ux*s,f.uz*s)}
 // the portico: giant columns in pairs under the pediment, on tall pedestals
 let wall=5.5,TOPP=15.8,PORCH=2.4,OUT=-2.9 // the floor of the entrance, and how far it comes forward
 carWalls.push([f.at(-14.8,wall),f.at(14.8,wall)])
 for(let side of [-1,1]){
  let corners=[[7.75,.25],[11.9,.25],[11.9,wall],[7.75,wall]].map(([a,b])=>f.at(side*a,b))
  for(let i=1;i<4;i++)carWalls.push([corners[i-1],corners[i]])
  carWalls.push([corners[3],corners[0]])}
 {let q=[[-12,OUT],[12,OUT],[12,.25],[-12,.25]].map(q=>f.at(...q));for(let i=0;i<4;i++)carWalls.push([q[i],q[(i+1)%4]])}
 {let [x,z]=f.at(0,wall);strip('shell',x,z,29.6,f.uz,-f.ux,-4,EAVES,HONEY)}
 box_('shell',f,0,wall+5,EAVES-1,23,TOPP+1-EAVES,10,HONEY)
 for(let s of [-1,1]){box_('trim',f,s*9.85,3.1,-.3,4.1,3.5,5,ROCK,18);box_('trim',f,s*9.85,3.05,3.2,4.4,.3,5.3,PALE);box_('trim',f,s*9.85,3.2,3.5,4,2.2,4.8,HONEY);box_('trim',f,s*9.85,.75,3.9,2.9,1.4,.1,PALE);box_('trim',f,s*9.85,3.1,5.7,4.3,.3,5.2,PALE)}
 for(let a of [-10.9,-8.8,8.8,10.9])column(f,a,1.45,6,TOPP,.62,PALE,14)
 for(let a of [-4.95,-1.65,1.65,4.95])column(f,a,wall-.25,FLOOR+.1,TOPP,.45,PALE,10)
 for(let a of [-6.8,-3.3,0,3.3,6.8]){let q=f.at(a,wall);opening(...q,FLOOR+.4,1.7,4,f.uz,-f.ux,PALE,{round:false,nyw:3});opening(...q,FLOOR+5.3,1.2,1.2,f.uz,-f.ux,PALE,{nxw:1,nyw:1})}
 box_('shell',f,0,4.9,TOPP,24.6,2.2,10.6,HONEY);box_('trim',f,0,4.9,TOPP+.75,24.9,.18,10.9,PALE);box_('trim',f,0,4.9,TOPP+2.2,26,.5,12,PALE)
 for(let i=0;i<33;i++)box_('trim',f,-12+i*.75,-.72,TOPP+1.85,.3,.35,.6,PALE)
 {let y=TOPP+2.7,h=4.7,w=13,b0=-.45,b1=12 // set back a little, so that there is a path along the cornice
  face('shell',[at3(f,-w+1,b0+.7,y),at3(f,w-1,b0+.7,y),at3(f,0,b0+.7,y+h-.5)],ahead(f,-1),HONEY)
  for(let s of [-1,1]){face('shell',[at3(f,s*w,b0,y),at3(f,s*w,b1,y),at3(f,0,b1,y+h),at3(f,0,b0,y+h)],[f.ux*s*h,w,f.uz*s*h],SLATE,11);face('trim',[at3(f,s*w,b0,y-.05),at3(f,0,b0,y+h),at3(f,0,b0,y+h-.75),at3(f,s*(w-2),b0,y-.05)],ahead(f,-1),PALE);face('trim',[at3(f,s*(w-2),b0,y-.05),at3(f,0,b0,y+h-.75),at3(f,0,b0+.7,y+h-.75),at3(f,s*(w-2),b0+.7,y-.05)],[-f.ux*s,-1,-f.uz*s],PALE)}
  face('shell',[at3(f,-w,b1,y),at3(f,w,b1,y),at3(f,0,b1,y+h)],ahead(f,1),HONEY)
  // the blocks on the point and at the foot of the gable
  box_('trim',f,0,.45,y+h-.6,2,1.2,1.4,PALE);box_('trim',f,0,.45,y+h+.6,2.5,.25,1.8,PALE);for(let s of [-1,1])box_('trim',f,s*11.2,.6,y,2.2,1.7,1.6,PALE)
  // the carved arms, as a relief of plain shapes
  for(let [a,v,r] of [[0,1.9,.95],[-1.9,1.2,.7],[1.9,1.2,.7],[-3.8,.8,.55],[3.8,.8,.55],[-5.8,.6,.4],[5.8,.6,.4]]){let [x,z]=f.at(a,b0+.62);face('trim',Array.from({length:10},(_,i)=>[x+r*cos(i*PI/5)*f.ux,Y+y+v+r*1.15*sin(i*PI/5),z+r*cos(i*PI/5)*f.uz]),ahead(f,-1),PALE)}}
 // the entrance on its terrace: polished granite columns before arches, with a balcony on top, and stairs down on either side
 {let F=grid(...f.at(0,OUT),f.ux,f.uz),SOFFIT=6.9
  box_('trim',f,0,(OUT+wall)/2,-.3,14.8,PORCH+.3,wall-OUT,HONEY);box_('trim',f,0,OUT/2+.1,-.3,16,PORCH+.3,-OUT+.2,HONEY);box_('trim',f,0,OUT+.1,PORCH-.3,16.2,.3,.5,PALE)
  for(let a of [-4.2,0,4.2])opening(...F.at(a,0),.4,1.9,1.5,f.uz,-f.ux,PALE,{nyw:2});for(let a of [-6.3,-2.1,2.1,6.3])box_('trim',F,a,0,-.3,1.3,PORCH,.3,PALE)
  for(let a of [-6.3,-2.1,2.1,6.3]){column(f,a,OUT+.75,PORCH,SOFFIT,.38,GRANITE_,12);box_('trim',f,a*.984,OUT+1.8,PORCH,.95,SOFFIT-PORCH,.8,HONEY)}
  for(let a of [-4.2,0,4.2]){arched(f,a,OUT+1.4,OUT+2.2,1.55,5.3,SOFFIT,HONEY);opening(...f.at(a,wall-.02),PORCH,2.3,4,f.uz,-f.ux,PALE,{glass:false,dark:0x231a14})
   box_('trim',f,a,OUT+.55,PORCH+.95,3.3,.06,.06,0x1b1d20);box_('trim',f,a,OUT+.55,PORCH+.1,3.3,.05,.05,0x1b1d20);for(let i=0;i<14;i++)box_('trim',f,a-1.6+i*3.2/13,OUT+.55,PORCH,.035,.95,.035,0x1b1d20)}
  box_('trim',f,0,(OUT+wall)/2,SOFFIT,13.6,.95,wall-OUT-.2,HONEY);box_('trim',f,0,(OUT+wall)/2-.1,SOFFIT+.95,14.1,.35,wall-OUT+.2,PALE)
  for(let [a0,a1] of [[-6.45,-2.45],[-1.95,1.95],[2.45,6.45]])balusters(f,a0,a1,OUT+.25,FLOOR);for(let a of [-6.72,-2.2,2.2,6.72])box_('trim',f,a,OUT+.25,FLOOR,.55,1.45,.55,PALE)
  for(let s of [-1,1]){let g=look(f,s*6.75,(OUT+wall)/2,s<0?2:3);balusters(g,-3.3,3.6,0,FLOOR)}
  for(let a of [-2.2,0,2.2]){box_('trim',f,a,-1.42,FLOOR,.11,10.4,.11,0xe8e8e4);turned('trim',...f.at(a,-1.42),[[.12,FLOOR+10.4],[.12,FLOOR+10.55],[.02,FLOOR+10.65]],6,PALE);upright(f,a,-1.42,FLOOR,FLOOR+10.6,{off:.13,free:true,drawn:true})}
  for(let s of [-1,1]){for(let i=0;i<11;i++)box_('trim',f,s*(8+(i+.5)*.36),OUT/2+.05,-.3,.36,PORCH-(i+1)*.2+.3,-OUT-.2,0xb3a586)
   for(let i=0;i<3;i++)box_('trim',f,s*(8+(i+.5)*1.32),OUT+.12,-.3,1.32,PORCH+1.05-i*.73,.3,PALE)}}
 clockTower(f)
 // three small iron davits, on the dome, beside the clocks and at the eaves. The ropes hang from them once someone has been to the top
 let G=grid(...f.at(0,TOWER),f.ux,f.uz),eaves=1e9
 around(p,(x,z,l,nx,nz,A,B)=>{let [a0,b0]=f.back(...A),[a1,b1]=f.back(...B);if((a0+17)*(a1+17)<=0&&a0!==a1)eaves=Math.min(eaves,b0+(b1-b0)*(-17-a0)/(a1-a0))})
 let ropes=[[grid(...G.at(3.09,-3.09),1/Math.SQRT2*(f.ux-f.uz),1/Math.SQRT2*(f.uz+f.ux)),.72,48.3,1.75,38.6],[look(G,5.44,2.9,3),.74,38.4,2.2,16.5],[look(f,-17,eaves,0),.92,EAVES+1.25,2.2,4.9]]
 for(let [i,[g,out,y,h]] of ropes.entries()){if(i)box_('trim',g,0,0,y-.02,1.2,.14,.62,PALE) // a stone to stand on
  let side=i?.5:0;box_('trim',g,side,0,y,.09,h,.09,0x34383c);box_('trim',g,side,-out/2,y+h-.09,.07,.07,out+.09,0x34383c);if(i)box_('trim',g,side/2,-out,y+h-.09,side+.09,.07,.07,0x34383c)}
 let ground=Y,down=()=>{Y=ground;let set=holdSet();holdSets.add(set);for(let [g,out,y,h,low] of ropes)upright(g,0,-out,low,y+h-.05,{off:0,free:true,rope:true,col:C3(0xc96a2b)},set)}
 if(!CITY.cityHallRests){CITY.cityHallRests=true
  for(let [a,b,y,then] of [[0,1.5,23.2],[0,TOWER,29.4],[0,TOWER-4.8,37.4],[0,TOWER-1.4,52],[0,TOWER-1.35,54.05,down]]){let [x,z]=f.at(a,b);(CITY.rests??=[]).push([x,Y+y,z,then])}}}

function clockTower(f){
 let EAVES=15,b=TOWER,[tx,tz]=f.at(0,b),G=grid(tx,tz,f.ux,f.uz),BELFRY=28.7,WALK=37.4
 // the four sides: a grid with its middle d out from the middle of the tower, b into it
 let face4=fn=>{for(let i=0;i<4;i++)fn(d=>look(G,...[[0,-d],[0,d],[-d,0],[d,0]][i],i),i)}
 // the shaft, half hidden by the roofs, with a small stone gable on each side
 box_('shell',f,0,b,EAVES-2,11,BELFRY-EAVES+1.7,11,HONEY);box_('trim',f,0,b,20.2,11.4,.4,11.4,PALE);box_('trim',f,0,b,BELFRY-.7,12.2,.7,12.2,PALE)
 face4(at=>{let g=at(5.5);box_('trim',g,0,-.35,20.6,3.6,3.7,.9,HONEY);box_('trim',g,0,-.45,24.3,4.3,.3,1.1,PALE);opening(...g.at(0,-.8),21.3,1.5,2.4,g.uz,-g.ux,PALE,{round:false,nyw:3})
  face('trim',[at3(g,-2.15,-.95,24.6),at3(g,2.15,-.95,24.6),at3(g,0,-.95,25.7)],ahead(g,-1),PALE);for(let s of [-1,1])face('trim',[at3(g,s*2.15,-1,24.6),at3(g,s*2.15,.05,24.6),at3(g,0,.05,25.7),at3(g,0,-1,25.7)],[g.ux*s*1.1,2.15,g.uz*s*1.1],PALE)})
 // the belfry: two open arches on each side, with columns in pairs at the corners and between the arches
 let H=4.6,IN=.6,SILL=30.1,SPRING=33.7,TOPB=36.5
 face4((at,i)=>{let g=at(H),side=H-(i<2?0:IN)
  for(let s of [-1,1]){box_('trim',g,s*(2.4+side)/2,IN/2,BELFRY,side-2.4,TOPB-BELFRY,IN,HONEY);box_('trim',g,s*1.55,IN/2,BELFRY,1.7,SILL-BELFRY,IN,HONEY);box_('trim',g,s*1.55,IN/2,SILL-.2,1.9,.2,IN+.2,PALE);arched(g,s*1.55,0,IN,.85,SPRING,TOPB,HONEY);box_('trim',g,s*1.55,-.08,SPRING+.8,.35,.55,.25,PALE)}
  box_('trim',g,0,IN/2,BELFRY,1.4,TOPB-BELFRY,IN,HONEY);box_('trim',g,0,-.35,BELFRY,1.6,1.1,.8,PALE);for(let s of [-1,1])box_('trim',g,s*3.6,-.35,BELFRY,1.6,1.1,.8,PALE)
  for(let t of [-3.95,-3.2,-.38,.38,3.2,3.95])column(g,t,-.36,BELFRY+1.1,TOPB,.27,PALE,8)})
 box_('trim',f,0,b,BELFRY,H*2-.1,.7,H*2-.1,0x8a8378)
 // the bell frame, and the bells of the carillon in rows below it
 {let wood=0x5b4833,bronze=0x5f6a4c
  for(let c of [-1.5,1.5]){box_('trim',G,0,c,32.1,8,.34,.3,wood);for(let a of [-3.8,3.8])box_('trim',G,a,c,29.4,.3,2.7,.3,wood)}
  box_('trim',G,0,3.1,34.06,8,.34,.3,wood);box_('trim',G,-3.2,0,33.72,.3,.34,8,wood)
  let hang=(a,c,y,r)=>{let [x,z]=G.at(a,c);turned('trim',x,z,[[r,y-r*1.7],[r*.8,y-r*1.35],[r*.58,y-r*.7],[r*.5,y-r*.2],[r*.3,y]],10,bronze);box_('trim',G,a,c,y,.12,.12,.12,0x2a2c2e);box_('trim',G,a,c,y-r*1.75,.09,r,.09,0x2a2c2e)}
  hang(-1.9,-1.5,32.05,.75);hang(.3,-1.5,32.05,.62);hang(2.1,-1.5,32.05,.5);for(let i=0;i<7;i++)hang(-2.7+i*.9,1.5,32.05,.42-i*.03);for(let i=0;i<8;i++)hang(-2.4+i*.72,3.1,34.01,.3-i*.018)}
 // the floor beside the clocks, with an open trapdoor in the back corner
 {let R=5.7,h=[2.95,3.95];for(let [a0,a1,c0,c1] of [[-R,h[0],-R,R],[h[1],R,-R,R],[h[0],h[1],-R,h[0]],[h[0],h[1],h[1],R]])for(let [y,t,o,k] of [[TOPB,.45,0,HONEY],[TOPB+.45,.45,.3,PALE]]){
   let e=v=>Math.abs(v)===R?v+Math.sign(v)*(o-.3):v,q=[a0,a1,c0,c1].map(e);box_('trim',G,(q[0]+q[1])/2,(q[2]+q[3])/2,y,q[1]-q[0],t,q[3]-q[2],k)}}
 face4(at=>{let g=at(5.44);for(let [t0,t1] of [[-4.7,-1.2],[1.2,4.7]])balusters(g,t0,t1,0,WALK,1);box_('trim',g,0,0,WALK,2.4,1.3,.36,PALE);box_('trim',g,0,0,WALK+1.3,2.5,.12,.44,PALE)})
 for(let i of [-1,1])for(let j of [-1,1]){box_('trim',G,i*5.32,j*5.32,WALK,.95,1.1,.95,PALE);urn(...G.at(i*5.32,j*5.32),WALK+1.1)}
 // the clock stage has its corners cut off
 let turn=Math.atan2(f.uz,f.ux)+PI/8
 turned('shell',tx,tz,[[4.5,WALK],[4.5,47.1],[5.05,47.25],[5.05,47.6],[4.3,47.7],[4.3,48.2],[4.45,48.25],[4.45,48.45],[4.2,48.5]],8,HONEY,8,turn)
 turned('shell',tx,tz,[[4.2,48.5],[4.05,49.4],[3.6,50.4],[2.85,51.2],[1.9,51.75],[1.7,51.8],[1.7,52]],8,0xa8a08c,8,turn)
 turned('trim',tx,tz,[[1.7,52],[1.2,52.02],[1.1,53.6],[1.5,53.8],[1.5,54.05],[.8,54.3],[.35,54.8],[.3,55.4],[.5,55.7],[.2,56.2],[.12,57],[.2,57.2],[.05,57.5]],8,PALE,8,turn);turned('trim',tx,tz,[[.05,57.5],[.04,60]],6,0x2b2d30)
 box_('trim',G,0,0,58.4,.7,.06,.06,0x2b2d30);box_('trim',G,0,0,58.4,.06,.06,.7,0x2b2d30)
 // the small hatches in the dome
 face4(at=>{let g=at(3.55);box_('trim',g,0,.4,49.5,.9,1.05,.8,PALE);box_('trim',g,0,.36,50.55,1.1,.12,.95,PALE);box_('trim',g,0,-.01,49.65,.5,.75,.05,0x3a3f43)})
 face4(at=>{let g=at(4.16),nx=g.uz,nz=-g.ux,[x,z]=g.at(0,0),P=(r,u,o)=>[x-r*sin(u)*g.ux+o*nx,Y+DIAL+r*cos(u),z-r*sin(u)*g.uz+o*nz],ring=(r,o)=>Array.from({length:24},(_,i)=>P(r,i*PI/12,o))
  // a flat pediment over the dial
  box_('trim',g,0,-.12,WALK,4.4,7.3,.3,HONEY);for(let s of [-1,1])box_('trim',g,s*2.05,-.14,WALK,.5,7.3,.36,PALE);box_('trim',g,0,-.2,39.35,.6,.55,.3,PALE);box_('trim',g,0,-.25,44.7,5.1,.35,.6,PALE)
  face('trim',[at3(g,-2.55,-.5,45.05),at3(g,2.55,-.5,45.05),at3(g,0,-.5,46.5)],[nx,0,nz],PALE);for(let s of [-1,1])face('trim',[at3(g,s*2.55,-.55,45.05),at3(g,s*2.55,.05,45.05),at3(g,0,.05,46.5),at3(g,0,-.55,46.5)],[g.ux*s*1.45,2.55,g.uz*s*1.45],PALE)
  face('trim',ring(1.95,.3),[nx,0,nz],0x6d5a35);face('trim',ring(1.78,.33),[nx,0,nz],0xf3f1e6);face('trim',ring(1.3,.335),[nx,0,nz],0x2a2c2e);face('trim',ring(1.26,.34),[nx,0,nz],0xf3f1e6)
  for(let i=0;i<12;i++){let u=i*PI/6,w=i%3?.035:.055;face('trim',[P(1.33,u-w,.345),P(1.33,u+w,.345),P(1.72,u+w,.345),P(1.72,u-w,.345)],[nx,0,nz],0x1c1c1c)}})
 clockwork(G)}

// ---------------------------------------------------------------- the hands of the four clocks
// They keep the time of the game, in which an hour takes a minute, and go on when the day stands still. On foot the minute
// hand is solid: it is a lift. The clock strikes at every quarter, which is when the minute hand lies level or stands upright.
const DIAL=41.9,HAND={minute:[-.3,1.72,.17,.42,.72],hour:[-.25,1.1,.22,.36,.41]} // from, to, width, and where it is in front of the wall
let clock=null
function clockwork(G){
 if(clock)return
 let sides=[0,1,2,3].map(i=>look(G,...[[0,-4.16],[0,4.16],[-4.16,0],[4.16,0]][i],i)),mat=new T.MeshLambertMaterial({color:0x17181a}),m=new T.Matrix4(),hands={}
 for(let k in HAND){let o=hands[k]=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,4);o.userData.still=true;o.userData.solid=false;o.castShadow=k==='minute';o.receiveShadow=true;S.add(o)}
 let base=Y+DIAL,[X,Z]=G.at(0,0),turnOf={minute:0,hour:0},extra=0,seen=null
 // the box of a hand: along it, across it and out from the wall
 let axes=(k,i)=>{let g=sides[i],u=turnOf[k],s=sin(u),c=cos(u);return {o:g.at(0,0),r:[-s*g.ux,c,-s*g.uz],t:[-c*g.ux,-s,-c*g.uz],n:[g.uz,0,-g.ux]}}
 let place=()=>{for(let k in HAND){let [a,e,w,d0,d1]=HAND[k];for(let i=0;i<4;i++){let {o,r,t,n}=axes(k,i),q=(a+e)/2,d=(d0+d1)/2
   m.set(t[0]*w,r[0]*(e-a),n[0]*(d1-d0),o[0]+r[0]*q+n[0]*d, t[1]*w,r[1]*(e-a),0,base+r[1]*q, t[2]*w,r[2]*(e-a),n[2]*(d1-d0),o[1]+r[2]*q+n[2]*d, 0,0,0,1);hands[k].setMatrixAt(i,m)}hands[k].instanceMatrix.needsUpdate=true}}
 let set=()=>{let part=((hour+extra)%1+1)%1;turnOf.minute=part*2*PI;turnOf.hour=(Math.floor(hour)%12+part)*PI/6;place();return part}
 set();for(let k in HAND)hands[k].computeBoundingSphere?.()
 // solid where it is now
 let QUADS=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]]
 sides.forEach((g,i)=>{let tris=null,at=NaN
  let solids=()=>{if(at===turnOf.minute)return tris
   at=turnOf.minute;tris=[];let [a,e,w,d0,d1]=HAND.minute,{o,r,t,n}=axes('minute',i),c=[];for(let q of [a,e])for(let s of [-w/2,w/2])for(let d of [d0,d1])c.push([o[0]+r[0]*q+t[0]*s+n[0]*d,base+r[1]*q+t[1]*s,o[1]+r[2]*q+t[2]*s+n[2]*d])
   for(let q of QUADS)for(let v of [[q[0],q[1],q[2]],[q[0],q[2],q[3]]]){let [A,B,C]=v.map(j=>c[j]),k=unit(cross([0,1,2].map(j=>B[j]-A[j]),[0,1,2].map(j=>C[j]-A[j])));tris.push([[...A,...B,...C],Math.abs(k[1])])}
   return tris}
  let [x,z]=g.at(0,-.5);onfoot.movers.push({x,z,r:2.2,solids})})
 // Whoever hangs from the minute hand or has the toes on it goes along with it, until it stands too steep to hold.
 let held=()=>{let h=onfoot.hero,l=h.grip||h.move?.grip;if(!walk||!l||l.beam||Math.abs(l.y-base)>2)return null
  for(let i=0;i<4;i++){let [a,e,w,d0,d1]=HAND.minute,{o,r,n}=axes('minute',i),x=l.x-o[0],y=l.y-base,z=l.z-o[1],q=x*r[0]+y*r[1]+z*r[2],d=x*n[0]+z*n[2]
   if(d>d0-.1&&d<d1+.1&&q>a-.1&&q<e+.1&&hypot(x-q*r[0]-d*n[0],y-q*r[1],z-q*r[2]-d*n[2])<w/2+.12)return {i,q,r}}
  return null}
 clock={hands,run(dt){
  if(!cycle9.checked)extra=(extra+dt/60)%1
  let on=held(),part=set(),q=Math.floor(part*4)
  if(on){let {r}=axes('minute',on.i);if(Math.abs(r[1])>.8)onfoot.drop();else{let d=r.map((v,k)=>(v-on.r[k])*on.q);if(hypot(...d)<.3)onfoot.bear(...d)}}
  if(seen!==null&&q!==seen&&hypot(person.x-X,person.z-Z)<140&&walk)strike(q);seen=q}}
 CITY.cityHallClock=clock
 {let older=CITY.step;CITY.step=(x,z,dt)=>{if(hypot(x-X,z-Z)<900)clock.run(dt);return older(x,z,dt)}} // this file runs before the one that makes CITY.step
 // two bells at a quarter, and one low stroke on the hour. In the street they are faint, up on the tower they are close by.
 function strike(q){
  let c=motorCtx;if(!c||c.state!=='running'||muted||paused||launching)return
  let loud=(onfoot.hero.y>base-24?.3:.09)*motor9.value/65/(1+.03*hypot(person.x-X,person.z-Z)),t=c.currentTime+.03
  for(let [tone,at] of q?[[659,0],[523,.7]]:[[165,0]])for(let [k,v,long] of [[.5,.5,3.2],[1,1,2.4],[1.19,.5,1.8],[1.5,.3,1.3],[2,.45,1.1],[2.7,.2,.6]]){
   let o=c.createOscillator(),g=c.createGain();if(!q)long*=1.6
   o.frequency.value=tone*k;g.gain.setValueAtTime(.0001,t+at);g.gain.exponentialRampToValueAtTime(Math.max(.0002,loud*v),t+at+.008);g.gain.exponentialRampToValueAtTime(.0001,t+at+long)
   o.connect(g).connect(c.destination);o.start(t+at);o.stop(t+at+long)}}}

// ================================================================ the Table Bay Hotel, 1997: cream walls under blue-grey roofs
const HOTELWALL=0xdfd0ae,HOTELTRIM=0xeee6d2,HOTELROOF=0x54677f
function tableBay(p){
 Y=gnd(3447,-1450);let f=grid(3450.7,-1448,.989,.1479)
 // the terraces and the low wings
 around(p,(x,z,l,nx,nz)=>{let big=l>5;strip('shell',x,z,l,nx,nz,-4,5.2,HOTELWALL,big?3:8,big?[4,.62,.7,3.6]:NOWIN,.4,5.2);ledge(x,z,l,nx,nz,4.7,.35,.25,HOTELTRIM);strip('shell',x,z,l,nx,nz,5.2,6,HOTELTRIM)})
 flat(p,5.2,0xb09a7c)
 let wing=(a,b,w,d,floors,rise)=>{let h=5.2+floors*3.15,[a0,a1,b0,b1]=[a-w/2,a+w/2,b-d/2,b+d/2]
  for(let [c,e,len,nx,nz] of [[a,b0,w,...f.at(0,-1)],[a,b1,w,...f.at(0,1)],[a0,b,d,...f.at(-1,0)],[a1,b,d,...f.at(1,0)]]){let [ox,oz]=f.at(0,0),[x,z]=f.at(c,e);nx-=ox;nz-=oz
   strip('shell',x,z,len,nx,nz,5.2,h,HOTELWALL,1,[3.9,.5,.35,2.45],hash(c,e),3.15);for(let y of [5.2+3.15,h-3.15,h])ledge(x,z,len,nx,nz,y-.25,.32,y===h?.75:.22,HOTELTRIM)
   // balconies with white railings on every second bay
   let n=Math.round(len/3.9);for(let i=1;i<n-1;i+=2)for(let k=1;k<floors-1;k++){let t=((i+.5)/n-.5)*len,X=x+t*nz,Z=z-t*nx;block(store('trim',X,Z),X+nx*.55,Z+nz*.55,Y+5.2+k*3.15-.1,.16,2.9,1.1,nx,nz,C3(HOTELTRIM),8,.3);panel(store('rail',X,Z),X+nx*1.05,Z+nz*1.05,Y+5.2+k*3.15,Y+6.25+k*3.15,2.9,nx,nz,C3(0xf4f3ee),NOWIN,[17,.3,0,0],1.05)}
   for(let i of [0,n-1]){let t=((i+.5)/n-.5)*len;let X=x+t*nz,Z=z-t*nx;block(store('trim',X,Z),X+nx*.1,Z+nz*.1,Y+5.2,h-5.2,.5,.3,nx,nz,C3(HOTELTRIM),8,.3,false)}}
  hip(f,a0-.8,a1+.8,b0-.8,b1+.8,h,rise,HOTELROOF,21,d*.42,d*.42)
  // a small turret on each corner
  for(let s of [-1,1])for(let t of [-1,1]){let [x,z]=f.at(a+s*(w/2-1.6),b+t*(d/2-1.6));turned('shell',x,z,[[2.3,h-3],[2.3,h+1.6],[2.75,h+1.7],[2.75,h+2]],8,HOTELTRIM,8,PI/8);turned('shell',x,z,[[2.75,h+2],[1.1,h+3.6],[.5,h+4],[.06,h+5.6]],8,HOTELROOF,8,PI/8)}
  return h}
 let [wa,wb]=f.back(3400.5,-1445.5),[ea,eb]=f.back(3494,-1457)
 wing(wa,wb,47,23,4,5.4);wing(ea,eb,48,22,4,5.4)
 let h=wing(0,0,54,21,5,6)
 // the middle has a gabled bay on both sides
 for(let s of [-1,1]){let b=s*11.6;box_('shell',f,3,b,5.2,13,h-4.4,2.6,HOTELWALL);let [x,z]=f.at(3,b+s*1.31),n=ahead(f,s);strip('shell',x,z,13,n[0],n[2],5.2,h+.8,HOTELWALL,1,[4.3,.66,.35,2.6],.2,3.15);box_('trim',f,3,b+s*.3,h+.7,14.2,.4,3.6,HOTELTRIM)
  face('shell',[at3(f,-3.9,b+s*1.4,h+1.1),at3(f,9.9,b+s*1.4,h+1.1),at3(f,3,b+s*1.4,h+5.2)],n,HOTELTRIM);{let [x,z]=f.at(3,b+s*1.43);opening(x,z,h+1.7,1.6,1.9,n[0],n[2],HOTELTRIM)}
  for(let t of [-1,1])face('shell',[at3(f,3+t*7.4,b+s*1.9,h+.9),at3(f,3+t*7.4,0,h+.9),at3(f,3,0,h+5.5),at3(f,3,b+s*1.9,h+5.5)],[f.ux*t*.6,1,f.uz*t*.6],HOTELROOF,21)}
 // the lounge at the north corner, a square turned on its point
 {let q=grid(3508.5,-1509.2,.707,.707);hip(q,-9,9,-9,9,6,4.2,HOTELROOF,21)}}

// ================================================================ shared by the buildings below
// a grid on a wall of another grid, with b into the building: side 0 is the front, 1 the back, 2 the low end of a, 3 the high end
const look=(f,a,b,side)=>{let [x,z]=f.at(a,b),[u,v]=[[f.ux,f.uz],[-f.ux,-f.uz],[f.uz,-f.ux],[-f.uz,f.ux]][side];return grid(x,z,u,v)}
const wallsOf=(f,a0,a1,b0,b1)=>[look(f,(a0+a1)/2,b0,0),look(f,(a0+a1)/2,b1,1),look(f,a0,(b0+b1)/2,2),look(f,a1,(b0+b1)/2,3)].map((g,i)=>({g,l:i<2?a1-a0:b1-b0,x:g.at(0,0)[0],z:g.at(0,0)[1],nx:g.uz,nz:-g.ux}))
// four walls and a flat top; `sides` picks the walls
function mass(f,a0,a1,b0,b1,y0,y1,colour,{type=8,win=NOWIN,fh=y1-y0,top=0x8b8d8c,sides=[0,1,2,3],seed=.3,kind='shell'}={}){
 let w=wallsOf(f,a0,a1,b0,b1);for(let i of sides)strip(kind,w[i].x,w[i].z,w[i].l,w[i].nx,w[i].nz,y0,y1,colour,type,win,seed,fh)
 if(top!==null)flat([[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>f.at(...q)),y1,top);return w}
// n equal bays along a wall of length l
const bays=(w,n,fn,ends=0)=>{for(let i=0;i<n;i++){let t=((i+.5)/n-.5)*(w.l-ends*2);fn(w.x-t*w.nz,w.z+t*w.nx,i,t)}}
const cornice=(w,y,h,d,colour)=>ledge(w.x,w.z,w.l,w.nx,w.nz,y,h,d,colour)
// a gabled wall, t thick, w wide: upright to y1 and then up to a point, with a coping
function gable(g,w,y0,y1,rise,t,colour,type,cope){
 if(y1>y0)box_('shell',g,0,t/2,y0,w,y1-y0,t,colour,type)
 let h=w/2;for(let [b,s] of [[0,-1],[t,1]])face('shell',[at3(g,-h,b,y1),at3(g,h,b,y1),at3(g,0,b,y1+rise)],ahead(g,s),colour,type)
 for(let s of [-1,1]){let k=h+.25,P=(x,b,y)=>at3(g,s*x,b,y),b0=-.22,b1=t+.2;face('shell',[P(k,b0,y1+.1),P(k,b1,y1+.1),P(0,b1,y1+rise+.35),P(0,b0,y1+rise+.35)],[g.ux*s*rise,h,g.uz*s*rise],cope)
  for(let [b,d] of [[b0,-1],[b1,1]])face('trim',[P(k,b,y1+.1),P(0,b,y1+rise+.35),P(0,b,y1+rise-.15),P(k,b,y1-.35)],ahead(g,d),cope)}}

// single stones of other tones in a wall of blocks, for close up: `n` to a square metre, between y0 and y1
function stones(w,y0,y1,n,tones,skip=()=>false){
 let k=Math.round(w.l*(y1-y0)*n);for(let i=0;i<k;i++){let u=hash(i*1.7+w.x,w.z),v=hash(w.z+i,w.x*1.3+i),t=(u-.5)*(w.l-.9),y=y0+Math.floor(v*(y1-y0)/.42)*.42;if(skip(t,y))continue
  let b=.45+.5*hash(i,u),o=.015+.02*hash(v,i),x=w.x-t*w.nz+w.nx*o,z=w.z+t*w.nx+w.nz*o,P=(s,h)=>[x-s*w.nz,Y+h,z+s*w.nx];face('trim',[P(-b/2,y),P(b/2,y),P(b/2,y+.38),P(-b/2,y+.38)],[w.nx,0,w.nz],tones[Math.floor(hash(u*9,i)*tones.length)])}}
// a thin moulding that follows the head of an opening: round, or pointed
function hood(x,z,y,w,h,nx,nz,colour,pointed=false,d=.2){
 let r=w/2+.22,P=(u,v,o)=>[x+u*nz+o*nx,Y+y+v,z-u*nx+o*nz],n=8,at=i=>{if(!pointed){let t=PI*i/n;return [r*cos(t),h-w/2+r*sin(t)]}let q=w+.22,s=h-w*.866,e=Math.acos(w/2/q),j=i<=n/2?i:n-i,t=e*j/(n/2),u=q*cos(t)-w/2;return [i<=n/2?u:-u,s+q*sin(t)]}
 for(let i=0;i<n;i++){let [a,b]=[at(i),at(i+1)],m=[(a[0]+b[0])/2,(a[1]+b[1])/2-(h-w*.6)],l=hypot(...m)||1,o=[m[0]/l,m[1]/l],e=[.17*o[0],.17*o[1]]
  face('trim',[P(...a,d),P(...b,d),P(b[0]+e[0],b[1]+e[1],d),P(a[0]+e[0],a[1]+e[1],d)],[nx,0,nz],colour);face('trim',[P(a[0]+e[0],a[1]+e[1],0),P(b[0]+e[0],b[1]+e[1],0),P(b[0]+e[0],b[1]+e[1],d),P(a[0]+e[0],a[1]+e[1],d)],[o[0]*nz,o[1],-o[0]*nx],colour)}}
// stone bars in a pointed window: uprights, and round lights in its head
function tracery(x,z,y,w,h,nx,nz,colour,n=3,o=.16){
 let g=grid(x,z,-nz,nx),s=h-w*.866,P=(u,v)=>at3(g,u,-o,y+v);for(let i=1;i<n;i++){let u=(i/n-.5)*w;bar(P(u,0),P(u,s+w*.18),.13,colour)}
 for(let i=0;i<n;i++){let c=((i+.5)/n-.5)*w,r=w/n/2;for(let k=0;k<4;k++){let a=k*PI/4,b=a+PI/4;bar(P(c+r*cos(a),s-r*.2+r*sin(a)),P(c+r*cos(b),s-r*.2+r*sin(b)),.11,colour)}}
 let R=w*.17;for(let k=0;k<8;k++){let a=k*PI/4,b=a+PI/4;bar(P(R*cos(a),s+w*.42+R*sin(a)),P(R*cos(b),s+w*.42+R*sin(b)),.11,colour)}}
const cross_=(f,a,b,y,h,colour)=>{box_('trim',f,a,b,y,.17,h,.17,colour);box_('trim',f,a,b,y+h*.62,h*.6,.17,.17,colour)}

// ================================================================ St George's Cathedral, designed by Herbert Baker, 1901 on: sandstone of Table Mountain under red tiles
// a runs along the nave towards the choir; the transept with the great window faces Wale Street
const CATH=grid(3182.9,986.6,.757,.653),SAND=0xa88f6a,DRESSED=0xb9a583,TILES=0x7d5243,ROUGH=[0x8f7552,0x7a6148,0xc0a678,0x9c8a6e,0xb58f5e,0x85705a]
function cathedral(p){
 let f=CATH;Y=gnd(...f.at(0,0))
 let AISLE=7.6,EAVES=14.6,m=-1,r=5.7,rise=6.3,ta=-1.9
 let butt=(x,z,nx,nz,y0,y1,w=.8,d=.8)=>{block(store('trim',x,z),x+nx*d/2,z+nz*d/2,Y+y0,(y1-y0)*.62,w,d,-nz,nx,C3(SAND),20,.3);block(store('trim',x,z),x+nx*d*.3,z+nz*d*.3,Y+y0+(y1-y0)*.62,(y1-y0)*.38,w,d*.6,-nz,nx,C3(SAND),20,.3)}
 let porch=(a,b)=>b<-15.1&&a>-7.95&&a<4.3
 around(p,(x,z,l,nx,nz)=>{if(porch(...f.back(x,z)))return
  strip('shell',x,z,l,nx,nz,-4,AISLE,SAND,20);ledge(x,z,l,nx,nz,AISLE-.35,.4,.25,DRESSED);ledge(x,z,l,nx,nz,.6,.3,.18,DRESSED)
  if(l<2.6)return;let w={x,z,l,nx,nz},n=Math.max(1,Math.round(l/4.2)),lights=(t,y)=>{let k=((t/l+.5)*n%1-.5)*l/n;return Math.abs(k)<1&&y>1.8&&y<5.8}
  stones(w,-.2,AISLE-.8,.75,ROUGH,lights);bays(w,n,(X,Z)=>{hood(X,Z,2.6,.75,2.7,nx,nz,DRESSED,true,.17);block(store('trim',X,Z),X+nx*.1,Z+nz*.1,Y+2.38,.2,1.25,.3,nx,nz,C3(DRESSED),8,.3)})
  // the pierced parapet along the roof of the aisle
  strip('rail',x-nx*.12,z-nz*.12,l,nx,nz,AISLE+.05,AISLE+.85,DRESSED,17);ledge(x,z,l,nx,nz,AISLE+.82,.18,.14,DRESSED)
  bays(w,n,(X,Z)=>opening(X,Z,2.6,.75,2.7,nx,nz,DRESSED,{round:'point',nxw:1,nyw:4,bar:0x3b3a38,rim:.2}))
  for(let i=1;i<n;i++){let t=(i/n-.5)*l;butt(x+t*nz,z-t*nx,nx,nz,-.5,AISLE-.6)}})
 flat(p.filter(q=>!porch(...f.back(...q))),AISLE-.3,0x7b746b)
 // the high walls, and windows with tracery between shallow buttresses
 let high=(w,n)=>{cornice(w,EAVES-.4,.4,.3,DRESSED);stones(w,AISLE+.9,EAVES-.7,.6,ROUGH,t=>Math.abs((t/w.l+.5)*n%1-.5)*w.l/n<1.75);bays(w,n,(x,z)=>{opening(x,z,AISLE+1.3,2.5,4.7,w.nx,w.nz,DRESSED,{round:'point',nxw:6,nyw:9,bar:0x4a4640,rim:.4});tracery(x,z,AISLE+1.3,2.5,4.7,w.nx,w.nz,DRESSED,3);hood(x,z,AISLE+1.3,2.9,5.05,w.nx,w.nz,DRESSED,true,.2)});strip('rail',w.x+w.nx*.1,w.z+w.nz*.1,w.l,w.nx,w.nz,EAVES,EAVES+.75,DRESSED,17);cornice(w,EAVES+.72,.16,.22,DRESSED);for(let i=0;i<=n;i++){let t=(i/n-.5)*(w.l-1);butt(w.x-t*w.nz,w.z+t*w.nx,w.nx,w.nz,AISLE-.4,EAVES-.5,.9,.7)}}
 for(let [a0,a1,n] of [[-27.4,ta-r,4],[ta+r,27,5]]){let w=mass(f,a0,a1,m-r,m+r,AISLE-.5,EAVES,SAND,{type:20,top:null,sides:[0,1]});high(w[0],n);high(w[1],n)}
 for(let [b0,b1,n] of [[-15.1,m-r,2],[m+r,13.8,2]]){let w=mass(f,ta-r,ta+r,b0,b1,AISLE-.5,EAVES,SAND,{type:20,top:null,sides:[2,3]});high(w[2],n);high(w[3],n)}
 hip(f,-27.3,27,m-r-.3,m+r+.3,EAVES,rise,TILES,11,0,0);hip(f,ta-r-.3,ta+r+.3,-15,13.7,EAVES,rise,TILES,11,0,0)
 // the round end behind the altar
 for(let i=0;i<8;i++){let P=(i,r,y)=>at3(f,27+r*sin(i*PI/8),m-r*cos(i*PI/8),y),u=(i+.5)*PI/8,n=[f.ux*sin(u)+f.uz*cos(u),0,f.uz*sin(u)-f.ux*cos(u)],q=f.at(27+r*.981*sin(u),m-r*.981*cos(u))
  face('shell',[P(i,r,AISLE-.5),P(i+1,r,AISLE-.5),P(i+1,r,EAVES),P(i,r,EAVES)],n,SAND,20);face('shell',[P(i,r+.3,EAVES),P(i+1,r+.3,EAVES),at3(f,27,m,EAVES+rise)],[n[0],1,n[2]],TILES,11);if(i%2)opening(...q,AISLE+1.3,1.1,4.6,n[0],n[2],DRESSED,{round:'point',nxw:2,nyw:4,bar:0xb3a180});ledge(...q,2.25,n[0],n[2],EAVES-.4,.4,.3,DRESSED)}
 // the parapet around the low walk of the choir carries small pinnacles
 around(p,(x,z,l,nx,nz,[X,Z])=>{let [a]=f.back(X,Z);if(a>20){let [q,s]=[X-nx*.4,Z-nz*.4];turned('trim',q,s,[[.42,AISLE-.4],[.42,AISLE+1],[.55,AISLE+1.1],[.03,AISLE+2]],4,DRESSED)}})
 // ---- the transept towards Wale Street
 {let g=look(f,ta,-15.5,0),n=[g.uz,-g.ux],q=(a,b=0)=>g.at(a,b)
  gable(g,9.8,-1,EAVES+1,8,1.4,SAND,20,DRESSED)
  for(let s of [-1,1]){box_('shell',g,s*5.7,.7,-1,2.3,17.5,3.2,SAND,20);box_('trim',g,s*5.7,-1.2,-1,1.5,12.5,1,SAND,20);hip(g,s*5.7-1.25,s*5.7+1.25,-1,2.4,16.5,1.9,DRESSED,8);furniture.push([...g.at(s*5.7,-.65),...g.at(s*5.7,1.2),1.12,false])}
  opening(...q(0),7.7,6.1,9.4,...n,0x8d7550,{round:'point',glass:false,dark:0x3a3128,rim:.55});{let [x,z]=q(0,-.08);opening(x,z,8.1,5.1,8.5,...n,DRESSED,{round:'point',nxw:15,nyw:16,bar:0x39352f,rim:.15});tracery(x,z,8.1,5.1,8.5,...n,DRESSED,5,.2);hood(...q(0),7.7,6.9,10.1,...n,DRESSED,true,.32)}
  {let W={x:g.at(0,0)[0],z:g.at(0,0)[1],l:9.8,nx:n[0],nz:n[1]};stones(W,.4,EAVES+.6,.7,ROUGH,(t,y)=>Math.abs(t)<3.6&&y>7||Math.abs(t)<5.1&&y<7.6||Math.abs(t)>4.4);for(let s of [-1,1])for(let [b,y1] of [[-.92,17],[-1.72,11.8]]){let [x,z]=g.at(s*5.7,b);stones({x,z,l:b<-1?1.5:2.3,nx:n[0],nz:n[1]},.2,y1-.6,1.1,ROUGH)}}
  for(let s of [-1,1]){for(let y of [4.6,8.4,12.2])box_('trim',g,s*5.7,-.55,y,2.6,.28,2.4,DRESSED);turned('trim',...q(s*5.7,.6),[[.5,18.2],[.4,18.8],[.5,18.9],[.03,20.6]],8,DRESSED);for(let y of [9,13.4])opening(...q(s*5.7,-.92),y,.34,1.9,...n,DRESSED,{round:'point',glass:false,dark:0x201a14,rim:.14})}
  cross_(g,0,.4,EAVES+9.2,1.9,DRESSED);for(let i=0;i<7;i++)for(let s of [-1,1])box_('trim',g,s*(4.5-i*.62),-.3,EAVES+1.6+i*1,.34,.34,.34,DRESSED) // small knobs up the edge of the gable
  rose(...q(0),EAVES+4.6,.75,n,DRESSED,6)
  // the round porch, two doors under a pierced parapet, and its steps
  let c=[[-5.2,0],[-5.1,-1.5],[-3.5,-3.3],[0,-4.1],[3.5,-3.3],[5.1,-1.5],[5.2,0]].map(v=>g.at(...v))
  around(c,(x,z,l,nx,nz)=>{if(nx*n[0]+nz*n[1]<-.5)return;strip('shell',x,z,l,nx,nz,-4,6.3,SAND,20);ledge(x,z,l,nx,nz,5.9,.35,.3,DRESSED);ledge(x,z,l,nx,nz,7.35,.25,.2,DRESSED);let k=Math.round(l/.55);for(let i=0;i<k;i++){let t=((i+.5)/k-.5)*l;block(store('trim',x,z),x+t*nz-nx*.1,z-t*nx-nz*.1,Y+6.2,1.2,.22,.22,nx,nz,C3(DRESSED),8,.3,false)}
   if(l>3.3)opening(x,z,.5,2.3,4.7,nx,nz,DRESSED,{round:'point',glass:false,dark:0x1d1712,rim:.35});if(l>3.3){hood(x,z,.5,3,5.05,nx,nz,DRESSED,true,.24);let h=grid(x,z,-nz,nx);for(let s of [-1,1]){box_('trim',h,s*.56,-.14,.5,1.06,3.3,.08,0x4a3120);for(let y of [1.1,2.9])box_('trim',h,s*.56,-.2,y,.95,.09,.05,0x1d1b19);for(let e of [1.25,1.5])column(h,s*e,-.22-(e-1.25)*.6,.4,3.6,.09,DRESSED,8)}}stones({x,z,l,nx,nz},.2,5.7,1,ROUGH,t=>Math.abs(t)<1.7&&l>3.3)})
  flat(c,6.3,0x7b746b);for(let i=0;i<4;i++)box_('trim',g,0,-3.3-i*.18,-.5,7.6+i*.7,.95-i*.2,2+i*.6,0x9b8a6c)
  // lanterns by the doors, and the notice board
  for(let s of [-1,1]){let [x,z]=g.at(s*2.6,-4.3);turned('trim',x,z,[[.06,3],[.2,3.1],[.24,3.7],[.05,4]],6,0x24211d)}
  box_('trim',g,8.6,-3.4,-.3,.1,2.3,.1,0x2a2622);box_('trim',g,10.8,-3.4,-.3,.1,2.3,.1,0x2a2622);box_('trim',g,9.7,-3.4,.9,2.3,1.3,.12,0x3b2c22);box_('trim',g,9.7,-3.47,1,2,1.1,.05,0xe8e2d2)}
 // ---- the transept towards the garden, with the rose window
 {let g=look(f,ta,14.1,1),n=[g.uz,-g.ux];gable(g,11,AISLE-1,EAVES+.8,7.4,1,SAND,20,DRESSED);rose(...g.at(0,0),EAVES-.6,2.4,n,DRESSED,16);stones({x:g.at(0,0)[0],z:g.at(0,0)[1],l:11,nx:n[0],nz:n[1]},AISLE,EAVES+.8,.7,ROUGH,(t,y)=>Math.abs(t)<3.1);cross_(g,0,.5,EAVES+8.3,1.7,DRESSED);for(let a of [-2.2,0,2.2])opening(...g.at(a,0),AISLE+.6,.8,2.4,...n,DRESSED,{round:'point',nxw:1,nyw:3})}
 // ---- the end of the nave
 {let g=look(f,-27.7,m,2),n=[g.uz,-g.ux];gable(g,10.6,AISLE-1,EAVES+.8,7.4,1,SAND,20,DRESSED);for(let [a,w,h] of [[-2.7,1.6,5],[0,2,6.2],[2.7,1.6,5]])opening(...g.at(a,0),AISLE+.6,w,h,...n,DRESSED,{round:'point',nxw:w>1.8?6:4,nyw:12,bar:0x4a4640});for(let [a,w,h] of [[-2.7,1.6,5],[0,2,6.2],[2.7,1.6,5]]){tracery(...g.at(a,0),AISLE+.6,w,h,...n,DRESSED,2);hood(...g.at(a,0),AISLE+.6,w+.3,h+.3,...n,DRESSED,true)}stones({x:g.at(0,0)[0],z:g.at(0,0)[1],l:10.6,nx:n[0],nz:n[1]},AISLE,EAVES+.8,.7,ROUGH,t=>Math.abs(t)<3.9);cross_(g,0,.5,EAVES+8.3,1.7,DRESSED);for(let s of [-1,1]){box_('shell',g,s*5.5,.6,-1,1.7,17,2.2,SAND,20);hip(g,s*5.5-.9,s*5.5+.9,-.6,1.8,16,1.5,DRESSED,8)}}
}
// a wheel of stained glass
function rose(x,z,y,r,n,stone,petals){let P=(q,t,o)=>[x-q*cos(t)*n[1]+n[0]*o,Y+y+q*sin(t),z+q*cos(t)*n[0]+n[1]*o],disc=(q,o,c)=>face('trim',Array.from({length:20},(_,i)=>P(q,i*PI/10,o)),[n[0],0,n[1]],c)
 disc(r+.35,.08,stone);disc(r,.12,0x241d1d);let tones=[0x8a2f3a,0x2d4a86,0x7a6a9a,0x2f6a78];for(let i=0;i<petals;i++){let u=i*2*PI/petals,w=PI/petals*.72;face('trim',[P(r*.36,u-w*.7,.16),P(r*.36,u+w*.7,.16),P(r*.9,u+w,.16),P(r*.97,u,.16),P(r*.9,u-w,.16)],[n[0],0,n[1]],tones[i%4])}disc(r*.24,.18,0x9a3038)}
// the bell tower that stands by itself, tapering towards the open top
function bellTower(p){let [x,z]=p.reduce(([a,b],q)=>[a+q[0]/p.length,b+q[1]/p.length],[0,0]);Y=gnd(x,z);let turn=Math.atan2(CATH.uz,CATH.ux)+PI/8,cos8=.924
 turned('shell',x,z,[[4.35,-4],[4.2,1],[3.45,19.5]],8,SAND,20,turn);turned('shell',x,z,[[3.45,19.5],[4.2,20],[4.2,20.7],[3.7,20.8],[.05,22.2]],8,[0x4c4138,0x4c4138,0x6d665c,0xb9b4a6],8,turn)
 for(let i=0;i<8;i++){let u=turn+PI/8+i*PI/4,n=[cos(u),sin(u)];for(let y of [5,10.5,15.4]){let r=(4.2-.75*(y+1)/18.5)*cos8;opening(x+r*n[0],z+r*n[1],y,.5,2.6,...n,DRESSED,{round:'point',glass:false,rim:.16})}{let r=3.98*cos8,m={x:x+r*n[0],z:z+r*n[1],l:2.9,nx:n[0],nz:n[1]};stones(m,.4,4.6,1,ROUGH)}for(let y of [9.4,14.4,18.9])block(store('trim',x,z),x+(4.24-.75*(y+1)/18.5)*cos8*n[0],z+(4.24-.75*(y+1)/18.5)*cos8*n[1],Y+y,.25,3,.3,...n,C3(DRESSED),8,.3);let e=turn+i*PI/4;block(store('trim',x,z),x+3.9*cos(e),z+3.9*sin(e),Y-.5,9,.9,.8,cos(e),sin(e),C3(SAND),20,.3)}}

// ================================================================ the South African Museum, 1897, with the planetarium and the whale hall behind it
const MUSEUM=grid(2802,1403,.747,.665),BUTTER=0xe4d096,WHITE=0xf1ede0,CONCRETE=0xb8ad97,GREY=0x5e6670
function museum(p){
 let f=MUSEUM;Y=gnd(...f.at(0,3));let EAVES=11.6,MID=5.9
 // the plain parts follow the map
 around(p,(x,z,l,nx,nz)=>{let [a,b]=f.back(x,z);if(b<4.4&&a>-24.6&&a<25||a>24.4&&b<17)return
  let old=a>23&&b<50,h=old?8.6:9;strip('shell',x,z,l,nx,nz,-4,h,old?BUTTER:a<-30?CONCRETE:0xd9d4c8);ledge(x,z,l,nx,nz,h-.4,.45,.33,old?WHITE:a<-30?CONCRETE:0xe5e1d6)
  if(old&&l>4)bays({x,z,l,nx,nz},Math.round(l/4.6),(X,Z)=>opening(X,Z,2.2,1.9,4.4,nx,nz,WHITE,{bar:0x5b2f2a}))
  else if(l>6)for(let y of [1.5,5.3])strip('trim',x+nx*.05,z+nz*.05,l*.86,nx,nz,y,y+1.9,CONCRETE,19,[Math.round(l/1.4),2,.06,.3])})
 flat(p.filter(q=>{let [a,b]=f.back(...q);return b>4||a<-23||a>25}),8.4,0x8d8c88)
 // ---- the old front: yellow plaster with white dressings under slate
 let white=(x,z,nx,nz,y0,y1,w=.6,d=.3)=>block(store('trim',x,z),x+nx*d/2,z+nz*d/2,Y+y0,y1-y0,w,d,nx,nz,C3(WHITE),8,.3)
 let lines=w=>{cornice(w,-.5,1.3,.16,WHITE);cornice(w,MID-.3,.5,.3,WHITE);cornice(w,EAVES-1.5,.25,.2,WHITE);cornice(w,EAVES-.7,.3,.4,WHITE);cornice(w,EAVES-.4,.45,.75,WHITE)}
 // below three narrow lights side by side with a small one over each, above a tall round-headed window over a panel
 let bay=(x,z,nx,nz)=>{let g=grid(x,z,-nz,nx),W=0x4b2a26;box_('trim',g,0,-.06,1.1,2.9,3.4,.12,WHITE);for(let e of [-.88,0,.88]){let q=g.at(e,-.12);opening(...q,1.35,.66,1.85,nx,nz,WHITE,{round:false,bar:W,nxw:1,nyw:2,rim:0});opening(...q,3.4,.66,.8,nx,nz,WHITE,{round:false,bar:W,nxw:1,nyw:1,rim:0})}box_('trim',g,0,-.16,.95,3.1,.2,.34,WHITE);box_('trim',g,0,-.16,4.45,3.1,.2,.34,WHITE)
  opening(x,z,MID+1.05,1.9,3.35,nx,nz,WHITE,{bar:W,nxw:4,nyw:6});hood(x,z,MID+1.05,2.2,3.5,nx,nz,WHITE);box_('trim',g,0,-.18,MID+.8,2.6,.2,.36,WHITE);for(let e of [-.8,-.4,0,.4,.8])box_('trim',g,e,-.1,MID+.2,.16,.6,.16,WHITE)
  block(store('trim',x,z),x+nx*.16,z+nz*.16,Y+MID+4.2,.55,.4,.32,nx,nz,C3(WHITE),8,.3)}
 for(let [a0,a1,sides] of [[-24,-5.4,[0,2]],[5.4,24.7,[0,3]]]){let w=mass(f,a0,a1,3.8,17.5,-4,EAVES,BUTTER,{top:null});for(let i of sides){lines(w[i]);let n=i?3:4;bays(w[i],n,(x,z)=>bay(x,z,w[i].nx,w[i].nz));for(let j=0;j<=n;j++)for(let e of [-.45,.45]){let t=(j/n-.5)*(w[i].l-1.6)+e;for(let [y0,y1] of [[.8,MID-.3],[MID+.2,EAVES-1.5]])white(w[i].x-t*w[i].nz,w[i].z+t*w[i].nx,w[i].nx,w[i].nz,y0,y1,.5)}for(let y of [1.4,2.2,3,3.8,4.6])cornice(w[i],y,.09,.07,WHITE);let m=Math.round(w[i].l/.55);for(let j=0;j<m;j++){let t=((j+.5)/m-.5)*w[i].l;block(store('trim',w[i].x,w[i].z),w[i].x-t*w[i].nz+w[i].nx*.3,w[i].z+t*w[i].nx+w[i].nz*.3,Y+EAVES-.98,.27,.24,.5,w[i].nx,w[i].nz,C3(WHITE),8,.3)}for(let j=0;j<=n;j++)for(let e of [-.45,.45]){let t=(j/n-.5)*(w[i].l-1.6)+e;for(let y of [MID-.55,EAVES-1.8])block(store('trim',w[i].x,w[i].z),w[i].x-t*w[i].nz+w[i].nx*.2,w[i].z+t*w[i].nx+w[i].nz*.2,Y+y,.3,.68,.46,w[i].nx,w[i].nz,C3(WHITE),8,.3)}}lines(w[1])}
 hip(f,-24.6,25.3,3.3,18,EAVES,5.4,GREY);mass(f,-5,5,17,38.5,-4,EAVES,BUTTER,{top:null});hip(f,-5.6,5.6,10,39,EAVES,5.2,GREY,11,0,5.6)
 // ventilators and an iron cresting on the ridge
 for(let a of [-20.5,-15,15.5,21]){let [x,z]=f.at(a,10.65);turned('trim',x,z,[[.35,EAVES+4.6],[.3,EAVES+6],[.62,EAVES+6.1],[.05,EAVES+6.8]],8,WHITE)}
 for(let s of [-1,1]){let [x,z]=f.at(s*13.6,10.65);strip('rail',x,z,15,f.uz,-f.ux,EAVES+5.35,EAVES+6.1,0x2d3236,17)}
 // long skylights along the ridges
 for(let [a0,a1,b0,b1,y] of [[-17,-6,9.1,12.2,4.4],[6,18,9.1,12.2,4.4],[-1.5,1.5,19,33,3.95]])hip(f,a0,a1,b0,b1,EAVES+y,1.25,0xd9c48e,21,.1,.1)
 // the middle: three arches below, three tall windows above, a steep roof cut off flat with an iron railing on top
 {let w=mass(f,-5.6,5.6,.1,16,-4,EAVES+.3,BUTTER,{top:null});for(let i of [0,2,3])lines(w[i]);let {nx,nz}=w[0],q=a=>f.at(a,.1)
  for(let a of [-3.1,0,3.1]){opening(...q(a),.4,2.2,4.7,nx,nz,WHITE,{bar:0x23211f,nxw:2,nyw:3});opening(...q(a),MID+.8,1.7,3.3,nx,nz,WHITE,{round:false,bar:0x4b2a26,nyw:3});let g=look(f,a,-.1,0);face('trim',[at3(g,-1.25,-.25,MID+4.35),at3(g,1.25,-.25,MID+4.35),at3(g,0,-.25,MID+5)],[nx,0,nz],WHITE)}
  for(let a of [-5.1,-4.55,-1.55,1.55,4.55,5.1])for(let [y0,y1] of [[.8,MID-.3],[MID+.2,EAVES-1.5]])white(...q(a),nx,nz,y0,y1,.5,.4)
  let y0=EAVES+.3,y1=EAVES+7.4,A=[[-6,-.4],[6,-.4],[6,11.6],[-6,11.6]],B=[[-2.6,3],[2.6,3],[2.6,8.2],[-2.6,8.2]],o=[ahead(f,-1),aside(f,1),ahead(f,1),aside(f,-1)];for(let i=0;i<4;i++){let j=(i+1)%4;face('shell',[at3(f,...A[i],y0),at3(f,...A[j],y0),at3(f,...B[j],y1),at3(f,...B[i],y1)],[o[i][0],.5,o[i][2]],GREY,11)}
  box_('shell',f,0,5.6,y1,5.8,.3,5.8,WHITE);for(let r of wallsOf(f,-2.7,2.7,2.9,8.3)){strip('rail',r.x,r.z,r.l,r.nx,r.nz,y1+.3,y1+1.4,WHITE,17);}for(let [a,b] of B)turned('trim',...f.at(a,b),[[.14,y1+.3],[.12,y1+1.9],[.2,y1+2],[.02,y1+2.9]],6,WHITE)
  for(let a of [-3.1,0,3.1]){hood(...q(a),.4,2.5,4.85,nx,nz,WHITE,false,.26);let g=look(f,a,.1,0);box_('trim',g,0,-.22,5.05,.42,.7,.44,WHITE);for(let e of [-1.35,1.35])column(g,e,-.3,.3,3.7,.14,WHITE,8);for(let e of [-.95,-.32,.32,.95])box_('trim',g,e,-.14,MID+.2,.18,.55,.18,WHITE)}
  for(let a of [-5.4,5.4])for(let [r,y] of [[.62,EAVES+.75]])turned('trim',...f.at(a,-.2),[[.3,y],[.16,y+.3],[r*.7,y+.9],[r*.5,y+1.3],[.04,y+1.9]],8,WHITE)
  // iron flowers on the corners of the flat top, and flag poles on the front
  for(let [a,b] of B){let [x,z]=f.at(a,b);turned('trim',x,z,[[.05,y1+2.8],[.04,y1+4]],5,0x2d3236);for(let u of [0,PI/2])bar([x-.32*cos(u),Y+y1+3.5,z-.32*sin(u)],[x+.32*cos(u),Y+y1+3.5,z+.32*sin(u)],.05,0x2d3236)}
  // the scrolled dormer in the middle of the roof
  let g=look(f,0,.1,0);box_('shell',g,0,1.1,EAVES+.2,5.4,.9,2.4,WHITE);box_('shell',g,0,1.2,EAVES+1.1,3.6,3,2.2,WHITE);for(let a of [-1,0,1])opening(...g.at(a,.1),EAVES+1.5,.62,2,nx,nz,WHITE,{nxw:1,nyw:2,rim:.1});box_('trim',g,0,1.1,EAVES+4.1,4.2,.35,2.6,WHITE);gable(look(g,0,.1,0),3.4,0,EAVES+4.45,1.3,2,WHITE,8,WHITE)
  for(let s of [-1,1]){face('trim',[at3(g,s*1.8,.15,EAVES+1.1),at3(g,s*2.7,.15,EAVES+1.1),at3(g,s*2.5,.15,EAVES+1.9),at3(g,s*2,.15,EAVES+2.4),at3(g,s*1.8,.15,EAVES+3.4)],ahead(g,-1),WHITE)}}
 for(let i=0;i<5;i++)box_('trim',f,0,-.5-i*.38,-.6,10.5+i*.8,.95-i*.18,.8,0xc9c0ae)
 // white pillars with lanterns on both sides of the walk to the steps
 for(let a of [-9.5,9.5]){let [x,z]=f.at(a,-7);box_('trim',f,a,-7,-.4,.85,2.4,.85,WHITE);box_('trim',f,a,-7,2,1.1,.2,1.1,WHITE);turned('trim',x,z,[[.07,2.2],[.07,3],[.2,3.05],[.3,3.7],[.34,3.75],[.05,4.15]],6,0x24302c);furniture.push([x,z,x,z,.5,false])}
 // ---- the planetarium: a drum of concrete under a dome of dark ribs
 {let [x,z]=f.at(-36.7,11.6);turned('shell',x,z,[[8.6,-4],[8.6,5],[9.6,5.1],[9.6,8.8],[8.5,8.9]],36,CONCRETE,8);let R=8.4,prof=Array.from({length:8},(_,i)=>[Math.max(.02,R*cos(i*PI/14)),8.8+R*.84*sin(i*PI/14)]);turned('shell',x,z,prof,36,0x4e4540,8)
  for(let i=0;i<36;i++){let u=i*PI/18;for(let k=1;k<7;k++){let [r0,y0]=prof[k-1],[r1,y1]=prof[k],P=(r,y,o,s)=>[x+(r+o)*cos(u)-s*.05*sin(u),Y+y+o*.6,z+(r+o)*sin(u)+s*.05*cos(u)];face('trim',[P(r0,y0,.12,-1),P(r0,y0,.12,1),P(r1,y1,.12,1),P(r1,y1,.12,-1)],[cos(u),.6,sin(u)],0x6b605a)}}
  turned('trim',x,z,[[.9,15.8],[.8,16.2],[.02,16.3]],12,0xcfcac0)}
 // ---- the halls at the back
 mass(f,-45,-31,27.5,49.5,8,11,CONCRETE,{type:3,win:[5,.8,.8,2.2],top:0xc9bda8});mass(f,-45,-31.3,54,76,8,10.6,CONCRETE,{top:0x8a8d8f});mass(f,-24.6,-12.7,21.2,35.6,8,10,0xd9d4c8,{top:0xd6cbba});mass(f,-25,-8,36.5,49,8,9.4,0xd9d4c8,{top:null});hip(f,-25.4,-7.6,36.2,49.3,9.4,3.6,GREY);mass(f,-19,-14,40.5,45,11.4,13.1,0xd9c48e,{top:0xe8d9a8})
 {let w=mass(f,-23.9,24.6,50.5,75.6,8,15.5,0xe0d6c8,{top:0xdccfc0});for(let v of w)cornice(v,15.3,.6,.25,0xeae3d8);mass(f,-23.4,24.1,60,65.5,15.5,15.9,0xf3efe8,{top:0xf5f2ec})}
 mass(f,18.4,30.4,18.6,45.6,8.4,9,WHITE,{top:null});hip(f,18,30.9,18.2,46,9,2.6,0xdcc387,21)}

// ================================================================ Mutual Heights, 1939: a stepped tower of granite with sharp vertical windows
// Its published height is 84 m to the roof of the tower.
const MUTUAL=grid(3464.05,904.9,.752,.66),GRANITE=0xb9aa90,PINK=0xb4988a
function mutual(p){
 let f=MUTUAL;Y=gnd(...f.at(0,20));let [M1,M2,M3,M4]=[53,60.5,68,77.5],A=16.7
 // a window bay that stands out like the edge of a prism, with a pointed head
 let prism=(x,z,nx,nz,y0,y1,w=1.7,d=.7)=>{let P=(t,o,y)=>[x-t*nz+o*nx,Y+y,z+t*nx+o*nz],n=Math.round((y1-y0)/3.3);for(let s of [-1,1]){glazed('shell',[P(s*w/2,.02,y0),P(0,d,y0),P(0,d,y1),P(s*w/2,.02,y1)],[nx-s*nz*.6,0,nz+s*nx*.6],2,n*2,0x7d776c,.09);face('trim',[P(s*w/2,.02,y1),P(0,d,y1),P(0,.02,y1+1.5)],[nx-s*nz,.6,nz+s*nx],0x8b8272);face('trim',[P(s*w/2,.02,y0),P(0,d,y0),P(0,.02,y0-1)],[nx-s*nz,-.6,nz+s*nx],0x8b8272)}
  for(let s of [-1,1])block(store('trim',x,z),x-s*(w/2+.16)*nz,z+s*(w/2+.16)*nx,Y+y0-.6,y1-y0+2,.3,.26,nx,nz,C3(0xc9bca4),8,.3,false)}
 let along=(w,n,y0,y1,ends=1,ww)=>bays(w,n,(x,z)=>prism(x,z,w.nx,w.nz,y0,y1,ww),ends)
 // the main block; the fronts to the three streets carry the prisms
 let w=mass(f,-A,A,0,52.5,-4,M1,GRANITE,{type:20,top:0xb5b2aa})
 for(let v of w){strip('shell',v.x+v.nx*.12,v.z+v.nz*.12,v.l+.24,v.nx,v.nz,-4,10,PINK);cornice(v,10,1.7,.3,0xc2b295);cornice(v,11.7,.25,.45,GRANITE);cornice(v,M1-.5,.7,.25,0xc9bca4);cornice(v,M1-3,.25,.15,0xc9bca4)}
 // the frieze about the history of the country, one of the longest in the world, as plain shapes
 for(let v of w.slice(0,3)){let n=Math.round(v.l/.9);for(let i=0;i<n;i++){let t=((i+.5)/n-.5)*v.l;block(store('trim',v.x,v.z),v.x-t*v.nz+v.nx*.3,v.z+t*v.nx+v.nz*.3,Y+10.15,.7+hash(i,v.l)*.65,.25+hash(v.l,i)*.45,.16,v.nx,v.nz,C3(0xd0c2a6),8,.3,false)}
  bays(v,Math.round(v.l/4.4),(x,z,i,t)=>{if(v!==w[0]||Math.abs(t)>4.5){opening(x+v.nx*.12,z+v.nz*.12,.3,2.6,4,v.nx,v.nz,0x5a4a42,{round:false,nxw:2,nyw:3,bar:0x5a5148,rim:.15});opening(x+v.nx*.12,z+v.nz*.12,6,1.6,2.4,v.nx,v.nz,0x5a4a42,{round:false,bar:0x5a5148,rim:.15})}},.8)}
 for(let s of [-1,1])for(let a of [8,11.1,14.2]){let [x,z]=f.at(s*a,0);prism(x,z,w[0].nx,w[0].nz,14,M1-6)}
 along(w[2],13,14,M1-6,1.2);along(w[1],8,14,M1-6,1);strip('trim',w[3].x+w[3].nx*.04,w[3].z+w[3].nz*.04,w[3].l-2,w[3].nx,w[3].nz,13,M1-3,GRANITE,1,[3.6,.5,.9,2.5],.3,3.35)
 // the steps towards the middle of the front, and along Parliament Street
 let step=(a,b0,b1,y0,y1)=>{let v=mass(f,-a,a,b0,b1,y0,y1,GRANITE,{type:20,top:0xb5b2aa});for(let q of v)cornice(q,y1-.4,.6,.2,0xc9bca4);return v}
 step(14,.5,26,M1-1,M2);step(9.4,.5,25,M2-1,M3);{let v=step(6.4,-.5,24.5,12,M4);for(let a of [-3,0,3]){let [x,z]=f.at(a,-.5);prism(x,z,v[0].nx,v[0].nz,23,M4-6,1.8,.8)}for(let i of [2,3])for(let k of [-7.5,-3.75,0,3.75,7.5]){let q=v[i];prism(q.x-k*q.nz,q.z+k*q.nx,q.nx,q.nz,M3+.5,M4-3.5)}}
 for(let s of [-1,1])for(let a of [8,10.2,12.4]){let [x,z]=f.at(s*a,.5);prism(x,z,w[0].nx,w[0].nz,M1+1.2,M2-2.5,1.4,.5)}
 for(let k of [4,8,12,16,20,24]){let [x,z]=f.at(-14,k);prism(x,z,w[2].nx,w[2].nz,M1+1.2,M2-2.5,1.5,.5)}
 // a low pyramid closes the tower
 hip(f,-6.9,6.9,-.8,24.8,M4+.2,84-M4-.2,0xd2d0c6,8,9,9);turned('trim',...f.at(0,12),[[.4,83.6],[.12,85],[.05,91]],6,0xc8ccd0)
 // glass over the banking hall, and lift rooms
 mass(f,-4.2,8.6,27,42.6,M1,M1+1,0xc9c5bb,{top:null});hip(f,-4.4,8.8,26.8,42.8,M1+1,1.8,0x8f9a9e,19);mass(f,-15,-8.5,41,49,M1,M1+4,0xe2dfd8,{top:0xeceae4});mass(f,4,12.5,45,51,M1,M1+5,0xe2dfd8,{top:0xeceae4})
 // the way in: a deep portal of dark granite, three small windows with a balcony above it
 {let g=look(f,0,-.5,0),n=[g.uz,-g.ux];box_('shell',g,0,.35,-1,12.6,20.6,.9,PINK);opening(...g.at(0,-.12),.2,5.4,14.5,...n,0x7d5648,{round:false,glass:false,dark:0x241a16,rim:.8});opening(...g.at(0,-.2),.4,4.4,9.5,...n,0x8a7a4c,{round:false,nxw:6,nyw:9,bar:0x9a854c,rim:.2});for(let a of [-2.9,0,2.9])opening(...g.at(a,-.12),16.5,1.5,1.7,...n,0x8a7a4c,{round:false,nxw:2,nyw:1,rim:.2});box_('trim',g,0,-.5,19.4,12.6,.4,1.2,0xc9bca4)
  for(let a of [-5.2,5.2]){let [x,z]=g.at(a,-1.6);turned('trim',x,z,[[.07,16.5],[.05,26],[.16,26.1],[.02,26.4]],6,0xd9d9d4)}}}

// ================================================================ the Slave Lodge: built for the enslaved people of the Company in 1679, given this front by Thibault about 1811
const LODGE=grid(3263.1,995.15,26.4,-30.3),LIME=0xeee9dc,SHUTTER=0x4f3a26
function lodge(p){
 let f=LODGE;Y=gnd(...f.at(0,30));let H=8.7,A=20.1,B=60.7
 // brown shutters with slats, a hood and a sill
 let shutters=(x,z,nx,nz,y,h=2.35)=>{let g=grid(x,z,-nz,nx),C=0xf6f1e2;opening(x,z,y,1.3,h,nx,nz,C,{round:false,glass:false,dark:SHUTTER,rim:.1});box_('trim',g,0,-.16,y-.18,1.7,.16,.34,C);box_('trim',g,0,-.13,y+h+.1,1.6,.14,.28,C)
  for(let s of [-1,1]){box_('trim',g,s*.33,-.12,y+.04,.6,h-.08,.07,0x7d6040);let n=Math.round(h/.16);for(let i=1;i<n;i++)if(i!==n>>1)face('trim',[at3(g,s*.33-.23,-.16,y+i*h/n-.03),at3(g,s*.33+.23,-.16,y+i*h/n-.03),at3(g,s*.33+.23,-.165,y+i*h/n+.03),at3(g,s*.33-.23,-.165,y+i*h/n+.03)],[nx,0,nz],0x59422a)}}
 // boards of plaster: long shallow lines across the walls
 let courses=w=>{for(let y=.9;y<H-1.1;y+=.62)cornice(w,y,.045,.03,0xd8d2c3)}
 let w=mass(f,-A,A,0,B,-4,H,LIME,{top:null})
 for(let [i,v] of w.entries()){cornice(v,H-1,.28,.3,0xf6f1e2);cornice(v,H-.15,.2,.18,0xf6f1e2);cornice(v,-.5,1.1,.08,0xcfc6b2);courses(v);let n=[12,12,19,19][i];bays(v,n,(x,z,k,t)=>{if(i<2&&Math.abs(t)<6.6)return;for(let y of [1.1,5])shutters(x,z,v.nx,v.nz,y)},.8)
  strip('shell',v.x-v.nx*.45,v.z-v.nz*.45,v.l-.9,-v.nx,-v.nz,H-1.4,H,LIME);let q=v.l/2;face('shell',[[q,0],[-q,0],[-q+.45,.45],[q-.45,.45]].map(([t,o])=>[v.x-t*v.nz-o*v.nx,Y+H,v.z+t*v.nx-o*v.nz]),up,LIME)}
 // the yard and what stands in it
 around(p,(x,z,l,nx,nz)=>{let [a,b]=f.back(x,z);if(a<-19||b<.5||b>60||a>19.9&&l>1||l<.6)return;if(a>13.7&&b>13&&b<13.5)return
  strip('shell',x,z,l,nx,nz,-4,H-.8,LIME);if(l>4)bays({x,z,l,nx,nz},Math.round(l/3.6),(X,Z)=>{for(let y of [1.1,4.9])shutters(X,Z,nx,nz,y,2)})})
 flat(p,H-1.2,0x98a19e,21)
 mass(f,-3.4,5.6,1.4,17.5,H-1.4,H+1.4,LIME,{top:null});{let q=Array.from({length:11},(_,i)=>f.at(1.1+4.7*cos(i*PI/10),17.4+4.9*sin(i*PI/10)));q.push(f.at(-3.4,1.4),f.at(5.6,1.4));let P=q;flat(P,H+1.4,0x8a7a66);around(P,(x,z,l,nx,nz)=>strip('shell',x,z,l,nx,nz,H-1.4,H+1.8,LIME))}
 mass(f,-6.8,9.8,37,51,H-1.4,H+.9,LIME,{top:0x8a7a66})
 // Wale Street: pilasters and an attic with a rounded head
 {let g=look(f,0,-.5,0),n=[g.uz,-g.ux],T=9.8,C=0xf6f1e2;box_('shell',g,0,1.5,-4,12.4,T+4,3,LIME);box_('trim',g,0,1.4,T-1.1,12.9,.35,3.4,C);box_('trim',g,0,1.4,T,13.2,.4,3.8,C)
  // pilasters in two tiers, fluted, with a base and a head each
  for(let a of [-5.6,-3.1,3.1,5.6])for(let [y0,y1] of [[.35,4.35],[4.9,T-1.75]]){box_('trim',g,a,-.16,y0,.95,y1-y0,.34,C);box_('trim',g,a,-.2,y0-.05,1.15,.4,.46,C);box_('trim',g,a,-.2,y1-.1,1.15,.24,.46,C);box_('trim',g,a,-.22,y1+.14,1.3,.14,.54,C);for(let e of [-.3,-.1,.1,.3])box_('trim',g,a+e,-.34,y0+.42,.07,y1-y0-.65,.05,0xcfc8b6)}
  for(let i=0;i<30;i++)box_('trim',g,-6.1+i*12.2/29,-.3,T-.22,.2,.2,.3,C);box_('trim',g,0,-.02,4.45,12.6,.2,.3,C)
  for(let a of [-4.35,4.35])for(let y of [1.1,5.3])shutters(...g.at(a,0),...n,y)
  // the door under its own small pediment, and the fan light above
  box_('trim',g,0,-.1,.1,2.9,3.9,.22,C);opening(...g.at(0,-.2),.15,1.9,3.3,...n,C,{round:false,glass:false,dark:0x1b1a18,rim:.12});opening(...g.at(0,-.24),2.65,1.7,.7,...n,C,{round:false,nxw:3,nyw:1,rim:.05});for(let e of [-1.25,1.25]){box_('trim',g,e,-.26,.1,.34,3.5,.24,C);box_('trim',g,e,-.36,3.5,.4,.42,.42,C)}box_('trim',g,0,-.36,3.9,3.4,.2,.72,C);face('trim',[at3(g,-1.6,-.6,4.1),at3(g,1.6,-.6,4.1),at3(g,0,-.6,4.9)],ahead(g,-1),C);for(let s of [-1,1])face('trim',[at3(g,s*1.75,-.72,4.08),at3(g,s*1.75,0,4.08),at3(g,0,0,5),at3(g,0,-.72,5)],[g.ux*s*.5,1,g.uz*s*.5],C)
  {let R=1.3,y=5.35,P=(r,u,o)=>at3(g,r*cos(u),-o,y+r*sin(u)),m=10;face('trim',[...Array.from({length:m+1},(_,i)=>P(R+.32,i*PI/m,.1))],ahead(g,-1),C);face('trim',[...Array.from({length:m+1},(_,i)=>P(R,i*PI/m,.13))],ahead(g,-1),0x2f3437);for(let i=1;i<m;i++)bar(P(.26,i*PI/m,.16),P(R,i*PI/m,.16),.045,C);for(let r of [.26,.8])for(let i=0;i<m;i++)bar(P(r,i*PI/m,.16),P(r,(i+1)*PI/m,.16),.045,C);box_('trim',g,0,-.14,y-.16,3.4,.18,.3,C)}
  // the banners that hang on both sides
  for(let [a,c,d] of [[-9.6,0x1f3f7d,0x3f79b5],[9.6,0x3d7f79,0x9bb6bd]]){box_('trim',g,a,-.7,3.2,1.25,5,.04,c);box_('trim',g,a,-.73,6.6,1.25,1.4,.02,d);for(let k of [.9,1.3,1.7])box_('trim',g,a,-.73,3.2+k*1.5,.9,.16,.02,0xe9ede9);for(let y of [3.15,8.2])box_('trim',g,a,-.36,y,1.35,.05,.72,0x3a3a38)}
  box_('shell',g,0,1.2,T+.4,9.6,1,2.2,LIME);let k=12,R=3,y=T+1.4,arc=b=>Array.from({length:k+1},(_,i)=>at3(g,R*cos(i*PI/k),b,y+R*.95*sin(i*PI/k)));face('shell',arc(.2),ahead(g,-1),LIME);face('shell',arc(2.2),ahead(g,1),LIME);let a0=arc(-.05),a1=arc(2.4);for(let i=0;i<k;i++){let u=(i+.5)*PI/k;face('shell',[a0[i],a0[i+1],a1[i+1],a1[i]],[g.ux*cos(u),sin(u),g.uz*cos(u)],C)}
  for(let s of [-1,1]){box_('trim',g,s*4.1,1.2,T+1.4,.9,.8,1.6,C);turned('trim',...g.at(s*4.1,1.2),[[.2,T+2.2],[.5,T+2.9],[.32,T+3.5],[.05,T+3.9]],8,C)}{let [x,z]=g.at(0,.16),m=y+1.2;face('trim',Array.from({length:12},(_,i)=>[x+1*cos(i*PI/6)*g.ux,Y+m+1*sin(i*PI/6),z+1*cos(i*PI/6)*g.uz]),ahead(g,-1),0xd9d3c4);for(let i=0;i<14;i++){let u=i*PI/7,v=u+PI/7,P=u=>at3(g,1.12*cos(u),.02,m+1.12*sin(u));bar(P(u),P(v),.16,C)}bar(at3(g,0,1.2,y+2.8),at3(g,0,1.2,y+5.6),.07,0xd9d9d4)}}
 // the side to Parliament: a pediment with the lion and the unicorn, here as plain shapes
 {let g=look(f,0,B+.5,1),n=[g.uz,-g.ux],T=9.4,C=0xf3e3bb,W=0xe3cb95;box_('shell',g,0,1.5,-4,13.4,T+4,3,W);box_('trim',g,0,1.4,T-.9,13.9,.3,3.4,C);box_('trim',g,0,1.4,T-.05,14.3,.35,3.9,C);gable(look(g,0,.1,0),13.4,0,T+.3,2.9,2.6,W,8,C)
  for(let a of [-6,-3.4,3.4,6]){let [x,z]=g.at(a,-.25);box_('trim',g,a,-.2,-.5,1,1.1,.7,C);turned('trim',x,z,[[.42,.6],[.4,7.6],[.55,8],[.55,8.5]],10,C)}for(let a of [-4.7,-1.6,1.6,4.7])for(let y of [1.1,5])if(y>3||Math.abs(a)>2)shutters(...g.at(a,0),...n,y);opening(...g.at(0,0),.2,1.9,3.6,...n,C,{glass:false,dark:0x1b1a18})
  for(let [a,v,r] of [[0,1.1,.8],[-1.5,.8,.6],[1.5,.8,.6],[-2.8,.6,.4],[2.8,.6,.4]]){let [x,z]=g.at(a,.04);face('trim',Array.from({length:10},(_,i)=>[x+r*cos(i*PI/5)*g.ux,Y+T+.3+v+r*.9*sin(i*PI/5),z+r*cos(i*PI/5)*g.uz]),ahead(g,-1),0xc79f58)}}}

// ================================================================ the Groote Kerk, 1841, beside the tower of 1703
const KERK=grid(3302.3,958.6,17.4,-20.4),STONE=0x9f988b,TRIM=0xf0ede4
function grooteKerk(p){
 let f=KERK;Y=gnd(...f.at(0,20));let a0=-9.4,a1=13.4,B=44.3,H=12.6,m=(a0+a1)/2,W=a1-a0
 let pil=(x,z,nx,nz,y1=H-1.9)=>{block(store('trim',x,z),x+nx*.18,z+nz*.18,Y-.3,y1,1.05,.36,nx,nz,C3(STONE),8,.3);block(store('trim',x,z),x+nx*.24,z+nz*.24,Y+y1-.5,.45,1.4,.5,nx,nz,C3(STONE),8,.3);block(store('trim',x,z),x+nx*.35,z+nz*.35,Y+H-.95,.6,.7,.3,nx,nz,C3(TRIM),8,.3)}
 let tall=(x,z,nx,nz)=>{opening(x,z,3.4,1.8,5.8,nx,nz,TRIM,{round:'point',nxw:4,nyw:7,bar:0xf0ede4,rim:.42});opening(x,z,1,1.8,1.3,nx,nz,TRIM,{round:false,nxw:4,nyw:2,rim:.12})}
 let w=mass(f,a0,a1,0,B,-4,H,STONE,{top:null})
 for(let v of w){cornice(v,H-1.4,.25,.25,TRIM);cornice(v,H-.35,.4,.7,STONE);cornice(v,H,.18,.85,TRIM);cornice(v,-.4,1,.12,0x8a8478)}
 hip(f,a0-.3,a1+.3,.9,B-.9,H,3.1,0xb0aa9c,21,0,0)
 for(let i of [0,1]){let v=w[i],n=[v.nx,v.nz],g=v.g
  bays(v,5,(x,z,k)=>{if(k===2){opening(x,z,5.4,1.9,3.9,...n,TRIM,{round:'point',nxw:4,nyw:5,rim:.6});opening(x,z,0,2.3,3.9,...n,0xcfcabd,{round:'point',glass:false,dark:0x7e2f1c,rim:.5});opening(x+n[0]*.06,z+n[1]*.06,2.6,1.6,1.2,...n,TRIM,{round:'point',nxw:3,nyw:2,rim:0})}else tall(x,z,...n)},.6)
  for(let k=0;k<=5;k++){let t=(k/5-.5)*(v.l-1.3);if(k!==2&&k!==3||1)pil(v.x-t*v.nz,v.z+t*v.nx,...n)}
  gable(look(g,0,-.05,0),W,0,H+.15,4,1.1,STONE,8,TRIM);opening(...g.at(0,-.05),H+.9,1.9,2.1,...n,TRIM,{round:'point',nxw:3,nyw:3,rim:.4})
  // battlements and spikes along the slopes
  for(let k=0;k<14;k++){let a=(k-6.5)/14*W,y=H+.4+4*(1-Math.abs(a)/(W/2));box_('trim',g,a,.55,y-.6,.95,1.5,.6,STONE)}for(let k=-3;k<=3;k++){let a=k*W/6.4,y=H+.4+4*(1-Math.abs(a)/(W/2));turned('trim',...g.at(a,.55),[[.42,y-.4],[.36,y+1.2],[.02,y+3]],4,STONE)}}
 // the long sides: tall windows and blind arches, with a stepped gable in the middle
 for(let i of [2,3]){let v=w[i],n=[v.nx,v.nz];bays(v,9,(x,z,k)=>{if(k>2&&k<6)return;if(k%3===1)opening(x,z,i===2?5.2:3.4,1.8,i===2?4.6:5.8,...n,TRIM,{round:'point',nxw:4,nyw:6,bar:0xf0ede4,rim:.42});else{opening(x,z,i===2?5.2:3.4,1.9,i===2?4.6:5.8,...n,TRIM,{round:'point',glass:false,dark:0xf0ede4,rim:.1});opening(x+n[0]*.04,z+n[1]*.04,i===2?5.2:3.4,1.6,i===2?4.4:5.6,...n,STONE,{round:'point',glass:false,dark:STONE,rim:0})}},.6)
  if(i===3)continue;let g=look(f,a0,B/2,2);for(let [q,y] of [[10.4,H+1.4],[7.4,H+2.8],[4,H+4]])box_('shell',g,0,.7,-1,q,y+1,2.2,STONE);for(let [q,y] of [[10.8,H+1.4],[7.8,H+2.8],[4.4,H+4]])box_('trim',g,0,.7,y,q,.25,2.6,TRIM);opening(...g.at(0,-.4),H+.2,1.7,2,...n,TRIM,{round:'point',nxw:3,nyw:3})}
 // the low aisle along Adderley Street with its row of small windows
 {let v=mass(f,-13.4,a0,0,B,-4,4.6,STONE,{top:0xa29c90,sides:[0,1,2]});for(let q of v.slice(0,3)){cornice(q,4.3,.35,.3,TRIM);bays(q,q.l>9?15:1,(x,z)=>opening(x,z,1.1,1.05,2.5,q.nx,q.nz,TRIM,{round:'point',nxw:2,nyw:4,rim:.24}))}}
 // ---- the clock tower of the first church
 {let D=0x67676a,c=[18,22],g=look(f,18.6,19.6,0),h=2.9;mass(f,13.4,15.8,17,27,-4,9,STONE);mass(g,-h,h,0,2*h,-4,17,D,{top:null});let v=wallsOf(g,-h,h,0,2*h);for(let q of v){let n=[q.nx,q.nz];for(let y of [4,10,13.2])opening(q.x,q.z,y,1,1.7,...n,0x8a8a8c,{glass:false,rim:.12});cornice(q,16.6,.4,.35,TRIM)}
  mass(g,-h+.2,h-.2,.2,2*h-.2,17,21,TRIM,{top:0x4a4a4e});for(let q of wallsOf(g,-h+.2,h-.2,.2,2*h-.2)){let n=[q.nx,q.nz];for(let t of [-1.5,1.5])opening(q.x-t*q.nz,q.z+t*q.nx,17.6,1,2.3,...n,0xd6cfbd,{glass:false,rim:.14});cornice(q,20.7,.35,.4,0xd6cfbd)
   gable(look(q.g,0,-.05,0),3.4,19.8,21.4,1.5,.8,TRIM,8,0xd6cfbd);let P=(r,u,o)=>[q.x-r*sin(u)*q.nz+n[0]*o,Y+21+r*cos(u),q.z+r*sin(u)*q.nx+n[1]*o];for(let [r,o,col] of [[1.2,.14,0x9a7a34],[1.05,.18,0x23252b]])face('trim',Array.from({length:18},(_,i)=>P(r,i*PI/9,o)),[n[0],0,n[1]],col);for(let i=0;i<12;i++){let u=i*PI/6;face('trim',[P(.75,u-.07,.22),P(.75,u+.07,.22),P(.98,u+.06,.22),P(.98,u-.06,.22)],[n[0],0,n[1]],0xe0bd5a)}for(let [r,u,e] of [[.8,.35,.07],[.55,2.2,.12]])face('trim',[P(.12,u+PI-.5,.24),P(.12,u+PI+.5,.24),P(r,u+e,.24),P(r,u-e,.24)],[n[0],0,n[1]],0xe0bd5a)}
  let [x,z]=g.at(0,h);turned('shell',x,z,[[3.7,21],[2.3,23.2],[1.35,26],[.35,30.5],[.08,31]],4,0x3b3c42,11,Math.atan2(f.uz,f.ux)+PI/4);turned('trim',x,z,[[.07,30.8],[.05,33.6],[.22,33.7],[.22,34],[.02,34.2]],6,0xc9a24a);box_('trim',look(f,18.6,22.5,0),.5,0,33,1,.35,.05,0xc9a24a)}}

// ================================================================ the Mount Nelson Hotel, 1899: pink walls, white windows, pale grey roofs
const NELSON=0xe9b5a6,NELSONT=0xf5ece2,NELSONR=0xa9a89c
const mn=(px,pz)=>[2365+px*.15,1679+pz*.15] // the satellite picture that the wings were traced from: 15 cm to a dot
function nelson(p){
 Y=gnd(2450,1750);let G=4.3,F=3.35
 around(p,(x,z,l,nx,nz)=>{strip('shell',x,z,l,nx,nz,-4,G-.1,NELSON,l>2.6?4:8,l>2.6?[3.4,.6,.35,2.9]:NOWIN,hash(x,z),G);ledge(x,z,l,nx,nz,G-.45,.35,.3,NELSONT)});flat(p,G-.1,0xb5aa9c)
 // a wing along the ridge from one dot to the other; the roof overhangs like the real one
 let wing=(A,B,wide,floors,{in0,in1,rise=2.6,ext=0,balcony=true,skip=[],roof=NELSONR,base=0}={})=>{let q=mn(...A),e=mn(...B),l=Math.hypot(e[0]-q[0],e[1]-q[1]),f=grid(q[0],q[1],e[0]-q[0],e[1]-q[1]),w=wide*.15/2,h=G+(floors-1)*F,y0=base||G-.3
  let v=mass(f,-ext,l+ext,-w,w,-4,h,NELSON,{top:null,type:8,sides:[]});for(let [i,s] of v.entries()){if(skip.includes(i))continue;strip('shell',s.x,s.z,s.l,s.nx,s.nz,y0,h,NELSON);cornice(s,h-.35,.35,.5,NELSONT);cornice(s,G-.1,.25,.15,NELSONT)
   let n=Math.max(1,Math.round(s.l/3.7));bays(s,n,(x,z,k)=>{for(let j=1;j<floors;j++){let y=G+(j-1)*F;if(Math.abs(floors-j-1)<.1&&floors>3){opening(x,z,y+.9,2.1,1.35,s.nx,s.nz,NELSONT,{round:false,nxw:4,nyw:2,bar:0xf8f5ee,rim:.1});continue}
     opening(x,z,y+.35,1.5,2.35,s.nx,s.nz,NELSONT,{round:false,nxw:2,nyw:3,bar:0xf8f5ee,rim:.13});if(balcony&&s.l>9&&k%2===0){block(store('trim',x,z),x+s.nx*.5,z+s.nz*.5,Y+y+.02,.16,2.5,1,s.nx,s.nz,C3(NELSONT),8,.3);strip('rail',x+s.nx*.97,z+s.nz*.97,2.5,s.nx,s.nz,y+.15,y+1.15,0xf7f4ec,17)}}},.5)}
  let k=w+.7;hip(f,-ext-(in0===0?0:.7),l+ext+(in1===0?0:.7),-k,k,h,rise,roof,11,in0,in1,NELSON);return {f,l,h,w}}
 // the wing by the pool, with a white pergola along the lawn
 {let q=wing([20,203],[283,412],88,3,{rise:2.7});let s=wallsOf(q.f,0,q.l,-q.w,q.w)[0];for(let t=1.5;t<q.l-1;t+=3.3){let g=q.f;box_('trim',g,t,-q.w-3.6,-.3,.45,3.4,.45,NELSON);box_('trim',g,t,-q.w-1.8,3.1,.2,.25,4,NELSONT)}for(let b of [1.2,2.4,3.6])box_('trim',q.f,q.l/2,-q.w-b,3.35,q.l-2,.14,.16,NELSONT)}
 wing([345,500],[445,610],92,2,{balcony:false,roof:0x8f979b,rise:1.9});wing([425,470],[505,530],70,2,{balcony:false,rise:1.6});wing([470,615],[560,535],78,3,{balcony:false})
 // the north wing with its two gabled arms and the round sun room at the end
 let N=wing([546,345],[548,540],98,4,{in0:0,in1:0,skip:[]});wing([490,352],[546,372],82,4,{in1:0,balcony:false});wing([600,334],[546,372],82,4,{in1:0,balcony:false})
 {let [x,z]=mn(537,293);turned('shell',x,z,[[6.4,-4],[6.4,G],[6.9,G+.05],[6.9,G+.5],[6.3,G+.55],[.05,G+1.5]],24,[NELSON,NELSONT,NELSONT,NELSONT,0xe9e6de],8);for(let i=0;i<14;i++){let u=PI+(i+.5)*PI/14;opening(x+6.36*cos(u),z+6.36*sin(u),.8,1.15,3,cos(u),sin(u),NELSONT,{nxw:2,nyw:4,bar:0xf8f5ee})}}
 // the middle, with a loggia of white columns on the third floor, and the wing to the east
 let M=wing([590,520],[800,672],96,5,{});wing([775,650],[985,640],90,4,{in0:0});wing([975,610],[990,700],110,4,{});wing([815,690],[722,800],82,3,{balcony:false});wing([570,590],[620,540],70,4,{balcony:false})
 {let g=look(M.f,M.l/2,-M.w,0),y=G+2*F;box_('trim',g,0,-.75,y-.1,15,.25,1.9,NELSONT);box_('trim',g,0,-.75,y+3.05,15.4,.3,2.1,NELSONT);strip('rail',...g.at(0,-1.65),15,g.uz,-g.ux,y+.15,y+1.2,0xf7f4ec,17);for(let i=0;i<=6;i++)turned('trim',...g.at((i-3)*2.4,-1.55),[[.2,y+.1],[.15,y+2.8],[.25,y+3.05]],8,NELSONT)
  // the glazed veranda below it
  box_('shell',g,0,-2.2,-1,24,4.9,4.4,NELSON);box_('trim',g,0,-2.4,3.9,24.8,.35,5.2,NELSONT);for(let i=0;i<7;i++)opening(...g.at((i-3)*3.4,-4.4),.3,2.7,3.3,g.uz,-g.ux,NELSONT,{round:false,nxw:5,nyw:4,bar:0xf8f5ee});box_('trim',g,0,-6.5,-1,28,1.6,4.2,NELSON)}
 // the curved front on the drive, under a white roof
 {let q=[[492,640],[525,612],[570,668],[632,712],[718,758],[690,797],[620,772],[548,722]].map(v=>mn(...v));around(q,(x,z,l,nx,nz)=>{strip('shell',x,z,l,nx,nz,-4,5.6,NELSON);ledge(x,z,l,nx,nz,5.2,.4,.35,NELSONT);if(l>5)bays({x,z,l,nx,nz},Math.round(l/3.2),(X,Z)=>opening(X,Z,.4,2,3.8,nx,nz,NELSONT,{nxw:3,nyw:4,bar:0xf8f5ee}))});flat(q,5.6,0xe9e7e1)}}
// the white gateway on Orange Street, at the end of the avenue of palms
function nelsonGate(){let f=grid(2610.8,1694.5,.754,.657),W=0xf2f0ea;Y=gnd(2610.8,1694.5)
 for(let s of [-1,1]){for(let [a,b] of [[3.1,0],[4.5,0],[3.1,2.6],[4.5,2.6]]){box_('trim',f,s*a,b,-.6,.95,1.5,.95,W);column(f,s*a,b,.9,5.4,.34,W,12)}
  box_('trim',f,s*3.8,1.3,5.4,2.7,1.1,4,W);box_('trim',f,s*3.8,1.3,6.5,3.1,.25,4.4,W)
  box_('shell',f,s*7.3,1.5,-.6,1.9,6.6,2.2,W);box_('trim',f,s*7.3,1.5,6,2.4,.35,2.7,W);box_('trim',f,s*7.3,1.5,6.35,1.6,.7,1.9,W);box_('trim',f,s*5.8,1.6,5.4,1.6,.8,1.4,W)
  box_('shell',f,s*11.6,2.2,-.6,6.8,2.4,.4,W);box_('trim',f,s*11.6,2.2,1.8,6.9,.18,.6,W);for(let a of [10,12.4,14.8]){box_('trim',f,s*a,2.2,-.6,.6,2.9,.6,W);turned('trim',...f.at(s*a,2.2),[[.12,2.3],[.3,2.6],[.02,2.95]],8,W)}}
 box_('trim',f,0,1.3,5.4,5.2,.9,3.6,W);box_('trim',f,0,1.1,6.3,9.4,1.5,2.6,W);box_('trim',f,0,1.1,7.8,10,.3,3.2,W);box_('trim',f,0,1.1,8.1,7,.5,2,W)
 let c=document.createElement('canvas');c.width=1024;c.height=128;let g=c.getContext('2d');g.fillStyle='#4a4640';g.textAlign='center';g.textBaseline='middle';g.font='600 82px Georgia, serif';g.fillText('MOUNT NELSON HOTEL',512,66,980)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;let [x,z]=f.at(0,-.23),o=new T.Mesh(new T.PlaneGeometry(8,1),new T.MeshStandardMaterial({map:t,transparent:true,alphaTest:.3,roughness:.7}));o.position.set(x,Y+7.05,z);o.rotation.y=Math.atan2(f.uz,-f.ux);plaques.add(o)}

// ================================================================ the shops across Breakwater Boulevard, and the parking garage behind them
// SHOPS shares its grid with the mall, so that the footbridge of city/victoria-wharf.js lands on the balcony at a = 0.
const SHOPS=grid(3175,-1407.1,.807,-.5906),CHARCOAL=0x666c70,PODIUM=0xecebe6,CAPTION=0x2e3a63
function boulevardShops(p){
 let f=SHOPS;Y=gnd(...f.at(0,-49));let POD=8.2,TOP=19.2,LOBBY=13.4,land=5.12+Math.max(...CITY.wharfDoors.map(d=>gnd(d[0],d[1])))+.04-Y
 let [ax,az]=f.at(-11.2,-43.6),[bx,bz]=f.at(-124.4,-36.8),L=Math.hypot(ax-bx,az-bz),g=grid(ax,az,(bx-ax)/L,(bz-az)/L) // along the shop fronts, from the footbridge; b runs into the building
 let bay=(a,b)=>a>-13.6&&b>-51.2
 // two storeys of shops: glass below, a white band with long windows above
 around(p,(x,z,l,nx,nz)=>{let [a,b]=f.back(x,z);if(bay(a,b))return
  strip('shell',x,z,l,nx,nz,-4,POD,PODIUM);ledge(x,z,l,nx,nz,POD-.3,.35,.28,0xf6f5f1);if(l<5)return
  if(b>-46){bays({x,z,l,nx,nz},Math.round(l/8.7),(X,Z)=>{opening(X,Z,.2,7.4,3.5,nx,nz,0x2b2d2f,{round:false,nxw:4,nyw:1,bar:0x33363a,rim:.18});opening(X,Z,5.3,7,1.7,nx,nz,0x7d8488,{round:false,nxw:4,nyw:1,bar:0x8d9498,rim:.12})})}
  else for(let y of [1,4.8])strip('trim',x+nx*.05,z+nz*.05,l*.9,nx,nz,y,y+1.9,0x7d8488,19,[Math.round(l/2.4),1,.05,.3])})
 flat(p.filter(q=>!bay(...f.back(...q))||f.back(...q)[0]<-11),POD-.2,0x9a9c9a)
 // the canopy over the pavement, hung from the wall
 box_('trim',g,L/2,-1.7,4.15,L-1,.35,3.4,0xf1f0ec);for(let i=0;i<14;i++){let a=4+i*(L-8)/13;face('trim',[at3(g,a,-.05,6.3),at3(g,a+.14,-.05,6.3),at3(g,a+.14,-3,4.5),at3(g,a,-3,4.5)],up,PODIUM)}
 // three storeys of the hotel above: dark panels between tall strips of glass; the end towards Dock Road has open balconies
 let hotel=(k,a0,a1,b0,b1,glass)=>{let w=mass(k,a0,a1,b0,b1,POD-.3,TOP,CHARCOAL,{top:0xa7aaa9});for(let [i,v] of w.entries()){cornice(v,TOP-.35,.45,.45,0xf3f2ee);cornice(v,POD+.2,.25,.2,0xd9d9d4);if(!glass.includes(i))continue
   bays(v,Math.max(1,Math.round(v.l/11)),(x,z,j,t)=>{if(i===glass[0]&&k===g&&t>L*.24){for(let e=0;e<3;e++){let y=POD+.6+e*3.4;opening(x,z,y,9.6,2.9,v.nx,v.nz,0xe8e7e2,{round:false,glass:false,dark:0x25282b,rim:.2});block(store('trim',x,z),x+v.nx*.55,z+v.nz*.55,Y+y-.15,.18,9.8,1.2,v.nx,v.nz,C3(0xe8e7e2),8,.3);strip('rail',x+v.nx*1.1,z+v.nz*1.1,9.8,v.nx,v.nz,y,y+1.1,0xe8e7e2,17)}}
    else{strip('shell',x+v.nx*.35,z+v.nz*.35,5,v.nx,v.nz,POD+.7,TOP-.8,0xe3e4e2,19,[4,6,.07,.3]);for(let s of [-1,1])block(store('trim',x,z),x-s*2.5*v.nz+v.nx*.18,z+s*2.5*v.nx+v.nz*.18,Y+POD+.6,TOP-POD-1.3,.16,.4,v.nx,v.nz,C3(0xe3e4e2),8,.3)}})}}
 hotel(g,2,L-2,3,15.5,[0,1]);hotel(f,-134.4,-120.8,-92,-58,[2]);hotel(f,-74.4,-60,-92,-60,[3])
 for(let i=0;i<9;i++)box_('trim',g,12+i*8.4,9.5,TOP+.25,6.6,.12,6,0x26303f) // solar panels
 // ---- the glass hall where the footbridge lands
 mass(f,-13.4,10,-64,-51,-1,LOBBY,CHARCOAL,{top:0x9a9da0});{let [x,z]=f.at(-1,-50.97),nx=-f.uz,nz=f.ux
  strip('shell',x,z,17,nx,nz,.1,LOBBY-.8,0xd9dcdb,19,[9,7,.05,.3]);box_('trim',f,0,-50.7,3.35,10,.7,.3,CAPTION);box_('trim',f,0,-50.7,land-.35,17.4,.33,.6,PODIUM)
  for(let a of [-2.2,2.2])opening(...f.at(a,-50.9),land,2.6,2.7,nx,nz,0xf1f0ec,{round:false,nxw:2,nyw:1,bar:0x9fa6a8,rim:.12})}
 box_('shell',f,-.3,-49,land-.3,13.2,.3,4.2,0xb9b4aa);for(let [a,w] of [[-4.5,4.9],[4.1,4.3]]){let [x,z]=f.at(a,-46.95);strip('rail',x,z,w,-f.uz,f.ux,land,land+1.1,0xf1f0ec,17)}for(let a of [-6.9,6.3]){let [x,z]=f.at(a,-48.9);strip('rail',x,z,4,f.ux*Math.sign(a),f.uz*Math.sign(a),land,land+1.1,0xf1f0ec,17)}
 for(let a of [-6.3,5.7])column(f,a,-47.4,-.3,11.6,.36,0xf1f0ec,12);box_('trim',f,-.3,-48.4,11.6,15.4,.4,7,0xdfe3e3);box_('trim',f,-.3,-48.4,12,15.8,.15,7.4,0x3f7d7c)
 {let [x,z]=f.at(-2,-57.5);turned('shell',x,z,[[3.6,LOBBY],[3.6,LOBBY+2.2],[.1,LOBBY+3]],20,[0x9a9da0,0xe4e7e6],8)}
 box_('shell',f,11.2,-57,-1,2,LOBBY+2.6,13,CHARCOAL);{let q=look(f,12.2,-57,3),n=[q.uz,-q.ux];face('trim',[at3(q,-5,-.08,7),at3(q,5,-.08,7),at3(q,5,-.08,12.4),at3(q,-5,-.08,12.4)],[n[0],0,n[1]],0x3c4246);face('trim',[at3(q,-4.7,-.12,7.3),at3(q,4.7,-.12,7.3),at3(q,4.7,-.12,12.1),at3(q,-4.7,-.12,12.1)],[n[0],0,n[1]],0x7fa79a)}}
// the garage: two decks behind louvres, cars on the roof, and saw-tooth roofs over the market hall
function boulevardGarage(p){
 let f=SHOPS;Y=gnd(...f.at(-60,-110));let H=7.8
 around(p,(x,z,l,nx,nz)=>{strip('shell',x,z,l,nx,nz,-4,H+1,0xd8d6cf);ledge(x,z,l,nx,nz,H+.8,.3,.25,0xf1f0ec);if(l<5)return;let [,b]=f.back(x+nx*2,z+nz*2);if(b>-90&&!inside(x+nx*2,z+nz*2,p)&&b>-70)return
  for(let y of [1.2,4.9])strip('trim',x+nx*.05,z+nz*.05,l*.94,nx,nz,y,y+2.1,0x9ba09f,19,[Math.round(l/2.2),7,.12,.3])})
 flat(p,H,0x8f8f8b);for(let i=0;i<6;i++){let a=-112+i*9.6;for(let [b0,b1] of [[-136,-118],[-115,-97]])hip(f,a,a+9.2,b0,b1,H,3.4,0x4c5257,21,0,0,PODIUM)}}

// words on a wall: `f` stands on the wall with b into the building
function words(text,f,a,y,w,h,colour='#f4f4f0',back=null){
 let c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);let g=c.getContext('2d');if(back){g.fillStyle=back;g.fillRect(0,0,c.width,c.height)}
 g.fillStyle=colour;g.textAlign='center';g.textBaseline='middle';g.font=`700 ${c.height*(back?.55:.8)}px Arial`;g.fillText(text,512,c.height*.53,back?940:1010)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;let [x,z]=f.at(a,-.14),o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,transparent:!back,alphaTest:back?0:.3,roughness:.6}));o.position.set(x,Y+y,z);o.rotation.y=Math.atan2(f.uz,-f.ux);o.userData.still=true;plaques.add(o)}
// a straight bar between two points
function bar(p,q,w,colour){let d=unit(p.map((v,i)=>q[i]-v)),s=unit(cross(d,Math.abs(d[1])>.95?[1,0,0]:up)),t=cross(s,d),o=(e,i,j)=>e.map((v,k)=>v+(s[k]*i+t[k]*j)*w/2)
 for(let [i,j,k,l] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])face('trim',[o(p,i,j),o(q,i,j),o(q,k,l),o(p,k,l)],s.map((v,m)=>v*(i+k)+t[m]*(j+l)),colour)}
// solar panels lying on a roof
const panels=(f,a,b,y,w,d)=>box_('trim',f,a,b,y+.1,w,.1,d,0x26303f)

// ================================================================ the MyCiTi station between the two sides of Breakwater Boulevard
const STATION=grid(3282.8,-1532.3,.7575,-.6528)
function station(){
 let f=STATION,L=29.7,W=1.55,FLOOR=.9,STEEL=0x5b6266,BRICK=0x9c4c39;Y=gnd(...f.at(L/2,0))
 box_('shell',f,L/2,0,-1,L+3,1+FLOOR,W*2,0xb5b2aa)
 // brick ramps at both ends, between low walls
 for(let [a,b] of [[-1.5,-11],[L+1.5,L+11]]){let y0=gnd(...f.at(b,0))-Y+.04,y=(q)=>q===a?FLOOR:y0;face('shell',[at3(f,a,-1.1,FLOOR),at3(f,b,-1.1,y0),at3(f,b,1.1,y0),at3(f,a,1.1,FLOOR)],up,BRICK,16)
  for(let s of [-1,1]){face('shell',[at3(f,a,s*W,-1),at3(f,b,s*W,-1),at3(f,b,s*W,y0+.15),at3(f,a,s*W,FLOOR+.15)],ahead(f,s),0xb5b2aa);face('shell',[at3(f,a,s*W,FLOOR+.15),at3(f,b,s*W,y0+.15),at3(f,b,s*1.1,y0+.15),at3(f,a,s*1.1,FLOOR+.15)],up,0xc4c1b9)
   for(let y of [.55,.95])bar(at3(f,a,s*1.3,FLOOR+y),at3(f,b,s*1.3,y0+y),.05,STEEL);for(let i=0;i<=5;i++){let q=a+(b-a)*i/5,h=FLOOR+(y0-FLOOR)*i/5;box_('trim',f,q,s*1.3,h,.06,1,.06,STEEL)}}}
 // glass down both sides with sliding doors for the buses, and a gate at each end
 for(let s of [-1,1])for(let i=0;i<9;i++){let w=L/9,[x,z]=f.at((i+.5)*w,s*1.38),door=i%3===1,nx=-f.uz*s,nz=f.ux*s
  strip('trim',x,z,w-.12,nx,nz,FLOOR,3.75,door?0x2a5a92:STEEL,19,[door?2:3,door?1:2,door?.08:.05,.3])
  strip('trim',x-nx*.02,z-nz*.02,w-.12,-nx,-nz,FLOOR,3.75,door?0x2a5a92:STEEL,19,[door?2:3,door?1:2,door?.08:.05,.3])}
 for(let s of [-1,1])for(let i=0;i<=9;i++)box_('trim',f,i*L/9,s*1.4,FLOOR,.14,2.95,.14,STEEL)
 for(let [a,s] of [[.3,-1],[L-.3,1]])for(let t of [-1,1])box_('trim',f,a,t*.95,FLOOR,.12,2.85,.75,0xd8402f)
 box_('shell',f,L/2-3,0,3.8,L-4,.32,3.9,0xe9e9e4);box_('shell',f,L-2.6,0,3.55,7,.2,3.5,0xc9d2d2);box_('trim',f,L/2-3,0,4.12,L-6,.1,2.6,0xb9bab4)
 for(let g of [look(f,8,-1.96,0),look(f,8,1.96,1)])words('Waterfront',g,0,3.97,3.6,.32,'#ffffff','#1d3f73')}

// ================================================================ the Watershed: a long market shed beside the dry dock, and the footbridge to it over Dock Road
const WATER=grid(3045.2,-950.2,.8812,-.4727),DECO=0x4f7f93 // a runs along the dry dock; b points to Dock Road
WATER.at=(a,b)=>[3045.2+a*.8812-b*.4727,-950.2-a*.4727-b*.8812];WATER.back=(X,Z)=>[(X-3045.2)*.8812-(Z+950.2)*.4727,-(X-3045.2)*.4727-(Z+950.2)*.8812]
function watershed(p){
 let f=WATER,WHITE=0xe9e9e4,GREY=0x5d666b,E=7.2,ROOF=0xe4e6e4;Y=gnd(...f.at(50,20))
 // the roof: a long gable over the main hall, a lower one over the part beside the road
 let R=(a0,a1,b0,b1,e,h)=>{let m=(b0+b1)/2,P=(a,b)=>at3(f,a,b,b===m?h:e);for(let [b,s] of [[b0,-1],[b1,1]])face('shell',[P(a0,b),P(a1,b),P(a1,m),P(a0,m)],[-.4727*s*.3,1,-.8812*s*.3],ROOF,21)
  for(let [a,s] of [[a0,-1],[a1,1]]){face('shell',[P(a,b0),P(a,b1),P(a,m)],[.8812*s,0,-.4727*s],WHITE,21)}}
 around(p,(x,z,l,nx,nz)=>{let [a,b]=f.back(x,z),road=b>20
  strip('shell',x,z,l,nx,nz,-4,3.4,road||l<30?GREY:0xcfccc2);strip('shell',x,z,l,nx,nz,3.4,E,WHITE,21);ledge(x,z,l,nx,nz,E-.1,.25,.3,0xf6f6f2);if(l<8)return
  // the leaf pattern along the front, shop windows and the doors
  if(road||l<30){strip('trim',x+nx*.06,z+nz*.06,l*.94,nx,nz,3.7,5.7,DECO);let n=Math.round(l*.94/1.1);for(let i=0;i<n*2;i++){let t=((Math.floor(i/2)+.5)/n-.5)*l*.92,y=i%2?4.2:5.2,X=x+(t+(i%2?.45:0))*nz+nx*.09,Z=z-(t+(i%2?.45:0))*nx+nz*.09,c=[0xe9e6da,0x23303a,0xc98b4a][(i*7+(i>>2))%3]
    face('trim',[[X-.5*nz,Y+y,Z+.5*nx],[X,Y+y+.42,Z],[X+.5*nz,Y+y,Z-.5*nx],[X,Y+y-.42,Z]],[nx,0,nz],c)}}
  bays({x,z,l,nx,nz},Math.max(1,Math.round(l/9)),(X,Z,i)=>opening(X,Z,.1,i%2?3:5.2,2.8,nx,nz,0x2f3639,{round:false,nxw:i%2?2:4,nyw:1,bar:0x2f3639,rim:.14}))})
 flat(p,E-.2,ROOF,21);R(.3,122.4,.3,23.6,E,11.4);R(38.2,99.6,24,46.7,E,10)
 for(let i=0;i<13;i++){let a=9+i*8.6;for(let b of [6,18]){let c=[[a-3.4,b-3],[a+3.4,b-3],[a+3.4,b+3],[a-3.4,b+3]].map(([u,v])=>at3(f,u,v,E+.14+4.2*(1-Math.abs(v-12)/11.7)));face('trim',c,up,0x26303f)}}
 {let [x,z]=p.at(-1),[u,v]=p[0],l=hypot(u-x,v-z),q=grid((x+u)/2,(z+v)/2,(u-x)/l,(v-z)/l),n=[q.uz,-q.ux],mid=[(x+u)/2+n[0]*3,(z+v)/2+n[1]*3];if(inside(...mid,p))q=grid((x+u)/2,(z+v)/2,(x-u)/l,(z-v)/l);words('WATERSHED',q,0,6.5,7.5,1,'#2c3b44')}
 dockBridge()}
// a covered lattice bridge from the walkway of Ports Edge
function dockBridge(){
 let f=grid(3061.4,-1048.9,.5964,.8027),L=31.6,W=2.3,LOW=Math.max(gnd(...f.at(L*.35,0)),gnd(...f.at(L*.7,0)))-Y+5.4,H=3.3,STEEL=0xdcdedb,n=9
 box_('trim',f,L/2,0,LOW-.35,L,.35,W*2,0xb9bab4);box_('shell',f,L/2,0,LOW+H,L+.6,.22,W*2+.9,0xf0f0ec)
 for(let s of [-1,1]){for(let y of [LOW,LOW+H-.1])bar(at3(f,0,s*W,y),at3(f,L,s*W,y),.24,STEEL);bar(at3(f,0,s*W,LOW+1.1),at3(f,L,s*W,LOW+1.1),.07,0x8b9092)
  let [x,z]=f.at(L/2,s*(W-.05));strip('rail',x,z,L,-f.uz*s,f.ux*s,LOW,LOW+1.1,STEEL,17)
  for(let i=0;i<=n;i++){bar(at3(f,i*L/n,s*W,LOW),at3(f,i*L/n,s*W,LOW+H),.15,STEEL);if(i<n)bar(at3(f,i*L/n,s*W,i%2?LOW+H:LOW),at3(f,(i+1)*L/n,s*W,i%2?LOW:LOW+H),.13,STEEL)}
  box_('trim',f,L/2,s*(W+.12),LOW+.1,9,.75,.08,0x1f3f66)}
 for(let a of [1.2,L-3]){for(let s of [-1,1]){let [x,z]=f.at(a,s*1.7),g=gnd(x,z)-Y;box_('trim',f,a,s*1.7,g-.4,.7,LOW-g,.7,0x59666e);furniture.push([x,z,x,z,.4,false])}}
 let g=look(f,L/2,-W-.12,0),h=look(f,L/2,W+.12,1);words('Two Oceans Aquarium   ·   Watershed',g,0,LOW+.47,8.6,.6,'#ffffff');words('Two Oceans Aquarium   ·   Watershed',h,0,LOW+.47,8.6,.6,'#ffffff')}

// ================================================================ the Two Oceans Aquarium, 1995: red-brown plaster, green sheds, and blue canvas vaults over the tanks
const AQUA=grid(3029,-934.4,.4793,.8777),AQUB=grid(2979.1,-842.3,-.627,-.779),ORANGE=0xa8765f,VERDI=0x8fb3a2,CANVAS=0x245c9e
// a round-topped canvas roof; its axis runs along a
function vault(f,a0,a1,b0,b1,y,h,colour,n=10){let m=(b0+b1)/2,w=(b1-b0)/2,P=(a,i)=>at3(f,a,m-w*cos(PI*i/n),y+h*sin(PI*i/n)),k=Math.round((a1-a0)/2.6)
 for(let i=0;i<n;i++){let t=PI*(i+.5)/n;for(let j=0;j<k;j++){let p=a0+(a1-a0)*j/k,q=a0+(a1-a0)*(j+1)/k;face('shell',[P(p,i),P(q,i),P(q,i+1),P(p,i+1)],[f.uz*cos(t),sin(t)+.02,-f.ux*cos(t)],j%2?colour:0x2d6bb0)}}
 for(let [a,s] of [[a0,-1],[a1,1]])for(let i=0;i<n;i++)face('shell',[P(a,i),P(a,i+1),at3(f,a,m,y)],aside(f,s),colour)}
function aquarium(p){
 let f=AQUA,g=AQUB,H=9.2;Y=gnd(3040,-900)
 around(p,(x,z,l,nx,nz)=>{let a=f.back(x,z),drum=hypot(x-3018.5,z+911)<15.5
  strip('shell',x,z,l,nx,nz,-4,H,drum?0xd9d4c6:ORANGE);ledge(x,z,l,nx,nz,H-.3,.4,.25,drum?0xf0ede2:0x8f5f4b);if(l<6||drum)return
  let n=Math.max(1,Math.round(l/7.5));bays({x,z,l,nx,nz},n,(X,Z,i)=>{
   for(let t of [-1.1,1.1]){let U=X+t*nz,V=Z-t*nx;opening(U,V,.8,1.7,1.8,nx,nz,0x51555a,{round:false,nxw:1,nyw:1,bar:0x40454a,rim:.1});opening(U,V,4.7,1.7,2.4,nx,nz,0x51555a,{round:false,nxw:1,nyw:2,bar:0x40454a,rim:.1})}
   block(store('trim',X,Z),X+nx*.55,Z+nz*.55,Y+7.25,.1,4.8,1.1,nx,nz,C3(0x5c6468),8,.3);block(store('trim',X,Z),X+nx*.4,Z+nz*.4,Y+4.5,3,.1,.8,nx,nz,C3(0x5c6468),8,.3)})
  for(let i=0;i<=n;i++){let t=(i/n-.5)*(l-.9);block(store('trim',x,z),x+t*nz+nx*.18,z-t*nx+nz*.18,Y-1,H+.7,.9,.45,nx,nz,C3(0xa06f59),8,.3)}})
 flat(p,H-.15,0x8d918c)
 // green sheds: three ridges over the big tanks, one along the quay side, a flat green wing in the middle
 let sheds=[[27,64.5,17,28.6],[27,64.5,28.6,40.2],[27,64.5,40.2,51.4],[29,64.5,1,15.5]];for(let [a0,a1,b0,b1] of sheds)hip(f,a0,a1,b0,b1,H,3.4,VERDI,21,0,0,VERDI)
 for(let [a0,a1,b0,b1] of sheds.slice(0,3)){let m=(b0+b1)/2;face('trim',[[a0+4,.8],[a1-6,.8],[a1-6,4.6],[a0+4,4.6]].map(([a,d])=>at3(f,a,m+d,H+3.55-3.4*d/5.8)),up,0x26303f)}
 mass(f,4,26,34,58,H-.2,H+1.6,VERDI,{type:21,top:VERDI});mass(f,1,26,.6,5,H-.2,H+.9,VERDI,{type:21,top:VERDI})
 mass(g,1.5,21,12,33,H-.2,H+2.2,0x4a4744,{top:0x3f4245});mass(g,40,62,3,27,H-.2,H+.8,0xd9d4c6,{top:0x707574});for(let i=0;i<5;i++)panels(g,44+i*4,15,H+.9,3.2,18)
 // the canvas: a wide vault over the round tank, two smaller ones by the marina side
 {let r=13,c=[3018.5,-911],q=grid(c[0],c[1],.877,.48);turned('shell',c[0],c[1],[[14.2,H-.3],[14.2,H+1.5],[13.6,H+1.5]],28,0xe9e6dc);vault(q,-r*.86,r*.86,-r*.82,r*.82,H+1.4,4.6,CANVAS,12)}
 vault(g,24,42,10,25,H-.1,4.4,CANVAS);vault(g,2,19,1.5,11.5,H-.1,3.6,CANVAS)
 // the way in, facing Dock Road
 let d=grid(...f.at(13.5,-3.4),f.ux,f.uz)
 box_('shell',f,13.5,-1.6,3.9,12,.4,3.6,0x245c9e);for(let a of [8.2,18.8])column(f,a,-3,-.4,3.9,.2,0xe9e6dc,10);words('TWO OCEANS AQUARIUM',d,0,4.9,13,1.25,'#ffffff','#245c9e')
 let k=grid(...g.at(31,-1.2),g.ux,g.uz);words('TWO OCEANS AQUARIUM',k,0,6.4,13,1.25,'#ffffff','#245c9e')}

// ================================================================ the Silo District: No 5 Silo, glass between concrete blades, and the Radisson Red hotel
function siloFive(p){
 let H=31,BASE=5.2,CONC=0xb9b8b0;Y=Math.min(...p.map(q=>gnd(...q)));let s=area2(p)>0?1:-1
 around(p,(x,z,l,nx,nz,A,B)=>{
  strip('shell',x,z,l,nx,nz,-4,BASE,0x77746c,18);ledge(x,z,l,nx,nz,BASE-.2,.45,.7,CONC)
  // every storey has a clear band and a pale edge
  strip('shell',x,z,l,nx,nz,BASE,H,0x59636a,19,[Math.max(1,Math.round(l/1.5)),14,.05,.3]);for(let y=BASE+3.7;y<H-1;y+=3.7)ledge(x,z,l,nx,nz,y-.12,.24,.12,0x8d979c)
  ledge(x,z,l,nx,nz,H-.2,1.1,.5,CONC);if(l<12)return
  bays({x,z,l,nx,nz},Math.round(l/9),(X,Z,i)=>opening(X,Z,.1,6,3.7,nx,nz,CONC,{round:false,nxw:4,nyw:1,bar:0x4c5357,rim:.2}))
  // leaning blades at the ends of the long sides
  for(let [q,t] of [[A,1],[B,-1]]){let P=(o,y,k)=>[q[0]+nx*o+(B[0]-A[0])/l*t*k,Y+y,q[1]+nz*o+(B[1]-A[1])/l*t*k];for(let k of [0,.5])face('shell',[P(0,BASE-1,k),P(.9,BASE-1,k),P(3.4,H+2.4,k),P(0,H+2.4,k)],[(B[0]-A[0])*t*(k?1:-1),0,(B[1]-A[1])*t*(k?1:-1)],CONC)
   face('shell',[P(.9,BASE-1,0),P(.9,BASE-1,.5),P(3.4,H+2.4,.5),P(3.4,H+2.4,0)],[nx,.1,nz],0xcac9c2);face('shell',[P(0,H+2.4,0),P(3.4,H+2.4,0),P(3.4,H+2.4,.5),P(0,H+2.4,.5)],up,CONC)}})
 flat(p,H,0xa9a79f);let m=p.reduce(([x,z],q)=>[x+q[0]/p.length,z+q[1]/p.length],[0,0]),f=grid(3536,-750,.985,-.17)
 for(let [a,b,w,h,d] of [[-6,-2,18,3.4,13],[10,8,9,2.6,8],[-12,-20,7,2.6,8]])box_('shell',f,a,b,H,w,h,d,0x7d8283);for(let i=0;i<6;i++)panels(f,-13.5+i*3,-2,H+3.4,2.4,11)}
function radisson(p){
 let H=25.6,BASE=4,CONC=0xc7c2b4,DARK=0x23282e,RED=0xc4302b;Y=Math.min(...p.map(q=>gnd(...q)))
 around(p,(x,z,l,nx,nz)=>{
  let seed=1;const next=()=>(seed=(seed*16807)%2147483647)/2147483647
  strip('shell',x,z,l,nx,nz,-4,BASE,0x4a4f52);strip('shell',x,z,l,nx,nz,BASE,H,l>40?CONC:DARK)
  bays({x,z,l,nx,nz},Math.round(l/6),(X,Z)=>opening(X,Z,.1,4.8,3.2,nx,nz,0x33383b,{round:false,nxw:3,nyw:1,bar:0x33383b,rim:.14}))
  ledge(x,z,l,nx,nz,BASE-.1,.35,.3,CONC);ledge(x,z,l,nx,nz,H-.3,1.2,.3,l>40?CONC:RED);let n=6,fh=(H-BASE-.6)/n
  if(l>40){ // rooms: deep dark openings, six floors of them
   for(let k=0;k<n;k++)bays({x,z,l,nx,nz},Math.round((l-4)/4.1),(X,Z,i)=>{let y=BASE+.45+k*fh;opening(X,Z,y,3.3,fh-.55,nx,nz,0xa9a598,{round:false,nxw:2,nyw:1,bar:DARK,rim:.12});let c=next();if(c>.82){let t=1.2;block(store('trim',X,Z),X+t*nz+nx*.16,Z-t*nx+nz*.16,Y+y,fh-.55,.8,.12,nx,nz,C3(c>.92?RED:0xe6e3da),8,.3,false)}},2)}
  else{ // the ends: dark glass with patterned red and white panels
   strip('trim',x+nx*.06,z+nz*.06,l-1,nx,nz,BASE+.4,H-.5,0x2c3238,19,[8,n,.06,.3])
   for(let k=0;k<n;k++)for(let i=0;i<8;i++){let c=next();if(c<.45)continue;let t=((i+.5)/8-.5)*(l-1)+(c>.7?.4:-.4),y=BASE+.6+k*fh;block(store('trim',x,z),x+t*nz+nx*.14,z-t*nx+nz*.14,Y+y,fh-.35,.85,.12,nx,nz,C3(c>.8?RED:c>.62?0xe6e3da:0xb86f66),8,.3,false)
    if(c>.8)block(store('trim',x,z),x+t*nz+nx*.18,z-t*nx+nz*.18,Y+y+fh*.3,fh*.2,.85,.1,nx,nz,C3(0xe6e3da),8,.3,false)}}})
 flat(p,H,0x9b9b96)
 // the roof: louvres in red at the town end, plant and panels, and the pool terrace towards the water
 let f=grid(3487,-702,-.121,-.9926) // a runs north along the building
 for(let i=0;i<5;i++)box_('trim',f,.8+i*1.1,0,H+3.3,.25,.5,15,RED);for(let b of [-7,7])for(let a of [.8,5.2])box_('trim',f,a,b,H,.3,3.4,.3,RED)
 for(let [a,b,w,h,d] of [[22,3,16,2.6,5],[42,-2,9,3,7]])box_('shell',f,a,b,H,w,h,d,0x6d7274);for(let i=0;i<12;i++)panels(f,10+i*3.6,-5,H+.3,3,3)
 box_('shell',f,71,0,H,16,.5,9,0xb99a74);box_('trim',f,71,1,H+.5,9,.06,3,0x3fa9b8);for(let [a,b] of [[65,-3],[69,-3.2],[74,-3],[78,2]]){let [x,z]=f.at(a,b);turned('trim',x,z,[[.05,H+.5],[.05,H+2.9]],6,0xd9d9d4);turned('trim',x,z,[[1.4,H+2.7],[.03,H+3.4]],8,0xf2f0ea)}
 let e=grid(p[2][0]*.5+p[3][0]*.5,p[2][1]*.5+p[3][1]*.5,-(p[2][0]-p[3][0]),-(p[2][1]-p[3][1]));words('RADISSON RED',e,0,H+.3,6.5,.9,'#ffffff')}

// the same tools for other files, such as city/quays.js, city/garden.js and city/parliament.js; level() sets the ground that heights count from
CITY.mason={grid,at3,ahead,aside,up,face,glazed,box_,turned,column,hip,opening,triangles,flat,around,strip,ledge,look,wallsOf,mass,bays,cornice,gable,rose,bar,words,stones,hood,tracery,cross:cross_,level:y=>Y=y}

// ================================================================
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 let mark=(name,floors,paint,draw)=>{let b=data.B.find(typeof name==='function'?name:b=>b[3]===name);if(!b||b.draw)return null;b[0]=floors;b.paint=paint;b.draw=()=>draw(b[2]);return b}
 if(area==='bowl'){let hall=mark('Cape Town City Hall',5,HONEY,p=>cityHall(p,hall.carWalls=[]));if(hall)hall.route=true // it has a way up of its own
  mark("St. George's Cathedral",4,SAND,cathedral);mark(b=>!b[3]&&b[2].length===8&&hypot(b[2][0][0]-3147.7,b[2][0][1]-972)<6,6,SAND,bellTower);mark('Iziko South African Museum',3,BUTTER,museum);mark('Mutual Heights',18,GRANITE,mutual);mark('Iziko Slave Lodge',2,LIME,lodge);mark('Groote Kerk',4,STONE,grooteKerk);mark('Mount Nelson Hotel',4,NELSON,nelson)
  // the map has the gateway of the hotel as three small blocks
  for(let [x,z,draw] of [[2605,1693.3,nelsonGate],[2616.4,1696,()=>{}],[2602.5,1691.1,()=>{}]])mark(b=>!b[3]&&b[2].length===4&&hypot(b[2][0][0]-x,b[2][0][1]-z)<.2,2,0xf2f0ea,draw)}
 if(area==='waterfront'){mark('Table Bay Hotel',5,HOTELWALL,tableBay);mark(b=>b[1]===4032&&hypot(b[2][0][0]-3153.7,b[2][0][1]+1454.7)<9,5,CHARCOAL,boulevardShops);mark('Breakwater Parking',2,0xd8d6cf,boulevardGarage)
  mark(b=>b[3]==='Waterfront'&&b[1]===66,1,0xe9e9e4,station);mark('Watershed',2,0xe9e9e4,watershed);mark('Two Oceans Aquarium',3,ORANGE,aquarium);mark('No5 Silo',9,0xb9b8b0,siloFive);mark('Radisson Red Hotel',7,0xc7c2b4,radisson)}})
})()
