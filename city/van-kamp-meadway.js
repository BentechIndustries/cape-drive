'use strict' // keeps the names of the functions below out of the game's own
// Van Kamp Street and The Meadway in Camps Bay, the two streets that run down to the beach on either side of the plots behind
// the Caprice block, from Central Drive across Park Avenue to Victoria Road. Every plot is laid out by eye from aerial pictures
// and Street View of September 2026, which were looked at only, on the open outlines of the map. The corner plots of Park Avenue
// belong to city/lincoln-park.js, which also has the notation of these tables and puts them into the squares; the hotel, the
// Caprice block and the rest of the sports field are in city/camps-bay.js.
//
// V is Van Kamp Street going down from Park Avenue to the sea, X the same street going up to Central Drive; M and N are The
// Meadway in the same way. In V and M the north side has o above zero, in X and N the south side.
{
const O1=[-450.3,3890.8],O2=[-480.7,3960.9]
const KV=CITY.kit(O1,[-.9100,-.4146],{sparse:1}),KX=CITY.kit(O1,[.9130,.4081],{sparse:1}),KM=CITY.kit(O2,[-.9088,-.4178],{sparse:1}),KN=CITY.kit(O2,[.9210,.3895],{sparse:1})
const {garage,w,side,leaf,bars,slats,timber}=CITY.sideStreets.words
const WHITE=0xf1efe9,CREAM=0xe6d9bd,BEIGE=0xd6c8ab,SAND=0xcdb98c,GREY=0xa9abaa,PLASTER=0xb4b6b1,COAL=0x43474a,BLACK=0x24282a,TEAK=0x7a5234,DARKWOOD=0x4c3a2c,SLATE=0x5b6068,ZINC=0x9ba2a5,ROCK=0x5a544f,BRICK=0x8a4a38,PINK=0xdcb8a8,WATER=0x4fa9b4
const ROAD=0,PAVED=1,BRICKS=2,TILE=3,TAR=4,COBBLE=5
const LUSH=[0xd4ea86,0xb8d674,0xe4f0a0,0xa6c668],DARK=[0x9cc070,0x88ac60,0x7fa05c],PINKS=[0xd9507a,0xb8d674,0xe0709a,0x9cc070]
const NONE=0,WIDE=[4.2,.82,.12,2.6],TALL=[2.6,.55,.3,2.5],RIBBON=[3.4,.8,1.1,2.2],SMALL=[3.4,.34,.95,2.2]
const R='o+',L='o-'
const palisade={h:2.1,foot:.5,slim:1,wall:WHITE},mesh=['mesh',{h:2.4,col:0x2a2f31,post:0x24282a}]
const CLIPPED={h:3.5,w:3,low:.4,round:.9,limbs:4,twigs:1} // the round clipped trees on the pavement

// ---------------------------------------------------------------- Van Kamp Street, from Park Avenue down to the beach
const lower={K:KV,name:'Van Kamp Street',from:8,length:128,zones:[[21,117,-38,-5],[116,127.8,-17,-5],[37.8,99.4,5,37.2]],
 snap:[53,-3.5,53,-4.3],kerbs:[{'-1':[[3.4,-3.5],[10,-4.3],[53,-4.3]],1:[[3.5,3.5],[56.2,3.5]]},{'-1':[[53,-4.3],[118,-4.3],[136,-3.6]],1:[[53,3.5],[136,3.5]]}],
 houses:[
  // a white gable over two storeys and a terrace, with the garage and the front door in the wall by the pavement
  {tall:0.9,stand:[27,-7],more:(y,F)=>{F.box(27.2,-10.9,y+8.35,.16,7,.1,GREY);for(let e of [-1,0,1])F.box(27.2+e*1.5,-10.9,y+8.6,e?.7:1.5,1.1,.08,0x3a4650,{type:13});for(let d of [23.2,31.2])F.box(d,-9.8,y+3.5,5,.26,.26,WHITE);F.box(27.2,-9.9,y+6.2,.2,8.6,2,WHITE,{kind:'shell'})},
   wings:[{r:[23,31.4,-25,-11],h:8.4,f:3,roof:'gable',run:'o',pitch:.5,over:.4,col:0xc9cbca,win:WIDE,dark:1},{r:[31.4,36,-24,-11],h:6.2,f:2,roof:'flat',win:TALL,dark:1},{r:[21.2,28.6,-11,-6.8],h:3.3,f:1,roof:'flat',rail:'bars',rim:.2,win:NONE,doors:[garage(R,25.9,2.9,WHITE)],front:[[R,22.4,WHITE]]},{r:[28.6,36,-11,-6.9],h:3,f:1,roof:'flat',rail:'bars',rim:.2,win:NONE,doors:[garage(R,33,4.4,WHITE)],front:[[R,29.7,TEAK]]}]},
  // the low house with the red-brown roof: a verandah on white columns and a small dormer
  {stand:[45,-9],more:(y,F)=>{for(let d of [38.8,42.4,46.6,50.4])F.box(d,-11.2,y,3,.34,.34,WHITE);F.box(41.8,-15.6,y+5.1,1.1,2.5,1.4,WHITE,{kind:'shell'});F.box(41.8,-14.86,y+5.3,.8,2.1,.08,0x3a4650,{type:13})},
   wings:[{y:3,r:[38.2,51,-25,-11],h:.35,f:1,roof:'hip',pitch:.52,over:.4,col:0x8d4a36,win:NONE,on:[[41,48,-14.4,-12.6,'solar']]},{r:[38.4,50.8,-25,-13.4],h:3.1,f:1,roof:'flat',rim:0,win:TALL,front:[[R,44.4,DARKWOOD]]},{r:[38.4,50.8,-29,-25],h:3,f:1,roof:'flat',col:0x8d9395,win:SMALL}],stacks:[[48.4,-20,7.4,WHITE]]},
  // twin houses: two steep gables side by side, three floors, slatted balconies on both upper ones
  {tall:0.87,stand:[61,-9],more:(y,F)=>{for(let [a,b] of [[54.8,60.9],[61.1,67.2]]){let m=(a+b)/2;for(let i=0;i<9;i++)F.box(a+.35+i*(b-a-.7)/8,-11,y+9.05,.14,.1,2.6,0xd9d9d4);F.box(m,-9.75,y+9,.2,b-a,.12,0xd9d9d4);for(let d of [a+.15,b-.15])F.box(d,-9.8,y,9,.2,.2,0xc9c6bd);F.box(m,-12.32,y+9.9,1.3,1.4,.08,0xd7d9d8,{type:21})}},
   wings:[[54.8,60.9],[61.1,67.2]].map(([a,b])=>({r:[a,b,-30,-12.4],h:9.6,f:3,roof:'gable',run:'o',pitch:.72,over:.3,col:0x767c80,wall:0xdadbd8,win:WIDE,dark:1,decks:[[R,a+.1,b-.1,3,2.6,'solid',0x8f9393],[R,a+.1,b-.1,6.2,2.6,'solid',0x8f9393]],on:[[(a+b)/2-2,(a+b)/2-.7,-26,-22,'glass']]}))},
  {stand:[53,-12],wings:[{r:[51.2,54.4,-28,-14],h:2.9,f:1,roof:'lean',to:['d-'],pitch:.06,col:0x8d9395,win:NONE,doors:[garage(R,52.8,2.6,COAL,21)]}]},
  // a silver hip roof behind a long pale wall
  {tall:0.9,stand:[76,-9],wings:[{r:[69.8,82.4,-26,-12.2],h:4.4,f:1,roof:'hip',pitch:.38,over:.5,col:0xa3a9ac,wall:CREAM,win:TALL,dark:1},{r:[71.4,82,-29.4,-26],h:2.9,post:1,slats:1,col:WHITE},{r:[80.4,85.2,-12,-6.8],h:2.8,f:1,roof:'flat',rim:.35,win:NONE,doors:[garage(R,83,2.9,WHITE)]}]},
  // cream and flat: a wide balcony over a stone-clad ground floor, an open terrace with a rail on the roof
  {tall:0.87,stand:[90,-8],more:(y,F)=>{F.box(90.6,-10.3,y+7.3,.3,11.2,2,CREAM,{kind:'shell'})},
   wings:[{r:[85.4,95.4,-27,-11],h:7.4,f:2,roof:'flat',rail:'bars',rim:.25,wall:CREAM,win:WIDE,dark:1,decks:[[R,85.4,95.4,3.8,2,'bars',CREAM]],skins:[[R,85.6,88,.1,3.4,0xb09a7c,25],[R,92.6,95.2,.1,3.4,0xb09a7c,25]]},{r:[95.4,99.3,-26.6,-11.4],h:6.6,f:2,roof:'flat',wall:CREAM,win:TALL,dark:1}]},
  // pink, with a big dark hip roof
  {stand:[106,-8],wings:[{r:[100.8,111.2,-28,-10.4],h:4.2,f:1,roof:'hip',pitch:.52,over:.6,col:0x6f6660,wall:PINK,win:TALL,front:[[R,106,DARKWOOD]]}]},
  // the block of two storeys before the shops, a red lean-to along the pavement
  {stand:[121,-8],wings:[{r:[116.8,127.6,-16,-9.8],h:6.5,f:2,roof:'flat',rim:.35,wall:PINK,win:RIBBON,dark:1,skins:[[R,119.6,125,3.2,6.6,WHITE,8,[2.7,.7,.9,2.4]]]},{r:[118,127.6,-9.8,-7],h:2.3,f:1,roof:'lean',to:[L],pitch:.25,over:.2,col:0x9a3f34,wall:PINK,win:NONE,doors:[garage(R,125.4,2.8,0x6b4a34,21,2.1)]}]},
  // the other side: two storeys under a grey-mauve roof behind a clipped garden
  {stand:[50,12],more:(y,F)=>{for(let d of [46.6,49.8,53])F.box(d,13.2,y,2.9,.3,.3,WHITE);F.box(49.8,14,y+2.9,.22,7.4,2.2,WHITE,{kind:'shell'})},
   wings:[{r:[43.2,58.6,15,33],h:5.7,f:2,roof:'hip',pitch:.42,over:.6,col:0x9a8f90,win:TALL,front:[[L,49.8,DARKWOOD]]},{r:[38.6,43.2,21,27],h:3,f:1,roof:'hip',pitch:.4,col:0x9a8f90,win:SMALL}],stacks:[[50.4,28,9.6,WHITE]]},
  // the hall of the church: a plain plastered gable and a double door
  {tall:0.92,stand:[78,9],more:(y,F)=>{F.box(78.3,10.4,y,2.7,2.3,.14,0x5a3f2e,{type:7});F.box(78.3,9.9,y+2.9,.16,2.9,1.2,WHITE);F.box(80.6,10.42,y+1.5,.55,.8,.06,0x4a4038);for(let i=0;i<3;i++)F.box(78.3,10-i*.32,y-.5-i*.17,.5,3,.4,0x8d5a42,{type:20})},
   wings:[{r:[73.6,82.8,10.5,33],h:5.4,f:1,roof:'gable',run:'o',pitch:.6,over:.25,col:0x7b3a35,wall:0xe8e4da,win:NONE,wins:{'d-':[3.6,.34,1.4,3.6],'d+':[3.6,.34,1.4,3.6]}},{r:[75.4,81.2,33,35],h:2.8,f:1,roof:'flat',win:NONE}]},
  // the church: a curved gable above round windows, a low porch before it, buttresses of red brick along its sides
  {tall:0.92,stand:[89.4,12],more:(y,F)=>{for(let i=0;i<20;i++){let a=i/20,t=a+.025,half=t<.42?5.05-2.2*(t/.42)**.6:2.75*Math.sqrt(Math.max(0,1-((t-.42)/.58)**2));F.box(89.5,15,y+5.9+a*3.7,.2,2*half,.4,0xe8e4da,{kind:'shell'})}
    for(let [e,h,q] of [[0,6.6,.75],[-2.6,4.6,.5],[2.6,4.6,.5]])for(let k=-3;k<=3;k++)F.box(89.5+e+k*q*.27,14.78,y+h-Math.sqrt(1-(k/3.6)**2)*q,2*Math.sqrt(1-(k/3.6)**2)*q,q*.28,.06,0x4b5a66,{type:13})
    for(let o of [17,21,25,29])for(let e of [-1,1])F.box(89.5+e*5.35,o,y-.5,4.6,.8,.7,BRICK,{type:20});for(let i=0;i<5;i++)F.box(89.6,10.3-i*.34,y-.3-i*.17,.4,3,.36,0x9c4a3a,{type:20})},
   wings:[{r:[84.5,94.5,15,34],h:5.9,f:1,roof:'gable',run:'o',pitch:.55,over:.1,col:0xb86a42,wall:0xe8e4da,win:NONE,wins:{'d-':[4,.24,1.6,4.4],'d+':[4,.24,1.6,4.4]}},{r:[87,92.2,10.6,15],h:3.5,f:1,roof:'gable',run:'o',pitch:.55,over:.2,col:0xb86a42,wall:0xe8e4da,win:NONE,front:[[L,89.6,0x5a3f2e]]},{r:[92.4,95.8,28.4,33.6],h:3,f:1,roof:'flat',win:SMALL}]},
 ],
 lines:[
  [[36.3,-6.9,...w(1.3)],[42.4,-6.9,...w(1.5,{piers:3})],[49.9,-6.9,...slats(COAL,2,WHITE)],[53.4,-6.9,...w(2)],[54.4,-6.9,...slats(0x9ba09f,2.1,GREY)],[60.6,-6.9,...w(2.1,{col:GREY,cap:0xc4c6c6})],[61.8,-6.9,...slats(0x9ba09f,2.1,GREY)],[68.4,-6.9,...w(2.4,{col:CREAM,cap:CREAM})],[75,-6.8,...w(2.9,{col:CREAM,cap:CREAM})],[75.2,-6.8,'gate',{h:2.2,col:WHITE,type:7,pier:CREAM}],[76.6,-6.8,...w(2.9,{col:CREAM,cap:CREAM})],[80.3,-6.8]],
  [[85.3,-6.8,...w(2.5,{stone:1,col:0xb09a7c,piers:2.4})],[89.8,-6.8,'gate',{h:2.2,col:DARKWOOD,type:7,pier:GREY}],[91.2,-6.8,...w(2.4,{stone:1,col:0xb09a7c,piers:2.4})],[96.8,-6.8,...timber(DARKWOOD,2.1,GREY)],[100,-6.8,...w(2,{col:PINK,cap:0xe6c9bb})],[111.4,-6.8,...w(2,{col:PINK,cap:0xe6c9bb})],[111.4,-10.4]],
  [[36.3,-6.9,...side],[36.3,-37.6]],[[53.9,-14,...side],[53.9,-6.9]],[[53.9,-28,...side],[53.9,-37.6]],[[69,-6.9,...side],[69,-37.6]],[[84.6,-12,...side],[84.6,-37.6]],[[100,-6.8,...side],[100,-37.6]],[[21.2,-37.6,...side],[116.2,-37.6,...side],[116.2,-16.1]],
  // the other side
  [[38,7.1,...bars(1.8,0xc9ccca)],[42.6,7.1,'bars',{h:1.9,foot:.7,wall:WHITE,col:0xc9ccca,piers:3}],[49.2,7.1,'gate',{h:1.8,col:0xc9ccca,type:17,pier:WHITE}],[51.6,7.1,'bars',{h:1.9,foot:.7,wall:WHITE,col:0xc9ccca,piers:3}],[62.4,7,...bars(1.9,0xc9ccca)],[67,7,...w(1.8)],[70.4,6.9,'bars',palisade],[76.8,6.9,...bars(2,BLACK)],[79.6,6.9,'bars',palisade],[88.2,6.9,...bars(2,BLACK)],[91,6.9,'bars',palisade],[99.4,6.8,...side],[99.4,37]],
  [[70.4,6.9,...side],[70.4,37]],[[37.8,37.2,...side],[99.4,37]]],
 beside:[[37.3,38.4,36.6,37.8],[37.4,38.4,6.6,7.6],[20.6,21.8,-38.2,-37],[115.6,116.8,-16.8,-15.8]],
 pools:[[24,28.2,-34.4,-27.4],[54.6,58,-36.4,-33.4],[62,66.4,-36.4,-33.4],[86.6,95.4,-33.4,-29],[64.4,67.4,25,32.6]],
 floors:[[9,21,-6.4,TAR],[21,36.2,-6.7,TILE],[36.2,49.9,-6.7,TAR],[49.9,53.4,-13.8,COBBLE],[53.4,54.4,-6.7,TAR],[54.4,68.4,-12.2,COBBLE],[68.4,80.4,-6.6,TAR],[80.4,85.2,-6.7,TILE],[85.2,96.8,-6.6,TAR],[96.8,99.8,-11.2,COBBLE],[99.8,111.4,-6.6,TAR],[111.4,116.2,-15.8,COBBLE],[116.2,127.6,-7,TAR],[9,38,6.4,TAR],[38,42.4,21,BRICKS],[42.4,62.4,6.9,TAR],[62.4,67,14,BRICKS],[67,99.4,6.7,TAR]],
 yards:[[42.6,62.4,12,14.9,BRICKS],[49.4,51.6,7.2,12,BRICKS],[62.4,69.8,14,20,BRICKS],[71,99,8.4,10.4,BRICKS],[101,111,-10.3,-7,BRICKS],[85.6,95.4,-10.9,-7.1,TILE],[111.6,116,-30,-15.8,COBBLE],[85.6,99.4,-29,-27.1,TILE]],
 corners:[],
 lamps:[33.4,67.3,101.4],lampSide:-1,cars:[[40.4,-1],[45.8,-1],[72.4,-1],[77.6,-1],[88,-1],[93.4,-1],[104.6,-1],[109,-1],[15,1],[20.6,1],[27,1],[33,1],[53,1],[58.6,1],[116,1],[121.4,1]],
 green:[[29,12,F=>{F.bed(28.7,36,-10.9,-7.6,.3,PINKS);F.bed(37,43,-10.4,-7.6,1.6,DARK)}],[52,12,F=>{F.bed(43,48.8,7.7,8.6,1,DARK);F.bed(43,48.8,10.8,11.8,1,DARK);F.bed(52.2,61.8,7.7,8.6,1,DARK);F.bed(52.2,61.8,10.8,11.8,1,DARK)}],[75,14,F=>{F.bed(69.8,79,-11,-8,1.5,[...LUSH,...DARK]);F.bed(71.2,73,11,30,1.2,DARK)}],[94,12,F=>{F.bed(96.2,99,9,30,1.5,DARK);F.bed(83.4,87.6,11,14.4,.8,LUSH)}],[106,10,F=>{F.bed(101,105,-9.8,-8.2,.8,LUSH);F.bed(107,111,-9.8,-8.2,.8,LUSH)}]],
 trees:[[32.6,-6.3,{h:4.6,w:4,leaf:[0x9aa884,0x8a9a76,0xa8b494],low:.4}],[41,-9,{h:5,w:5,leaf:[0xe6e2d8,0x9cb86e,0x88ac60]}],[47,-9.6,{h:4.6,w:4.6}],[71,-9.4,{h:7.4,w:7.6,low:.3}],[75.4,-10,{h:6.6,w:6.6,low:.3}],[88,-5.8,{h:3.6,w:3,leaf:[0x8a6a5c,0x9a7466,0x7a9a54]}],[94,-5.8,{h:3.8,w:3.2,leaf:[0x8a6a5c,0x9a7466,0x7a9a54]}],[103,-5.8,{h:4.6,w:4,leaf:[0x8a6a5c,0x9a7466,0x7a9a54]}],[113.4,-19,{h:6.8,w:6.4}],[114.8,-25,{h:7,w:6}],[86,8.8,CLIPPED],[90.8,5.4,CLIPPED],[97.4,10,{h:7.6,w:7}],[97.6,17,{h:7,w:6}],[97.4,25,{h:7.6,w:6.6}],[67.6,24,{h:7.6,w:7}],[32,-32,{h:5,w:5}],[44,-33,{h:6,w:6}],[76,-34,{h:6.6,w:6.6}]],
 palms:[[39.6,10.4,1,8.4],[59.6,20,1,7.6],[61.6,19,1,8.6],[61.8,31,1,8],[71.6,8.6,1,7.4]]}

// ---------------------------------------------------------------- Van Kamp Street, from Park Avenue up to Central Drive
const upper={K:KX,name:'Van Kamp Street, upper end',from:8,length:80,zones:[[30,38,-17,-5],[38.2,79,-38,-5],[38.6,75.8,5,38.6]],
 kerbs:{'-1':[[3.5,-3.5],[10,-4],[76,-4],[85.7,-3.5]],1:[[3.5,3.5],[10,3.8],[78,3.8],[88.2,3.5]]},
 houses:[
  // the villa under black hip roofs: two storeys above a yard with three garages, its pool towards Central Drive
  {tall:0.9,stand:[46,-13],more:(y,F)=>{for(let d of [51.4,53.8,56.2,58.6])F.box(d,-12.2,y,3.7,.34,.34,BEIGE);F.box(55,-13.2,y+7.7,.24,10.8,1.8,BEIGE,{kind:'shell'})},
   wings:[{r:[41,64,-26,-15],h:7.8,f:2,roof:'hip',pitch:.68,over:.6,col:0x2e3236,wall:BEIGE,win:TALL,dark:1},{r:[50,60,-24,-13.6],h:7.8,f:2,roof:'hip',pitch:.68,over:.6,col:0x2e3236,wall:BEIGE,win:WIDE,dark:1,decks:[[R,50.2,59.8,3.9,1.7,'bars',BEIGE]]},{r:[60,63.8,-18,-14.4],h:4,f:1,roof:'flat',rail:'bars',wall:BEIGE,win:WIDE,dark:1},
    {r:[40,49.8,-15.4,-14],h:4.4,f:1,roof:'flat',rim:.5,wall:BEIGE,win:NONE,doors:[41.8,44.9,48].map(d=>garage(R,d,2.5,0x5a2f28,21,2.4))},{r:[38.8,41,-25,-17],h:3.2,f:1,roof:'flat',rail:'bars',wall:BEIGE,win:NONE}],stacks:[[56,-21,12.6,BEIGE,1,.8]]},
  {stand:[66,-16],wings:[{r:[65.2,67.6,-18,-15.4],h:2.7,post:1,col:WHITE}]},
  // the flat garage beside it
  {stand:[34,-8],wings:[{r:[30.8,37.4,-16,-9.4],h:2.9,f:1,roof:'flat',rim:.3,col:0x9b9d9c,win:NONE,doors:[garage(R,34.2,4.8,WHITE)]}]},
  // the other side: a long house of bare concrete, the upper floor standing out over the lower one, a lap pool all along it
  {tall:0.87,stand:[49,9],more:(y,F)=>{F.box(50.4,10.6,y+4.05,4.4,10.2,.8,0x9b9d9b,{kind:'shell'});F.box(47.6,10.16,y+6.3,1.1,4,.08,0x3a4650,{type:13});F.box(53,10.16,y+5,2.6,2.6,.08,0x3a4650,{type:13})},
   wings:[{r:[45.4,54.8,11,34],h:8.4,f:2,roof:'flat',rim:.2,wall:0x9b9d9b,cap:0xb1b3b1,col:0x8f9494,win:WIDE,dark:1,wins:{[L]:NONE}},{r:[43.6,45.4,23,33.6],h:4.2,f:1,roof:'flat',rail:'glass',wall:0x9b9d9b,win:WIDE,dark:1}]},
  // a mauve roof over two storeys, the garage by the pavement
  {stand:[64,10],wings:[{r:[58.4,69.2,14,31.4],h:5.4,f:2,roof:'hip',pitch:.5,over:.5,col:0x7d6f76,win:TALL,on:[[61.6,65,20,27,'glass']]},{r:[68.6,75.4,9.6,15.6],h:2.8,f:1,roof:'flat',rim:.3,col:0x7d6f76,win:NONE,doors:[garage(L,72.6,4.4,WHITE)]}]},
 ],
 lines:[
  [[38.2,-7,...w(2.7,{col:BEIGE,cap:0xe2d7c0})],[40.4,-7,...slats(0x7a4632,2.2,BEIGE)],[43.9,-7,...w(2.5,{col:BEIGE,cap:0xe2d7c0})],[44.5,-7,...slats(0x7a4632,2.2,BEIGE)],[48,-7,...w(2.6,{col:BEIGE,cap:0xe2d7c0})],[51.8,-7,'gate',{h:2.3,col:0x7a4632,type:21,pier:BEIGE}],[53.4,-7,...w(2.6,{col:BEIGE,cap:0xe2d7c0})],[74,-7,...w(2.4,{col:BEIGE,cap:0xe2d7c0})],[77.4,-9.2,...w(2.2,{col:BEIGE,cap:0xe2d7c0})],[79,-13.4,...w(2.2,{col:BEIGE,cap:0xe2d7c0})],[77.4,-18.4,...w(2.2,{col:BEIGE,cap:0xe2d7c0})],[74.2,-28.4,...side],[38.2,-28.2]],
  [[30.6,-9.4,...w(2.2)],[30.6,-16.2]],
  [[38.9,7.1,...slats(0x3b3f41,2,GREY)],[42.6,7.1,...w(2.2,{col:PLASTER,cap:0xc8cac6})],[47.8,7.1,'gate',{h:2.1,col:COAL,type:21,pier:PLASTER}],[49.2,7.1,...w(2.2,{col:PLASTER,cap:0xc8cac6})],[50.4,7.1,...bars(2.2,COAL,{pier:PLASTER})],[56.6,7.1,...w(2.1)],[68.6,7.1,...w(2.1)],[68.6,9.6]],
  [[75.4,9.6,...w(2.2)],[75.8,9.6,...side],[75.8,38,...side],[38.7,38]],[[56.6,7.1,...side],[56.6,38]],[[38.6,7.1,...side],[38.6,7.4]]],
 beside:[[37.6,38.8,-29,-27.6],[37.6,38.8,-7.6,-6.4],[37.8,39.4,6.6,7.8],[38,39.4,37.4,38.6],[30,31.2,-17,-15.8]],
 pools:[[40.2,43.2,17.4,33],[61.4,70,33,36.4],[63,69.8,-13.4,-8.8]],
 floors:[[9,30.6,-6.4,TAR],[30.6,37.6,-9.3,BRICKS],[37.6,40.4,-6.8,TAR],[40.4,48,-13.9,BRICKS],[48,74,-6.8,TAR],[9,38.8,6.4,TAR],[38.8,42.6,16,COBBLE],[42.6,50.4,6.9,COBBLE],[50.4,56.4,10.6,COBBLE],[56.4,68.6,6.9,TAR],[68.6,75.6,9.5,TILE],[75.6,86,5.9,TAR]],
 yards:[[48,62.4,-13.5,-7.2,TILE],[62.4,72.6,-15,-7.4,TILE],[43.6,45.4,11,23,TILE],[57.4,68.4,10.6,14,TILE],[58,74.6,31.6,37.4,TILE]],
 corners:[[[[73.8,-6.9],[77.6,-9.1],[79.2,-13.4],[77.6,-18.4],[74.4,-28.4]],[[76,-4],[84,-7.6],[82.4,-13.4],[80.6,-18.4],[77.4,-28.4]]]],
 lamps:[38.7,72.6],lampSide:1,cars:[[13,-1],[19,-1],[25,-1],[56,-1],[61.4,-1],[32,1],[46,1],[67.2,1]],
 green:[[62,18,F=>{F.bed(62,73.6,-8.4,-7.5,2.4,DARK);F.bed(70.6,76,-26,-18,1.6,DARK);F.bed(57,63,-26.8,-26.3,1,DARK)}],[52,16,F=>{F.bed(57.4,68,7.7,10,1.2,DARK);F.bed(43,47.4,7.7,9.4,.9,LUSH);F.bed(73,75.2,17,30,1.8,DARK)}]],
 trees:[[40.8,5.5,{h:7.4,w:7,low:.34}],[45.6,10.2,{h:4,w:3}],[61.6,5.6,{h:7.6,w:7.2,low:.34}],[66.8,9.2,{h:5.4,w:5}],[68.4,-24,{h:8,w:8}],[74.6,-20,{h:7,w:6.6}],[75,-13.6,{h:7,w:6.4}],[36,-7.8,{h:4.6,w:4}],[74,24,{h:6.6,w:5}]],
 palms:[[54.2,-8.8,1,5,2.4],[49.4,-8.6,1,4.6,2.4],[69,-20,1,8.4],[72,-24.6,1,7.6]]}

// ---------------------------------------------------------------- The Meadway, from Park Avenue down to the beach
const field={K:KM,name:'The Meadway',from:8,length:118,zones:[[-2,23,-52,-5],[22.6,117.4,5,38.6]],
 kerbs:[{'-1':[[1.4,-3.5],[19.7,-3.4]],1:[[3.6,3.5],[22.9,3.7]]},{'-1':[[19.7,-3.4],[115.9,-3.1],[152.9,-3.5]],1:[[19.7,3.7],[70,3.8],[116,3.9],[152.9,3.6]]}],
 houses:[
  // a balcony under a small gable, garages in a high white wall
  {tall:0.9,stand:[31,8],more:(y,F)=>{F.box(32.2,13.4,y+6.9,.26,11,3,WHITE,{kind:'shell'});for(let d of [27.2,37])F.box(d,12.1,y+4.6,2.4,.3,.3,WHITE);for(let e of [-1,0,1])F.box(31.4+e*1.3,12.9,y+7.2,e?.7:1.2,1.1,.08,0x4b5a66,{type:13})},
   wings:[{r:[27,37.2,14.6,27],h:7,f:2,roof:'hip',pitch:.4,over:.5,col:0xa3a9ac,win:TALL,wins:{[L]:WIDE}},{y:6.6,r:[28.6,34.2,13,20],h:.5,f:1,roof:'gable',run:'o',pitch:.72,over:.35,col:0xa3a9ac,win:NONE},{r:[26.8,37.3,12,14.6],h:3.8,f:1,roof:'flat',rim:1,win:TALL},{r:[24,27.6,8,28],h:3.4,f:1,roof:'flat',col:0x8d9395,win:NONE,doors:[garage(L,26,2.4,WHITE)]},{r:[33.2,36.9,6.9,12],h:3.3,f:1,roof:'flat',rim:.2,win:NONE,doors:[garage(L,34.8,2.4,WHITE)]}]},
  // the red roof: a Cape Dutch gable beside a gabled balcony
  {stand:[45,9],more:(y,F)=>{for(let i=0;i<18;i++){let a=i/18,t=a+.028,wide=t<.45?4.4-1.9*(t/.45)**.6:t<.52?2.9:2.3*Math.sqrt(Math.max(0,1-((t-.52)/.48)**2));F.box(42.4,12.7,y+4.7+a*2.9,.17,wide,.36,WHITE,{kind:'shell'})}for(let d of [45.2,48.4,51.4])F.box(d,11.1,y,4.5,.16,.16,WHITE);F.box(46.6,12.7,y+5.6,1.3,2.6,.08,0x4b5a66,{type:13})},
   wings:[{r:[40.2,44.6,12.8,29],h:4.7,f:1,roof:'gable',run:'o',pitch:.8,over:.1,col:0xa4402f,win:TALL,wins:{[L]:[2.2,.7,.3,2.7]}},{r:[44.6,51.8,14.4,29],h:5.2,f:2,roof:'hip',pitch:.5,col:0xa4402f,win:TALL,wins:{[L]:WIDE},decks:[[L,44.7,51.7,3.2,3.2,'bars',WHITE]]},{y:4.2,r:[44.6,48.6,12.8,20],h:2.5,f:1,roof:'gable',run:'o',pitch:.62,over:.5,col:0xa4402f,win:NONE},{r:[48.8,52.6,9.6,13.4],h:3.3,f:1,roof:'flat',rim:.2,win:NONE,doors:[garage(L,50.7,2.7,WHITE)]}]},
  // floors like waves, each standing further back than the one below, over two dark garages
  {stand:[61,7],more:(y,F)=>{for(let [h,o,a,b,deep] of [[4.5,11.6,55,69.6,5],[6.9,15,56.4,68.6,4.4],[9.3,17.6,57.4,67.4,4.4]]){let n=26;for(let i=0;i<n;i++){let t=(i+.5)/n,q=.55*Math.sin(t*5.2+h);F.box(a+(b-a)*t,o+deep/2-.9+q,y+h-.38+.12*Math.sin(t*4),.42,(b-a)/n+.03,deep,0xb9b1a2,{kind:'shell'})}}
    F.box(62.4,9.4,y+2.92,.3,13.4,.1,0xbfe0e4,{kind:'rail',type:14});F.box(66.6,11,y+2.86,.2,4.4,3,WATER,{type:13})},
   wings:[{r:[53.8,70,6.9,13],h:2.9,f:1,roof:'flat',rim:.25,rail:'glass',wall:0xb9b1a2,win:NONE,doors:[garage(L,59.1,4.6,0x39424a,6,2.3),garage(L,65.5,4.6,0x39424a,6,2.3)],front:[[L,55.2,0xc9ccca],[L,69,0xc9ccca]]},{r:[55.6,69,13,31],h:4.4,f:1,roof:'flat',wall:0xb9b1a2,win:WIDE,dark:1,rail:'glass'},{y:4.4,r:[56.6,68.4,16,31],h:2.4,f:1,roof:'flat',rail:'glass',wall:0xb9b1a2,win:WIDE,dark:1},{y:6.8,r:[57.8,67.2,18.8,31],h:2.3,f:1,roof:'flat',wall:0xb9b1a2,col:0xa9a294,win:WIDE,dark:1}]},
  // pillared balconies across the whole front, over garages between piers of black stone
  {stand:[78,7],more:(y,F)=>{for(let d of [73.7,76.1,78.6,81.1,83.5])F.box(d,12.5,y+5.2,2.7,.44,.44,PLASTER,{kind:'shell'});F.box(78.6,13.3,y+7.7,.34,10.8,2.4,PLASTER,{kind:'shell'});F.box(78.8,12.1,y+4.2,.14,4,1.6,COAL);for(let d of [77.2,80.4])F.box(d,12.75,y+2.8,1.5,.9,.2,ROCK,{type:25});for(let d of [77.1,80.2,84.9,71.6])F.box(d,6.72,y,2.4,.8,.3,ROCK,{type:25})},
   wings:[{r:[70.4,85.4,6.9,13],h:2.9,f:1,roof:'flat',rim:.15,wall:PLASTER,win:NONE,doors:[garage(L,74.4,4.5,WHITE),garage(L,82.4,4.4,WHITE)]},{r:[73.4,83.8,13,29.6],h:5.1,f:2,roof:'flat',wall:PLASTER,win:TALL,wins:{[L]:[3.4,.6,.6,2.2]}},{y:5.1,r:[73.4,83.8,14.4,29.6],h:2.8,f:1,roof:'hip',pitch:.22,over:.3,col:0x4f565c,wall:PLASTER,win:WIDE,dark:1,decks:[[L,73.4,83.8,0,1.9,'bars',PLASTER]]}]},
  // a tall frame of grey concrete with the flats set back inside it
  {stand:[94,8],more:(y,F)=>{let G=0x8f8a80,o=12.4;for(let [d,h] of [[86.5,10.5],[90.9,11.2],[96.5,11.2],[101,10.5]])F.box(d,o+.7,y,h,.7,1.5,G,{kind:'shell'});for(let [a,b,h] of [[86.2,90.9,10],[90.6,96.8,10.7],[96.5,101.3,10]])F.box((a+b)/2,o+.7,y+h,.55,b-a,1.5,G,{kind:'shell'});for(let h of [3.7,7])F.box(93.75,o+1.5,y+h,.4,14.8,3.1,G,{kind:'shell'});for(let h of [4.1,7.4])F.box(93.75,o+.1,y+h,1.05,14.2,.05,0xcfe4e6,{kind:'rail',type:14})
     for(let d of [86.5,101]){F.box(d,o+3.4,y+10,.5,.6,4.4,G,{kind:'shell'});F.box(d,o+5.5,y,10.5,.7,.7,G,{kind:'shell'})}F.box(94.4,7.4,y+2.75,.22,3,1.6,G)},
   wings:[{r:[89.2,99.4,15.4,30],h:10.4,f:3,roof:'flat',rim:.3,wall:CREAM,col:0xb7b4ac,win:WIDE,dark:1},{r:[86.6,89.2,18,29],h:7,f:2,roof:'flat',wall:0x8f8a80,win:SMALL},{r:[96.4,101.4,6.9,12.4],h:2.9,f:1,roof:'flat',rim:.25,wall:0xa49d90,win:NONE,doors:[garage(L,98.9,3.9,0x39424a,6,2.4)]}]},
  // long pale slabs over glass, one above the other, a tall chimney at the side
  {tall:1.15,stand:[109,9],more:(y,F)=>{let S=0xb9b8b2;for(let [h,o,a,b] of [[4.4,11,103,116.4],[6.5,12.2,103.2,115],[8.8,12.8,103.4,113.6]])F.box((a+b)/2,o+4,y+h,.38,b-a,8,S,{kind:'shell'});F.box(104.2,17.6,y,11.8,1.5,1.2,0x8f8a80,{kind:'shell'})
     for(let [h,o,a,b] of [[4.78,11.2,103.2,116.2],[6.88,12.4,103.4,114.8]])F.box((a+b)/2,o,y+h,.9,b-a,.05,0xcfe4e6,{kind:'rail',type:14})},
   wings:[{r:[103.4,116.4,13.6,30],h:4.4,f:2,roof:'flat',rim:0,wall:0xb9b8b2,win:WIDE,dark:1},{y:4.4,r:[103.6,114,15.4,30],h:2.2,f:1,roof:'flat',rim:0,wall:0xb9b8b2,win:WIDE,dark:1},{y:6.6,r:[103.8,112.6,15.8,30],h:2.3,f:1,roof:'flat',rim:.1,rail:'bars',wall:0xb9b8b2,win:WIDE,dark:1},{r:[110.4,116.6,9.4,13.6],h:2.2,f:1,roof:'flat',rim:.1,rail:'glass',wall:0xb9b8b2,win:NONE}]},
 ],
 // the sports hall across the street: red brick between white posts, a low green roof
 angled:[[[3.4,-16.2],[19.4,-19.2],[{tall:0.88,stand:[8,-1],more:(y,F)=>{for(let a of [.1,4.1,8.2,12.2,16.1])F.box(a,.12,y-.6,5+(a>4&&a<13?(a>8&&a<9?1.9:.9):.1),.24,.24,WHITE);for(let a of [7,9.4])F.box(a,.06,y+4.7,.8,1,.08,0x3f5f4a,{type:22});F.box(13.8,.06,y+1.9,1.1,2.4,.06,0x3f4aa0)},
   wings:[{r:[0,16.2,-30.4,0],h:4.6,f:1,roof:'gable',run:'o',pitch:.21,over:.25,col:0x4f6152,brick:1,wall:0x8a4a38,win:NONE,wins:{'d+':[5,.5,2.6,3.8],'d-':[5,.5,2.6,3.8]},doors:[['d+',-5,2.6,2.3,0x3f5f4a,7]]},{r:[16.2,18.6,-30,-14],h:2.8,f:1,roof:'lean',to:['d-'],pitch:.12,col:0x4f6152,brick:1,wall:0x8a4a38,win:SMALL}]}]]],
 lines:[
  // the sports field behind a dark fence, one gate to the hall and one at the end by the beach
  [[3.4,-16.2,...mesh],[4.6,-5.7,...mesh],[10.8,-5.6,...bars(2,BLACK,{pier:BLACK})],[17,-5.6,...mesh],[70,-5.5,...mesh],[116,-5.4,...mesh],[130.4,-5.8,...bars(2.3,BLACK,{pier:BLACK})],[138.2,-5.9,...mesh],[144.7,-5.9]],
  [[22.9,7,...w(2.4)],[23.9,7,...w(2.4)],[23.9,8]],[[27.7,8,...w(2.5)],[28.5,7,...w(2.5)],[33.2,7]],[[36.9,7,...w(2.3)],[46.6,7,'gate',{h:2.2,col:0x9ba09f,type:17,pier:WHITE}],[47.8,7,...slats(0x9ba09f,2.1,WHITE)],[53.7,7]],
  [[85.4,7,...w(2.7,{col:PLASTER,cap:0xc8cac6})],[86.2,7,...slats(0x39424a,2.5,PLASTER)],[89.8,7,...w(2.7,{col:PLASTER,cap:0xc8cac6})],[94,7,'gate',{h:2.4,col:0x39424a,type:21,pier:PLASTER}],[95,7,...w(2.7,{col:PLASTER,cap:0xc8cac6})],[96.4,7]],
  [[101.4,7,...w(2.2)],[102.8,7,'gate',{h:2,col:0x9ba09f,type:17,pier:WHITE}],[104.2,7,...bars(2.1,0x9ba09f)],[109.6,7,...w(2.2)],[111,7,'bars',{h:2,foot:.7,wall:0xb9b8b2,col:0x9ba09f,piers:3}],[117.3,7,...side],[117.3,24]],
  [[37.6,12,...side],[37.6,38.2]],[[53.6,13,...side],[53.6,38.2]],[[70.2,13,...side],[70.2,38.2]],[[85.6,13,...side],[85.6,38.2]],[[101.9,12.4,...side],[101.9,38.2]],[[22.6,38.2,...side],[101.9,38.2,...side],[116.6,38.2]]],
 beside:[[2.8,4,-17,-15.6],[22,23.4,6.4,7.6],[22,23.2,37.6,38.8],[144,145.4,-6.6,-5.2],[116,118,23,39],[53,54.2,12.4,13.6],[69.6,70.8,12.4,13.6],[85,86.2,12.4,13.6],[101.3,102.5,11.8,13],[37,38.2,11.4,12.6]],
 pools:[[31.4,36.4,30.4,34.6],[41.4,48.8,33.2,37],[79.4,83.4,33.6,36.6],[111.6,115.8,10,12.6]],
 floors:[[22.9,28.4,7.6,BRICKS],[28.4,33,6.8,TAR],[33,37,6.8,BRICKS],[37,46.6,6.8,TAR],[46.6,53.8,9.5,BRICKS],[53.8,70.2,6.7,TILE],[70.2,85.4,6.6,COBBLE],[85.4,96.2,6.8,TAR],[96.2,101.5,6.7,TAR],[101.5,109.6,12.6,COBBLE],[109.6,117.4,6.8,TAR],[5,130.4,-5.4,TAR],[130.4,138.2,-9,TAR]],
 yards:[[[[5,-5.7],[20.6,-5.7],[20.6,-19.2],[3.8,-16.2]],BRICKS],[28,33,8,11.8,TILE],[38,46.4,7.4,11,BRICKS],[86.4,96.2,7.2,12,TILE]],
 corners:[],
 lamps:[34.8,68.7,102.8],lampSide:1,cars:[[13,1],[18.4,1],[40,1],[45,1],[56,1],[88,1],[93,1],[113,1]],
 green:[[42,12,F=>{F.bed(38.2,45,7.7,9.6,2.6,DARK);F.bed(22.9,23.7,9,27,1.1,DARK);F.bed(28.6,33,7.4,8,.5,LUSH)}],[62,12,F=>{F.bed(54.4,58,7.3,7.9,.6,[0xd98a6a,0xb8d674,0xe0a07c]);F.bed(60,63.4,7.3,7.9,.5,[0xd98a6a,0xb8d674])}],[107,14,F=>{F.bed(111,116.4,7.6,9,1,LUSH);F.bed(87,93,7.7,8.4,.6,DARK)}]],
 trees:[[39.6,31,{h:5.4,w:4.6}],[56,34.6,{h:6.4,w:6}],[66,35,{h:6.8,w:6.6}],[75,35,{h:5.6,w:5.4}],[92,34,{h:5.4,w:5.4}],[113.8,33,{h:6,w:5.6}],[-1,-13,{h:7,w:8,low:.3}],[25.4,33.4,{h:5.4,w:5}],[63.6,8.4,{h:3,w:2.2,limbs:3,twigs:1}]],
 palms:[[111.8,8.4,1,4.6,2.4],[115.4,8.6,1,5,2.4],[113.6,10.8,1,5.4,2.4]]}

// ---------------------------------------------------------------- The Meadway, from Park Avenue up to Central Drive
const oaks={K:KN,name:'The Meadway, upper end',from:26,length:106,zones:[[37.5,104,-37.6,-5],[14,72,5,44],[71,113,5,28.4]],
 snap:[[25.1,-2.3,25.1,-3.8],[25.1,4.6,25.1,3]],kerbs:[{'-1':[[3.6,-3.4],[25.1,-3.8]],1:[[8.9,3.9],[25.1,3]]},{'-1':[[25.1,-3.8],[60,-3.8],[104,-3.8],[108.4,-3.4]],1:[[25.1,3],[60,3.3],[91.4,3.8],[112.2,3.6]]}],
 houses:[
  // cream, two floors with white shutters on a terrace above the garages
  {stand:[48,-7],more:(y,F)=>{for(let d of [42,45,48,51,54])F.box(d,-11.2,y+3.1,2.4,.34,.34,WHITE);F.box(48,-12.2,y+5.4,.22,14.4,2.6,CREAM,{kind:'shell'});for(let d of [42.6,45.4,48.2,51,53.6])for(let e of [-.75,.75])F.box(d+e,-13.35,y+6.05,1.5,.42,.08,WHITE)},
   wings:[{r:[40,55.6,-24,-13.4],h:8.4,f:3,roof:'hip',pitch:.3,over:.5,col:0xd9d9d4,wall:CREAM,win:[2.8,.36,.6,2.1],decks:[[R,40.8,55.2,5.6,2.4,'bars',CREAM]]},{r:[49.4,55.6,-35,-24],h:8.2,f:3,roof:'hip',pitch:.3,over:.4,col:0xd9d9d4,wall:CREAM,win:TALL},{r:[46.2,56.4,-13.4,-7],h:3,f:1,roof:'flat',rail:'bars',rim:.2,wall:CREAM,win:NONE,doors:[garage(R,51.4,3.9,WHITE)],front:[[R,47.6,DARKWOOD]]},{r:[39.4,46.2,-13.4,-7.6],h:2.7,f:1,roof:'flat',rail:'bars',rim:.2,wall:CREAM,win:NONE,doors:[garage(R,42.6,4.2,WHITE)]}],stacks:[[44,-19,11.2,CREAM]]},
  // white and grey, three floors with columns on both balconies, behind a paved court
  {tall:0.94,stand:[67,-9],more:(y,F)=>{for(let h of [3.7,6.9])for(let d of [60.6,63.8,70.2,73.4])F.box(d,-11.5,y+h,2.8,.34,.34,WHITE);F.box(67,-12.3,y+9.7,.34,14,2.2,WHITE,{kind:'shell'})},
   wings:[{r:[60,74,-29,-13.4],h:9.9,f:3,roof:'hip',pitch:.32,over:.5,col:0x6d747a,wall:0xe4e4df,win:TALL,dark:1,wins:{[R]:WIDE},decks:[[R,60.2,73.8,3.5,2.2,'bars',WHITE],[R,60.2,73.8,6.7,2.2,'bars',WHITE]],doors:[garage(R,63,3.6,GREY),garage(R,71,3.6,GREY)],front:[[R,67,DARKWOOD]]},{r:[69,74,-33,-29],h:9.6,f:3,roof:'flat',col:0x6d747a,wall:0xe4e4df,win:TALL,dark:1}]},
  // the big cream block with rows of columns, on a garden held up by a wall with a criss-cross railing
  {stand:[87,-7.4],more:(y,F)=>{for(let h of [2.6,5.9,9.1])for(let d of [80.9,84.6,88.4,92.1])F.box(d,-9.7,y+h,2.9,.42,.42,CREAM,{kind:'shell'});F.box(86.5,-10.4,y+11.9,.4,12.4,2.6,CREAM,{kind:'shell'});for(let h of [5.55,8.8])lattice(F,80.6,92.4,-9.5,y+h,1);lattice(F,76.8,99.8,-7.3,y+2.85,.95)},
   wings:[{r:[76.6,100,-29,-7.1],h:2.6,f:1,roof:'flat',rim:.25,wall:SAND,cap:SAND,col:0x6f8a4a,win:NONE},{r:[80.4,92.6,-28,-11.4],h:12.1,f:4,roof:'flat',rim:.4,wall:CREAM,col:0xd9d9d4,win:TALL,wins:{[R]:WIDE},dark:1,decks:[[R,80.4,92.6,5.5,2.1,0,CREAM],[R,80.4,92.6,8.75,2.1,0,CREAM]]},{r:[92.6,97,-22,-16],h:9.2,f:3,roof:'flat',rim:.3,wall:CREAM,col:0xd9d9d4,win:TALL,dark:1}]},
  // the other side: red tiles behind a green fence, under big trees
  {tall:0.92,stand:[42,8],wings:[{r:[39.8,50,10.2,25.6],h:3.5,f:1,roof:'hip',pitch:.62,over:.5,col:0xa8472f,win:TALL,front:[[L,43,DARKWOOD]]},{r:[33.4,41,16.4,23.6],h:3.5,f:1,roof:'hip',pitch:.62,over:.5,col:0xa8472f,win:TALL},{r:[32.4,39.8,14.8,17],h:2.7,f:1,roof:'flat',col:0x9b9d9c,win:NONE}],stacks:[[38,20,6.6]]},
  {stand:[52,10],wings:[{r:[50.4,54,11,16.4],h:2.5,f:1,roof:'flat',rim:.15,col:0x9b9d9c,win:NONE,doors:[garage(L,52.2,2.6,TEAK,21)]}]},
  // a silver roof, the white garage in front
  {stand:[82,9],wings:[{r:[79,88.8,10.6,27.6],h:4,f:1,roof:'hip',pitch:.45,over:.4,col:0xb9bdbd,wall:0xdfe0dc,win:TALL},{r:[73,82,16.6,26],h:4,f:1,roof:'hip',pitch:.45,over:.4,col:0xb9bdbd,wall:0xdfe0dc,win:TALL},{r:[85.2,91.6,8.6,15],h:3.1,f:1,roof:'flat',rim:.3,win:NONE,doors:[garage(L,88.3,4.2,WHITE)]}]},
  // the modern house on the corner: black window boxes under white rims, a dark fence of slats
  {tall:0.88,stand:[102,9],more:(y,F)=>{F.box(98.8,13.2,y+6.5,.4,8.6,1.8,WHITE,{kind:'shell'});F.box(107,13.2,y+6.5,.4,5.4,1.8,WHITE,{kind:'shell'})},
   wings:[{r:[94.6,103,14,24],h:6.6,f:2,roof:'flat',rim:.35,col:0x3c4144,wall:0xd9dad7,win:WIDE,dark:1},{r:[104.4,109.6,14,24],h:6.6,f:2,roof:'flat',rim:.35,col:0x3c4144,wall:0xd9dad7,win:WIDE,dark:1},{r:[103,104.4,15,23],h:5.6,f:2,roof:'flat',wall:0x5b6063,win:NONE},{r:[93.2,99.4,7,14],h:2.7,f:1,roof:'flat',rim:.15,rail:'glass',wall:0x5b6063,cap:COAL,win:NONE,doors:[garage(L,95.6,4,0x3f4447,21)],front:[[L,98.6,0x3f4447]]}]},
 ],
 // the second red roof, at an angle, its front to the side road
 angled:[[[47.4,33.6],[56.8,42.2],[{stand:[4,-1],wings:[{r:[0,12.4,-10.8,0],h:3.5,f:1,roof:'hip',pitch:.62,over:.5,col:0xa8472f,win:TALL,front:[[R,5,DARKWOOD]]}],stacks:[[8,-6,7.6]]}]]],
 lines:[
  [[37.5,-7.2,...w(2)],[39.4,-7.6]],[[56.4,-7.1,...w(2.6)],[58,-7,...w(2)],[68.4,-7,'gate',{h:2.3,col:0x8d9293,type:17,pier:WHITE}],[73.6,-7,...w(2.3)],[76.7,-7.1]],
  [[57.2,-7,...side],[57.2,-37.4]],[[75.8,-7,...side],[75.8,-37.4]],
  [[100,-7.2,...w(2.6,{col:SAND,cap:SAND})],[101.8,-7.8,...w(2.4,{col:SAND,cap:SAND})],[103.6,-10.4,...w(2.2,{col:SAND,cap:SAND})],[103.4,-14.4,...w(2.2,{col:SAND,cap:SAND})],[99.6,-26,...w(2)],[96.2,-37.2,...side],[37.6,-37.4]],
  // round the corner of the side road and along The Meadway
  [[54.7,48.1,...leaf(1.7,1)],[48.6,42.6,...leaf(1.7,1)],[36.8,30.4,...leaf(1.7,1)],[27.2,20.4,...leaf(1.7,1)],[20.6,13.2,...leaf(1.7,1)],[20,10.4,...leaf(1.7,1)],[23,7.2,...leaf(1.7,1)],[31.6,6.6,...w(1.1)],[36.6,6.7,'gate',{h:1.9,col:WHITE,type:7,pier:WHITE}],[38,6.7,'bars',{h:2.2,foot:.2,slim:1,wall:0x9d9a92,col:0x3f6a4a,post:0x3f6a4a}],[50.6,6.7,...timber(TEAK,1.9)],[53.8,6.7,...leaf(1.9,1)],[66.8,6.6,...timber(0x8a6242,1.8)],[70.6,6.5,...w(1.9)],[85.2,6.6,...w(1.9)],[85.2,8.6]],
  [[91.6,8.6,...w(2)],[91.8,6.8,...w(2)],[93.2,6.9]],[[99.4,7,...slats(0x4a3f38,2.2,GREY)],[106.4,7,...slats(0x4a3f38,2.2,GREY)],[109.6,8.6,...slats(0x4a3f38,2.2,GREY)],[111.6,12,...w(1.9)],[115.6,25.6,...side],[92.4,28]],
  [[54.4,6.7,...side],[54.6,27.6,...leaf(1.7,1)],[34.6,28.1]],[[70.8,6.5,...side],[71,33.6,...side],[54.7,48.1]],[[92.4,14,...side],[92.4,28,...side],[71,28.2]]],
 beside:[[91.8,93,13.4,14.6],[37,38.2,-38,-36.8],[36.8,38,-7.8,-6.6],[39,39.8,-8,-7],[33.8,35.4,27.4,28.8],[70.4,71.8,27.6,28.8],[56.6,57.8,-7.6,-6.4],[75.2,76.8,-7.6,-6.4],[100,100.4,-7.8,-6.6]],
 pools:[[57.8,60,-36,-24.4]],
 floors:[[9,37.6,-6.4,TAR],[37.6,56.6,-6.9,BRICKS],[56.6,68.4,-6.8,BRICKS],[68.4,73.6,-13.2,COBBLE],[73.6,100,-6.9,TAR],[26,31.6,6,TAR],[31.6,50.6,6.5,TAR],[50.6,53.8,10.9,BRICKS],[53.8,66.8,6.1,TAR],[66.8,70.6,14,BRICKS],[70.6,85.2,6.4,TAR],[85.2,91.6,8.5,TILE],[91.6,93.2,6.7,TAR],[93.2,99.4,6.9,TILE],[99.4,104,6.7,TAR]],
 yards:[[57.8,68.4,-13.3,-7.2,COBBLE],[73.6,75.4,-13.3,-7.2,COBBLE],[74,85,8.4,10.4,TILE],[99.6,106,8,13.8,TILE]],
 corners:[[[[100,-7],[101.9,-7.6],[103.8,-10.4],[103.6,-14.4],[99.8,-26]],[[104,-3.8],[107,-5.4],[107.6,-9],[106.4,-14.4],[102.6,-26]]],[[[31.6,6.4],[23,6.8],[19.6,10.2],[20.2,13.4],[27,20.6]],[[31.6,3.1],[15,4.2],[14.2,9.2],[17.8,13.2],[24.8,20.4]]],[[[104,6.8],[106.4,6.8],[109.8,8.4],[111.8,12]],[[104,3.7],[108.6,3.8],[112.6,6.2],[114.8,11.6]]]],
 lamps:[38.2,72.2],lampSide:-1,cars:[[15,-1],[20.6,-1],[34.4,-1],[63,-1],[84,-1],[90,-1],[96.4,-1],[41,1],[46.4,1],[75,1],[103,1]],
 green:[[45,18,F=>{F.bed(38.6,50,7.3,8.2,1.5,LUSH);F.bed(24,31,9,16,1.3,DARK);F.bed(28,36,18,27,1.4,DARK);F.bed(38.2,39.2,-34,-14,1.7,DARK)}],[62,20,F=>{F.bed(55,66,8,14,1.4,DARK);F.bed(56,70,16,18,.9,LUSH);F.bed(63,69.6,24,40,1.4,DARK)}],[78,14,F=>{F.bed(71.6,78.4,10.6,15.6,1.4,DARK);F.bed(72,84,7,8,.8,LUSH)}],[90,14,F=>{F.bed(101,102.6,-24,-11,1.7,DARK)}]],
 trees:[[23.4,10.4,{h:8,w:8,low:.32}],[33.4,5.4,{h:8.4,w:9,low:.36}],[55.6,5.6,{h:9,w:9.6,low:.36}],[60,10.4,{h:7.6,w:8}],[66.6,11,{h:7,w:7}],[79,5.4,{h:7,w:7.6,low:.4}],[97.2,5.3,{h:7.6,w:8.4,low:.4}],[109,6.4,{h:6.4,w:5.6,low:.4}],[29,17,{h:7.4,w:8}],[42.6,29,{h:7.6,w:8}],[50,29.6,{h:6.4,w:6}],[64,33,{h:7.4,w:8}],[74.6,13,{h:6.4,w:6.4}],[38.4,-9.4,{h:4.6,w:4.2}],[57.8,-9.4,{h:4.4,w:4}]],
 palms:[[74,8.8,1,4.6,2.4]]}
// a railing of crossed bars between two rails
function lattice(F,a,b,o,y,h){let n=Math.round((b-a)/1.9),l=(b-a)/n,col=0x7a5a44;for(let i=0;i<n;i++){let d=a+i*l;F.bar([d,o,y+.08],[d+l,o,y+h],.06,col);F.bar([d,o,y+h],[d+l,o,y+.08],.06,col);F.box(d,o,y,h+.06,.09,.09,col)}F.box(b,o,y,h+.06,.09,.09,col);for(let k of [.06,h])F.box((a+b)/2,o,y+k,.07,b-a,.08,col)}
CITY.sideStreets('vanKampMeadway',[lower,upper,field,oaks])
}
