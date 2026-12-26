// The harbour: water, quays, jetties, moored boats, bridges and hand-made landmarks of the V&A Waterfront.
// Outlines come from HARBOUR (tools/waterfront.py). Streets and ordinary buildings come with the city tiles.
// Everything here stands at its own height, so nothing passes through onLand().
(()=>{
const H=HARBOUR
CITY.sealLanding.before(H)
// The real shore goes on to the north-east from here. The island of the game ends at the mouth of the Black River, on
// this line, with rocks under the edge.
const off=([x,z])=>110*(z+960)-155*(x-7990),cutOff=p=>p.flatMap((a,i)=>{let b=p[(i+1)%p.length],s=off(a),t=off(b),k=s/(s-t);return [...s>0?[a]:[],...s>0!==t>0?[[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]]:[]]})
H.quays=H.quays.map(([kind,line])=>[kind,line.filter(q=>off(q)>0)]).filter(q=>q[1].length>1);H.quays.push([1,[[8096,-812],[8026,-910]]])
const LEVEL=water.geometry.attributes.position.getY(0),PORT_X=6960,PORT_Y=0
// quay level: the land, and flat ground once the working port begins
const top=(x,z)=>{let k=clamp((x-PORT_X)/160,0,1);return k<1?townGnd(x,z)*(1-k)+PORT_Y*k:PORT_Y}
const inSea=(x,z)=>H.sea.some(p=>inside(x,z,p[0])&&!p.slice(1).some(h=>inside(x,z,h)))
const list=(v,n)=>new T.Float32BufferAttribute(v,n)
const still=(o,cast=true)=>{o.userData.still=true;o.castShadow=cast;o.receiveShadow=true;S.add(o);return o}

// ---- facade geometry in 150 m cells, with the game's own wall shader
const parts=new Map()
function bin(kind,x,z){let k=kind+Math.floor(x/150)+','+Math.floor(z/150);if(!parts.has(k))parts.set(k,new Packed(kind));return parts.get(k)}
function finishParts(){
 for(let [k,part] of parts){
  let {kind}=part,g=part.geometry();parts.delete(k);g.computeBoundingSphere()
  let o=still(new T.Mesh(g,kind==='rail'?(cells.railMat??=facadeMaterial(true)):cells.mat),kind!=='rail');if(kind==='rail')o.renderOrder=2;cells.meshes.push([o,kind])}}
const col=(x,z,y0,h,w,c,type=13)=>block(bin('trim',x,z),x,z,y0,h,w,w,0,1,C3(c),type,0,false)

// ---- repeated things: one instanced mesh per 260 m square, dropped when far away
function scatter(g,m,items,far=1){ // items: [x,y,z,turn,sx,sy,sz,colour,tilt]
 let by=new Map();for(let q of items){let k=Math.floor(q[0]/260)+','+Math.floor(q[2]/260);by.has(k)?by.get(k).push(q):by.set(k,[q])}
 for(let a of by.values()){let o=new T.InstancedMesh(g,m,a.length)
  a.forEach(([x,y,z,r,sx,sy=sx,sz=sx,c=0xffffff,tilt=0],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(tilt,r,tilt*.7,'YXZ');dummy.scale.set(sx,sy,sz);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,C3(c))})
  o.computeBoundingSphere();sectors.push([still(o),far])}}
const painted=(o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.6,...o})
// small solids merged into one geometry: parts are [w,h,d,x,y,z,colour,rx,ry,rz] boxes or ['c',r,r2,h,x,y,z,colour,rx,ry,rz] cylinders
function merged(items){
 let p=[],n=[],c=[]
 for(let q of items){let g,k=0;if(q[0]==='c'){g=new T.CylinderGeometry(q[2],q[1],q[3],10).toNonIndexed();k=1}else g=new T.BoxGeometry(q[0],q[1],q[2]).toNonIndexed()
  let [x,y,z,colour,rx=0,ry=0,rz=0]=q.slice(3+k),m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z);g.applyMatrix4(m)
  let t=C3(colour);p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)c.push(t.r,t.g,t.b)}
 let g=new T.BufferGeometry();g.setAttribute('position',list(p,3));g.setAttribute('normal',list(n,3));g.setAttribute('color',list(c,3));return g}
function picture(w,h,fn,repeat){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=CITY.drawnOnce(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t}

// ---------------------------------------------------------------- water and ground
{
 let [v,ix]=H.water,p=new Float32Array(v.length/2*3);for(let i=0;i<v.length/2;i++){p[i*3]=v[i*2]/10;p[i*3+1]=LEVEL;p[i*3+2]=v[i*2+1]/10}
 let index=[];for(let i=0;i<ix.length;i+=3){let [a,b,c]=[ix[i],ix[i+1],ix[i+2]],up=(v[2*b+1]-v[2*a+1])*(v[2*c]-v[2*a])-(v[2*b]-v[2*a])*(v[2*c+1]-v[2*a+1])>0;index.push(a,up?b:c,up?c:b)}
 // the mapped water has a round corner and ends short of the open sea to the north and west: three strips close the gap
 let P=[...p];for(let [x,z,u,w] of [[2559.5,-2700.5,6900,-2459],[2559.5,-2460,2705,-1788],[2559.5,-1788.5,2645,-1695]]){let n=P.length/3;P.push(x,LEVEL,z,x,LEVEL,w,u,LEVEL,w,u,LEVEL,z);index.push(n,n+1,n+2,n,n+2,n+3)}
 let g=new T.BufferGeometry();g.setAttribute('position',list(P,3));g.setAttribute('normal',list(P.map((_,i)=>i%3===1?1:0),3));g.setIndex(index)
 // sheltered water inside the breakwaters: no white caps and a flatter surface
 let m=water.material.clone(),run=water.material.onBeforeCompile
 m.onBeforeCompile=(s,r)=>{run.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('float caps=','float open_=smoothstep(-20.,60.,(w.x<3560.?-1500.:-1500.-(w.x-3560.)*.46)-w.y);\n  float caps=open_*').replace('float e=.35,calm=','float e=.35,calm=(.35+.65*open_)*')}
 m.customProgramCacheKey=()=>'harbour water'
 wet.push([m,1.15]) // darkens at night like the open sea
 still(new T.Mesh(g,m),false).userData.solid=false}
const flat=(flatIx,mat,lift,y=top)=>{let [v,ix]=flatIx,p=[],n=[],u=[]
 for(let i=0;i<ix.length;i+=3){let t=[ix[i],ix[i+1],ix[i+2]].map(k=>[v[2*k]/10,v[2*k+1]/10]);if((t[1][1]-t[0][1])*(t[2][0]-t[0][0])-(t[1][0]-t[0][0])*(t[2][1]-t[0][1])<0)t.reverse()
  if(t.some(q=>off(q)<0))t=cutOff(t).flatMap((q,i,a)=>i>1?[a[0],a[i-1],q]:[])
  for(let [x,z] of t){p.push(x,(typeof y==='function'?y(x,z):y)+lift,z);n.push(0,1,0);u.push(x/6,z/6)}}
 let g=new T.BufferGeometry();g.setAttribute('position',list(p,3));g.setAttribute('normal',list(n,3));g.setAttribute('uv',list(u,2));return still(new T.Mesh(g,mat),false)}
const paved=picture(256,256,(g,w)=>{g.fillStyle='#8d8b85';g.fillRect(0,0,w,w);for(let i=0;i<2600;i++){let k=120+rand()*50;g.fillStyle=`rgba(${k},${k},${k-6},.35)`;g.fillRect(rand()*w,rand()*w,1+rand()*4,1+rand()*4)}g.strokeStyle='#74726c';g.lineWidth=1.5;g.strokeRect(0,0,w,w)},true)
const tarred=picture(256,256,(g,w)=>{g.fillStyle='#4b4d50';g.fillRect(0,0,w,w);for(let i=0;i<3000;i++){let k=60+rand()*45;g.fillStyle=`rgba(${k},${k},${k+3},.4)`;g.fillRect(rand()*w,rand()*w,1+rand()*2,1+rand()*2)}},true)
flat(H.yard,new T.MeshStandardMaterial({map:paved,roughness:.95,envMapIntensity:.4}),0)
flat(H.lanes,new T.MeshStandardMaterial({map:tarred,roughness:.95,envMapIntensity:.4}),.01)

// ---------------------------------------------------------------- quay walls
const stoneMap=picture(1024,512,(g,w,h)=>{ // 6.4 m by 3.2 m of dressed blocks in 0.4 m courses
 g.fillStyle='#5d574c';g.fillRect(0,0,w,h);let ch=h/8
 for(let r=0;r<8;r++)for(let x=-(r%2)*70;x<w;){let l=95+rand()*85,k=.8+rand()*.35;g.fillStyle=`rgb(${128*k},${119*k},${102*k})`;g.fillRect(x+2,r*ch+2,l-4,ch-4)
  if(x+l>w){g.fillRect(x-w+2,r*ch+2,l-4,ch-4)}x+=l}
 for(let i=0;i<5000;i++){g.fillStyle=`rgba(${rand()<.5?30:210},${rand()<.5?30:200},170,.06)`;g.fillRect(rand()*w,rand()*h,2+rand()*7,1+rand()*4)}},true)
const wallMatQ=new T.MeshStandardMaterial({map:stoneMap,vertexColors:true,roughness:.92,envMapIntensity:.45,side:T.DoubleSide}),concreteMat=new T.MeshStandardMaterial({map:paved,vertexColors:true,roughness:.9,envMapIntensity:.45,side:T.DoubleSide})
const walls={p:[],n:[],u:[],c:[]},coping={p:[],n:[],u:[],c:[]},bollards=[],fenders=[],rocks=[]
function face(s,q,n,uv,c){for(let k of [0,1,2,0,2,3]){s.p.push(...q[k]);s.n.push(...n);s.u.push(...uv[k]);s.c.push(...c[k])}}
const damp=[.33,.38,.30],dry=[1,1,1]
let along=0
const concreteMatPlain=new T.MeshStandardMaterial({color:0x9b988f,roughness:.9,envMapIntensity:.45})
for(let [kind,line] of H.quays)each(line,(x,z,l,r,X,Z,u,v)=>{
 if(l<.05)return
 let nx=cos(r),nz=-sin(r);if(!inSea(x+nx*.5,z+nz*.5)){nx=-nx;nz=-nz}
 let n=Math.ceil(l/12),y0=LEVEL-2.2,near=x<PORT_X
 for(let i=0;i<n;i++){let a=i/n,b=(i+1)/n,A=[X+(u-X)*a,Z+(v-Z)*a],E=[X+(u-X)*b,Z+(v-Z)*b],ya=top(...A),yb=top(...E),s0=along+l*a,s1=along+l*b,tide=LEVEL+.55
  if(kind===1){ // rubble slope instead of a wall
   let o=5.5,P=(q,d,y)=>[q[0]+nx*d,y,q[1]+nz*d];face(walls,[P(A,o,y0),P(E,o,y0),P(E,-.4,yb),P(A,-.4,ya)],[nx*.6,.8,nz*.6],[[s0/6.4,0],[s1/6.4,0],[s1/6.4,2],[s0/6.4,2]],[damp,damp,dry,dry]);continue}
  let mid=Math.min(tide,Math.min(ya,yb)-.05)
  face(walls,[[A[0],y0,A[1]],[E[0],y0,E[1]],[E[0],mid,E[1]],[A[0],mid,A[1]]],[nx,0,nz],[[s0/6.4,y0/3.2],[s1/6.4,y0/3.2],[s1/6.4,mid/3.2],[s0/6.4,mid/3.2]],[damp,damp,damp,damp])
  face(walls,[[A[0],mid,A[1]],[E[0],mid,E[1]],[E[0],yb,E[1]],[A[0],ya,A[1]]],[nx,0,nz],[[s0/6.4,mid/3.2],[s1/6.4,mid/3.2],[s1/6.4,yb/3.2],[s0/6.4,ya/3.2]],[[.6,.62,.55],[.6,.62,.55],dry,dry])
  // coping: a pale lip standing a hand above the paving
  let w=near?.8:1.6,P=(q,d,y)=>[q[0]-nx*d,y,q[1]-nz*d],c=[[1.25,1.22,1.12],[1.25,1.22,1.12],[1.25,1.22,1.12],[1.25,1.22,1.12]]
  face(coping,[P(A,-.08,ya+.09),P(E,-.08,yb+.09),P(E,w,yb+.09),P(A,w,ya+.09)],[0,1,0],[[s0/3,0],[s1/3,0],[s1/3,w/3],[s0/3,w/3]],c)
  face(coping,[P(A,-.08,ya-.3),P(E,-.08,yb-.3),P(E,-.08,yb+.09),P(A,-.08,ya+.09)],[nx,0,nz],[[s0/3,0],[s1/3,0],[s1/3,.1],[s0/3,.1]],c)
  face(coping,[P(A,w,ya-.05),P(E,w,yb-.05),P(E,w,yb+.09),P(A,w,ya+.09)],[-nx,0,-nz],[[s0/3,0],[s1/3,0],[s1/3,.1],[s0/3,.1]],c)}
 along+=l
 if(kind===0&&l>9){let m=Math.round(l/(near?17:34));for(let i=0;i<m;i++){let t=(i+.5)/m,x=X+(u-X)*t,z=Z+(v-Z)*t,y=top(x,z);bollards.push([x-nx*.75,y+.09,z-nz*.75,r,near?1:1.5]);fenders.push([x+nx*.22,y-1.1,z+nz*.22,r,1])}}
 if(kind===2&&l>1.2&&near){let y=Math.min(top(X,Z),top(u,v));panel(bin('rail',x,z),x-nx*.3,z-nz*.3,y+.09,y+1.1,l,nx,nz,C3(0x3a4345),NOWIN,[17,0,0,0],1.01)}
 if(kind===1)for(let t=0,fine=x<4700;t<l;t+=fine?1.7:3.6)for(let j=0;j<(fine?4:3);j++){let d=j*1.7-.9+rand(),f=clamp(1-d/5,0,1),q=fine?1:1.7,x=X+(u-X)*t/l+rand()*1.2,z=Z+(v-Z)*t/l+rand()*1.2,x1=x+nx*d,z1=z+nz*d
  rocks.push([x1,LEVEL-.5+(top(x,z)-LEVEL)*f,z1,rand()*7,(1.6+rand()*1.7)*q,(1.2+rand()*1.1)*q,(1.5+rand()*1.8)*q,C3(0xd6d0c4).multiplyScalar(.95+rand()*.6),rand()*.7])}})
for(let [s,m] of [[walls,wallMatQ],[coping,concreteMat]]){let g=new T.BufferGeometry();for(let [k,v,n] of [['position',s.p,3],['normal',s.n,3],['uv',s.u,2],['color',s.c,3]])g.setAttribute(k,list(v,n));still(new T.Mesh(g,m));s.p.length=s.n.length=s.u.length=s.c.length=0}
// rock armour along Granger Bay and the breakwaters
for(let p of H.armour){let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),a=Math.abs(area2(p)),near=Math.min(...xs)<4000,n=Math.round(a/(near?5.2:60)),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 for(let i=0,tries=0;i<n&&tries<n*12;tries++){let x=x0+rand()*(x1-x0),z=z0+rand()*(z1-z0);if(!inside(x,z,p))continue;i++;let q=near?1:3
  rocks.push([x,top(x,z)+rand()*.5,z,rand()*7,(1.7+rand()*2)*q,(1.1+rand()*1.2)*q,(1.6+rand()*1.9)*q,C3(0xd6d0c4).multiplyScalar(.95+rand()*.6),rand()*.8])}}
scatter(new T.IcosahedronGeometry(.5,0),new T.MeshStandardMaterial({map:paved,roughness:.95,envMapIntensity:.4}),rocks,1.6);rocks.length=0
scatter(merged([['c',.2,.17,.5,0,.25,0,0x23282b],['c',.27,.27,.14,0,.52,0,0x23282b],['c',.3,.3,.05,0,.02,0,0x3b4144]]),painted({metalness:.3}),bollards,.7)
{let g=new T.TorusGeometry(.42,.17,8,14);g.rotateY(PI/2);scatter(g,new T.MeshStandardMaterial({color:0x17181a,roughness:.95,envMapIntensity:.3}),fenders,.6)}
for(let p of H.stop)each(p,(x,z,l,r,X,Z,u,v)=>solid(X,Z,u,v,.12,false))
for(let [x,,z] of bollards)if(x<PORT_X)solid(x,z,x,z,.24,false)

// ---------------------------------------------------------------- pontoons and yachts
{
 let wood=picture(256,256,(g,w)=>{for(let i=0;i<16;i++){let k=.82+rand()*.3;g.fillStyle=`rgb(${156*k},${136*k},${110*k})`;g.fillRect(0,i*16,w,15);g.fillStyle='#4d4336';g.fillRect(0,i*16+15,w,1)}},true),m=new T.MeshStandardMaterial({map:wood,roughness:.9,envMapIntensity:.4,side:T.DoubleSide}),y=LEVEL+.55
 flat(H.pontoons,m,0,y)
 let s={p:[],n:[],u:[]};for(let line of H.pontoonEdges)each(line,(x,z,l,r,X,Z,u,v)=>{let q=[[X,y-.6,Z],[u,y-.6,v],[u,y,v],[X,y,Z]];for(let k of [0,1,2,0,2,3]){s.p.push(...q[k]);s.n.push(cos(r),0,-sin(r));s.u.push(k?1:0,.1)}})
 let g=new T.BufferGeometry();g.setAttribute('position',list(s.p,3));g.setAttribute('normal',list(s.n,3));g.setAttribute('uv',list(s.u,2));still(new T.Mesh(g,new T.MeshStandardMaterial({color:0x8e8f8a,roughness:.9,side:T.DoubleSide})),false)}
// a hull of length 1 along z, bow at +z; beam and depth as shares of the length
function hull(beam,depth,sheer,stern=.72,colour=0xffffff,band=0x22303c){
 let p=[],c=[],n=14,m=5,W=C3(colour),B=C3(band),at=(i,j)=>{let t=i/n,f=t<.55?stern+(1-stern)*ease(t/.55):1-((t-.55)/.45)**2.3,h=j/m,y=-depth*.45+h*(depth*.45+depth*.55+sheer*Math.max(0,(t-.35)/.65)**2)
  return [beam/2*f*(.45+.55*Math.sqrt(h)),y,t-.5+(t>.9?(h-.5)*.05:0)]}
 let tri=(a,b,d,k)=>{for(let q of [a,b,d]){p.push(...q);c.push(k.r,k.g,k.b)}}
 for(let s of [-1,1])for(let i=0;i<n;i++)for(let j=0;j<m;j++){let q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)].map(v=>[v[0]*s,v[1],v[2]]),k=j<2?B:W;if(s>0){tri(q[0],q[2],q[1],k);tri(q[0],q[3],q[2],k)}else{tri(q[0],q[1],q[2],k);tri(q[0],q[2],q[3],k)}}
 let deck=C3(0xc9b79a);for(let i=0;i<n;i++){let a=at(i,m),b=at(i+1,m),d=.006,A=v=>[v[0]*.97,v[1]-d,v[2]],E=v=>[-v[0]*.97,v[1]-d,v[2]];tri(A(a),A(b),E(b),deck);tri(A(a),E(b),E(a),deck)}
 for(let j=0;j<m;j++){let a=at(0,j),b=at(0,j+1);tri([-a[0],a[1],a[2]],[b[0],b[1],b[2]],[a[0],a[1],a[2]],W);tri([-a[0],a[1],a[2]],[-b[0],b[1],b[2]],[b[0],b[1],b[2]],W)}
 let g=new T.BufferGeometry();g.setAttribute('position',list(p,3));g.setAttribute('color',list(c,3));g.computeVertexNormals();return g}
const boatMat=painted({roughness:.32,side:T.DoubleSide,envMapIntensity:.8})
{
 let rig=merged([[.13,.045,.3,0,.115,-.03,0xf0efea],[.134,.018,.2,0,.118,0,0x1d272e],['c',.0085,.006,1.18,0,.68,.08,0xc9ced1],[.012,.012,.4,0,.24,-.13,0xc9ced1],[.035,.04,.38,0,.265,-.13,0x2d4a72],[.17,.006,.006,0,.85,.08,0xc9ced1],[.004,1.14,.004,0,.66,.27,0x9aa1a5,-.325],[.004,1.18,.004,0,.66,-.2,0x9aa1a5,.42]])
 let cruiser=merged([[.2,.1,.46,0,.15,.0,0xf4f4f0],[.206,.035,.4,0,.165,.02,0x141c22],[.17,.07,.22,0,.235,-.06,0xf4f4f0],[.176,.03,.2,0,.245,-.05,0x141c22],[.15,.012,.2,0,.3,-.08,0xf4f4f0]])
 let sail=[],motor=[];for(let [x,z,r,l] of H.boats){let k=hash(x,z);if(k<.13)continue;(k<.78?sail:motor).push([x,LEVEL,z,r+(hash(z,x)<.5?PI:0),l,l,l,[0xffffff,0xffffff,0xf3efe4,0xdfe6ea,0x9fb2c4][Math.floor(hash(z,x+3)*5)],(k-.5)*.02])}
 scatter(hull(.29,.15,.03),boatMat,sail,1.3);scatter(rig,boatMat,sail.map(q=>[...q.slice(0,7),0xffffff,q[8]]),1.3)
 scatter(hull(.32,.17,.05,.92),boatMat,motor,1.2);scatter(cruiser,boatMat,motor.map(q=>[...q.slice(0,7),0xffffff,q[8]]),1.2)}
// working boats lie where the fishing and tug berths are
{
 let work=merged([[.17,.12,.2,0,.17,.12,0xf1efe8],[.176,.035,.17,0,.205,.13,0x182026],[.13,.05,.12,0,.255,.1,0xf1efe8],['c',.007,.005,.42,0,.4,.08,0xd8d4c6],['c',.022,.026,.12,0,.28,.0,0x23282b],[.2,.012,.012,0,.3,-.4,0xd9a627],[.012,.24,.012,-.095,.18,-.4,0xd9a627],[.012,.24,.012,.095,.18,-.4,0xd9a627],[.1,.05,.12,0,.11,-.2,0x6b4a35],['c',.006,.005,.36,0,.2,-.1,0xd9a627,1.0]])
 H.superstructure=work
 let spots=[]
 // berth(from, to, side, length): boats end to end along a quay face
 let berth=(ax,az,bx,bz,l,skip=.2)=>{let d=hypot(bx-ax,bz-az),ux=(bx-ax)/d,uz=(bz-az)/d,s=inSea((ax+bx)/2+uz*4,(az+bz)/2-ux*4)?1:-1,w=l*.13+1
  for(let t=l*.6;t<d-l*.5;t+=l*1.14){let x=ax+ux*t+s*uz*w,z=az+uz*t-s*ux*w;if(hash(x,z)<skip||!inSea(x+ux*l/2,z+uz*l/2)||!inSea(x-ux*l/2,z-uz*l/2)||!inSea(x+s*uz*l*.13,z-s*ux*l*.13))continue
   spots.push([x,LEVEL+l*.012,z,Math.atan2(ux,uz)+(hash(z,x)<.3?PI:0),l,l,l,[0x9fc3d8,0xe8e4da,0x3f6f9b,0x55836b,0xc85a3c,0xf2f2ee][Math.floor(hash(x+1,z)*6)]])}}
 berth(3536,-975,3690,-1122,27);berth(3528,-1002,3675,-1139,24);berth(3345,-1314,3336,-1304,14);berth(3461,-1161,3335,-1304,22,.45);berth(3505,-1433,3628,-1304,26,.55);berth(4036,-1272,3604,-856,36,.25)
 berth(3690,-1626,3850,-1455,30,.4);berth(3330,-860,3411,-794,20,.3)
 scatter(hull(.25,.19,.07,.8,0xffffff,0x7c2f26),boatMat,spots,2);scatter(work,boatMat,spots.map(q=>[...q.slice(0,7)]),2)}

// ---------------------------------------------------------------- bridges
// deck from quay to quay with a rail on both sides; returns the middle and direction
function deck(x,z,u,v,w,colour,rail=true){
 let l=hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,y=Math.max(top(x-dx*3,z-dz*3),top(u+dx*3,v+dz*3)),mx=(x+u)/2,mz=(z+v)/2,L=l+1.6
 block(bin('trim',mx,mz),mx,mz,y-.32,.42,w,L,dx,dz,C3(colour),13)
 if(rail)for(let s of [-1,1]){let a=mx+s*dz*(w/2-.06),b=mz-s*dx*(w/2-.06);panel(bin('rail',mx,mz),a,b,y+.1,y+1.2,L,s*dz,-s*dx,C3(0x596468),NOWIN,[17,0,0,0],1.1)}
 // the rails are where the walls are
 for(let s of [-1,1])solid(x+s*dz*(w/2),z-s*dx*(w/2),u+s*dz*(w/2),v-s*dx*(w/2),.08,false)
 return {x:mx,z:mz,dx,dz,l,y}}
const rod=(x,y,z,u,h,v,w,c)=>{let a=new T.Vector3(u-x,h-y,v-z),m=new T.Mesh(tube,new T.MeshStandardMaterial({color:c,metalness:.3,roughness:.45,envMapIntensity:.7}));m.position.set((x+u)/2,(y+h)/2,(z+v)/2);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),a.clone().normalize());m.scale.set(w,a.length(),w);return still(m)}
// many such rods in one go: [x, y, z, u, h, v, width, colour]
function bundle(list){
 let o=new T.InstancedMesh(tube,new T.MeshStandardMaterial({metalness:.2,roughness:.6,envMapIntensity:.6}),list.length),up=new T.Vector3(0,1,0)
 list.forEach(([x,y,z,u,h,v,w,c],i)=>{let a=new T.Vector3(u-x,h-y,v-z);dummy.position.set((x+u)/2,(y+h)/2,(z+v)/2);dummy.quaternion.setFromUnitVectors(up,a.clone().normalize());dummy.scale.set(w,a.length(),w);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,C3(c))})
 o.computeBoundingSphere();sectors.push([still(o),1]);return o}
for(let [name,w,p] of H.foot){
 let [x,z]=p[0],[u,v]=p.at(-1)
 if(name==='Swing Bridge'){ // 2019: cable-stayed, a spine beam down the middle, four stays from two slender masts. They stand on the Pierhead, over the pivot, and lean back and apart
  let b=deck(x,z,u,v,4,0x8f7a5c),P=(t,s=0)=>[b.x+b.dx*t+b.dz*s,b.z+b.dz*t-b.dx*s],e=b.l/2,W=0xe9ecec
  block(bin('trim',b.x,b.z),b.x,b.z,b.y+.08,.5,.42,b.l,b.dx,b.dz,C3(W),13)
  let [fx,fz]=P(-e+.4),Y=b.y+15
  for(let s of [-1,1]){let [tx,tz]=P(-e-7,s*4.2);rod(fx,b.y,fz,tx,Y,tz,.46,W)
   for(let i of [0,1]){let [a,c]=P(-e+12+(i*2+(s>0))*6.6),k=.64+.3*i+(s>0?.06:0);rod(a,b.y+.5,c,fx+(tx-fx)*k,b.y+15*k,fz+(tz-fz)*k,.07,0xd5dadb)}}
  solid(...P(-e+.4),...P(e-1),.24,false);continue}
 if(/Bascule/.test(name)){ // a lifting footbridge: two frames at one end carry the balance beams
  let b=deck(x,z,u,v,name==='Bascule'?2.6:3.4,0x7d6a50),W=0xf0efe9,h=6.2,w=name==='Bascule'?1.35:1.75
  for(let s of [-1,1]){let X=x+b.dx*1.2+s*b.dz*w,Z=z+b.dz*1.2-s*b.dx*w
   rod(X,b.y,Z,X,b.y+h,Z,.26,W);rod(X-b.dx*4.4,b.y+h+1.1,Z-b.dz*4.4,X+b.dx*b.l*.52,b.y+h-.7,Z+b.dz*b.l*.52,.2,W);rod(X+b.dx*b.l*.5,b.y+h-.7,Z+b.dz*b.l*.5,X+b.dx*b.l*.5,b.y+.1,Z+b.dz*b.l*.5,.06,0x596468)}
  rod(x+b.dx*1.2+b.dz*w,b.y+h,z+b.dz*1.2-b.dx*w,x+b.dx*1.2-b.dz*w,b.y+h,z+b.dz*1.2+b.dx*w,.22,W)
  block(bin('trim',x,z),x-b.dx*3.4,z-b.dz*3.4,b.y+h+.55,.8,w*2+.3,1.1,b.dx,b.dz,C3(0x49545a),13);continue}
 for(let i=1;i<p.length;i++)deck(...p[i-1],...p[i],w,0x8a7759)}

let capstan=null;const capMat=new T.MeshStandardMaterial({color:0xb9862f,roughness:.7,envMapIntensity:.4})
// ---------------------------------------------------------------- Robinson Dry Dock, 1882
// a runs from the mouth to the round head, b across, both from the middle. Six altars, as the steps of a dry dock are
// called, lead down to the floor. They are too high to walk, so a flight of stairs on each side goes all the way.
{
 let spars=[],spar=(...q)=>spars.push(q),p=H.dock,cx=p.reduce((a,q)=>a+q[0],0)/p.length,cz=p.reduce((a,q)=>a+q[1],0)/p.length,DEEP=7.6,floor=-DEEP,steps=6,DX=-.884,DZ=.465
 let at=(a,b)=>[cx+a*DX+b*DZ,cz+a*DZ-b*DX],back=(x,z)=>[(x-cx)*DX+(z-cz)*DZ,(x-cx)*DZ-(z-cz)*DX]
 let ring=k=>p.map(([x,z])=>{let [a,b]=back(x,z);return at(a*(1-k*.05),b*(1-k*.36))})
 let box=(kind,a,b,y,la,h,lb,c,type=13)=>{let [x,z]=at(a,b);block(bin(kind,x,z),x,z,y,h,lb,la,DX,DZ,C3(c),type)}
 let s={p:[],n:[],u:[],c:[]},c=[[1.1,1.06,.96],[1.1,1.06,.96],[1.1,1.06,.96],[1.1,1.06,.96]]
 for(let j=0;j<steps;j++){let A=ring(j/steps),B=ring((j+1)/steps),ya=floor*j/steps,yb=floor*(j+1)/steps
  for(let i=0;i<p.length-1;i++){let [x,z]=A[i],[u,v]=A[i+1],[m,o]=B[i],[q,r]=B[i+1],l=hypot(u-x,v-z),nx=cx-(x+u)/2,nz=cz-(z+v)/2,d=hypot(nx,nz)
   face(s,[[x,yb,z],[u,yb,v],[u,ya+(j?0:.12),v],[x,ya+(j?0:.12),z]],[nx/d,0,nz/d],[[0,yb/3.2],[l/6.4,yb/3.2],[l/6.4,ya/3.2],[0,ya/3.2]],c)
   face(s,[[x,yb,z],[u,yb,v],[q,yb,r],[m,yb,o]],[0,1,0],[[0,0],[l/6.4,0],[l/6.4,.25],[0,.25]],c)}}
 let g=new T.BufferGeometry();for(let [k,v,n] of [['position',s.p,3],['normal',s.n,3],['uv',s.u,2],['color',s.c,3]])g.setAttribute(k,list(v,n));still(new T.Mesh(g,wallMatQ))
 let o=horizontal(ring(1),0x6f6a60,floor);o.userData.still=true;o.material.roughness=.7
 // the caisson that keeps the basin out stands under the footbridge
 let [bx,bz]=[(3192+3202)/2,(-1007-988)/2],mouth=back(bx,bz)[0];block(bin('trim',bx,bz),bx,bz,floor,DEEP-.5,21.4,2.2,DX,DZ,C3(0x5b3a30),13)
 for(let i=-4;i<=4;i++)box('trim',mouth+1.25,i*2.3,floor,.3,DEEP-.7,.35,0x4c3029);for(let y of [1.6,3.6,5.6])box('trim',mouth+1.25,0,floor+y,.34,.3,20,0x4c3029)
 // the stairs: a landing of stone at the edge, then down along the foot of the altars
 let STAIRS=[[-34,1],[38,-1]],W=1.5,EDGE=13,FOOT=8.1,N=40,RUN=.3
 for(let [a0,k] of STAIRS){
  box('trim',a0,k*(FOOT-W+EDGE)/2,floor,1.9,DEEP+.03,EDGE-FOOT+W,0x9b9484,18)
  for(let i=1;i<N;i++)box('trim',a0+k*(.95+(i-.5)*RUN),k*(FOOT-W/2),floor,RUN+.01,DEEP*(1-i/N),W,i%2?0xa39c8c:0x979080)
  // a rail along the open side and round the landing
  let end=.95+(N-1)*RUN,rail=(a,b,A,B,y,Y)=>{let P=at(a,b),E=at(A,B);for(let h of [.55,1.05])spar(P[0],y+h,P[1],E[0],Y+h,E[1],.05,0x3a4345);let n=Math.max(1,Math.round(hypot(A-a,B-b)/1.8));for(let i=0;i<=n;i++){let t=i/n,x=P[0]+(E[0]-P[0])*t,z=P[1]+(E[1]-P[1])*t,h=y+(Y-y)*t;spar(x,h,z,x,h+1.07,z,.06,0x3a4345)}}
  let b=k*(FOOT-W+.08),far=a0-k*.9;rail(a0+k*.95,b,a0+k*end,b,.05,floor+.15);rail(a0+k*.95,b,far,b,.08,.08);rail(far,b,far,k*(EDGE-.05),.08,.08);rail(a0+k*.95,k*(FOOT+.1),a0+k*.95,k*(EDGE-.05),.08,.08)}
 // the railing round the edge, open at the stairs. The car stops there all the same
 for(let i=1;i<p.length;i++){let [x,z]=p[i-1],[u,v]=p[i],l=hypot(u-x,v-z);if(hypot((x+u)/2-bx,(z+v)/2-bz)<4)continue
  let nx=(v-z)/l,nz=-(u-x)/l,cuts=[[0,l]],A=back(x,z),E=back(u,v)
  if(l>30)for(let [a0,k] of STAIRS)if(k*A[1]>0){let t=(a0-A[0])/(E[0]-A[0])*l;cuts=[[0,t-.95],[t+.95,l]]}
  for(let [q,r] of cuts){let m=(q+r)/2/l;panel(bin('rail',x,z),x+(u-x)*m,z+(v-z)*m,.05,1.1,r-q,nx,nz,C3(0x3a4345),NOWIN,[17,0,0,0],1.05)}}
 for(let [a0,k] of STAIRS){let [x,z]=at(a0-1,k*13.1),[u,v]=at(a0+1,k*13.1);solid(x,z,u,v,.1,false)}
 // two trawlers in for repair, one behind the other, on keel blocks and held upright by shores
 let ships=[[27,34,0x3f6f9b,0x7c2f26],[-26,40,0x2f5b47,0x8a3a2a]]
 for(let [a,l,paint,below] of ships){let [x,z]=at(a,0),q=[[x,floor+1.1+l*.0855,z,Math.atan2(DX,DZ)+PI,l,l,l,paint]]
  scatter(hull(.23,.19,.07,.8,0xffffff,below),boatMat,q,2);scatter(H.superstructure,boatMat,[[...q[0].slice(0,7)]],2)
  for(let i=-5;i<=5;i++)box('trim',a+i*l*.075,0,floor,.8,1.15,1.9,0x6a5238)
  for(let i=-2;i<=2;i++)for(let e of [-1,1]){let [X,Z]=at(a+i*l*.16,e*l*.105),A=a+i*l*.16,clear=STAIRS.some(([a0,k])=>k===e&&k*(A-a0)>-1.5&&k*(A-a0)<14),[U,V]=at(A,e*(clear?6.2:8.3));spar(X,floor+1.1+l*.12,Z,U,clear?floor:floor*2/3,V,.2,0x7a6040)}} // beside the stairs they stand on the floor
 for(let i=0;i<46;i++){let a=mouth+8+i*3.1;if(ships.every(([m,l])=>Math.abs(a-m)>l*.42)&&a<62)box('trim',a,0,floor,.9,1,1.8,0x5f4a34)}
 // what lies about on the quay: capstans, timber, drums and a container for tools
 for(let [a,b] of [[-58,15.2],[-20,15.2],[20,15.2],[58,15.2],[-58,-15.2],[-20,-15.2],[20,-15.2]]){let [x,z]=at(a,b);still(new T.Mesh(capstan??=new T.CylinderGeometry(.42,.6,1.1,12),capMat)).position.set(x,.55,z);solid(x,z,x,z,.6,false)}
 for(let [a,b,la,h,lb,c] of [[8,17.4,6.1,2.6,2.44,0xc4502f],[-6,17.6,7,.7,1.6,0x6a5238],[-44,17.3,5,.6,1.5,0x745c40],[52,17.4,6.1,2.6,2.44,0x3d6b78]]){box('trim',a,b,0,la,h,lb,c);let [x,z]=at(a-la/2,b),[u,v]=at(a+la/2,b);solid(x,z,u,v,lb/2,false)}
 // on foot the floor of the dock is the ground
 let hole=ring(.012),xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);CITY.shelves.push([Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs),(x,z)=>inside(x,z,hole)?floor:NaN])
 bundle(spars);H.dockAt=at}

// ---------------------------------------------------------------- the repair yard beside South Arm Road: slipways with
// their cradles, winch houses, timber working floors, and boats laid up ashore. Places from aerial pictures. It is closed
// all round: by the water, the buildings at its edges, a white wall and a steel fence, with a gate towards the Silo District.
{
 let spars=[],spar=(...q)=>spars.push(q),U=.4039,V=.9148
 let line=(x,z,u,v,w,y,h,c,type=13)=>{let l=hypot(u-x,v-z);block(bin('trim',(x+u)/2,(z+v)/2),(x+u)/2,(z+v)/2,y,h,w,l,(u-x)/l,(v-z)/l,C3(c),type)}
 // the ground is dark with oil and rust
 {let edge=[[3341,-765.3],[3350.4,-760.6],[3411.4,-795.4],[3421.4,-785],[3436.4,-752.4],[3444.6,-729.6],[3451.6,-716.8],[3462.8,-692.6],[3476.6,-664.2],[3476.4,-550.4],[3459.4,-542],[3432.4,-564.6],[3384,-684],[3383.5,-696],[3362,-727]],o=horizontal(edge,0xb4aea4,.04),c=document.createElement('canvas'),w=c.width=c.height=512,g=c.getContext('2d');g.fillStyle='#7d7468';g.fillRect(0,0,w,w)
  for(let i=0;i<9000;i++){let k=70+rand()*90;g.fillStyle=`rgba(${k},${k*.93},${k*.83},.3)`;g.fillRect(rand()*w,rand()*w,1+rand()*4,1+rand()*3)}
  for(let i=0;i<46;i++){let r=12+rand()*46,x=r+rand()*(w-2*r),z=r+rand()*(w-2*r),t=g.createRadialGradient(x,z,0,x,z,r);t.addColorStop(0,i%3?'rgba(38,33,29,.34)':'rgba(120,72,44,.28)');t.addColorStop(1,'rgba(60,50,40,0)');g.fillStyle=t;g.fillRect(x-r,z-r,2*r,2*r)}
  let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;let P=o.geometry.attributes.position,uv=[];for(let i=0;i<P.count;i++)uv.push(P.getX(i)/22,(Math.abs(P.getZ(i))>1?P.getZ(i):P.getY(i))/22);o.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  Object.assign(o.material,{map:t,roughness:.95,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});o.userData.still=true;o.receiveShadow=true}
 // timber floors, a plank and a half to a piece
 for(let [x,z,u,v,L] of [[3432.9,-711.3,3400.5,-697.2,55],[3394,-696,3382.8,-689.2,57]]){let w=hypot(u-x,v-z),n=Math.round(L/1.5);for(let i=0;i<n;i++){let k=(i+.5)*L/n,X=(x+u)/2+U*k,Z=(z+v)/2+V*k;block(bin('trim',X,Z),X,Z,-.2,.42+(i%3)*.012,w,L/n-.09,U,V,C3([0x6a5c4b,0x74664f,0x615444,0x7a6d5a][i*7%4]),13)}}
 // rails and the timber beds under them
 for(let [x,z,L,gauge] of [[3367.5,-761.5,67,5],[3401.6,-762,55,5.6],[3397.6,-697,57,3.2]])for(let e of [-1,1]){let X=x-V*e*gauge/2,Z=z+U*e*gauge/2;line(X,Z,X+U*L,Z+V*L,.9,-.1,.17,0x6f6253);line(X,Z,X+U*L,Z+V*L,.12,.07,.11,0x5a4033)}
 // cradles on the slips
 for(let [x,z,g,n] of [[3385,-721.9,5,7],[3404.2,-756.1,5.6,18]])for(let i=0;i<n;i++){let X=x+U*i*2.6,Z=z+V*i*2.6;line(X-V*g*.7,Z+U*g*.7,X+V*g*.7,Z-U*g*.7,.4,.2,.45,0x4a3428);for(let e of [-1,1])block(bin('trim',X,Z),X+V*e*g*.6,Z-U*e*g*.6,.6,1.3,.35,.35,U,V,C3(0x5c3d2c),13)}
 // winch houses in two rows
 for(let [x,z,u,v,n] of [[3379.3,-766,3404.8,-713,9],[3362,-755.6,3385.3,-704.5,9]])for(let i=0;i<n;i++){let X=x+(u-x)*i/(n-1),Z=z+(v-z)*i/(n-1);block(bin('trim',X,Z),X,Z,-.1,1.55,2,3.2,-V,U,C3(0xd7d6cd),13);block(bin('trim',X,Z),X,Z,1.45,.12,2.3,3.5,-V,U,C3(0xb9b8ae),13);solid(X-V*.7,Z+U*.7,X+V*.7,Z-U*.7,1,false)}
 // boats ashore on blocks
 let laid=[[3434.6,-636.5,19,0xc8512e],[3445.3,-645.8,18,0x3f7a57],[3424,-624,21,0x4a5358],[3456,-627,23,0x2c5f96]].map(([x,z,l,c],i)=>[x,.9+l*.0855,z,Math.atan2(U,V)+(i%2?PI:0),l,l,l,c])
 scatter(hull(.25,.19,.07,.8,0xffffff,0x7c2f26),boatMat,laid,2);scatter(H.superstructure,boatMat,laid.map(q=>q.slice(0,7)),2)
 for(let [x,,z,,l] of laid){for(let i=-2;i<=2;i++){let X=x+U*i*l*.16,Z=z+V*i*l*.16;block(bin('trim',X,Z),X,Z,0,.95,1.5,.7,U,V,C3(0x6a5238),13);for(let e of [-1,1])spar(X+V*e*l*.17,0,Z-U*e*l*.17,X+V*e*l*.1,.9+l*.1,Z-U*e*l*.1,.16,0x7a6040)}let k=l*.4;solid(x-U*k,z-V*k,x+U*k,z+V*k,l*.12,false)}
 // sheds, containers and scrap along the road side: middle, width, length, height, colour, roof
 for(let [x,z,w,l,h,c,roof] of [[3428.4,-776.4,4.9,19.3,3,0xd2ccbd,0x7a5540],[3436.4,-747.7,4,7.5,2.9,0xd2ccbd,0x8a6248],[3429.4,-748.4,4.6,5.2,2.6,0xc4bdac,0xa06a45],[3418,-772,2.44,6.1,2.6,0x9c3f2c],[3423.6,-763,2.44,6.1,2.6,0x5b6b72],[3446,-695.8,2.4,7,1.8,0xd0622a],[3468.6,-675.2,2.4,5,1.6,0xd9d6cc]]){
  let q=l/2-w/2;block(bin('trim',x,z),x,z,-.1,h,w,l,U,V,C3(c),13);if(roof)block(bin('trim',x,z),x,z,h-.1,.25,w+.5,l+.5,U,V,C3(roof),13);solid(x-U*q,z-V*q,x+U*q,z+V*q,w/2,false)}
 // the workshops along South Arm Road: from one gable to the other, width, height of the walls, colours. Their backs close the yard
 for(let [x,z,u,v,w,h,c,roof] of [[3342.6,-756.8,3362.6,-726,10.4,5.2,0xd9d3c4,0x7d868b],[3365.6,-723.6,3379.6,-697.6,7.2,4.6,0xe4e0d4,0xc3c4be]]){
  let l=hypot(u-x,v-z),a=(u-x)/l,b=(v-z)/l,P=(t,s,y)=>[x+a*t-b*s*w/2,y,z+b*t+a*s*w/2],top=h+w*.24,col=C3(c);for(let e of [-1,1]){let [X,,Z]=P(l/2,e,0);panel(bin('shell',X,Z),X,Z,-.1,h,l,-b*e,a*e,col,[3.6,.62,.35,.75],[2,.4,0,0],3.2)
   let [p,q]=[P(e<0?0:l,0,0),0];panel(bin('shell',p[0],p[2]),p[0],p[2],-.1,h,w,a*e,b*e,col,NOWIN,[8,.4,0,0],h)}
  let s={p:[],n:[],u:[],c:[]},tone=q=>{let k=C3(q);return Array(4).fill([k.r,k.g,k.b])},R=tone(roof),W=tone(c)
  for(let e of [-1,1])face(s,[P(-.4,e*1.08,h-.1),P(l+.4,e*1.08,h-.1),P(l+.4,0,top),P(-.4,0,top)],[-b*e*.4,.9,a*e*.4],[[0,0],[l/4,0],[l/4,1],[0,1]],R)
  for(let e of [0,l])face(s,[P(e,-1,h),P(e,1,h),P(e,0,top),P(e,0,top)],[e?a:-a,0,e?b:-b],[[0,0],[1,0],[.5,1],[.5,1]],W)
  let g=new T.BufferGeometry();for(let [k,v,n] of [['position',s.p,3],['normal',s.n,3],['uv',s.u,2],['color',s.c,3]])g.setAttribute(k,list(v,n));still(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide})))
  solid(...[P(w/2,0,0),P(l-w/2,0,0)].flatMap(q=>[q[0],q[2]]),w/2)}
 // the white wall towards the square, and the steel fence on its low plinth along the road
 let wall=p=>{for(let i=1;i<p.length;i++){let [x,z,u,v]=[...p[i-1],...p[i]];line(x,z,u,v,.22,-.1,2.2,0xdedace,8);line(x,z,u,v,.34,2.08,.1,0xc6c1b3);solid(x,z,u,v,.12,false)}}
 let bars=(x,z,u,v,y,h,c=0x8f9796)=>{let l=hypot(u-x,v-z);panel(bin('rail',x,z),(x+u)/2,(z+v)/2,y,y+h,l,(v-z)/l,-(u-x)/l,C3(c),NOWIN,[17,0,0,0],h)}
 let fence=p=>{for(let i=1;i<p.length;i++){let [x,z,u,v]=[...p[i-1],...p[i]],l=hypot(u-x,v-z),n=Math.max(1,Math.round(l/6)),k=Math.max(1,Math.round(l/3));line(x,z,u,v,.24,-.1,.5,0xc9c4b6);solid(x,z,u,v,.12,false)
   for(let j=0;j<n;j++)bars(x+(u-x)*j/n,z+(v-z)*j/n,x+(u-x)*(j+1)/n,z+(v-z)*(j+1)/n,.4,2)
   for(let j=0;j<=k;j++){let X=x+(u-x)*j/k,Z=z+(v-z)*j/k;block(bin('trim',X,Z),X,Z,0,2.5,.09,.09,U,V,C3(0x7f8786),13)}}}
 wall([[3412.2,-796],[3422.8,-784.4]]);wall([[3432.5,-767.5],[3435,-751]]);wall([[3437.9,-744.1],[3440,-744.2]])
 fence([[3445.4,-729.7],[3449.2,-722],[3452,-716.6],[3454,-716.6],[3457.2,-708.4],[3460.4,-700],[3463,-692.8],[3464.8,-692.3],[3466.2,-688.7],[3469.8,-680.1],[3472,-676],[3474.6,-667.6],[3476.6,-664.7],[3476.5,-640],[3476.4,-610],[3476.2,-580],[3476,-549.9],[3459.5,-542.5],[3431.6,-564.6]])
 fence([[3340.4,-766],[3341.6,-757]]);fence([[3362.4,-726.4],[3364.8,-723.4]]);fence([[3379.8,-697.8],[3376,-684]])
 // the gate slides behind the wall. It stands open, and anybody may drive in
 for(let [x,z] of [[3440,-744.2],[3442.7,-735.6],[3445.4,-729.7]]){block(bin('trim',x,z),x,z,-.1,2.6,.3,.3,U,V,C3(0xdedace),8);solid(x,z,x,z,.18,false)}
 bars(3440,-744.2,3442.7,-735.6,.12,2.1);line(3440,-744.2,3442.7,-735.6,.1,.05,.12,0x7f8786);line(3440,-744.2,3442.7,-735.6,.08,2.18,.08,0x7f8786);solid(3440,-744.2,3442.7,-735.6,.1,false)
 bundle(spars)}

// ---------------------------------------------------------------- Clock Tower, 1882
function octagon(x,z,r,y0,y1,maps,r1=r){ // eight faces, each with its own picture
 let g=[...Array(8)].map(()=>({p:[],n:[],u:[]}));for(let i=0;i<8;i++){let a=i*PI/4+PI/8+.1,b=a+PI/4,m=(a+b)/2,q=[[x+r*sin(a),y0,z+r*cos(a)],[x+r*sin(b),y0,z+r*cos(b)],[x+r1*sin(b),y1,z+r1*cos(b)],[x+r1*sin(a),y1,z+r1*cos(a)]]
  let G=new T.BufferGeometry(),P=[],N=[],U=[];for(let k of [0,1,2,0,2,3]){P.push(...q[k]);N.push(sin(m),(r-r1)/(y1-y0),cos(m));U.push([0,1,1,0][k],[0,0,1,1][k])}
  G.setAttribute('position',list(P,3));G.setAttribute('normal',list(N,3));G.setAttribute('uv',list(U,2));still(new T.Mesh(G,maps[i%maps.length]))}}
{
 let x=3433.8,z=-1056,y=top(x,z),R=4.55,RED='#a8372b',CREAM='#f0e7d3'
 let gothic=(g,cx,base,w,h,glass)=>{let arch=(o)=>{g.beginPath();g.moveTo(cx-w/2-o,base+o);g.lineTo(cx-w/2-o,base-h*.62);g.quadraticCurveTo(cx-w/2-o,base-h*.86-o*.4,cx,base-h-o*1.4);g.quadraticCurveTo(cx+w/2+o,base-h*.86-o*.4,cx+w/2+o,base-h*.62);g.lineTo(cx+w/2+o,base+o);g.closePath()}
  g.fillStyle=CREAM;arch(13);g.fill();g.fillStyle=glass;arch(0);g.fill();g.strokeStyle=CREAM;g.lineWidth=4;g.beginPath();g.moveTo(cx,base);g.lineTo(cx,base-h);g.moveTo(cx-w/2,base-h*.35);g.lineTo(cx+w/2,base-h*.35);g.moveTo(cx-w/2,base-h*.64);g.lineTo(cx+w/2,base-h*.64);g.stroke()}
 let wall=kind=>new T.MeshStandardMaterial({roughness:.8,envMapIntensity:.45,map:picture(256,1024,(g,w,h)=>{
  g.fillStyle=RED;g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${rand()<.5?60:220},50,40,.05)`;g.fillRect(rand()*w,rand()*h,10,2)}
  g.fillStyle=CREAM;for(let i=0;i<22;i++)for(let s of [0,1]){let q=i%2?30:20;g.fillRect(s?w-q:0,i*47,q,45)}   // quoins
  for(let q of [0,330,640,1000])g.fillRect(0,q,w,q?16:24)
  if(kind===0){gothic(g,128,1000,84,210,'#4a2f22')}else gothic(g,128,965,70,220,'#1c2a31')
  gothic(g,128,610,66,200,'#1c2a31')
  if(kind<2){g.fillStyle=CREAM;g.beginPath();g.arc(128,178,88,0,7);g.fill();g.fillStyle='#fbf8ef';g.beginPath();g.arc(128,178,76,0,7);g.fill();g.strokeStyle='#1b1b1b';g.lineWidth=5
   for(let i=0;i<12;i++){g.beginPath();let a=i*PI/6;g.moveTo(128+60*sin(a),178-60*cos(a));g.lineTo(128+72*sin(a),178-72*cos(a));g.stroke()}
   g.lineWidth=8;g.lineCap='round';g.beginPath();g.moveTo(128,178);g.lineTo(128+42*sin(2.75),178-42*cos(2.75));g.moveTo(128,178);g.lineTo(128+58*sin(1.6),178-58*cos(1.6));g.stroke()}
  else gothic(g,128,270,60,170,'#1c2a31')})})
 let m=[wall(0),wall(2),wall(1),wall(2),wall(1),wall(2),wall(1),wall(2)],plain=c=>[new T.MeshStandardMaterial({color:c,roughness:.75,envMapIntensity:.5,side:T.DoubleSide})]
 octagon(x,z,R+.28,y-.3,y+.9,plain(0x77706a));octagon(x,z,R,y+.9,y+14.2,m);octagon(x,z,R+.32,y+14.2,y+14.75,plain(0xf0e7d3));octagon(x,z,R+.32,y+14.75,y+14.76,plain(0xf0e7d3),.1)
 octagon(x,z,R+.1,y+14.7,y+19.4,plain(0x59626a),.35);octagon(x,z,.5,y+19.2,y+20.1,plain(0xf0e7d3));octagon(x,z,.62,y+20.1,y+21,plain(0x59626a),.05);rod(x,y+20.8,z,x,y+22.8,z,.07,0x2b2f31)
 for(let i=0;i<8;i++){let a=i*PI/4+PI/8+.1,b=a+PI/4,r=R+.28
  solid(x+r*sin(a),z+r*cos(a),x+r*sin(b),z+r*cos(b))}}

// The Zeitz MOCAA, the grain silo of 1924, is in city/silo.js.

// ---------------------------------------------------------------- Cape Wheel: 40 m high, 30 closed cabins
{
 let x=3179,z=-1485,y=top(x,z),R=18,hub=y+21.4,turn=2.47,g=new T.Group();g.position.set(x,hub,z);g.rotation.y=turn
 let W=0xf2f4f3,ring=[];for(let s of [-1.1,1.1])for(let r of [R,R-1.5]){let t=new T.Mesh(new T.TorusGeometry(r,.11,6,90),new T.MeshStandardMaterial({color:W,roughness:.45,envMapIntensity:.7}));t.position.z=s;t.castShadow=true;g.add(t)}
 let spokes=[];for(let i=0;i<30;i++){let a=i*PI/15;for(let s of [-1.1,1.1])spokes.push([.09,R,.09,-Math.sin(a)*R/2,Math.cos(a)*R/2,s*.9,W,0,0,a]);spokes.push([.09,.09,2.2,-Math.sin(a)*R,Math.cos(a)*R,0,W]);for(let s of [-1.1,1.1])spokes.push([.07,2.4,.07,-Math.sin(a+.05)*(R-.75),Math.cos(a+.05)*(R-.75),s,W,0,0,a+.9])}
 let sp=new T.Mesh(merged(spokes),painted({roughness:.45})),axle=new T.Mesh(merged([['c',1.1,1.1,3.4,0,0,0,0xdfe4e6,PI/2]]),sp.material);sp.castShadow=axle.castShadow=true;g.add(sp,axle)
 sp.userData.solid=false // solid as they turn, below. The rims and the axle look the same however far they have turned, so they are solid as they stand
 let pod=merged([[1.75,.75,1.5,0,-1.95,0,0xf6f7f6],[1.7,1.05,1.45,0,-1.05,0,0x18242b],[1.8,.22,1.55,0,-.42,0,0xf6f7f6],[.12,.45,1.6,0,-.15,0,0x9aa3a7]]),podMat=painted({roughness:.25,envMapIntensity:.9}),pods=new T.InstancedMesh(pod,podMat,30);pods.castShadow=true;pods.userData.solid=false;g.add(pods)
 let angle=0,last=0,set=()=>{for(let i=0;i<30;i++){let a=i*PI/15+angle;dummy.position.set(-Math.sin(a)*(R+.1),Math.cos(a)*(R+.1),0);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();pods.setMatrixAt(i,dummy.matrix)}pods.instanceMatrix.needsUpdate=true}
 set();pods.frustumCulled=false
 // The cabins and the spokes move, so on foot they are solid where they are now, and a cabin carries whoever stands on it.
 // moving(pos,o): the triangles in pos, turned by o.a in the wheel's plane and set down at o.x,o.y,o.z, worked out again only when the wheel has turned
 let moving=(pos,o)=>{let tris=Array.from({length:pos.length/9},()=>[new Float32Array(9),0]),at=NaN,n=new V(),e=new V()
  o.solids=()=>{if(at===angle)return tris;at=angle;o.put();let ca=cos(o.a),sa=Math.sin(o.a),ct=cos(turn),st=sin(turn)
   tris.forEach((t,i)=>{let q=t[0];for(let j=0,k=i*9;j<9;j+=3){let u=pos[k+j]*ca-pos[k+j+1]*sa,w=pos[k+j+2];q[j]=o.x+u*ct+w*st;q[j+1]=o.y+pos[k+j]*sa+pos[k+j+1]*ca;q[j+2]=o.z-u*st+w*ct}
    t[1]=Math.abs(n.set(q[3]-q[0],q[4]-q[1],q[5]-q[2]).cross(e.set(q[6]-q[0],q[7]-q[1],q[8]-q[2])).normalize().y)});return tris}
  o.put();onfoot.movers.push(o);return o}
 let cab=pod.attributes.position.array,cabins=Array.from({length:30},(_,i)=>moving(cab,{a:0,r:1.5,put(){let a=i*PI/15+angle,u=-Math.sin(a)*(R+.1);this.x=x+u*cos(turn);this.y=hub+Math.cos(a)*(R+.1);this.z=z-u*sin(turn)}}))
 let bars=sp.geometry.attributes.position.array,each9=bars.length/30,arms=Array.from({length:30},(_,i)=>{
  let o=moving(bars.slice(i*each9,i*each9+each9),{a:0,r:0,put(){this.a=angle;this.x=x;this.z=z;this.y=hub}}),solids=o.solids
  // o.x and o.z are the hub while the triangles are placed, and the middle of the spoke when looking for what is near
  let wide=()=>{let u=Math.sin(i*PI/15+angle)*R/2;o.x=x-u*cos(turn);o.z=z+u*sin(turn);o.r=Math.abs(u)*Math.max(Math.abs(cos(turn)),Math.abs(sin(turn)))+1.6}
  o.solids=()=>{let t=solids();wide();return t};o.wide=wide;wide();return o})
 let ride9=fn=>{let {hero}=onfoot,on=walk&&hero.mode==='foot'&&hero.grounded&&cabins.find(c=>Math.abs(hero.y-c.y+.31)<.12&&hypot(person.x-c.x,person.z-c.z)<1.25),was=on&&[on.x,on.z];fn();for(let c of cabins){c.put();c.r=on&&c!==on?-9:1.5} // the cabin above would sweep a rider off, and so would the spokes
  for(let o of arms)on?o.r=-9:o.wide()
  if(on)onfoot.carry(on.x-was[0],on.z-was[1])}
 let turning=g.children.filter(o=>o!==pods);pods.onBeforeRender=()=>{let t=townUniform.clockT.value;if(t!==last){angle+=clamp(t-last,0,.1)*(paused?0:.035);last=t;for(let o of turning)o.rotation.z=angle;ride9(set)}}
 g.traverse(o=>o.userData.still=true);S.add(g)
 let P=(a,b)=>[x+a*cos(turn)+b*sin(turn),z-a*sin(turn)+b*cos(turn)]
 for(let s of [-1,1])for(let k of [-1,1]){let [a,b]=P(k*8.6,s*3.6),[c,d]=P(0,s*1.9);rod(a,y,b,c,hub,d,.55,W);solid(a,b,a,b,.5,false)}
 for(let s of [-1,1]){let [a,b]=P(-8.6,s*3.6),[c,d]=P(8.6,s*3.6);rod(a,y+.4,b,c,y+.4,d,.4,W)}
 block(bin('trim',x,z),x,z,y-.2,1.25,9,5,sin(turn),cos(turn),C3(0xd8dad6),13)
 let q=[P(-9.5,-4.6),P(9.5,-4.6),P(9.5,4.6),P(-9.5,4.6),P(-9.5,-4.6)];for(let i=1;i<5;i++){let [a,b]=q[i-1],[c,d]=q[i],l=hypot(c-a,d-b);panel(bin('rail',x,z),(a+c)/2,(b+d)/2,y,y+1.1,l,(d-b)/l,-(c-a)/l,C3(0xdfe3e2),NOWIN,[17,0,0,0],1.1);solid(a,b,c,d,.08,false)}}

// ---------------------------------------------------------------- small things that are on the map
{ // the giant letters: thin cut-outs stacked into solid ones
 let at={C:[3228,-1118],A:[3230,-1115.6],P:[3231,-1113.2],E:[3232,-1110.8],T:[3232.4,-1108.4],O:[3232.3,-1106],W:[3231.8,-1103.6],N:[3231,-1101.2]},shades=['#d8402f','#f0b429','#2a8fbd','#4a9a57','#e8742c','#7a4b9a','#d8402f','#2a8fbd']
 Object.entries(at).forEach(([s,[x,z]],i)=>{let m=new T.MeshStandardMaterial({alphaTest:.5,side:T.DoubleSide,roughness:.5,envMapIntensity:.5,map:picture(256,256,(g)=>{g.fillStyle=shades[i];g.font='900 330px Arial';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(s,128,247,236)})})
  for(let k=0;k<9;k++){let o=new T.Mesh(new T.PlaneGeometry(2.2,2.4),m);o.position.set(x+.05*k,top(x,z)+1.2,z);o.rotation.y=-PI/2;still(o,k%4===0)}solid(x+.2,z-1,x+.2,z+1,.25,false)})}
{ // yellow frame that holds Table Mountain
 let [x,z]=[3328,-1099],y=top(x,z),c=C3(0xf5c518),s=bin('trim',x,z);block(s,x,z,y,.9,4.6,.7,0,1,c,13);block(s,x,z,y+3.7,.5,4.6,.5,0,1,c,13);for(let k of [-1,1])block(s,x+k*2.05,z,y,4.2,.5,.5,0,1,c,13);solid(x-2.3,z,x+2.3,z,.35,false)}
{ // Time Ball Tower on Portswood Ridge, 1894
 let [x,z]=[3206,-1187],y=top(x,z)-.3,s=bin('shell',x,z);block(s,x,z,y,9.6,3.8,3.8,.5,.866,C3(0xe9e3d4),8,.3);block(s,x,z,y+9.6,.4,4.4,4.4,.5,.866,C3(0xf4f0e6),13);rod(x,y+10,z,x,y+16,z,.16,0xe6e2d8);let o=new T.Mesh(new T.SphereGeometry(.75,18,12),new T.MeshStandardMaterial({color:0x22282b,roughness:.4}));o.position.set(x,y+13.6,z);still(o)
 let corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+1.9*(a*.866+b*.5),z+1.9*(b*.866-a*.5)])
 for(let i=0;i<4;i++)solid(...corners[i],...corners[(i+1)%4])}

// ---------------------------------------------------------------- the working port, seen across the water
{
 let paint=[0xd9d6cc,0xb9bcbc,0xc9beab,0x9fb0b8,0xd4d2ca]
 for(let [h,p] of H.blocks){let sign=area2(p)>0?1:-1,k=hash(...p[0]),c=C3(paint[Math.floor(k*5)]).multiplyScalar(.85),[mx,mz]=p[0],s=bin('shell',mx,mz),y=PORT_Y
  if(p.some(([x,z])=>inside(x,z,perimeter)))each([...p,p[0]],(_,__,l,r,x,z,u,v)=>solid(x,z,u,v))
  each([...p,p[0]],(x,z,l,r)=>{let nx=cos(r)*-sign,nz=-sin(r)*-sign;if(inside(x+nx*.1,z+nz*.1,p)){nx=-nx;nz=-nz}panel(s,x,z,y-1,y+h,l,nx,nz,c,[4,.4,1.2,2.2],[h>9?1:12,k,0,0],h>9?3.4:h+1,0,l,y)})
  let tri=T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]);for(let t of tri){let q=t.map(j=>p[j]);if((q[1][1]-q[0][1])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][1]-q[0][1])<0)q.reverse();quad(s,q.map(([a,b])=>[a,y+h,b]),[0,1,0],C3(0x9a9c99),q.map(([a,b])=>[a,b]),NOWIN,[12,k,0,0])}}
 let tank=merged([['c',1,1,1,0,.5,0,0xeceeea],['c',1.01,1.01,.02,0,.97,0,0x9ba3a3]]);scatter(tank,painted(),H.tanks.map(([x,z,r])=>[x,PORT_Y,z,0,r,clamp(r*.9,6,15),r]),9)
 // ---- the container terminal, the quays of Duncan Dock and the ships. Berths and yards follow aerial pictures; which boxes stand where is made up
 const cross=(o,line)=>{let best=1e9;for(let i=1;i<line.length;i++){let [a,b]=line[i-1],[u,v]=line[i],dx=u-a,dz=v-b,t=clamp(((o[0]-a)*dx+(o[1]-b)*dz)/(dx*dx+dz*dz||1),0,1);best=Math.min(best,hypot(o[0]-a-t*dx,o[1]-b-t*dz))}return best}
 const ways=CITY.areas.filter(a=>a.name==='port'||a.name==='waterfront').flatMap(a=>[...a.R.map(r=>[r[1],r[2]]),...a.P.map(r=>[r[1],r[2]])]).filter(([,p])=>p.some(q=>q[0]>3640))
 const onLane=(x,z,r)=>ways.some(([w,p])=>p.some(q=>hypot(q[0]-x,q[1]-z)<700)&&cross([x,z],p)<w/2+r)
 const built_=(x,z)=>H.homes.some(p=>hypot(p[0][0]-x,p[0][1]-z)<260&&inside(x,z,p))
 const dryAt=(x,z,r)=>{for(let i=0;i<8;i++)if(inSea(x+r*cos(i*PI/4),z+r*sin(i*PI/4)))return false;return true}
 const steel=picture(256,128,(g,w,h)=>{g.fillStyle='#d8d8d8';g.fillRect(0,0,w,h);for(let i=0;i<32;i++){g.fillStyle='rgba(0,0,0,.24)';g.fillRect(i*8,6,2.4,h-12);g.fillStyle='rgba(255,255,255,.45)';g.fillRect(i*8+4,6,2,h-12)}
  g.fillStyle='rgba(20,18,16,.42)';g.fillRect(0,0,w,3);g.fillRect(0,h-5,w,5);g.fillRect(0,0,3,h);g.fillRect(w-3,0,3,h);for(let i=0;i<70;i++){g.fillStyle=`rgba(${95+rand()*40},${50+rand()*25},25,.22)`;g.fillRect(rand()*w,rand()*h,1+rand()*3,3+rand()*16)}})
 const boxMat=new T.MeshStandardMaterial({map:steel,roughness:.62,metalness:.15,envMapIntensity:.5}),boxGeo=new T.BoxGeometry()
 const hue=[0xb4412f,0xb4412f,0x2d5f8b,0xe4e1d8,0x3f7a56,0xd2772c,0x7d332b,0x5a6a73,0xd9ab38,0x23486e],reefer=[0xf1f0ea,0xf1f0ea,0xe6e8e6,0xf4f3ef,0xcfd6d8]
 let boxes=[]
 // one stack of boxes, 12.2 m along r; what the car runs into is a bar down its middle
 const stack=(x,z,r,n,colours)=>{let y=top(x,z);for(let i=0;i<n;i++)boxes.push([x,y+1.3+i*2.6,z,r,2.44,2.59,12.19,colours[Math.floor(hash(x+i*3,z)*colours.length)]]);let a=4.9*sin(r),b=4.9*cos(r);solid(x-a,z-b,x+a,z+b,1.24,false)}
 // a yard: middle, heading, boxes along and across, gaps between them, and how high it may go
 const yard=(x,z,r,along,wide,tiers,colours,{gapA=.7,gapB=.25,fill=.85,every=0}={})=>{let dx=sin(r),dz=cos(r)
  for(let i=0;i<along;i++)for(let j=0;j<wide;j++){let a=(i-(along-1)/2)*(12.19+gapA),b=(j-(wide-1)/2)*(2.44+gapB)+(every?Math.floor(j/every)*7:0),X=x+a*dx+b*dz,Z=z+a*dz-b*dx
   if(hash(X,Z)>fill||built_(X,Z)||onLane(X,Z,2.4)||onLane(X+5*dx,Z+5*dz,2.4)||onLane(X-5*dx,Z-5*dz,2.4)||!dryAt(X,Z,17))continue
   stack(X,Z,r,1+Math.floor(hash(Z,X)*tiers),colours)}}
 // ship-to-shore cranes on the container quay
 let q0=[5512,-1030],q1=[6440,-75],l=hypot(q1[0]-q0[0],q1[1]-q0[1]),dx=(q1[0]-q0[0])/l,dz=(q1[1]-q0[1])/l,nx=dz,nz=-dx,turn=Math.atan2(-nx,-nz),B2=0x2f6da8,legs=[],line=Math.atan2(dx,dz)
 // Seen from the crane: x along the quay, z from the water to the land. Legs, the frame between them, the boom, and the
 // mast over it with the two stays that hold the boom up. The stays end on a cross beam.
 for(let a of [-8,8])for(let b of [0,24])legs.push([1.3,45,1.3,a,22.5,b,B2],[1.9,1.65,5.2,a,.725,b,0x39454c]);for(let b of [0,24])legs.push([17,1.4,1.4,0,44.3,b,B2],[17,1.2,1.2,0,12,b,B2])
 for(let a of [-8,8])legs.push([1.1,1.3,24,a,44.3,12,B2],[1,1.1,24,a,12,12,B2]);for(let a of [-3,3])legs.push([1,1.9,104,a,42,-8,B2],[1.2,25,1.2,a,57,0,B2])
 for(let b of [43.4,-51])legs.push([5,1.9,1.2,0,42,b,B2]);legs.push([7,1.2,1.2,0,69,0,B2],[.34,.34,50.1,0,55.98,22,0xb9c3c8,.547],[.34,.34,56.7,0,55.98,-25.8,0xb9c3c8,-.477],[7,5,12,0,45.5,24,0xe9ebe8],[7,.3,2.6,0,45.1,31.2,B2])
 // the trolley with the driver's cabin, which runs along under the boom, and the frame that lifts the boxes
 const TROLLEY=[[5.4,.9,4.4,0,40.55,0,0x5a6468],[2.2,2.4,2.4,-2.4,38.9,3.4,0xe9ebe8],[2.26,1.1,1.6,-2.4,38.8,3.9,0x22303a]],FRAME=[[12.2,.4,.5,0,-.2,.95,0xd9ab38],[12.2,.4,.5,0,-.2,-.95,0xd9ab38],[4,.44,2.4,0,-.22,0,0xd9ab38],[.5,.4,2.44,-5.85,-.2,0,0xd9ab38],[.5,.4,2.44,5.85,-.2,0,0xd9ab38]]
 let at=(t,d)=>[q0[0]+dx*t+nx*d,q0[1]+dz*t+nz*d],cranes=[],BUSY=3,aim=turn+PI
 for(let i=0;i<8;i++){let t=l*(.1+.115*i),[x,z]=at(t,6);cranes.push([x,top(x,z),z,aim,1]);for(let a of [-8,8])for(let b of [6,30]){let [u,v]=at(t+a,b);solid(u-1.6*nx,v-1.6*nz,u+1.6*nx,v+1.6*nz,1,false)}}
 scatter(merged(legs),painted(),cranes,99)
 {let idle=[...TROLLEY.map(q=>[...q.slice(0,5),q[5]-22,q[6]]),...FRAME.map(q=>[...q.slice(0,4),q[4]+37,q[5]-22,q[6]])];for(let a of [-1.6,1.6])for(let b of [-.8,.8])idle.push([.07,3.4,.07,a,38.6,b-22,0x202326]);scatter(merged(idle),painted(),cranes.filter((_,i)=>i!==BUSY),9)}
 // One crane is at work, and it is a way up that has to be worked out:
 //  1 from the back of the trailer on to the box, while it stands still, and up with it
 //  2 as it swings out to the ship, a leap to the ladder on the outer leg, which ends well above the ground
 //  3 along the boom to the land side, over the machine house, and up the thin stay to the top of the mast at 70 m
 // Whoever gets there finds a rope at the land end of the boom.
 {let [X,Y,Z]=cranes[BUSY],c=cos(aim),s=sin(aim),P=(a,b)=>[X+a*c+b*s,Z-a*s+b*c],BED=1.1,LOW=BED+.05+2.59+.4
  let trailer=merged([[14.4,.3,2.44,1,BED-.15,12,0x3a3f43],[2.3,2.5,2.4,-8,1.9,12,0xe9ebe8],[.5,.9,2.1,-9.1,2.3,12,0x22303a],...[-8.3,3.4,4.8,6.2].map(a=>['c',.5,.5,2.4,a,.5,12,0x1c1d1f,PI/2])])
  scatter(trailer,painted(),[[X,Y,Z,aim,1]],9);{let [a,b]=P(-8,12),[u,v]=P(7,12);solid(a,b,u,v,1.25,false)}
  let rung=[];for(let a of [-.24,.24])rung.push([.05,11.4,.05,-7.5+a,39.3,-.8,0xe3b22c]);for(let y=33.8;y<44.9;y+=.32)rung.push([.48,.035,.035,-7.5,y,-.8,0xe3b22c]);for(let y of [34,38,42,44.6])rung.push([.5,.05,.16,-7.5,y,-.72,0xe3b22c]);rung.push([.12,1.6,.12,3,70.4,0,0x5a6468],[.4,.4,.4,3,71.3,0,0xc2342a],[.1,1.9,.1,0,43.85,43.95,0xd9ab38],[.1,.1,.34,0,44.8,44.07,0xd9ab38])
  scatter(merged(rung),painted(),[[X,Y,Z,aim,1]],9)
  let ladder=holdSet();holdSets.add(ladder)
  let hold=(a,b,na,nb,y0,y1,more,set=ladder)=>{let [x,z]=P(a,b),d=[na*c+nb*s,-na*s+nb*c];addHold({pipe:true,x,z,nx:d[0],nz:d[1],y0:Y+y0,y1:Y+y1,off:.15,...more},set)}
  hold(-7.5,-.65,0,-1,33.6,45.1,{free:true,drawn:true})
  // what moves: seconds, where the trolley ends up, and how high the frame is then
  let steps=[[11,12,LOW],[22,12,35],[2,12,35],[27,-36,35],[5,-36,29.6],[6,-36,29.6],[5,-36,35],[27,12,35],[2,12,35],[22,12,LOW]],round=steps.reduce((n,q)=>n+q[0],0)
  let spot=t=>{t=(t%round+round)%round;let was=steps[steps.length-1];for(let q of steps){if(t<q[0]){let k=t/q[0];k=k*k*(3-2*k);return [was[1]+(q[1]-was[1])*k,was[2]+(q[2]-was[2])*k]}t-=q[0];was=q}}
  let g=new T.Group(),m=painted(),box=new T.Mesh(boxGeo,boxMat.clone()),car=new T.Mesh(merged(TROLLEY),m),load=new T.Mesh(merged(FRAME),m),ropes=new T.Mesh(merged([-1.6,1.6].flatMap(a=>[-.8,.8].map(b=>[.07,1,.07,a,.5,b,0x202326]))),m)
  box.material.color.set(0x2d5f8b);box.scale.set(2.44,2.59,12.19);box.rotation.y=PI/2;box.position.y=-.4-1.295;load.add(box)
  g.position.set(X,Y,Z);g.rotation.y=aim;g.add(car,load,ropes);g.traverse(o=>{o.userData.still=true;o.userData.solid=false;o.castShadow=o.receiveShadow=true});S.add(g)
  // on foot the two are solid where they are now
  let moving=(geos,r,where)=>{let V=T.Vector3,base=[];for(let [geo,mat] of geos){let q=geo.index?geo.toNonIndexed():geo,a=q.attributes.position;for(let i=0;i<a.count;i+=3){let t=[0,1,2].map(j=>{let v=new V().fromBufferAttribute(a,i+j);if(mat)v.applyMatrix4(mat);return [v.x*c+v.z*s,v.y,v.z*c-v.x*s]}),n=new V(t[1][0]-t[0][0],t[1][1]-t[0][1],t[1][2]-t[0][2]).cross(new V(t[2][0]-t[0][0],t[2][1]-t[0][1],t[2][2]-t[0][2])).normalize();base.push([t.flat(),Math.abs(n.y)])}}
   let tris=base.map(([,u])=>[new Float32Array(9),u]),old='',o={x:X,z:Z,r,solids(){let [z,y]=where(),[ox,oz]=P(0,z),key=z+' '+y;if(key!==old){old=key;base.forEach(([v],i)=>{let q=tris[i][0];for(let j=0;j<9;j+=3){q[j]=v[j]+ox;q[j+1]=v[j+1]+Y+y;q[j+2]=v[j+2]+oz}})}return tris}};onfoot.movers.push(o);return o}
  let now=spot(0);box.updateMatrix()
  let body=moving([[load.geometry],[boxGeo,box.matrix]],6.6,()=>now),cabin=moving([[car.geometry]],4,()=>[now[0],0])
  let put=()=>{let [z,y]=now;[body.x,body.z]=[cabin.x,cabin.z]=P(0,z);car.position.z=ropes.position.z=load.position.z=z;load.position.y=y;ropes.position.y=y;ropes.scale.y=40.2-y}
  let inside_=(x,z,a,b)=>{let u=(x-X)*c-(z-Z)*s,v=(x-X)*s+(z-Z)*c;return Math.abs(u)<a&&Math.abs(v-b)<1.5}
  let time=0,over=(x,z)=>Math.abs((x-X)*c-(z-Z)*s)<130&&(x-X)*s+(z-Z)*c<30&&(x-X)*s+(z-Z)*c>-80
  let work=dt=>{let {hero}=onfoot,was=now;time+=dt
   let on=walk&&hero.mode==='foot'&&hero.grounded&&Math.abs(hero.y-Y-was[1])<.3&&inside_(person.x,person.z,6.4,was[0])
   now=spot(time);put()
   if(on)onfoot.carry((now[0]-was[0])*s,(now[0]-was[0])*c)
   // in the water beside the ship: back to where there is something to stand on
   if(walk&&hero.grounded&&hero.y<Y+1&&over(person.x,person.z)&&inSea(person.x,person.z))onfoot.backToRest(onfoot.rested||[...P(4,16),0].reduce((q,v,i)=>(q[[0,2,1][i]]=i===2?Y:v,q),[]))}
  // up on the boom the edge of the quay below is no border
  put();CITY.crane={work,get at(){return now},P,Y,above:(x,z)=>walk&&onfoot.hero.y>Y+14&&over(x,z)}
  // the trolley keeps the time: it is asked for in every frame, also when it is behind the player
  let last=0;car.frustumCulled=false
  car.onBeforeRender=()=>{let t=townUniform.clockT.value;if(t===last)return;let dt=paused?0:clamp(t-last,0,.1);last=t;work(dt)}
  let rests=CITY.rests??=[],rest=(a,b,y,then)=>{let [x,z]=P(a,b);rests.push([x,Y+y,z,then])}
  rest(-6,0,45);rest(0,24,48);rest(0,0,69.6,()=>{let ways=holdSet();holdSets.add(ways);hold(0,44.2,0,1,4.9,44.8,{off:0,free:true,rope:true,col:C3(0xc96a2b)},ways)})}
 // the stacks behind them, in rows along the quay, with the lanes that are on the map left open
 for(let row=0;row<6;row++)for(let t=52;t<l-44;t+=12.9)for(let j=0;j<6;j++){
  let [x,z]=at(t,58+row*31+j*2.72);if(hash(Math.floor(t/77),row)<.12||hash(x,z)<.1||built_(x,z)||onLane(x,z,2.6)||onLane(x+5*dx,z+5*dz,2.6)||onLane(x-5*dx,z-5*dz,2.6)||!dryAt(x,z,24)||H.armour.some(p=>inside(x,z,p)))continue
  stack(x,z,line,1+Math.floor(hash(z,x)*3.6*(.6+.6*hash(row,Math.floor(t/60)))),hash(row,Math.floor(t/90))<.22?reefer:hue)}
 // yard gantries straddling the rows
 {let g=[],Y=0xe3b22c;for(let a of [-3.6,3.6])for(let b of [-11.5,11.5])g.push([.8,18,.8,b,9,a,Y],[1.5,1.5,2.4,b,.75,a,0x24282b]);for(let a of [-3.6,3.6])g.push([24,1.5,1,0,18.4,a,Y]);for(let b of [-11.5,11.5])g.push([.9,.9,8,b,2.2,0,Y],[.9,.9,8,b,18.4,0,Y]);g.push([3.4,1.4,6.4,2,19.6,0,0x5a6468],[2,2.2,2.2,5,16.4,0,0xe9ebe8],[2.5,.4,6.1,2,12.6,0,0x9a2f24],[.08,6,.08,1.2,15.6,1,0x202326],[.08,6,.08,2.8,15.6,-1,0x202326])
  let spots=[];for(let row=0;row<5;row++)for(let k=0;k<3;k++){let t=l*(.14+.27*k)+hash(row,k)*170,[x,z]=at(t,58+row*31+6.8);if(!dryAt(x,z,24))continue;spots.push([x,top(x,z),z,line+PI,1]);for(let b of [-11.5,11.5]){let [u,v]=at(t,58+row*31+6.8+b);solid(u-4*dx,v-4*dz,u+4*dx,v+4*dz,.8,false)}}
  scatter(merged(g),painted(),spots,9)}
 // Duncan Dock: quays along the city side. s runs along them from the Cruise Terminal, d is the distance from the water
 const D0=[3790,-658],D1=[4700,82],DL=hypot(D1[0]-D0[0],D1[1]-D0[1]),ex=(D1[0]-D0[0])/DL,ez=(D1[1]-D0[1])/DL,face_=Math.atan2(ex,ez),quayAt=(s,d)=>[D0[0]+ex*s-ez*d,D0[1]+ez*s+ex*d]
 {let y=(s,d,...m)=>{let [x,z]=quayAt(s,d);yard(x,z,...m)}
  y(196,86,face_,5,9,4,hue);y(262,88,face_,4,9,4,hue);y(270,40,face_,3,5,3,hue);y(330,40,face_,2,5,2,[...reefer,...hue])
  for(let i=0;i<7;i++)y(330+i*27,92,face_+PI/2,3,5,2,reefer,{gapB:1.1,gapA:.9})
  for(let i=0;i<8;i++)y(566+i*44,70+9*(i%2),face_,2,4,2,hue,{fill:.55})}
 // between the end of Ben Schoeman Dock and Duncan Road: long rows that run away from the container quay
 {let r=Math.atan2(-.7,.714);for(let row=0;row<7;row++)for(let t=34;t<560;t+=27.4){let d=62+row*25,x=6470-.7*t+.714*d,z=-56+.714*t+.7*d;if(hash(row,Math.floor(t/110))>.2)yard(x,z,r,2,5,3,hash(row,7)<.4?reefer:hue)}}
 scatter(boxGeo,boxMat,boxes,4)
 // mobile harbour cranes on the quay of Duncan Dock
 {let R=0xc8402c,g=[[9,1.6,9,0,1.3,0,0x3a3f43],['c',1.6,1.3,13,0,8.4,0,R],[4.4,3.4,7,0,13.6,-1.6,R],[2,2.4,2,1.6,17,1.4,0xe9ebe8],[1.1,1.3,38,0,28,13.4,R,-.86],[.8,11,.8,0,20,-1.6,R],[.14,.14,32,0,34.4,11,0x2a2d30,-.72],[.1,22,.1,0,31,25.6,0x2a2d30],[1,1.6,.6,0,19.5,25.6,0xd9a627]]
  for(let x of [-4,4])for(let z of [-4,4])g.push([1.4,1.4,2.6,x,.7,z,0x202427])
  let list=[[300,17,2.4],[430,16,1.9],[640,17,2.7],[905,17,2.2]].map(([s,d,r])=>{let [x,z]=quayAt(s,d);solid(x-3,z-3,x+3,z+3,3.4,false);return [x,top(x,z),z,r,1]});scatter(merged(g),painted(),list,20)}
 // high mast lights
 {let list=[],mast=merged([['c',.34,.16,30,0,15,0,0xaeb4b6],['c',1.3,1.3,.5,0,30,0,0x6b7376],['c',.6,.6,1.1,0,.55,0,0xd9b23a]]);for(let t=90;t<l;t+=190)for(let d of [50,144])list.push(at(t,d));for(let s of [150,390,520,700,860])list.push(quayAt(s,58))
  scatter(mast,painted(),list.filter(([x,z])=>dryAt(x,z,12)&&!onLane(x,z,1)).map(([x,z])=>{solid(x,z,x,z,.6,false);return [x,top(x,z),z,0,1]}),9)}

 // ---- ships: x, z, heading, length, colour of the hull, what they carry
 let cargo=[]
 const ship=(x,z,r,L,c,kind,{beam=.15,band=0x7a2c24}={})=>{let y=LEVEL+L*.034,W=L*beam,P=(a,b)=>[x+a*sin(r)+b*cos(r),z+a*cos(r)-b*sin(r)],u=sin(r),v=cos(r),deckY=y+L*.055,house=(a,h0,h,w,d,col,type=1)=>{let [X,Z]=P(a,0);block(bin('shell',X,Z),X,Z,deckY+h0,h,w,d,u,v,C3(col),type,.4)}
  scatter(hull(beam,.105,.012,.9,0xffffff,band),boatMat,[[x,y,z,r,L,L,L,c]],99)
  const rows=(a,h0,h,w,d,col)=>{let [X,Z]=P(a,0),s=bin('shell',X,Z),n=Math.max(1,Math.round(h/2.9)),fh=h/n;for(let [nx,nz,w1,o] of [[u,v,w,d/2],[-u,-v,w,d/2],[v,-u,d,w/2],[-v,u,d,w/2]])panel(s,X+nx*o,Z+nz*o,deckY+h0,deckY+h0+h,w1,nx,nz,C3(col),[2.6,.62,1,2.1],[3,.4,1,0],fh);block(s,X,Z,deckY+h0+h,.3,w+.3,d+.3,u,v,C3(col),13)}
  if(kind==='liner'){ // white decks stepping back, orange boats along the side, one big funnel
   for(let i=0;i<5;i++)rows(-L*.02-i*L*.004,i*3.4-.4,3.4,W*(.9-.025*i),L*(.72-.035*i),0xf3f2ee)
   rows(L*.24,16.6,6,W*.92,L*.05,0xf3f2ee);rows(-L*.06,16.6,4,W*.5,L*.3,0xf3f2ee);house(-L*.16,20,12,W*.3,L*.05,0xb83a25,13);house(-L*.16,32,2.4,W*.32,L*.052,0x1c1d20,13);house(L*.06,20.6,2.4,W*.3,L*.09,0x9ed0dc,13)
   for(let s of [-1,1])for(let i=0;i<12;i++){let [X,Z]=P(-L*.24+i*L*.042,s*W*.485);block(bin('trim',X,Z),X,Z,deckY+3.1,2.3,2.6,L*.03,u,v,C3(0xe07a2c),13)}
  }else{
   rows(-L*.37,-.5,L*(kind==='box'?.12:.085),W*.88,L*.07,0xf2f1ec);house(-L*.37,L*(kind==='box'?.12:.085)-.5,2.4,W*1.02,L*.03,0xf2f1ec);house(-L*.435,-.5,L*.115,W*.24,L*.035,c,13)
   if(kind==='box')for(let a=-L*.3;a<L*.37;a+=13.2)for(let b=-W*.42;b<=W*.42;b+=2.56){let [X,Z]=P(a,b),n=2+Math.floor(hash(Math.floor(a/27),x)*3+hash(X,Z)*1.6);for(let i=0;i<n;i++)cargo.push([X,deckY+1.1+i*2.6,Z,r,2.44,2.59,12.2,hue[Math.floor(hash(X+i,Z)*hue.length)]])}
   if(kind==='bulk'){for(let i=0;i<5;i++)house(-L*.24+i*L*.135,-.2,1.9,W*.56,L*.09,0x8c4434,13);for(let i=0;i<4;i++){let [X,Z]=P(-L*.172+i*L*.135,0),[X1,Z1]=P(-L*.172+i*L*.135+L*.06,W*.1);rod(X,deckY,Z,X,deckY+L*.09,Z,1.5,0xe6dfcf);rod(X,deckY+L*.05,Z,X1,deckY+L*.115,Z1,.7,0xe6dfcf)}}
   if(kind==='tanker'){let c1=0xa6583f;house(L*.04,.4,.5,2.4,L*.66,c1,13);for(let b of [-1.6,-.6,.6,1.6]){let [X,Z]=P(-L*.29,b),[X1,Z1]=P(L*.38,b);rod(X,deckY+1.5,Z,X1,deckY+1.5,Z1,.35,0xb9775c)}house(L*.03,-.2,1.6,W*.84,1.2,c1,13);for(let s of [-1,1]){let [X,Z]=P(L*.02,s*2.5),[X1,Z1]=P(L*.07,s*2.5);rod(X,deckY,Z,X,deckY+9,Z,.8,0xe6dfcf);rod(X,deckY+8,Z,X1,deckY+13,Z1,.5,0xe6dfcf)}}
   if(kind==='work'){let [X,Z]=P(L*.05,0),[X1,Z1]=P(-L*.2,0);rod(X,deckY,Z,X,deckY+L*.26,Z,.7,0xe6dfcf);rod(X,deckY+L*.08,Z,X1,deckY+L*.2,Z1,.45,0xd9a627);rows(L*.2,-.4,L*.1,W*.72,L*.14,0xf2f1ec)}}
  let [bx,bz]=P(L*.44,0),[cx,cz]=P(-L*.4,0);rod(bx,deckY,bz,bx,deckY+L*.07,bz,.35,0xe6dfcf);return [cx,cz]}
 // alongside: the point of the quay face nearest to x, z, then half the beam and the fenders away from it
 const moor=(x,z,L,c,kind,o={},flip=0)=>{let best=1e9,p=null;for(let [k,ln] of H.quays)if(k===0)for(let i=1;i<ln.length;i++){let [a,b]=ln[i-1],[u,v]=ln[i],q=hypot(u-a,v-b);if(q<25)continue;let t=clamp(((x-a)*(u-a)+(z-b)*(v-b))/q/q,0,1),X=a+t*(u-a),Z=b+t*(v-b),d=hypot(x-X,z-Z);if(d<best){best=d;p=[X,Z,(u-a)/q,(v-b)/q]}}
  if(!p)return;let [X,Z,tx,tz]=p,e=inSea(X-tz*3,Z+tx*3)?1:-1,off=L*(o.beam||.15)/2+2.4;ship(X-tz*e*off,Z+tx*e*off,Math.atan2(tx,tz)+(flip?PI:0),L,c,kind,o)}
 moor(4118,-372,300,0x1b2230,'liner',{beam:.115},1);moor(4408,-125,168,0xa5402c,'bulk',{},1)
 moor(5712,-820,240,0x24384f,'box',{},1);moor(5930,-600,215,0x8f2f28,'box',{},1);moor(6190,-330,232,0x1f4f6b,'box',{},1)
 moor(5135,20,64,0x7f8b90,'work');moor(5058,-45,72,0xd8d6cc,'work',{},1);moor(6100,150,58,0x2c5f86,'work');moor(6330,-40,86,0xb23f2e,'work');moor(6040,60,46,0x3d6b52,'work',{},1)
 ship(5172,-62,Math.atan2(.752,.659)+PI,262,0xc0503a,'tanker',{beam:.165});ship(5440,-142,Math.atan2(.76,.65),150,0xa8402f,'tanker')
 scatter(boxGeo,boxMat,cargo,20)

 // ---- Sturrock Dry Dock, 1945: 360 m long, stepped walls, a gate across the mouth and one halfway
 {let p=H.sturrock,y1=0,floor=-13.4,L=hypot(270,242),ux=270/L,uz=242/L,P=(a,b)=>[5491+ux*a-uz*b,175+uz*a+ux*b],s={p:[],n:[],u:[],c:[]},tone=[[1,.86,.7],[1,.86,.7],[1,.86,.7],[1,.86,.7]],W=22
  let ring=k=>{let w=W-k*5.2,e=L-k*9;return [P(0,-w),P(e-14,-w),P(e,-w*.45),P(e,w*.45),P(e-14,w),P(0,w)]},steps=5
  for(let j=0;j<steps;j++){let A=ring(j/steps),B=ring((j+1)/steps),ya=y1+(floor-y1)*j/steps+(j?0:.1),yb=y1+(floor-y1)*(j+1)/steps
   for(let i=0;i<5;i++){let [x,z]=A[i],[u,v]=A[i+1],[m,o]=B[i],[q,r]=B[i+1],q1=hypot(u-x,v-z),n=[-(v-z)/q1,0,(u-x)/q1];face(s,[[x,yb,z],[u,yb,v],[u,ya,v],[x,ya,z]],n,[[0,yb/3.2],[q1/6.4,yb/3.2],[q1/6.4,ya/3.2],[0,ya/3.2]],tone);face(s,[[x,yb,z],[u,yb,v],[q,yb,r],[m,yb,o]],[0,1,0],[[0,0],[q1/6.4,0],[q1/6.4,.25],[0,.25]],tone)}}
  let g=new T.BufferGeometry();for(let [k,v,n] of [['position',s.p,3],['normal',s.n,3],['uv',s.u,2],['color',s.c,3]])g.setAttribute(k,list(v,n));still(new T.Mesh(g,wallMatQ))
  let o=horizontal(ring(1),0x7a6a55,floor);o.userData.still=true;o.material.roughness=.8
  for(let [a,c] of [[-1.5,0x6b3d2c],[146,0x7b4a32]]){let [x,z]=P(a,0);block(bin('trim',x,z),x,z,floor,-floor-.15,44,6,ux,uz,C3(c),13);for(let e of [-1,1])panel(bin('rail',x,z),x+ux*e*2.6,z+uz*e*2.6,-.1,1,42,ux*e,uz*e,C3(0x59646a),NOWIN,[17,0,0,0],1.05)}
  let e=[...p];for(let i=1;i<e.length;i++){let [x,z]=e[i-1],[u,v]=e[i],q=hypot(u-x,v-z);if(q>42&&q<46&&hypot((x+u)/2-5491,(z+v)/2-175)<4)continue;panel(bin('rail',x,z),(x+u)/2,(z+v)/2,.02,1.1,q,(v-z)/q,-(u-x)/q,C3(0xb89a3c),NOWIN,[17,0,0,0],1.05)}
  for(let i=0;i<34;i++){let [x,z]=P(16+i*4.2+(i>28?0:0),0);if(i<28)block(bin('trim',x,z),x,z,floor,1.3,3,1.1,ux,uz,C3(0x6a5238),13)}
  // two ships in for repair, resting on their blocks
  for(let [a,L1,c] of [[74,92,0x3f6a58],[268,118,0xc8742f]]){let [x,z]=P(a,0),r=Math.atan2(ux,uz);scatter(hull(.16,.12,.02,.9,0xffffff,0x7a2c24),boatMat,[[x,floor+1.2+L1*.054,z,r,L1,L1,L1,c]],20);let y=floor+1.2+L1*.118,[hx,hz]=P(a-L1*.28,0);block(bin('shell',hx,hz),hx,hz,y,L1*.1,L1*.12,L1*.16,ux,uz,C3(0xf0eee6),1,.3);let [mx,mz]=P(a+L1*.1,0);rod(mx,y,mz,mx,y+L1*.2,mz,.6,0xe6dfcf)}
  // tower cranes on rails along both sides
  for(let [a,b,r] of [[60,-29,1.2],[190,29,4],[300,-29,2]]){let [x,z]=P(a,b),Y=0xd7b23a;for(let i of [-2.6,2.6])for(let j of [-2.6,2.6])rod(x+i,0,z+j,x+i*.35,17,z+j*.35,.42,Y);block(bin('trim',x,z),x,z,17,3,3.6,4.6,ux,uz,C3(0xe6e2d6),13);rod(x-9*sin(r),19.5,z-9*cos(r),x+26*sin(r),27,z+26*cos(r),.7,Y);rod(x,20,z,x,26,z,.5,Y);rod(x+25*sin(r),26.6,z+25*cos(r),x+25*sin(r),9,z+25*cos(r),.08,0x2a2d30);for(let i of [-2.6,2.6])for(let j of [-2.6,2.6])solid(x+i,z+j,x+i,z+j,.3,false)}}
 // harbour lights at the ends of the breakwaters: red to port, green to starboard
 for(let [x,z,c] of [[4498,-2020,0x2d8a4e],[4532,-1183,0xc23b2c]]){let y=top(x,z);let o=new T.Mesh(new T.CylinderGeometry(1,1.4,8,14),new T.MeshStandardMaterial({color:c,roughness:.6}));o.position.set(x,y+4,z);still(o)}}
CITY.sealLanding.build({T,still,face,merged,painted,wallMat:wallMatQ,floorMat:concreteMat,LEVEL,solid,picture})
// The names of these places on the map are in city/places.js, its water is in city/harbour-map.js.
{let near=(x,z)=>{let best=1e9;each(H.dock,(_,__,l,r,X,Z,u,v)=>{let t=clamp(((x-X)*(u-X)+(z-Z)*(v-Z))/(l*l||1),0,1);best=Math.min(best,hypot(X+(u-X)*t-x,Z+(v-Z)*t-z))});return best<.6}
// one may climb down into the dry dock, but not into the harbour at its mouth
for(let line of H.stop)each(line,(x,z,l,r,X,Z,u,v)=>{if(l>.05&&!(near(x,z)&&!inSea(x+cos(r),z-sin(r))&&!inSea(x-cos(r),z+sin(r))))onfoot.edge.push([X,Z,u,v,.21])})} // the quay edge also stops anyone climbing
CITY.inHarbour=(x,z)=>inside(x,z,H.zone)&&inSea(x,z)
finishParts()
{let s=wideSun.shadow;s.needsUpdate=true}
})()
