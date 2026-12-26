'use strict' // keeps the names of the functions below out of the game's own
// Sunclare in Claremont, the pale office block between Protea Road, Corwen Street and Dreyer Street, drawn piece by piece: bands of
// concrete over strips of dark glass that go down in steps to every street, open parking decks underneath, restaurants under the part
// that hangs over the square, and a round roof over the doors. Read off Street View of August 2025 and September 2026 and off aerial
// pictures by eye. The pictures were only looked at. Names are plain lettering. city/dreyer-street.js puts it in its place.
{
const {PI,sin,cos,hypot,round,min,max,abs}=Math
const {face,turned,level}=CITY.mason,{lettering,inside}=CITY.streetKit
// It stands on a grid of its own: u metres along Protea Road from the corner of Corwen Street, v metres from there towards the square.
const H=CITY.byHand([7196.9,6939],[.7205,-.6934]),{S,UV,turnTo,wall,lying,box,beam,rails,text,at,pairs,tone,ground,solid:solidLine,ONE}=H
const FOOT=[S(44,58),S(30,72)] // heights are counted from the pavement here
let Y=0,PALE,WALL,SHADE,DIM,UNDER,DEEP,FRAME,BLACK,PLASTER,GREY,ROOF,WHITE,BRICK,PAVER,BROWN,RED,GLASS
const base=()=>max(...FOOT.map(q=>gnd(...q)))-.25
const paint=()=>{PALE=tone(0xc2c1b3);WALL=tone(0xaeac9f);SHADE=tone(0x94948b);DIM=tone(0x4a4c4b);UNDER=tone(0x84857d);DEEP=tone(0x25282a);FRAME=tone(0xcfd3d1);BLACK=tone(0x1c1d20);PLASTER=tone(0xcfd0c9);GREY=tone(0x9fa3a1);ROOF=tone(0xb4b3ab);WHITE=tone(0xf1f0ec);BRICK=tone(0x9a4f3c);PAVER=tone(0x5f5a55);BROWN=tone(0x5a3f33);RED=tone(0xa8322a);GLASS=tone(0x3c4346)} // the game's own colours are there only when it runs
const LOW=7.65,FLOOR=3.5,BAND=1.65,EDGE=1.6,OUT=.35 // the underside of the offices, a storey, a band, the top edge round a roof, and how far bands stand out
const JOINTS=[2.9,0,0,0] // panels of concrete 2.9 m wide

// ---------------------------------------------------------------- the offices: storeys and the outline of each part
const BLOCKS=[
 [6,[[-2.5,5.8],[0,5.8],[0,0],[6.2,0],[6.2,-1.7],[14.8,-1.7],[14.8,57],[-2.5,57]]],
 [6,[[14.8,-1.7],[42.2,-1.7],[42.2,14.6],[14.8,14.6]]],
 [6,[[14.8,25.4],[25.2,25.4],[25.2,14.6],[39.4,14.6],[39.4,23.5],[42.2,23.5],[42.2,48.6],[25.1,48.6],[25.1,42],[14.8,42]]],
 [5,[[42.2,-1.7],[57,-1.7],[57,14.6],[42.2,14.6]]],
 [5,[[42.2,25.4],[57,25.4],[57,42.3],[48,42.3],[48,48.6],[42.2,48.6]]],
 [4,[[57,-1.7],[65,-1.7],[65,40.3],[58.5,40.3],[58.5,42.3],[57,42.3]]],
 [3,[[65,-1.7],[73.2,-1.7],[73.2,32.1],[67.6,32.1],[67.6,34.4],[65,34.4]]],
 [3,[[73.2,24.3],[75.7,24.3],[75.7,25.8],[73.2,25.8]]],
 [2,[[73.2,-1.7],[84,-1.7],[84,24.3],[73.2,24.3]]],
 [1,[[76.9,24.3],[84,24.3],[84,26],[76.9,26]]],
 [1,[[84,.9],[89.8,.9],[89.8,6.8],[92.4,6.8],[92.4,17.4],[89.8,17.4],[89.8,23.5],[84,23.5]]],
 [4,[[25.1,48.6],[41.7,48.6],[41.7,59.2],[25.1,59.2]]],
 [3,[[-2.5,57],[25.1,57],[25.1,59.2],[39.4,59.2],[39.4,65.2],[33.4,65.2],[33.4,67.8],[31,67.8],[31,67],[-2.5,67]]],
 [2,[[-2.5,67],[31,67],[31,73.5],[24.9,73.5],[24.9,75.8],[-2.5,75.8]]],
 [1,[[0,75.8],[22,75.8],[22,82.3],[16.7,82.3],[16.7,84],[5.8,84],[5.8,81.4],[0,81.4]]]]
const storeys=(u,v)=>BLOCKS.find(([,p])=>inside(u,v,p))?.[0]||0
const places=k=>[...new Set(BLOCKS.flatMap(([,p])=>p.map(q=>q[k])))].sort((a,b)=>a-b),US=places(0),VS=places(1)
const HIGH=US.slice(1).map((u,a)=>VS.slice(1).map((v,b)=>storeys((US[a]+u)/2,(VS[b]+v)/2)))
// The outline of everything higher than i storeys, as rings of [u,v,n], n the storeys behind the wall that begins there
function rings(i){
 let from=new Map(),is=(a,b)=>(HIGH[a]?.[b]||0)>i,add=(n,a,b,c,d)=>{let k=a+','+b;from.set(k,[...(from.get(k)||[]),[c,d,n]])},out=[]
 HIGH.forEach((r,a)=>r.forEach((n,b)=>{if(n<=i)return;if(!is(a,b-1))add(n,a,b,a+1,b);if(!is(a+1,b))add(n,a+1,b,a+1,b+1);if(!is(a,b+1))add(n,a+1,b+1,a,b+1);if(!is(a-1,b))add(n,a,b+1,a,b)}))
 while(from.size){let [start]=from.keys(),[a,b]=start.split(',').map(Number),p=[],k=start
  do{let l=from.get(k),[c,d,n]=l.pop();if(!l.length)from.delete(k);p.push([US[a],VS[b],n]);[a,b]=[c,d];k=a+','+b}while(k!==start)
  out.push(p.filter((q,j)=>{let o=p.at(j-1),e=p[(j+1)%p.length];return o[2]!==q[2]||abs((q[0]-o[0])*(e[1]-q[1])-(q[1]-o[1])*(e[0]-q[0]))>1e-6}))}
 return out}
// The glass is cut off at 45 degrees at the outer corners, and the bands come to a point in front of it. Only where a fin stands before
// the corner the bands are cut off too. [the corner, and where the glass leaves and joins the walls], or null
const CUT=1.05,FINS=[[65,40.3],[73.2,32.1],[48,48.6],[41.7,59.2],[39.4,65.2],[31,73.5],[22,82.3],[0,81.4],[84,24.3]],finned=q=>FINS.some(f=>hypot(f[0]-q[0],f[1]-q[1])<.5)
function corner(p,i){let q=p[i],o=p.at(i-1),e=p[(i+1)%p.length],a=hypot(q[0]-o[0],q[1]-o[1]),b=hypot(e[0]-q[0],e[1]-q[1]),d=[(q[0]-o[0])/a,(q[1]-o[1])/a],f=[(e[0]-q[0])/b,(e[1]-q[1])/b]
 if(d[0]*f[1]-d[1]*f[0]<.5)return null
 let near=(s,t)=>storeys(q[0]+(s*d[0]+t*f[0])*.05,q[1]+(s*d[1]+t*f[1])*.05),here=near(-1,1);if([near(1,1),near(1,-1),near(-1,-1)].some(n=>n>=here))return null
 let c=min(CUT,a*.42,b*.42);return [q,[q[0]-d[0]*c,q[1]-d[1]*c,min(o[2]??here,q[2]??here)],[q[0]+f[0]*c,q[1]+f[1]*c,q[2]]]}
const cut=(p,bands)=>p.flatMap((q,i)=>{let c=(!bands||finned(q))&&corner(p,i);return c?c.slice(1):[q]})
const grow=(p,d)=>p.map((q,i)=>{let o=p.at(i-1),e=p[(i+1)%p.length],n=([a,b],[c,f])=>{let l=hypot(c-a,f-b)||1;return [(f-b)/l,(a-c)/l]},m=n(o,q),k=n(q,e),s=d/max(.35,1+m[0]*k[0]+m[1]*k[1]);return [q[0]+(m[0]+k[0])*s,q[1]+(m[1]+k[1])*s,q[2]]})
// the walls towards the street that have no window strip: from, to, storeys
const BLANK=[[[80.6,26],[76.9,26],[0]]],LOUVRES=[[[17.7,-1.7],[19.9,-1.7],[0,1,2,3,4]],[[-2.5,50.4],[-2.5,48.5],[0,1,2,3]],[[42.2,54.4],[42.2,52.2],[0,1,2]]]
function strip(p,q,i){ // the glass of one storey on one wall
 let y0=LOW+i*FLOOR+BAND,y1=LOW+(i+1)*FLOOR,l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/1.5)),back=0;if(l<.05)return
 if(i>3&&p[1]<-1.6&&q[1]<-1.6&&l>4){back=-1.7;lying('shell',[p,q,[q[0],q[1]+1.7],[p[0],p[1]+1.7]],y1,-1,SHADE,8);rails([p,q],y0-.55,.95,FRAME)} // terraces under the roof on Protea Road
 wall('shell',p,q,y0-(back?.6:0),y1,FRAME,19,[n,1,.032,.1],back)
 if(!back){wall('trim',p,q,y0+.5,y0+.56,FRAME,13,ONE,.03);for(let k=0;k<=n;k+=2){let t=min(l-.05,max(.05,k*l/n))/l,d=.05/l;wall('trim',at(p,q,t-d),at(p,q,t+d),y0,y1,FRAME,13,ONE,.045)}}}
// A corner beside a wall of windows where a balcony goes in: a louvre, a dark opening and a thin rail
const RECESSES=[[[52.3,42.3],[48.7,42.3],[0,1,2,3,4]],[[41.7,49.4],[41.7,52.2],[0,1,2,3]],[[30.6,73.5],[28.4,73.5],[0]]]
function offices(){
 for(let i=0;i<6;i++){let lo=LOW+i*FLOOR,hi=lo+FLOOR
  for(let r of rings(i)){let p=cut(r,true),o=grow(p,OUT)
   pairs(cut(r)).forEach(([a,b])=>strip(a,b,i))
   pairs(p).forEach(([a,b],k)=>{let [A,B]=[o[k],o[(k+1)%o.length]]
    wall('shell',A,B,lo,lo+BAND,PALE,26,JOINTS);lying('shell',[A,B,b,a],lo+BAND,1,PALE);if(i)lying('shell',[A,B,b,a],lo,-1,SHADE)
    if(a[2]!==i+1)return // the edge round the roof of the parts that end here
    wall('shell',A,B,hi,hi+EDGE,PALE,26,JOINTS);wall('shell',b,a,hi,hi+EDGE,SHADE);lying('shell',[A,B,b,a],hi+EDGE,1,PALE);lying('shell',[A,B,b,a],hi,-1,SHADE)})
   // the window across a corner, between two piers
   r.forEach((q,k)=>{let c=!finned(q)&&corner(r,k);if(!c)return;lying('shell',c,lo+BAND,1,PALE);lying('shell',c,hi,-1,SHADE);for(let e of c.slice(1))box('shell',e[0]+(q[0]-e[0])*.12,e[1]+(q[1]-e[1])*.12,lo+BAND,FLOOR-BAND,.34,.34,PALE)})}}
 for(let [n,p] of BLOCKS){let y=LOW+n*FLOOR+.12;lying('shell',cut(p,true),y,1,ROOF,10)
  // a corner that is cut leaves a gap in the lower roof beside it
  p.forEach((q,i)=>{if(!finned(q))return;let o=p.at(i-1),e=p[(i+1)%p.length],a=hypot(q[0]-o[0],q[1]-o[1]),b=hypot(e[0]-q[0],e[1]-q[1]),c=min(CUT,a*.42,b*.42),m=max(...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([s,t])=>storeys(q[0]+s*.05,q[1]+t*.05)).filter(k=>k<n));if(m>0)lying('shell',[q,at(q,e,c/b),at(q,o,c/a)],LOW+m*FLOOR+.12,1,ROOF,10)})}
 // the underside
 for(let p of rings(0))if(p.reduce((n,q,i)=>{let e=p[(i+1)%p.length];return n+q[0]*e[1]-q[1]*e[0]},0)>0)lying('shell',grow(cut(p,true),OUT),LOW,-1,UNDER,8)
 for(let [a,b,s] of BLANK)for(let i of s)wall('shell',a,b,LOW+i*FLOOR+BAND-.02,LOW+(i+1)*FLOOR+.02,WALL,26,[1.6,0,0,0],OUT-.03)
 for(let [a,b,s] of LOUVRES)for(let i of s){let y=LOW+i*FLOOR+BAND;wall('trim',at(a,b,-.2),at(a,b,1.2),y,y+FLOOR-BAND,PALE,8,ONE,.1);wall('trim',a,b,y+.08,y+FLOOR-BAND-.08,GREY,6,ONE,.13)}
 for(let [a,b,s] of RECESSES)for(let i of s){let y=LOW+i*FLOOR+BAND;wall('trim',a,b,y,y+FLOOR-BAND,DEEP,13,ONE,.07);wall('trim',a,at(a,b,.42),y,y+FLOOR-BAND,GREY,6,ONE,.1);wall('trim',at(a,b,.44),b,y+.72,y+.77,FRAME,13,ONE,.1)}}

// ---------------------------------------------------------------- columns
// Tall and pale with a round front, at the outer corners of the zigzag. The top is a blade that slopes down to the building
function fin(u,v,[a,b],top,r=.46,deep=.95,slope=1.5,from){ // a, b: which way its round front looks
 let l=hypot(a,b),f=[a/l,b/l],g=[-f[1],f[0]],foot=from??ground(u,v)-.3,P=(s,t)=>[u+f[0]*s+g[0]*t,v+f[1]*s+g[1]*t],p=[P(-deep,-r)]
 for(let i=0;i<=8;i++){let t=-PI/2+PI*i/8;p.push(P(r*cos(t),r*sin(t)))}p.push(P(-deep,r))
 let high=([U,V])=>{let s=(U-u)*f[0]+(V-v)*f[1];return top-(s>0?.5*(s/r)**2:slope*(-s/deep)**1.2)},s=pairs(p,false)
 for(let [q,e] of s){let [x,z]=S(...q),[X,Z]=S(...e),m=[(q[0]+e[0])/2-u-f[0]*-.2,(q[1]+e[1])/2-v-f[1]*-.2],N=turnTo(...m);face('shell',[[x,Y+foot,z],[X,Y+foot,Z],[X,Y+high(e),Z],[x,Y+high(q),z]],[N[0],0,N[1]],PALE,8,ONE)}
 lying('shell',p,high,1,PALE);let [x,z]=S(u,v);if(from===undefined)furniture.push([x,z,x,z,r+.05,false])}
// round ones, from the pavement up to y, black at the foot where the restaurants are
function column(u,v,y,{r=.48,dark=0,colour=PALE}={}){let [x,z]=S(u,v),g=gnd(x,z)-Y
 level(Y);if(dark){turned('trim',x,z,[[r+.01,g-.2],[r+.01,g+1.05]],14,BLACK);turned('trim',x,z,[[r+.02,g+1.05],[r+.02,g+1.45]],14,WHITE);turned('trim',x,z,[[r+.01,g+1.45],[r+.01,dark]],14,BLACK)}
 turned('shell',x,z,[[r,dark?dark-.05:g-.3],[r,y]],14,colour);furniture.push([x,z,x,z,r+.03,false])}
function columns(){
 for(let u of [83.6,74.5,65.7,46.5,37.2,27.9,9])column(u,-.75,LOW+.05)
 for(let v of [15.6,23.7,31.7,39.9,57.6])column(-.9,v,LOW+.05)
 column(-.9,66.6,LOW+.05,{dark:5.4});column(-1.1,74.8,LOW+.05,{dark:5.4});for(let [u,v] of [[7.6,75],[14.4,75],[14.4,67.6]])column(u,v,LOW+.05,{dark:4.6,r:.42})
 for(let [u,v] of [[22.6,75.4],[23,67.6]])column(u,v,6.3,{dark:4.6,r:.42})
 column(9.6,83.2,LOW+.05);column(-2.1,-.1,LOW+6*FLOOR+2,{r:.5});column(92.2,-1,LOW+FLOOR+EDGE+.35,{r:.46})
 column(56,38.6,LOW+.05,{r:.42})
 fin(65,40.3,[1,1],25.9);fin(73.2,32.1,[1,1],21.9);fin(48,48.6,[1,1],29.6);fin(41.7,59.2,[1,1],24.6);fin(39.4,65.2,[1,1],22.2);fin(31,73.5,[1,1],18.6);box('trim',30.75,73.25,ground(31,73.5)-.3,1.15,1.35,1.35,BRICK,20);fin(22,82.3,[1,1],15.2);fin(0,81.4,[-1,1],15.2);fin(83.8,24.1,[1,1],16.4,.3,.9,1.2,LOW+FLOOR)
 // the parking decks on Dreyer Street end on two heavy columns, one square and one round
 box('shell',90.6,14.3,ground(90.6,14.3)-.3,LOW+.3-ground(90.6,14.3),.6,1.05,PALE);{let [a,b]=[S(90.6,14),S(90.6,14.6)];furniture.push([...a,...b,.35,false])}
 fin(90.9,4.2,[1,0],LOW+.05,.46,.9,0)}

// ---------------------------------------------------------------- what stands under the offices
// Parking decks behind bands of concrete: from p to q, the height of the wall at the foot, the bands
function decks(p,q,{wallTop=2.3,rows=[[3.15,4.4],[5.25,6.55]],deep=7,foot=true}={}){
 let l=hypot(q[0]-p[0],q[1]-p[1]),n=[(q[1]-p[1])/l,(p[0]-q[0])/l],inwards=(a,d)=>[a[0]-n[0]*d,a[1]-n[1]*d],P=inwards(p,deep),Q=inwards(q,deep)
 if(foot){let g=min(...[0,.25,.5,.75,1].map(t=>ground(...at(p,q,t))))-.4;wall('shell',p,q,g,wallTop,PLASTER,26,[4.2,0,0,0]);wall('shell',q,p,g,wallTop,SHADE,8,ONE,.22);lying('shell',[p,q,inwards(q,.22),inwards(p,.22)],wallTop,1,PLASTER)}
 for(let [a,b] of rows){wall('shell',p,q,a,b,WALL,26,JOINTS);wall('shell',inwards(q,.18),inwards(p,.18),a+.4,b,SHADE);lying('shell',[p,q,inwards(q,.18),inwards(p,.18)],b,1,WALL)
  lying('shell',[p,q,Q,P],a+.02,-1,UNDER,26,[0,0,1.25,0]);lying('shell',[p,q,Q,P],a+.42,1,GREY)}
 wall('shell',P,Q,-1,LOW,DEEP,13);if(foot)lying('shell',[p,q,Q,P],wallTop-.98,1,GREY) // the lowest cars stand half a storey up
 // lamps on the undersides, and the roofs of parked cars over the edge
 for(let i=0,k=max(1,round(l/6));i<k;i++){let t=(i+.5)/k;for(let y of [rows[0][0],rows[1][0],LOW]){let m=inwards(at(p,q,t),min(deep*.6,2.2+i%3*.9));box('trim',...m,y-.06,.1,abs(n[1])>.5?1.3:.16,abs(n[1])>.5?.16:1.3,WHITE,13)}}
 for(let i=0,k=round(l/2.9);i<k;i++){let h=(i*7+round(l))%5;if(h>2||deep<4)continue;let m=inwards(at(p,q,(i+.5)/k),2.7),y=[wallTop-1.1,rows[0][1]-.95,rows[1][1]-1][h],c=[0xd8dadb,0x3a3f45,0x8d9296,0x7a2a28,0xf0f0ee][(i*3+h)%5],w=abs(n[1])>.5;box('trim',...m,y+.62,.62,w?1.5:2.2,w?2.2:1.5,DEEP,13);box('trim',...m,y+1.2,.1,w?1.42:2,w?2:1.42,tone(c),13);box('trim',...m,y+.1,.56,w?1.78:4,w?4:1.78,tone(c),13)}}
const plain=(p,q,y0,y1,colour=WALL,win=[1.85,3.1,0,0],out=0)=>wall('shell',p,q,y0,y1,colour,26,win,out)
const foot=(p,q)=>min(ground(...p),ground(...q),ground(...at(p,q,.5)))-.4
function below(){
 // Protea Road, between the corner columns: two decks, broken by two stair towers
 decks([57.6,2],[89.2,2]);decks([20.4,2],[53.9,2]);decks([3.2,2],[17.3,2])
 for(let [a,b,door] of [[53.9,57.6,true],[17.3,20.4,false]]){let g=foot([a,.9],[b,.9]);plain([a,.9],[b,.9],g,LOW);plain([b,.9],[b,9],g,LOW);plain([a,9],[a,.9],g,LOW)
  wall('trim',[a+.7,.9],[b-.7,.9],6.35,7.75,GREY,6,ONE,.05);if(door){let y=ground(b-1,.9);wall('trim',[b-2.6,.9],[b-.9,.9],y-.1,y+2.3,FRAME,13,ONE,.03);wall('trim',[b-2.5,.9],[b-1,.9],y-.1,y+2.2,GREY,13,ONE,.05);wall('trim',[b-1.78,.9],[b-1.72,.9],y-.1,y+2.2,SHADE,13,ONE,.07)}}
 // the corner of Dreyer Street
 decks([90.6,3.4],[90.6,23.2],{rows:[[3.2,4.6],[5.9,7.2]]});{let g=foot([89.2,2],[90.6,3.4]);wall('shell',[89.2,2],[90.6,3.4],g,2.3,PLASTER);wall('shell',[89.2,2],[90.6,3.4],3.2,4.5,WALL);wall('shell',[89.2,2],[90.6,3.4],5.3,6.5,WALL)}
 // the end wall of the decks: courses that come forward one above the other, then a pier
 {let g=foot([90.6,23.2],[84,23.2]);for(let i=0;i<5;i++)wall('shell',[87.2,23.2],[84,23.2],i?1.2+i*1.4:g,i<4?2.6+i*1.4:LOW,WALL,8,ONE,.06+i*.09);for(let i=1;i<5;i++)lying('trim',[[87.2,23.26+i*.09],[84,23.26+i*.09],[84,23.17+i*.09],[87.2,23.17+i*.09]],1.2+i*1.4,-1,SHADE)
  plain([88.5,23.2],[87.2,23.2],g,LOW,WALL,[3,3.1,0,0],.5);wall('shell',[88.5,23.7],[88.5,23.2],g,LOW,WALL);wall('shell',[90.6,23.2],[88.5,23.2],g,2,PLASTER);wall('shell',[90.6,23.2],[88.5,23.2],3.2,4.6,WALL);wall('shell',[90.6,23.2],[88.5,23.2],5.9,7.2,WALL)}
 // the tall blank wall of panels, down to the pavement
 {let g=foot([84,26],[76.9,26]);plain([84,26],[76.9,26],g,LOW+.05,WALL,[1.75,2.95,0,0],OUT-.03);wall('shell',[84,23.2],[84,26.32],g,LOW,WALL,26,[1.5,2.95,0,0]);wall('shell',[76.9,26.32],[76.9,24.3],g,LOW,WALL,8);plain([76.9,24.3],[75.4,24.3],g,LOW,WALL,ONE);wall('trim',[82,26],[80.6,26],1.55,2.25,WHITE,13,ONE,OUT)}
 // behind the ramp: decks at half the height of the others, a white gate, and the bins
 decks([75.9,26],[73.5,26],{rows:[[2.1,3.3],[5,6.2]],foot:false,deep:1.6});decks([73.5,26],[73.5,31.8],{rows:[[2.1,3.3],[5,6.2]],foot:false,deep:6});wall('shell',[75.9,24.3],[75.9,26],2.1,3.3,WALL);wall('shell',[75.9,24.3],[75.9,26],5,6.2,WALL);decks([73.5,31.8],[66.5,31.8],{rows:[[2.1,3.4],[5,6.4]],foot:false,deep:6});decks([64.8,33.6],[64.8,40.2],{rows:[[2.1,3.4],[5,6.4]],foot:false,deep:5})
 wall('shell',[66.5,31.8],[64.8,33.6],2.1,3.4,WALL);wall('shell',[66.5,31.8],[64.8,33.6],5,6.4,WALL);wall('shell',[66.5,25.8],[59.8,25.8],-1,LOW,DEEP,13);wall('shell',[59.8,25.8],[59.8,33.6],-1,LOW,DEEP,13)
 for(let y of [2.12,5.02])lying('shell',[[66.5,25.8],[66.5,31.8],[64.8,33.6],[59.8,33.6],[59.8,25.8]],y,-1,UNDER)
 for(let [p,q] of [[[73.3,31.9],[66.7,31.9]],[[66.7,31.9],[64.9,33.7]],[[64.9,33.7],[64.9,39.6]]]){let n=max(1,round(hypot(q[0]-p[0],q[1]-p[1])/2.2));for(let i=0;i<n;i++){let a=at(p,q,i/n),b=at(p,q,(i+1)/n),g=max(ground(...a),ground(...b));wall('trim',a,b,g-.1,g+1.95,FRAME,21);wall('trim',b,a,g-.1,g+1.95,FRAME,21);beam('trim',a,at(a,b,.03),g-.1,2.15,.08,GREY,13)}solidLine(p,q)}
 // blank concrete to the pavement, with two shop windows
 {let g=foot([64.8,40.3],[58,40.3]);plain([64.8,40.3],[58,40.3],g,LOW,WALL,[1.7,2.9,0,0],.1);for(let a of [63.6,61.3]){let y=ground(a,40.4);wall('trim',[a,40.3],[a-1.75,40.3],y+.2,y+2.35,FRAME,13,ONE,.13);wall('trim',[a-.09,40.3],[a-1.66,40.3],y+.3,y+2.26,FRAME,19,[1,1,.02,.6],.16)}
  plain([58,40.4],[58,42.4],g,LOW);plain([58,42.4],[49.6,42.4],g,LOW,WALL,[2.1,2.9,0,0]);wall('trim',[55.6,42.4],[51.4,42.4],1.8,3.4,DEEP,13,ONE,.04);wall('trim',[55.7,42.4],[51.3,42.4],1.66,1.8,PALE,13,ONE,.12)}
 // Corwen Street: decks, the way in to the parking, two workshop doors and a shutter
 decks([1.5,20],[1.5,4],{rows:[[3.3,4.7],[5.9,7.3]],wallTop:2.5});{let g=foot([1.5,2],[1.5,4]);plain([1.5,4],[1.5,2],g,LOW);plain([1.5,2],[3.2,2],g,LOW)}
 {let g=foot([1.5,48],[1.5,20]),D=(a,b,y0,y1,c=DEEP,type=13,out=.04)=>wall('trim',[1.5,a],[1.5,b],y0,y1,c,type,ONE,out)
  plain([1.5,48],[1.5,45.6],g,LOW);plain([1.5,42.2],[1.5,40.2],g,LOW);plain([1.5,37],[1.5,31.7],g,LOW);plain([1.5,24.6],[1.5,20],g,LOW);for(let [a,b] of [[45.6,42.2],[40.2,37]]){plain([1.5,a],[1.5,b],5.25,LOW);wall('shell',[5.5,a],[5.5,b],g,5.3,DEEP,13);wall('shell',[1.5,a],[5.5,a],g,5.3,DIM,13);wall('shell',[5.5,b],[1.5,b],g,5.3,DIM,13);lying('shell',[[1.5,a],[1.5,b],[5.5,b],[5.5,a]],5.24,-1,DIM);lying('shell',[[1.5,a],[1.5,b],[5.5,b],[5.5,a]],ground(1.5,(a+b)/2)+.02,1,PAVER);solidLine([5.4,a],[5.4,b])}
  D(35.6,33.5,ground(1.5,34.5)-.1,5.4,GREY,6);for(let v of [46.7])D(v+.5,v-.5,5.2,6.4,GREY,6)
  // the way in: a dark hall under two bands, a barrier, and the sign over it
  for(let [y0,y1] of [[3.3,4.8],[5.9,7.35]]){plain([1.5,31.7],[1.5,24.6],y0,y1,WALL,JOINTS);lying('shell',[[1.5,31.7],[1.5,24.6],[9,24.6],[9,31.7]],y0,-1,UNDER,26,[0,0,1.25,0]);lying('shell',[[1.5,31.7],[1.5,24.6],[9,24.6],[9,31.7]],y0+.4,1,GREY)}
  wall('shell',[9,31.7],[9,24.6],g,LOW,DEEP,13);wall('shell',[1.5,31.7],[9,31.7],g,LOW,DIM);wall('shell',[9,24.6],[1.5,24.6],g,LOW,DIM);lying('shell',[[1.5,31.7],[1.5,24.6],[9,24.6],[9,31.7]],ground(1.5,28)+.02,1,PAVER);solidLine([3.2,31.7],[3.2,24.6])
  let G=ground(1.5,28);box('trim',2.6,28.1,G,1.1,.35,.4,tone(0xd9b22c),13);beam('trim',[2.6,27.8],[2.6,25],G+.92,.1,.06,WHITE,13);for(let v of [27.4,26.6,25.8])beam('trim',[2.6,v],[2.6,v-.35],G+.915,.11,.07,tone(0xb8322c),13)
  text('P',1.4,28.6,4.1,.75,.95,[-1,0],0x26282b);wall('trim',[1.5,30.2],[1.5,26.6],3,3.3,WHITE,13,ONE,.08);text('2M HEIGHT',1.38,28.4,3.15,2.3,.26,[-1,0],0xb8322c)}
 // the stair that hangs out over the pavement
 {let g=foot([1.5,51],[1.5,48]);box('shell',-.4,49.75,5.1,3.1,3.9,2.3,WALL);box('shell',0,49.75,3.4,1.75,3,2.2,WALL);box('shell',.9,49.75,g,3.4-g,1.4,2.2,WALL);wall('trim',[.2,50.4],[.2,49.2],ground(0,49.8)-.1,ground(0,49.8)+2.1,GREY,13,ONE,.03);solidLine([.2,50.9],[.2,48.7])
  plain([1.5,59.1],[1.5,50.8],g,LOW,WALL,[2.75,1.75,0,0]);wall('trim',[1.5,53.8],[1.5,52.3],5.6,6.9,GREY,6,ONE,.04)}}

// ---------------------------------------------------------------- the restaurants under the offices, their steps and their deck
function restaurants(){
 let G=PLATFORM
 // Tiger's Milk at the corner: a black front, glass between black posts, and frames of red inside
 let front=(p,q,y0,y1,{frame=BLACK,inner,high=4.3}={})=>{wall('shell',p,q,y0-.6,y1,BLACK,13);wall('trim',p,q,y0+.25,high,DEEP,13,ONE,.05);{let l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/1.35));for(let i=0;i<=n;i++)wall('trim',at(p,q,max(0,i/n-.04/l)),at(p,q,min(1,i/n+.04/l)),y0+.25,high,FRAME,13,ONE,.07)};if(inner){let l=hypot(q[0]-p[0],q[1]-p[1]),n=round(l/1.35);for(let i=0;i<n;i++)for(let y of [y0+.35,y0+1.9])wall('trim',at(p,q,(i+.12)/n),at(p,q,(i+.88)/n),y,y+.07,inner,13,ONE,.09)}}
 front([1.5,66.4],[1.5,59.1],1.15,7.1,{high:5.1,inner:tone(0xb39a52)});wall('shell',[1.5,66.4],[1.5,59.1],7.1,LOW,WALL);for(let [u,v,n] of [[1.36,62.6,[-1,0]],[5,66.56,[0,1]]]){let a=n[0]?[1.5,v+1.5]:[u+1.5,66.4],b=n[0]?[1.5,v-1.5]:[u-1.5,66.4];wall('trim',a,b,5.5,6.5,WHITE,13,ONE,.1);text("TIGER'S MILK",u-.0+n[0]*.02,v+n[1]*.02,6.1,2.6,.55,n,0xb8322c);text('KITCHEN & BAR',u+n[0]*.02,v+n[1]*.02,5.68,1.7,.2,n,0x26282b)}
 front([8.4,66.4],[1.5,66.4],1.1,7.1,{high:5.1,inner:RED});wall('shell',[8.4,66.4],[1.5,66.4],7.1,LOW,WALL);box('shell',9.1,66.7,.2,LOW-.2,1.4,1.4,WALL)
 front([33,66.4],[9.8,66.4],.9,6.2,{high:4.1,inner:RED});wall('shell',[33,66.4],[9.8,66.4],6.2,LOW,WALL)
 // black terraces in front of them, glass between posts under a flat roof
 for(let [a,b] of [[11.2,19.6],[20.6,29.6]]){let v0=66.4,v1=70.2,y=G;lying('shell',[[a,v0],[b,v0],[b,v1],[a,v1]],y+2.75,-1,BLACK,13);lying('shell',[[a,v0],[b,v0],[b,v1],[a,v1]],y+3.05,1,BLACK,13)
  for(let [p,q] of [[[b,v1],[a,v1]],[[b,v0],[b,v1]],[[a,v1],[a,v0]]]){wall('trim',p,q,y+2.75,y+3.05,BLACK,13);wall('rail',p,q,y+.05,y+1.05,BLACK,14);for(let i=0,n=round(hypot(q[0]-p[0],q[1]-p[1])/2.1);i<=n;i++){let m=at(p,q,i/n);box('trim',...m,y,2.8,.1,.1,BLACK,13)}solidLine(p,q,.06)}
  for(let i=0;i<4;i++){let u=a+(i+.5)*(b-a)/4;box('trim',u,68.4,y+.72,.05,1.1,.9,BROWN,13);box('trim',u,68.4,y,.72,.1,.1,BLACK,13);for(let s of [-1,1])box('trim',u+s*.85,68.4,y,.46,.45,1.1,tone(i%2?0x3f5a48:0x4a3a30),13)}}
 text("TIGER'S MILK",15.4,70.24,G+2.9,2.4,.26,[0,1],0xd9a23a)
 // Bootlegger on the corner of the deck: black over brown glass
 for(let [p,q] of [[[41.9,57.6],[39,57.6]],[[39,57.6],[39,64.6]],[[39,64.6],[33,64.6]],[[33,64.6],[33,66.4]]]){wall('shell',p,q,-.6,6.3,BLACK,13);if(hypot(q[0]-p[0],q[1]-p[1])>2.5)wall('trim',p,q,.75,3.9,BLACK,27,[round(hypot(q[0]-p[0],q[1]-p[1])/1.6),1,.05,1],.05)}
 text('BOOTLEGGER',36,64.72,5.2,4.2,.62,[0,1],0xf1f0ec);wall('trim',[37.8,64.6],[35.4,64.6],4.72,4.78,tone(0xd9b22c),13,ONE,.1);text('BOOTLEGGER',39.12,61.2,5.2,4.2,.62,[1,0],0xf1f0ec)
 // beside the doors: brown windows under dark awnings that lean on the wall
 {let g=foot([41.9,50],[41.9,57.6]);plain([41.9,50],[41.9,57.6],g,LOW,WALL,[2.5,2.9,0,0]);for(let [a,b] of [[50.5,53.6],[53.9,57]]){wall('trim',[41.9,a],[41.9,b],.9,2.9,BLACK,19,[3,1,.05,.8],.05);let P=(u,v,y)=>{let [x,z]=S(u,v);return [x,Y+y,z]},N=turnTo(1,0);for(let s of [1,-1])face('trim',[P(41.95,a,4.5),P(41.95,b,4.5),P(43,b,3),P(43,a,3)],[N[0]*s,.7*s,N[1]*s],DEEP,13,ONE)}}}
// The floor under the offices lies level, and brick steps lead up to it from the square
const PLATFORM=.85,EDGE_=[[11,84.8],[14.2,82.6],[21,80.7],[31.4,70.6],[33.2,67.9],[33.2,66.4]]
function steps(){
 let P=PLATFORM,shift=(p,d)=>[p[0]+d*.72,p[1]+d*.69]
 lying('shell',[[2,66.4],...EDGE_.slice().reverse(),[2,84.6]],P,1,PAVER,13)
 for(let i=0;i<4;i++){let d=(3-i)*.36,y=P-(3-i)*.17,a=shift([21,80.7],d),b=shift([31.4,70.6],d),A=shift([21,80.7],d-.37),B=shift([31.4,70.6],d-.37);wall('trim',b,a,y-(i?.18:.8),y,BRICK,20);lying('trim',[a,b,at(b,B,.3),at(a,A,.3)],y,1,BRICK,13);lying('trim',[at(a,A,.3),at(b,B,.3),B,A],y,1,PAVER,13)
  for(let [q,e] of [[a,A],[b,B]]){let o=q===a;wall('trim',o?q:e,o?e:q,y-.8,y,BRICK,20);wall('trim',o?e:q,o?q:e,y-.8,y,BRICK,20)}}
 for(let t of [.33,.66]){let m=at([21,80.7],[31.4,70.6],t),o=shift(m,1.25),y=[P,ground(...o)];for(let [q,h] of [[m,y[0]],[o,y[1]]])box('trim',...q,h-.1,1.05,.06,.06,FRAME,13);let [x,z]=S(...m),[X,Z]=S(...o);face('trim',[[x,Y+y[0]+.92,z],[X,Y+y[1]+.92,Z],[X,Y+y[1]+.98,Z],[x,Y+y[0]+.98,z]],[-(Z-z),0,X-x],FRAME,13,ONE);face('trim',[[x,Y+y[0]+.92,z],[X,Y+y[1]+.92,Z],[X,Y+y[1]+.98,Z],[x,Y+y[0]+.98,z]],[Z-z,0,x-X],FRAME,13,ONE)}
 solidLine([21,80.7],[31.4,70.6],.05);solidLine([31.4,70.6],[33.2,67.9],.05)
 // a low wall of brick to sit on, on the side of the square
 for(let [p,q] of pairs(EDGE_.slice(0,3),false)){beam('trim',p,q,min(ground(...p),ground(...q))-.4,P+.5-min(ground(...p),ground(...q))+.35,.38,BRICK,20);beam('trim',p,q,P+.45,.07,.46,PAVER,13);solidLine(p,q,.2)}
 wall('trim',[33.2,66.4],[33.2,67.9],-.6,P,BRICK,20);wall('trim',[33.2,67.9],[31.4,70.6],-.6,P,BRICK,20)
 // palms and shrubs in black tubs along the front
 for(let [u,v,r] of [[3.4,68.2,.4],[6.2,68,.45],[9.6,69.6,.5],[19.9,71.4,.5],[30.6,69,.5],[10.6,71.6,.45],[27.4,71.8,.42]]){let [x,z]=S(u,v),g=max(P,ground(u,v));level(Y+g);turned('trim',x,z,[[r*.7,-.1],[r,.7],[r*.8,.68]],10,BLACK,13);for(let i=0;i<9;i++){let a=i*2.4,b=.5+(i%3)*.28,l=.75+(i%4)*.16,p=[x+cos(a)*.08,Y+g+.65,z+sin(a)*.08],m=[x+cos(a)*l*cos(b)*.7,Y+g+.75+l*sin(b)*1.5,z+sin(a)*l*cos(b)*.7],e=[x+cos(a)*l*1.25,Y+g+.7+l*sin(b)*1.35,z+sin(a)*l*1.25],w=[-sin(a)*.13,0,cos(a)*.13],up=[-cos(a),1,-sin(a)];for(let s of [1,-1])face('trim',[p,[m[0]+w[0],m[1],m[2]+w[2]],e,[m[0]-w[0],m[1],m[2]-w[2]]],up.map(t=>t*s),tone([0x4f7038,0x5d7f43,0x446231][i%3]),13,ONE)}furniture.push([x,z,x,z,r,false])}}
// The deck of the coffee bar: boards and brick, a white railing, and slim white posts under slats
const DECK=[[33.4,69],[38.6,66.4],[42.9,60.6],[42.7,57.8],[41.9,57.6]],GATE=2
function deck(){
 let P=.95;lying('shell',[...DECK,[39,57.6],[39,64.6],[33.2,64.6]],P,1,tone(0x8a6a4c),21)
 pairs(DECK,false).forEach(([p,q],i)=>{let g=min(ground(...p),ground(...q))-.4;wall('trim',q,p,g,P,i?tone(0x9a6d45):BRICK,i?21:20);let n=i===GATE?[[0,.25],[.75,1]]:[[0,1]];for(let [a,b] of n)rails([at(p,q,a),at(p,q,b)],P,1,WHITE);solidLine(p,q)})
 let posts=[[33.8,68.4],[36.3,67.2],[38.5,65.9],[40.6,63.4],[42.6,60.5],[42.4,58.1]];for(let q of posts)box('trim',...q,P,2.85,.1,.1,WHITE,13)
 pairs(posts,false).forEach(([p,q])=>beam('trim',p,q,P+2.75,.16,.12,WHITE,13));beam('trim',[39.1,64.5],[33.4,64.7],P+2.75,.16,.12,WHITE,13);beam('trim',[39.1,57.7],[39.1,64.5],P+2.75,.16,.12,WHITE,13)
 for(let i=0;i<14;i++){let t=i/13,a=t<.45?at([33.8,68.4],[38.5,65.9],t/.45):at([38.5,65.9],[42.5,59.6],(t-.45)/.55),b=t<.45?at([33.4,64.8],[39,64.6],t/.45):at([39,64.6],[39.1,57.8],(t-.45)/.55);beam('trim',a,b,P+2.92,.05,.16,WHITE,13)}
 for(let [u,v] of [[36.2,66],[40.6,62.6],[41.2,60]]){box('trim',u,v,P+.7,.05,.8,.8,BROWN,13);box('trim',u,v,P,.7,.08,.08,BLACK,13)}}

// ---------------------------------------------------------------- the doors on Dreyer Street
const DOORS=[48.3,47.1]
function entrance(){
 let [x,z]=S(...DOORS),P=.42,g=ground(53,51.6),A0=-1.5,A1=1.96,arc=(kind,shape,n,c,type,from=0,to=2*PI)=>{ // part of a turned shape: [radius, height]
  for(let k=1;k<shape.length;k++){let [r0,y0]=shape[k-1],[r1,y1]=shape[k];for(let i=0;i<n;i++){let u=from+(to-from)*i/n,v=from+(to-from)*(i+1)/n,m=(u+v)/2,Q=(r,t,y)=>[x+r*cos(t),Y+y,z+r*sin(t)],p=[Q(r0,u,y0),Q(r0,v,y0),Q(r1,v,y1),Q(r1,u,y1)];if(r1<.02)p.pop();if(r0<.02)p.shift();face(kind,p,[cos(m)*max(.02,abs(y1-y0)),r0-r1,sin(m)*max(.02,abs(y1-y0))],Array.isArray(c)?c[k-1]:c,Array.isArray(type)?type[k-1]:type,ONE)}}}
 // four round steps of brick with yellow edges
 for(let i=0;i<4;i++){let r=7-i*.35,y=P-(3-i)*.15;arc('trim',[[r,i?y-.16:g-.5],[r,y-.03],[r+.01,y],[r-.36,y]],22,[BRICK,tone(0xc9a53a),i<3?BRICK:PAVER],[20,13,13],A0,A1)}
 arc('shell',[[5.65,P],[.01,P]],22,PAVER,13,A0,A1);arc('trim',[[3.9,P+.01],[3.5,P+.011]],22,BRICK,13,A0,A1);{let q=t=>[x+5.8*cos(t),z+5.8*sin(t)];for(let i=0;i<10;i++)furniture.push([...q(A0+i*(A1-A0)/10),...q(A0+(i+1)*(A1-A0)/10),.05,false])}
 // the roof: a flat disc that thins out to its edge, a smaller one under it, and one column
 arc('shell',[[3.7,4.35],[5.6,4.35],[6.3,4.62],[6.3,5],[5.9,5.06],[.01,5.1]],36,[SHADE,SHADE,WHITE,WHITE,ROOF],8);arc('shell',[[.01,4.1],[3.6,4.1],[3.7,4.35]],28,[tone(0xd9d9d2),WHITE],8);level(Y);turned('trim',x,z,[[.46,P-.1],[.46,4.12]],16,tone(0xe6dfc6),8);furniture.push([x,z,x,z,.48,false])
 // glass between them, with two white drums that turn
 let p=[49.6,42.4],q=[41.9,50];wall('shell',p,q,P-.8,4.4,FRAME,19,[9,1,.05,.5]);wall('trim',p,q,3,3.14,FRAME,13,ONE,.06);wall('trim',p,q,P,P+.12,FRAME,13,ONE,.06);for(let i=0;i<9;i++)if(i%3)wall('trim',at(p,q,(i+.06)/9),at(p,q,(i+.94)/9),3.2,4.3,BROWN,13,ONE,.05);wall('shell',p,q,4.4,LOW,WALL,26,[2.7,0,0,0]);solidLine(p,q)
 for(let t of [.28,.72]){let m=at(p,q,t),[X,Z]=S(m[0]+.25,m[1]+.25);level(Y);turned('trim',X,Z,[[1.15,P],[1.15,P+2.5],[1.15,P+2.95],[.01,P+3]],16,[tone(0x5a6468),WHITE,WHITE],13);for(let i=0;i<3;i++){let a=-.7+i*.7,[u,v]=[X+1.16*cos(a),Z+1.16*sin(a)];block(store('trim',u,v),u,v,Y+P,2.5,.12,.06,cos(a),sin(a),C3(WHITE),13,.3)}furniture.push([X,Z,X,Z,1.15,false])}
 // a round pale tub with shrubs beside the steps
 {let [X,Z]=[7267.2,6946.6],h=gnd(X,Z)-Y;level(Y);turned('trim',X,Z,[[1.15,h-.3],[1.3,h+.95],[1.12,h+.95],[1.1,h+.8],[.01,h+.8]],18,[WALL,WALL,WALL,tone(0x4a3a2c)]);for(let i=0;i<7;i++){let a=i*2.4,r=i?.72:0,u=X+r*cos(a),v=Z+r*sin(a);turned('trim',u,v,[[.3,h+.75],[.46,h+1.05],[.3,h+1.35+i%3*.12],[.02,h+1.5+i%3*.12]],7,tone([0x55753d,0x6b8a4a,0x47653a][i%3]),18)}furniture.push([X,Z,X,Z,1.3,false])}
 // The black pylon at the kerb, half round towards the north, its top a slope, and the beam with the names of the tenants
 {let [X,Z]=[7277.8,6939.9],G=gnd(X,Z),r=.62,p=[];for(let i=0;i<=12;i++){let t=PI*i/12;p.push([-.7+1.7*sin(t)**.8,r*cos(t)])}p.push([-.7,-r]);let put=([a,b],y)=>[X+b,y,Z-a],high=a=>G+8.45+.5*a // a runs north
  let around_=(k,y0,y1,c,type)=>p.forEach(([a,b],i)=>{let [c0,d0]=p[(i+1)%p.length],s=1+k;face('trim',[put([a*s,b*s],y0??G-.2),put([c0*s,d0*s],y0??G-.2),put([c0*s,d0*s],y1??high(c0)),put([a*s,b*s],y1??high(a))],[(b+d0)/2,0,abs(a+.7)+abs(c0+.7)<.01?1:-(a+c0+1.2)*.3],c,type,ONE)})
  around_(0,null,null,BLACK,13);face('trim',p.map(q=>put(q,high(q[0]))),[0,1,.4],BLACK,13);for(let i=0;i<4;i++){around_(.04,G+7.2+i*.2,G+7.26+i*.2,tone(0xb9bec0),13);around_(.05,G+.15+i*.16,G+.22+i*.16,tone(0x55595c),13)}around_(.09,G-.2,G+.12,DEEP,13)
  furniture.push([X,Z-.7,X,Z+.6,.5,false]);lettering('SUNCLARE',X,G+4.8,Z+.76,.62,4.3,0,1,0xc9ccd0,true)
  let [a,b]=[7267.2,6951.6],[c,d]=[7277.4,6940.6],l=hypot(c-a,d-b),dx=(c-a)/l,dz=(d-b)/l,mx=(a+c)/2,mz=(b+d)/2,n=[-dz,dx];block(store('trim',mx,mz),mx,mz,G+4.75,1.7,l,.5,...n,C3(BLACK),13,.3)
  for(let s of [1,-1])for(let [words,t,w,h] of [['SACAP',-.36,2,.62],['JUTA',-.1,2.3,.85],['SPACES.',.25,4.6,.95]]){let k=t*l*s;lettering(words,mx+k*dx+s*n[0]*.27,G+5.62,mz+k*dz+s*n[1]*.27,w,h,s*n[0],s*n[1],0xf1f0ec)}}}

// ---------------------------------------------------------------- under and over: the hollow slab, and what stands on the roofs
const HUNG=[[22,60],[39.4,60],[39.4,65.2],[33.4,65.2],[33.4,67.8],[31,67.8],[31,73.5],[24.9,73.5],[24.9,75.8],[22,75.8]] // hangs lower than the rest
function slab(){
 // square hollows in the underside, painted
 for(let [a,b,c,d,y] of [[-2.2,21.8,66.8,75.6,LOW],[.4,21.8,75.8,81.2,LOW],[22.3,31,66.8,73.4,6.2]])lying('shell',[[a,c],[b,c],[b,d],[a,d]],y-.012,-1,UNDER,26,[0,0,1.1,0])
 lying('shell',HUNG,6.2,-1,UNDER);let p=cut(HUNG.map(q=>[...q,1])),o=grow(p,OUT-.02)
 pairs(p).forEach(([a,b],k)=>{if(a[1]<60.1&&b[1]<60.1)return;let west=a[0]<22.1&&b[0]<22.1,[A,B]=west?[a,b]:[o[k],o[(k+1)%o.length]];wall('shell',A,B,6.2,LOW+.02,PALE,26,JOINTS);wall('shell',b,a,6.2,6.62,SHADE,8,ONE,.12);lying('shell',[A,B,b,a],6.2,-1,SHADE);if(!west)wall('trim',A,B,LOW+.04,LOW+.3,DEEP,13,ONE,.045)})}
function roofs(){
 let top=n=>LOW+n*FLOOR+.12
 for(let [u,v,w,d,n,h] of [[31,33,9,12,6,3.2],[8,30,8,14,6,2.8],[28,6,12,7,6,2.6],[49.5,6,7,6,5,2.6],[34,53.6,8,6,4,2.4],[8,61.6,9,5,3,2.2]])box('shell',u,v,top(n),h,w,d,PALE,8),box('trim',u,v,top(n)+h,.12,w+.5,d+.5,SHADE,8)
 for(let [u,v] of [[35.5,20.5],[37.5,20.5],[35.5,17.5]]){let [x,z]=S(u,v);level(Y);turned('trim',x,z,[[1,top(6)],[1,top(6)+2],[.02,top(6)+2.3]],14,tone(0x3c5a48),13)}
 // the terrace with white umbrellas, and shrubs and orange flowers along its edge
 for(let [u,v] of [[68.4,6],[68.4,11],[68.4,16],[68.4,21]]){let [x,z]=S(u,v);level(Y+top(3));turned('trim',x,z,[[.05,0],[.05,2.5]],6,GREY,13);turned('trim',x,z,[[1.9,2.1],[.02,2.9]],8,WHITE,13);box('trim',u,v,top(3)+.72,.05,1,1,BROWN,13)}
 let green=[0x55753d,0x47653a,0x6b8a4a,0xd0662e].map(tone),plant=(p,q,y,gap=.85)=>{let n=round(hypot(q[0]-p[0],q[1]-p[1])/gap);for(let i=0;i<n;i++){let m=at(p,q,(i+.5)/n),h=.4+((i*7)%5)*.09,flower=(i*5+n)%7===0;box('trim',...m,y-.1,h,.75,.75,green[flower?3:i%3],18)}}
 plant([73,27],[73,31.2],top(3)+1.3);plant([68.4,32],[72,32],top(3)+1.35);plant([74,25.8],[83.2,25.8],top(1)+1.3);plant([85,23.4],[89.4,23.4],top(1)+1.35);plant([92.4,8],[92.4,16.6],top(1)+1.4)
 // thin rails above the edges that one can walk to
 let y=n=>top(n)+EDGE-.14;rails([[64.8,35],[64.8,39]],y(4),.5,FRAME);rails([[58.8,40.1],[63.6,40.1]],y(4),.5,FRAME);rails([[73,25],[73,30.8]],y(3),.5,FRAME);rails([[67.2,31.9],[72,31.9]],y(3),.5,FRAME);rails([[83.8,0],[83.8,18]],y(2),.5,FRAME);rails([[73.4,18.8],[82.6,18.8]],y(2),.5,FRAME);rails([[8,-1.5],[42,-1.5]],y(6),.5,FRAME);rails([[42.4,-1.5],[56.8,-1.5]],y(5),.5,FRAME)}

// The ground that it covers, which nothing drives over: parking, halls and restaurants, without what hangs over the pavements
const PLAN=[[1.5,2],[89.2,2],[90.6,3.4],[90.6,23.2],[84,23.2],[84,26.3],[73.5,26.3],[73.5,31.8],[66.5,31.8],[64.8,33.6],[64.8,40.3],[58,40.3],[58,42.4],[49.6,42.4],[41.9,50],[41.9,57.6],[39,57.6],[39,64.6],[33,64.6],[33,66.4],[1.5,66.4]].map(q=>S(...q))
CITY.sunclare={plan:PLAN,S,UV,draw(){Y=H.Y=base();paint();offices();slab();columns();below();steps();restaurants();deck();entrance();roofs()}}
}
