'use strict' // keeps the names of the functions below out of the game's own
// The Gardens Presbyterian Church on the corner of Annandale and Upper Orange Street: the cream hall with its three narrow windows and
// its garden wall, the church of brown sandstone behind it with a tower, a slender spire and white windows, and the brick hall with the
// white cross. Outlines come from the map. Proportions, colours and what stands where were judged by eye from street and aerial pictures,
// none of which are in the game. Heights are estimates.
// Loaded after city/annandale.js, which has the Engen across the road.
{
const {grid,at3,ahead,aside,face,box_,turned,opening,look,mass,gable,cross,hood,level,wallsOf,cornice}=CITY.mason
const PLASTER=0xddd3bb,BAND=0xbfae88,TRIM=0xf1eee4,TILES=0x8a7b6c,FOOT=0x67635d,SAND=0xa8916c,GARDEN=0xd8c99d
const HALL=grid(2718.7,1878.6,.481,.877),CHURCH=grid(2694.8,1896.4,.779,.627),CROSS=grid(2725.3,1902.2,.487,.873)

// ---------------------------------------------------------------- roofs
// a block whose ridge runs along b, with a gable at both ends
function gabled(f,a0,a1,b0,b1,y0,y1,rise,wall,type,roof,cope=wall){
 let m=(a0+a1)/2,w=a1-a0,o=.35;mass(f,a0,a1,b0,b1,y0,y1,wall,{type,top:null,sides:[2,3]})
 gable(look(f,m,b0,0),w,y0,y1,rise,.3,wall,type,cope);gable(look(f,m,b1,1),w,y0,y1,rise,.3,wall,type,cope)
 for(let s of [-1,1]){let e=w/2+o,low=y1-rise*o/(w/2),d=aside(f,s);face('shell',[at3(f,m+s*e,b0+.15,low+.12),at3(f,m+s*e,b1-.15,low+.12),at3(f,m,b1-.15,y1+rise+.12),at3(f,m,b0+.15,y1+rise+.12)],[d[0]*rise,w/2,d[2]*rise],roof,11)}}
// The same with a gable whose top is cut off by a small slope of the roof, at `cut` of its height. At the far end is another slope, or the
// roof runs on `into` the one of a larger building
function clipped(f,a0,a1,b0,b1,y0,y1,rise,cut,into){
 let m=(a0+a1)/2,h=(a1-a0)/2,o=.4,y=y1+rise*cut,k=h*(1-cut),deep=k*1.1,top=y1+rise+.12,low=y1-rise*o/h+.12,hip=into===undefined
 let P=(a,b,y)=>at3(f,a,b,y),end=hip?b1+o:b1,far=hip?b1-h:b1+into,front=b0-.3
 mass(f,a0,a1,b0,b1,y0,y1,PLASTER,{top:null,sides:hip?[0,1,2,3]:[0,2,3]})
 face('shell',[P(a0,b0,y1),P(a1,b0,y1),P(m+k,b0,y),P(m-k,b0,y)],ahead(f,-1),PLASTER)
 for(let s of [-1,1]){let d=aside(f,s),e=m+s*(h+o),c=m+s*(k+.05)
  face('shell',[P(e,front,low),P(e,end,low),P(m,far,top),P(m,b0+deep,top),P(c,front,y+.12)],[d[0]*rise,h,d[2]*rise],TILES,11)
  face('trim',[P(e,front-.01,low+.02),P(c,front-.01,y+.14),P(c,front-.01,y-.14),P(e,front-.01,low-.28)],ahead(f,-1),TRIM,13) // boards along the gable, gutters along the eaves
  box_('trim',f,e,(front+end)/2,low-.13,.13,.13,end-front,TRIM,13)}
 let l=ahead(f,-1);face('shell',[P(m-k-.05,front,y+.12),P(m+k+.05,front,y+.12),P(m,b0+deep,top)],[l[0]*(top-y),deep,l[2]*(top-y)],TILES,11);box_('trim',f,m,front,y-.08,2*k+.1,.2,.06,TRIM,13)
 if(hip){let d=ahead(f,1);face('shell',[P(a0-o,end,low),P(a1+o,end,low),P(m,far,top)],[d[0]*rise,h,d[2]*rise],TILES,11)}}

// ---------------------------------------------------------------- windows and stones
// on a side of a grid: t metres along it. Each with a moulding over its head
const window_=(f,a,b,side,t,y,w,h,stone,more={})=>{let g=look(f,a,b,side),[x,z]=g.at(t,0);opening(x,z,y,w,h,g.uz,-g.ux,stone,more);if(more.hood)hood(x,z,y,w+.25,h+.15,g.uz,-g.ux,stone,more.round==='point')}
// white stones up both sides of a window, long and short in turn
function dressed(f,a,b,side,t,y,w,h){
 let g=look(f,a,b,side);for(let s of [-1,1])for(let i=0,n=Math.max(2,Math.round(h/.42));i<n;i++){let l=i%2?.28:.5;box_('trim',g,t+s*(w/2+l/2),.0,y+i*h/n,l,h/n-.03,.14,TRIM)}
 box_('trim',g,t,-.03,y-.26,w+.7,.26,.3,TRIM)}
// a corner of larger pale stones from y0 up: d metres into the two walls that meet there
function quoins(f,a,b,s,y0,n,colour){for(let i=0;i<n;i++){let [w,d]=i%2?[.45,.8]:[.8,.45];box_('trim',f,a+s*(w/2-.05),b+d/2-.05,y0+i*.42,w,.39,d,colour)}}
// battlements round the top of a block, with white caps
function battlements(f,a0,a1,b0,b1,y,n,h=.95){
 for(let w of wallsOf(f,a0,a1,b0,b1)){cornice(w,y-.45,.22,.14,TRIM);let g=grid(w.x,w.z,-w.nz,w.nx),step=w.l/(2*n-1)
  for(let i=0;i<n;i++){let t=(i*2-(n-1))*step;box_('shell',g,t,.17,y-.05,step+.02,h,.36,SAND,25);box_('trim',g,t,.17,y+h-.06,step+.12,.16,.48,TRIM)}}}

// ---------------------------------------------------------------- the hall towards the junction
function hall(){
 let f=HALL,pale=0xe8dfc9;level(gnd(...f.at(5,3)))
 clipped(f,0,10.3,0,17.9,-1.6,5.1,4.35,.76)
 box_('shell',f,5.15,.02,-1.6,10.5,2.5,.3,FOOT,18);box_('shell',f,5.15,.06,.9,10.4,.78,.2,BAND)
 quoins(f,0,0,1,1.7,8,pale);quoins(f,10.3,0,-1,1.7,8,pale)
 for(let [t,h] of [[-1.5,2.2],[0,3],[1.5,2.2]])window_(f,5.15,0,0,t,2.6,.52,h,pale,{rim:.2,nxw:1,nyw:4,bar:0x8f9088,hood:true})
 box_('trim',f,5.15,-.03,2.2,4.3,.22,.16,pale)
 for(let t of [1.8,11.6,14.9])window_(f,0,t,2,0,2.5,.95,2.05,pale,{nxw:1,nyw:2,bar:0xf1eee6,hood:true})
 for(let t of [9.9,13.3]){box_('trim',f,-.2,t,-1.4,.45,4.4,.4,pale);let [a,b]=[t-.2,t+.2];face('trim',[at3(f,-.42,a,3),at3(f,-.42,b,3),at3(f,0,b,3.6),at3(f,0,a,3.6)],[-f.ux,1,-f.uz],pale)} // small buttresses
 for(let i=0;i<5;i++)window_(f,10.3,2+i*3.4,3,0,2.5,.95,2.05,pale,{nxw:1,nyw:2,bar:0xf1eee6})
 // the porch towards the crossing: a blind arch in its side, a window in front
 let p=grid(...f.at(-3,7.4),.877,-.481);clipped(p,0,3.36,0,3,-1.6,4.05,2.25,.44,1.5)
 quoins(p,0,0,1,1.4,6,pale);quoins(p,3.36,0,-1,1.4,6,pale)
 window_(p,3.36,1.5,3,0,.3,1.15,3.1,pale,{glass:false,dark:0xd3c8ad,hood:true});window_(p,1.68,0,0,0,2,.72,1.8,pale,{nxw:1,nyw:2,bar:0xf1eee6,hood:true})
 // from the hall to the church: brown stone under a low roof, with a double window and the gateway in its white arch
 mass(f,.1,7.4,17.9,23.5,-1.6,4.7,SAND,{type:25,top:null,sides:[2,3]})
 face('shell',[at3(f,-.35,17.9,4.55),at3(f,-.35,23.5,4.55),at3(f,3.6,23.5,6.9),at3(f,3.6,19.6,6.9)],[-f.ux,1.6,-f.uz],TILES,11);face('shell',[at3(f,7.8,17.9,4.55),at3(f,7.8,23.5,4.55),at3(f,3.6,23.5,6.9),at3(f,3.6,19.6,6.9)],[f.ux,1.6,f.uz],TILES,11);box_('trim',f,-.35,20.7,4.42,.13,.13,5.6,TRIM,13)
 for(let t of [-.5,.5])window_(f,.1,19.3,2,t,2.35,.78,1.6,TRIM,{round:false,rim:.16,nxw:2,nyw:3,bar:0xf1eee6})
 window_(f,.1,21.8,2,0,1,1.45,3,TRIM,{glass:false,dark:0x2b2e30,rim:.36});{let g=look(f,.1,21.8,2),[x,z]=g.at(0,-.13);panel(store('rail',x,z),x,z,gnd(...f.at(5,3))+1,gnd(...f.at(5,3))+3.4,1.4,g.uz,-g.ux,C3(0xe9e8e2),NOWIN,[17,.3,0,0],2.4)}}

// ---------------------------------------------------------------- the church: four arms under steep roofs that cross
const EAVES=6.7,PEAK=5.4
function church(){
 let f=CHURCH,arm=look(f,-.3,10.7,2);level(gnd(...f.at(-1,10)))
 // two storeys of rooms next to the hall
 gabled(f,0,7.5,-6.9,2.2,-4,8.6,3.7,SAND,25,TILES,TRIM);cross(f,3.75,-7,8.9,1.3,TRIM)
 for(let y of [.5,4.4]){for(let t of [-.62,.62])window_(f,0,-3.4,2,t,y,1,2.25,TRIM,{round:false,rim:.14,nxw:3,nyw:4,bar:0xf1eee6});dressed(f,0,-3.4,2,0,y,2.5,2.4)}
 for(let t of [-2.6,1.2])window_(f,7.5,t,3,0,4.4,1.1,2.1,TRIM,{round:false,nxw:2,nyw:3})
 mass(f,.5,5.6,2.2,6.2,-4,2.6,SAND,{type:25,top:null,sides:[2]});face('shell',[at3(f,.1,2.2,2.5),at3(f,.1,6.1,2.5),at3(f,5.4,6.1,4.6),at3(f,5.4,2.2,4.6)],[-f.ux,2.4,-f.uz],TILES,11) // the lean-to in the corner
 gabled(arm,-4.65,4.65,0,20.5,-4,EAVES,PEAK,SAND,25,TILES,TRIM);gabled(f,5.25,15.35,4.6,25.7,-4,EAVES,PEAK+.45,SAND,25,TILES,TRIM)
 mass(f,19.9,26.6,11.7,19.8,-4,2.4,PLASTER,{top:0x9a978f})
 // the great windows in the gables, five lights wide
 for(let [g,a,y] of [[arm,.45,2.3],[look(f,10.3,25.7,1),0,4.3]]){let [x,z]=g.at(a,-.02);opening(x,z,y,3.3,5.1,g.uz,-g.ux,TRIM,{rim:.42,nxw:5,nyw:2,bar:0xf1eee4});hood(x,z,y,3.6,5.3,g.uz,-g.ux,TRIM);dressed(g,a,0,0,0,y,3.9,3.6);box_('trim',g,a,-.06,y-.5,4.3,.32,.4,TRIM)}
 cornice(wallsOf(f,5.25,15.35,4.6,25.7)[1],3.7,.22,.16,TRIM)
 for(let t of [6.5,14])window_(f,20.2,10.7,3,t-10.7,2,1.2,3,TRIM,{nxw:2,nyw:3})
 // the tower
 let T0=-1.7,T1=3.6,B0=14.3,B1=19.6,m=(T0+T1)/2,b=(B0+B1)/2
 for(let w of mass(f,T0,T1,B0,B1,-4,15.7,SAND,{type:25,top:0x6b665d})){cornice(w,11.1,.24,.16,TRIM);opening(w.x,w.z,12,2.1,2,w.nx,w.nz,TRIM,{rim:.34,nxw:2,nyw:7,bar:0x6f6d66})}
 battlements(f,T0,T1,B0,B1,15.8,3)
 window_(f,T0,b,2,0,7.4,.8,2.1,TRIM,{round:false,rim:.3,nxw:1,nyw:3});dressed(f,T0,b,2,0,7.4,1.2,2.1);window_(f,T0,b,2,0,1.4,1.9,1.2,TRIM,{round:false,rim:.34,nxw:3,nyw:1});window_(f,m,B1,1,0,7.7,1.05,1.9,TRIM,{round:'point',rim:.36,nxw:2,nyw:2})
 let [x,z]=f.at(m,b);turned('shell',x,z,[[1.75,15.7],[1.62,16.8],[.05,27.4]],8,0x78847f,11,PI/8);turned('trim',x,z,[[.05,27.2],[.2,27.5],[.02,28.3]],6,TRIM)
 // a buttress at its corner with a white niche, and the porch under battlements with the brown door
 {let [u,v]=f.at(T0+.35,B1+.45);box_('shell',f,T0+.35,B1+.45,-4,1.25,9.2,1.25,SAND,25);box_('trim',f,T0+.35,B1+.45,5.2,1.35,.3,1.35,TRIM);box_('trim',f,T0+.35,B1+.45,5.5,.95,2.7,.95,TRIM);window_(f,T0+.35,B1+.93,1,0,5.9,.5,1.7,TRIM,{round:'point',glass:false,dark:0xb9b3a4,rim:.08});turned('trim',u,v,[[.75,8.2],[.02,9.6]],4,TRIM,8,PI/4+Math.atan2(.627,.779))}
 mass(f,-.4,3.5,B1,24.5,-4,6,SAND,{type:25,top:0x8b877d,sides:[1,2,3]});for(let w of wallsOf(f,-.4,3.5,B1,24.5).slice(1,3))cornice(w,5.6,.5,.35,TRIM)
 battlements(f,-.4,3.5,B1,24.5,6.2,3,.85)
 {let g=look(f,1.4,24.5,1),y=gnd(...f.at(1.4,25.2))-gnd(...f.at(-1,10));opening(...g.at(0,0),y,1.7,3.2,g.uz,-g.ux,TRIM,{round:false,glass:false,dark:0x4c3728,rim:.5});opening(...g.at(0,-.03),y+2.5,1.6,.62,g.uz,-g.ux,TRIM,{round:false,rim:.05,nxw:4,nyw:2,bar:0x9a968a});box_('trim',g,0,-.13,y+.05,.05,2.4,.03,0x2c2019,13)}
 // the stair turret beside the gable
 mass(f,3.5,5.4,23.9,26,-4,9.6,SAND,{type:25,top:0x8b877d});battlements(f,3.5,5.4,23.9,26,9.7,2,.8)}

// ---------------------------------------------------------------- the brick hall with the white cross
const DARK=0x8a7060
function brickHall(){
 let f=CROSS,W=10.5,E=4.6;level(gnd(...f.at(5,1)));gabled(f,0,W,0,21.7,-1.2,E,1.75,DARK,20,0x77726a,0xd8cfb8)
 for(let a of [.3,W-.3])box_('trim',f,a,-.06,-1.1,.6,E+1.1,.16,0xd8cfb8,8)
 cross(f,W/2,-.12,2.1,2.7,0xf6f4ee)
 for(let [a,s] of [[0,-1],[W,1]])for(let i=0;i<6;i++){let b=.4+i*4.15;box_('trim',f,a+s*.14,b,-1.2,.36,E+1.1,.5,0xd8cfb8,8)
  if(i<5)window_(f,a,b+2.08,s<0?2:3,0,.9,1.7,3,0xd8cfb8,{round:false,rim:.12,nxw:2,nyw:3})}
 mass(f,-13.2,.1,12.1,19.8,-1.6,4,0xe3ddcc,{top:0xcbc9c2});for(let a of [-10.4,-6.6,-2.8])window_(f,a,12.1,0,0,1.6,1.6,1.3,0xf4f1e8,{round:false,rim:.1,nxw:2,nyw:1})}

// ---------------------------------------------------------------- walls and fences
// one piece of the wall before the hall from p to q: low and cream, with a white railing on it, or solid to the top
function wallPiece(p,q,high,rail){
 let l=hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/1.3)),dx=(q[0]-p[0])/l,dz=(q[1]-p[1])/l
 for(let i=0;i<n;i++){let t=(i+.5)*l/n,x=p[0]+dx*t,z=p[1]+dz*t,ends=[-.5,.5].map(k=>gnd(x+dx*l/n*k,z+dz*l/n*k)),lo=Math.min(...ends)-.3,hi=(ends[0]+ends[1])/2+high,s=store('trim',x,z)
  block(s,x,z,lo,hi-lo,l/n+.01,.24,dz,-dx,C3(GARDEN),8,.3);block(s,x,z,hi,.09,l/n+.01,.34,dz,-dx,C3(0xe6dab6),13)
  if(rail)panel(store('rail',x,z),x,z,hi+.1,hi+.62,l/n,dz,-dx,C3(0xf0eee6),NOWIN,[17,.3,0,0],.52)}
 furniture.push([...p,...q,.14,false])}
function pillar(x,z,h=2){let g=gnd(x,z),s=store('trim',x,z);block(s,x,z,g-.3,h-.05,.5,.5,HALL.uz,-HALL.ux,C3(GARDEN),8,.3);block(s,x,z,g+h-.35,.09,.64,.64,HALL.uz,-HALL.ux,C3(TRIM),13);level(g);turned('trim',x,z,[[.42,h-.26],[.02,h]],4,TRIM,13,PI/4+Math.atan2(HALL.uz,HALL.ux));furniture.push([x,z,x,z,.27,false])}
const WALL=[[2718.4,1878.4],[2717.7,1876.7],[2714.5,1876.6],[2711.3,1876.7],[2709.2,1879.3],[2706.4,1882.7],[2703.4,1886.2],[2701.2,1888.6]] // from the corner of the hall to the gateway of the church
function gardenWall(){WALL.slice(1).forEach((q,i)=>{let ends=!i||i===WALL.length-2;wallPiece(WALL[i],q,ends?1.4:.95,!ends);if(i<WALL.length-2)pillar(...q,i<3?1.95:2.15)})}
function palisade(line){ // white palings
 line.forEach(([x,z],i)=>{let g=gnd(x,z);block(store('trim',x,z),x,z,g-.3,1.85,.09,.09,.873,-.487,C3(0xf1f0ec),13);if(!i)return
  let [u,v]=line[i-1],l=hypot(x-u,z-v),n=Math.ceil(l/2.6),dx=(x-u)/l,dz=(z-v)/l
  for(let k=0;k<n;k++){let X=u+dx*l*(k+.5)/n,Z=v+dz*l*(k+.5)/n,h=gnd(X,Z);panel(store('rail',X,Z),X,Z,h+.05,h+1.5,l/n,dz,-dx,C3(0xf4f3ef),NOWIN,[17,.3,0,0],1.45);block(store('trim',X,Z),X,Z,h+1.18,.07,l/n,.04,dz,-dx,C3(0xf4f3ef),13)}
  furniture.push([u,v,x,z,.06,false])})}
function garden(){
 let f=CROSS;palisade([f.at(-13.35,-5.6),f.at(-6.6,-5.3)]);palisade([f.at(-2.6,-5.15),f.at(0,-5),f.at(18.3,-5),f.at(18.6,-2.1)])
 for(let [a0,a1] of [[-13.3,-6.7],[-2.5,18.2]])CITY.forecourt.lowWall([a0,a1].map(a=>f.at(a,-4.9-.045*Math.max(0,-a))),.42,0x4c3f3a,20,.24)
 for(let i=0;i<11;i++){let [x,z]=f.at(5.5+i*1.2,-3.9+.4*hash(i,2)),k=.8+.5*hash(i,5);shape(shrub,new T.Color(0x7f9a58).multiplyScalar(1+.2*hash(i,1)),x,k*.42,z,k*1.4,k,k*1.2,0,i)}}

// ---------------------------------------------------------------- into the tables
CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||i!==5||j!==3||data.church)return;data.church=true
 const {within}=CITY.crossing
 for(let [x,z,floors,paint,draw] of [[2712,1886,2,PLASTER,()=>{hall();church()}],[2720,1910,2,DARK,brickHall]]){
  let b=data.B.find(b=>b[5]!=='roof'&&within(x,z,b[2]));if(b){Object.assign(b,{0:floors,paint,draw,route:true});delete b.front;delete b.roof}} // route: no drainpipe of its own, which would stand in the middle of a gable
 let local=data.local??=[];local.push([...CROSS.at(9,-3),14,garden],[2710,1881,12,gardenWall])})
}
