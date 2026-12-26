'use strict' // keeps the names of the functions below out of the game's own
// Central Drive in Camps Bay, from the bend at The Fairway past Van Kamp Street and The Meadway: the street that runs along the
// top of the side streets behind the beach. The plots, roofs, pools and yards are laid out by eye from aerial pictures of
// September 2026, which were looked at only, on the open outlines of the map, and the heights are those of the City's laser survey
// (city/heights.js). The fronts, walls and gates were looked up from the street itself in September 2026's pictures,
// which were looked at only too. The corner plots on the west side belong to city/van-kamp-meadway.js; city/lincoln-park.js has
// the notation of these tables and puts them into the squares.
//
// d runs south from the bend, o is the distance to the west of the middle of the road: the mountain is on the side below zero.
// The ground climbs steeply behind the houses there, so they stand on garages and terraces at the level of the street.
{
const K=CITY.kit([-360.7,3846.8],[-.0875,.9962],{sparse:1})
const {garage,w,side,leaf,bars,slats,timber}=CITY.sideStreets.words
const WHITE=0xf1efe9,CREAM=0xe6d9bd,GREY=0xa9abaa,COAL=0x43474a,BLACK=0x24282a,TEAK=0x7a5234,DARKWOOD=0x4c3a2c,SLATE=0x5b6068,ZINC=0x9ba2a5,BRICK=0x8a5a48,WATER=0x4fa9b4,DECK=0x7d4a3c,BLUE=0x74868f,GREEN=0x5f9a62
const DUSK=0x44484d,STEEL=0x858b95,CONCRETE=0xb9b7b2 // the colours of walls, looked up on the street itself
const RUBBLE={stone:1,col:0xa8835f,cap:0xa8835f},FOOTED={plinth:1} // a wall of rough stone, and a white one on a base of it
const TILE=3,TAR=4,COBBLE=5,BRICKS=2
const LUSH=[0xd4ea86,0xb8d674,0xe4f0a0,0xa6c668],DARK=[0x9cc070,0x88ac60,0x7fa05c]
const NONE=0,WIDE=[4.2,.82,.12,2.6],TALL=[2.6,.55,.3,2.5],SMALL=[3.4,.34,.95,2.2]
const R='o+',L='o-'
const basin=(F,d0,d1,o0,o1,y)=>F.box((d0+d1)/2,(o0+o1)/2,y,.16,d1-d0,o1-o0,WATER,{type:13}) // a pool on a terrace

const central={K,name:'Central Drive',from:6,length:222,row:d=>d<202?0:.31*(d-202), // the middle of the road, which bends away past The Meadway

 zones:[[5,225,-46.4,-5],[225,230,-46.4,-16],[230,237,-46.4,-36],[-4,5,-40,-8],[2,24,5,31],[22,48,5,36],[82,118,5,20],[96,117.6,18,25],[184,219.6,5,32]],
 kerbs:{'-1':[[2.5,-3.5],[81.3,-3.8],[153.5,-3.3],[201.2,-3.4],[214.3,-.5],[227,4]],1:[[2.5,3.5],[76.4,3.2],[154.1,3.8],[200,3.5],[212.2,6.3],[227,11.4]]},
 houses:[
  // a white pyramid roof over two floors, on a terrace with a pool that stands on the garages
  {stand:[38,-11],more:(y,F)=>basin(F,29.8,39.8,-15,-11.9,y+4.1),
   wings:[{r:[29,49,-17.4,-11.3],h:4.1,f:1,roof:'flat',rail:'glass',rim:.15,win:NONE,doors:[garage(R,37.7,4.4,GREY)],front:[[R,43.4,DARKWOOD]]},{r:[43.6,49,-29,-17.4],h:4.1,f:1,roof:'flat',rail:'glass',rim:.15,win:NONE},
    {y:4.1,r:[31.3,43.6,-30.5,-17.4],h:7.1,f:2,roof:'hip',pitch:.34,over:.5,col:0xe4e6e6,wall:0xb4babd,win:TALL,decks:[[R,31.3,43.6,.1,1.8,'bars'],[R,31.3,43.6,3.5,1.8,'bars'],[R,31.3,43.6,7,1.9,0]]},{r:[31.3,43.6,-30.5,-17.4],h:4.1,f:1,roof:'flat',win:NONE},{r:[32.6,44,-34,-30.5],h:9.4,f:3,roof:'flat',wall:0xb4babd,win:SMALL}]},
  // the low grey roof in its big garden
  {stand:[66,-20],wings:[{r:[59.4,71.4,-26.6,-20.6],h:3.1,f:1,roof:'gable',run:'d',pitch:.34,over:.6,col:0x8b8d8e,win:TALL},{r:[64.6,71,-29.4,-26.6],h:2.9,f:1,roof:'flat',col:0x8b8d8e,win:SMALL}],stacks:[[66.6,-25,5.4]]},
  {stand:[79,-33],wings:[{r:[76.6,82,-39.6,-33],h:2.6,f:1,roof:'flat',col:0x8d7f70,win:SMALL}]},
  // a narrow house of three floors with plants on its roof; behind it a long pool, and another house further up the slope
  {stand:[93,-9.6],more:(y,F)=>F.green(89,98,-13,y+6.4,.35),wings:[{r:[88,98.4,-15.4,-10.4],h:6.4,f:2,roof:'flat',rim:.35,wall:CONCRETE,col:0x6f6a4a,win:NONE,doors:[garage(R,92.6,7.4,DUSK)],decks:[[R,88,98.4,6.2,.9,0,CONCRETE]],skins:[[R,88.6,96,3.3,5.8,0x3a3d40,21],[R,96.4,97.8,3.3,5.8,0x2f3336,19]]},{r:[88,98.4,-21,-15.4],h:11.3,f:3,roof:'flat',col:0x5d6368,win:SMALL}]},
  {stand:[93,-33],wings:[{r:[84.6,101,-44.4,-34],h:10.6,f:3,roof:'flat',rim:.3,col:0xc4c6c4,win:WIDE,decks:[[R,84.6,101,3.5,1.6,'glass'],[R,84.6,101,7,1.6,'glass']],on:[[87,89,-43,-37,'solar']]}]},
  // grey metal roofs that step down to a terrace, a garage by the pavement
  {stand:[113,-9],more:(y,F)=>{for(let d of [116.3,121.3])F.box(d,-10.7,y+6.2,2.5,.14,.14,COAL);F.box(118.8,-14.6,y+8.7,.14,5.2,8,0x6b6f72)},
   wings:[{r:[109,121.5,-28.5,-20.5],h:9.6,f:3,roof:'gable',run:'o',pitch:.16,over:.2,col:ZINC,win:TALL,dark:1},{r:[109,116,-20.5,-10.8],h:8.4,f:3,roof:'gable',run:'o',pitch:.6,over:.3,col:ZINC,win:WIDE,dark:1,decks:[[R,109,116,3.1,1.4,'glass'],[R,109,116,6.3,1.4,'glass']]},{r:[116,121.5,-20.5,-10.4],h:6.1,f:2,roof:'flat',rail:'glass',rim:.15,win:WIDE,dark:1}]},
  {stand:[119,-7],wings:[{r:[116.4,121.5,-10.4,-6.8],h:2.8,f:1,roof:'flat',rail:'bars',rim:.2,col:COAL,wall:DUSK,cap:DUSK,win:NONE,doors:[garage(R,119,3.8,TEAK,21)]}]},
  // two dark brown roofs side by side
  {stand:[133,-9.6],wings:[{r:[124.6,133.5,-27.6,-11.6],h:5.2,f:2,roof:'gable',run:'d',pitch:.3,over:.4,col:0x4d5a55,win:WIDE,dark:1,decks:[[R,124.8,133.3,2.7,1.4,'bars']]},{r:[133.5,142.2,-28.6,-11],h:5.2,f:2,roof:'gable',run:'d',pitch:.3,over:.4,col:0x55625d,win:WIDE,doors:[garage(R,137.6,4.8,WHITE)],decks:[[R,133.8,142,2.7,1.4,'glass']]}]},
  // the new white house behind them, at the end of its drive
  {stand:[134,-30.4],wings:[{r:[124.6,143.8,-44,-34.6],h:6.4,f:2,roof:'flat',rim:.3,col:0xdcdcd8,win:WIDE},{r:[131.6,143.8,-34.6,-30.6],h:3.2,f:1,roof:'flat',rail:'glass',rim:.2,col:0xdcdcd8,win:WIDE,dark:1}]},
  // long red tiled roofs up the slope, a tiled terrace with a pool before them
  {stand:[152,-9],more:(y,F)=>basin(F,153.6,156.6,-13.8,-8,y+2.5),wings:[{r:[145.8,158.8,-18.6,-7.3],h:2.5,f:1,roof:'flat',rail:'glass',rim:.2,col:0xa8604c,win:NONE,doors:[garage(R,147.6,2.5,WHITE),garage(R,150.7,2.5,WHITE)],front:[[R,157.6,TEAK]]},{r:[146.4,158.8,-29,-18.6],h:9.4,f:3,roof:'hip',pitch:.45,over:.5,col:0xa3573f,wall:CREAM,win:TALL,wins:{[R]:WIDE}}]},
  {stand:[154,-31],wings:[{r:[149.6,158.8,-45,-29],h:5.8,f:2,roof:'hip',pitch:.45,over:.5,col:0xa3573f,wall:CREAM,win:TALL}]},
  // a slate roof over two floors with a small pool in front, a brown one behind
  {stand:[167,-9.6],wings:[{r:[161.8,173.2,-22,-12.4],h:4.9,f:2,roof:'hip',pitch:.4,over:.4,col:0x6b7074,win:WIDE,front:[[R,164,DARKWOOD]],decks:[[R,166.4,173,2.6,1.4,'glass']]},{r:[166,173.2,-27.6,-18],h:4.9,f:2,roof:'hip',pitch:.4,over:.4,col:0x6b7074,win:TALL}]},
  {stand:[167,-7.4],wings:[{r:[162.4,171.4,-11.8,-7.4],h:3,f:1,roof:'flat',rim:.35,col:0xdcdcd8,win:NONE,doors:[garage(R,164.8,3.5,WHITE),garage(R,169,3.5,WHITE)]}]},
  {stand:[167,-29],wings:[{r:[161.4,172.8,-41.2,-29.6],h:8.2,f:3,roof:'hip',pitch:.4,over:.4,col:0x7b706a,wall:CREAM,win:TALL,wins:{[R]:WIDE}}]},
  // a white roof at the front, grey and dark ones stepping up behind it
  {stand:[180,-9.6],wings:[{r:[175.6,185.2,-17.8,-10.9],h:4.7,f:2,roof:'gable',run:'o',pitch:.24,over:.3,col:0xe2e3e1,win:WIDE,dark:1,decks:[[R,176,184.8,2.5,1.2,'glass']]},{r:[176,186,-27,-17.8],h:5.6,f:2,roof:'lean',to:[R],pitch:.08,over:.1,col:BLUE,win:SMALL},{r:[177,186.6,-33,-27],h:7.2,f:2,roof:'flat',col:SLATE,win:TALL}]},
  // two big houses with one forecourt: pools on red decks above the garages, blue-grey upper floors standing back
  {stand:[196,-12],more:(y,F)=>{basin(F,189.4,196,-20.6,-17,y+3.4);basin(F,202.6,208.4,-21.6,-20,y+3.4);basin(F,202.6,208.4,-18,-15.2,y+3.4)},
   wings:[{r:[188.7,196.4,-22,-11.4],h:3.4,f:1,roof:'flat',rail:'glass',rim:.1,col:DECK,wall:STEEL,win:NONE,doors:[garage(R,192.6,4.8,COAL)]},{r:[202,208.7,-22.4,-11],h:3.4,f:1,roof:'flat',rail:'glass',rim:.1,col:DECK,wall:STEEL,win:NONE,doors:[garage(R,205.2,4.8,COAL)]},
    {r:[190.4,199.6,-42.6,-22],h:11.2,f:3,roof:'flat',rim:.3,col:0xdadbd8,win:WIDE,dark:1,decks:[[R,190.4,199.6,6.8,1.3,'glass',DUSK],[R,190.4,199.6,3.5,1.3,'glass',DUSK]]},{y:11.2,r:[193.8,199.6,-39,-26],h:2.9,f:1,roof:'flat',rim:.1,col:BLUE,win:WIDE,dark:1},
    {r:[201.6,214.4,-41,-22.4],h:11.2,f:3,roof:'flat',rim:.3,wall:GREY,col:COAL,win:WIDE,dark:1,decks:[[R,201.6,210,6.8,1.3,'glass',DUSK],[R,201.6,210,3.5,1.3,'glass',DUSK]]},{y:11.2,r:[201.6,210,-37.6,-24.6],h:2.9,f:1,roof:'flat',rim:.1,col:BLUE,win:WIDE,dark:1}]},
  // the cottages under green metal roofs
  {stand:[212,-9],wings:[{r:[209.4,215.2,-16.4,-9.4],h:2.8,f:1,roof:'flat',rim:.25,col:GREEN,win:NONE,doors:[garage(R,212.3,3.6,WHITE)]}]},
  {stand:[221,-6],wings:[{r:[217.6,225.2,-22,-6.4],h:3.1,f:1,roof:'gable',run:'o',pitch:.4,over:.4,col:GREEN,win:TALL,front:[[R,221.4,TEAK]],on:[[223,225,-20,-16,'solar']]}]},
  {stand:[222,-31],wings:[{r:[217.8,226,-38,-32],h:3,f:1,roof:'gable',run:'d',pitch:.4,over:.3,col:GREEN,win:SMALL}]},
  // the other side, on the corner of a lane: three white floors under a thin roof, one tall window in the middle and black louvres
  // beside it. The survey has no height for this one, so it is counted from its windows
  {stand:[207,14],wings:[{r:[199.4,215.6,15,24.5],h:9.8,f:3,roof:'lean',to:['o+'],pitch:.05,over:.8,col:0xc9cbca,win:TALL,wins:{[L]:[4,.4,.9,2.3]},front:[[L,206.4,DARKWOOD]],skins:[[L,204.4,209.6,2.7,8.9,0x3f464a,19],[L,200,203.8,3.4,9.3,0x24282a,21]]},{r:[195.8,199.4,15.4,24.5],h:3.1,f:1,roof:'flat',col:BLUE,win:SMALL,on:[[196.4,199,18,23.6,'solar']]},{r:[194.2,207,24.5,29.4],h:3,f:1,roof:'lean',to:[R],pitch:.12,col:BLUE,win:TALL},{r:[215.6,219,15,24.4],h:3.2,f:1,roof:'flat',col:BLUE,win:SMALL,doors:[garage(L,217.2,2.7,WHITE)]}]},
 ],
 angled:[
  // black hip roofs on the bend, and the white garage with a room above it
  [[1.6,-29.6],[18.4,-19.9],[{stand:[10,1],wings:[{r:[5.4,19.4,-10,0],h:5.4,f:2,roof:'hip',pitch:.45,over:.4,col:0x2f3336,win:TALL,wins:{'o+':WIDE}},{r:[7.4,14,-9,.35],h:4.7,f:2,roof:'gable',run:'o',pitch:.95,over:.1,col:0x2f3336,win:WIDE,dark:1},{r:[0,5.4,-9,0],h:2.9,f:1,roof:'flat',rail:'glass',rim:.2,win:TALL}]}]],
  [[15.7,-13.1],[22,-10.3],[{stand:[3,1],wings:[{r:[0,6.9,-11,0],h:6.2,f:2,roof:'flat',rim:.3,col:0xe2e2de,win:NONE,wins:{'d+':TALL},holes:{'o+':[{s:[1.4,5.5],y:[3.9,5.4],nx:3}]},doors:[garage('o+',3.45,4.9,WHITE)]}]}]],
  // the grey roof on the other side of the bend, set across its corner
  [[7,17],[15,9],[{tall:1.25,stand:[6,-1],wings:[{r:[0,11.3,0,11],h:4,f:1,roof:'hip',pitch:.4,over:.4,col:0x8b8f94,win:TALL,front:[['o-',5.6,DARKWOOD]]},{r:[-5.6,0,1.8,8.6],h:3.1,f:1,roof:'flat',rim:.3,col:0x8b8f94,win:SMALL,doors:[['d-',5.2,4.6,2.2,WHITE,6]]},{r:[-3.8,.4,8.8,13.6],h:3.1,f:1,roof:'flat',rim:.3,col:0x8b8f94,win:SMALL}]}]],
  // boxes of different height, dark, blue-grey and white, with a terrace and a pool behind
  [[29.6,11.7],[45,16.4],[{stand:[7,-1],wings:[{r:[0,3.4,0,8],h:2.9,f:1,roof:'flat',rim:.2,col:0xd4d6d5,win:NONE,doors:[garage('o-',1.7,2.7,WHITE)]},{r:[6.8,11,0,9],h:5.7,f:2,roof:'flat',col:BLUE,win:WIDE,dark:1,front:[['o-',8.8,DARKWOOD]]},{r:[11,14.6,.6,8],h:5.1,f:2,roof:'flat',col:SLATE,win:TALL,dark:1},{r:[-1.7,6.8,8,15],h:5,f:2,roof:'lean',to:['d-'],pitch:.14,over:.2,col:SLATE,win:TALL},{r:[6.8,14.6,9,13.6],h:5.5,f:2,roof:'flat',rim:.2,col:0xe6e7e5,win:WIDE,decks:[['o+',7,14.4,2.8,3.6,'glass']]}]}]],
  // red-brown hips over two floors, half hidden by trees
  [[103,13],[114.5,16.4],[{tall:1.15,stand:[8,-7],wings:[{r:[1.5,14.8,-2.6,6],h:6.1,f:2,roof:'hip',pitch:.5,over:.4,col:0x7a5246,wall:CREAM,win:TALL,front:[['o-',5,DARKWOOD]]},{r:[8.8,14.6,-6,1],h:6.1,f:2,roof:'hip',pitch:.5,over:.4,col:0x7a5246,wall:CREAM,win:TALL,wins:{'o-':WIDE}}]}]],
  // black boxes under white rims, like the pair of it at the corner of The Meadway
  [[186.2,11],[194,13],[{stand:[4,-1],wings:[{r:[0,7.6,0,18.4],h:5.4,f:2,roof:'flat',rim:.1,wall:GREY,col:COAL,win:WIDE,dark:1,doors:[garage('o-',5.4,3,COAL,21)],front:[['o-',1.8,DARKWOOD]]},{y:5.4,r:[.3,5.4,.4,6.4],h:.9,f:1,roof:'flat',rim:.2,col:COAL,win:NONE},{y:5.4,r:[.3,5.4,8.6,17.8],h:.9,f:1,roof:'flat',rim:.2,col:COAL,win:NONE}]}]]],
 lines:[
  // the mountain side, plot by plot from the bend
  [[-7.5,-27,...w(1.9)],[2.4,-10,...w(1.9,{col:0xa3a5a8})],[6,-7.2,...w(1.9,{col:0xa3a5a8})],[12,-6.7,'gate',{h:1.9,col:BLACK,type:17,pier:0xa3a5a8}],[13.1,-6.6,...bars(1.9,BLACK)],[19.4,-6.5,...w(1.9,{col:0xa3a5a8})],[22.2,-6.4,...side],[22.2,-10.6]],[[-7.5,-27,...side],[-1,-32.2,...side],[7.5,-38.4,...side],[8.5,-42,...side],[26.8,-42]],
  [[22.2,-10.6,...w(2.4)],[24.4,-10.8,'gate',{h:2.2,col:GREY,type:7,pier:WHITE}],[25.7,-10.9,...w(2.4)],[26.7,-11,...w(2.4)],[29,-11.2]],[[26.7,-11,...side],[26.8,-42,...side],[50,-42]],
  // the public footpath up to Geneva Drive goes between these two plots, open at both ends
  [[49,-11.4,...w(2.2)],[50,-11.4]],[[50,-42,...w(2.2,{col:CREAM})],[50,-11.4]],[[57.2,-44,...side],[55.8,-32,...side],[54.2,-14,...side],[54,-6.9,...w(2.4,RUBBLE)],[69.6,-6.9,'gate',{h:2.2,col:DARKWOOD,type:21}],[70.6,-6.9,...w(2.4,RUBBLE)],[74.9,-6.9,'gate',{h:2.1,col:0x3b3029,type:21}],[77,-6.9,...w(2.4,RUBBLE)],[77.8,-6.9,'bars',{h:1.6,foot:1,wall:CONCRETE,col:BLACK}],[83.4,-7]],
  [[57.2,-44,...side],[83.4,-44]],[[83.4,-46,...side],[83.4,-7,...w(1.1,{col:CONCRETE})],[88.2,-7,...w(1.1,{col:CONCRETE})],[88.2,-10.4]],[[98.3,-10.4,...w(1.1,{col:CONCRETE})],[99.4,-7,...slats(BLACK,2.1)],[102.9,-7]],[[83.4,-46,...side],[102.9,-46,...side],[122.9,-46,...side],[145.4,-46.2,...side],[159.8,-46.2,...side],[174.3,-46.2,...side],[188.4,-46.2,...side],[215.7,-46.2,...side],[237.6,-46.2]],
  [[102.9,-46,...side],[102.9,-7,...w(2.5,{col:DUSK,cap:DUSK})],[103.4,-7,...timber(0x8a5a38,2.4,DUSK)],[105.9,-7,...w(2.5,{col:DUSK,cap:DUSK})],[113.6,-7,'gate',{h:2.3,col:0x24282a,type:7,pier:DUSK}],[115.2,-7,...w(2.5,{col:DUSK,cap:DUSK})],[116.4,-7]],[[121.5,-7,...w(2.6,{col:DUSK,cap:DUSK})],[122.9,-7,...w(2.6)],[133.4,-6.9,...bars(2,WHITE)],[140.8,-6.9,...w(1.9)],[142.3,-6.9,...slats(BLACK,2)],[145.3,-6.9]],[[122.9,-7,...side],[122.9,-46]],[[142.3,-6.9,...side],[142.4,-30.7]],[[145.4,-46.2,...side],[145.4,-6.9]],
  [[158.8,-7.2,...w(1.9)],[159.8,-7.2,...w(1.8)],[160.8,-7.2,'gate',{h:1.8,col:WHITE,type:7,pier:WHITE}],[161.8,-7.2,...w(1.8)],[162.4,-7.2]],[[171.4,-7.2,...w(1.8)],[171.8,-7.2,'gate',{h:1.8,col:WHITE,type:7,pier:WHITE}],[172.8,-7.2,...w(1.8)],[174.3,-7.2,...bars(1.1,WHITE)],[184.4,-6.8,...bars(1.1,WHITE)],[188.4,-6.8]],[[159.8,-7.2,...side],[159.8,-46.2]],[[174.3,-7.2,...side],[174.3,-46.2]],[[188.4,-6.8,...w(2.5,{col:STEEL,cap:STEEL})],[188.4,-11.6,...side],[188.4,-46.2]],
  [[196.4,-12.2,...bars(2,0xb9bcbd)],[202,-12.2]],[[208.7,-11.2,...w(2.4,{col:STEEL,cap:STEEL})],[209.2,-11.2,...w(2.4,{col:STEEL,cap:STEEL})],[209.2,-6.8]],[[215.2,-10,...w(1.5)],[215.7,-10,...w(1.5)],[215.7,-3.5,...w(1.5)],[220.4,-1.9,'gate',{h:1.5,col:WHITE,type:7,pier:WHITE}],[221.7,-1.5,...w(1.5)],[224.1,-.6,...side],[230.5,-18.6,...side],[237.6,-39.4,...side],[237.6,-46.2]],[[215.7,-10,...side],[215.7,-46.2]],
  // the side of the sea: round the bend from the church's garden, then between the streets
  [[-1.1,25.8,...w(1.9)],[-.9,25,...bars(1.8,WHITE)],[.5,20.2,...w(1.9)],[2.9,12,...w(1.9)],[5.7,8.2,...w(1.9)],[10.6,6.2,...w(1.9)],[17.4,6.2,'gate',{h:1.9,col:DARKWOOD,type:7,pier:WHITE}],[18.6,6.2,...w(1.9)],[25.6,6.2,...w(1.9)],[27.6,6.2,...slats(GREY,2)],[32.2,6.2,...w(1.9)],[36.4,6.2,'gate',{h:1.9,col:TEAK,type:7,pier:WHITE}],[37.6,6.2,...w(1.9)],[44.2,6.2,...timber(0x9c4334,1.9)],[48.4,6.1,...w(1.9)],[49,6.1]],[[25.6,6.2,...side],[24.2,15,...side],[21.8,27,...side],[19.6,33.4]],
  [[85.4,17,...w(2.1,FOOTED)],[82.6,15.4,...w(2.1,FOOTED)],[84,11.4,...w(2.1,FOOTED)],[86.4,8.2,...w(2.1,FOOTED)],[90,6.5,...w(2.1,FOOTED)],[107,6.6,'gate',{h:2.1,col:BLACK,type:21,pier:0xa8835f}],[108.2,6.6,...w(2.1,FOOTED)],[118.2,6.7]],
  [[184.2,7.4,...w(2.1)],[186.6,7.3,...timber(BLACK,2.3)],[193.3,7.1,...w(2.3)],[194,7.1,'gate',{h:2.2,col:BLACK,type:21,pier:WHITE}],[195.4,7.1,...w(2.3)],[196.4,7.1,...w(2)],[200,7,...w(2)],[206,8.3,...w(2)],[211,9.5,...timber(BLACK,2.1)],[216.6,11.2,...w(1.7,{col:0xb4b4b2})],[219.8,12.2,...side],[219.8,32,...side],[190.6,32,...side],[179.4,32]],[[196.4,7.1,...side],[195.2,14.8,...side],[190.6,32]]],
 beside:[[15,16.4,-14,-12.4],[21.6,22.8,-11.4,-10],[-8.4,-6.6,-28,-26],[7.6,9.4,-43,-41],[56.4,58,-45,-43],[82.6,84.2,-47,-43],[236.6,238.6,-47,-45],[-2.2,0,24.8,26.8],[18.6,20.6,32.4,34.4],[48,50,5,7],[84.4,86.4,16,18],[117.2,119.2,5.6,7.6],[183.2,185.2,6.4,8.4],[178.4,180.4,29,33],[144.6,146,-7.8,-6]],
 pools:[[85.2,87.4,-18,-12.8],[86.6,89.6,-29.6,-21.8],[107.2,108.8,-12.4,-8.8],[130.2,133,-9.4,-7.7],[169.4,173,-45.8,-43.4],[176,179.4,-42.6,-36],[31,37,32,36],[199.9,202.8,8.8,13.8]],
 floors:[[6,13.4,-6.5,TAR],[13.4,22.2,-10.4,BRICKS],[22.2,35.4,-6.2,TAR],[35.4,39.9,-11.2,COBBLE],[39.9,50,-6.2,TAR],[50,54,-13,BRICKS],[54,83.4,-6.8,BRICKS],[83.4,88.2,-6.8,TAR],[88.2,98.8,-10.3,COBBLE],[98.8,102.8,-32,COBBLE],[102.8,116.4,-6.8,TAR],[116.4,121.5,-6.8,BRICKS],[121.5,134,-6.8,TAR],[134,140.8,-10.9,BRICKS],[140.8,142.4,-6.8,TAR],[142.4,145.3,-31,BRICKS],[145.3,147,-7.2,TAR],[147,152.2,-7.2,TAR],[152.2,162.4,-7.1,TAR],[162.4,171.4,-7.3,BRICKS],[171.4,174.3,-7.1,TAR],[174.3,184.4,-6.4,TAR],[184.4,188.3,-9.4,COBBLE],[188.3,205.6,-10.9,COBBLE],[205.6,209.4,-10.9,COBBLE],[209.4,215.4,-9.4,BRICKS],
  [11,27.6,6,TAR],[27.6,32.2,11.2,BRICKS],[32.2,44.2,5.9,TAR],[44.2,48.4,9,TAR],[90,118,6.4,TAR],[184.6,186.6,6.9,TAR],[186.6,193.3,11,COBBLE],[193.3,200,6.8,TAR]],
 yards:[[107,121.4,-10.6,-7.4,TILE],[88.4,98.4,-33.6,-21.2,TILE],[100.4,104.6,9,17,BRICKS],[199,203.8,8.4,14.8,TILE],[211,216.6,9.6,14,COBBLE],[[[.8,20.4],[5,20.6],[9.4,27.4],[-.6,25]],BRICKS],[124.4,133.2,-11.4,-7.4,TILE],[208,215.4,-30,-17,TILE]],
 corners:[[[[215.7,-3.5],[221,-1.7],[224.1,-.6]],[[215.7,0],[221,1.9],[224.1,3]]],[[[200,6.8],[206,8.2],[212.6,9.8],[219.6,12]],[[200,3.5],[206,4.9],[212.6,6.5],[219.6,8.9]]],
  [[[10.6,6],[5.7,8],[2.7,11.9],[.3,20.1],[-1.2,25.6]],[[10.6,3.5],[4.6,4.4],[1.2,8],[-2.6,19.4],[-4.4,25]]],[[[90,6.3],[86.4,8],[83.8,11.4],[82.4,15.4]],[[90,3.3],[84.6,4],[81.8,9.4],[80,14.4]]]],
 lamps:[],lampSide:-1,cars:[[13.6,1],[19.4,1],[37,1],[42.6,1],[55,1],[60.6,1],[93,1],[105,1],[110.6,1],[126.4,1],[132,1],[173,1],[178.6,1],[156,-1],[166.4,-1]],
 green:[[9,14,F=>{F.bed(5,12.6,-11,-8.4,1.1,DARK);F.bed(-2,4,-26,-13,1.4,DARK)}],[40,12,F=>{F.bed(23,34.6,-10.2,-7,.9,[...DARK,...LUSH]);F.bed(40.6,49.4,-10.6,-7,.9,[...DARK,...LUSH])}],[66,26,F=>{F.bed(54.8,68,-9.6,-7.8,1.3,DARK);F.bed(72,82.6,-9.6,-7.8,1.4,DARK);F.bed(57.8,59.4,-42,-12,1.8,DARK)}],[90,10,F=>F.bed(84.2,87.6,-9.4,-7.8,1.4,DARK)],[180,10,F=>F.bed(175,184,-10,-7.8,1.3,LUSH)],[218,10,F=>F.bed(217,220,-5.4,-3.6,.7,LUSH)],
  [20,16,F=>{F.bed(7,17,7,8.2,1.1,DARK);F.bed(19,25,7,9.4,1.2,DARK);F.bed(38.4,43.4,7.2,9.6,1.2,DARK)}],[92,14,F=>{F.bed(85.4,95.4,8,10.4,1.5,DARK);F.bed(109,117.6,7.4,8.6,1.4,DARK)}],[206,14,F=>F.bed(206.6,212,9.4,10.6,.8,LUSH)]],
 trees:[[5,-14,{h:8,w:8}],[10.6,-14.6,{h:7,w:7}],[2,-20,{h:7.6,w:7.6}],[27.6,-26,{h:7,w:4.6}],[58,-14,{h:7,w:5}],[57.6,-30.6,{h:7,w:4.6}],[60.6,-36.6,{h:8.6,w:7}],[64,-37,{h:8,w:8}],[72,-34,{h:7.6,w:8}],[78,-14,{h:7.6,w:7.6}],[80,-24,{h:8,w:7}],[105.4,-22,{h:7,w:4.6}],[112,-36,{h:9,w:9}],[118,-38,{h:8,w:8}],[185,-38.6,{h:8.6,w:9}],[212.4,-20.4,{h:5.4,w:4.6}],[187.2,-10.6,{h:4,w:3,leaf:[0x9a3f34,0xa84a3a,0x7a3a34]}],
  [8.6,10.6,{h:7.4,w:7,low:.3}],[21.4,11.4,{h:6,w:5.6}],[34.4,5,{h:8,w:8.6,low:.36}],[40,10.4,{h:6,w:5}],[87.6,11.4,{h:7.6,w:7.6}],[92.6,14.6,{h:7,w:7}],[103.4,5.1,{h:7.6,w:8,low:.36}],[114.6,5.2,{h:8,w:8.6,low:.36}],[184.8,18.4,{h:5.4,w:3.4}],[197.8,9.6,{h:6,w:4.6}]],
 palms:[[62.6,-10.4,1,7.4],[66.6,-16.6,1,8.4],[74.4,-19,1,8],[71.6,-10.4,1,7],[30,-39,1,8.4],[110,-42,1,8],[44,10.6,1,8]]}

CITY.sideStreets('centralDrive',[central])
}
