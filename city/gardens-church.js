'use strict' // keeps the names of the functions below out of the game's own
// The Gardens Presbyterian Church on the corner of Annandale and Upper Orange Street: the cream hall with its three narrow windows and
// its garden wall, the church of brown sandstone behind it with a tower, a slender spire and white windows, and the brick hall with the
// white cross. Outlines come from the map. Proportions, colours and what stands where were judged by eye from street and aerial pictures,
// none of which are in the game. Heights are estimates.
// Loaded after city/annandale.js, which has the Engen across the road.
{
const {grid,at3,ahead,aside,up,face,box_,turned,opening,look,mass,gable,cross,hood,level,wallsOf,cornice}=CITY.mason
const PLASTER=0xddd3bb,BAND=0xbfae88,TRIM=0xf1eee4,TILES=0x5b524b,FOOT=0x8d8a84,SAND=0x87745a,RUST=0x94694a,GARDEN=0xd8c99d,PIPE=0xe9e6dc,CREAM=0xe0d5ba
const COURSED=26,FLAT=[1,1,1,1] // squared stones, see the walls in index.html; and pieces that lie on a wall and need no back
const HALL=grid(2718.7,1878.6,.481,.877),CHURCH=grid(2694.8,1896.4,.779,.627),CROSS=grid(2725.3,1902.2,.487,.873)

// ---------------------------------------------------------------- roofs
// two slopes over a rectangle whose ridge runs along b, with white gutters
function slopes(f,a0,a1,b0,b1,y,rise,roof=TILES,o=.35){
 let m=(a0+a1)/2,h=(a1-a0)/2;for(let s of [-1,1]){let e=h+o,low=y-rise*o/h+.12,d=aside(f,s)
  face('shell',[at3(f,m+s*e,b0,low),at3(f,m+s*e,b1,low),at3(f,m,b1,y+rise+.12),at3(f,m,b0,y+rise+.12)],[d[0]*rise,h,d[2]*rise],roof,11);box_('trim',f,m+s*e,(b0+b1)/2,low-.13,.13,.13,b1-b0,TRIM,13)}}
// a block under such a roof, with a gable at both ends, and what each of the two is built of. None where another part of the house goes on
function gabled(f,a0,a1,b0,b1,y0,y1,rise,wall,type,{roof=TILES,cope=TRIM,ends=[[wall,type],[wall,type]]}={}){
 let m=(a0+a1)/2;mass(f,a0,a1,b0,b1,y0,y1,wall,{type,top:null,sides:[2,3]})
 ends.forEach((e,i)=>e&&gable(look(f,m,i?b1:b0,i),a1-a0,y0,y1,rise,.3,...e,cope));slopes(f,a0,a1,b0+.15,b1-.15,y1,rise,roof)}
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
// Flat pieces on a wall: its grid g, t metres along it, o metres out. An outline is a list of [t, height]
const plate=(g,p,o,colour,type=8,win=FLAT)=>face('trim',p.map(([t,y])=>at3(g,t,-o,y)),ahead(g,-1),colour,type,win)
const straight=(t,y,w,h)=>[[t-w/2,y],[t+w/2,y],[t+w/2,y+h],[t-w/2,y+h]]
const arched=(t,y,w,h,rise)=>[[t-w/2,y],[t+w/2,y],...Array.from({length:9},(_,i)=>{let u=.5-i/8;return [t+u*w,y+h-rise*4*u*u]})] // a low arch, `rise` higher in its middle
const disc=(t,y,r,n=18)=>Array.from({length:n},(_,i)=>[t+r*cos(i*2*PI/n),y+r*sin(i*2*PI/n)])
// a moulding that follows such an arch: h high, and d deep from o metres out
function moulding(g,t,y,w,rise,h,d,colour,o=0,n=6){
 let P=(u,k,b)=>at3(g,t+u*w,-b,y+rise*(1-4*u*u)+k),q=o+d,put=(p,out)=>face('trim',p,out,colour,8,FLAT)
 for(let i=0;i<n;i++){let u=i/n-.5,v=u+1/n;put([P(u,0,q),P(v,0,q),P(v,h,q),P(u,h,q)],ahead(g,-1));put([P(u,h,o),P(v,h,o),P(v,h,q),P(u,h,q)],up);put([P(u,0,o),P(v,0,o),P(v,0,q),P(u,0,q)],[0,-1,0])}
 for(let s of [-.5,.5])put([P(s,0,o),P(s,0,q),P(s,h,q),P(s,h,o)],aside(g,s))}
// the white stones round a window: a flat frame, and every second stone at its sides longer
function dressed(g,t,y,w,h){plate(g,straight(t,y,w,h),.07,TRIM);let n=Math.max(2,Math.round(h/.42));for(let s of [-1,1])for(let i=0;i<n;i+=2)box_('trim',g,t+s*(w/2+.05),0,y+i*h/n,.26,h/n,.12,TRIM)}
const pipe=(f,a,b,y0,y1)=>box_('trim',f,a,b,y0,.1,y1-y0,.1,PIPE,13)
// a corner of larger pale stones from y0 up: d metres into the two walls that meet there
function quoins(f,a,b,s,y0,n,colour){for(let i=0;i<n;i++){let [w,d]=i%2?[.45,.8]:[.8,.45];box_('trim',f,a+s*(w/2-.05),b+d/2-.05,y0+i*.42,w,.39,d,colour)}}
// battlements round the top of a block, with white caps
function battlements(f,a0,a1,b0,b1,y,n,h=.95){
 for(let w of wallsOf(f,a0,a1,b0,b1)){cornice(w,y-.45,.22,.14,TRIM);let g=grid(w.x,w.z,-w.nz,w.nx),step=w.l/(2*n-1)
  for(let i=0;i<n;i++){let t=(i*2-(n-1))*step;box_('shell',g,t,.17,y-.05,step+.02,h,.36,SAND,COURSED);box_('trim',g,t,.17,y+h-.06,step+.12,.16,.48,TRIM)}}}

// ---------------------------------------------------------------- the hall towards the junction
function hall(){
 let f=HALL,pale=0xe8dfc9;level(gnd(...f.at(5,3)))
 clipped(f,0,10.3,0,17.9,-1.6,5.1,4.35,.76)
 box_('shell',f,5.15,.02,-1.6,10.5,2.5,.3,FOOT,COURSED);box_('shell',f,5.15,.06,.9,10.4,.78,.2,BAND)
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
 mass(f,.1,7.4,17.9,23.5,-1.6,4.7,SAND,{type:COURSED,top:null,sides:[2,3]})
 face('shell',[at3(f,-.35,17.9,4.55),at3(f,-.35,23.5,4.55),at3(f,3.6,23.5,6.9),at3(f,3.6,19.6,6.9)],[-f.ux,1.6,-f.uz],TILES,11);face('shell',[at3(f,7.8,17.9,4.55),at3(f,7.8,23.5,4.55),at3(f,3.6,23.5,6.9),at3(f,3.6,19.6,6.9)],[f.ux,1.6,f.uz],TILES,11);box_('trim',f,-.35,20.7,4.42,.13,.13,5.6,TRIM,13)
 for(let t of [-.5,.5])window_(f,.1,19.3,2,t,2.35,.78,1.6,TRIM,{round:false,rim:.16,nxw:2,nyw:3,bar:0xf1eee6})
 window_(f,.1,21.8,2,0,1,1.45,3,TRIM,{glass:false,dark:0x2b2e30,rim:.36});{let g=look(f,.1,21.8,2),[x,z]=g.at(0,-.13);panel(store('rail',x,z),x,z,gnd(...f.at(5,3))+1,gnd(...f.at(5,3))+3.4,1.4,g.uz,-g.ux,C3(0xe9e8e2),NOWIN,[17,.3,0,0],2.4)}}

// ---------------------------------------------------------------- the rooms beside the hall
// two storeys in an L: a gable towards the street, another towards the hall, which is cream like it, and a lean-to in the corner behind
function rooms(f){
 let g=look(f,-.4,-4.35,2),low=gnd(...f.at(-1,.3))-gnd(...f.at(-1,10)) // t on this side runs towards the hall
 gabled(f,1.7,7.2,-7.5,4.6,-4,7.6,2,SAND,COURSED,{ends:[[PLASTER,8],null]})
 mass(g,-3.15,3.15,0,4.85,-4,7.7,SAND,{type:COURSED,top:null,sides:[2]});mass(g,-3.15,3.15,0,4.85,-4,7.7,PLASTER,{top:null,sides:[3]})
 gable(g,6.3,-4,7.7,2.2,.3,SAND,COURSED,TRIM);slopes(g,-3.15,3.15,.15,4.85,7.7,2.2)
 box_('shell',f,4.45,-7.45,6.5,.95,3.9,.6,PLASTER);box_('trim',f,4.45,-7.45,10.4,1.2,.2,.85,TRIM)
 // two pairs of sash windows in a white frame, and a slit with louvres above them
 for(let [y,h] of [[.9,2.3],[4.75,2.2]]){dressed(g,0,y-.3,2.8,h+.6);for(let t of [-.62,.62])opening(...g.at(t,0),y,.95,h,g.uz,-g.ux,TRIM,{round:false,rim:0,nxw:3,nyw:4,bar:0xd8d4c8})}
 plate(g,straight(0,7.75,.72,1.45),.07,TRIM);plate(g,straight(0,8.15,1.15,.6),.07,TRIM);opening(...g.at(0,0),8,.3,.95,g.uz,-g.ux,TRIM,{round:false,glass:false,rim:0,dark:0x4b4a45})
 box_('trim',g,0,-.02,.44,6.34,.13,.1,RUST);pipe(g,3,-.1,-3,7.6)
 {let w=look(f,1.7,3,2);dressed(w,0,4.9,1.4,2.1);opening(...w.at(0,0),5.1,.95,1.7,w.uz,-w.ux,TRIM,{round:false,rim:0,nxw:3,nyw:4,bar:0xd8d4c8})}
 for(let t of [-5.2,-1.4])window_(f,7.2,t,3,0,4.4,1.1,2.1,TRIM,{round:false,nxw:2,nyw:3})
 // the lean-to: a grey door up three steps, and a double window
 mass(f,-.2,1.75,-1.2,6.05,-4,3.5,SAND,{type:COURSED,top:null,sides:[2]});face('shell',[at3(f,-.62,-1.2,3.36),at3(f,-.62,6.05,3.36),at3(f,1.75,6.05,4.75),at3(f,1.75,-1.2,4.75)],[-f.ux,1.7,-f.uz],TILES,11)
 box_('trim',f,-.64,2.43,3.22,.12,.13,7.25,TRIM,13);pipe(f,-.3,5.92,-2,3.3)
 window_(f,-.2,.3,2,0,low+.5,.95,2.1,TRIM,{round:false,glass:false,rim:.07,dark:0x767c7f});for(let i=0;i<3;i++)box_('shell',f,-.35-i*.3,.3,low-1,.31,1.48-i*.17,1.3,0x6b6a66)
 window_(f,-.2,3.9,2,0,1.75,1.5,1.35,TRIM,{round:false,rim:.15,nxw:2,nyw:2,bar:TRIM})}

// ---------------------------------------------------------------- the church: four arms under steep roofs that cross
// one of the two great windows: five lights between thick white stones, with cream panels at their foot
function great(g,t,y,h=5.1,w=3.3){
 let [x,z]=g.at(t,0);dressed(g,t,y-.35,w+1,h-1.3);opening(x,z,y,w,h,g.uz,-g.ux,TRIM,{rim:.5,nxw:5,nyw:1,bar:0x8d9290});hood(x,z,y,w+.55,h+.27,g.uz,-g.ux,TRIM)
 for(let i=1;i<5;i++){let u=(i/5-.5)*w;box_('trim',g,t+u,-.16,y,.17,h-w/2+Math.sqrt(w*w/4-u*u),.2,TRIM)}
 for(let i=0;i<5;i++)box_('trim',g,t+((i+.5)/5-.5)*w,-.12,y,w/5-.16,1.2,.06,CREAM)
 box_('trim',g,t,-.1,y-.35,w+1,.35,.34,TRIM)}
const course=(g,l,y=2.42)=>box_('trim',g,0,-.03,y,l,.14,.16,RUST) // a thin course of rusty stones that runs round the walls
function church(){
 let f=CHURCH,arm=look(f,-.3,10.7,2),south=look(f,10.3,25,1);level(gnd(...f.at(-1,10)))
 rooms(f)
 gabled(arm,-4.65,4.65,0,20.5,-4,7.3,5.6,SAND,COURSED);gabled(f,5.25,15.35,4.6,25,-4,8.8,4.6,SAND,COURSED,{ends:[[PLASTER,8],[SAND,COURSED]]})
 mass(f,19.9,26.6,11.7,19.8,-4,2.4,PLASTER,{top:0x9a978f})
 great(arm,.45,2.75);course(arm,9.4);great(south,.3,4.95);course(south,10.2);box_('trim',south,0,-.05,4.6,10.2,.2,.18,TRIM)
 window_(f,10.3,25,1,0,11.2,.5,.95,TRIM,{round:'point',glass:false,rim:.2,dark:0x4b4a45});window_(f,10.3,4.6,0,0,11.1,.4,1.15,TRIM,{round:false,glass:false,rim:.14,dark:0x4b4a45});box_('trim',f,10.3,4.75,13,.75,1.6,.75,TRIM)
 for(let t of [6.5,14])window_(f,20.2,10.7,3,t-10.7,2,1.2,3,TRIM,{nxw:2,nyw:3});for(let b of [18,22])window_(f,15.35,b,3,0,3.4,1.3,3.6,TRIM,{nxw:2,nyw:4})
 tower(f);porch(f)}

// ---------------------------------------------------------------- the tower, 26 metres to the point of its spire
function tower(f){
 let a=1,b=16.95,[x,z]=f.at(a,b)
 for(let w of mass(f,a-2.7,a+2.7,b-2.65,b+2.65,-4,15.3,SAND,{type:COURSED,top:0x6b665d})){
  let g=w.g;cornice(w,11.5,.22,.15,TRIM);cornice(w,2.42,.16,.12,RUST)
  // two louvred lights under a low white arch
  dressed(g,0,12,2.75,1.6);plate(g,arched(0,12,2.75,2.5,.5),.08,TRIM);plate(g,arched(0,12.2,2.15,2,.4),.11,0x2c2b29)
  for(let i=0;i<6;i++)box_('trim',g,0,-.13,12.32+i*.27,2.1,.05,.05,0x8a857a);box_('trim',g,0,-.12,12.2,.24,1.95,.12,TRIM);moulding(g,0,14,2.95,.5,.14,.2,TRIM)}
 box_('shell',f,a,b,-4,5.64,6.42,5.54,SAND,COURSED);battlements(f,a-2.7,a+2.7,b-2.65,b+2.65,15.4,3,.7)
 let g=look(f,a-2.7,b,2),s=look(f,a,b+2.65,1),own=(w,t,y,W,h,more)=>opening(...w.at(t,-.08),y,W,h,w.uz,-w.ux,TRIM,{rim:.12,bar:0x5d5347,...more})
 dressed(g,0,7.1,1.35,2.5);own(g,0,7.4,.75,1.95,{round:'point',nxw:1,nyw:4});dressed(s,0,7.9,1.7,2.5);own(s,0,8.2,1,1.9,{round:'point',nxw:2,nyw:3})
 dressed(g,0,2.6,2.5,2);for(let t of [-.62,0,.62])own(g,t,2.95,.52,1.3,{nxw:1,nyw:4,rim:.03});hood(...g.at(0,0),2.95,2.3,1.55,g.uz,-g.ux,TRIM,true,.16)
 turned('shell',x,z,[[1.5,15.3],[1.45,16.2],[.62,21.6],[.66,21.75],[.05,26.4]],8,0x76838a,8,PI/8);turned('trim',x,z,[[.05,26.3],[.17,26.7],[.02,27.5]],6,TRIM)}

// ---------------------------------------------------------------- the way in at the foot of the tower: a brown door under a white cornice, a parapet with sunk panels and a niche on the corner
function porch(f){
 let y0=gnd(...f.at(1.7,23.4))-gnd(...f.at(-1,10)),d=look(f,1.675,22.9,1),m=look(f,1.5,22.9,1),s=look(f,-.75,21.25,2)
 mass(f,-.75,3.3,19.6,22.9,-4,5.95,SAND,{type:COURSED,top:0x8b877d,sides:[1,2]})
 plate(d,arched(0,y0-.3,1.75,5.05-y0,.25),.04,0x4a3324);plate(d,arched(0,4.1,1.5,.6,.2),.07,0x5a4030,19,[3,2,.03,.2]) // two leaves, and leaded glass over them
 for(let t of [-.41,0,.41])box_('trim',d,t,-.05,y0+.05,.05,3.9-y0,.03,0x2c1e15,13);box_('trim',d,0,-.07,3.93,1.75,.15,.1,0x5d4331,13)
 for(let i=0;i<3;i++){let w=1.72+i*.32,o=.08+i*.1;for(let k of [-1,1])box_('trim',d,k*(w/2+.09),-o/2,2.5,.18,2.1+i*.13,o,i%2?0xe4dfd1:TRIM);moulding(d,0,4.6+i*.17,w+.36,.26,i<2?.2:.42,o,i%2?0xe4dfd1:TRIM)} // white stones that step back towards the door
 for(let k of [-1,1])box_('shell',d,k*1.15,-.14,-2,.52,4.5,.34,SAND,COURSED)
 moulding(m,0,5.2,3.8,.36,.2,.32,TRIM);moulding(m,0,5.4,4,.36,.24,.52,TRIM)
 const wall=(g,l,merlons)=>{box_('shell',g,0,.18,5.85,l,.75,.3,SAND,COURSED);box_('trim',g,0,.16,6.6,l,.13,.46,TRIM);for(let t of merlons){box_('trim',g,t,.14,5.8,.8,1.15,.44,TRIM);box_('trim',g,t,.14,6.95,.92,.15,.6,TRIM);for(let k of [-.19,.19])opening(...g.at(t+k,0),6.05,.22,.7,g.uz,-g.ux,TRIM,{round:'point',glass:false,rim:0,dark:CREAM})}}
 wall(m,4,[1.2,-.1,-1.38]);wall(s,3.2,[.95,-.35])
 // a round window with three curved stones, and the drainpipe at the tower
 plate(s,straight(-.35,3.8,1.6,1.75),.06,TRIM);plate(s,disc(-.35,4.68,.62),.09,0xa8a294);for(let i=0;i<3;i++){let u=PI/2+i*2*PI/3;plate(s,disc(-.35+.3*cos(u),4.68+.3*sin(u),.27,10),.11,TRIM);plate(s,disc(-.35+.3*cos(u),4.68+.3*sin(u),.18,10),.13,0x8f8a7e)}
 pipe(f,-.86,19.72,-2,5.2);box_('trim',f,-.88,19.75,5.2,.26,.3,.26,PIPE,13)
 // the corner stands forward, turned half round, with a niche on top
 let q=grid(...f.at(-.6,22.75),f.uz-f.ux,-f.ux-f.uz),[x,z]=q.at(0,0),turn=PI/4+Math.atan2(q.uz,q.ux),k=y=>[[.96,y],[.82,y+.28]]
 box_('shell',q,0,0,-3,1.35,5.45,1.35,SAND,COURSED);turned('trim',x,z,k(2.45),4,RUST,8,turn);box_('shell',q,0,0,2.45,1.15,2.45,1.15,SAND,COURSED)
 turned('trim',x,z,[[.95,4.88],[.95,5.3],[.76,5.75]],4,TRIM,8,turn);box_('trim',q,0,.06,5.7,.98,1.95,.9,TRIM)
 opening(...q.at(0,-.39),6,.52,1.4,q.uz,-q.ux,TRIM,{round:'point',glass:false,rim:.09,dark:0xcdc2a8});turned('trim',...q.at(0,-.52),[[.06,5.85],[.26,6.05],[.29,6.2]],8,CREAM)
 for(let t of [-.47,.47]){box_('trim',q,t,-.42,5.6,.17,2.35,.2,TRIM);box_('trim',q,t,-.42,7.95,.25,.12,.28,TRIM)}
 let P=(t,b,y)=>at3(q,t,b,y),E=[[.42,7.6],[.24,7.85],[.09,8.2],[0,8.6]];face('trim',[...E.map(([t,y])=>P(t,-.44,y)),...E.slice(0,3).reverse().map(([t,y])=>P(-t,-.44,y))],ahead(q,-1),TRIM)
 for(let n of [-1,1])for(let i=0;i<3;i++){let [[t,y],[u,v]]=[E[i],E[i+1]];face('trim',[P(n*t,-.44,y),P(n*u,-.44,v),P(n*u,.4,v),P(n*t,.4,y)],[q.ux*n*(v-y),t-u,q.uz*n*(v-y)],0xd9d5c9)}
 // the stair turret beside the great gable
 mass(f,3.3,5.4,22.9,24.6,-4,9.1,SAND,{type:COURSED,top:0x8b877d});battlements(f,3.3,5.4,22.9,24.6,9.2,2,.6)
 for(let w of wallsOf(f,3.3,5.4,22.9,24.6).slice(1,3)){cornice(w,4.6,.2,.14,TRIM);cornice(w,2.42,.16,.12,RUST)}}

// ---------------------------------------------------------------- the brick hall with the white cross
const DARK=0x8a7060
function brickHall(){
 let f=CROSS,W=10.5,E=4.6;level(gnd(...f.at(5,1)));gabled(f,0,W,0,21.7,-1.2,E,1.75,DARK,20,{roof:0x77726a,cope:0xd8cfb8})
 for(let a of [.3,W-.3])box_('trim',f,a,-.06,-1.1,.6,E+1.1,.16,0xd8cfb8,8)
 cross(f,W/2,-.12,2.1,2.7,0xf6f4ee)
 for(let [a,s] of [[0,-1],[W,1]])for(let i=0;i<6;i++){let b=.4+i*4.15;box_('trim',f,a+s*.14,b,-1.2,.36,E+1.1,.5,0xd8cfb8,8)
  if(i<5)window_(f,a,b+2.08,s<0?2:3,0,.9,1.7,3,0xd8cfb8,{round:false,rim:.12,nxw:2,nyw:3})}
 mass(f,-13.2,.1,12.1,19.8,-1.6,4,0xe3ddcc,{top:0xcbc9c2});for(let a of [-10.4,-6.6,-2.8])window_(f,a,12.1,0,0,1.6,1.6,1.3,0xf4f1e8,{round:false,rim:.1,nxw:2,nyw:1})}

// ---------------------------------------------------------------- walls and fences
// one piece of a low wall from p to q with a white railing on it, or solid to the top. look: its colour, what it is built of, the colour of its top, how high the railing is
const CREAMY=[GARDEN,8,0xe6dab6,.52],ROUGH=[SAND,COURSED,0xb5a78f,.95]
function wallPiece(p,q,high,rail,[colour,type,top,bars]=CREAMY){
 let l=hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/1.3)),dx=(q[0]-p[0])/l,dz=(q[1]-p[1])/l
 for(let i=0;i<n;i++){let t=(i+.5)*l/n,x=p[0]+dx*t,z=p[1]+dz*t,ends=[-.5,.5].map(k=>gnd(x+dx*l/n*k,z+dz*l/n*k)),lo=Math.min(...ends)-.3,hi=(ends[0]+ends[1])/2+high,s=store('trim',x,z)
  block(s,x,z,lo,hi-lo,l/n+.01,.24,dz,-dx,C3(colour),type,.3);block(s,x,z,hi,.09,l/n+.01,.34,dz,-dx,C3(top),13)
  if(rail)panel(store('rail',x,z),x,z,hi+.1,hi+.1+bars,l/n,dz,-dx,C3(0xf0eee6),NOWIN,[17,.3,0,0],bars)}
 furniture.push([...p,...q,.14,false])}
function pillar(x,z,h=2,w=.5,[colour,type]=CREAMY){let g=gnd(x,z),s=store('trim',x,z);block(s,x,z,g-.3,h-.05,w,w,HALL.uz,-HALL.ux,C3(colour),type,.3);block(s,x,z,g+h-.35,.09,w+.14,w+.14,HALL.uz,-HALL.ux,C3(TRIM),13);level(g);turned('trim',x,z,[[w*.84,h-.26],[.02,h-.26+w*.52]],4,TRIM,13,PI/4+Math.atan2(HALL.uz,HALL.ux));furniture.push([x,z,x,z,w/2+.02,false])}
const WALL=[[2718.4,1878.4],[2717.7,1876.7],[2714.5,1876.6],[2711.3,1876.7],[2709.2,1879.3],[2706.4,1882.7],[2703.4,1886.2],[2701.2,1888.6]] // from the corner of the hall to the gateway of the church
function gardenWall(){WALL.slice(1).forEach((q,i)=>{let ends=!i||i===WALL.length-2;wallPiece(WALL[i],q,ends?1.4:.95,!ends);if(i<WALL.length-2)pillar(...q,i<3?1.95:2.15)})}
// South of the porch: a low stone wall with white bars, a white gate that stands open, and on along the pavement to the plot next door,
// where creepers cover it (their hedge is in city/annandale-around.js)
const GATE=[[2680.7,1920.3],[2679.6,1921.5]],ON=[[2679.6,1921.5],[2679.55,1922.9],[2679.5,1926.5],[2679.7,1930.8]]
function southWall(){
 wallPiece(CHURCH.at(4.2,24.65),GATE[0],1,true,ROUGH);for(let q of GATE)pillar(...q,2.2,.55,ROUGH);wallPiece(ON[0],ON[1],.95,true,ROUGH);ON.slice(2).forEach((q,i)=>wallPiece(ON[i+1],q,.5,false,ROUGH));pillar(...ON.at(-1),1.9,.62,ROUGH)
 let [a,b]=GATE,x=b[0]+.95,z=b[1]+.35;panel(store('rail',x,z),x,z,gnd(...b)+.08,gnd(...b)+1.95,1.2,-.35,.94,C3(0xf2f1ec),NOWIN,[17,.3,0,0],1.87)}
// a blue board with the name of the church: its middle, how high its foot hangs, its size, and the way it faces
function board(x,z,y,w,h,nx,nz,lines){
 let g=gnd(x,z);block(store('trim',x,z),x,z,g+y,h,w,.06,nx,nz,C3(0x2c4f9e),13,.3);for(let k of [-1,1])pole(0x8e9396,x+k*(w/2-.07)*nz-nx*.06,(y+h)/2,z-k*(w/2-.07)*nx-nz*.06,.07,y+h,.07)
 for(let [text,at,size] of lines)CITY.forecourt.word(text+'|#ffffff',x+nx*.05,g+y+h*at,z+nz*.05,size,w*.9,nx,nz)}
const NAME='GARDENS PRESBYTERIAN CHURCH',TIME='Sunday Service at 10:00am'
function boards(){board(2712,1878,1.45,1,1.5,-.481,-.877,[[NAME,.82,.1],[TIME,.62,.1]]);board(2680.1,1923.6,2.15,1.7,.9,-.5,.866,[[NAME,.7,.17],[TIME,.36,.17]])}
function palisade(line){ // white palings
 line.forEach(([x,z],i)=>{let g=gnd(x,z);block(store('trim',x,z),x,z,g-.3,1.85,.09,.09,.873,-.487,C3(0xf1f0ec),13);if(!i)return
  let [u,v]=line[i-1],l=hypot(x-u,z-v),n=Math.ceil(l/2.6),dx=(x-u)/l,dz=(z-v)/l
  for(let k=0;k<n;k++){let X=u+dx*l*(k+.5)/n,Z=v+dz*l*(k+.5)/n,h=gnd(X,Z);panel(store('rail',X,Z),X,Z,h+.05,h+1.5,l/n,dz,-dx,C3(0xf4f3ef),NOWIN,[17,.3,0,0],1.45);block(store('trim',X,Z),X,Z,h+1.18,.07,l/n,.04,dz,-dx,C3(0xf4f3ef),13)}
  furniture.push([u,v,x,z,.06,false])})}
function garden(){
 let f=CROSS;palisade([f.at(-13.35,-5.6),f.at(-6.6,-5.3)]);palisade([f.at(-2.6,-5.15),f.at(0,-5),f.at(18.3,-5),f.at(18.6,-2.1)])
 for(let [a0,a1] of [[-13.3,-6.7],[-2.5,18.2]])CITY.forecourt.lowWall([a0,a1].map(a=>f.at(a,-4.9-.045*Math.max(0,-a))),.42,0x4c3f3a,20,.24)
 for(let i=0;i<11;i++){let [x,z]=f.at(5.5+i*1.2,-3.9+.4*hash(i,2)),k=.8+.5*hash(i,5);shape(shrub,new T.Color(0x7f9a58).multiplyScalar(1+.2*hash(i,1)),x,k*.42,z,k*1.4,k,k*1.2,0,i)}}

// Where the walls of the church and its hall stand, all in one. The map's outline reaches half a metre to two metres too far towards Upper Orange Street
const OUTLINE=[[2715.2,1880.5],[2713.7,1877.9],[2710.8,1879.5],[2712.2,1882.2],[2698.1,1889.9],[2698.8,1890.6],
 ...[[-.4,-1.2],[-.2,-1.2],[-.2,6.05],[-.3,14.2],[-1.8,14.2],[-1.8,19.7],[-.75,19.7],[-.75,21.95],[-1.55,22.75],[-.6,23.7],[.2,22.9],[3.3,22.9],[3.3,24.6],[5.25,24.6],[5.25,25],[15.35,25],[15.35,18.5]].map(q=>CHURCH.at(...q)),
 [2697.5,1922.3],[2697.9,1925.5],[2699.5,1925.3],[2703.2,1928.5],[2708.3,1922.4],[2703.4,1918.2],[2706.2,1914.9],[2703.4,1912.6],[2704.7,1911.2],[2701.9,1908.8],[2703.7,1906.6],[2699.2,1902.7],[2705.1,1895.8],[2706.1,1897.3],[2723.6,1887.7],[2718.7,1878.6]]
const APRON=[[2684.6,1911],[2678.7,1912.6],[2677.8,1917],[2677.4,1921],[2677.2,1931],[2679.6,1931],[2679.4,1921.6],[2680.7,1920.1],[2683,1918.2],[2684.6,1915.5]] // tarmac up to the door
const BARE=[[2690,1886],[2697,1892],[2686,1913],[2677,1914],[2677,1905]] // no garden wall between the church and the street
// ---------------------------------------------------------------- into the tables
CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||i!==5||j!==3||data.church)return;data.church=true
 const {within}=CITY.crossing
 for(let [x,z,floors,paint,draw] of [[2712,1886,2,PLASTER,()=>{hall();church()}],[2720,1910,2,DARK,brickHall]]){
  let b=data.B.find(b=>b[5]!=='roof'&&within(x,z,b[2]));if(b){Object.assign(b,{0:floors,paint,draw,route:true,2:draw===brickHall?b[2]:OUTLINE});delete b.front;delete b.roof}} // route: no drainpipe of its own, which would stand in the middle of a gable
 if(data.walls)data.walls=data.walls.filter(w=>!within(w[0],w[1],BARE))
 let local=data.local??=[];local.push([...CROSS.at(9,-3),14,garden],[2710,1881,12,gardenWall],[2681,1925,9,southWall],[2679,1920,12,()=>CITY.forecourt.pave([APRON],'tar',.075)],[2712,1878,2,boards])})
}
