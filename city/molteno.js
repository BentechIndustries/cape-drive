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
const COUNT=KERB.length,sideOf=i=>{for(let k=0;k<4;k++){let n=BEND+SIDES[k].n;if(i<n)return [k,Math.max(0,i-BEND)/SIDES[k].n,i<BEND];i-=n}} // which side a corner of the lines lies on, how far along it, and whether in the bend before it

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
const CONCRETE=0xb3afa4,PALE=0xc4c0b4,WET=0x6f6e60,MUD=0x4a4a3a,SANDSTONE=0xa98a5c,LICHEN=0x9a968a,lawn=groundMaterial(GROUND[12]),tar=groundMaterial(GROUND[4])
const between=(a,b,t)=>a.map((q,i)=>[q[0]+(b[i][0]-q[0])*t,q[1]+(b[i][1]-q[1])*t])
hole(RIM,{wall:false,wet:WATER})
strips(lawn,[[RIM,land,0],[KERB,wall.map(h=>L+h),0]],{k:GROUND[12].k})
strips(stone,[[KERB,wall.map(h=>L+h),SANDSTONE],[KERB,L,SANDSTONE]],{tall:true,only:i=>wall[i]||wall[(i+1)%COUNT]})
strips(tar,[[KERB,L,0],[EDGE,L,0]],{k:GROUND[4].k})
strips(slab,[[EDGE,L,PALE],[EDGE,L+.1,PALE],[TOP,L+.1,PALE],[STEP,L-1.65,CONCRETE],[SHELF,L-1.7,PALE],[WATER,L-DEEP,0x8f8c7d],[SHALLOW,L-DEEP-1.1,WET],[BED,L-DEEP-2.35,MUD]],{water:L-DEEP})
{ // the floor of the basin, and the water
 let o=sheet(),w=sheet(.95),tone=0x12343c,y=L-DEEP;o.band(o.ring(BED,y-2.35,C3(MUD)));o.floors(y);o.done(CITY.banks.earth,{far:3300,solid:true})
 let rings=[[UNDER,0],[WATER,.02],[SHALLOW,1.1],[BED,2.6]].map(([q,d])=>w.ring(q,y,tinted(tone,d),hides(d)));rings.forEach((r,i)=>rings[i+1]?w.band(r,rings[i+1]):w.band(r));w.done(still,{far:3300})}
TOP.forEach((q,i)=>{if(i%2===0)solid(...q,...TOP[(i+2)%COUNT],.14,false)}) // cars stay on the path
KERB.forEach((q,i)=>{let n=(i+1)%COUNT;if(wall[i]>.3&&wall[n]>.3)solid(...q,...KERB[n],.05,false)})

// ---------------------------------------------------------------- the wall and the railing on top of the bank
// A parapet of sandstone along the north and the upper part of both ends, and a steel railing along the rest, as photographed
const parapet=i=>{let [k,t,bend]=sideOf(i);return k===0||k===1&&(bend||t<.36)||k===3&&t>.62}
{let a=between(EDGE,TOP,.06),b=between(EDGE,TOP,.94),A=between(EDGE,TOP,-.06),B=between(EDGE,TOP,1.06),lo=L+.08,hi=L+.98,cap=L+1.12
 strips(stone,[[A,cap,LICHEN],[B,cap,LICHEN]],{tall:true,only:parapet,far:1600});
 for(let [q,y0,y1,col,turn] of [[a,lo,hi,SANDSTONE,1],[A,hi,cap,LICHEN,1],[b,lo,hi,SANDSTONE,0],[B,hi,cap,LICHEN,0]])strips(stone,turn?[[q,y0,col],[q,y1,col]]:[[q,y1,col],[q,y0,col]],{tall:true,only:parapet,far:1600})}
}
