'use strict' // keeps the names of the functions below out of the game's own
// The tools for a street that is built front by front. city/wynberg-main.js and its neighbours say what stands there, read
// off Street View by eye; this file draws it. It began as the tools of city/claremont-main.js.
//
//   const road=CITY.streetKit([[x,z],…],from)   the middle of the road, and the s of its first point
//   road.build({areas,rows,gone,paved,plain,pieces,trees,lines,colours})   gone: buildings that are not there, paved: strips
//   without grass, plain: strips without garden walls, both [s from, s to, d from, d to]; lines: paint along the kerb
//
// A place is s, metres along the road, and d, metres from its middle: above zero on the right hand when s grows (west, on
// the way south), below it on the left. A row of `rows` is [s,d,front]: a point in the building and what it looks like. The
// fields of a front are those of city/fronts.js, and besides
//   outline   corners as [s,d], for a better outline than the map's. Outlines from aerial pictures take in the canopy over
//             the pavement, so `set` moves the front wall to that distance from the middle of the road
//   ends      where the front begins and stops along the road, when the map has it wrong
//   cut       parts of the building, [s from, s to, front]
//   over      blocks that stand back above it, [corners as [s,d], storeys, front]
//   more(k)   draws what the front has besides, with the tools of kit() below, on the walls that face the road; with
//             `sides`, on all of them, and k.road tells which one it is
// Heights there are metres above the pavement. On a wall that does not face the road, a place is metres from its middle.
{
const {PI,cos,sin,hypot,round,min,max,abs,ceil,floor}=Math
const BLACK_=0x1d1f22
const inside=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const turn=p=>p.reduce((n,[x,z],i)=>{let [u,v]=p[(i+1)%p.length];return n+x*v-u*z},0),size=p=>abs(turn(p)/2)

// ---------------------------------------------------------------- letters. One small sheet holds every letter once, in two faces, and each word is cut from it, so a street full of signs costs no more memory than one sign
const SET='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789&\'.,-+!%$/()*',FACES=['bold 50px Arial','bold 48px Georgia'],ACROSS=16,CELL=64
let sheet=null,faceOf=null
function letters(){
 if(sheet)return sheet
 let cv=document.createElement('canvas'),rows=ceil(SET.length*FACES.length/ACROSS);cv.width=ACROSS*CELL;cv.height=rows*CELL
 let g=cv.getContext('2d');g.fillStyle='#fff';g.textBaseline='middle';g.textAlign='center';faceOf=FACES.map((font,f)=>{g.font=font;let of={' ':{w:16}};[...SET].forEach((c,i)=>{let k=f*SET.length+i,x=k%ACROSS,y=k/ACROSS|0,w=min(CELL-4,g.measureText(c).width);g.fillText(c,(x+.5)*CELL,(y+.5)*CELL+2,CELL-4);of[c]={w,u:(x+.5)/ACROSS,v:1-(y+.5)/rows}});return of})
 let map=CITY.drawnOnce(new T.CanvasTexture(cv));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 sheet={rows,mat:new T.MeshStandardMaterial({map,vertexColors:true,alphaTest:.4,roughness:.5})};return sheet}
// words of the same wall go into one mesh. at: the middle, R and U: the ways the text and its letters go, N: the way it faces
const scribe=()=>({p:[],n:[],u:[],c:[]})
function write(into,text,at,R,U,N,w,h,colour,face=0){
 let {rows}=letters(),of=faceOf[face],L=[...text].map(c=>of[c]||of[' ']),wide=L.reduce((n,l)=>n+l.w+2,-2),k=w/wide,v=.42/rows,tall=h/2*.84/.72,x=-w/2,col=new T.Color(colour)
 for(let l of L){let a=x,b=x+l.w*k;x=b+2*k;if(l.u===undefined)continue;let du=l.w/2/CELL/ACROSS
  for(let [s,t] of [[0,-1],[1,-1],[1,1],[0,-1],[1,1],[0,1]]){let e=s?b:a;for(let i=0;i<3;i++)into.p.push(at[i]+R[i]*e+U[i]*t*tall);into.n.push(...N);into.u.push(l.u+(s?du:-du),l.v+t*v);into.c.push(col.r,col.g,col.b)}}}
function hang(into){
 if(!into.p.length)return
 let g=new T.BufferGeometry();for(let [k,a,n] of [['position','p',3],['normal','n',3],['uv','u',2],['color','c',3]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(into[a]),n))
 let o=new T.Mesh(g,letters().mat);o.userData.still=o.userData.shared=true;o.userData.solid=false;plaques.add(o)}

// ---------------------------------------------------------------- pieces in any position
// a flat piece: its corners, and the way it faces. brick: laid in bricks
function piece(p,n,colour,type=13,brick=false,kind='trim'){
 let l=hypot(...n)||1;n=n.map(v=>v/l)
 let [A,B,C]=p,a=[0,1,2].map(i=>B[i]-A[i]),b=[0,1,2].map(i=>C[i]-A[i]),x=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];if(x[0]*n[0]+x[1]*n[1]+x[2]*n[2]<0)p=[...p].reverse()
 let flat=abs(n[1])>.8,q=p.map(v=>flat?[v[0],v[2]]:[v[0]*n[2]-v[2]*n[0],v[1]]),lo=[0,1].map(i=>min(...q.map(v=>v[i]))),w=max(...q.map(v=>v[0]))-lo[0],h=max(...q.map(v=>v[1]))-lo[1]
 quad(store(kind,p[0][0],p[0][2]),p,n,colour,q.map(v=>[flat?v[0]-lo[0]:v[0]%64+64,flat?v[1]-lo[1]:v[1]-lo[1]+(brick?lo[1]%.075:0),w,h]),NOWIN,[type,.3,0,brick?1:0])}
// a box of brickwork
function bricks(x,z,y,h,w,d,nx,nz,colour){
 let tx=nz,tz=-nx,P=(a,b,v)=>[x+a*w/2*tx+b*d/2*nx,v,z+a*w/2*tz+b*d/2*nz],t=y+h
 piece([P(-1,1,y),P(1,1,y),P(1,1,t),P(-1,1,t)],[nx,0,nz],colour,8,true)
 for(let s of [-1,1])piece([P(s,-1,y),P(s,1,y),P(s,1,t),P(s,-1,t)],[tx*s,0,tz*s],colour,8,true)
 for(let [v,s] of [[y,-1],[t,1]])piece([P(-1,-1,v),P(1,-1,v),P(1,1,v),P(-1,1,v)],[0,s,0],colour,8)}
const solidAt=(x,z,r)=>furniture.push([x,z,x,z,r,false])

// ---------------------------------------------------------------- the trees along such a street, as kinds of tree of their own: [s,d,height,width,kind]
// YOUNG: a street tree in fresh leaf, light green, with a bare stem and sky between its leaves. DENSE: a big dark evergreen
// whose leaves hang down to a man's height. PLANE: an old plane tree
const YOUNG=40,DENSE=41,PLANE=42
const grow=()=>CITY.plants[YOUNG]||Object.assign(CITY.plants,{ // when the first square with such a street loads: the leaves are made after this file is read
 [YOUNG](x,z,h,w){let k=hash(x,z),a=k*6.28,t=.1+h*.012,low=h<3.6?.2:.34,limbs=[],c=new T.Color(1.06+.12*k,1.36+.14*hash(z,x),.66)
  bough(gumTrunk,0x9d8f7d,x,-.2,z,x,h*(low+.12),z,t);let foot=[x,h*(low+.1),z,t*.4]
  for(let i=0;i<4;i++){let b=a+i*1.57+.5*hash(i,x),q=w*(.17+.08*hash(z,i)),X=x+q*cos(b),Z=z+q*sin(b),Y=h*(low+.3+.09*(i%3));bough(gumTrunk,0x9d8f7d,x,h*(low+.08),z,X,Y,Z,t*.5);limbs.push([upLimb(foot,[X,Y,Z,t*.2],.9)]);shape(gumLeaf,c,X,Y,Z,w*.66,h*(1-low)*.5,w*.66,0,b)}
  shape(gumLeaf,c,x,h*.82,z,w*.6,h*(1-low)*.44,w*.6,0,a);shape(gumLeaf,c,x,h*(low+.42),z,w*.72,h*(1-low)*.62,w*.72,0,a+2);treeFoot(x,z,t*.6,[[x,0,z,t*.5],foot],limbs)},
 [DENSE](x,z,h,w){let k=hash(x,z),a=k*6.28,t=.16+h*.035,limbs=[],c=new T.Color(.82+.2*hash(z,x),.98+.16*k,.78),fork=h*.24;bough(gumTrunk,0x7b6a5a,x,-.2,z,x,fork,z,t);let foot=[x,fork,z,t*.4]
  for(let i=0;i<4;i++){let b=a+i*1.57+.4*hash(i,x),q=w*(.2+.07*hash(z,i)),X=x+q*cos(b),Z=z+q*sin(b),Y=h*(.42+.12*(i%2));bough(gumTrunk,0x7b6a5a,x,fork-.1,z,X,Y,Z,t*.5);limbs.push([upLimb(foot,[X,Y,Z,t*.18],.9)]);shape(domeLeaf,c,X,Y,Z,w*.62,h*.56,w*.6,0,b)}
  shape(domeLeaf,c,x,h*.74,z,w*.74,h*.5,w*.72,0,a);treeFoot(x,z,t*.5,[[x,0,z,t*.5],foot],limbs)},
 [PLANE](x,z,h,w){let k=hash(z,x),a=k*6.28,t=clamp(.09+h*.029,.18,.72),fork=h*.34,limbs=[],c=new T.Color().setHSL(.22,.13,.8+.16*hash(x,z));bough(gumTrunk,0xc6c2af,x,-.22,z,x,fork,z,t);let foot=[x,fork,z,t*.3]
  for(let i=0;i<3;i++){let b=a+i*2.094+.26*hash(i,x),q=w*(.18+.1*hash(z,i)),X=x+q*cos(b),Z=z+q*sin(b),Y=h*(.62+.11*hash(i,z));bough(gumTrunk,0xc6c2af,x,fork-t*.38,z,X,Y,Z,t*.55);limbs.push([upLimb(foot,[X,Y,Z,t*.16],.94)]);shape(canopy,c,X,Y,Z,w*.62,h*.64,w*.58,0,b)}
  shape(canopy,c,x,h*.82,z,w*.68,h*.48,w*.64,0,a);treeFoot(x,z,t*.5,[[x,0,z,t*.5],foot],limbs)}})

CITY.streetKit=(P,from=0)=>{
const {level,turned,opening}=CITY.mason
const spot=(s,d=0)=>{s-=from;for(let i=1;;i++){let [x,z]=P[i-1],[u,v]=P[i],l=hypot(u-x,v-z);if(s<=l||i===P.length-1)return [x+(s*(u-x)-d*(v-z))/l,z+(s*(v-z)+d*(u-x))/l];s-=l}}
const along=(x,z)=>{let best=[from,1e9],at=from;for(let i=1;i<P.length;i++){let [a,b]=P[i-1],[u,v]=P[i],l=hypot(u-a,v-b),dx=(u-a)/l,dz=(v-b)/l,t=max(0,min(l,(x-a)*dx+(z-b)*dz)),X=x-a-t*dx,Z=z-b-t*dz,d=hypot(X,Z);if(d<abs(best[1]))best=[at+t,dx*Z-dz*X>0?d:-d];at+=l}return best}
const way=s=>{let [a,b]=spot(s-1),[c,d]=spot(s+1),l=hypot(c-a,d-b);return [(c-a)/l,(d-b)/l]}

// ---------------------------------------------------------------- the tools for `more`: one wall e of a building, m its heights as raise() in index.html has them
function kit(e,m,ring){
 let {x,z,l,nx,nz}=e,tx=nz,tz=-nx,trim=store('trim',x,z),y0=max(...[-.45,0,.45].map(k=>gnd(x+k*l*tx+nx*.4,z+k*l*tz+nz*.4))),N=[nx,0,nz]
 let [here,off]=along(x,z),[RX,RZ]=spot(here),road=((RX-x)*nx+(RZ-z)*nz)/(hypot(RX-x,RZ-z)||1)>.5,[ux,uz]=way(here),V=(k,y,o)=>[x+k*tx+nx*o,y0+y,z+k*tz+nz*o]
 // metres along the wall from its middle, of a place s along the road
 // how much further than the wall a band has to reach at either end, for each metre that it stands out, to meet the one round the corner. below 0 in an inner corner, 9 where it turns back
 let mitre=[-1,1].map(q=>{let X=x+q*l/2*tx,Z=z+q*l/2*tz,i=ring?ring.findIndex(p=>hypot(p[0]-X,p[1]-Z)<.35):-1;if(i<0)return 0;let n=ring.length,[a,b]=[ring[(i+1)%n],ring[(i+n-1)%n]].map(p=>[p[0]-X,p[1]-Z,hypot(p[0]-X,p[1]-Z)||1]),far=(a[0]*tx+a[1]*tz)/a[2]*-q>(b[0]*tx+b[1]*tz)/b[2]*-q?b:a,u=(far[0]*tx+far[1]*tz)/far[2]*q,v=-(far[0]*nx+far[1]*nz)/far[2];return u>-.2?v/(1+u):9})
 let a=s=>{if(!road)return abs(s)<500?s:1e6;if(abs(s)<500)return 1e6;let [X,Z]=spot(s,off);return (X-x)*tx+(Z-z)*tz}
 let run=(s0,s1)=>{if(s1-s0>=2e4)return [0,l];let p=a(s0),q=a(s1);if(abs(p)>1e5||abs(q)>1e5)return null;if(p>q)[p,q]=[q,p];p=max(p,-l/2);q=min(q,l/2);return q-p>.15?[(p+q)/2,q-p]:null}
 // Nothing reaches further than the pavement does: what would hang over the road, or stand in it, moves back to just inside the kerb
 let kerb=1e9;for(let i=0;i<=8;i++){let k=(i/8-.5)*(l-.4);for(let d=.2;d<min(kerb,6);d+=.1)if(roadAt(x+k*tx+nx*d,z+k*tz+nz*d)[0]<.05){kerb=d;break}}
 let edge=max(.5,kerb-.3),within=(a,b)=>b<=edge||b<.6?[a,b]:a>.6?[max(.02,edge-b+a),edge]:[a,edge]
 let made=[[-l/2,l/2,-1e9,1e9,.09,-.01]],shift=abs(round(x*7+z*3))%3*.006,near=(p,q)=>abs(p-q)<.005,later=[],ink=scribe()
 // Two pieces that cross never end in quite the same plane, or they would flicker there: the later one is made a few millimetres larger until it doesn't
 let part=(k,out,y,h,w,deep,c,type=13)=>{let j=shift,q,to;[out,to]=within(out,out+deep);deep=to-out
  do{q=[k-w/2+j,k+w/2-j,y-j,y+h+j,out+deep+j];j+=.006}while(j<.09&&made.some(p=>p[0]<q[1]+.01&&q[0]<p[1]+.01&&p[2]<q[3]+.01&&q[2]<p[3]+.01&&q.some((v,i)=>near(v,p[i]))))
  let [a,b,lo,hi,front]=q,over=made.filter(p=>p[0]<b&&a<p[1]&&p[2]<hi&&lo<p[3]).map(p=>p[5])
  out=[0,1,-1,2,-2,3,-3,4,-4,5,6,7,8,9].map(i=>out+i*.0055).find(v=>v<front-.008&&!over.some(p=>near(p,v)))??out;made.push([...q,out])
  let X=x+(a+b)/2*tx+nx*(out+front)/2,Z=z+(a+b)/2*tz+nz*(out+front)/2
  if(type==='brick')bricks(X,Z,y0+lo,hi-lo,b-a,front-out,nx,nz,seen(c));else block(trim,X,Z,y0+lo,hi-lo,b-a,front-out,nx,nz,seen(c),type,.3)
  return front}
 let k={l,m,e,a,y0,part,V,top:m.top-y0,first:m.ground-y0,road,edge,s:here,south:!road&&nx*ux+nz*uz>0,north:!road&&nx*ux+nz*uz<0,on:s=>abs(a(s))<l/2-.2,
  // the place to give for a point that many metres from the middle of this wall, whichever way it faces
  at:q=>road?here+q/(tx*ux+tz*uz||1):q,
  // a flat piece on the wall between two places, from height y, h high, standing out as far as `out`; `from`: only its outer part, from that distance on
  slab(s0,s1,y,h,out,c,type,from=.02){let r=run(s0,s1);if(r)part(r[0],from,y,h,r[1],from>.02?out-from:out,c,type)},
  all(y,h,out,c,type,from=.02){part(0,from,y,h,l-.02,from>.02?out-from:out,c,type)},
  // a band along the whole wall that meets the band of the next wall at the corner: a canopy, a fascia, a moulding. `sharp`: 1.1 to take it round a square corner too
  band(y,h,out,c,type=13,sharp=.8){let C=seen(c),o=min(out,road?edge:9),M=mitre.map(v=>v>sharp?0:v),A=(y,b)=>V(-l/2-b*M[0],y,b),B=(y,b)=>V(l/2+b*M[1],y,b),t=y+h
   piece([A(y,o),B(y,o),B(t,o),A(t,o)],N,C,type==='brick'?8:type,type==='brick');piece([A(t,o),B(t,o),B(t,.02),A(t,.02)],[0,1,0],C,13);piece([A(y,o),B(y,o),B(y,.02),A(y,.02)],[0,-1,0],C,13)
   for(let [q,E,i] of [[-1,A,0],[1,B,1]])if(!M[i])piece([E(y,o),E(t,o),E(t,.02),E(y,.02)],[tx*q,0,tz*q],C,13)
   made.push([-l/2-o*M[0],l/2+o*M[1],y,t,o,.02])},
  // upright pieces, a certain distance apart
  posts(s0,s1,gap,y,h,w,out,c,type,from=.02){let r=run(s0,s1);if(!r)return;let n=max(1,round((r[1]-w)/gap));for(let i=0;i<=n;i++)part(r[0]+(i/n-.5)*(r[1]-w),from,y,h,w,from>.02?out-from:out,c,type)},
  // columns on the pavement at a distance `out`, round or square, r half their width, with a foot of another colour, and a head: 'ball' or 'urn' above, or a broader block under what they carry. They wait until everything else is there, and reach up to what they carry
  columns(...o){later.push(o)},
  // glass in a coloured frame: the strip windows of an office, or a whole wall of glass
  glass(s0,s1,y,h,c,{bay=1.5,rows=1,frame=0x33383d,out=.05,from=.02}={}){let r=run(s0,s1);if(!r)return;part(r[0],from,y,h,r[1],out,c,13)
   for(let n=max(1,round(r[1]/bay)),i=0;i<=n;i++)part(r[0]+(i/n-.5)*(r[1]-.07),from+out,y,h,.07,.05,frame);for(let i=0;i<=rows;i++)part(r[0],from+out,y+i*(h-.07)/rows,.07,r[1],.04,frame)},
  // single windows with a frame round them, at the places S along the road. panes: how many across and up
  windows(S,y,w,h,{glass=0x2a333b,frame=0xf0eee8,rim=.14,sill=false,panes=[2,2],arch=false,from=0,bar=frame,shape}={}){for(let s of S){let q=a(s);if(abs(q)>l/2-w/2-.05)continue
   if(arch){level(y0);opening(x+q*tx+nx*from,z+q*tz+nz*from,y,w,h,nx,nz,seen(frame).getHex(),{round:true,nxw:panes[0],nyw:panes[1],bar,rim});if(sill)part(q,.02,y-rim-.12,.13,w+.5,from+.2,frame);continue}
   if(rim)part(q,from+.02,y-rim,h+rim*2,w+rim*2,.05,frame);part(q,from+.07,y,h,w,.02,glass);for(let i=1;i<panes[0];i++)part(q+(i/panes[0]-.5)*w,from+.09,y,h,.05,.03,bar);for(let i=1;i<panes[1];i++)part(q,from+.09,y+h*i/panes[1],.05,w,.03,bar)
   if(sill)part(q,.02,y-rim-.12,.13,w+.5,from+.2,frame);if(shape==='pediment')k.shape([[s-w/2-.35,y+h+rim],[s+w/2+.35,y+h+rim],[s,y+h+rim+w*.32]],frame,from+.28);else if(shape==='hood')part(q,from+.02,y+h+rim,.16,w+.6,.22,frame)}},
  // a flat shape on the wall or above it: corners as s and height, `thick` deep
  shape(p,c,out=.1,type=13,thick=.24){if(!p.every(q=>abs(a(q[0]))<l/2+1.7))return;out=within(out,out)[0];let q=p.map(([s,y])=>[a(s),y]),C=seen(c)
   for(let t of T.ShapeUtils.triangulateShape(q.map(v=>new T.Vector2(...v)),[]))for(let [o,v] of [[0,1],[-thick,-1]])piece(t.map(i=>V(...q[i],out+o)),[nx*v,0,nz*v],C,type)
   let spin=turn(q)>0?1:-1;q.forEach(([a,y],i)=>{let [b,v]=q[(i+1)%q.length],n=[(v-y)*spin,-(b-a)*spin];if(hypot(...n)>.02)piece([V(a,y,out),V(b,v,out),V(b,v,out-thick),V(a,y,out-thick)],[tx*n[0],n[1],tz*n[0]],C,13)})},
  // A wall that stands in front of the building between two places and two heights, with openings in it: [s from, s to, foot, height where the arch begins, rise of the arch]. One that starts at the foot of the wall is a way through
  arcade(s0,s1,lo,hi,out,holes,c,{type=8,brick=false,from=.02}={}){
   let r=run(s0,s1);if(!r)return;let [m,w]=r,k0=m-w/2,k1=m+w/2,C=seen(c);out=within(out,out)[0]
   let H=holes.map(([p,q,foot,spring,rise])=>{p=a(p);q=a(q);if(p>q)[p,q]=[q,p];return [max(p,k0+.05),min(q,k1-.05),foot,spring,rise]}).filter(h=>h[1]-h[0]>.3).sort((a,b)=>a[0]-b[0])
   let ring=([p,q,foot,spring,rise])=>{let n=rise?10:1,o=[[p,foot]];for(let i=0;i<=n;i++){let t=i/n;o.push([p+(q-p)*(rise?(1-cos(PI*t))/2:t),spring+(rise?rise*sin(PI*t):0)])}return [...o,[q,foot]]}
   let border=[[k0,lo]],gaps=[];for(let h of H)if(h[2]<=lo+.01)border.push(...ring(h));else gaps.push(ring(h));border.push([k1,lo],[k1,hi],[k0,hi])
   let v2=p=>p.map(v=>new T.Vector2(...v)),B=turn(border)<0?border.reverse():border,G=gaps.map(g=>turn(g)>0?g.reverse():g),all=[...B,...G.flat()]
   for(let t of T.ShapeUtils.triangulateShape(v2(B),G.map(v2)))piece(t.map(i=>V(...all[i],out)),N,C,type,brick)
   for(let h of H){let o=ring(h),c0=(h[0]+h[1])/2,c1=(h[2]+h[3])/2;o.forEach((p,i)=>{let q=o[i+1]||(h[2]>lo+.01?o[0]:null);if(!q)return;let n=[-(q[1]-p[1]),q[0]-p[0]],mid=[(p[0]+q[0])/2-c0,(p[1]+q[1])/2-c1];if(hypot(...n)<.01)return;if(n[0]*mid[0]+n[1]*mid[1]>0)n=n.map(v=>-v);piece([V(...p,out),V(...q,out),V(...q,from),V(...p,from)],[tx*n[0],n[1],tz*n[0]],C,type,brick&&abs(n[1])<abs(n[0]))})}
   piece([V(k0,hi,out),V(k1,hi,out),V(k1,hi,from),V(k0,hi,from)],[0,1,0],C,13);for(let [e,o] of [[k0,-1],[k1,1]])piece([V(e,lo,out),V(e,hi,out),V(e,hi,from),V(e,lo,from)],[tx*o,0,tz*o],C,type,brick)
   made.push([k0,k1,lo,hi,out,from])},
  // cloth or tin that slopes away from the wall
  awning(s0,s1,y,fall,out,c,type=13,hem=.2,from=.03){let r=run(s0,s1);if(!r)return;out=min(out,edge);let [q,w]=r,A=V(q-w/2,y,from),B=V(q+w/2,y,from),D=V(q+w/2,y-fall,out),E=V(q-w/2,y-fall,out),C=seen(c),low=v=>[v[0],v[1]-.03,v[2]],down=v=>[v[0],v[1]-hem,v[2]]
   piece([A,B,D,E],[nx*fall,out-from,nz*fall],C,type);piece([A,B,D,E].map(low),[-nx*fall,from-out,-nz*fall],C,type);for(let o of [1,-1])piece([E,D,down(D),down(E)],[nx*o,0,nz*o],C,type);for(let [u,v] of [[A,E],[B,D]])for(let o of [-1,1])piece([u,v,down(v)],[tx*o,0,tz*o],C,13)},
  // a tin canopy that bends down at the kerb
  // `ribs`: metres between the ribs that stand on it, and then it is painted iron; `under`: the colour below
  bullnose(s0,s1,y,out,c,{fall=.35,r=.55,type=12,ribs=0,under=c}={}){let q=run(s0,s1);if(!q)return;out=min(out,edge);let [m,w]=q,C=seen(c),U=seen(under),line=[[.03,y]];for(let i=0;i<=5;i++){let t=PI/2*i/5;line.push([out-r+r*sin(t),y-fall-r*(1-cos(t))])}
   for(let e of [-1,1])piece([...line,[.03,line.at(-1)[1]]].map(([o,h])=>V(m+e*w/2,h,o)),[tx*e,0,tz*e],C,13)
   if(ribs){type=13;for(let n=max(1,round(w/ribs)),j=0;j<=n;j++){let k=m+(j/n-.5)*(w-.06),D=seen(new T.Color(c).multiplyScalar(j%2?1.5:.62).getHex());for(let i=1;i<line.length;i++){let [o0,h0]=line[i-1],[o1,h1]=line[i],l=hypot(h0-h1,o1-o0),a=(h0-h1)/l*.03,b=(o1-o0)/l*.03;piece([V(k-.03,h0+b,o0+a),V(k+.03,h0+b,o0+a),V(k+.03,h1+b,o1+a),V(k-.03,h1+b,o1+a)],[nx*a,b,nz*a],D,13)}}}
   for(let i=1;i<line.length;i++){let [o0,h0]=line[i-1],[o1,h1]=line[i],n=[h0-h1,o1-o0];for(let v of [1,-1])piece([V(m-w/2,h0-(v<0?.03:0),o0),V(m+w/2,h0-(v<0?.03:0),o0),V(m+w/2,h1-(v<0?.03:0),o1),V(m-w/2,h1-(v<0?.03:0),o1)],[nx*n[0]*v,n[1]*v,nz*n[0]*v],v<0?U:C,type)}
   made.push([m-w/2,m+w/2,y-fall-r,y,out,.02])},
  // the tools for a wall that the building does not have, from place a to place b, facing `out`: the front of a floor that stands over the pavement
  facing(a,b,out,fn){let [p,q,o]=[a,b,out].map(v=>spot(...v)),L=hypot(q[0]-p[0],q[1]-p[1]),n=[(q[1]-p[1])/L,-(q[0]-p[0])/L],mid=[(p[0]+q[0])/2,(p[1]+q[1])/2];if((o[0]-mid[0])*n[0]+(o[1]-mid[1])*n[1]<0)n=[-n[0],-n[1]];let w=kit({x:mid[0],z:mid[1],l:L,nx:n[0],nz:n[1]},m,null);fn(w);w.finish()},
  // a flat roof or canopy of any plan, corners as [s,d], from height y, h thick
  wing(corners,y,h,c,type=13){let p=corners.map(q=>spot(...q)),C=seen(c),at=(q,v)=>[q[0],y0+v,q[1]],spin=turn(p)>0?1:-1;for(let t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))for(let [v,n] of [[y+h,1],[y,-1]])piece(t.map(i=>at(p[i],v)),[0,n,0],C,13)
   p.forEach((a,i)=>{let b=p[(i+1)%p.length];piece([at(a,y),at(b,y),at(b,y+h),at(a,y+h)],[(b[1]-a[1])*spin,0,-(b[0]-a[0])*spin],C,type)})},
  // a board that stands free between two places [s,d], with words on the side of the road: each [text, share of the length from its left, share it takes, height, y, colour, face]
  board(a,b,y,h,c,words,thick=.16){let [p,q]=[spot(...a),spot(...b)],n=[-(q[1]-p[1]),q[0]-p[0]],L=hypot(...n),[X,Z]=spot((a[0]+b[0])/2,0),v=(X-p[0])*n[0]+(Z-p[1])*n[1]>0?1/L:-1/L;n=n.map(e=>e*v);let mx=(p[0]+q[0])/2,mz=(p[1]+q[1])/2,R=[n[1],0,-n[0]]
   block(trim,mx,mz,y0+y,h,L,thick,n[0],n[1],seen(c),13,.3);for(let [text,at,share,size,up,col,face=0] of words){let e=(at+share/2-.5)*L;write(ink,text,[mx+R[0]*e+n[0]*(thick/2+.02),y0+up,mz+R[2]*e+n[1]*(thick/2+.02)],R,[0,1,0],[n[0],0,n[1]],share*L,size,col,face)}},
  // words on the wall, h high and w wide in all; back: a board of that colour behind them; upright: one letter below the other. s: a place along the road, or on a wall that does not face it, metres from its middle
  words(text,s,y,h,w,c,{upright=false,back,out=.14,face=0,pad=.5}={}){let q=a(s);if(abs(q)>l/2-.3)return;if(back!==undefined)out=part(q,.02,y-h*.75,h*1.5,w+pad,out-.05,back)+.02;else out=min(out,edge+.12)
   if(upright)[...text].forEach((c_,i)=>write(ink,c_,V(q,y-i*h*1.05,out),[tx,0,tz],[0,1,0],N,w,h,c,face));else write(ink,text,V(q,y,out),[tx,0,tz],[0,1,0],N,w,h,c,face)},
  // rough blocks of stone round the foot of a wall, of several tones
  stone(y,h,out,tones=[0xa88a63,0x977853,0xb59a74,0x8a6f4e]){part(0,.02,y,h,l+.04,out,tones[0]);let n=ceil(l/.95),rows=round(h/.42);for(let j=0;j<rows;j++)for(let i=0;i<n;i++){let t=hash(x+i*1.7,z+j*3.1),w=l/n,q=(i+.5+(j%2-.5)*.4)/n*l-l/2,b=min(w*.94,2*(l/2-abs(q)));if(b>.2){let o=out+.035,p=[V(q-b/2,y+j*h/rows+.02,o),V(q+b/2,y+j*h/rows+.02,o),V(q+b/2,y+(j+1)*h/rows-.02,o),V(q-b/2,y+(j+1)*h/rows-.02,o)];piece(p,N,seen(tones[1+floor(t*3)%3]),18)}}},
  // a tall sign that stands out from the wall and is read from both sides, its letters climbing up it
  flag(text,s,y,h,w,c,back,{out=.12,size=w*.6,share=.86,face=0,thick=.2,level=false}={}){let q=a(s);if(abs(q)>l/2-.05)return;w=min(w,edge-out);if(w<.3)return;part(q,out,y,h,thick,w,back);part(q,.02,y+h*.2,.08,.06,out+.02,0x6b7075);part(q,.02,y+h*.8,.08,.06,out+.02,0x6b7075)
   for(let o of [-1,1]){let at=V(q+o*(thick/2+.03),y+h/2,out+w/2);if(level)write(ink,text,at,[-nx*o,0,-nz*o],[0,1,0],[tx*o,0,tz*o],w*share,size,c,face);else write(ink,text,at,[0,1,0],[nx*o,0,nz*o],[tx*o,0,tz*o],h*share,size,c,face)}},
  // an open railing, `out` from the wall
  rail(s0,s1,y,h,out,c){let r=run(s0,s1);if(!r)return;let [X,,Z]=V(r[0],0,min(out,edge));panel(store('rail',X,Z),X,Z,y0+y,y0+y+h,r[1],nx,nz,seen(c),NOWIN,[17,.3,0,0],h)},
  // a strip along a line on the wall, corner by corner as s and height: the coping of a gable
  line(p,w,c,out=.12,thick=.3){for(let i=1;i<p.length;i++){let [a0,b0]=p[i-1],[a1,b1]=p[i],n=hypot(a1-a0,b1-b0),u=(a1-a0)/n*w*.35,v=(b1-b0)/n*w*.35,p_=-(b1-b0)/n*w/2,q_=(a1-a0)/n*w/2;k.shape([[a0-u-p_,b0-v-q_],[a1+u-p_,b1+v-q_],[a1+u+p_,b1+v+q_],[a0-u+p_,b0-v+q_]],c,out+i%2*.012,13,thick)}},
  // small blocks in a row under a cornice
  dentils(s0,s1,y,size,out,c,gap=size*2){k.posts(s0,s1,gap,y,size,size,out,c)},
  // a moulding round the top of a wall: two steps
  cornice(s0,s1,y,h,out,c){k.slab(s0,s1,y,h*.5,out*.55,c);k.slab(s0,s1,y+h*.5,h*.5,out,c)},
  // a turned stone at a place on the wall, from height y: 'ball', 'urn' or 'spike'
  finial(s,y,size,c,kind='ball',out=.1){if(!k.on(s))return;let [X,,Z]=V(a(s),0,out);level(y0);turned('trim',X,Z,(kind==='urn'?[[.3,0],[.12,.25],[.42,.7],[.5,1],[.2,1.1],[.24,1.25],[.02,1.6]]:kind==='spike'?[[.45,0],[.45,.2],[.02,1.6]]:[[.35,0],[.18,.2],[.45,.5],[.5,.75],[.35,1.05],[.02,1.2]]).map(([r,h])=>[r*size,y+h*size]),8,seen(c).getHex())},
  // a square column that is part of the wall, with a foot and a head
  pilaster(s,y,h,w,out,c,{foot=c,head=true,arch=false}={}){let q=a(s);if(abs(q)>l/2-w/2+.1)return;part(q,.02,y,h,w,out,c);part(q,.02,y,.3,w+.14,out+.06,foot);if(head){part(q,.02,y+h-.45,.14,w+.1,out+.05,c);part(q,.02,y+h-.2,.2,w+.24,out+.12,c)}},
  finish(){
   for(let [s0,s1,gap,out,y1,r,c,{foot,footHigh=1.1,square=false,head,wide=.1,brick=false}={}] of later){let q=run(s0,s1);out=min(out,kerb-r-.3);if(!q||out<r+.75)continue
    let n=max(1,round((q[1]-r*2-.2)/gap));for(let i=0;i<=n;i++){
     let k=q[0]+(i/n-.5)*(q[1]-r*2-.2),[X,,Z]=V(k,0,out),g=gnd(X,Z)-.15,over=made.filter(p=>p[2]>2&&p[2]<9&&p[0]<=k+.05&&p[1]>=k-.05&&p[5]<out+r&&p[4]>out-r).map(p=>p[2]).sort((a,b)=>abs(a-y1)-abs(b-y1))[0],to=(over===undefined?y1:over+.02)
     solidAt(X,Z,r)
     if(square){if(brick)bricks(X,Z,g,y0+to-g,r*2,r*2,nx,nz,seen(c));else block(trim,X,Z,g,y0+to-g,r*2,r*2,nx,nz,seen(c),8,.3,false);if(head)block(trim,X,Z,y0+to-.28,.26,r*2+wide*2,r*2+wide*2,nx,nz,seen(c),13,.3)}
     else{level(0);turned('trim',X,Z,[[r,g],[r,y0+to-(head?.3:0)],...head?[[r+wide,y0+to-.12],[r+wide,y0+to]]:[]],12,seen(c).getHex())}
     if(foot!==undefined){if(square)block(trim,X,Z,g,footHigh+.15,r*2+.06,r*2+.06,nx,nz,seen(foot),13,.3,false);else{level(0);turned('trim',X,Z,[[r+.03,g],[r+.03,g+footHigh+.15],[r-.02,g+footHigh+.16]],12,seen(foot).getHex())}}}}
   hang(ink)}}
 return k}

// ---------------------------------------------------------------- the buildings
// an outline without its small kinks, so that a front is one wall
const straight=(p,least=.9)=>{p=p.slice();for(let again=true;again&&p.length>4;){again=false;let best=[least,-1];p.forEach(([x,z],i)=>{let [a,b]=p.at(i-1),[u,v]=p[(i+1)%p.length],l=hypot(u-a,v-b)||1,d=abs((x-a)*(v-b)-(z-b)*(u-a))/l;if(d<best[0])best=[d,i]});if(best[1]>=0){p.splice(best[1],1);again=true}}return p}
// the pavement in front of an outline, every few metres
const pavement=p=>{let all=[];p.forEach(([x,z],i)=>{let [u,v]=p[(i+1)%p.length],n=ceil(hypot(u-x,v-z)/4);for(let k=0;k<n;k++)all.push([x+(u-x)*k/n,z+(v-z)*k/n])});let far=all.map(q=>abs(along(...q)[1])),near=min(...far);return all.filter((_,i)=>far[i]<near+1.6)}
// the part of an outline on one side of the straight line across the road at s
const slice=(p,s,to)=>{let out=[],[x,z]=spot(s,0),[u,v]=spot(s,-10),side=p.map(q=>to*((q[0]-x)*(z-v)+(q[1]-z)*(u-x))/10);p.forEach((q,i)=>{let k=(i+1)%p.length,a=side[i],b=side[k];if(a>=0)out.push(q);if(a*b<0){let t=a/(a-b);out.push([q[0]+t*(p[k][0]-q[0]),q[1]+t*(p[k][1]-q[1])])}});return out}
// the front wall at a distance `wall` from the middle of the road, between two ends
const setBack=(p,wall,ends)=>{let q=p.map(v=>along(...v)),near=min(...q.map(v=>abs(v[1]))),w=wall??near,front=q.filter(v=>abs(v[1])<near+3.2),s0=min(...front.map(v=>v[0])),s1=max(...front.map(v=>v[0])),mid=(s0+s1)/2,sign=Math.sign(q[0][1])
 return straight(q.map(([s,d])=>{if(abs(d)<near+3.2)d=sign*w;if(ends&&(abs(s-s0)<2.5||abs(s-s1)<2.5))s=s<mid?ends[0]:ends[1];return spot(s,d)}).filter((v,i,all)=>{let w=all[(i+1)%all.length];return hypot(v[0]-w[0],v[1]-w[1])>.3}),.25)}
function dress(rows,list,gone,mine){
 let wear=(b,p,f,floors,foot=pavement(p))=>{let q=[...b];q.length=min(q.length,6);q[0]=floors||f.floors;q[1]=round(size(p));q[2]=p;if(q[5]==='roof')q[5]='yes'
  let {more,sides,plan,cut,over,outline,wall_,ends,fresh,...front}=f,own=q.front={on:['Main Road'],foot,...front};if(front.roof===undefined)delete own.roof
  own.porch=more&&((e,m)=>{if(e.joined||e.l<.9)return;let [s]=along(e.x,e.z),[X,Z]=spot(s,0),l=hypot(X-e.x,Z-e.z)||1;if(!sides&&((X-e.x)*e.nx+(Z-e.z)*e.nz)/l<.55)return;let k=kit(e,m,p);more(k);k.finish()})
  q.wall=q.paint=f.wall;q.length=max(q.length,6);if(f.roof!==undefined)q.roof=f.roof;if(plan!==undefined)q.plan=plan;return q}
 let find=(s,d)=>{let [x,z]=spot(s,d);return rows.findIndex(b=>!b.draw&&!b.front?.foot&&b[5]!=='roof'&&inside(x,z,b[2]))}
 for(let [s,d] of gone){let [x,z]=spot(s,d),i=rows.findIndex(b=>!b.front&&inside(x,z,b[2]));if(i>=0)rows.splice(i,1)}
 for(let [s,d,front] of list){
  let i=find(s,d),b=rows[i]
  if(front.fresh){if(!mine(...spot(s,d)))continue;b=[1,500,[],'',999,'yes'];i=rows.length}else if(i<0)continue
  let p=(front.outline?front.outline.map(q=>q[1]>1e3?q:spot(...q)):b[2]).slice();if(p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop();if(!front.outline)p=front.set||front.ends?setBack(straight(p),front.set,front.ends):straight(p)
  if(front.outline&&b[2].length&&turn(p)*turn(b[2])<0)p.reverse()
  let out=[]
  for(let [s0,s1,f] of front.cut||[[-1e5,1e5,front]]){let q=p;if(s0>-1e5)q=slice(q,s0,1);if(s1<1e5)q=slice(q,s1,-1);if(q.length>2&&size(q)>12){let {set,...own}=f;out.push(wear(b,q,own))}}
  rows.splice(i,1,...out)
  for(let [q,n,f] of front.over||[]){ // a block that stands back above the shops
   q=q.map(v=>v[1]>1e3?v:spot(...v));if(turn(q)*turn(p)<0)q.reverse()
   let t=wear(b,q,f,n,pavement(p)),mx=q.reduce((a,v)=>a+v[0],0)/q.length,mz=q.reduce((a,v)=>a+v[1],0)/q.length;t[3]='';t.podium=out.find(o=>inside(mx,mz,o[2]));rows.push(t)}}}

// Between the shops the ground is paved, where the map knows nothing and lets grass grow: s from, s to, d from, d to
function pave(ground,list){
 let grass=ground[8],stone=ground[1];if(!grass?.[1].length||!stone)return
 let quads=list.flatMap(([s0,s1,d0,d1])=>{let out=[];for(let s=s0;s<s1;s+=80){let e=min(s+80,s1);out.push([spot(s,d0),spot(e,d0),spot(e,d1),spot(s,d1)].map(q=>[q[0]*10,q[1]*10]))}return out})
 let [V,I]=grass,tris=[];for(let i=0;i<I.length;i+=3)tris.push([0,1,2].map(k=>[V[2*I[i+k]],V[2*I[i+k]+1]]))
 let add=([v,ix],p)=>{let n=v.length/2;for(let q of p)v.push(round(q[0]*100)/100,round(q[1]*100)/100);for(let i=2;i<p.length;i++)ix.push(n,n+i-1,n+i)},left=[[],[]]
 for(let q of quads){let xs=q.map(v=>v[0]),zs=q.map(v=>v[1]),box=[min(...xs),max(...xs),min(...zs),max(...zs)];if(turn(q)<0)q.reverse()
  tris=tris.flatMap(t=>{if(t.every(v=>v[0]<box[0])||t.every(v=>v[0]>box[1])||t.every(v=>v[1]<box[2])||t.every(v=>v[1]>box[3]))return [t]
   let rest=[],p=t;for(let i=0;i<4&&p.length>2;i++){let [a,b]=q[i],[u,v]=q[(i+1)%4],side=p.map(([x,z])=>(u-a)*(z-b)-(v-b)*(x-a)),into=[],out=[]
    p.forEach((o,k)=>{let n=(k+1)%p.length,f=side[k],g=side[n];(f>=0?into:out).push(o);if(f*g<0){let m=f/(f-g),w=[o[0]+(p[n][0]-o[0])*m,o[1]+(p[n][1]-o[1])*m];into.push(w);out.push(w)}})
    if(out.length>2)rest.push(out);p=into}
   if(p.length>2){add(stone,p);return rest}return [t]})}
 for(let p of tris)add(left,p);ground[8]=left}

// ---------------------------------------------------------------- small things on the pavement, each at a place s, d
const box=(x,z,y,h,w,d,nx,nz,c,type=13)=>block(store('trim',x,z),x,z,y,h,w,d,nx,nz,seen(c),type,.3)
// place(s,d,fn): fn(x,z,g,X) where g is the ground and X(a,b) a point a metres along the road and b away from it
const placed=(s,d,r,fn)=>{let [x,z]=spot(s,d),[ux,uz]=way(s);return [x,z,r,()=>fn({x,z,g:gnd(x,z),ux,uz,at:(a,b)=>[x+a*ux-b*uz,z+a*uz+b*ux]})]}
const things={
 bollard:(s,d,c=0xe9e7e0,h=1,r=.1)=>placed(s,d,1,({x,z,g})=>{level(g);turned('trim',x,z,[[r,-.1],[r,h-.12],[r*.7,h-.03],[.01,h]],8,seen(c).getHex());solidAt(x,z,r+.03)}),
 post:(s,d,h,c=0x9aa0a4,r=.05)=>placed(s,d,1,({x,z,g})=>{level(g);turned('trim',x,z,[[r,-.1],[r,h],[.01,h+.02]],6,seen(c).getHex());solidAt(x,z,r)}),
 // a round road sign on a pole, seen by those who come along the road the way `to` says: 'nostop' or 'noright'
 sign:(s,d,to=1,kind='nostop',h=2.75)=>placed(s,d,1,({x,z,g,ux,uz})=>{level(g);turned('trim',x,z,[[.035,-.1],[.035,h+.3],[.01,h+.31]],6,seen(0x9aa0a4).getHex());solidAt(x,z,.05);let n=[-ux*to,-uz*to],t=[n[1],-n[0]],disc=(q,o,c,side=1,m=14)=>piece(Array.from({length:m},(_,i)=>{let a=i*2*PI/m;return [x+t[0]*q*cos(a)+n[0]*o,g+h+q*sin(a),z+t[1]*q*cos(a)+n[1]*o]}),[n[0]*side,0,n[1]*side],seen(c),13)
  disc(.32,.045,0xc4252c);disc(.25,.052,0xf2f2ee);disc(.32,.038,0x8a8f93,-1);let bar=(a,l,w,o,c)=>{let u=cos(a),v=sin(a);piece([[-l,-w],[l,-w],[l,w],[-l,w]].map(([p,q])=>{let e=p*u-q*v,y=p*v+q*u;return [x+t[0]*e+n[0]*o,g+h+y,z+t[1]*e+n[1]*o]}),[n[0],0,n[1]],seen(c),13)}
  let ink=scribe();if(kind==='nostop')write(ink,'S',[x+n[0]*.058,g+h,z+n[1]*.058],[t[0],0,t[1]],[0,1,0],[n[0],0,n[1]],.24,.34,BLACK_);else{bar(PI/2,.1,.03,.056,BLACK_);bar(0,.1,.03,.056,BLACK_)}bar(-PI/4,.27,.028,.064,0xc4252c);hang(ink)}),
 bin:(s,d,c=0x2f7a4d)=>placed(s,d,1,({x,z,g,ux,uz})=>{level(g);turned('trim',x,z,[[.24,0],[.29,.85],[.31,.86],[.31,.95],[.16,1.08],[.01,1.09]],10,seen(c).getHex());solidAt(x,z,.3)}),
 pot:(s,d,c=0xecebe6)=>placed(s,d,1,({x,z,g})=>{level(g);turned('trim',x,z,[[.3,-.05],[.46,1.12],[.5,1.13],[.5,1.2],[.42,1.2],[.4,1.12],[.01,1.12]],12,seen(c).getHex());for(let i=0;i<9;i++){let t=i*2.4+x,r=.12+i%3*.12;piece([[x+r*cos(t)-.05*sin(t),g+1.1,z+r*sin(t)+.05*cos(t)],[x+r*cos(t)+.05*sin(t),g+1.1,z+r*sin(t)-.05*cos(t)],[x+(r+.34)*cos(t),g+1.78-i%3*.16,z+(r+.34)*sin(t)]],[cos(t)*.5,-.8,sin(t)*.5],seen(0x5d7a52),13);piece([[x+r*cos(t)-.05*sin(t),g+1.1,z+r*sin(t)+.05*cos(t)],[x+r*cos(t)+.05*sin(t),g+1.1,z+r*sin(t)-.05*cos(t)],[x+(r+.34)*cos(t),g+1.78-i%3*.16,z+(r+.34)*sin(t)]],[-cos(t)*.5,.8,-sin(t)*.5],seen(0x6d8a5e),13)}solidAt(x,z,.55)}),
 // steel palings from corner to corner, in short pieces that follow the ground. corners as [s,d] or in game metres
 palisade:(corners,c=0xb4b9ba,h=1.9)=>corners.slice(1).flatMap((b,i)=>{let [p,q]=[corners[i],b].map(v=>v[1]>2e3?v:spot(...v)),l=hypot(q[0]-p[0],q[1]-p[1]),n=ceil(l/2.8);return Array.from({length:n},(_,j)=>{let [A,B]=[j/n,(j+1)/n].map(t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]),x=(A[0]+B[0])/2,z=(A[1]+B[1])/2;return [x,z,2,()=>{
  let L=l/n,ux=(q[0]-p[0])/l,uz=(q[1]-p[1])/l,nx=-uz,nz=ux,ga=gnd(...A),gb=gnd(...B),t=store('trim',x,z),C=seen(c),P=(k,y,o)=>[A[0]+ux*k+nx*o,ga+(gb-ga)*k/L+y,A[1]+uz*k+nz*o],both=(p,o)=>{for(let v of [-1,1])piece(p.map(([k,y])=>P(k,y,o+v*.012)),[nx*v,0,nz*v],C,13)}
  for(let y of [.4,h-.45])both([[0,y],[L,y],[L,y+.06],[0,y+.06]],0);for(let m=round(L/.2),e=0;e<m;e++){let k=(e+.5)*L/m;both([[k-.035,.05],[k+.035,.05],[k+.035,h-.12],[k,h],[k-.035,h-.12]],.03)}
  block(t,...A,ga-.1,h+.05,.09,.09,nx,nz,C,13,.3);if(j===n-1)block(t,...B,gb-.1,h+.05,.09,.09,nx,nz,C,13,.3)
  furniture.push([...A,...B,.08,false])}]})}),
 // a low wall from corner to corner that follows the ground, with a coping, and with a pillar at every corner if asked
 wall:(corners,h=1,c=0xeceae4,{thick=.22,pillars=false}={})=>corners.slice(1).flatMap((b,i)=>{let [p,q]=[corners[i],b].map(v=>v[1]>2e3?v:spot(...v)),l=hypot(q[0]-p[0],q[1]-p[1]),n=ceil(l/2.6);return Array.from({length:n},(_,j)=>{let [A,B]=[j/n,(j+1)/n].map(t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]),x=(A[0]+B[0])/2,z=(A[1]+B[1])/2;return [x,z,2,()=>{
  let ux=(q[0]-p[0])/l,uz=(q[1]-p[1])/l,nx=-uz,nz=ux,ga=gnd(...A),gb=gnd(...B),C=seen(c),P=(e,o,y)=>{let [X,Z]=e?B:A;return [X+nx*o,(e?gb:ga)+y,Z+nz*o]},box_=(o,y0,y1)=>{for(let v of [-1,1])piece([P(0,o*v,y0),P(1,o*v,y0),P(1,o*v,y1),P(0,o*v,y1)],[nx*v,0,nz*v],C,8);piece([P(0,-o,y1),P(1,-o,y1),P(1,o,y1),P(0,o,y1)],[0,1,0],C,13);for(let [e,v] of [[0,-1],[1,1]])if(j===(e?n-1:0))piece([P(e,-o,y0),P(e,o,y0),P(e,o,y1),P(e,-o,y1)],[ux*v,0,uz*v],C,8)}
  box_(thick/2,-.4,h);box_(thick/2+.04,h,h+.07)
  if(pillars)for(let [e,on] of [[A,!j],[B,j===n-1&&i===corners.length-2]])if(on){let t=store('trim',x,z),g=gnd(...e);block(t,...e,g-.3,h+.65,.42,.42,nx,nz,C,8,.3);block(t,...e,g+h+.35,.1,.52,.52,nx,nz,C,13,.3)}
  furniture.push([...A,...B,thick/2,false])}]})}),
 // the steel hoops round a young street tree
 guard:(s,d,c=0x8b9298)=>placed(s,d,1,({x,z,g})=>{for(let i=0;i<6;i++){let t=i*PI/3;block(store('trim',x,z),x+.36*cos(t),z+.36*sin(t),g-.05,1.1,.035,.035,1,0,seen(c),13,.3)}let {level,turned}=CITY.mason;level(g);for(let y of [.5,.98])turned('trim',x,z,[[.35,y],[.385,y],[.385,y+.04],[.35,y+.04]],10,seen(c).getHex());solidAt(x,z,.4)}),
 // a trader's stall: goods on a table under an umbrella, a pointed tent or a sheet on poles
 stall:(s,d,kind='tent',c=0xb8332e,w=2.4,deep=1.7)=>placed(s,d,3,({x,z,g,ux,uz,at})=>{
  let nx=-uz,nz=ux,H=2.15,C=seen(c),pole=(a,b,h)=>{let [X,Z]=at(a,b);box(X,Z,gnd(X,Z)-.05,h+.05+g-gnd(X,Z),.05,.05,nx,nz,0xc9ccce)}
  let Q=(a,b,y)=>{let [X,Z]=at(a,b);return [X,g+y,Z]}
  if(kind==='umbrella'){level(g);turned('trim',x,z,[[.03,0],[.03,2.3]],6,0xd9dadb);for(let i=0;i<8;i++){let t=i*PI/4,u=t+PI/4,r=w/2,p=[Q(r*cos(t),r*sin(t),1.95),Q(r*cos(u),r*sin(u),1.95),Q(0,0,2.55)],n=[cos(t+.39)*ux-sin(t+.39)*uz,1.8,cos(t+.39)*uz+sin(t+.39)*ux];piece(p,n,i%2&&c!==0x2c5d3c?seen(0xe9e6de):C,13);piece(p,n.map(v=>-v),C,13)}}
  else{let W=w/2,D=deep/2;for(let a of [-1,1])for(let b of [-1,1])pole(a*(W-.04),b*(D-.04),H)
   if(kind==='tent')for(let [a,b] of [[0,1],[0,-1],[1,0],[-1,0]]){let p=a?[Q(a*W,-D,H),Q(a*W,D,H),Q(0,0,H+.75)]:[Q(-W,b*D,H),Q(W,b*D,H),Q(0,0,H+.75)],n=[ux*a-uz*b,1.6,uz*a+ux*b];piece(p,n,C,13);piece(p,n.map(v=>-v),C,13);let q=[p[0],p[1],[p[1][0],p[1][1]-.28,p[1][2]],[p[0][0],p[0][1]-.28,p[0][2]]],o=[ux*a-uz*b,0,uz*a+ux*b];piece(q,o,C,13);piece(q,o.map(v=>-v),C,13)}
   else{let p=[Q(-W,-D,H+.12),Q(W,-D,H+.12),Q(W,D,H-.1),Q(-W,D,H-.1)];piece(p,[0,1,0],C,18);piece(p,[0,-1,0],C,13);let q=[Q(-W,D,.1),Q(W,D,.1),Q(W,D,H-.1),Q(-W,D,H-.1)];for(let v of [1,-1])piece(q,[nx*v,0,nz*v],C,13)}}
  let [X,Z]=at(0,.1);box(X,Z,g,.72,w-.5,deep*.5,nx,nz,0x5b4a3c);let mix=[0xc8412f,0xe0a436,0x4d7d3b,0x3a5f9e,0xd9d3c6,0x7a4a8a,0xe07c2e,0x26282b];for(let i=0;i<8;i++){let [X,Z]=at((i%4/4-.375)*(w-.5),.1+(i>3?.2:-.2)*deep*.6);box(X,Z,g+.72,.12+hash(X,Z)*.22,(w-.6)/4-.04,deep*.2,nx,nz,mix[(i*3+round(abs(s)))%8])}
  let [a,b]=[at(-w/2+.2,.1),at(w/2-.2,.1)];furniture.push([...a,...b,.45,false])})}

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
function build({areas,rows,gone=[],paved=[],plain=[],pieces=[],trees=[],lines=[],lamps,cars=[],keep=()=>false,colours={}}){
 CITY.local=CITY.local||[]
 let ss=rows.map(r=>spot(r[0],r[1])).concat(paved.flatMap(([a,b])=>[spot(a),spot(b)])),box=[min(...ss.map(q=>q[0]))-150,max(...ss.map(q=>q[0]))+150,min(...ss.map(q=>q[1]))-150,max(...ss.map(q=>q[1]))+150],mark=Symbol()
 CITY.local.push((area,i,j,data)=>{
  if(!areas.includes(area)||data[mark]||(i+1)*500<box[0]||i*500>box[1]||(j+1)*500<box[2]||j*500>box[3])return
  data[mark]=true;grow()
  let mine=(x,z)=>Math.floor(x/500)===i&&Math.floor(z/500)===j
  dress(data.B,rows,gone,(x,z)=>areas[0]===area&&mine(x,z))
  pave(data.ground,paved)
  // the walls and trees that the map makes up for gardens give way
  let bare=(x,z)=>{let [s,d]=along(x,z);return plain.some(([s0,s1,d0,d1])=>s>s0&&s<s1&&d>d0&&d<d1)}
  if(data.walls)data.walls=data.walls.filter(w=>!bare(w[0],w[1]))
  if(data.trees)data.trees=data.trees.filter(([x,z])=>!bare(x,z)||keep(...along(x,z)))
  // painted lines along the kerb: s from, s to, d, and its colour as in PAINTS of city/city.js
  for(let [s0,s1,d,c] of lines)for(let n=ceil((s1-s0)/9),i=0;i<n;i++){let a=spot(s0+(s1-s0)*i/n,d),b=spot(s0+(s1-s0)*(i+1)/n,d),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;if(mine(x,z))(data.marks??=[]).push([x,z,Math.atan2(b[0]-a[0],b[1]-a[1]),hypot(b[0]-a[0],b[1]-a[1])+.02,.11,c])}
  for(let [x,z,r,fn] of pieces)if(mine(x,z))(data.local??=[]).push([x,z,r,fn])
  // street lamps where they really stand, in place of the rule's
  if(lamps){let q=lamps.map(l=>l[0]),from=min(...q)-20,to=max(...q)+20
   data.lamps=(data.lamps||[]).filter(([x,z])=>{let [s,d]=along(x,z);return s<from||s>to||abs(d)>12})
   for(let [s,d] of lamps){let [x,z]=spot(s,d),[X,Z]=spot(s,0);if(mine(x,z))data.lamps.push([x,z,Math.atan2(X-x,Z-z)])}}
  // parked cars: [s, d, heading: 1 the way s grows, -1 against it]
  for(let [s,d,to=1,kind] of cars){let [x,z]=spot(s,d).map(v=>+v.toFixed(1)),[ux,uz]=way(s);if(!mine(x,z))continue;(data.cars??=[]).push([x,z,Math.atan2(ux*to,uz*to)]);if(kind==='taxi')CITY.taxis?.stops.set(x.toFixed(1)+' '+z.toFixed(1),1)}
  for(let [s,d,h,w,kind=PLANE] of trees){let [x,z]=spot(s,d).map(v=>round(v*10)/10);if(mine(x,z))(data.trees??=[]).push([x,z,kind,h,w])}})
 let all=rows.flatMap(([,,f])=>[f,...(f.cut||[]).map(q=>q[2]),...(f.over||[]).map(q=>q[2])]).flatMap(f=>f.shops||[])
 CITY.shopNames=[...new Set([...(CITY.shopNames||[]),...all])];Object.assign(CITY.signColours??={},colours)}
return {spot,along,way,kit,things,placed,build,box,YOUNG,DENSE,PLANE}}
}
