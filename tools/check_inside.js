// Looks inside the malls for surfaces that flicker: two of them in one plane, or so close together that a graphics card
// can't tell which is in front.
//
//   node tools/check_inside.js                      every place with an inside of its own
//   node tools/check_inside.js "Victoria Wharf"     only places whose name contains this
//
// Needs Playwright with Chromium. It reads the triangles themselves, not a picture, so the answer is the same for every
// graphics card. Only surfaces that differ in colour or material and that can be seen from at least one side count.
// The steps of the escalators are looked at in several positions. It ends with exit code 1 if it finds any.
const {open_,chromium,LAUNCH}=require('./check_solid.js')
const only=process.argv[2]||'',GAP=+process.env.GAP||.004 // metres

// ---- runs in the page
function closeSurfaces(name,GAP,LINES){
 const site=CITY.malls.find(s=>s.place.name===name),lines=new Map() // the lines of code that drew each piece
 Error.stackTraceLimit=9;site.place.traced=(b,mid)=>{let w=lines.get(b);if(!w)lines.set(b,w=[]);w.push({mid,by:Error().stack.split('\n').slice(3).map(l=>l.match(/(\w+)?[^/]*?([\w-]+)\.js:(\d+)/)).filter(Boolean).map(q=>q[2]+':'+q[3]).filter((l,i,a)=>l!==a[i-1]).slice(0,+LINES).join(' < ')})}
 if(!site.scene)site.look()
 const drawn=[...lines.values()]
 const P=[],C=[],K=[],W=[],MID=[],v=new T.Vector3(),M=new T.Matrix4(),add=(a,b,c,col,kind,from)=>{
  let [ux,uy,uz]=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],[wx,wy,wz]=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,l=Math.hypot(nx,ny,nz)
  if(l<4e-4)return;nx/=l;ny/=l;nz/=l
  if(ny<-.001||Math.abs(ny)<=.001&&(nx<-.001||Math.abs(nx)<=.001&&nz<0)){nx=-nx;ny=-ny;nz=-nz}
  P.push([a,b,c,nx,ny,nz]);C.push(col);K.push(kind);W.push(from?.by);let m=from?.mid;MID.push(m?Math.sign((m[0]-X0-a[0])*nx+(m[1]-a[1])*ny+(m[2]-Z0-a[2])*nz):0)}
 site.scene.updateMatrixWorld(true)
 const HIGH=site.place.levels,SLAB=site.place.slab
 const X0=(site.place.bounds[0]+site.place.bounds[2])/2,Z0=(site.place.bounds[1]+site.place.bounds[3])/2 // near the middle, for the sake of precision
 const read=(o,kind,who)=>{
  let g=o.geometry,p=g.attributes.position,col=g.attributes.color,ix=g.index,n=ix?ix.count:p.count
  for(let s=0;s<(o.isInstancedMesh?o.count:1);s++){
   M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getMatrixAt(s,M);M.premultiply(o.matrixWorld)}
   for(let k=0;k<n;k+=3){let q=[0,1,2].map(e=>{let i=ix?ix.getX(k+e):k+e;v.fromBufferAttribute(p,i).applyMatrix4(M);return [v.x-X0,v.y,v.z-Z0]}),i=ix?ix.getX(k):k;add(...q,col?[col.getX(i),col.getY(i),col.getZ(i)]:[1,1,1],kind,who?who[Math.floor(k/6)]:kind)}}}
 const names=new Map(Object.entries(site.materials).map(([k,m])=>[m,k]))
 for(let o of site.scene.children)if(o.isMesh&&names.has(o.material))read(o,names.get(o.material),drawn[o.userData.order])
 for(let i=0;i<4;i++){site.moveSteps(.17);read(site.steps,'step',Array(1e5).fill({by:'moving steps'}))}
 const n=P.length,CELL=2,cells=new Map(),box=P.map(([a,b,c])=>[0,1,2].flatMap(i=>[Math.min(a[i],b[i],c[i]),Math.max(a[i],b[i],c[i])]))
 box.forEach((b,i)=>{for(let x=Math.floor(b[0]/CELL);x<=Math.floor(b[1]/CELL);x++)for(let y=Math.floor(b[2]/CELL);y<=Math.floor(b[3]/CELL);y++)for(let z=Math.floor(b[4]/CELL);z<=Math.floor(b[5]/CELL);z++){let k=x+','+y+','+z,c=cells.get(k);c?c.push(i):cells.set(k,[i])}})
 // how far something can be seen from a point, up to two metres: what lies closer than that hides it
 const open=(p,d,skip)=>{let best=2
  for(let s=0;s<=2;s+=1){let c=cells.get([0,1,2].map(i=>Math.floor((p[i]+d[i]*s)/CELL)).join())||[]
   for(let i of c){if(skip.has(i)||K[i]==='glass'||K[i]==='shutter')continue;let [a,b,q,nx,ny,nz]=P[i],den=nx*d[0]+ny*d[1]+nz*d[2];if(Math.abs(den)<1e-6)continue
    let t=((a[0]-p[0])*nx+(a[1]-p[1])*ny+(a[2]-p[2])*nz)/den;if(t<.0005||t>best)continue
    let h=[0,1,2].map(e=>p[e]+d[e]*t),side=(u,w)=>((w[1]-u[1])*(h[2]-u[2])-(w[2]-u[2])*(h[1]-u[1]))*nx+((w[2]-u[2])*(h[0]-u[0])-(w[0]-u[0])*(h[2]-u[2]))*ny+((w[0]-u[0])*(h[1]-u[1])-(w[1]-u[1])*(h[0]-u[0]))*nz
    let r=[side(a,b),side(b,q),side(q,a)];if(r.every(e=>e>=0)||r.every(e=>e<=0))best=t}}
  return best}
 const clip=(poly,a,b,s)=>{let out=[],f=p=>s*((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]));for(let i=0;i<poly.length;i++){let p=poly[i],q=poly[(i+1)%poly.length],u=f(p),w=f(q);if(u>=0)out.push(p);if(u>=0!==w>=0){let t=u/(u-w);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}}return out}
 const area=p=>{let s=0;for(let i=0;i<p.length;i++){let [a,b]=p[i],[c,d]=p[(i+1)%p.length];s+=a*d-b*c}return s/2}
 const found=new Map(),tried=new Set();let count=0
 for(let c of cells.values())for(let e=0;e<c.length;e++)for(let f=e+1;f<c.length;f++){
  let i=c[e],j=c[f],A=P[i],B=P[j],a=box[i],b=box[j]
  if(a[0]>b[1]+GAP||b[0]>a[1]+GAP||a[2]>b[3]+GAP||b[2]>a[3]+GAP||a[4]>b[5]+GAP||b[4]>a[5]+GAP)continue
  if(A[3]*B[3]+A[4]*B[4]+A[5]*B[5]<.99995)continue
  let N=A.slice(3),off=Math.max(...B.slice(0,3).map(p=>Math.abs((p[0]-A[0][0])*N[0]+(p[1]-A[0][1])*N[1]+(p[2]-A[0][2])*N[2])));if(off>GAP)continue
  if(K[i]==='glass'&&K[j]==='glass'||K[i]==='step'&&K[j]==='step')continue
  if(K[i]===K[j]&&C[i].every((q,k)=>Math.abs(q-C[j][k])<.02)&&/paint|glow|exit|step/.test(K[i]))continue // one colour: nothing to see
  let id=i*n+j;if(tried.has(id))continue;tried.add(id)
  let m=N.map(Math.abs),k=m.indexOf(Math.max(...m)),[u,w]=[[1,2],[2,0],[0,1]][k],flat=t=>t.map(p=>[p[u],p[w]]),S=flat(A.slice(0,3)),R=flat(B.slice(0,3)),s=Math.sign(area(R))
  for(let q=0;q<3&&S.length;q++)S=clip(S,R[q],R[(q+1)%3],s)
  let size=S.length>2?Math.abs(area(S))/m[k]:0;if(size<.003)continue
  let mid=[0,0];for(let p of S){mid[0]+=p[0]/S.length;mid[1]+=p[1]/S.length}
  let p=[0,0,0];p[u]=mid[0];p[w]=mid[1];p[k]=A[0][k]-((mid[0]-A[0][u])*N[u]+(mid[1]-A[0][w])*N[w])/N[k]
  // from which side can they be seen? Not from inside the box they belong to, from within a floor or from under the building
  let skip=new Set([i,j]),from=z=>{let y=p[1]+N[1]*z*.1;return MID[i]!==z&&MID[j]!==z&&y>-.01&&!HIGH.some(h=>y>h-SLAB+.01&&y<h-.01)&&open(p.map((q,e)=>q+N[e]*.005*z),N.map(q=>q*z),skip)>.05};if(!from(1)&&!from(-1))continue
  count++;let key=[W[i]+' '+K[i],W[j]+' '+K[j]].sort().join('  and  ')+(k===1?', level':', upright')+(off>.0008?`, ${(off*1000).toFixed(0)} mm apart`:', same plane'),o=found.get(key)||{key,n:0,size:0,at:[]};o.n++;o.size+=size;if(o.at.length<400)o.at.push([size,+(p[0]+X0).toFixed(2),+p[1].toFixed(2),+(p[2]+Z0).toFixed(2),C[i].map(q=>+q.toFixed(2)).join('/'),C[j].map(q=>+q.toFixed(2)).join('/')]);found.set(key,o)}
 return {triangles:n,count,list:[...found.values()].map(o=>({...o,at:o.at.sort((p,q)=>q[0]-p[0]).slice(0,40)})).sort((p,q)=>q.size-p.size)}}
module.exports={closeSurfaces}
if(require.main===module)(async()=>{
 let b=await chromium.launch(LAUNCH),p=await open_(b),wrong=0
 for(let name of await p.evaluate(()=>CITY.malls.map(s=>s.place.name))){
  if(!name.toLowerCase().includes(only.toLowerCase()))continue
  let o=await p.evaluate(`(${closeSurfaces})(${JSON.stringify(name)},${GAP},${+process.env.LINES||2})`)
  console.log(`${name}: ${o.triangles} triangles, ${o.count?o.count+' pairs that flicker':'none that flicker'}`);wrong+=o.count
  for(let q of o.list){console.log(`  ${q.key}: ${q.n} pairs, ${q.size.toFixed(2)} square metres`);for(let a of q.at.slice(0,+process.env.MOST||3))console.log(`    x ${a[1]}, ${a[2]} m up, z ${a[3]}   ${a[0].toFixed(3)} m2   colours ${a[4]} and ${a[5]}`)}}
 for(let e of p.errors){console.log('page error:',e);wrong++}
 await b.close();process.exit(wrong?1:0)})()
