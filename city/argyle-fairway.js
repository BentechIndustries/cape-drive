'use strict' // keeps the names of the functions below out of the game's own
// Argyle Street and The Fairway in Camps Bay, the two short streets that run down to the beach across Park Avenue: Argyle Street
// from Central Drive to Victoria Road, The Fairway from Park Avenue to Victoria Road. Every plot is laid out by eye from aerial
// pictures and Street View of September 2026, which were looked at only, on the open outlines of the map. The corner plots
// belong to city/lincoln-park.js, which also has the notation of these tables and puts them into the squares; the brick flats
// and the hotel by the beach are in city/camps-bay.js.
//
// P is Argyle Street going down from Park Avenue to the sea, Q the same street going up to Central Drive, W is The Fairway going
// down. In P and W the south side is on the left (o below zero), in Q on the right.
{
const KP=CITY.kit([-382.7,3753.6],[-.9167,-.3995],{sparse:1}),KQ=CITY.kit([-382.7,3753.6],[.9163,.4005],{sparse:1}),KW=CITY.kit([-418.9,3822],[-.9125,-.4091],{sparse:1})
const {garage,w,side,leaf,bars,slats,timber}=CITY.sideStreets.words
const WHITE=0xf1efe9,CREAM=0xe6d9bd,GREY=0xa9abaa,PLASTER=0xb4b6b1,COAL=0x43474a,BLACK=0x24282a,TEAK=0x7a5234,DARKWOOD=0x4c3a2c,SLATE=0x5b6068,ZINC=0x9ba2a5,ROCK=0xa9774e,SANDSTONE=0xa98c62,BRICK=0x8a4a38,WATER=0x4fa9b4
const ROAD=0,PAVED=1,BRICKS=2,TILE=3,TAR=4,COBBLE=5
const LUSH=[0xd4ea86,0xb8d674,0xe4f0a0,0xa6c668],DARK=[0x9cc070,0x88ac60,0x7fa05c],PINKS=[0xd9507a,0xb8d674,0xe0709a,0x9cc070]
const NONE=0,WIDE=[4.2,.82,.12,2.6],TALL=[2.6,.55,.3,2.5],RIBBON=[3.4,.8,1.1,2.2],SMALL=[3.4,.34,.95,2.2]
const R='o+',L='o-'
const palisade={h:2.1,foot:.14,slim:1,wall:0x9d9a92},stone=(h=2.3)=>['wall',{h,stone:1,col:ROCK}]
const CLIPPED={h:3.5,w:3,low:.4,round:.9,limbs:4,twigs:1} // the round clipped trees on the pavement

// ---------------------------------------------------------------- Argyle Street, from Park Avenue down to the beach
const lower={K:KP,name:'Argyle Street',from:8,length:126,zones:[[24,103,-39,-5],[103,112,-39,-5],[102,142,4.5,27]],
 snap:[75.2,-2.7,75.2,-3.9],kerbs:[{'-1':[[3.7,-3.5],[10,-3.9],[75.2,-3.9]],1:[[2.9,3.5],[10,3.1],[64,3.6],[70.6,4.3]]},{'-1':[[75.2,-3.9],[118,-3.9],[126.6,-3]],1:[[77.9,4.3],[84,3.5],[122,3.4],[129.7,3.9]]}],
 houses:[
  // white below and ribbed metal above, with windows cut into the metal and a wide white edge between the two
  {stand:[33,-7],more:(y,F)=>F.box(33.4,-11.2,y+4,.75,12.4,1.5,WHITE,{kind:'shell'}),wings:[{r:[27,39.6,-25,-11],h:4.1,f:1,roof:'flat',rim:.1,win:[4.2,.62,1.5,3.5],dark:1},{y:4.1,r:[27,39.6,-25,-11.4],h:3.7,f:1,roof:'flat',rim:.1,wall:0xb3b8b8,col:0xd9d9d6,win:[3.9,.42,1.2,2.8],dark:1,skins:[[R,27,29.3,.7,3.7,0xb3b8b8,10],[R,31.2,33.2,.7,3.7,0xb3b8b8,10],[R,35.1,37.1,.7,3.7,0xb3b8b8,10]]},{r:[36.4,40.6,-20,-11],h:4.1,f:1,roof:'flat',rail:'bars',win:NONE}]},
  {stand:[39,-7],wings:[{r:[37.5,40.6,-11,-6.5],h:3.4,f:1,roof:'flat',rim:.2,wall:COAL,cap:COAL,col:0x5b5f61,win:NONE,doors:[garage(R,39.1,2.4,ZINC,6,2.3)]}]},
  // garages under a terrace with a pool, the long white house with its curving roof behind it
  {stand:[47,-7],more:(y,F)=>{let n=40,at=i=>[40.8+13.8*i/n,y+6.5+.55*Math.sin(i/n*Math.PI*1.7-.9)];for(let i=0;i<n;i++){let [d,h]=at(i+.5);F.box(d,-13.4,h,.42,13.8/n+.03,3.6,WHITE,{kind:'shell'})}F.box(50.6,-9,y+3.2,.32,5.4,2.6,WATER,{type:13})},
   wings:[{r:[40.6,54.6,-14,-6.6],h:3.3,f:1,roof:'flat',rail:'bars',rim:.3,win:NONE,doors:[garage(R,42.6,2.6,WHITE)],front:[[R,45.2,WHITE]],skins:[['d+',-12.6,-8,1.2,2.5,GREY,6]]},{y:3.3,r:[40.6,54.6,-28,-14],h:3.2,f:1,roof:'flat',win:WIDE,dark:1},{y:3.3,r:[46,54.6,-37.6,-28],h:2.6,f:1,roof:'flat',win:TALL},{r:[41,54.6,-37.6,-14],h:3.3,f:1,roof:'flat',win:SMALL}]},
  // two storeys with brown shutters, a third one standing back above the tiles, garages under a big tree
  {stand:[60,-12],wings:[{r:[55.6,70.6,-24.4,-12],h:5.7,f:2,roof:'hip',pitch:.32,over:.7,col:0x6c5d50,win:[4.2,.5,1,2.3],dark:1,wins:{[R]:NONE},doors:[garage(R,57.4,3,0x6b3f2c,21)],front:[[R,60.4,DARKWOOD]],holes:{[R]:[{s:[57,59.6],y:[3.9,5.1],nx:2},{s:[62.6,66],y:[3.7,5.2],nx:3},{s:[67.4,69.6],y:[3.9,5.1],nx:2}]},skins:[[R,63.6,66.4,.05,2.3,0xd9cdbc,8]]},{y:5.2,r:[58,68.4,-23,-15],h:3.1,f:1,roof:'hip',pitch:.3,over:.5,col:0x6c5d50,win:[3,.5,.9,2.2],dark:1}]},
  {wings:[{r:[56,71,-39.6,-35.6],h:2.6,f:1,roof:'flat',col:0x55585a,win:NONE}]},
  // garages of the brick flats, their backs to the lawn
  {stand:[100,-17],wings:[{r:[74.6,102.4,-19,-13.4],h:2.5,f:1,roof:'flat',rim:.3,wall:BRICK,cap:0x9a5744,col:0x4f5254,win:NONE,base:BRICK,doors:[78,84,90,96].map(d=>garage(L,d,4.6,COAL,6,2.3))}]},
  {stand:[90,-26],wings:[{r:[74.6,102.4,-38.2,-26],h:3,f:1,roof:'flat',rim:.3,wall:BRICK,cap:0x9a5744,col:0x4f5254,win:NONE,base:BRICK,doors:[78,84,90,96].flatMap(d=>[garage(R,d,4.6,COAL,6,2.3),garage(L,d,4.6,COAL,6,2.3)])}]},
 ],
 angled:[
  // the black house: three storeys of glass and dark screens behind a terrace of pools
  [[108,11],[131,18],[{tall:0.93,stand:[3,13],more:(y,F)=>{for(let [a,b,c,e] of [[.4,4.6,-3.6,-1],[6,11,-3.8,-1.2],[12.6,17,-3.8,-1.4]]){F.box((a+b)/2,(c+e)/2,y+.16,.14,b-a,e-c,WATER,{type:13});F.box((a+b)/2,c-.1,y+.1,.34,b-a+.2,.08,0xbfe0e4,{kind:'rail',type:14})}F.box(12,-.9,y+9,.34,24.6,2.4,COAL,{kind:'shell'})},
   wings:[{r:[0,24,0,15.4],h:9.2,f:3,roof:'flat',rim:.35,wall:0x34383a,cap:0x50565a,col:0x4b4f52,win:WIDE,dark:1,decks:[[L,.2,23.8,3.05,1.8,'glass',COAL],[L,.2,23.8,6.1,1.8,'glass',COAL],['d+',1,14,3.05,1.5,'glass',COAL],['d+',1,14,6.1,1.5,'glass',COAL]],skins:[[L,8.6,11,.1,9,0x23272a,21],[L,18,20.4,3.2,9,0x23272a,21]],on:[[4,9,11,13.6,'solar'],[10,15,11,13.6,'solar']]},
    {r:[-.4,18,-4.4,0],h:.1,f:1,roof:'flat',rim:.05,wall:0x8b8178,win:NONE}]}]]],
 lines:[
  [[23.7,-6.4,...slats(0x3b3f41,2.2,COAL)],[25.8,-6.5,...w(2.2,{col:COAL,cap:COAL})],[37.5,-6.6]],[[26,-36.9,...side],[55.2,-39.7]],
  // the lawn of the brick flats behind black railings, all along the street and round the corner by the beach
  [[71.6,-41,'bars',palisade],[71.6,-6.6,'bars',palisade],[122,-6.6,'bars',palisade],[132,-6.2,'bars',palisade],[158,-7,'bars',palisade],[166.8,-11]],
  // the planted wall below the pools, steps up between its two halves
  [[103,27.2,...side],[104.6,7,...w(2.4,{col:0x8b8178,cap:0x8b8178,ivy:1})],[119,6.8,...bars(2)],[121.4,6.8,...w(2.6,{col:0x8b8178,cap:0x8b8178,ivy:1})],[136.6,7,...w(2.6,{col:0x8b8178,cap:0x8b8178,ivy:1})],[139,9.4,...w(2.2,{col:0x8b8178,cap:0x8b8178,ivy:1})],[130.2,36,...side],[99.9,27.7,...side],[103,27.2]]],
 beside:[[23,24.2,-7,-6],[25.4,26.4,-37.4,-36.4],[54.6,55.8,-40.2,-39.2],[71,72.2,-41.6,-40.4],[166.2,167.4,-11.6,-10.4]],pools:[[131.8,134.6,11.4,20]],
 floors:[[9,26,-6.3,BRICKS],[26,54.6,-6.5,TAR],[54.6,71.4,-12,BRICKS],[71.4,126,-6.5,TAR],[6,68,6.5,TAR],[80,104.6,6.4,TAR],[104.6,128,6.6,COBBLE]],
 yards:[[[[70.4,-3.95],[78.2,-3.95],[78.2,-2.3],[70.4,-2.3]],ROAD],[74.6,102.4,-26,-19,TAR],[102.4,127,-36,-13.4,TAR],[73,116,-45,-38.2,TAR],[[[129,9.2],[138.6,9.2],[135.4,22],[129,22]],TILE]],
 corners:[],
 lamps:[22.4,56.4,90.5,124.4],lampSide:1,cars:[[16,1],[21,1],[26.6,1],[31.6,1],[47.4,1],[52.6,1],[58.4,1],[64,1],[79.6,-1],[90,-1],[96.4,-1],[104.4,-1],[110.4,-1],[115.8,-1]],
 green:[[32,12,F=>{F.bed(27,36.4,-10,-7.4,1.3,LUSH)}],[90,18,F=>{for(let d=73.6;d<101;d+=3.4)F.bed(d,d+2.2,-12.4,-10.2,2,DARK)}],[116,16,F=>{F.bed(103,130,-12.6,-9,1.7,DARK)}],[118,14,F=>{F.bed(105.4,118.4,5.4,6.4,.7,LUSH);F.bed(122,136,5.4,6.4,.7,LUSH)}]],
 trees:[[65.6,-7.2,{h:8.4,w:9.6,low:.3}],[103.6,-9.8,{h:6.4,w:7}],[110,-10,{h:7,w:7.4}],[117,-9.6,{h:7,w:7.6}],[125.4,-9.4,{h:7.4,w:7.6}],[107.4,5.7,{h:7,w:5.6,bark:0xb7b06a,low:.34,tuft:.6,thin:1}],[112.8,5.6,{h:7.4,w:6,bark:0xb7b06a,low:.3,tuft:.6,thin:1}],[125.6,5.6,{h:6.4,w:5,bark:0xb7b06a,low:.34,tuft:.6,thin:1}],[131.4,5.8,{h:6,w:4.6,bark:0xb7b06a,low:.34,tuft:.6,thin:1}],[58.6,-29.4,{h:7.4,w:7.4}],[31,-30,{h:4.6,w:4.4}]],
 palms:[[36.4,-33.4,1,7.4]]}

// ---------------------------------------------------------------- Argyle Street, from Park Avenue up to Central Drive
const upper={K:KQ,name:'Argyle Street, upper end',from:8,length:80,zones:[[36.4,98,-45,-5],[33.4,92,5.4,45]],
 kerbs:{'-1':[[4.2,-3.5],[76.5,-3.7]],1:[[3.3,3.5],[76.4,3.4]]},
 houses:[
  // a pair of grey houses three storeys high, black scrolled railings, the garages in front with a terrace on top
  {tall:1.1,stand:[43,-8],wings:[{r:[37.2,44.6,-23,-13.6],h:8.4,f:3,roof:'flat',rim:.3,wall:0xc3c5c3,col:0xa9604e,win:TALL,decks:[[R,40.6,43.8,5.7,.5,'bars',BLACK]]},{r:[44.6,52,-23,-13],h:9.1,f:3,roof:'flat',rim:.3,wall:0xc3c5c3,col:0xa9604e,win:TALL,decks:[[R,46,50.6,5.9,.5,'bars',BLACK]]},{r:[41,48.6,-28.4,-23],h:7.6,f:2,roof:'flat',rim:.3,wall:0xc3c5c3,col:0xa9604e,win:SMALL},
   {r:[37.2,44.6,-13.6,-10.6],h:3,f:1,roof:'flat',rail:'bars',rim:.15,wall:0xc3c5c3,win:NONE,doors:[garage(R,39.4,3.4,WHITE)],front:[[R,42.8,WHITE]]},{r:[44.6,51,-13,-10],h:3.2,f:1,roof:'flat',rail:'bars',rim:.15,wall:0xc3c5c3,win:NONE,doors:[garage(R,47.2,4,WHITE)]}],stacks:[[44.6,-13.4,9.6,0x4a4e50,.34,.34]]},
  {stand:[64,-9],wings:[{r:[61,67.4,-13,-9],h:2.5,f:1,roof:'flat',rim:.1,wall:0x5a5147,col:0x4d4a45,win:NONE}]},
  {wings:[{r:[65,77,-42,-31],h:3.5,f:1,roof:'hip',pitch:.55,col:SLATE,win:TALL},{r:[65,71,-31,-29],h:3.5,f:1,roof:'hip',pitch:.55,col:SLATE,win:TALL}]},
  // grey floors with long glass balconies stepping back over the garages, a zinc roof at the back
  {stand:[82,-8],more:(y,F)=>{F.box(88.6,-13.6,y+4.05,.5,17,3,GREY,{kind:'shell'});F.box(88.6,-14.8,y+10.1,.32,17.6,3,COAL,{kind:'shell'})},
   wings:[{r:[80,97,-29,-13],h:4.1,f:1,roof:'flat',rim:.2,rail:'glass',wall:GREY,win:NONE,doors:[garage(R,83.6,5,COAL)],skins:[[R,87.4,96,.3,3.6,0x3c4144,21]]},{y:4.1,r:[80,97,-29,-15],h:6,f:2,roof:'flat',wall:0x8f9596,col:0x5d6368,win:WIDE,dark:1,decks:[[R,80,97,2.65,1.3,'glass',GREY]]},{r:[81,96.4,-38,-29],h:12,f:4,roof:'lean',to:['d-'],pitch:.12,col:0x7f909c,wall:GREY,win:WIDE,dark:1}]},
  // the other side: the shed by the lane and the big old hall behind it
  {stand:[49,8],wings:[{r:[45,51.6,7.6,18],h:2.9,f:1,roof:'gable',run:'o',pitch:.42,col:0x545b61,win:NONE}]},
  {stand:[50,30],wings:[{r:[39.6,51,24,42.4],h:3.7,f:1,roof:'gable',run:'o',pitch:.34,col:0x6e6d67,wall:0xdfdbd0,win:SMALL},{r:[51,55.2,20.4,34],h:3.5,f:1,roof:'lean',to:['d-'],pitch:.12,col:0x4f6152,wall:0xdfdbd0,win:SMALL}]},
  // the porch of the terrace and its garden above the street
  {stand:[59,7],wings:[{r:[58.6,61.2,7.1,10.4],h:3.5,f:1,roof:'flat',rim:.2,win:NONE,front:[[L,59.8,0x4c5358]]},{r:[61.2,68,7.2,10],h:3.3,f:1,roof:'flat',rail:'bars',rim:.15,win:NONE}]},
 ],
 // five white houses side by side at an angle to the street, bay windows with small pointed roofs, each a little higher than the last
 angled:[[[58.6,11.8],[71.6,7.8],[0,1,2,3,4].map(i=>{let b=6.2*i,a0=[0,.6,1.4,1.6,1.2][i],a1=[13.2,13,13.4,13,0][i]||9.4;return {tall:1.17,stand:[4,b+2.6],wings:[{r:[a0,a1,b,b+6.2],h:7-(i%2)*.35,f:2,roof:'flat',rim:.35,col:0x565c62,win:TALL,wins:{[L]:i?NONE:SMALL}},{y:7-(i%2)*.35,r:[a0+4.6,a0+8.2,b+2,b+6],h:.5,f:1,roof:'flat',rim:.1,win:NONE},
   ...i?[{r:[a0-.3,a0+.3,b+3.4,b+5.4],h:6.2,f:2,roof:'hip',pitch:.5,over:.15,col:0x8a9196,win:TALL}]:[{y:3.6,r:[2,4.4,-.9,.2],h:2.4,f:1,roof:'hip',pitch:.6,over:.15,col:0x8a9196,win:TALL},{y:3.6,r:[7.6,10.4,-.9,.2],h:2.4,f:1,roof:'hip',pitch:.6,over:.15,col:0x8a9196,win:TALL}]]}})]],
 lines:[
  [[36.8,-28.8,...side],[36.6,-6.5,...bars(2.4,GREY)],[40.2,-6.5,...w(2.4,{col:PLASTER,cap:0xc8cac6})],[40.6,-6.5,...bars(2.2,GREY)],[41.8,-6.5,...w(2.4,{col:PLASTER,cap:0xc8cac6})],[44.7,-6.5,...w(2.2,{col:PLASTER,cap:0xc8cac6})],[44.7,-10.6]],[[51,-10.2,...w(2.2,{col:PLASTER,cap:0xc8cac6})],[51,-6.5,...w(2.2,{col:PLASTER,cap:0xc8cac6})],[55.4,-6.5,...side],[55.4,-28.8,...side],[36.8,-28.8]],
  // walls of rough brown stone, a drive between them, and pale slats before the garages of the last house
  [[55.4,-6.5,...stone(2.3)],[58.4,-6.5,...stone(2.6)],[71.8,-6.6,...stone(2.5)],[72,-9.4,...timber(0x9a8468,2.2)],[75.6,-9.4,...stone(2.5)],[75.8,-6.6,...stone(2.7)],[79.4,-6.8,...slats(0xb9bdbd,2.6,ROCK)],[86,-7.6,...w(2.5)],[91,-9.4,...w(2)],[97.6,-14,...side],[97.8,-38.4,...side],[79.2,-38.4]],[[79.2,-38.4,...side],[79.4,-6.8]],
  [[55.4,-28.8,...side],[79.2,-28.8]],[[56,-28.8,...side],[56,-44,...side],[79.2,-44,...side],[79.2,-38.4]],
  // the other side: a hedge by the parking places, then the lane, then the long wall round the terrace, on its foot of stone
  [[33.4,12.6,...leaf(1.6,1)],[45.1,12.8]],[[33.4,12.6,...side],[33.4,42.2,...side],[39.7,42.2]],
  [[61.2,7.1,...w(2.6,{plinth:.6,rock:0x8d8a83})],[70,7,...w(2.5,{plinth:.6,rock:0x8d8a83})],[78.4,7,...w(2.5)],[79,7,'gate',{h:2.2,col:WHITE,type:7,pier:WHITE}],[80,7.1,...w(2.5)],[84.6,9.4,...w(2)],[89,13.4,...w(2)],[88.4,25,...w(2)],[75.4,41.8,...w(2)],[70.6,43,...w(2)],[69.4,41.4]]],
 beside:[[69,70,41,42]],pools:[[67.5,70.5,-20.4,-12.4],[79.6,84,12.6,15.4],[80.8,85.6,18.4,21.2],[82.2,85.8,24.2,26.8]],
 floors:[[8,36.6,-6.4,TAR],[36.6,40.2,-10.4,COBBLE],[40.2,44.8,-6.5,COBBLE],[44.8,51,-10,COBBLE],[51,71.9,-6.4,TAR],[71.9,75.7,-9.4,BRICKS],[75.7,79.4,-6.6,TAR],[8,33.4,6.4,TAR],[33.4,44.6,12.4,TAR],[44.6,51.4,7.5,TAR],[57.6,78,6.9,TAR]],
 yards:[[40.3,44.6,-10.6,-6.6,COBBLE],[32.8,36.5,-10.8,-6.3,TAR],[[[51.4,5.6],[52.5,5.6],[56.2,19.6],[51.4,19.6]],BRICKS],[[[79.4,-6.8],[86,-7.6],[86.4,-5],[79.4,-5.4]],TAR],[[[86,-7.6],[91,-9.4],[90.6,-4.6],[86.4,-5]],TAR]],
 corners:[[[[78,6.9],[80,7],[84.6,9.3],[89,13.3]],[[78,3.6],[81.2,3.7],[85.6,4.7],[88.9,6.7]]]],
 lamps:[45.5],lampSide:-1,cars:[[29.6,-1],[59.4,-1],[65,-1]],
 green:[[62,16,F=>{F.bed(56.4,66,-8.4,-7.4,1.5,[...LUSH,...DARK]);F.bed(76.4,78.8,-28,-10,1.2,DARK);F.bed(56.4,58.6,-27,-9,1.4,DARK)}],[40,14,F=>{F.bed(34.4,44,13.6,22,1.5,DARK)}],[82,12,F=>{F.bed(80.4,83,5.4,6.6,1.1,PINKS);F.bed(70,79,7.6,8.6,.7,LUSH)}]],
 trees:[[58.4,-10,{h:6,w:6.4,low:.34}],[63,-15.4,{h:7,w:7}],[76.4,-8.6,{h:6.4,w:6.4,low:.36}],[57.6,-20,{h:6.6,w:6.4}],[75.6,-24,{h:6.4,w:6}],[37.4,18,{h:7.4,w:8}],[42.4,20,{h:6.6,w:6.6}],[46.6,4.7,CLIPPED],[62,4.6,CLIPPED],[73.6,4.6,CLIPPED],[60,-36,{h:7,w:7}]],
 palms:[[85.4,8.6,1,4.6,2.4],[82.2,8.8,1,5.4,2.4],[36,41,1,6]]}

// ---------------------------------------------------------------- The Fairway
const fairway={K:KW,name:'The Fairway',from:8,length:100,zones:[[21.8,100,-38.2,-5],[22.4,100,5,37]],
 kerbs:{'-1':[[3.5,-3.5],[10,-4.2],[80,-4.2],[87.3,-3.4]],1:[[3.3,3.5],[90.4,3.5]]},
 houses:[
  // an old bungalow with a slate roof behind a thick white wall
  {stand:[30,-9],wings:[{r:[23.6,35,-26,-12.4],h:3.2,f:1,roof:'hip',pitch:.42,over:.7,col:0x55585b,win:TALL},{r:[24,35,-29.4,-25],h:3,f:1,roof:'lean',to:[R],pitch:.1,col:0x8d8f8d,win:SMALL}],stacks:[[31.6,-17,6.2,WHITE,1.3,.8]]},
  {wings:[{r:[35.4,38.2,-29,-23.6],h:2.5,f:1,roof:'flat',win:NONE}]},
  // charcoal roofs over two storeys, a garage under a pergola, a high white wall with a panel of pale stone
  {stand:[46,-9],more:(y,F)=>{let g=KW.level(47.6,-6.4);F.box(47.6,-6.32,g+.35,2.5,4,.14,0xfff2da,{type:18});F.box(44.9,-6.42,g+.05,2.3,.9,.12,BLACK,{type:7})},
   wings:[{r:[40,53,-30,-20],h:5.6,f:2,roof:'hip',pitch:.4,over:.6,col:0x33383c,wall:0xe9e6de,win:WIDE,dark:1},{r:[41,51,-37,-30],h:5.6,f:2,roof:'hip',pitch:.4,over:.6,col:0x33383c,wall:0xe9e6de,win:TALL,dark:1},{y:5,r:[43.6,48.4,-23.4,-18.8],h:2.6,f:1,roof:'flat',rim:.1,wall:0x3a4044,col:0x33383c,win:[3.4,.7,.6,2],dark:1}]},
  {stand:[41,-7],wings:[{r:[39,43.6,-10.4,-6.5],h:2.9,f:1,roof:'flat',rim:.5,col:0xb9b9b4,win:NONE,doors:[garage(R,41.2,2.9,BLACK)]},{r:[39.2,46,-19.9,-10.4],h:2.9,post:1,slats:1,col:0x9b9d9b}]},
  // cream flats of two storeys on a blank ground floor, no two parts of the same height
  {stand:[63,-7],wings:[{r:[58.6,69,-21.6,-10],h:6.9,f:2,roof:'flat',rim:.35,wall:CREAM,win:[4.6,.6,.9,2.4],dark:1,skins:[[R,64.6,68.6,3.7,6,0x3a4650,19,[4,1,.04,.1]]]},{r:[58.6,69,-34,-22.8],h:6.5,f:2,roof:'flat',rim:.35,wall:CREAM,win:WIDE,dark:1},{r:[60,64,-23,-21.4],h:6.1,f:2,roof:'flat',wall:CREAM,win:NONE},{r:[60.2,64,-12,-8.6],h:7.7,f:2,roof:'flat',rim:.3,wall:CREAM,win:NONE,holes:{[R]:[{s:[61.7,62.4],y:[4.2,6.3],nx:1}]}},{r:[64,69,-10,-8.4],h:3.3,f:1,roof:'flat',wall:CREAM,rail:'glass',win:NONE}]},
  // the sandstone bungalow: a big shingled roof that comes down over a verandah on white columns, a small red gable at its corner
  {tall:1.27,stand:[77,-9],more:(y,F)=>{F.box(77.6,-11.6,y-.5,.52,13.4,3,0xb8b2a4);F.box(77.7,-11.8,y+3.1,.1,13.6,2.7,WHITE);for(let d of [75,78.2,81.2,84])F.box(d,-10.5,y,3,.42,.42,WHITE);for(let e of [-1,1])F.bar([72.6+e*1.9,-9.9,y+3.15],[72.6,-9.9,y+4.6],.2,0x9a3f2c);F.bar([71.4,-9.9,y+3.5],[73.8,-9.9,y+3.5],.14,0x9a3f2c)},
   wings:[{y:3.2,r:[70.8,84.6,-27,-10.4],h:.3,f:1,roof:'hip',pitch:.72,over:.5,col:0x6a6b67,wall:WHITE,win:NONE},{r:[71,84.4,-26.8,-13.2],h:3.2,f:1,roof:'flat',rim:0,stone:1,wall:SANDSTONE,win:[2.9,.62,.7,2.4],dark:1,front:[[R,79.6,TEAK]]},{r:[71,74.2,-13.4,-10.2],h:3.1,f:1,roof:'gable',run:'o',pitch:.75,over:.35,col:0x6a6b67,stone:1,wall:SANDSTONE,win:TALL,dark:1},{r:[70.6,84.4,-31,-26.8],h:3,f:1,roof:'flat',col:0xa3a5a3,win:SMALL}],stacks:[[74.4,-20,7.6,SANDSTONE,.9,.9],[81.6,-20.6,7.6,SANDSTONE,.9,.9]]},
  // the white guest house with a small and a big gable to the street, a bay window and a balcony between stone corners
  {tall:0.92,stand:[92,-8],more:(y,F)=>{for(let d of [91.4,95.4,99])F.box(d,-13.6,y,3,.5,.5,WHITE);F.box(95.2,-15,y+3,.26,8.4,3.3,WHITE,{kind:'shell'});for(let [e,h] of [[-1.25,1],[0,1.7],[1.25,1]]){F.box(92.7+e,-16.95,y+6.95,h+.16,1.16,.08,WHITE);F.box(92.7+e,-16.9,y+7.03,h,1,.08,0x3a4650,{type:13})}for(let d of [90.5,98.8])F.box(d,-16.86,y,2.9,.8,.18,SANDSTONE,{type:18})},
   wings:[{r:[86.4,99,-33,-17],h:6.7,f:2,roof:'gable',run:'o',pitch:.55,over:.5,col:0x8a8f92,win:TALL,dark:1,decks:[[R,91,99,3.2,3.2,'bars',WHITE]],front:[[R,93.4,DARKWOOD]],on:[[87.4,91.8,-31,-22,'solar'],[93.6,98,-31,-22,'solar']]},{r:[85,90.6,-20,-13.6],h:5.9,f:2,roof:'gable',run:'o',pitch:.58,over:.5,col:0x8a8f92,win:NONE},{r:[86,89.6,-14,-12.7],h:5.5,f:2,roof:'hip',pitch:.2,over:.1,col:WHITE,win:[1.7,.62,.7,2.5],dark:1}]},
  // the other side. The old church, a brown roof behind trees, with a shed at its back
  {tall:1.35,stand:[29,12],wings:[{r:[25,33.4,12.4,28],h:4,f:1,roof:'gable',run:'o',pitch:.72,col:0x7d4c3d,win:[3.4,.3,.9,3],front:[[L,29.2,DARKWOOD]]},{r:[25.4,33.4,28,33.4],h:2.9,f:1,roof:'gable',run:'d',pitch:.3,col:0x8d9395,win:SMALL}]},
  // St Theresa's: the low hall of glass under a wide white edge, the church with its band of light above it, steps up to a glass porch
  {stand:[45,17],more:(y,F)=>theresa(y,F),wings:[{r:[43,56.4,11.6,17.4],h:4.2,f:1,roof:'flat',rim:.1,win:NONE,wins:{'d+':TALL},skins:[[L,44.6,56,.5,3.5,0x7f8d96,19,[6,1,.04,.1]]]},{r:[38.4,54.6,17.4,33.8],h:9.1,f:1,roof:'lean',to:[R],pitch:.06,over:.5,col:0xb9bab6,win:NONE,skins:[[L,38.8,54.2,5.6,8.6,0xc6cbcb,19,[9,1,.03,.1]]]},{r:[37,43,13,17.4],h:3.5,f:1,roof:'flat',rim:.2,cap:COAL,win:NONE,skins:[[L,37.3,42.7,.1,3.2,0x56636b,19,[5,1,.04,.1]],['d-',13.3,17.1,.1,3.2,0x56636b,19,[3,1,.04,.1]]]},{r:[43,44.6,11.2,13],h:4.6,f:1,roof:'flat',rim:0,stone:1,wall:0x6f4a3b,win:NONE},{r:[34.4,38.4,17.4,34.6],h:3,f:1,roof:'flat',win:SMALL}]},
  // the garages of the brick flats round their yard
  {stand:[84,17],more:(y,F)=>{for(let d=69.4;d<97.4;d+=4.62)F.box(d,18.7,y-.4,4.6,.62,.4,BRICK,{type:20});F.box(83.2,18.86,y+2.75,.72,27.8,.12,WHITE)},wings:[{r:[69,97.4,19,31],h:4.2,f:1,roof:'flat',rim:.3,wall:BRICK,cap:0x9a5744,col:0x4f5254,win:NONE,base:BRICK,doors:[0,1,2,3,4,5].map(i=>garage(L,71.7+4.62*i,3.7,COAL,6,2.6))}]},
  {stand:[70,14],wings:[{r:[68.4,72,13.4,18.4],h:2.6,f:1,roof:'flat',wall:BRICK,col:0xb9bfc0,win:NONE}]},
 ],
 lines:[
  [[21.8,-6.5,...timber(0x8a4f33,2)],[23,-6.5,...w(2.2)],[37.2,-6.6,...w(2.5)],[37.4,-6.6,'gate',{h:2.2,col:0xc79a84,type:21,pier:WHITE}],[38.8,-6.6,...w(2.7)],[39.1,-6.6]],[[38.8,-6.6,...side],[38.8,-38]],
  [[43.6,-6.6,...w(3.1)],[48,-6.6,...w(3.5)],[53.2,-6.6,...w(3.6)],[53.3,-10,...side],[53.4,-37.9]],[[43.6,-6.6,...w(3.1)],[43.6,-9]],
  [[53.3,-9.4,...w(2.1,{col:CREAM,cap:CREAM})],[54,-9.4,...bars(2.1,BLACK,{pier:CREAM})],[57.4,-9.4,...w(2.1,{col:CREAM,cap:CREAM})],[58,-9.4,...w(2.6,{col:CREAM,cap:CREAM})],[58,-7.6,...w(2.6,{col:CREAM,cap:CREAM})],[64,-6.9,...w(2.8,{col:CREAM,cap:CREAM})],[69.9,-6.9,...w(2.8,{col:CREAM,cap:CREAM})],[70,-9,...side],[70,-37.9]],
  // grey plaster between white pillars
  [[69.9,-6.7,...w(1.6,{col:PLASTER,cap:WHITE,piers:3})],[75.4,-6.7,...timber(0x7d3f2a,1.7)],[76.7,-6.7,...w(1.6,{col:PLASTER,cap:WHITE,piers:3.6})],[84.9,-6.6,...w(1.7)],[94.4,-6.6,...bars(1.7,WHITE)],[99.8,-6.6]],[[84.9,-6.6,...side],[84.9,-37.9]],[[99.8,-6.6,...side],[99.8,-37.9]],[[38,-37.9,...side],[99.8,-37.9]],
  // the other side: the church behind its wall of brown stone, open at the steps and at the parking
  [[22.5,6.8,...stone(1.3)],[35.6,6.7,...stone(1.3)],[35.6,12.6,...w(1.3)],[37.1,13.4]],[[43.2,11.6,...w(.9)],[41.4,8.6,...w(.9)],[41.4,6.7,'bars',{h:2.4,foot:.9,slim:1,wall:0x8f7660,post:0xb4b8b8,col:0xb4b8b8}],[56,6.7,...slats(0x7d8284,1.9,ROCK)],[59.6,6.7,'bars',{h:2.2,foot:.9,slim:1,wall:0x8f7660,post:0xb4b8b8,col:0xb4b8b8}],[66.4,6.6,'bars',palisade],[66,35.6,...side],[20.5,40.1]],
  [[66.4,6.6,'bars',palisade],[78,6.2,...bars(1.9,BLACK,{pier:COAL})],[79,6.2,'bars',palisade],[82,6.1,...bars(2,BLACK,{pier:COAL})],[86.6,6,'bars',palisade],[104,5.8,'bars',palisade],[146,5.9,'bars',palisade],[151.4,6.7]]],
 beside:[[21.2,22.3,-7,-6],[37.6,38.4,-38.4,-37.4],[22,23,6.3,7.3],[20,21,39.6,40.6],[151,152,6.2,7.2]],pools:[[51,53,-17,-10.4],[79.4,83,-9.4,-7.6]],
 floors:[[9,39,-6.4,TAR],[39,43.6,-6.4,COBBLE],[43.6,53.6,-6.4,TAR],[53.6,57.8,-9.2,COBBLE],[57.8,85,-6.6,TAR],[85,86,-6.5,TAR],[9,35.6,6.6,TAR],[35.6,41.4,8.9,COBBLE],[41.4,56,6.6,TAR],[56,59.6,8,TAR],[59.6,82,6.1,TAR],[82,86.6,6.2,COBBLE],[86.6,90,5.9,TAR]],
 yards:[[56.8,66,7,35,TAR],[36,43,8.9,13,COBBLE],[74.6,105,6.6,18.6,COBBLE],[35.4,38.4,-23.4,-7.2,BRICKS],[94.8,99.4,-12.4,-6,BRICKS],[53.8,57.8,-22,-9.6,COBBLE],[[[86,-6.7],[94.4,-6.7],[94.4,-5],[86,-5]],TAR]],
 corners:[],
 lamps:[25.7,59.8],lampSide:1,cars:[[14,1],[26,1],[31.6,1],[45,1],[50.4,1],[64,1],[69.6,1],[75,1]],
 green:[[30,14,F=>{F.bed(24,34.6,-11,-8,1.2,DARK);F.bed(23.2,35,7.6,11,1.6,DARK)}],[50,12,F=>{F.bed(44.6,56,7.4,10.4,1.4,[...LUSH,...DARK]);F.bed(47,50.6,-18,-8,.4,LUSH)}],[72,14,F=>{F.bed(67.2,77,7.2,9.4,1.3,DARK);F.bed(59,63.6,-7.6,-7.2,.5,PINKS);F.bed(71,75,-9.6,-7.6,.9,LUSH)}],[90,10,F=>{F.bed(86,93.6,-9.8,-7.6,.8,LUSH)}]],
 trees:[[24.6,9,{h:6.4,w:6.4,low:.3}],[31.6,9.4,{h:6.6,w:6.6,low:.3}],[52,9,{h:4.6,w:4}],[47.4,8.8,{h:4.2,w:3.6}],[69,9,{h:5.6,w:6,low:.3}],[73.6,9,{h:5.8,w:6.2,low:.3}],[36.8,-9.4,{h:5,w:4.6}],[50.6,-9,{h:5.4,w:5.4,low:.5}],[55.8,-30,{h:6.4,w:5}]],
 palms:[[37.6,9.8,1,9],[29,8.2,1,4.4,2.4],[108,9,1,5.6],[33,-33,1,6.4]]}
// the entrance of St Theresa's: dark steps between low white walls up to the porch, and the white case for notices
function theresa(y,F){let foot=KW.level(39.4,9),n=Math.max(1,Math.ceil((y-foot)/.17));for(let i=0;i<n;i++)F.box(39.6,13-(i+.5)*.36,foot-.4,y-i*.17-foot+.4,4.8,.38,0x4d5052,{type:8})
 for(let d of [37,42.2])F.box(d,11.6,foot-.4,y-foot+.9,.3,2.9,WHITE,{kind:'shell'})
 F.box(50,11.1,y+3.9,.5,14,2.2,WHITE,{kind:'shell'})
 let g=KW.level(33.6,7.6);F.box(33.6,7.6,g,1.9,1.7,.5,WHITE);F.box(33.6,7.32,g+.8,.9,1.3,.06,0x55616a,{type:13});for(let e of [-1,1])F.bar([33.6+e*1.05,7.6,g+1.88],[33.6,7.6,g+2.5],.24,0x9a5a44)}
CITY.sideStreets('argyleFairway',[lower,upper,fairway])
}
