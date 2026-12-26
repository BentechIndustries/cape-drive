'use strict' // keeps the names of the functions below out of the game's own
// Four neighbours on the sea side of Strathmore Road, modelled one by one: the house with the black roof and white ridges,
// two grey roofs with their terraces and pools, and the white house with the flat roofs. Every size was read by eye from Street
// View and aerial pictures; none of them is in the game. The street falls away towards the sea here, so all four show the road a
// garage and one or two storeys, and the sea one more. Heights are above the sea: the road climbs from 28.5 m to 34.6 m along them.
// CITY.strathmoreHouses(K) is called by city/strathmore.js, with the kit of the street. It gives back
//  rows: for the table of buildings, grounds: [outline, surface] for CITY.lay, parts: [place, reach, what to draw] close by,
//  plots: where the walls of the street may end, open: where nothing may grow, such as a drive.
{
const WHITE=0xf3f0e9,PALE=0xf7f5ef,CREAM=0xe9dfcb,GLASSY=0x2b2f33
const LUSH=[0xd4ea86,0xb8d674,0xe4f0a0,0xa6c668],DARK=[0x9cc070,0x88ac60,0x7fa05c],GREYLEAF=[0xc4d2c0,0xaec4b4,0xd6dcc8]
CITY.strathmoreHouses=K=>{
const V=CITY.villas(K),{at,toWorld}=K,{wall,walls,closed,outline,mould,parapet,railing,roof,onRoof,roofWindow,deck,bow,terraces,box,bar,round,row,pipe,face,P,facing,spread}=V
const rows=[],cuts=[],parts=[],plots=[],open=[]
const floors=[],lay=(d0,d1,o0,o1,surface)=>floors.push([outline([d0,d1,o0,o1]).map(q=>at(...q)),surface]) // the ground in front of the houses
const put=(d,o,r,fn)=>parts.push([[d,o],r,fn]),solidRing=p=>p.map((a,i)=>[a,p[(i+1)%p.length]])
// windows in a row that share their height
const panes=(list,y,more={})=>list.map(s=>({s,y,is:'pane',...more}))
// a wall that stands free, seen from both sides, with the same holes in both. Its outside is where the line says
function screen(line,y0,y1,holes={},{t=.24,col=WHITE,cap=PALE,lip=.05,lines=[],type=8,foot=0}={}){
 walls(line,y0,y1,holes,{col,lines,type,foot})
 let n=line.length,inner=line.map((q,i)=>{let a=line[Math.max(0,i-1)],b=line[Math.min(n-1,i+1)],e=(p,r)=>{let l=K.span(p,r)||1;return [(r[1]-p[1])/l,-(r[0]-p[0])/l]},u=i?e(a,q):e(q,b),v=i<n-1?e(q,b):u,k=1+u[0]*v[0]+u[1]*v[1];return [q[0]+(u[0]+v[0])/k*t,q[1]+(u[1]+v[1])/k*t]}).reverse(),back={}
 for(let i in holes)back[n-2-i]=holes[i].map(h=>({...h,deep:.04,sill:false}))
 walls(inner,y0,y1,back,{col,type,foot})
 mould(line,y1,[[0,-.01],[lip,0],[lip,.07],[-t-lip,.07],[-t-lip,0],[-t,-.01]],cap)
 for(let [a,b] of [[line[0],inner.at(-1)],[line.at(-1),inner[0]]]){let n=a===line[0]?[a[0]-line[1][0],a[1]-line[1][1]]:[a[0]-line.at(-2)[0],a[1]-line.at(-2)[1]];face('trim',[P(...a,y0),P(...b,y0),P(...b,y1+.07),P(...a,y1+.07)],facing(...n),col,type)}}
const pier=(d,o,y0,y1,w=.44,col=WHITE,cap=PALE)=>{box(d,o,y0,y1-y0,w,w,col,{bottom:false});box(d,o,y1,.09,w+.14,w+.14,cap,{type:13})}
// steps between two places at different heights, wide to the left of the way up
function flight([d0,o0],[d1,o1],y0,y1,wide,col=0xc9c0ae){let n=Math.max(1,Math.round((y1-y0)/.17)),l=K.span([d0,o0],[d1,o1])/n,u=[(d1-d0)/l/n,(o1-o0)/l/n],lies=Math.abs(u[0])>.5;for(let i=0;i<n;i++)box(d0+u[0]*(i+.5)*l,o0+u[1]*(i+.5)*l,y0-.2,(y1-y0)*(i+1)/n+.2,lies?l+.01:wide,lies?wide:l+.01,col,{bottom:false})}
const bush=(d,o,w,h,cols,y=0)=>{let [x,z]=at(d,o),k=hash(x,z);shape(shrub,new T.Color(cols[Math.floor(k*cols.length)]).multiplyScalar(1.45),x,y+h*.42,z,w*(.9+.25*k),h,w*(.9+.2*hash(z,x)),0,k*6)}
const spiky=(d,o,s,y=0)=>{let [x,z]=at(d,o);for(let i=0;i<3;i++)shape(shrub,new T.Color(0x9fb878).multiplyScalar(1.15),x,y+s*(.3+.22*i),z,s*(.7-.16*i),s*.8,s*(.7-.16*i),0,i*2.1)}
// a young evergreen with leaves almost down to the ground. Its trunk stands at foot when it leans, thin: 1 shows its branches between few leaves
function evergreen(d,o,h,w,{bare=.35,foot=d,thin=0}={}){
 let [x,z]=at(d,o),[a0,b0]=at(foot,o),k=hash(x,z),s=Math.min(1.05,w*.5),top=h-bare-s,n=Math.max(thin?4:2,Math.round(top/s/.42)),knee=[(x+a0)/2,bare+(thin?.15:h*.3),(z+b0)/2]
 beam(0x84796a,a0,-.1,b0,...knee,thin?.08:.13);furniture.push([a0,b0,a0,b0,.12,false])
 for(let i=0;i<n;i++){
  let t=i/(n-1),r=(w-s)/2*(t<.3?.78+t*.7:t<.5?1:1-(t-.5)*1.8)*(.8+.4*hash(i,k*99)),m=r<.12?1:thin?4:Math.max(3,Math.ceil(r*7/s))
  for(let j=0;j<m;j++){
   let a=j*2*Math.PI/m+i*1.3+k*6,q=m>1?r*(.8+.4*hash(j,i+k)):0,e=s*(.62+.3*hash(j+1,i+k)+thin*.15),p=[x+Math.cos(a)*q,bare+s/2+top*t+(hash(j+3,i)-.5)*s*.4,z+Math.sin(a)*q]
   if(thin)beam(0x84796a,...knee,...p,.025)
   shape(thin?gumLeaf:shrub,new T.Color([0xa9b070,0x98a262,0xbabd80,0x8b9858][(i*3+j)%4]).multiplyScalar(thin?.95:1.35),...p,e,e*(thin?.7:.95),e,0,a*2)}}}
// a hedge clipped square on a floor at y0, with leaves that break up its edges
function clipped([a,b,c,e],y0,h,cols=[...LUSH,...DARK]){
 box((a+b)/2,(c+e)/2,y0-.2,h+.1,b-a,e-c,0x55702f,{type:18,bottom:false})
 let n=Math.max(1,Math.round((b-a)/.8)),m=Math.max(1,Math.round((e-c)/.8));for(let i=0;i<n;i++)for(let j=0;j<m;j++)bush(a+(b-a)*(i+.5)/n,c+(e-c)*(j+.5)/m,1,.42,cols,h-.22)
 for(let i=0;i<n;i++)for(let o of [c,e])for(let y of [.3,.68])bush(a+(b-a)*(i+.5+.3*(y>.5))/n,o,.7,.7,cols,h*y-.3)}

// ================================================================ two hipped wings, a gatehouse under a canopy, and a pool terrace
{
const F=30,M=30.3,S=33.06,U=33.3,E=36.3,T9=26.7,W=0xebe2d1,SAND=0xe6dcc8,TILE=0x7f8489
// round the house: its two wings stand forward on both sides, and each has a bay window towards the sea
const bays=[[222,24.9],[222.5,24.9],[223.2,25.4],[225.4,25.4],[226.1,24.9],[226.65,24.9],[226.65,23],[233.4,23],[233.4,24.9],[233.95,24.9],[234.65,25.4],[236.85,25.4],[237.55,24.9],[238.2,24.9]]
const front=[[238.2,10.85],[233.4,10.85],[233.4,12],[226.65,12],[226.65,10.85]],up=[...front,[222,10.85],...bays],main=[...front,[220.7,10.85],[220.7,18.2],[222,18.2],...bays]
const cross={nx:2,ny:3,bar:.03,share:.3},tall={nx:1,ny:1,share:.5,sill:false,deep:.1}
const bay=(i,l,h)=>({[i]:[{s:[.1,.78],y:[l,h],...tall}],[i+1]:[{s:[0,0],y:[l,h]}],[i+2]:[{s:[.08,.76],y:[l,h],...tall}]})
const bayOf=(i,d,l,h)=>({...bay(i,l,h),[i+1]:[{s:[d+.08,d+2.12],y:[l,h],...tall,nx:2}]})
const eaves=[[238.2,10.85],[233.4,10.85],[233.4,12],[226.65,12],[226.65,10.85],[222,10.85],[222,25.15],[226.65,25.15],[226.65,23],[233.4,23],[233.4,25.15],[238.2,25.15]]
const court=terraces([{r:[226.5,240,7.35,12],y:M,look:'tile'},{r:[220.85,222,18.2,25.4],y:T9-.15,look:'concrete'},{r:[222,226.1,25.4,31.2],y:T9-.15,look:'lawn'},{r:[226.1,240,25.4,31.2],y:T9,look:'tile',pools:[[[237.6,27],[229,27],[229,29.9],[229.8,30.7],[237.6,30.7]]]}])
cuts.push(...court.cuts)
function draw(){
 const plain={col:W,lines:[35.6,35.72,35.84]}
 walls(closed(up),S+.3,E,{0:panes([[234.49,235.28],[235.74,236.54],[236.95,237.73]],[34.26,35.43],cross),2:[...panes([[227.14,227.63],[228.05,228.54],[232,232.45],[232.75,233.2]],[34.56,35.45],{...cross,ny:2}),...panes([[230.01,230.77]],[34.25,35.45],cross)],
  4:panes([[222.89,223.55],[224.1,224.77],[225.29,225.98]],[34.25,35.39],cross),5:panes([[15.9,16.6]],[34.95,35.4],{nx:4,ny:1}),...bayOf(7,223.2,33.95,35.55),12:panes([[227.1,229.5],[230.3,233]],[U+.05,35.5],{nx:3,ny:1,sill:false,share:.4}),...bayOf(15,234.65,33.95,35.55),19:panes([[14.2,14.9],[19.4,20]],[34.5,35.45],{ny:3})},plain)
 // the storey at street level. Its two sides go down into the slope
 walls(front,F-.4,S+.3,{0:panes([[234.49,235.28],[235.74,236.54],[236.95,237.73]],[31.2,32.35],cross),2:[...panes([[227.2,227.9],[232.2,232.9]],[31.2,32.4],cross),{s:[229.2,230.7],y:[M,32.55],is:'pane',nx:2,ny:4,frame:0x5b4030,share:.7,sill:false}]},{col:W,foot:1})
 wall([226.65,10.85],[220.7,10.85],F-.5,S+.3,{col:W,foot:.2,holes:[{s:[221.3,226.05],y:[F,32.05],is:'garage',col:0x9a8069,deep:.22}],lines:[32.35,32.47,32.59]})
 wall([220.7,10.85],[220.7,18.2],25.4,S+.3,{col:W,foot:0});wall([220.7,18.2],[222,18.2],25.4,S+.3,{col:W,foot:0,holes:panes([[221.05,221.75]],[28.4,29.7],{nx:1,ny:2})})
 wall([222,18.2],[222,25.4],24,M,{col:W,foot:0,holes:[...panes([[23.2,23.9]],[27.7,28.6],{nx:1,ny:1}),{s:[20.1,20.9],y:[T9-.15,28.6],is:'boards',col:0x5a4436}]});wall([222,18.2],[222,24.9],M,S+.3,{col:W,foot:2})
 wall([238.2,25.4],[238.2,10.85],25.6,M,{col:W,foot:0});wall([238.2,24.9],[238.2,10.85],M,S+.3,{col:W,holes:panes([[13.6,14.3],[17.6,18.6]],[31.2,32.3],{ny:2})})
 walls(bays,M-.02,S+.3,{...bayOf(1,223.2,M+.45,32.7),6:panes([[227,229.8],[230.4,233.1]],[M+.04,32.75],{nx:3,ny:1,sill:false,share:.45}),...bayOf(9,234.65,M+.45,32.7)},{col:W})
 // the lowest storey, under the long balcony
 wall([222,25.4],[238.2,25.4],T9-.4,M-.2,{col:W,foot:.3,holes:[...panes([[222.5,224.9]],[28.1,29.5],{nx:3,ny:1}),...panes([[228.3,232.1]],[28.8,29.5],{nx:6,ny:1}),...panes([[234.6,237.6]],[27.9,29.5],{nx:4,ny:1}),...panes([[226.7,227.55],[232.7,233.5]],[T9,28.8],{nx:1,ny:3,sill:false})]})
 // cornices: over the street storey, under the eaves, and below the bay windows
 let course=[[0,-.06],[.05,-.06],[.05,.07],[.12,.13],[.12,.24],[.21,.31],[.21,.4],[0,.44]];mould([...front,[220.7,10.85],[220.7,18.2],[222,18.2]],S-.04,course,W);mould(bays,U-.12,[[0,-.12],[.07,-.08],[.07,.12],[0,.16]],SAND)
 mould(eaves,E,[[0,-.4],[.06,-.4],[.06,-.24],[.17,-.14],[.17,-.02],[.36,0],[.36,.13],[.43,.13]],PALE,{ring:true});for(let a of [222,233.4])spread([[a,24.8],[a+4.7,24.8],[a+4.7,25.5],[a,25.5]],q=>face('trim',q.map(c=>P(...c,E-.38)),[0,-1,0],PALE,13))
 for(let [y,l] of [[M+.4,1],[33.9,1]])for(let d of [222.55,234]){mould([[d,24.9],[d+.7,25.4],[d+2.85,25.4],[d+3.5,24.9]],y,[[0,-.18],[.1,-.1],[.1,.02],[0,.05]],SAND);if(l)mould([[d,24.9],[d+.7,25.4],[d+2.85,25.4],[d+3.5,24.9]],y+(y<33?1.9:1.7),[[0,-.02],[.08,.02],[.08,.14],[0,.18]],SAND)}
 let R=roof([{r:[222,238.2,12,23]},{r:[222,226.65,10.85,25.15]},{r:[233.4,238.2,10.85,25.15]}],{y:E+.13,pitch:.46,over:.43,col:TILE});roofWindow(R,[229,230.3,14.3,15.6],2)
 roof([{r:[220.7,222,10.85,18.2],open:['d+']}],{y:S+.42,pitch:.62,over:.24,col:TILE})
 for(let [d,o] of [[222.35,10.8],[226.35,10.8],[233.7,10.8],[237.9,10.8],[221.95,24.6],[238.25,24.6]])pipe(d,o,o>20?T9:S+.4,E-.3)
 // two balconies towards the sea: the long curved one, and a short one between the wings
 let rail={solid:.17,h:1.02,col:SAND};deck([[221.85,24.7],...bow([221.85,26],[238.35,26],.5,10),[238.35,24.7]],[[238.2,24.9],[237.55,24.9],[236.85,25.4],[234.65,25.4],[233.95,24.9],[233.4,24.9],[233.4,23],[226.65,23],[226.65,24.9],[226.1,24.9],[225.4,25.4],[223.2,25.4],[222.5,24.9],[222,24.9]],M,{t:.3,col:SAND,rail})
 deck(bow([226.65,24.5],[233.4,24.5],.35,6),[[233.4,23],[226.65,23]],U,{t:.26,col:SAND,rail})
 for(let [d,o] of [[228,24.7],[232,24.7]])round(d,o,M,U-.26,.15,W)
 V.table(230,24.6,M,2.2,1,0);for(let [d,t] of [[229.2,.3],[230,0],[230.8,-.2]]){V.chair(d,23.9,M,Math.PI/2+t,0x8b7a62);V.chair(d,25.35,M,-Math.PI/2+t,0x8b7a62)}
 // air conditioners and a low door on the side of the neighbour
 for(let [o,y] of [[19.3,29.6],[21.3,29.3]]){box(221.8,o,y,.75,.36,.95,PALE,{type:13});box(221.75,o,y+.78,.08,.5,1.05,0xd8d4ca,{type:13})}
 // ---- in front: a small roof on two columns over the door, and the gatehouse on the pavement under its canopy
 roof([{r:[228.3,231.6,9,12],open:['o+']}],{y:32.85,pitch:.5,over:.25,col:TILE});mould([[231.6,12],[231.6,9],[228.3,9],[228.3,12]],32.6,[[0,-.12],[.1,-.05],[.1,.1],[.24,.14],[.24,.25]],PALE);box(229.95,10.5,32.5,.12,3.3,3,PALE,{type:13});for(let d of [228.55,231.35])round(d,9.2,M,32.5,.14,PALE)
 screen([[232.2,7.25],[228.75,7.25]],F-.4,33.16,{0:[{s:[229.45,231.35],y:[M,32.86],is:'pane',nx:2,ny:4,bar:.05,frame:0x24272a,share:1,deep:.12,sill:false}]},{col:W})
 for(let d of [230.28,230.52])bar([d,7.3,M+.5],[d,7.3,M+2.1],.035,0xb9bcbd)
 let lid=[[232.65,9.2],[232.65,6.25],[227.95,6.25],[227.95,9.2]];mould(lid,33.16,[[-.6,0],[-.1,0],[-.1,.1],[0,.14],[0,.3]],PALE,{ring:true,kind:'shell'});spread(lid,q=>{face('shell',q.map(c=>P(...c,33.46)),[0,1,0],0xe5dccb,8);face('trim',q.map(c=>P(...c,33.16)),[0,-1,0],PALE,13)})
 screen([[228.75,7.4],[226.4,7.4],[226.4,9.35]],F-.4,32.65,{1:[{s:[8.2,8.6],y:[31.2,31.85],is:'blank',col:0x2a2d30}]},{col:W,lines:[32.3]});box(227.6,8.5,32.42,.1,2,1.6,0x4a4d50,{type:10,kind:'shell'})
 pier(228.72,7.22,F-.4,32.78);pier(226.45,7.42,F-.4,32.78);pier(226.45,10.4,F-.4,32.5,.36);box(226.42,9.75,F,2.25,.07,.95,0x2d3033,{type:17});box(226.42,9.75,F,2.2,.05,.9,0x3a3f42,{type:21})
 // the wall along the pavement with the clipped hedge behind it, and the walls on both sides of the drive
 screen([[239.3,7.2],[232.3,7.2]],29.9,32.5,{},{col:W,lines:[32.2,31.4]});pier(232.35,7.22,30,32.75);pier(239.3,7.22,30.2,32.85);pier(240.7,7.1,30.3,32.85);box(240,7.15,30.75,2,1.15,.07,0x33373a,{type:21})
 screen([[220.8,10.85],[220.8,6.55]],28.6,31.9,{},{col:W,lines:[31.6,31.45],t:-.24});pier(220.8,6.4,28.6,32.55,.5)
 // the high white wall towards the house with the black roof, and the one towards the other grey house
 for(let [a,b,y0,y1] of [[18.2,21.6,22.9,29.6],[21.6,25.4,22.6,28.9],[25.4,31.35,21.8,28.5]])screen([[220.6,a],[220.6,b]],y0,y1,{},{col:W})
 for(let [a,b,y0,y1] of [[7.35,12.4,29.6,32.6],[12.4,17,28.2,31.6],[17,21.4,26.6,30.4],[21.4,25.4,25.6,29.3],[25.4,31.35,23.2,28.9]])screen([[240.25,b],[240.25,a]],y0,y1,{},{col:W})
 parapet([[220.6,31.4],[240.25,31.4]],T9-.2,T9+.5,{col:W,foot:T9-.1})
 V.lounger(231,26.1,T9,Math.PI/2);V.lounger(232.2,26.1,T9,Math.PI/2);V.parasol(238.9,28.8,T9,1.3);V.chair(239,27.4,T9,-Math.PI/2);V.chair(239,30.2,T9,Math.PI/2)
 box(222.9,30.6,T9-.15,.5,1.2,.5,CREAM);court.draw()}
rows.push(row([[222,10.85],[222,24.9],[238.2,24.9],[238.2,10.85]],2,W,draw,[...solidRing([[220.7,10.85],[220.7,24.9],[238.2,24.9],[238.2,10.85]]),[[226.4,9.3],[226.4,7.3]],[[226.4,7.3],[232.3,7.2]],[[232.3,7.2],[241,7.2]],[[220.8,6.4],[220.8,10.85]],[[220.6,18],[220.6,31.4]],[[240.25,7.2],[240.25,31.4]],[[220.6,31.4],[240.25,31.4]],...solidRing([[232.7,7.95],[238.7,7.95],[238.7,9.2],[232.7,9.2]])]))
plots.push([220.4,241,6.4,31.6]);open.push([221,226.3,2,10.8],[229.2,232.6,2,7.2],[239.4,240.7,2,7.2]);lay(220.8,226.4,6.8,10.95,29);lay(229,232.7,2.75,7.2,14)
put(239.6,5.7,2,()=>K.strip([239.6,4.5],[239.6,7],-.1,.2,.22,C3(0xcfc8ba),8,{ends:true}))
put(235.5,8.2,4,()=>{clipped([232.7,238.7,7.95,9.2],30.3,3.2)});put(228.95,6.75,1,()=>{let g=K.level(228.95,6.75);box(228.95,6.75,g,.75,.46,.46,PALE);spiky(228.95,6.75,1,.7)})
put(223.4,30.5,3,()=>{for(let i=0;i<3;i++)bush(222.5+i*.45,30.6,.6,.6,GREYLEAF,.4);spiky(225.5,30.7,.9)})
}

// ================================================================ cream plaster with fine grooves, solar panels, two curved balconies and a gable
{
const L=29.1,U=32.1,A=35.65,E=36.35,T9=26.1,W=0xdfd0b0,PALER=0xe9dfc6,TILE=0x7f8387,FRAME=0x34322f,RAIL=0x26324a
const GROOVES={col:W,type:30,win:[.73,.03,.3,.7]},rail={type:33,h:1.04,col:RAIL}
const ring=[[256.5,11.1],[252,11.1],[252,10.75],[247,10.75],[247,11.1],[242.3,11.1],[242.3,25.65],[246.65,25.65],[246.65,23.2],[252,23.2],[252,25.65],[256.5,25.65]]
const slot={nx:1,ny:3,frame:FRAME,bar:.03,share:.4},wide={nx:3,ny:1,frame:FRAME,bar:.03,share:.5,sill:false,deep:.2},tall=[[.75,1.2],[2.05,2.5],[3.35,3.8]]
const garden=terraces([{r:[242.5,257.9,6.95,11.1],y:L,look:'slabs',bare:['o+']},{r:[256.5,258.6,11.1,25.8],y:L,look:'tile',edge:[W,30,[.36,.03,.1,.7]],bare:['d-','o-']},
 {p:[[241.2,25.65],[253.9,25.65],[253.9,33.4],[241.2,33.4]],y:T9,look:'tile',edge:[W,8],pools:[[[247.4,28.55],[242.2,28.55],[242.2,32],[249,32],[249,30.1]]]},{r:[253.9,258.75,25.8,34.7],y:23.95,look:'brick',edge:[W,8]}])
cuts.push(...garden.cuts)
// a triangle of wall under the slopes of a roof
const gable=(o,up,pts,col=W)=>face('shell',pts.map(([d,y])=>P(d,o,y)),facing(0,up),col,8,pts.map(([d,y])=>[d,y]))
const shade=(d0,d1,o,y0,y1)=>face('trim',[P(d0,o,y0),P(d1,o,y0),P(d1,o,y1),P(d0,o,y1)],facing(0,1),0x3a3a3c,13)
const lamp=(d,o,y,nd,no)=>{box(d+nd*.05,o+no*.05,y,.17,nd?.12:.34,nd?.34:.12,0x3c3a36,{type:13});box(d+nd*.09,o+no*.09,y+.04,.09,nd?.08:.24,nd?.24:.08,0xf4ecd6,{type:13})}
function draw(){
 // all round, with the same grooves in every wall. Three tall windows on each side of the porch, small ones high up towards the neighbour
 let front=(a,s)=>tall.flatMap(([p,q])=>{let d=s>0?[a+p,a+q]:[a-q,a-p];return [{s:d,y:[33,35],is:'pane',...slot},{s:d,y:[30.4,31.5],is:'pane',...slot,ny:2}]})
 walls(closed(ring),L-.1,E+.1,{0:front(252,1),2:[{s:[247.75,251.25],y:[L,35.1],is:'open',deep:.5}],4:front(247,-1),
  5:[...panes([[15.9,16.5],[16.9,17.5],[19.4,20],[21.8,22.4],[23.3,23.9]],[34.8,35.6],{...slot,ny:1}),...panes([[20.3,21.3]],[30.2,31.4],wide),...panes([[22.3,23.3]],[L,31.4],{...wide,nx:2})],
  6:[...panes([[243,246]],[U+.05,34.25],{...wide,nx:4}),...panes([[243,246]],[L+.05,31.4],{...wide,nx:4})],8:[...panes([[247,251.65]],[U+.05,34.7],{...wide,nx:5}),...panes([[247,251.65]],[L+.05,31.5],{...wide,nx:5})],
  10:[...panes([[252.95,255.8]],[U+.05,34.25],{...wide,nx:4}),...panes([[252.95,255.8]],[L+.05,31.4],{...wide,nx:4})],
  11:[...panes([[22.95,24.95]],[32.2,34.05],{...wide,nx:2,sill:true}),...panes([[22.8,24.95]],[L+.05,31.5],{...wide,nx:2}),...panes([[17.65,18.05],[14.6,15],[12.4,12.8]],[32.35,34.3],slot),...panes([[17.6,18.1]],[30,31.6],slot),...panes([[14.4,16.3]],[29.9,31.5],{...wide,nx:3})]},GROOVES)
 // what lies under it on the side of the sea, behind the pool
 wall([242.3,25.65],[256.5,25.65],T9-.3,L,{col:W,foot:.3,holes:panes([[243,245.8],[247.4,251.2],[252.8,255.6]],[T9+.05,28.4],{...wide,nx:4})})
 wall([242.3,11.1],[242.3,25.65],25.4,L-.08,{col:W,foot:0});wall([256.5,25.65],[256.5,24],23.4,L,{col:W,foot:0})
 // the stepped cornice, the gutter over it and the pipes at the corners
 let eave=[[252,23.2],[252,25.65],[256.5,25.65],[256.5,11.1],[252,11.1],[252,10.75],[247,10.75],[247,11.1],[242.3,11.1],[242.3,25.65],[246.65,25.65],[246.65,23.2]]
 mould(eave,E,[[0,-.82],[.05,-.82],[.05,-.6],[.12,-.54],[.12,-.36],[.2,-.3],[.2,-.12],[.3,-.06],[.3,0]],PALER);mould(eave,E,[[.3,-.02],[.4,.02],[.4,.13],[.34,.13]],0xf6f5f0)
 let main={r:[242.4,256.42,11.2,23],open:['o+']},R=roof([main,{r:[242.4,246.56,14,25.6],open:['o-']},{r:[252.09,256.42,14,25.6],open:['o-']},{r:[247.4,251.6,11.2,13.6],open:['o-'],pitch:.48}],{y:E+.12,pitch:.537,over:.44,col:TILE})
 for(let [r,n] of [[[244.6,247.35,11.7,12.9],3],[[251.2,253.9,11.7,12.9],3]])for(let i=0;i<n;i++)onRoof(R,[r[0]+i*.93,r[0]+i*.93+.88,r[2]+(i?0:.1),r[3]])
 for(let [a,b,c,e] of [[247.2,248.9,14.7,17],[249.1,250.9,13.2,15.6],[251.1,252,13.4,14.6]])for(let d=a;d<b-.5;d+=.92)onRoof(R,[d,d+.87,c,e])
 for(let o of [15.6,17,18.4,19.8])for(let d of [243.4,245.1,246.8])if(o<19||d>245)onRoof(R,[d,d+1.62,o,o+1.32])
 roofWindow(R,[242.6,244.1,20.1,23.2],2);for(let [d,o] of [[252.9,19.5],[255,18.8],[254.9,22],[255.2,23.7],[242.7,23.7]])roofWindow(R,[d,d+.7,o,o+.62])
 // the gable towards the sea, with a balcony between the two roofs of the wings
 wall([246.65,23],[252.2,23],A,38.6,{col:W,holes:panes([[247.15,247.95],[248.3,249.25],[249.6,250.55],[250.9,251.7]],[A+.05,38.25],{...wide,nx:1})})
 gable(23,1,[[246.65,38.6],[252.2,38.6],[249.41,40.34]]);gable(23,1,[[244.4,37.7],[246.65,36.5],[246.65,38.9]]);gable(23,1,[[254.42,37.7],[252.2,36.5],[252.2,38.9]])
 for(let d of [244.4,254.42]){bar([d,23.3,37.66],[249.41,23.3,40.4],.2,0xfaf8f2)}
 deck([[246.65,25.9],[252,25.9]],[[252,23],[246.65,23]],A,{t:.55,col:W,rail:{...rail,h:1}})
 for(let d of [247.05,251.6])round(d,25.45,U,A-.5,.16,PALER)
 // the balconies: two storeys of them, each in one curve from side to side
 for(let y of [U,L])deck([[241.95,25.65],...bow([241.95,26.75],[256.95,26.75],1.3,12),[256.95,25.65]],[[252,25.65],[252,23.2],[246.65,23.2],[246.65,25.65]],y,{t:.42,col:W,rail})
 for(let [d,y] of [[252.45,34],[247,31.2],[252.45,31.2],[256.15,34],[242.6,34]])lamp(d,25.65,y,0,1);lamp(256.5,25.3,31,1,0);lamp(256.5,21.95,30.8,1,0)
 V.table(249.4,24.8,U,2,.95,0);for(let d of [248.7,250.1])for(let [o,t] of [[24,1],[25.6,-1]])V.chair(d,o,U,t*Math.PI/2,0x5a5248);V.lounger(244.2,26.6,U,Math.PI/2);V.lounger(245.2,26.7,U,Math.PI/2)
 // the chimney on the side: a broad shaft with a flared top
 let shaft=[[257.35,19.2],[255.7,19.2],[255.7,22],[257.35,22]];mould(shaft,0,[[0,T9],[0,37.2]],PALER,{ring:true,kind:'shell',type:8});mould(shaft,37.2,[[0,-.1],[.06,-.1],[.06,.1],[.14,.2],[.14,.36],[.26,.5],[.26,.66],[.36,.74],[.36,.92],[.1,.98]],PALER,{ring:true,kind:'shell',type:8})
 box(257.36,20.6,36.72,.34,.06,2.1,0x2e2d2b,{type:13});roof([{r:[255.7,257.35,19.2,22]}],{y:38.1,pitch:.5,over:.12,col:0x4a4a4c})
 for(let [d,o] of [[256.42,25.75],[256.6,11.2],[242.2,11.2],[242.2,25.6],[246.6,25.75]])pipe(d,o,o>20?T9:L,E)
 // ---- the porch: a deep niche two storeys high between two pairs of pilasters, a round balcony in it and the brown door under that
 let k=o=>[[247.75,o],[251.25,o]];wall([251.25,12.4],[247.75,12.4],L,35.1,{col:W,holes:[...panes([[248,251]],[U+.4,34.8],{...wide,nx:4,ny:2,deep:.08}),{s:[248.9,250.1],y:[L,31.4],is:'door',type:24,col:0x5c3622,deep:.1},...panes([[248.2,248.7],[250.3,250.8]],[L+.3,31.3],{...slot,deep:.08})]})
 for(let [d,n] of [[247.75,1],[251.25,-1]])face('trim',[P(d,11.2,L),P(d,12.4,L),P(d,12.4,35.1),P(d,11.2,35.1)],facing(n,0),W,8);face('trim',[P(247.75,11.2,35.1),P(251.25,11.2,35.1),P(251.25,12.4,35.1),P(247.75,12.4,35.1)],[0,-1,0],PALER,8)
 for(let d of [247.18,251.82]){box(d,10.68,L,6.35,.42,.18,PALER,{bottom:false});box(d,10.66,35.3,.16,.54,.26,PALER,{type:13})}
 deck(bow([251,11.1],[248,11.1],1.35,8),[[248,12.4],[251,12.4]],U,{t:.24,col:PALER,rail:{...rail,h:.95}})
 gable(10.72,-1,[[247.2,E+.05],[251.8,E+.05],[249.5,E+1.14]],PALER);for(let d of [246.85,252.15])bar([d,10.72,E+.1],[249.5,10.72,E+1.34],.17,0xfaf8f2)
 // the front garden lies lower than the street: steps lead down to the door
 flight([249.5,10.3],[249.5,7.1],L,31.3,1.5,0xd9d2c4);for(let d of [248.6,250.4]){let a=[d,10.3],b=[d,7.1];parapet([a,b],L,L+.5,{t:.18,col:W})}
 screen([[258,6.85],[250.05,6.85],[248.95,6.85],[243.4,6.85]],30.2,33.3,{1:[{s:[248.98,250.02],y:[31.25,33.25],is:'door',type:7,col:0xe9e7e0,deep:.08}]},{col:W,cap:W})
 screen([[243.4,6.85],[241.95,6.85],[241.05,6.85],[240.8,6.85]],30.2,32.9,{1:[{s:[241.1,241.9],y:[31,32.8],is:'boards',type:17,col:0xe9e7e0,deep:.08}]},{col:W,cap:W})
 screen([[242.4,7.1],[242.4,11.1]],L,32.6,{},{col:W,cap:W});screen([[247.3,9.4],[247.3,7.1]],L,31.4,{},{col:W,cap:W})
 for(let d of [247.7,251.4])lamp(d,6.85,32.55,0,-1)
 // ---- the narrow terrace beside the house, with a rail on its wall
 parapet([[258.6,11.1],[258.6,25.8]].reverse(),L-.02,L+.42,{col:W,cap:PALER});for(let y of [.72,1])bar([258.52,11.1,L+y],[258.52,25.8,L+y],.045,0x33363c);for(let o=11.2;o<25.9;o+=2.08)bar([258.52,o,L+.4],[258.52,o,L+1.02],.05,0x33363c)
 screen([[258.6,11.1],[256.6,11.1]],L-.3,L+1.9,{},{col:W,cap:W})
 // ---- the yard on Park Avenue, behind a wall with a white roller door
 let G=27.45,grooves=[26.89,27.06,27.23];screen([[253.9,34.7],[259.1,34.7],[259.1,34],[259.1,31],[259.1,25.9],[258.7,25.9]],22.7,G,{2:[{s:[31,33.95],y:[23,26.27],is:'garage',col:0xeeeade,deep:.14}]},{col:W,cap:W,lines:grooves})
 lamp(259.1,30.4,26.3,1,0);box(259.13,30.45,25.2,.55,.03,.36,0x2c57a0,{type:13})
 garden.draw();parapet([[253.9,28.2],[253.9,33.4],[241.2,33.4]],T9-.1,T9+.55,{col:W,foot:T9-.05});screen([[241.05,25.7],[241.05,33.5]],23.2,28.7,{},{col:WHITE,t:-.2})
 V.lounger(251,30.6,T9,-Math.PI/2);V.lounger(252.2,30.6,T9,-Math.PI/2);V.parasol(250.3,27.6,T9,1.3)}
// its two garages, side by side at the end of Park Avenue
const GARAGE=[[250.7,256.3,34.9,38.6,27.2],[250.5,256.3,38.6,41.7,25.45]]
function garages(){
 let [a,b]=GARAGE
 walls(closed(outline(a.slice(0,4))),22.2,a[4],{3:[{s:[35.1,38.05],y:[22.8,25.95],is:'boards',col:0x7a4426,deep:.16}]},{col:0xebe2cf,foot:.3});walls(closed(outline(b.slice(0,4))),22,b[4],{3:[{s:[38.95,41.3],y:[22.5,25.1],is:'boards',col:0x7a4426,deep:.1}]},{col:0xebe2cf,foot:.3})
 for(let [d0,d1,o0,o1,y] of GARAGE){let r=outline([d0,d1,o0,o1]);mould(r,y,[[0,-.02],[.05,0],[.05,.09],[-.25,.09],[-.25,-.3]],PALE,{ring:true,kind:'shell',type:8});face('shell',r.map(c=>P(...c,y-.25)),[0,1,0],0x3f4245,10)}
 box(256.32,38.35,27.2,.32,.3,.5,0xebe2cf,{kind:'shell'});for(let y of [0,.2,.4])box(256.34,38.33,22.95+y,.17,.06,.5,0x6b4438,{type:20})
 bar([256.2,36.57,23.4],[256.2,36.57,25.9],.03,0x3a2216)}
rows.push(row([[242.3,25.65],[256.5,25.65],[256.5,11.1],[242.3,11.1]],3,W,draw,[...solidRing([[242.3,11.1],[242.3,25.65],[256.5,25.65],[256.5,11.1]]),[[240.8,6.8],[258,6.8]],[[258,6.8],[258.6,11.1]],[[258.6,11.1],[258.6,25.8]],[[259,25.8],[259,34.8]],[[250.6,34.8],[259,34.8]],[[241.2,33.4],[254,33.4]],[[253.9,25.8],[253.9,33.4]],[[241,25.6],[241,33.4]]]),
 row([[250.5,41.7],[256.3,41.7],[256.3,34.9],[250.5,34.9]],1,WHITE,garages))
plots.push([240.7,259.3,6.6,34.9],[250.4,256.4,34.8,41.8]);open.push([248.9,250.1,2,6.8],[241,242,2,6.8],[256.3,262,30.2,41.6]);lay(256.2,259.5,34.8,41.8,2);lay(224.9,250.6,31.3,47.4,7);lay(217.6,225,34.4,36.3,7);lay(220.6,225,31.3,34.5,7);lay(259,262,30.1,34.8,5)
put(246.5,5.7,2,()=>K.strip([246.5,4.7],[246.5,6.8],-.1,.22,.22,C3(0xcfc8ba),8,{ends:true}))
const IVY=[0xd6e08a,0xc0cc70,0xe2e89c];put(255,6.5,3.6,()=>{for(let [y,k,n] of [[.5,.55,.8],[1.1,.62,.62],[1.7,.62,.55],[2.15,.6,.5]])K.tufts([251.6+y*.4,6.72],[258,6.72],y,k,IVY,n,y*7,.25)})
put(246,9,5,()=>{for(let [d,o,w] of [[243.6,9.6,1.1],[244.8,9.8,1.2],[246,9.6,1],[252.4,9.8,1.1],[253.8,9.6,1.3],[255.4,9.8,1.2]])bush(d,o,w,w,LUSH);spiky(247.9,9.6,.8);spiky(251.2,9.6,.8)})
}

// ================================================================ white boxes with flat roofs, one above the other down the slope
{
const T9=33,D=36,W=0xf4f2ec,GREY=0x8f928f,FRAME=0x2c2e30,GARAGE=34.7
const pane=(s,y,nx,more={})=>({s,y,is:'pane',nx,ny:1,frame:FRAME,bar:.028,share:.35,sill:false,deep:.16,...more})
const yard=terraces([{r:[275.3,284.55,7.3,15.4],y:T9,look:'slabs',pools:[[275.85,277.95,8.4,13.4]],coping:0xf2efe6,water:0x2f9f8a},{r:[273,290.2,22.4,25.4],y:30,look:'timber',edge:[W,8]}])
cuts.push(...yard.cuts)
// a flat roof with a rim, and the thin seams of its white sheets
const flat=(r,y,col=0xf0efea,rim=.16)=>{let p=outline(r);mould(p,y,[[0,-.02],[.03,0],[.03,.06],[-.18,.06],[-.18,-rim]],WHITE,{ring:true,kind:'shell',type:8});face('shell',p.map(c=>P(...c,y-rim)),[0,1,0],col,32,p.map(c=>[...c]),[60,.42,0,.02])}
function draw(){
 // the upper box looks over the pool: one long slot, a sunk grey balcony and a narrow window
 walls(closed(outline([279.57,286.93,11,16.33])),31,39.35,{0:[pane([284.7,285.1],[35.2,38.4],1,{ny:3}),pane([280.4,282.6],[T9+.05,35.3],2)],1:[pane([11.4,13.1],[37.9,38.3],2),{s:[14.1,15.9],y:[37,38.4],is:'blank',col:GREY,deep:.5},pane([11.9,12.35],[33.9,35.5],1),pane([13.7,15],[34.1,34.45],2)],
  2:[pane([280.3,283.2],[D+.05,38.4],3),pane([283.7,286.3],[D+.05,38.4],3)],3:[pane([12.2,13.2],[38.4,39],1)]},{col:W,foot:1})
 walls([[286.93,16.8],[290.2,16.8],[290.2,14.3],[286.93,14.3]],33,39.3,{0:[pane([287.4,289.7],[D+.05,38.3],2)]},{col:W,foot:1})
 flat([279.57,286.93,11,16.33],39.45);flat([286.93,290.2,14.3,16.8],39.38)
 // the garage stands open: white walls inside, and shelves at the back
 let R=[286.8,293.2,9.2,14];walls([[293.2,9.2],[286.8,9.2],[286.8,11]],33.6,38.1,{0:[{s:[287.66,292.6],y:[GARAGE-.4,36.95],is:'open',deep:.3}]},{col:W,foot:1})
 walls([[293.2,19.2],[293.2,9.2]],33,38.1,{},{col:W,foot:1});walls([[291,14],[291,19.2],[293.2,19.2]],32,38.1,{0:[pane([15.4,17.4],[35.6,37.2],2)]},{col:W,foot:1})
 flat(R,38.2);flat([291,293.2,14,19.2],38.2)
 for(let [a,b,n] of [[[287.4,9.5],[287.4,13.7],[1,0]],[[287.4,13.7],[292.9,13.7],[0,-1]],[[292.9,13.7],[292.9,9.5],[-1,0]]])face('shell',[P(...a,GARAGE),P(...b,GARAGE),P(...b,37.4),P(...a,37.4)],facing(...n),0xf6f5f1,13)
 let floor=outline([287.4,292.9,9.5,13.7]);face('shell',floor.map(c=>P(...c,GARAGE+.02)),[0,1,0],0xb3b0a8,8);face('shell',floor.map(c=>P(...c,37.4)),[0,-1,0],0xf0eee8,13);face('shell',[[292.6,9.2],[287.66,9.2],[287.4,9.5],[292.9,9.5]].map(c=>P(...c,GARAGE+.02)),[0,1,0],0xb3b0a8,8)
 for(let y of [.5,1.1,1.7])box(291,13.45,GARAGE+y,.05,3.4,.42,0xa58a62,{type:13});for(let [d,y,w,h,c] of [[289.8,.55,.5,.32,0x5b7a8c],[290.6,.55,.4,.4,0xb8523c],[291.6,1.15,.6,.3,0xd8d2c4],[290,1.15,.34,.42,0x44525a],[292.2,.55,.5,.36,0xc9a24c],[290.9,1.75,.7,.28,0x8a6a48]])box(d,13.45,GARAGE+y,h,w,.34,c,{type:13})
 // the tall timber door in its concrete frame, and painted brick beside it
 for(let d of [285.17,286.83])box(d,8.85,34,3.05,.16,.6,0xb9b4a8,{bottom:false});box(286,8.85,37.05,.2,1.82,.6,0xb9b4a8);box(286,9.12,34.2,2.8,1.5,.08,0xa35f2c,{type:21});box(286.52,9.05,35.1,1.3,.04,.05,0x33302c,{type:13});box(286,8.4,34.05,.34,1.9,.9,0xb1aca1,{bottom:false})
 box(287.25,9.17,33.8,4.1,.72,.06,0xe6dfd8,{type:20});walls([[285.05,9.2],[284.55,9.2]],33.6,37.1,{},{col:W})
 // the lower box has a big window round its corner, a slot of a balcony under that, and a deck on its roof
 let B=[275.67,290.2,15.4,22.5];walls(closed(outline(B)),28,D,{0:[pane([276.2,279.3],[T9+.05,35.3],3)],1:[pane([19.7,22.5],[33.4,35.75],1,{share:.6}),{s:[18.6,22.3],y:[30.9,31.9],is:'blank',col:GREY,deep:.6}],
  2:[pane([275.67,278.9],[33.4,35.75],2,{share:.6}),pane([280.6,285],[T9+.1,35.4],4),pane([286,289.4],[T9+.1,35.4],3),pane([276.6,279.8],[30.05,32.2],3),pane([281.2,285.4],[30.05,32.2],4),pane([286.4,289.4],[30.05,32.2],3)],3:[pane([17,19],[33.6,35],2)]},{col:W,foot:1})
 box(275.75,22.42,33.4,2.35,.1,.1,FRAME,{type:13})
 walls(closed(outline([275.67,279.55,15.4,22.5])),D-.02,36.95,{},{col:W,foot:3});flat([275.67,279.55,15.4,22.5],37.05)
 let top=outline([279.55,290.2,16.33,22.5]);face('shell',top.map(c=>P(...c,D+.02)),[0,1,0],0x968b7e,32,top.map(c=>[...c]),[2.4,.14,.37,.012]);parapet([[279.55,22.5],[290.2,22.5],[290.2,16.8]],D,36.85,{col:W})
 box(279.3,18.7,36.8,1.75,.55,1,0x7a4a38,{type:20});box(279.3,18.7,38.55,.1,.68,1.14,0x5a5450,{type:13})
 for(let [d,o,w,l] of [[285.4,21.8,2.6,.8],[287,20.4,.8,2],[284.2,20.4,.9,.9]])box(d,o,D+.02,.42,w,l,0xe8e4da,{type:13});V.table(285.6,20.4,D-.3,1.2,.7,0,0x7d6a55);V.parasol(288.6,18.6,D,1.3,0xb8452f)
 // round the pool: the painted wall on the pavement, and the walls at both ends of the terrace
 screen([[284.55,9.3],[284.55,7.07],[278,7.07]],32.4,35.2,{},{col:0xefdccb,type:20,cap:0xe4dcd2});screen([[278,7.07],[271.2,7.07],[271.2,17.8]],31,34.5,{},{col:0xefdccb,type:20,cap:0xe4dcd2})
 yard.draw();parapet([[275.3,15.4],[275.3,7.3]],T9-.1,T9+.5,{col:W,foot:T9-.05});parapet([[273,22.4],[273,25.4],[290.2,25.4],[290.2,22.5]],30-.1,30.75,{col:W,foot:29.95})
 V.lounger(278.9,9.4,T9,0);V.lounger(278.9,10.6,T9,0);V.parasol(281.6,9.2,T9,1.3,0xefe9dc);V.parasol(285,24,30,1.5);V.table(285,24,30,1.6,.9);for(let d of [284.4,285.6])for(let [o,t] of [[23.2,1],[24.8,-1]])V.chair(d,o,30,t*Math.PI/2,0x8b7a62)
 // the slatted roof over the lower deck
 for(let d of [273.4,277,280.6])for(let o of [22.8,25.1])box(d,o,30,2.45,.12,.12,0x6d5844,{type:13,bottom:false});for(let o of [22.8,25.1])box(277,o,32.45,.16,7.7,.1,0x6d5844,{type:13});for(let d=273.4;d<280.8;d+=.45)box(d,23.95,32.61,.09,.06,2.7,0x7a6650,{type:13})
 for(let [d,o,y] of [[284.8,9.14,36.4],[287.2,9.14,37.3]])box(d,o,y,.2,.12,.1,0x3a3a38,{type:13})}
let r=row([[279.57,11],[279.57,15.4],[275.67,15.4],[275.67,22.5],[290.2,22.5],[290.2,14.3],[293.2,14.3],[293.2,11]],2,W,draw,[...solidRing([[275.67,15.4],[275.67,22.5],[290.2,22.5],[290.2,14],[286.9,14],[286.9,9.2],[285,9.2],[284.6,7],[271.2,7]]),[[271.2,7],[271.2,17.8]],[[279.57,11],[279.57,15.4]],[[293.1,9.2],[293.1,19.2]],[[287.4,13.8],[293,13.8]]]);rows.push(r)
plots.push([270.9,293.5,6.8,25.6]);open.push([285,293.3,2,9.2])
for(let [d,h,w,look] of [[271.1,2,2,{bare:.3}],[274.3,2.4,1.9,{bare:.5}],[277.4,2.1,2,{bare:.3}],[279.9,2.3,1.7,{bare:.5}],[282.95,5,2.6,{bare:.45,foot:283.8}],[287.3,2.1,1.6,{bare:.55,thin:1}]])put(d,4.75,w/2+.5,()=>evergreen(d,4.75,h,w,look))
// slabs from the kerb to the door, and trees in pits on both sides of them
put(285.9,5.6,3.4,()=>{for(let o=3.3;o<8;o+=.66)K.pave(285.4,286.45,o,o+.56,0x8d8a85,.02)})
}

// ================================================================ the black roof with white ridges, behind trees on the street
{
const L=23.1,U=26.05,E=29.05,Y=21.9,W=0xf4f3ef,FRAME=0x4a3222
const win=(s,y,nx=4,more={})=>({s,y,is:'pane',nx,ny:2,frame:FRAME,bar:.035,share:.5,deep:.12,...more})
const garden=terraces([{r:[206.2,218.4,10.4,14.85],y:U,look:'brick',pools:[[206.5,212.4,10.9,12.9]],water:0x3fb0a0},{r:[217.7,220.4,17.8,28.75],y:23.4,look:'setts'},{r:[206.3,220.4,28.75,34.2],y:Y,look:'brick'}])
cuts.push(...garden.cuts)
function draw(){
 walls(closed([[217.7,14.85],[207.5,14.85],[207.5,22.35],[204.2,22.35],[204.2,28.75],[217.7,28.75]]),21,E+.1,{0:[win([209.4,212.4],[U+.05,28.2],4,{sill:false}),win([214.6,216],[27,28.3],3)],1:[win([16.4,17.4],[27,28.2],2),win([19.2,20.2],[27,28.2],2)],3:[win([23.8,25.97],[26.83,28.15],5),win([26.6,27.1],[26.83,28.15],1)],
  4:[win([204.7,206.3],[27,28.35],3),win([209.2,211],[27,28.35],4),win([213,213.9],[27,28.35],2),win([215.9,216.9],[27,28.35],2),win([207.4,208.3],[Y,24.1],2,{sill:false}),win([210.6,212.2],[23.6,25],4),win([213.3,214.2],[23.6,25],2),win([216,216.9],[Y,24.1],2,{sill:false})],5:[win([16,17],[27,28.2],2),win([20.4,21.8],[27,28.2],3),win([24.6,25.5],[23.45,25.5],2,{sill:false})]},{col:W,foot:1.4})
 let edge=[[217.7,14.85],[207.5,14.85],[207.5,22.35],[204.2,22.35],[204.2,28.75],[217.7,28.75]];mould(edge,E,[[0,-.16],[.3,-.02],[.3,.1],[.38,.1]],0xfafaf7,{ring:true})
 let R=roof([{r:[207.5,217.7,14.85,28.75]},{r:[204.2,211,22.35,28.75]}],{y:E+.09,pitch:.5,over:.36,col:0x3d3e40,cap:0xf7f6f2,ridge:.16})
 box(212.3,26.35,30.4,1.9,.6,.5,W);box(212.3,26.35,32.3,.09,.74,.64,0x5a5856,{type:13});for(let [d,o] of [[204.15,28.8],[217.75,28.8],[204.15,22.3]])pipe(d,o,21.4,E-.1)
 // the garage door on Lincoln Road, and the yellowish sheets of the roof behind it
 screen([[206.1,29.4],[206.1,34.3]],20,25.2,{0:[{s:[30,33.25],y:[20.6,23.85],is:'garage',col:0xf1f0ec,deep:.16}]},{col:W});box(206.05,33.7,23.6,.24,.12,.2,0x3b3c3c,{type:13})
 let sheets=[[206.35,29.1,24.95],[212.4,29.1,24.95],[212.4,34.25,24.6],[206.35,34.25,24.6]];face('shell',sheets.map(q=>P(...q)),[0,1,0],0xe6dfb6,32,sheets.map(([d,o])=>[o,d]),[60,.2,0,.05]);face('trim',sheets.map(([d,o,y])=>P(d,o,y-.09)),[0,-1,0],0xcfc9a8,13);mould(sheets.map(q=>[q[0],q[1]]).slice(1).concat([[206.35,29.1]]).slice(0,2).reverse(),24.6,[[.02,-.12],[.02,.35]],0xf2f1ec)
 for(let o of [29.2,34.1])box(212.3,o,Y,2.75,.14,.14,0xf2f1ec,{type:13,bottom:false})
 // the yard behind the house, with two beds in it
 screen([[206.1,34.3],[218.6,34.3],[220.5,34.3],[220.5,31.4]],19.6,23.7,{},{col:W})
 for(let o of [30.9,32.7])parapet([[213.8,o],[217.2,o]],Y,Y+.42,{col:W});parapet([[213.8,34],[213.8,29.3]],Y,Y+.42,{col:W})
 screen([[220.4,17.7],[217.7,17.7]].reverse(),23,27.6,{},{col:W});garden.draw()
 V.table(214.6,12.4,U,1.4,.8,0);for(let [d,t] of [[213.6,0],[215.6,Math.PI]])V.chair(d,12.4,U,t,0xf0eee8)}
rows.push(row([[204.2,28.75],[217.7,28.75],[217.7,14.85],[207.5,14.85],[207.5,22.35],[204.2,22.35]],2,W,draw,[...solidRing([[207.5,14.85],[207.5,22.35],[204.2,22.35],[204.2,28.75],[217.7,28.75],[217.7,14.85]]),[[206,29.3],[206,34.3]],[[206,34.3],[220.5,34.3]],[[206.2,10.4],[218.4,10.4]]]))
plots.push([203.6,220.8,10.2,34.5]);open.push([201.3,206,29.5,34.2]);lay(202.6,207.6,8.6,22.5,7);lay(201.3,206.2,29.4,34.4,2)
put(215.5,31.8,4,()=>{for(let d of [214.4,215.5,216.6]){spiky(d,31.8,1);bush(d,33.4,.9,.9,LUSH)}})
}
return {rows,grounds:[...floors,...cuts],parts,plots,open}}
}
