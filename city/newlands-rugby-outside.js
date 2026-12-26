'use strict' // keeps the names of the functions below out of the game's own
// Newlands Stadium from the street: the Railway Stand over Boundary Road with its leaning ribs, and the lift tower across the
// road with the bridge into the stand. What is where, and how high, was read off Street View (April 2010 and September 2026)
// and pictures from above, which were only looked at. Sponsors' names are left out, the gates keep their numbers.
// city/newlands-rugby.js comes first: it has the seats, the roofs and the tools, and calls what is made here.
{
const {Y,P,W,side,gate,sign,glass,pieces,place,shop,wall,flat,end,bar,strut,windows}=CITY.rugby,{face,own,picture,up,down}=CITY.standKit
const TAN=0xc8b6a0,CREAM=0xe9e4d8,WHITE=0xefeee9,SILL=0xdcd6c6,CONCRETE=0xa7a49b,WOOD=0x6b3f2a,STEEL=0xcfd3cf,DARK=0x22282c,BRICK=0x8a4a3c,ROOF=0xd8cbb9,GREY=0x8b8982,BLUE=0x3568ad
const low=(R,t,d)=>gnd(...R.at(t,d))-Y // the ground there, over the field
// a window of steel, nx by ny panes. blind: how many have something behind them
const pane=(s,R,a,b,d,y0,y1,nx,ny,{out=R.out,col=0xd3d6d2,blind=.25,bar=.028}={})=>{let w=b-a,h=y1-y0;face(s,[place(R,a,d,y0),place(R,b,d,y0),place(R,b,d,y1),place(R,a,d,y1)],col,out,19,[nx,ny,bar,blind],[[0,0,w,h],[w,0,w,h],[w,h,w,h],[0,h,w,h]],[19,Math.abs(a*.37)%1,0,0])}

// ---------------------------------------------------------------- Boundary Road: 28 bays between ribs that lean out over the pavement
const FROM=-13,BAY=5.3,BAYS=28,TO=FROM+BAY*BAYS,line=k=>FROM+BAY*k
const STREET=34.6,PLANE=34.1,LEDGE=35.65 // the wall at the pavement, the windows above it half a metre further back, and the edge of the ledge
const under=t=>t<29.4?4.45:3.7-.0076*(t-29.4) // the underside of the ledge, which steps down once
// at the pavement, from the south: what, from, to, and the number of a gate
const DOORS=[['strip',-13,-7.9],['niche',-7.35,-4.5],['gate',-3.35,-2.65,7],['doors',-2.1,.1],['doors',6.3,8],['gate',8.45,9.1,8],['pub',9.8,13.5],['gate',15.85,16.5,9],['gate',17.85,18.5,10],['doors',19,20.9],
 ['hatch',22.4,23.4],['doors',27.2,29.1],['strip',29.7,34.1],['strip',35.3,36.5],['shutter',37.6,39.4],['doors',40.2,42],['doors',48.4,50.3],['strip',51.1,55.6],['gate',58.5,59.2,11],['strip',59.6,61],['doors',61.5,63.4],
 ['gate',65.7,66.4],['doors',67,68.7],['strip',69,70.1],['doors',71.9,73.6],['doors',80.4,82.3],['strip',82.7,87.2],['strip',87.8,92.6],['doors',93.1,95],['doors',101.6,103.6],['strip',104,108.4],['shutter',109.2,111.9],
 ['gate',112.3,112.95,14],['doors',114.5,116.3],['doors',122.9,124.9],['gate',126.05,126.75,15],['doors',127.5,129.8],['strip',130.4,135.1]]
function doorway(s,a,b){ // set back behind the wall: two leaves of brown boards with steel at the foot
 let back=STREET-.85,g=low(W,(a+b)/2,back),top=under(a)-g>3.1&&a<29?g+2.65:under(b),head=g+2.05,m=(a+b)/2
 for(let [t,o] of [[a,W.along],[b,W.less]])end(s,W,t,[[back,-4],[STREET,-4],[STREET,top],[back,top]],TAN,o)
 flat(s,W,a,b,back,STREET,g+.03,g+.03,0x7d6a60);flat(s,W,a,b,back,STREET,top,top,TAN,down)
 wall(s,W,a,b,back,head,top,TAN,W.out);wall(s,W,a,b,back,-4,g+.25,STEEL,W.out);wall(s,W,a,m-.012,back,g+.25,head,WOOD,W.out,21);wall(s,W,m+.012,b,back,g+.25,head,WOOD,W.out,21);wall(s,W,m-.012,m+.012,back-.01,g+.25,head,0x2a1a12,W.out)
 for(let [t,k] of [[a,1],[b,-1]])face(s,[place(W,t,STREET-.02,top),place(W,t+k*.5,STREET-.02,top),place(W,t,STREET-.02,top-.24)],TAN,W.out)
 return top}
function street(){
 let at=FROM
 const plain=(a,b)=>{let cuts=[a,...a<29.4&&b>29.4?[29.4]:[],b];for(let k=1;k<cuts.length;k++){let p=cuts[k-1],q=cuts[k];face(shop(W,(p+q)/2,STREET),[place(W,p,STREET,-4),place(W,q,STREET,-4),place(W,q,STREET,under(q-1e-3)),place(W,p,STREET,under(p+1e-3))],TAN,W.out)}}
 for(let [what,a,b] of [...DOORS,['end',TO+.7,0]]){ // the north end of the wall reaches the stair tower
  if(what==='strip')continue
  plain(at,a);if(what==='end')break
  let s=shop(W,a,STREET),g=low(W,(a+b)/2,STREET+.5),head=what==='gate'?g+1.98:g+1.27,back=STREET-.14;at=b
  const over=y=>face(s,[place(W,a,STREET,y),place(W,b,STREET,y),place(W,b,STREET,under(b)),place(W,a,STREET,under(a))],TAN,W.out),reveal=(d,y)=>{for(let [t,o] of [[a,W.along],[b,W.less]])end(s,W,t,[[d,-4],[STREET,-4],[STREET,y],[d,y]],TAN,o);flat(s,W,a,b,d,STREET,y,y,TAN,down)}
  if(what==='doors')over(doorway(s,a,b))
  else if(what==='gate'||what==='hatch'){over(head);reveal(back,head);wall(s,W,a,b,back,-4,head,what==='gate'?WOOD:0xdadbd6,W.out,what==='gate'?21:8)}
  else if(what==='niche'){ // open to the pavement, with a barred window at the back
   let d=STREET-1.3,top=under(a);reveal(d,top);wall(s,W,a,b,d,-4,top,TAN,W.out);flat(s,W,a,b,d,STREET,g+.03,g+.03,0x7d6a60);pane(s,W,a+.35,a+2.95,d+.03,g+1.08,g+2.48,12,5,{col:0x6e4334,bar:.02})}
  else if(what==='shutter'){let top=g+2.55,step=b-a>2?.3:0;over(top);reveal(back-.3,top);wall(s,W,a,b,back-.3,-4,top,0xcfcab8,W.out);wall(s,W,a+.32,b-.38,back-.27,g+step,top-.3,0xc9c4b2,W.out,6);if(step){bar(s,W,a-.05,b+.05,back-.3,STREET+.32,-4,g+.15,BRICK);bar(s,W,a,b,back-.3,STREET+.02,g+.15,g+.3,BRICK)}}
  else if(what==='pub'){ // a shop front of dark timber, its board without a name
   let top=g+2.45,d=STREET-.55;over(top);reveal(d,top);wall(s,W,a,b,d,-4,top,0xcdbf9f,W.out);flat(s,W,a,b,d,STREET,g+.12,g+.12,0xc7bfae);wall(s,W,a,b,STREET,-4,g+.12,0xc7bfae,W.out)
   let m=(a+b)/2;wall(s,W,m-.85,m+.85,d+.03,g+.12,g+1.15,0x5a3a28,W.out,21);pane(s,W,m-.85,m+.85,d+.03,g+1.15,g+2.2,6,3,{col:0x5a3a28})
   for(let t of [a-.12,b-.32])bar(s,W,t,t+.44,STREET,STREET+.12,g,g+2.55,0x4a2f22)
   for(let t of [a-.02,b-.22])for(let [y0,y1] of [[g+.2,g+.95],[g+1.05,g+2.1]])wall(s,W,t,t+.24,STREET+.14,y0,y1,0x2d4470,W.out)
   bar(s,W,a-.15,b+.15,STREET,STREET+.22,g+2.42,g+3.05,0x1c2a4a);wall(s,W,a-.05,b+.05,STREET+.235,g+2.5,g+2.97,0x243a66,W.out)}}
 // the ledge, and the strips of small windows right below it
 for(let [a,b] of [[FROM-.4,29.4],[29.4,65],[65,100],[100,TO+.4]]){
  let s=shop(W,(a+b)/2,STREET),p=under(a),q=under(b-1e-3),h=.32,Q=(t,d,y)=>place(W,t,d,y)
  face(s,[Q(a,LEDGE,p),Q(b,LEDGE,q),Q(b,LEDGE,q+h),Q(a,LEDGE,p+h)],WHITE,W.out);face(s,[Q(a,PLANE,p+h),Q(b,PLANE,q+h),Q(b,LEDGE,q+h),Q(a,LEDGE,p+h)],SILL,up);face(s,[Q(a,STREET,p),Q(b,STREET,q),Q(b,LEDGE,q),Q(a,LEDGE,p)],0xd9cdb9,down)
  for(let [t,y,o] of [[a,p,W.less],[b,q,W.along]])end(s,W,t,[[STREET,y],[LEDGE,y],[LEDGE,y+h],[PLANE,y+h]],WHITE,o)}
 for(let [what,a,b] of DOORS)if(what==='strip'){let s=shop(W,a,STREET),y=under(b),[lo,hi]=a<0?[1.45,.8]:[.7,.13];bar(s,W,a-.08,b+.08,STREET,STREET+.07,y-lo-.08,y-lo,TAN);pane(s,W,a,b,STREET+.03,y-lo,y-hi,Math.round((b-a)/.42),1,{col:0xc9c3b2,blind:.5,bar:.03})}}
function front(){
 // from the ledge up. [d, y] of the lower and the upper edge of each strip, its colour, and how it is turned
 const STRIPS=[[[PLANE,0],[PLANE,8.15],CREAM],[[PLANE,8.15],[34.3,8.15],SILL,down],[[34.3,8.15],[34.3,10.9],CREAM],[[34.3,10.9],[34,10.9],SILL,up],[[34,11.5],[34.35,11.5],SILL,down],[[34.35,11.5],[34.35,13.53],CREAM],[[34.35,13.53],[34,13.53],SILL,up],
  [[34,14.25],[34.6,14.25],SILL,down],[[34.6,14.25],[34.6,14.8],CREAM],[[34.6,14.8],[35.1,15.5],SILL,down],[[35.1,15.5],[35.1,16.66],CREAM],[[35.1,16.66],[34.9,16.66],SILL,up],[[34.9,16.66],[34.9,17.2],CREAM],[[34.9,19],[34.9,19.3],CREAM],[[34.9,19.3],[35.15,19.3],SILL,down],[[35.15,19.3],[35.7,20.7],CREAM],[[35.7,20.7],[35.1,20.7],SILL,up],[[35.1,20.7],[35.1,21.4],DARK],
  [[35.1,21.4],[38.7,21.4],0xd9d2c0,down],[[38.7,29],[40.1,29.15],0xcfc8b6,down],[[40.1,29.15],[40.1,29.45],WHITE]]
 for(let k=0;k<BAYS;k+=7){let a=line(k),b=line(k+7),s=shop(W,(a+b)/2,36)
  for(let [[d0,y0],[d1,y1],col,o] of STRIPS)flat(s,W,a,b,d0,d1,y0||under(b)+.3,y1,col,o||W.out)
  for(let [y0,y1] of [[10.9,11.5],[13.53,14.25]])pane(s,W,a,b,34,y0,y1,70,1,{blind:.1,bar:.03,col:0xb9b7ac})
  windows(s,W,a,b,38.7,21.4,29,WHITE,[1.325,.42,1.35,2.25],3.8,W.out,.2)}
 for(let k=0;k<=BAYS;k++){ // a slim pier on the ledge, and on it the rib
  let t=Math.min(TO-.24,Math.max(FROM+.24,line(k))),a=t-.23,b=t+.23,s=shop(W,t,36),y=under(t)+.3,q=[[PLANE,7.7],[35,7.9],[36.6,19],[36.8,21.4],[PLANE,21.4]]
  for(let [p,o] of [[a-.02,W.less],[b+.02,W.along]])end(s,W,p,[[PLANE,y],[34.5,y],[34.5,7.8],[PLANE,7.8]],CREAM,o);wall(s,W,a-.02,b+.02,34.5,y,7.8,CREAM,W.out)
  for(let [p,o] of [[a,W.less],[b,W.along]])end(s,W,p,q,CREAM,o)
  flat(s,W,a,b,q[0][0],q[1][0],q[0][1],q[1][1],SILL,down);flat(s,W,a,b,q[1][0],q[2][0],q[1][1],q[2][1],CREAM,W.out);flat(s,W,a,b,q[2][0],q[3][0],q[2][1],q[3][1],CREAM,W.out)
  if(k%3===1&&k<BAYS)strut(s,W,[t+.4,35.4,y],[t+.4,38.5,21.4],.07,0x8f9391)}
 for(let k=0;k<BAYS;k++){ // the big windows over the ledge: six panes by three, but for a few bays
  let a=line(k)+.31,b=line(k+1)-.31,s=shop(W,a,36),grid=(p,q)=>pane(s,W,p,q,PLANE+.04,5.55,7.95,Math.round((q-p)/.78),3);bar(s,W,a,b,PLANE,PLANE+.1,5.47,5.55,SILL)
  if(k===0)pane(s,W,a,b,PLANE+.04,7.2,7.95,10,1);else if(k===19)grid(b-3.12,b);else if(k===22)grid(a,a+3.12);else if(k===27)grid(a,a+3.5)
  else if(k===26){grid(b-1.56,b);wall(s,W,a,b-1.6,PLANE+.04,5.55,7.95,0x8d8a7e,W.out,6)}else if(k!==14)grid(a,b)
  pane(s,W,a,b,34.95,17.2,19,8,2)}}

// ---------------------------------------------------------------- any wall, box or room beside the stands
// the line from p to q, both [u,v]: t along it, d out of it on the right hand going north then east
const line2=(p,q)=>{let l=Math.hypot(q[0]-p[0],q[1]-p[1]),a=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[a[1],-a[0]],R=side((t,d)=>P(p[0]+a[0]*t+n[0]*d,p[1]+a[1]*t+n[1]*d),a,n);R.len=l;return R}
const turned=q=>q.reduce((s,p,i)=>{let r=q[(i+1)%q.length];return s+p[0]*r[1]-r[0]*p[1]},0)<0?[...q].reverse():q // so that every wall looks outwards
const walls=q=>{q=turned(q);return q.map((p,i)=>line2(p,q[(i+1)%q.length]))}
const lid=(q,y,col,out=up,type=8)=>{let s=store('shell',...P(...q[0]));T.ShapeUtils.triangulateShape(q.map(p=>new T.Vector2(...p)),[]).forEach(t=>face(s,t.map(k=>{let [x,z]=P(...q[k]);return [x,Y+y,z]}),col,out,type))}
function solid(q,y0,y1,col,{top=col,bottom=false,type=8}={}){for(let R of walls(q))wall(shop(R,R.len/2,0),R,0,R.len,0,y0,y1,col,R.out,type);lid(q,y1,top);if(bottom)lid(q,y0,col,down)}
const box4=(u0,u1,v0,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]
function hip(q,y,h,col,over=.4,type=12){ // a roof that rises to one point or to a short ridge; q is a box
 let u0=q[0][0]-over,u1=q[1][0]+over,v0=q[0][1]-over,v1=q[2][1]+over,k=Math.min(u1-u0,v1-v0)/2,long=u1-u0>v1-v0,A=long?[u0+k,(v0+v1)/2]:[(u0+u1)/2,v0+k],B=long?[u1-k,(v0+v1)/2]:[(u0+u1)/2,v1-k],s=store('shell',...P(...A)),H=(p,z)=>{let [x,w]=P(...p);return [x,Y+z,w]},c=box4(u0,u1,v0,v1)
 let f=long?[[c[0],c[1],B,A],[c[1],c[2],B],[c[2],c[3],A,B],[c[3],c[0],A]]:[[c[0],c[1],A],[c[1],c[2],B,A],[c[2],c[3],B],[c[3],c[0],A,B]]
 for(let r of f)face(s,r.map((p,i)=>H(p,i<2?y:y+h)),col,up,type)
 lid(c,y-.02,SILL,down);solidRim(c,y-.22,y,WHITE)}
const solidRim=(q,y0,y1,col)=>{for(let R of walls(q))wall(shop(R,R.len/2,0),R,0,R.len,0,y0,y1,col,R.out)}
function porthole(s,R,t,y,r,col=0x2b3338){let ring=(r,d,c)=>face(s,Array.from({length:14},(_,k)=>place(R,t+r*Math.cos(k/7*Math.PI),d,y+r*Math.sin(k/7*Math.PI))),c,R.out);ring(r+.14,.02,WHITE);ring(r,.04,col)}
const lettered=(uv,r,...a)=>pieces.push([...uv,r,()=>sign(...a)])
const LETTERS='#23509a',BOARD='#efeee9'

// ---------------------------------------------------------------- the stair tower at the south end, and the corner block over the way in
const TOWER=box4(-17.9,-13,-33.75,-27),MOUTH=[-17.9,-29.2],POST=[-21.1,-28.5]
function tower(){
 let s=shop(W,-15.5,33)
 for(let R of walls(TOWER)){wall(s,R,0,R.len,0,-3,7,TAN,R.out);wall(s,R,0,R.len,0,7,32,WHITE,R.out)}
 for(let k=0;k<11;k++)pane(s,W,-16.35,-15.35,33.78,4.5+2.6*k,5.5+2.6*k,2,2,{blind:.1})
 hip(TOWER,32,1.3,ROOF)}
lettered([-17,-34],16,W,-17.5,-13.4,33.8,3.1,.5,'GRAND STAND',BOARD,LETTERS)
// what stands on the ground: a ticket booth by the gate, and rooms below the corner block
const FEET=[[-21.1,-28.5],[-24.8,-32.7],[-26.4,-32.4],[-27.5,-30.9],[-34.8,-23.4],[-41.9,-23.5],[-41.9,-7],[-20.5,-7],[-20.5,-26]]
const BLOCK=[[-41.9,-7],[-41.9,-23.5],[-34.8,-23.4],[-25,-32.2],[-23.6,-30.9],[-14,-21.9],[-14,-13.9],[-20.7,-7]]
function southwest(){
 let A=walls(FEET),s=store('shell',...P(-28,-22)),find=(q,p)=>walls(q).find(R=>{let [x,z]=P(...p),[a,b]=R.at(0,0),[c,d]=R.at(R.len,0);return Math.hypot((a+c)/2-x,(b+d)/2-z)<.4})
 for(let R of A)wall(s,R,0,R.len,0,-3,6.3,TAN,R.out)
 let booth=find(FEET,[-22.95,-30.6]);if(booth){let g=1.45 // three narrow doors under a white board
  for(let k=0;k<3;k++){let t=.9+k*1.65;wall(s,booth,t,t+.75,.03,g,g+2.05,WOOD,booth.out,21)}
  bar(s,booth,0,booth.len,.02,.3,g+2.75,g+3.5,WHITE)}
 let gates=find(FEET,[-31.15,-27.15]);if(gates){let g=1.6,n=3,w=gates.len/n // blue gates in a concrete frame
  for(let k=0;k<n;k++){let a=k*w+.25,b=(k+1)*w-.25;wall(s,gates,a,b,.02,g+2.4,6,0x33373a,gates.out);k===1?wall(s,gates,a,b,.04,g,g+2.4,0x5f7fa8,gates.out,21):gate(s,gates,a,b,.05,g,2.35)}
  for(let k=0;k<=n;k++)bar(s,gates,Math.max(0,k*w-.25),Math.min(gates.len,k*w+.25),0,.3,-3,6.2,CONCRETE)}
 // the block itself hangs over the way in
 for(let R of walls(BLOCK))wall(s,R,0,R.len,0,6.3,22,CREAM,R.out);lid(BLOCK,22,ROOF,up,12);lid(BLOCK,6.3,CONCRETE,down)
 let west=find(BLOCK,[-38.35,-23.45]),slant=find(BLOCK,[-29.9,-27.8]),north=find(BLOCK,[-18.8,-26.4]),south=find(BLOCK,[-41.9,-15.25])
 if(west){for(let y of [12.4,15.4,18.3]){pane(s,west,.7,2.5,.03,y-.65,y+.65,3,2);pane(s,west,3.1,4.9,.03,y-.65,y+.65,3,2);pane(s,west,5.5,6.3,.03,y-.65,y+.65,1,2)}wall(s,west,.3,west.len-.3,.03,7,10.2,0x3b4042,west.out);bar(s,west,.2,west.len-.2,.02,.15,7,8,WHITE)}
 if(slant){let L=slant.len;bar(s,slant,0,L,0,1.3,10.6,19.5,WHITE);wall(s,slant,L*.3,L*.78,1.33,11.4,18.9,0xd9b84a,slant.out);wall(s,slant,L*.3+.25,L*.78-.25,1.36,11.65,18.65,CREAM,slant.out) // the empty board in its yellow frame
  for(let y of [12.7,15.7,18.3]){let R=slant;face(s,Array.from({length:14},(_,k)=>place(R,L*.13+.95*Math.cos(k/7*Math.PI),1.33,y+.95*Math.sin(k/7*Math.PI))),0x2b3338,R.out)}
  wall(s,slant,.4,L-.4,.03,6.9,9.8,0x3b4042,slant.out);bar(s,slant,.3,L-.3,.02,.15,6.9,7.8,WHITE);for(let k=1;k<4;k++)bar(s,slant,L*k/4-.15,L*k/4+.15,0,.2,6.9,10.6,CREAM)
  for(let k=0;k<3;k++)strut(s,slant,[1.5+k*4.6,.2,6.4],[2.3+k*4.6,1.25,10.6],.14,WHITE)}
 for(let R of [slant,west])if(R)flat(s,R,-.2,R.len+.2,R===slant?1.8:.8,-1,19.5,22.4,ROOF,up,12)
 if(north){let L=north.len,R=north;pane(s,R,.3,3.7,.03,7,8.9,6,3);wall(s,R,4.2,6.2,.03,7,8.4,0x39424a,R.out);for(let y of [11.7,14.7,17.7])pane(s,R,.8,1.7,.03,y,y+1,2,2);wall(s,R,L-6,L-.1,.05,10.4,19.5,0x9a7f68,R.out,12)}
 if(south)windows(s,south,.2,south.len-.2,.03,10.6,21,WHITE,[3.1,.4,1,2.3],3.4)
 // light sheets over the way in, between the block and the seats
 flat(s,W,-14,-9,4,13.2,8.4,8.8,0xb9c2c4,null)
 // the gate slides open along the booth
 let g=line2(MOUTH,POST);bar(s,g,-.1,.15,-.1,.15,.5,3.6,WHITE);bar(s,g,g.len-.15,g.len+.1,-.1,.15,.5,3.6,WHITE)}
lettered([-23,-31],16,line2([-24.8,-32.7],POST),.1,5.4,.33,4.28,.6,'GRAND STAND  HOOFPAWILJOEN',BOARD,LETTERS)
// the low rooms beyond the corner: an entrance with a flat roof, and a yard behind gates
const ANNEX=[[-50.5,-30.2],[-53.1,-28.4],[-55.1,-27.2],[-57.85,-25],[-49.8,-17.9]],LOBBY=box4(-50,-42,-16,-13.5)
function annex(){let s=store('shell',...P(-53,-27)),g=1.75
 walls(ANNEX).forEach(R=>{wall(s,R,0,R.len,0,-1,g+3.4,TAN,R.out);bar(s,R,0,R.len,-.05,.08,g+3.4,g+3.55,WHITE);if(R.len>2&&R.len<4){wall(s,R,.35,R.len-.35,.03,g-.2,g+2.6,BLUE,R.out,21)}});lid(ANNEX,g+3.3,0xb3aea2)
 for(let R of walls(LOBBY)){wall(s,R,0,R.len,0,-1,g+3,WHITE,R.out);if(R.len>5)glass(s,R,.3,R.len-.3,.03,g+.1,g+2.6,R.out,1.4)}lid(LOBBY,g+3,0xb3aea2)}

// ---------------------------------------------------------------- the lift tower across the road, its bridge, and the ticket office at its foot
// Its height is a guess to about 2 m: pictures from the street give 32 to 36 m for the eaves. The bridge has to meet the stand.
const OFFICE=box4(53.3,66.2,-57.5,-47.6),SHAFT=box4(57.7,63.8,-55.5,-51.5),STORES=[[66.2,-48.6],[66.2,-57.5],[62.6,-57.5],[61.6,-64.8],[76.7,-66],[77,-48.6]]
function lift(){
 let g=low(W,60,47),s=store('shell',...P(60,-52)),plain=(q,y0,y1)=>solid(q,y0,y1,CREAM,{bottom:true}),strips=(q,p,rows,nx)=>{for(let R of walls(q)){let o=R.out;if(!p(R))continue;for(let [y0,y1] of rows){wall(s,R,.2,R.len-.2,.02,y0-.15,y1+.15,SILL,R.out);pane(s,R,.3,R.len-.3,.05,y0,y1,nx,2,{blind:.15})}}}
 let facing=(R,u,v)=>{let o=P(0,0),q=P(u,v);return R.out[0]*(q[0]-o[0])+R.out[2]*(q[1]-o[1])>.9}
 solid(SHAFT,-2,30,CREAM);for(let y=4;y<20;y+=3.1)solidRim(box4(57.67,63.83,-55.53,-51.47),y,y+.05,0xc9c3b4) // joints in the plaster
 // the head: a box that looks west and south, the core, and the landing towards the bridge
 let west=box4(55.5,64.4,-57.4,-51.6),land=box4(57,64.6,-51.6,-48.2)
 plain(west,22.2,34);plain(land,20.4,34)
 strips(west,R=>facing(R,-1,0)||facing(R,0,-1),[[23.6,25.3],[27.1,28.8],[32.2,33.4]],6);strips(land,R=>facing(R,-1,0)||facing(R,1,0),[[23.6,25.3],[27.1,28.8],[32.2,33.4]],3)
 for(let R of walls(SHAFT))flat(s,R,-.6,R.len+.6,0,1.2,18.6,20.4,CREAM,null) // the brackets below it
 hip(box4(55.6,64.6,-57.5,-48.2),34,1.7,0xd8b9a6,.5)
 // the bridge, into the overhang of the stand
 let bridge=box4(58.9,62.2,-48.2,-38.6);plain(bridge,21.9,29.1);strips(bridge,R=>facing(R,-1,0)||facing(R,1,0),[[23.6,25.3],[26.6,28.3]],7)
 // the ticket office: a ribbed grey roof that rises to the shaft
 for(let R of walls(OFFICE)){wall(s,R,0,R.len,0,-2,g+.5,0x6b3d31,R.out,20);wall(s,R,0,R.len,0,g+.5,g+3,CREAM,R.out);bar(s,R,-.3,R.len+.3,0,.3,g+2.8,g+3.05,WHITE)
  if(facing(R,0,1))for(let k=0;k<4;k++){let t=1.6+k*2.9;pane(s,R,t,t+.9,.03,g+1.05,g+1.85,2,1,{col:0x55595a});bar(s,R,t-.1,t+1,.02,.3,g+.95,g+1.03,SILL)}else if(facing(R,-1,0))pane(s,R,3,4.6,.03,g+1.1,g+2.2,3,2)}
 let O=[[53,-47.3],[66.5,-47.3],[66.5,-57.8],[53,-57.8]],I=[[57.7,-51.5],[63.8,-51.5],[63.8,-55.5],[57.7,-55.5]],H=(p,y)=>{let [x,z]=P(...p);return [x,Y+y,z]}
 for(let k=0;k<4;k++){let m=(k+1)%4;face(s,[H(O[k],g+3.05),H(O[m],g+3.05),H(I[m],g+5.6),H(I[k],g+5.6)],0x7d8184,up,12)}
 // three grey shutters under a light roof on brackets
 for(let R of walls(STORES)){wall(s,R,0,R.len,0,-2,g+.4,0x6b3d31,R.out,20);wall(s,R,0,R.len,0,g+.4,g+3.4,CREAM,R.out);if(facing(R,0,1)){for(let k=0;k<3;k++)wall(s,R,.5+k*3.45,3.4+k*3.45,.04,g+.25,g+2.7,0xa9adad,R.out,6);flat(s,R,.1,R.len-.1,0,1.7,g+3.25,g+2.85,0xd9dcd8,null,12);for(let k=0;k<4;k++)strut(s,R,[.3+k*3.4,.02,g+2.1],[.3+k*3.4,1.5,g+2.85],.07,0x8f9391)}}
 lid(STORES,g+3.4,0x85888a)}

// ---------------------------------------------------------------- Boundary Road itself, all of red brick, and the fence of the garden across it
const EAST=[[-60,-32.5],[-47,-31.9],[-39,-32.6],[-31.5,-33.4],[-26,-34],[-12.6,-35.9],[134.8,-36.05]],WEST=[[-60,-38.6],[-47,-37.6],[-39,-38.9],[-31.5,-39.7],[-26,-40.2],[-12.7,-42.1],[40,-42.3],[134.8,-42.3]]
const follow=(L,u)=>{if(u<=L[0][0])return L[0][1];for(let k=1;k<L.length;k++)if(u<=L[k][0]){let [a,b]=[L[k-1],L[k]];return a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0])}return L.at(-1)[1]}
const back2=(x,z)=>{let a=x-7654.6,b=z-6086.2,U=[.4347,-.9006],F=[.9022,.4313],m=U[0]*F[1]-U[1]*F[0];return [(a*F[1]-b*F[0])/m,(b*U[0]-a*U[1])/m]}
const FENCE=[[53.3,-47.3],[31,-47.1],[26,-47.1],[-4.6,-47],[-6.4,-47],[-12.7,-46.9],[-20,-45.9],[-26,-45],[-31.5,-44.5],[-39,-43.7],[-46,-42.8],[-52,-44.3],[-55.6,-48],[-56,-53],[-54.6,-58.9]]
const LAID=[];{let us=[-52,-47,-39,-31.5,-26,-12.7,14,40,66,90,112,134.8],inner=u=>u<-12.7?[-13,-13,-21,-24,-24,-24][us.indexOf(u)]??-24:-34.5,outer=u=>u<53?follow(FENCE.slice(0,11).reverse(),u):u<112?-47.6:-42.6
 for(let k=1;k<us.length;k++){let a=us[k-1],b=us[k];LAID.push([2,[[a,inner(a)],[b,b===-12.7?-34.5:inner(b)],[b,outer(b)],[a,outer(a)]]])}
 LAID.push([4,[[-20.5,-7],[-13,-7],[-13,-27],[-17.9,-29.2],[-20.5,-28.6]]],[4,[[-20.5,-7],[-13,-12],[-5,-1],[-5.5,4],[-13,4]]])}
const PLANES=[[-33.5,-31.6],[-40.5,-29.4],[-46.5,-28.6],[-45,-24.8],[-29.4,-33.3]],YOUNG=[];for(let u=-16;u<52;u+=4.1)if(Math.abs(u-28.5)>3&&Math.abs(u+5.5)>1.6)YOUNG.push([u,follow(WEST,u)-2.2])
const kit=()=>CITY.kit([7654.6,6086.2],[.4347,-.9006],{sparse:1})
function garden(){ // brick piers and black railings with a hedge behind them, from the ticket office to the Mill House
 let k=kit();FENCE.slice(1).forEach((q,i)=>{let p=FENCE[i],r=2.05,gate=i===1||i===3
  if(gate)k.stretch(p,q,'gate',{type:17,h:2.1,col:0x23282a});else{k.stretch(p,q,'bars',{h:r,foot:.3,brick:1,wall:0x6b3d31,piers:3.5,col:0x23282a})
   let l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*.55,(q[0]-p[0])/l*.55];if(l>3)k.stretch([p[0]+n[0],p[1]+n[1]],[q[0]+n[0],q[1]+n[1]],'hedge',{h:1.8,t:.6})}})
 FENCE.forEach((p,i)=>{if(i&&i<FENCE.length-1)k.pillar(...p,2.4,0x7a4436,.6,20,GREY)})}
{let R=CITY.rugby
 Object.assign(R.CORNERS,{southwest:[FEET,22,southwest],tower:[TOWER,32,tower],annex:[ANNEX,5,annex],lobby:[LOBBY,5,()=>{}]})
 R.more.push([1,OFFICE,lift,0x7d8184],[1,STORES,()=>{},0x85888a])
 pieces.push([0,-45,75,garden],[-12.7,-35,40,()=>{let s=store('trim',...P(-19,-28)),g=line2(MOUTH,POST);gate(s,g,g.len+.2,g.len+3.4,.35,1.45,2)}])
 // the road, its kerbs, trees and lamps, when the square arrives
 R.after.push((data,mine,box)=>{
  // three plain blocks of the map, where the lift tower and the ticket office are drawn here
  data.B=data.B.filter(b=>b[5]==='local'||!(b[2].length&&(([u,v])=>[[59.8,-50.9],[71.4,-44.3],[69.3,-58.8]].some(q=>Math.hypot(q[0]-u,q[1]-v)<1.5))(back2(...[0,1].map(k=>b[2].reduce((s,q)=>s+q[k],0)/b[2].length)))))
  let on=(u,v)=>u>-52&&u<134.9&&v<-30&&v>-46
  data.curbs=(data.curbs||[]).map(c=>c.some(q=>on(...back2(...q)))?c.map(q=>{let [u,v]=back2(...q);if(!on(u,v))return q;return P(u,follow(v>-38.4||u<-20&&v>-34.6?EAST:WEST,u)).map(k=>Math.round(k*10)/10)}):c)
  let paved=(u,v)=>u>-52&&u<53&&v>follow(FENCE.slice(0,11).reverse(),u)-1.2&&v<-20||u>=53&&u<79&&v<-36&&v>-68
  data.trees=(data.trees||[]).filter(t=>!paved(...back2(t[0],t[1])));data.lamps=(data.lamps||[]).filter(t=>!paved(...back2(t[0],t[1])))
  for(let [u,v] of PLANES)if(mine(...P(u,v)))data.trees.push([...P(u,v),0,9,6.5])
  for(let [u,v] of YOUNG)if(mine(...P(u,v)))data.trees.push([...P(u,v),0,4.2,2.6])
  if(mine(...P(77.9,-44.7)))data.trees.push([...P(77.9,-44.7),0,11,9])
  for(let u of [-20,6,34,76])if(mine(...P(u,follow(WEST,u)-2.3)))data.lamps.push([...P(u,follow(WEST,u)-2.3),4.262])
  while(data.ground.length<GROUND.length)data.ground.push([[],[]])
  CITY.carve(data.ground,box,LAID.map(([k,q])=>[k,q.map(p=>P(...p))]))})
 for(let a of CITY.areas||[])if(a.name==='south')for(let r of a.R)if(r[0]==='Boundary Road'){let on=r[2].some(q=>{let [u,v]=back2(...q);return u>-15&&u<136&&v>-42&&v<-34});if(on){r[1]=6.2;r[2]=r[2].map(q=>{let [u,v]=back2(...q);return u>-52&&u<136&&v>-42&&v<-30?P(u,(follow(EAST,u)+follow(WEST,u))/2).map(k=>Math.round(k*10)/10):q})}}}
CITY.rugby.outside={street,front,under,line,BAYS,FROM,TO,STREET,PLANE,LEDGE,low,pane,line2,walls,lid,solid,solidRim,box4,hip,porthole,lettered,back2}
}
