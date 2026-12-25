// The Molteno Reservoir in Oranjezicht, 1881: the basin with its concrete banks, the path round it, the valve tower with its
// footbridge, the spillway, the walls, railings and fences, the palms, and the Graaff Electric Lighting Works of 1895, the
// first power station of the city. Below it the Lower Molteno Reservoir with its wall, fence and hut.
// The water's edge, the path, the works, the fence of the lower one and the gates are on the map. The rest was set out from
// aerial pictures and photographs, none of which are in the game, so heights and widths are estimates.
// The basin is a set of closed lines round the water, all with the same corners, and the surfaces between them.
{
const {hole,floor,sheet,place,still,hides,tinted}=CITY.basin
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
 diffuseColor.rgb*=mix(vec3(1.),vec3(.62,.6,.52),smoothstep(.5,.78,run)*.7)*(1.+(vn(vAt.xz*14.)-.5)*.16*fine);`)
const stone=surface(`
 float row=floor(vUp.y/.3),x=vUp.x+h21(vec2(row,1.))*.8,w=.55+.3*h21(vec2(row,7.));vec2 f=vec2(fract(x/w)*w,fract(vUp.y/.3)*.3);
 float seam=1.-smoothstep(.006,.03+far*.001,min(min(f.x,w-f.x),min(f.y,.3-f.y)));
 diffuseColor.rgb*=(.68+.55*h21(vec2(floor(x/w),row)))*(.8+.4*fbm(vec2(vUp.x+vAt.y,vUp.y)*2.3))*(1.-.42*seam*mix(.4,1.,fine));`)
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
const CONCRETE=0x807e77,PALE=0x94918a,WET=0x56544a,MUD=0x43443a,SANDSTONE=0xa08660,LICHEN=0x858278,lawn=groundMaterial(GROUND[12]),tar=groundMaterial(GROUND[4])
lawn.color.multiply(new T.Color(1.25,.88,1.4)) // the lawns round it are drier than the usual one
const between=(a,b,t)=>a.map((q,i)=>[q[0]+(b[i][0]-q[0])*t,q[1]+(b[i][1]-q[1])*t])
hole(RIM,{wall:false,wet:WATER})
strips(lawn,[[RIM,land,0],[KERB,wall.map(h=>L+h),0]],{k:GROUND[12].k})
strips(stone,[[KERB,wall.map(h=>L+h),SANDSTONE],[KERB,L,SANDSTONE]],{tall:true,only:i=>wall[i]||wall[(i+1)%COUNT]})
strips(tar,[[KERB,L,0],[EDGE,L,0]],{k:GROUND[4].k})
strips(slab,[[EDGE,L,PALE],[EDGE,L+.1,PALE],[TOP,L+.1,PALE],[STEP,L-1.65,CONCRETE]],{only:i=>!spill(i)})
strips(slab,[[STEP,L-1.65,CONCRETE],[SHELF,L-1.7,PALE],[WATER,L-DEEP,0x65635a],[SHALLOW,L-DEEP-1.1,WET],[BED,L-DEEP-2.35,MUD]],{water:L-DEEP})
{ // the floor of the basin, and the water
 let o=sheet(),w=sheet(.95),tone=0x12343c,y=L-DEEP;o.band(o.ring(BED,y-2.35,C3(MUD)));o.floors(y);o.done(CITY.banks.earth,{far:3300,solid:true})
 let rings=[[UNDER,0],[WATER,.02],[SHALLOW,1.1],[BED,2.6]].map(([q,d])=>w.ring(q,y,tinted(tone,d),hides(d)));rings.forEach((r,i)=>rings[i+1]?w.band(r,rings[i+1]):w.band(r));w.done(still,{far:3300})}
{let edge=between(EDGE,TOP,.2);edge.forEach((q,i)=>{if(i%2===0)solid(...q,...edge[(i+2)%COUNT],.14,false)})} // cars stay on the path
KERB.forEach((q,i)=>{let n=(i+1)%COUNT;if(wall[i]>.3&&wall[n]>.3)solid(...q,...KERB[n],.05,false)})


// ================================================================ what stands on it and round it, with the tools of city/landmarks.js
// Heights are above the sea here: level(0). Rows for the squares: `near` is drawn close to the player only, `standing` holds
// what can be seen from far off.
const {grid,at3,ahead,aside,up,face,box_,turned,opening,mass,look,bar,words,level}=CITY.mason
const near=[],standing=[],STEEL=0xb4b8b6,PLASTER=0xe9e5da,IRON=0x3a3d3c
const by=(x,z,r,draw)=>near.push([x,z,r,()=>{level(0);draw()}])
// a row for the table of buildings that draws itself. open: nothing that shuts people or cars out
const stand=(ring,floors,paint,draw,open)=>{let b=[floors,Math.round(Math.abs(area2(ring))),ring,'',999,open?'roof':'local'];b.paint=paint;b.open=!!open;b.draw=()=>{level(0);draw()};standing.push(b);return b}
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
 stand(round(1.7,12),1,WHITE,()=>{
  turned('shell',x,z,[[2.8,bed],[2.62,L-1.75]],12,DARK,25);turned('shell',x,z,[[2.62,L-1.75],[2.62,L-1.6],[2.12,L-1.5]],12,LICHEN)
  turned('shell',x,z,[[2.12,L-1.6],[2.12,L-.5]],20,WHITE);turned('shell',x,z,[[2.12,L-.5],[3,L-.14],[3,DECK],[.02,DECK]],20,[LICHEN,LICHEN,0x9b978b])
  turned('shell',x,z,[[1.68,DECK],[1.68,L+3.2]],20,WHITE);turned('shell',x,z,[[1.68,L+3.05],[2.5,L+3.12]],20,WHITE);turned('shell',x,z,[[2.5,L+3.12],[2.5,L+3.24],[.1,L+5.05]],20,SLATE,11)
  turned('trim',x,z,[[.12,L+4.95],[.2,L+5.15],[.05,L+5.3],[.03,L+6]],8,SLATE);turned('trim',x,z,[[1.78,DECK],[1.78,DECK+.22],[1.68,DECK+.26]],20,LICHEN)
  let t0=Math.atan2(START[1]-z,START[0]-x);for(let k=0;k<8;k++){let t=t0+k*PI/4,n=[cos(t),sin(t)],r=k?1.665:1.66;k?opening(x+r*n[0],z+r*n[1],L+1.25,.34,1.25,...n,LICHEN,{glass:false,rim:.1,dark:0x20262a}):opening(x+r*n[0],z+r*n[1],DECK,.86,2.05,...n,LICHEN,{glass:false,rim:.12,dark:0x4c5a4c})}
  // the railing round the gallery, open towards the bridge
  let ring=round(2.88,20).map((_,i)=>{let t=t0+.29+i*(2*PI-.58)/19;return [x+2.88*cos(t),z+2.88*sin(t)]});ring.forEach((q,i)=>{box_('trim',grid(...q,1,0),0,0,DECK,.06,1.1,.06,BROWN);let o=ring[i+1];if(o){let m=[(q[0]+o[0])/2-x,(q[1]+o[1])/2-z],e=hypot(...m);pane('rail',q,o,DECK+.05,DECK+1.1,m.map(v=>v/e),BROWN,17,i*.9)}})})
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

// ---------------------------------------------------------------- handed to the squares as they load
CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||i<4||i>5||j<3||j>5||data.molteno)return
 data.molteno=true
 let mine=(x,z)=>Math.floor(x/500)===i&&Math.floor(z/500)===j,middle=p=>{let [x0,z0,x1,z1]=CITY.basin.box(p);return [(x0+x1)/2,(z0+z1)/2]}
 ;(data.local??=[]).push(...near.filter(r=>mine(r[0],r[1])));data.B.push(...standing.filter(b=>mine(...middle(b[2]))))})
}
