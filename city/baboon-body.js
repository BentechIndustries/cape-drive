'use strict'
// ---------------------------------------------------------------- the baboons' bodies
// Shapes and bones come from tools/baboon.py. What they do is up to city/baboons.js; here a baboon only gets a place, a frame
// to stand in and the name of a pose, and this file works out all 33 bones, the fur and the picture.
//
// Everything is worked out in the measures of a big male standing at the origin with its nose to +z, and made smaller for the
// others at the very end. A pose is a row of numbers (NUMBERS): how the trunk, neck, head and tail bend, and where each hand
// and foot is. The arms and legs follow from that. So any pose can turn into any other, and a foot that stands on the ground
// or a wall stays there while the body moves on (gait()). None of it is a person's movement slowed down or bent over.
//
// All of a kind are one instanced mesh for each distance, skinned on the graphics card from a texture with a row of bones for
// each animal. Those close by get their coat from thin layers one above the other, in which every hair is a little hole or not.
CITY.baboonBody=!isGL?null:(()=>{
const V=T.Vector3,D=BABOON_DATA,KINDS=['male','female','baby'],BONES=33,WIDE=BONES*3+2,MOST=CITY.small?18:34
const SHELLS=CITY.small?0:9,FURRY=CITY.small?0:6 // layers of the coat, and how many animals get one at most
const B={pelvis:0,loin:1,back:2,chest:3,neck:4,head:5,jaw:6,brow:7,fang:8,tail:9,blade:15,arm:16,forearm:17,hand:18,fingers:19,thigh:20,shin:21,foot:22,toes:23},SIDE=9
const ramp=(a,b,x)=>{x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t

// ---------------------------------------------------------------- the bones at rest, in metres. The right side is the left one in a mirror
const J=[],UP=[];D.bones.forEach(([,p,at],i)=>{J[i]=new V(...at).multiplyScalar(.01);UP[i]=p})
for(let i=B.blade;i<B.blade+SIDE;i++){J[i+SIDE]=J[i].clone().setX(-J[i].x);UP[i+SIDE]=UP[i]>=B.blade?UP[i]+SIDE:UP[i]}
const STEP=J.map((j,i)=>UP[i]<0?j.clone():j.clone().sub(J[UP[i]]))

// ---------------------------------------------------------------- shapes
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
function shapeOf([n,P,N,C,at,by,I],coat){
 let p=new Int16Array(bytes(P)),q=new Int8Array(bytes(N)),c=new Uint8Array(bytes(C)),a=new Uint8Array(bytes(at)),w=new Uint8Array(bytes(by)),t=new Uint16Array(bytes(I))
 let twin=new Int32Array(n),all=n;for(let i=0;i<n;i++)twin[i]=p[i*3]===0?i:all++
 let pos=new Float32Array(all*3),nor=new Float32Array(all*3),tone=new Uint8Array(all*4),bones=new Uint8Array(all*4),share=new Uint8Array(all*4),open=new Uint8Array(all)
 let put=(i,j,m)=>{for(let k=0;k<3;k++){let s=m&&!k?-1:1;pos[j*3+k]=s*p[i*3+k]/2e4;nor[j*3+k]=s*q[i*4+k]/127}
  open[j]=127.5+q[i*4+3];for(let k=0;k<4;k++){tone[j*4+k]=c[i*4+k];bones[j*4+k]=a[i*4+k]+(m&&a[i*4+k]>=B.blade?SIDE:0);share[j*4+k]=w[i*4+k]}}
 for(let i=0;i<n;i++){put(i,i,false);if(twin[i]!==i)put(i,twin[i],true)}
 let ix=[];for(let i=0;i<t.length;i+=3){let [x,y,z]=[t[i],t[i+1],t[i+2]];if(coat&&Math.min(255-c[x*4+3],c[x*4+3])+c[y*4+3]+c[z*4+3]<18)continue;ix.push(x,y,z,twin[x],twin[z],twin[y])} // no hair grows on faces and hands
 let g=new T.InstancedBufferGeometry(),set=(k,v,s,f)=>g.setAttribute(k,new T.BufferAttribute(v,s,f))
 set('position',pos,3);set('normal',nor,3);set('tone',tone,4,true);set('boneAt',bones,4);set('boneBy',share,4,true);set('bare',open,1,true);g.setIndex(ix);return g}

// ---------------------------------------------------------------- looks
// one row for each animal: three cells for each bone, then its tint and how thick its coat is drawn, then how it is lit
const cells=new Float32Array(WIDE*MOST*4),troop=new T.DataTexture(cells,WIDE,MOST,T.RGBAFormat,T.FloatType);troop.needsUpdate=true
const hairs=(()=>{let n=64,d=new Uint8Array(n**3),s=9;for(let i=0;i<d.length;i++){s=(s*1103515245+12345)&0x7fffffff;d[i]=s>>>16&255}
 let t=new T.Data3DTexture(d,n,n,n);t.format=T.RedFormat;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.unpackAlignment=1;t.needsUpdate=true;return t})()
// which way the hair lies on each bone: along the back to the tail, and down the arms and legs
const LIE=[[0,-.35,-1],[0,-.3,-1],[0,-.35,-1],[0,-.45,-.9],[0,-.35,-1],[0,.1,-1],[0,-.2,-1],[0,.55,-.8],[0,0,-1],...Array(6).fill([0,.49,-.87]),[.1,-.8,-.6],[.1,-1,-.2],[0,-1,-.15],[0,-.6,.5],[0,0,1],[.1,-1,-.25],[0,-1,-.45],[0,-.5,.8],[0,0,1]]
const SKIN=`uniform highp sampler2D troop;attribute vec4 boneAt,boneBy;attribute float row;
vec4 cellOf(float i){return texelFetch(troop,ivec2(int(i+.5),int(row+.5)),0);}
mat4 bonesOf(){vec4 a=vec4(0.),b=vec4(0.),c=vec4(0.);
 for(int i=0;i<4;i++){float w=boneBy[i],k=boneAt[i]*3.;if(w<=0.)continue;a+=w*cellOf(k);b+=w*cellOf(k+1.);c+=w*cellOf(k+2.);}
 return mat4(a.x,b.x,c.x,0.,a.y,b.y,c.y,0.,a.z,b.z,c.z,0.,a.w,b.w,c.w,1.);}
`
const TONE=`attribute vec4 tone;attribute float bare;uniform vec3 lie[33];varying vec3 vSpot,vLie;varying vec4 vTone,vTint;varying float vOpen;
void dress(){vSpot=position;vOpen=bare;vTone=vec4(pow(tone.rgb,vec3(2.2)),tone.a);vTint=cellOf(${BONES*3}.);
 vec3 l=vec3(0.);for(int i=0;i<4;i++)if(boneBy[i]>0.)l+=boneBy[i]*lie[int(boneAt[i]+.5)];l.x*=sign(position.x);vLie=normalize(l-normal*dot(l,normal)+vec3(1e-4));}
`
const FUR=`uniform highp sampler3D hairs;varying vec3 vSpot,vLie;varying vec4 vTone,vTint;varying float vOpen;
// how light the hair is at a point: a few looks along the way it lies, so that it runs in strands
const mat3 ASKEW=mat3(.48,.6,-.64,-.8,.6,0.,.36,.52,.77);
float strands(vec3 p,vec3 l){p+=l*(texture(hairs,ASKEW*p*2.3).r-.5)*.03;float a=0.;for(int i=0;i<6;i++)a+=texture(hairs,ASKEW*(p+l*(float(i)-2.5)*(.0035+.0007*float(i)))*7.3).r;return a/6.;}
`
const uniforms={troop:{value:troop},hairs:{value:hairs},lie:{value:[...LIE,...LIE.slice(B.blade)].map(v=>new V(...v))}}
const skin=new T.MeshStandardMaterial({roughness:.9,envMapIntensity:.55})
skin.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms)
 s.vertexShader=SKIN+TONE+s.vertexShader.replace('#include <beginnormal_vertex>','mat4 limb=bonesOf();vec3 objectNormal=normalize(mat3(limb)*normal);dress();').replace('#include <begin_vertex>','vec3 transformed=(limb*vec4(position,1.)).xyz;')
 s.fragmentShader=FUR+s.fragmentShader.replace('#include <map_fragment>',`
  bool eye=vTone.a>.985;float hairy=eye?0.:smoothstep(.012,.09,vTone.a+(texture(hairs,vSpot*5.).r-.5)*.05);
  float grain=strands(vSpot,normalize(vLie)),near=1.-smoothstep(6.,26.,length(vViewPosition));
  vec3 coat=vTone.rgb*vTint.rgb*(1.+(grain-.5)*3.4*near)*mix(1.,.62,vTint.a*step(.05,vTone.a)); // under the layers it is darker, down between the hairs
  vec3 hide=vTone.rgb*(1.+(texture(hairs,vSpot*9.).r-.5)*.5*near);
  diffuseColor.rgb=mix(hide,coat,hairy)*mix(.42,1.,vOpen);`)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=eye?.06:mix(.5,.94,hairy);')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);reflectedLight.indirectDiffuse*=1.+hairy*(rim*.9+.12);} // light gets caught in the tips of the hair`)}
skin.customProgramCacheKey=()=>'baboon'
const dark=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
dark.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms);s.vertexShader=SKIN+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=(bonesOf()*vec4(position,1.)).xyz;')};dark.customProgramCacheKey=()=>'baboon shadow'
// the coat: the same body a little larger each time, with the hairs left standing and everything between them cut away
const coat=new T.MeshStandardMaterial({roughness:.95,envMapIntensity:.4})
coat.onBeforeCompile=s=>{Object.assign(s.uniforms,uniforms)
 s.vertexShader=SKIN+TONE+'attribute float layer;varying float vLayer;\n'+s.vertexShader.replace('#include <beginnormal_vertex>','mat4 limb=bonesOf();vec3 objectNormal=normalize(mat3(limb)*normal);dress();vLayer=layer;')
  .replace('#include <begin_vertex>','float long_=tone.a*.064;vec3 lean=mat3(limb)*vLie;vec3 transformed=(limb*vec4(position,1.)).xyz+(objectNormal*(layer*(1.-.28*layer))+lean*layer*layer*.75+vec3(0.,-.18,0.)*layer*layer)*long_;')
 s.fragmentShader=FUR+'varying float vLayer;\n'+s.fragmentShader.replace('#include <map_fragment>',`
  vec3 l=normalize(vLie),root=vSpot-l*vLayer*vTone.a*.018;float one=texture(hairs,ASKEW*root*8.1).r,tuft=texture(hairs,ASKEW*root*1.3).r;
  if(vTone.a<.035||one*.72+tuft*.42<mix(.4,.86,vLayer))discard;
  float grain=strands(vSpot,l);vec3 hair=vTone.rgb*vTint.rgb*(1.+(grain-.5)*2.6)*mix(.6,1.32,vLayer)*mix(1.,.82,smoothstep(.75,1.,vLayer));
  diffuseColor.rgb=hair*mix(.5,1.,vOpen);`)
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
  {float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);reflectedLight.indirectDiffuse*=1.12+rim*1.1;}`)}
coat.customProgramCacheKey=()=>'baboon coat'

function meshOf(level,material,most,isCoat){
 let g=shapeOf(level,isCoat),rows=new T.InstancedBufferAttribute(new Float32Array(most),1).setUsage(T.DynamicDrawUsage);g.setAttribute('row',rows)
 if(isCoat)g.setAttribute('layer',new T.InstancedBufferAttribute(new Float32Array(most),1).setUsage(T.DynamicDrawUsage))
 let m=new T.InstancedMesh(g,material,most);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.count=0;m.visible=m.frustumCulled=false;m.receiveShadow=true;m.castShadow=!isCoat;if(!isCoat)m.customDepthMaterial=dark
 Object.assign(m.userData,{still:true,moves:true,solid:false});S.add(m);return m}
const bodies={};for(let k of KINDS)bodies[k]={size:D[k].size,near:meshOf(D[k].levels[0],skin,MOST),mid:meshOf(D[k].levels[1],skin,MOST),far:meshOf(D[k].levels[2],skin,MOST),coat:SHELLS?meshOf(D[k].levels[1],coat,FURRY*SHELLS,true):null}
const meshes=KINDS.flatMap(k=>[bodies[k].near,bodies[k].mid,bodies[k].far,bodies[k].coat].filter(Boolean))

// ---------------------------------------------------------------- a pose, number by number. Angles turn about x (nose down), y (to its left) and z
const NUMBERS=['x','y','z','pitch','yaw','roll','loinP','loinY','loinR','backP','backY','backR','chestP','chestY','chestR','neckP','neckY','headP','headY','headR','jaw','brow','lift','bend','curl','sway']
for(let l of ['handL','handR','footL','footR'])for(let k of ['x','y','z','pitch','turn','roll','grip','out'])NUMBERS.push(l+'_'+k)
const N=Object.fromEntries(NUMBERS.map((k,i)=>[k,i])),SIZE=NUMBERS.length,LIMB=26 // where the four limbs begin, eight numbers each
const STAND=new Float32Array(SIZE)
Object.entries({y:.57,z:-.29,headP:.08,lift:.5,bend:2.25,curl:.35,handL_x:.11,handL_y:.033,handL_z:.27,handR_x:-.11,handR_y:.033,handR_z:.27,footL_x:.1,footL_y:.028,footL_z:-.215,footR_x:-.1,footR_y:.028,footR_z:-.215}).forEach(([k,v])=>STAND[N[k]]=v)
const numbers=()=>Float32Array.from(STAND)

// ---------------------------------------------------------------- from the numbers to the bones
const M=Array.from({length:BONES},()=>new T.Matrix4),A=Array.from({length:BONES},()=>new V)
const euler=new T.Euler(0,0,0,'YXZ'),m1=new T.Matrix4,m2=new T.Matrix4,q1=new T.Quaternion,q2=new T.Quaternion,v1=new V,v2=new V,v3=new V,v4=new V,v5=new V,v6=new V,one=new V(1,1,1),none=new V
const turnBy=(x,y,z,out)=>out.makeRotationFromEuler(euler.set(x,y,z))
function hangOn(i,p){A[i].copy(STEP[i]).applyMatrix4(M[p]).add(A[p])} // the joint of a bone, from the one it hangs on
function bone(i,x,y,z){let p=UP[i];hangOn(i,p);M[i].multiplyMatrices(M[p],turnBy(x,y,z,m1))}
// Two bones from a to c that bend towards `pole`. Each is turned from its place at rest, with the plane they bend in, so nothing twists
const frame=(dir,n,out)=>out.makeBasis(dir,n,v6.crossVectors(dir,n))
const LIMBS=[[B.arm,B.forearm,B.hand,B.fingers],[B.thigh,B.shin,B.foot,B.toes]].map(l=>[0,SIDE].map(s=>{let [a,b,c]=l.map(i=>i+s),u=J[b].clone().sub(J[a]),w=J[c].clone().sub(J[b]),n=u.clone().cross(w).normalize(),f=(d,o=new T.Matrix4)=>frame(d.clone().normalize(),n,o).transpose()
 return {bones:l.map(i=>i+s),a:u.length(),b:w.length(),upper:f(u),lower:f(w)}}))
function reach(l,end,pole){ // from the joint A[a] to `end`; returns how far short it falls
 let [a,b,c]=l.bones,d=v1.subVectors(end,A[a]),far=d.length()||1e-6,most=(l.a+l.b)*.998,short=0;if(far>most){short=far-most;far=most}
 let least=Math.abs(l.a-l.b)*1.05+.01;d.normalize();let D_=Math.max(far,least),p=v2.copy(pole).addScaledVector(d,-pole.dot(d));if(p.lengthSq()<1e-6)p.set(d.y,-d.x,0);p.normalize()
 let x=(l.a*l.a-l.b*l.b+D_*D_)/(2*D_),h=Math.sqrt(Math.max(0,l.a*l.a-x*x)),n=v3.crossVectors(p,d).normalize()
 A[b].copy(A[a]).addScaledVector(d,x).addScaledVector(p,h);A[c].copy(A[a]).addScaledVector(d,D_)
 M[a].multiplyMatrices(frame(v4.subVectors(A[b],A[a]).normalize(),n,m2),l.upper);M[b].multiplyMatrices(frame(v4.subVectors(A[c],A[b]).normalize(),n,m2),l.lower);return short}
const pole=new V,wrist=new V,quatA=new T.Quaternion,quatB=new T.Quaternion
function solve(b){
 let c=b.c,k
 A[0].set(c[0],c[1]-b.sink,c[2]);turnBy(c[3],c[4],c[5],M[0]);bone(1,c[6],c[7],c[8]);bone(2,c[9],c[10],c[11]);bone(3,c[12],c[13],c[14])
 // the head keeps its own direction, whatever the back does. The neck goes half the way
 turnBy(c[17],c[18],c[19],M[5]);quatB.setFromRotationMatrix(M[5]);quatA.setFromRotationMatrix(m2.multiplyMatrices(M[3],turnBy(c[15],c[16],0,m1)));M[4].makeRotationFromQuaternion(quatA.slerp(quatB,.42));hangOn(4,3);hangOn(5,4)
 M[6].multiplyMatrices(M[5],turnBy(c[20]*1.15-D.ajar*(1.3-.2*Math.min(1,c[20]*3)),0,0,m1));hangOn(6,5);M[7].copy(M[5]);hangOn(7,5);A[7].add(v1.set(0,.009*c[21],-.003*c[21]).applyMatrix4(M[5]))
 M[8].copy(M[5]);hangOn(8,5);b.fangs=ramp(.02,.4,c[20]);A[8].add(v1.set(0,.007,.004).multiplyScalar(1-b.fangs).applyMatrix4(M[5])) // the lips cover the long teeth until the mouth opens
 // a chacma's tail goes up from the root and then drops as if it were broken
 let [lift,bend,curl,sway]=[c[22],c[23],c[24],c[25]];hangOn(9,0);M[9].multiplyMatrices(M[0],turnBy(lift+b.lagP*.5,sway*.4+b.lagY*.3,0,m1))
 bone(10,-bend*.26+b.lagP*.2,sway*.2+b.lagY*.2,0);bone(11,-bend*.44,sway*.15+b.lagY*.2,0);bone(12,-bend*.3-curl*.2+b.lagP*.2,b.lagY*.25+sway*.1,0);bone(13,-curl*.45+b.lagP*.3,b.lagY*.3+sway*.15,0);bone(14,-curl*.35,b.lagY*.3+sway*.2,0)
 for(let s=0;s<2;s++){
  let g=s?-1:1,o=LIMB+s*8
  // the shoulder blade slides along with the arm
  let l=LIMBS[0][s],[a,f,h,t]=l.bones,blade=B.blade+s*SIDE;hangOn(blade,3)
  turnBy(c[o+3],c[o+4]*g,c[o+5]*g,M[h]);wrist.set(c[o],c[o+1],c[o+2]).sub(v1.copy(STEP[t]).applyMatrix4(M[h]))
  v1.copy(STEP[a]).applyMatrix4(M[3]).add(A[blade]);v2.subVectors(wrist,v1).applyMatrix4(m1.copy(M[3]).transpose());let slide=Math.max(-.42,Math.min(.5,(Math.atan2(v2.z,-v2.y)+.06)*.34));if(v2.y>.1)slide=.45
  M[blade].multiplyMatrices(M[3],turnBy(-slide,0,g*.12*Math.max(0,slide),m1));hangOn(a,blade)
  pole.set(g*(.12+c[o+7]),-.1,-1).applyMatrix4(M[3]);reach(l,wrist,pole);A[t].copy(STEP[t]).applyMatrix4(M[h]).add(A[h]);M[t].multiplyMatrices(M[h],turnBy(c[o+6],0,0,m1))
  o+=16;l=LIMBS[1][s];[a,f,h,t]=l.bones;hangOn(a,0)
  turnBy(c[o+3],c[o+4]*g,c[o+5]*g,M[h]);wrist.set(c[o],c[o+1],c[o+2]).sub(v1.copy(STEP[t]).applyMatrix4(M[h]))
  pole.set(g*(.14+c[o+7]),0,1).applyMatrix4(M[0]);reach(l,wrist,pole);A[t].copy(STEP[t]).applyMatrix4(M[h]).add(A[h]);M[t].multiplyMatrices(M[h],turnBy(c[o+6],0,0,m1))}}
// the row of a baboon in the texture, after solve()
function store(b,row,thick){
 let o=row*WIDE*4
 for(let i=0;i<BONES;i++){let e=M[i].elements,j=J[i],p=A[i],k=i===8?b.headed*(.4+.6*b.fangs):i>=5&&i<8?b.headed:i>=9&&i<15?b.tailed:1
  for(let r=0;r<3;r++){let x=e[r]*k,y=e[4+r]*k,z=e[8+r]*k,at=r?r>1?p.z:p.y:p.x;cells[o++]=x;cells[o++]=y;cells[o++]=z;cells[o++]=at-x*j.x-y*j.y-z*j.z}}
 cells[o++]=b.tint[0];cells[o++]=b.tint[1];cells[o++]=b.tint[2];cells[o++]=thick}

// ---------------------------------------------------------------- walking, running and climbing: where the feet go
// Hands and feet: when in a stride each comes down. A walking baboon swings the arm and the leg of opposite sides together. At a
// gallop both feet come down close together, then both hands
const WALK=[.62,.12,0,.5],GALLOP=[.52,.63,0,.12],TROT=[.5,0,0,.5]
const limb=()=>({p:new V,from:new V,to:new V,swing:false,s:0,u:0}),p1=new V,p2=new V,p3=new V,back=new T.Quaternion
function plant(b){ // stand still at once, all four on the ground
 b.limbs.forEach((l,i)=>{homeOf(b,i,l.p);b.ground?.(l.p,b);l.swing=false;l.s=0})}
function homeOf(b,i,out){let g=i%2?-1:1,w=b.wide||1;return out.set(i<2?.11*g*w:.1*g*w,0,i<2?.27+(b.low||0)*.05:-.215-(b.low||0)*.03).multiplyScalar(b.size).applyQuaternion(b.q).add(b.at)}
function gait(b,dt){
 let speed=b.vel.length()/Math.sqrt(b.size),run=b.climbing?0:ramp(1.7,3.6,speed),climb=b.climbing?1:0;b.run+=(run-b.run)*Math.min(1,dt*7)
 let often=mix(.72+.5*speed,1.75+.13*speed,run)/Math.sqrt(b.size)*(climb?1.15:1),stay=mix(clamp(.68-.05*speed,.5,.7),clamp(.44-.022*speed,.17,.4),run);if(climb)stay=.58
 let away=0;for(let i=0;i<4;i++){let l=b.limbs[i];if(!l.swing)away=Math.max(away,homeOf(b,i,p1).distanceTo(l.p)/b.size)}
 b.going=speed>.12||away>.09||b.limbs.some(l=>l.swing);if(speed<=.12&&b.going)often=1.7/Math.sqrt(b.size);if(b.going)b.beat+=dt*often
 b.often=often;b.stay=stay
 b.limbs.forEach((l,i)=>{
  let off=climb?TROT[i]:mix(WALK[i],GALLOP[i],b.run),u=((b.beat+off)%1+1)%1,lead=stay/often*.5
  l.u=u
  if(u<stay){if(l.swing){l.swing=false;l.p.copy(l.to)}l.s=u/stay;return}
  let t=(u-stay)/(1-stay)
  if(!l.swing){if(!b.going)return;l.swing=true;l.from.copy(l.p)}
  let left=(1-t)*(1-stay)/often;homeOf(b,i,l.to).addScaledVector(b.vel,left+lead);b.ground?.(l.to,b)
  let e=t*t*(3-2*t);e=mix(e,Math.min(1,t*1.12),.4*b.run);l.p.lerpVectors(l.from,l.to,e);l.p.addScaledVector(b.up,sin(PI*Math.min(1,t*1.05))*(i<2?.075+.09*b.run:.055+.1*b.run)*b.size*Math.min(1,.45+speed));l.s=t})}
// how trunk, hands and feet go with it, added to a pose
function stride(b,c,w){
 let run=b.run,t=b.beat*2*PI,speed=b.vel.length()/Math.sqrt(b.size),go=Math.min(1,speed/.8)*w,g=run*go,k=(1-run)*go,climb=b.climbing?1:0
 // walking: hips and shoulders swing against each other. The stride begins with the left foot coming down
 let s=sin(t),q=cos(t);c[4]+=k*.07*q*(1+climb);c[5]+=k*.045*s;c[7]-=k*.05*q;c[10]-=k*.05*q;c[13]-=k*.06*q*(1+climb);c[14]-=k*.045*cos(t-.9);c[0]+=k*.012*s;c[1]+=k*.007*cos(2*t+.6)
 // running: the back bends to bring the feet up under the body, and stretches to throw the hands forward
 let f=cos(t-.35),big=g*ramp(2,8,speed)*.75+g*.25;c[3]+=big*(-.34*f+.1*sin(t+.5));c[6]+=big*.3*f;c[9]+=big*.26*f;c[12]+=big*(.16*f+.02);c[1]+=big*(.05*cos(2*t-2.3)-.035);c[2]+=big*(.05*f)
 c[15]-=big*(.12*f-.1);c[17]+=g*.05*sin(t+1)+g*.1;c[22]-=g*.18;c[23]-=g*.95;c[24]-=g*.2
 for(let i=0;i<4;i++){let l=b.limbs[i],o=LIMB+i*8,h=i<2;if(l.u===undefined)continue
  let a=b.stay&&!l.swing?l.s:0,pitch=l.swing?(h?mix(.95,-.3,ramp(.25,.95,l.s)):mix(.85,-.2,ramp(.2,.95,l.s))):h?mix(-.22,.55,a*a):mix(-.26,.6,a*a*a);if(climb)pitch=pitch*.5-(h?.55:.1)
  c[o+3]+=pitch*go;c[o+6]+=(l.swing?.35*sin(PI*l.s):-.35*ramp(.6,1,a)*(pitch>0?1:0))*go}}
// brings the place of a planted hand or foot into the measures of the pose
function planted(b,c,i,w){let l=b.limbs[i],o=LIMB+i*8;p1.subVectors(l.p,b.at).applyQuaternion(back.copy(b.q).invert()).multiplyScalar(1/b.size);p1.y+=i<2?.033:.028;for(let k=0;k<3;k++)c[o+k]=mix(c[o+k],p1.getComponent(k),w)}

// ---------------------------------------------------------------- one baboon
const born=(kind,o={})=>Object.assign({kind,size:D[kind].size,at:new V,vel:new V,q:new T.Quaternion,up:new V(0,1,0),c:numbers(),want:numbers(),limbs:[limb(),limb(),limb(),limb()],hold:[1,1,1,1],beat:Math.random(),run:0,sink:0,sinking:0,lagY:0,lagP:0,headed:1,tailed:1,tint:[1,1,1],pose:'stand',t:0,quick:8,seed:Math.random()*9,wide:1,low:0,row:-1},o)

return {V,B,N,J,A,M,LIMB,LIMBS,KINDS,MOST,bodies,meshes,born,numbers,STAND,solve,store,gait,stride,plant,planted,homeOf,cells,troop,WIDE,SHELLS,FURRY,skin,coat,ramp,mix}
})()
