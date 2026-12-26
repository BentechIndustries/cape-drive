// The rivers and streams: channels below the ground with grass banks or concrete walls, the water in them, and the bridges
// where streets and paths cross. tools/rivers.py finds their courses, takes them out of the ground of the squares and writes
// city/rivers.js. Heights are worked out here from the land, so that the water always lies below both banks and runs downhill.
{
const {rows,lids,sides,mouths=[]}=CITY.rivers,GRASS=0,WALL=1,WEIRS=2,LENGTH=200
const SEA=-.42-SHORE+.02,LEVEL=[.8,.6,.8] // no river lies lower than the sea. How far below its banks the water stands, as a part of the depth: LEVEL in tools/rivers.py too
const mix=(a,b,t)=>a+(b-a)*t
// one entry for each cross-section: where it is, the way across, how far the water and each bank reach, and the heights
const covers=bucket(20)
for(let [,p] of lids){let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);covers.add(Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs),p)}
CITY.onBridge=(x,z)=>covers.at(x,z).some(p=>inside(x,z,p))
const finer=P=>P.flatMap((b,i)=>{ // a step of a metre where the edge of a bridge comes in between, and at the end, where it may run into another
 if(!i)return [b];let a=P[i-1],l=hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l,n=Math.ceil(l),at=t=>a.map((v,k)=>mix(v,b[k],t)),seen=new Set()
 for(let k=0;k<=n;k++){let [x,z,,l,r]=at(k/n);for(let o of [l-.4,0,.4-r])seen.add(o+':'+CITY.onBridge(x+nx*o,z+nz*o)).add((o>0?1:o<0?-1:0)+''+CITY.onBridge(x+nx*o,z+nz*o))}
 return i===P.length-1||['1','0','-1'].some(o=>seen.has(o+'true')&&seen.has(o+'false'))||meets(a,b,P)?Array.from({length:n},(_,k)=>at((k+1)/n)):[b]})
// and where another channel comes in from the side
const channels=bucket(20);for(let [,,,P] of rows)for(let i=1;i<P.length;i++){let [a,b]=[P[i-1],P[i]],m=Math.max(a[3],a[4],b[3],b[4]);channels.add(Math.min(a[0],b[0])-m,Math.min(a[1],b[1])-m,Math.max(a[0],b[0])+m,Math.max(a[1],b[1])+m,[a,b,P])}
const meets=(a,b,P)=>{let l=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l
 return [a[3],a[3]*.6,-a[4]*.6,-a[4]].some(o=>{let x=(a[0]+b[0])/2+nx*o,z=(a[1]+b[1])/2+nz*o;return channels.at(x,z).some(([c,d,Q])=>{if(Q===P)return false
  let u=d[0]-c[0],v=d[1]-c[1],t=((x-c[0])*u+(z-c[1])*v)/(u*u+v*v||1);return t>=0&&t<=1&&Math.abs((x-c[0]-t*u)*v-(z-c[1]-t*v)*u)/(hypot(u,v)||1)<Math.max(c[3],c[4])+2})})}
const courses=rows.map(([name,kind,depth,steps,fall=0])=>{
 let P=finer(steps),low=1e9,s=0,list=P.map(([x,z,half,l,r],i)=>{
  let [a,b]=P[Math.max(0,i-1)],[c,d]=P[Math.min(P.length-1,i+1)],k=hypot(c-a,d-b)||1,nx=-(d-b)/k,nz=(c-a)/k;if(i)s+=hypot(x-P[i-1][0],z-P[i-1][1])
  let yl=gnd(x+nx*l,z+nz*l),yr=gnd(x-nx*r,z-nz*r)
  return {x,z,nx,nz,half,l,r,yl,yr,s,top:Math.min(yl,yr,gnd(x,z))}})
 for(let q of list){low=Math.min(low,q.top-depth*LEVEL[kind]);q.water=Math.max(SEA,kind===WEIRS?Math.ceil(low/.34)*.34-.1:low);q.deep=Math.max(.14,depth*(kind===WALL?.3:.2));q.bed=q.water-q.deep}
 return {name,kind,depth,fall,list}})
// a course goes on at the level where the one before it ended. One that runs into the side of another comes down to it over its last `fall` metres
const crossing=(c,q)=>{for(let o of courses)if(o!==c)for(let i=1;i<o.list.length;i++){let a=o.list[i-1],b=o.list[i],dx=b.x-a.x,dz=b.z-a.z,t=((q.x-a.x)*dx+(q.z-a.z)*dz)/(dx*dx+dz*dz||1);if(t>=0&&t<=1&&hypot(q.x-a.x-t*dx,q.z-a.z-t*dz)<a.half)return mix(a.water,b.water,t)}}
{let done=new Set(),settle=c=>{if(done.has(c))return;done.add(c);let a=c.list[0]
 for(let o of courses){let e=o.list.at(-1);if(o===c||hypot(e.x-a.x,e.z-a.z)>=2)continue
  settle(o);if(!(c.joined?.list.at(-1).half>e.half))c.joined=o;o.goesOn=true;for(let q of c.list){if(q.water<=e.water)break;q.water=e.water;q.bed=q.water-q.deep}}
 if(!c.fall)return
 let e=c.list.at(-1),to=crossing(c,e);if(to===undefined)return
 let first=c.list.find(q=>q.s>=e.s-c.fall-.1);c.goesOn=true;for(let q of c.list)if(q.s>first.s){q.water=Math.min(q.water,mix(first.water,to+.012,(q.s-first.s)/(e.s-first.s)));q.bed=q.water-q.deep}}
 courses.forEach(settle)
 // a ditch ends in the bank of the river, with a pipe
 for(let c of courses)if(!c.fall&&!c.goesOn&&c.list.at(-1).half<3&&crossing(c,c.list.at(-1))!==undefined)while(c.list.length>2&&courses.some(o=>o!==c&&o.list.some(q=>hypot(q.x-c.list.at(-1).x,q.z-c.list.at(-1).z)<Math.max(q.l,q.r)+1)))c.list.pop()}

// ---------------------------------------------------------------- how deep is it here?
const lanes=bucket(20)
for(let c of courses)for(let i=1;i<c.list.length;i++){let a=c.list[i-1],b=c.list[i],m=Math.max(a.l,a.r,b.l,b.r)+.5;lanes.add(Math.min(a.x,b.x)-m,Math.min(a.z,b.z)-m,Math.max(a.x,b.x)+m,Math.max(a.z,b.z)+m,[a,b,c])}
// the floor of the channel between two cross-sections, or undefined beside it
const floor=(a,b,x,z)=>{
 let dx=b.x-a.x,dz=b.z-a.z,t=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1);if(t<-.02||t>1.02)return
 let o=(x-mix(a.x,b.x,t))*mix(a.nx,b.nx,t)+(z-mix(a.z,b.z,t))*mix(a.nz,b.nz,t),side=o>0,d=Math.abs(o),half=mix(a.half,b.half,t),edge=side?mix(a.l,b.l,t):mix(a.r,b.r,t);if(d>=edge)return
 let bed=mix(a.bed,b.bed,t),rim=side?mix(a.yl,b.yl,t):mix(a.yr,b.yr,t);return d<half?bed:mix(bed,rim,(d-half)/(edge-half))}
// has another river carried this point away? Where two meet, the bank of one ends in the water of the other
const carried=(c,[x,y,z])=>lanes.at(x,z).some(([a,b,o])=>o!==c&&floor(a,b,x,z)<y-.05)
// the floor of the channel at a point, or the ground g where there is none. Someone up on a bridge stands on the bridge.
CITY.river=(x,z,g)=>{
 let near=lanes.at(x,z);if(!near.length)return g
 let y=g
 for(let [a,b] of near)y=Math.min(y,floor(a,b,x,z)??y)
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
  float far=length(cameraPosition-vAt),fast=.35+max(0.,vRun.z)*1.3;vec2 w=vec2(vRun.x*1.7,vRun.y*.7-clockT*fast);
  float lace=smoothstep(.55,.8,fbm(w*1.6))*clamp(vRun.z*1.6,0.,1.)*exp(-far*.02);
  diffuseColor=mix(diffuseColor,vec4(.62,.6,.54,.95),lace*.7);diffuseColor.a*=1.-max(0.,-vRun.z);`)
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
for(let c of courses)for(let {kind,list,depth,joined,goesOn}=c,from=0;from<list.length-1;){
 let to=from+1;while(to<list.length-1&&list[to].s-list[from].s<LENGTH)to++
 let o=tray(),w={p:[],run:[],i:[]}
 for(let i=from;i<=to;i++){ // the water, a strip of two corners a step
  let q=list[i],b=list[Math.min(i+1,list.length-1)],a=list[Math.max(0,i-1)],steep=clamp((a.water-b.water)/(b.s-a.s||1)*9,0,1)
  let reach=kind?0:.35;for(let e of [1,-1]){let h=q.half+reach;w.p.push(q.x+e*q.nx*h,q.water,q.z+e*q.nz*h);w.run.push(e*h,q.s,steep)}
  if(i>from&&!(c.fall&&[a,q].every(q=>crossing(c,q)!==undefined))){let k=2*(i-from);w.i.push(k-2,k,k-1,k-1,k,k+1)}}
 for(let i=from+1;i<=to;i++){
  let a=list[i-1],b=list[i],start=o.p.length/3,side=(q,e,d,y)=>[q.x+e*q.nx*d,y,q.z+e*q.nz*d]
  if((i-from)%6===1)o.pieces.push([0,0,0,start,0,i-1])
  o.face([side(a,1,a.half*.6,a.bed),side(b,1,b.half*.6,b.bed),side(b,-1,b.half*.6,b.bed),side(a,-1,a.half*.6,a.bed)],STONES,[0,1,0])
  for(let e of [1,-1]){
   let ed=q=>e>0?q.l:q.r,under=CITY.onBridge((a.x+b.x)/2+e*(a.nx+b.nx)*(ed(a)+ed(b)-.8)/4,(a.z+b.z)/2+e*(a.nz+b.nz)*(ed(a)+ed(b)-.8)/4)?.62:0,rim=q=>(e>0?q.yl:q.yr)-under,inn=[-e*(a.nx+b.nx)/2,.6,-e*(a.nz+b.nz)/2],strip=(p,q,u,v,want=inn)=>{let f=[side(a,e,p(a)[0],p(a)[1]),side(b,e,p(b)[0],p(b)[1]),side(b,e,q(b)[0],q(b)[1]),side(a,e,q(a)[0],q(a)[1])];if(!f.every(q=>carried(c,q)))o.face(f,[u,u,v,v],want)}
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
 // where a channel between walls follows on banks of grass, a wall closes the gap between the two
 if(joined&&!from)for(let e of [1,-1]){let q=list[0],b=joined.list.at(-1),w=e>0?q.l:q.r,v=e>0?b.l:b.r;if(Math.abs(w-v)<.5)continue
  let P=(h,y)=>[q.x+e*q.nx*h,y,q.z+e*q.nz*h],top=e>0?q.yl:q.yr;for(let k of [1,-1])o.face([P(Math.min(w,v)-.4,q.bed-.1),P(Math.max(w,v)+.3,q.bed-.1),P(Math.max(w,v)+.3,top+.02),P(Math.min(w,v)-.4,top+.02)],CONCRETE,[k*q.nz,0,-k*q.nx])}
 // where a course begins or ends for good it runs out of a pipe in a wall
 for(let [i,shut] of [[0,!joined],[list.length-1,!goesOn]])if(shut&&(i?to===i:!from)){
  let q=list[i],b=list[i?i-1:1],d=[b.x-q.x,0,b.z-q.z],P=(e,h,y,f=0)=>{let k=hypot(d[0],d[2])||1;return [q.x+e*q.nx*h+d[0]/k*f,y,q.z+e*q.nz*h+d[2]/k*f]};if(q.half>9)continue
  o.face([P(1,q.l+.2,q.bed-.1),P(-1,q.r+.2,q.bed-.1),P(-1,q.r+.2,q.yr+.1),P(1,q.l+.2,q.yl+.1)],CONCRETE,d);let h=Math.min(q.half*.8,1.6),y=mix(q.bed,q.top,.72);o.face([P(1,h,q.bed,.04),P(-1,h,q.bed,.04),P(-1,h,y,.04),P(1,h,y,.04)],C3(0x0c0d0c),d)}
 o.pieces=o.pieces.map(([,,,start,,k],n,all)=>{let q=list[Math.min(k+3,list.length-1)],a=list[k];return [q.x,q.z,hypot(q.x-a.x,q.z-a.z)+Math.max(q.l,q.r)+2,start,all[n+1]?.[3]??o.p.length/3]})
 o.done(true)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(w.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(w.p.map((_,i)=>i%3===1?1:0),3));g.setAttribute('run',new T.Float32BufferAttribute(w.run,3));g.setIndex(w.i);g.computeBoundingSphere()
 let m=new T.Mesh(g,flow);m.receiveShadow=true;m.userData.solid=false;m.userData.still=true;m.matrixAutoUpdate=false;S.add(m);meshes.push(m);from=to}

// Where a wide river runs out through the beach the water goes on until it is lost in the sea. The ground is dug away
// there (MOUTHS in tools/area_land.py), and where it is higher it hides the edge of this strip
const outlets=bucket(20)
for(let [half,line] of mouths){
 let end=courses.flatMap(c=>[[c.list[0],c.list[1]],[c.list.at(-1),c.list.at(-2)]]).sort((p,q)=>hypot(p[0].x-line[0][0],p[0].z-line[0][1])-hypot(q[0].x-line[0][0],q[0].z-line[0][1]))[0]
 let pts=[[end[1].x,end[1].z],[end[0].x,end[0].z],...line.slice(1)],Q=[],s=0;for(let i=2;i<pts.length;i++){let [x,z]=pts[i-1],[u,v]=pts[i],n=Math.ceil(hypot(u-x,v-z)/8);for(let k=i>2?1:0;k<=n;k++)Q.push([x+(u-x)*k/n,z+(v-z)*k/n])}
 let long=Q.reduce((l,q,i)=>i?l+hypot(q[0]-Q[i-1][0],q[1]-Q[i-1][1]):0,0),p=[],run=[],ix=[],way=(a,b)=>{let l=hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l]}
 Q.forEach(([x,z],i)=>{let a=way(i?Q[i-1]:pts[0],Q[i]),b=way(Q[i],Q[i+1]||[2*x-Q[i-1][0],2*z-Q[i-1][1]]),u=a[0]+b[0],v=a[1]+b[1],l=hypot(u,v)||1,w=half+Math.min(9,i*3);if(i)s+=hypot(x-Q[i-1][0],z-Q[i-1][1])
  let gone=clamp((s-long+50)/45,0,1);for(let e of [1,.55,-.55,-1]){p.push(x-e*v/l*w,SEA,z+e*u/l*w);run.push(e*w,s,-Math.max(gone,Math.abs(e)<1?0:clamp(i/4,0,1)))}
  if(i)for(let c=0;c<3;c++){let k=4*i+c;ix.push(k-4,k,k-3,k-3,k,k+1)}
  if(i){let [c,d]=Q[i-1];outlets.add(Math.min(x,c)-w,Math.min(z,d)-w,Math.max(x,c)+w,Math.max(z,d)+w,[[c,d],[x,z],w])}})
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));g.setAttribute('run',new T.Float32BufferAttribute(run,3));g.setIndex(ix);g.computeBoundingSphere()
 let m=new T.Mesh(g,flow);m.receiveShadow=true;m.userData.solid=false;m.userData.still=true;m.matrixAutoUpdate=false;S.add(m);meshes.push(m)}
// is there a channel or the mouth of a river at this point of the ground?
CITY.inChannel=(x,z)=>lanes.at(x,z).some(([a,b])=>floor(a,b,x,z)!==undefined)||outlets.at(x,z).some(([a,b,w])=>{let u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1),0,1);return hypot(x-a[0]-t*u,z-a[1]-t*v)<w})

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
for(let c of courses)if(c.kind)for(let {list}=c,i=1;i<list.length;i++)for(let e of [1,-1]){
 let a=list[i-1],b=list[i],P=q=>[q.x+e*q.nx*(e>0?q.l:q.r),q.z+e*q.nz*(e>0?q.l:q.r)],[x,z]=P(a),[u,v]=P(b),y=[a,b].map(q=>e>0?q.yl:q.yr);if(!CITY.onBridge((x+u)/2,(z+v)/2)&&!carried(c,[(x+u)/2,y[0],(z+v)/2])&&![0,.5,1].some(t=>roadAt(x+(u-x)*t,z+(v-z)*t)[0]<.2))solid(x,z,u,v,.12,false,false,Math.min(a.bed,b.bed),Math.max(...y)+.4)}

const part=(o,x,z,r,from,to)=>[{geometry:o.geometry,material:o.material,userData:o.userData,isInstancedMesh:false,part:[from,to]},x,z,r],before=CITY.solidSources
CITY.solidSources=(x,z)=>{let out=before(x,z)
 for(let o of meshes)if(o.userData.pieces){let {center:c,radius}=o.geometry.boundingSphere;if(hypot(c.x-x,c.z-z)-radius<62)for(let s of o.userData.solids??=o.userData.pieces.map(p=>part(o,...p)))if(hypot(s[1]-x,s[2]-z)-s[3]<62)out.push(s)}
 return out}
let last=0;const step=CITY.step
CITY.step=(x,z,dt)=>{step(x,z,dt);if((last-=dt)>0)return;last=.5;let far=reachOf()*1.2
 for(let o of meshes){let {center:c,radius}=o.geometry.boundingSphere;o.visible=hypot(c.x-x,c.z-z)-radius<(o.userData.far||far)}}
CITY.courses=courses
// the same rivers for the map on M and the small one: how wide the water is, and its line
CITY.streams=[...courses.map(({list})=>[2*Math.max(...list.map(q=>q.half)),list.filter((q,i)=>i%2===0||i===list.length-1).map(q=>[q.x,q.z])]),...mouths.map(([half,line])=>[2*half+4,line])]
const drawn=CITY.streams.map(([w,p])=>{let o=new Path2D(),xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);for(let q of p)o.lineTo(...q);return [w,o,Math.min(...xs)-190,Math.min(...zs)-190,Math.max(...xs)+190,Math.max(...zs)+190]}),small=CITY.minimap
CITY.minimap=(m,x,z)=>{m.strokeStyle='#214a57';for(let [w,o,a,b,c,d] of drawn)if(x>a&&z>b&&x<c&&z<d){m.lineWidth=Math.max(w,2);m.stroke(o)}small?.(m,x,z)}
CITY.banks={tray,meshes,earth,TURF,SOIL,STONES,CONCRETE,DAMP,COPE,TIMBER} // for city/ponds.js
}
