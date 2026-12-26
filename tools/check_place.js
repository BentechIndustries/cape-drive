// Walks round a place and looks for what a player would notice: walls, roofs and porches that are missing from behind, from
// below or from above, things that float or hang over a slope, loose drainpipes, and posts that a player goes straight through.
//
//   node tools/check_place.js 7030,4624                  one place, everything within 40 m of it, in game metres
//   node tools/check_place.js 7030,4624,90 7220,4521     more than one place, the first with its own distance
//   node tools/check_place.js "Clock Tower"              places on the map whose name contains this
//   add --pictures folder                                also saves what the player sees, from all round and from above, and
//                                                        each fault beside the same view with the missing sides in magenta
//
// Needs Playwright with Chromium. Run it for every place that is built or changed, before it is called ready, and look at
// the pictures too: it can't tell whether something looks right. check_walls.js, check_solid.js and check_overlap.js look
// for other things. It ends with exit code 1 if it finds a fault.
//
// Missing faces: walls and roofs are drawn from one side only. Every spot round the place where someone can stand is
// drawn with the wrong sides in one bright colour, so whatever shows that colour can be looked through. Floating: every
// piece has to rest on the ground or on another piece that does.
const {open_,chromium,LAUNCH}=require('./check_solid.js'),fs=require('fs'),path=require('path')
const args=process.argv.slice(2),flag=args.indexOf('--pictures'),folder=flag<0?null:args.splice(flag,2)[1]
const LEAST=24 // pixels of one colour before a missing face counts, in a picture of SIDE by SIDE pixels
const SIDE=224,WIDE=.45 // metres

// ---- runs in the page
function prepareWalk(SIDE,LEAST){
 const V=T.Vector3,ray=new T.Raycaster(),A=new V,B_=new V,n=new V,still=o=>{for(let p=o;p;p=p.parent)if(p.userData.moves)return false;return true}
 renderer.setPixelRatio?.(1)
 // the right side in black, the wrong side in magenta. The wrong side is drawn a touch further off: where a wall is made of two
 // faces back to back, the right one of the two is what the player sees
 const front=new T.MeshBasicMaterial({color:0x000000,side:T.FrontSide,fog:false,toneMapped:false}),back=new T.MeshBasicMaterial({color:0xff00ff,side:T.BackSide,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:8}),probe=new T.MeshBasicMaterial({side:T.DoubleSide})
 const sheet=new T.WebGLRenderTarget(SIDE,SIDE),dots=new Uint8Array(SIDE*SIDE*4),eye=new T.PerspectiveCamera(90,1,.06,400)
 const oneSided=o=>o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&o.material.side===T.FrontSide&&!o.material.transparent&&!o.material.isShaderMaterial&&o.geometry.attributes.position?.array&&o.geometry.index?.array!==null&&o.userData.still
 const all=f=>{let look=o=>{if(!o.visible||o===rig||o===onfoot.body.root)return;f(o);for(let c of o.children)look(c)};look(S)}
 // plain copies of what is drawn, seen from both sides. The game lets go of some numbers once they are on the graphics card, so a
 // copy has numbers of its own
 const bare=new WeakMap,plainOf=o=>{let g=bare.get(o.geometry);if(!g){g=new T.BufferGeometry;let P=o.geometry.attributes.position;g.setAttribute('position',P.isInterleavedBufferAttribute?P:new T.BufferAttribute(P.array,P.itemSize));let I=o.geometry.index;g.setIndex(I&&new T.BufferAttribute(I.array,1));g.boundingSphere=o.geometry.boundingSphere;bare.set(o.geometry,g)}
  let m=new T.Mesh(g,probe);m.matrixAutoUpdate=false;m.matrixWorld.copy(o.matrixWorld);m.from=o;return m}
 // a scene of its own to look for wrong sides in: the walls in one colour in front and another behind, whatever is drawn from
 // both sides, and the ground. No trees, people or shadows, so that nothing hides a fault and it takes no time.
 window.walkTo=async(x,z)=>{ // until everything close by is there. Squares further off may still be on their way
  walk=true;person.set(x,0,z);let t=performance.now()
  do{CITY.hurry();CITY.step(x,z,.5);await new Promise(r=>setTimeout(r,2))}while(!CITY.settled(x,z)&&performance.now()-t<180000);CITY.mustBeReady(x,z)
  onfoot.hero.x=NaN;onfoot.harden(x,z,true);for(let i=0;i<60;i++)onfoot.harden(x,z);for(let i=0;i<24;i++)CITY.arrange?.(x,z);S.updateMatrixWorld(true)}
 let walls=[],stage=new T.Scene,plain=new T.MeshBasicMaterial({color:0x00ff00,side:T.DoubleSide,fog:false})
 window.lookAt=(x,z,r)=>{
  cullSectors(x,z);walls=[];stage.clear();stage.background=new T.Color(0,0,0)
  let near=o=>{if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();let s=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);return hypot(s.center.x-x,s.center.z-z)-s.radius<r+90}
  all(o=>{
   if(o===hills||!o.isMesh||!still(o))return
   if(oneSided(o)){if(near(o)){let m=plainOf(o);walls.push(m);for(let side of [front,back]){let c=plainOf(o);c.material=side;stage.add(c)}}}
   else if(o.userData.still&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&o.material.side===T.DoubleSide&&!o.material.transparent&&!o.material.alphaTest&&o.geometry.attributes.position?.array&&near(o)){let m=plainOf(o);m.material=plain;stage.add(m)}})
  let n=Math.ceil((r+40)/2)*2,p=[],ix=[];for(let i=-n;i<=n;i+=2)for(let j=-n;j<=n;j+=2){p.push(x+i,gnd(x+i,z+j)-.03,z+j);let k=p.length/3-1,w=n+1;if(i>-n&&j>-n)ix.push(k,k-1,k-w,k-1,k-w-1,k-w)}
  let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);let floor_=new T.Mesh(g,plain);floor_.ground=true;stage.add(floor_)}
 const cast=(x,y,z,dx,dy,dz,far)=>{ray.set(A.set(x,y,z),B_.set(dx,dy,dz).normalize());ray.near=0;ray.far=far;return ray.intersectObjects(walls,false)[0]}
 const wrong=h=>n.copy(h.face.normal).dot(ray.ray.direction)>0
 // how many of 12 ways out leave more solids than they enter: nearly all of them from inside a building
 const buried=(x,y,z)=>{let bad=0;for(let i=0;i<12;i++){ray.set(A.set(x,y,z),B_.set(sin(i*PI/6+.1),.01,cos(i*PI/6+.1)).normalize());ray.near=0;ray.far=2000;let out=0;for(let h of ray.intersectObjects(walls,false))out+=wrong(h)?1:-1;if(out>0)bad++}return bad}
 // Where a player can walk to: from the edge, and from every open spot, as far as no wall is in the way at the height of the hip.
 // Rooms nobody can get into are left out that way, and a building with a wall missing is not.
 window.spotsRound=(cx,cz,r)=>{
  const STEP=1.5,R=r+12,N=Math.ceil(R/STEP),cuts=new Map,key=(a,b)=>a*8192+b,at=i=>[cx+(i%(2*N+1)-N)*STEP,cz+(Math.floor(i/(2*N+1))-N)*STEP]
  for(let m of stage.children){if(m.material===plain&&!m.from||m.material===back)continue
   let P=m.geometry.attributes.position,I=m.geometry.index?.array,n_=I?I.length:P.count,E=m.matrixWorld,q=[new V,new V,new V]
   for(let t=0;t<n_;t+=3){let k=I?I[t]:t;if(Math.abs(P.getX(k)+E.elements[12]-cx)>R+60||Math.abs(P.getZ(k)+E.elements[14]-cz)>R+60)continue
    q.forEach((v,j)=>v.fromBufferAttribute(P,I?I[t+j]:t+j).applyMatrix4(E))
    let x=(q[0].x+q[1].x+q[2].x)/3,z=(q[0].z+q[1].z+q[2].z)/3,lo=Math.min(q[0].y,q[1].y,q[2].y),hi=Math.max(q[0].y,q[1].y,q[2].y),G=gnd(x,z)+1;if(lo>G||hi<G)continue
    if(Math.abs(n.crossVectors(A.subVectors(q[1],q[0]),B_.subVectors(q[2],q[0])).normalize().y)>.5)continue
    let c=[[0,1],[1,2],[2,0]].map(([i,j])=>[q[i].x,q[i].z,q[j].x,q[j].z]).sort((a,b)=>hypot(b[2]-b[0],b[3]-b[1])-hypot(a[2]-a[0],a[3]-a[1]))[0],[x0,z0,x1,z1]=c // the whole width of the wall
    for(let i=Math.floor(Math.min(x0,x1)/STEP);i<=Math.floor(Math.max(x0,x1)/STEP);i++)for(let j=Math.floor(Math.min(z0,z1)/STEP);j<=Math.floor(Math.max(z0,z1)/STEP);j++){let k=key(i,j);cuts.has(k)?cuts.get(k).push([x0,z0,x1,z1]):cuts.set(k,[[x0,z0,x1,z1]])}}}
  const side=(a,b,c,d,x,z)=>(c-a)*(z-b)-(d-b)*(x-a),shut=(a,b,c,d)=>{for(let i=Math.floor(Math.min(a,c)/STEP);i<=Math.floor(Math.max(a,c)/STEP);i++)for(let j=Math.floor(Math.min(b,d)/STEP);j<=Math.floor(Math.max(b,d)/STEP);j++)for(let [x,z,u,v] of cuts.get(key(i,j))||[])if(side(a,b,c,d,x,z)*side(a,b,c,d,u,v)<=0&&side(x,z,u,v,a,b)*side(x,z,u,v,c,d)<=0)return true;return false}
  let W=2*N+1,free=new Uint8Array(W*W),next=[]
  for(let i=0;i<W*W;i++){let [x,z]=at(i),edge=i%W===0||i%W===W-1||i<W||i>=W*(W-1);if(houseAt(x,z)||!edge&&(i%W%5||Math.floor(i/W)%5))continue;let y=footing(x,z)+1.65;if(cast(x,y,z,0,1,0,60)||buried(x,y,z)>6)continue;free[i]=1;next.push(i)}
  while(next.length){let i=next.pop(),[x,z]=at(i);for(let k of [i%W?i-1:-1,(i+1)%W?i+1:-1,i-W,i+W]){if(k<0||k>=W*W||free[k])continue;let [u,v]=at(k);if(shut(x,z,u,v))continue;free[k]=1;next.push(k)}}
  let list=[],gap=Math.max(3,Math.round(r/6/STEP));for(let i=0;i<W*W;i++){let [x,z]=at(i);if(!free[i]||hypot(x-cx,z-cz)>r+2)continue
   let roofed=houseAt(x,z)||!!deckAt(x,z);if((i%W+Math.floor(i/W)%2)%(roofed?2:gap)||Math.floor(i/W)%(roofed?2:gap))continue // more of them in porches and arcades
   let y=footing(x,z)+1.65;if(buried(x,y,z)>6)continue // a room that a gap somewhere led into
   list.push([+x.toFixed(1),+y.toFixed(2),+z.toFixed(1)])}
  return list}
 // everything that shows its wrong side from here
 const SEEN=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,.001],[0,-1,.001]]
 window.holesFrom=(x,y,z,low)=>{
  if(low&&buried(x,y,z)>6)return []
  let found=[],was=renderer.getRenderTarget(),tone=renderer.toneMapping;renderer.toneMapping=T.NoToneMapping
  eye.position.set(x,y,z)
  for(let d of low?SEEN:SEEN.slice(0,5)){
   eye.up.set(0,Math.abs(d[1])>.5?0:1,Math.abs(d[1])>.5?1:0);eye.lookAt(x+d[0],y+d[1],z+d[2]);eye.updateMatrixWorld()
   renderer.setRenderTarget(sheet);renderer.render(stage,eye);renderer.readRenderTargetPixels(sheet,0,0,SIDE,SIDE,dots)
   let seen=new Uint8Array(SIDE*SIDE),wide=new Uint8Array(SIDE*SIDE),is=i=>dots[4*i]>250&&dots[4*i+1]<5&&dots[4*i+2]>250
   for(let i=0;i<seen.length;i++){if(seen[i]||!is(i))continue
    let pile=[i],got=[];seen[i]=1;while(pile.length){let k=pile.pop();got.push(k);for(let q of [k%SIDE?k-1:-1,(k+1)%SIDE?k+1:-1,k-SIDE,k+SIDE])if(q>=0&&q<seen.length&&!seen[q]&&is(q)){seen[q]=1;pile.push(q)}}
    if(got.length<LEAST)continue
    // the largest square that fits in, so that the slit under the edge of a roof does not count
    got.sort((a,b)=>a-b);let best=0,k=got[0];for(let i of got){let v=wide[i]=1+(i%SIDE&&i>=SIDE?Math.min(wide[i-1],wide[i-SIDE],wide[i-SIDE-1]):0);if(v>best){best=v;k=i-(v>>1)-(v>>1)*SIDE}}
    // the middle one of its points, put back in the world
    let w=A.set((k%SIDE+.5)/SIDE*2-1,(Math.floor(k/SIDE)+.5)/SIDE*2-1,.5).unproject(eye).sub(eye.position).normalize().toArray(),h=cast(x,y,z,...w,400)
    if(h&&wrong(h))found.push({at:h.point.toArray().map(v=>+v.toFixed(1)),far:h.distance,n:got.length,size:+(best*h.distance*2/SIDE/Math.max(.25,Math.abs(n.copy(h.face.normal).dot(ray.ray.direction)))).toFixed(2),wide:best*h.distance*2/SIDE,facing:h.face.normal.toArray().map(v=>+v.toFixed(2)),eye:[x,y,z].map(v=>+v.toFixed(1))})}}
  renderer.setRenderTarget(was);renderer.toneMapping=tone
  return found}

 // Drainpipes: each has its wall right behind it from top to bottom, comes down to something, and stands alone on its corner.
 window.pipesNear=(cx,cz,r)=>{
  let out=[],list=[...holdsNear(cx,cz,r)].filter(o=>o.pipe&&!o.raw&&!o.rope&&!o.drawn&&!o.bare&&hypot(o.x-cx,o.z-cz)<r),seen=new Set
  let tell=(o,why,y)=>out.push({at:[o.x,y,o.z].map(v=>+v.toFixed(1)),why,eye:[o.x+o.nx*5+o.nz*2,y+1,o.z+o.nz*5-o.nx*2].map(v=>+v.toFixed(1))})
  for(let o of list){if(seen.has(o))continue
   let X=o.x+o.nx*(o.off+.08),Z=o.z+o.nz*(o.off+.08),bare=0,last=0,n=Math.max(3,Math.ceil(o.y1-o.y0))
   for(let i=0;i<=n;i++){let y=o.y0+.3+(o.y1-o.y0-.6)*i/n,h=cast(X,y,Z,-o.nx,0,-o.nz,.7);if(!h||wrong(h)){bare++;last=y}}
   if(bare>1)tell(o,`has no wall behind it for ${(bare/(n+1)*(o.y1-o.y0)).toFixed(1)} m`,last)
   let foot=footing(X,Z);if(!o.link&&o.y0-foot>.5&&!cast(X,o.y0+.1,Z,0,-1,0,.8))tell(o,`ends ${(o.y0-foot).toFixed(1)} m above the ground`,o.y0)
   let twin=list.find(q=>q!==o&&hypot(q.x-o.x,q.z-o.z)<1.3&&q.y0<o.y1&&q.y1>o.y0);if(twin){seen.add(twin);tell(o,'has a second one beside it',o.y1-1)}}
  return out}

 // ---- pieces: triangles that share corners, with the ground height under them
 window.piecesNear=(cx,cz,r)=>{
  let out=[],push=(q,kind)=>{if(q.x1>cx-r&&q.x0<cx+r&&q.z1>cz-r&&q.z0<cz+r)out.push({...q,kind})}
  all(o=>{
   if(!o.isMesh||!still(o)||o===hills||o.isSkinnedMesh)return
   let m=[o.material].flat()[0],g=o.geometry,P=g.attributes.position;if(!P?.array||m.isShaderMaterial||m.polygonOffset&&!o.isInstancedMesh)return
   if(foliageSet.has(g)||g===palmBlade)return
   if(o.isInstancedMesh){
    if(!m.userData.onLand||!o.frustumCulled&&!o.userData.all)return // crowds and cars
    if(!g.boundingBox)g.computeBoundingBox();let M=new T.Matrix4,b=new T.Box3
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);let e=M.elements;if(Math.abs(e[12]-cx)>r+4||Math.abs(e[14]-cz)>r+4)continue
     b.copy(g.boundingBox).applyMatrix4(M);let G=gnd(e[12],e[14])-shelfAt(e[12],e[14]);push({x0:b.min.x,x1:b.max.x,z0:b.min.z,z1:b.max.z,y0:b.min.y+G,y1:b.max.y+G,post:b.max.y-b.min.y>1&&Math.hypot(b.max.x-b.min.x,b.max.z-b.min.z)<.9,x:e[12],z:e[14]},'shape')}
    return}
   if(!o.userData.still)return
   if(!g.boundingSphere)g.computeBoundingSphere();let s=g.boundingSphere.clone().applyMatrix4(o.matrixWorld);if(hypot(s.center.x-cx,s.center.z-cz)-s.radius>r)return
   let I=g.index?.array,N=I?I.length:P.count,W=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){A.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld);W.set([A.x,A.y,A.z],3*i)}
   let up=new Int32Array(P.count).map((_,i)=>i),top=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},join=(a,b)=>{up[top(a)]=top(b)},spot=new Map
   for(let t=0;t<N;t+=3){let a=I?I[t]:t,b=I?I[t+1]:t+1,c=I?I[t+2]:t+2;if([0,2].some(k=>{let m=k?cz:cx,v=[W[3*a+k],W[3*b+k],W[3*c+k]];return Math.min(...v)>m+r+30||Math.max(...v)<m-r-30}))continue;join(a,b);join(b,c)
    for(let i of [a,b,c]){let k=Math.round(W[3*i]*40)+','+Math.round(W[3*i+1]*40)+','+Math.round(W[3*i+2]*40),j=spot.get(k);if(j===undefined)spot.set(k,i);else join(i,j)}}
   let made=new Map;for(let i of spot.values()){let k=top(i),q=made.get(k);if(!q)made.set(k,q={x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9,low:1e9,pts:[]});let x=W[3*i],y=W[3*i+1],z=W[3*i+2];q.x0=Math.min(q.x0,x);q.x1=Math.max(q.x1,x);q.y0=Math.min(q.y0,y);q.y1=Math.max(q.y1,y);q.z0=Math.min(q.z0,z);q.z1=Math.max(q.z1,z);q.low=Math.min(q.low,y-footing(x,z));q.pts.push([x,y,z])}
   for(let q of made.values()){q.x=(q.x0+q.x1)/2;q.z=(q.z0+q.z1)/2;q.post=q.y1-q.y0>1&&hypot(q.x1-q.x0,q.z1-q.z0)<.9;push(q,o.material===cells.railMat?'rail':'part')}})
  return out}
 window.floating=(cx,cz,r)=>{
  let list=piecesNear(cx,cz,r+14),T_=.09,rests=list.map(q=>q.low!==undefined?q.low<.1:q.y0-gnd(q.x,q.z)<.12),grid=new Map,cell=3
  list.forEach((q,i)=>{for(let a=Math.floor((q.x0-T_)/cell);a<=Math.floor((q.x1+T_)/cell);a++)for(let b=Math.floor((q.z0-T_)/cell);b<=Math.floor((q.z1+T_)/cell);b++){let k=a+','+b;grid.has(k)?grid.get(k).push(i):grid.set(k,[i])}})
  let next=[];rests.forEach((v,i)=>v&&next.push(i))
  while(next.length){let i=next.pop(),q=list[i];for(let a=Math.floor((q.x0-T_)/cell);a<=Math.floor((q.x1+T_)/cell);a++)for(let b=Math.floor((q.z0-T_)/cell);b<=Math.floor((q.z1+T_)/cell);b++)for(let j of grid.get(a+','+b)||[]){if(rests[j])continue;let p=list[j];if(p.x0<q.x1+T_&&p.x1>q.x0-T_&&p.z0<q.z1+T_&&p.z1>q.z0-T_&&p.y0<q.y1+T_&&p.y1>q.y0-T_){rests[j]=true;next.push(j)}}}
  let inside_=q=>hypot(q.x-cx,q.z-cz)<r,bad=list.filter((q,i)=>!rests[i]&&inside_(q)&&Math.max(q.x1-q.x0,q.y1-q.y0,q.z1-q.z0)>.2)
  let air=bad.map(q=>({at:[q.x,q.y0,q.z].map(v=>+v.toFixed(1)),over:+(q.y0-footing(q.x,q.z)).toFixed(2),size:[q.x1-q.x0,q.y1-q.y0,q.z1-q.z0].map(v=>+v.toFixed(2)),kind:q.kind}))
  // rests on the ground at one end and hangs over it at the other: the lowest corners all along, each against the ground below
  let hang=[];for(let q of list){if(!q.pts||!inside_(q)||q.low>.1||q.y1-q.y0<.25||q.y1-q.y0>40)continue
   let feet=new Map;for(let [x,y,z] of q.pts){let k=Math.round(x*4)+','+Math.round(z*4),f=feet.get(k);if(!f||y<f[1])feet.set(k,[x,y,z])}
   let worst=null;for(let [x,y,z] of feet.values()){let gap=y-footing(x,z);if(gap<.15||gap>1.6||y>q.y0+.3)continue
    let h=cast(x,y-.03,z,0,-1,0,gap-.08),under=h||list.some(p=>p!==q&&p.x0-.12<x&&p.x1+.12>x&&p.z0-.12<z&&p.z1+.12>z&&p.y0<y-.05&&p.y1>y-.12);if(!under&&(!worst||gap>worst[3]))worst=[x,y,z,gap]}
   if(worst)hang.push({at:worst.slice(0,3).map(v=>+v.toFixed(1)),gap:+worst[3].toFixed(2),size:[q.x1-q.x0,q.y1-q.y0,q.z1-q.z0].map(v=>+v.toFixed(1))})}
  // posts that a body goes through
  let thin=[];for(let q of list)if(q.post&&inside_(q)&&!CITY.combat?.x){let G=footing(q.x,q.z);if(q.y0>G+.4||q.y1<G+1)continue;onfoot.harden(q.x,q.z,true);let open=0;for(let [a,b] of [[1,0],[0,1]]){let h=onfoot.solids.first(q.x-a*1.2,q.z-b*1.2,a,b,2.4,G+.9);if(!h)open++}
   if(open===2)thin.push({at:[q.x,G,q.z].map(v=>+v.toFixed(1)),size:[q.x1-q.x0,q.y1-q.y0,q.z1-q.z0].map(v=>+v.toFixed(2)),kind:q.kind})}
  return {air,hang,thin,pieces:list.length}}
 // what the player sees. A frame sorts the poles and trees of one quarter by distance, so a jump needs many of them
 window.photo=(x,y,z,X,Y,Z,fov=65)=>{onfoot.body.root.visible=false;cam.near=.09;cam.fov=fov;cam.updateProjectionMatrix();cam.position.set(x,y,z);cam.lookAt(X,Y,Z);cam.updateMatrixWorld();onfoot.hero.y=y;onfoot.fittings(x+9,z);onfoot.fittings(x,z);sunFollows((x+X)/2,(z+Z)/2);daylight(0,x,z);cullSectors(x,z);for(let i=0;i<60;i++)CITY.arrange(x,z);composeFrame();return renderer.domElement.toDataURL('image/jpeg',.85).split(',')[1]}
 // a fault as the player sees it, and beside it the same view with the wrong sides in one colour
 window.faultPhoto=(from,at,size)=>{
  let far=Math.hypot(...from.map((v,i)=>v-at[i])),fov=Math.min(80,Math.max(14,4*Math.atan(Math.max(size,1.5)/far)*180/PI)),c=document.createElement('canvas'),{width:w,height:h}=renderer.domElement,q=c.getContext('2d'),tone=renderer.toneMapping,end=cam.far
  c.width=2*w;c.height=h;photo(...from,...at,fov);q.drawImage(renderer.domElement,0,0)
  renderer.toneMapping=T.NoToneMapping;cam.far=400;cam.updateProjectionMatrix();renderer.setRenderTarget(null);renderer.render(stage,cam);q.drawImage(renderer.domElement,w,0)
  renderer.toneMapping=tone;cam.far=end;cam.updateProjectionMatrix();return c.toDataURL('image/jpeg',.85).split(',')[1]}}

// close together and facing the same way is one fault
const gather=(list,r)=>{let out=[];for(let q of list.sort((a,b)=>(b.size?.length?0:b.size)-(a.size?.length?0:a.size))){let o=out.find(o=>Math.hypot(o.at[0]-q.at[0],o.at[1]-q.at[1],o.at[2]-q.at[2])<r&&(!q.facing||o.facing.reduce((s,v,i)=>s+v*q.facing[i],0)>.8));if(o)o.times++;else out.push({...q,times:1})}return out}
async function visit(p,[name,x,z,r]){
 await p.evaluate(async([x,z,r])=>{await walkTo(x,z);daylight(0,x,z);lookAt(x,z,r)},[x,z,r])
 let spots=await p.evaluate(q=>spotsRound(...q),[x,z,r]),holes=[]
 let air=[0,1,2,3].map(i=>[x+r*1.1*Math.sin(i*Math.PI/2+.4),null,z+r*1.1*Math.cos(i*Math.PI/2+.4)])
 for(let i=0;i<spots.length;i+=20)holes.push(...await p.evaluate(l=>l.flatMap(q=>holesFrom(...q)),spots.slice(i,i+20)))
 for(let [a,,c] of air)holes.push(...await p.evaluate(([a,c,h])=>holesFrom(a,footing(a,c)+h,c,true),[a,c,Math.max(22,r*.7)]))
 holes=holes.filter(h=>Math.hypot(h.at[0]-x,h.at[2]-z)<=r+4&&h.far>.35&&h.wide>WIDE)
 let {air:up,hang,thin,pieces}=await p.evaluate(q=>floating(...q),[x,z,r])
 return {name,x,z,r,spots:spots.length,pieces,holes:gather(holes,3),pipes:await p.evaluate(q=>pipesNear(...q),[x,z,r]),floating:gather(up,2.5),hanging:gather(hang,2),through:gather(thin,.5)}}
module.exports={prepareWalk,visit,SIDE,LEAST}

if(require.main===module)(async()=>{
 let b=await chromium.launch(LAUNCH),p=await open_(b);await p.evaluate(`(${prepareWalk})(${SIDE},${LEAST})`)
 let named=await p.evaluate(()=>placesToCheck().slice(0,200)),list=[]
 for(let a of args){if(/^-?[\d.]+,-?[\d.]+(,[\d.]+)?$/.test(a)){let [x,z,r=40]=a.split(',').map(Number);list.push([a,x,z,r])}else list.push(...named.filter(q=>q[0].toLowerCase().includes(a.toLowerCase())).map(([n,x,z])=>[n,x,z,40]))}
 if(!list.length){console.log('no such place');process.exit(2)}
 let bad=0
 for(let q of list){
  let o=await visit(p,q);console.log(`${o.name}: ${o.spots} spots, ${o.pieces} pieces`);if(!o.spots){console.log('  nowhere to stand: move the point, or give it a wider distance');bad++}
  for(let h of o.holes)console.log(`  see-through at x ${h.at[0]}, z ${h.at[2]}, height ${h.at[1]}, ${h.size} m wide, its good side faces ${h.facing}; seen from ${h.eye} (${h.times} times)`)
  for(let h of o.pipes)console.log(`  drainpipe at x ${h.at[0]}, z ${h.at[2]}, height ${h.at[1]}, ${h.why}`)
  for(let h of o.floating)console.log(`  floats ${h.over} m up at x ${h.at[0]}, z ${h.at[2]}, height ${h.at[1]}: ${h.kind} of ${h.size.join(' x ')} m (${h.times})`)
  for(let h of o.hanging)console.log(`  hangs ${h.gap} m over the ground at x ${h.at[0]}, z ${h.at[2]}: piece of ${h.size.join(' x ')} m (${h.times})`)
  for(let h of o.through)console.log(`  not solid: post at x ${h.at[0]}, z ${h.at[2]}: ${h.size.join(' x ')} m`)
  bad+=o.holes.length+o.pipes.length+o.floating.length+o.hanging.length+o.through.length
  if(folder){fs.mkdirSync(folder,{recursive:true});await p.setViewportSize({width:960,height:600});let base=path.join(folder,o.name.replace(/[^\w-]+/g,'_'))
   let faults=[...o.holes,...o.pipes].slice(0,20);for(let i=0;i<faults.length;i++){let h=faults[i];fs.writeFileSync(`${base}_fault_${i}.jpg`,Buffer.from(await p.evaluate(h=>faultPhoto(h.eye,h.at,h.size||4),h),'base64'))}
   for(let i=0;i<8;i++){let t=i*Math.PI/4,d=o.r*.9,pic=await p.evaluate(([x,z,X,Z,h])=>photo(x,footing(x,z)+h,z,X,footing(X,Z)+4,Z),[o.x+d*Math.sin(t),o.z+d*Math.cos(t),o.x,o.z,i%2?16:1.65]);fs.writeFileSync(`${base}_${i}.jpg`,Buffer.from(pic,'base64'))}}}
 for(let e of p.errors){console.log('page error:',e);bad++}
 console.log(bad?`${bad} faults`:'nothing found');await b.close();process.exit(bad?1:0)})()
