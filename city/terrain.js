'use strict' // keeps the names of the functions below out of the game's own
// The open ground of the island: mountains, veld, beaches and every suburb that is not built yet. The land grid of
// index.html is cut into pieces of 32 by 32 squares, fine ones near the player (3.5 m a square) and coarser ones further
// away, up to 224 m a square. Pieces are made when they are first needed and the ones not used for a while are dropped.
// Where city squares, the older districts or Lion's Head have ground of their own this lies below it, and is what one
// sees of them from far away.
if(isGL){
const N=32,FINE=HC/4,TOP=6 // the coarsest size: TOP doublings of the finest
const KEEP=CITY.small?150:260,BUDGET=3 // pieces kept, and milliseconds per frame for new ones
const HIDDEN=-4 // land lower than this lies under the sea

// ---------------------------------------------------------------- heights
const place=(k,n)=>k<0?0:k>n-1?n-1:k
const top=CITY.table,TI=(top.x-HX)/FINE,TJ=(top.z-HZ)/FINE
function height(u,v){ // at a point of the finest grid
 if(u>=TI&&v>=TJ&&u<TI+top.w&&v<TJ+top.n)return top.h[(v-TJ)*top.w+u-TI]/50-20
 let i=u>>2,j=v>>2,f=(u&3)/4,g=(v&3)/4,a=place(i,HW),b=place(i+1,HW),c=place(j,HN)*HW,d=place(j+1,HN)*HW
 return (land[c+a]*(1-f)+land[c+b]*f)*(1-g)+(land[d+a]*(1-f)+land[d+b]*f)*g}
// does something else draw the ground here?
const older=(x,z)=>x>HX+HI0*HC-1&&x<HX+HW0*HC&&z<HZ+HN0*HC&&CITY.shareAt(x,z)<1
// the harbour draws its quays itself, and the heights know nothing of its basins
const port=(x,z)=>x>2560&&x<8800&&z<510&&(inside(x,z,HARBOUR.zone)||HARBOUR.sea.some(p=>inside(x,z,p[0])&&!p.slice(1).some(h=>inside(x,z,h))))
let paved=null
function yard(x,z){ // the paving behind the quays
 if(x<6900||x>8100||z>650||z<-1000)return false
 if(!paved){let [v,ix]=HARBOUR.yard;paved=[];for(let i=0;i<ix.length;i+=3){let t=[0,1,2].map(k=>[v[ix[i+k]*2]/10,v[ix[i+k]*2+1]/10]);if(t.some(q=>q[0]>6900))paved.push([t,Math.min(...t.map(q=>q[0])),Math.max(...t.map(q=>q[0])),Math.min(...t.map(q=>q[1])),Math.max(...t.map(q=>q[1]))])}}
 for(let [t,a,b,c,d] of paved)if(x>=a&&x<=b&&z>=c&&z<=d&&inside(x,z,t))return true
 return false}
// In the older districts some points of the height grid carry measured heights, although the ground there is still the
// district's own. Spots of up to SPOT points with no opening to the hills, and slivers along the edge of the city
// squares, are such ground too. Without this the veld comes through the streets in patches.
const SPOT=60
let spots=null
function patch(x,z){
 let W=HW0-HI0,at=(i,j)=>i<0||j<0||i>=W||j>=HN0?0:spots[j*W+i],i=Math.round((x-HX)/HC)-HI0,j=Math.round((z-HZ)/HC)
 if(i<0||j<0||i>=W||j>=HN0)return false
 if(!spots){ // 1 district, 2 city square, 3 open, 4 a closed spot
  spots=new Uint8Array(W*HN0)
  for(let j=0;j<HN0;j++)for(let i=0;i<W;i++){let x=HX+(i+HI0)*HC,z=HZ+j*HC;spots[j*W+i]=CITY.quick(x,z)||inPeak(x,z)?2:CITY.shareAt(x,z)<1?1:3}
  let seen=new Uint8Array(W*HN0)
  for(let k=0;k<seen.length;k++)if(spots[k]===3&&!seen[k]){
   let list=[k],rim=false;seen[k]=1
   for(let n=0;n<list.length;n++){let q=list[n],i=q%W,j=(q-i)/W;if(!i||!j||i===W-1||j===HN0-1)rim=true;for(let o of [q-1,q+1,q-W,q+W])if(o>=0&&o<seen.length&&spots[o]===3&&!seen[o]){seen[o]=1;list.push(o)}}
   if(!rim&&list.length<=SPOT)for(let q of list)spots[q]=4}}
 let own=at(i,j);if(own!==2)return own===4
 for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(at(i+a,j+b)===1||at(i+a,j+b)===4)return true
 return false}
// 3: sea, where the heights mean nothing, also off Granger Bay in the corner between the older ground and the harbour. 4: a gap between two grounds
const kindAt=(x,z)=>CITY.sealLanding?.near(x,z)?3:CITY.quick(x,z)||inPeak(x,z)||yard(x,z)?1:CITY.inPond?.(x,z)?2:port(x,z)?3:older(x,z)?inside(x,z,L[0])?2:3:x>2300&&x<=2560&&z<-1860&&!inside(x,z,L[0])?3:patch(x,z)?4:0

// ---------------------------------------------------------------- one piece
const index=(()=>{let a=[],W=N+1,quad=(a,b,c,d,out)=>out.push(a,c,b,b,c,d)
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){let k=j*W+i;quad(k,k+1,k+W,k+W+1,a)}
 // a skirt hangs from the rim, so that nothing shows through between pieces of different sizes
 let rim=[];for(let i=0;i<N;i++)rim.push(i);for(let j=0;j<N;j++)rim.push(j*W+N);for(let i=N;i>0;i--)rim.push(N*W+i);for(let j=N;j>0;j--)rim.push(j*W)
 let at=W*W;rim.forEach((k,i)=>{let n=(i+1)%rim.length;a.push(k,rim[n],at+i,rim[n],at+n,at+i)})
 return {rim,ix:new T.BufferAttribute(new Uint16Array(a),1)}})()
function build(level,I,J){
 let s=1<<level,W=N+1,step=FINE*s,u0=I*N*s,v0=J*N*s,cover=new Uint8Array((W+2)*(W+2)),Y=new Float32Array((W+2)*(W+2)),low=1e9,high=-1e9
 for(let j=-1;j<=W;j++)for(let i=-1;i<=W;i++){let k=(j+1)*(W+2)+i+1,u=u0+i*s,v=v0+j*s;Y[k]=height(u,v);if(i>=0&&j>=0&&i<W&&j<W){low=Math.min(low,Y[k]);high=Math.max(high,Y[k])}}
 if(high<HIDDEN)return {empty:true}
 for(let j=-1;j<=W;j++)for(let i=-1;i<=W;i++)cover[(j+1)*(W+2)+i+1]=kindAt(HX+(u0+i*s)*FINE,HZ+(v0+j*s)*FINE)
 let count=W*W+index.rim.length,p=new Float32Array(count*3),n=new Int8Array(count*4),deep=level<2?6:8,edge=level<2?.05:.4
 for(let j=0;j<W;j++)for(let i=0;i<W;i++){
  let k=(j+1)*(W+2)+i+1,o=j*W+i,y=Y[k]
  if(cover[k]>1)y=cover[k]===4?y-.4:cover[k]>2?-14:y-deep
  else if(cover[k]){let inner=cover[k-1]&&cover[k+1]&&cover[k-W-2]&&cover[k+W+2]&&cover[k-W-3]&&cover[k-W-1]&&cover[k+W+1]&&cover[k+W+3];y-=inner?deep:edge}
  p[o*3]=HX+(u0+i*s)*FINE;p[o*3+1]=y;p[o*3+2]=HZ+(v0+j*s)*FINE
  let a=(Y[k-1]-Y[k+1])/2,b=(Y[k-W-2]-Y[k+W+2])/2,l=127/hypot(a,step,b);n[o*4]=a*l;n[o*4+1]=step*l;n[o*4+2]=b*l}
 // beside a cliff the piece next door can lie much lower
 let drop=k=>{let q=(Math.floor(k/W)+1)*(W+2)+k%W+1,y=Y[q],m=0;for(let d of [1,W+1,W+2,W+3])m=Math.max(m,Math.abs(Y[q-d]-y),Math.abs(Y[q+d]-y));return m*1.1}
 index.rim.forEach((k,i)=>{let o=W*W+i;p[o*3]=p[k*3];p[o*3+1]=p[k*3+1]-Math.max(1.5,step*.45,drop(k));p[o*3+2]=p[k*3+2];for(let c=0;c<3;c++)n[o*4+c]=n[k*4+c]})
 let g=new T.BufferGeometry();g.setAttribute('position',CITY.sentOnce(new T.BufferAttribute(p,3)));g.setAttribute('normal',CITY.sentOnce(new T.BufferAttribute(n,4,true)));g.setIndex(index.ix)
 let half=N*step/2;g.boundingSphere=new T.Sphere(new T.Vector3(p[0]+half,(low+high)/2,p[2]+half),hypot(half,(high-low)/2+deep+step,half))
 let o=new T.Mesh(g,material);o.receiveShadow=true;o.castShadow=false;o.userData.solid=false;o.userData.still=true;o.visible=false;o.matrixAutoUpdate=false;hills.add(o)
 return {o,used:0}}

// ---------------------------------------------------------------- what it looks like
const material=new T.MeshStandardMaterial({color:0xffffff,roughness:.95,metalness:0,envMapIntensity:.55}) // as the ground of the squares, so that the two meet without a line
// from 2 km away the depth buffer can't tell this from the ground of the squares above it: see polygonOffsetUnits
Object.assign(material,{polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:8})
material.onBeforeCompile=s=>{
 s.uniforms.groundPhoto=groundPhoto;s.uniforms.peakPhoto={value:peakPhoto};Object.assign(s.uniforms,NEARBY)
 s.vertexShader='varying vec3 vUp;\n'+PIN+s.vertexShader.replace('#include <begin_vertex>',PINV+'vUp=normal;')
 s.fragmentShader='varying vec3 vUp;\n'+PIN+NOISE+HILLSIDE+ROCK+OPEN+s.fragmentShader.replace('#include <color_fragment>',`
  vec3 p=vAt,nu=normalize(vUp);float far=length(cameraPosition-p);
  float rock=rockAt(p,nu);
  diffuseColor.rgb=openGround(p,nu,far,rock);`)
 .replace('#include <normal_fragment_maps>',`
  if(far<2600.){float e=max(1.6,far*.003),tiny=smoothstep(700.,150.,far),h0=relief(vAt,rock,tiny);
  vec3 dn=vec3(relief(vAt+vec3(e,0.,0.),rock,tiny)-h0,(relief(vAt+vec3(0.,e,0.),rock,tiny)-h0)*rock,relief(vAt+vec3(0.,0.,e),rock,tiny)-h0)/e;
  normal=normalize((viewMatrix*vec4(normalize(nu-dn*mix(.35,1.,rock)*smoothstep(-1.,4.,p.y)*smoothstep(2600.,1500.,far)),0.)).xyz);}`)}

// ---------------------------------------------------------------- which pieces to show
const pieces=new Map(),key=(l,i,j)=>(l*4096+i)*4096+j
let turn=0,wanted=[],shown=[],showing=[]
const reachOf=()=>CITY.small?.85:({low:1.05,standard:1.35,high:1.7})[quality]||1.35
function away(l,i,j,x,z){let size=N*FINE*(1<<l),a=HX+i*size,b=HZ+j*size;return hypot(Math.max(a-x,0,x-a-size),Math.max(b-z,0,z-b-size))}
function choose(l,i,j,x,z,reach){
 let k=key(l,i,j),q=pieces.get(k);if(!q){wanted.push([l,i,j,k]);return false}
 q.used=turn;if(q.empty)return true
 if(l>0&&away(l,i,j,x,z)<N*FINE*(1<<l)*reach){
  // four smaller ones, once all of them are there
  let ready=true;for(let c=0;c<4;c++){let kk=key(l-1,i*2+(c&1),j*2+(c>>1));if(!pieces.has(kk)){wanted.push([l-1,i*2+(c&1),j*2+(c>>1),kk]);ready=false}else pieces.get(kk).used=turn}
  if(ready){for(let c=0;c<4;c++)choose(l-1,i*2+(c&1),j*2+(c>>1),x,z,reach);return true}}
 showing.push(q.o);return true}
const ACROSS=Math.ceil((HW-1)*4/(N<<TOP)),DOWN=Math.ceil((HN-1)*4/(N<<TOP))
let lastX=1e9,lastZ=1e9,when=0,open=true
CITY.terrain=(x,z)=>{
 let now=performance.now(),jump=hypot(x-lastX,z-lastZ)>400
 if(!open&&hypot(x-lastX,z-lastZ)<12&&now-when<400)return
 when=now;lastX=x;lastZ=z
 let reach=reachOf()
 for(let round=0;round<TOP+3;round++){
  turn++;wanted=[];showing=[]
  for(let j=0;j<DOWN;j++)for(let i=0;i<ACROSS;i++)choose(TOP,i,j,x,z,reach)
  open=wanted.length>0;if(!open)break
  for(let [l,i,j,k] of wanted){pieces.set(k,build(l,i,j));pieces.get(k).used=turn;if(!jump&&performance.now()-now>BUDGET)break}
  if(!jump)break}
 for(let o of shown)o.visible=false
 for(let o of showing)o.visible=true
 shown=showing
 if(pieces.size>KEEP*1.25){
  let old=[...pieces].filter(([,q])=>q.used<turn-2).sort((a,b)=>a[1].used-b[1].used).slice(0,pieces.size-KEEP)
  for(let [k,q] of old){if(q.o){hills.remove(q.o);q.o.geometry.dispose()}pieces.delete(k)}}}
let distance=CITY.distance;CITY.distance=(x,z)=>{CITY.terrain(x,z);distance(x,z)}
CITY.terrain.material=material // for the ground beside a pond, see city/ponds.js
CITY.terrain.state=()=>({pieces:pieces.size,shown:shown.length,open})
}
