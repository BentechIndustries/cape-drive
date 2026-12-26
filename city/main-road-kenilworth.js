'use strict' // keeps the names of the functions below out of the game's own
// Main Road through Kenilworth, from Stellenberg Avenue to Wetton Road: blocks of flats behind walls and hedges, the shops
// round Kenilworth Road and Summerley Road, and old houses further south. The middle of the road, the usual looks and the colours are those
// of city/main-road.js, the tools those of city/street-kit.js, and a place is s and d as they say there.
{
const {PI,cos,sin,abs,min,max,round}=Math
const road=CITY.southMain,{things:T_,even,YOUNG,DENSE,PLANE}=road,{base,shop,old,hall,flats,house}=road.looks
const {WHITE,CREAM,GREY,LIGHT,SLATE,CHARCOAL,BLACK,RED,BRICK,TILE,BROWN,BLUE,NAVY,YELLOW,ORANGE,GREEN,GLASS,TIN,CONCRETE,PURPLE}=road.paint
const PALM=1,GUM=2,PINE=4,SLIM=6,BUSH=7
// blocks of flats that stand on a high foot, with their eaves and balconies drawn by hand
const block={...flats,rails:false,doorless:true,sides:true,flat:false}
const eaves=(out=.7,c=WHITE)=>({wrap:'ns',bands:[[-.1,.17,out,c]]})
const dark={glass:0x2f363d,frame:WHITE,rim:.07,panes:[3,1]}

const FRONTS=[
 // ================================================ the railway side
 // Sherwood: cream flats over a high foot, round balconies on the corner, and a tall window above the porch
 [8257.6,8283,-16.2,{...block,deep:12.4,high:2.75,lift:3.5,wall:0xddceb2,trim:0xf0eadb,roof:0x5b5650,kind:4,bay:2.95,frac:.42,sill:.95,head:2.3,...eaves(.6,0xe4e6df),
  draw(k){let W=0xddceb2,R=0x2f3335;if(!k.road)return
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
 [8531,8540.5,-23.4,{...house,floors:2,high:2.7,wall:0xe3e5e6,trim:WHITE,roof:0x85888b,kind:1,bay:3.6,frac:.42,sill:1.1,head:2.1,doorless:true,sides:true,
  draw(k){if(!k.road)return;k.slab(8534.7,8540.45,0,5.3,.7,0xe3e5e6,8);k.gable('point',8537.6,5.25,3,2.15,0xe3e5e6,WHITE,{out:.72});k.saddle(8537.6,3,5.25,2.15,6,0x85888b)
   k.windows([8537.6],3.75,2.7,1.25,{...dark,from:.72,frame:0x4a4f52,panes:[3,1]});k.words('Claremont Vet',8537.6,3.25,.5,3.6,0x34545c,{out:.8});for(let [i,s] of [8536.2,8537.4,8538.6].entries())k.poster(s,.95,.95,1.25,[0x8fb23a,0xa8c43c,0x2a2c2e][i],i<2?0xf2ead2:0xd8432f,'face',.8)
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
  draw(k){if(!k.road||k.l<2.2)return;let g={bay:1.1,frame:0xf4f1e8,out:.09};for(let y=1.1;y<17;y+=3.02)k.glass(-1e5+0,1e5,y+1,1.25,0x56616a,g);k.all(k.top-.62,.16,.3,0xf4f1e8);k.all(.1,2,.12,0x9a6a4c,'brick')}}],
 // number 268: garages with two dark doors, and the grey house at the street end of the long flats behind
 [8596.8,8603.4,12.6,{...shop,deep:12.6,high:3.3,wall:0xd9d8d3,trim:0xe9e8e3,top:.2,cornice:0,draw(k){if(k.road){for(let s of [8598.5,8601.8])k.slab(s-1.35,s+1.35,.05,2.15,.05,0x33373a,12);k.words('268',8600.1,2.85,.42,1,WHITE,{back:0x3a3f43,pad:.9})}}}],
]

// buildings that stand askew to the road, or that the map has in the wrong place: a point in each, and its corners
const ROWS=[
 // Beauleigh Mansions: white, with round corners, long dark windows and a black fin
 [8300,25,{...flats,outline:[[8274,23.4],[8274.4,20.9],[8275.8,19],[8278.2,18],[8287.6,17.5],[8288.6,16.4],[8290.6,15.9],[8293,15.9],[8294.8,16.4],[8295.6,17.2],[8315.6,16.4],[8317.3,17],[8318.3,18.6],[8318.4,23.4],[8322.8,23.8],[8324.8,25.4],[8325.4,28.6],[8328.8,29.8],[8330,32],[8330,43.4],[8320.5,43],[8320.3,33.6],[8298,33.6],[8298.6,41],[8305,50],[8312,62],[8318,66],[8328.5,72],[8313,79.5],[8296,60],[8283,40]],
  floors:3,high:2.85,lift:1.85,wall:0xf0f0ed,trim:0xf8f8f5,top:.75,cornice:.1,rails:false,kind:1,bay:3.7,frac:.46,sill:1,head:2.15,dark:1,doorless:true,sides:true,
  more(k){let D=0x363d44,Y=[1.7,4.55,7.4];if(k.l<4.5)for(let y of Y)k.all(y+1,1.15,.05,D)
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
  more(k){if(!k.road||k.l<4)return;let w=min(k.l/2-.1,3);k.gable('point',k.at(0),k.top-.05,w,w*.62,0xeeeeeb,WHITE)}}],
 [8490,30,{...house,outline:[[8482.4,28.4],[8488,22.8],[8500.6,31.6],[8492.4,38.6]],floors:1,high:3.4,wall:0xeceae4,roof:0x6d7075,sides:true}],
 [8507,38,{...house,floors:1,high:3.4,wall:0xeceae4,roof:0x9aa3a8}],
 [8448,40,{...flats,outline:[[8441,39.2],[8455,39.2],[8454.5,57],[8440.6,57]],floors:4,high:2.9,lift:1.6,wall:0xeceae3,trim:WHITE,rails:false,kind:1,bay:3.4,frac:.5,top:.5}],
 // number 268: the grey house at the street end, an arched porch and a stair on its north side, galleries along the wing behind
 [8630,20,{...house,floors:2,high:3.6,lift:.45,wall:0xb3b5b6,roof:0x737b83,trim:0xeceae4,kind:1,bay:3.6,frac:.36,sill:1.2,head:2.5,doorless:true,sides:true,
  more(k){let B=0x4a3027,o={glass:0x343c43,frame:B,rim:.09,panes:[4,2],bar:B};k.band(k.top-.08,.16,.55,0xe4e4e0,13,k.ends(''))
   if(k.road&&k.l>8){k.all(0,k.top-.1,.03,0xb3b5b6,8);k.windows([8628.4,8631.6,8634.8],1.4,1.6,1.25,o);k.windows([8631.6],5.3,1.7,1.25,o)}
   else if(k.north&&k.l>20){for(let y of [.5,3.95]){k.all(y-.1,.12,1.5,0xdfe0dd);if(y>3)k.all(y,.95,1.5,0xc2c4c4,8,1.38)}k.columns(-1e3,1e3,3.4,1.35,3.8,.13,WHITE,{head:true});k.posts(-1e3,1e3,3.4,4.9,2.3,.2,1.45,WHITE,13,1.25);k.all(k.top-.35,.25,1.6,0xdfe0dd)}}}],
 // yellow-brown brick in white bands, seven floors, its narrow end to the road
 [8657,38,{...flats,floors:7,high:2.95,lift:.9,wall:0xb98a55,brick:true,trim:WHITE,rails:false,kind:1,bay:3.6,frac:.5,sill:1,head:2.2,top:.7,doorless:true,sides:true,more(k){for(let y=.85;y<k.top;y+=2.95)k.all(y-.18,.3,.1,0xe9e4d6)}}],
]

const RAILS={h:1.8,col:0x23282a,piers:3},PALE={h:1.7,col:0xb9bfc1,piers:2.8},MESH={h:1.55,col:0x23282a},LEAF={h:1.75,t:.7},GREEN_={h:1.7,col:0x2f4a3c,piers:2.8},SLATS={h:1.85,col:0x575c61}
const FENCES=[
 // ---------------- the railway side: Sherwood behind black palings on two sides, with a hedge inside
 [[8246.9,-24,'bars',RAILS],[8250.6,-12,'bars',RAILS],[8268.6,-11.6,'way',{h:1.8,col:0x23282a}],[8272.2,-11.6,'bars',RAILS],[8284,-11.8,'bars',RAILS],[8285.6,-14.5,'bars',RAILS],[8286.4,-28.6]],
 [[8252,-12.8,'hedge',{h:1.5,t:.8}],[8267.6,-12.5,'hedge',{h:1.5,t:.8}],[8267.8,-15.9,'house']],[[8273,-12.5,'hedge',{h:1.5,t:.8}],[8283,-12.7]],
 // the drive between, and the pale palings of Heatherton with a gate at either end
 [[8286.8,-12,'gate',PALE],[8294,-12,'bars',PALE],[8313.4,-12.4,'bars',PALE],[8315,-12.4,'gate',PALE],[8324.2,-12.6,'wall',{h:2.1,col:0xe3e4e2,cap:0xeceded}],[8324.6,-17]],
]
road.build({areas:['claremont','kenilworth'],fronts:FRONTS,rows:ROWS,fences:FENCES})
}
