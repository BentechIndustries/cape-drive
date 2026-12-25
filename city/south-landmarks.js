'use strict' // keeps the names of the functions below out of the game's own
// Landmarks of the southern suburbs, modelled by hand from aerial pictures: the cricket ground and the rugby stadium in
// Newlands, Rhodes Memorial, the Sarah Baartman Hall with its steps, and Mostert's Mill.
// Loaded after city/south.js. The mapped outlines of the stands and the mill are replaced when their squares arrive, so
// the tables can be made again by tools/city.py without losing anything here.
{
const CONCRETE=0xb9b5aa,GRANITE=0xa39b8d,GREENROOF=0x7d9a84,CREAMWALL=0xe5dcc6
const solidKind=(type=8)=>[type,.3,0,0]
// a flat face through its corners, facing the side that `out` points to, or both sides without it
function face(s,q,col,out,type){
 let n=[0,0,0];q.forEach((a,i)=>{let b=q[(i+1)%q.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1])})
 let l=Math.hypot(...n);if(l<1e-6)return;n=n.map(v=>v/l)
 if(out&&n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0){q=[...q].reverse();n=n.map(v=>-v)}
 let c=C3(col),t=[q[1][0]-q[0][0],q[1][1]-q[0][1],q[1][2]-q[0][2]],m=Math.hypot(...t)||1;t=t.map(v=>v/m);let u=[n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]]
 let uv=q.map(p=>{let d=[p[0]-q[0][0],p[1]-q[0][1],p[2]-q[0][2]];return [d[0]*t[0]+d[1]*t[1]+d[2]*t[2]+20,d[0]*u[0]+d[1]*u[1]+d[2]*u[2]+20]})
 quad(s,q,n,c,uv,NOWIN,solidKind(type))
 if(!out)quad(s,[...q].reverse(),n.map(v=>-v),c,[...uv].reverse(),NOWIN,solidKind(type))}

// ---------------------------------------------------------------- stands
// at(t, d) is the place a share t along the front of the stand and d metres back from it. tiers: [from, to, height at the
// front, height at the back]. roof: [from, to, height at the front, height at the back]. Heights are above the field.
function stand({at,n,field,depth,tiers,roof,seat,roofCol,wall=CREAMWALL}){
 let mid=at(.5,depth/2),s=store('shell',...mid),P=(t,d,y)=>{let [x,z]=at(t,d);return [x,field+y,z]},low=-3
 let away=t=>{let a=at(t,0),b=at(t,1);return [b[0]-a[0],0,b[1]-a[1]]},end=k=>{let a=at(k,0),b=at(k?.99:.01,0);return [a[0]-b[0],0,a[1]-b[1]]}
 // The terrain under a stand is sloped, even where the field is flat.
 // Keep the first riser above it and take the base down to solid ground.
 let lip=1
 for(let i=0;i<=n;i++){
  let front=gnd(...at(i/n,0))-field,back=gnd(...at(i/n,depth))-field
  lip=Math.max(lip,front+.8);low=Math.min(low,front-1,back-1)}
 for(let [d0,d1,y0,y1] of tiers){
  if(!d0)y0=Math.min(lip,y1-.5)
  let rows=Math.max(2,Math.round((d1-d0)/1.6)),D=(d1-d0)/rows,H=(y1-y0)/rows
  for(let i=0;i<n;i++){
   let a=i/n,b=(i+1)/n,out=away((a+b)/2),front=out.map(v=>-v),aisle=(a*.88+b*.12)
   face(s,[P(a,d0,d0?y0-1.2:low),P(b,d0,d0?y0-1.2:low),P(b,d0,y0),P(a,d0,y0)],CONCRETE,front)
   for(let k=0;k<rows;k++){
    let d=d0+k*D,y=y0+k*H
    face(s,[P(a,d,y),P(b,d,y),P(b,d+D,y),P(a,d+D,y)],CONCRETE,[0,1,0])
    face(s,[P(a,d+D,y),P(aisle,d+D,y),P(aisle,d+D,y+H),P(a,d+D,y+H)],CONCRETE,front)
    face(s,[P(aisle,d+D,y),P(b,d+D,y),P(b,d+D,y+H),P(aisle,d+D,y+H)],seat,front)}
   if(d0)face(s,[P(a,d0,y0-1.2),P(b,d0,y0-1.2),P(b,d1,y1-1.2),P(a,d1,y1-1.2)],0x8d8a82,[0,-1,0])}
  for(let k of [0,1])face(s,d0?[P(k,d0,y0-1.2),P(k,d1,y1-1.2),P(k,d1,y1),P(k,d0,y0)]:[P(k,d0,low),P(k,d1,low),P(k,d1,y1),P(k,d0,y0)],CONCRETE,end(k))}
 // Close the ends below the upper tier. The lower bank only reaches
 // part of the way to the rear wall.
 let lower=tiers[0]
 if(depth>lower[1])for(let k of [0,1]){
  let d=lower[1],h=lower[3]
  face(s,[P(k,d,low),P(k,depth,low),P(k,depth,h),P(k,d,h)],wall,end(k))}
 let last=tiers.at(-1),top=roof?roof[3]-.2:last[3]+1.1,back=Math.max(depth,last[1])
 for(let i=0;i<n;i++){let a=i/n,b=(i+1)/n,out=away((a+b)/2)
  face(s,[P(a,back,low),P(b,back,low),P(b,back,top),P(a,back,top)],wall,out)
  face(s,[P(a,back-.3,last[3]),P(b,back-.3,last[3]),P(b,back-.3,top),P(a,back-.3,top)],wall,out.map(v=>-v))
  if(!roof){face(s,[P(a,back-.3,top),P(b,back-.3,top),P(b,back,top),P(a,back,top)],wall,[0,1,0]);continue}
  // bands on the outside show the floors behind it
  for(let y=4;y<top-3;y+=4.2)face(s,[P(a+.1/n,back+.05,y),P(b-.1/n,back+.05,y),P(b-.1/n,back+.05,y+1.3),P(a+.1/n,back+.05,y+1.3)],0x4a5357,out,13)
  let [r0,r1,h0,h1]=roof
  face(s,[P(a,r0,h0),P(b,r0,h0),P(b,r1,h1),P(a,r1,h1)],roofCol,[0,1,0],9);face(s,[P(a,r0,h0-.5),P(b,r0,h0-.5),P(b,r1,h1-.5),P(a,r1,h1-.5)],0xb9b4a8,[0,-1,0],13)
  face(s,[P(a,r0,h0-.7),P(b,r0,h0-.7),P(b,r0,h0),P(a,r0,h0)],0xe9e6dc,out.map(v=>-v),13);face(s,[P(a,r1,h1-.7),P(b,r1,h1-.7),P(b,r1,h1),P(a,r1,h1)],0xe9e6dc,out,13)
  if(i%2){let d=(r0+r1)/2,[x,z]=at(a,d),y=h0+(h1-h0)*.5,o=away(a),k=tiers.find(q=>d>=q[0]&&d<=q[1])||last,g=k[2]+(k[3]-k[2])*Math.max(0,Math.min(1,(d-k[0])/(k[1]-k[0])));block(s,x,z,field+g-.5,y-g,.35,.5,o[0],o[2],C3(0xdedbd2),13,.3,false)}}
 if(roof)for(let k of [0,1]){let [r0,r1,h0,h1]=roof;face(s,[P(k,r0,h0-.7),P(k,r1,h1-.7),P(k,r1,h1),P(k,r0,h0)],0xe9e6dc,end(k),13)}}
// the outline of a stand on the ground, for the map and for whatever runs into it
const outline=(at,n,depth)=>[...Array.from({length:n+1},(_,i)=>at(i/n,0)),...Array.from({length:n+1},(_,i)=>at(1-i/n,depth))].map(q=>q.map(v=>Math.round(v*10)/10))
const row=(floors,paint,name,ring,draw)=>{let a=0;ring.forEach((q,i)=>{let r=ring[(i+1)%ring.length];a+=q[0]*r[1]-r[0]*q[1]});let b=[floors,Math.round(Math.abs(a/2)),ring,name,999,'local'];b.paint=paint;b.draw=draw;return b}

// the cricket ground: stands round an oval, by the angle they cover, clockwise from east as seen from above
const OVAL=[7753,6396,73,75],arc=(a0,a1)=>(t,d)=>{let a=(a0+(a1-a0)*t)*Math.PI/180;return [OVAL[0]+(OVAL[2]+d)*Math.cos(a),OVAL[1]+(OVAL[3]+d)*Math.sin(a)]}
const CRICKET=[
 {name:'North Stand',a:[-36,14],depth:29,tiers:[[0,13,1,6],[15,28,8.5,14]],roof:[13,31,17,15.5]},
 {name:"Members' Pavilion",a:[68,104],depth:24,tiers:[[0,10,1,5],[11,23,7,12.5]],roof:[7,26,15.5,14]},
 {name:"President's Pavilion",a:[106,157],depth:33,tiers:[[0,18,1,8.5],[20,32,10,15]],roof:[18,35,18,16.5]},
 {name:'Railway Stand',a:[158,213],depth:21,tiers:[[0,20.5,1,9]]},
 {name:'Kelvin Grove stand',a:[-116,-76],depth:20,tiers:[[0,9,1,4.5],[10,19.5,8,14]],roof:[3,21,19,17]},
 {name:'Pavilion',a:[-66,-41],depth:21,tiers:[[0,9,1,4.5],[10,20.5,8,14.5]],roof:[3,23,19,17.5]}]
// the rugby stadium: a field with a stand on each side; u runs north along the field, v east across it
const RUGBY=(u,v)=>[7661+.402*u+.916*v,6080-.916*u+.402*v],side=(a,b,out)=>(t,d)=>RUGBY(a[0]+(b[0]-a[0])*t+out[0]*d,a[1]+(b[1]-a[1])*t+out[1]*d)
const STADIUM=[
 {name:'Railway Stand',at:side([-8,-3],[121,1],[0,-1]),depth:36,tiers:[[0,16,1,7.5],[17,35.5,12,25]],roof:[13,37.5,32,29],roofCol:0xcdb5a6},
 {name:'South Stand',at:side([-10,82],[-9,-4],[-1,0]),depth:42,tiers:[[0,18,1,8],[19,41,13,27]],roof:[3,44,33,30],roofCol:0xd0b6a8},
 {name:'East Stand',at:side([122,81],[-10,76],[0,1]),depth:42,tiers:[[0,18,1,8],[19,41,13,27]],roof:[2,44,33,31],roofCol:0xdedac6},
 {name:'North Stand',at:side([123,0],[121,82],[1,0]),depth:33,tiers:[[0,14,1,7],[15,32,12,24]],roof:[3,35,31,28],roofCol:0xc9bd9b}]
const floor=(x,z)=>gnd(x,z)
function stands(){
 return [...CRICKET.map(c=>{let n=Math.round((c.a[1]-c.a[0])/3.4),at=arc(...c.a);return row(4,CREAMWALL,'Newlands Cricket Ground',outline(at,n,c.depth),()=>stand({...c,at,n,field:floor(OVAL[0],OVAL[1]),seat:0xd8d9d4,roofCol:GREENROOF}))}),
  ...STADIUM.map(c=>row(9,CREAMWALL,'Newlands Stadium',outline(c.at,1,c.depth),()=>stand({...c,n:18,field:floor(...RUGBY(56,39)),seat:0x8d7f74})))]}
// two masts carry the floodlights on the railway side of the cricket ground
// what beam() and box() draw is lifted by the ground on its own, so heights are from there
const mast=(x,z)=>{let g=0,[u,v]=[OVAL[0]-x,OVAL[1]-z],l=Math.hypot(u,v);u/=l;v/=l;beam(0xc3c7c6,x,g-1,z,x,g+44,z,.9);for(let i=0;i<6;i++){let y=g+40+i*1.25;box(0xd9dcda,x+u*.5,y,z+v*.5,6.4,.12,.3,0,Math.atan2(u,v));for(let k=0;k<6;k++)box(0xf3f1e4,x+u*.8+(k-2.5)*1.05*v,y+.45,z+v*.8-(k-2.5)*1.05*u,.8,.7,.35,.35,Math.atan2(u,v))}furniture.push([x,z,x,z,.6,false])}

// ---------------------------------------------------------------- columns, steps and gables
const column=(s,x,z,y,h,r,col)=>{let n=12;for(let i=0;i<n;i++){let a=i/n*2*Math.PI,b=(i+1)/n*2*Math.PI,m=(a+b)/2;face(s,[[x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],[x+r*.86*Math.cos(b),y+h,z+r*.86*Math.sin(b)],[x+r*.86*Math.cos(a),y+h,z+r*.86*Math.sin(a)]],col,[Math.cos(m),0,Math.sin(m)])}
 block(s,x,z,y+h-.35,.35,r*2.5,r*2.5,1,0,C3(col));block(s,x,z,y,.3,r*2.5,r*2.5,1,0,C3(col))}
const frame=([x,z],[u,v])=>(a,b)=>[x+a*u-b*v,z+a*v+b*u] // a out of the front, b across it

// The hall above University Avenue: six columns and a gable over broad steps
const HALL=frame([7012.2,4623.8],[.981,.195]),HX=.981,HZ=.195
function portico(){
 let s=store('trim',...HALL(3,0)),g=gnd(...HALL(-3,0)),top=g+1.8,H=8.6,W=20,low=gnd(...HALL(14,0))
 let slab=(a0,a1,w,y0,y1,col,type)=>{let [x,z]=HALL((a0+a1)/2,0);block(s,x,z,y0,y1-y0,w,a1-a0,HX,HZ,C3(col),type,.4)}
 slab(-.5,5.6,W+3,low-1,top,GRANITE)
 for(let i=0;i<6;i++)column(s,...HALL(4.2,(i-2.5)*3.5),top,H,.62,0xe9e2d2)
 slab(-.5,5.1,W,top+H,top+H+1.5,0xe9e2d2);slab(-.5,5.4,W+.7,top+H+1.5,top+H+1.9,0xf1ebde)
 let y=top+H+1.9,P=(a,b,h)=>{let [x,z]=HALL(a,b);return [x,y+h,z]},w=W/2+.35
 face(s,[P(5,-w,0),P(5,w,0),P(5,0,3.4)],0xe9e2d2,[HX,0,HZ])
 for(let k of [-1,1]){face(s,[P(5.6,k*(w+.3),0),P(-6,k*(w+.3),0),P(-6,0,3.7),P(5.6,0,3.7)],0xb5573d,[0,1,0],9);face(s,[P(5.6,k*(w+.3),-.1),P(5.6,0,3.6),P(5.6,0,3.95),P(5.6,k*(w+.3),.25)],0xf1ebde,[HX,0,HZ])}
 let n=Math.max(8,Math.round((top-low)/.17)),run=.42;for(let i=0;i<n;i++)slab(5.6+i*run,5.6+(i+1)*run,30,low-1,top-(i+1)*(top-low)/(n+1),i%2?0xaaa396:0xb3ac9e)
 for(let i=0;i<6;i++){let q=HALL(4.2,(i-2.5)*3.5);furniture.push([...q,...q,.6,false])}
 furniture.push([...HALL(5.6,-11),...HALL(5.6,11),.2,false])}

// Rhodes Memorial: a colonnaded temple of granite on the slope of Devil's Peak, its steps with four lions on each side
// and the rider at the foot of them
const TEMPLE=frame([6836,4033],[.9964,.085]),TX=.9964,TZ=.085
function temple(carWalls){
 let s=store('shell',...TEMPLE(0,0)),y=gnd(...TEMPLE(4,0))+.4,low=Math.min(gnd(...TEMPLE(10,14)),gnd(...TEMPLE(10,-14)),gnd(...TEMPLE(10,0)))-3
 let slab=(a0,a1,b0,b1,h0,h1,col=GRANITE,type)=>{let [x,z]=TEMPLE((a0+a1)/2,(b0+b1)/2);block(s,x,z,h0,h1-h0,b1-b0,a1-a0,TX,TZ,C3(col),type,.4)
  // The west end of the plinth is buried in the slope. Follow only the
  // exposed parts of the stonework, keeping the spaces between columns.
  if(h1-h0<.6||h0>y+8)return
  let ring=[TEMPLE(a0,b0),TEMPLE(a1,b0),TEMPLE(a1,b1),TEMPLE(a0,b1)]
  each([...ring,ring[0]],(_,__,l,r,X,Z,u,v)=>{
   let n=Math.ceil(l/1.5),at=i=>[X+(u-X)*i/n,Z+(v-Z)*i/n]
   for(let i=0;i<n;i++){
    let g=gnd(...at(i+.5))
    if(g+.55<h1&&g+1.35>h0)carWalls.push([at(i),at(i+1)])}})}
 slab(-9.5,10,-14.5,14.5,low,y)
 slab(-9,-3.6,-14,14,y+9.2,y+10.9);slab(-9,-3.6,-6,6,y+10.9,y+12.4);slab(-9,-8,-14,14,y,y+9.2);slab(-6,-5.5,-13,13,y,y+9.2,0x8f887b)
 for(let k of [-1,1]){let [a,b]=k<0?[-14,-8.6]:[8.6,14];slab(-3.6,9.4,a,b,y+9.2,y+10.9);slab(-3.6,5,k<0?-13:10.6,k<0?-10.6:13,y,y+9.2,0x8f887b)
  for(let i=0;i<5;i++)for(let e of [9.1,13.5])column(s,...TEMPLE(-1.6+i*2.6,k*e),y,9.2,.55,GRANITE)}
 for(let i=0;i<7;i++)column(s,...TEMPLE(-4.1,(i-3)*2.4),y,9.2,.55,GRANITE)
 slab(-5.4,-4.9,-1.3,1.3,y+1.4,y+5.4,0x3c4038);slab(-5,-3.2,-1.1,1.1,y,y+1.6)
 // steps
 let foot=TEMPLE(46,0),b=gnd(...foot),n=Math.max(12,Math.round((y-b)/.2)),L=36/n
 for(let i=0;i<n;i++)slab(10+i*L,10+(i+1)*L+.02,-7.5,7.5,gnd(...TEMPLE(10+i*L,0))-3,y-(i+1)*(y-b)/(n+1),i%2?0xaaa292:0xb2aa9a)
 for(let k of [-1,1])for(let i=0;i<4;i++){ // lions lying on their blocks
  let e=14+i*9.4,h=y-(e-10)/36*(y-b)+1.7,m=k*9;slab(e-2.6,e+2.6,m-1.3,m+1.3,gnd(...TEMPLE(e,m))-2,h)
  let B=0x46503f;slab(e-2.1,e+1.2,m-.55,m+.55,h,h+1);slab(e+.5,e+1.5,m-.5,m+.5,h+.6,h+1.6,B);slab(e+.9,e+2.1,m-.42,m+.42,h+1.1,h+1.95,B);slab(e+1,e+2.4,m-.55,m-.2,h,h+.35,B);slab(e+1,e+2.4,m+.2,m+.55,h,h+.35,B);slab(e-2,e-.8,m-.72,m+.72,h,h+.8,B);slab(e-2.1,e+1.2,m-.5,m+.5,h+.9,h+1.05,B)}
 // the terrace, and the horse and rider on their plinth
 let r=21,c=TEMPLE(47,0),N=20;for(let i=0;i<N;i++){let p=a=>{let t=(a/N-.5)*Math.PI;return TEMPLE(47+r*Math.cos(t),r*Math.sin(t))},u=p(i),v=p(i+1),q=[(u[0]+v[0])/2-c[0],0,(u[1]+v[1])/2-c[1]]
  face(s,[[c[0],b+.05,c[1]],[u[0],b+.05,u[1]],[v[0],b+.05,v[1]]],0xb3a081,[0,1,0]);let d=Math.min(gnd(...u),gnd(...v))-1;if(d<b)face(s,[[u[0],d,u[1]],[v[0],d,v[1]],[v[0],b+.6,v[1]],[u[0],b+.6,u[1]]],GRANITE,q),face(s,[[u[0],b,u[1]],[v[0],b,v[1]],[v[0],b+.6,v[1]],[u[0],b+.6,u[1]]],GRANITE,q.map(w=>-w))}
 {let e=51,h=b+3.6,B=0x3f4a3d;slab(e-3.2,e+3.2,-1.5,1.5,b-1,h);slab(e-1.7,e+1.5,-.55,.55,h+1.7,h+2.9,B);slab(e+1.1,e+1.9,-.35,.35,h+2.4,h+4,B);slab(e+1.5,e+2.7,-.28,.28,h+3.5,h+4.1,B);slab(e-2.2,e-1.6,-.18,.18,h+1.2,h+2.8,B)
  for(let [u,v] of [[-1.4,-.35],[-1.2,.35],[1.1,-.35],[1.5,.35]])slab(e+u-.17,e+u+.17,v-.17,v+.17,h,h+1.8,B)
  slab(e-.4,e+.3,-.35,.35,h+2.9,h+4.2,B);slab(e-.25,e+.2,-.2,.2,h+4.2,h+4.75,B);slab(e-.2,e+.2,.3,1.1,h+3.8,h+4.05,B);for(let k of [-1,1])slab(e-.1,e+.35,k*.62-.13,k*.62+.13,h+1.6,h+3,B)}}

// Mostert's Mill: a white tapering tower under a thatched cap, its sails to the south-east
const CAMPUS=[[6830,4340],[7180,4300],[7150,4560],[7110,4790],[7030,4960],[6890,4940],[6820,4760],[6900,4480]]
const MILL=[7501.5,4007]
function mill(){
 let [x,z]=MILL,g=gnd(x,z),s=store('shell',x,z),n=20,p=(a,r,y)=>[x+r*Math.cos(a),g+y,z+r*Math.sin(a)]
 for(let i=0;i<n;i++){let a=i/n*2*Math.PI,b=(i+1)/n*2*Math.PI,m=(a+b)/2,o=[Math.cos(m),.1,Math.sin(m)]
  face(s,[p(a,4.1,-1),p(b,4.1,-1),p(b,3.2,7.2),p(a,3.2,7.2)],0xf0ece2,o)
  face(s,[p(a,3.75,7),p(b,3.75,7),p(b,2.3,9.4),p(a,2.3,9.4)],0x7a6a50,o,13);face(s,[p(a,2.3,9.4),p(b,2.3,9.4),p(a,0,10.7)],0x716149,o,13);face(s,[p(a,3.75,7),p(b,3.75,7),p(a,0,7)],0x5b4e3b,[0,-1,0],13)}
 let f=[Math.SQRT1_2,Math.SQRT1_2],t=store('trim',x,z);block(t,x+f[0]*4,z+f[1]*4,g,2.1,1.1,.12,...f,C3(0x4d3b2b),6,.2);block(t,x+f[0]*3.45,z+f[1]*3.45,g+4.4,.9,.7,.12,...f,C3(0x3b3f40),13)}
function sails(){
 let [x,z]=MILL,f=[Math.SQRT1_2,Math.SQRT1_2],y=8.2,at=(u,v,o)=>[x+f[0]*(4.6+o)-f[1]*u,y+v,z+f[1]*(4.6+o)+f[0]*u],W=0x6b5a45
 beam(W,...at(0,0,-3),...at(0,0,.4),.45)
 for(let k=0;k<4;k++){let a=k*Math.PI/2+.55,d=[Math.cos(a),Math.sin(a)],e=[-d[1],d[0]],q=(r,w)=>at(d[0]*r+e[0]*w,d[1]*r+e[1]*w,.2)
  beam(W,...q(0,0),...q(6.6,0),.2);beam(W,...q(1.4,1.45),...q(6.6,1.45),.08);for(let i=0;i<=9;i++)beam(W,...q(1.4+i*.577,-.15),...q(1.4+i*.577,1.45),.07)}}

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||data.landmarks)return
 data.landmarks=true
 let mine=(x,z)=>x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500,middle=p=>{let a=p.map(q=>q[0]),b=p.map(q=>q[1]);return [(Math.min(...a)+Math.max(...a))/2,(Math.min(...b)+Math.max(...b))/2]}
 let clear=inside=>{for(let k of ['trees','lamps','walls','cars','things'])data[k]=(data[k]||[]).filter(r=>!inside(r[0],r[1]))}
 let local=(x,z,r,fn)=>{if(mine(x,z))(data.local??=[]).push([x,z,r,fn])}
 let near=(x,z,r)=>x>i*500-r&&x<i*500+500+r&&z>j*500-r&&z<j*500+500+r
 if(near(OVAL[0],OVAL[1],250)){
  let all=stands(),rings=all.map(b=>b[2]),sites=[[7745,6295],[7762,6485],[7693,6450],[7687,6362],[7814,6367],[7721,6049]]
  data.B=data.B.filter(b=>{let [x,z]=middle(b[2]);return !(b[1]>1000&&sites.some(q=>Math.hypot(q[0]-x,q[1]-z)<4))&&!(b[1]<1000&&rings.some(r=>CITY.in(x,z,[r])))})
  clear((x,z)=>rings.some(r=>CITY.in(x,z,[r]))||Math.hypot((x-OVAL[0])/OVAL[2],(z-OVAL[1])/OVAL[3])<1.02)
  for(let b of all)if(mine(...middle(b[2])))data.B.push(b)
  local(7686,6325,8,()=>mast(7686,6325));local(7651,6418,8,()=>mast(7651,6418))}
 if(near(...MILL,30)){
  let b=data.B.find(b=>b[3]==="Mostert's Mill");if(b){
   b.draw=mill
   let base=Array.from({length:20},(_,i)=>[MILL[0]+4*cos(i*PI/10),MILL[1]+4*sin(i*PI/10)])
   b.carWalls=base.map((q,i)=>[q,base[(i+1)%20]])}
  clear((x,z)=>Math.hypot(x-MILL[0],z-MILL[1])<13);local(...MILL,9,sails)}
 if(near(...TEMPLE(20,0),90)){
  let inside=(x,z)=>{let u=x-6836,v=z-4033,a=u*TX+v*TZ,b=v*TX-u*TZ;return a>-13&&a<50&&Math.abs(b)<17||Math.hypot(a-47,b)<23}
  clear(inside);data.B=data.B.filter(b=>!inside(...middle(b[2])))
  if(mine(6836,4033)){let q=(a,b)=>TEMPLE(a,b).map(v=>Math.round(v*10)/10);let memorial=row(3,GRANITE,'Rhodes Memorial',[q(-9.5,-14.5),q(10,-14.5),q(10,-8.5),q(-3.6,-8.5),q(-3.6,8.5),q(10,8.5),q(10,14.5),q(-9.5,14.5)],()=>temple(memorial.carWalls=[]))
   data.B.push(memorial)}}
 // the upper campus is built of sand-coloured plaster under red tiles, four storeys at most along the avenue
 if(near(7010,4620,420))for(let b of data.B){let [x,z]=middle(b[2]);if(CITY.in(x,z,[CAMPUS])&&b[1]>90){b[0]=Math.min(b[0],b[1]>1500?5:4);b.paint=b.wall=[0xddd2bd,0xd3c6ae,0xe2d9c7][Math.round(x+z)%3];if(b[1]<1800)b.roof=0xb5573d}}
 let hall=data.B.find(b=>b[3]==='Sarah Baartman Hall')
 if(hall){hall.paint=hall.wall=0xe3dac8;hall.roof=0xb5573d}
 local(...HALL(4,0),24,portico)
 let steps=(x,z)=>{let u=x-7012.2,v=z-4623.8,a=u*HX+v*HZ,b=v*HX-u*HZ;return a>-1&&a<24&&Math.abs(b)<17}
 if(near(...HALL(10,0),40)){clear(steps);data.B=data.B.filter(b=>!steps(...middle(b[2])))}})
}
