// Streams the wider city round the player. The city comes in 500 m squares, one file each, and each square is
// shown in steps: plain blocks far away, real facades and surfaced ground nearer, and shopfronts, balconies, cars, lamps,
// trees and garden walls close by. Everything is built a few milliseconds per frame and dropped once well behind.
{
const SIZE=500,HALF=250
const DATA=[2700,3300],near_=()=>({low:[450,650],standard:[650,900],high:[1100,1400]})[quality],CLOSE=()=>({low:[150,230],standard:[230,330],high:[360,480]})[quality]
// The older districts keep the number lists their meshes were made from. Nothing reads them again.
cells.clear();terrain.length=tint.length=segments.length=shopfronts.length=0
// Their ground, streets and hills were drawn even when behind the player: give them bounds, so they are skipped there.
for(let o of S.children)if(o.isMesh&&!o.frustumCulled&&(o===hills||o.material.userData?.kind!==undefined)){
 o.geometry.computeBoundingSphere();let s=o.geometry.boundingSphere;s.radius+=130;o.frustumCulled=true}
batches.clear();lines.v.length=lines.c.length=0;for(let k in signQuads)signQuads[k].length=0;yardPlants.length=0

// ---------------------------------------------------------------- geometry helpers
const fresh=kind=>({kind,p:[],n:[],c:[],a:[],b:[],t:[],i:[]})
const collector=(...want)=>({made:{},has:()=>true,get(k){let kind=/^[a-z]+/.exec(k)[0];return want.includes(kind)?this.made[kind]??=fresh(kind):unseen}})
const free=function(){this.array=null}
function attribute(g,name,array,size,normalized=false,half=false){let a=half?new T.Float16BufferAttribute(array,size):new T.BufferAttribute(array,size,normalized);a.onUpload(free);g.setAttribute(name,a)}
let lastV=NaN,lastH=0;const toHalf=v=>v===lastV?lastH:(lastV=v,lastH=T.DataUtils.toHalfFloat(clamp(v,-65000,65000)))
// building parts, packed into 52 bytes a corner instead of 84
function* partMesh(s){
 if(!s?.p.length)return null
 let g=new T.BufferGeometry(),n=s.p.length/3,N=new Int8Array(n*4),K=new Uint8Array(n*4),B=new Uint16Array(n*4),H=new Uint16Array(n*4)
 for(let i=0;i<n;i++){for(let k=0;k<3;k++){N[4*i+k]=Math.round(s.n[3*i+k]*127);K[4*i+k]=Math.round(clamp(s.c[3*i+k],0,1)*255)}K[4*i+3]=255}
 yield
 for(let k=0;k<4;k++)for(let i=0;i<n;i++){B[4*i+k]=toHalf(s.b[4*i+k]);H[4*i+k]=toHalf(s.t[4*i+k])}
 yield
 let P=new Float32Array(s.p);g.setAttribute('position',new T.BufferAttribute(P,3));g.computeBoundingSphere() // kept: on foot these are solid
 attribute(g,'normal',N,4,true);attribute(g,'color',K,4,true);attribute(g,'fa',new Float32Array(s.a),4);attribute(g,'fb',B,4,false,true);attribute(g,'fc',H,4,false,true)
 let index=new T.BufferAttribute(n>65535?new Uint32Array(s.i):new Uint16Array(s.i),1);g.setIndex(index)
 let o=new T.Mesh(g,s.kind==='rail'?cells.railMat:cells.mat);o.receiveShadow=true;o.castShadow=s.kind!=='rail';o.userData.still=true;o.userData.pieces=s.pieces||[]
 return o}
const lifted=(o,x,z,r)=>{ // the ground shader raises these, so their bounds have to know
 let lo=1e9,hi=0;for(let i=-1;i<=1;i+=.25)for(let j=-1;j<=1;j+=.25){let h=gnd(x+i*r,z+j*r);lo=Math.min(lo,h);hi=Math.max(hi,h)}
 return new T.Sphere(new V(x,(lo+hi)/2,z),hypot(r*1.42,(hi-lo)/2+12))}
function flatMesh(points,uvScale,material){ // triangles turned to face up
 let n=points.length/2,v=new Float32Array(n*3),N=new Int8Array(n*4),uv=uvScale?new Float32Array(n*2):null
 for(let i=0;i<n;i+=3){let q=6*i/3,[a,b,c,d,e,f]=points.slice(q,q+6);if((c-a)*(f-b)-(e-a)*(d-b)>0)[c,d,e,f]=[e,f,c,d]
  ;[a,b,c,d,e,f].forEach((w,k)=>{v[3*i+(k>>1)*3+(k&1)*2]=w;if(uv)uv[2*i+k]=w/uvScale});for(let k=0;k<3;k++)N[4*(i+k)+1]=127}
 let g=new T.BufferGeometry();attribute(g,'position',v,3);attribute(g,'normal',N,4,true);if(uv)attribute(g,'uv',uv,2)
 let o=new T.Mesh(g,material);o.receiveShadow=true;o.customDepthMaterial=landDepth;return o}
const unpack=([v,index],from=0,to=index.length)=>{let out=[];for(let i=from;i<to;i++)out.push(v[2*index[i]]/10,v[2*index[i]+1]/10);return out}

// ---------------------------------------------------------------- squares and quarters
const squares=new Map(),key=(area,i,j)=>area+i+'_'+j
for(let a of CITY.areas)for(let [i,j] of a.tiles){
 let sq={area:a.name,i,j,x:(i+.5)*SIZE,z:(j+.5)*SIZE,state:'none',data:null,ground:null,groundJob:false,flat:null,quarters:[]}
 for(let k=0;k<4;k++)sq.quarters.push({sq,x:(i+(k&1?.75:.25))*SIZE,z:(j+(k&2?.75:.25))*SIZE,B:[],blocks:null,shell:null,close:null,busy:false,solids:[],closeSolids:[]})
 squares.set(key(a.name,i,j),sq)}
const away=(x,z,cx,cz,h)=>hypot(Math.max(0,Math.abs(x-cx)-h),Math.max(0,Math.abs(z-cz)-h))
// The map sometimes has one building inside another: a tower and the car park under it, or a station drawn twice.
// One that is no taller than the building round it can't be seen, so it goes. A taller one stands on the other as
// its podium, set back a little so that their walls don't lie in the same place.
const SETBACK=.35
function setBack(p){
 if(p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p=p.slice(0,-1)
 let n=p.length,s=area2(p)>0?1:-1
 return p.map(([x,z],i)=>{
  let [a,b]=p[(i+n-1)%n],[c,d]=p[(i+1)%n],u=hypot(x-a,z-b)||1,v=hypot(c-x,d-z)||1
  let k=s*SETBACK/Math.max(.5,1+((x-a)*(c-x)+(z-b)*(d-z))/(u*v))
  return [x+k*((b-z)/u+(z-d)/v),z+k*((x-a)/u+(c-x)/v)]})}
function untangle(B){
 let list=B.filter(b=>b[5]!=='roof').map(b=>{let xs=b[2].map(q=>q[0]),zs=b[2].map(q=>q[1]);return {b,floors:b[0]||1,size:Math.abs(area2(b[2])),x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)}})
 let within=(o,h)=>{ // most of o's outline, pulled in a little, lies in h
  if(o.x0<h.x0-2||o.x1>h.x1+2||o.z0<h.z0-2||o.z1>h.z1+2||o.size>h.size*1.01)return false
  let all=0,hit=0,s=area2(o.b[2])>0?1:-1
  each([...o.b[2],o.b[2][0]],(x,z,l,r,X,Z)=>{for(let d=Math.min(1,l/2);d<l;d+=2){all+=1;if(inside(X+d*sin(r)-s*.4*cos(r),Z+d*cos(r)+s*.4*sin(r),h.b[2]))hit+=1}})
  return hit>all*.8}
 let gone=new Set()
 for(let o of list.sort((a,b)=>a.size-b.size))for(let h of list)if(h!==o&&!gone.has(h.b)&&within(o,h)){
  if(o.floors<=h.floors){gone.add(o.b);break}
  o.b.podium=h.b}
 for(let {b} of list)if(b.podium)b[2]=setBack(b[2])
 return B.filter(b=>!gone.has(b))}
CITY.tile=(area,i,j,data)=>{
 let sq=squares.get(key(area,i,j));if(!sq)return
 data.B=untangle(data.B)
 for(let change of CITY.local||[])change(area,i,j,data) // streets modelled by hand
 sq.data=data;sq.state='ready'
 let quarter=(x,z)=>sq.quarters[(x>=sq.x?1:0)+(z>=sq.z?2:0)]
 for(let q of sq.quarters){q.B=[];q.things={}}
 for(let b of data.B){let xs=b[2].map(q=>q[0]),zs=b[2].map(q=>q[1]);quarter((Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2).B.push(b);addHouse(b[2],b)}
 for(let kind of ['lamps','cars','trees','marks','signs','walls','signals','things','local'])for(let r of data[kind]||[])(quarter(r[0],r[1]).things[kind]??=[]).push(r)
 for(let c of data.curbs)(quarter(...c[0]).things.curbs??=[]).push(c)
 sq.paths=null}
function forget(sq){ // the square is far behind: give everything back
 for(let q of sq.quarters){dropClose(q);dropShell(q);dropMesh(q.blocks);q.blocks=null;q.B=[];q.things={}}
 dropGround(sq);dropMesh(sq.flat);sq.flat=null
 for(let b of sq.data.B){let xs=b[2].map(q=>q[0]),zs=b[2].map(q=>q[1])
  for(let x=Math.floor(Math.min(...xs)/20);x<=Math.floor(Math.max(...xs)/20);x++)for(let z=Math.floor(Math.min(...zs)/20);z<=Math.floor(Math.max(...zs)/20);z++){let l=houseCells.at(x*20+1,z*20+1),i=l.findIndex(h=>h.o===b);if(i>=0)l.splice(i,1)}}
 sq.data=sq.paths=null;sq.state='none'}
function dropMesh(o){if(!o)return;S.remove(o);o.traverse(m=>{if(m.isInstancedMesh)m.dispose();else if(m.geometry){m.geometry.dispose();if(m.userData.own){m.material.map?.dispose();m.material.dispose()}}})}
function unsolid(list){for(let o of list)
 for(let i=Math.floor((Math.min(o.x,o.u)-o.r)/12);i<=Math.floor((Math.max(o.x,o.u)+o.r)/12);i++)for(let j=Math.floor((Math.min(o.z,o.v)-o.r)/12);j<=Math.floor((Math.max(o.z,o.v)+o.r)/12);j++){
  let k=keyFor(i,j),l=grid.get(k);if(!l)continue;let at=l.indexOf(o);if(at>=0)l.splice(at,1);if(!l.length)grid.delete(k)}
 list.length=0}
function dropShell(q){dropMesh(q.shell);q.shell=null;unsolid(q.solids)}
function dropClose(q){if(q.cars){let gone=new Set(q.cars),keep=standing.filter(s=>!gone.has(s));standing.length=0;for(let s of keep)standing.push(s);q.cars=null}dropMesh(q.close);q.close=null;unsolid(q.closeSolids);for(let h of q.people||[])moveAway(h);q.people=null
 for(let l of q.lights||[]){let i=lights9.indexOf(l);if(i>=0)lights9.splice(i,1)}q.lights=null}
function dropGround(sq){if(!sq.ground)return;S.remove(sq.ground);for(let o of sq.ground.children){o.geometry.dispose();o.material.dispose()}sq.town.dispose();sq.ground=null;if(sq.flat)sq.flat.visible=true}

// ---------------------------------------------------------------- far away: blocks and flat colour
const LAYER=[0x5b5b5c,0x9c9184,0xa88a7a,0x9c9184,0x777069,0x9c9184,0xcdb98f,0x5f7440,0x6a6a49,0x3f7480,0xa8492f,0x24444a,0x5f7f45]
const flatMat=onLand(new T.MeshLambertMaterial({vertexColors:true}))
function* flatGround(sq){
 let pos=[],col=[]
 for(let k=0;k<13;k++){let layer=sq.data.ground[k],c=C3(LAYER[k]);for(let i=0;i<layer[1].length;i+=1500){let v=drape(unpack(layer,i,Math.min(i+1500,layer[1].length)),42,true);for(let q of v)pos.push(q);for(let n=v.length/2;n--;)col.push(Math.round(c.r*255),Math.round(c.g*255),Math.round(c.b*255),255);yield}}
 let o=flatMesh(pos,0,flatMat);attribute(o.geometry,'color',new Uint8Array(col),4,true);o.geometry.boundingSphere=lifted(o,sq.x,sq.z,HALF);o.position.y=-.06
 sq.flat=o;S.add(o);if(sq.ground)o.visible=false}
function* blocksOf(q){
 let s=fresh('shell'),n=0
 for(let b of q.B){
  let [levels,area,p,,,type]=b;if(type==='roof'||area<30)continue
  let g=gnd(...p[0]),k=hash(...p[0]),floors=levels||(area<150?1:2),fh=type==='office'?3.2:3,top=g+floors*fh+.6,sign=area2(p)>0?1:-1
  let col=b.paint!==undefined?C3(b.paint):C3(floors>4?LATE.concat(PLASTER)[Math.floor(k*16)]:COTTAGE.concat(PLASTER)[Math.floor(k*20)]).multiplyScalar(.9),small=floors<3&&!b.draw
  each([...p,p[0]],(x,z,l,r)=>panel(s,x,z,g-4,top,l,cos(r)*sign,-sin(r)*sign,col,[small?3:3.2,type==='office'?.8:.5,.95,2.42],[l<1.5||b.draw&&floors<2?0:1,k,k>.6?1:0,.5],fh,0,l,g))
  let roof=C3(small&&k>.4?0x9a5a42:0x9a968d)
  for(let t of T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(...v)),[])){let v=t.map(j=>p[j]);if((v[1][1]-v[0][1])*(v[2][0]-v[0][0])-(v[1][0]-v[0][0])*(v[2][1]-v[0][1])<=0)v.reverse();quad(s,v.map(([a,c])=>[a,top,c]),[0,1,0],roof,v,NOWIN,[10,k,0,0])}
  if(++n%12===0)yield}
 let o=yield* partMesh(s);if(o){q.blocks=o;S.add(o);if(q.shell)o.visible=false}else q.blocks=new T.Group()}

// ---------------------------------------------------------------- nearer: ground with its real surfaces, and whole facades
function townMap(sq){ // as in index.html: how close the nearest building is, for one square
 let n=512,edge=12,span=SIZE+2*edge,box_=new V(sq.x-HALF-edge,sq.z-HALF-edge,span),list=[...squares.values()].filter(o=>o.data&&Math.abs(o.x-sq.x)<=SIZE&&Math.abs(o.z-sq.z)<=SIZE).flatMap(o=>o.data.B)
 let sheet=()=>{let c=document.createElement('canvas');c.width=c.height=n;return c}
 let one=(color,blur,wide)=>{let c=sheet(),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,n,n);g.setTransform(n/span,0,0,n/span,-box_.x*n/span,-box_.y*n/span);g.fillStyle=g.strokeStyle=color;g.lineWidth=9
  g.beginPath();for(let b of list){let p=b[2];if(p[0][0]<box_.x-60||p[0][0]>box_.x+span+60||p[0][1]<box_.y-60||p[0][1]>box_.y+span+60)continue;let q=area2(p)<0?[...p].reverse():p;q.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.closePath()}
  g.fill();if(wide)g.stroke()
  for(let k=1;k<blur;k*=2){let d=document.createElement('canvas');d.width=d.height=c.width/2;let q=d.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,d.width,d.width);c=d}
  return c}
 let c=sheet(),g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,n,n);g.globalCompositeOperation='lighter';g.imageSmoothingQuality='high'
 g.drawImage(one('#800000',1.6),0,0,n,n);g.drawImage(one('#7f0000',13,true),0,0,n,n)
 let t=new T.CanvasTexture(c);t.flipY=false;t.anisotropy=2;t.onUpdate=()=>{t.onUpdate=null;c.width=c.height=1}
 return [t,box_]}
function* realGround(sq){
 let [town,box_]=townMap(sq),city={townMap:{value:town},townBox:{value:box_}},group=new T.Group();yield
 for(let k=0;k<13;k++){let layer=sq.data.ground[k],flat=[];if(!layer[1].length)continue
  for(let i=0;i<layer[1].length;i+=900){for(let q of drape(unpack(layer,i,Math.min(i+900,layer[1].length)),15,true))flat.push(q);yield}
  let m=onLand(groundMaterial(GROUND[k],'top',city)),o=flatMesh(flat,GROUND[k].k,m);o.geometry.boundingSphere=lifted(o,sq.x,sq.z,HALF);group.add(o);yield}
 sq.town=town;sq.ground=group;S.add(group);if(sq.flat)sq.flat.visible=false}
// run something that writes into the shared lists of index.html, and hand back only what it added
function capture(parts,fn){
 let was=bins,f=furniture.length,b=blocks.length,y=yardPlants.length,l=lights9.length,plates=new T.Group(),old=plaques
 bins=parts;plaques=plates
 try{fn()}finally{bins=was;plaques=old;shopfronts.length=0}
 return {plates,furniture:furniture.splice(f),blocks:blocks.splice(b),plants:yardPlants.splice(y),lights:lights9.splice(l)}}
// which triangles belong to one building or stretch of wall, and how far round it they reach
function piece(parts,kinds,x,z,r,fn){
 let from=kinds.map(k=>parts.made[k]?.i.length||0);fn()
 kinds.forEach((k,i)=>{let s=parts.made[k];if(s&&s.i.length>from[i])(s.pieces??=[]).push([x,z,r,from[i],s.i.length])})}
const extent=p=>{let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs);return [(a+b)/2,(c+d)/2,hypot(b-a,d-c)/2+3]}
const clearSigns=()=>{for(let k in signQuads)signQuads[k].length=0}
function* shellOf(q){
 let parts=collector('shell'),got=[]
 for(let b of q.B){
  let keep=b[6],made;b[6]=1;piece(parts,['shell'],...extent(b[2]),()=>made=capture(parts,()=>raise(b)));if(keep===undefined)b.length=6;else b[6]=keep
  clearSigns();batches.clear();got.push(...made.blocks);made.plates.children.forEach(o=>{o.geometry.dispose();o.material.map.dispose();o.material.dispose()});yield}
 let o=yield* partMesh(parts.made.shell)
 for(let [,,,,p] of got){each([...p,p[0]],(_,__,l,r,x,z,u,v)=>q.solids.push(solid(x,z,u,v)));yield}
 q.shell=o||new T.Group();S.add(q.shell);if(q.blocks)q.blocks.visible=false;shadowsStale=true}

// ---------------------------------------------------------------- close by: everything you can touch
const paintMat=onLand(new T.MeshStandardMaterial({vertexColors:true,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,side:T.DoubleSide,transparent:true,opacity:.86,envMapIntensity:.55}))
const signMat=new T.MeshStandardMaterial({map:signTex,roughness:.5,envMapIntensity:.5});onLand(signMat,false)
const leafDepth=new Map(),PAINTS=[PAINT,YELLOW]
function signal(x,z,r){ // a set of lights on the left kerb, facing the traffic that arrives along r
 let nx=-sin(r),nz=-cos(r);pole(0xe4ad30,x,1.7,z,.105,3.4,.105);box(0x262b2c,x,3.25,z,.46,1.25,.27,0,r)
 for(let j=-1;j<=1;j++)rock([0x31ff99,0x634326,0x712a20][j+1],x+.17*nx,3.25+j*.38,z+.17*nz,.26,.26,.2)}
function gardenWall(x,z,r,side,k){
 let kinds=[[1.15,8],[1.75,8],[.75,8],[1.5,17],[1.3,18]],[h,type]=kinds[Math.floor(k*4.999)],dx=sin(r),dz=cos(r),nx=-side*dz,nz=side*dx
 let e=[gnd(x-1.2*dx,z-1.2*dz),gnd(x+1.2*dx,z+1.2*dz)],g=Math.min(...e),hi=Math.max(...e),s=store('trim',x,z),paint=C3(COTTAGE[Math.floor(k*97)%COTTAGE.length]).multiplyScalar(.88)
 if(type===17){block(s,x,z,g-.3,hi-g+.75,2.41,.2,nx,nz,paint,8,k);panel(store('rail',x,z),x,z,hi+.45,hi+1.6,2.4,nx,nz,C3(0x26302f),NOWIN,[17,k,0,0],1.15)}
 else if(type===18)block(s,x,z,g-.2,hi-g+h+.2,2.42,.7,nx,nz,C3(0x4a6130),18,k)
 else{block(s,x,z,g-.3,hi-g+h+.3,2.41,.2,nx,nz,paint,8,k);block(s,x,z,hi+h,.07,2.42,.3,nx,nz,C3(0xe9e3d6),13)}
 furniture.push([x-1.2*dx,z-1.2*dz,x+1.2*dx,z+1.2*dz,.12,false])}
function namePlates(list){
 let names=[...new Set(list.map(a=>a[3]))],rows=Math.ceil(names.length/2),cv=document.createElement('canvas');cv.width=1024;cv.height=rows*52;let g=cv.getContext('2d')
 names.forEach((s,i)=>{let x=i%2*512,y=(i>>1)*52;g.fillStyle='#f4f2ea';g.fillRect(x,y,512,52);g.strokeStyle='#17372c';g.lineWidth=3;g.strokeRect(x+4,y+4,504,44);g.fillStyle='#17372c';g.font='bold 30px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(s.toUpperCase(),x+256,y+27,484)})
 let tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;let v=[],u=[],n=[]
 for(let [x,z,r,name] of list){
  pole(0x6c716f,x,1.32,z,.06,2.64,.06);furniture.push([x,z,x,z,.05,false])
  let k=names.indexOf(name),U=k%2/2,Y=1-(k>>1)/rows
  for(let f of [1,-1])for(let [i,j] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){v.push(x+f*i*.72*sin(r)+f*-.02*-cos(r),2.5+j*.125,z+f*i*.72*cos(r)+f*-.02*sin(r));n.push(f*-cos(r),0,f*sin(r));u.push(U+(1-i)/4,Y-(1-j)/2/rows)}}
 let q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(v,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2))
 let o=new T.Mesh(q,onLand(new T.MeshStandardMaterial({map:tx,roughness:.5,side:T.DoubleSide,envMapIntensity:.4})));o.userData.own=true;return o}
function* closeOf(q){
 let parts=collector('trim','rail'),group=new T.Group(),solids=[],pile=new Map(),plants=[],t=q.things,mid=lifted(null,q.x,q.z,HALF/2+30)
 clearSigns();lines.v.length=lines.c.length=0
 let signs={p:[],n:[],u:[]},paint={v:[],c:[]},glow=[]
 // each step borrows the shared lists and empties them again before giving the frame back
 let work=fn=>{
  let got=capture(parts,fn);for(let e of got.lights)glow.push(e);for(let e of got.furniture)solids.push(e);for(let e of got.plants)plants.push(e);for(let o of [...got.plates.children])group.add(o),o.userData.own=true
  for(let k in signs){for(let v of signQuads[k])signs[k].push(v);signQuads[k].length=0}
  for(let k in paint){for(let v of lines[k])paint[k].push(v);lines[k].length=0}
  for(let [g,a] of batches){if(!pile.has(g))pile.set(g,[]);let to=pile.get(g);for(let e of a)to.push(e)}batches.clear()}
 for(let b of q.B)if(!b[6]){piece(parts,['trim','rail'],...extent(b[2]),()=>work(()=>raise(b)));yield}
 let steps=(list,n,fn)=>{let out=[];for(let i=0;i<(list?.length||0);i+=n)out.push(()=>work(()=>{for(let r of list.slice(i,i+n))fn(...r)}));return out}
 for(let run of [...(t.walls||[]).reduce((l,w,i)=>(i%12?l.at(-1).push(w):l.push([w]),l),[]).map(l=>()=>piece(parts,['trim','rail'],...extent(l),()=>work(()=>{for(let w of l)gardenWall(...w)}))),...steps(t.cars,20,(...car)=>{let n=standing.length;parked(...car);for(let o of standing.slice(n)){standFleet(o);(q.cars??=[]).push(o)}}),...steps(t.lamps,20,(x,z,r)=>lampPost(x,z,r,7.2,1.5)),...steps(t.signals,20,signal),
  ...(t.local||[]).map(([x,z,r,fn])=>()=>piece(parts,['trim','rail'],x,z,r,()=>work(fn))),
  ...steps(t.trees,12,(x,z,palm)=>{let h=palm?6.5+3.5*hash(z,x):4.6+3.4*hash(z,x);palm?tree(x,z,h):broadleaf(x,z,h,h*(.75+.3*hash(x,z)))}),...steps(t.marks,60,(x,z,r,len,wid,c)=>paintLine(x,z,r,len,wid,PAINTS[c])),
  ...steps(t.curbs,6,(...path)=>each(path,(x,z,l,r)=>{if(l<.21)return;let n=Math.ceil(l/9);for(let i=0;i<n;i++){let e=((i+.5)/n-.5)*l;box(i%2?0x98948a:0x8f8b80,x+e*sin(r),.028,z+e*cos(r),.2,.13,l/n+.004,0,r)}})),
  ...steps(t.things,10,(x,z,r,kind)=>{
   if(kind==='bus_stop'){pole(0x414b52,x,1.42,z,.085,2.84,.085);box(0x214a6a,x,2.49,z,.53,.7,.077);box(0xf5f1e3,x,2.5,z,.44,.24,.084);box(0xe7513a,x,2.22,z,.53,.103,.081)}
   else if(kind==='waste_basket'){pole(0x19664a,x,.44,z,.51,.93,.51);pole(0x134631,x,.87,z,.56,.1,.56)}
   else{box(0xb99b7b,x,.45,z,1.7,.08,.5,0,r);box(0xb99b7b,x,.8,z,1.7,.4,.06,0,r);for(let s of [-.7,.7])box(0x4b4f50,x+s*cos(r),.22,z-s*sin(r),.08,.44,.45,0,r);furniture.push([x,z,x,z,.4,false])}})]){run();yield}
 if(t.signs)work(()=>{let o=namePlates(t.signs);o.geometry.boundingSphere=mid;group.add(o)});yield
 work(()=>{for(let [x,z,k,c] of plants.splice(0))shape(c>.86?bloom:shrub,new T.Color().setScalar(.8+.3*c),x,k*.42,z,k*1.25,k,k*1.25,0,c*6)});yield
 for(let k of ['trim','rail']){let o=yield* partMesh(parts.made[k]);if(o)group.add(o)}
 if(signs.p.length){let g=new T.BufferGeometry();attribute(g,'position',new Float32Array(signs.p),3);g.computeBoundingSphere();attribute(g,'normal',new Float32Array(signs.n),3);attribute(g,'uv',new Float32Array(signs.u),2);let o=new T.Mesh(g,signMat);o.receiveShadow=true;group.add(o)}
 if(paint.v.length){let g=new T.BufferGeometry(),n=paint.v.length/3,N=new Int8Array(n*4);for(let i=0;i<n;i++)N[4*i+1]=127;attribute(g,'position',new Float32Array(paint.v),3);attribute(g,'normal',N,4,true);attribute(g,'color',new Float32Array(paint.c),3);g.boundingSphere=mid;let o=new T.Mesh(g,paintMat);o.receiveShadow=true;group.add(o)}
 yield
 for(let [g,list] of pile){
  let o=new T.InstancedMesh(g,materials.get(g)||mat,list.length),leaf=foliageSet.has(g)||g===palmBlade;list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)})
  if(leaf&&!leafDepth.has(g))leafDepth.set(g,onLand(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:o.material.map,alphaTest:.38,side:T.DoubleSide})))
  onLand(o.material);o.customDepthMaterial=leaf?leafDepth.get(g):landDepth;o.castShadow=o.receiveShadow=true;o.boundingSphere=mid
  if(g===cyl)for(let [m] of list){let e=m.elements;if(e[13]-e[5]/2<1)solids.push([e[12],e[14],e[12],e[14],e[0]/2,false])}
  group.add(o);yield}
 for(let e of solids)if(hypot(e[0]-pos.x,e[1]-pos.z)>3.4)q.closeSolids.push(solid(...e)) // never on top of the Golf
 yield
 // people on the pavements, more of them where there are shops
 q.people=[]
 for(let [x,z,r] of t.lamps||[]){
  let dx=cos(r),dz=-sin(r),busy=roadAt(x,z)[1]?.shop,line=[];for(let i=-16;i<=16;i++)line.push([x-.8*sin(r)+i*dx,z-.8*cos(r)+i*dz,r+PI/2])
  for(let i=0;i<(busy?3:1);i++)if(hash(x+i*7,z)<(busy?.55:.3)){
   let walk=stretch(line,16+Math.round((hash(z,x+i)-.5)*20),(i-1)*.45,14),h=walk&&spawnWalker(...walk.path[walk.base],r+PI/2,0)
   if(h){Object.assign(h,{path:walk.path,leg:walk.base,homeLeg:walk.base,along:0,shops:busy?1:0});q.people.push(h);moveIn(h)}}
  yield}
 q.lights=glow;lights9.push(...glow)
 q.close=group;S.add(group)}

// ---------------------------------------------------------------- raised roads, as scenery
{
 let parts=collector('trim'),col=C3(0xa7a39a),tar=C3(0x4b4b4d),decks=CITY.areas.flatMap(a=>a.decks) // one can run on from area to area
 for(let [w,p] of decks){
  let meets=(x,z)=>decks.some(([,q])=>q!==p&&[q[0],q.at(-1)].some(([u,v])=>hypot(u-x,v-z)<2)),ends=[meets(...p[0]),meets(...p.at(-1))],length=q=>{let t=0;each(q,(x,z,l)=>t+=l);return t}
  // a short bridge gets its ramps beyond its ends, or they would come down on the street below
  let total=length(p),ramp=Math.min(70,total*.45)
  if(total<60){ramp=34;let on=([x,z],[u,v])=>{let l=hypot(x-u,z-v)||1;return [x+(x-u)/l*32,z+(z-v)/l*32]};p=[...(ends[0]?[]:[on(p[0],p[1])]),...p,...(ends[1]?[]:[on(p.at(-1),p.at(-2))])];total=length(p)}
  let h=d=>Math.min(ends[0]?1:T.MathUtils.smoothstep(d,0,ramp),ends[1]?1:T.MathUtils.smoothstep(total-d,0,ramp))*6.4,run=0,post=0
  capture(parts,()=>each(p,(x,z,l,r,X,Z)=>{let n=Math.ceil(l/8);for(let i=0;i<n;i++){
   let d=(i+.5)*l/n,cx=X+d*sin(r),cz=Z+d*cos(r),dx=sin(r),dz=cos(r),half=l/n/2,[y0,y1]=[-half,half].map(e=>gnd(cx+e*dx,cz+e*dz)+h(run+d+e)),y=(y0+y1)/2,s=store('trim',cx,cz),first=s.p.length
   block(s,cx,cz,y-.7,.72,w,l/n+.25,dx,dz,col,8,.3);block(s,cx,cz,y+.02,.03,w-.5,l/n+.25,dx,dz,tar,13,0,false)
   for(let e of [-1,1]){block(s,cx+e*(w/2-.15)*dz,cz-e*(w/2-.15)*dx,y,.85,.3,l/n+.25,dx,dz,col,8,.3,false);if(h(run+d)<3)solid(cx+e*w/2*dz-l/n/2*dx,cz-e*w/2*dx-l/n/2*dz,cx+e*w/2*dz+l/n/2*dx,cz-e*w/2*dx+l/n/2*dz,.2,false)}
   for(let i=first;i<s.p.length;i+=3)s.p[i+1]+=(y1-y0)/(2*half)*((s.p[i]-cx)*dx+(s.p[i+2]-cz)*dz) // sloped to meet the next piece
   if(h(run+d)>4&&run+d-post>28&&roadAt(cx,cz)[0]>w*.17+.8){post=run+d;let g=gnd(cx,cz);block(s,cx,cz,g-1,y-g+.4,w*.35,1.3,dx,dz,col,8,.3,false);solid(cx-w*.17*dz,cz+w*.17*dx,cx+w*.17*dz,cz-w*.17*dx,.6)}}
   run+=l}))
  for(let [k,[x,z]] of [p[0],p.at(-1)].entries())if(!ends[k]){let [u,v]=k?p.at(-2):p[1],l=hypot(u-x,v-z)||1,dx=(u-x)/l,dz=(v-z)/l;x+=8*dx;z+=8*dz;solid(x-w/2*dz,z+w/2*dx,x+w/2*dz,z-w/2*dx,.2,false)}}
 let it=partMesh(parts.made.trim),r;while(!(r=it.next()).done);if(r.value)S.add(r.value)}

// ---------------------------------------------------------------- the loop
let job=null,jobs=[],shadowsStale=false,shadowAt=[1e9,1e9],shadowTime=0,urgent=0,think=0
CITY.hurry=()=>{urgent=3;think=0}
// true once the ground and the buildings right around a point are there. Asking keeps the work going at full pace.
CITY.ready=(x,z)=>{
 urgent=Math.max(urgent,.5)
 return [...squares.values()].every(s=>s.state==='failed'||away(x,z,s.x,s.z,HALF)>90||s.data&&s.ground&&s.quarters.every(q=>q.shell||!q.B.length||away(x,z,q.x,q.z,HALF/2)>90))}
CITY.status=()=>({data:[...squares.values()].filter(s=>s.data).length,ground:[...squares.values()].filter(s=>s.ground).length,shells:quarters().filter(q=>q.shell).length,close:quarters().filter(q=>q.close).length,jobs:jobs.length+(job?1:0)})
const quarters=()=>[...squares.values()].flatMap(s=>s.quarters)
function fetchSquare(sq){
 sq.state='asked';let s=document.createElement('script');s.src=`city/${sq.area}/${sq.i}_${sq.j}.js`
 s.onload=()=>s.remove();s.onerror=()=>{s.remove();sq.state='failed';setTimeout(()=>sq.state='none',5000)};document.head.append(s)}
function plan(x,z){
 jobs=[];let near=near_(),close=CLOSE(),want=(d,owner,flag,make)=>{if(!owner[flag])jobs.push({d,owner,flag,make})}
 let asked=0
 for(let sq of squares.values()){
  let d=away(x,z,sq.x,sq.z,HALF);if(sq.state==='asked')asked++
  if(sq.state==='none'&&d<DATA[0])jobs.push({d:d-1e4,fetch:sq})
  if(sq.data&&d>DATA[1]&&job?.sq!==sq){forget(sq);continue}
  if(!sq.data)continue
  if(d>near[1]&&sq.ground)dropGround(sq)
  want(d+300,sq,'flat',()=>flatGround(sq));if(d<near[0])want(d,sq,'ground',()=>realGround(sq))
  for(let q of sq.quarters){
   let e=away(x,z,q.x,q.z,HALF/2),running=job?.owner===q
   if(e>near[1]&&q.shell&&!running){dropShell(q);if(q.blocks)q.blocks.visible=true}
   if(e>close[1]&&q.close&&!running)dropClose(q)
   if(!q.B.length&&!Object.keys(q.things).length)continue
   want(e+280,q,'blocks',()=>blocksOf(q));if(e<near[0])want(e-20,q,'shell',()=>shellOf(q));if(e<close[0])want(e+40,q,'close',()=>closeOf(q))}}
 for(let j of jobs.filter(j=>j.fetch).sort((a,b)=>a.d-b.d))if(asked++<6)fetchSquare(j.fetch)
 jobs=jobs.filter(j=>!j.fetch).sort((a,b)=>b.d-a.d)}
CITY.step=(x,z,dt)=>{
 think-=dt;urgent=Math.max(0,urgent-dt)
 if(think<0){think=.4;if(!CITY.has(x,z)&&![...squares.values()].some(s=>away(x,z,s.x,s.z,HALF)<DATA[0]))return;plan(x,z)}
 // more time per frame while something right beside the player is still missing
 let limit=performance.now()+(urgent?45:job&&job.d<130?11:4.5)
 while(performance.now()<limit){
  if(!job){let j=jobs.pop();if(!j)break;if(j.owner[j.flag])continue;let sq=j.owner.sq||j.owner;if(!sq.data)continue;job={...j,sq,run:j.make()}}
  try{if(job.run.next().done)job=null}catch(e){console.error('city piece',job.sq.i,job.sq.j,job.flag,e);job.owner[job.flag]=new T.Group();job=null}}
 shadowTime+=dt}
// The wide shadow map covers 2.3 km. In the city it moves with the player in steps and is redrawn when buildings arrive.
CITY.wideShadow=(x,z)=>{
 if(!CITY.has(x,z)){shadowAt=[1e9,1e9];return false}
 let far=hypot(x-shadowAt[0],z-shadowAt[1])>420;if(!far&&!(shadowsStale&&shadowTime>4))return true
 if(far)shadowAt=[Math.round(x/200)*200,Math.round(z/200)*200]
 shadowTime=0;shadowsStale=false
 wideSun.target.position.set(shadowAt[0],gnd(...shadowAt),shadowAt[1]);wideSun.position.copy(wideSun.target.position).addScaledVector(sunDir,2400);wideSun.target.updateMatrixWorld();wideSun.shadow.needsUpdate=true;return true}

// What can be stood on or climbed near a point: a list of [mesh or part of one, x, z, reach], the same parts every time.
const partOf=(o,x,z,r,from,to)=>[{geometry:o.geometry,material:o.material,userData:o.userData,isInstancedMesh:o.isInstancedMesh,getMatrixAt:(k,m)=>o.getMatrixAt(k,m),count:o.count,part:[from,to]},x,z,r]
CITY.solidSources=(x,z)=>{
 let out=[]
 for(let sq of squares.values()){if(!sq.data||away(x,z,sq.x,sq.z,HALF)>70)continue
  for(let q of sq.quarters){if(away(x,z,q.x,q.z,HALF/2)>70)continue
   for(let o of q.cars||[])if(hypot(o.x-x,o.z-z)<62)out.push([o,o.x,o.z,2.7])
   for(let o of [q.shell,...(q.close?.children||[])])if(o?.isMesh&&!foliageSet.has(o.geometry)&&o.geometry!==palmBlade){
    let u=o.userData;if(!o.isInstancedMesh&&!u.pieces)continue
    if(!u.solids){
     if(o.isInstancedMesh){ // cars, poles and kerbs, a few at a time
      let m=new T.Matrix4(),n=o.count;u.solids=[];for(let i=0;i<n;i+=8){let P=[];for(let k=i;k<Math.min(n,i+8);k++){o.getMatrixAt(k,m);P.push([m.elements[12],m.elements[14]])}u.solids.push(partOf(o,...extent(P),i,Math.min(n,i+8)))}}
     else u.solids=u.pieces.map(p=>partOf(o,...p))}
    for(let s of u.solids)if(hypot(s[1]-x,s[2]-z)-s[3]<62)out.push(s)}}}
 return out}

// ---------------------------------------------------------------- maps and names
const SUBURBS=[['City Centre',3250,700],['Bo-Kaap',2600,620],['De Waterkant',2920,60],['Tamboerskloof',1680,1560],['Gardens',2550,1700],['Oranjezicht',2380,2750],['Higgovale',1450,2620],['Vredehoek',3450,2750],['District Six',4300,1600],['Foreshore',4000,250],["Devil's Peak",4000,2350],['Zonnebloem',4750,1850],['Walmer Estate',5100,2100],['Woodstock',5700,1550],['University Estate',5700,2350],['Salt River',6850,1550],['Observatory',7750,2350],['Queens Beach',-520,640],['Fresnaye',250,900],['Bantry Bay',-650,1350],['Clifton',-620,2250],['Glen Beach',-560,3400],['Camps Bay',-250,3900],['Bakoven',-950,5000]]
CITY.district=(x,z)=>CITY.has(x,z)?SUBURBS.reduce((a,b)=>hypot(b[1]-x,b[2]-z)<hypot(a[1]-x,a[2]-z)?b:a)[0]:null
CITY.houses=()=>[...squares.values()].filter(s=>s.data).map(s=>{if(!s.paths){s.paths=new Path2D();for(let b of s.data.B){let p=area2(b[2])<0?[...b[2]].reverse():b[2];p.forEach((q,i)=>i?s.paths.lineTo(...q):s.paths.moveTo(...q));s.paths.closePath()}}return s.paths})
const streetList=CITY.allStreets().map(([n,w,p])=>{let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);return {w,p,b:[Math.min(...xs)-190,Math.min(...zs)-190,Math.max(...xs)+190,Math.max(...zs)+190]}})
CITY.minimap=(m,x,z)=>{
 m.fillStyle='#48544e';for(let s of squares.values())if(s.data&&away(x,z,s.x,s.z,HALF)<190){CITY.houses();m.fill(s.paths)}
 m.strokeStyle='#f7ebd5';for(let {w,p,b} of streetList)if(x>b[0]&&z>b[1]&&x<b[2]&&z<b[3]){m.beginPath();for(let q of p)m.lineTo(...q);m.lineWidth=w*.82;m.stroke()}}
}
