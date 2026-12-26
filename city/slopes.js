'use strict' // keeps the names of the functions below out of the game's own
// What it takes to build on a slope, for streets laid out with the kit in city/plots.js: CITY.slopes(K) gives these functions
// for the street of kit K. Places are its [d, o]; heights are above the sea, and K.level(d, o) is the height of the ground.
//  bank([d0, d1, o0, o1], height, {col, type, sides}): a sloping lawn, as high as height(d, o) says but never under the ground.
//   Where it stands higher than the ground its sides are closed: sides {'o+': [colour, facade type], …}, or false for a side
//   that something else closes.
//  wall(a, b, top, {t, col, cap, type}): a wall from a to b whose top is at the height top(d, o) and whose foot is in the
//   ground, whatever that does on the way, such as one that holds up a terrace or climbs beside steps.
//  blocks(a, b, h, {t, course, cols}): a wall of squared stones in rows from a to b, h high. Every stone is its own, a little
//   lighter or darker and further out or in than the next.
// Load this file after city/plots.js and city/stairs.js, and before the streets that use it.
CITY.slopes=K=>{
const {at,level,toWorld}=K,LAWN=0x7f9a45
const face=(p,n,col,type,uv)=>CITY.stairs.face(p,n,C3(col),type,uv),up=(d,o,y)=>{let [x,z]=at(d,o);return [x,y,z]}
function bank([d0,d1,o0,o1],height,{col=LAWN,type=26,sides={},step=1.3}={}){
 let n=Math.max(1,Math.ceil((d1-d0)/step)),m=Math.max(1,Math.ceil((o1-o0)/step)),D=i=>d0+(d1-d0)*i/n,O=j=>o0+(o1-o0)*j/m
 let Y=Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>Math.max(height(D(i),O(j)),level(D(i),O(j))+.035)))
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  let [a,b,c,e]=[Y[i][j],Y[i+1][j],Y[i+1][j+1],Y[i][j+1]],sd=((b+c)-(a+e))/2/(D(1)-d0),so=((c+e)-(a+b))/2/(O(1)-o0),l=Math.hypot(sd,1,so),N=toWorld(-sd/l,-so/l)
  face([up(D(i),O(j),a),up(D(i+1),O(j),b),up(D(i+1),O(j+1),c),up(D(i),O(j+1),e)],[N[0],1/l,N[1]],col,type,[[D(i),O(j)],[D(i+1),O(j)],[D(i+1),O(j+1)],[D(i),O(j+1)]])}
 let edge=(name,P,nd,no,k)=>{let look=sides[name];if(look===false)return;let [c,t]=look||[0x9d968a,8],N=toWorld(nd,no)
  for(let i=0;i<k;i++){let [d,o,y]=P(i),[u,v,h]=P(i+1),g=level(d,o),e=level(u,v);if(y-g<.05&&h-e<.05)continue
   let w=Math.hypot(u-d,v-o),s=i*w;face([up(d,o,g-.3),up(u,v,e-.3),up(u,v,h),up(d,o,y)],[N[0],0,N[1]],c,t,[[s,0],[s+w,0],[s+w,h-e+.3],[s,y-g+.3]])}}
 edge('d-',j=>[d0,O(j),Y[0][j]],-1,0,m);edge('d+',j=>[d1,O(j),Y[n][j]],1,0,m);edge('o-',i=>[D(i),o0,Y[i][0]],0,-1,n);edge('o+',i=>[D(i),o1,Y[i][m]],0,1,n)}
function wall(a,b,top,{t=.22,col=0xf1efe9,cap=col,type=8,step=2.4}={}){
 let L=K.span(a,b),n=Math.max(1,Math.ceil(L/step)),u=[(b[1]-a[1])/L,-(b[0]-a[0])/L],P=(p,s,y)=>up(p[0]+u[0]*s,p[1]+u[1]*s,y)
 for(let i=0;i<n;i++){
  let p=K.mix(a,b,i/n),q=K.mix(a,b,(i+1)/n),y=top(...p),h=top(...q),s=i*L/n,e=s+L/n
  for(let k of [1,-1]){let g=level(p[0]+u[0]*k*t/2,p[1]+u[1]*k*t/2)-.35,f=level(q[0]+u[0]*k*t/2,q[1]+u[1]*k*t/2)-.35,N=toWorld(u[0]*k,u[1]*k);face([P(p,k*t/2,g),P(q,k*t/2,f),P(q,k*t/2,h),P(p,k*t/2,y)],[N[0],0,N[1]],col,type,[[s,0],[e,0],[e,h-f],[s,y-g]])}
  // the coping stands out a little on both sides
  let c=t/2+.05;face([P(p,-c,y+.07),P(q,-c,h+.07),P(q,c,h+.07),P(p,c,y+.07)],[0,1,0],cap,13,[[s,5],[e,5],[e,5+2*c],[s,5+2*c]])
  for(let k of [1,-1]){let N=toWorld(u[0]*k,u[1]*k);face([P(p,k*c,y),P(q,k*c,h),P(q,k*c,h+.07),P(p,k*c,y+.07)],[N[0],0,N[1]],cap,13,[[s,5],[e,5],[e,5.07],[s,5.07]])}}
 for(let [p,k] of [[a,-1],[b,1]]){let N=toWorld((b[0]-a[0])/L*k,(b[1]-a[1])/L*k),y=top(...p);face([P(p,-t/2,level(...p)-.35),P(p,t/2,level(...p)-.35),P(p,t/2,y+.07),P(p,-t/2,y+.07)],[N[0],0,N[1]],col,type,[[0,0],[t,0],[t,y-level(...p)+.35],[0,y-level(...p)+.35]])}
 furniture.push([...at(...a),...at(...b),t/2,false])}
const STONES=[0x8b867b,0x7d7a72,0x99917f,0x85807a,0x908a7e]
function blocks(a,b,h,{t=.36,course=.3,cols=STONES}={}){
 let L=K.span(a,b),g=[level(...a),level(...b)],N=toWorld((b[1]-a[1])/L,-(b[0]-a[0])/L),seed=hash(a[0],b[1]),rows=Math.max(1,Math.round(h/course)),H=h/rows
 K.strip(a,b,-.35,h-.03,t-.05,C3(0x4c4942),13,{ends:true}) // the joints
 for(let r=0;r<rows;r++)for(let s=0,i=0;s<L-.02;i++){
  let k=hash(i*3.1+r*17,seed*90),w=.26+.34*k;if(L-s-w<.24)w=L-s
  let p=K.mix(a,b,(s+w/2)/L),[x,z]=at(...p),y=g[0]+(g[1]-g[0])*(s+w/2)/L+r*H
  block(store('trim',x,z),x,z,y+.008-(r?0:.3),H-.016+(r?0:.3),w-.016,t+.035*(hash(k*50,r)-.5),...N,C3(cols[Math.floor(hash(r+i*7,seed*40)*cols.length)]).multiplyScalar(.86+.22*k),8,k,false);s+=w}
 furniture.push([...at(...a),...at(...b),t/2,false])}
return {bank,wall,blocks,face,up}}
