'use strict' // keeps the names of the functions below out of the game's own
// Lincoln Road and Park Avenue in Camps Bay, the two side streets that the steps from Strathmore Road come down to: Lincoln
// Road from Argyle Street up to its closed end, Park Avenue from its closed end down to The Meadway. Every plot is laid out by
// eye from aerial pictures and Street View of September 2026, which were looked at only, on the open outlines of the map.
// Drawn with the kit in city/plots.js, which explains the notation. Load it after city/strathmore.js: it goes on where that
// one ends, and is applied when the squares of the camps tables arrive.
//
// Each stretch has a kit of its own: d runs along the street, o is the distance to the right of it. L is Lincoln Road, going
// up; A, B and C are Park Avenue between its crossings, going down. The streets fall towards the sea, so a house stands level
// with the street in front of it ('stand') and its walls reach down to the ground below it.
{
const KL=CITY.kit([-451.3,3722.8],[.6286,-.7777],{sparse:1}),KA=CITY.kit([-347.7,3701.3],[-.556,.831],{sparse:1}),KB=CITY.kit([-382.7,3753.6],[-.4677,.8839],{sparse:1}),KC=CITY.kit([-418.9,3822],[-.4152,.9097],{sparse:1})
const WHITE=0xf1efe9,CREAM=0xe6dcc6,BEIGE=0xd3c8b4,TAUPE=0xb0a894,GREY=0xa9abaa,COAL=0x43474a,BLACK=0x24282a,TEAK=0x7a5234,DARKWOOD=0x4c3a2c,PALEDOOR=0xe6e4de,RED=0xa5463a,SLATE=0x5b6068,STONE=0x7d7469
const ROAD=0,PAVED=1,BRICKS=2,TILE=3,TAR=4,COBBLE=5
const LUSH=[0xd4ea86,0xb8d674,0xe4f0a0,0xa6c668],DARK=[0x9cc070,0x88ac60,0x7fa05c],FLOWERS=[0xd98a6a,0xb8d674,0x9cc070,0xe0a07c]
const NONE=0,WIDE=[4.2,.82,.12,2.6],TALL=[2.6,.55,.3,2.5],RIBBON=[3.4,.8,1.1,2.2],SMALL=[3.4,.34,.95,2.2]
const R='o+',L='o-' // the side of a house that looks to the right of the street's direction, and the one that looks to the left
const garage=(side,where,wide,col=PALEDOOR,kind=6,high=2.25)=>[side,where,wide,high,col,kind]
// a house that stands at an angle to its street: a kit of its own from p, a runs towards q
const turned=(K,p,q)=>{let l=K.span(p,q);return CITY.kit(K.at(...p),K.toWorld((q[0]-p[0])/l,(q[1]-p[1])/l),{sparse:1})}

const w=(h=1.9,more={})=>['wall',{h,...more}],side=['wall',{h:1.8}],leaf=(h=1.8,t=1,more={})=>['hedge',{h,t,...more}],bars=(h=1.9,col=BLACK,more={})=>['gate',{h,type:17,col,pier:WHITE,...more}],slats=(col=0xb9bdbd,h=2,pier=WHITE)=>['gate',{h,col,type:6,pier}],timber=(col=0x8a6242,h=2.1,pier=WHITE)=>['gate',{h,col,type:21,pier}]

// ---------------------------------------------------------------- Lincoln Road
const lincoln={K:KL,name:'Lincoln Road',length:78,zones:[[-3,64.8,-31.6,0],[64,83.6,-29,0],[6,53.6,0,35.4],[53,77.6,0,36]],
 snap:[78.1,-3.4,82.1,-2.4],kerbs:{'-1':[[3.7,-3.65],[6,-3.85],[45,-3.2],[77.3,-2.4]],1:[[5.5,3.4],[9,2.9],[45,3.95],[77.3,4.9]]},
 houses:[
  // the corner of Argyle Street: a white garage wall with a stepped top right on the pavement, the red roof at an angle behind it
  {stand:[14,-6],more:(y,F)=>F.box(10.4,-6.32,y+3.6,.5,5.6,.24,WHITE,{kind:'shell'}),wings:[{r:[6.7,20.3,-11,-6.4],h:3.2,f:1,roof:'flat',rim:.4,wall:CREAM,col:0x9b9d9c,win:NONE,doors:[garage(R,10.4,5,WHITE)],front:[[R,18.4,WHITE]]}]},
  // low white house with several small gables of ribbed metal
  {stand:[26,-8],wings:[{r:[21.7,32.1,-19.5,-11.4],h:3.1,f:1,roof:'gable',run:'d',pitch:.42,col:0x7d8285,tile:10,win:WIDE},{r:[15.9,23.2,-31,-18],h:3.1,f:1,roof:'gable',run:'o',pitch:.42,col:0x7d8285,tile:10,win:TALL}]},
  {wings:[{r:[26.6,32,-13,-7.7],h:2.9,f:1,roof:'gable',run:'o',pitch:.5,col:0x7d8285,tile:10,win:NONE,doors:[garage(R,29.3,4.6,WHITE)]}]},
  {wings:[{r:[20.6,23.2,-8.6,-6.4],h:2.6,f:1,roof:'gable',run:'o',pitch:.55,over:.25,col:0x7d8285,tile:10,win:NONE,front:[[R,21.9,TEAK]]}]},
  {wings:[{r:[37.2,41.6,-14.4,-7.7],h:2.7,f:1,roof:'flat',win:NONE,doors:[garage(R,39.4,2.9,WHITE)]}]},
  // three storeys: stone and garages below, grey boxes with big windows in the middle, a band of glass under a thin wide roof on top
  {tall:1.12,stand:[52,-7],more:(y,F)=>{F.box(54.8,-16.4,y+9.35,.22,17.6,13.8,0xb9bcbc,{kind:'shell'});F.box(62.2,-9.4,y-.6,9.8,.9,1.6,0x5d4f44,{kind:'shell',type:25})},
   wings:[{r:[47,58.2,-22.4,-10],h:3.1,f:1,roof:'flat',stone:1,wall:STONE,win:NONE,front:[[R,55.8,DARKWOOD]],skins:[[R,50,54.4,.2,2.7,0x8d6a48,21]]},{r:[47,62.7,-22.4,-10.2],y:3.1,h:3,f:1,roof:'flat',wall:GREY,win:WIDE,dark:1,rail:'glass',rim:.15},
    {y:3.1,r:[48.2,53.4,-10.2,-8.5],h:3,f:1,roof:'flat',wall:0x8f9293,rim:.1,win:WIDE,dark:1,skins:[[R,52.4,53.4,0,3,0x6b4a34,21]]},{y:3.1,r:[55,60,-10.2,-8.5],h:3,f:1,roof:'flat',wall:0x8f9293,rim:.1,win:WIDE,dark:1},
    {y:6.1,r:[48.4,61,-21.6,-12.4],h:3.1,f:1,roof:'flat',wall:0x9fa2a2,rim:.1,win:[3.1,.92,.08,2.8],dark:1,posts:[4,.2,COAL],decks:[[R,48.4,61,.08,2.1,'glass',GREY]]},{r:[58,62.7,-26.3,-16],h:9.2,f:3,roof:'flat',wall:GREY,win:SMALL,dark:1}]},
  {wings:[{r:[58.3,62.7,-15.8,-9.6],h:2.95,f:1,roof:'flat',rim:.1,stone:1,wall:STONE,win:NONE,doors:[garage(R,59.9,3,0x8f9495)]}]},
  {wings:[{r:[43,47,-17,-9.6],h:2.95,f:1,roof:'flat',rail:'glass',rim:.2,win:NONE,doors:[garage(R,45,3.3,0x8f9495)]}]},
  // a white garage on the pavement with a villa of two storeys above it
  {tall:1.15,stand:[69,-6],wings:[{r:[66,71.4,-12,-6],h:3,f:1,roof:'flat',rim:.3,rail:'bars',win:NONE,doors:[garage(R,68.7,4.3,0xe0ddd4)]},{r:[66,76,-20,-14],h:6.1,f:2,roof:'hip',pitch:.45,col:0xa9adb0,win:TALL},{r:[69,76,-15,-9],h:6.1,f:2,roof:'hip',pitch:.45,col:0xa9adb0,win:TALL,decks:[[R,69.4,75.6,3.1,1.2,'bars']]},{r:[66,76,-25.2,-20],h:3.1,f:1,roof:'flat',rail:'bars',rim:.25,win:TALL}]},
  // the other side: a slate roof behind its garden
  {stand:[69,13],wings:[{r:[61,76.6,16.6,24],h:3.4,f:1,roof:'hip',col:SLATE,win:TALL},{r:[61,74,20,31.4],h:3.4,f:1,roof:'hip',col:SLATE,win:TALL},{r:[62.4,71.6,14,20],h:3.4,f:1,roof:'gable',run:'o',col:SLATE,win:TALL,front:[[L,67,DARKWOOD]]}],stacks:[[63,19,6.4]]},
 ],
 angled:[
  [[4.3,-26],[8.3,-11.5],[{wings:[{r:[0,15,-10.1,0],h:3.1,f:1,roof:'hip',col:RED,pitch:.5,win:TALL,on:[[6,10,-8.6,-6.4,'solar']]}]}]],
  [[28.7,15],[40.7,9.3],[{stand:[8,5],wings:[{r:[0,17,0,14.8],h:3.3,f:1,roof:'hip',col:RED,pitch:.5,win:TALL,front:[[L,6,DARKWOOD]]},{r:[12.4,18.6,-1,5],h:3,f:1,roof:'hip',col:RED,win:SMALL}],stacks:[[6,10,6.4]]}]]],
 more:[{wings:[{r:[42,53,28.6,34.8],h:2.7,f:1,roof:'flat',rim:.15,col:RED,win:NONE,doors:[['d-',31.6,4.6,2.2,PALEDOOR,6]]}]}],
 lines:[
  [[6.7,-6.6,...w(2.6,{col:CREAM})],[4.4,-7.4,...leaf(2.2,1.2)],[-1,-26.4,...w(1.9)],[-2.2,-31.2,...side],[14.3,-31.2,...side],[42.4,-31.2,...side],[64.9,-31.2,...side],[64.9,-25.6]],
  [[14.3,-31.2,...side],[20.5,-6.5]],[[23.2,-6.5,...w(2.4)],[26.5,-6.5,...w(2.4)],[26.5,-7.7]],[[32,-7.8,...bars(1.9,WHITE)],[37.2,-7.8]],[[41.6,-7.8,...w(2.2)],[42.5,-7.8,...w(2.2)],[42.5,-9.7,...w(2.2)],[43,-9.7]],[[42.4,-31.2,...side],[42.5,-9.7]],
  [[47,-9.8,...w(1.2,{col:GREY,cap:0xc4c6c6})],[48.6,-9.8,...w(1.2,{col:GREY,cap:0xc4c6c6})],[48.6,-6.2,...w(1.2,{col:GREY,cap:0xc4c6c6})],[54.6,-6.2,...slats(0x8d9293,2,GREY)],[56.6,-6.2,...w(1.8,{col:GREY,cap:0xc4c6c6})],[58.2,-6.2,...w(1.8,{col:GREY,cap:0xc4c6c6})],[58.2,-9.7]],
  [[62.7,-9.8,...w(2)],[64.9,-9.8]],[[64.9,-25.6,...side],[64.9,-6.1,...w(2.2)],[66,-6.1]],
  [[71.4,-6.1,...timber(0x8a6242,2.3)],[74.4,-6.1,...w(2.3)],[76.4,-6.1,...w(2)],[76.4,-25.6,...side],[64.9,-25.6]],
  // the other side: hedge and trees round the corner, a white wall further up
  [[8,7.2,...leaf(1.5,1)],[34.6,7.1,...w(1.8)],[53.6,7.1]],[[53.6,7.1,...w(1.9)],[58,7.1,...bars(1.8)],[59.2,7.1,...w(1.9)],[77.5,7.1,...side],[77.5,36,...side],[53.6,36,...side],[53.6,7.1]],
  [[8,7.2,...leaf(1.5,1)],[15.2,35.2,...side],[53.6,35.2]],[[77.5,18,...side],[83.8,18]]],
 beside:[[83.6,84.4,-31,-4.6],[83.4,84.2,8,31]],
 pools:[[.6,7.6,-30.6,-28.4],[13.2,17.4,11,21],[45.2,48.8,-26.2,-23]],
 // what the ground is made of beyond the kerb: [from, to, as far as, surface]
 floors:[[7,20.4,-6.4,TAR],[20.4,25.6,-6.5,TAR],[25.6,37,-7.8,COBBLE],[37,42.4,-7.8,TAR],[42.4,48.5,-9.8,COBBLE],[48.5,58.2,-6.3,TAR],[58.2,65,-9.8,COBBLE],[65,77.3,-6.1,BRICKS],[9,53.6,7,TAR],[53.6,77.3,7,TAR]],
 yards:[[32,41.6,-20,-7.8,COBBLE],[71.4,76.3,-14,-6.1,BRICKS],[76.5,84,-31,-3,BRICKS],[23,41.9,28.8,34.4,BRICKS],[10.4,19.4,9.4,23,TILE],[-1.6,6.6,-28,-8,TILE]],
 corners:[[[[7,-6.4],[4.6,-7.4],[3.2,-12]],[[7,-5],[4.6,-5.3],[2,-12]]],[[[9,7],[8,7.2],[11,19]],[[9,5.2],[7.2,5.6],[9.6,19]]]], // the pavement round the corners, between the wall and the kerb
 lamps:[21,55],lampSide:1,cars:[[13,1],[18.4,1],[24.6,1],[34.4,1],[39,1],[54.4,1],[63.4,1],[68.2,1],[74,1]],
 green:[[14,12,F=>{F.bed(9.6,34,8.2,9.6,.9,DARK);F.bed(9,28,3.7,4.6,.4,LUSH)}],[30,16,F=>{F.bed(24,41,-30,-21,1.5,DARK);F.bed(33,36.6,-18,-10,.9,LUSH)}],[52,8,F=>{F.bed(49,57.8,-9.4,-6.7,.8,[...LUSH,...DARK])}],[65,14,F=>{F.bed(54.4,60,8.2,16,1,DARK);F.bed(60,76.6,8,9.4,1.1,FLOWERS);F.bed(54.6,59.6,18,34,1.1,DARK)}],[30,16,F=>{F.bed(17.6,27.6,24,33.6,1.5,DARK);F.bed(36,52.6,8.2,9.8,1.1,DARK)}]],
 trees:[[23,6.2,{h:7.6,w:8,low:.36}],[29.4,8.6,{h:8,w:8.6,low:.36}],[37,7.8,{h:7.4,w:7.6,low:.36}],[45,8.6,{h:8,w:8.6,low:.36}],[23,29,{h:9,w:10}],[17,27,{h:7,w:7}],[27,-25,{h:8,w:8}],[36,-26.6,{h:8.4,w:8.4}],[39.4,-17.6,{h:5.4,w:5}],[72.6,13,{h:4.6,w:4.4}],[60,13.4,{h:5,w:5}],[53,-28.6,{h:6,w:5.6}],[61.4,-28.6,{h:6,w:5.6}]],
 palms:[[3.2,-9.6,1,5.6,3],[45.4,-29.6,1,8],[34.6,-24,1,6.4]]}

// ---------------------------------------------------------------- Park Avenue, from the foot of the steps to Argyle Street
const upper={K:KA,name:'Park Avenue, upper end',from:3,length:58,zones:[[.4,59,-31.4,0],[12.2,60.5,0,20],[12.2,37,0,31],[36,62,0,36]],kerbs:{'-1':[[2,-7],[58.6,-3.4]],1:[[1.2,-.8],[59.9,3.5]]},row:d=>-3.5+3.5*(d-4.5)/58.5,
 houses:[
  // three storeys of glass and white floors over a garage, dark roof
  {tall:1.15,stand:[11,-9],wings:[{r:[.6,15.4,-19.2,-12.6],h:3.9,f:1,roof:'flat',rim:.2,rail:'glass',win:NONE,doors:[garage(R,11.6,5.4,0x5a6066,6,2.5)],skins:[[R,2,7,1.4,3.2,0xb9c0c4,19,[5,1,.035,.1]]]},
   {r:[.6,13.6,-28.4,-19.2],h:8.5,f:2,roof:'flat',rim:.25,col:0x4a4e52,win:WIDE,dark:1,posts:[4,.3,WHITE],decks:[[R,.6,13.6,3.95,.6,0,WHITE],[R,.6,13.6,8.45,3,0,WHITE,.4]],on:[[1.4,7,-24,-20.6,'solar']]}]},
  // white blocks with big pale screens behind a long white wall, a pool on the corner
  {tall:1.15,stand:[40,-8.6],wings:[{r:[33.8,41.6,-24,-12],h:6.3,f:2,roof:'flat',win:WIDE,dark:1,decks:[[R,33.6,41.6,3.1,1.5,'glass'],[R,33.4,41.8,6.35,1.7,0,COAL]],posts:[3,.24,COAL]},{r:[41.6,48,-24,-12.6],h:6.1,f:2,roof:'flat',win:WIDE,dark:1,skins:[[R,42.2,47.6,3.4,5.8,0xd9dcdc,13]]},{r:[34.4,47.4,-30,-24],h:3.2,f:1,roof:'flat',win:TALL},{r:[30.6,32.8,-22.4,-13.4],h:2.8,post:1,slats:1,col:WHITE}]},
  // two gables over a dark red garage, blue-grey roofs behind them
  {stand:[33,5],wings:[{r:[21,36.8,8,16],h:3.3,f:1,roof:'gable',run:'d',pitch:.58,col:0x8497a0,wall:CREAM,win:SMALL,doors:[garage(L,33.2,4.6,0x7a2f2a,6,2.4)],front:[[L,30,DARKWOOD]]},{y:3.2,r:[31.4,35,7.9,12],h:.7,f:1,roof:'gable',run:'o',pitch:.85,over:.3,col:0x8497a0,wall:CREAM,win:NONE,dark:1,holes:{[L]:[{s:[32.3,34.1],y:[.1,1.2],nx:2}]}},{y:3.2,r:[27.6,30.2,7.9,12],h:.7,f:1,roof:'gable',run:'o',pitch:.85,over:.3,col:0x8497a0,wall:CREAM,win:NONE,dark:1,holes:{[L]:[{s:[28.3,29.5],y:[.1,1.1],nx:1}]}},
   {r:[19.4,27,17,27],h:3,f:1,roof:'flat',col:0x4d5154,wall:CREAM,win:TALL}]},
  {stand:[20,11],wings:[{r:[14.2,25.6,12.6,25.6],h:5.7,f:2,roof:'hip',pitch:.5,col:0x8497a0,wall:CREAM,win:TALL}]},
  // two brown garage doors on the pavement, a mauve roof with its gable to the street
  {stand:[41,6],wings:[{r:[37,43.9,6.9,15.5],h:3.1,f:1,roof:'flat',rim:.3,wall:0xcdbfa6,cap:0xddd2bc,win:NONE,doors:[garage(L,38.8,2.8,DARKWOOD,21,2.4),garage(L,42.1,2.8,DARKWOOD,21,2.4)]}]},
  {tall:0.9,stand:[48,8],wings:[{r:[43.2,54,11.5,26.4],h:4.7,f:2,roof:'gable',run:'o',pitch:.42,col:0x8a7a80,wall:0xcdbfa6,win:TALL,dark:1,on:[[45,47,14.6,16,'glass'],[49.6,51,14.8,16,'glass']]}]},
 ],
 lines:[
  [[0,-9.5,...w(1.9,{col:0x8f979d,cap:0xa9b1b6})],[8.2,-9.5,...w(1.9,{col:0x8f979d,cap:0xa9b1b6})],[8.2,-12.6]],[[0,-9.5,...side],[0,-31,...side],[16.4,-31,...side],[46.2,-31,...side],[46.6,-26,...side],[52,-25.8,...w(2.2)],[54,-14.5,...w(2.2)],[48.2,-7.7,...w(2.4)],[41.4,-8.1,'gate',{h:2.2,col:WHITE,type:7,pier:WHITE}],[40.2,-8.2,...w(2.4)],[16.4,-9.5]],[[16.4,-9.5,...w(2)],[16.4,-31]],[[15.4,-12.7,...side],[16.4,-12.7]],
  [[12.4,30.6,...side],[12.4,3.8,...w(1.1)],[16.6,4,...bars(1.6,WHITE)],[17.8,4.1,...w(1.1)],[20.4,4.3,...leaf(1.8,1.1)],[27.4,4.7,...leaf(1.8,1.1)],[27.4,8]],[[36.8,8,...w(1.9)],[37,8]],[[12.4,30.6,...side],[36.6,30.6,...side],[36.6,15.5]],
  [[43.9,7,...w(2.4)],[43.9,5.5,...w(2.4)],[44.4,5.5,...timber(0x6b4a32,2.2)],[45.4,5.5,...w(2.4)],[46.6,5.6,...w(2.2,{col:0xcdbfa6,cap:0xddd2bc})],[55.4,6,...w(2.2,{col:0xcdbfa6,cap:0xddd2bc})],[58,8.6,...w(1.9,{col:0xcdbfa6,cap:0xddd2bc})],[62.4,35,...side],[36.6,35,...side],[36.6,30.6]]],
 beside:[[-1,1,-10,-5]],
 pools:[[.9,7.6,-17.8,-15.2],[48.6,51.8,-23.4,-15.4],[28.6,33.4,20,29],[38.4,43,29.4,32.4,1]],roofPools:1,
 floors:[[3,8.2,-9.4,TAR],[8.2,15.6,-12.6,TILE],[15.6,46,-9.3,TAR],[12.4,20.4,3.9,TAR],[20.4,27.4,4.2,TAR],[27.4,37,8,BRICKS],[37,44,6.9,BRICKS],[44,55,5.6,TAR]],
 yards:[[46.8,51.8,-25.6,-13,TILE],[34,47.8,-11.8,-9.4,TILE],[27.4,36.4,16.2,29.6,TILE]],
 corners:[[[[46,-8],[48.3,-7.7],[54,-14.4]],[[46,-4.6],[54.6,-4.6],[57,-14.4]]],[[[55,5.7],[58,8.6],[61.6,30]],[[55,5],[59,7.4],[62.6,30]]]],
 lamps:[],lampSide:1,cars:[[36,-1],[42.4,-1]],
 green:[[24,14,F=>{F.bed(17,32,-29.4,-11,1.7,DARK);F.bed(33,47.6,-9.4,-8.9,.5,LUSH)}],[4,6,F=>{F.bed(1,7.6,-12.2,-10.2,.8,LUSH)}],[17,8,F=>{F.bed(13.2,20,5,11,.9,LUSH)}],[52,14,F=>{F.bed(55,58.6,12,32,1.3,DARK);F.bed(45.6,54,7,10,.9,DARK)}],[24,10,F=>{F.bed(13,20,27,30,1.1,DARK)}]],
 trees:[[20,-15,{h:7,w:7}],[26.4,-18,{h:9,w:9}],[22,-24,{h:8,w:8}],[34.6,20,{h:6,w:5.4}],[55.4,11,{h:7,w:6.4}],[57,18,{h:7.4,w:7}],[57.6,26,{h:7,w:7}],[42,24.6,{h:5,w:5}]],
 palms:[[55.6,31.4,1,6.6]]}

// ---------------------------------------------------------------- Park Avenue from Argyle Street to The Fairway
const fairway=p=>71.2+.084*p // the garden walls along The Fairway, which crosses at a small angle
const middle={K:KB,name:'Park Avenue, middle',length:74,zones:[[4,26,-34.6,0],[25,70,-38,0],[38,68.4,-73,-37],[6,74,0,23.4]],
 kerbs:{'-1':[[4.2,-3.4],[9.5,-2.4],[66,-3.1],[72.6,-3.45]],1:[[4.7,3.6],[10,5.3],[64,4.3],[73,3.6]]},row:d=>d<12?1.4*d/12:d<66?1.4-.8*(d-12)/54:.6*(77.4-d)/11.4,
 houses:[
  // a pair of houses, three storeys high, with the garage and a planted terrace on the pavement
  {stand:[19,-6.6],more:(y,F)=>F.green(18.4,24.4,-6.9,y+3.5,.6),wings:[{r:[9.5,24,-26,-12.8],h:9.4,f:3,roof:'flat',rim:.3,col:0x565b60,win:RIBBON,dark:1,decks:[[R,9.5,16.4,6.2,1.4,'solid'],[R,17,24,6.2,1.4,'solid']],on:[[13,14.2,-20.6,-19.4,'glass'],[19,20.4,-20.6,-19.4,'glass']]},{r:[17.8,24.6,-12.8,-6.4],h:3.4,f:1,roof:'flat',rim:.5,win:NONE,doors:[garage(R,21.4,5.2,0xe9e7e1,6,2.4)]},{r:[8.6,15,-33.6,-26],h:3,f:1,roof:'flat',col:0x8f9a9f,win:TALL}]},
  // the flat white block with a pink room on its roof
  {tall:1.05,stand:[22,8],more:(y,F)=>F.box(20.6,8.7,y+2.55,.14,8,1,0xb08a7a,{type:13}),wings:[{r:[18.6,27,10.4,22.4],h:5.6,f:2,roof:'flat',rim:.2,win:[3.6,.5,1.4,2.1],col:0xd9d9d6,front:[[L,22.2,DARKWOOD]]},{r:[14.5,18.6,10.4,22.4],h:5.3,f:2,roof:'lean',to:['d+'],pitch:.2,over:.3,col:0xb5503a,win:[3.6,.5,1.4,2.1]},{y:5.6,r:[18.8,26,11.6,20.6],h:1.6,f:1,roof:'lean',to:['d-'],pitch:.14,over:.8,col:0xdedcd6,wall:0xe3c6ba,win:[3.4,.9,.5,1.4]},{r:[27,33.8,8.7,14.6],h:3.3,f:1,roof:'flat',rim:.3,rail:'bars',win:NONE,doors:[garage(L,28.7,2.7),garage(L,32,2.7)]},{r:[27,30.6,10.4,20],h:5.9,f:2,roof:'flat',win:RIBBON}]},
  // walls as high as the house between flat pillars, a wide blue-grey roof
  {stand:[55,6],more:(y,F)=>{for(let d of [50,53.9,57.9,61.9,66.4])F.box(d,9.05,y,6.1,.55,.36,TAUPE,{kind:'shell'});F.box(58.2,15.4,y+6.05,.2,18.4,13.6,0x5d666c,{kind:'shell'})},wings:[{r:[49.7,66.7,9.2,21.6],h:6.1,f:2,roof:'hip',pitch:.2,over:.7,col:0x8ba3b5,wall:TAUPE,win:NONE,dark:1,wins:{'o+':WIDE,'d+':WIDE,'d-':SMALL},front:[[L,55.9,0x3c4144]]},{r:[45.9,49.7,11.4,21.6],h:3,f:1,roof:'flat',wall:TAUPE,win:NONE,doors:[garage(L,47.8,2.9,0x9da2a5)]}]},
 ],
 angled:[[[50,-24.5],[63.5,-30.1],[0,1,2].map(i=>({stand:[i*4.5+12,3-11.3*i],wings:[{r:[i*4.5,i*4.5+(i?12.4:13.4),.4-11.3*i,11.6-11.3*i],h:8.2,f:3,roof:'flat',rim:.35,col:0x5d6368,win:i?WIDE:RIBBON,dark:1,decks:[['d+',1-11.3*i,11-11.3*i,3,.9,'glass'],['d+',1-11.3*i,11-11.3*i,5.8,.9,'glass'],...i?[]:[['o+',2,13,5.6,1.2,'solid']]],on:[[i*4.5+6,i*4.5+9,4-11.3*i,5.6-11.3*i,'glass']]}]}))]],
 lines:[
  [[25.6,-5.5,...side],[25.6,-34.2,...side],[5,-34.2,...w(2)],[5.6,-10.2,...w(2)],[11,-5.8,...w(2)],[17.8,-6.5]],[[24.6,-6.5,...w(1.9)],[25.6,-6.5]],
  // the garden with the crossing paths, behind a low white wall
  [[25.6,-5.5,...w(1.5,{piers:3.2})],[38.4,-5.3,...w(1.5)],[41.4,-6.4,...bars(1.7,WHITE)],[43,-6.8,...w(1.7)],[46.9,-8.2,...w(1.7)],[46.9,-12.4,...w(1.9)],[45.6,-20,...side],[49.5,-37.6,...side],[25.6,-37.6,...side],[25.6,-34.2]],[[49.5,-37.6,...side],[49.3,-54.5,...side],[fairway(-54.5)-1,-54.5,...w(1.9)],[fairway(-14)-1,-14,...w(1.7)],[67.4,-7.6,...w(1.7)],[62.6,-5.3,...w(1.7)],[56,-5.3,...w(1.7)],[54.4,-10.6,...bars(1.8)],[46.9,-12.4]],
  [[8.2,23,...side],[8.2,13.6,...w(1.9)],[12.4,8.3,...w(2.5)],[20,8.3,...timber(0x9a8c7c,2.4)],[24.4,8.3,...w(2.5)],[27,8.6]],[[33.8,8.7,...w(1.2)],[38.6,8.3,...w(1.2)],[38.6,23]],[[8.2,23,...side],[38.6,23,...side],[72,23]],
  [[38.6,8.3,...w(1.2)],[41.4,8.2,...w(1.2)],[41.4,12.4,...timber(0x8d9293,1.8)],[45.9,12.4]],[[49.7,9.2,...w(1,{col:TAUPE,cap:0xc4bcab})],[49.7,6.6,...w(1,{col:TAUPE,cap:0xc4bcab})],[66.4,6.3,...w(1,{col:TAUPE,cap:0xc4bcab})],[70.4,9,...w(1.4,{col:TAUPE,cap:0xc4bcab})],[72,23]]],
 beside:[],
 pools:[[6.6,9,-15.8,-11.2],[28.8,32.4,17.2,20],[10.8,14,11.8,15.2],[57.4,61.6,-9.6,-6.4]],
 floors:[[9.5,17.8,-6,TAR],[17.8,24.6,-6.4,BRICKS],[24.6,46.9,-5.4,TAR],[46.9,55,-11,BRICKS],[55,66,-5.4,TAR],[10,27,8.4,COBBLE],[27,38.6,8.6,COBBLE],[38.6,41.4,8.2,TAR],[41.4,49.7,11.4,TILE],[49.7,64,6.4,TAR]],
 yards:[[34.4,38.2,9,14,TILE],[28,34,14.6,20.6,TILE],[66.8,70.4,10,22,TILE],[[[27,-19.6],[28.2,-20],[41.4,-9.6],[43.4,-6.8],[41.8,-6.6],[38.6,-10]],BRICKS],[[[31.4,-32],[33.4,-32],[39,-14],[37.4,-14]],TILE],[[[37.6,-13],[37.6,-14.6],[44.6,-17.6],[45,-15.8]],BRICKS],[54.6,68,-13,-6.6,TILE]],
 corners:[[[[11,-5.9],[5.6,-10.3],[5,-16]],[[11,-4.6],[5,-7.4],[3.8,-16]]],[[[12.4,8.3],[8.2,13.6],[8.2,22]],[[12.4,6.4],[6.2,8.6],[6.2,22]]],[[[62.6,-5.3],[67.4,-7.6],[69,-14],[68.4,-21]],[[62.6,-4.6],[70,-5.8],[72,-14],[71.6,-21]]],[[[64,6.3],[66.4,6.3],[70.4,9],[72,23]],[[64,5.6],[68,5.4],[72.4,8.4],[73.4,23]]]],
 lamps:[4.4,38.4],lampSide:1,cars:[[28,-1],[33.6,-1],[39.4,-1],[56.8,-1],[62,-1]],
 green:[[12,10,F=>{F.bed(8.6,17,-11.4,-8,1,DARK)}],[27,14,F=>{F.bed(26.2,28.4,-30,-7,1.4,LUSH);for(let [d,o] of [[31,-24],[34.6,-19],[41.6,-17],[36.4,-10],[42,-11]])F.bed(d-1,d+1,o-1,o+1,.9,DARK)}],[60,10,F=>{F.bed(62,68,-11,-8.8,.9,DARK);F.bed(50.4,66,7,8.6,.8,LUSH)}],[38,12,F=>{F.bed(39.2,45.2,14,22,1.4,DARK)}]],
 trees:[[8.6,8.6,{h:6.4,w:6.6}],[41,17.6,{h:7,w:7}],[43.4,13.8,{h:5.4,w:4}],[29.4,-21.6,{h:8,w:8.4}],[15.4,-9.4,{h:4.8,w:4.6,leaf:FLOWERS}],[45,-31,{h:7,w:6}],[52.4,7.6,{h:3.6,w:2.2,bark:0xcbb58c,low:.7,limbs:4,twigs:1}],[60.4,7.6,{h:3.8,w:2.4,bark:0xcbb58c,low:.7,limbs:4,twigs:1}]],
 palms:[[28.4,-3.9,1,5.4,2.4],[38.6,-3.9,1,6,2.6],[45,-4.1,1,5.6,2.4],[33.6,-15.6,1,5,2.4],[41,-26,1,6],[70,-10.6,1,5]]}

// ---------------------------------------------------------------- Park Avenue from The Fairway to The Meadway
const lower={K:KC,name:'Park Avenue, lower end',length:148,zones:[[5,37,-38.4,0],[36,71,-37,0],[80,146,-39,0],[5,71,0,21.4],[38,71,20,37.6],[80,146,0,20.8]],
 kerbs:[{'-1':[[4.4,-3.55],[9,-3.8],[66,-3.8],[71,-3.45]],1:[[4.5,3.5],[9,4.2],[66,3.4],[71,3.5]]},{'-1':[[80.2,-3.6],[84,-4.1],[143,-4.9],[147.6,-4.9]],1:[[80.2,3.35],[85,2.8],[143,2.3],[147.4,2.1]]}],row:d=>d<72?0:d<84?-.7*(d-72)/12:-.7-.6*(d-84)/60,
 houses:[
  // St Peter's: two white gables to the street and the entrance between them, up a flight of steps
  {tall:1.25,stand:[16,-20],more:(y,F)=>church(y,F),wings:[{r:[8.7,20.5,-33,-12.7],h:5.1,f:1,roof:'gable',run:'o',pitch:.55,over:.2,col:0x7a3a34,win:NONE},{r:[25,35.2,-29,-13.6],h:5.3,f:1,roof:'gable',run:'o',pitch:.55,over:.2,col:0x7a3a34,win:NONE},{r:[20.5,25,-28,-14.4],h:6.3,f:1,roof:'flat',rim:.3,col:0xc9c6c0,win:NONE},{r:[33,36.4,-37,-29],h:3.2,f:1,roof:'gable',run:'o',pitch:.4,col:0x8f4138,win:TALL}]},
  {tall:1.35,stand:[44,-9],wings:[{r:[38.7,52,-21,-13.8],h:3.1,f:1,roof:'gable',run:'d',pitch:.7,col:0x6b5248,win:TALL,front:[[R,44.4,TEAK]]},{r:[39,51.6,-27.6,-21],h:3,f:1,roof:'flat',win:TALL}],stacks:[[47,-17,6.6]]},
  {tall:1.25,stand:[60,-8],wings:[{r:[54.6,66,-23.6,-15.4],h:6.2,f:2,roof:'flat',win:WIDE,dark:1,decks:[['o+',57,66,3.1,1.6,'glass']]},{r:[56,62.6,-29,-23.6],h:6.2,f:2,roof:'flat',win:TALL},{r:[54.6,60,-15.4,-12.4],h:3.1,f:1,roof:'flat',rail:'glass',rim:.2,win:WIDE,dark:1}]},
  // past Van Kamp Street
  {tall:.9,stand:[90,-10],wings:[{r:[84.6,95.6,-29,-15.4],h:5.6,f:2,roof:'gable',run:'d',pitch:.16,col:0x787d80,win:WIDE,dark:1,decks:[[R,84.6,95.6,2.9,1.6,'bars']]}]},
  ...[[97.8,104.7,112.2],[114,121.2,128.2]].map(([a,m,b])=>({tall:1.12,stand:[(a+b)/2,-8.4],more:(y,F)=>{for(let [p,q] of [[a,m],[m,b]]){for(let d of [p+.35,q-.35])F.box(d,-11.9,y,6.25,.42,.6,WHITE,{kind:'shell'});F.box((p+q)/2,-11.9,y+6.2,.5,q-p-.3,.6,WHITE,{kind:'shell'})}},
   wings:[{r:[a,m,-31.4,-13.8],h:6,f:2,roof:'hip',pitch:.36,col:0x70777d,wall:0xe3e0d9,win:WIDE,dark:1,decks:[[R,a+.4,m-.3,3,1.6,'bars']]},{r:[m,b,-31.4,-13.8],h:6,f:2,roof:'hip',pitch:.36,col:0x70777d,wall:0xe3e0d9,win:WIDE,dark:1,decks:[[R,m+.3,b-.4,3,1.6,'bars']]}]})),
  {stand:[136,-9],wings:[{r:[129,142,-23.4,-14.6],h:6.4,f:2,roof:'hip',pitch:.4,col:0x8a9196,win:WIDE},{r:[129,134.6,-38,-22],h:6.4,f:2,roof:'hip',pitch:.4,col:0x8a9196,win:TALL}]},
  // the other side: a low white house behind a grey wall, and a very big old roof
  {stand:[22,7],wings:[{r:[12.4,29,9.2,21],h:3.3,f:1,roof:'hip',pitch:.5,col:0xa5402f,win:TALL}]},
  {stand:[32,7],more:(y,F)=>{let [x,z]=KC.at(33.4,10.6);pole(0xd5d8d8,x,y+5.6-gnd(x,z),z,.06,4.6,.06);box(0xd5d8d8,x,y+6.6-gnd(x,z),z,1.7,.06,.06);box(0xd5d8d8,x,y+7.2-gnd(x,z),z,.06,.06,1.7)},wings:[{r:[29.4,37.6,7.9,15],h:3.4,f:1,roof:'flat',rim:.35,win:SMALL,front:[[L,31.6,WHITE]]},{r:[34.6,37.6,15,20.8],h:2.8,f:1,roof:'flat',win:NONE}]},
  {stand:[52,8],wings:[{r:[40.5,58.4,9.7,35.2],h:3.7,f:1,roof:'hip',pitch:.42,over:.8,col:0x5d574f,win:SMALL},{r:[52,69,18,35.2],h:3.7,f:1,roof:'hip',pitch:.42,over:.8,col:0x5d574f,win:SMALL}],stacks:[[55.4,13,7.4,WHITE,1.2,.9]]},
  // terracotta roof with a wide edge on brackets, brown boards above and plaster below
  {tall:1.18,stand:[95,7],more:(y,F)=>{for(let d=86;d<109;d+=2)if(d<96.6||d>103.4)F.bar([d,8.7,y+6.3],[d,7.9,y+6.95],.1,DARKWOOD);for(let o of [6.9])F.box(98.4,o,y+2.95,.16,9.4,.16,DARKWOOD);for(let d of [94,98.4,102.8])F.box(d,7.5,y+3.1,.12,.12,1.9,DARKWOOD);for(let d of [94,102.8])F.box(d,6.9,y-.2,3.2,.16,.16,DARKWOOD)},
   wings:[{r:[85,108,8.7,18.7],h:7.1,f:2,roof:'hip',pitch:.36,over:.9,col:0xb5694c,wall:CREAM,win:[4,.62,1.2,2.4],dark:1,skins:[[85.3,87.9],[89.6,92.2],[93.9,96.8],[103.2,104.4],[106.1,107.7]].map(([a,b])=>[L,a,b,4.1,6.7,0x6b3d28,21]),holes:{[L]:[{s:[88,89.5],y:[4.7,6.3],nx:2},{s:[92.3,93.8],y:[4.7,6.3],nx:2},{s:[104.5,106],y:[4.7,6.3],nx:2},{s:[86,91],y:[1.2,2.4],nx:4},{s:[92.2,96.6],y:[1.2,2.4],nx:4},{s:[103.8,107.2],y:[1.2,2.4],nx:3}]}},{r:[97,103,7.4,10],h:7.1,f:2,roof:'hip',pitch:.36,over:.9,col:0xb5694c,wall:CREAM,win:NONE,dark:1,holes:{[L]:[{s:[98.2,101.8],y:[4.6,6.6],nx:3}]},decks:[[L,97.6,102.4,3.75,.7,'bars',DARKWOOD]]},{r:[108,111.6,10,18.6],h:3.4,f:1,roof:'flat',wall:CREAM,rail:'bars',rim:.2,win:NONE,doors:[garage(L,109.8,2.8,TEAK,21)]}]},
  {stand:[132,7],wings:[{r:[127,139,8,20],h:3.4,f:1,roof:'hip',pitch:.5,col:0x9a4c38,win:TALL,front:[[L,132,DARKWOOD]]},{r:[121,127,9,19.6],h:2.8,f:1,roof:'flat',col:0x8d8d88,win:SMALL,doors:[garage(L,124,2.8,WHITE)]}],stacks:[[133.4,10.6,6.2]]},
 ],
 lines:[
  // the church: black bars on a white foot, open at the parking beside it
  [[6.2,-38,...side],[6.2,-12,'bars',{h:2,foot:.8}],[6.2,-6.2,'bars',{h:2,foot:.8}],[22.6,-6.2,...bars(2.2)],[24.4,-6.2,'bars',{h:2,foot:.8}],[25.4,-6.2,'bars',{h:2,foot:.8}],[25.4,-13.6]],[[6.2,-38,...side],[36.8,-38,...side],[52.8,-38,...side],[69.8,-38]],
  [[36.8,-38,...side],[36.8,-6.2,'hedge',{h:2.4,t:1.1,plinth:.8,rock:WHITE}],[43.6,-6.2,'gate',{h:1.8,col:0x7a5234,type:7,pier:WHITE}],[44.8,-6.2,'hedge',{h:2.4,t:1.1,plinth:.8,rock:WHITE}],[52.8,-6.2,...w(1.7,{top:.6,wide:.7})],[59.4,-6.2,...slats(WHITE,1.9)],[62.4,-6.2,...w(1.7)],[68.6,-6.2,...w(1.7)],[69.8,-8,...w(1.7)],[69.8,-38]],[[52.8,-38,...side],[52.8,-6.2]],
  // between Van Kamp Street and The Meadway
  [[81.4,-38.6,...w(1.9)],[81.4,-9,...w(2.4,{piers:4})],[82.8,-7.4,...w(2.4,{piers:4})],[96.8,-7.5,...w(2)],[100.2,-7.5,'gate',{h:2,col:0xd9d6cd,type:7,pier:WHITE}],[101.3,-7.5,...w(2)],[107.6,-7.5,'gate',{h:2,col:0xd9d6cd,type:7,pier:WHITE}],[108.7,-7.5,...w(2)],[112,-7.6,...bars(2.2,WHITE)],[114.2,-7.6,...w(2)],[117,-7.6,'gate',{h:2,col:0xd9d6cd,type:7,pier:WHITE}],[118.1,-7.6,...w(2)],[124.4,-7.6,'gate',{h:2,col:0xd9d6cd,type:7,pier:WHITE}],[125.5,-7.6,...w(2)],[128.6,-7.6,...w(1.9)],[143.2,-7.7,...w(1.9)],[144.4,-9,...w(1.9)],[144.6,-38.6,...side],[96.8,-38.6,...side],[81.4,-38.6]],
  [[96.8,-7.5,...side],[96.8,-38.6]],[[128.6,-7.6,...side],[128.6,-38.6]],[[112,-7.6,...w(1.8)],[112,-13.8]],[[114.2,-7.6,...w(1.8)],[114.2,-13.8]],
  // the other side
  [[6.6,21.6,...side],[6.6,9,...w(1.7)],[11.4,6.8,'panel',{h:1.7,col:0xc9cac8,piers:2.4}],[31,6.7,...bars(1.8)],[32.2,6.7,'panel',{h:1.7,col:0xc9cac8,piers:2.4}],[38.4,6.4]],[[6.6,21.6,...side],[38.4,21.6,...side],[38.4,37.6,...side],[70.2,37.6,...w(1.7,{col:0xcfcdc6})],[70.2,8,...w(1.7,{col:0xcfcdc6})],[69,6.2,...w(1.7,{col:0xcfcdc6})],[67.4,6.2,'gate',{h:1.7,col:0x8d9293,type:22,pier:0xcfcdc6}],[63.8,6.2,...w(1.7,{col:0xcfcdc6})],[38.4,6.4]],[[38.4,6.4,...side],[38.4,21.6]],
  [[81.4,20.9,...side],[81.4,7.6,...w(2.3,{col:BEIGE,cap:0xddd3c0})],[82.8,6.3,...w(2.3,{col:BEIGE,cap:0xddd3c0})],[100.4,6.2,'gate',{h:2.2,col:0x8d6a4c,type:21,pier:BEIGE}],[102,6.2,...w(2.3,{col:BEIGE,cap:0xddd3c0})],[108,6.1,...timber(TEAK,2.1,BEIGE)],[111.6,6,...w(1.4)],[122,5.8,...bars(1.6,WHITE)],[126,5.7,...w(1.8)],[142.6,5.4,...w(1.8)],[144.2,7,...w(1.8)],[144.4,20.9,...side],[81.4,20.9]],[[111.8,6,...side],[111.8,20.9]]].map(l=>KC.electrify(l,[[81.4,96.8,-38.6,-7.45]])), // an electric fence right round one plot
 beside:[],
 pools:[[57.6,61.4,-10.6,-7.8],[86.6,95.4,-11.6,-9.2],[99,103.4,-10.8,-9],[106,110,-10.8,-9],[115.4,119.6,-10.8,-9],[122.4,126.8,-10.8,-9],[134.4,141.4,-11.6,-8.8,1],[30,34.4,16.6,20.4,1],[140.6,142.8,12.6,18]],
 floors:[[8,25.4,-6.1,TAR],[25.4,36.8,-13.6,TAR],[36.8,69,-6.1,TAR],[82,111.6,-7.4,TAR],[111.6,114.6,-38,COBBLE],[114.6,144,-7.5,TAR],[8,69,6.4,TAR],[82,108,6.1,TAR],[108,111.6,10,COBBLE],[111.6,122,5.8,TAR],[122,126,9,COBBLE],[126,143,5.4,TAR]],
 yards:[[59,69.6,7,17.6,TILE],[36.6,38.4,-30,-13.6,TAR],[54.6,66,-11.6,-7,TILE],[97.4,111.4,-13.6,-8,TILE],[114.8,128,-13.6,-8,TILE],[22.6,24.4,-14.4,-6.2,TILE]],
 corners:[[[[8,-6.1],[6.2,-6.2],[6.2,-20]],[[8,-5.1],[5.2,-6.4],[5,-20]]],[[[11.4,6.8],[6.6,9],[6.6,20]],[[11.4,5.6],[5.6,7.2],[5.4,20]]],...[-1,1].map(e=>[[[68.6,6.2*e],[69.8,8*e],[69.8,30*e]],[[68.6,5.2*e],[70.6,6.8*e],[70.9,30*e]]]),[[[82.8,-7.4],[81.4,-9],[81.4,-30]],[[82.8,-6],[80.9,-7.4],[80.6,-30]]],[[[82.8,6.3],[81.4,7.6],[81.4,20]],[[82.8,5],[80.8,6.6],[80.8,20]]],[[[143.2,-7.6],[144.4,-9],[144.6,-30]],[[143.2,-6.6],[146,-8],[147,-30]]],[[[142.6,5.4],[144.2,7],[144.4,20]],[[142.6,4.4],[145.8,6],[146.6,20]]]],
 lamps:[29,63,97.1,131.1],lampSide:1,cars:[[8.4,-1],[13.4,-1],[18.8,-1],[41,-1],[46.4,-1],[51.8,-1],[65.4,-1],[85.4,-1],[90.8,-1],[102,-1],[108,-1],[118,-1],[121.6,-1],[133.4,-1],[139,-1]],
 green:[[15,12,F=>{F.bed(7,21.6,-7.9,-6.9,.7,[...FLOWERS,...LUSH]);F.bed(17,21.8,-11.6,-8.6,1,DARK)}],[45,12,F=>{F.bed(37.8,43,-12.6,-7.6,1.3,DARK);F.bed(45.4,52,-10,-7.4,1.3,[...FLOWERS,...DARK])}],[64,10,F=>{F.bed(62,69,-11.4,-7.2,1.1,DARK)}],[90,12,F=>{F.bed(83,96,-9,-8.2,1.6,DARK);F.bed(83,96.2,7,8.2,.7,LUSH)}],[112,16,F=>{F.bed(98,111.4,-8.6,-7.9,.6,LUSH);F.bed(115,128,-8.6,-7.9,.6,LUSH);F.bed(129.4,143,-8.6,-8,.8,DARK)}],[122,16,F=>{F.bed(112.6,120,12,20,1.2,DARK);F.bed(128,142,6.4,7.4,.6,LUSH)}]],
 trees:[[19,-9.4,{h:5.6,w:5}],[9.6,-8.6,{h:4.6,w:4}],[39,-10,{h:5,w:5}],[48.6,-8.2,{h:4.6,w:4.4,leaf:FLOWERS}],[103.4,-6.4,{h:4.2,w:3.4}],[116,9.4,{h:8.4,w:8.4}],[131.4,-10.4,{h:5.4,w:5}],[9,15,{h:7,w:6.6}],[128,-6.4,{h:4,w:3.4}]],
 palms:[[63.4,-12.6,1,8.4],[83.4,-12,1,7.4],[142.6,-10.6,1,5],[142.4,8.4,1,4.6]],
 balls:[[96,3.4],[99,3.35],[101.6,3.3],[103.2,3.3],[105.2,3.25]]}
// what the church has of its own: tall narrow windows, brick arches with three lights over the door, steps down to the gate
function church(y,F){
 let BRICK=0x8d5a42,glass=(d0,d1,l,h,o)=>{F.box((d0+d1)/2,o,y+l,h-l,d1-d0,.08,0x3a4650,{kind:'trim',type:13});F.box((d0+d1)/2,o+.05,y+h,.1,d1-d0+.2,.14,WHITE)}
 for(let [a,o] of [[14.6,-12.66],[30.1,-13.56]])for(let e of [-4,0,4])glass(a+e-.32,a+e+.32,1.5,e?3.7:4.5,o)
 F.box(22.75,-14.3,y+3,2.3,3.4,.2,BRICK,{type:20});for(let e of [-1,0,1])F.box(22.75+e,-14.18,y+3.4,1.5+(e?0:.25),.7,.12,0x7fa3c0,{type:13});F.box(22.75,-14.3,y+5.75,.35,2.6,.2,BRICK,{type:20})
 F.box(22.75,-14.3,y,2.6,2.2,.16,0x4a3026,{type:7});F.box(22.75,-13.6,y+2.72,.18,4.2,1.5,WHITE)
 let foot=KC.level(22.75,-7.4),n=Math.max(1,Math.ceil((y-foot)/.17));for(let i=0;i<n;i++)F.box(22.75,-13.4+i*.34+(i?.9:.45),foot-.4,y-i*.17-foot+.4,3.4,i?.36:1.6,0xb3aea4,{type:8})}

// ---------------------------------------------------------------- putting it into the squares of the map
// CITY.sideStreets(name, streets) does it for any list of such stretches; city/argyle-fairway.js uses it as well
CITY.sideStreets=(NAME,STREETS)=>{
// a house with tall:1.2 is that much higher than its table says, with all its floors, balconies and what stands on it
const grow=(h,k)=>{for(let v of h.wings){v.h=Math.max(v.h*k,v.doors?Math.min(v.h,2.7):0);if(v.y)v.y*=k;for(let q of v.skins||[]){q[3]*=k;q[4]*=k}for(let q of v.decks||[])q[3]*=k;for(let q of Object.values(v.holes||{}).flat())q.y=q.y.map(y=>y*k)}for(let q of h.stacks||[])q[2]*=k
 if(h.more){let more=h.more;h.more=(y,F)=>{let up=v=>v>y?y+(v-y)*k:v;more(y,{...F,box:(d,o,b,t,...r)=>F.box(d,o,up(b),up(b+t)-up(b),...r),bar:(a,b,...r)=>F.bar([a[0],a[1],up(a[2])],[b[0],b[1],up(b[2])],...r)})}}}
for(let s of STREETS){
 let {K}=s;s.F={...CITY.finish(K),bed:K.bed};s.kits=[[K,[...s.houses,...s.more||[]],s.F],...(s.angled||[]).map(([p,q,houses])=>{let k=turned(K,p,q);return [k,houses,{...CITY.finish(k),bed:k.bed}]})]
 for(let [,houses,F] of s.kits)for(let h of houses){if(h.tall)grow(h,h.tall);h.fine=F.fine;if(h.more){let more=h.more;h.more=y=>more(y,F)}for(let v of h.wings)if(v.win===WIDE)v.dark=1}
 s.rows=s.kits.flatMap(([k,houses])=>houses.flatMap(h=>k.rows(h)))
 K.basins(s.pools)
 s.sets=Array.isArray(s.kerbs)?s.kerbs:[s.kerbs]}
const between=(l,d)=>{if(d<=l[0][0])return l[0][1];for(let i=1;i<l.length;i++)if(d<=l[i][0])return l[i-1][1]+(l[i][1]-l[i-1][1])*(d-l[i-1][0])/(l[i][0]-l[i-1][0]);return l.at(-1)[1]}
// where the kerb is beside d
const kerb=(s,d,e)=>between((s.sets.find(k=>d<k[1].at(-1)[0]+8)||s.sets.at(-1))[e],d)
const inWing=(s,x,z,m)=>s.kits.some(([k,houses])=>{let [d,o]=k.back(x,z);return houses.some(h=>h.wings.some(v=>!v.y&&k.inRect(d,o,v.r,m)))})
for(let s of STREETS){
 let {K}=s,at=K.at,drives=s.floors.filter(f=>f[3]!==TAR)
 // the road between its kerbs and the pavements beside it, in short pieces that follow the kerb
 s.ground=[]
 for(let set of s.sets){let a=Math.max(set[-1][0][0],set[1][0][0]),b=Math.min(set[-1].at(-1)[0],set[1].at(-1)[0]),n=Math.ceil((b-a)/6),line=e=>Array.from({length:n+1},(_,i)=>{let d=a+(b-a)*i/n;return at(d,between(set[e],d))});s.ground.push(...CITY.lay.strip(line(-1),line(1),ROAD))}
 for(let [a,b,far,what] of s.floors){let e=Math.sign(far),n=Math.max(1,Math.round((b-a)/6)),row=out=>Array.from({length:n+1},(_,i)=>{let d=a+(b-a)*i/n;return at(d,out?far:kerb(s,d,e))});s.ground.push(...CITY.lay.strip(row(0),row(1),what))}
 for(let [wall,edge] of s.corners)s.ground.push(...CITY.lay.strip(wall.map(q=>at(...q)),edge.map(q=>at(...q)),PAVED))
 for(let y of s.yards)s.ground.push([(y.length>2?K.rect(y):y[0]).map(q=>at(...q)),y.at(-1)])
 s.open=[...drives.map(([a,b,far])=>[a,b,Math.min(0,far),Math.max(0,far)]),...s.lines.flatMap(l=>K.gateways(l)),...s.kits[0][1].flatMap(h=>K.doorways(h)),...s.yards.filter(y=>y.length>2)]
 K.keepOpen(...s.open)
 s.palmsAt=s.palms.map(([d,o,...more])=>[...at(d,o),...more])
 s.parts=[...s.pools.map(p=>[[(p[0]+p[1])/2,(p[2]+p[3])/2],6,()=>K.pool(p)]),...s.lines.flatMap(l=>K.parts(l)),...s.green.map(([d,r,fn])=>[[d,0],r+20,()=>fn(s.F)]),
  ...s.trees.map(([d,o,{h,w,...more}])=>[[d,o],w/2,()=>K.tree(d,o,{h,w,leaf:[0x8fb064,0x7a9a54,0x9cb86e],low:.34,round:.8,bark:0x8d8274,twigs:2,...more})]),
  ...(s.balls||[]).map(([d,o])=>[[d,o],1,()=>{let [x,z]=at(d,o);rock(0xb5916f,x,.24,z,.5,.5,.5);furniture.push([x,z,x,z,.24,false])}])]
 CITY.plotted??={}
 CITY.plotted[s.name]={loose:()=>K.loose(s.lines,[...s.kits[0][1].map(h=>h.wings.filter(v=>!v.y)),(s.beside||[]).map(r=>({r}))]),at:(d,o)=>{d+=s.from||0;return at(d,o+(s.row?s.row(d):0))},lanes:[-1.6,1.6],length:s.length-(s.from||0)}}

const near=(s,d,o)=>d>-2&&d<s.length&&Math.abs(o)<7.4
// long straight kerbs of the map get the points of the real ones between their ends
function bend(l,s){for(let [d,o,u,v] of s.snap?Array.isArray(s.snap[0])?s.snap:[s.snap]:[])l=l.map(p=>{let q=s.K.back(...p);return Math.hypot(q[0]-d,q[1]-o)<.6?s.K.at(u,v):p});let out=[l[0]];for(let i=1;i<l.length;i++){let a=s.K.back(...l[i-1]),b=s.K.back(...l[i]),lo=Math.min(a[0],b[0]),hi=Math.max(a[0],b[0]),e=Math.sign(a[1]),set=hi-lo>40&&e===Math.sign(b[1])&&Math.abs(a[1])<5.4&&Math.abs(b[1])<5.4&&s.sets.find(k=>k[e][0][0]>lo-6&&k[e].at(-1)[0]<hi+6)
  if(set){let p=set[e].filter(q=>q[0]>lo+.5&&q[0]<hi-.5).map(q=>s.K.at(...q));out.push(...a[0]<b[0]?p:p.reverse())}out.push(l[i])}return out}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='camps'||data[NAME])return
 let x0=i*500,z0=j*500,mine=(x,z)=>x>=x0&&x<x0+500&&z>=z0&&z<z0+500
 if(!STREETS.some(s=>[0,s.length/2,s.length].some(d=>[-35,0,30].some(o=>mine(...s.K.at(d,o))))))return
 data[NAME]=true
 let zoned=(x,z,m=0)=>STREETS.some(s=>{let [d,o]=s.K.back(x,z);return s.zones.some(r=>s.K.inRect(d,o,r,m))}),centre=p=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length]
 data.B=data.B.filter(b=>b.draw||!zoned(...centre(b[2])))
 // the ground behind the walls is mapped as bare earth: here it is lawn
 if(data.ground[8]?.[0]){let [v,t]=data.ground[8],[p,u]=data.ground[7]||[[],[]],keep=[];p=[...p];u=[...u];for(let k=0;k<t.length;k+=3){let q=[0,1,2].map(m=>[v[2*t[k+m]],v[2*t[k+m]+1]]);if(zoned((q[0][0]+q[1][0]+q[2][0])/30,(q[0][1]+q[1][1]+q[2][1])/30,6))for(let c of q){u.push(p.length/2);p.push(...c)}else keep.push(t[k],t[k+1],t[k+2])}data.ground[7]=[p,u];data.ground[8]=[v,keep]}
 for(let s of STREETS){
  let {K}=s
  for(let b of s.rows)if(mine(...centre(b[2])))data.B.push(Object.assign([...b],{paint:b.paint,draw:b.draw}))
  CITY.lay(data,s.ground,[x0,z0,x0+500,z0+500]);data.curbs=(data.curbs||[]).map(l=>bend(l,s))
  let edge=(d,o,more)=>{let e=Math.sign(o)||1;return K.at(d,e*Math.max(Math.abs(o),Math.abs(kerb(s,d,e))+more))}
  data.lamps=(data.lamps||[]).map(r=>{let [d,o]=K.back(r[0],r[1]);return s.lamps.some(l=>Math.abs(l-d)<1.5)&&Math.abs(o)<5?[...K.at(d,kerb(s,d,Math.sign(o))+Math.sign(o)*.55),...r.slice(2)]:r})
  data.signs=(data.signs||[]).map(r=>{let [d,o]=K.back(r[0],r[1]);return near(s,d,o)?[...edge(d,o,.6),...r.slice(2)]:r})
  data.marks=(data.marks||[]).map(r=>{let [d,o]=K.back(r[0],r[1]);return near(s,d,o)&&Math.abs(o)<3.4&&s.row&&d>5?[...K.at(d,o+s.row(d)),...r.slice(2)]:r})
  data.cars=(data.cars||[]).filter(r=>!near(s,...K.back(r[0],r[1])))
  let along=Math.atan2(...K.toWorld(1,0));for(let [d,e] of s.cars){let q=K.at(d,kerb(s,d,e)-e*1.05);if(mine(...q))data.cars.push([...q,along+(e<0?0:Math.PI)])}
  data.trees=(data.trees||[]).filter(r=>{let [d,o]=K.back(r[0],r[1]);return !(d>-1&&d<s.length+1&&Math.abs(o)<9)&&!inWing(s,r[0],r[1],1.5)&&!s.pools.some(p=>K.inRect(d,o,p,1))&&!s.open.some(p=>K.inRect(d,o,p,.6))&&!s.trees.some(t=>Math.hypot(t[0]-d,t[1]-o)<4)})
  for(let q of s.palmsAt)if(mine(q[0],q[1]))data.trees.push(q)
  for(let [d,o,k] of s.trees){let q=K.at(d,o);if(k.h>4&&mine(...q))(data.woods??=[]).push([...q,0,k.h,k.w])} // how they look from further off
  data.local=[...(data.local||[]),...s.parts.map(([p,r,fn])=>[...K.at(...p),r+3,fn]).filter(r=>mine(r[0],r[1]))]}
 data.walls=(data.walls||[]).filter(r=>!zoned(r[0],r[1],2.5))})
}
CITY.sideStreets.words={garage,turned,w,side,leaf,bars,slats,timber}
CITY.sideStreets('lincolnPark',[lincoln,upper,middle,lower])

// the middle of the road goes where it lies between the real kerbs. The crossings stay where they are
CITY.edits.push(()=>{let row=CITY.areas.find(a=>a.name==='camps').R.find(r=>r[0]==='Park Avenue')[2],put=(x,z,list)=>{let i=row.findIndex(q=>Math.hypot(q[0]-x,q[1]-z)<1);if(i>=0)row.splice(i,0,...list)}
 // the row runs up the avenue: what comes before a crossing is the stretch below it
 put(-418.9,3822,[144,84,72].map(d=>KC.at(d,lower.row(d))));put(-382.7,3753.6,[66,12].map(d=>KB.at(d,middle.row(d))))})
}
