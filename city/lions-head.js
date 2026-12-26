'use strict'
// The hiking paths on Lion's Head and what stands along them: steps, chains, a ladder, signs, benches, two
// stone pines, hikers, and the paved top with its beacon. The lines are in city/trail.js, made by tools/trail.py, and
// the shape of the rock comes from tools/hills.py. What things look like follows photographs on Wikimedia Commons and
// aerial pictures. The number and place of posts, stones and hikers are made up.
{
const TOP={x:384,z:2110,a:8.5,b:13.5} // the paved top, an oval
const HALF={track:1.6,path:.7,steps:.7}
const V3=T.Vector3,placed=(o,far)=>{o.userData.still=true;S.add(o);sectors.push([o,far]);return o}
const still=(g,m,far=1,cast=true)=>{let o=new T.Mesh(g,m);g.computeBoundingSphere();o.boundingSphere=g.boundingSphere.clone();o.castShadow=cast;o.receiveShadow=true;return placed(o,far)}
const many=(g,m,list,far=1)=>{let o=new T.InstancedMesh(g,m,list.length);list.forEach(([x,y,z,w,h,d,rx=0,ry=0,rz=0,c=1],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,new T.Color(c,c,c))});o.computeBoundingSphere();o.castShadow=o.receiveShadow=true;return placed(o,far)}
const picture=(w,h,fn)=>{let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=CITY.drawnOnce(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

// ---------------------------------------------------------------- the lines, cut where the city squares draw their own
const trails=[]
for(let [kind,p] of CITY.trail){
 let run=[],out=()=>{if(run.length>2)trails.push({kind,rows:run});run=[]}
 let total=0;for(let i=1;i<p.length;i++)total+=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])
 let n=Math.max(2,Math.round(total/1.5)),i=1,from=0
 for(let k=0;k<=n;k++){
  let s=total*k/n,l;while((l=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))+from<s-1e-6&&i<p.length-1){from+=l;i++}
  let t=clamp((s-from)/(l||1),0,1),x=p[i-1][0]+(p[i][0]-p[i-1][0])*t,z=p[i-1][1]+(p[i][1]-p[i-1][1])*t
  if(!inside(x,z,perimeter)||!inPeak(x,z)||CITY.has(x,z)||hypot((x-TOP.x)/TOP.a,(z-TOP.z)/TOP.b)<.9)out();else run.push({x,z})}
 out()}
// The way across is level but for a slight fall outwards. On a slope the lower edge stands proud, held up by stones.
for(let {kind,rows} of trails){
 let half=HALF[kind],N=rows.length
 rows.forEach((q,k)=>{let a=rows[Math.max(0,k-3)],b=rows[Math.min(N-1,k+3)],l=hypot(b.x-a.x,b.z-a.z)||1;q.dx=(b.x-a.x)/l;q.dz=(b.z-a.z)/l
  q.side=(o)=>[q.x-q.dz*o,q.z+q.dx*o]
  let g=[-half,0,half].map(o=>gnd(...q.side(o))),hi=Math.max(...g),fall=kind==='track'?.85:.45
  q.y=[hi-(hi-g[0])*fall,0,hi-(hi-g[2])*fall].map(y=>y+.05);q.y[1]=Math.max((q.y[0]+q.y[2])/2,g[1]+.05)})
 for(let j=0;j<3;j++){let raw=rows.map(q=>q.y[j]),soft=raw.map((v,k)=>{let s=0,n=0;for(let i=-2;i<3;i++)if(raw[k+i]!==undefined){s+=raw[k+i];n++}return s/n});rows.forEach((q,k)=>q.y[j]=Math.max(raw[k],soft[k]))}
 rows.forEach((q,k)=>{let a=rows[Math.max(0,k-1)],b=rows[Math.min(N-1,k+1)];q.steep=Math.abs(b.y[1]-a.y[1])/(hypot(b.x-a.x,b.z-a.z)||1)})}

// ---------------------------------------------------------------- standing on them
const CELL=4,cells=new Map(),key=(i,j)=>i*4096+j
for(let {kind,rows} of trails)for(let k=1;k<rows.length;k++){
 let a=rows[k-1],b=rows[k],l=hypot(b.x-a.x,b.z-a.z),r=HALF[kind],e={x:a.x,z:a.z,dx:(b.x-a.x)/l,dz:(b.z-a.z)/l,l,r,a:a.y,b:b.y},m=r+1
 for(let i=Math.floor((Math.min(a.x,b.x)-m)/CELL);i<=Math.floor((Math.max(a.x,b.x)+m)/CELL);i++)for(let j=Math.floor((Math.min(a.z,b.z)-m)/CELL);j<=Math.floor((Math.max(a.z,b.z)+m)/CELL);j++){let c=key(i,j);cells.has(c)?cells.get(c).push(e):cells.set(c,[e])}}
trailTop=(x,z)=>{
 let list=cells.get(key(Math.floor(x/CELL),Math.floor(z/CELL))),best=NaN;if(!list)return best
 for(let e of list){
  let X=x-e.x,Z=z-e.z,s=(X*e.dx+Z*e.dz)/e.l,o=(Z*e.dx-X*e.dz)/e.r;if(s<-.02||s>1.02||o<-1||o>1)continue
  let i=o<0?0:1,t=o<0?o+1:o,p=e.a[i]+(e.a[i+1]-e.a[i])*t,y=p+(e.b[i]+(e.b[i+1]-e.b[i])*t-p)*s;if(!(y<=best))best=y}
 return best}
// no shrubs or loose stones of the open slope on a path or on the top
CITY.clearing=(x,z)=>{
 if(z<1480||x>1010)return false
 if(hypot((x-TOP.x)/(TOP.a+1),(z-TOP.z)/(TOP.b+1))<1)return true
 for(let e of cells.get(key(Math.floor(x/CELL),Math.floor(z/CELL)))||[]){let X=x-e.x,Z=z-e.z,s=X*e.dx+Z*e.dz;if(s>-1&&s<e.l+1&&Math.abs(Z*e.dx-X*e.dz)<e.r+1)return true}
 return false}

// ---------------------------------------------------------------- drawing them
// the mountain keeps the sun off its far side by a value stored in its corners, and so does everything laid on it
const lay=map=>{let m=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide});m.onBeforeCompile=s=>{
 s.vertexShader='attribute float lit;varying float vLit;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLit=lit;')
 s.fragmentShader='varying float vLit;\n'+s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.directDiffuse*=vLit;')};return m}
// trodden sand and grit, nearly white, so that the colours of the corners decide what it is
const grit=picture(512,512,(g,w)=>{g.fillStyle='#cfcac2';g.fillRect(0,0,w,w)
 for(let i=0;i<5200;i++){let x=hash(i,1)*w,y=hash(i,2)*w,r=.8+hash(i,3)**4*9,c=130+Math.floor(120*hash(i,4));g.fillStyle=`rgb(${c},${c-3},${c-9})`;g.globalAlpha=.35+.4*hash(i,5);g.beginPath();g.ellipse(x,y,r,r*(.6+.4*hash(i,6)),hash(i,7)*3,0,7);g.fill()}g.globalAlpha=1});grit.wrapS=grit.wrapT=T.RepeatWrapping
// grey sandstone with lichen and dark cracks
const slab=picture(256,256,(g,w)=>{g.fillStyle='#8d877c';g.fillRect(0,0,w,w)
 for(let i=0;i<900;i++){g.fillStyle=['#a8a295','#77726a','#9c8f7c','#b7b2a6','#8a6f55'][i%5];g.globalAlpha=.10+.25*hash(i,4);g.beginPath();g.ellipse(hash(i,1)*w,hash(i,2)*w,2+hash(i,3)*22,1+hash(i,5)*5,.2*hash(i,6),0,7);g.fill()}
 g.strokeStyle='#3b3630';for(let i=0;i<16;i++){g.globalAlpha=.55;g.lineWidth=.7+1.6*hash(i,9);let x=hash(i,10)*w,y=hash(i,11)*w;g.beginPath();g.moveTo(x,y);for(let k=0;k<5;k++)g.lineTo(x+=(i%3?26:4)*(hash(i,k+20)+.2),y+=(i%3?5:26)*(hash(k,i+20)-.2));g.stroke()}g.globalAlpha=1})
// flat stones set in mortar
const paving=picture(1024,1024,(g,w)=>{
  g.fillStyle='#a79c8a';g.fillRect(0,0,w,w)
  let P=[];for(let j=0;j<17;j++)for(let i=0;i<17;i++)P.push([(i+.15+.7*hash(i,j))/17*w,(j+.15+.7*hash(j+40,i))/17*w])
  // each stone is the part of the square nearer to its own point than to any other, drawn a little small
  for(let [k,[x,y]] of P.entries()){
   let poly=[[x-150,y-150],[x+150,y-150],[x+150,y+150],[x-150,y+150]]
   for(let ox of [-w,0,w])for(let oy of [-w,0,w])for(let [X,Y] of P){X+=ox;Y+=oy;let dx=X-x,dy=Y-y,l=hypot(dx,dy);if(l<1||l>300)continue
    let lim=l/2-4.5,d=q=>((q[0]-x)*dx+(q[1]-y)*dy)/l-lim,out=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],da=d(a),db=d(b);if(da<=0)out.push(a);if(da<0!==db<0)out.push([a[0]+(b[0]-a[0])*da/(da-db),a[1]+(b[1]-a[1])*da/(da-db)])}poly=out;if(!poly.length)break}
   let t=hash(k,3);for(let ox of [-w,0,w])for(let oy of [-w,0,w]){g.fillStyle=`hsl(${32+14*t},${9+8*hash(k,8)}%,${56+15*hash(k,5)}%)`;g.beginPath();for(let q of poly)g.lineTo(q[0]+ox,q[1]+oy);g.closePath();g.fill()}}
  for(let i=0;i<9000;i++){g.fillStyle=i%2?'#fff':'#40382c';g.globalAlpha=.10*hash(i,1);g.fillRect(hash(i,2)*w,hash(i,3)*w,2+hash(i,4)*5,2+hash(i,5)*4)}g.globalAlpha=1})
 paving.wrapS=paving.wrapT=T.RepeatWrapping
const laid=CITY.drawnOnce(paving.clone());laid.repeat.set(.48,.48)
const dirt=lay(grit),rock=lay(laid),SAND=[.88,.73,.54],SLAB=[.86,.84,.80],BANK=[.50,.46,.32]
const parts=new Map()
for(let {kind,rows} of trails){
 let half=HALF[kind],s=0,last=null,wall=null,W=1/1.9
 // Three points across for the tread, taken from the row itself or from the flat of a step. The bank or low wall that
 // holds it up on either side is a strip of its own, wider where it is higher, and beside steps it ends in a kerb.
 let ring=(q,y,v,tone)=>[-half,0,half].map((o,j)=>{let [x,z]=q.side(o);return [x,y[j],z,o*W,v*W,(j===1?1.08:.88)*tone]})
 let side=(q,s,e,kerb)=>{
  let y=q.y[e<0?0:2]+(kerb?.03:0),[x,z]=q.side(e*half),drop=Math.max(0,y-gnd(...q.side(e*(half+.4)))),out=half+(kerb?.24:.12),wide=out+.15+Math.min(1.6,drop*(kerb?.22:.75)),[X,Z]=q.side(e*wide),low=Math.min(gnd(X,Z)-.15,y)
  let [mx,mz]=q.side(e*out),v=s*W
  return [[x,y-(kerb?.3:0),z,0,v,.8],[x,y,z,.15,v,1],[mx,y-.02,mz,.3,v,.95],[X,low,Z,.3+hypot(wide-out,y-low)*W,v,.7]]}
 rows.forEach((q,k)=>{
  if(k)s+=hypot(q.x-rows[k-1].x,q.z-rows[k-1].z)
    let lit=CITY.peakLit(q.x,q.z),tone=.92+.16*hash(Math.floor(s/2),k%7),stone=kind!=='track'&&q.steep>.3
  let c=stone+','+Math.floor(q.x/110)+','+Math.floor(q.z/110),o=parts.get(c);if(!o)parts.set(c,o={m:stone?rock:dirt,p:[],u:[],c:[],l:[]})
  let quad=(A,B,colour)=>{for(let j=0;j<A.length-1;j++)for(let v of [A[j],B[j],B[j+1],A[j],B[j+1],A[j+1]]){o.p.push(v[0],v[1],v[2]);o.u.push(v[3],v[4]);o.c.push(...colour.map(c=>c*v[5]));o.l.push(lit)}}
  let now=[side(q,s,-1,stone),side(q,s,1,stone)]
  if(wall)for(let j of [0,1])quad(wall[j],now[j],stone?SLAB:BANK)
  wall=now
  if(!last){last=ring(q,q.y,s,tone);return}
  let a=rows[k-1],rise=q.y[1]-a.y[1],n=stone?Math.max(1,Math.round(Math.abs(rise)/.2)):1
  if(!stone){let now=ring(q,q.y,s,tone);quad(last,now,SAND);last=now;return}
  let l=hypot(q.x-a.x,q.z-a.z)
  for(let i=1;i<=n;i++){ // a riser, then a flat
   let mix=t=>({side:w=>{let [x,z]=a.side(w),[X,Z]=q.side(w);return [x+(X-x)*t,z+(Z-z)*t]}}),y=a.y.map((v,j)=>v+(q.y[j]-v)*(i-.5)/n),t0=(i-1)/n,v=s-l+l*t0,shade=.88+.24*hash(q.x,i)
   let foot=last.map(v=>[...v.slice(0,5),.5]),head=ring(mix(t0),y,v+Math.abs(rise)/n,.62)
   quad(foot,head,SLAB);let A=ring(mix(t0),y,v,shade*1.06),D=ring(mix(i/n),y,v+l/n,shade);quad(A,D,SLAB);last=D}
 })}
for(let o of parts.values()){
 let g=new T.BufferGeometry();for(let [k,v,n] of [['position',o.p,3],['uv',o.u,2],['color',o.c,3],['lit',o.l,1]])g.setAttribute(k,new T.Float32BufferAttribute(v,n));g.computeVertexNormals()
 {let n=g.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)<0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i))} // up, whichever way the line runs
 still(g,o.m,.8,false).userData.solid=false;Object.values(g.attributes).forEach(CITY.sentOnce)}
parts.clear() // or the numbers stay for as long as anything in this file does

// ---------------------------------------------------------------- stones beside the path
const stoneMat=new T.MeshLambertMaterial({map:slab}),lump=new T.IcosahedronGeometry(.5,1)
{let a=lump.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i),k=.82+.36*hash(Math.round(x*99)+Math.round(y*77),Math.round(z*88));a.setXYZ(i,x*k,y*k,z*k)}lump.computeVertexNormals()}
let stones=new Map()
const stone=(x,z,w,h,d,turn,sink=.3)=>{let k=Math.floor(x/160)+','+Math.floor(z/160);if(!stones.has(k))stones.set(k,[]);stones.get(k).push([x,gnd(x,z)+h*(.5-sink),z,w,h,d,.2*sin(turn*7),turn,.2*cos(turn*5),1+.5*hash(x,z)])}
for(let {kind,rows} of trails)rows.forEach((q,k)=>{
 let r=hash(q.x,q.z),low=q.y[0]<q.y[2]?-1:1;if(kind==='track'||r>(q.steep>.3?.34:.13))return
 let [x,z]=q.side(low*(HALF[kind]+.35+.3*hash(q.z,k)));stone(x,z,.4+.7*r*3,.35+.5*hash(k,q.x),.4+.5*hash(q.z,q.x),r*40)})

// ---------------------------------------------------------------- the top
// flagstones set in mortar, a white beacon on a heap of rock, and rocks to sit on
{
 let p=[],u=[],n=44,R_=8,at=(i,r)=>{let t=i/n*2*PI,k=r*(.8+.13*sin(t*3+1)+.08*sin(t*7)),x,z;do{x=TOP.x+TOP.a*k*cos(t);z=TOP.z+TOP.b*k*sin(t);k*=.95}while(k>.1&&gnd(x,z)<gnd(TOP.x,TOP.z)-.3) // not over the lip
  return [x,gnd(x,z)+.06,z]}
 for(let j=0;j<R_;j++)for(let i=0;i<n;i++){let A=at(i,j/R_),B=at(i+1,j/R_),C=at(i+1,(j+1)/R_),D_=at(i,(j+1)/R_);for(let v of [A,B,C,A,C,D_]){p.push(...v);u.push(v[0]/9,v[2]/9)}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals()
 {let q=g.attributes.normal;for(let i=0;i<q.count;i++)if(q.getY(i)<0)q.setXYZ(i,-q.getX(i),-q.getY(i),-q.getZ(i))}
 still(g,new T.MeshLambertMaterial({map:paving,side:T.DoubleSide}),1,false).userData.solid=false
 let X=TOP.x-1.5,Z=TOP.z-5,y=gnd(X,Z)
 // rocks stacked round a flat plinth
 for(let i=0;i<11;i++){let t=i/11*2*PI,r=1.15+.25*hash(i,2);stone(X+r*cos(t),Z+r*sin(t),.95+.4*hash(i,3),.8+.5*hash(i,4),.9+.35*hash(i,5),i*1.7,.12)}
 for(let [x,z,w,h,d] of [[2.4,1.1,1.5,1,1.2],[3.7,.5,1.2,.8,1.3],[4.7,2,1.1,1.1,1],[-2.6,3.4,1,.6,1.2],[5.6,-2.2,1.5,.9,1.1],[-4.6,-1.2,1.4,.8,1],[1.4,-4,1.2,.6,1.4],[-3.4,12.5,1.5,1,1.2],[6.8,8.6,1.4,.9,1.4],[-3.9,8,1.1,.6,.9]])stone(X+x,Z+z,w,h,d,x*3)
 many(new T.CylinderGeometry(.5,.56,1,9),stoneMat,[[X,y+.45,Z,2.1,.95,2.1,0,.4,0,1.1]])
 many(new T.CylinderGeometry(.5,.5,1,20),new T.MeshLambertMaterial({color:0xf1eee6}),[[X,y+1.5,Z,.42,1.2,.42],[X,y+2.12,Z,.5,.06,.5]])
 many(cube,new T.MeshLambertMaterial({color:0x17191b}),[[X,y+2.42,Z,.05,.56,.05],[X,y+2.78,Z,.62,.18,.03],[X,y+2.78,Z,.03,.18,.62]])}
for(let list of stones.values())many(lump,stoneMat,list,.7)

// ---------------------------------------------------------------- steel: a ladder, and chains on posts
{
 let steel=new T.MeshStandardMaterial({color:0x8b9092,metalness:.5,roughness:.45,envMap:env,envMapIntensity:.6}),bars=[],bar=(a,b,w)=>{let d=new V3().subVectors(b,a),l=d.length(),q=new T.Quaternion().setFromUnitVectors(new V3(0,1,0),d.normalize()),e=new T.Euler().setFromQuaternion(q);bars.push([(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,w,l,w,e.x,e.y,e.z])}
 let on=(q,o,up)=>{let [x,z]=q.side(o);return new V3(x,Math.max(footing(x,z),gnd(x,z))+up,z)}
 // Railings stand beside the way. None stands on a tread, its own round a bend or another where paths meet.
 let onWay=(x,z)=>[[0,0],[.05,0],[-.05,0],[0,.05],[0,-.05]].some(([a,b])=>!isNaN(trailTop(x+a,z+b)))
 let crosses=(a,b)=>{let n=Math.ceil(hypot(b.x-a.x,b.z-a.z)/.2);for(let i=0;i<=n;i++)if(onWay(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return true;return false}
 let chain=(rows,side,every=3)=>{
  let posts=[];for(let k=0;k<rows.length;k+=every){let [x,z]=rows[k].side(side);posts.push(onWay(x,z)?null:{foot:on(rows[k],side,-.2),top:on(rows[k],side,.95)})}
  let joined=posts.map((p,i)=>!!(p&&posts[i+1]&&!crosses(p.top,posts[i+1].top)))
  posts.forEach((p,i)=>{
   if(!joined[i]&&!joined[i-1])return // a post on its own holds nothing
   bar(p.foot,p.top,.045)
   if(joined[i]){let next=posts[i+1].top,mid=p.top.clone().lerp(next,.5);mid.y-=.22;bar(p.top,mid,.024);bar(mid,next,.024)}})}
 let near=(x,z,kind)=>{let best=null,d=1e9;for(let t of trails)if(!kind||t.kind===kind)t.rows.forEach((q,k)=>{let e=hypot(q.x-x,q.z-z);if(e<d){d=e;best=[t.rows,k]}});return best}
 for(let t of trails)if(t.kind==='steps')chain(t.rows,HALF.steps+.2) // the direct way up the rock band
 let [top,k]=near(434,2244,'path'),part=top.slice(Math.max(0,k-9),k+22);chain(part,HALF.path+.25)
 // the ladder on the summit ridge, laid against the steps of the path
 let [rows,m]=near(400,2168,'path'),a=rows[Math.max(0,m-2)],b=rows[Math.min(rows.length-1,m+2)]
 for(let s of [-.26,.26]){bar(on(a,s,.1),on(b,s,.22),.05)}
 for(let i=1;i<18;i++){let t=i/18;bar(on(a,-.26,.1).lerp(on(b,-.26,.22),t),on(a,.26,.1).lerp(on(b,.26,.22),t),.03)}
 many(new T.CylinderGeometry(.5,.5,1,6),steel,bars,.5).userData.solid=false}

// ---------------------------------------------------------------- signs, benches and the gate post at the start
{
 let wood=new T.MeshLambertMaterial({color:0x6d5136}),posts=[],planks=[]
 let board=(x,z,face,lines,w=1.5,h=.8,up=1.25)=>{
  let y=footing(x,z),c=cos(face),s=sin(face);for(let i of [-1,1])posts.push([x+i*c*w*.42,y+(up+h)/2-.1,z-i*s*w*.42,.1,up+h+.1,.1,0,face,0])
  let map=picture(512,Math.round(512*h/w),(g,W,H)=>{g.fillStyle='#2f4a35';g.fillRect(0,0,W,H);g.strokeStyle='#d8cfa9';g.lineWidth=8;g.strokeRect(12,12,W-24,H-24);g.fillStyle='#f4ecd0';g.textAlign='center';g.textBaseline='middle';lines.forEach((t,i)=>{let size=i?H*.13:H*.2;g.font='bold '+size+'px Arial';while(g.measureText(t).width>W-60)g.font='bold '+(size-=2)+'px Arial';g.fillText(t,W/2,H*(i+.8)/(lines.length+.6))})})
  still(new T.BoxGeometry(w,h,.06).rotateY(face).translate(x+s*.08,y+up+h/2,z+c*.08),[wood,wood,wood,wood,new T.MeshLambertMaterial({map}),wood],.4)}
 board(903.5,2323,1.2,["LION'S HEAD",'Summit 669 m','Table Mountain National Park'],1.9,1)
 board(499.5,2217.5,.6,['TO THE SUMMIT','Left: recommended route','Right: steep steps'],1.3,.75)
 // benches where the map has them
 for(let [x,z,face] of [[655.5,2636.6,.6],[623.8,2660.1,.2],[283.9,1971.8,3.1]]){let y=footing(x,z),c=cos(face),s=sin(face),at=(a,b)=>[x+a*c+b*s,z-a*s+b*c]
  for(let b of [-.2,0,.2]){let [X,Z]=at(0,b);planks.push([X,y+.46,Z,1.7,.05,.16,0,face,0])}
  for(let h of [.68,.86]){let [X,Z]=at(0,-.3);planks.push([X,y+h,Z,1.7,.13,.04,0,face,0])}
  for(let a of [-.7,.7]){let [X,Z]=at(a,0);posts.push([X,y+.2,Z,.09,.5,.42,0,face,0]);[X,Z]=at(a,-.3);posts.push([X,y+.5,Z,.09,.95,.07,0,face,0])}}
 many(cube,wood,posts,.5);many(cube,wood,planks,.4)}

// ---------------------------------------------------------------- the stone pines below the last ridge
{
 let was=new Map(batches),n=furniture.length;batches.clear()
 for(let [x,z,h,w] of [[443,2225,6.2,7],[438.5,2234,4.6,5],[459,2217,5.4,6]])CITY.plants[4](x,z,h,w)
 furniture.length=n
 for(let [g,list] of batches){let leaf=foliageSet.has(g),m=materials.get(g),o=new T.InstancedMesh(g,m,list.length)
  list.forEach(([q,c],i)=>{let e=q.elements;e[13]+=gnd(e[12],e[14]);o.setMatrixAt(i,q);o.setColorAt(i,c)})
  if(leaf)o.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:m.map,alphaTest:.38,side:T.DoubleSide})
  o.computeBoundingSphere();o.castShadow=o.receiveShadow=true;placed(o,1)}
 batches.clear();for(let [g,l] of was)batches.set(g,l)}

// ---------------------------------------------------------------- hikers
// They are drawn from the town's height grid like everybody else, so `lift` makes up the difference to the mountain.
{
 let onPath={pose(h){h.lift=footing(h.x,h.z)-townGnd(h.x,h.z)}}
 let add=h=>{if(h){h.manner=onPath;h.habits={sea:1};h.rank=hash(h.homeX,h.homeZ)}return h}
 let long=trails.filter(t=>t.kind!=='steps'&&t.rows.length>40)
 for(let {rows} of long){
  let line=rows.map(q=>[q.x,q.z]),upper=gnd(...line[line.length>>1])>300
  for(let k=12;k<line.length-12;k+=upper?80:220){
   let i=Math.floor(k+hash(k,line.length)*9),h=add(spawnWalker(...line[i],0,0))
   if(h){let from=Math.max(0,i-60);Object.assign(h,{path:wayOf(line.slice(from,i+60)),leg:i-from,homeLeg:i-from,along:0,run:false,speed:.75+.35*hash(i,k)})}}}
 if(typeof restPerson==='function')for(let [x,z,r] of [[2.6,-1.2,1.6],[3.9,-3,2.2],[-4.2,3.2,-1.4],[-3.4,4.4,-1.2],[4.4,6.4,1.4],[-1,9.4,.2]])add(restPerson(TOP.x+x,TOP.z+z,r,'sit'))
 for(let [x,z,r] of [[1.6,2.2,2.8],[2.3,1.6,-2]]){let h=add(spawnWalker(TOP.x+x,TOP.z+z,r,0));if(h){h.idle=true;h.run=false}}}
}
