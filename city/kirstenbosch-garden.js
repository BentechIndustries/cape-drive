// Kirstenbosch by hand: the Centenary Tree Canopy Walkway, called the Boomslang after the tree snake, the Botanical Society
// Conservatory, the concert stage, the ponds, Colonel Bird's Bath, the gate and the stone sculptures.
// Outlines and paths are from OpenStreetMap. Sizes of the walkway follow what its makers published: about 130 m of it on
// ten steel columns up to 12 m high, 31 pairs of curved ribs on a tube for a spine, a deck 1.4 to 3 m wide, mesh and timber
// rails. Heights and details of the rest are estimates. Loaded after city/landmarks.js, applied as the squares arrive.
(()=>{
const {grid,at3,ahead,aside,up,face,box_,turned,bar,words,level}=CITY.mason
const STEEL=0x868b86,RAIL=0x8a5f3c,DECK=0x7c6a55,STONE=0x9a9284,FRAME=0xe6e8e2,BRICK=0x9c5f45,SAND=0xb8a888
const PIECES=[],add=(x,z,r,fn)=>PIECES.push([x,z,r,()=>{level(0);fn()}])
const mix=(a,b,t)=>a+(b-a)*t

// ---------------------------------------------------------------- the walkway
// Round the corners of the mapped line twice, then cut it in steps of a metre and a half
let line=[[4090.1,8189.7],[4101.2,8188.5],[4133.2,8193],[4143.1,8190.8],[4153.3,8184.1],[4162.8,8174.4],[4167.2,8172.2],[4171,8169],[4175.2,8167.2],[4178.5,8167.3],[4181.5,8168.6],[4185.1,8169.6],[4187.7,8169.9],[4191.5,8169.8],[4195,8169.3],[4198.6,8169.5],[4201.6,8171.3],[4203.2,8173.2],[4203.8,8175.8],[4203.1,8178.7],[4198.8,8188],[4198.4,8200.2],[4194.7,8208.2],[4191.4,8216],[4192.2,8227],[4198.9,8242.1]]
for(let k=0;k<2;k++)line=[line[0],...line.slice(1).flatMap((b,i)=>{let a=line[i];return [[mix(a[0],b[0],.25),mix(a[1],b[1],.25)],[mix(a[0],b[0],.75),mix(a[1],b[1],.75)]]}),line.at(-1)]
const run=[0];for(let i=1;i<line.length;i++)run.push(run[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
const LONG=run.at(-1),N=Math.round(LONG/1.4),STEP=LONG/N
const at=s=>{let i=1;while(i<run.length-1&&run[i]<s)i++;let t=(s-run[i-1])/(run[i]-run[i-1]);return [0,1].map(k=>mix(line[i-1][k],line[i][k],t))}
// two places to stop and look, where it is widest
const half=s=>.75+.75*Math.max(Math.exp(-(((s-92)/9)**2)),Math.exp(-(((s-122)/9)**2)))
let nodes=null
function walk(){ // the ground is only known once the page has loaded
 if(nodes)return nodes
 let P=Array.from({length:N+1},(_,i)=>at(i*STEP)),a=gnd(...P[0])+.12,b=gnd(...P[N])+.12
 // it leaves the slope where the slope falls away, and hangs a little between its ends like the snake it is named after
 let Y=P.map((p,i)=>Math.max(gnd(...p)+.12,mix(a,b,i/N)-.7*sin(PI*i/N)+.28*sin(i/N*PI*5)))
 for(let k=0;k<6;k++)Y=Y.map((y,i)=>i&&i<N?Math.max(gnd(...P[i])+.12,(Y[i-1]+2*y+Y[i+1])/4):y)
 return nodes=P.map((p,i)=>{let q=P[Math.max(0,i-1)],r=P[Math.min(N,i+1)],l=hypot(r[0]-q[0],r[1]-q[1]);return {x:p[0],z:p[1],y:Y[i],w:half(i*STEP),nx:-(r[1]-q[1])/l,nz:(r[0]-q[0])/l,free:Y[i]-gnd(...p)}})}
const off=(n,e,y)=>[n.x+n.nx*e,n.y+y,n.z+n.nz*e]
function walkway(i0,i1){
 let W=walk()
 for(let i=i0;i<i1;i++){
  let n=W[i],m=W[i+1],high=Math.max(n.free,m.free)>.5
  for(let k=0;k<2;k++){let s=k/2,t=s+.5,P=(e,u)=>off(n,e*n.w,0).map((v,j)=>mix(v,off(m,e*m.w,0)[j],u)) // boards across, in groups of two tones
   face('trim',[P(-1,s),P(-1,t),P(1,t),P(1,s)],up,(i+k)%2?DECK:0x857259,21)}
  for(let e of [-1,1]){
   let foot=k=>k.free<1.3?-k.free-.25:-.22 // closed down to the ground where it is only a step up
   for(let f of n.free<1.3?[1]:[1,-1])face('trim',[[n,foot(n)],[m,foot(m)],[m,0],[n,0]].map(([k,y])=>off(k,e*(k.w-(f<0?.05:0)),y)),[n.nx*e*f,0,n.nz*e*f],STEEL)
   if(!high)continue
   let o=.2,A=off(n,e*(n.w+o),1.12),B=off(m,e*(m.w+o),1.12)
   bar(A,B,.13,RAIL)
   face('rail',[off(n,e*n.w,.02),off(m,e*m.w,.02),off(m,e*(m.w+o),1.06),off(n,e*(n.w+o),1.06)],[n.nx*e,0,n.nz*e],0x9aa09c,22)}
  if(!high)continue
  face('trim',[off(n,-n.w,-.23),off(m,-m.w,-.23),off(m,m.w,-.23),off(n,n.w,-.23)],[0,-1,0],STEEL)
  let deep=k=>-Math.min(1.05,Math.max(.32,k.free-.15));bar(off(n,0,deep(n)),off(m,0,deep(m)),.26,STEEL)
  if(i%3===0){ // a pair of ribs, from the spine out under the deck and up to the rails
   let d=deep(n);bar(off(n,-n.w,-.16),off(n,n.w,-.16),.09,STEEL)
   for(let e of [-1,1]){let q=[[0,d],[n.w*.62,d*.86],[n.w+.22,d*.38],[n.w+.36,.3],[n.w+.2,1.12]];for(let k=1;k<q.length;k++)bar(off(n,e*q[k-1][0],q[k-1][1]),off(n,e*q[k][0],q[k][1]),.075,STEEL)}}
  if(i%9===4&&n.free>2.2){level(0);furniture.push([n.x,n.z,n.x,n.z,.42,false]);let g=n.y-n.free;turned('trim',n.x,n.z,[[.42,g-.6],[.42,g+.15],[.13,g+.2],[.13,n.y-1]],10,STEEL);for(let e of [-1,1])bar([n.x,n.y-1.9,n.z],off(n,e*n.w*.6,-.9),.08,STEEL)
   // creepers go up the columns
   for(let y=.4;y<n.free-2.6;y+=.55){let c=hash(n.x+y,n.z);shape(shrub,new T.Color().setScalar(.7+.3*c),n.x+.1*cos(y*9),y,n.z+.1*sin(y*9),.5+.3*c,.8,.5+.3*c,0,c*6)}}}}
for(let i=0;i<N;i+=9){let [x,z]=at((i+4.5)*STEP);add(x,z,9,()=>walkway(i,Math.min(N,i+9)))}
// how high the deck is above the ground near a place, and how far away
function deckNear(x,z){let best=null,far=1e9;for(let n of walk()){let d=hypot(n.x-x,n.z-z);if(d<far){far=d;best=n}}return [far,best]}

// ---------------------------------------------------------------- the conservatory: glass houses at four corners round a high one with the baobab
const CON=grid(4502.3,8157.5,33.2,19.9),CW=38.7,CD=37.6
function conservatory(){
 let f=CON,g=Math.max(...[[0,0],[CW,0],[0,CD],[CW,CD]].map(q=>gnd(...f.at(...q))))+.12,low=-3;level(g)
 let glass=(p,out)=>{face('rail',p,out,FRAME,14)}
 // panes between posts along a wall from p to q, y0 to y1
 let wall=(p,q,y0,y1,out,gap=null)=>{let l=hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(l/2.35),A=t=>[mix(p[0],q[0],t),mix(p[1],q[1],t)]
  for(let i=0;i<n;i++){let a=A(i/n),b=A((i+1)/n);bar(at3(f,...a,y0),at3(f,...a,y1),.1,FRAME);if(gap&&i>=gap[0]&&i<gap[1])continue;glass([at3(f,...a,y0),at3(f,...b,y0),at3(f,...b,y1),at3(f,...a,y1)],out)}
  bar(at3(f,...p,y1),at3(f,...q,y1),.16,FRAME)}
 // a glass pyramid, cut off at the top or not, over a rectangle
 let roof=(a0,a1,b0,b1,y0,y1,c0,c1,d0,d1,n)=>{let L=[[a0,b0],[a1,b0],[a1,b1],[a0,b1]],T_=[[c0,d0],[c1,d0],[c1,d1],[c0,d1]],o=[ahead(f,-1),aside(f,1),ahead(f,1),aside(f,-1)]
  for(let k=0;k<4;k++){let P=(t,h)=>{let a=L[k],b=L[(k+1)%4],c=T_[k],d=T_[(k+1)%4];return at3(f,mix(mix(a[0],b[0],t),mix(c[0],d[0],t),h),mix(mix(a[1],b[1],t),mix(c[1],d[1],t),h),mix(y0,y1,h))}
   for(let i=0;i<n;i++){let p=[P(i/n,0),P((i+1)/n,0),P((i+1)/n,1),P(i/n,1)];if(hypot(p[2][0]-p[3][0],p[2][2]-p[3][2])<.05)p.pop();glass(p,[o[k][0],1,o[k][2]]);bar(P(i/n,0),P(i/n,1),.09,FRAME)}}}
 let base=(p,q,out)=>{let a=(p[0]+q[0])/2,b=(p[1]+q[1])/2,l=hypot(q[0]-p[0],q[1]-p[1]),w=q[1]===p[1];box_('shell',f,a,b,low,w?l:.35,-low+.75,w?.35:l,STONE,18)}
 // the floor, with the door in the wall towards the court
 box_('shell',f,CW/2,CD/2,low,CW,-low,CD,0xa79c88)
 let door=[7.5,9.5].map(k=>k*CW/16)
 base([0,0],[door[0],0]);base([door[1],0],[CW,0]);base([CW,0],[CW,CD]);base([0,CD],[CW,CD]);base([0,0],[0,CD])
 // steps down to the court
 {let y=0,b=-.2,[x,z]=f.at(CW/2,-2),h=g-gnd(x,z);for(let i=0;i*.17<Math.min(h,2.4);i++)box_('shell',f,CW/2,b-.2-i*.34,low,5,-low-.17*(i+1),.36,STONE)}
 wall([0,0],[CW,0],.75,4,ahead(f,-1),[7,9]);wall([CW,0],[CW,CD],.75,4,aside(f,1));wall([CW,CD],[0,CD],.75,4,ahead(f,1));wall([0,CD],[0,0],.75,4,aside(f,-1))
 let a=10,A=CW-10,b=9.5,B=CD-9.5
 roof(0,CW,0,CD,4,6.2,a,A,b,B,12)
 wall([a,b],[A,b],6.2,8.4,ahead(f,-1));wall([A,b],[A,B],6.2,8.4,aside(f,1));wall([A,B],[a,B],6.2,8.4,ahead(f,1));wall([a,B],[a,b],6.2,8.4,aside(f,-1))
 for(let [u,v] of [[a,b],[A,b],[A,B],[a,B]])bar(at3(f,u,v,0),at3(f,u,v,8.4),.22,FRAME)
 roof(a,A,b,B,8.4,12.8,CW/2-1.2,CW/2+1.2,CD/2-1.2,CD/2+1.2,8);face('trim',[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>at3(f,CW/2+u*1.25,CD/2+v*1.25,12.85)),up,FRAME)
 // the baobab in the middle, bare and thick, among rocks and quiver trees
 let [x,z]=f.at(CW/2,CD/2),BARK=0x9b8a78;turned('trim',x,z,[[4.2,0],[4.2,.45],[0,.45]],14,0xa8815a);turned('trim',x,z,[[1.15,.4],[.95,1.2],[.85,3],[.7,4.3],[.3,4.9]],12,BARK)
 for(let i=0;i<6;i++){let u=i*1.05,p=[x+.45*cos(u),g+4.1+.12*i,z+.45*sin(u)],q=[x+2*cos(u+.2),g+5.6+.25*i,z+2*sin(u+.2)],r=[x+3*cos(u+.5),g+6.6+.3*i,z+3*sin(u+.5)];bar(p,q,.36,BARK);bar(q,r,.18,BARK)}
 let bed=(a0,a1,b0,b1)=>{box_('trim',f,(a0+a1)/2,(b0+b1)/2,0,a1-a0,.4,b1-b0,0xa8815a);for(let i=0;i<14;i++){let u=mix(a0+.5,a1-.5,hash(i,a0+b0)),v=mix(b0+.5,b1-.5,hash(a0+i*3,b1)),[X,Z]=f.at(u,v),k=hash(i*7,a1);k<.4?turned('trim',X,Z,[[.3+.4*k,.4],[.4+.4*k,.6],[.25,.9],[.02,1]],7,0x9d8f7d):turned('trim',X,Z,[[.09,.4],[.07,1.2+k],[.42,1.35+k],[.5,1.6+k],[.05,1.9+k]],7,k>.7?0x7f8f63:0x5d7a4c)}}
 for(let u of [1.2,CW-8])for(let v of [1.2,CD-7.5])bed(u,u+6.8,v,v+6.3)
 bed(12.5,CW-12.5,CD-6.6,CD-1.4);for(let v of [11,20])for(let u of [1.2,CW-7])bed(u,u+5.8,v,v+7) // and along the glass, with paths between
 for(let s of [-1,1]){let e=s<0?door[0]:door[1];bar(at3(f,e,0,0),at3(f,e,0,4),.2,FRAME)}}

// ---------------------------------------------------------------- the stage at the foot of the concert lawn
const STAGE=grid(4337.4,8204.9,13.3,2),SW=13.45,SD=10.7 // a along its front, b is away from it on the other side
function stage(){
 let f=STAGE,g=Math.max(gnd(...f.at(0,0)),gnd(...f.at(SW,0)))+.95;level(g)
 box_('shell',f,SW/2,-SD/2,-5,SW,5,SD,STONE,18);box_('trim',f,SW/2,-SD/2,0,SW+.2,.12,SD+.2,0x5a4a3a,21)
 let n=10,P=(t,b)=>at3(f,mix(-.8,SW+.8,t),b,5.1+2*sin(PI*t)) // a curved roof on steel arches, open to the lawn
 for(let i=0;i<n;i++)face('shell',[P(i/n,.9),P((i+1)/n,.9),P((i+1)/n,-SD-.4),P(i/n,-SD-.4)],up,0xe9e6da,9)
 for(let b of [.8,-SD/2,-SD-.3]){for(let i=0;i<n;i++)bar(P(i/n,b).map((v,k)=>k===1?v-.12:v),P((i+1)/n,b).map((v,k)=>k===1?v-.12:v),.14,STEEL);if(b<.5)for(let e of [.3,SW-.3])bar(at3(f,e,b+.4,0),at3(f,e,b,5.3),.2,STEEL)}
 for(let e of [.3,SW-.3])bar(at3(f,e,-.4,0),at3(f,e-Math.sign(e-1)*.0,.6,5.3),.2,STEEL)
 for(let i=0;i<n;i++)face('shell',[at3(f,SW*i/n,-SD+.2,0),at3(f,SW*(i+1)/n,-SD+.2,0),P((i+1)/n,-SD+.2),P(i/n,-SD+.2)],ahead(f,1),0x3c3f3d)
 for(let i=0;i<n;i++)face('shell',[at3(f,SW*i/n,-SD+.1,0),at3(f,SW*(i+1)/n,-SD+.1,0),P((i+1)/n,-SD+.1),P(i/n,-SD+.1)],ahead(f,-1),0x77736a)
 for(let k=0;k<6;k++)box_('trim',f,SW-1.6,.3+k*.32,-5,2,5-.16*(k+1),.34,STONE)} // steps to the lawn

// ---------------------------------------------------------------- water, stones and sculptures
const rockAt=(x,z,k,c=0x8d8778)=>{let q=hash(x,z);rock(new T.Color(c).multiplyScalar(.8+.4*q),x,k*.16,z,k*(1+q*.5),k*.7,k*(.8+.4*hash(z,x)),0,q*6)}
const shore=(p,step,k)=>{for(let i=0;i<p.length;i++){let a=p[i],b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<l;s+=step){let t=s/l,x=mix(a[0],b[0],t),z=mix(a[1],b[1],t),q=hash(x*7,z);if(q<.62)rockAt(x,z,k*(.6+q));else shape(shrub,new T.Color(0x9fb06a),x,.4,z,.6+q*.5,.9+q*.4,.6+q*.5,0,q*6)}}}
const MAIN=[[4328.6,8093],[4334.6,8094.3],[4340.1,8094.9],[4346.2,8095.1],[4347.8,8092.1],[4347.8,8086.6],[4346.8,8079.6],[4346.3,8076.1],[4348.6,8069.2],[4350.2,8063.2],[4348.6,8061.1],[4349.3,8058.8],[4350.9,8055.9],[4352.4,8054.8],[4356.2,8056.2],[4361.4,8056.3],[4361,8052.9],[4355.8,8048.7],[4348.6,8046.8],[4342.9,8046.2],[4338.9,8049.3],[4340.1,8053.4],[4339.8,8061.9],[4336.9,8064.4],[4334.5,8068.3],[4333.3,8070.2],[4331.3,8074.5],[4333.8,8076.7],[4332.7,8079.6],[4333,8083.5],[4330.1,8091.2]]
const OTTER=[[4246,8092.9],[4244.2,8091.6],[4242.3,8091.7],[4241,8093.1],[4239.3,8095.7],[4239.4,8098.3],[4240.4,8100.8],[4242.3,8101.6],[4244.4,8101.7],[4246.4,8101],[4248,8099.2],[4248.4,8096.4]]
const DAM=[[4057.2,7971.6],[4054.9,7972],[4051.4,7973.2],[4053.4,7978.5],[4056.5,7980.4],[4062.3,7980.4],[4061.2,7977.1],[4059.5,7972.2]]
add(4343,8071,30,()=>shore(MAIN,1.7,.9));add(4244,8097,8,()=>shore(OTTER,1.1,.7));add(4057,7976,8,()=>shore(DAM,1.1,.7))
// Colonel Bird's Bath: a pool of old bricks in the shape of a bird, which the springs of the Dell fill
const BATH=[[4075,8129.8],[4071.8,8129.5],[4070.3,8130.3],[4069.6,8131.7],[4070.5,8133.6],[4072,8134.4],[4072.7,8136.6],[4074.1,8136.7],[4075,8135.7],[4074.1,8134.3],[4075.9,8131.9],[4075.8,8130.6]]
function bath(){let g=Math.max(...BATH.map(q=>gnd(...q)));level(g)
 for(let i=0;i<BATH.length;i++){let p=BATH[i],q=BATH[(i+1)%BATH.length],l=hypot(q[0]-p[0],q[1]-p[1]),f=grid(...p,q[0]-p[0],q[1]-p[1]);box_('trim',f,l/2,0,-1.6,l+.3,1.9,.32,BRICK,20)}
 for(let t of T.ShapeUtils.triangulateShape(BATH.map(v=>new T.Vector2(...v)),[]))face('trim',t.map(k=>[BATH[k][0],g+.12,BATH[k][1]]),up,0x5b7d78)
 for(let i=0;i<26;i++){let u=i*.24,r=5+3*hash(i,3),x=4073+r*cos(u),z=8133+r*sin(u);if(!CITY.paved(x,z,.6))fern(x,z,1+hash(z,x))}}
add(4073,8133,6,bath)
// a tree fern: a dark trunk with a ring of fronds
function fern(x,z,h){let g=gnd(x,z);level(0);pole(0x4a3a2c,x,h/2,z,.2,h,.2)
 for(let i=0;i<11;i++){let u=i*2*PI/11+h*9,c=cos(u),s=sin(u),q=[[.05,h,.05],[.6,h+.34,.2],[1.2,h+.3,.17],[1.75,h-.08,.02]],col=i%2?0x6f9440:0x587f36
  for(let k=1;k<4;k++){let [a,y,w]=q[k-1],[b,v,m]=q[k],P=(r,e,H)=>[x+r*c-e*s,g+H,z+r*s+e*c];for(let f of [1,-1])face('trim',[P(a,-w,y),P(a,w,y),P(b,m,v),P(b,-m,v)],[0,f,0],col,18,[1,1,1,1])}}}
// sculptures of dark stone on the lawns by Gate 2 and in the garden
const carved=(x,z,k)=>add(x,z,2,()=>{let g=gnd(x,z);level(g);let c=[0x3f4a42,0x54504a,0x39403d][k%3];turned('trim',x,z,[[.6,-.5],[.6,.35],[0,.35]],8,STONE)
 turned('trim',x,z,k%2?[[.3,.35],[.42,.8],[.22,1.25],[.34,1.6],[.27,1.95],[.02,2.1]]:[[.38,.35],[.3,.9],[.46,1.3],[.2,1.55],[.24,1.8],[.02,1.95]],9,c);furniture.push([x,z,x,z,.55,false])})
;[[4430.3,7950.1],[4434.9,7919.6],[4421.3,7927.2],[4335,7906.3],[4322.8,7839.2],[4050.2,8167.8]].forEach(([x,z],k)=>carved(x,z,k))
// Gate 1: railings from the visitors' centre to the conservatory, and the way in under the name of the garden
add(4512.4,8155,11,()=>{let p=[4513.4,8146.4],q=[4511.4,8163.2],f=grid(...p,q[0]-p[0],q[1]-p[1]),l=hypot(q[0]-p[0],q[1]-p[1]),a0=5.6,a1=11.4
 for(let [s,e] of [[0,a0],[a1,l]])for(let n=Math.ceil((e-s)/1.8),i=0;i<n;i++){let a=mix(s,e,i/n),b=mix(s,e,(i+1)/n),y=gnd(...f.at(a,0)),v=gnd(...f.at(b,0));level(0)
  face('rail',[at3(f,a,0,y),at3(f,b,0,v),at3(f,b,0,v+2),at3(f,a,0,y+2)],ahead(f,1),0x26332c,17);bar(at3(f,a,0,y-.3),at3(f,a,0,y+2.1),.09,0x26332c)}
 for(let a of [a0,a1]){level(gnd(...f.at(a,0)));box_('trim',f,a,0,-.6,.8,3.6,.8,STONE,18);let [x,z]=f.at(a,0);furniture.push([x,z,x,z,.45,false])}
 level(Math.max(gnd(...f.at(a0,0)),gnd(...f.at(a1,0))));box_('trim',f,(a0+a1)/2,0,2.9,a1-a0+1.2,.75,.22,0x2f4a38);words('KIRSTENBOSCH',f,(a0+a1)/2,3.28,4.6,.5,'#f2efe2')
 furniture.push([...f.at(0,0),...f.at(a0,0),.1,false],[...f.at(a1,0),...f.at(l,0),.1,false])})

// ---------------------------------------------------------------- planting
const PROTEAS=[[4090,8268,95,34,.62],[4147,8232,20,8,.1]] // middle, length, width, turn
const beds=[];for(let [x,z,l,w,r] of PROTEAS)for(let a=-l/2;a<l/2;a+=3.1)for(let b=-w/2;b<w/2;b+=3.1){let q=hash(x+a,z+b),u=a+q*2,v=b+2*hash(b,a);if((u/l)**2+(v/w)**2>.25)continue;beds.push([x+u*cos(r)-v*sin(r),z+u*sin(r)+v*cos(r),7,1.1+1.3*q,1.5+q])}
// what is left of the hedge of wild almonds that Van Riebeeck had planted in 1660, a thicket today
const ALMONDS=[[4279,8296],[4291,8313],[4303,8332],[4311,8352],[4319,8372]]
for(let k=1;k<ALMONDS.length;k++){let [a,b]=ALMONDS[k-1],[c,d]=ALMONDS[k];add((a+c)/2,(b+d)/2,16,()=>{for(let i=0;i<12;i++)for(let e of [-1,0,1]){let q=hash(i+k*20,e),t=(i+q)/12,x=mix(a,c,t)+e*2.1,z=mix(b,d,t)-e*1.1
 shape(shrub,new T.Color(0xb7c48a).multiplyScalar(.7+.35*q),x,1.35+.5*q,z,3.2+q,3+1.2*q,3.2+q,0,q*6)}})}
const LAWN=[[4316,8226],[4375,8238],[4385,8262],[4368,8286],[4330,8294],[4300,8290],[4292,8262],[4300,8232]]

const mine=(x,z,i,j)=>Math.floor(x/500)===i&&Math.floor(z/500)===j
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='kirstenbosch'||i<8||i>9||j<15||j>16)return
 let by=name=>data.B.find(b=>b[3]===name&&!b.draw),b
 if(b=by('The Botanical Society Conservatory')){b.draw=()=>conservatory();let p=b[2];b.carWalls=p.map((q,k)=>[q,p[(k+1)%p.length]])}
 if(b=by('Concert Stage')){b.draw=()=>stage();let p=b[2];b.carWalls=p.map((q,k)=>[q,p[(k+1)%p.length]])}
 if(b=by('Moyo'))b[0]=1
 for(let b of data.B){let [x,z]=b[2][0];if(x>3950&&x<4600&&z>7780&&z<8240&&b.paint===undefined)b.paint=[0xd8ccb2,0xcbbd9f,0xddd5c2][Math.floor(3*hash(x,z))]} // earth colours
 // Trees grow through the ribs in the wild, but one walks over them here: no trunk under the deck, and near it no crown above the rails
 data.trees=(data.trees||[]).flatMap(t=>{let [x,z,k,h,w]=t
  if(inside(x,z,LAWN)||hypot(x-4073,z-8133)<4||x>4335&&x<4354&&z>8191&&z<8210)return []
  if(x<4080||x>4212||z<8155||z>8250)return [t]
  let [far,n]=deckNear(x,z),free=n.y-gnd(x,z);if(far<n.w+.7)return [];if(far>9+(w||6)/2)return [t]
  let most=free-.4+Math.max(0,far-n.w-(w||6)/2)*1.2+2.2*hash(x,z);return h<=most?[t]:most<2.5?[]:[[x,z,k,most,Math.min(w||6,most*.8,2*far-1)]]})
 for(let [x,z,k,h,w] of beds)if(mine(x,z,i,j))data.trees.push([x,z,k,h,w])
 for(let [x,z,r,fn] of PIECES)if(mine(x,z,i,j))(data.local??=[]).push([x,z,r,fn])})
atlasPins.push([4512,8155,'Kirstenbosch Gardens'],[4160,8186,'Boomslang Tree Canopy Walkway'])
CITY.boomslang=walk // for tools that check it
})()
