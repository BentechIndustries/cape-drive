// Finds roofs, ceilings and walls that vanish when someone looks at them from the wrong side: surfaces are drawn from
// one side only, so a porch without a ceiling shows the sky.
//
//   node tools/check_undersides.js                  every landmark
//   node tools/check_undersides.js "Garden"         only places whose name contains this
//   node tools/check_undersides.js --at 3207,1262,20   one spot in game metres, and how far around it
//
// Needs Playwright with Chromium. It stands on a grid of points around each place, wherever a person can stand, and looks
// up and around. It ends with exit code 1 if it sees the back of a surface that is not drawn from behind.
const {open_,chromium,LAUNCH}=require('./check_solid.js')
const args=process.argv.slice(2),at=args[0]==='--at'?args[1].split(',').map(Number):null,only=at?null:args[0]
const STEP=+process.env.STEP||2.5,WORKERS=+process.env.WORKERS||2
function prepare(){
 const v=new T.Vector3(),M=new T.Matrix4(),CELL=2
 // every triangle near a place in squares of two metres, with 1 for those that are drawn from the front only
 window.sieve=(x,z,r)=>{
  let P=[],one=[],who=[],cells=new Map(),near=(X,Z)=>hypot(X-x,Z-z)<r
  for(let o of drawnNear(x,z,r)){
   let g=o.geometry,p=g.attributes.position,ix=g.index,n=ix?ix.count:p.count,m=[o.material].flat(),spots=o.isInstancedMesh?o.count:1
   if(o.isInstancedMesh&&n>1500)continue
   let sided=k=>m.length>1?(m[(g.groups.find(q=>k>=q.start&&k<q.start+q.count)||{}).materialIndex||0]||m[0]).side:m[0].side
   for(let s=0;s<spots;s++){
    let w=o.matrixWorld;if(o.isInstancedMesh){o.getMatrixAt(s,M);M.premultiply(o.matrixWorld);if(!near(M.elements[12],M.elements[14]))continue;w=M}
    let flip=w.determinant()<0
    for(let k=0;k<n;k+=3){
     let q=[];for(let e=0;e<3;e++){v.fromBufferAttribute(p,ix?ix.getX(k+e):k+e).applyMatrix4(w);q.push(v.x,v.y,v.z)}
     if(!near(q[0],q[2])&&!near(q[3],q[5])&&!near(q[6],q[8]))continue
     if(flip)q=[...q.slice(0,3),...q.slice(6),...q.slice(3,6)]
     let id=one.length;P.push(...q);one.push(sided(k)===T.FrontSide&&!o.isInstancedMesh?1:0);who.push(o)
     let i0=Math.floor(Math.min(q[0],q[3],q[6])/CELL),i1=Math.floor(Math.max(q[0],q[3],q[6])/CELL),j0=Math.floor(Math.min(q[2],q[5],q[8])/CELL),j1=Math.floor(Math.max(q[2],q[5],q[8])/CELL)
     if((i1-i0)*(j1-j0)>4000)continue
     for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){let c=i*100003+j;cells.has(c)?cells.get(c).push(id):cells.set(c,[id])}}}}
  P=new Float64Array(P)
  // the nearest hit, the front where two backs lie together, as [distance, seen from behind, drawn from the front only]
  return (X,Y_,Z,dx,dy,dz,far)=>{
   let i=Math.floor(X/CELL),j=Math.floor(Z/CELL),si=dx>0?1:-1,sj=dz>0?1:-1,tx=dx?((i+(dx>0))*CELL-X)/dx:Infinity,tz=dz?((j+(dz>0))*CELL-Z)/dz:Infinity,best=far,hit=null
   for(let guard=0;guard<200;guard++){
    for(let id of cells.get(i*100003+j)||[]){
     let o=id*9,ax=P[o],ay=P[o+1],az=P[o+2],e1=P[o+3]-ax,e2=P[o+4]-ay,e3=P[o+5]-az,f1=P[o+6]-ax,f2=P[o+7]-ay,f3=P[o+8]-az
     let px=dy*f3-dz*f2,py=dz*f1-dx*f3,pz=dx*f2-dy*f1,det=e1*px+e2*py+e3*pz;if(Math.abs(det)<1e-9)continue
     let sx=X-ax,sy=Y_-ay,sz=Z-az,u=(sx*px+sy*py+sz*pz)/det;if(u<0||u>1)continue
     let qx=sy*e3-sz*e2,qy=sz*e1-sx*e3,qz=sx*e2-sy*e1,w=(dx*qx+dy*qy+dz*qz)/det;if(w<0||u+w>1)continue
     let t=(f1*qx+f2*qy+f3*qz)/det;if(t>.02&&t<far&&(t<best-.004||t<best+.004&&det>0)){best=t;hit=[t,det<0,one[id],who[id],id]}}
    let out=Math.min(tx,tz);if(best<=out||out>far)break
    if(tx<tz){i+=si;tx+=CELL/Math.abs(dx)}else{j+=sj;tz+=CELL/Math.abs(dz)}}
   return hit}}
 window.undersides=(x,z,r,step,ways=24)=>{
  let hits=sieve(x,z,r+45),seen=0,stands=0,bad=new Map()
  const first=(X,y,Z,a,e,far)=>{let q=hits(X,y,Z,sin(a)*cos(e),sin(e),cos(a)*cos(e),far);return q&&{d:q[0],back:q[1],hidden:q[1]&&q[2]}}
  for(let u=-r;u<=r;u+=step)for(let v=-r;v<=r;v+=step){
   if(hypot(u,v)>r)continue
   let X=x+u,Z=z+v,y=gnd(X,Z)+1.65,level=Array.from({length:12},(_,i)=>first(X,y,Z,i*PI/6,0,60))
   if(houseAt(X,Z)||level.some(h=>h&&h.d<.25)||level.filter(h=>h?.back).length>4)continue // in a wall, or inside something solid
   if(first(X,y,Z,0,-PI/2,1.6)?.back)continue;stands++
   for(let e of [.02,.12,.22,.35,.55,.8,1.05,1.35])for(let i=0;i<ways;i++){
    let a=i*2*PI/ways+e,h=first(X,y,Z,a,e,60);if(!h)continue;seen++
    if(h.hidden){let p=[X+sin(a)*cos(e)*h.d,y+sin(e)*h.d,Z+cos(a)*cos(e)*h.d];if(p[1]<gnd(p[0],p[2])-.05)continue // the hill lies before it, and the ground isn't one of these surfaces
     let k=[p[0],p[2]].map(c=>Math.round(c/4)).join();let o=bad.get(k)||{n:0,at:[+p[0].toFixed(1),+(p[1]-gnd(p[0],p[2])).toFixed(1),+p[2].toFixed(1)],eye:[+X.toFixed(1),+Z.toFixed(1)]};o.n++;bad.set(k,o)}}}
  return {stands,seen,bad:[...bad.values()].sort((a,b)=>b.n-a.n)}}}
if(require.main===module)(async()=>{
 let b=await chromium.launch(LAUNCH),pages=await Promise.all(Array.from({length:at||only?1:WORKERS},()=>open_(b)))
 for(let p of pages)await p.evaluate(prepare)
 let list=at?[['this spot',at[0],at[1],at[2]||26]]:(await pages[0].evaluate(()=>placesToCheck())).filter(q=>only?q[0].toLowerCase().includes(only.toLowerCase()):!/\d/.test(q[0])),wrong=0,next=0
 await Promise.all(pages.map(async p=>{for(let q;q=list[next++];){let [name,x,z,r]=q,o=await p.evaluate(async([x,z,r,s])=>{await goTo(x,z);return undersides(x,z,r,s)},[x,z,Math.min(r,60),STEP])
  let few=o.bad.reduce((s,q)=>s+q.n,0);if(few){wrong++;console.log(`${name}: ${few} of ${o.seen} looks from ${o.stands} spots meet a surface that vanishes; `+o.bad.slice(0,+process.env.MOST||4).map(q=>`x ${q.at[0]}, z ${q.at[2]}, ${q.at[1]} m up, seen from ${q.eye}`).join('; '))}else if(process.env.ALL)console.log(name+': fine, '+o.stands+' spots')}}))
 for(let p of pages)for(let e of p.errors){console.log('page error:',e);wrong++}
 console.log(`${list.length} places, ${wrong?wrong+' with surfaces that vanish':'all drawn from below'}`)
 await b.close();process.exit(wrong?1:0)})()
