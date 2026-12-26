'use strict'
// ---------------------------------------------------------------- the player as others see them
// The body that the player sees of themselves hangs from their eyes (poseBody in index.html). From outside that makes a
// long neck without a face. So wherever the picture is taken from somewhere else, this figure takes its place: a whole
// person with a skeleton of 65 bones, in the pose of the fifteen joints in onfoot.body.q and with the same hands.
// It also sits at the wheel of the car, seen from outside and from its own eyes. tools/people/hero.py made its shape
// and its pictures, in hero-look-data.js.
//
// CITY.heroLook shows it by itself in every frame in which the camera is more than NEAR metres from the eyes that
// onfoot.hands() drew the body for, and hides that body. A move that draws the player in a way of its own sets
// `covered`. `root` is the figure; whether it is `visible` is decided here, once a frame.
CITY.heroLook=(()=>{
const NEAR=.3,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion()
const angle=t=>Math.atan2(sin(t),cos(t)),toward=(from,to,dt,k)=>from+(to-from)*(1-Math.exp(-dt*k))

// ---------------------------------------------------------------- the skeleton
// BONES and the places of the joints come with the shape. In metres, x to the player's left, y up and z ahead. Each limb
// turns about itself a little in every bone, and shoulders, elbows and knees have one half way, so that they bend round.
function skeleton(BONES,joints){
 const AT={},r={};BONES.forEach((b,i)=>AT[b]=i);for(let k in joints)r[k]=V(...joints[k])
 r.pelvis=r.hipR.clone().add(r.hipL).multiplyScalar(.5);r.mid=r.shoulderR.clone().add(r.shoulderL).multiplyScalar(.5).add(V(0,.03,0)) // where q[1] is
 const starts={clav:'clav',shoulder:'shoulder',upper1:'shoulder',upper2:'shoulder',elbow:'elbow',fore1:'elbow',fore2:'elbow',hand:'wrist',thigh1:'hip',thigh2:'hip',knee:'knee',shin:'knee',foot:'ankle',toe:'ball'}
 const turn=BONES.map(Q),at=BONES.map(()=>V()),from=BONES.map(b=>{let s=b.slice(-1),n=b.slice(0,-1);return r[b]||r[starts[n]+s]||r[n+s]})
 const X=V(),Y=V(),Z=V(),M=new T.Matrix4(),t1=V(),t2=V(),q1=Q(),q2=Q(),q3=Q()
 // a turn whose y lies along one direction, with x as near to another as can be
 const frame=(o,y,x)=>{Y.copy(y).normalize();X.copy(x).addScaledVector(Y,-x.dot(Y)).normalize();Z.crossVectors(X,Y);return o.setFromRotationMatrix(M.makeBasis(X,Y,Z))}
 const back=(y,x)=>frame(Q(),y,x).invert(),sub=(a,b)=>V().subVectors(a,b),near=x=>Math.atan2(sin(x),cos(x))
 // how far b is turned about the line a, compared with c
 const twist=(b,c,a)=>{q1.copy(c).invert().premultiply(b);return 2*Math.atan2(q1.x*a.x+q1.y*a.y+q1.z*a.z,q1.w)}
 const swing=(o,parent,rest,to)=>{t1.copy(rest).applyQuaternion(parent);return o.setFromUnitVectors(t1,to).multiply(parent)}
 const spin=(o,a,angle)=>o.premultiply(q2.setFromAxisAngle(a,angle))
 const up=sub(r.mid,r.pelvis),R={trunk:back(up,sub(r.hipL,r.hipR)),chest:back(up,sub(r.shoulderL,r.shoulderR))}
 const sides=['R','L'].map((s,i)=>{
  let k=i?1:-1,a=sub(r['elbow'+s],r['shoulder'+s]),b=sub(r['wrist'+s],r['elbow'+s]),h=V().crossVectors(a,b).normalize(),t=sub(r['knee'+s],r['hip'+s]),d=sub(r['ankle'+s],r['knee'+s]),x=V(1,0,0)
  let fingers=sub(r['f31'+s],r['wrist'+s]),across=sub(r['f51'+s],r['f21'+s]).multiplyScalar(k),toe=sub(r['ball'+s],r['ankle'+s]);toe.y=0
  Z.copy(fingers).normalize();X.copy(across).addScaledVector(Z,-across.dot(Z)).normalize();Y.crossVectors(Z,X);let hand=Q().setFromRotationMatrix(M.makeBasis(X,Y,Z)).invert()
  Z.copy(toe).normalize();Y.set(0,1,0);X.crossVectors(Y,Z);let foot=Q().setFromRotationMatrix(M.makeBasis(X,Y,Z)).invert()
  return{s,k,A:a.length(),B:b.length(),a:a.clone().normalize(),clav:sub(r['shoulder'+s],r['clav'+s]).normalize(),upper:back(a,h),fore:back(b,h),hand,T:t.length(),D:d.length(),t:t.clone().normalize(),thigh:back(t,x),shin:back(d,x),foot,
   fingers:[1,2,3,4,5].map(f=>[1,2,3].map(n=>sub(r[`f${f}${n+1}${s}`],r[`f${f}${n}${s}`]).normalize())),n:b=>AT[b+s]}})
 // two bones from a to b that bend towards the pole. What is out of reach makes them longer
 const bend=(a,b,A,B,pole,out)=>{
  let to=t1.subVectors(b,a),d=to.length(),k=Math.max(1,d/(A+B));to.divideScalar(d||1);A*=k;B*=k;d=Math.max(d,Math.abs(A-B)+.02)
  let along=(A*A-B*B+d*d)/(2*d),off=Math.sqrt(Math.max(0,A*A-along*along));pole.addScaledVector(to,-pole.dot(to)).normalize();out.copy(a).addScaledVector(to,along).addScaledVector(pole,off)}
 const chest=Q(),pelvis=Q(),shoulder=V(),elbow=V(),wrist=V(),pole=V(),dir=V(),hinge=V(),knee=V(),ankle=V(),gap=V(),shift=V(),tmp=V(),hip=V()
 // q: the joints. lies: how the feet lie, left and right. hands: left and right {at: the wrist, turn, fingers: a direction for
 // each of the three parts of five fingers, thumb first}. head: its turn. loose: the body hangs from its hands
 function pose({q,lies,hands,head,loose}){
  shift.set(0,0,0);frame(chest,t2.subVectors(q[1],q[0]),dir.subVectors(q[12],q[9])).multiply(R.chest)
  if(loose){ // what the arms can't reach, the whole body goes up by
   let n=0;sides.forEach((o,i)=>{let h=hands[1-i];tmp.copy(r['shoulder'+o.s]).sub(r.mid).applyQuaternion(chest).add(q[1]);gap.subVectors(h.at,tmp);let d=gap.length(),most=o.A+o.B+.05;if(d>most){shift.addScaledVector(gap,(d-most)/d);n++}});if(n)shift.divideScalar(n)}
  // trunk
  frame(pelvis,t2.subVectors(q[1],q[0]),dir.subVectors(q[6],q[3])).multiply(R.trunk)
  let base=at[AT.pelvis].copy(q[0]).add(shift);turn[AT.pelvis].copy(pelvis)
  let chain=['pelvis','spine1','spine2','chest'];for(let i=1;i<4;i++){turn[AT[chain[i]]].copy(pelvis).slerp(chest,i/3);at[AT[chain[i]]].copy(r[chain[i]]).sub(r[chain[i-1]]).applyQuaternion(turn[AT[chain[i-1]]]).add(at[AT[chain[i-1]]])}
  gap.copy(r.mid).sub(r.chest).applyQuaternion(chest).add(at[AT.chest]).sub(q[1]).sub(shift);for(let i=1;i<4;i++)at[AT[chain[i]]].addScaledVector(gap,-i/3)
  const onChest=(o,point)=>o.copy(point).sub(r.chest).applyQuaternion(chest).add(at[AT.chest])
  // neck and head
  onChest(at[AT.neck1],r.neck1);turn[AT.neck1].copy(chest).slerp(head,.3);turn[AT.neck2].copy(chest).slerp(head,.65);turn[AT.head].copy(head)
  at[AT.neck2].copy(r.neck2).sub(r.neck1).applyQuaternion(turn[AT.neck1]).add(at[AT.neck1]);at[AT.head].copy(r.head).sub(r.neck2).applyQuaternion(turn[AT.neck2]).add(at[AT.neck2])
  sides.forEach((o,i)=>{
   let {s,k,n}=o,hand=hands[1-i],j=i?12:9,game=q[j+1]
   // the shoulder goes up and forward with the arm
   dir.subVectors(game,q[j]).normalize().applyQuaternion(q2.copy(chest).invert());let high=ease((dir.y+.35)/1.35)
   shoulder.copy(r['shoulder'+s]);shoulder.x-=k*.022*high;shoulder.y+=.058*high;shoulder.z+=.03*Math.max(0,dir.z)*(1-high);onChest(shoulder,tmp.copy(shoulder))
   wrist.copy(hand.at);gap.subVectors(wrist,shoulder);{let d=gap.length(),over=d-(o.A+o.B-.004);if(over>0)shoulder.addScaledVector(gap,Math.min(over,.03)/d)}
   pole.subVectors(game,shoulder);bend(shoulder,wrist,o.A,o.B,pole,elbow)
   let clav=turn[n('clav')];onChest(at[n('clav')],r['clav'+s]);swing(clav,chest,o.clav,dir.subVectors(shoulder,at[n('clav')]).normalize())
   dir.subVectors(elbow,shoulder).normalize();hinge.crossVectors(pole,dir).normalize()
   let u1=turn[n('upper1')],u2=turn[n('upper2')];frame(u2,dir,hinge).multiply(o.upper);swing(u1,clav,o.a,dir);let t=near(twist(u2,u1,dir));spin(u1,dir,t*.4)
   turn[n('shoulder')].copy(clav).slerp(u1,.5);for(let b of ['shoulder','upper1','upper2'])at[n(b)].copy(shoulder)
   dir.subVectors(wrist,elbow).normalize();let f1=turn[n('fore1')],f2=turn[n('fore2')],h=turn[n('hand')];frame(f1,dir,hinge).multiply(o.fore);h.copy(hand.turn).multiply(o.hand)
   t=near(twist(h,f1,dir));f2.copy(f1);spin(f2,dir,t*.62);turn[n('elbow')].copy(u2).slerp(f1,.5);spin(f1,dir,t*.18)
   for(let b of ['elbow','fore1','fore2'])at[n(b)].copy(elbow);at[n('hand')].copy(wrist)
   for(let f=0;f<5;f++){let was=h,place=tmp.copy(r[`f${f+1}1${s}`]).sub(r['wrist'+s]).applyQuaternion(h).add(wrist)
    for(let m=0;m<3;m++){let b=n(`f${f+1}${m+1}`);at[b].copy(place);swing(turn[b],was,o.fingers[f][m],hand.fingers[f][m]);was=turn[b];place.add(t2.copy(r[`f${f+1}${m+2}${s}`]).sub(r[`f${f+1}${m+1}${s}`]).applyQuaternion(was))}}
   // the leg
   j=i?6:3;hip.copy(r['hip'+s]).sub(r.pelvis).applyQuaternion(pelvis).add(base);ankle.copy(q[j+2]).add(shift);pole.copy(q[j+1]).add(shift).sub(hip);bend(hip,ankle,o.T,o.D,pole,knee)
   dir.subVectors(knee,hip).normalize();hinge.crossVectors(pole,dir).normalize();let h1=turn[n('thigh1')],h2=turn[n('thigh2')],shin=turn[n('shin')]
   frame(h2,dir,hinge).multiply(o.thigh);swing(h1,pelvis,o.t,dir);spin(h1,dir,near(twist(h2,h1,dir))*.45);at[n('thigh1')].copy(hip);at[n('thigh2')].copy(hip)
   dir.subVectors(ankle,knee).normalize();frame(shin,dir,hinge).multiply(o.shin);turn[n('knee')].copy(h2).slerp(shin,.5);at[n('knee')].copy(knee);at[n('shin')].copy(knee)
   let foot=turn[n('foot')].copy(lies[1-i]).multiply(o.foot);at[n('foot')].copy(ankle);turn[n('toe')].copy(foot);at[n('toe')].copy(r['ball'+s]).sub(r['ankle'+s]).applyQuaternion(foot).add(ankle)})}
 const bones=BONES.map(()=>{let b=new T.Bone();b.matrixAutoUpdate=false;return b}),still=from.map(p=>new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z))
 // where each thumb starts, in the frame of its hand, and how long its parts are
 const thumbs=sides.map(({s,hand})=>({at:sub(r['f11'+s],r['wrist'+s]).applyQuaternion(hand),long:[1,2,3].map(n=>r[`f1${n+1}${s}`].distanceTo(r[`f1${n}${s}`]))}))
 // the bones are given relative to o, which keeps them exact far from the middle of the map
 return{AT,frame,pose,bend,thumbs,skeleton:new T.Skeleton(bones,still),wear(o){bones.forEach((b,i)=>b.matrixWorld.makeRotationFromQuaternion(turn[i]).setPosition(tmp.copy(at[i]).sub(o)))}}}

// ---------------------------------------------------------------- shape and surface
// The colours are one picture for everything. How rough each place is and how much of the sky it sees come with the corners.
const clear={value:2},surface=new T.MeshStandardMaterial({side:T.DoubleSide,envMap:env,envMapIntensity:.5,normalScale:new T.Vector2(1,-1)})
surface.onBeforeCompile=s=>{
 s.uniforms.towardSun={value:sunDir};s.uniforms.clear=clear
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 shade;varying vec2 vShade;uniform vec3 towardSun;uniform float clear;').replace('#include <begin_vertex>','#include <begin_vertex>\nvShade=shade;')
  // its own shadow is far too coarse to fall on itself, so on foot it looks for shade two metres up towards the sun
  .replace('#include <shadowmap_vertex>',T.ShaderChunk.shadowmap_vertex.replace(/shadowWorldPosition = worldPosition \+/g,'shadowWorldPosition = worldPosition + vec4(towardSun*clear,0.) +'))
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vShade;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vShade.y;')
  // along its outline a sliver of what faces away can show. Lit from the inside, as cloth is, that would be a dotted line
  .replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ?','gl_FrontFacing||dot(normalize(vNormal),normalize(vViewPosition))>-.3 ?'))
  // in folds and under the chin it is darker, on skin with some red left
  .replace('#include <aomap_fragment>',`{float a=vShade.x,skin=step(abs(vShade.y-.56),.004);vec3 deep=pow(vec3(a),mix(vec3(1.),vec3(.86,.98,1.03),skin));
   reflectedLight.indirectDiffuse*=deep;reflectedLight.indirectSpecular*=a;reflectedLight.directDiffuse*=clamp(deep*1.7,0.,1.);reflectedLight.directSpecular*=clamp(a*1.5,0.,1.);}`)
 CITY.look.flesh(s,'abs(vShade.y-.56)<.004')}
// Short twists of hair, each a bent little bar that turns about itself and ends blunt. at, to, out: where it grows, where it
// points and which way is out of the head
function twists({at,to,out,long},cell,small){
 const n=long.length,R=small?[0,.72]:[0,.42,.84],S_=small?4:5,per=R.length*S_+1,o={position:new Float32Array(n*per*3),normal:new Float32Array(n*per*3),uv:new Float32Array(n*per*2),shade:new Float32Array(n*per*2)},index=[]
 let seed=5;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,p=V(),d=V(),w=V(),a=V(),b=V(),bend=V(),q=V(),m=V()
 const put=(v,u,t)=>{m.normalize();o.position.set([q.x,q.y,q.z],v*3);o.normal.set([m.x,m.y,m.z],v*3);o.uv.set([(cell[0]+2+u*(cell[2]-4))/2048,(cell[1]+3+t*(cell[3]-6))/2048],v*2);o.shade.set([.22+.78*t,.6],v*2)}
 for(let i=0;i<n;i++){
  let l=long[i],v=i*per;p.fromArray(at,i*3);d.fromArray(to,i*3).normalize();w.fromArray(out,i*3)
  a.set(rnd()-.5,rnd()-.5,rnd()-.5).cross(d).normalize();b.crossVectors(d,a);bend.copy(a).multiplyScalar((rnd()-.1)*.8*l);let thick=.0041*(.84+.34*rnd())*(small?1.1:1),turn=rnd()*6,wind=(rnd()<.5?-1:1)*(.9+.8*rnd())
  R.forEach((t,k)=>{for(let j=0;j<S_;j++){let g=turn+wind*t+j*2*PI/S_
   m.copy(a).multiplyScalar(cos(g)).addScaledVector(b,sin(g));q.copy(p).addScaledVector(d,l*t).addScaledVector(bend,t*t).addScaledVector(m,thick*(t?t>.7?.88:1.08:.92));m.multiplyScalar(.8).addScaledVector(d,t>.7?.5:0).addScaledVector(w,.4+.25*t);put(v+k*S_+j,j%2?.8:.2,t)
   if(k){let c=v+k*S_+j,e=v+k*S_+(j+1)%S_;index.push(c-S_,e-S_,c,e-S_,e,c)}}})
  q.copy(p).addScaledVector(d,l+thick*.12).add(bend);m.copy(d).add(w);put(v+per-1,.5,1);for(let j=0;j<S_;j++)index.push(v+per-1-S_+j,v+per-1-S_+(j+1)%S_,v+per-1)}
 return{...o,index,count:n*per}}
// The finger joints of the hands in index.html, straight: a direction for each part, thumb first
const FINGERS=[[[-.0230,-.009,.022],[-.0480,-.013,.056],[-.0640,-.014,.086],[-.0715,-.015,.111]],[[-.0315,.001,.090],[-.0365,.003,.134],[-.0385,.001,.160],[-.0392,-.002,.181]],[[-.0105,.003,.094],[-.0118,.005,.143],[-.0122,.003,.172],[-.0123,0,.195]],[[.0105,.002,.091],[.0132,.004,.136],[.0146,.002,.163],[.0152,-.001,.185]],[[.0300,-.002,.083],[.0366,0,.117],[.0396,-.002,.138],[.0412,-.004,.156]]].map(f=>[0,1,2].map(m=>V(...f[m+1]).sub(V(...f[m])).normalize()))
const root=new T.Group();root.name='hero';root.visible=false
let rig=null,mesh=null,parts=null
async function load(){
 let P=HERO_PACK,small=CITY.small,raw=new Uint8Array(await new Response(new Blob([bytesOf(P.geo)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),o=0
 // rows are stored as steps from the one before, wide numbers as a low and a high byte (as PEOPLE_PACK)
 let ints=(k,n,wide)=>{let out=new Uint16Array(n*k),w=n*k;for(let c=0;c<k;c++)for(let j=0,v=0;j<n;j++){let i=o+c*n+j,d=raw[i];if(wide){d|=raw[i+w]<<8;d=d&1?-(d>>1)-1:d>>1}v=v+d&(wide?65535:255);out[j*k+c]=v}o+=w*(wide?2:1);return out}
 let N=P.corners,H=P.twists,place=v=>v/65535*2.2-1,way=v=>(v>127?v-256:v)/127,list=(k,n,wide,f)=>Float32Array.from(ints(k,n,wide),f)
 let position=list(3,N,true,place),normal=list(3,N,false,way),uv=list(2,N,true,v=>v/65535),bone=ints(4,N),by=ints(4,N),shade=list(2,N,false,v=>v/255),index=ints(1,P.ends.at(-1),true)
 rig=skeleton(P.bones,P.joints);let hair=twists({at:list(3,H,true,place),to:list(3,H,false,way),out:list(3,H,false,way),long:list(1,H,false,v=>v/1e4)},P.cells.twist,small)
 // all in one: clothes, arms and hands, the head with its hair, and last the glasses, so that a shorter list leaves some out
 let all=N+hair.count,g=new T.BufferGeometry(),both=(a,b,k)=>{let c=new Float32Array(all*k);c.set(a);c.set(b,N*k);return c},head=rig.AT.head
 for(let [name,a,k] of [['position',position,3],['normal',normal,3],['uv',uv,2],['shade',shade,2]])g.setAttribute(name,new T.BufferAttribute(both(a,hair[name],k),k))
 let bones=new Uint8Array(all*4),weigh=new Uint8Array(all*4);bones.set(bone);weigh.set(by);for(let i=N;i<all;i++){bones[i*4]=head;weigh[i*4]=255}
 g.setAttribute('skinIndex',new T.BufferAttribute(bones,4));g.setAttribute('skinWeight',new T.BufferAttribute(weigh,4,true))
 let [clothes,arms_,head_,end]=P.ends,ix=new Uint16Array(end+hair.index.length);ix.set(index.subarray(0,head_));ix.set(hair.index.map(i=>i+N),head_);ix.set(index.subarray(head_),head_+hair.index.length);g.setIndex(new T.BufferAttribute(ix,1))
 parts={inside:arms_,bare:head_+hair.index.length,all:ix.length}
 let [colour,relief]=await Promise.all(P.tex.map(async url=>{let i=new Image();i.src=url;await i.decode();return CITY.halved(i)}))
 let map=new T.Texture(colour);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 // the slopes across and up lie side by side in grey
 let h=relief.height,cv=document.createElement('canvas');cv.width=2*h;cv.height=h;let c=cv.getContext('2d',{willReadFrequently:true});c.drawImage(relief,0,0);let from=c.getImageData(0,0,2*h,h).data,to=new Uint8Array(h*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<h;x++){let i=(y*h+x)*4,k=(y*2*h+x)*4,a=from[k]/127.5-1,b=from[k+h*4]/127.5-1;to[i]=from[k];to[i+1]=from[k+h*4];to[i+2]=127.5+127.5*Math.sqrt(Math.max(0,1-a*a-b*b));to[i+3]=255}
 let slopes=new T.DataTexture(to,h,h);slopes.minFilter=T.LinearMipmapLinearFilter;slopes.magFilter=T.LinearFilter;slopes.generateMipmaps=true;slopes.anisotropy=4
 for(let t of [map,slopes]){t.flipY=false;t.needsUpdate=true};if(small)CITY.drawnOnce(map)
 surface.map=map;surface.normalMap=slopes
 mesh=new T.SkinnedMesh(g,surface);mesh.bindMode='detached';mesh.bind(rig.skeleton,new T.Matrix4());mesh.frustumCulled=false;mesh.receiveShadow=true
 root.add(mesh);for(let q of [root,mesh]){q.userData.still=q.userData.moves=true;q.userData.solid=false}
 P.geo=P.tex=null}
const loading=isGL?load().catch(e=>{console.warn('The player could not be loaded',e);mesh=null}):null
driver.add(root)

// ---------------------------------------------------------------- in the car
// Everything in the space of `driver`, where ahead is -z. The eyes come to lie where the view from the seat has them.
// The trunk turns and leans from the hips, and takes the shoulders and the head along.
const joints=Array.from({length:15},()=>V()),AROUND=Q().setFromAxisAngle(V(0,1,0),PI),TILTED=Q().setFromAxisAngle(V(1,0,0),TILT),HUB=V(...COLUMN),spot=V(),turned=Q(),bent=Q()
const seated={q:joints,lies:[],hands:[],head:Q()}
{let lies=(x,y,z)=>{let to=V(x,y,z).normalize(),side=V(0,1,0).cross(to).normalize();return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(side,V().crossVectors(to,side),to))}
 // the left foot beside the clutch, the right one on the accelerator
 joints[0].set(...HIPS);for(let [s,j,x] of [[1,3,.435],[-1,6,.235]]){joints[j].set(.34+s*.11,HIPS[1],HIPS[2]);joints[j+1].set(.34+s*.13,.66,-.1);joints[j+2].set(x,.435,-.475)}
 seated.lies=[lies(-.12,.34,-1),lies(.05,.48,-1)]}
// The hands close round the rim, which lies across the roots of the fingers, and open on the way to a new grip.
// Where a hand is on the rim, x points out from the hub, y along the rim and z to the driver.
const F=V(),X_=V(),Y_=V(),M_=new T.Matrix4(),knuckle=V(),middle=V(),tip=V(),along=V(),way=V(),CLOSED=[[.8,1.45,.95],[[.4,.2],[.35,-.1],[.25,-.1]]],OPEN=[[.3,.4,.25],[[.1,.2],[.1,0],[.1,0]]]
const grips=arms.map(m=>[CLOSED,OPEN].map(bends=>FINGERS.map((f,k)=>{
 let q=Q(),e=new T.Euler();return f.map((d,j)=>{q.multiply(Q().setFromEuler(k?e.set(bends[0][j],0,0):e.set(bends[1][j][0],m.s*bends[1][j][1],0)));d=d.clone();if(m.s>0)d.x*=-1;return d.applyQuaternion(q)})})))
// how the fingers of a hand lie once it is turned, 0 closed round something to 1 open. i: 0 left, 1 right
function fingers(h,i,loose){let [closed,open]=grips[i];closed.forEach((f,k)=>f.forEach((d,j)=>h.fingers[k][j].copy(d).lerp(open[k][j],loose).applyQuaternion(h.turn)))}
// On the hooter the palm lies flat on the middle of the wheel, with the fingers up and a little inwards. As for a grip, x is Y×F
const PALMS=[-1,1].map(s=>{let f=V(-s*.42,.88,.2).normalize(),y=V(0,0,1).addScaledVector(f,-f.z).normalize();return Q().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(y,f),y,f)).premultiply(TILTED)})
function sit(){
 let q=joints,trunk_=trunk.quaternion,lean=spot.set(0,.492,.087).applyQuaternion(trunk_)
 q[1].copy(q[0]).add(lean);for(let [j,s] of [[9,1],[12,-1]])q[j].set(s*.19,-.03,0).applyQuaternion(trunk_).add(q[1])
 seated.head.copy(trunk_).multiply(head.quaternion).multiply(AROUND)
 arms.forEach((m,i)=>{
  let [closed]=grips[i],h=seated.hands[i]??={at:V(),turn:Q(),fingers:closed.map(f=>f.map(()=>V()))},loose=sin(PI*m.reach)
  turned.copy(TILTED).multiply(m.hand.quaternion);spot.copy(m.hand.position).applyQuaternion(TILTED).add(HUB)
  // the hand goes on from the forearm: it slants on the rim and turns about it as far as a grip allows
  F.subVectors(spot,m.fore.position).applyQuaternion(bent.copy(turned).invert());let far=Math.max(.05,-F.z)
  F.set(clamp(F.x/far,-.5,.9),m.s*clamp(F.y*m.s/far,-.45,.8),-1).normalize();Y_.set(1,0,0).addScaledVector(F,-F.x).normalize()
  h.turn.setFromRotationMatrix(M_.makeBasis(X_.crossVectors(Y_,F),Y_,F)).premultiply(turned);h.at.set(0,.027,-.106).applyQuaternion(h.turn).add(spot)
  if(m.horn){let k=ease(m.horn);h.turn.slerp(PALMS[i],k);h.at.lerp(hooter.wrist(m.s).applyQuaternion(TILTED).add(HUB),k).add(way.set(0,0,.05*sin(PI*k)).applyQuaternion(TILTED));loose=Math.max(loose,Math.min(1,k*2))}
  fingers(h,i,loose)
  // the thumb lies on the rim, on the driver's side of it, as far along as it reaches
  let {at,long}=rig.thumbs[1-i],[,d1,d2]=h.fingers[0],most=.96*(long[1]+long[2])
  knuckle.copy(at).addScaledVector(closed[0][0],long[0]).applyQuaternion(h.turn).add(h.at)
  along.set(0,m.s,0).applyQuaternion(turned);tip.set(0,0,.0225).applyQuaternion(turned).add(spot);way.subVectors(tip,knuckle)
  let b=way.dot(along),l=Math.sqrt(Math.max(0,b*b-way.lengthSq()+most*most))-b
  tip.addScaledVector(along,l).addScaledVector(way.set(1,0,0).applyQuaternion(turned),-l*l/2/RIM) // the rim curves towards the hub
  rig.bend(knuckle,tip,long[1],long[2],way.set(.3,0,1).applyQuaternion(turned),middle)
  d1.lerp(way.subVectors(middle,knuckle).normalize(),1-loose);d2.lerp(way.subVectors(tip,middle).normalize(),1-loose)
  q[i?10:13].copy(m.fore.position)})}
function inCar(pose){rig.pose(pose);rig.wear(spot.set(0,0,0));root.position.set(0,0,0);root.quaternion.identity()}
// Getting in and out, for city/boarding.js: a pose of its own, in the space of `driver`. eyes: seen through their own. out: how far out of the car they are, 0 to 1
function act(pose,eyes,out){
 root.visible=true;if(root.parent!==driver)driver.add(root)
 clear.value=2*out;mesh.castShadow=out>.4;mesh.geometry.setDrawRange(0,eyes?parts.inside:night>.6?parts.bare:parts.all);inCar(pose)}

// ---------------------------------------------------------------- on foot, and in the air
const standing={q:onfoot.body.q,lies:[],hands:[0,1].map(()=>({at:V(),turn:Q(),fingers:FINGERS.map(f=>f.map(()=>V()))})),head:Q(),loose:false},look={side:0,nod:0},upward=V(),aside=V(),LEVEL=Math.atan2(.03,.25)
function stand(dt){
 let {q,root:drawn,face}=onfoot.body,s=standing
 onfoot.legs.forEach((l,i)=>s.lies[i]=l.lies)
 onfoot.arms.forEach((o,i)=>{let h=s.hands[i];h.turn.copy(o.turn);h.at.set(0,0,-.022).applyQuaternion(o.turn).add(o.at)
  for(let k=0;k<5;k++){bent.copy(o.turn);for(let j=0;j<3;j++){bent.multiply(o.bones[1+(k+4)%5*3+j].quaternion);let d=h.fingers[k][j].copy(FINGERS[k][j]);if(i)d.x*=-1;d.applyQuaternion(bent)}}})
 // The head follows the view as far as a neck goes. When the view looks back at the face, the player looks ahead.
 let off=angle(yaw-face),far=clamp((2.5-Math.abs(off))/.9,0,1);look.side=toward(look.side,clamp(off,-1,1)*far,dt,7);look.nod=toward(look.nod,clamp(pitch*.7,-.6,.4)*far,dt,7)
 rig.frame(s.head,upward.subVectors(q[2],q[1]),aside.subVectors(q[12],q[9])).multiply(turned.setFromEuler(tilt_.set(-LEVEL-look.nod,look.side,0,'YXZ')))
 s.loose=!!CITY.glide?.riding||onfoot.hero.mode==='hang'
 rig.pose(s);rig.wear(drawn.position);root.position.copy(drawn.position);root.quaternion.copy(drawn.quaternion)}
const tilt_=new T.Euler()

let hid=false
function frame(dt){
 if(!mesh)return
 let {root:drawn}=onfoot.body,seat=!walk,inside=seat&&(view===CITY.camera?.INSIDE||!!CITY.carjack?.close),away=!seat&&!intro&&!it.covered&&!!onfoot.body.parts&&cam.position.distanceTo(drawn.position)>NEAR
 root.visible=seat||away
 if(hid!==away){hid=away;drawn.visible=!away;for(let m of onfoot.handMeshes())m.visible=!away}
 if(!root.visible)return
 let home=seat?driver:drawn.parent||S;if(root.parent!==home)home.add(root)
 let open=!seat||!!ours.bike;clear.value=open?2:0;mesh.castShadow=open;mesh.geometry.setDrawRange(0,inside?parts.inside:night>.6?parts.bare:parts.all) // no sunglasses at night
 if(seat&&ours.pose)inCar(ours.pose());else if(seat){sit();inCar(seated)}else stand(dt)}
const it={root,surface,loading,covered:false,frame,seated,sit,fingers,act,get ready(){return !!mesh}}
return it})()
