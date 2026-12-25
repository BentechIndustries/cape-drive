'use strict'
// The Seal Landing beside the Clock Tower. Steps next to the gateway to Robben Island go down to a low deck. From there a
// gangway leads up to the jetty of the ferries, and behind a railing lies a stone platform just above the water, where the
// Cape fur seals sleep. The seals themselves are in city/seals.js.
//
// The outline of the platform, the way down and the gangway are those of the map. How the steps, the deck and the railings
// are laid out was read from an aerial picture, which was only looked at. The heights are estimates, and the ledge on which
// the seals come out of the water is made up.
//
// This file changes the tables before the harbour is drawn, so that they can be built again. city/harbour.js calls
// before() and build().
{
// u runs along the quay towards the ferries, v away from the water. Metres from the top of the steps
const O=[3449,-1069.3],UX=.857,UZ=-.516,at=(u,v)=>[O[0]+u*UX-v*UZ,O[1]+u*UZ+v*UX],to=(x,z)=>[(x-O[0])*UX+(z-O[1])*UZ,-(x-O[0])*UZ+(z-O[1])*UX]
const DECK=-1.7,STONE=-2.35,LEDGE=-3.05,STEPS=10,RISE=-DECK/STEPS,TREAD=.42,WIDE=3.1,FOOT=STEPS*TREAD
const map=(x,z)=>to(x,z) // corners taken from the map
const N0=map(3452.9,-1078.3),N1=map(3453.6,-1078.8),N2=map(3453.8,-1080.9),N3=map(3459.7,-1080.3),N4=map(3461.4,-1078),N5=map(3460,-1076.9),G2=map(3459.9,-1076.4),M=map(3464.4,-1069.9)
const K=[4,-1.9],L=[7.6,-1.9],G1=[7.6,-.25],E=[8.7,M[1]],C=[8.7,WIDE]
const deck=[[4,0],K,L,G1,G2,M,E,C,[FOOT,WIDE],[FOOT,0]],stone=[L,N0,N1,N2,N3,N4,N5,G2,G1]
const steps=[[0,0],[FOOT,0],[FOOT,WIDE],[0,WIDE]]
const WAY={u0:13.15,u1:22.1,v0:2.7,v1:5.1} // the gangway
// the ledge lies outside the platform, along its north side
const ledge=(()=>{let l=hypot(N3[0]-N2[0],N3[1]-N2[1]),n=[(N3[1]-N2[1])/l,-(N3[0]-N2[0])/l],a=1.3;return [N2,N3,[N3[0]+n[0]*a,N3[1]+n[1]*a],[N2[0]+n[0]*a,N2[1]+n[1]*a]]})()
function hypot(a,b){return Math.sqrt(a*a+b*b)}
const within=(u,v,p)=>{let odd=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[c,d]=p[j];if(b>v!==d>v&&u<(c-a)*(v-b)/(d-b)+a)odd=!odd}return odd}
// the height of the floor down there, or null beside it
function floor(x,z){
 let [u,v]=to(x,z);if(u<0||u>WAY.u1||v<-10||v>9)return null
 if(within(u,v,steps))return -RISE*Math.min(STEPS,Math.floor(u/TREAD)+1)
 if(within(u,v,deck))return DECK
 if(within(u,v,stone))return STONE
 if(within(u,v,ledge))return LEDGE
 if(u>=WAY.u0&&v>=WAY.v0&&v<=WAY.v1)return DECK*(1-(u-WAY.u0)/(WAY.u1-WAY.u0))
 return null}

// ---------------------------------------------------------------- the tables
// Nobody is sent down there: the footpath of the map ends at the top of the steps and goes on from the jetty
{let paths=CITY.areas.find(a=>a.name==='waterfront').P,i=paths.findIndex(p=>p[2].some(q=>q[0]===3450&&q[1]===-1068.1))
 if(i>=0){let [name,w,p,...more]=paths[i],a=p.findIndex(q=>q[0]===3450),b=p.findIndex(q=>q[0]===3469.9);paths.splice(i,1,[name,w,p.slice(0,a),...more],[name,w,p.slice(b),...more])}}
// convex pieces that cover the hole. Towards the sea they reach out a little, over the rim of the old paving
const pits=[steps,[[4,-1.9],[7.6,-1.9],[7.6,WIDE],[4,WIDE]],[[7.6,-1.9],[16.5,-1.9],[16.5,WIDE],[7.6,WIDE]],[[8.7,WIDE],[16.5,WIDE],[16.5,M[1]],E],
 [L,[8.01,-5.7],[7.68,-8.8],[8.5,-10],[16.5,-10],[16.5,-1.9]]]
const cuts=pits.map(p=>{let q=p.map(v=>at(...v)),s=0;q.forEach(([x,z],i)=>{let [u,v]=q[(i+1)%q.length];s+=x*v-u*z});return s<0?q.reverse():q})
// the parts of a convex shape that lie outside the convex shape q
function outside(p,q){
 let out=[];for(let i=0;i<q.length&&p.length>2;i++){
  let [x,z]=q[i],[u,v]=q[(i+1)%q.length],side=([X,Z])=>(u-x)*(Z-z)-(v-z)*(X-x),inn=[],off=[]
  p.forEach((A,k)=>{let B=p[(k+1)%p.length],s=side(A),t=side(B);(s>=0?inn:off).push(A);if(s*t<0){let e=s/(s-t),P=[A[0]+(B[0]-A[0])*e,A[1]+(B[1]-A[1])*e];inn.push(P);off.push(P)}})
  if(off.length>2)out.push(off);p=inn}
 return out}
// takes the hole out of a list of triangles, whose corners are in tenths of a metre
function cutOut(layer){
 let [v,ix]=layer,V=null,I=[]
 for(let k=0;k<ix.length;k+=3){
  let t=[0,1,2].map(e=>[v[2*ix[k+e]]/10,v[2*ix[k+e]+1]/10]),far=cuts.every(q=>[0,1].some(o=>Math.max(...t.map(e=>e[o]))<=Math.min(...q.map(e=>e[o]))||Math.min(...t.map(e=>e[o]))>=Math.max(...q.map(e=>e[o]))))
  if(far){I.push(ix[k],ix[k+1],ix[k+2]);continue}
  let [a,b,c]=t,back=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0;if(back)t.reverse()
  let parts=[t];for(let q of cuts)parts=parts.flatMap(p=>outside(p,q))
  V??=Array.from(v);for(let p of parts){if(back)p=[...p].reverse();let n=V.length/2;for(let q of p)V.push(q[0]*10,q[1]*10);for(let e=2;e<p.length;e++)I.push(n,n+e-1,n+e)}}
 if(V){layer[0]=V;layer[1]=I}}
// the same for the sheet of open ground in index.html: [x,z,x,z,x,z, ...] in metres
function clear(points){
 let out=[],[x0,z0]=[3440,-1090];for(let i=0;i<points.length;i+=6){
  let t=points.slice(i,i+6);if(t.every((v,k)=>k%2||v<x0)||t.every((v,k)=>k%2||v>x0+40)||t.every((v,k)=>!(k%2)||v<z0)||t.every((v,k)=>!(k%2)||v>z0+40)){for(let v of t)out.push(v);continue}
  let layer=[t.map(v=>v*10),[0,1,2]];cutOut(layer);for(let k of layer[1])out.push(layer[0][2*k]/10,layer[0][2*k+1]/10)}
 return out}
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='waterfront'||i!==6||j!==-3)return
 for(let layer of data.ground)cutOut(layer)
 for(let kind of ['lamps','things','trees','signs','cars'])if(data[kind])data[kind]=data[kind].filter(([x,z])=>floor(x,z)===null)})

function before(H){
 for(let layer of [H.yard,H.lanes])cutOut(layer)
 // the quay ends at the platform and goes on behind it; what lies between has walls of its own
 let k=H.quays.findIndex(([,p])=>p.some(q=>q[0]===3451&&q[1]===-1080.8));if(k>=0){
  let [kind,p]=H.quays[k],a=p.findIndex(q=>q[0]===3452.9&&q[1]===-1078.3),b=p.findIndex(q=>q[0]===3464.4&&q[1]===-1069.9)
  if(b>a)H.quays.splice(k,1,[kind,p.slice(0,a+1)],[kind,p.slice(b)])}
 H.foot=H.foot.filter(([,,p])=>!(p[0][0]===3462.4&&p[0][1]===-1072.8))
 let river=CITY.river;CITY.river=(x,z,g)=>{if(x>3445&&x<3473&&z>-1085&&z<-1062){let y=floor(x,z);if(y!==null)return y}return river?river(x,z,g):g}}

// ---------------------------------------------------------------- what is drawn
// k: the tools of city/harbour.js
function build({T,still,face,merged,painted,wallMat,floorMat,LEVEL,solid,landmarks,picture}){
 const w=(u,v,y)=>{let [x,z]=at(u,v);return [x,y,z]},turn=Math.atan2(-UZ,UX) // turns a box that is long in x along the quay
 const mesh=(s,m)=>{let g=new T.BufferGeometry();for(let [name,v,n] of [['position',s.p,3],['normal',s.n,3],['uv',s.u,2],['color',s.c,3]])g.setAttribute(name,new T.Float32BufferAttribute(v,n));return still(new T.Mesh(g,m))}
 const empty=()=>({p:[],n:[],u:[],c:[]}),walls=empty(),floors=empty(),boxes=[]
 // ---- walls: from a to b, seen from the side the point `from` is on. Wet stone is dark and green
 const GREEN=[.34,.4,.3],DAMP=[.62,.64,.56],DRY=[1,1,1]
 let run=0
 const wall=(a,b,y0,y1,from)=>{
  let [x,z]=at(...a),[u,v]=at(...b),l=hypot(u-x,v-z),nx=-(v-z)/l,nz=(u-x)/l,[fx,fz]=at(...from);if((fx-x)*nx+(fz-z)*nz<0){nx=-nx;nz=-nz}
  let bands=[y0,...[LEVEL+.35,LEVEL+.9].filter(y=>y>y0+.05&&y<y1-.05),y1],tone=y=>y<=LEVEL+.36?GREEN:y<=LEVEL+.91?DAMP:DRY
  for(let i=1;i<bands.length;i++){let lo=bands[i-1],hi=bands[i],s=run/6.4,t=(run+l)/6.4;face(walls,[[x,lo,z],[u,lo,v],[u,hi,v],[x,hi,z]],[nx,0,nz],[[s,lo/3.2],[t,lo/3.2],[t,hi/3.2],[s,hi/3.2]],[tone(lo),tone(lo),tone(hi),tone(hi)])}
  run+=l}
 const BED=LEVEL-2.2,low=[6,1.5],sea=[N3[0]+9,N2[1]-9]
 wall([0,0],[4,0],DECK-.1,0,low);wall([4,0],K,DECK-.1,0,low);wall(K,L,DECK-.1,0,low);wall(L,N0,STONE-.1,0,[11,-4])
 wall(M,E,DECK-.1,0,[10,5]);wall(E,C,DECK-.1,0,[10,5]);wall(C,[0,WIDE],DECK-.1,0,low)
 wall(L,G1,STONE-.1,DECK,[9,-3]);wall(G1,G2,STONE-.1,DECK,[9,-3])
 wall(N0,N1,BED,STONE,[N0[0],N0[1]-4]);wall(N1,N2,BED,STONE,[N1[0]-3,N1[1]-2]);wall(N2,N3,LEDGE-.1,STONE,sea);wall(N3,N4,BED,STONE,[N3[0]+6,N3[1]]);wall(N4,N5,BED,STONE,[N4[0]+6,N4[1]+2]);wall(N5,G2,BED,STONE,[N5[0]+5,N5[1]]);wall(G2,M,BED,DECK,[G2[0]+5,2])
 for(let i of [1,2,3])wall(ledge[i],ledge[(i+1)%4],BED,LEDGE,[ledge[i][0]*2-6+(i===3?-20:0),i===1?-3:ledge[2][1]-9])
 // ---- floors
 const flat=(p,y,c)=>{for(let t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])){let q=t.map(i=>w(...p[i],y)),[a,b,d]=q;if((b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2])<0)q.reverse();for(let v of q){floors.p.push(...v);floors.n.push(0,1,0);floors.u.push(v[0]/3,v[2]/3);floors.c.push(...c)}}}
 flat(deck,DECK,[.88,.88,.86]);flat(stone,STONE,[1.12,1.06,.92]);flat(ledge,LEDGE,[.72,.72,.6])
 mesh(walls,wallMat);mesh(floors,floorMat)
 // ---- a box between two points of the plan: its foot at y0 and Y0, h high, t thick
 const bar=(a,b,y,Y,h,t,c)=>{let [x,z]=at(...a),[u,v]=at(...b),l=hypot(u-x,v-z);boxes.push([Math.hypot(l,Y-y),h,t,(x+u)/2,(y+Y)/2,(z+v)/2,c,...tilt(u-x,Y-y,v-z)])}
 // the turn that lays x along a direction, as the angles merged() takes
 const e=new T.Euler,q=new T.Matrix4,X=new T.Vector3,Y_=new T.Vector3,Z=new T.Vector3
 const tilt=(x,y,z)=>{X.set(x,y,z).normalize();Z.set(-z,0,x).normalize();Y_.crossVectors(Z,X);e.setFromRotationMatrix(q.makeBasis(X,Y_,Z));return [e.x,e.y,e.z]}
 const PALE=0xc9c2b0,STEEL=0x59646a,WOOD=0x7d6a50
 for(let i=0;i<STEPS;i++){let y=-RISE*(i+1),[x,z]=at((i+.5)*TREAD,WIDE/2);boxes.push([TREAD+.02,y-DECK+.12,WIDE-.02,x,(y+DECK-.12)/2,z,i%2?PALE:0xc3bcaa,0,turn,0]);let [a,b]=at(i*TREAD+.05,WIDE/2);boxes.push([.06,.012,WIDE-.1,a,y+.004,b,0x5c574d,0,turn,0])}
 // pale edging along the drop
 for(let [a,b,o] of [[[-.0,0],[4,0],[0,-.2]],[[4,-.0],K,[-.2,0]],[[3.6,-1.9],L,[0,-.2]],[C,[0,WIDE],[0,.2]],[E,[8.7,WIDE],[-.2,0]],[M,[8.3,M[1]],[0,.2]]])bar([a[0]+o[0],a[1]+o[1]],[b[0]+o[0],b[1]+o[1]],.02,.02,.14,.4,PALE)
 // ---- railings: posts, a hand rail and bars, along points [u, v, floor]
 const rail=(points,{h=1.1,bars=[.3,.56,.82],step=1.5,c=STEEL}={})=>{for(let i=1;i<points.length;i++){let [a,b,y]=points[i-1],[d,f,Y]=points[i],l=hypot(d-a,f-b),n=Math.max(1,Math.round(l/step))
  bar([a,b],[d,f],y+h,Y+h,.06,.07,c);for(let k of bars)bar([a,b],[d,f],y+k,Y+k,.03,.03,c)
  for(let k=i>1?1:0;k<=n;k++){let t=k/n,g=y+(Y-y)*t,[x,z]=at(a+(d-a)*t,b+(f-b)*t);boxes.push([.06,h+.06,.06,x,g+h/2-.03,z,c,0,turn,0])}
  let [x,z]=at(a,b),[u,v]=at(d,f);solid(x,z,u,v,.08,false)}}
 const gate=[8.7,M[1]+1.5] // the building stands about this far behind the edge
 // round the top: from the swing bridge along the water to the tip of the quay, back to the steps, and from the other side of the steps to the gateway
 rail([[-26.75,-8.5,0],[7.3,-8.5,0]],{bars:[.55],step:2.4})
 rail([[7.3,-8.5,0],[7.6,-5.7,0],[7.25,-2.2,0],[3.7,-2.2,0],[3.7,-.3,0],[-.05,-.3,0]])
 rail([[-.05,WIDE+.3,0],[8.4,WIDE+.3,0],[8.4,gate[1],0]])
 // down the middle of the steps, which also keeps cars out
 rail([[.1,WIDE/2,-RISE],[FOOT-.1,WIDE/2,DECK]],{bars:[.5]})
 // along the edge of the deck above the platform, with a gate for the people who look after the seals
 const S=t=>[G1[0]+.02+(G2[0]-.15-G1[0])*t,G1[1]+.12+(G2[1]-G1[1])*t,DECK],a=S(.42),b=S(.6)
 rail([[7.72,-1.85,DECK],S(0),a]);rail([b,S(1),[WAY.u0-.12,WAY.v0+.05,DECK]])
 rail([a,b],{h:1.05,bars:[.12,.93],step:9,c:0x7b878c});bar([a[0],a[1]],[b[0],b[1]],DECK+.15,DECK+.95,.03,.03,0x7b878c)
 rail([[WAY.u0-.12,WAY.v1-.05,DECK],[M[0]-.14,M[1]-.02,DECK]])
 // the gangway: a sloping wooden deck on two girders, with its rails
 {let v=(WAY.v0+WAY.v1)/2,g=[[WAY.u0-.1,v],[WAY.u1+.4,v]],up=.05;bar(...g,DECK-.05,-.02,.1,WAY.v1-WAY.v0,WOOD)
  for(let s of [-1,1])bar([g[0][0],v+s*1.1],[g[1][0],v+s*1.1],DECK-.24,-.21,.3,.12,STEEL)
  for(let i=1;i<22;i++){let t=i/22,u=g[0][0]+(g[1][0]-g[0][0])*t;bar([u,WAY.v0+.12],[u,WAY.v1-.12],DECK*(1-t)+up-.045,DECK*(1-t)+up-.045,.02,.05,0x5f503c)}
  for(let s of [WAY.v0+.05,WAY.v1-.05])rail([[WAY.u0-.1,s,DECK],[WAY.u1+.3,s,0]])}
 still(new T.Mesh(merged(boxes),painted({roughness:.7,metalness:.1})))
 // ---- a board about the seals, on the railing next to the gate
 {let tex=picture(512,320,(g,W,H)=>{g.fillStyle='#12384a';g.fillRect(0,0,W,H);g.fillStyle='#f4efe2';g.textAlign='center';g.font='700 50px Arial';g.fillText('SEAL LANDING',W/2,74);g.font='400 30px Arial';for(let [t,y] of [['Cape fur seals rest here.',130],['They are wild and they bite.',172],['Keep your distance.',214],['Do not feed or touch them.',256]])g.fillText(t,W/2,y);g.fillStyle='#d9a627';g.fillRect(40,286,W-80,6)})
  let [x,,z]=w(S(.2)[0],S(.2)[1]+.06,0),geo=new T.PlaneGeometry(.96,.6),m=still(new T.Mesh(geo,new T.MeshStandardMaterial({map:tex,roughness:.6,side:T.DoubleSide})),false)
  m.position.set(x,DECK+.72,z);m.rotation.y=turn;m.userData.solid=false}
 // ---- old tyres on chains against the wall of the quay, a favourite bed
 {let tyre=new T.TorusGeometry(.62,.24,8,18);tyre.rotateX(Math.PI/2);let m=new T.MeshStandardMaterial({color:0x17181a,roughness:.95,envMapIntensity:.3})
  for(let [u,v] of CITY.sealLanding.tyres){let o=new T.Mesh(tyre,m),[x,z]=at(u,v);o.position.set(x,LEVEL+.12,z);still(o)}}
 let [x,z]=at(10.5,-3);landmarks.push([x,z,'Seal Landing',8])}

// near: the open ground of city/terrain.js keeps out of the hole
CITY.sealLanding={before,build,clear,floor,near:(x,z)=>{let [u,v]=to(x,z);return u>-2&&u<20&&v>-12&&v<9},at,to,within,deck,stone,ledge,DECK,STONE,LEDGE,WIDE,FOOT,tyres:[[-1.2,-9.75],[2.6,-9.75]]}
}
