'use strict' // keeps the names of the functions below out of the game's own
// Newlands Cricket Ground: the seats round the field, the four stands, the glass offices behind the north bank, the oaks
// along Campground Road, two scoreboards, six floodlights, the pitch and the fence round the field.
// Outlines of the stands are OpenStreetMap's. Where the decks, seats, masts and boards are was read off aerial pictures, and
// how they look off photographs on Wikimedia Commons and Street View, all of which were only looked at. Heights are
// estimates from those photographs. The boards round the field and the scores are made up, and carry no brands.
// Loaded after city/south.js and before the page makes its ground, which this file levels.
{
const Y=15.4 // the field, above the sea
const WHITE=0xeeeeea,CREAM=0xe6dcc2,CONCRETE=0xa9a8a2,SHADE=0x77766f,ROOF=0x5f7d70,ROOF2=0x7a9a8c,DARK=0x33393b,STEEL=0xdfe3e3
const V=(a,b)=>[b[0]-a[0],b[1]-a[1]],len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),lerp=(a,b,t)=>a+(b-a)*t,mix=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t))

// ---------------------------------------------------------------- lines along the front of the seats
// at(s,d) is the place s metres along a line and d metres back from it, away from the field
// end: the way that the wall runs where the line stops. The line may go on turning before it, but the stand doesn't
const MIDDLE=[7753,6394]
function run(points,step=3.2,smooth=true,end=null){
 let p=points
 if(smooth)for(let k=0;k<2;k++)p=[p[0],...p.slice(1).flatMap((q,i)=>[mix(p[i],q,i?.25:0),mix(p[i],q,i===p.length-2?1:.75)]).slice(1,-1),p.at(-1)]
 let l=[0];for(let i=1;i<p.length;i++)l.push(l[i-1]+len(p[i-1],p[i]))
 let L=l.at(-1),n=Math.round(L/step),on=s=>{let i=1;while(i<l.length-1&&l[i]<s)i++;return mix(p[i-1],p[i],(s-l[i-1])/(l[i]-l[i-1]||1))}
 let F=Array.from({length:n+1},(_,i)=>on(L*i/n))
 let N=F.map((q,i)=>{let [a,b]=V(F[Math.max(0,i-2)],F[Math.min(n,i+2)]),m=Math.hypot(a,b),o=[b/m,-a/m],c=V(MIDDLE,q);return o[0]*c[0]+o[1]*c[1]<0?[-o[0],-o[1]]:o})
 if(end){let turn=i=>N[i][0]*end[1]-N[i][1]*end[0],way=turn(n);for(let i=n;i>=0&&turn(i)*way>0;i--)N[i]=end}
 let at=(i,d)=>{let k=Math.min(n-1,Math.max(0,Math.floor(i))),e=j=>[F[j][0]+N[j][0]*d,F[j][1]+N[j][1]*d];return mix(e(k),e(k+1),i-k)} // straight from one point to the next, so that pieces meet without a gap
 let out=i=>{let k=Math.min(n,Math.round(i));return N[k]}
 return {n,L,at,out,F,near:q=>{let b=1e9,j=0;F.forEach((f,i)=>{let d=len(f,q);if(d<b){b=d;j=i}});return j}}}
// the west side and the south, in one line from the big screen to the oaks
const SOUTH=run([[7711.7,6333.3],[7706.5,6338.6],[7702.5,6344.1],[7683.5,6377.6],[7681.2,6383.3],[7679.3,6390.3],[7678.5,6396.4],[7678.4,6402.5],[7678.9,6407.7],[7679.7,6411.7],[7680.8,6415.7],[7682.6,6420.5],[7684.8,6425.1],[7687.5,6429.5],[7690,6432.8],[7693.5,6436.6],[7698.1,6440.8],[7703.1,6444.3],[7732.3,6460.8],[7738.5,6463.7],[7743.6,6465.4],[7750.2,6466.7],[7756.6,6467.2],[7762.9,6466.9],[7769.1,6465.7],[7775.2,6463.9],[7780.9,6461.3],[7785.5,6458.5]],3.2,true,[.312,.95])
const EAST=run([[7817.2,6354.8],[7819,6363.9],[7822,6371],[7823.8,6378.5],[7824.6,6386.2],[7824.2,6393],[7823.2,6398.9],[7821.4,6404.7],[7819,6410.2]])
const CORNER=run([[7806.6,6336.9],[7810.9,6337.9],[7813.5,6339.1],[7816.6,6342],[7818.4,6345]],2.6)
const NORTH=run([[7770.4,6326.5],[7799.4,6342.8]],3.35,false)
const GLASS=run([[7713.7,6308.3],[7727.3,6303.3],[7736.8,6301.3],[7747.8,6301.2],[7757.8,6302.2],[7767.6,6304],[7776.7,6307.6]],3.3)
const W0=SOUTH.near([7680.4,6414.5]),W1=SOUTH.near([7731.5,6460.4]),S0=SOUTH.near([7737.5,6463.3]),S1=SOUTH.n // where one stand ends and the next begins

// ---------------------------------------------------------------- the ground
const OUTSIDE=[...SOUTH.F.map((_,i)=>SOUTH.at(i,17)),[7800,6476],[7830,6440],...[...EAST.F.keys()].reverse().map(i=>EAST.at(i,20)),[7826,6326],[7800,6312],[7777,6309],[7746,6303],[7714,6309],[7700,6318]]
const BANK=[[7821.5,6411.5],[7815.6,6424],[7806.8,6438.4],[7797.5,6450.8],[7788,6459.6]] // the edge of the field below the oaks
const ring=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const beyond=(x,z)=>{let best=1e9;for(let i=1;i<BANK.length;i++){let [a,b]=[BANK[i-1],BANK[i]],d=V(a,b),t=Math.min(1,Math.max(0,((x-a[0])*d[0]+(z-a[1])*d[1])/(d[0]**2+d[1]**2))),q=mix(a,b,t);best=Math.min(best,len(q,[x,z]))}return best}
for(let i=0;i<20;i++)for(let j=0;j<21;j++){
 let x=7624+14*i,z=6236+14*j;if(!ring(x,z,OUTSIDE))continue
 let k=BANK.findIndex((b,m)=>m&&(BANK[m][0]-BANK[m-1][0])*(z-BANK[m-1][1])-(BANK[m][1]-BANK[m-1][1])*(x-BANK[m-1][0])<0&&ring(x,z,[BANK[0],BANK.at(-1),[7800,6476],[7845,6425]]))
 CITY.heights.push([x,z,Y+(k>0?Math.min(3,.12*beyond(x,z)):0)])}
CITY.heights.push([7722,6306,Y+1],[7736,6306,Y+1.2],[7750,6306,Y+1.2],[7764,6306,Y+1],[7722,6292,Y+1],[7736,6292,Y+1.2],[7750,6292,Y+1.2],[7764,6292,Y+1],[7778,6306,Y],[7778,6292,Y-.2],[7792,6306,Y-.3],[7792,6292,Y-.5],[7806,6320,Y-.2],[7806,6306,Y-.7],[7820,6320,Y-.4])

// ---------------------------------------------------------------- drawing
const kind=(t,seed=.3)=>[t,seed,0,0]
// a flat face through its corners, seen from the side that `out` points to; without it from both
function face(s,q,col,out,type=8,win=NOWIN,uv=null,extra=null){
 let n=[0,0,0];q.forEach((a,i)=>{let b=q[(i+1)%q.length];n[0]+=(a[1]-b[1])*(a[2]+b[2]);n[1]+=(a[2]-b[2])*(a[0]+b[0]);n[2]+=(a[0]-b[0])*(a[1]+b[1])})
 let l=Math.hypot(...n);if(l<1e-6)return;n=n.map(v=>v/l)
 if(out&&n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0){q=[...q].reverse();if(uv)uv=[...uv].reverse();n=n.map(v=>-v)}
 let c=typeof col==='number'?C3(col):col
 if(!uv){let t=[q[1][0]-q[0][0],q[1][1]-q[0][1],q[1][2]-q[0][2]],m=Math.hypot(...t)||1;t=t.map(v=>v/m);if(Math.abs(t[1])>.7){t=[n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]]}
  let u=[n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]]
  uv=q.map(p=>{let d=[p[0]-q[0][0],p[1]-q[0][1],p[2]-q[0][2]];return [d[0]*t[0]+d[1]*t[1]+d[2]*t[2]+20,d[0]*u[0]+d[1]*u[1]+d[2]*u[2]+20]})}
 quad(s,q,n,c,uv,win,extra||kind(type));if(!out)quad(s,[...q].reverse(),n.map(v=>-v),c,[...uv].reverse(),win,extra||kind(type))}
const up=[0,1,0],down=[0,-1,0]
const place=(R,i,d,y)=>{let [x,z]=R.at(i,d);return [x,Y+y,z]}
const back=(R,i)=>{let o=R.out(i);return [o[0],0,o[1]]},front=(R,i)=>{let o=R.out(i);return [-o[0],0,-o[1]]}
const side=(R,i,k)=>{let [x,z]=R.out(i),v=V(R.at(Math.max(0,i-1),0),R.at(Math.min(R.n,i+1),0)),w=z*v[0]-x*v[1]<0===!!k?-1:1;return [z*w,0,-x*w]} // square to the wall that ends a stand at i. k: the end where the line stops
// upright strip of a line from i to j at distance d; glass takes panes instead of a plain colour
const wallOn=(s,R,i,j,d,y0,y1,col,out,type=8)=>face(s,[place(R,i,d,y0),place(R,j,d,y0),place(R,j,d,y1),place(R,i,d,y1)],col,out,type)
function glassOn(s,R,i,j,d,y0,y1,out,{storey=y1-y0,pane=1.6,post=.035,rail=.05,solid=0,frame=233,col=0x2f4448}={}){
 let l=len(R.at(i,d),R.at(j,d)),h=y1-y0;face(s,[place(R,i,d,y0),place(R,j,d,y0),place(R,j,d,y1),place(R,i,d,y1)],col,out,22,[pane,post,rail,solid],[[0,0,l,storey],[l,0,l,storey],[l,h,l,storey],[0,h,l,storey]],[22,(i*.37)%1,frame,0])}
// windows in a rear wall, a storey each fh metres
function windowsOn(s,R,i,j,d,y0,y1,col,fh,win,seed=.2){let a=R.at(i,d),b=R.at(j,d),o=R.out((i+j)/2),l=len(a,b),v=V(a,b).map(q=>q/l),n=[-v[1],v[0]];if(n[0]*o[0]+n[1]*o[1]<0)n=n.map(q=>-q);panel(s,(a[0]+b[0])/2,(a[1]+b[1])/2,Y+y0,Y+y1,l,n[0],n[1],C3(col),win,[1,seed,0,.5],fh)}
// a box along a line: from i to j, d0 to d1, y0 to y1
function slab(s,R,i,j,d0,d1,y0,y1,col,ends=[0,0]){
 let P=(a,d,y)=>place(R,a,d,y)
 face(s,[P(i,d0,y0),P(j,d0,y0),P(j,d0,y1),P(i,d0,y1)],col,front(R,(i+j)/2));face(s,[P(i,d1,y0),P(j,d1,y0),P(j,d1,y1),P(i,d1,y1)],col,back(R,(i+j)/2))
 face(s,[P(i,d0,y1),P(j,d0,y1),P(j,d1,y1),P(i,d1,y1)],col,up);face(s,[P(i,d0,y0),P(j,d0,y0),P(j,d1,y0),P(i,d1,y0)],col,down)
 for(let k of [0,1])if(ends[k]){let a=k?j:i;face(s,[P(a,d0,y0),P(a,d1,y0),P(a,d1,y1),P(a,d0,y1)],col,side(R,a,k))}}
const post=(s,R,i,d,y0,y1,w,col)=>{let [x,z]=R.at(i,d),o=R.out(i);block(s,x,z,Y+y0,y1-y0,w,w,o[0],o[1],C3(col),8,.3,false)}

// ---------------------------------------------------------------- rows of seats
const DEEP=.85,AISLE=1.3 // a row from front to back, and the width of the steps between two blocks
// bowl: the concrete, drawn from afar. aisle: every so many pieces of the line there are steps up. rise: of one row
const steps=(B,i)=>(i-B.i0)%B.aisle===0
function concrete(B){
 let {R,i0,i1,rows,rise,y0=.75,d0=0,low=-2.5,end=[1,1],body=true}=B,D=rows*DEEP,s=store('shell',...R.at((i0+i1)/2,D/2)),P=(i,d,y)=>place(R,i,d,y),top=y0+rows*rise
 for(let i=i0;i<i1;i++){
  let j=i+1,f=front(R,i+.5),a=steps(B,i)?i+AISLE/len(R.F[i],R.F[j]):i
  if(body)wallOn(s,R,i,j,d0,low,y0,CONCRETE,f)
  for(let r=0;r<rows;r++){let d=d0+r*DEEP,y=y0+r*rise
   face(s,[P(i,d,y),P(j,d,y),P(j,d+DEEP,y),P(i,d+DEEP,y)],CONCRETE,up)
   if(r<rows-1)face(s,[P(a,d+DEEP,y),P(j,d+DEEP,y),P(j,d+DEEP,y+rise),P(a,d+DEEP,y+rise)],B.tint??0xc9cac6,f)
   if(a>i&&r<rows-1){let e=d+DEEP*.5,h=y+rise/2;wallOn(s,R,i,a,e,y,h,0x8f8e88,f);face(s,[P(i,e,h),P(a,e,h),P(a,d+DEEP,h),P(i,d+DEEP,h)],0x97968f,up);wallOn(s,R,i,a,d+DEEP,h,y+rise,0x8f8e88,f)}}
  let T=top-rise
  if(B.back!==false){wallOn(s,R,i,j,d0+D,low,T+1.05,B.wall??WHITE,back(R,i+.5));wallOn(s,R,i,j,d0+D-.2,T,T+1.05,B.wall??WHITE,f);face(s,[P(i,d0+D-.2,T+1.05),P(j,d0+D-.2,T+1.05),P(j,d0+D,T+1.05),P(i,d0+D,T+1.05)],B.wall??WHITE,up)}
  if(!body)wallOn(s,R,i,j,d0,y0-.5,y0+.4,B.wall??WHITE,null) // a low rail along the front of an upper tier
  if(!body)face(s,[P(i,d0,y0-.5),P(j,d0,y0-.5),P(j,d0+D,T-.5),P(i,d0+D,T-.5)],SHADE,down)}
 for(let k of [0,1])if(end[k]){let i=k?i1:i0,q=[P(i,d0,body?low:y0-.5)],o=side(R,i,k);q.push(P(i,d0,y0+.95),P(i,d0+D,top-rise+.95),P(i,d0+D,body?low:top-rise-.5));face(s,q,B.wall??WHITE,o);let g=[P(i,d0,y0-.1),P(i,d0,y0+.95),P(i,d0+D,top-rise+.95),P(i,d0+D,top-rise-.1)];face(s,g,B.wall??WHITE,o.map(v=>-v))}}
let seatMap=null
function seatTexture(){ // eight seats, 4 m. Upper half their backs, lower half what one sits on
 if(seatMap)return seatMap
 let c=document.createElement('canvas');c.width=512;c.height=128;let g=c.getContext('2d')
 ;['#f1f2f1','#e3e5e5','#f4f4f2','#d9dcdc','#eceeed','#e6e8e8','#f2f2f0','#dde0e0'].forEach((k,i)=>{g.fillStyle=k;g.beginPath();g.roundRect(i*64+5,4,54,64,[14,14,0,0]);g.fill();g.fillRect(i*64+5,64,54,58);g.fillStyle='rgba(0,0,0,.16)';g.fillRect(i*64+10,50,44,10);g.fillStyle='rgba(0,0,0,.10)';g.fillRect(i*64+5,108,54,14)})
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.anisotropy=8;return seatMap=t}
// the seats themselves, close by: a leaning back and a pan for each, cut out of one strip a block wide
function seats(list){
 let p=[],n=[],u=[],c=[]
 let add=(q,N,uv,col)=>{for(let k of [0,1,2,0,2,3]){p.push(...q[k]);n.push(...N);u.push(...uv[k]);c.push(col.r,col.g,col.b)}}
 for(let {B,from,to} of list){let {R,rows,rise,y0=.75,d0=0,skip}=B,col=C3(B.seat??0xffffff)
  for(let i=from;i<to;i++){
   let l=len(R.F[i],R.F[i+1]),a=steps(B,i)?i+(AISLE+.1)/l:i,b=i+1-(steps(B,i+1)?.1/l:0),f=R.out(i),N=[-f[0]*.9,.43,-f[1]*.9]
   for(let r=0;r<rows;r++){if(skip?.(i,r))continue
    let y=y0+r*rise,d=d0+r*DEEP,w=(b-a)*len(R.at(i,d),R.at(i+1,d)),m=Math.max(1,Math.round(w/.5))/8,t=((i*3+r*5)%8)/8,P=(k,e,h)=>place(R,k,d+e,y+h)
    add([P(a,.56,.38),P(b,.56,.38),P(b,.7,.82),P(a,.7,.82)],N,[[t,.5],[t+m,.5],[t+m,1],[t,1]],col)
    add([P(a,.16,.42),P(b,.16,.42),P(b,.56,.38),P(a,.56,.38)],[0,1,0],[[t,.02],[t+m,.02],[t+m,.48],[t,.48]],col)}}}
 own(p,n,u,c,{map:seatTexture().clone(),alphaTest:.5},{solid:false})}
// a mesh that belongs to the square and goes with it
function own(p,n,u,c,look,data={}){
 if(!p.length)return
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));if(c)g.setAttribute('color',new T.Float32BufferAttribute(c,3))
 look.map.needsUpdate=true;let o=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:!!c,roughness:.7,envMapIntensity:.5,...look}));o.userData.still=true;Object.assign(o.userData,data);o.receiveShadow=true;plaques.add(o);return o}

// ---------------------------------------------------------------- a stand with decks above the seats
// decks: [height, distance of its front, colour of its front, rows of seats on it]. eave and ridge: [distance, height].
// deep(i): how far back it reaches
const DECK=1.0
function pavilion(A){
 let {R,i0,i1,decks,eave,ridge,deep,wall=WHITE,rear=wall,under,posts=3,glass=0x2f4448,awnings,fh=3.5,win=[3.4,.42,1,2.3]}=A,s=store('shell',...R.at((i0+i1)/2,ridge[0])),P=(i,d,y)=>place(R,i,d,y),low=-3
 let H=k=>decks[k+1]?.[0]??eave[1],room=3.1,floor=A.floor??.3,storey=h=>floor+fh*Math.ceil((h-floor)/fh)
 for(let i=i0;i<i1;i++){
  let j=i+1,m=i+.5,f=front(R,m),b=back(R,m),D=deep(m),D0=deep(i),D1=deep(j)
  // open floor below the first deck: a dark glazed wall at the back
  glassOn(s,R,i,j,under[0],under[1],decks[0][0]-.3,f,{col:0x20282b,frame:222,pane:2.4});wallOn(s,R,i,j,under[0],low,under[1],wall)
  decks.forEach(([y,d,col],k)=>{
   let top=H(k),g=d+room
   face(s,[P(i,d,y-.35),P(j,d,y-.35),P(j,d,y+DECK),P(i,d,y+DECK)],col,f)
   face(s,[P(i,d+.12,y),P(j,d+.12,y),P(j,d+.12,y+DECK),P(i,d+.12,y+DECK)],WHITE,b);face(s,[P(i,d,y+DECK),P(j,d,y+DECK),P(j,d+.12,y+DECK),P(i,d+.12,y+DECK)],WHITE,up)
   face(s,[P(i,d+.12,y),P(j,d+.12,y),P(j,g,y),P(i,g,y)],0xb6b4ad,up)
   face(s,[P(i,d,y-.35),P(j,d,y-.35),P(j,under[0],y-.35),P(i,under[0],y-.35)],SHADE,down)
   glassOn(s,R,i,j,g,y,top-.7,f,{col:glass,pane:1.7,rail:.06,frame:322})
   wallOn(s,R,i,j,g,top-.7,top,wall,f)})
  if((i-i0)%2===0||i===i1-1)for(let [k,[y,d]] of decks.entries())post(s,R,i===i0?i+.08:i,d+room-.35,y,H(k),.42,wall)
  // the roof: up from the eave to the ridge and down again to the rear wall
  let [e,he]=eave,[r,hr]=ridge,hb=he+.3,hip=A.hip||0,h=a=>hip?Math.min(1,Math.min(a-i0,i1-a)/hip):1,top=a=>he+(hr-he)*h(a),cols=[ROOF,ROOF2]
  if(i-i0<hip||i1-i<=hip){ // the ends slope as well
   face(s,[P(i,lerp(e,e,1),he),P(j,e,he),P(j,lerp(e,r,h(j)),top(j)),P(i,lerp(e,r,h(i)),top(i))],ROOF2,up,12);face(s,[P(i,lerp(D0,r,h(i)),lerp(hb,hr,h(i))),P(j,lerp(D1,r,h(j)),lerp(hb,hr,h(j))),P(j,D1+.6,hb),P(i,D0+.6,hb)],ROOF2,up,12)
   face(s,[P(i,lerp(e,r,h(i)),top(i)),P(j,lerp(e,r,h(j)),top(j)),P(j,lerp(D1,r,h(j)),lerp(hb,hr,h(j))),P(i,lerp(D0,r,h(i)),lerp(hb,hr,h(i)))],ROOF2,up,12)}
  else{face(s,[P(i,e,he),P(j,e,he),P(j,r,hr),P(i,r,hr)],ROOF2,up,12);face(s,[P(i,r,hr),P(j,r,hr),P(j,D1+.6,hb),P(i,D0+.6,hb)],ROOF,up,12)}
  face(s,[P(i,e,he-.35),P(j,e,he-.35),P(j,e,he),P(i,e,he)],WHITE,f);face(s,[P(i,D0+.6,he-.35),P(j,D1+.6,he-.35),P(j,D1+.6,hb),P(i,D0+.6,hb)],WHITE,b)
  face(s,[P(i,e,he-.35),P(j,e,he-.35),P(j,D1+.6,he-.35),P(i,D0+.6,he-.35)],0xcfcdc4,down)
  if(awnings&&i>i0&&i<i1-1){let [o,y]=awnings;for(let t of [0,.5])face(s,[P(i+t,e,he-.25),P(i+t+.5,e,he-.25),P(i+t+.25,e-o,he-y)],0xf6f6f2)} // white sails that stick out over the top deck
  // the wall to the street
  if(!A.plainBack){
   let a=R.at(i,D0),c=R.at(j,D1),q=len(a,c),v=V(a,c).map(w=>w/q),nn=[-v[1],v[0]],o=R.out(m);if(nn[0]*o[0]+nn[1]*o[1]<0)nn=nn.map(w=>-w)
   let base=storey(gnd(...R.at(m,D+.6))-Y+(A.clear||0)),X=(a[0]+c[0])/2,Z=(a[1]+c[1])/2 // plain up to the first floor that clears the pavement
   panel(s,X,Z,Y+low,Y+base,q,nn[0],nn[1],C3(rear),NOWIN,kind(8));panel(s,X,Z,Y+base,Y+hb-.35,q,nn[0],nn[1],C3(rear),win,[1,(i*.13)%1,0,.5],fh,0,q)}
  if((i-i0)%posts===1)post(s,R,i,A.posts0??decks[0][1]+1.6,under[2]??-1,decks[0][0]-.35,.75,A.column??WHITE)}
 // the two ends, as far forward as each deck
 for(let k of [0,1]){let i=k?i1:i0,o=side(R,i,k),D=deep(i),hb=eave[1]
  face(s,[P(i,under[0],low),P(i,D,low),P(i,D,decks[0][0]-.35),P(i,under[0],decks[0][0]-.35)],wall,o);face(s,[P(i,under[0]-.2,under[1]),P(i,D,under[1]),P(i,D,decks[0][0]-.35),P(i,under[0]-.2,decks[0][0]-.35)],wall,o.map(v=>-v))
  decks.forEach(([y,d,col],m)=>{let t=H(m),g=d+room-.3
   face(s,[P(i,d,y-.35),P(i,g,y-.35),P(i,g,y+DECK),P(i,d,y+DECK)],col,o);face(s,[P(i,d,y),P(i,g,y),P(i,g,y+DECK),P(i,d,y+DECK)],WHITE,o.map(v=>-v))
   face(s,[P(i,g,y-.35),P(i,D,y-.35),P(i,D,t),P(i,g,t)],wall)})
  if(!A.plainBack){let e=Math.max(under[0],decks.at(-1)[1]+room)+1,c=R.at(i,(e+D)/2),l=D-e-.8,m=Math.hypot(o[0],o[2]),b=storey(gnd(...R.at(i,D))-Y);panel(s,c[0]+o[0]/m*.04,c[1]+o[2]/m*.04,Y+b,Y+b+fh*Math.floor((hb-.3-b)/fh),l,o[0]/m,o[2]/m,C3(wall),win,[1,.4+k*.2,0,.5],fh)}
  if(!A.hip)face(s,[P(i,eave[0],hb-.35),P(i,ridge[0],ridge[1]),P(i,D,hb-.1)],wall,o)
  else face(s,[P(i,eave[0],hb-.35),P(i,D+.6,hb-.35),P(i,D+.6,hb+.3),P(i,D,hb+.3),P(i,eave[0],hb)],WHITE,o)}
 // little lanterns on the ridge
 for(let i of A.lanterns||[]){let [x,z]=R.at(i,A.lanternAt??ridge[0]),o=R.out(i),y=Y+(A.lanternY??ridge[1])-.5
  block(s,x,z,y,1.7,1.5,1.5,o[0],o[1],C3(0x6f9a8a),8,.3,false);let q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+(a*o[1]+b*o[0])*1.25,y+1.7,z+(-a*o[0]+b*o[1])*1.25])
  q.forEach((v,k)=>{let w=q[(k+1)%4],t=[x,y+2.7,z];face(s,[v,w,t],ROOF,[(v[0]+w[0])/2-x,.6,(v[2]+w[2])/2-z],12)});face(s,q,SHADE,down);block(s,x,z,y+2.6,1.7,.07,.07,1,0,C3(STEEL),8,.3,false)}}
// a tower on four corners with a pointed roof
function tower(q,y1,wall,roofCol,peak=2.6){
 let c=[0,1].map(k=>q.reduce((a,p)=>a+p[k],0)/q.length),s=store('shell',...c),low=Math.min(...q.map(p=>gnd(...p)))-1.5,over=q.map(p=>[c[0]+(p[0]-c[0])*1.12,Y+y1,c[1]+(p[1]-c[1])*1.12])
 q.forEach((a,i)=>{let b=q[(i+1)%q.length],l=len(a,b),v=V(a,b).map(w=>w/l),n=[-v[1],v[0]],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(n[0]*(m[0]-c[0])+n[1]*(m[1]-c[1])<0)n=n.map(w=>-w)
  panel(s,...m,low,Y+y1,l,n[0],n[1],C3(wall),[l/2.01,.24,1.2,2.2],[1,.6,0,.5],3.6,0,l,Y+.2)
  face(s,[over[i],over[(i+1)%q.length],[c[0],Y+y1+peak,c[1]]],roofCol,[n[0],1,n[1]],12)})
 face(s,over,SHADE,down)}

// ---------------------------------------------------------------- the floodlights: [x, z, height, rows of lamps, lamps in a row]
const MASTS=[[7685.4,6327.6,54,8,6],[7650.6,6417.6,54,8,6],[7747,6276.5,54,8,6],[7842.6,6327.6,54,8,6],[7748,6511.5,54,8,6],[7826.6,6430.4,33,5,8]]
function mast([x,z,h,rows,wide]){
 let s=store('shell',x,z),g=gnd(x,z)-1,top=Y+h,[u,v]=V([x,z],MIDDLE),l=Math.hypot(u,v),n=10,R=[.72,.34];u/=l;v/=l
 let P=(k,r,y)=>[x+r*Math.cos(k/n*2*Math.PI),y,z+r*Math.sin(k/n*2*Math.PI)]
 for(let k=0;k<n;k++){let m=(k+.5)/n*2*Math.PI;face(s,[P(k,R[0],g),P(k+1,R[0],g),P(k+1,R[1],top),P(k,R[1],top)],0xb9c2c6,[Math.cos(m),0,Math.sin(m)])}
 for(let r=0;r<rows;r++){let y=top-.4-r*1.25,W=wide*1.05
  block(s,x+u*.55,z+v*.55,y,.12,W,.14,u,v,C3(0x8d979b),8,.3)
  for(let k=0;k<wide;k++){let a=(k-(wide-1)/2)*1.05,X=x+u*.85+a*v,Z=z+v*.85-a*u;if(r===rows-1&&Math.abs(k-(wide-1)/2)<1)continue
   block(s,X,Z,y+.12,.5,.78,.42,u,v,C3(0x4a5054),8,.3);let q=[[-.36,.16],[.36,.16],[.36,.58],[-.36,.58]].map(([a,b])=>[X+a*v+u*.23,y+b,Z-a*u+v*.23]);face(s,q,0xf8f6e6,[u,0,v],13)}}
 block(s,x,z,top,2.4,.1,.1,1,0,C3(0x8d979b),8,.3,false)}

// ---------------------------------------------------------------- what stands where
const TIER={R:SOUTH,aisle:4,rise:.29}
const BOWLS=[
 {...TIER,name:'west',i0:0,i1:W0,rows:22,rise:.25},
 {...TIER,name:'southwest',i0:W0,i1:W1,rows:25,end:[1,1],skip:(i,r)=>i>=SCREEN-3&&i<SCREEN+3&&r>1&&r<20},
 {...TIER,name:'south',i0:S0,i1:S1,rows:13,rise:.24,seat:0xc4483c,tint:0xa8584c,wall:CREAM},
 {...TIER,name:'south upper',i0:S0,i1:S1,rows:13,rise:.36,d0:6.5,y0:5.9,body:false,back:false,wall:CREAM},
 {R:EAST,aisle:3,name:'east',i0:0,i1:EAST.n,rows:17,rise:.29},
 {R:CORNER,aisle:4,name:'corner',i0:0,i1:CORNER.n,rows:11,rise:.29},
 {R:NORTH,aisle:4,name:'north',i0:0,i1:NORTH.n,rows:18,rise:.27}]
const SCREEN=SOUTH.near([7714.4,6451]) // the sight screen stands in line with the pitch
const YELLOW=0xe8bf2c,BLUE=0x2b4fae
const PAVILIONS={
 southwest:{R:SOUTH,i0:W0,i1:W1,decks:[[10.3,17.4,YELLOW],[13.9,18.2,BLUE],[17.5,19.4,WHITE]],eave:[21.8,21.1],ridge:[29,24.4],deep:i=>Math.min(36.5,27.5+Math.max(0,i-W0)*4.4),under:[25,6.6,5.2],awnings:[3.2,1],column:0xe0b83a,posts0:20.2,
  lanterns:[1,.28,.5,.74,.04].map(t=>W0+1+(W1-W0-2)*(t===1?.97:t))},
 south:{R:SOUTH,i0:S0,i1:S1,decks:[[13.3,14.6,CREAM]],eave:[14,17.6],ridge:[25,22.4],deep:i=>Math.min(37,32+(S1-i)*.83),wall:CREAM,under:[17.8,9.8],rear:CREAM,hip:3,awnings:null,posts:99,floor:.05,clear:4.6,lanterns:[S0+3,(S0+S1)/2,S1-3],lanternY:22.2},
 east:{R:EAST,i0:0,i1:EAST.n,decks:[[7.9,14.6,YELLOW],[11.5,15.6,BLUE],[15.1,16.6,WHITE]],eave:[19.6,18.5],ridge:[26,21.3],deep:()=>31,under:[21,5.2],awnings:[3,1],column:0xe0b83a,posts0:17,win:[4.2,.24,1.1,2],lanterns:[1.5,EAST.n/2,EAST.n-1.5]},
 north:{R:NORTH,i0:0,i1:NORTH.n,decks:[[5.6,14.6,WHITE],[9.1,15.4,WHITE]],eave:[14.4,12.6],ridge:[23.5,16.6],deep:()=>31,under:[18,4.6],hip:2,posts:4,posts0:16}}

function glassHouse(){
 let R=GLASS,D=19.4,n=R.n,s=store('shell',...R.at(n/2,D/2)),P=(i,d,y)=>place(R,i,d,y),b0=1.1,f0=3.95,e=b0+4*f0,top=e+3.3
 for(let i=0;i<n;i++){let j=i+1,f=front(R,i+.5),b=back(R,i+.5)
  wallOn(s,R,i,j,0,-2,b0,0xdad9d2,f);glassOn(s,R,i,j,0,b0,e,f,{storey:f0,pane:1.65,post:.04,rail:.06,solid:.2,frame:455,col:0x274246})
  slab(s,R,i,j,-.25,.35,e-.1,e+.95,0x55696a) // rail of the terrace on the top floor
  face(s,[P(i,.35,e),P(j,.35,e),P(j,2.6,e),P(i,2.6,e)],CONCRETE,up);glassOn(s,R,i,j,2.6,e,top,f,{pane:1.65,rail:.05,frame:322,col:0x31474b})
  if(i%3===0)post(s,R,i||.06,.6,e,top,.4,WHITE)
  face(s,[P(i,-1.1,top),P(j,-1.1,top),P(j,9,top+2.7),P(i,9,top+2.7)],0x5a7f6d,up,12);wallOn(s,R,i,j,-1.1,top-.3,top,WHITE,f);face(s,[P(i,-1.1,top-.3),P(j,-1.1,top-.3),P(j,2.6,top-.3),P(i,2.6,top-.3)],0xd5d5cf,down)
  // behind the ridge a flat roof with the plant on it, inside a low wall
  wallOn(s,R,i,j,9,top+.9,top+2.7,0xb9bdba,b);face(s,[P(i,9,top+.9),P(j,9,top+.9),P(j,D,top+.9),P(i,D,top+.9)],0x9c9d99,up);wallOn(s,R,i,j,D-.25,top+.9,top+1.7,WHITE,f)
  face(s,[P(i,D-.25,top+1.7),P(j,D-.25,top+1.7),P(j,D,top+1.7),P(i,D,top+1.7)],WHITE,up)
  windowsOn(s,R,i,j,D,-2,top+1.7,0xe4e5e1,3.95,[3.3,.72,.9,2.8],.2)
  if(i%2){let [x,z]=R.at(i+.4,13.5),o=R.out(i);block(s,x,z,Y+top+.9,1.3+.5*(i%3),2.2,2.6,o[0],o[1],C3(i%4===1?0xd9dbd9:0x9fa6a7),8,.3,false)}}
 for(let k of [0,1]){let i=k?n:0,o=side(R,i,k)
  face(s,[P(i,0,-2),P(i,D,-2),P(i,D,top+1.7),P(i,9,top+1.7),P(i,9,top+2.7),P(i,-.2,top+.2),P(i,0,top)],0xeeeeea,o);face(s,[P(i,.3,e),P(i,2.7,e),P(i,2.7,top),P(i,.3,top)],0xeeeeea,o.map(v=>-v))
  for(let f=0;f<5;f++){let y=b0+f*f0+.7,t=k?1:-1,A=(d,h)=>{let [x,z]=R.at(i,d),m=Math.hypot(o[0],o[2]);return [x+o[0]/m*.03,Y+h,z+o[2]/m*.03]};face(s,[A(1.2,y),A(6.4,y),A(6.4,y+2.6),A(1.2,y+2.6)],0x274246,o,19,[4,1,.05,.3],[[0,0,5.2,2.6],[5.2,0,5.2,2.6],[5.2,2.6,5.2,2.6],[0,2.6,5.2,2.6]])}}}

// the big screen in the northwest corner, its back to the railway
const BIG={x:7697.6,z:6323.2,w:23,h:7.4,y:5.6},MANUAL={x:7815.2,z:6446.4,w:8.4,h:6.6,y:3.6}
const facing=B=>{let [u,v]=V([B.x,B.z],MIDDLE),l=Math.hypot(u,v);return [u/l,v/l]}
function bigScreen(){
 let {x,z,w,h,y}=BIG,[u,v]=facing(BIG),s=store('shell',x,z),at=(a,b)=>[x+a*v+b*u,z-a*u+b*v]
 block(s,x,z,Y+y,h,w,1.5,u,v,C3(0x2b2f31),8,.3)
 let q=[[-1,0],[1,0],[1,1],[-1,1]].map(([a,b])=>{let [X,Z]=at(a*(w/2-.1),.78);return [X,Y+y+.1+b*(h-.2),Z]});face(s,q,0x384a52,[u,0,v],13)
 for(let a of [-8.5,0,8.5])block(s,...at(a,-.2),Y-1.5,y+1.5,.8,.8,u,v,C3(0xc9cbc8),8,.3,false)
 block(s,...at(0,-3),Y-1.5,4.7,17,4.4,u,v,C3(WHITE),8,.3)} // the white rooms under it
function manual(){
 let {x,z,w,h,y}=MANUAL,[u,v]=facing(MANUAL),s=store('shell',x,z),at=(a,b)=>[x+a*v+b*u,z-a*u+b*v]
 block(s,x,z,Y+y,h,w,1.6,u,v,C3(0x1d2021),8,.3);block(s,x,z,Y+y+h,1.0,w+.2,1.7,u,v,C3(0xd9cf55),8,.3);block(s,x,z,Y+y-1.0,1.0,w,1.6,u,v,C3(0xe9e2b0),8,.3)
 for(let a of [-3.2,3.2])block(s,...at(a,0),gnd(...at(a,0))-.6,Y+y-gnd(...at(a,0))-.3,.4,.4,u,v,C3(0x3c4548),8,.3,false)}
// tan sails over the back rows on the railway side
const SAILS=Array.from({length:8},(_,k)=>4.2+k*2.55).filter(i=>i<W0-2.4)
function sail(i){
 let R=SOUTH,s=store('shell',...R.at(i,18)),h=9.4,w=1.2,P=(a,d,y)=>place(R,i+a*w,d,y),c=[P(-1,12.5,h-.9),P(1,12.5,h-.3),P(1,22,h-.9),P(-1,22,h-.3)],m=P(0,17.2,h+1.5)
 c.forEach((q,k)=>{let r=c[(k+1)%4];face(s,[q,r,m],k%2?0xc7a577:0xd0b083,up);face(s,[q,r,m],0xa88a60,down)})
 for(let [a,d] of [[-1,12.5],[1,12.5]])post(s,R,i+a*w,d,3,h-.4,.16,0xe9ebea)
 for(let a of [-1,1])post(s,R,i+a*w,22,-2,h-.4,.16,0xe9ebea)}

// ---------------------------------------------------------------- pictures: the boards round the field, the scores, the grass
const picture=(w,h,draw)=>{let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const boards=()=>picture(1024,128,g=>{g.textAlign='center';g.textBaseline='middle';[['#b3262b','#ffffff','NEWLANDS'],['#f2f2ee','#1f3b6e','CAPE TOWN'],['#1f3b6e','#ffffff','NEWLANDS'],['#ffffff','#2b7a45','WESTERN PROVINCE'],['#2b7a45','#ffffff','NEWLANDS'],['#e8bf2c','#23262a','CAPE TOWN'],['#23262a','#ffffff','NEWLANDS'],['#f2f2ee','#b3262b','WESTERN CAPE']].forEach(([a,b,t],i)=>{let x=i%4*256,y=(i>>2)*64;g.fillStyle=a;g.fillRect(x,y,256,64);g.fillStyle=b;g.font='900 '+(t.length>9?23:36)+'px Arial';g.fillText(t,x+128,y+34)})})
const scores=()=>picture(1024,330,g=>{
 g.fillStyle='#0b0d0e';g.fillRect(0,0,1024,330);g.fillStyle='#e8bf2c';g.fillRect(0,0,1024,30);g.fillRect(0,300,1024,30);g.fillStyle='#111';g.font='900 22px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('N E W L A N D S      C A P E   T O W N',512,16);g.fillText('W E S T E R N   P R O V I N C E',512,316)
 g.font='700 21px Arial';[['1','64'],['4','31'],['WKTS','3'],['TOTAL','187'],['OVERS','42.3'],['EXTRAS','9'],['LAST MAN','22'],['TARGET','--']].forEach(([a,b],i)=>{let x=30+(i>>2)*230,y=70+i%4*58;g.textAlign='left';g.fillStyle='#e9ecec';g.fillText(a,x,y);g.fillStyle='#f3c63b';g.textAlign='right';g.font='900 30px Arial';g.fillText(b,x+195,y);g.font='700 21px Arial'})
 let s=g.createLinearGradient(0,30,0,300);s.addColorStop(0,'#5b9bd2');s.addColorStop(.7,'#cfe0e6');g.fillStyle=s;g.fillRect(500,34,518,262);g.fillStyle='#5c6b66';g.beginPath();g.moveTo(500,240);for(let [x,y] of [[500,150],[560,120],[640,128],[700,170],[735,190],[790,120],[815,100],[850,140],[920,150],[1018,200],[1018,240]])g.lineTo(x,y);g.fill();g.fillStyle='#4f8a3a';g.fillRect(500,232,518,64);g.fillStyle='#c9b389';g.fillRect(690,250,140,12)}) // a drawn mountain over a drawn field
const scoresByHand=()=>picture(512,400,g=>{g.fillStyle='#17191a';g.fillRect(0,0,512,400);g.fillStyle='#e9ecec';g.textBaseline='middle';g.font='700 26px Arial';[['TOTAL','187'],['WICKETS','3'],['OVERS','42'],['LAST WICKET','151'],['LAST MAN','22'],['TARGET','0']].forEach(([a,b],i)=>{let y=48+i*60;g.textAlign='right';g.fillText(a,300,y);g.fillStyle='#000';g.fillRect(325,y-24,150,48);g.fillStyle='#f4f4f0';g.textAlign='center';g.font='900 38px Arial';g.fillText(b,400,y+2);g.font='700 26px Arial'})})
function sheet(B,map,glow){
 let [u,v]=facing(B),b=B===BIG?.84:.84,p=[],n=[],t=[],q=[[-1,0],[1,0],[1,1],[-1,1]];for(let k of [0,1,2,0,2,3]){let [a,h]=q[k];p.push(B.x+a*(B.w/2-.15)*v+u*b,Y+B.y+.15+h*(B.h-.3),B.z-a*(B.w/2-.15)*u+v*b);n.push(u,0,v);t.push((a+1)/2,h)}
 own(p,n,t,null,{map,side:T.FrontSide,...(glow?{emissive:new T.Color(0xffffff),emissiveMap:map,emissiveIntensity:.5}:{})},{solid:false})}
// grass: stripes from the mower and the square in the middle, laid over the ground of the game
const PITCH={x:7746,z:6393,u:[.479,-.878],v:[.878,.479]} // u: from the Wynberg end to the Kelvin Grove end
const EDGE=[...SOUTH.F.map((_,i)=>SOUTH.at(i,-1.4)),...[...BANK].reverse(),...[...EAST.F.keys()].reverse().map(i=>EAST.at(i,-1.4)),[7812.4,6349.4],[7807.8,6345.2],...[...NORTH.F.keys()].reverse().map(i=>NORTH.at(i,-1.4)),[7765.6,6323.8],[7757,6321.6],[7746,6320.6],[7734,6321.6],[7724,6325.4],[7716.6,6330.2]]
function grass(){
 let mown=picture(1024,1024,g=>{ // a chequer, 170 m across
  g.clearRect(0,0,1024,1024);let m=1024/170;g.translate(512,512);g.scale(m,m)
  for(let [a,b,c] of [[PITCH.u,PITCH.v,.05],[PITCH.v,PITCH.u,.035]])for(let k=-14;k<14;k++){g.fillStyle=k%2?`rgba(255,255,190,${c})`:`rgba(0,25,0,${c*1.7})`;g.beginPath();for(let [s,t] of [[-90,k*6],[90,k*6],[90,k*6+6],[-90,k*6+6]])g.lineTo(a[0]*s+b[0]*t,a[1]*s+b[1]*t);g.fill()}})
 lay(T.ShapeUtils.triangulateShape(EDGE.map(q=>new T.Vector2(...q)),[]).flatMap(t=>t.map(k=>EDGE[k])),([x,z])=>[(x-PITCH.x)/170+.5,.5-(z-PITCH.z)/170],mown,.03)
 let square=picture(1024,768,g=>{ // 44 by 33 m, the pitches run up and down
  let m=1024/44,R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect((x+22)*m,(y+16.5)*m,w*m,h*m)};g.clearRect(0,0,1024,768)
  R(-21,-15.5,42,31,'rgba(112,116,58,.55)')
  for(let k=-6;k<=6;k++){let main=k===0,c=main?'rgba(205,184,138,.95)':['rgba(150,128,82,.72)','rgba(122,118,66,.6)','rgba(166,141,96,.7)','rgba(108,112,58,.55)'][(k+8)%4];R(k*3.1-1.45,-14.5,2.9,29,c)
   if(k%3===0)for(let y of [-10.6,9.2])R(k*3.1-.8,y,1.6,1.4,'rgba(120,92,58,.6)')}
  let s=7919;for(let i=0;i<5200;i++){s=s*16807%2147483647;let x=s%1024;s=s*16807%2147483647;g.fillStyle=s%2?'rgba(255,240,200,.07)':'rgba(40,30,10,.07)';g.fillRect(x,s%768,2,1)}
  for(let e of [-1,1]){let y=e*10.06,p=e*(10.06-1.22),L=.055;R(-1.32,y-L/2,2.64,L,'#f7f7f2');R(-1.83,p-L/2,3.66,L,'#f7f7f2');for(let x of [-1.32,1.32])R(x-L/2,Math.min(p,p+e*2.44),L,2.44,'#f7f7f2')}})
 let P=(a,b)=>[PITCH.x+a*PITCH.v[0]+b*PITCH.u[0],PITCH.z+a*PITCH.v[1]+b*PITCH.u[1]],W=[22,16.5];lay([[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]].map(([a,b])=>P(a*W[0],b*W[1])),([x,z])=>{let a=(x-PITCH.x)*PITCH.v[0]+(z-PITCH.z)*PITCH.v[1],b=(x-PITCH.x)*PITCH.u[0]+(z-PITCH.z)*PITCH.u[1];return [a/44+.5,b/33+.5]},square,.04)}
function lay(tri,uv,map,y){
 let v=drapeOnGrid(tri.flat()),p=[],n=[],u=[];for(let i=0;i<v.length;i+=2){let q=[v[i],v[i+1]];p.push(q[0],gnd(...q)+y,q[1]);n.push(0,1,0);u.push(...uv(q))}
 let o=own(p,n,u,null,{map,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8},{solid:false});o.renderOrder=1}
// The fence with its boards runs right round the field. It is open at two gates, from the way in beside the north pavilion, wide
// enough for the roller, and halfway along the bank under the oaks, and wherever a step leads up to the seats.
const UP=[[SOUTH,8],[SOUTH,W0+4],[SOUTH,S0+8],[EAST,6],[CORNER,0],[NORTH,4]],GATES=[[7768,6325,3.3],[7806.8,6438.4,3.3],...UP.map(([R,i])=>[...R.at(i+.2,-1.4),2.2])],BOARDS=(()=>{
 let l=[0],p=[...EDGE,EDGE[0]];for(let i=1;i<p.length;i++)l.push(l[i-1]+len(p[i-1],p[i]))
 let n=Math.round(l.at(-1)/4),on=s=>{let i=1;while(l[i]<s&&i<l.length-1)i++;return mix(p[i-1],p[i],(s-l[i-1])/(l[i]-l[i-1]||1))},q=Array.from({length:n},(_,i)=>on(l.at(-1)*i/n));return q.map((a,i)=>[a,q[(i+1)%n]]).filter(([a,b])=>!GATES.some(g=>len(g,mix(a,b,.5))<g[2]))})()
function fence(list){
 let p=[],n=[],u=[]
 list.forEach(([a,b,k])=>{let y0=gnd(...a),y1=gnd(...b),[dx,dz]=V(a,b),l=Math.hypot(dx,dz),N=[dz/l,0,-dx/l],q=[[...a,y0-.1],[...b,y1-.1],[...b,y1+.95],[...a,y0+.95]],i=(k*5+(k>>2))%8,U=i%4/4,W=.5-(i>>2)*.5
  let inward=(MIDDLE[0]-a[0])*N[0]+(MIDDLE[1]-a[1])*N[2]>0,rev=(dx*(MIDDLE[1]-a[1])-dz*(MIDDLE[0]-a[0]))>0
  if(!inward)N=N.map(v=>-v)
  let front=dz*N[0]-dx*N[2]<0 // seen from the field; the back is plain
  for(let m of front?[0,1,2,0,2,3]:[0,2,1,0,3,2]){let [x,z,y]=q[m],s=m===1||m===2?1:0;p.push(x,y,z);n.push(...N);u.push(U+(rev?s:1-s)*.25,W+(m>1?.5:0))}
  furniture.push([...a,...b,.08,true]);let t=store('trim',...a);face(t,q.map(([x,z,y])=>[x-N[0]*.03,y,z-N[2]*.03]),0xb9bdbb,N.map(v=>-v));block(t,...a,y0-.1,1.2,.08,.08,N[0],N[2],C3(0x9da3a4),8,.3,false)})
 own(p,n,u,null,{map:boards(),side:T.FrontSide})}
// The rope: four and a half metres in from the boards, on wedges of cloth, in one line right round the field. The corners of the
// edge are rounded off, so that it runs in a curve
const ROPE=(()=>{let p=run([...EDGE,EDGE[0]],3,false).F.slice(0,-1),n=p.length,at=i=>p[(i+n)%n]
 p=p.map((q,i)=>{let [a,b]=V(at(i-2),at(i+2)),m=Math.hypot(a,b),o=[b/m,-a/m],c=V(q,MIDDLE);if(o[0]*c[0]+o[1]*c[1]<0)o=[-o[0],-o[1]];return [q[0]+o[0]*4.5,q[1]+o[1]*4.5]})
 for(let k=0;k<14;k++)p=p.map((q,i)=>mix(q,mix(at(i-1),at(i+1),.5),.5))
 return p})()
function rope(k,m){
 for(let i=k;i<m;i++){let n=ROPE.length,a=ROPE[i],b=ROPE[(i+1)%n],s=store('trim',...a),out=j=>{let [x,z]=V(ROPE[(j+n-1)%n],ROPE[(j+1)%n]),l=Math.hypot(x,z);return [z/l,-x/l]},o=out(i),u=out((i+1)%n),e=(q,w,d,y)=>[q[0]+w[0]*d,gnd(...q)+y,q[1]+w[1]*d]
  for(let d of [.17,-.17])face(s,[e(a,o,d,.01),e(b,u,d,.01),e(b,u,0,.26),e(a,o,0,.26)],i%4?0xf2f2ee:0xb3262b,[o[0]*d,.1,o[1]*d],13)}}
// white cloth over the seats behind the bowler's arm, and the screen above it
function sightScreen(){
 let B=BOWLS[1],s=store('trim',...SOUTH.at(SCREEN,8)),y=r=>.75+r*B.rise+.75,P=(i,r)=>place(SOUTH,i,r*DEEP,y(r))
 for(let i=SCREEN-3;i<SCREEN+3;i++){face(s,[P(i,2),P(i+1,2),P(i+1,19.6),P(i,19.6)],0xf5f5f1,up);wallOn(s,SOUTH,i,i+1,2*DEEP,.75+2*B.rise,y(2),0xf5f5f1,front(SOUTH,i))}
 let [x,z]=SOUTH.at(SCREEN,17.6),o=SOUTH.out(SCREEN);block(s,x,z,Y+5.6,3.7,15,.4,o[0],o[1],C3(0xb4b9ba),8,.3);block(s,...SOUTH.at(SCREEN,17.36),Y+6.1,2.7,8.6,.12,o[0],o[1],C3(0xf6f7f5),8,.3)}
function stepsUp(){for(let [R,i] of UP){let [x,z]=R.at(i,-.4),o=R.out(i),q=R.at(i+(AISLE/2+.05)/len(R.F[i],R.F[i+1]),-.4);block(store('trim',x,z),...q,Y-.4,.78,AISLE,.8,o[0],o[1],C3(0x97968f))}}
function wicket(){
 for(let e of [-1,1])for(let k of [-1,0,1]){let x=PITCH.x+e*10.06*PITCH.u[0]+k*.11*PITCH.v[0],z=PITCH.z+e*10.06*PITCH.u[1]+k*.11*PITCH.v[1];pole(0xe8c33a,x,.36,z,.045,.72,.045)}}
// shelters for the players in front of the boards, open to the field: a white roof that curves down behind the bench, and glass at the ends
function dugout(i){let R=SOUTH,s=store('trim',...R.at(i,-2)),o=R.out(i),l=4.6,y0=gnd(...R.at(i,-2.4)),at=(a,b)=>{let [x,z]=R.at(i,b);return [x+a*o[1],z-a*o[0]]},P=(a,[b,y])=>{let [x,z]=at(a,b);return [x,y0+y,z]}
 let arc=[[-3.3,2.3],[-2.8,2.24],[-2.3,2.04],[-1.95,1.7],[-1.8,1.2],[-1.8,0]],inside=arc.map(([b,y])=>[b-.05,y-.05])
 for(let k=1;k<arc.length;k++){let [b,y]=arc[k-1],[c,z]=arc[k],n=[y-z,c-b],N=w=>[o[0]*n[0]*w,n[1]*w,o[1]*n[0]*w];for(let [p,w,c] of [[arc,1,0xe3e7e8],[inside,-1,0xcfd4d5]])face(s,[P(-l/2,p[k-1]),P(l/2,p[k-1]),P(l/2,p[k]),P(-l/2,p[k])],c,N(w))}
 for(let e of [-l/2,l/2]){let w=Math.sign(e);for(let k of [1,-1])face(s,[[-3.3,0],...arc.slice().reverse()].map(q=>P(e+k*.02,q)),0x9fb0b6,[o[1]*w*k,0,-o[0]*w*k]);block(s,...at(e,-3.3),y0-.1,2.4,.08,.08,o[0],o[1],C3(STEEL),8,.3,false);furniture.push([...at(e,-3.3),...at(e,-1.8),.06,true])}
 block(s,...at(0,-2.15),y0+.4,.06,l-.2,.42,o[0],o[1],C3(0x2f3a44),8,.3,false);for(let a of [-1.8,0,1.8])block(s,...at(a,-2.15),y0-.1,.5,.08,.36,o[0],o[1],C3(STEEL),8,.3,false)
 furniture.push([...at(-l/2,-1.8),...at(l/2,-1.8),.06,true])}
// along Campground Road: a green steel fence on a low wall as far as the corner of the south stand, solid boards along some of it
const STREET=[[7839.8,6424.4],[7832.6,6433.6],[7823.2,6445.4],[7813.8,6457.2],[7808.8,6468.8],[7804.9,6476.2],[7802.2,6479.6],SOUTH.at(SOUTH.n,33.1)],CLOSED=[1,2,5]
function streetFence(){
 let kit=CITY.kit([0,0],[1,0]);STREET.slice(1).forEach((b,i)=>kit.stretch(STREET[i],b,CLOSED.includes(i)?'panel':'bars',CLOSED.includes(i)?{h:2.1,col:0x1f4a36,cap:0x1f4a36}:{h:2.1,foot:.5,piers:3.6,wall:0x8d8577,col:0x1f4a36}))}

// ---------------------------------------------------------------- trees: the oaks on the bank and those behind the south stands
const OAKS=[[7832,6419,15,10],[7826.5,6423.4,15.5,10],[7834.4,6426,16,11],[7820.6,6432.6,15,10],[7828.6,6435.6,16.5,11],[7823,6442.4,17,11],[7806.4,6452.6,15,10],[7815.6,6452.8,16.5,11],[7808,6462,16,11],[7800.8,6458.8,14.5,10],[7801.4,6466.8,16,10],[7803.2,6473.6,16,11],
 [7722,6313.6,5.6,3.6],[7736,6311.4,5.4,3.6],[7751,6311.2,6,4],[7765,6314.2,5.4,3.6],
 [7677,6489,13,10],[7690,6493,14,11],[7702,6501,14,10],[7716,6507,15,11],[7728,6513,14,10],[7762,6516,14,10],[7776,6512,13,9]]

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
const r1=v=>Math.round(v*10)/10
const outline=(R,i0,i1,d0,d1)=>{let f=typeof d1==='function'?d1:()=>d1,p=[];for(let i=i0;i<=i1;i++)p.push(R.at(i,d0));for(let i=i1;i>=i0;i--)p.push(R.at(i,f(i)));return p.map(q=>q.map(r1))}
const row=(floors,p,draw,paint=WHITE)=>{let a=0;p.forEach((q,i)=>{let r=p[(i+1)%p.length];a+=q[0]*r[1]-r[0]*q[1]});let b=[floors,Math.round(Math.abs(a/2)),p,'Newlands Cricket Ground',999,'local'];b.paint=paint;b.draw=draw;return b}
const square4=(B,d)=>{let [u,v]=facing(B);return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[r1(B.x+a*B.w/2*v+b*d*u),r1(B.z-a*B.w/2*u+b*d*v)])}
const TOWERS=[[[[7660.7,6465],[7654.6,6471.6],[7662.4,6478.7],[7668.4,6472.1]],19,WHITE,0x9aa88a],[[[7685.1,6477.8],[7682.3,6482.2],[7687.3,6485.2],[7690,6480.8]],13.5,WHITE,0x9aa88a],[[[7734.2,6502.4],[7731.8,6510],[7738.6,6512.1],[7741,6504.5]],19,CREAM,0x9aa88a]]
function buildings(){
 let B=Object.fromEntries(BOWLS.map(b=>[b.name,b])),bowl=(b,more)=>()=>{concrete(b);more?.()},shape=b=>outline(b.R,b.i0,b.i1,b.d0||0,b.rows*DEEP),stand=A=>outline(A.R,A.i0,A.i1,A.under[0],A.deep)
 return [
  row(1,shape(B.west),bowl(B.west,()=>{SAILS.forEach(sail);mast(MASTS[0])}),0xc9cac6),row(1,outline(SOUTH,W0,W1,0,21.25),bowl(B.southwest),0xc9cac6),row(7,stand(PAVILIONS.southwest),()=>{pavilion(PAVILIONS.southwest);mast(MASTS[1])}),
  row(1,shape(B.south),bowl(B.south),0xa8584c),row(6,stand(PAVILIONS.south),()=>{concrete(B['south upper']);for(let i=S0;i<S1;i++){let s=store('shell',...SOUTH.at(i,11));glassOn(s,SOUTH,i,i+1,11.15,3.4,7.3,front(SOUTH,i+.5),{col:0x20282b,frame:544,pane:2.4});wallOn(s,SOUTH,i,i+1,11.2,3.4,7.3,CREAM,back(SOUTH,i+.5))}
   for(let i of [S0,S1]){let P=(d,y)=>place(SOUTH,i,d,y),h=d=>5.4+(d-6.5)*.36/DEEP;face(store('shell',...SOUTH.at(i,14)),[P(11.05,-3),P(17.8,-3),P(17.8,h(17.55)),P(11.05,h(11.05))],CREAM)}
   pavilion(PAVILIONS.south);arches();mast(MASTS[4])},CREAM),
  row(1,shape(B.east),bowl(B.east,()=>mast(MASTS[5])),0xc9cac6),row(6,stand(PAVILIONS.east),()=>{pavilion(PAVILIONS.east);mast(MASTS[3])}),row(1,shape(B.corner),bowl(B.corner),0xc9cac6),
  row(1,shape(B.north),bowl(B.north),0xc9cac6),row(4,stand(PAVILIONS.north),()=>pavilion(PAVILIONS.north)),
  row(6,outline(GLASS,0,GLASS.n,0,19.4),()=>{glassHouse();mast(MASTS[2])},0x6f8583),
  row(4,square4(BIG,1),bigScreen,0x2b2f31),row(3,square4(MANUAL,.9),manual,0x1d2021),
  ...TOWERS.map(([q,h,w,c])=>row(Math.round(h/3.2),q,()=>tower(q,h,w,c),w))]}
// the ground floor of the south stand to the road: arched gates under a narrow green roof, and towards Campground Road an arcade
// of its own that stands out from the wall, with a cornice and iron gates in wide arches
function arches(){
 let {R,i0,i1,deep}=PAVILIONS.south,s=store('shell',...R.at((i0+i1)/2,37))
 for(let i=i0;i<i1;i++){let D=deep(i),E=deep(i+1),q=R.at(i,D),r=R.at(i+1,E),l=len(q,r),o=[(q[1]-r[1])/l,(r[0]-q[0])/l],a=mix(q,r,.5).map((v,k)=>v+o[k]*.04),g=gnd(...R.at(i+.5,D+1))-Y,b=[o[0],0,o[1]],w=1.15,p=[[-w,0],[w,0]];for(let k=0;k<=8;k++){let t=k/8*Math.PI;p.push([w*Math.cos(t),1.9+w*Math.sin(t)])}
  if(i>=i1-5){arcade(s,R,i,D,E,b,g);continue}
  face(s,p.map(([u,h])=>[a[0]+u*o[1],Y+g+h,a[1]-u*o[0]]),i%2?0x23302b:0x2f3436,b,13)
  let P=(k,d,y)=>place(R,k,deep(k)+d,y);face(s,[P(i,0,g+4.6),P(i+1,0,g+4.6),P(i+1,1.5,g+3.8),P(i,1.5,g+3.8)],ROOF2,up,12);face(s,[P(i,0,g+3.7),P(i+1,0,g+3.7),P(i+1,1.5,g+3.8),P(i,1.5,g+3.8)],0xcfcdc4,down)
  for(let k of [i,i+1])face(s,[P(k,0,g+3.7),P(k,1.5,g+3.8),P(k,0,g+4.6)],0xcfcdc4,null)}}
function arcade(s,R,i,D,E,out,g){
 let O=1.3,H=g+4.7,P=(k,d,y)=>place(R,i+k,D+(E-D)*k+d,y),L=len(R.at(i,D),R.at(i+1,E)),w=Math.min(1.35,L/2-.35)/L,h=w*L,arch=Array.from({length:9},(_,k)=>[.5-w*Math.cos(k/8*Math.PI),g+2.3+h*.8*Math.sin(k/8*Math.PI)])
 let q=(a,b,y0,y1,d,col,o=out,type=8)=>face(s,[P(a,d,y0),P(b,d,y0),P(b,d,y1),P(a,d,y1)],col,o,type)
 q(0,.5-w,-3,H,O,CREAM);q(.5+w,1,-3,H,O,CREAM);for(let k=1;k<9;k++){let [a,y]=arch[k-1],[b,z]=arch[k];face(s,[P(a,O,y),P(b,O,z),P(b,O,H),P(a,O,H)],CREAM,out);face(s,[P(a,O,y),P(b,O,z),P(b,O-.4,z),P(a,O-.4,y)],CREAM,down)}
 q(.5-w,.5+w,-3,H,.1,0x2f3436);for(let e of [.5-w,.5+w])face(s,[P(e,O,-3),P(e,O-.4,-3),P(e,O-.4,g+2.3),P(e,O,g+2.3)],CREAM)
 for(let [y0,y1,d] of [[H-.25,H,O+.22],[H-.6,H-.5,O+.1]]){q(0,1,y0,y1,d,WHITE);face(s,[P(0,0,y1),P(1,0,y1),P(1,d,y1),P(0,d,y1)],WHITE,up);face(s,[P(0,O,y0),P(1,O,y0),P(1,d,y0),P(0,d,y0)],WHITE,down)}
 for(let k of [0,1])face(s,[P(k,0,-3),P(k,O,-3),P(k,O,H),P(k,0,H)],CREAM)}
// the iron gates in its arches, drawn close by
function ironGates(){
 let {R,i1,deep}=PAVILIONS.south;for(let i=i1-5;i<i1;i++){let D=deep(i),E=deep(i+1),L=len(R.at(i,D),R.at(i+1,E)),w=Math.min(1.35,L/2-.35)/L,g=gnd(...R.at(i+.5,D+1))-Y,P=(k,y)=>place(R,i+k,D+(E-D)*k+1.1,y)
  face(store('rail',...R.at(i+.5,D+1)),[P(.5-w,g+.05),P(.5+w,g+.05),P(.5+w,g+2.3+w*L*.6),P(.5-w,g+2.3+w*L*.6)],0x23282a,null,17)}}
// behind the corner of the fence a room of glass stands up on one thick column. Its height is a guess
const LOOKOUT=[[7792,6476.1],[7795.7,6474],[7798.7,6479.3],[7793.6,6482.2]]
function lookout(){
 let c=[7795,6477.9],s=store('trim',...c),g=gnd(...c)-Y,at=([x,z],y,k=1)=>[c[0]+(x-c[0])*k,Y+y,c[1]+(z-c[1])*k],B=g+4,H=g+7.3
 LOOKOUT.forEach((a,i)=>{let b=LOOKOUT[(i+1)%4],l=len(a,b),o=[(b[1]-a[1])/l,0,(a[0]-b[0])/l];if((a[0]+b[0]-2*c[0])*o[0]+(a[1]+b[1]-2*c[1])*o[2]<0)o=o.map(v=>-v)
  let q=(y0,y1,k,col)=>face(s,[at(a,y0,k),at(b,y0,k),at(b,y1,k),at(a,y1,k)],col,o);q(B,B+.8,1,CREAM);q(H-.4,H,1.08,WHITE)
  face(s,[at(a,B+.8),at(b,B+.8),at(b,H-.4),at(a,H-.4)],0x2c3b46,o,22,[1.3,.04,.05,0],[[0,0],[l,0],[l,H-B-1.2],[0,H-B-1.2]].map(([u,v])=>[u,v,l,H-B-1.2]),[22,.3,555,0])
  face(s,[at(a,B),at(b,B),at(b,B-1.1,.25),at(a,B-1.1,.25)],CREAM,[o[0]*.4,-1,o[2]*.4]);q(-3,B-1,.22,CREAM)})
 for(let [y,o,k] of [[H,up,1.08],[H-.4,down,1.08]])face(s,LOOKOUT.map(p=>at(p,y,k)),y===H?ROOF2:WHITE,o)}
const PRECINCT=[...SOUTH.F.map((_,i)=>SOUTH.at(i,i<W0?22:i<S0?39:PAVILIONS.south.deep(i)+2)),[7797,6487],[7804.5,6476.5],[7842,6425],...[...EAST.F.keys()].reverse().map(i=>EAST.at(i,33)),[7822,6322],[7787,6297],[7777,6283],[7747,6279],[7704,6289],[7698,6318]]
CITY.standKit={face,own,picture,seatTexture,kind,up,down} // city/newlands-rugby.js draws with these too
CITY.cricket={Y,MASTS,PITCH,EDGE,BOWLS,GATES,OAKS,PAVILIONS,SOUTH,EAST,CORNER,NORTH,PRECINCT}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||data.cricket)return
 data.cricket=true
 let near=(x,z,r)=>x>i*500-r&&x<i*500+500+r&&z>j*500-r&&z<j*500+500+r;if(!near(...MIDDLE,160))return
 let mine=(x,z)=>x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500,middle=p=>{let a=p.map(q=>q[0]),b=p.map(q=>q[1]);return [(Math.min(...a)+Math.max(...a))/2,(Math.min(...b)+Math.max(...b))/2]}
 let sites=[[7745,6295],[7763,6485],[7693,6450],[7687,6362],[7814,6367],[7799,6316]]
 data.B=data.B.filter(b=>!(b[1]>600&&sites.some(q=>len(q,middle(b[2]))<4)))
 for(let b of data.B){let [x,z]=middle(b[2]);if(len([x,z],[7741,6246])<4||len([x,z],[7813,6268])<4){b.front={floors:x<7760?6:5,look:'late',flat:true,kind:2,bay:2.6,frac:.8,high:3.7,rails:false};b.wall=0xc9ccca}} // the offices behind, grey with bands of windows
 for(let k of ['trees','lamps','walls','cars','things'])data[k]=(data[k]||[]).filter(r=>!CITY.in(r[0],r[1],[PRECINCT]))
 data.trees=data.trees.filter(r=>!OAKS.some(o=>len(o,r)<4))
 for(let [x,z,h,w] of OAKS)if(mine(x,z))data.trees.push([x,z,h<8?3:0,h,w])
 for(let b of buildings())if(mine(...middle(b[2])))data.B.push(b)
 let local=(x,z,r,fn)=>{if(mine(x,z))(data.local??=[]).push([x,z,r,fn])}
 for(let B of BOWLS)for(let a=B.i0;a<B.i1;a+=12){let b=Math.min(B.i1,a+12);local(...B.R.at((a+b)/2,8),30,()=>seats([{B,from:a,to:b}]))}
 local(PITCH.x,PITCH.z,90,()=>{grass();wicket();stepsUp()})
 let marked=BOARDS.map((b,k)=>[...b,k]);for(let k=0;k<marked.length;k+=22){let part=marked.slice(k,k+22);local(...part[part.length>>1][0],50,()=>fence(part))}
 local(BIG.x,BIG.z,14,()=>sheet(BIG,scores(),true));local(MANUAL.x,MANUAL.z,7,()=>sheet(MANUAL,scoresByHand()))
 for(let k=0;k<ROPE.length;k+=30){let m=Math.min(ROPE.length,k+30);local(...ROPE[(k+m)>>1],50,()=>rope(k,m))}
 local(...SOUTH.at(SCREEN,8),16,sightScreen);local(...SOUTH.at(S0-2,0),6,()=>dugout(S0-2));local(...SOUTH.at(S1-1,0),6,()=>dugout(S1-1))
 local(7821,6447,34,streetFence);local(7795,6477.9,30,lookout);local(...SOUTH.at(S1-2.5,35),18,ironGates)
 for(let [x,z] of MASTS)local(x,z,2,()=>furniture.push([x,z,x,z,.7,false]))})
}
