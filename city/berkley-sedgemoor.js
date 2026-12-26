'use strict' // keeps the names of the functions below out of the game's own
// Berkley Road below Strathmore Lane and Sedgemoor Road in Camps Bay.
// The plots, roofs, pools and yards are laid out by eye from aerial pictures of September 2026, which were looked at only, on the
// open outlines of the map, and the heights are those of the City's laser survey (city/heights.js). THE FRONTS ARE GUESSED:
// nobody has looked at them from the street yet, so doors, windows and the colours of walls are plain on purpose.
// city/lincoln-park.js has the notation of these tables and puts them into the squares.
//
// B is Berkley Road, where d runs down to Camps Bay Drive. The upper end of it belongs to the corner plots in city/strathmore.js.
// W, M, U, T and L are Sedgemoor Road. W starts at the bend and runs down to Camps Bay Drive with the sea on the right, M starts at the
// same bend and climbs to Berkley Road, U goes on from
// there to the public steps, T past Shanklin Crescent and L up to the last house. From M on the mountain is on the side below zero.
{
const kit=(O,U)=>{let l=Math.hypot(...U);return CITY.kit(O,U.map(v=>v/l),{sparse:1})}
const KB=kit([-432.6,3589.6],[-84.6,104.7]),KW=kit([-471.5,3458.7],[-93.7,20.8]),KM=kit([-471.5,3458.7],[87,75]),KU=kit([-384.5,3533.7],[102.4,86.2]),KT=kit([-282.1,3619.9],[124.4,102.1]),KL=kit([-145,3735.5],[37.4,45.9])
const {garage,w,side,leaf,bars,slats}=CITY.sideStreets.words
const WHITE=0xf1efe9,CREAM=0xe6d9bd,GREY=0xa9abaa,COAL=0x43474a,TEAK=0x7a5234,DARKWOOD=0x4c3a2c,SLATE=0x5b6068,ZINC=0x9ba2a5,WATER=0x4fa9b4,BLUE=0x8d9ca2,PALE=0xdedfdc,TERRA=0xa3573f,BROWN=0x7d5a4c,RED=0xb4552f
const BRICKS=2,TILE=3,TAR=4,COBBLE=5
const LUSH=[0xd4ea86,0xb8d674,0xe4f0a0,0xa6c668],DARK=[0x9cc070,0x88ac60,0x7fa05c]
const NONE=0,WIDE=[4.2,.82,.12,2.6],TALL=[2.6,.55,.3,2.5],SMALL=[3.4,.34,.95,2.2]
const R='o+',L='o-'
const basin=(F,d0,d1,o0,o1,y)=>F.box((d0+d1)/2,(o0+o1)/2,y,.16,d1-d0,o1-o0,WATER,{type:13}) // a pool on a terrace
const foot=(d,o,col=DARKWOOD,h=1.9)=>[d,o,'gate',{h,col,type:7,pier:WHITE}] // a narrow gate for people

// ---------------------------------------------------------------- Berkley Road
const berkley={K:KB,name:'Berkley Road',from:50,length:128,zones:[[38,96,-37.6,-4.6],[38.4,50,-43.8,-37],[50.4,92,5,31],[92,111,4,24],[110,135,4,34]],
 kerbs:{'-1':[[37,-2],[46.7,-1.8],[110,-2.3],[128,-2.4]],1:[[50,3.2],[103.8,2.8],[130,2.5]]},
 houses:[
  // two pairs of grey houses, one behind the other, with a brick drive between them
  {tall:1.1,stand:[44,-11],wings:[{r:[39.4,45,-19.6,-11.6],h:5.8,f:2,roof:'hip',pitch:.4,over:.3,col:ZINC,win:TALL,front:[[R,43.6,DARKWOOD]]},{r:[45,49.8,-19.6,-12.6],h:5.8,f:2,roof:'flat',rail:'glass',rim:.2,col:PALE,win:WIDE},{r:[39.8,49.6,-23.6,-19.6],h:5.8,f:2,roof:'lean',to:['o-'],pitch:.08,col:ZINC,win:SMALL}]},
  {stand:[43,-29],wings:[{r:[39.6,47.6,-35.4,-29.4],h:5.8,f:2,roof:'flat',rim:.25,col:ZINC,win:TALL}]},
  {tall:1.2,stand:[57,-11],wings:[{r:[51.8,57,-19.6,-11.4],h:5.6,f:2,roof:'hip',pitch:.4,over:.3,col:ZINC,win:TALL,front:[[R,55.6,DARKWOOD]]},{r:[57,60.4,-19.6,-14],h:3,f:1,roof:'flat',rail:'bars',rim:.15,col:TERRA,win:WIDE},{r:[60.4,62.8,-19.6,-11.4],h:5.6,f:2,roof:'hip',pitch:.4,over:.3,col:ZINC,win:TALL},{r:[52.4,62.6,-23.6,-19.6],h:5.8,f:2,roof:'lean',to:['o-'],pitch:.08,col:ZINC,win:SMALL}]},
  {stand:[58,-31],wings:[{r:[54.8,60.4,-36.8,-32],h:5.8,f:2,roof:'flat',rim:.25,col:ZINC,win:TALL},{r:[60.4,63.8,-36.8,-30],h:5.8,f:2,roof:'flat',rim:.2,col:ZINC,win:SMALL}]},
  // two old houses under big hip roofs, a drive between them
  {tall:1.1,stand:[71,-9],wings:[{r:[65.8,76.6,-26,-9.6],h:3.1,f:1,roof:'hip',pitch:.4,over:.5,col:0x7b7176,win:TALL,front:[[R,71,DARKWOOD]]},{r:[76.6,79,-14.4,-10.4],h:2.7,f:1,roof:'flat',col:ZINC,win:SMALL}]},
  {stand:[80,-18],wings:[{r:[77.2,81.4,-23,-18.4],h:2.6,post:1,col:0xb4b8b9}]},
  {tall:1.1,stand:[87,-9],wings:[{r:[82.4,91.8,-25.6,-9.6],h:6.8,f:2,roof:'hip',pitch:.42,over:.4,col:0x6a6563,win:TALL,front:[[R,89.6,DARKWOOD]]}]},
  {stand:[90,-27],wings:[{r:[87,94.6,-32.4,-27.6],h:2.8,f:1,roof:'flat',col:PALE,win:SMALL}]},
  // slate tiles beside the lane
  {stand:[57,20],wings:[{r:[52.6,62.4,14,27],h:5.8,f:2,roof:'hip',pitch:.42,over:.4,col:SLATE,win:TALL,wins:{'o+':WIDE}},{r:[62.4,65,18.6,25.4],h:5.4,f:2,roof:'lean',to:['d+'],pitch:.2,col:SLATE,win:SMALL}]},
  // brown tiles with many corners
  {tall:1.1,stand:[79,18],wings:[{r:[76.6,83.6,10.4,20],h:6.6,f:2,roof:'gable',run:'o',pitch:.42,over:.4,col:BROWN,win:TALL,front:[[L,78.4,DARKWOOD]]},{r:[72,76.6,15,20],h:6.4,f:2,roof:'gable',run:'d',pitch:.42,over:.3,col:BROWN,win:TALL},{r:[69,85.6,20,25],h:6.6,f:2,roof:'hip',pitch:.42,over:.4,col:BROWN,win:TALL,wins:{'o+':WIDE}}]},
  // a small white building in front of the blue-grey one
  {stand:[99,13],wings:[{r:[97.4,101,11.6,16],h:2.8,f:1,roof:'flat',rim:.2,col:PALE,win:SMALL}]},
 ],
 angled:[
  // blue-grey, three floors to the sea
  [[110.5,30.5],[99.5,18.5],[{stand:[8,1],wings:[{r:[0,16.2,.2,7.4],h:8.4,f:3,roof:'flat',rim:.3,col:BLUE,wall:0xdfe2e2,win:WIDE,decks:[['d-',.6,7,2.9,1.5,'glass'],['d-',.6,7,5.7,1.5,'glass']],on:[[1,5,2,6.4,'solar']]}]}]],
  // long and white, with two blocks towards the street and a pool below the terrace
  [[113,20.5],[126,10],[{tall:1.1,stand:[8,5.4],more:(y,F)=>{F.box(5.2,14.6,y-2.6,2.65,4.6,8.6,WHITE,{kind:'shell'});basin(F,3.4,7,10.8,18.4,y-.06)},wings:[{r:[0,16.7,0,5.2],h:10.6,f:4,roof:'gable',run:'d',pitch:.12,over:.3,col:PALE,win:WIDE,dark:1,decks:[[R,.4,16.4,2.7,1.5,'glass'],[R,.4,16.4,5.4,1.5,'glass'],[R,.4,16.4,8,1.5,'glass']]},{r:[.6,6,-9.8,-2.6],h:8.6,f:3,roof:'flat',rim:.25,col:PALE,win:TALL},{r:[6,11.4,-6.4,0],h:9.4,f:3,roof:'flat',rim:.25,col:PALE,win:TALL},{r:[2,6,-2.6,0],h:7.6,f:3,roof:'flat',rim:.1,col:PALE,win:SMALL},{r:[11.4,14,-3,0],h:8.6,f:3,roof:'flat',rim:.2,col:PALE,win:SMALL}]}]]],
 lines:[
  // towards the mountain
  [[38.6,-7.4,...w(1.9)],foot(42,-7.4,GREY),[43.2,-7.4,...w(1.9)],[50,-7.4,...slats(COAL,1.9)],[53.4,-7.4,...w(1.9)],foot(55.4,-7.4,GREY),[56.6,-7.4,...w(1.9)],[64.4,-7.3]],[[38.6,-7.4,...side],[38.6,-43.8]],[[50,-7.4,...side],[50.3,-25,...side],[50.3,-38]],[[53.4,-7.4,...side],[53.4,-10.4,...side],[51.4,-10.4]],[[64.4,-7.3,...side],[64.4,-38]],
  [[64.4,-7.3,...w(1.5)],foot(71,-7.2,TEAK,1.5),[72.2,-7.2,...w(1.5)],[79.4,-7.1,...slats(TEAK,1.7)],[82.2,-7.1,...w(1.5)],foot(89,-7,TEAK,1.5),[90.2,-7,...w(1.5)],[96,-6.8]],[[81.9,-7.1,...side],[81.9,-38]],
  // towards the sea
  [[50.6,9.6,...w(1.6)],[53.6,6.4,...leaf(1.7,1)],[61.4,5.9,...slats(TEAK,1.8)],[65.2,5.8,...w(1.7)],[66,5.8]],[[50.6,9.6,...leaf(1.7,1)],[51.4,30.8]],[[66,5.8,...side],[66,30.8]],
  [[66,5.8,...leaf(1.6,1)],foot(78,5.7,TEAK,1.6),[79.2,5.7,...leaf(1.6,1)],[84,5.7,...slats(WHITE,1.8)],[89.6,5.6,...w(1.7)],[91.6,5.6]],[[91.6,5.6,...side],[91.6,33.8]],[[51.4,30.8,...side],[66,30.8,...side],[91.6,30.8]],
  [[91.6,5.6,...slats(COAL,1.9)],[96.6,5.6,...w(1.9)],[103,5.6,...w(1.9)],foot(112,5.6,TEAK),[113.2,5.6,...w(1.9)],[126,5.6,...w(1.7)],[130.4,9.4,...w(1.7)],[133,16,...w(1.7)],[134.3,24,...w(1.7)],[131,31,...w(1.7)],[125.4,36.4,...w(1.7)],[118,41.8,...side],[111.8,33.4]]],
 beside:[[38,39.2,-44.6,-43.2],[49.6,51,-38.8,-37.4],[63.8,65,-38.8,-37.4],[81.2,82.6,-38.8,-37.4],[95.4,96.8,-7.6,-6.2],[90.8,92.4,33,35],[50.8,52,-11,-9.8],[110.8,112.6,32.4,34.4]],
 pools:[[43.8,48,-28.4,-26],[56.2,58.6,-29.4,-25.4]],
 floors:[[38.6,50,-7.2,TAR],[50,53.4,-24,BRICKS],[53.4,79.2,-7,TAR],[79.2,82,-24,BRICKS],[82,96,-6.8,TAR],[54,61.4,5.9,TAR],[61.4,65.2,11.4,BRICKS],[65.2,84,5.6,TAR],[84,89.6,13,BRICKS],[89.6,91.6,5.5,TAR],[91.6,96.6,11,COBBLE],[96.6,126,5.4,TAR]],
 yards:[[50.4,53.4,-37.4,-24,BRICKS],[[[51.6,-10.4],[53.4,-10.4],[53.4,-12],[51.8,-12]],BRICKS],[57,63.6,-11.2,-8,BRICKS],[52.4,62,27.4,30,BRICKS],[96.6,98.4,6,11,COBBLE]],
 corners:[[[[50.8,9.6],[53.6,6.5]],[[48.6,6],[50.4,3.3]]],[[[126,5.4],[130.4,9.2],[133,16],[134.3,24],[131,31]],[[129.4,2.6],[133,9],[135.6,17],[136.8,26],[134.4,33]]]],
 lamps:[],lampSide:-1,cars:[[65,1],[73,1],[80,1],[89,-1],[108,1]],
 green:[[44,14,F=>F.bed(39.6,49,-10.4,-8.4,.8,LUSH)],[88,14,F=>{F.bed(83,88,-9,-7.6,1.2,DARK);F.bed(65.4,75,-9,-7.8,.9,LUSH)}],[124,18,F=>F.bed(127.6,129.6,13,17,.8,LUSH)]],
 trees:[[45.6,-5.4,{h:5.6,w:5}],[69,-5.2,{h:4.6,w:3.4}],[78,-29,{h:8,w:8}],[70,-32,{h:8,w:8}],[93.4,-19,{h:6.4,w:4}],[58,9.6,{h:7.4,w:7.6}],[68.6,11,{h:8,w:8}],[69,17,{h:7,w:5.4}],[71.6,8.6,{h:7,w:6}],[87.4,24,{h:7.4,w:6.4}],[74,28.4,{h:6.6,w:5}],[60.6,28.6,{h:5.6,w:4}]],
 palms:[[67.6,-33,1,7],[94,17,1,7.4],[126.6,31,1,5]]}

// ---------------------------------------------------------------- Sedgemoor Road from the bend down to Camps Bay Drive
const west={K:KW,name:'Sedgemoor Road, lower end',from:14,length:88,row:d=>5.4-.0618*(d-12),zones:[[-15,26,8,41.6],[26,46,8,43],[46,57,7,36],[55,81,6,40.6],[80,95,6,26]],
 kerbs:{'-1':[[12,1.9],[88,-2.8]],1:[[12,8.9],[88,4.2]]},
 houses:[
  // a grey hip roof behind its pool
  {stand:[0,25],wings:[{r:[-7.4,8,25.2,36],h:5.6,f:2,roof:'hip',pitch:.4,over:.4,col:0x74777a,win:TALL,wins:{[R]:WIDE},decks:[[R,-6,6,2.9,1.6,'bars']]},{r:[5.4,9.8,12,17.6],h:2.8,f:1,roof:'flat',rim:.2,col:PALE,win:SMALL}]},
  // long and dark, narrow towards the street
  {stand:[18,27],wings:[{r:[11.4,24.6,22.4,40],h:5.6,f:2,roof:'hip',pitch:.4,over:.3,col:SLATE,win:TALL,wins:{[R]:WIDE}},{r:[17.4,25,15.6,22.4],h:5.4,f:2,roof:'gable',run:'o',pitch:.4,over:.3,col:SLATE,win:TALL,doors:[garage(L,21.4,4.6,COAL)]}]},
  // orange tiles below a garden with palms
  {stand:[35,30],wings:[{r:[27.4,42,28.8,42],h:3.4,f:1,roof:'hip',pitch:.34,over:.4,col:RED,win:TALL,front:[[L,33.4,DARKWOOD]]}]},
  // a dark hip roof on the corner, its black garage beside it
  {stand:[71,12],wings:[{r:[64.8,79,11.6,24.4],h:5.1,f:2,roof:'hip',pitch:.4,over:.4,col:0x5d5957,win:TALL,wins:{'d+':WIDE},front:[[L,69,DARKWOOD]]},{r:[55.8,62.2,14.2,25.4],h:3,f:1,roof:'flat',rim:.25,col:0x3b4146,win:NONE,doors:[garage(L,59,4.8,COAL)]},{r:[62.2,64.8,15.6,21],h:2.8,f:1,roof:'flat',col:COAL,win:SMALL}]},
  {stand:[63,27],wings:[{r:[57.4,71,27.2,36.8],h:5.9,f:2,roof:'hip',pitch:.4,over:.4,col:0x7c7f82,win:TALL,wins:{[R]:WIDE,'d+':WIDE}}]},
 ],
 angled:[],
 lines:[
  [[-3.2,11,...w(1.9)],[1,10.9,...w(1.9)],foot(6,10.9,TEAK),[7.2,10.9,...w(1.9)],[20.4,10.6]],[[-3.2,11,...side],[-17.1,24]],[[-17.1,24,...side],[-13,41.6]],[[9.9,10.8,...side],[9.9,41.6]],
  [[20.4,10.6,...slats(GREY,1.8)],[26.6,10.2,...w(1.7)],[29.4,10.1]],[[29.4,10.1,...side],[29.4,28.6]],[[26.4,42.8,...side],[26,28.6,...side],[29.4,28.6]],
  [[29.4,10.1,...w(1.6)],foot(37,9.7,TEAK,1.6),[38.2,9.6,...w(1.6)],[47.8,9]],[[47.8,9,...side],[48,34.4]],
  [[54.8,8.6,...slats(TEAK,1.8)],[61.2,8.2,...bars(1.6)],[75.4,7.4,...slats(TEAK,1.8)],[79.4,7.2,...leaf(1.6,1)],[86,7,...leaf(1.6,1)],[91.4,9.6,...leaf(1.6,1)],[93.6,14,...leaf(1.6,1)],[92.6,19.6,...leaf(1.6,1)],[79.6,40.4]],
  [[54.8,8.6,...side],[54.8,28.4,...slats(COAL,1.8)],[49.2,31.6,...w(1.8)],[51.4,36.8,...side],[56,40.4]],[[54.8,26.3,...side],[88.4,26.3]],
  [[-13,41.6,...side],[9.9,41.6,...side],[26.4,42.8]],[[26.4,42.8,...side],[46,42.8]],[[56,40.4,...side],[79.6,40.4]]],
 beside:[[47,49,33.6,35.4],[45,47,42,43.6],[80,89,25.4,27.4],[25.8,27,42,43.4],[-4,-2.6,10.4,11.8],[-17.8,-16.4,23.4,24.6]],
 pools:[[-3.6,.4,14.2,20.6],[75,78.4,29.6,37.4]],
 floors:[[12,20.4,10.4,TAR],[20.4,26.6,15.4,COBBLE],[26.6,48.4,8.9,TAR],[48.4,54.6,28,TAR],[54.6,55.4,8.4,TAR],[55.4,61.2,14,BRICKS],[61.2,75.4,7.4,TAR],[75.4,79.4,10.6,BRICKS],[79.4,86,6.8,TAR]],
 yards:[[-3.4,5,20.8,24.8,TILE],[1,5,12,20.8,TILE],[63,78,24.6,26,BRICKS],[[[50,31.4],[54.8,28.6],[57,32],[57,38],[52,36.4]],BRICKS],[71.4,74.8,29,39,TILE]],
 corners:[[[[86,6.8],[91.4,9.4],[93.6,14],[92.6,19.6],[84.4,32.8]],[[88,4.2],[95,7.6],[98.6,14.6],[97.6,21.6],[88.8,35]]]],
 lamps:[],lampSide:1,cars:[[41,1],[47,1],[66,1],[72,1],[66,-1]],
 green:[[36,16,F=>{F.bed(31,36,11.6,13,1.2,DARK);F.bed(41,47,10.6,13,1.6,DARK)}],[86,14,F=>F.bed(80.6,85,8.4,10,.8,LUSH)]],
 trees:[[14.6,15.4,{h:8,w:8}],[7.4,22,{h:6,w:3.6}],[45,17,{h:7,w:5}],[33,24.6,{h:5,w:4}],[-10,22.6,{h:6.4,w:5}],[13,12.6,{h:6,w:4}]],
 palms:[[31,17,1,6.4],[40,20,1,7],[82,12,1,6.6],[86,11,1,7.4],[89.6,16,1,7],[83,23.6,1,6.4]]}

// ---------------------------------------------------------------- Sedgemoor Road from the bend up to Berkley Road
const middle={K:KM,name:'Sedgemoor Road, middle',from:6,length:112,zones:[[-8,21,-28.4,-4.8],[32,56,-40,-4.8],[48,78,-34,-4.8],[78,101,-40,-4.8],[101,123,-36,-4.8],[-6,30,5,38],[30,111,5,37]],
 kerbs:{'-1':[[.4,-3.4],[67.2,-3.4],[114.8,-3.5]],1:[[.6,3.5],[59.2,3.5],[111.4,3.5]]},
 houses:[
  // brown tiles with a gable over the front, raised above the bend
  {tall:1.25,stand:[8,-11],wings:[{r:[-1.6,16.6,-21.4,-10.4],h:6,f:2,roof:'hip',pitch:.42,over:.4,col:BROWN,wall:CREAM,win:TALL,wins:{[R]:WIDE}},{r:[5,12,-13,-8.8],h:5.8,f:2,roof:'gable',run:'o',pitch:.42,over:.3,col:BROWN,wall:CREAM,win:TALL,front:[[R,8.5,DARKWOOD]]},{r:[0,15.4,-25.8,-21.4],h:5.6,f:2,roof:'lean',to:['o-'],pitch:.2,over:.3,col:0xb5694a,wall:CREAM,win:TALL}]},
  // white, with pools and flat roofs in steps, where the ground climbs steeply
  {tall:1.2,stand:[88,-10],wings:[{r:[82.6,95.8,-20.6,-10],h:9,f:3,roof:'hip',pitch:.36,over:.4,col:BROWN,win:TALL,wins:{[R]:WIDE},doors:[garage(R,86.6,5,WHITE)],decks:[[R,83,95,3.1,1.4,'glass'],[R,83,95,6.1,1.4,'glass']]},{r:[95.8,98.8,-20.4,-16],h:8.6,f:3,roof:'gable',run:'d',pitch:.36,over:.3,col:BROWN,win:SMALL}]},
  {tall:1.3,stand:[90,-24],wings:[{r:[89.6,93.6,-36.6,-20.6],h:7.2,f:2,roof:'gable',run:'o',pitch:.36,over:.3,col:BROWN,win:TALL,wins:{'d-':WIDE}},{r:[93.6,98.2,-28,-21.4],h:7,f:2,roof:'flat',rim:.25,col:PALE,win:WIDE},{r:[81.6,89.6,-36.6,-31],h:6.6,f:2,roof:'gable',run:'d',pitch:.36,over:.3,col:BROWN,win:TALL}]},
  // modern and grey, above a raised garden with a pool
  {tall:1.15,stand:[110,-27],wings:[{r:[103,117,-34.6,-26.2],h:9.4,f:3,roof:'flat',rim:.3,col:0x85898b,win:WIDE},{r:[103,113.6,-26.2,-21.8],h:6.4,f:2,roof:'flat',rail:'glass',rim:.25,col:COAL,win:WIDE},{r:[113.6,117,-26.2,-22.4],h:6.4,f:2,roof:'flat',rim:.2,col:COAL,win:SMALL}]},
  {stand:[120,-11],wings:[{r:[116.8,122.6,-14.6,-11.8],h:2.8,f:1,roof:'flat',rim:.2,col:0x6f7476,win:NONE,doors:[garage(R,119.7,4.8,COAL)]}]},
  // the blue-grey house with palms and a pool in the bend: one floor to the street, two to the sea
  {tall:1.25,stand:[8,27],wings:[{r:[-1.6,20.4,19,34.8],h:5.7,f:2,roof:'hip',pitch:.36,over:.4,col:BLUE,win:TALL,wins:{[R]:WIDE}},{r:[20.4,27.4,23.4,32.8],h:5.4,f:2,roof:'lean',to:['o+'],pitch:.08,col:0x5f7f8a,win:WIDE}],stacks:[[15.6,24.4,8.6],[5,32,7.4]]},
  {stand:[25,10],wings:[{r:[22.2,29,11.4,23.2],h:3,f:1,roof:'flat',rim:.2,col:ZINC,win:NONE,doors:[garage(L,25.6,5,WHITE)]}]},
  // grey and flat round a lawn
  {stand:[56,20],wings:[{r:[52.6,59.2,14.8,32.4],h:7,f:2,roof:'flat',rim:.3,col:0x777c80,win:WIDE,on:[[53.4,56.6,17.4,28.4,'solar']]},{r:[43.4,52.6,27.2,33.2],h:6.6,f:2,roof:'flat',rim:.3,col:0x7f8386,win:WIDE},{r:[34.4,43.4,25,34],h:3.4,f:1,roof:'flat',rail:'glass',rim:.25,col:COAL,win:WIDE}]},
  {stand:[58,10],wings:[{r:[54.8,61.6,10,14.8],h:2.9,f:1,roof:'flat',rim:.2,col:ZINC,win:NONE,doors:[garage(L,58,5,COAL)]}]},
  // a silver hip roof
  {tall:1.2,stand:[70,10],wings:[{r:[63.4,77.2,10,17],h:5.9,f:2,roof:'hip',pitch:.4,over:.4,col:0xc2c8ca,win:TALL,wins:{[L]:SMALL},front:[[L,71.6,DARKWOOD]]},{r:[66.6,77.2,17,22],h:5.9,f:2,roof:'gable',run:'o',pitch:.3,over:.3,col:0xc2c8ca,win:WIDE},{r:[66.8,73,22,24.4],h:3,f:1,roof:'flat',rail:'bars',rim:.15,win:WIDE}]},
  // brown tiles on the corner of Berkley Road, a pool on a white terrace behind
  {tall:1.2,stand:[97,10],wings:[{r:[85.6,106,10,22.2],h:6.4,f:2,roof:'hip',pitch:.42,over:.4,col:BROWN,win:TALL,wins:{[R]:WIDE},decks:[[R,86,104.6,3.1,1.2,'bars']],front:[[L,97.6,DARKWOOD]],on:[[94.4,100,11.2,14,'solar']]},{r:[86.6,94.2,7,10],h:2.8,f:1,roof:'flat',rim:.2,col:PALE,win:NONE,doors:[garage(L,90.4,5.2,WHITE)]}]},
 ],
 angled:[
  // a dark metal roof turned towards the sea, its other wing behind it
  [[56.6,-21],[72.6,-25],[{tall:1.2,stand:[8,10],wings:[{r:[0,16.4,0,10.4],h:7.4,f:2,roof:'lean',to:[R],pitch:.1,over:.4,col:0x3f484e,win:WIDE,decks:[[R,.4,16,3.6,1.5,'glass']]},{r:[3,10,-8,0],h:7.2,f:2,roof:'flat',rim:.2,col:0x4a5359,win:TALL}]}]]],
 lines:[
  // towards the mountain
  [[-6.8,-9.4,...w(1.6)],[-5.6,-9.4,...slats(WHITE,1.8)],[-.8,-9.2,...w(1.7)],[2.8,-6.8,...w(1.7)],foot(8,-6.8,TEAK,1.7),[9.2,-6.8,...w(1.7)],[20.6,-6.8]],[[20.6,-6.8,...leaf(1.9,1)],[20.2,-28.4]],[[-6.8,-9.4,...side],[-8,-28.4,...side],[20.2,-28.4]],
  [[57,-7.4,...leaf(1.8,1)],[71.4,-7.2,...slats(COAL,1.9)],[77.6,-7.2,...w(1.9)],[78.8,-7.2]],[[57,-7.4,...w(1.7)],[53.6,-14,...w(1.7)],[48,-20,...w(1.7)],[46.6,-31,...w(1.7)],[46.6,-33.8,...side],[78.8,-33.8]],[[78.8,-7.2,...side],[78.8,-39.8]],
  [[78.8,-7.2,...w(1.9)],[83.4,-7.2,...slats(WHITE,1.9)],[89.8,-7.2,...w(1.7)],foot(94,-7.2,TEAK,1.7),[95.2,-7.2,...w(1.7)],[101.4,-7.2]],[[101.4,-7.2,...side],[101.4,-39.8]],[[78.8,-39.8,...side],[101.4,-39.8]],
  [[101.4,-7.2,...w(2.2)],[114.8,-7.2,...w(2)],foot(115.2,-7.2,COAL,2),[116.4,-7.2,...slats(COAL,2)],[123.2,-7.2]],[[101.4,-36.4,...side],[123.2,-36.4]],
  // towards the sea
  [[-21.4,36.6,...leaf(1.7,1)],[-10,18.2,...leaf(1.7,1)],[-2.8,8.4,...leaf(1.8,1)],[2,6.2,...leaf(1.8,1)],[22.4,6.2,...slats(WHITE,1.8)],[28.8,6.2,...w(1.7)],[30.4,6.2]],[[30.4,6.2,...side],[30.4,38]],
  [[30.4,6.2,...w(1.8)],foot(46,6.2,GREY,1.8),[47.2,6.2,...w(1.8)],[52.4,6.2,...w(1.8)],[55,6.2,...slats(COAL,1.9)],[61.4,6.2,...w(1.8)],[62.4,6.2]],[[62.4,6.2,...side],[62.4,37.2]],
  [[62.4,6.2,...bars(1.8,WHITE)],[68.8,6.2,...w(1.7)],foot(71,6.2,TEAK,1.7),[72.2,6.2,...w(1.7)],[79.4,6.2]],[[79.4,6.2,...side],[79.4,37]],
  [[79.4,6.2,...w(1.7)],[87.4,6.2,...bars(1.8,WHITE)],[93.6,6.2,...w(1.7)],foot(97,6.2,TEAK,1.7),[98.2,6.2,...w(1.7)],[107,6.2,...w(1.7)],[109.6,8.8,...w(1.7)],[110.4,36.6]]],
 beside:[[-22.4,-20.6,35.8,37.6],[29.8,31,37,39],[61.8,63,36.4,38],[78.8,80,36,38],[109.6,111,35.8,37.6],[122.6,124,-37.4,-35.8],[122.6,124,-8,-6.4],[-7.6,-6.2,-10,-8.8],[-9,-7.4,-29.4,-27.6]],
 pools:[[-6,-2.4,-25,-20],[-9.4,-5.4,20.4,26.4],[34.6,37.8,10.6,23],[49.4,53.4,-29.6,-21],[83.2,86.4,-29.6,-25],[104,112,-14,-10.2],[88.6,95.4,28.8,32]],
 floors:[[3,22.4,-6.6,TAR],[2,22.4,6,TAR],[22.4,28.8,11.2,COBBLE],[28.8,55,6,TAR],[55,61.6,9.8,COBBLE],[61.6,62.4,6,TAR],[62.4,68.8,9.8,BRICKS],[68.8,87.4,6,TAR],[87.4,93.6,6.9,BRICKS],[93.6,107,6,TAR],[57.6,71.4,-7,TAR],[71.4,77.6,-13.4,COBBLE],[77.6,83.4,-7,TAR],[83.4,89.8,-9.8,TAR],[89.8,116.4,-7,TAR]],
 yards:[[[[-5.4,-9.2],[-1,-9],[2.8,-6.6],[2.8,-3.5],[-.6,-3.3],[-5.4,-1]],COBBLE],[[[-11,20],[-5,18.4],[-2,24],[-9,28]],TILE],[47.4,55.6,-32.4,-20,TILE],[81,89.4,-30.8,-24,TILE],[80.6,85.4,24.6,36,TILE],[86,99.4,24,35.6,TILE],[100.2,109.6,23,30,COBBLE],[117,122.6,-11.8,-7.2,COBBLE],[35,43,34.2,36.4,TILE]],
 corners:[[[[107,6],[109.4,8.8],[110.2,36.6]],[[111.4,3.6],[112.2,8.6],[113,36.6]]],[[[-21.4,36.4],[-10,18],[-2.8,8.2],[2,6]],[[-23.4,35.2],[-12,16.6],[-4.8,6.2],[.6,3.6]]]],
 lamps:[],lampSide:-1,cars:[[40,-1],[70,1],[101,1]],
 green:[[12,18,F=>{F.bed(3.6,20,-8.4,-7.4,.9,LUSH);F.bed(18,20,-26,-10,1.7,DARK)}],[44,24,F=>{F.bed(34,40,-30,-24,1,LUSH);F.bed(48,54,-10,-7,1.4,DARK)}],[96,16,F=>{F.bed(102,113,-9,-7.8,.9,LUSH);F.bed(100,108.4,7.4,9.2,1.6,DARK)}],[60,14,F=>F.bed(69,78,7,9,1.2,LUSH)],[42,20,F=>F.bed(31.4,33.6,8,34,1.5,DARK)]],
 trees:[[2,9.8,{h:9,w:9}],[8.6,9.6,{h:9,w:9.4}],[15.4,9.8,{h:8.6,w:9}],[21,8.6,{h:7,w:6}],[-9.6,31,{h:5.4,w:5}],[-14,30.6,{h:5,w:5}],[42,9.4,{h:7,w:7}],[36.4,-13,{h:8.4,w:9}],[45,-15,{h:7.4,w:7}],[37,-26,{h:7,w:7}],[40.6,-8,{h:6,w:6,thin:1}],[44,-26,{h:6.4,w:5.4}],[35,-37,{h:6,w:5}],[63.6,-8.6,{h:7.4,w:7}],[68,-9,{h:6.6,w:5}],[70,-30,{h:6,w:5}],[79.8,-25,{h:6,w:3}],[96.6,-9.2,{h:5,w:4}],[100,-28,{h:7,w:4}],[74,30,{h:6.6,w:6}],[64.6,31,{h:6.6,w:4.6}],[88,26.4,{h:5.4,w:4}],[107,19,{h:8,w:5.6}],[106.6,31.6,{h:8,w:7.6}]],
 palms:[[-4,29.4,1,7],[-1.4,22,1,6.4],[31.8,31,1,7],[76,-29.4,1,7.4]]}

// ---------------------------------------------------------------- Sedgemoor Road from Berkley Road to the public steps
const upper={K:KU,name:'Sedgemoor Road, upper end',from:6,length:132,zones:[[7.4,28,-24,-4.8],[8,40,-44,-23],[28,46,-24,-4.8],[38,84,-45,-24],[47,84,-24,-14],[52,84,-15,-4.8],[88.8,113.4,-44,-4.8],[113.4,129.8,-36,-4.8],[4,132.8,4.8,35]],
 kerbs:{'-1':[[1,-3.5],[47.9,-4],[55.5,-4],[133,-3.5]],1:[[3.4,3.5],[53.2,3.1],[133,3.5]]},
 houses:[
  // two flat white houses with a drive in front
  {stand:[18,-12],wings:[{r:[10.6,16.6,-23,-12.4],h:7,f:2,roof:'flat',rim:.3,col:0xc9cccb,win:WIDE,doors:[garage(R,13.6,4.8,COAL)]},{r:[16.6,26.8,-20,-12.4],h:7,f:2,roof:'flat',rim:.3,col:0xc9cccb,win:WIDE,decks:[[R,17,26.6,3.3,1.5,'glass']],front:[[R,18.6,DARKWOOD]]}]},
  // the flat grey house in the garden above the lane
  {stand:[102,-16],wings:[{r:[98.6,108,-26,-16.8],h:5.8,f:2,roof:'hip',pitch:.4,over:.4,col:0x55595c,win:TALL,wins:{[R]:WIDE},front:[[R,103.4,DARKWOOD]]},{r:[104.8,111.4,-33,-19],h:5.8,f:2,roof:'gable',run:'o',pitch:.4,over:.4,col:0x55595c,win:TALL}]},
  {stand:[94,-32],wings:[{r:[90.8,98.6,-40.4,-32.4],h:3,f:1,roof:'flat',rim:.2,col:0x74797c,win:TALL}]},
  // grey and flat, a terrace over the garage and a narrow pool beside it
  {tall:1.1,stand:[123,-13],wings:[{r:[117.6,128.6,-28.2,-17.2],h:8.6,f:3,roof:'flat',rim:.3,col:0x9da3a5,win:WIDE},{r:[123.2,128.6,-17.2,-13.8],h:8.4,f:3,roof:'flat',rim:.3,col:0x9da3a5,win:WIDE,doors:[garage(R,125.9,4.4,TEAK)]},{r:[117.6,123.2,-17.2,-12.6],h:5.8,f:2,roof:'flat',rail:'glass',rim:.2,col:0xc9b9a4,win:WIDE}]},
  // grey flat roofs in steps, down the slope on the corner of Berkley Road
  {stand:[17,8],wings:[{r:[11.6,22.2,5.8,10],h:3,f:1,roof:'flat',rim:.25,col:0x85898b,win:NONE,doors:[garage(L,18.6,5,COAL)],front:[[L,13.4,DARKWOOD]]}]},
  {tall:1.12,stand:[17,20],wings:[{r:[12.4,21.8,10,20],h:8.4,f:3,roof:'flat',rim:.3,col:0x777c80,win:WIDE,on:[[16.6,19.6,15,18.4,'solar']]},{r:[15.4,21.8,20,32.8],h:7.8,f:3,roof:'flat',rim:.3,col:0x777c80,win:WIDE},{r:[11.4,15.4,20,32.4],h:3,f:1,roof:'flat',rail:'glass',rim:.15,col:0xc9b9a4,win:WIDE}]},
  // two long white roofs with a lower part between them
  {stand:[39,20],wings:[{r:[26.8,37.2,8.4,27.8],h:7.6,f:2,roof:'hip',pitch:.1,over:.2,col:0xe6e8e8,win:WIDE,wins:{[L]:SMALL}},{r:[37.2,41,11.4,29],h:6.6,f:2,roof:'flat',col:PALE,win:TALL},{r:[41,51.6,10.8,29.6],h:7.6,f:2,roof:'gable',run:'o',pitch:.1,over:.2,col:0xe6e8e8,win:WIDE,wins:{[L]:SMALL},decks:[[R,41.4,51.2,3.8,1.6,'glass']]}]},
  {stand:[49,7],wings:[{r:[46.4,52,5.8,10.6],h:2.8,f:1,roof:'flat',rim:.15,col:0x9fb6b4,win:NONE,doors:[garage(L,49.2,4.6,WHITE)]}]},
  // dark tiles in a big garden
  {tall:1.15,stand:[73,18],wings:[{r:[62.6,70.4,8.8,15.6],h:9,f:3,roof:'gable',run:'d',pitch:.42,over:.4,col:0x4d4a49,win:TALL},{r:[70.4,78.6,7.8,28.4],h:9,f:3,roof:'hip',pitch:.42,over:.4,col:0x4d4a49,win:TALL,wins:{[R]:WIDE}},{r:[78.6,83,18,25.4],h:8.6,f:3,roof:'gable',run:'d',pitch:.42,over:.3,col:0x4d4a49,win:TALL}]},
  // white from the street to the back, with a pergola in the front garden
  {stand:[97,12],wings:[{r:[94.6,101.2,9.4,24],h:9.6,f:3,roof:'lean',to:['d-'],pitch:.05,over:.1,col:PALE,win:TALL,doors:[garage(L,98,4.6,WHITE)]},{r:[87,101.2,24,31.8],h:9.4,f:3,roof:'flat',rim:.3,col:PALE,win:WIDE},{r:[85.8,92,9.4,13.6],h:2.6,post:1,slats:1,col:0xa9a49a}]},
  // flat and black under solar panels
  {stand:[110,10],wings:[{r:[104,109.6,10.4,20.4],h:6.3,f:2,roof:'flat',rim:.3,col:COAL,win:WIDE,wins:{[L]:SMALL},on:[[108,109.4,11,20,'solar']]},{r:[109.6,116.2,9.4,20.4],h:6.3,f:2,roof:'flat',rim:.3,col:COAL,win:WIDE,wins:{[L]:SMALL},doors:[garage(L,113,5,COAL)],on:[[110,115.6,10.6,19.6,'solar']]}]},
  // two dark hip roofs, one behind the other
  {stand:[125,20],wings:[{r:[119,131.6,9.2,16.4],h:6.1,f:2,roof:'hip',pitch:.4,over:.4,col:SLATE,win:TALL},{r:[121.8,128,16.4,18.4],h:5.8,f:2,roof:'flat',col:COAL,win:SMALL},{r:[118.2,131.8,18.4,28.6],h:6.1,f:2,roof:'hip',pitch:.4,over:.4,col:SLATE,win:TALL,wins:{[R]:WIDE},decks:[[R,119,131,3.1,1.4,'glass']]}]},
 ],
 angled:[
  // grey and flat, turned towards The Grange Avenue
  [[15.4,-35.6],[23.6,-26.8],[{stand:[6,-4],wings:[{r:[0,12.2,-8.6,0],h:5.6,f:2,roof:'flat',rim:.3,col:0xb0b5b7,win:WIDE},{r:[12.2,17,-7,-.8],h:3.2,f:1,roof:'flat',rail:'glass',rim:.2,col:0xa3a8aa,win:WIDE}]}]],
  // the red roof on the corner across it, with a white one against it
  [[56.4,-32],[64.4,-41],[{tall:1.25,stand:[5,1],wings:[{r:[0,12,0,7.2],h:4.6,f:1,roof:'gable',run:'d',pitch:.36,over:.4,col:0xb34a2c,win:TALL,front:[[L,3,DARKWOOD]]},{r:[1,10,7.2,10.4],h:3.2,f:1,roof:'lean',to:[R],pitch:.1,col:PALE,win:SMALL}]}]]],
 lines:[
  // towards the mountain, the corner of The Grange Avenue
  [[8.4,-7.3,...slats(COAL,2)],[15.2,-7.3,...w(1.9)],foot(19,-7.3,TEAK),[20.2,-7.3,...w(1.9)],[28,-7.4,...leaf(1.7,1)],[44,-7.5,...leaf(1.7,1)],[38.6,-20,...w(1.8)],[37.3,-22.8,...slats(COAL,1.9)],[34.7,-28.2,...w(1.8)],[31.6,-34.5,...w(1.8)],[27.1,-41.7,...w(1.8)],[26.3,-43]],[[8.4,-7.3,...side],[8.4,-43]],[[8.4,-43,...side],[26.3,-43]],[[8.4,-24,...side],[27,-24,...side],[36.9,-23.6]],
  [[38.6,-44,...w(1.6)],[41.4,-39.8,...w(1.6)],[49,-24.8,...slats(COAL,1.8)],[52.2,-17.3,...leaf(1.8,1)],[56.6,-6.8,...leaf(1.8,1)],[83.6,-6.8]],[[83.6,-6.8,...side],[83.6,-44]],[[38.6,-44,...side],[83.6,-44]],
  [[89.2,-8,...leaf(1.6,1)],[108.4,-7.8,...slats(COAL,1.8)],[111.4,-7.8,...w(1.8)],[113.8,-7.6]],[[89.2,-8,...w(1.9)],[89.2,-42.4]],[[89.2,-42.4,...side],[113.4,-42.4]],[[113.8,-7.6,...side],[113.4,-42.4]],
  [[113.8,-7.6,...w(1.8)],foot(119,-7.5,TEAK,1.8),[120.2,-7.5,...w(1.8)],[123.4,-7.5,...slats(TEAK,1.8)],[128.6,-7.4,...w(1.8)],[129.4,-7.4]],[[129.4,-7.4,...side],[129.4,-36]],[[113.4,-36,...side],[129.4,-36]],
  // towards the sea
  [[6.4,9,...w(1.7)],[9.6,5.6,...w(1.8)],[11.4,5.5,...w(1.8)],[11.4,5.8]],[[6.4,9,...w(1.7)],[6.2,36]],[[22.4,5.8,...slats(COAL,1.9)],[26.4,5.6,...w(1.8)],foot(31,5.4,TEAK,1.8),[32.2,5.4,...w(1.8)],[46.4,5.4,...w(1.8)],[46.4,5.8]],[[22.9,5.8,...side],[22.9,36]],[[52,5.8,...w(1.8)],[52,5.4,...w(1.8)],[54.4,5.4]],[[54.4,5.4,...side],[54.4,35.8]],
  [[54.4,5.4,...leaf(1.8,1)],foot(68,5.5,TEAK,1.8),[69.2,5.5,...leaf(1.8,1)],[80,5.6,...slats(TEAK,1.8)],[84,5.6,...w(1.7)],[85.2,5.6]],[[85.2,5.6,...side],[85.2,35.6]],
  [[85.2,5.6,...w(1.8)],foot(91,5.6,TEAK,1.8),[92.2,5.6,...w(1.8)],[95.4,5.7,...slats(WHITE,1.8)],[100.8,5.7,...w(1.8)],[102,5.7]],[[102,5.7,...side],[102,35.6]],
  [[102,5.7,...w(1.8)],foot(106,5.8,GREY,1.8),[107.2,5.8,...w(1.8)],[110.2,5.8,...slats(COAL,1.8)],[115.8,5.8,...w(1.8)],[117.2,5.8]],[[117.2,5.8,...side],[117.2,35.4]],[[117.2,5.8,...bars(1.8,COAL)],[124,5.9,...w(1.7)],foot(127,5.9,TEAK,1.7),[128.2,5.9,...w(1.7)],[132.3,6]],[[132.3,6,...side],[132.3,35.3]]],
 beside:[[5.6,7,35,37],[22.2,23.6,35,37],[53.8,55,34.8,36.8],[84.6,85.8,34.6,36.6],[101.4,102.6,34.6,36.6],[116.6,117.8,34.4,36.4],[131.6,133,34.2,36.2],[7.6,9,-37,-35.6],[36.2,37.8,-24.6,-22.6],[26.6,27.8,-24.6,-23.4]],
 pools:[[22.8,25.6,-11.4,-9.4],[12.6,17,-28.4,-25],[92,96.4,-26.4,-19.8],[114.6,117,-15,-10],[24.8,32,31,34.2],[89,93.4,32.6,34.6],[104.4,107.6,24.8,29],[107.4,114.8,32.2,34.8],[127.4,131.4,30.4,33.2]],
 floors:[[8.4,15.2,-12,COBBLE],[15.2,42,-7.2,TAR],[58,84.2,-6.6,TAR],[84.2,88.6,-46,TAR],[88.6,108.4,-7.6,TAR],[108.4,111.4,-18,COBBLE],[111.4,123.4,-7.3,TAR],[123.4,128.6,-13.4,BRICKS],[128.6,131,-7.2,TAR],
  [9.6,15.4,5.4,TAR],[15.4,22.2,5.7,COBBLE],[22.2,26.4,30,BRICKS],[26.4,46.4,5.3,TAR],[46.4,52,5.7,COBBLE],[52,80,5.4,TAR],[80,84,16,BRICKS],[84,95.4,5.5,TAR],[95.4,100.8,9.2,COBBLE],[100.8,110.2,5.6,TAR],[110.2,115.8,9.2,COBBLE],[115.8,117.2,5.6,TAR],[117.2,124,9,COBBLE],[124,132.2,5.8,TAR]],
 yards:[[11,17.6,-30.6,-24.6,TILE],[[[37.2,-23],[34.8,-28.1],[31,-30],[31,-24.6]],COBBLE],[[[37.2,-23],[34.8,-28.1],[37,-28.2],[39.5,-23]],COBBLE],[[[52.2,-17.4],[49,-24.8],[56,-31],[62,-22]],BRICKS],[[[52.2,-17.4],[49,-24.8],[46.8,-24.8],[49.8,-17.4]],BRICKS],[90,98.4,-31.6,-17.4,TILE],[23.4,37,30.2,34.8,COBBLE],[41.4,51.4,30,33.6,BRICKS],[92.2,94.4,10,24,TILE],[103,116.4,20.8,31.6,TILE],[118.4,132,29,34.4,COBBLE],[114,123,-12.2,-8,TILE]],
 corners:[[[[44,-7.4],[38.8,-20],[37.4,-22.9]],[[46.5,-7.4],[40.8,-20.4],[39.6,-22.9]]],[[[34.8,-28.3],[31.7,-34.5],[27.2,-41.7],[26.4,-43]],[[36.9,-28.3],[33.3,-35.6],[28.8,-42.8],[28.2,-43.6]]],[[[38.6,-44],[41.3,-39.8],[48.9,-24.9]],[[36.4,-44],[39.6,-38.8],[46.6,-24.6]]],[[[52.1,-17.2],[56.5,-6.8],[58,-6.6]],[[49.9,-17],[54.8,-5.6],[55.8,-4]]],[[[6.2,36],[6.2,9],[9.6,5.4]],[[3,36],[2.4,9],[3.4,3.6]]]],
 lamps:[],lampSide:-1,cars:[[35,1],[62,1],[104,-1]],
 green:[[24,16,F=>{F.bed(17,27,-9.2,-8.2,.9,LUSH);F.bed(29,39,-10.4,-8.8,1.4,DARK)}],[70,30,F=>{F.bed(60,76,-12,-9,1.8,DARK);F.bed(72,82,-34,-28,1.8,DARK);F.bed(57,68,7,9,1.6,DARK);F.bed(56,60,15,27,1.2,LUSH)}],[100,16,F=>{F.bed(90,107.6,-10,-8.6,1.4,DARK);F.bed(98,110,-14,-13,.7,LUSH)}],[126,14,F=>F.bed(125,131.4,7,8.4,.9,LUSH)],[8,14,F=>F.bed(7.4,9.6,10,22,1,LUSH)]],
 trees:[[28.6,-14,{h:8,w:7.4}],[34,-12,{h:8.4,w:8}],[33,-19,{h:7,w:6}],[12.4,-34,{h:6.6,w:4}],[53,-34,{h:6.6,w:6}],[60,-12,{h:8.4,w:8.4}],[67,-15,{h:9,w:9}],[75.6,-12,{h:8.6,w:8.6}],[79,-22,{h:9,w:8.6}],[72,-24,{h:8,w:8}],[80,-34,{h:8,w:7}],[91.6,-5.8,{h:4.4,w:3.2}],[95.4,-5.8,{h:4.4,w:3.4}],[99.6,-5.8,{h:4.6,w:3.6}],[104,-5.8,{h:4.4,w:3.2}],[112.4,-14,{h:6,w:3}],[122,-9.8,{h:5,w:3.6}],
  [57,11,{h:7,w:6.4}],[62,26,{h:6,w:5}],[66,20,{h:5.4,w:4.4}],[78,33,{h:7,w:4.4}],[86.6,18.4,{h:6.4,w:5}],[56,20,{h:6,w:4}],[130.6,8,{h:4.4,w:2.6}]],
 palms:[[26.6,-10.4,1,6.4],[75.4,-20.6,1,7.4],[49,-38,1,6.6]]}

// ---------------------------------------------------------------- Sedgemoor Road from the public steps past Shanklin Crescent
const top={K:KT,name:'Sedgemoor Road, above the steps',from:6,length:166,zones:[[-4,9.4,-36,-4.8],[9.4,30,-39,-4.8],[30,62,-38,-4.8],[82,108,-46,-16],[101,108,-16,-5],[108,130,-43,-4.8],[130,157,-42,-4.8],[157,178,-38,-7],[2,25,5,34.6],[25.4,172,4.8,34.6]],
 kerbs:[{'-1':[[0,-3.5],[61.2,-3.5]],1:[[0,3.5],[61.2,3.5]]},{'-1':[[69,-3.6],[91.6,-3.9]],1:[[69,3.4],[91.6,3.1]]},{'-1':[[102.9,-4],[161.3,-3.4]],1:[[101.7,3],[160.7,3.5]]}],
 houses:[
  {tall:1.05,stand:[1,-14],wings:[{r:[-4,6.8,-28.6,-13],h:7,f:2,roof:'flat',rim:.25,col:PALE,win:WIDE,doors:[garage(R,2,5,WHITE)]}]},
  // white, with many small roofs, above red terraces and a green carport
  {tall:1.1,stand:[22,-21],wings:[{r:[14.4,29.4,-31,-24.4],h:6.4,f:2,roof:'hip',pitch:.3,over:.3,col:0xd9dcdc,win:TALL},{r:[16,27.4,-37.4,-31],h:6.2,f:2,roof:'flat',rim:.2,col:PALE,win:TALL},{r:[20.4,28,-24.4,-19.2],h:6.4,f:2,roof:'gable',run:'o',pitch:.3,over:.3,col:0xd9dcdc,win:TALL,wins:{[R]:WIDE}},{r:[14.4,20.4,-24.4,-21],h:3.2,f:1,roof:'flat',rail:'bars',rim:.15,col:TERRA,win:WIDE}]},
  {stand:[25,-13],wings:[{r:[21.8,28.2,-18.4,-12.4],h:2.6,post:1,col:0x5b7a63}]},
  // grey and flat in steps on the corner of Shanklin Crescent
  {tall:1.2,stand:[41,-16],wings:[{r:[35.6,43.4,-21.6,-14.4],h:8.4,f:3,roof:'flat',rim:.3,col:0x85898b,win:WIDE,doors:[garage(R,38.6,4.8,COAL)],decks:[[R,35.8,43.2,3.1,1.4,'glass'],[R,35.8,43.2,5.9,1.4,'glass']]},{r:[43.4,48.8,-21.6,-15],h:5.8,f:2,roof:'flat',rail:'glass',rim:.25,col:0x74797c,win:WIDE},{r:[35.6,47,-30.8,-21.6],h:8.4,f:3,roof:'flat',rim:.3,col:0x85898b,win:TALL,on:[[36.4,46,-29.8,-23,'solar']]}]},
  // slate hip roof above a long lawn and a pool
  {stand:[148,-26],wings:[{r:[140.4,154.6,-40.6,-25],h:5.4,f:2,roof:'hip',pitch:.36,over:.4,col:0x7f8386,win:TALL,wins:{[R]:WIDE},front:[[R,144.4,DARKWOOD]]}]},
  {stand:[143,-9],wings:[{r:[141.2,145.4,-14.6,-9],h:2.6,post:1,slats:1,col:0xb79a72}]},
  // dark, with a terrace above the street
  {tall:1.25,stand:[168,-20],wings:[{r:[161.4,174.6,-35.4,-20],h:5.8,f:2,roof:'hip',pitch:.36,over:.4,col:0x5d5c5b,win:TALL,wins:{[R]:WIDE},decks:[[R,162,174,3,1.5,'glass']]}]},
  // a brown tiled house with a pool, lower than the street
  {tall:1.25,stand:[14,16],wings:[{r:[9.6,19.6,11.4,20],h:3.7,f:1,roof:'hip',pitch:.42,over:.4,col:BROWN,win:TALL,front:[[L,14.6,DARKWOOD]]},{r:[7.4,9.6,13.4,18],h:3.4,f:1,roof:'lean',to:['d-'],pitch:.3,col:BROWN,win:SMALL},{r:[9.8,21,20,25],h:3,f:1,roof:'lean',to:['o+'],pitch:.1,over:.2,col:0x4f7c5c,win:WIDE},{r:[19.6,23.8,15.6,20],h:2.7,f:1,roof:'flat',col:ZINC,win:SMALL}]},
  {stand:[21,8],wings:[{r:[18,24.2,6.4,9.8],h:2.6,post:1,col:ZINC}]},
  // new and dark, a small top floor in the middle of a paved roof
  {tall:1.15,stand:[35,17],wings:[{r:[27.2,42.6,13,24],h:3.4,f:1,roof:'flat',rail:'glass',rim:.3,col:0xc3c1ba,win:WIDE},{y:3.4,r:[30,39.4,13.4,21.6],h:3.4,f:1,roof:'flat',rim:.3,col:COAL,win:WIDE},{r:[27,32,24,28.2],h:3.2,f:1,roof:'flat',rim:.2,col:COAL,win:WIDE},{r:[38,43,24,27.2],h:3.2,f:1,roof:'flat',rim:.2,col:COAL,win:WIDE}]},
  {stand:[42,7],wings:[{r:[39.8,44.6,6.8,11],h:2.8,f:1,roof:'flat',rim:.2,col:0xc3c1ba,win:NONE,doors:[garage(L,42.2,4.2,COAL)]}]},
  // grey metal roofs side by side
  {stand:[57,16],wings:[{r:[55.4,66.2,10.4,23],h:5.8,f:2,roof:'lean',to:['d+'],pitch:.08,over:.3,col:0x7d858b,win:TALL,wins:{[R]:WIDE},front:[[L,57.4,DARKWOOD]]},{r:[46.4,53.4,15.8,23.4],h:5.6,f:2,roof:'lean',to:[R],pitch:.08,over:.2,col:0x6d757b,win:WIDE},{r:[53.4,55.4,16,22],h:5,f:2,roof:'flat',col:0x8d9498,win:SMALL},{r:[57,66.6,23,28],h:3.2,f:1,roof:'flat',rail:'glass',rim:.2,col:0x8d9498,win:WIDE}]},
  {stand:[50,9],wings:[{r:[46.4,53.4,8.4,15.8],h:3.2,f:1,roof:'flat',rim:.25,col:0xaeb3b6,win:SMALL,doors:[garage(L,50,5,COAL)]}]},
  // brown tiles and wide white terraces
  {stand:[78,13],wings:[{r:[74.2,88.4,10.6,17.4],h:3.7,f:1,roof:'gable',run:'d',pitch:.36,over:.3,col:BROWN,win:TALL,front:[[L,79,DARKWOOD]]},{r:[69,74.2,10.6,17.4],h:3,f:1,roof:'lean',to:['d-'],pitch:.12,over:.2,col:BROWN,win:SMALL,doors:[garage(L,71.6,4.4,WHITE)]},{r:[74.2,83.4,17.4,21.4],h:3.6,f:1,roof:'flat',rim:.2,col:PALE,win:WIDE},{r:[83.4,88.4,17.4,28],h:3,f:1,roof:'flat',rail:'glass',rim:.2,col:PALE,win:WIDE}]},
  {stand:[97,13],wings:[{r:[91,103.2,12,20.4],h:5.7,f:2,roof:'hip',pitch:.42,over:.4,col:BROWN,win:TALL,wins:{[R]:WIDE},decks:[[R,91.4,103,3,1.2,'bars']]},{r:[95.8,99.4,10.2,12],h:5.5,f:2,roof:'gable',run:'o',pitch:.42,over:.3,col:BROWN,win:TALL,front:[[L,97.6,DARKWOOD]]}]},
  // a wide grey-brown hip roof with a blue garage beside it
  {tall:1.08,stand:[116,13],wings:[{r:[110.8,122.2,11.8,28.6],h:5.5,f:2,roof:'hip',pitch:.4,over:.4,col:0x746a64,win:TALL,wins:{[R]:WIDE},front:[[L,118.6,DARKWOOD]],on:[[113.4,116,17.6,22.6,'solar']]},{r:[106.2,110.8,12,16.4],h:2.8,f:1,roof:'flat',col:0x85898b,win:SMALL}]},
  {stand:[125,11],wings:[{r:[122.2,127.4,11.2,18],h:2.8,f:1,roof:'flat',rim:.15,col:0x7690a0,win:NONE,doors:[garage(L,124.8,4.4,WHITE)]}]},
  // white, with a vaulted roof on one side and a pool on the terrace
  {tall:1.12,stand:[138,15],more:(y,F)=>{F.box(134.8,28.6,y-2.8,2.9,8.8,8.4,WHITE,{kind:'shell'});basin(F,130.8,138.4,29.4,32.4,y)},wings:[{r:[131.2,139.6,15.6,23.8],h:6.6,f:2,roof:'lean',to:[R],pitch:.05,over:.2,col:PALE,win:WIDE},{r:[129.6,139.6,11.8,15.6],h:3.2,f:1,roof:'flat',rail:'glass',rim:.2,col:PALE,win:TALL,doors:[garage(L,133.4,5,WHITE)]},{r:[139.6,143,11.8,22.6],h:6.2,f:2,roof:'flat',rim:.2,col:PALE,win:SMALL,front:[[L,141.2,DARKWOOD]]},{r:[143,148.2,11.4,20.4],h:6.6,f:2,roof:'gable',run:'o',pitch:.16,over:.2,col:PALE,win:WIDE},{r:[143,147.2,20.4,33],h:3.2,f:1,roof:'flat',rim:.2,col:0x6f7476,win:WIDE}]},
  // black and flat
  {stand:[159,15],wings:[{r:[154.4,163.6,12.4,28.8],h:6.5,f:2,roof:'flat',rim:.3,col:0x35383b,wall:0x85898b,win:WIDE,front:[[L,157,TEAK]]},{r:[163.6,171,12.6,20],h:3.3,f:1,roof:'flat',rim:.25,col:0x35383b,wall:0x85898b,win:SMALL,doors:[garage(L,167.4,5,COAL)]}]},
 ],
 angled:[
  // a flat white house turned towards the sea, and its terrace
  [[91,-31],[101.4,-43.4],[{stand:[8,12],wings:[{r:[0,16,0,11],h:7.4,f:2,roof:'flat',rim:.35,col:0xd6d8d6,win:WIDE,on:[[6,12,2,7,'solar']],decks:[[R,.4,15.6,3.5,1.6,'glass']]},{r:[4,16,11,14],h:3.4,f:1,roof:'flat',rail:'glass',rim:.2,col:PALE,win:WIDE}]}]],
  // dark metal roofs at an angle, a white deck in front of them
  [[116.4,-28.4],[123,-43],[{stand:[4,14],wings:[{r:[0,15.4,1.4,12.6],h:8.6,f:3,roof:'gable',run:'d',pitch:.2,over:.3,col:0x4b5054,win:TALL}]}]],
  [[110.6,-20.4],[124,-13.8],[{stand:[8,-1],wings:[{r:[.4,18,-11.4,-3],h:8.6,f:3,roof:'gable',run:'d',pitch:.2,over:.3,col:0x4b5054,win:WIDE},{r:[.4,17,-3,0],h:3.2,f:1,roof:'flat',rail:'glass',rim:.2,col:PALE,win:WIDE}]}]]],
 lines:[
  // towards the mountain
  [[-4.4,-7.6,...slats(WHITE,1.8)],[4.6,-7.6,...w(1.8)],foot(6.6,-7.6,GREY,1.8),[7.8,-7.6,...w(1.8)],[9.4,-7.6]],[[9.4,-7.6,...side],[9.4,-38.4]],[[-4.2,-36,...side],[9.4,-36]],
  [[9.4,-7.6,...w(1.9)],foot(19,-7.6,TEAK),[20.2,-7.6,...w(1.9)],[22,-7.6,...slats(TEAK,1.9)],[28,-7.6,...w(1.9)],[30,-7.6]],[[30,-7.6,...side],[30,-38.4]],[[9.4,-38.4,...side],[30,-38.4,...side],[43.4,-38.4]],
  [[30,-7.6,...slats(GREY,1.9)],[38.6,-7.6,...w(1.8)],[46,-7.6,...bars(1.8,WHITE)],[58.2,-7.4,...bars(1.8,WHITE)],[62.4,-21.8,...bars(1.8,WHITE)],[60.6,-24,...w(1.8)],[50,-32.8,...w(1.8)],[43.4,-38.4]],
  [[82.4,-24,...w(1.7)],[90,-18.2,...w(1.7)],[99.8,-10.6,...w(1.7)],[101.6,-8.4,...w(1.7)],foot(105,-7.6,TEAK,1.7),[106.2,-7.6,...w(1.7)],[109,-7.6]],[[82.4,-24,...side],[92,-37,...side],[98,-45.4]],[[98,-45.4,...side],[109,-45.4]],[[109,-7.6,...side],[109,-45.4]],
  [[109,-7.6,...w(1.8)],[112.6,-7.6,...bars(1.8,WHITE)],[120.4,-7.6,...w(1.8)],foot(123,-7.6,GREY,1.8),[124.2,-7.6,...w(1.8)],[130,-7.6]],[[130,-7.6,...side],[138,-26,...side],[137.6,-45.4]],[[109,-45.4,...side],[137.6,-45.4]],
  [[130,-7.6,...w(1.8)],[139.4,-7.6,...slats(TEAK,1.9)],[145.6,-7.6,...w(1.8)],foot(148,-7.6,TEAK,1.8),[149.2,-7.6,...w(1.8)],[157,-7.6]],[[157,-7.6,...side],[157,-45.4]],[[137.6,-45.4,...side],[157,-45.4]],
  [[157,-7.6,...slats(COAL,1.8)],[164,-7.6,...w(1.8)],foot(168,-7.4,COAL,1.8),[169.2,-7.2,...w(1.8)],[175.8,-5.6]],[[157,-38.6,...side],[173,-38.6,...side],[180.6,-34.2]],
  // towards the sea
  [[25.6,5,...w(1.9)],foot(29,5,COAL),[30.2,5,...w(1.9)],[39.4,5,...slats(COAL,1.9)],[45,5,...w(1.8)],[45.4,5]],[[45.4,5,...side],[45.4,35.2]],
  [[45.4,5,...bars(1.8,COAL)],[53.6,5,...w(1.8)],foot(57,5,TEAK,1.8),[58.2,5,...w(1.8)],[67.6,5]],[[67.6,5,...side],[67.6,35.2]],
  [[67.6,5,...slats(WHITE,1.8)],[75.6,5,...w(1.8)],foot(80,5,TEAK,1.8),[81.2,5,...w(1.8)],[89.4,5]],[[89.4,5,...side],[89.4,35.2]],
  [[89.4,5,...w(1.7)],foot(97,4.8,TEAK,1.7),[98.2,4.8,...w(1.7)],[102,4.8,...bars(1.7,WHITE)],[105.4,4.8,...w(1.7)],[105.8,4.8]],[[105.8,4.8,...side],[105.8,35.2]],
  [[105.8,4.8,...leaf(1.7,1)],foot(118,5,TEAK,1.7),[119.2,5,...w(1.7)],[121.4,5,...slats(WHITE,1.8)],[127.6,5,...w(1.8)],[128.2,5]],[[128.2,5,...side],[128.2,35.2]],
  [[128.2,5,...w(1.8)],[129.4,5,...slats(WHITE,1.8)],[137.4,5,...w(1.8)],foot(141,5,GREY,1.8),[142.2,5,...w(1.8)],[149.6,5.1]],[[149.6,5.1,...side],[149.6,35.2]],
  [[149.6,5.1,...leaf(1.8,1)],foot(157,5.2,TEAK,1.8),[158.2,5.2,...w(1.8)],[163.4,5.4,...slats(COAL,1.8)],[170.8,6.4,...w(1.8)],[172.6,7]],[[172.6,7,...side],[172.6,30,...side],[167,35.3]]],
 beside:[[-5.2,-3.6,-8.4,-6.8],[-5,-3.4,-36.8,-35.2],[25,26.2,4,6],[44.8,46,34,36],[67,68.2,34,36],[88.8,90,34,36],[105.2,106.4,34,36],[127.6,128.8,34,36],[149,150.2,34,36],[166,168,34,36.4],[180,181.4,-35.4,-33.4],[175,176.6,-6.4,-4.8]],
 pools:[[14.6,18.6,-14.6,-10],[84.8,90.6,-28.4,-25],[110.6,113,-15.8,-12],[134,137.6,-17,-10],[12.8,17,27,32],[27.8,40.6,29,31.4],[57,62,29.8,33.2],[70.6,78.4,31,34],[98,101.4,22.6,27],[107.4,110.4,28,33.6],[165.4,168.4,28.6,33.6]],
 floors:[[-4.4,4.6,-12.8,COBBLE],[4.6,22,-7.4,TAR],[22,28,-18,COBBLE],[28,30,-7.4,TAR],[30,38.6,-13.8,COBBLE],[38.6,58,-7.4,TAR],[104,112.6,-7.4,TAR],[112.6,120.4,-12,COBBLE],[120.4,130,-7.4,TAR],[130,157,-7.4,BRICKS],[157,161.2,-19,COBBLE],
  [1.8,18,4.4,TAR],[18,24.4,6.4,COBBLE],[24.4,39.4,4.8,TAR],[39.4,45,6.7,COBBLE],[45,46,4.8,TAR],[46,53.6,8.3,COBBLE],[53.6,67.6,4.8,TAR],[67.6,75.6,10.4,COBBLE],[75.6,102,4.7,TAR],[102,105.4,11,BRICKS],[105.4,121.4,4.8,TAR],[121.4,127.6,11,BRICKS],[127.6,129.4,4.8,TAR],[129.4,137.4,11.6,TAR],[137.4,160.6,4.9,TAR]],
 yards:[[13,21.6,-20.8,-15,BRICKS],[[[161.2,-7.4],[164,-7.4],[164,-19],[161.2,-19]],COBBLE],[[[163.4,5.4],[170.8,6.4],[170.8,12.4],[163.6,12.4]],COBBLE],[9,21.4,25.2,26.8,BRICKS],[26.4,43.6,27.4,33,TILE],[56,66.4,28.2,34,TILE],[74.4,83,21.6,29,TILE],[91,104.6,21,31,BRICKS],[106.6,110.6,17,27.6,TILE],[140,145.4,-24.6,-15,TILE],[164.6,171.4,20.4,34.4,COBBLE],[132.8,139.6,-9.6,-7.8,BRICKS],[110,114,-17,-10,TILE]],
 corners:[[[[58,-7.2],[62.2,-21.6]],[[60.6,-3.8],[65.2,-22]]],[[[82.4,-23.8],[90,-18],[99.8,-10.4],[104,-7.4]],[[85,-18.4],[90.4,-14.4],[102.6,-4.4],[104,-4]]]],
 lamps:[],lampSide:-1,cars:[[60,1],[12,-1],[111,1],[145,1]],
 green:[[20,16,F=>{F.bed(10.4,18.6,-9.6,-8.4,1.3,DARK);F.bed(28.6,29.6,-30,-12,1.6,DARK)}],[52,18,F=>{F.bed(47,57,-10,-8.4,1.7,DARK);F.bed(59.6,66.6,6,8,1.5,LUSH)}],[80,14,F=>F.bed(79,87,6.4,8.4,1.2,LUSH)],[110,18,F=>{F.bed(106.8,111,6,8.6,1.5,DARK);F.bed(121,128.6,-12,-9.4,1.4,DARK)}],[148,14,F=>{F.bed(146,154,-9.6,-8.6,1,LUSH);F.bed(150.6,154.2,8,30,1.7,DARK)}]],
 trees:[[-1,-10.4,{h:5,w:4}],[12.4,-17,{h:7.4,w:6}],[13,-6,{h:4,w:3}],[27,-10,{h:6,w:4.6}],[42.6,-10.6,{h:7.6,w:7}],[49,-11,{h:7.4,w:7}],[58,-17,{h:5.6,w:4.4}],[54,-26,{h:6,w:5}],[73,-13,{h:7,w:6.4,low:.4}],[72.4,-7,{h:6.4,w:5.6,low:.4}],[81,-7.6,{h:6.6,w:5.6,low:.4}],[104,-18,{h:7.4,w:6}],[107,-32,{h:8,w:6}],[104.6,-24,{h:6.6,w:5}],[132.6,-20,{h:7,w:5.4}],[134.6,-34,{h:7,w:4.4}],[159.4,-28,{h:7,w:3.6}],[126,-10.6,{h:5,w:3.6}],
  [4.6,11,{h:6,w:4.6}],[5,20,{h:7.4,w:6}],[5,29,{h:7,w:6}],[48.6,29,{h:7,w:6}],[53,33,{h:6,w:3.6}],[70,25,{h:5.6,w:4.4}],[86,31.6,{h:6,w:5}],[92,24,{h:6,w:4}],[95,33,{h:5.6,w:3.6}],[107.6,9,{h:6,w:4.4}],[117.6,8.4,{h:6,w:4.6}],[125,24,{h:7,w:5}],[151.8,16,{h:7.6,w:4.6}],[152.4,9,{h:7,w:5.6}],[160,8.6,{h:6,w:4.6}],[157.6,32,{h:6,w:4}]],
 palms:[[31.6,-34,1,7],[82,33,1,6.4],[89,-21.4,1,6]]}

// ---------------------------------------------------------------- the last houses of Sedgemoor Road, below the open ground
const last={K:KL,name:'Sedgemoor Road, top',from:4,length:62,zones:[[-5,17,-37,-4.8],[17,47,-34,-4.8],[-6,16,5,31],[16,62,5,22]],
 kerbs:{'-1':[[0,-3.5],[58.9,-3.5]],1:[[.1,3.5],[59.2,3.5]]},
 houses:[
  // slate and white flat roofs round a court
  {stand:[32,-16],wings:[{r:[23.8,29.6,-21.4,-13],h:3.9,f:1,roof:'flat',rim:.25,col:0xc9cccb,win:WIDE,front:[[R,28,DARKWOOD]]},{r:[29.6,39.4,-21.4,-15],h:4.4,f:1,roof:'lean',to:[R],pitch:.08,over:.4,col:0x4f565c,win:WIDE},{r:[24,39.4,-30.2,-24.4],h:4,f:1,roof:'gable',run:'d',pitch:.24,over:.3,col:SLATE,win:TALL},{r:[32,37,-24.4,-21.4],h:3.2,f:1,roof:'flat',col:0x85898b,win:SMALL}]},
  {stand:[43,-13],wings:[{r:[40.6,45.8,-20.6,-11.8],h:3.6,f:1,roof:'gable',run:'o',pitch:.3,over:.3,col:SLATE,win:TALL,doors:[garage(R,43.2,3.8,COAL)]},{r:[40.6,46.4,-29.6,-21.6],h:3.8,f:1,roof:'gable',run:'d',pitch:.3,over:.3,col:SLATE,win:TALL}]},
  {stand:[21,-26],wings:[{r:[18.6,23.6,-31.6,-21.2],h:2.7,post:1,slats:1,col:0xc6c9c8}]},
  // brown tiles, a red roof over the garage
  {tall:1.2,stand:[4,14],wings:[{r:[-.6,8.6,10.8,23.4],h:5.9,f:2,roof:'gable',run:'o',pitch:.36,over:.4,col:0x8a5748,win:TALL,wins:{[R]:WIDE},front:[[L,2.2,DARKWOOD]],decks:[[R,-.2,8.4,3,1.2,'bars']]},{r:[8.6,13.2,10,16],h:3.2,f:1,roof:'lean',to:['d+'],pitch:.14,over:.2,col:0xb5523a,win:NONE,doors:[garage(L,10.9,3.8,WHITE)]}]},
  // a long black roof behind the big trees
  {tall:1.12,stand:[50,14],wings:[{r:[41.6,55,11.6,20.4],h:6.8,f:2,roof:'gable',run:'d',pitch:.2,over:.3,col:0x3c3f41,win:WIDE,wins:{[L]:SMALL}},{r:[55,60,13.4,20],h:6.4,f:2,roof:'lean',to:['d+'],pitch:.12,over:.3,col:0x3c3f41,win:TALL}]},
 ],
 angled:[
  // grey and white, turned from the street, with a white wing as sharp as a sail
  [[.8,-27],[13.8,-17],[{tall:1.25,stand:[8,8],wings:[{r:[0,15,0,7.4],h:8.2,f:3,roof:'lean',to:[R],pitch:.08,over:.3,col:0x8d9294,win:WIDE,decks:[[R,.4,14.6,5.6,1.4,'glass']]},{r:[8,15,-7,0],h:7,f:2,roof:'flat',rim:.3,col:PALE,win:TALL}]}]],
  [[17.6,12],[24.6,10.4],[{tall:1.12,stand:[3.4,3],wings:[{r:[0,7,0,7.6],h:6.4,f:2,roof:'gable',run:'o',pitch:.3,over:.3,col:0x5d5c5b,win:TALL,front:[[L,3.4,DARKWOOD]]}]}]]],
 lines:[
  [[-5,-7,...w(1.7)],[-3.4,-7.2,...slats(GREY,1.7)],[7.4,-7.2,...leaf(1.7,1)],[17,-7.2]],[[-5,-7,...side],[-6.2,-36.6]],[[-6.2,-36.6,...side],[17,-36.6]],[[17,-7.2,...side],[17,-36.6]],
  [[17,-7.2,...w(1.7)],[22,-7.2,...bars(1.7,WHITE)],[31,-7.2,...w(1.7)],foot(35,-7.2,TEAK,1.7),[36.2,-7.2,...w(1.7)],[40.8,-7.2,...slats(WHITE,1.7)],[45.6,-7.2,...w(1.7)],[47.4,-7.2]],[[47.4,-7.2,...side],[47.4,-33.6]],[[17,-33.6,...side],[47.4,-33.6]],
  [[-6.4,5.8,...w(1.7)],foot(1.4,5.6,TEAK,1.7),[2.6,5.6,...w(1.7)],[5.6,5.6,...slats(WHITE,1.7)],[13.4,5.6,...w(1.7)],[15.6,5.6]],[[15.6,5.6,...side],[15.6,30.8]],
  [[15.6,5.6,...slats(TEAK,1.7)],[22,5.6,...leaf(1.9,1)],foot(46,5.6,TEAK,1.9),[47.2,5.6,...leaf(1.9,1)],[61.6,5.8]],[[61.6,5.8,...side],[59.8,22]]],
 beside:[[-7.2,-5.6,5,6.6],[15,16.4,30,32],[59,60.6,21,23]],
 pools:[[3,8.6,-34.4,-31.6],[1,9,25,29.4]],
 floors:[[0,7.4,-12,TAR],[7.4,22,-7,TAR],[22,31,-12.8,BRICKS],[31,40.8,-7,TAR],[40.8,45.6,-11.6,COBBLE],[45.6,48.4,-7,TAR],[.4,5.6,5.4,TAR],[5.6,13.4,9.8,TAR],[13.4,15.6,5.4,TAR],[15.6,22,10,BRICKS],[22,62,5.4,TAR]],
 yards:[[-.6,10,23.6,30,TILE],[31,40,-14.8,-10,BRICKS]],
 corners:[[[[-14.6,-6],[-5,-6.8],[.2,-7]],[[-14.8,-4.2],[-5,-3.6],[.2,-3.5]]],[[[-7.6,5.6],[-3,5.5],[.6,5.4]],[[-7.8,4],[-3,3.6],[.6,3.5]]]],
 lamps:[],lampSide:-1,cars:[[10,-1],[52,-1]],
 green:[[8,14,F=>F.bed(8,16,-10.4,-8.4,1.4,DARK)],[40,24,F=>{F.bed(23,60,6.4,9,2,DARK);F.bed(26,40,9.4,16,1.6,DARK)}]],
 trees:[[17.8,-16,{h:7,w:5}],[36,-10,{h:4.6,w:3.6}],[-2.6,-17,{h:4,w:3}],[27,9,{h:7.4,w:7}],[34,9,{h:8,w:8}],[41,8.4,{h:7,w:6}],[48,8.6,{h:7.4,w:7}],[55,8.6,{h:7.6,w:7.6}],[13,21,{h:6,w:4.4}],[37,17.6,{h:8,w:8}],[58.4,24.6,{h:6,w:5}],[19,22.6,{h:7,w:6}]],
 palms:[[28.6,16.4,1,7.4],[11.6,24,1,7]]}

CITY.sideStreets('berkleySedgemoor',[berkley,west,middle,upper,top,last])
}
