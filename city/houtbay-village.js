'use strict';
// The village of Hout Bay along Main Road, from Kronendal to number 29: the planted circle, the village green, the shops, stone
// walls and big trees. Outlines come from the map. Fronts, heights, colours and trees follow Street View of October 2026 from the
// same spots, looked at only; what stands away from the road follows aerial pictures. Names are plain lettering, never logos.
// The part from the filling station to the beach is in city/houtbay-beach.js, and the road itself in city/houtbay-road.js.
{
const {grid,at3,face,ahead,aside,up,box_,mass,flat,opening,words,level,around,strip,hip,turned,bar}=CITY.mason
const {front,ground,sheet,stands,rail,sash,sign,ridged,door,umbrella,LILY}=CITY.houtKit
const WHITE=0xf1eee6,SLATE=0x4b5157,GREEN=0x1f4a39,TIN=0xd3d8da,SHEETS=21,DARK=0x23282c,K=CITY.kit([0,0],[1,0]) // SHEETS: the ribs of a metal roof
const near=(x,z,X,Z,r)=>hypot(x-X,z-Z)<r
const middle=p=>{let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);return [(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2]}
const shell=(p,y0,y1,colour,type=8,top)=>{around(p,(x,z,l,nx,nz)=>strip('shell',x,z,l,nx,nz,y0,y1,colour,type));if(top!==undefined)flat(p,y1,top)}
// a shop window with a thin dark frame, and a dark opening without glass
const pane=(f,a,b,s,y,w,h,nx=2,colour=0xe4e2da)=>sash(f,a,b+s*.03,0,s,y,w,h,nx,1,0x2e3337,colour)
const dark=(f,a,b,s,y,w,h,colour=0x3a3d40)=>face('trim',[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(([u,v])=>at3(f,a+u,b+s*.04,y+v)),ahead(f,s),colour)
// letters right on a surface that looks towards (na,nb), and a board with letters on its front, or on both sides
const label=(t,f,a,b,na,nb,y,w,h,ink,back)=>sign(t,f,a-na*.265,b-nb*.265,na,nb,y,w,h,ink,back)
function plate(t,f,a,b,na,nb,y,w,h,ink,colour,both){let along=Math.abs(nb)>.5;box_('trim',f,a,b,y-h/2,along?w:.07,h,along?.07:w,colour);for(let s of both?[1,-1]:[1])if(t)label(t,f,a+na*.036*s,b+nb*.036*s,na*s,nb*s,y,w*.92,h*.86,ink)}
// a round plate on a post or a wall
const disc=(f,a,b,s,y,r,colour,n=16)=>face('trim',Array.from({length:n},(_,i)=>at3(f,a+r*cos(i*2*PI/n),b,y+r*sin(i*2*PI/n))),ahead(f,s),colour)
const SHOPS=['BAKERY','DELI','SURF SHOP','COFFEE','GIFTS','BARBER','PHARMACY','OPTICIAN','FLOWERS','BOOKS','WINES','BIKES']
// a hipped roof of light grey sheets that reaches .4 m over its walls
function hipped(f,a0,a1,b0,b1,y,rise,colour=TIN){hip(f,a0-.4,a1+.4,b0-.4,b1+.4,y,rise,colour,SHEETS)}
// leaves in a rosette, bent and pointed: aloes, agaves and the heads of an aloe tree. lift: how steeply they rise
function rosette(x,z,y,r,colour,{n=11,lift=.75,wide=.13,bend=.55}={}){
 let f=grid(x,z,1,0)
 for(let i=0;i<n;i++){let t=i*2.4+x,e=lift+(hash(i,z)-.5)*.5,l=r*(.8+.35*hash(z,i)),c=cos(t),s=sin(t),P=(d,h,w)=>[at3(f,d*c-w*s,d*s+w*c,y+h),at3(f,d*c+w*s,d*s-w*c,y+h)]
  let m=l*.55,q=[...P(.02,0,wide*r*.6),...P(m*cos(e),m*sin(e),wide*r).reverse()],tip=[...P(m*cos(e),m*sin(e),wide*r),P(m*cos(e)+(l-m)*cos(e-bend),m*sin(e)+(l-m)*sin(e-bend),0)[0]],out=[-c*sin(e),cos(e),-s*sin(e)],shade=C3(colour).multiplyScalar(.8+.4*hash(i,x)).getHex(T.SRGBColorSpace)
  for(let k of [1,-1]){face('trim',q,out.map(v=>v*k),shade);face('trim',tip,out.map(v=>v*k),shade)}}}
// low green cover: flat cushions all over a place, given as a function of two numbers from 0 to 1
const cover=(n,at,size,high,cols,y=0)=>{for(let i=0;i<n;i++){let [x,z]=at((i+.5)/n,hash(i,n)),k=hash(x,z),w=size*(.7+.6*k);shape(shrub,new T.Color(cols[Math.floor(hash(z,x)*cols.length)]).multiplyScalar(1.35),x,y+high*.3,z,w,high,w,0,k*6)}}
// The tints of leaves in the sun, in the shade of a dense crown, and of the grey-green bushes of the coast. They go over 1, because
// the leaves of the game are darker and greener than the ones of these trees
const green=(...l)=>l.map(q=>new T.Color(...q)),LEAF=green([1.3,1.08,.72],[1.08,.95,.6],[1.5,1.2,.84],[.92,.84,.52]),DEEP=green([.62,.62,.42],[.5,.53,.36],[.74,.7,.5],[.44,.47,.32]),OLIVE=green([1.05,.95,.8],[.86,.8,.66],[1.18,1.05,.9],[.74,.71,.58])
// a loose bush, w wide and h high: a dome of small clumps, so that its leaves stay small
function bush(x,z,w,h,cols=DEEP){
 let n=Math.max(4,Math.min(15,Math.round(w*h*1.25))),s=Math.min(w,h*1.2)*(n>5?.56:.78)
 for(let i=0;i<n;i++){let t=(i+.5)/n,a=i*2.4+x,r=(w-s)/2*Math.sqrt(t),k=hash(x+i,z),y=Math.max(s*.36,(h-s*.42)*Math.sqrt(1-.8*t)*(i%3===2?.55:1));shape(shrub,new T.Color(cols[Math.floor(k*cols.length)]).multiplyScalar(1.35*(.8+.35*y/h)),x+r*cos(a),y,z+r*sin(a),s*(.85+.4*k),s*(.75+.3*k),s*(.85+.4*k),0,k*6)}}
const rock=(x,z,r,h,colour=0xc4bfb4,y=0)=>{let n=6,a=6*hash(x,z);turned('trim',x,z,[[r*.92,y-.15],[r,y+h*.35],[r*.72,y+h*.8],[r*.3,y+h],[0,y+h]],n,colour,18,a)}
// tables that the files after this one add to. SEEN, DRAWN, GONE and NAMES are about buildings, LOCAL holds what is drawn near by
const SEEN=[],DRAWN=[],GONE=[],NAMES=[],LOCAL=[],BIG=[],PLAIN=[],BARE=[],LAWN=[]
const put=(x,z,r,fn)=>LOCAL.push([x,z,r,fn])
const pairs=(l,fn)=>l.slice(1).forEach((b,i)=>{let a=l[i];put((a[0]+b[0])/2,(a[1]+b[1])/2,K.span(a,b)/2+3,()=>fn(a,b,i))})
// a tree with limbs: height and width of its crown, how low the crown starts, and more for K.tree in city/plots.js
const big=(x,z,h,w,low=.34,more={})=>{BIG.push([x,z,CITY.limbTree(x,z,()=>K.tree(x,z,{h,w,low,limbs:h>8?9:6,twigs:3,clump:.74,thick:Math.min(1,h*.05),bark:0xa89a8a,leaf:LEAF,...more})),h,w])}
// a Norfolk pine: a straight trunk with whorls of flat branches, one every metre and a half, shorter towards the top
const norfolk=(x,z,h,w)=>BIG.push([x,z,CITY.limbTree(x,z,()=>{
 let t=h*.013,P=(a,r,y)=>[x+r*cos(a),gnd(x,z)+y,z+r*sin(a)];level(gnd(x,z));turned('trim',x,z,[[t*1.6,-.3],[t*1.15,1.2],[t*.75,h*.5],[.05,h]],8,0x8b7a69);furniture.push([x,z,x,z,t*1.2,false])
 for(let i=0,y=h*.11;y<h*.98;i++,y+=Math.max(.8,h*.048)){let k=y/h,l=w/2*Math.min(.72+1.4*k,(1-k)*1.22+.05);for(let j=0;j<6;j++){let a=i*1.13+j*PI/3+.2*hash(i,j),q=l*(.86+.28*hash(j,i+z)),c=new T.Color(DEEP[(i+j)%4]).multiplyScalar(1.05+.3*hash(i+x,j));if(l>1.4)bar(P(a,.1,y+.1),P(a,q*.8,y-.05*q),.05+.012*l,0x75695a);shape(shrub,c,x+q*.6*cos(a),y+.04*q,z+q*.6*sin(a),q*.98,.5+.11*q,.9+.26*q,0,-a)}}}),h,w*.8])
const plain=(kind,...l)=>l.forEach(q=>PLAIN.push([q[0],q[1],kind,q[2],q[3]])) // the same trees as everywhere: x, z, height, width
CITY.houtVillage={near,middle,shell,pane,dark,label,plate,disc,SHOPS,hipped,rosette,cover,bush,rock,put,pairs,big,plain,norfolk,green,SEEN,DRAWN,GONE,NAMES,LOCAL,BARE,LAWN,K,WHITE,TIN,SHEETS,DARK,LEAF,DEEP,OLIVE}

// ---------------------------------------------------------------- Kronendal
// The homestead of 1800, now a restaurant: two long wings with a short one between, white walls, and rounded gables.
// The wings are [x from, x to, z from, z to]; the front looks west, at Main Road
const WINGS=[[-2637,-2629.6,12889,12910],[-2622.6,-2615,12890,12915]],LINK=[-2629.6,-2622.6,12897,12902],WALL=3.8,RIDGE=6.5
const outline=t=>{t=Math.abs(t);return t<.3?.8+.2*Math.sqrt(1-(t/.3)**2):t<.66?.8-.42*Math.sin((t-.3)/.36*Math.PI/2):t<.72?.38:.38*(1-((t-.72)/.28)**2)+.04}
// a rounded gable in the plane of g, looking along minus b, w wide at its foot
function rounded(g,w,y,rise,thick=.4,shape=outline){
 let n=36,P=(i,b,h)=>at3(g,(i/n-.5)*w,b,h),top=i=>y+rise*shape(i/n*2-1)
 for(let i=0;i<n;i++){
  for(let [b,s] of [[0,-1],[thick,1]])face('shell',[P(i,b,y),P(i+1,b,y),P(i+1,b,top(i+1)),P(i,b,top(i))],ahead(g,s),WHITE)
  let slope=(top(i+1)-top(i))/(w/n);face('shell',[P(i,-.08,top(i)),P(i+1,-.08,top(i+1)),P(i+1,thick+.05,top(i+1)),P(i,thick+.05,top(i))],[-slope*g.ux,1,-slope*g.uz],0xffffff)}
 for(let [i,s] of [[0,-1],[n,1]])face('shell',[P(i,0,y),P(i,thick,y),P(i,thick,top(i)),P(i,0,top(i))],aside(g,s),WHITE)}
function kronendal(){
 let f=grid(0,0,1,0);level(Math.max(...[...WINGS,LINK].flatMap(([a,b,c,d])=>[[a,c],[b,c],[b,d],[a,d]]).map(q=>gnd(...q)))+.12)
 let roof=(a0,a1,b0,b1,ridge,long)=>{ // two slopes; long: the ridge runs along b
  let e=.35,P=(a,b,y)=>at3(f,a,b,y),drop=.3
  if(long){let m=(a0+a1)/2,k=ridge-WALL,o=k/((a1-a0)/2)*e;for(let [q,s] of [[a0-e,-1],[a1+e,1]])for(let [t,dy] of [[1,0],[-1,-.05]])face('shell',[P(q,b0,WALL-o+dy),P(q,b1,WALL-o+dy),P(m,b1,ridge+dy),P(m,b0,ridge+dy)],[s*k*t,(a1-a0)/2*t,0],t>0?SLATE:WHITE,t>0?11:8)}
  else{let m=(b0+b1)/2,k=ridge-WALL,o=k/((b1-b0)/2)*e;for(let [q,s] of [[b0-e,-1],[b1+e,1]])for(let [t,dy] of [[1,0],[-1,-.05]])face('shell',[P(a0,q,WALL-o+dy),P(a1,q,WALL-o+dy),P(a1,m,ridge+dy),P(a0,m,ridge+dy)],[0,(b1-b0)/2*t,s*k*t],t>0?SLATE:WHITE,t>0?11:8)}}
 let pane_=(x,z,nx,nz)=>opening(x,z,.85,1.15,1.75,nx,nz,WHITE,{round:false,nxw:3,nyw:5,rim:.12,bar:0xf7f5ee})
 for(let [a0,a1,b0,b1] of WINGS){
  mass(f,a0,a1,b0,b1,-2,WALL,WHITE);roof(a0,a1,b0+.3,b1-.3,RIDGE,true)
  rounded(grid((a0+a1)/2,b0-.03,1,0),a1-a0+.3,WALL,RIDGE-WALL+.75);rounded(grid((a0+a1)/2,b1+.03,-1,0),a1-a0+.3,WALL,RIDGE-WALL+.75)
  for(let [z,s] of [[b0,-1],[b1,1]])for(let k of [-.24,.24])pane_((a0+a1)/2+k*(a1-a0),z+s*.02,0,s)}
 let [a0,a1,b0,b1]=LINK;mass(f,a0,a1,b0,b1,-2,WALL,WHITE,{sides:[0,2]});roof(a0-3.4,a1+3.4,b0,b1,5.7,false)
 for(let x of [a0+1.9,a1-1.9]){pane_(x,b0-.02,0,-1);pane_(x,b1+.02,0,1)}
 // the front: a tall gable with a sash window over the green door, single windows beside it and pairs further out. Every window
 // has white panes above and a dark green panel below
 let [w0,,c0,c1]=WINGS[0],m=(c0+c1)/2,g=grid(w0-.04,m,0,-1),centre=t=>{t=Math.abs(t);return t<.56?3.75+1.05*Math.sqrt(1-(t/.56)**2):t<.62?3.55:.45+1.75*(1-(t-.62)/.38)**2+(t>.93?.25:0)};rounded(g,6.1,WALL-.02,1,.45,centre)
 box_('trim',g,0,-.05,WALL+3.55,3.9,.2,.2,WHITE);sash(g,0,-.03,0,-1,WALL+1,1.35,2.1,3,5,0xf7f5ee,GREEN);box_('trim',g,0,-.05,WALL-.12,6,.12,.14,WHITE)
 for(let q of [-1,1]){let P=(a,b,y)=>at3(g,a,b,y);for(let [t,dy] of [[1,0],[-1,-.05]])face('shell',[P(q*2.75,.35,WALL-.1+dy),P(q*2.75,3.7,WALL-.1+dy),P(0,3.7,WALL+2.6+dy),P(0,.35,WALL+2.6+dy)],[0,t,q*-t*.8],t>0?SLATE:WHITE,t>0?11:8)}
 let shutter=(a,b=-.02,f=g,s=-1)=>{box_('trim',f,a,b,.35,1.5,2.55,.1,GREEN);sash(f,a,b+s*.06,0,s,1.7,1.2,1.1,4,3,0xf7f5ee,0xf7f5ee);for(let k of [-.32,.32])box_('trim',f,a+k,b+s*.06,.5,.48,.95,.05,0x2b5a48)}
 for(let k of [-8.4,-5,-2,2,5,8.4])shutter(k)
 box_('trim',g,0,-.03,0,2,3.1,.16,GREEN);for(let k of [-.42,.42]){box_('trim',g,k,-.12,.05,.74,1.5,.06,0x2b5a48)}sash(g,0,-.13,0,-1,1.7,1.5,.95,4,3,0xf7f5ee,GREEN);sign('KRONENDAL',g,0,-.05,0,-1,WALL-.38,2.5,.36,'#a98a3c');for(let k of [-1.35,1.35])box_('trim',g,k,-.18,2.2,.2,.42,.2,0x17191a)
 let [e0,e1,h0,h1]=[WINGS[1][0],WINGS[1][1],WINGS[1][2],WINGS[1][3]];for(let t of [.14,.38,.62,.86])pane_(e1+.02,h0+(h1-h0)*t,1,0);for(let z of [12892.5,12906,12911])pane_(e0-.02,z,-1,0);for(let z of [12892,12906.5])pane_(-2629.58,z,1,0)
 // the stoep: a white wall with an iron rail on it, open at the door, and the curved wall with the name at its north end
 mass(g,-10.7,10.7,-1.25,0,-2,0,WHITE,{top:0x9c6a55});for(let [a0,a1] of [[-10.7,-1.3],[1.3,10.7]]){box_('shell',g,(a0+a1)/2,-1.2,-2,a1-a0,2.25,.24,WHITE);stands(g,a0,-1.2,.14,a1,-1.2);for(let h of [.5,.85])box_('trim',g,(a0+a1)/2,-1.2,h,a1-a0,.05,.05,0x17191a);let n=5;for(let i=0;i<=n;i++)box_('trim',g,a0+.05+(a1-a0-.1)*i/n,-1.2,.2,.08,.8,.08,0x17191a)}
 box_('shell',g,-10.6,-.6,-2,.24,2.25,1.3,WHITE);stands(g,-10.6,-1.2,.14,-10.6,0)
 {let n=9,q=t=>[10.7+3.1*Math.sin(t*1.45),-1.2+1.6*(1-Math.cos(t*1.45))];for(let i=0;i<n;i++){let [a,b]=q(i/n),[u,v]=q((i+1)/n),l=hypot(u-a,v-b),A=g.at(a,b),B=g.at(u,v),h=grid((A[0]+B[0])/2,(A[1]+B[1])/2,(B[0]-A[0])/l,(B[1]-A[1])/l);box_('shell',h,0,0,-2,l+.05,2.75+.55*Math.sin((i+.5)/n*PI),.22,WHITE)}box_('shell',g,12.2,.2,-2,3.2,2.8,.24,WHITE);stands(g,10.7,-1.2,.14,12.6,-.8);stands(g,12.6,-.8,.14,13.8,.3);stands(g,13.8,.3,.14,10.7,.3)}
 sign('KRONENDAL',g,12,-1.12,0,-1,.8,1.9,.32,'#5b4a24');sign('1713',g,12,-1.12,0,-1,.4,1,.28,'#5b4a24')}


// ---------------------------------------------------------------- Mainstream, at the way in from Main Road
// White plaster on two floors. a runs west from the corner by the car park, b north into the building. The corner is an open
// gallery with square openings over an arcade; north of it the upper floor is set back behind a flat white canopy; and the wing to
// the circle is low, with brown frames, a brick foot and a canopy on brown posts
const mainstream=p=>()=>{
 let f=grid(-2395.9,14056.8,-.9985,.0545),P=(a,b,y)=>at3(f,a,b,y),L=33,D=3.35,N=11.6,LOW=2.92,SILL=4.08,HEAD=6.06,TOP=8,BLUE=0x33475c,RUST=0x7a3b2e,BROWN=0x6b4630
 level(gnd(...f.at(8,-2))+.06);shell(p,-3,4.4,LILY,8,0xc9c9c4)
 mass(f,0,L,0,N,HEAD,TOP,LILY,{top:0xcfd0cb});mass(f,2.62,L,D,N,4.35,HEAD+.1,LILY,{top:null});mass(f,L,46.6,D,10,4.35,6.3,LILY,{top:0xcfd0cb});box_('shell',f,L-.14,D/2,LOW,.28,HEAD-LOW+.1,D,LILY)
 box_('trim',f,L/2,-.03,TOP-.02,L+.2,.14,.12,BLUE);box_('trim',f,-.03,N/2,TOP-.02,.12,.14,N+.1,BLUE)
 for(let q of [[[0,0],[L,0],[L,D],[0,D]],[[0,D],[2.62,D],[2.62,N],[0,N]]])for(let [y,s,c] of [[HEAD,-1,0xf2efe6],[LOW+.26,1,0xb9b2a6],[LOW,-1,0xe2ded4]])face('shell',q.map(([a,b])=>P(a,b,y)),[0,s,0],c)
 box_('shell',f,L/2,.14,LOW,L,SILL-LOW,.28,LILY);box_('shell',f,.14,N/2,LOW,.28,SILL-LOW,N,LILY);box_('shell',f,.14,10.95,SILL,.28,HEAD-SILL,1.3,LILY)
 let piers=[.42,5.7,9.9,14.1,18.3,22.5,26.7,32.6];for(let a of piers){box_('shell',f,a,.2,-1.5,a<1?.84:.62,HEAD+1.5,.4,LILY);stands(f,a,.2,.3)}
 box_('shell',f,.2,N-.3,-1.5,.4,LOW+1.5,.6,LILY);stands(f,.2,N-.3,.3);box_('trim',f,.2,8.1,-1.5,.36,LOW+1.5,.36,LILY);stands(f,.2,8.1,.18)
 for(let i=1;i<piers.length;i++){let m=(piers[i-1]+piers[i])/2,w=piers[i]-piers[i-1],red=i%2
  sash(f,m,D-.03,0,-1,4.2,3.2,1.45,3,1,DARK,LILY);if(red)box_('trim',f,m,D-.05,-.6,w,3.5,.1,RUST);sash(f,m,D-(red?.11:.03),0,-1,.4,w-1.5,2.05,red?2:3,1,red?0xe4e2da:DARK,red?0xe4e2da:LILY);plate(SHOPS[i%12],f,m,D-.3,0,-1,2.68,2.4,.38,i%3?'#f3f0e8':'#2c3a4a',[0xe9e5d8,0x35505c,0x6b2f2c][i%3])}
 sash(f,2.59,6.3,-1,0,4.2,5.4,1.45,3,1,DARK,LILY);sash(f,2.59,10,-1,0,4.2,1.3,1.45,1,1,DARK,LILY)
 box_('trim',f,2.57,7,-.6,.1,3.5,7.2,RUST);sash(f,2.51,5.4,-1,0,.9,1.5,1.3,1,1,0xf1eee6,0xf1eee6);plate('PHARMACY',f,2.3,5.2,-1,0,2.55,1.6,.4,'#f4f4f0',0x24407c);box_('trim',f,2.5,9.6,-.1,.12,2.5,1.1,0x4a2f28)
 // the upper floor behind the canopy, with a ribbon of dark glass, and the canopy on square piers in front of small shops
 mass(f,2.62,16,N,23.8,3.2,7.15,LILY,{top:0xcfd0cb});sash(f,2.59,13.3,-1,0,4.25,2.6,1.4,2,1,DARK,LILY);sash(f,2.59,19.4,-1,0,4.25,7.8,1.4,5,1,DARK,LILY)
 mass(f,-2.4,0,8.4,N,2.28,3.3,0xebe9e1,{top:0xcfd0cb});mass(f,-2.4,2.62,N,22.4,2.28,3.3,0xebe9e1,{top:0xcfd0cb});face('shell',[P(-2.4,8.4,2.28),P(2.62,8.4,2.28),P(2.62,22.4,2.28),P(-2.4,22.4,2.28)],[0,-1,0],0xe2ded4)
 for(let [b,w] of [[10.3,1],[16.2,1.3],[21.8,.95]]){box_('shell',f,-2.15,b,-1.5,.45,3.78,w,LILY);stands(f,-2.15,b-w/2+.2,.24,-2.15,b+w/2-.2)}
 for(let [b,w,n] of [[13.6,3.6,3],[18.6,3.4,3]])sash(f,2.58,b,-1,0,.35,w,1.75,n,2,WHITE,WHITE);box_('trim',f,2.56,21.4,-.1,.1,2.25,1.1,0x4a2f28)
 for(let [t,b,w,ink,c] of [['TRADING STORE',14.6,2.3,'#f0f0ee',0x2b3f8f],['SURF WAX',18.4,2.4,'#3f4440',0xcdd3a8],['TAILOR',21.6,1.9,'#8c2f33',0xf1efe9]]){plate(t,f,-1.9,b,-1,0,3.86,w,.78,ink,c);for(let s of [-1,1])box_('trim',f,-1.86,b+s*w*.3,3.28,.05,.3,.05,0x5b6063)}
 // the low wing: a runs south along it from its tip by the circle, b into the building
 let e=grid(-2391.8,14007.9,.0543,.9985),Q=(a,b,y)=>at3(e,a,b,y),E=23.9,edge=[[-2391.8,14007.9],[-2390.5,14031.8],[-2400.2,14032.3],[-2400.2,14014.6]]
 box_('trim',e,E/2,-.05,-1.5,E,2.02,.1,0x8f5140,20);for(let i=0;i<5;i++)sash(e,2.6+4.7*i,-.03,0,-1,.6,4.1,1.8,4,1,BROWN,BROWN)
 mass(e,.4,E+1.4,-2.7,0,2.52,2.76,0xf3f1ea,{top:0xdedfdb});face('shell',[Q(.4,-2.7,2.52),Q(E+1.4,-2.7,2.52),Q(E+1.4,0,2.52),Q(.4,0,2.52)],[0,-1,0],0xcfc6b8);for(let a of [.9,6.4,12,17.7,E+.6]){box_('trim',e,a,-2.45,-1.5,.15,4.05,.15,0x6b3a2c);stands(e,a,-2.45,.1)}
 sash(e,3.5,-.04,0,-1,2.9,6.4,1.3,9,1,0x8a6032,0x6b4630);sash(e,15.6,-.04,0,-1,2.88,16,.42,14,1,0x8a6032,0x6b4630);box_('trim',e,15,-.06,3.72,2.4,.42,.06,0xa8322b)
 around(edge,(x,z,l,nx,nz)=>strip('shell',x,z,l,nx,nz,4.3,4.78,0x7d4434));flat(edge,4.72,0x8d8f8b)
 // its wall to the trees, with glass at the tip and low windows over the brick
 let w9=grid(-2391.8,14007.9,-.7806,.625);sash(w9,1.75,.03,0,1,.55,3,3.5,4,3,0x8a6032,0x6b4630);box_('trim',w9,13,.05,-1.5,19,2.02,.1,0x8f5140,20);for(let i=0;i<4;i++)sash(w9,6+4.4*i,.03,0,1,.66,3.4,.95,4,1,BROWN,BROWN);box_('trim',w9,4.9,.06,3.7,1.7,.4,.06,0xa8322b)}
// south of the way in: a white shop with bicycles on its wall, the fishing shop with brick steps, and an old boat made into a hut
// a runs south along their fronts, b west into them
const bikeShop=p=>()=>{
 let f=grid(-2411.8,14072.3,0,1),L=6.9,D=7.3,Y=b=>3.1+.466*b,P=(a,b,y)=>at3(f,a,b,y);level(gnd(-2411,14075)+.06);mass(f,0,L,0,D,-2,3.1,LILY,{top:null});ridged(f,0,L,0,D,3.1,1.7,TIN,LILY,SHEETS,.3)
 sheet([P(1,1.1,Y(1.1)+.05),P(2.9,1.1,Y(1.1)+.05),P(2.9,2.3,Y(2.3)+.05),P(1,2.3,Y(2.3)+.05)],[f.uz*.46,1,-f.ux*.46],0x8fb0c2,8)
 for(let i=0;i<3;i++)sash(f,1.25+2.2*i,-.03,0,-1,.25,2,2.65,2,1,DARK,LILY);box_('trim',f,L/2,-.3,2.98,L+.5,.14,.1,0x3a4046)
 for(let [a,c] of [[1,0x2f5d73],[3.2,0xb4472f],[5.5,0x2b2f33]]){for(let s of [-.42,.42])for(let r of [.32,.27])disc(f,a+s,r>.3?-.1:-.106,-1,2.4,r,r>.3?0x1b1c1e:0xd9d7cf,14);box_('trim',f,a,-.12,2.55,.7,.05,.03,c);box_('trim',f,a+.2,-.12,2.42,.05,.4,.03,c)}
 plate('BICYCLES',f,L/2,-.42,0,-1,3.35,3.2,.46,'#2f3a40',0xf4f3ee);for(let [a,b,c,d] of [[0,.2,L,.2],[0,.2,0,D],[L,.2,L,D]])solid(...f.at(a,b),...f.at(c,d),.2)}
const cottage=()=>{let f=grid(-2399,14075.8,-.03,1),L=9,D=5.4,BLUE=0x2f4058,P=(a,b,y)=>at3(f,a,b,y);level(gnd(-2397.6,14077.5)+.35);mass(f,0,L,0,D,-2,2.5,LILY,{top:null,kind:'trim'})
 for(let [b,y,s] of [[-1.75,2.3,-1],[D+.35,2.35,1]])sheet([P(-.3,b,y),P(L+.3,b,y),P(L+.3,D/2,4.1),P(-.3,D/2,4.1)],[-f.uz*s*.42,1,f.ux*s*.42],TIN,SHEETS);for(let a of [0,L])face('trim',[P(a,0,2.5),P(a,D,2.5),P(a,D/2,3.98)],aside(f,a?1:-1),LILY)
 mass(f,0,L,-1.6,0,-2,0,LILY,{top:0xa8583f,kind:'trim'});for(let i=0;i<3;i++)box_('trim',f,2.3,-1.75-.3*i,-1,1.7,.9-.13*i,.3,0xa8583f,20);box_('trim',f,L/2,-1.72,2.14,L+.4,.16,.08,BLUE)
 for(let a of [.15,1.25,3.35,5.8,8.8]){box_('trim',f,a,-1.45,0,.24,2.3,.24,LILY);stands(f,a,-1.45,.14)}for(let [a,b] of [[.15,1.25],[3.35,8.8]]){box_('trim',f,(a+b)/2,-1.45,0,b-a,.75,.16,LILY);solid(...f.at(a,-1.45),...f.at(b,-1.45),.1)}
 sash(f,2.3,-.03,0,-1,.05,1.7,2.15,2,3,BLUE,LILY);for(let a of [5,7.4])sash(f,a,-.03,0,-1,.8,1.3,1.2,2,1,DARK,LILY);plate("FISHERMAN'S WORLD",f,6,1.2,0,-1,4.75,5,.72,'#f3efe6',0x7a3a2e);for(let s of [-1,1])box_('trim',f,6+s*2,1.25,2.9,.08,1.6,.08,0x7a3a2e);solid(...f.at(0,2.7),...f.at(L,2.7),2.6)}
// the hull stands on its side before the shop, its keel to the road: a dark round wall of planks under a red rim
const hut=()=>{let f=grid(-2396.6,14086.2,-.3,-.954),n=10,W=7,H=3.5,P=(a,b,y)=>at3(f,a,b,y),deep=t=>1.9*Math.pow(1-Math.pow(Math.abs(t*2-1),2.4),.7);level(gnd(-2397.5,14083.5)+.02)
 for(let i=0;i<n;i++){let [s,t]=[i/n,(i+1)/n],hull=(t,k)=>P(t*W,deep(t)*[.55,.94,1][k]-.4,[-.3,H*.5,H][k]);for(let k of [0,1])face('trim',[hull(s,k),hull(t,k),hull(t,k+1),hull(s,k+1)],[-f.uz,-.2,f.ux],[0x4a4038,0x5b4f44][k],21);face('trim',[hull(s,2),hull(t,2),P(t*W,-2.2,H+.25),P(s*W,-2.2,H+.25)],up,0x9d9486,21);let a=hull(s,2),b=hull(t,2);bar([a[0],a[1]+.05,a[2]],[b[0],b[1]+.05,b[2]],.16,0x8c3b2d)}
 for(let [a,s] of [[0,-1],[W,1]])face('trim',[P(a,-.4,-.3),P(a,-2.2,-.3),P(a,-2.2,H+.25),P(a,-.4,H)],aside(f,s),0x4a4038,21);face('trim',[P(0,-2.2,-.3),P(W,-2.2,-.3),P(W,-2.2,H+.25),P(0,-2.2,H+.25)],ahead(f,-1),0x4a4038,21);box_('trim',f,3.4,1.42,0,1,2,.14,0x2c2823);solid(...f.at(.9,-.6),...f.at(W-.9,-.6),1.7)}
put(-2402,14082,14,cottage);put(-2397.5,14083.5,8,hut)

// ---------------------------------------------------------------- the Woodcutters Arms and the cycle shop
const lowShops=p=>()=>{
 let f=grid(-2390.3,14102.2,0,1),P=(a,b,y)=>at3(f,a,b,y),BOTTLE=0x1f3d2c,RUST=0xb5622d;level(gnd(-2388.5,14113)+.05) // a goes south along the road, b into the buildings
 // white walls under a hipped roof that comes down over a verandah on dark green posts, and a plain gable to the road
 mass(f,.6,21.8,0,15.2,-2.5,3.9,LILY,{top:null});mass(f,10.3,24.3,15.2,24,-2.5,3.2,LILY,{top:null});hip(f,.4,22.2,-2.8,15.6,3.15,3.45,TIN,SHEETS);hipped(f,10.3,24.3,14,24,3.2,3);face('shell',[P(.4,-2.8,3.13),P(12.9,-2.8,3.13),P(12.9,0,3.13),P(.4,0,3.13)],[0,-1,0],0xd8d4c8)
 mass(f,12.9,20.3,-2.6,2,-2.5,3.5,LILY,{top:null});face('shell',[P(12.9,-2.6,3.5),P(20.3,-2.6,3.5),P(16.6,-2.6,6.3)],ahead(f,-1),LILY);for(let s of [-1,1])sheet([P(16.6+s*3.95,-2.85,3.3),P(16.6+s*3.95,6,3.3),P(16.6,6,6.35),P(16.6,-2.85,6.35)],[f.ux*s*.76,1,f.uz*s*.76],TIN,SHEETS)
 for(let s of [-1,1])bar(P(16.6+s*4,-2.88,3.28),P(16.6,-2.88,6.37),.16,0xf3f1ea);sash(f,16.6,-2.62,0,-1,5.3,.42,.55,1,3,0x6b6f70,LILY)
 sash(f,19,-2.62,0,-1,.55,1.7,1.7,2,1,0xf1eee6,0xf1eee6);sash(f,16.9,-2.62,0,-1,.02,1.1,2.15,1,1,0x55636b,LILY);for(let s of [-1,1])box_('trim',f,16.9+s*.95,-2.65,.05,.62,2.1,.07,0x8b979c);sash(f,14.6,-2.62,0,-1,.4,2,1.85,2,1,DARK,0xf1eee6);label('SPIRIT',f,16.6,-2.6,0,-1,3.55,2.7,.62,'#7f8583')
 for(let a of [1.1,4.8,8.6,12.4]){box_('trim',f,a,-2.55,-1.5,.15,4.6,.15,BOTTLE);stands(f,a,-2.55,.1)}box_('trim',f,6.8,-2.55,2.85,11.6,.22,.1,BOTTLE);plate('WOODCUTTERS ARMS',f,7.8,-2.86,0,-1,3.42,4.65,.5,'#e0c46a',BOTTLE)
 sash(f,10.9,-.03,0,-1,.5,1.8,1.9,2,2,0xc0461f,0xc0461f);sash(f,8.6,-.03,0,-1,.05,1.5,2.35,2,2,0xc0461f,LILY);for(let a of [6,3])sash(f,a,-.03,0,-1,.5,2.2,1.9,3,2,BOTTLE,LILY);for(let a of [2.4,5.2]){box_('trim',f,a,-1.5,.7,1.1,.06,.8,0x5d4632);box_('trim',f,a,-1.5,-.5,.1,1.2,.1,0x3a3d40);for(let s of [-.8,.8])box_('trim',f,a+s,-1.5,-.4,.4,.85,.4,0x4a3a2c)}
 {let [x,z]=f.at(6.2,6.4);turned('trim',x,z,[[.28,5.4],[.28,7.05],[.5,7.05],[.5,7.35],[.3,7.55],[0,7.55]],10,0x8d9396)}
 for(let a of [12.6,17.3,22])pane(f,a,24,1,.9,1.8,1.4,2)
 // the cycle shop: white posts along the pavement, orange-brown frames with arched heads behind them, a hipped end to the south
 // and a gable with a red edge to the north
 let N0=35,S0=49.4,Y1=3.33,R=6.4;mass(f,N0,S0,0,8,-2.5,Y1,0x4a5753,{top:null});mass(f,25.2,46,8,25,-2.5,3,0xd9d2c4,{top:null});hipped(f,25.2,46,7,25,3,3.4)
 hip(f,N0-.3,S0+.5,-2.6,8.4,Y1,R-Y1,TIN,SHEETS,.05,5.4,LILY);face('shell',[P(N0-.3,-2.6,Y1-.02),P(S0+.5,-2.6,Y1-.02),P(S0+.5,0,Y1-.02),P(N0-.3,0,Y1-.02)],[0,-1,0],0xcfc9bc);for(let [b,s] of [[-2.7,1],[8.5,-1]])bar(P(N0-.36,b,Y1-.06),P(N0-.36,2.9,R+.06),.26,0x9c2f27)
 box_('trim',f,42.2,-2.35,Y1-.3,14.6,.28,.12,WHITE);for(let a of [N0+.1,36.1,38.2,40.4,42.8,45.3,47.4,S0-.1]){box_('trim',f,a,-2.3,-1.5,.18,4.6,.18,WHITE);stands(f,a,-2.3,.12)}
 for(let i=0;i<5;i++){let a=36.4+2.4*i,w=2.15;opening(...f.at(a,-.03),.05,w-.2,2.7,f.uz,-f.ux,RUST,{round:true,nxw:i%2?2:3,nyw:3,bar:RUST,rim:.12});box_('trim',f,a+w/2+.12,-.06,-1,.14,4.2,.12,RUST)}
 box_('trim',f,48.4,-2.32,-1.5,1.9,4.7,.1,0x4a5753);plate('CYCLES',f,43.6,-1.5,0,-1,4.35,2.6,.36,'#e8ebec',0x59636a)
 for(let i=0;i<4;i++)pane(f,28+5*i,25,1,.7,2.4,1.7,2);for(let b of [12,17,21])sash(f,25.18,b,-1,0,.8,2,1.6,2,1,0x3a3f42,0xd9d2c4)}
// a bicycle in the rack: two thin wheels, a frame and handlebars
function bicycle(x,z,r,colour){let f=grid(x,z,sin(r),cos(r));level(gnd(x,z)+.02);let P=(a,y)=>at3(f,a,0,y)
 for(let a of [-.52,.52])for(let k=0;k<8;k++){let t=k*PI/4,u=t+PI/4;bar(P(a+.33*cos(t),.34+.33*sin(t)),P(a+.33*cos(u),.34+.33*sin(u)),.035,0x1b1c1e)}
 for(let [p,q] of [[[-.52,.34],[-.12,.32]],[[-.12,.32],[.34,.78]],[[-.22,.8],[.34,.78]],[[-.12,.32],[-.24,.92]],[[.52,.34],[.32,.98]],[[-.52,.34],[-.22,.8]]])bar(P(...p),P(...q),.04,colour);box_('trim',f,-.25,0,.92,.24,.05,.12,0x1b1c1e);box_('trim',f,.32,0,.98,.05,.04,.5,0x1b1c1e)}
put(-2387,14139,9,()=>{for(let i=0;i<7;i++){let z=14135.4+.62*i;bicycle(-2385.9-.02*i,z,1.35+.12*hash(i,3),[0x2b6cb0,0xb4362b,0x22262a,0xd9d7d0,0x2f7d5a][i%5])}for(let i=0;i<3;i++)bicycle(-2386.6,14144.6+1.1*i,.1+.2*i,[0x22262a,0xb4362b,0x5b6063][i]);let f=grid(-2385.9,14137.3,0,1);level(gnd(-2385.9,14137.3));for(let a of [-2.2,2.2])box_('trim',f,a,.1,-.2,.05,.9,.05,0x9aa0a3);box_('trim',f,0,.1,.62,4.4,.05,.05,0x9aa0a3);stands(f,-2.2,.1,.1,2.2,.1)})
// green posts with a dark board hanging from an arm, and boards that stand on the pavement
const hanger=(x,z,t,c=0x2b3331,ink='#e9e6dc',h=2.9)=>put(x,z,2,()=>{let f=grid(x,z,.2,.98);level(gnd(x,z));for(let s of [-1,1]){box_('trim',f,s*.62,0,-.3,.07,h+.35,.07,0x1f4a39);stands(f,s*.62,0,.06)}box_('trim',f,0,0,h,1.35,.06,.06,0x1f4a39);plate(t,f,0,0,0,-1,h-.42,1.05,.56,ink,c,true)})
for(let q of [[-2387.4,14135.9,'BREAD'],[-2387.9,14132.6,'SEWING'],[-2388.4,14128.9,'CERAMICS'],[-2383.8,14151.9,'WELCOME',0xe9efe9,'#2f6f64'],[-2379.9,14169.4,'PHYSIO',0xf1f1ec,'#33403c',2.6]])hanger(...q)
const easel=(x,z,r,c,t)=>put(x,z,1.5,()=>{let f=grid(x,z,sin(r),cos(r)),P=(a,b,y)=>at3(f,a,b,y);level(gnd(x,z)+.02);for(let s of [-1,1]){let q=[P(-.32,s*.3,0),P(.32,s*.3,0),P(.32,s*.02,1.05),P(-.32,s*.02,1.05)],n=ahead(f,s);n[1]=.28;face('trim',q,n,0x9a7146);face('trim',q.map(v=>[v[0]-n[0]*.01,v[1],v[2]-n[2]*.01]),n.map(v=>-v),0x7d5a36);let i=[P(-.27,s*.285,.1),P(.27,s*.285,.1),P(.27,s*.045,.97),P(-.27,s*.045,.97)].map(v=>[v[0]+n[0]*.012,v[1]+.004,v[2]+n[2]*.012]);face('trim',i,n,c)}stands(f,0,0,.25)})
easel(-2382,14140.7,.35,0x23282b);easel(-2381.9,14137.5,.2,0x23282b)

// ---------------------------------------------------------------- two gables of grey-brown roughcast with white corner stones
const twoGables=p=>()=>{
 let f=grid(-2387,14155.5,.306,.952),L=21.2,P=(a,b,y)=>at3(f,a,b,y),ROUGH=0x857a70,EDGE=0x5f564f,RUST=0x9a4a22;level(Math.max(gnd(...f.at(0,-1)),gnd(...f.at(L,-1)))+.05)
 shell(p,-3,3.1,0xe9e5da,8);hip(f,1.3,L-.1,-.1,14.4,3.3,4,TIN,SHEETS);hipped(f,3,16,12,30,3,3.2);box_('shell',f,6.8,8.5,5.6,1.1,2.8,.9,LILY);box_('shell',f,6.8,8.5,8.4,1.3,.22,1.1,LILY)
 let outline=t=>{t=Math.abs(t);return t<.27?5.56+.8*Math.sqrt(1-(t/.27)**2):t<.62?4.95+.61*(1-Math.sin((t-.27)/.35*PI/2)):t<.68?4.45:4.25+.62*Math.sqrt(Math.max(0,1-((t-.84)/.16)**2))}
 for(let [a0,a1] of [[1.23,6.58],[16.04,L]]){let c=(a0+a1)/2,w=a1-a0,n=36,x=i=>c+(i/n-.5)*w,top=i=>outline(i/n*2-1)
  for(let i=0;i<n;i++){for(let [b,s] of [[-.6,-1],[-.2,1]])face('shell',[P(x(i),b,-1.5),P(x(i+1),b,-1.5),P(x(i+1),b,top(i+1)),P(x(i),b,top(i))],ahead(f,s),ROUGH);let k=(top(i+1)-top(i))/(w/n)
   face('shell',[P(x(i),-.74,top(i)+.05),P(x(i+1),-.74,top(i+1)+.05),P(x(i+1),-.1,top(i+1)+.05),P(x(i),-.1,top(i)+.05)],[-k*f.ux,1,-k*f.uz],0x6d635b);face('trim',[P(x(i),-.72,top(i)-.17),P(x(i+1),-.72,top(i+1)-.17),P(x(i+1),-.72,top(i+1)+.06),P(x(i),-.72,top(i)+.06)],ahead(f,-1),EDGE)}
  for(let s of [-1,1]){face('shell',[P(c+s*w/2,-.6,-1.5),P(c+s*w/2,.2,-1.5),P(c+s*w/2,.2,4.3),P(c+s*w/2,-.6,4.3)],aside(f,s),ROUGH);for(let i=0;i<13;i++)box_('trim',f,c+s*(w/2-(i%2?.13:.21)),-.57,.02+.31*i,i%2?.3:.46,.31,.12,0xf3f1ea)}
  box_('trim',f,c,-.64,4.02,w+.1,.13,.12,EDGE);disc(f,c,-.62,-1,5.35,.38,0xd9d2c4);disc(f,c,-.63,-1,5.35,.27,0x2b2d2f);sash(f,c,-.62,0,-1,1,1.85,1.95,3,3,RUST,0xf3f1ea)}
 // dark glass and brown doors between them, behind white posts and under a lean-to roof
 let a0=6.6,a1=16.02;sheet([P(a0-.1,-1.9,2.88),P(a1+.1,-1.9,2.88),P(a1+.1,.5,3.75),P(a0-.1,.5,3.75)],[f.uz*.36,1,-f.ux*.36],TIN,SHEETS,0xd8d2c4);box_('trim',f,(a0+a1)/2,-1.82,2.68,a1-a0+.1,.22,.12,WHITE)
 mass(f,a0,a1,-.7,.2,-1.5,2.9,0xd9d4c8,{top:null});box_('trim',f,(a0+a1)/2,-.74,-1,a1-a0,1.6,.08,0x6b4c3a);for(let i=0;i<=4;i++){let a=a0+.2+(a1-a0-.4)*i/4;box_('trim',f,a,-1.72,-1.5,.34,4.4,.3,WHITE);stands(f,a,-1.72,.2);if(i<4){let m=a+(a1-a0-.4)/8;i===1||i===2?sash(f,m,-.76,0,-1,.03,1.7,2.4,2,2,RUST,RUST):sash(f,m,-.76,0,-1,.62,1.9,1.9,2,1,DARK,0xe9e5da)}}
 // the small brown side wing towards the cycle shop
 mass(f,-1.6,1.2,.8,6,-1.5,2.7,0x6f6056,{top:null});sheet([P(-1.8,.5,2.6),P(1.3,.5,2.6),P(1.3,4,3.6),P(-1.8,4,3.6)],[f.uz*.3,1,-f.ux*.3],TIN,SHEETS);sash(f,-.2,.78,0,-1,.9,1.3,1.4,2,2,RUST,0xe9e5da)}
// between the cycle shop and the gables: a dark wall with planters, red steps and a white board
put(-2387,14154,6,()=>{let f=grid(-2388,14152.2,.29,.957);level(gnd(-2387,14153.6)+.04);box_('trim',f,1.5,1.2,-1,3.1,3.2,.2,0x3f4a52);solid(...f.at(0,1.2),...f.at(3,1.2),.15);for(let i=0;i<3;i++)box_('trim',f,1.5,.75-.3*i,-.8,1.7,1.32-.17*i,.3,0x8a3f33);plate('WELCOME',f,1.5,1.06,0,-1,1.75,1.5,.6,'#2c7a78',0xf1f1ec)
 for(let a of [-.1,2.9]){box_('trim',f,a,.5,-.4,.62,1,.5,0x2c3236);stands(f,a,.5,.3);bush(...f.at(a,.5),.8,1.1)}})

// ---------------------------------------------------------------- number 29: a long white house behind iron lace
const lace=p=>()=>{
 let {f,long:L,deep}=front(p,.83,-.55),P=(a,b,y)=>at3(f,a,b,y),b0=2.8,IRON=0x1d2622,FRAME=0x4a2a1c;level(ground(f,L,2)+.35);mass(f,0,L,b0,Math.min(deep,13),-3,3.1,LILY,{top:null});hip(f,-.3,L+.3,b0-.2,Math.min(deep,13)+.3,3.1,2.4,TIN,SHEETS)
 mass(f,0,L,0,b0,-3,.0,0x9a5a44,{type:20,top:0xb0674c});sheet([P(-.3,-.15,2.55),P(L+.3,-.15,2.55),P(L+.3,b0,3.1),P(-.3,b0,3.1)],[f.uz*.2,1,-f.ux*.2],TIN,SHEETS);box_('trim',f,L/2,-.12,2.42,L+.5,.14,.05,0xe9e9e4)
 let n=Math.round(L/3.7);for(let i=0;i<=n;i++){let a=.1+(L-.2)*i/n;for(let o of [-.13,.13]){box_('trim',f,a+o,.1,0,.07,2.5,.07,IRON)}stands(f,a,.1,.12);for(let s of [-1,1])for(let k=1;k<6;k++)if((i>0||s>0)&&(i<n||s<0)){box_('trim',f,a+s*(.1+k*.15),.1,2.46-.55/k,.15,.09,.05,IRON);box_('trim',f,a+s*(.1+k*.15),.1,2.38,.16,.06,.05,IRON)}
  if(i<n){let m=a+(L-.2)/n/2;if(i%2){opening(...f.at(m,b0-.02),0,1.3,2.5,f.uz,-f.ux,LILY,{round:true,nxw:2,nyw:3,bar:FRAME,rim:.1})}else sash(f,m,b0-.03,0,-1,.8,1.3,1.4,3,3,FRAME,LILY)}}
 // pots, white planters, two benches, and a white picket rail at the end by the drive
 for(let [t,c,s] of [[.1,0xb8643f,.22],[.38,0xb8643f,.24],[.47,0xe9e8e2,.3],[.86,0x9a5c3f,.26]]){let [x,z]=f.at(L*t,.5);turned('trim',x,z,[[s,0],[s*1.35,s*2.1]],8,c);bush(...f.at(L*t,.5),.9,1.25,LEAF)}
 for(let t of [.24,.62]){box_('trim',f,L*t,b0-.5,.4,1.4,.07,.45,0x7a4d30);box_('trim',f,L*t,b0-.28,.5,1.4,.5,.06,0x7a4d30);for(let s of [-.6,.6])box_('trim',f,L*t+s,b0-.5,0,.07,.42,.42,0x4a3020)}
 rail(f,L-3.6,-.02,L-.05,-.02,0,0xf1f0ea,.95);rail(f,L-.03,.05,L-.03,b0-.2,0,0xf1f0ea,.95)}
// the dark rail in front of its garden, open where the path goes in, and the board with the names
const garden29=[[[-2329.3,14250.6],[-2328.6,14248.8],[-2332.2,14243.6]],[[-2333.1,14242.3],[-2337.5,14235.9],[-2339.9,14237.2]]]
for(let l of garden29)pairs(l,(a,b)=>{let n=Math.max(1,Math.round(K.span(a,b)/1.9));for(let y of [.32,.66])K.strip(a,b,y,y+.12,.07,C3(0x33271f),8);for(let i=0;i<=n;i++){let [x,z]=K.mix(a,b,i/n);level(gnd(x,z));box_('trim',grid(x,z,1,0),0,0,-.3,.14,1.15,.14,0x2b211b)}solid(...a,...b,.08,true)})
put(-2333.6,14239.6,3,()=>{let f=grid(-2333.4,14239.4,.56,.83);level(gnd(-2333.4,14239.4));for(let a of [-.5,.5]){box_('trim',f,a,0,-.3,.09,3.1,.09,0x2f6b3f);stands(f,a,0,.07)}box_('trim',f,0,0,2.5,1.1,.5,.07,0x2f6b3f);label('NUMBER 29',f,0,-.036,0,-1,2.75,.95,.26,'#f1efe6');label('NUMBER 29',f,0,.036,0,1,2.75,.95,.26,'#f1efe6');for(let i=0;i<4;i++)plate(['GIFTS','COFFEE','ESTATE AGENT','WINE'][i],f,0,0,0,-1,2.24-.42*i,.92,.36,'#33403c',i===3?0xcdb98c:0xf1f1ec,true)})
put(-2331,14245,5,()=>{for(let i=0;i<6;i++){let t=i/5;bush(-2329.6-4.6*t-.5*hash(i,3),14248.2-6.4*t,.9+.4*hash(i,7),.6+.3*hash(3,i),LEAF)}})
// a low house of white and red walls behind a palisade next to it
const redHouse=p=>()=>{let {f,long:L,deep:D}=front(p,.83,-.55);level(ground(f,L,D)+.05);mass(f,0,L,0,D,-2,2.9,LILY,{top:0xb9bab6});box_('shell',f,L*.3,-.04,0,L*.5,2.9,.1,0xa83a2c);sash(f,L*.75,-.04,0,-1,.9,1.2,1.2,2,1,DARK,LILY)}

// ---------------------------------------------------------------- what the other buildings look like
// [middle of the outline, floors, wall, roof (null: flat), colour of a flat roof, front, more]
const shop={look:'late',flat:true,rails:0,high:3.9,bay:3.4,frac:.4,kind:1,faces:()=>true}
SEEN.push(
 [-2521,14069,2,0xeeece6,null,0xb9bab6,{...shop,frac:.72,board:0x3c5560,shops:['Supermarket','Clothing','Bank','Pharmacy','Phones','Stationery']}],
 [-2479,14157,1,0xf0eee8,null,0xf2f2ee,{...shop,high:6.4,frac:.2,board:0x2f4f7c,shops:['Pick n Pay','Pick n Pay','Pick n Pay Clothing']}],
 [-2424,14263,1,0xe7e1d3,null,0x74797c,{...shop,high:6,frac:.2,board:0x2b7f7a,shops:['Checkers','Checkers','PEP','Capitec Bank']}],
 [-2492,14235,1,0xd9cdb4,null,0xc9c9c4,{look:'late',flat:true,rails:0,high:4.2,kind:1,frac:.5,shops:false}],
 [-2225,14110,2,0xeccfa4,null,0x7f8f7c,{look:'main',flat:true,high:3.5,trim:0xf0e2c6,bay:3.1,frac:.38,kind:1,shops:false}],
 [-2339.2,14152.8,3,0xf2f1ec,null,0xb9bab6,{look:'flats',flat:true,floors:3,kind:1,trim:0xffffff,shops:false}],
 [-2314.9,14186.5,3,0xf2f1ec,null,0xb9bab6,{look:'flats',flat:true,floors:3,kind:1,trim:0xffffff,shops:false}],
 [-2305,14214,2,0xe9e0c4,0x6b5038,null,{look:'house',flat:false,shops:false}],
 [-2279,14244,1,0xeadfc2,0x6b5038,null,{look:'house',flat:false,shops:false}],
 [-2254,14264,2,0xeadfc2,0x6b5038,null,{look:'house',flat:false,shops:false}],
 [-2682,12588,1,WHITE,0x6a6f72,null,{look:'church',flat:false,shops:false},'church'])
// the stoeps in front of the flats: white walls under white pointed sunroofs
const sunroofs=p=>()=>{level(gnd(-2348,14174)+.1);shell(p,-2,2.5,LILY,8,0xdcdcd6);for(let [x,z] of [[-2351.6,14169],[-2348.6,14172.6],[-2345.4,14171.4]]){turned('shell',x,z,[[2.5,2.55],[2.5,2.75],[0,3.9]],4,0xf6f5f0,8,PI/4)}}
DRAWN.push([-2337.6,14178.5,p=>gatehouse(p)],[-2347.6,14170,sunroofs],[-2417,14032,mainstream],[-2418.7,14075,bikeShop],[-2403,14128,lowShops],[-2396,14170,twoGables],[-2337,14250,lace],[-2315.8,14266.9,redHouse])
// names on the wall: [text, x, z, the way it looks, height above the ground, width, height of the letters, ink, board]
NAMES.push(['HOUT BAY MANOR',-2233,14099,-.848,.53,6.3,6,.5,'#3a3f45'])

// ---------------------------------------------------------------- along the road, from the circle to number 29
// the circle: flat red-brown stones round a cushion of low green with yellow and orange flowers, pale rocks, aloes and an aloe tree
const RING=[-2365.7,13958.2]
put(...RING,14,()=>{let [x,z]=RING,round=(t,k,r0,r1)=>{let r=Math.sqrt(r0*r0+(r1*r1-r0*r0)*k),a=2*PI*(t*7.618%1);return [x+r*cos(a),z+r*sin(a)]};level(gnd(x,z))
 let q=(r,i)=>[x+r*cos(i*PI/16),z+r*sin(i*PI/16)];turned('trim',x,z,[[8.66,.02],[8.62,.2]],32,0x9a6a56);for(let i=0;i<32;i++)face('trim',[[8.62,i,.2],[8.62,i+1,.2],[6.75,i+1,.25],[6.75,i,.25]].map(([r,i,y])=>{let [u,v]=q(r,i);return at3(grid(u,v,1,0),0,0,y)}),up,[0x8f7064,0x9a7b6d,0x866659][i%3],25);turned('trim',x,z,[[6.7,.2],[6.2,.36],[4,.52],[0,.64]],28,0x94a24c,18)
 for(let i=0;i<46;i++){let a=i*2*PI/46,s=.17+.1*hash(i,3);turned('trim',x+6.72*cos(a),z+6.72*sin(a),[[s,.1],[s*1.05,.3],[s*.6,.36+.12*hash(3,i)],[0,.4+.1*hash(3,i)]],5,[0xa06a55,0xb98a70,0x8d6552][i%3],8,a*3)}
 cover(190,(t,k)=>round(t,k,.8,6.35),1.05,.3,green([1.5,1.3,.62],[1.25,1.16,.52],[1.75,1.42,.7],[1.1,1,.46]),.38);cover(70,(t,k)=>round(t+.13,k,1.6,6.1),.34,.2,green([3.4,1.9,.5],[3.4,1.15,.4],[3,2.1,.7]),.62)
 for(let [a,b,r,h] of [[-1.9,.5,.8,.62],[-.6,1.1,.55,.5],[.5,.4,.75,.7],[1.6,.9,.5,.4],[-1.1,-.6,.5,.75],[.9,-.7,.45,.5],[2.3,.2,.6,.45],[-.1,.1,.6,.85],[-2.5,-.4,.4,.35]])rock(x+a,z+b,r,h,hash(a,b)>.5?0xc8c2b6:0xb3a999,.45)
 for(let [a,b,r] of [[-1.5,1.3,.62],[-.2,1.6,.6],[-2.4,.9,.5],[1.1,1.5,.5],[-1.3,-1.2,.55]])rosette(x+a,z+b,.55,r,0x9a5a45,{n:12});for(let [a,b,r] of [[.2,-1.3,.6],[-.9,.3,.55]])rosette(x+a,z+b,.6,r,0x7f9a63,{n:12,lift:.9});for(let [a,b] of [[1.5,-1.2],[2.1,-.5]])bush(x+a,z+b,1.3,1.1,LEAF)
 // the aloe tree: a stem that leans a little and forks, with a head of hanging leaves on each arm
 let Y=gnd(x,z),stem=(p,q,w)=>{let r=(a,b,y)=>[x+a,Y+y,z+b];bar(r(...p),r(...q),w,0x9c9383);bar(r(...p),r(...q),w*.86,0x8d8474)};stem([1.1,.1,.3],[1,.05,1.7],.26);stem([1,.05,1.6],[1.25,0,2.8],.2)
 for(let [a,b,y] of [[2,.3,3.6],[1.1,-.7,3.9],[.5,.3,3.4],[1.4,.8,3.7],[1.3,.1,4.1]]){stem([1.24,0,2.7],[a,b,y],.12);rosette(x+a,z+b,y,.62,0x7c8d5a,{n:12,lift:.45,bend:1.1,wide:.1})}furniture.push([x+1.1,z+.1,x+1.1,z+.1,.16,false])})
// the island west of it: gravel with rocks and small succulents
put(-2391,13951.5,9,()=>{for(let i=0;i<9;i++){let [x,z]=[-2385.6-1.45*i,13951.8+.9*Math.sin(i*2.1)];if(roadAt(x,z)[0]<.4)continue;rock(x,z,.25+.3*hash(i,4),.2+.3*hash(4,i),0xb9aa95,.1);if(i%2)rosette(x+.6,z-.3,.12,.34,0x8fa06a)}cover(16,(t,k)=>[-2386-11*t,13951+2*k],.6,.24,[0x8fa35a,0xa7a662,0x9a7a52],.05)})

// ------------------------------------------------ the old trees over the avenue, from the circle to Mainstream and by the bridge
const OLD={bark:0xa39585},GUM={bark:0xcbbfae,leaf:OLIVE.map(c=>c.clone().multiplyScalar(.8)),limbs:9,round:.62}
for(let q of [[-2353,13981.4,12.5,14,.36],[-2352.8,13995.7,13.5,15,.36],[-2352.9,14014.4,15,18,.33,{thick:.95}],[-2353,14028.8,14,16,.36],[-2378.2,13987,13,14,.36],[-2380,13996.4,13,15,.36],[-2372.9,14032.1,14,15.5,.35],[-2374.7,14040.5,13,14,.36]])big(...q.slice(0,4),.4,{...OLD,...q[5]})
big(-2382.4,14010,29,19,.42,{...GUM,thick:.95});big(-2380.4,14078,28,24,.36,{...GUM,thick:.95});big(-2390.5,14094.5,12,11,.3,{leaf:OLIVE});big(-2397.5,14090.5,13,11,.28,{leaf:OLIVE});norfolk(-2404,14083,31,14)
// the very big one stands in a bed of earth edged with white stones
put(-2352.9,14014.4,4,()=>{for(let [p,q] of [[[-2354.3,14012.2],[-2351.2,14012.2]],[[-2351.2,14012.2],[-2351.2,14016.8]],[[-2351.2,14016.8],[-2354.3,14016.8]]])K.strip(p,q,-.1,.05,.14,C3(0xdedbd2),8)})
// a palisade behind them, from the shopping centre along the path and round its meadow
pairs([[-2391.6,14007.7],[-2387.2,13999.3],[-2400,13984],[-2412,13969.5],[-2422,13958.6],[-2432,13957],[-2440,13975],[-2444,14010],[-2443.2,14049]],(a,b,k)=>K.stretch(a,b,'bars',{h:1.55,col:0xa7b0a4,foot:0,step:4}))
// fourteen thin trees on the grass south-west of the circle
for(let [x,z] of [[-2384,13974.8],[-2384.9,13976.2],[-2386.2,13973.1],[-2385,13971],[-2387.8,13973],[-2389,13969.3],[-2390.6,13970.4],[-2394.1,13968.6],[-2390.9,13966.7],[-2393.4,13966.2],[-2397.8,13965.2],[-2395.5,13964.1],[-2399,13962.6],[-2402,13961.4]])big(x,z,8+2*hash(x,z),5.4+1.4*hash(z,x),.3,{...OLD,limbs:5,twigs:2,thick:.3,clump:.8})
// the park north of the circle, and the village green: old trees, a stone pine, round dark evergreens and a date palm
for(let q of [[-2355.7,13892.5,11,14],[-2355,13906,13,13.5],[-2342.6,13898.3,6,8.5],[-2337.2,13920.5,7,9],[-2347,13913,12,13],[-2377.7,13897.9,5.5,7],[-2386.8,13892.5,10,13],[-2381.6,13848,11,13],[-2380.8,13856,9,9]])big(...q,.36,OLD)
plain(CITY.kinds.PINE,[-2356.2,13923.5,14,12.5],[-2350.5,13852.5,14,13],[-2341.5,13872,13,21],[-2349,13834,16,16]);plain(CITY.kinds.OPEN,[-2416.5,13703,17,11],[-2409,13716,16,11])
for(let q of [[-2336,13977,6.8,13.5],[-2340.5,13995.5,7.5,10],[-2322.5,14011.5,9,12],[-2325,14003,7,8],[-2311.5,14012.5,6,7],[-2322,14035,10,13],[-2312.5,14036,10.5,13],[-2337,14036.5,7,8],[-2327,14046,6,6.5]])big(...q,.24,{leaf:DEEP,round:.85,clump:.85})
plain(1,[-2303.5,14030,11,7],[-2331,14183.8,13,4.8])
for(let q of [[-2397,14131,9,10.5]])big(...q,.24,{leaf:DEEP,round:.9,clump:.85})
// white concrete posts along the green, a low mesh between them beside Main Road, open where the paths come in
const POSTS=[[[-2349.6,13976.4],[-2346.8,13972.2],[-2342,13969.8],[-2336,13969],[-2330,13969.6],[-2325,13972],[-2321.6,13976],[-2319.6,13981]],[[-2319.6,13981],[-2314.4,13998],[-2310.6,14009.4]],[[-2350.6,13979.2],[-2350.4,13994],[-2350,14010],[-2349.7,14026.4]],[[-2349.7,14028.8],[-2349.9,14040],[-2350.2,14047.6]],[[-2350.4,14053.6],[-2350.9,14060.4],[-2352.4,14068],[-2355,14076.4],[-2357.3,14081.2]]]
POSTS.forEach((l,j)=>pairs(l,(a,b)=>{let n=Math.max(1,Math.round(K.span(a,b)/(j<2?2.3:1.65)));for(let i=0;i<=n;i++){let [x,z]=K.mix(a,b,i/n);level(gnd(x,z));box_('trim',grid(x,z,1,0),0,0,-.3,.15,1.2,.15,0xe9e7df);furniture.push([x,z,x,z,.1,false])}if(j>1){for(let i=0;i<n;i++)K.strip(K.mix(a,b,i/n),K.mix(a,b,(i+1)/n),.06,.6,.01,C3(0x8b9499),22,{kind:'rail'});solid(...a,...b,.05,true)}}))
// benches, a steel bin and a bus stop behind them
const bench=(x,z,r,c=0x6b5a48)=>put(x,z,2,()=>{let f=grid(x,z,cos(r),-sin(r));level(gnd(x,z));for(let i=0;i<3;i++)box_('trim',f,0,.12*i,.42,1.7,.05,.1,c);for(let i=0;i<3;i++)box_('trim',f,0,.34+.03*i,.56+.13*i,1.7,.1,.04,c);for(let s of [-.7,.7]){box_('trim',f,s,.12,-.1,.07,.52,.4,0x3a3d3c);box_('trim',f,s,.38,.4,.06,.5,.06,0x3a3d3c)}stands(f,-.7,.2,.25,.7,.2)})
bench(-2347.8,14021.2,-PI/2);bench(-2347.6,14033.4,-PI/2);bench(-2347.9,14003,-PI/2);bench(-2353.4,13894.6,PI/2)
put(-2345.4,14024.8,1.5,()=>{level(gnd(-2345.4,14024.8));turned('trim',-2345.4,14024.8,[[.28,0],[.3,.8],[.32,.84],[0,.84]],10,0x9aa0a2);furniture.push([-2345.4,14024.8,-2345.4,14024.8,.3,false])})
put(-2349.6,14050.6,4,()=>{let f=grid(-2349.4,14050.6,0,1);level(gnd(-2350,14050.6)+.05);for(let a of [-1.7,1.7])for(let b of [-.75,.75]){box_('trim',f,a,b,-.3,.08,2.6,.08,0x4a5257);stands(f,a,b,.08)}box_('trim',f,0,0,2.26,3.9,.1,1.95,0x8d9497);box_('trim',f,0,-.72,.1,3.3,2,.04,0x39434a);solid(...f.at(-1.6,-.72),...f.at(1.6,-.72),.08);box_('trim',f,0,-.35,.42,2.6,.06,.36,0x6b5a48)})
// poles with two crossbars and their wires along the green
const LINE9=[[-2350.4,13978.6],[-2349.2,14005.7],[-2346.6,14031],[-2344.4,14056.4]]
LINE9.forEach(([x,z],i)=>{put(x,z,45,()=>{let f=grid(x,z,1,0);level(gnd(x,z));let [X,Z]=f.at(0,0);turned('trim',X,Z,[[.13,-.3],[.09,8.6],[0,8.65]],8,0x8f8a80);for(let y of [7.5,8.2])box_('trim',f,0,0,y,1.7,.1,.09,0x6b5f52);furniture.push([x,z,x,z,.13,false])
  if(i<LINE9.length-1){let [u,v]=LINE9[i+1],n=6;for(let y of [7.62,8.32])for(let o of [-.75,0,.75])for(let k=0;k<n;k++){let P=t=>[x+(u-x)*t+o,gnd(x,z)+(gnd(u,v)-gnd(x,z))*t+y-2*t*(1-t),z+(v-z)*t];bar(P(k/n),P((k+1)/n),.016,0x2b2d2e)}}})})
// the grass with the outdoor gym, and two white pillars where Baviaanskloof Road begins
for(let [x,z] of [[-2348.4,13865.4],[-2347.4,13875.6]])put(x,z,4,()=>{level(gnd(x,z));let f=grid(x,z,1,0),s=x<-2348?-1:1;box_('trim',f,0,0,-.4,.62,2.8,.62,0xf1efe8);box_('trim',f,0,0,2.4,.78,.14,.78,0xf6f5f0);stands(f,0,0,.34);for(let i=0;i<4;i++){box_('trim',f,.1,s*(.5+.32*i),-.4,.4,2.1-.38*i,.34,0xf1efe8)}stands(f,0,0,.25,.1,s*1.6)})
for(let [x,z,k] of [[-2353.4,13838,0],[-2353.2,13843.4,1],[-2352.6,13849.6,2],[-2352.3,13854.6,1]])put(x,z,2.5,()=>{let f=grid(x,z,0,1),B=0x2f5a6b,O=0xd8582f;level(gnd(x,z));box_('trim',f,0,0,-.2,.12,2.1,.12,B);stands(f,0,0,.1);for(let s of [-1,1]){box_('trim',f,s*.55,0,.35,.06,1.1+.3*k,.06,O);box_('trim',f,s*.3,0,1.2+.2*k,.55,.06,.06,O);box_('trim',f,s*.55,.25,.35,.3,.05,.5,O)}stands(f,-.55,0,.12,.55,0)})
// signs. A direction board on two posts looks towards (na,nb) of its frame; lines: [text, height, size]
const direct=(x,z,ux,uz,w,h,y,colour,lines,n=1)=>put(x,z,Math.max(4,w),()=>{let f=grid(x,z,ux,uz);level(gnd(x,z));for(let a of [-w*.32,w*.32]){box_('trim',f,a,.08*n,-.4,.12,y+h+.3,.09,0x8f979b);stands(f,a,.08*n,.09)}box_('trim',f,0,0,y,w,h,.05,0xf4f4f0);let P=(a,q)=>at3(f,a,-.032*n,y+q);face('trim',[P(-w/2+.05,.05),P(w/2-.05,.05),P(w/2-.05,h-.05),P(-w/2+.05,h-.05)],ahead(f,-n),colour);for(let [t,q,s,a=0,ink='#f4f4f0'] of lines)label(t,f,a,-.03*n,0,-n,y+q,Math.min(w*.9,t.length*s*.62),s,ink)})
direct(-2356.8,13869,1,0,5,2.35,2.97,0x0f7a4f,[["CHAPMAN'S PEAK",1.95,.34],['NOORDHOEK',1.45,.34],['FISH HOEK',1.02,.34],['HOUT BAY',.42,.32]])
direct(-2356.7,13905.4,1,0,3.2,1.6,2.1,0x0f7a4f,[["CHAPMAN'S PEAK",1.15,.29],['BEACH',.5,.28]]);direct(-2380.7,14094.6,-1,0,3.6,1.6,2.42,0x0f7a4f,[['CAMPS BAY',1.2,.28,.4],['CAPE TOWN',.84,.28,.4],['HOUT BAY',.3,.26,.2]]);direct(-2380.9,14094.5,-1,0,1.45,1.3,1.05,0xf3f3ee,[['FREE PARKING',1,.16,0,'#24407c'],['MAINSTREAM',.45,.17,0,'#24407c']])
direct(-2389.6,14091.6,-1,0,3.7,1.7,2.5,0xf3f3ee,[['PICK N PAY',1.05,.6,0,'#24407c'],['AT MAINSTREAM',.38,.24,0,'#a8322b']])
direct(-2391.5,13925,-.5,.866,3.5,1,3,0x0f7a4f,[['WORLD OF BIRDS',.62,.26],['HARBOUR',.24,.26]]);direct(-2381.6,13911.3,-.5,.866,2.7,1.15,2.6,0x7a2f25,[['HOUT BAY',.72,.26],['HERITAGE TRAIL',.3,.22]])
put(-2360.2,13868.7,2,()=>{let f=grid(-2360.2,13868.7,0,-1);level(gnd(-2360.2,13868.7));box_('trim',f,0,.05,-.3,.07,3.3,.07,0x8c9194);stands(f,0,.05,.06);plate('CRAFT CENTRE',f,.35,0,0,-1,2.72,1.5,.46,'#f4f1e6',0x6b3a26)})
put(-2384,14093.2,6,()=>{for(let i=0;i<13;i++)bush(-2392.6+1.12*i,14093.3+.24*i+.5*hash(i,4),1.7+.6*hash(i,8),1.1+.7*hash(8,i),i%4?DEEP:LEAF)})
// the white rails of the bridge
for(let l of [[[-2379.4,14089.9],[-2377.6,14077.4]],[[-2358.9,14089.2],[-2357.4,14081.5]]])pairs(l,(a,b)=>{let n=Math.max(2,Math.round(K.span(a,b)/2));for(let y of [.18,.5,.84])K.strip(a,b,y,y+.2,.14,C3(0xf1f0ea),8,{ends:true});for(let i=0;i<=n;i++){let [x,z]=K.mix(a,b,i/n);level(gnd(x,z));box_('trim',grid(x,z,1,0),0,0,-.5,.26,1.62,.26,0xf1f0ea)}solid(...a,...b,.14)})

// ------------------------------------------------ the way into Mainstream: the pylon with the shops, the wide board and its hedge
put(-2380.5,14059.1,5,()=>{let f=grid(-2380.55,14059.1,1,.087),BLUE=0x22334a;level(gnd(-2380.55,14059.1)+.02);for(let a of [-1.15,1.15]){box_('trim',f,a,0,-1,.2,2.9,.3,0x6b3a2c);stands(f,a,0,.17)}box_('trim',f,1.15,0,1.9,.22,3.6,.34,BLUE);box_('trim',f,-1.15,0,1.9,.14,3,.2,BLUE)
 for(let [i,t] of ['WOOLWORTHS','PICK N PAY','PROPERTY','PHARMACY','SEAFOOD','CLOTHES'].entries())plate(t,f,0,0,0,1,4.62-.53*i,2.12,.48,i===4?'#5b5328':'#eef0f0',[0x8b9298,0x8b9298,0x9aa1a5,0x8b9298,0xd2c56a,0xa7adb0][i],true)
 for(let s of [-1,1]){face('trim',[...Array.from({length:9},(_,i)=>{let t=i/8;return at3(f,-1.08+2.16*t,.05*s,5.35+.62*Math.sin(t*PI*.62+.5))}),at3(f,1.08,.05*s,4.9),at3(f,-1.08,.05*s,4.9)],ahead(f,s),0xe6eaec);label('MAINSTREAM',f,0,.055*s,0,s,5.2,1.9,.34,'#2c3f5c')}})
put(-2389.8,14085.4,6,()=>{let f=grid(-2389.85,14085.5,-.982,-.189),P=(a,b,y)=>at3(f,a,b,y);level(gnd(-2389.85,14085.5)+.02);for(let a of [-3.6,0,3.6]){box_('trim',f,a,-.1,-.6,.2,4.6,.14,0xe9e8e2);stands(f,a,-.1,.12)}
 box_('trim',f,0,0,1.6,8.4,2.8,.08,0xf4f4f0);face('trim',[P(-4.05,.045,1.75),P(4.05,.045,1.75),P(4.05,.045,4.25),P(-4.05,.045,4.25)],ahead(f,1),0xc9d3e2);label('MAINSTREAM',f,-.2,.05,0,1,3.82,4.6,.62,'#20242c');label('SHOPS    BANK    PHARMACY    RESTAURANTS',f,0,.05,0,1,1.93,7.2,.24,'#24407c')
 for(let i=0;i<20;i++){let a=-3.75+.395*i,h=.55+.3*hash(i,5),c=[0x4a6fb0,0xd9822b,0x4f9a5a,0xc94f3a,0xe0c24a,0x7a5aa8][i*7%6];box_('trim',f,a,.05,2.12,.3,h,.02,c);disc(f,a,.062,1,2.2+h,.11,0xe8c7a4,8)}})
pairs([[-2381.6,14076.2],[-2385.2,14074.8],[-2389,14073]],(a,b)=>K.stretch(a,b,'hedge',{h:.85,t:1.1}))
put(-2386,14079.5,8,()=>{for(let i=0;i<14;i++)bush(-2382.6-.95*(i%7)-hash(i,2),14078.4+2.6*Math.floor(i/7)+hash(2,i),1.6+hash(i,9),1+.9*hash(9,i),i%3?DEEP:LEAF)});put(-2391,14089,9,()=>{for(let i=0;i<9;i++)bush(-2383.4-1.9*i,14088.2+1.2*hash(i,6),2.6+hash(i,1),2.8+1.4*hash(1,i),DEEP)})
// a round 2.5 t sign, a small red board and no turning back, on the island in the way in
put(-2384.4,14070.2,2,()=>{let f=grid(-2384.4,14070.2,.14,-.99);level(gnd(-2384.4,14070.2));box_('trim',f,0,.05,-.3,.07,3.1,.07,0x8c9194);stands(f,0,.05,.06);for(let y of [2.45,1.2]){disc(f,0,0,-1,y,.33,0xb8251f);disc(f,0,-.01,-1,y,.26,0xf4f2ec);disc(f,0,.012,1,y,.33,0x8c9194)}label('2.5 t',f,0,-.02,0,-1,2.45,.42,.26,'#17191a');box_('trim',f,0,0,1.58,.6,.5,.04,0xb8251f)})

// ------------------------------------------------ the east bank: loose stones and dry leaves under bushes and dense dark trees
const BANK=[[-2364.8,14103.6],[-2365.1,14113],[-2366.2,14127],[-2366.5,14137],[-2365.6,14149],[-2364.5,14157],[-2362.8,14164],[-2360.5,14171],[-2357.9,14177]],TALL=[1.1,1.35,1.55,1.4,.8,.55,.5,.5]
const GREY9=OLIVE.map(c=>c.clone().multiplyScalar(.62))
pairs(BANK,(a,b,k)=>{let L=K.span(a,b),[u,v]=[(b[0]-a[0])/L,(b[1]-a[1])/L],high=TALL[k],m=Math.ceil(L/2.4)
 for(let i=0;i<m;i++){let p=K.mix(a,b,i/m),q=K.mix(a,b,(i+1)/m),y=(e,h)=>gnd(...e)+h,o=1.7,P=[p[0]+v*o,p[1]-u*o],Q=[q[0]+v*o,q[1]-u*o];face('trim',[[p[0],y(p,-.05),p[1]],[q[0],y(q,-.05),q[1]],[Q[0],y(Q,high),Q[1]],[P[0],y(P,high),P[1]]],[v*-.6,1,u*.6],0x7d6c55,18);face('trim',[[P[0],y(P,high),P[1]],[Q[0],y(Q,high),Q[1]],[Q[0]+v*3.4,y(Q,-.1),Q[1]-u*3.4],[P[0]+v*3.4,y(P,-.1),P[1]-u*3.4]],[v*.6,1,u*-.6],0x7d6b46,18)}
 for(let i=0;i<Math.ceil(L*[.6,4,5.5,3,1.6,1,1,1][k]);i++){let t=hash(i,k),o=.1+1.45*hash(k,i),[x,z]=K.mix(a,b,t),s=.09+.15*hash(i,k+3),X=x+v*o,Z=z-u*o;level(gnd(X,Z)+high*o/1.7);turned('trim',X,Z,[[s*.9,-.15],[s,s*.35],[s*.6,s*.8],[0,s*.9]],6,[0x8b7a68,0x7d6858,0xa08c76,0x75665a][i%4],18,6*hash(i,5))}
 for(let i=0;i<Math.ceil(L/2.1);i++){let t=(i+.5)/Math.ceil(L/2.1),[x,z]=K.mix(a,b,t),k9=hash(i,k+20);if(k<1)bush(x+v*(1.7+k9),z-u*(1.7+k9),1.4,1,GREY9);else if(k<4)bush(x+v*(2.6+.8*k9),z-u*(2.6+.8*k9),3+1.2*k9,high+1.9+1.6*k9,k<2?GREY9:DEEP)}
 solid(a[0]+v*.6,a[1]-u*.6,b[0]+v*.6,b[1]-u*.6,.4,true)})
const DENSE={leaf:DEEP.map(c=>c.clone().multiplyScalar(1.25)),limbs:10,round:.95,clump:.82}
for(let q of [[-2355,14090.5,11,12],[-2354,14101,11.5,12],[-2359.6,14111,10.5,12.5],[-2362.6,14123.6,11.5,13],[-2363,14136.4,12,13],[-2351,14080.6,10,11],[-2350.6,14113,12,12]])big(...q,.16,DENSE)
big(-2359.2,14146.6,9.6,10.5,.42,{...DENSE,thick:.4});big(-2356.6,14157.7,7.6,8.6,.36,{thick:.36,bark:0xc4bbac});big(-2356.4,14169.6,7,7,.36,{thick:.3,bark:0xc4bbac})
put(-2355.3,14171.6,4,()=>{bush(-2355.3,14171.6,1.7,2.5,green([1.2,.5,.55],[.9,.4,.45],[1,.62,.5]));bush(-2355,14171.4,1.1,2.95,green([4.5,.7,2.2],[3.6,.55,1.9]))})
put(-2349.4,14173.6,4,()=>{for(let i=0;i<4;i++)shape(shrub,new T.Color(4.6,.6,1.9).multiplyScalar(.8+.1*i),-2349.7+.3*i,2.45+.1*(i%2),14172.3+.9*i,1.5,.8,1.5,0,i)}) // bougainvillea that hangs over the wall
put(-2355.6,14177,6,()=>{for(let [x,z,w,h] of [[-2357.4,14175.4,1.5,1.4],[-2354.6,14177.4,1.1,1],[-2352.6,14178,.9,1.1]])bush(x,z,w,h,LEAF)})
// a warning triangle for the narrow pavement
const warn=(x,z,r)=>put(x,z,1.5,()=>{let f=grid(x,z,-cos(r),sin(r)),T9=(w,h,y,b,c)=>face('trim',[at3(f,-w/2,b,y),at3(f,w/2,b,y),at3(f,0,b,y+h)],ahead(f,b<0?-1:1),c);level(gnd(x,z));box_('trim',f,0,.05,-.3,.07,2.9,.07,0x8c9194);stands(f,0,.05,.06);T9(.95,.84,1.75,-.001,0xb8251f);T9(.62,.55,1.85,-.012,0xf4f2ec);T9(.95,.84,1.75,.02,0x8c9194);box_('trim',f,0,-.016,1.98,.09,.26,.01,0x17191a)})
warn(-2363.4,14122,.1);warn(-2384.7,13968.1,1.15)

// ------------------------------------------------ the garden walls of the flats, their drive, and the stepped wall next to it
const HARBOUR_VIEW=[[-2354.4,14137.5],[-2357.4,14139.6],[-2357,14147],[-2355.2,14154],[-2354.6,14165.2],[-2350.8,14178.6],[-2344.2,14179.7]]
const NEXT_DOOR=[[-2325.6,14184.9],[-2330,14186],[-2338.2,14188.8],[-2346.4,14188.5],[-2344.2,14192.2],[-2336,14203],[-2328.2,14211.8],[-2324.4,14215.6]],STEP=[1.95,1.95,1.95,1.95,1.95,2.5,3.1]
pairs(HARBOUR_VIEW,(a,b,k)=>{K.stretch(a,b,'wall',{h:1.9,col:0xf1f0ea,cap:0x24282a,step:4});K.stretch(a,b,'bars',{h:k<4?2.8:2.2,foot:0,col:0x17191a})})
for(let q of HARBOUR_VIEW.slice(0,-1))put(...q,1.5,()=>K.pillar(...q,1.92,0xf1f0ea,.36,8,0x24282a));put(-2344.2,14179.7,2,()=>K.pillar(-2344.2,14179.7,2.3,0xf1f0ea,.5));put(-2349,14179.2,3,()=>{level(gnd(-2349.2,14179.6));let f=grid(-2349.2,14178.88,.986,.164);plate('HARBOUR VIEW',f,0,.17,0,1,1.45,1.55,.5,'#f1efe6',0x1f332b);label('46',f,0,.13,0,1,1.02,.4,.22,'#17191a')})
// a black gate beside the gatehouse, and one across the drive. Both stand open: a public footpath, The Passage, comes out here
put(-2342.4,14179.7,3,()=>K.stretch([-2344.1,14179.8],[-2344.1,14181.4],'gate',{h:1.7,type:17,col:0x1d2022}));put(-2331,14185.8,5,()=>K.stretch([-2334.3,14186.9],[-2327.7,14184.6],'gate',{h:1.7,type:17,col:0x1d2022}))
const gatehouse=p=>()=>{let f=grid(-2340.6,14180.4,1,0);level(gnd(-2337,14181.5)+.05);mass(f,0,6,-3.7,0,-1,2.5,0xf1f0ea,{top:null});hip(f,-.35,6.35,-4.05,.35,2.45,1.2,0x4a4f55,11);sash(f,3,.02,0,1,1,1.4,1.1,2,1,0x23282b,0xf1f0ea);sash(f,-.02,-1.9,-1,0,1,1,1.1,2,1,0x23282b,0xf1f0ea)}
pairs(NEXT_DOOR,(a,b,k)=>K.stretch(a,b,'wall',{h:STEP[k],col:0xf1f0ea,cap:0xf6f5f0,piers:3.4}));NEXT_DOOR.forEach((p,k)=>put(...p,1,()=>{let h=Math.max(STEP[k-1]||0,STEP[k]||0)+.2;K.pillar(...p,h,0xf1f0ea,.42);level(gnd(...p));turned('trim',...p,[[.3,h+.05],[0,h+.4]],4,0xf6f5f0,8,PI/4)}))
put(-2342,14187.4,5,()=>K.stretch([-2346.2,14187.4],[-2338.6,14187.7],'hedge',{h:1.8,t:1}));put(-2323.6,14217.7,3,()=>K.stretch([-2324.4,14215.6],[-2323.1,14221],'bars',{h:1.8,col:0xe9e8e2}))
big(-2342.3,14197.4,11.4,11.5,.3,{limbs:10,thick:.5});put(-2343.4,14194,6,()=>{for(let [x,z] of [[-2347.4,14190.6],[-2345.9,14192.8],[-2344.2,14194.6],[-2342.8,14196.4]]){level(gnd(x,z));rosette(x,z,.42,.95,0x9db77f,{n:14,lift:.8,wide:.09});box_('trim',grid(x,z,1,0),0,0,-.1,.12,.55,.12,0x7a6a52)}})
put(-2348.8,14190.8,2,()=>{let f=grid(-2348.8,14190.8,.99,-.1);level(gnd(-2348.8,14190.8));box_('trim',f,0,0,-.3,.07,3.1,.07,0x8c9194);stands(f,0,0,.06);plate('LIBRARY',f,.42,0,0,1,2.6,1.05,.3,'#f4f4f0',0x24407c,true)})
// walls of big stones that hold up the gardens, with a wire fence on them and bushes behind
const STONES=[[-2336.6,14206.6,.35],[-2331.4,14213,1.4],[-2326.4,14218,2.3],[-2321.2,14222.6,2.7],[-2314.6,14228.4,2.8],[-2300,14242.9,2.6],[-2289,14252.6,2.2],[-2278,14262.1,1.6],[-2271.4,14267.6,1.3],[-2263.2,14269.2,1.1]]
const stoneWall=(a,b,h0,h1)=>{let n=Math.max(1,Math.ceil(K.span(a,b)/2.5));for(let i=0;i<n;i++){let p=K.mix(a,b,i/n),q=K.mix(a,b,(i+1)/n),h=h0+(h1-h0)*(i+.5)/n;K.strip(p,q,-.6,h,.55,C3(0x84695a),25,{u:i*2.5,seed:hash(a[0],i)});solid(...p,...q,.28,true)}}
pairs(STONES,(a,b,k)=>{stoneWall(a,b,a[2],b[2]);if(k<2||k>6)return;let n=Math.ceil(K.span(a,b)/3),[u,v]=[(b[0]-a[0])/K.span(a,b),(b[1]-a[1])/K.span(a,b)];for(let i=0;i<=n;i++){let t=i/n,[x,z]=K.mix(a,b,t),h=a[2]+(b[2]-a[2])*t;level(gnd(x,z));box_('trim',grid(x,z,1,0),0,0,h-.2,.08,1.75,.08,0x9ba1a2);if(i<n){let q=K.mix(a,b,(i+1)/n),h1=a[2]+(b[2]-a[2])*(i+1)/n,H=Math.min(h,h1);K.strip([x,z],q,H-.05,H+1.5,.01,C3(0x9aa1a3),22,{kind:'rail'});let w=1.5+hash(i,k),m=K.mix([x,z],q,.5);bush(m[0]+v*2.1,m[1]-u*2.1,2.6+w*.5,H+w,DEEP)}}})
for(let q of [[-2314,14216.6,12,13],[-2301.6,14230,9,10],[-2288,14242.6,7,8]])big(...q,.26,DENSE)

// ------------------------------------------------ Dorman Place: old figs, the tower with the names, and a low wall round the car park
const FIG={bark:0xc4bbac,leaf:DEEP.map(c=>c.clone().multiplyScalar(1.5)),limbs:9,round:.8}
big(-2359.9,14212.8,11.5,18,.36,{...FIG,thick:.95});big(-2371.5,14194.6,12.5,15,.38,{...OLD,thick:.62,lean:1.2});big(-2378.3,14199.7,8.4,12,.42,{...OLD,thick:.5,lean:-1});big(-2381.4,14216,6.2,7.6,.46,{limbs:7,thick:.3});for(let q of [[-2395.6,14221.4,7.5,11],[-2391,14234.4,6.5,8],[-2374.4,14239.6,9,14],[-2388,14243.4,7.6,11],[-2386,14256,7.4,10],[-2383.2,14265.4,7.6,10],[-2403.5,14187.6,9,11],[-2398,14196.6,9.5,12]])big(...q,.4)
for(let q of [[-2387,14204.6,8,10],[-2394,14205.4,7.6,10],[-2388.6,14195.4,9,11],[-2356.4,14226.6,9,12]])big(...q,.24,{...FIG,leaf:DEEP})
pairs([[-2366.4,14213],[-2362,14217],[-2355.5,14222.6],[-2349,14229.4],[-2345.4,14233.2]],(a,b)=>{K.strip(a,b,-.4,.62,.26,C3(0x4d4a48),8,{ends:true});K.strip(a,b,.62,.92,.3,C3(0xe9e7e0),8,{ends:true});solid(...a,...b,.16,true)})
put(-2376.6,14198.7,5,()=>{let f=grid(-2376.6,14198.7,.7,.714);level(gnd(-2376.6,14198.7));for(let a of [-.8,.8]){box_('trim',f,a,0,-.4,.18,7.4,.18,0x7a5638);stands(f,a,0,.12)}for(let [i,t] of ['DORMAN PLACE','SUPERMARKET','CLOTHING','BANK','CHEMIST','TAKE AWAY','HARDWARE'].entries())plate(t,f,0,0,0,-1,6.5-.68*i,1.42,.62,i===1||i===5?'#22304a':'#f2f2ee',[0x2c5a8c,0xe6d13c,0x3b6fb0,0x2b8f86,0xa9cfd4,0xf1f1ec,0x6a7f88][i],true)})
const bin=(x,z,c=0x2f7d5a)=>put(x,z,1.2,()=>{level(gnd(x,z));let f=grid(x,z,1,0);box_('trim',f,0,0,0,.55,.95,.55,c);box_('trim',f,0,0,.95,.6,.08,.62,C3(c).multiplyScalar(.7).getHex(T.SRGBColorSpace));stands(f,0,0,.3)})
bin(-2380.6,14214.6);bin(-2380.1,14195.4);bin(-2351.4,14046.8);bin(-2376.9,13974.4);bin(-2345.4,14198.6,0x2b2e31)
// the drive south of number 29, and a grey palisade from the red house round the corner of the filling station
big(-2325.4,14251.4,8.2,13,.42,{leaf:green([1.9,1.05,.72],[1.3,1,.62],[2.1,.9,.6],[1.15,.98,.6]),thick:.5});big(-2316.4,14258.6,10.6,11.5,.4,{thick:.46});big(-2332.4,14264.6,9,13,.4);big(-2340.6,14262.4,8,9,.3,DENSE)
pairs([[-2319.4,14265.6],[-2316.6,14264],[-2304.6,14273.4]],(a,b)=>{let L=K.span(a,b),n=Math.round(L/.17),f=grid(...a,b[0]-a[0],b[1]-a[1]);for(let i=0;i<=n;i++){let [x,z]=f.at(L*i/n,0);level(gnd(x,z));box_('trim',grid(x,z,f.ux,f.uz),0,0,.05,.075,2.35,.02,0xb9bec0)}for(let y of [.45,1.95])K.strip(a,b,y,y+.05,.05,C3(0x9ba1a3),8);solid(...a,...b,.06,true)})

// ---------------------------------------------------------------- the housing estate north-west of the circle
// white houses of three storeys under light grey roofs with pointed gables, carports on posts, and a light grey wall with darker pillars
const estate=p=>()=>{
 let {f,long:L,deep:D}=front(p,.1,.99),n=L>14?4:3,w=L/n,ROOF=0xc6cbcc,EAVES=8.1;level(ground(f,L,D)+.08);shell(p,-3,EAVES,LILY,8,ROOF)
 around(p,(x,z,l,u,v)=>{if(l<2.4)return;let m=Math.max(1,Math.round(l/3.1));for(let i=0;i<m;i++){let t=((i+.5)/m-.5)*l;for(let y of [.7,3.35,6])opening(x+t*v+u*.03,z-t*u+v*.03,y,1.15,1.7,u,v,WHITE,{round:false,nxw:2,nyw:3,bar:DARK,rim:.08})}})
 let P=(a,b,y)=>at3(f,a,b,y),e=.35
 for(let i=0;i<n;i++){let a0=i*w+.3,a1=(i+1)*w-.3,m=(a0+a1)/2,R=EAVES+2.5;for(let [b,s] of [[.4,-1],[D-.4,1]]){face('shell',[P(a0,b,EAVES-.05),P(a1,b,EAVES-.05),P(m,b,R)],ahead(f,s),LILY);sash(f,m,b+s*.02,0,s,EAVES+.35,.8,1,2,1,DARK,LILY)}
  for(let s of [-1,1])sheet([P(m+s*(w/2),.1,EAVES-.1),P(m+s*(w/2),D-.1,EAVES-.1),P(m,D-.1,R+.1),P(m,.1,R+.1)],[f.ux*s*2.5,w/2,f.uz*s*2.5],ROOF,SHEETS)}}
const carport=p=>()=>{let [x,z]=middle(p),f=front(p,0,1).f;level(gnd(x,z)+.04);let {long:L,deep:D}=front(p,0,1);hip(f,0,L,0,D,2.5,1.5,0xc6cbcc,SHEETS);face('shell',[[0,0],[L,0],[L,D],[0,D]].map(([a,b])=>at3(f,a,b,2.48)),[0,-1,0],0xd9d8d2);for(let a of [.3,L-.3])for(let b of [.3,D-.3]){box_('trim',f,a,b,-.5,.3,3,.3,LILY);stands(f,a,b,.18)}}
DRAWN.push(...[[-2412.3,13902.4],[-2396.8,13863.5],[-2429,13870.3],[-2452.4,13913.7],[-2450.9,13881.3],[-2473.9,13879.5]].map(q=>[...q,estate]))
const PORTS=[[-2430,13906],[-2429.4,13885.9],[-2407.1,13885.3],[-2440.5,13894.8],[-2452,13892.8],[-2476.3,13890.2],[-2463.6,13891.7],[-2420.4,13875.4],[-2461.3,13861.6],[-2438.6,13859.3],[-2420.8,13859.6],[-2416.6,13845],[-2439.2,13846.3],[-2449.8,13847.2],[-2462.2,13847.9]]
pairs([[-2393.9,13838.6],[-2386.5,13840],[-2384,13846],[-2382.6,13858],[-2382.8,13880],[-2381.3,13893],[-2382,13895.5],[-2406,13917.5],[-2425,13934],[-2434,13933.2],[-2440,13932],[-2467,13927.5],[-2486.5,13925],[-2487.5,13918],[-2486.6,13916.2]],(a,b)=>{K.stretch(a,b,'wall',{h:2,col:0xd8d8d4,cap:0xe4e4e0,step:4});let n=Math.max(1,Math.round(K.span(a,b)/3));for(let i=0;i<=n;i++)K.pillar(...K.mix(a,b,i/n),2.12,0xa4a6a5,.42,8,0xb5b7b6)})
LAWN.push([[-2392,13837],[-2378,13837],[-2378,13899],[-2404,13924],[-2424,13939],[-2470,13932],[-2492,13929],[-2490,13917],[-2466,13922.5],[-2436,13927.5],[-2405,13911],[-2388,13897],[-2388,13846]])

// ---------------------------------------------------------------- into the squares of the map
// Everything that grows or stands in these places has been put there by hand: what the map or the rules would add is left out,
// and so is the wild scrub of the slopes. LAWN: outlines, BARE: outlines in which only the scrub is left out
LAWN.push([[-2387,13822],[-2336,13822],[-2335.5,13866],[-2329,13905],[-2321,13950],[-2312,13986],[-2297,14028],[-2299,14056],[-2344,14060],[-2344.5,14117],[-2352.5,14136],[-2351,14176],[-2334,14180],[-2334,14188],[-2322,14213],[-2258,14262],[-2262,14272],[-2306,14276],[-2345,14240],[-2366,14218],[-2392,14219],[-2390,14186],[-2384,14160],[-2392,14100],[-2414,14092],[-2414,14066],[-2394,14058],[-2392,14030],[-2392,14000],[-2410,13962],[-2408,13938],[-2388,13906]])
const within=(list,x,z)=>list.some(p=>inside(x,z,p)),FIELD=[-2640,12700,-2090,14640]
{let was=CITY.clearing;CITY.clearing=(x,z)=>x>FIELD[0]&&x<FIELD[2]&&z>FIELD[1]&&z<FIELD[3]&&(within(LAWN,x,z)||within(BARE,x,z))||z>12500&&x<0&&x>-4000&&CITY.park(x,z)||was?.(x,z)||false}
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='houtbay'||i<-7||i>-5||j<25||j>29)return
 let mine=(x,z)=>Math.floor(x/500)===i&&Math.floor(z/500)===j
 for(let b of data.B){
  let [x,z]=middle(b[2])
  if(GONE.some(q=>near(x,z,...q,2.6))){b.open=true;b.draw=()=>{};continue}
  if(b[1]===350&&near(x,z,-2626,12902,3)){b[0]=1;b.paint=WHITE;b.draw=kronendal;continue}
  if(PORTS.some(q=>near(x,z,...q,2))){b[0]=1;b.open=true;b.draw=carport(b[2]);continue}
  let own=DRAWN.find(q=>near(x,z,q[0],q[1],3));if(own){b[0]=2;b.paint=LILY;b.draw=own[2](b[2]);continue}
  for(let [X,Z,floors,wall,roof,plan,front_,type] of SEEN)if(near(x,z,X,Z,3)){b[0]=floors;b.wall=b.paint=wall;if(roof!==null)b.roof=roof;if(plan!==null)b.plan=plan;b.front={floors,wall,...front_};if(type)b[5]=type}}
 let crowd=[...BIG,...PLAIN]
 if(data.trees)data.trees=data.trees.filter(t=>!within(LAWN,t[0],t[1])&&!crowd.some(q=>near(t[0],t[1],q[0],q[1],Math.max(4,q[4]*.42))))
 if(data.walls)data.walls=data.walls.filter(w=>!within(LAWN,w[0],w[1]))
 for(let q of [...BIG,...PLAIN])if(mine(q[0],q[1]))(data.trees??=[]).push([...q])
 for(let q of LOCAL)if(mine(q[0],q[1]))(data.local??=[]).push(q)
 for(let [text,x,z,nx,nz,y,w,h,ink,back] of NAMES)if(mine(x,z))(data.local??=[]).push([x,z,250,()=>{level(gnd(x+nx,z+nz));words(text,grid(x+nx*.12,z+nz*.12,-nz,nx),0,y,w,h,ink,back||null)}])})
}
