// The Company's Garden and Government Avenue: ground, trees, ponds, beds, fences, gates, benches, lamps and statues.
// tools/garden.py made the ground (city/garden-ground.js). The rest was set out from Street View and aerial pictures; the
// places of the statues are from those too, and their sizes are estimates. None of the pictures are in the game.
// Everything stands on one grid: a runs down the avenue towards Adderley Street, b across it towards Parliament.
(()=>{
const {grid,at3,ahead,aside,up,face,box_,turned,column,hip,opening,look,mass,cornice,gable,bar,words,level}=CITY.mason
const G=CITY.gardenGrid=grid(3095,1150,.66,-.75),here=(a,b)=>gnd(...G.at(a,b))
const WHITE=0xeeebe2,SANDSTONE=0xc79a5e,BRONZE=0x3f4237,GRANITE=0x8d8a83,IRON=0x20262a,GREEN=0x1f4a37,TEAK=0x7d5c3e,STONE=0xb3a88f

// ---------------------------------------------------------------- the ground of the squares, with the garden cut out of it
const {cut,tiles,ponds}=CITY.gardenGround
const cuts=cut.map(q=>area2(q)<0?[...q].reverse():q),boxes=cuts.map(q=>[Math.min(...q.map(v=>v[0])),Math.max(...q.map(v=>v[0])),Math.min(...q.map(v=>v[1])),Math.max(...q.map(v=>v[1]))])
const within=(x,z)=>cuts.some((q,i)=>x>boxes[i][0]&&x<boxes[i][1]&&z>boxes[i][2]&&z<boxes[i][3]&&inside(x,z,q))
// the parts of a convex shape p that lie outside the convex shape q
function outside(p,q){
 let out=[];for(let i=0;i<q.length&&p.length>2;i++){
  let [x,z]=q[i],[u,v]=q[(i+1)%q.length],side=([X,Z])=>(u-x)*(Z-z)-(v-z)*(X-x),inn=[],off=[]
  p.forEach((A,k)=>{let B=p[(k+1)%p.length],s=side(A),t=side(B);(s>=0?inn:off).push(A);if(s*t<0){let e=s/(s-t),M=[A[0]+(B[0]-A[0])*e,A[1]+(B[1]-A[1])*e];inn.push(M);off.push(M)}})
  if(off.length>2)out.push(off);p=inn}
 return out}
// the lawns of Parliament and the pavement by Botha are rough open ground on the map: cut that out and lay grass or paving there instead
const TURF=[[-44,199,5.4,86,12],[-125,-10,84,156,12],[-125,-10,156,176,5]].map(([a,b,c,d,to])=>{let q=[G.at(a,c),G.at(b,c),G.at(b,d),G.at(a,d)];if(area2(q)<0)q.reverse();q.to=to;return q})
function turf(ground){
 let [v,ix]=ground[8],veld=[[...v],[]],laid={12:ground[12].map(l=>[...l]),5:ground[5].map(l=>[...l])}
 let put=([V,I],p,turned)=>{if(turned)p=[...p].reverse();let n=V.length/2;for(let q of p)V.push(Math.round(q[0]*10),Math.round(q[1]*10));for(let e=2;e<p.length;e++)I.push(n,n+e-1,n+e)}
 for(let k=0;k<ix.length;k+=3){
  let t=[0,1,2].map(e=>[v[2*ix[k+e]]/10,v[2*ix[k+e]+1]/10]),near=TURF.filter(q=>[0,1].every(o=>Math.max(...t.map(e=>e[o]))>Math.min(...q.map(e=>e[o]))&&Math.min(...t.map(e=>e[o]))<Math.max(...q.map(e=>e[o]))))
  if(!near.length){veld[1].push(ix[k],ix[k+1],ix[k+2]);continue}
  let back_=area2(t)<0;if(back_)t.reverse();let parts=[t]
  for(let q of near)parts=parts.flatMap(p=>{let off=outside(p,q),inn=p;for(let i=0;i<q.length&&inn.length>2;i++)inn=half(inn,q[i],q[(i+1)%q.length]);if(inn.length>2)put(laid[q.to],inn,back_);return off})
  for(let p of parts)put(veld,p,back_)}
 ground[8]=veld;Object.assign(ground,laid)}
// the part of a convex shape on the inner side of a line
const half=(p,[x,z],[u,v])=>{let side=([X,Z])=>(u-x)*(Z-z)-(v-z)*(X-x);return p.flatMap((A,k)=>{let B=p[(k+1)%p.length],s=side(A),t=side(B),o=s>=0?[A]:[];if(s*t<0){let e=s/(s-t);o.push([A[0]+(B[0]-A[0])*e,A[1]+(B[1]-A[1])*e])}return o})}
function relay(ground,add){
 for(let layer of ground){
  let [v,ix]=layer,V=null,I=[]
  for(let k=0;k<ix.length;k+=3){
   let t=[0,1,2].map(e=>[v[2*ix[k+e]]/10,v[2*ix[k+e]+1]/10]),x0=Math.min(t[0][0],t[1][0],t[2][0]),x1=Math.max(t[0][0],t[1][0],t[2][0]),z0=Math.min(t[0][1],t[1][1],t[2][1]),z1=Math.max(t[0][1],t[1][1],t[2][1])
   let hit=cuts.filter((_,i)=>x1>boxes[i][0]&&x0<boxes[i][1]&&z1>boxes[i][2]&&z0<boxes[i][3]);if(!hit.length){I.push(ix[k],ix[k+1],ix[k+2]);continue}
   let turnIt=area2(t)<0;if(turnIt)t.reverse();let parts=[t];for(let q of hit)parts=parts.flatMap(p=>outside(p,q))
   V??=Array.from(v);for(let p of parts){if(turnIt)p=[...p].reverse();let n=V.length/2;for(let q of p)V.push(Math.round(q[0]*10),Math.round(q[1]*10));for(let e=2;e<p.length;e++)I.push(n,n+e-1,n+e)}}
  if(V){layer[0]=V;layer[1]=I}}
 turf(ground)
 for(let [kind,[v,ix]] of add){let k=kind===8?12:kind,to=ground[k],n=to[0].length/2;ground[k]=[[...to[0],...v],[...to[1],...ix.map(e=>e+n)]]}}
// which kind of ground the garden has at a place, for the trees
const paint=Object.values(tiles).flat().map(([k,[v,ix]])=>{let t=[];for(let i=0;i<ix.length;i+=3)t.push([0,1,2].map(e=>[v[2*ix[i+e]]/10,v[2*ix[i+e]+1]/10]));return [k,t]}),cells=new Map()
for(let [k,list] of paint)for(let t of list){let xs=t.map(q=>q[0]),zs=t.map(q=>q[1]);for(let i=Math.floor(Math.min(...xs)/8);i<=Math.floor(Math.max(...xs)/8);i++)for(let j=Math.floor(Math.min(...zs)/8);j<=Math.floor(Math.max(...zs)/8);j++){let c=i*4096+j;if(!cells.has(c))cells.set(c,[]);cells.get(c).push([k,t])}}
const kindAt=(x,z)=>{for(let [k,t] of cells.get(Math.floor(x/8)*4096+Math.floor(z/8))||[])if(inside(x,z,t))return k;return -1}

// ---------------------------------------------------------------- small pieces
const block_=(a,b,r=.4)=>{let [x,z]=G.at(a,b);furniture.push([x,z,x,z,r,false])},line=(p,q,r=.12)=>furniture.push([...G.at(...p),...G.at(...q),r,false])
// put the pieces that follow on the ground at a place
const on=(a,b)=>level(here(a,b))
const turnOf=(da,db)=>{let [x,z]=G.at(0,0),[u,v]=G.at(da,db);return Math.atan2(u-x,v-z)}
const bench=(a,b,da,db)=>{let [x,z]=G.at(a,b),r=turnOf(da,db),X=sin(r),Z=cos(r),W=0x6b4a2e // it faces along da, db
 toppling('bench',x,z,()=>{
 for(let k of [-.2,0,.2])box(W,x+k*X,.45,z+k*Z,1.75,.05,.16,0,r);for(let y of [.68,.86])box(W,x-.27*X,y,z-.27*Z,1.75,.13,.04,0,r)
 for(let s of [-.72,.72])box(0x1e3a2c,x+s*Z-.03*X,.42,z-s*X-.03*Z,.07,.84,.52,0,r);furniture.push([x,z,x,z,.4,false])})}
const lamp=(a,b)=>{let [x,z]=G.at(a,b);toppling('lamp',x,z,()=>{pole(GREEN,x,.25,z,.3,.5,.3);pole(GREEN,x,2,z,.12,3.6,.12);pole(GREEN,x,3.8,z,.2,.12,.2);pole(0xf2ecd4,x,4.02,z,.34,.36,.34);pole(GREEN,x,4.26,z,.82,.12,.82);lights9.push([x,z,3.9])
 furniture.push([x,z,x,z,.12,false])})}
const bin=(a,b)=>{let [x,z]=G.at(a,b);toppling('bin',x,z,()=>{pole(0x24513b,x,.45,z,.52,.9,.52);pole(0x16382a,x,.93,z,.58,.08,.58);furniture.push([x,z,x,z,.28,false])})}
// flowers and low hedges
const wet=(x,z,m)=>[[0,0],[m,0],[-m,0],[0,m],[0,-m]].some(([u,v])=>ponds.some(p=>inside(x+u,z+v,p))) // nothing grows in the ponds
const plant=(a,b,k,h=k,flower=.5)=>{let [x,z]=G.at(a,b),c=hash(x*3,z);if(!wet(x,z,k*.6))shape(c<flower?bloom:shrub,new T.Color().setScalar(.85+.3*c),x,h*.42,z,k*1.3,h,k*1.3,0,c*6)}
const bed=(a0,a1,b0,b1,step,k,flower)=>{for(let a=a0+step/2;a<a1;a+=step)for(let b=b0+step/2;b<b1;b+=step)plant(a+(hash(a,b)-.5)*step*.5,b+(hash(b,a)-.5)*step*.5,k*(.8+.4*hash(a*3,b)),k*.8,flower)}
// it follows the ground in short pieces along its longer side
const hedge=(a0,a1,b0,b1,h=.6,c=0x4c6433,type=18)=>{
 let long=a1-a0>b1-b0,l=long?a1-a0:b1-b0,n=Math.max(1,Math.ceil(l/1.6)),P=(t,e,y)=>{let [a,b]=long?[a0+t*l,e<0?b0:b1]:[e<0?a0:a1,b0+t*l],[x,z]=G.at(a,b);return [x,gnd(x,z)+y,z]}
 let side=e=>long?ahead(G,e):aside(G,e),end=e=>long?aside(G,e):ahead(G,e)
 for(let i=0;i<n;i++){let s=i/n,t=(i+1)/n;for(let e of [-1,1])face('trim',[P(s,e,-.3),P(t,e,-.3),P(t,e,h),P(s,e,h)],side(e),c,type);face('trim',[P(s,-1,h),P(t,-1,h),P(t,1,h),P(s,1,h)],up,c,type)}
 for(let [t,e] of [[0,-1],[1,1]])face('trim',[P(t,-1,-.3),P(t,1,-.3),P(t,1,h),P(t,-1,h)],end(e),c,type)}
// a fence along points: a low wall, iron rails and square pillars with caps every `step` metres
function fence(points,{step=6,wall=.55,h=1.75,iron=IRON,pillar=.62,tall=2.15,white=WHITE}={}){
 for(let k=1;k<points.length;k++){let [a,b]=points[k-1],[c,d]=points[k],l=hypot(c-a,d-b),n=Math.max(1,Math.round(l/step)),f=grid(...G.at(a,b),...(([x,z],[u,v])=>[u-x,v-z])(G.at(a,b),G.at(c,d)))
  for(let i=0;i<n;i++)for(let m=Math.ceil(l/n/3.2),j=0;j<m;j++){let s=(i+j/m)*l/n,t=(i+(j+1)/m)*l/n,ys=gnd(...f.at(s,0)),yt=gnd(...f.at(t,0));level(0) // the wall follows the ground between the pillars
   let P=(e,o,y)=>at3(f,e,o,(e===s?ys:yt)+y)
   if(wall){for(let o of [-.17,.17])face('trim',[P(s,o,-.4),P(t,o,-.4),P(t,o,wall),P(s,o,wall)],ahead(f,o),white);face('trim',[P(s,-.22,wall),P(t,-.22,wall),P(t,.22,wall),P(s,.22,wall)],up,white)}
   if(iron!==null)face('rail',[P(s,0,wall),P(t,0,wall),P(t,0,h),P(s,0,h)],ahead(f,-1),iron,17)}
  for(let i=k>1?1:0;i<=n;i++){let e=i*l/n;level(gnd(...f.at(e,0)));box_('trim',f,e,0,-.4,pillar,tall+.4,pillar,white);box_('trim',f,e,0,tall,pillar+.18,.14,pillar+.18,white);hip(f,e-pillar/2,e+pillar/2,-pillar/2,pillar/2,tall+.14,.22,white,8)}
  line(points[k-1],points[k],.2)}}
// a long fence, or one that turns corners, drawn in stretches of its own so that a far end of it isn't built with a near one
const RUNS=[],run=(points,o)=>{for(let k=1;k<points.length;k++){let [a,b]=points[k-1],[c,d]=points[k],n=Math.ceil(hypot(c-a,d-b)/62),at=t=>[a+(c-a)*t,b+(d-b)*t];RUNS.push([a,b,c,d]);for(let i=0;i<n;i++){let p=at(i/n),q=at((i+1)/n);add((p[0]+q[0])/2,(p[1]+q[1])/2,hypot(q[0]-p[0],q[1]-p[1])/2+1,()=>fence([p,q],o))}}}
// a pair of tall gate pillars with a ball on each, and the leaves standing open. The way through runs across the line p, q
function gateway(p,q,{h=3.2,w=.95,leaves=2.4,white=WHITE,iron=IRON}={}){
 let [x,z]=G.at(...p),[u,v]=G.at(...q),l=hypot(u-x,v-z),f=grid(x,z,u-x,v-z)
 for(let [e,s] of [[0,1],[l,-1]]){level(gnd(...f.at(e,0)));box_('trim',f,e,0,-.4,w,h+.4,w,white);box_('trim',f,e,0,.0,w+.16,.5,w+.16,white);box_('trim',f,e,0,h,w+.3,.22,w+.3,white);box_('trim',f,e,0,h+.22,w*.7,.2,w*.7,white)
  turned('trim',...f.at(e,0),[[.12,h+.42],[.32,h+.62],[.36,h+.85],[.24,h+1.08],[.02,h+1.17]],8,white)
  if(leaves){let o=s*(w/2+.05);face('rail',[at3(f,e+o,.1,.1),at3(f,e+o,leaves,.1),at3(f,e+o,leaves,h-.9),at3(f,e+o,.1,h-.3)],aside(f,s),iron,17);let [X,Z]=f.at(e+o,.1),[U,V]=f.at(e+o,leaves);furniture.push([X,Z,U,V,.08,false])}
  furniture.push([...f.at(e,0),...f.at(e,0),w*.6,false])}}

// ---------------------------------------------------------------- figures in bronze and stone
// a round limb from p to q, with a radius at each end
function limb(p,q,r0,r1,c,n=7){
 let d=unit(p.map((v,i)=>q[i]-v)),s=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:up)),t=cross(s,d),P=(o,r,u)=>o.map((v,k)=>v+(s[k]*cos(u)+t[k]*sin(u))*r)
 for(let i=0;i<n;i++){let u=i*2*PI/n,v=u+2*PI/n,m=(u+v)/2;face('trim',[P(p,r0,u),P(p,r0,v),P(q,r1,v),P(q,r1,u)],s.map((e,k)=>e*cos(m)+t[k]*sin(m)),c)}
 for(let [o,r,k] of [[p,r0,-1],[q,r1,1]])if(r>.03)face('trim',Array.from({length:n},(_,i)=>P(o,r,i*2*PI/n)),d.map(e=>e*k),c)}
const lump=(f,a,b,y,r,h,c)=>turned('trim',...f.at(a,b),[[.02,y-h],[r*.8,y-h*.6],[r,y],[r*.8,y+h*.6],[.02,y+h]],8,c)
// a person on the grid f, looking to where b falls; y is the height of the feet and s the size against a real person
function person(f,y,s,c,{coat=.42,arm='down',sit=false,skirt=false,hat=null,a=0,b=0}={}){
 let P=(u,v,h)=>at3(f,a+u*s,b+v*s,y+h*s),L=(p,q,r0,r1,n)=>limb(P(...p),P(...q),r0*s,r1*s,c,n)
 if(skirt)turned('trim',...f.at(a,b),[[.62*s,y],[.5*s,y+.45*s],[.27*s,y+1.02*s]],10,c)
 else if(sit)for(let e of [-.13,.13]){L([e,.12,.55],[e*1.3,-.42,.55],.12,.1);L([e*1.3,-.42,.55],[e*1.3,-.45,.02],.09,.07)}
 else{for(let e of [-.12,.12])L([e,.02,0],[e*.9,0,.85],.085,.13);turned('trim',...f.at(a,b),[[coat*.62*s,y+.55*s],[.21*s,y+1.05*s]],8,c)}
 let up_=sit?-.42:0,hip_=sit?.08:0
 L([0,hip_,1+up_],[0,hip_-.02,1.45+up_],.19,.23,8);L([0,hip_-.02,1.45+up_],[0,hip_-.03,1.58+up_],.2,.07);lump(f,a,b+(hip_-.05)*s,y+(1.72+up_)*s,.115*s,.16*s,c)
 if(hat)turned('trim',...f.at(a,b+(hip_-.05)*s),hat.map(([r,h])=>[r*s,y+(1.8+up_+h)*s]),8,c)
 for(let e of [-1,1]){let raised=arm==='out'&&e>0;L([e*.24,hip_,1.42+up_],raised?[e*.35,-.3,1.5]:[e*.31,hip_+.04,1.12+up_],.075,.06);L(raised?[e*.35,-.3,1.5]:[e*.31,hip_+.04,1.12+up_],raised?[e*.36,-.62,1.68]:[e*.24,hip_-.2,(sit?.62:.92)],.06,.05)}}
// a horse on the grid f that looks to where b falls; h is the height of its back
function horse(f,y,h,c,{walk=.12,a=0}={}){
 let s=h/1.55,P=(u,v,k)=>at3(f,a+u*s,v*s,y+k*s),L=(p,q,r0,r1,n)=>limb(P(...p),P(...q),r0*s,r1*s,c,n)
 L([0,-.62,1.3],[0,.1,1.25],.29,.31,9);L([0,.1,1.25],[0,.7,1.32],.31,.28,9);L([0,-.88,1.32],[0,-.62,1.3],.14,.29,9)
 L([0,-.72,1.42],[0,-1.12,1.98],.22,.13,8);L([0,-1.08,2.02],[0,-1.5,1.74],.125,.075);for(let e of [-.06,.06])L([e,-1.06,2.08],[e,-1.06,2.2],.03,.005,4)
 for(let [u,v,k] of [[-.16,-.6,walk],[.16,-.6,-walk],[-.16,.62,-walk],[.16,.62,walk]]){L([u,v,1.15],[u,v+k,.62],.12,.07);L([u,v+k,.62],[u,v+k*.5,.05],.06,.05);L([u,v+k*.5,.09],[u,v+k*.5-.03,0],.05,.085)}
 L([0,.94,1.4],[0,1.12,.7],.08,.05)}
const plinth=(f,list,c,type=20)=>{let y=-1.1;for(let [w,d,h] of list){box_('trim',f,0,0,y,w,h-y,d,c,type);y=h}}
const guard=(a,b,r)=>{let n=8;for(let i=0;i<n;i++){let u=i*2*PI/n,v=u+2*PI/n;line([a+r*cos(u),b+r*sin(u)],[a+r*cos(v),b+r*sin(v)],.15)}}

// the South African National War Memorial, 1920s: a ring of sandstone columns under a stepped dome, and on it the group by Alfred Turner
function delville(){
 let a=-299,b=-54,[x,z]=G.at(a,b),r8=PI/8+Math.atan2(G.uz,G.ux);on(a,b);let f=look(G,a,b,1)
 turned('trim',x,z,[[5.6,-.5],[5.6,.22],[4.9,.22],[4.9,.44],[4.2,.44],[4.2,.68],[3.6,.68],[3.6,1.25],[0,1.25]],8,STONE,8,r8)
 for(let i=0;i<8;i++){let u=r8+PI/8+i*PI/4;turned('trim',x+2.75*cos(u),z+2.75*sin(u),[[.46,1.25],[.46,1.4],[.37,1.45],[.31,4.9],[.48,5.1],[.48,5.35]],10,SANDSTONE)}
 turned('trim',x,z,[[2.2,5.35],[3.35,5.35],[3.35,5.95],[3.65,6.05],[3.65,6.3],[3.15,6.35],[3.15,6.8],[2.7,6.85],[2.7,7.2],[2.1,7.35],[1.45,7.6],[1.45,8.05],[0,8.05]],16,SANDSTONE)
 turned('trim',x,z,[[2.24,5.34],[2.2,5.6],[2.02,6.05],[1.6,6.55],[1.05,6.9],[.5,7.06],[0,7.1]],16,[SANDSTONE,0xb88d54,0xbb9058,0xbe935b,0xc1965d,0xb88d54]) // the ceiling: a shallow dome
 turned('trim',x,z,[[.75,1.25],[.75,1.55],[.5,1.6],[.5,2.5],[.7,2.6],[0,2.6]],8,STONE)
 // the low iron fence around it
 let n=16;for(let i=0;i<n;i++){let u=r8+i*2*PI/n,v=u+2*PI/n,R=7.4;if(i%4===1)continue;let p=[x+R*cos(u),z+R*sin(u)],q=[x+R*cos(v),z+R*sin(v)];beam(IRON,p[0],.55,p[1],q[0],.55,q[1],.06);beam(IRON,p[0],.18,p[1],q[0],.18,q[1],.04);for(let [X,Z] of [p,q])pole(IRON,X,.33,Z,.1,.66,.1);for(let e=.15;e<1;e+=.14)box(IRON,p[0]+(q[0]-p[0])*e,.34,p[1]+(q[1]-p[1])*e,.03,.4,.03);furniture.push([...p,...q,.08,false])}
 guard(a,b,4.9)}
// the memorial of the heavy artillery: a gun between two stone walls
function gun(){
 let a=-299,b=-14.5;on(a,b);let f=look(G,a,b,1);plinth(f,[[4.6,6.4,.18],[3.8,5.4,.42],[2.9,4.4,.95]],STONE,8)
 let P=(u,v,y)=>at3(f,u,v,y),c=0x4d5a4a;limb(P(0,1.1,1.95),P(0,-1.1,2.3),.2,.17,c,20);limb(P(0,-1.1,2.3),P(0,-2.7,2.56),.135,.1,c,20)
 // the breech, the hoops round the barrel and at its mouth, the cylinder under it that takes the kick, the trail with its spade, and a box of sights
 limb(P(0,1.42,1.9),P(0,1.05,1.96),.15,.22,c,20);for(let [v,r,l] of [[-.2,.2,.1],[-1.1,.185,.16],[-2.62,.14,.16]]){let h=v=>2.125-.159*v;limb(P(0,v+l/2,h(v+l/2)-.02),P(0,v-l/2,h(v-l/2)-.02),r,r,c,20)}limb(P(0,-2.702,2.562),P(0,-2.705,2.563),.066,.066,0x0c0d0c,16)
 limb(P(0,.5,1.78),P(0,-1.5,2.1),.1,.1,c,14);for(let e of [-.2,.2])limb(P(e,.4,1.55),P(e*.6,2.05,1.05),.085,.07,c,10);limb(P(-.3,2.1,1.03),P(.3,2.1,1.03),.07,.07,c,10);box_('trim',f,0,2.16,.95,.62,.3,.05,c);box_('trim',f,.3,.15,2,.12,.3,.16,c)
 for(let e of [-1,1]){let [x,z]=f.at(e*.72,0),o=grid(x,z,f.ux,f.uz),n=32,W=(r,u,k)=>at3(o,k,r*cos(u),1.6+r*sin(u));for(let i=0;i<n;i++){let u=i*2*PI/n,v=u+2*PI/n;for(let k of [-.07,.07])face('trim',[W(.65,u,k),W(.65,v,k),W(.53,v,k),W(.53,u,k)],aside(f,k),c);face('trim',[W(.65,u,-.07),W(.65,v,-.07),W(.65,v,.07),W(.65,u,.07)],[0,1,0],c);if(i%4===1)bar(W(.08,u,0),W(.56,u,0),.06,c)}limb(W(0,0,-.13),W(0,0,.13),.12,.12,c,16)}
 limb(P(-.8,0,1.6),P(.8,0,1.6),.1,.1,c);box_('trim',f,0,-.42,1.5,1.3,.95,.05,c);for(let e of [-1.9,1.9]){line([a+e,b-2.4],[a+e,b+2.4],.3)}for(let e of [-2.6,2.6])line([a-1.9,b+e],[a+1.9,b+e],.3)}
function standing(a,b,side,{base=[[2.6,2.6,.25],[1.9,1.9,.5],[1.35,1.35,2.5],[1.6,1.6,2.72]],stone=GRANITE,s=1.35,...how}={}){
 on(a,b);let f=look(G,a,b,side);plinth(f,base,stone);let top=base.at(-1)[2];person(f,top,s,BRONZE,how);guard(a,b,base[0][0]*.55);return f}
// the block under the rough bronze of Smuts by Sydney Harpley, in front of the gallery
function smuts(){let a=-299,b=72;on(a,b);let f=look(G,a,b,0);plinth(f,[[1.5,1.5,2.3]],0xb9b3a4,8);guard(a,b,.85)}

// ---------------------------------------------------------------- water
const rimOf=(p,r=.16,c=STONE,w=.42)=>{let y=Math.max(...p.map(q=>gnd(...q)));level(y);let q=area2(p)>0?[...p].reverse():p;for(let i=0;i<q.length-1;i++){let [x,z]=q[i],[u,v]=q[i+1],l=hypot(u-x,v-z);if(l<.05)continue
  let g=grid(x,z,u-x,v-z);let foot=Math.min(gnd(x,z),gnd(u,v))-y-.45;box_('trim',g,l/2,0,foot,l+w*.5,r-foot,w,c);furniture.push([x,z,u,v,.12,false])}}
function fountain(a,b,{rings=[[.9,1.1],[.5,1.9]],pool=.3,c=WHITE,jet=.7}={}){ // bowls on a stem, water running over
 on(a,b);let [x,z]=G.at(a,b);turned('trim',x,z,[[.55,-.3],[.45,.25],[.2,.4],[.16,rings.at(-1)[1]]],10,c);for(let [r,y] of rings){turned('trim',x,z,[[.16,y-.24],[r*.7,y-.12],[r,y],[r,y+.06],[r-.09,y+.06],[r-.09,y-.02],[0,y-.02]],14,c);for(let i=0;i<9;i++){let u=i*2*PI/9;bar([x+r*cos(u),here(a,b)+y+.03,z+r*sin(u)],[x+(r+.1)*cos(u),here(a,b)+pool-.1,z+(r+.1)*sin(u)],.025,0xc9dde2)}}
 let y=rings.at(-1)[1];turned('trim',x,z,[[.05,y],[.03,y+jet*.8],[.12,y+jet],[.02,y+jet+.05]],6,0xd6e6ea);block_(a,b,.6)}

// ---------------------------------------------------------------- the places, each drawn when one comes near
const PIECES=[],add=(a,b,r,fn)=>PIECES.push([...G.at(a,b),r,fn,a,b])
add(-299,-54,9,delville);add(-299,-14.5,5,gun);add(-299,72,3,smuts)
add(-300.5,-88,2,()=>{on(-300.5,-88);guard(-300.5,-88,.95)});add(70.5,-53.5,3,()=>{on(70.5,-53.5);guard(70.5,-53.5,.95)}) // General Lukin, and Sir George Grey in front of the library
// the round place in the lower garden: a man in a jacket who points north
add(-84,-53.5,3,()=>{on(-84,-53.5);guard(-84,-53.5,1.05)}) // Rhodes. The bronzes are in city/garden-statues.js
add(-175,-53,8,()=>{let [x,z]=G.at(-175,-53);rimOf(Array.from({length:21},(_,i)=>[x+5.7*cos(i*PI/10),z+5.7*sin(i*PI/10)]),.5);fountain(-175,-53,{rings:[[1.15,1.3],[.65,2.2]],c:STONE});for(let i=0;i<10;i++){let u=i*2*PI/10+.3;plant(-175+4.4*cos(u),-53+4.4*sin(u),.45,.5,.35)}})
add(-82.8,38,5,()=>{let [x,z]=G.at(-82.8,38),t=PI/8+Math.atan2(G.uz,G.ux);rimOf(Array.from({length:9},(_,i)=>[x+2.75*cos(t+i*PI/4),z+2.75*sin(t+i*PI/4)]),.55,WHITE);fountain(-82.8,38,{rings:[[.9,1.25],[.5,1.95]]})})
add(-199,40.3,6,()=>{let p=Array.from({length:17},(_,i)=>G.at(-199+4*cos(i*PI/8),40.3+1.6*sin(i*PI/8)));rimOf(p,.5,WHITE);on(-199,42.6);let f=look(G,-199,42.3,0);box_('trim',f,0,0,-.3,3.6,2.1,.45,WHITE);gable(look(f,0,-.22,0),3.6,0,1.8,.9,.45,WHITE,8,WHITE);for(let e of [-.225,.235])face('trim',[at3(f,-1.8,e,1.8),at3(f,1.8,e,1.8),at3(f,0,e,2.72)],ahead(f,e),WHITE)})
for(let p of ponds){let [a,b]=G.back(...p.reduce(([x,z],q)=>[x+q[0]/p.length,z+q[1]/p.length],[0,0])),R=Math.max(...p.map(q=>hypot(...G.back(...q).map((v,i)=>v-[a,b][i]))));if([[-175,-53],[-82.8,38],[-199,40.3]].some(q=>hypot(q[0]-a,q[1]-b)<3))continue
 let mid=b>20&&b<60&&a<-280 // the long one across the avenue has the cherub in it
 add(a,b,R+1,()=>{rimOf(p,.22,0xa9785a);if(mid){fountain(a,b,{rings:[[1,1.2]],c:STONE,jet:0})}})}

// the avenue: lamps, benches, bins, flower beds beside the paving
for(let i=0;i<20;i++){let a=-306+i*26,s=i%2?1:-1;if(a>188)break;if(a>-314)add(a,-3+s*4.1,2,()=>lamp(a,-3+s*4.1))}
for(let a=-690;a<-330;a+=30)add(a,.6,2,()=>lamp(a,.6))
for(let a=-262;a<186;a+=17){if([-271,-84,77].some(g=>Math.abs(a-g)<6))continue;let s=hash(a,2)>.5?1:-1;add(a,-3,5,()=>{bench(a,-3-s*3.6,0,s);if(hash(a,7)>.6)bin(a+2,-3-s*3.7);else bench(a+2.3,-3-s*3.6,0,s)})}
for(let a=-256;a<72;a+=16)if([-271,-84,77].every(g=>Math.abs(a+6-g)>9))add(a+6,-3,10,()=>{bed(a+1,a+11,-9.2,-7.9,1.05,.62,.3);bed(a+1,a+11,1.9,3.2,1.05,.62,.3);for(let b of [-7.6,1.6]){hedge(a+.5,a+11.5,b-.09,b+.09,.18,0xa79f90,8)}})
// the memorial square: benches in two rows, roses, hedges round the lawns
for(let s of [-1,1])for(let b of [-84,-75,-66,-42,-34,22,30,46,54,62])add(-299+s*7.4,b,2,()=>bench(-299+s*7.4,b,-s,0))
for(let s of [-1,1])for(let b of [-96,-70,-38,-20,18,38,60,86])add(-299+s*9,b,2,()=>lamp(-299+s*9,b))
for(let [a0,a1,b0,b1] of [[-324.5,-307.5,-92,-61],[-290.5,-273.5,-92,-61],[-290.5,-273.5,13,34.5],[-325,-307.5,13,38],[-324.5,-307.5,43,67.5],[-291.5,-273.5,46,67.5]])add((a0+a1)/2,(b0+b1)/2,18,()=>{for(let a of [a0,a1])hedge(a-.35,a+.35,b0,b1,.5);for(let b of [b0,b1]){hedge(a0,(a0+a1)/2-1.6,b-.35,b+.35,.5);hedge((a0+a1)/2+1.6,a1,b-.35,b+.35,.5)}})
// the low white wall towards the gallery
add(-299,68.7,33,()=>{for(let q of [[[-325,72],[-325,68.7],[-317.5,68.7]],[[-312.5,68.7],[-304,68.7]],[[-293,68.7],[-286.5,68.7]],[[-281.5,68.7],[-268,68.7],[-268,72]]])fence(q,{iron:null,wall:.85,step:20,tall:1.25,pillar:.7})
 for(let c of [-315,-284]){let q=Array.from({length:7},(_,i)=>[c-2.5*cos(i*PI/6),68.7+2.5*sin(i*PI/6)]);fence(q,{iron:null,wall:.85,step:20,tall:.85,pillar:.36});bench(c,70.2,0,-1)}})
// the forecourt of the museum: four white pillars and steps
add(-334,-52.5,9,()=>{for(let b of [-59.5,-55.2,-49.8,-45.5]){on(-334,b);box_('trim',G,-334,b,-.4,.95,3,.95,WHITE);box_('trim',G,-334,b,2.6,1.25,.2,1.25,WHITE);let [x,z]=G.at(-334,b);turned('trim',x,z,[[.14,2.8],[.38,3.05],[.44,3.3],[.26,3.6],[.02,3.7]],8,WHITE);block_(-334,b,.55)}})
// and the fence of its grounds on both sides of them: to the railing along the street, and round by the avenue to the wall of the museum
run([[-334,-59.5],[-334,-103.4]],{step:6.2});run([[-334,-45.5],[-334,-11],[-340.6,-11]],{step:6.2});run([[-346.6,-11],[-387,-11],[-387,-28.4]],{step:6.2})
add(-343.6,-11,5,()=>gateway([-346.6,-11],[-340.6,-11],{h:2.7}))
// the roses, in rings
add(-241,-29,18,()=>{let ring=(r,n,k)=>{for(let i=0;i<n;i++){let u=i*2*PI/n;if(Math.min(Math.abs(sin(u)),Math.abs(cos(u)))*r<1.4)continue;plant(-241+r*cos(u),-29+r*sin(u),k,k*1.05,.72)}};ring(6.6,30,.72);ring(7.9,36,.72);ring(12.4,54,.72);ring(13.8,60,.72);plant(-241,-29,2.2,2.6,0)
 for(let u of [PI/4,3*PI/4,5*PI/4,7*PI/4])bench(-241+10.4*cos(u),-29+10.4*sin(u),-cos(u),-sin(u))})
add(-218,-29,16,()=>{bed(-220.6,-216,-42,-15,1.4,.72,.7);bed(-260,-222,-48,-44.6,1.5,.7,.6)})
// vegetables in raised beds, like the garden that fed the ships
for(let a of [-257,-250,-238.5,-231.5])for(let b of [-85.3,-80,-70,-64.8])add(a+2.8,b+2,4,()=>{on(a+2.8,b+2);for(let e of [0,3.9])box_('trim',G,a+2.8,b+e,-.2,5.8,.42,.14,TEAK);for(let e of [0,5.6])box_('trim',G,a+e,b+1.95,-.2,.14,.42,3.9,TEAK)
 let c=[0x6f9a45,0x4f7d3c,0x8aa858,0x5c8a5a][Math.floor(hash(a,b)*4)];for(let v=.5;v<3.7;v+=.75)for(let u=.45;u<5.3;u+=.62){let [x,z]=G.at(a+u,b+v),k=hash(x,z);shape(shrub,new T.Color(c).multiplyScalar(1.5),x,.24,z,.5+.2*k,.34+.2*k,.5+.2*k,0,k*6)}})
add(-242,-59,20,()=>{bed(-260.5,-243.5,-60.4,-57.4,1.35,.7,.3);bed(-239,-222.5,-60.4,-57.4,1.35,.7,.3)})
// the old saffron pear, the oldest planted tree in the country, held up by iron props inside a railing
add(-107,-76,4,()=>{let [x,z]=G.at(-107,-76);for(let i=0;i<8;i++){let u=i*PI/4,v=u+PI/4,p=[x+2.3*cos(u),z+2.3*sin(u)],q=[x+2.3*cos(v),z+2.3*sin(v)];pole(GREEN,p[0],.55,p[1],.08,1.1,.08);beam(GREEN,p[0],1.05,p[1],q[0],1.05,q[1],.05);beam(GREEN,p[0],.45,p[1],q[0],.45,q[1],.04);furniture.push([...p,...q,.08,false])}for(let u of [.4,2.3,4.5])beam(IRON,x+1.6*cos(u),0,z+1.6*sin(u),x+.5*cos(u),1.9,z+.5*sin(u),.09)})
// the middle path and the winding ones
for(let a=-262;a<62;a+=14)if([-175,-84].every(c=>Math.abs(c-a)>11))add(a,-53.6,4,()=>{let s=hash(a,5)>.5?1:-1;bench(a,-53.6+s*2.9,0,-s);if(hash(a,3)>.5)lamp(a+4,-53.6-s*2.7)})
for(let c of [-175,-84])add(c,-53,10,()=>{for(let i=0;i<4;i++){let u=PI/4+i*PI/2;bench(c+7.1*cos(u),-53.3+7.1*sin(u),-cos(u),-sin(u))}})
// flower beds along both sides of the paths of the lower garden, with gaps to step on to the grass, and clumps of shrubs under the trees
const soft=(a,b,m=.7)=>[[0,0],[m,0],[-m,0],[0,m],[0,-m]].every(([u,v])=>{let k=kindAt(...G.at(a+u,b+v));return k===8||k===12})
const border=(p,q,off,wide=1.5)=>{ // along the line p, q: beds of eight metres whose inner edge is `off` from the middle of the path
 let l=hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=Math.max(1,Math.round(l/11))
 for(let i=0;i<n;i++)for(let s of [-1,1]){let m=(i+.5)*l/n,P=(t,o)=>[p[0]+u[0]*t-u[1]*s*o,p[1]+u[1]*t+u[0]*s*o],k=hash(m+p[0],s+p[1]),L=Math.min(8.4,l/n-2)
  if(k<.16)continue
  add(...P(m,off+wide/2),L/2+1,()=>{for(let t=-L/2+.4;t<=L/2;t+=.85)for(let o=.35;o<wide;o+=.62){let [a,b]=P(m+t+(hash(t,m)-.5)*.3,off+o),h=hash(a*7,b);if(soft(a,b,.45))plant(a,b,(o<.7?.42:.68)*(.8+.45*h),(o<.7?.34:.75)*(.8+.4*h),o<.7?.2+.7*k:.12)}})}}
for(let [p,q,off] of [[[-262,-53.6],[-184,-53.6],4.1],[[-166,-53.6],[-93,-53.6],4.1],[[-75,-53.6],[58,-53.6],4.1],[[-84,-100],[-84,-62],2.3],[[-84,-45],[-84,-10],2.3],[[-17,-80],[-17,-58],1.5],[[7,-87],[60,-90],1.5],[[-193.5,-101],[-193.3,-57],1.5],[[-174.4,-81],[-175,-63],1.5]])border(p,q,off)
for(let a=-258;a<70;a+=13)for(let b=-99;b<-12;b+=11){let A=a+(hash(a,b)-.5)*8,B=b+(hash(b,a)-.5)*7;if(hash(a*2,b*3)<.45||!soft(A,B,2.6))continue
 add(A,B,3,()=>{let n=5+Math.floor(5*hash(A,B));for(let i=0;i<n;i++){let u=i*2.4,r=.55*Math.sqrt(i)*1.35,k=hash(A+i,B);if(soft(A+r*cos(u),B+r*sin(u),.5))plant(A+r*cos(u),B+r*sin(u),.75+.75*k,(.8+.9*k)*(i<3?1.25:.8),hash(B,A)<.4?.45:.05)}})}
// tables of the restaurant, under umbrellas
add(-134,-83,10,()=>{for(let i=0;i<7;i++){let [x,z]=G.at(-143+i*3.1,-80.2+(i%2)*2.6);toppling('table',x,z,()=>{pole(0x5d5349,x,.37,z,.08,.74,.08);pole(0xb99b74,x,.75,z,1.1,.05,1.1);pole(0xcfcabd,x,1.5,z,.05,2.2,.05);shape(cyl,0xe9e4d3,x,2.5,z,2.5,.14,2.5);furniture.push([x,z,x,z,.5,false])})
 for(let u of [0,2.1,4.2]){let X=x+.85*cos(u),Z=z+.85*sin(u);toppling('chair',X,Z,()=>{box(0x3a3f3a,X,.24,Z,.42,.48,.42,0,u);furniture.push([X,Z,X,Z,.22,false])})}}})

// Tuynhuys: four parterres with clipped hedges and cones, behind a white fence with a curved gateway
for(let [a0,a1,b0,b1] of [[-113,-91,18.5,34],[-75,-52,18.5,34],[-113,-91,42,59],[-75,-52,42,59]])add((a0+a1)/2,(b0+b1)/2,16,()=>{
 for(let b of [b0,b1])hedge(a0+1.5,a1-1.5,b-.3,b+.3,.55,0x46612f);for(let a of [a0,a1])hedge(a-.3,a+.3,b0+1.5,b1-1.5,.55,0x46612f)
 for(let a=a0+3;a<a1-1;a+=5.4)for(let b of [b0+1.4,b1-1.4]){on(a,b);turned('trim',...G.at(a,b),[[.62,0],[.55,.5],[.03,2.1]],8,0x46612f,18)}
 let m=(a0+a1)/2,k=(b0+b1)/2;for(let i=0;i<10;i++){let u=i*PI/5;plant(m+2.6*cos(u),k+2.6*sin(u),.6,.55,.8)}plant(m,k,1.1,1.3,.2)})
const front=9.3
add(-155,front,60,()=>{fence([[-266,front],[-201.5,front]]);fence([[-196.5,front],[-122,front]])});add(-66,front,32,()=>{fence([[-122,front],[-91,front]]);fence([[-77,front],[-44,front]])})
// its fence turns the corner by the square and goes on between the houses along the lane, with a gate on the path that lines up with the ponds
run([[-266,front],[-266,37.4]]);run([[-266,42.6],[-266,47],[-261.2,47]]);run([[-261.6,63.8],[-261.6,84]]);run([[-261.6,91],[-261.6,111.5]])
add(-266,40,4,()=>gateway([-266,37.4],[-266,42.6],{h:2.9}))
add(-199,front,4,()=>gateway([-201,front],[-197,front],{leaves:1.8,h:2.7}))
add(-84,11,9,()=>{let q=s=>Array.from({length:6},(_,i)=>[-84+s*(7-4.6*sin(i*PI/10)),front+3.4*(1-cos(i*PI/10))]);for(let s of [-1,1])fence(q(s),{iron:null,wall:1.9,tall:1.9,step:20,pillar:.3});gateway([-86.4,front+3.4],[-81.6,front+3.4],{h:3.5,w:1.1})
 on(-84,front+3.4);for(let s of [-1,1]){let [x,z]=G.at(-84+s*7,front);turned('trim',x,z,[[.12,1.9],[.34,2.3],[.28,2.6],[.03,2.95]],8,WHITE)}})
// Parliament behind its iron railings, all the way round: along the avenue, past Queen Victoria beside the lane by the Slave Lodge, and back along
// Parliament Street to the wall of Tuynhuys, with gates for the forecourt and the square
const RAILS={step:5.6,wall:.6,h:2.1,tall:2.35,pillar:.7},street=a=>84.4+(199-a)*.0093
run([[178,5.4],[199,5.4],[199,street(199)],[127,street(127)]],RAILS);run([[119,street(119)],[-14,street(-14)]],RAILS);run([[-22,street(-22)],[-36.8,street(-36.8)]],RAILS);run([[-40,5.4],[-44,front]],RAILS)
for(let c of [123,-18])add(c,street(c),6,()=>gateway([c+4,street(c+4)],[c-4,street(c-4)],{h:3.3,leaves:3.4}))
for(let [a0,a1] of [[-40,17],[17,72.5],[81.5,117.5],[124.5,178]])add((a0+a1)/2,5.4,(a1-a0)/2+1,()=>fence([[a0,5.4],[a1,5.4]],{step:5.6,wall:.6,h:2.1,tall:2.35,pillar:.7}))
for(let c of [77,121])add(c,5.4,5,()=>gateway([c-3.2,5.4],[c+3.2,5.4],{h:3.3}))
// the square between Tuynhuys and Plein Street: white pillars and black railings along the pavement behind Botha, a gate for people and
// one for cars beside a white guardhouse, flags, and steel posts and bins on the pavement
const SQUARE={step:6,wall:.75,h:2.3,tall:2.6,pillar:.75}
run([[-121,96],[-121,156],[-66,156]],SQUARE);run([[-40,156],[-13.6,156],[-13.6,street(-13.6)]],SQUARE)
// a South African flag on a pole at x, z, where the ground is g high. turn: how far it flies round, up to 1
const flagAt=CITY.flagAt=(x,z,g,h=9.5,turn=.5)=>{let o=turn*.6,X=cos(o),Z=sin(o),y0=h-1.75,face_=(c,p)=>{for(let s of [-1,1])face('trim',(s>0?p:[...p].reverse()).map(([u,v])=>[x+X*(u*2.4+.06)+s*.012*Z,g+y0+v*1.6+.1*sin(u*5)*u,z+Z*(u*2.4+.06)-s*.012*X+.16*sin(u*6)*u]),[s*Z,0,-s*X],c)}
 pole(0xdfe0dc,x,h/2,z,.11,h,.11);pole(0xc9b35a,x,h+.05,z,.2,.16,.2)
 for(let [c,k] of [[0xc23a2c,1],[0x23357e,-1]])for(let i=0;i<4;i++){let P=i/4,Q=(i+1)/4,e=u=>Math.max(.165,.5-Math.max(0,u)*.9),w=(u,v)=>[u,.5+k*v];face_(c,[w(P,.5),w(Q,.5),w(Q,e(Q)),w(P,Math.min(.5,e(P)))])
  face_(0xf2f1ea,[w(P,e(P)),w(Q,e(Q)),w(Q,e(Q)-.065),w(P,e(P)-.065)]);face_(0x1c7a4c,[w(P,e(P)-.065),w(Q,e(Q)-.065),w(Q,0),w(P,0)])}
 face_(0xe8b23a,[[.0,.9],[.42,.5],[0,.1]].map(([u,v])=>[u-.002,v]));face_(0x1b1b1b,[[-.01,.8],[.3,.5],[-.01,.2]])}
const flag=(a,b)=>{flagAt(...G.at(a,b),here(a,b),9.5,hash(a,b));block_(a,b,.12)}
add(-55,156,14,()=>{gateway([-65.4,156],[-62,156],{h:2.9,w:.8,leaves:1.4});gateway([-61.2,156],[-52.4,156],{h:3.5,w:1.15,leaves:3.9})
 on(-46,153.6);mass(G,-51.4,-40.4,150.4,156.6,-.6,3.7,WHITE,{top:0xcfccc2,kind:'trim'});let g=look(G,-46,156.6,1),n=[g.uz,-g.ux];box_('trim',g,0,3,3.7,11.4,.22,6.6,WHITE)
 opening(...g.at(2.6,0),1.1,1.7,1.3,...n,WHITE,{round:false,nxw:2,nyw:1});opening(...g.at(-2.4,0),.05,1,2.2,...n,WHITE,{round:false,glass:false,dark:0x2f4a3c});let s=look(G,-51.4,153.4,2);opening(...s.at(0,0),1.1,1.6,1.3,s.uz,-s.ux,WHITE,{round:false,nxw:2,nyw:1})
 for(let q of [[[-51.4,150.4],[-40.4,150.4]],[[-40.4,150.4],[-40.4,156.6]],[[-40.4,156.6],[-51.4,156.6]],[[-51.4,156.6],[-51.4,150.4]]])line(...q,.2)
 flag(-50.6,158);flag(-41.4,158)})
for(let a=-112;a<-16;a+=3.2)if(Math.abs(a+62)>4.5&&Math.abs(a+57)>4)add(a,166.2,1,()=>{let [x,z]=G.at(a,166.2);pole(0x1d1f20,x,.5,z,.15,1,.15);pole(0x8d9092,x,.9,z,.17,.08,.17);furniture.push([x,z,x,z,.1,false])})
for(let a of [-96,-72,-34])add(a,164.6,1,()=>bin(a,164.6))
// the gate at the end of the upper garden, and the green railing in front of the library
add(77,-3,8,()=>{for(let b of [-9,3])on(77,b),block_(77,b,.6);gateway([77,-8.6],[77,2.9],{h:3.6,w:1.15,leaves:0});gateway([77,-6.2],[77,.4],{h:3,w:.8,leaves:2.2})})
add(104,-9.6,26,()=>fence([[80,-9.6],[131,-9.6]],{iron:GREEN,wall:.45,h:1.6,tall:1.75,pillar:.5}))
add(160,-9.6,32,()=>fence([[131,-9.6],[190,-9.6]],{iron:GREEN,wall:.45,h:1.6,tall:1.75,pillar:.5}))
run([[190,-9.6],[190,-20.6]],{iron:GREEN,wall:.45,h:1.6,tall:1.75,pillar:.5})
// the railing along Queen Victoria Street, with its gates
for(let [a0,a1] of [[-341,-303],[-295,-250],[-250,-197.5],[-190.5,-140],[-140,-87.5],[-80.5,-30],[-30,32.5],[39.5,74]])add((a0+a1)/2,-103.4,(a1-a0)/2+1,()=>fence([[a0,-103.4],[a1,-103.4]],{iron:GREEN,wall:.5,h:1.9,tall:2,pillar:.5,step:7.5}))
run([[74,-103.4],[98.4,-103.4],[98.4,-101]],{iron:GREEN,wall:.5,h:1.9,tall:2,pillar:.5,step:7.5});run([[-346,-103.4],[-391,-103.4],[-391,-98.6]],{iron:GREEN,wall:.5,h:1.9,tall:2,pillar:.5,step:7.5})
for(let [c,w] of [[-343.5,2.5],[-299,4],[-194,3.5],[-84,3.5],[36,3.5]])add(c,-103.4,5,()=>gateway([c-w,-103.4],[c+w,-103.4],{h:3,iron:GREEN}))
// posts that keep cars off both ends of the avenue
add(196,-3,5,()=>{for(let b of [-6.6,-4.8,-3,-1.2,.6]){let [x,z]=G.at(191.5,b);pole(IRON,x,.45,z,.16,.9,.16);pole(IRON,x,.93,z,.22,.08,.22);furniture.push([x,z,x,z,.1,false])}})
add(-705,-3,5,()=>{for(let s of [-1,1]){let b=-3+s*4.6;on(-706,b);box_('trim',G,-706,b,-.4,1.1,3.3,1.1,WHITE);box_('trim',G,-706,b,2.9,1.4,.2,1.4,WHITE);block_(-706,b,.6)}})
// planter boxes by the synagogue
for(let a of [-412,-406,-400,-394])add(a,2.6,2,()=>{let [x,z]=G.at(a,2.6),r=turnOf(1,0);box(TEAK,x,.35,z,1.1,.7,1.8,0,r);plant(a,2.6,.8,1.5,.4);block_(a,2.6,.7)})
// statues by Parliament: Queen Victoria (1890), Smuts in the avenue garden, Louis Botha on his horse, and the Arch for Arch
const spotOf=(x,z)=>G.back(x,z)
{let [a,b]=spotOf(3251,1040);add(a,b,4,()=>{on(a,b);guard(a,b,.95);for(let [u,v] of [[-2.6,-2.6],[2.6,-2.6],[2.6,2.6],[-2.6,2.6]]){let [x,z]=G.at(a+u,b+v);pole(IRON,x,.45,z,.14,.9,.14)}})}
{let [a,b]=spotOf(3246,1004);add(a,b,3,()=>{on(a,b);guard(a,b,1.15)})}
{let [a,b]=spotOf(3176,1304);add(a,b,4,()=>{on(a,b);for(let e of [-.95,.95])line([a-1.7,b+e],[a+1.9,b+e],.15);for(let e of [-1.75,1.95])line([a+e,b-.95],[a+e,b+.95],.15)})}
{let [a,b]=spotOf(3222,1001);add(a,b,5,()=>{on(a,b);let f=look(G,a,b,2),n=9,R=2.6,H=4.6,P=(k,o)=>at3(f,-R*cos(k*PI/n)*(1+.0*o),o*(1-.8*sin(k*PI/n)),H*Math.pow(sin(k*PI/n),.8)) // fourteen ribs of oak, for the chapters of the constitution
 for(let j=0;j<7;j++)for(let k=0;k<n;k++)bar(P(k,-1.5+j*.5),P(k+1,-1.5+j*.5),.13,0xb08a5c);for(let e of [-1.5,1.5])for(let s of [-1,1]){let [x,z]=f.at(s*R,e);furniture.push([x,z,x,z,.25,false])}})}

// in front of the stairs behind her: a round of flowers, a clipped hedge towards the street and shrubs at both ends of it
add(186,44,16,()=>{for(let i=0;i<34;i++){let u=i*2*PI/34;plant(185.6+3.5*cos(u),44.4+3.5*sin(u),.5,.42,.75);if(i%2)plant(185.6+4.3*cos(u),44.4+4.3*sin(u),.45,.32,.1)}
 hedge(193.2,194.4,29,59,1.05,0x3f5a2c);bed(191.2,192.8,30,58,.95,.5,.55);for(let b of [26.6,61.4])for(let i=0;i<6;i++)plant(192.5+1.3*cos(i*2.4)*Math.sqrt(i),b+1.1*sin(i*2.4)*Math.sqrt(i),.95,1.2-.12*i,.1)
 for(let b of [32,56])lamp(189.5,b)})
add(172,44,22,()=>{for(let s of [-1,1]){bed(165,167.4,44+s*20-3,44+s*20+3,1,.6,.4);for(let i=0;i<5;i++)plant(176+.8*i,44+s*(15+.7*i),.8,.75,.35)}})

// ---------------------------------------------------------------- trees that stand where the pictures show them
const OAK=3,rows=[]
for(let a=-698;a<186;a+=9.4)for(let b of a<-330?[-8,2.7]:[-9.4,3.6]){let k=hash(a,b),u=a+(k-.5)*2.2;if([[-299,9],[-271,3.5],[-84,b>0?10:4],[77,5],[121,b>0?5:0]].some(([c,w])=>Math.abs(u-c)<w)||a<-330&&k<.08)continue;rows.push([...G.at(u,b),OAK,15+4*k,11.5+3*hash(b,a)])}
rows.push([...G.at(-107,-76),0,3.6,4.4],[...G.at(-84,-88),OAK,17,18])
for(let [a,b] of [[-60,24],[-120,30],[-120,52],[-47,50]])rows.push([...G.at(a,b),1,8])
// a tree on the map that would grow through a fence, or hide a statue
const VIEWS=[[...G.at(170,44),15],[3251,1040,7],[3246,1004,5],[3176,1304,6]]
const inTheWay=(x,z)=>{let [p,q]=G.back(x,z);return VIEWS.some(([u,v,r])=>hypot(u-x,v-z)<r)||RUNS.some(([a,b,c,d])=>{let l=hypot(c-a,d-b),t=((p-a)*(c-a)+(q-b)*(d-b))/l;return t>-1&&t<l+1&&Math.abs((p-a)*(d-b)-(q-b)*(c-a))/l<.9})}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||i<5||i>6||j<1||j>3)return
 let mine=(x,z)=>Math.floor(x/500)===i&&Math.floor(z/500)===j
 if(!data.garden){data.garden=true;relay(data.ground,tiles[i+'_'+j]||[])}
 for(let k of ['marks','lamps','walls','signals','signs','cars','things'])if(data[k])data[k]=data[k].filter(r=>!within(r[0],r[1]))
 data.curbs=data.curbs.flatMap(path=>{let out=[[]];for(let q of path)within(...q)?out.at(-1).length&&out.push([]):out.at(-1).push(q);return out.filter(p=>p.length>1)})
 // of the trees on the map those stay that stand among the trees of the garden, not so close that no light comes through
 let kept=[],clear=(x,z,r)=>rows.every(q=>hypot(q[0]-x,q[1]-z)>r)&&kept.every(q=>hypot(q[0]-x,q[1]-z)>r)
 data.trees=(data.trees||[]).filter(t=>{let [x,z]=t;if(inTheWay(x,z))return false;if(!within(x,z))return true;let wood=kindAt(x,z)===8;if(!wood||[[1.3,0],[-1.3,0],[0,1.3],[0,-1.3]].some(([u,v])=>kindAt(x+u,z+v)!==8)||PIECES.some(p=>hypot(p[0]-x,p[1]-z)<Math.min(p[2],3)))return false;if(!clear(x,z,8.2))return false;kept.push(t);return true})
 for(let t of rows)if(mine(t[0],t[1]))data.trees.push([...t])
 for(let [x,z,r,fn] of PIECES)if(mine(x,z))(data.local??=[]).push([x,z,r,fn])})
atlasPins.push([...G.at(-120,-50),"Company's Garden"])
})()
