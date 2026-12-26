'use strict' // keeps the names of the functions below out of the game's own
// Bins, benches, signs, lampposts, traffic lights, telephone poles, deck chairs, umbrellas and café furniture that fall over
// when the car drives into them, and stay solid for it and for all other cars after that.
// Whatever draws one goes through toppling() in index.html, which notes the parts it is made of. city/crash.js asks at()
// what the car has run into and calls fell(). Nothing here costs anything until then: a thing that stands is drawn in one
// go with all the others, and only when it falls does it get a mesh and a weight of its own.
{
// least: how fast the car has to go, in m/s, or it is stopped as by a wall. mass in kg. snap: the speed in m/s it takes to
// break it off. loud: how much of a crash it is for the car, 1 is a wall. light: thrown and pushed along, or else it tips
// over from its foot. made: what it sounds like, see MADE
// lift: how much higher than the rest it is thrown, and then it scatters too. air: how fast the wind of its flight stops it
const KINDS={
 umbrella:{least:.8,mass:7,snap:0,loud:.04,light:true,made:'shade',lift:2.1,air:.9},
 chair:{least:.8,mass:5,snap:0,loud:.04,light:true,made:'chair',lift:2},
 lounger:{least:.8,mass:11,snap:0,loud:.06,light:true,made:'chair',lift:1.6},
 table:{least:1,mass:18,snap:0,loud:.15,light:true,made:'table',lift:1.5},
 bin:{least:1,mass:22,snap:0,loud:.3,light:true,made:'drum'},
 bench:{least:2.5,mass:55,snap:.2,loud:.45,light:true,made:'bench'},
 sign:{least:1.8,mass:16,snap:.1,loud:.35,made:'post'},
 stop:{least:2.2,mass:35,snap:.2,loud:.4,made:'post'},
 signal:{least:4,mass:80,snap:.6,loud:.6,made:'pole'},
 lamp:{least:5.5,mass:110,snap:1,loud:.75,made:'pole'},
 mast:{least:10,mass:260,snap:3,loud:1,made:'timber'}}
const MOST=72,AGAIN=300 // so many lie about at once at most, and one stands again once the player is this far away
const G=9.81,GRIP=.62,SAME=.35 // things drawn within SAME metres of each other stand on one foot, like a lamp on a telephone pole
const V3=T.Vector3,cells9=new Map(),down=[],cellOf=(x,z)=>Math.floor(x/8)*100003+Math.floor(z/8)

// ---------------------------------------------------------------- what stands where
function add(list,quarter=null){
 for(let p of list){p.quarter=quarter;let k=cellOf(p.x,p.z);cells9.has(k)?cells9.get(k).push(p):cells9.set(k,[p])}}
function remove(list){ // the quarter is given back, with whatever lies there
 let gone=new Set(list)
 for(let p of list){let k=cellOf(p.x,p.z),l=cells9.get(k)?.filter(q=>!gone.has(q));l?.length?cells9.set(k,l):cells9.delete(k)}
 for(let i=down.length;i--;)if(down[i].props.some(p=>gone.has(p))){for(let [p,w] of down[i].undo)if(w.now&&!gone.has(p)&&!p.down)swap(p,w,w[1][0]);scrap(down[i],i)}}
function around(x,z,r,f){for(let i=Math.floor((x-r)/8);i<=Math.floor((x+r)/8);i++)for(let j=Math.floor((z-r)/8);j<=Math.floor((z+r)/8);j++)for(let p of cells9.get(i*100003+j)||[])if(hypot(p.x-x,p.z-z)<=r)f(p)}
// what a line of the collision grid belongs to, with its heaviest part deciding, or null
function at(o){
 let x=(o.x+o.u)/2,z=(o.z+o.v)/2;if(o.shore||hypot(o.u-o.x,o.v-o.z)>2.2)return null // the edge of a pond (city/ponds.js) stays
 let props=[];around(x,z,SAME,p=>{if(!p.down)props.push(p)});if(!props.length)return null
 return {props,...KINDS[props.map(p=>p.kind).sort((a,b)=>KINDS[b].mass-KINDS[a].mass)[0]]}}

// ---------------------------------------------------------------- the drawn parts
// A part is [shape, [matrix, colour]] as in `batches`. Its place in the instanced mesh is looked up when it is needed.
const near=(p,q)=>Math.abs(p-q)<1e-3,same=(a,i,e)=>near(a[i+12],e[12])&&near(a[i+14],e[14])&&near(a[i+13],e[13])&&near(a[i],e[0])&&near(a[i+5],e[5])&&near(a[i+10],e[10])
function redraw(p,[g,[m]],to){
 let e=m.elements,q=p.quarter
 let look=(o,array,n)=>{for(let i=0;i<n;i++)if(same(array,i*16,e))return i;return -1}
 if(q){
  for(let o of q.close?.children||[]){let all=o.userData.all;if(o.geometry!==g||!all)continue
   let i=look(o,all.at,all.n);if(i<0)continue
   all.at.set(to.elements,i*16);q.arranged=null;return true} // arrange() draws the quarter again in the next frame
  return false}
 for(let [o] of sectors){if(o.geometry!==g||o.boundingSphere&&hypot(o.boundingSphere.center.x-e[12],o.boundingSphere.center.z-e[14])>o.boundingSphere.radius+1)continue
  let a=o.instanceMatrix,i=look(o,a.array,o.count);if(i<0)continue
  a.array.set(to.elements,i*16);a.clearUpdateRanges();a.needsUpdate=true;return true}
 return false}
const nothing=m=>{let o=new T.Matrix4().makeScale(0,0,0);o.elements[12]=m.elements[12];o.elements[13]=m.elements[13];o.elements[14]=m.elements[14];return o}
function swap(p,part,to){ // a part moves, or goes when `to` is left out. part.now is where it is
 let now=part.now||part[1][0];to??=nothing(part[1][0]);if(redraw(p,[part[0],[now]],to))part.now=to===part[1][0]?null:to}
const groundAt=(x,z)=>gnd(x,z)-(seaMask(x,z)?sinkAt(x,z):0)
// On foot the triangles of what fell are taken out of the way, and put back when it stands again.
function eachCorner(g,m,f){let a=g.attributes.position,v=new V3(),sunk=groundAt(m.elements[12],m.elements[14])-gnd(m.elements[12],m.elements[14]);for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);v.y+=gnd(v.x,v.z)+sunk;f(v,i)}}
function hollow([g,[m]]){
 let own=[],lo=new V3(1e9,1e9,1e9),hi=new V3(-1e9,-1e9,-1e9);eachCorner(g,m,v=>{own.push(v.clone());lo.min(v);hi.max(v)})
 onfoot.solids.sink(lo,hi,(x,y,z)=>own.some(v=>Math.abs(v.x-x)+Math.abs(v.y-y)+Math.abs(v.z-z)<.02))}
function fill([g,[m]]){
 let c=[],ix=g.index?.array;eachCorner(g,m,v=>c.push(v.toArray()))
 for(let i=0,n=ix?ix.length:c.length;i<n;i+=3){let [p,q,r]=[0,1,2].map(k=>c[ix?ix[i+k]:i+k]);onfoot.solids.add(...p,...q,...r)}}

// ---------------------------------------------------------------- wires
// They hang between two poles in two straight halves. When one pole goes, its half lies along the ground and the other
// hangs down from where it is still fixed.
const UP=new V3(0,1,0),ends=m=>{let e=m.elements,h=new V3(e[4],e[5],e[6]).multiplyScalar(.5),c=new V3(e[12],e[13],e[14]);return [c.clone().sub(h),c.add(h)]}
function wireFrom(a,b,w){let d=b.clone().sub(a),l=d.length();return new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(UP,d.divideScalar(l||1)),new V3(w,Math.max(.05,l),w))}
function cut(x,z,undo){
 let wires=[];around(x,z,110,p=>{for(let w of p.wires||[])wires.push([p,w,ends(w[1][0])])})
 let level=v=>v.clone().setY(v.y+gnd(v.x,v.z)),used=new Set()
 let change=(p,w,to)=>{undo.push([p,w]);hollow(w);swap(p,w,to)}
 for(let [p,w,q] of wires){
  let k=q.findIndex(v=>hypot(v.x-x,v.z-z)<1.3);if(k<0||used.has(w))continue
  used.add(w);if(w.now){swap(p,w);continue} // its other end came down before
  let mid=level(q[1-k]),half=null
  for(let [p2,w2,q2] of wires)if(w2!==w&&!used.has(w2)){let j=q2.findIndex(v=>level(v).distanceTo(mid)<.06);if(j>=0){half=[p2,w2,q2[1-j]];break}}
  if(!half||half[1].now){change(p,w);continue}
  let [p2,w2,top]=half,way=new V3(x-top.x,0,z-top.z),far=way.length();way.normalize();used.add(w2)
  let foot=top.clone().addScaledVector(way,1.2+hash(top.x*7,top.z+top.y)*1.6).setY(.04),end=foot.clone().addScaledVector(way,Math.max(1,Math.min(far*.6,far-foot.distanceTo(top.clone().setY(.04))-1))),thick=hypot(w[1][0].elements[0],w[1][0].elements[1],w[1][0].elements[2])
  change(p2,w2,wireFrom(top,foot,thick));change(p,w,wireFrom(foot,end,thick))}}

// ---------------------------------------------------------------- one that falls
// One mesh with everything in its own colours. The two materials are made while the game loads: see `unseen` below.
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,envMapIntensity:.6}),letters=new T.MeshStandardMaterial({roughness:.5,side:T.DoubleSide,envMapIntensity:.4})
{let c=document.createElement('canvas');c.width=c.height=4;letters.map=new T.CanvasTexture(c);letters.map.colorSpace=T.SRGBColorSpace}
for(let m of [paint,letters]){ // never seen: prepare() finds them and makes their programs, so that the first crash doesn't stutter
 let g=new T.BufferGeometry(),o=new T.Mesh(g,m);for(let [k,n] of [['position',3],['normal',3],['uv',2],['color',3]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(3*n),n));o.visible=o.userData.solid=false;o.userData.still=o.castShadow=o.receiveShadow=true;S.add(o)}
const lettered=new Map(),onMap=map=>{if(!lettered.has(map)){let m=letters.clone();m.map=map;m.alphaTest=map.userData.cut||0;lettered.set(map,m)}return lettered.get(map)}
function build(props,x,y,z,mid){ // round the middle of its weight
 let P=[],N=[],C=[],group=new T.Group(),v=new V3(),n=new V3(),turn=new T.Matrix3()
 for(let p of props)for(let [g,[m,c]] of p.parts){
  let a=g.attributes.position,b=g.attributes.normal,ix=g.index;turn.getNormalMatrix(m)
  for(let i=0,k=ix?ix.count:a.count;i<k;i++){let j=ix?ix.getX(i):i;v.fromBufferAttribute(a,j).applyMatrix4(m);n.fromBufferAttribute(b,j).applyMatrix3(turn).normalize();P.push(v.x-x-mid.x,v.y-mid.y,v.z-z-mid.z);N.push(n.x,n.y,n.z);C.push(c.r,c.g,c.b)}}
 let g=new T.BufferGeometry(),set=(g,k,a,s)=>g.setAttribute(k,new T.Float32BufferAttribute(a,s))
 set(g,'position',P,3);set(g,'normal',N,3);set(g,'color',C,3);let o=new T.Mesh(g,paint);o.castShadow=o.receiveShadow=true;group.add(o)
 for(let p of props){
  if(p.board){let {mesh,from,n}=p.board,q=mesh.geometry.attributes,b=new T.BufferGeometry(),pos9=q.position.array.slice(from*3,(from+n)*3);p.board.was=pos9.slice() // a street name, cut out of the one mesh they share
   for(let i=0;i<pos9.length;i+=3){pos9[i]-=x+mid.x;pos9[i+1]-=mid.y;pos9[i+2]-=z+mid.z}
   set(b,'position',pos9,3);set(b,'normal',q.normal.array.slice(from*3,(from+n)*3),3);set(b,'uv',q.uv.array.slice(from*2,(from+n)*2),2);group.add(new T.Mesh(b,onMap(mesh.material.map)))}
  for(let s of p.plates||[]){let b=new T.Mesh(s.geometry,s.material);b.userData.lent=true;b.position.set(s.position.x-x-mid.x,s.position.y-y-mid.y,s.position.z-z-mid.z);b.quaternion.copy(s.quaternion);b.scale.copy(s.scale);group.add(b)}}
 group.traverse(o=>{o.userData.still=true});group.userData.solid=false;return {group,P}}
function wipe(board,back){let a=board.mesh.geometry.attributes.position;if(back)a.array.set(board.was,board.from*3);else a.array.fill(0,board.from*3,(board.from+board.n)*3);a.needsUpdate=true}
// the outermost corners, which are what touches the ground
function corners(P,light){
 let out=new Set(),dirs=[];for(let y of [-1,-.35,.35,1])for(let i=0,n=light?10:6;i<n;i++)dirs.push([cos(i*2*PI/n),y,sin(i*2*PI/n)])
 for(let [a,b,c] of dirs){let best=-1e9,k=0;for(let i=0;i<P.length;i+=3){let d=a*P[i]+b*P[i+1]*(light?1:.2)+c*P[i+2];if(d>best+1e-5){best=d;k=i}}out.add(k)}
 for(let s of [-1,1]){let best=-1e9,k=0;for(let i=0;i<P.length;i+=3)if(s*P[i+1]>best){best=s*P[i+1];k=i}out.add(k)}
 let list=[];for(let k of out){let v=new V3(P[k],P[k+1],P[k+2]);if(!list.some(q=>q.distanceTo(v)<.04))list.push(v)}return list}
// What a car runs into: beads all over it, each a place and a radius, and the thin long parts once more as rods, which a wheel
// rolls over. A part is taken for a box, a round one without its corners.
function beadsOf(props,x,y,z,mid){
 let beads=[],rods=[],X=new V3(),Y=new V3(),Z=new V3(),c=new V3(),at=new V3()
 let bead=(p,r)=>{let near9=beads.find(q=>hypot(q.x-p.x,q.y-p.y,q.z-p.z)<.15);if(!near9){beads.push({x:p.x,y:p.y,z:p.z,r});return}
  let d=hypot(near9.x-p.x,near9.y-p.y,near9.z-p.z);near9.x=(near9.x+p.x)/2;near9.y=(near9.y+p.y)/2;near9.z=(near9.z+p.z)/2;near9.r=Math.max(near9.r,r,d/2+Math.min(near9.r,r))}
 let part=(g,m,lift)=>{
  if(!g.boundingBox)g.computeBoundingBox();let {min,max}=g.boundingBox,round=/Cylinder|Cone/.test(g.type),cone=g.type==='ConeGeometry'
  m.extractBasis(X,Y,Z);let sides=[[X,max.x-min.x],[Y,max.y-min.y],[Z,max.z-min.z]].map(([v,l])=>{let k=v.length();return [v.divideScalar(k||1),k*l]})
  c.set((min.x+max.x)/2,(min.y+max.y)/2,(min.z+max.z)/2).applyMatrix4(m);c.x-=x+mid.x;c.y-=lift+mid.y;c.z-=z+mid.z
  let up=sides[1][0].clone(),[[A,a],[B,b],[,t]]=sides.sort((p,q)=>q[1]-p[1]),r=cone?.05:Math.max(.012,t/2),step=Math.max(.3,Math.sqrt(a*b/12)),l=Math.max(0,a-t),w=Math.max(0,b-t)
  let n=Math.ceil(l/step-.2),k=Math.ceil(w/step-.2)
  for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){
   let u=n?l*(i/n-.5):0,v=k?w*(j/k-.5):0,off=hypot(u,v);if(round&&w>.1&&off>a/2)continue
   at.copy(c).addScaledVector(A,u).addScaledVector(B,v);if(cone)at.addScaledVector(up,t*(.5-2*off/a));bead(at,r)}
  if(t<.24&&b<2.2*t&&a>.6)rods.push([c.clone().addScaledVector(A,-a/2),c.clone().addScaledVector(A,a/2),t/2])}
 for(let p of props){
  for(let [g,[m]] of p.parts)part(g,m,0)
  if(p.board)for(let i=0;i<p.board.n;i++){let q=p.board.was,k=i*3;bead(at.set(q[k]-x-mid.x,q[k+1]-mid.y,q[k+2]-z-mid.z),.012)}
  for(let s of p.plates||[]){s.updateMatrix();part(s.geometry,s.matrix,y)}}
 return {beads,rods,far:Math.max(...beads.map(q=>hypot(q.x,q.y,q.z)+q.r))}}
// dx, dz: the way the car goes, at `speed`
function fell(hit,dx,dz,speed){
 let {props,light,mass,made,loud,lift=0,air=0}=hit,{x,z}=props.find(p=>p.kind===hit.kind)||props[0],y=groundAt(x,z),undo=[],top=0,reach=[1e9,-1e9,1e9,-1e9]
 for(let p of props)for(let [g,[m]] of p.parts){let a=g.attributes.position,v=new V3();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m);top=Math.max(top,v.y);reach=[Math.min(reach[0],v.x),Math.max(reach[1],v.x),Math.min(reach[2],v.z),Math.max(reach[3],v.z)]}}
 let pull=light?1:.2,mid=new V3(((reach[0]+reach[1])/2-x)*pull,top*(light?.45:.47),((reach[2]+reach[3])/2-z)*pull),{group,P}=build(props,x,y,z,mid)
 // out of the picture where it stood, off the collision grid, and its light out
 let solid9=[],lights=[]
 for(let i=Math.floor((x-1.5)/12);i<=Math.floor((x+1.5)/12);i++)for(let j=Math.floor((z-1.5)/12);j<=Math.floor((z+1.5)/12);j++)for(let o of grid.get(keyFor(i,j))||[])if(!o.wall&&!o.car&&!o.shore&&hypot((o.x+o.u)/2-x,(o.z+o.v)/2-z)<SAME&&hypot(o.u-o.x,o.v-o.z)<2.2&&!solid9.includes(o))solid9.push(o)
 solid9.forEach(offGrid)
 for(let i=lights9.length;i--;){let [X,Z,,p]=lights9[i];if(hypot((p?p.x:X)-x,(p?p.z:Z)-z)<SAME)lights.push(...lights9.splice(i,1))}
 for(let p of props){p.down=true;for(let part of p.parts){hollow(part);swap(p,part)}if(p.board)wipe(p.board);for(let s of p.plates||[])s.visible=false}
 if(props.some(p=>p.kind==='mast'))cut(x,z,undo)
 let {hero}=onfoot;if(walk&&(hero.beam?hypot(hero.beam.x-x,hero.beam.z-z)<SAME:/climb|hang|bar/.test(hero.mode)&&hypot(person.x-x,person.z-z)<1))onfoot.drop() // somebody else is at the wheel, and the player was up there
 // It falls the way it was hit, unless a house is in that way
 let long=top>1.5?top:0,way=Math.atan2(dx,dz),free=t=>[.55,.8,1].every(k=>!houseAt(x+sin(t)*long*k,z+cos(t)*long*k)),side=hash(x,z)<.5?1:-1
 way+=(long?[0,.35,-.35,.7,-.7,1.1,-1.1,1.6,-1.6,2.2,-2.2].find(t=>free(way+t*side))??0:0)*side
 let ux=sin(way),uz=cos(way),size=[reach[1]-reach[0],top,reach[3]-reach[2]].map(k=>Math.max(k,.2))
 let b={props,solid9,lights,undo,group,light,mass,made,loud,lift,air,x,z,r:Math.max(size[0],size[2])/2,pts:corners(P,light),...beadsOf(props,x,y,z,mid),p:new V3(x+mid.x,y+mid.y+.01,z+mid.z),q:new T.Quaternion(),v:new V3(),w:new V3(),
  inv:new V3(12/(size[1]**2+size[2]**2),12/(size[0]**2+size[2]**2),12/(size[0]**2+size[1]**2)).divideScalar(mass),t:0,calm:0,awake:true,thuds:0,with:0,met:-1,side:0,looked:null,wall:0,most:light?14:14/top} // most: how fast it can spin. A lamppost doesn't somersault
 let go=Math.min(speed,30)
 if(light){let k=between(1.05,1.35)*(mass>40?.8:1),off=clamp(((x-pos.x)*dz-(z-pos.z)*dx)/ours.half[0],-1,1),t=off*.3+between(-.65,.65)*(lift?1:.3);b.v.set((dx*cos(t)+dz*sin(t))*go*k,.6+go*between(.1,.2)*(lift||1),(dz*cos(t)-dx*sin(t))*go*k);b.w.set(dz,0,-dx).multiplyScalar(go*between(.35,.8)).addScaledVector(UP,between(-3,3))}
 else{ // pushed over slowly it falls away from the car. Hit fast, its foot is carried off and it comes down on the car, or behind it
  let slow=clamp((13-go)/6,.15,1),spin9=clamp(go*.8/Math.sqrt(top),.7,6)/Math.sqrt(top/2)*slow,slide=go*(top<3?.5:.22)*slow+spin9*mid.y*.8;b.w.set(uz,0,-ux).multiplyScalar(spin9);b.v.set(ux*slide,go*.02,uz*slide)}
 b.wall=walled(b);group.position.copy(b.p);S.add(group);sound(made,'hit',clamp(.3+speed/20,.4,1),b.p)
 if(down.length>=MOST){let far=down.reduce((k,o,i)=>hypot(o.p.x-x,o.p.z-z)>hypot(down[k].p.x-x,down[k].p.z-z)?i:k,0);raise(down[far],far)}
 down.push(b);return b}
const between=(a,b)=>a+Math.random()*(b-a)
function scrap(b,i){S.remove(b.group);b.group.traverse(o=>{if(o.geometry&&!o.userData.lent)o.geometry.dispose()});down.splice(i,1)}
function raise(b,i){ // stands again as if nothing had happened
 for(let [p,w] of b.undo)if(w.now&&!p.down){swap(p,w,w[1][0]);fill(w)}
 b.solid9.forEach(o=>{offGrid(o);onGrid(o)});lights9.push(...b.lights)
 for(let p of b.props){p.down=false;for(let part of p.parts){swap(p,part,part[1][0]);fill(part)}if(p.board)wipe(p.board,true);for(let s of p.plates||[])s.visible=true}
 scrap(b,i)}

// ---------------------------------------------------------------- falling, bouncing and lying still
const r_=new V3(),n_=new V3(),k_=new V3(),u_=new V3(),turnBack=new T.Quaternion(),spun=new T.Quaternion()
const turned9=(b,v)=>v.applyQuaternion(turnBack.copy(b.q).conjugate()).multiply(b.inv).applyQuaternion(b.q) // what a twist v does to its spin
const push=(b,r,n,j)=>{b.v.addScaledVector(n,j/b.mass);b.w.add(turned9(b,k_.crossVectors(r,n).multiplyScalar(j)))}
const give=(b,r,n)=>1/b.mass+turned9(b,k_.crossVectors(r,n)).cross(r).dot(n)
const floor=(b,x,z)=>as(b.p.y+.3,()=>footing(x,z))
// How far it is into something that stays where it is. What can be knocked over itself is flown over, and a parked car is met further down
const barred=(x,z,r)=>{let deep=0;local(x,z,r,o=>{if(o.car?.matrix)return false;let u=o.u-o.x,v=o.v-o.z,t=clamp(((x-o.x)*u+(z-o.z)*v)/(u*u+v*v||1),0,1),in_=r+o.r-hypot(x-o.x-t*u,z-o.z-t*v);if(in_>deep&&!at(o))deep=in_;return false});return deep}
const walled=b=>b.light?barred(b.p.x,b.p.z,b.r*.8):houseAt(b.p.x,b.p.z)?1:0
function move(b,dt){
 b.v.y-=G*dt;if(b.air&&b.v.y<0)b.v.multiplyScalar(Math.exp(-dt*b.air));b.p.addScaledVector(b.v,dt)
 let l=b.w.length();if(l>b.most){b.w.multiplyScalar(b.most/l);l=b.most}if(l>1e-5)b.q.premultiply(spun.setFromAxisAngle(k_.copy(b.w).divideScalar(l),l*dt)).normalize()
 let deep=0,touch=false
 for(let q of b.pts){
  r_.copy(q).applyQuaternion(b.q);let y=b.p.y+r_.y;if(y>b.top)continue
  let in_=floor(b,b.p.x+r_.x,b.p.z+r_.z)+.01-y;if(in_<=0)continue
  touch=true;deep=Math.max(deep,in_);u_.crossVectors(b.w,r_).add(b.v);let fall=-u_.y;if(fall<=0)continue
  let j=(1+(fall>1?.22:0))*fall/give(b,r_,UP);if(fall>1.6)thud(b,fall)
  push(b,r_,UP,j);u_.crossVectors(b.w,r_).add(b.v).setY(0);let slip=u_.length()
  if(slip>1e-4){n_.copy(u_).divideScalar(-slip);push(b,r_,n_,Math.min(GRIP*j,slip/give(b,r_,n_)))}}
 if(deep>.004)b.p.y+=deep*.35
 if(touch){let k=Math.exp(-dt*(b.light?1.4:2.2));b.v.x*=k;b.v.z*=k
  b.w.multiplyScalar(b.light?k:Math.exp(-dt*2.2*(1-.8*Math.abs(1-2*(b.q.x**2+b.q.z**2)))))} // what still stands tips over freely
 // Walls stop it. Something that stood close to one, further in than wall says, still gets away from there
 if(hypot(b.v.x,b.v.z)>.4){let in_=walled(b);if(in_>b.wall+.002){b.p.x-=b.v.x*dt;b.p.z-=b.v.z*dt;b.v.x*=-.3;b.v.z*=-.3}else b.wall=in_}
 return touch}
function thud(b,fall){
 if(b.t<(b.last??-1)+.12||b.thuds>7)return
 b.last=b.t;b.thuds++;let k=clamp(fall*Math.sqrt(b.mass)/60,.08,1);sound(b.made,'fall',.15+.85*k,b.p)}
// once a frame while the city is shown
function frame(dt){
 if(!out9&&motorCtx)listen()
 if(!down.length||!dt){lifts.fill(0);seen9=null;return}
 let cars=carsAbout(dt),{x,z}=walk?person:pos,n=Math.min(12,Math.ceil(dt*120)),h=dt/n;load.set(0,0,0);lifts.forEach((l,i)=>lifts[i]=l<.004?0:l*Math.exp(-dt*22))
 for(let i=down.length;i--;){
  let b=down[i];if(hypot(b.p.x-x,b.p.z-z)>AGAIN){raise(b,i);continue}
  // a thing at rest has nothing to do with a car that stands
  let about=null;for(let c of b.awake?[...cars,...parkedBy(b)]:cars)if((b.awake||c.moves)&&(b.p.x-c.m[12])**2+(b.p.z-c.m[14])**2<(c.reach+b.far)**2&&Math.abs(b.p.y-c.m[13]-.7)<b.far+c.o.high)(about??=[]).push(c)
  if(about?.[0].own&&b.rods.length)rollOver(b,about[0],dt)
  if(!b.awake&&!about)continue
  let touch=false;b.top=floor(b,b.p.x,b.p.z)+1.2 // corners well above the ground need no look at it
  for(let k=1;k<=n;k++){
   if(b.awake){b.t+=h;b.with=b.t-b.met<.2?Math.min(b.with+h,4):0;touch=move(b,h)||touch}
   for(let c of about||[]){let hard=meet(b,c,dt-k*h,h);if(hard>=0){touch=true;struck(b,c,hard)}}}
  if(!b.awake)continue
  // at rest once it has hardly moved for a while. Its speed won't tell, because corners that take turns at touching the ground tremble
  if(!touch&&b.t-b.met>.1||!b.lay||b.lay.p.distanceTo(b.p)>.02||b.lay.q.angleTo(b.q)>.03){b.calm=0;b.lay={p:b.p.clone(),q:b.q.clone()}}
  else if((b.calm+=dt)>.4){
   if(!b.light&&1-2*(b.q.x**2+b.q.z**2)>.8){b.calm=0;b.w.set(between(-.5,.5),0,between(-.5,.5))} // a post that has come off its foot doesn't stay up
   else b.awake=false}
  b.group.position.copy(b.p);b.group.quaternion.copy(b.q)}
 if(!walk&&(load.x||load.z))CITY.crash.held(load.x/ours.mass,load.z/ours.mass)}

// ---------------------------------------------------------------- against cars
// What has been knocked over stays solid: it bounces off a car, is pushed along, slides over the bonnet and the roof, and a
// wheel rolls over what is thin. For this a car is its outline from the side, as [along, up] over the bonnet and the roof to
// the tail, drawn out to its width. low is how far it is off the ground, ends how round its corners are in front and behind.
// bow is how far its nose and its tail bulge, slant how the windows lean in above the belt.
const outlines={golf:{W:.83,L:1.92,low:.2,belt:.92,high:1.42,slant:.36,ends:[.3,.3],bow:[.03,.02],R:WHEEL,line:[[-1.92,.74],[-1.67,.84],[-1.3,.89],[-.86,.94],[-.2,1.38],[0,1.4],[1.11,1.4],[1.34,1.37],[1.7,.95],[1.92,.78]]}}
function outlineOf(kind){
 if(outlines[kind])return outlines[kind]
 let d=FLEET[kind];if(!d)return outlines.golf
 if(kind==='sixty60')return outlines[kind]=CITY.sixty60.outline
 let [W,L]=d.half
 if(!d.side)return outlines[kind]={W:W-.02,L:L-.02,low:.3,belt:9,high:2.95,slant:0,ends:[.35,.25],bow:[.1,0],R:d.wheel,line:[[-4.45,1.1],[-4.25,1.95],[-4.05,2.41],[-3.7,2.75],[-2.1,2.79],[-1.95,2.94],[-.5,2.83],[-.2,2.68],[1.8,2.52],[4.1,2.48],[4.3,2.38],[4.45,2]]} // the bus
 let roof=d.rail.map(([z,y])=>[z,y+d.crown+.02]),[y2,z2]=d.tail.at(-1),high=Math.max(...roof.map(p=>p[1]))
 let line=[[-L,d.waist[0][1]-.02],...d.waist.filter(([z])=>z<d.cowl-.1).map(([z,y])=>[z,y+.02]),[d.cowl,d.belt+.02],...roof]
 if(d.cab)line.push([d.cab,d.belt+.1],[d.cab+.03,d.bed+.02],[L,d.bed+.02]);else line.push(...d.deck?[[d.deck,d.belt+.04]]:[],[z2-.03,y2],[L,y2-.18])
 return outlines[kind]={W:W-.02,L:L-.02,low:d.side[0][0]+.02,belt:d.belt,high,slant:Math.max(0,(W-d.roofW-.09)/(high-.05-d.belt)),ends:[d.cf,d.cr],bow:d.bow,R:d.wheel,line,
  bed:d.cab&&{from:d.cab+.1,to:L-.2,side:W-.2}}} // things can lie in the back of a bakkie
// Is a bead with radius r at x, y, z in a car, in the car's own axes? u, v, w is how it moves against the car. It goes out the
// way it came in, or else the shortest way: way9 says which. Returns how deep it is, or 0.
const way9=new V3(),HIT=.3
function inCar(o,x,y,z,r,u,v,w,dt){
 if(y+r<=o.low||y-r>=o.high)return 0
 let X=Math.abs(x),e=y-o.belt,W=o.W-(e>0?Math.min(e*2,.07)+e*o.slant:0),side=W+r-X;if(side<=0)return 0
 let i=z<0?0:1,c=o.ends[i],q=clamp((X-W+c)/c,0,.96),bent=(X/o.W)**2,cut=c*(1-Math.sqrt(1-q*q))+o.bow[i]*bent,nose=z+o.L-cut+r,tail=o.L-cut-z+r;if(nose<=0||tail<=0)return 0
 let {line,bed}=o,k=1;while(k<line.length-1&&line[k][0]<z)k++
 let [z0,y0]=line[k-1],[z1,y1]=line[k],m=(y1-y0)/(z1-z0),up=1/Math.sqrt(1+m*m),in_=bed&&z>bed.from&&y+r>o.line.at(-1)[1]&&y-r<o.belt
 if(in_&&X<bed.side&&z<bed.to){ // in the back of a bakkie the sides are met from within
  let s=X+r-bed.side,t=z+r-bed.to;if(s>0&&s>t){way9.set(-Math.sign(x),0,0);return s}if(t>0){way9.set(0,0,-1);return t}}
 let top=((in_&&(X>=bed.side||z>=bed.to)?o.belt:y0+m*(clamp(z,z0,z1)-z0)-.05*bent)-y)*up+r;if(top<=0)return 0
 let best=9,deep=0,s=Math.sign(x)||1,under=y+r-o.low,inner=X<W-.3&&nose>.4&&tail>.4&&y<.55
 let face=(d,speed,a,b,c)=>{let t=speed>HIT&&d/speed<1.7*dt?d/speed-9:d;if(t<best){best=t;deep=d;way9.set(a,b,c)}}
 let bend=Math.min(.85,q*.8+2*o.bow[i]*X/o.W**2),on=Math.sqrt(1-bend*bend)
 face(nose,w,s*bend,.1,-on);face(tail,-w,s*bend,.1,on);face(side,-u*s,s,.05,0);face(top,m*up*w-up*v,0,up,-m*up)
 if(inner)face(under,v,0,-1,0) // what the car has gone over stays below the floor
 return deep}
const hits=Array.from({length:12},()=>({r:new V3(),n:new V3(),deep:0,give:0,up:0,j:0})),load=new V3(),shift9=new V3()
// One step of one thing against one car: {o: its outline, m: its matrix, v: its speed, w: how fast it turns, own: the player's}.
// left: how much of the frame is still to come, because the car is already where it is at the end. Returns how hard it hit, or -1
function meet(b,{o,m,v,w,own},left,dt){
 let n=0,ox=m[12]-v.x*left,oy=m[13]-v.y*left,oz=m[14]-v.z*left
 for(let q of b.beads){
  r_.set(q.x,q.y,q.z).applyQuaternion(b.q)
  let X=b.p.x+r_.x-ox,Y=b.p.y+r_.y-oy,Z=b.p.z+r_.z-oz,x=X*m[0]+Y*m[1]+Z*m[2],z=X*m[8]+Y*m[9]+Z*m[10]
  if(Math.abs(x)>o.W+q.r||Math.abs(z)>o.L+q.r)continue
  u_.crossVectors(b.w,r_).add(b.v);let U=u_.x-v.x-w*Z,V=u_.y-v.y,Q=u_.z-v.z+w*X
  let deep=inCar(o,x,X*m[4]+Y*m[5]+Z*m[6],z,q.r,U*m[0]+V*m[1]+Q*m[2],U*m[4]+V*m[5]+Q*m[6],U*m[8]+V*m[9]+Q*m[10],dt);if(!deep)continue
  let h=hits[n];if(n===hits.length){h=hits.reduce((p,q)=>q.deep<p.deep?q:p);if(h.deep>deep)continue}else n++
  h.n.set(way9.x*m[0]+way9.y*m[4]+way9.z*m[8],way9.x*m[1]+way9.y*m[5]+way9.z*m[9],way9.x*m[2]+way9.y*m[6]+way9.z*m[10]).normalize()
  h.r.copy(r_).addScaledVector(h.n,-q.r);h.deep=deep;h.j=0}
 if(!n)return -1
 // what a moving car has carried along for a second goes off to the side it is on already, the harder the longer it has been there
 let X=b.p.x-ox,Y=b.p.y-oy,Z=b.p.z-oz,x=X*m[0]+Y*m[1]+Z*m[2],z=X*m[8]+Y*m[9]+Z*m[10],{bed}=o;if(!b.side||Math.abs(x)>.3)b.side=Math.sign(x)||(Math.random()<.5?-1:1)
 b.met=b.t;let lies=bed&&Math.abs(x)<bed.side&&z>bed.from&&z<bed.to,out=lies?0:b.side*9*clamp(b.with-1,0,3)*clamp(v.length()/4-.5,0,1)*dt;b.v.x+=m[0]*out;b.v.z+=m[2]*out
 let against=h=>{u_.crossVectors(b.w,h.r).add(b.v);let X=b.p.x+h.r.x-ox,Z=b.p.z+h.r.z-oz;u_.x-=v.x+w*Z;u_.y-=v.y;u_.z-=v.z-w*X;return u_},hard=0
 for(let i=0;i<n;i++){let h=hits[i],k=-against(h).dot(h.n);h.give=give(b,h.r,h.n);h.up=k>1.2?k*.25:0;hard=Math.max(hard,k)}
 for(let t=0;t<5;t++)for(let i=0;i<n;i++){let h=hits[i],j=Math.max(-h.j,(h.up-against(h).dot(h.n))/h.give);if(j){h.j+=j;push(b,h.r,h.n,j)}}
 let hooked=false;shift9.set(0,0,0)
 for(let i=0;i<n;i++){let h=hits[i]
  if(h.j>0){if((h.n.x*m[0]+h.n.z*m[2])*Math.sign(out)<-.5)hooked=true;against(h).addScaledVector(h.n,-u_.dot(h.n));let slip=u_.length();if(slip>1e-3){n_.copy(u_).divideScalar(-slip);push(b,h.r,n_,Math.min(.25*h.j,slip/give(b,h.r,n_)))}if(own)load.addScaledVector(h.n,-h.j)}
  let need=h.deep-.004-shift9.dot(h.n);if(need>0)shift9.addScaledVector(h.n,need)}
 if(hooked)b.v.y+=(G+6)*dt // it holds on to the side it has to leave: lift it off
 b.p.add(shift9);b.w.multiplyScalar(1-1.4*dt);let in_=walled(b)
 if(in_>b.wall+.002){let far=shift9.length();b.p.sub(shift9);b.p.y+=Math.min(.05,far*.25);b.v.set(b.v.x*.2,Math.max(b.v.y,Math.min(2.4,v.length()*.5)),b.v.z*.2)} // between a car and a wall there is only one way to go: up and over, as fast as the car comes
 else b.wall=in_
 return hard}
// The cars that something could run into, as meet() takes them: the player's, empty or not, the traffic and whoever else drives there
let seen9=null
const own9=new T.Matrix4(),known9=new WeakMap(),asOne=q=>{let c=known9.get(q);if(c?.m!==q.matrix){let o=outlineOf(q.kind);known9.set(q,c={o,m:q.matrix,v:new V3(),w:0,own:false,moves:false,reach:o.L+.4})}return c}
function carsAbout(dt){
 car.updateMatrix();own9.multiplyMatrices(rig.matrix,car.matrix)
 let m=own9.elements,was=seen9,v=new V3(),w=0;seen9={ours,a,x:m[12],y:m[13],z:m[14]}
 if(was?.ours===ours&&hypot(m[12]-was.x,m[14]-was.z)<1+60*dt){v.set(m[12]-was.x,m[13]-was.y,m[14]-was.z).divideScalar(dt);w=Math.atan2(sin(a-was.a),cos(a-was.a))/dt}
 let list=[{o:outlineOf(ours.kind),m,v,w,own:true}],add=q=>{let c=asOne(q);c.v.set((q.speed||0)*sin(q.r),0,(q.speed||0)*cos(q.r));list.push(c)},{x,z}=walk?person:pos
 for(let q of nearbyCars)if(q.matrix)add(q)
 for(let q of vehicles){let d=(q.x-x)**2+(q.z-z)**2;if(q.matrix&&d<8100&&d>=900&&!nearbyCars.includes(q))add(q)} // nearbyCars has them up to 30 m
 for(let c of list){let go=c.v.length();c.moves=go>.02||Math.abs(c.w)>.01;c.reach=c.o.L+.4+go*dt}
 return list}
// and those that are parked near b. They are looked up by their sides on the collision grid, again once it has moved on a bit
function parkedBy(b){
 let {looked:q}=b;if(q&&b.t<q.t+1&&(b.p.x-q.x)**2+(b.p.z-q.z)**2<6)return q.cars
 let found=new Set();local(b.p.x,b.p.z,b.far+3,o=>{if(o.car?.matrix)found.add(o.car);return false})
 return (b.looked={t:b.t,x:b.p.x,z:b.p.z,cars:[...found].map(asOne)}).cars}
// Something has hit a car, or a car something, at `hard` m/s. Light things are knocked aside, or the car would push them along for ever.
function struck(b,{m,moves},hard){
 if(!b.awake){b.awake=true;b.calm=0}
 if(hard<1||b.t<(b.bang??-1)+.15)return
 b.bang=b.t;b.thuds=0;sound(b.made,'hit',clamp(hard/18,.12,.75),b.p);if(!b.light||hard<3||!moves)return
 let k=hard*between(.06,.3)*(b.lift?1.4:1)*(Math.sign((b.p.x-m[12])*m[0]+(b.p.z-m[14])*m[2])||1)
 b.v.x+=m[0]*k;b.v.z+=m[2]*k;b.v.y+=hard*between(.04,.1)*(b.lift||1);b.w.y+=between(-2,2)}
// The player's wheels roll over what is thin and lies low. lifts: how high each of them stands on something, for stand() in index.html
const lifts=new Float32Array(4),from9=new V3(),to9=new V3()
function rollOver(b,{o,m,v},dt){
 let {track,axles}=ours,back=(v.x*m[8]+v.y*m[9]+v.z*m[10])*dt,own=q=>{let X=q.x-m[12],Y=q.y-m[13],Z=q.z-m[14];return q.set(X*m[0]+Y*m[1]+Z*m[2],X*m[4]+Y*m[5]+Z*m[6],X*m[8]+Y*m[9]+Z*m[10])},on=0
 for(let [A,B,r] of b.rods){
  let p=own(from9.copy(A).applyQuaternion(b.q).add(b.p)),q=own(to9.copy(B).applyQuaternion(b.q).add(b.p)),dx=q.x-p.x,dz=q.z-p.z
  if(Math.min(p.y,q.y)+r>.3)continue
  for(let i=0;i<4;i++){
   let x=i%2?track:-track,z=axles[i>>1],t=clamp(Math.abs(dx)>.2?(x-p.x)/dx:(z-p.z)/(dz||1),0,1);if(Math.abs(p.x+t*dx-x)>.09+r)continue
   let high=p.y+t*(q.y-p.y)+r;if(high<r/2||high>.3)continue;high=Math.min(high,2*r+.02) // pressed down on the ground
   let d=p.z+t*dz-z,e=d+back,off=d*e<0?0:Math.min(Math.abs(d),Math.abs(e));if(off>=o.R)continue
   let lift=high-o.R+Math.sqrt(o.R**2-off*off);if(lift<=0)continue
   on|=1<<i;lifts[i]=Math.max(lifts[i],lift)
   let go=Math.abs(back)/dt;if(b.under>>i&1||go<.6)continue // a wheel has just come on to it
   CITY.crash.jolt(clamp(high*go*.05,.01,.09));CITY.carSounds?.land(1.5+go*high*1.6);sound(b.made,'fall',clamp(go/40,.08,.4),b.p)
   b.awake=true;b.calm=0;b.v.x+=v.x*.07;b.v.z+=v.z*.07;b.v.y+=.3+go*.03;b.w.y+=between(-1,1)*Math.min(1.5,go*.15)}}
 b.under=on}

// ---------------------------------------------------------------- sound
// Recordings from city/knock-data.js: [material, speed, loudness]. Played slower, a thing sounds bigger and longer. Steel is
// damped after a moment, because a post in the ground or on tar doesn't ring on like a bell. hit is
// the car running into it, fall is what comes down on the ground.
const MADE={
 pole:{hit:[['steel',.72,1],['low',.8,.8]],fall:[['steel',.86,.8],['sheet',.75,.4],['low',.95,.6]]}, // tall, thick and hollow
 post:{hit:[['steel',1.3,.5],['sheet',1,.6]],fall:[['steel',1.5,.35],['sheet',1.15,.6]]},
 drum:{hit:[['tin',.72,.9],['low',1.15,.5]],fall:[['tin',.85,.7],['sheet',.9,.3]]},
 bench:{hit:[['wood',.85,1],['crack',.9,.35]],fall:[['wood',1,.9],['knock',.7,.4]]},
 timber:{hit:[['crack',.55,1],['wood',.6,.9]],fall:[['wood',.55,1],['low',.7,.7],['crack',.7,.3]]},
 table:{hit:[['knock',.7,.8],['wood',1.1,.6]],fall:[['knock',.8,.8],['wood',1.2,.4]]},
 chair:{hit:[['knock',1,.8]],fall:[['knock',1.15,.7]]},
 shade:{hit:[['cloth',.9,.9],['knock',1.35,.5]],fall:[['cloth',1,.6],['knock',1.5,.35]]},
 // a parked car that is broken into, see city/breakin.js: the strip of steel slides along the glass, taps the lock, and it gives
 lock:{slide:[['cloth',2.2,.6]],pick:[['tin',3.3,.6],['crack',1.9,.2]],gives:[['crack',1.4,.8],['tin',1.5,.8]]},
 door:{opens:[['knock',1.3,.8],['sheet',1.5,.8]],shuts:[['sheet',.9,1],['low',1.3,1]]}}
const takes9={},VOICES=18
let out9=null,playing9=0,rung={}
function listen(){ // once there is a sound card to play on, which is after the first key press
 out9=motorCtx.createDynamicsCompressor();out9.threshold.value=-12;out9.ratio.value=6;out9.attack.value=.002;out9.release.value=.16;out9.connect(motorCtx.destination)
 for(let k in CITY.knocks)for(let text of CITY.knocks[k])motorCtx.decodeAudioData(Uint8Array.from(atob(text),c=>c.charCodeAt(0)).buffer).then(b=>{
  let d=b.getChannelData(0),from=d.findIndex(v=>Math.abs(v)>.02);(takes9[k]??=[]).push([b,Math.max(0,from/b.sampleRate-.002)]) // MP3 begins with a little silence
 }).catch(()=>console.warn('Could not load the sound of '+k))}
function sound(made,part,loud,at){
 let set=motor9.value/65,now=performance.now();if(!out9||muted||paused||!set||motorCtx.state!=='running'||now-(rung[made]||0)<45)return
 rung[made]=now;let ear=walk?person:pos,far=1/(1+.06*hypot(ear.x-at.x,ear.z-at.z)),same=between(.93,1.07)
 for(let [k,speed,much] of MADE[made][part]){
  let list=takes9[k];if(!list||playing9>=VOICES)continue
  let [b,from]=list[Math.floor(Math.random()*list.length)],s=motorCtx.createBufferSource(),g=motorCtx.createGain()
  s.buffer=b;s.playbackRate.value=speed*same;g.gain.value=.75*much*loud*far*set;if(k==='steel')g.gain.setTargetAtTime(0,motorCtx.currentTime+.3,.5);s.connect(g).connect(out9);playing9++;s.onended=()=>{playing9--;g.disconnect()};s.start(0,from)}}

add(knockables.splice(0))
// one recording on its own, for the player's own hands and feet: a shoe on a rung. It rings on for so many seconds
function tap(k,speed,loud,rings=9){
 if(!out9&&motorCtx)listen();let list=takes9[k];if(!list||muted||paused||motorCtx.state!=='running'||playing9>=VOICES)return
 let [b,from]=list[Math.floor(Math.random()*list.length)],s=motorCtx.createBufferSource(),g=motorCtx.createGain(),now=motorCtx.currentTime
 s.buffer=b;s.playbackRate.value=speed*between(.95,1.05);g.gain.value=loud*between(.85,1.15);g.gain.setTargetAtTime(0,now+rings,.025);s.connect(g).connect(out9);playing9++;s.onended=()=>{playing9--;g.disconnect()};s.start(0,from,rings+.25)}
CITY.knock={KINDS,add,remove,at,fell,frame,down,tap,lifts,sound,near(x,z,r){let l=[];around(x,z,r,p=>l.push(p));return l}}
}
