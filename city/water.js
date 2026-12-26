// The rivers and streams: channels below the ground with grass banks or concrete walls, the water in them, and the bridges
// where streets and paths cross. tools/rivers.py finds their courses, takes them out of the ground of the squares and writes
// city/rivers.js. Heights are worked out here from the land, so that the water always lies below both banks and runs downhill.
{
const {rows,lids,sides}=CITY.rivers,GRASS=0,WALL=1,WEIRS=2,LENGTH=200
const mix=(a,b,t)=>a+(b-a)*t
// one entry for each cross-section: where it is, the way across, how far the water and each bank reach, and the heights
const covers=bucket(20)
for(let [,p] of lids){let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);covers.add(Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),p)}
CITY.onBridge=(x,z)=>covers.at(x,z).some(p=>inside(x,z,p))
const finer=P=>P.flatMap((b,i)=>{ // a step of a metre where the edge of a bridge comes in between, and at the end, where it may run into another
 if(!i)return [b];let a=P[i-1],l=hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,n=Math.ceil(l),at=t=>a.map((v,k)=>mix(v,b[k],t)),seen=new Set()
 for(let k=0;k<=n;k++){let [x,z,,l,r]=at(k/n);for(let o of [l-.4,0,.4-r])seen.add(o+':'+CITY.onBridge(x+nx*o,z+nz*o)).add((o>0?1:o<0?-1:0)+''+CITY.onBridge(x+nx*o,z+nz*o))}
 return i===P.length-1||['1','0','-1'].some(o=>seen.has(o+'true')&&seen.has(o+'false'))?Array.from({length:n},(_,k)=>at((k+1)/n)):[b]})
const courses=rows.map(([name,kind,depth,steps])=>{
 let P=finer(steps),low=1e9,s=0,list=P.map(([x,z,half,l,r],i)=>{
  let [a,b]=P[Math.max(0,i-1)],[c,d]=P[Math.min(P.length-1,i+1)],k=hypot(c-a,d-b)||1,nx=-(d-b)/k,nz=(c-a)/k;if(i)s+=hypot(x-P[i-1][0],z-P[i-1][1])
  let yl=gnd(x+nx*l,z+nz*l),yr=gnd(x-nx*r,z-nz*r)
  return {x,z,nx,nz,half,l,r,yl,yr,s,top:Math.min(yl,yr,gnd(x,z))}})
 for(let q of list){low=Math.min(low,q.top-depth*(kind===WALL?.6:.8));q.water=kind===WEIRS?Math.ceil(low/.34)*.34-.1:low;q.bed=q.water-Math.max(.14,depth*(kind===WALL?.3:.2))}
 return {name,kind,depth,list}})
// a course goes on at the level where the one before it ended
for(let c of courses){let a=c.list[0],before=courses.find(o=>o!==c&&hypot(o.list.at(-1).x-a.x,o.list.at(-1).z-a.z)<2);if(before){c.joined=true;before.goesOn=true;let e=before.list.at(-1),d=e.water;for(let q of c.list){if(q.water>d){q.bed-=q.water-d;q.water=d}else break}}}

// ---------------------------------------------------------------- how deep is it here?
const lanes=bucket(20)
for(let c of courses)for(let i=1;i<c.list.length;i++){let a=c.list[i-1],b=c.list[i],m=Math.max(a.l,a.r,b.l,b.r)+.5;lanes.add(Math.min(a.x,b.x)-m,Math.min(a.z,b.z)-m,Math.max(a.x,b.x)+m,Math.max(a.z,b.z)+m,[a,b,c])}
// is a point in the channel of another course? Where one runs into another, its banks stop at the edge of that one
const inOther=(x,z,list)=>lanes.at(x,z).some(([a,b,c])=>{if(c.list===list)return false
 let dx=b.x-a.x,dz=b.z-a.z,t=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1);if(t<0||t>1)return false
 let o=(x-mix(a.x,b.x,t))*mix(a.nx,b.nx,t)+(z-mix(a.z,b.z,t))*mix(a.nz,b.nz,t);return Math.abs(o)<(o>0?mix(a.l,b.l,t):mix(a.r,b.r,t))-.2})
// the floor of the channel at a point, or the ground g where there is none. Someone up on a bridge stands on the bridge.
CITY.river=(x,z,g)=>{
 let near=lanes.at(x,z);if(!near.length)return g
 let y=g
 for(let [a,b] of near){
  let dx=b.x-a.x,dz=b.z-a.z,t=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1);if(t<-.02||t>1.02)continue
  let o=(x-mix(a.x,b.x,t))*mix(a.nx,b.nx,t)+(z-mix(a.z,b.z,t))*mix(a.nz,b.nz,t),side=o>0,d=Math.abs(o),half=mix(a.half,b.half,t),edge=side?mix(a.l,b.l,t):mix(a.r,b.r,t);if(d>=edge)continue
  let bed=mix(a.bed,b.bed,t),rim=side?mix(a.yl,b.yl,t):mix(a.yr,b.yr,t);y=Math.min(y,d<half?bed:mix(bed,rim,(d-half)/(edge-half)))}
 if(y<g&&(aloft===GROUNDED||aloft>g-.9)&&CITY.onBridge(x,z))return g
 return y}

// the height of the water at a point, or -Infinity beside it
CITY.stream=(x,z)=>{
 let top=-Infinity
 for(let [a,b] of lanes.at(x,z)){
  let dx=b.x-a.x,dz=b.z-a.z,t=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1);if(t<-.02||t>1.02)continue
  if(Math.abs((x-mix(a.x,b.x,t))*mix(a.nx,b.nx,t)+(z-mix(a.z,b.z,t))*mix(a.nz,b.nz,t))<mix(a.half,b.half,t)+.35)top=Math.max(top,mix(a.water,b.water,t))}
 return top}

// ---------------------------------------------------------------- banks and water
const earth=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.4})
earth.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 vAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=position;')
 s.fragmentShader='varying vec3 vAt;\n'+NOISE+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float near=exp(-length(cameraPosition-vAt)*.03);
  diffuseColor.rgb*=.72+.56*fbm(vAt.xz*.7+vAt.y*.3)+(vn(vAt.xz*7.)-.5)*.35*near;`)}
const flow=new T.MeshStandardMaterial({color:0x3d311c,roughness:.1,envMapIntensity:.8,transparent:true,opacity:.84});wet.push([flow,.8])
flow.onBeforeCompile=s=>{ // brown with peat, as the Liesbeek is; the ripples run along with the stream
 s.uniforms.clockT=townUniform.clockT
 s.vertexShader='attribute vec3 run;varying vec3 vAt,vRun;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=position;vRun=run;')
 s.fragmentShader='uniform float clockT;varying vec3 vAt,vRun;\n'+NOISE+s.fragmentShader.replace('#include <map_fragment>',`
  float far=length(cameraPosition-vAt),fast=.35+vRun.z*1.3;vec2 w=vec2(vRun.x*1.7,vRun.y*.7-clockT*fast);
  float lace=smoothstep(.55,.8,fbm(w*1.6))*clamp(vRun.z*1.6,0.,1.)*exp(-far*.02);
  diffuseColor=mix(diffuseColor,vec4(.62,.6,.54,.95),lace*.7);`)
 .replace('#include <normal_fragment_maps>',`
  float e=.12,k=.5/(1.+far*.06),n0=vn(w*2.4)+.5*vn(w*5.1),nx=vn(w*2.4+vec2(e,0.))+.5*vn(w*5.1+vec2(e,0.)),nz=vn(w*2.4+vec2(0.,e))+.5*vn(w*5.1+vec2(0.,e));
  normal=normalize((viewMatrix*vec4(normalize(vec3((n0-nx)*k,1.,(n0-nz)*k)),0.)).xyz);`)}
const meshes=[]
function tray(){return {p:[],n:[],c:[],run:[],pieces:[],
 face(q,c,want){ // four corners; turned towards want
  let u=[0,1,2].map(i=>q[1][i]-q[0][i]),v=[0,1,2].map(i=>q[3][i]-q[0][i]),w=[0,1,2].map(i=>q[2][i]-q[0][i]);if(hypot(...u)<1e-6)u=w
  let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=hypot(...n);if(l<1e-7)return;let back=n[0]*want[0]+n[1]*want[1]+n[2]*want[2]<0;n=n.map(e=>e/(back?-l:l))
  for(let i of back?[0,2,1,0,3,2]:[0,1,2,0,2,3]){this.p.push(...q[i]);this.n.push(...n);let k=Array.isArray(c)?c[i]:c;this.c.push(k.r,k.g,k.b)}},
 done(solid){if(!this.p.length)return null
  let g=new T.BufferGeometry(),n=this.p.length/3;g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
  g.setIndex(new T.BufferAttribute(Uint32Array.from({length:n},(_,i)=>i),1));g.computeBoundingSphere()
  let o=new T.Mesh(g,earth);o.receiveShadow=true;o.userData.solid=false;o.userData.still=true;o.matrixAutoUpdate=false;S.add(o);meshes.push(o);if(solid)o.userData.pieces=this.pieces;return o}}}
const TURF=C3(0x5d6f35),SOIL=C3(0x5a4c35),STONES=C3(0x6d6048),CONCRETE=C3(0x99958a),DAMP=C3(0x5f5b4e),COPE=C3(0xaaa69a),TIMBER=C3(0x8a7a62)
for(let {kind,list,depth,joined,goesOn} of courses)for(let from=0;from<list.length-1;){
 let to=from+1;while(to<list.length-1&&list[to].s-list[from].s<LENGTH)to++
 let o=tray(),w={p:[],run:[],i:[]}
 for(let i=from;i<=to;i++){ // the water, a strip of two corners a step
  let q=list[i],b=list[Math.min(i+1,list.length-1)],a=list[Math.max(0,i-1)],steep=clamp((a.water-b.water)/(b.s-a.s||1)*9,0,1)
  let reach=kind?0:.35;for(let e of [1,-1]){let h=q.half+reach;w.p.push(q.x+e*q.nx*h,q.water,q.z+e*q.nz*h);w.run.push(e*h,q.s,steep)}
  if(i>from){let k=2*(i-from);w.i.push(k-2,k,k-1,k-1,k,k+1)}}
 for(let i=from+1;i<=to;i++){
  let a=list[i-1],b=list[i],start=o.p.length/3,side=(q,e,d,y)=>[q.x+e*q.nx*d,y,q.z+e*q.nz*d]
  if((i-from)%6===1)o.pieces.push([0,0,0,start,0,i-1])
  o.face([side(a,1,a.half*.6,a.bed),side(b,1,b.half*.6,b.bed),side(b,-1,b.half*.6,b.bed),side(a,-1,a.half*.6,a.bed)],STONES,[0,1,0])
  for(let e of [1,-1]){
   let ed=q=>e>0?q.l:q.r;if((!joined&&a.s<8||!goesOn&&list.at(-1).s-b.s<8)&&inOther((a.x+b.x)/2+e*(a.nx*ed(a)+b.nx*ed(b))/2,(a.z+b.z)/2+e*(a.nz*ed(a)+b.nz*ed(b))/2,list))continue
   let under=CITY.onBridge((a.x+b.x)/2+e*(a.nx+b.nx)*(ed(a)+ed(b)-.8)/4,(a.z+b.z)/2+e*(a.nz+b.nz)*(ed(a)+ed(b)-.8)/4)?.62:0,rim=q=>(e>0?q.yl:q.yr)-under,inn=[-e*(a.nx+b.nx)/2,.6,-e*(a.nz+b.nz)/2],strip=(p,q,c,d,want=inn)=>o.face([side(a,e,p(a)[0],p(a)[1]),side(b,e,p(b)[0],p(b)[1]),side(b,e,q(b)[0],q(b)[1]),side(a,e,q(a)[0],q(a)[1])],[c,c,d,d],want)
   if(kind){
    let foot=q=>[q.half+.02,q.bed-.02],head=q=>[ed(q)-.3,rim(q)+.16]
    strip(q=>[q.half*.6,q.bed],foot,STONES,DAMP,[0,1,0]);strip(foot,q=>[mix(q.half,ed(q)-.3,.3),mix(q.bed,rim(q),.3)],DAMP,CONCRETE);strip(q=>[mix(q.half,ed(q)-.3,.3),mix(q.bed,rim(q),.3)],head,CONCRETE,CONCRETE)
    if(!under)strip(head,q=>[ed(q)+.12,rim(q)+.16],COPE,COPE,[0,1,0])
    if(!under)strip(q=>[ed(q)+.12,rim(q)+.16],q=>[ed(q)+.12,rim(q)-.3],COPE,COPE,[-inn[0],0,-inn[2]])
   }else{
    let shore=q=>[q.half,mix(q.bed,q.water,.8)],mid=q=>[mix(q.half,ed(q),.55),mix(q.water,rim(q),.68)],low=C3(0x6c6f3f)
    strip(q=>[q.half*.6,q.bed],shore,STONES,SOIL,[0,1,0]);strip(shore,mid,SOIL,low);strip(mid,q=>[ed(q),rim(q)-.01],low,TURF);strip(q=>[ed(q),rim(q)-.01],q=>[ed(q)+.6,rim(q)-.25],TURF,TURF,[0,1,0])}}
  if(kind===WEIRS&&a.water-b.water>.1){let y=a.water+.03;let sill=(e,t)=>[mix(b.x+e*b.nx*b.half,a.x+e*a.nx*a.half,t),y,mix(b.z+e*b.nz*b.half,a.z+e*a.nz*a.half,t)];o.face([sill(1,0),sill(-1,0),sill(-1,.22),sill(1,.22)],CONCRETE,[0,1,0]);o.face([side(b,1,b.half,y),side(b,-1,b.half,y),side(b,-1,b.half,b.bed),side(b,1,b.half,b.bed)],DAMP,[b.x-a.x,0,b.z-a.z])
   for(let k of [2*(i-from)-2,2*(i-from)-1])w.run[3*k+2]=1}}
 // where a course begins or ends for good it runs out of a pipe in a wall
 for(let [i,shut] of [[0,!joined],[list.length-1,!goesOn]])if(shut&&(i?to===i:!from)){
  let q=list[i],b=list[i?i-1:1],d=[b.x-q.x,0,b.z-q.z],P=(e,h,y,f=0)=>{let k=hypot(d[0],d[2])||1;return [q.x+e*q.nx*h+d[0]/k*f,y,q.z+e*q.nz*h+d[2]/k*f]};if(q.half>9)continue
  o.face([P(1,q.l+.2,q.bed-.1),P(-1,q.r+.2,q.bed-.1),P(-1,q.r+.2,q.yr+.1),P(1,q.l+.2,q.yl+.1)],CONCRETE,d);let h=Math.min(q.half*.8,1.6),y=mix(q.bed,q.top,.72);o.face([P(1,h,q.bed,.04),P(-1,h,q.bed,.04),P(-1,h,y,.04),P(1,h,y,.04)],C3(0x0c0d0c),d)}
 o.pieces=o.pieces.map(([,,,start,,k],n,all)=>{let q=list[Math.min(k+3,list.length-1)],a=list[k];return [q.x,q.z,hypot(q.x-a.x,q.z-a.z)+Math.max(q.l,q.r)+2,start,all[n+1]?.[3]??o.p.length/3]})
 o.done(true)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(w.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(w.p.map((_,i)=>i%3===1?1:0),3));g.setAttribute('run',new T.Float32BufferAttribute(w.run,3));g.setIndex(w.i);g.computeBoundingSphere()
 let m=new T.Mesh(g,flow);m.receiveShadow=true;m.userData.solid=false;m.userData.still=true;m.matrixAutoUpdate=false;S.add(m);meshes.push(m);from=to}

// ---------------------------------------------------------------- bridges
// A street goes on over the channel as it lies. What a bridge adds is its underside, its two faces and the walls or rails on them.
{let cells=new Map(),at=(x,z)=>{let k=Math.floor(x/250)+','+Math.floor(z/250);if(!cells.has(k))cells.set(k,tray());return cells.get(k)}
 for(let [how,p] of lids){let o=at(...p[0]),y=(x,z)=>gnd(x,z)-(how?.16:.42),start=o.p.length/3
  let under=(a,b,c)=>{let [l,u,v,w]=[[a,b,c],[b,c,a],[c,a,b]].map(([u,v,w])=>[hypot(u[0]-v[0],u[1]-v[1]),u,v,w]).sort((p,q)=>q[0]-p[0])[0] // in pieces that follow the ground, or a long one comes up through the road
   if(l>3){let m=[(u[0]+v[0])/2,(u[1]+v[1])/2];under(u,m,w);under(m,v,w)}else{let q=[a,b,c].map(([x,z])=>[x,y(x,z),z]);o.face([...q,q[2]],how?TIMBER:DAMP,[0,-1,0])}}
  for(let t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))under(...t.map(i=>p[i]))
  let e=p.map(q=>hypot(q[0]-p[0][0],q[1]-p[0][1]));o.pieces.push([...p[0],Math.max(...e)+1,start,o.p.length/3])}
 for(let [how,p] of sides)for(let i=1;i<p.length;i++){
  let [x,z]=p[i-1],[u,v]=p[i],l=hypot(u-x,v-z);if(l<.05)continue
  let o=at(x,z),start=o.p.length/3,nx=(v-z)/l,nz=-(u-x)/l,A=gnd(x,z),B=gnd(u,v),c=how===1?TIMBER:CONCRETE
  if(CITY.onBridge((x+u)/2+nx*.25,(z+v)/2+nz*.25))nx=-nx,nz=-nz // out over the water
  let slab=(lo,hi,a,b,c)=>{let P=(x,z,y,d)=>[x+nx*d,y,z+nz*d];o.face([P(x,z,A+lo,b),P(u,v,B+lo,b),P(u,v,B+hi,b),P(x,z,A+hi,b)],c,[nx,0,nz]);o.face([P(x,z,A+lo,a),P(u,v,B+lo,a),P(u,v,B+hi,a),P(x,z,A+hi,a)],c,[-nx,0,-nz]);o.face([P(x,z,A+hi,a),P(u,v,B+hi,a),P(u,v,B+hi,b),P(x,z,A+hi,b)],c,[0,1,0])}
  if(how===1){slab(-.24,.04,-.05,.05,c);if(l>.6)for(let h of [.5,.95])slab(h-.05,h+.05,-.04,.04,TIMBER);let n=Math.max(1,Math.round(l/1.8));if(l>.6)for(let k=0;k<=n;k++){let X=x+(u-x)*k/n,Z=z+(v-z)*k/n,y=gnd(X,Z);for(let e of [-1,1])o.face([[X-.05*(u-x)/l,y-.2,Z-.05*(v-z)/l],[X+.05*(u-x)/l,y-.2,Z+.05*(v-z)/l],[X+.05*(u-x)/l,y+1,Z+.05*(v-z)/l],[X-.05*(u-x)/l,y+1,Z-.05*(v-z)/l]].map(q=>[q[0]+nx*e*.05,q[1],q[2]+nz*e*.05]),TIMBER,[nx*e,0,nz*e])}}
  else slab(-.5,how===2?.05:.85,-.12,.14,c)
  o.pieces.push([(x+u)/2,(z+v)/2,l/2+1,start,o.p.length/3])
  if(how!==2&&l>.6)solid(x,z,u,v,.13,false,false,Math.min(A,B)-.3,Math.max(A,B)+(how?.95:.85))}
 for(let o of cells.values())o.done(true)}
// Cars stay out of a channel between walls, because they could never leave it again. Grass banks can be driven.
// Where a street runs over the channel, bridge or not, nothing may stand in the roadway.
for(let {kind,list} of courses)if(kind)for(let i=1;i<list.length;i++)for(let e of [1,-1]){
 let a=list[i-1],b=list[i],P=q=>[q.x+e*q.nx*(e>0?q.l:q.r),q.z+e*q.nz*(e>0?q.l:q.r)],[x,z]=P(a),[u,v]=P(b),y=[a,b].map(q=>e>0?q.yl:q.yr);if(!CITY.onBridge((x+u)/2,(z+v)/2)&&![0,.5,1].some(t=>roadAt(x+(u-x)*t,z+(v-z)*t)[0]<.2))solid(x,z,u,v,.12,false,false,Math.min(a.bed,b.bed),Math.max(...y)+.4)}

const part=(o,x,z,r,from,to)=>[{geometry:o.geometry,material:o.material,userData:o.userData,isInstancedMesh:false,part:[from,to]},x,z,r],before=CITY.solidSources
CITY.solidSources=(x,z)=>{let out=before(x,z)
 for(let o of meshes)if(o.userData.pieces){let {center:c,radius}=o.geometry.boundingSphere;if(hypot(c.x-x,c.z-z)-radius<62)for(let s of o.userData.solids??=o.userData.pieces.map(p=>part(o,...p)))if(hypot(s[1]-x,s[2]-z)-s[3]<62)out.push(s)}
 return out}
let last=0;const step=CITY.step
CITY.step=(x,z,dt)=>{step(x,z,dt);if((last-=dt)>0)return;last=.5;let far=reachOf()*1.2
 for(let o of meshes){let {center:c,radius}=o.geometry.boundingSphere;o.visible=hypot(c.x-x,c.z-z)-radius<(o.userData.far||far)}}
CITY.courses=courses
CITY.banks={tray,meshes,earth,TURF,SOIL,STONES,CONCRETE,DAMP,COPE,TIMBER} // for city/ponds.js
}
