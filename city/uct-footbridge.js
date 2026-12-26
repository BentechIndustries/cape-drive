// The footbridge over Cross Campus Road at the lower entrance of the University of Cape Town, the path at its east end, and the
// d-school (Hasso Plattner School of Design Thinking) that stands beside it. The line of the bridge was read off an aerial picture;
// its shape, pillars and railings, and the look of the building, were judged from Street View of September and October 2026, which
// was only looked at. Heights are estimates. The outline of the building is the map's. Its south side is a guess.
// Loaded after city/city.js and city/uct-junction.js. city/uct-footbridge-ground.js has the banks and the deck to walk on.
{
const {hypot,min,max,ceil}=Math,{from:A,to:B,half:HALF,level}=CITY.uctFootbridge
const LONG=hypot(B[0]-A[0],B[1]-A[1]),U=[(B[0]-A[0])/LONG,(B[1]-A[1])/LONG],V=[-U[1],U[0]] // along it, and to its right
const CONCRETE=0xb3aa99,WALK=0x8f8a80,ZINC=0xb4b9bb,WHITE=0xe9e6dd,CREAM=0xcdbfa3,GLASS=0x3b4a54,LOUVRE=0xd8d8d2
const P=(s,o,h=0)=>[A[0]+U[0]*s+V[0]*o,level(max(0,min(1,s/LONG)))+h,A[1]+U[1]*s+V[1]*o]
const unit=v=>{let l=hypot(...v)||1;return v.map(k=>k/l)},minus=(a,b)=>a.map((v,i)=>v-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0)
// a flat face through its corners that looks to the side of `out`
function face(kind,q,col,out,type=8){
 let n=unit(cross(minus(q[1],q[0]),minus(q[2],q[0])));if(dot(n,out)<0){q=[...q].reverse();n=n.map(v=>-v)}
 let t=unit(Math.abs(n[1])>.9?[1,0,0]:[n[2],0,-n[0]]),u=cross(n,t);quad(store(kind,q[0][0],q[0][2]),q,n,C3(col),q.map(p=>[dot(minus(p,q[0]),t)+20,dot(minus(p,q[0]),u)+20]),NOWIN,[type,.3,0,0])}
function bar(p,q,w,h,col){
 let d=unit(minus(q,p)),a=unit(Math.abs(d[1])>.95?[1,0,0]:[d[2],0,-d[0]]),b=cross(d,a),at=(e,i,j)=>e.map((v,k)=>v+a[k]*i*w/2+b[k]*j*h/2)
 for(let [i,j,k,l,n] of [[1,-1,1,1,a],[-1,1,-1,-1,a.map(v=>-v)],[1,1,-1,1,b],[-1,-1,1,-1,b.map(v=>-v)]])face('trim',[at(p,i,j),at(q,i,j),at(q,k,l),at(p,k,l)],col,n)}

// ---------------------------------------------------------------- the deck, in pieces of two metres
const N=24,STEP=LONG/N,OUT=HALF+.18,RIGHT=[V[0],0,V[1]],DEEP=.62
function deck(i){
 let a=i*STEP,b=a+STEP
 face('trim',[P(a,-HALF),P(b,-HALF),P(b,HALF),P(a,HALF)],WALK,[0,1,0],10)
 face('trim',[P(a,-.8,-DEEP),P(b,-.8,-DEEP),P(b,.8,-DEEP),P(a,.8,-DEEP)],CONCRETE,[0,-1,0])
 for(let e of [-1,1]){let out=RIGHT.map(v=>v*e),o=e*OUT,r=e*(HALF+.09)
  face('trim',[P(a,o,-.3),P(b,o,-.3),P(b,o,.14),P(a,o,.14)],CONCRETE,out)
  face('trim',[P(a,o,-.3),P(b,o,-.3),P(b,e*.8,-DEEP),P(a,e*.8,-DEEP)],CONCRETE,[out[0],-1,out[2]])
  face('trim',[P(a,e*HALF,0),P(b,e*HALF,0),P(b,e*HALF,.14),P(a,e*HALF,.14)],CONCRETE,out.map(v=>-v))
  face('trim',[P(a,e*HALF,.14),P(b,e*HALF,.14),P(b,o,.14),P(a,o,.14)],CONCRETE,[0,1,0])
  // the railing: posts and four rails that run along it
  bar(P(a,r,.1),P(a,r,1.16),.06,.06,ZINC);if(i===N-1)bar(P(b,r,.1),P(b,r,1.16),.06,.06,ZINC)
  for(let h of [.4,.66,.92])bar(P(a,r,h),P(b,r,h),.035,.035,ZINC);bar(P(a,r,1.18),P(b,r,1.18),.07,.05,ZINC)
  let [x,,z]=P(a,r),[u,,v]=P(b,r);if(i<4||i>N-4)furniture.push([x,z,u,v,.08,false])
  if(!i||i===N-1){let s=i?b:a,d=i?1:-1;face('trim',[P(s,-OUT,-DEEP),P(s,OUT,-DEEP),P(s,OUT,0),P(s,-OUT,0)],CONCRETE,[U[0]*d,0,U[1]*d])}}}
function pillar(s){
 let w=.42,c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[s+i*w,j*w]),[x,,z]=P(s,0),low=gnd(x,z)-.6
 c.forEach((p,i)=>{let q=c[(i+1)%4],a=P(...p),b=P(...q),m=[(a[0]+b[0])/2-x,0,(a[2]+b[2])/2-z];face('trim',[[a[0],low,a[2]],[b[0],low,b[2]],P(...q,-DEEP+.02),P(...p,-DEEP+.02)],CONCRETE,m)})
 furniture.push([x,z,x,z,w,false])}

// ---------------------------------------------------------------- the d-school: two floors of glass behind pale screens, under a white roof that stands out
const SCHOOL=/d-school/,OVER=1.5
function school(ring){
 let area=ring.reduce((n,[x,z],i)=>{let [u,v]=ring[(i+1)%ring.length];return n+x*v-u*z},0),sign=area>0?1:-1
 let floor=52.75,high=3,top=floor+2*high-.35 // the plateau of the bank
 let norm=(p,q)=>{let l=hypot(q[0]-p[0],q[1]-p[1])||1;return [(q[1]-p[1])/l*sign,-(q[0]-p[0])/l*sign]},n=ring.length
 let wide=ring.map((p,i)=>{let a=norm(ring[(i+n-1)%n],p),b=norm(p,ring[(i+1)%n]),k=OVER/max(.5,1+a[0]*b[0]+a[1]*b[1]);return [p[0]+(a[0]+b[0])*k,p[1]+(a[1]+b[1])*k]})
 let at=(p,y)=>[p[0],y,p[1]],roof=p=>T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])
 ring.forEach((p,i)=>{let q=ring[(i+1)%n],o=norm(p,q),out=[o[0],0,o[1]],l=hypot(q[0]-p[0],q[1]-p[1]),low=min(gnd(...p),gnd(...q))-.8
  let mix=(t,d)=>[p[0]+(q[0]-p[0])*t+o[0]*d,p[1]+(q[1]-p[1])*t+o[1]*d]
  face('shell',[at(p,low),at(q,low),at(q,floor+.1),at(p,floor+.1)],CREAM,out)
  for(let k=0;k<2;k++){let y=floor+.1+k*high
   face('shell',[at(p,y),at(q,y),at(q,y+high),at(p,y+high)],GLASS,out,13)
   face('trim',[at(mix(0,.12),y+high-.4),at(mix(1,.12),y+high-.4),at(mix(1,.12),y+high),at(mix(0,.12),y+high)],WHITE,out)
   face('trim',[at(mix(0,.12),y),at(mix(1,.12),y),at(mix(1,.12),y+.18),at(mix(0,.12),y+.18)],WHITE,out)}
  let bays=max(1,ceil(l/3.4)-(l<4));if(l>1.5)for(let b=0;b<bays;b++){let t=b/bays,e=(b+1)/bays
   bar(at(mix(t,.2),floor),at(mix(t,.2),top+.3),.16,.3,WHITE)
   // every other bay has a screen before the glass
   if(l>8&&b%2)for(let k=0;k<2;k++){let y=floor+.3+k*high,c=mix(t+.06/bays,.3),d=mix(e-.06/bays,.3);for(let s=0;s<7;s++)face('trim',[at(c,y+s*.34),at(d,y+s*.34),at(d,y+s*.34+.2),at(c,y+s*.34+.2)],LOUVRE,out)}}
  let a=wide[i],b=wide[(i+1)%n];face('shell',[at(a,top+.2),at(b,top+.2),at(b,top+.75),at(a,top+.75)],WHITE,out)
  face('shell',[at(p,top+.2),at(q,top+.2),at(b,top+.2),at(a,top+.2)],WHITE,[0,-1,0])})
 for(let t of roof(wide))face('shell',t.map(i=>at(wide[i],top+.75)),WHITE,[0,1,0],10)}

// ---------------------------------------------------------------- into the squares
const PATHS=[[[7412,4306.4],[7424,4313.8],[7440,4323],[7453,4331.5],[7462,4334]],[[7372,4281.8],[7366,4278.6],[7359,4275]]],WIDE=1.25
const near=(x,z)=>{let d=99;for(let l of [[A,B],...PATHS])for(let i=1;i<l.length;i++){let [a,b]=l[i-1],[u,v]=l[i],t=max(0,min(1,((x-a)*(u-a)+(z-b)*(v-b))/((u-a)**2+(v-b)**2)));d=min(d,hypot(a+(u-a)*t-x,b+(v-b)*t-z))}return d}
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i!==14||j!==8||!data.B||data.uctFootbridge)return;data.uctFootbridge=true
 let b=data.B.find(b=>SCHOOL.test(b[3]));if(b)b.draw=()=>school(b[2])
 let strips=PATHS.flatMap(l=>l.slice(1).flatMap((q,k)=>{let p=l[k],d=hypot(q[0]-p[0],q[1]-p[1]),x=-(q[1]-p[1])/d*WIDE,z=(q[0]-p[0])/d*WIDE,c=[[p[0]+x,p[1]+z],[q[0]+x,q[1]+z],[q[0]-x,q[1]-z],[p[0]-x,p[1]-z]];return [[5,[c[0],c[1],c[2]]],[5,[c[0],c[2],c[3]]]]}))
 CITY.carve(data.ground,[7000,4000,7500,4500],strips)
 if(data.trees)data.trees=data.trees.filter(([x,z,,,w=3])=>near(x,z)>1.6+.4*w)
 for(let k of ['things','cars'])if(data[k])data[k]=data[k].filter(r=>near(r[0],r[1])>1.6)
 ;(data.local??=[]).push(...Array.from({length:N},(_,i)=>{let [x,,z]=P((i+.5)*STEP,0);return [x,z,3,()=>deck(i)]}),...[.3,.755].map(t=>{let [x,,z]=P(t*LONG,0);return [x,z,2,()=>pillar(t*LONG)]}))})
}
