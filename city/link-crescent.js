'use strict' // keeps the names of the functions below out of the game's own
// The lower half of Link Street, behind the police station, and 1st Crescent on the slope above it in Camps Bay. The plots, roofs,
// pools and yards are laid out by eye from aerial pictures of September 2026, which were looked at only. Many of these houses are
// missing on the map. Where the City's laser survey (city/heights.js) knows a house, its height is from there, elsewhere it is an
// estimate. The fronts, walls and gates are drawn after pictures taken in the street in September 2026, looked at only and never
// used; what trees and high walls hide there is guessed. city/lincoln-park.js has the notation of these tables and puts them into
// the squares.
//
// A and B are Link Street, south from the theatre and round the bend to the police station, with the slope on the side below zero.
// P, Q, R and S are 1st Crescent from Camps Bay Drive to its end by the stream: P up to the first bend, Q and R down along the slope
// with the mountain on the right, S after the bend at the lower end. The path with steps from there to Victoria Road stays open.
{
const kit=(O,U)=>{let l=Math.hypot(...U);return CITY.kit(O,U.map(v=>v/l),{sparse:1})}
const KA=kit([-739.4,4356.5],[7.2,42.6]),KB=kit([-734.3,4405.1],[-39.3,62.6]),KP=kit([-580.5,4682.6],[39.6,-47]),KQ=kit([-540.9,4635.6],[-40.2,-97.1]),KR=kit([-581.1,4538.5],[-44.5,-75.5]),KS=kit([-604.4,4441.8],[74.9,14.8])
const {garage,w,side,leaf,bars,slats,timber}=CITY.sideStreets.words
const WHITE=0xf1efe9,CREAM=0xe6d9bd,GREY=0xa9abaa,COAL=0x43474a,TEAK=0x7a5234,DARKWOOD=0x4c3a2c,SLATE=0x5b6068,ZINC=0x9ba2a5,WATER=0x4fa9b4,PALE=0xdedfdc,TERRA=0xa3573f,BROWN=0x7d5a4c,RED=0x9a4038,GREEN=0x4f6355,BEIGE=0xcfc2ae,BLACK=0x24282a,DUSK=0x44484d,GOLD=0xb39a74
const TAUPE={col:0xb3a797,cap:0xb3a797},HAZE={col:0xcfcac2,cap:0xcfcac2},NIGHT={col:0x2c2f31,cap:0x2c2f31},SMOKE={col:0x474c52,cap:0x474c52},REDBRICK={col:0x8e4a37,cap:0x8e4a37},RUBBLE={stone:1,col:GOLD,cap:GOLD} // walls as they are on the street itself
const BRICKS=2,TILE=3,TAR=4,COBBLE=5
const LUSH=[0xd4ea86,0xb8d674,0xe4f0a0,0xa6c668],DARK=[0x9cc070,0x88ac60,0x7fa05c]
const NONE=0,WIDE=[4.2,.82,.12,2.6],TALL=[2.6,.55,.3,2.5],SMALL=[3.4,.34,.95,2.2]
const R='o+',L='o-'
const basin=(F,d0,d1,o0,o1,y)=>F.box((d0+d1)/2,(o0+o1)/2,y,.16,d1-d0,o1-o0,WATER,{type:13}) // a pool on a terrace
const foot=(d,o,col=DARKWOOD,h=1.9)=>[d,o,'gate',{h,col,type:7,pier:WHITE}] // a narrow gate for people

// ---------------------------------------------------------------- Link Street
const link={K:KA,name:'Link Street',from:1,length:42,row:()=>-1,zones:[[-6.2,49,-33,-5]],
 kerbs:{'-1':[[-.2,-3.5],[21.1,-4.7],[36.2,-4.6],[43.8,-3.5]],1:[[0,3.8],[21.2,2.4],[35.9,2.4],[43.6,4]]},
 houses:[
  // white flats like a grid of balconies, a pergola on the roof, on a base of grey stone with the garage in it
  {stand:[5,-6],wings:[{r:[-6,15.4,-12,-7.2],h:3,f:1,roof:'flat',rail:'glass',rim:.3,col:PALE,win:NONE,doors:[garage(R,4.2,3.8,WHITE)],front:[[R,7.3,COAL]],skins:[[R,-5.6,2,0,2.3,0x737b79,8],[R,8.2,15.2,0,2.3,0x737b79,8]]},{r:[-4.4,14.6,-20,-12],h:9.4,f:3,roof:'flat',rail:'glass',rim:.3,col:PALE,win:WIDE,dark:1,decks:[[R,-4.4,14.6,3.1,1.7,'glass'],[R,-4.4,14.6,6.2,1.7,'glass']],skins:[[R,-4.4,-4,3,9.4,PALE,8],[R,4.9,5.3,3,9.4,PALE,8],[R,14.2,14.6,3,9.4,PALE,8]]},{r:[-3.6,13.8,-18.6,-12.8],h:11.8,post:1,slats:1,col:DARKWOOD},{r:[-4.6,15,-24,-20],h:6.4,f:2,roof:'flat',rail:'glass',rim:.2,col:0x9b7f6a,win:TALL},{r:[-4.6,13.8,-30.6,-24],h:9.6,f:3,roof:'gable',run:'d',pitch:.12,over:.3,col:PALE,win:TALL}]},
  // an old low house with a curved white gable at either end and a grey metal roof between them
  {stand:[27,-12],more:(y,F)=>{for(let d of [20.6,34.2])for(let [wide,a,b] of [[5.8,0,3.4],[5,3.4,3.6],[4.4,3.6,3.8],[4,3.8,4],[3.7,4,4.3],[3.4,4.3,4.6],[2.8,4.6,4.8],[2.2,4.8,5],[1.9,5,5.3],[1.6,5.3,5.45],[1,5.45,5.6]])F.box(d,-12.9,y+a,b-a,wide,.26,WHITE,{kind:'shell'})},wings:[{r:[17.9,23.3,-22,-13],h:3.3,f:1,roof:'gable',run:'o',pitch:.5,over:.05,col:ZINC,win:TALL},{r:[23.3,31.5,-21,-14.4],h:3,f:1,roof:'gable',run:'d',pitch:.42,over:.6,col:ZINC,win:TALL,front:[[R,27.8,DARKWOOD]]},{r:[31.5,36.9,-22,-13],h:3.3,f:1,roof:'gable',run:'o',pitch:.5,over:.05,col:ZINC,win:TALL}]},
  // white flats round the bend, their long balconies one above the other
  {stand:[42,-7],wings:[{r:[38.6,48.9,-24,-10.4],h:9,f:3,roof:'flat',rail:'bars',rim:.3,col:PALE,win:WIDE,dark:1,decks:[[R,38.6,48.6,3,1.4,'solid'],[R,38.6,48.6,6,1.4,'bars'],[R,38.6,48.6,8.9,1.4,0]]}]},
  {stand:[28,-28],wings:[{r:[23,33,-31.4,-27],h:3,f:1,roof:'flat',col:PALE,win:SMALL}]},
 ],
 lines:[[[-6.2,-7.3,...side],[-6.2,-32.8]],[[17.4,-6.8,...side],[17.4,-32.8]],
  [[15.3,-7.4,...w(2.3)],foot(16,-7.2,GREY,2),[17.2,-6.9,...w(2.3)],foot(35.6,-6.8,GREY,2),[36.8,-6.8,...w(2.2)],[41.4,-6.2,...w(2.2)],[44.4,-5.6]],[[37.4,-6.8,...side],[37.4,-32.8]],[[-6.2,-32.8,...side],[17.4,-32.8,...side],[37.4,-32.8]]],
 beside:[[43.8,45,-6.4,-4.8]],pools:[],
 floors:[[-6,15.4,-7.4,COBBLE],[15.4,43.4,-6,TAR]],
 yards:[],corners:[],lamps:[],lampSide:1,cars:[[4,1],[11,1],[18,1],[25,1],[32,1]],
 green:[[27,12,F=>{F.bed(23.6,34.6,-10.2,-8.9,2.8,DARK)}]],
 trees:[[17.4,-28,{h:7,w:6}],[36,-29,{h:7,w:5}],[2,10,{h:9,w:9,low:.36}],[14,9,{h:6,w:5}],[24,9.6,{h:6,w:5}]],palms:[]}

const pools={K:KB,name:'Link Street, lower end',from:4,length:62,row:()=>-1.3,zones:[[-13,44,-30.4,-5],[8,31,4.6,24],[-3,12,8,24]],
 kerbs:{'-1':[[-.3,-3.5],[16.4,-4.7],[52.1,-5.1],[62,-4.4]],1:[[.5,3.5],[16.7,2.3],[52,2]]},
 houses:[
  // the other half of the flats round the bend, over their garage
  {stand:[-1.6,-7],wings:[{r:[-8.6,6.2,-20.6,-10.6],h:9,f:3,roof:'flat',rail:'bars',rim:.3,col:PALE,win:WIDE,dark:1,doors:[garage(R,-1.8,5,WHITE)],decks:[[R,-8.4,6.2,3,1.4,'solid'],[R,-8.4,6.2,6,1.4,'bars'],[R,-8.4,6.2,8.9,1.4,0]]}]},
  {stand:[2,-19],wings:[{r:[0,6.2,-25,-20.8],h:6.2,f:2,roof:'flat',rim:.3,col:COAL,win:WIDE}]},
  // a small hotel: brown stone and white along the street, the pool on top, white floors with balconies behind it
  {stand:[18,-7],more:(y,F)=>basin(F,11,24,-10.4,-7.8,y+4),wings:[{r:[8.4,30.8,-14,-7.2],h:4,f:1,roof:'flat',rail:'glass',rim:.2,col:PALE,win:NONE,doors:[garage(R,16.4,3.6,GREY)],skins:[[R,8.4,25.8,2.8,4,GOLD,25],[R,10.6,12.6,0,2.8,GOLD,25],[R,18.4,20.4,0,2.8,GOLD,25],[R,12.8,14.2,.7,2.4,0x9fb6b4,19],[R,20.6,25.6,.7,2.4,0x9fb6b4,19],[R,26,28.4,0,2.6,0x9fb6b4,19]],decks:[[R,25.8,28.8,2.9,1.2,0]]},{r:[9.6,22,-27,-18],h:9.8,f:3,roof:'lean',to:[R],pitch:.05,over:.3,col:0x8d999d,win:WIDE},{r:[22,28.6,-28.6,-14],h:9.8,f:3,roof:'flat',rim:.3,col:0x8d999d,win:WIDE},{r:[9.6,22,-18,-14],h:6.4,f:2,roof:'flat',rail:'glass',rim:.2,col:PALE,win:WIDE}]},
  // a yellow garage in the bank
  {stand:[41.4,-7],wings:[{r:[40,42.8,-12.6,-7.2],h:3,f:1,roof:'flat',rim:.3,wall:0xd6a53c,cap:0xd6a53c,col:0xc79a3c,win:NONE,doors:[garage(R,41.4,2.1,COAL)]}]},
  {stand:[22,9],wings:[{r:[18.4,26.6,5.8,13.2],h:2.9,f:1,roof:'lean',to:['o+'],pitch:.06,over:.2,col:BEIGE,wall:CREAM,win:SMALL}]},
 ],
 angled:[[[4,10.4],[10.4,17],[{stand:[4,4],wings:[{r:[0,9.2,0,7.6],h:3.4,f:1,roof:'flat',rim:.25,col:0x85898b,win:SMALL,doors:[['d-',3.8,4,2.4,COAL,6]]}]}]],[[13,8],[17.4,14],[{stand:[3,2],wings:[{r:[0,7.2,0,4.6],h:2.8,f:1,roof:'lean',to:['o+'],pitch:.06,over:.2,col:BEIGE,wall:CREAM,win:SMALL}]}]]],
 lines:[[[-14,-6.2,...w(2.2)],[-10.6,-6.6,...w(2.2)],[-4.8,-6.2,...side],[-4.8,-10.7]],[[1,-10.7,...side],[1,-6.4,...w(2)],[4.6,-6.5,...leaf(2,1)],[7.4,-6.7]],[[7.4,-6.7,...side],[7.4,-30]],[[30.8,-7.4,...leaf(2.4,1)],[36.8,-7.3,...w(1.7,RUBBLE)],[40.1,-7.3]],[[33.2,-7.4,...side],[33.2,-30]],[[7.4,-30,...side],[33.2,-30]],
  // the green palisade along the yard of the police station, from the low fence round the lawn to the station's own
  [[6.3,4.9,...bars(2,GREEN)],foot(12.4,4.3,GREEN,2),[13.6,4.3,...bars(2,GREEN)],[30,4.2,...bars(2,GREEN)],[34.4,5.4]]],
 beside:[[-15,-13,-7,-5.4],[6.6,8.2,-7.4,-6]],pools:[],
 floors:[[-1,.8,-10.4,TAR],[.8,52,-6.4,TAR]],
 yards:[[[[-4.8,-10.4],[-1,-10.4],[-1,-3.5],[-4.8,-2.8]],TAR],[8.4,30.8,-7.4,-6.4,TAR],[[[-13.6,-6],[-4.8,-6.5],[-4.8,-2.8],[-9,-1.2]],TAR]],
 corners:[],lamps:[],lampSide:1,cars:[[7,1],[14,1],[24,1],[38,1],[45,1]],
 green:[[20,16,F=>{F.bed(20.6,25.4,-7.1,-6.2,1.2,LUSH);F.bed(34,39.6,-9.4,-8,2.2,DARK);F.bed(3,11.4,5.6,6.8,2,DARK);F.bed(27,33,5,6,2,DARK)}],[46,20,F=>{F.bed(43.2,58,-9,-7,1.5,DARK)}]],
 trees:[[36.4,-12.6,{h:7,w:6.6}],[46,-12,{h:7.6,w:7.6}],[50,-10.6,{h:7,w:7}],[40,-18,{h:7,w:7}],[-8,9.6,{h:6.6,w:6}],[1.4,7.4,{h:4,w:3.6}],[13.6,20,{h:7,w:6}]],palms:[[19,24.6,1,8],[14.6,28,1,8.6]]}

// ---------------------------------------------------------------- 1st Crescent from Camps Bay Drive to the first bend
const first={K:KP,name:'1st Crescent, upper end',from:4,length:56,row:d=>d<20?.1:d<45?.1+.075*(d-20):1.9-.16*(d-45),zones:[[-36,12,-34,-3],[12,20,-28,-4.6],[-24,2,14,46],[-2,29,8,43],[-37,-24,29,47]],
 kerbs:{'-1':[[-4.1,-3.3],[12.2,-3.9],[22.6,-3],[31.9,-1.5],[45,-1.5],[54.2,-3.5]],1:[[2.3,3.4],[11.8,3.1],[21.9,4.1],[31,5.4],[38.4,6.1],[46.2,5.4],[55.3,3.4]]},
 houses:[
  // a black box with glass round its roof, on the corner of the dead end
  {stand:[11,11],wings:[{r:[8,15.4,9.6,14],h:3.4,f:1,roof:'flat',rail:'glass',rim:.2,wall:0x2c2f31,cap:0x2c2f31,col:0x55585a,win:NONE,skins:[['d-',10,14,.1,3.3,WHITE,8]]}]},
 ],
 angled:[
  // slate hip roofs on the long corner plot with a car park at its tip
  [[16,-18.4],[-9,-12],[{stand:[12,1],wings:[{r:[0,12,0,12],h:4,f:1,roof:'hip',pitch:.42,over:.4,wall:0xb3a797,col:SLATE,win:TALL},{r:[12,25.4,-.4,7.6],h:3.8,f:1,roof:'hip',pitch:.42,over:.4,wall:0xb3a797,col:SLATE,win:TALL,front:[['o-',15,DARKWOOD]]}]}]],
  // white roofs one behind the other, a pool in the garden
  [[8.6,14.8],[16.6,35.8],[{stand:[11,5],wings:[{r:[0,9,1,8.6],h:5.8,f:2,roof:'hip',pitch:.3,over:.4,col:0xc9cdce,win:TALL,front:[['d-',5,DARKWOOD]]},{r:[9,22.4,-.4,9.6],h:5.8,f:2,roof:'hip',pitch:.3,over:.4,col:0xc9cdce,win:WIDE},{r:[3,8,-3.6,1],h:3.2,f:1,roof:'flat',rim:.2,col:ZINC,win:WIDE}]}]],
  // a big dark hip roof beside the car park of the dead end
  [[-19.8,28.2],[-7.4,21.4],[{tall:1.25,stand:[7,1],wings:[{r:[0,14.2,0,16],h:6.6,f:2,roof:'hip',pitch:.42,over:.4,col:0x50565c,win:TALL,front:[[L,9,DARKWOOD]]}]}]],
  [[-36,37.4],[-24.4,31.2],[{stand:[7,1],wings:[{r:[0,13,0,11],h:5.8,f:2,roof:'flat',rim:.3,col:0x7f909a,win:TALL,front:[[L,9,DARKWOOD]]}]}]]],
 lines:[
  [[-34.2,-3.4,...w(1.4,TAUPE)],[-33,-1.6,...w(1.4,TAUPE)],[-16,-5.6,...w(1.4,TAUPE)],[-14.4,-5.7,...slats(BLACK,1.8)],[-8.6,-6,...w(1.6,TAUPE)],foot(-6,-6.1,BLACK,1.6),[-4.8,-6.1,...w(1.6,TAUPE)],[14,-6.8,...w(1.6,TAUPE)],[19.4,-15.6,...side],[24.9,-23.4]],[[-34.2,-3.4,...w(1.5,TAUPE)],[-12,-25.8,...w(1.5,TAUPE)],[.4,-38.2,...w(1.5,TAUPE)],[10.9,-35.4]],
  [[-3.6,14.8,...w(2,NIGHT)],[-1,12.4,...bars(1.9,BLACK)],[2,8.9,'gate',{h:1.9,col:BLACK,type:7,pier:WHITE}],[2.9,8.1,...slats(BLACK,2.2)],[8.1,9.6]],[[15.3,10.4,...w(3,NIGHT)],[26.4,16.6,...w(3,NIGHT)],[28,27,...side],[20,42]],[[-3.6,14.8,...side],[6,42,...side],[20,42]],[[6,42,...side],[-12.6,47,...side],[-29,47.8,...side],[-37,34,...w(1.6)],foot(-34,32,TEAK,1.6),[-32.9,31.3,...w(1.6)],[-22.6,25]],
  [[-3.6,14.8,...leaf(1.6,1)],[-7.4,16.8,...w(1.6)],foot(-14,20.4,TEAK,1.6),[-15,20.9,...w(1.6)],[-22.6,25,...side],[-20.6,29.6,...side],[-12.6,47]]],
 beside:[[23.8,26,-24.4,-22.4],[9.8,12,-36.4,-34.4]],
 pools:[[-5.6,.6,-28.8,-25],[17.6,23,16,20.4],[-19.4,-15.4,24.4,26.6]],
 floors:[[-4,14,-6.2,TAR]],
 yards:[[[[-30,-3.4],[-16,-6.4],[-13,-12],[-13.6,-17],[-17,-17]],BRICKS],[[[-14.4,-5.4],[-8.6,-5.8],[-8.6,-2.6],[-14.4,-1.6]],BRICKS],[[[-8.6,-5.8],[-4,-6],[-4,-3.4],[-8.6,-2.6]],TAR],[[[-.8,12.8],[2.6,8.8],[7.8,8],[7.8,14.4],[1.6,16.6]],BRICKS],[[[15.6,9],[25.6,16.8],[24.6,22.6],[16.4,22.6]],BRICKS]],
 corners:[],lamps:[],lampSide:1,cars:[[29,-1]],
 green:[[4,18,F=>{F.bed(-3,13,-6,-4.8,1.1,LUSH);F.bed(8.6,15,7.8,9.3,1,LUSH);F.bed(4,7.4,6.2,7.4,.7,LUSH)}],[24,20,F=>F.bed(20,26.6,24,36,1.7,DARK)],[44,16,F=>{F.bed(36,46,8.4,11,.9,DARK);F.bed(48,54,6.6,9,.8,LUSH)}]],
 trees:[[17.6,-10,{h:6,w:4.6}],[24,34,{h:7,w:6}],[34,20,{h:6,w:5}],[38,23,{h:6.4,w:6}],[41,28,{h:6,w:5}],[40,9.6,{h:5,w:4.6}]],
 palms:[[-10.6,-24,1,7]]}

// ---------------------------------------------------------------- 1st Crescent along the slope
const slope={K:KQ,name:'1st Crescent',from:6,length:104,row:()=>1.7,zones:[[1,19,-46,-4],[-9,1,-46,-16],[-12,-9,-46,-26],[-14.6,-12,-46,-31],[18.6,95,-35.8,-4],[4,39.6,7,45],[39.6,64,7,35.8],[64,94,7,35.8],[94,108,7,35.8]],
 kerbs:{'-1':[[2.4,-3.4],[17.6,-2.1],[27.3,-1.8],[81.6,-1.8],[104.7,-3.4]],1:[[3.7,3.8],[17.2,4.9],[27.1,5.2],[81.7,5.2],[105.4,3.5]]},
 houses:[
  // white under terracotta tiles round the bend, two floors with an arched balcony over the door, open brick forecourts on both streets
  {tall:1.05,stand:[14,-13],wings:[{r:[4.6,11,-22,-13.8],h:6.2,f:2,roof:'hip',pitch:.32,over:.5,col:0xb4694c,win:TALL},{r:[4,6.6,-13.8,-12.2],h:6.2,f:2,roof:'gable',run:'o',pitch:.4,over:.2,col:0xb4694c,win:TALL,front:[[R,5.3,DARKWOOD]]},{r:[11,18.2,-22,-13.4],h:3.3,f:1,roof:'hip',pitch:.32,over:.5,col:0xb4694c,win:NONE,doors:[garage(R,13,2.8,COAL),garage(R,16.3,2.8,WHITE)]}]},
  // white under dark metal roofs that slope in all directions, a long pool beside them
  {stand:[31,-13],wings:[{r:[22,31.4,-33.6,-24],h:5.8,f:2,roof:'hip',pitch:.2,over:.3,col:0x4a4644,win:TALL},{r:[25,34.6,-24,-12],h:5.8,f:2,roof:'lean',to:['o-'],pitch:.08,over:.3,col:0x4a4644,win:WIDE},{r:[34.6,41,-21,-12.4],h:6.2,f:2,roof:'flat',rim:.3,col:PALE,win:WIDE},{r:[18.8,25,-21,-12.2],h:3.2,f:1,roof:'flat',rim:.2,col:0x6a6460,win:NONE,doors:[garage(R,22,4.8,COAL)]}]},
  // flat and white, a pool on the roof terrace
  {stand:[56,-13],more:(y,F)=>basin(F,58,64.8,-30,-27.6,y+3.4),wings:[{r:[50.6,63.4,-25.6,-13.6],h:6.8,f:2,roof:'flat',rim:.3,col:0x8f9699,win:WIDE,on:[[51.4,62,-20,-15,'solar']]},{r:[47.4,67.6,-31,-25.6],h:3.4,f:1,roof:'flat',rail:'glass',rim:.25,col:PALE,win:WIDE},{r:[44.4,50.6,-20,-13.6],h:3.2,f:1,roof:'flat',rim:.2,col:ZINC,win:NONE,doors:[garage(R,47.6,4.8,WHITE)]},{r:[63.4,67.6,-21.4,-17],h:3.2,f:1,roof:'flat',rim:.2,col:ZINC,win:WIDE}]},
  // two narrow grey roofs, each on its own long plot
  {stand:[74,-14],wings:[{r:[70.8,77.6,-20.4,-14.4],h:6,f:2,roof:'flat',rim:.25,wall:0xcfcac2,col:0xb6bbbe,win:WIDE,doors:[garage(R,74,5,COAL)]},{r:[74.4,78,-32.4,-20.4],h:6,f:2,roof:'flat',rim:.2,col:0xb6bbbe,win:TALL}]},
  {stand:[83,-13],wings:[{r:[79.8,85.4,-31.4,-12.4],h:6.2,f:2,roof:'flat',rim:.25,col:0xaab0b4,win:TALL,wins:{[R]:WIDE},front:[[R,82.4,DARKWOOD]]},{r:[91.4,94.4,-19.4,-13.6],h:3,f:1,roof:'flat',rim:.2,col:0x6f7f88,win:NONE}]},
  // grey slate behind a pergola, with a green roof on the garage
  {tall:1.1,stand:[26,21],wings:[{r:[16.8,34.6,21,32.8],h:5.8,f:2,roof:'hip',pitch:.4,over:.4,col:0x7b838a,win:TALL,wins:{[L]:WIDE}},{r:[18,31,17.4,20.8],h:2.7,post:1,slats:1,col:WHITE},{r:[33.2,39.4,13.6,21],h:3.2,f:1,roof:'flat',rim:.3,col:GREEN,win:NONE,doors:[garage(L,36.3,4.8,WHITE)]}]},
  // a white box over a white garage
  {stand:[43,14],wings:[{r:[40.4,46.4,13.4,19.4],h:3.5,f:1,roof:'flat',rim:.3,col:PALE,win:NONE,doors:[garage(L,43.8,4.6,WHITE)]},{r:[41,46.2,17,24],h:6.4,f:2,roof:'flat',rim:.25,col:PALE,win:NONE,wins:{[L]:WIDE}}]},
  {tall:1.3,stand:[75,17],wings:[{r:[68,76.4,15.6,31],h:4.6,f:1,roof:'gable',run:'o',pitch:.34,over:.4,wall:0xdfe0cd,col:0x9aa0a3,win:TALL,wins:{[L]:NONE},doors:[garage(L,73,4.4,0x4a413b)]},{r:[76.4,89.8,21.2,32.6],h:4.6,f:1,roof:'gable',run:'d',pitch:.3,over:.4,wall:0xdfe0cd,col:0x9aa0a3,win:WIDE,front:[[L,79,DARKWOOD]]}]},
 ],
 angled:[
  [[2.6,-16.6],[-6.3,-43],[{tall:1.05,stand:[21,-1],wings:[{r:[0,27.6,0,7.4],h:4,f:1,roof:'hip',pitch:.36,over:.5,col:0xb4694c,win:TALL,wins:{[L]:SMALL},doors:[garage(L,22.4,4.8,WHITE)]}]}]],
  [[27.4,33.8],[34.4,39],[{stand:[2,1],wings:[{r:[0,8.4,0,6.4],h:4.6,f:1,roof:'flat',rim:.3,col:GREEN,win:TALL}]}]],
  [[45.6,10.6],[61.4,24.4],[{stand:[8,1],wings:[{r:[0,20.6,.4,11],h:4.8,f:1,roof:'hip',pitch:.34,over:.4,col:0x8d9498,win:WIDE,front:[[L,4,DARKWOOD]]}]}]]],
 lines:[
  // towards the sea
  [[-2,-32,...leaf(1.2,1)],[-7.8,-29.6,...leaf(1.2,1)],[-3.6,-15.6,...leaf(1.2,1)],[1.4,-9.8,...leaf(1.2,1)],[4.8,-7.8,...leaf(1.2,1)],[9,-7.2,...leaf(1.2,1)],[9.4,-13.8]],[[18.4,-4.8,...w(2.2)],[20.2,-6.4,...slats(DUSK,1.9)],[24.8,-6.4,...w(2.2)],[25.6,-4.8,'gate',{h:2.1,col:BLACK,type:7,pier:WHITE}],[27,-4.8,...w(2.3,{piers:4})],[41,-4.6,...bars(1.9,BLACK)],[44,-4.6]],[[18.4,-4.8,...side],[18.4,-35.6]],
  [[-5.4,-42.6,...side],[-13.1,-45.1]],[[44,-4.6,...w(1.5,SMOKE)],[44,-13.7,...side],[44,-35.6]],[[50.6,-13.4,...w(2,SMOKE)],[50.6,-6,...slats(0xb9c4c4,2)],[53,-5.6,...w(2,SMOKE)],[60,-4.8,...w(1.7,SMOKE)],[68.6,-4.6]],[[68.6,-4.4,...side],[68.6,-35.6]],
  [[68.6,-4.6,...w(2.1,HAZE)],[74,-5,...timber(TEAK,2)],[77.8,-5,...w(2.2,{stone:1,col:0xcfc8bc,cap:0xcfc8bc})],[78.8,-4.8]],[[78.8,-4.8,...side],[78.8,-35.6]],[[78.8,-4.8,...w(2,RUBBLE)],foot(80,-4.8,TEAK,2),[81.2,-4.8,...w(2,RUBBLE)],[82.4,-4.8,...w(1.9)],[95.4,-5.2]],[[95.4,-5.2,...side],[95.4,-35.6]],[[18.4,-35.6,...side],[95.4,-35.6]],
  // towards the mountain
  [[4.8,12.6,...w(2.2,{piers:5})],[8,8,...w(2.2,{piers:5})],[20.6,8.2,...w(2.2,{piers:5})],[31,8.2,...w(2.2)],[31,13.8,...w(2.2)],foot(31.6,13.8,WHITE,2),[32.8,13.8,...w(2.2)],[33.3,13.8]],[[39.3,13.8,...w(2)],[40,13.8]],[[4.8,12.6,...w(1.5)],[.6,23.6,...w(1.5)],[4,28,...w(1.5)],[24,43.6]],[[24,43.6,...side],[34,44.6,...side],[40,35.6]],[[40,13.8,...side],[40,35.6]],
  [[46.3,13.6,...w(2,SMOKE)],[48.6,8.6,...w(2,SMOKE)],foot(49,8.2,0x5a3c30,2),[50.2,8.1,...w(1.9,SMOKE)],[64.6,7.6]],[[64.6,7.6,...side],[64.6,35.6]],[[64.6,7.6,...leaf(2.3,1)],[70.2,7.6,...bars(1.8,0x5c5a56)],[75.2,7.6,...w(1.9,REDBRICK)],foot(76.2,7.6,0x5c5a56,1.9),[77.4,7.6,...w(1.8,REDBRICK)],[83.6,7.6,...leaf(2.2,1)],[94.4,7.2]],[[94.4,7.2,...side],[94.8,35.6]],[[40,35.6,...side],[64.6,35.6,...side],[94.8,35.6]]],
 beside:[[-14.4,-11.8,-46.4,-43.8],[94.8,96,-6,-4.6],[94.8,96,-36.4,-35],[93.8,95.4,6.4,8],[94,95.6,35,36.4]],
 pools:[[41.8,43.4,-33.6,-18.4],[63.8,67.4,-15.6,-10.4],[85.8,91.2,-16,-13.8],[25.2,28.8,10,16],[57.4,62.2,10.4,12.6],[84.4,91.6,11,16.6]],
 floors:[[9.6,18.2,-13.4,BRICKS],[18.6,25.4,-12,COBBLE],[41,44,-12,COBBLE],[44.2,50.4,-13.4,COBBLE],[50.4,60,-4.6,COBBLE],[74,77.8,-14.2,COBBLE],
  [31.2,39.8,13.4,COBBLE],[40.2,48.4,13.2,COBBLE],[70.2,75.2,15.4,TAR]],
 yards:[[[[-13.4,-43.6],[-15.2,-37],[-12.8,-29.8],[-8.6,-30.4],[-4,-33],[-6.6,-42.8]],BRICKS],[55,63.4,8.6,13.6,TILE],[82.6,93.4,9.6,20,BRICKS],[18,31,16.4,20.8,TILE],[69,73.6,-32,-21,TILE],[56,67.8,-13.4,-8.6,TILE]],
 corners:[[[[4.8,12.6],[8,6.5]],[[1.4,8],[3.8,3.9]]]],lamps:[],lampSide:-1,cars:[[29.5,1],[62,-1],[80,1]],
 green:[[12,20,F=>{F.bed(2,6.6,14,22,1.2,LUSH);F.bed(9,20,9,11,1.3,DARK);F.bed(-1,3,-14,-11.4,1,DARK);F.bed(9,20,6,7.4,.9,LUSH);F.bed(24,30,6,7.4,.8,LUSH);F.bed(-2,3.6,-8.6,-7,.8,LUSH)}],[36,16,F=>{F.bed(28,40,-8.4,-6,1.4,DARK);F.bed(26,40,-3.9,-3,.7,LUSH);F.bed(47,56,9,9.8,.9,LUSH)}],[78,14,F=>{F.bed(66,68,9,30,1.5,DARK);F.bed(80,88,-9,-6,1.2,LUSH)}]],
 trees:[[13,13.4,{h:6,w:5}],[8,20,{h:5.6,w:4.6}],[10,30,{h:6,w:5}],[16,38,{h:7,w:6}],[23.6,12.6,{h:4.6,w:3}],[29,-6.8,{h:7,w:7}],[37,-7,{h:7,w:7}],[55,-8,{h:7,w:7}],[36,-29,{h:6,w:5}],[80,10.4,{h:5.6,w:4.6}],[88,10.6,{h:5.6,w:5}],[66.6,11,{h:6,w:5}],[66.6,23,{h:6.4,w:3.6}],[62,30,{h:6.6,w:5}],[47,31,{h:7,w:6}],[83,-7,{h:7,w:6}],[91,-26,{h:6.4,w:5}],[10,-34,{h:6.6,w:5}],[15,-29,{h:6,w:5}],[-6,-16.4,{h:3.6,w:3}]],
 palms:[[19,-9.4,1,5],[60.8,-8,1,5.4],[65,-33,1,7]]}

const lower={K:KR,name:'1st Crescent, lower part',from:2,length:76,row:d=>-.045*d,zones:[[-6.4,14,-37,-5],[14,42,-37,-5],[42,72.4,-37,-6.4],[72.4,98,-38,-8.4],[-12,36,4,35.6],[36,55,3,35.6],[54.8,90,3,36]],
 kerbs:{'-1':[[.1,-3.4],[48,-5.7],[76.4,-7]],1:[[-.2,3.5],[43.8,1.5],[76.4,0]]},
 houses:[
  // grey roofs of several heights
  {stand:[3,-17],wings:[{r:[1,10.2,-20.6,-16.8],h:6.2,f:2,roof:'flat',rim:.3,col:0x8a8f92,win:WIDE},{r:[4.8,10.4,-33.4,-20.6],h:6.4,f:2,roof:'lean',to:['d+'],pitch:.06,over:.2,col:0x7c8184,win:TALL},{r:[0,4.8,-29,-20.6],h:6.2,f:2,roof:'lean',to:['d-'],pitch:.1,over:.2,col:0x8d999f,win:TALL},{r:[-4.8,2.4,-34,-29],h:5.8,f:2,roof:'hip',pitch:.36,over:.3,col:0x8a8f92,win:TALL}]},
  {stand:[-3,-14],wings:[{r:[-5.4,.4,-19,-14.4],h:6.2,f:2,roof:'flat',rim:.2,col:0x9a9f9f,win:NONE,doors:[garage(R,-2.5,4.6,0x2f7f9c)]}]},
  // white under grey tiles, a tall brick chimney against its end
  {stand:[30,-16],more:(y,F)=>F.box(40.1,-21,y,9.4,.9,1.8,0x9c4f3a,{kind:'shell'}),wings:[{r:[29,39.6,-26.6,-17.8],h:6.2,f:2,roof:'gable',run:'d',pitch:.36,over:.3,col:0x8b8f92,win:SMALL},{r:[19.8,33,-30.6,-26.6],h:6.2,f:2,roof:'flat',rim:.25,col:PALE,win:TALL},{r:[19.8,24,-26.6,-17.8],h:3.2,f:1,roof:'flat',rim:.2,col:PALE,win:TALL,doors:[garage(R,21.9,3.4,WHITE)]},{r:[24.6,29,-20.4,-15.8],h:3.2,f:1,roof:'flat',rim:.2,col:PALE,win:WIDE,front:[[R,26.6,DARKWOOD]]}]},
  // an old dark hip roof, low and wide
  {stand:[57,-20],wings:[{r:[46.6,62,-27.6,-20.6],h:3.4,f:1,roof:'hip',pitch:.42,over:.5,col:0x4f4d4b,win:TALL,front:[[R,60,DARKWOOD]]},{r:[62,68.6,-27.2,-21.4],h:3.2,f:1,roof:'gable',run:'d',pitch:.42,over:.4,col:0x4f4d4b,win:TALL}]},
  {stand:[56,-14],wings:[{r:[54,58.2,-16,-12.6],h:2.6,post:1,col:0x3f7f78}]},
  {stand:[86,-14],wings:[{r:[81.6,95.6,-27,-14.4],h:3.8,f:1,roof:'hip',pitch:.42,over:.5,col:0x9aa0a3,win:TALL,wins:{[R]:WIDE},front:[[R,86,DARKWOOD]]},{r:[75.4,81.6,-31.4,-18],h:3.2,f:1,roof:'lean',to:['d-'],pitch:.06,over:.2,col:0xb4b8b9,win:NONE,doors:[garage(R,78.5,4.8,WHITE)]}]},
  // brown tiles on a big plot
  {tall:1.35,stand:[-1,21],wings:[{r:[-10.6,9,22,31],h:3.6,f:1,roof:'hip',pitch:.36,over:.5,col:0x7f5247,win:TALL,wins:{[L]:WIDE},front:[[L,-1,DARKWOOD]]},{r:[-9.6,-4,18.6,22],h:3.3,f:1,roof:'gable',run:'o',pitch:.36,over:.3,col:0x7f5247,win:TALL}]},
  // pale and flat, dark roof, its garage in the wall along the street
  {stand:[26,21],wings:[{r:[20,32.6,24.4,33],h:5.8,f:2,roof:'lean',to:['o+'],pitch:.06,over:.2,col:0x4a5056,win:TALL,wins:{[L]:WIDE}},{r:[24.6,31.6,20,24.4],h:3.2,f:1,roof:'flat',rail:'glass',rim:.2,col:0x8a8f92,win:WIDE}]},
  {stand:[33,5],wings:[{r:[30.8,35.7,6,13],h:3,f:1,roof:'flat',rim:.2,wall:0xb3a797,cap:0xb3a797,col:0xb3a797,win:NONE,doors:[garage(L,33.4,3.8,WHITE)]}]},
  // a tall grey block of three floors, a balcony over the door
  {stand:[43,9],wings:[{r:[37.4,50,10.2,20.4],h:9.2,f:3,roof:'flat',rim:.4,wall:0xb2afb2,cap:0xb2afb2,col:0x9b999b,win:TALL,wins:{[L]:WIDE},doors:[garage(L,45.8,2.6,DARKWOOD)],front:[[L,42.4,0x7d3230]],decks:[[L,40.6,46,6.1,1.3,'bars',GREY]]},{r:[37,46.8,20.4,34],h:5.6,f:2,roof:'gable',run:'o',pitch:.1,over:.2,col:0xc6cacb,win:TALL}]},
 ],
 angled:[
  // a dark gable in the middle of the bend, with a wide brick forecourt
  [[61.2,18.4],[72.4,14.6],[{stand:[8,1],wings:[{r:[0,12,0,12],h:3.8,f:1,roof:'gable',run:'d',pitch:.24,over:.5,wall:0xcdc2b0,col:0x5a5c5b,win:WIDE,front:[['d+',5,DARKWOOD]]},{r:[4,12,-1.8,0],h:2.6,post:1,col:PALE}]}]]],
 lines:[
  // towards the sea
  [[-8.8,-5.9,...w(1.9)],[-4.4,-6.1,...slats(0x2f7f9c,2)],[-.8,-6.1,...w(2.1)],[14,-6.6]],[[14,-6.6,...side],[14,-36.8]],[[14,-6.6,...w(2.1)],[20.4,-7,...side],[20.4,-17.8]],[[24.8,-15.8,...w(1.6,HAZE)],[24.8,-7.2,...leaf(1.5,1)],[37.6,-7.8,...w(1.6,REDBRICK)],foot(38.2,-7.8,0x5f8f84,1.8),[39.4,-7.9,...w(1.6,REDBRICK)],[40,-7.9,...leaf(1.8,1)],[42,-8]],[[42,-8,...side],[42,-36.8]],
  [[42,-8,...leaf(1.9,1)],foot(48.2,-8.3,0x2f4a3c,1.9),[49.4,-8.3,...leaf(1.9,1)],[60,-8.7,...bars(1.8,COAL)],[65.4,-9,...leaf(1.7,1)],[72.4,-9.4]],[[72.4,-9.4,...side],[72.4,-36.8]],[[72.4,-9.4,...w(1.6)],[74.8,-9.5,...bars(1.8,WHITE)],[80.6,-9.2,...w(2.4)],[84.4,-8,...w(1.8)],[91.4,-3.8,...w(1.8)],[94.8,-.6,...side],[98.4,-10,...side],[98.4,-36.8]],
  [[-8.8,-36.8,...side],[14,-36.8,...side],[42,-36.8,...side],[72.4,-36.8,...side],[98.4,-36.8]],
  // towards the mountain
  [[-12.2,5.6,...w(1.9,REDBRICK)],[-10.4,5.6,...bars(1.7,WHITE)],[-6.2,5.6,...w(2.6,HAZE)],[-4.4,5.6,...w(2,HAZE)],foot(16.6,4.9,WHITE,2),[17.8,4.8,...w(2,HAZE)],[18.6,4.8]],[[18.6,4.8,...side],[18.6,35.4]],[[18.6,4.8,...w(2.1,HAZE)],[26.6,4.6,...w(2.1,TAUPE)],foot(28,4.6,WHITE,2.1),[29.2,4.6,...w(2.1,TAUPE)],[30.9,6.2]],[[35.8,4.1,...side],[35.8,35.4]],
  [[35.8,4.1,...w(2.3,TAUPE)],foot(40,3.9,BLACK,2.2),[41.2,3.9,...w(2.3,TAUPE)],[42.6,3.8,...bars(1.9,BLACK)],[46.8,3.7,...leaf(1.8,1)],[55,3.3]],[[55,3.3,...side],[55,35.6]],[[-15,35.4,...side],[18.6,35.4,...side],[35.8,35.4,...side],[55,35.6]],
  [[55,3.3,...w(2.1,TAUPE)],[70.6,2.5,...bars(1.8,GREY)],[75.4,2.5,'bars',{h:1.7,foot:.6,wall:GOLD,col:WHITE}],[79,2.7,...leaf(1.1,1)],[84.4,4.9,...leaf(1.1,1)],[88.4,8.8,...leaf(1.1,1)],[90.4,12.6,...leaf(1.1,1)],[90.6,17,...leaf(1.1,1)],[87.6,23.6]]],
 beside:[[-9.6,-8,-6.8,-5],[-9.6,-8,-37.6,-36],[-13,-11.4,4.8,6.4],[-15.8,-14.2,34.6,36.2],[86.6,88.6,22.6,24.6]],
 pools:[[11,13.4,-30.6,-24.4],[21.6,26.6,11.4,15.4],[51.4,54,17,22.6],[59.4,68.4,6,10.8],[83,90,-35.6,-32]],
 floors:[[-4.6,-.6,-14.2,BRICKS],[20.4,24.8,-17.6,TAR],[24.8,41,-7,BRICKS],[60,65.4,-20.4,TAR],[31,35.8,5.8,TAR],[37,42.4,3.6,TAR],[42.4,47,10,COBBLE],[55,70.6,2.2,BRICKS]],
 yards:[[-9.4,-5.2,5.8,18.4,COBBLE],[75,81,-17.8,-9.6,BRICKS],[81,90,-14.2,-9,BRICKS],[56.4,72,4.6,13.6,BRICKS],[74,84,2.8,22,BRICKS],[56.6,84,30.4,34.8,BRICKS],[74,84,22,30.4,BRICKS],[20.4,27.8,10.4,19.8,TILE],[10.6,13.8,-32,-19,BRICKS],[82,96.6,-32,-28,BRICKS]],
 corners:[[[[75,-9.3],[80.6,-9],[86,-7.2],[91.4,-3.6],[94.8,-.4]],[[76.4,-7],[81.2,-6.4],[86.3,-4.7],[89.3,-3.1],[95.5,2.8]]],[[[74,2.2],[79,2.5],[84.4,4.7],[88.4,8.6],[90.4,12.6]],[[74.6,.1],[79.5,.4],[85.7,2.9],[90.3,7.4],[92.7,11.3]]]],
 lamps:[],lampSide:-1,cars:[[31,-1],[10,1],[50,1]],
 green:[[6,14,F=>{F.bed(6,13.4,-12,-8.4,1.4,DARK);F.bed(0,14,6.6,8.4,1.4,DARK)}],[36,14,F=>F.bed(29,38,-12,-9.4,1.4,DARK)],[52,16,F=>{F.bed(45,53,-14,-10,1.5,DARK);F.bed(48,54,4.6,8,2,DARK)}],[84,24,F=>{F.bed(85,88.6,12,20,.8,LUSH);F.bed(69,73,-30,-12,1.5,DARK)}]],
 trees:[[4,-9.4,{h:7.6,w:7}],[12,-10,{h:7.4,w:7}],[17,-12,{h:7,w:6}],[22.8,9.8,{h:5,w:4}],[36,-11,{h:7,w:6.4}],[49,-12,{h:7,w:7}],[70.4,-13,{h:7,w:5}],[70,-24,{h:6.6,w:4.4}],[2,9.6,{h:7.6,w:7}],[14.6,10,{h:7,w:6}],[13.6,24,{h:7,w:6}],[13,30.6,{h:6.6,w:5}],[52,8,{h:5,w:5}],[44,-29,{h:7,w:5}],[36,-33,{h:6.6,w:6}]],
 palms:[[16.6,17.6,1,6.6],[52.6,28,1,7.4],[78,7.4,1,6]]}

// ---------------------------------------------------------------- 1st Crescent after the bend, to its end by the stream
const end={K:KS,name:'1st Crescent, end',from:7,length:75,row:d=>-1.1+.0155*(d-6),zones:[[-35,-13.4,-22,-.4],[-13,43.4,-44,-5.4],[43.4,76,-34,-5],[27,92,4.6,38]],
 kerbs:{'-1':[[5.9,-4.6],[76.4,-3.5]],1:[[6.6,2.4],[76.3,3.5]]},
 houses:[
  // dark roofs above the path, a pool on the corner
  {stand:[-20,-8],wings:[{r:[-33.6,-17.6,-18.6,-5],h:5.6,f:2,roof:'hip',pitch:.3,over:.4,col:0x55575a,win:TALL,wins:{'d+':WIDE}}]},
  // long, white and flat
  {stand:[-6,-18],wings:[{r:[-11,-1.4,-43,-20],h:6.4,f:2,roof:'flat',rim:.3,col:PALE,win:WIDE},{r:[-11.4,-1.8,-20,-15],h:3.2,f:1,roof:'flat',rim:.2,col:0xc6c9c8,win:NONE,doors:[garage(R,-6.6,5,WHITE)]}]},
  // white, one box askew on the other
  {stand:[17,-11],wings:[{r:[13.4,20.2,-16.8,-10.8],h:3.2,f:1,roof:'flat',rim:.25,col:PALE,win:NONE,doors:[garage(R,16.8,5,WHITE)]},{r:[7,17.2,-41.4,-34],h:5.8,f:2,roof:'flat',rim:.25,col:0x8d7a6a,win:WIDE}]},
  // pale, with roofs of glass and two garages side by side at the street
  {stand:[26,-7],wings:[{r:[21.3,31,-12.4,-7.4],h:2.9,f:1,roof:'flat',rim:.25,wall:0xd6d1c7,cap:0xd6d1c7,col:0xc9c4ba,win:NONE,doors:[garage(R,23.4,2.1,WHITE),garage(R,27.4,4.7,WHITE)]}]},
  {stand:[33,-13],wings:[{r:[25.4,34,-22,-12.8],h:6,f:2,roof:'flat',rim:.25,col:PALE,win:WIDE,on:[[26.4,33,-21,-17.6,'solar']]},{r:[34,41.6,-20.2,-11.6],h:6,f:2,roof:'flat',rim:.25,col:PALE,win:WIDE,on:[[34.8,40.6,-19,-13,'glass']]},{r:[37,43,-31.4,-20.2],h:5.8,f:2,roof:'flat',rim:.2,col:0xd6d9d8,win:TALL}]},
  // an old low house under grey tiles, a dark gable over its door
  {tall:1.25,stand:[55,-9],wings:[{r:[45.6,61.4,-20.4,-9.6],h:3.4,f:1,roof:'hip',pitch:.36,over:.5,wall:0xd8cdb8,col:0x8f8a83,win:TALL},{r:[50.6,55.4,-10.4,-8.4],h:3.3,f:1,roof:'gable',run:'o',pitch:.42,over:.3,wall:0xd8cdb8,col:0x8f8a83,win:TALL,front:[[R,53,0x5a2f2c]]},{r:[61.4,69,-19.4,-13.6],h:3.1,f:1,roof:'lean',to:['o-'],pitch:.12,over:.3,col:0xb9b4aa,win:NONE,doors:[garage(R,64,4.6,WHITE)]}]},
  {stand:[49,8],wings:[{r:[46.6,51.6,9.8,15.4],h:3.1,f:1,roof:'flat',rim:.3,col:PALE,win:NONE,doors:[garage(L,49.2,4.2,WHITE)]}]},
  {stand:[61,16],wings:[{r:[55.6,67.8,16.4,28],h:3.4,f:1,roof:'hip',pitch:.4,over:.5,col:RED,win:TALL,front:[[L,60,DARKWOOD]]},{r:[67.8,73,20.8,26.4],h:2.8,f:1,roof:'flat',col:0xa8463c,win:SMALL},{r:[64.6,72.6,28,35],h:3.4,f:1,roof:'lean',to:['o-'],pitch:.1,over:.2,col:0xa8463c,win:TALL}]},
  // terracotta tiles behind a stone wall in the last garden
  {stand:[84,16],wings:[{r:[81.4,89.6,15.6,26],h:3.4,f:1,roof:'hip',pitch:.42,over:.5,col:0xa8573c,win:TALL,front:[[L,84,DARKWOOD]]},{r:[75.6,83,24,34],h:3.4,f:1,roof:'hip',pitch:.42,over:.5,col:0xa8573c,win:TALL},{r:[75.8,81.4,16,20],h:2.7,f:1,roof:'flat',col:GREY,win:NONE,doors:[garage(L,78,3.4,COAL)]}]},
 ],
 angled:[
  [[20.8,-17.4],[5.4,-26.4],[{stand:[8,1],wings:[{r:[0,17.6,.2,8],h:6.6,f:2,roof:'flat',rim:.3,col:PALE,win:WIDE,decks:[['o-',.4,17,3.4,1.4,'glass']]}]}]],
  // white and sharp, three floors with wide balconies behind its garage and a red door
  [[43.4,14],[51,20.6],[{stand:[1,-2],wings:[{r:[0,10,0,14.4],h:8.8,f:3,roof:'gable',run:'d',pitch:.1,over:.4,wall:WHITE,col:0x8f979b,win:WIDE,dark:1,decks:[[L,.2,9.8,5.8,1.6,'solid'],['d-',.4,14,5.8,1.6,'solid']]}]}]]],
 lines:[
  [[-34.6,-.8,...side],[-22,-.4,...w(1.6)],[-17,-.2,...w(1.6)],[-13.8,-4.6,...w(1.6)],[-16.6,-14,...w(1.6)],[-18,-21.6,...side],[-34.6,-21.6]],[[-34.6,-.8,...side],[-34.6,-21.6]],
  [[-12.6,-9,...w(1.8,TAUPE)],[-9.4,-6.6,...slats(WHITE,1.8)],[-3.6,-5.8,...w(2.1,HAZE)],[1.4,-6.6]],[[-12.6,-9,...side],[-12.6,-43.8]],[[1.4,-6.6,...side],[1.4,-43.8]],[[1.4,-6.6,...w(2.5)],[12.6,-6.8,...slats(WHITE,2.4)],[18.8,-6.7,...w(2.1)],[21.2,-6.7]],[[21.2,-6.7,...side],[21.2,-43.8]],
  [[30.9,-7.6,...w(2.3,HAZE)],foot(32,-7.4,TEAK,2.2),[33.2,-7.2,...w(2.3,HAZE)],[39.6,-6.6,...leaf(2.2,1)],[43.6,-6.4]],[[43.6,-6.4,...side],[43.6,-43.8]],[[-12.6,-43.8,...side],[1.4,-43.8,...side],[21.2,-43.8,...side],[43.6,-43.8]],
  [[43.6,-6.4,...bars(1.8,0x2f5c48)],[59.4,-6.1,...bars(1.8,COAL)],[65.4,-6,...w(1.1,RUBBLE)],[68.4,-6,...leaf(1.6,1)],[76,-6]],[[76,-6,...side],[76,-33.4]],[[43.6,-33.4,...side],[76,-33.4]],
  [[-4.6,8.4,...leaf(1.1,1)],[4,5.2,...leaf(1.1,1)],[5.4,4.9,...bars(1.6,WHITE)],[10,4.9,...leaf(1.4,1)],[17,5,...bars(1.8,WHITE)],[21,5,...w(1.9)],[24.4,5,...w(2.3)],[27,5]],[[27,5,...side],[31.8,25.2,...side],[44.4,39.4,...side],[51.8,38]],
  [[27,5,...w(2.6)],[37.6,5.2,...w(2.2)],[42.4,5.4,...w(1.8)],[42.4,10.2,...w(2.2)],foot(43.8,10.2,0xb0362c,2.2),[45,10.2,...w(2.2)],[46.7,10.2]],[[51.8,5.4,...side],[51.8,38]],[[51.8,5.4,...leaf(2.2,1)],[62.8,5.5,...bars(1.6,WHITE)],[68,5.6,...bars(1.7,WHITE)],[73,5.7,...w(1.7)],[74,5.7]],[[74,5.7,...side],[74,38]],
  [[74,5.7,...bars(1.9,BLACK)],[77,5.7,...w(2,RUBBLE)],[91.6,5.7]],[[91.6,5.7,...side],[91.6,38]],[[51.8,38,...side],[74,38,...side],[91.6,38]]],
 beside:[[-5.6,-3.6,7.4,9.4]],
 pools:[[-16.4,-14.4,-9,-4.6],[16.8,20.6,-32.4,-29],[32.2,35.6,-33,-28],[33,42,10.8,13]],
 floors:[[.8,12.6,-6.4,COBBLE],[12.6,18.8,-10.6,COBBLE],[18.8,33.6,-7.2,COBBLE],[59.4,65.4,-13.4,COBBLE],[42.6,51.6,9.7,COBBLE],[68,73,20.6,TAR],[74,77,6,COBBLE]],
 yards:[[[[-9.4,-6.4],[-3.6,-5.6],[-3.6,-14.8],[-9.4,-14.8]],COBBLE],[31.6,43,9,15.4,TILE],[[[74.4,6],[76.8,6],[79.8,15.8],[75.8,15.8]],COBBLE],[[[5.4,2.6],[10,2.5],[10,9],[5.4,9]],BRICKS]],
 corners:[],lamps:[],lampSide:-1,cars:[[36,-1],[57,-1],[24,1]],
 green:[[-6,20,F=>{F.bed(-2.6,1,-14,-8,1.5,DARK);F.bed(2,10,-15,-8.4,1.6,DARK);F.bed(1.6,12,-6.2,-5.6,.5,LUSH);F.bed(27.6,41,3.4,4.6,.6,LUSH)}],[38,16,F=>{F.bed(34,43,-10.4,-8,1.6,DARK);F.bed(28.6,38,6.4,8.4,1.6,DARK)}],[62,20,F=>{F.bed(44.4,58.6,-8,-7,1.7,DARK);F.bed(77.6,90,4,5.2,.8,LUSH);F.bed(53,66,7,10,1.6,DARK);F.bed(82,91,7,10,2.4,DARK)}]],
 trees:[[-10.6,-11.6,{h:5,w:4}],[3,-12,{h:7.4,w:7}],[8.4,-11,{h:7,w:6}],[4,-20,{h:7,w:5}],[24,-27,{h:7,w:6}],[37,-8.6,{h:6.4,w:5}],[44.6,-26,{h:7,w:5}],[56,-26,{h:7,w:7}],[66,-26,{h:7,w:7}],[72,-9.6,{h:6,w:5}],[31,8.6,{h:7.4,w:7}],[56,10,{h:7,w:7}],[64,10.6,{h:6.6,w:6}],[86,10,{h:7,w:7}],[88,31,{h:7,w:6}],[48,31,{h:7,w:6}],[57,33,{h:7,w:6}]],
 palms:[[29,-34,1,7],[73,-16.6,1,7],[21,23,1,7]]}

CITY.sideStreets('linkCrescent',[link,pools,first,slope,lower,end])
}
