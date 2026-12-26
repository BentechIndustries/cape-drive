'use strict' // keeps the names of the functions below out of the game's own
// The lower half of Link Street, behind the police station, and 1st Crescent on the slope above it in Camps Bay. The plots, roofs,
// pools and yards are laid out by eye from aerial pictures of September 2026, which were looked at only. Many of these houses are
// missing on the map. Where the City's laser survey (city/heights.js) knows a house, its height is from there, elsewhere it is an
// estimate from the size of the house. THE FRONTS ARE GUESSED: nobody has looked at them from the street yet, so doors, windows and
// the colours of walls are plain on purpose. city/lincoln-park.js has the notation of these tables and puts them into the squares.
//
// A and B are Link Street, south from the theatre and round the bend to the police station, with the slope on the side below zero.
// P, Q, R and S are 1st Crescent from Camps Bay Drive to its end by the stream: P up to the first bend, Q and R down along the slope
// with the mountain on the right, S after the bend at the lower end. The path with steps from there to Victoria Road stays open.
{
const kit=(O,U)=>{let l=Math.hypot(...U);return CITY.kit(O,U.map(v=>v/l),{sparse:1})}
const KA=kit([-739.4,4356.5],[7.2,42.6]),KB=kit([-734.3,4405.1],[-39.3,62.6]),KP=kit([-580.5,4682.6],[39.6,-47]),KQ=kit([-540.9,4635.6],[-40.2,-97.1]),KR=kit([-581.1,4538.5],[-44.5,-75.5]),KS=kit([-604.4,4441.8],[74.9,14.8])
const {garage,w,side,leaf,bars,slats}=CITY.sideStreets.words
const WHITE=0xf1efe9,CREAM=0xe6d9bd,GREY=0xa9abaa,COAL=0x43474a,TEAK=0x7a5234,DARKWOOD=0x4c3a2c,SLATE=0x5b6068,ZINC=0x9ba2a5,WATER=0x4fa9b4,PALE=0xdedfdc,TERRA=0xa3573f,BROWN=0x7d5a4c,RED=0x9a4038,GREEN=0x5f7a62,BEIGE=0xcfc2ae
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
  // two long white roofs with a terrace between them, garages under the front
  {stand:[5,-9],wings:[{r:[-5,16,-13,-9.4],h:6.2,f:2,roof:'flat',rail:'glass',rim:.25,col:PALE,win:WIDE,doors:[garage(R,5.5,6,WHITE)]},{r:[-4.6,15,-20,-13],h:9.4,f:3,roof:'gable',run:'d',pitch:.12,over:.3,col:PALE,win:WIDE},{r:[-4.6,15,-24,-20],h:6.4,f:2,roof:'flat',rail:'glass',rim:.2,col:0x9b7f6a,win:TALL},{r:[-4.6,13.8,-30.6,-24],h:9.6,f:3,roof:'gable',run:'d',pitch:.12,over:.3,col:PALE,win:TALL}]},
  // a wide white hip roof with parking in front
  {stand:[27,-10],wings:[{r:[18,36,-23.4,-10.4],h:6.2,f:2,roof:'hip',pitch:.3,over:.4,col:0xd9dcdc,win:TALL,wins:{[R]:WIDE},front:[[R,27,DARKWOOD]]}]},
  {stand:[28,-28],wings:[{r:[23,33,-31.4,-27],h:3,f:1,roof:'flat',col:PALE,win:SMALL}]},
 ],
 angled:[[[38.6,-12],[40.8,-24],[{stand:[1,4],wings:[{r:[0,12,0,7],h:9.4,f:3,roof:'flat',rim:.3,col:COAL,win:WIDE,wins:{'d-':WIDE},decks:[['d-',.4,6.6,3.1,1.4,'glass'],['d-',.4,6.6,6.2,1.4,'glass']]}]}]]],
 lines:[[[-6.2,-6.4,...w(1.7)],foot(-.6,-6.4,GREY,1.7),[.6,-6.4,...w(1.7)],[2.4,-6.4,...slats(WHITE,1.7)],[8.6,-6.5,...w(1.7)],[16.6,-6.7]],[[-6.2,-6.4,...side],[-6.2,-32.8]],[[16.6,-6.7,...side],[16.6,-32.8]],
  [[16.6,-6.7,...w(1.3)],[17.6,-6.7,...bars(1.6,WHITE)],[23.4,-6.8,...w(1.3)],foot(27,-6.8,TEAK,1.3),[28.2,-6.8,...w(1.3)],[31,-6.8,...bars(1.6,WHITE)],[36.6,-6.7,...w(1.6)],[41.4,-6.2,...slats(COAL,1.8)],[44.4,-5.6]],[[37.2,-6.7,...side],[37.2,-32.8]],[[-6.2,-32.8,...side],[16.6,-32.8,...side],[37.2,-32.8]]],
 beside:[[43.8,45,-6.4,-4.8]],pools:[],
 floors:[[-6,2.4,-6.2,TAR],[2.4,8.6,-9.2,COBBLE],[8.6,17.6,-6.4,TAR],[17.6,23.4,-10.2,COBBLE],[23.4,31,-6.6,TAR],[31,36.6,-10.2,COBBLE],[36.6,43.4,-6,TAR]],
 yards:[[38,44,-11.6,-6.6,COBBLE]],corners:[],lamps:[],lampSide:1,cars:[[4,1],[11,1],[18,1],[25,1],[32,1]],
 green:[[27,12,F=>{F.bed(24,30.4,-9,-7.6,1,LUSH);F.bed(-4.6,1.6,-8.6,-7.4,.8,LUSH)}]],
 trees:[[17.4,-28,{h:7,w:6}],[36,-29,{h:7,w:5}],[2,10,{h:9,w:9,low:.36}],[14,9,{h:6,w:5}],[24,9.6,{h:6,w:5}]],palms:[]}

const pools={K:KB,name:'Link Street, lower end',from:4,length:62,row:()=>-1.3,zones:[[-13,33.4,-30.4,-5],[8,31,4.6,24],[-3,12,8,24]],
 kerbs:{'-1':[[-.3,-3.5],[16.4,-4.7],[52.1,-5.1],[62,-4.4]],1:[[.5,3.5],[16.7,2.3],[52,2]]},
 houses:[
  // a pool terrace with sunbeds on top of the garages
  {stand:[-3,-8],more:(y,F)=>{basin(F,-9.4,-5.4,-18,-9.6,y+3.2);for(let [d,o] of [[-2.4,-17],[1,-17],[-2.4,-12.6],[1,-12.6]]){F.box(d,o,y+5.5,.1,2.6,2.6,PALE,{kind:'shell'});F.box(d,o,y+3.2,2.3,.1,.1,GREY,{kind:'shell'})}},wings:[{r:[-10.6,5.6,-20.6,-7.8],h:3.2,f:1,roof:'flat',rail:'glass',rim:.15,col:0x7f8f6c,win:NONE,doors:[garage(R,-2.4,6,COAL)]}]},
  {stand:[2,-19],wings:[{r:[0,6.2,-25,-20.8],h:6.2,f:2,roof:'flat',rim:.3,col:COAL,win:WIDE}]},
  // a grey metal roof above white terraces, the pool along the front
  {stand:[18,-8],more:(y,F)=>basin(F,13.6,22.4,-10.4,-7.8,y+3.2),wings:[{r:[8.6,32.6,-14,-7],h:3.2,f:1,roof:'flat',rail:'glass',rim:.2,col:PALE,win:WIDE,doors:[garage(R,28.6,5,WHITE)],front:[[R,11,DARKWOOD]]},{r:[9.6,22,-27,-18],h:9.8,f:3,roof:'lean',to:[R],pitch:.05,over:.3,col:0x8d999d,win:WIDE},{r:[22,28.6,-28.6,-14],h:9.8,f:3,roof:'flat',rim:.3,col:0x8d999d,win:WIDE},{r:[9.6,22,-18,-14],h:6.4,f:2,roof:'flat',rail:'glass',rim:.2,col:PALE,win:WIDE}]},
  {stand:[22,9],wings:[{r:[18.4,26.6,5.8,13.2],h:2.9,f:1,roof:'lean',to:['o+'],pitch:.06,over:.2,col:BEIGE,wall:CREAM,win:SMALL}]},
 ],
 angled:[[[4,10.4],[10.4,17],[{stand:[4,4],wings:[{r:[0,9.2,0,7.6],h:3.4,f:1,roof:'flat',rim:.25,col:0x85898b,win:SMALL,doors:[['d-',3.8,4,2.4,COAL,6]]}]}]],[[13,8],[17.4,14],[{stand:[3,2],wings:[{r:[0,7.2,0,4.6],h:2.8,f:1,roof:'lean',to:['o+'],pitch:.06,over:.2,col:BEIGE,wall:CREAM,win:SMALL}]}]]],
 lines:[[[-14,-6.2,...w(1.8)],[-10.6,-6.6,...w(1.8)],[-5.6,-6.1,...slats(COAL,1.9)],[.8,-6.2,...w(1.8)],foot(4,-6.4,GREY,1.8),[5.2,-6.5,...w(1.8)],[7.4,-6.7]],[[7.4,-6.7,...side],[7.4,-30]],[[7.4,-6.6,...w(.9)],[25.6,-6.6,...slats(WHITE,1.8)],[31.6,-6.7,...w(1.8)],[33.2,-6.7]],[[33.2,-6.7,...side],[33.2,-30]],[[7.4,-30,...side],[33.2,-30]]],
 beside:[[-15,-13,-7,-5.4],[6.6,8.2,-7.4,-6]],pools:[],
 floors:[[-1,.8,-7.6,COBBLE],[.8,25.6,-6.5,TAR],[25.6,31.6,-6.9,COBBLE],[31.6,52,-6.4,TAR]],
 yards:[[[[-5.6,-6.6],[-1,-6.7],[-1,-3.5],[-5.6,-2.6]],COBBLE],[[[-13.6,-6],[-5.6,-6.5],[-5.6,-2.6],[-9,-1.2]],TAR]],
 corners:[],lamps:[],lampSide:1,cars:[[7,1],[14,1],[24,1],[38,1],[45,1]],
 green:[[20,16,F=>F.bed(9,24.6,-6.5,-6.2,.6,LUSH)],[46,20,F=>{F.bed(34,58,-9,-7,1.5,DARK)}]],
 trees:[[36,-10.6,{h:7,w:6.6}],[43,-11,{h:7.6,w:7.6}],[50,-10.6,{h:7,w:7}],[40,-18,{h:7,w:7}],[-8,9.6,{h:6.6,w:6}],[1.4,7.4,{h:4,w:3.6}],[13.6,20,{h:7,w:6}]],palms:[[19,24.6,1,8],[14.6,28,1,8.6]]}

// ---------------------------------------------------------------- 1st Crescent from Camps Bay Drive to the first bend
const first={K:KP,name:'1st Crescent, upper end',from:4,length:56,row:d=>d<20?.1:d<45?.1+.075*(d-20):1.9-.16*(d-45),zones:[[-36,12,-34,-3],[12,20,-28,-4.6],[-24,2,14,46],[-2,29,8,43],[-37,-24,29,47]],
 kerbs:{'-1':[[-4.1,-3.3],[12.2,-3.9],[22.6,-3],[31.9,-1.5],[45,-1.5],[54.2,-3.5]],1:[[2.3,3.4],[11.8,3.1],[21.9,4.1],[31,5.4],[38.4,6.1],[46.2,5.4],[55.3,3.4]]},
 houses:[
  {stand:[11,11],wings:[{r:[8,15.4,9.6,14],h:3,f:1,roof:'flat',rail:'glass',rim:.2,col:PALE,win:NONE,doors:[['d-',11.8,3.6,2.3,WHITE,6]]}]},
 ],
 angled:[
  // slate hip roofs on the long corner plot with a car park at its tip
  [[16,-18.4],[-9,-12],[{stand:[12,1],wings:[{r:[0,12,0,12],h:4,f:1,roof:'hip',pitch:.42,over:.4,col:SLATE,win:TALL},{r:[12,25.4,-.4,7.6],h:3.8,f:1,roof:'hip',pitch:.42,over:.4,col:SLATE,win:TALL,front:[['o-',15,DARKWOOD]]}]}]],
  // white roofs one behind the other, a pool in the garden
  [[8.6,14.8],[16.6,35.8],[{stand:[11,5],wings:[{r:[0,9,1,8.6],h:5.8,f:2,roof:'hip',pitch:.3,over:.4,col:0xc9cdce,win:TALL,front:[['d-',5,DARKWOOD]]},{r:[9,22.4,-.4,9.6],h:5.8,f:2,roof:'hip',pitch:.3,over:.4,col:0xc9cdce,win:WIDE},{r:[3,8,-3.6,1],h:3.2,f:1,roof:'flat',rim:.2,col:ZINC,win:WIDE}]}]],
  // a big dark hip roof beside the car park of the dead end
  [[-19.8,28.2],[-7.4,21.4],[{tall:1.25,stand:[7,1],wings:[{r:[0,14.2,0,16],h:6.6,f:2,roof:'hip',pitch:.42,over:.4,col:0x50565c,win:TALL,front:[[L,9,DARKWOOD]]}]}]],
  [[-36,37.4],[-24.4,31.2],[{stand:[7,1],wings:[{r:[0,13,0,11],h:5.8,f:2,roof:'flat',rim:.3,col:0x7f909a,win:TALL,front:[[L,9,DARKWOOD]]}]}]]],
 lines:[
  [[-34.2,-3.4,...w(1.4)],[-33,-1.6,...w(1.4)],[-16,-5.6,...w(1.4)],[-14.4,-5.7,...slats(TEAK,1.6)],[-8.6,-6,...w(1.5)],foot(2,-6.4,TEAK,1.5),[3.2,-6.4,...w(1.5)],[14,-6.8,...w(1.5)],[19.4,-15.6,...side],[24.9,-23.4]],[[-34.2,-3.4,...w(1.5)],[-12,-25.8,...w(1.5)],[.4,-38.2,...w(1.5)],[10.9,-35.4]],
  [[-3.6,14.8,...w(1.6)],[-1,12.4,...slats(WHITE,1.8)],[2.4,8.4,...w(1.6)],[6,6.2,...w(1.6)],[14,6.4,...w(1.6)],[26.4,16,...w(1.6)],[28,27,...side],[20,42]],[[-3.6,14.8,...side],[6,42,...side],[20,42]],[[6,42,...side],[-12.6,47,...side],[-29,47.8,...side],[-37,34,...w(1.6)],foot(-34,32,TEAK,1.6),[-32.9,31.3,...w(1.6)],[-22.6,25]],
  [[-3.6,14.8,...leaf(1.6,1)],[-7.4,16.8,...w(1.6)],foot(-14,20.4,TEAK,1.6),[-15,20.9,...w(1.6)],[-22.6,25,...side],[-20.6,29.6,...side],[-12.6,47]]],
 beside:[[23.8,26,-24.4,-22.4],[9.8,12,-36.4,-34.4]],
 pools:[[-5.6,.6,-28.8,-25],[17.6,23,16,20.4],[-19.4,-15.4,24.4,26.6]],
 floors:[[-4,14,-6.2,TAR]],
 yards:[[[[-30,-3.4],[-16,-6.4],[-13,-12],[-13.6,-17],[-17,-17]],BRICKS],[[[-14.4,-5.4],[-8.6,-5.8],[-8.6,-2.6],[-14.4,-1.6]],BRICKS],[[[-8.6,-5.8],[-4,-6],[-4,-3.4],[-8.6,-2.6]],TAR],[[[-.8,12.8],[2.6,8.8],[7.8,8],[7.8,14.4],[1.6,16.6]],BRICKS],[[[15.6,9],[25.6,16.8],[24.6,22.6],[16.4,22.6]],BRICKS]],
 corners:[],lamps:[],lampSide:1,cars:[[29,-1]],
 green:[[4,18,F=>{F.bed(-6,13,-9.4,-7.6,1.1,LUSH);F.bed(4,13,4.4,5.6,.6,LUSH)}],[24,20,F=>F.bed(20,26.6,24,36,1.7,DARK)],[44,16,F=>{F.bed(36,46,8.4,11,.9,DARK);F.bed(48,54,6.6,9,.8,LUSH)}]],
 trees:[[17.6,-10,{h:6,w:4.6}],[24,34,{h:7,w:6}],[34,20,{h:6,w:5}],[38,23,{h:6.4,w:6}],[41,28,{h:6,w:5}],[40,9.6,{h:5,w:4.6}]],
 palms:[[-10.6,-24,1,7]]}

// ---------------------------------------------------------------- 1st Crescent along the slope
const slope={K:KQ,name:'1st Crescent',from:6,length:104,row:()=>1.7,zones:[[1,19,-46,-4],[-9,1,-46,-16],[18.6,95,-35.8,-4],[4,39.6,7,45],[39.6,64,7,35.8],[64,94,7,35.8],[94,108,7,35.8]],
 kerbs:{'-1':[[2.4,-3.4],[17.6,-2.1],[27.3,-1.8],[81.6,-1.8],[104.7,-3.4]],1:[[3.7,3.8],[17.2,4.9],[27.1,5.2],[81.7,5.2],[105.4,3.5]]},
 houses:[
  // brown tiles round the bend, a brick forecourt in front
  {tall:1.05,stand:[14,-13],wings:[{r:[4.6,18.4,-22,-13.8],h:4,f:1,roof:'hip',pitch:.36,over:.5,col:0x8d5f4c,win:TALL,front:[[R,8,DARKWOOD]],doors:[garage(R,14.6,4.8,WHITE)]}]},
  // red-brown metal roofs in all directions, a white one in the middle, a long pool beside them
  {stand:[31,-13],wings:[{r:[22,31.4,-33.6,-24],h:5.8,f:2,roof:'hip',pitch:.2,over:.3,col:0x8a4c3a,win:TALL},{r:[25,34.6,-24,-12],h:5.8,f:2,roof:'lean',to:['o-'],pitch:.08,over:.3,col:0x8a4c3a,win:WIDE},{r:[34.6,41,-21,-12.4],h:6.2,f:2,roof:'flat',rim:.3,col:PALE,win:WIDE},{r:[18.8,25,-21,-12.2],h:3.2,f:1,roof:'flat',rim:.2,col:0x9a5a44,win:NONE,doors:[garage(R,22,4.8,COAL)]}]},
  // flat and white, a pool on the roof terrace
  {stand:[56,-13],more:(y,F)=>basin(F,58,64.8,-30,-27.6,y+3.4),wings:[{r:[50.6,63.4,-25.6,-13.6],h:6.8,f:2,roof:'flat',rim:.3,col:0x8f9699,win:WIDE,on:[[51.4,62,-20,-15,'solar']]},{r:[47.4,67.6,-31,-25.6],h:3.4,f:1,roof:'flat',rail:'glass',rim:.25,col:PALE,win:WIDE},{r:[44.4,50.6,-20,-13.6],h:3.2,f:1,roof:'flat',rim:.2,col:ZINC,win:NONE,doors:[garage(R,47.6,4.8,WHITE)]},{r:[63.4,67.6,-21.4,-17],h:3.2,f:1,roof:'flat',rim:.2,col:ZINC,win:WIDE}]},
  // two narrow grey roofs, each on its own long plot
  {stand:[74,-14],wings:[{r:[70.8,77.6,-20.4,-14.4],h:6,f:2,roof:'flat',rim:.25,col:0xb6bbbe,win:WIDE,doors:[garage(R,74,5,COAL)]},{r:[74.4,78,-32.4,-20.4],h:6,f:2,roof:'flat',rim:.2,col:0xb6bbbe,win:TALL}]},
  {stand:[83,-13],wings:[{r:[79.8,85.4,-31.4,-12.4],h:6.2,f:2,roof:'flat',rim:.25,col:0xaab0b4,win:TALL,wins:{[R]:WIDE},front:[[R,82.4,DARKWOOD]]},{r:[91.4,94.4,-19.4,-13.6],h:3,f:1,roof:'flat',rim:.2,col:0x6f7f88,win:NONE}]},
  // grey slate behind a pergola, with a green roof on the garage
  {tall:1.1,stand:[26,21],wings:[{r:[16.8,34.6,21,32.8],h:5.8,f:2,roof:'hip',pitch:.4,over:.4,col:0x7b838a,win:TALL,wins:{[L]:WIDE}},{r:[18,31,17.4,20.8],h:2.7,post:1,slats:1,col:WHITE},{r:[33.2,39.4,13.6,21],h:3.2,f:1,roof:'flat',rim:.3,col:GREEN,win:NONE,doors:[garage(L,36.3,4.8,WHITE)]}]},
  // grey and angular
  {stand:[43,14],wings:[{r:[40.6,46,13.4,19.4],h:3.2,f:1,roof:'flat',rim:.25,col:ZINC,win:NONE,doors:[garage(L,43.3,4.6,COAL)]}]},
  {tall:1.3,stand:[75,17],wings:[{r:[68,76.4,15.6,31],h:4.6,f:1,roof:'hip',pitch:.34,over:.4,col:0x9aa0a3,win:TALL,wins:{[L]:WIDE}},{r:[76.4,89.8,21.2,32.6],h:4.6,f:1,roof:'gable',run:'d',pitch:.3,over:.4,col:0x9aa0a3,win:WIDE,front:[[L,79,DARKWOOD]]}]},
 ],
 angled:[
  [[2.6,-16.6],[-6.3,-43],[{tall:1.05,stand:[6,1],wings:[{r:[0,27.6,0,7.4],h:4,f:1,roof:'hip',pitch:.36,over:.5,col:0x8d5f4c,win:TALL}]}]],
  [[27.4,33.8],[34.4,39],[{stand:[2,1],wings:[{r:[0,8.4,0,6.4],h:4.6,f:1,roof:'flat',rim:.3,col:GREEN,win:TALL}]}]],
  [[45.6,10.6],[61.4,24.4],[{stand:[8,1],wings:[{r:[0,20.6,.4,11],h:4.8,f:1,roof:'hip',pitch:.34,over:.4,col:0x8d9498,win:WIDE,front:[[L,4,DARKWOOD]]}]}]]],
 lines:[
  // towards the sea
  [[-3.6,-15.6,...w(1.4)],[1.4,-9.6,...w(1.4)],[5.2,-6.4,...bars(1.6,WHITE)],[11.6,-5.6,...w(1.4)],[13,-5.4,...bars(1.6,WHITE)],[18.4,-4.8]],[[18.4,-4.8,...bars(1.7,COAL)],[24.8,-4.6,...w(1.8)],foot(32,-4.4,TEAK,1.8),[33.2,-4.4,...w(1.8)],[44,-4.4]],[[18.4,-4.8,...side],[18.4,-35.6]],
  [[-3.6,-15.6,...w(1.4)],[-13.1,-45.1]],[[44,-4.4,...side],[44,-35.6]],[[44,-4.4,...w(1.8)],[45,-4.4,...slats(WHITE,1.9)],[50.4,-4.4,...w(1.8)],foot(58,-4.4,GREY,1.8),[59.2,-4.4,...w(1.8)],[68.6,-4.4]],[[68.6,-4.4,...side],[68.6,-35.6]],
  [[68.6,-4.4,...w(1.8)],[71,-4.4,...slats(COAL,1.8)],[77,-4.4,...w(1.8)],[78.8,-4.4]],[[78.8,-4.4,...side],[78.8,-35.6]],[[78.8,-4.4,...w(1.8)],foot(82,-4.4,TEAK,1.8),[83.2,-4.4,...w(1.8)],[88,-4.6,...slats(TEAK,1.8)],[93,-5,...w(1.8)],[95.4,-5.2]],[[95.4,-5.2,...side],[95.4,-35.6]],[[18.4,-35.6,...side],[95.4,-35.6]],
  // towards the mountain
  [[4.8,12.6,...w(1.5)],[8,6.7,...w(1.5)],[20.6,7.4,...slats(WHITE,1.8)],[26,7.6,...w(1.7)],[32.8,7.6,...slats(WHITE,1.8)],[38.6,7.6,...w(1.7)],[40,7.6]],[[4.8,12.6,...w(1.5)],[.6,23.6,...w(1.5)],[4,28,...w(1.5)],[24,43.6]],[[24,43.6,...side],[34,44.6,...side],[40,35.6]],[[40,7.6,...side],[40,35.6]],
  [[40,7.6,...slats(COAL,1.8)],[46.6,7.6,...w(1.8)],foot(49,7.6,TEAK,1.8),[50.2,7.6,...w(1.8)],[64.6,7.6]],[[64.6,7.6,...side],[64.6,35.6]],[[64.6,7.6,...leaf(1.7,1)],[68.6,7.6,...slats(WHITE,1.8)],[73.6,7.6,...w(1.7)],foot(79,7.6,TEAK,1.7),[80.2,7.6,...w(1.7)],[94.4,7.2]],[[94.4,7.2,...side],[94.8,35.6]],[[40,35.6,...side],[64.6,35.6,...side],[94.8,35.6]]],
 beside:[[-14.4,-11.8,-46.4,-43.8],[94.8,96,-6,-4.6],[94.8,96,-36.4,-35],[93.8,95.4,6.4,8],[94,95.6,35,36.4]],
 pools:[[41.8,43.4,-33.6,-18.4],[63.8,67.4,-15.6,-10.4],[85.8,91.2,-16,-13.8],[25.2,28.8,10,16],[57.4,62.2,10.4,12.6],[84.4,91.6,11,16.6]],
 floors:[[5,11.6,-12,BRICKS],[11.6,18.4,-13.4,BRICKS],[18.4,24.8,-12,COBBLE],[24.8,45,-4.2,TAR],[45,50.4,-13.4,COBBLE],[50.4,71,-4.2,TAR],[71,77,-14.2,COBBLE],[77,88,-4.2,TAR],[88,93,-13.4,COBBLE],[93,95.4,-5,TAR],
  [7.4,20.6,7.2,TAR],[20.6,26,9.6,COBBLE],[26,32.8,7.4,TAR],[32.8,38.6,13.4,COBBLE],[38.6,40.2,7.4,TAR],[40.2,46.6,13.2,COBBLE],[46.6,68.6,7.4,TAR],[68.6,73.6,15.4,COBBLE],[73.6,94,7.2,TAR]],
 yards:[[55,63.4,8.6,13.6,TILE],[82.6,93.4,9.6,20,BRICKS],[18,31,16.4,20.8,TILE],[69,73.6,-32,-21,TILE],[56,67.8,-13.4,-8.6,TILE]],
 corners:[[[[4.8,12.6],[8,6.5]],[[1.4,8],[3.8,3.9]]]],lamps:[],lampSide:-1,cars:[[29.5,1],[62,-1],[80,1]],
 green:[[12,20,F=>{F.bed(2,6.6,14,22,1.2,LUSH);F.bed(9,20,9,11,1.3,DARK);F.bed(-1,3,-13,-10,.8,DARK)}],[36,16,F=>{F.bed(26,43,-8.4,-6,1.4,DARK);F.bed(47,56,9,9.8,.9,LUSH)}],[78,14,F=>{F.bed(66,68,9,30,1.5,DARK);F.bed(80,88,-9,-6,1.2,LUSH)}]],
 trees:[[13,13.4,{h:6,w:5}],[8,20,{h:5.6,w:4.6}],[10,30,{h:6,w:5}],[16,38,{h:7,w:6}],[23.6,12.6,{h:4.6,w:3}],[29,-6.8,{h:7,w:7}],[37,-7,{h:7,w:7}],[55,-8,{h:7,w:7}],[36,-29,{h:6,w:5}],[80,10.4,{h:5.6,w:4.6}],[66.6,23,{h:6.4,w:3.6}],[62,30,{h:6.6,w:5}],[47,31,{h:7,w:6}],[83,-7,{h:7,w:6}],[91,-26,{h:6.4,w:5}],[10,-34,{h:6.6,w:5}],[15,-29,{h:6,w:5}],[-6,-16.4,{h:3.6,w:3}]],
 palms:[[17,-7,1,6],[60.8,-8,1,5.4],[65,-33,1,7]]}

const lower={K:KR,name:'1st Crescent, lower part',from:2,length:76,row:d=>-.045*d,zones:[[-6.4,14,-37,-5],[14,42,-37,-5],[42,72.4,-37,-6.4],[72.4,98,-38,-8.4],[-12,36,4,35.6],[36,55,3,35.6],[54.8,90,3,36]],
 kerbs:{'-1':[[.1,-3.4],[48,-5.7],[76.4,-7]],1:[[-.2,3.5],[43.8,1.5],[76.4,0]]},
 houses:[
  // grey roofs of several heights
  {stand:[3,-17],wings:[{r:[1,10.2,-20.6,-16.8],h:6.2,f:2,roof:'flat',rim:.3,col:0x8a8f92,win:WIDE},{r:[4.8,10.4,-33.4,-20.6],h:6.4,f:2,roof:'lean',to:['d+'],pitch:.06,over:.2,col:0x7c8184,win:TALL},{r:[0,4.8,-29,-20.6],h:6.2,f:2,roof:'lean',to:['d-'],pitch:.1,over:.2,col:0x8d999f,win:TALL},{r:[-4.8,2.4,-34,-29],h:5.8,f:2,roof:'hip',pitch:.36,over:.3,col:0x8a8f92,win:TALL}]},
  {stand:[-3,-14],wings:[{r:[-5.4,.4,-19,-14.4],h:6.2,f:2,roof:'flat',rim:.2,col:0x9a9f9f,win:NONE,doors:[garage(R,-2.5,4.6,COAL)]}]},
  // white and dark flat roofs round a court
  {stand:[30,-16],wings:[{r:[29,39.6,-26.6,-17.8],h:6.2,f:2,roof:'lean',to:[R],pitch:.06,over:.3,col:0x5d5f60,win:WIDE},{r:[19.8,33,-30.6,-26.6],h:6.2,f:2,roof:'flat',rim:.25,col:PALE,win:TALL},{r:[19.8,24,-26.6,-17.8],h:3.2,f:1,roof:'flat',rim:.2,col:PALE,win:TALL,doors:[garage(R,21.9,3.4,WHITE)]},{r:[24.6,29,-20.4,-15.8],h:3.2,f:1,roof:'flat',rim:.2,col:PALE,win:WIDE,front:[[R,26.6,DARKWOOD]]}]},
  // an old dark hip roof, low and wide
  {stand:[57,-20],wings:[{r:[46.6,62,-27.6,-20.6],h:3.4,f:1,roof:'hip',pitch:.42,over:.5,col:0x4f4d4b,win:TALL,front:[[R,60,DARKWOOD]]},{r:[62,68.6,-27.2,-21.4],h:3.2,f:1,roof:'gable',run:'d',pitch:.42,over:.4,col:0x4f4d4b,win:TALL}]},
  {stand:[56,-14],wings:[{r:[54,58.2,-16,-12.6],h:2.6,post:1,col:0x3f7f78}]},
  {stand:[86,-14],wings:[{r:[81.6,95.6,-27,-14.4],h:3.8,f:1,roof:'hip',pitch:.42,over:.5,col:0x55524f,win:TALL,wins:{[R]:WIDE},front:[[R,86,DARKWOOD]]},{r:[75.4,81.6,-31.4,-18],h:3.2,f:1,roof:'lean',to:['d-'],pitch:.06,over:.2,col:0xb4b8b9,win:NONE,doors:[garage(R,78.5,4.8,WHITE)]}]},
  // brown tiles on a big plot
  {tall:1.35,stand:[-1,21],wings:[{r:[-10.6,9,22,31],h:3.6,f:1,roof:'hip',pitch:.36,over:.5,col:0x7f5247,win:TALL,wins:{[L]:WIDE},front:[[L,-1,DARKWOOD]]},{r:[-9.6,-4,18.6,22],h:3.3,f:1,roof:'gable',run:'o',pitch:.36,over:.3,col:0x7f5247,win:TALL}]},
  // dark and flat behind a white garage
  {stand:[26,21],wings:[{r:[20,32.6,24.4,33],h:5.8,f:2,roof:'lean',to:['o+'],pitch:.06,over:.2,col:0x4a5056,win:TALL,wins:{[L]:WIDE}},{r:[24.6,31.6,20,24.4],h:3.2,f:1,roof:'flat',rail:'glass',rim:.2,col:0x8a8f92,win:WIDE}]},
  {stand:[31,8],wings:[{r:[28.6,34.6,7.6,14.6],h:3,f:1,roof:'flat',rim:.2,col:PALE,win:NONE,doors:[garage(L,31.6,4.8,WHITE)]}]},
  // three long white roofs side by side
  {stand:[43,11],wings:[{r:[37,45,10.6,20.4],h:3.4,f:1,roof:'lean',to:['d-'],pitch:.06,over:.2,col:0xc6cacb,win:TALL,doors:[garage(L,41.6,4.8,WHITE)],front:[[L,38,DARKWOOD]]},{r:[45,50.4,10.6,20.4],h:4.2,f:1,roof:'lean',to:['d+'],pitch:.06,over:.2,col:PALE,win:WIDE},{r:[37,46.8,20.4,34],h:5.6,f:2,roof:'gable',run:'o',pitch:.1,over:.2,col:0xc6cacb,win:TALL}]},
 ],
 angled:[
  // a dark gable in the middle of the bend, with a wide brick forecourt
  [[61.2,18.4],[72.4,14.6],[{stand:[8,1],wings:[{r:[0,12,0,12],h:3.8,f:1,roof:'gable',run:'d',pitch:.24,over:.5,col:0x5a5c5b,win:WIDE,front:[['d+',5,DARKWOOD]]},{r:[4,12,-1.8,0],h:2.6,post:1,col:PALE}]}]]],
 lines:[
  // towards the sea
  [[-8.8,-5.9,...w(1.7)],[-5.4,-6,...slats(COAL,1.8)],[.4,-6,...w(1.7)],foot(6,-6.2,TEAK,1.7),[7.2,-6.3,...w(1.7)],[14,-6.6]],[[14,-6.6,...side],[14,-36.8]],[[14,-6.6,...leaf(1.7,1)],[19.6,-6.9,...slats(TEAK,1.8)],[24.4,-7.1,...w(1.7)],foot(27,-7.2,TEAK,1.7),[28.2,-7.2,...w(1.7)],[42,-8]],[[42,-8,...side],[42,-36.8]],
  [[42,-8,...leaf(1.6,1)],foot(56,-8.6,TEAK,1.6),[57.2,-8.6,...leaf(1.6,1)],[61.8,-8.8,...bars(1.6,WHITE)],[68.4,-9.2,...w(1.6)],[72.4,-9.4]],[[72.4,-9.4,...side],[72.4,-36.8]],[[72.4,-9.4,...w(1.5)],[75,-9.5,...bars(1.6,COAL)],[80.6,-9.2,...w(1.5)],foot(85,-7.8,TEAK,1.5),[86,-7.4,...w(1.5)],[91.4,-3.8,...w(1.5)],[94.8,-.6,...side],[98.4,-10,...side],[98.4,-36.8]],
  [[-8.8,-36.8,...side],[14,-36.8,...side],[42,-36.8,...side],[72.4,-36.8,...side],[98.4,-36.8]],
  // towards the mountain
  [[-12.2,5.6,...w(1.6)],[-9.6,5.6,...bars(1.7,WHITE)],[-5,5.6,...w(1.6)],foot(4,5.4,TEAK,1.6),[5.2,5.4,...w(1.6)],[18.6,4.8]],[[18.6,4.8,...side],[18.6,35.4]],[[18.6,4.8,...w(1.7)],foot(23,4.6,TEAK,1.7),[24.2,4.6,...w(1.7)],[28.6,4.4,...slats(WHITE,1.8)],[34.6,4.2,...w(1.7)],[35.8,4.1]],[[35.8,4.1,...side],[35.8,35.4]],
  [[35.8,4.1,...w(1.6)],[38.6,3.9,...slats(TEAK,1.7)],[44.4,3.7,...w(1.6)],[55,3.3]],[[55,3.3,...side],[55,35.6]],[[-15,35.4,...side],[18.6,35.4,...side],[35.8,35.4,...side],[55,35.6]],
  [[55,3.3,...w(1.6)],[70,2.5,...w(1.2)],[74,2.4,...bars(1.6,WHITE)],[79,2.7,...leaf(1.1,1)],[84.4,4.9,...leaf(1.1,1)],[88.4,8.8,...leaf(1.1,1)],[90.4,12.6,...leaf(1.1,1)],[90.6,17,...leaf(1.1,1)],[87.6,23.6]]],
 beside:[[-9.6,-8,-6.8,-5],[-9.6,-8,-37.6,-36],[-13,-11.4,4.8,6.4],[-15.8,-14.2,34.6,36.2],[86.6,88.6,22.6,24.6]],
 pools:[[11,13.4,-30.6,-24.4],[21.6,26.6,11.4,15.4],[51.4,54,17,22.6],[59.4,68.4,6,10.8],[83,90,-35.6,-32]],
 floors:[[-5.4,.4,-14.2,COBBLE],[.4,19.6,-6.2,TAR],[19.6,24.4,-17.6,BRICKS],[24.4,61.8,-7,TAR],[61.8,68.4,-20.4,TAR],[68.4,75,-9,TAR],[-5,18.6,4.8,TAR],[18.6,28.6,4.6,TAR],[28.6,34.6,7.4,COBBLE],[34.6,38.6,4,TAR],[38.6,44.4,10.4,BRICKS],[44.4,55,3.4,TAR],[55,74,2.4,TAR]],
 yards:[[-9.4,-5.2,5.8,18.4,COBBLE],[75,81,-17.8,-9.6,BRICKS],[81,90,-14.2,-9,BRICKS],[56.4,72,4.6,13.6,BRICKS],[74,84,2.8,22,BRICKS],[56.6,84,30.4,34.8,BRICKS],[74,84,22,30.4,BRICKS],[20.4,27.8,10.4,19.8,TILE],[10.6,13.8,-32,-19,BRICKS],[82,96.6,-32,-28,BRICKS]],
 corners:[[[[75,-9.3],[80.6,-9],[86,-7.2],[91.4,-3.6],[94.8,-.4]],[[76.4,-7],[81.2,-6.4],[86.3,-4.7],[89.3,-3.1],[95.5,2.8]]],[[[74,2.2],[79,2.5],[84.4,4.7],[88.4,8.6],[90.4,12.6]],[[74.6,.1],[79.5,.4],[85.7,2.9],[90.3,7.4],[92.7,11.3]]]],
 lamps:[],lampSide:-1,cars:[[31,-1],[10,1],[50,1]],
 green:[[6,14,F=>{F.bed(6,13.4,-12,-8.4,1.4,DARK);F.bed(0,14,6.6,8.4,1.4,DARK)}],[36,14,F=>F.bed(29,41,-12,-9.4,1.4,DARK)],[52,16,F=>{F.bed(45,53,-14,-10,1.5,DARK);F.bed(47,53,5,7,1,LUSH)}],[84,24,F=>{F.bed(85,88.6,12,20,.8,LUSH);F.bed(69,73,-30,-12,1.5,DARK)}]],
 trees:[[4,-9.4,{h:7.6,w:7}],[12,-10,{h:7.4,w:7}],[17,-12,{h:7,w:6}],[36,-11,{h:7,w:6.4}],[49,-12,{h:7,w:7}],[70.4,-13,{h:7,w:5}],[70,-24,{h:6.6,w:4.4}],[2,9.6,{h:7.6,w:7}],[14.6,10,{h:7,w:6}],[13.6,24,{h:7,w:6}],[13,30.6,{h:6.6,w:5}],[51,6.8,{h:6,w:6}],[44,-29,{h:7,w:5}],[36,-33,{h:6.6,w:6}]],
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
  // white with roofs of glass, brown garages at the street
  {stand:[26,-8],wings:[{r:[21,31,-12.4,-7.8],h:2.8,f:1,roof:'flat',rim:.2,col:0x7d6250,win:NONE,doors:[garage(R,26,6,COAL)]}]},
  {stand:[33,-13],wings:[{r:[25.4,34,-22,-12.8],h:6,f:2,roof:'flat',rim:.25,col:PALE,win:WIDE,on:[[26.4,33,-21,-17.6,'solar']]},{r:[34,41.6,-20.2,-11.6],h:6,f:2,roof:'flat',rim:.25,col:PALE,win:WIDE,on:[[34.8,40.6,-19,-13,'glass']]},{r:[37,43,-31.4,-20.2],h:5.8,f:2,roof:'flat',rim:.2,col:0xd6d9d8,win:TALL}]},
  // red tiles
  {tall:1.25,stand:[55,-9],wings:[{r:[45.6,61.4,-20.4,-9.6],h:3.4,f:1,roof:'hip',pitch:.36,over:.5,col:RED,win:TALL,front:[[R,50.4,DARKWOOD]]},{r:[61.4,69,-19.4,-13.6],h:3.1,f:1,roof:'lean',to:['o-'],pitch:.12,over:.3,col:RED,win:NONE,doors:[garage(R,65.4,5,WHITE)]}]},
  {stand:[61,16],wings:[{r:[55.6,67.8,16.4,28],h:3.4,f:1,roof:'hip',pitch:.4,over:.5,col:RED,win:TALL,front:[[L,60,DARKWOOD]]},{r:[67.8,73,20.8,26.4],h:2.8,f:1,roof:'flat',col:0xa8463c,win:SMALL},{r:[64.6,72.6,28,35],h:3.4,f:1,roof:'lean',to:['o-'],pitch:.1,over:.2,col:0xa8463c,win:TALL}]},
  // brown tiles in the last garden
  {stand:[84,16],wings:[{r:[81.4,89.6,15.6,26],h:3.4,f:1,roof:'hip',pitch:.42,over:.5,col:0x6f4f42,win:TALL,front:[[L,84,DARKWOOD]]},{r:[75.6,83,24,34],h:3.4,f:1,roof:'hip',pitch:.42,over:.5,col:0x6f4f42,win:TALL},{r:[75.8,81.4,16,20],h:2.7,f:1,roof:'flat',col:GREY,win:NONE,doors:[garage(L,78,3.4,WHITE)]}]},
 ],
 angled:[
  [[20.8,-17.4],[5.4,-26.4],[{stand:[8,1],wings:[{r:[0,17.6,.2,8],h:6.6,f:2,roof:'flat',rim:.3,col:PALE,win:WIDE,decks:[['o-',.4,17,3.4,1.4,'glass']]}]}]],
  [[43.4,14],[51,20.6],[{stand:[5,1],wings:[{r:[0,10,0,14.4],h:5.6,f:2,roof:'gable',run:'d',pitch:.1,over:.3,col:0xb3b8ba,win:WIDE,on:[[5.4,9,3,12,'solar']],front:[[L,3,DARKWOOD]]}]}]]],
 lines:[
  [[-34.6,-.8,...side],[-22,-.4,...w(1.6)],[-17,-.2,...w(1.6)],[-13.8,-4.6,...w(1.6)],[-16.6,-14,...w(1.6)],[-18,-21.6,...side],[-34.6,-21.6]],[[-34.6,-.8,...side],[-34.6,-21.6]],
  [[-12.6,-9,...w(1.7)],[-9.4,-6.6,...slats(WHITE,1.8)],[-3.6,-5.8,...w(1.7)],[1.4,-6.6]],[[-12.6,-9,...side],[-12.6,-43.8]],[[1.4,-6.6,...side],[1.4,-43.8]],[[1.4,-6.6,...leaf(1.7,1)],foot(11,-6.8,TEAK,1.7),[12.2,-6.8,...w(1.7)],[14,-6.8,...slats(WHITE,1.8)],[19.8,-6.7,...w(1.7)],[21.2,-6.7]],[[21.2,-6.7,...side],[21.2,-43.8]],
  [[21.2,-6.7,...w(1.2)],[23,-6.6,...bars(1.6,COAL)],[29.4,-6.6,...w(1.7)],foot(32,-6.6,TEAK,1.7),[33.2,-6.6,...leaf(1.7,1)],[43.6,-6.4]],[[43.6,-6.4,...side],[43.6,-43.8]],[[-12.6,-43.8,...side],[1.4,-43.8,...side],[21.2,-43.8,...side],[43.6,-43.8]],
  [[43.6,-6.4,...leaf(1.6,1)],[62.4,-6.1,...bars(1.6,WHITE)],[68.4,-6,...leaf(1.6,1)],[76,-6]],[[76,-6,...side],[76,-33.4]],[[43.6,-33.4,...side],[76,-33.4]],
  [[-4.6,8.4,...leaf(1.1,1)],[4,5.2,...leaf(1.1,1)],[5.4,4.9,...bars(1.6,WHITE)],[10,4.9,...leaf(1.4,1)],[27,5]],[[27,5,...side],[31.8,25.2,...side],[44.4,39.4,...side],[51.8,38]],
  [[27,5,...leaf(1.7,1)],[39.6,5.2,...slats(WHITE,1.8)],[47.6,5.3,...w(1.7)],[51.8,5.4]],[[51.8,5.4,...side],[51.8,38]],[[51.8,5.4,...leaf(1.7,1)],foot(60,5.5,TEAK,1.7),[61.2,5.5,...leaf(1.7,1)],[68,5.6,...bars(1.7,WHITE)],[73,5.7,...w(1.7)],[74,5.7]],[[74,5.7,...side],[74,38]],
  [[74,5.7,...w(1.6)],[75.4,5.7,...bars(1.6,WHITE)],[80,5.7,...leaf(1.6,1)],[91.6,5.7]],[[91.6,5.7,...side],[91.6,38]],[[51.8,38,...side],[74,38,...side],[91.6,38]]],
 beside:[[-5.6,-3.6,7.4,9.4]],
 pools:[[-16.4,-14.4,-9,-4.6],[16.8,20.6,-32.4,-29],[32.2,35.6,-33,-28],[33,42,10.8,13]],
 floors:[[14,19.8,-10.6,COBBLE],[19.8,23,-6.4,TAR],[23,29.4,-7.6,BRICKS],[29.4,62.4,-6.2,TAR],[62.4,68.4,-13.4,BRICKS],[68.4,76,-5.8,TAR],[10,39.6,4.7,TAR],[39.6,47.6,9.6,BRICKS],[47.6,68,5.2,TAR],[68,73,20.6,BRICKS],[73,76,5.5,TAR]],
 yards:[[[[-9.4,-6.4],[-3.6,-5.6],[-3.6,-14.8],[-9.4,-14.8]],COBBLE],[31.6,43,9,15.4,TILE],[75.8,79.8,6,15.8,BRICKS],[[[5.4,2.6],[10,2.5],[10,9],[5.4,9]],BRICKS]],
 corners:[],lamps:[],lampSide:-1,cars:[[36,-1],[57,-1],[24,1]],
 green:[[-6,20,F=>{F.bed(-2.6,1,-14,-8,1.5,DARK);F.bed(2,10,-15,-8.4,1.6,DARK)}],[38,16,F=>{F.bed(34,43,-10.4,-8,1.6,DARK);F.bed(28.6,38,6.4,8.4,1.6,DARK)}],[62,20,F=>{F.bed(45,60,-8.4,-7.2,1.2,DARK);F.bed(53,66,7,10,1.6,DARK);F.bed(82,91,7,10,1.6,DARK)}]],
 trees:[[-10.6,-11.6,{h:5,w:4}],[3,-12,{h:7.4,w:7}],[8.4,-11,{h:7,w:6}],[4,-20,{h:7,w:5}],[24,-27,{h:7,w:6}],[37,-8.6,{h:6.4,w:5}],[44.6,-26,{h:7,w:5}],[56,-26,{h:7,w:7}],[66,-26,{h:7,w:7}],[72,-9.6,{h:6,w:5}],[31,8.6,{h:7.4,w:7}],[56,10,{h:7,w:7}],[64,10.6,{h:6.6,w:6}],[86,10,{h:7,w:7}],[88,31,{h:7,w:6}],[48,31,{h:7,w:6}],[57,33,{h:7,w:6}]],
 palms:[[29,-34,1,7],[73,-16.6,1,7],[21,23,1,7]]}

CITY.sideStreets('linkCrescent',[link,pools,first,slope,lower,end])
}
