'use strict' // keeps the names of the functions below out of the game's own
// The Molteno Reservoir in Oranjezicht, 1881: the basin with its concrete banks, the path round it, the valve tower with its
// footbridge, the spillway, the walls, railings and fences, the palms, and the Graaff Electric Lighting Works of 1895, the
// first power station of the city. Below it the Lower Molteno Reservoir with its wall, fence and hut.
// The water's edge, the path, the works, the fence of the lower one and the gates are on the map. The rest was set out from
// aerial pictures and photographs, none of which are in the game, so heights and widths are estimates.
// The basin is a set of closed lines round the water, all with the same corners, and the surfaces between them.
{
const {hole,shore,floor,sheet,place,still,hides,tinted}=CITY.basin
const L=84.4,DEEP=3.3 // the height of the path and of the top of the bank, as in tools/ponds.py, and how far below it the water lies
// the water's edge as four straight sides, going round: north, east, south, west. n: into how many pieces each is cut
const SIDES=[[[2383.1,2445.8],[2646.2,2480.5],76],[[2653.5,2486.2],[2654.7,2561.7],22],[[2648.2,2564.6],[2353.8,2524.9],84],[[2351.6,2520.5],[2378.3,2448.8],22]].map(([a,b,n])=>{let l=hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l];return {a,b,n,d,out:[d[1],-d[0]]}}),BEND=6
// the line that lies so many metres outside the water on each side, with corners of radius r
function round(off,r){
 let from=SIDES.map((s,i)=>[s.a[0]+s.out[0]*off[i],s.a[1]+s.out[1]*off[i]]),corner=SIDES.map((s,i)=>{ // where it meets the side before it
  let o=SIDES[(i+3)%4],[a,b]=from[(i+3)%4],[c,d]=from[i],k=o.d[0]*s.d[1]-o.d[1]*s.d[0],t=((c-a)*s.d[1]-(d-b)*s.d[0])/k;return [a+o.d[0]*t,b+o.d[1]*t]})
 let ring=[],ends=SIDES.map((s,i)=>{let o=SIDES[(i+3)%4],turn=Math.acos(clamp(o.d[0]*s.d[0]+o.d[1]*s.d[1],-1,1)),t=r*Math.tan(turn/2),[x,z]=corner[i];return {in:[x-o.d[0]*t,z-o.d[1]*t],out:[x+s.d[0]*t,z+s.d[1]*t],o,s,turn}})
 ends.forEach((e,i)=>{
  let c=[e.in[0]-e.o.out[0]*r,e.in[1]-e.o.out[1]*r],a0=Math.atan2(e.o.out[1],e.o.out[0])
  for(let k=0;k<BEND;k++){let a=a0+e.turn*k/BEND;ring.push([c[0]+r*cos(a),c[1]+r*sin(a)])}
  let to=ends[(i+1)%4].in,n=SIDES[i].n;for(let k=0;k<n;k++)ring.push([e.out[0]+(to[0]-e.out[0])*k/n,e.out[1]+(to[1]-e.out[1])*k/n])})
 return ring}
const KERB=round([13.4,14.3,11.5,14.6],8.5),EDGE=round([8.7,8.3,7.7,9.3],6.3),TOP=round([8,7.6,7,8.6],5.8),STEP=round([4.6,4.4,4,5],5),SHELF=round([3.9,3.7,3.4,4.3],4.9),WATER=round([0,0,0,0],4.5),UNDER=round([.6,.6,.6,.6],4.6),SHALLOW=round([-2.7,-2.7,-2.7,-2.7],4),BED=round([-6.5,-6.5,-6.5,-6.5],3)
const COUNT=KERB.length,spill=i=>i===106||i===107, // the two pieces of the east side with the spillway in them
 sideOf=i=>{for(let k=0;k<4;k++){let n=BEND+SIDES[k].n;if(i<n)return [k,Math.max(0,i-BEND)/SIDES[k].n,i<BEND];i-=n}} // which side a corner of the lines lies on, how far along it, and whether in the bend before it

// ---------------------------------------------------------------- from the path up or down to the land around
// A shoulder of grass where the land lies as high or lower. Where it lies higher, a bank that climbs no steeper than STEEP to
// the street, on a wall of stone where that is not enough.
const STEEP=.62,outer=round([14.4,15.3,12.5,15.6],9.3)
const wide=KERB.map(([x,z],i)=>{
 let dx=outer[i][0]-x,dz=outer[i][1]-z,room=clamp(Math.min(9,...[0,2,4,6].map(w=>w+roadAt(x+dx*w,z+dz*w)[0]))-3.3,.8,6.5),rise=w=>gnd(x+dx*w,z+dz*w)-L,w=.8
 while(w<room&&rise(w)>Math.max(.12,w*STEEP))w+=.1
 return Math.min(w,room)})
for(let turn=0;turn<3;turn++){let was=[...wide];was.forEach((_,i)=>{let near=[-2,-1,0,1,2].map(k=>was[(i+k+COUNT)%COUNT]);wide[i]=(Math.max(...near)+near.reduce((s,w)=>s+w,0)/5)/2})}
const RIM=KERB.map(([x,z],i)=>[x+(outer[i][0]-x)*wide[i],z+(outer[i][1]-z)*wide[i]]),land=RIM.map(q=>gnd(...q))
const wall=RIM.map((_,i)=>clamp(land[i]-L-wide[i]*STEEP,0,3)).map((h,i,all)=>{h=(all[(i+COUNT-1)%COUNT]+2*h+all[(i+1)%COUNT])/4;return h<.12?0:h}) // the height of the stone at its foot

// ---------------------------------------------------------------- surfaces
// concrete laid in bays, with its joints and what has run down it, and walls of sandstone blocks. uv: metres along and across
function surface(paint){
 let m=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,envMapIntensity:.45});m.customProgramCacheKey=()=>paint
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 vUp;varying vec3 vAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=position;vUp=uv;')
  s.fragmentShader='varying vec2 vUp;varying vec3 vAt;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n float far=length(cameraPosition-vAt),fine=exp(-far*.02);\n'+paint)}
 return m}
const slab=surface(`
 float bay=floor(vUp.x/4.6),u=fract(vUp.x/4.6)*4.6,joint=1.-smoothstep(.02,.07+far*.002,min(u,4.6-u)),run=fbm(vec2(vUp.x*1.7,vUp.y*.22+bay));
 diffuseColor.rgb*=(.9+.2*h21(vec2(bay,3.)))*(.82+.36*fbm(vAt.xz*.6+vAt.y))*(1.-.4*joint*mix(.5,1.,fine));
 diffuseColor.rgb*=mix(vec3(1.),vec3(.64,.63,.58),smoothstep(.5,.78,run)*.62)*(1.+(vn(vAt.xz*14.)-.5)*.16*fine);`)
const stone=surface(`
 float row=floor(vUp.y/.3),x=vUp.x+h21(vec2(row,1.))*.8,w=.55+.3*h21(vec2(row,7.));vec2 f=vec2(fract(x/w)*w,fract(vUp.y/.3)*.3);
 float seam=1.-smoothstep(.006,.03+far*.001,min(min(f.x,w-f.x),min(f.y,.3-f.y)));
 diffuseColor.rgb*=(.78+.36*h21(vec2(floor(x/w),row)))*(.8+.4*fbm(vec2(vUp.x+vAt.y,vUp.y)*2.3))*(1.-.42*seam*mix(.4,1.,fine));`)
// The strips between lines that follow each other from the outside inwards: [line, heights, colour]. Each has corners of its
// own, so that edges stay sharp. k: the size of the picture on it. tall: courses of stone, measured upwards.
function strips(material,lines,{k=0,far=3300,water,only,tall}={}){
 let p=[],c=[],uv=[],ix=[],along=[0],down=0,y=(h,i)=>Array.isArray(h)?h[i%COUNT]:h;for(let i=0;i<COUNT;i++)along.push(along[i]+hypot(TOP[(i+1)%COUNT][0]-TOP[i][0],TOP[(i+1)%COUNT][1]-TOP[i][1]))
 let put=([q,h,col],d)=>{let from=p.length/3,t=C3(col);for(let i=0;i<=COUNT;i++){let [x,z]=q[i%COUNT];p.push(x,y(h,i),z);c.push(t.r,t.g,t.b);uv.push(...k?[x/k,z/k]:[along[i],tall?y(h,i)-L+8:d])}return from}
 for(let j=1;j<lines.length;j++){let o=lines[j-1],n=lines[j],a0=put(o,down);down+=hypot(n[0][40][0]-o[0][40][0],n[0][40][1]-o[0][40][1],y(n[1],40)-y(o[1],40));let d0=put(n,down)
  for(let i=0;i<COUNT;i++)if(!only||only(i)){let a=a0+i,d=d0+i;ix.push(a,d,a+1,a+1,d,d+1)}}
 if(!ix.length)return
 let P=i=>[p[3*i],p[3*i+1],p[3*i+2]];for(let i=0;i<ix.length;i+=3){let t=[ix[i],ix[i+1],ix[i+2]].map(P),[A,B,C]=t;if((B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2])>1e-3&&!tall)floor(t.flat(),water)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere()
 let pieces=[],step=72;for(let from=0;from<ix.length;from+=step){let to=Math.min(ix.length,from+step),xs=[],zs=[];for(let i=from;i<to;i++){xs.push(p[3*ix[i]]);zs.push(p[3*ix[i]+2])} // for whoever walks there
  let x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);pieces.push([(x0+x1)/2,(z0+z1)/2,hypot(x1-x0,z1-z0)/2+1,from,to])}
 let o=place(new T.Mesh(g,material),far,pieces);o.castShadow=!!tall;return o}
const CONCRETE=0x6d6f72,PALE=0x838485,WET=0x4b4b47,MUD=0x43443a,SANDSTONE=0xab9470,LICHEN=0x858278,lawn=groundMaterial(GROUND[12]),tar=groundMaterial(GROUND[4])
lawn.color.multiply(new T.Color(1.25,.88,1.4)) // the lawns round it are drier than the usual one
const between=(a,b,t)=>a.map((q,i)=>[q[0]+(b[i][0]-q[0])*t,q[1]+(b[i][1]-q[1])*t])
hole(RIM,{wall:false,wet:WATER})
const trodden=i=>i>206&&i<220||i===109 // by the yard of the works and at the gate in the south-east there is tar instead
strips(lawn,[[RIM,land,0],[KERB,wall.map(h=>L+h),0]],{k:GROUND[12].k,only:i=>!trodden(i)})
strips(tar,[[RIM,land,0],[KERB,L,0]],{k:GROUND[4].k,only:trodden})
strips(stone,[[KERB,wall.map(h=>L+h),SANDSTONE],[KERB,L,SANDSTONE]],{tall:true,only:i=>wall[i]||wall[(i+1)%COUNT]})
strips(tar,[[KERB,L,0],[EDGE,L,0]],{k:GROUND[4].k})
strips(slab,[[EDGE,L,PALE],[EDGE,L+.1,PALE],[TOP,L+.1,PALE],[STEP,L-1.65,CONCRETE]],{only:i=>!spill(i)})
strips(slab,[[STEP,L-1.65,CONCRETE],[SHELF,L-1.7,PALE],[WATER,L-DEEP,0x65635a],[SHALLOW,L-DEEP-1.1,WET],[BED,L-DEEP-2.35,MUD]],{water:L-DEEP})
{ // the floor of the basin, and the water
 let o=sheet(),w=sheet(.95),tone=0x12343c,y=L-DEEP;o.band(o.ring(BED,y-2.35,C3(MUD)));o.floors(y);o.done(CITY.banks.earth,{far:3300,solid:true})
 let rings=[[UNDER,0],[WATER,.02],[SHALLOW,1.1],[BED,2.6]].map(([q,d])=>w.ring(q,y,tinted(tone,d),hides(d)));rings.forEach((r,i)=>rings[i+1]?w.band(r,rings[i+1]):w.band(r));w.done(still,{far:3300})}
{let edge=between(EDGE,TOP,.2);edge.forEach((q,i)=>{if(i%2===0)shore(q,edge[(i+2)%COUNT],.14)})} // cars stay on the path
KERB.forEach((q,i)=>{let n=(i+1)%COUNT,h=Math.min(wall[i],wall[n]);if(h>.3)solid(...q,...KERB[n],.05,false,false,L-1,L+h)}) // who comes down the bank drops off it


// ================================================================ what stands on it and round it, with the tools of city/landmarks.js
// Heights are above the sea here: level(0). Rows for the squares: `near` is drawn close to the player only, `standing` holds
// what can be seen from far off.
const {grid,at3,ahead,aside,up,face,box_,turned,hip,opening,mass,look,bar,words,level}=CITY.mason
const near=[],standing=[],STEEL=0xb4b8b6,PLASTER=0xe9e5da,IRON=0x3a3d3c
const by=(x,z,r,draw)=>near.push([x,z,r,()=>{level(0);draw()}])
// a row for the table of buildings that draws itself. open: nothing that shuts people or cars out. route: gets no drainpipe
const stand=(ring,floors,paint,draw,open)=>{let b=[floors,Math.round(Math.abs(area2(ring))),ring,'',999,open?'roof':'local'];b.paint=paint;b.open=b.route=!!open;b.draw=()=>{level(0);draw()};standing.push(b);return b}
const FLAT=[1,1,1,1] // for a piece that lies against another and needs no back
// an upright sheet from a to b that faces n. from: how far along the wall it begins, so that the stones run on past its ends
function pane(kind,a,b,y0,y1,n,colour,type=8,from=0){
 let l=hypot(b[0]-a[0],b[1]-a[1]),h=y1-y0,q=[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],uv=[[from,0],[from+l,0],[from+l,h],[from,h]].map(t=>[...t,from+l,h])
 if((b[0]-a[0])*n[1]<(b[1]-a[1])*n[0]){q.reverse();uv.reverse()}
 quad(store(kind,(a[0]+b[0])/2,(a[1]+b[1])/2),q,[n[0],0,n[1]],C3(colour),uv,FLAT,[type,.3,0,0])}

// ---------------------------------------------------------------- the wall and the railings on top of the bank
// A parapet of sandstone along the north and the upper part of both ends, and a steel railing along the rest, as photographed
const parapet=i=>{let [k,t,bend]=sideOf(i);return k===0||k===1&&(bend||t<.36)||k===3&&t>.62}
const HEAD=L+1.14,LINES=[.08,.92,-.05,1.05,.5].map(t=>between(EDGE,TOP,t)),run=[0];TOP.forEach((q,i)=>{let o=TOP[(i+1)%COUNT];run.push(run[i]+hypot(o[0]-q[0],o[1]-q[1]))})
const outOf=i=>{let a=TOP[i],b=TOP[(i+1)%COUNT],l=run[i+1]-run[i];return [(b[1]-a[1])/l,-(b[0]-a[0])/l]}
const gate=127 // the piece where the footbridge to the tower begins
const steel=(q,h=1.12,w=.06)=>box_('trim',grid(...q,1,0),0,0,L+.08,w,h,w,STEEL)
function edging(i){
 let j=(i+1)%COUNT,n=outOf(i),m=[-n[0],-n[1]],[A,B,C,D,M]=LINES,u=run[i]
 if(parapet(i)){
  pane('trim',A[i],A[j],L+.08,HEAD-.14,n,SANDSTONE,25,u);pane('trim',B[i],B[j],L+.08,HEAD-.14,m,SANDSTONE,25,u)
  pane('trim',C[i],C[j],HEAD-.14,HEAD,n,LICHEN,8,u);pane('trim',D[i],D[j],HEAD-.14,HEAD,m,LICHEN,8,u)
  let top=[C[i],C[j],D[j],D[i]].map(q=>[q[0],HEAD,q[1]]);face('trim',top,up,LICHEN,8,FLAT)
  for(let [e,o] of [[i,(i+COUNT-1)%COUNT],[j,j]])if(!parapet(o))box_('trim',grid(...M[e],-n[1],n[0]),0,0,L+.05,.8,1.3,.8,SANDSTONE,25),box_('trim',grid(...M[e],-n[1],n[0]),0,0,L+1.35,.92,.12,.92,LICHEN)}
 else if(spill(i))lattice([M[i][0],L+.06,M[i][1]],[M[j][0],L+.06,M[j][1]],STEEL)
 else if(i!==gate){steel(M[i]);pane('rail',M[i],M[j],L+.14,L+1.18,n,STEEL,17,u)}}
for(let i=0;i<COUNT;i+=12){let m=TOP[(i+6)%COUNT];by(...m,24,()=>{for(let k=i;k<Math.min(COUNT,i+12);k++)edging(k)})}
// a railing of crossed bars between two points, as on the bridges of that time
function lattice(a,b,colour,h=1.1,w=.05){
 let l=hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(1,Math.round(l/h/1.05)),P=(t,y)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+y,a[2]+(b[2]-a[2])*t]
 for(let y of [.06,h])bar(P(0,y),P(1,y),w*1.5,colour);for(let k=0;k<=n;k++)bar(P(k/n,0),P(k/n,h+.02),w*1.4,colour)
 for(let k=0;k<n;k++){bar(P(k/n,.06),P((k+1)/n,h),w,colour);bar(P(k/n,h),P((k+1)/n,.06),w,colour)}}

// ---------------------------------------------------------------- the valve tower and the footbridge to it
const TOWER=[2618.5,2534],START=LINES[3][gate].map((v,k)=>(v+LINES[3][gate+1][k])/2),DECK=L+.12
{const [x,z]=TOWER,l=hypot(x-START[0],z-START[1]),f=grid(...START,(z-START[1])/l,(START[0]-x)/l) // b runs out over the water
 const W=.78,END=l-2.3,WHITE=0xdedbd0,DARK=0x5d5548,SLATE=0x6d7174,BROWN=0x4a3b30,bed=L-DEEP-2.6
 const P=(a,b,y)=>at3(f,a,b,y),round=(r,n=16)=>Array.from({length:n},(_,i)=>[x+r*cos(i*2*PI/n),z+r*sin(i*2*PI/n)])
 const tower=stand(round(1.7,12),1,WHITE,()=>{
  turned('shell',x,z,[[2.8,bed],[2.62,L-1.75]],12,DARK,25);turned('shell',x,z,[[2.62,L-1.75],[2.62,L-1.6],[2.12,L-1.5]],12,LICHEN)
  turned('shell',x,z,[[2.12,L-1.6],[2.12,L-.5]],20,WHITE);turned('shell',x,z,[[2.12,L-.5],[3,L-.14],[3,DECK],[.02,DECK]],20,[LICHEN,LICHEN,0x9b978b])
  turned('shell',x,z,[[1.68,DECK],[1.68,L+3.2]],20,WHITE);turned('shell',x,z,[[1.68,L+3.05],[2.5,L+3.12]],20,WHITE);turned('shell',x,z,[[2.5,L+3.12],[2.5,L+3.24],[.1,L+5.05]],20,SLATE,11)
  turned('trim',x,z,[[.12,L+4.95],[.2,L+5.15],[.05,L+5.3],[.03,L+6]],8,SLATE);turned('trim',x,z,[[1.78,DECK],[1.78,DECK+.22],[1.68,DECK+.26]],20,LICHEN)
  let t0=Math.atan2(START[1]-z,START[0]-x);for(let k=0;k<8;k++){let t=t0+k*PI/4,n=[cos(t),sin(t)],r=k?1.665:1.66;k?opening(x+r*n[0],z+r*n[1],L+1.25,.34,1.25,...n,LICHEN,{glass:false,rim:.1,dark:0x20262a}):opening(x+r*n[0],z+r*n[1],DECK,.86,2.05,...n,LICHEN,{glass:false,rim:.12,dark:0x4c5a4c})}
  // the railing round the gallery, open towards the bridge
  let ring=round(2.88,20).map((_,i)=>{let t=t0+.29+i*(2*PI-.58)/19;return [x+2.88*cos(t),z+2.88*sin(t)]});ring.forEach((q,i)=>{box_('trim',grid(...q,1,0),0,0,DECK,.06,1.1,.06,BROWN);let o=ring[i+1];if(o){let m=[(q[0]+o[0])/2-x,(q[1]+o[1])/2-z],e=hypot(...m);pane('rail',q,o,DECK+.05,DECK+1.1,m.map(v=>v/e),BROWN,17,i*.9)}})});tower.route=true
 // the bridge: a deck of boards between two lattice girders, on two piers of stone
 const deck=[[-W,-.1],[W,-.1],[W,END],[-W,END]].map(q=>f.at(...q))
 stand(deck,1,BROWN,()=>{
  box_('shell',f,0,END/2-.05,DECK-.16,W*2,.16,END+.1,0x7d6d57);for(let s of [-1,1])box_('trim',f,s*W,END/2,DECK-.34,.12,.34,END,BROWN)
  for(let s of [-1,1])lattice(P(s*W,.1,DECK),P(s*W,END,DECK),BROWN)
  for(let b of [7.2,17.2]){box_('shell',f,0,b,bed,1.9,L-.75-bed,1,SANDSTONE,25);box_('shell',f,0,b,L-.75,2.2,.42,1.3,LICHEN)}
  // the locked gate at the bank, and the railing beside it
  for(let s of [-1,1])box_('trim',f,s*(W+.02),.05,L+.05,.12,2.1,.12,BROWN);let [a,b]=[f.at(-W,.05),f.at(W,.05)];pane('rail',a,b,DECK+.05,L+2,[f.uz,-f.ux],BROWN,17);bar(P(-W,.05,L+2),P(W,.05,L+2),.07,BROWN)
  let M=LINES[4];steel(M[gate]);for(let [q,s] of [[M[gate],1],[M[gate+1],-1]]){let e=f.at(s*(W+.02),.05);pane('rail',q,e,L+.14,L+1.18,outOf(gate),STEEL,17)}},true)
 CITY.basin.planks.add(...CITY.basin.box(deck),[deck,DECK]);{let g=round(3);CITY.basin.planks.add(...CITY.basin.box(g),[g,DECK])}}

// ---------------------------------------------------------------- walls that hold the land back
// Along a hollow, from a to b: upright on the inside, where n points, and with its top a little above the land behind it, so
// that nobody walks over the edge unawares. foot: the floor at both ends.
const THICK=.36
function breast(a,b,n,[f0,f1],over=.38,colour=SANDSTONE,type=25){
 let steps=Math.max(1,Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/3.5)),P=(t,out,y)=>[a[0]+(b[0]-a[0])*t-n[0]*out,y,a[1]+(b[1]-a[1])*t-n[1]*out],top=t=>{let [x,,z]=P(t,.7,0);return gnd(x,z)+over},low=t=>f0+(f1-f0)*t-.3
 for(let k=0;k<steps;k++){let s=k/steps,t=(k+1)/steps,[y,Y]=[top(s),top(t)]
  face('shell',[P(s,0,low(s)),P(t,0,low(t)),P(t,0,Y),P(s,0,y)],[n[0],0,n[1]],colour,type);face('shell',[P(s,THICK,y-over-.5),P(t,THICK,Y-over-.5),P(t,THICK,Y),P(s,THICK,y)],[-n[0],0,-n[1]],colour,type,FLAT)
  face('shell',[P(s,-.04,y),P(t,-.04,Y),P(t,THICK+.04,Y),P(s,THICK+.04,y)],up,LICHEN,8,FLAT);face('trim',[P(s,-.04,y-.1),P(t,-.04,Y-.1),P(t,-.04,Y),P(s,-.04,y)],[n[0],0,n[1]],LICHEN,8,FLAT)}}
const inward=(a,b,[x,z])=>{let l=hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,(a[0]-b[0])/l];return (x-a[0])*n[0]+(z-a[1])*n[1]<0?n.map(v=>-v):n} // which way is the point from the line
const bar_=(a,b,n)=>shore([a[0]-n[0]*.18,a[1]-n[1]*.18],[b[0]-n[0]*.18,b[1]-n[1]*.18],.18) // and cars stay on their side of it

// ---------------------------------------------------------------- the spillway
// Where the basin would run over, the water leaves by a sill in the east bank, under the path and down a channel of stone.
const SILL=L-1.42,CHANNEL=[[2669.6,2551.2],[2669.8,2558.2],[2684.6,2558],[2684.5,2551]],BED_=[L-1.55,L-1.55,L-2.3,L-2.3]
{const o=CITY.banks.tray(),{SOIL,DAMP}=CITY.banks,grey=C3(CONCRETE),dark=C3(0x15171a),wet=C3(WET),[a,b]=[106,108],out=[1,-.016]
 const at=(q,y,d=0)=>[q[0]+out[0]*d,y,q[1]+out[1]*d],S=STEP,T_=TOP
 const lay=(q,c,floor_=true)=>{o.face(q,c,up);if(floor_)for(let t of [[0,1,2],[0,2,3]])floor(t.flatMap(i=>q[i]))}
 lay([at(S[a],L-1.65),at(S[b],L-1.65),at(T_[b],SILL),at(T_[a],SILL)],grey);lay([at(T_[a],SILL),at(T_[b],SILL),at(T_[b],SILL,2.4),at(T_[a],SILL,2.4)],[wet,wet,dark,dark],false)
 o.face([at(T_[a],SILL,2.4),at(T_[b],SILL,2.4),at(T_[b],L,2.4),at(T_[a],L,2.4)],dark,[-1,0,0])
 for(let [k,s] of [[a,1],[b,-1]]){o.face([at(T_[k],L+.1),at(S[k],L-1.65),at(T_[k],SILL),at(T_[k],SILL)],grey,[0,0,s]);o.face([at(T_[k],L),at(T_[k],SILL),at(T_[k],SILL,2.4),at(T_[k],L,2.4)],[wet,wet,dark,dark],[0,0,s])}
 // the beam at the edge of the path and the boards on it
 let wood=CITY.banks.TIMBER;o.face([at(T_[a],L-.3),at(T_[b],L-.3),at(T_[b],L+.03),at(T_[a],L+.03)],CITY.basin.shade(wood,.7),[-1,0,0])
 let mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],n=42;for(let k=0;k<n;k++){let [s,t]=[(k+.04)/n,(k+.96)/n];o.face([at(mix(T_[a],T_[b],s),L+.03),at(mix(T_[a],T_[b],t),L+.03),at(mix(KERB[a],KERB[b],t),L+.03),at(mix(KERB[a],KERB[b],s),L+.03)],CITY.basin.shade(wood,.72+.36*hash(k,3)),up)}
 {let q=[T_[a],T_[b],KERB[b],KERB[a]].map(p=>at(p,L+.03));for(let t of [[0,1,2],[0,2,3]])floor(t.flatMap(i=>q[i]))}
 // the bottom of the channel, with a dark mouth at both ends
 lay(CHANNEL.map((q,i)=>[q[0],BED_[i],q[1]]),[DAMP,DAMP,grey,grey])
 let mouth=(p,q,y,h,k,w)=>{let m=[mix(p,q,.5-w),mix(p,q,.5+w)].map(v=>[v[0]+k,v[1]]);o.face([[m[0][0],y,m[0][1]],[m[1][0],y,m[1][1]],[m[1][0],y+h,m[1][1]],[m[0][0],y+h,m[0][1]]],dark,[k,0,0])}
 mouth(CHANNEL[0],CHANNEL[1],BED_[0],1,.03,.42);mouth(CHANNEL[3],CHANNEL[2],BED_[2],1.1,-.03,.16)
 let [x0,z0,x1,z1]=CITY.basin.box([...CHANNEL,S[a],S[b]]);o.pieces.push([(x0+x1)/2,(z0+z1)/2,hypot(x1-x0,z1-z0)/2+1,0,o.p.length/3]);o.done(true)
 hole(CHANNEL,{wall:false,wet:[]})
 let mid=[2677,2554.6],sides=CHANNEL.map((q,i)=>[q,CHANNEL[(i+1)%4],[BED_[i],BED_[(i+1)%4]]]);for(let [p,q] of sides)bar_(p,q,inward(p,q,mid))
 stand(CHANNEL,1,SANDSTONE,()=>{for(let [p,q,f] of sides)breast(p,q,inward(p,q,mid),f);for(let q of CHANNEL){let g=grid(...q,1,0),m=[Math.sign(q[0]-mid[0])*.18,Math.sign(q[1]-mid[1])*.18],y=gnd(q[0]+m[0]*4,q[1]+m[1]*4);box_('trim',g,m[0],m[1],y-.6,.56,1.1,.56,SANDSTONE,25);box_('trim',g,m[0],m[1],y+.5,.66,.1,.66,LICHEN)}},true)}

// ---------------------------------------------------------------- the lighting works
// The yard is cut level into the slope on its west and south side. Corners with a height lie on the floor of that cut, the
// others meet the land as it is.
const YARD=L+.08,CUT=[[2326.2,2477],[2322,2478.4,YARD+.4],[2318.4,2489.8,YARD],[2314.9,2500.6,YARD],[2314.3,2501,YARD],[2311.9,2507.7,YARD],[2316.3,2509.3,YARD],[2317.5,2509.6,YARD],[2328,2513.9,YARD],[2330.8,2517.6],[2333.4,2514.6],[2331.4,2510.6],[2334.6,2484.9],[2332,2481]]
{const ring=[],n=CUT.length;CUT.forEach((p,i)=>{let q=CUT[(i+1)%n],m=Math.max(1,Math.ceil(hypot(q[0]-p[0],q[1]-p[1])/1.6)),free=p[2]===undefined&&q[2]===undefined;for(let k=0;k<m;k++){let t=k/m,x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t,[a,b]=[p,q].map(e=>e[2]??gnd(e[0],e[1]));ring.push([x,free||!k&&p[2]===undefined?gnd(x,z)+.01:a+(b-a)*t,z])}})
 const g=new T.BufferGeometry(),ix=[],flat_=ring.map(q=>[q[0],q[2]]),k=GROUND[4].k
 for(let t of CITY.basin.flat(flat_)){let [a,b,c]=t.map(i=>ring[i]);if((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])<0)t.reverse();ix.push(...t);floor(t.flatMap(i=>ring[i]))}
 g.setAttribute('position',new T.Float32BufferAttribute(ring.flat(),3));g.setAttribute('uv',new T.Float32BufferAttribute(flat_.flatMap(q=>[q[0]/k,q[1]/k]),2));g.setIndex(ix);CITY.basin.facing(g).computeBoundingSphere()
 let s=g.boundingSphere;place(new T.Mesh(g,tar),1500,[[s.center.x,s.center.z,s.radius,0,ix.length]]);hole(CUT.map(q=>[q[0],q[1]]),{wall:false,wet:[]})
 const mid=[2323,2496],south=[2323,2508.6],held=[[0,1,mid],[1,2,mid],[2,3,mid],[3,4,mid],[6,7,south],[7,8,south],[8,9,south]].map(([i,j,m])=>{let [p,q]=[CUT[i],CUT[j]];return [p,q,inward(p,q,m),[p[2]??gnd(p[0],p[1]),q[2]??gnd(q[0],q[1])]]})
 for(let [p,q,m] of held)bar_(p,q,m)
 // a post at each corner, so that nobody looks behind the stones
 const posts=new Map;for(let [p,q,m] of held)for(let e of [p,q]){let o=posts.get(e+'')||[e,0,0];o[1]-=m[0];o[2]-=m[1];posts.set(e+'',o)}
 stand([[2318,2478],[2328,2478],[2331,2517],[2312,2509]],1,PLASTER,()=>{for(let [p,q,m,f] of held)breast(p,q,m,f,.3,0xb5a98f)
  for(let [[x,z],u,v] of posts.values()){let l=hypot(u,v),g=grid(x+u/l*.16,z+v/l*.16,-v/l,u/l),y=gnd(x+u/l*.7,z+v/l*.7);box_('trim',g,0,0,YARD-.4,.5,y+.42-YARD+.4,.5,0xb5a98f,25);box_('trim',g,0,0,y+.42,.58,.09,.58,LICHEN)}},true)}
const WORKS=grid(2334.85,2483.5,.9348,.3551),A=7.75,B=27.2 // a along the front that faces the entrance, b towards the avenue
stand([[-A,0],[A,0],[A,B],[-A,B]].map(q=>WORKS.at(...q)),2,PLASTER,()=>{
 level(YARD);const f=WORKS,E=5.2,R=8.9,IRON_=0x7f8d99,WHITE=0xf0ede4,STONE=0xcfc9ba,GREEN=0x3f5247,rise=(R-E)/A,CROSS=13.4
 // the long sides: pilasters, and an arched window between each two
 let w=mass(f,-A,A,0,B,-3,E,PLASTER,{top:null,sides:[2,3]});for(let i of [2,3]){let {g,l,nx,nz}=w[i];for(let k=1;k<9;k++)box_('trim',g,(k/9-.5)*(l-.5),-.08,-1,.5,E+.85,.34,WHITE)
  for(let k=0;k<9;k++){let [x,z]=g.at(((k+.5)/9-.5)*(l-.5),0);opening(x,z,1.15,1.3,2.75,nx,nz,STONE,{nxw:2,nyw:5,bar:0xdfe0d8,rim:.16})}box_('trim',g,0,-.12,E-.28,l,.22,.42,STONE);box_('trim',g,0,-.06,.02,l,.5,.2,STONE)}
 // one roof of iron, with a white wall on its ridge and one across the middle
 for(let s of [-1,1])for(let [b0,b1] of [[.4,CROSS],[CROSS,B-.4]])face('shell',[at3(f,s*(A+.32),b0,E-.13),at3(f,s*(A+.32),b1,E-.13),at3(f,0,b1,R),at3(f,0,b0,R)],[f.ux*s*rise,1,f.uz*s*rise],IRON_,21)
 box_('shell',f,0,B/2,R-.7,.48,1.35,B-.8,WHITE)
 for(let s of [-1,1]){let P=(a,b,y)=>at3(f,s*a,b,y),e=E-A*0;for(let [b,n] of [[CROSS-.24,-1],[CROSS+.24,1]])face('shell',[P(0,b,R-.4),P(A+.1,b,e-.5),P(A+.1,b,e+.62),P(0,b,R+.65)],ahead(f,n),WHITE);face('shell',[P(0,CROSS-.24,R+.65),P(A+.1,CROSS-.24,e+.62),P(A+.1,CROSS+.24,e+.62),P(0,CROSS+.24,R+.65)],up,WHITE);face('trim',[P(A+.1,CROSS-.24,e-.5),P(A+.1,CROSS+.24,e-.5),P(A+.1,CROSS+.24,e+.62),P(A+.1,CROSS-.24,e+.62)],aside(f,s),WHITE)}
 // both ends: a gable in steps with the year of the building, and three round arches
 for(let [side,b] of [[0,0],[1,B]]){let g=look(f,0,b,side),n=[g.uz,-g.ux]
  for(let [wide,y0,y1] of [[2*A+.5,-3,E+1.05],[11.6,E+1.05,E+2.35],[7.8,E+2.35,E+3.7],[4.2,E+3.7,E+5]]){box_('shell',g,0,.32,y0,wide,y1-y0,.72,PLASTER);box_('trim',g,0,.32,y1,wide+.24,.18,.96,WHITE)}
  for(let s of [-1,1])box_('trim',g,s*(A-.05),-.12,-1,.75,E+1.95,.3,WHITE)
  box_('trim',g,0,-.12,E-.25,2*A,.26,.34,STONE);box_('trim',g,0,-.09,.02,2*A,.6,.22,STONE)
  for(let a of [-4.75,4.75])opening(...g.at(a,-.05),1,2.5,3.35,...n,STONE,{nxw:4,nyw:6,bar:0xdfe0d8,rim:.24})
  opening(...g.at(0,-.05),.02,3.1,4.6,...n,STONE,{nxw:5,nyw:7,bar:0xdfe0d8,rim:.28});for(let s of [-1,1]){box_('trim',g,s*.76,-.17,.02,1.46,2.9,.1,GREEN);box_('trim',g,s*.16,-.24,1.25,.05,.32,.05,0x1d1f1e)}box_('trim',g,0,-.17,2.92,3.1,.14,.14,WHITE)
  opening(...g.at(0,-.05),E+2.62,.95,.95,...n,STONE,{nxw:2,nyw:2,rim:.16});words('A.D. 1894',g,0,E+4.3,3.1,.62,'#66635a')}})
// the hut in the corner of the yard, half in the bank
const HUT=[[2314.3,2501],[2318.7,2502.7],[2316.3,2509.3],[2311.9,2507.7]]
stand(HUT,1,0xf0efea,()=>{level(YARD);let [a,b]=HUT,g=grid((a[0]+b[0])/2,(a[1]+b[1])/2,b[0]-a[0],b[1]-a[1]),W=hypot(b[0]-a[0],b[1]-a[1]),D=7.02
 mass(g,-W/2,W/2,0,D,-.5,4,0xefece2,{top:0xe9e9e6});box_('trim',g,0,D/2,3.95,W+.3,.22,D+.3,0xf4f3ef);opening(...g.at(.6,0),0,1,2.15,g.uz,-g.ux,0xcfc9ba,{round:false,glass:false,dark:0x3f5247,rim:.1});opening(...g.at(-1.1,0),1.2,.8,.8,g.uz,-g.ux,0xcfc9ba,{round:false,nxw:2,nyw:1,rim:.1})})
// what is left of the house next door: four walls without a roof, and two beams that lie on them
const RUIN=grid(2354,2460.9,.9348,.3551)
stand([[-3.6,0],[3.6,0],[3.6,8.2],[-3.6,8.2]].map(q=>RUIN.at(...q)),1,0xb7a88f,()=>{const g=RUIN,D=.17;level(gnd(...g.at(0,4)))
 // a wall in line with a or b: how high it still stands, from one end to the other. 0 is a gap
 let run_=(along,c,from,to,tops,colour,type)=>{let n=tops.length-1,P=(t,o,y)=>{let v=from+(to-from)*t/n;return along?at3(g,v,c+o,y):at3(g,c+o,v,y)},out=s=>along?ahead(g,s):aside(g,s),end=s=>along?aside(g,s):ahead(g,s)
  for(let i=0;i<n;i++){let [y,Y]=[tops[i],tops[i+1]];if(!y||!Y)continue
   for(let s of [-1,1])face('shell',[P(i,s*D,-.5),P(i+1,s*D,-.5),P(i+1,s*D,Y),P(i,s*D,y)],out(s),colour,type);face('shell',[P(i,-D,y),P(i+1,-D,Y),P(i+1,D,Y),P(i,D,y)],up,0x9c8d78,20,FLAT)
   for(let [k,h,m,s] of [[i,y,i-1,-1],[i+1,Y,i+2,1]])if(!tops[m])face('trim',[P(k,-D,-.5),P(k,D,-.5),P(k,D,h),P(k,-D,h)],end(s),0x9c8d78,20,FLAT)}}
 run_(true,.17,-3.6,3.6,[3.3,3.4,3.1,0,.9,1,0,3,3.4,3.2],0x9f937f,20);run_(true,8.03,-3.6,3.6,[2.3,2.6,3,2.7,0,1,.8,1.6,2.4],0xb09a80,20);run_(false,-3.43,.17,8.03,[3.3,2.9,2.7,0,.9,.9,0,2.4,2.8,2.3],0x998c77,20);run_(false,3.43,.17,8.03,[3.2,3.5,3.6,3.1,0,1,1.4,2.2,2.4],0x9f937f,20);run_(false,.4,.4,5.8,[2.7,2.2,1.4,0,1.1,1.7],0xa88f78,20)
 for(let [b,y,Y] of [[1.2,2.36,3],[2.3,1.64,2.9]])bar(at3(g,.4,b,y),at3(g,3.4,b,Y),.14,0x6b4430)},true)
// the store of the gardeners by the gate of De Waal Park, where the fence of the reservoir ends
stand([[2676,2415],[2680.5,2415],[2680.5,2422],[2676,2422]],1,0xd9d3c4,()=>{
 let f=grid(2678.25,2415,1,0),y=Math.max(...[[2676,2415],[2680.5,2415],[2680.5,2422],[2676,2422]].map(q=>gnd(...q)))+.12;level(y);mass(f,-2.25,2.25,0,7,-1.6,2.75,0xd9d3c4,{top:null});hip(f,-2.55,2.55,-.3,7.3,2.7,1.5,0x858a8c,10)
 opening(...f.at(0,0),0,.95,2.1,0,-1,LICHEN,{round:false,glass:false,dark:0x3d4a42,rim:.1});for(let b of [2,5])for(let s of [-1,1])opening(...f.at(s*2.25,b),1.1,1,1,s,0,LICHEN,{round:false,nxw:2,nyw:2,rim:.1})})
// a shed of grey sheet in the yard of the neighbours
stand([[2347.9,2470.3],[2351,2471.4],[2349.8,2474.6],[2346.7,2473.5]],1,0x8d9594,()=>{let f=grid(2349.45,2470.85,3.1,1.1);level(gnd(...f.at(0,1.7)));mass(f,-1.65,1.65,0,3.4,-.3,2.35,0x8d9594,{type:21,top:0x9aa19f});opening(...f.at(0,3.4),0,1.1,2,-f.uz,f.ux,0x7b8382,{round:false,glass:false,dark:0x6d7675,rim:.06})}).route=true

// ---------------------------------------------------------------- walls, fences and gates
// Along both streets a foot of stone with thin bars on it, steel pales along Upper Orange Street, a low wall towards the
// neighbours. Cars and people get in at the gate by the works, people also at the south-east corner. On the north side the
// grounds lie open to De Waal Park. The gates stand open, as all in the game.
const K=CITY.kit([0,0],[1,0],{sparse:1}),runs=[],BLACK=0x23282a
const LOW=['wall',{h:1.1,col:0xe6e0d0,t:.3}],BARS=['bars',{h:2,foot:.55,wall:0xd0c8b6,col:BLACK,piers:6}],PALES=['bars',{h:2.2,col:0x9aa2a0,piers:3}],GREEN=['bars',{h:2.1,col:0x3f5f47,piers:3}],WHITE_=['bars',{h:1.15,col:0xe9e8e2,piers:2}]
// corners [x, z, what begins there]: a look goes on until the next one is named, null leaves a way through
function fence(...corners){
 let line=[],look_=null
 corners.forEach(([x,z,as],i)=>{
  if(as!==undefined)look_=as;let q=corners[i+1];if(!q)return line.push([x,z]);if(!look_)return line.push([x,z,'open'])
  let n=Math.ceil(hypot(q[0]-x,q[1]-z)/24);for(let k=0;k<n;k++)line.push([x+(q[0]-x)*k/n,z+(q[1]-z)*k/n,...look_]) // short pieces, so that only those near the player are drawn
  runs.push([x,z,...q])})
 for(let [p,r,draw] of K.parts(line))near.push([p[0],p[1],r+2,draw])}
const leaf=(a,b,h,col=BLACK)=>near.push([(a[0]+b[0])/2,(a[1]+b[1])/2,4,()=>K.stretch(a,b,'gate',{type:17,col,h})]) // the gate, one side of it, pushed open
fence([2354.63,2479.1,LOW],[2326.3,2468.4],[2327.8,2471.2,null],[2326.2,2477,LOW],[2323.4,2476,BARS],[2320.6,2477.4],[2316.4,2490],[2309.6,2510],[2303,2529],[2305,2537],[2320,2539.2],[2686.4,2588.2],[2689,2585.4],[2689.3,2580,PALES],[2689.24,2578.7,null],[2689.16,2576.9,PALES],[2688.5,2560],[2687.5,2530],[2686.4,2500],[2685.3,2470],[2684,2440],[2683.3,2422.3],[2680.5,2422])
leaf([2327.8,2471.2],[2330.6,2472],1.8);leaf([2326.2,2477],[2329,2477.8],1.8);leaf([2689.16,2576.9],[2687.5,2577.05],2,0x9aa2a0)
fence([2353.02,2483.45,WHITE_],[2339.93,2518.6],[2331.2,2517.6],[2327.9,2514.1],[2317.4,2509.8],[2316.3,2509.3]) // between the path and the yard
// round the lower reservoir, from one corner of the house to the other, as mapped
fence([2551.1,2091.6,GREEN],[2562.4,2098.2],[2650.3,2107.9],[2657,2104.2],[2660.8,2099.3],[2663,2094.2],[2663.9,2089.3],[2663.6,2072.2],[2661.8,2029.1],[2660.9,2019.6],[2658.2,2012.1],[2653.5,2005],[2649.1,2000.8],[2644.3,1997.3],[2642.9,1996.6,null],[2639.8,1995,GREEN],[2638.2,1994.2],[2632.7,1992.6],[2626.5,1991.9],[2531.9,1980.9],[2531,1981.1,null],[2527.6,1981.8,GREEN],[2523.5,1982.6],[2517.1,1985.4],[2511,1988.8],[2505.6,1993.9],[2501.6,2000.2],[2499.2,2006.3],[2497.6,2013.3],[2496.7,2018.8],[2497.5,2024.3],[2499.2,2030.9],[2502.6,2037.3],[2508.3,2044.8],[2532.8,2071.2],[2531.8,2078.9])
leaf([2642.9,1996.6],[2642.1,1998.2],2,0x3f5f47);leaf([2639.8,1995],[2639,1996.6],2,0x3f5f47);leaf([2531,1981.1],[2531.4,1982.7],2,0x3f5f47);leaf([2527.6,1981.8],[2528,1983.4],2,0x3f5f47)
const close=(x,z,r)=>runs.some(([a,b,c,d])=>{let t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);return hypot(a+(c-a)*t-x,b+(d-b)*t-z)<r})

// ---------------------------------------------------------------- the hut in the lower reservoir
// A small house of concrete over the outlet, on a footbridge from the north bank
{const top=CITY.ponds.find(p=>p.name==='Lower Molteno Reservoir').level+.22,f=grid(2566.2,1988.9,.993,.12),END=9.6,GREY=0xaaa79c,W=.6 // b runs out over the water
 const deck=[[-W,0],[W,0],[W,END],[-W,END]].map(q=>f.at(...q)),house=[[-1.6,END],[1.6,END],[1.6,END+3.2],[-1.6,END+3.2]].map(q=>f.at(...q))
 stand(house,1,GREY,()=>{level(top);mass(f,-1.6,1.6,END,END+3.2,-4.4,2.6,GREY,{top:0x8d8c86});box_('trim',f,0,END+1.6,2.5,3.6,.18,3.6,0x9c998f);opening(...f.at(0,END),0,.95,2.05,f.uz,-f.ux,LICHEN,{round:false,glass:false,dark:0x4d5b52,rim:.08});for(let s of [-1,1])opening(...f.at(s*1.6,END+1.6),1.2,.9,.7,s*f.ux,s*f.uz,LICHEN,{round:false,nxw:3,nyw:1,rim:.08})}).route=true
 stand(deck,1,GREY,()=>{level(top);box_('shell',f,0,END/2,-.2,W*2,.2,END,0x9a978d);box_('shell',f,0,END*.55,-4.4,.5,4.2,.4,GREY);for(let s of [-1,1]){let [a,b]=[f.at(s*(W-.04),.05),f.at(s*(W-.04),END-.05)];pane('rail',a,b,.05,1.05,[f.ux,f.uz],0x8f9695,17);for(let k=0;k<=4;k++)box_('trim',f,s*(W-.04),.1+k*(END-.2)/4,0,.05,1.08,.05,0x8f9695)}},true)
 for(let p of [deck])CITY.basin.planks.add(...CITY.basin.box(p),[p,top])}

// ---------------------------------------------------------------- palms, benches and paths
// Feather palms stand along both sides. On the bank the grass lies lower than the land that the trees go by, so there the
// trunk gets a piece below.
const palms=[],alongN=[[2402,2431],[2496,2440],[2604,2455],[2641,2460.5]]
for(let x of [2402,2410,2420,2435,2443,2451,2458,2466,2474,2481,2488,2496,2509,2517,2532,2561,2568,2576,2583,2590,2597,2604,2611,2618,2625,2633,2641]){let i=alongN.findIndex((q,i)=>i&&x<=q[0]),[a,b]=[alongN[Math.max(1,i)-1],alongN[Math.max(1,i)]];palms.push([x,b[1]-(b[1]-a[1])*(b[0]-x)/(b[0]-a[0])])}
{const s=SIDES[2];for(let [x,z] of [[2386,2540],[2421,2547],[2433,2551],[2442,2550.5],[2450,2554.5],[2482,2556.5],[2533,2561],[2548,2563.5],[2565,2566],[2581,2568],[2597,2570],[2614,2572.5],[2630.5,2575],[2647.5,2576.5],[2663,2579]]){let more=Math.max(0,12.4-((x-s.a[0])*s.out[0]+(z-s.a[1])*s.out[1]));palms.push([x+s.out[0]*more,z+s.out[1]*more])}}
palms.push([2313.5,2522]);const TREES=palms.map(([x,z])=>[x,z,1,7+2.2*hash(x,z)])
for(let [x,z] of palms){let under=gnd(x,z)-CITY.river(x,z,gnd(x,z));if(under>.04)near.push([x,z,2,()=>shape(stem,0xffffff,x,-(under+.3)/2,z,.6,under+.32,.6)])}
TREES.push([2330.5,2466.8,0,7,6.2],[2335.3,2468.3,0,6.4,5.8]) // by the wall of the works
{const p=CITY.ponds.filter(p=>/^Lower Molteno/.test(p.name)),door=[2566.2,1988.9] // low bushes round the basins of the lower reservoir
 for(let {rim} of p){let c=rim.reduce((s,q)=>[s[0]+q[0]/rim.length,s[1]+q[1]/rim.length],[0,0]);CITY.basin.finer(rim,2.7).forEach(([x,z],i)=>{let l=hypot(x-c[0],z-c[1]),k=hash(x,z),o=1+.5*k,X=x+(x-c[0])/l*o,Z=z+(z-c[1])/l*o;if(k>.2&&hypot(X-door[0],Z-door[1])>2.6&&!close(X,Z,1.4)&&!CITY.inPond(X,Z))TREES.push([X,Z,7,.9+.7*k,1.5+.9*k])})}}
const seat=(x,z,r)=>near.push([x,z,2,()=>toppling('bench',x,z,()=>{for(let [y,o,h,d] of [[.45,0,.08,.5],[.8,-.25,.4,.06]])box(0xe6e4dc,x+o*sin(r),y,z+o*cos(r),1.7,h,d,0,r);for(let s of [-.7,.7])box(0x5a5f60,x+s*cos(r),.22,z-s*sin(r),.08,.44,.45,0,r);furniture.push([x,z,x,z,.4,false])})])
seat(2447.7,2439,-.13);seat(2507.7,2446.7,-.13);seat(2671.5,2531,-PI/2)
// what is laid on the ground round the basin: tar round the works and up to the gates, grass over the old course of the spillway
const from=(a,b)=>RIM.slice(a,b+1),PAVED=[
 [4,[[2326.3,2468.4],[2350.9,2477.7],...from(209,217).reverse(),RIM[208],[2333.9,2517.9],[2331.2,2517.6],...[9,10,11,12,13,0].map(i=>CUT[i].slice(0,2)),[2327.8,2471.2]]],
 [4,[[2321.4,2467.2],[2326.3,2468.4],[2327.8,2471.2],[2326.2,2477],[2323.4,2476],[2318.5,2475.6]]],
 [4,[[2326.3,2468.4],[2325.6,2467.4],[2328.4,2459.6],[2342.4,2464.6],[2347.4,2467.2],RIM[220],RIM[219],RIM[218],[2350.9,2477.7]]],
 [4,[RIM[109],[2678,2570.4],[2676.6,2572.8],RIM[110]]],[4,[[2678,2570.4],[2690.6,2576.8],[2690.6,2579],[2676.6,2572.8]]],
 [7,[[2675,2558.14],[2684.6,2558],[2686,2558],[2686,2560.5],[2684.4,2560.1]]],[7,[[2684.55,2551],[2686,2551],[2686,2558],[2684.65,2558]]]]
const GROUNDS=[[2354.6,2479.1],[2326.3,2468.4],[2327.8,2471.2],[2326.2,2477],[2320.6,2477.4],[2309.6,2510],[2303,2529],[2305,2537],[2320,2539.2],[2686.4,2588.2],[2689.1,2585],[2687.5,2530],[2683.3,2422.3],[2641,2460],[2496,2440],[2380,2430]],
 ROOTS=[...[[2350.9,2477.7],...from(209,217).reverse(),RIM[208],[2331.2,2517.6],[2311.9,2507.7],[2318.4,2489.8],[2322,2478.4],[2321,2468]]] // nothing grows in the yard

// ---------------------------------------------------------------- handed to the squares as they load
// The garden walls that the tables put there go, and the trees and cars in the way of a fence, a palm or the yard
const paved=PAVED.flatMap(([layer,p])=>CITY.basin.flat(p).map(t=>[layer,t.map(i=>p[i])]))
CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||i<4||i>5||j<3||j>5||data.molteno)return
 data.molteno=true
 let mine=(x,z)=>Math.floor(x/500)===i&&Math.floor(z/500)===j,middle=p=>{let [x0,z0,x1,z1]=CITY.basin.box(p);return [(x0+x1)/2,(z0+z1)/2]}
 ;(data.local??=[]).push(...near.filter(r=>mine(r[0],r[1])));data.B.push(...standing.filter(b=>mine(...middle(b[2]))))
 data.walls=data.walls?.filter(([x,z])=>!close(x,z,2.2)&&!inside(x,z,GROUNDS));data.cars=data.cars?.filter(([x,z])=>!close(x,z,2.2)&&!inside(x,z,ROOTS))
 data.trees=[...(data.trees||[]).filter(([x,z])=>!close(x,z,1.25)&&!inside(x,z,ROOTS)&&!palms.some(q=>hypot(q[0]-x,q[1]-z)<3.4)&&!standing.some(b=>inside(x,z,b[2]))),...TREES.filter(r=>mine(r[0],r[1])&&!close(r[0],r[1],r[2]===7?1:.5))]
 CITY.carve(data.ground,[i*500,j*500,i*500+500,j*500+500],paved)
 for(let [x,z,roof] of [[2338,2452.6,0x74828d],[2541,2085,0xaba596]]){let b=data.B.find(b=>inside(x,z,b[2]));if(b)b.roof=roof}})
}
