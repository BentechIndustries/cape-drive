'use strict' // keeps the names of the functions below out of the game's own
// Lidford Road in Plumstead, from Brampton Road by the railway to Honiton Road: every house with its garden wall, gate and drive, the trees
// and the poles. Read off Street View of October 2026 and off aerial pictures by eye, which were only looked at. The outlines were set beside
// those of the open map. A place is [s,d]: metres from the west end, and metres from the middle of the road, below zero on the north side.
//
// Heights are what matters here. The houses on the north side are old ones with high rooms: 3.6 to 4 m to the eaves and 7 to 8.5 m to the
// ridge. Most of those on the south side are low, 3 m and 5 to 6 m. Three have an upper floor (H4, S2, S4), two have one in part of the house
// (the garage of H14 and the east end of S16), and two have rooms in the roof (H13, S3). Each was measured in a picture taken right in front.
{
const P=CITY.placeKit(),M=CITY.mason,DEG=-17.51,K=P.frame(7883.6,11547.4,DEG)
const NORTH=-5.5,SOUTH=5.05 // the garden walls. The road bends a little at Ashbury Road, and the walls bend with it
const bend=s=>-.33*(1-Math.min(1,Math.abs(s-200)/(s<200?200:168)))
const WHITE=0xf4f2eb,CREAM=0xeee4c6,BLACK=0x1d2022,TAN=0xb39a78,CONCRETE=0xa9a59c,GREEN=0x1f5a44,TIMBER=0x6d4630,GREY=0x8d9296,DARK=0x2a333b
const TILE=11,IRON=12

// ================================================================ houses
// A house has a frame of its own at [s,d], turned against the road: most plots here lie askew to it. Its wings are given by the edges of
// their roofs, and the walls stand .4 m further in
const HOMES=[],home=(s,d,turn,wings,more,stacks)=>{let F=P.frame(...K.at(s,d),DEG+turn);HOMES.push([F,wings]);P.build(F,wings,more&&(y=>more(F,y)),stacks);return F}
const roof=(r,h,look)=>{let v=look.over??.4;return {r:[r[0]+v,r[1]-v,r[2]+v,r[3]-v],h,over:v,win:0,...look}}
const hip=(r,h,pitch,look)=>roof(r,h,{roof:'hip',pitch,...look}),gable=(r,h,pitch,run,look)=>roof(r,h,{roof:'gable',pitch,run,...look})
const lean=(r,y,to,look)=>roof(r,.12,{y,roof:'lean',to:[to],pitch:.2,over:.12,...look}) // the roof of a veranda alone
const flat=(r,h,look)=>({r,h,roof:'flat',rim:.25,win:0,col:0xdcdcd6,...look}),SIDES=[2.9,.42,.95,2.35] // windows of the walls that are not seen from the street
// a window on the wall at p, seen from the way n: w wide and h high, its foot y above the floor
const pane=(F,p,n,y,w,h,{frame=WHITE,nx=2,ny=2,rim=.09,sill=true}={})=>{let g=P.wallAt(F,p,n);M.opening(...g.at(0,-.01),y,w,h,g.uz,-g.ux,frame,{round:false,nxw:nx,nyw:ny,bar:frame,rim});if(sill)M.box_('trim',g,0,-.08,y-.18,w+.25,.08,.2,frame,13)}
const row=(F,ds,o,to,...rest)=>{for(let d of ds)pane(F,[d,o],[0,to],...rest)}
// something flat on a wall: a door, a panel, a board under a roof
const plate=(F,d,o,to,y,w,h,col,type=13,out=.05)=>M.box_('trim',P.wallAt(F,[d,o],[0,to]),0,-out/2,y,w,h,out,col,type)
const posts=(F,ds,o,y,col=WHITE,w=.16)=>{for(let d of ds)P.post(F,d,o,y,w,col)}

// green stripes on a roof of clear sheets
const stripes=(F,a,b,c,e,y)=>{for(let o=c+.5;o<e;o+=1.7)P.slab(F,'trim',(a+b)/2,o+.4,y,.06,b-a,.8,0x7fae90,IRON)}

// ---------------------------------------------------------------- the north side, from the railway eastwards
// H1: a cottage with rooms 3.6 m high under green iron, a gable to the street and a veranda. A canopy of green cloth over the cars
home(33,-11.7,0,[hip([2,13,-14.6,-1.9],3.6,.6,{col:0x7ba58b,tile:IRON,wall:CREAM,win:SIDES,wins:{'o+':0},on:[[6.4,7.4,-12.9,-11.7,'glass'],[7.6,8.6,-12.9,-11.7,'glass']]}),gable([8,13,-6,0],3.6,.72,'o',{col:0x7ba58b,tile:IRON,wall:CREAM,barge:WHITE}),
 lean([0,8,-2.4,0],3,'o-',{col:0x94b597,tile:IRON}),lean([0,2.4,-9,-2.4],3,'d+',{col:0x94b597,tile:IRON}),{r:[13,17,-8,-1.2],h:2.95,roof:'lean',to:['d-'],pitch:.12,over:.2,win:0,col:0x7ba58b,tile:IRON,wall:CREAM}],
 (F,y)=>{row(F,[10.5],-.4,1,.9,1.5,1.7,{nx:3});row(F,[15.1],-1.2,1,1.9,1.5,.5,{nx:2,ny:1});row(F,[4],-2.3,1,.8,1.1,1.8);plate(F,6.2,-2.3,1,0,1,2.3,0x5a3a28,7);posts(F,[.25,2.8,5.3,7.8],-.25,y+3.1)
  posts(F,[.25],-8.7,y+3.1)},[[3.4,-6.4,6.2,CREAM,.6,.6]])
// the canopy: four sloping sides on black posts
{let F=K;P.near(K,45,-8.3,7,()=>{let y=K.level(45,-8.3),q=[[41.2,-10.8],[49,-10.8],[49,-5.9],[41.2,-5.9]],top=[[43.6,-8.3],[46.6,-8.3]],at=(p,h)=>{let [x,z]=K.at(...p);return [x,y+h,z]};M.level(0)
 for(let [i,j,...t] of [[0,1,1,0],[1,2,1],[2,3,0,1],[3,0,0]]){let p=[at(q[i],3),at(q[j],3),...t.map(k=>at(top[k],4.1))],m=[(q[i][0]+q[j][0])/2-45,(q[i][1]+q[j][1])/2+8.35],[u,v]=K.toWorld(Math.sign(Math.round(m[0]))*.4,Math.sign(Math.round(m[1]))*.45);for(let s of [1,-1])M.face('trim',p,[u*s,s,v*s],0x3d918c,13)
  let e=[at(q[i],2.65),at(q[j],2.65),at(q[j],3),at(q[i],3)];for(let s of [1,-1])M.face('trim',e,[u*s,0,v*s],0x17382c,13)}
 for(let [d,o] of q)P.post(F,d,o,y+3,.1,BLACK)})}
home(43,-36,0,[flat([0,11,0,6.6],3,{wall:0xe6e4dd,win:SIDES,on:[[3.4,9,.8,6,'solar']]})]);home(56.6,-35,0,[flat([0,8.4,0,6.8],3.1,{wall:0xeeeeea,win:SIDES})])
// H2: green tiles, a wide gable to the street, a deep veranda on columns, a flat wing with a row of teeth under its parapet, and a narrow
// garage under red tin that runs back from the garden wall
home(64.5,-11.5,0,[hip([0,13.5,-16.8,-1.8],3.55,.5,{col:0x86a883,tile:TILE,wall:CREAM,win:SIDES,wins:{'o+':0}}),gable([7.9,13.5,-6,0],3.55,.62,'o',{col:0x86a883,tile:TILE,wall:CREAM,barge:WHITE}),
 lean([-.4,7.9,-2.6,.2],3,'o-',{col:0x86a883,tile:TILE,pitch:.3}),flat([13.4,20,-12.3,-.6],3.8,{wall:CREAM,win:SIDES,wins:{'o+':0}}),flat([4.6,9.2,-20.4,-16.4],3.1,{wall:CREAM,win:SIDES,on:[[5,8.8,-19.8,-17.2,'solar']]})],
 (F,y)=>{row(F,[10.7],-.4,1,.95,1.7,1.4,{nx:3,frame:0xe9e4d2});row(F,[2.6,5.4],-2.2,1,.5,1.5,2,{nx:3});row(F,[14.3],-.6,1,1.6,1.1,1.3,{nx:5,ny:6,sill:false});plate(F,17.3,-.6,1,1.2,2.8,1.5,0xe8e6df,6,.12);posts(F,[0,2.6,5.2,7.6],-.1,y+3.05,WHITE,.3)
  for(let i=0;i<18;i++)plate(F,14.2+i*.32,-.6,1,3.15,.16,.3,WHITE,13,.1);plate(F,10.7,-.4,1,4.25,.7,.35,0x8a8e90,13)},[[3,-6.4,6.7,WHITE,.6,.6]])
home(80.4,-6.35,15.3,[flat([0,3.2,-14.4,0],2.7,{wall:CREAM,cap:0xb4543f,rim:.12,col:0xb4543f,doors:[['o+',1.6,2.5,2.1,0xf2f0ea]]})])
P.near(K,53.6,-16.3,5,()=>P.frame(...K.at(51.4,-12.6),DEG+15).shelter({r:[0,3.4,-7.4,0],h:2.5,col:WHITE}))
// H3: terracotta tiles that come down low over a bay window
home(86.3,-12,16.5,[hip([0,10.8,-19.1,0],3.65,.62,{col:0xb06a50,tile:TILE,wall:0xeee3c0,win:SIDES,dark:1,wins:{'o+':0},on:[[2.6,3.4,-15,-13.8,'glass']]})],
 (F,y)=>{let f=0x5d3a2c;row(F,[8],-.4,1,.95,2.6,1.75,{nx:5,frame:f});plate(F,8,-.4,1,-.3,3.6,.75,0x9a4f3c,20,.35);row(F,[4.4],-.4,1,.95,1.2,1.6,{nx:3,frame:f});plate(F,1.9,-.4,1,-.1,2.6,2.7,0x3a322c,13);plate(F,8,-.4,1,2.8,3.2,.16,0x7a2f2a,13,.5)},[[2.6,-12.2,6.8,0x7a5038,.7,.6]])
// H4: a garage under a low hipped roof, and a house of two full storeys, 6.6 m to the eaves, with a bay at either end
{let g={col:0x7a7e84,tile:TILE,wall:0xccd1d9},b={col:0x666b72,tile:TILE,wall:0xccd1da,f:2}
home(99.6,-10.5,0,[hip([0,8,-7.8,0],3.2,.5,{...g,doors:[['o+',3.5,5,2.25,0xf4f5f5]]}),hip([2.3,8,-10.4,-5],3.2,.5,g),flat([7.6,11.2,-4.6,-1.5],2.9,{wall:0xccd1d9})],F=>{for(let d of [.75,6.6])plate(F,d,-.4,1,2.35,.16,.35,0x33383c,13,.12)})
home(110,-10.3,0,[hip([0,16.6,-12,-.9],6.6,.4,{...b,win:[3,.4,1,2.5]}),hip([0,6.9,-6,0],6.6,.4,{...b,wins:{'d-':[3,.4,1,2.5]}}),hip([10.2,16.6,-6,0],6.6,.4,{...b,wins:{'d+':[3,.4,1,2.5]}})],
 F=>{row(F,[2.1,4.9],-.4,1,4.1,1.25,1.9,{ny:4});row(F,[2.3,4.6],-.4,1,.7,1.1,1.55,{ny:4});row(F,[12,14.6],-.4,1,4.1,1.25,1.9,{ny:4});row(F,[11.5,14.7],-.4,1,.7,1.1,1.55,{ny:4})
  row(F,[8.5],-1.3,1,3.7,2,1.9,{nx:3});plate(F,8.1,-1.3,1,0,2,2.4,0x39454f,7,.08);row(F,[9.8],-1.3,1,.8,.8,1.5);for(let [a,c,o] of [[0,6.9,-.4],[10.2,16.6,-.4]])plate(F,(a+c)/2,o,1,6.25,c-a-.8,.3,WHITE,13,.14)})}
// H5: a double garage with a flat roof, and a villa of the 1890s, all in turquoise: a decorated gable and a veranda with white ironwork
{let T_=0x8bcabb;home(131.3,-10.4,0,[flat([0,7.2,-7,0],3.65,{wall:T_,cap:T_,doors:[['o+',2,2.6,2.3,0x6d4a38],['o+',5.2,2.6,2.3,0x6d4a38]]})])
home(140.7,-12,0,[hip([0,14.6,-21.5,-2.6],4,.32,{col:0xd9dad6,tile:IRON,wall:T_,win:[3,.4,.9,2.7],wins:{'o+':0}}),gable([1.5,5.7,-7,.2],4.9,.85,'o',{col:0xd9dad6,tile:IRON,wall:T_,barge:WHITE}),lean([5.7,14.9,-3,-.2],3.4,'o-',{col:0xd3d5d1,tile:IRON,pitch:.16}),flat([11.6,17.6,-23.8,-16.4],3.3,{wall:0xeef0ee,win:SIDES})],
 (F,y)=>{row(F,[3.6],-.2,1,.85,1.5,2.4,{ny:2,rim:.16});for(let d of [2.15,5.05])plate(F,d,-.2,1,0,.28,4.6,WHITE,13,.08);for(let i=0;i<8;i++)for(let s of [-1,1])plate(F,3.6+s*(.25+i*.25),.05,1,6.45-i*.215-.34,.14,.3,WHITE,13,.05) // the fretwork under its edge
  row(F,[8.4,12.4],-3,1,.7,1.2,2.2);plate(F,10.4,-3,1,0,1.1,2.5,0x3a5a54,7);posts(F,[6.4,8.6,10.9,13,14.6],-.5,y+3.4,WHITE,.11);for(let [a,c] of [[6.4,8.6],[8.6,10.9],[10.9,13],[13,14.6]])P.railing(F,[a,-.5],[c,-.5],y+2.9,.5,WHITE,23)},[[1.6,-8.4,7.2,T_,.7,.7],[8.7,-10,7.4,T_,.8,.7]])}
// H6: brown tiles over a wall that is grey below and white above, with a porch in its left corner
home(166,-14,16.5,[hip([0,11.3,-16.8,0],3.75,.62,{col:0x8f7460,tile:TILE,wall:0x9fa4ab,win:SIDES,dark:1,wins:{'o+':0}})],
 (F,y)=>{for(let [m,w] of [[5.65,10.5]])plate(F,m,-.4,1,2.45,w,1.3,0xe9e9e6,8,.05);row(F,[7.9],-.4,1,1.05,2.1,1.7,{nx:4,ny:2,frame:0x5d3f30});plate(F,2.4,-.4,1,0,3.8,2.6,0x383736,13,.07);P.slab(F,'trim',.6,-.1,y-.2,2.75,.32,.32,0x9fa4ab,8);P.slab(F,'trim',4.4,-.1,y-.2,2.75,.32,.32,0x9fa4ab,8);plate(F,3.3,-.4,1,.05,1.1,2.4,0xdcdcd8,17,.12);plate(F,7.9,-.4,1,-.4,5.2,.5,0x9a5a44,20,.12)})
// H7: on the corner of Ashbury Road, a square house under a pyramid of dark grey tiles
home(182.1,-15.2,16.5,[hip([0,12.6,-12,0],3.55,.56,{col:0x686c73,tile:TILE,wall:0x9fa5ab,win:[2.9,.5,.95,2.4]}),flat([.4,12.2,-15.6,-11.8],2.7,{wall:0xe2ddcc,win:SIDES})],null,[[6.6,-6.8,7.3,0x55585c,.6,.6]])
// H8 and H9 behind their hedges on the other corner
home(210.9,-13.8,16.5,[hip([0,9.2,-12.7,0],3.5,.55,{col:0x93ab97,tile:IRON,wall:CREAM,win:SIDES})])
home(230.4,-14.8,2,[hip([0,11.2,-9.4,0],4,.62,{col:0x8b8479,tile:TILE,wall:0xe3ccb6,win:SIDES,wins:{'o+':0}}),hip([2.8,11.2,-14.6,-5],4,.55,{col:0x98928a,tile:TILE,wall:0xe3ccb6,win:SIDES}),gable([-.4,3.4,-7,.9],3.9,.6,'o',{col:0x8b8479,tile:TILE,wall:0xe3ccb6,barge:WHITE})],
 F=>{row(F,[5.2,8.6],-.4,1,.9,1.6,1.7,{nx:3});row(F,[1.5],.5,1,.9,1.2,1.7);for(let d of [.75,2.25])plate(F,d,.5,1,.9,.4,1.7,0x53606c,21,.07);plate(F,7.4,-.4,1,2.9,7,.18,WHITE,13,.16)},[[10,-6,7.6,CREAM,.6,.6]])
// H10 to H12: a low tiled house, a brick bungalow of the 1970s with its garage in front, and a new house with flat roofs
home(258,-12.4,0,[hip([0,11.6,-12.5,0],3,.5,{col:0x86837c,tile:TILE,wall:0xe6e2d6,win:SIDES}),flat([11.3,13.9,-14.5,-8.4],2.6,{wall:0xe6e4de})])
{let B=0xe2d5aa;home(273.3,-15.4,0,[gable([0,11.7,-12.3,0],2.9,.38,'d',{col:0x83594a,tile:TILE,wall:B,brick:1,win:SIDES,wins:{'o+':0}}),hip([7.2,14,-1.4,5.5],2.85,.28,{col:0x8b8884,tile:TILE,wall:B,brick:1,doors:[['o+',10.6,4.7,2.25,0x4e2f28]]})],
 F=>{row(F,[2.4],-.4,1,.9,2.2,1.4,{nx:3,frame:0x5d3f30});plate(F,5.6,-.4,1,0,1,2.2,0x4e2f28,7);plate(F,10.6,5.1,1,2.55,6.1,.55,WHITE,13,.25)})}
home(288.2,-12.9,0,[flat([0,5.3,-14.4,0],4,{wall:0xd3d4d2,wins:{'o+':0},win:SIDES}),flat([5,11.8,-14.5,-3.2],4,{wall:0xd3d4d2,win:SIDES,on:[[5.4,10.4,-12.2,-7.4,'solar']]}),flat([8.8,14.6,-17.2,-9.6],3.4,{wall:0xdcddda,win:SIDES})],F=>{row(F,[2.6],0,1,.5,3.2,1.9,{nx:3,ny:1,frame:0x3a3f43});row(F,[8],-3.2,1,.1,3,2.3,{nx:3,ny:1,frame:0x3a3f43})})
// H13: a long white house like a barn. The walls are 3.5 m high and the gable goes up to 7 m, with two small windows in it. Four
// dormers look west out of the roof
const DORMERS=[-23.4,-18.2,-12.8,-7.4]
home(306.4,-13.4,15.8,[gable([0,11.4,-27,0],3.5,.63,'o',{col:0x9a4438,tile:IRON,wall:0xf0f0ed,barge:0x4a2c28,win:[3.4,.35,.9,2.2],wins:{'o+':0},on:[[8.6,9.4,-4.6,-3.6,'glass'],[8.2,9,-11.6,-10.4,'glass'],[8.2,9,-16.8,-15.6,'glass'],[8.2,9,-22,-20.8,'glass']]}),...DORMERS.map(o=>gable([.6,4.8,o-1.75,o+1.75],1.45,.7,'d',{y:3.4,f:1,over:.25,col:0x9a4438,tile:IRON,wall:0xf0f0ed})),lean([11,13,-24,-.8],3,'d-',{col:0x9a4438,tile:IRON})],
 (F,y)=>{for(let o of DORMERS)pane(F,[.85,o],[-1,0],3.75,1.5,.95,{nx:2,ny:1,frame:0x4a4f54});row(F,[4,7.5],-.4,1,5,.75,.8,{nx:1,ny:1,frame:0x3a3f43,sill:false});row(F,[5.3],-.4,1,.9,1.3,1.4,{nx:3,ny:3});row(F,[8.9],-.4,1,1.4,.7,.6,{nx:1,ny:1});plate(F,5.7,-.4,1,3.1,10,.1,0xdcdcd8,13,.08);posts(F,[12.8],-1,y+3.05);posts(F,[12.8],-8,y+3.05);posts(F,[12.8],-16,y+3.05);posts(F,[12.8],-23.6,y+3.05)})
// H14: a tall narrow gable, a garage with a loft over it, 5.3 m to the eaves and 8 m to the top. Beside it a flat garage, and then the
// bungalow under rusty iron behind the trees
{let W=0xeceae4;home(329.2,-12.8,16.5,[gable([0,5.2,-12.6,0],5.2,1.08,'o',{over:.25,col:0x707277,tile:TILE,wall:W,f:2,win:[3,.3,.9,2.1],wins:{'o+':0},doors:[['o+',2.5,2.5,2.25,0xf4f4f2]]}),gable([.3,4.9,-24,-12.4],3,.3,'o',{col:0x8c6f5e,tile:IRON,wall:W}),flat([5,12.9,-9,-.6],3.55,{rim:0,wall:W,doors:[['o+',8.8,5.2,2.3,0xf4f4f2]]})],
 (F,y)=>{stripes(F,5,12.9,-9,-.6,y+3.66);plate(F,2.5,-.25,1,3.5,1.05,2,0x8fa6d6,7,.07);pane(F,[2.5,-.25],[0,1],6.3,.6,.6,{nx:2,ny:2,frame:0x4a5058,sill:false});plate(F,2.5,-.25,1,5.6,1.7,.08,0xc9ccd0,13,.7);plate(F,2.5,-.25,1,2.9,4.6,.12,0xdcdad4,13,.1)})
home(341.2,-16.4,16.5,[hip([0,11.3,-14,0],4,.6,{col:0x877066,tile:IRON,wall:0xcfcbc4,win:SIDES}),hip([7.2,16.6,-13.6,-3],4,.6,{col:0x877066,tile:IRON,wall:0xcfcbc4,win:SIDES}),lean([11.2,17,-3.4,-.8],3.3,'o-',{col:0x77736e,tile:IRON})],(F,y)=>{posts(F,[11.5,14.2,16.8],-1,y+3.3,WHITE,.11);for(let [a,c] of [[11.5,14.2],[14.2,16.8]])P.railing(F,[a,-1],[c,-1],y+2.75,.55,WHITE,23)},[[10.7,-7.4,8.9,0xb8a898,.8,.7],[13.4,-5,7.6,0xb8a898,.7,.7]])
P.near(K,327.8,-18.5,5,()=>{let F=P.frame(...K.at(325.6,-15.2),DEG+16.5);stripes(F,0,3.7,-6.4,0,F.level(1.8,-3.2)+2.84);F.shelter({r:[0,3.7,-6.4,0],h:2.5,col:0xdfe3dc})})}

// ---------------------------------------------------------------- the south side
// S1: on the corner of Brampton Road, askew to both, under a wide hipped roof of tan tiles with panels for the sun
home(10,9.4,33,[hip([0,17.9,0,16.2],3.3,.56,{col:0xb58a74,tile:TILE,wall:0xdfe0de,win:[2.9,.5,.9,2.3],on:[[4.7,12,2.9,4.3,'solar'],[6.8,10.8,5,6.2,'solar']]})]);home(22,12.6,14,[flat([0,3.7,0,5.2],2.8,{wall:WHITE,cap:0xa8483c,col:0xa8483c,rim:.1,doors:[['o-',1.85,2.6,2.15,0x3f7f7c]]})])
// S2: two storeys, the upper one set back over the tiled roof of the lower one, with shutters and a tall chimney at its west end
{let t={col:0x7d7774,tile:TILE,wall:0xe6e3d8};home(30,9.6,14.5,[hip([0,14.4,0,12.6],3.1,.42,{...t,win:[3,.5,.8,2.3]}),hip([-.3,11,4.4,12.4],6.35,.36,{...t,f:2,win:[3,.5,.9,2.3],wins:{'o-':0}}),flat([-1.4,6,12.4,16.8],3.1,{wall:t.wall,win:SIDES,on:[[-1,1.6,13,16.4,'solar']]}),flat([6.4,11.4,12.4,21],2.9,{wall:0xd8cbc4,win:SIDES,on:[[8.4,10.4,16.4,20.6,'solar']]}),flat([12.2,17,10.8,21.5],2.8,{wall:0xd8cbc4,win:SIDES})],
 F=>{for(let d of [1.9,5.3,8.8]){pane(F,[d,4.8],[0,-1],4.15,1.3,1.45,{nx:2});for(let s of [-1,1])plate(F,d+s*1.02,4.8,-1,4.1,.55,1.55,0xb9beb2,21,.07)}},[[-.7,7.6,8.1,0xe6e3d8,.9,.8]])}
P.near(K,20,13.2,4,()=>K.shelter({r:[18.6,21.6,11.7,15],h:2.5,col:0xf2f0ea,slats:1}))
P.near(K,39.4,-33,5,()=>K.shelter({r:[36.6,42.4,-36,-30.6],h:2.5,col:0xf2f0ea,slats:1}))
P.near(K,286.5,-21.5,4,()=>K.shelter({r:[285.3,287.7,-24.4,-19],h:2.6,col:0x9fd2b2}))
P.near(K,46,31.5,6,()=>P.frame(...K.at(42.6,27.8),DEG+14.5).shelter({r:[0,7,0,5.6],h:2.7,col:0xaab4ba}))
// S3: a steep gable to the street, 6.6 m high over eaves at 2.9 m, with a room in the roof and a dark flat roof on posts before the door
home(50.7,10.4,16.5,[gable([0,6.4,0,14.2],2.9,1.08,'o',{over:.3,col:0x9aa6b2,tile:IRON,wall:0xd6b684,win:SIDES,wins:{'o-':0},on:[2.4,5,8.6,11.2].map(o=>[1.5,2.2,o,o+.9,'glass'])}),flat([1.2,6,14,19.6],2.7,{wall:0xeeeeea,win:SIDES})],
 (F,y)=>{pane(F,[3.2,.3],[0,-1],4,1.2,.9,{nx:2,ny:1,frame:0x4a4138});row(F,[4.6],.3,-1,.7,1.5,1.5,{frame:0x4a4138});plate(F,2,.3,-1,0,1,2.1,0x3a2a22,7);P.slab(F,'trim',4.7,-1.1,y+2.55,.28,7,2.8,0x2b2e31,13);posts(F,[1.6,4.8,8],-2.3,y+2.55,0x2b2e31,.1);P.slab(F,'trim',0,-.05,y-.3,4.4,.14,.14,0x3a3f43,13)})
// S4: two storeys and red tiles, far back in its garden
home(60.3,19.8,0,[hip([0,14,0,11.2],6.25,.6,{col:0x97594a,tile:TILE,wall:0xeeece6,f:2,win:[3,.45,.95,2.4],wins:{'o-':0}}),flat([-.6,3.8,6.6,11.2],3,{wall:0xeeece6,win:SIDES})],F=>{row(F,[3.2,7,10.8],.4,-1,3.95,1.6,1.4,{nx:3,frame:0x6a4a3a});row(F,[3.2,10.8],.4,-1,.8,1.6,1.5,{nx:3,frame:0x6a4a3a});plate(F,7,.4,-1,0,1.1,2.2,0x5a3a28,7);plate(F,7,.4,-1,3.1,12.8,.16,WHITE,13,.2)},[[7,5.4,10.2,0xe0c9a2,.7,.7]])
// S5: its garage, with orange tiles and green boards along the gable
home(83.7,9.2,0,[gable([0,7.2,0,6.6],2.85,.7,'o',{col:0xbf6a42,tile:TILE,wall:0xf0efec,barge:0x2b5641,doors:[['o-',3.6,2.7,2.15,0xf4f4f2]]})],F=>plate(F,3.6,.4,-1,4,.35,.4,0x9a9d9c,13))
// S6: low and white under dark tiles, its garage beside it
home(96,11.2,0,[hip([0,15,0,12.8],2.85,.47,{col:0x7d746b,tile:TILE,wall:0xeeeeea,win:SIDES,wins:{'o-':0}}),hip([3,11.6,-.6,7],2.85,.47,{col:0x7d746b,tile:TILE,wall:0xeeeeea}),flat([-4.7,.5,2.7,19],2.95,{wall:0xf0f0ed,doors:[['o-',-2.3,2.6,2.2,0xd9cfae]]}),flat([9.6,14.8,12.4,18.4],2.5,{wall:0xe0ded6,col:0xa87058})],
 F=>{row(F,[5,9.2],-.2,-1,.8,1.9,1.45,{nx:4});row(F,[1.7,13.3],.4,-1,.8,1.4,1.45,{nx:3});plate(F,7.1,-.2,-1,0,1,2.1,0x5a3a28,7)},[[14.4,4,5.2,WHITE,.8,.6]])
// S7 behind its palings, with an open roof for a car, and the sheds beside it
home(116.3,12.4,0,[hip([0,14.7,0,12],3,.44,{col:0x575d68,tile:TILE,wall:0xd9d5c8,win:SIDES,on:[[4.2,6.6,1.7,3.6,'solar']]}),hip([7.6,13.4,-1.4,6],3,.44,{col:0x575d68,tile:TILE,wall:0xd9d5c8,win:[2.6,.55,.9,2.2]})]);P.near(K,127.1,8,5,()=>K.shelter({r:[124.3,129.9,6.4,9.6],h:2.4,col:0xe3e6e6}))
home(133.3,10,16,[flat([0,3.2,0,7.6],2.4,{wall:0x8c5a44,cap:0x8c4f3a,rim:.08,col:0x8c4f3a})]);P.near(K,136.6,7.6,5,()=>K.shelter({r:[133.3,139.9,5.7,9.4],h:2.85,col:0x5a4e40}))
// S8 to S11: four houses of the 1980s under grey tiles, back from the road
{let t={col:0x8b8885,tile:TILE,wall:0xdfdcd2,barge:WHITE,win:[2.9,.5,.9,2.2]}
home(137.2,20.2,16.5,[gable([0,11.8,0,9.4],3,.38,'d',t),gable([3.8,9.2,-1.2,5],3,.4,'o',{...t,barge:WHITE})]);home(154,20.4,16.5,[gable([0,12,0,10.4],2.85,.36,'d',t)])
home(174.2,17.6,16.5,[gable([0,7.4,0,12],3.1,.36,'d',{...t,wall:0xe6dfcc,wins:{'o-':0},doors:[['o-',3.7,3,2.2,0x5d3d2c]]}),gable([-4.2,.3,-1.2,9],3.1,.36,'d',{...t,wall:0xe6dfcc})])
home(185.6,22.4,16.5,[gable([0,10.4,0,10],2.9,.36,'d',t),flat([.4,5.4,-3.6,.6],2.75,{wall:0xe6dfcc,doors:[['o-',2.9,2.7,2.1,0x4e3a30]]})])}
// S12: terracotta walls, dark red tin in front and orange tiles behind. A thin white roof over the cars by the gate
home(203,17.4,16.5,[{r:[.2,11.6,.2,4.4],h:3.3,roof:'lean',to:['o+'],pitch:.12,over:.1,col:0x8e3a34,tile:IRON,wall:0xac5f40,win:[3,.4,.9,2.2]},gable([0,11.8,3.8,12.2],3.5,.42,'d',{col:0xbe7552,tile:TILE,wall:0xac5f40,win:SIDES})]);P.near(K,201.2,8.4,5,()=>K.shelter({r:[199.3,203.1,5.7,11],h:2.75,col:0xe9e9e6}))
// S13: a studio on the pavement: a block of charcoal plaster with two timber doors for cars and a deep one for people, a white tower with a
// door, a small house under pale iron, and white blocks one behind the other, each of another height
{let W=0xefefec,C=0x454d55,D=0x7a3f2a;home(209.1,5.45,0,[flat([0,10.3,0,5.4],3.35,{wall:C,cap:0x5d646b}),flat([10.3,12,0,2.6],3,{wall:W}),flat([12.8,15.7,0,5.4],2.3,{wall:W,rim:.1}),hip([10.3,16,.35,6],2.45,.32,{over:.1,col:0xc4c9cc,tile:IRON,wall:W}),flat([7.6,14.4,5.8,12.4],3.6,{wall:W,win:SIDES}),flat([3.2,7.7,5.3,11],2.9,{wall:0xb5654a,cap:0xc0704f,col:0xb5654a,win:SIDES}),flat([7,12,12.4,16.2],3,{wall:W,win:SIDES}),flat([8,15.4,20.2,28],3.4,{wall:W,win:SIDES}),flat([5.4,9.4,16.2,21.6],2.9,{wall:W})],
 F=>{for(let [d,w,h] of [[7.6,2.7,2.3],[3.75,2.95,2.3]]){plate(F,d,0,-1,0,w+.16,h+.08,0x23272b,13,.03);plate(F,d,0,-1,.03,w,h,D,6,.05)}plate(F,1.3,0,-1,0,1.5,2.35,0x1b1e21,13,.03);plate(F,1.55,0,-1,.03,1,2.25,D,6,.05);plate(F,5.6,0,-1,2.7,.22,.14,0x23272b,13,.2);plate(F,12.4,0,-1,0,.8,2.05,0x6b4a36,7,.06);plate(F,14.25,0,-1,0,2.9,.3,WHITE,13,.06)})
home(221.2,5.5,0,[flat([0,.75,0,.35],2.3,{wall:W,rim:.1})])}
// S14: cream walls under tan tiles, and a flat garage at its west side
home(244.4,12.1,16.5,[hip([0,15.7,0,11.8],2.95,.5,{col:0xb28f78,tile:TILE,wall:0xf0e4bc,win:SIDES,wins:{'o-':0}}),hip([1.8,8.6,-.5,6],2.95,.5,{col:0xb28f78,tile:TILE,wall:0xf0e4bc}),flat([-3.8,.3,.3,13],3.15,{wall:0xf4f1e6,col:0xbd6c4c,doors:[['o-',-1.75,3,2.25,0x9a5436]]})],
 F=>{row(F,[5.2],-.1,-1,.85,2.4,1.45,{nx:4});row(F,[10.4,13.4],.4,-1,.85,1.7,1.45,{nx:3});plate(F,1.2,.4,-1,0,1,2.1,0x8a4a30,7);plate(F,9,.4,-1,0,1,2.1,0x8a4a30,7)},[[13.6,6,6.4,0x9a5644,.8,.6]])
// S15: orange tiles, and a flat white room with columns in front of them
home(269.8,22.6,0,[hip([0,16.4,0,12.6],3.4,.5,{col:0xbb6f4c,tile:TILE,wall:CREAM,win:[3,.45,.9,2.3],on:[[5.6,6.4,2.4,3.4,'glass']]}),flat([1.4,15,12.1,14.6],2.6,{wall:0xefeee8,win:SIDES}),flat([0,6.9,-5.7,.6],2.9,{wall:0xefeee8,win:[2.2,.6,.6,2.3]})],null,[[8.4,5.6,7.2,CREAM,.6,.6]])
// S16: a white gable to the street before grey hipped roofs, with its garage beside it
home(293.9,11,0,[gable([0,6.5,0,12.2],2.9,.58,'o',{col:0x686b70,tile:TILE,wall:0xdcdee0,barge:WHITE,win:SIDES,wins:{'o-':0}}),hip([4,14.6,3.3,11.6],2.9,.5,{col:0x686b70,tile:TILE,wall:0xdcdee0,win:SIDES,on:[[7.4,11.4,4.4,6.1,'solar']]}),hip([2.5,12,9,17.8],2.9,.5,{col:0x686b70,tile:TILE,wall:0xdcdee0,win:SIDES}),flat([-2.7,.4,1.2,8],2.75,{wall:0xe6e8e8,doors:[['o-',-1.15,2.4,2.1,0xf4f4f2]]})],
 F=>{row(F,[3.5],.4,-1,.9,3.3,1.35,{nx:6});plate(F,1.1,.4,-1,.2,.5,.3,0x4a5a7a,13);row(F,[9,12.2],3.7,-1,.8,1.6,1.4,{nx:3})})
home(291.4,24.6,0,[hip([0,4.4,0,7.8],2.7,.45,{col:0x77797c,tile:TILE,wall:0xdcdee0,win:SIDES})])
P.near(K,302.6,12.6,4,()=>K.shelter({r:[300.6,304.6,11.2,14.2],h:2.55,col:0xe6e8e8}))
// S17: on the corner of Honiton Road: a bay with three windows under green tiles, low flat rooms to the west with a shingled porch, and an
// upper floor at the east end alone
{let t={col:0x949a80,tile:TILE,wall:0xeee3c3};home(334,10.6,16.5,[hip([-.2,13.4,0,9.4],3.9,.5,{...t,win:SIDES,wins:{'o-':0}}),hip([5.2,12.6,-3.3,5],3.9,.55,t),hip([12.6,18.8,-2.4,12.6],6.7,.4,{...t,col:0x7fa57e,f:2,win:[3,.45,.95,2.4]}),flat([-12.8,-8,6.6,13],3.4,{wall:t.wall,win:[2.4,.7,.5,2.2]}),flat([-8,.6,6,12.6],3.7,{wall:t.wall,col:0xa8483c}),flat([.2,12.8,9,12.8],3,{wall:t.wall})],
 (F,y)=>{row(F,[7,9.3],-2.9,-1,.75,1.8,1.55,{nx:4,frame:0x3a3f43,rim:.06});plate(F,11.5,-2.9,-1,0,1.1,2.2,0x3f4d58,7);row(F,[2.6],.4,-1,.85,2.4,1.45,{nx:5,frame:0x3a3f43,rim:.06});plate(F,8.9,-2.9,-1,3.35,6.4,.18,WHITE,13,.2)
  P.slab(F,'trim',-4.4,4.7,y+2.45,.3,7,2.8,0x6a5644,21);posts(F,[-7.6,-4.4,-1.2],3.6,y+2.45,0x5a4636,.14)})}
P.near(K,352.6,26,5,()=>P.frame(...K.at(351,22.4),DEG+16.5).shelter({r:[0,4,0,7],h:2.6,col:0xa06a52}))

// ================================================================ walls, hedges, gates and what grows on them
// one line along either side of the road, that turns into the side streets at its ends and at Ashbury Road
const by=(s,...more)=>[s,(more[0]==='S'?SOUTH:NORTH)+bend(s),...more.slice(1)],N=(s,...m)=>by(s,'N',...m),S=(s,...m)=>by(s,'S',...m)
const bars=(col,h=1.75,more)=>({h,col,...more}),low=(foot,wall,col,h=1.65,more)=>({h,foot,wall,col,...more}),leaf=(h,t=1,more)=>({h,t,...more})
const A1={h:1.6,col:0xe3e1d8},A2={h:1.7,col:0xc39a80,type:20,post:CONCRETE,piers:2.4},W={h:1.55,col:0xe9ebef,cap:0xf4f4f2,piers:0},PICKET={h:1.62,foot:1.05,wall:0xe3e1d8,col:0x7a4430,slim:1,piers:1.6},GATE=(h,col,more)=>({h,col,type:17,...more})
const HEDGED={h:1.7,col:BLACK,ivy:1.45},REAR={h:1.7,col:0xc9c5ba}
const LINES=[
 // from the back of the first garden along Brampton Road, round the corner and as far as Ashbury Road
 [[43,-36,'panel',REAR],[31,-36,'panel',REAR],[24.4,-32,'panel',A1],[17.8,-20,'panel',A1],[10,-7,'panel',A1],N(11.2,'panel',A1),N(30.8,'gate',GATE(1.55,TIMBER,{type:21})),N(32.2,'bars',PICKET),N(41,'gate',{h:1.6,col:0x9c5f44,type:6,post:WHITE}),N(46,'bars',PICKET),N(48.8,'panel',A2),N(49.7,'gate',{h:1.75,col:0x2a2c2e,type:IRON}),N(53.2,'panel',A2),N(76.3,'gate',{h:1.75,col:0x2a2c2e,type:IRON}),N(79.6,'panel',A2),[80.7,-5.9,'house'],[83.6,-5.5,'gate',GATE(1.65,GREEN)],
  N(86.4,'bars',low(.75,0xc39a80,GREEN,1.65,{slim:1,brick:1})),N(90.3,'gate',GATE(1.65,GREEN)),N(91.3,'bars',low(.75,0xc39a80,GREEN,1.65,{slim:1,brick:1})),N(95.6,'wall',W),N(100.1,'gate',GATE(1.65,BLACK,{pier:0xe9ebef})),N(106.1,'wall',W),N(112,'bars',HEDGED),N(116.9,'wall',W),N(117.8,'gate',GATE(1.6,BLACK,{pier:0xe9ebef})),N(118.6,'wall',W),N(119.6,'bars',HEDGED),N(127.4,'wall',W),N(128.2,'bars',bars(0x4f7478,1.7)),N(133,'gate',GATE(1.65,0x4f7478)),
  N(137.7,'hedge',leaf(1.95,1.1,{leaves:[0xc4dc80,0xe3a0b4,0xb4cc74]})),N(144,'gate',GATE(1.75,0x4f7478)),N(145.3,'hedge',leaf(1.65,1)),N(161.6,'hedge',leaf(1.1,.8,{leaves:[0xb8b49c,0xa89cc4,0xc9cfa4]})),N(162.5,'gate',{h:1.1,type:22,col:0x7c8584,pier:0x9fa3a6}),N(164.4,'mesh',{h:1.05,col:0x6f8478,post:0x55645a}),N(179.4,'fence',{h:1.8,col:TIMBER}),N(180.6,'gate',{h:1.85,col:TIMBER,type:21,post:0x8b9094}),N(181.7,'fence',{h:1.8,col:TIMBER}),N(194.8,'fence',{h:1.8,col:TIMBER}),
  [196.2,-6.6,'fence',{h:1.8,col:TIMBER}],[199.2,-15,'fence',{h:1.8,col:TIMBER}],[203.4,-28.8,'panel',REAR],[198.1,-26.8]],
 // what parts the gardens of this block
 [N(48.8,'panel',REAR),[50.6,-11.4,'house'],[50,-19.7,'panel',REAR],[53.8,-29.4]],[[65,-34.4,'panel',REAR],[66.6,-31.6,'panel',REAR],[91.4,-31.6,'panel',REAR],[105,-31.6,'panel',REAR],[136.6,-31.6,'panel',REAR],[141.1,-31.6]],[[84.6,-20.6,'panel',REAR],[91.4,-31.6]],[N(98,'panel',REAR),[100,-10.9,'house'],[102.3,-20.5,'panel',REAR],[105,-31.6]],[N(127.8,'mesh',{h:1.5,col:0x6f8478,post:0x55645a}),[131.3,-11,'house'],[132.6,-17.4,'panel',REAR],[136.6,-31.6]],
 [N(161.6,'panel',A1),[168.4,-31.6]],[[158.3,-31.6,'panel',REAR],[168.4,-31.6,'panel',REAR],[180.6,-31.6,'house'],[185.8,-30.4]],[N(180.2,'fence',{h:1.75,col:0x7a5540}),[185.4,-24.4]],
 // the block between Ashbury Road and Honiton Road
 [[311.8,-30.6,'panel',REAR],[304.6,-31.4,'panel',REAR],[288.4,-31.4,'panel',REAR],[272.4,-31.4,'panel',REAR],[256.4,-31.4,'panel',REAR],[231.2,-31.4,'panel',REAR],[214.8,-31.4,'hedge',leaf(1.7,1)],[210.2,-15,'hedge',leaf(1.7,1)],[207.4,-6.4,'hedge',leaf(1.7,1)],N(208.6,'hedge',leaf(1.7,1.1)),N(215.5,'gate',GATE(1.6,0xe4e2da,{pier:WHITE})),N(217.6,'fence',{h:1.7,col:0x8a5d3c}),N(222.6,'fence',{h:1.6,col:0x9a968e}),N(229,'hedge',leaf(1.65,.9)),N(246.8,'fence',{h:1.6,col:0x9a968e}),
  N(249,'gate',GATE(1.7,0x22463a)),N(254.7,'panel',{h:1.2,rail:.32,col:0x8fa092}),N(259,'panel',{h:1.1,rail:.32,col:0x5b5f66}),N(266.8,'gate',GATE(1.65,0x2a2d30,{pier:0x4a4e55,brick:1})),N(270.6,'panel',{h:1.55,col:0xe4d8ae,post:WHITE,piers:2}),N(278.2,'gate',GATE(1.65,0x2a6a4c)),N(279.6,'bars',bars(0x2a6a4c,1.65)),[281,-10.4,'house'],[286.8,-10.4,'panel',{h:1.6,col:0xe4d8ae}],N(287,'wall',{h:1.55,col:0xe2d5aa,brick:1,cap:0xe2d5aa,t:.4}),N(288.3,'panel',{h:1.6,col:0xdfe0e0,type:20,post:WHITE,piers:2}),N(297.3,'wall',{...W,h:1.75}),N(298.9,'wall',{...W,h:1.75}),[299.2,-15.9]],
 [N(302.2,'wall',{...W,h:1.7}),N(303.6,'hedge',leaf(1.75,1.2)),N(317.4,'wall',{...W,h:1.1}),N(318.2,'wall',{...W,h:1.1}),[317.2,-10.9]],[N(302.2,'wall',{...W,h:1.7}),[302.6,-22.6]],[[303,-27,'panel',REAR],[304.6,-31.4]],
 [[335.3,-31.1,'panel',REAR],[331,-31.4,'panel',REAR],[321.6,-31.4]],[[331,-31.4,'panel',REAR],[325,-14.4,'hedge',leaf(1.9,1.1)],N(323.8,'hedge',leaf(1.9,1.1)),N(326.4,'wall',{...W,h:2.6,col:0xe6e4dc,t:.7}),[327.6,NORTH-.33,'hedge',leaf(1.5,.8)],[329.4,-12.6]],
 [[341.4,-9.6,'hedge',leaf(1.6,.9)],N(338.6,'wall',{...W,h:2.6,col:0xe6e4dc,t:.6}),N(341.2,'wall',{h:.45,col:0xe6e4dc,cap:0xe6e4dc}),N(363.8,'wall',{h:.45,col:0xe6e4dc,cap:0xe6e4dc}),[367.4,-15,'wall',{h:.45,col:0xe6e4dc,cap:0xe6e4dc}],[371.8,-30,'panel',REAR],[354.6,-30.6,'panel',REAR],[353.5,-27.1]],
 [[231.2,-31.4,'panel',REAR],[225.4,-13,'panel',REAR],N(222.6)],[[256.4,-31.4,'panel',REAR],N(248.2)],[[272.4,-31.4,'panel',REAR],N(270.6)],[[288.4,-31.4,'house'],[288.4,-13,'panel',REAR],N(288.3)],
 // the south side: from Brampton Road round the corner
 [[-3.6,27.4,'panel',{h:1.6,col:TAN,post:WHITE}],[-7.6,25.4,'panel',{h:1.6,col:TAN,post:WHITE}],[-5,20,'panel',{h:1.6,col:TAN,post:WHITE}],[.8,10.2,'panel',{h:1.6,col:TAN,post:WHITE}],S(4.8,'panel',{h:1.6,col:TAN,post:WHITE}),S(22,'gate',{h:1.65,col:0x23262a,type:IRON}),S(28,'wall',{h:1.7,col:0x2f5145,cap:0x2f5145}),S(30,'panel',{h:1.05,col:TAN}),S(31.5,'gate',GATE(1.7,0xe4e2da)),S(32.7,'panel',{h:1.05,col:TAN,top:1.25,wide:1}),S(45.3,'bars',{...HEDGED,h:1.6}),[44.3,9.6,'gate',GATE(1.85,BLACK)],[50.8,9.6,'panel',{h:1.55,col:0xe6d5aa,piers:2.2}],S(52.6,'panel',{h:1.55,col:0xe6d5aa,piers:2.2}),
  S(61.4,'gate',{h:1.7,col:0x2c6a4e,type:IRON}),S(65.1,'panel',{h:1.35,col:TAN,top:1.45,wide:1,piers:2.2}),S(83.6,'wall',{h:1,col:0x9a4f3c,brick:1,cap:0x8a4636}),S(84.6,'gate',{h:1.75,col:0x2c6a4e,type:IRON}),S(90.4,'bars',low(.35,0x9a4f3c,0x2c6a4e,1.7,{brick:1,ivy:0})),S(92.1,'wall',{h:1.05,col:0x9a4f3c,brick:1,cap:0x8a4636}),S(93,'gate',GATE(1.7,0x9aa2a4)),S(96.6,'bars',low(.72,0xb5794c,0x9aa2a4,1.6,{brick:1,piers:2.1})),S(102.4,'gate',GATE(1.6,0x9aa2a4,{pier:0xb5794c,brick:1})),S(103.6,'bars',low(.72,0xb5794c,0x9aa2a4,1.6,{brick:1,piers:2.1})),
  S(113,'fence',{h:1.7,col:0x98948b,plinth:.6,rock:0x4a3f3a}),S(129.2,'gate',{h:1.7,col:0x98948b,type:21}),S(130.4,'fence',{h:1.7,col:0x98948b,plinth:.6,rock:0x4a3f3a}),S(133,'gate',{h:1.85,col:0x34393f,type:IRON}),S(140.3,'wall',{h:1.55,col:0xf0f0ee,cap:0x5d4030,piers:2.4}),S(151.9,'gate',{h:1.75,col:0x5a3c2c,type:6}),S(156.5,'hedge',leaf(3.3,1.4)),S(163.6,'bars',bars(GREEN,1.7)),S(164.6,'gate',{h:1.75,col:0x27604a,type:IRON}),S(167.4,'gate',GATE(1.75,GREEN)),S(172,'panel',{h:1.6,col:0x4a342a,type:21,post:WHITE,piers:1.7,plinth:.22,rock:0xe9e7e0}),S(179.8,'wall',{...W,h:1.7}),
  S(181.6,'wall',{...W,h:1.7}),[182.4,7.4,'wall',{...W,h:1.7}],[180.9,19.9]],
 [[186.2,20,'wall',{...W,h:1.7}],S(186.2,'wall',{...W,h:1.8}),S(199.2,'gate',{h:1.7,col:0x5a3c2c,type:6}),S(202.9,'wall',{...W,h:1.8}),S(203.5,'hedge',leaf(2.5,1.3)),[209.15,5.4]],[[195.2,25.5,'panel',REAR],[196.2,24.4,'panel',REAR],[199.6,17.4,'panel',REAR],[203.4,17.8]],[[209.3,10.8,'wall',{...W,h:1.9}],[208.6,19]],
 [[224.8,5.9,'gate',{h:1.8,col:0x7a5236,type:21}],[229.4,7.2,'wall',{...W,h:2.1}],[232.4,6.3,'wall',{...W,h:1.8}],[237.4,5.5,'wall',{...W,h:1.8}],S(242.4,'wall',{h:1,col:0x9a4a38,brick:1,cap:0x8a4636}),S(243.3,'gate',GATE(1.7,BLACK)),S(246,'bars',low(.95,0x9a4a38,BLACK,1.65,{brick:1,piers:0})),S(252.8,'gate',GATE(1.6,BLACK,{pier:0x9a4a38,brick:1})),S(253.9,'bars',low(.95,0x9a4a38,BLACK,1.65,{brick:1,piers:0})),
  S(266.2,'wall',{h:1.65,col:0xece6d2,cap:0xb08a62}),S(271.7,'gate',GATE(1.7,0xe4e2da)),S(274.6,'wall',{h:1.65,col:0xece6d2,cap:0xb08a62}),S(290.7,'bars',bars(0xeeeeea,1.75)),S(295,'gate',GATE(1.75,0xeeeeea)),S(300.3,'bars',bars(0xeeeeea,1.75)),S(312.6,'wall',{h:1.6,col:0xe9dfb8,brick:1,cap:0xe9dfb8}),S(327.8,'gate',{h:1.65,col:0xf0f0ee,type:6,pier:0xe9dfb8,brick:1}),S(330.7,'wall',{h:1.55,col:0xe9dfb8,cap:0xeee6c6}),S(350.8,'gate',{h:1.5,col:0xd9d9d4,type:6,pier:0xe9dfb8}),S(351.8,'wall',{h:1.55,col:0xe9dfb8,cap:0xeee6c6}),S(359.6,'wall',{h:1.55,col:0xe9dfb8,cap:0xeee6c6}),
  [360.4,7,'wall',{h:1.55,col:0xe9dfb8,cap:0xeee6c6}],[356.4,20,'wall',{h:1.55,col:0xe9dfb8,cap:0xeee6c6}],[353.6,29.6,'panel',REAR],[347.8,29.4]],
 // what parts the gardens
 [[6,30.4,'panel',REAR],[8,32.8,'panel',REAR],[21,32.8,'panel',REAR],[33,32.8,'house'],[56,31.6,'panel',REAR],[53,32.8,'panel',REAR],[86.4,32.8,'panel',REAR],[111.6,32.8,'panel',REAR],[131,32.8,'panel',REAR],[147.8,32.8,'panel',REAR],[163.6,32.8,'panel',REAR],[171.6,32.8,'panel',REAR],[180.2,32.8,'panel',REAR],[183.2,31.8]],
 [S(28,'panel',REAR),[26.6,18.6,'panel',REAR],[21,32.8]],[S(61.4,'panel',REAR),[53,32.8]],[S(92.1,'panel',REAR),[91.3,14.2,'house'],[91.3,25.4,'panel',REAR],[86.4,32.8]],[S(113,'panel',REAR),[112.6,20,'panel',REAR],[111.6,32.8]],[S(133,'panel',REAR),[131.6,26,'panel',REAR],[131,32.8]],[S(156.5,'panel',REAR),[147.8,32.8]],[S(172,'panel',REAR),[169.8,14.6,'house'],[167,25,'panel',REAR],[163.6,32.8]],
 [S(242.4,'panel',REAR),[241,12.6,'house'],[237.4,25,'panel',REAR],[234.6,34,'panel',REAR],[224.4,33.4]],[S(266.2,'panel',REAR),[262,33.4,'panel',REAR],[234.6,34]],[[262,33.4,'panel',REAR],[270,33.4]],[[285.8,33.4,'panel',REAR],[289.8,33.4,'panel',REAR],[306,33.6]],[S(290.7,'panel',REAR),[289.8,33.4]],[S(312.6,'panel',REAR),[311.3,17]]]
P.lines_(K,...LINES)
// lattice on the cream wall, brown slats on the white one, and the tall pier between the two drives of H14
P.near(K,275,SOUTH,12,()=>{for(let [a,b] of [[266.6,271.4],[274.8,282]]){let g=K.level((a+b)/2,SOUTH);P.railing(K,[a,SOUTH+bend(a)],[b,SOUTH+bend(b)],g+1.72,.42,0x8a8478,22)}})
P.near(K,146,SOUTH,8,()=>{for(let y of [1.68,1.8])for(let s=140.6;s<151.8;s+=2.8)P.slab(K,'trim',s+1.35,SOUTH+bend(s),K.level(s+1.35,SOUTH)+y,.08,2.78,.05,0x6a4634,13)})
P.near(K,332.6,NORTH,3,()=>{let g=K.level(332.6,NORTH);P.slab(K,'trim',332.6,NORTH-.1,g-.3,2.9,.95,.8,0xe6e4dc,8);P.slab(K,'trim',332.6,NORTH-.1,g+2.6,.14,1.15,1,WHITE,13);P.solid(K,[332.3,NORTH-.1],[332.9,NORTH-.1],.42)})

// ================================================================ the ground
// surfaces as in GROUND of index.html, and which others give way to them
const TAR=4,BRICK=2,CLAY=21,SLAB=14,SETTS=29,EARTH=27,PEBBLES=30,LAWN=7,YARD=[1,2,3,5,6,7,8,12,20,21,25,26,27]
const pave=(what,...shapes)=>{for(let p of shapes)P.LAID.push([what,p.map(q=>K.at(...q)),YARD])},box=(a,b,c,d,lean=0)=>[[a,c],[b,c],[b-lean*(d-c),d],[a-lean*(d-c),d]] // lean: how far it slants on its way back, as the plots do
const L=.3
for(let s=9;s<362;s+=20)for(let [a,b] of [[-5.9,-2.6],[2.4,5.6]]){let e=Math.min(s+20.05,364);pave(TAR,[[s,a+bend(s)],[e,a+bend(e)],[e,b+bend(e)],[s,b+bend(s)]])}
pave(BRICK,box(49.8,64.4,-22.5,-5.5),box(93.2,96.6,5,11.4),box(102.4,103.6,5,10.6));pave(SETTS,box(100,107.4,-10.6,-5.5));pave(CLAY,box(130.6,140.6,-12,-5.5),box(144,145.3,-14,-5.5),box(249,254.8,-14,-5.5),box(273,281,-12,-5.5),box(271.8,274.6,5,17),box(291,300,5,11.4),box(207.4,212,11,17),box(224.6,229.4,5.6,16),box(209.2,232,3.4,5.6))
pave(TAR,box(281,286.9,-10.6,-5.5),box(266.8,270.6,-22,-5.5),box(45.4,52.5,5,28,L),box(299.1,302.2,-15,-5.5));pave(SLAB,box(22,28,5,13.4,L),box(318.2,323.6,-31,-5.5,L),box(327.6,332.2,-13,-5.5),box(84.6,91.4,5,10),box(152,156.2,5,16,L),box(243.4,256,5,12.4),box(327.8,331.6,5,16,L),box(162.7,164.2,-12,-5.5,L),box(179.4,181,5,10));pave(PEBBLES,box(333.1,338.4,-12.6,-5.5),box(41,46,-11,-5.5));pave(EARTH,box(164.6,172,5,12,L),box(182.4,186.2,5,19),box(341.4,364,-16,-5.7),box(199.2,203,5,16))
// pools: a pale rim and the water
for(let r of [box(109.6,118.6,-29.4,-25.2),box(13.4,18,7.9,11),box(98.2,105.4,27.6,30.8),box(58.2,62.8,-21,-10.3),box(159.2,163.6,-30.6,-23.4),box(190.4,194.4,8,12.4),box(229.6,234.6,11,20.6,L),box(315.2,324.6,7.2,11.4)]){let m=r.reduce((a,q)=>[a[0]+q[0]/4,a[1]+q[1]/4],[0,0]);pave(PEBBLES,r.map(q=>[q[0]+.6*Math.sign(q[0]-m[0]),q[1]+.6*Math.sign(q[1]-m[1])]));P.LAID.push([18,r.map(q=>K.at(...q))])}

// ================================================================ trees
const T_=(s,d,h,w,how)=>P.big(...K.at(s,d),h,w,how),DENSE=P.EVERGREEN,DUSTY={low:.3,leaf:[0xb9c08e,0xa3ac7a,0xc9cf9c],bark:0x7d7468,hang:4},FLAT={low:.52,round:.45,leaf:[0xb8cc7c,0xa4b86c,0xc9dc8c],bark:0x5a4a3e,limbs:7},PINE={low:.6,round:.6,leaf:[0x7f9a68,0x6f8a5a],bark:0x6b5d50,lean:.6},NAKED={bare:1,low:.22,limbs:7,bark:0x9a8f86}
for(let [s,d,h,w,how] of [[14.4,-9.6,8,8,DENSE],[20.5,-12.5,9,8.5,DUSTY],[27.4,-11.5,9.5,8.5,DENSE],[26,-20,7.5,7,NAKED],[30.5,-27,7,7,DUSTY],[37.6,-8.6,4.4,4.4,P.LIGHT],[48,-7.4,3.8,3.4,DENSE],[88.6,-8.7,7.4,7.8,P.GLOSSY],[97.6,-7.2,10,5.6,PINE],[99.6,-9.2,9.5,5,PINE],[125.8,-7.5,12,9.5,{...PINE,lean:.3}],[129.6,-19.5,8.5,7,P.OLD],[133.6,-24.5,9,8.5,P.OLD],[155.6,-9.4,8.6,11.5,FLAT],[179.4,-13.4,3.6,3.2,P.GLOSSY],[185,-7.6,6.6,6.6,DUSTY],[200.4,-21.6,7,6,P.GLOSSY],
 [215,-9.3,13,14.5,{...P.PLANE,low:.24}],[224.6,-12.4,13,12.5,DENSE],[229.4,-8.4,10,7.6,DENSE],[225.6,-28.6,14,19,DENSE],[243,-9.8,8.4,7.6,DENSE],[252.8,-19.5,8,7,DUSTY],[256.8,-9,9,8,DENSE],[263.4,-8.6,8.6,7.6,P.GLOSSY],[271.2,-9.8,10,9,P.OLD],[276.4,-11,5,4.6,FLAT],[303.4,-10.6,11.5,11,P.OLD],[325.6,-9,6.6,5.2,P.GLOSSY],[343.4,-10.4,8.6,9.5,FLAT],[347.6,-8.2,7.4,5,DUSTY],[351.4,-8,9.4,7,P.LIGHT],[356,-8.4,11,9,P.OLD],[361,-10.6,11,9.5,P.OLD],[364,-19.5,12,11,P.OLD],[363,-28,10,9,DUSTY],
 [3.4,13.6,6,6,P.GLOSSY],[41,7.6,9.5,10.5,NAKED],[57.4,7.9,5.4,5.4,P.OLD],[66.4,8.6,5,5,DENSE],[69.4,13.6,5,4.6,DUSTY],[74.6,8.2,7,7.6,NAKED],[80.2,8.4,10,7.2,P.LIGHT],[78,19,6,5.6,DENSE],[114.4,16.4,7.4,6.4,DENSE],[114.6,25.4,7.4,6.4,DENSE],[133.6,7.4,9,8.4,P.PLANE],[140.4,12.6,5.6,5.4,P.GLOSSY],[147.4,8.4,4.2,3.6,P.LIGHT],[160,8.8,10,10.5,DENSE],[164,14.4,9.4,8.6,DENSE],[158.4,15,7.6,7,DUSTY],[174.2,8,4.6,4.4,P.GLOSSY],[178.4,7.6,14.5,10,{low:.5,leaf:[0xa8b88a,0x94a678],bark:0x6b5a4e,thick:.75}],
 [181,9.6,9,7.6,DUSTY],[188.4,7.8,10,9,P.LIGHT],[197,8.6,9,8,DENSE],[201.6,13.8,6,5,DENSE],[226,15.4,6,5,P.PLANE],[237.4,8.4,8,9,P.GLOSSY],[227,25.6,9,10,DENSE],[249.4,7.8,7.4,6.6,P.GLOSSY],[258,8,7.4,7.4,P.GLOSSY],[263,13.6,8,7.4,DENSE],[266.4,7.6,6.4,6,P.GLOSSY],[285.4,11.4,11,13.5,{...P.OLD,low:.26}],[292.2,8,5,4.6,P.LIGHT],[306.4,8.4,4.4,4.4,P.LIGHT],[313.2,13.4,6.6,6.4,DUSTY],[335,8,7.6,8,{low:.3,leaf:[0xb4bc98,0xa2ab86],bark:0x6b6055,hang:4}],[348,7.2,5,4.4,{low:.3,thin:1,leaf:[0xd6d88c,0xe0d47c]}],[355.2,9.4,11,11,P.OLD]])T_(s,d,h,w,how)
P.datePalm(...K.at(53.4,-26),7);P.datePalm(...K.at(206.2,7.6),9);P.palm(...K.at(182,-34.5),6)
// wild bananas and yuccas: fans of long leaves on bare stems
for(let [s,d,stems] of [[9.4,7.6,[[0,0,4.2,1.7],[.7,.4,5.2,1.8],[-.6,.5,3.4,1.6],[1.4,-.2,2.8,1.5]]],[2.4,10.6,[[0,0,2,1.2],[.6,.3,2.8,1.2]]],[107,8.6,[[0,0,3.4,1.6],[.5,.4,2.6,1.4]]],[276.6,7.6,[[0,0,4,1.7],[.7,.3,3.2,1.6],[-.6,.4,2.6,1.5]]],[193.2,-9.4,[[0,0,4.2,1.7],[.8,.3,3.4,1.6]]],[12.2,-6.8,[[0,0,.7,1.1],[.7,.2,.6,1]]]])P.yucca(...K.at(s,d),stems)
// shrubs along the walls, clear of them by half their width, and the bed of lilies under the trees at the corner of Honiton Road: s from, s to, d, size, colours
const BEDS=[[34,40,-6.6,1.7,[0xb8cc7c,0xc9d890]],[12.6,30,-6.8,1.5,[0x8fae66,0xa4b86c]],[341.8,349.4,-6.8,2.9,[0x7f9a5c,0x8aa860]],[349.6,363,-7.2,1,[0xa8c46c,0xd98a4c,0xb8d07c,0x9cb864]],[346,361,-11.6,1.4,[0x9cb864,0xa8c46c]],[164.8,170,-6.5,1,[0xa99cc8,0xc4c9b0,0xb4bc98]],[33,44,6.4,1.6,[0xd98a9a,0xa8c46c,0x9cb864]],[5.6,16,6.6,1.6,[0x8fae66,0x9cb864]],[97.4,101.8,6.4,1.2,[0x9cb864]],[104.4,112,6.4,1.3,[0x8fae66]],[119,128,7.2,1.6,[0xd9a0ac,0x9cb864]],[301.4,311,6.6,1.6,[0xa8c46c,0x9cb864]],[232.6,241,7.6,1.5,[0x8fae66,0xa8c46c]],[247,268,6.4,1,[0x9cb864]],[172.6,179,6.6,1.8,[0xc9606c,0x9cb864]],[66,83,7.4,1.5,[0x8fae66]],[256,266,-6.9,1.9,[0x8fae66,0x9cb864]],[289,297,-6.8,1.7,[0x9cb864]],[65,75,-7,1,[0xb8cc7c]],[208.6,214.6,-8,1.8,[0x8fae66]],[236,246,-7.4,1.8,[0x7f9a5c]]]
for(let [a,b,edge,size,cols] of BEDS){let d=Math.sign(edge)*Math.max(Math.abs(edge),5.8+size*1.05);for(let s=a+size/2;s<b;s+=size*1.05){let j=hash(s,d),q=[s+(j-.5)*.4,d+bend(s)+(hash(d,s)-.5)*.5],[x,z]=K.at(...q);P.near(K,...q,2,()=>P.clump(x,z,size*.36,size*(1.1+.3*j),size*(.9+.35*j),cols[Math.floor(j*cols.length)]))}}

// ================================================================ poles, lamps, wires and cars
// steel poles near the kerb: those on the north side carry the street lamps
const POLES=[13,46.5,77.4,107.6,135.2,163.6,193,231.5,258.8,288,316.2].map(s=>[s,NORTH+1.25+bend(s)]),ACROSS=[[204.4,4.35],[266.4,4.3],[338.8,4.4]]
const wire=(p,q,y0,y1,sag=.35)=>{let [a,b]=K.at(...p),[c,d]=K.at(...q),m=[(a+c)/2,(b+d)/2],g=(K.level(...p)+K.level(...q))/2-gnd(...m),h=(y0+y1)/2-sag+g;beam(BLACK,a,y0,b,m[0],h,m[1],.02,airTube);beam(BLACK,m[0],h,m[1],c,y1,d,.02,airTube)}
POLES.forEach((p,i)=>P.near(K,...p,4,()=>toppling('mast',...K.at(...p),()=>{let [x,z]=K.at(...p),[u,v]=K.toWorld(0,1),r=Math.atan2(u,v);lampPost(x,z,r,7,1.5,true);shape(mastPole,0xa9adae,x,4.1,z,.2,8.2,.2);telephonePole(x,z,.1,8.2,null,[Math.sin(r),Math.cos(r)])
 if(i)for(let y of [7.4,7.65])wire(POLES[i-1],p,y,y)})))
ACROSS.forEach((p,i)=>P.near(K,...p,4,()=>toppling('mast',...K.at(...p),()=>{let [x,z]=K.at(...p);shape(mastPole,0xa9adae,x,4.1,z,.18,8.2,.18);telephonePole(x,z,.09,8.2);if(i===2)beam(0x5a4a3e,...K.at(p[0],p[1]-1).toSpliced(1,0,7.9),...K.at(p[0],p[1]+1).toSpliced(1,0,7.9),.1)
 let q=POLES.reduce((a,b)=>Math.abs(b[0]-p[0])<Math.abs(a[0]-p[0])?b:a);wire(p,q,7.6,7.6,.2)})))
const car=(s,d,turn=0)=>{let [u,v]=K.toWorld(Math.cos(turn),Math.sin(turn));P.CARS.push([...K.at(s,d).map(k=>Math.round(k*10)/10),Math.atan2(u,v)])}
car(56,-8.3,.2);car(55.2,-13,1.9);car(48.6,20,1.9);car(117,2.5);car(123,2.5,Math.PI);car(279.4,2.5);car(249,9,.1);car(329.4,-9.4,1.6);car(342,-2.7,Math.PI);car(327.4,12.6,1.9);car(103.6,-8.2,1.57)

// ================================================================ into the squares
// The gardens of the map that this file lays out: from kerb to kerb of the side streets, 31 to 36 m deep
const west=d=>4.6-.57*d,east=d=>364.4-.3*d
const ours=(s,d,deep=32.5)=>Math.abs(d)<deep&&s>west(d)&&s<east(d)&&!(d<0&&s>199.2-.3*(d+8)&&s<206.4-.3*(d+8)),yard=(s,d)=>ours(s,d)||s>36&&s<66&&d<0&&d>-36.5
const gone=(s,d)=>ours(s,d,d<0?31.6:30.8)&&!(s>334&&d>29)&&!(d<0&&s>192&&s<206&&d<-31)||s>36&&s<74&&d<-28&&d>-34||s>265&&s<296&&d>28&&d<31.5||s>212&&s<226&&d>28&&d<32
const middle=p=>{let q=p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1]?p.slice(0,-1):p;return P.middle(q)}
CITY.plotted??={};CITY.plotted['Lidford Road']={loose:()=>K.loose(LINES,[]).filter(([s,d])=>!HOMES.some(([F,wings])=>{let p=F.back(...K.at(s,d));return wings.some(w=>!w.y&&F.inRect(...p,w.r,.6))})),at:K.at,lanes:[-1.7,1.7],length:360} // for tools/check_walls.js
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='plumstead'||data.lidford||!['15_22','15_23','16_22','16_23'].includes(i+'_'+j))return
 data.lidford=true;let on=(list,test)=>(list||[]).filter(r=>test(...K.back(r[0],r[1])))
 data.B=data.B.filter(b=>!gone(...K.back(...middle(b[2]))))
 data.walls=on(data.walls,(s,d)=>!yard(s,d));data.cars=on(data.cars,(s,d)=>!yard(s,d)&&!(s>4&&s<362&&Math.abs(d)<5))
 data.lamps=on(data.lamps,(s,d)=>!(s>-3&&s<358&&Math.abs(d)<6))
 data.trees=(data.trees||[]).filter(([x,z])=>{let [s,d]=K.back(x,z);return !yard(s,d)||Math.abs(d)>9&&P.free(x,z,1.4)&&!P.WOODS.some(t=>Math.hypot(t[0]-x,t[1]-z)<(t[4]||6)*.45+1)})
 // Ashbury Road gives way to Lidford Road, which has no line to stop at there
 data.marks=on(data.marks,(s,d)=>!(s>190&&s<211&&Math.abs(d)<3))
 P.deliver(data,i*500,j*500)})
}
