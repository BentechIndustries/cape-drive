'use strict' // keeps the names of the functions below out of the game's own
// The reservoirs, dams and ponds: basins dug into the ground, with level water in them and an edge that no car gets over.
// tools/ponds.py says where they are and how each is made, and writes city/ponds-data.js. city/start.js has brought the ground
// round them level. CITY.basin holds the pieces, which city/molteno.js uses for the Molteno Reservoir.
{
const {tray,meshes,earth,TURF,SOIL,STONES,DAMP,COPE,TIMBER}=CITY.banks
const SEA=water.geometry.attributes.position.getY(0) // the harbour's water
const outline=p=>p.map(q=>new T.Vector2(q[0],q[1])),flat=(p,...holes)=>T.ShapeUtils.triangulateShape(outline(p),holes.map(outline))
const box=p=>[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))]
const shade=(c,k)=>c.clone().multiplyScalar(k)
// a line with a corner at least every so many metres, so that it follows the ground
const finer=(p,step)=>p.flatMap((q,i)=>{let o=p[(i+1)%p.length],n=Math.max(1,Math.ceil(hypot(o[0]-q[0],o[1]-q[1])/step));return Array.from({length:n},(_,k)=>[q[0]+(o[0]-q[0])*k/n,q[1]+(o[1]-q[1])*k/n])})

// The corners along a straight edge make triangles without any width, which have no direction to face. A corner that belongs to
// nothing else would shine as a white speck, so it faces up.
function facing(g){g.computeVertexNormals();let n=g.attributes.normal;for(let i=0;i<n.count;i++)if(!(n.getY(i)>.05))n.setXYZ(i,0,1,0);return g}

// ---------------------------------------------------------------- how deep is it here?
const WADE=1.15 // people keep their heads above water, however deep it is
const beds=bucket(20),planks=bucket(20)
// where a point lies in a triangle [x,y,z, x,y,z, x,y,z]: the height there, or nothing
function on([a,A,b,c,C,d,e,E,f],x,z){
 let k=(d-f)*(a-e)+(e-c)*(b-f);if(!k)return
 let u=((d-f)*(x-e)+(e-c)*(z-f))/k,v=((f-b)*(x-e)+(a-e)*(z-f))/k,w=1-u-v;if(u<-1e-6||v<-1e-6||w<-1e-6)return
 return u*A+v*C+w*E}
const lowest=(x,z)=>{let y;for(let t of beds.at(x,z)){let h=on(t,x,z);if(h===undefined)continue;if(t.water!==undefined)h=Math.max(h,t.water-WADE);if(!(y<=h))y=h}return y}
const river=CITY.river,stream=CITY.stream
// the floor of the basin at a point, or the ground g beside it. Someone up on a footbridge stands on the footbridge.
CITY.river=(x,z,g)=>{
 let y=lowest(x,z);if(y===undefined)return river(x,z,g)
 for(let [p,top] of planks.at(x,z))if(inside(x,z,p)&&(aloft===GROUNDED||aloft>top-.9))return top
 return y}
// the height of the water at a point, or -Infinity where there is none
CITY.stream=(x,z)=>{let top=-Infinity;for(let t of beds.at(x,z))if(t.water!==undefined&&on(t,x,z)!==undefined)top=Math.max(top,t.water);return top>-Infinity?top:stream(x,z)}
function floor(t,water){t.water=water;beds.add(Math.min(t[0],t[3],t[6]),Math.min(t[2],t[5],t[8]),Math.max(t[0],t[3],t[6]),Math.max(t[2],t[5],t[8]),t)}

// ---------------------------------------------------------------- the hole in the ground
const holes=[]
// A line that keeps cars out. It has no top, for a car that came down on the water after a jump could never leave it, and no
// pole that is knocked over takes a piece of it along (city/knock.js). People may climb over the edge and wade.
const shore=(a,b,r=.12)=>{solid(...a,...b,r,false,false,-1e9,1e9).shore=true}
// Nothing of the squares' ground is left inside the outline p, and nothing grows or stands there. wall: cars stay out.
// pave: the outline of a strip of paving round it. wet: the outline of the water, where that is not the whole hole.
function hole(p,{wall=true,pave,wet=p}={}){
 let split=p=>flat(p).map(t=>t.map(i=>p[i])),[x0,z0,x1,z1]=box(pave||p),pieces=split(p);holes.push({p,pieces,laid:pave?split(pave):[],x0,z0,x1,z1});CITY.basins.push(...split(wet))
 if(wall)p.forEach((q,i)=>shore(q,p[(i+1)%p.length]))}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 let square=[i*500,j*500,i*500+500,j*500+500],near=holes.filter(h=>h.x0<square[2]&&h.x1>square[0]&&h.z0<square[3]&&h.z1>square[1]);if(!near.length||data.dug)return
 data.dug=true // the square can be asked for again
 CITY.carve(data.ground,square,near.flatMap(h=>[...h.laid.map(t=>[1,t]),...h.pieces.map(t=>[null,t])]))
 let dry=([x,z])=>!near.some(h=>inside(x,z,h.p))
 for(let k of ['lamps','cars','trees','woods','walls','things','marks','signs'])if(data[k])data[k]=data[k].filter(dry)
 data.curbs=data.curbs.filter(c=>c.every(dry))})
const clearing=CITY.clearing;CITY.clearing=(x,z)=>holes.some(h=>x>h.x0&&x<h.x1&&z>h.z0&&z<h.z1&&inside(x,z,h.p))||clearing?.(x,z)||false
CITY.inPond=(x,z)=>holes.some(h=>x>h.x0&&x<h.x1&&z>h.z0&&z<h.z1&&inside(x,z,h.p))

// ---------------------------------------------------------------- water
// One material for all of them: the colour and how clear it is come with each corner, by how deep the water is there. mirror:
// how much of the sky it shows, which is less between trees.
const still=new T.MeshStandardMaterial({vertexColors:true,roughness:.08,envMapIntensity:1,transparent:true});wet.push([still,1])
still.onBeforeCompile=s=>{
 s.uniforms.clockT=townUniform.clockT
 s.vertexShader='attribute float mirror;varying float vMirror;varying vec3 vAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=position;vMirror=mirror;')
 s.fragmentShader='uniform float clockT;varying float vMirror;varying vec3 vAt;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  diffuseColor.rgb*=.86+.28*fbm(vAt.xz*.05);`)
 .replace('#include <lights_fragment_end>','radiance*=vMirror;\n#include <lights_fragment_end>')
 .replace('#include <normal_fragment_maps>',`
  float far=length(cameraPosition-vAt),e=.14,k=.3/(1.+far*.045);vec2 w=vAt.xz,a=w*1.1+vec2(clockT*.35,clockT*.2),b=w*3.1-vec2(clockT*.3,clockT*.55);
  float n0=vn(a)+.4*vn(b),nx=vn(a+vec2(e*1.1,0.))+.4*vn(b+vec2(e*3.1,0.)),nz=vn(a+vec2(0.,e*1.1))+.4*vn(b+vec2(0.,e*3.1));
  k*=.35+.65*smoothstep(.3,.62,fbm(w*.045+clockT*.03));
  normal=normalize((viewMatrix*vec4(normalize(vec3((n0-nx)*k,e*2.,(n0-nz)*k)),0.)).xyz);`)
 CITY.look.mirror(s,'vMirror')}

// ---------------------------------------------------------------- pieces
// A surface of rings that share their corners, so that it is shaded evenly. ring(): one line of corners at a height.
// band(): the surface between a ring and the ones inside it, or all that lies within a ring.
function sheet(bright=1){
 let p=[],c=[],ix=[]
 return {p,c,ix,
  ring(q,y,col,a=1){let from=p.length/3;q.forEach(([x,z],i)=>{let k=Array.isArray(col)?col[i]:col;p.push(x,typeof y==='number'?y:y(x,z,i),z);c.push(k.r,k.g,k.b,a)});return {q,from}},
  band(outer,...inner){let at=[outer,...inner].flatMap(r=>r.q.map((_,i)=>r.from+i))
   for(let t of flat(outer.q,...inner.map(r=>r.q)))this.up(...t.map(i=>at[i]))},
  up(a,b,d){let P=i=>[p[3*i],p[3*i+2]],[ax,az]=P(a),[bx,bz]=P(b),[dx,dz]=P(d);(bz-az)*(dx-ax)-(bx-ax)*(dz-az)>0?ix.push(a,b,d):ix.push(a,d,b)},
  floors(water){for(let i=0;i<ix.length;i+=3)floor([0,1,2].flatMap(k=>[p[3*ix[i+k]],p[3*ix[i+k]+1],p[3*ix[i+k]+2]]),water)},
  shape(material){
   let g=new T.BufferGeometry(),n=p.length/3,clear=material===still;g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('color',clear?new T.Float32BufferAttribute(c,4):new T.Float32BufferAttribute(c.filter((_,i)=>i%4<3),3));g.setIndex(ix)
   if(clear)g.setAttribute('normal',new T.Float32BufferAttribute(Array.from({length:3*n},(_,i)=>i%3===1?1:0),3)),g.setAttribute('mirror',new T.Float32BufferAttribute(new Float32Array(n).fill(bright),1));else facing(g)
   g.computeBoundingSphere();return g},
  done(material,{far,solid=false}={}){if(!ix.length)return null;let g=this.shape(material);return place(new T.Mesh(g,material),far,solid?[[g.boundingSphere.center.x,g.boundingSphere.center.z,g.boundingSphere.radius,0,ix.length]]:null)}}}
// far: how far off it is still drawn. pieces: what someone on foot bumps into and stands on, see city/water.js
function place(o,far,pieces){o.receiveShadow=true;o.userData.solid=false;o.userData.still=true;if(far)o.userData.far=CITY.small?Math.min(far,1300):far;o.matrixAutoUpdate=false;S.add(o);meshes.push(o);if(pieces)o.userData.pieces=pieces;return o}
// the colour of water this deep, and how much of the ground it hides
const TINT=new T.Color,hides=deep=>deep<=0?.25:1-.7*Math.exp(-deep*1.5),tinted=(tone,deep)=>TINT.set(tone).clone().lerp(new T.Color(0x5b6a4c),.45*Math.exp(-Math.max(0,deep)*1.8))
// upright faces along a closed line, seen from the side that `inwards` says. y0, y1: heights, or what gives them for a corner
function upright(o,p,y0,y1,c0,c1,inwards){
 let s=area2(p)>0?1:-1,h=(y,q)=>typeof y==='number'?y:y(...q)
 p.forEach((a,i)=>{let b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.01)return
  o.face([[a[0],h(y0,a),a[1]],[b[0],h(y0,b),b[1]],[b[0],h(y1,b),b[1]],[a[0],h(y1,a),a[1]]],[c0,c0,c1,c1],[-(b[1]-a[1])*s*(inwards?1:-1),0,(b[0]-a[0])*s*(inwards?1:-1)])})}
// Steel ladders in the middle of the two longest walls round the water p, from below the water at height y up to the coping
function ladders(p,y,head){
 const STEEL=C3(0x8b9091),o=tray(),way=holdSet(),s=area2(p)>0?1:-1;holdSets.add(way)
 let sides=p.map((a,i)=>[a,p[(i+1)%p.length]]).map(([a,b])=>[a,b,hypot(b[0]-a[0],b[1]-a[1])]).sort((q,r)=>r[2]-q[2]).slice(0,2)
 for(let [a,b,l] of sides){
  let x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,d=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-d[1]*s,d[0]*s] // along the wall, and out over the water
  let bar=([t0,t1],[f0,f1],[y0,y1],P=(t,f,h)=>[x+d[0]*t+n[0]*f,h,z+d[1]*t+n[1]*f])=>{
   for(let [f,e] of [[f1,1],[f0,-1]])o.face([P(t0,f,y0),P(t1,f,y0),P(t1,f,y1),P(t0,f,y1)],STEEL,[n[0]*e,0,n[1]*e])
   for(let [t,e] of [[t1,1],[t0,-1]])o.face([P(t,f0,y0),P(t,f1,y0),P(t,f1,y1),P(t,f0,y1)],STEEL,[d[0]*e,0,d[1]*e])
   for(let [h,e] of [[y1,1],[y0,-1]])o.face([P(t0,f0,h),P(t1,f0,h),P(t1,f1,h),P(t0,f1,h)],STEEL,[0,e,0])}
  for(let e of [-1,1]){bar([e*.23-.025,e*.23+.025],[.12,.17],[y-1.7,head]);for(let h=y+.2;h<head;h+=1.4)bar([e*.23-.02,e*.23+.02],[0,.13],[h,h+.04])}
  for(let h=y-1.5;h<head-.1;h+=.3)bar([-.23,.23],[.13,.16],[h,h+.03])
  addHold({pipe:true,x,z,nx:n[0],nz:n[1],y0:y-1.7,y1:head,off:.15,drawn:true},way)}
 o.done()}
// ---------------------------------------------------------------- running tracks
// The squares paint all that lies within a track in the blue of a stadium. One of fine gravel is a loop of path round a lawn.
CITY.local.push((area,i,j,data)=>{
 for(let {outer,inner} of CITY.runningTracks){
  let [x0,z0,x1,z1]=box(outer),square=[i*500,j*500,i*500+500,j*500+500];if(x0>square[2]||x1<square[0]||z0>square[3]||z1<square[1]||data.loop)continue
  data.loop=true;let rings=[outer,...inner],at=rings.flat(),blue=data.ground[10],lawn=data.ground[7],n=lawn[0].length/2
  data.ground[7]=[[...lawn[0],...blue[0]],[...lawn[1],...blue[1].map(k=>k+n)]];data.ground[10]=[[],[]]
  CITY.carve(data.ground,square,flat(...rings).map(t=>[13,t.map(k=>at[k])]))}})
CITY.basin={hole,shore,floor,lowest,sheet,place,still,hides,tinted,upright,finer,flat,facing,shade,planks,box}

// Outside the squares the open ground of city/terrain.js has a point every few metres. Those in a pond are pulled down, and with
// them the land up to the next points round it. This strip lies over that, in the same colours.
function beside(rim,wide=8){
 let p=finer(rim,3),n=p.length,s=area2(p)>0?1:-1,q=[],N=[],ix=[],rows=[0,.12,.45,1].map(k=>k*wide)
 let away=p.map((_,i)=>{let [a,b]=p[(i+n-1)%n],[c,d]=p[(i+1)%n],l=hypot(c-a,d-b);return [(d-b)/l*s,-(c-a)/l*s]}),open=p.map(([x,z],i)=>!CITY.quick(x+away[i][0]*4,z+away[i][1]*4))
 if(!CITY.terrain||!open.some(o=>o))return
 for(let k of rows)p.forEach(([a,b],i)=>{let x=a+away[i][0]*k,z=b+away[i][1]*k,dx=gnd(x+1,z)-gnd(x-1,z),dz=gnd(x,z+1)-gnd(x,z-1),l=hypot(dx,2,dz);q.push(x,gnd(x,z)+(k===wide?0:.05),z);N.push(-dx/l,2/l,-dz/l)})
 for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){let o=(i+1)%n;if(!open[i]&&!open[o])continue;let a=(j-1)*n+i,b=(j-1)*n+o,c=j*n+o,d=j*n+i;s>0?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(ix);g.computeBoundingSphere();place(new T.Mesh(g,CITY.terrain.material),1500)}

// ---------------------------------------------------------------- one basin
function dig({kind,rim,pave,steps=[],inner=[],water:drop,deep,kerb=0,level,tone=0x0d3f52,bright=.9,turf=0x5d6f35,decks=[]}){
 let heights=finer(rim,3).map(q=>gnd(...q)),soft=kind==='bank'||kind==='dry',top=level??(soft?Math.min(...heights):Math.max(...heights)),big=Math.abs(area2(rim))/2>900,far=big?3300:undefined
 if(kind==='quay'){drop=top-SEA;deep=drop+1.6}
 let y=drop===undefined?undefined:top-drop
 hole(rim,{pave});beside(rim)
 if(soft){ // earth, from the grass down into the water
  let o=sheet(),w=sheet(bright),dry=kind==='dry',edge=finer(rim,3),R=o.ring(edge,gnd,C3(turf)),W=y===undefined?null:w.ring(edge,y,tinted(tone,0),.25)
  let on_=[R],in_=[W]
  steps.forEach(([d,rings],n)=>{
   let c=dry?shade(SOIL,1.25):d<(drop??0)+.3?SOIL:shade(STONES,.8),next=rings.map(q=>o.ring(q,top-d,c)),wide=W&&rings.map(q=>w.ring(q,y,tinted(tone,d-drop),hides(d-drop)))
   // a ring can fall into two where the pond is narrow: each part belongs to the ring it lies in
   on_.forEach((r,i)=>{let mine=next.filter(m=>inside(...m.q[0],r.q)||inside(...m.q[1],r.q));o.band(r,...mine);if(W)w.band(in_[i],...mine.map(m=>wide[next.indexOf(m)]))})
   on_=next;in_=wide})
  for(let r of on_)o.band(r);if(W)for(let r of in_)w.band(r)
  o.floors(y);o.done(earth,{far,solid:true});if(W)w.done(still,{far})}
 else{ // walls of stone, with a coping on them
  let o=tray(),w=sheet(bright),edge=finer(rim,3),head=top+kerb,s=shade(COPE,.95)
  upright(o,edge,(x,z)=>gnd(x,z)-.3,head,shade(COPE,.6),s,false)
  let rings=[rim,...inner],flat_=rings.flat();for(let t of flat(...rings)){let q=t.map(i=>[flat_[i][0],head,flat_[i][1]]);o.face([...q,q[2]],s,[0,1,0])}
  for(let p of inner){
   upright(o,p,y-.05,head,DAMP,shade(COPE,.8),true);upright(o,p,top-deep,y-.05,shade(DAMP,.45),shade(DAMP,.8),true)
   for(let t of flat(p)){let q=t.map(i=>[p[i][0],top-deep,p[i][1]]);o.face([...q,q[2]],shade(STONES,.6),[0,1,0]);floor(q.flat(),y)}
   w.band(w.ring(p,y,tinted(tone,deep-drop),hides(deep-drop)))}
  let [x0,z0,x1,z1]=box(rim);o.pieces.push([(x0+x1)/2,(z0+z1)/2,hypot(x1-x0,z1-z0)/2,0,o.p.length/3])
  let m=o.done(true);if(m&&far)m.userData.far=CITY.small?1300:far
  if(kind==='quay'){(CITY.quayWater??=[]).push(w.shape(still));for(let p of inner)ladders(p,y,head)}else w.done(still,{far})}
 // footbridges of boards over the water, as wide as the path that leads to them
 for(let [wide,line] of decks){
  let o=tray(),h=top+.1,side=(i,e)=>{let q=line[i],a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return [q[0]-e*(b[1]-a[1])/l*wide/2,q[1]+e*(b[0]-a[0])/l*wide/2]}
  for(let i=1;i<line.length;i++){let q=[side(i-1,1),side(i,1),side(i,-1),side(i-1,-1)],P=(k,y)=>[q[k][0],y,q[k][1]];planks.add(...box(q),[q,h])
   o.face([P(0,h),P(1,h),P(2,h),P(3,h)],TIMBER,[0,1,0]);o.face([P(0,h-.12),P(1,h-.12),P(2,h-.12),P(3,h-.12)],shade(TIMBER,.5),[0,-1,0])
   for(let [a,b,e] of [[0,1,1],[3,2,-1]])o.face([P(a,h-.12),P(b,h-.12),P(b,h),P(a,h)],shade(TIMBER,.8),[q[a][0]-q[a?0:3][0],0,q[a][1]-q[a?0:3][1]])}
  let b=box(line);o.pieces.push([(b[0]+b[2])/2,(b[1]+b[3])/2,hypot(b[2]-b[0],b[3]-b[1])/2+wide,0,o.p.length/3]);o.done(true)}}
for(let p of CITY.ponds)if(p.kind!=='own')dig(p)
}
