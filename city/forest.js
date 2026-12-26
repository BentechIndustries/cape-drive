'use strict' // keeps the names of the functions below out of the game's own
// The forests on open ground, where no city square plants the trees. A place adds its own with
//   CITY.forests.push({x, z, w, n, h})   from tools/forest.py, in a file of its own (city/orangekloof-forest.js) before this one:
// cells of 8 m, w across and n down from the corner x, z, one tree or none in each. h: a byte for each cell, row by row, its height in
// metres + 32 * kind, or 255 and a count for a run of empty cells. The kinds are the rows of KINDS below.
// Near the player every tree stands for itself, with a trunk that stops whoever runs into it. Further off a tree is one round crown, and
// from FAR on one crown stands for four cells. Trees stand on gnd(), and keep off CITY.clearing, streets and houses.
{
const {mass,leafage,foliage,lit,umbrella,ring,tufts,next}=CITY.leaves
const CELL=8,TILE=112,WIDE=448,CLOSE=CITY.small?40:78,FAR=CITY.small?170:330,LAST=CITY.small?900:2000,GONE=FAR+TILE
const forests=(CITY.forests||[]).map(f=>{
 let b=atob(f.h),a=new Uint8Array(f.w*f.n),k=0;for(let i=0;i<b.length;i++){let c=b.charCodeAt(i);if(c===255)k+=b.charCodeAt(++i);else a[k++]=c}
 return {...f,a}})
const at=(x,z)=>{for(let f of forests){let i=Math.floor((x-f.x)/CELL),j=Math.floor((z-f.z)/CELL);if(i>=0&&j>=0&&i<f.w&&j<f.n){let v=f.a[j*f.w+i];if(v)return v}}return 0}
CITY.canopy=at // how high the wood is here, or 0: city/places-sound.js
// ---------------------------------------------------------------- shapes, all for a tree 1 high and 1 wide
// several shapes as one: [shape, width, height, x, y, z], each 1 high and 1 wide itself
function join(parts,leaves){
 let to={position:[],normal:[],uv:[],color:[]}
 for(let [g,w,h,x=0,y=0,z=0,turn=0] of parts){let p=g.attributes.position,m=g.attributes.normal,c=cos(turn),s=sin(turn)
  for(let i=0;i<p.count;i++){let X=p.getX(i),Z=p.getZ(i),N=m.getX(i),M=m.getZ(i);to.position.push((X*c+Z*s)*w+x,p.getY(i)*h+y,(Z*c-X*s)*w+z);to.normal.push(N*c+M*s,m.getY(i),M*c-N*s)}
  to.uv.push(...g.attributes.uv.array);to.color.push(...g.attributes.color.array)}
 let g=new T.BufferGeometry();for(let [k,a] of Object.entries(to))g.setAttribute(k,new T.Float32BufferAttribute(a,k==='uv'?2:3))
 materials.set(g,leaves);foliageSet.add(g);return g}
// single trees shrink away at FAR, and the crowns that stand for four grow there
const fading=(map,from)=>{
 let m=lit(leafMat(map)),was=m.onBeforeCompile;m.onBeforeCompile=s=>{was(s);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float off=distance((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xz,cameraPosition.xz);transformed*=${from?`smoothstep(${FAR-70}.,${FAR-20}.,off)*(1.-smoothstep(${LAST-200}.,${LAST}.,off))`:`1.-smoothstep(${FAR-40}.,${FAR}.,off)`};}`)}
 m.customProgramCacheKey=()=>'forest'+from;return m}
const dark=leafage(['#1d2a17','#2b3c20','#3a4f2a','#4d6535','#657d45'],{long:4,thin:1.7,clump:13,n:560}),grey=leafage(['#333b27','#4c573a','#687450','#87926c','#a3aa86'],{long:7,thin:1.8,clump:15,n:420}),silver=leafage(['#56604f','#7b8673','#a0ab98','#c0c9b8','#d9dfd2'],{long:8,thin:2,clump:14,n:380})
const leaf=[dark,grey,silver].map(m=>[fading(m,0),fading(m,1)])
const lump=(m,o)=>mass(m,{sides:8,rings:4,cards:26,size:.34,lump:.22,...o}),plain=(m,o)=>mass(m,{sides:6,rings:3,cards:0,lump:.26,...o})
const D=leaf[0][0],G=leaf[1][0],V=leaf[2][0]
const crownNear=join([[lump(D),.98,.6,0,.4,0],[lump(D,{cards:12,size:.42}),.62,.36,.26,.3,.12,1],[lump(D,{cards:12,size:.42}),.58,.34,-.22,.33,-.2,3]],D),crownFar=join([[plain(D),1.08,.72,0,.28,0]],D)
const gumNear=join([[lump(G,{cards:20}),.6,.34,.06,.66,.04],[lump(G,{cards:14}),.5,.27,-.24,.52,.1,2],[lump(G,{cards:14}),.46,.25,.2,.44,-.22,4],[lump(G,{cards:10}),.36,.2,-.1,.38,-.2,5]],G),gumFar=join([[plain(G),.72,.42,.03,.58,.02],[plain(G,{rings:2}),.62,.3,-.1,.42,0]],G)
const needleMat=fading(tufts(['#33462a','#435a35','#557044','#6b8553','#7d9462'],92,17,12,2.9,18),0)
const stoneNear=join([[umbrella,1,1]],needleMat),stoneFar=join([[plain(D,{lump:.12}),1,.3,0,.7,0]],D)
// a pine of a plantation: a bare pole, and a narrow crown in the upper half
const pineNear=(()=>{let c=[];for(let i=0;i<9;i++){let t=i/8;c.push(...ring(i<6?5:3,(1-t)*.3+.03,.46+.5*t,.42-.2*t,1.3,i*1.3))}let g=foliage(c,.7,null);return join([[g,1,1]],needleMat)})(),pineFar=join([[plain(D,{lump:.15}),.72,.56,0,.43,0]],D)
const silverNear=join([[lump(V,{cards:22}),.8,.68,0,.3,0]],V),silverFar=join([[plain(V),.85,.72,0,.27,0]],V)
const four=[mass(leaf[0][1],{sides:7,rings:3,cards:0,lump:.4}),mass(leaf[1][1],{sides:7,rings:3,cards:0,lump:.4}),mass(leaf[2][1],{sides:6,rings:2,cards:0,lump:.3})]
// near, far, which of `four`, width for its height, how high the trunk goes, how thick it is, colours of trunk and crown (each from and to)
const KINDS=[
 [crownNear,crownFar,0,.82,.62,.017,0x9b9d9c,[1.5,1.25,1.4],[2.4,1.95,1.95]], // the forest of the kloofs: yellowwood, stinkwood, assegai, rooiels
 [stoneNear,stoneFar,0,.72,.9,.018,0xb3a294,[.8,.78,.8],[1.1,1.02,1.02]],
 [gumNear,gumFar,1,.6,.8,.017,0xe0dace,[1,1,.95],[1.35,1.3,1.2]],
 [crownNear,crownFar,0,.9,.6,.02,0x9a968e,[1.9,1.75,1.5],[2.6,2.25,1.9]],
 [silverNear,silverFar,2,.6,.5,.018,0xb8b4aa,[.85,.88,.85],[1.1,1.12,1.1]],
 [pineNear,pineFar,0,.42,.95,.014,0xa89688,[.75,.76,.76],[1.05,1.0,.98]]]
// 1 high, and 1 thick at the foot. That of the broad trees leans a little and forks into three limbs, the other is a pole
const pole=new T.CylinderGeometry(.3,.5,1,7,1,true);pole.translate(0,.5,0)
const forked=(()=>{
 let p=[],n=[],u=[],tube=(a,b,sides)=>{for(let k=0;k<sides;k++)for(let [q,e] of [[a,k],[b,k],[b,k+1],[a,k],[b,k+1],[a,k+1]]){let t=e/sides*2*PI;p.push(q[0]+q[3]*cos(t),q[1],q[2]-q[3]*sin(t));n.push(cos(t),0,-sin(t));u.push(e/sides,q[1])}}
 tube([0,0,0,.56],[.12,.2,.1,.42],7);tube([.12,.2,.1,.42],[.5,.55,.2,.34],7);for(let e of [[3.4,1.02,.9],[-1.9,.95,2.2],[-.6,1.05,-3]])tube([.5,.53,.2,.27],[...e,.1],5)
 let g=new T.BufferGeometry();for(let [k,a,s] of [['position',p,3],['normal',n,3],['uv',u,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));return g})()
const bark=new T.MeshLambertMaterial({map:materials.get(gumTrunk).map})
// Two crowns in five cast a shadow. With all of them the ground of a closed forest was black, which it is not: much light comes through leaves
const shade=new Map(),shadeOf=m=>{if(!shade.has(m)){
 let d=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:m.map,alphaTest:.38,side:T.DoubleSide});d.customProgramCacheKey=()=>'forest shade'
 d.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed*=step(fract(dot(instanceMatrix[3].xz,vec2(.371,.713))),.4);')};shade.set(m,d)}
 return shade.get(m)}
// ---------------------------------------------------------------- where they stand
const M=new T.Matrix4,turned=new T.Quaternion,up=new T.Vector3(0,1,0),spot=new T.Vector3,size_=new T.Vector3
const add=(l,x,y,z,w,h,turn,r,g,b)=>{M.compose(spot.set(x,y,z),turned.setFromAxisAngle(up,turn),size_.set(w,h,w));l.m.push(...M.elements);l.c.push(r,g,b)}
function copies(g,m,l){
 let o=new T.InstancedMesh(g,m,0);o.count=l.m.length/16;o.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(l.m),16);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(l.c),3)
 Object.assign(o.userData,{still:true,solid:false});o.receiveShadow=true;o.matrixAutoUpdate=false;o.computeBoundingSphere();S.add(o);return o}
const list=()=>({m:[],c:[]}),noise=(x,z)=>hash(Math.floor(x/40)+.5,Math.floor(z/40))
const free=(x,z,r)=>!CITY.clearing?.(x,z)&&roadAt(x,z)[0]>r&&!houseAt(x,z)&&!CITY.paved?.(x,z,.6)
function grow(i,j){
 let X=i*TILE,Z=j*TILE,n=TILE/CELL,sets=new Map(),trees=[]
 for(let a=0;a<n;a++)for(let b=0;b<n;b++){
  let v=at(X+(a+.5)*CELL,Z+(b+.5)*CELL);if(!v)continue
  let k=v>>5,h=v&31,x=X+(a+.5)*CELL,z=Z+(b+.5)*CELL,q=hash(x,z);x+=(hash(z,x+3)-.5)*7.6;z+=(hash(x+7,z)-.5)*7.6;if(!free(x,z,1.6)||CITY.tended?.(x,z))continue
  let K=KINDS[k]||KINDS[0],y=gnd(x,z),t=.5*q+.3*hash(z,x)+.2*noise(x,z),w=clamp(h*K[3]*(.8+.5*hash(x,z+5)),k===5?2.6:3.2,13);h*=.85+.3*q
  if(!sets.has(k))sets.set(k,list());add(sets.get(k),x,y,z,w,h,q*40,...[0,1,2].map(e=>K[7][e]+(K[8][e]-K[7][e])*t))
  trees.push([x,y,z,h,K,t])}
 let made=[...sets].map(([k,l])=>{let K=KINDS[k]||KINDS[0],o=copies(K[1],materials.get(K[1]),l);o.userData.near=K[0];o.userData.far=K[1];return o})
 return {x:X+TILE/2,z:Z+TILE/2,made,trees,trunks:null,solid:[]}}
function stems(t){ // what only shows near by: trunks, and what stops whoever walks into one
 let l=[list(),list()],c=new T.Color;for(let [x,y,z,h,K,k] of t.trees){let r=.06+h*K[5]*.62;c.set(K[6]).multiplyScalar(.75+.4*k);add(l[K[0]===pineNear||K[0]===stoneNear?0:1],x,y-1.2,z,r*2,h*K[4]+1.2,k*30,c.r,c.g,c.b);t.solid.push(solid(x,z,x,z,r,false,true))}
 t.trunks=l.flatMap((q,k)=>{if(!q.m.length)return [];let o=copies(k?forked:pole,bark,q);o.castShadow=true;return [o]})}
const bare=t=>{for(let o of t.trunks||[]){S.remove(o);o.dispose()}t.trunks=null;for(let e of t.solid)offGrid(e);t.solid=[]},drop=t=>{bare(t);for(let o of t.made){S.remove(o);o.dispose()}}
function growWide(i,j){
 let X=i*WIDE,Z=j*WIDE,n=WIDE/16,l=[list(),list(),list()]
 for(let a=0;a<n;a++)for(let b=0;b<n;b++){
  let x=X+(a+.5)*16,z=Z+(b+.5)*16,sum=0,many=0,kind=0;for(let e of [-4,4])for(let f of [-4,4]){let v=at(x+e,z+f);if(v){many++;sum+=v&31;kind=v>>5}}
  if(!many||many<2&&hash(x,z)>.5||roadAt(x,z)[0]<4)continue
  let K=KINDS[kind]||KINDS[0],h=sum/many,t=.5*hash(z,x)+.3*hash(x,z)+.2*noise(x,z),w=(5.5+3.4*many)*(.72+.6*hash(x+5,z));x+=(hash(x,z+1)-.5)*15;z+=(hash(z,x+1)-.5)*15
  add(l[K[2]],x,gnd(x,z)-1,z,w,(h+1)*(.8+.4*hash(z+5,x)),t*50,...[0,1,2].map(e=>(K[7][e]+(K[8][e]-K[7][e])*t)*.92))}
 return {x:X+WIDE/2,z:Z+WIDE/2,made:l.flatMap((q,k)=>q.m.length?[copies(four[k],materials.get(four[k]),q)]:[]),solid:[]}}
// which squares have any tree at all
const squares=S=>{let s=new Set;for(let f of forests)for(let k=0;k<f.a.length;k++)if(f.a[k]){let x=f.x+(k%f.w+.5)*CELL,z=f.z+(Math.floor(k/f.w)+.5)*CELL;s.add(Math.floor(x/S)+','+Math.floor(z/S))}return [...s].map(k=>{let [i,j]=k.split(',').map(Number);return {k,i,j,x:(i+.5)*S,z:(j+.5)*S}})}
const small=squares(TILE),wide=squares(WIDE),tiles=new Map,wides=new Map
let was=[1e9,1e9],ready=false
function follow(x,z){
 let jump=hypot(x-was[0],z-was[1])>150,far=t=>hypot(t.x-x,t.z-z);if(jump||hypot(x-was[0],z-was[1])>12||!ready){was=[x,z];ready=true
  for(let [k,t] of tiles)if(far(t)>GONE+60){drop(t);tiles.delete(k)}
  for(let [k,t] of wides)if(far(t)>LAST+WIDE){drop(t);wides.delete(k)}
  for(let [all,done,reach,make] of [[small,tiles,FAR+TILE*.7,grow],[wide,wides,LAST+WIDE*.5,growWide]]){ // the nearest one, or all of them after a jump across the map
   let l=all.filter(t=>!done.has(t.k)&&far(t)<reach);if(!l.length)continue
   if(jump)for(let t of l)done.set(t.k,make(t.i,t.j));else{let t=l.reduce((a,b)=>far(a)<far(b)?a:b);done.set(t.k,make(t.i,t.j));ready=ready&&l.length<2}}}
 for(let t of tiles.values()){
  let d=Math.max(Math.abs(t.x-x),Math.abs(t.z-z))-TILE/2,close=d<CLOSE;if(close===t.close)continue;t.close=close
  for(let o of t.made){o.geometry=close?o.userData.near:o.userData.far;o.material=materials.get(o.geometry);o.castShadow=close;o.customDepthMaterial=shadeOf(o.material)}
  if(close)stems(t);else bare(t)}}
if(forests.length){let distance=CITY.distance;CITY.distance=(x,z)=>{distance(x,z);follow(x,z)}}
CITY.forest={at,tiles,wides,kinds:KINDS}
}
