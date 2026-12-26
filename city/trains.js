// The railway: tracks, overhead wires, platforms, footbridges and the trains. Loaded last, after city/city.js.
// city/rails.js holds where everything is; tools/rails.py makes it from the map. Tracks and wires are built in 250 m
// cells round the player. The trains keep to a timetable that repeats, so where each one is follows from the clock alone.
'use strict' // keeps the names below out of the other files
if(CITY.rails){
const {tracks,platforms,portals,foot,roof,ways,bed:line9,over,level=[]}=CITY.rails
const CELL=250,GAUGE=1.067,BED=.1,RAIL=.27,SUNK=.02,TOP=1.07+RAIL,WIRE=5.88+RAIL,BEAM=7.1 // heights above the ground. Someone can stand on a train under the wire
const V3=T.Vector3,shade=(c,k=1)=>new T.Color(c).multiplyScalar(k)
const reach=()=>({low:[450,240],standard:[750,380],high:[1200,600]})[quality] // beds and masts, rails and wires

// South of Observatory the line runs level where the ground does not: its height there is given along its middle
const far9=[0];for(let i=1;i<line9.length;i++)far9.push(far9[i-1]+hypot(line9[i][0]-line9[i-1][0],line9[i][1]-line9[i-1][1]))
// which pieces of it come within 14 m of each strip of 50 m from north to south: asked for all the time while the tracks are laid
const strips9=[],west9=Math.min(...line9.map(q=>q[0]))-15,east9=Math.max(...line9.map(q=>q[0]))+15,north9=Math.min(...line9.map(q=>q[1]))-15
for(let i=1;i<line9.length;i++)for(let s=Math.floor((Math.min(line9[i-1][1],line9[i][1])-15-north9)/50);s<=(Math.max(line9[i-1][1],line9[i][1])+15-north9)/50;s++)(strips9[s]??=[]).push(i)
const bedAt=(x,z)=>{let g=gnd(x,z);if(z<line9[0][1]-20||x<7000||x<west9||x>east9)return g
 let best=14*14,y=g;for(let i of strips9[Math.floor((z-north9)/50)]||[]){let [a,b,h]=line9[i-1],[c,d,k]=line9[i];if(Math.min(b,d)-14>z||Math.max(b,d)+14<z)continue
  let t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2),0,1),q=(a+t*(c-a)-x)**2+(b+t*(d-b)-z)**2;if(q<best){best=q;y=h+t*(k-h)}}
 return Math.max(g,y)}

// ---------------------------------------------------------------- building shapes
const sheetOf=()=>({p:[],n:[],c:[],t:[]})
function face(o,q,n,c,t){ // four corners, turned to face along n
 let [a,b,d]=[q[0],q[1],q[2]],x=(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),y=(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]),z=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])
 for(let i of x*n[0]+y*n[1]+z*n[2]<0?[0,2,1,0,3,2]:[0,1,2,0,2,3]){o.p.push(...q[i]);o.n.push(...n);o.c.push(c.r,c.g,c.b);if(t)o.t.push(...t[i])}}
// a box between two points: w across, from h0 to h1 above them; ends closes it
function beam(o,a,b,w,h0,h1,c,ends=true,under=true){
 let l=hypot(b[0]-a[0],b[2]-a[2])||1,ux=(b[0]-a[0])/l,uz=(b[2]-a[2])/l,nx=uz*w/2,nz=-ux*w/2,P=(q,s,h)=>[q[0]+s*nx,q[1]+h,q[2]+s*nz]
 face(o,[P(a,-1,h1),P(b,-1,h1),P(b,1,h1),P(a,1,h1)],[0,1,0],c);if(under)face(o,[P(a,-1,h0),P(b,-1,h0),P(b,1,h0),P(a,1,h0)],[0,-1,0],c)
 for(let s of [-1,1])face(o,[P(a,s,h0),P(b,s,h0),P(b,s,h1),P(a,s,h1)],[s*uz,0,-s*ux],c)
 if(ends)for(let [q,d] of [[a,-1],[b,1]])face(o,[P(q,-1,h0),P(q,1,h0),P(q,1,h1),P(q,-1,h1)],[d*ux,0,d*uz],c)}
const pole=(o,x,z,y0,y1,w,c)=>beam(o,[x-w/2,0,z],[x+w/2,0,z],w,y0,y1,c)
function build(o,mat,shadow=false){
 if(!o.p.length)return null
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));if(o.c.length)g.setAttribute('color',new T.Float32BufferAttribute(o.c,3));if(o.t.length)g.setAttribute('uv',new T.Float32BufferAttribute(o.t,2))
 let m=new T.Mesh(g,mat);m.receiveShadow=true;m.castShadow=shadow;m.userData.still=true;return m}
const plain=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.05,envMapIntensity:.5}),steel=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.55,envMapIntensity:.8})
// ballast with concrete sleepers, one every 70 cm
const bed=(()=>{
 let c=document.createElement('canvas');c.width=256;c.height=128;let g=c.getContext('2d'),k=7;const r=()=>(k=k*16807%2147483647)/2147483647
 g.fillStyle='#6d665d';g.fillRect(0,0,256,128);for(let i=0;i<2600;i++){let v=70+r()*90|0;g.fillStyle=`rgb(${v+8},${v+2},${v-6})`;g.fillRect(r()*256,r()*128,2+r()*3,2+r()*3)}
 for(let y of [12,76]){g.fillStyle='rgba(30,26,22,.5)';g.fillRect(22,y-2,212,30);g.fillStyle='#a19b90';g.fillRect(24,y,208,25);for(let i=0;i<260;i++){let v=130+r()*50|0;g.fillStyle=`rgba(${v},${v-4},${v-12},.5)`;g.fillRect(24+r()*206,y+r()*23,3,2)}}
 let t=new T.CanvasTexture(c);t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;let m=new T.MeshStandardMaterial({map:t,roughness:.97,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 // From a train at full speed 24 sleepers go by each second, nearly half a gap from one picture to the next, and they flicker.
 // So they run into each other along the track, as they do for the eye: at full speed over one whole gap, half the picture
 m.smear={value:0};m.onBeforeCompile=s=>{s.uniforms.smear=m.smear;s.fragmentShader=s.fragmentShader.replace('void main() {','uniform float smear;\nvoid main() {').replace('#include <map_fragment>',`
 vec2 alongX=dFdx(vMapUv),alongY=dFdy(vMapUv);
 if(smear<.01)diffuseColor*=textureGrad(map,vMapUv,alongX,alongY);
 else{if(abs(alongY.y)<smear/8.)alongY.y=alongY.y<0.?-smear/8.:smear/8.;
  vec4 sum=vec4(0.);for(int i=0;i<8;i++)sum+=textureGrad(map,vMapUv+vec2(0.,((float(i)+.5)/8.-.5)*smear),alongX,alongY);diffuseColor*=sum/8.;}`)}
 return m})()
const inTar=inGround(new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.35,envMapIntensity:.7}))
const wireMat=new T.LineBasicMaterial({color:0x23211f,transparent:true,opacity:.8})

// ---------------------------------------------------------------- tracks, wires and masts, cell by cell
const cells=new Map(),cellAt=(x,z)=>{let i=Math.floor(x/CELL),j=Math.floor(z/CELL),k=i+','+j;if(!cells.has(k))cells.set(k,{x:(i+.5)*CELL,z:(j+.5)*CELL,parts:[],portals:[],far:null,near:null});return cells.get(k)}
const joints=(p,most=12)=>{ // points along a line, no more than so far apart, with the direction across each
 let q=[];for(let i=1;i<p.length;i++){let [a,b]=p[i-1],[c,d]=p[i],n=Math.max(1,Math.ceil(hypot(c-a,d-b)/most));for(let k=i>1?1:0;k<=n;k++)q.push([a+(c-a)*k/n,b+(d-b)*k/n])}
 let s=0;return q.map(([x,z],i)=>{let a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;if(i)s+=hypot(x-q[i-1][0],z-q[i-1][1]);return {x,z,y:bedAt(x,z),s,nx:(b[1]-a[1])/l,nz:-(b[0]-a[0])/l}})}
// Where a street crosses a siding its rails lie in the tar, level with it: no bed, no sleepers, and an opening in the kerb.
// On both sides the track comes down to that over the last 8 m
const beside=([a,b],[c,d],x,z)=>{let t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2||1),0,1);return [hypot(a+t*(c-a)-x,b+t*(d-b)-z),t]},gap=(...o)=>beside(...o)[0]
// The footbridges and raised roads that the line may pass under: from, to, half the width, and the underside at both ends
const lids=[...foot.flatMap(([w,p,stair])=>stair?[]:p.slice(1).map((b,i)=>[p[i],b,w/2+.15,p[i][2]-.45,b[2]-.45])),
 ...deckPieces.flat().filter(s=>!s.fill).map(s=>{let h=s.freeway?GIRDER.deep:.72;return [[s.x,s.z],[s.u,s.v],Math.max(s.w0,s.w1)/2+.15,s.y0-h,s.y1-h]})]
// the share of the way from p to q at which it gets under one and out again
const under=(p,q,[a,b,r])=>{let l=hypot(b[0]-a[0],b[1]-a[1])||1,u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,from=0,to=1
 for(let [e,f,lo,hi] of [[u,v,-r,l+r],[v,-u,-r,r]]){let s=(p[0]-a[0])*e+(p[1]-a[1])*f,d=(q[0]-p[0])*e+(q[1]-p[1])*f||1e-9,m=(lo-s)/d,n=(hi-s)/d;from=Math.max(from,Math.min(m,n));to=Math.min(to,Math.max(m,n))}
 return from<to?[from,to]:[]}
// a line in use with a joint at each edge of these, because its wires come down for them, and the ones it passes under
const covered=p=>{let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),above=new Set
 let near=lids.filter(([a,b,r])=>Math.min(a[0],b[0])-r<x1&&Math.max(a[0],b[0])+r>x0&&Math.min(a[1],b[1])-r<z1&&Math.max(a[1],b[1])+r>z0)
 return [p.flatMap((q,i)=>{if(!i)return [q];let o=p[i-1],l=hypot(q[0]-o[0],q[1]-o[1]),at=[];for(let n of near){let k=under(o,q,n);if(k.length)above.add(n);at.push(...k)}
  return [...at.filter(t=>t*l>.1&&(1-t)*l>.1).sort((m,n)=>m-n).filter((t,i,all)=>!i||(t-all[i-1])*l>.1).map(t=>[o[0]+(q[0]-o[0])*t,o[1]+(q[1]-o[1])*t]),q]}),[...above]]}
for(let [old,p] of tracks){let here=level.filter(([x,z])=>p.some((q,i)=>i&&gap(p[i-1],q,x,z)<4)),[line,above]=old?[p,[]]:covered(p),q=joints(line,here.length?1.5:12)
 if(here.length)for(let a of q)a.lift=Math.min(1,...here.map(([x,z,r])=>Math.max(0,hypot(a.x-x,a.z-z)-r)/8))
 if(above.length)for(let a of q)a.above=above
 for(let i=1;i<q.length;i++)cellAt((q[i-1].x+q[i].x)/2,(q[i-1].z+q[i].z)/2).parts.push([old,q[i-1],q[i]])}
const sunk=(a,b)=>a.lift===0&&b.lift===0,lift=(a,low,h)=>low+(h-low)*(a.lift??1)
for(let p of portals)cellAt(p[0],p[1]).portals.push(p)
// the canopy map shows crowns hanging over the line: trees keep clear of tracks and platforms
const railBy=(x,z)=>{let m=1e9;for(let i of [-1,0,1])for(let j of [-1,0,1]){let c=cells.get(Math.floor((x+i*30)/CELL)+','+Math.floor((z+j*30)/CELL));if(c)for(let [,a,b] of c.parts){
 let dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);m=Math.min(m,(a.x+t*dx-x)**2+(a.z+t*dz-z)**2)}}return Math.sqrt(m)}
const onRails=(x,z)=>level.some(([a,b,r])=>hypot(x-a,z-b)<r)&&railBy(x,z)<1.3
const opened=c=>{ // a kerb in pieces of half a metre, without those where rails go through it
 let out=[],now=[c[0]],end=()=>{if(now.length>1)out.push(now);now=[]}
 for(let i=1;i<c.length;i++){let [a,b]=c[i-1],[u,v]=c[i],n=Math.ceil(hypot(u-a,v-b)*2)||1,at=k=>[a+(u-a)*k/n,b+(v-b)*k/n]
  for(let k=1;k<=n;k++)if(onRails(...at(k-.5)))end();else{if(!now.length)now.push(at(k-1));if(k===n||onRails(...at(k+.5)))now.push(at(k))}}
 end();return out}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(data.curbs&&level.some(([x,z])=>Math.abs(x-(i+.5)*500)<290&&Math.abs(z-(j+.5)*500)<290))data.curbs=data.curbs.flatMap(c=>c.some((q,k)=>k&&level.some(([x,z,r])=>gap(c[k-1],q,x,z)<r))?opened(c):[c])
 if(![...cells.values()].some(c=>c.parts.length&&Math.abs(c.x-(i+.5)*500)<400&&Math.abs(c.z-(j+.5)*500)<400))return
 let near=platforms.filter(p=>p.some(q=>Math.abs(q[0]-(i+.5)*500)<300&&Math.abs(q[1]-(j+.5)*500)<300))
 data.trees=(data.trees||[]).filter(r=>railBy(r[0],r[1])>Math.min(6,2+(r[4]||6)*.4)&&!near.some(p=>CITY.in(r[0],r[1],[p])))
 // the map has some footbridges as buildings standing on the line that the trains take. What is meant to be over it, like the deck of the station, stays
 data.B=data.B.filter(b=>{if(b[1]>350||b.over)return true
  let xs=b[2].map(q=>q[0]),zs=b[2].map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
  return !ways.some(([,,p])=>p.some(([u,v],k)=>{if(!k)return false;let [e,f]=p[k-1];if(Math.min(e,u)>x1||Math.max(e,u)<x0||Math.min(f,v)>z1||Math.max(f,v)<z0)return false
   let n=Math.ceil(hypot(u-e,v-f)/2);for(let t=0;t<=n;t++)if(CITY.in(e+(u-e)*t/n,f+(v-f)*t/n,[b[2]]))return true;return false}))})})
const off=(a,o,h)=>[a.x+a.nx*o,a.y+h,a.z+a.nz*o]
function farOf(c){
 let sleepers=sheetOf(),masts=sheetOf(),grey=shade(0x8d918f),white=shade(0xffffff)
 for(let [old,a,b] of c.parts)if(!sunk(a,b)){let h=lift(a,.03,BED),k=lift(b,.03,BED);face(sleepers,[off(a,-1.35,h),off(b,-1.35,k),off(b,1.35,k),off(a,1.35,h)],[0,1,0],old?shade(0xb09a80):white,[[0,a.s/1.4],[0,b.s/1.4],[1,b.s/1.4],[1,a.s/1.4]])}
 for(let [x,z,r,u,v] of c.portals){let dx=cos(r),dz=-sin(r),A=[x+u*dx,0,z+u*dz],B=[x+v*dx,0,z+v*dz],y=bedAt(x,z);A[1]=B[1]=y
  for(let q of [A,B])pole(masts,q[0],q[2],gnd(q[0],q[2])-.3,y+BEAM+.5,.26,grey)
  beam(masts,A,B,.2,BEAM,BEAM+.1,grey);beam(masts,A,B,.2,BEAM+.42,BEAM+.5,grey);let n=Math.max(1,Math.round((v-u)/1.6));for(let i=0;i<n;i++){let k=i/n,m=(i+1)/n,at=t=>[A[0]+(B[0]-A[0])*t,y,A[2]+(B[2]-A[2])*t],h=i%2?[BEAM+.05,BEAM+.45]:[BEAM+.45,BEAM+.05],p=at(k),q=at(m);p[1]+=h[0];q[1]+=h[1];beam(masts,p,q,.07,-.03,.03,grey,false)}}
 let g=new T.Group(),o=build(sleepers,bed),m=build(masts,plain,true);if(o)o.userData.solid=false,g.add(o);if(m)g.add(m);return g}
function nearOf(c){
 let rails=sheetOf(),tarred=sheetOf(),wires=[],shine=shade(0xa7a5a0),rust=shade(0x6b4a35),worn=shade(0x8f7f72),slot=shade(0x1d1b19)
 for(let [old,a,b] of c.parts){
  // in the tar: the top of each rail, and beside it on the inside the slot that the wheels need
  if(sunk(a,b))for(let e of [-1,1])for(let [u,v,k] of [[GAUGE/2,GAUGE/2+.07,old?worn:shine],[GAUGE/2-.06,GAUGE/2,slot]])face(tarred,[off(a,e*u,SUNK),off(b,e*u,SUNK),off(b,e*v,SUNK),off(a,e*v,SUNK)],[0,1,0],k)
  else{let h=lift(a,SUNK,RAIL),k=lift(b,SUNK,RAIL),f=Math.min(BED,h),g=Math.min(BED,k)
   for(let e of [-1,1]){let o=e*(GAUGE/2+.035);face(rails,[off(a,o-.035,h),off(b,o-.035,k),off(b,o+.035,k),off(a,o+.035,h)],[0,1,0],old?rust:shine);for(let s of [-1,1])face(rails,[off(a,o+s*.035,f),off(b,o+s*.035,g),off(b,o+s*.035,k),off(a,o+s*.035,h)],[s*a.nx,0,s*a.nz],rust)}}
  if(!old){let [e,f]=wires9(a),[g,h]=wires9(b);wires.push(...off(a,0,e),...off(b,0,g),...off(a,0,f),...off(b,0,h),...off(b,0,g),...off(b,0,h))}}
 let g=new T.Group(),o=build(rails,steel),t=build(tarred,inTar);g.userData.solid=false;if(o)g.add(o);if(t)g.add(t)
 if(wires.length){let q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(wires,3));let l=new T.LineSegments(q,wireMat);l.userData.still=true;g.add(l)}
 return g}
// The live wire and the one that carries it. Both come down under a bridge or the roof of the station that is too low for
// them, 5 cm for each metre on the way there. Nothing of them may stick out of a footbridge
const wires9=q=>q.wires??=(()=>{let most=(inside(q.x,q.z,roof)?7.2:1e9)-q.y
 for(let [a,b,r,f,g] of q.above||[]){let [d,t]=beside(a,b,q.x,q.z),y=f+(g-f)*t-q.y;if(y>3.5)most=Math.min(most,y+.05*Math.max(0,d-r))}
 return [Math.min(WIRE,most-.08),Math.min(WIRE+.35+.45*(2*(q.s/55%1)-1)**2,most-.03)]})()
const drop=g=>{S.remove(g);for(let o of g.children)o.geometry.dispose()}
function buildCells(x,z){ // the nearest missing one each time, so no frame has much to do
 let [far,near]=reach(),best=null,bd=1e9
 for(let c of cells.values()){let d=hypot(c.x-x,c.z-z)-CELL*.7
  if(c.far&&d>far+90){drop(c.far);c.far=null}if(c.near&&d>near+60){drop(c.near);c.near=null}
  for(let [k,most] of [['far',far],['near',near]])if(!c[k]&&d<most&&d+(k==='near'?30:0)<bd){bd=d+(k==='near'?30:0);best=[c,k]}}
 if(best){let [c,k]=best;S.add(c[k]=k==='far'?farOf(c):nearOf(c))}
 return !!best}

// ---------------------------------------------------------------- platforms, the station deck and the footbridges
function fixed(o,mat=plain,shadow=true){let m=build(o,mat,shadow);if(m){m.userData.within=2500;S.add(m)}return m}
const cover=(o,p,h,c,up=1)=>{ // a level sheet over an outline
 for(let t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(q[0],q[1])),[])){let q=t.map(i=>[p[i][0],h(...p[i]),p[i][1]]);face(o,[...q,q[2]],[0,up,0],c)}}
const spread=p=>p.flatMap(([a,b],i)=>{let [c,d]=p[(i+1)%p.length],n=Math.max(1,Math.ceil(hypot(c-a,d-b)/15));return Array.from({length:n},(_,k)=>[a+(c-a)*k/n,b+(d-b)*k/n])})
for(let p of platforms){
 let o=sheetOf(),q=spread(p),h=(x,z)=>bedAt(x,z)+TOP,c=shade(0x9a958b),turn=area2(q)>0?1:-1,edge=shade(0xd9b23c),side=shade(0x7d7870);cover(o,q,h,c)
 q.forEach(([x,z],i)=>{let [u,v]=q[(i+1)%q.length],l=hypot(u-x,v-z);if(l<.01)return;let nx=(v-z)/l*turn,nz=-(u-x)/l*turn,y=h(x,z),w=h(u,v)
  face(o,[[x,gnd(x,z)-.4,z],[u,gnd(u,v)-.4,v],[u,w,v],[x,y,z]],[nx,0,nz],side)
  if(l>7)face(o,[[x-nx*.7,y+.012,z-nz*.7],[u-nx*.7,w+.012,v-nz*.7],[u-nx*.82,w+.012,v-nz*.82],[x-nx*.82,y+.012,z-nz*.82]],[0,1,0],edge)
  solid(x-nx*.12,z-nz*.12,u-nx*.12,v-nz*.12,.1,false,false,Math.min(gnd(x,z),gnd(u,v)),Math.min(y,w)-.25)})
 // shelters and lamps down the middle, clear of the station deck
 let s=snug(p),long=Math.max(s.w,s.d),thin=Math.min(s.w,s.d),[ux,uz]=s.w>s.d?[s.dx,s.dz]:[s.dz,-s.dx],grey=shade(0x5c6467),sheet=shade(0xb9bcb8)
 for(let t=-long/2+12;t<long/2-8;t+=24){let x=s.x+ux*t,z=s.z+uz*t;if(!inside(x,z,p)||inside(x,z,roof)||CITY.onPlatform?.(x,z)||foot.some(f=>f[1].some(q=>hypot(q[0]-x,q[1]-z)<9)))continue
  let y=h(x,z),cov=Math.abs(t)<long*.3&&thin>3.4
  if(cov){let a=[x-ux*5,y,z-uz*5],b=[x+ux*5,y,z+uz*5],w=Math.min(4.2,thin-1.2);beam(o,a,b,w,2.75,2.9,sheet);for(let k of [-3.6,3.6]){pole(o,x+ux*k,z+uz*k,y,y+2.75,.14,grey);solid(x+ux*k,z+uz*k,x+ux*k,z+uz*k,.1,false)}beam(o,[x-ux*2,y,z-uz*2],[x+ux*2,y,z+uz*2],.45,.38,.46,shade(0x6f5338))}
  else{pole(o,x,z,y,y+4.6,.11,grey);beam(o,[x-ux*.6,y,z-uz*.6],[x+ux*.6,y,z+uz*.6],.22,4.55,4.66,sheet)}}
 fixed(o)}
{ // banks where the line is above the ground, and the bridge over the N2
 let sheets=new Map(),earth=shade(0x7b7263),wall=shade(0x9a958c),W=2.2,on=q=>over.some(([a,b])=>((q.x-a[0])*(b[0]-a[0])+(q.z-a[1])*(b[1]-a[1]))*((q.x-b[0])*(b[0]-a[0])+(q.z-b[1])*(b[1]-a[1]))<0&&hypot(q.x-a[0],q.z-a[1])<70)
 for(let [old,p] of tracks){if(!p.some(q=>q[1]>line9[0][1]))continue
  let q=joints(p,6),dip=(a,b)=>[a,b,{x:(a.x+b.x)/2,z:(a.z+b.z)/2}].some(v=>CITY.inDip?.(v.x,v.z));for(let i=1;i<q.length;i++){let [a,b]=[q[i-1],q[i]],g=gnd(a.x,a.z),h=gnd(b.x,b.z),up=Math.max(a.y-g,b.y-h);if(up<.12)continue
   let key=Math.floor(a.x/CELL)+','+Math.floor(a.z/CELL);if(!sheets.has(key))sheets.set(key,sheetOf())
   let o=sheets.get(key),mid={x:(a.x+b.x)/2,z:(a.z+b.z)/2},open=on(mid)||dip(a,b),P=(q,s,y)=>[q.x+q.nx*s*W,y,q.z+q.nz*s*W],top=.04,c=up>1?wall:earth
   face(o,[P(a,-1,a.y+top),P(b,-1,b.y+top),P(b,1,b.y+top),P(a,1,a.y+top)],[0,1,0],earth)
   for(let s of [-1,1]){let u=P(a,s,0),v=P(b,s,0),t=railBy(u[0],u[2])<W-.05&&railBy(v[0],v[2])<W-.05?top-.05:top // on the bank of the next track it ends below the top, or its edge glints through
    face(o,[P(a,s,open?a.y-.75:g-.5),P(b,s,open?b.y-.75:h-.5),P(b,s,b.y+t),P(a,s,a.y+t)],[a.nx*s,0,a.nz*s],c)
    if(!open&&up>.45){let [u,,v]=P(a,s*.95,0),[e,,f]=P(b,s*.95,0);solid(u,v,e,f,.1,false,false,Math.min(g,h)-1,Math.min(a.y,b.y)-.2)}}
   if(open)face(o,[P(a,-1,a.y-.75),P(b,-1,b.y-.75),P(b,1,b.y-.75),P(a,1,a.y-.75)],[0,-1,0],shade(0x6f6d69))
   let was=i>1&&(on({x:(q[i-2].x+a.x)/2,z:(q[i-2].z+a.z)/2})||dip(q[i-2],a)) // the walls that the bridge rests on
   if(i>1&&was!==open){face(o,[P(a,-1,g-.5),P(a,1,g-.5),P(a,1,a.y),P(a,-1,a.y)],[(open?1:-1)*(b.x-a.x),0,(open?1:-1)*(b.z-a.z)],wall);let [u,,v]=P(a,-1,0),[e,,f]=P(a,1,0);solid(u,v,e,f,.15,false,false,g-1,a.y-.2)}}
  for(let [a,b] of over){let x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,n=q.reduce((m,o)=>hypot(o.x-x,o.z-z)<hypot(m.x-x,m.z-z)?o:m);if(hypot(n.x-x,n.z-z)>9)continue
   let key='pier';if(!sheets.has(key))sheets.set(key,sheetOf());for(let s of [-1.2,1.2]){let u=n.x+n.nx*s,v=n.z+n.nz*s;pole(sheets.get(key),u,v,gnd(u,v)-.3,n.y-.7,.7,wall);solid(u,v,u,v,.4,true)}}}
 for(let o of sheets.values())fixed(o)}
if(CITY.station){ // the lamps under the roofs of Cape Town Station, which city/station.js builds
 let tubes=sheetOf(),[ux,uz]=[.762,.6476];for(let [x,z,y] of CITY.station.LAMPS)beam(tubes,[x-1.6*ux,y,z-1.6*uz],[x+1.6*ux,y,z+1.6*uz],.22,-.75,-.66,shade(0xfff3d6))
 S.add(build(tubes,new T.MeshBasicMaterial({vertexColors:true,color:0xd8d2c4})))}
// is this point on another stretch of footbridge or stairs than the one from a to b?
const crosses=([x,y,z],a,b)=>foot.some(([w,p])=>p.some(([u,v,h],i)=>{if(!i)return false;let [e,f,g]=p[i-1];if(e===a[0]&&f===a[2]&&u===b[0]&&v===b[2])return false
 let L=(u-e)**2+(v-f)**2;if(L<.01)return false;let k=clamp(((x-e)*(u-e)+(z-f)*(v-f))/L,0,1);return hypot(e+k*(u-e)-x,f+k*(v-f)-z)<w/2-.12&&Math.abs(g+k*(h-g)-y)<1.2}))
for(let [w,p,stair] of foot){
 let o=sheetOf(),c=shade(0x9c9a94),dark=shade(0x4d5a60)
 for(let i=1;i<p.length;i++){let [a,b]=[p[i-1],p[i]].map(([x,z,y])=>[x,y,z]),l=hypot(b[0]-a[0],b[2]-a[2]);if(l<.05)continue
  let nx=(b[2]-a[2])/l,nz=-(b[0]-a[0])/l,P=(q,s,h)=>[q[0]+nx*s,q[1]+h,q[2]+nz*s]
  if(stair){let n=Math.max(1,Math.round(Math.abs(a[1]-b[1])/.17));for(let k=0;k<n;k++){let m=t=>[0,1,2].map(j=>a[j]+(b[j]-a[j])*t),q=m(k/n),r=m((k+1)/n);q[1]=r[1]=Math.max(q[1],r[1]);beam(o,q,r,w,-.22,0,c)}}
  else beam(o,a,b,w,-.45,0,c)
  for(let s of [-w/2+.05,w/2-.05]){ // railings: solid enough not to fall through, open to look at
   let at=t=>P([0,1,2].map(j=>a[j]+(b[j]-a[j])*t),s,0),n=Math.max(1,Math.round(l/.5)),from=null
   for(let k=0;k<=n;k++){let m=at((k+.5)/n),open=k===n||stair&&m[1]-gnd(m[0],m[2])<.45||crosses(m,a,b) // a gap where another walkway joins, and to step on at the bottom
    if(!open&&from===null)from=k
    if(open&&from!==null){let q=at(from/n),r=at(k/n);beam(o,q,r,.06,1.02,1.1,dark);beam(o,q,r,.05,.5,.55,dark);for(let t=from;t<k+3;t+=3){let u=at(Math.min(t,k)/n);pole(o,u[0],u[2],u[1]-.1,u[1]+1.05,.05,dark)}from=null}}}
  if(!stair&&l>4)for(let t=6;t<l-3;t+=22){let x=a[0]+(b[0]-a[0])*t/l,z=a[2]+(b[2]-a[2])*t/l,y=a[1]+(b[1]-a[1])*t/l-.4,g=gnd(x,z);if(y-g<2.5||tracks.some(([,q])=>q.some(([u,v],i)=>{if(!i)return false;let [e,f]=q[i-1],L=(u-e)**2+(v-f)**2||1,k=clamp(((x-e)*(u-e)+(z-f)*(v-f))/L,0,1);return hypot(e+k*(u-e)-x,f+k*(v-f)-z)<2.2}))||roadAt(x,z)[0]<.8)continue;pole(o,x,z,g-.3,y,.45,c);solid(x,z,x,z,.25,true)}}
 fixed(o)}
for(let [x,z,r,u,v] of portals)for(let k of [u,v])solid(x+k*cos(r),z-k*sin(r),x+k*cos(r),z-k*sin(r),.15,false)

// ---------------------------------------------------------------- the trains: X'Trapolis Mega sets of six cars
const CARS=6,LONG=21.5,WIDE=2.75,PITCH=21.92,FULL=CARS*PITCH
const SKY=0x31aae4,PALE=0xb9bcbc,GLASS=0x10151a
const SIDE=[.95,3.2],ROOF=3.72,EAVE=[.22,3.6],UNIT=.3 // the painted side, the roof, its edge and the boxes on it: metres above the rails
const HALF=LONG/2-.15 // half the length of a body; the gap to the next one is bridged by a bellows
const ARM=-8.6 // where the arm to the wire stands, along the car
const DOORS=[-6.6,0,6.6]
// One picture holds the side of a car and the front of a cab. Where it is not quite opaque, in the windows, it shines after
// dark. The orange letters over the windscreen always do.
const PX=2048,PY=544,SIDE_H=214,FRONT=[4,218,276,322],F0=.5,PLAIN=[1000/PX,1-400/PY]
const sidePaint=(()=>{
 let k=quality==='low'?.5:1,c=document.createElement('canvas');c.width=PX*k;c.height=PY*k;let g=c.getContext('2d'),seed=5;g.scale(k,k)
 const r=()=>(seed=seed*16807%2147483647)/2147483647,lit=[],m=PX/(2*HALF),v=SIDE_H/(SIDE[1]-SIDE[0]),X=z=>(z+HALF)*m,Y=y=>(SIDE[1]-y)*v
 const box=(z0,z1,y0,y1,col,round=0)=>{g.fillStyle=col;g.beginPath();g.roundRect(X(z0),Y(y1),(z1-z0)*m,(y1-y0)*v,round);g.fill()}
 g.fillStyle='#fff';g.fillRect(0,0,PX,PY)
 // bare steel, brushed lengthways, browner towards the bottom
 let steel=g.createLinearGradient(0,0,0,SIDE_H);steel.addColorStop(0,'#a3a3a2');steel.addColorStop(.7,'#99958f');steel.addColorStop(1,'#857c73');g.fillStyle=steel;g.fillRect(0,0,PX,SIDE_H)
 for(let i=0;i<700;i++){g.fillStyle=r()<.5?'rgba(255,255,255,.05)':'rgba(40,32,26,.05)';g.fillRect(r()*PX,r()*SIDE_H,60+r()*260,1)}
 for(let i=0;i<40;i++){g.fillStyle='rgba(92,68,48,.07)';g.fillRect(r()*PX,Y(1.4),8+r()*50,SIDE_H-Y(1.4))}
 box(-HALF,HALF,1.74,2.92,'#30343b')
 // three stripes in blues that change along the car
 let blues=['#2c5cab','#2391c9','#27519c','#1f7fbd'];for(let j=0;j<3;j++)for(let z=-HALF-j*.7,i=j;z<HALF;i++){let w=1.6+r()*2.2,y=1.74-j*.115;g.fillStyle=blues[i%4];g.beginPath();g.moveTo(X(z)+4,Y(y));g.lineTo(X(z+w)+5,Y(y));g.lineTo(X(z+w),Y(y-.115));g.lineTo(X(z),Y(y-.115));g.fill();z+=w}
 const pane=(z,w,y0,y1)=>{box(z-w/2-.05,z+w/2+.05,y0-.05,y1+.05,'#17191c',9);box(z-w/2,z+w/2,y0,y1,'#27343a',7);let q=g.createLinearGradient(X(z-w/2),0,X(z+w/2),SIDE_H);q.addColorStop(0,'rgba(170,205,210,.28)');q.addColorStop(.45,'rgba(120,150,158,.05)');q.addColorStop(1,'rgba(160,190,195,.2)');g.fillStyle=q;g.beginPath();g.roundRect(X(z-w/2),Y(y1),w*m,(y1-y0)*v,7);g.fill();lit.push([X(z-w/2),Y(y1),w*m,(y1-y0)*v])}
 // half a flower with long petals, white on the steel, beside a door
 const flower=(z,way)=>{g.save();g.beginPath();g.rect(way>0?X(z):X(z-1.15),0,1.15*m,Y(1.02));g.clip();g.fillStyle='#ebe9e4';let cx=X(z),cy=Y(2.12);for(let i=0;i<30;i++){let t=i/30*2*PI,a=.055,R=1.02*m;g.beginPath();g.moveTo(cx+34*cos(t-a),cy+34*sin(t-a));g.lineTo(cx+R*cos(t-a),cy+R*sin(t-a));g.lineTo(cx+R*1.06*cos(t),cy+R*1.06*sin(t));g.lineTo(cx+R*cos(t+a),cy+R*sin(t+a));g.lineTo(cx+34*cos(t+a),cy+34*sin(t+a));g.fill()}g.restore()}
 for(let e of [-1,1]){flower(e*.72,e);for(let z of [2.72,4.6])pane(e*z,1.45,1.92,2.8);pane(e*8.45,1.45,1.92,2.8)}
 for(let z of [-4.6,4.6])box(z-.5,z+.5,2.98,3.14,'#1c2024',3)
 g.textBaseline='middle';for(let e of [-1,1]){g.fillStyle='#7fd0ef';g.font='bold 17px Arial';g.fillText('metrorail',X(e*3.7-1.4),Y(1.675));g.fillStyle='#fff';g.font='11px Arial';g.fillText("The People's Train",X(e*3.7-.2),Y(1.565));g.fillText('Isitimela sabantu',X(e*3.7-1.1),Y(1.45))}
 for(let d of DOORS){box(d-.74,d+.74,.97,3.12,'#4b5259',4);for(let e of [-1,1]){let z=d+e*.345;box(z-.335,z+.335,.99,3.09,'#35aee8',4);pane(z,.33,1.72,2.86);box(z+e*.31-.01,z+e*.31+.01,1,3.08,'#1b7fb4')}box(d-.012,d+.012,.99,3.09,'#123a50')}
 for(let z=-HALF+.03;z<HALF;z+=1.06){g.fillStyle='rgba(50,44,38,.35)';g.fillRect(X(z),Y(1.36),1,SIDE_H-Y(1.36))}
 // the front
 let [fx,fy,fw,fh]=FRONT,A=x=>fx+(x/WIDE+.5)*fw,B=y=>fy+(ROOF-y)/(ROOF-F0)*fh,shape=(p,col)=>{g.fillStyle=col;g.beginPath();p.forEach(([x,y])=>g.lineTo(A(x),B(y)));g.closePath();g.fill()},both=(p,col)=>{shape(p,col);shape(p.map(([x,y])=>[-x,y]),col)}
 const wide=p=>[...p,...p.map(([x,y])=>[-x,y]).reverse()] // the other half of a shape
 g.fillStyle='#35aee8';g.fillRect(fx-4,fy-2,fw+8,fh+6)
 shape(wide([[0,3.74],[1.2,3.74],[1.27,3.3],[1.27,2.35],[.92,1.3],[0,1.26]]),'#eceae6')
 shape(wide([[0,3.62],[.86,3.62],[.98,3.3],[1.1,2.62],[1.06,2.42],[.5,1.8],[0,1.77]]),'#111417')
 let pane2=g.createLinearGradient(0,B(3),0,B(2));pane2.addColorStop(0,'#28343b');pane2.addColorStop(1,'#141b20');shape(wide([[0,2.98],[.9,2.98],[1,2.6],[.96,2.44],[.5,2.02],[0,2.02]]),pane2)
 both([[.5,3.56],[.8,3.56],[.86,3.42],[.5,3.4]],'#3a3f42')
 g.strokeStyle='#050607';g.lineWidth=3;g.beginPath();g.moveTo(A(.05),B(1.86));g.lineTo(A(-.62),B(2.6));g.stroke()
 both([[.7,1.36],[1.06,1.3],[1.34,1.44],[1.375,2.02],[1.28,2.0],[1.02,1.72]],'#1b1f23');for(let e of [-1,1])for(let [x,y,q] of [[.98,1.46,6],[1.13,1.58,6],[1.24,1.76,5]]){g.fillStyle='#dfe6e8';g.beginPath();g.arc(A(e*x),B(y),q,0,7);g.fill()}
 for(let e of [-1,1]){g.fillStyle='#f5f7ff';g.beginPath();g.arc(A(e*.17),B(3.48),8,0,7);g.fill()}
 g.fillStyle='#1d62ab';g.font='bold 17px Arial';g.textAlign='center';g.fillText('088',A(0),B(1.53))
 shape(wide([[0,1.14],[.66,1.14],[.7,.5],[0,.5]]),'#0b0c0d')
 let sign=[A(-.82),B(3.3),A(.82)-A(-.82),B(3.02)-B(3.3)];g.fillStyle='#0a0808';g.fillRect(...sign);g.fillStyle='#ff6a24';g.font='bold 15px monospace';g.fillText('CAPE TOWN',A(0),B(3.16))
 g.globalCompositeOperation='destination-out';g.fillStyle='rgba(0,0,0,.4)';for(let q of lit)g.fillRect(...q)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})()
function carShape(kind){ // 0: a cab with its nose towards +z, 1: a car with the arm that takes the power, 2: neither
 let o=sheetOf(),W=WIDE/2,L=HALF,cab=kind===0,pale=shade(PALE),white=shade(0xffffff),dark=shade(0x2b2e31),grey=shade(0x868a8b),brown=shade(0x4a4038),deep=shade(0x1b1d1f),sky=shade(SKY)
 let fill=()=>{while(o.t.length<o.p.length/3*2)o.t.push(...PLAIN)},pic=(q,n,t)=>{fill();face(o,q,n,white,t.map(([u,v])=>[u/PX,1-v/PY]))}
 let z1=cab?L-2.05:L,z0=-L,[y0,y1]=SIDE,[ein,ey]=EAVE
 for(let s of [-1,1]){ // the picture reads from left to right on both sides
  let u=z=>(s>0?L-z:z+L)/(2*L)*PX;pic([[s*W,y0,z0],[s*W,y0,z1],[s*W,y1,z1],[s*W,y1,z0]],[s,0,0],[[u(z0),SIDE_H-1],[u(z1),SIDE_H-1],[u(z1),1],[u(z0),1]])
  face(o,[[s*W,y1,z0],[s*W,y1,z1],[s*(W-ein),ey,z1],[s*(W-ein),ey,z0]],[s*.86,.5,0],pale)
  face(o,[[s*(W-ein),ey,z0],[s*(W-ein),ey,z1],[s*.95,ROOF,z1],[s*.95,ROOF,z0]],[s*.45,.89,0],grey)
  for(let [a,b,h] of [[-4.6,-2.2,.38],[-1.7,.6,.5],[1.2,4.4,.42]])beam(o,[s*.98,0,a],[s*.98,0,b],.5,h,.93,brown)}
 face(o,[[-.95,ROOF,z0],[.95,ROOF,z0],[.95,ROOF,z1],[-.95,ROOF,z1]],[0,1,0],grey);face(o,[[-W,y0,z0],[W,y0,z0],[W,y0,z1],[-W,y0,z1]],[0,-1,0],dark)
 for(let z=z0+.5;z<z1;z+=1.06)face(o,[[-.95,ROOF+.006,z],[.95,ROOF+.006,z],[.95,ROOF+.006,z+.05],[-.95,ROOF+.006,z+.05]],[0,1,0],shade(0x62686a)) // the seams of the roof
 // boxes on the roof, low enough to step on, with fans on top and slats down the sides
 for(let [a,b,w] of units(kind)){beam(o,[0,0,a],[0,0,b],w,ROOF,ROOF+UNIT,shade(0x717677));beam(o,[0,0,a+.06],[0,0,b-.06],w-.12,ROOF+UNIT,ROOF+UNIT+.012,shade(0x979b9b),false,false)
  for(let s of [-1,1])for(let z=a+.2;z<b-.5;z+=.62)face(o,[[s*(w/2+.006),ROOF+.07,z],[s*(w/2+.006),ROOF+.07,z+.44],[s*(w/2+.006),ROOF+.23,z+.44],[s*(w/2+.006),ROOF+.23,z]],[s,0,0],deep)
  for(let z=a+.75;z<b-.5;z+=1.45)disc(o,[0,ROOF+UNIT+.018,z],.4,1,shade(0x33383a),10)}
 if(kind===1){ // a single arm: base on four insulators, two rods with a knee, and the bow that slides along the wire
  let top=WIRE-RAIL,z=ARM,rod=(a,b,w)=>beam(o,a,b,w,-w/2,w/2,dark)
  for(let x of [-.34,.34])for(let k of [-.55,.55])pole(o,x,z+k,ROOF,ROOF+.2,.11,shade(0x7a3c2a));for(let x of [-.34,.34])beam(o,[x,0,z-.7],[x,0,z+.7],.07,ROOF+.2,ROOF+.27,dark);for(let k of [-.6,.6])beam(o,[-.37,0,z+k],[.37,0,z+k],.07,ROOF+.2,ROOF+.27,dark)
  rod([0,ROOF+.3,z+.6],[0,4.95,z-.72],.09);rod([0,4.95,z-.72],[0,top-.12,z+.2],.06)
  for(let k of [.08,.32]){beam(o,[-.55,0,z+k],[.55,0,z+k],.05,top-.06,top-.01,shade(0x6a5a4c));for(let s of [-1,1])beam(o,[s*.55,top-.035,z+k],[s*.86,top-.22,z+k],.04,-.02,.02,dark)}}
 // the ends: a bellows to the next car
 for(let e of cab?[-1]:[-1,1]){let z=e*L;face(o,[[-W,y0,z],[W,y0,z],[W,y1,z],[-W,y1,z]],[0,0,e],dark);face(o,[[-W,y1,z],[W,y1,z],[W-ein,ey,z],[ein-W,ey,z]],[0,0,e],dark);face(o,[[ein-W,ey,z],[W-ein,ey,z],[.95,ROOF,z],[-.95,ROOF,z]],[0,0,e],dark)
  beam(o,[0,0,z],[0,0,z+e*.37],1.5,1,BELLOWS,deep,false)}
 if(cab)cabShape(o,z1,pic)
 for(let z of [-7.2,7.2]){beam(o,[0,0,z-1.7],[0,0,z+1.7],2.1,.5,.85,brown);for(let k of [-1.15,1.15])for(let s of [-1,1]){beam(o,[s*.56,0,z+k-.42],[s*.56,0,z+k+.42],.13,0,.84,dark);disc(o,[s*.64,.42,z+k],.42,0,shade(0x57504a),10,s)}}
 beam(o,[0,0,-4.6],[0,0,4.6],1.4,.42,.95,dark)
 fill();let m=build(o,plain,true);return m}
const BELLOWS=3.42 // how high it reaches: a step down from the roof
// Where the boxes stand on the roof, and how wide they are
const units=kind=>kind===0?[[-7.9,-4.3,1.7],[-2.6,1,1.7],[2.9,6.6,1.7]]:kind===1?[[-5.6,-2.2,1.7],[-.6,3,1.7],[5,8.4,1.7]]:[[-8.2,-4.8,1.7],[4.8,8.2,1.7]]
function disc(o,[x,y,z],r,flat,c,n,s=1){ // a round plate, lying down or on its side
 let at=t=>flat?[x+r*cos(t),y,z+r*sin(t)]:[x,y+r*cos(t),z+r*sin(t)];for(let i=0;i<n;i+=2){let [a,b,d]=[i,i+1,i+2].map(k=>at(k/n*2*PI));face(o,[[x,y,z],a,b,d],flat?[0,1,0]:[s,0,0],c)}}
// The cab: a curved front that carries the picture, light blue cheeks and a door with handrails
const noseAt=(x,y)=>{let k=Math.abs(x)/(WIDE/2);return HALF-(y>1.3?(y-1.3)*.27+Math.max(0,y-3.35)**2*.9:(1.3-y)*.12)-.42*k**3}
function cabShape(o,z1,pic){
 let W=WIDE/2,sky=shade(SKY),dark=shade(GLASS),rows=[F0,.95,1.3,1.75,2.3,2.85,3.35,3.55,ROOF],wide=y=>y>3.2?W-(y>EAVE[1]?EAVE[0]+(y-EAVE[1])*1.7:(y-3.2)*.55):W,cols=[-1,-.85,-.6,0,.6,.85,1]
 let P=(u,y)=>{let x=u*wide(y);return [x,y,noseAt(x,y)]},[fx,fy,fw,fh]=FRONT,uv=(u,y)=>[fx+(u*wide(y)/WIDE+.5)*fw,fy+(ROOF-y)/(ROOF-F0)*fh]
 for(let j=1;j<rows.length;j++){let a=rows[j-1],b=rows[j]
  for(let i=1;i<cols.length;i++){let u=cols[i-1],v=cols[i],p=P(u,a),q=P(v,a),r=P(u,b),mid=(u+v)/2,n=[(p[2]-q[2])/(q[0]-p[0]),(a-b?(p[2]-r[2])/(b-a):0),1],l=hypot(...n);pic([p,q,P(v,b),r],n.map(k=>k/l),[uv(u,a),uv(v,a),uv(v,b),uv(u,b)])}
  for(let s of [-1,1]){let p=P(s,a),q=P(s,b);face(o,[[p[0],a,z1],p,q,[q[0],b,z1]],[s,b>3.2?.5:0,.1],sky)}}
 for(let i=1;i<cols.length;i++){let p=P(cols[i-1],ROOF),q=P(cols[i],ROOF);face(o,[[p[0],ROOF,z1],[q[0],ROOF,z1],q,p],[0,1,0],sky)} // up to the curve of the front, or one sees into it from the roof
 beam(o,[0,0,z1-.1],[0,0,z1+.9],1.5,ROOF,ROOF+.16,shade(0x3a4044))
 for(let s of [-1,1]){let X=s*(W+.012),side=(p,c)=>face(o,p.map(([z,y])=>[X,y,z]),[s,0,0],c)
  side([[z1+.12,1],[z1+.8,1],[z1+.8,3.05],[z1+.12,3.05]],shade(0x2392cb));side([[z1+.26,2.05],[z1+.66,2.05],[z1+.66,2.85],[z1+.26,2.85]],dark)
  side([[z1+.95,2.05],[noseAt(W,2.05)-.02,2.05],[noseAt(W,2.8)-.02,2.8],[z1+.95,2.95]],dark)
  for(let z of [z1+.05,z1+.87])pole(o,s*(W+.06),z,1.1,2.9,.035,shade(0xd8dadb))}
 // coupler and the plate that clears the track
 beam(o,[0,0,HALF-.7],[0,0,HALF+.18],.34,.72,1,shade(0x8c8f90));beam(o,[0,0,HALF+.02],[0,0,HALF+.2],.56,.68,1.04,shade(0x6f7374))
 beam(o,[-1.05,0,HALF-.42],[1.05,0,HALF-.42],.12,.16,.52,shade(0x3d3f41))}
const trainMat=(()=>{let m=new T.MeshStandardMaterial({map:sidePaint,vertexColors:true,roughness:.42,metalness:.12,envMapIntensity:.75}),dusk={value:0}
 m.onBeforeCompile=s=>{s.uniforms.dusk=dusk;s.fragmentShader=s.fragmentShader.replace('void main() {','uniform float dusk;\nvoid main() {').replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 {float a=texture2D(map,vMapUv).a;totalEmissiveRadiance+=smoothstep(.3,.6,diffuseColor.r-diffuseColor.b)*diffuseColor.rgb*1.4+(1.-smoothstep(.62,.95,a))*dusk*vec3(.6,.55,.42);}`)}
 m.dusk=dusk;return m})()
const kinds=[0,1,2].map(k=>{let o=new T.InstancedMesh(carShape(k).geometry,trainMat,100);o.count=0;o.castShadow=o.receiveShadow=true;o.frustumCulled=o.userData.solid=false;o.userData.still=true;S.add(o);return o})
// What feet, hands and shoulders meet: the same car in few and plain faces, as triangles in its own measures
const hulls=[0,1,2].map(kind=>{
 let out=[],W=WIDE/2,L=HALF,z1=kind?L:L-1.1,[ein,ey]=EAVE,quad=(a,b,c,d)=>out.push([...a,...b,...c],[...a,...c,...d])
 let crate=(w,a,b,h0,h1)=>{w/=2;quad([-w,h1,a],[w,h1,a],[w,h1,b],[-w,h1,b]);for(let s of [-w,w])quad([s,h0,a],[s,h0,b],[s,h1,b],[s,h1,a]);for(let z of [a,b])quad([-w,h0,z],[w,h0,z],[w,h1,z],[-w,h1,z])}
 for(let s of [-1,1]){quad([s*W,.42,-L],[s*W,.42,z1],[s*W,3.2,z1],[s*W,3.2,-L]);quad([s*W,3.2,-L],[s*W,3.2,z1],[s*(W-ein),ey,z1],[s*(W-ein),ey,-L]);quad([s*(W-ein),ey,-L],[s*(W-ein),ey,z1],[s*.95,ROOF,z1],[s*.95,ROOF,-L])}
 quad([-.95,ROOF,-L],[.95,ROOF,-L],[.95,ROOF,z1],[-.95,ROOF,z1])
 for(let e of kind?[-1,1]:[-1]){let z=e*L;quad([-W,.42,z],[W,.42,z],[W,3.2,z],[-W,3.2,z]);quad([-W,3.2,z],[W,3.2,z],[W-ein,ey,z],[ein-W,ey,z]);quad([ein-W,ey,z],[W-ein,ey,z],[.95,ROOF,z],[-.95,ROOF,z]);crate(1.5,...(e<0?[z-.37,z]:[z,z+.37]),1,BELLOWS)}
 if(!kind){let y=[.42,1.3,ROOF],zs=[L-.1,L,noseAt(0,ROOF)];for(let i of [0,1]){quad([-1.1,y[i],zs[i]],[1.1,y[i],zs[i]],[1.1,y[i+1],zs[i+1]],[-1.1,y[i+1],zs[i+1]]);for(let s of [-1,1])quad([s*W,y[i],z1],[s*1.1,y[i],zs[i]],[s*1.1,y[i+1],zs[i+1]],[s*(i?1.1:W),y[i+1],z1])}
  quad([-1.1,ROOF,z1],[1.1,ROOF,z1],[1.1,ROOF,zs[2]],[-1.1,ROOF,zs[2]])}
 for(let [a,b,w] of units(kind))crate(w,a,b,ROOF,ROOF+UNIT)
 return out})
const shapeOf=(o,add)=>{let e=o.matrix;for(let t of hulls[o.sort]){let q=[];for(let i=0;i<9;i+=3){let [x,y,z]=[t[i],t[i+1],t[i+2]];q.push(e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14])}add(...q)}}
// for the climb in index.html: how high the feet must be to reach, the edge of the roof and where one lands on it. The sides
// are smooth, so it takes a platform.
const CLIMB={from:.6,eave:EAVE[1],inset:EAVE[0],roof:ROOF,flat:.72}

// ---------------------------------------------------------------- the timetable
const EVERY=300,REST=100,DWELL=24,FAST=17,PULL=.8 // seconds between trains, at the terminus and at a stop; metres a second and its gain
// Where the front of a train is, t seconds after it sets off: stretches between stops, each speeding up, running and braking
function plan(line,stops,total,from,to){
 let legs=[],t=0,s=from;for(let q of [...stops,to]){let d=q-s,v=Math.min(FAST,Math.sqrt(d*PULL)),run=d/v+v/PULL;if(d>1){legs.push({t,s,d,v,run});t+=run}s=q;if(q!==to)t+=DWELL}
 return {time:t,at:u=>{let l=legs[0];for(let k of legs)if(k.t<=u)l=k;u=clamp(u-l.t,0,l.run);let a=l.v/PULL,back=l.run-u;return l.s+(u<a?.5*PULL*u*u:back<a?l.d-.5*PULL*back*back:.5*PULL*a*a+l.v*(u-a))},
  speed:u=>{let l=legs[0];for(let k of legs)if(k.t<=u)l=k;u-=l.t;return u<0||u>l.run?0:Math.min(l.v,PULL*u,PULL*(l.run-u))}}}
// `turn` marks a line whose trains turn back at the last station: both ways then end at its platform, as they do in Cape Town
const lines_=ways.map(([name,home,p,calls,turn])=>{
 let q=joints(p,10),total=q.at(-1).s,mid=calls.map(([a,b])=>(a+b)/2+FULL/2).filter(s=>s>(home&&!turn?FULL+60:FULL+250)&&s<total-(home||turn?250:60)) // the middle of the train stops at the middle of the platform
 let w={name,home,q,total,turn,last:turn&&!home?total-4:mid.at(-1)};Object.assign(w,plan(q,mid,total,home&&!turn?0:FULL+4,home||turn?total-4:total+FULL));return w})
function along9(w,s){let q=w.q;if(s<=0)return q[0];let a=0,b=q.length-1;while(b-a>1){let m=(a+b)>>1;q[m].s<=s?a=m:b=m}let A=q[a],B=q[b],t=clamp((s-A.s)/(B.s-A.s||1),0,1);return {x:A.x+(B.x-A.x)*t,z:A.z+(B.z-A.z)*t,y:A.y+(B.y-A.y)*t}}
// a set comes home, waits at its platform and leaves again; the three lines are set a third of the time apart
// At the other end of the line `rest` is how long one stands there: the set that came in is taken off the list and the next
// one put on it in the same place, so it has to come out at a whole number of trains.
const turns=[0,2,4].map((i,k)=>{
 let out=lines_[i],home=lines_[i+1],spare=out.turn?EVERY-(home.time+REST+out.time)%EVERY:0;if(out.turn&&spare<40)spare+=EVERY
 let rest=Math.min(spare,120);return {out,home,late:k*EVERY/3,rest,stay:REST+spare-rest}})
// A set that the player rides waits at the last station that is on the map, or short of the edge, until they are off it.
// Whatever a set has lost that way is its lag, and the sets behind it wait too.
const lags=new Map(),rates=new Map()
const edgeOf=w=>w.edge??=(w.q.find(q=>q.s>w.last&&!onfoot.inBounds(q.x,q.z))?.s??w.total)
function hold(dt){
 let on=onfoot.carrier,mine=on?.train;if(!mine&&!lags.size&&!rates.size)return
 for(let t of trains9){
  let room=1e9;if(t.id===mine&&!t.w.home)room=t.s<t.w.last+2?t.w.last-t.s:edgeOf(t.w)-30-(t.s-on.back)
  if(lags.size)for(let q of trains9)if(q!==t&&q.w===t.w&&q.s>t.s)room=Math.min(room,q.s-FULL-60-t.s)
  let was=rates.get(t.id)??1,most=room<.02?0:t.v>.01?Math.min(1,Math.sqrt(2*PULL*room)/t.v):room<.5?0:1,k=Math.min(most,was+dt*.2)
  if(k<1)rates.set(t.id,k);else rates.delete(t.id)
  if(k<1)lags.set(t.id,(lags.get(t.id)||0)+dt*(1-k))
  t.v*=k;t.held=!most}}
let clock9=0;const running=h=>h>=5&&h<20.5 // the first and last trains of the day
const trains9=[]
function timetable(dt){
 hold(dt);clock9+=dt;trains9.length=0
 let late9=Math.max(0,...lags.values()),seen=new Set()
 for(let {out,home,late,rest,stay} of turns){let whole=home.time+stay+out.time,first=Math.floor((clock9-late-whole-rest/2-late9)/EVERY)+1,last=Math.floor((clock9-late+rest/2)/EVERY)
  for(let n=first;n<=last;n++){let id=out.name+n,t=clock9-late-n*EVERY-(lags.get(id)||0);if(t<-rest/2||t>whole+rest/2)continue
   seen.add(id)
   let w=t<home.time+stay/2?home:out,u=w===home?Math.min(t,home.time):Math.max(0,t-home.time-stay)
   if(rest&&w===home&&t<=0&&trains9.some(q=>q.w===out&&q.s>out.total-FULL)){lags.set(id,(lags.get(id)||0)+dt);continue} // the one before is late and still stands there
   trains9.push({id,w,s:w.at(u),v:w.speed(u)*(rates.get(id)??1)})}}
 for(let id of lags.keys())if(!seen.has(id)){lags.delete(id);rates.delete(id)}}
let shown=new Set(),began=false
const m9=new T.Matrix4(),X9=new V3(),Y9=new V3(),Z9=new V3(),carsNow=[],known9=new Map()
const SORTS=[0,1,2,2,1,0] // which shape each of the six is. The last three are turned round
function place(x,z){
 for(let k of kinds)k.count=0;carsNow.length=0;onfoot.trains.length=0;trainMat.dusk.value=night
 let out=running(hour),now=new Set()
 for(let t of trains9){ // outside the hours no new train sets out, but one on its way runs on
  if(!shown.has(t.id)&&began&&!out&&t.w.home&&t.s<FULL+(t.w.turn?6:0))continue;if(!shown.has(t.id)&&!out)continue
  now.add(t.id)
  for(let c=0;c<CARS;c++){let front=t.s-c*PITCH-.21;if(front<8||front-LONG>t.w.total-8)continue // still, or already, past the edge of the map
   let a=along9(t.w,front-3.5),b=along9(t.w,front-LONG+3.5),l=hypot(a.x-b.x,a.z-b.z);if(l<4)continue
   // Each car of a set is the same object from one frame to the next, also when the set turns back at the terminus: its
   // last car is the first then. r is the way its own shape points, and speed is below 0 when it runs the other way.
   let id=t.id+(t.w.home?c:CARS-1-c),turned=c>=CARS/2,o=known9.get(id);if(!o)known9.set(id,o={matrix:new Float32Array(16),half:[WIDE/2,LONG/2],tall:ROOF+UNIT+.5,shape:shapeOf,climb:CLIMB,train:t.id})
   Object.assign(o,{x:(a.x+b.x)/2,z:(a.z+b.z)/2,y:(a.y+b.y)/2+RAIL,r:Math.atan2(a.x-b.x,a.z-b.z)+(turned?PI:0),v:t.v,speed:turned?-t.v:t.v,first:c===0,sort:SORTS[c],s:t.w.name+t.w.home+t.s,held:t.held,back:c*PITCH+LONG/2})
   if(turned)[a,b]=[b,a]
   Z9.set(a.x-b.x,a.y-b.y,a.z-b.z).normalize();X9.set(Z9.z,0,-Z9.x).normalize();Y9.crossVectors(Z9,X9);m9.makeBasis(X9,Y9,Z9).setPosition(o.x,o.y,o.z);m9.toArray(o.matrix)
   carsNow.push(o);let far=hypot(o.x-x,o.z-z);if(walk&&far<45)onfoot.trains.push(o);if(far>reachOf()+400)continue
   let mesh=kinds[o.sort];if(mesh.count<mesh.instanceMatrix.count)mesh.setMatrixAt(mesh.count++,m9)}}
 for(let k of kinds)k.instanceMatrix.needsUpdate=true
 for(let [id,o] of known9)if(!now.has(o.train)){o.gone=true;known9.delete(id)}
 shown=now;began=true}
CITY.trains=carsNow

// ---------------------------------------------------------------- being in the way
// a point against a car of a train: how far it is inside, and which way is out
function within9(o,x,z,r){let dx=x-o.x,dz=z-o.z,c=cos(o.r),s=sin(o.r),across=dx*c-dz*s,on=dx*s+dz*c,ex=WIDE/2+r-Math.abs(across),ez=LONG/2+r-Math.abs(on);return ex>0&&ez>0?{ex,ez,nx:Math.sign(across||1)*c,nz:-Math.sign(across||1)*s}:null}
CITY.trainHit=(x,z,angle)=>{if(aloft!==GROUNDED&&aloft>gnd(x,z)+3.9)return false
 let low=aloft!==GROUNDED?aloft:gnd(x,z);for(let o of carsNow)if(Math.abs(o.x-x)<14&&Math.abs(o.z-z)<14&&o.y-low<2.6)for(let k of [-1.1,0,1.1])if(within9(o,x+k*sin(angle),z+k*cos(angle),.8))return true
 return false}
let blown=0
const HARD=2.5 // m/s: slower than this a train only pushes
// Where somebody comes round whom a train knocked out: the nearest free spot beside the track. As hero.y counts, with x and z.
function beside9(x,z){
 for(let r=2.4;r<16;r+=.8)for(let i=0;i<16;i++){let X=x+r*cos(i*PI/8),Z=z+r*sin(i*PI/8);if(!onfoot.inBounds(X,Z)||wireBy(X,Z,2.3))continue
  let y=onfoot.floor(X,Z,gnd(X,Z)+1.6);if(onfoot.room(X,Z,y+.45,y+1.75,.4))return [X,y,Z]}
 return null}
// Somebody on foot in the way of a car of a train. The front of a moving one knocks them out, carries them along for a
// moment and throws them aside. Its side sends them flying. Whoever goes as fast as the train, off its roof, is spared.
function ram(o,dt){
 let h=onfoot.hero,q=within9(o,person.x,person.z,.3);if(!q)return
 let way=o.speed<0?-1:1,fx=sin(o.r)*way,fz=cos(o.r)*way,on=(person.x-o.x)*fx+(person.z-o.z)*fz,out=CITY.combat.state().out
 let fast=o.v-(vx*fx+vz*fz),front=o.first&&on>LONG/2-1-o.v*dt&&(q.ex>.12||out)
 if(o.v>HARD&&fast>HARD&&!out){
  impactSound('car',o.v,person);blown=.7
  if(front){CITY.combat.hurt(2,{wake:beside9(person.x,person.z)});h.jolt-=5;vx=fx*o.v*.5;vz=fz*o.v*.5}
  else{CITY.combat.hurt(.3+.02*fast,{wake:beside9(person.x,person.z)});CITY.bail.thrown(q.nx,q.nz,q.nx*4+fx*o.v*.35,1.8,q.nz*4+fz*o.v*.35);h.jolt-=3}}
 if(front&&o.v>HARD){person.x+=fx*(q.ez+.01)+q.nx*5*dt;person.z+=fz*(q.ez+.01)+q.nz*5*dt}
 else{person.x+=q.nx*(q.ex+.01);person.z+=q.nz*(q.ex+.01);if(o.v>1&&blown<=0&&!out){impactSound('land',5,person);blown=.7}}
 onfoot.settle()}
// the head of a rider against a bridge. They lie flat on the roof until the picture is dark and wake up beside the track
CITY.trainBump=()=>{if(CITY.combat.state().out)return
 impactSound('car',onfoot.carrier.v,person);CITY.combat.hurt(2,{wake:beside9(person.x,person.z)});onfoot.hero.sneak=true;onfoot.hero.jolt-=5}
function shove(dt){
 for(let o of carsNow){if(Math.abs(o.x-pos.x)<14&&Math.abs(o.z-pos.z)<14&&!(ride.y>o.y+3.6)&&o.y-ride.y<2.6){
   for(let k of [.86-ours.half[1],ours.half[1]-.86]){let q=within9(o,pos.x+k*sin(a),pos.z+k*cos(a),.84);if(!q)continue
    pos.x+=q.nx*Math.min(q.ex,6*dt+.02)+sin(o.r)*o.speed*dt;pos.z+=q.nz*Math.min(q.ex,6*dt+.02)+cos(o.r)*o.speed*dt;if(o.v>1){a+=(k>0?1:-1)*dt*1.2;if(blown<=0){impactSound('land',Math.min(16,o.v),pos);blown=.7}}}}
  if(walk&&!onfoot.carrier?.train&&onfoot.hero.mode==='foot'&&Math.abs(o.x-person.x)<14&&Math.abs(o.z-person.z)<14&&onfoot.hero.y<o.y+3.1&&o.y-onfoot.hero.y<2.6)ram(o,dt)}
 blown-=dt}
// ---------------------------------------------------------------- live: 3000 volts in the wires and in the arms that reach up to them
// Is a body, r wide and from height lo to hi, in touch? index.html asks for the player and for hands that hold on to something.
const JOLT={hurt:.85,push:6.5} // a garden fence takes .3
CITY.liveWire=(x,z,lo,hi,r)=>{
 for(let o of onfoot.trains){if(o.sort!==1)continue
  let dx=x-o.x,dz=z-o.z,c=cos(o.r),s=sin(o.r),across=dx*c-dz*s,on=dx*s+dz*c-ARM,y=o.matrix[13],side=Math.sign(across||1)
  let near=Math.abs(on)<.85+r&&(Math.abs(across)<r+.08&&hi>y+ROOF+.2&&lo<y+WIRE||Math.abs(across)<r+.8&&Math.abs(on-.2)<r+.2&&hi>y+WIRE-RAIL-.2&&lo<y+WIRE)
  if(near)return {x:x-side*c*Math.min(r,Math.abs(across)),y:Math.min(hi,y+WIRE-.3),z:z+side*s*Math.min(r,Math.abs(across)),nx:side*c,nz:-side*s,shock:JOLT}}
 if(hi-gnd(x,z)<4.5)return null
 let q=wireBy(x,z,r+.02);if(!q||hi<q.low||lo>q.high)return null
 let side=(x-q.x)*q.nx+(z-q.z)*q.nz<0?-1:1
 return {x:q.x,y:clamp((Math.max(lo,q.low)+Math.min(hi,q.high))/2,q.low,q.high),z:q.z,nx:q.nx*side,nz:q.nz*side,shock:JOLT}}
// the nearest pair of wires no more than r to the side: the point under them and the heights of the live one and its carrier
function wireBy(x,z,r){
 let best=null,near=new Set()
 for(let i of [-1,0,1])for(let j of [-1,0,1])near.add(cells.get(Math.floor((x+i*12)/CELL)+','+Math.floor((z+j*12)/CELL)))
 for(let cell of near)if(cell)for(let [old,a,b] of cell.parts){if(old)continue
  let dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz||1,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/l,0,1),X=a.x+t*dx,Z=a.z+t*dz,d=hypot(X-x,Z-z);if(d>r)continue
  r=d;let y=a.y+t*(b.y-a.y),[e,f]=wires9(a),[g,h]=wires9(b),k=Math.sqrt(l);best={x:X,z:Z,low:y+e+t*(g-e),high:y+f+t*(h-f),nx:dz/k,nz:-dx/k}}
 return best}
// Is a bridge, a station roof or the wire under it too low for a rider to stand, within the next three seconds?
let looked=-9,isLow=false
function lowAhead(o){
 if(Math.abs(clock9-looked)<.15)return isLow
 looked=clock9;isLow=false;let t=trains9.find(t=>t.id===o.train);if(!t)return false
 let way=o.back>FULL/2?-1:1,from=t.s-o.back+((person.x-o.x)*sin(o.r)+(person.z-o.z)*cos(o.r))*way,up=onfoot.hero.y-o.y+RAIL
 for(let d=-2;d<Math.max(12,t.v*3)&&!isLow;d+=4){let q=along9(t.w,from+d),y=q.y+up;isLow=wireBy(q.x,q.z,1.6)?.low<y+1.77||!onfoot.room(q.x,q.z,y+.55,y+1.82,.2)}
 return isLow}
CITY.trainHint=()=>{
 let o=onfoot.carrier;if(o?.train)return onfoot.hero.tall>1&&lowAhead(o)?'<b>Low bridge ahead!</b>　 ·　C　Crouch':o.held?'Last stop on the map　 ·　The train waits until you get off':'C　Crouch　 ·　Shift　Run'
 return onfoot.trainBeside()?'W + Space　Climb on to the train':''}
// ---------------------------------------------------------------- sound: a rumble that grows with the speed, and the horn for someone on the line
let rumble=null,hoot=0
function noise(x,z){
 if(!motorCtx||motorCtx.state!=='running')return
 if(!rumble){let n=motorCtx.sampleRate*2,b=motorCtx.createBuffer(1,n,motorCtx.sampleRate),d=b.getChannelData(0),l=0;for(let i=0;i<n;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*9*(1+.35*Math.sin(i/motorCtx.sampleRate*PI*4))}
  let s=motorCtx.createBufferSource();s.buffer=b;s.loop=true;rumble=motorCtx.createGain();rumble.gain.value=0;rumble.side=motorCtx.createStereoPanner();s.connect(rumble);rumble.connect(rumble.side).connect(CITY.mix('street'));s.start();rumble.src=s}
 let loud=0,v=0,call=null,at=null;for(let o of carsNow){let d=hypot(o.x-x,o.z-z);if(d<220){let k=Math.min(1,o.v/12)/(1+(d/14)**1.5);if(k>loud){loud=k;v=o.v;at=o}
  if(o.first&&o.v>4&&d<130){let on=(x-o.x)*sin(o.r)+(z-o.z)*cos(o.r),by=Math.abs((x-o.x)*cos(o.r)-(z-o.z)*sin(o.r));if(on>8&&by<3.2)call=o}}}
 if(at)rumble.side.pan.setTargetAtTime(CITY.mix.side(at.x,at.z,8),motorCtx.currentTime,.15)
 rumble.gain.setTargetAtTime(muted||paused?0:.5*loud,motorCtx.currentTime,.15);rumble.src.playbackRate.setTargetAtTime(.6+v/22,motorCtx.currentTime,.2)
 if(call&&!muted&&!paused&&motorCtx.currentTime>hoot){hoot=motorCtx.currentTime+3.5;let g=motorCtx.createGain(),t=motorCtx.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.06);g.gain.setValueAtTime(.16,t+1);g.gain.linearRampToValueAtTime(0,t+1.3);g.connect(CITY.mix('street'))
  for(let f of [311,370,466]){let o=motorCtx.createOscillator();o.type='sawtooth';o.frequency.value=f;let q=motorCtx.createBiquadFilter();q.type='lowpass';q.frequency.value=1500;o.connect(q);q.connect(g);o.start(t);o.stop(t+1.35)}}}

// ---------------------------------------------------------------- every frame
{let older=CITY.step
 let moved=false // the trains move together with the traffic, before whoever rides on them and before the camera
 CITY.trainStep=(dt,x,z)=>{if(launching)return;dt=Math.min(dt,.12);timetable(dt);place(x,z);shove(dt);let on=onfoot.carrier;bed.smear.value+=((walk&&on?.train?Math.min(1,on.v/FAST)*.5:0)-bed.smear.value)*Math.min(1,dt*8);moved=true}
 CITY.step=(x,z,dt)=>{let r=older(x,z,dt)
  if(!moved){timetable(0);place(x,z)}moved=false;noise(x,z)
  let near=[...cells.values()].some(c=>hypot(c.x-x,c.z-z)<reach()[0]+300);if(near)for(let i=0;i<(launching?4:1);i++)if(!buildCells(x,z))break
  return r}}
CITY.trainClock=t=>{clock9=t;timetable(0)} // for tests
clock9=1000+Math.random()*EVERY}
