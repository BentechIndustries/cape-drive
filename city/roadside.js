'use strict';
// What was built along Victoria Road between Bakoven and Suikerbossie: concrete kerbs, the steel barrier on timber posts and
// the wire-rope barrier on the side of the sea, the whitewashed wall under the orange cutting at Oudekraal, and walls of tan
// stone. After Street View (September 2026), by eye. s and o are metres along the road and across it, see city/victoria-road.js.
{
const road=CITY.victoriaRoad,{at,ramp}=road,PART=240
const mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const noise=(x,z)=>{let i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;u*=u*(3-2*u);v*=v*(3-2*v);let h=(a,b)=>hash(i+a+.3,j+b+.7);return (h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v}
const edge=(s,side)=>ramp(road.wide,s,side<0?1:2)
const floor_=(s,o)=>{let y=k=>townGnd(...at(clamp(s+k,0,road.long),o));return .5*y(0)+.25*(y(-4)+y(4))} // the ground, without the creases of its grid
const floor=floor_

// ---------------------------------------------------------------- where it stands. side: -1 the mountain, 1 the sea
// The steel barrier. Two more numbers: how far out it begins and ends, where it doesn't run beside the tar. At 7056 is a gap
// for the path up Little Lion's Head
const STEEL=[[1430,2437,1],[2612,3178,1],[3275,3794,1],[3850,3937,1],[4012,4467,1],[4742,5085,1],[5163,5385,1],[5425,5625,1],[5724,5990,1],[6015,6176,1],[6278,6434,1],[6490,6517,1],[6660,6788,1],[6882,7055.4,1],[7057.1,7290,1],[1280,1318,-1,8.6,8.6],[5318,5352,-1,12,9],[6285,6301,-1,9.4,9.4],[7172,7358,-1]]
const UPPER=[[6100,6212,-1]] // and on the edge of the bank under the old track above Llandudno
const ROPE=[[4467,4670,1]]
const WHITEWASH=[[3964,4036]]
const CHEVRONS=[4006]
// low walls and parapets: what of, height, thickness, and the line as [metres along, across]
const LOW=[
 ['tan',.62,.42,[[3946.4,6.1],[3947,8.6],[3951,10.1],[3979,14.9],[3989,17.3],[3997.5,16.1],[4006,12.4],[4011.4,6.9]]],
 ['white',.6,.36,[[786,9.3],[788,9.1],[812.5,9.1]]],['white',.6,.36,[[828,9.1],[842,9.1],[844,9.4]]],
 ['pink',.9,.42,[[1799,-11.4],[1800.6,-9.1],[1822,-8.8]]],['plaster',1.2,.34,[[1822,-8.65],[1905,-8.65]]],['plaster',1.34,.62,[[1905,-8.65],[1908,-8.65]]],
 ['concrete',1,.34,[[2545,6.6],[2611,6.6]]],['concrete',.62,.4,[[6791,7.4],[6830,7.6]]],
 ['tan',.7,.42,[[6196,14.9],[6240,14.9],[6262,14.4],[6276,7.2]]],
 ['pink',.62,.42,[[5694,14.2],[5706,12.6],[5716,10.8],[5722.6,7.2]]]]
const JERSEY=[[5126,5146.4,-1,10]] // loose barriers of white concrete, 5 m long
const FOOTPATH=[[7060,7286,7.5,10.9]] // from, to, across
const LAMPS=[[6350,7404,40,-2.4],[6515,6560,40,2.6]] // from Llandudno to Suikerbossie: from, to, how far apart, how far beside the tar, below 0 on the mountain's
const CULVERTS=[[1505,1513,1.8],[1600,1611,2.3]]
// kerbs that aren't bare concrete
const KERBS=[[600,745,1,'brick'],[1384,1766,-1,'brick'],[5070,5162,1,'black'],[5385,5426,1,'black'],[5870,5966,-1,'black'],[6186,6290,-1,'black']]
// how wide the mown grass between the kerb and the bush is, on the side of the mountain and of the sea
const VERGE=[[0,2.2,1.6],[392,2.4,2.4],[480,2.8,1.6],[700,3,3],[760,1.6,2.6],[880,.8,2],[1020,1,2],[1028,3,2],[1140,3,1.6],[1190,2.6,1.5],[1290,2.2,1.2],[1376,1.4,1.4],[1440,1.4,1.1],[1770,1.6,1.2],[1920,1.8,1.2],[1985,.8,1.2],[2064,1.2,1.2],[2100,2.4,1.2],[2200,1.4,1.2],[2380,2,1.2],[2490,2.6,2],[2588,1.4,1.4],[2690,2,1.5],[2900,2,1.6],[3000,1,1.1],[3180,1.2,1.2],[3296,2.4,1.4],[3376,2.2,1.4],[3390,1.4,1.4],[3480,1.4,1.4],[3672,1.4,1.4],[3690,2.6,1.4],[3750,2,1.4],[3790,.8,1.6],[3872,1,1.6],[3888,5.6,1.6],[3924,5,1.6],[3936,2.4,1.6],[4036,2.4,2],[4042,8,2],[4084,8,2],[4094,2.6,2],[4240,1.6,2],[4364,2,2],[4378,4,2],[4406,3.4,2],[4438,3.2,2],[4444,1.6,2],[4500,1.4,2.4],[4680,1.4,2],[4960,1.6,1.8],[5040,2.6,1.8],[5090,4.6,1.8],[5150,3.6,1.8],[5172,1.5,2.4],[5258,1.6,2.4],[5270,.9,2],[5340,.9,2],[5352,1.4,1.8],[5480,1.5,1.6],[5630,2.2,1.8],[5660,3.4,1.8],[5760,2.4,1.6],[5870,2.2,1.6],[5966,3,1.8],[6000,5.6,1.8],[6050,4.4,1.8],[6070,1.8,1.8],[6170,1.8,1.6],[6290,1.8,1.4],[6302,4.6,1.2],[6384,4.6,1.2],[6440,2.4,1.2],[6490,1.8,2],[6580,2,2],[6600,1.6,1.6],[6656,2,1.4],[6668,3.8,1.4],[6780,3.6,1.4],[6800,2.8,1.6],[6880,2.8,1.2],[6980,3,1.2],[7050,2.4,1],[7130,2,1],[7170,1,1],[7290,1,2.4],[7404,1,2.4]]

// ---------------------------------------------------------------- building
const C3=h=>{let c=new T.Color(h);return [c.r,c.g,c.b]}
const CONCRETE=C3(0xbdb3a1),KERB={brick:C3(0xa88876),black:C3(0x4a4843)},GUTTER=C3(0xb09a7e),TIMBER=C3(0x4b3c2f),ZINC=C3(0xa9a69c),RUST=C3(0x7a5a41),PALE=C3(0xb4b9bc),WHITE=C3(0xe6dfd0),DIRT=C3(0xb07a52),BLACK=C3(0x1c1c1c),CREAM=C3(0xe9e2cf)
// stones laid in rows. thin: flat ones in the baskets of a gabion, with its wire over them
const laid=thin=>{
 let W=512,cv=document.createElement('canvas');cv.width=cv.height=W;let b=cv.getContext('2d'),k=thin?5e3:0,r=()=>hash(++k,7.3);b.fillStyle=thin?'#3a2a1b':'#6d543a';b.fillRect(0,0,W,W)
 for(let y=0,least=thin?14:20;y<W-least;){let h=thin?11+r()*20:20+r()*24;if(y+h>W-least)h=W-y
  let x0=r()*W;for(let x=0;x<W-4;){let w=thin?18+r()*r()*110:24+r()*62;if(x+w>W-24)w=W-x
   let l=(thin?33:44)+r()*(thin?30:20),hue=(thin?23:31)+r()*(thin?14:8),sat=(thin?12:20)+r()*(thin?26:16),slant=thin?7:6,skew=()=>(r()-.5)*slant,p=[[2,2],[w-2,2],[w-2,h-2],[2,h-2]].map(([a,c])=>[a+skew(),c+skew()])
   for(let shift of [0,-W]){let X=x+x0+shift;if(X>W||X+w<0)continue
    let path=(e=0)=>{b.beginPath();p.forEach(([a,c],i)=>b[i?'lineTo':'moveTo'](X+a+(a<w/2?e:-e),y+c+(c<h/2?e:-e)));b.closePath()}
    b.fillStyle=`hsl(${hue},${sat}%,${l-13}%)`;path();b.fill();b.fillStyle=`hsl(${hue},${sat}%,${l}%)`;path(2.4);b.fill();b.fillStyle=`hsla(${hue},${sat}%,${l+12}%,.5)`;b.fillRect(X+6,y+(thin?3:5),w-12,3)}
   x+=w}
  y+=h}
 let px=b.getImageData(0,0,W,W);for(let i=0;i<px.data.length;i+=4){let n=(hash(i,3)-.5)*34;for(let c=0;c<3;c++)px.data[i+c]+=n}
 b.putImageData(px,0,0);let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
const stony=map=>new T.MeshStandardMaterial({vertexColors:true,map,roughness:.95,envMapIntensity:.35})
const LOOKS={plain:new T.MeshStandardMaterial({vertexColors:true,roughness:.93,envMapIntensity:.4}),steel:new T.MeshStandardMaterial({vertexColors:true,roughness:.46,metalness:.35,envMapIntensity:.7,side:T.DoubleSide}),packed:stony(laid(false)),basket:stony(laid(true))}
const REACH={plain:900,steel:800,packed:1200,basket:1200}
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
const block=(s,o,S,O,r,high,foot)=>{let [x,z]=at(s,o),[u,v]=at(S,O),y=foot??townGnd((x+u)/2,(z+v)/2);solid(x,z,u,v,r,false,false,y-.5,y+high)}
const ringAt=(s,list)=>list.map(([o,y])=>{let [x,z]=at(s,o);return [x,y,z]})

// ---------------------------------------------------------------- kerbs
for(let side of [-1,1])for(let [a,b] of road.parts){
 let from=null,open=road.kerbless,like=s=>{let k=KERBS.find(k=>k[2]===side&&s>=k[0]&&s<k[1]);return k?KERB[k[3]]:CONCRETE};for(let s=a+3;s<=b;s+=3){
  let shut=s+3>b||open(s,side)||from!==null&&s-from>=120;if(from===null){if(!open(s,side))from=s;continue}
  if(!shut)continue
  let to=open(s,side)?s-3:s;if(to>from){
   let ends=[open(from-3,side)||from<=a+3,open(to+3,side)||to+3>b],low=s=>.12*Math.min(ends[0]?smooth(from-.2,from+1.2,s):1,ends[1]?smooth(to+.2,to-1.2,s):1) // it dips where a side street begins
   loft('plain',from,[...ends[0]?[from,from+.6]:[],...stops(from+(ends[0]?1.2:0),to-(ends[1]?1.2:0),4),...ends[1]?[to-.6,to]:[]],s=>{let e=edge(s,side),y=floor(s,side*e),h=low(s);return ringAt(s,[[side*(e-.01),y-.2],[side*e,y+h-.015],[side*(e+.03),y+h],[side*(e+.16),y+h],[side*(e+.18),y-.3]])},
    (s,j)=>like(s).map(v=>v*(.72+.4*noise(s*.7,side*3+j*.2))*(j===1?.8:1)),side)}
  from=open(s,side)?null:to}}

const paved=s=>road.walls.some(([a,b,kind])=>kind!=='gabion'&&s>a&&s<b) // concrete from the kerb to the foot of the wall: see drain()
// ---------------------------------------------------------------- the verges: rough grass that is mown now and then, with a ragged edge
{
 let black=new T.DataTexture(new Uint8Array(4),1,1);black.needsUpdate=true
 let turf=Object.assign(groundMaterial({...GROUND[7],tint:0xcbd8a6,gain:1.42},'top',{townMap:{value:black},townBox:{value:new T.Vector3(0,0,1e6)}}),{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),was=turf.onBeforeCompile,key=turf.customProgramCacheKey()
 turf.onBeforeCompile=s=>{was(s)
  s.vertexShader='attribute float rim;varying float vRim;\n'+s.vertexShader.replace('void main() {','void main() {\nvRim=rim;')
  s.fragmentShader='varying float vRim;\n'+s.fragmentShader.replace('#include <alphatest_fragment>',`
   float bald=vn(vAt.xz*.55+11.)+.35*vn(vAt.xz*2.7);if(vRim+.5*(bald-.6)>.86)discard; // earth shows at the edge and in worn spots
   diffuseColor.rgb*=mix(vec3(1.),vec3(1.2,1.04,.92),smoothstep(.45,.9,bald))*(.84+.32*vn(vAt.xz*7.));`)}
 turf.customProgramCacheKey=()=>key+' verge'
 for(let side of [-1,1])for(let [a,b] of road.parts){
  let shut=s=>road.open(s,side)||side<0&&paved(s),from=null
  for(let s=a+3;s<=b;s+=3){
   if(from===null){if(!shut(s))from=s;continue}
   let end=shut(s)||s+3>b;if(!end&&s-from<PART)continue
   let to=shut(s)?s-3:s;if(to>from){
    let list=stops(from,to,3),p=[],r=[],uv=[],i=[],ACROSS=[0,.3,.6,.85,1.15]
    list.forEach((s,n)=>{let e=edge(s,side)+(road.kerbless(s,side)?-.03:.17),w=ramp(VERGE,s,side<0?1:2);ACROSS.forEach((t,k)=>{let [x,z]=at(s,side*(e+w*t));p.push(x,gnd(x,z)+.03,z);r.push(t);uv.push(x/GROUND[7].k,z/GROUND[7].k);if(n&&k){let d=p.length/3-1,m=ACROSS.length,q=[d-m-1,d-m,d-1,d];side<0?i.push(q[0],q[2],q[1],q[1],q[2],q[3]):i.push(q[0],q[1],q[2],q[1],q[3],q[2])}})})
    let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('rim',new T.Float32BufferAttribute(r,1));g.setIndex(i);g.computeVertexNormals();g.computeBoundingSphere()
    let o=new T.Mesh(g,turf);Object.assign(o.userData,{within:1200,still:true,solid:false});o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o)}
   from=shut(s)?null:to}}}

// ---------------------------------------------------------------- the steel barrier: a W-shaped beam on posts of dark timber
{
 const SPAN=3.81,BEAM=[[0,.435],[.02,.45],[.083,.50],[.083,.53],[0,.585],[0,.615],[.083,.67],[.083,.70],[.02,.75],[0,.765]],BEHIND=.56
 for(let [a,b,side,o0,o1] of [...STEEL,...UPPER]){
  let up=UPPER.some(q=>q[0]===a),n=Math.round((b-a)/SPAN),span=(b-a)/n,line=s=>up?road.cutting(s).crest+.5:o0?mix(o0,o1,smooth(a,b,s)):edge(s,side)+BEHIND,floor=up?s=>road.level(s)+road.cutting(s).high:floor_
  // at both ends the beam turns away from the road, so that no car runs into the end of it
  let aside=s=>{let d=Math.min(s-a,b-s);return d<2?.6*(1-d/2)**2:0}
  for(let k=0;k<n;k+=20){let from=a+k*span,to=Math.min(b,from+20*span)
   loft('steel',from,stops(from,to,span/2).flatMap((s,i,l)=>s<a+2&&i<2||s>b-2&&i>l.length-3?i?[s-.6,s]:[s,s+.6]:[s]).filter((s,i,l)=>s>=from&&s<=to&&(!i||s>l[i-1]+.05)),
    s=>{let e=line(s)-.075+aside(s),y=floor(s,side*(e+.1));return ringAt(s,BEAM.map(([out,h])=>[side*(e-out),y+h]))},
    (s,j)=>{let joint=Math.abs((s-a)/span-Math.round((s-a)/span))<.05,t=noise(s*.45+9,j*.6),k=.62+.55*noise(s*.13,j*.9+3);return ZINC.map((v,c)=>mix(v*k,RUST[c]*.8,(joint?.35:0)+.35*smooth(.62,.85,t)))},side,true)}
  for(let k=0;k<=n;k++){let s=a+k*span,o=side*(line(s)+aside(s)),y=floor(s,o),w=.8+.4*hash(k,a);post('plain',s,o,y-.6,y+.74,.075,.075,TIMBER.map(v=>v*w))
   if(k%4===2){let f=.05;post('plain',s,o,y+.74,y+.84,.012,f,k%8===2?C3(0xd8d6cf):C3(0xa32219))}
   if(k<n)block(s,o,s+span,side*(line(s+span)+aside(s+span)),.12,.78,up?y:undefined)}}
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

// ---------------------------------------------------------------- low walls and parapets
const shade=(q,k)=>q.map(v=>v*k),DUSTY=[1,.93,.82]
const WALL={ // look, the colour of a face at a place and a height of 0 or 1, and of the coping if there is one
 tan:{look:'packed',face:k=>[k,k*.98,k*.94],cap:q=>CONCRETE.map((v,c)=>v*DUSTY[c]*q)},
 pink:{look:'packed',face:k=>[k*1.12,k*.96,k*.86],cap:null},
 white:{look:'packed',face:k=>[k*1.62,k*1.66,k*1.66],cap:null},
 plaster:{look:'plain',face:(k,h,n)=>WHITE.map((v,c)=>mix(v,DIRT[c]*.8,h?.1*n:.35+.4*n)*(.66+.34*k)),cap:q=>WHITE.map(v=>v*(.6+.36*q))},
 concrete:{look:'plain',face:(k,h,n)=>CONCRETE.map((v,c)=>v*[.84,.95,1.06][c]*(.44+.26*k)*(h?1:.8)*(1-.25*n)),cap:null}}
for(let [kind,high,thick,line] of LOW){
 // it follows the road between two points of its line. The corners are cut to the middle of the angle
 let {look,face,cap}=WALL[kind],p=[];for(let i=0;i<line.length-1;i++){let [s,o]=line[i],[S,O]=line[i+1],n=Math.max(1,Math.round(hypot(S-s,O-o)/2.5));for(let k=i?1:0;k<=n;k++)p.push([...at(mix(s,S,k/n),mix(o,O,k/n)),mix(s,S,k/n)])}
 let list=p.map((q,i)=>{let a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);return [q[0],q[1],-(b[1]-a[1])/l,(b[0]-a[0])/l,q[4]]})
 let edgeOf=(q,o,y)=>[q[0]+q[2]*o,y,q[1]+q[3]*o],up=high-(cap?.07:0),straight=Math.abs(line[0][1])<9.2&&Math.abs(line.at(-1)[1])<9.2,base=q=>straight?road.level(q[4]):townGnd(q[0],q[1]),low=q=>Math.min(townGnd(q[0],q[1]),townGnd(q[0]+q[2]*.6,q[1]+q[3]*.6),townGnd(q[0]-q[2]*.6,q[1]-q[3]*.6))
 for(let i=0;i<list.length-1;i+=2){let a=list[i],b=list[Math.min(list.length-1,i+2)];solid(a[0],a[1],b[0],b[1],thick/2,false,false,low(a)-.5,base(a)+high)}
 loft(look,line[0][0],list,q=>{let t=thick/2,y=base(q);return [edgeOf(q,-t,low(q)-.4),edgeOf(q,-t,y+up),edgeOf(q,t,y+up),edgeOf(q,t,low(q)-1.2)]},(q,j)=>face(.95+.3*noise(q[0]*.4,q[1]*.4),+(j===1||j===2),smooth(.35,.8,noise(q[0]*.7,q[1]*.7))),1)
 if(cap)loft('plain',line[0][0],list,q=>{let t=thick/2+.05,y=base(q)+up;return [edgeOf(q,-t,y-.005),edgeOf(q,-t,y+.07),edgeOf(q,t,y+.07),edgeOf(q,t,y-.005)]},q=>cap(.8+.3*noise(q[0],q[1])),1)}
for(let [a,b,side,out] of JERSEY)for(let s=a;s<b-2;s+=5.1){
 let half=[[.3,-.1],[.3,.08],[.13,.33],[.085,.8]],ring=s=>ringAt(s,[...half.map(([o,y])=>[side*(out-o),road.level(s)+.06+y]),...half.slice().reverse().map(([o,y])=>[side*(out+o),road.level(s)+.06+y])])
 loft('plain',s,[s,s+5],ring,(q,j)=>WHITE.map(v=>v*(.78+.2*noise(q*.9,j*1.3)-(j===0||j===7?.18:0))),side);block(s,side*out,s+5,side*out,.28,.85)}

// ---------------------------------------------------------------- the footpath at Suikerbossie, between the barrier and a wall of flat brown stones that steps down with the road
for(let [a,b,near_,far] of FOOTPATH){
 loft('plain',a,stops(a,b,3),s=>{let g=o=>floor(s,o)+.07;return ringAt(s,[[near_,g(near_)-.4],[near_+.04,g(near_)],[mix(near_,far,.5),g(mix(near_,far,.5))+.01],[far+.1,g(far)+.02]])},(s,j)=>[.40,.335,.245].map(v=>v*(.8+.4*noise(s*.8,j*2.1))),1)
 for(let s=a,n=0;s<b;s+=8,n++){
  let e=Math.min(b,s+8),low=Math.min(road.level(s),road.level(e)),top=low+1.95+.12*(hash(s,3)-.5)
  loft('basket',s,stops(s,e,2),q=>{let y=road.level(q),w=.05*(noise(q*1.3,n)-.5);return ringAt(q,[[far,y-.4],[far+.1+w,top],[far+.95,top+.03],[far+1,y-.6]])},(q,j)=>{let k=.70+.34*noise(q*.4,j+n*3.1);return [k*.98,k*.88,k*.74]},1)
  block(s,far+.45,e,far+.45,.5,2.2)}}

// ---------------------------------------------------------------- the old track above Llandudno, on its ledge
{
 let black=new T.DataTexture(new Uint8Array(4),1,1);black.needsUpdate=true
 let [a,b]=[road.ledge[1][0],road.ledge.at(-1)[0]],list=stops(a+1,b-1,3),k=GROUND[0].k,p=[],uv=[],i=[]
 list.forEach((s,n)=>{let c=road.cutting(s),m=c.crest+c.ledge/2+.1,y=road.level(s)+c.high;for(let o of [m-2,m,m+2]){let [x,z]=at(s,-o);p.push(x,y+(o===m?.1:.05),z);uv.push(x/k,z/k)}if(n){let d=n*3;for(let e of [0,1])i.push(d+e-3,d+e,d+e-2,d+e,d+e+1,d+e-2)}})
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(i);g.computeVertexNormals();g.computeBoundingSphere()
 let o=new T.Mesh(g,groundMaterial(GROUND[0],'top',{townMap:{value:black},townBox:{value:new T.Vector3(0,0,1e6)}}));Object.assign(o.userData,{within:900,still:true,solid:false});o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o)}

// ---------------------------------------------------------------- walls that hold the slope. city/atlantic.js cuts the ground upright behind them
// what lies between the kerb and the foot of the wall
const drain=(a,b,side,foot,colour)=>loft('plain',a,stops(a,b,1),s=>{
 let e=edge(s,side)+.17,far=foot(s),g=o=>Math.max(gnd(...at(s,side*o)),townGnd(...at(s,side*o)))+.05,across=[0,.1,.2,.35,.5,.65,.8,1].map(t=>mix(e+.02,far-.2,t)) // it follows the ground, or grass would show through
 return ringAt(s,[[side*e,g(e)-.2],...across.map(o=>[side*o,g(o)]),[side*(far-.1),g(far-.1)-.2]])},(s,j)=>colour.map(v=>v*(.85+.3*noise(s*.5,j*.4))),side)
const SHADE=C3(0x2c241a)
for(let [a,b,kind,far,tiers] of road.walls){
 let side=-1,shape=s=>road.cutting(s),level=s=>road.level(s),high=s=>shape(s).high
 if(kind==='stone'){
  loft('packed',a,stops(a,b,2),s=>{let c=shape(s),y=level(s);return ringAt(s,[[side*(c.foot-.34),y-.3],[side*(c.foot+.02),y+c.high+.12],[side*(c.foot+.42),y+c.high+.14],[side*(c.foot+.44),y+c.high-.4]])},(s,j)=>WALL.tan.face(.95+.3*noise(s*.3,j)),side)
  drain(a,b,side,s=>shape(s).foot,CONCRETE)}
 if(kind==='gabion'){
  let up=tiers>1?1.1:1.6,step=1.2,ragged=(s,k)=>.09*(noise(s*.8,k*7)-.5),ring=s=>{let y=level(s),l=[[far,-.35]];for(let k=0;k<tiers;k++){let o=far+k*step;if(k)l.push([o,up*k-.05]);l.push([o+.05,up*(k+1)+ragged(s,k)],[o+(k<tiers-1?step:.62),up*(k+1)+.03+ragged(s,k)])}l.push([far+(tiers-1)*step+.66,up*tiers-.5]);return ringAt(s,l.map(([o,h])=>[side*o,y+h]))}
  loft('basket',a,stops(a,b,2.5),ring,(s,j)=>{let k=.86+.4*noise(s*.35,j*1.7);return [k,k*.97,k*.92]},side)
  for(let s=a;s<b;s+=8)block(s,side*(far+.3),Math.min(b,s+8),side*(far+.3),.3,up*tiers+.2)}
 if(kind==='crib'){ // beams along the road, short ones laid across between them, and earth and shade in the openings
  let lean=.25,TIER=.92,front=h=>far+h*lean,pale=(s,k)=>CONCRETE.map((v,c)=>v*[.97,1,1][c]*(.60+.34*noise(s*.31,k*3.7)))
  loft('plain',a,stops(a,b,2),s=>{let h=high(s),y=level(s);return ringAt(s,[[side*(far+.32),y-.2],[side*(front(h*.5)+.32),y+h*.5],[side*(front(h)+.32),y+h-.05],[side*(front(h)+1.6),y+h+.12]])},(s,j)=>SHADE.map((v,c)=>mix(v,[.115,.082,.05][c],.15+.7*noise(s*.9,j*2.3+4))),side)
  for(let k=0;k<6;k++){let y0=k*TIER,runs=[];for(let s=a;s<=b;s+=1){let on=high(s)>y0+.22,l=runs.at(-1);if(on){if(l&&l[1]===s-1)l[1]=s;else runs.push([s,s])}}
   for(let [p,q] of runs)if(q-p>3){
    loft('plain',p,stops(p,q,3),s=>{let y=level(s)+y0;return ringAt(s,[[side*(front(y0)+.34),y],[side*front(y0),y],[side*(front(y0)+.03),y+.25],[side*(front(y0)+.34),y+.25]])},(s,j)=>pale(s,k+j*.1).map(v=>v*(j===0?.5:1)),side)
    for(let s=p+.5+(k%2)*.9;s<q-.3;s+=CITY.small?3.66:1.83)if(high(s)>y0+TIER-.1){let y=level(s)+y0,o=front(y0+.55)+.1;post('plain',s,side*o,y+.25,y+TIER,.12,.13,pale(s,k+9).map(v=>v*.86))}}}
  drain(a,b,side,()=>far-.32,shade(CONCRETE,.62))
  loft('plain',a,stops(a,b,3),s=>{let y=level(s);return ringAt(s,[[side*(far-.36),y-.1],[side*(far-.36),y+.36],[side*(far-.08),y+.38],[side*(far-.06),y]])},(s,j)=>CONCRETE.map(v=>v*(.55+.3*noise(s*.6,j))),side)
  for(let s=a;s<b;s+=8)block(s,side*(far+.2),Math.min(b,s+8),side*(far+.2),.5,high(s)+.2)
  // where streams run under the road: an opening with bars in a frame of concrete
  for(let [p,q,h] of CULVERTS)if(p>a&&q<b){
   let y=level((p+q)/2);loft('plain',p,[p,q],s=>ringAt(s,[[side*(far-.42),y-.2],[side*(far-.42),y+h]]),()=>[.012,.012,.012],side)
   for(let s of [p,(p+q)/2,q])post('plain',s,side*(far-.2),y-.2,y+h+.06,s===p||s===q?.24:.14,.34,pale(s,2))
   loft('plain',p,[p-.24,q+.24],s=>ringAt(s,[[side*(far+.5),y+h],[side*(far-.56),y+h],[side*(far-.56),y+h+.36],[side*(far+1.2),y+h+.38]]),(s,j)=>pale(s,j).map(v=>v*(j?1:.4)),side)
   for(let s=p+.4;s<q-.2;s+=.28)post('steel',s,side*(far-.47),y,y+h,.012,.012,RUST)}}}

for(let g of kits.values()){
 let b=new T.BufferGeometry();for(let [k,a,n] of [['position',g.p,3],['normal',g.n,3],['color',g.c,3],['uv',g.u,2]])b.setAttribute(k,new T.Float32BufferAttribute(a,n))
 b.setIndex(g.i);b.computeBoundingSphere();let o=new T.Mesh(b,LOOKS[g.look]);Object.assign(o.userData,{within:REACH[g.look],still:true});o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o)}
CITY.local.push((area,i,j,data)=>{
 if(data.lamps)data.lamps=data.lamps.filter(([x,z])=>{let n=road.near(x,z);return !n||n[0]<LAMPS[0][0]-20||Math.abs(n[1])>15}) // those stand in the middle of the pavements of the map
 if(!road.owns(area,i,j))return
 for(let [from,to,apart,out] of LAMPS)for(let s=from;s<to;s+=apart){let k=Math.sign(out),[x,z,u,v]=at(s,k*edge(s,k)+out);if(Math.floor(x/500)===i&&Math.floor(z/500)===j)(data.local??=[]).push([x,z,3,()=>lampPost(x,z,Math.atan2(-k*u,-k*v),9,2.1)])}
 // a store of the old battery that stands behind the gums. On the steep bank it would become a tower five floors high
 data.B=data.B.filter(b=>!(b[1]===232&&hypot(b[2][0][0]+3619.2,b[2][0][1]-9636.9)<1))})
// The Twelve Apostles Hotel: white, three storeys at the road, the houses behind it stepped up the slope. The map has some
// outlines and two floors, and by rule its storeys were counted from the top of the slope behind it, five at the road.
const HOTEL={401:[3,3.3],742:[3,3.4],442:[3,3.3,'THE TWELVE APOSTLES'],398:[2,3.3],631:[2,3.2]} // by the size on the map: storeys, how high, its name
CITY.local.push((area,i,j,data)=>{
 for(let b of data.B)if(HOTEL[b[1]]&&!b.front){
  let list=b[2].map(q=>[q,road.near(...q)]),n=list[0][1];if(!n||n[0]<2790||n[0]>2960)continue
  let [floors,high,name]=HOTEL[b[1]],least=Math.min(...list.map(([,n])=>n?-n[1]:99)),[,,u,v]=at(n[0])
  b[0]=floors;b.wall=b.paint=0xf6f4ee;delete b.roof
  b.front={look:'main',floors,high,wall:0xf6f4ee,trim:0xffffff,brick:false,flat:true,kind:4,bay:3.5,frac:.46,sill:.35,head:2.6,dark:0,rails:false,top:.9,cornice:.3,foot:list.filter(([,n])=>n&&-n[1]<least+2).map(([q])=>q),shops:false}
  if(!name)continue
  // its name over the dark way in, once, in the middle of the front
  let turn=area2(b[2])>0?1:-1,front=null;each([...b[2],b[2][0]],(x,z,l,r)=>{let nx=cos(r)*turn,nz=-sin(r)*turn;if(nx*u+nz*v>.8&&(!front||l>front.l))front={x,z,l,nx,nz}})
  if(front)(data.local??=[]).push([front.x,front.z,3,()=>{
   let {x,z,nx,nz}=front,{box_,grid,level}=CITY.mason,f=grid(x,z,-nz,nx),y=gnd(x+nx*1.5,z+nz*1.5);level(0)
   box_('trim',f,0,0,y-.3,3.6,2.8,.14,0x1d2023,7);box_('trim',f,0,0,y+2.7,6.4,.95,.3,0x1f4a86,13);CITY.claremont.lettering(name,x+nx*.33,y+3.17,z+nz*.33,5.6,.6,nx,nz,0xffffff)}])}})
road.verge=VERGE;road.low=LOW.filter(w=>w[3].length===2).map(([,,,[[a,o],[b]]])=>[a,b,o]).concat(JERSEY.map(([a,b,k,o])=>[a-1,b+1,k*(o+.4)]),FOOTPATH.map(([a,b,,o])=>[a,b,o+.6]))
CITY.roadside={triangles:[...kits.values()].reduce((n,g)=>n+g.i.length/3,0),steel:STEEL,rope:ROPE}
kits.clear() // millions of numbers that the shapes have by now
}
