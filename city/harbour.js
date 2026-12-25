// The harbour: water, quays, jetties, moored boats, bridges and hand-made landmarks of the V&A Waterfront.
// Outlines come from HARBOUR (tools/waterfront.py). Streets and ordinary buildings come with the city tiles.
// Everything here stands at its own height, so nothing passes through onLand().
(()=>{
const H=HARBOUR,LEVEL=water.geometry.attributes.position.getY(0),PORT_X=4480,PORT_Y=3.2
// quay level: the land, and flat ground once the working port begins
const top=(x,z)=>{let k=clamp((x-PORT_X)/160,0,1);return k<1?gnd(x,z)*(1-k)+PORT_Y*k:PORT_Y}
const inSea=(x,z)=>H.sea.some(p=>inside(x,z,p[0])&&!p.slice(1).some(h=>inside(x,z,h)))
const list=(v,n)=>new T.Float32BufferAttribute(v,n)
const still=(o,cast=true)=>{o.userData.still=true;o.castShadow=cast;o.receiveShadow=true;S.add(o);return o}

// ---- facade geometry in 150 m cells, with the game's own wall shader
const parts=new Map()
function bin(kind,x,z){let k=kind+Math.floor(x/150)+','+Math.floor(z/150);if(!parts.has(k))parts.set(k,{kind,p:[],n:[],c:[],a:[],b:[],t:[],i:[]});return parts.get(k)}
function finishParts(){
 for(let {kind,p,n,c,a,b,t,i} of parts.values()){
  let g=new T.BufferGeometry();for(let [k,v,s] of [['position',p,3],['normal',n,3],['color',c,3],['fa',a,4],['fb',b,4],['fc',t,4]])g.setAttribute(k,list(v,s))
  g.setIndex(i);g.computeBoundingSphere()
  cells.meshes.push([still(new T.Mesh(g,kind==='rail'?(cells.railMat??=facadeMaterial(true)):cells.mat),kind!=='rail'),kind])}}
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
function picture(w,h,fn,repeat){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t}

// ---------------------------------------------------------------- water and ground
{
 let [v,ix]=H.water,p=new Float32Array(v.length/2*3);for(let i=0;i<v.length/2;i++){p[i*3]=v[i*2]/10;p[i*3+1]=LEVEL;p[i*3+2]=v[i*2+1]/10}
 let index=[];for(let i=0;i<ix.length;i+=3){let [a,b,c]=[ix[i],ix[i+1],ix[i+2]],up=(v[2*b+1]-v[2*a+1])*(v[2*c]-v[2*a])-(v[2*b]-v[2*a])*(v[2*c+1]-v[2*a+1])>0;index.push(a,up?b:c,up?c:b)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',list(Float32Array.from(p,(_,i)=>i%3===1?1:0),3));g.setIndex(index)
 // sheltered water inside the breakwaters: no white caps and a flatter surface
 let m=water.material.clone(),run=water.material.onBeforeCompile
 m.onBeforeCompile=(s,r)=>{run.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('float caps=','float open_=smoothstep(-20.,60.,(w.x<3560.?-1500.:-1500.-(w.x-3560.)*.46)-w.y);\n  float caps=open_*').replace('float e=.35,calm=','float e=.35,calm=(.35+.65*open_)*')}
 m.customProgramCacheKey=()=>'harbour water'
 wet.push([m,1.15]) // darkens at night like the open sea
 still(new T.Mesh(g,m),false).userData.solid=false
 // the distant hills are drawn from a coarse grid that does not know the basins: push it under the water
 let q=hills.geometry.attributes.position,[x0,x1,z0,z1]=[2700,PORT_X+3400,-2700,900]
 for(let i=0;i<q.count;i++){let x=q.getX(i),z=q.getZ(i);if(x>x0&&x<x1&&z>z0&&z<z1&&(inside(x,z,H.zone)||x>PORT_X-40&&z<640))q.setY(i,LEVEL-9)}
 q.needsUpdate=true}
const flat=(flatIx,mat,lift,y=top)=>{let [v,ix]=flatIx,p=[],n=[],u=[]
 for(let i=0;i<ix.length;i+=3){let t=[ix[i],ix[i+1],ix[i+2]].map(k=>[v[2*k]/10,v[2*k+1]/10]);if((t[1][1]-t[0][1])*(t[2][0]-t[0][0])-(t[1][0]-t[0][0])*(t[2][1]-t[0][1])<0)t.reverse()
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
 let n=Math.ceil(l/12),y0=LEVEL-2.2,near=x<4700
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
 if(kind===1)for(let t=0;t<l;t+=near?1.7:5)for(let j=0;j<(near?4:2);j++){let d=j*1.7-.9+rand(),f=clamp(1-d/5,0,1),q=near?1:2.2,x=X+(u-X)*t/l+rand()*1.2,z=Z+(v-Z)*t/l+rand()*1.2,x1=x+nx*d,z1=z+nz*d
  rocks.push([x1,LEVEL-.5+(top(x,z)-LEVEL)*f,z1,rand()*7,(1.6+rand()*1.7)*q,(1.2+rand()*1.1)*q,(1.5+rand()*1.8)*q,C3(0xd6d0c4).multiplyScalar(.95+rand()*.6),rand()*.7])}})
for(let [s,m] of [[walls,wallMatQ],[coping,concreteMat]]){let g=new T.BufferGeometry();for(let [k,v,n] of [['position',s.p,3],['normal',s.n,3],['uv',s.u,2],['color',s.c,3]])g.setAttribute(k,list(v,n));still(new T.Mesh(g,m))}
// rock armour along Granger Bay and the breakwaters
for(let p of H.armour){let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),a=Math.abs(area2(p)),near=Math.min(...xs)<4000,n=Math.round(a/(near?5.2:60)),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs)
 for(let i=0,tries=0;i<n&&tries<n*12;tries++){let x=x0+rand()*(x1-x0),z=z0+rand()*(z1-z0);if(!inside(x,z,p))continue;i++;let q=near?1:3
  rocks.push([x,top(x,z)+rand()*.5,z,rand()*7,(1.7+rand()*2)*q,(1.1+rand()*1.2)*q,(1.6+rand()*1.9)*q,C3(0xd6d0c4).multiplyScalar(.95+rand()*.6),rand()*.8])}}
scatter(new T.IcosahedronGeometry(.5,0),new T.MeshStandardMaterial({map:paved,roughness:.95,envMapIntensity:.4}),rocks,1.6)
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
for(let [name,w,p] of H.foot){
 let [x,z]=p[0],[u,v]=p.at(-1)
 if(name==='Swing Bridge'){ // 2019: cable-stayed, a spine beam down the middle, four stays from a pylon that leans back over the pivot
  let b=deck(x,z,u,v,4,0x8f7a5c),P=(t,s=0)=>[b.x+b.dx*t+b.dz*s,b.z+b.dz*t-b.dx*s],e=b.l/2,W=0xe9ecec
  block(bin('trim',b.x,b.z),b.x,b.z,b.y+.08,.5,.42,b.l,b.dx,b.dz,C3(W),13)
  let [fx,fz]=P(e-7),[tx,tz]=P(e+1.5),Y=b.y+15
  rod(fx,b.y,fz,tx,Y,tz,.62,W)
  for(let i=0;i<4;i++){let [a,c]=P(e-13-i*6.4),k=.62+.12*i;rod(a,b.y+.5,c,fx+(tx-fx)*k,b.y+15*k,fz+(tz-fz)*k,.07,0xd5dadb)}
  let q=new T.Mesh(new T.CylinderGeometry(1.9,2.3,LEVEL-b.y>-1?2:b.y-LEVEL+1,18),concreteMatPlain);q.position.set(fx,(b.y-.3+LEVEL-1)/2,fz);still(q)
  solid(...P(-e+1),...P(e-8),.24,false);continue}
 if(/Bascule/.test(name)){ // a lifting footbridge: two frames at one end carry the balance beams
  let b=deck(x,z,u,v,name==='Bascule'?2.6:3.4,0x7d6a50),W=0xf0efe9,h=6.2,w=name==='Bascule'?1.35:1.75
  for(let s of [-1,1]){let X=x+b.dx*1.2+s*b.dz*w,Z=z+b.dz*1.2-s*b.dx*w
   rod(X,b.y,Z,X,b.y+h,Z,.26,W);rod(X-b.dx*4.4,b.y+h+1.1,Z-b.dz*4.4,X+b.dx*b.l*.52,b.y+h-.7,Z+b.dz*b.l*.52,.2,W);rod(X+b.dx*b.l*.5,b.y+h-.7,Z+b.dz*b.l*.5,X+b.dx*b.l*.5,b.y+.1,Z+b.dz*b.l*.5,.06,0x596468)}
  rod(x+b.dx*1.2+b.dz*w,b.y+h,z+b.dz*1.2-b.dx*w,x+b.dx*1.2-b.dz*w,b.y+h,z+b.dz*1.2+b.dx*w,.22,W)
  block(bin('trim',x,z),x-b.dx*3.4,z-b.dz*3.4,b.y+h+.55,.8,w*2+.3,1.1,b.dx,b.dz,C3(0x49545a),13);continue}
 for(let i=1;i<p.length;i++)deck(...p[i-1],...p[i],w,0x8a7759)}

// ---------------------------------------------------------------- Robinson Dry Dock, 1882
{
 let p=H.dock,cx=p.reduce((a,q)=>a+q[0],0)/p.length,cz=p.reduce((a,q)=>a+q[1],0)/p.length,y1=top(cx,cz),floor=y1-7.6,steps=6,ring=k=>{let q=p.map(([x,z])=>{let dx=x-cx,dz=z-cz,a=dx*-.884+dz*.465,b=dx*.465+dz*.884;b*=1-k*.36;a*=1-k*.05;return [cx+a*-.884+b*.465,cz+a*.465+b*.884]});return q}
 let s={p:[],n:[],u:[],c:[]},c=[[1.1,1.06,.96],[1.1,1.06,.96],[1.1,1.06,.96],[1.1,1.06,.96]]
 for(let j=0;j<steps;j++){let a=ring(j/steps),b=ring((j+1)/steps),ya=y1+(floor-y1)*j/steps,yb=y1+(floor-y1)*(j+1)/steps
  for(let i=0;i<p.length-1;i++){let [x,z]=a[i],[u,v]=a[i+1],[m,o]=b[i],[q,r]=b[i+1],l=hypot(u-x,v-z),nx=cx-(x+u)/2,nz=cz-(z+v)/2,d=hypot(nx,nz)
   face(s,[[x,yb,z],[u,yb,v],[u,ya+(j?0:.12),v],[x,ya+(j?0:.12),z]],[nx/d,0,nz/d],[[0,yb/3.2],[l/6.4,yb/3.2],[l/6.4,ya/3.2],[0,ya/3.2]],c)
   face(s,[[x,yb,z],[u,yb,v],[q,yb,r],[m,yb,o]],[0,1,0],[[0,0],[l/6.4,0],[l/6.4,.25],[0,.25]],c)}}
 let g=new T.BufferGeometry();for(let [k,v,n] of [['position',s.p,3],['normal',s.n,3],['uv',s.u,2],['color',s.c,3]])g.setAttribute(k,list(v,n));still(new T.Mesh(g,wallMatQ))
 let o=horizontal(ring(1),0x6f6a60,floor);o.userData.still=true;o.material.roughness=.7
 // the caisson that keeps the basin out stands under the footbridge
 let [bx,bz]=[(3192+3202)/2,(-1007-988)/2];block(bin('trim',bx,bz),bx,bz,floor,y1-floor-.5,21.4,2.2,-.884,.465,C3(0x5b3a30),13)
 for(let i=1;i<p.length;i++){let [x,z]=p[i-1],[u,v]=p[i],l=hypot(u-x,v-z);if(hypot((x+u)/2-bx,(z+v)/2-bz)<4)continue;let nx=(v-z)/l,nz=-(u-x)/l;panel(bin('rail',x,z),(x+u)/2,(z+v)/2,top(x,z)+.05,top(x,z)+1.1,l,nx,nz,C3(0x3a4345),NOWIN,[17,0,0,0],1.05)}
 let boat=[[cx+8,floor+3.6,cz-4.2,Math.atan2(-.884,.465)+PI,34,34,34,0x3f6f9b]];scatter(hull(.25,.19,.07,.8,0xffffff,0x7c2f26),boatMat,boat,2)
 for(let i=-4;i<=4;i++)block(bin('trim',cx,cz),cx+8-.884*i*3,cz-4.2+.465*i*3,floor,1.1,2.4,.7,-.884,.465,C3(0x6a5238),13)}

// ---------------------------------------------------------------- Clock Tower, 1882
const landmarks=H.landmarks=[]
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
 let q=[];for(let i=0;i<=8;i++){let a=i*PI/4+PI/8+.1;q.push([x+R*sin(a),z+R*cos(a)])}for(let i=1;i<q.length;i++)solid(...q[i-1],...q[i],.2)
 landmarks.push([x,z,'Clock Tower',14])}

// ---------------------------------------------------------------- Zeitz MOCAA: the 1924 grain silo
{
 let [ox,oz]=[3479.1,-856.4],ux=.9949,uz=-.1011,at=(a,b)=>[ox+a*ux-b*uz*1,oz+a*uz+b*ux],y=top(3510,-842),L=61.3,D0=34.6,TW=20.6,TH=57,SH=33
 let raw=new T.MeshStandardMaterial({roughness:.93,envMapIntensity:.45,side:T.DoubleSide,map:picture(512,512,(g,w)=>{g.fillStyle='#b3a894';g.fillRect(0,0,w,w)
  for(let i=0;i<5200;i++){let k=120+rand()*95;g.fillStyle=`rgba(${k},${k*.94},${k*.82},.16)`;g.fillRect(rand()*w,rand()*w,2+rand()*9,1+rand()*6)}for(let i=0;i<8;i++){g.fillStyle='rgba(70,62,50,.22)';g.fillRect(0,i*64,w,2)}
  for(let i=0;i<40;i++){g.fillStyle='rgba(60,54,46,.07)';g.fillRect(rand()*w,rand()*w,3+rand()*8,90+rand()*260)}},true)})
 let s={p:[],n:[],u:[]},add=(q,n)=>{for(let k of [0,1,2,0,2,3]){s.p.push(...q[k]);s.n.push(...n)}},uv=(...v)=>{for(let k of [0,1,2,0,2,3])s.u.push(...v[k])}
 let wall=(a,b,c,d,y0,y1)=>{let [x,z]=at(a,b),[u,v]=at(c,d),l=hypot(u-x,v-z),nx=-(v-z)/l,nz=(u-x)/l;add([[x,y0,z],[u,y0,v],[u,y1,v],[x,y1,z]],[nx,0,nz]);uv([0,y0/12],[l/12,y0/12],[l/12,y1/12],[0,y1/12])}
 let lid=(a,b,c,d,h)=>{let q=[at(a,b),at(c,b),at(c,d),at(a,d)];add(q.map(([x,z])=>[x,h,z]),[0,1,0]);uv([0,0],[(c-a)/12,0],[(c-a)/12,(d-b)/12],[0,(d-b)/12])}
 // the block of 42 round silos, 7 by 6: the outer ones show as half cylinders
 let n=[7,6],pa=(L-TW)/n[0],pb=D0/n[1],tubeWall=(c0,d0,r,from,to,y0,y1)=>{let m=10;for(let i=0;i<m;i++){let a=from+(to-from)*i/m,b=from+(to-from)*(i+1)/m,q=t=>at(c0+r*cos(t),d0+r*sin(t)),[x,z]=q(a),[u,v]=q(b),nm=(a+b)/2,N=[cos(nm)*ux-sin(nm)*uz,0,cos(nm)*uz+sin(nm)*ux]
   add([[x,y0,z],[u,y0,v],[u,y1,v],[x,y1,z]],N);uv([i*.09,y0/12],[i*.09+.09,y0/12],[i*.09+.09,y1/12],[i*.09,y1/12])}}
 for(let i=0;i<n[0];i++)for(let e of [0,1])tubeWall(TW+(i+.5)*pa,e?D0-pb/2:pb/2,pa/2,e?0:PI,e?PI:2*PI,y+5.2,y+SH)
 for(let j=0;j<n[1];j++)tubeWall(L-pa/2,(j+.5)*pb,pb/2,-PI/2,PI/2,y+5.2,y+SH)
 // open base on columns, the slab over the tubes and the glazed top floor
 for(let [a,b,c,d] of [[TW,.6,L-.6,.6],[L-.6,.6,L-.6,D0-.6],[L-.6,D0-.6,TW,D0-.6]])wall(a,b,c,d,y-1,y+5.3)
 for(let [a,b,c,d] of [[TW,-.2,L+.2,-.2],[L+.2,-.2,L+.2,D0+.2],[L+.2,D0+.2,TW,D0+.2]])wall(a,b,c,d,y+SH-.1,y+SH+4.4)
 lid(TW,-.2,L+.2,D0+.2,y+SH+3.6);lid(TW,.4,L-.4,D0-.4,y+5.25) // the second closes the tubes from below
 // grading tower: concrete frame, ten metres of blank wall, then the pillowed windows
 let bays=[3,5],glassP=[],glassN=[],frameW=.9
 let side=(a,b,c,d,m)=>{let [x,z]=at(a,b),[u,v]=at(c,d),l=hypot(u-x,v-z),tx=(u-x)/l,tz=(v-z)/l,nx=-tz*-1,nz=tx*-1;nx=-(v-z)/l;nz=(u-x)/l
  wall(a,b,c,d,y-1,y+27)
  let rows=5,rh=(TH-27)/rows,w=l/m
  for(let j=0;j<rows;j++)for(let i=0;i<m;i++){let x0=x+tx*i*w,z0=z+tz*i*w,y0=y+27+j*rh
   // frame round the opening
   for(let [p0,p1,q0,q1] of [[0,frameW/2,0,rh],[w-frameW/2,w,0,rh],[frameW/2,w-frameW/2,0,frameW/2],[frameW/2,w-frameW/2,rh-frameW/2,rh]]){add([[x0+tx*p0,y0+q0,z0+tz*p0],[x0+tx*p1,y0+q0,z0+tz*p1],[x0+tx*p1,y0+q1,z0+tz*p1],[x0+tx*p0,y0+q1,z0+tz*p0]],[nx,0,nz]);uv([0,0],[.1,0],[.1,.1],[0,.1])}
   // faceted glass bulging out of the frame like a cushion
   let k=6,W=w-frameW,HH=rh-frameW,pt=(s_,t)=>{let q=Math.pow(Math.sin(PI*s_)*Math.sin(PI*t),.6)*.95+(hash(s_*7+i,t*5+j)-.5)*.1*(s_>0&&s_<1&&t>0&&t<1?1:0),o=frameW/2+s_*W;return [x0+tx*o+nx*q,y0+frameW/2+t*HH,z0+tz*o+nz*q]}
   for(let f=0;f<k;f++)for(let e=0;e<k;e++){let A=pt(f/k,e/k),B_=pt((f+1)/k,e/k),C_=pt((f+1)/k,(e+1)/k),E=pt(f/k,(e+1)/k)
    for(let t of [[A,B_,C_],[A,C_,E]]){let N=new T.Vector3(...t[1]).sub(new T.Vector3(...t[0])).cross(new T.Vector3(...t[2]).sub(new T.Vector3(...t[0]))).normalize();if(N.x*nx+N.z*nz<0){t.reverse();N.negate()}for(let q of t){glassP.push(...q);glassN.push(N.x,N.y,N.z)}}}}}
 side(TW,-.8,0,-.8,bays[0]);side(0,-.8,0,D0+.8,bays[1]);side(0,D0+.8,TW,D0+.8,bays[0]);side(TW,D0+.8,TW,-.8,bays[1])
 lid(0,-.8,TW,D0+.8,y+TH);for(let [a,b,c,d] of [[TW,-.8,0,-.8],[0,-.8,0,D0+.8],[0,D0+.8,TW,D0+.8],[TW,D0+.8,TW,-.8]])wall(a,b,c,d,y+TH-.02,y+TH+1)
 let g=new T.BufferGeometry();for(let [k,v,m] of [['position',s.p,3],['normal',s.n,3],['uv',s.u,2]])g.setAttribute(k,list(v,m))
 // walls are laid in either direction: turn the normals that look inwards
 {let P=g.attributes.position,N=g.attributes.normal,[tx,tz]=at(TW/2,D0/2),[sx,sz]=at((TW+L)/2,D0/2);for(let i=0;i<P.count;i++){if(N.getY(i)>.5)continue;let a=(P.getX(i)-ox)*ux+(P.getZ(i)-oz)*uz,[cx,cz]=a<TW+.05?[tx,tz]:[sx,sz];if((P.getX(i)-cx)*N.getX(i)+(P.getZ(i)-cz)*N.getZ(i)<0)N.setXYZ(i,-N.getX(i),0,-N.getZ(i))}}
 still(new T.Mesh(g,raw))
 let G=new T.BufferGeometry();G.setAttribute('position',list(glassP,3));G.setAttribute('normal',list(glassN,3));still(new T.Mesh(G,new T.MeshStandardMaterial({color:0x59676d,metalness:.45,roughness:.12,envMap:env,envMapIntensity:1.0,side:T.DoubleSide})))
 // glazed top floor over the silos and the entrance
 let [mx,mz]=at((TW+L)/2,D0/2);block(bin('trim',mx,mz),mx,mz,y+SH+3.6,3.4,30,22,-uz,ux,C3(0x2c3a40),14);block(bin('trim',mx,mz),mx,mz,y+SH+7,.35,32,24,-uz,ux,C3(0xd6d2c8),13)
 let [ex,ez]=at((TW+L)/2,D0-.45);panel(bin('trim',ex,ez),ex,ez,y,y+4.6,14,-uz,ux,C3(0x20282c),NOWIN,[14,0,0,0],4.6)
 let ringP=[at(0,-.8),at(L,-.2),at(L,D0),at(0,D0+.8)];ringP.push(ringP[0]);for(let i=1;i<5;i++)solid(...ringP[i-1],...ringP[i],.3)
 landmarks.push([mx,mz,'Zeitz MOCAA',45])}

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
 let q=[P(-9.5,-4.6),P(9.5,-4.6),P(9.5,4.6),P(-9.5,4.6),P(-9.5,-4.6)];for(let i=1;i<5;i++){let [a,b]=q[i-1],[c,d]=q[i],l=hypot(c-a,d-b);panel(bin('rail',x,z),(a+c)/2,(b+d)/2,y,y+1.1,l,(d-b)/l,-(c-a)/l,C3(0xdfe3e2),NOWIN,[17,0,0,0],1.1);solid(a,b,c,d,.08,false)}
 landmarks.push([x,z,'The Cape Wheel',30])}

// ---------------------------------------------------------------- small things that are on the map
{ // the giant letters: thin cut-outs stacked into solid ones
 let at={C:[3228,-1118],A:[3230,-1115.6],P:[3231,-1113.2],E:[3232,-1110.8],T:[3232.4,-1108.4],O:[3232.3,-1106],W:[3231.8,-1103.6],N:[3231,-1101.2]},shades=['#d8402f','#f0b429','#2a8fbd','#4a9a57','#e8742c','#7a4b9a','#d8402f','#2a8fbd']
 Object.entries(at).forEach(([s,[x,z]],i)=>{let m=new T.MeshStandardMaterial({alphaTest:.5,side:T.DoubleSide,roughness:.5,envMapIntensity:.5,map:picture(256,256,(g)=>{g.fillStyle=shades[i];g.font='900 330px Arial';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(s,128,247,236)})})
  for(let k=0;k<9;k++){let o=new T.Mesh(new T.PlaneGeometry(2.2,2.4),m);o.position.set(x+.05*k,top(x,z)+1.2,z);o.rotation.y=-PI/2;still(o,k%4===0)}solid(x+.2,z-1,x+.2,z+1,.25,false)})}
{ // yellow frame that holds Table Mountain
 let [x,z]=[3328,-1099],y=top(x,z),c=C3(0xf5c518),s=bin('trim',x,z);block(s,x,z,y,.9,4.6,.7,0,1,c,13);block(s,x,z,y+3.7,.5,4.6,.5,0,1,c,13);for(let k of [-1,1])block(s,x+k*2.05,z,y,4.2,.5,.5,0,1,c,13);solid(x-2.3,z,x+2.3,z,.35,false);landmarks.push([x,z,'Table Mountain frame',6])}
{ // Time Ball Tower on Portswood Ridge, 1894
 let [x,z]=[3206,-1187],y=top(x,z)-.3,s=bin('shell',x,z);block(s,x,z,y,9.6,3.8,3.8,.5,.866,C3(0xe9e3d4),8,.3);block(s,x,z,y+9.6,.4,4.4,4.4,.5,.866,C3(0xf4f0e6),13);rod(x,y+10,z,x,y+16,z,.16,0xe6e2d8);let o=new T.Mesh(new T.SphereGeometry(.75,18,12),new T.MeshStandardMaterial({color:0x22282b,roughness:.4}));o.position.set(x,y+13.6,z);still(o)
 solid(x-1.9,z,x+1.9,z,1.9);landmarks.push([x,z,'Time Ball Tower',7])}

// ---------------------------------------------------------------- the working port, seen across the water
{
 let paint=[0xd9d6cc,0xb9bcbc,0xc9beab,0x9fb0b8,0xd4d2ca]
 for(let [h,p] of H.blocks){let sign=area2(p)>0?1:-1,k=hash(...p[0]),c=C3(paint[Math.floor(k*5)]).multiplyScalar(.85),[mx,mz]=p[0],s=bin('shell',mx,mz),y=PORT_Y
  each([...p,p[0]],(x,z,l,r)=>{let nx=cos(r)*-sign,nz=-sin(r)*-sign;if(inside(x+nx*.1,z+nz*.1,p)){nx=-nx;nz=-nz}panel(s,x,z,y-1,y+h,l,nx,nz,c,[4,.4,1.2,2.2],[h>9?1:12,k,0,0],h>9?3.4:h+1,0,l,y)})
  let tri=T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]);for(let t of tri){let q=t.map(j=>p[j]);if((q[1][1]-q[0][1])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][1]-q[0][1])<0)q.reverse();quad(s,q.map(([a,b])=>[a,y+h,b]),[0,1,0],C3(0x9a9c99),q.map(([a,b])=>[a,b]),NOWIN,[12,k,0,0])}}
 let tank=merged([['c',1,1,1,0,.5,0,0xeceeea],['c',1.01,1.01,.02,0,.97,0,0x9ba3a3]]);scatter(tank,painted(),H.tanks.map(([x,z,r])=>[x,PORT_Y,z,0,r,clamp(r*.9,6,15),r]),9)
 // ship-to-shore cranes on the container quay, and the stacks behind them
 let q0=[5512,-1030],q1=[6440,-75],l=hypot(q1[0]-q0[0],q1[1]-q0[1]),dx=(q1[0]-q0[0])/l,dz=(q1[1]-q0[1])/l,nx=dz,nz=-dx,turn=Math.atan2(-nx,-nz),B2=0x2f6da8,legs=[]
 for(let a of [-8,8])for(let b of [0,24])legs.push([1.3,40,1.3,a,20,b,B2]);for(let b of [0,24])legs.push([17,1.4,1.4,0,39,b,B2],[17,1.2,1.2,0,12,b,B2])
 for(let a of [-8,8])legs.push([1.1,1.3,24,a,39,12,B2],[1,1.1,24,a,12,12,B2]);for(let a of [-3,3])legs.push([1,1.9,104,a,42,-8,B2]);legs.push([1.2,28,1.2,-3,56,0,B2],[1.2,28,1.2,3,56,0,B2],[7,1.2,1.2,0,69,0,B2],[.4,.4,54,0,56,26,0xb9c3c8,.52],[.4,.4,58,0,56,-26,0xb9c3c8,-.47],[7,5,12,0,45.5,24,0xe9ebe8],[4,3,5,0,38.6,-22,0xe9ebe8])
 let cranes=[];for(let i=0;i<8;i++){let t=l*(.1+.115*i);cranes.push([q0[0]+dx*t+nx*6,PORT_Y,q0[1]+dz*t+nz*6,turn+PI,1])}
 scatter(merged(legs),painted(),cranes,99)
 let boxes=[],hue=[0xa8362b,0x2d5f8b,0xd9d6cf,0x3f7a56,0xd2772c,0x6d2f2a,0x4b5a63,0xe0b13a],yard=(t,d)=>[q0[0]+dx*t+nx*d,q0[1]+dz*t+nz*d]
 for(let row=0;row<4;row++)for(let t=60;t<l-60;t+=12.8){if(Math.floor(t/12.8)%9===8)continue;for(let j=0;j<5;j++){let [x,z]=yard(t,62+row*30+j*2.7),n=Math.floor(hash(x,z)*4.6);for(let i=0;i<n;i++)boxes.push([x,PORT_Y+1.3+i*2.6,z,Math.atan2(dx,dz),2.44,2.59,12.2,hue[Math.floor(hash(x+i,z)*8)]])}}
 scatter(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.7,envMapIntensity:.5}),boxes,9)
 // a container ship on the berth and a bulk carrier in the Duncan Dock
 let ship=(x,z,r,L,c,load)=>{let y=LEVEL+L*.034;scatter(hull(.15,.105,.012,.9,0xffffff,0x7a2c24),boatMat,[[x,y,z,r,L,L,L,c]],99);let P=(a,b)=>[x+a*sin(r)+b*cos(r),z+a*cos(r)-b*sin(r)],[hx,hz]=P(-L*.36,0)
  block(bin('shell',hx,hz),hx,hz,y+L*.05,L*.11,L*.13,L*.07,sin(r),cos(r),C3(0xf2f1ec),1,.4);let [fx,fz]=P(-L*.43,0);block(bin('trim',fx,fz),fx,fz,y+L*.05,L*.12,L*.04,L*.035,sin(r),cos(r),C3(c),13)
  if(load){let items=[];for(let a=-L*.28;a<L*.36;a+=13.2)for(let b=-L*.06;b<=L*.06;b+=2.6){let [u,v]=P(a,b),n=2+Math.floor(hash(u,v)*3.9);for(let i=0;i<n;i++)items.push([u,y+L*.056+1.3+i*2.6,v,r,2.44,2.59,12.2,hue[Math.floor(hash(u+i,v)*8)]])}scatter(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.7,envMapIntensity:.5}),items,99)}}
 let [sx,sz]=[q0[0]+dx*l*.42-nx*22,q0[1]+dz*l*.42-nz*22];ship(sx,sz,Math.atan2(dx,dz),232,0x24384f,true)
 // harbour lights at the ends of the breakwaters: red to port, green to starboard
 for(let [x,z,c] of [[4498,-2020,0x2d8a4e],[4532,-1183,0xc23b2c]]){let y=top(x,z);let o=new T.Mesh(new T.CylinderGeometry(1,1.4,8,14),new T.MeshStandardMaterial({color:c,roughness:.6}));o.position.set(x,y+4,z);still(o)}}
// ---------------------------------------------------------------- names and maps
for(let line of H.stop)each(line,(x,z,l,r,X,Z,u,v)=>{if(l>.05)onfoot.edge.push([X,Z,u,v,.21])}) // the quay edge also stops anyone climbing
CITY.water=[H.dock,...H.chart] // the street maps paint these as water. Not in pools, because footbridges cross them
for(let [x,z,name] of landmarks)atlasPins.push([x,z,name])
{let city=CITY.district;CITY.district=(x,z)=>inside(x,z,H.zone)?(x>3690?'Port of Cape Town':'V&A Waterfront'):city?.(x,z)}
finishParts()
{let s=wideSun.shadow;s.needsUpdate=true}
})()
