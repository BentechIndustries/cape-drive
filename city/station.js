// Cape Town Station: the halls on Adderley Street and their forecourt, the office tower, the platforms under their concrete
// roofs, the market and the minibus rank on the deck above them, and the front on Strand Street. Outlines, tracks and
// platforms come from the map; roofs were laid out after satellite pictures, fronts and platforms after photographs on
// Wikimedia Commons. Heights are estimates. None of the pictures are in the game.
//
// Places are [u, v] in metres on the grid of the Foreshore: u runs south-east along the tracks, away from Adderley Street,
// and v north-east, away from Strand Street. Loaded after city/foreshore.js, whose building kit it uses, and city/rails.js.
(()=>{
const K=CITY.gridKit,{E,F,edges,plain,glass,windows,SHOP,lid,rim,mass,slab,ribs,bands,plant,post,sign}=K
const g=K.grid(3760,720),R=(...q)=>K.box4(g,...q),shape_=p=>K.shapeOf(g,p)
const hash=(x,z=0)=>{let s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)} // the same as in index.html, which loads later
const TOP=8.2,LOW=7.2 // the deck and its underside: the wires over the tracks need 6.2 m
const CONCRETE=0xa09c93,SLAB=0x5f5d5a,PALE=0xd8d5cc,MARBLE=0xeceae2,BROWN=0x6b4233,BLUE=0x4f84bb,WHITE=0xf1f0ec
// ---------------------------------------------------------------- small shapes
const walls=(p,y0,y1,look,more)=>K.walls(p,y0,y1,look,{base:Math.max(0,y0),...more}) // storeys count from the street, not from the foot of the wall
const at3=(u,v,y)=>{let [x,z]=g.at(u,v);return [x,y,z]}
const out=(u,v)=>[u*E[0]+v*F[0],u*E[1]+v*F[1]]
// four corners [u, v, y], seen from the side that `way` points to, or from both
function sheet(kind,q,way,col,type=8,both=false,win=NOWIN,more=[.3,0,0]){
 let p=q.map(r=>at3(...r)),[a,b,d]=[p[0],p[1],p.at(-1)],s=[0,1,2].map(i=>b[i]-a[i]),t=[0,1,2].map(i=>d[i]-a[i]),n=[s[1]*t[2]-s[2]*t[1],s[2]*t[0]-s[0]*t[2],s[0]*t[1]-s[1]*t[0]],l=Math.hypot(...n)||1;n=n.map(r=>r/l)
 let [wx,wz]=out(way[0],way[1]),w=Math.hypot(...s),h=Math.hypot(...t),uv=[[0,3,w,h],[w,3,w,h],[w,3+h,w,h],[0,3+h,w,h]].slice(0,p.length)
 if(n[0]*wx+n[1]*way[2]+n[2]*wz<0){p.reverse();uv.reverse();n=n.map(r=>-r)}
 let st=store(kind,a[0],a[2]);quad(st,p,n,C3(col),uv,win,[type,...more]);if(both)quad(st,[...p].reverse(),n.map(r=>-r),C3(col),[...uv].reverse(),win,[type,...more])}
// an upright wall from one place to another, drawn on both sides
function screen(a,b,y0,y1,look,kind='shell'){
 let [x,z]=g.at(...a),[X,Z]=g.at(...b),l=Math.hypot(X-x,Z-z),n=[-(Z-z)/l,(X-x)/l],m=[(x+X)/2,(z+Z)/2]
 for(let k of [1,-1])panel(store(kind,...m),...m,y0,y1,l,n[0]*k,n[1]*k,C3(look.c),look.win,[look.type,.3,look.b,look.d],look.fh)}
// a column that is wider at one end: half widths along u and v at the foot and at the head
function taper(u,v,y0,y1,[a,b],[c,d],col,kind='shell'){
 let P=(k,m,y)=>y===y0?[u+k*a,v+m*b,y]:[u+k*c,v+m*d,y]
 for(let [k,m,q] of [[1,0,[[1,-1],[1,1]]],[-1,0,[[-1,1],[-1,-1]]],[0,1,[[1,1],[-1,1]]],[0,-1,[[-1,-1],[1,-1]]]])sheet(kind,[P(...q[0],y0),P(...q[1],y0),P(...q[1],y1),P(...q[0],y1)],[k,m,0],col,13)}
// posts that keep cars off a way for people
const bollards=(a,b)=>{let l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/1.5);for(let i=0;i<=n;i++){let u=a[0]+(b[0]-a[0])*i/n,v=a[1]+(b[1]-a[1])*i/n;slab(g,u-.09,u+.09,v-.09,v+.09,TOP,.9,0xd9b23c,13);stop(u,v,.1,TOP-1,TOP+1)}}
const stop=(u,v,r=.3,lo,hi)=>{let [x,z]=g.at(u,v);furniture.push([x,z,x,z,r,false,false,lo,hi])}
const bar=(a,b,r,lo,hi)=>furniture.push([...g.at(...a),...g.at(...b),r,false,false,lo,hi])
// a roof in two slopes over a stall or a row of them, with its ridge along the longer side
function pitched(u0,u1,v0,v1,y,rise,col,type=13){
 let along=u1-u0>v1-v0,P=(l,s,h)=>along?at3(l,s,h):at3(s,l,h),[a,b,c,d]=along?[u0,u1,v0,v1]:[v0,v1,u0,u1],m=(c+d)/2,st=store('shell',...g.at((u0+u1)/2,(v0+v1)/2))
 for(let e of [c,d])roofSlope(st,[P(a,e,y),P(b,e,y),P(b,m,y+rise),P(a,m,y+rise)],C3(col),type,.3,.08)}
// a barrel roof with its axis along u
function barrel(u0,u1,v0,v1,y,rise,col,n=7){
 let w=v1-v0,h=t=>y+rise*Math.sin(Math.PI*t),st=store('shell',...g.at((u0+u1)/2,(v0+v1)/2))
 // the strips share their edges, so only the outside of the whole roof gets edges, or they would show through the joints
 for(let i=0;i<n;i++){let a=i/n,b=(i+1)/n,p=v0+a*w,q=v0+b*w,d=.05,dull=C3(col).multiplyScalar(.8).getHex();roofSlope(st,[at3(u0,p,h(a)),at3(u1,p,h(a)),at3(u1,q,h(b)),at3(u0,q,h(b))],C3(col),13,.3)
  sheet('shell',[[u0,p,h(a)-d],[u1,p,h(a)-d],[u1,q,h(b)-d],[u0,q,h(b)-d]],[0,0,-1],dull,13)
  for(let [u,k] of [[u0,-1],[u1,1]])sheet('shell',[[u,p,h(a)-d],[u,q,h(b)-d],[u,q,h(b)],[u,p,h(a)]],[k,0,0],dull,13)}
 for(let [v,k] of [[v0,-1],[v1,1]])sheet('shell',[[u0,v,y-.05],[u1,v,y-.05],[u1,v,y],[u0,v,y]],[0,k,0],C3(col).multiplyScalar(.8).getHex(),13)}

// ---------------------------------------------------------------- the parts
// [outline, height, colour from far away, how to draw it, {open: people and cars can pass, walls: where cars can't}]
const PARTS=[]
const part=(p,h,c,draw,{open=true,walls:stops,name=''}={})=>PARTS.push({p,h,c,draw,open,name,stops:stops?.map(q=>q.map(r=>g.at(...r)))})

// ---- where the deck is. It can be driven on; the roofs of the platforms west of the rank can't be reached by car
const cut=(u0,u1,v0,v1,list)=>list.map(([a,b])=>[a,b,v0,v1])
const BAYS=[[-18,-5],[30,45],[80,97],[103,130],[135,152]]
const DECK=[
 [-39,-5,-90,76],[-49,-39,-90,-47.5],[-49,-39,-38,37],[-49,-39,44.5,62],
 [-5,40,-90,-62],[40,80,-90,-62],[80,130,-90,-62],[130,178,-90,-62],
 [80,90,-62,78.6],[90,140,-51,78.6],[140,147,-62,78.6],[90,140,-62,-58],
 [-18,40,78.6,105],[40,96,78.6,105],[96,152,78.6,105],...cut(0,0,105,112,BAYS),[-18,40,112,127],[40,96,112,127],[96,152,112,127],...cut(0,0,127,135,BAYS),
 [-18,40,135,163],[40,96,135,163],[96,152,135,163],[152,187,112,127],[152,187,135,163],[152,187,86,105],[187,206,86,163],
 [412,436,77,144.6]]
// the road that comes up from Oswald Pirow Street along the north side of the tracks: middle line and width
const WAY=[[206,157.2],[262,156.9],[320,156.6],[380,156],[405,153.4],[427.5,150.6]],WAYW=11
// concrete roofs over the platforms: between them the tracks lie open to the sky
const ROOFS=[[57.9,71],[41.2,50.7],[25,34.2],[8.7,17.7],[-8.2,1.2],[-25,-15.4],[-41.2,-31.8],[-57.2,-48.2]]
const EAST=[[88.4,102],[112.6,125.8],[133.2,139.5]]
const HOOD=[ // stairs from the concourse up to the market, under a small roof
 [-49,-39,37,44.5],[-49,-39,-47.5,-38]]
const OPENINGS=[[-40,-37,40.5,44.5],[-40,-37,-42.6,-38],[-44,-33,-92,-88],[131,137,-92,-88],[425,430,146,156]]
const MOUTHS=[[-43,-35.4],[131.6,136.4]] // where the two bridges over Strand Street leave the edge of the deck
const within=(u,v,list)=>list.some(([a,b,c,d])=>u>=a&&u<=b&&v>=c&&v<=d)
const onWay=(u,v)=>{for(let i=1;i<WAY.length;i++){let [a,b]=WAY[i-1],[c,d]=WAY[i];if(u>=a&&u<=c)return Math.abs(v-b-(d-b)*(u-a)/(c-a))<=WAYW/2}return false}
const decked=(u,v)=>within(u,v,DECK)||onWay(u,v)
// low walls where the deck ends: runs of [a, b] along its edges
function edgeRuns(list){
 let runs=[]
 for(let [a,b,nu,nv] of list){let l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/.5)),from=null,at=t=>[a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n]
  for(let i=0;i<=n;i++){let [u,v]=at(i+.5),U=u+nu*.3,V=v+nv*.3,shut=i<n&&!decked(U,V)&&!within(U,V,OPENINGS);if(shut&&from===null)from=i;if(!shut&&from!==null){if(i-from>1)runs.push([at(from),at(i),nu,nv]);from=null}}}
 return runs}
function parapet([a,b,nu,nv],y=TOP){
 let c=[(a[0]+b[0])/2-nu*.12,(a[1]+b[1])/2-nv*.12],l=Math.hypot(b[0]-a[0],b[1]-a[1]),[x,z]=g.at(...c),n=out(nu,nv)
 block(store('shell',x,z),x,z,y-.02,.95,l,.24,...n,C3(CONCRETE),8,.3);block(store('trim',x,z),x,z,y+.93,.09,l+.06,.34,...n,C3(PALE),13,.3)
 bar([a[0]-nu*.12,a[1]-nv*.12],[b[0]-nu*.12,b[1]-nv*.12],.14,y-1,y+1)}

// ---- the platforms, as the middle and the width of each at any u
const local=CITY.rails.platforms.map(p=>p.map(q=>g.back(...q))).filter(p=>p.some(([u,v])=>u>-20&&u<440&&v>-80&&v<160))
function middles(u){
 return local.flatMap(p=>{let hit=[];p.forEach(([a,b],i)=>{let [c,d]=p[(i+1)%p.length];if((a>u)!==(c>u))hit.push(b+(d-b)*(u-a)/(c-a))});if(hit.length<2)return []
  let lo=Math.min(...hit),hi=Math.max(...hit);return hi-lo>2.4?[[(lo+hi)/2,hi-lo]]:[]})}
const FLOOR=1.35 // of the platforms, above the rails' bed
const LAMPS=[] // tubes under the roofs, [x, y, z], drawn by city/trains.js
// tapered blue columns down the middle of every platform under a roof, with a beam over them and benches between
function columns(u0,u1,v0,v1,under=LOW,step=9){
 for(let u=Math.ceil(u0/step)*step;u<u1;u+=step)for(let [v,w] of middles(u)){if(v<v0||v>=v1)continue
  taper(u,v,FLOOR-.1,under-.5,[.34,.2],[.62,.34],BLUE);stop(u,v,.4)
  slab(g,u-.42,u+.42,v-.28,v+.28,FLOOR-.05,.22,0x4a4f52,13)
  if(u+step<u1&&w>3.4&&Math.round(u/step)%2){slab(g,u+1,u+step-1,v-.28,v+.28,FLOOR+.42,.08,BLUE,13);for(let k of [1.4,step/2,step-1.4])slab(g,u+k-.05,u+k+.05,v-.22,v+.22,FLOOR,.42,0x4a4f52,13)}}}
for(let u=-4;u<372;u+=9)for(let [v] of middles(u+4.5))if(u<147||v>80)LAMPS.push([...g.at(u+4.5,v),LOW-.02])
// the underside of a platform roof: a beam along its middle and ribs that rise from it to both edges
function belly(u0,u1,v0,v1,y=LOW,step=4.5){
 let m=(v0+v1)/2;slab(g,u0,u1,m-.45,m+.45,y-.62,.64,CONCRETE,8)
 for(let u=u0+step/2;u<u1;u+=step)for(let e of [v0+.15,v1-.15]){let w=.14;for(let k of [-1,1])sheet('trim',[[u+k*w,m,y-.55],[u+k*w,e,y-.12],[u+k*w,e,y],[u+k*w,m,y]],[k,0,0],CONCRETE,13);sheet('trim',[[u-w,m,y-.55],[u+w,m,y-.55],[u+w,e,y-.12],[u-w,e,y-.12]],[0,0,-1],0x9b968b,13)}}
const plate=(u0,u1,v0,v1,col=SLAB)=>{let q=y=>[[u0,v0,y],[u1,v0,y],[u1,v1,y],[u0,v1,y]];sheet('shell',q(TOP),[0,0,1],col,col===SLAB?13:10);sheet('shell',q(LOW),[0,0,-1],0xa7a298,8);walls(R(u0,u1,v0,v1),LOW,TOP,plain(CONCRETE))}

for(let q of DECK){let [a,b,c,d]=q,runs=edgeRuns([[[a,c],[b,c],0,-1],[[a,d],[b,d],0,1],[[a,c],[a,d],-1,0],[[b,c],[b,d],1,0]])
 part(R(...q),TOP,SLAB,()=>{plate(...q);if(d-c>14&&b-a>8)for(let v=c+3;v<d;v+=8)if(!nearTrack((a+b)/2,v))slab(g,a+.1,b-.1,v-.25,v+.25,LOW-.45,.46,0x9b968b,8);columns(a,b,c,d);for(let r of runs)parapet(r)})}
const lines=CITY.rails.tracks.map(([,p])=>p.map(q=>g.back(...q)))
const nearTrack=(u,v)=>lines.some(p=>p.some(([c,d],i)=>{if(!i)return false;let [a,b]=p[i-1];if((a>u)===(c>u))return false;return Math.abs(b+(d-b)*(u-a)/(c-a)-v)<2.4}))
for(let i=1;i<WAY.length;i++){let [a,b]=WAY[i-1],[c,d]=WAY[i],w=WAYW/2,p=shape_([[a,b-w],[c,d-w],[c,d+w],[a,b+w]]),l=Math.hypot(c-a,d-b),n=[-(d-b)/l,(c-a)/l],hi=u=>u<380?TOP:TOP-(TOP-6.5)*(u-380)/47.5
 let runs=edgeRuns([[[a,b+w],[c,d+w],0,1],[[a,b-w],[c,d-w],0,-1]])
 part(p,Math.min(hi(a),hi(c)),SLAB,()=>{
  let q=[[a,b-w,hi(a)],[c,d-w,hi(c)],[c,d+w,hi(c)],[a,b+w,hi(a)]];sheet('shell',q,[0,0,1],0x5f5e5c,10);sheet('shell',q.map(([u,v,y])=>[u,v,y-.9]),[0,0,-1],0xa7a298,8)
  for(let [k,s] of [[-1,-w],[1,w]])sheet('shell',[[a,b+s,hi(a)-.9],[c,d+s,hi(c)-.9],[c,d+s,hi(c)],[a,b+s,hi(a)]],[0,k,0],CONCRETE,8)
  for(let [A,B,nu,nv] of runs)for(let k=0,m=Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/12);k<m;k++){let f=t=>[A[0]+(B[0]-A[0])*t/m,A[1]+(B[1]-A[1])*t/m],s=f(k),e=f(k+1);parapet([s,e,nu,nv],(hi(s[0])+hi(e[0]))/2)}
  for(let u=a+3;u<c-1;u+=6){let v=b+(d-b)*(u-a)/(c-a);sheet('trim',[[u,v-.06,hi(u)+.02],[u+2.5,v-.06,hi(u+2.5)+.02],[u+2.5,v+.06,hi(u+2.5)+.02],[u,v+.06,hi(u)+.02]],[0,0,1],0xdedbd0,13)}
  for(let u=Math.ceil(a/14)*14;u<c;u+=14){let v=b+(d-b)*(u-a)/(c-a);if(nearTrack(u,v+3))continue;taper(u,v+3,-.3,hi(u)-.8,[.4,.7],[.5,1.5],CONCRETE);stop(u,v+3,.8,-1,6)}
  columns(a,c,b-w,b+w)})}
for(let [c,d] of ROOFS)for(let [a,b] of [[-5,38],[38,80]])part(R(a,b,c,d),TOP,SLAB,()=>{plate(a,b,c,d,0x6d6a62);belly(a,b,c,d);columns(a,b,c,d,LOW)
 for(let k=0;k<3;k++){let v=c+(d-c)*(.22+.26*k),l=6+hash(a+k,c)*22,s=a+2+hash(c,a+k)*8;slab(g,s,Math.min(b-1,s+l),v-.28,v+.28,TOP,.07,0xc9c5b8,10)}})
for(let [c,d] of EAST)for(let a=206;a<370;a+=41)part(R(a,a+41,c,d),TOP,SLAB,()=>{plate(a,a+41,c,d,0x6d6a62);belly(a,a+41,c,d);columns(a,a+41,c,d)})
// the glazed walk between the platform roofs and the rank
part(R(80,83,-48,71),11,0x5f87b5,()=>{for(let v=-47;v<=71;v+=5.9)for(let u of [80.3,82.7]){slab(g,u-.07,u+.07,v-.07,v+.07,TOP,2.6,BLUE,13);stop(u,v,.1,TOP-1,TOP+2.6)}for(let v=-48;v<70;v+=39.6)slab(g,79.9,83.1,v,v+39.7,TOP+2.6,.16,0x86a3c4,21,'shell')})

// ---- white sheds over the middle of the platforms, and the lower one behind them
for(let [a,b,c,d,y,sky] of [[147,185,-66,80,11.4,165],[186.5,213,-86,82,11.4],[213,229,-68,43,9.6]])for(let v=c,n=Math.round((d-c)/38),w=(d-c)/n;v<d-1;v+=w)part(R(a,b,v,v+w),y,WHITE,()=>{
 let p=R(a,b,v,v+w);lid(p,y,WHITE,21);lid(p,y-.35,0xc4c2ba,21,'shell',true)
 for(let [q,k] of [[[[a,v],[a,v+w]],1],[[[b,v],[b,v+w]],1],[[[a,v],[b,v]],v===c],[[[a,v+w],[b,v+w]],v+w>d-1]])if(k){let low=q[0][1]===q[1][1]&&v===c&&a<186?TOP-1:q[0][0]===147&&q[1][0]===147?TOP:LOW-.4;screen(...q,low,y+.5,plain(0xe2e1dc,21))}
 for(let u=a+4;u<b;u+=(b-a-8)/2)slab(g,u-.2,u+.2,v,v+w,y-1,.66,0x9aa0a2,13);for(let s=v+3;s<v+w;s+=7.6)slab(g,a,b,s-.12,s+.12,y-.75,.4,0x9aa0a2,13)
 if(sky)for(let s=v+8;s<v+w-3;s+=16.6){slab(g,sky-2.2,sky+2.2,s-2.2,s+2.2,y,.45,0xd5d6d2,8,'shell');lid(R(sky-1.7,sky+1.7,s-1.7,s+1.7),y+.47,0x5f6e74,13)}
 columns(a,b,v,v+w,y-.6)})
part(R(198,206,86,146),12,WHITE,()=>{for(let v=86;v<146;v+=6)slab(g,197.5,206.4,v+.2,v+4.9,11.6,.3,WHITE,13,'shell');for(let v of [88,102,116,130,144])for(let u of [198.6,205.2]){slab(g,u-.12,u+.12,v-.12,v+.12,TOP,3.4,0x8f9698,13,'shell');stop(u,v,.15,TOP-1,TOP+3)}})
part(R(376,412,77,145),12.4,0xa9a69c,()=>{let p=R(376,412,77,145);lid(p,LOW,0xa7a298,8,'shell',true);walls(p,LOW,TOP,plain(CONCRETE));walls(p,TOP,12,plain(0xb9b5aa,21));for(let v=77;v<145;v+=17)pitched(376,412,v,v+17,12,2,0x9ba19f,21);for(let v=77;v<145;v+=17)for(let u of [376,412])sheet('shell',[[u,v,12],[u,v+17,12],[u,v+8.5,14]],[u>400?1:-1,0,0],0xb9b5aa,21,true);columns(376,412,77,145)},{})

// ---------------------------------------------------------------- the market and the rank on the deck
const CLOTH=[0xb5402f,0x2f5f9a,0x3f7f52,0xd9a13a,0x6a4a86,0xe7e2d6,0x2b2f38,0xc85a86]
function goods(a,b,v,k,y=TOP){ // a trestle table with things on it, and clothes on a rail behind it
 for(let u=a+1.3;u<b-1;u+=2.7){let q=hash(u,v+k);slab(g,u-1.1,u+1.1,v+k*.35-.42,v+k*.35+.42,y,.74,[0x6b5a48,0x2f5f9a,0xe7e2d6][Math.floor(q*3)],13)
  for(let i=0;i<4;i++)slab(g,u-1+i*.52,u-.58+i*.52,v+k*.35-.3,v+k*.35+.3,y+.74,.08+.22*hash(u+i,v),CLOTH[Math.floor(hash(v+i,u)*8)],13)
  if(q>.35){let w=v-k*.62;slab(g,u-1.14,u+1.06,w-.02,w+.02,y+2.05,.04,0x767b7d,13);for(let e of [-1.12,1.04])slab(g,u+e-.02,u+e+.02,w-.02,w+.02,y-.05,2.1,0x767b7d,13)}
  if(q>.35)for(let i=0;i<5;i++)slab(g,u-1.05+i*.43,u-.72+i*.43,v-k*.62-.04,v-k*.62+.04,y+1,1.05,CLOTH[Math.floor(hash(u,v+i)*8)],13)
  bar([u-1.1,v+k*.35],[u+1.1,v+k*.35],.42,y-.5,y+1)}}
function stalls(u0,u1,v0,v1,{tarp=0,y=TOP,col=WHITE}={}){
 part(R(u0,u1,v0,v1),y+3.2,col,()=>{
  let along=u1-u0>v1-v0,l=along?u1-u0:v1-v0,w=along?v1-v0:u1-u0;pitched(u0-.3,u1+.3,v0-.3,v1+.3,y+2.35,Math.min(1,w*.16),col,21)
  for(let t=0;t<=1.001;t+=1/Math.max(1,Math.round(l/5)))for(let s of [0,1]){let [u,v]=along?[u0+t*l,s?v1:v0]:[s?u1:u0,v0+t*l];slab(g,u-.05,u+.05,v-.05,v+.05,y,2.4,0x767b7d,13);stop(u,v,.06,y-.5,y+2)}
  if(along){goods(u0,u1,v0+1,-1,y);if(w>4)goods(u0,u1,v1-1,1,y)}else for(let v=v0+1.2;v<v1-.8;v+=3.4){goods(u0+.2,u1-.2,v+.8,1,y)}
  if(tarp)sheet('shell',along?[[u0,v1,y+2.35],[u1,v1,y+2.35],[u1,v1+tarp,y+1.9],[u0,v1+tarp,y+1.9]]:[[u1,v0,y+2.35],[u1,v1,y+2.35],[u1+tarp,v1,y+1.9],[u1+tarp,v0,y+1.9]],[0,0,1],0x2e62ab,13,true)})}
for(let q of [[-30,-23.5,45,67,3],[-37.5,-32.5,20,27.5],[-29,-21.5,17,32,3],[-37,-22,5,11.5],[-44,-23,-19,-12.5],[-37.5,-31,-36.5,-30],[-29,-22,-38,-23.5,2.4],[-46.5,-41,17,29.5],[-46.5,-41,-36.5,-24],[-33,-25.5,-64,-53],[-10,28,-68,-65]])stalls(...q.slice(0,4),{tarp:q[4]})
for(let u=-19;u<128;u+=14.6)stalls(u,u+12.6,-76,-70.5,{tarp:hash(u)<.4?1.6:0})
for(let u=-28;u<124;u+=12.2)stalls(u,u+11.6,-88.6,-84.4)
part(R(-48.5,-38.5,-76,-49.5),12.6,WHITE,()=>{let p=R(-48.5,-38.5,-76,-49.5);walls(p,TOP,12,plain(0xe4e2da,8));lid(p,12,WHITE,21);rim(p,12,.4,0xe4e2da);for(let v=-73;v<-50;v+=5.4)slab(g,-38.6,-38.3,v,v+3.6,TOP,2.5,[0x44525a,0x6d7a80,0x8a3b2f][Math.floor(hash(v)*3)],6);slab(g,-38.4,-36.8,-75.5,-50,TOP+2.7,.12,0x2e62ab,13,'shell')},{open:false})
// long roofs along the head of the platforms
for(let [c,d] of [[14,41],[41,69.5],[-57,-38.5],[-38.5,-20.5]])part(R(-11.5,-8,c,d),TOP+3.1,WHITE,()=>{slab(g,-12,-7.6,c,d,TOP+2.7,.22,WHITE,13,'shell');for(let v=c+1;v<d;v+=6.4){slab(g,-9.85,-9.65,v-.1,v+.1,TOP,2.7,BLUE,13);stop(-9.75,v,.12,TOP-.5,TOP+2);if(v+3<d){slab(g,-9.95,-9.5,v+1,v+4.2,TOP+.42,.08,0x8a7355,13);for(let e of [1.4,3.8])slab(g,-9.9,-9.55,v+e-.05,v+e+.05,TOP,.42,0x4a4f50,13)}}})
for(let [a,b] of [[-6,31],[43,79]]){stalls(a,b,83.4,86.8);part(R(a,b,79.2,82.4),TOP+3,WHITE,()=>{slab(g,a,b,79,82.4,TOP+2.5,.2,WHITE,13,'shell');for(let u=a+1;u<b;u+=5){slab(g,u-.05,u+.05,79.6,79.7,TOP,2.5,0x767b7d,13);stop(u,79.6,.06,TOP-.5,TOP+2)}goods(a,b,81.4,1)})}
// the rank: blue barrel roofs on orange beams
const ROUTES=['HOUT BAY','SEA POINT','CAMPS BAY','GUGULETHU','KHAYELITSHA','NYANGA','MITCHELLS PLAIN','DELFT','PHILIPPI','LANGA','BELLVILLE','WYNBERG','ATLANTIS','DU NOON','KRAAIFONTEIN','ELSIES RIVER','HANOVER PARK']
let nth=0
for(let [a,b,list] of [[91,104,[48.5,55.5,62.5]],[91,133,[40.2,32.4]],[91,139,[24,16,8,0,-8.4,-17,-25.4,-33.8,-42.2,-50.6]]])for(let v of list){let name=ROUTES[nth++%17],w=v>48?6.4:v>30?7.2:7.6
 part(R(a,b,v,v+w),TOP+4.6,0x5f83ad,()=>{barrel(a,b,v+.15,v+w-.15,TOP+2.9,1.55,0x5b80ad)
  let n=Math.round((b-a)/6);for(let i=0;i<=n;i++){let u=a+.25+(b-a-.5)*i/n;for(let e of [v+.25,v+w-.25]){slab(g,u-.09,u+.09,e-.09,e+.09,TOP,2.9,0xd98a2b,13);stop(u,e,.1,TOP-.5,TOP+2.6)}slab(g,u-.07,u+.07,v+.2,v+w-.2,TOP+2.72,.18,0xd98a2b,13)}
  for(let e of [v+.25,v+w-.25])slab(g,a,b,e-.08,e+.08,TOP+2.75,.2,0xd98a2b,13,'shell')
  for(let i=0;i<n;i+=2){let u=a+3+(b-a-.5)*i/n;slab(g,u-1.8,u+1.8,v+w/2-.2,v+w/2+.2,TOP+.42,.08,0x8a7355,13);for(let k of [-1.5,1.5])slab(g,u+k-.05,u+k+.05,v+w/2-.15,v+w/2+.15,TOP,.42,0x55595c,13)}
  sign(g,a-.05,v+w/2,TOP+3.15,3.4,.62,[-1,0],name,'#f7f3e4','#1f4f8f')})}
for(let [a,b] of [[13,23],[50,62]])part(R(a,b,138,147),TOP+3.6,0xb9b5aa,()=>{let p=R(a,b,138,147);walls(p,TOP,TOP+3.3,windows(0xd9d4c6,{w:3,share:.5,fh:3.3}));lid(p,TOP+3.3,0xb4b1a8);rim(p,TOP+3.3,.35,0xc9c5b8);slab(g,a-1.4,b+1.4,136.6,138,TOP+2.6,.15,0x2e62ab,13,'shell')},{open:true})

// minibuses in their rows, [first place, step, how many, heading: 0 along u, 1 across it, share]
const VANS=[]
const row=(u,v,du,dv,n,turn,share)=>{for(let i=0;i<n;i++){let a=u+i*du,b=v+i*dv;if(hash(a*3.1,b)<share&&decked(a,b)&&!within(a,b,[[12,24,137,148],[49,63,137,148]]))VANS.push([a,b,turn])}}
for(let i=0;i<10;i++)row(99,76+i*3.2,7.3,0,4,0,i%2?.8:.9)
row(110,52,2.9,0,9,1,.7);row(113,66,6.8,0,4,0,.7);row(-3,123.5,3.1,0,11,1,.6);row(48,123.5,3.1,0,10,1,.8);row(42,115.5,3.1,0,14,1,.75);row(47,100.5,3.2,0,11,1,.6);row(50,91.5,3,0,10,1,.7);row(-2,101,3.2,0,9,1,.4)
row(85.5,-50,0,6.4,20,1,.6);row(143.5,-46,0,6.4,24,1,.45);row(-10,84,0,6.6,9,1,.5);row(-16,84,0,6.6,9,1,.6);row(108,114,0,6,3,1,.8);row(112,120,2.9,0,5,1,.7);row(127,118,0,0,1,0,1);row(156,138.5,7.4,0,4,0,.5);row(88,137,0,6.2,3,1,.7)

// ---------------------------------------------------------------- the concourse under the market, level with the street and rising to the platforms
part(R(-49,-5,-76,152),6,0x9a968c,()=>{
 sheet('shell',[[-49,-74,.05],[-26,-74,.05],[-26,76,.05],[-49,76,.05]],[0,0,1],0xa9a294,13);sheet('shell',[[-26,-74,.05],[-26,76,.05],[-10.2,76,FLOOR+.01],[-10.2,-74,FLOOR+.01]],[0,0,1],0xa39c8e,13)
 sheet('shell',[[-18,79,.05],[-18,152,.05],[-10.2,152,FLOOR+.01],[-10.2,79,FLOOR+.01]],[0,0,1],0xa39c8e,13)
 for(let [c,d] of [[-74,76],[79,152]]){lid(R(-10.2,-6.8,c,d),FLOOR+.01,0xa39c8e,13);sheet('shell',[[-6.8,c,-.3],[-6.8,d,-.3],[-6.8,d,FLOOR],[-6.8,c,FLOOR]],[1,0,0],0x8d8a83,8);sheet('shell',[[-26,c,0],[-10.2,c,FLOOR],[-6.8,c,FLOOR],[-6.8,c,0]],[0,-1,0],0x8d8a83,8);sheet('shell',[[-26,d,0],[-10.2,d,FLOOR],[-6.8,d,FLOOR],[-6.8,d,0]],[0,1,0],0x8d8a83,8)}
 // ticket gates across the way to the platforms
 for(let v=-70;v<72;v+=1.5)if(v<-3||v>3){let y=FLOOR*(-15+26)/15.8;slab(g,-16,-14.2,v-.13,v+.13,y-.25,1.2,0xb9bec0,13);slab(g,-15.4,-14.8,v-.15,v+.15,y+.95,.06,BLUE,13)}
 bar([-15,-70],[-15,72],.3,-1,3)
 for(let v=-66;v<74;v+=11){taper(-28,v,0,LOW,[.3,.3],[.42,.6],CONCRETE);stop(-28,v,.4,-1,7);slab(g,-12.95,-12.85,v+2.5,v+8.5,4.9,1,0x1c4f9c,13);for(let s of [3,8])slab(g,-12.93,-12.87,v+s-.04,v+s+.04,5.9,1.3,0x55595c,13);sign(g,-12.8,v+5.5,5.4,6,1,[1,0],['Way out','Station Deck'],'#ffffff','#1c4f9c');sign(g,-13,v+5.5,5.4,6,1,[-1,0],['Platform '+(1+Math.round((v+66)/5.5)).toString()+' - '+(2+Math.round((v+66)/5.5)),'Trains'],'#ffffff','#1c4f9c')}
 // small shops between the columns
 for(let [v,c] of [[-60,0xb5402f],[-20,0x2f5f9a],[20,0xd9a13a],[56,0x3f7f52]]){let p=R(-35,-30,v,v+8);walls(p,.05,3.2,SHOP(0xd9d4c6,3.2));lid(p,3.2,0xb9b5aa);slab(g,-35.3,-29.7,v-.3,v+8.3,2.7,.6,c,13);bar([-32.5,v+2],[-32.5,v+6],2.4,-1,3)}})
for(let [a,b,c,d] of HOOD)part(R(a,b,c,d),TOP+3.4,0x8f9394,()=>{ // two flights with a landing between them
 let n=24,rise=TOP/2/n,run=7/n,w=(d-c-.5)/2,step=(u,v0,v1,y)=>slab(g,u,u+run+.02,v0,v1,y-.36,.36,0xa7a298,13,'shell')
 for(let i=0;i<n;i++){step(-40-(i+1)*run,c+.15,c+.15+w,(i+1)*rise);step(-47+i*run,d-.15-w,d-.15,TOP/2+(i+1)*rise)}
 slab(g,-49,-47,c,d,TOP/2-.3,.3,0xa7a298,13,'shell');slab(g,-40.02,-38.9,(c+d)/2,d,TOP-.36,.36,0xa7a298,13,'shell');screen([-49,c],[-49,d],0,TOP+2.6,plain(0xc9c5b8));screen([-49,c],[-40,c],LOW-3,TOP+1.05,plain(0xc9c5b8));screen([-49,d],[-40,d],LOW-3,TOP+1.05,plain(0xc9c5b8));screen([-47,(c+d)/2],[-39.6,(c+d)/2],2.2,TOP+1.05,plain(0xc9c5b8))
 for(let [u,v] of [[-39.2,c+.1],[-39.2,d-.1]])slab(g,u-.12,u+.12,v-.12,v+.12,TOP,2.6,0x5c6467,13,'shell');slab(g,-49.4,-38.6,c-.3,d+.3,TOP+2.6,.3,0x8f9394,21,'shell')
 for(let q of [[[-49,c],[-39,c]],[[-49,d],[-39,d]]])bar(...q,.12,TOP-1,TOP+1.2);slab(g,-39.15,-38.95,c,(c+d)/2,TOP,1.05,0xc9c5b8,8,'shell');bollards([-38.6,c],[-38.6,d])})

// ---------------------------------------------------------------- the main hall
const HU=-78,HV=-49,HC=-75,HD=54 // its walls
part(R(HU,HV,HC,HD),12.4,0xb9b8b0,()=>{
 let roofAt=u=>13.2-(u-HU)/(HV-HU)*2.7,bay=5.16,n=25,dark=glass(0x2b363c,0x7d6a5b,{w:1.72,m:.05,l:.06,fh:4.6}),upper=glass(0x2c383e,0x837a70,{w:1.29,m:.05,l:.05,fh:2.5})
 sheet('shell',[[HU,HC,.06],[HV,HC,.06],[HV,HD,.06],[HU,HD,.06]],[0,0,1],0xb3ac9d,13);for(let i=1;i<n;i++)slab(g,HU,HV,HC+i*bay-.12,HC+i*bay+.12,.03,.045,0x7d7468,13)
 // the front: glass below, white marble and windows by turns above it, the ends of the roof beams on top
 for(let i=0;i<n;i++){let a=HC+i*bay,b=a+bay
  if(i%4!==2)screen([HU,a],[HU,b],0,4.6,dark);else{screen([HU,a],[HU,a+1.3],0,4.6,dark);screen([HU,b-1.3],[HU,b],0,4.6,dark);screen([HU,a+1.3],[HU,b-1.3],2.5,4.6,dark)}
  slab(g,HU-.3,HU+.05,a-.17,a+.17,0,4.7,BROWN,13,'shell')
  slab(g,HU-.28,HU+.2,a+.12,a+2.72,4.9,7.1,MARBLE,8,'shell');for(let k=1;k<5;k++)slab(g,HU-.3,HU-.27,a+.12,a+2.72,4.9+k*1.42,.02,0xb9b6ad,13);screen([HU,a+2.7],[HU,b+.14],4.9,12,upper)
  slab(g,HU-1.5,HU+.3,a-.2,a+.2,11.9,.75,0xe6e4dc,8,'shell')}
 slab(g,HU-.35,HU+.25,HC,HD,4.55,.4,BROWN,13,'shell');slab(g,HU-.7,HU+.3,HC,HD,12.5,.75,BROWN,13,'shell')
 slab(g,HU-.34,HU-.28,-8.6,-7.4,8.2,1.2,0xa88a4a,13);slab(g,HU-.38,HU-.33,-8.3,-7.7,8.5,.6,0x2f4f7a,13)
 // sides and back; the hall is open to the concourse
 for(let v of [HC,HD]){let s=v===HC?-1:1;screen([HU,v],[HV,v],0,10.4,plain(0xd2cec2));sheet('shell',[[HU,v,10.4],[HV,v,10.4],[HU,v,13.1]],[0,s,0],0xd2cec2,8,true)}
 screen([HV,HC],[HV,HD],LOW-2.4,10.5,plain(0xc9c5b9));for(let v=HC;v<=HD+.1;v+=12.9)slab(g,HV-.45,HV+.3,v-.45,v+.45,0,LOW,0xd9d5ca,8,'shell')
 // roof, brown boards under it, and the white beams that wave across the hall
 let st=store('shell',...g.at(-63,-10));for(let k=0;k<4;k++){let a=HC-.4+k*32.5,b=a+32.5,q=y=>[[HU-.9,a,roofAt(HU-.9)+y],[HU-.9,b,roofAt(HU-.9)+y],[HV+.8,b,roofAt(HV+.8)+y],[HV+.8,a,roofAt(HV+.8)+y]];sheet('shell',q(.3),[0,0,1],0xa7a69f,21);sheet('shell',q(-.05),[0,0,-1],0x74492f,13)}
 for(let [u,k] of [[HU-.9,-1],[HV+.8,1]])sheet('shell',[[u,HC-.4,roofAt(u)-.05],[u,HD+.4,roofAt(u)-.05],[u,HD+.4,roofAt(u)+.3],[u,HC-.4,roofAt(u)+.3]],[k,0,0],0xb9b8b0,13)
 for(let v of [HC-.4,HD+.4])sheet('shell',[[HU-.9,v,roofAt(HU-.9)-.05],[HV+.8,v,roofAt(HV+.8)-.05],[HV+.8,v,roofAt(HV+.8)+.3],[HU-.9,v,roofAt(HU-.9)+.3]],[0,v>0?1:-1,0],0xb9b8b0,13)
 for(let i=0;i<=n;i+=1){let v=HC+i*bay;if(i===0||i===n)continue;for(let k=0;k<8;k++){let a=HU+.3+k*3.6,b=a+3.6,h=u=>roofAt(u)-.9-.55*Math.sin((u-HU)/28.8*Math.PI*3),w=.16;for(let e of [-1,1])sheet('trim',[[a,v+e*w,h(a)],[b,v+e*w,h(b)],[b,v+e*w,roofAt(b)-.06],[a,v+e*w,roofAt(a)-.06]],[0,e,0],0xf1efe8,13);sheet('trim',[[a,v-w,h(a)],[b,v-w,h(b)],[b,v+w,h(b)],[a,v+w,h(a)]],[0,0,-1],0xe2dfd6,13)}}
 for(let i=2;i<n;i+=3)for(let u of [-71,-63.5,-56])slab(g,u-.1,u+.1,HC+(i+.5)*bay-1.4,HC+(i+.5)*bay+1.4,roofAt(u)-.35,.12,0xfffbe8,13)
 for(let [u,v,s] of [[-300,300,.22],[-120,520,.18],[-520,90,.2]])slab(g,HU-.2+s*30,HU-.2+s*30+.7,-60+v*.01,40-u*.01,roofAt(HU+s*30)+.2,.35,0x8f9290,21) // ducts on the roof
 for(let v of [-52,12,34])slab(g,-69,-64,v,v+2.2,11.6,1.6,0xd9dad6,21,'shell')
 // kiosks, benches, the departures board and signs
 for(let [v,c,t] of [[-55,0xb5402f,'Tickets'],[-31,0x1f4f8f,'Information'],[18,0x3f7f52,'Coffee'],[38,0xd9a13a,'Bread']]){let p=R(-66,-60,v,v+7);walls(p,.06,2.9,SHOP(0xe4e0d4,2.9));lid(p,2.9,0xc9c5b8);slab(g,-66.4,-59.6,v-.4,v+7.4,2.5,.75,c,13,'shell');sign(g,-66.45,v+3.5,2.88,5,.6,[-1,0],t,'#ffffff');sign(g,-59.55,v+3.5,2.88,5,.6,[1,0],t,'#ffffff');bar([-63,v+2.5],[-63,v+4.5],3,-1,3)}
 for(let v=-20;v<14;v+=5.5)for(let u of [-70,-57]){slab(g,u-.28,u+.28,v,v+3.6,.48,.09,0x8a5a38,13);for(let k of [.5,3])slab(g,u-.22,u+.22,v+k,v+k+.1,.06,.42,0x3b3f42,13)}
 slab(g,-52.4,-52,-15,9,5.2,2.8,0x15181a,13,'shell');for(let v of [-14,8])slab(g,-52.25,-52.15,v-.05,v+.05,8,3,0x55595c,13)
 sign(g,-52.46,-3,6.6,22,2.6,[-1,0],['DEPARTURES                                   PLATFORM','07:35   Simon\u2019s Town                                    4','07:42   Bellville                                              9','07:50   Khayelitsha                                       14'],'#f3b63a','#101416')
 slab(g,-73.3,-73.1,-28,-14,4.6,.95,0x15181a,13,'shell');sign(g,-73.36,-21,5.08,13.6,.8,[-1,0],'Station Deck      Taxi Rank      Grand Parade','#ffffff','#1c4f9c');sign(g,-73.04,-21,5.08,13.6,.8,[1,0],'Adderley Street      Buses','#ffffff','#1c4f9c')
 stop(-73.2,-28,.05,8,9)
},{walls:[[[HU,HC],[HU,HD]],[[HV,HC],[HV,HD]],[[HU,HC],[HV,HC]],[[HU,HD],[HV,HD]]],name:'Cape Town Station'})
// the canopy along its front, white ribs on slim columns
part(R(-88,HU-.4,-46,54),5,WHITE,()=>{let a=-88,b=HU-.4;slab(g,a,b,-46,54,4.75,.22,WHITE,13,'shell');slab(g,a-.12,a+.05,-46,54,4.35,.8,WHITE,13,'shell');for(let v=-45.4;v<54;v+=2.58)slab(g,a,b,v-.08,v+.08,4.42,.34,0xe6e4dc,13);for(let v=-44;v<54;v+=7.74){slab(g,a+.35,a+.65,v-.15,v+.15,0,4.6,0xe6e4dc,13,'shell');stop(a+.5,v,.2)}
 slab(g,a-.1,a,-16.5,.5,4.8,1.5,0x5a4038,13);sign(g,a-.14,-8,5.55,17,1.5,[-1,0],'Cape Town Station','#ffffff','#5a4038')})
// a trellis beside it
part(R(-94.5,-90,-33,-1),3.4,PALE,()=>{for(let v=-32.5;v<0;v+=2.6)slab(g,-94.6,-89.9,v-.08,v+.08,3.1,.2,PALE,13);for(let u of [-94,-90.4]){slab(g,u-.09,u+.09,-33,-.6,2.92,.2,PALE,13);for(let v=-32.2;v<0;v+=5.2){slab(g,u-.12,u+.12,v-.12,v+.12,0,2.95,PALE,8);stop(u,v,.15)}}})
// the covered way from Adderley Street: a white roof with three raised strips
part(R(-172,-88,-46,-34.8),4.9,WHITE,()=>{slab(g,-172,-88,-46,-34.8,4.4,.42,WHITE,13,'shell');slab(g,-172.1,-157,-46.1,-34.7,4.2,1,WHITE,13,'shell');for(let v of [-43.2,-37.6])slab(g,-157,-88,v-.25,v+.25,4.82,.35,0xe2e1dc,13,'shell')
 for(let u=-169;u<-88;u+=8.1)for(let v of [-44.6,-36.2]){slab(g,u-.2,u+.2,v-.2,v+.2,-.1,4.5,PALE,8,'shell');stop(u,v,.28)}for(let u=-165;u<-90;u+=8.1)slab(g,u-.6,u+.6,-41,-40.4,4.32,.1,0xfffbe8,13)
 sign(g,-172.2,-40.4,4.72,9.4,.74,[-1,0],'CAPE TOWN STATION','#ffffff','#1c4f9c')})
// the arcade at the corner of Strand Street under a roof of white pyramids
const FOLD=(u0,u1,v0,v1)=>part(R(u0,u1,v0,v1),5.4,WHITE,()=>{
 let n=Math.round((u1-u0)/5.4),m=Math.round((v1-v0)/5.4),w=(u1-u0)/n,d=(v1-v0)/m
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){let a=u0+i*w,b=a+w,c=v0+j*d,e=c+d,M=[(a+b)/2,(c+e)/2,6.1];for(let q of [[[a,c],[b,c]],[[b,c],[b,e]],[[b,e],[a,e]],[[a,e],[a,c]]]){let p=[[...q[0],4.6],[...q[1],4.6],M];sheet('shell',p,[0,0,1],WHITE,13);sheet('shell',p.map(([u,v,y])=>[u,v,y-.12]),[0,0,-1],0xd9d7cf,13)}}
 walls(R(u0,u1,v0,v1),4.2,4.75,plain(0xe2e1dc,13));walls(R(u0+.2,u1-.2,v0+.2,v1-.2),4.2,4.62,plain(0xe2e1dc,13));for(let v of [v0+.1,v1-.1]){for(let u=u0+.4;u<=u1;u+=w){slab(g,u-.22,u+.22,v-.22,v+.22,0,4.4,PALE,8,'shell');stop(u,v,.3)}}
 let p=R(u0+3,u1-(u1>-60?1:3),v0+3.4,v1-(v1>-50?3:1));walls(p,0,4.2,SHOP(0xd4cfc2,4.2));lid(p,4.2,0xc9c5b8)
 let e=p.map(q=>g.back(...q)),[a,c]=e[0],[b,d_]=e[2];bar([a+1,(c+d_)/2],[b-1,(c+d_)/2],Math.min(3,(d_-c)/2),-1,4);for(let q of [[[a,c],[b,c]],[[b,c],[b,d_]],[[b,d_],[a,d_]],[[a,d_],[a,c]]])bar(...q,.1,-1,4)})
FOLD(-117,-79,-89.6,-46.4);FOLD(-79,-50.4,-89.6,-76)

// the two-storey offices on the north side of the forecourt
part(shape_([[-147,17],[-88,17],[-88,28],[-138,28],[-138,49.5],[-147,49.5]]),8.6,0xcfcabd,p=>{walls(p,-1,3.9,glass(0x2f3a3f,0xb9b5aa,{w:2.9,m:.14,l:.06,fh:3.9}));walls(p,3.9,8.2,windows(0xd6d2c6,{w:2.9,share:.72,sill:.9,head:3,fh:4.1}));lid(p,8.2,0x7f8484);rim(p,8.2,.5,0xdedace);ribs(p,0,8.2,2.9,.24,.34,0xe2dfd4);bands(p,3.8,3.9,9,.35,.4,0xe2dfd4,13);slab(g,-127,-117,18,26,8.2,2.3,0xdedbd2,21,'shell')},{open:false})
part(R(-164,-140,50.4,67.5),5,0xc9c6bb,()=>{slab(g,-164,-140,50.4,67.5,4.5,.45,0xc9c6bb,13,'shell');for(let u=-162;u<-140;u+=6.7)for(let v of [52,66]){slab(g,u-.2,u+.2,v-.2,v+.2,-.1,4.6,PALE,8,'shell');stop(u,v,.28)}})
// the blank block at the end of the hall: one square of windows in the middle, a band of glass under the roof
part(R(-85,-43,62,92),21,0xc6c2b5,p=>{let stone=plain(0xc9c5b8);walls(p,-1,4.4,glass(0x2b363b,0xa7a298,{w:3,m:.14,fh:4.4}));walls(p,4.4,17.6,stone);walls(p,17.6,20.2,glass(0x7f929a,0xd6d3c9,{w:1.5,m:.08,l:.06,fh:2.6}));walls(p,20.2,20.7,stone);lid(p,20.7,0x8f8c80);rim(p,20.7,.7,0xd6d3c9)
 for(let v of [61.94,92.06])screen([-74,v],[-54,v],6,15.6,windows(0xc3bfb2,{w:2.2,share:.55,sill:.6,head:1.7,fh:2.4}));slab(g,-73,-55,74,84,20.7,3.4,0xbdb9ad,8,'shell');for(let y=4.4;y<17;y+=3.3)bands(p,y,y+.01,9,.05,.03,0xaaa69a,13)},{open:false})
part(R(-88,-49,54,62),8.6,0xb9b5a9,p=>{walls(p,-1,8.2,glass(0x2b363b,0xa7a298,{w:3,m:.14,fh:4.1}));lid(p,8.2,0x8f8c80);rim(p,8.2,.5,0xc9c5b8)},{open:false})
// the parcels halls behind it, with rows of square skylights
part(R(-85,-42,92,152),14,0x8b7f70,p=>{walls(p,-1,4.6,plain(0xa39d90));walls(p,4.6,13.4,windows(0xc4bfb2,{type:3,w:5,share:.86,sill:1.3,head:3,fh:4.4}));lid(p,13.4,0x857b6d);rim(p,13.4,.6,0xc9c5b8);ribs(p,0,13.4,5,.4,.3,0xb3aea2);plant(p,13.4,.2,2.2)},{open:false})
part(R(-42,-18.4,78,152),12,0xd3d7d6,p=>{walls(p,-1,11.4,windows(0xc9c6bb,{type:3,w:4,share:.8,sill:1.2,head:2.8,fh:3.8}));lid(p,11.4,0xd3d7d6);rim(p,11.4,.5,0xdcdad2);for(let v=94;v<150;v+=12)for(let u of [-37.5,-30.5,-23.5]){slab(g,u-2,u+2,v-2,v+2,11.4,.5,0xb4bab8,8,'shell');lid(R(u-1.6,u+1.6,v-1.6,v+1.6),11.92,0x65757a,13)}slab(g,-41.6,-18.8,78.4,90,11.4,.2,0x77746a,10,'shell')},{open:false})
// the office tower: two concrete slabs with a grid of small windows on every side, and a low building at its foot
{const grille=glass(0x2e3a40,0xb9beb9,{w:1.5,m:.3,l:.12,solid:.42,fh:3.4}),H=56
 part(shape_([[-177,69],[-85,69],[-85,163],[-140,163],[-140,152],[-175,152]].map(q=>q)),8.4,0xcfccc2,p=>{walls(p,-1,4.6,glass(0x2b363b,0xc4c0b4,{w:3,m:.1,fh:4.6}));walls(p,4.6,8,plain(0xd4d0c5));lid(p,8,0xc9c7bf);rim(p,8,.7,0xdedbd2);for(let v=74;v<150;v+=4.6)slab(g,-178.4,-177,v-.15,v+.15,0,8.4,0xd9d6cb,8,'shell');slab(g,-178.5,-176.9,69,151.6,4.3,.4,0xd9d6cb,13,'shell')
  for(let v=80;v<148;v+=6)slab(g,-172,-160,v,v+.5,8,.7,0xb4b1a6,8,'shell')},{open:false})
 const slabTower=(u0,u1,v0,v1,h)=>part(R(u0,u1,v0,v1),h,0xaeb3af,p=>{walls(p,7,h,grille);lid(p,h,0x9fa39f);rim(p,h,1.4,0xe2e1dc);let v=v1-v0>u1-u0;for(let t=2.4;t<(v?u1-u0:v1-v0)-2;t+=2.6)v?slab(g,u0+t,u0+t+.7,v0+1,v1-1,h,1.2,0xc9cac5,8,'shell'):slab(g,u0+1,u1-1,v0+t,v0+t+.7,h,1.2,0xc9cac5,8,'shell');for(let e of edges(p))if(e.l>12)for(let k of [0,1]){let q=k?e.b:e.a,s=k?-.5:.5,x=q[0]+e.t[0]*s+e.n[0]*.2,z=q[1]+e.t[1]*s+e.n[1]*.2;block(store('shell',x,z),x,z,7,h-7,1,.4,...e.n,C3(0xdbd9d1),8,.3,false)}},{open:false})
 slabTower(-112,-97,73,113,H);slabTower(-112,-97,125,162.6,H);slabTower(-139.6,-112,151,162.6,H);slabTower(-131,-122,84,113,H-4)
 part(R(-131,-100,113,125),H+5,0xd6d3c9,p=>{walls(p,7,H+4,plain(0xd6d3c9));lid(p,H+4,0xb4b1a6);rim(p,H+4,.9,0xe2e1dc);for(let v of [112.96,125.04])screen([-104,v],[-101,v],8,H,glass(0x2e3a40,0xb9beb9,{w:1.5,m:.1,fh:3.4}))},{open:false})}

// ---------------------------------------------------------------- the front on Strand Street: shops under the edge of the deck
for(let a=-49;a<176;a+=25)part(R(a,Math.min(176,a+25),-89.4,-75),7,0x9a958a,()=>{
 let b=Math.min(176,a+25),p=R(a,b,-86.6,-76),k=Math.floor((a+49)/25);walls(p,-1,4.3,{...SHOP(0x8f8a80,4.3)},{skip:e=>Math.abs(e.n[0]*F[0]+e.n[1]*F[1])<.5});walls(p,4.3,LOW,plain(0x9b968b),{skip:e=>Math.abs(e.n[0]*F[0]+e.n[1]*F[1])<.5})
 for(let u of [a===-49?a:null,b===176?b:null])if(u!==null)screen([u,-86.6],[u,-76],-1,LOW,plain(0x9b968b))
 for(let u=a+.4;u<b;u+=6.15){slab(g,u-.45,u+.45,-89.2,-88.2,-.2,LOW+.2,0x8a8478,18,'shell');stop(u,-88.7,.6)}
 slab(g,a,b,-87.6,-86.6,3.9,.75,[0x2f5f9a,0xb5402f,0xe4e0d4,0x3f7f52,0x2b2f38][k%5],13,'shell')
 // upright fins over the shops, as a screen in front of the deck
 for(let u=a+.4;u<b;u+=1.23)slab(g,u-.05,u+.05,-90.35,-90.05,LOW-1,MOUTHS.some(([c,d])=>u>c-.1&&u<d+.1)?.9:2.3,0xc9c5b8,13);slab(g,a,b,-90.4,-90,LOW-1.1,.16,0xc9c5b8,13,'shell');{let from=a;for(let [c,d] of [...MOUTHS,[b,b]])if(c>=from&&c<=b){if(c-from>.05)slab(g,from,c,-90.4,-90,TOP+.95,.16,0xc9c5b8,13,'shell');from=d}}
 if(k===1)sign(g,(a+b)/2,-90.5,TOP+.1,18,1.6,[0,-1],'Cape Town Station','#f7f5ee','#4a4d4c');if(k===3||k===6)sign(g,(a+b)/2,-90.5,TOP+.1,5,1.6,[0,-1],'metro','#1b1b1b','#f2c21a')
 bar([a,-86.4],[b,-86.4],.2,-1,6)})

// ---------------------------------------------------------------- bridges over Strand Street
{const A=[-38.5,-90],B=[-88.3,-132.4],L=Math.hypot(B[0]-A[0],B[1]-A[1]),t=[(B[0]-A[0])/L,(B[1]-A[1])/L],n=[-t[1],t[0]],W=2.1,P=(s,o)=>[A[0]+t[0]*s+n[0]*o,A[1]+t[1]*s+n[1]*o],y=TOP
 part(shape_([P(-1.6,-W),P(L,-W),P(L,W),P(-1.6,W)]),12,0xe9e8e3,()=>{ // closed, with a white zigzag in front of the glass, into the Golden Acre
  let flat=(o0,o1,h,way,col,kind='shell',type=13)=>sheet(kind,[[...P(-1.6,o0),h],[...P(L,o0),h],[...P(L,o1),h],[...P(-1.6,o1),h]],[0,0,way],col,type)
  flat(-W,W,y+.02,1,0x8b877d);flat(-W,W,y-.6,-1,0xb3aea3);flat(-W-.3,W+.3,y+3.35,1,WHITE);flat(-W-.3,W+.3,y+3.05,-1,0xd9d7cf);bollards([-44.2,-89.6],[-32.8,-89.6])
  for(let k of [-1,1]){let o=k*W,f=(o,a,b,c,type=13)=>sheet('shell',[[...P(-1.6,o),a],[...P(L,o),a],[...P(L,o),b],[...P(-1.6,o),b]],[n[0]*k,n[1]*k,0],c,type,true);f(o,y-.6,y+.75,0xdcdad2);f(o,y+2.7,y+3.05,0xdcdad2);f(k*(W+.3),y+3.05,y+3.35,WHITE);screen(P(0,o),P(L,o),y+.75,y+2.7,glass(0x55646b,0x8d9698,{w:1.6,m:.04,fh:1.95}))
   let m=Math.round(L/2.6);for(let i=0;i<m;i++){let a=P(L*i/m,o+k*.08),b=P(L*(i+1)/m,o+k*.08),[p,q]=i%2?[y+.7,y+2.75]:[y+2.75,y+.7],[x,z]=g.at(...a),[X,Z]=g.at(...b);beam(0xf1f0ec,x,p,z,X,q,Z,.16)}
   bar(P(-1.6,o),P(L,o),.1,y-.5,y+3)}
  for(let s of [18,41]){let [u,v]=P(s,0);if(roadAt(...g.at(u,v))[0]>.9){taper(u,v,-.3,y-.6,[.4,.4],[.5,1],CONCRETE);stop(u,v,.5,-1,7)}}})}
part(R(131.6,136.4,-134.5,-90),TOP+1.1,CONCRETE,()=>{ // open, with stairs down to the bus station
 let a=131.6,b=136.4;slab(g,a,b,-134.5,-90,TOP-.7,.7,CONCRETE,8,'shell');for(let u of [a+.1,b-.1]){let far=u>b-1?-131.4:-134.5;slab(g,u-.1,u+.1,far,-90,TOP,.95,CONCRETE,8,'shell');bar([u,far],[u,-90],.1,TOP-.6,TOP+1)}slab(g,a,b,-134.6,-134.4,TOP,.95,CONCRETE,8,'shell');bar([a,-134.5],[b,-134.5],.1,TOP-.6,TOP+1)
 bollards([a,-89.6],[b,-89.6]);let n=48;for(let i=0;i<n;i++)slab(g,b+i*.29,b+i*.29+.31,-134.4,-131.6,TOP-(i+1)*TOP/n-.35,.35,0xa7a298,13,'shell')
 for(let v of [-134.4,-131.6])sheet('shell',[[b,v,TOP-.7],[b+n*.29,v,-.2],[b+n*.29,v,1],[b,v,TOP+1]],[0,v<-133?-1:1,0],CONCRETE,8,true)
 bar([b+8,-133],[b+13.9,-133],1.2,-1,3);for(let v of [-133,-113.6]){let [x,z]=g.at(134,v);if(roadAt(x,z)[0]<.8)continue;taper(134,v,-.3,TOP-.7,[.5,.5],[1.6,.6],CONCRETE);stop(134,v,.6,-1,7)}})
CITY.station={walls,g,PARTS,VANS,LAMPS,DECK,WAY,WAYW,TOP,decked,part,stalls,sheet,screen,pitched,taper,stop,bar,goods}

// ---------------------------------------------------------------- driving on the deck: rows for the table of raised roads that are drawn here
{const own=(w,p,more=[1,1,0,0])=>CITY.land.decks.push([w,p.map(([u,v,y=TOP])=>{let [x,z]=g.at(u,v);return [x,z,y,y]}),more,'Station Deck',{own:true}])
 for(let [a,b,c,d] of DECK)b-a>d-c?own(d-c,[[a,(c+d)/2],[b,(c+d)/2]]):own(b-a,[[(a+b)/2,c],[(a+b)/2,d]])
 own(WAYW,WAY.map(([u,v])=>[u,v,u<=380?TOP:TOP-(TOP-6.5)*(u-380)/47.5]))
 let end=CITY.land.decks.find(d=>d[3]==='Old Marine Drive'&&Math.hypot(d[1][0][0]-4183,d[1][0][1]-881.9)<3);if(end)end[2][0]=0} // the barrier at its end goes: it leads on to the deck

// The measured heights lie on the deck and the trains there, up to 2 m above the tracks: put the ground back to the level
// of the streets round it, on the 14 m grid of the ground.
for(let x=3640;x<4180;x+=14)for(let z=430;z<1100;z+=14){let X=-1420+14*Math.round((x+1420)/14),Z=-2500+14*Math.round((z+2500)/14),[u,v]=g.back(X,Z);if(u>-125&&u<250&&v>-115&&v<175)CITY.heights.push([X,Z,0])}

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
const OUT=[[3719,621],[3762,687],[3655,660],[3662,662],[3652,653],[3648,649],[3652,648],[3666,764],[3614,767],[4092,805], // and round it, for city/parade.js
 [3707,882],[3683,912],[3656,833],[3624,868],[3601,867],[3604,881],[3622,871],[3637,872],[3624,893],[3626,896],[3618,914],[3618,910],[3586,901],[3568,920],[4107,780],[4033,696]]
const mid=p=>{let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);return [(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2]}
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||data.station)return;data.station=true
 let own=([x,z])=>Math.floor(x/500)===i&&Math.floor(z/500)===j,near=(x,z)=>{let [u,v]=g.back(x,z);return u>-180&&u<440&&v>-92&&v<164}
 data.B=data.B.filter(b=>{let [x,z]=K.middle(b[2]);return !OUT.some(([X,Z])=>Math.hypot(X-x,Z-z)<4)&&!(b.foreshore&&near(x,z))})
 for(let o of PARTS){if(!own(mid(o.p)))continue
  let n=[(o.h-.6)/3.2,Math.round(Math.abs(K.size(o.p))),o.p,o.name,999,'office'];n.paint=o.c;n.open=o.open;n.draw=()=>o.draw(o.p);if(o.stops)n.carWalls=o.stops;data.B.push(n)}
 for(let [u,v,turn] of VANS){let [x,z]=g.at(u,v).map(q=>Math.round(q*10)/10);if(own([x,z]))(data.cars??=[]).push([x,z,Math.atan2(...(turn?F:E))+(hash(u,v)<.5?Math.PI:0),true,TOP,'taxi'])}
 CITY.station.open?.(data,own,near)})
})()
