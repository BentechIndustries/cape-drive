// The railway: tracks, overhead wires, platforms, footbridges and the trains. Loaded last, after city/city.js.
// city/rails.js holds where everything is; tools/rails.py makes it from the map. Tracks and wires are built in 250 m
// cells round the player. The trains keep to a timetable that repeats, so where each one is follows from the clock alone.
'use strict' // keeps the names below out of the other files
if(CITY.rails){
const {tracks,platforms,portals,foot,roof,posts,ways,bed:line9,over}=CITY.rails
const CELL=250,GAUGE=1.067,BED=.1,RAIL=.27,TOP=1.07+RAIL,WIRE=5.35+RAIL,BEAM=7.1 // heights above the ground
const V3=T.Vector3,shade=(c,k=1)=>new T.Color(c).multiplyScalar(k)
const reach=()=>({low:[450,240],standard:[750,380],high:[1200,600]})[quality] // beds and masts, rails and wires

// South of Observatory the line runs level where the ground does not: its height there is given along its middle
const far9=[0];for(let i=1;i<line9.length;i++)far9.push(far9[i-1]+hypot(line9[i][0]-line9[i-1][0],line9[i][1]-line9[i-1][1]))
const bedAt=(x,z)=>{let g=gnd(x,z);if(z<line9[0][1]-20||x<7000)return g
 let best=14*14,y=g;for(let i=1;i<line9.length;i++){let [a,b,h]=line9[i-1],[c,d,k]=line9[i];if(Math.min(b,d)-14>z||Math.max(b,d)+14<z)continue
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
 let t=new T.CanvasTexture(c);t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,roughness:.97,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})})()
const wireMat=new T.LineBasicMaterial({color:0x23211f,transparent:true,opacity:.8})

// ---------------------------------------------------------------- tracks, wires and masts, cell by cell
const cells=new Map(),cellAt=(x,z)=>{let i=Math.floor(x/CELL),j=Math.floor(z/CELL),k=i+','+j;if(!cells.has(k))cells.set(k,{x:(i+.5)*CELL,z:(j+.5)*CELL,parts:[],portals:[],far:null,near:null});return cells.get(k)}
const joints=(p,most=12)=>{ // points along a line, no more than so far apart, with the direction across each
 let q=[];for(let i=1;i<p.length;i++){let [a,b]=p[i-1],[c,d]=p[i],n=Math.max(1,Math.ceil(hypot(c-a,d-b)/most));for(let k=i>1?1:0;k<=n;k++)q.push([a+(c-a)*k/n,b+(d-b)*k/n])}
 let s=0;return q.map(([x,z],i)=>{let a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;if(i)s+=hypot(x-q[i-1][0],z-q[i-1][1]);return {x,z,y:bedAt(x,z),s,nx:(b[1]-a[1])/l,nz:-(b[0]-a[0])/l}})}
for(let [old,p] of tracks){let q=joints(p);for(let i=1;i<q.length;i++)cellAt((q[i-1].x+q[i].x)/2,(q[i-1].z+q[i].z)/2).parts.push([old,q[i-1],q[i]])}
for(let p of portals)cellAt(p[0],p[1]).portals.push(p)
// the canopy map shows crowns hanging over the line: trees keep clear of tracks and platforms
const railBy=(x,z)=>{let m=1e9;for(let i of [-1,0,1])for(let j of [-1,0,1]){let c=cells.get(Math.floor((x+i*30)/CELL)+','+Math.floor((z+j*30)/CELL));if(c)for(let [,a,b] of c.parts){
 let dx=b.x-a.x,dz=b.z-a.z,t=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1);m=Math.min(m,(a.x+t*dx-x)**2+(a.z+t*dz-z)**2)}}return Math.sqrt(m)}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(![...cells.values()].some(c=>c.parts.length&&Math.abs(c.x-(i+.5)*500)<400&&Math.abs(c.z-(j+.5)*500)<400))return
 let near=platforms.filter(p=>p.some(q=>Math.abs(q[0]-(i+.5)*500)<300&&Math.abs(q[1]-(j+.5)*500)<300))
 data.trees=(data.trees||[]).filter(r=>railBy(r[0],r[1])>Math.min(6,2+(r[4]||6)*.4)&&!near.some(p=>CITY.in(r[0],r[1],[p])))
 // the map has some footbridges as buildings standing on the line that the trains take
 data.B=data.B.filter(b=>{if(b[1]>350)return true
  let xs=b[2].map(q=>q[0]),zs=b[2].map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
  return !ways.some(([,,p])=>p.some(([u,v],k)=>{if(!k)return false;let [e,f]=p[k-1];if(Math.min(e,u)>x1||Math.max(e,u)<x0||Math.min(f,v)>z1||Math.max(f,v)<z0)return false
   let n=Math.ceil(hypot(u-e,v-f)/2);for(let t=0;t<=n;t++)if(CITY.in(e+(u-e)*t/n,f+(v-f)*t/n,[b[2]]))return true;return false}))})})
const off=(a,o,h)=>[a.x+a.nx*o,a.y+h,a.z+a.nz*o]
function farOf(c){
 let sleepers=sheetOf(),masts=sheetOf(),grey=shade(0x8d918f),white=shade(0xffffff)
 for(let [old,a,b] of c.parts)face(sleepers,[off(a,-1.35,BED),off(b,-1.35,BED),off(b,1.35,BED),off(a,1.35,BED)],[0,1,0],old?shade(0xb09a80):white,[[0,a.s/1.4],[0,b.s/1.4],[1,b.s/1.4],[1,a.s/1.4]])
 for(let [x,z,r,u,v] of c.portals){let dx=cos(r),dz=-sin(r),A=[x+u*dx,0,z+u*dz],B=[x+v*dx,0,z+v*dz],y=bedAt(x,z);A[1]=B[1]=y
  for(let q of [A,B])pole(masts,q[0],q[2],gnd(q[0],q[2])-.3,y+BEAM+.5,.26,grey)
  beam(masts,A,B,.2,BEAM,BEAM+.1,grey);beam(masts,A,B,.2,BEAM+.42,BEAM+.5,grey);let n=Math.max(1,Math.round((v-u)/1.6));for(let i=0;i<n;i++){let k=i/n,m=(i+1)/n,at=t=>[A[0]+(B[0]-A[0])*t,y,A[2]+(B[2]-A[2])*t],h=i%2?[BEAM+.05,BEAM+.45]:[BEAM+.45,BEAM+.05],p=at(k),q=at(m);p[1]+=h[0];q[1]+=h[1];beam(masts,p,q,.07,-.03,.03,grey,false)}}
 let g=new T.Group(),o=build(sleepers,bed),m=build(masts,plain,true);if(o)g.add(o);if(m)g.add(m);return g}
function nearOf(c){
 let rails=sheetOf(),wires=[],shine=shade(0xa7a5a0),rust=shade(0x6b4a35)
 for(let [old,a,b] of c.parts){
  for(let e of [-1,1]){let o=e*(GAUGE/2+.035);face(rails,[off(a,o-.035,RAIL),off(b,o-.035,RAIL),off(b,o+.035,RAIL),off(a,o+.035,RAIL)],[0,1,0],old?rust:shine);for(let s of [-1,1])face(rails,[off(a,o+s*.035,BED),off(b,o+s*.035,BED),off(b,o+s*.035,RAIL),off(a,o+s*.035,RAIL)],[s*a.nx,0,s*a.nz],rust)}
  if(!old){let sag=q=>WIRE+.62+.5*(2*(q.s/55%1)-1)**2;wires.push(...off(a,0,WIRE),...off(b,0,WIRE),...off(a,0,sag(a)),...off(b,0,sag(b)),...off(b,0,WIRE),...off(b,0,sag(b)))}}
 let g=new T.Group(),o=build(rails,steel);if(o)g.add(o)
 if(wires.length){let q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(wires,3));let l=new T.LineSegments(q,wireMat);l.userData.still=true;g.add(l)}
 return g}
const drop=g=>{S.remove(g);for(let o of g.children)o.geometry.dispose()}
function buildCells(x,z){ // the nearest missing one each time, so no frame has much to do
 let [far,near]=reach(),best=null,bd=1e9
 for(let c of cells.values()){let d=hypot(c.x-x,c.z-z)-CELL*.7
  if(c.far&&d>far+90){drop(c.far);c.far=null}if(c.near&&d>near+60){drop(c.near);c.near=null}
  for(let [k,most] of [['far',far],['near',near]])if(!c[k]&&d<most&&d+(k==='near'?30:0)<bd){bd=d+(k==='near'?30:0);best=[c,k]}}
 if(best){let [c,k]=best;S.add(c[k]=k==='far'?farOf(c):nearOf(c))}
 return !!best}

// ---------------------------------------------------------------- platforms, the station deck and the footbridges
const stands=[] // what can be stood on: [mesh, x, z, reach]
function fixed(o,mat=plain,shadow=true){let m=build(o,mat,shadow);if(!m)return;m.geometry.computeBoundingSphere();let {center:c,radius:r}=m.geometry.boundingSphere;S.add(m);stands.push([m,c.x,c.z,r]);return m}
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
 for(let t=-long/2+12;t<long/2-8;t+=24){let x=s.x+ux*t,z=s.z+uz*t;if(!inside(x,z,p)||inside(x,z,roof)||foot.some(f=>f[1].some(q=>hypot(q[0]-x,q[1]-z)<9)))continue
  let y=h(x,z),cov=Math.abs(t)<long*.3&&thin>3.4
  if(cov){let a=[x-ux*5,y,z-uz*5],b=[x+ux*5,y,z+uz*5],w=Math.min(4.2,thin-1.2);beam(o,a,b,w,2.75,2.9,sheet);for(let k of [-3.6,3.6]){pole(o,x+ux*k,z+uz*k,y,y+2.75,.14,grey);solid(x+ux*k,z+uz*k,x+ux*k,z+uz*k,.1,false)}beam(o,[x-ux*2,y,z-uz*2],[x+ux*2,y,z+uz*2],.45,.38,.46,shade(0x6f5338))}
  else{pole(o,x,z,y,y+4.6,.11,grey);beam(o,[x-ux*.6,y,z-uz*.6],[x+ux*.6,y,z+uz*.6],.22,4.55,4.66,sheet)}}
 fixed(o)}
{ // banks where the line is above the ground, and the bridge over the N2
 let sheets=new Map(),earth=shade(0x7b7263),wall=shade(0x9a958c),W=2.2,on=q=>over.some(([a,b])=>((q.x-a[0])*(b[0]-a[0])+(q.z-a[1])*(b[1]-a[1]))*((q.x-b[0])*(b[0]-a[0])+(q.z-b[1])*(b[1]-a[1]))<0&&hypot(q.x-a[0],q.z-a[1])<70)
 for(let [old,p] of tracks){if(!p.some(q=>q[1]>line9[0][1]))continue
  let q=joints(p,6);for(let i=1;i<q.length;i++){let [a,b]=[q[i-1],q[i]],g=gnd(a.x,a.z),h=gnd(b.x,b.z),up=Math.max(a.y-g,b.y-h);if(up<.12)continue
   let key=Math.floor(a.x/CELL)+','+Math.floor(a.z/CELL);if(!sheets.has(key))sheets.set(key,sheetOf())
   let o=sheets.get(key),mid={x:(a.x+b.x)/2,z:(a.z+b.z)/2},open=on(mid),P=(q,s,y)=>[q.x+q.nx*s*W,y,q.z+q.nz*s*W],top=.04,c=up>1?wall:earth
   face(o,[P(a,-1,a.y+top),P(b,-1,b.y+top),P(b,1,b.y+top),P(a,1,a.y+top)],[0,1,0],earth)
   for(let s of [-1,1]){face(o,[P(a,s,open?a.y-.75:g-.5),P(b,s,open?b.y-.75:h-.5),P(b,s,b.y+top),P(a,s,a.y+top)],[a.nx*s,0,a.nz*s],c)
    if(!open&&up>.45){let [u,,v]=P(a,s*.95,0),[e,,f]=P(b,s*.95,0);solid(u,v,e,f,.1,false,false,Math.min(g,h)-1,Math.min(a.y,b.y)-.2)}}
   if(open)face(o,[P(a,-1,a.y-.75),P(b,-1,b.y-.75),P(b,1,b.y-.75),P(a,1,a.y-.75)],[0,-1,0],shade(0x6f6d69))
   let was=i>1&&on({x:(q[i-2].x+a.x)/2,z:(q[i-2].z+a.z)/2}) // the walls that the bridge rests on
   if(i>1&&was!==open){face(o,[P(a,-1,g-.5),P(a,1,g-.5),P(a,1,a.y),P(a,-1,a.y)],[(open?1:-1)*(b.x-a.x),0,(open?1:-1)*(b.z-a.z)],wall);let [u,,v]=P(a,-1,0),[e,,f]=P(a,1,0);solid(u,v,e,f,.15,false,false,g-1,a.y-.2)}}
  for(let [a,b] of over){let x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,n=q.reduce((m,o)=>hypot(o.x-x,o.z-z)<hypot(m.x-x,m.z-z)?o:m);if(hypot(n.x-x,n.z-z)>9)continue
   let key='pier';if(!sheets.has(key))sheets.set(key,sheetOf());for(let s of [-1.2,1.2]){let u=n.x+n.nx*s,v=n.z+n.nz*s;pole(sheets.get(key),u,v,gnd(u,v)-.3,n.y-.7,.7,wall);solid(u,v,u,v,.4,true)}}}
 for(let o of sheets.values())fixed(o)}
{ // Cape Town Station: a deck on posts over the platforms
 let o=sheetOf(),q=spread(roof),y=7.2,c=shade(0x8f8c86),turn=area2(q)>0?1:-1;cover(o,q,()=>y+1,c);cover(o,q,()=>y,shade(0x6f6d69),-1)
 q.forEach(([x,z],i)=>{let [u,v]=q[(i+1)%q.length],l=hypot(u-x,v-z);if(l>.01)face(o,[[x,y,z],[u,y,v],[u,y+1.9,v],[x,y+1.9,z]],[(v-z)/l*turn,0,-(u-x)/l*turn],shade(0xb3aea4))})
 for(let [x,z] of posts){pole(o,x,z,gnd(x,z),y,.55,c);solid(x,z,x,z,.32,true)}
 fixed(o)
 let tubes=sheetOf();for(let [x,z] of posts)if(inside(x+4,z+3,roof))beam(tubes,[x-1.6,y,z+2.1],[x+1.6,y,z-2.1],.22,-.16,-.06,shade(0xfff3d6))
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
{let older=CITY.solidSources;CITY.solidSources=(x,z)=>[...older(x,z),...stands.filter(s=>hypot(s[1]-x,s[2]-z)-s[3]<62)]}
for(let [x,z,r,u,v] of portals)for(let k of [u,v])solid(x+k*cos(r),z-k*sin(r),x+k*cos(r),z-k*sin(r),.15,false)

// ---------------------------------------------------------------- the trains: X'Trapolis Mega sets of six cars
const CARS=6,LONG=21.5,WIDE=2.75,PITCH=21.92,FULL=CARS*PITCH
const BLUE=0x1d4f9e,PALE=0xd5dadd,GLASS=0x10151a
function carShape(cab){ // nose towards +z when cab is 1, -z when -1
 let o=sheetOf(),W=WIDE/2,L=LONG/2-.15,blue=shade(BLUE),pale=shade(PALE),glass=shade(GLASS),dark=shade(0x2b2e31),grey=shade(0x9ea3a6),y0=.95,y1=3.72
 let z0=cab<0?-L+.9:-L,z1=cab>0?L-.9:L
 for(let s of [-1,1]){let P=(z,y,e=0)=>[s*(W+e),y,z],n=[s,0,0],strip=(a,b,l,h,c,e=0)=>face(o,[P(a,l,e),P(b,l,e),P(b,h,e),P(a,h,e)],n,c)
  strip(z0,z1,y0,1.35,pale);strip(z0,z1,1.35,3.15,blue);face(o,[[s*W,3.15,z0],[s*W,3.15,z1],[s*(W-.42),y1,z1],[s*(W-.42),y1,z0]],[s*.8,.6,0],pale)
  strip(z0+.5,z1-.5,2.0,2.85,glass,.012)
  for(let d of [-6.6,0,6.6]){strip(d-.75,d+.75,1.08,3.05,pale,.03);strip(d-.62,d-.06,1.95,2.85,glass,.045);strip(d+.06,d+.62,1.95,2.85,glass,.045)}}
 face(o,[[-W+.42,y1,z0],[W-.42,y1,z0],[W-.42,y1,z1],[-W+.42,y1,z1]],[0,1,0],grey);face(o,[[-W,y0,z0],[W,y0,z0],[W,y0,z1],[-W,y0,z1]],[0,-1,0],dark)
 for(let z of [-4.5,4.5])beam(o,[0,0,z-2.6],[0,0,z+2.6],1.7,y1,y1+.26,grey)
 for(let e of [-1,1]){let z=e<0?z0:z1
  if(e===cab){let N=z+e*.9,B=[[-W,y0,z],[W,y0,z],[W,3.15,z],[-W,3.15,z]],w=W-.25 // a raked cab: black windscreen over a pale bumper
   face(o,[[-w,y0,N],[w,y0,N],[w,1.75,N],[-w,1.75,N]],[0,0,e],pale);face(o,[[-w,1.75,N],[w,1.75,N],[W-.42,3.35,z+e*.25],[-W+.42,3.35,z+e*.25]],[0,.3,e*.95],glass);face(o,[[-W+.42,3.35,z+e*.25],[W-.42,3.35,z+e*.25],[W-.42,y1,z],[-W+.42,y1,z]],[0,.6,e*.8],blue)
   for(let s of [-1,1]){face(o,[[s*W,y0,z],[s*w,y0,N],[s*w,1.75,N],[s*W,1.75,z]],[s*.9,0,e*.4],blue);face(o,[[s*W,1.75,z],[s*w,1.75,N],[s*(W-.42),3.35,z+e*.25],[s*W,3.15,z]],[s*.9,.1,e*.4],blue);face(o,[[s*W,3.15,z],[s*(W-.42),3.35,z+e*.25],[s*(W-.42),y1,z],[s*(W-.42),y1,z]],[s*.6,.6,e*.4],blue)
    face(o,[[s*.95-.17,1.3,N+e*.01],[s*.95+.17,1.3,N+e*.01],[s*.95+.17,1.52,N+e*.01],[s*.95-.17,1.52,N+e*.01]],[0,0,e],shade(0xfff6da,1.6))}
   face(o,[[-w,.45,N-e*.1],[w,.45,N-e*.1],[w,y0,N],[-w,y0,N]],[0,0,e],dark)}
  else{face(o,[[-W,y0,z],[W,y0,z],[W,3.15,z],[-W,3.15,z]],[0,0,e],dark);face(o,[[-W,3.15,z],[W,3.15,z],[W-.42,y1,z],[-W+.42,y1,z]],[0,0,e],dark);beam(o,[0,0,z],[0,0,z+e*.4],1.5,1.0,3.3,shade(0x1b1d1f),false)}}
 for(let z of [-7.2,7.2]){beam(o,[0,0,z-1.7],[0,0,z+1.7],2.1,.5,.85,dark);for(let k of [-1.15,1.15])for(let s of [-.56,.56])beam(o,[s,0,z+k-.42],[s,0,z+k+.42],.13,0,.84,dark)}
 beam(o,[0,0,-4.6],[0,0,4.6],2.3,.42,.95,dark)
 if(!cab)for(let s of [-1,1]){beam(o,[s*.55,y1+.1,-7.6],[s*.55,WIRE-RAIL-.45,-6.9],.05,0,.05,dark,false);beam(o,[s*.55,WIRE-RAIL-.45,-6.9],[s*.4,WIRE-RAIL-.02,-7.7],.05,-.05,0,dark,false)}
 if(!cab)beam(o,[-.8,0,-7.7],[.8,0,-7.7],.3,WIRE-RAIL-.05,WIRE-RAIL,dark)
 return build(o,plain,true)}
const body=[carShape(1),carShape(0),carShape(-1)]
const kinds=body.map((m,k)=>{let o=new T.InstancedMesh(m.geometry,trainMat(),k===1?200:50);o.count=0;o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.userData.still=true;S.add(o);return o})
function trainMat(){let m=plain.clone();m.roughness=.45;m.envMapIntensity=.7;return m}

// ---------------------------------------------------------------- the timetable
const EVERY=300,REST=100,DWELL=24,FAST=17,PULL=.8 // seconds between trains, at the terminus and at a stop; metres a second and its gain
// Where the front of a train is, t seconds after it sets off: stretches between stops, each speeding up, running and braking
function plan(line,stops,total,from,to){
 let legs=[],t=0,s=from;for(let q of [...stops,to]){let d=q-s,v=Math.min(FAST,Math.sqrt(d*PULL)),run=d/v+v/PULL;if(d>1){legs.push({t,s,d,v,run});t+=run}s=q;if(q!==to)t+=DWELL}
 return {time:t,at:u=>{let l=legs[0];for(let k of legs)if(k.t<=u)l=k;u=clamp(u-l.t,0,l.run);let a=l.v/PULL,back=l.run-u;return l.s+(u<a?.5*PULL*u*u:back<a?l.d-.5*PULL*back*back:.5*PULL*a*a+l.v*(u-a))},
  speed:u=>{let l=legs[0];for(let k of legs)if(k.t<=u)l=k;u-=l.t;return u<0||u>l.run?0:Math.min(l.v,PULL*u,PULL*(l.run-u))}}}
const lines_=ways.map(([name,home,p,calls])=>{
 let q=joints(p,10),total=q.at(-1).s,mid=calls.map(([a,b])=>(a+b)/2+FULL/2).filter(s=>s>(home?FULL+60:FULL+250)&&s<total-(home?250:60)) // the middle of the train stops at the middle of the platform
 let w={name,home,q,total};Object.assign(w,home?plan(q,mid,total,0,total-4):plan(q,mid,total,FULL+4,total+FULL));return w})
function along9(w,s){let q=w.q;if(s<=0)return q[0];let a=0,b=q.length-1;while(b-a>1){let m=(a+b)>>1;q[m].s<=s?a=m:b=m}let A=q[a],B=q[b],t=clamp((s-A.s)/(B.s-A.s||1),0,1);return {x:A.x+(B.x-A.x)*t,z:A.z+(B.z-A.z)*t,y:A.y+(B.y-A.y)*t}}
// a set comes home, waits at its platform and leaves again; the three lines are set a third of the time apart
const turns=[0,2,4].map((i,k)=>({out:lines_[i],home:lines_[i+1],late:k*EVERY/3}))
let clock9=0;const running=h=>h>=5&&h<20.5 // the first and last trains of the day
const trains9=[]
function timetable(dt){
 clock9+=dt;trains9.length=0
 for(let {out,home,late} of turns){let whole=home.time+REST+out.time,first=Math.floor((clock9-late-whole)/EVERY)+1,last=Math.floor((clock9-late)/EVERY)
  for(let n=first;n<=last;n++){let t=clock9-late-n*EVERY;if(t<0||t>whole)continue
   let w=t<home.time+REST/2?home:out,u=w===home?Math.min(t,home.time):Math.max(0,t-home.time-REST)
   trains9.push({id:out.name+n,w,s:w.at(u),v:w.speed(u)})}}}
let shown=new Set(),began=false
const m9=new T.Matrix4(),X9=new V3(),Y9=new V3(),Z9=new V3(),carsNow=[]
function place(x,z){
 for(let k of kinds)k.count=0;carsNow.length=0
 let out=running(hour),now=new Set()
 for(let t of trains9){ // outside the hours no new train sets out, but one on its way runs on
  if(!shown.has(t.id)&&began&&!out&&t.w.home&&t.s<FULL)continue;if(!shown.has(t.id)&&!out)continue
  now.add(t.id)
  for(let c=0;c<CARS;c++){let front=t.s-c*PITCH-.21;if(front<8||front-LONG>t.w.total-8)continue // still, or already, past the edge of the map
   let a=along9(t.w,front-3.5),b=along9(t.w,front-LONG+3.5),l=hypot(a.x-b.x,a.z-b.z);if(l<4)continue
   let o={x:(a.x+b.x)/2,z:(a.z+b.z)/2,y:(a.y+b.y)/2+RAIL,r:Math.atan2(a.x-b.x,a.z-b.z),v:t.v,id:t.id,first:c===0}
   carsNow.push(o);if(hypot(o.x-x,o.z-z)>reachOf()+400)continue
   // the cab cars are at the ends, whichever way the set runs
   let k=c===0?0:c===CARS-1?2:1,mesh=kinds[k];if(mesh.count>=mesh.instanceMatrix.count)continue
   Z9.set(a.x-b.x,a.y-b.y,a.z-b.z).normalize();X9.set(Z9.z,0,-Z9.x).normalize();Y9.crossVectors(Z9,X9);m9.makeBasis(X9,Y9,Z9).setPosition(o.x,o.y,o.z);mesh.setMatrixAt(mesh.count++,m9)}}
 for(let k of kinds)k.instanceMatrix.needsUpdate=true
 shown=now;began=true}
CITY.trains=carsNow

// ---------------------------------------------------------------- being in the way
// a point against a car of a train: how far it is inside, and which way is out
function within9(o,x,z,r){let dx=x-o.x,dz=z-o.z,c=cos(o.r),s=sin(o.r),across=dx*c-dz*s,on=dx*s+dz*c,ex=WIDE/2+r-Math.abs(across),ez=LONG/2+r-Math.abs(on);return ex>0&&ez>0?{ex,ez,nx:Math.sign(across||1)*c,nz:-Math.sign(across||1)*s}:null}
CITY.trainHit=(x,z,angle)=>{if(aloft!==GROUNDED&&aloft>gnd(x,z)+3.9)return false
 let low=aloft!==GROUNDED?aloft:gnd(x,z);for(let o of carsNow)if(Math.abs(o.x-x)<14&&Math.abs(o.z-z)<14&&o.y-low<2.6)for(let k of [-1.1,0,1.1])if(within9(o,x+k*sin(angle),z+k*cos(angle),.8))return true
 return false}
let blown=0
function shove(dt){
 for(let o of carsNow){if(Math.abs(o.x-pos.x)<14&&Math.abs(o.z-pos.z)<14&&!(ride.y>o.y+3.6)&&o.y-ride.y<2.6){
   for(let k of [-1.1,1.1]){let q=within9(o,pos.x+k*sin(a),pos.z+k*cos(a),.84);if(!q)continue
    pos.x+=q.nx*Math.min(q.ex,6*dt+.02)+sin(o.r)*o.v*dt;pos.z+=q.nz*Math.min(q.ex,6*dt+.02)+cos(o.r)*o.v*dt;if(o.v>1){a+=(k>0?1:-1)*dt*1.2;if(blown<=0){impactSound('land',Math.min(16,o.v),pos);blown=.7}}}}
  if(walk&&Math.abs(o.x-person.x)<14&&Math.abs(o.z-person.z)<14&&onfoot.hero.y<o.y+3.4&&o.y-onfoot.hero.y<2.6){let q=within9(o,person.x,person.z,.3);if(q){person.x+=q.nx*(q.ex+.01);person.z+=q.nz*(q.ex+.01);if(o.v>2&&blown<=0){impactSound('land',9,person);blown=.7}}}}
 blown-=dt}
// ---------------------------------------------------------------- sound: a rumble that grows with the speed, and the horn for someone on the line
let rumble=null,hoot=0
function noise(x,z){
 if(!motorCtx||motorCtx.state!=='running')return
 if(!rumble){let n=motorCtx.sampleRate*2,b=motorCtx.createBuffer(1,n,motorCtx.sampleRate),d=b.getChannelData(0),l=0;for(let i=0;i<n;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*9*(1+.35*Math.sin(i/motorCtx.sampleRate*PI*4))}
  let s=motorCtx.createBufferSource();s.buffer=b;s.loop=true;rumble=motorCtx.createGain();rumble.gain.value=0;s.connect(rumble);rumble.connect(motorCtx.destination);s.start();rumble.src=s}
 let loud=0,v=0,call=null;for(let o of carsNow){let d=hypot(o.x-x,o.z-z);if(d<220){let k=Math.min(1,o.v/12)/(1+(d/14)**1.5);if(k>loud){loud=k;v=o.v}
  if(o.first&&o.v>4&&d<130){let on=(x-o.x)*sin(o.r)+(z-o.z)*cos(o.r),by=Math.abs((x-o.x)*cos(o.r)-(z-o.z)*sin(o.r));if(on>8&&by<3.2)call=o}}}
 rumble.gain.setTargetAtTime(muted||paused?0:.5*loud,motorCtx.currentTime,.15);rumble.src.playbackRate.setTargetAtTime(.6+v/22,motorCtx.currentTime,.2)
 if(call&&!muted&&!paused&&motorCtx.currentTime>hoot){hoot=motorCtx.currentTime+3.5;let g=motorCtx.createGain(),t=motorCtx.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.06);g.gain.setValueAtTime(.16,t+1);g.gain.linearRampToValueAtTime(0,t+1.3);g.connect(motorCtx.destination)
  for(let f of [311,370,466]){let o=motorCtx.createOscillator();o.type='sawtooth';o.frequency.value=f;let q=motorCtx.createBiquadFilter();q.type='lowpass';q.frequency.value=1500;o.connect(q);q.connect(g);o.start(t);o.stop(t+1.35)}}}

// ---------------------------------------------------------------- every frame
{let older=CITY.step
 CITY.step=(x,z,dt)=>{let r=older(x,z,dt);let still=paused||launching
  timetable(still?0:Math.min(dt,.1));place(x,z);if(!still){shove(Math.min(dt,.1))}noise(x,z)
  let near=[...cells.values()].some(c=>hypot(c.x-x,c.z-z)<reach()[0]+300);if(near)for(let i=0;i<(launching?4:1);i++)if(!buildCells(x,z))break
  return r}}
CITY.trainClock=t=>{clock9=t;timetable(0)} // for tests
clock9=1000+Math.random()*EVERY}
