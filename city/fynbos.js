'use strict';
// What grows under the Twelve Apostles between Bakoven and Suikerbossie, after Street View (September 2026), by eye: low olive
// scrub close together on tan earth, round green bushes in the ravines, below the road and where the survey has them, and
// grass on the verges. How green or bare a place is comes from the satellite picture of the ground (city/ground.js).
// It is grown in squares of 24 m round the player and forgotten again behind. Beyond them, as far as 320 m, one bush stands
// for all within some four metres.
{
const road=CITY.victoriaRoad,{near,cutting}=road,{mass,lit,scrubLeaf,bushLeaf,next}=CITY.leaves,SEA=-.42-SHORE
const SIZE=24,REACH=CITY.small?66:118,CLOSE=CITY.small?22:40,GRASS=CITY.small?20:42,PITCH=CITY.small?2:1.5,FAR=CITY.small?170:320,WIDE=96,APART=CITY.small?5.4:4.1
const mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const noise=(x,z,s)=>{x/=s;z/=s;let i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;u*=u*(3-2*u);v*=v*(3-2*v);let h=(a,b)=>hash(i+a+.3,j+b+.7);return (h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v}

// Bushes by the road, from the survey: metres along from and to, metres across from and to (minus: the side of the
// mountain), how high they are and how close together, 0 to 1.
const BUSHES=[
 [4036,4088,-25,-17,2,.6],[4090,4205,-34,-13,1.3,.3],[4206,4240,-19,-9.6,1.9,.85],[4240,4368,-11,-8.2,1.1,.35],[4372,4402,-17,-10.4,2.9,.8],[4404,4424,-16,-9.5,4.2,.8],[4424,4438,-15,-9,3,.7],
 [4440,4492,-11.5,-8,1.6,.75],[4640,4674,-17,-9,3.8,.6],[4736,4745,-16,-10,2,.6],[4801,4819,-15,-9.5,1.9,.7],
 [3946,4012,18.5,29,2.8,.7],[4018,4066,9.5,17,2.6,.75],[4078,4110,10,18,2.1,.5],[4130,4196,10,20,1.9,.45],[4206,4246,9,16,2.7,.85],[4262,4330,10,20,1.8,.4],[4345,4395,11,20,2,.5],
 [4436,4506,10.5,19,2.3,.65],[4520,4600,13,24,1.7,.35],[4612,4628,12,18,4,.6],[4640,4660,12,19,4.4,.75],[4746,4800,11,17,1.5,.45],[4840,4905,11.5,19,2.2,.65],[4915,4968,11,19,1.8,.5]]

// ---------------------------------------------------------------- shapes
// Plants shrink away towards the end of their reach, and those that stand for them further off grow there.
const EDGE=REACH-14,fading=(leaf,inward)=>{
 let m=lit(leafMat(leaf.map)),was=m.onBeforeCompile;m.onBeforeCompile=s=>{was(s);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float off=distance((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xz,cameraPosition.xz);transformed*=${inward?`1.-smoothstep(${EDGE-8}.,${EDGE+6}.,off)`:`smoothstep(${EDGE-14}.,${EDGE}.,off)*(1.-smoothstep(${FAR-40}.,${FAR}.,off))`};}`)}
 m.customProgramCacheKey=()=>'fynbos'+inward;return m}
const scrubNear=fading(scrubLeaf,true),bushNear=fading(bushLeaf,true)
const low=[mass(scrubNear,{sides:7,rings:3,cards:9,size:.55,lump:.2}),mass(scrubNear,{sides:7,rings:3,cards:9,size:.5,lump:.24})],lowFar=mass(scrubNear,{sides:6,rings:2,cards:2,size:.6,lump:.2})
const clump=mass(fading(scrubLeaf,false),{sides:6,rings:2,cards:0,lump:.3})
const round=mass(bushNear,{sides:9,rings:4,cards:22,size:.36,lump:.2}),roundFar=mass(bushNear,{sides:7,rings:3,cards:5,size:.42,lump:.2})
// grass: thin blades, green at the foot and dry at the tip, on three crossed cards
const blades=(()=>{
 let cv=document.createElement('canvas');cv.width=256;cv.height=128;let b=cv.getContext('2d')
 for(let i=0;i<230;i++){let x=26+204*next(),h=(52+72*next())*(1-.55*(x/128-1)**2),lean=(next()-.5)*40+(x-128)*.16,g=b.createLinearGradient(0,128,0,128-h);g.addColorStop(0,'#3f4220');g.addColorStop(.5,['#6c6d3c','#7b7746','#5f6634'][i%3]);g.addColorStop(1,['#a89c6b','#978d5c','#b8ab7d'][i%3]);b.fillStyle=g
  b.beginPath();b.moveTo(x-3.4,128);b.quadraticCurveTo(x+lean*.2,128-h*.6,x+lean,128-h);b.quadraticCurveTo(x+lean*.2+3.6,128-h*.6,x+3.4,128);b.fill()}
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 let p=[],n=[],u=[],c=[];for(let k=0;k<3;k++){let a=k*PI/3,x=.5*cos(a),z=.5*sin(a);for(let [s,y] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){p.push(x*s,y-.04,z*s);n.push(0,1,0);u.push((s+1)/2,y);let q=.6+.4*y;c.push(q,q,q)}}
 let g=new T.BufferGeometry();for(let [k,a,s] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));materials.set(g,lit(leafMat(t)));foliageSet.add(g);return g})()

// ---------------------------------------------------------------- where it grows
// how green the ground is in the satellite picture, 0 for bare earth and brown scrub to 1 for a ravine, and how bright
let photo=null;const PX=-4900,PZ=5200,PW=300,PH=440
function seen(x,z){
 if(!photo){let im=groundPhoto.value.image;if(!im?.width)return [.5,.3]
  let cv=document.createElement('canvas');cv.width=PW;cv.height=PH;let b=cv.getContext('2d',{willReadFrequently:true});b.drawImage(im,-(PX-HX)/HC,-(PZ-HZ)/HC);photo=b.getImageData(0,0,PW,PH).data}
 let i=clamp(Math.round((x-PX)/HC),0,PW-1),j=clamp(Math.round((z-PZ)/HC),0,PH-1),k=4*(j*PW+i),[r,g,b]=[photo[k],photo[k+1],photo[k+2]]
 return [smooth(-12,8,g-r),(r+g+b)/765]}
const mine=(x,z)=>z>5420&&z<11150&&x<-1050&&x>-4800
const ramp=road.ramp
// what may stand at a place: null for nothing, or [what: 0 grass only, 1 anything, 2 low scrub on a bank of earth; metres
// along the road, across it]
function allowed(x,z,y,n=near(x,z)){
 if(y<SEA+2.2)return null
 if(n){let [s,o]=n,side=o<0?1:2,off=Math.abs(o)-ramp(road.wide,s,side);if(off<.22)return null
  let c=o<0&&cutting(s);if(c&&off>.75){let d=-o;if(c.flat>.5&&d<c.crest+.5||c.bank>.5&&d<c.edge+1.35)return null;if(d>c.foot-.2&&d<c.crest+.2&&c.high>c.rubble+1.2)return c.rock<.62?[2,s,o]:null}
  if(o>0&&road.laybys.some(([a,b,far])=>s>a&&s<b&&o<far+.5))return null
  if(road.mine(s)&&off<ramp(road.verge,s,side))return road.open(s,o<0?-1:1)?null:[0,s,o]}
 if(roadAt(x,z)[0]<(n&&road.mine(n[0])?.6:1.6)||houseAt(x,z)||CITY.clearing?.(x,z)||CITY.paved?.(x,z,.6))return null
 return [1,n?n[0]:null,n?n[1]:0]}

const tiles=new Map,up=new T.Vector3(0,1,0),turned=new T.Quaternion,lean=new T.Quaternion,slope=new T.Vector3,M=new T.Matrix4,at_=new T.Vector3,size_=new T.Vector3,C=new T.Color
function plant(list,x,y,z,w,h,turn,tilt,r,g,b){ // tilt: how far it follows the slope of the ground
 slope.set(gnd(x-.7,z)-gnd(x+.7,z),1.4,gnd(x,z-.7)-gnd(x,z+.7)).normalize().lerp(up,1-tilt).normalize()
 lean.setFromUnitVectors(up,slope).multiply(turned.setFromAxisAngle(up,turn));M.compose(at_.set(x,y,z),lean,size_.set(w,h,w));list.m.push(...M.elements);list.c.push(r,g,b)}
const batch=()=>({m:[],c:[]})
function grow(i,j){
 let scrub=[batch(),batch()],bushes=batch(),X=i*SIZE,Z=j*SIZE,n=Math.round(SIZE/PITCH)
 if(mine(X,Z)||mine(X+SIZE,Z+SIZE)){
  // round bushes first, so that the scrub keeps out of them
  let stood=[]
  for(let a=0;a<8;a++)for(let b=0;b<8;b++){
   let x=X+(a+.1+.8*hash(X+a,Z-b))*3,z=Z+(b+.1+.8*hash(Z+b,X-a))*3,y=gnd(x,z),ok=allowed(x,z,y);if(!ok||ok[0]!==1||!mine(x,z))continue
   let band=ok[1]!==null&&BUSHES.find(q=>ok[1]>q[0]&&ok[1]<q[1]&&ok[2]>q[2]&&ok[2]<q[3]),k=hash(x,z),[green,light]=seen(x,z),tall
   if(band){if(k>band[5])continue;tall=band[4]*(.75+.5*hash(z,x))}
   else{if(ok[1]!==null&&ok[1]>3900&&ok[1]<4968&&Math.abs(ok[2])<30?k>.02:k>.03+.22*green*smooth(.4,.7,noise(x,z,30)))continue;tall=1+1.5*hash(z,x)*(.5+green)}
   let w=tall*(1.25+.4*hash(x+1,z)),t=.75+.45*hash(x,z+2),dry=hash(z+3,x);plant(bushes,x,y-.12*tall,z,w,tall*1.08,k*40,.25,t*mix(.92,1.25,dry),t*mix(1,1.05,dry),t*mix(.85,.95,dry));stood.push([x,z,w*.42])}
  // the rubble at the foot of a cutting is grown over with it
  let by=near(X+SIZE/2,Z+SIZE/2),D=CITY.small?.42:.24;if(by)for(let q=Math.ceil((by[0]-18)/D);q<(by[0]+18)/D;q++){
   let s=q*D,c=road.mine(s)&&cutting(s);if(!c||c.flat>.2||c.bank>.2)continue
   let from=c.edge+ramp(road.verge,s,1)*.9,o=-from-(c.foot+.6-from)*hash(q,7),[x,z]=road.at(s,o);if(x<X||z<Z||x>=X+SIZE||z>=Z+SIZE||hash(q,9)>.35+.8*noise(x,z,5)||stood.some(p=>hypot(p[0]-x,p[1]-z)<p[2]*.8))continue
   let k=hash(q,11),w=.42+.6*k*k,t=.95+.5*hash(q,13),tint=k<.3?[1.22,1.12,.86]:k<.55?[1.12,1.2,1]:[1.02,1.2,.74];plant(scrub[q&1],x,gnd(x,z)-.05,z,w,w*(.5+.3*hash(q,15)),k*50,.6,t*tint[0],t*tint[1],t*tint[2])}
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){
   let x=X+(a+hash(X+a*3,Z+b))*PITCH,z=Z+(b+hash(Z+b*3,X+a))*PITCH,y=gnd(x,z),k=hash(x,z);if(!mine(x,z))continue
   by=near(x,z);let [green,light]=by&&Math.abs(by[1])<24?[.62,.3]:seen(x,z),patch=noise(x,z,11),cover=mix(.55,.92,smooth(.22,.55,patch+.25*green))*mix(1,.45,smooth(.36,.55,light));if(k>cover)continue // the picture has the tar and the cuttings in it
   let ok=allowed(x,z,y,by);if(!ok||!ok[0]||stood.some(q=>hypot(q[0]-x,q[1]-z)<q[2]))continue
   let bank=ok[0]===2;if(bank){if(k>.34*cover)continue;y+=road.face(ok[1],-ok[2])}
   let salt=smooth(SEA+16,SEA+3,y),off=ok[1]===null?9:Math.abs(ok[2])-8,big=hash(z,x)**1.7*mix(1,.4,salt)*mix(.55,1,smooth(0,5,off)),w=PITCH/1.5*(.75+1.15*big)*(1+.25*green)*(bank?.7:1),h=w*(.42+.3*hash(x+2,z))
   let kind=hash(z+5,x),t=.72+.5*hash(x,z+7),tint=kind<.10+.08*(1-green)?[1.34,1.12,.92]:kind<.34?[1.14,1.24,1.12]:kind<.5+.45*green?[.78,1.12,.62]:[1.04,1.18,.8] // dry, grey, green and olive
   plant(scrub[k*1e4&1],x,y-.05*h,z,w,h,k*60,.8,t*tint[0],t*tint[1],t*tint[2])}}
 let made=[];for(let [list,g,far] of [[scrub[0],low[0],lowFar],[scrub[1],low[1],lowFar],[bushes,round,roundFar]])if(list.m.length){
  let o=new T.InstancedMesh(g,materials.get(g),0);o.count=list.m.length/16;o.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(list.m),16);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(list.c),3)
  o.receiveShadow=true;o.userData.still=true;o.userData.solid=false;o.userData.near=g;o.userData.far=far;o.matrixAutoUpdate=false;o.computeBoundingSphere();S.add(o);made.push(o)}
 return {x:X+SIZE/2,z:Z+SIZE/2,made,grass:null}}
// a square of the slope further off
function growWide(i,j){
 let list=batch(),X=i*WIDE,Z=j*WIDE,n=Math.round(WIDE/APART)
 for(let a=0;a<n;a++)for(let b=0;b<n;b++){
  let x=X+(a+hash(X+a*5,Z+b))*APART,z=Z+(b+hash(Z+b*5,X+a))*APART;if(!mine(x,z))continue
  let [green,light]=seen(x,z),k=hash(x,z+3);if(k>mix(.62,.97,smooth(.2,.55,noise(x,z,14)+.3*green))*mix(1,.4,smooth(.36,.55,light)))continue
  let y=gnd(x,z),ok=allowed(x,z,y);if(!ok||ok[0]!==1)continue
  let big=hash(z,x)**2,w=2.5+2.6*big+1.2*green,t=.66+.42*hash(x,z+7),dry=hash(z+5,x);plant(list,x,y-.15,z,w,w*(.3+.16*hash(x+2,z)),k*60,.85,t*mix(.86,1.24,dry),t*mix(1.02,1.1,dry),t*mix(.66,.86,dry))}
 let made=[];if(list.m.length){let o=new T.InstancedMesh(clump,materials.get(clump),0);o.count=list.m.length/16;o.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(list.m),16);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(list.c),3);o.receiveShadow=true;Object.assign(o.userData,{still:true,solid:false});o.matrixAutoUpdate=false;o.computeBoundingSphere();S.add(o);made.push(o)}
 return {x:X+WIDE/2,z:Z+WIDE/2,made}}
function turf(t){ // blades of grass, only right beside the player
 let list=batch(),X=t.x-SIZE/2,Z=t.z-SIZE/2,P=CITY.small?1.5:.95,n=Math.round(SIZE/P)
 // longer grass where the mown verge ends
 let by=near(t.x,t.z);if(by)for(let q=Math.ceil((by[0]-19)*2);q<(by[0]+19)*2;q++)for(let side of [-1,1]){
  let s=q/2;if(!road.mine(s))continue
  let k=hash(q,side),o=side*(ramp(road.wide,s,side<0?1:2)+ramp(road.verge,s,side<0?1:2)*(.75+.5*k)),[x,z]=road.at(s,o);if(x<X||z<Z||x>=X+SIZE||z>=Z+SIZE||hash(side+q,3)>.35+.8*noise(x,z,5))continue
  let y=gnd(x,z),ok=allowed(x,z,y,[s,o]);if(!ok)continue
  let h=.14+.26*hash(q,side+5),w=.35+.35*hash(q,side+9),v=.9+.45*hash(q,side+2);plant(list,x,y,z,w,h,k*50,.7,v*.98,v*1.06,v*.78)}
 for(let a=0;a<n;a++)for(let b=0;b<n;b++){
  let x=X+(a+hash(X+a*7,Z+b*2))*P,z=Z+(b+hash(Z+b*7,X+a*2))*P;if(!mine(x,z))continue
  let y=gnd(x,z),ok=allowed(x,z,y);if(!ok||!ok[0])continue
  let k=hash(x,z+11);if(k>(ok[0]===2?.14:.34)*(.5+noise(x,z,7)))continue
  if(ok[0]===2)y+=road.face(ok[1],-ok[2])
  let h=.22+.3*hash(z,x),w=.34+.42*hash(x+4,z),v=.8+.4*hash(z,x+6);plant(list,x,y,z,w,h,k*40,.6,v,v*1.02,v*.88)}
 if(!list.m.length)return []
 let o=new T.InstancedMesh(blades,materials.get(blades),0);o.count=list.m.length/16;o.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(list.m),16);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(list.c),3);o.receiveShadow=true;o.userData.still=true;o.userData.solid=false;o.matrixAutoUpdate=false;o.computeBoundingSphere();S.add(o);return [o]}
const drop=list=>{for(let o of list){S.remove(o);o.dispose()}}

let was=null,wanted=[],wider=[];const wides=new Map
// called for each frame. Grows a square or two at a time, or all of them at once for someone who has just been put down here.
CITY.fynbos=(x,z)=>{
 let i=Math.floor(x/SIZE),j=Math.floor(z/SIZE),R=Math.ceil(REACH/SIZE),far=t=>hypot(t.x-x,t.z-z)
 if(!mine(clamp(x,-4800+REACH,-1050-REACH),clamp(z,5420+REACH,11150-REACH))||x>-1050+REACH||x<-4800-REACH||z<5420-REACH||z>11150+REACH){if(tiles.size||wides.size){for(let t of tiles.values()){drop(t.made);drop(t.grass||[])}for(let t of wides.values())drop(t.made);tiles.clear();wides.clear();was=null}return}
 let jump=!was||hypot(was[0]-x,was[1]-z)>60
 if(jump||i!==was[2]||j!==was[3]){
  wanted=[];for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){let k=(i+a)+','+(j+b),d=hypot((i+a+.5)*SIZE-x,(j+b+.5)*SIZE-z);if(d<REACH+SIZE*.5&&!tiles.has(k))wanted.push([d,k,i+a,j+b])}
  wanted.sort((a,b)=>b[0]-a[0])
  for(let [k,t] of tiles)if(far(t)>REACH+SIZE*1.6){drop(t.made);drop(t.grass||[]);tiles.delete(k)}
  wider=[];let I=Math.floor(x/WIDE),J=Math.floor(z/WIDE),Q=Math.ceil(FAR/WIDE);for(let a=-Q;a<=Q;a++)for(let b=-Q;b<=Q;b++){let k=(I+a)+','+(J+b),d=hypot((I+a+.5)*WIDE-x,(J+b+.5)*WIDE-z);if(d<FAR+WIDE*.6&&!wides.has(k))wider.push([d,k,I+a,J+b])}
  wider.sort((a,b)=>b[0]-a[0]);for(let [k,t] of wides)if(far(t)>FAR+WIDE*1.5){drop(t.made);wides.delete(k)}}
 was=[x,z,i,j]
 let until=performance.now()+(jump?400:2.5);while(wanted.length&&performance.now()<until){let [,k,a,b]=wanted.pop();if(!tiles.has(k))tiles.set(k,grow(a,b))}
 for(let n=0;wider.length&&!wanted.length&&(jump||!n);n++){let [,k,a,b]=wider.pop();if(!wides.has(k))wides.set(k,growWide(a,b))}
 let turfs=jump?99:1
 for(let t of tiles.values()){
  let d=far(t),close=d<CLOSE+SIZE*.6
  for(let o of t.made){o.geometry=close?o.userData.near:o.userData.far;o.castShadow=close}
  if(d<GRASS+SIZE*.5){if(!t.grass&&turfs){turfs--;t.grass=turf(t)}}else if(t.grass&&d>GRASS+SIZE){drop(t.grass);t.grass=null}}}
Object.assign(CITY.fynbos,{mine,tiles,wides})
}
