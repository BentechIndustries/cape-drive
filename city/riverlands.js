'use strict'
// Riverlands in Observatory, between Liesbeek Parkway and the Black River: the street of shops with the mall on one side and
// the Sunbird flats on the other, the two round restaurants at its circle, the offices with blue ends in the north, the
// concrete grid beside them, and the two dark blocks on their terrace that the M5 looks at. The Kingfisher building was going
// up when this was made, so it stands there as a building site.
// Outlines come from the map and from satellite pictures; fronts, heights and colours follow street pictures of September and
// October 2026. None of them are in the game. Heights are estimates from two views each.
// A place is [a, b] in metres: a runs south along the street of shops, b east from Liesbeek Parkway.
// Loaded before the page's own script; applied when a square arrives. The paving is laid by tools/city.py.
{
const {grid,face,flat,around,words,level,turned,glazed,bar}=CITY.mason
const O=[8196.4,1973.3],U=[.3469,.9379]
const at=(a,b)=>[O[0]+a*U[0]+b*U[1],O[1]+a*U[1]-b*U[0]],back=(x,z)=>{let u=x-O[0],v=z-O[1];return [u*U[0]+v*U[1],u*U[1]-v*U[0]]}
const WAY={w:[-U[1],U[0]],e:[U[1],-U[0]],n:[-U[0],-U[1]],s:U}
const inside=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[u,v]=p[j];if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c}
const dice=(i,j,k=0)=>Math.abs(Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453)%1
let Y=0
const stand=(a,b)=>{Y=gnd(...at(a,b));level(Y)},P=(a,b,y)=>{let [x,z]=at(a,b);return [x,Y+y,z]}

const PALE=0xc6c1b5,WHITE=0xf1f0ea,INK=0x1b1d1f,CHARCOAL=0x4d5257,SLATE=0x484c50,NIGHT=0x18222b,SKY=0x3c5c78,BLUE=0x3f74d6,STEEL=0x8c9093,BRICK=0x7e3f31

// ---------------------------------------------------------------- walls and boxes on that grid
// a wall that looks north, south, west or east: the line it stands on, and from where to where it goes
const wall=(way,line,from,to)=>{let m=(from+to)/2,[x,z]=way==='w'||way==='e'?at(m,line):at(line,m),[nx,nz]=WAY[way];return {x,z,l:Math.abs(to-from),nx,nz}}
const round4=(a0,a1,b0,b1,fn)=>{for(let [way,line,from,to] of [['n',a0,b0,b1],['e',b1,a0,a1],['s',a1,b0,b1],['w',b0,a0,a1]])fn(wall(way,line,from,to),way)}
const edges=(p,fn)=>around(p.map(q=>at(...q)),(x,z,l,nx,nz)=>fn({x,z,l,nx,nz}))
const moved=(w,o,t=0)=>({...w,x:w.x+w.nx*o+t*w.nz,z:w.z+w.nz*o-t*w.nx}) // o out of the wall, t along it
const piece=(w,t,l,o=0)=>({...moved(w,o,t),l}) // a part of it, l long, with its middle t from the middle
const put=(w,y0,y1,colour,type=8,{win=NOWIN,fh=y1-y0,dark=0,brick=0,kind='shell',seed=.3}={})=>panel(store(kind,w.x,w.z),w.x,w.z,Y+y0,Y+y1,w.l,w.nx,w.nz,C3(colour),win,[type,seed,dark,brick],fh)
// glass between a frame, see type 22 in the shader of index.html: `frame` is its colour as three digits
const glass=(w,y0,y1,{paint=NIGHT,frame=111,pane=1.5,post=.04,rail=.05,fh=y1-y0,solid=0,kind='shell'}={})=>put(w,y0,y1,paint,22,{win:[pane,post,rail,solid],fh,dark:frame,kind,seed:dice(w.x,w.z)})
// a box on a wall: t from its middle, l long, h high, d deep
const on=(w,t,y,l,h,d,colour,kind='shell',type=8,under=false)=>{let q=moved(w,d/2,t);block(store(kind,q.x,q.z),q.x,q.z,Y+y,h,l,d,w.nx,w.nz,C3(colour),type,.3,under)}
const slab=(a0,a1,b0,b1,y0,y1,colour,kind='shell',type=8,under=true)=>{let [x,z]=at((a0+a1)/2,(b0+b1)/2);block(store(kind,x,z),x,z,Y+y0,y1-y0,a1-a0,b1-b0,...WAY.e,C3(colour),type,.3,under)}
const post=(a,b,y0,y1,s,colour,kind='shell')=>slab(a-s/2,a+s/2,b-s/2,b+s/2,y0,y1,colour,kind,8,false)
const pillar=(a,b,y0,y1,r,colour,kind='trim')=>{let [x,z]=at(a,b);turned(kind,x,z,[[r,y0],[r,y1]],8,colour)}
const lid=(p,y,colour,type=10)=>flat(p.map(q=>at(...q)),y,colour,type)
const rail=(w,y,h=1.05,colour=0x9a9ea0)=>panel(store('rail',w.x,w.z),w.x,w.z,Y+y,Y+y+h,w.l,w.nx,w.nz,C3(colour),NOWIN,[17,.3,0,0],h)
const spread=(l,gap,fn)=>{let n=Math.max(1,Math.round(l/gap));for(let i=0;i<=n;i++)fn((i/n-.5)*l,i,n)}
const sign=(w,text,y,wide,high,colour='#f4f4f0',board=null,t=0)=>{let q=moved(w,0,t);words(text,grid(q.x,q.z,-w.nz,w.nx),0,y,wide,high,colour,board)}
// a piece of any outline in an upright plane, with the pattern of a wall: its corners in the world
function skin(q,[nx,nz],colour,type,win=NOWIN,fh=0,dark=0){
 let u=q.map(([x,,z])=>(x-q[0][0])*nz-(z-q[0][2])*nx),y=q.map(p=>p[1]),lo=Math.min(...u),base=Math.min(...y),wide=Math.max(...u)-lo,high=Math.max(...y)-base
 for(let t of T.ShapeUtils.triangulateShape(q.map((p,i)=>new T.Vector2(u[i],y[i])),[])){
  if((u[t[1]]-u[t[0]])*(y[t[2]]-y[t[0]])-(u[t[2]]-u[t[0]])*(y[t[1]]-y[t[0]])<0)t.reverse()
  let c=store('shell',q[0][0],q[0][2]);quad(c,t.map(i=>q[i]),[nx,0,nz],C3(colour),t.map(i=>[u[i]-lo,y[i]-base,wide,fh||high]),win,[type,.3,dark,0])}}

// ================================================================ the two dark blocks: lengths of a folded pipe with glass at both ends, standing on a
// terrace. The outline of an end is [b, height], going round; the sides are upright sheets of dark metal with slits of glass.
const inset=(p,d)=>{let n=p.length,area=0;p.forEach(([x,y],i)=>{let [u,v]=p[(i+1)%n];area+=x*v-u*y});let s=area>0?1:-1
 return p.map(([x,y],i)=>{let [a,b]=p[(i+n-1)%n],[c,e]=p[(i+1)%n],u=Math.hypot(x-a,y-b)||1,v=Math.hypot(c-x,e-y)||1,k=s*d/Math.max(.45,1+((x-a)*(c-x)+(y-b)*(e-y))/(u*v));return [x+k*((b-y)/u+(y-e)/v),y+k*((x-a)/u+(c-x)/v)]})}
function pipe(sections,rim=1,deep=1.2){
 let ring=sections[0][1],n=ring.length,area=0;ring.forEach(([x,y],i)=>{let [u,v]=ring[(i+1)%n];area+=x*v-u*y});let s=area>0?1:-1
 for(let k=1;k<sections.length;k++){
  let [a0,p]=sections[k-1],[a1,q]=sections[k]
  for(let i=0;i<n;i++){
   let j=(i+1)%n,c=[P(a0,...p[i]),P(a0,...p[j]),P(a1,...q[j]),P(a1,...q[i])],db=(p[j][0]-p[i][0])*s,dh=(p[j][1]-p[i][1])*s,l=Math.hypot(db,dh)||1,out=[dh*U[1]/l,-db/l,-dh*U[0]/l]
   let side=Math.abs(dh)>l*.6,type=side?21:8,colour=[CHARCOAL,0x44494e,0x565b60][(i+k)%3]
   face('shell',[c[0],c[1],c[2]],out,colour,type);face('shell',[c[0],c[2],c[3]],out,side?0x494e53:colour,type)
   if(!side||l<5)continue
   // the slits lie in one of the two triangles of a sheet, never across the fold between them
   let spot=(e,t)=>t>=e?[0,1,2].map(m=>c[0][m]+t*(c[1][m]-c[0][m])+e*(c[2][m]-c[1][m])):[0,1,2].map(m=>c[0][m]+e*(c[3][m]-c[0][m])+t*(c[2][m]-c[3][m])),wide=Math.abs(a1-a0),rows=Math.max(1,Math.round(l/5.5)),many=Math.round(wide/2.1)
   for(let r=0;r<rows;r++)for(let m=0;m<many;m++){
    if(dice(m+k*31,r+i*7,a0)<.32)continue
    let h=(1.6+3.2*dice(m,r,i+k))/l,e0=(m+.3+.35*dice(m,r,3))/many,e1=e0+.55/wide,t0=(r+.12+.5*dice(m,r,i))/rows,t1=Math.min(.96,t0+h),q=[[e0,t0],[e1,t0],[e1,t1],[e0,t1]]
    if(t1-t0<1/l||!(q.every(([e,t])=>t>=e)||q.every(([e,t])=>t<=e)))continue
    face('trim',q.map(([e,t])=>spot(e,t).map((v,m)=>v+out[m]*.06)),out,0x2f4c63,19,[1,Math.max(1,Math.round((t1-t0)*l/1.7)),.03,.1])}}}
 for(let [k,way] of [[0,WAY.n],[sections.length-1,WAY.s]]){ // the ends: a rim, and the glass set back in it
  let [a,p]=sections[k],q=inset(p,rim),A=a+(k?-deep:deep),out=[way[0],0,way[1]]
  for(let i=0;i<n;i++){let j=(i+1)%n,db=(p[j][0]-p[i][0])*s,dh=(p[j][1]-p[i][1])*s
   face('shell',[P(a,...p[i]),P(a,...p[j]),P(a,...q[j]),P(a,...q[i])],out,0x3d4246)
   face('shell',[P(a,...q[i]),P(a,...q[j]),P(A,...q[j]),P(A,...q[i])],[-dh*U[1],db,dh*U[0]],0x33373a)}
  skin(q.map(c=>P(A,...c)),way,SKY,22,[1.5,.035,.05,0],3.7,222)}}
const DECK=6,TERRACE=[[-302,308],[-302,440],[-257,440],[-233,365],[-230,308]]
function terrace(){
 stand(-265,370);lid(TERRACE,DECK,0xaaa497)
 edges(TERRACE,w=>{
  let [,b]=back(w.x,w.z),north=w.nz<-.9&&w.nx<0,river=b>439,west=b<309,slant=!north&&!river&&!west
  // a concrete edge with a railing goes all the way round, open only at the stairs
  let edge=q=>{on(q,0,DECK-.9,q.l,1.25,.3,PALE);rail(moved(q,.12),DECK+.35)}
  if(west){edge(piece(w,-6,w.l-12))}else edge(w)
  let bays=(from,to,look)=>{let l=to-from,q=piece(w,(from+to)/2-w.l/2,l)
   if(look==='glass'){glass(moved(q,-1.4),0,DECK-.9,{pane:1.6,fh:DECK-.9});spread(l-.8,6,t=>{let c=back(...(({x,z})=>[x,z])(moved(q,-.45,t)));pillar(...c,-.3,DECK-.9,.36,PALE,'shell')})
    let c=back(q.x,q.z),e=[moved(q,-1.4,-l/2),moved(q,-1.4,l/2)].map(v=>back(v.x,v.z)),f=[moved(q,0,-l/2),moved(q,0,l/2)].map(v=>back(v.x,v.z));face('shell',[...e.map(v=>P(...v,DECK-.9)),...f.reverse().map(v=>P(...v,DECK-.9))],[0,-1,0],0x8f8a7e)}
   else if(look==='stone')put(q,-1,DECK-.9,0x8d887d,25)
   else if(look==='dark')put(q,-1,DECK-.9,0x2b2e31,21)
   else{put(q,-1,DECK-.9,0x33373a);let n=Math.round(l/3.2),d=l/n,h=(DECK-.9)/2 // triangles of dark sheet, some a little lighter
    for(let i=0;i<n;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++){let t=i*d-l/2,R=(u,v)=>{let m=moved(q,.05,t+u*d);return [m.x,Y+(j+v)*h,m.z]};if(dice(i,j,k)<.6)face('trim',(i+j)%2?(k?[R(0,0),R(1,0),R(1,1)]:[R(0,0),R(1,1),R(0,1)]):(k?[R(0,0),R(1,0),R(0,1)]:[R(1,0),R(1,1),R(0,1)]),[q.nx,0,q.nz],[0x3f4448,0x25282b,0x4a5054][Math.floor(dice(j,i,k)*3)])}}}
  // `from` and `to` run along the wall from the end that `moved` calls -l/2
  if(north){let e=w.l;bays(0,e*.3,'stone');bays(e*.3,e*.52,'dark');bays(e*.52,e*.82,'stone');bays(e*.82,e,'glass')}
  else if(river)bays(0,w.l,'fold');else if(slant&&w.l>70){bays(0,w.l*.42,'glass');bays(w.l*.42,w.l,'fold')}else if(slant)bays(0,w.l,'glass')
  else{bays(0,w.l-12.5,'glass');bays(w.l-12.5,w.l,'dark')}})
 // the wide stairs down to the street at the corner, between two planters
 for(let i=0;i<24;i++)slab(-242,-231,308-(i+1)*.375,308-i*.375,-.3,DECK-(i+1)*.24,0xb3ad9f,'trim',8,false)
 for(let a of [-243,-230])slab(a-.9,a+.9,298.4,308,-.3,1.4,PALE,'shell',8,false),slab(a-.9,a+.9,303,308,-.3,3.8,PALE,'shell',8,false)
 // what stands under the raised ends of the blocks
 for(let [a,b,h] of [[-284,359,12.7],[-268,359,12.7],[-252,359,12.7],[-284,349,12.4],[-252,349,12.4],[-293,389,12.2],[-277,389,12.2],[-261,389,12.2],[-293,427,8.7],[-277,427,8.7],[-261,427,8.7]])pillar(a,b,DECK,h,.4,PALE,'shell')
 round4(-280,-257,341,352,w=>glass(w,DECK,12.5,{pane:1.5,fh:3.2}));round4(-288,-266,394,402,w=>glass(w,DECK,12.2,{pane:1.5,fh:3.1}))
 // planters along the edge
 for(let [a,b,l] of [[-299.6,330,9],[-299.6,372,8],[-299.6,416,10]])slab(a-.7,a+.7,b-l/2,b+l/2,DECK,DECK+.6,PALE,'trim',8,false)}
const WEST=[[314.5,29.3],[330,29.3],[335,26.7],[361.5,25.2],[364,13.2],[343,12.4],[336.5,DECK],[312,DECK],[317.5,13.6]]
const EAST=[[384,21.3],[408,22.2],[433,20.6],[431.5,8.6],[417.5,8.4],[415,DECK],[404,DECK],[397,12],[384,12]]
const shifted=(p,...d)=>p.map(([b,h],i)=>[b+(d[i]?.[0]||0),h+(d[i]?.[1]||0)])
function westBlock(){
 stand(-268,338)
 pipe([[-291,WEST],[-270,shifted(WEST,[1.4,-1],[0,-.6],[0,.4],[.6,.6],[-1,.4],[0,0],[0,0],[-.8,0],[-.6,1.8])],[-245,shifted(WEST,[-.4,-.8],[0,-.8],[0,-.7],[-.5,-.7],[0,0],[0,0],[0,0],[0,0],[-.5,-.4])]])
 slab(-284,-262,325,336,28.6,32,0x2b2e31);round4(-284,-262,325,336,w=>put(moved(w,.04),29.4,31.6,0x24272a,21))}
function eastBlock(){
 stand(-277,408)
 pipe([[-300,EAST],[-279,shifted(EAST,[1.2,.5],[0,-.8],[-1.2,.7],[-.6,.8],[0,0],[0,0],[0,0],[0,0],[1,-.3])],[-254,shifted(EAST,[0,-.6],[0,-.4],[0,.3],[0,0],[0,0],[0,0],[0,0],[0,0],[0,0])]])
 slab(-287,-271,402,414,21.4,23.4,0x2b2e31)}

// ================================================================ the offices beside them
// storeys of blue glass behind a grid of concrete
function lattice(w,y0,storeys,fh,bay,{paint=SKY,deep=.55,colour=PALE,up=.6,across=.55}={}){
 glass(w,y0,y0+storeys*fh,{paint,frame:222,pane:1.5,post:.035,rail:.05,fh});for(let i=0;i<=storeys;i++)on(w,0,y0+i*fh-across/2,w.l+deep*2,across,deep,colour,'shell',8,true)
 spread(w.l-up,bay,t=>on(w,t,y0,up,storeys*fh,deep,colour))}
// the white block with a grid, a terrace round its first storey, and a box of glass leaning out over the south corner
function gridOffice(){
 const A0=-306,A1=-217,B0=227.5,B1=268.5,p=[[A0,B0],[A0,B1],[-233,B1],[A1,256],[A1,B0]],q=[[A0+3,B0+2],[A0+3,B1-3.6],[-235,B1-3.6],[A1-3,254],[A1-3,B0+2]],wide=[[A0-2.5,B0-1.5],[A0-2.5,B1+3],[-231.5,B1+3],[A1+3,257.5],[A1+3,B0-1.5]]
 stand(-262,250)
 edges(p,w=>put(w,-1,1,0xaba595));lid(p,1,0xa8a295)
 edges(q,w=>glass(w,1,5.5,{pane:1.8,fh:4.5}))
 for(let a=A0+1;a<-234;a+=7.6){pillar(a,B1-.7,-.2,5.5,.45,PALE,'shell');pillar(a,B0+.6,-.2,5.5,.45,PALE,'shell')}
 for(let b=B0+8;b<B1-3;b+=7.6){pillar(A0+.8,b,-.2,5.5,.45,PALE,'shell');if(b<250)pillar(A1-.8,b,-.2,5.5,.45,PALE,'shell')}
 // the terrace: a thick slab that stands out, with a railing
 lid(wide,6.45,0xb5afa2);edges(wide,w=>{put(w,5.5,6.45,PALE);rail(moved(w,-.25),6.45,1.1,STEEL)});flat(wide.map(c=>at(...c)).reverse(),5.5,0x9d988c,8)
 let body=[[A0,B0],[A0,B1-1.5],[-233,B1-1.5],[A1,256],[A1,B0]],Y0=7.6,TOP=Y0+5*3.8
 edges(body,w=>{glass(w,6.45,Y0,{paint:SKY,pane:1.5});if(w.l>15&&w.l<30&&w.nx>.2&&w.nz>.2)put(w,Y0,TOP+.9,0x8b8578,21);else lattice(w,Y0,5,3.8,7.5)}) // grey boards on the corner that is cut off
 lid(body,TOP,0x9b9a94);edges(body,w=>on(moved(w,-.3),0,TOP,w.l,.9,.3,PALE))
 slab(-292,-256,240,256,TOP,TOP+2.6,0x8f9190);round4(-292,-256,240,256,w=>put(moved(w,.03),TOP+.3,TOP+2.5,0x7d8081,21))
 // slits in the boards, and the box of glass
 edges(body,w=>{if(w.l>15&&w.l<30&&w.nx>.2&&w.nz>.2)for(let i=0;i<9;i++)for(let k=0;k<5;k++)if(dice(i,k,5)>.45)put(piece(w,(i-4)*(w.l-3)/9,.5,.05),Y0+k*3.8+.5,Y0+k*3.8+3.1,0x26333d,19,{win:[1,2,.03,.1],kind:'trim'})})
 const X0=-236,X1=-209.5,Z0=230,Z1=251.5
 slab(X0,X1,Z0,Z1,15.6,31,0x3a4045);round4(X0,X1,Z0,Z1,(w,way)=>{if(way!=='n')glass(moved(piece(w,0,w.l-1.6),.04),16.4,30.2,{paint:0x3f6a8c,frame:222,pane:1.6,fh:3.45})})
 // four steps up to the glass doors
 for(let i=0;i<4;i++)slab(-262,-252,B1+i*.35,B1+(i+1)*.35,-.2,1-(i+1)*.22,0xb3ad9f,'trim',8,false)
 for(let [a0,a1] of [[-303,-266],[-248,-235]]){slab(a0,a1,B1+.05,B1+2.2,-.3,.75,PALE,'shell',8,false)}}
// Panels of bright blue with windows of many sizes here and there
function blue(w,y0,y1,colour=BLUE,seed=0){
 put(w,y0,y1,colour);let n=Math.max(1,Math.round(w.l/2.4)),m=Math.round((y1-y0)/2.6),l=w.l/n,h=(y1-y0)/m
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){let k=dice(i+seed,j,w.l);if(k<.4)continue;let W=[.7,1.3,1.9][Math.floor(dice(i,j,seed)*3)],H=[.9,1.5,2.1][Math.floor(dice(j,i,seed)*3)];put(piece(w,(i+.5)*l-w.l/2,W,.05),y0+(j+.5)*h-H/2,y0+(j+.5)*h+H/2,0x1c2f45,19,{win:[1,1,.05,.2]})}}
// white panels with upright strips of dark blue glass
function striped(w,y0,y1){put(w,y0,y1,0xe9e9e4);let n=Math.max(1,Math.round(w.l/2.3));for(let i=0;i<n;i++)put(piece(w,((i+.5)/n-.5)*w.l,.95,.05),y0+.45,y1-.45,0x1d3350,19,{win:[1,2,.04,.1]})}
function blueOffice(a0,a1,b0,b1,mid){ // the top storeys stand over the half west of `mid`
 stand((a0+a1)/2,(b0+b1)/2)
 round4(a0,a1,b0,b1,(w,way)=>{put(w,-1,6.3,0x24272a,21);if(way==='e'||way==='s')spread(w.l-5,9,t=>glass(moved(piece(w,t,3.4),.05),0,4.4,{pane:1.7,fh:2.2}))})
 slab(a0-1,a1+1,b0-1,b1+1,6.3,7.4,PALE)
 round4(a0+1.6,a1-1.6,b0+1.6,b1-1.6,w=>glass(w,7.4,15.8,{pane:1.5,fh:4.2,paint:0x25384a}))
 round4(a0+.5,a1-.5,b0+.5,b1-.5,w=>spread(w.l-.7,7.4,t=>on(moved(w,-.6),t,7.4,.6,8.4,.6,PALE)))
 slab(a0,a1,b0,b1,15.5,16,PALE)
 round4(a0+.3,a1-.3,b0+.3,b1-.3,w=>lattice(w,16,2,3.7,7.4,{paint:0x2c4357,deep:.4}))
 slab(a0-.2,a1+.2,b0-.2,b1+.2,23.3,23.9,PALE)
 // the boxes with blue panels: the top storeys over the west, and one at the end that looks at the freeway
 let high=(A0,A1,B0,B1,y0,ym,y1)=>{slab(A0,A1,B0,B1,y0,y1,0xe9e9e4);round4(A0,A1,B0,B1,(w,way)=>{w=moved(w,.04);let l=w.l;if(way==='n'||way==='s'){let k=way==='s'?1:-1;blue(piece(w,k*l*.3,l*.4),y0,y1,BLUE,3);striped(piece(w,-k*l*.2,l*.6),y0,ym);striped(piece(w,-k*l*.2,l*.6),ym,y1)}else{blue(w,y0,ym,BLUE,way==='e'?1:2);striped(w,ym,y1)}})}
 high(a0-1.2,a1+1.2,b0+4,mid,23.9,28,32);high(a0-1,a1+1,b1-15,b1+1.6,11.5,19.6,23.6)
 slab(a0+8,a1-8,mid+8,b1-20,23.9,26.2,0x8f9293)}
function westOffice(){
 const a0=-274.4,a1=-183,b0=34,b1=70.4;stand(-230,52)
 round4(a0+1.5,a1-1.5,b0+1.5,b1-1.5,w=>glass(w,-1,5.2,{pane:1.6,fh:3.1}));round4(a0+.5,a1-.5,b0+.5,b1-.5,w=>spread(w.l-.7,7.4,t=>on(moved(w,-.6),t,-.5,.6,5.7,.6,PALE)))
 slab(a0,a1,b0,b1,5.2,6,PALE);round4(a0+.3,a1-.3,b0+.3,b1-.3,w=>lattice(w,6,4,3.75,7.4,{paint:0x2c4357,deep:.4}));slab(a0-1.6,a1+1.6,b0-1.6,b1+1.6,21,21.6,PALE);slab(-250,-205,44,60,21.6,24,0x8f9293)}

// ================================================================ the mall
const MALL=6,HIGH=11.8 // the parking deck, and the roof of the storeys on top
const BLOCKS=[[[4.2,67.4],[59.8,67.2],[59.8,95.3],[4.2,95.3]],[[5,119],[52.5,119],[52.5,148.9],[29.4,148.9],[29.4,154.9],[5.4,155]],[[67,113],[117,113],[117,134],[100.5,134.1],[100.5,137.3],[83.8,137.4],[83.8,141.7],[67,141.9]],[[128,96],[183.5,96],[183.5,114.3],[179,114.4],[179,117.2],[170.6,117.4],[170.6,119.2],[151.2,119.3],[151.2,125.4],[128,125.6]]]
function shopfront(w,y1=4.9,bay=8.6){ // dark glass between concrete columns
 glass(moved(w,-.35),-.2,y1,{pane:1.75,fh:y1+.2,paint:0x1d2529});spread(w.l-.6,bay,t=>on(moved(w,-.35),t,-.3,.6,y1+.5,.7,PALE));on(moved(w,-.35),0,y1,w.l,.5,.45,INK)}
function mall(p){
 stand(110,95);let m=p.map(q=>back(...q));lid(m,MALL-.1,0x6d6e70)
 around(p,(x,z,l,nx,nz)=>{let w={x,z,l,nx,nz},[a,b]=back(x,z),street=nx*WAY.w[0]+nz*WAY.w[1]>.9&&b<70,north=nx*WAY.n[0]+nz*WAY.n[1]>.9&&a<6
  if(street)return
  if(north){shopfront(w,4.9,7);put(w,4.9,MALL+.6,WHITE)}
  else{put(w,-1,.7,0x57595b);put(w,.7,MALL+.6,0xdedcd4);if(l>9)spread(l-6,11,t=>{let q=dice(x+t,z);put(piece(w,t,3.2,.05),q<.5?.2:2.2,3.4,q<.5?0x4b4f52:0x26333d,q<.5?6:19,{win:q<.5?NOWIN:[3,1,.05,.2],kind:'trim'})})}
  on(w,0,MALL-.7,l,.55,.12,PALE)})
 // the storeys on top: white plaster, long windows, a black edge
 BLOCKS.forEach((q,k)=>{edges(q,w=>{let [,b]=back(w.x,w.z),front=!k&&b<68;if(!front)put(w,MALL-.1,HIGH,WHITE,w.l>7?3:8,{win:w.l>7?[5.6,.8,.95,2.35]:NOWIN,fh:2.95,dark:1,seed:.2+k*.1});on(w,0,HIGH-.25,w.l+.2,.35,.14,INK)});lid(q,HIGH-.02,0x70746f)
  let a=q.map(c=>c[0]),b=q.map(c=>c[1]),a0=Math.min(...a),b0=Math.min(...b);for(let i=0;i<5;i++){let u=a0+5+i*8.6,v=b0+6+(i*7)%12;if(u<Math.max(...a)-6&&inside(u,v,q))slab(u-1.6,u+1.6,v-1.2,v+1.2,HIGH,HIGH+1.3,0xc9ccca,'trim',8,false)}})
 // the front on the street, from the circle southwards
 const F=66.6,front=(from,to)=>wall('w',F,from,to)
 shopfront(front(4,29.7));shopfront(front(35.3,58.8));put(front(29.7,35.3),-.5,12.5,SLATE,8,{brick:1});on(front(29.7,35.3),0,-.5,5.6,13,.35,SLATE,'shell',8);put(moved(front(29.7,35.3),.36),0,12.5,SLATE,8,{brick:1})
 for(let [from,to] of [[4,29.7],[35.3,58.8]]){put(front(from,to),5.3,HIGH,WHITE);for(let y of [5.3,HIGH-.7])on(front(from,to),0,y,to-from,.28,.35,WHITE);for(let a of [from+.15,to-.15])on(front(a-.14,a+.14),0,5.3,.28,HIGH-5.6,.35,WHITE);on(front(from,to),0,HIGH-.3,to-from,.35,.5,INK)}
 for(let [from,to] of [[4.3,12],[51.3,58.5]])glass(moved(front(from,to),.06),5.6,HIGH-.7,{pane:1.3,fh:2.7,paint:0x22323f})
 for(let a of [15.9,19,22.1,25.1,38.2,40.7,43.3,45.9,48.5])put(moved(front(a-.48,a+.48),.06),6.2,HIGH-1.1,0x1b262f,19,{win:[1,3,.05,.1]})
 for(let [i,name,ink,board] of [[0,'Checkers','#ffffff','#0f8f8a'],[1,'Clicks','#ffffff','#1c5aa6'],[2,'WOOLWORTHS FOOD','#ffffff','#1a1a1a'],[3,'Pick n Pay Clothing','#ffffff','#20408f']])sign(moved(front(29.7,35.3),.4),name,10.9-i*1.9,4.2,1.35,ink,board)
 // one storey the rest of the way, with a band of concrete, a railing and plants over the edge
 shopfront(front(58.8,92.4));put(front(105,222),-.5,5.3,PALE);for(let a=108;a<219;a+=8.6){for(let e of [a-.2,a+6.2])on(front(e-.3,e+.3),0,-.3,.6,5.5,.35,PALE);put(moved(front(a+.2,a+5.8),.08),0,4.7,SLATE,8,{brick:1});glass(moved(front(a+6.6,a+8),.05),0,4.2,{pane:1.4,fh:4.2})}
 for(let a=109;a<216;a+=8.6)slab(a,a+5,F-1.3,F-.3,-.2,.55,0x8f8a7e,'trim',8,false)
 on(front(58.8,222),0,5.3,163.2,.75,.35,PALE);on(front(58.8,222),0,4.9,163.2,.4,.2,INK);rail(moved(front(58.8,222),.1),6.05,1.05,0x2b2e30)
 // panels on a frame over the parking deck, low towards the north
 for(let k=0;k<11;k++){let a=70.5+k*8.3,q=[[a,68,7.7],[a+8,68,9.4],[a+8,86.6,9.4],[a,86.6,7.7]].map(v=>P(...v));face('shell',q,[0,1,0],0xc4c8ca,15);for(let b of [70,77.3,84.6]){post(a+.4,b,MALL-.1,7.6,.3,PALE,'trim');post(a+7.6,b,MALL-.1,9.25,.3,PALE,'trim')}}
 // white frames of steel further south, a pergola on the way out to the deck, and a long roof of glass over the walk through the mall
 for(let k=0;k<4;k++){let a=162+k*11.6;for(let e of [a,a+10.6]){slab(e-.12,e+.12,68,86,8.7,9,WHITE,'trim');for(let b of [68.2,77,85.8])post(e,b,MALL-.1,8.8,.22,WHITE,'trim')}for(let b of [68.2,77,85.8])slab(a,a+10.6,b-.12,b+.12,8.7,9,WHITE,'trim')}
 for(let a=60.4;a<65;a+=.9)slab(a-.08,a+.08,68,84,8.4,8.65,0x4a4d4f,'trim');for(let b of [68.2,83.8]){slab(60.3,64.9,b-.1,b+.1,8.2,8.42,0x4a4d4f,'trim');for(let a of [60.5,64.6])post(a,b,MALL-.1,8.4,.25,0x4a4d4f,'trim')}
 let way=[[55.5,112.3],[73.6,107.7],[112,102],[133,90]];for(let i=1;i<way.length;i++){let [a,b]=way[i-1],[c,d]=way[i],k=3.2;for(let s of [-1,1])glazed('shell',[P(a,b+s*k,MALL+.7),P(c,d+s*k,MALL+.7),P(c,d,MALL+2.1),P(a,b,MALL+2.1)],[0,1,0],Math.max(2,Math.round((c-a)/2.2)),2,0x55606a,.05)}
 // the way in opposite the crossing: two piers with black panels, dark glass and a canopy
 glass(moved(front(94.6,105.4),-.9),-.1,8.6,{pane:1.8,fh:2.9,paint:0x202a30});for(let s of [-1,1]){let c=100+s*6.7;slab(c-1.9,c+1.9,F-1.2,F+3,-.5,9.6,PALE);put(moved(front(c-1.35,c+1.35),1.25),.6,9,0x24272a);for(let i=0;i<4;i++)for(let j=0;j<11;j++)if((i*7+j*5)%4)on(moved(front(c-1.35,c+1.35),1.26),-1+i*.66,.9+j*.74,.34,.34,.04,0x54595c,'trim');for(let e of [-1.62,1.62])on(moved(front(c+e-.09,c+e+.09),1.2),0,.3,.18,9,.08,0xa8683f)}
 slab(94,106,F-1.1,F+4,8.6,9.5,INK);slab(93.6,106.4,F-3.6,F-.3,4.1,4.45,INK);for(let a of [95,105])post(a,F-3.2,-.3,4.1,.22,INK,'trim')
 sign(moved(front(94,106),1.12),'RIVERLANDS MALL',9.05,8.4,.62)
 sign(moved(front(66,76),.12),'Petshop Science',5.1,4.6,.62);sign(moved(front(42,52),.12),'Clicks',5.1,2.6,.62)
 // the glass corners and the slits over the way in from the circle, and its roof on columns
 let N=wall('n',4,67.6,95.3);put(moved(N,.02),5.3,HIGH,WHITE);for(let [from,to] of [[67.8,75.5],[87.5,95]])glass(moved(wall('n',4,from,to),.06),5.6,HIGH-.7,{pane:1.3,fh:2.7,paint:0x22323f});for(let b of [78.6,81.6,84.6])put(moved(wall('n',4,b-.48,b+.48),.06),6.2,HIGH-1.1,0x1b262f,19,{win:[1,3,.05,.1]});on(N,0,HIGH-.3,N.l,.35,.5,INK)
 slab(8.5,21,99.5,113.5,6.1,6.6,INK);for(let [a,b] of [[9.3,100.3],[9.3,106.5],[9.3,112.7]])post(a,b,-.3,6.1,.4,PALE)}

// ================================================================ Sunbird: flats on a podium with shops, parking behind a screen of white blocks
const WINGS=[[[0,0],[67,0],[67,43],[49,43],[49,19.7],[18,19.7],[18,43],[0,43]],[[88,14.7],[153,14.7],[153,42.6],[135,42.6],[135,33],[105,33],[105,42.6],[88,42.6]]]
const LOW=9.9,STOREY=3.1
function balconies(w,y0,n,bay,deep=1.5){ // black bars with a white panel in the middle
 let m=Math.max(1,Math.round(w.l/bay)),l=w.l/m
 for(let i=0;i<m;i++)for(let k=0;k<n;k++){let t=(i+.5)*l-w.l/2,y=y0+k*STOREY,L=l-.8;on(w,t,y-.12,L,.24,deep,WHITE,'shell',8,true);let q=piece(moved(w,deep-.05),t,L);rail(q,y+.1,1.05,0x1d1f21);on(moved(w,deep-.06),t,y+.08,L*.34,1.1,.1,WHITE)
  for(let s of [-1,1]){let e=moved(w,deep/2,t+s*(L/2-.03));rail({x:e.x,z:e.z,l:deep,nx:w.nz*s,nz:-w.nx*s},y+.1,1.05,0x1d1f21)}}}
function sunbird(p){
 stand(70,25);let m=p.map(q=>back(...q))
 around(p,(x,z,l,nx,nz)=>{
  let w={x,z,l,nx,nz},[a,b]=back(x,z),street=nx*WAY.e[0]+nz*WAY.e[1]>.9&&b>30,road=nx*WAY.w[0]+nz*WAY.w[1]>.9
  put(moved(w,-1.8),8,9.8,0x2a2d2f);on(moved(w,-.3),0,9.8,l,1,.4,PALE);spread(l-.6,7.6,t=>on(moved(w,-.5),t,8,.5,1.8,.5,PALE))
  if(street){ // shops for the first 48 m, then black mesh behind planters
   for(let [from,to] of [[-.4,48],[48,203.2]]){let q=wall('e',43.7-(from>0?.4:0),from,to);if(from<0)shopfront(q,3.3,7.6);else{put(q,-.5,3.5,0x2b2e30,21);for(let t=52;t<200;t+=9.5)slab(t,t+7.4,44.2,45.3,-.2,.7,0x8f8a7e,'trim',8,false)}}
   put(w,3.5,8,0xeceae4);let n=Math.round(l/2.25),d=l/n;for(let i=0;i<n;i++)for(let j=0;j<2;j++){let t=i*d-l/2,R=(u,v)=>{let e=moved(w,.05,t+u*d);return [e.x,Y+3.5+(j+v)*2.25,e.z]};face('trim',(i+j)%2?[R(.08,.06),R(.92,.06),R(.92,.9)]:[R(.08,.06),R(.92,.06),R(.08,.9)],[nx,0,nz],dice(i,j)<.5?0xd3d0c7:0xc4c0b5)}}
  else if(road){put(w,-.5,3.6,0x26292b,21);put(w,3.6,8,0xeceae4,3,{win:[7.6,.9,.7,3.7],fh:4.4,dark:1})}
  else put(w,-.5,8,0xe2dfd7)})
 lid(m,LOW,0x7f7c72);lid([[21,22],[46,22],[46,41],[21,41]],LOW+.05,0x66773f,8);lid([[108,35],[132,35],[132,41.5],[108,41.5]],LOW+.05,0x66773f,8)
 for(let [k,wing] of WINGS.entries())edges(wing,w=>{
  let [a,b]=back(w.x,w.z),east=w.nx*WAY.e[0]+w.nz*WAY.e[1]>.9,west=w.nx*WAY.w[0]+w.nz*WAY.w[1]>.9,TOP=LOW+4*STOREY
  put(w,LOW,TOP,0xf1efe9,1,{win:[3,.56,.25,2.35],fh:STOREY,dark:1,seed:.2+k*.3});put(moved(w,-.7),TOP,TOP+STOREY,0x1f2123,3,{win:[4,.86,.2,2.6],fh:STOREY,dark:1})
  // red brick between the windows
  let n=Math.max(1,Math.floor(w.l/3+.5)),d=w.l/n;if(!east&&!west)for(let i=1;i<n;i++)put(piece(w,i*d-w.l/2,d*.4,.03),LOW,TOP,BRICK,8,{brick:1})
  if(east&&b>40)balconies(w,LOW,4,9);else if(east)balconies(w,LOW,4,7.5)
  if(west&&w.l>40){for(let [f,t] of [[.25,.28],[.37,.4],[.6,.63],[.72,.75]])put(piece(w,((f+t)/2-.5)*w.l,(t-f)*w.l,.04),LOW,TOP,0x2a2d2f);on(w,0,LOW+STOREY*2-.2,w.l*.9,.35,.7,WHITE);for(let [f,t] of [[.02,.25],[.28,.37],[.4,.6],[.63,.72],[.75,.98]]){let q=piece(w,((f+t)/2-.5)*w.l,(t-f)*w.l);for(let e of [-1,1])on(q,e*(q.l/2-.2),LOW,.4,4*STOREY,.7,WHITE);on(q,0,TOP-.35,q.l,.35,.7,WHITE)}balconies(piece(w,0,w.l*.2),LOW,4,9,.7)}})
 // the black roof that stands out over the top storey
 for(let wing of WINGS){let y=LOW+5*STOREY,q=wing.map((c,i)=>{let r=inset(wing,-.6);return r[i]});lid(q,y+.45,0x3a3c3e);edges(q,w=>put(w,y,y+.45,INK));flat(q.map(c=>at(...c)).reverse(),y,0x2b2d2f,8)}
 for(let [a,b] of [[9,9],[58,9],[33,10],[96,24],[144,24],[120,24]])slab(a-3,a+3,b-2.2,b+2.2,LOW+5*STOREY+.45,LOW+5*STOREY+2.4,0x55585a,'shell',8,false)
 sign(moved(wall('e',43.7,14,30),.15),'SUNBIRD',7.1,9,1.5,'#ffffff')
 for(let [a,name] of [[7,"Nando's"],[22,'Fogo'],[37,'Omilo Greek Kitchen']])sign(moved(wall('e',43.7,a-3,a+3),.12),name,3.55,4.4,.55)}

// ================================================================ the two round restaurants at the circle, and the shops and offices behind them
function pavilion(p,name){
 stand(-50,113);let mid=back(...p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]))
 around(p,(x,z,l,nx,nz)=>{let w={x,z,l,nx,nz};glass(w,-.4,4.5,{pane:1.35,fh:4.9,paint:0x27353c});put(moved(w,.12),4.4,6.5,INK,21);on(moved(w,.12),0,6.3,l+.2,.22,.1,0x3b3e40)
  if(l>4.5)for(let k=0;k<4;k++)for(let i=0;i<Math.round(l/.7);i++)if((i*5+k*3)%4)on(moved(w,.13),-l/2+.4+i*.7,4.65+k*.42,.26,.2,.02,0x54595c,'trim')})
 flat(p,6.4,0x6f7173);let long=null;around(p,(x,z,l,nx,nz)=>{let w={x,z,l,nx,nz},[a,b]=back(x+nx,z+nz);if(b<mid[1]&&(!long||l>long.l))long=w});if(long)sign(moved(long,.3),name,5.4,Math.min(5,long.l-.4),.8)}
function heritage(p){ // three storeys, the ground floor all glass
 stand(-35,150)
 around(p,(x,z,l,nx,nz)=>{let w={x,z,l,nx,nz};if(l>3)shopfront(w,4.3,7.4);else put(w,-.5,4.8,PALE);put(w,4.8,12,WHITE);if(l>5)glass(moved(piece(w,0,l-1.2),.05),5.4,11.3,{pane:1.45,fh:2.95,paint:0x22323f});on(w,0,4.6,l+.2,.45,.3,PALE);on(w,0,11.7,l+.2,.4,.3,INK)})
 flat(p,11.9,0x70746f);for(let [a,b] of [[-55,145],[-40,150],[-22,142]])slab(a-2,a+2,b-1.6,b+1.6,11.9,13.6,0xc9ccca,'trim',8,false)}

// ================================================================ Kingfisher: five open floors of concrete, two shafts, two cranes, and the hoarding round the site
const SITE=[[-103,6],[-103,74],[-50,84],[-42.5,82.5],[-38.2,77],[-36.8,70.2],[-39.6,63.9],[-40.8,56.6],[-39.6,49.3],[-36,43],[-30.6,31],[-27.3,6]] // clear of the circle and of the pavements
const rounded=(p,r,n=4)=>p.flatMap((c,i)=>{let a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length],to=q=>{let l=Math.hypot(q[0]-c[0],q[1]-c[1]);return [c[0]+(q[0]-c[0])*r/l,c[1]+(q[1]-c[1])*r/l]},s=to(a),e=to(b);return Array.from({length:n+1},(_,k)=>{let t=k/n;return [0,1].map(m=>(1-t)*(1-t)*s[m]+2*t*(1-t)*c[m]+t*t*e[m])})})
const FLOORS=rounded([[-92,16],[-92,68],[-56,70],[-43.5,58],[-43.5,16]],7)
function kingfisher(){
 stand(-65,42);const RAW=0xa9a498
 for(let k=1;k<=5;k++){let y=k*3.45;lid(FLOORS,y,0x9f9a8e);edges(FLOORS,w=>put(w,y-.32,y,RAW));flat(FLOORS.map(c=>at(...c)).reverse(),y-.32,0x87827a,8)}
 for(let a=-88;a<=-42;a+=7.6)for(let b=20;b<=66;b+=7.6)if(inside(a,b,FLOORS))post(a,b,-.3,17.2,.5,RAW)
 for(let [a,b] of [[-80,42],[-52,36]]){let q=rounded([[a-4.5,b-3.5],[a-4.5,b+3.5],[a+4.5,b+3.5],[a+4.5,b-3.5]],1.6,3);edges(q,w=>put(w,-.3,20.4,RAW));lid(q,20.4,RAW)}
 // scaffolding with green netting on two sides, props under the top floor
 for(let w of [wall('e',69.3,-88,-56),wall('n',-93.4,20,64)]){panel(store('rail',w.x,w.z),w.x,w.z,Y,Y+18.6,w.l,w.nx,w.nz,C3(0x4e8a5a),NOWIN,[22,.3,0,0],18.6);spread(w.l,2.6,t=>on(moved(w,-.1),t,0,.07,19,.07,STEEL,'trim'));for(let k=1;k<=9;k++)on(moved(w,-.1),0,k*2-.04,w.l,.08,.07,STEEL,'trim')}}
function crane(a,b,h,turn){ // a tower of steel bars with a long arm and a short one
 stand(a,b);const ORANGE=0xd9702a,s=.85,arm=(l,y)=>{let c=Math.cos(turn),d=Math.sin(turn);return P(a+c*l,b+d*l,y)}
 slab(a-2.4,a+2.4,b-2.4,b+2.4,-.3,.7,PALE,'shell',8,false)
 for(let [u,v] of [[-s,-s],[-s,s],[s,-s],[s,s]])post(a+u,b+v,.7,h,.16,ORANGE)
 for(let y=.7,k=0;y<h-2;y+=2.4,k++){let q=[[-s,-s],[s,-s],[s,s],[-s,s]];for(let i=0;i<4;i++){let [u,v]=q[i],[m,n]=q[(i+1)%4];bar(k%2?P(a+u,b+v,y):P(a+m,b+n,y),k%2?P(a+m,b+n,y+2.4):P(a+u,b+v,y+2.4),.09,ORANGE)}}
 slab(a-1.3,a+1.3,b-1.3,b+1.3,h,h+2.2,0xe8e6df);post(a,b,h+2.2,h+8,.3,ORANGE)
 let beam=(from,to,w,y0,y1)=>{let p=arm(from,h+y0),q=arm(to,h+y0),l=Math.hypot(q[0]-p[0],q[2]-p[2]),dx=(q[0]-p[0])/l,dz=(q[2]-p[2])/l;block(store('shell',p[0],p[2]),(p[0]+q[0])/2,(p[2]+q[2])/2,Y+h+y0,y1-y0,l,w,-dz,dx,C3(ORANGE),8,.3)}
 beam(-15,48,.16,2.2,2.4);beam(-15,48,.16,3.7,3.86);for(let l=-14;l<47;l+=2)bar(arm(l,h+2.3),arm(l+1,h+3.8),.08,ORANGE),bar(arm(l+1,h+3.8),arm(l+2,h+2.3),.08,ORANGE)
 beam(-15,-11,1.6,.6,2.6);bar(arm(0,h+8),arm(34,h+3.8),.08,0x4a4d4f);bar(arm(0,h+8),arm(-14,h+3.8),.08,0x4a4d4f);bar(arm(27,h+2.3),arm(27,h-14),.06,0x3a3d3f);beam(26.3,27.7,.5,-14.8,-14)}
function hoarding(){ // white barriers with green netting on a frame above them, and a gate of mesh towards the street
 SITE.forEach((c,i)=>{let d=SITE[(i+1)%SITE.length],[x,z]=at(...c),[u,v]=at(...d),l=Math.hypot(u-x,v-z),gate=i===1,n=Math.round(l/3)
  for(let k=0;k<n;k++){let t=(k+.5)/n,X=x+(u-x)*t,Z=z+(v-z)*t,open=gate&&k>n/2-2&&k<n/2+1,nx=(v-z)/l,nz=-(u-x)/l;stand(...back(X,Z))
   if(!open)block(store('trim',X,Z),X,Z,Y-.2,1,l/n-.06,.4,nx,nz,C3(0xe6e4de),8,.3,false);let g=open?0x9aa0a3:0x3f7d50
   panel(store('rail',X,Z),X,Z,Y+(open?0:.8),Y+2.3,l/n,nx,nz,C3(g),NOWIN,[22,.3,0,0],2.3-(open?0:.8));let q=[x+(u-x)*k/n,z+(v-z)*k/n];block(store('trim',...q),...q,Y-.2,2.55,.07,.07,nx,nz,C3(STEEL),8,.3,false)}
  furniture.push([x,z,u,v,.2,false])})}

// ================================================================ the street: lamps, pots, crossings, the way down to the parking, the terrace of the restaurants
function lamp(a,b){stand(a,b);let [x,z]=at(a,b);toppling('lamp',x,z,()=>{pole(INK,x,Y+3,z,.07,6,.07);pole(0x2a2d2f,x,Y+6,z,.34,.12,.34);pole(0xf4efdc,x,Y+5.92,z,.28,.04,.28)});furniture.push([x,z,x,z,.12,false]);lights9.push([x,z,Y+5.8])}
const LAMPS=[];for(let a=6;a<112;a+=17.6)LAMPS.push([a,46.7],[a+8.8,64.3])
for(let [x,z] of [[8264.2,1938.2],[8224,1926],[8252,1914.5],[8268.6,1893],[8289.5,1880],[8268,1862],[8284.6,1857],[8258.6,1836],[8267.2,1796.3],[8236,1773],[8290,1755],[8312,1764],[8345,1744.6],[8366,1713],[8391.5,1680],[8391,1650],[8367.5,1606],[8377.8,1600]])LAMPS.push(back(x,z))
const POTS=[[93.4,45],[96.6,45],[104,45],[93,65],[107.4,65],[110.4,65]]
function pot(a,b){stand(a,b);slab(a-.8,a+.8,b-.8,b+.8,-.1,.95,0xb9b4a8,'trim',8,false);slab(a-.68,a+.68,b-.68,b+.68,.9,.97,0x4b4336,'trim',8,false);let [x,z]=at(a,b);furniture.push([x,z,x,z,.8,false])}
function rampWall(){ // at its south end the street runs down into the parking under the mall, between two walls
 stand(147,57);const W=55.15,E=59.35;slab(136.4,163,W-.3,W,-.2,1.1,PALE);slab(133.6,163,E,E+.3,-.2,1.1,PALE);slab(162.7,163,W,E,-.2,2.9,PALE);slab(136,162.7,W,E,.02,.05,0x3a3b3d,'trim',8,false)
 slab(151,163,W-.3,E+.3,2.6,2.95,PALE);for(let b of [W-.15,E+.15])slab(151,163,b-.15,b+.15,1.1,2.6,0x55585a);slab(162.4,162.7,W,E,.05,2.6,0x17181a)
 for(let b of [W-.15,E+.15])post(136.6,b,-.2,4.6,.24,INK,'trim');slab(136.4,136.8,W-.4,E+.4,4,4.9,INK,'trim');sign(moved(wall('n',136.4,W-.4,E+.4),.12),'P   PARKING',4.45,4,.6)
 for(let [a0,b0,a1,b1] of [[136.4,W-.15,163,W-.15],[133.6,E+.15,163,E+.15],[162.8,W,162.8,E],[137.2,W,137.2,E]])furniture.push([...at(a0,b0),...at(a1,b1),.15,false])}
const PATIO=[[-9,79.5],[-9,86],[2.6,86.4],[2.6,74.5]]
function parasols(){ // tables under parasols between black railings, open towards the restaurant
 stand(-3,81);for(let [a,b] of [[-6.6,82.6],[-2.6,80.4],[-2.4,84.2],[.8,77.6],[.9,82]]){let [x,z]=at(a,b);turned('trim',x,z,[[1.7,2.25],[.05,2.95]],8,0xe9e4d6);turned('trim',x,z,[[.04,0],[.04,2.4]],5,0x5b5d5e);turned('trim',x,z,[[.42,.7],[.42,.75],[.02,.75]],8,0x8a5b3c)
  for(let k=0;k<3;k++){let t=k*2.1+a,[u,v]=[x+.85*Math.cos(t),z+.85*Math.sin(t)];block(store('trim',u,v),u,v,Y,.45,.4,.4,Math.cos(t),Math.sin(t),C3(0x2b2d2f),8,.3,false)}}
 for(let i of [3,0,2]){let c=PATIO[i],d=PATIO[(i+1)%4],[x,z]=at(...c),[u,v]=at(...d),l=Math.hypot(u-x,v-z);panel(store('rail',(x+u)/2,(z+v)/2),(x+u)/2,(z+v)/2,Y,Y+1.05,l,(v-z)/l,-(u-x)/l,C3(0x1f2123),NOWIN,[17,.3,0,0],1.05);furniture.push([x,z,u,v,.05,false])}}
function gatehouse(){ // where the road to the offices is guarded: a small house on the middle strip, and a black roof over both halves
 stand(-261,288);slab(-266,-256,287,289.2,-.2,2.7,PALE,'trim',8,false);round4(-266,-256,287,289.2,(w,way)=>{if(way!=='n')glass(moved(piece(w,0,w.l-.7),.04),1,2.4,{pane:1.2,fh:1.4,kind:'trim'})})
 slab(-268,-254,276.6,299,5,5.5,INK,'trim');for(let a of [-267,-255])for(let b of [277.3,288.1,298.2]){post(a,b,-.2,5,.3,INK,'trim');let [x,z]=at(a,b);furniture.push([x,z,x,z,.2,false])}
 furniture.push([...at(-265,288.1),...at(-257,288.1),1.1,false])}
// between the two circles the halves of the road are parted by round brown stones with a few shrubs
const HALVES=[[8276.5,1903],[8279.6,1893.5],[8280.4,1883],[8279.4,1872],[8276.6,1861],[8272.5,1849],[8268.4,1837.5],[8264.3,1826],[8260.2,1814.6],[8256.8,1805.4]]
function stones(k){let [x,z]=HALVES[k],[u,v]=HALVES[k+1],l=Math.hypot(u-x,v-z),g=gnd(x,z)
 for(let i=0;i<34;i++){let t=dice(i,k),o=(dice(k,i,1)-.5)*(k&&k<8?1.7:.8),w=.28+.36*dice(i,k,2),X=x+(u-x)*t+(v-z)/l*o,Z=z+(v-z)*t-(u-x)/l*o;if(roadAt(X,Z)[0]>w/2+.1)rock([0x8a7458,0x75624b,0x9a8568][i%3],X,g+w*.2,Z,w,w*.7,w*.85)}
 for(let i=0;i<3;i++){let t=(i+.3+.4*dice(i,k,5))/3,w=.7+.6*dice(k,i,6);shape(shrub,new T.Color().setHSL(.24+.05*dice(i,k,7),.16,.8),x+(u-x)*t,g+w*.4,z+(v-z)*t,w,w*.85,w,0,i*2)}}

// ================================================================
const HAND=[ // a place inside the building, how many storeys the table gives it, and what draws it
 ['east',-250,320,2,terrace],['east',-268,325,9,westBlock],['east',-277,390,7,eastBlock],['east',-262,250,8,gridOffice],['east',-196,134,8,()=>blueOffice(-213.9,-179,81,187.5,134)],['east',-246,160,8,()=>blueOffice(-262.5,-231,107,212.5,160)],['east',-230,52,7,westOffice],
 ['east',110,95,0,mall],['woodstock',70,10,0,sunbird],['east',-24,112,2,p=>pavilion(p,'Dashi')],['east',-9,94.6,2,p=>pavilion(p,'The Mussel Monger')],['east',-30,145,0,heritage],['east',-65,42,5,kingfisher]]
const PLACES=[[-54,42,62,hoarding],[-96,44,52,()=>crane(-96,44,42,.9)],[-59,73.5,52,()=>crane(-59,73.5,36,2.6)],[147,57,22,rampWall],[-3,81,14,parasols],[-261,288,17,gatehouse],...HALVES.slice(1).map((q,k)=>[...back(...q),13,()=>stones(k)]),...LAMPS.map(([a,b])=>[a,b,1,()=>lamp(a,b)]),...POTS.map(([a,b])=>[a,b,2,()=>pot(a,b)])]
const N0=Math.atan2(U[0],U[1]) // the way the streets run here
const ZEBRAS=[[...at(1.5,59.3),N0,8],[...at(100,50.7),N0,6.4],[...at(100,59.3),N0,8],[8273.6,1915.6,-.58,7],[8266.8,1908.8,-.53,7],[8268.7,1849.7,N0,7],[8277.5,1849.6,N0,7],[8319.6,1744.2,2.07,7],[8326.9,1749.7,-1.07,7],[8373.8,1640.6,N0,7],[8385.9,1640.4,N0,7]]
// what grows here: along a line of places, one every `gap` metres, up to `loose` metres beside it
const PLANTS=[],line=(q,gap,loose,make)=>{for(let k=1;k<q.length;k++){let [x,z]=q[k-1],[u,v]=q[k],l=Math.hypot(u-x,v-z),n=Math.max(1,Math.round(l/gap));for(let i=0;i<n;i++){let t=(i+.5)/n,o=(dice(i,k,q.length)-.5)*2*loose;PLANTS.push([+(x+(u-x)*t+(v-z)/l*o).toFixed(1),+(z+(v-z)*t-(u-x)/l*o).toFixed(1),...make(i+k*7)])}}}
const bush=i=>[7,1.1+.8*dice(i,3),1.6+1.2*dice(i,4)],small=i=>[0,3.8+1.6*dice(i,5),3+dice(i,6)],tall=i=>[0,5.5+2*dice(i,7),4.4+1.4*dice(i,8)] // kinds of city/trees.js: 7 is a bush, 0 a tree
line([[8405,1690],[8392,1715],[8372,1744],[8361,1770],[8357,1800],[8352,1826]],6,3,i=>i%3?bush(i):tall(i)) // between the path and the river
line([[8427,1660],[8450,1645],[8480,1622],[8512,1597]],7,2.5,i=>i%4?bush(i):tall(i))
line([[8246,1906],[8258,1890],[8262.5,1872],[8258,1856]],4,1.2,i=>i%4?bush(i):small(i)) // west of the road between the circles
line([[8240,1931.5],[8246,1935.5],[8241.5,1938.5],[8238.5,1934]],3,.6,small);line([[8249,1787],[8253,1788]],4,.2,tall) // on the circles
line([[8172,1828],[8238,1824]],11,4,tall);line([[8178,1852],[8222,1866]],12,3,tall) // in the park
line([[8252,1622],[8335,1592]],12,2,tall);line([[8215,1716],[8300,1686]],14,1.5,small) // north of the offices and between them
line([[8287,1818],[8330,1816]],9,1.5,small);line([[8290,1828],[8322,1826]],5,4,bush) // the garden beside the heritage centre
// the ground that belongs to all this: whatever a rule or the map put there makes way
const OURS=[[-4,-4],[-4,30],[-30,36],[-130,60],[-190,22],[-282,24],[-282,228],[-312,228],[-312,272],[-296,300],[-306,302],[-306,444],[-250,444],[-226,366],[-205,300],[-180,196],[-110,120],[-80,178],[2,178],[3,160],[226,112],[226,40],[206,18],[206,-4]].map(q=>at(...q))
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='east'&&area!=='woodstock'||i!==16||j<2||j>4)return
 for(let [name,a,b,floors,draw] of HAND)if(name===area){let [x,z]=at(a,b),o=data.B.find(o=>!o.draw&&inside(x,z,o[2])&&(!floors||o[0]===floors));if(o){delete o.front;delete o.podium;o.route=true;o.paint=o.wall=draw===westBlock||draw===eastBlock?CHARCOAL:draw===kingfisher||draw===terrace?0xa9a498:0xdad8d0;let p=o[2].map(q=>[...q]);o.draw=()=>draw(p)}}
 for(let k of ['lamps','walls','cars'])if(data[k])data[k]=data[k].filter(([x,z])=>!inside(x,z,OURS))
 for(let [a,b,r,fn] of PLACES){let [x,z]=at(a,b);if(area==='east'&&Math.floor(x/500)===i&&Math.floor(z/500)===j)(data.local??=[]).push([x,z,r,fn])}
 if(area!=='east')return
 let mine=(x,z)=>Math.floor(x/500)===i&&Math.floor(z/500)===j,mark=(x,z,r,l,w,c=0)=>{if(mine(x,z))(data.marks??=[]).push([x,z,r,l,w,c])},along=Math.atan2(U[0],U[1])
 for(let a=8;a<92;a+=4.5)for(let b of [58,60.7,50.7])mark(...at(a,b),along,1.5,.11) // three lanes towards the south, two back
 for(let [a,b,back_] of [[30,56.7,0],[30,59.4,0],[30,62,0],[66,56.7,0],[66,59.4,0],[66,62,0],[40,49.2,1],[40,52.4,1],[76,49.2,1],[76,52.4,1]]){let r=along+back_*Math.PI,[x,z]=at(a,b),tip=(f,o)=>[x+f*Math.sin(r)+o*Math.cos(r),z+f*Math.cos(r)-o*Math.sin(r)];mark(...tip(-.5,0),r,2.6,.16);for(let e of [-1,1])mark(...tip(.75,e*.28),r-e*.62,1,.16)}
 for(let [x,z,r,w] of ZEBRAS)for(let e=.5-w/2;e<=w/2-.4;e+=1.2)mark(x+e*Math.cos(r),z-e*Math.sin(r),r,2.6,.6)
 for(let [x,z,...tree] of [...POTS.map(q=>[...at(...q),0,4.2,2.3]),...PLANTS])if(mine(x,z))(data.trees??=[]).push([x,z,...tree])
})
}
