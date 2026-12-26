'use strict' // keeps the names of the functions below out of the game's own
// Disa Park in Vredehoek, 1969, the three round towers that people call the pepper pots or the toilet rolls: Silverstroom,
// Platteklip and Blinkwater. With them the two parking decks between them, their covered level, the drive with its two forks and
// its loop, the gatehouse, the pool, the courts, and the wall along Chelmsford Road.
// The outline was read off aerial pictures, the plot and the drive are those of the City's map and the open map, and the looks
// were read by eye off Street View and press photographs. The pictures were only looked at. Names are plain lettering.
// Published: 54.8 m high and 24.3 m across. Estimated: the height of a storey (3.15 m), the levels of the decks, the lobbies,
// what stands under the towers, and where the fence runs on the side of the mountain.
// Sixteen sides, a thin fin on every corner, and fifteen floors of flats that all look the same. The towers can't be entered.
// Both decks, the covered level below them and the drive can be driven. Built with city/place-kit.js.
{
const M=CITY.mason,{PI,cos,sin,min,max,abs,hypot,round,floor}=Math
const {frame,MAP,LAID,BARE,EVERGREEN,big,datePalm,rect,lay,path,near,lines_,build,bare,stroke,stick,sash,bench,clump,CARS,inside,middle,free,deliver}=CITY.placeKit()
const CREAM=0xe4dcc8,PLASTER=0xd6cbb2,BROWN=0x9c8464,FRAME=0xe9e8e2,MAROON=0x6d3a31,PARAPET=0xd9cba4,SOFFIT=0x8d877a,SLAB=0x9b988f,TAR=0x55575a,DARK=0x2a2d2f,GREEN=0x7f9560,LINE=0xdcd9c8,YELLOW=0xd9ae3c
// the levels, in metres above the sea: the covered parking, the deck above it with the lobbies, the lowest ceiling of the flats
const LOW=147.6,TOP=151.4,FLATS=154.1,STOREY=3.15,FLOORS=15,ROOF=FLATS+STOREY*FLOORS
const R=12.15,TURN=8.1*PI/180,FACET=PI/8
const deg1=-13.57,deg2=-36.59
const D1=frame(3737.8,2935.85,deg1),D2=frame(3842.7,2903.75,deg2),LONG=[81.4,80.95],HALF=8.8 // the decks: d along them from the west, o across to the south
const TOWERS=[{name:'Silverstroom',K:frame(3724.6,2944.1,deg1),side:1,deck:D1,L:LONG[0],roof:0xdcdcd8,way:[-10.6,-9.5]},{name:'Platteklip',K:frame(3833,2917,-25),side:0,roof:0xdcdcd8},{name:'Blinkwater',K:frame(3922.6,2850.3,deg2),side:-1,deck:D2,L:LONG[1],roof:0x34373a,way:[10.8,-9.8]}]
const CUT=3.9 // of the two outer towers the part north of this line stands over the covered level, the lobby lies south of it
const S=frame(3558,2992.3,-29.2),E=frame(3680,2924,-29.2),Q=frame(3785,2865,-36.5) // Chelmsford Road from the west, d along its middle and o to the south

// ---------------------------------------------------------------- the land
// strips with a height of their own: [x, z, height], half as wide as w. The slope beside them comes up or goes down to meet them
const DRIVE=[[3570.7,3018.5,150.5],[3587.1,3008.9,151],[3614,2994.4,151.6],[3641.4,2979.6,151.7],[3664.5,2973.5,151.8],[3693.8,2971.7,151.9],[3715.2,2969.6,151.9],[3743.5,2962.9,151.8],[3784.2,2952.3,151.7],[3818.3,2943.4,151.7],[3847.1,2935,151.8],[3867.1,2922.7,151.9],[3893.1,2901.7,151.8],[3921,2880.6,151.6],[3948.8,2859.7,151.3],[3955.8,2854.5,150.8],[3961.7,2845.6,150.2],[3962.8,2837.8,149.6],[3960.6,2829.2,149],[3953.7,2822.4,148.5],[3943.2,2821.3,148],[3932.1,2826.2,147.7],[3926.3,2835.3,LOW],[3924.6,2839.6,LOW]]
const FORKS=[[[3693.8,2971.7,151.9],[3699,2963.6,151.7],[3712.6,2953,TOP]],[[3664.5,2973.5,151.8],[3666,2964.9,151],[3671.2,2955.2,150],[3681.9,2947.9,149],[3698.4,2939,148],[3711.6,2935.3,LOW],[3715,2938.6,LOW]]]
const upTo=(K,d,o,y,p)=>[[...K.at(d,o),y],p]
const RAMPS=[upTo(D1,44.4,HALF,TOP,[3783.6,2951.4,151.7]),upTo(D2,47.8,HALF,TOP,[3890,2902.4,151.8])]
const WALKS=[upTo(TOWERS[0].K,0,11,TOP,[...TOWERS[0].K.at(0,21.5),151.8]),upTo(TOWERS[1].K,0,11,TOP,[...TOWERS[1].K.at(0,18.4),151.7]),upTo(TOWERS[2].K,0,11,TOP,[...TOWERS[2].K.at(0,21),151.5])]
const VERGES=[[D1,-4,LONG[0]+1],[D2,-1,LONG[1]+4]].map(([K,a,b])=>[[...K.at(a,HALF+1.4),TOP-.05],[...K.at(b,HALF+1.4),TOP-.05]])
const STRIPS=[[DRIVE,3.1,9],...FORKS.map((l,i)=>[l,i?2.7:2.9,9]),...RAMPS.map(l=>[l,3.6,3]),...WALKS.map(l=>[l,3.4,5]),...VERGES.map(l=>[l,1.1,4])]
const FLATLAND=[[Q,36,112,18,38.4,136],[Q,-9,36,20.5,40,137.1]] // the courts and the garden with the pool
const SEGS=[];for(let [l,w,reach] of STRIPS)for(let i=1;i<l.length;i++)SEGS.push([l[i-1],l[i],w,reach])
const LANDBOX=[3560,3990,2795,3035]
const disc=(K,r,keep)=>{let p=Array.from({length:16},(_,i)=>{let a=TURN+i*FACET-K.deg*PI/180;return [r*cos(a),r*sin(a)]}),out=[];if(!keep)return p
 p.forEach((q,i)=>{let n=p[(i+1)%16],a=(q[1]-CUT)*keep,b=(n[1]-CUT)*keep;if(a>=0)out.push(q);if(a*b<0){let t=a/(a-b);out.push([q[0]+(n[0]-q[0])*t,CUT])}});return out} // keep: 1 for the part south of the line, -1 for the one north of it
// the levels dug out or filled up with upright sides: [frame, the outline, the part of it that lies at that height, the height]
const PADS=[]
for(let [i,K] of [D1,D2].entries())PADS.push([K,rect(0,LONG[i],-HALF,HALF),rect(i?.3:-.1,LONG[i]+(i?.1:-.3),-HALF+.3,HALF-.3),LOW])
for(let {K,side:s} of TOWERS){
 if(!s){PADS.push([K,disc(K,11.95),disc(K,11.65),TOP]);continue}
 let low=disc(K,12.05,-1).map(([d,o])=>[d,min(o,CUT)]),x=[8.5*s,15.3*s].sort((a,b)=>a-b)
 PADS.push([K,low,disc(K,11.75,-1).map(([d,o])=>[d,min(o,CUT-.3)]),LOW],[K,rect(...x,-9,CUT),rect(...x,-8.7,CUT-.3),LOW],[K,disc(K,11.95,1),disc(K,11.65,1).map(([d,o])=>[d,max(o,CUT+.3)]),TOP])}
for(let p of PADS){p.ring=p[2].map(q=>p[0].at(...q));let m=middle(p.ring);p.wide=p.ring.map(([x,z])=>{let l=hypot(x-m[0],z-m[1]);return [x+(x-m[0])/l*.03,z+(z-m[1])/l*.03]});p.m=m;p.r=max(...p.wide.map(q=>hypot(q[0]-m[0],q[1]-m[1])))}
const smooth=t=>t*t*(3-2*t)
function high(x,z){
 for(let p of PADS)if(hypot(x-p.m[0],z-p.m[1])<p.r&&inside(p.wide,x,z))return p[3]
 let g=townGnd(x,z),sum=0,all=0,most=0
 let add=(d,y,reach)=>{if(d>=reach)return;let t=1-max(0,d)/reach,w=t*t/(max(0,d)+.02);sum+=w*y;all+=w;most=max(most,smooth(t))}
 for(let [a,b,w,reach] of SEGS){let u=b[0]-a[0],v=b[1]-a[1],t=min(1,max(0,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v))),d=hypot(x-a[0]-u*t,z-a[1]-v*t)-w;add(d,a[2]+(b[2]-a[2])*t,reach)}
 for(let [K,d0,d1,o0,o1,y] of FLATLAND){let [d,o]=K.back(x,z);add(hypot(max(d0-d,0,d-d1),max(o0-o,0,o-o1)),y,5)}
 return all?g+(sum/all-g)*most:g}
// which cells of 4 m are changed at all, worked out when somebody first asks
const under_=(x,z)=>PADS.some(p=>hypot(x-p.m[0],z-p.m[1])<p.r+3&&[[0,0],[2,2],[2,-2],[-2,2],[-2,-2]].some(q=>inside(p.wide,x+q[0],z+q[1])))||SEGS.some(([a,b,w])=>{let u=b[0]-a[0],v=b[1]-a[1],t=min(1,max(0,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)));return hypot(x-a[0]-u*t,z-a[1]-v*t)<w+3})
const CELL=4;let cells=null;const cellOf=(x,z)=>floor(x/CELL)*4096+floor(z/CELL)
function mask(){cells=new Set;for(let x=LANDBOX[0];x<LANDBOX[1];x+=CELL)for(let z=LANDBOX[2]+1;z<LANDBOX[3];z+=CELL)if(under_(x+2,z+2)||[[0,0],[CELL,0],[CELL,CELL],[0,CELL],[2,2]].some(([a,b])=>abs(high(x+a,z+b)-townGnd(x+a,z+b))>.03))cells.add(cellOf(x+2,z+2));return cells}
const land=(x,z)=>x>LANDBOX[0]&&x<LANDBOX[1]&&z>LANDBOX[2]&&z<LANDBOX[3]&&(cells||mask()).has(cellOf(x,z))?high(x,z):NaN
high.uneven=true;(CITY.shelves??=[]).push([...LANDBOX,land,high])
{let was=CITY.terraces;CITY.terraces=(x,z)=>{let y=was?.(x,z);if(y)return y;let h=land(x,z);return h===h?h-townGnd(x,z):0}}
// the ground itself in small pieces, so that it follows those heights, and the tar on it
const fine=(surface,l,w,step=4)=>{for(let i=1;i<l.length;i++){let a=l[i-1],b=l[i],u=b[0]-a[0],v=b[1]-a[1],L=hypot(u,v),n=Math.ceil(L/step),side=(p,q,r)=>{let c=[0,0];for(let [e,f] of [[p,q],[q,r]])if(e&&f){let k=hypot(f[0]-e[0],f[1]-e[1]);c[0]-=(f[1]-e[1])/k;c[1]+=(f[0]-e[0])/k}let k=hypot(...c),m=[-v/L,u/L];c=c.map(t=>t/k);let g=max(.6,c[0]*m[0]+c[1]*m[1]);return c.map(t=>t/g*w)}
 let A=side(l[i-2],a,b),B=side(a,b,l[i+1]),P=(t,s)=>[a[0]+u*t+s*(A[0]+(B[0]-A[0])*t),a[1]+v*t+s*(A[1]+(B[1]-A[1])*t)]
 for(let k=0;k<n;k++)for(let s of [-1,0])lay(MAP,surface,[P(k/n,s),P((k+1)/n,s),P((k+1)/n,s+1),P(k/n,s+1)])}}
const tiles=p=>{let d=p.map(q=>q[0]),lo=min(...d),n=Math.ceil((max(...d)-lo)/6),out=[];for(let i=0;i<n;i++){let a=lo+(max(...d)-lo)*i/n,b=lo+(max(...d)-lo)*(i+1)/n,cut=(l,at,k)=>l.flatMap((q,j)=>{let r=l[(j+1)%l.length],e=(q[0]-at)*k,f=(r[0]-at)*k,o=e>=0?[q]:[];if(e*f<0)o.push([at,q[1]+(r[1]-q[1])*e/(e-f)]);return o});let c=cut(cut(p,a,1),b,-1);if(c.length>2)out.push(c)}return out} // in strips, 6 m long at most
let laid=false
function ground(){
 if(laid)return;laid=true;mask()
 for(let k of cells){let x=floor(k/4096)*CELL,z=k%4096*CELL;lay(MAP,8,[[x,z],[x+CELL,z],[x+CELL,z+CELL],[x,z+CELL]])}
 for(let l of VERGES)fine(27,l,1.1);fine(0,FORKS[0],2.9);fine(0,FORKS[1],2.7);fine(0,DRIVE,3.1);for(let l of RAMPS)fine(0,l,3.6,3);for(let l of WALKS)fine(14,l,3.4,3)
 for(let [K,out,,y] of PADS)lay(K,y===LOW?0:14,out)
 for(let [K,,inner,y] of PADS)for(let q of tiles(inner))lay(K,y===LOW?0:14,q)
 lay(Q,14,rect(36.6,110.8,18.6,38));lay(Q,9,rect(37.4,73.4,19.4,37.4),rect(74.2,110.2,19.4,37.4))
 // the garden with the pool: green paving, lawn, the pool with its slanted end and the paddling pool
 lay(Q,7,rect(-9,35.6,20.8,39.6));lay(Q,9,rect(-6.6,17.4,20.8,33.4),rect(16,24.6,20.8,39),rect(12,36,36,39.4))
 lay(Q,18,[[-5.2,22],[15.6,22],[15.6,32.2],[13.4,32.2],[-5.2,29]]);lay(Q,14,rect(12.4,22,35.2,37.2),rect(17.4,22.4,29.6,36));lay(Q,18,rect(13.4,19,35.7,36.8),rect(18,21.8,30.2,36.4))}

// ---------------------------------------------------------------- pieces
const at=(K,[d,o],y)=>{let [x,z]=K.at(d,o);return [x,y,z]}
const hold=(K,p,q,lo,hi,r=.16)=>furniture.push([...K.at(...p),...K.at(...q),r,false,false,lo,hi])
const slab=(K,kind,p,q,y0,y1,t,colour,type=8)=>{ // an upright piece t thick from p to q
 let l=hypot(q[0]-p[0],q[1]-p[1]),[x,z]=K.at((p[0]+q[0])/2,(p[1]+q[1])/2);if(l<.05)return;block(store(kind,x,z),x,z,y0,y1-y0,l,t,...K.toWorld((q[1]-p[1])/l,(p[0]-q[0])/l),C3(colour),type,.3)}
const wall=(K,p,q,y0,y1,t,colour,type)=>{slab(K,'shell',p,q,y0,y1,t,colour,type);hold(K,p,q,y0,y1,max(.12,t/2))}
const pillar=(K,d,o,y0,y1,r,colour)=>{let [x,z]=K.at(d,o);M.level(0);M.turned('trim',x,z,[[r,y0],[r,y1]],10,colour);furniture.push([x,z,x,z,r,false,false,y0,y1])}
const outside=(K,p,q,k=1.1)=>{let l=hypot(q[0]-p[0],q[1]-p[1])||1,m=[(p[0]+q[0])/2,(p[1]+q[1])/2],n=[(q[1]-p[1])/l*k,(p[0]-q[0])/l*k];return min(...[p,m,q].map(c=>gnd(...K.at(c[0]+n[0],c[1]+n[1]))))} // of an edge that runs clockwise: the ground beside it
// the edge of a level at y: a wall down into the ground, and a parapet where one could fall off
function brink(K,p,q,y,colour=PARAPET,rail=1){let g=outside(K,p,q);if(y-g>.12)wall(K,p,q,g-1.2,y-.03,.3,0xb5ae9f,20);if(y-g>.5)wall(K,p,q,y-.4,y+rail,.24,colour)}

// ---------------------------------------------------------------- a tower
function tower(t){
 const {K,side:s}=t,[cx,cz]=K.at(0,0);M.level(0)
 const P=(r,a,y)=>[cx+r*cos(a),y,cz+r*sin(a)]
 for(let i=0;i<16;i++){
  let a=TURN+i*FACET,b=a+FACET,m=a+FACET/2,n=[cos(m),0,sin(m)],A=(r,k,y)=>{let p=P(r,a,y),q=P(r,b,y);return [p[0]+(q[0]-p[0])*k,y,p[2]+(q[2]-p[2])*k]}
  let piece=(kind,r,k0,k1,y0,y1,c,type,win)=>M.face(kind,[A(r,k0,y0),A(r,k1,y0),A(r,k1,y1),A(r,k0,y1)],n,c,type,win)
  piece('shell',R-.02,0,1,FLATS-.55,FLATS+.12,CREAM,8)
  for(let f=0;f<FLOORS;f++){let y=FLATS+f*STOREY
   piece('shell',R-.06,0,1,y+.12,y+1,BROWN,8);piece('trim',R,.03,.97,y+.98,y+1.07,FRAME,13)
   piece('shell',R-.14,0,1,y+3.02,y+STOREY+.12,PLASTER,8)
   for(let [k0,k1,nx,ny] of [[.03,.25,2,2],[.25,.75,1,1],[.75,.97,2,2]])M.glazed('shell',[A(R-.16,k0,y+1),A(R-.16,k1,y+1),A(R-.16,k1,y+3.04),A(R-.16,k0,y+3.04)],n,nx,ny,FRAME,nx>1?.05:.035)
   // here and there a curtain or an air conditioner under the window
   let h=hash(i*7+f,cx);if(h<.1){let [x,,z]=A(R+.16,.3+3*h,y);block(store('trim',x,z),x,z,y+.3,.55,.85,.34,n[0],n[2],C3(0xd9dad6),13,.3,false)}}
  // the parapet
  piece('shell',R-.03,0,1,ROOF+.05,ROOF+.75,CREAM,8);M.face('shell',[A(R-.3,0,ROOF-.1),A(R-.3,1,ROOF-.1),A(R-.3,1,ROOF+.75),A(R-.3,0,ROOF+.75)],n.map(v=>-v),CREAM,8);M.face('trim',[A(R,0,ROOF+.75),A(R,1,ROOF+.75),A(R-.32,1,ROOF+.75),A(R-.32,0,ROOF+.75)],[0,1,0],0xeae5d8,13)
  // a fin on the corner, from the ceiling under the flats to over the parapet
  {let [x,,z]=P(R+.1,a,0);block(store('shell',x,z),x,z,FLATS-.75,ROOF+1.6-FLATS,.26,.66,cos(a),sin(a),C3(CREAM),8,.3)}
  // the stilts: one under every corner
  let [x,z]=K.back(...[P(11.35,a,0)].map(p=>[p[0],p[2]])[0]),foot=s&&z<CUT?LOW:TOP;pillar(K,x,z,foot-.3,FLATS-.5,.34,CREAM)}
 let ring=r=>Array.from({length:16},(_,i)=>{let p=P(r,TURN+i*FACET,0);return [p[0],p[2]]}),r1=ring(R-.1)
 for(let i=1;i<15;i++)M.face('shell',[r1[0],r1[i],r1[i+1]].map(([x,z])=>[x,FLATS-.55,z]),[0,-1,0],SOFFIT)
 M.flat(ring(R-.28),ROOF,t.roof,10)
 // on the roof: the drum with the water tank, its northern half open, the room of the lifts, and an aerial
 M.turned('shell',cx,cz,[[4.38,ROOF-.1],[4.38,ROOF+3.4]],24,0xd9c9ab);M.turned('trim',cx,cz,[[4.46,ROOF+3.3],[4.46,ROOF+3.55],[4.1,ROOF+3.55]],24,CREAM)
 M.flat(ring(4.3).filter((_,i)=>i>=0),ROOF+1.5,0x5b5a55);{let half=Array.from({length:13},(_,i)=>{let a=i*PI/12;return [cx+4.3*cos(a),cz+4.3*sin(a)]});M.flat(half,ROOF+3.42,0xc9c6bd)}M.turned('trim',cx-.6,cz-2,[[1.4,ROOF+1.5],[1.4,ROOF+3.1],[.05,ROOF+3.4]],14,0x6f7a72)
 let N=frame(cx,cz,0),w=M.grid(cx,cz,1,0);M.box_('shell',w,0,7.4,ROOF-.05,4.2,2.7,3.2,0xa9aaa6);M.box_('trim',w,0,7.4,ROOF+2.6,4.6,.14,3.6,0xc5c6c2);M.box_('trim',w,0,4.42,ROOF+1.3,1,.8,.08,DARK,13);for(let [x,h] of [[-1.6,3.6],[-1.1,2.4],[1.5,3]])M.bar([cx+x,ROOF+2.6,cz+8.4],[cx+x,ROOF+2.6+h,cz+8.4],.05,0x9aa0a2)
 for(let i=0;i<5;i++){let a=2.2+i*1.15,[x,,z]=P(8.4,a,0);M.turned('trim',x,z,[[.18,ROOF],[.18,ROOF+.5],[.32,ROOF+.55],[.02,ROOF+.75]],8,0xb9bab5)}
 under(t);if(t.deck)deck(t.deck,t.L,s)}
// what is under it: the lobby at the height of the drive, and the way through below it
function under(t){
 const {K,side:s,name,way}=t,maroon=(p,q,y0,y1)=>wall(K,p,q,y0,y1,.24,MAROON,20)
 let [d0,d1,o0,o1]=s?[-5.4,5.4,CUT+.7,9]:[-6.4,6.4,-6,7.6],c=rect(d0,d1,o0,o1);c.forEach((p,i)=>i!==2&&maroon(p,c[(i+1)%4],TOP-.2,FLATS-.5))
 // the front: doors of glass between two pieces of wall, the name over them
 maroon([d1,o1],[2.6,o1],TOP-.2,FLATS-.5);maroon([-2.6,o1],[d0,o1],TOP-.2,FLATS-.5);let out=K.toWorld(0,1),face=[out[0],0,out[1]];M.level(0)
 M.glazed('trim',[at(K,[-2.6,o1],TOP+.02),at(K,[2.6,o1],TOP+.02),at(K,[2.6,o1],TOP+2.15),at(K,[-2.6,o1],TOP+2.15)],face,4,1,0x3a3f42,.05);hold(K,[-2.6,o1],[2.6,o1],TOP-.2,FLATS-.5);slab(K,'trim',[-2.7,o1],[2.7,o1],TOP+2.1,FLATS-.5,.2,CREAM)
 {let [x,z]=K.at(0,o1+.14);M.words(name.toUpperCase(),M.grid(x,z,...K.toWorld(1,0)),0,TOP+2.35,3.9,.34,'#4a2f27')}
 for(let d of [-4,4]){let g=M.grid(...K.at(d,o1+.13),...K.toWorld(1,0));M.box_('trim',g,0,-.02,TOP+.9,1.5,.75,.06,0xb9b2a0,13);for(let i=0;i<4;i++)M.box_('trim',g,-.54+i*.36,-.06,TOP+1,.3,.5,.03,0x8f8a7c,13)} // letter boxes
 // round the rim
 let ring=disc(K,12);for(let i=0;i<16;i++){let p=ring[i],q=ring[(i+1)%16],m=[(p[0]+q[0])/2,(p[1]+q[1])/2]
  let joint=TOWERS.length&&JOINTS.some(j=>{let [d,o]=K.back(...j);return hypot(m[0]-d,m[1]-o)<3.1})
  if(!s){joint?wall(K,p,q,outside(K,p,q)-1.2,TOP-.03,.3,0xb5ae9f,20):brink(K,p,q,TOP);continue}
  let clip=(up)=>{let f=v=>(v[1]-CUT)*up;if(f(p)<=0&&f(q)<=0)return null;let k=f(p)/(f(p)-f(q)),c=[p[0]+(q[0]-p[0])*k,CUT];return f(p)<0?[c,q]:f(q)<0?[p,c]:[p,q]}
  let a=clip(1),b=clip(-1);if(a&&!(m[0]*s>8))brink(K,...a,TOP);if(b&&!(m[0]*s>0&&m[1]>-9)&&hypot(m[0]-way[0],m[1]-way[1])>5)brink(K,...b,LOW)}
 if(!s)return
 // the wall between the two levels, and the way over to the deck
 wall(K,[-11.4,CUT],[11.4,CUT],LOW-.6,TOP-.02,.3,0xb5ae9f,20);wall(K,[11.4*s,CUT],[15*s,CUT],LOW-.6,TOP-.03,.3,0xb5ae9f,20)
 {let l=[[-11.4,CUT],[11.4,CUT]];wall(K,...l,TOP-.4,TOP+1,.2,PARAPET)}
 brink(K,...(s>0?[[8.4,-9],[15,-9]]:[[-15,-9],[-8.4,-9]]),LOW)
 floorAt(K,[10.6*s,2],[15.1*s,2],3.8,TOP);slab(K,'trim',[10.6*s,.2],[15*s,.2],TOP-.5,TOP+1,.2,PARAPET);hold(K,[10.6*s,.2],[15*s,.2],TOP-.5,TOP+1);wall(K,[10.6*s,.2],[10.6*s,CUT],TOP-.5,TOP+1,.2,PARAPET)
 for(let [d,o] of [[-5,-4],[4,-6],[0,0],[-6,1],[6,1]])lampAt(K,d,o,FLATS-.55)}
const lampAt=(K,d,o,y)=>{let [x,z]=K.at(d,o);block(store('trim',x,z),x,z,y-.12,.1,1.3,.22,...K.toWorld(0,1),C3(0xf3f1e2),13,.3,false)}
// a slab in the air from p to q, w wide, that carries whoever stands on it
const floors=new Set,floorAt=(K,p,q,w,y,deep=.5)=>{
 let l=hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],c=[[0,-1],[l,-1],[l,1],[0,1]].map(([a,b])=>[p[0]+u[0]*a-u[1]*b*w/2,p[1]+u[1]*a+u[0]*b*w/2]);M.level(0)
 M.face('shell',c.map(v=>at(K,v,y)),[0,1,0],SLAB,13);M.face('shell',c.map(v=>at(K,v,y-deep)),[0,-1,0],SOFFIT)
 let [x,z]=K.at(...p),[X,Z]=K.at(...q),key=x+' '+z;if(floors.has(key))return;floors.add(key);let dx=(X-x)/l,dz=(Z-z)/l,r=w/2+2
 deckCells.add(min(x,X)-r,min(z,Z)-r,max(x,X)+r,max(z,Z)+r,{x,z,u:X,v:Z,dx,dz,l,w,w0:w,w1:w,y0:y,y1:y,h0:9,h1:9,n:-1,name:'',fill:false,a:.05,b:.05,ax:dz,az:-dx,bx:dz,bz:-dx,deep})}
// where the bridges from the decks meet Platteklip
const JOINTS=[D1.at(LONG[0]+4.4,6.9),D2.at(-4.4,6.9)]

// ---------------------------------------------------------------- a parking deck: tar on top, the covered level under it, open to the north
const BAY=2.5
function deck(K,L,s){
 const DEEP=.8,W=HALF,far=s>0?L:0,home=s>0?0:L;M.level(0)
 let c=rect(0,L,-W,W);M.face('shell',c.map(v=>at(K,v,TOP)),[0,1,0],TAR,13);for(let i=0;i<8;i++)M.face('shell',rect(L*i/8,L*(i+1)/8,-W,W).map(v=>at(K,v,TOP-DEEP)),[0,-1,0],SOFFIT)
 {let [x,z]=K.at(0,0),[X,Z]=K.at(L,0),key='deck'+s;if(!floors.has(key)){floors.add(key);let dx=(X-x)/L,dz=(Z-z)/L,r=W+2;deckCells.add(min(x,X)-r,min(z,Z)-r,max(x,X)+r,max(z,Z)+r,{x,z,u:X,v:Z,dx,dz,l:L,w:2*W,w0:2*W,w1:2*W,y0:TOP,y1:TOP,h0:9,h1:9,n:-1,name:'',fill:false,a:.05,b:.05,ax:dz,az:-dx,bx:dz,bz:-dx,deep:DEEP})}}
 // north: a wall of pierced blocks up to the covered level, a parapet, the edge of the deck above, and its parapet
 const n=9;for(let i=0;i<n;i++){let p=[L*i/n,-W],q=[L*(i+1)/n,-W],g=outside(K,p,q);wall(K,p,q,g-1,LOW-.35,.3,0xa39b8b,20);if(LOW-g>1.6)for(let y=max(g+.5,LOW-3.4);y<LOW-.9;y+=.62)for(let k=1;k<12;k++){let d=p[0]+(q[0]-p[0])*k/12,[x,z]=K.at(d,-W-.16);block(store('trim',x,z),x,z,y,.34,.36,.06,...K.toWorld(0,-1),C3(0x3a3833),13,.3,false)}}
 slab(K,'shell',[0,-W],[L,-W],LOW-.4,LOW+.95,.24,PARAPET);hold(K,[0,-W],[L,-W],LOW-.4,LOW+.95);slab(K,'shell',[0,-W],[L,-W],TOP-DEEP,TOP+1,.26,PARAPET);hold(K,[0,-W],[L,-W],TOP-.2,TOP+1)
 // south: the wall that holds the bank, the parapet with the gap for the ramp
 const gap=s>0?[40.8,48]:[44.2,51.4];wall(K,[0,W],[L,W],LOW-.6,TOP-.05,.3,0xb5ae9f);for(let [a,b] of [[0,gap[0]],[gap[1],L]])wall(K,[a,W],[b,W],TOP-.3,TOP+1,.24,PARAPET)
 // the ends: a gap in each for the bridge beside the tower
 for(let d of [far,home]){wall(K,[d,-W],[d,5],TOP-DEEP,TOP+1,.24,PARAPET);if(d===far)wall(K,[d,-W],[d,W],LOW-1.6,TOP-DEEP+.02,.3,0xb5ae9f);else wall(K,[d,-W],[d,-4.1],LOW-1.6,TOP-DEEP+.02,.3,0xb5ae9f)}
 {let k=s>0?1:-1;floorAt(K,[far,6.9],[far+5.2*k,6.9],3.8,TOP-.01);{let g=K.level(far+2.4*k,6.9);pillar(K,far+2.4*k,6.9,g-.4,TOP-.45,.4,0xbdb6a6)}for(let o of [5,8.8]){slab(K,'trim',[far,o],[far+4.6*k,o],TOP-.5,TOP+1,.2,PARAPET);hold(K,[far,o],[far+4.6*k,o],TOP-.5,TOP+1)}}
 // columns and lamps below, bays above and below, and the yellow circle where nobody parks
 for(let i=0;i<=11;i++){let d=.6+(L-1.2)*i/11;for(let o of [-W+.5,-2.9,2.9])if(!(i===(s>0?0:11)&&o>-W+1))pillar(K,d,o,LOW-.2,TOP-DEEP,.24,0xbdb6a6);if(i<11)for(let o of [0,-6])lampAt(K,d+L/22,o,TOP-DEEP)}
 const line=(p,q,y,col=LINE,w=.1)=>{let l=hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*w/2,(q[0]-p[0])/l*w/2];M.face('trim',[[p[0]+n[0],p[1]+n[1]],[q[0]+n[0],q[1]+n[1]],[q[0]-n[0],q[1]-n[1]],[p[0]-n[0],p[1]-n[1]]].map(v=>at(K,v,y+.02)),[0,1,0],col)}
 for(let k of [-1,1])for(let i=0;i<=30;i++){let d=3+i*BAY;if(d>L-2)break;if(k<0||d<gap[0]-.4||d>gap[1]+.4)line([d,k*(W-.2)],[d,k*(W-4.9)],TOP,YELLOW)
  if(k<0)line([d,-W+.9],[d,-W+5.3],LOW)}
 for(let d of [L*.2,L*.72])for(let i=0;i<14;i++){let a=i*PI/7,b=a+PI/7;line([d+1.1*cos(a),1.1*sin(a)],[d+1.1*cos(b),1.1*sin(b)],TOP,YELLOW,.12)}
 for(let d of [L*.25,L*.75]){let [x,z]=K.at(d,-W+.1);M.turned('trim',x,z,[[.07,TOP+.9],[.05,TOP+5.6]],8,0x8e9698);block(store('trim',x,z),...K.at(d,-W+.8),TOP+5.5,.12,.3,1.5,...K.toWorld(0,1),C3(0xc9cccc),13,.3,false)}}
// the cars on the decks and in the covered level
for(let [K,L,gap] of [[D1,LONG[0],[40.8,48]],[D2,LONG[1],[44.2,51.4]]])for(let [y,ks] of [[TOP,[-1,1]],[LOW,[-1]]])for(let k of ks)for(let i=0;i<30;i++){
 let d=3+(i+.5)*BAY;if(d>L-3.4||hash(d+y,k*K.deg)>(y===TOP?.62:.4)||k>0&&d>gap[0]-1.6&&d<gap[1]+1.6)continue
 let way=K.toWorld(0,k),r=Math.atan2(way[0],way[1])+(hash(i,y+k)<.25?PI:0),o=k*(y===TOP?W0(i):6);if(y===LOW&&[...Array(12)].some((_,j)=>abs(.6+(L-1.2)*j/11-d)<1.2))continue;CARS.push([...K.at(d,o),r,true,y])}
function W0(i){return 6.1+.3*hash(i,3)}

// ---------------------------------------------------------------- the rows for the table of buildings
const ROWS=TOWERS.map(t=>{let ring=disc(t.K,R).map(q=>t.K.at(...q).map(v=>round(v*100)/100)),b=[17,round(abs(area2(ring))),ring,t.name,999,'local'];b.paint=BROWN;b.tall=58;b.open=b.route=true;b.draw=()=>tower(t);return b})

// ---------------------------------------------------------------- by the drive: the gatehouse, the office and the store
const HUT={f:1,roof:'flat',rim:.25,col:GREEN,wall:0xd8cfb8,win:[2.6,.45,1,2.1]}
build(S,[{...HUT,r:[13,24.6,15,19.4],h:3},{...HUT,r:[12.6,17,19.4,24.2],h:3},{...HUT,r:[20.4,25,19.4,24.6],h:3,doors:[['d+',22,1,2.1,0x5a4334,7]]}])
build(S,[{...HUT,r:[39.4,47,15.2,26],h:3.1,win:[2.6,.45,1,2.1],doors:[['d-',23.4,1,2.1,0x5a4334,7]]}])
build(S,[{r:[51.6,65.4,16.2,25.6],h:3.1,f:1,roof:'gable',run:'d',pitch:.14,tile:12,col:0xdcdedd,wall:0xe3dfd2,win:[3.2,.4,1,2.1],doors:[['o+',54.5,2.6,2.3,0x8f9698,21],['o+',61,2.6,2.3,0x8f9698,21]]}])
lay(S,0,rect(25.4,39,17,26.6))
near(S,38,30,9,()=>{let y=S.level(38,30);for(let o of [26.4,33.6])stick(S,38.4,o,1.1,.22,0xd9d6cc);let P=(o,h)=>at(S,[38.4,o],y+h);for(let i=0;i<6;i++)M.bar(P(26.6+i*1.1,.98+i*.02),P(27.7+i*1.1,1+i*.02),.1,i%2?0xc23b30:0xf0eee6)
 stick(S,40.6,34.6,2.3,.09,0x6b7072);let g=M.grid(...S.at(40.6,34.7),...S.toWorld(0,-1));M.level(S.level(40.6,34.6));M.box_('trim',g,0,0,1.5,1.7,.95,.06,0x2f4a3a,13);M.words('DISA PARK',M.grid(...S.at(40.54,34.7),...S.toWorld(0,-1)),0,1.95,1.5,.34,'#f1ecdc');M.words('5 km/h',M.grid(...S.at(40.54,34.7),...S.toWorld(0,-1)),0,1.62,.9,.24,'#f1ecdc')})
// the house with the red roof on the slope above it
build(S,[{r:[62,74.4,55.5,71.5],h:3.3,f:1,roof:'gable',run:'o',pitch:.32,tile:12,col:0xb5553c,wall:0xe3dccb,win:[3,.45,.9,2.1],doors:[['o-',68,1,2.1,0x5a4334,7]]}])
// yellow lines along both sides of the drive
for(let [l,w] of [[DRIVE,2.8],[FORKS[1],2.45]])for(let i=1;i<l.length-1;i++){let [x,z]=l[i],[u,v]=l[i+1],L=hypot(u-x,v-z),n=Math.ceil(L/9),a=[-(v-z)/L*w,(u-x)/L*w];for(let k=0;k<n;k++)for(let s of [-1,1]){let P=t=>[x+(u-x)*t+a[0]*s,z+(v-z)*t+a[1]*s],p=P(k/n+.03),q=P((k+1)/n-.03),m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(![...FORKS,...RAMPS,...WALKS].some(f=>f!==l&&f.some((b,j)=>j&&j<3&&hypot((b[0]+f[j-1][0])/2-m[0],(b[1]+f[j-1][1])/2-m[1])<7)))near(MAP,...m,6,()=>stroke(MAP,p,q,.09,YELLOW))}}
// bougainvillea along the south side of the drive
for(let i=0;i<13;i++){let [d,o]=[64+i*1.7,37.4-.12*i];near(S,d,o,2,()=>{let [x,z]=S.at(d,o);clump(x,z,.7,2.3,1.5,[0xd23f7f,0xb02f6b,0xc24a9a][i%3])})}
// the red shed behind Blinkwater
build(Q,[{r:[119.8,125.8,51.4,54],h:2.2,f:1,roof:'flat',rim:0,col:0xa84a34,wall:0x9a4636,win:0,doors:[['o-',122.8,1.6,1.9,0x7d382b,21]]}])

// ---------------------------------------------------------------- the courts and the garden with the pool
const MESH={h:3.4,col:0x3f6a52,post:0x6f7a74,piers:4}
lines_(Q,[[39.4,38,'mesh',MESH],[36.8,38,'mesh',MESH],[36.8,18.8,'mesh',MESH],[110.8,18.8,'mesh',MESH],[110.8,38,'mesh',MESH],[73.8,38,'mesh',MESH],[40.6,38]],[[73.8,18.8,'mesh',MESH],[73.8,35.4,'gate',{h:2,type:22,col:0x3f6a52,post:0x6f7a74}],[73.8,36.8,'mesh',MESH],[73.8,38]])
const draw=l=>{for(let [a,b,c,d] of l)stroke(Q,[a,b],[c,d],.07,0xe6e6de)},arc=(d,o,r,a,b)=>{let n=Math.ceil(r*(b-a)*1.3);for(let i=0;i<n;i++){let t=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n;stroke(Q,[d+r*cos(t),o+r*sin(t)],[d+r*cos(u),o+r*sin(u)],.07,0xe6e6de)}}
near(Q,55.4,28.4,16,()=>{draw([[43.5,22.9,67.3,22.9],[43.5,33.9,67.3,33.9],[43.5,24.3,67.3,24.3],[43.5,32.5,67.3,32.5],[43.5,22.9,43.5,33.9],[67.3,22.9,67.3,33.9],[49,24.3,49,32.5],[61.8,24.3,61.8,32.5],[49,28.4,61.8,28.4]])
 let y=Q.level(55.4,28.4);for(let o of [22,34.8])stick(Q,55.4,o,1.1,.1,0x2f4a3a);M.level(0);for(let k of [-1,1])M.face('rail',[at(Q,[55.4,22],y+.05),at(Q,[55.4,34.8],y+.05),at(Q,[55.4,34.8],y+.95),at(Q,[55.4,22],y+.95)],[Q.toWorld(k,0)[0],0,Q.toWorld(k,0)[1]],0x23282a,22);M.bar(at(Q,[55.4,22],y+.97),at(Q,[55.4,34.8],y+.97),.05,0xf0efe9);hold(Q,[55.4,22],[55.4,34.8],y-.2,y+.95,.06)})
near(Q,92,28.4,20,()=>{draw([[91.8,20.8,109,20.8],[91.8,36.2,109,36.2],[91.8,20.8,91.8,36.2],[109,20.8,109,36.2],[103.2,26.6,109,26.6],[103.2,30.2,109,30.2],[103.2,26.6,103.2,30.2]]);arc(91.8,28.4,1.8,0,2*PI);arc(107.4,28.4,6.75,PI/2,3*PI/2);arc(103.2,28.4,1.8,PI/2,3*PI/2)
 for(let [d,k] of [[109.9,-1],[75,1]]){let y=Q.level(d,28.4);stick(Q,d,28.4,3.3,.14,0x4d5559);let g=M.grid(...Q.at(d+k*.9,28.4),...Q.toWorld(0,1));M.level(y);M.box_('trim',g,0,0,2.8,1.8,1.05,.06,0xf0efe9,13);M.bar(at(Q,[d,28.4],y+3.1),at(Q,[d+k*.9,28.4],y+3.1),.09,0x4d5559);let [x,z]=Q.at(d+k*1.22,28.4);M.turned('trim',x,z,[[.24,3.02],[.24,3.06]],10,0xc4572e)}})
// the garden's own fence, shut towards the courts by theirs, with a gate at the top where the steps come down
const LOWBARS={h:1.4,col:0xe9e8e2,piers:3}
lines_(Q,[[36.8,20.6,'bars',LOWBARS],[-8.8,20.6,'bars',LOWBARS],[-8.8,39.8,'bars',LOWBARS],[24.4,39.8,'gate',{h:1.4,type:17,col:0xe9e8e2}],[26,39.8,'bars',LOWBARS],[36.8,39.8,'bars',LOWBARS],[36.8,38]])
near(Q,20.6,25,4,()=>{let y=Q.level(20.6,25);let g=M.grid(...Q.at(20.8,25.2),...Q.toWorld(1,0));M.level(y);M.box_('trim',g,0,0,-.3,4.4,2,3.4,0xe3dfd2);M.box_('trim',g,0,0,1.7,4.8,.12,3.8,0x30353b,13);furniture.push([...Q.at(19.6,25.2),...Q.at(22,25.2),1.7,false])})
for(let [d,o] of [[28.4,29],[31,27.5],[25.4,38]])bench(Q,d,o)

// ---------------------------------------------------------------- the wall along Chelmsford Road, and the fence round the rest
const PANEL={h:1.9,col:0xa9a79f,post:0xa9a79f,piers:2.6},WIRE={h:1.8,col:0x5d665f,post:0x6b716c,piers:4}
const w=(K,...l)=>l.map(([d,o,kind,how])=>[...K.at(d,o),kind,how]),PLOT=[[3591,3023],[3634,3045],[3646,3050],[3673,3022],[3759,2969],[3809,2957],[3837,2950],[3900,2914],[3947,2868],[3996,2831],[4025,2821],[4009,2809],[3982,2789],[3944,2761]]
lines_(MAP,[...w(S,[39.6,15.2,'panel',PANEL],[39.6,11.3,'panel',PANEL],[62,11.3,'panel',PANEL],[90,11.3,'panel',PANEL]),...w(E,[0,11.3,'panel',PANEL],[40,11.2,'panel',PANEL],[80,11.2,'panel',PANEL],[118,11.3,'panel',PANEL]),...w(Q,[8,12.9,'panel',PANEL],[32,12.7,'panel',PANEL],[34,12.2,'panel',PANEL],[74,12.1,'panel',PANEL],[112,11.9,'panel',PANEL],[150,11.6,'panel',PANEL],[188.6,11.6])],
 [...w(Q,[188.6,11.6,'mesh',WIRE]),[3981,2790.5,'mesh',WIRE],[4008,2810.5,'mesh',WIRE],[4021,2820.6,'mesh',WIRE],[3995,2829.8,'mesh',WIRE],[3970,2849,'mesh',WIRE],[3947,2867.6,'mesh',WIRE],[3900,2911.5,'mesh',WIRE],[3837,2948.6,'mesh',WIRE],[3809,2955.6,'mesh',WIRE],[3790,2959.8,'mesh',WIRE],[3759,2967.8,'mesh',WIRE],[3716,2993.6,'mesh',WIRE],[3673,3020.4,'mesh',WIRE],[3646,3048,'mesh',WIRE],[3634,3043.6,'mesh',WIRE],[3612,3032,'mesh',WIRE],[3600,3019,'mesh',WIRE],...w(S,[38.4,34.4])])

// ---------------------------------------------------------------- what grows there: the date palms of the garden, and thick bushes below the decks
const PALMS=[];for(let [K,l] of [[Q,[[2,17,6],[50,16,7],[82.5,16,6.5],[96.5,16,7],[112.8,14,7],[30,23.6,6.5],[31,34,6],[34,43,7],[156,50,6]]],[E,[[9,12,5],[31,16,7],[45,24,6],[124,15,7]]],[S,[[9,17,7],[91,14,5]]]])for(let [d,o,h] of l){let q=K.at(d,o);PALMS.push(q);datePalm(...q,h)}
// the crowns of the trees and bushes on the plot and along the verge, from the City's survey of tree canopies: [x, z, width]
const CROWNS=[[3622.8,3034.3,4.4],[3577.8,3016.1,7.6],[3587.9,2982.7,5.0],[3637.7,2972.2,7.2],[3642.7,2968.2,3.3],[3630.0,2966.4,3.0],[3651.9,2966.1,5.6],[3662.6,2965.1,3.9],[3702.5,2964.8,3.1],[3619.4,2969.3,7.6],[3601.4,2975.5,7.6],[3608.6,2975.5,7.6],[3615.8,2975.5,7.6],[3597.8,2981.8,7.6],[3605.0,2981.8,7.6],[3594.2,2988.1,7.6],[3683.6,2958.1,5.6],[3718.2,2957.5,3.8],[3633.7,2957.5,7.4],[3692.1,2956.1,8.1],[3744.3,2944.1,7.6],[3751.5,2944.1,7.6],[3747.9,2950.4,7.6],[3755.1,2950.4,7.6],[3758.7,2956.6,7.6],[3770.1,2939.6,7.0],[3690.0,2935.8,4.2],[3671.8,2936.0,7.6],[3661.0,2942.3,7.6],[3668.2,2942.3,7.6],[3675.4,2942.3,7.6],[3682.6,2942.3,7.6],[3657.4,2948.5,7.6],[3664.6,2948.5,7.6],[3671.8,2948.5,7.6],[3679.0,2948.5,7.6],[3653.8,2954.8,7.6],[3661.0,2954.8,7.6],[3694.2,2926.7,7.2],[3702.2,2920.4,4.7],[3729.8,2916.4,4.6],[3888.0,2916.8,4.9],[3721.1,2910.3,4.0],[3774.8,2902.4,4.2],[3808.5,2902.8,7.6],[3754.5,2909.1,7.6],[3761.7,2909.1,7.6],[3768.9,2909.1,7.6],[3776.1,2909.1,7.6],[3790.5,2909.1,7.6],[3797.7,2909.1,7.6],[3722.1,2915.3,7.6],[3743.7,2915.3,7.6],[3750.9,2915.3,7.6],[3758.1,2915.3,7.6],[3765.3,2915.3,7.6],[3772.5,2915.3,7.6],[3711.3,2921.6,7.6],[3725.7,2921.6,7.6],[3732.9,2921.6,7.6],[3740.1,2921.6,7.6],[3747.3,2921.6,7.6],[3754.5,2921.6,7.6],[3707.7,2927.9,7.6],[3714.9,2927.9,7.6],[3729.3,2927.9,7.6],[3760.6,2901.7,3.9],[3787.8,2901.0,4.8],[3739.5,2900.2,5.4],[3781.4,2897.1,3.2],[3775.6,2897.2,4.0],[3749.2,2893.8,3.6],[3779.1,2887.4,7.2],[3769.0,2884.4,5.3],[3791.4,2889.5,12.5],[3797.5,2875.9,6.8],[3942.9,2870.7,3.7],[3824.0,2865.2,5.6],[3810.7,2863.6,7.6],[3799.9,2869.9,7.6],[3807.1,2869.9,7.6],[3823.5,2852.8,10.5],[3826.4,2846.5,3.3],[3950.5,2837.9,4.1],[3888.6,2836.3,4.9],[3938.1,2837.4,9.3],[3934.3,2832.7,3.4],[3955.2,2833.4,4.6],[3843.9,2831.2,7.6],[3833.1,2837.5,7.6],[3840.3,2837.5,7.6],[3829.5,2843.7,7.6],[3836.7,2843.7,7.6],[3908.5,2836.6,7.6],[3890.5,2842.8,7.6],[3897.7,2842.8,7.6],[3904.9,2842.8,7.6],[3899.0,2829.1,3.3],[3860.4,2828.7,5.3],[3940.2,2828.2,4.7],[3996.1,2826.9,4.6],[3905.3,2819.9,5.3],[3869.8,2813.5,4.9],[3875.3,2817.7,10.4],[3960.5,2812.2,3.5],[3939.7,2811.5,5.4],[3919.4,2816.5,11.4],[3931.3,2810.1,5.6],[4000.3,2810.2,8.2],[3968.6,2814.3,12.7],[4007.9,2807.2,7.6],[4011.5,2813.5,7.6],[4015.1,2819.7,7.6],[3881.1,2806.8,8.0],[4001.2,2803.8,4.3],[3886.9,2799.9,6.0],[3975.6,2796.6,7.7],[3894.4,2793.6,8.2],[3904.3,2787.0,4.4],[3980.3,2783.3,7.6],[3983.9,2789.6,7.6],[3991.1,2789.6,7.6],[3987.5,2795.8,7.6],[3983.9,2802.1,7.6],[3980.3,2808.4,7.6],[3987.5,2808.4,7.6],[3924.0,2770.6,5.6],[3962.9,2771.6,12.1],[3943.5,2762.2,5.1],[3623.2,3008.6,7.6],[3626.8,3014.9,7.6],[3616.0,3021.1,7.6],[3623.2,3021.1,7.6],[3630.4,3021.1,7.6],[3619.6,3027.4,7.6],[3626.8,3027.4,7.6],[3634.0,3027.4,7.6],[3630.4,3033.7,7.6],[3637.6,3033.7,7.6],[3634.0,3039.9,7.6],[3582.8,2986.8,7.6],[3572.0,2993.1,7.6],[3579.2,2993.1,7.6],[3575.6,2999.3,7.6],[3572.0,3005.6,7.6],[3575.6,3011.9,7.6],[3750.1,2962.7,7.6],[3710.5,2969.0,7.6],[3724.9,2969.0,7.6],[3739.3,2969.0,7.6],[3746.5,2969.0,7.6],[3706.9,2975.2,7.6],[3714.1,2975.2,7.6],[3721.3,2975.2,7.6],[3728.5,2975.2,7.6],[3735.7,2975.2,7.6],[3742.9,2975.2,7.6],[3674.5,2981.5,7.6],[3681.7,2981.5,7.6],[3696.1,2981.5,7.6],[3703.3,2981.5,7.6],[3710.5,2981.5,7.6],[3717.7,2981.5,7.6],[3670.9,2987.8,7.6],[3678.1,2987.8,7.6],[3685.3,2987.8,7.6],[3692.5,2987.8,7.6],[3699.7,2987.8,7.6],[3706.9,2987.8,7.6],[3714.1,2987.8,7.6],[3721.3,2987.8,7.6],[3728.5,2987.8,7.6],[3674.5,2994.0,7.6],[3681.7,2994.0,7.6],[3688.9,2994.0,7.6],[3696.1,2994.0,7.6],[3703.3,2994.0,7.6],[3710.5,2994.0,7.6],[3717.7,2994.0,7.6],[3678.1,3000.3,7.6],[3685.3,3000.3,7.6],[3699.7,3000.3,7.6],[3706.9,3000.3,7.6],[3674.5,3006.5,7.6],[3688.9,3006.5,7.6],[3663.7,3012.8,7.6],[3670.9,3012.8,7.6],[3685.3,3012.8,7.6],[3652.9,3019.1,7.6],[3660.1,3019.1,7.6],[3667.3,3019.1,7.6],[3656.5,3025.3,7.6],[3663.7,3025.3,7.6],[3645.7,3031.6,7.6],[3660.1,3031.6,7.6],[3649.3,3037.9,7.6],[3645.7,3044.1,7.6],[3794.4,2934.2,7.6],[3790.8,2940.5,7.6],[3798.0,2940.5,7.6],[3794.4,2946.7,7.6],[3813.4,2931.7,7.6],[3809.8,2938.0,7.6],[3817.0,2938.0,7.6],[3928.8,2881.9,9.1],[3910.5,2868.2,7.6],[3899.7,2874.5,7.6],[3906.9,2874.5,7.6],[3914.1,2874.5,7.6],[3896.1,2880.7,7.6],[3903.3,2880.7,7.6],[3910.5,2880.7,7.6],[3892.5,2887.0,7.6],[3899.7,2887.0,7.6],[3884.7,2847.9,7.6],[3891.9,2847.9,7.6],[3873.9,2854.2,7.6],[3881.1,2854.2,7.6],[3888.3,2854.2,7.6],[3863.1,2860.4,7.6],[3870.3,2860.4,7.6],[3877.5,2860.4,7.6],[3884.7,2860.4,7.6],[3866.7,2866.7,7.6],[3873.9,2866.7,7.6],[3848.7,2873.0,7.6],[3855.9,2873.0,7.6],[3863.1,2873.0,7.6],[3837.9,2879.2,7.6],[3845.1,2879.2,7.6],[3852.3,2879.2,7.6],[3827.1,2885.5,7.6],[3848.7,2885.5,7.6],[3809.1,2891.7,7.6],[3816.3,2891.7,7.6],[3823.5,2891.7,7.6],[3830.7,2891.7,7.6],[3837.9,2891.7,7.6],[3805.5,2898.0,7.6],[3812.7,2898.0,7.6],[3819.9,2898.0,7.6],[3827.1,2898.0,7.6],[3834.3,2898.0,7.6],[3816.3,2904.3,7.6],[3823.5,2904.3,7.6],[3847.0,2926.9,4.9],[3851.9,2923.8,4.1],[3847.9,2919.6,5.0],[3873.7,2893.8,7.6],[3870.1,2900.1,7.6],[3877.3,2900.1,7.6],[3859.3,2906.3,7.6],[3866.5,2906.3,7.6],[3873.7,2906.3,7.6],[3855.7,2912.6,7.6],[3862.9,2912.6,7.6],[3859.3,2918.9,7.6],[3847.0,2926.9,4.9],[3851.9,2923.8,4.1],[3847.9,2919.6,5.0],[3873.7,2893.8,7.6],[3870.1,2900.1,7.6],[3877.3,2900.1,7.6],[3859.3,2906.3,7.6],[3866.5,2906.3,7.6],[3873.7,2906.3,7.6],[3855.7,2912.6,7.6],[3862.9,2912.6,7.6],[3859.3,2918.9,7.6],[3847.0,2926.9,4.9],[3851.9,2923.8,4.1],[3847.9,2919.6,5.0],[3873.7,2893.8,7.6],[3870.1,2900.1,7.6],[3877.3,2900.1,7.6],[3859.3,2906.3,7.6],[3866.5,2906.3,7.6],[3873.7,2906.3,7.6],[3855.7,2912.6,7.6],[3862.9,2912.6,7.6],[3859.3,2918.9,7.6]]
const covered=(x,z)=>PADS.some(p=>hypot(x-p.m[0],z-p.m[1])<p.r+3&&[[0,0],[2.6,0],[-2.6,0],[0,2.6],[0,-2.6]].some(q=>inside(p.wide,x+q[0],z+q[1])))||SEGS.some(([a,b,w])=>{let u=b[0]-a[0],v=b[1]-a[1],t=min(1,max(0,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v)));return hypot(x-a[0]-u*t,z-a[1]-v*t)<w+1.4})||FLATLAND.some(([K,a,b,c,e])=>{let [d,o]=K.back(x,z);return d>a&&d<b&&o>c&&o<e})
const GARDEN=[[3567,3006],[3568,2999],[3791,2875],[3802,2869],[3881,2808],[3944,2761],[3982,2789],[4025,2821],[3996,2831],[3947,2868],[3901,2913],[3837,2950],[3809,2957],[3759,2969],[3673,3022],[3646,3050],[3591,3023],[3575,3015]]

const TOUCHED=[[7,5],[8,5],[7,6]]
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||data.disa||!TOUCHED.some(t=>t[0]===i&&t[1]===j))return;data.disa=true;ground()
 let ours=(x,z)=>inside(GARDEN,x,z),keep=(k,fn)=>{if(data[k])data[k]=data[k].filter(fn)}
 data.B=data.B.filter(b=>{let m=middle(b[2]);return b.draw||!ours(...m)})
 keep('trees',t=>!ours(t[0],t[1])||!covered(t[0],t[1])&&free(t[0],t[1],1.5));keep('woods',t=>!ours(t[0],t[1])||!covered(t[0],t[1]))
 for(let k of ['cars','marks','lamps','things','signs','walls'])keep(k,t=>!ours(t[0],t[1]))
 for(let b of ROWS){let m=middle(b[2]);if(floor(m[0]/500)===i&&floor(m[1]/500)===j)data.B.push(Object.assign([...b],b))}
 let green=x=>(data.trees||[]).some(t=>hypot(t[0]-x[0],t[1]-x[1])<2.4),palm=x=>PALMS.some(p=>hypot(p[0]-x[0],p[1]-x[1])<3)
 for(let c of CROWNS){let [x,z,w]=c;if(floor(x/500)!==i||floor(z/500)!==j||covered(x,z)||!free(x,z,w>5?1:0)||green(c)||palm(c))continue;(data.trees??=[]).push([x,z,-1,round(10*min(9,2+w*(.62+.25*hash(x,z))))/10,w])}
 deliver(data,i*500,j*500)})
}
