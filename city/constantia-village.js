'use strict'
// Constantia Village by hand, the shopping centre on Spaanschemat River Road: the mall with its arcade of white arches and low
// roofs on posts under a skirt of green sheets, the second building across the car park, a cluster of gabled houses round a
// court with a covered street through it, the petrol station beside that, the older building with its two long wings, and what
// stands between them: bays, trees, the white walls along the roads and the way in. Outlines and lanes are from OpenStreetMap;
// roofs were traced by eye off aerial pictures and fronts, heights and colours off Street View. The floors follow the ground.
// Names are plain lettering and not signs of the shops. Loaded after city/constantia-east-kit.js.
;(()=>{
const {grid,ahead,aside,face,glazed,box_,bar,hip,level,flat,words,turned}=CITY.mason,kit=CITY.houseKit,{rect,floor}=kit,up=[0,1,0],down=[0,-1,0],FLAT=[1,1,1,1]
const WHITE=0xf1eee6,TRIM=0xfbf9f3,GREEN=0x5d8b70,LOW=0x86ac92,PALE=0xd3d6d4,BEIGE=0xdbd6ca,DARK=0x33393b,POST=0x3a4140,PLINTH=0x8f918e,PAVE=0xa07c68,GREY=0x9fa5a6,GLASS=0x7fa9b4,SHEET=0xcfe0e0
const mix=(a,b,t)=>a+(b-a)*t,PIECES=[],add=(x,z,r,fn)=>PIECES.push([x,z,r,()=>{try{fn()}finally{level(0)}}]),stop=(x,z,r)=>furniture.push([x,z,x,z,r,false])

// ================================================================ the mall
// a runs along the north front from the bend near its west end, b into the building
const N=grid(5430.3,11711.7,161.1,17.2),n=(a,b)=>N.at(a,b)
const WALK=3.2,HEAD=2.95,TOP=7.2 // how deep the arcade is, the edge of its low roof, and the top of the green skirt over the pavement
// One side: from p to q along the edge of the pavement under the roof, with b into the building. The floor follows the ground
function side(p,q){
 let l=hypot(q[0]-p[0],q[1]-p[1]),f=grid(p[0],p[1],q[0]-p[0],q[1]-p[1]),m=Math.max(1,Math.round(l/6)),G=null
 let low=a=>{G??=Array.from({length:m+1},(_,i)=>Math.max(townGnd(...f.at(l*i/m,-.6)),townGnd(...f.at(l*i/m,2)))+.07);let t=clamp(a/l,0,1)*m,i=Math.min(m-1,Math.floor(t));return mix(G[i],G[i+1],t-i)}
 let Q=(a,b,y)=>{let [x,z]=f.at(a,b);return [x,low(a)+y,z]},OUT=ahead(f,-1)
 return {f,l,low,Q,OUT,part:(kind,p,out,c,t=8,win)=>face(kind,p.map(v=>Q(...v)),out,c,t,win),box:(a,b,y,w,h,d,c,t=8,kind='trim')=>{level(low(a));box_(kind,f,a,b,y,w,h,d,c,t);level(0)}}}
// the wall behind the arcade with its shop windows, and the pavement
function shops(S,a0,a1,glass=.7,h0=0,h1=0){
 let m=Math.max(1,Math.round((a1-a0)/4.4));for(let i=0;i<m;i++){let u=mix(a0+h0,a1-h1,i/m),v=mix(a0+h0,a1-h1,(i+1)/m),k=hash(u+S.l,v)
  S.part('shell',[[u,WALK,-1],[v,WALK,-1],[v,WALK,4.4],[u,WALK,4.4]],S.OUT,WHITE)
  if(k<glass)glazed('trim',[[u+.3,WALK-.06,.12],[v-.3,WALK-.06,.12],[v-.3,WALK-.06,2.85],[u+.3,WALK-.06,2.85]].map(q=>S.Q(...q)),S.OUT,3,2,DARK,.05)
  else if(k<glass+.12)S.box((u+v)/2,WALK-.05,.9,1.3,1.5,.08,DARK)}}
const slab=(S,a0,a1,b)=>{for(let m=Math.max(1,Math.round((a1-a0)/6)),i=0;i<m;i++){let u=mix(a0,a1,i/m),v=mix(a0,a1,(i+1)/m);S.part('trim',[[u,b,0],[v,b,0],[v,WALK,0],[u,WALK,0]],up,PAVE,20,FLAT);S.part('trim',[[u,b,-.5],[v,b,-.5],[v,b,0],[u,b,0]],S.OUT,PLINTH)}}
// a stretch of low green roof on dark posts. h0, h1: how much shorter it is at the wall, where two of them meet at a corner
function walkway(S,a0,a1,{glass,h0=0,h1=0,post=POST,wide=.16}={}){
 shops(S,a0,a1,glass,h0,h1);slab(S,a0,a1,.05)
 for(let m=Math.max(1,Math.round((a1-a0)/7)),i=0;i<m;i++){let u=mix(a0,a1,i/m),v=mix(a0,a1,(i+1)/m),U=mix(a0+h0,a1-h1,i/m),V=mix(a0+h0,a1-h1,(i+1)/m)
  S.part('shell',[[u,0,HEAD],[v,0,HEAD],[V,WALK,3.95],[U,WALK,3.95]],[S.OUT[0]*.3,1,S.OUT[2]*.3],LOW,21);S.part('trim',[[u,0,HEAD-.17],[v,0,HEAD-.17],[v,0,HEAD+.03],[u,0,HEAD+.03]],S.OUT,TRIM)}
 S.box((a0+a1)/2,.34,HEAD-.38,a1-a0-.1,.2,.14,post)
 for(let m=Math.max(1,Math.round((a1-a0)/4.3)),i=0;i<=m;i++){let a=mix(a0+.3,a1-.3,i/m);S.box(a,.34,-.3,wide,HEAD+.1,wide,post);S.box(a,.34,-.2,.4,.62,.4,PLINTH);stop(...S.f.at(a,.34),.2)}}
// A white front with a row of flat arches, that stands forward of the posts
function arches(S,a0,a1,count,{b=-1.1,top=4.5,glass}={}){
 let w=(a1-a0)/count,r=w/2-.5,foot=2.3,rise=.62;shops(S,a0,a1,glass);slab(S,a0,a1,b)
 for(let i=0;i<count;i++){let m=a0+(i+.5)*w,arc=Array.from({length:9},(_,k)=>{let t=k/4-1;return [m+r*t,b,foot+rise*(1-t*t)]}),wall=p=>S.part('shell',p,S.OUT,WHITE)
  wall([[m-w/2,b,-1],[m-r,b,-1],[m-r,b,top],[m-w/2,b,top]]);wall([[m+r,b,-1],[m+w/2,b,-1],[m+w/2,b,top],[m+r,b,top]])
  wall([[m-r,b,top],[m,b,top],...arc.slice(0,5).reverse()]);wall([[m+r,b,top],...arc.slice(4).reverse(),[m,b,top]])
  for(let k=0;k<8;k++){let [p,q]=[arc[k],arc[k+1]];S.part('trim',[[p[0],b-.07,p[2]],[q[0],b-.07,q[2]],[q[0],b-.07,q[2]+.2],[p[0],b-.07,p[2]+.2]],S.OUT,TRIM);S.part('trim',[[p[0],b,p[2]],[q[0],b,q[2]],[q[0],b+.45,q[2]],[p[0],b+.45,p[2]]],down,WHITE)}
  for(let s of [-1,1]){S.part('trim',[[m+s*r,b,0],[m+s*r,b+.45,0],[m+s*r,b+.45,foot],[m+s*r,b,foot]],aside(S.f,-s),WHITE);S.box(m+s*(r+.12),b-.03,foot-.12,.3,.2,.14,TRIM)}}
 for(let i=0;i<=count;i++){let a=mix(a0+.3,a1-.3,i/count);furniture.push([...S.f.at(a-.2,b+.2),...S.f.at(a+.2,b+.2),.3,false])}
 for(let [a,s] of [[a0,-1],[a1,1]])S.part('shell',[[a,b,-1],[a,WALK,-1],[a,WALK,top],[a,b,top]],aside(S.f,s),WHITE)
 S.part('shell',[[a0,b,top-.2],[a1,b,top-.2],[a1,WALK+.6,top-.2],[a0,WALK+.6,top-.2]],up,PALE,10);S.box((a0+a1)/2,b+.12,top,a1-a0+.25,.16,.46,TRIM,8,'shell')}
const NW=side([5381.6,11725.7],n(0,0)),N1=side(n(23.3,-1.6),n(77.3,-1.6)),BACK=side(n(77.3,.6),n(102,.6)),N2=side(n(102,-1.6),n(162.2,-1.6)),EAST=side(n(162.2,-1.6),[5586.2,11773.9])
const STEP=side(n(0,-.6),n(23.3,-.6)) // the wall behind the terrace with a roof of its own
// The skirt: each piece from the eaves to the top of the slope, in metres of N. A second pair of numbers after a corner sets it back
const SKIRT=[[[-30.2,55],[-46.1,21.7],[-34,25],[-25.5,46.5]],[[-46.1,21.7],[1,2.6],[-3,11.3],[-34,25]],[[1,2.6],[25,2.6],[30.5,11.6],[-3,11.3]],[[23.5,1.15],[77,1.15],[70.5,7.8],[30.5,7.6]],[[75.5,3.4],[103.5,3.4],[109.5,12.4],[70.5,11.8]],
 [[102,1.15],[159.1,1.15],[154.3,8.8],[109.5,8.4]],[[159.1,1.15],[159.1,45.3],[154.3,45.3],[154.3,8.8]],[[-24.7,52.6],[-30.2,55],[-25.5,46.5],[-19.5,44]],[[-19.4,66],[-24.7,52.6],[-19.5,44],[-13.5,57.5]],[[-4,60],[-19.4,66],[-13.5,57.5],[-5.5,53.5]]]
const TOPS=[[-34,25],[-3,11.3],[30.5,11.6],[30.5,7.6],[70.5,7.8],[70.5,11.8],[109.5,12.4],[109.5,8.4],[154.3,8.8],[154.3,46],[27,46],[22.5,47],[20.5,57.5],[-4,60],[-5.5,53.5],[-13.5,57.5],[-19.5,44],[-25.5,46.5]]
const HALL=[n(27,45.6),[5586.2,11773.9],[5582.3,11811.8],[5559.2,11809.4],[5556.2,11832],[5444.8,11819.4],[5447.7,11793.2],[5449.4,11778]] // the high plain box with the supermarkets
const PANELS=[[[5462.6,11762.9],[5456.9,11805.1],[5470.5,11806.6],[5475.2,11764.6]],[[5454.1,11762.4],[5451.4,11795.3],[5456.7,11795.6],[5460.6,11762.7]],[[5492.3,11766.5],[5486.6,11808.7],[5500.2,11810.1],[5505,11768.1]],[[5517.2,11814.2],[5465.3,11807.8],[5463.5,11816.7],[5516.6,11822.6]],[[5477.3,11764.7],[5471.6,11806.9],[5485.2,11808.3],[5489.9,11766.3]],
 [[5506.6,11768.9],[5500.9,11811],[5514.5,11812.5],[5519.3,11770.5]],[[5537.7,11772.9],[5532,11815.1],[5545.6,11816.5],[5550.3,11774.5]],[[5521.9,11770.5],[5516.2,11812.7],[5529.8,11814.2],[5534.5,11772.2]],[[5552.3,11776.2],[5549.5,11800],[5581.5,11804],[5584,11782]]]
const LEVEL=61.9 // the top of that box over the sea
function mall(){
 let base=q=>townGnd(...n(...q))+.07,H=new Map(),of=q=>H.get(q[0]+','+q[1])
 // the green sheets, with a white kerb along the top. What two pieces share lies at one height
 for(let [p,q,r,s] of SKIRT){let hp=base(p),hq=base(q);for(let [t,h] of [[s,hp],[r,hq]])if(of(t)===undefined)H.set(t[0]+','+t[1],h)
  let P=(t,h,y)=>{let [x,z]=n(...t);return [x,h+y,z]},A=n(...p),B=n(...q),l=hypot(B[0]-A[0],B[1]-A[1]),o=[(B[1]-A[1])/l,0,-(B[0]-A[0])/l],C=n(...r);if((C[0]-A[0])*o[0]+(C[1]-A[1])*o[2]>0)o=o.map(v=>-v)
  face('shell',[P(p,hp,4.2),P(q,hq,4.2),P(r,of(r),TOP),P(s,of(s),TOP)],[o[0]*.4,1,o[2]*.4],GREEN,21);face('trim',[P(p,hp,4.02),P(q,hq,4.02),P(q,hq,4.24),P(p,hp,4.24)],o,TRIM)
  face('shell',[P(s,of(s),TOP-.1),P(r,of(r),TOP-.1),P(r,of(r),TOP+.3),P(s,of(s),TOP+.3)],o,TRIM)
  let D=n(...s),k=.35,W=(t,h)=>[t[0]-o[0]*k,h+TOP+.3,t[1]-o[2]*k];face('shell',[P(s,of(s),TOP+.3),P(r,of(r),TOP+.3),W(C,of(r)),W(D,of(s))],up,TRIM);face('shell',[W(D,of(s)-.8),W(C,of(r)-.8),W(C,of(r)),W(D,of(s))],o.map(v=>-v),TRIM)}
 // where one piece stands forward of the next, its end is closed
 for(let [p,q] of [[[23.5,1.15],[30.5,7.6]],[[77,1.15],[70.5,7.8]],[[102,1.15],[109.5,8.4]]]){let hp=base(p),hq=of(q)??hp,[a,b]=n(...p),[c,d]=n(...q),s=p[0]<q[0]?-1:1;face('shell',[[a,hp+3.3,b],[c,hq+5.2,d],[c,hq+TOP,d],[a,hp+4.2,b]],aside(N,s),0x4d7a60)}
 flat(TOPS.map(q=>n(...q)),(x,z)=>{let k=TOPS.find(q=>{let [X,Z]=n(...q);return hypot(X-x,Z-z)<.01});return (of(k)??base(k))+TOP-.25},PALE)
 // walls without an arcade: the west end, the yard behind it and the last stretch of the east side
 let wall=(p,q,y=4.4,c=WHITE)=>{let l=hypot(q[0]-p[0],q[1]-p[1]);for(let m=Math.max(1,Math.round(l/8)),i=0;i<m;i++){let A=[mix(p[0],q[0],i/m),mix(p[1],q[1],i/m)],B=[mix(p[0],q[0],(i+1)/m),mix(p[1],q[1],(i+1)/m)],[a,b]=[townGnd(...A),townGnd(...B)];face('shell',[[A[0],a-1,A[1]],[B[0],b-1,B[1]],[B[0],b+y,B[1]],[A[0],a+y,A[1]]],[(q[1]-p[1])/l,0,-(q[0]-p[0])/l],c)}}
 for(let [p,q,y] of [[[-29.8,54.6],[-45.8,20]],[[-24.4,52.2],[-29.8,54.6]],[[-19,65.6],[-24.4,52.2]],[[-4,59.6],[-19,65.6]],[[20.5,57.5],[-4,60],TOP],[[22.5,47],[20.5,57.5],TOP],[[27,45.6],[22.5,47],TOP]])wall(n(...p),n(...q),y)
 // the hipped porch on the west side
 {let f=grid(...n(-39.6,40),.42*N.ux-.907*N.uz,.42*N.uz+.907*N.ux),g=townGnd(...n(-43,41))+.05;level(g);hip(f,-5,5,.2,7.6,3,2.2,GREEN,21);level(0);let k=kit(f,g);for(let [a,b] of [[-4.6,7.2],[4.6,7.2],[0,7.2],[-4.6,3.4],[4.6,3.4]]){k.box(a,b,-.4,.3,3.45,.3,WHITE);stop(...f.at(a,b),.2)}k.slab(-5,5,.2,7.6,.03,PAVE,20)}
 // the box behind
 HALL.forEach((p,i)=>{let q=HALL[(i+1)%HALL.length],l=hypot(q[0]-p[0],q[1]-p[1]),o=[(q[1]-p[1])/l,0,-(q[0]-p[0])/l],low=Math.min(townGnd(...p),townGnd(...q))-1.5
  face('shell',[[p[0],low,p[1]],[q[0],low,q[1]],[q[0],LEVEL,q[1]],[p[0],LEVEL,p[1]]],o,BEIGE);face('shell',[[p[0],LEVEL-.5,p[1]],[q[0],LEVEL-.5,q[1]],[q[0],LEVEL,q[1]],[p[0],LEVEL,p[1]]].map(([x,y,z])=>[x+o[0]*.06,y,z+o[2]*.06]),o,TRIM)
  let f=grid(p[0],p[1],q[0]-p[0],q[1]-p[1]);for(let a=6;a<l-3;a+=6.2){level(low);box_('trim',f,a,-.02,0,.1,LEVEL-.6-low,.08,0xc6c0b2);level(0)}})
 flat(HALL,LEVEL-.45,0xbfc3c2);for(let p of PANELS){flat(p,LEVEL-.15,0x2b3950);p.forEach((a,i)=>{let b=p[(i+1)%4],l=hypot(b[0]-a[0],b[1]-a[1]);face('shell',[[a[0],LEVEL-.5,a[1]],[b[0],LEVEL-.5,b[1]],[b[0],LEVEL-.15,b[1]],[a[0],LEVEL-.15,a[1]]],[(b[1]-a[1])/l*(kitTurn(p)),0,-(b[0]-a[0])/l*kitTurn(p)],0x8f9698)})}
 // doors of the yards: roller shutters, two of them with a truck's height
 for(let [p,q,t,w,h] of [[HALL[4],HALL[5],.18,4.4,4.2],[HALL[4],HALL[5],.34,4.4,4.2],[HALL[4],HALL[5],.62,3.6,3.4],[HALL[6],HALL[7],.5,3,3],[HALL[1],HALL[2],.8,3,3]]){let f=grid(...[0,1].map(i=>mix(p[i],q[i],t)),q[0]-p[0],q[1]-p[1]),k=kit(f,townGnd(...f.at(0,-1))+.05);k.box(0,-.04,0,w,h,.12,0x9aa2a4,12);k.box(0,-.08,h,w+.5,.3,.3,PLINTH)}
 // the arcade
 walkway(NW,.4,9.6);arches(NW,9.6,19.3,3);walkway(NW,19.3,27.9);arches(NW,27.9,36.6,3);walkway(NW,36.6,50.2,{glass:.5})
 shops(STEP,.2,23.3,.8);slab(STEP,.2,23.3,0)
 arches(N1,0,10,3);walkway(N1,10,21.4);walkway(N1,30,38.4,{glass:.2});arches(N1,38.4,48.6,3);walkway(N1,48.6,54,{glass:0});shops(N1,21.4,30,1);slab(N1,21.4,30,-.2)
 walkway(BACK,.2,24.6,{glass:1,post:0xe9e7e0,wide:.2})
 arches(N2,0,8.6,2);walkway(N2,8.6,11.6,{glass:0});shops(N2,11.6,20.4,1);slab(N2,11.6,20.4,-.2);walkway(N2,20.4,29,{glass:.3});arches(N2,29,36.4,2);walkway(N2,36.4,47);arches(N2,47,55.4,2);walkway(N2,55.4,60.2,{h1:3.2,glass:1})
 walkway(EAST,0,4.8,{h0:3.2,glass:1});arches(EAST,4.8,17,3);walkway(EAST,17,31.4,{glass:0})
 for(let u=31.4;u<45;u+=4.6)EAST.part('shell',[[u,WALK,-1],[Math.min(45.2,u+4.6),WALK,-1],[Math.min(45.2,u+4.6),WALK,4.4],[u,WALK,4.4]],EAST.OUT,WHITE)
 // the name of the shop on the corner, on a dark board over the low roof
 N2.box(41.7,WALK-.55,4.05,10,1.15,.16,DARK);level(N2.low(41.7));words('WOOLWORTHS',grid(...N2.f.at(41.7,WALK-.62),N2.f.ux,N2.f.uz),0,4.62,7.4,.7,'#f2f2ec');level(BACK.low(6));words('vida e caffè',grid(...BACK.f.at(7,.2),BACK.f.ux,BACK.f.uz),0,2.95,4.6,.5,'#b8322a');level(0)
 // panels for the sun on the sheets over the first arches
 for(let i=0;i<5;i++){let a=31+i*2.5,h=N1.low(8),Y=b=>h+4.3+(b-1.15)*.46;face('trim',[[a,2.6],[a+2.3,2.6],[a+2.3,6.6],[a,6.6]].map(([u,v])=>{let [x,z]=n(u,v);return [x,Y(v)+.12,z]}),up,0x2b3950,9)}
 terrace();for(let a of [49,118.2])porch(a)}
const kitTurn=p=>area2(p)>0?1:-1
// the terrace at the bend, under a hipped roof of its own on posts, with boxes of leaves between them
function terrace(){
 let g=floor(N,-1,23,-11,0);level(g);hip(N,-1.4,23.4,-11.2,.8,3.05,2.7,GREEN,21);level(0);let k=kit(N,g);k.slab(-1,23,-10.8,.6,.02,PAVE,20)
 for(let [a,b] of [...[0,5.5,11,16.5,22].map(a=>[a,-10.4]),[0,-5.6],[22,-5.6],[0,-1],[22,-1]]){k.box(a,b,-.4,.17,3.45,.17,POST);k.box(a,b,-.3,.44,.9,.44,PLINTH);stop(...N.at(a,b),.24)}
 for(let [a0,b0,a1,b1] of [[-.1,-10.4,22.1,-10.4],[0,-10.4,0,-.6],[22,-10.4,22,-.6]]){let h=b=>g+2.78;bar([...[N.at(a0,b0)[0],h(),N.at(a0,b0)[1]]],[N.at(a1,b1)[0],h(),N.at(a1,b1)[1]],.18,POST)}
 for(let i=0;i<4;i++){let a=2.75+i*5.5;k.box(a,-10.4,0,4,.62,.5,0x55584f);for(let j=0;j<5;j++)leaf(...N.at(a-1.6+j*.8,-10.4),g+.95,.95,.8,.8)}
 for(let i=0;i<6;i++)table(...N.at(3+(i%3)*8,-7.4+(i>2?4:0)),g)}
const leaf=(x,z,y,w,h,q)=>shape(shrub,new T.Color(0x9dbb74).multiplyScalar(.72+.36*hash(x,z)),x,y-townGnd(x,z),z,w,h,w*q,0,x*7)
function table(x,z,g,shade){level(g);turned('trim',x,z,[[.42,.7],[.42,.75],[.02,.75]],8,0x5a4838);turned('trim',x,z,[[.05,0],[.05,.7]],5,DARK)
 for(let i=0;i<4;i++){let t=i*PI/2+hash(x,z),f=grid(x+.78*cos(t),z+.78*sin(t),-sin(t),cos(t));box_('trim',f,0,0,0,.4,.44,.4,0x7c6a56);box_('trim',f,0,-.19,.44,.4,.42,.05,0x7c6a56)}
 if(shade){turned('trim',x,z,[[.04,.7],[.04,2.6]],6,0xd9d6cc);turned('shell',x,z,[[1.95,2.25],[.04,3]],4,shade,9,PI/4+hash(z,x)*.2)}level(0);stop(x,z,.5)}
// A way in: a white gable with steps on two piers, before a small roof on posts
function porch(a){
 let f=grid(...n(a,-8),N.ux,N.uz),g=floor(f,-3.7,3.7,0,3),k=kit(f,g),F=k.on(0,0,0);k.slab(-3.7,3.7,-.2,6.6,.02,PAVE,20)
 for(let s of [-1,1]){k.box(s*2.95,.4,-.6,1.6,5.7,.8,WHITE,8,'shell');k.box(s*2.95,.4,-.6,1.76,1.55,.96,PLINTH);k.box(s*2.95,.4,5.1,1.95,.2,1.1,TRIM,8,'shell');k.box(s*2.95,.4,5.3,1.6,.22,.8,TRIM);furniture.push([...f.at(s*2.5,.4),...f.at(s*3.4,.4),.42,false])
  for(let b of [3.6,6.4]){k.box(s*3.4,b,-.3,.2,3.7,.2,POST);k.box(s*3.4,b,-.3,.5,1,.5,PLINTH);stop(...f.at(s*3.4,b),.27)}
  k.at('trim',[[s*2.15,-.06,5.25],[s*2.15,.86,5.25],[s*1,.86,6.55],[s*1,-.06,6.55]],[f.ux*s,1,f.uz*s],TRIM)}
 for(let [b,s] of [[0,-1],[.8,1]])k.at('shell',[[-2.2,b,3.1],[2.2,b,3.1],[2.2,b,5.2],[1,b,6.5],[-1,b,6.5],[-2.2,b,5.2]],ahead(f,s),WHITE)
 k.at('shell',[[-2.2,0,3.1],[2.2,0,3.1],[2.2,.8,3.1],[-2.2,.8,3.1]],down,WHITE);k.box(0,.4,6.5,2,.5,.8,WHITE,8,'shell');k.box(0,.4,7,2.3,.16,1,TRIM,8,'shell');k.box(0,.4,7.16,.6,.3,.5,TRIM)
 level(g);hip(f,-3.9,3.9,.8,9.2,3.3,1.7,GREEN,21);level(0);k.box(0,3.5,3.12,7.4,.2,5.6,0x6d7472)
 F.text('CONSTANTIA',0,4.95,3.3,.46,'#3b4145');F.text('VILLAGE',0,4.38,2.2,.46,'#3b4145')}

// ================================================================ the second building: gabled houses along and across a grid turned by 45 degrees
// a runs southeast from its west corner, b southwest, towards the petrol station
const E=grid(5559,11591,.714,.7),e=(a,b)=>E.at(a,b),SLOPED=grid(...e(22,-33.6),.714*.9925+.7*.122,.7*.9925-.714*.122) // the longest roof lies a little askew
// a0, a1, b0, b1, which way the ridge runs, height of the eaves and how much the roof rises
const HOUSES=[[3,13.5,-13.5,0,'b',4.6,4],[22,46,-13.5,-1.2,'a',4.4,4],[3,13,-35.5,-21.5,'b',4.6,3.8],[1,18.5,-48,-39.5,'a',4.6,3.4],[46.5,71,-16,-6.8,'a',4.8,3.8],[52.5,71,-32.6,-23,'a',4.8,3.8],[26.5,57,-69,-50.8,'a',3.7,3.7],[63,72,.4,10,'b',4.2,3.4],[4.5,12.5,-56.5,-49.4,'a',3.4,2.2],[29.5,40,-50.6,-40,'b',4,3]]
const FLATS=[[13.5,22,-13.5,-1.4,4.4],[13,22,-39,-22.5,4.3],[18.5,26.5,-57,-48,4],[19,29.5,-48,-41,3.8],[55,71,-6.8,-.4,3.9],[64.5,71,-44.6,-35.4,4.2],[62.5,71,12,18,3.2]]
const TEAL=[[46.5,55,-6.8,-1.6,3.7],[41,64.5,-50.4,-41.5,3.9],[28,45,-30.4,-27.2,3.4]] // glass roofs between them
const spanOf=([a0,a1,b0,b1])=>[a0,a1,b0,b1]
const FAN=[...HOUSES.map(spanOf),...FLATS.map(spanOf),...TEAL.map(spanOf)].flatMap(r=>rect(E,...r)).concat(rect(SLOPED,0,43,-6.8,5.6))
// a narrow gable on two piers at an end of the covered street; it faces along a, or against it
function gate(k,a,b,s,h=6.1){
 let F=k.on(a,b,s>0?3:2);for(let r of [-1,1]){F.box(r*2,-.6,1.5,4.6,.6,WHITE,8,-.3,'shell');F.box(r*2,-.6,1.62,1.45,.76,PLINTH,8,-.38);F.box(r*2.1,3.9,1.75,.42,.84,TRIM,8,-.42,'shell')
  let [x,z]=[F.Q(r*2,0,0)[0],F.Q(r*2,0,0)[2]];stop(x,z,.75)}
 for(let [o,d] of [[.3,1],[-.3,-1]])F.part('shell',[[-2.8,o,2.95],[2.8,o,2.95],[2.8,o,4.1],[.7,o,h],[-.7,o,h],[-2.8,o,4.1]],F.n.map(v=>v*d),WHITE)
 for(let r of [-1,1])F.part('shell',[[r*2.95,.4,4.1],[r*2.95,-.4,4.1],[r*.7,-.4,h+.06],[r*.7,.4,h+.06]],[-F.n[2]*r*-1,1,F.n[0]*r*-1],TRIM)
 F.box(0,h,1.7,.5,.8,TRIM,8,-.4,'shell');F.box(0,h+.5,.5,.28,.4,TRIM,8,-.2);F.part('trim',[[-2.8,.3,2.95],[2.8,.3,2.95],[2.8,-.3,2.95],[-2.8,-.3,2.95]],down,WHITE)}
function cluster(){
 let K=new Map(),at=r=>{let q=r.slice(0,4).join();if(!K.has(q))K.set(q,kit(E,floor(E,...r.slice(0,4))));return K.get(q)}
 for(let r of HOUSES){let [a0,a1,b0,b1,way,eave,rise]=r,o={eave,rise,roof:GREEN,wall:WHITE};way==='a'?at(r).barn(a0,a1,b0,b1,o):at(r).barnB(a0,a1,b0,b1,o)}
 for(let r of FLATS){let [a0,a1,b0,b1,h]=r;at(r).block(a0,a1,b0,b1,h,{top:0xe3e3df})}
 for(let r of TEAL){let [a0,a1,b0,b1,h]=r,k=at(r);for(let [b,s] of [[b0,-1],[b1,1]])k.wallA(b,a0,a1,-1.5,h,s);for(let [a,s] of [[a0,-1],[a1,1]])k.wallB(a,b0,b1,-1.5,h,s)
  let m=(b0+b1)/2;for(let [b,s] of [[b0,-1],[b1,1]])k.at('shell',[[a0,b,h],[a1,b,h],[a1,m,h+.9],[a0,m,h+.9]],ahead(E,s).map((v,i)=>i===1?3:v),GLASS,21);for(let [a,s] of [[a0,-1],[a1,1]])k.at('shell',[[a,b0,h],[a,b1,h],[a,m,h+.9]],aside(E,s),WHITE)}
 let L=kit(SLOPED,floor(SLOPED,0,43,-6.8,5.6));L.barn(0,43,-6.8,5.6,{eave:4.4,rise:4.2,roof:GREEN})
 // the covered street from one car park to the other: a low roof with a long lantern of glass, and a gable at each end
 for(let [a0,a1,b0,b1,g] of [[.6,48,-21.4,-14.2,floor(E,0,20,-21,-15)],[48,71.6,-22.9,-16.1,floor(E,50,72,-22,-17)]]){let k=kit(E,g),m=(b0+b1)/2
  for(let [b,s] of [[b0,-1],[b1,1]])k.at('shell',[[a0,b,3.5],[a1,b,3.5],[a1,m,4.4],[a0,m,4.4]],ahead(E,s).map((v,i)=>i===1?3:v),GREEN,21)
  k.at('shell',[[a0+3,m-.75,4.75],[a1-3,m-.75,4.75],[a1-3,m+.75,4.75],[a0+3,m+.75,4.75]],up,SHEET);for(let s of [-1,1])k.wallA(m+s*.75,a0+3,a1-3,4,4.75,s,TRIM)
  k.slab(a0,a1,b0,b1,.02,PAVE,20);for(let a=a0+3.4;a<a1-1;a+=4.4)for(let b of [b0+.25,b1-.25])k.box(a,b,-.2,.18,3.7,.18,POST)}
 let W=kit(E,floor(E,0,3,-21,-15)),S=kit(E,floor(E,70,74,-22,-17));gate(W,.4,-17.8,-1);gate(S,71.8,-19.5,1)
 // towards the southeast: two broad gables on both sides of that way in, with tall windows and a loft window
 {let k=at(HOUSES[4]),F=k.on(71,-11.4,3);for(let u of [-3,0,3])F.sash(u,2,.85,3.1,5,5);F.sash(0,1.1,5.7,7,3,3);F.text('BENNETTS',0,7.55,2.9,.46,'#4a5054');F.stoep(-4.6,4.6,3.2,4,3.2,{roof:0xc3c9c8,every:3.1})
  k=at(HOUSES[5]);F=k.on(71,-27.8,3);for(let u of [-3.1,0,3.1])F.sash(u,2,.85,3.1,5,5);F.sash(0,1.1,5.7,7,3,3);F.box(0,3.6,8.4,.5,.1,DARK)
  F=at(FLATS[5]).on(71,-40,3);F.sash(-1.7,1.7,.9,2.9,4,4);F.sash(1.6,1.7,.9,2.9,4,4)
  k=at(HOUSES[7]);F=k.on(72,5.2,3);for(let u of [-3,0,3])F.sash(u,1.5,.9,2.9,3,4);F=k.on(67.5,10,1);F.sash(-1.8,1.4,.9,2.9,3,4);F.sash(1.8,1.4,.9,2.9,3,4)}
 // towards the northwest: roofs on posts along the shop fronts, beside the other way in
 {let k=at(HOUSES[0]),F=k.on(3,-6.75,2);for(let u of [-4.6,-1.5,1.6,4.7])F.pane(u,2.4,.15,2.9,3,3);F.stoep(-6.6,6.6,3,3.9,3.1,{roof:LOW});F=k.on(8.25,0,1);F.box(-.3,5.6,1.15,1.75,.1,DARK);F.box(2.2,3.6,3.2,.95,.1,PLINTH);F.sash(-3.2,1.1,1,2.4,3,3)
  k=at(HOUSES[2]);F=k.on(3,-28.5,2);for(let u of [-5.2,-2,1.2,4.4])F.pane(u,2.5,.15,2.9,3,3);F.text('PRIMI',2,4.2,2.6,.5,'#5b6468');F.stoep(-7,10,3,3.9,3.1,{roof:LOW})
  k=at(HOUSES[3]);F=k.on(1,-43.75,2);for(let u of [-2.6,0,2.6])F.sash(u,1.5,1.1,3.3,3,4);F.text('TOPS',-.6,4,2,.7,'#3d4448')}
 // the bakery and the restaurant on the northeast side, under the lowest and broadest of the roofs
 {let k=at(HOUSES[6]),F=k.on(41,-69,0);for(let u of [-11,-7.6,-4.2])F.sash(u,1.5,.9,2.3,3,3,0x2f5a45);F.pane(4,9,.1,2.6,7,2);F.stoep(-2,13.5,5,3.4,3.05,{roof:0xc9ccc9,every:3.8});F=k.on(26.5,-60,2);F.text('ALPHEN BAKERY',1.5,4.6,5,.62,'#3b4145')
  let g=grid(...e(42.4,-69.6),E.ux,E.uz),q=kit(g,k.g);for(let [w,y,h] of [[4.6,3,1.6],[3.2,4.6,.9],[1.8,5.5,.7]])q.box(0,.3,y,w,h,.6,WHITE,8,'shell');q.box(0,.3,6.2,2.1,.14,.8,TRIM)}
 // round the back: the gables towards the petrol station and the row of small windows of the flats
 {let F=at(HOUSES[1]).on(34,-1.2,1);for(let u=-10;u<11;u+=4)F.sash(u,1.2,1.5,2.7,2,3)}}

// ---------------------------------------------------------------- the petrol station
const SHOP=[27,51.5,6.6,17.4],ROOF=[19,56.5,25.4,34.4]
function station(){
 let k=kit(E,floor(E,...SHOP));k.barn(...SHOP,{eave:4,rise:3.8,roof:GREEN});k.barn(36,45,.6,6.6,{eave:3.2,rise:1.9,roof:GREEN,ends:[0,0]})
 let F=k.on(39.25,17.4,1);for(let i=0;i<6;i++)F.pane(-9.8+i*3.9,3.1,.1,2.7,3,2);F.stoep(-12,12,2.8,3.7,3.05,{roof:LOW,post:0xe9e7e0,plinth:null,thick:.26,every:4})
 for(let [a,s] of [[27,2],[51.5,3]]){let G=k.on(a,12,s);G.sash(0,1.1,4.9,6.1,3,3);G.sash(-2.6,1.4,.9,2.4,3,3);G.sash(2.6,1.4,.9,2.4,3,3)}}
function canopy(){
 let [a0,a1,b0,b1]=ROOF,m=(b0+b1)/2,k=kit(E,floor(E,...ROOF));k.box((a0+a1)/2,m,4.9,a1-a0,.95,b1-b0,0xf3f2ee,8,'shell');k.box((a0+a1)/2,m,5.82,a1-a0-.8,.08,b1-b0-.8,0xc7c8c4,10,'shell');k.box((a0+a1)/2,m,4.86,a1-a0-.5,.06,b1-b0-.5,0xe3e4e0,12)
 for(let a of [23,33,43,53]){for(let s of [-1,1])k.box(a+s*2.3,m,-.4,.5,5.3,.5,0xeceae4);k.box(a,m,-.2,6.4,.36,1.3,0xb9b6ad)
  for(let s of [-1,1]){k.box(a+s*.95,m,.16,.95,1.45,.55,0xd9dbda);k.box(a+s*.95,m,1.6,1,.45,.6,0x2f6f8a);k.box(a+s*.95,m,1.05,.6,.3,.62,DARK)}
  let [p,q]=[E.at(a-3,m),E.at(a+3,m)];furniture.push([...p,...q,.6,false]);k.box(a,m,4.8,.9,.06,.5,0xfffdf2,13)}
 lights9.push([...E.at(28,m),4.4],[...E.at(48,m),4.4])}

// ================================================================ the older building: two long wings of two storeys with a court under glass between them
const W=grid(5335.9,11643.3,77.4,-22.7),WINGS=[[2.5,61,3,15],[61,78,3.4,15.6],[0,52.5,21.6,33.4]]
function older(){
 let k=kit(W,floor(W,20,78,0,38),{eave:5.4,rise:3.2,roof:GREY}),o={roof:GREY}
 k.barn(...WINGS[0],o);k.barn(...WINGS[1],{roof:0x8b8785,eave:5.1});k.barn(...WINGS[2],o)
 k.wallA(21.6,9,52,-1.5,4.4,-1);k.wallA(15,9,52,-1.5,4.4,1);k.at('shell',[[9,15,4.6],[52,15,4.6],[52,18.3,5.8],[9,18.3,5.8]],up,0xc3d2d4,21);k.at('shell',[[9,21.6,4.6],[52,21.6,4.6],[52,18.3,5.8],[9,18.3,5.8]],up,0xc3d2d4,21);k.wallB(9,15,21.6,-1.5,5,-1)
 // its front to the car park: glass doors under the gable, low walls and beds in front of the terrace, tents for shade
 {let F=k.on(52.5,27.5,3);F.pane(0,6.4,.05,2.6,6,2);F.pane(0,6.4,2.7,3.6,6,1);F.sash(0,1.4,5.9,7.1,3,3);F.stoep(-5.6,5.6,3.4,3.9,3.2,{roof:0x6d7477});let G=k.on(52.5,18.3,3);G.pane(0,4.4,.05,3.6,4,3)}
 for(let i=0;i<6;i++){let F=k.on(6+i*9.4,3,0);F.pane(0,6.4,3.4,4.7,5,2);F.pane(0,5.2,.8,2.2,4,2)}{let F=k.on(69.5,3.4,0);F.pane(0,13,3.2,4.6,9,2);F.pane(0,9,.3,2.3,6,2)}
 {let F=k.on(78,9.5,3);F.pane(-2.6,3.2,3.2,4.6,3,2);F.pane(2.6,3.2,3.2,4.6,3,2);F.box(0,0,1.4,2.3,.1,DARK);F=k.on(69.5,15.6,1);F.pane(0,13,3.1,4.5,9,2);F.pane(0,13,.2,2.5,8,2);F.stoep(-8.2,8.2,1.8,3,2.75,{roof:0x7d8486,plinth:null})}
 // the south side: a band of windows over a roof on posts, and a porch with a pointed front
 {let F=k.on(26,33.4,1);for(let u=-21;u<=21;u+=6)F.pane(u,4.4,3.7,4.8,4,2);for(let u=-22;u<=22;u+=5.5)if(Math.abs(u)>4)F.pane(u,3.6,.2,2.6,3,2);F.stoep(-26,26.4,5,3.6,2.9,{roof:0x6d7477,every:5});let f=grid(...W.at(25.5,41.6),-W.ux,-W.uz),q=kit(f,k.g);q.barnB(-5,5,0,6,{eave:3.1,rise:1.9,ends:[1,0],roof:GREY,wall:WHITE,foot:2.6});for(let u of [-4.4,4.4]){q.box(u,.4,-.4,.6,3.4,.6,WHITE);stop(...f.at(u,.4),.4)}}
 // the lean-to along the north side with its small rooms
 k.at('shell',[[0,-1.6,2.7],[61,-1.6,2.7],[61,3,3.5],[0,3,3.5]],up,GREY,21);k.wallA(-1.4,0,61,-1.5,2.6,-1);k.wallB(0,-1.4,3,-1.5,3.4,-1);k.wallB(61,-1.4,3,-1.5,3.4,1);for(let i=0;i<9;i++){let F=k.on(4+i*6.6,-1.4,0);i%3===1?F.box(0,0,1.1,2.1,.08,DARK):F.pane(0,2.6,1,2.1,3,2)}}
const OLD=[...rect(W,2.5,61,-1.4,15),...rect(W,61,78,3.4,15.6),...rect(W,0,52.5,15,33.4)]

// ================================================================ the car park
// The site, and the rows of cars as counted on aerial pictures: a line through their middles, with their fronts across it
const SITE=[[5316.2,11629.1],[5419,11599.5],[5431,11604],[5486,11604],[5479,11572],[5497,11566],[5669.4,11525.8],[5680,11536.5],[5667.8,11584.6],[5646,11684],[5642,11702],[5600.7,11847.8],[5411,11830.3],[5407.6,11830],[5399.5,11807.1],[5350,11819.6],[5308.6,11707],[5340.1,11696.6]]
const ROWS=[[5429.6,11654,5425.8,11686.7],[5435.6,11652.2,5431.1,11687.3],[5448.2,11646.4,5442.8,11688.3],[5453.1,11646.4,5448.1,11688.9],[5465.2,11643.1,5459.8,11690.2],[5470.4,11641.2,5465.2,11690.9],[5481.4,11652.6,5476.4,11696.4],[5490.1,11653.6,5485,11700.6],
 [5502.8,11645,5497,11700],[5508,11648.2,5502.3,11700.8],[5519.1,11657.1,5513.6,11702],[5524.4,11660.1,5519,11702.7],[5534.4,11671.7,5531.4,11701.7],[5539.3,11675,5536.3,11704.8],[5426.7,11698.1,5464.4,11702.2],[5488.3,11711.1,5538.1,11717.6],
 [5489.7,11636.6,5496.6,11633.6],[5497.8,11633.2,5514.4,11633.6],[5519.4,11637.8,5557.4,11672.2],[5425,11611.3,5430.9,11632.2],[5516.7,11594.6,5534,11612],[5529,11599.7,5535.7,11606.3],[5535,11588,5539,11592],[5521,11615.7,5527.3,11620.6],[5551.6,11576,5560.7,11566.7],[5556,11589,5563,11581],[5571.5,11571,5575.5,11566.5],
 [5628,11542.7,5640.4,11547.7],[5644,11551.6,5650.7,11556.3],[5650.7,11556.3,5657.7,11563.3],[5661.5,11586,5655.3,11615],[5655,11616.5,5640.6,11671],[5630,11556,5642.7,11565],[5607.3,11649.3,5618,11637.5],[5628.7,11627,5640.6,11615.7],[5594,11665,5604.4,11654.4],[5612.8,11660.9,5634,11639.7],[5636.3,11645.4,5629.2,11666.7],[5611,11674,5632.8,11678.9],
 [5546.9,11701,5564.7,11682.4],[5553.9,11705.8,5571.4,11688.2],[5574,11702.5,5583.2,11692.5],[5572.4,11709.4,5590.6,11710.4],[5554.4,11718.9,5588.9,11722.8],[5605.9,11717.4,5604,11743],[5611,11718,5608,11741.3],[5623,11713.9,5620,11760],[5607,11706.7,5620,11707.4],[5596,11783,5595,11791],[5601,11784,5600,11792.5],
 [5404.8,11663,5414.8,11660.2],[5373,11684.4,5407.8,11675],[5374,11691.3,5414.4,11679.8],[5376.7,11701.7,5410.9,11692.4],[5378,11706.9,5410,11697.8],[5383,11720.9,5420.8,11709.1],[5415.2,11615.8,5421,11633],[5376.7,11617.2,5414.8,11605.9],[5381,11626,5403.5,11620.5],
 [5322.2,11705.9,5345.8,11699],[5331.9,11715.8,5360.3,11706.9],[5345.6,11716.7,5362.2,11712.2],[5346,11728.9,5362,11723.6],[5345.8,11734.4,5364.4,11728.9],[5341,11748,5365.6,11740.2],[5343,11753.3,5367.2,11746],[5345.6,11764.2,5373,11756.4],[5345,11770.6,5369.7,11762.8],[5352.6,11780.3,5375.6,11773.3],[5355,11786.5,5376.7,11778.9],[5355,11796.7,5385,11788.8],[5356.5,11802,5384,11795.2],[5328,11747,5345.5,11794],
 [5388.3,11765,5390.9,11774.8],[5411,11790.6,5430.5,11785],[5412,11796,5431,11790.4],[5416,11807,5430.7,11803],[5417,11812,5431.5,11808]]
const BAYS=[],PLANTS=[],TICKS=[],STOPS=[]
for(let [x0,z0,x1,z1] of ROWS){let l=hypot(x1-x0,z1-z0),u=(x1-x0)/l,v=(z1-z0)/l,n=Math.max(1,Math.round(l/2.55)+1),w=l/Math.max(1,n-1)
 // two rows nose to nose have a strip of plants between them
 let twin=ROWS.find(r=>{let m=[(r[0]+r[2])/2-(x0+x1)/2,(r[1]+r[3])/2-(z0+z1)/2],o=m[0]*-v+m[1]*u;return o>3.5&&o<9.3&&Math.abs(m[0]*u+m[1]*v)<9&&Math.abs((r[2]-r[0])*u+(r[3]-r[1])*v)>.97*hypot(r[2]-r[0],r[3]-r[1])})
 for(let k=0;k<n;k++){let x=x0+u*w*k,z=z0+v*w*k;BAYS.push([x,z,-v,u]);for(let s of [-1,1])for(let e of k===n-1?[-.5,.5]:[-.5])TICKS.push([x+u*w*e-v*2.35*s,z+v*w*e+u*2.35*s,Math.atan2(-v,u),.9,.1,0])}
 if(twin){let q=hypot((twin[0]+twin[2]-x0-x1)/2,(twin[1]+twin[3]-z0-z1)/2);for(let k=1.5;k<n-1;k+=3){let o=Math.abs(((twin[0]+twin[2]-x0-x1)*-v+(twin[1]+twin[3]-z0-z1)*u)/4),x=x0+u*w*k-v*o,z=z0+v*w*k+u*o,h=hash(x,z);PLANTS.push(q>7?[x+v*1.4,z-u*1.4,7,.9+.5*h,1.1+.3*h]:[x,z,0,3+1.2*h,2.3+.8*hash(z,x)])}}}
// larger trees: round the site, and dark ones at the way in from the river road
for(let [x,z,k,h,w] of [[5553,11600,0,7,8],[5542,11640,0,4.5,4],[5551,11652,0,4.5,4],[5603,11676,0,8,10],[5550,11681.5,0,3.6,3.4],[5642,11675,0,8,10],[5650,11653,0,7,9],[5652,11632,0,6.5,8],[5656,11615,0,6.5,8],[5664,11600,0,7,9],[5646,11595,0,6,7],[5630,11707,0,7,8],[5631,11722,0,8,10],[5629,11736,0,8,10],[5625,11750,0,8,9],[5621,11766,0,7,8],[5616,11786,0,7,8],[5429,11706.5,0,6.5,7.5],[5506,11643,0,7,8],
 [5513,11719.5,0,4.6,4.4],[5520,11720.4,0,4.6,4.4],[5457.5,11707,0,4.6,4],[5530,11580,0,8,10],[5520,11572,0,9,10],[5505,11578,0,9,11],[5504,11590,0,8,10],[5512,11610,0,8,9],[5520,11621,0,6,7],[5537,11566,0,7,8],[5551,11560,0,7,9],[5566,11556,0,7,9],[5585,11551,0,8,9],[5601,11544,0,8,9],[5616,11538.5,0,9,10],[5653,11545,0,9,11],[5663,11553,0,9,11],[5668,11566,0,8,9],[5366,11690,0,6,8],[5354,11692,0,6,7],[5334,11690,0,8,10],[5331,11661,0,8,9],[5330,11640,0,8,10],[5326,11718,0,4.5,4],[5333,11728,0,5,5],
 [5318,11722,0,8,9],[5323,11741,0,8,9],[5328,11759,0,8,9],[5335,11778,0,8,9],[5341,11797,0,8,9],[5374,11808,0,8,10],[5390,11806,0,8,10],[5404,11812,0,8,10],[5372,11606,0,9,11],[5352,11612,0,9,11],[5439,11598,0,9,11],[5449,11612,0,8,10],[5465,11601,0,9,11],[5476,11600,0,9,11],[5461,11623,0,4.6,5]])PLANTS.push([x,z,k,h,w])
for(let k=0;k<44;k++){let t=k/43,x=mix(5321,5418,t),z=mix(11630.5,11602.6,t);PLANTS.push([x,z+hash(x,1),7,1.8+.9*hash(z,x),2.4])} // the hedge along Constantia Main Road
// bushes, drawn as things of their own: low plants on paving are taken for weeds of the slopes and left out
const shrubs=(x,z,h,w)=>{shape(shrub,new T.Color(0x7d8c5e).multiplyScalar(.65+.35*hash(x,z)),x,h*.48,z,w*1.15,h,w,0,x*7);stop(x,z,w*.3)}
// the STOP lines at the mouths of the lanes
for(let [x,z,X,Z] of [[5440.5,11657,5442,11646],[5459,11648.5,5459.8,11640.8],[5476,11645.5,5477.3,11635.8],[5421.5,11696,5422.5,11691.3],[5405,11684.8,5406,11681.5],[5364.5,11716.8,5364,11711.3],[5367.4,11734.5,5366.8,11731],[5371.9,11752.5,5371.2,11747.2],[5377.2,11768,5376.4,11764.3],[5382,11784.5,5381.2,11780.3],[5392.4,11797.5,5391,11793]])STOPS.push([(x+X)/2,(z+Z)/2,Math.atan2(X-x,Z-z),hypot(X-x,Z-z),.3,0])

// ---------------------------------------------------------------- walls round the site: white ones along the roads, higher ones towards the gardens and the park
const EDGE=[],road={h:.9,cap:0xf8f6ef,wide:.3,rail:.62},back={h:1.9,wide:.24,c:0xe9e4d8}
for(let [line,o] of [[[[5500.5,11567.5],[5669.4,11526.3],[5679.4,11536.6],[5667.2,11584.4],[5646.8,11683.4]],road],[[[5636.5,11712.5],[5600.4,11847.3]],{...road,rail:0,h:1.2}],[[[5600.4,11847.3],[5411,11829.8],[5407.9,11829.6],[5399.8,11806.6],[5352.5,11818.6]],back],[[[5348.1,11814.3],[5308.9,11707.2],[5340.4,11696.8],[5316.5,11629.4]],back]])for(let s of CITY.stretches(line,18))EDGE.push([s,o])
function yard(){ // behind the big box: containers, bins and a roof over the ramp
 for(let [x,z,a,c] of [[5461,11829,.08,0xa3603c],[5481,11831,.08,0x9a3f30],[5495,11833,.08,0xc47a48],[5514,11835,.08,0x6d8795],[5538,11837,.08,0xe6e4dc],[5586,11826,.06,0xb4552f],[5586,11830,.06,0x4f7f9a],[5586,11834.4,.06,0xb9532f],[5583,11840,.06,0x3d6a55]]){level(townGnd(x,z));let f=grid(x,z,cos(a),sin(a));box_('trim',f,0,0,0,11.8,2.6,2.4,c,21);furniture.push([...f.at(-5,0),...f.at(5,0),1.3,false])}level(0)}
// the white corner of wall with the name of the centre
function corner(){let f=grid(5667.2,11525.4,-.985,.172),g=townGnd(5667,11523);level(g);let q=grid(...f.at(-5,0),-f.ux,-f.uz);let r=grid(5662,11526.7,.972,-.236);box_('trim',r,0,0,-.5,11,2.4,.4,WHITE);box_('trim',r,0,0,1.9,11.2,.14,.55,TRIM);words('THE CONSTANTIA VILLAGE',grid(...r.at(0,-.24),r.ux,r.uz),0,1.15,9.4,.62,'#3f6b52');level(0);furniture.push([...r.at(-5.4,0),...r.at(5.4,0),.22,false])}
add(5528,11834,60,yard);add(5662,11526,10,corner)
// grey balls and benches where the ways cross before the mall
for(let i=0;i<9;i++){let x=5592.6+i*.35,z=11688+i*2.3;add(x,z,1,()=>{let g=townGnd(x,z);shape(ball,0x9d9c97,x,.24,z,.62,.62,.62);stop(x,z,.33)})}
for(let [x,z] of [[5538,11722.4],[5470,11711],[5400,11717.6]])add(x,z,2,()=>{let g=townGnd(x,z);level(g);box_('trim',grid(x,z,N.ux,N.uz),0,0,0,2,.45,.5,0xb5b2aa);level(0);stop(x,z,.5)})
for(let [a,b] of [[81,-1.4],[86,-1.8],[91,-1.5],[96,-1.9],[34,-2.6],[38,-2.8],[42,-2.6]]){let [x,z]=n(a,b);add(x,z,3,()=>table(x,z,townGnd(x,z)+.05,a<50?0xf4f2ec:0xe6dfcf))}

// ================================================================ into the squares
const mine=(x,z,i,j)=>Math.floor(x/500)===i&&Math.floor(z/500)===j,mid=b=>b[2].reduce(([x,z],q)=>[x+q[0]/b[2].length,z+q[1]/b[2].length],[0,0])
const lineOf=(f,a0,a1,b)=>[f.at(a0,b),f.at(a1,b)],MALLWALL=[...[NW,STEP,N1,BACK,N2,EAST].map(S=>lineOf(S.f,0,S.l,WALK)),...[[[-29.8,54.6],[-45.8,20]],[[-24.4,52.2],[-29.8,54.6]],[[-19,65.6],[-24.4,52.2]],[[-4,59.6],[-19,65.6]],[[20.5,57.5],[-4,60]],[[22.5,47],[20.5,57.5]],[[27,45.6],[22.5,47]]].map(([p,q])=>[n(...p),n(...q)]),...HALL.map((p,i)=>[p,HALL[(i+1)%HALL.length]])]
const row=(area,p,draw,walls,paint=WHITE)=>{let b=[2,area,p,'',999,'yes'];b.paint=paint;b.route=true;b.draw=()=>{try{draw()}finally{level(0)}};b.carWalls=walls;return b}
const around=(f,a0,a1,b0,b1)=>[f.at(a0,b0),f.at(a1,b0),f.at(a1,b1),f.at(a0,b1)]
const HOMES=[[[5381.6,11725.7],n(0,0),n(0,-11),n(23,-11),n(162.2,-3),...HALL.slice(1,6),n(-4,60),n(-19.4,66),n(-46.1,21.7)],[e(3,-48),e(10,-57),e(26,-69),e(57,-69),e(72,-45),e(72,18),e(62,18),e(55,20),e(3,0)],around(E,...SHOP),around(W,0,78,-1.5,33.4)]
const ROWSOF=[[10,()=>row(17900,HOMES[0],mall,MALLWALL)],[11,()=>row(5200,HOMES[1],cluster,FAN)],[11,()=>row(270,HOMES[2],station,[...rect(E,...SHOP),...rect(E,36,45,.6,6.6)])],[11,()=>{let b=row(330,around(E,...ROOF),canopy,[]);b.open=true;return b}],[10,()=>row(2700,HOMES[3],older,OLD,0xe9e7e0)]]
const near=(x,z,p,r)=>p.some((a,i)=>{let b=p[(i+1)%p.length],u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v),0,1);return hypot(x-a[0]-t*u,z-a[1]-t*v)<r})
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='constantia'||i<10||i>11||j!==23)return
 data.B=data.B.filter(b=>!inside(...mid(b),SITE));for(let [k,make] of ROWSOF)if(k===i)data.B.push(make())
 let bay=(x,z,r)=>BAYS.some(b=>hypot(b[0]-x,b[1]-z)<r),home=(x,z)=>HOMES.some(h=>inside(x,z,h)||near(x,z,h,1.5)),out=(x,z)=>!inside(x,z,SITE)
 data.walls=(data.walls||[]).filter(w=>out(w[0],w[1])&&!near(w[0],w[1],SITE,1.4))
 data.trees=(data.trees||[]).filter(t=>out(t[0],t[1])&&!near(t[0],t[1],SITE,2));data.cars=(data.cars||[]).filter(c=>out(c[0],c[1]));data.lamps=(data.lamps||[]).filter(l=>out(l[0],l[1])||!bay(l[0],l[1],2.8)&&!home(l[0],l[1]))
 for(let t of PLANTS)if(t[2]!==7&&mine(t[0],t[1],i,j)&&!home(t[0],t[1]))data.trees.push(t)
 for(let [x,z,k,h,w] of PLANTS)if(k===7&&mine(x,z,i,j))(data.local??=[]).push([x,z,w,()=>shrubs(x,z,h,w)])
 for(let [x,z,u,v] of BAYS)if(mine(x,z,i,j)&&hash(x*3.1,z)<.5){let s=hash(z,x)<.6?1:-1;data.cars.push([x,z,Math.atan2(u*s,v*s)])}
 for(let m of [...TICKS,...STOPS])if(mine(m[0],m[1],i,j))(data.marks??=[]).push(m)
 for(let p of PIECES)if(mine(p[0],p[1],i,j))(data.local??=[]).push(p)
 for(let [s,o] of EDGE)if(mine(s.x,s.z,i,j))(data.local??=[]).push([s.x,s.z,s.r,()=>CITY.lowWall(s,o)])})
CITY.constantiaBays=BAYS
})()
