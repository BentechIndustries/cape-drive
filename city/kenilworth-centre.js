'use strict' // keeps the names of the functions below out of the game's own
// Kenilworth Centre, by hand and from the outside only: the parking deck that covers the site out to its four streets, with cars
// under it and on it, the level bridge and the ramp round the east corner, the ramp round the south corner, the ones from
// Chichester and Garfield Road, the red K gates with their numbers, and the shops as a grey block in the middle.
// The outline of the shops and the lanes on the deck are those of the open map. The edge of the deck was read off aerial
// pictures, heights and looks off Street View of September 2026 and a 3D view. The pictures were only looked at. The road
// works that stood round it then are left out. Names are plain lettering.
// The deck and its four ramps can be driven. The shops can't be entered. The fence is in city/kenilworth-centre-fence.js.
// Applied when the square arrives.
{
const {grid,at3,face,box_,flat,around,strip,ledge,words,level,turned,bar}=CITY.mason,{PI,hypot,min,max,round,cos,sin,abs}=Math
const CONCRETE=0xb0aca0,PALE=0xbdb9ad,CREAM=0xd6ceb6,SOFFIT=0x77746b,TAR=0x55575a,SLAB=0xa3a198,RED=0xb3262a,DARK=0x3d4347,LIGHT=0xb9bcbc,WHITE=0xe6e5df
const Y=16.9,DECK=6,DEEP=.95 // the level everything counts from, the deck above it, and how thick it is
const inside=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[u,v]=p[j];if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c}
const NAME='Kenilworth Centre'
const SHOPS=[[9189.4,8171],[9206.9,8209.7],[9211.8,8207.7],[9218.4,8201.5],[9227.1,8210.9],[9275.2,8166.8],[9276.9,8168.7],[9340.5,8111.3],[9338.4,8108.9],[9374.6,8075.8],[9374.8,8074.6],[9374.5,8073.5],[9378,8070.3],[9390.7,8084.2],[9395.8,8078.2],[9398.9,8071.1],[9399.7,8064.9],[9398.7,8057.8],[9395.9,8051.5],[9391.9,8046],[9386.2,8041.8],[9385.5,8043.3],[9350.2,8023.9],[9338.5,8044.7],[9323.7,8036.4],[9327.4,8032.9],[9321.2,8029],[9318.3,8031.2],[9313.5,8025.3],[9288.2,8009.9],[9280.5,8016.7],[9267,8002.2],[9253.4,8014.5],[9261.3,8022.8],[9239.5,8042.6],[9246.1,8049.8],[9237.6,8057.5],[9227.2,8045.4],[9232.5,8040.4],[9210.8,8016.5],[9242.2,7987.2],[9196.1,7961.9],[9121.3,8028.8],[9142.7,8077.6],[9161.5,8060.1],[9184.5,8085.1],[9163.8,8104.1],[9163,8105.1],[9163,8106.5],[9166.7,8114.8],[9175.2,8124.2],[9172.7,8127],[9172.8,8129.1],[9188.4,8146.3],[9185.9,8148.6],[9185.3,8149.5],[9185.3,8150.8],[9188,8157.2],[9191.5,8160.7],[9189.5,8162.3],[9185.7,8166.8]]
// the parts of the block that are higher than the rest, or clad in another way: outline, top, colour, kind of wall
const MAIN=11.6,PARTS=[
 {p:[[9196.1,7961.9],[9242.2,7987.2],[9210.8,8016.5],[9232.5,8040.4],[9184.5,8085.1],[9161.5,8060.1],[9142.7,8077.6],[9121.3,8028.8]],top:12.4,colour:DARK,type:21,roof:0x9da2a4},
 {p:[[9350.2,8023.9],[9385.5,8043.3],[9386.2,8041.8],[9391.9,8046],[9395.9,8051.5],[9398.7,8057.8],[9399.7,8064.9],[9398.9,8071.1],[9395.8,8078.2],[9390.7,8084.2],[9378,8070.3],[9338.5,8044.7]],top:14.2,colour:LIGHT,type:21,roof:0xdededa},
 {p:[[9287,8017.5],[9319,8049],[9277,8088.5],[9247.5,8055]],top:14,colour:WHITE,type:8,roof:0xdededa}]
const turn=(c,r,a)=>[c[0]+r*cos(a*PI/180),c[1]+r*sin(a*PI/180)],EAST=[9377.7,8064.2],SOUTH=[9214.3,8211.2],sweep=(c,r,a,b,n)=>Array.from({length:n+1},(_,i)=>turn(c,r,a+(b-a)*i/n))
// The deck in three pieces, each a ring of [x, z, what stands on the edge that starts there]: r a parapet of ribbed concrete, p a
// plain one, nothing where a ramp, the shops or the next piece follows
const NEW=[[9208.6,7924.2,'p'],[9279.8,7962.6],[9261.5,7998.9,'p'],[9242.2,7987.2],[9196.1,7961.9],[9121.3,8028.8],[9142.7,8077.6,'p'],[9160.4,8122.6],[9134.4,8140,'p'],[9120,8104,'p'],[9114.8,8093.4,'p'],[9099.8,8048.4,'p'],[9089,8032.2,'p'],[9105,8020.5,'p'],[9102.8,8012.4,'p'],[9109.3,8008.1],[9112.7,8011.7,'p'],[9162.2,7966.8,'p']]
const TARN=[[9279.8,7962.6,'p'],[9288,7967],[9285.2,7972,'r'],[9318.8,7990.8,'r'],[9321.6,7985.8,'r'],[9340.4,7996.5,'r'],turn(EAST,38.9,-68),[...turn(EAST,32.3,-68),'r'],...SHOPS.slice(21,32),[9261.5,7998.9]]
const TARS=[[...SHOPS[13],'r'],turn(EAST,25.8,57),[...turn(EAST,38.9,57),'r'],[9358.8,8136,'r'],[9303.6,8188.2,'r'],[9270.6,8217.6,'r'],[9242.4,8242,'r'],turn(SOUTH,38,47.5),...sweep(SOUTH,31.3,47.5,159,10).map(q=>[...q,'r']),[9172.8,8225.8,'r'],[9156.6,8181,'r'],[9150,8164.6,'r'],[9144.6,8165.2,'r'],[9134.4,8140],[9160.4,8122.6,'p'],[9168,8128,'p'],...SHOPS.slice(50),...SHOPS.slice(0,13)]
const DECKS=[[NEW,SLAB],[TARN,TAR],[TARS,TAR]],onDeck=(x,z)=>DECKS.some(([p])=>inside(x,z,p))
// The ramps and the bridge: the middle line, the width, and the height at both ends (0: on the ground). in: the side that lies
// against the deck, whose own parapet stands there, 1 for the right
const RAMPS=[
 {line:sweep(EAST,35.6,-68,57,16),w:6.6,y0:DECK,y1:DECK},{line:sweep(EAST,28.8,-73,57,16),w:6,y0:0,y1:DECK},
 {line:sweep(SOUTH,34.9,163,47.5,14),w:6,y0:0,y1:DECK},{line:[[9161.1,7964.92],[9111.2,8010.12]],w:4.4,y0:0,y1:DECK,in:-1},
 {line:[[9327.3,7992.1],[9286.6,7969.5]],w:5.2,y0:0,y1:DECK,in:-1}]
for(let r of RAMPS){
 if(r.line.length===2){let [a,b]=r.line,n=9;r.line=Array.from({length:n+1},(_,i)=>a.map((v,k)=>v+(b[k]-v)*i/n))}
 let p=r.line,s=[0];p.forEach((q,i)=>i&&s.push(s[i-1]+hypot(q[0]-p[i-1][0],q[1]-p[i-1][1])))
 r.pts=p.map((q,i)=>{let a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);return {x:q[0],z:q[1],dx:(b[0]-a[0])/l,dz:(b[1]-a[1])/l,t:s[i]/s.at(-1)}})}
// heights over Y, once the ground is known
function climb(r){
 if(r.done)return;r.done=true;let {x,z}=r.pts[0],low=r.y0||gnd(x,z)-Y+.05
 for(let q of r.pts){let t=q.t;if(!r.y0)t=t<.12?t*t/.24:t>.88?1-.12+.06-(1-t)*(1-t)/.24+0:t-.06;q.y=r.y0?DECK:low+(DECK-low)*min(1,max(0,t/.88));q.g=gnd(q.x,q.z)-Y}}
const side=(q,d)=>[q.x-q.dz*d,q.z+q.dx*d] // d metres to the right of the way up

// ---------------------------------------------------------------- pieces
const V=([x,z],y)=>[x,Y+y,z],fence=(a,b,lo,hi,r=.14)=>furniture.push([...a,...b,r,false,false,Y+lo,Y+hi])
const post=(x,z,y0,y1,w,colour=CONCRETE,nx=0,nz=1)=>{block(store('trim',x,z),x,z,Y+y0,y1-y0,w,w,nx,nz,C3(colour),8,.3);fence([x,z],[x,z],y0,y1,w*.6)}
// a parapet and the beam under it, along the edge of the deck from a to b, seen from outside
function parapet(a,b,out,kind){
 let l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.1)return;let x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,[nx,nz]=out,rib=kind==='r',top=DECK+(rib?1.4:1.2),col=rib?CREAM:PALE
 strip('shell',x,z,l,nx,nz,DECK-DEEP,rib?DECK-.35:top,rib?CONCRETE:col)
 if(rib){strip('shell',x+nx*.16,z+nz*.16,l,nx,nz,DECK-.35,top,col);let n=max(1,round(l/.9));for(let i=0;i<n;i++){let t=((i+.5)/n-.5)*l;block(store('trim',x,z),x+t*nz+nx*.2,z-t*nx+nz*.2,Y+DECK-.3,1.62,.42,.14,nx,nz,C3(CREAM),8,.3,false)}
  face('shell',[V([a[0]+nx*.16,a[1]+nz*.16],DECK-.35),V([b[0]+nx*.16,b[1]+nz*.16],DECK-.35),V(b,DECK-.35),V(a,DECK-.35)],[0,-1,0],CONCRETE)}
 let o=rib?.16:0,i=-.22,P=(q,d,y)=>V([q[0]+nx*d,q[1]+nz*d],y)
 strip('shell',x+nx*i,z+nz*i,l,-nx,-nz,DECK,top,rib?0xb9b29c:SLAB);face('shell',[P(a,i,top),P(b,i,top),P(b,o,top),P(a,o,top)],[0,1,0],rib?0xe0d9c4:0xc9c5ba)
 fence([a[0]-nx*.06,a[1]-nz*.06],[b[0]-nx*.06,b[1]-nz*.06],DECK-DEEP,top)}
function deck(){
 for(let [p,colour] of DECKS){
  flat(p.map(q=>q.slice(0,2)),DECK,colour,13)
  for(let t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(q[0],q[1])),[]))face('shell',t.map(j=>V(p[j],DECK-DEEP)),[0,-1,0],SOFFIT)
  let s=area2(p)>0?1:-1;p.forEach((a,i)=>{let b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1]);if(!a[2]||l<.1)return
   let n=[(b[1]-a[1])/l,-(b[0]-a[0])/l],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(inside(m[0]+n[0]*.3,m[1]+n[1]*.3,p))n=n.map(v=>-v);parapet(a,b,n,a[2])})}
 // columns: along the edge, and a grid under the deck that runs with Doncaster Road
 for(let [x,z,edge] of COLUMNS){let g=gnd(x,z)-Y;post(x,z,g-.6,DECK-DEEP,edge?.55:.5,edge?PALE:CONCRETE,.7071,.7071);if(!edge)for(let [y,c] of [[.2,RED],[.55,WHITE],[.9,RED]])block(store('trim',x,z),x,z,Y+g+y,.35,.53,.53,.7071,.7071,C3(c),8,.3,false)}}
// where a column may stand: not in a ramp, not in the way in from Chichester Road or Doncaster Road
const nearRamp=(x,z,d)=>RAMPS.some(r=>r.pts.some((q,i)=>{let b=r.pts[i+1];if(!b)return false;let X=b.x-q.x,Z=b.z-q.z,l=X*X+Z*Z,t=min(1,max(0,((x-q.x)*X+(z-q.z)*Z)/l));return hypot(x-q.x-X*t,z-q.z-Z*t)<r.w/2+d}))
const COLUMNS=[]
{const free=(x,z)=>!inside(x,z,SHOPS)&&!nearRamp(x,z,.6)&&!COLUMNS.some(q=>hypot(q[0]-x,q[1]-z)<4.2)&&![[9283,7966],[9279,7971]].some(q=>hypot(q[0]-x,q[1]-z)<3.6)
 for(let [p] of DECKS)p.forEach((a,i)=>{let b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1]);if(!a[2])return;let n=[-(b[1]-a[1])/l,(b[0]-a[0])/l],m=[(a[0]+b[0])/2+n[0]*.5,(a[1]+b[1])/2+n[1]*.5];if(!inside(...m,p))n=n.map(v=>-v)
  let k=max(1,round(l/7.6));for(let j=0;j<k;j++){let t=(j+.5*(l<5))/k,x=a[0]+(b[0]-a[0])*t+n[0]*.5,z=a[1]+(b[1]-a[1])*t+n[1]*.5;if(inside(x,z,p)&&free(x,z))COLUMNS.push([x,z,1])}})
 for(let i=-32;i<=32;i++)for(let j=-20;j<=20;j++){let a=i*8.4,b=j*8.4,x=9260+(a-b)*.7071,z=8080-(a+b)*.7071;if(onDeck(x,z)&&[[1.5,0],[-1.5,0],[0,1.5],[0,-1.5]].every(q=>onDeck(x+q[0],z+q[1])&&!inside(x+q[0],z+q[1],SHOPS))&&free(x,z))COLUMNS.push([x,z,0])}}
function ramp(r){
 climb(r);let h=r.w/2,H=.95
 r.pts.forEach((a,i)=>{let b=r.pts[i+1];if(!b)return;let top=(d,k)=>V(side(k,d),k.y)
  let foot=k=>k.y-k.g<2.6?min(k.g-.5,k.y-.7):k.y-.75
  let low=a.y-a.g<2.6||b.y-b.g<2.6,fa=low?min(a.g,b.g)-.5:a.y-.75,fb=low?fa:b.y-.75
  face('shell',[top(-h,a),top(-h,b),top(h,b),top(h,a)],[0,1,0],0x9b988e,13)
  if(!low)face('shell',[V(side(a,-h),fa),V(side(b,-h),fb),V(side(b,h),fb),V(side(a,h),fa)],[0,-1,0],SOFFIT)
  for(let k of [-1,1]){let own=r.in!==k,e=own?H:0,o=[-a.dz*k,0,a.dx*k],P=(q,d,y)=>V(side(q,k*d),y)
   face('shell',[P(a,h,fa),P(b,h,fb),P(b,h,b.y+e),P(a,h,a.y+e)],o,CREAM)
   if(own){face('shell',[P(a,h-.22,a.y),P(b,h-.22,b.y),P(b,h-.22,b.y+H),P(a,h-.22,a.y+H)],o.map(v=>-v),SLAB);face('shell',[P(a,h-.22,a.y+H),P(b,h-.22,b.y+H),P(b,h,b.y+H),P(a,h,a.y+H)],[0,1,0],0xe0d9c4)}
   if(own||low)fence(side(a,k*(h-.1)),side(b,k*(h-.1)),low?fa:min(a.y,b.y)-.75,own?max(a.y,b.y)+H:min(a.y,b.y)-.05)}
  if(low&&i&&b.y-b.g>=2.6)fence(side(b,-h),side(b,h),b.g-.5,b.y-.8) // nobody walks into the wedge under the foot of it
  if(low&&b.y-b.g>=2.6)face('shell',[V(side(b,-h),b.g-.5),V(side(b,h),b.g-.5),V(side(b,h),b.y-.7),V(side(b,-h),b.y-.7)],[b.dx,0,b.dz],CONCRETE)
  if(!low&&i%2)for(let d of [-h+.5,h-.5]){let [x,z]=side(a,d);post(x,z,a.g-.6,a.y-.7,.5,PALE,a.dx,a.dz)}
  // the ends of its walls
  for(let [q,s] of i?i===r.pts.length-2?[[b,1]]:[]:[[a,-1]])for(let k of [-1,1])if(r.in!==k)face('shell',[V(side(q,k*h),q.y-.3),V(side(q,k*(h-.22)),q.y-.3),V(side(q,k*(h-.22)),q.y+H),V(side(q,k*h),q.y+H)],[q.dx*s,0,q.dz*s],CREAM)})}
// what wheels and feet find up there (deckAt in index.html): the ramps piece by piece, the deck in strips along Chichester Road
let carried=false
function carry(){
 if(carried)return;carried=true
 let lay=(x,z,u,v,w,y0,y1,h0,h1,A,B)=>{let l=hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,r=w/2+2;A??=[dx,dz];B??=[dx,dz]
  deckCells.add(min(x,u)-r,min(z,v)-r,max(x,u)+r,max(z,v)+r,{x,z,u,v,dx,dz,l,w,w0:w,w1:w,y0:Y+y0,y1:Y+y1,h0,h1,n:-1,name:'',fill:false,a:.05,b:.05,ax:A[1],az:-A[0],bx:B[1],bz:-B[0],deep:.8})}
 for(let r of RAMPS){climb(r);r.pts.forEach((a,i)=>{let b=r.pts[i+1];if(b)lay(a.x,a.z,b.x,b.z,r.w,a.y,b.y,max(0,a.y-a.g),max(0,b.y-b.g),[a.dx,a.dz],[b.dx,b.dz])})}
 let f=grid(9260,8080,.874,.486),W=1.5
 for(let [p] of DECKS){let q=p.map(([x,z])=>f.back(x,z)),lo=min(...q.map(v=>v[1])),hi=max(...q.map(v=>v[1]))
  for(let b=lo+W/2;b<hi+W/2;b+=W){let c=min(b,hi-.02),cut=[];q.forEach(([u,v],i)=>{let [s,t]=q[(i+1)%q.length];if(v>c!==t>c)cut.push(u+(s-u)*(c-v)/(t-v))});cut.sort((x,y)=>x-y)
   for(let i=0;i+1<cut.length;i+=2)if(cut[i+1]-cut[i]>.2)lay(...f.at(cut[i]-.25,b),...f.at(cut[i+1]+.25,b),W+.02,DECK,DECK,9,9)}}}

// ---------------------------------------------------------------- the bays on the deck: rows from a to b, how deep, to which side, how many of ten are taken
const ROWS=[[[9395,8095],[9246,8235],5,1,3],[[9379,8091],[9254,8204.5],4.8,0,4],[[9371,8081.5],[9345,8106],5,-1,2],[[9335,8119],[9281,8168],5,-1,5],[[9268,8176],[9231,8210],5,-1,3],
 [[9326,7990.5],[9379,8020.6],5,1,8],[[9282,7985],[9329.6,8012],4.8,0,8],[[9340,8018],[9372,8035.5],5,-1,7],[[9290,8009],[9312,8021.5],5,-1,8],
 [[9259,7953.5],[9276,7962.6],5,1,8],[[9222,7954.5],[9264,7977.6],4.8,0,9],[[9222,7974],[9240,7984],5,-1,7],
 [[9193,7940],[9165,7965.5],5,-1,8],[[9155,7974.5],[9118,8008],5,-1,5],[[9192,7963],[9167,7985.3],5,1,7],[[9148,8002.3],[9126,8022],5,1,6],
 [[9103,8053.5],[9111,8077],5,-1,4],[[9131,8053.5],[9140,8074],5,1,6],[[9144.5,8085],[9157,8117],5,1,6],[[9122,8106.5],[9134,8136],5,-1,7],
 [[9161.4,8148.4],[9187,8207],4.8,0,8],[[9172.5,8133],[9180,8150],5,1,7],[[9159.5,8186],[9173.5,8223],5,-1,2]]
const bays=[]
function rows(){if(bays.length)return;for(let [a,b,deep,s,full] of ROWS){let l=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=Math.floor(l/2.5)
 for(let k of s?[s]:[-1,1])for(let i=0;i<n;i++){let P=(t,d)=>[a[0]+u[0]*(i+t)*2.5-u[1]*k*d,a[1]+u[1]*(i+t)*2.5+u[0]*k*d],q=[P(0,.1),P(1,.1),P(1,deep),P(0,deep)]
  if(q.every(c=>onDeck(...c)&&!inside(...c,SHOPS)&&!nearRamp(...c,.2)))bays.push({P,deep,mid:P(.5,deep/2),way:Math.atan2(-u[1]*k,u[0]*k),full:hash(q[0][0]*3.1,q[0][1]*7.7)*10<full*.62,last:i===n-1})}}}
function paint(){
 rows()
 let line=(p,q,w=.1)=>{let l=hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l*w/2,(q[0]-p[0])/l*w/2];face('trim',[[p[0]+n[0],p[1]+n[1]],[q[0]+n[0],q[1]+n[1]],[q[0]-n[0],q[1]-n[1]],[p[0]-n[0],p[1]-n[1]]].map(c=>V(c,DECK+.02)),[0,1,0],0xdedcd2)}
 for(let {P,deep,last} of bays){line(P(0,.1),P(0,deep));if(last)line(P(1,.1),P(1,deep))}
 for(let [x,z] of [[9238,7950],[9180,7965],[9140,7999],[9115,8056],[9135,8092],[9148,8128],[9165,8156],[9178,8186],[9300,7995.5],[9345,8012],[9262,8199],[9296,8168],[9330,8137],[9360,8110]]){ // the lights
  post(x,z,DECK,DECK+7,.16,0x9aa3a6);turned('trim',x,z,[[.1,DECK+7],[.55,DECK+7.15],[.5,DECK+7.4],[.02,DECK+7.5]],10,0xc9cccc)}}

// ---------------------------------------------------------------- red things. n: the way a front looks, y counts from Y
const front=(x,z,nx,nz)=>grid(x,z,-nz,nx)
// a gate: a red panel with the K and its number, and behind it a second one, joined at the top and in one side
function gate(x,z,nx,nz,number,w,deep,y0,y1,back=DECK){
 let f=front(x,z,nx,nz);box_('shell',f,0,.25,y0,w,y1-y0,.5,RED);for(let y=y0+1.6;y<y1-.5;y+=1.6)box_('trim',f,0,-.005,y,w,.03,.02,0x8d1d22)
 for(let a of [-w/4,w/4])box_('trim',f,a,-.005,y0,.03,y1-y0,.02,0x8d1d22)
 words('K',f,0,y1-2.4,3,2.9,'#ffffff',null,'italic 700 # Arial');words(''+number,f,0,y1-5.1,1.6,1.6,'#ffffff')
 let [a,b]=[f.at(-w/2,.25),f.at(w/2,.25)];fence(a,b,y0,y1,.3)
 if(deep){box_('shell',f,0,deep-.25,back,w,y1-back,.5,RED);box_('shell',f,0,deep/2,y1-.5,w,.5,deep-1,RED);fence(f.at(-w/2,deep-.25),f.at(w/2,deep-.25),back,y1,.3)}
 let g=gnd(x,z)-Y;if(y0-g>.4)for(let a of [-w/2+.5,w/2-.5]){let [u,v]=f.at(a,.25);post(u,v,g-.5,y0,.3,0x6d7274)}}
// a board with the names of shops, one above the other: [name, letters, ground]
function board(x,z,nx,nz,w,y0,rows,each=1.25){
 let f=front(x,z,nx,nz),h=rows.length*each+.7;box_('shell',f,0,.35,y0,w+.8,h,.7,RED)
 rows.forEach(([t,c,b],i)=>words(t,f,0,y0+h-.35-each*(i+.5),w,each*.92,c,b))}
// a way in, shut: glass under a red canopy
function entrance(x,z,nx,nz,y,w,label){
 let f=front(x,z,nx,nz),P=(a,h)=>{let [u,v]=f.at(a,-.12);return [u,Y+y+h,v]}
 face('trim',[P(-w/2,.05),P(w/2,.05),P(w/2,3),P(-w/2,3)],[nx,0,nz],0x2c3a42,19,[round(w/1.3),2,.05,.35]);box_('trim',f,0,-1.1,y+3.05,w+1,.45,2.4,RED)
 for(let a of [-w/2-.25,w/2+.25])box_('trim',f,a,-.2,y-.3,.5,3.35,.5,RED);if(label)words(label,f,0,y+4.3,w,.8,'#f4f2ec')}

// ---------------------------------------------------------------- the shops
function shops(p){
 let at=(x,z)=>PARTS.find(k=>inside(x,z,k.p))
 around(p,(x,z,l,nx,nz)=>{let part=at(x-nx*.4,z-nz*.4),top=part?.top??MAIN,low=min(gnd(x+nx,z+nz)-Y,0),deckHere=onDeck(x+nx*.8,z+nz*.8)
  strip('shell',x,z,l,nx,nz,low-1.5,DECK,0x8d8b84);strip('shell',x,z,l,nx,nz,DECK,top,part?.colour??0xc4c5c1,part?.type??8);ledge(x,z,l,nx,nz,top-.3,.45,.18,part?.colour===DARK?0xdcdcd8:0xd9d9d5)
  if(!part&&l>6){ledge(x,z,l,nx,nz,DECK+2.9,.2,.1,0x9da1a1);let n=round(l/6);for(let i=1;i<n;i++){let t=(i/n-.5)*l;block(store('trim',x,z),x+t*nz+nx*.06,z-t*nx+nz*.06,Y+DECK,top-DECK-.3,.3,.12,nx,nz,C3(0xadb0ae),8,.3,false)}}
  // shop windows and shutters at street level, in the dark under the deck
  if(l>9&&deckHere){let n=Math.floor(l/6),low=gnd(x+nx,z+nz)-Y;for(let i=0;i<n;i++){let t=((i+.5)/n-.5)*l,k=hash(x+i,z);strip('trim',x+t*nz+nx*.06,z-t*nx+nz*.06,4.6,nx,nz,low+.15,low+2.9,k<.55?0x35434b:0x9a9d9b,k<.55?19:21,k<.55?[3,1,.05,.4]:undefined)}}})
 flat(p,MAIN-.05,0xd3d2cc)
 for(let {p:q,top,colour,type,roof} of PARTS){flat(q,top-.05,roof)
  around(q,(x,z,l,nx,nz)=>{if(!inside(x+nx*.4,z+nz*.4,p))return;strip('shell',x,z,l,nx,nz,MAIN-.05,top,colour,type);ledge(x,z,l,nx,nz,top-.3,.45,.18,0xd9d9d5)})}
 roof(p)}
const SOLAR=[[9293,8045,17,16],[9262,8063,14,18],[9279,8079,10,8],[9247,8112,30,12],[9226,8134,30,18],[9208,8118,16,12],[9236,8160,34,9],[9209,8165,9,14],[9318,8096,17,12],[9212,8076,18,12],[9196,8092,18,10],[9279,8113,18,16]]
function roof(p){
 let f=grid(9240,8080,.7071,-.7071),h=(x,z)=>PARTS.find(k=>inside(x,z,k.p))?.top??MAIN
 let panels=(f,a,b,l,w,y)=>{for(let k=0;k<Math.floor(w/2.2);k++){let c=b-w/2+1.1+k*2.2;face('trim',[at3(f,a-l/2,c-.95,y+.05),at3(f,a+l/2,c-.95,y+.05),at3(f,a+l/2,c+.95,y+.4),at3(f,a-l/2,c+.95,y+.4)].map(q=>[q[0],q[1],q[2]]),[0,1,0],0x1c2740,15)}}
 for(let [x,z,l,w] of SOLAR)panels(f,...f.back(x,z),l,w,h(x,z))
 {let g=grid(9366,8051,.876,.482);for(let i=0;i<5;i++)for(let j=0;j<3;j++)panels(g,-19+i*9.3+j*2.5,-7.5+j*8,8.6,7,14.2)} // the round end
 for(let [x,z,w,d,c] of [[9280,8056,11,6,0x3f6b45],[9289,8063,9,7,0x55783f]])box_('trim',f,...f.back(x,z),14,w,.12,d,c) // a garden on the roof
 // skylights over the malls, plant in white boxes, cooling towers
 for(let [x,z,l,w,y] of [[9181,8019,13,5,12.4],[9262,8096,16,8,MAIN]])box_('shell',f,...f.back(x,z),y-.1,l,1.4,w,0x8fa6ae)
 box_('shell',f,...f.back(9206,8112),MAIN-.1,17,2.6,13,0xd9d8d2);for(let [x,z] of [[9194,8124],[9198,8128],[9196,8130],[9200,8125]])turned('trim',x,z,[[1.6,MAIN],[1.6,MAIN+2.4],[1.35,MAIN+2.5],[.02,MAIN+2.3]],12,0xa3a7a6)
 for(let i=0;i<44;i++){let k=(i*.618)%1,m=(i*.414+.3)%1,x=9130+k*250,z=7985+m*215,y=h(x,z);if([[4,0],[-4,0],[0,4],[0,-4]].every(q=>inside(x+q[0],z+q[1],p)&&h(x+q[0],z+q[1])===y)&&y<14&&!SOLAR.some(([u,v,l,w])=>{let [a,b]=f.back(x,z),[c,d]=f.back(u,v);return abs(a-c)<l/2+2&&abs(b-d)<w/2+2}))box_('shell',f,...f.back(x,z),y-.1,2+2*k,1.1+m,1.6+m,0xd9d8d2)}}
function build(p){
 level(Y);shops(p);deck();RAMPS.forEach(ramp);paint()
 const N=[.475,-.88],NW=[-.675,-.737],S=[.7,.714]
 gate(9313.4,7981.2,...N,1,5,0,1,9.6);gate(9241.8,7941.2,...N,2,6,5.5,1.6,10.4);gate(9196,7934.6,...NW,3,5.4,0,1.2,10);gate(9137.6,7982.5,...NW,4,6.6,6.2,1.6,10.6);gate(9119.6,8103.6,-.92,.39,5,5.4,0,1.2,10)
 board(9365,8031.9,.482,-.876,10,12.4,[['CLICKS  ·  TRUWORTHS','#ffffff','#1f2a30'],['DIS-CHEM  ·  ACKERMANS','#ffffff','#2c7a46'],['FOSCHINI','#ffffff','#26282b']]);board(9399.7,8063.5,1,0,8.5,12.4,[['PICK N PAY','#24427c','#f1f0ec'],['WOOLWORTHS','#ffffff','#26282b'],['CHECKERS','#2a8f8f','#f1f0ec']])
 board(9221.6,8205,-.734,.679,7,11.8,[['SPUR  ·  STEERS','#ffffff','#1d2a4a'],['KFC  ·  CAPITEC','#ffffff','#a8252a'],['STANDARD BANK','#ffffff','#27508c']]);board(9232,8206.4,.676,.737,7,11.8,[['KENILWORTH','#ffffff','#a8252a'],['CENTRE','#ffffff','#a8252a']],1.6)
 board(9158,7996,...NW,11,10.2,[['SPUR   ·   PANAROTTIS','#ffffff','#23345e']],1.9)
 // the ways in from the deck
 for(let [x,z,nx,nz,w,label] of [[9219.1,7974.5,.481,-.877,8,'KENILWORTH CENTRE'],[9158,7996,...NW,8],[9129.6,8047.7,-.916,.402,7,'KENILWORTH CENTRE'],[9308,8140.6,.67,.742,8,'KENILWORTH CENTRE'],[9250,8189.9,.676,.737,7],[9356.5,8092.3,.675,.738,7]])entrance(x,z,nx,nz,DECK,w,label)
 // black water tanks in a row behind the fence on Doncaster Road
 for(let i=0;i<11;i++){let x=9371.5-i*2.9*.743,z=8130.8+i*2.9*.669,g=gnd(x,z)-Y;if(hash(i,3)<.12)continue;turned('trim',x,z,[[1.2,g-.3],[1.2,g+2.3],[1,g+2.55],[.35,g+2.75],[.02,g+2.8]],14,0x35382f);for(let y of [.5,1,1.5,2])turned('trim',x,z,[[1.2,g+y],[1.25,g+y+.05],[1.2,g+y+.1]],14,0x2b2e27);fence([x,z],[x,z],g-.3,g+2.6,1.2)}}

CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(i!==18||j<15||j>16)return
 let low=(x,z)=>{for(let r of RAMPS)for(let k=0;k+1<r.pts.length;k++){let a=r.pts[k],b=r.pts[k+1];if(r.y0||a.t>.55)continue;if(hypot(x-(a.x+b.x)/2,z-(a.z+b.z)/2)<r.w/2+2.6)return true}return false}
 let poles=(x,z,d)=>COLUMNS.some(q=>hypot(q[0]-x,q[1]-z)<d),covered=(x,z,d=0)=>onDeck(x,z)||d&&[[d,0],[-d,0],[0,d],[0,-d]].some(q=>onDeck(x+q[0],z+q[1]))||nearRamp(x,z,d)
 if(data.trees)data.trees=data.trees.filter(t=>!covered(t[0],t[1],3.4))
 if(data.lamps)data.lamps=data.lamps.filter(t=>!covered(t[0],t[1],.6))
 if(data.cars)data.cars=data.cars.filter(t=>!low(t[0],t[1])&&!(covered(t[0],t[1])&&poles(t[0],t[1],1.7)))
 if(data.marks)data.marks=data.marks.filter(t=>!low(t[0],t[1]))
 for(let k of ['things','signs'])if(data[k])data[k]=data[k].filter(t=>!covered(t[0],t[1],.5))
 if(area!=='east')return
 // canopies and huts that the map has on the deck, some of them the red gates
 let mid=p=>[0,1].map(k=>(min(...p.map(q=>q[k]))+max(...p.map(q=>q[k])))/2)
 data.B=data.B.filter(b=>{let m=mid(b[2]);return b[3]===NAME||b[1]>=100||!(covered(...m,1)||[[9367,7990],[9302,7953]].some(q=>hypot(m[0]-q[0],m[1]-q[1])<6))})
 let b=data.B.find(b=>b[3]===NAME);if(b&&!b.draw){b[0]=3;b.paint=0xc4c5c1;delete b.front;b.draw=()=>build(b[2])}
 carry()
 rows();let cars=bays.filter(b=>b.full&&(b.mid[1]<8000)===(j===15)).map(b=>[...b.mid,b.way+(hash(b.mid[0],b.mid[1])<.3?PI:0),true,Y+DECK]);(data.cars??=[]).push(...cars)})
}
