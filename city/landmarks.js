// Landmarks of the city modelled by hand: City Hall, the Castle of Good Hope and the Table Bay Hotel.
// Outlines come from the map; roofs were traced from satellite pictures, and fronts and proportions follow photographs.
// Heights are estimates unless a comment says otherwise. None of the pictures are in the game.
// Loaded after city/victoria-wharf.js and applied when the square of a building arrives, like that file.
(()=>{
// A place is [a, b] in metres: a runs along the front, b into the building.
const grid=(x,z,ux,uz)=>{let l=Math.hypot(ux,uz);ux/=l;uz/=l;return {ux,uz,at:(a,b)=>[x+a*ux-b*uz,z+a*uz+b*ux],back:(X,Z)=>[(X-x)*ux+(Z-z)*uz,(Z-z)*ux-(X-x)*uz]}}
let Y=0 // ground level of the building being drawn
const at3=(f,a,b,y)=>{let [x,z]=f.at(a,b);return [x,Y+y,z]},ahead=(f,s)=>[-f.uz*s,0,f.ux*s],aside=(f,s)=>[f.ux*s,0,f.uz*s],up=[0,1,0]
// a flat piece in any position: its corners in order, and a rough direction that it faces
function face(kind,p,out,colour,type=8,win=NOWIN,seed=.3){
 let [A,B,D]=[p[0],p[1],p.at(-1)],u=[0,1,2].map(i=>B[i]-A[i]),v=[0,1,2].map(i=>D[i]-A[i]),n=unit(cross(u,v))
 if(n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0){p=[p[0],...p.slice(1).reverse()];n=n.map(t=>-t);[u]=[[0,1,2].map(i=>p[1][i]-A[i])]}
 let lu=hypot(...u),U=u.map(t=>t/lu),V=unit(cross(n,U)),uv=p.map(q=>{let d=[0,1,2].map(i=>q[i]-A[i]);return [d[0]*U[0]+d[1]*U[1]+d[2]*U[2],d[0]*V[0]+d[1]*V[1]+d[2]*V[2]]})
 // measured upright where the piece stands upright, so that slates and courses lie level
 if(Math.abs(n[1])<.95&&Math.abs(U[1])>.05){let t=unit(cross(up,n)),s=cross(n,t);uv=p.map(q=>{let d=[0,1,2].map(i=>q[i]-A[i]);return [d[0]*t[0]+d[1]*t[1]+d[2]*t[2],d[0]*s[0]+d[1]*s[1]+d[2]*s[2]]})}
 let lo=[0,1].map(i=>Math.min(...uv.map(q=>q[i]))),w=Math.max(...uv.map(q=>q[0]))-lo[0],h=Math.max(...uv.map(q=>q[1]))-lo[1]
 quad(store(kind,p[0][0],p[0][2]),p,n,C3(colour),uv.map(q=>[q[0]-lo[0],q[1]-lo[1],w,h]),win,[type,seed,0,0])}
const glazed=(kind,p,out,nx,ny,colour,bar=.045)=>face(kind,p,out,colour,19,[nx,ny,bar,.3])
const box_=(kind,f,a,b,y,w,h,d,colour,type=8)=>{let [x,z]=f.at(a,b);block(store(kind,x,z),x,z,Y+y,h,w,d,-f.uz,f.ux,C3(colour),type,.3)}
// a turned shape on a vertical axis: [radius, height] from the bottom up, with n sides
function turned(kind,x,z,shape,n,colour,type=8,turn=0){
 for(let k=1;k<shape.length;k++){let [r0,y0]=shape[k-1],[r1,y1]=shape[k]
  for(let i=0;i<n;i++){let u=turn+i*2*PI/n,v=u+2*PI/n,m=(u+v)/2,P=(r,t,y)=>[x+r*cos(t),Y+y,z+r*sin(t)],p=[P(r0,u,y0),P(r0,v,y0),P(r1,v,y1),P(r1,u,y1)]
   if(r1<.02)p.pop();if(r0<.02)p.shift();face(kind,p,[cos(m)*Math.max(.02,Math.abs(y1-y0)),r0-r1,sin(m)*Math.max(.02,Math.abs(y1-y0))],Array.isArray(colour)?colour[k-1]:colour,type)}}}
const column=(f,a,b,y0,y1,r,colour,n=10)=>{let [x,z]=f.at(a,b);turned('trim',x,z,[[r*1.35,y0],[r*1.35,y0+r*.5],[r,y0+r*.8],[r*.86,y1-r*1.5],[r*1.4,y1-r*.4],[r*1.4,y1]],n,colour)}
// a hipped roof over a rectangle; the ridge runs along the longer side, or along a if it is told how far the hips come in
function hip(f,a0,a1,b0,b1,y,h,colour,type=11,in0,in1){
 let across=a1-a0<b1-b0,m=across?(a0+a1)/2:(b0+b1)/2,w=across?(a1-a0)/2:(b1-b0)/2,l0=across?b0:a0,l1=across?b1:a1;in0??=w;in1??=w
 let P=(l,s,t)=>across?at3(f,m+s*w,l,y+t*h):at3(f,l,m+s*w,y+t*h),side=s=>across?aside(f,s):ahead(f,s),end=s=>across?ahead(f,s):aside(f,s),tilt=v=>[v[0]*h,w,v[2]*h]
 for(let s of [-1,1])face('shell',[P(l0,s,0),P(l1,s,0),P(l1-in1,0,1),P(l0+in0,0,1)],tilt(side(s)),colour,type)
 for(let [l,s,i] of [[l0,-1,in0],[l1,1,in1]])face('shell',[P(l,-1,0),P(l,1,0),P(l-s*i,0,1)],i<.1?end(s):tilt(end(s)),i<.1?0xd9cba6:colour,i<.1?8:type)}
// a window with a round or straight head on a wall: the middle of its foot, its size, and the way the wall faces
function opening(x,z,y,w,h,nx,nz,stone,{round=true,glass=true,nxw=2,nyw=4,bar=0xe9e2cf,rim=.26,dark=0x15181a}={}){
 let P=(u,v,o)=>[x+u*nz+o*nx,Y+y+v,z-u*nx+o*nz],n=round?8:0,r=w/2,ring=(g,o)=>{let p=[P(-r-g,round?0:-g,o),P(r+g,round?0:-g,o)];if(!round)return [...p,P(r+g,h+g,o),P(-r-g,h+g,o)];for(let i=0;i<=n;i++){let t=PI*i/n;p.push(P((r+g)*cos(t),h-r+(r+g)*sin(t),o))}return p}
 if(rim)face('trim',ring(rim,.07),[nx,0,nz],stone);glass?glazed('trim',ring(0,.1),[nx,0,nz],nxw,nyw,bar):face('trim',ring(0,.1),[nx,0,nz],dark)}
const triangles=(p,fn)=>{for(let t of T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(...v)),[])){let v=t.map(j=>p[j]);if((v[1][1]-v[0][1])*(v[2][0]-v[0][0])-(v[1][0]-v[0][0])*(v[2][1]-v[0][1])<=0)v.reverse();fn(v)}}
const flat=(p,y,colour,type=10)=>triangles(p,v=>face('shell',v.map(([x,z])=>[x,Y+(typeof y==='function'?y(x,z):y),z]),up,typeof colour==='function'?colour(v):colour,type))
// walk around an outline: middle, length, outward normal, the two corners
const around=(p,fn)=>{let s=area2(p)>0?1:-1;each([...p,p[0]],(x,z,l,r,X,Z,u,v)=>l>.05&&fn(x,z,l,cos(r)*s,-sin(r)*s,[X,Z],[u,v]))}
const strip=(kind,x,z,l,nx,nz,y0,y1,colour,type=8,win=NOWIN,seed=.3,fh=y1-y0)=>panel(store(kind,x,z),x,z,Y+y0,Y+y1,l,nx,nz,C3(colour),win,[type,seed,0,.5],fh)
// a moulding that stands d out from a wall
const ledge=(x,z,l,nx,nz,y,h,d,colour)=>block(store('trim',x,z),x+nx*d/2,z+nz*d/2,Y+y,h,l+d*.9,d,nx,nz,C3(colour),8,.3)

// ================================================================ City Hall, 1905: honey-coloured Bath stone on a base of Table Mountain sandstone
const HALL=grid(3597.75,1023.55,.765,.643),HONEY=0xc9ae82,PALE=0xd9c49c,ROCK=0x8f8370,SLATE=0x5d646b
function cityHall(p,carWalls){
 let f=HALL;Y=gnd(...f.at(0,20))
 let EAVES=14.2,FLOOR=6.6
 around(p,(x,z,l,nx,nz,start,end)=>{
  let [a,b]=f.back(x,z),centre=b<5.4&&Math.abs(a)<12.2,front=nx*-f.uz+nz*f.ux<-.5
  if(centre)return // open behind the columns
  carWalls.push([start,end])
  strip('shell',x,z,l,nx,nz,-4,FLOOR,b<6?HONEY:ROCK,b<6?8:18);strip('shell',x,z,l,nx,nz,FLOOR,EAVES,HONEY)
  ledge(x,z,l,nx,nz,FLOOR-.35,.5,.3,PALE);ledge(x,z,l,nx,nz,EAVES-.75,.4,.3,PALE);ledge(x,z,l,nx,nz,EAVES-.35,.45,.6,PALE)
  // the balustrade along the eaves
  strip('trim',x,z,l,nx,nz,EAVES,EAVES+.25,PALE);ledge(x,z,l,nx,nz,EAVES+1.05,.2,.25,PALE);let m=Math.round(l/.42);if(l>1.2)for(let i=0;i<m;i++){let t=((i+.5)/m-.5)*l;block(store('trim',x,z),x+t*nz,z-t*nx,Y+EAVES+.25,.8,.17,.17,nx,nz,C3(PALE),8,.3,false)}
  if(l<2.6)return
  let n=Math.max(1,Math.round(l/4.3)),w=l/n
  for(let i=0;i<n;i++){let t=((i+.5)/n-.5)*l,X=x+t*nz,Z=z-t*nx,k=Math.min(1.75,w*.45)
   opening(X,Z,1.3,k,3.6,nx,nz,PALE);opening(X,Z,FLOOR+1.5,k,4.3,nx,nz,PALE);ledge(X,Z,k+.8,nx,nz,FLOOR+1.15,.22,.28,PALE);ledge(X,Z,.4,nx,nz,FLOOR+5.75,.55,.22,PALE)}
  // piers of rough stone below, half columns above
  for(let i=0;i<=n;i++){let t=(i/n-.5)*l*(1-.7/l),X=x+t*nz,Z=z-t*nx;block(store('trim',X,Z),X+nx*.12,Z+nz*.12,Y-.3,FLOOR,.85,.34,nx,nz,C3(b<6||front?0x8d8475:ROCK),18,.3,false);block(store('trim',X,Z),X+nx*.12,Z+nz*.12,Y+FLOOR+.15,EAVES-FLOOR-.9,.55,.3,nx,nz,C3(PALE),8,.3,false)}})
 flat(p.filter(q=>{let [a,b]=f.back(...q);return b>5||Math.abs(a)>13}),EAVES-.1,0x77787a)
 // slate roofs, from the satellite picture
 hip(f,-29.5,29.5,7,17.5,EAVES,5.2,SLATE);hip(f,-33,-19.5,18,51,EAVES,5.6,SLATE);hip(f,-16.5,31,30,51.5,EAVES,7.4,SLATE);hip(f,28,41,16,26,EAVES,3.4,SLATE)
 for(let [a,b,h] of [[-24,12.2,8],[-14,12.2,8],[14,12.2,8],[24,12.2,8],[-26,34,8.2],[36,20,6]]){box_('trim',f,a,b,EAVES+2,1.3,h-3,.9,HONEY);box_('trim',f,a,b,EAVES+h-1,1.6,.35,1.2,PALE)}
 for(let a of [-26,-21.5,-17,17,21.5,26]){box_('trim',f,a,8.6,EAVES+1,1.7,1.7,2,0x3c4146);hip(f,a-1,a+1,7.4,10.4,EAVES+2.7,.8,SLATE,11)}
 // the two end pavilions: an attic with a gable to each street under a steep roof with an iron cresting
 for(let s of [-1,1]){let [a0,a1]=s<0?[-42.4,-29.8]:[29.8,42.4],m=(a0+a1)/2
  for(let [x0,x1,y0,y1,b0,b1] of [[a0+.7,a1-.7,EAVES,EAVES+3.4,1,14]])box_('shell',f,(x0+x1)/2,(b0+b1)/2,y0,x1-x0,y1-y0,b1-b0,HONEY)
  hip(f,a0+.4,a1-.4,.7,14.3,EAVES+3.4,6,SLATE);box_('trim',f,m,7.5,EAVES+9.2,3.4,.6,.5,0x33373b);for(let t of [-1,1])box_('trim',f,m+t*1.5,7.5,EAVES+9.4,.25,1.7,.25,0x33373b)
  let gable=(X,Z,nx,nz)=>{let g=grid(X,Z,-nz,nx) // b runs into the building
   box_('shell',g,0,.5,EAVES,5.2,5,1.4,HONEY);opening(...g.at(0,-.2),EAVES+1.2,1.6,3,nx,nz,PALE,{round:false});box_('trim',g,0,.2,EAVES+4.7,5.8,.4,1.9,PALE)
   face('shell',[at3(g,-2.9,-.4,EAVES+5.1),at3(g,2.9,-.4,EAVES+5.1),at3(g,0,-.4,EAVES+7.6)],[nx,0,nz],PALE);for(let t of [-1,1])face('shell',[at3(g,t*2.9,-.4,EAVES+5.1),at3(g,t*2.9,1.4,EAVES+5.1),at3(g,0,1.4,EAVES+7.6),at3(g,0,-.4,EAVES+7.6)],[g.ux*t,1,g.uz*t],PALE)
   for(let [t,y] of [[-2.7,5.1],[2.7,5.1],[0,7.5]]){let q=g.at(t,.2);turned('trim',...q,[[.3,EAVES+y],[.18,EAVES+y+.5],[.36,EAVES+y+.95],[.02,EAVES+y+1.7]],6,PALE)}}
  gable(...f.at(m,.9),f.uz,-f.ux);gable(...f.at(s<0?a0+.9:a1-.9,7.5),f.ux*s,f.uz*s)}
 // the portico: giant columns in pairs under the pediment
 let wall=5.5,TOPP=15.6
 carWalls.push([f.at(-14.8,wall),f.at(14.8,wall)])
 for(let side of [-1,1]){
  let corners=[[7.75,.25],[11.9,.25],[11.9,wall],[7.75,wall]].map(([a,b])=>f.at(side*a,b))
  for(let i=1;i<4;i++)carWalls.push([corners[i-1],corners[i]])
  carWalls.push([corners[3],corners[0]])}
 {let [x,z]=f.at(0,wall);strip('shell',x,z,29.6,f.uz,-f.ux,-4,EAVES,HONEY)}
 box_('shell',f,0,wall+5,EAVES-1,23,TOPP+1-EAVES,10,HONEY)
 for(let a of [-10.9,-8.8,8.8,10.9]){box_('trim',f,a,1.2,-.3,1.9,4.6,1.9,HONEY);column(f,a,1.2,4.3,TOPP,.68,PALE,14)}
 for(let s of [-1,1])box_('trim',f,s*9.85,3.4,-.3,4.1,4.6,4.6,HONEY)
 for(let a of [-4.95,-1.65,1.65,4.95])box_('trim',f,a,wall-.2,FLOOR,.8,TOPP-FLOOR,.6,PALE)
 for(let a of [-6.8,-3.3,0,3.3,6.8]){let q=f.at(a,wall);opening(...q,FLOOR+1,1.7,4.6,f.uz,-f.ux,PALE,{round:false,nyw:3});opening(...q,FLOOR+6.6,1.2,1.2,f.uz,-f.ux,PALE,{nxw:1,nyw:1})}
 box_('shell',f,0,4.9,TOPP,24.6,2.4,10.6,HONEY);box_('trim',f,0,4.9,TOPP+.85,24.9,.18,10.9,PALE);box_('trim',f,0,4.9,TOPP+2.2,26,.5,12,PALE)
 {let y=TOPP+2.7,h=4.7,w=13,b0=-1.1,b1=12
  face('shell',[at3(f,-w+1,b0+.7,y),at3(f,w-1,b0+.7,y),at3(f,0,b0+.7,y+h-.5)],ahead(f,-1),HONEY)
  for(let s of [-1,1]){face('shell',[at3(f,s*w,b0,y),at3(f,s*w,b1,y),at3(f,0,b1,y+h),at3(f,0,b0,y+h)],[f.ux*s*h,w,f.uz*s*h],SLATE,11);face('trim',[at3(f,s*w,b0,y-.05),at3(f,0,b0,y+h),at3(f,0,b0,y+h-.75),at3(f,s*(w-2),b0,y-.05)],ahead(f,-1),PALE);face('trim',[at3(f,s*(w-2),b0,y-.05),at3(f,0,b0,y+h-.75),at3(f,0,b0+.7,y+h-.75),at3(f,s*(w-2),b0+.7,y-.05)],[-f.ux*s,-1,-f.uz*s],PALE)}
  // the carved arms, as a relief of plain shapes
  for(let [a,v,r] of [[0,1.9,.95],[-1.9,1.2,.7],[1.9,1.2,.7],[-3.8,.8,.55],[3.8,.8,.55],[-5.8,.6,.4],[5.8,.6,.4]]){let [x,z]=f.at(a,b0+.62);face('trim',Array.from({length:10},(_,i)=>[x+r*cos(i*PI/5)*f.ux,Y+y+v+r*1.15*sin(i*PI/5),z+r*cos(i*PI/5)*f.uz]),ahead(f,-1),PALE)}
  for(let a of [-2.2,0,2.2])box_('trim',f,a,-1.4,FLOOR+1.2,.12,11,.12,0xe8e8e4)}
 // the entrance porch: polished granite columns, three arches and a balcony on top
 for(let a of [-6.3,-2.1,2.1,6.3])column(f,a,.5,.9,5.6,.4,0x4a3b38,12)
 box_('trim',f,0,3,-.3,14.6,1.2,6.4,0xb9ab8c);box_('trim',f,0,2.6,5.6,14.4,1.1,5.4,HONEY);box_('trim',f,0,2.6,6.7,15,.35,6,PALE);for(let a of [-6.9,-2.3,2.3,6.9])box_('trim',f,a,-.1,7.05,.7,1.3,.6,PALE);box_('trim',f,0,-.1,8,14,.22,.4,PALE)
 for(let i=0;i<34;i++)box_('trim',f,-6.5+i*13/33,-.1,7.05,.16,.95,.16,PALE)
 for(let a of [-4.2,0,4.2]){let q=f.at(a,wall-.05);opening(...q,.9,2.5,4.4,f.uz,-f.ux,PALE,{glass:false,dark:0x231a14})}
 for(let i=0;i<4;i++)box_('trim',f,0,-.5-i*.35,-.3,12.4+i*.5,1-i*.22,.5,0xb3a586)
 // the clock tower, half the size of the one in Westminster: about 60 m to the vane
 let b=22.6,[tx,tz]=f.at(0,b),face4=fn=>{for(let i=0;i<4;i++){let c=[[-f.uz,f.ux],[f.ux,f.uz]][i%2].map(v=>v*(i<2?1:-1));fn(c[0],c[1],h=>[tx+c[0]*h,tz+c[1]*h])}}
 box_('shell',f,0,b,EAVES-2,11,15.8,11,HONEY);box_('trim',f,0,b,EAVES+6,11.4,.4,11.4,PALE);box_('trim',f,0,b,28,12.2,.7,12.2,PALE)
 box_('shell',f,0,b,28.7,9.2,8.4,9.2,HONEY)
 face4((nx,nz,q)=>{for(let t of [-2.9,2.9]){let [x,z]=q(5.5);opening(x+t*nz,z-t*nx,EAVES+7.6,1.5,4.6,nx,nz,PALE,{glass:false})}
  for(let t of [-1.55,0,1.55]){let [x,z]=q(4.6);opening(x+t*nz,z-t*nx,30,1,5,nx,nz,PALE,{glass:false,rim:.16})}
  for(let t of [-3.7,-2.5,2.5,3.7]){let [x,z]=q(4.9);turned('trim',x+t*nz,z-t*nx,[[.42,28.7],[.34,29.2],[.3,35.6],[.46,36.2],[.46,36.5]],8,PALE)}})
 box_('trim',f,0,b,36.5,11.2,.9,11.2,PALE);box_('trim',f,0,b,37.4,10.4,.9,10.4,HONEY)
 for(let i of [-1,1])for(let j of [-1,1])turned('trim',...f.at(i*4.6,b+j*4.6),[[.75,37.4],[.75,39.3],[.95,39.5],[.6,39.9],[.12,42.8],[.02,43]],8,PALE)
 {let turn=Math.atan2(f.uz,f.ux)+PI/8 // the clock stage has its corners cut off
  turned('shell',tx,tz,[[4.5,38.3],[4.5,45.6],[5,45.7],[5,46.3],[4.4,46.4],[4.3,47.4],[4.55,47.5],[4.35,48.6],[3.7,50],[2.5,51.2],[1.5,51.7]],8,HONEY,8,turn);turned('trim',tx,tz,[[1.35,51.5],[1.35,53.8],[1.75,53.9],[1.6,54.3],[.8,55.3],[.35,55.9],[.3,56.6],[.5,56.9],[.2,57.4],[.05,57.6],[.05,60]],8,PALE,8,turn)}
 face4((nx,nz,q)=>{let [x,z]=q(4.2),t=[nz,-nx],P=(r,u,o)=>[x+r*sin(u)*t[0]+o*nx,Y+41.9+r*cos(u),z+r*sin(u)*t[1]+o*nz],ring=(r,o)=>Array.from({length:24},(_,i)=>P(r,i*PI/12,o)),k=[t[0],0,t[1]]
  // a flat pediment over the dial
  let g=grid(x,z,-nz,nx);box_('trim',g,0,-.1,38.4,4.6,6.4,.5,HONEY);box_('trim',g,0,-.2,44.7,5.3,.35,.9,PALE);face('trim',[at3(g,-2.7,-.5,45.05),at3(g,2.7,-.5,45.05),at3(g,0,-.5,46.5)],[nx,0,nz],PALE)
  face('trim',ring(1.95,.4),[nx,0,nz],0x6d5a35);face('trim',ring(1.75,.44),[nx,0,nz],0xf3f1e6)
  for(let i=0;i<12;i++){let u=i*PI/6;face('trim',[P(1.35,u-.05,.47),P(1.35,u+.05,.47),P(1.65,u+.04,.47),P(1.65,u-.04,.47)],[nx,0,nz],0x1c1c1c)}
  for(let [r,u,w] of [[1.45,.35,.05],[1,2.1,.1]])face('trim',[P(.25,u+PI-.25,.5),P(.25,u+PI+.25,.5),P(r,u+w,.5),P(r,u-w,.5)],[nx,0,nz],0x1c1c1c)})}

// ================================================================ the Castle of Good Hope, 1666 to 1679
const BASTIONS=[[[3870.3,1074.2],[3859.9,1065.3],[3823.9,1086.8],[3857.8,1112.7],[3869,1105.8]],[[3903.6,1161.5],[3891.7,1168.6],[3900.2,1209.3],[3934.7,1186.4],[3931.4,1173.1]],[[3995.6,1158.1],[3998.7,1170.9],[4040.3,1175.4],[4029.6,1134.8],[4015.8,1134.2]],[[4020.7,1068.3],[4034.4,1069.3],[4051.6,1030.3],[4009.3,1028.3],[4003.5,1042.6]],[[3946.3,1018.9],[3942.7,1017.4],[3948,1004.6],[3917.6,976],[3903.1,1015.7],[3913.6,1025.2]]]
const GATE=[[3891.8,1048.1],[3888,1052.5]],INNER=[[3902.3,1057.3],[3898.5,1061.6]],WALL=7.6,PARAPET=9.5,OCHRE=0xd2ab5e,CREAM=0xe6d9b8
const spot=(p,[x,z])=>p.findIndex(q=>Math.abs(q[0]-x)<.06&&Math.abs(q[1]-z)<.06)
// The outline of the map is one line that runs around the walls, cuts through them and runs around the courtyards.
// This moves the cut to the gate, so that one can walk in.
function openGate(p){
 let i=spot(p,[3946.3,1018.9]),j=spot(p,[3946.1,1018.8]),k=spot(p,INNER[1]),m=spot(p,INNER[0]),o=spot(p,GATE[0]),e=spot(p,GATE[1]);if([i,j,k,m,o,e].some(v=>v<0))return null
 let outer=[...p.slice(e),...p.slice(0,i+1),...p.slice(j+1,o+1)],inner=[...p.slice(m,j),...p.slice(i+1,k+1)];return {ring:[...outer,...inner],outer,inner}}
let rubble=null
function rubbleMat(){ // rough brown stones in pale mortar
 if(rubble)return rubble;let c=document.createElement('canvas');c.width=c.height=1024;let g=c.getContext('2d');g.fillStyle='#a89a83';g.fillRect(0,0,1024,1024)
 let tones=['#6b5745','#7d6a55','#8a6f50','#5b5048','#96795a','#74706a','#4f463f','#9b8a70'],n=11
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){let s=1024/n,x=(i+(j%2)*.5+.5+(rand()-.5)*.5)*s,y=(j+.5+(rand()-.5)*.35)*s,r=s*(.5+rand()*.12),q=Array.from({length:7},(_,k)=>[k*PI*2/7+rand()*.5,r*(.75+rand()*.4)]);g.fillStyle=tones[Math.floor(rand()*8)]
  for(let ox of [-1024,0,1024])for(let oy of [-1024,0,1024]){g.beginPath();for(let [t,l] of q)g.lineTo(x+ox+l*cos(t)*1.15,y+oy+l*sin(t)*.85);g.closePath();g.fill()}}
 for(let i=0;i<14000;i++){g.fillStyle=rand()<.5?'rgba(255,245,220,.12)':'rgba(20,12,5,.14)';g.fillRect(rand()*1024,rand()*1024,2+rand()*4,2+rand()*4)}
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
 return rubble=new T.MeshStandardMaterial({map:t,roughness:.95,envMapIntensity:.4})}
function castle(p,parts_){
 let {ring,outer,inner}=parts_;Y=gnd(3950,1095)
 let pos=[],nor=[],uv=[],run=0
 // the walls outside: rubble below, brick parapet above
 around(ring,(x,z,l,nx,nz,A,B)=>{
  let out=outer.some(q=>q===A||q[0]===A[0]&&q[1]===A[1])&&outer.some(q=>q[0]===B[0]&&q[1]===B[1])
  let gate=[A,B].every(q=>[...GATE,...INNER].some(e=>hypot(e[0]-q[0],e[1]-q[1])<.1))
  if(gate){strip('shell',x,z,l,nx,nz,-4,WALL,CREAM);return}
  if(out){strip('shell',x,z,l,nx,nz,-4,WALL,0x7d6b57,18);strip('shell',x,z,l,nx,nz,WALL,PARAPET-.3,0x70503f,20);ledge(x,z,l,nx,nz,PARAPET-.3,.3,.12,0x5b4a44)
   strip('shell',x-nx*.9,z-nz*.9,l,-nx,-nz,WALL,PARAPET,0x70503f,20);let q=[A,B,[B[0]-nx*.9,B[1]-nz*.9],[A[0]-nx*.9,A[1]-nz*.9]];face('shell',q.map(([a,b])=>[a,Y+PARAPET,b]),up,0x6e5850,20)
   let e=.04,P=(q,y)=>[q[0]+nx*e,Y+y,q[1]+nz*e];for(let [q,y,u] of [[A,-3,0],[B,-3,l],[B,WALL,l],[A,-3,0],[B,WALL,l],[A,WALL,0]]){pos.push(...P(q,y));nor.push(nx,0,nz);uv.push((run+u)/7,y/7)}run+=l;return}
  // the buildings around the courtyards: two storeys in ochre with white frames
  let small=l<3.2;strip('shell',x,z,l,nx,nz,-4,WALL+.9,OCHRE,small?8:4,small?NOWIN:[3.6,.36,1.15,2.95],hash(x,z),4.1);ledge(x,z,l,nx,nz,WALL+.55,.4,.28,CREAM);ledge(x,z,l,nx,nz,-.3,.75,.06,0x6f665a)
  strip('shell',x-nx*.4,z-nz*.4,l,-nx,-nz,WALL,WALL+.9,OCHRE)
  if(l>16)for(let t=-l/2+6;t<l/2-4;t+=13){let X=x+t*nz-nx*3,Z=z-t*nx-nz*3;if(!inside(X,Z,ring))continue;block(store('trim',X,Z),X,Z,Y+WALL,3.4,1.1,.9,nx,nz,C3(0x8f4f3e),20,.3);block(store('trim',X,Z),X,Z,Y+WALL+3.4,.3,1.4,1.2,nx,nz,C3(0x7a4436),20,.3)}
  if(l>9){let X=x,Z=z;opening(X+nx*.03,Z+nz*.03,0,1.5,2.9,nx,nz,CREAM,{glass:false,dark:0x2f4a3a})}})
 let g=new T.BufferGeometry();for(let [k,v,s] of [['position',pos,3],['normal',nor,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,s))
 { // the triangles above run whichever way the outline does: turn those that face in
  let a=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,V=i=>new T.Vector3().fromBufferAttribute(a,i);for(let i=0;i<a.count;i+=3){let k=V(i+1).sub(V(i)).cross(V(i+2).sub(V(i)));if(k.dot(new T.Vector3().fromBufferAttribute(n,i))<0)for(let [at,s] of [[a,3],[u,2]])for(let c=0;c<s;c++){let q=at.array[(i+1)*s+c];at.array[(i+1)*s+c]=at.array[(i+2)*s+c];at.array[(i+2)*s+c]=q}}}
 g.computeBoundingSphere();let o=new T.Mesh(g,rubbleMat());o.receiveShadow=true;plaques.add(o)
 // roofs one can see from the mountain: tiles in the west and south, slate-grey walks on the other sides, grass on the bastions
 flat(ring,WALL,v=>{let x=(v[0][0]+v[1][0]+v[2][0])/3,z=(v[0][1]+v[1][1]+v[2][1])/3;return x>3996||z<1040&&x>3930?0x8b8d8c:0xb07f6a})
 for(let b of BASTIONS){flat(b,WALL+.12,0x67793f,18);let [x,z]=b.reduce(([a,c],q)=>[a+q[0]/b.length,c+q[1]/b.length],[0,0]);let h=grid(x,z,1,0);box_('trim',h,0,0,WALL,6,3,4.5,OCHRE);box_('trim',h,0,0,WALL+3,6.4,.3,4.9,CREAM)}
 // ---- the gateway and its bell tower, between the bastions Leerdam and Buren
 let mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],[gx,gz]=mid(...GATE),[ix,iz]=mid(...INNER),l=hypot(ix-gx,iz-gz),f=grid(gx,gz,-(iz-gz)/l,(ix-gx)/l),deep=f.back(ix,iz)[1]
 if(deep<0)f=grid(gx,gz,(iz-gz)/l,-(ix-gx)/l)
 let IRON=0x64757f,BRICK_=0x8f7c5c
 // vault over the passage, and an arch at each end
 box_('shell',f,0,l/2,4.9,6.2,PARAPET-4.9,l,0x70503f,20)
 for(let [b,s,c] of [[0,-1,BRICK_],[l,1,OCHRE]]){for(let t of [-1,1])box_('shell',f,t*2.35,b-s*.5,-.5,1.3,5.6,1.1,c)
  let n=10,r=1.7,h=3;for(let i=0;i<n;i++){let u=PI*i/n,v=PI*(i+1)/n;face('trim',[at3(f,r*cos(u),b+.06*s,h+r*sin(u)),at3(f,r*cos(v),b+.06*s,h+r*sin(v)),at3(f,2.9*cos(v)*(1+.01),b+.06*s,5.1),at3(f,2.9*cos(u)*(1+.01),b+.06*s,5.1)],ahead(f,s),c);face('trim',[at3(f,r*cos(u),b+.06*s,h+r*sin(u)),at3(f,r*cos(v),b+.06*s,h+r*sin(v)),at3(f,r*cos(v),b-1*s,h+r*sin(v)),at3(f,r*cos(u),b-1*s,h+r*sin(u))],[-f.ux*cos((u+v)/2),-sin((u+v)/2),-f.uz*cos((u+v)/2)],c)}}
 for(let t of [-1,1])furniture.push([...f.at(t*2.4,.5),...f.at(t*2.4,l-.5),.65,false])
 // the portal of grey-blue stone
 for(let t of [-1,1]){box_('trim',f,t*2.55,-.5,-.3,1.15,1.1,1,IRON);box_('trim',f,t*2.55,-.4,.8,.85,4.2,.7,IRON);box_('trim',f,t*2.55,-.5,4.9,1.2,.45,1,IRON)}
 box_('trim',f,0,-.4,5.35,6.5,.9,.8,IRON);box_('trim',f,0,-.55,6.25,7.1,.3,1.15,IRON);face('trim',[at3(f,-3.4,-.8,6.55),at3(f,3.4,-.8,6.55),at3(f,0,-.8,8.9)],ahead(f,-1),0x71828c);for(let t of [-1,1])face('trim',[at3(f,t*3.55,-1.1,6.5),at3(f,t*3.55,.1,6.5),at3(f,0,.1,9.15),at3(f,0,-1.1,9.15)],[f.ux*t,1,f.uz*t],IRON)
 {let [x,z]=f.at(0,-.86);face('trim',Array.from({length:10},(_,i)=>[x+.7*cos(i*PI/5)*f.ux,Y+7.5+.7*sin(i*PI/5),z+.7*cos(i*PI/5)*f.uz]),ahead(f,-1),0x8b99a0)}
 // the tower of small yellow bricks, open around the bell
 let [tx,tz]=f.at(0,2.3),turn=Math.atan2(f.uz,f.ux)+PI/8
 turned('shell',tx,tz,[[2.9,WALL],[2.75,12],[3.1,12.1],[3.1,12.5],[0,12.5]],8,BRICK_,20,turn);turned('trim',tx,tz,[[.5,12.6],[.62,13.3],[.42,14.2],[.1,14.6]],10,0x57503c)
 for(let i=0;i<8;i++){let u=turn+i*PI/4,x=tx+2.15*cos(u),z=tz+2.15*sin(u);turned('trim',x,z,[[.42,12.5],[.42,16.2]],6,BRICK_,20)}
 turned('shell',tx,tz,[[2.1,15.9],[2.6,16],[2.95,16.5],[2.95,16.8],[2.45,16.9],[2.3,17.7],[1.8,18.5],[1,19.1],[.25,19.3],[.12,19.4],[.09,21],[.3,21.2],[.3,21.5],[.06,21.7],[.04,23.6],[.01,23.7]],12,BRICK_,8)
 // ---- the Kat balcony on the wall across the courtyard
 {let k=grid(3934.5,1088.4,.848,-.53),[,b]=k.back(3925,1070);let s=b>0?1:-1 // towards the first courtyard
  for(let a of [-3.6,-1.2,1.2,3.6])column(k,a,s*3.4,1.5,6,.24,CREAM);box_('trim',k,0,s*1.9,-.3,9,1.8,4,0xb7ab93);box_('trim',k,0,s*1.9,6,9,.5,4,CREAM);face('trim',[at3(k,-4.6,s*3.95,6.5),at3(k,4.6,s*3.95,6.5),at3(k,0,s*3.95,8.4)],ahead(k,s),CREAM);for(let t of [-1,1])face('trim',[at3(k,t*4.7,s*4,6.5),at3(k,t*4.7,s*-.5,6.5),at3(k,0,s*-.5,8.45),at3(k,0,s*4,8.45)],[k.ux*t,1,k.uz*t],0xb07f6a)
  for(let i=0;i<6;i++)for(let t of [-1,1])box_('trim',k,t*(5+i*.55),s*2.6,-.3,.6,1.6-i*.26,2,0xb7ab93)}}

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

// ================================================================
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 let mark=(name,floors,paint,draw)=>{let b=data.B.find(b=>b[3]===name);if(!b||b.draw)return null;b[0]=floors;b.paint=paint;b.draw=()=>draw(b[2]);return b}
 if(area==='bowl'){let hall=mark('Cape Town City Hall',5,HONEY,p=>cityHall(p,hall.carWalls=[]))
  let c=data.B.find(b=>b[3]==='Castle of Good Hope');if(c&&!c.draw){let q=openGate(c[2]);if(q){c[2]=q.ring;c[0]=2;c.paint=0x94826b;c.draw=()=>castle(c[2],q)}}}
 if(area==='waterfront')mark('Table Bay Hotel',5,HOTELWALL,tableBay)})
})()
