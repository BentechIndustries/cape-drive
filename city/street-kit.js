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
//
// The long rest of a street is told in fewer words. `fronts` of build() holds [s from, s to, d of the front wall, front]: the
// building on the map there gets that front wall, and one that several fronts share is cut up between them. Such a front may
// have, besides all of the above,
//   deep      a plain box that deep, where the map has no building or one of another shape
//   rear      the corners behind the front wall as [s,d], from the end at s1 round to the one at s0, where the map has them wrong
//   corner    [at s0, at s1]: metres cut off that corner, below zero when it is round
//   wrap      'n', 's' or 'ns': bands and canopy go on round the corner, along the wall to the north or the south
//   bands     [y, h, out, colour, type]: strips along the whole front
//   canopy    [y, out, colour, {h, posts: [gap, r, colour, options], from, to, fall}] over the pavement; `fall` makes it slope
//   gables    [kind, s, half its width, height, colour, trim, y]: 'curl', 'round', 'point', 'step' or 'flat', on the wall top
//   panes     [places, y, w, h, options]: single windows
//   strips    [s0, s1, y, h, colour, options]: long windows, or a whole wall of glass
//   piers     [gap, w, out, colour, options]
//   signs     [text, s, y, h, w, colour, back, out]
//   posters   [[s, …], y, w, h, colour, accent, kind], pictures and offers in the windows: see poster() below
// where a height below zero is counted from the top of the wall, and even(a,b,n) gives n places spread between a and b.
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

// The tall lamp of the main roads: its arm swings up and out over the lanes in a curve
CITY.bowLamp=(x,z,r,h=10.2,reach=2.5)=>toppling('lamp',x,z,()=>{
 let dx=sin(r),dz=cos(r),low=h-2.7,c=0xb0b7b9,E=1.1,at=t=>[x+dx*reach*(1-cos(t*E))/(1-cos(E)),low+2.7*sin(t*E)/sin(E),z+dz*reach*(1-cos(t*E))/(1-cos(E))]
 if(![.4,1].every(t=>{let [X,,Z]=at(t);return fitsUnder(X,Z,h+.3)}))return
 pole(c,x,low/2,z,.11,low,.11);pole(0x8d9598,x,.6,z,.16,1.2,.16);for(let i=0;i<4;i++)beam(c,...at(i/4),...at((i+1)/4),.06)
 let [a,b,d]=at(1),[e,f,g]=at(1.24);beam(0x5d676b,a,b+.04,d,e,f+.04,g,.13);beam(0xebe4cc,a,b-.05,d,e,f-.05,g,.09);lights9.push([e,g,h,{x,z,dx,dz,k:reach/2,mast:true}])})

const shared=CITY.streetKit // what city/claremont-main.js and city/vineyard-road.js lend to other streets under the same name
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
 let round9=[],mitre=[-1,1].map(q=>{let X=x+q*l/2*tx,Z=z+q*l/2*tz,i=ring?ring.findIndex(p=>hypot(p[0]-X,p[1]-Z)<.35):-1;if(i<0)return 0;let n=ring.length,[a,b]=[ring[(i+1)%n],ring[(i+n-1)%n]].map(p=>[p[0]-X,p[1]-Z,hypot(p[0]-X,p[1]-Z)||1]),far=(a[0]*tx+a[1]*tz)/a[2]*-q>(b[0]*tx+b[1]*tz)/b[2]*-q?b:a,u=(far[0]*tx+far[1]*tz)/far[2]*q,v=-(far[0]*nx+far[1]*nz)/far[2];round9.push([q,X,Z,far,u,v]);return u>-.2?v/(1+u):9})
 let a=s=>{if(!road)return abs(s)<500?s:1e6;if(from>=500&&abs(s)<500)return 1e6;let [X,Z]=spot(s,off);return (X-x)*tx+(Z-z)*tz}
 let run=(s0,s1)=>{if(s1-s0>=2e4)return [0,l];let p=a(s0),q=a(s1);if(abs(p)>1e5||abs(q)>1e5)return null;if(p>q)[p,q]=[q,p];p=max(p,-l/2);q=min(q,l/2);return q-p>.15?[(p+q)/2,q-p]:null}
 // Nothing reaches further than the pavement does: what would hang over the road, or stand in it, moves back to just inside the kerb
 let room=(x,z,tx,tz,nx,nz,l)=>{let kerb=1e9;for(let i=0;i<=8;i++){let k=(i/8-.5)*(l-.4);for(let d=.2;d<min(kerb,6);d+=.1)if(roadAt(x+k*tx+nx*d,z+k*tz+nz*d)[0]<.05){kerb=d;break}}return max(.5,kerb-.3)}
 let edge=room(x,z,tx,tz,nx,nz,l),kerb=edge+.3,
  // how far past the end i of this wall something `o` deep has to reach to meet the one round the corner, which may have less pavement
  past=(i,o,out)=>{let e=round9.find(e=>e[0]===(i?1:-1));if(!e)return mitre[i]*o;let [q,X,Z,far,u,v]=e;if(v<.05)return mitre[i]*o;e[6]??=room(X+far[0]/2,Z+far[1]/2,far[0]/far[2],far[1]/far[2],u*nx+v*q*tx,u*nz+v*q*tz,far[2]);return (min(out,e[6])-o*u)/v},within=(a,b)=>b<=edge||b<.6?[a,b]:a>.6?[max(.02,edge-b+a),edge]:[a,edge]
 let made=[[-l/2,l/2,-1e9,1e9,.09,-.01]],shift=abs(round(x*7+z*3))%3*.006,gabled=[],near=(p,q)=>abs(p-q)<.005,later=[],ink=scribe()
 // Two pieces that cross never end in quite the same plane, or they would flicker there: the later one is made a few millimetres larger until it doesn't
 let part=(k,out,y,h,w,deep,c,type=13)=>{let j=shift,q,to;[out,to]=within(out,out+deep);deep=to-out
  do{q=[k-w/2+j,k+w/2-j,y-j,y+h+j,out+deep+j];j+=.006}while(j<.09&&made.some(p=>p[0]<q[1]+.01&&q[0]<p[1]+.01&&p[2]<q[3]+.01&&q[2]<p[3]+.01&&q.some((v,i)=>near(v,p[i]))))
  let [a,b,lo,hi,front]=q,over=made.filter(p=>p[0]<b&&a<p[1]&&p[2]<hi&&lo<p[3]).map(p=>p[5])
  out=[0,1,-1,2,-2,3,-3,4,-4,5,6,7,8,9].map(i=>out+i*.0055).find(v=>v<front-.008&&!over.some(p=>near(p,v)))??out;made.push([...q,out])
  let X=x+(a+b)/2*tx+nx*(out+front)/2,Z=z+(a+b)/2*tz+nz*(out+front)/2
  if(type==='brick')bricks(X,Z,y0+lo,hi-lo,b-a,front-out,nx,nz,seen(c));else block(trim,X,Z,y0+lo,hi-lo,b-a,front-out,nx,nz,seen(c),type,.3)
  return front}
 // how far round each end of this wall a band goes: 1.1 round a square corner, .8 only where the wall bends. wrap: 'n', 's' or 'ns', the ends of the front it goes round
 let ends=wrap=>[-1,1].map(q=>{if(road)return wrap.includes((a(here+1)>0)===(q>0)?'s':'n')?1.1:.8;let far=q=>abs(along(x+q*l/2*tx,z+q*l/2*tz)[1]);return far(q)<far(-q)?1.1:.8})
 // near: which end of this wall is nearer the road, 1 or -1, for the walls that do not face it
 let k={l,m,e,a,y0,part,V,ends,near:abs(along(x+tx,z+tz)[1])<abs(along(x-tx,z-tz)[1])?1:-1,top:m.top-y0,first:m.ground-y0,road,edge,s:here,south:!road&&nx*ux+nz*uz>0,north:!road&&nx*ux+nz*uz<0,on:s=>abs(a(s))<l/2-.2,
  // the place to give for a point that many metres from the middle of this wall, whichever way it faces
  at:q=>road?here+q/(tx*ux+tz*uz||1):q,
  // a flat piece on the wall between two places, from height y, h high, standing out as far as `out`; `from`: only its outer part, from that distance on
  slab(s0,s1,y,h,out,c,type,from=.02){let r=run(s0,s1);if(r)part(r[0],from,y,h,r[1],from>.02?out-from:out,c,type)},
  all(y,h,out,c,type,from=.02){part(0,from,y,h,l-.02,from>.02?out-from:out,c,type)},
  // a band along the whole wall that meets the band of the next wall at the corner: a canopy, a fascia, a moulding. `sharp`: 1.1 to take it round a square corner too; `from`: where it begins, for one that stands away from the wall
  band(y,h,out,c,type=13,sharp=.8,from=.02){let C=seen(c),o=min(out,edge),i_=min(from,o-.05),M=mitre.map((v,i)=>v>(sharp[i]??sharp)?0:v),far=M.map((v,i)=>v?past(i,o,out):0),A=(y,b)=>V(-l/2-(b===o?far[0]:b*M[0]),y,b),B=(y,b)=>V(l/2+(b===o?far[1]:b*M[1]),y,b),t=y+h
   piece([A(y,o),B(y,o),B(t,o),A(t,o)],N,C,type==='brick'?8:type,type==='brick');piece([A(t,o),B(t,o),B(t,i_),A(t,i_)],[0,1,0],C,13);piece([A(y,o),B(y,o),B(y,i_),A(y,i_)],[0,-1,0],C,13)
   if(from>.1)piece([A(y,i_),B(y,i_),B(t,i_),A(t,i_)],[-nx,0,-nz],C,13) // it stands free, and has a back
   for(let [q,E,i] of [[-1,A,0],[1,B,1]])if(!M[i])piece([E(y,o),E(t,o),E(t,i_),E(y,i_)],[tx*q,0,tz*q],C,13)
   made.push([-l/2-far[0],l/2+far[1],y,t,o,i_])},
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
  // words on the wall, h high and w wide in all; back: a board of that colour behind them, as deep as the wall is far or only as far back as `from`; upright: one letter below the other. s: a place along the road, or on a wall that does not face it, metres from its middle
  words(text,s,y,h,w,c,{upright=false,back,out=.14,face=0,pad=.5,from=.02}={}){let q=a(s);if(abs(q)>l/2-.3)return;if(back!==undefined)out=part(q,from,y-h*.75,h*1.5,w+pad,out-.03-from,back)+.02;else out=min(out,edge+.12)
   if(upright)[...text].forEach((c_,i)=>write(ink,c_,V(q,y-i*h*1.05,out),[tx,0,tz],[0,1,0],N,w,h,c,face));else write(ink,text,V(q,y,out),[tx,0,tz],[0,1,0],N,w,h,c,face)},
  // rough blocks of stone round the foot of a wall, of several tones
  stone(y,h,out,tones=[0xa88a63,0x977853,0xb59a74,0x8a6f4e]){part(0,.02,y,h,l+.04,out,tones[0]);let n=ceil(l/.95),rows=round(h/.42);for(let j=0;j<rows;j++)for(let i=0;i<n;i++){let t=hash(x+i*1.7,z+j*3.1),w=l/n,q=(i+.5+(j%2-.5)*.4)/n*l-l/2,b=min(w*.94,2*(l/2-abs(q)));if(b>.2){let o=out+.035,p=[V(q-b/2,y+j*h/rows+.02,o),V(q+b/2,y+j*h/rows+.02,o),V(q+b/2,y+(j+1)*h/rows-.02,o),V(q-b/2,y+(j+1)*h/rows-.02,o)];piece(p,N,seen(tones[1+floor(t*3)%3]),18)}}},
  // a tall sign that stands out from the wall and is read from both sides, its letters climbing up it
  flag(text,s,y,h,w,c,back,{out=.12,size=w*.6,share=.86,face=0,thick=.2,level=false}={}){let q=a(s);if(abs(q)>l/2-.05)return;w=min(w,edge-out);if(w<.3)return;part(q,out,y,h,thick,w,back);part(q,.02,y+h*.2,.08,.06,out+.02,0x6b7075);part(q,.02,y+h*.8,.08,.06,out+.02,0x6b7075)
   for(let o of [-1,1]){let at=V(q+o*(thick/2+.03),y+h/2,out+w/2);if(level)write(ink,text,at,[-nx*o,0,-nz*o],[0,1,0],[tx*o,0,tz*o],w*share,size,c,face);else write(ink,text,at,[0,1,0],[nx*o,0,nz*o],[tx*o,0,tz*o],h*share,size,c,face)}},
  // an open railing, `out` from the wall
  rail(s0,s1,y,h,out,c){let r=run(s0,s1);if(!r)return;let [X,,Z]=V(r[0],0,min(out,edge));panel(store('rail',X,Z),X,Z,y0+y,y0+y+h,r[1],nx,nz,seen(c),NOWIN,[17,.3,0,0],h)},
  // A balcony of any plan: its edge as [s, metres out] from the wall round to the wall again. c and `high`: its front, 'brick' as a type too;
  // rail: [colour, height] of a railing on that front, or in place of it when `high` is 0; cap: a coping; slab: [thickness, colour] of its floor
  balcony(line,y,{c=0xe9e7e0,high=.95,thick=.12,cap,rail,slab=[.2,0xe9e7e0],type=8}={}){
   let P=line.map(([s,o])=>[a(s),min(o,road?edge:9)]);if(P.some(([q])=>abs(q)>l/2+1.3))return;if(P[0][0]>P.at(-1)[0])P.reverse()
   let C=seen(c),F=seen(slab[1]),low=y-slab[0],brick=type==='brick',up=y+high,tri=T.ShapeUtils.triangulateShape((turn(P)<0?[...P].reverse():P).map(v=>new T.Vector2(...v)),[]),Q=turn(P)<0?[...P].reverse():P
   for(let t of tri)for(let [v,n] of [[y,1],[low,-1]])piece(t.map(i=>V(Q[i][0],v,Q[i][1])),[0,n,0],F,13)
   P.slice(1).forEach((q,i)=>{let p=P[i],L=hypot(q[0]-p[0],q[1]-p[1]);if(L<.05)return;let u=(q[0]-p[0])/L,v=(q[1]-p[1])/L,N3=[-v*tx+u*nx,0,-v*tz+u*nz],at=(e,h,o)=>V(e[0]-v*o,h,e[1]+u*o),wall_=(h0,h1,o,k,c_,ty,b)=>piece([at(p,h0,o),at(q,h0,o),at(q,h1,o),at(p,h1,o)],N3.map(n=>n*k),c_,ty,b)
    wall_(low,y,0,1,F,13);if(high){wall_(y,up,.012,1,C,brick?8:type,brick);wall_(y,up,-thick,-1,C,brick?8:type,brick);let [e,o]=cap===undefined?[C,0]:[seen(cap),.03];piece([at(p,up+o,.012+o),at(q,up+o,.012+o),at(q,up+o,-thick-o),at(p,up+o,-thick-o)],[0,1,0],e,13);if(o)for(let [k,b] of [[1,.012+o],[-1,-thick-o]])wall_(up-.05,up+o,b,k,e,13)}
    if(rail&&L>.25){let [X,,Z]=V((p[0]+q[0])/2+v*.05,0,(p[1]+q[1])/2-u*.05);panel(store('rail',X,Z),X,Z,y0+up,y0+up+rail[1],L,N3[0],N3[2],seen(rail[0]),NOWIN,[17,.3,0,0],rail[1])}})
   made.push([P[0][0],P.at(-1)[0],low,up,max(...P.map(q=>q[1])),.02])},
  // a strip along a line on the wall, corner by corner as s and height: the coping of a gable
  line(p,w,c,out=.12,thick=.3){for(let i=1;i<p.length;i++){let [a0,b0]=p[i-1],[a1,b1]=p[i],n=hypot(a1-a0,b1-b0),u=(a1-a0)/n*w*.35,v=(b1-b0)/n*w*.35,p_=-(b1-b0)/n*w/2,q_=(a1-a0)/n*w/2;k.shape([[a0-u-p_,b0-v-q_],[a1+u-p_,b1+v-q_],[a1+u+p_,b1+v+q_],[a0-u+p_,b0-v+q_]],c,out+i%2*.012,13,thick)}},
  // a gable on top of the wall with its coping: the right half of its outline, as shares of half its width and of its height
  gable(kind,s,y,half,rise,wall,trim=0xecebe6,{w=.2,out=.06}={}){let arc=Array.from({length:8},(_,i)=>[cos(PI*i/16),sin(PI*i/16)]),R={curl:[[1,0],[.8,.1],[.64,.4],[.56,.6],[.36,.66],[.3,.84],[.16,.96],[0,1]],round:[...arc,[0,1]],point:[[1,0],[0,1]],step:[[1,0],[1,.35],[.62,.35],[.62,.7],[.28,.7],[.28,1],[0,1]],flat:[[1,0],[1,1],[0,1]]}[kind].map(([a,b])=>[a*half,b*rise])
   if(!k.on(s))return;let p=[...R.map(([a,h])=>[s-a,y+h]),...R.slice(0,-1).reverse().map(([a,h])=>[s+a,y+h])];if(kind==='point')gabled.push([s,y,half,rise,within(out,out)[0]]);k.shape([[s-half,y-.06],...p,[s+half,y-.06]],wall,out,8,.35);k.line(p,w,trim,out+.05,.42)},
  // A veranda of two storeys over the pavement, along the whole wall and round its corners: its floor at y with a parapet or a
  // railing on it, columns below, posts above, and a roof at `top`. rail: [colour, height, 'solid' | 'bars' | 'panels']
  veranda({y=3.45,top=6.6,out=2.8,gap=4.6,thick=.25,c=0xe9e7e0,rail=[c,1.3,'solid'],post=[.16,c,{}],upper=[.2,c],roof=[c,.25,0],wrap=''}){
   let [rc,rh,kind]=rail,o=min(out,edge),round_=k.ends(wrap);k.band(y,thick,o,c,13,round_)
   if(kind==='solid'||kind==='panels')k.band(y+thick,rh,o-.02,rc,13,round_,o-.2);else k.rail(-1e5,1e5,y+thick,rh,o-.1,rc)
   if(kind==='panels')for(let n=max(1,round(l/gap)),i=0;i<n;i++){let q=((i+.5)/n-.5)*l;part(q,o-.05,y+thick+.25,rh-.4,1.5,.06,0x55524c);for(let j=-2;j<3;j++)part(q+j*.3,o-.03,y+thick+.25,rh-.4,.13,.08,rc)}
   k.columns(-1e5,1e5,gap,o-post[0]-.12,y+.05,post[0],post[1],post[2]||{});k.posts(-1e5,1e5,gap,y+thick+(kind==='bars'?0:rh),top-y-thick-(kind==='bars'?0:rh),upper[0],o-.1,upper[1],13,o-.1-upper[0])
   if(roof[2])k.awning(-1e5,1e5,top+roof[2]+.3,roof[2],o+.15,roof[0],12,roof[1]);else k.band(top,roof[1],o+.1,roof[0],13,round_)},
  // A pitched roof that runs back from a gable on this wall: half its width, the height of its eaves, its rise, and how far back.
  // Draw the pointed gable first: the roof then comes forward to it and its boards cover the coping, or there would be two pairs of them
  saddle(s,half,y,rise,back,c,{type=11,over=.35,trim=0xecebe6}={}){if(!k.on(s))return;let q=a(s),C=seen(c),l_=hypot(half,rise),n=[rise/l_,half/l_],e=over/half,B=(d,h,o)=>V(q+d,h,o),g=gabled.find(g=>abs(g[0]-s)<.1&&abs(g[1]-y)<.2&&abs(g[2]-half)<.2&&abs(g[3]-rise)<.2),f=g?g[4]+.09:.3,up=g?.12*l_/half:0
   for(let o of [-1,1]){let n3=[tx*n[0]*o,n[1],tz*n[0]*o],low=y-rise*e,p=[B(o*(half+over),low+up,f),B(0,y+rise+up,f),B(0,y+rise+up,-back),B(o*(half+over),low+up,-back)]
    piece(p,n3,C,type);piece(p.map(v=>[v[0],v[1]-.12,v[2]]),n3.map(v=>-v),C,13);let r=[p[0],p[1],[p[1][0],p[1][1]-.3-up,p[1][2]],[p[0][0],p[0][1]-.3-up,p[0][2]]];piece(r,N,seen(trim),13);piece([p[0],p[3],[p[3][0],p[3][1]-.14,p[3][2]],[p[0][0],p[0][1]-.14,p[0][2]]],[tx*o,0,tz*o],seen(trim),13)}},
  // A roof with four slopes over a turret, a porch or a dormer, a pyramid when it is square: from o0 to o1 out from the wall (below 0 is behind it)
  hip(s0,s1,o0,o1,y,rise,c,{type=11,over=.3}={}){if(!k.on((s0+s1)/2))return;let [a0,a1]=[a(s0),a(s1)].sort((p,q)=>p-q);a0-=over;a1+=over;o0-=over;o1+=over;let w=(a1-a0)/2,d=(o1-o0)/2,m=(a0+a1)/2,n=(o0+o1)/2,r=max(0,w-d),t=max(0,d-w),C=seen(c)
   let low=[[a0,o1],[a1,o1],[a1,o0],[a0,o0]],high=[[m-r,n+t],[m+r,n+t],[m+r,n-t],[m-r,n-t]],flat=min(w,d),L=hypot(flat,rise),up=flat/L,to=rise/L
   low.forEach((p,i)=>{let j=(i+1)%4,q=low[j],u=[[0,1],[1,0],[0,-1],[-1,0]][i],e=high[j],f=high[i],pts=[V(p[0],y,p[1]),V(q[0],y,q[1]),V(e[0],y+rise,e[1])];if(hypot(e[0]-f[0],e[1]-f[1])>.01)pts.push(V(f[0],y+rise,f[1]));piece(pts,[(tx*u[0]+nx*u[1])*to,up,(tz*u[0]+nz*u[1])*to],C,type)})
   piece(low.map(p=>V(p[0],y-.02,p[1])),[0,-1,0],C,13)},
  // A poster on a wall or in a window, w wide and h high, its foot at y. kind: 'food', plates in rows under a heading, 'text', lines of
  // writing, 'face', somebody who smiles, 'balls', the coloured balls of a lottery, 'plain'
  poster(s,y,w,h,c,accent=0xf2f0e8,kind='food',out=.16){let q=a(s);if(abs(q)>l/2-w/2+.05)return;let f=part(q,out-.04,y,h,w,.04,c)+.012,P=(u,v)=>V(q+(u-.5)*w,y+v*h,f),flat=(u,v,m,e,col)=>piece([P(u,v),P(u+m,v),P(u+m,v+e),P(u,v+e)],N,seen(col),13),disc=(u,v,r,col,o=0)=>piece(Array.from({length:10},(_,i)=>{let t=i*PI/5;return V(q+(u-.5)*w+r*cos(t),y+v*h+r*sin(t),f+o)}),N,seen(col),13)
   let mix=[0xd9a441,0xb5522b,0x7f9a3c,0xe3d3a5,0xc8402f,0x8a5a34],pick=i=>mix[floor(hash(x+q+i*1.7,z-i)*mix.length)%mix.length]
   if(kind==='food'){flat(0,.8,1,.2,accent);let n=max(1,round(w/.75)),m=max(1,round(h*.72/.62)),r=min(w/n,h*.74/m)*.42;for(let i=0;i<n;i++)for(let j=0;j<m;j++){let u=(i+.5)/n,v=.04+(j+.5)/m*.72;disc(u,v,r,0xf3f1ea);disc(u,v,r*.74,pick(i+j*5),.008)}}
   else if(kind==='text'){let n=max(3,round(h/.26));for(let i=0;i<n;i++){let e=hash(x+i,z+q),v=.94-(i+1)*.88/n,b=i?.4/n:.72/n;flat(.08+(i?.06*e:0),v,i?.4+.42*e:.84,b,accent)}}
   else if(kind==='face'){flat(0,0,1,.3,accent);let u=.4+.2*hash(x,q),r=min(w,h)*.2,v=.58;flat(u-r*1.1/w,.12,r*2.2/w,.3,pick(2));disc(u,v,r,0x8a5a40,.006);disc(u,v+r*.62/h,r*.7,0x2b211c,.01);flat(u-r*.35/w,v-r*.5/h,r*.7/w,r*.16/h,0xf4f2ee)}
   else if(kind==='fruit'){disc(.5,.42,w*.36,0xd02f3a);flat(.36,.42+w*.28/h,.28,.06,0x4f9a45);flat(.1,.84,.7,.07,accent)}
   else if(kind==='balls'){let n=max(2,round(w/.42)),m=max(3,round(h/.42)),col=[0xe23a34,0xf0c62e,0x3f8f4a,0x2f62c0,0xe9762c,0xf2f1ec,0x7a3f96];for(let i=0;i<n;i++)for(let j=0;j<m;j++)disc((i+.5)/n,(j+.5)/m,min(w/n,h/m)*.44,col[floor(hash(x+q+i*3.1,z+j*1.7)*7)%7])}
   made.push([q-w/2,q+w/2,y,y+h,f+.014,f])},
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
// a row of the table of buildings with the outline p, dressed as the front f says
const wear=(b,p,f,floors,foot=pavement(p))=>{let q=[...b];q.length=min(q.length,6);q[0]=floors||f.floors;q[1]=round(size(p));q[2]=p;if(q[5]==='roof')q[5]='yes'
 let {more,sides,plan,cut,over,outline,wall_,ends,fresh,...front}=f,own=q.front={on:['Main Road'],foot,...front};if(front.roof===undefined)delete own.roof
 own.porch=more&&((e,m)=>{if(e.joined||e.l<.9)return;let [s]=along(e.x,e.z),[X,Z]=spot(s,0),l=hypot(X-e.x,Z-e.z)||1;if(!sides&&((X-e.x)*e.nx+(Z-e.z)*e.nz)/l<.55)return;let k=kit(e,m,p);more(k);k.finish()})
 q.wall=q.paint=f.wall;q.length=max(q.length,6);if(f.roof!==undefined)q.roof=f.roof;if(plan!==undefined)q.plan=plan;return q}
function dress(rows,list,gone,mine){
 let find=(s,d)=>{let [x,z]=spot(s,d);return rows.findIndex(b=>!b.draw&&!b.front?.foot&&b[5]!=='roof'&&inside(x,z,b[2]))}
 for(let [s,d] of gone){let [x,z]=spot(s,d),i=rows.findIndex(b=>!b.front&&inside(x,z,b[2]));if(i>=0)rows.splice(i,1)}
 for(let [s,d,front] of list){
  let i=find(s,d),b=rows[i]
  if(front.fresh){if(!mine(...spot(s,d)))continue;b=[1,500,[],'',999,'yes'];i=rows.length}else if(i<0)continue
  let p=(front.outline?front.outline.map(q=>q[1]>1e3?q:spot(...q)):b[2]).slice();if(p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop();if(!front.outline)p=front.set||front.ends?setBack(straight(p),front.set,front.ends):straight(p)
  if(front.outline&&b[2].length&&turn(p)*turn(b[2])<0)p.reverse()
  let out=[]
  for(let [s0,s1,f] of front.cut||[[-1e5,1e5,front]]){let q=p;if(s0>-1e5)q=slice(q,s0,1);if(s1<1e5)q=slice(q,s1,-1);if(q.length>2&&size(q)>12){let {set,name,...own}=f,r=wear(b,q,own);if(name!==undefined)r[3]=name;out.push(r)}}
  rows.splice(i,1,...out);above(rows,front,b,p,out)}}
// the blocks that stand back above the shops of a front
function above(rows,front,b,p,out){
 for(let [q,n,f] of front.over||[]){
  q=q.map(v=>v[1]>1e3?v:spot(...v));if(turn(q)*turn(p)<0)q.reverse()
  let t=wear(b,q,f,n,pavement(p)),mx=q.reduce((a,v)=>a+v[0],0)/q.length,mz=q.reduce((a,v)=>a+v[1],0)/q.length;t[3]='';t.podium=out.find(o=>inside(mx,mz,o[2]));rows.push(t)}}

// ---------------------------------------------------------------- fronts told in fewer words: see the head of this file
const even=(a,b,n)=>Array.from({length:n},(_,i)=>a+(i+.5)*(b-a)/n)
// The outline of such a front: the one on the map, p, with the front wall at d and the ends of that wall at s0 and s1
function plot(p,s0,s1,d,{deep,rear,corner=[0,0]}){
 let side=Math.sign(d),D=abs(d),A=[s0,D],B=[s1,D],rest=[[s1,D+(deep||12)],[s0,D+(deep||12)]]
 if(rear)rest=rear.map(([s,e])=>[s,abs(e)])
 else if(p&&!deep){
  let q=straight(p).map(v=>{let [s,e]=along(...v);return [s,e*side]}),near=min(...q.map(v=>v[1]))
  // what stands further forward goes, such as a canopy that the outline took in; a front wall further back comes forward
  q=near<D-.05?q.flatMap((v,i)=>{let w=q[(i+1)%q.length],m=v[1]-D,n=w[1]-D;return [...(m>=0?[v]:[]),...(m*n<0?[[v[0]+(w[0]-v[0])*m/(m-n),D]]:[])]}):q.map(([s,e])=>[s,e<near+3.2?D:e])
  let on=q.filter(v=>v[1]<D+.02),a=on.reduce((m,v)=>v[0]<m[0]?v:m,on[0]),b=on.reduce((m,v)=>v[0]>m[0]?v:m,on[0])
  if(on.length>1&&b[0]-a[0]>1){
   q=q.filter(v=>v===a||v===b||v[1]>=D+.02);let i=q.indexOf(a);q=[...q.slice(i),...q.slice(0,i)];if(q[1]!==b)q=[q[0],...q.slice(1).reverse()]
   if(q[1]===b&&q.length>3)rest=q.slice(2).filter(v=>v[0]<s0+.6||v[0]>s1-.6||v[1]>D+6)
   if(rest.length<2)rest=[[s1,D+(deep||12)],[s0,D+(deep||12)]]}}
 let bend=(v,back,way,c)=>{if(!c)return [v];let r=abs(c),l=hypot(back[0]-v[0],back[1]-v[1])||1,k=min(r,l*.8)/l,u=[(back[0]-v[0])*k,(back[1]-v[1])*k];return (c>0?[0,1]:[0,.25,.5,.75,1]).map(t=>{let m=c>0?1-t:1-sin(t*PI/2),n=c>0?t:1-cos(t*PI/2);return [v[0]+u[0]*m+way*r*n,v[1]+u[1]*m]})}
 return [...bend(A,rest.at(-1),1,corner[0]),...bend(B,rest[0],-1,corner[1]).reverse(),...rest].map(([s,e])=>spot(s,e*side)).filter((v,i,all)=>{let w=all[(i+1)%all.length];return hypot(v[0]-w[0],v[1]-w[1])>.3})}
// What such a front has besides its walls and shops, as `more`
const tell=o=>k=>{
 let Y=y=>y<0?k.top+y:y,wrap=o.wrap||'',c=o.canopy,{h:thick=.28,posts,from=-1e5,to=1e5,fall}=c?.[3]||{}
 if(k.road||k.north&&wrap.includes('n')||k.south&&wrap.includes('s')){
  let round_=k.ends(wrap);for(let [y,h,out,col,type] of o.bands||[])k.band(Y(y),h,out,col,type,round_)
  if(c){let [y,out,col]=c
   if(fall)k.awning(from,to,y+fall+thick,fall,out,col,13,thick);else if(from>-1e5||to<1e5)k.slab(from,to,y,thick,out,col);else k.band(y,thick,out,col,13,round_)
   if(posts)k.columns(from,to,posts[0],out-.25-posts[1],y+.05,posts[1],posts[2],posts[3]||{})}}
 if(k.road){
  for(let [gap,w,out,col,opt] of o.piers?[o.piers]:[]){let [a,b]=o.ends_,n=max(1,round((b-a-w)/gap));for(let i=0;i<=n;i++)k.pilaster(a+w/2+(b-a-w)*i/n,0,k.top,w,out,col,opt)}
  for(let [S,y,w,h,opt] of o.panes||[])k.windows(S,Y(y),w,h,opt)
  for(let [a,b,y,h,col,opt] of o.strips||[])k.glass(a,b,Y(y),h,col,opt)
  for(let [kind,s,half,rise,wall,trim,y=k.top,opt] of o.gables||[])k.gable(kind,s,y,half,rise,wall,trim,opt)
  for(let [S,y,w,h,col,accent,kind] of o.posters||[])for(let s of S)k.poster(s,y,w,h,col,accent,kind)
  for(let [text,s,y,h,w,col,back,out] of o.signs||[]){y=Y(y);let on=c&&out===undefined&&y>c[0]-.25&&y<c[0]+thick+1.2;out??=on?c[1]+.08:.14;k.words(text,s,y,h,w,col,{back,out,from:max(.02,out-.2)})}}
 o.draw?.(k)}
function dressFronts(rows,list,mine){
 let taken=new Set(),use=new Map(),hits=list.map(([s0,s1,d,f])=>{for(let [t,e] of f.at?[[0,0]]:[[.5,3.5],[.5,7],[.3,4],[.7,4]]){let [x,z]=f.at?spot(...f.at):spot(s0+(s1-s0)*t,d+Math.sign(d)*e),b=rows.find(b=>!b.draw&&!b.front?.foot&&b[5]!=='roof'&&inside(x,z,b[2]));if(b)return b}})
 hits.forEach((b,i)=>{if(b){if(!use.has(b))use.set(b,[]);use.get(b).push(i)}})
 let made=[]
 list.forEach(([s0,s1,d,f],i)=>{
  let b=hits[i],own=!f.deep;if(b)taken.add(b)
  if(own?!b:!mine(...spot((s0+s1)/2,d))){if(own&&CITY.watchFronts&&mine(...spot((s0+s1)/2,d)))console.log('no building for the front',s0,s1,d);return}
  let p=own?b[2].slice():null;if(p&&p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop()
  if(own){ // one building on the map, several fronts: each gets its slice
   let all=use.get(b).filter(j=>!list[j][3].deep).sort((a,c)=>list[a][0]-list[c][0]),k=all.indexOf(i)
   if(k)p=slice(p,(list[all[k-1]][1]+s0)/2,1);if(k<all.length-1)p=slice(p,(list[all[k+1]][0]+s1)/2,-1)
   if(p.length<3)return}
  let q=plot(p,s0,s1,d,f),{canopy,bands,gables,panes,strips,piers,signs,posters,draw,corner,deep,rear,wrap,at,...front}=f
  if(d>0&&front.shops)front.shops=[...front.shops].reverse() // they are listed the way s grows, and drawn from left to right
  if(canopy&&front.shops&&front.glass===undefined)front.glass=max(2.1,canopy[0]-.97) // the board of a shop ends below its canopy
  if(front.roof!==undefined&&!f.flat)front.flat=false
  let row=wear(b||[1,500,[],'',999,'yes'],q,{...front,sides:front.sides||!!wrap,more:tell({...f,ends_:[s0,s1]})});row[3]=f.name||'';made.push(row);above(made,f,row,q,[row])})
 for(let b of taken)rows.splice(rows.indexOf(b),1)
 rows.push(...made)}

// Between the shops the ground is paved, where the map knows nothing and lets grass grow: [s from, s to, d from, d to], and
// what with: 1 paving (as it is without), 2 red brick, 4 tar, 6 sand, 7 grass, 14 concrete. A sixth value of 1 covers what is paved as well
function pave(ground,list){
 let quads=list.flatMap(([s0,s1,d0,d1,to=1,all])=>{let out=[];for(let s=s0;s<s1;s+=80){let e=min(s+80,s1),q=[spot(s,d0),spot(e,d0),spot(e,d1),spot(s,d1)].map(q=>[q[0]*10,q[1]*10]),xs=q.map(v=>v[0]),zs=q.map(v=>v[1]);if(turn(q)<0)q.reverse();out.push({q,to,all,box:[min(...xs),max(...xs),min(...zs),max(...zs)]})}return out})
 for(let k=max(0,...list.map(q=>q[4]||1));k--;)ground[k]??=[[],[]] // no holes in the list below a surface that this square did not have yet
 let add=([v,ix],p)=>{let n=v.length/2;for(let q of p)v.push(round(q[0]*100)/100,round(q[1]*100)/100);for(let i=2;i<p.length;i++)ix.push(n,n+i-1,n+i)}
 for(let from of [7,8,1,2,3,4,5]){
  let here=quads.filter(o=>o.to!==from&&(from>6||o.all)),layer=ground[from];if(!here.length||!layer?.[1].length)continue
  let [V,I]=layer,tris=[],left=[[],[]],lap=(t,b)=>!(t.every(v=>v[0]<b[0])||t.every(v=>v[0]>b[1])||t.every(v=>v[1]<b[2])||t.every(v=>v[1]>b[3]))
  for(let i=0;i<I.length;i+=3)tris.push([0,1,2].map(k=>[V[2*I[i+k]],V[2*I[i+k]+1]]))
  if(!tris.some(t=>here.some(o=>lap(t,o.box))))continue
  for(let {q,to,box} of here)tris=tris.flatMap(t=>{if(!lap(t,box))return [t]
   let rest=[],p=t;for(let i=0;i<4&&p.length>2;i++){let [a,b]=q[i],[u,v]=q[(i+1)%4],side=p.map(([x,z])=>(u-a)*(z-b)-(v-b)*(x-a)),into=[],out=[]
    p.forEach((o,k)=>{let n=(k+1)%p.length,f=side[k],g=side[n];(f>=0?into:out).push(o);if(f*g<0){let m=f/(f-g),w=[o[0]+(p[n][0]-o[0])*m,o[1]+(p[n][1]-o[1])*m];into.push(w);out.push(w)}})
    if(out.length>2)rest.push(out);p=into}
   if(p.length>2){add(ground[to]??=[[],[]],p);return rest}return [t]})
  for(let p of tris)add(left,p);ground[from]=left}}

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
 // the old wall of a bridge from corner to corner: concrete, solid below, a heavy rail on short blocks above, and a thick block at either end
 parapet:(corners,c=0x98917f)=>corners.slice(1).flatMap((b,i)=>{let [p,q]=[corners[i],b].map(v=>v[1]>2e3?v:spot(...v)),l=hypot(q[0]-p[0],q[1]-p[1]),n=ceil(l/2.6),last=corners.length-2;return Array.from({length:n},(_,j)=>{let [A,B]=[j/n,(j+1)/n].map(t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]),x=(A[0]+B[0])/2,z=(A[1]+B[1])/2;return [x,z,2,()=>{
  let L=l/n,ux=(q[0]-p[0])/l,uz=(q[1]-p[1])/l,nx=-uz,nz=ux,ga=gnd(...A),gb=gnd(...B),P=(k,o,y)=>[A[0]+ux*k+nx*o,ga+(gb-ga)*k/L+y,A[1]+uz*k+nz*o]
  let bar=(k0,k1,o,y0,y1,c)=>{c=seen(c);for(let v of [-1,1]){piece([P(k0,o*v,y0),P(k1,o*v,y0),P(k1,o*v,y1),P(k0,o*v,y1)],[nx*v,0,nz*v],c,8);let k=v<0?k0:k1;piece([P(k,-o,y0),P(k,o,y0),P(k,o,y1),P(k,-o,y1)],[ux*v,0,uz*v],c,8)}piece([P(k0,-o,y1),P(k1,-o,y1),P(k1,o,y1),P(k0,o,y1)],[0,1,0],c,13);if(y0>.3)piece([P(k0,-o,y0),P(k1,-o,y0),P(k1,o,y0),P(k0,o,y0)],[0,-1,0],c,13)}
  let dark=new T.Color(c).multiplyScalar(.86).getHex();bar(0,L,.15,-.4,.55,c);bar(0,L,.19,.72,.96,c);for(let k of [.25,.75])bar(L*k-.2,L*k+.2,.13,.55,.73,dark)
  for(let [on,k0,k1] of [[!i&&!j,-.06,.9],[i===last&&j===n-1,L-.9,L+.06]])if(on)bar(k0,k1,.24,-.4,1.08,c)
  furniture.push([...A,...B,.19,false])}]})}),
 // the steel hoops round a young street tree
 guard:(s,d,c=0x8b9298)=>placed(s,d,1,({x,z,g})=>{for(let i=0;i<6;i++){let t=i*PI/3;block(store('trim',x,z),x+.36*cos(t),z+.36*sin(t),g-.05,1.1,.035,.035,1,0,seen(c),13,.3)}let {level,turned}=CITY.mason;level(g);for(let y of [.5,.98])turned('trim',x,z,[[.35,y],[.385,y],[.385,y+.04],[.35,y+.04]],10,seen(c).getHex());solidAt(x,z,.4)}),
 // a board on posts beside the road, from s0 to s1, its foot at height y: words are [text, share of the length from its north end where the middle is, y, size, width, colour]
 billboard:(s0,s1,d,y,h,c,words=[],{posts=3,post=0x8b9094,r=.05,back=0xb9bcbe}={})=>placed((s0+s1)/2,d,(s1-s0)/2+1,function billboard({ux,uz}){
  let [A,B]=[spot(s0,d),spot(s1,d)],L=hypot(B[0]-A[0],B[1]-A[1]),tx=(B[0]-A[0])/L,tz=(B[1]-A[1])/L,o=d>0?-1:1,n=[-tz*o,tx*o],mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2,g=max(gnd(...A),gnd(...B),gnd(mx,mz)),R=[n[1],0,-n[0]],ink=scribe()
  box(mx,mz,g+y,h,L,.07,...n,c);box(mx-n[0]*.05,mz-n[1]*.05,g+y+.02,h-.04,L-.04,.04,-n[0],-n[1],back)
  for(let i=0;i<posts;i++){let t=posts>1?.06+.88*i/(posts-1):.5,x=A[0]+(B[0]-A[0])*t-n[0]*.1,z=A[1]+(B[1]-A[1])*t-n[1]*.1,e=gnd(x,z);box(x,z,e-.15,g+y+h*.9-e+.15,r*2,r*2,...n,post);solidAt(x,z,r+.02)}
  for(let [text,at,up,size,w,col,face=0,plate] of words){let e=(at-.5)*L*(R[0]*tx+R[2]*tz),x=mx+R[0]*e,z=mz+R[2]*e;if(plate!==undefined)box(x+n[0]*.045,z+n[1]*.045,g+up-size*.72,size*1.44,w+size*.5,.03,...n,plate);write(ink,text,[x+n[0]*.075,g+up,z+n[1]*.075],R,[0,1,0],[n[0],0,n[1]],w,size,col,face)}hang(ink)}),
 // a sign as tall as a man or a house that is read from both ways along the road: words are [text, y, size, width, colour, plate]
 pylon:(s,d,h,w,c,words=[],{thick=.35,foot=0,post=0x8b9094}={})=>placed(s,d,w,({x,z,g,ux,uz,at})=>{
  if(foot){for(let a of [-1,1]){let [X,Z]=at(0,a*(w/2-.15));box(X,Z,g-.2,foot+.3,.14,.14,ux,uz,post)}}box(x,z,g+(foot||-.2),h-foot+(foot?0:.2),w,thick,ux,uz,c);let ink=scribe()
  for(let o of [-1,1]){let n=[ux*o,uz*o],R=[n[1],0,-n[0]];for(let [text,y,size,wide,col,plate] of words){if(plate!==undefined)box(x+n[0]*(thick/2+.012),z+n[1]*(thick/2+.012),g+y-size*.75,size*1.5,min(w-.06,wide+size*.6),.03,...n,plate);write(ink,text,[x+n[0]*(thick/2+.045),g+y,z+n[1]*(thick/2+.045)],R,[0,1,0],[n[0],0,n[1]],wide,size,col)}}hang(ink)
  let [a,b]=[at(0,-w/2+.1),at(0,w/2-.1)];furniture.push([...a,...b,thick/2,false])}),
 // a flat or sloping roof on posts that stands by itself: s from, s to, d from, d to, height, thickness, colour; `fall`: how much lower it is at d1, `one`: where a
 // single row of posts stands, from 0 at d0 to 1 at d1
 roof:(s0,s1,d0,d1,y,h,c,{posts=[2,2],one=.5,r=.07,post=0x8b9094,fall=0,type=13,under=c}={})=>placed((s0+s1)/2,(d0+d1)/2,hypot(s1-s0,d1-d0)/2+1,({x,z,g})=>{
  let P=(s,d,v)=>{let [X,Z]=spot(s,d);return [X,g+v,Z]},top=[P(s0,d0,y+h),P(s1,d0,y+h),P(s1,d1,y+h-fall),P(s0,d1,y+h-fall)],low=top.map(v=>[v[0],v[1]-h,v[2]]),mid=[0,2].map(i=>(top[0][i]+top[2][i])/2),L=hypot(d1-d0,fall),q=[top[3][0]-top[0][0],top[3][2]-top[0][2]],l=hypot(...q),n=[q[0]/l*fall/L,abs(d1-d0)/L,q[1]/l*fall/L]
  piece(top,n,seen(c),type);piece(low,n.map(v=>-v),seen(under),13);top.forEach((a,i)=>{let b=top[(i+1)%4],e=[(a[0]+b[0])/2-mid[0],0,(a[2]+b[2])/2-mid[1]],t=[b[0]-a[0],b[2]-a[2]],m=[t[1],0,-t[0]];if(m[0]*e[0]+m[2]*e[2]<0)m=m.map(v=>-v);piece([a,b,low[(i+1)%4],low[i]],m,seen(c),13)})
  let [ux,uz]=way((s0+s1)/2);for(let i=0;i<posts[0];i++)for(let j=0;j<posts[1];j++){let u=posts[0]>1?i/(posts[0]-1):.5,v=posts[1]>1?j/(posts[1]-1):one,[X,Z]=spot(s0+.25+(s1-s0-.5)*u,d0+(d1-d0)*(.06+.88*v)),e=gnd(X,Z);box(X,Z,e-.15,g+y-fall*(.06+.88*v)-e+.2,r*2,r*2,-uz,ux,post);solidAt(X,Z,r+.02)}}),
 // a steel box of the electricity works or a meter box on the pavement
 cabinet:(s,d,c=0x2f8f57,{w=1.3,h=1.35,deep=.5}={})=>placed(s,d,1,function cabinet({x,z,g,ux,uz,at}){let o=Math.sign(d)||1,n=[uz*o,-ux*o];box(x,z,g-.1,h+.1,w,deep,...n,c);box(x,z,g+h,.07,w+.08,deep+.08,...n,c);for(let e of [-.25,.25]){let [X,Z]=at(e*w,-o*(deep/2+.012));box(X,Z,g+.12,h-.24,w*.44,.02,...n,new T.Color(c).multiplyScalar(.86).getHex())}let [a,b]=[at(-w/2,0),at(w/2,0)];furniture.push([...a,...b,deep/2,false])}),
 // a plain box, such as an office in a yard: s from, s to, d from, d to, and its two heights
 box_:(s0,s1,d0,d1,y0,y1,c,type=8)=>placed((s0+s1)/2,(d0+d1)/2,hypot(s1-s0,d1-d0)/2+1,({x,z,g,ux,uz})=>{box(x,z,g+y0-(y0?0:.3),y1-y0+(y0?0:.3),s1-s0,abs(d1-d0),-uz,ux,c,type);let [a,b]=[spot(s0+.3,(d0+d1)/2),spot(s1-.3,(d0+d1)/2)];if(!y0)furniture.push([...a,...b,abs(d1-d0)/2,false])}),
 // pointed shade nets over parked cars, n along the road and m deep, on posts
 sails:(s0,s1,d0,d1,n,m,c=0xb9bcb8,{y=2.5,rise=1.1,post=0x8b9094}={})=>Array.from({length:n*m},(_,e)=>{let i=e%n,j=e/n|0,a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n,f=d0+(d1-d0)*j/m,g=d0+(d1-d0)*(j+1)/m;return placed((a+b)/2,(f+g)/2,4,({x,z,g:base})=>{
  let P=(s,d,v)=>{let [X,Z]=spot(s,d);return [X,base+v,Z]},q=[P(a+.12,f,y),P(b-.12,f,y),P(b-.12,g,y),P(a+.12,g,y)],top=[x,base+y+rise,z],C=seen(c)
  q.forEach((v,k)=>{let w=q[(k+1)%4],mx=(v[0]+w[0])/2-x,mz=(v[2]+w[2])/2-z,l=hypot(mx,mz),nrm=[mx/l*rise,l,mz/l*rise];piece([v,w,top],nrm,C,13);piece([v,w,top],nrm.map(t=>-t),C,13)})
  for(let [k,o] of [[0,!j],[1,!j&&i===n-1],[2,i===n-1],[3,true]])if(o){let [X,,Z]=q[k],e=gnd(X,Z);box(X,Z,e-.1,base+y-e+.12,.08,.08,1,0,post);solidAt(X,Z,.07)}})}),
 // a feather banner on a bent pole, as car dealers have them
 banner:(s,d,c=0x8e2434,h=3.7)=>placed(s,d,1,({x,z,g,ux,uz})=>{level(g);turned('trim',x,z,[[.03,-.1],[.02,h],[.01,h+.02]],6,seen(0xd9dadb).getHex());turned('trim',x,z,[[.28,-.05],[.28,.08],[.01,.1]],10,seen(0x3a3d40).getHex())
  let o=Math.sign(d)||1,P=(a,v)=>[x+ux*a*.8+uz*a*.5*o,g+v,z+uz*a*.8-ux*a*.5*o],q=[P(0,h*.24),P(.52,h*.3),P(.72,h*.72),P(.6,h*.92),P(.26,h),P(0,h*.96)],n=[-uz*.8+ux*.5*o,0,ux*.8+uz*.5*o];for(let v of [1,-1])piece(q,n.map(t=>t*v),seen(c),13);solidAt(x,z,.12)}),
 // a timber pole with its crossarm, and the wires left out
 pole:(s,d,h=9,c=0x6b5641)=>placed(s,d,1.5,({x,z,g,ux,uz})=>{level(g);turned('trim',x,z,[[.15,-.2],[.11,h],[.01,h+.02]],8,seen(c).getHex());box(x,z,g+h-.55,.12,1.9,.1,ux,uz,c);for(let e of [-.8,-.3,.3,.8])box(x-uz*e,z+ux*e,g+h-.43,.16,.07,.07,ux,uz,0x4a4d50);solidAt(x,z,.17)}),
 // the shelter at a bus stop: a roof on posts with a bench and a board behind it
 shelter:(s,d,{len=3.8,roof=0x2f5fae,post=0xe0b02a,back=0xa8adb0}={})=>placed(s,d,3,({x,z,g,ux,uz,at})=>{let o=Math.sign(d)||1,nx=-uz*o,nz=ux*o // away from the road
  let put=(a,b,y,h,w,t,c)=>{let [X,Z]=at(a,b*o);box(X,Z,g+y,h,w,t,nx,nz,c)};put(0,0,2.25,.12,len,1.5,roof);for(let a of [-1,1])for(let b of [-.55,.6])put(a*(len/2-.2),b,-.15,2.42,.09,.09,post);put(0,.6,.75,1.1,len-.6,.05,back);put(0,.35,.42,.07,len-.8,.36,0x8b7a5e);for(let a of [-1,0,1])put(a*(len/2-.6),.38,-.1,.52,.07,.07,post)
  let [a,b]=[at(-len/2+.2,.5*o),at(len/2-.2,.5*o)];furniture.push([...a,...b,.3,false])}),
 // piles side by side, such as crates in a yard: heights and colours change from one to the next
 stack:(s0,s1,d,h,colours,{deep=.8,step=.7,high=.42}={})=>{let n=max(1,round((s1-s0)/step));return Array.from({length:n},(_,i)=>{let s=s0+(i+.5)*(s1-s0)/n;return placed(s,d,1,({x,z,g,ux,uz,at})=>{let own=hash(z*1.3,x*2.1),top=h*(.45+.55*hash(x*1.9,z*.7)),same=1+floor(own*3),foot=min(...[-1,1].flatMap(a=>[-1,1].map(b=>gnd(...at(a*step/2,b*deep/2)))))-g;for(let j=0,y=foot-.05;y<top;j++){let v=hash(x+floor(j/same)*3.7,z+j*1.9),e=high*(j%same===same-1?1:same>1&&v>.3?2:1),[X,Z]=at((v-.5)*.09,(hash(z,x+j)-.5)*.08);box(X,Z,g+y,e-.03,step*.92,deep,-uz,ux,colours[floor(hash(x+floor(j/same),z-floor(j/same))*colours.length)%colours.length],12);y+=e}solidAt(x,z,step*.55)})})},
 // a trader's stall: goods on a table under an umbrella, a pointed tent or a sheet on poles
 stall:(s,d,kind='tent',c=0xb8332e,w=2.4,deep=1.7)=>placed(s,d,3,({x,z,g,ux,uz,at})=>{
  let nx=-uz,nz=ux,H=2.15,C=seen(c),pole=(a,b,h)=>{let [X,Z]=at(a,b);box(X,Z,gnd(X,Z)-.05,h+.05+g-gnd(X,Z),.05,.05,nx,nz,0xc9ccce)}
  let Q=(a,b,y)=>{let [X,Z]=at(a,b);return [X,g+y,Z]}
  if(kind==='umbrella'){level(g);turned('trim',x,z,[[.03,0],[.03,2.52]],6,0xd9dadb);for(let i=0;i<8;i++){let t=i*PI/4,u=t+PI/4,r=w/2,p=[Q(r*cos(t),r*sin(t),1.95),Q(r*cos(u),r*sin(u),1.95),Q(0,0,2.55)],n=[cos(t+.39)*ux-sin(t+.39)*uz,1.8,cos(t+.39)*uz+sin(t+.39)*ux];piece(p,n,i%2&&c!==0x2c5d3c?seen(0xe9e6de):C,13);piece(p,n.map(v=>-v),C,13)}}
  else{let W=w/2,D=deep/2;for(let a of [-1,1])for(let b of [-1,1])pole(a*(W-.04),b*(D-.04),H)
   if(kind==='tent')for(let [a,b] of [[0,1],[0,-1],[1,0],[-1,0]]){let p=a?[Q(a*W,-D,H),Q(a*W,D,H),Q(0,0,H+.75)]:[Q(-W,b*D,H),Q(W,b*D,H),Q(0,0,H+.75)],n=[ux*a-uz*b,1.6,uz*a+ux*b];piece(p,n,C,13);piece(p,n.map(v=>-v),C,13);let q=[p[0],p[1],[p[1][0],p[1][1]-.28,p[1][2]],[p[0][0],p[0][1]-.28,p[0][2]]],o=[ux*a-uz*b,0,uz*a+ux*b];piece(q,o,C,13);piece(q,o.map(v=>-v),C,13)}
   else{let p=[Q(-W,-D,H+.12),Q(W,-D,H+.12),Q(W,D,H-.1),Q(-W,D,H-.1)];piece(p,[0,1,0],C,18);piece(p,[0,-1,0],C,13);let q=[Q(-W,D,.1),Q(W,D,.1),Q(W,D,H-.1),Q(-W,D,H-.1)];for(let v of [1,-1])piece(q,[nx*v,0,nz*v],C,13)}}
  let [X,Z]=at(0,.1);box(X,Z,g,.72,w-.5,deep*.5,nx,nz,0x5b4a3c);let mix=[0xc8412f,0xe0a436,0x4d7d3b,0x3a5f9e,0xd9d3c6,0x7a4a8a,0xe07c2e,0x26282b];for(let i=0;i<8;i++){let [X,Z]=at((i%4/4-.375)*(w-.5),.1+(i>3?.2:-.2)*deep*.6);box(X,Z,g+.72,.12+hash(X,Z)*.22,(w-.6)/4-.04,deep*.2,nx,nz,mix[(i*3+round(abs(s)))%8])}
  let [a,b]=[at(-w/2+.2,.1),at(w/2-.2,.1)];furniture.push([...a,...b,.45,false])})}

// ---------------------------------------------------------------- walls and fences, and paint on the road
// A wall or fence is a line as in city/plots.js, [s, d, kind, look] from corner to corner and [s, d] at its end, so that it has
// no holes: 'wall', 'bars', 'mesh', 'hedge', 'panel', 'gate' (closed), 'house' where a building closes it, and here also 'way',
// a gate that stands open. Long stretches are cut up, so that they bend with the road and only what is near gets drawn
let K=null
function fenced(line){
 K??=CITY.kit([0,0],[1,0],{sparse:1});let out=[],ways=[],at=(p,q,t)=>q[1]>1e3||p[1]>1e3?null:spot(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t),own=p=>p[1]>1e3?[p[0],p[1]]:spot(...p)
 line.forEach((p,i)=>{let q=line[i+1],P=own(p);if(!q)return out.push(P)
  let L=hypot(own(q)[0]-P[0],own(q)[1]-P[1]),n=p[2]==='house'||p[2]==='way'||p[2]==='gate'?1:ceil(L/24)
  for(let j=0;j<n;j++)out.push([...(j?at(p,q,j/n)||P:P),p[2]==='way'?'open':p[2],p[3]])
  if(p[2]==='way'){let look=p[3]||line[i-1]?.[3]||{},Q=own(q),d=[(Q[0]-P[0])/L,(Q[1]-P[1])/L],[X,Z]=spot((p[0]+q[0])/2,0),n=[-d[1],d[0]];if((X-P[0])*n[0]+(Z-P[1])*n[1]>0)n=[d[1],-d[0]];ways.push([(P[0]+Q[0])/2,(P[1]+Q[1])/2,L,function gateway(){
   let h=min(2.1,look.h||1.8),gateLeaf=(a,b)=>K.stretch(a,b,'gate',{type:17,col:look.foot||look.wall||look.solid?0x2b2f31:look.col??0x2b2f31,h:h-.1})
   if(L>3.6)gateLeaf([P[0]+n[0]*.45,P[1]+n[1]*.45],[P[0]+n[0]*.45-d[0]*L*.9,P[1]+n[1]*.45-d[1]*L*.9]);else gateLeaf(P,[P[0]+n[0]*(L-.1),P[1]+n[1]*(L-.1)])}])}})
 let under=out.some(p=>p[3]?.low)?K.parts(out.map(p=>p[3]?.low&&p[2]!=='open'?[p[0],p[1],'wall',{h:p[3].low[0],col:p[3].low[1],cap:p[3].low[2]??p[3].low[1],t:.2}]:p[2]?[p[0],p[1],'house']:p)):[]
 return [...K.parts(out),...under].map(([p,r,fn])=>[p[0],p[1],r+1,fn]).concat(ways)}
// Places for parked cars, [s from, s to, d from, d to, width of one, how]: 'along' the road, nose in ('in' or 'out') or at an angle
// ('slant'), with lines between them. Fewer than half are taken, as everywhere in the game
function stalls([s0,s1,d0,d1,w,how='along',colour=0]){
 let n=max(1,round((s1-s0)/w)),g=(s1-s0)/n,skew=how==='slant'?abs(d1-d0)*.8:0,lines=[],cars=[]
 for(let i=0;i<=n;i++)if(colour!==null)lines.push([s0+i*g,d0,s0+i*g+skew,d1,.1,colour])
 for(let i=0;i<n;i++)cars.push([s0+(i+.5)*g+skew/2,(d0+d1)/2,how==='along'?(d0+d1>0?-1:1):how])
 return [lines,cars]}

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
// besides what is said at the head: `fronts`; `wipe`, strips [s0, s1, d0, d1] without the buildings that no front has taken;
// `fences`, lines as above; `centre`, [s0, s1, d, 'dash' | 'solid' | 'double'] in place of the rule's lines in the middle of the road;
// `strokes`, any other paint, [s, d, s, d, width, colour]; `bays`, see stalls()
function build({areas,rows=[],fronts=[],wipe=[],gone=[],paved=[],plain=[],pieces=[],trees=[],lines=[],lamps,cars=[],fences=[],centre=[],strokes=[],bays=[],keep=()=>false,colours={}}){
 CITY.local=CITY.local||[]
 let ss=[...rows.map(r=>spot(r[0],r[1])),...fronts.flatMap(f=>[spot(f[0]),spot(f[1])]),...paved.flatMap(([a,b])=>[spot(a),spot(b)]),...(rows.length||fronts.length||paved.length?[]:P)],box=[min(...ss.map(q=>q[0]))-150,max(...ss.map(q=>q[0]))+150,min(...ss.map(q=>q[1]))-150,max(...ss.map(q=>q[1]))+150],mark=Symbol()
 pieces=[...pieces,...fences.flatMap(fenced)];for(let b of bays){let [l,c]=stalls(b);strokes=[...strokes,...l];cars=[...cars,...c]}
 for(let [a,b,d,kind] of centre)if(kind==='dash')for(let s=a;s+3<=b+.1;s+=4.5)strokes.push([s,d,s+3,d,.12,0]);else for(let s=a;s<b;s+=12)for(let [e,c] of kind==='double'?[[-.2,0],[.2,0]]:[[0,0]])strokes.push([s,d+e,min(b,s+12.02),d+e,.12,c])
 CITY.local.push((area,i,j,data)=>{
  if(!areas.includes(area)||data[mark]||(i+1)*500<box[0]||i*500>box[1]||(j+1)*500<box[2]||j*500>box[3])return
  data[mark]=true;grow()
  // where two areas meet, both have a table for the same square: what is new goes into one of them, or it would be drawn twice
  let first=areas.find(n=>CITY.areas.find(a=>a.name===n)?.tiles.some(t=>t[0]===i&&t[1]===j))===area,mine=(x,z)=>first&&Math.floor(x/500)===i&&Math.floor(z/500)===j,over=(list,s,d,m=0)=>list.some(([s0,s1,d0,d1])=>s>s0-m&&s<s1+m&&d>d0&&d<d1)
  dress(data.B,rows,gone,mine)
  if(fronts.length)dressFronts(data.B,fronts,mine)
  if(wipe.length)data.B=data.B.filter(b=>{if(b.front?.foot||b.draw)return true;let n=b[2].length,[s,d]=along(b[2].reduce((a,q)=>a+q[0],0)/n,b[2].reduce((a,q)=>a+q[1],0)/n);return !over(wipe,s,d)})
  pave(data.ground,paved)
  // the walls and trees that the map makes up for gardens give way
  if(data.walls)data.walls=data.walls.filter(w=>!over(plain,...along(w[0],w[1])))
  if(data.trees)data.trees=data.trees.filter(([x,z])=>{let q=along(x,z);return !over(plain,...q)||keep(...q)})
  // painted lines along the kerb: s from, s to, d, and its colour as in PAINTS of city/city.js
  let paint=(s0,d0,s1,d1,w,c)=>{let a=spot(s0,d0),b=spot(s1,d1),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;if(mine(x,z))(data.marks??=[]).push([x,z,Math.atan2(b[0]-a[0],b[1]-a[1]),hypot(b[0]-a[0],b[1]-a[1])+.02,w,c])}
  if(centre.length&&data.marks)data.marks=data.marks.filter(([x,z,r,l,w,c])=>{let [s,d]=along(x,z);if(c||w>.2||!over(centre.map(([a,b,e])=>[a,b,e-1.7,e+1.7]),s,d,1))return true;let [ux,uz]=way(s);return abs(sin(r)*uz-cos(r)*ux)>.3})
  for(let [s0,s1,d,c] of lines)for(let n=ceil((s1-s0)/9),i=0;i<n;i++)paint(s0+(s1-s0)*i/n,d,s0+(s1-s0)*(i+1)/n,d,.11,c)
  for(let q of strokes)paint(...q)
  for(let [x,z,r,fn] of pieces)if(mine(x,z))(data.local??=[]).push([x,z,r,fn])
  // street lamps where they really stand, in place of the rule's
  if(lamps){let q=lamps.map(l=>l[0]),from=min(...q)-20,to=max(...q)+20
   data.lamps=(data.lamps||[]).filter(([x,z])=>{let [s,d]=along(x,z);return s<from||s>to||abs(d)>12})
   for(let [s,d] of lamps){let [x,z]=spot(s,d),[X,Z]=spot(s,0);if(mine(x,z))data.lamps.push([x,z,Math.atan2(X-x,Z-z),10.2,2.5,'bow'])}}
  // parked cars: [s, d, heading: 1 the way s grows, -1 against it, 'in' with the nose away from the road, 'out' towards it, or 'slant', kind].
  // Not every place is taken; one of the kind 'sale', at a car dealer's, always is, and one of the kind 'taxi' is a minibus stop
  for(let [s,d,to=1,kind] of cars){let [x,z]=spot(s,d).map(v=>+v.toFixed(1)),[ux,uz]=way(s),e=Math.sign(d),[a,b]=to==='in'?[0,e]:to==='out'?[0,-e]:to==='slant'?[.7,.7*e]:[to,0];if(!mine(x,z))continue;if(kind==='sale')for(let n=0;n<24&&hash(x+5.3,z-2.9)>.4;n++)x=+(x+(n%2?-.1:.1)*(n+1)).toFixed(1);(data.cars??=[]).push([x,z,Math.atan2(ux*a-uz*b,uz*a+ux*b)]);if(kind==='taxi')CITY.taxis?.stops.set(x.toFixed(1)+' '+z.toFixed(1),1)}
  for(let [s,d,h,w,kind=PLANE] of trees){let [x,z]=spot(s,d).map(v=>round(v*10)/10);if(mine(x,z))(data.trees??=[]).push([x,z,kind,h,w])}})
 let all=[...rows.flatMap(([,,f])=>[f,...(f.cut||[]).map(q=>q[2]),...(f.over||[]).map(q=>q[2])]),...fronts.map(f=>f[3])].flatMap(f=>f.shops||[])
 CITY.shopNames=[...new Set([...(CITY.shopNames||[]),...all])];Object.assign(CITY.signColours??={},colours)}
return {spot,along,way,kit,things,placed,build,box,even,YOUNG,DENSE,PLANE}}
Object.assign(CITY.streetKit,shared)
}
