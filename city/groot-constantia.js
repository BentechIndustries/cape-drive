'use strict'
// Groot Constantia by hand: the manor house with its curved gables, the Cloete Cellar behind the two long ponds, the other
// buildings of the estate, the white garden walls and the oaks. Outlines are from OpenStreetMap; heights, windows and gables
// were judged by eye off Street View and are estimates, and none of the pictures are in the game. The ponds and the sandy
// squares come from LAID in tools/city.py. Loaded with city/landmarks.js in place, whose tools it uses.
;(()=>{
const {grid,at3,ahead,aside,face,glazed,box_,turned,bar,look,level,opening,mass,hip,flat,ledge}=CITY.mason,up=[0,1,0],down=[0,-1,0]
const WHITE=0xf3f1ea,SHADE=0xe4e1d6,GREEN=0x2f5a3c,THATCH=0x8b7a62,TILE=0x8a4a38,DARK=0x1c1f20,WOOD=0x7a5a3c,STONE=0xb3aa98
const PIECES=[],add=(x,z,r,fn)=>PIECES.push([x,z,r,()=>{try{fn()}finally{level(0)}}])
const stop=(f,a,b,c,d,r=.15)=>furniture.push([...f.at(a,b),...f.at(c,d),r,false])
const wallNormal=g=>[g.uz,-g.ux]

// A gable with a curved edge, t thick. `g` stands on its face with b into the building; the outline goes from the foot to the
// top as [half its width, height]. The edge carries a moulding that stands out on both faces.
function curved(g,line,t,colour=WHITE){
 for(let i=1;i<line.length;i++){let [w0,y0]=line[i-1],[w1,y1]=line[i],dw=w1-w0,dy=y1-y0,l=hypot(dw,dy);if(l<.01)continue
  if(dy>.01)for(let [b,s] of [[0,-1],[t,1]])face('shell',[at3(g,-w0,b,y0),at3(g,w0,b,y0),...w1>.02?[at3(g,w1,b,y1),at3(g,-w1,b,y1)]:[at3(g,0,b,y1)]],ahead(g,s),colour)
  for(let s of [-1,1]){let P=(w,b,y)=>at3(g,s*w,b,y),n=[dy/l,-dw/l],k=.17
   face('shell',[P(w0,-.09,y0),P(w0,t+.09,y0),P(w1,t+.09,y1),P(w1,-.09,y1)],[g.ux*s*dy,-dw+.001,g.uz*s*dy],colour)
   for(let [b,d] of [[-.09,-1],[t+.09,1]])face('trim',[P(w0,b,y0),P(w1,b,y1),P(Math.max(0,w1-n[0]*k),b,y1-n[1]*k),P(Math.max(0,w0-n[0]*k),b,y0-n[1]*k)],ahead(g,d),0xfaf8f2)}}}
// a round top from half the width w at height y, up by h
const dome=(w,y,h,n=5)=>Array.from({length:n+1},(_,i)=>[w*Math.cos(i/n*PI/2),y+h*Math.sin(i/n*PI/2)])
// a pitched roof whose ridge runs along a (or along b), with the edge of the thatch at the eaves
function roof(f,a0,a1,b0,b1,y,h,colour,type,{along='a',out=.4,thick=.3}={}){
 let m=along==='a'?(b0+b1)/2:(a0+a1)/2,w=along==='a'?(b1-b0)/2:(a1-a0)/2,[l0,l1]=along==='a'?[a0,a1]:[b0,b1],k=h/w
 for(let s of [-1,1]){let P=(l,o,y)=>along==='a'?at3(f,l,m+s*o,y):at3(f,m+s*o,l,y),side=along==='a'?ahead(f,s):aside(f,s),e=w+out,v=y-out*k
  face('shell',[P(l0,e,v),P(l1,e,v),P(l1,0,y+h),P(l0,0,y+h)],[side[0]*h,w,side[2]*h],colour,type)
  face('trim',[P(l0,e,v-thick),P(l1,e,v-thick),P(l1,e,v),P(l0,e,v)],side,colour,type);face('trim',[P(l0,e,v-thick),P(l1,e,v-thick),P(l1,w-.1,v-thick+.1),P(l0,w-.1,v-thick+.1)],down,colour,type)}}
// a window with small panes and green shutters over its lower half, on a wall
function sash(g,a,y,w,h,shut=true,nx=Math.max(2,Math.round(w/.27)),ny=Math.round(h/.36)){
 let [x,z]=g.at(a,0),[u,v]=wallNormal(g);opening(x,z,y,w,h,u,v,WHITE,{round:false,nxw:nx,nyw:ny,rim:.1,bar:0xf2efe6})
 if(shut)for(let s of [-1,1])box_('trim',g,a+s*(w/2+.36),-.07,y,.55,h*.5,.06,GREEN)}
const lamp=(g,a,y)=>{box_('trim',g,a,-.25,y,.26,.42,.26,DARK);bar(at3(g,a,0,y+.55),at3(g,a,-.25,y+.45),.05,DARK)}

// ---------------------------------------------------------------- the manor house
// a along the front from its north end, b into the house. Heights are above the stoep
const M=grid(3115.2,12755.1,.653,.758),LONG=32.5,DEEP=14,EAVES=4.8,RIDGE=6.4,STOEP=3.4
let floor=null,tread=null
const base=()=>{if(floor===null){let g=[[0,-4],[8,-4],[16,-4],[24,-4],[32,-4]].map(q=>townGnd(...M.at(...q)));floor=Math.max(g.reduce((a,b)=>a+b)/5+.55,Math.max(...g)+.3);tread=(floor-g[2])/5}return floor}
const END=[[7.05,-2.5],[7.05,6.2],[7.3,6.45],[7.3,7.1],[6.6,7.35],[5.6,7.6],[4.8,8.3],[4,9.3],[3.3,10],[2.8,10.5],[2.65,11],[2.2,11.35],[1.5,11.5],[1.5,12.3],...dome(1.5,12.3,.55)]
const small=k=>END.map(([w,y])=>y<0?[3.55,y]:[w*.5,4.9+(y-6.2)*k]) // the same gable on a wing half as wide
const FRONT=[[4.35,4.8],[4.35,5.6],[4.3,6.2],[4.1,6.8],[3.7,7.2],[3.2,7.45],[2.45,7.6],[2.4,10],[2.65,10.05],[2.65,10.35],[2.45,10.36],...dome(2.45,10.36,1.15)]
function manor(){level(base())
 // the long house and its two wings at the back
 mass(M,0,LONG,0,DEEP,-2.5,EAVES,WHITE,{top:null,sides:[0,1]});mass(M,0,7.1,DEEP,20.8,-2.5,EAVES,WHITE,{top:null,sides:[2,3]});mass(M,25.4,LONG,DEEP,28,-2.5,EAVES,WHITE,{top:null,sides:[2,3]})
 roof(M,.45,LONG-.45,0,DEEP,EAVES,RIDGE,THATCH,18)
 roof(M,0,7.1,7,20.4,EAVES,3.3,THATCH,18,{along:'b'});roof(M,25.4,LONG,7,27.6,EAVES,3.3,THATCH,18,{along:'b'})
 box_('trim',M,LONG/2,DEEP/2,EAVES+RIDGE-.12,LONG-.9,.28,.6,0xd9d4c6) // the ridge, plastered
 curved(look(M,0,DEEP/2,2),END,.45);curved(look(M,LONG,DEEP/2,3),END,.45);curved(look(M,3.55,20.8,1),small(.62),.4);curved(look(M,28.95,28,1),small(.62),.4)
 // the gable over the front door
 let g=look(M,15.9,0,0);curved(g,FRONT,.5);for(let y of [7.55,10.05])ledge(...g.at(0,0),y>8?5.2:5.4,...wallNormal(g),y,.2,.16,0xfaf8f2)
 {let w=[2.4,4.35];face('shell',[at3(g,-w[0],.5,7.6),at3(g,w[0],.5,7.6),at3(g,w[0],4,8.4),at3(g,-w[0],4,8.4)],up,THATCH,18)}
 for(let a of [5.2,9.4,22.5,26.7])sash(look(M,a,0,0),0,.6,1.35,2.5);for(let a of [13.3,18.6])sash(look(M,a,0,0),0,.6,.6,2.5,false)
 sash(g,0,5.2,1.35,2)
 // the front door between its lamps
 {let [x,z]=g.at(0,0),[u,v]=wallNormal(g);opening(x,z,0,2.4,3.3,u,v,WHITE,{round:false,nxw:6,nyw:6,rim:.22,bar:GREEN});box_('trim',g,0,-.1,0,1.5,2.35,.08,GREEN);box_('trim',g,0,-.15,0,.05,2.35,.05,0x234531)
  for(let s of [-1,1])box_('trim',g,s*1.5,-.1,0,.3,3.55,.2,WHITE);box_('trim',g,0,-.16,3.5,3.7,.22,.34,0xfaf8f2);face('trim',[at3(g,-1.7,-.12,3.72),at3(g,1.7,-.12,3.72),at3(g,.9,-.12,4.45),at3(g,0,-.12,4.75),at3(g,-.9,-.12,4.45)],ahead(g,-1),SHADE)
  for(let s of [-1,1])lamp(g,s*2.1,2.2)
  opening(x,z,8.75,.85,1.35,u,v,WHITE,{round:true,glass:false,rim:.12,dark:0x9f9a8c});let [X,Z]=g.at(0,-.16);turned('trim',X,Z,[[.17,8.8],[.2,9.1],[.13,9.35],[.16,9.6],[.07,9.75],[.1,9.85],[.02,10]],6,0xf6f3ea)}
 // the ends and the back
 for(let [a,b,side] of [[0,3.2,2],[0,10.8,2],[LONG,3.2,3],[LONG,10.8,3]])sash(look(M,a,b,side),0,.6,1.35,2.5)
 for(let [a,side] of [[0,2],[LONG,3]])sash(look(M,a,DEEP/2,side),0,5.6,1.1,1.7);for(let a of [10.4,14.4,19,23])sash(look(M,a,DEEP,1),0,.9,1.2,2.2)
 sash(look(M,3.55,20.8,1),0,.7,1.2,2.2);sash(look(M,28.95,28,1),0,.7,1.2,2.2);for(let b of [17.4])sash(look(M,0,b,2),0,.8,1.1,2);for(let b of [17,21,25])sash(look(M,LONG,b,3),0,.8,1.1,2)}
const STEPS=[13.4,18.4],flight=()=>{for(let i=0;i<4;i++)box_('trim',M,(STEPS[0]+STEPS[1])/2,-STOEP-.18-i*.34,-1.4,STEPS[1]-STEPS[0]+i*.2,1.4-tread*(i+1),.36,0xa39a8a)}
function stoep(){level(base())
 let R=.62,c=0x8c4e3c,Q=(a,b,y)=>at3(M,a,b,y);face('trim',[Q(-.2,-STOEP,0),Q(LONG+.2,-STOEP,0),Q(LONG+.2,0,0),Q(-.2,0,0)],up,c,20,[1,1,1,1])
 // its sides go down into the ground, which falls away to the south
 let foot=(a,b)=>Q(a,b,townGnd(...M.at(a,b))-base()-.35),A=-.2,B=LONG+.2,mid=[A,8,16,24,B]
 for(let i=1;i<mid.length;i++)face('trim',[foot(mid[i-1],-STOEP),foot(mid[i],-STOEP),Q(mid[i],-STOEP,0),Q(mid[i-1],-STOEP,0)],ahead(M,-1),SHADE)
 for(let [a,s] of [[A,-1],[B,1]])face('trim',[foot(a,-STOEP),foot(a,0),Q(a,0,0),Q(a,-STOEP,0)],aside(M,s),SHADE)
 // a seat of white plaster closes each end
 for(let a of [.15,LONG-.15]){box_('trim',M,a,-STOEP/2,0,R,1.05,STOEP,WHITE);stop(M,a,-STOEP+.2,a,-.2,.3);for(let b of [-STOEP+.25,-.3])box_('trim',M,a,b,1.05,R+.12,.3,.5,WHITE)}
 flight()
 for(let a of [7.3,24.6]){box_('trim',M,a,-.45,.42,1.9,.07,.45,GREEN);box_('trim',M,a,-.22,.5,1.9,.5,.06,GREEN);for(let s of [-.8,.8])box_('trim',M,a+s,-.42,0,.08,.45,.4,GREEN);stop(M,a-.8,-.4,a+.8,-.4,.25)}
 for(let a of [4,11.3,20.5,28.4]){box_('trim',M,a,-STOEP+.5,0,.5,.45,.5,WHITE);let [x,z]=M.at(a,-STOEP+.5);shape(shrub,new T.Color(0xa9c07a),x,base()-townGnd(x,z)+.85,z,.9,.9,.9,0,a)}}
{let q=[[-.2,-STOEP-1.6],[LONG+.2,-STOEP-1.6],[LONG+.2,0],[-.2,0]].map(v=>M.at(...v)),xs=q.map(v=>v[0]),zs=q.map(v=>v[1])
 ;(CITY.shelves??=[]).push([Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs),(x,z)=>{let [a,b]=M.back(x,z);if(a<-.12||a>LONG+.12||b>0)return NaN;if(b>-STOEP+.05)return base();if(a<STEPS[0]||a>STEPS[1])return NaN;let i=Math.floor((-STOEP-b)/.34);return i>3?NaN:base()-tread*(i+1)}])}

// ---------------------------------------------------------------- the Cloete Cellar
const C=grid(3054.6,12792.8,.642,.767),WIDE=50.6,TALL=7.3
let cellarFloor=null
const under=()=>cellarFloor??=Math.max(...[[2,-1],[14,-1],[26,-1],[38,-1],[49,-1]].map(q=>townGnd(...C.at(...q))))+.08
function cellar(){level(under())
 mass(C,0,WIDE,0,8,-3,TALL,WHITE,{top:0xd9d7cf});mass(C,22.4,28.9,8,15.3,-3,5.4,WHITE,{top:0xcfccc2,sides:[1,2,3]})
 let g=look(C,26.6,0,0),[x,z]=g.at(0,0),[u,v]=wallNormal(g);ledge(...look(C,WIDE/2,0,0).at(0,0),WIDE,u,v,TALL-.35,.22,.2,0xfaf8f2)
 // the pediment with its relief
 face('shell',[at3(g,-5.2,-.12,TALL-.15),at3(g,5.2,-.12,TALL-.15),at3(g,0,-.12,9.2)],ahead(g,-1),WHITE);face('shell',[at3(g,-5.2,.35,TALL-.15),at3(g,5.2,.35,TALL-.15),at3(g,0,.35,9.2)],ahead(g,1),WHITE)
 for(let s of [-1,1]){face('shell',[at3(g,s*5.45,-.3,TALL-.1),at3(g,s*5.45,.45,TALL-.1),at3(g,0,.45,9.35),at3(g,0,-.3,9.35)],[g.ux*s*.35,1,g.uz*s*.35],0xfaf8f2);bar(at3(g,s*5.4,-.2,TALL-.05),at3(g,0,-.2,9.28),.2,0xfaf8f2)}
 for(let [a,y,w,h] of [[0,7.75,1.1,1],[-1.3,7.6,1.2,.7],[1.3,7.6,1.2,.7],[-2.5,7.45,1,.45],[2.5,7.45,1,.45]]){let P=(t,o)=>at3(g,a+w/2*Math.cos(t),-.14-o,y+h/2+h/2*Math.sin(t));face('trim',Array.from({length:8},(_,i)=>P(i*PI/4,.03)),ahead(g,-1),0xd8d3c4)}
 // the door with its green leaves, and the small windows between brick
 opening(x,z,0,2.1,3.2,u,v,0xfaf8f2,{round:true,glass:false,rim:.24,dark:GREEN});box_('trim',g,0,-.13,0,.06,2.9,.04,0x234531)
 for(let a of [5.1,9.4,13.5,18,22.75,30.7,35.4,39.7,43.9,47.6]){let w=look(C,a,0,0),[X,Z]=w.at(0,0);opening(X,Z,1,.9,1.35,u,v,0xb96f45,{round:true,nxw:3,nyw:4,rim:.2,bar:0xe9e2cf});for(let s of [-1,1])box_('trim',w,s*.9,-.08,1,.42,.75,.06,GREEN)}
 for(let a of [22.6,30.6]){let w=look(C,a,0,0),[X,Z]=w.at(0,0);opening(X,Z,4.9,.8,.95,u,v,0xfaf8f2,{round:false,nxw:2,nyw:2,rim:.1});for(let s of [-1,1])box_('trim',w,s*.68,-.08,4.9,.42,.95,.06,GREEN)}
 for(let [a,b,side] of [[0,4,2],[WIDE,4,3]]){let w=look(C,a,b,side),[X,Z]=w.at(0,0);opening(X,Z,0,1.6,2.6,...wallNormal(w),0xfaf8f2,{round:true,glass:false,rim:.18,dark:GREEN})}
 for(let a of [6,12,18,33,39,45]){let w=look(C,a,8,1),[X,Z]=w.at(0,0);opening(X,Z,1.2,.9,1.2,...wallNormal(w),0xfaf8f2,{round:false,nxw:3,nyw:3,rim:.1})}}

// ---------------------------------------------------------------- the ponds: an edge of stone all round
const PONDS=[[[3089.9,12801.1],[3109.8,12823.1],[3113.6,12819.7],[3093.8,12797.6]],[[3066.9,12773.3],[3077.6,12786.4],[3081,12783],[3085.9,12796.6],[3090,12793.3],[3071,12770]]]
for(let p of [PONDS[0],[[3066.9,12773.3],[3085.9,12796.6],[3090,12793.3],[3071,12770]]])p.forEach((a,i)=>{let b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1]);add((a[0]+b[0])/2,(a[1]+b[1])/2,l/2+1,()=>{let n=Math.max(1,Math.round(l/3.4));for(let k=0;k<n;k++){let t=(k+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,f=grid(x,z,b[0]-a[0],b[1]-a[1]);level(gnd(x,z));box_('trim',f,0,0,-.4,l/n+.35,.62,.5,STONE,25)}
 furniture.push([...a,...b,.25,false])})})

// ---------------------------------------------------------------- the cellars and the restaurant behind
const metal=(f,a0,a1,b0,b1,y,h,colour)=>{let m=(a0+a1)/2;for(let s of [-1,1])face('shell',[at3(f,m+s*(a1-a0)/2,b0-.4,y),at3(f,m+s*(a1-a0)/2,b1+.4,y),at3(f,m,b1+.4,y+h),at3(f,m,b0-.4,y+h)],[f.ux*s*h,(a1-a0)/2,f.uz*s*h],colour,21);for(let [b,s] of [[b0,-1],[b1,1]])face('shell',[at3(f,a0,b,y-.02),at3(f,a1,b,y-.02),at3(f,m,b,y+h)],ahead(f,s),WHITE)}
const TASTING=grid(3028.9,12736.1,.667,.745),NEW=grid(3018,12666.3,.6545,.756)
const lowest=(f,a,b)=>Math.max(...[[0,0],[a,0],[a,b],[0,b]].map(q=>townGnd(...f.at(...q))))
function tasting(){level(lowest(TASTING,29.8,46)-.6);mass(TASTING,0,29.8,0,46.5,-3,3.9,WHITE,{top:null});for(let i=0;i<3;i++)metal(TASTING,i*9.93,(i+1)*9.93,0,46.5,3.9,2.6,0xa9adac)
 for(let [side,n,l,at] of [[2,9,46.5,t=>[0,t]],[3,9,46.5,t=>[29.8,t]],[0,6,29.8,t=>[t,0]]])for(let i=0;i<n;i++){let w=look(TASTING,...at((i+.5)*l/n),side),[X,Z]=w.at(0,0);opening(X,Z,.6,2.2,2.5,...wallNormal(w),WHITE,{round:false,nxw:4,nyw:3,rim:.1,bar:0x3b4a40})}}
function newCellar(){level(lowest(NEW,62,31.6)-.8);mass(NEW,0,62,0,31.6,-4,6.2,0xe9e5da,{top:null});hip(NEW,-.8,62.8,-.8,32.4,6.1,6.2,0x55585a,11,16,16);mass(NEW,18,44,13.4,18.2,10.4,12.3,0x3d4042,{top:null,sides:[0,1,2,3]});hip(NEW,17,45,12.4,19.2,12.2,1.4,0x55585a,11,3,3)
 for(let i=0;i<9;i++){let w=look(NEW,(i+.5)*62/9,0,0),[X,Z]=w.at(0,0);opening(X,Z,1.2,2.6,2.8,...wallNormal(w),0xf6f3ea,{round:false,nxw:3,nyw:3,rim:.12,bar:0x3a3d3e})}}

// ---------------------------------------------------------------- garden walls, white and low, with a pier at each end
const WALLS=[[[3093.9,12736.7],[3087.4,12729.9]],[[3095,12737.9],[3109.9,12754.8]],[[3138.3,12776.3],[3200.6,12723.4]],[[3203.7,12720.5],[3278.5,12657.7]]]
let kit=null
for(let [a,b] of WALLS){let l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/14));for(let i=0;i<n;i++){let P=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],p=P(i/n),q=P((i+1)/n)
 add((p[0]+q[0])/2,(p[1]+q[1])/2,l/n/2+1,()=>{kit??=CITY.kit([0,0],[1,0]);kit.stretch(p,q,'wall',{h:1.15,t:.34,col:WHITE,cap:WHITE});kit.pillar(...p,1.5,WHITE,.55);if(i===n-1)kit.pillar(...q,1.5,WHITE,.55)})}}

// ---------------------------------------------------------------- the oaks: two rows beside the avenue that leads to the house, and those round the squares
const TREES=[],row=(a,b,every,h,w,s)=>{let l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/every);for(let i=0;i<=n;i++){let k=hash(a[0]+i*3.1,a[1]+s);TREES.push([a[0]+(b[0]-a[0])*i/n+(k-.5)*1.2,a[1]+(b[1]-a[1])*i/n+(hash(k,i)-.5)*1.2,h*(.85+.3*k),w*(.85+.3*hash(i,k))])}}
row([3155.5,12752.5],[3282,12642],11,12,12,1);row([3147,12742.6],[3272,12630],11,12,12,2)
row([3101,12790],[3121,12812],10.5,11,11,3);row([3059,12778],[3078,12801],11,10,10,4)

const mine=(x,z,i,j)=>Math.floor(x/500)===i&&Math.floor(z/500)===j,mid=b=>b[2].reduce(([x,z],q)=>[x+q[0]/b[2].length,z+q[1]/b[2].length],[0,0])
const HAND={'Groot Constantia Manor House':manor,'Cloete Cellar':cellar}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='constantia'||i<5||i>6||j!==25)return
 for(let b of data.B){let [x,z]=mid(b),draw=HAND[b[3]]||(hypot(x-3018,z-12765)<16&&b[1]>1000?tasting:hypot(x-3026,z-12700)<16&&b[1]>1000?newCellar:null)
  if(draw){b[0]=2;b[3]='';b[5]='yes';b.paint=WHITE;b.draw=()=>{try{draw()}finally{level(0)}};b.route=true;let p=b[2];b.carWalls=p.map((q,k)=>[q,p[(k+1)%p.length]])}
  else if(x>2930&&x<3420&&z>12500&&z<13070){b[0]=1;b.wall=b.paint=WHITE;b.roof=0x5a4d3f;b.front={look:'house',brick:false,kind:4}}}
 let clear=([x,z],r)=>TREES.every(t=>hypot(t[0]-x,t[1]-z)>r)
 let open=(x,z)=>{let [a,b]=M.back(x,z);return a>-6&&a<LONG+4&&b>-27&&b<1} // nothing grows on the square before the house
 data.trees=(data.trees||[]).filter(t=>clear(t,5.5)&&!open(t[0],t[1]));for(let [x,z,h,w] of TREES)if(mine(x,z,i,j)&&!data.B.some(b=>inside(x,z,b[2])))data.trees.push([x,z,0,h,w])
 {let [x,z]=M.at(LONG/2,-STOEP/2);if(mine(x,z,i,j))(data.local??=[]).push([x,z,LONG/2+3,()=>{try{stoep()}finally{level(0)}}])}
 for(let [x,z,r,fn] of PIECES)if(mine(x,z,i,j))(data.local??=[]).push([x,z,r,fn])})
})()
