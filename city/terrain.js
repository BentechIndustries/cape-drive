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
function height(u,v){ // at a point of the finest grid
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
const kindAt=(x,z)=>CITY.quick(x,z)||inPeak(x,z)||yard(x,z)?1:port(x,z)?3:older(x,z)?inside(x,z,L[0])?2:3:0 // 3: sea, where the heights mean nothing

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
  if(cover[k]>1)y=cover[k]>2?-14:y-deep
  else if(cover[k]){let inner=cover[k-1]&&cover[k+1]&&cover[k-W-2]&&cover[k+W+2]&&cover[k-W-3]&&cover[k-W-1]&&cover[k+W+1]&&cover[k+W+3];y-=inner?deep:edge}
  p[o*3]=HX+(u0+i*s)*FINE;p[o*3+1]=y;p[o*3+2]=HZ+(v0+j*s)*FINE
  let a=(Y[k-1]-Y[k+1])/2,b=(Y[k-W-2]-Y[k+W+2])/2,l=127/hypot(a,step,b);n[o*4]=a*l;n[o*4+1]=step*l;n[o*4+2]=b*l}
 index.rim.forEach((k,i)=>{let o=W*W+i;p[o*3]=p[k*3];p[o*3+1]=p[k*3+1]-Math.max(1.5,step*.45);p[o*3+2]=p[k*3+2];for(let c=0;c<3;c++)n[o*4+c]=n[k*4+c]})
 let g=new T.BufferGeometry();g.setAttribute('position',CITY.sentOnce(new T.BufferAttribute(p,3)));g.setAttribute('normal',CITY.sentOnce(new T.BufferAttribute(n,4,true)));g.setIndex(index.ix)
 let half=N*step/2;g.boundingSphere=new T.Sphere(new T.Vector3(p[0]+half,(low+high)/2,p[2]+half),hypot(half,(high-low)/2+deep+step,half))
 let o=new T.Mesh(g,material);o.receiveShadow=true;o.castShadow=false;o.userData.solid=false;o.userData.still=true;o.visible=false;o.matrixAutoUpdate=false;hills.add(o)
 return {o,used:0}}

// ---------------------------------------------------------------- what it looks like
// The colours come from a satellite picture (city/ground.js) with one point for each point of the grid. Grain, bushes and bare rock are
// added in the shader.
const photo=loader.load(CITY.groundPhoto);CITY.groundPhoto=null;photo.colorSpace=T.SRGBColorSpace;photo.flipY=false;photo.anisotropy=4
const material=new T.MeshLambertMaterial({color:0xffffff})
// from 2 km away the depth buffer can't tell this from the ground of the squares above it: see polygonOffsetUnits
Object.assign(material,{polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:8})
material.onBeforeCompile=s=>{
 s.uniforms.groundPhoto={value:photo};s.uniforms.peakPhoto={value:peakPhoto};Object.assign(s.uniforms,NEARBY)
 s.vertexShader='varying vec3 vUp;\n'+PIN+s.vertexShader.replace('#include <begin_vertex>',PINV+'vUp=normal;')
 s.fragmentShader='uniform sampler2D groundPhoto;varying vec3 vUp;\n'+PIN+NOISE+HILLSIDE+ROCK+s.fragmentShader.replace('#include <color_fragment>',`
  vec3 p=vAt,nu=normalize(vUp);float far=length(cameraPosition-p);
  vec3 seen=texture2D(groundPhoto,(p.xz-vec2(${HX}.,${HZ}.)+7.)/vec2(${HW*HC}.,${HN*HC}.)).rgb;
  float grey=dot(seen,vec3(.333)),rough_=fbm(p.xz*.05),fineN=fbm(p.xz*.23+5.),close=exp(-far*.0006);
  float sand=smoothstep(.0,-2.2,p.y+1.2*(rough_-.5));
  float steep=smoothstep(.86,.68,nu.y+.22*(fineN-.5));
  float rock=steep*smoothstep(50.,130.,p.y+60.*(rough_-.5));
  vec3 veld=mix(vec3(.085,.095,.045),seen,mix(.72,1.,sand))*mix(vec3(.84,1.,.74),vec3(1.02,1.,.92),rough_)*(.72+.5*fbm(p.xz*.016+2.));
  float bush=smoothstep(.45,.62,fbm(p.xz*.085)+.3*(fineN-.5));
  veld=mix(veld,veld*vec3(.46,.56,.42),bush*.65*smoothstep(.5,.2,grey)*(1.-sand)*close);
  veld*=1.+(.44*vn(p.xz*.6)-.2)*close;
  // single plants, from some 300 m on
  float plants=vn(p.xz*.42+7.)+.45*vn(p.xz*1.5)+.25*vn(p.xz*3.7);
  veld*=mix(1.,mix(1.22,.5,smoothstep(.72,1.05,plants)),exp(-far*.005)*(1.-sand));
  // flat grey rock between the plants on top of the mountains
  float slab=smoothstep(.10,.22,grey+.10*(fineN-.5))*smoothstep(220.,330.,p.y)*(1.-steep);
  veld=mix(veld,vec3(.33,.31,.28)*(.5+.7*fineN),slab*.6*smoothstep(.4,.6,fbm(p.xz*.12+3.)));
  float beach=sand*smoothstep(.12,.22,seen.r);
  veld=mix(veld*underfoot(p.xz),vec3(.62,.55,.43)*(.86+.22*rough_)*(.94+.12*vn(p.xz*2.3)*close)*mix(vec3(.62,.58,.54),vec3(1.),smoothstep(-3.6,-3.,p.y+.3*(rough_-.5))),beach);
  diffuseColor.rgb=mix(veld,stoneAt(p,veld,far),rock);`)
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
CITY.terrain.state=()=>({pieces:pieces.size,shown:shown.length,open})
}
