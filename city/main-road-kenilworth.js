'use strict' // keeps the names of the functions below out of the game's own
// Main Road through Kenilworth, from Stellenberg Avenue to Wetton Road: blocks of flats behind walls and hedges, the shops
// round Kenilworth Road and Summerley Road, and old houses further south. The middle of the road, the usual looks and the colours are those
// of city/main-road.js, the tools those of city/street-kit.js, and a place is s and d as they say there.
{
const {PI,cos,sin,abs,min,max,round}=Math
const road=CITY.southMain,{things:T_,even,YOUNG,DENSE,PLANE}=road,{base,shop,old,hall,flats,house}=road.looks
const {WHITE,CREAM,GREY,LIGHT,SLATE,CHARCOAL,BLACK,RED,BRICK,TILE,BROWN,BLUE,NAVY,YELLOW,ORANGE,GREEN,GLASS,TIN,CONCRETE,PURPLE}=road.paint
const PALM=1,GUM=2,PINE=4,SLIM=6,BUSH=7,NORFOLK=CITY.kinds?.NORFOLK??SLIM,LEAFY=CITY.kinds?.LEAFY??0
// blocks of flats that stand on a high foot, with their eaves and balconies drawn by hand
const block={...flats,rails:false,doorless:true,sides:true,flat:false}
const eaves=(out=.7,c=WHITE)=>({wrap:'ns',bands:[[-.1,.17,out,c]]})
// a house without the stoep that the game gives to houses
const plain={...house,bare:true,doorless:true,sides:true}
const dark={glass:0x3d464e,frame:WHITE,rim:.07,panes:[3,1]}

const FRONTS=[
 // ================================================ the railway side
 // Sherwood: cream flats over a high foot, round balconies on the corner, and a tall window above the porch
 [8257.6,8283,-16.2,{...block,deep:12.4,high:2.75,lift:3.5,wall:0xe8d2a6,trim:0xe8d2a6,roof:0x5b5650,kind:4,bay:2.95,frac:.42,sill:.95,head:2.3,...eaves(.6,0xe4e6df),
  draw(k){let W=0xe8d2a6,R=0x2f3335;if(!k.road)return
   for(let y of [3.1,5.85,8.6]){k.balcony([[8257.7,0],[8256.7,.6],[8256.8,1.4],[8257.6,1.9],[8261.6,1.9],[8261.6,0]],y,{c:W,high:.5,cap:WHITE,rail:[R,.45],slab:[.22,W]});k.balcony([[8276.8,0],[8276.8,1.3],[8281.6,1.3],[8282.2,.8],[8282.2,0]],y,{c:W,high:.5,cap:WHITE,rail:[R,.45],slab:[.22,W]})}
   k.slab(8262,8265.2,0,12,.35,W,8);k.slab(8261.5,8265.7,11.95,.16,1,0xe4e6df);k.windows([8263.6],3.95,2.1,1.35,{...dark,from:.35});k.windows([8263.6],6.7,2.1,1.35,{...dark,from:.35});k.windows([8263.6],9.45,2.1,1.35,{...dark,from:.35})
   k.slab(8269.4,8271.6,5.5,5.5,.14,0xcbbb9e);k.glass(8269.75,8271.25,5.7,5.1,0x59656e,{bay:1.6,rows:4,frame:WHITE,out:.18})
   k.slab(8268.8,8272.2,0,1.9,1.2,0xc3b496,8);k.slab(8269.2,8271.8,1.9,2.2,.1,0xcbbb9e);k.slab(8269.7,8271.3,1.9,2,.14,0x2b2f33);k.slab(8268.9,8272.1,4.05,.26,1.3,0xcbbb9e);k.words('SHERWOOD',8270.5,4.75,.2,1,WHITE,{back:0x2c3440,pad:.2})}}],
 // Heatherton: grey, over garages of dark brick, its balconies of the same brick with cut corners
 [8294.6,8312.8,-16.5,{...block,rear:[[8311.4,-30],[8308,-42.5],[8293.6,-38.4]],high:2.75,lift:3.7,wall:0xaaa8a7,roof:0x625e58,bay:4.55,frac:.6,sill:1.05,head:2.3,...eaves(.75),
  draw(k){let B=0x463b3e,edge={c:B,type:'brick',high:.95,slab:[.18,0xe3ddd0]}
   if(k.road){k.all(0,3.25,.07,B,'brick');for(let s of [8297,8301.6,8306,8310.4])k.slab(s-1.3,s+1.3,0,2.35,.12,0x2b2a2b,12)
    for(let y of [3.35,6.1,8.85])for(let s of [8297.2,8305.6])k.balcony([[s,0],[s+.15,.9],[s+.8,1.45],[s+4,1.45],[s+4.65,.9],[s+4.8,0]],y,edge)
    k.words('Heatherton',8304.1,7.45,.42,1.9,0x2b2d30,{out:.1});k.words('281',8304.1,6.95,.3,.7,0x2b2d30,{out:.1})}
   else if(k.north){k.all(0,3.25,.07,B,'brick');for(let y of [3.35,6.1,8.85])for(let t of [.32,.02,-.28]){let q=k.near*k.l*t;k.balcony([[q-2,0],[q-1.8,1],[q-1.2,1.4],[q+1.2,1.4],[q+1.8,1],[q+2,0]],y,edge)}}}}],
 // Eikenhof: blue-grey, with bands of blue brick under its long windows
 [8326.3,8343.2,-17.2,{...block,high:3.15,lift:2.4,wall:0xa3abb3,roof:0x5f5b56,kind:3,bay:3.2,frac:.86,sill:1.2,head:2.5,...eaves(.7),
  draw(k){let B=0x3c5876;for(let y of [5.2,8.35])k.all(y,1.05,y<6&&!k.road?.03:.12,y<6&&!k.road?0xa3abb3:B,y<6&&!k.road?8:'brick')
   if(k.road){k.slab(8326.4,8332.6,8.1,3.2,.8,0xa3abb3,8);k.slab(8326.4,8332.6,8.35,1.05,.86,B,'brick');k.glass(8326.7,8332.3,9.5,1.35,0x46525c,{bay:1.4,frame:WHITE,out:.85});k.slab(8326.4,8332.6,4.95,2.9,.8,0xa3abb3,8);k.slab(8326.4,8332.6,5.2,.9,.86,B,'brick');k.glass(8326.7,8332.3,6.25,1.4,0x46525c,{bay:1.4,frame:WHITE,out:.85});k.slab(8326.2,8343,4.75,.2,.95,WHITE)}}}],
 [8349.9,8358.4,-19.2,{...shop,high:2.7,wall:0xdcd9d0,trim:WHITE,draw(k){if(k.road)for(let s of [8352,8356.3])k.slab(s-1.25,s+1.25,.05,2.15,.05,0x8c8f90,12)}}],
 // cream flats on the corner of Pine Road, with a coat of arms on the wall and slatted bays at the street end
 [8359.4,8382.2,-20.9,{...block,high:2.95,lift:1.1,wall:0xece6d6,roof:0x4c4744,kind:1,bay:5.4,frac:.4,sill:1,head:2.1,...eaves(.55,0x4a4643),
  draw(k){let H=0x5f6a5e;if(!k.road)return
   for(let y of [1.95,4.9,7.85]){k.slab(8378.4,8381.8,y-.85,2.2,.6,WHITE,21);k.glass(8378.6,8381.6,y+.05,1.15,0x47525b,{bay:1,frame:WHITE,out:.62});k.slab(8374,8376.8,y+1.18,.12,.5,H)}
   k.gable('point',8362.6,9.9,3.4,2,0x4a3f3b,0x35302e);let y=6;k.slab(8370.6,8371.8,y-.7,1.1,.08,0xd8d0bc);k.slab(8370.9,8371.5,y-.95,1.7,.12,0xe2dbc8);k.slab(8370.4,8372,y-1.1,.2,.14,0xd8d0bc)}}],
 // the flat garage with a brown roller door, beside the tower of the pale grey flats
 [8520.2,8525,-13.2,{...shop,deep:14.4,high:2.85,wall:0xdadcdc,trim:0xeceeee,top:.1,cornice:0,draw(k){if(k.road){k.slab(8521.1,8524.1,.05,2.2,.05,0x7a3f33,12);k.all(2.5,.42,.35,0xc9cccd)}}}],
 // the vet: a white house with its gable to the road
 [8531,8540.5,-23.4,{...plain,floors:2,high:2.7,wall:0xe3e5e6,trim:WHITE,roof:0x85888b,kind:1,bay:3.6,frac:.42,sill:1.1,head:2.1,doorless:true,sides:true,
  draw(k){if(!k.road)return;k.slab(8534.7,8540.45,0,5.3,.7,0xe3e5e6,8);k.gable('point',8537.6,5.25,3,2.15,0xe3e5e6,WHITE,{out:.72});k.saddle(8537.6,3,5.25,2.15,6,0x85888b)
   k.windows([8537.6],3.75,2.7,1.25,{...dark,from:.72,frame:0x4a4f52,panes:[3,1]});k.words('Claremont Vet',8537.6,3.25,.5,3.6,0x34545c,{out:.8});for(let [i,s] of [8536.2,8537.4,8538.6].entries())k.poster(s,.95,.95,1.25,[0x8fb23a,0xa8c43c,0x2a2c2e][i],i<2?0xf2ead2:0xd8432f,'plain',.8)
   k.slab(8531.8,8534,.3,2,.7,0x9aa3a8);k.slab(8531.7,8534.1,2.25,.5,.85,0x6b7074);k.slab(8532.2,8533,5.2,2.2,.1,0xd9dbdb,8)}}],
 // the big block behind the petrol station, with glass balconies one above the other at both ends of its narrow side
 [8633.6,8654.2,-35.2,{...flats,look:'late',floors:8,high:2.9,lift:.6,wall:0xdfe2e2,trim:0xeceeee,rails:false,dark:1,kind:1,bay:5.2,frac:.16,sill:.3,head:2.5,top:.4,sides:true,
  draw(k){let G=0x5d6a72;if(k.road){for(let y=.9;y<22;y+=2.9){for(let [a,b] of [[8634.4,8638.6],[8648.4,8652.6]]){k.glass(a,b,y+.05,2.35,G,{bay:1.4,frame:0xd5d9da});k.balcony([[a-.2,0],[a-.2,1.5],[b+.2,1.5],[b+.2,0]],y,{high:0,rail:[0x9aa4a8,1],slab:[.2,0xe4e7e7]})}k.glass(8645.4,8646.8,y+.2,2,G,{bay:.7,frame:0xd5d9da})}k.all(k.top-.5,.35,1.5,0xeceeee)}
   else if(k.north)for(let y=.9;y<22;y+=2.9){k.all(y-.2,.2,1.6,0xe4e7e7);k.rail(-1e3,1e3,y,1,1.55,0x9aa4a8)}}}],

 // ================================================ the mountain side
 // the big white block behind the trees, on a row of garages, and its office
 [8442.7,8477.7,26,{...flats,deep:13,floors:5,high:2.9,lift:2.8,wall:0xeceae3,trim:WHITE,rails:false,doorless:true,kind:1,bay:3.5,frac:.5,top:.5,sides:true,
  draw(k){if(k.road){for(let s of even(8443,8477.4,10))k.slab(s-1.4,s+1.4,.1,2.2,.06,0x9b9d9a,12);k.all(2.9,.2,.5,WHITE);for(let s of [8451.6,8460.2,8468.8])k.slab(s-.7,s+.7,3.2,k.top-3.4,.08,0x8a5a48,'brick')}}}],
 [8425.2,8441.2,23.8,{...shop,deep:17,floors:1,high:3.4,wall:0xe9e7e0,trim:WHITE,kind:1,bay:3.4,frac:.5,sill:.9,head:2.4}],
 // Schoonzicht: six cream-white floors, whose windows run round the cut corners of its two bays
 [8557.4,8581.2,19,{...flats,floors:6,high:3.02,lift:1.3,wall:0xebe6d8,trim:0xf4f1e8,rails:false,doorless:true,kind:1,bay:3.3,frac:.52,sill:1,head:2.2,top:.5,sides:true,
  draw(k){if(!k.road||k.l<2.2)return;let g={bay:1.1,frame:0xf4f1e8,out:.09};for(let i=0;i<6;i++)for(let [a,b] of [[8557.6,8562.4],[8575.4,8581]])if(k.on((a+b)/2))k.glass(a,b,k.top-.5-3.02*(6-i)+1,1.35,0x56616a,g);k.all(k.top-.62,.16,.3,0xf4f1e8);k.all(.1,2,.12,0x9a6a4c,'brick')}}],
 // number 268: garages with two dark doors, and the grey house at the street end of the long flats behind
 [8596.8,8603.4,12.6,{...shop,deep:12.6,high:3.3,wall:0xd9d8d3,trim:0xe9e8e3,top:.2,cornice:0,draw(k){if(k.road){for(let s of [8598.5,8601.8])k.slab(s-1.35,s+1.35,.05,2.15,.05,0x33373a,12);k.words('268',8600.1,2.85,.42,1,WHITE,{back:0x3a3f43,pad:.9})}}}],
]

// buildings that stand askew to the road, or that the map has in the wrong place: a point in each, and its corners
const ROWS=[
 // Beauleigh Mansions: white, with round corners, long dark windows and a black fin
 [8300,25,{...flats,outline:[[8274,23.4],[8274.4,20.9],[8275.8,19],[8278.2,18],[8287.6,17.5],[8288.6,16.4],[8290.6,15.9],[8293,15.9],[8294.8,16.4],[8295.6,17.2],[8315.6,16.4],[8317.3,17],[8318.3,18.6],[8318.4,23.4],[8322.8,23.8],[8324.8,25.4],[8325.4,28.6],[8328.8,29.8],[8330,32],[8330,43.4],[8320.5,43],[8320.3,33.6],[8298,33.6],[8298.6,41],[8305,50],[8312,62],[8318,66],[8328.5,72],[8313,79.5],[8296,60],[8283,40]],
  floors:3,high:2.85,lift:1.85,wall:0xf0f0ed,trim:0xf8f8f5,top:.75,cornice:.1,rails:false,kind:1,bay:3.7,frac:.46,sill:1,head:2.15,dark:1,doorless:true,sides:true,
  more(k){let D=0x363d44,Y=[0,1,2].map(i=>k.top-9.3+2.85*i);if(k.l<4.5)for(let y of Y)k.all(y+1,1.15,.05,D)
   if(k.road&&k.on(8300))for(let y of Y)for(let s of [8298.4,8303.4,8308.4])k.slab(s-1.05,s+1.05,y+.85,.12,.18,WHITE)
   if(k.north&&k.l>15&&k.near*k.a(0)>-1){let q=k.near*(k.l/2-1.4);k.part(q,.02,3.4,k.top-1.6,.55,.6,0x24272b);for(let y of Y)k.part(q-k.near*4.4,.03,y+1,1.15,5,.05,D)}}}],
 [8347,30,{...house,floors:2,high:3,wall:0xece7da,roof:0x9c5a44,trim:WHITE,sides:true}],
 // the new white block on Oak Avenue: deep balconies along the avenue, a silver roof storey, and a flat roof that sails over its end
 [8367,22,{...flats,outline:[[8357.4,17],[8367.2,12.6],[8378,28.6],[8367.6,34.4]],floors:3,high:2.95,lift:.5,wall:0xeeebe2,trim:WHITE,rails:false,kind:1,bay:3.3,frac:.42,sill:.7,head:2.3,dark:1,top:.15,doorless:true,sides:true,
  more(k){let S=0xc3c9ce;k.all(6.2,3,.06,S,12);let n=max(2,round(k.l/3));for(let i=0;i<n;i++)k.windows([k.at(((i+.5)/n-.5)*k.l)],6.9,.75,1.2,{glass:0x2f363d,frame:0x5b6267,rim:.05,panes:[1,1],from:.06})
   if(k.road&&k.l<13){k.all(6.2,3,.09,0xeeebe2,8);k.all(9.1,.16,1.6,0xe9e9e6);k.rail(-1e5,1e5,6.2,1,.6,0x3a4046);k.all(6,.2,.7,0xeeebe2)}
   else if(k.l>17&&k.south){k.all(.1,5.7,.04,0xd6d2c8,8);for(let y of [.5,3.3]){k.glass(-7.6,7.6,y+.1,2.2,0x3d474f,{bay:1.7,frame:0x4a5156,out:.09});k.all(y-.15,.15,1.7,0xe6e2d8);k.rail(-1e3,1e3,y,1,1.6,0x3a4046)}for(let q of even(-8.6,8.6,5))k.part(q,.02,0,6.2,.28,1.75,0xeeebe2,8)}}}],
 // the long grey complex behind the car port, with white bands and small gables
 [8431,-38,{...block,floors:3,high:2.75,lift:.9,wall:0xaeb8c4,roof:0x57595e,kind:1,bay:3.1,frac:.4,sill:.95,head:2.1,
  more(k){k.band(k.top-.1,.16,.5,WHITE,13,k.ends(''));for(let y of [3.3,6.05])k.all(y,.16,.08,0xe6eaee);if(k.road&&k.l>8){let q=k.at(0);k.gable('point',q,k.top-.1,2.2,1.5,0xaeb8c4,WHITE);k.windows([q],k.top+.1,1,.7,{...dark,arch:true,panes:[1,1]})}}}],
 // Northdene on Main: panels of yellow brick in a grey frame, with a strip of dark brick between them
 [8458,-24,{...block,floors:3,high:2.95,lift:1.9,wall:0xa5a398,roof:0x625e58,kind:1,bay:3.4,frac:.44,sill:.95,head:2.15,
  more(k){let Y=0xcfa765,E=0xeae6da;k.band(k.top-.12,.2,.85,E,13,k.ends(''));if(!k.road||k.l<8)return
   k.all(0,k.top,.04,0xa5a398,8);k.slab(8457,8458.3,1.4,k.top-1.4,.07,0x5f3b35,'brick');for(let y of [1.75,4.75,7.7])for(let [a,b] of [[8451.9,8456.7],[8458.7,8462.4]]){k.slab(a,b,y-.08,2.36,.09,E);k.slab(a+.12,b-.12,y+.02,2.16,.13,Y,'brick')}
   k.words('NORTHDENE on MAIN',8454.6,4.4,.28,2.6,0x26282b,{out:.08});k.words('291',8461.7,4.4,.32,.8,0x26282b,{out:.08})}}],
 // cream flats under red tiles: a bay of brown brick in the middle, and brick balconies at the north end
 [8487,-24,{...block,floors:3,high:2.95,lift:1.5,wall:0xe0d4b2,roof:0xa2513d,kind:1,bay:3.3,frac:.5,sill:.95,head:2.15,
  more(k){let W=0xe0d4b2,B=0x8f5140;k.band(k.top-.12,.18,.7,WHITE,13,k.ends(''))
   if(k.road&&k.l>12){k.all(0,k.top-.1,.04,W,8);k.slab(8481.8,8488.6,0,9.7,.55,B,'brick');for(let y of [2.05,5,7.95]){k.windows([8483.2,8487.2],y,1.9,1.3,{...dark,from:.55,rim:.12});k.windows([8490.7],y,2.2,1.35,{...dark,rim:.12});k.windows([8480.2],y,1.7,1.3,{...dark,rim:.12})
     if(y>4)k.balcony([[8475.8,0],[8475.9,1.2],[8476.6,1.6],[8478.6,1.6],[8479.3,1.2],[8479.4,0]],y-.95,{c:B,type:'brick',high:.9,cap:WHITE,slab:[.2,0xe9e0c8]})}}
   else if(k.south&&k.l>30)for(let y of [4.05,7]){k.all(y-.2,.2,1.25,0xe9e0c8);k.all(y,.95,1.25,W,8,1.13)}}}],
 // pale grey flats: round windows in the north wall, open galleries on the other side, and a tower of grey brick with one tall window
 [8512,-26,{...flats,floors:3,high:3,lift:1.2,wall:0xd3d7d9,trim:0xeceeee,rails:false,kind:1,bay:3.3,frac:.4,sill:.95,head:2.1,top:.12,cornice:0,doorless:true,sides:true,
  more(k){let W=0xd3d7d9,E=0xe6e9e9;k.band(k.top-.1,.3,.65,E,13,k.ends(''))
   if(k.road&&k.l>12){k.all(0,k.top-.1,.04,W,8);k.windows([8506.9],7.75,2.3,1.35,{...dark,rim:.1});k.windows([8506.9],4.75,2.3,1.35,{...dark,rim:.1})
    for(let y of [3.85,6.85]){k.balcony([[8508.9,0],[8509,1.6],[8513.4,2],[8513.6,0]],y,{c:E,high:.95,slab:[.2,E]});k.slab(8510,8513.2,y+.05,2.2,.06,0x56616a)}
    k.slab(8513.4,8518,0,10.1,1,0xb4babd,'brick');k.slab(8513,8518.4,10.05,.3,1.6,E);k.glass(8514.7,8516.6,3.5,5.1,0x343c43,{bay:1,rows:4,frame:0x55606a,out:1.06});k.slab(8513.2,8524.4,2.75,.35,1.2,E)}
   else if(k.north&&k.l>9&&k.l<14)for(let [q,y] of [[-2.6,8.6],[0,8.1],[2.6,5.2],[0,4.6],[-2.6,2.2]])k.windows([q],y,.62,.62,{arch:true,glass:0x2f363d,frame:WHITE,rim:.06,panes:[1,1]})
   else if(k.south&&k.l>30)for(let y of [1.2,4.2,7.2]){k.all(y-.2,.2,1.35,E);k.all(y,.95,1.35,E,8,1.22);k.posts(-1e3,1e3,6.4,y+.95,1.85,.18,1.3,E,13,1.1)}}}],
 // white flats on the corner of Braeside Road, with brown timber windows under dark tiles
 [8604,-20,{...block,floors:3,high:2.95,lift:.55,wall:0xf0efeb,roof:0x4a4441,kind:4,bay:3.3,frac:.42,sill:1,head:2.15,
  more(k){k.band(k.top-.1,.14,.45,0x4a3b34,13,k.ends(''));if(!k.road||k.l<8)return;k.all(0,k.top-.1,.03,0xf0efeb,8);let o={glass:0x39424a,frame:0x4a3027,rim:.09,panes:[4,1],bar:0x4a3027};for(let y of [1.35,4.3,7.25]){k.windows([8598.6],y,.8,1.25,{...o,panes:[1,1]});k.windows([8603.2],y,2.3,1.25,o);k.windows([8608.2],y,1.9,1.25,{...o,panes:[3,1]})}}}],
 // the white office with gables, and the grey roofs behind it
 [8526,30,{...house,floors:2,high:2.75,wall:0xeeeeeb,roof:0x6d7075,kind:1,bay:2.3,frac:.6,sill:.8,head:2.1,trim:WHITE,sides:true,
  more(k){if(k.road&&k.on(8522)){let y=k.top;k.gable('point',8522,y-.05,4,2.3,0xeeeeeb,WHITE);k.slab(8520.4,8523.6,y-3.1,.15,1.5,WHITE);k.rail(8520.4,8523.6,y-2.95,.95,1.45,WHITE);k.gable('point',8522,y-.4,2.1,1.2,0xeeeeeb,WHITE,{out:1.5});k.posts(8520.4,8523.6,3.2,0,y-.4,.22,1.45,WHITE,13)}
   else if(k.north&&k.l>7)k.gable('point',k.at(0),k.top-.05,min(4,k.l/2-.2),2.3,0xeeeeeb,WHITE)}}],
 [8490,30,{...house,outline:[[8482.4,28.4],[8488,22.8],[8500.6,31.6],[8492.4,38.6]],floors:1,high:3.4,wall:0xeceae4,roof:0x6d7075,sides:true}],
 [8507,38,{...house,floors:1,high:3.4,wall:0xeceae4,roof:0x9aa3a8}],
 [8448,40,{...flats,outline:[[8441,39.2],[8455,39.2],[8454.5,57],[8440.6,57]],floors:4,high:2.9,lift:1.6,wall:0xeceae3,trim:WHITE,rails:false,kind:1,bay:3.4,frac:.5,top:.5}],
 // number 268: the grey house at the street end, an arched porch and a stair on its north side, galleries along the wing behind
 [8630,20,{...plain,flat:false,floors:2,high:3.6,lift:.45,wall:0xb3b5b6,roof:0x737b83,trim:0xeceae4,kind:1,bay:3.6,frac:.36,sill:1.2,head:2.5,doorless:true,sides:true,
  more(k){let B=0x4a3027,o={glass:0x343c43,frame:B,rim:.09,panes:[4,2],bar:B};k.band(k.top-.08,.16,.55,0xe4e4e0,13,k.ends(''))
   if(k.road&&k.l>8){k.all(0,k.top-.1,.03,0xb3b5b6,8);k.windows([8628.4,8631.6,8634.8],k.top-6,1.6,1.25,o);k.windows([8631.6],k.top-2.4,1,1.25,o)}
   else if(k.north&&k.l>20){for(let y of [.5,3.95]){k.all(y-.1,.12,1.5,0xdfe0dd);if(y>3)k.all(y,.95,1.5,0xc2c4c4,8,1.38)}k.columns(-1e3,1e3,3.4,1.35,3.8,.13,WHITE,{head:true});k.posts(-1e3,1e3,3.4,4.9,2.3,.2,1.45,WHITE,13,1.25);k.all(k.top-.35,.25,1.6,0xdfe0dd)}}}],
 // yellow-brown brick in white bands, seven floors, its narrow end to the road
 [8657,38,{...flats,floors:7,high:2.95,lift:.9,wall:0xb98a55,brick:true,trim:WHITE,rails:false,kind:1,bay:3.6,frac:.5,sill:1,head:2.2,top:.7,doorless:true,sides:true,more(k){for(let y=.85;y<k.top;y+=2.95)k.all(y-.18,.3,.1,0xe9e4d6)}}],
]

const RAILS={h:1.8,col:0x23282a,piers:3},PALE={h:1.7,col:0xb9bfc1,piers:2.8,type:17},MESH={h:1.55,col:0x23282a,post:0x23282a},LEAF={h:1.75,t:.7},GREEN_={h:1.7,col:0x2f4a3c,piers:2.8,type:17},SLATS={h:1.85,col:0x575c61}
const PANELS={h:2.2,col:0xf0f1ee,piers:2.7,low:[1.1,0xb9bcbc,0xd6d8d7]},CREAMY={h:1.9,col:0xe9e4d3,cap:0xf4f1e6,t:.2},OCHRE={h:1.95,col:0xd0a95e,cap:0xf2efe6,piers:2.6,t:.24},DRIVE={h:1.75,col:0x23282a,type:17},HOARD={h:2.1,col:0xc9b6a8,t:.06}
const FENCES=[
 // ---------------- the railway side: Sherwood behind black palings on two sides, with a hedge inside
 [[8246.9,-24,'bars',RAILS],[8250.6,-12,'bars',RAILS],[8268.6,-11.6,'way',{h:1.8,col:0x23282a}],[8272.2,-11.6,'bars',RAILS],[8284,-11.8,'bars',RAILS],[8285.6,-14.5,'bars',RAILS],[8286.4,-28.6]],
 [[8252,-12.8,'hedge',{h:1.5,t:.8}],[8267.6,-12.5,'hedge',{h:1.5,t:.8}],[8267.8,-15.9,'house']],[[8273,-12.5,'hedge',{h:1.5,t:.8}],[8283,-12.7]],
 // the drive between, and the pale palings of Heatherton with a gate at either end
 [[8286.8,-12,'way',PALE],[8294,-12,'bars',PALE],[8313.4,-12.4,'bars',PALE],[8315,-12.4,'gate',PALE],[8324.2,-12.6,'wall',{h:2.1,col:0xe3e4e2,cap:0xeceded}],[8324.6,-17]],
 // Eikenhof: black palings and a gate, then a brown wall up to the small garages
 [[8324.6,-12.6,'bars',RAILS],[8337.6,-12.7,'gate',DRIVE],[8343.4,-12.8,'wall',{h:1.7,col:0x8f7a66,cap:0xa8947f}],[8349.6,-13,'wall',{h:1.7,col:0x8f7a66,cap:0xa8947f}],[8349.8,-19.1]],
 // the corner of Pine Road: a low grey wall with black railings and a hedge behind, round into the side street
 [[8358.6,-20.6,'bars',{h:1.6,col:0x23282a,low:[.5,0xb4b9bd]}],[8358.6,-12.2,'bars',{h:1.6,col:0x23282a,low:[.5,0xb4b9bd]}],[8366.4,-12.2,'bars',{h:1.6,col:0x23282a,low:[.5,0xb4b9bd]}],[8386,-14.6,'bars',{h:1.6,col:0x23282a,low:[.5,0xb4b9bd]}],[8387.4,-17,'bars',{h:1.6,col:0x23282a,low:[.5,0xb4b9bd]}],[8384,-38,'bars',{h:1.6,col:0x23282a,low:[.5,0xb4b9bd]}],[8381.4,-54]],
 [[8360,-13.2,'hedge',{h:2.3,t:1.1}],[8366.6,-13.3,'hedge',{h:2.3,t:1.1}],[8376.8,-14.6]],
 // black mesh along the pavement, and the grey wall with white palings on it behind the strip of trees
 [[8397.4,-20,'mesh',MESH],[8395.8,-13,'mesh',MESH],[8402.6,-7.6,'mesh',MESH],[8425,-7.4,'mesh',MESH],[8448.6,-7.4,'mesh',MESH],[8448.8,-11]],
 [[8397.6,-46,'bars',PANELS],[8398,-13.2,'bars',PANELS],[8447.6,-13.2,'bars',PANELS],[8448.6,-11]],
 // Northdene: a low wall of red brick with black mesh, its gate frame, and the sliding gate of the drive
 [[8448.8,-11,'mesh',{h:1.6,low:[.6,0x9a4f3e,0xcfa765],col:0x23282a,post:0x23282a}],[8456.6,-11,'gate',DRIVE],[8457.8,-11,'mesh',{h:1.6,low:[.6,0x9a4f3e,0xcfa765],col:0x23282a,post:0x23282a}],[8463.6,-11,'way',DRIVE],[8468,-11,'wall',{h:1.8,col:0xe6e5df}],[8475.6,-7.6]],
 // the ochre wall between white pillars, right on the pavement, and a black gate at its end
 [[8475.8,-20,'wall',{h:1.8,col:0xe6e5df}],[8475.6,-7.6,'wall',OCHRE],[8494.4,-7.5,'gate',DRIVE],[8499.4,-7.6,'wall',OCHRE],[8499.8,-24]],
 // the pale grey flats: palisade gate, sandstone gate house, and a low white wall
 [[8500.2,-24,'bars',PALE],[8500.2,-8.4,'gate',PALE],[8507,-8.4]],[[8516.2,-8.4,'bars',{h:1.35,col:0x8b9094,low:[.75,0xeceae4],piers:3}],[8520.2,-8.4,'bars',{h:1.35,col:0x8b9094,low:[.75,0xeceae4],piers:3}],[8520.2,-13]],
 // the vet's car park, and the hoarding round the empty corner of Braeside Road
 [[8525.2,-13.4,'bars',DRIVE],[8525.4,-7.5,'way',DRIVE],[8531,-7.5,'bars',DRIVE],[8543.6,-7.5]],[[8543.8,-24,'panel',HOARD],[8543.8,-7.5,'panel',HOARD],[8577,-7.5,'panel',HOARD],[8580.2,-10,'panel',HOARD],[8579,-34]],
 // the tall hedge on the other corner, and palings up to the brick drive
 [[8589.6,-34,'hedge',{h:2.6,t:1}],[8589.4,-11,'hedge',{h:2.6,t:1}],[8592.2,-8,'hedge',{h:2.6,t:1}],[8616.6,-7.9,'hedge',{h:2.6,t:1}],[8617.8,-12]],[[8617.8,-12,'bars',RAILS],[8622.4,-12,'bars',RAILS],[8622.6,-30,'gate',{h:1.9,col:0xf0f1ee}],[8630.2,-30.4]],

 // ---------------- the mountain side: Beauleigh Mansions behind a black railing and a clipped hedge
 [[8274.2,23.6,'gate',DRIVE],[8269.4,22,'bars',{h:1.3,col:0x23282a,piers:3}],[8266.4,12,'bars',{h:1.3,col:0x23282a,piers:3}],[8270,7.4,'bars',{h:1.3,col:0x23282a,piers:3}],[8300,7,'bars',{h:1.3,col:0x23282a,piers:3}],[8315.8,7.1,'gate',DRIVE],[8318.8,7.1,'bars',{h:1.3,col:0x23282a,piers:3}],[8335,7.2]],
 [[8273.4,8.1,'hedge',{h:1.9,t:1}],[8300,8,'hedge',{h:1.9,t:1}],[8314.6,8.1]],[[8319.8,8.1,'hedge',{h:1.9,t:1}],[8334.4,8.2]],
 // the white house with the red stoep: green-black palisade and a gate between pale piers
 [[8335,7.2,'bars',GREEN_],[8341.2,7.2,'gate',DRIVE],[8346.2,7.2,'bars',GREEN_],[8357.6,7.3,'wall',{h:1.8,col:0xeeebe2,cap:0xf6f4ee}],[8366.6,8.4,'wall',{h:1.8,col:0xeeebe2,cap:0xf6f4ee}],[8370.6,11.4,'gate',{h:1.8,col:0x24282b}],[8374.6,17.2,'wall',{h:1.8,col:0xeeebe2,cap:0xf6f4ee}],[8384.8,32.6]],
 // the long mesh with the big trees behind it, and the cream wall of the white block
 [[8400.6,30,'mesh',MESH],[8396.4,14,'mesh',MESH],[8397.4,6.9,'mesh',MESH],[8430,6.5,'mesh',MESH],[8478.4,6.6,'mesh',MESH],[8478.6,12.4]],
 [[8404.6,42,'wall',CREAMY],[8398.6,12.7,'wall',CREAMY],[8432,12.4,'wall',CREAMY],[8478.6,12.4,'wall',CREAMY],[8479.4,24]],
 // behind the red brick forecourt
 [[8480,24,'bars',{h:1.4,col:0x4a4f54}],[8480,16.6,'way',{h:1.4,col:0x4a4f54}],[8486,16.6,'bars',{h:1.4,col:0x4a4f54}],[8513,15,'bars',{h:1.4,col:0x4a4f54}],[8518,17.4,'bars',{h:1.4,col:0x4a4f54}],[8519.4,24]],
 // Schoonzicht: the green gate at the back of its brick drive, the hedge along the pavement, and the sliding gate
 [[8542.6,24,'bars',GREEN_],[8544.6,10,'gate',GREEN_],[8551.4,10,'hedge',{h:2.2,t:1}],[8552.4,8,'hedge',{h:2.2,t:1}],[8579,8.1,'wall',{h:1.9,col:0xeceae3,t:.5}],[8581.2,8.1,'gate',{h:1.8,col:0x3f6b50,type:17}],[8586.4,8.1,'wall',{h:1.9,col:0xeceae3,t:.4}],[8587.4,8.1,'hedge',{h:1.7,t:.8,col:0x8a3f3a}],[8596,8.1,'wall',{h:1.8,col:0xe6dfc9}],[8596.6,12.4]],
 [[8567,7.2,'bars',{h:1.8,col:0xb9bfc1,piers:2.8}],[8579.2,7.2,'bars',{h:1.8,col:0xb9bfc1,piers:2.8}],[8579.4,8]],
 // number 268: grey slats, with the gate set back from the pavement
 [[8603.6,12.4,'panel',SLATS],[8603.6,7.6,'panel',SLATS],[8612.4,7.6,'panel',SLATS],[8613.4,11.2,'gate',{h:1.8,col:0x3f4549}],[8624,11.2,'panel',SLATS],[8625,7.6,'panel',SLATS],[8647.4,7.6,'panel',SLATS],[8647.8,14,'panel',SLATS],[8648.4,34]],
 [[8649.2,12.6,'gate',GREEN_],[8655.6,12.6]],
]
const PIECES=[
 T_.billboard(8293.6,8296.4,6.86,.85,.42,0x22402f,[['BEAULEIGH MANSIONS',.5,1.06,.22,2.5,0xf0efe6]],{posts:0}),T_.box_(8255.6,8256.1,-7,-7.5,0,1.35,0xb4332c),T_.cabinet(8386.4,-9.4,0x9aa0a2),T_.cabinet(8599,-6.6,0x3f7a55),T_.cabinet(8558,7,0xa8acad,{w:.7,h:1.1}),
 T_.sign(8408,-6.6,'n','name',2),T_.billboard(8406.9,8409.1,-6.5,1.5,.5,0xf0f1ee,[['KENILWORTH',.5,1.75,.3,1.9,0x1d2022]],{posts:2}),
 T_.roof(8406,8434,-15,-20,2.5,.16,0xdfe2e2,{posts:[7,2],fall:.2,type:12}),T_.roof(8440.4,8446,-16,-28,2.5,.16,0xeceeee,{posts:[2,4],fall:.2,type:12}),T_.roof(8468.4,8474.6,-11.6,-20,2.5,.16,0x9a4030,{posts:[2,3],fall:.25,type:12}),
 T_.box_(8507,8515.8,-8.4,-12.4,0,2.4,0xc7a677,18),T_.box_(8506.8,8516,-8.2,-12.6,2.4,2.55,0xe9e7e0),
 T_.pole(8538,-6.8,9.2),...[[8570.6,8573.4,0x3a6ea8],[8573.8,8577,0xe9e4d6]].map(([a,b,c])=>T_.billboard(a,b,-7.4,.35,1.6,c,[],{posts:0})),T_.bin(8577.6,-6.8),
 T_.billboard(8620.6,8622.4,-9,.7,1.5,0x5b3f86,[['305',.5,1.75,.5,1,WHITE],['Main Road',.5,1.2,.24,1.4,WHITE]],{posts:2}),T_.box_(8628.4,8632,-31,-34.6,0,2.7,0xeceeee),...[[8623.4,-9.4],[8623.2,-13],[8623.4,-17],[8633.8,-9.6],[8633.8,-13.4]].map(([s,d])=>T_.pot(s,d)),
 ...T_.sails(8490.4,8501,17.6,28,2,2,0x2f62b8),T_.box_(8544.2,8544.9,7.6,8.3,0,2.1,WHITE),T_.box_(8393.1,8393.6,12.6,13.1,0,1.4,0xb4332c),
]
const TREES=[
 // the railway side: street trees, the twisted one on the corner of Pine Road, the strip behind the mesh
 [8251,-8.6,8,8,DENSE],[8256.6,-8.4,8,7,DENSE],[8280.6,-13.6,5.4,5,DENSE],[8293.4,-14.4,5,3.6,DENSE],[8320,-26,9,8,DENSE],[8352,-15.4,4,3.6,DENSE],[8400,-9.4,8,11,DENSE],[8404,-10.4,6,5],[8412,-10.4,7,5.6],[8419,-10.6,6,5],[8426,-10.4,7.4,6],[8433,-10.6,6,5],[8440,-10.4,7,6],[8446.4,-10.2,5,4],
 [8489.6,-9.4,9.4,6,PALM],[8472,-22,6,5,DENSE],[8529,-17,5,4],[8548,-14,11,10,DENSE],[8556,-13,12,11,DENSE],[8565,-14,11,10,DENSE],[8573,-20,20,8,NORFOLK],[8551,-25,11,10],[8561,-27,12,10,DENSE],[8590.8,-12.6,9,8,DENSE],[8593,-10.4,7,6,DENSE],[8634.4,-10.6,17,8,NORFOLK],[8649.4,-10.4,9,6,PALM],[8627,-39,8,7],[8622,-44,9,8,DENSE],
 // the mountain side: palms, the big trees behind the mesh, the pines of Schoonzicht
 [8269,11.4,4,4.4,DENSE],[8270.4,15.4,4.2,4.4,DENSE],[8273.4,12.4,4,4.2,DENSE],[8271.8,19.4,4.4,4,DENSE],[8278,11,11,6.4,PALM],[8290,10.4,12,10],[8300,10.8,13,10],[8303.6,12.6,10,6],[8326,16,10,6.4,PALM],[8337.6,10.6,8,7,DENSE],[8350,10.4,9,8,DENSE],[8355.4,12,7,6],
 [8392.6,8.6,11,12,DENSE],[8399,9.4,11,9],[8407,9.6,12,9],[8412,9.4,10,8],[8421,9.6,12,10],[8428,9.4,11,9],[8436,9.6,14,12,DENSE],[8440.6,9.8,7,5.4,PALM],[8446,9.4,11,9],[8455,9.6,12,9],[8462,9.4,11,8],[8468,9.6,11,9],[8512.2,7.9,12,8],[8531,24,9,6,PALM],[8551.4,12.4,14,9,PINE],[8562,12.4,15,10,PINE],[8573,10.4,8,6,PALM],[8632,10,5,4.4,DENSE],[8652.6,9.6,9,7,DENSE],
]
const LAMPS=[[8268,-6.6],[8349,6.6],[8436,-6.2],[8492,-6.4],[8544.6,6.6],[8589,6.6],[8646,6.6]]
road.build({areas:['claremont','kenilworth'],fronts:FRONTS,rows:ROWS,fences:FENCES,pieces:PIECES,trees:TREES,lamps:LAMPS,
 // tar on the pavements and in the yards, brick on the drives and on the forecourt of the white offices
 paved:[[8250,8397,-13,-4,4,1],[8397,8449,-7.4,-4,4,1],[8449,8660,-13,-4,4,1],[8250,8660,4,7.4,4,1],[8283.4,8294.2,-46,-12,4,1],[8294.4,8313.6,-16.6,-12,4,1],[8313.6,8324.6,-46,-12,4,1],[8337.4,8349.8,-46,-12.6,4,1],[8349.8,8358.6,-19,-12,4,1],[8398.4,8447.6,-31,-13.4,4,1],[8463.6,8475,-40,-11,4,1],[8494.4,8507,-46,-7.6,4,1],[8520,8543.6,-23,-7.5,4,1],[8617.8,8622.4,-40,-12,4,1],[8622.6,8633.4,-31,-9,2,1],
  [8480,8541,5,17,2,1],[8480,8519,17,28,4,1],[8544.8,8551.6,5,24,2,1],[8581,8587,5,40,4,1],[8597,8603.4,5,12.6,4,1],[8612.4,8625,5,20,2,1],[8649,8656,5,40,4,1],[8346,8341,7,20,4,1],[8587.4,8595,20,69,7,1]],
 plain:[[8250,8660,-60,66]],wipe:[[8587,8596,20,70],[8467,8475,-24,-8],[8405,8435,-22,-13],[8439,8447.4,-34,-18],[8547,8584,-62,-20],[8614,8622,-32,-18]],
 centre:[[8256,8362,0,'dash'],[8406,8576,0,'dash'],[8594,8656,0,'dash']],
 bays:[[8260,8290,-7.1,-4.9,6,'along',0],[8344,8363,4.4,2.4,6.3,'along',1],[8525.8,8543.2,-22.6,-17.6,2.6,'in',0],[8482,8540,8.4,13.4,2.7,'in',0]],
 cars:[[8268,-6,1],[8287,-6,-1],[8347,-9.6,1],[8360.6,-9.4,1],[8372,-9.8,-1],[8410,-17.4,'in'],[8416,-17.4,'in'],[8425,-17.4,'in'],[8443,-22,'in'],[8486,11,'in'],[8494.4,11,'in'],[8505,11,'in'],[8527.2,-20,'in'],[8532.6,-20,'in']],
})
}
