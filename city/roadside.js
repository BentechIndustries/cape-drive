'use strict';
// What was built along Victoria Road between Bakoven and Suikerbossie: concrete kerbs, the steel barrier on timber posts and
// the wire-rope barrier on the side of the sea, the whitewashed wall under the orange cutting at Oudekraal, and walls of tan
// stone. After Street View (September 2026), by eye. s and o are metres along the road and across it, see city/victoria-road.js.
{
const road=CITY.victoriaRoad,{at,near,ramp,mouths}=road,PART=240
const mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const noise=(x,z)=>{let i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;u*=u*(3-2*u);v*=v*(3-2*v);let h=(a,b)=>hash(i+a+.3,j+b+.7);return (h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v}
const edge=(s,side)=>ramp(road.wide,s,side<0?1:2)
const floor=(s,o)=>{let y=k=>townGnd(...at(clamp(s+k,0,road.long),o));return .5*y(0)+.25*(y(-4)+y(4))} // the ground, without the creases of its grid

// ---------------------------------------------------------------- where it stands. side: -1 the mountain, 1 the sea
const STEEL=[[4012,4467,1],[4742,4968,1]]
const ROPE=[[4467,4670,1]]
const NOKERB=[[3946,4012,1],[4669,4742,1],[3963,4037,-1]] // the car park and the lay-by lie level with the road
const WHITEWASH=[[3964,4036]]
const CHEVRONS=[4006]
// walls of stone: height, thickness, and the line as [metres along, across]
const STONE=[[.62,.42,[[3946.4,6.1],[3947,8.6],[3951,10.1],[3979,14.9],[3989,17.3],[3997.5,16.1],[4006,12.4],[4011.4,6.9]]]]
// how wide the mown grass between the kerb and the bush is, on the side of the mountain and of the sea
const VERGE=[[0,2.2,1.6],[3940,2.4,1.6],[4036,2.4,2],[4042,8,2],[4084,8,2],[4094,2.6,2],[4240,1.6,2],[4364,2,2],[4378,4,2],[4406,3.4,2],[4438,3.2,2],[4444,1.6,2],[4500,1.4,2.4],[4680,1.4,2],[7404,2,2]]
const RETAIN=[[4204,4240]] // holds the slope: city/atlantic.js cuts the ground upright behind it

// ---------------------------------------------------------------- building
const C3=h=>{let c=new T.Color(h);return [c.r,c.g,c.b]}
const CONCRETE=C3(0xbdb3a1),GUTTER=C3(0xb09a7e),TIMBER=C3(0x4b3c2f),ZINC=C3(0xa9a69c),RUST=C3(0x7a5a41),PALE=C3(0xb4b9bc),WHITE=C3(0xe6dfd0),DIRT=C3(0xb07a52),BLACK=C3(0x1c1c1c),CREAM=C3(0xe9e2cf)
// stones of all sizes laid in rows
const packed=(()=>{
 let W=512,cv=document.createElement('canvas');cv.width=cv.height=W;let b=cv.getContext('2d'),k=0,r=()=>hash(++k,7.3);b.fillStyle='#6d543a';b.fillRect(0,0,W,W)
 for(let y=0;y<W-20;){let h=20+r()*24;if(y+h>W-20)h=W-y
  let x0=r()*W;for(let x=0;x<W-4;){let w=24+r()*62;if(x+w>W-24)w=W-x
   let l=44+r()*20,hue=31+r()*8,sat=20+r()*16,skew=()=>(r()-.5)*6,p=[[2,2],[w-2,2],[w-2,h-2],[2,h-2]].map(([a,c])=>[a+skew(),c+skew()])
   for(let shift of [0,-W]){let X=x+x0+shift;if(X>W||X+w<0)continue
    let path=(e=0)=>{b.beginPath();p.forEach(([a,c],i)=>b[i?'lineTo':'moveTo'](X+a+(a<w/2?e:-e),y+c+(c<h/2?e:-e)));b.closePath()}
    b.fillStyle=`hsl(${hue},${sat}%,${l-13}%)`;path();b.fill();b.fillStyle=`hsl(${hue},${sat}%,${l}%)`;path(2.4);b.fill();b.fillStyle=`hsla(${hue},${sat}%,${l+12}%,.5)`;b.fillRect(X+6,y+5,w-12,3)}
   x+=w}
  y+=h}
 let px=b.getImageData(0,0,W,W);for(let i=0;i<px.data.length;i+=4){let n=(hash(i,3)-.5)*34;for(let c=0;c<3;c++)px.data[i+c]+=n}
 b.putImageData(px,0,0);let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t})()
const LOOKS={plain:new T.MeshStandardMaterial({vertexColors:true,roughness:.93,envMapIntensity:.4}),steel:new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.35,envMapIntensity:.7,side:T.DoubleSide}),packed:new T.MeshStandardMaterial({vertexColors:true,map:packed,roughness:.95,envMapIntensity:.35})}
const REACH={plain:900,steel:800,packed:1200}
const kits=new Map
const kit=(look,s)=>{let k=look+Math.floor(s/PART);if(!kits.has(k))kits.set(k,{look,p:[],n:[],c:[],u:[],i:[]});return kits.get(k)}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],minus=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],unit=a=>{let l=Math.hypot(...a)||1;return [a[0]/l,a[1]/l,a[2]/l]}
// Draws one outline along a line. ring(t): the outline there as [x,y,z] points, from the foot on the side of the road up and
// over to the other side. paint(t,j): the colour of its j-th point. turn: 1 if the road lies on the left of the line.
function loft(look,s0,stops,ring,paint,turn,soft=false,wide=2.4){
 let rings=stops.map(ring),m=rings[0].length,run=0,g=kit(look,s0)
 let along=rings.map((r,i)=>r.map((_,j)=>unit(minus(rings[Math.min(i+1,rings.length-1)][j],rings[Math.max(i-1,0)][j]))))
 let side=(i,j)=>unit(cross(minus(rings[i][j+1],rings[i][j]),along[i][j]).map(v=>v*turn)),at0=g.p.length/3
 let runs=rings.map((r,i)=>i?run+=Math.hypot(...minus(r[0],rings[i-1][0])):0)
 rings.forEach((r,i)=>{let up=0;for(let j=0;j<m-1;j++){
  let n=side(i,j),a=n,b=n;if(soft){if(j)a=unit(side(i,j-1).map((v,k)=>v+n[k]));if(j<m-2)b=unit(side(i,j+1).map((v,k)=>v+n[k]))}
  let high=Math.hypot(...minus(r[j+1],r[j]));g.p.push(...r[j],...r[j+1]);g.n.push(...a,...b);g.c.push(...paint(stops[i],j),...paint(stops[i],j+1));g.u.push(runs[i]/wide,up/wide,runs[i]/wide,(up+high)/wide);up+=high}})
 let w=(m-1)*2;for(let i=0;i<rings.length-1;i++)for(let j=0;j<m-1;j++){let a=at0+i*w+j*2,b=a+1,c=a+w,d=c+1;turn>0?g.i.push(a,b,c,b,d,c):g.i.push(a,c,b,b,c,d)}
 // the ends, closed with a fan
 if(!soft)for(let e of [0,rings.length-1]){let r=rings[e],n=along[e][0].map(v=>e?v:-v),k=g.p.length/3;r.forEach((q,j)=>{g.p.push(...q);g.n.push(...n);g.c.push(...paint(stops[e],j));g.u.push(j%2,j>>1)});for(let j=1;j<m-1;j++)(e?1:-1)*turn>0?g.i.push(k,k+j,k+j+1):g.i.push(k,k+j+1,k+j)}}
const stops=(a,b,step)=>{let n=Math.max(1,Math.round((b-a)/step));return Array.from({length:n+1},(_,i)=>mix(a,b,i/n))}
// a box on the ground: s, o, height of its foot and its top, half its length along the road and across
function post(look,s,o,y0,y1,l,w,colour){
 let g=kit(look,s),[x,z,u,v]=at(s,o),k=g.p.length/3,A=[v*l,0,-u*l],B=[u*w,0,v*w] // along, across
 for(let [n,a,b] of [[[v,0,-u],B,1],[[-v,0,u],B,1],[[u,0,v],A,1],[[-u,0,-v],A,1]]){let c=n[0]*A[0]+n[2]*A[2],e=n[0]*B[0]+n[2]*B[2],m=[x+(Math.abs(c)>Math.abs(e)?A[0]*Math.sign(c):B[0]*Math.sign(e)),z+(Math.abs(c)>Math.abs(e)?A[2]*Math.sign(c):B[2]*Math.sign(e))]
  let q=g.p.length/3;for(let [t,y] of [[-1,y0],[1,y0],[1,y1],[-1,y1]]){g.p.push(m[0]+a[0]*t,y,m[1]+a[2]*t);g.n.push(...n);g.c.push(...colour);g.u.push(t,y)}
  let out=cross([a[0],0,a[2]],[0,1,0]);out[0]*n[0]+out[2]*n[2]>0?g.i.push(q,q+1,q+2,q,q+2,q+3):g.i.push(q,q+2,q+1,q,q+3,q+2)}
 let q=g.p.length/3;for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){g.p.push(x+A[0]*a+B[0]*b,y1,z+A[2]*a+B[2]*b);g.n.push(0,1,0);g.c.push(...colour);g.u.push(a,b)}
 let e=cross([A[0],0,A[2]],[B[0],0,B[2]])[1];e>0?g.i.push(q,q+1,q+2,q,q+2,q+3):g.i.push(q,q+2,q+1,q,q+3,q+2)}
const block=(s,o,S,O,r,high)=>{let [x,z]=at(s,o),[u,v]=at(S,O),y=townGnd((x+u)/2,(z+v)/2);solid(x,z,u,v,r,false,false,y-.5,y+high)}
const ringAt=(s,list)=>list.map(([o,y])=>{let [x,z]=at(s,o);return [x,y,z]})

// ---------------------------------------------------------------- kerbs
const open=(s,side)=>mouths.some(m=>m[1]===side&&Math.abs(s-m[0])<m[2]+1.5)||NOKERB.some(([a,b,k])=>k===side&&s>a&&s<b)
for(let side of [-1,1])for(let [a,b] of road.parts){
 let from=null;for(let s=a+3;s<=b;s+=3){
  let shut=s+3>b||open(s,side)||from!==null&&s-from>=120;if(from===null){if(!open(s,side))from=s;continue}
  if(!shut)continue
  let to=open(s,side)?s-3:s;if(to>from){
   let ends=[open(from-3,side)||from<=a+3,open(to+3,side)||to+3>b],low=s=>.12*Math.min(ends[0]?smooth(from-.2,from+1.2,s):1,ends[1]?smooth(to+.2,to-1.2,s):1) // it dips where a side street begins
   loft('plain',from,[...ends[0]?[from,from+.6]:[],...stops(from+(ends[0]?1.2:0),to-(ends[1]?1.2:0),4),...ends[1]?[to-.6,to]:[]],s=>{let e=edge(s,side),y=floor(s,side*e),h=low(s);return ringAt(s,[[side*(e-.01),y-.2],[side*e,y+h-.015],[side*(e+.03),y+h],[side*(e+.16),y+h],[side*(e+.18),y-.3]])},
    (s,j)=>CONCRETE.map(v=>v*(.72+.4*noise(s*.7,side*3+j*.2))*(j===1?.8:1)),side)}
  from=open(s,side)?null:to}}

// ---------------------------------------------------------------- the verges: rough grass that is mown now and then, with a ragged edge
{
 let black=new T.DataTexture(new Uint8Array(4),1,1);black.needsUpdate=true
 let turf=Object.assign(groundMaterial({...GROUND[7],tint:0xe2d798,gain:1.42},'top',{townMap:{value:black},townBox:{value:new T.Vector3(0,0,1e6)}}),{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),was=turf.onBeforeCompile,key=turf.customProgramCacheKey()
 turf.onBeforeCompile=s=>{was(s)
  s.vertexShader='attribute float rim;varying float vRim;\n'+s.vertexShader.replace('void main() {','void main() {\nvRim=rim;')
  s.fragmentShader='varying float vRim;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`
   float bald=vn(vAt.xz*.55+11.)+.35*vn(vAt.xz*2.7);if(vRim+.5*(bald-.6)>.86)discard; // earth shows at the edge and in worn spots
   diffuseColor.rgb*=mix(vec3(1.),vec3(1.16,.98,.72),smoothstep(.45,.9,bald))*(.84+.32*vn(vAt.xz*7.));`)}
 turf.customProgramCacheKey=()=>key+' verge'
 for(let side of [-1,1])for(let [a,b] of road.parts){
  let shut=s=>open(s,side),from=null
  for(let s=a+3;s<=b;s+=3){
   if(from===null){if(!shut(s))from=s;continue}
   let end=shut(s)||s+3>b;if(!end&&s-from<PART)continue
   let to=shut(s)?s-3:s;if(to>from){
    let list=stops(from,to,3),p=[],r=[],uv=[],i=[],ACROSS=[0,.3,.6,.85,1.15]
    list.forEach((s,n)=>{let e=edge(s,side)+.17,w=ramp(VERGE,s,side<0?1:2);ACROSS.forEach((t,k)=>{let [x,z]=at(s,side*(e+w*t));p.push(x,gnd(x,z)+.03,z);r.push(t);uv.push(x/GROUND[7].k,z/GROUND[7].k);if(n&&k){let d=p.length/3-1,m=ACROSS.length,q=[d-m-1,d-m,d-1,d];side>0?i.push(q[0],q[2],q[1],q[1],q[2],q[3]):i.push(q[0],q[1],q[2],q[1],q[3],q[2])}})})
    let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('rim',new T.Float32BufferAttribute(r,1));g.setIndex(i);g.computeVertexNormals();g.computeBoundingSphere()
    let o=new T.Mesh(g,turf);Object.assign(o.userData,{within:1200,still:true,solid:false});o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o)}
   from=shut(s)?null:to}}}

// ---------------------------------------------------------------- the steel barrier: a W-shaped beam on posts of dark timber
{
 const SPAN=3.81,BEAM=[[0,.435],[.02,.45],[.083,.50],[.083,.53],[0,.585],[0,.615],[.083,.67],[.083,.70],[.02,.75],[0,.765]],BEHIND=.56
 for(let [a,b,side] of STEEL){
  let n=Math.round((b-a)/SPAN),span=(b-a)/n
  // at both ends the beam turns away from the road, so that no car runs into the end of it
  let aside=s=>{let d=Math.min(s-a,b-s);return d<2?.6*(1-d/2)**2:0}
  for(let k=0;k<n;k+=20){let from=a+k*span,to=Math.min(b,from+20*span)
   loft('steel',from,stops(from,to,span/2).flatMap((s,i,l)=>s<a+2&&i<2||s>b-2&&i>l.length-3?i?[s-.6,s]:[s,s+.6]:[s]).filter((s,i,l)=>s>=from&&s<=to&&(!i||s>l[i-1]+.05)),
    s=>{let e=edge(s,side)+BEHIND-.075+aside(s),y=floor(s,side*(e+.1));return ringAt(s,BEAM.map(([out,h])=>[side*(e-out),y+h]))},
    (s,j)=>{let joint=Math.abs((s-a)/span-Math.round((s-a)/span))<.05,t=noise(s*.45+9,j*.6),k=.62+.55*noise(s*.13,j*.9+3);return ZINC.map((v,c)=>mix(v*k,RUST[c]*.8,(joint?.35:0)+.35*smooth(.62,.85,t)))},side,true)}
  for(let k=0;k<=n;k++){let s=a+k*span,o=side*(edge(s,side)+BEHIND+aside(s)),y=floor(s,o),w=.8+.4*hash(k,a);post('plain',s,o,y-.6,y+.74,.075,.075,TIMBER.map(v=>v*w))
   if(k%4===2){let f=.05;post('plain',s,o,y+.74,y+.84,.012,f,k%8===2?C3(0xd8d6cf):C3(0xa32219))}
   if(k<n)block(s,o,s+span,side*(edge(s+span,side)+BEHIND+aside(s+span)),.12,.78)}}
}

// ---------------------------------------------------------------- four steel ropes through slim posts
for(let [a,b,side] of ROPE){
 let n=Math.round((b-a)/4),span=(b-a)/n,out=s=>side*(edge(s,side)+.95),ROPES=[.40,.50,.60,.70]
 for(let k=0;k<n;k+=16){let from=a+k*span,to=Math.min(b,from+16*span)
  ROPES.forEach((h,i)=>loft('steel',from,stops(from,to,span),s=>{let y=floor(s,out(s)),o=out(s)+side*.012*(i%2?1:-1),d=Math.min(s-a,b-s),q=y+h*smooth(-.5,5,d);return ringAt(s,[[o-side*.011,q-.008],[o,q+.012],[o+side*.011,q-.008]])},()=>PALE.map(v=>v*.8),side,true))}
 for(let k=0;k<=n;k++){let s=a+k*span,o=out(s),y=floor(s,o)
  if(k&&k<n){post('steel',s,o,y-.3,y+.76,.05,.012,PALE);for(let e of [-1,1])post('steel',s+e*.045,o+side*.02,y-.3,y+.76,.006,.03,PALE);post('plain',s,o,y-.1,y+.03,.16,.14,CONCRETE)}
  else post('plain',s,o,y-.3,y+.12,.5,.25,CONCRETE)
  if(k<n)block(s,o,s+span,out(s+span),.08,.74)}}

// ---------------------------------------------------------------- the whitewashed wall under the orange cutting
for(let [a,b] of WHITEWASH){
 let side=-1,high=s=>.72*Math.min(smooth(a-.1,a+.9,s),smooth(b+.1,b-.9,s))+.04,face=(s,h)=>{let e=edge(s,side)+.42+.22*h/.72;return [side*e,floor(s,side*e)+h]}
 loft('plain',a,[a,a+.45,...stops(a+.9,b-.9,1),b-.45,b],s=>{let e=edge(s,side),y=floor(s,side*e),h=high(s);return ringAt(s,[[side*(e-.02),y-.1],[side*e,y+.015],[side*(e+.4),y+.09],face(s,.12*h/.72+.02),face(s,h*.45),face(s,h),[side*(e+.70),y+h+.03],[side*(e+.98),y+h+.02],[side*(e+1),y-.2]])},
  (s,j)=>{if(j<3)return GUTTER.map(v=>v*(.75+.4*noise(s*.8,j)));let worn=smooth(.45,.8,noise(s*.9+j*3.1,j*1.7)+(j===3?.25:0));return WHITE.map((v,c)=>mix(v,DIRT[c],worn*.6)*(.82+.25*noise(s*2.3,j*2)))},side)
 // black and white arrows painted on it where the bend begins
 for(let s0 of CHEVRONS)if(s0>a&&s0<b)for(let k=0;k<3;k++)for(let [h0,h1,p,q] of [[.09,.39,0,.34],[.39,.70,.34,0]]){
  let g=kit('plain',s0),n0=g.p.length/3
  for(let [s,h] of [[s0+k*.92+p,h0],[s0+k*.92+p+.46,h0],[s0+k*.92+q+.46,h1],[s0+k*.92+q,h1]]){let [o,y]=face(s,h),[x,z,u,v]=at(s,o+.012);g.p.push(x,y+.004,z);g.n.push(u*.95,.3,v*.95);g.c.push(...BLACK);g.u.push(0,0)}
  g.i.push(n0,n0+1,n0+2,n0,n0+2,n0+3)}
 for(let s=a;s<b;s+=6)block(s,side*(edge(s,side)+.75),Math.min(b,s+6),side*(edge(Math.min(b,s+6),side)+.75),.22,.76)}

// ---------------------------------------------------------------- walls of tan stone
for(let [high,thick,line] of STONE){
 // the corners are cut to the middle of the angle, so that the wall runs round them without a gap
 let p=line.map(q=>at(...q)),away=p.map((q,i)=>{let a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return [-(b[1]-a[1])/l,(b[0]-a[0])/l]}),list=[]
 for(let i=0;i<p.length-1;i++){let l=Math.hypot(p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]),n=Math.max(1,Math.round(l/2.5));for(let k=i?1:0;k<=n;k++)list.push([mix(p[i][0],p[i+1][0],k/n),mix(p[i][1],p[i+1][1],k/n),mix(away[i][0],away[i+1][0],k/n),mix(away[i][1],away[i+1][1],k/n)])
  solid(p[i][0],p[i][1],p[i+1][0],p[i+1][1],thick/2,false,false,townGnd(...p[i])-.5,townGnd(...p[i])+high)}
 let edgeOf=(q,o,y)=>[q[0]+q[2]*o,y,q[1]+q[3]*o]
 loft('packed',line[0][0],list,q=>{let t=thick/2,y=townGnd(q[0],q[1]);return [edgeOf(q,-t,y-.4),edgeOf(q,-t,y+high),edgeOf(q,t,y+high),edgeOf(q,t,y-1.4)]},(q,j)=>{let k=.95+.3*noise(q[0]*.4,q[1]*.4);return [k,k*.98,k*.94]},1)
 loft('plain',line[0][0],list,q=>{let t=thick/2+.05,y=townGnd(q[0],q[1])+high;return [edgeOf(q,-t,y-.005),edgeOf(q,-t,y+.07),edgeOf(q,t,y+.07),edgeOf(q,t,y-.005)]},(q,j)=>CONCRETE.map((v,c)=>v*[1,.93,.82][c]*(.8+.3*noise(q[0],q[1]))),1)}
for(let [a,b] of RETAIN){
 let side=-1,shape=s=>road.cutting(s)
 loft('packed',a,stops(a,b,2),s=>{let c=shape(s),y=road.level(s);return ringAt(s,[[side*(c.foot-.34),y-.3],[side*(c.foot+.02),y+c.high+.12],[side*(c.foot+.42),y+c.high+.14],[side*(c.foot+.44),y+c.high-.4]])},(s,j)=>{let k=.95+.3*noise(s*.3,j);return [k,k*.98,k*.94]},side)
 loft('plain',a,stops(a,b,2),s=>{let c=shape(s),e=edge(s,side)+.17,y=road.level(s);{let g=o=>Math.max(gnd(...at(s,side*o)),townGnd(...at(s,side*o)))+.05;return ringAt(s,[[side*e,g(e)-.2],[side*(e+.02),g(e+.02)],[side*(c.foot-.2),g(c.foot-.2)+.03],[side*(c.foot-.1),y]])}},(s,j)=>CONCRETE.map(v=>v*(.85+.3*noise(s*.5,j))),side)}

for(let g of kits.values()){
 let b=new T.BufferGeometry();for(let [k,a,n] of [['position',g.p,3],['normal',g.n,3],['color',g.c,3],['uv',g.u,2]])b.setAttribute(k,new T.Float32BufferAttribute(a,n))
 b.setIndex(g.i);b.computeBoundingSphere();let o=new T.Mesh(b,LOOKS[g.look]);Object.assign(o.userData,{within:REACH[g.look],still:true,solid:false});o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o)}
Object.assign(road,{verge:VERGE,open}) // open: no kerb and no verge there
CITY.roadside={triangles:[...kits.values()].reduce((n,g)=>n+g.i.length/3,0),steel:STEEL,rope:ROPE}
}
