'use strict' // keeps the names of the functions below out of the game's own
// The Drive and the lower end of Central Drive in Camps Bay, with everything between them down to Farquhar Road. The plots, roofs,
// pools and yards are laid out by eye from aerial pictures of September 2026, which were looked at only, on the open outlines of
// the map, and the heights are those of the City's laser survey (city/heights.js). The fronts, walls and gates were looked up from
// the street itself in September 2026's pictures, which were looked at only too. city/lincoln-park.js has the
// notation of these tables and puts them into the squares.
//
// E and H are Central Drive, where it goes on from city/central-drive.js: E down to the bend, H from the bend to Farquhar Road.
// T, S and G are The Drive from The Meadway to Farquhar Road, in three stretches because it bends twice. In all of them d runs
// south and the mountain is on the side below zero. The park and the tennis courts across The Drive belong to the map.
{
const kit=(O,U)=>{let l=Math.hypot(...U);return CITY.kit(O,U.map(v=>v/l),{sparse:1})}
const KE=kit([-382.2,4058.9],[-22.6,49.7]),KH=kit([-412.7,4120.2],[-140.4,137.5]),KT=kit([-480.7,3960.9],[30.5,80]),KS=kit([-454.4,4082.2],[-68.1,37.9]),KG=kit([-522.5,4120.1],[-54.2,50.7])
const {garage,w,side,leaf,bars,slats,timber}=CITY.sideStreets.words
const WHITE=0xf1efe9,CREAM=0xe6d9bd,GREY=0xa9abaa,COAL=0x43474a,BLACK=0x24282a,TEAK=0x7a5234,DARKWOOD=0x4c3a2c,SLATE=0x5b6068,ZINC=0x9ba2a5,WATER=0x4fa9b4,BLUE=0x8d9ca2,GREEN=0x6c8a6a,PALE=0xdedfdc,CONCRETE=0xaeaaa1,TERRA=0xa3573f,BROWN=0x86685a,RED=0x9a4038,DUSK=0x44484d,HONEY=0x9c6238,PEACH=0xe3c5b2,BRICK=0x9c5f47
const RUBBLE={stone:1,col:0xa8835f,cap:0xa8835f},FAWN={col:0xcdb7a2,cap:0xcdb7a2},ASH={col:0x909396,cap:0x909396},PUTTY={col:0xb5b3ab,cap:0xb5b3ab},IRON={col:0x6f7375,cap:0x6f7375},SAND={stone:1,col:0xc4b799,cap:0xc4b799},REDBRICK={col:BRICK,cap:BRICK} // walls as they are on the street itself
const BRICKS=2,TILE=3,TAR=4,COBBLE=5
const LUSH=[0xd4ea86,0xb8d674,0xe4f0a0,0xa6c668],DARK=[0x9cc070,0x88ac60,0x7fa05c]
const NONE=0,WIDE=[4.2,.82,.12,2.6],TALL=[2.6,.55,.3,2.5],SMALL=[3.4,.34,.95,2.2]
const R='o+',L='o-'
const basin=(F,d0,d1,o0,o1,y)=>F.box((d0+d1)/2,(o0+o1)/2,y,.16,d1-d0,o1-o0,WATER,{type:13}) // a pool on a terrace
const foot=(d,o,col=DARKWOOD,h=1.9)=>[d,o,'gate',{h,col,type:7,pier:WHITE}] // a narrow gate for people

// ---------------------------------------------------------------- Central Drive from the green cottages down to the bend
const upper={K:KE,name:'Central Drive, middle',from:12,length:54,zones:[[9.6,60,-47.6,-5],[60,64,-47.6,-14],[9,33,5,46],[32,56,5,48]],
 kerbs:{'-1':[[-.1,-3.5],[55.2,-3.5]],1:[[.2,3.5],[54.3,3.5]]},
 houses:[
  // dark flat boxes of different height round a parking place, another house with a long pool above them
  {tall:1.14,stand:[18,-9],wings:[{r:[11.2,16.6,-22.4,-10.4],h:6.8,f:2,roof:'flat',rim:.25,col:COAL,win:WIDE,decks:[[R,11.4,16.4,3.4,1.2,'glass']]},{r:[16.6,25,-22,-10.4],h:7.6,f:2,roof:'flat',rim:.35,col:COAL,win:WIDE,doors:[garage(R,20.8,5,COAL)],skins:[[R,17,24.6,3.4,7,GREY,21]]},{r:[9.8,14.6,-28.4,-22.4],h:6.8,f:2,roof:'flat',rim:.2,wall:GREY,col:COAL,win:SMALL}]},
  {stand:[18,-28],more:(y,F)=>basin(F,15.6,25,-32.2,-29.8,y+3.2),wings:[{r:[11.8,26.8,-33.4,-28.8],h:3.1,f:1,roof:'flat',rail:'glass',rim:.1,wall:GREY,col:COAL,win:NONE},{r:[11.8,26.8,-45.6,-33.4],h:6.8,f:2,roof:'flat',rim:.3,col:COAL,win:WIDE}]},
  // two white floors above an open parking floor, a dark frame round the balconies in the middle; a plain dark roof behind
  {stand:[40,-8],wings:[{r:[32.6,48.8,-17.8,-10],h:9.6,f:3,roof:'flat',rim:.25,col:COAL,win:WIDE,dark:1,doors:[garage(R,36.6,7,DUSK,8,2.5),garage(R,44.8,7,DUSK,8,2.5)],decks:[[R,37,44,3.25,1,'solid'],[R,37,44,6.45,1,'solid'],[R,36.4,44.6,9.5,1.1,0,DUSK]],skins:[[R,36.4,37,3.1,9.5,DUSK,8],[R,44,44.6,3.1,9.5,DUSK,8]]},{r:[35.6,45.6,-26.4,-17.8],h:7.4,f:2,roof:'flat',rim:.25,col:COAL,win:TALL}]},
  {stand:[39,-32],wings:[{r:[32,45.6,-45.6,-34],h:6.2,f:2,roof:'flat',rim:.25,col:COAL,win:WIDE,decks:[[R,32,45.6,3.1,1.4,'glass']]}]},
  // a grey-brown hip roof on the bend
  {tall:1.18,stand:[56,-7],wings:[{r:[51.4,62.6,-23,-9.8],h:6.3,f:2,roof:'hip',pitch:.42,over:.4,col:0x75706c,wall:0xeee6d8,win:TALL,skins:[[R,52.6,53.1,3.6,5.6,0x7a3f2a,21],[R,54.6,55.1,3.6,5.6,0x7a3f2a,21],[R,57.4,57.9,3.6,5.6,0x7a3f2a,21],[R,59.4,59.9,3.6,5.6,0x7a3f2a,21]]},{r:[54.6,59.4,-10,-7.4],h:3,f:1,roof:'flat',rail:'bars',rim:.15,win:NONE,doors:[garage(R,57,3.2,WHITE)]}]},
  // a long white house from street to street: two floors here, four above The Drive
  {stand:[22,12],wings:[{r:[17,28,14.6,24.4],h:6.6,f:2,roof:'flat',rim:.25,col:PALE,win:WIDE,front:[[L,24,DARKWOOD]]},{r:[27.4,30,11,17],h:6.2,f:2,roof:'flat',rim:.2,col:PALE,win:SMALL},{r:[20.6,31.6,24.4,32.4],h:7.4,f:2,roof:'flat',rim:.25,col:PALE,win:WIDE}]},
  {stand:[26,45],wings:[{r:[20.6,33.2,32.4,41.6],h:12,f:4,roof:'flat',rim:.25,col:PALE,win:WIDE,decks:[[R,20.8,33,6.4,1.4,'glass']]},{r:[22.4,30.4,41.6,45.8],h:3.1,f:1,roof:'flat',rail:'glass',rim:.15,col:SLATE,win:NONE,doors:[garage(R,26.4,5,COAL)]}]},
  // low brown roofs round small courts
  {tall:1.35,stand:[40,9],wings:[{r:[35.6,40.6,11.4,22],h:2.9,f:1,roof:'hip',pitch:.45,over:.4,col:BROWN,win:TALL}]},
 ],
 angled:[[[44.1,8.7],[50.5,10],[{tall:1.35,stand:[8,-1],wings:[{r:[0,6.5,0,15],h:2.9,f:1,roof:'hip',pitch:.45,over:.4,col:BROWN,win:TALL},{r:[-1.4,17,11.6,18],h:2.9,f:1,roof:'hip',pitch:.45,over:.4,col:BROWN,win:TALL},{r:[8.4,11.4,1.9,12],h:2.7,f:1,roof:'gable',run:'o',pitch:.45,over:.3,col:BROWN,win:SMALL,front:[[L,9.9,DARKWOOD]]},{r:[13.2,19,.4,25.6],h:2.9,f:1,roof:'hip',pitch:.45,over:.4,col:BROWN,win:TALL,on:[[17,18.6,17,20,'solar']]}]}]]],
 lines:[
  [[9.4,-6.4,...w(1.9)],[16.4,-6.2,...slats(COAL,2)],[23.4,-6.2,...leaf(1.5,1)],foot(24.8,-6.2,COAL),[26,-6.2,...leaf(1.5,1)],[28.8,-6.2]],[[28.8,-6.2,...side],[28.8,-48]],[[8.2,-48,...side],[28.8,-48,...side],[49.6,-48]],
  [[28.8,-6.2,...leaf(1.4,1)],[31.6,-6.2,...w(1.7,{col:DUSK,cap:DUSK})],[31.6,-10.4,...w(1.7,{col:DUSK,cap:DUSK})],[32.8,-10.4]],[[48.6,-10.2,...w(1.7,{col:DUSK,cap:DUSK})],[49.6,-10.2]],[[49.6,-6.2,...w(1.8,{col:DUSK,cap:DUSK})],[49.6,-10.2,...side],[49.6,-48]],[[49.6,-6.2,...bars(2)],[54.6,-6.5,...w(1.7)],[54.6,-7.4]],
  [[9.4,6.6,...w(1.9)],foot(18.6,6.7,BLACK),[19.8,6.7,...w(1.9)],[23.6,6.8,...slats(BLACK,1.9)],[28.2,6.9,...w(1.9)],[32.6,6.9]],[[32.6,6.9,...side],[35,22,...side],[37.4,41]],
  [[32.6,6.9,...bars(1.8,WHITE)],[37.2,6.9,...w(1.9,{piers:6.2,cap:0xb3a48f})],foot(52,6.9,TEAK,1.8),[53.2,6.9,...w(1.9)],[55,7]],
  // the ends of these two plots on The Drive
  [[30.4,45,...w(1.9)],[34.6,43.6,...w(1.9)],[37.4,41,...w(1.9)],[42.4,44.4,...slats(TEAK,1.9)],[46.6,47.4,...w(1.9)],[47.9,48.6,...w(1.9)],[54.7,50.3]]],
 beside:[[8.8,10,-7,-5.8],[7.6,8.8,-48.6,-47.4],[8.8,10,6,7.2],[54,56,6.4,8],[54,56,49.4,51]],
 pools:[[10.6,16,-9.8,-7.8],[52.4,56,-30.4,-25.6]],
 floors:[[12,16.4,-6,TAR],[16.4,23.4,-10.3,COBBLE],[23.4,31.6,-6,TAR],[31.6,49.5,-9.9,COBBLE],[49.5,54.4,-7.2,COBBLE],[9.8,23.6,6.5,TAR],[23.6,28.2,10.8,COBBLE],[28.2,32.8,6.7,TAR],[32.8,37.2,11.2,COBBLE],[37.2,54.4,6.7,TAR]],
 yards:[[10,16.4,-10.3,-7.2,TILE],[25,28.4,-28,-6.4,COBBLE],[17,24,9,14.4,TILE],[41.4,49.6,28,34,BRICKS],[42.6,48,36,45,BRICKS]],
 corners:[],lamps:[],lampSide:-1,cars:[[16,1],[44.6,1],[50,1],[35,-1]],
 green:[[14,10,F=>{F.bed(10.4,16.6,8,10.4,.8,LUSH);F.bed(29.2,31,-9.4,-7.4,1,DARK)}],[46,12,F=>F.bed(41.4,51,7.6,8.4,.9,[...LUSH,...DARK])],[34,26,F=>F.bed(33.4,34.6,24,36,1.6,DARK)]],
 trees:[[10,5.2,{h:5,w:4.4}],[18.6,5.2,{h:8,w:8,low:.36}],[28.6,5.3,{h:6,w:5}],[13.8,18.6,{h:6.6,w:5}],[17.4,30,{h:6.6,w:4.6}],[31.4,-24,{h:6,w:4}],[39,30,{h:6.6,w:5.4}],[47.6,-36,{h:6.6,w:3}],[60,-32,{h:8,w:7}]],
 palms:[[49.4,31,1,6]]}

// ---------------------------------------------------------------- Central Drive from the bend to Farquhar Road
const eastWall=[[-11.2,-5.8],[-4,-7.4],[10,-9.4],[31,-9.6],[57.6,-9.9],[78.4,-10.1],[97,-10.4],[115,-10.6],[127,-9.6],[137,-8.6],[157.2,-7.6]]
const lower={K:KH,name:'Central Drive, lower end',from:6,length:146,row:d=>d<99?-.0369*d:-3.65+.054*(d-99),
 zones:[[-8,57,-46.8,-5],[57,78,-46.8,-8],[78,97,-37,-8],[97,143,-46.8,-6],[143,157,-37,-5],[4,29,5,29],[28,72,4,34],[71,98,3,37],[97,122,3,33],[121,145,4,30]],
 kerbs:{'-1':[[-.1,-3.5],[99.1,-7.1],[127.5,-5.4],[146.9,-4.4],[158,-4.2]],1:[[.4,3.5],[99.1,-.2],[121.1,1.1],[144.2,2.5]]},
 houses:[
  // cars under a garden on a concrete slab, a stone garage beside it; the brown roof, a green carport and a green roof up the slope
  {stand:[2,-9],more:(y,F)=>F.green(-3.6,8.8,-14.6,y+3,.7),wings:[{r:[-4,9.2,-17.4,-12.4],h:3,f:1,roof:'flat',rim:.35,wall:CONCRETE,col:0x5d6a42,win:NONE,doors:[garage(R,2.8,9.6,BLACK,8,2.4)]}]},
  {stand:[12,-8],wings:[{r:[10,14.6,-15,-9.6],h:2.9,f:1,roof:'flat',stone:1,wall:0xa8835f,cap:0xa8835f,win:NONE,doors:[garage(R,12.3,3.4,0x8c8a86)]}]},
  {stand:[0,-18],wings:[{r:[-5.6,6,-28.6,-19],h:6.2,f:2,roof:'gable',run:'d',pitch:.4,over:.4,col:0x5f5650,wall:0x3d4a50,win:TALL,wins:{[R]:WIDE},dark:1}]},
  {stand:[14,-27],wings:[{r:[10.8,16.4,-33.4,-27.6],h:2.5,post:1,col:0x3f8f7c}]},
  {stand:[22,-30],wings:[{r:[18.4,29.2,-41,-30.4],h:6.4,f:2,roof:'lean',to:[R],pitch:.14,over:.4,col:GREEN,wall:CREAM,win:TALL},{r:[15,18.4,-41,-35.4],h:3,f:1,roof:'flat',col:GREEN,wall:CREAM,win:SMALL}]},
  // white and flat above a timber deck, the garage at the street
  {stand:[48,-10],wings:[{r:[45.8,53.6,-15,-10],h:3.2,f:1,roof:'flat',rail:'glass',rim:.15,col:TERRA,win:NONE,doors:[garage(R,50.6,4.8,WHITE)],front:[[R,47,PALE]],decks:[[R,45.8,53.6,2.8,.8,0,DUSK]]},{r:[31.8,45.8,-22,-11.4],h:3.2,f:1,roof:'flat',rail:'glass',rim:.1,col:0x9a6a48,win:NONE,doors:[garage(R,33.8,2.8,WHITE)]},{r:[38.4,49.6,-29.6,-16.4],h:9.4,f:3,roof:'flat',rim:.25,col:0xc6c9c8,win:WIDE,on:[[42,44,-27.6,-24.8,'solar']]},{r:[33.4,38.4,-28,-22],h:8.8,f:3,roof:'flat',rim:.2,col:0xc6c9c8,win:WIDE}]},
  {stand:[47,-34],wings:[{r:[41,52.6,-44,-36],h:6.4,f:2,roof:'gable',run:'d',pitch:.22,over:.3,col:0xa6a9ab,win:TALL}]},
  {stand:[64,-36],wings:[{r:[57.4,70.4,-45.6,-38],h:6.4,f:2,roof:'gable',run:'d',pitch:.36,over:.4,col:RED,wall:CREAM,win:TALL}]},
  {stand:[60,-10],wings:[{r:[58.6,62.2,-16.4,-12],h:2.8,f:1,roof:'flat',wall:BRICK,cap:WHITE,col:0x8d8d88,win:NONE,doors:[garage(R,60.4,2.6,TEAK)]}]},
  {stand:[75,-23],wings:[{r:[72.8,77.4,-31.4,-24.2],h:3,f:1,roof:'flat',col:0x6f7476,win:SMALL}]},
  {stand:[90,-19],wings:[{r:[84.6,95,-26.4,-19.8],h:6.4,f:2,roof:'lean',to:[R],pitch:.1,over:.2,col:0x85898a,win:WIDE},{r:[84.6,95,-31.8,-26.4],h:7.2,f:2,roof:'flat',col:0x74797c,win:SMALL}]},
  {stand:[86,-13],wings:[{r:[82.4,91,-19.8,-15.6],h:3,f:1,roof:'flat',rim:.3,col:PALE,win:NONE,doors:[garage(R,87,6,WHITE)],front:[[R,83.2,WHITE]]}]},
  {stand:[105,-32],wings:[{r:[98,113,-45,-37],h:6.8,f:2,roof:'gable',run:'d',pitch:.24,over:.3,col:SLATE,win:TALL},{r:[105.6,112.6,-37,-33.2],h:6.4,f:2,roof:'flat',col:SLATE,win:WIDE}]},
  // a peach house with its garage at the street, and a grey one with deep balconies above a wall of rough stone
  {stand:[134,-11],wings:[{r:[128.6,134.4,-19.8,-12.8],h:3.2,f:1,roof:'flat',rail:'glass',rim:.2,wall:PEACH,col:PALE,win:NONE,doors:[garage(R,131.4,4.4,WHITE)]},{r:[130.8,139,-37,-19.8],h:8.6,f:3,roof:'gable',run:'o',pitch:.36,over:.4,col:PALE,wall:PEACH,win:WIDE,decks:[[R,131,138.8,5.8,1.4,'glass']]},{r:[127.4,130.8,-25,-19.8],h:6,f:2,roof:'flat',rim:.2,col:PALE,wall:PEACH,win:SMALL}]},
  {tall:1.13,stand:[149,-13],wings:[{r:[145,153.6,-34,-17],h:8.6,f:3,roof:'gable',run:'o',pitch:.2,over:.6,col:COAL,wall:0xb4b7b8,win:WIDE,dark:1,decks:[[R,145,153.6,2.9,1.8,'bars'],[R,145,153.6,5.8,1.8,'bars']]}]},
  // the other side: a white frame with dark red wood above and dark stone below
  {stand:[16,8],wings:[{r:[5,15.6,9.4,28],h:5.8,f:2,roof:'flat',rim:.3,col:0xc6c9c8,win:WIDE,dark:1,decks:[[L,5,15.6,2.95,.6,0],[L,5,15.6,5.8,.6,0]],front:[[L,12.6,0x6e3a2a]],skins:[[L,5.3,7.4,3.1,5.5,0x6e3a2a,21],[L,8.4,14.4,3.1,5.5,0x6e3a2a,21],[L,5.3,11.6,.1,2.8,0x585b5d,25]]},{r:[17,27,9.4,28],h:5.8,f:2,roof:'flat',rim:.3,col:0xc6c9c8,win:WIDE,dark:1,skins:[[L,17.4,22.6,3.1,5.5,0x6e3a2a,21],[L,24,26.6,3.1,5.5,0x6e3a2a,21],[L,20,26.4,.1,2.8,0x585b5d,25]]}]},
  // white blocks and a dark roof with many corners behind a long blue-grey one
  {stand:[42,6],wings:[{r:[29.6,33.4,10,24.4],h:3.2,f:1,roof:'flat',col:BLUE,win:SMALL,doors:[garage(L,31.5,2.8,WHITE)]},{r:[41,49.4,7.8,18.6],h:5.2,f:2,roof:'gable',run:'o',pitch:.5,over:.3,col:PALE,win:TALL,wins:{[L]:WIDE},front:[[L,43,DARKWOOD]]},{r:[33.4,45,21,29.4],h:5,f:2,roof:'flat',rim:.35,col:COAL,win:WIDE},{r:[38.4,45,18.6,21],h:5,f:2,roof:'flat',rim:.35,col:COAL,win:TALL},{r:[45,52.6,18.6,29.4],h:4.7,f:2,roof:'flat',rim:.2,col:PALE,win:WIDE}]},
  // dark red tiles
  {stand:[62,7],wings:[{r:[57.6,68.4,10.6,26.4],h:3,f:1,roof:'hip',pitch:.42,over:.4,col:0x7a3a34,win:TALL,front:[[L,61,DARKWOOD]]},{r:[64,68.8,8.2,12],h:2.9,f:1,roof:'gable',run:'d',pitch:.4,over:.2,col:0x7a3a34,win:SMALL},{r:[54,57.6,20.4,28],h:2.7,f:1,roof:'flat',col:0x85898a,win:SMALL}]},
  // black roofs round a court, lower than the street
  {stand:[84,14],wings:[{r:[78,84.6,11.4,25.6],h:2.9,f:1,roof:'gable',run:'o',pitch:.2,over:.2,col:0x35383a,win:TALL},{r:[86,92.2,10.8,25.6],h:2.9,f:1,roof:'gable',run:'o',pitch:.24,over:.2,col:0x35383a,win:TALL},{r:[75.4,96.4,25.6,31.4],h:2.9,f:1,roof:'gable',run:'d',pitch:.24,over:.2,col:0x3d4143,win:WIDE}]},
  {stand:[79,5],wings:[{r:[74,83.4,5.4,10.8],h:2.5,f:1,roof:'lean',to:[L],pitch:.08,col:0xc3b3aa,win:NONE,doors:[garage(L,76.6,3.8,PALE),garage(L,81,3.8,PALE)]}]},
  // a new house of dark glass, with a white box of upright fins standing on it
  {stand:[108,7],wings:[{r:[102.4,116.4,8,16.6],h:3,f:1,roof:'flat',rim:.2,wall:0x5a5e61,cap:DUSK,col:COAL,win:WIDE,dark:1,front:[[L,108,DARKWOOD]]},{y:3,r:[108,116.8,7.4,16.6],h:3.2,f:1,roof:'flat',rim:.2,wall:PALE,col:0xc6c9c8,win:WIDE,dark:1,skins:[[L,108,111.6,.2,3,TEAK,21],[L,112,116.8,0,3.2,WHITE,21]]},{r:[111.8,121,16.6,25.4],h:6.2,f:2,roof:'flat',rim:.2,wall:PALE,col:0xc6c9c8,win:WIDE,dark:1},{r:[116.8,121.4,10.4,16.2],h:2.6,f:1,roof:'flat',col:0xc6c9c8,win:SMALL}]},
  // a white house of two floors under grey tiles on the corner of Farquhar Road, green and white roofs behind it
  {stand:[131,7],wings:[{r:[125.4,136.8,8.8,18],h:5.8,f:2,roof:'hip',pitch:.3,over:.3,col:0x6c6a62,win:TALL,front:[[L,126.4,DARKWOOD]]},{r:[124,128,6.8,8.8],h:2.6,post:1,col:0x55585a},{r:[135.4,143.4,13.4,26],h:2.8,f:1,roof:'lean',to:['d+'],pitch:.12,over:.2,col:GREEN,wall:CREAM,win:TALL,on:[[137,142.6,20,25.6,'solar']]},{r:[122.6,125.4,11,21],h:2.6,f:1,roof:'flat',col:0x6f7476,win:NONE},{r:[140.6,146,26,31.4],h:2.6,f:1,roof:'flat',col:PALE,wall:CREAM,win:NONE,doors:[['d+',28.6,4.4,2.2,WHITE,6]]}]},
 ],
 lines:[
  // the mountain side
  [[-11.2,-5.8,...w(1.7)],[-9,-6.2,...leaf(1.6,1)],[-4,-7.4,...side],[-4,-12.6]],[[14.6,-9.6,...w(2.2,RUBBLE)],[31.8,-9.6,...w(2.2,RUBBLE)],[31.8,-11.6]],[[35.6,-11.4,...w(3)],[35.6,-9.7,...w(3)],[45.8,-10.2]],[[-9,-6.2,...side],[-12.2,-23,...side],[-17,-41.6]],[[-37.5,-40,...side],[-17,-41.6,...side],[8.6,-46.4,...side],[31,-46.4,...side],[55.6,-46.4,...side],[71.6,-46.4,...side],[71.6,-38,...side],[78.4,-38]],
  [[9.8,-15,...side],[8.6,-46.4]],[[31.8,-11.6,...side],[30.6,-46.4]],[[53.6,-15,...w(1.8)],[57.3,-15.2]],[[58.6,-12.4,...w(1.7,REDBRICK)],[57.6,-9.9,...side],[55.6,-46.4]],[[62.2,-12,...w(1.7,REDBRICK)],[62.2,-10,...w(1.7,REDBRICK)],foot(67.3,-10,BLACK,1.9),[68.5,-10,...w(1.7,REDBRICK)],[76.2,-10.1,...side],[78.4,-24]],
  [[78.4,-24,...side],[78.4,-38]],[[78.4,-24,...bars(1.9,COAL)],[81.9,-24]],[[81.9,-10.2,...bars(2.1,WHITE)],[89.8,-10.3,...w(2.5)],[97,-10.4]],[[81.9,-10.2,...side],[81.9,-38,...side],[97,-38]],[[97,-10.4,...side],[97,-46.4,...side],[115,-46.4,...side],[125,-46.4,...side],[143,-46.4,...side],[143,-37.4,...side],[157.2,-37.4]],
  [[97,-10.4,...w(.7,RUBBLE)],[107,-10.5,...w(.7,RUBBLE)],[107,-33.4]],[[114.6,-10.6,...w(1.3,FAWN)],[124.8,-9.9,...w(1.3,FAWN)],[126,-9.7]],[[114.6,-12,...w(2.5,FAWN)],[126,-11.2]],[[126,-9.7,...w(1.9,FAWN)],[126,-12.6,...w(2.1,{col:PEACH,cap:PEACH})],foot(127.4,-12.7,WHITE,2),[128.6,-12.8]],[[134.4,-12.8,...w(2.9,RUBBLE)],[134.4,-8.9,...w(2.9,RUBBLE)],[144.6,-8.2,...slats(WHITE,2.2)],[148.8,-8,...w(2.2)],[157.2,-7.6]],[[114.6,-10.6,...side],[115,-46.4]],[[126,-12.6,...side],[125,-46.4]],[[137.8,-8.95,...side],[141.6,-37.4,...side],[143,-37.4]],[[157.2,-7.6,...side],[157.2,-37.4]],
  // the other side
  [[-10.9,9.1,...w(1.8)],[-4,7.2,...w(1.8,{piers:5,cap:0xb3a48f})],[4,6.6,...w(2)],foot(12.4,6.1,0x6e3a2a,2),[13.6,6.05,...w(2)],foot(23.3,5.65,0x6e3a2a,2),[24.5,5.6,...w(2)],[28.6,5.3]],[[28.6,5.3,...side],[28.6,31,...side],[29,33]],
  [[28.6,5.3,...slats(DUSK,1.9)],[32.8,5.1,...w(1.8)],foot(37.2,4.9,DUSK,1.9),[38.4,4.9,...w(1.8)],[45,4.6,...bars(1.8,WHITE)],[51.4,4.3,...w(1.8)],[53.4,4.2]],[[53.4,4.2,...side],[53.4,34]],[[53.4,4.2,...w(1.7)],foot(54.2,4.2,BLACK,1.7),[55.4,4.1,...w(1.7)],[68.2,3.7,...bars(1.8)],[71.6,3.6]],[[71.6,3.6,...side],[71.6,37.6]],
  [[71.6,3.6,...w(1.7)],[74,3.6,...w(1.7)],[74,5.6]],[[83.4,5.4,...w(1.8)],[83.4,3.2,...w(1.8)],foot(84.2,3.1,TEAK,1.8),[85.8,3.1,...w(1.8)],[97.6,2.6]],[[97.6,2.6,...side],[97.6,38]],[[97.6,2.6,...w(1.9,ASH)],[110.8,3.3,...slats(0x85888b,2)],[117.2,3.6,...w(1.9,ASH)],[122.2,4]],[[122.2,4,...side],[122.2,33.8]],
  [[122.2,4,...bars(2,WHITE)],[126,4.3,...w(1.9)],[137,5.1,...w(1.9)],[140.8,7,...w(1.9)],[143.6,10.8,...w(1.9)],[146.6,20,...w(1.9)],[148,24.2,...bars(1.8,WHITE)],[149.8,29.6,...side],[151.5,32.8]],[[53.4,34,...side],[71.6,37.6,...side],[97.6,38,...side],[122.2,33.8,...side],[151.5,32.8]]],
 beside:[[-11.8,-10.6,-6.4,-5.2],[-38.2,-36.8,-40.8,-39.2],[-11.6,-10.2,8.4,9.8],[28,30,32,34],[52.8,54,33.4,34.6],[45,46.6,-10.8,-9.6],[53,54.2,-10.8,-9.6],[156.6,157.8,-38,-7],[96.4,97.6,-39,-37]],
 pools:[[99.6,104.4,-33.6,-27.4],[116.8,125,-16.8,-12.4],[138.8,141.4,-15.4,-10.4],[33.4,37.6,-44,-40],[55,59.8,30.4,33.6],[79.6,90.6,32.8,36.8],[103.4,107.6,20.6,24.2],[125.6,132.4,26.2,30.2]],
 floors:[],
 yards:[[[[-9,-6],[-4,-7.2],[-4,-12.4],[9.9,-12.4],[9.9,-3.9],[-.1,-3.6]],COBBLE],[[10.1,14.6,-9.6,-4],COBBLE].flat(),[[[54,-9.8],[57.4,-9.7],[57.4,-15],[54,-15]],BRICKS],[[[57.8,-9.8],[62,-9.8],[62,-12],[58.6,-12]],COBBLE],[[[76.4,-10],[81.7,-10],[81.7,-37.8],[78.6,-37.8],[78.6,-24]],COBBLE],[82.1,89.7,-15.6,-10.3,COBBLE],[[[107.3,-10.4],[114.4,-10.4],[114.4,-33],[107.3,-33]],TAR],[[[126.2,-9.5],[134.2,-8.8],[134.2,-12.8],[126.2,-12.6]],BRICKS],[[[138.4,-9],[144.4,-8.8],[144.4,-17],[140,-17]],TILE],[[[144.8,-8],[148.6,-7.9],[149.4,-16.8],[145,-16.8]],COBBLE],
  [[[28.8,5.5],[32.8,5.3],[33.4,9.8],[29.6,9.8]],COBBLE],[[[44.8,4.8],[51.2,4.5],[51.2,7.4],[44.8,7.4]],COBBLE],[[[74,.7],[83.2,.4],[83.2,5.4],[74,5.4]],COBBLE],[[[110.8,3.4],[117.2,3.7],[117.2,8],[110.8,8]],COBBLE],[[[122.4,4.2],[126,4.4],[126,7],[122.4,7]],BRICKS],[76,92,32,37.4,TILE],[101.6,111.4,17,20.4,TILE],[123,134,22,31,TILE],[98.4,105.4,-36.4,-25.6,BRICKS]],
 corners:[...[[10,31],[31,54],[58,78.4],[78.4,97],[97,114.6],[114.6,127],[127,140],[140,157]].map(([a,b])=>{let e=d=>d<99?-3.5-.0363*d:d<127.5?-7.1+.06*(d-99):d<147?-5.4+.0515*(d-127.5):-4.4,f=d=>{let i=eastWall.findIndex(q=>q[0]>=d),[p,q]=[eastWall[i-1],eastWall[i]];return p[1]+(q[1]-p[1])*(d-p[0])/(q[0]-p[0])+.2},l=[a,(a+b)/2,b];return [l.map(d=>[d,f(d)]),l.map(d=>[d,e(d)])]}),
  ...[[[4,6.4],[28.6,5.1]],[[28.6,5],[53.4,4]],[[53.4,3.9],[71.6,3.4]],[[71.6,3.4],[97.6,2.4]],[[97.6,2.4],[109,3],[122.2,3.8]],[[122.2,3.8],[137,4.9]]].map(l=>[l,l.map(([d])=>[d,d<99?3.5-.0375*d:d<121?-.2+.059*(d-99):1.1+.06*(d-121)])]),
  [[[137,4.9],[140.8,6.8],[143.6,10.6],[146.6,20],[149.6,29.6]],[[137,2.1],[144,2.6],[146.4,9],[150.1,20],[153.3,29.6]]]],
 lamps:[],lampSide:-1,cars:[[14,-1],[20,-1],[66,-1],[92,-1],[103,1],[46,1],[126,1],[132,1]],
 green:[[14,16,F=>{F.bed(11,29.6,-12.6,-10.4,1.4,DARK);F.bed(33,44.4,-11.2,-10.4,.9,LUSH)}],[66,14,F=>{F.bed(58.6,67.4,-12,-10.8,1.3,DARK);F.bed(54.4,60,5.2,8.4,1.6,DARK);F.bed(63,70.6,4.8,6.8,1.4,DARK)}],[104,14,F=>{F.bed(97.4,106.6,-12.4,-11,1.1,DARK);F.bed(115,125.6,-11.6,-10.9,1.7,DARK);F.bed(98.6,107,4,6.4,1.4,DARK)}],[120,14,F=>{F.bed(115.6,125,-26,-19,1.8,DARK);F.bed(123,129,5.6,7.4,.9,LUSH)}]],
 trees:[[-8,-14,{h:9,w:9}],[8.6,-19,{h:8,w:8}],[7.6,-7.4,{h:5,w:5,leaf:[0xc24a36,0xa8603c,0x9a8a5a]}],[18,-17.4,{h:9,w:9}],[24,-15.6,{h:9,w:9}],[22,-23.4,{h:8,w:8}],[29,-22,{h:7,w:5}],[62,-20,{h:8,w:8}],[64,-30,{h:8.6,w:9}],[68,-18,{h:6.6,w:6}],[94,-14,{h:7,w:7}],[101,-17,{h:8,w:8}],[108,-22,{h:7,w:6}],[121,-22,{h:8,w:8}],[122,-34,{h:7,w:7}],
  [12,5,{h:7.6,w:8,low:.36}],[25.6,4.7,{h:7,w:6.4,low:.36}],[35.6,7.4,{h:6,w:5}],[44.6,3.9,{h:5.6,w:5}],[56,12,{h:8,w:6.4}],[60.6,6.6,{h:7,w:6}],[70,14,{h:7,w:4.6}],[74,20,{h:7,w:5.6}],[84.6,1.9,{h:10,w:11,low:.36}],[95,9,{h:9,w:9}],[99.6,14,{h:8,w:7}],[113,5.6,{h:9,w:9}],[119.6,2.7,{h:11,w:13,low:.36}],[95,34.6,{h:6.6,w:4.6}],[110,31,{h:8,w:8}],[118,30.6,{h:7.6,w:6.6}]],
 palms:[[52.8,6,1,7],[106,28,1,7.6],[91.6,34.4,1,6.4],[9,-38,1,7.4],[146.4,-12.4,1,6.6]]}

// ---------------------------------------------------------------- The Drive from The Meadway to the bend by the playground
const park={K:KT,name:'The Drive',from:72,length:96,zones:[[73.4,92,-38,-4],[88,113,-37,-4]],
 kerbs:{'-1':[[43.2,-3.6],[68.9,-3.7],[96.1,-3.2],[105.8,-1],[113.7,2.9]],1:[[68.8,3.3],[95.5,3.8],[103.9,5.8],[113.6,11.9]]},
 houses:[
  // two silver roofs side by side: pale green boards with white verandas on both floors, then pale grey with glass balconies
  {tall:1.18,stand:[80,-7],wings:[{r:[75.4,87,-24.6,-10],h:5.5,f:2,roof:'gable',run:'o',pitch:.32,over:.4,col:0xd3d7d8,wall:0xb2bdb8,win:WIDE,decks:[[R,75.6,86.8,.5,2.2,'bars',WHITE],[R,75.6,86.8,3,2.2,'bars',WHITE],[R,75.6,86.8,5.4,2.2,0,WHITE]]},{r:[78.6,83,-27,-24.6],h:5.2,f:2,roof:'flat',col:0xd3d7d8,win:SMALL},{r:[87,91.6,-22,-12.4],h:3.2,f:1,roof:'flat',rim:.2,col:PALE,wall:0xb2bdb8,win:NONE,doors:[garage(R,89.3,3.4,WHITE)]}]},
  {tall:1.14,stand:[100,-7],wings:[{r:[95,101.4,-29.4,-12],h:5.5,f:2,roof:'gable',run:'o',pitch:.5,over:.3,col:0xb3b8ba,wall:0xc9ced0,win:WIDE,decks:[[R,95,101.4,2.9,1.4,'glass']]},{r:[101.4,106.6,-18.4,-12],h:5.5,f:2,roof:'gable',run:'d',pitch:.32,over:.3,col:0xb3b8ba,wall:0xc9ced0,win:WIDE,decks:[[R,101.4,106.6,2.9,1.4,'glass']]},{r:[101.4,106.6,-29.4,-24],h:5.5,f:2,roof:'gable',run:'d',pitch:.32,over:.3,col:0xb3b8ba,win:TALL},{r:[101.4,106.6,-24,-18.4],h:3,f:1,roof:'flat',rail:'bars',rim:.1,win:TALL}]},
 ],
 lines:[
  [[72.6,-6.2,'bars',{h:2,foot:.55,wall:0xa8835f,col:BLACK}],[86.6,-6.4,...bars(2)],[92.6,-6.4]],[[92.6,-6.4,...side],[92,-41.6]],
  [[92.6,-6.4,...w(2.2,SAND)],foot(94.5,-6.4,GREY,2.2),[95.7,-6.4,...w(2.2,SAND)],[104.4,-6.4,...timber(0x8a5a38,2.1)],[108.2,-6.2,...w(1.9)],[111.2,-13.6]],[[111.2,-13.6,...side],[113.4,-21,...side],[114.6,-30.6]]],
 beside:[[72,73.2,-6.8,-5.6],[91.4,92.6,-42.2,-41],[110.4,112,-14.4,-13],[114,115.2,-31.2,-30]],
 pools:[[76.6,82.6,-31.6,-28.6],[93.4,96.6,-35.6,-31.4]],
 floors:[[72,87,-6,TAR],[87,92.2,-12.2,BRICKS],[92.2,104.4,-6.2,TAR]],
 yards:[[95,104.6,-11.8,-6.8,TILE],[[[104.8,-6.2],[108.2,-6],[110.6,-12],[107,-12]],COBBLE],
  [[[105,-6],[108.6,-5.8],[109.8,0.4],[106,-1.2]],BRICKS],[[[108.6,-5.8],[112,-9],[113.7,2.6],[109.8,0.4]],BRICKS],[[[112,-9],[117,-9],[116.4,4.8],[113.7,2.6]],BRICKS],[[[117,-9],[122,-5],[118.9,6.9],[116.4,4.8]],BRICKS],[[[122,-5],[124,-1.6],[122.4,11.4],[118.9,6.9]],BRICKS],[[[108.6,-5.8],[111.2,-13.2],[117,-12],[117,-9],[112,-9]],BRICKS]], // the forecourt of the white house on the bend
 corners:[],lamps:[],lampSide:1,cars:[[76,1],[82,1]],
 green:[[82,10,F=>{F.bed(73.6,85.6,-7.6,-6.8,1.5,DARK);F.bed(93.4,94.4,-28,-12,1.2,DARK)}]],
 trees:[[74,-18,{h:7,w:5}],[87.6,-33,{h:7,w:6.4}],[109.4,-24,{h:5,w:3.6}],[76,8.4,{h:9,w:9,low:.34}],[91.6,9,{h:9,w:9,low:.34}]],palms:[]}

// ---------------------------------------------------------------- The Drive past the playground and A.F. Keen Drive
const bend={K:KS,name:'The Drive, middle',from:6,length:78,zones:[[-1,21,-28,-4.4],[20.6,53.6,-31,-4.4],[53.4,79,-35.6,-4.6]],
 kerbs:{'-1':[[-.5,-3.5],[5,-4.3],[53.9,-3],[63.5,-2.8],[77.2,-3.5]],1:[[1,3.4],[5.7,2.7],[31.3,3.4],[50,3.9],[63.3,4.2],[78.8,3.4]]},
 houses:[
  // the other side of the white house with the red wood: two white frames with shutters stand out of the upper floor
  {stand:[10,-8],wings:[{r:[2,20,-26,-9],h:7.6,f:2,roof:'flat',rim:.3,col:0xc6c9c8,win:WIDE,dark:1,decks:[[R,3.4,10.9,3.5,.9,0],[R,3.4,10.9,7.5,.9,0],[R,11.6,18.6,3.5,.9,0],[R,11.6,18.6,7.5,.9,0]],skins:[[R,3.6,10.7,3.6,4.3,HONEY,21],[R,4.2,10.1,4.4,6.9,0x8f9698,21],[R,11.8,18.4,3.6,4.3,HONEY,21],[R,12.4,17.8,4.4,6.9,DUSK,21]]}]},
  // grey and brown flat roofs in steps, a red wooden garage right on the street, a pool on the terrace above it
  {stand:[30,-8],more:(y,F)=>basin(F,35.4,37.4,-17,-11.6,y+3.2),wings:[{r:[25.6,33,-17.6,-9.6],h:5,f:2,roof:'flat',rim:.25,col:0x9da3a5,win:WIDE},{r:[33,38,-17.6,-9.6],h:3.1,f:1,roof:'flat',rail:'glass',rim:.15,win:WIDE},{r:[24.4,37.4,-26.8,-17.6],h:5.6,f:2,roof:'flat',rim:.3,col:0x8f8280,win:TALL},{r:[25.4,36.4,-9.6,-7],h:3.1,f:1,roof:'flat',rail:'glass',rim:.2,wall:0xbdbbb1,col:SLATE,win:NONE,doors:[garage(R,29.8,5.2,0x94452c)],front:[[R,33.8,0x94452c]]}]},
  {stand:[46,-9],wings:[{r:[40.8,52,-28.4,-22.4],h:5.5,f:2,roof:'flat',rim:.3,col:0x8f7a68,win:TALL},{r:[47.2,52.4,-22.4,-11],h:5.5,f:2,roof:'flat',rim:.3,col:0x8f7a68,win:WIDE},{r:[41.4,48.8,-17.6,-11],h:2.9,f:1,roof:'flat',rail:'bars',rim:.15,col:0xb08a6c,wall:0xb5b3ab,win:NONE,doors:[garage(R,44.4,4.6,WHITE)],front:[[R,48,0x8c3428]]}]},
  // two white houses in one above a wall of dark stone with four garages in it
  {stand:[66,-8],more:(y,F)=>F.green(57,75.6,-7.2,y+2.9,.6),wings:[{r:[56.4,76.2,-10.6,-6.5],h:2.9,f:1,roof:'flat',stone:1,wall:0x77787a,cap:0x77787a,col:0x6d7458,win:NONE,doors:[garage(R,60.8,3.4,DUSK),garage(R,64.4,2.4,DUSK),garage(R,71.4,2.2,DUSK),garage(R,74.2,2.4,DUSK)],front:[[R,66.8,TEAK],[R,69.6,TEAK]],decks:[[R,65.8,70.4,2.5,.8,0,DUSK]]},{r:[57.4,75.4,-27,-10.6],h:8.8,f:3,roof:'flat',rim:.3,col:0xc6c9c8,win:WIDE,dark:1,decks:[[R,57.4,66.2,5.8,2.6,'bars',TEAK],[R,67.8,75.4,5.8,2.6,'bars',TEAK],[R,57.4,66.2,8.6,2.4,0],[R,67.8,75.4,8.6,2.4,0]],skins:[[R,66.4,67.6,2.9,9.4,DUSK,8]]}]},
 ],
 lines:[
  [[-12.4,-49,...side],[-6.8,-26.5,...side],[-.6,-6.8,...w(2.1,IRON)],[3,-7,...w(2.1,IRON)],[20.4,-7,...w(2.1,IRON)],[20.4,-13.6,...side],[20.6,-31]],[[20.4,-13.6,...timber(HONEY,2)],[25.6,-13.6]],[[20.6,-31,...side],[40,-30.6,...side],[53.8,-30.6]],
  [[36.4,-7,...w(2.6,PUTTY)],[39.8,-6.8]],[[39.8,-6.8,...side],[40,-30.6]],[[48.8,-11,...w(1.9,PUTTY)],[48.8,-6.5,...w(1.9,PUTTY)],[56,-6.4]],[[56,-6.4,...side],[53.8,-34.8]],
  [[76.2,-6.5,...w(1.9,{col:DUSK,cap:DUSK})],[79.8,-6.6]]],
 beside:[[-13,-11.8,-49.6,-48.4],[79.2,80.4,-7,-5.8],[20,21.2,-31.6,-30.4],[53,54.4,-35.4,-30]],
 pools:[[40.8,42.6,-21.8,-18.2]],
 floors:[[6,20.2,-6.8,COBBLE],[20.2,25.4,-13.6,COBBLE],[25.4,36.4,-7,COBBLE],[36.4,40,-6.6,COBBLE],[40,48.6,-11,BRICKS],[48.6,56.2,-6.2,TAR],[56.2,76.2,-6.5,COBBLE],[76.2,78,-6.3,TAR]],
 yards:[],corners:[],lamps:[],lampSide:1,cars:[[24,1],[56,1],[68,1],[73.6,1]],
 green:[[10,12,F=>{F.bed(.4,19.6,-6.7,-5.6,1,DARK)}]],
 trees:[[64.6,-32,{h:7,w:6.6}],[14,8.6,{h:9,w:9,low:.34}],[26,8.4,{h:8,w:8,low:.34}],[51,8.4,{h:9,w:9,low:.34}],[61,8.8,{h:9,w:9,low:.34}],[76,8.4,{h:8,w:7.4,low:.34}]],palms:[[38.8,-28.6,1,5]]}

// ---------------------------------------------------------------- The Drive down to Farquhar Road
const tennis={K:KG,name:'The Drive, lower end',from:6,length:78,zones:[[-2,30,-38,-4.6],[29,42,-43,-4.6],[42,76,-44.4,-4.6],[75,82,-30,-4.6]],
 kerbs:{'-1':[[.2,-3.5],[74.2,-3.5],[89.4,-1.6]],1:[[0,3.5],[74,3.5],[93.5,5.9]]},
 houses:[
  {stand:[10,-10],wings:[{r:[5.4,15.4,-22.6,-12],h:3.2,f:1,roof:'gable',run:'d',pitch:.42,over:.4,col:0x55585a,win:TALL,front:[[R,11,DARKWOOD]]},{r:[4.8,9.4,-27.4,-20],h:3.2,f:1,roof:'gable',run:'o',pitch:.4,over:.3,col:0x55585a,win:TALL}]},
  {stand:[6,-28],wings:[{r:[2.4,10,-36.4,-28.6],h:3,f:1,roof:'lean',to:['d+'],pitch:.12,over:.2,col:0x85837e,win:TALL}]},
  // a long brown roof from the street to the back of the plot
  {stand:[25,-7],wings:[{r:[21.8,29.2,-36.2,-11.4],h:3.9,f:1,roof:'gable',run:'o',pitch:.3,over:.4,col:0x5d4a44,wall:0xb98d5c,win:TALL,wins:{[R]:WIDE}},{r:[19.6,21.8,-27.4,-20.8],h:3.2,f:1,roof:'flat',col:0x8a6a60,win:SMALL}]},
  {stand:[34,-8],wings:[{r:[30.4,37,-14.8,-9],h:3.2,f:1,roof:'flat',rim:.25,wall:0x6a6e70,cap:0x6a6e70,col:PALE,win:NONE,doors:[garage(R,33.7,4.8,0x55595c)]},{r:[30.6,34.8,-24.4,-14.8],h:4.2,f:1,roof:'lean',to:['d-'],pitch:.08,col:0xc6c9c8,win:TALL}]},
  // white roofs of several heights round a brick terrace
  {stand:[46,-9],wings:[{r:[41.6,54,-22.2,-12.6],h:3.6,f:1,roof:'flat',rim:.25,col:PALE,win:WIDE},{y:3.6,r:[44.4,51.6,-19.6,-14.4],h:.9,f:1,roof:'flat',rim:.15,col:PALE,win:NONE,on:[[45,48,-19,-15,'solar']]},{r:[38,41.6,-24.6,-16],h:2.8,f:1,roof:'flat',col:0xc6c9c8,win:SMALL}]},
  {stand:[60,-11],wings:[{r:[56.8,64.4,-23,-13.4],h:5.8,f:2,roof:'flat',rim:.25,col:0x74797c,win:WIDE,dark:1,front:[[R,58,DARKWOOD]]}]},
  // the brown gable at the corner
  {stand:[72,-7],wings:[{r:[66.8,77.6,-23,-11.6],h:5.6,f:2,roof:'gable',run:'o',pitch:.36,over:.3,col:0x7f5142,win:TALL,dark:1},{r:[77.6,80,-19,-12.6],h:2.7,f:1,roof:'flat',col:0x85898a,win:SMALL}]},
  // two white houses behind, with their drive from Farquhar Road
  {stand:[51,-28],wings:[{r:[44.6,51,-41,-28.8],h:5.6,f:2,roof:'flat',rim:.2,col:0x9da3a5,win:TALL,on:[[45.6,48.4,-36,-30.4,'solar']]},{r:[51,57.4,-38,-28.8],h:5.2,f:2,roof:'flat',rim:.25,col:PALE,win:WIDE}]},
  {stand:[65,-28],wings:[{r:[59.8,65.6,-41,-27.4],h:5.4,f:2,roof:'flat',rim:.25,col:PALE,win:WIDE},{r:[65.6,70.4,-41,-31],h:5.4,f:2,roof:'flat',rim:.25,col:PALE,win:WIDE}]},
 ],
 lines:[
  [[3.4,-6,...leaf(1.7,1.1)],[15.6,-6,...bars(1.9)],[19.4,-6,...w(1.9,{col:0xb98d5c,cap:0x9a7048})],foot(27.2,-6,TEAK,1.9),[28.4,-6,...w(1.9,{col:0xb98d5c,cap:0x9a7048})],[29.8,-6]],[[3.4,-6,...side],[3.4,-25,...side],[1,-37.7]],[[15.6,-6,...side],[15.6,-39]],[[29.8,-6,...side],[29.8,-42]],
  [[29.8,-6,...slats(WHITE,2)],[36.2,-6,'gate',{h:2,col:DUSK,type:7,pier:GREY}],[37.4,-6,...w(2.2,PUTTY)],[38.4,-6,...slats(0xe9e8e4,2.1)],[41.4,-6,...w(2.1,{col:0xdedbd2,cap:0xdedbd2})],foot(48,-6,GREY,2.1),[49.2,-6,...w(2.1,{col:0xdedbd2,cap:0xdedbd2})],[55.6,-6,...w(1.9)],[66,-6]],[[37.6,-6,...side],[37.6,-26.4]],[[56,-6,...side],[56,-26.4]],[[66,-6,...side],[66,-26.4]],[[29.8,-26.4,...side],[79.4,-26.4]],
  [[66,-6,...w(1.9)],foot(67.8,-6,0x7a3b28,2),[69,-6,...w(1.9)],[75.2,-6,...timber(0x7a3b28,2)],[78.8,-6.1,...w(1.9)],[81,-6.2,...w(1.7)],[84,-9.6,...w(1.7)],[81.7,-19.9,...w(1.7)],[79.4,-26.4,...w(1.7)],[78.6,-28.6,...bars(1.8,WHITE)],[77,-33,...w(1.7)],[72.1,-45.8]],[[58.2,-26.4,...side],[58.2,-45]]],
 beside:[[2.8,4,-6.6,-5.4],[71.4,72.8,-46.6,-45],[.4,1.6,-38.4,-37],[29.2,30.4,-42.8,-41.2],[74.4,75.8,-48,-44],[57.6,58.8,-45.6,-44.4],[15,16.2,-39.6,-38.4],[78.8,80,-27,-25.8]],
 pools:[[60.2,63.6,-11,-8.2]],
 floors:[[6,15.6,-5.8,TAR],[15.6,19.4,-36,BRICKS],[19.4,29.8,-5.8,TAR],[29.8,36.2,-9,TAR],[36.2,41.4,-8.8,COBBLE],[41.4,55.6,-5.8,COBBLE],[55.6,75.2,-5.8,TAR]],
 yards:[[41.6,54.4,-12.4,-6.4,BRICKS],[[[71,-28],[78.4,-28.6],[76.8,-33],[71,-33]],COBBLE],[73.2,79,-11.4,-7,BRICKS]],
 corners:[[[[75,-5.8],[81,-6],[84.2,-9.6],[79.6,-26.4],[77.2,-33],[72.3,-45.8]],[[75,-3.4],[88.6,-1.8],[87.1,-10],[82.2,-26.4],[79.8,-33],[75,-45.8]]]],
 lamps:[],lampSide:1,cars:[[9,1],[15,1],[21,1],[31,1],[37,1],[61,1],[66.6,1]],
 green:[[14,12,F=>{F.bed(4.2,10.4,-8.4,-6.8,1.2,DARK);F.bed(30.6,37,-26,-25,1.2,DARK)}],[62,12,F=>{F.bed(56.6,65.4,-7.9,-6.8,1.2,DARK);F.bed(79.4,82,-10.4,-7,1.2,DARK)}]],
 trees:[[5.6,-9.6,{h:5,w:5,leaf:LUSH}],[14,-9,{h:5.4,w:4.6}],[35.6,-31,{h:8,w:8}],[34,-38,{h:8,w:8}],[39.6,-10,{h:5.4,w:3.6}],[56.8,-10.6,{h:5.4,w:3}],[82,-16,{h:6,w:4}],[74,-37.6,{h:7,w:6}],[12,6.4,{h:7,w:6.4,low:.36}],[43,6.4,{h:8,w:8,low:.36}],[51,6.6,{h:7,w:6,low:.36}],[73,6.4,{h:8.6,w:8.6,low:.36}]],
 palms:[[12.6,-34,1,7]]}

CITY.sideStreets('theDrive',[upper,lower,park,bend,tennis])
}
