// The Castle of Good Hope, 1666 to 1679: five bastions, the gateway with its bell tower, the wings round the two courtyards,
// the Kat with its balcony, and the Dolphin Pool. The outline is the one on the map. What stands on it was set out from
// aerial pictures and photographs, which are not in the game. Heights are estimates.
// Every wall here has a back and every parapet a top, so nothing can be seen through from the roofs.
// Grid and helpers: CITY.mason in city/landmarks.js.
(()=>{
const {grid,at3,ahead,aside,up,face,glazed,box_,turned,flat,around,strip,look,bar,level}=CITY.mason
const WALL=7.6,PARAPET=9.2 // the walk on the walls, and the top of the brick above it
const OCHRE=0xd9b35f,PALE=0xe6d6a4,CREAM=0xefe6cc,WHITE=0xf3f1ea,TILE=0xb87a63,SLATE=0x4b5159,WALK=0x8d8475,DRY=0x8f8152,BRICKS=0x74503f,KLOMP=0xa98f5c,BLUE=0x6c7984,DOOR=0x2c4638,TIMBER=0x4a3a2a,MARBLE=0x4a5650,PAVING=0x77726b
const mid=(p,q,t=.5)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
const cross2=(a,b)=>a[0]*b[1]-a[1]*b[0]
function meet(a,b,c,d){let u=[b[0]-a[0],b[1]-a[1]],v=[d[0]-c[0],d[1]-c[1]],t=cross2([c[0]-a[0],c[1]-a[1]],v)/cross2(u,v);return [a[0]+u[0]*t,a[1]+u[1]*t]}
// an outline moved inwards, by one distance or by one for each side
function inset(p,d){
 let s=area2(p)>0?1:-1,n=p.length,L=p.map((A,i)=>{let B=p[(i+1)%n],l=hypot(B[0]-A[0],B[1]-A[1]),e=Array.isArray(d)?d[i]:d,x=-(B[1]-A[1])/l*s*e,z=(B[0]-A[0])/l*s*e;return [[A[0]+x,A[1]+z],[B[0]+x,B[1]+z]]})
 return L.map((q,i)=>{let o=L[(i+n-1)%n],u=[o[1][0]-o[0][0],o[1][1]-o[0][1]],v=[q[1][0]-q[0][0],q[1][1]-q[0][1]];return Math.abs(cross2(u,v))<.03*hypot(...u)*hypot(...v)?q[0]:meet(...o,...q)})}

// ---------------------------------------------------------------- the lines of the map
// Corners of the courtyards, going round: west, north, east, and the two in the south
const W=[3877,1088.9],E0=[3941.3,1030.6],E1=[4007,1057.5],S1=[4002,1143.8],S2=[3921.8,1162.2]
const N=meet(W,[3926.8,1032.7],E0,E1),E=meet(E0,E1,[4007.7,1059.8],S1),COURT=[W,N,E,S1,S2],DEEP=8.5
const BASTIONS={leerdam:[[3870.3,1074.2],[3859.9,1065.3],[3823.9,1086.8],[3857.8,1112.7],[3869,1105.8]],oranje:[[3903.6,1161.5],[3891.7,1168.6],[3900.2,1209.3],[3934.7,1186.4],[3931.4,1173.1]],nassau:[[3995.6,1158.1],[3998.7,1170.9],[4040.3,1175.4],[4029.6,1134.8],[4015.8,1134.2]],katz:[[4020.7,1068.3],[4034.4,1069.3],[4051.6,1030.3],[4009.3,1028.3],[4003.5,1042.6]],buren:[[3942.7,1017.4],[3948,1004.6],[3917.6,976],[3903.1,1015.7],[3913.6,1025.2]]}
// The gateway: a runs along the wall to the north-east, b goes in. The Kat: a likewise, 0 at the balcony, b away from the first courtyard
const GATE=grid(3891,1051.25,.6625,-.749),IN=GATE.back(3900.2,1063.1)[1],GAP=1.85
const KAT=grid(3935.3,1093.6,.8466,-.5324),K0=-41.5,K1=47.4,K2=70.3,BACK=17.5,SPINE=[7.5,9.8],PASS=9.5,ARCH=2
const POOL=grid(3930.8,1137.1,.866,-.5) // the pool on the map, 16.4 by 16.1 m
const k=(a,b)=>KAT.at(a,b),d=(a,b)=>POOL.at(a,b)
const KEYS=[[3870.3,1074.2],[3946.3,1018.9],[3994.8,1056.1],[4002,1143.8],[3891.8,1048.1]]
// one line round the walls, in at the gate, round the first courtyard, through the Kat, round the second and out again
function outline(p){
 if(!KEYS.every(([x,z])=>p.some(q=>hypot(q[0]-x,q[1]-z)<.1)))return null
 let {leerdam,oranje,nassau,katz,buren}=BASTIONS,g=(s,b)=>GATE.at(s*GAP,b),outer=[g(-1,0),...leerdam,...oranje,...nassau,...katz,[3946.3,1018.9],...buren,g(1,0)]
 let ring=[...outer,g(1,IN),N,E1,k(73.9,SPINE[0]),k(K2,0),k(PASS+ARCH,0),k(PASS+ARCH,BACK),k(68.4,BACK),k(73.9,SPINE[1]),E,S1,S2,[3900.1,1127.3],k(-41.5,SPINE[1]),k(K0,BACK),k(PASS-ARCH,BACK),k(PASS-ARCH,0),k(K0,0),k(-41.4,SPINE[0]),[3898.9,1125.4],W,g(-1,IN)]
 return {ring,outer}}

// ---------------------------------------------------------------- pieces
// upright walls on an outline, a parapet with both its sides and its top, and the roof inside it. from: where the wall of each side starts
function house(p,{from=-1,y,rise=.45,thick=.32,colour=OCHRE,roof=TILE,rtype=10,skip=()=>false,cap=PALE}){
 let q=inset(p,thick),n=p.length,s=area2(p)>0?1:-1
 for(let i=0;i<n;i++){
  let A=p[i],B=p[(i+1)%n],a=q[i],b=q[(i+1)%n],l=hypot(B[0]-A[0],B[1]-A[1]);if(l<.05)continue
  let nx=(B[1]-A[1])/l*s,nz=-(B[0]-A[0])/l*s,m=mid(A,B)
  if(!skip(i))strip('shell',m[0],m[1],l,nx,nz,Array.isArray(from)?from[i]:from,y+rise,colour)
  if(rise){face('shell',[pt(A,y+rise),pt(B,y+rise),pt(b,y+rise),pt(a,y+rise)],up,cap);face('shell',[pt(a,y-.05),pt(b,y-.05),pt(b,y+rise),pt(a,y+rise)],[-nx,0,-nz],colour)}}
 if(roof!==null)flat(q,y,roof,rtype)}
let G=0
const pt=(q,y)=>[q[0],G+y,q[1]]
// a solid with any outline, given on a grid
function prism(kind,f,plan,y0,y1,colour,type=8,{top=true,bottom=true,open=[]}={}){
 let p=plan.map(q=>f.at(...q)),s=area2(p)>0?1:-1
 p.forEach((A,i)=>{if(open.includes(i))return;let B=p[(i+1)%p.length],l=hypot(B[0]-A[0],B[1]-A[1]);face(kind,[pt(A,y0),pt(B,y0),pt(B,y1),pt(A,y1)],[(B[1]-A[1])/l*s,0,-(B[0]-A[0])/l*s],colour,type)})
 for(let t of T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(...v)),[])){let v=t.map(j=>p[j]);if(top)face(kind,v.map(q=>pt(q,y1)),up,colour,type);if(bottom)face(kind,v.map(q=>pt(q,y0)),[0,-1,0],colour,type)}}
const slab=(kind,f,a0,a1,b0,b1,y0,y1,colour,type=8,o)=>prism(kind,f,[[a0,b0],[a1,b0],[a1,b1],[a0,b1]],y0,y1,colour,type,o)
// A wall with a round or flat-arched way through: the side at b that faces s, from a0 to a1. w is half the width.
const curve=(m,w,spring,rise,i,n=10)=>[m+w*cos(PI*i/n),spring+rise*sin(PI*i/n)]
function arched(kind,f,b,s,a0,a1,y0,y1,m,w,spring,rise,colour,type=8){
 let out=ahead(f,s),put=q=>face(kind,q.map(([a,y])=>at3(f,a,b,y)),out,colour,type)
 if(m-w>a0+.01)put([[a0,y0],[m-w,y0],[m-w,y1],[a0,y1]]);if(a1>m+w+.01)put([[m+w,y0],[a1,y0],[a1,y1],[m+w,y1]])
 for(let i=0;i<10;i++){let p=curve(m,w,spring,rise,i),q=curve(m,w,spring,rise,i+1);put([p,[p[0],y1],[q[0],y1],q])}}
function tunnel(kind,f,b0,b1,y0,m,w,spring,rise,colour,type=8){
 for(let s of [-1,1])face(kind,[at3(f,m+s*w,b0,y0),at3(f,m+s*w,b1,y0),at3(f,m+s*w,b1,spring),at3(f,m+s*w,b0,spring)],aside(f,-s),colour,type)
 for(let i=0;i<10;i++){let p=curve(m,w,spring,rise,i),q=curve(m,w,spring,rise,i+1),t=PI*(i+.5)/10;face(kind,[at3(f,p[0],b0,p[1]),at3(f,q[0],b0,q[1]),at3(f,q[0],b1,q[1]),at3(f,p[0],b1,p[1])],[-f.ux*cos(t),-sin(t),-f.uz*cos(t)],colour,type)}}
// the stones round an arch
function ringOf(kind,f,b,s,m,w,spring,rise,wide,colour,type=8){
 for(let i=0;i<10;i++){let p=curve(m,w,spring,rise,i),q=curve(m,w,spring,rise,i+1),P=curve(m,w+wide,spring,rise+wide,i),Q=curve(m,w+wide,spring,rise+wide,i+1);face(kind,[p,P,Q,q].map(([a,y])=>at3(f,a,b,y)),ahead(f,s),colour,type)}}
// a window in the wall at b=0 of a grid, looking towards -b: green frame, white bars, shutters if asked for, and a sill to hold
function pane(f,a,y,w,h,{nx=3,ny=4,shut=false,closed=false,frame=DOOR,b=0,hood=false}={}){
 let r=(a0,a1,y0,y1,o)=>[at3(f,a0,b-o,y0),at3(f,a1,b-o,y0),at3(f,a1,b-o,y1),at3(f,a0,b-o,y1)],out=ahead(f,-1),W=w/2
 face('shell',r(a-W-.13,a+W+.13,y-.13,y+h+.13,.05),out,frame)
 closed?face('shell',r(a-W,a+W,y,y+h,.1),out,0x3f5f4c,21):glazed('shell',r(a-W,a+W,y,y+h,.1),out,nx,ny,WHITE,.04)
 if(shut)for(let s of [-1,1])box_('trim',f,a+s*(W+.18+w/4),b-.05,y-.05,w/2,h+.1,.07,0x3f5f4c,21)
 if(hood)box_('trim',f,a,b-.12,y+h+.16,w+.5,.12,.24,PALE)
 if(holds){let [x,z]=f.at(a,b);addHold({pipe:false,x,z,nx:f.uz,nz:-f.ux,w:w+1,y0:G+y-1,y1:G+y+h+.5,base:G+y-1,fh:h+2,u0:0,full:w+1,type:2,seed:.3,bay:w+1,frac:w/(w+1),sill:1,col:C3(PALE)})}}
function door(f,a,y,w,h,{b=0,arch=false,colour=DOOR,frame=PALE}={}){
 let ring=(g,o)=>{let W=w/2+g;if(!arch)return [[a-W,y],[a+W,y],[a+W,y+h+g],[a-W,y+h+g]].map(([u,v])=>at3(f,u,b-o,v));let p=[at3(f,a-W,b-o,y),at3(f,a+W,b-o,y)];for(let i=0;i<=8;i++)p.push(at3(f,a+W*cos(i*PI/8),b-o,y+h-w/2+W*sin(i*PI/8)));return p}
 face('shell',ring(.16,.05),ahead(f,-1),frame);face('shell',ring(0,.1),ahead(f,-1),colour,arch?8:21)}
// a column on a square block: base, shaft and capital
function column(f,a,b,y0,y1,r,colour,{block=0,bcol=OCHRE,n=12}={}){
 let [x,z]=f.at(a,b);if(block)box_('shell',f,a,b,y0-.3,r*3.1,block+.3,r*3.1,bcol);y0+=block
 turned('shell',x,z,[[r*1.35,y0],[r*1.35,y0+r*.45],[r,y0+r*.8],[r*.86,y1-r*1.9]],n,colour);turned('trim',x,z,[[r*.86,y1-r*1.9],[r*1.1,y1-r*1.7],[r*.95,y1-r*1.4],[r*1.5,y1-r*.4]],n,colour);box_('shell',f,a,b,y1-r*.4,r*3,r*.4,r*3,colour)
 furniture.push([x,z,x,z,r*1.4,false])}
// turned balusters between two rails, from one place on a grid to another
function balusters(f,[a0,b0],[a1,b1],y,h,colour,t=.3){
 let l=hypot(a1-a0,b1-b0),u=(a1-a0)/l,v=(b1-b0)/l,g=look(f,(a0+a1)/2,(b0+b1)/2,0);if(Math.abs(v)>.01){let [x,z]=f.at((a0+a1)/2,(b0+b1)/2);g=grid(x,z,f.ux*u-f.uz*v,f.uz*u+f.ux*v)}
 box_('shell',g,0,0,y,l,.14,t,colour);box_('shell',g,0,0,y+h-.16,l,.16,t+.06,colour)
 let n=Math.round(l/.36),q=Math.max(1,Math.round(l/3.4));for(let i=0;i<=q;i++)box_('shell',g,(i/q-.5)*(l-t),0,y+.14,t*.95,h-.3,t*.92,colour)
 for(let i=0;i<n;i++){let s=(i+.5)/n;if(Math.abs(s*q-Math.round(s*q))*l/q<.24)continue;let [x,z]=g.at((s-.5)*l,0);for(let e of [0,1])block(store('trim',x,z),x,z,G+y+.14+e*(h-.3)*.45,(h-.3)*(e?.55:.45),e?.1:.17,e?.1:.17,g.uz,-g.ux,C3(colour),8,.3,false)}}
function urn(f,a,b,y,s=1,colour=WHITE){let [x,z]=f.at(a,b);turned('trim',x,z,[[.13,0],[.1,.12],[.26,.35],[.27,.55],[.16,.62],[.19,.68],[.07,.82],[.09,.9],[.01,.98]].map(([r,h])=>[r*s,y+h*s]),10,colour)}
function chimney(f,a,b,y,h=1.8){box_('shell',f,a,b,y-.1,1.15,h,.75,0x8f5a48,20);box_('trim',f,a,b,y+h-.1,1.35,.22,.95,0x7a4a3c,20)}
function lantern(f,a,b,y){let g=at3(f,a,b,0);bar(at3(f,a,b,y+.55),at3(f,a,b-.55,y+.55),.05,0x1e2422);let [x,z]=f.at(a,b-.55);turned('trim',x,z,[[.03,y+.5],[.17,y+.4],[.17,y+.36]],6,0x1e2422);turned('trim',x,z,[[.1,y-.05],[.16,y+.36]],6,0xd9d2b4);turned('trim',x,z,[[.02,y-.14],[.11,y-.05]],6,0x1e2422)}
function cannon(f,a,b,y){ // on a stepped wooden carriage, pointing to -b
 for(let s of [-1,1]){box_('trim',f,a+s*.3,b,y+.15,.14,.4,1.7,0x6b3a24);box_('trim',f,a+s*.3,b-.35,y+.55,.14,.22,.95,0x6b3a24);for(let e of [-.55,.55])box_('trim',f,a+s*.44,b+e,y,.1,.36,.36,0x4a2a1c)}
 let P=(t,r,i)=>{let u=i*PI/4;return at3(f,a+r*cos(u),b+.95-t,y+.86+t*.05+r*sin(u))},S_=[[0,.03],[.08,.2],[.5,.22],[1.2,.17],[2.35,.12],[2.4,.17],[2.55,.16]]
 for(let j=1;j<S_.length;j++)for(let i=0;i<8;i++){let u=(i+.5)*PI/4;face('trim',[P(...S_[j-1],i),P(...S_[j-1],i+1),P(...S_[j],i+1),P(...S_[j],i)],[f.ux*cos(u),sin(u),f.uz*cos(u)],0x23272a)}
 face('trim',Array.from({length:8},(_,i)=>P(2.55,.16,i)),ahead(f,-1),0x0c0e10)
 let [x,z]=f.at(a,b),[X,Z]=f.at(a,b-1);furniture.push([x,z,X,Z,.45,false])}
function bench(f,a,b){box_('trim',f,a,b,.4,1.6,.06,.45,0x4a3022);box_('trim',f,a,b+.22,.55,1.6,.4,.05,0x4a3022);for(let s of [-.7,.7])box_('trim',f,a+s,b,-.02,.07,.44,.42,0x1f3a2c)}
// a carved shield, as raised plates
function arms(f,a,b,y,s,colour){let P=(q,o)=>q.map(([u,v])=>at3(f,a+u*s,b-o,y+v*s)),out=ahead(f,-1)
 let solid=(q,o0,o1)=>{if(area2(q)<0)q=[...q].reverse();face('trim',P(q,o1),out,colour);face('trim',P(q,o0),ahead(f,1),colour);q.forEach((A,i)=>{let B=q[(i+1)%q.length];face('trim',[...P([A,B],o0),...P([B,A],o1)],[f.ux*(B[1]-A[1]),-(B[0]-A[0]),f.uz*(B[1]-A[1])],colour)})}
 solid([[-1.5,0],[1.5,0],[1.25,.4],[.7,.62],[-.7,.62],[-1.25,.4]],0,.1*s);solid([[0,.05],[.42,.35],[.48,1],[0,1.12],[-.48,1],[-.42,.35]],.1*s,.24*s);solid([[-.35,1.12],[.35,1.12],[.46,1.42],[.2,1.3],[0,1.5],[-.2,1.3],[-.46,1.42]],0,.2*s)
 for(let e of [-1,1])solid(Array.from({length:9},(_,i)=>[e*.86+.34*cos(i*PI/4.5),.68+.42*sin(i*PI/4.5)]),.1*s,.2*s)}

// ---------------------------------------------------------------- outer walls
let rubble=null
function rubbleMat(){ // dark stones of all sizes in pale mortar
 if(rubble)return rubble
 let c=document.createElement('canvas'),seed=1679,rnd=()=>(seed=seed*16807%2147483647)/2147483647;c.width=c.height=1024;let g=c.getContext('2d');g.fillStyle='#a99c86';g.fillRect(0,0,1024,1024)
 let tones=['#4d4842','#5d544a','#6e5f4e','#55514d','#7b6850','#85755e','#45423f','#69594a','#746a60'],stone=(x,y,w,h)=>{
  let q=[[-1,-.72],[-.75,-1],[.72,-1],[1,-.68],[1,.75],[.7,1],[-.74,1],[-1,.7]].map(([u,v])=>[u*w*(.8+rnd()*.25),v*h*(.8+rnd()*.25)]);g.fillStyle=tones[Math.floor(rnd()*tones.length)]
  for(let ox of [-1024,0,1024])for(let oy of [-1024,0,1024]){if(x+ox<-90||x+ox>1114||y+oy<-90||y+oy>1114)continue;g.beginPath();for(let [u,v] of q)g.lineTo(x+ox+u,y+oy+v);g.closePath();g.fill()}}
 let rows=12,H=1024/rows;for(let j=0;j<rows;j++){let x=rnd()*60,end=x+1024;while(x<end-20){let w=Math.min(end-x,40+rnd()*88);if(rnd()<.24&&w>45){stone(x+w/2,(j+.27)*H,w/2-1,H*.23);stone(x+w/2,(j+.76)*H,w/2-1,H*.22)}else stone(x+w/2,(j+.5+(rnd()-.5)*.12)*H,w/2-1,H*.53);x+=w}}
 for(let i=0;i<16000;i++){g.fillStyle=rnd()<.5?'rgba(255,245,220,.10)':'rgba(20,12,5,.15)';g.fillRect(rnd()*1024,rnd()*1024,2+rnd()*4,2+rnd()*4)}
 let t=CITY.drawnOnce(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
 return rubble=new T.MeshStandardMaterial({map:t,roughness:.95,envMapIntensity:.4})}
// upright pieces of rubble: [A, B, y0, y1, nx, nz]
function stoneMesh(list){
 let pos=[],nor=[],uv=[],run=0,e=.05
 for(let [A,B,y0,y1,nx,nz] of list){
  let l=hypot(B[0]-A[0],B[1]-A[1]),P=(q,y)=>[q[0]+nx*e,G+y,q[1]+nz*e],t=[[A,y0,0],[B,y0,l],[B,y1,l],[A,y0,0],[B,y1,l],[A,y1,0]]
  if((B[1]-A[1])*nx-(B[0]-A[0])*nz>0)t=[t[0],t[2],t[1],t[3],t[5],t[4]] // so that the front of it faces out
  for(let [q,y,u] of t){pos.push(...P(q,y));nor.push(nx,0,nz);uv.push((run+u)/7,y/7)}run+=l}
 let g=new T.BufferGeometry();for(let [n,v,s] of [['position',pos,3],['normal',nor,3],['uv',uv,2]])g.setAttribute(n,new T.Float32BufferAttribute(v,s))
 g.computeBoundingSphere();let o=new T.Mesh(g,rubbleMat());o.receiveShadow=true;plaques.add(o)}
function ramparts(outer){
 let stones=[],q=inset(outer,.9),n=outer.length,s=area2(outer)>0?1:-1
 outer.forEach((A,i)=>{
  let B=outer[(i+1)%n],a=q[i],b=q[(i+1)%n],l=hypot(B[0]-A[0],B[1]-A[1]),nx=(B[1]-A[1])/l*s,nz=-(B[0]-A[0])/l*s,m=mid(A,B),gate=i===n-1
  if(!gate){strip('shell',m[0],m[1],l,nx,nz,-4,WALL,0x6b6257,18);stones.push([A,B,-3,WALL,nx,nz])}
  strip('shell',m[0],m[1],l,nx,nz,WALL,PARAPET,BRICKS,20)
  face('shell',[pt(a,WALL-.05),pt(b,WALL-.05),pt(b,PARAPET),pt(a,PARAPET)],[-nx,0,-nz],BRICKS,20);face('shell',[A,B,b,a].map(v=>pt(v,PARAPET)),up,0x5f4238,20)
  // a course of bricks on edge that stands out a little
  if(l>1){let g=grid(m[0],m[1],-nz,nx);box_('trim',g,0,0,PARAPET-.16,l-.05,.13,.14,0x5f4238,20)}})
 stoneMesh(stones)
 flat([...outer,GATE.at(GAP,IN),N,E,S1,S2,W,GATE.at(-GAP,IN)],WALL,WALK,20);prism('shell',GATE,[[-GAP,0],[GAP,0],[GAP,IN],[-GAP,IN]],WALL-.3,WALL,WALK,20,{bottom:false,open:[0,1,2,3]})
 for(let name in BASTIONS){
  // thick banks of earth behind the parapet, under dry grass, and the floor of the bastion inside them
  let p=BASTIONS[name],a=inset(p,[.9,.9,.9,.9,0]),b=inset(p,[2.6,6,6,2.6,0]),t=area2(p)>0?1:-1,BANK=PARAPET-.12
  for(let i=0;i<4;i++){let A=a[i],B=a[i+1],C=b[i+1],D=b[i],l=hypot(C[0]-D[0],C[1]-D[1]),nx=(C[1]-D[1])/l*t,nz=-(C[0]-D[0])/l*t
   face('shell',[pt(A,BANK),pt(B,BANK),pt(C,BANK-.25),pt(D,BANK-.25)],up,DRY,18);face('shell',[pt(D,WALL-.05),pt(C,WALL-.05),pt(C,BANK-.25),pt(D,BANK-.25)],[-nx,0,-nz],0x7d5a46,20)}
  let c=p.reduce((s,v)=>[s[0]+v[0]/5,s[1]+v[1]/5],[0,0]),g=mid(p[0],p[4])
  for(let i of [0,4])face('shell',[pt(a[i],WALL-.05),pt(b[i],WALL-.05),pt(b[i],BANK-.25),pt(a[i],BANK)],[g[0]-c[0],0,g[1]-c[1]],0x7d5a46,20)
  flat(b,WALL+.08,0x97875a,18)
  // two guns behind each of the long sides
  for(let i of [1,2])for(let u of [.38,.66]){let m=mid(b[i],b[i+1],u),l=hypot(b[i+1][0]-b[i][0],b[i+1][1]-b[i][1]),nx=(b[i+1][1]-b[i][1])/l*t,nz=-(b[i+1][0]-b[i][0])/l*t,f=grid(m[0],m[1],-nz,nx);cannon(f,0,2.2,WALL+.08)}}
 // rooms on the bastions
 house([[3856.5,1081.5],[3860.2,1080.3],[3865.8,1085.5],[3863.7,1088.2]],{from:WALL-.1,y:WALL+2.5})
 house([[3907,1174.8],[3912.4,1172.5],[3914.6,1183.5],[3909.6,1186.8]],{from:WALL-.1,y:WALL+2.7})
 house([[4007.5,1152.6],[4020.8,1152.6],[4022.6,1160],[4008,1158.8]],{from:WALL-.1,y:WALL+2.6})
 house([[4013.5,1047.5],[4015.6,1042],[4030.4,1041.3],[4033.4,1045],[4026.2,1057.4],[4018.5,1057.8]],{from:WALL-.1,y:WALL+2.8,colour:0xd8d6cf,roof:0x59605f,cap:0xe6e6e2,rise:.3})
 for(let [A,B] of [[[3925,998],[3934.7,1006]],[[3934.7,1006],[3932.5,1012.5]],[[3925,998],[3919,1011]],[[3919,1011],[3923.5,1015.5]]]){let m=mid(A,B),f=grid(m[0],m[1],B[0]-A[0],B[1]-A[1]);box_('shell',f,0,0,WALL,hypot(B[0]-A[0],B[1]-A[1])+.4,.95,.5,0x9c937f,18)}}

// ---------------------------------------------------------------- the gateway of 1682 to 1684, and the bell tower on it
function gateway(){
 let f=GATE,w=GAP,spring=2.9,rise=1.6,B=-.7
 // the way in, and yellow bricks round the arch
 arched('shell',f,B,-1,-3.15,3.15,-1,6.1,0,w,spring,rise,KLOMP,20);ringOf('trim',f,B-.04,-1,0,w,spring,rise,.42,0xc0a970,20)
 for(let s of [-1,1])face('shell',[at3(f,s*3.15,B,-1),at3(f,s*3.15,0,-1),at3(f,s*3.15,0,6.1),at3(f,s*3.15,B,6.1)],aside(f,s),KLOMP,20)
 tunnel('shell',f,B,IN,-1,0,w,spring,rise,0xcdbb93)
 slab('shell',f,-w,w,B,IN+.2,-.4,.05,0x6f6a63,20)
 // pilasters and the row of shields, in blue-grey stone
 for(let s of [-1,1]){let a=s*2.5
  slab('shell',f,a-.5,a+.5,B-.35,B,-1,4.6,BLUE);for(let [y,h,e] of [[-.05,.5,.1],[4.6,.2,.08],[4.8,.22,.2],[5.02,.3,.32],[5.32,.16,.12]])slab('trim',f,a-.5-e,a+.5+e,B-.35-e,B,y,y+h,BLUE)
  slab('shell',f,a-.52,a+.52,B-.36,B,5.48,6.4,BLUE);let P=(q,o=.4)=>q.map(([u,v])=>at3(f,a+u,B-o,5.95+v));bar(...P([[-.26,.3],[0,-.28]]),.07,0x86939c);bar(...P([[.26,.3],[0,-.28]]),.07,0x86939c);for(let e of [-1,1])face('trim',Array.from({length:8},(_,i)=>at3(f,a+e*.22+.13*cos(i*PI/4),B-.4,5.97+.13*sin(i*PI/4))),ahead(f,-1),0x86939c)
  {let [x,z]=f.at(s*1.75,B-.5);turned('trim',x,z,[[.2,-.2],[.17,.7],[.2,.95],[.13,1.05],[.02,1.1]],8,0x23272a);furniture.push([x,z,x,z,.2,false])}}
 slab('shell',f,-1.98,1.98,B-.12,B,5.55,6.4,BLUE)
 for(let i=0;i<6;i++){let a=(i-2.5)*.64;face('trim',[[-.26,.34],[-.26,-.08],[-.14,-.27],[0,-.34],[.14,-.27],[.26,-.08],[.26,.34]].map(([u,v])=>at3(f,a+u,B-.17,5.98+v)),ahead(f,-1),0x8995a0)}
 slab('shell',f,-3.25,3.25,B-.42,0,6.4,6.62,BLUE);slab('shell',f,-3.45,3.45,B-.62,0,6.62,6.95,0x75828c)
 // the pediment, with the lion in a ring and a crown
 {let y=6.95,A=[-3.1,0],C=[3.1,0],top=[0,2.45],b=B-.2
  face('shell',[at3(f,...[A[0],b],y),at3(f,C[0],b,y),at3(f,0,b,y+top[1])],ahead(f,-1),0x7d8993)
  for(let s of [-1,1]){let P=(u,v,o)=>at3(f,s*u,o,y+v),q=[[3.45,0],[2.95,0],[.4,2.02],[.4,2.42]]
   face('shell',q.map(([u,v])=>P(u,v,b-.42)),ahead(f,-1),BLUE);face('shell',[P(3.45,0,b-.42),P(.4,2.42,b-.42),P(.4,2.42,0),P(3.45,0,0)],[f.ux*s,1.3,f.uz*s],0x75828c);face('shell',[P(2.95,0,b-.42),P(.4,2.02,b-.42),P(.4,2.02,b),P(2.95,0,b)],[-f.ux*s,-1.3,-f.uz*s],BLUE)}
  slab('shell',f,-.42,.42,b-.42,0,y+1.95,y+2.62,BLUE)
  let disc=(r,o,c)=>face('trim',Array.from({length:16},(_,i)=>at3(f,r*cos(i*PI/8),b-o,y+.95+r*sin(i*PI/8))),ahead(f,-1),c);disc(.78,.05,0x8d99a2);disc(.6,.1,0x73808a)
  let L=(q,c=0x9aa5ad)=>face('trim',q.map(([u,v])=>at3(f,u,b-.15,y+.95+v)),ahead(f,-1),c);L([[-.12,-.3],[.18,-.1],[.24,.2],[.05,.3],[-.1,.05]]);L([[.02,.2],[.26,.18],[.3,.38],[.12,.46]]);bar(at3(f,-.08,b-.16,y+.75),at3(f,-.3,b-.16,y+.52),.08,0x9aa5ad);bar(at3(f,.1,b-.16,y+.78),at3(f,.16,b-.16,y+.48),.08,0x9aa5ad);bar(at3(f,.2,b-.16,y+1.08),at3(f,.44,b-.16,y+1.2),.07,0x9aa5ad);bar(at3(f,-.1,b-.16,y+.8),at3(f,-.42,b-.16,y+1.15),.05,0x9aa5ad)
  for(let i=-2;i<=2;i++)box_('trim',f,i*.13,b-.46,y+2.1+(i%2?0:.05),.09,.36,.08,0x98a4ac);box_('trim',f,0,b-.46,y+2.03,.66,.1,.1,0x98a4ac)
  for(let s of [-1,1]){face('trim',Array.from({length:10},(_,i)=>at3(f,s*1.45+.26*cos(i*PI/5),b-.06,y+.34+.26*sin(i*PI/5))),ahead(f,-1),0x929ea6);bar(at3(f,s*1.2,b-.05,y+.5),at3(f,s*.72,b-.05,y+.55),.09,0x929ea6)}}
 // the green doors stand open against the sides
 for(let s of [-1,1]){box_('shell',f,s*(w-.06),B+1.75,.1,.09,3.6,1.7,0x5d6a4c,21);for(let y of [.5,2,3.3])box_('trim',f,s*(w-.12),B+1.75,y,.05,.1,1.6,0x23272a)}
 // the tower: eight sides of small yellow bricks, open round the bell
 let [tx,tz]=f.at(0,2.75),turn=Math.atan2(f.uz,f.ux)+PI/8,R=2.15
 turned('shell',tx,tz,[[2.85,WALL-.1],[2.85,11.1],[2.98,11.15],[2.98,11.3],[2.9,11.35],[3.3,11.85],[3.3,12],[0,12.02]],8,KLOMP,20,turn)
 for(let i=0;i<8;i++){let u=turn+(i+.5)*PI/4,r=R*cos(PI/8),g=grid(tx+r*cos(u),tz+r*sin(u),sin(u),-cos(u)),h=R*sin(PI/8) // b goes in
  if(g.at(0,1)[0]*cos(u)+g.at(0,1)[1]*sin(u)>g.at(0,0)[0]*cos(u)+g.at(0,0)[1]*sin(u))g=grid(tx+r*cos(u),tz+r*sin(u),-sin(u),cos(u))
  arched('shell',g,0,-1,-h,h,12,15.25,0,.42,14.1,.42,KLOMP,20);arched('shell',g,.4,1,-h+.166,h-.166,12,15.25,0,.42,14.1,.42,0x8d774c,20);tunnel('shell',g,0,.4,12,0,.42,14.1,.42,0x9a8354,20);ringOf('trim',g,-.03,-1,0,.42,14.1,.42,.2,0xbba56e,20)}
 turned('shell',tx,tz,[[R-.4,15.24],[R+.05,15.24],[R+.05,15.4],[R+.42,15.85],[R+.42,16],[1.75,16.03]],8,KLOMP,20,turn)
 turned('shell',tx,tz,[[1.75,16],[1.62,16.45],[1.2,16.85],[.6,17.1],[.1,17.18]],12,0xa39a86,20)
 turned('trim',tx,tz,[[.09,17.1],[.06,18],[.16,18.15],[.16,18.3],[.05,18.45],[.04,20.4],[.1,20.5],[.01,20.65]],6,0x5a3f2c)
 {let P=(u,v)=>[tx+u*f.ux,G+v,tz+u*f.uz],q=[P(0,20),P(-1.1,20.02),P(-.8,19.86),P(-1.15,19.7),P(0,19.68)];for(let s of [-1,1])face('trim',q,ahead(f,s),0xcfa84a);bar(P(0,19.85),P(.95,19.85),.05,0x5a3f2c)}
 turned('trim',tx,tz,[[.5,12.7],[.52,12.75],[.4,13.1],[.34,13.5],[.1,13.65]],10,0x4a4632);bar(at3(f,-1.6,2.75,13.75),at3(f,1.6,2.75,13.75),.16,TIMBER)
 turned('trim',tx,tz,[[.05,12.72],[.5,12.72]],10,0x1d1b14)}

// ---------------------------------------------------------------- the wings round the courtyards
const LONG=COURT.map((p,i)=>{let q=COURT[(i+1)%5];return Math.hypot(p[0]-q[0],p[1]-q[1])})
// one grid for each wing: b goes into the building, a runs from its left end, seen from the courtyard, to its right end
const WING=COURT.map((p,i)=>{let q=COURT[(i+1)%5];return grid(q[0],q[1],p[0]-q[0],p[1]-q[1])})
const plotOf=i=>{let far=inset(COURT,-DEEP);return [COURT[i],COURT[(i+1)%5],far[(i+1)%5],far[i]]}
const spread=(from,to,n)=>Array.from({length:n},(_,i)=>from+(to-from)*(i+.5)/n)
function wings(){
 let sides=[-1,WALL-.1,WALL-.1,WALL-.1]
 // north-west: the way in with its gable, and a gallery on dark marbled columns on either side
 {let f=WING[0],L=LONG[0],m=f.back(...GATE.at(0,IN))[0],y=8.1
  house(plotOf(0),{from:sides,y,skip:i=>i===0});for(let [a0,a1] of [[0,m-3],[m+3,L]])face('shell',[at3(f,a0,0,-1),at3(f,a1,0,-1),at3(f,a1,0,y+.45),at3(f,a0,0,y+.45)],ahead(f,-1),OCHRE)
  // the gable
  arched('shell',f,-.3,-1,m-3,m+3,-1,4.9,m,GAP,2.7,1.5,KLOMP,20);ringOf('trim',f,-.34,-1,m,GAP,2.7,1.5,.4,0xbda66d,20);tunnel('shell',f,-.3,.02,-1,m,GAP,2.7,1.5,0xcdbb93)
  for(let s of [-1,1]){slab('shell',f,...[m+s*3,m+s*2.98].sort((a,b)=>a-b),-.3,0,-1,4.9,KLOMP,20,{open:[0,2]});slab('shell',f,...[m+s*3,m+s*2.05].sort((a,b)=>a-b),-.42,1,4.9,9.7,OCHRE);slab('trim',f,...[m+s*3.12,m+s*1.95].sort((a,b)=>a-b),-.52,-.4,9.1,9.4,PALE)}
  slab('shell',f,m-2.05,m+2.05,-.3,1,4.9,9.7,0xd4d2ca);pane(f,m,5.5,1.5,2.7,{b:-.3,nx:4,ny:6});slab('shell',f,m-3.05,m+3.05,-.45,1,4.88,5.05,PALE)
  slab('shell',f,m-3.3,m+3.3,-.65,1.2,9.7,10.05,PALE)
  let top=[[-2.3,10.05],[2.3,10.05],[2.3,10.75]];for(let i=0;i<=10;i++)top.push([1.75*cos(i*PI/10),10.95+1.05*sin(i*PI/10)]);top.push([-2.3,10.75])
  for(let [b,s] of [[-.3,-1],[.7,1]])face('shell',top.map(([u,v])=>at3(f,m+u,b,v)),ahead(f,s),OCHRE)
  top.forEach(([u,v],i)=>{if(!i)return;let [U,V]=top[(i+1)%top.length];face('shell',[at3(f,m+u,-.42,v),at3(f,m+U,-.42,V),at3(f,m+U,.8,V),at3(f,m+u,.8,v)],[f.ux*(V-v),-(U-u),f.uz*(V-v)],PALE);face('shell',[at3(f,m+u,-.42,v),at3(f,m+U,-.42,V),at3(f,m+U*.94,-.42,V-.14),at3(f,m+u*.94,-.42,v-.14)],ahead(f,-1),PALE)})
  arms(f,m,-.3,10.2,.95,CREAM)
  for(let s of [-1,1]){ // Neptune and Mercury sit on the ends
   let a=m+s*2.75,P=(u,b,v)=>at3(f,a+u*s,b,10.05+v),B_=(p,q,r)=>bar(p,q,r,WHITE);box_('trim',f,a,.1,10.05,.7,.4,.6,WHITE);B_(P(-.05,.1,.4),P(-.12,.1,1.05),.34);B_(P(0,-.05,.45),P(.38,-.1,.4),.18);B_(P(.38,-.1,.4),P(.42,-.12,.02),.15);B_(P(-.1,.1,1),P(.3,0,.75),.12);B_(P(.3,0,.75),P(.42,0,1.15),.1);let [x,z]=f.at(a-.12*s,.1);turned('trim',x,z,[[.05,11.08],[.14,11.18],[.15,11.32],[.03,11.45]],8,WHITE);B_(P(.42,0,.25),P(.42,0,1.75),.045)
   if(s<0)for(let e of [-.12,.12])B_(P(.42+e,0,1.5),P(.42+e,0,1.85),.04)}
  lantern(f,m,-.32,4.35)
  // the galleries
  for(let [a0,a1] of [[3.4,m-3.25],[m+3.25,L-1]]){
   let D=2.9,n=Math.round((a1-a0)/3.5);slab('shell',f,a0,a1,-D-.35,0,-.6,.1,0x6b625a,20)
   for(let i=0;i<=n;i++)column(f,a0+.4+(a1-a0-.8)*i/n,-D,.1,3.95,.2,MARBLE,{block:.75})
   slab('shell',f,a0,a1,-D-.22,-D+.22,3.95,4.3,OCHRE);for(let i=0,k_=Math.round((a1-a0)/.9);i<=k_;i++)box_('trim',f,a0+.1+(a1-a0-.2)*i/k_,-D/2+.1,4.08,.14,.22,D-.25,TIMBER)
   slab('shell',f,a0-.1,a1+.1,-D-.35,0,4.3,4.55,PALE);slab('trim',f,a0-.18,a1+.18,-D-.45,-D-.3,4.42,4.56,CREAM)
   let y0=4.55,h=.95;balusters(f,[a0,-D-.12],[a1,-D-.12],y0,h,0xd3b065);for(let a of [a0+.12,a1-.12])balusters(f,[a,-D],[a,-.05],y0,h,0xd3b065)
   for(let [i,a] of spread(a0,a1,n).entries()){if(i%3===1)door(f,a,.1,1.1,2.6,{arch:true,colour:0x26332b});else{pane(f,a,.95,1.05,2,{nx:3,ny:6});bench(f,a,-.45)}if(i%2)pane(f,a,5.7,1,1.25,{nx:2,ny:3,shut:true})}
   }
  for(let a of [6,17,26,m+9,m+18,L-6])chimney(f,a,5,y)}
 // north-east: a slate roof with a ridge, and a taller block with a tiled roof
 {let f=WING[1],L=LONG[1],p=plotOf(1),y=7.9
  house(p,{from:sides,y,rise:0,roof:null})
  let r0=mid(p[0],p[3]),r1=mid(p[1],p[2]),R=y+2.1,e=.35,o=inset(p,[-e,0,-e,0]);let n=ahead(f,-1)
  face('shell',[pt(o[0],y-.1),pt(o[1],y-.1),pt(r1,R),pt(r0,R)],[n[0]*.4,1,n[2]*.4],SLATE,11);face('shell',[pt(o[3],y-.1),pt(o[2],y-.1),pt(r1,R),pt(r0,R)],[-n[0]*.4,1,-n[2]*.4],SLATE,11)
  // the eaves have an underside
  for(let [i,j,s] of [[0,1,1],[3,2,-1]])face('shell',[pt(p[i],y-.12),pt(p[j],y-.12),pt(o[j],y-.12),pt(o[i],y-.12)],[0,-1,0],PALE)
  face('shell',[pt(o[0],y-.1),pt(r0,R),pt(o[3],y-.1)],aside(f,1),OCHRE);face('shell',[pt(o[1],y-.1),pt(r1,R),pt(o[2],y-.1)],aside(f,-1),OCHRE)
  let c=L-36,tower=[[c-3.6,-.6],[c+3.6,-.6],[c+3.6,8],[c-3.6,8]].map(q=>f.at(...q));house(tower,{y:10.3});for(let a of [-1.9,1.9]){pane(f,c+a,7.4,1,1.5,{b:-.6,nx:2,ny:3});pane(f,c+a,4.4,1.1,1.8,{b:-.6})}door(f,c,.05,1.5,2.7,{b:-.6,arch:true})
  let porch=L-18.4;house([[porch-1.7,-2.3],[porch+1.7,-2.3],[porch+1.7,0],[porch-1.7,0]].map(q=>f.at(...q)),{y:3.1,rise:.3});door(f,porch,.05,1.3,2.4,{b:-2.3})
  for(let a of spread(2,L-2,17)){if(Math.abs(a-c)<4.6)continue;pane(f,a,4.9,1.05,1.7,{nx:3,ny:4});if(Math.abs(a-porch)>2.5)Math.round(a*3)%4?pane(f,a,1,1.05,1.7,{nx:3,ny:4}):door(f,a,.05,1.2,2.5)}
  for(let a of [9,24,50,60])if(a<L-3)chimney(f,a,4.6,R-.4,1.6)}
 // south-east, the south, and the south-west with its lantern
 {let f=WING[2],L=LONG[2],y=7.7;house(plotOf(2),{from:sides,y});for(let [i,a] of spread(2,L-1.5,19).entries()){pane(f,a,4.8,1.15,1.6,{closed:i%4!==1,shut:i%4===1,nx:4,ny:4});i%3===1?door(f,a,.05,1.25,2.5):pane(f,a,1,1.15,1.6,{closed:i%2===0,nx:4,ny:4})}for(let a of [7,L-8])chimney(f,a,5,y)}
 {let f=WING[3],L=LONG[3],y=8;house(plotOf(3),{from:sides,y,roof:0x50565b,rtype:11});for(let i=0;i<9;i++){let a=8+i*4.2;box_('shell',f,a,4.2,y,.28,.32,7.6,0xe8e8e4)}
  for(let [i,a] of spread(2,L-3,15).entries()){pane(f,a,4.4,1.1,1.5,{closed:i%3===0,shut:i%3!==0,nx:4,ny:4});i%3===2?door(f,a,.05,1.25,2.5):pane(f,a,.95,1.1,1.5,{closed:true})}}
 {let f=WING[4],L=LONG[4],y=9.6,C=0xeedda6,at=f.back(3877.8,1103.6)[0]
  house(plotOf(4),{from:sides,y,colour:C});let hall=L-21
  for(let [i,a] of spread(L-41,L-1.5,10).entries()){if(Math.abs(a-hall)<2.2){door(f,hall,1.9,1.5,3,{colour:DOOR});pane(f,hall,6.8,1.1,1.3);continue}pane(f,a,2.6,1.25,2.3,{nx:4,ny:6});pane(f,a,6.8,1.15,1.3,{nx:4,ny:3});i%3?pane(f,a,.4,1.2,1.1,{closed:i%2===0,nx:4,ny:2}):door(f,a,.02,1.2,1.75)}
  for(let [i,a] of spread(1.5,L-46,11).entries()){pane(f,a,6.8,1.1,1.3,{closed:i%3===0,nx:4,ny:3});pane(f,a,3.7,1.1,1.6,{closed:i%2===0,nx:4,ny:4});i%4===2?door(f,a,.05,1.2,2.4):pane(f,a,.8,1.1,1.5,{closed:true})}
  steps(f,hall,1.9,1);for(let a of [9,20,31,L-30,L-9])chimney(f,a,5.6,y)
  // the eight-sided lookout on the roof
  let [x,z]=f.at(at,4.8),t0=Math.atan2(f.uz,f.ux)+PI/8;turned('shell',x,z,[[2.5,y-.05],[2.5,y+2.7],[2.75,y+2.8],[2.75,y+3.05],[0,y+3.12]],8,PALE,8,t0)
  for(let i=0;i<8;i++){let u=t0+(i+.5)*PI/4,r=2.5*cos(PI/8),g=grid(x+r*cos(u),z+r*sin(u),-sin(u),cos(u));if(i%2){let q=(o,e)=>[[-.45,.9],[.45,.9],[.45,2.2],[-.45,2.2]].map(([a,v])=>[x+(r+o)*cos(u)-a*sin(u),G+y+v,z+(r+o)*sin(u)+a*cos(u)]);glazed('shell',q(.05),[cos(u),0,sin(u)],3,4,WHITE,.04)}}
  turned('trim',x,z,[[.04,y+2.9],[.03,y+5],[.09,y+5.1],[.01,y+5.2]],6,0x4a4f50)}}
// stone steps up to a door on both sides of a landing, or on one
function steps(f,a,y,s,half=1.2,out=1.5,both=false){
 slab('shell',f,a-half,a+half,-out,0,-.3,y,PAVING,20);let n=Math.round(y/.2);for(let e of both?[-1,1]:[s])for(let i=1;i<n;i++){let a0=a+e*(half+(i-1)*.29),a1=a+e*(half+i*.29);slab('shell',f,Math.min(a0,a1),Math.max(a0,a1),-out,0,-.3,y-i*y/n,PAVING,20)}
 for(let e of both?[-1,1]:[s]){let A=[a+e*half,-out+.08],B=[a+e*(half+(n-1)*.29),-out+.08];bar(at3(f,...A,y+.95),at3(f,...B,1.15),.05,0x24382e);for(let t of [0,.5,1])bar(at3(f,A[0]+(B[0]-A[0])*t,A[1],y*(1-t)),at3(f,A[0]+(B[0]-A[0])*t,A[1],y+.95+(1.15-y-.95)*t),.05,0x24382e)}
 let q=[a-half-(both||s<0?(n-1)*.29:0),a+half+(both||s>0?(n-1)*.29:0)];furniture.push([...f.at(q[0],-out),...f.at(q[1],-out),.05,false],[...f.at(q[0],-out),...f.at(q[0],0),.05,false],[...f.at(q[1],-out),...f.at(q[1],0),.05,false])}

// ---------------------------------------------------------------- the Kat, 1691: the wall across the middle, with rooms on both sides
function kat(){
 let f=KAT,y=10.2,top=12.3,[s0,s1]=SPINE,P0=PASS-ARCH,P1=PASS+ARCH,spring=2.3,rise=1.95
 let wall=(b,s,a0,a1,y1,colour)=>face('shell',[at3(f,a0,b,-1),at3(f,a1,b,-1),at3(f,a1,b,y1),at3(f,a0,b,y1)],ahead(f,s),colour)
 // the front row up to the gap in it, a lower one beyond, and the rooms at the back
 house([k(K0,0),k(K1,0),k(K1,s0),k(K0,s0)],{from:[-1,-1,4.5,-1],y,skip:i=>i===0});wall(0,-1,K0,P0-1,y+.45,OCHRE);wall(0,-1,P1+1,K1,y+.45,OCHRE);arched('shell',f,0,-1,P0-1,P1+1,-1,y+.45,PASS,ARCH,spring,rise,OCHRE);ringOf('trim',f,-.05,-1,PASS,ARCH,spring,rise,.3,0xc79f50)
 house([k(K1,0),k(K2,0),k(73.9,s0),k(K1,s0)],{y:6.6})
 house([k(K0,s1),k(73.9,s1),k(68.4,BACK),k(K0,BACK)],{from:[4.5,-1,-1,-1],y:y-.5,colour:0xdcc48a,skip:i=>i===2});let H=y-.05
 wall(BACK,1,K0,P0-1,H,0xdcc48a);wall(BACK,1,P1+1,68.4,H,0xdcc48a);arched('shell',f,BACK,1,P0-1,P1+1,-1,H,PASS,ARCH,spring,rise,0xdcc48a)
 tunnel('shell',f,0,BACK,-1,PASS,ARCH,spring,rise,0xd9c48f);slab('shell',f,P0,P1,-.2,BACK+.2,-.4,.05,0x6f6a63,20)
 // the old wall itself stands higher than the rooms, and shows its stones where these are low
 slab('shell',f,K0-.05,73.9,s0,s1,4.6,top-.2,0xcbb072);slab('shell',f,K0-.2,74,s0-.12,s1+.12,top-.2,top,PALE)
 {let A=k(K1+.4,s0),B=k(73.8,s0),n=ahead(f,-1);stoneMesh([[A,B,6.4,top-.3,n[0],n[2]]])}
 // where it runs on to the wings at both ends, with a way through that is shut
 let ends=[[k(-41.4,s0),k(-41.5,s1),[3900.1,1127.3],[3898.9,1125.4]],[k(73.9,s0),k(73.9,s1),E,E1]];for(let p of ends)house(p,{y:6.6,rise:.3,roof:0xcbb072})
 {let m=mid(ends[0][0],ends[0][3]),g=grid(m[0],m[1],ends[0][0][0]-ends[0][3][0],ends[0][0][1]-ends[0][3][1]);door(g,0,.05,1.3,2.6,{arch:true,colour:0x3a2f22})}
 // three rows of windows to the front; the tall ones light the state rooms
 let rowsAt=[-39.5,-36,-32,-28,-24,-20,-16.4,-12.8,-9,5.1,14,17.7,21.6,25.4,29.2,33,37,41,45]
 for(let [i,a] of [...rowsAt,-5.1].entries()){let doorway=a===-28||a===25.4
  if(doorway){door(f,a,1.9,1.4,2.9);steps(f,a,1.9,a<0?1:-1)}else pane(f,a,2.35,1.4,2.75,{nx:4,ny:7})
  if(!doorway&&Math.abs(a)>8)i%4===1?door(f,a,.02,1.2,1.75):pane(f,a,.45,1.3,1.15,{nx:4,ny:2,closed:i%5===0})
  pane(f,a,7,1.3,1.35,{nx:4,ny:3})}
 for(let a of [-1.7,1.7])pane(f,a,7.1,1.1,1.25,{nx:4,ny:3})
 for(let a of [50.5,56,60,64,68]){pane(f,a,4.2,1,1.2,{nx:3,ny:3});a===60?door(f,a,.05,1.2,2.4):pane(f,a,.8,1.1,1.7,{nx:3,ny:4,closed:a===68})}
 // the back is plainer, with shutters
 let g=look(f,0,BACK,1);for(let [i,a] of spread(-66,40,24).entries()){if(Math.abs(a+PASS)<3.2)continue;pane(g,a,6.7,1.15,1.35,{nx:4,ny:3});pane(g,a,3.8,1.1,1.45,{closed:i%4!==2,nx:4,ny:3});i%5===2?door(g,a,.05,1.4,2.3):pane(g,a,.9,1.1,1.45,{closed:true})}
 // the sundial over the arch
 slab('trim',f,PASS-.85,PASS+.85,-.1,0,6.4,8.4,WHITE);for(let i=0;i<7;i++){let t=PI*(1.12+i*.127);bar(at3(f,PASS,-.12,8.1),at3(f,PASS+.7*cos(t)*1.0,-.12,8.1+1.5*sin(t)),.025,0x7b7a74)}bar(at3(f,PASS,-.1,8.1),at3(f,PASS,-.55,7.3),.04,0x33312c)
 lantern(f,PASS-2.9,0,4.3)
 for(let [a,b] of [[-36,3.5],[-22,3.5],[-8,3.5],[14,3.5],[30,3.5],[42,3.5]])chimney(f,a,b,y);for(let a of [-30,-12,8,28,46,62])chimney(f,a,13.6,y-.5)
 balcony(f)}
// The balcony of 1786 to 1790: a bowed porch of white columns on a brick stage, with steps at both ends
function balcony(f){
 let H=1.8,Y1=6.25,bow=(e,b0=0)=>[[-3.75-e,b0],[-3.75-e,-2.35-e],[-2.95-e*.7,-2.55-e],[-2.2-e*.3,-3.05-e],[-1.1,-3.32-e],[0,-3.4-e],[1.1,-3.32-e],[2.2+e*.3,-3.05-e],[2.95+e*.7,-2.55-e],[3.75+e,-2.35-e],[3.75+e,b0]],n=bow(0).length-1
 prism('shell',f,bow(0),-.3,H-.12,0xb08a72,20,{open:[n],bottom:false,top:false});prism('shell',f,bow(.08),H-.12,H,0x8c8a86,8,{open:[n]})
 for(let a of [-2.2,2.2])slab('shell',f,a-.42,a+.42,-3.35,-2.7,-.3,H-.13,0x9c6a55,20)
 bow(0).forEach((q,i,l)=>{if(i<n)furniture.push([...f.at(...q),...f.at(...l[i+1]),.05,false])})
 for(let s of [-1,1]){column(f,s*2.2,-2.78,H,Y1,.23,WHITE,{n:16});column(f,s*3.4,-2.02,H,Y1,.23,WHITE,{n:16})
  for(let [a,b] of [[s*2.2,-2.78],[s*3.4,-2.02]])for(let e of [-.27,.27]){let P=(o,i)=>at3(f,a+e+.12*cos(i*PI/4),b+o,Y1-.22+.12*sin(i*PI/4));for(let o of [-.3,.3])face('trim',Array.from({length:8},(_,i)=>P(o,i)),ahead(f,Math.sign(o)),WHITE);for(let i=0;i<8;i++)face('trim',[P(-.3,i),P(.3,i),P(.3,i+1),P(-.3,i+1)],[f.ux*cos((i+.5)*PI/4),sin((i+.5)*PI/4),f.uz*cos((i+.5)*PI/4)],WHITE)}
  for(let a of [1.35,3.4]){box_('shell',f,s*a,-.1,H,.42,Y1-H-.3,.2,WHITE);box_('trim',f,s*a,-.13,Y1-.3,.56,.3,.26,WHITE)}
  // ten steps down on either side, with an iron rail
  let k_=10;for(let i=1;i<k_;i++){let a0=s*(3.75+(i-1)*.27),a1=s*(3.75+i*.27);slab('shell',f,Math.min(a0,a1),Math.max(a0,a1),-2.2,-.25,-.3,H-i*H/k_,0x55595c,8)}
  for(let b of [-2.15,-.3]){let A=[s*3.8,b],B=[s*6.1,b];bar(at3(f,...A,H+.95),at3(f,...B,1.15),.05,0x24382e);for(let t of [0,.34,.67,1])bar(at3(f,A[0]+(B[0]-A[0])*t,b,H*(1-t)),at3(f,A[0]+(B[0]-A[0])*t,b,H+.95+(1.15-H-.95)*t),.05,0x24382e)}
  furniture.push([...f.at(s*3.75,-2.2),...f.at(s*6.18,-2.2),.05,false],[...f.at(s*6.18,-2.2),...f.at(s*6.18,-.25),.05,false]);lantern(f,s*4.1,0,4.2)}
 // green ironwork between the columns
 let rail=[[-3.35,-2.2],[-2.2,-2.98],[0,-3.28],[2.2,-2.98],[3.35,-2.2]];for(let i=1;i<rail.length;i++){let [p,q]=[rail[i-1],rail[i]];face('rail',[at3(f,...p,H+.05),at3(f,...q,H+.05),at3(f,...q,H+1),at3(f,...p,H+1)],ahead(f,-1),0x2f5340,23);bar(at3(f,...p,H+1),at3(f,...q,H+1),.05,0x2f5340)}
 // the beam, its mouldings, and the ceiling under them
 prism('shell',f,bow(-.05),Y1,Y1+.42,WHITE,8,{open:[n]});prism('shell',f,bow(.1),Y1+.42,Y1+.54,0xe0c078,8,{open:[n]});prism('shell',f,bow(.3),Y1+.54,Y1+.74,WHITE,8,{open:[n]})
 for(let i=-5;i<=5;i++)box_('trim',f,i*.62,-1.35,Y1-.13,.12,.13,2.2,0xe6e0cd)
 // the parapet: posts with vases, rails between them, and the arms in the middle
 let R=Y1+.74,posts=[[-3.7,-2.3],[-2.25,-3.02],[2.25,-3.02],[3.7,-2.3]];for(let [a,b] of posts){box_('shell',f,a,b,R,.46,.75,.46,WHITE);box_('trim',f,a,b,R+.75,.6,.1,.6,WHITE);urn(f,a,b,R+.85,1)}
 let rails=[[[-3.7,-.05],[-3.7,-2.1]],[[-3.5,-2.4],[-2.45,-2.95]],[[-2.05,-3.08],[0,-3.3]],[[0,-3.3],[2.05,-3.08]],[[2.45,-2.95],[3.5,-2.4]],[[3.7,-2.1],[3.7,-.05]]]
 for(let [p,q] of rails)for(let [y,t] of [[R+.1,.16],[R+.62,.13]])bar(at3(f,...p,y),at3(f,...q,y),t,WHITE)
 arms(f,0,-3.3,R+.02,1.05,WHITE)
 // the door, with a fan of glass over it
 door(f,0,H,1.7,3.6,{arch:true,colour:WHITE,frame:PALE});face('trim',[[-.66,.05],[.66,.05],[.66,2.45],[-.66,2.45]].map(([a,v])=>at3(f,a,-.13,H+v)),ahead(f,-1),0x23352b,21);glazed('trim',[[-.66,2.6],[.66,2.6],...Array.from({length:7},(_,i)=>[.66*cos((i+.5)*PI/7),2.72+.66*sin((i+.5)*PI/7)])].map(([a,v])=>at3(f,a,-.13,H+v)),ahead(f,-1),5,3,WHITE,.03)}

// ---------------------------------------------------------------- the Dolphin Pool, dug about 1690 and brought back in the 1980s
const DOLPHIN=[[[-16.8,-9.5],[-10.2,-9.5],[-10.2,10.2],[-10.2,16.6],[-16.8,16.6]],[[10.2,-11],[24.5,-11],[24.5,22.5],[10.2,22.5]],[[-10.2,10.2],[10.2,10.2],[10.2,16.6],[-10.2,16.6]]]
function dolphin(){
 let f=POOL,y=7.2,[west,east,south]=DOLPHIN
 house(west.map(q=>d(...q)),{y});house(east.map(q=>d(...q)),{y})
 // five arches at the end, with a walk behind them
 let S0=10.2,S=south.map(q=>d(...q)),xs=[-5.6,-2.8,0,2.8,5.6]
 house(S,{y,skip:i=>i===0});for(let [a0,a1] of [[-10.2,-7],[7,10.2]])face('shell',[at3(f,a0,S0,-1),at3(f,a1,S0,-1),at3(f,a1,S0,y+.45),at3(f,a0,S0,y+.45)],ahead(f,-1),OCHRE)
 for(let a of xs){arched('shell',f,S0,-1,a-1.4,a+1.4,-1,y+.45,a,1.08,1.75,1.08,OCHRE);ringOf('shell',f,S0-.04,-1,a,1.08,1.75,1.08,.3,0xa9695a,20);tunnel('shell',f,S0,S0+.5,-1,a,1.08,1.75,1.08,0xcfa85a)
  arched('shell',f,S0+.5,1,a-1.4,a+1.4,-1,3.5,a,1.08,1.75,1.08,PALE)}
 slab('shell',f,-7,7,S0+.5,S0+3.4,-.5,.06,PAVING,20,{bottom:false});face('shell',[[-7,.5],[7,.5],[7,3.4],[-7,3.4]].map(([a,b])=>at3(f,a,S0+b,3.5)),[0,-1,0],PALE);face('shell',[at3(f,-7,S0+3.4,-.4),at3(f,7,S0+3.4,-.4),at3(f,7,S0+3.4,3.5),at3(f,-7,S0+3.4,3.5)],ahead(f,-1),PALE);for(let s of [-1,1])face('shell',[at3(f,s*7,S0+.5,-.4),at3(f,s*7,S0+3.4,-.4),at3(f,s*7,S0+3.4,3.5),at3(f,s*7,S0+.5,3.5)],aside(f,-s),PALE)
 for(let a of xs)pane(f,a,4.9,1.3,1.15,{b:S0,nx:4,ny:3,shut:true});for(let a of [-8.7,8.7]){door(f,a,.05,1,2.1,{b:S0,frame:0xc99a4c});box_('trim',f,a,S0-.15,2.3,1.7,.2,.3,PALE)}
 for(let [g,l] of [[look(f,-10.2,0,3),1],[look(f,10.2,0,2),-1]])for(let [i,a] of [-7.5,-3.6,.4,4.2,7.8].entries()){pane(g,a,4.7,1.25,1.35,{nx:4,ny:4,closed:i%2===0,shut:i%2===1});i===3?door(g,a,.05,1.1,2.3):pane(g,a,.9,1.2,1.4,{closed:true})}
 {let g=look(f,24.5,5.7,3);for(let [i,a] of spread(-15.5,15.5,9).entries()){pane(g,a,4.7,1.2,1.4,{closed:i%2===0,nx:4,ny:4});i%3===1?door(g,a,.05,1.2,2.4):pane(g,a,1,1.2,1.4,{closed:true})}}
 {let g=look(f,17.3,-11,0);for(let a of [-4.5,0,4.5]){pane(g,a,4.7,1.2,1.4,{nx:4,ny:4});a?pane(g,a,1,1.2,1.4,{closed:true}):door(g,a,.05,1.3,2.4)}let h=look(f,-13.5,-9.5,0);pane(h,0,4.7,1.2,1.4,{nx:4,ny:4});door(h,0,.05,1.2,2.3)}
 for(let [a,b] of [[-13.5,-4],[-13.5,9],[17,-5],[17,13]])chimney(f,a,b,y)
 // paving, and the rim round the water with its balusters on three sides
 let q=8.25;for(let [a0,a1,b0,b1] of [[-10.2,-q,-11,10.2],[q,10.2,-11,10.2],[-q,q,q,10.2],[-q,q,-11,-q]])slab('shell',f,a0,a1,b0,b1,-.5,.06,PAVING,20,{bottom:false})
 slab('shell',f,-10.2,10.2,-15,-11,-.5,.06,PAVING,20,{bottom:false})
 balusters(f,[-q,-q],[-q,q],.06,.85,0xd9b35f);balusters(f,[q,-q],[q,q],.06,.85,0xd9b35f);balusters(f,[-q+.2,q],[q-.2,q],.06,.85,0xd9b35f);slab('shell',f,-q+.2,q-.2,-q-.25,-q+.25,-.5,.3,0xd2c096)
 for(let s of [-1,1]){box_('shell',f,s*q,-q-.35,-.2,.8,2,.8,OCHRE);box_('trim',f,s*q,-q-.35,1.8,1,.16,1,PALE);let [x,z]=f.at(s*q,-q-.35);turned('trim',x,z,[[.3,1.96],[.1,2.3],[.2,2.45],[.02,2.65]],8,PALE)
  for(let a of [2.4,5.4]){let [X,Z]=f.at(s*a,-q);turned('trim',X,Z,[[.17,.3],[.33,.5],[.34,.7],[.22,.86],[.26,.92],[0,.9]],10,0x6d665c);turned('trim',X,Z,[[.24,.88],[.3,1.02],[.12,1.18],[0,1.2]],8,0x7b9583)}}
 for(let [p,r] of [[[-q,-q],[-q,q]],[[q,-q],[q,q]],[[-q,q],[q,q]],[[-q,-q],[q,-q]]])furniture.push([...d(...p),...d(...r),.15,false])
 // the fountain: a stone drum, a wide dish, a small one, and the dolphin
 let [x,z]=f.at(0,0);turned('shell',x,z,[[1.55,-.6],[1.55,.55],[1.75,.62],[1.75,.8],[1.5,.8],[0,.72]],16,0xc9b88f);turned('shell',x,z,[[.3,.6],[.24,1.5],[.9,1.75],[1.02,1.86],[.95,1.88],[0,1.78]],14,0x4b4d47);turned('trim',x,z,[[.14,1.75],[.12,2.3],[.42,2.45],[.45,2.52],[0,2.46]],12,0x4b4d47)
 for(let [p,r,w] of [[[0,0,2.45],[.1,.05,2.8],.16],[[.1,.05,2.8],[-.02,.02,3.12],.15],[[-.02,.02,3.12],[-.2,-.03,3.3],.09],[[-.2,-.03,3.3],[-.36,-.03,3.26],.06]])bar(at3(f,...p),at3(f,...r),w,0x4b4d47)}

// ---------------------------------------------------------------- slate paths across the first courtyard
function paths(){
 let lay=(p,q,w,y=.05)=>{let l=hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],g=grid(...p,...u);slab('shell',g,0,l,-w/2,w/2,-.4,y,PAVING,20,{bottom:false})}
 lay(GATE.at(0,IN+.2),[3917.6,1074],4.2);lay(k(-6.5,-6.3),k(PASS+2.4,-6.3),4.6,.07);lay(k(PASS,-4.1),k(PASS,-.2),4,.06);lay(k(PASS,BACK+.2),k(PASS,BACK+13),3.6)
 for(let [a,s] of [[-5.5,-1],[14.5,1]])cannon(look(KAT,a,-4,0),0,-2.4,0)
 for(let a of [-34,-22,-13,18,29])bench(KAT,a,-1.9)}

function castle(q){level(G=gnd(3950,1095));ramparts(q.outer);gateway();wings();kat();dolphin();paths()
 for(let p of DOLPHIN){let w=p.map(v=>d(...v));blocks.push([Math.min(...w.map(v=>v[0])),Math.max(...w.map(v=>v[0])),Math.min(...w.map(v=>v[1])),Math.max(...w.map(v=>v[1])),w])}}

CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl')return
 let c=data.B.find(b=>b[3]==='Castle of Good Hope');if(c&&!c.draw){let q=outline(c[2]);if(q){c[2]=q.ring;c[0]=2;c.paint=0x94826b;c.draw=()=>castle(q)}}
 // no trees in front of the arch or inside a wall
 if(data.trees&&i>=7&&i<=8&&j===2)data.trees=data.trees.filter(([x,z])=>{let [a,b]=KAT.back(x,z),[u,v]=POOL.back(x,z);return !(b>-12&&b<19&&a>4&&a<15||b>-4&&b<20&&a>-43&&a<75||u>-18&&u<26&&v>-15&&v<24)})})
})()
