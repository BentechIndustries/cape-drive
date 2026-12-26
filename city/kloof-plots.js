'use strict'
// What stands beside the fronts of Kloof Street and was built by hand: the white church, the school of 1926 behind its brick
// wall, the garden walls, fences and hedges with their gates, trees, yards and what stands in them. Places are [s, d] as in
// city/kloof.js: metres uphill from Buitensingel, and metres to the right of the street's line, below zero on the left.
// Measured on the outlines of the map and by eye; street pictures and pictures from above were only looked at.
if(CITY.kloof){
const st=CITY.kloof,{WHITE,drum,bench}=CITY.fronts,BLACK=0x232528,GREY=0x9aa2a0,M=CITY.mason
const frame=s=>{let [x,z]=st.spot(s,0),[u,v]=st.spot(s+1,0);return CITY.kit([x,z],[u-x,v-z],{sparse:1})} // a plot kit that counts from this place on the street
const lancet=(K,d,o,n,y,w,h,more)=>{let [x,z]=K.at(d,o),[nx,nz]=K.toWorld(...n);M.level(gnd(...K.at(0,o)));M.opening(x,z,y,w,h,nx,nz,0xf7f6f2,{round:'point',nxw:2,nyw:4,bar:0x8d9094,rim:.14,...more})}

// ---------------------------------------------------------------- buildings that the map does not have, by their corners
// The lists in city/kloof.js dress them.
const round=(s,d,r,from,to)=>Array.from({length:9},(_,i)=>{let a=(from+(to-from)*i/8)*Math.PI/180;return [s+r*Math.cos(a),d-r*Math.sin(a)]})
const NEW=[[[289,-9.1],[298.4,-9.3],[298.4,-16.4],[289.2,-15.9]],[[298.4,-9.6],[308.6,-9.9],[308.8,-20.2],[298.4,-19.6]], // the pub under the plane trees
 [[771.9,-5.1],[775.6,-5],[775.6,-7.8],[771.9,-7.8]], // the porch of the old warehouse
 [[773.9,9.2],[782.3,9],[782.3,12.4],[773.9,12.8]],[[782.4,8.2],[789.8,8.2],[789.8,12.8],[782.4,12.4]], // two restaurants at Nicol Street,
 [...round(778.5,22.9,9.9,3,112),[774.4,25]],[[774.4,25.2],[784,25.2],[773.1,62.8],[766.5,60.5]], // the round one behind them and the flats
 [[976.4,8.2],[986.2,8.2],[986.2,13.2],[976.4,13.2]],[[1260.4,10.4],[1267.2,10.6],[1267.2,15],[1260.4,15]]] // the dress shop, and two garages
const HOUSES=[
 [frame(338),K=>{ // the little white church with its porch, 1890s Gothic
  let rows=K.rows({wings:[{r:[-4,6,-33.6,-13.6],h:4.4,f:1,roof:'gable',run:'o',pitch:1.02,over:.3,col:0x74777b,wall:0xf0efeb,win:0},{r:[-1.3,3.3,-13.8,-11.1],h:3,f:1,roof:'gable',run:'o',pitch:1.1,over:.25,col:0x74777b,wall:0xf0efeb,win:0},
   {r:[-3.9,-1.2,-13.8,-11.7],h:2.5,f:1,roof:'lean',to:['o-'],pitch:.5,over:.2,col:0x74777b,wall:0xf0efeb,win:0}]}),draw=rows[0].draw
  rows[0].draw=()=>{draw();for(let i=0;i<5;i++)for(let e of [-1,1])lancet(K,e<0?-4:6,-16.2-i*3.9,[e,0],1.3,.75,2.1);lancet(K,1,-13.6,[0,1],5.4,.7,1.7);lancet(K,-2.5,-11.7,[0,1],1,.6,1.3);lancet(K,1,-11.1,[0,1],.05,1.5,2.5,{glass:false,dark:0x2a211c,rim:.2})
   let [x,z]=K.at(1,-23.6),y=gnd(...K.at(1,-13));M.level(y);M.turned('trim',x,z,[[.42,9],[.42,10.6],[.6,10.6],[.6,10.75],[.03,11.9]],6,0x8d9094)}
  return rows}],
 [frame(318),K=>K.rows({wings:[{r:[-9,8.8,-40,-20.6],h:5.7,f:2,roof:'gable',run:'o',pitch:.36,over:.5,col:0xb9ae99,wall:0xe6dcc0,win:[3.6,.45,.9,2.1]},{r:[-13.4,13,-57,-40],h:3.6,f:1,roof:'flat',wall:0xd9cfb4,win:[3.2,.4,.9,2.2]},{r:[-8.8,6.4,-20.4,-15.6],h:2.9,roof:'flat',post:1,col:0x3a3d40}]})],
 // the rooms on the roof of the Junction: a white pyramid at the corner and two grey gables further up
 [frame(717.6),K=>K.rows({wings:[{r:[-3.2,3.4,-18.2,-11.6],h:9.7,f:3,roof:'hip',pitch:.6,over:.5,col:0xf3f3f1,wall:0xdfe0e0,win:[2.2,.8,.5,2.7]}]})],
 [frame(757),K=>K.rows({wings:[[-5.6,-.8],[4.6,9.4]].map(([a,b])=>({r:[a,b,-14.6,-9],h:12.9,f:4,roof:'gable',run:'o',pitch:.6,over:.35,col:0x8f9599,wall:0x9da1a4,win:[1.6,.8,.5,2.5]}))})],
 // The school, in a frame of its own: metres along its front from Camp Street, and out towards Kloof Street. Two storeys on a
 // cellar under red tiles, a strip of tiles between them, and tall dark windows with short shutters.
 [CITY.kit([2166.8,1900.4],[-.59926,.80055],{sparse:1}),K=>{
  const wall=0xe6dcc3,col=0xa8553f,win=[2.1,.46,1,2.95],hip={h:8.6,f:2,roof:'hip',pitch:.5,over:.9,col,wall,win,dark:1},BROWN=0x4a3226
  let cellar=Array.from({length:8},(_,i)=>['o+',1.2+i*4.2,2.1+i*4.2,-1.5,-.85,0x2b2622,13]),lean=(a,b)=>({r:[a,b,0,.9],y:4.02,h:.1,roof:'lean',to:['o-'],pitch:.5,over:.12,col,wall,win:0})
  let main=K.rows({stand:[46,1],wings:[{r:[0,65.1,-11.5,0],...hip,wins:{'d-':0,'d+':0},skins:cellar},{r:[38.2,45,-1.2,.45],h:9.2,f:2,roof:'flat',wall:0xf1ece0,win:0,doors:[['o+',41.6,2.3,3.2,BROWN,7]],skins:[['o+',40.4,42.8,5.2,7.7,BROWN,4]],decks:[['o+',38.6,44.6,4.35,1.3,'bars',0xf1ece0]]},
   lean(.3,38),lean(45.2,64.8),{r:[0,12.8,-42.2,-11.5],...hip},{r:[29.5,38,-28.3,-11.5],...hip},{r:[56.4,65.1,-28.3,-11.5],...hip},{r:[12.8,65.1,-42.2,-28.3],...hip}]})
  let low={h:4,f:1,roof:'hip',pitch:.5,over:.8,col,wall,win:[2.3,.46,.95,2.7],dark:1}
  let wing=K.rows({wings:[{r:[65.3,77,-26,.1],...low},{r:[77,88.6,-26,-14.1],...low},{r:[88.6,101.3,-26,-5],...low},{r:[101.3,105.8,-26,-12.6],...low},{r:[65.3,105.8,-42.1,-26],...low}]})
  // a long shed and a store between the front and the wall along the street
  let sheds=[[[8.6,26.4,4.8,10.4],2.7,.2,0x8f979a,0xa3a7a6],[[32.4,37.4,3.4,6.8],2.5,.2,0xb9a98a,0xd9d0b8]].flatMap(([r,h,pitch,col,wall])=>K.rows({wings:[{r,h,f:1,roof:'gable',run:'d',pitch,over:.2,col,wall,win:0}]}))
  let draw=main[0].draw;main[0].draw=()=>{draw() // the shutters, where the shader has the windows of the two halves of the front
   let [nx,nz]=K.toWorld(0,1),y0=gnd(...K.at(46,1))+.06
   for(let [a,b,n] of [[0,38.1,18],[45.1,65.1,10]])for(let i=0;i<n;i++)for(let k of [-1,1])for(let f of [0,1]){let w=(b-a)/n,[x,z]=K.at(a+(i+.5)*w+k*(w*.23+.24),.05);block(store('trim',x,z),x,z,y0+f*4.3+1,.85,.36,.06,nx,nz,C3(BROWN),13,.3)}}
  return [...main,...wing,...sheds]}]]

// ---------------------------------------------------------------- walls, fences and hedges
// Each goes from a building to a building or all the way round, with the gates people get in by: [s, d, kind, options] as in
// city/plots.js.
const rail=(h,foot,wall,more)=>['bars',{h,foot,wall,col:BLACK,piers:5,...more}],gate=(h,more)=>['gate',{type:17,h,col:BLACK,...more}],wall=(h,col,more)=>['wall',{h,col,...more}]
const palisade=(h,col=GREY)=>['bars',{h,col,piers:3}],boards=(h,col)=>['fence',{h,col,type:6}],panel=(h,col=0xb3ad9f)=>['panel',{h,col}]
const TIMBER=rail(2,1.2,0x7d4a35,{brick:1,col:0x7a6a58,piers:4}),LOWWHITE=rail(1.2,.45,WHITE,{col:0xf6f5f1,piers:2.6}),STONE=rail(1.45,.6,0x8b8a86,{piers:4.6}),PARK=palisade(1.8,0x2f6b45)
const LINES=[
 // --- left-hand side: the car park beside the flats with the McDonald's
 [[58.9,-7.4,...wall(2.2,0x232527,{cap:0x1b1c1e})],[59,-6.4,...wall(2.2,0x232527,{cap:0x1b1c1e})],[65.4,-6.4,...gate(2.1,{pier:0x232527})],[70.2,-6.4,...rail(2.2,.75,0xb9b1a2)],[92,-6.6,...rail(2.2,.75,0xb9b1a2)],[92.1,-9.3]],
 // number 39 and the cream house below it, with one yard between them
 [[114.2,-9.5,...rail(1.7,.9,0xf0efeb)],[114.6,-6.5,...rail(1.7,.9,0xf0efeb)],[126,-6.5,...gate(1.6,{pier:0xf0efeb})],[128,-6.5,...rail(1.7,.9,0xf0efeb)],[132.6,-6.5,...gate(1.9,{pier:0xf0efeb})],[142.6,-6.5,...rail(1.7,.9,0xf0efeb)],[148.1,-6.6]],
 // the flats at Dorman Street: a banded wall with bushes on it
 [[180.7,-7.4,...wall(1.5,0xe9e8e4,{top:.5,wide:.7})],[184.6,-6.8,...gate(1.9,{pier:0x9a9da2,type:6})],[187,-6.8,...wall(1.6,0xe9e8e4,{top:.5,wide:.7})],[203.6,-6.9,...wall(1.6,0xe9e8e4)],[204.3,-9.8,...wall(1.6,0xe9e8e4)],[204.2,-17.6]],
 // the twin houses at Wilkinson Street, number 85 with its hedge, the cottage and number 89
 [[462.4,-10.4,...wall(1.2,WHITE)],[462.7,-7.7,...wall(1.2,WHITE,{piers:3.4})],[468.5,-7.7,...gate(1.2,{pier:WHITE})],[469.9,-7.7,...wall(1.2,WHITE,{piers:3.4})],[478,-7.7,...wall(1.2,WHITE)],[479,-9.4,...wall(1.4,WHITE,{piers:4})],[478.7,-24,...wall(1.4,WHITE)],[477.4,-24.4]],
 [[487.2,-12,...wall(1,0x4a4c50)],[487.3,-7.7,...wall(1,0x4a4c50,{top:.9,wide:.6})],[494.3,-7.7,...gate(1.9,{type:6,col:0x8f9498,pier:0x4a4c50})],[496.4,-7.7,...wall(1,0x4a4c50,{top:.9,wide:.6})],[504.4,-7.6]],
 [[513.1,-7.5,...gate(1.2,{col:0xf3f2ee,pier:WHITE})],[516.4,-7.5,...wall(1.2,WHITE,{piers:4.8})],[526,-7.5,...gate(1.3,{col:0xf3f2ee,pier:WHITE})],[529.6,-7.5,...wall(1.2,WHITE)],[532.6,-7.5]],
 // the white pillars at the drive of the Mount Nelson, and number 97 beyond it
 [[558.9,-8.3,...rail(1.7,.5,WHITE,{col:0xf6f5f1,piers:2.7})],[567.7,-8.3,...rail(1.7,.5,WHITE,{col:0xf6f5f1,piers:2.9})],[567.9,-14.2]],
 [[580.2,-12.4,...rail(1.5,.3,0xc3ad8c)],[577.6,-10.4,...rail(1.5,.3,0xc3ad8c)],[577.7,-7.6,...rail(1.5,.3,0xc3ad8c)],[585,-7.6,...gate(1.6,{pier:0xc3ad8c})],[587.6,-7.6,...rail(1.5,.3,0xc3ad8c)],[602.3,-7.6]],
 [[639.8,-24.5,...boards(1.7,0x6b5a48)],[639.4,-8.8,...boards(1.7,0x6b5a48)],[645.7,-8.8,...boards(1.7,0x6b5a48)],[645.7,-14,...gate(1.6,{type:6,col:0x6b5a48})],[645.7,-15.6,...boards(1.7,0x6b5a48)],[645.7,-22.7]], // a cafe garden
 // the cottages from number 139: dark iron under a creeper, granite in front of the oyster bar, dark iron again
 [[967.5,-11.5,...rail(1.5,.5,0x3a3b3f)],[967.3,-6.8,...rail(1.5,.5,0x3a3b3f,{ivy:1.55})],[972.6,-6.8,...gate(1.5,{pier:0x3a3b3f})],[974,-6.8,...rail(1.5,.5,0x3a3b3f,{ivy:1.55})],[980.8,-6.8,...STONE],[984.8,-6.8,...gate(1.4,{pier:0x8b8a86})],[986.2,-6.8,...STONE],[999.5,-6.8,...rail(1.5,.5,0x5a534b,{stone:1})],[1003.4,-6.8,...gate(1.4,{pier:0x5a534b})],[1004.8,-6.8,...rail(1.5,.5,0x5a534b,{stone:1})],[1008.7,-6.8,...rail(1.5,.5,0x5a534b)],[1008.7,-8.2]],
 // the car park beside the flats, and the tall palisade round to Kotze Street
 [[1099.3,-7.6,...wall(1.6,0x9a9c9e)],[1099.6,-6.7,...wall(1.6,0x9a9c9e)],[1101.6,-6.7,...gate(2,{pier:0x9a9c9e})],[1106.2,-6.7,...wall(1.6,0x9a9c9e)],[1110.8,-6.7,...palisade(2.2)],[1117.8,-7.4,...palisade(2.2)],[1120.8,-10.6,...palisade(2.2)],[1121.4,-18.7]],
 // from Kotze Street to Maple Avenue: concrete panels, a palisade gate, white pillars under bougainvillea
 [[1139.2,-9,...panel(1.7)],[1139.6,-7.6,...panel(1.7)],[1155,-7.6,...gate(2,{col:GREY,pier:WHITE})],[1160.4,-7.6,...rail(1.9,.3,WHITE,{piers:4.6,ivy:1.75})],[1182.2,-7.8,...rail(1.9,.3,WHITE,{piers:4.6,ivy:1.75})],[1185.2,-10.4,...rail(1.9,.3,WHITE,{piers:4.6})],[1185.4,-21.6]],
 // from Maple Avenue: dark boards with palms behind them, a clipped hedge, a black gate
 [[1208.2,-22.6,...boards(1.9,0x33353a)],[1204,-17.8,...boards(1.9,0x33353a)],[1200.4,-12.4,...boards(1.9,0x33353a)],[1199.6,-8.4,...boards(1.9,0x33353a)],[1200.6,-7.7,...boards(1.9,0x33353a)],[1216.4,-7.5,'hedge',{h:1.8,t:.9}],[1224.2,-7.6,...gate(2,{type:6,col:0x2b2622,pier:0x33353a})],[1227.6,-8.8]],
 [[1234.9,-8.7,...gate(2.1,{type:6,col:0x26282b,pier:0x7d4a35,brick:1})],[1240.2,-7.4,...panel(1.6)],[1262,-7.5,...panel(1.6)],[1296,-7.4,...panel(1.6)],[1298.4,-9.8,...panel(1.6)],[1298,-27,...panel(1.6)],[1296.8,-27.4]],
 // the corner house between Ivanhoe Street and Hof Street
 [[1317.8,-17.4,...wall(1.6,WHITE)],[1313.4,-17.4,...wall(1.6,WHITE,{piers:4})],[1313.2,-9.6,...wall(1.6,WHITE)],[1314.8,-7.5,...wall(1.6,WHITE)],[1315.8,-7.5,...gate(1.8,{type:6,col:0x6b4a2e,pier:WHITE})],[1319.2,-7.5,...wall(1.6,0xe3e4e4,{piers:4.2})],[1326,-7.6,...wall(1.6,0xe3e4e4,{piers:4.2})],[1331.6,-8.3,...boards(1.9,0x2b2622)],[1335.8,-10.8,...boards(1.9,0x2b2622)],[1338.2,-15,...boards(1.9,0x2b2622)],[1338,-24,...boards(1.9,0x2b2622)],[1335.1,-24.3]],
 // --- right-hand side: the drive between the bar and the old villa
 [[125.7,8.8,...gate(2.6,{pier:0x26272a})],[128.8,8.8,...gate(2.6)],[131.9,8.8,...wall(2.6,0x26272a)],[132,10.4]],
 // plum plaster with a hedge behind it, between the supermarket and the old school
 [[176.6,11.8,...wall(1,0x6f5f68)],[176.7,9.9,...wall(1,0x6f5f68,{top:1.9,wide:.8})],[185.4,9.9,...gate(2.4,{pier:0x6f5f68})],[189.6,9.9,...wall(1,0x6f5f68,{top:1.9,wide:.8})],[197.4,9.9]],
 // the churchyard at Eaton Road
 [[572.1,9.6,...wall(1.35,0xf0eeea,{cap:0x8a4b35})],[577.4,8.3,...wall(1.35,0xf0eeea,{cap:0x8a4b35,piers:6})],[589,8.1,...gate(1.7,{pier:0xf0eeea})],[592.4,8.1,...wall(1.35,0xf0eeea,{cap:0x8a4b35,piers:6})],[602.4,8.4,...wall(1.35,0xf0eeea,{cap:0x8a4b35})],[605.3,10.8,...wall(1.35,0xf0eeea,{cap:0x8a4b35})],[605.7,17.7]],
 // the tall flats: brick with timber above it
 [[634.2,28.4,...TIMBER],[619.4,28.4,...TIMBER],[619.2,10.8,...TIMBER],[621.4,8.1,...TIMBER],[639.6,8.1,...gate(2,{pier:0x7d4a35,brick:1})],[644.4,8.1,...TIMBER],[673.9,8.1]],
 // the steakhouse at Upper Union Street, and round to King Street with reeds above the wall
 [[708.8,24,...wall(1.3,0x3f4347)],[699.4,17.6,...wall(1.3,0x3f4347,{piers:4})],[698.8,9.2,...wall(1.3,0x3f4347)],[700.8,6.8,...wall(1.3,0x3f4347)],[702.2,6.6,...gate(1.4,{pier:0x3f4347})],[703.8,6.4,...wall(1.3,0x3f4347)],[705.2,6.5]],
 [[716.7,7,...wall(1.4,0x45494e,{piers:4})],[724.6,7.2,...wall(1.4,0x45494e)],[725.4,8.6,...gate(1.5,{pier:0x45494e})],[725.4,10.2,...wall(1.4,0x45494e)],[725.4,12.9]],
 [[716.9,7.2,'fence',{h:2.4,col:0xa58f63,type:6}],[724.4,7.4]],
 // the guest house: white pillars, lace iron and flowers; then from the glass room to the dry cleaner in one line
 [[841,9.6,...LOWWHITE],[841.6,7.3,...LOWWHITE],[846.4,7.3,...gate(1.4,{col:0xf6f5f1,pier:WHITE})],[848,7.3,...LOWWHITE],[854.3,7.3,...LOWWHITE],[854.4,9.2]],
 [[859.8,10.4,...wall(.95,0x2b2d30)],[859.9,7.5,...wall(.95,0x2b2d30)],[862.2,7.5,...gate(1.1)],[863.6,7.5,...wall(.95,0x2b2d30)],[866.6,7.4,...rail(1.2,.65,0xd9a441,{col:0x2f63a3,piers:2.4})],[871.4,7.4,...gate(1.2,{col:0x2f63a3,pier:0xd9a441})],[872.9,7.4,...rail(1.2,.65,0xd9a441,{col:0x2f63a3,piers:2.4})],[877.7,7.4,...wall(.8,WHITE)],[883.2,7.4,...gate(1.1,{col:0xf6f5f1,pier:WHITE})],[884.8,7.4,...wall(.8,WHITE)],[890.1,7.6]],
 // the yard beside the Black Sheep: white lace between short posts, and the drive
 [[964.7,7.8,...rail(1,.12,0xe6dcc0,{col:0xf6f5f1,piers:1.7})],[970.6,7.9,...gate(1.1,{col:0xf6f5f1,pier:0xe6dcc0})],[976.4,8.4]],
 // the round wall of the cafe at Malan Street, with a hedge on it along Kloof Street
 [[1000.4,15.4,...wall(1.7,WHITE)],[998.3,12.8,...wall(1.7,WHITE)],[998.5,9.8,...wall(1.7,WHITE)],[1000.2,7.6,...wall(1.7,WHITE)],[1002.8,6.8,...wall(1.1,WHITE,{top:.6,wide:.7})],[1008,6.7,...gate(1.3,{pier:WHITE})],[1009.6,6.7,...wall(1.1,WHITE,{top:.6,wide:.7})],[1017.6,6.7]],
 [[1085.4,13.9,...wall(1.1,0xefe6cf)],[1085.2,8.1,...wall(1.1,0xefe6cf)],[1089.6,7.9,...gate(1.2,{pier:0xefe6cf})],[1091.4,7.9,...wall(1.1,0xefe6cf)],[1098.4,7.8,...wall(1.1,0xefe6cf)],[1099.7,9.4]], // the library
 // the park at Tuin Street, the flats beside it, the villa at Ivy Street and the garden at Firdale Avenue
 [[1196.8,24.4,...PARK],[1170.4,55.4]],
 [[1167.3,54.4,...PARK],[1166.8,43.6,...PARK],[1163.9,37.5,...PARK],[1152,25.8,...gate(1.8,{col:0x2f6b45,post:0x2f6b45})],[1150.2,24,...PARK],[1134.4,8.6,...PARK],[1159,8.6,...gate(1.8,{col:0x2f6b45,post:0x2f6b45})],[1162,8.6,...PARK],[1213.2,8.6,...PARK],[1212.7,23.7]],
 [[1213.2,8.6,...rail(1.5,.8,WHITE)],[1227.8,7.9,...gate(1.6,{pier:WHITE})],[1229.6,7.9,...rail(1.5,.8,WHITE)],[1237.4,7.9,...rail(1.5,.8,WHITE)],[1239,9.8,...rail(1.5,.8,WHITE)],[1239.1,17.2]],
 [[1290,24.4,...wall(.95,WHITE)],[1289,12.4,...wall(.95,WHITE)],[1290.8,8.9,...rail(1.5,.85,WHITE,{col:0xf6f5f1,piers:2.8})],[1296.4,8.9,...gate(1.5,{col:0xf6f5f1,pier:WHITE})],[1298.2,8.9,...rail(1.5,.85,WHITE,{col:0xf6f5f1,piers:2.8})],[1307.4,9,...wall(.95,WHITE)],[1307.6,18.2]],
 [[1347.1,8.4,...boards(2,0x6d6672)],[1345.4,8.9,...boards(2,0x6d6672)],[1344,10.6,...gate(1.9,{type:6,col:0x6d6672,pier:WHITE})],[1342.6,12.4,...boards(2,0x6d6672)],[1341.2,15.6,...boards(2,0x6d6672)],[1342.4,20.6]]]
// The fence of the big school stands on the brick wall along Kloof Street: see city/site-fences.js, which asks for this.
CITY.siteEdits=CITY.siteEdits||{};CITY.siteEdits['Hoërskool Jan van Riebeeck']=site=>{
 let P=(s,d)=>st.place(s,d).map(v=>Math.round(v*10)/10),line=site[2].find(l=>l.some(([x,z])=>Math.hypot(x-2161,z-1889)<3));if(!line)return
 let a=line.findIndex(([x,z])=>Math.hypot(x-2161,z-1889)<3),stretches=[[[826,-9.9],[830.6,-8.6]],[[834.4,-8.6],[870.2,-8.7]],[[874.4,-8.7],[885,-8.7]],[[888.4,-8.7],[929,-8.8],[935.8,-12.1],[943.3,-18.4]]].map(l=>l.map(p=>P(...p)))
 stretches[0].unshift(...line.slice(0,a+1));site[2].splice(site[2].indexOf(line),1,...stretches)
 for(let i=1;i<4;i++){let p=stretches[i-1].at(-1),q=stretches[i][0],l=Math.hypot(q[0]-p[0],q[1]-p[1]);site[3].push([...p,...q,(q[1]-p[1])/l,-(q[0]-p[0])/l])}}

// ---------------------------------------------------------------- what grows here
const PLANTS=[ // [s, d, height, width]
 [70.5,-9.6,6.5,6],[96.5,-7.2,7,5.5],[105,-7.2,7.5,6],[224.5,-8.4,7.5,6],[303.6,-7.4,17,15],[291.5,-13.6,15,13],[313.4,-10.4,4.4,3.8],[318.6,-12.6,4.6,4],[323.4,-10.2,4.4,3.8],[327.6,-13,4.8,4],[330.6,-9.6,4.6,3.8],[344.8,-9.4,10,9],[180.5,8.4,8.6,6],[187.2,8.4,8.8,6],[193.8,8.4,8.4,6],
 // the upper half, left-hand side
 [489.8,-9.4,10,8],[517.8,-10.6,6,5],[583.4,-9.2,6,4.6],[597,-9.4,6.6,5.6],[642.4,-11.6,10,8],[642.2,-18.4,9,7.4],[655,-11.6,4.6,3.8],[664,-11.4,4.6,3.8],[673,-11.8,4.6,3.8],[779.3,-6,4.6,3.2],
 [873,-11.4,4.6,4.2],[881,-11.2,4.4,3.6],[893,-11.6,5.4,4.4],[901,-11,5.6,4.6],[908,-11.2,5.4,4.4],[915,-11,5.8,4.8],[922,-11.4,5.4,4.4],[929,-11,6,5],[960.6,-10.4,11,11.5],[1009.6,-6.9,3.4,2.6],[1043.6,-6.4,5.4,4.4],[1149.4,-10,9,9],[1163.4,-10.6,6.6,6],[1171.6,-11,9,8],[1179,-11.4,7.6,6],
 [1244,-10.4,8.5,8],[1252.4,-11.4,13,15],[1263.4,-10.6,8.4,8.6],[1272,-10.9,8.8,9],[1281,-10.9,8.2,8.6],[1289.6,-10.6,8.4,8.4],[1320.6,-9.8,8.6,4.4],[1324.6,-9.6,9.4,4.6],[1329.4,-10.4,7.4,6],[1336.8,-14.8,13,13],[1347.6,-11.4,7,6.6],
 // and right-hand side
 [578.6,11.6,6.6,6],[584.6,12.6,7,6],[598.6,11.6,8,7],[602.4,14.4,9.4,8.4],[623.6,11.6,8,8],[631.6,12.4,8.6,8.4],[649.4,11.6,7.8,7.4],[657.6,12.2,8.2,8],[664,6.6,12.4,12],[669.4,11.4,7,6],[702,10.4,5.2,4.8],[702.6,15.2,5.8,5.4],
 [732.6,7,8.6,7.6],[744.4,6.8,9.2,8.4],[751.6,7.4,8.6,7.6],[776.2,6.6,9,8.6],[783.2,6.8,9.2,9],[790,6.9,9,8.4],[796,18,13,13],[802.6,15.6,9,8],[879.2,9,3,2.6],[887.4,8.9,3,2.4],[959.6,25.4,10,10],[1072.6,9.8,6.6,5],
 [1143.6,13,13,18],[1154,11.6,6.6,6],[1159.6,13.4,6.4,6],[1167,11,6.8,6.2],[1175,12,6.4,6],[1184,11,6.8,6],[1193,12,6.6,6.2],[1202,11,7,6.4],[1215.4,11.4,14,20],[1244.8,16.6,8.4,8],[1270,12.4,12,14],[1280.4,12.6,11,12],[1345.6,14.2,14,15]]
const PALMS=[[203.2,-8.6,11.5,7],[454.6,11.4,14,4.6],[564.6,-10.8,8.6,7.6],[835.4,-11.4,15,4.6],[857.4,-10.9,8.8,8],[1103.6,-14.4,9,8],[1108.8,-9.4,16,4.6],[1203,-10.8,8.6,8],[1206.4,-15.6,17,4.6],[1208.4,-10.8,16,4.6],[1212.6,-10.4,6,5],[1229.4,10,15,4.6],[1294.4,10.8,8.8,8]]
const BARE=[[223,226,-6,-10],[288,333,-4,-24],[470,1372,-16,-3],[470,1372,3,14.5]] // where the trees of the map stand wrong: [from s, to s, from d, to d]
// flowers and leaves that lie on something: [s, d, s, d, height above the ground, size, tints]
const BOUGAIN=[0xd23f7f,0xb02f6b,0xc24a9a,0xa8356f],GREENS=[0xbfd87e,0xacc874,0xd9ec92],REDS=[0xc8322e,0xd9443a,0x9aba62]
const FLOWERS=[[1161,-7.7,1182,-7.9,1.9,.9,BOUGAIN],[1230,-9.4,1239.6,-8.4,2.7,1.1,BOUGAIN],[841.8,7.35,846,7.35,1.25,.42,REDS],[848.4,7.35,854,7.35,1.25,.42,REDS],[967.4,-7.2,980.6,-7.2,2.5,.8,GREENS],[968,-7.6,980.4,-7.6,3,.8,GREENS],[1073,13.6,1082,13.7,4.3,.6,GREENS],[882,-10.4,928,-10.4,.5,.9,GREENS],[890.6,11.6,899.8,11.6,4.8,.7,GREENS],[1017.4,10.6,1029,10.6,4.6,.5,GREENS]]

// ---------------------------------------------------------------- small things that stand about
const post=(s,d,h,r,col,cap)=>[s,d,1,()=>{let [x,z]=st.place(s,d),t=store('trim',x,z),y=gnd(x,z);drum(t,x,z,y-.1,y+h,r,seen(col));if(cap!==undefined)drum(t,x,z,y+h,y+h+.1,r*1.2,seen(cap));furniture.push([x,z,x,z,r,false])}]
// a parasol that falls over when a car drives into it
let cloth;const umbrella=(s,d,col=0xefe9da,r=1.35)=>[s,d,2,()=>{let [x,z]=st.place(s,d),y=gnd(x,z);toppling('umbrella',x,z,()=>{drum(store('trim',x,z),x,z,y-.05,y+2.55,.04,seen(0x6b6e72));shape(cloth??=new T.ConeGeometry(.5,1,8),new T.Color(col),x,y+2.4,z,r*2,.5,r*2);furniture.push([x,z,x,z,.06,false])})}]
const THINGS=[...[689,691.4,693.8,696.2,698.6].map(s=>post(s,-5.5,.85,.13,0xb3b1ab)),...[797.4,799.8,802.2,804.6].map(s=>post(s,6.9,.9,.09,0x2f4a3a,0xe9e7e1)),...[1003.4,1007,1010.6].map(s=>umbrella(s,9.4)),...[1005.2,1012.2].map(s=>umbrella(s,12)),
 // a round planter with an olive tree in it, and a bench at the corner of Bellevue Street
 [1043.6,-6.4,2,()=>{let [x,z]=st.place(1043.6,-6.4),y=gnd(x,z);drum(store('trim',x,z),x,z,y-.2,y+.55,1,seen(0x9a988f));furniture.push([x,z,x,z,1,false])}],
 [1362.4,6.6,2,()=>{let [x,z]=st.place(1362.4,6.7),r=st.turn(1362.4);bench(x,z,sin(r),cos(r))}]]
const CARS=[[649,-17.4,90],[652,-17.2,-90],[658,-17.3,90],[661,-17.4,90],[667.4,-17.2,-90],[676.4,-17.3,90],[679.4,-17.2,90],[966,10.6,90],[970.4,10.2,90],[973.4,10,-90],[1246.4,13,90],[1249.2,13.2,-90],[1103.4,-14,90],[1107,-14.2,90]] // parked in the yards: [s, d, how far they are turned from the way uphill]

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
const world=line=>line.map(([s,d,...more])=>[...st.place(s,d).map(v=>Math.round(v*100)/100),...more])
const own=(area,i,j)=>area==='bowl'&&st.box[0]<i*500+650&&st.box[2]>i*500-150&&st.box[1]<j*500+650&&st.box[3]>j*500-150
const flat=CITY.kit([0,0],[1,0],{sparse:1}),houses=HOUSES.flatMap(([K,make])=>make(K)),parts=LINES.flatMap(l=>flat.parts(world(l)))
for(let [s,d,u,v,y,size,cols] of FLOWERS){let n=Math.ceil(Math.abs(u-s)/8);for(let i=0;i<n;i++){let [a,b,m]=[i/n,(i+1)/n,(i+.5)/n].map(k=>st.place(s+(u-s)*k,d+(v-d)*k));parts.push([m,5,()=>flat.tufts(a,b,y,size,cols,size*.75,s,.4)])}}
for(let [s,d,r,fn] of THINGS)parts.push([st.place(s,d),r,fn])
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(!own(area,i,j)||data.kloof)return;data.kloof=true
 let mine=(x,z)=>x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500,middle=p=>[0,1].map(k=>(Math.min(...p.map(q=>q[k]))+Math.max(...p.map(q=>q[k])))/2)
 st.lay(data,i,j)
 for(let q of NEW){let p=world(q),m=middle(p);if(mine(...m))data.B.push([1,Math.round(Math.abs(area2(p))),p,'',999,'yes'])}
 CITY.fronts.dress(st,data.B,[i*500-150,j*500-150,i*500+650,j*500+650])
 for(let b of houses)if(mine(...middle(b[2])))data.B.push(Object.assign([...b],{paint:b.paint,draw:b.draw}))
 for(let q of data.signals||[]){let [x,z]=st.place(11.1,4.1);if(Math.hypot(q[0]-x,q[1]-z)<1)[q[0],q[1]]=st.place(11.1,5.9)} // the kerb at Buitensingel is further out
 let bare=(x,z)=>{if(!st.near(x,z))return false;let [s,d]=st.along(x,z);return BARE.some(q=>s>q[0]&&s<q[1]&&d>Math.min(q[2],q[3])&&d<Math.max(q[2],q[3]))}
 data.trees=(data.trees||[]).filter(t=>!bare(t[0],t[1]))
 for(let [list,kind] of [[PLANTS,-1],[PALMS,1]])for(let [s,d,h,w] of list){let q=st.place(s,d);if(mine(...q))data.trees.push([...q,kind,h,w])}
 for(let [s,d,turn] of CARS){let q=st.place(s,d);if(mine(...q))(data.cars??=[]).push([...q,st.turn(s)+turn*Math.PI/180])}
 for(let [[x,z],r,fn] of parts)if(mine(x,z))(data.local??=[]).push([x,z,r+2,fn])})
}
