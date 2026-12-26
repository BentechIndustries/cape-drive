'use strict' // keeps the names of the functions below out of the game's own
// Strathmore Road in Camps Bay, from its bend at Sedgemoor Road up to the turning place under the mountain. Every plot is
// laid out by eye from aerial pictures and Street View of September 2026, on the open outlines the map already has. Drawn
// with the kit in city/plots.js, which explains the notation. Loaded after city/camps.js and city/plots.js. It replaces what
// the camps tables hold along this one street and is applied when their squares arrive.
//
// Places are [d, o] in metres: d runs up the street from Strathmore Lane, o is the distance to the right of it. Up is
// inland, so the mountain side has o below 0 and the sea side o above 0. The mapped line of the road crosses these lines
// at a small angle: its middle is at o = mid(d). The ground rises along the street and to the left, and falls away to the
// right, so every house stands level with the street in front of it ('stand') and shows its high side to the sea.
{
const TURN=.00375,O=[-529.639,3511.47],U=(([a,b])=>[a-b*-TURN,b+a*-TURN])([.76951,.63863]) // line up with the aerial pictures
const K=CITY.kit(O,U,{sparse:1}),{at,back,pillar,bed,pave,oval,pool,tufts}=K,ALONG=K.along
const mid=d=>-1+TURN*d,HALFWAY=d=>d<124?3.5:2.95 // the road is a metre narrower above Berkley Road than the map says
const kerb=(d,s)=>mid(d)+s*HALFWAY(d)
const WHITE=0xf1efe9,CREAM=0xe9e1d0,BEIGE=0xd8ccb8,TAUPE=0xb5a998,GREY=0x9ea1a2,SLATE=0x8492a0,COAL=0x3d4043,BLACK=0x24282a,TEAK=0x7a5234,DARKWOOD=0x4c3a2c,PALEDOOR=0xe6e4de
const SAND=0xc3a783,TAN=0xb59a77,ASHLAR=0x9b978e,WARM=0xc89a66
const COBBLE=0x85817b,TAR=0x5d5b58,BRICKS=0x6f564c,TILE=0x938e86,VERGE=0x566038,ROAD=0x515461,SOIL=0x8d8068,GRAVEL=0xcbbd9f,SETTS=0x8d8078,EARTH=0x8d8069,SMOKE=0x5d636b
const LUSH=[0xd4ea86,0xb8d674,0xe4f0a0,0xa6c668],DARK=[0x9cc070,0x88ac60,0x7fa05c],GREYLEAF=[0xc4d2c0,0xaec4b4,0xd6dcc8],THICKET=[0xe2dc96,0xccc87e,0xb6ba70,0xd6cf8c]
const NONE=0,WIDE=[4.6,.86,.12,2.65],TALL=[2.6,.6,.12,2.6],RIBBON=[3.4,.8,1.1,2.2],SMALL=[3.4,.34,.95,2.2]
const pane=(across=3,up=1,share=.25)=>[across,up,.035,share] // glazing in thin frames, for 'skins' of type 19

// ---------------------------------------------------------------- the houses, from the bottom up
const garage=(side,where,wide,col=PALEDOOR,kind=6,high=2.25)=>[side,where,wide,high,col,kind]
const L='o+',R='o-' // the side that looks at the street: of the houses on the left, and of those on the right
const F=CITY.finish(K) // windows that lie back in the wall, thin balconies, columns: city/strathmore-finish.js
const HOUSES={
 // ---- mountain side
 sedgemoor:{stand:[-10,-7],wings:[{r:[-17.4,-9,-29.4,-13.4],h:5.6,f:2,roof:'gable',run:'o',col:0xb9502c,pitch:.5,win:[2.8,.5,.5,2.5]},{r:[-13.4,-8.6,-35.5,-19],h:5.2,f:2,roof:'flat',win:SMALL},{r:[-12,-8.4,-13.4,-7.5],h:3.5,f:1,roof:'flat',rim:.5,win:NONE,front:[[L,-10.2,0x3b3f3c]]},{r:[-21.6,-17.4,-28.6,-21.4],h:2.7,post:1,slats:1,col:WHITE}]},
 frames:{stand:[4,-8],more:y=>F.green(-5.5,-.9,-8.8,y+3.1,.8),wings:[{r:[-6,8.8,-32,-14.4],h:9.4,f:3,roof:'flat',wall:COAL,cap:0x2f3234,rim:.3,dark:1,win:WIDE,doors:[garage(L,4.4,6.2,TEAK,21,2.4)],posts:[5,.3,COAL],decks:[[L,-6,8.8,3.15,1.9,'glass',COAL],[L,-6,8.8,6.3,1.9,'glass',COAL],[L,-6,8.8,9.5,2,0,COAL]],skins:[[L,-5.6,-2.2,3.3,6,0x9b7a58,21],[L,5.2,8.4,3.3,6,0x9b7a58,21],[L,-1.8,1.4,6.45,9.1,0x9b7a58,21]]},
  {r:[-5.8,-.6,-14.4,-8.2],h:2.9,f:1,roof:'flat',stone:1,wall:0x6f6c68,cap:0x55534f,rim:.5,win:NONE,front:[[L,-1.6,DARKWOOD]]}]},
 facebrick:{stand:[19,-7.6],wings:[{r:[12.4,25.4,-19.2,-12],h:6.2,f:2,roof:'flat',brick:1,wall:0x9a6048,cap:0xb9ada0,dark:1,win:WIDE},{r:[17.4,23,-32,-19.2],h:6.2,f:2,roof:'flat',brick:1,wall:0x9a6048,cap:0xb9ada0,dark:1},{r:[12.4,25.2,-12,-7.4],h:3,f:1,roof:'flat',brick:1,wall:0x9a6048,cap:0xb9ada0,win:NONE,rail:'glass',rim:.3,doors:[garage(L,19,4.8,0x34373a)],front:[[L,14.4,TEAK]],skins:[[L,12.5,13.6,0,3,SAND,25],[L,15.3,16.4,0,3,SAND,25]]},{r:[13,19,-11.8,-8],h:5.7,post:1,slats:1,col:0x5d5248}]},
 whitebox:{wings:[{r:[27.2,33.2,-17,-10.8],h:3,f:1,roof:'flat',win:NONE,doors:[garage(L,30.2,4.8,0xd9d4c8)]}]},
 shutters:{stand:[50,-9.4],more:y=>F.green(41.4,48.6,-9.9,y+3.1,.7),wings:[{r:[41,57,-28.2,-12],h:5.9,f:2,roof:'flat',wall:CREAM,rim:.2,rail:'bars',win:[3.2,.42,.4,2.4],holes:{[L]:[{s:[43.2,48],y:[3.45,5.3],nx:4},{s:[49.6,51.2],y:[3.6,5.2],nx:2},{s:[53.4,54.7],y:[3.2,5.4],ny:2,nx:2}]},skins:[[L,52.7,53.35,3.2,5.4,0x5f7f63,21],[L,54.75,55.4,3.2,5.4,0x5f7f63,21]]},{y:5.9,r:[42,56,-27.6,-14.6],h:2.7,f:1,roof:'hip',col:0x8a6250,pitch:.2,wall:CREAM,win:WIDE,on:[[43.6,49,-25.6,-23.4,'solar']]},{r:[51,56,-33,-28.2],h:5.6,f:2,roof:'hip',col:0x8a6250,wall:CREAM},
  {r:[41,57,-12,-9.3],h:3,f:1,roof:'flat',wall:CREAM,rim:.25,win:NONE,doors:[garage(L,44.2,4.4,0xcfc6b6)],front:[[L,49.2,0x3a2d24]],skins:[[L,47.2,48.3,0,2.9,SAND,25],[L,50.1,51.4,0,2.9,SAND,25]]}]},
 bluegrey:{stand:[62,-8],wings:[{r:[60,72.6,-29,-17],h:9.2,f:3,roof:'flat',wall:0xd9dcdc,win:WIDE,dark:1},{r:[59.4,72.8,-17,-14],h:6.3,f:2,roof:'flat',wall:SLATE,cap:0x9aa6b0,rail:'glass',dark:1,win:[4.4,.62,.12,2.5],posts:[2,.5,SLATE],decks:[[L,59.4,67.4,3.15,2.3,'glass',SLATE],[L,59.4,67.4,6.5,2.4,0,SLATE,.45],[L,67.4,72.8,3.15,2.3,'glass',SLATE],[L,67.4,72.8,6.5,2.4,0,SLATE,.45]],doors:[garage(L,61.9,4.2,0x50575c)]}]},
 columns:{stand:[84.6,-7.2],more:y=>{for(let o of [-14.2,-16.4])F.box(85.8,o,y+9.25,.26,5,.24,WHITE,{kind:'shell'});F.box(88-.2,-14.2,y+6.4,2.85,.36,.36,WHITE,{kind:'shell'});for(let d=84;d<88;d+=.7)F.box(d,-15.3,y+9.5,.14,.1,2.6,WHITE)},wings:[{r:[75.4,88,-28.2,-15],h:6.4,f:2,roof:'flat',rim:.2,win:WIDE,posts:[4,.42,WHITE],decks:[[L,75.4,88,3.2,2.7,'bars'],[L,75.4,88,6.4,2.7,'bars']]},{y:6.4,r:[75.6,83.4,-27.6,-16.6],h:3.2,f:1,roof:'flat',win:WIDE,posts:[3,.36,WHITE],decks:[[L,75.4,83.6,3.15,2.6,0]]},
  {r:[74.4,88.2,-12.3,-7.2],h:3.05,f:1,roof:'flat',rim:.25,rail:'bars',win:NONE,doors:[garage(L,84.8,4.6)],front:[[L,74.95+.6,0xb9b6ae]],skins:[[L,76.6,82,0,3.2,TAN,25]]}]},
 darkhip:{stand:[98,-9],wings:[{r:[93,104,-30,-14.4],h:6,f:2,roof:'hip',col:0x4c4848}]},
 corner:{stand:[113,-7.2],wings:[{r:[106.4,117.6,-28,-14.4],h:6.2,f:2,roof:'hip',col:0x84604c,wall:CREAM,on:[[108,110,-22.4,-20.4,'glass']]},{r:[108.4,117,-38,-28],h:5.6,f:2,roof:'hip',col:0xa4523c,wall:CREAM},{r:[105.4,118.6,-14.4,-7.1],h:3.1,f:1,roof:'flat',wall:TAUPE,cap:0xc4baaa,rail:'glass',rim:.3,win:NONE,doors:[garage(L,111.4,2.7),garage(L,115,2.7)],front:[[L,107.4,0x4a4038]]}]},
 // past Berkley Road
 slateL:{wings:[{r:[142.4,161.6,-36,-27],h:3.5,f:1,roof:'hip',col:0x5b6068,win:WIDE},{r:[152,161.6,-27.6,-19.4],h:3.5,f:1,roof:'hip',col:0x5b6068,win:WIDE}],stacks:[[160,-22.6,6]]},
 longgarage:{stand:[143.6,-7.4],wings:[{r:[139.4,153.8,-12,-7.3],h:3.05,f:1,roof:'flat',rim:.2,rail:'bars',win:NONE,doors:[garage(L,143.6,5)],front:[[L,150,WHITE]]}]},
 glassdecks:{stand:[172,-7.2],more:y=>F.vault(167.4,179.6,-25.4,-8,y+9,1.3,WHITE,{under:-10.6,wall:BEIGE}),wings:[{r:[168,179,-25,-10.6],h:9,f:3,roof:'flat',wall:BEIGE,cap:0xcfc3ae,col:0x9b9b9a,dark:1,win:WIDE,rim:0,decks:[[L,168,179,3.1,2.4,'glass',BEIGE],[L,168,179,6.2,2,'glass',BEIGE]]},{r:[164.4,168,-22.6,-16],h:3.2,f:1,roof:'flat',wall:BEIGE},{r:[165,179.6,-10.6,-7.1],h:3.05,f:1,roof:'flat',rim:.2,wall:BEIGE,cap:0xcfc3ae,win:NONE,doors:[garage(L,172.4,6,WHITE)],front:[[L,177.6,DARKWOOD]]}]},
 twogarages:{stand:[190,-7.4],wings:[{r:[181.6,193.6,-24,-12.6],h:9.1,f:3,roof:'hip',pitch:.2,col:0x8ea3b5,win:WIDE,on:[[182.6,185.6,-22.6,-20,'solar']],posts:[4,.42,WHITE],decks:[[L,181.6,193.6,3.05,2.8,'bars'],[L,181.6,193.6,6.1,2.8,'bars'],[L,181.4,193.8,9.1,2.9,0]]},{r:[181.4,194,-12.6,-7.3],h:3,f:1,roof:'flat',rim:.2,rail:'bars',win:NONE,doors:[garage(L,184.7,4.9),garage(L,190.6,4.9)]},{r:[190,194.6,-38,-31.4],h:3,f:1,roof:'flat',win:WIDE,on:[[190.6,194,-37,-32.4,'solar']]}]},
 waves:{stand:[205,-6.6],wings:[{r:[197.2,211,-32,-20.6],h:13.6,f:4,roof:'flat',rim:.7,win:WIDE,dark:1,on:[[205,209.6,-26.6,-21.6,'solar']],decks:[[L,197.2,211,6.8,2.2,'glass'],[L,197.2,211,10.2,2.2,'glass'],[L,196.9,211.2,14.1,2.4,0]]},{r:[196.8,211.2,-15.4,-6.4],h:3.2,f:1,roof:'flat',wall:TAUPE,cap:0xd6cec0,rim:.35,rail:'glass',col:0xb7b2a6,win:NONE,doors:[garage(L,204.6,6.2,0xd8d0c0)],front:[[L,198.6,0x57483c]],decks:[[L,196.8,211.2,3.65,.5,0,0xded7ca]]}]},
 plaque:{wings:[{r:[213.4,226,-30,-17.4],h:5.8,f:2,roof:'hip',col:0x5d646e,win:TALL},{r:[213.6,226,-35.6,-30],h:4.6,f:1,roof:'flat',col:0xb7bbbd,win:SMALL}]},
 tower:{stand:[234,-7.2],wings:[{r:[228,241.6,-24,-13.2],h:11.6,f:4,roof:'flat',wall:0xe6e3dc,col:0xc9b58c,win:TALL,dark:1,on:[[231,237,-22.6,-16,'solar']],decks:[[L,233.4,239.4,5.9,1.2,'bars'],[L,233.4,239.4,8.8,1.2,'bars']]},{r:[228,231.7,-13.2,-7],h:6.8,f:1,roof:'flat',wall:0xe6e3dc,win:NONE,front:[[L,229.85,0x2f3436]],skins:[[L,228.5,231.2,2.6,6.4,0xc9cdcd,19,pane(2,3)]]},{r:[231.7,236.6,-13.2,-6.8],h:3,f:1,roof:'flat',rim:.3,rail:'bars',win:NONE,doors:[garage(L,234.1,3.2)]}]},
 portal:{stand:[253,-7],more:y=>{for(let d of [249.6,258])F.box(d,-7.65,y-.5,4.1,.4,1.94,CREAM,{kind:'shell'})},wings:[{r:[243.6,258.4,-30,-19.8],h:15.2,f:5,roof:'hip',pitch:.4,col:0xb5afa2,wall:CREAM,win:TALL,on:[[245.4,252,-29,-26.6,'solar']]},{r:[244,258.2,-19.8,-14.4],h:12.2,f:4,roof:'flat',wall:CREAM,rail:'bars',rim:.3,win:TALL},{r:[249.4,258.2,-14.4,-8.6],h:3.6,f:1,roof:'flat',rim:.35,wall:CREAM,win:NONE,stops:[[[249.6,-8.6],[249.6,-6.7]],[[258,-8.6],[258,-6.7]]],doors:[garage(L,252.4,4.7)],front:[[L,256.6,TEAK]],decks:[[L,249.4,258.2,4.1,1.94,0,CREAM,.55]]},{r:[243.2,247.2,-12,-6.7],h:2.8,f:1,roof:'flat',wall:CREAM,win:NONE,doors:[garage(L,245.2,2.8)]}]},
 podium:{stand:[272,-8.6],wings:[{r:[261.8,281.4,-19.4,-8.4],h:5.1,f:1,roof:'flat',wall:0x56626c,cap:0x66727c,col:0x6f8a45,rim:.3,win:NONE,doors:[garage(L,277.2,4.9,0xb07c4c,21,2.5)],skins:[[L,273.2,274.4,0,2.9,0xb9b2a4,25]]}]},
 terraces:{stand:[272,-29],wings:[{r:[262,283,-22.4,-12.6],h:3.6,f:1,roof:'flat',rim:.2,rail:'glass',win:WIDE,dark:1},{r:[267.4,281.6,-35,-19.4],h:10.2,f:3,roof:'flat',win:WIDE,dark:1,decks:[[L,267,282,10.3,1.8,0]]}]},
 slatdoors:{stand:[286,-9.5],more:y=>{F.box(286.7,-9.3,y+2.4,.6,7.3,.45,WHITE,{kind:'shell'});for(let d of [283.35,290.05])F.box(d,-9.3,y-.4,2.8,.6,.45,WHITE,{kind:'shell'})},wings:[{r:[283,290.4,-27.6,-9.4],h:3.2,f:1,roof:'flat',col:0x8d9093,win:NONE,rail:'bars',rim:.25,doors:[garage(L,286.7,5.8,DARKWOOD,21,2.4)]}]},
 charcoal:{stand:[293,-6.4],wings:[{r:[291,303,-26,-10.4],h:9.2,f:3,roof:'flat',wall:0x4b4e50,cap:WHITE,rim:.4,dark:1,win:WIDE,decks:[[L,291,303,6.2,2.2,'glass',WHITE],[L,290.7,303.3,9.45,2.4,0,WHITE]]},{r:[290.4,297,-10.4,-6.4],h:3.05,f:1,roof:'flat',wall:0x4b4e50,cap:0x5b5e60,rim:.3,rail:'glass',win:NONE,doors:[garage(L,292.8,3.7,0x7d4630,21)],front:[[L,295.9,0x25282a]]}]},
 ledge:{wings:[{r:[308,326,-35,-23.4],h:5.8,f:2,roof:'flat',col:0xd6d8d8,win:WIDE,dark:1,on:[[309.6,317.4,-34,-30.4,'solar']]},{r:[315.6,326,-23.4,-14.6],h:5.8,f:2,roof:'flat',col:0xaeb1b2,win:WIDE,dark:1,decks:[[L,315.6,326,3,1.6,'glass']]}]},
 ribbon:{stand:[334,-7],wings:[{r:[329,348,-35.6,-20],h:9.3,f:3,roof:'hip',col:0x3f3d3d,win:WIDE},{r:[329.4,341.4,-12.4,-6.7],h:3.4,f:1,roof:'flat',col:0xa5523d,rim:.8,win:NONE,doors:[garage(L,333.6,5.4)],front:[[L,339.6,0x3c4144]]},{r:[325.2,329.4,-12.6,-6.5],h:3.1,f:1,roof:'flat',win:NONE,skins:[[L,325.8,328.8,1.6,2.4,0xc9cdcd,19,pane(3)]]},{r:[330,344,-20,-17.4],h:3,post:1,col:0xc9c7c2}]},
 stonetiers:{wings:[{r:[354.4,370,-32.6,-16.2],h:6.6,f:2,roof:'flat',col:0xc6c8c8,dark:1,win:WIDE,on:[[366,369.6,-30,-22,'solar']],decks:[[L,358,370,3.2,2,'glass']]}]},
 pebbles:{stand:[381,-10.8],wings:[{r:[375.4,386,-34,-16.4],h:14.8,f:5,roof:'flat',win:WIDE,dark:1,on:[[382.6,385.4,-32,-23,'solar']],decks:[[L,375.4,382,6,1.6,'glass'],[L,375.4,382,8.95,1.6,'glass'],[L,375.4,382,11.9,1.6,'glass']]},{r:[373,386.4,-16.4,-10.9],h:3.3,f:1,roof:'flat',rim:.3,rail:'glass',win:NONE,doors:[garage(L,381.8,4.9,0x9da2a5)],front:[[L,376.4,0x3c4144]],skins:[[L,377.6,379.2,0,3.2,0x8e9396,13]],decks:[[L,374.4,379,2.75,1.4,0]]}]},
 terracotta:{stand:[403,-7],wings:[{r:[389,406.6,-34,-24.2],h:13,f:4,roof:'hip',col:0xa8674e,wall:CREAM,on:[[395.6,397.2,-32.4,-31,'glass']]},{r:[398.4,406.6,-24.2,-14],h:13,f:4,roof:'hip',col:0xa8674e,wall:CREAM},{r:[396,406.6,-14,-10.2],h:3,f:1,roof:'flat',rim:.1,col:0xa0653f,win:NONE,rail:'glass'},{r:[396,409.4,-10.2,-6.6],h:3,f:1,roof:'flat',rim:.2,rail:'glass',col:0x8d9093,win:NONE,doors:[garage(L,398.4,2.8),garage(L,401.8,2.8),garage(L,405.2,2.8)],front:[[L,407.9,0xdedbd3]]},{r:[389.4,396,-16.4,-10.2],h:3,f:1,roof:'flat',rim:.1,col:0xa0653f,win:NONE,rail:'glass'}]},
 archgate:{wings:[{r:[412.4,429.6,-31,-20],h:5.8,f:2,roof:'hip',col:0x5e656e,win:TALL},{r:[423.4,429.6,-20,-12.4],h:5.4,f:2,roof:'hip',col:0x5e656e,win:TALL}]},
 archgarage:{wings:[{r:[409.7,413.2,-10.6,-5.1],h:2.8,f:1,roof:'flat',win:NONE,doors:[garage(L,411.4,2.7)]}]},
 plate:{stand:[447,-5.8],wings:[{r:[436.8,450.6,-21.6,-10],h:6.5,f:2,roof:'flat',wall:COAL,cap:0x4a4d50,col:0x45484a,dark:1,win:WIDE,decks:[[L,436.4,451,6.75,1.8,0,COAL]]},{r:[443.6,452.6,-10,-5.3],h:3.1,f:1,roof:'flat',wall:COAL,cap:0x4a4d50,rim:.25,rail:'glass',win:NONE,doors:[garage(L,446.4,4.7,0x2c3033),garage(L,450.9,2.5,0x2c3033)]}]},
 swoop:{stand:[461,-5.6],more:y=>{for(let [d,m] of [[456,-1],[471,1]])F.face('shell',[[d,-28,6.75],[d,-13.2,6.75],[d,-13.2,8.2]].map(([d,o,h])=>F.P(d,o,y+h)),F.facing(m,0),WHITE,8,[[0,3],[14.8,3],[14.8,4.5]]);F.wall([456,-13.2],[471,-13.2],y+6.75,y+8.2,{holes:[{s:[456.6,470.4],y:[y+7.1,y+7.9],is:'pane',nx:9,ny:1,frame:0x2c3033}]})},wings:[{r:[456,471,-28,-13.2],h:6.8,f:2,roof:'lean',to:['o+'],pitch:.1,over:.8,col:0x5a6a4c,win:WIDE,dark:1,decks:[[L,456,471,3.4,1.7,'glass']]},{r:[454.6,472,-13.2,-5.1],h:3.1,f:1,roof:'flat',win:NONE,rail:'glass',rim:.3,doors:[garage(L,461.2,4.9,0x3a3d40,'open')],decks:[[L,454.6,472,3.2,.7,0]]}]},
 topend:{stand:[484,-5.4],wings:[{r:[479,492,-29.6,-19.4],h:7,f:2,roof:'flat',win:WIDE,dark:1,decks:[[L,479,492,3.2,2,'glass'],[L,479,492,7.1,2.2,0]]},{r:[477.6,490.6,-15.6,-5],h:3.05,f:1,roof:'flat',rim:.25,rail:'glass',win:NONE,doors:[garage(L,483,4.9,0x3a3d40),garage(L,488,2.6,0x3a3d40)],skins:[[L,477.8,480.2,0,3,TAN,25]]}]},
 // ---- sea side
 curve:{stand:[-38,8.4],wings:[{r:[-46,-32.4,9,22.6],h:6.5,f:2,roof:'flat',rim:.4,win:WIDE,decks:[[R,-46,-32.4,3.3,1.2,'glass'],[R,-46.6,-32,6.75,1.7,0]],doors:[garage(R,-35.4,5)],skins:[[R,-38.6,-33,3.5,6,0xe4e2da,21]]},{r:[-56.4,-46,8.2,18.6],h:6.5,f:2,roof:'flat',rim:.4,win:WIDE,decks:[[R,-56.4,-46,3.3,1.2,'glass'],[R,-57,-46,6.75,1.9,0]]},{r:[-52.6,-46,18.6,27],h:6.5,f:2,roof:'flat',rim:.4,win:WIDE},{r:[-46.8,-41.6,4.9,9],h:3,f:1,roof:'flat',rim:.4,win:NONE,front:[[R,-43,0x59605f]],skins:[[R,-46.6,-44.2,0,3,0xd2c1a4,25]]}]},
 greenporch:{stand:[-24,8.6],wings:[{r:[-29.4,-21.4,9.4,18.4],h:6,f:2,roof:'flat',win:SMALL,doors:[garage(R,-23.4,2.9,0x8d9294)]},{r:[-28.8,-25.6,7.4,9.4],h:2.9,post:1,col:0x5c7d68}]},
 archdoor:{stand:[-14,8.6],wings:[{r:[-20.4,-10.4,9.4,20],h:9,f:3,roof:'flat',win:SMALL,doors:[garage(R,-17.4,4.7)],front:[[R,-12.4,TEAK]]},{r:[-13.8,-11,7.2,9.4],h:2.9,post:1,col:0x5c7d68}]},
 fourstorey:{stand:[-6,7],wings:[{r:[-10.2,-3.6,7.8,20],h:11.8,f:4,roof:'flat',wall:CREAM,win:TALL,front:[[R,-7,WHITE]],decks:[[R,-9.8,-4,3.2,1.1,'bars',CREAM],[R,-9.8,-4,6.2,1.1,'bars',CREAM]]},{r:[-10.2,-.4,20,27],h:8.8,f:3,roof:'flat',wall:CREAM,win:TALL}]},
 flats:{stand:[22,5.8],wings:[{r:[11.6,29,8.7,15],h:9,f:3,roof:'flat',col:0x45494c,win:SMALL,skins:[[R,15.6,16.2,3.4,5.4,0xb9b4a8,21],[R,17.8,18.4,3.4,5.4,0xb9b4a8,21]]},{r:[13.6,25,15,25],h:8.6,f:3,roof:'flat',col:0x8d9093,win:TALL}]},
 timberdoor:{stand:[36,6.4],wings:[{r:[33,39.2,6.8,13.4],h:3,f:1,roof:'flat',win:NONE,doors:[garage(R,36.1,5.1,0xb07c4c,21,2.4)]},{r:[39.8,45.6,6.6,16],h:3.2,f:1,roof:'flat',win:NONE,skins:[[R,42.4,45,.3,2.7,0x9b7a58,21]]}]},
 greenhip:{wings:[{r:[31,44.4,25.6,35],h:4.4,f:1,roof:'hip',col:0x7d8874}]},
 slatcube:{stand:[53,5.8],wings:[{r:[48.6,56,8.6,21],h:6.4,f:2,roof:'flat',col:0x45494c,win:WIDE,dark:1,decks:[[R,48.6,56,3.2,1.4,'glass']],skins:[[R,48.8,51.4,3.4,6,0x8d6a48,21]]},{r:[48.6,59.4,21,41],h:6.4,f:2,roof:'flat',col:0x45494c,win:WIDE}]},
 slot:{stand:[66,6.4],wings:[{r:[59.4,69.8,7,16.6],h:6.4,f:2,roof:'flat',win:WIDE,dark:1,doors:[garage(R,64.4,7.4,0x3a3d40)],decks:[[R,59.4,69.8,3.2,.8,0]]},{r:[62,76,16.6,20.6],h:5.6,f:2,roof:'flat',win:WIDE},{r:[69.8,76.2,9.6,16.6],h:6.4,f:2,roof:'flat',win:TALL,front:[[R,71.4,0x3c4144]],on:[[70.4,75.6,10.4,20,'solar']]},{r:[76.2,81,9,16],h:3,f:1,roof:'flat',win:NONE,doors:[garage(R,78.6,3.6)]}]},
 twin1:{stand:[98,8],wings:[{r:[88.6,102.6,9,24],h:6.7,f:2,roof:'flat',win:WIDE,dark:1,doors:[garage(R,98.4,5,0xc9cac6)],front:[[R,93.6,0x8a6242]],skins:[[R,89,91.8,0,3.1,0xe2ded4,25]]},{r:[88.8,102.4,6.8,9],y:3.2,h:3.4,f:1,roof:'flat',win:WIDE,dark:1,skins:[[R,97.4,102,.3,3.1,0xf4f2ec,21]]}]},
 twin2:{stand:[110,8],wings:[{r:[103.6,117.6,9,24],h:6.7,f:2,roof:'flat',win:WIDE,dark:1,doors:[garage(R,107.8,5,0xc9cac6)],front:[[R,112.6,0x8a6242]],skins:[[R,114.4,117.4,0,3.1,0xe2ded4,25]]},{r:[103.8,117.4,6.8,9],y:3.2,h:3.4,f:1,roof:'flat',win:WIDE,dark:1,skins:[[R,104.2,108.8,.3,3.1,0xf4f2ec,21]]}]},
 greyhip:{wings:[{r:[95.6,113,27,37.4],h:4.2,f:1,roof:'hip',col:0x8b98a3}],stacks:[[103.4,31.4,6.6]]},
 red1:{wings:[{r:[136.8,149.8,9.8,28],h:3.3,f:1,roof:'hip',col:0x8f4138,pitch:.52,win:[2.9,.44,.6,2.3]}],stacks:[[143.4,23.8,6.8]]},
 red2:{wings:[{r:[154,167.6,12.2,28],h:3.3,f:1,roof:'hip',col:0x8f4138,pitch:.52,win:[2.9,.44,.6,2.3]}],stacks:[[153.6,24,6]]},
 red3:{stand:[178,29],wings:[{r:[171.4,185,10,28],h:6,f:2,roof:'hip',col:0x8f4138,pitch:.52,win:[2.9,.44,.6,2.3]}],stacks:[[178,24,9.4]]},
 brownroof:{stand:[296,7],wings:[{r:[293.3,299.8,7.2,14.8],h:3.1,f:1,roof:'lean',to:['d+'],pitch:.2,wall:0xc3c1ba,col:0x86675a,win:NONE,doors:[garage(R,296.6,4.4)]},{r:[293.3,299.8,14.8,24],h:3.3,f:1,roof:'lean',to:['d+'],pitch:.2,col:0x86675a}]},
 lowsolar:{stand:[308,8],wings:[{r:[301.4,315,10,15.2],h:4.6,f:1,roof:'lean',to:['o+'],pitch:.16,col:0x7a4a3a,win:SMALL,on:[[303,309,10.8,13.4,'solar']]},{r:[306,314.6,15.2,23.2],h:5.4,f:2,roof:'flat',win:WIDE}]},
 rust:{stand:[326,7.6],wings:[{r:[317.4,335.6,9.8,21.8],h:6,f:2,roof:'hip',pitch:.36,col:0x8f8c86,win:[3.6,.4,.6,2.3],front:[[R,326.8,0x8a4a30]],skins:[319.6,323.2,330.6,334].flatMap(d=>[[R,d-1.05,d-.55,3.5,5.4,0xa55a3c,21],[R,d+.55,d+1.05,3.5,5.4,0xa55a3c,21]])}]},
 panes:{stand:[346,8.6],wings:[{r:[340.4,358,11,21],h:7.2,f:2,roof:'flat',win:WIDE,on:[[352,358,16,18.6,'solar']]},{r:[340.4,350.4,8.8,11],h:3.1,f:1,roof:'flat',win:NONE,doors:[garage(R,345.8,5)],skins:[[R,343.6,348,1.65,2.15,0xd7dbdb,19,pane(8)]]}]},
 brownflat:{stand:[398,9],wings:[{r:[390.4,403.6,9.6,29.6],h:3.7,f:1,roof:'flat',col:0x7b6a5b,rim:.5,win:SMALL,doors:[garage(R,396.9,3.2),garage(R,401.2,3.2)],decks:[[R,390.4,403.6,3.7,.9,0]]},{r:[380,390.4,12.6,20.4],h:3.7,f:1,roof:'flat',col:0x7b6a5b,rim:.5,win:WIDE,front:[[R,388.6,0x5b4a3c]]}]},
 creamroof:{stand:[425,8],wings:[{r:[422.6,429,8.4,22],h:3.1,f:1,roof:'flat',col:0xdcd8c4,win:SMALL}]},
 longslate:{stand:[447,11],wings:[{r:[442.6,451.8,16,42],h:5.8,f:2,roof:'hip',col:0x62666c,win:TALL,front:[[R,447.2,DARKWOOD]]}]},
}
// one house stands at an angle to the street, so it has lines of its own: a runs along its terracotta roof
const A2=[.7682,.6402],K2=CITY.kit(at(414.6,15.4),K.toWorld(...A2),{sparse:1})
const MODELLED=CITY.strathmoreHouses(K) // the four houses in city/strathmore-houses.js
const ANGLED={wings:[{r:[0,18.4,0,4.6],h:6.4,f:2,roof:'gable',run:'d',pitch:.4,col:0xa85f45,win:TALL},{r:[-1,18.4,4.6,15],h:6,f:2,roof:'flat',win:WIDE,dark:1}]}
ANGLED.fine=CITY.finish(K2).fine
const angledSpot=(d,o)=>{let [a,b]=[d-414.6,o-15.4];return [a*A2[0]+b*A2[1],b*A2[0]-a*A2[1]]}

// ---------------------------------------------------------------- walls, fences, hedges and gates: every plot is closed all round
const w=(h=1.9,more={})=>['wall',{h,...more}],rock=(h,col=TAN,more={})=>['wall',{h,stone:1,col,cap:col,t:.4,...more}],side=['wall',{h:1.8}],slats=(col=0xb9bdbd,h=1.9)=>['gate',{h,col,type:6,pier:WHITE}],leaf=(h=1.8,t=1)=>['hedge',{h,t}]
const B=-38.6 // where the plots of the mountain side end
const ELECTRIC=[[212.4,226.8,B,-6.4],[261.95,285.4,-69.2,B]] // the two plots with an electric fence, which runs right round them
const LINES=[
 // the corner of Sedgemoor Road, and up to Berkley Road
 [[-15.4,-38.2,...rock(1.9,SAND)],[-28.6,-19.6,...rock(1.9,SAND)],[-31.6,-13.2,...rock(1.9,SAND)],[-30.8,-9.8,...rock(1.9,SAND)],[-27.4,-7.9,...rock(1.9,SAND)],[-12,-7.7,'house'],[-8.4,-7.7,...w(2.1)],[-6.9,-7.7,...w(2.1,{col:0x6f6c68,cap:0x55534f})],[-5.8,-8.4]],
 [[-6.9,B,...side],[-6.9,-7.7]],
 [[-.6,-8.4,...w(1.6,{col:0x6f6c68,cap:0x55534f})],[-.6,-14.4]],[[10.4,B,...side],[10.4,-14.6,...w(1.9)],[10.4,-7.4,...rock(2,WARM)],[12.4,-7.4]],[[8.8,-14.6,...side],[10.4,-14.6]],
 [[25.2,-7.5,...rock(2,WARM)],[27.2,-7.5,...rock(2,WARM)],[27.2,-10.9]],[[26.4,B,...side],[26.4,-17,...side],[27.2,-16.9]],
 [[33.2,-10.9,...rock(1,ASHLAR)],[33.2,-7.4,'wall',{h:.8,stone:1,col:ASHLAR,cap:ASHLAR,t:.4,top:1.1,wide:.9}],[39.6,-7.4,...rock(1.6,ASHLAR)],[39.6,-9.4,...w(1.9,{col:CREAM})],[41,-9.4]],
 [[39.6,B,...side],[39.6,-9.4]],[[57,-9.4,...w(2,{col:CREAM})],[58.2,-9.4]],[[58.2,B,...side],[58.2,-9.4,...w(2.1,{col:SLATE,cap:0x9aa6b0})],[58.2,-7.3,...slats()],[64.4,-7.3,...w(2.1,{col:SLATE,cap:0x9aa6b0})],[65.4,-7.3,'gate',{h:2.1,col:TEAK,type:7,pier:SLATE}],[66.5,-7.3,...w(2.1,{col:SLATE,cap:0x9aa6b0})],[73.8,-7.3,...w(2.1)],[74.4,-7.3]],
 [[73.8,B,...side],[73.8,-7.3]],[[89.2,B,...side],[89.2,-7.2]],[[88.2,-7.2,...w(2.5)],[89.2,-7.2,...w(2.5)],[104.2,-7.2,...w(2.4,{col:TAUPE,cap:0xc4baaa})],[105.4,-7.2]],[[104.2,B,...side],[104.2,-7.2]],
 [[118.6,-7.4,...w(1.9,{col:TAUPE,cap:0xc4baaa})],[119.4,-8.4,...w(1.9,{col:TAUPE,cap:0xc4baaa})],[119.4,B]],
 [[-15.4,-38.2,...side],[-6.9,B,...side],[119.4,B]],
 // Berkley Road to the steps at 260
 [[131.6,B,...w(1.9)],[131.6,-10.6,...w(2.1)],[133.8,-7.3,...w(2.3)],[139.4,-7.3]],[[153.8,-7.3,...w(2.3)],[164,-7.2,...w(2.2,{col:BEIGE,cap:0xcfc3ae})],[165,-7.2]],[[164,B,...side],[164,-7.2]],
 [[179.6,-7.3,...w(2)],[180.4,-7.4,...w(2)],[181.4,-7.4]],[[180.4,B,...side],[180.4,-7.4]],[[194,-7.4,...w(2)],[195.4,-7,...w(2)],[196.8,-7]],[[195.4,B,...side],[195.4,-7]],
 [[211.2,-6.6,...rock(1.7)],[212.4,-6.5,...rock(1.7)],[217.4,-6.4,'gate',{h:2,type:17,col:BLACK,pier:WHITE}],[218.6,-6.4,...w(1.9)],[226.8,-6.5,...w(1.9)],[228,-7.2]],[[212.4,B,...side],[212.4,-6.5]],[[226.8,B,...side],[226.8,-6.5]],
 [[236.6,-7,...w(1.9)],[238.2,-6.8,'wall',{h:.9,stone:1,col:SAND,cap:SAND,t:.4,top:.9,wide:.8}],[242.4,-6.8,...w(1.9,{col:CREAM})],[243.2,-6.8]],[[242.4,B,...side],[242.4,-6.8]],[[247.2,-6.8,...w(2.2,{col:CREAM})],[249.28,-6.8,...w(2.2,{col:CREAM})],[249.28,-8.7]],
 [[281.4,-8.4,...w(2)],[283,-9.5]],[[259.4,B,...side],[259.4,-30]],
 // the lane up to Sedgemoor Road between its two walls. Further down, beside the steps, these are in lane()
 [[261.95,B,...w(2.2)],[261.95,-69.2,...w(2.2)],[263.1,-69.2,'gate',{h:2.2,col:0x66706c,type:6,pier:WHITE}],[264.2,-69.2,...w(2.2)],[274,-69.2,...w(2.4)],[285.4,-69.2,...w(2.4)],[285.4,B]],[[259.4,B,...w(1.6,{col:0xb4afa5,cap:0xc4bfb4})],[259.4,-69.8,...w(1.6,{col:0xb4afa5,cap:0xc4bfb4})],[258.6,-69.8]],[[282.4,B,...side],[282.4,-9.1]],
 [[131.6,B,...side],[259.4,B]],[[261.95,B,...side],[282.4,B]],
 // the stone walls, and on to the turning place
 [[297,-6.4,...rock(2.2,ASHLAR)],[303.8,-6.3,...rock(2.4,SAND)],[320.4,-6,...w(2.5)],[321.4,-6,...slats(0xf0efea)],[324.6,-6,...w(2.2)],[325.2,-6.6]],[[290.4,-26,...side],[291,-26]],[[303.8,B,...side],[303.8,-6.3]],
 [[341.4,-6.8,...w(2)],[342.6,-6.6,...rock(1.1,ASHLAR,{ivy:.7})],[356.4,-6,...rock(1.1,ASHLAR)],[370.6,-6.3,...w(1.2)],[378.6,-6.7,...w(1.2)],[378.6,-10.9]],[[342.6,-6.6,...rock(1.6,ASHLAR)],[342.6,-9.6,...rock(1.4,ASHLAR,{ivy:1})],[370.6,-9.6,...rock(1.4,ASHLAR)],[370.6,-6.3]],
 [[349.4,B,...side],[349.4,-9.6]],[[370.6,B,...side],[370.6,-9.6]],[[386.4,-11,...w(2.4,{col:0xc9cbca})],[387.6,-10.4,...w(2.4,{col:0xc9cbca})],[387.6,-6.7,...w(2.4,{col:0xc9cbca})],[396,-6.7]],[[387.6,B,...side],[387.6,-10.4]],
 [[409.4,-6.6,...w(2.2)],[409.7,-5.6]],[[410.4,B,...side],[410.4,-10.5]],[[413.2,-5.2,'gate',{h:2.3,type:17,col:BLACK,pier:WHITE}],[414.7,-5.2,...w(1.9,{piers:4.6,top:.5,wide:.7})],[430.8,-5.1,...w(2.2,{col:COAL,cap:0x4a4d50})],[443.6,-5.4]],[[430.8,B,...side],[430.8,-5.1]],
 [[452.6,-5.4,...w(2.2)],[454.6,-5.2]],[[453.6,B,...side],[453.6,-5.3]],[[472,-5.2,...w(2.1)],[473,-5.2,'gate',{h:2.1,col:0xa9784a,type:21,pier:WHITE}],[475,-5.2,...w(2.1)],[477.6,-5.2]],[[475.6,B,...side],[475.6,-5.2]],
 [[490.6,-5.4,...w(2)],[493.4,-5.4,...w(1.9)],[493.4,B]],[[282.4,B,...side],[493.4,B]],
 // the sea side: number 2 above Victoria Road, and the houses down to the lane
 [[-75.5,6.4,...w(1.9)],[-73.4,6,...w(1.9)],[-65.4,2.2,...w(1.9,{piers:4})],[-56,5,...w(1.9,{piers:4.7})],[-46.8,5.1]],[[-75.5,6.4,...w(1.9)],[-70.9,15.9,...w(1.9)],[-64.3,25.9,...w(1.9)],[-57.4,34.5,...w(1.9)],[-49.6,30,...w(1.9)],[-31,24.6,...side],[-20.6,24.6,...side],[-10.2,24.6]],
 [[-31,24.6,...side],[-31,9.6,...side],[-29.4,9.6]],[[-20.6,24.6,...side],[-20.6,9.4]],
 [[-3.6,8,...w(1)],[-3.6,5.8,...w(1)],[-2.2,8.4,...w(1.9)],[1.6,20.6,'gate',{h:1.8,type:17,col:WHITE,pier:WHITE}],[2.6,23.8,...w(1.9)],[3,26.8,...w(1.9)],[-.4,26.9]],
 // the lane to Berkley Road
 [[7.4,7,...w(2.4)],[9.4,5.5,...w(2.5)],[22.4,5.5,'gate',{h:2.3,col:0xb58a5c,type:7,pier:WHITE}],[23.6,5.5,...w(2.5)],[32.2,5.5,...w(2)],[33,6.9]],[[7.4,7,...w(2)],[11.6,20,...w(2)],[18.6,28.7,...w(2)],[25,23,...w(2)],[32.2,16.6,...side],[32.2,5.5]],
 [[45.6,6.7,'fence',{h:2,col:DARKWOOD,type:21}],[50.2,5.6,'gate',{h:2,col:0x6b4a32,type:21,post:DARKWOOD}],[55,5.6,'fence',{h:2,col:DARKWOOD,type:21}],[58,5.6,...w(2)],[59.4,7.1]],[[47,42.8,...side],[47,6.3]],[[47,42.8,...side],[51.1,43.2,...side],[60.6,43,...side],[60.6,16.6]],[[18.6,28.7,...side],[23.2,32.8,...side],[27.8,35.9,...side],[33.6,38.9,...side],[38.5,41.2,...side],[44.3,42.5,...side],[47,42.8]],
 [[69.8,7.2,...w(1.6)],[69.8,5.6,...w(1.6)],[73.4,5.6,'gate',{h:1.6,col:0x3c4144,type:7,pier:WHITE}],[74.6,5.6,...w(1.6)],[76.4,5.6,...w(1.6)],[76.4,9]],[[81,9.4,...w(2)],[82,5.6,...w(2.1)],[88.2,5.6,...w(1,{top:.7,wide:.6})],[95,5.6,...w(1)],[95,9]],
 [[88.2,41.5,...side],[88.2,5.6]],[[82,41.8,...side],[114.4,40,...side],[115.8,39.4,...side],[119.2,35.8]],[[60.6,43,...side],[82,41.8,...side],[82,15.6,...side],[81,15.6]],[[102,9,...w(1)],[102,5.6,...w(1,{top:.7,wide:.6})],[104.2,5.6,...w(1)],[104.2,9]],[[103.1,40.6,...side],[103.1,23.6,...side],[102.6,23.6]],[[103.1,23.6,...side],[103.6,23.6]],
 [[111.2,9,...w(1)],[111.2,5.6,'wall',{h:.9}],[117.6,5.6,...w(1.7)],[119.2,7.4,...w(1.7)],[119.2,35.8]],
 // the three red roofs behind one long wall
 [[132.6,29,...w(1.8)],[132.6,8,...w(1.8)],[134.2,6.2,...w(1.8)],[189,6.2,...w(1.8)],[189,29.4,...w(1.8)],[164,29.2,'gate',{h:1.8,type:17,col:BLACK,pier:WHITE}],[160,29.2]],[[160,29.2,...w(1.8)],[132.6,29]],[[151.8,6.2,...side],[151.8,29.1]],[[169.6,6.2,...side],[169.6,29.2]],
 // a hedge as high as the house behind it, and the lane down to the sea. The four plots between them have walls of their own, in city/strathmore-houses.js
 [[206,29.4,...w(2.9)],[203.7,29.4,...w(2.9)],[202.45,28.5,...w(2.9)],[202.45,25.3,'gate',{h:2.2,col:WHITE,type:7,pier:WHITE}],[202.4,24.2,...w(2.9)],[202.3,11.6,...leaf(2.6,1.6)],[203.4,6.4,'fence',{h:1.9,col:0xcdb98e,type:21}],[220.5,6.4]],
 [[258.1,6.85,...leaf(2.7,1.1)],[263.4,6.85]],[[258.1,6.7,'bars',{h:1.3}],[258.1,6.05,'bars',{h:1.3}],[264.2,6.05,'bars',{h:1.3}],[264.2,6.85,'bars',{h:1.3}],[263.4,6.85]],
 [[259.2,28.9,...leaf(2.9,1.2)],[263.4,28.9,...leaf(2.6,1)],[263.4,6.85]],[[266.98,29.9,...w(1.8,{col:SMOKE,cap:0x6b7077})],[270.6,29.9,...w(1.8,{col:SMOKE,cap:0x6b7077})],[270.6,28.4]],
 [[270.6,28.4,...leaf(1.9)],[270.1,27,...leaf(1.9)],[270.1,8.4,...leaf(1.9)],[271.2,7.3]],[[270.6,28.4,...side],[300.4,28.4,...side],[336.6,28.4]],[[293.1,28.4,...side],[293.1,19.3]],
 [[299.8,7.6,...w(1.9)],[300.4,7.6,...w(1.9)],[316.2,7.6,...w(1.7,{stone:1,col:0xe2ded4})],[326,7.6,'gate',{h:1.9,col:0xa87446,type:21,pier:WHITE}],[327.6,7.6,...w(1.7,{stone:1,col:0xe2ded4})],[336.6,7.7,...w(1.9)],[339,8.8,...w(1.9)],[340.4,8.8]],[[300.4,28.4,...side],[300.4,7.6]],[[316.2,28.4,...side],[316.2,7.6]],[[336.6,28.4,...side],[336.6,7.7]],
 [[350.4,8.9,...w(1.8)],[358.6,8,...w(1.8)],[366,7.6,'mesh',{h:1.6}],[374.4,7.6,'gate',{h:1.6,type:22,col:0x3f6a52}],[377.6,7.6,'mesh',{h:1.6}],[379.4,7.6,...w(1.1)],[385.6,7.6,...w(.9)],[385.6,12.6]],[[358.6,30.6,...side],[358.6,8]],[[336.6,28.4,...side],[358.6,30.6,...side],[405.4,30.6]],[[379.4,30.6,...side],[379.4,7.6]],
 [[403.6,9.8,...leaf(2,1.2)],[405.4,7.9,...leaf(2,1.2)],[407.6,7.9,...w(2)],[411.6,7.9,'gate',{h:2,col:0x45484a,type:6,pier:WHITE}],[416,7.9,...w(2)],[430,8]],[[405.4,7.9,...side],[405.4,42.6]],[[405.4,42.6,...side],[441,43,...side],[453.6,43]],[[430,8,...side],[430,42.9]],
 [[430,8,'bars',{h:1.7,foot:.5}],[436,8,'gate',{h:1.7,type:17,col:BLACK,pier:WHITE}],[438.4,8,'bars',{h:1.7,foot:.5}],[443,8.6,'gate',{h:1.9,type:17,col:BLACK,pier:WHITE}],[449,8.6,...w(1.9)],[453.6,8.6,...w(1.9)],[453.6,43]],[[441,43,...side],[441,8.3]],
].map(l=>K.electrify(l,ELECTRIC))
const POOLS=[[-28,-24.6,-22.6,-15.4],[137.6,147.4,-24.4,-19.4],[133.6,138,-12.4,-8.6,1],[182,186,-37.2,-29.6],[199.6,204,-20.2,-15.8],[212.9,215.4,-12,-7.6],[237.4,241.2,-31,-24.8],[309.6,314,-19.4,-15.4],[352,355.4,-15.6,-10.6],[-66,-60,12,20,1],[9.6,11.2,8.6,14],[69,75.4,24,30.4,1],[134,136.2,15,18.4,1],[300.6,304.6,24.6,26.6]]
// the drives, and what the pavements are made of: from the kerb to the wall, [from, to, wall, colour] for each side
const DRIVES=[[247.2,258.2,-8.6,COBBLE],[-.4,10.2,-14.4,COBBLE],[27.4,33,-10.8,TAR],[59.6,64.2,-11.8,COBBLE],[283,290.4,-9.4,TAR],[274.7,279.7,-8.4,COBBLE],[378.8,386.4,-10.9,COBBLE],[-41.6,-32.2,9,COBBLE],[-31,-20.6,9.4,BRICKS],[-20.4,-10.4,9.4,BRICKS],[33,39.2,6.8,COBBLE],[69.9,76.3,9.6,BRICKS],[76.5,81,9,BRICKS],[95.1,101.9,9,COBBLE],[104.3,111.1,9,COBBLE],[293,299.8,7.2,BRICKS],[340.4,350.4,8.8,COBBLE],[390.4,403.6,9.6,BRICKS],[443.2,449,16,BRICKS],[411.8,415.8,16,COBBLE]]
const PAVEMENT=[
 [-27,-12,-7.7,COBBLE],[-12,-.4,-7.7,TAR],[10.2,27.4,-7.4,COBBLE],[33,41,-7.4,TAR],[41,58,-9.3,COBBLE],[58,59.6,-7.3,COBBLE],[64.2,74,-7.3,TAR],[74,89.2,-7.2,TILE],[89.2,105,-7.2,COBBLE],[105,118.6,-7.1,COBBLE],
 [134,139.4,-7.3,VERGE],[139.4,150,-7.3,BRICKS],[150,165,-7.2,VERGE],[165,180.4,-7.1,BRICKS],[180.4,195.4,-7.3,COBBLE],[195.4,212.4,-6.4,TILE],[212.4,226.8,-6.4,TILE],[226.8,242.4,-6.8,COBBLE],[242.4,259.4,-6.7,COBBLE],[259.4,283,-8.3,VERGE],[290.4,304,-6.3,COBBLE],[304,321,-6,TILE],[321,342.6,-6.4,COBBLE],[342.6,356,-6.1,TILE],[356,378.8,-6.2,TILE],[386.4,396,-6.7,TILE],[396,409.6,-6.6,COBBLE],[409.6,430.8,-5.1,TILE],[430.8,453.6,-5.2,BRICKS],[453.6,475.6,-5.1,TILE],[475.6,490,-5,COBBLE],
 [-54,-41.6,5,TAR],[-10.4,-4,7.8,BRICKS],[9.4,33,5.5,COBBLE],[39.2,46,6.6,COBBLE],[46,58,5.6,TAR],[58,69.9,7,COBBLE],[81,95.1,5.6,COBBLE],[101.9,104.3,5.6,COBBLE],[111.1,118,5.6,COBBLE],
 [134.6,197,6.2,VERGE],[197,220.8,5.6,VERGE],[220.8,264.35,6.9,SETTS],[266.9,284.6,7.1,GRAVEL],[284.6,293.2,9.25,GRAVEL],[299.8,316,7.6,VERGE],[316,337,7.6,TILE],[350.4,358.6,8,VERGE],[358.6,379.4,7.6,VERGE],[379.4,390.4,7.6,BRICKS],[403.6,405.4,7.8,BRICKS],[405.4,411.8,7.9,COBBLE],[415.8,430,7.9,COBBLE],[430,443.2,8,VERGE],[449,453.6,8.6,BRICKS]]
const PATHS=[[134.6,194.1,3.7,5,TAR],[-9.8,-9,-13,-7.6,TILE],[150.4,151,-7.3,-5,TILE]] // tar down the middle of the long verge
const YARDS=[[134,150,-19,-12.4,BRICKS],[89.6,103.8,-14.2,-9,BRICKS],[269.4,270,28,30,TILE],[386,390.4,7.8,12.4,TILE],[62,69,21,24,TILE]]

// ---------------------------------------------------------------- what stands and grows in the street
// line and lettering on the left half of the road, and the sign on the left kerb. way 1 is up the street, -1 down it
function board(x,z,y,turn){ // the red octagon, facing the driver
 let ring=(r,col,k)=>{let m=new T.Mesh(new T.CircleGeometry(r,8,Math.PI/8),new T.MeshStandardMaterial({color:col,roughness:.6}));m.position.set(x-Math.sin(turn)*k,gnd(x,z)+y,z-Math.cos(turn)*k);m.rotation.y=turn+Math.PI;m.userData.still=true;m.geometry.userData.air=true;plaques.add(m);return m}
 ring(.39,0xf2f0ea,.05);ring(.36,0xb8251f,.056)
 let cv=document.createElement('canvas');cv.width=128;cv.height=64;let g=cv.getContext('2d');g.fillStyle='#f4f2ec';g.font='bold 50px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('STOP',64,34,122)
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(.6,.3),new T.MeshStandardMaterial({map:t,alphaTest:.4,roughness:.7}));m.position.set(x-Math.sin(turn)*.064,gnd(x,z)+y,z-Math.cos(turn)*.064);m.rotation.y=turn+Math.PI;m.userData.still=true;m.geometry.userData.air=true;plaques.add(m)
 let b=new T.Mesh(new T.CircleGeometry(.39,8,Math.PI/8),new T.MeshStandardMaterial({color:0x8f9392,roughness:.6}));b.position.set(x-Math.sin(turn)*.04,gnd(x,z)+y,z-Math.cos(turn)*.04);b.rotation.y=turn;b.userData.still=true;b.geometry.userData.air=true;plaques.add(b)}
CITY.ownStops=[...CITY.ownStops||[],at(119.4,mid(119.4)),at(132.6,mid(132.6))] // city/stops.js leaves these to us
function halt(d,way){
 let turn=ALONG+(way>0?0:Math.PI),left=way>0?-1:1,half=HALFWAY(d),wide=half-.35
 paintLine(...at(d,mid(d)+left*(wide/2+.15)),turn+Math.PI/2,wide,.3,PAINT);stopWord(...at(d-way*STOP.before,mid(d)+left*(half/2-.1)),turn)
 let [a,b]=at(d-way*.8,mid(d)+left*(half+.55));toppling('sign',a,b,()=>{pole(0x9a9d9b,a,1.2,b,.07,2.4,.07);furniture.push([a,b,a,b,.05,false]);board(a,b,2.3,turn)})}
const spike=(d,o,h,w)=>{let [x,z]=at(d,o),k=Math.hypot(1,1);for(let i=0;i<3;i++)shape(shrub,new T.Color(0x6f8f55),x,h*(.24+i*.26),z,w*(1.15-.28*i),h*.46,w*(1.15-.28*i),0,i*2.1+k);pole(0x6a5a48,x,.3,z,.12,.6,.12);furniture.push([x,z,x,z,.2,false])} // a cypress
const agave=(d,o,s=.8)=>{let [x,z]=at(d,o),k=hash(x,z);for(let i=0;i<2;i++)shape(shrub,new T.Color(0x9fb8a2).multiplyScalar(1.1),x,s*(.22+.1*i),z,s*(1.35-.3*i),s*.6,s*(1.35-.3*i),0,k*6+i)}
const balls=(d0,d1,o,n,s=.85)=>{for(let i=0;i<n;i++){let [x,z]=at(d0+(d1-d0)*(i+.5)/n,o);shape(shrub,new T.Color(0x7f9c55).multiplyScalar(1.2),x,s*.42,z,s,s*.95,s,0,i)}}
const pit=(d,o)=>{pave(d-.55,d+.55,o-.55,o+.55,0x5b4a38,.03)}
// what is drawn at each stretch of the street: [d, reach, what]
const VERGES=[
 [-60,18,()=>{bed(-54,-46,3.3,4.6,.5,DARK);bed(-64,-57.6,6.4,9,.8,LUSH);let [x,z]=at(-68,10);pole(0xb9c6c8,x,1.6,z,6.4,3.2,6.4);pole(WHITE,x,3.3,z,8,.35,8);furniture.push([x,z,x,z,3.2,false])}],
 [-22,16,()=>{bed(-26.6,-14,-10.4,-8.6,.8,LUSH);bed(-29.6,-27.4,-17,-10.6,.8,DARK);}],
 [6,12,()=>{bed(-5.4,-1,-7.6,-6.9,.45,LUSH);bed(12.6,18.4,6.2,6.9,.5,DARK)}],
 [36,14,()=>{bed(33.8,39,-10.2,-8.2,.7,LUSH);bed(28,39,-16.6,-11.4,1,DARK);bed(40.2,45,5.5,6.4,.6,LUSH);bed(33,39,-30,-20,1.4,DARK)}],
 [66,12,()=>{bed(66.8,73,-10.6,-8.7,.9,[...GREYLEAF,...LUSH]);bed(70.4,73,6.3,7.4,.6,LUSH);bed(74.8,76,6.2,8.4,.5,LUSH)}],
 [96,14,()=>{bed(90,103.6,-9.6,-7.8,1,DARK);bed(83,87.6,6.4,8.6,.9,DARK);bed(88.8,94.4,6.3,7.4,.5,LUSH);bed(111.8,117.4,6.4,7.8,.5,LUSH)}],
 [119,6,()=>halt(119.4,1)],[132,6,()=>halt(132.6,-1)],
 [150,20,()=>{bed(134.4,150,7,8.4,.7,LUSH);bed(154,168,7,9.4,.7,LUSH);bed(155,163.6,-11.4,-8.4,1.1,DARK);tufts([135,-6.4],[139,-6.4],.12,.4,LUSH,.9);tufts([152,-6.4],[164,-6.4],.12,.4,LUSH,1)}],
 [178,16,()=>{bed(171,188,7,8.6,.7,LUSH)}],
 [214,16,()=>{bed(219,226,-10.4,-7.4,1.2,DARK);bed(215.8,217.4,-12,-7.4,.9,LUSH)}],
 // a thicket on the grass, with wild bananas behind it, hides the house with the black roof
 [211.4,11,()=>{for(let [o,y,k,n] of [[5.5,.6,1.7,1],[5.7,1.9,2,1.2],[6.6,3,1.9,1.3],[7.6,3.3,1.8,1.6]])tufts([204.6,o],[217.8,o+.1],y,k,THICKET,n,o,.5);tufts([217.4,5.2],[219.9,5.5],.5,1.1,THICKET,.8)
  for(let [d,o,h,n] of [[206.8,8.6,5.2,4],[210.4,8.9,5.8,5],[213.6,8.7,5.4,5],[216.4,9,5,4]])CITY.wildBanana(...at(d,o),h,{stems:n,turn:-ALONG})}],
 [240,14,()=>{bed(238.8,241.8,-11.6,-7.8,.7,LUSH);bed(247.6,249,-12,-7.6,.7,LUSH)}],
 [270,16,()=>{bed(262.4,273.4,-7.8,-4.9,1,DARK);tufts([259.6,-7],[259.6,-5.2],.35,.8,DARK,.8);tufts([262,-5.6],[262.2,-7.2],.3,.7,LUSH,.7);tufts([262.4,-9],[281,-9],5.2,1,[...DARK,...LUSH],.8);tufts([262.6,-10.4],[281,-10.4],5.4,1.3,DARK,1.1);bed(271.8,274.8,8.4,18,.9,DARK);bed(267.4,270.4,7.9,9.4,1.6,DARK)
  for(let d of [271.1,274.3,277.4,279.9,283.8,287.3])pit(d,4.75)}],
 [298,16,()=>{bed(297.8,303.4,-9.8,-7.2,.9,DARK);bed(301,313.6,3.4,6.6,1.6,DARK)}],
 [313,14,()=>{bed(304.4,320,-9.6,-6.8,.7,[...GREYLEAF,...LUSH]);for(let i=0;i<9;i++)agave(305.4+i*1.7,-7.3-(i%2)*1.1,.9);bed(304.4,315,-14.6,-10.6,1,DARK)}],
 [328,12,()=>{for(let [d,o] of [[324.3,4.5],[329.3,4]]){oval(d,o,1.9,1.4,0x7d7466,.026);tufts([d-1.3,o-.8],[d+1.3,o-.8],.15,.5,[...GREYLEAF,...LUSH],.7);tufts([d-1.3,o+.8],[d+1.3,o+.8],.15,.5,LUSH,.7)}bed(334.4,337.8,4,6.4,1.4,DARK);bed(317.4,325,8.2,9.4,.5,LUSH)}],
 [356,16,()=>{bed(343.4,370,-9,-7,.8,LUSH);bed(343.4,349,-16,-10.4,1.2,DARK);bed(356.4,370,-15,-10.4,1,[...DARK,...LUSH]);bed(359.4,378.8,8.6,14,1.4,DARK);bed(359.4,364,3.9,6.8,1.1,DARK)}],
 [380,12,()=>{pave(371,378.2,-10.6,-7.1,0xd9d6cd,.02);balls(371.4,378,-8.2,5,.7);spike(372.4,-9.4,6.4,1.1);spike(375.2,-9.4,6.8,1.1);pave(388.2,395.6,-10,-7.1,0xd9d6cd,.02);balls(388.6,395.4,-8.4,6,1);bed(380,385,8.4,11.8,.9,LUSH)}],
 [420,16,()=>{bed(415.4,422.6,-8.8,-5.7,.6,LUSH);bed(406.4,411,8.8,14,1,DARK);bed(416.6,421.8,8.8,13,1,DARK)}],
 [440,14,()=>{bed(431.6,442.8,-8.6,-6,.9,DARK);bed(431,440,10,22,1.3,DARK);bed(431,435.4,4.4,7.2,.8,LUSH)}],
 [468,18,()=>{bed(455,470.6,-4.7,-4.2,.4,LUSH);bed(454.4,456,5,13,.9,DARK);for(let i=0;i<14;i++){let d=457+hash(i,4)*30,o=9+hash(5,i)*11;tufts([d,o],[d+.8,o],.15,.55,[0xe0dca0,0xc8cc88,0xd8d0a0],.6)}}],
]
// steel lamp posts, all on the mountain side
const LAMPS=[-22,25,69,94.6,140,166.2,196,227.4,[261.6,-4.9],290.6,320.8,357,396.2,427,454,476.2].map(d=>d.length?d:[d,kerb(d,-1)-.45])
const LEAVES=[0x9cb464,0x86a056,0xaabf72],FIG={leaf:[0x8fb064,0x7a9a54,0x9cb86e],low:.3,round:.8,bark:0x8d8274,twigs:2},MAGNOLIA={leaf:[0x6f9250,0x5f8146,0x86a65e],low:.28,bark:0xa8a294},SMALLTREE={leaf:LEAVES,low:.4,limbs:4,twigs:1},OLIVE={leaf:[0xe8e4b4,0xd0d2a0,0xf0ecc8],low:.36,round:.75,bark:0x6f6353,thin:1},QUIVER={leaf:GREYLEAF,low:.75,limbs:4,twigs:1,round:.6,bark:0xcbb58c}
const TREES9=[[-4,-5.9,{h:4.6,w:4.4,...FIG}],[11,-5.9,{h:3.6,w:3,...SMALLTREE}],[18.4,4.2,{h:9.4,w:7.6,...FIG,low:.46,lean:.6}],[21,-6,{h:5,w:5,...SMALLTREE}],[33.6,-6.1,{h:7,w:8,...FIG,leaf:GREYLEAF}],[50,-7.4,{h:12,w:13,...FIG,low:.46,lean:2.4,thick:.7}],[56,4.4,{h:12.6,w:12,...FIG,low:.5,lean:-.4,thick:.85}],[84.4,4.4,{h:10,w:9,...FIG,low:.48,thick:.6}],[90.4,-6.2,{h:7,w:7,...FIG}],[106.6,-6,{h:5,w:5.4,...FIG}],[116.6,4.4,{h:3.4,w:1.8,...SMALLTREE}],
 [128.8,-26,{h:6,w:6,leaf:[0xd8b0a8,0xc89c94],low:.35,twigs:2}],[153.6,3.2,{h:6.2,w:4.8,...FIG,low:.42,lean:1.5}],[163.6,3.2,{h:6,w:4.7,...FIG,low:.42,lean:1.4}],[173.4,3.2,{h:6.4,w:5,...FIG,low:.42,lean:1.6}],[191.8,8.7,{h:6.2,w:9,low:.44,limbs:6,twigs:1,thin:1,leaf:[0xb4c07c,0xd0b080,0xa6b46c],bark:0x8d8274}],[204.6,9.4,{h:6.6,w:6,...FIG}],[208.6,8.8,{h:6,w:5.6,...FIG}],[215,8.4,{h:5.6,w:5.4,...FIG}],[203.4,14.4,{h:7,w:6.4,...FIG}],[203.6,18.8,{h:6.6,w:5.6,...FIG}],[219.3,12.6,{h:4.8,w:3.4,...FIG}],[159,-9,{h:6,w:7,...FIG}],
 [220.6,-5,{h:4.4,w:3.2,bare:1,low:.35,bark:0xa89e92}],[247.8,-5.1,{h:4.6,w:4.6,...FIG}],[244.5,4.4,{h:4.8,w:5.2,...FIG,leaf:[0xc6cc7c,0xaeb868,0xd6d890]}],[253.5,4.5,{h:5.6,w:6,...FIG,...OLIVE}],[254.7,4.8,{h:5,w:5,...FIG,...OLIVE}],[260.6,10.4,{h:6.2,w:5,...FIG,leaf:GREYLEAF}],[264.3,-7,{h:8.8,w:6.6,...FIG,...MAGNOLIA}],[267.3,-6.9,{h:8.2,w:6.8,...FIG,...MAGNOLIA}],[238.6,33.9,{h:6.6,w:6.6,...FIG,leaf:LUSH}],[242.6,36.8,{h:8,w:8.4,...FIG}],[248,36.2,{h:7.4,w:7.6,...FIG}],[223.6,34.6,{h:4.8,w:4.8,...FIG,leaf:LUSH}],[219.4,36.6,{h:6,w:6,...FIG}],
 [306.4,5,{h:5.6,w:7.6,...FIG}],[361.4,6.2,{h:7,w:7,...FIG}],[366,10.4,{h:8,w:8,...FIG}],[371.4,9.4,{h:8,w:8,...FIG}],[376,16,{h:9,w:9,...FIG}],[389.4,-5,{h:10,w:11,...FIG,low:.46,lean:2.4,thick:.75}],[406.4,6.2,{h:5,w:4.4,...FIG}],[416.4,-4.1,{h:4.2,w:3.4,...SMALLTREE,lean:.8}],[424,-4.1,{h:4.4,w:3.4,...SMALLTREE,lean:.7}],[429.6,-4,{h:4.2,w:3.2,...SMALLTREE,lean:.8}],[417.4,6,{h:6,w:6,...FIG}],[433.4,6.2,{h:7,w:6.4,...FIG}],[439.6,6,{h:8,w:7.6,...FIG}],[452,5.6,{h:9.6,w:8,...FIG,low:.46}],[439,-7.6,{h:5.6,w:5.6,...FIG}],[434.6,-8,{h:5,w:5,...FIG}],[456,18,{h:9,w:9,...FIG}],
 [-60.6,4.6,{h:3.6,w:2.4,...QUIVER}],[-50.6,6.4,{h:3.4,w:2.2,...QUIVER}],[-30.2,4.2,{h:3.4,w:2.4,...QUIVER}],[239,-8.6,{h:3,w:1.7,...QUIVER}],[240.4,-9.2,{h:3.4,w:1.8,...QUIVER}],[241.4,-8.2,{h:2.8,w:1.6,...QUIVER}],[34.6,-25,{h:9,w:9,...FIG}],[28,-24,{h:8,w:8,...FIG}]]
// kind 1 is a feather palm, and with a width a fan palm: [d, o, kind, height, width]
const PALMS=[[-29.4,-12.4,1,7],[-26.2,-10.4,1,7.6],[-22.4,-10.2,1,6.8],[306,-7.6,1,6.4],[345.4,-11,1,6.6],[353.4,-8.2,1,6],[359,-8,1,6.8],[363.6,-11.8,1,6],[264.6,-27,1,6.4],[166,-28.4,1,7],[324.3,4.5,1,6.6],[329.3,4,1,7.2],[363.4,14,1,8],[369,20,1,8.4],[384,26.6,1,7],[434,14,1,7],[463.4,5.4,1,5.6],[474.6,10.4,1,6,1.2],[479.4,11.6,1,5,1.2],[484.4,10.4,1,6.4,1.2]]

// ---------------------------------------------------------------- the public footpaths
// Three lead off the road: steps down to Lincoln Road between two lawns, a long flight down to Park Avenue, and a lane up to
// Sedgemoor Road. The steps are made by city/stairs.js, once: a square hands over its tables anew every time it comes near.
const {bank,wall,blocks}=CITY.slopes(K),high=(d,o,h)=>K.level(d,o)+h,TERRACE=37.25 // the height of the gardens behind the wall at 262
let flights=null
const steps=()=>flights??={lincoln:CITY.stairs([at(195.3,20),at(195.3,9.5)],2.4,{rail:'middle',flights:[5,6,9]}),park:CITY.stairs([at(265.6,29.9),at(265.6,7.6)],2.4,{rail:'middle',flights:9}),
 lane:CITY.stairs([[...at(260.7,-7.5),TERRACE-4.55],[...at(260.7,-14.4),TERRACE]],1.5,{rail:'right',tread:.25}),middle:CITY.stairs([[...at(260.7,-14.4),TERRACE],[...at(260.7,-26.5),TERRACE+.3],at(260.75,-39)],1.5),
 upper:CITY.stairs([at(260.75,-39),at(260.75,-62)],1.9,{rail:'right'})}
const tree3=([d,o,h],limbs,crown,more)=>{let [x,z]=at(d,o),g=gnd(x,z)+(h||0),p=([a,b,y,t,...q])=>[...at(d+a,o+b),y+g,t,...q],turn=([x,z,y,...q])=>[x,y,z,...q];CITY.pepperTree(x,z,limbs.map(l=>l.map(q=>turn(p(q)))),{crown:crown.map(q=>turn(p(q))),...more})} // limbs and crown as [d, o, height, …] from the foot
// The steps to Lincoln Road. Walls of squared stone hold up the lawns, and pepper trees hang over them
const LAWNS=[[189.12,193.92,.9],[196.68,202.35,.68]] // from, to, and how high the wall in front is
function lincoln(){
 for(let [a,b,h] of LAWNS){let front=d=>high(d,20.2,h-.02),top=d=>high(d,8.6,.04)
  bank([a,b,8.6,20.08],(d,o)=>top(d)+(front(d)-top(d))*(o-8.6)/11.48,{sides:{'o+':false,'d-':a<190?false:undefined,'d+':a>195?false:undefined}})
  blocks([a,20.2],[b,20.2],h)}
 {let [x,z]=at(201.75,26.6);block(store('trim',x,z),x,z,gnd(x,z)-.2,.42,3.2,1.3,...K.toWorld(-1,0),C3(0xa39d92),8,.3,false)} // the step at the garden door
 let [x,z]=at(193.95,21);paintLine(x,z,ALONG+Math.PI/2,2,.08,0x2b2a28,.026)} // where the rain from the steps runs to the road
// The long flight to Park Avenue: a clipped hedge on one side, on the other a stony bank behind a dark wall
function park(){
 blocks([258.95,29.98],[264.2,29.98],.72,{t:.28,course:.18,cols:[0xbcae90,0xc6b99c,0xae9f82]})
 bank([258.95,264.2,29.2,29.86],d=>high(d,29.98,.66),{col:0x7a6a50,type:13,sides:{'d-':false,'o-':false,'o+':false}});tufts([259.2,29.55],[264,29.55],.85,.34,LUSH,.27)
 bank([267,270.3,20,29.78],(d,o)=>K.mix([high(d,20,.04)],[high(d,29.9,1.55)],(o-20)/9.78)[0],{col:0x968c7a,type:25,sides:{'d-':[0x9d968a,8],'o+':false,'d+':false}})
 for(let [o,k,y] of [[28.4,1.9,2],[26.4,2.4,2],[24,2.6,1.9],[21.6,2.6,1.7],[27.4,2.2,3.2],[24.6,2.4,3.3],[21.4,2.4,3.1]])tufts([268.4,o],[270.8,o],y,k,DARK,1.2)
 tufts([267.4,28.8],[267.4,21],1.15,.45,[...GREYLEAF,...LUSH],1.7)
 {let [x,z]=at(265.7,3.2);pave(262.1,263.1,2.95,3.6,0x2c2a28,.022);pave(266.9,267.02,3.05,8,BRICKS,.02);tufts([267.2,8],[268.6,20],.7,1.5,DARK,1.3)}
 let line=(d0,o0,d1,o1,col)=>{let [x,z]=at(d0,o0),[u,v]=at(d1,o1);paintLine((x+u)/2,(z+v)/2,Math.atan2(u-x,v-z),Math.hypot(u-x,v-z),.1,col,.02)}
 line(262.25,31.75,262.35,41,0xa8443a);line(262.3,31.75,268,31.75,0xd2a93a);line(262.6,44.5,263.3,66,0xd2a93a)}
// The lane to Sedgemoor Road, with the sign that says where it goes
function lane(){
 let {lane:up,middle}=steps(),way=o=>{let q=at(260.7,o),y=up.y(...q);return y===y?y:middle.y(...q)},climb=(d,o)=>o>-14.4?TERRACE+1.05-(o+14.4)/6.9*4.3:o>-26.5?TERRACE+1.05-(o+14.4)/12.1*.3:way(o)+1.05
 for(let [a,b] of [[-7.4,-14.4],[-14.4,-26.5],[-26.5,-30]])wall([259.62,a],[259.62,b],climb,{t:.34,col:0x9b968b,cap:0xa8a398})
 wall([261.72,-19.3],[261.72,B],(d,o)=>Math.max(way(o),high(d,o,0))+1.9,{col:WHITE})
 for(let i=0;i<5;i++)agave(259.68,-61-i*1.7,.34)}
// the sign at its foot that says where it goes
function sign(){let [x,z]=at(261.1,-4.7),cv=document.createElement('canvas');cv.width=256;cv.height=48;let g=cv.getContext('2d');g.fillStyle='#efede6';g.fillRect(0,0,256,48);g.fillStyle='#1c1c1a';g.font='bold 32px Arial';g.textBaseline='middle';g.fillText('SEDGEMOOR',8,26,190);g.fillRect(206,22,26,5);g.beginPath();g.moveTo(230,13);g.lineTo(248,24);g.lineTo(230,36);g.fill()
 toppling('sign',x,z,()=>{pole(0x9a9d9b,x,1.3,z,.06,2.6,.06);furniture.push([x,z,x,z,.05,false]);let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;let turn=ALONG-Math.PI/2
  for(let [shape,off,look] of [[new T.BoxGeometry(.98,.21,.024),0,{color:0x8f9392,roughness:.6}],[new T.PlaneGeometry(.95,.18),.016,{map,roughness:.7}]]){let m=new T.Mesh(shape,new T.MeshStandardMaterial(look));m.position.set(x+Math.sin(turn)*(off+.045),gnd(x,z)+2.45,z+Math.cos(turn)*(off+.045));m.rotation.y=turn;m.userData.still=true;m.geometry.userData.air=true;plaques.add(m)}})}
const PEPPERS=[
 // the big one leans from the pavement over the steps
 [[200.3,24],[[[0,0,0,.95],[-.5,-1,1.7,.6],[-2,-2.3,3.8,.4],[-2.6,-3.6,4.2,.27],[-3.5,-5.1,6.2,.15]],[[-.4,-.8,1.3,.56],[-.05,.3,3.9,.4],[.5,.8,5,.28],[1,1.5,6.5,.14]],[[-.45,-.9,1.6,.4],[-1,-1.4,3.7,.28],[-1.5,-.6,6,.14]],[[.1,.5,4,.26],[-1,2.4,5.2,.17],[-1.6,4,5.8,.09]]],[[-1.2,-1,5.4,9.6,2.6]]],
 [[192.7,14.6,.4],[[[0,0,0,.46],[0,.05,.7,.36],[-1,.7,2,.24],[-1.7,1.2,3.5,.12]],[[0,0,.6,.34],[.5,.6,2,.24],[.9,1.4,3.6,.12]],[[0,0,.6,.34],[.2,-.9,2.1,.24],[-.2,-1.7,3.9,.12]]],[[-.2,0,3,5.4,1.9]]],
 [[199.1,13.6,.35],[[[0,0,0,.62],[-.05,.05,.8,.46],[-1.1,.5,2.4,.3],[-1.9,1.2,4,.14]],[[0,0,.7,.4],[-.3,1,2.6,.28],[-.2,2.1,4.3,.13]],[[0,0,.7,.42],[.8,.3,2.4,.3],[1.7,.4,4.1,.14]],[[0,0,.7,.36],[.2,-1,2.5,.26],[-.3,-2,4.2,.13]]],[[0,.2,3.5,6.4,2.1]]],
]
// their leaves end above the heads of whoever walks on the steps, on the pavement and in the road
const headroom=(x,z)=>{let y=steps().lincoln.y(x,z),[d,o]=back(x,z);return y===y?y+2.3:d>193.4&&d<197.2&&o>8&&o<23||o>20.3?gnd(x,z)+2.35:-1e9}
const FOOTPATHS=[[[195.8,22],10,lincoln],[[265,26],17,park],[[272,38],9,()=>{bed(269.3,275,31,44.6,1.7,[...GREYLEAF,...DARK]);tufts([270.8,31.5],[272.4,44],2,1.9,[...GREYLEAF,...DARK],1.3)}],[[261,-5],3,sign],[[260.6,-26],21,lane],...PEPPERS.map(([p,limbs,crown])=>[p.slice(0,2),crown[0][3]/2,()=>tree3(p,limbs,crown,{clear:headroom})]),
 // where the way comes out on the road: bare sand on one side, where bushes and wild bananas grow, and grass on the other
 [[197,6],8,()=>{for(let [d,o,a,b] of [[200.6,4,3.4,1.1],[204.6,3.9,2.6,.9],[198.8,4.9,1.6,1.3],[207.6,3.8,1.9,.7]])oval(d,o,a,b,SOIL,.018);tufts([197.2,3.2],[208,3.2],.03,.13,LUSH,.7,3,.02)
  bed(197.7,202.6,5.9,8.8,1.7,DARK);bed(201.4,206.2,4.2,5.4,1.3,DARK);for(let [d,o,h,n] of [[200.4,7.6,4.6,4],[203.6,7.8,5.2,5],[206.4,7.2,4.4,4]])CITY.wildBanana(...at(d,o),h,{stems:n,turn:-ALONG})}]]
const WAYS=[[193.6,197,2.6,22.4],[264.1,267,2.6,31],[259.7,261.7,-71,-3]];K.keepOpen(...WAYS) // nothing else grows on a footpath
// the ground there: [d0, d1, o0, o1, what it is], or an outline. A later one lies over an earlier one
const OUTSIDE=[[188.95,202.4,5.1,20.3,VERGE],[188.95,202.5,20,31.6,TAR],[188.95,191.9,28.6,31,COBBLE],[193.7,196.9,19.8,20.4,TAR],[194.1,196.5,2.6,9.7,TAR],
 [[[191.7,36],[191.8,22.8],[192.05,22.25],[192.6,22.02],[198.3,22.02],[198.85,22.25],[199.1,22.8],[199,36]],ROAD],
 [257.4,270.6,7.9,29.9,VERGE],[[[257.4,29.9],[270.6,29.9],[269.4,60],[263.7,90.8],[263.5,90.8]],TAR],[[[256.9,31.6],[261.9,31.6],[262.2,41],[259.6,41]],COBBLE],[264.35,266.9,2.6,8.4,TAR],[264.1,267.1,29.6,30.4,TAR],
 [[[263.6,90.8],[261.75,32.2],[262,31.6],[262.5,31.35],[267.6,31.35],[268.1,31.6],[268.3,32.2],[270.35,88.8]],ROAD],
 [259.4,262.4,-8.6,-3,EARTH],[260,261.5,-8.6,-3,TAR],[259.3,262.1,-70.15,-39.5,TAR],[258.6,285.4,-70.15,-69.1,TAR]]
// the map rounds off the closed ends of side streets: here they are square, with a pavement. [where the map has a corner, where it is]
const ENDS=[[197.7,33.1,199,33.1],[197.5,22.1,199.1,23],[197.2,20.8,198.9,22.3],[196.4,19.6,198.2,22.02],[195.3,18.9,196.6,22.02],[194,18.7,195.4,22.02],[192.6,18.9,194.2,22.02],[191.4,19.7,192.6,22.02],[190.7,20.9,192,22.3],[190.5,22.2,191.8,23],[190.6,31,191.7,31],
 [264.6,30.5,268.3,32.2],[264.2,29.2,268.1,31.6],[263.3,28.2,267.6,31.35],[262.2,27.6,266.4,31.35],[260.7,27.4,265,31.35],[259.5,27.8,263.7,31.35],[258.4,28.7,262.5,31.35],[257.8,29.8,262,31.6],[257.7,31.2,261.75,32.2]]
const ended=(x,z)=>{let [d,o]=back(x,z),e=o>18&&o<34&&ENDS.find(([a,b])=>Math.hypot(a-d,b-o)<.2);return e?at(e[2],e[3]):null}
// in the table of streets the road is narrower above Berkley Road, and the closed streets end where they do
CITY.edits.push(()=>{
 let had=CITY.wayThrough;CITY.wayThrough=(x,z)=>{let [d,o]=back(x,z);return WAYS.some(r=>K.inRect(d,o,r))||had?.(x,z)} // and no garden wall is carried across one
 let R=CITY.areas.find(a=>a.name==='camps').R,find=n=>R.find(r=>r[0]===n)[2],road=R.find(r=>r[0]==='Strathmore Road'),cross=p=>p.findIndex(q=>Math.hypot(q[0]+432.6,q[1]-3589.6)<1),i=cross(road[2]),berkley=find('Berkley Road'),corner=at(124.6,mid(124.6))
 berkley[cross(berkley)]=corner;R.push([road[0],2*HALFWAY(200),[corner,...[134,300,480.7].map(d=>at(d,mid(d)))],...road.slice(3)]);road[2].splice(i,99,corner)
 find('Lincoln Road').splice(1,9,at(195.3,33),at(195.4,25.5));find('Park Avenue').splice(-1,1,at(265.05,35))})

// Park Avenue comes up to its closed end at a slightly other angle than the map has it. The garden walls beside it turn with it
function parkWall(w){
 let [x,z,r,...more]=w,[d,o]=back(x,z);if(o<30||o>92||Math.abs(d-267.4+.1*(93.5-o))>8||Math.abs(Math.sin(r)*.556-Math.cos(r)*.831)<.97)return w
 let end=k=>{let [d,o]=back(x+k*Math.sin(r),z+k*Math.cos(r));return at(d+.0604*(93.5-o),o)},[a,b]=end(-1),[u,v]=end(1)
 return [(a+u)/2,(b+v)/2,Math.atan2(u-a,v-b),...more]}

// ---------------------------------------------------------------- putting it into the squares of the map
const ZONES=[[-60,-30.4,3.4,29],[-31,.6,3.4,25],[-33,120,-39,-4.8],[-6.9,119.6,-39,-4.8],[7,33,3.4,31],[30,47.4,3.4,37.4],[47,82.6,3.4,43],[82,119.6,3.4,40.4],[131,260,-39,-4.4],[259,494,-39,-4],[132,189.4,3.6,30],[189,241,3.4,34.8],[241,259.4,3.4,42.4],[259,270,3.4,32.4],[270,336.8,3.4,28.8],[336,358.8,3.4,31],[358,405.6,3.6,31],[405,453.8,3.8,43.2],[453,492,3.8,20]]
for(let h of Object.values(HOUSES)){h.fine=F.fine;for(let v of h.wings)if(v.win===WIDE)v.dark=1} // big panes have thin dark frames
const zone=(d,o,m=0)=>ZONES.some(r=>K.inRect(d,o,r,m)),homes=Object.values(HOUSES),rows=[...homes.flatMap(h=>K.rows(h)),...K2.rows(ANGLED),...MODELLED.rows],solidWings=homes.flatMap(h=>h.wings.filter(w=>!w.y))
const inHouse=(d,o,m)=>solidWings.some(w=>K.inRect(d,o,w.r,m))||ANGLED.wings.some(w=>K2.inRect(...angledSpot(d,o),w.r,m))
K.basins(POOLS)
const mineOf=(d0,d1,wall,col)=>{let s=Math.sign(wall),out=[],n=Math.max(1,Math.round((d1-d0)/12));for(let i=0;i<n;i++){let a=d0+(d1-d0)*i/n,b=d0+(d1-d0)*(i+1)/n,k=kerb((a+b)/2,s)+s*.06;out.push([a,b,Math.min(k,wall),Math.max(k,wall),col])}return out} // a pavement follows the kerb
const FLOORS=[...DRIVES,...PAVEMENT].flatMap(p=>mineOf(...p)),LAID=[...FLOORS,...PATHS,...YARDS,...OUTSIDE] // the ground itself, a later one over an earlier one
const SURFACE=new Map([[ROAD,0],[BRICKS,2],[TILE,3],[TAR,4],[COBBLE,5],[VERGE,7],[EARTH,8],[GRAVEL,30],[SETTS,29]]),outline=p=>typeof p[0]==='number'?[[p[0],p[2]],[p[1],p[2]],[p[1],p[3]],[p[0],p[3]]]:p[0],GROUNDS=[...LAID.map(p=>[outline(p).map(q=>at(...q)),SURFACE.get(p.at(-1))]),...MODELLED.grounds]
const DRIVEWAYS=[...DRIVES.flatMap(p=>mineOf(...p)),...homes.flatMap(h=>h.wings.filter(w=>!w.y).flatMap(w=>(w.doors||[]).filter(k=>k[2]>2.4&&(k[0]===L||k[0]===R)).map(([n,m,wide])=>n===L?[m-wide/2,m+wide/2,w.r[3],Math.max(w.r[3],-3.4)]:[m-wide/2,m+wide/2,Math.min(w.r[2],3),w.r[2]])))]
const PARTS=[...POOLS.map(p=>[[(p[0]+p[1])/2,(p[2]+p[3])/2],6,()=>pool(p)]),...LINES.flatMap(l=>K.parts(l)),...FOOTPATHS,...VERGES.map(([d,r,fn])=>[[d,mid(d)],r,fn]),...TREES9.map(([d,o,k])=>[[d,o],k.w/2,()=>K.tree(d,o,k)]),
 ...MODELLED.parts,...LAMPS.map(([d,o])=>[[d,o],3,()=>{let [x,z]=at(d,o);lampPost(x,z,Math.atan2(-U[1],U[0]),7.4,1.5)}])]
K.keepOpen(...DRIVEWAYS,...MODELLED.open,...LINES.flatMap(l=>K.gateways(l)),...homes.flatMap(h=>K.doorways(h)))
// what else a wall may end at: those beside the lane, the garden wall at its upper end, and the kerb of the long steps
const BESIDE=[[259.4,259.8,-30,-7.4],[261.6,261.9,B,-19.3],[258.2,258.6,-70,-69.6],[264.1,267.1,7.6,30],...MODELLED.plots].map(r=>({r}))
CITY.plotted??={}
CITY.plotted['Strathmore Road']={loose:()=>K.loose(LINES,[...homes.map(h=>h.wings.filter(w=>!w.y)),BESIDE]),at:(d,o)=>at(d,o+mid(d)),lanes:[-1.6,1.6],length:480} // for tools/check_walls.js

// every edge that the map draws along the road, 3.5 m from its middle there, moves to where the kerb is
const NARROW=[-21,481]
function squeeze(x,z){let [d,o]=back(x,z),e=o-mid(d);return d>NARROW[0]&&d<NARROW[1]&&Math.abs(e)>2.4&&Math.abs(e)<4.9?at(d,mid(d)+Math.sign(e)*HALFWAY(d)):null}
function narrow(data){
 data.ground=data.ground.map(g=>{if(!g)return g;let v=g[0],out=null;for(let i=0;i<v.length;i+=2){let q=squeeze(v[i]/10,v[i+1]/10);if(q){out??=[...v];out[i]=q[0]*10;out[i+1]=q[1]*10}}return out?[out,...g.slice(1)]:g})
 data.curbs=(data.curbs||[]).map(l=>l.map(p=>squeeze(p[0],p[1])||ended(p[0],p[1])||p))}
// the ground behind the walls is mapped as bare earth: here it is lawn
function grass({ground}){let [v,t]=ground[8],[w,u]=ground[7],keep=[];w=[...w];u=[...u];for(let i=0;i<t.length;i+=3){let p=[0,1,2].map(k=>[v[2*t[i+k]],v[2*t[i+k]+1]]),[d,o]=back((p[0][0]+p[1][0]+p[2][0])/30,(p[0][1]+p[1][1]+p[2][1])/30)
 if(d>-45&&d<453&&o>-60&&o<45)for(let q of p){u.push(w.length/2);w.push(...q)}else keep.push(t[i],t[i+1],t[i+2])}ground[7]=[w,u];ground[8]=[v,keep]}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='camps'||data.strathmore)return
 // the streets round it are still as the map has them, but the houses that look down on it are no blocks of flats
 let middle=p=>back(p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length)
 data.B=data.B.map(b=>{if(b[0]<4||b[1]>900||b[3])return b;let [d,o]=middle(b[2]);return d>-60&&d<700&&o>-420&&o<110?Object.assign([3,...b.slice(1)],b.podium&&{podium:b.podium}):b})
 let x0=i*500,z0=j*500,mine=(x,z)=>x>=x0&&x<x0+500&&z>=z0&&z<z0+500
 if(![-60,-20,0,60,120,240,360,480].some(d=>[-30,0,30].some(o=>mine(...at(d,o)))))return
 data.strathmore=true
 data.B=data.B.filter(b=>!zone(...middle(b[2])))
 for(let b of rows){let xs=b[2].map(q=>q[0]),zs=b[2].map(q=>q[1]);if(mine((Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2))data.B.push(Object.assign([...b],{paint:b.paint,draw:b.draw},b.carWalls&&{carWalls:b.carWalls,reach:b.reach}))}
 data.walls=(data.walls||[]).filter(r=>{let [d,o]=back(r[0],r[1]);return !zone(d,o,2.5)&&!(d>258.8&&d<286&&Math.abs(o+67.1)<.8)}).map(parkWall) // nor across the lane
 narrow(data);grass(data);CITY.lay(data,GROUNDS,[x0,z0,x0+500,z0+500])
 let near=(r,m)=>{let [d,o]=back(r[0],r[1]);return d>-34&&d<490&&Math.abs(o-mid(d))<m&&!(d>119.5&&d<131)}
 data.local=[...(data.local||[]),...Object.values(steps()).flatMap(w=>w.local).filter(r=>mine(r[0],r[1]))]
 data.lamps=(data.lamps||[]).filter(r=>!near(r,8)).map(r=>{let [d,o]=back(r[0],r[1]);return Math.hypot(d-198.2,o-24.3)<1?[...at(199.55,37.6),r[2]]:r}) // that one stands further down Lincoln Road
 if(mine(...at(270.2,30.4)))data.lamps.push([...at(270.2,30.4),Math.atan2(-U[1],U[0])])
 data.cars=(data.cars||[]).map(r=>{let [d,o]=back(r[0],r[1]);return d>259&&d<264&&o>40&&o<82?[...at(267.15+.035*(o-31),o),r[2]]:r}) // they park on the other side of Park Avenue
 data.cars=data.cars.filter(r=>{let [d,o]=back(r[0],r[1]);return !DRIVEWAYS.some(p=>p[2]*o>0&&Math.abs(o)<8&&d>p[0]-2.8&&d<p[1]+2.8)&&!TREES9.some(t=>Math.hypot(t[0]-d,t[1]-o)<2)})
 data.trees=(data.trees||[]).filter(r=>{let [d,o]=back(r[0],r[1]);return !near(r,11)&&!inHouse(d,o,1.4)&&!POOLS.some(p=>K.inRect(d,o,p,1))&&K.clearOf(d,o,.6)&&!(d>189&&d<202.6&&o>2&&o<32)&&!(d>258.6&&d<262.8&&o<-3&&o>-72)&&!(d>258&&d<271&&o>5&&o<34)&&!(d>217&&d<240&&o>30&&o<39)&&!MODELLED.plots.some(r=>K.inRect(d,o,r,1.5))&&![...TREES9,...PALMS].some(t=>Math.hypot(t[0]-d,t[1]-o)<3)})
 for(let [d,o,...more] of PALMS){let q=at(d,o);if(mine(...q))data.trees.push([...q,...more])}
 for(let [d,o,k] of TREES9){let q=at(d,o);if(!k.bare&&k.h>4&&mine(...q))(data.woods??=[]).push([...q,0,k.h,k.w])} // how they look from further off
 data.local=[...(data.local||[]),...PARTS.map(([p,r,fn])=>[...at(...p),r+3,fn]).filter(r=>mine(r[0],r[1]))]})
}
