'use strict' // keeps the names of the functions below out of the game's own
// Main Road through Kenilworth, from Stellenberg Avenue to Wetton Road: blocks of flats behind walls and hedges, the shops
// round Kenilworth Road and Summerley Road, and old houses further south. The middle of the road, the usual looks and the colours are those
// of city/main-road.js, the tools those of city/street-kit.js, and a place is s and d as they say there.
{
const {PI,cos,sin,abs,min,max,round,floor}=Math
const road=CITY.southMain,{things:T_,even,YOUNG,DENSE,PLANE}=road,{base,shop,old,hall,flats,house}=road.looks
const {WHITE,CREAM,GREY,LIGHT,SLATE,CHARCOAL,BLACK,RED,BRICK,TILE,BROWN,BLUE,NAVY,YELLOW,ORANGE,GREEN,GLASS,TIN,CONCRETE,PURPLE}=road.paint
const PALM=1,GUM=2,PINE=4,SLIM=6,BUSH=7,NORFOLK=10,LEAFY=14,LIMBS=15 // kinds of tree, as in CITY.kinds, which is filled in later
// blocks of flats that stand on a high foot, with their eaves and balconies drawn by hand
const block={...flats,rails:false,doorless:true,sides:true,flat:false}
const eaves=(out=.7,c=WHITE)=>({wrap:'ns',bands:[[-.1,.17,out,c]]})
// a house without the stoep that the game gives to houses
const plain={...house,look:'flats',rails:false,doorless:true,sides:true}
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
 // ================================================ the shops round Kenilworth Road and Summerley Road, railway side
 // the shop of the petrol station: grey, with a broad dark edge
 [8659.4,8669.6,-13.1,{...shop,high:3.6,wall:0xc4c7c9,trim:0x3f4448,top:.1,wrap:'n',bands:[[3.05,.85,.5,0x4a4f54]],
  draw(k){if(k.road){k.all(0,1,.05,0x5b6064);k.words('fill up, fresh up!',8664.4,3.5,.36,4.4,WHITE,{out:.58});k.poster(8666.8,1,3,1.7,0x6f9a4a,0xf4f1e6,'food')}else if(k.north){k.glass(-1e3,1e3,.5,2.3,0x59656c,{bay:1.7,frame:0x2f3438});k.words('FreshStop',k.near*(k.l/2-5),3.5,.4,2.6,WHITE,{back:0x3f9a4a,out:.62,from:.5})}}}],
 // Saratoga Court: two peach floors, set back above a row of shops under a thick concrete canopy that ends in a curve
 [8670.2,8709.6,-12.8,{...shop,high:4.2,wall:0xc9c4b8,trim:0xd9d6cc,top:.1,corner:[0,-6],canopy:[3.45,1.9,0xd3d0c6,{h:.62}],wrap:'s',
  over:[[[[8670.6,-17.4],[8707.4,-17.4],[8707.4,-24],[8670.6,-24]],3,{...block,flat:true,floors:3,high:3.2,wall:0xe6bf92,trim:0xe6bf92,top:.2,kind:1,bay:2.35,frac:.4,sill:1.2,head:2.6,dark:1,frame:0x5a4434,
   more(k){k.all(k.top-.14,.16,.35,WHITE);if(k.road&&k.l>20){k.all(k.top-3.05,.35,1.2,0xe9c79c);k.glass(8705.2,8707,k.top-4.6,4.2,0x4a4642,{bay:.6,rows:5,frame:0x3a3532})}}}]],
  draw(k){let D=0x3a3f43
   if(k.road&&k.l>15){k.glass(8671,8702.6,.35,2.35,0x4a535a,{bay:1.55,frame:0x55585a});k.all(0,.4,.08,0x6e6a63)
    for(let s of [8673.4,8682,8692.4,8698.8])k.slab(s-.22,s+.22,0,3.45,.16,0xd6d3ca)
    k.slab(8673.8,8681.6,2.55,1.45,1.95,0x2656a8,13,1.8);k.slab(8676,8679.6,2.6,1.35,2,0xe9a02c,13,1.9);k.words('3@1',8677.8,3.3,.75,1.5,WHITE,{out:2.03,back:0xb0322c,from:1.95,pad:.3});k.words('Digital Printing',8680.6,3.4,.24,1.5,WHITE,{out:2});k.words('Passport Photos',8674.8,3.4,.24,1.5,WHITE,{out:2})
    k.slab(8682,8692.2,2.35,1.6,1.98,0xe3e4e2,12,1.8);k.words('Head Masters',8687.1,3.45,.75,7.4,0x26282b,{out:2.03,face:1});k.words('HAIR - NAIL - BEAUTY',8687.1,2.7,.32,5.4,0x26282b,{out:2.03})
    k.slab(8692.6,8698.7,2.45,1,1.95,0x1f2124,13,1.8);k.words('MOKSH',8695.2,2.98,.55,2.6,0xe6e2d8,{out:2});k.slab(8699.2,8704.4,2.45,.95,1.95,0x26292c,13,1.8);k.words('Happy Rooster',8701.8,2.95,.42,3.6,0xf2ead8,{out:2,face:1})
    k.slab(8701.2,8702.4,.05,2.3,.12,0xb0322c);k.poster(8675.2,.5,2.2,1.6,0x2656a8,0xe9a02c,'text');k.poster(8680,.5,2,1.6,0xe9a02c,0x2656a8,'text');k.words('SARATOGA COURT',8701.6,3.78,.24,5.6,0x2b2d30,{out:1.98})
    for(let s of [8678.4,8690.6,8697.6])for(let e of [-.45,-.15,.15,.45])k.slab(s+e-.025,s+e+.025,.05,2.4,.16,0xe4e4e0)}
   else if(k.road||k.south){k.glass(-1e5,1e5,.7,2.2,0x49545c,{bay:1.3,frame:D});k.all(2.5,1,.25,0x2f62b8);if(k.l>2.2)k.words('The POOL TEAM',k.at(0),2.98,.42,min(3.4,k.l-.8),WHITE,{out:.32})}}}],
 // the bicycle shops on the other corner of Kenilworth Road: mauve grey, white windows, a thin canopy
 [8723.2,8740.4,-13.3,{...old,floors:2,high:3.45,wall:0x8a8690,trim:WHITE,roof:0x8d9194,flat:false,corner:[2,0],wrap:'n',kind:1,bay:2.4,frac:.48,sill:.75,head:2.25,dark:1,canopy:[3.2,1.9,0xe4e5e4,{h:.16}],
  draw(k){k.band(k.top-.1,.16,.4,WHITE,13,k.ends('ns'));if(k.road&&k.l>8){k.slab(8723.4,8730,3.75,1.35,1.98,0x17191b,13,1.75);k.words('cannondale',8726.8,4.4,.72,5.4,0x8fd13f,{out:2.02})
    k.poster(8728.2,.55,3.6,2.4,0x4a6a8c,0xe6e8ea,'plain');k.slab(8730.6,8731.8,.05,2.5,.05,0x26282b);k.slab(8732.2,8736.6,2.4,.55,.1,0xb0322c);k.glass(8732.2,8736.6,.7,1.7,0x2c3236,{bay:2.2,frame:0x26282b});k.slab(8737.4,8739.6,.05,2.6,.05,0x3a2f2a)
    k.words('KYRIACOS PLACE',8738.4,3.28,.34,3.4,0x3f4448,{out:2.02,back:0xe9e8e3,from:1.9});for(let s of [8731,8737])k.slab(s-.03,s+.03,5,3.6,.6,0xd9dadb,13,.54)}
   else if(k.north&&k.l>4){k.slab(-1e3,1e3,.6,2.3,.06,0x26292c);k.words('OLYMPIC CYCLES',0,2.4,.6,min(6,k.l-1.4),WHITE,{out:.1})}else if(k.road)k.glass(-1e5,1e5,.2,2.6,0x39434a,{bay:1.2,frame:0x26282b})}}],
 // the dry cleaners: white, with purple edges and a purple arch on the parapet
 [8740.5,8761.4,-13.7,{...old,floors:2,high:3.75,top:1.5,cornice:0,wall:0xeeedea,trim:0x5b3f96,kind:0,sides:true,canopy:[3.45,1.5,0x5b3f96,{h:.42}],
  panes:[[[8741.9,8743.8,8746.2,8748.1,8754.6,8756.5,8758.4,8760.2],5.05,1.05,1.1,{glass:0x59636a,frame:0xe9e8e4,panes:[3,4],rim:.06}],[[8751.4],5.05,2.4,1.1,{glass:0x59636a,frame:0xe9e8e4,panes:[7,4],rim:.06}]],
  draw(k){let P=0x5b3f96;k.all(k.top-.22,.26,.2,P);k.all(6.95,.45,.1,P);if(!k.road)return
   k.shape([[8748.8,7.4],[8749.8,7.75],[8751.4,7.95],[8753,7.75],[8754,7.4]],0x7f66b8,.14);for(let s of [8745,8749.4,8753.4,8757.6])k.slab(s-.14,s+.14,4.2,2.75,.1,0xb9bbbd)
   k.words('KEN',8755.8,8.05,.75,1.9,P,{out:.08});k.words('DRY CLEANERS / LAUNDRY',8759,8.05,.4,3.9,P,{out:.08})
   k.glass(8740.9,8760.9,.35,2.2,0x4a545b,{bay:1.35,frame:0x8b9094});k.all(0,.4,.08,0xc9c4bc);for(let [a,b,c,w,i,z] of [[8740.9,8744.6,0x232528,'HOOKA MASTER',0xf0ede4,2.8],[8745,8749,WHITE,'KEN DRY CLEANERS',P,3.2],[8749.6,8753.2,WHITE,'LAUNDRY',P,2.1],[8753.8,8757.6,0x8f9a92,'Pet Food & Co',0x2b3230,2.8]]){k.slab(a,b,2.6,.75,.14,c);k.words(w,(a+b)/2,2.98,.4,z,i,{out:.18})}
   k.poster(8747,.5,3,1.6,0xdfe2e6,P,'plain');k.poster(8752.4,.5,1.6,.9,P,WHITE,'plain');k.poster(8755.6,.5,3,1.9,0x6f8a78,0xf0ede4,'text');k.poster(8759.8,.5,1.4,2,0xc8573a,0xf0ede4,'food');k.awning(8760,8761.3,3,.5,1,WHITE)}}],
 // number 317: black shop fronts with white ends, below a grey floor with a brown tiled roof
 [8764,8786.6,-12.7,{...shop,high:5.2,wall:0x26282b,trim:WHITE,top:.12,deep:3,
  over:[[[[8762.6,-15.7],[8786.6,-15.7],[8786.6,-28],[8762.6,-28]],2,{...plain,floors:2,high:3.75,wall:0x8b8f94,roof:0x7f5c46,trim:WHITE,kind:1,bay:3,frac:.6,sill:1.2,head:2.5,more(k){if(k.road)for(let s of [8766.4,8771.6,8776.8,8782])k.gable('round',s,5.25,1,.75,WHITE,WHITE,{out:2})}}]],
  draw(k){if(!k.road)return;k.all(3.75,1.45,.3,0x1d1f22);k.all(0,.65,.12,0xa8abad);for(let [a,b] of [[8764.8,8766.6],[8767.4,8769.3],[8773.4,8775.2],[8775.8,8778.4],[8779,8781.6],[8782.4,8785.6]])k.glass(a,b,.7,2.75,0x4a5358,{bay:1.6,frame:WHITE,out:.12});k.slab(8769.9,8772.9,0,3.5,.05,WHITE);k.glass(8770.2,8772.6,.3,2.9,0x33393d,{bay:1.2,frame:0x26282b,out:.1})
   for(let s of [8764,8786.3])k.slab(s,s+.3,0,5.3,.7,WHITE);k.words('SPECIALIZED',8769.4,4.6,.55,3.9,WHITE,{out:.36});k.words('KENILWORTH',8770.4,4.05,.24,1.9,WHITE,{out:.36});k.words('Freewheel Cycology',8780.6,4.6,.6,5.4,WHITE,{out:.36});k.words('Dedicated Service Excellence',8780.6,4.05,.24,3.8,WHITE,{out:.36})}}],
 // the fishing shop and the food shop on the corner of Summerley Road, under one ribbed black edge
 [8787,8799,-15,{...shop,high:5.9,wall:0xa9adb0,trim:0x26282b,top:.1,bands:[[4.1,1.9,.9,0x26282b,12]],
  draw(k){if(!k.road)return;let L=[0xd9e4e8,0x3f8fc0,0xe6e4dc,0xe0893a,0x4a6a5a,0x8b9094,0xe6e4dc,0x2b5fa8];k.glass(8787.4,8797,1.35,2,0x515b61,{bay:1.35,frame:0xd9dadb});L.forEach((c,i)=>k.slab(8787.4+i*1.2,8788.5+i*1.2,3.4,.65,.1,c));k.all(0,1.2,.1,0xc6c8c8,'brick');for(let i=0;i<5;i++)k.slab(8787.7+i*1.9,8789.1+i*1.9,1,.3,.4,0x4a5a3c)
   k.slab(8797.4,8798.6,.05,2.6,.05,0x5b6064);k.words('UPSTREAM FLYFISHING',8791.8,5.05,.55,4.8,0x2b4f8f,{out:1.02,back:0xeceef0,from:.9});k.words('YETI',8797.4,5.05,.6,1.1,WHITE,{out:1.02,back:0x23365c,from:.9})}}],
 [8799,8811.4,-15.2,{...shop,high:5.9,wall:0xb3b6b8,trim:0x26282b,top:.1,corner:[0,6.4],wrap:'s',bands:[[4.1,1.9,.9,0x2b2e31]],
  draw(k){if(k.road&&k.on(8801)){k.glass(8799.4,8805,.4,3.1,0x33393d,{bay:1.9,frame:0x26282b});k.words('WOOLWORTHS FOOD',8802,5.05,.5,5,WHITE,{out:.98});k.words('Local',8805,5.05,.4,.9,WHITE,{out:.98});k.rail(8799.6,8805,.1,1,1.3,0x26282b)}
   else if(k.l>4&&(k.road||k.south)){let s=k.at(0);k.words('W',k.l<10?k.at(-1.4):s,2.2,1.5,1.5,0x1d1f22,{out:.08});k.words('WOOLWORTHS FOOD',s,5.05,.5,min(5,k.l-1.5),WHITE,{out:.98})}}}],
 // Pam Golding on Main: red brick and glass behind white frames, with grey slats across them and a flat white roof that sails out over the top floor
 ...[[8826.8,8838.8,-17.2,0],[8838.8,8846.6,-20.6,1],[8846.6,8872,-16.4,2]].map(([a,b,d,i])=>[a,b,d,{...shop,floors:3,high:3.65,top:.4,wall:i===1?0x59656d:0x9c4a34,brick:i!==1,trim:WHITE,sides:true,
  over:[[i===1?[[a,-21.6],[b,-21.6],[b,-31],[a,-31]]:[[a+1,d-2],[b-(i?2:0),d-2],[b-(i?2:0),-31],[a+1,-31]],4,{...shop,floors:4,high:3.56,top:.1,wall:0x9c4a34,brick:true,more(k){k.all(1.1+k.top-3.2,1.7,.06,0x56646d);k.band(k.top-.1,.34,i===1?.4:1.5,0xf4f4f1,13,k.ends('ns'))}}]],
  draw(k){let G=0x56646d,B=0x9c4a34,W=0xf4f4f1,R=0x8b8f93
   if(i===1){if(k.road){k.glass(a+.2,b-.2,.1,11.2,G,{bay:1.9,rows:8,frame:0xc9cdd0});for(let y of [3.9,7.5])k.all(y,.35,.2,W)}return}
   if(!k.road){if(k.north&&i===0){for(let y of [5,8.6])for(let q of even(-k.l/2+2,k.l/2-2,min(5,round(k.l/6))))k.windows([q],y,1.3,1.5,{...dark,rim:.05,frame:0x3a3f44,panes:[1,1]})}return}
   k.glass(a+.3,b-.3,.15,3.3,0x3c464d,{bay:2,frame:0x26292c});for(let y of [4.9,8.4])k.glass(a+.6,b-.6,y,2.4,G,{bay:1.65,frame:0x3a4046});let P=i?[8849.4,8854.4,8859.3,8864.4,8869.2]:[8832.4,8837.2]
   for(let s of i?[8851.9,8856.9,8861.9,8866.8]:[8835])k.slab(s-.75,s+.75,4.5,6.4,.16,B,'brick')
   k.all(3.55,1.35,1.3,W);k.all(7.95,.35,1.2,W);k.all(10.6,1.25,1.3,W);for(let s of [a,b])k.slab(s-.6,s+.6,3.55,8.3,1.3,W);for(let s of P)k.slab(s-.55,s+.55,4.9,5.7,1.22,R,21,1.1);k.rail(-1e5,1e5,8.3,1,1.15,0x9fb0b8)
   if(i){for(let [s,w] of [[8852,7],[8859,6.4]])k.slab(s-w/2,s+w/2,2.75,.75,.16,0x1d1f22);k.words('PAM GOLDING',8851.4,3.2,.36,3,WHITE,{out:.2});k.words('PROPERTIES',8851.4,2.88,.18,1.6,WHITE,{out:.2});k.words('Sorbet',8858.4,3.1,.5,1.8,WHITE,{out:.2,face:1});k.words('BOOTLEGGER',8866,4.2,.44,4.6,0x9aa0a4,{out:1.34,face:1});k.words('Dudobi',8861.6,11.25,.7,2.9,0x3a5a86,{out:1.34});k.words('Olarm',8867.4,11.25,.75,2.8,0x24272b,{out:1.34})
     for(let s of [8849.4,8853.6])k.poster(s,.5,2.2,1.9,0xe6e8e6,0x2f6a4a,'text');k.flag('KENILWORTH',8847.6,4.8,6.2,.7,WHITE,0x3f7a55,{out:1.35})
     }else k.words('PAM GOLDING ON MAIN',8834.4,11.25,.45,6.6,0x5b6064,{out:1.34})}}]),

 // ================================================ the mountain side of the shops
 // Prabhako House and its neighbours: one long red canopy, with a white arch over the door; two blocks of flats stand back above it
 [8753.4,8781.2,10.8,{...shop,deep:19,high:4.4,wall:0xd6d0c1,trim:0xe9e6dc,top:.1,
  over:[[[[8753.6,11.4],[8762.8,11.4],[8762.8,28.8],[8753.6,28.8]],2,{...block,floors:2,high:3.6,wall:0xe3dcc9,trim:WHITE,roof:0x3f3d3c,kind:0,more(k){k.band(k.top-.1,.16,.55,WHITE,13,k.ends('ns'));if(k.north)k.windows([k.near*(k.l/2-2)],k.top-1.9,1.3,1.2,dark)}}],
   [[[8765,14.8],[8777.4,14.8],[8777.4,29.6],[8765,29.6]],3,{...block,floors:3,high:3.3,wall:0xd9d3c4,trim:WHITE,roof:0x3f3d3c,kind:1,bay:3.1,frac:.62,sill:1,head:2.7,more(k){k.band(k.top-.1,.16,.6,WHITE,13,k.ends('ns'));if(k.road){k.all(k.top-2.85,.15,1.7,WHITE);k.all(k.top-2.7,1.05,1.7,0xeeece6,8,1.55)}}}]],
  draw(k){let R=0xa8322e;k.band(3.35,1.2,2.2,R,12,k.ends('ns'));if(!k.road)return;let W=0xe9e6dc
   k.slab(8761.2,8766.4,3.3,1.55,2.3,0xe3e4e4,12,2.05);k.shape([[8762.5,3.3],[8762.7,3.75],[8763.1,4.05],[8763.8,4.2],[8764.5,4.05],[8764.9,3.75],[8765.1,3.3]],0x4a4f53,2.34);k.words('274',8763.8,4.58,.3,.8,0x3a3f43,{out:2.34})
   let S=[[8753.7,8759.2,0x5f9a3c,'Salmon House',0xc8402c,3.4],[8759.6,8762.4,0x1f2a28,'CELLULAR WORLD',0xd9b44a,2.3],[8765.6,8770,0x2b2724,'RANA',0xe6d8b0,1.6],[8770.4,8774.2,0x26292a,'Wanderlust',0xd9dcd8,2.4],[8774.5,8780.9,0x2a2320,'Selana Nature',0xd6a04a,2.6]]
   for(let [a,b,c,w,i,z] of S){k.slab(a,b,2.65,.65,.12,c);k.words(w,(a+b)/2,2.98,.42,z,i,{out:.16,face:w==='CELLULAR WORLD'?0:1})}
   k.glass(8753.9,8759,.7,1.85,0x47545a,{bay:1.7,frame:WHITE});k.slab(8756.8,8757.9,.05,2.4,.14,WHITE);k.poster(8760.4,.4,1.4,2.1,0x8fa6c8,0x2b3f6b,'plain');k.poster(8761.9,.4,1,2.1,0x6f86b8,WHITE,'plain')
   k.words('Prabhako House',8763.8,2.75,.34,1.9,0x26282b,{out:.1,back:WHITE,face:1});k.slab(8762.9,8764.7,.05,2.25,.08,0xeceae4);k.glass(8765.8,8769.8,.7,1.7,0x3f4a48,{bay:1.3,frame:0x5b4a3a});k.awning(8765.5,8770.1,2.75,.75,1.3,0xd9a94a)
   for(let s of [8771.4,8773.2])k.windows([s],.8,1.35,1.7,{arch:true,glass:0x47545a,frame:WHITE,rim:.08,panes:[2,1]});k.slab(8774.4,8781,0,2.65,.07,0x6b4236,'brick');k.glass(8775.4,8780,.65,1.8,0x3a3430,{bay:1.15,frame:0x6b3f28,out:.12})}}],
 // two storeys of verandas on white columns: massage and glasses upstairs, a green shop below
 [8784.2,8796.2,10.5,{...old,floors:2,high:3.4,wall:0x4e5154,trim:WHITE,roof:0x3f4144,flat:false,kind:1,bay:3,frac:.42,sill:.6,head:2.3,
  draw(k){if(!k.road)return;let W=0xe6e4dd;k.veranda({y:3.3,top:6.35,out:1.5,gap:3.95,c:W,rail:[0x8f8d86,.95,'solid'],post:[.17,W,{head:true}],upper:[.24,W],roof:[W,.3,.35]});for(let s of [8784.5,8785.1,8788.5,8792.1,8795.9])k.slab(s-.13,s+.13,4.5,1.9,1.42,W,13,1.16)
   k.words('NAKHA THAI MASSAGE',8786.6,4.05,.42,3.1,0x3a4a3c,{out:1.56,back:WHITE,from:1.45});k.words('OPTOMETRIST',8794,4.15,.42,2.7,0x2f4f8f,{out:1.56,back:WHITE,from:1.45});k.words('TOMLINSON',8794,3.75,.2,1.5,0x8a93a0,{out:1.6})
   k.slab(8784.6,8788.2,.1,.85,.6,0x5f6450);k.glass(8784.6,8788.2,.95,1.7,0x5a4f38,{bay:.9,frame:0xd9d6cc,out:.6});k.slab(8784.6,8788.2,2.65,.6,.6,0x5f6450);k.words('wildsprout',8786.4,.52,.4,2.3,WHITE,{out:.66});k.slab(8788.8,8791.6,.05,3.1,.06,0x6b7064);k.slab(8789.6,8790.6,.05,2.3,.1,0x1f2f3c)
   k.glass(8792.4,8795.8,.3,2.8,0x6f7a7c,{bay:.35,rows:7,frame:0xe9e8e4});k.all(0,.25,1.55,0x9da0a2)}}],
 // the hairdresser: brown brick under shingles, a navy gable at either end and a small one of brick over the door
 [8797.6,8811.4,10.8,{...plain,deep:9,floors:1,high:3.5,wall:0x6b4a3c,brick:true,roof:0x77766f,trim:0x3a4250,kind:0,
  draw(k){let N=0x3a4660;if(!k.road)return;for(let s of [8800.2,8808.8]){k.gable('point',s,3.35,2.55,3.7,N,0x2b3446,{out:.35,w:.26});k.windows([s],4.6,.42,1.2,{...dark,from:.4,panes:[1,3],rim:.05})}k.gable('point',8804.6,3.3,1.35,2.5,0x6b4a3c,0x2b3446,{out:.3,w:.2})
   for(let [a,b] of [[8798.2,8800.8],[8801.4,8803.2],[8806,8807.8],[8808.4,8811]]){k.slab(a-.1,b+.1,.35,.6,.1,N);k.glass(a,b,.95,1.35,0x3f4a50,{bay:1.4,frame:N,out:.1});k.awning(a-.15,b+.15,3,.75,.95,0xa9adb0)}
   k.slab(8803.8,8805.4,.05,2.7,.05,0x2a2422);k.words('CARLTON HAIR',8809.8,2.35,.22,1.9,0x3a4250,{out:1})}}],
 // the chemist and the shops beside it: one broad pale ribbed edge from the round corner of Mains Avenue to Ken Court
 [8837.6,8874.4,10.4,{...shop,high:5.2,wall:0xc9c5bb,trim:0xd3d2cc,top:.15,corner:[-3.4,0],wrap:'n',bands:[[3.95,1.55,1.5,0xcfd0cb,12]],
  draw(k){let N=0x24305c;if(k.road&&k.l>15){
    k.glass(8841.4,8853.2,.6,3.15,0x4d5960,{bay:1.75,frame:N});k.glass(8853.8,8858.4,.05,3.7,0x434e55,{bay:1.5,frame:0x33373a});for(let s of [8841,8847.3,8853.5])k.slab(s-.3,s+.3,0,3.95,.2,0xd3cdc2);k.slab(8841.4,8858.4,3.2,.7,.12,N)
    k.slab(8841.4,8851.4,4.1,1.25,1.62,N,13,1.45);k.words('CLICKS',8847,4.72,.95,5,WHITE,{out:1.66});k.words('CLICKS',8850.2,2.95,.4,1.9,WHITE,{out:.18})
    k.glass(8859,8861,.55,2.2,0x5b6a5c,{bay:1.1,frame:0xe9e7e0});k.slab(8861.4,8862.6,.05,2.5,.08,0x26282b);k.glass(8863.4,8865,.55,2.2,0x4a5357,{bay:1,frame:0xe9e7e0});k.words('BOOKSHOP',8860.6,3.15,.42,3,WHITE,{back:0x1d1f22,pad:.6});k.slab(8859.6,8863.4,3.95,1.65,1.62,0x1d1f22,13,1.45);for(let [w,y,z] of [['FORTUNATE',5.2,2.8],['FINDS',4.75,1.5],['BOOKSHOP',4.3,2.6]])k.words(w,8861.5,y,.34,z,WHITE,{out:1.66})
    k.slab(8865.4,8874.3,0,3.95,.05,0xc4c0b6,12);k.glass(8866.2,8868.6,.6,2.4,0x6a6a66,{bay:1.2,frame:0xd9d6cc,out:.1});k.slab(8869.1,8870.4,.05,2.9,.1,0x8a2f5c);k.glass(8871,8873.8,.6,2.4,0x6a6a66,{bay:1.4,frame:0xd9d6cc,out:.1});k.slab(8866,8871.4,4.1,1.3,1.62,0x4a4e52,13,1.45);k.words('therapy',8868.7,4.75,.8,3.6,0xe9eaea,{out:1.66})}
   else if(k.north||k.road){k.glass(-1e5,1e5,.6,3.15,0x4d5960,{bay:1.6,frame:N});if(k.north&&k.l>8){let q=k.near*(k.l/2-3.6);k.slab(q-3,q+3,4.1,1.25,1.62,N,13,1.45);k.words('CLICKS',q,4.72,.95,4.4,WHITE,{out:1.66})}}}}],
 // Ken Court: a thick pale canopy with a railing round the terrace on it, and one floor set back under a tiled roof
 [8874.6,8902.2,10.4,{...shop,high:4.3,wall:0xcfccc4,trim:0xd9d6cd,top:.05,wrap:'s',canopy:[3.6,2.1,0xd9d5cb,{h:.75}],
  over:[[[[8884.6,13.6],[8901.6,13.6],[8911,24.4],[8905,29.6],[8898.4,21.8],[8884.6,21.8]],2,{...block,floors:2,high:3.48,wall:0xc9b9a0,roof:0x837c70,trim:WHITE,kind:1,bay:3,frac:.5,sill:1.5,head:2.9,more(k){k.band(k.top-.1,.16,.6,0x6e6558,13,k.ends('ns'))}}]],
  draw(k){if(k.road||k.south){for(let y of [.35,.68,1])k.band(4.35+y,.04,2.05,0x7f868a,13,k.ends('s'),2.01);k.posts(-1e5,1e5,2.3,4.3,1.1,.05,2.05,0x7f868a,13,2)}
   if(!k.road){if(k.south&&k.l>5)k.glass(-k.l/2+1,k.l/2-1,.5,2.9,0x59646a,{bay:1.6,rows:2,frame:0x9aa0a3});return}if(k.l<8)return
   let T=0xa85a3c;k.all(0,.55,.06,T,11);k.glass(8875.2,8901.6,.55,2.9,0x4d5458,{bay:1.65,rows:1,frame:0x4a4038});for(let s of [8881,8886.6,8892.4,8897])k.slab(s-.2,s+.2,0,3.5,.14,0xb9b7b0);for(let s of [8876.4,8878.2])k.slab(s-.8,s+.8,.6,1.9,.09,0xdfe0de)
   k.slab(8880.6,8894.4,3.55,1.75,2.2,0xa3a9b2,12,2.05);k.words('Oakhurst',8890,4.5,1.25,6.4,WHITE,{out:2.24,face:1});k.words('farm shop',8883.7,4.35,.75,4,WHITE,{out:2.24});k.words('KEN COURT',8897.6,4,.36,2.7,0xe9d8c4,{out:2.16,back:0xb0563c,from:2.05})}}],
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
 // Kenmain Gardens: grey, three floors over garages between piers of brick, under a white moulding
 [8688,28,{...block,floors:4,high:2.8,lift:.25,wall:0xbfc3c7,roof:0x83888c,kind:1,bay:3.3,frac:.42,sill:.9,head:2.1,dark:1,
  more(k){k.band(k.top-.1,.16,.7,WHITE,13,k.ends(''));if(!k.road||k.l<4)return;k.all(0,2.6,.05,0xbfc3c7,8);k.all(5.45,.2,.75,WHITE);k.all(2.75,.22,.6,WHITE);let n=max(2,round(k.l/2.6));for(let i=0;i<=n;i++){let q=(i/n-.5)*(k.l-.6);k.part(q,.02,0,2.7,.55,.14,0x9a5a40,'brick');if(i<n)k.part(q+(k.l-.6)/n/2,.02,.05,2.2,(k.l-.6)/n-.8,.08,0x2b2e31,12)}if(k.l>8)k.words('KENMAIN GARDENS',k.at(0),5.85,.3,4.6,0x2b2e31,{out:.8})}}],
 // the grey flats between the trees on the corner of Myrtle Road
 [8729,36,{...block,floors:3,high:2.85,lift:.8,wall:0xbcc2c8,roof:0x74797d,kind:1,bay:3.3,frac:.46,sill:.9,head:2.1,dark:1,more(k){k.band(k.top-.1,.16,.7,WHITE,13,k.ends(''))}}],
 // the dark cafe on the corner of Mains Avenue, and the white block behind it
 [8822,30,{...shop,floors:1,high:4.4,wall:0x2b2e31,trim:0x232629,top:.15,doorless:true,more(k){if(k.l<4)return;k.band(3.3,.85,1.6,0x232629,13,k.ends(''));if(!k.north&&k.l>12){k.glass(-1e5,1e5,-1.6,4.8,0x3f4a50,{bay:1.7,rows:2,frame:0x26292c});let q=k.near*(k.l/2-4);k.words('KAUAI',k.at(q),3.72,.5,2.2,WHITE,{out:1.66});k.words('KAUAI',k.at(q-k.near*9),3.72,.5,2.2,WHITE,{out:1.66})}}}],
 [8836,51,{...flats,floors:4,high:3.1,wall:0xefeeea,trim:WHITE,rails:false,kind:1,bay:2.8,frac:.62,sill:.8,head:2.2,dark:1,top:.7}],
 // ---------------- south of the shops, railway side: cream flats behind the flowering hedge, low grey houses under orange tiles, a long white bungalow
 [8892,-36,{...block,floors:4,high:2.85,lift:.3,wall:0xe9e0c4,trim:WHITE,roof:0x7d7467,kind:1,bay:3.2,frac:.5,dark:1,more(k){k.band(k.top-.1,.16,.6,WHITE,13,k.ends(''));if(k.road&&k.l>4)for(let i=0;i<4;i++){let y=k.top-11.2+2.85*i,q=k.l/2-.2;k.balcony([[k.at(-q),0],[k.at(-q),1.2],[k.at(q),1.2],[k.at(q),0]],y,{c:0xe9e0c4,high:.9})}}}],
 ...[[8920,-70],[8945,-72]].map(([s,d])=>[s,d,{...block,floors:4,high:2.85,lift:.4,wall:0xe9e2cc,trim:WHITE,roof:0x6e675e,kind:1,bay:3.1,frac:.45,dark:1}]),
 // Brooks & Michaels: a low grey house under a tiled roof with a chimney, and two gables with white slats
 [8921,-28,{...plain,floors:1,high:3.1,wall:0xaaa6b0,roof:0xc07048,trim:WHITE,kind:4,name:'',top:.05,more(k){if(!k.road||k.l<6)return;let R=0xc07048
  k.hip(k.at(-k.l/2),k.at(k.l/2),-14.2,0,k.top,3.2,R);
  for(let q of [-k.l*.27,k.l*.27]){let s=k.at(q);k.gable('point',s,2.9,2.4,1.7,0x8f8b98,WHITE,{out:.45});k.saddle(s,2.4,2.9,1.7,6,R,{trim:WHITE});for(let e of [-1.35,-.68,0,.68,1.35])k.slab(s+e-.08,s+e+.08,2.95,1.62*(1-abs(e)/2.4)-.1,.5,WHITE)}}}],
 [8948,-30,{...plain,floors:1,high:3.1,lift:.9,wall:0xeceae5,roof:0x857b6e,trim:WHITE,kind:1,bay:2.9,frac:.5,sill:1,head:2.1}],
 // ---------------- and on the mountain side: Norfolk House, and the two old blocks behind the bare trees
 [8930,20,{...block,floors:3,high:2.9,lift:.25,wall:0xe9e8e4,trim:WHITE,roof:0xa9adae,kind:1,bay:3.3,frac:.55,sill:.8,head:2.1,
  more(k){k.band(k.top-.12,.2,.85,WHITE,13,k.ends(''));if(k.road&&k.l>4&&k.l<11)for(let i=1;i<3;i++){let y=k.top-8.7+2.9*i,q=k.l/2-.1;k.balcony([[k.at(-q),0],[k.at(-q),1.5],[k.at(q),1.5],[k.at(q),0]],y,{c:0xefeeea,high:.95});if(i<2&&k.l>5.5)k.words('NORFOLK HOUSE',k.at(0),y+.48,.4,min(4,k.l-1.4),0x3a3f44,{out:1.56,face:1})}}}],
 [8985,21,{...flats,floors:3,high:2.95,lift:.6,wall:0xe6dfc2,trim:0xf0ecdc,rails:false,kind:1,bay:3.5,frac:.55,sill:.8,head:2.1,dark:1,top:.7,doorless:true,sides:true,
  more(k){let F=0x3a2f2a;if(!k.road||k.l<6)return;k.all(k.top-.25,.2,.12,0xf0ecdc);for(let q of [-.7,.7])k.slab(k.at(q)-.14,k.at(q)+.14,.4,k.top+.5,.5,0xf0ecdc);k.glass(k.at(-.5),k.at(.5),2.6,k.top-3.4,0x434b50,{bay:.5,rows:6,frame:F})}}],
 // the grey house behind the pole fence and its trees
 [8992,-28,{...plain,floors:2,high:3,lift:.3,wall:0xaeb0b2,roof:0x62605e,trim:WHITE,kind:4}],
 // ================================================ from Hillbrow Road to Wetton Road, railway side
 [9025,-24,{...plain,floors:2,high:3,wall:0xbab6ae,roof:0x8f8578,trim:WHITE,kind:1,bay:3.4,frac:.42}],
 [9064,-25,{...plain,floors:1,high:3.2,wall:0xd9cdb8,roof:0xa8644a,trim:WHITE,kind:4}],
 // Mount Oak: grey flats over garages, a bay with two storeys of corner windows, and a white gabled top floor behind a terrace
 [9083,-26,{...flats,outline:[[9077,-17.6],[9090.2,-17.4],[9090.4,-35.6],[9077.2,-35.2]],floors:3,high:2.8,wall:0xd3d4d5,trim:0xdfe0e0,rails:false,kind:1,bay:3.4,frac:.36,top:.15,cornice:.05,doorless:true,sides:true,
  over:[[[[9078,-19.6],[9089.2,-19.6],[9089.2,-34.6],[9078,-34.6]],4,{...flats,floors:4,high:2.76,wall:0xeeeeec,trim:WHITE,rails:false,kind:0,top:.05,doorless:true,sides:true,more(k){if(k.road){k.glass(9079.6,9088.4,.5+k.top-2.5,1.6,0x4a565f,{bay:1.5,frame:WHITE});k.saddle(k.at(0),k.l/2,k.top-.05,1.9,15,0xc9cccd);k.gable('point',k.at(0),k.top-.05,k.l/2,1.9,0xf1f1ef,WHITE)}}}]],
  more(k){k.rail(-1e5,1e5,k.top,1,.05,0x3a4046);if(!k.road)return;let W=0xd3d4d5;k.all(0,k.top-.1,.04,W,8);k.slab(9077.4,9090,0,2.2,.07,0xa9abac);for(let s of [9079.4,9082.6,9085.8,9088.6])k.slab(s-1.2,s+1.2,.05,2,.1,0xc4c6c7,12)
   for(let y of [3.5,6.2]){k.windows([9079.4,9080.6],y,.8,.7,{...dark,panes:[1,1]});k.windows([9083.6],y-.2,2.1,1.3,dark);k.slab(9086.6,9089.4,y-1,2.7,.9,W);k.glass(9086.9,9089.1,y,1.3,0x4a565f,{bay:.8,frame:WHITE,out:.96})}k.slab(9085.4,9085.8,2.2,6.1,.3,W)}}],
 // Brentwood: three white floors under one brown roof, with three stacks of balconies let into the wall
 [9116,-27,{...block,outline:[[9100.2,-18],[9131.8,-17.4],[9132.2,-34],[9100.8,-34.4]],floors:3,high:2.95,lift:.4,wall:0xf0efea,roof:0x86705c,kind:1,bay:3.3,frac:.45,dark:1,
  more(k){k.band(k.top-.1,.18,.7,WHITE,13,k.ends(''));if(!k.road)return;k.all(0,k.top-.1,.03,0xf0efea,8);let F={glass:0x39424a,frame:0x3a3a3c,rim:.07,panes:[2,2],bar:0x3a3a3c};[.4,3.35,6.3].forEach((y,i)=>{for(let [a,b] of [[9100.8,9104.6],[9113,9116.2],[9116.4,9119.6],[9127.6,9131.4]]){k.slab(a,b,y+.05,2.45,.06,0x6f7478);k.slab(a+.5,a+1.6,y+.05,2.1,.09,0x33383d);k.balcony([[a,0],[a,.75],[b,.75],[b,0]],y,{c:0xf4f4f0,high:.6,rail:[0x2b2f33,.4],slab:[.18,WHITE]})}
   k.windows([9106.6,9110.6,9122.2,9125.8],y+.95,2.1,1.3,F)});for(let s of [9110.6,9122.2]){k.slab(s-.9,s+.9,0,2.7,.1,0xf0efea);k.windows([s],.3,1.2,2.2,{...F,arch:true,frame:0xa8644a,from:.1})}}}],
 // Ivelton: off-white with a dark roof, its top floor back behind a terrace with round fins
 [9166,-25,{...flats,floors:2,high:3,lift:.3,wall:0xd6d3cb,trim:0xe3e1da,rails:false,kind:1,bay:3.3,frac:.55,dark:1,top:.55,cornice:.05,doorless:true,sides:true,
  over:[[[[9155.4,-15.4],[9179.4,-14.6],[9178,-43],[9167,-42.6],[9166.4,-35.6],[9154,-34]],3,{...block,floors:3,high:2.95,lift:.3,sill:1.1,head:2.35,wall:0xcfccc4,roof:0x4a4b4d,trim:WHITE,kind:1,bay:3,frac:.6,dark:1,more(k){k.band(k.top-.1,.16,1.1,0xdedcd5,13,k.ends(''))}}]],
  more(k){if(!k.road||k.l<8)return;let F={glass:0x39424a,frame:0x4a3a30,rim:.08,panes:[3,1],bar:0x4a3a30};k.all(0,k.top-.1,.03,0xd6d3cb,8);for(let y of [1,4]){k.windows([9155.8,9163.6],y,2.2,1.35,F);k.slab(9157.8,9161.8,y-.9,2.9,.7,0xd6d3cb);k.glass(9158.2,9161.4,y,1.3,0x39424a,{bay:1,frame:0x4a3a30,out:.76});k.glass(9166.4,9171.6,y-.3,1.9,0x4a5a63,{bay:1,frame:0xd9dadb,out:.09});k.glass(9172.8,9178.8,y-.3,1.9,0x4a5a63,{bay:1,frame:0xd9dadb,out:.09})}
   for(let s of [9156.6,9162.6,9168,9173.4])k.slab(s-.16,s+.16,k.top-.1,1.7,1,0xd6d3cb,13,-.9)}}],
 ...[[9190,-30,2],[9190,-43,1]].map(([s,d])=>[s,d,{...plain,floors:1,high:3.2,wall:0xe9e8e4,roof:0x565b60,trim:WHITE,kind:4}]),
 // Essex House: four floors of long windows over an open foot, an outside stair curling up its north side
 [9210,-28,{...flats,outline:[[9204.4,-18.4],[9217.2,-20.6],[9216.6,-41.4],[9204.2,-41]],floors:5,high:2.95,wall:0xdac98f,trim:0xe4d6a6,rails:false,kind:1,bay:3.4,frac:.4,sill:1,head:2.1,dark:1,top:.5,cornice:.05,doorless:true,sides:true,
  more(k){let W=0xdac98f;k.rail(-1e5,1e5,k.top,.7,.05,0x8b9094);if(k.road){k.all(0,2.7,.05,0x4a4640);k.posts(-1e5,1e5,4.2,0,2.7,.5,.3,W);for(let i=1;i<5;i++){let y=2.95*i;k.all(y-.25,1.05,.12,W);k.glass(-1e5,1e5,y+.8,1.75,0x46545c,{bay:1.05,frame:0x8b8a80,out:.08})}k.posts(-1e5,1e5,4.1,2.7,k.top-2.8,.32,.2,W)}
   else if(k.north)for(let i=1;i<5;i++){let y=2.95*i-.2;for(let [q,e,o] of [[k.near*2.4,1.5,1.7],[k.near*.6,1.1,2.3],[-k.near*1.4,1.3,1.9]])k.part(q,.02,y-(q>0===k.near>0?0:1.1),1.25,e*1.6,o,W)}}}],
 // Donore Court: cream under red tiles, two storeys, a stepped middle and round corner bays, its name in red
 [9262,-23,{...block,floors:2,high:3.05,lift:.4,wall:0xdcbf94,trim:0xeaddbf,roof:0x9c5742,kind:1,bay:3.3,frac:.45,dark:1,
  more(k){let W=0xdcbf94,E=0xeaddbf,R=0xb0402c;k.band(k.top-.1,.14,.45,E,13,k.ends(''));if(!k.road||k.l<25)return
   k.all(0,k.top-.1,.03,W,8);let F={glass:0x3f4a50,frame:WHITE,rim:.07,panes:[4,2]};for(let y of [1.35,4.4]){k.windows([9246.4,9254,9258.4,9279.2,9282.8],y,1.7,1.25,F);for(let s of [9250.2,9266,9274])k.balcony([[s-2.6,0],[s-2.3,.7],[s-1.5,1.1],[s+1.5,1.1],[s+2.3,.7],[s+2.6,0]],y-1.35,{c:W,high:2.95,slab:[.12,E]})
    for(let s of [9250.2,9266,9274])k.glass(s-1.4,s+1.4,y,1.2,0x46525a,{bay:.75,frame:WHITE,out:1.16})}
   k.slab(9260.6,9263,0,k.top+1.4,.7,W);k.slab(9261.2,9262.4,k.top+1.3,.7,.6,E);for(let s of [9260.5,9263.1])k.slab(s-.3,s+.3,0,k.top+.7,.95,E);k.windows([9261.8],3.2,.8,2.6,{...dark,from:.7,panes:[2,4]})
   k.words('DONORE',9266,3.55,.5,2.4,R,{out:1.2});k.words('COURT',9274,3.55,.5,2,R,{out:1.2})}}],
 [9285,-45,{...plain,floors:1,high:2.9,wall:0xdcbf94,roof:0x8f5a48,trim:WHITE,kind:1}],
 // Southbury: seven cream floors, long white balconies down the north side, a stack of bay windows at the end
 [9313,-45,{...flats,outline:[[9305.8,-23],[9319.6,-22.6],[9320.6,-67.4],[9305,-67.4]],floors:7,high:2.8,lift:.2,wall:0xe6dfc9,trim:0xf0ede2,rails:false,kind:1,bay:3.4,frac:.5,dark:1,top:.45,cornice:.2,doorless:true,sides:true,
  over:[[[[9311.6,-26.4],[9317.2,-26.4],[9317.2,-34],[9311.6,-34]],8,{...shop,floors:8,high:2.82,wall:0xe6dfc9,trim:0xf0ede2}]],
  more(k){let W=0xf0ede2;k.band(k.top-.2,.25,.8,W,13,k.ends('ns'));if(k.road){k.all(0,k.top-.3,.04,0xe6dfc9,8);k.all(0,2.6,.07,0x5b5a54);k.posts(-1e5,1e5,4.4,0,2.7,.4,.3,W);for(let i=1;i<7;i++){let y=.2+2.8*i;k.slab(9312.4,9316.2,y-.3,1.05,1.1,0xa99c90);k.glass(9312.5,9316.1,y+.75,1.5,0x46545c,{bay:.8,frame:WHITE,out:1.05});k.windows([9317.8],y+.75,1.1,1.5,dark)}
    k.slab(9309,9319.4,2.65,.3,2.6,W);k.words('SOUTHBURY',9313.6,3.2,.4,3.4,0x3a3f44,{out:2.62})}
   else if(k.north)for(let i=1;i<7;i++){let y=.2+2.8*i;k.all(y-.15,.15,1.4,W);k.all(y,1,1.4,W,8,1.28);k.all(y+1,1.5,.05,0x7d8488)}}}],
 // Cornhill Gardens: white under orange-brown tiles, with panels of brown brick
 [9351,-32,{...block,floors:3,high:2.85,lift:.2,wall:0xe6e7e6,trim:WHITE,roof:0x7f5848,kind:1,bay:3.3,frac:.42,
  more(k){k.band(k.top-.1,.18,.6,WHITE,13,k.ends(''));if(k.road&&k.l>8)k.slab(k.at(k.l/2-4.6),k.at(k.l/2-.1),0,3.2,.12,0x5f4138,'brick');else if(k.l>15)for(let q=-k.l/2+3;q<k.l/2-2;q+=6.6)for(let y of [1,3.85,6.7])k.part(q,.02,y-.2,1.8,1.6,.08,0x5f4138,'brick')}}],
 // Balgay Court: a narrow white end wall with its name, and balconies down the south side
 [9389,-32,{...flats,outline:[[9381,-20.8],[9389,-18.8],[9407,-82],[9397.6,-85]],floors:5,high:2.75,wall:0xe9eaea,trim:WHITE,rails:false,kind:1,bay:3.6,frac:.4,top:.1,cornice:.05,doorless:true,sides:true,
  more(k){let W=0xe9eaea;if(k.road&&k.l<10){k.all(0,k.top-.05,.04,W,8);k.saddle(k.at(0),k.l/2,k.top-.05,1,64,0xc6cacc);k.gable('point',k.at(0),k.top-.05,k.l/2,1,W,WHITE);for(let y of [6.4,11.6])k.windows([k.at(0)],y,1.5,1.3,dark);k.words('BALGAY  COURT',k.at(0),4.6,.62,6.2,0x24272b,{out:.09});k.words('357',k.at(1.6),3.75,.55,1.3,0x24272b,{out:.09})}
   else if(k.south&&k.l>30){k.all(0,2.4,.05,0x4a4c4e);k.posts(-1e3,1e3,3.6,0,2.5,.35,1.2,W);for(let i=1;i<5;i++){let y=2.75*i;k.all(y-.18,.18,1.4,W);k.all(y,.95,1.4,WHITE,8,1.27)}}}}],
 // Dennekamp: long cream blocks, small panes, pale iron roofs with wide eaves
 [9427,-25,{...block,floors:3,high:2.85,lift:.5,wall:0xe3e1d6,trim:0xf0efe8,roof:0xb4b7b6,kind:1,bay:3.3,frac:.4,
  more(k){k.band(k.top-.1,.16,1,0xf0efe8,13,k.ends(''));if(!k.road||k.l<12)return;k.all(0,k.top-.1,.03,0xe3e1d6,8);let o={glass:0x3a434a,frame:WHITE,rim:.05,panes:[5,3]},[a,b]=[k.at(-k.l/2),k.at(k.l/2)].sort((u,v)=>u-v),n=round((b-a)/4.6);for(let y of [1.4,4.25,7.1])for(let i=0;i<n;i++)k.windows([a+(i+.5)*(b-a)/n],y,i%3===1?1.4:2.4,i%4===2?.95:1.25,{...o,panes:i%3===1?[2,2]:[5,3]});for(let i=0;i<n;i+=2)k.slab(a+(i+1)*(b-a)/n-.05,a+(i+1)*(b-a)/n+.05,0,k.top-.3,.14,0xd9d7cc)}}],
 [9474,-30,{...block,floors:3,high:2.85,lift:.5,wall:0xe6e5df,trim:0xf0efe8,roof:0xb4b7b6,kind:1,bay:3.3,frac:.4,
  more(k){k.band(k.top-.1,.16,1,0xf0efe8,13,k.ends(''));if(k.road&&k.on(9465.4)&&k.l>5)k.words('DENNEKAMP',9465.6,3.6,.3,2.4,0x4a5a63,{out:.1})}}],
 [9491,-30,{...shop,high:2.6,wall:0xe6e4dc,doorless:true,sides:true,more(k){if(k.north&&k.l>30)for(let q of even(-k.l/2+1,k.l/2-1,floor(k.l/3.4)))k.part(q,.02,.05,2.1,2.6,.06,0xf4f4f1,12)}}],
 // Dolphin Place: brown brick between cream bands, with a pale lift tower
 [9530,-37,{...flats,floors:6,high:2.85,lift:.3,wall:0xd9cdb0,trim:0xe9e2cc,rails:false,kind:1,bay:3.6,frac:.5,dark:1,top:.7,cornice:.3,doorless:true,sides:true,over:[[[[9527,-34],[9535,-36.6],[9533.4,-42],[9525.4,-39.4]],8,{...shop,floors:8,high:2.72,wall:0xe4dcc4,trim:0xf0ede2}]],
  more(k){k.all(k.top-1.5,1.4,.3,0xe9e2cc);let n=max(1,round(k.l/9));for(let i=0;i<n;i++)k.part(((i+.5)/n-.5)*k.l,.02,.2,k.top-1.8,3.2,.16,0x6b4438,'brick')}}],

 // ---------------- the mountain side: the white house with a gable over three arches, and the sandstone church
 [9034,20,{...plain,outline:[[9023,21.8],[9031,16.8],[9032,18.4],[9038.4,14.6],[9044.6,23.4],[9041.4,25.6],[9039.8,24],[9032.4,28],[9027,28]],floors:1,high:3,wall:0xf0f0ed,roof:0xa35a40,trim:WHITE,kind:4,
  more(k){if(!k.road||k.l<6.5||!k.on(9035))return;let s=k.at(0);k.saddle(s,3.3,2.9,3.6,8,0xa35a40);k.slab(s-3.3,s+3.3,0,3,.12,0xf0f0ed);k.gable('point',s,2.9,3.3,3.6,0xf0f0ed,WHITE,{out:.12});for(let e of [-1.9,0,1.9])k.windows([s+e],.2,1.4,2.3,{...dark,arch:true,from:.12,panes:[3,2]});k.windows([s],3.9,1.1,1.3,{...dark,from:.12,frame:0x2b2f33})}}],
 [9060,28,{...hall,outline:[[9057.2,9.9],[9046.9,15],[9061,46.4],[9071.6,41.2]],floors:1,high:4.6,wall:0xb39a6c,trim:0xeceae4,top:.05,cornice:0,flat:true,kind:0,doorless:true,sides:true,
  more(k){let B=0xb39a6c,W=0xf0efea,T=[0xb39a6c,0xa08657,0xc0a87c,0x937a50]
   if(k.l>28){k.stone(0,4.5,.1,T);k.all(4.45,.2,.35,W);for(let q of [-13,-8.4,-3.8,.8,5.4,10])k.part(q,.1,0,3.6,.7,.7,B,8);for(let q of [-10.7,-6.1,-1.5,3.1,7.7]){let s=k.at(q);k.windows([s],1.7,1,1.9,{...dark,arch:true,from:.12,panes:[2,4]})}
    if(k.south){let q=k.near*(k.l/2-3.4);k.part(q,.1,0,3.4,2.2,.3,W);k.part(q,.3,.6,2.6,1.4,.16,0x5a3a28);k.part(q,.4,0,.6,2.6,1.6,0xe3e1da)}return}
   if(k.road){let s=k.at(0),L=(u,y)=>[s+u,y],arch=(w,y0,y1,y2,n=5)=>[L(-w,y0),L(w,y0),...Array.from({length:n+1},(_,i)=>{let t=i/n;return L(w*(1-t*t),y1+(y2-y1)*sin(t*PI/2))}),...Array.from({length:n},(_,i)=>{let t=1-(i+1)/n;return L(-w*(1-t*t),y1+(y2-y1)*sin(t*PI/2))})]
    k.stone(0,4.6,.1,T);k.saddle(s,k.l/2,4.6,6,34,0x5b5652);k.gable('point',s,4.5,k.l/2,6.1,B,W,{out:.1,w:.35})
    for(let e of [-3.1,3.1]){k.slab(s+e-.6,s+e+.6,0,5.4,1.1,B,8);k.slab(s+e-.65,s+e+.65,5.4,.5,.8,W)}
    k.shape(arch(1.75,3.3,5.8,8.3),W,.2);for(let e of [-.95,0,.95])k.shape(arch(.36,3.5,e?5.6:6.4,e?6.7:7.6,3).map(([u,y])=>[u+e,y]),0x33383d,.26);k.slab(s-2,s+2,3.05,.3,.45,W)
    for(let e of [-1.4,0,1.4]){k.shape(arch(.42,1.1,2,2.6,3).map(([u,y])=>[u+e,y]),W,.2);k.shape(arch(.24,1.25,1.95,2.4,3).map(([u,y])=>[u+e,y]),0x33383d,.25)}
    k.shape(arch(.26,8.9,9.5,9.8,3),W,.2);k.shape(arch(.13,9,9.5,9.7,3),0x33383d,.25);for(let e of [-1,1])k.finial(s+e*(k.l/2-.2),4.9,.5,W,'spike')}}}],
 // the car hire's white villa: slate roofs, gables with finials
 [9088,19,{...plain,floors:1,high:3.6,wall:0xeef0ee,roof:0x7d8488,trim:WHITE,kind:4,more(k){if(!k.road||k.l<3.5)return;let s=k.at(0),h=min(2.4,k.l/2-.1);k.saddle(s,h,3.5,2.1,4,0x7d8488);k.gable('point',s,3.5,h,2.1,0xeef0ee,WHITE);k.finial(s,5.6,.4,WHITE,'spike')}}],
 ...[[9164,33],[9150,45],[9151,30],[9115,55]].map(([s,d])=>[s,d,{...plain,floors:1,high:3.1,wall:0xe6dcb6,roof:0x9a9c98,trim:WHITE,kind:1}]),
 // Palm Grove: white flats in three round bays with bands of windows, under a curved edge
 [9235,40,{...flats,outline:[[9218,31],[9221.6,27.2],[9225,24.4],[9228.6,22.6],[9232,22],[9235,22.6],[9237,24.4],[9238,23.4],[9241,21.9],[9244,21.6],[9246.6,22.3],[9248,23.4],[9249.4,21.6],[9252.6,20.1],[9255.6,19.9],[9258,21.4],[9259.8,24],[9260.4,27.4],[9260.8,38],[9209,68.6],[9201,54],[9211,42],[9210.4,39.6],[9216,36]],floors:3,high:2.95,lift:.5,wall:0xe6e7e6,trim:0xeeefee,rails:false,kind:1,bay:3.3,frac:.5,top:.9,cornice:0,doorless:true,sides:true,
  more(k){if(k.l>11)return;for(let i=0;i<3;i++){k.all(.5+2.95*i-.4,1.35,.05,0xe6e7e6);k.glass(-1e5,1e5,.5+2.95*i+.95,1.5,0x56646d,{bay:1.05,frame:WHITE,out:.06})}k.all(k.top-.95,1.15,.12,0xeeefee)}}],
 // the big house of dark brick behind the ivy
 [9296,28,{...plain,floors:1,high:3.2,wall:0x5f4a40,brick:true,roof:0x4b4b4d,trim:0x3f4144,kind:1}],
 // number 306: three floors, a wide flat edge, a striped awning over the gate
 [9316,20,{...flats,outline:[[9307.8,12],[9315.6,12],[9315.7,15],[9319,15],[9319.4,42.6],[9307.8,42.6]],floors:3,high:2.85,wall:0xe6dcc6,trim:WHITE,rails:false,kind:1,bay:3.2,frac:.45,top:.1,cornice:0,doorless:true,sides:true,
  more(k){let W=0xe6dcc6;k.band(k.top-.1,.2,.9,WHITE,13,k.ends('ns'));if(k.road&&k.on(9311)&&k.l>6){k.all(0,k.top-.1,.03,W,8);k.slab(9310,9310.35,0,k.top-.1,.3,WHITE);k.slab(9312.3,9312.65,0,k.top-.1,.3,WHITE);for(let y of [1,3.85,6.7])k.windows([9311.3],y,1.7,1.3,dark);k.windows([9308.8],3.9,1.1,1.2,dark)}
   else if(k.south&&k.l>15)for(let i=1;i<3;i++){k.all(2.85*i-.15,.15,1.2,W);k.all(2.85*i,.95,1.2,W,8,1.08)}}}],
 // the tall beige block that turns its end to the road, a glazed stair and galleries on its south side
 [9342,40,{...flats,outline:[[9346.8,21.8],[9335.4,22],[9339,86],[9350.4,85.4]],floors:7,high:2.8,wall:0xd9d2c2,trim:WHITE,rails:false,kind:1,bay:3.4,frac:.36,top:.1,cornice:0,doorless:true,sides:true,
  more(k){let W=0xd9d2c2;if(k.road&&k.l<14){k.all(0,2.8,.12,0xa8a399);k.all(2.8,k.top-2.85,.04,W,8);for(let i=1;i<7;i++)k.windows([k.at(-.6)],2.8*i+1,1,1.2,dark);k.saddle(k.at(0),k.l/2,k.top-.05,1.2,63,0xb9bab6);k.gable('point',k.at(0),k.top-.05,k.l/2,1.2,W,WHITE)}
   else if(k.south&&k.l>40){let q=k.near*(k.l/2-7);k.all(0,2.6,.06,0x5f4a40);k.part(q,.02,0,k.top-1,3.4,1.6,0xc6cacc);for(let i=0;i<7;i++)k.part(q,1.6,2.8*i+.3,2.1,3,.08,0x6b767d);for(let i=1;i<7;i++){let y=2.8*i;k.part(-k.near*6,.02,y-.15,.15,k.l-16,1.3,WHITE);k.part(-k.near*6,1.2,y,1,k.l-16,.1,0xe3dfd4)}}}}],
 // the brown brick town houses under dark tiles
 ...[[9383,24],[9379,65]].map(([s,d])=>[s,d,{...plain,floors:2,high:2.75,wall:0xa0634a,brick:true,roof:0x45474a,trim:0x3f4144,kind:1,bay:3.4,frac:.55,dark:1,
  more(k){if(!k.road||k.l<20)return;k.all(2.5,.35,.12,0x3a3d40);for(let q=-k.l/2;q<=k.l/2+.1;q+=k.l/5)k.part(max(-k.l/2+.15,min(k.l/2-.15,q)),.02,0,k.top-.2,.25,.35,0xa0634a,'brick')}}]),
 // Monawee: cream, seven floors; between pale fins a stair window runs up the stepped middle
 [9435,38,{...flats,floors:7,high:2.85,lift:.3,wall:0xe6d59a,trim:0xf6efd6,rails:false,kind:1,bay:2.7,frac:.68,dark:1,top:.5,cornice:.15,doorless:true,sides:true,
  more(k){let W=0xe6d59a,E=0xf8f2dc;for(let i=1;i<7;i++)k.all(.3+2.85*i+.55,.12,.16,E);if(k.road&&k.l>15&&k.on(9435)){k.slab(9430.6,9439.4,0,k.top+1.2,.35,W);k.slab(9430.4,9439.6,k.top-2.4,.5,1.1,E);k.slab(9433.2,9436.8,k.top+1.1,.9,.3,W);k.glass(9434.1,9435.9,3.4,k.top-6,0x454c50,{bay:.6,rows:12,frame:0xb0a888,out:.42});for(let s of [9433.8,9436.2])k.slab(s-.22,s+.22,3,k.top-5.4,.75,E);k.slab(9430.6,9439.4,2.7,.3,1.8,E);k.words('MONAWEE',9435,3.3,.45,3,0x6b5a3a,{out:1.85})}}}],
 // Robyndale: five floors of windows and balconies over an open foot, a white pediment on the roof
 [9490,40,{...flats,floors:6,high:2.85,wall:0xdcdad4,trim:0xe9e8e3,rails:false,kind:1,bay:3.3,frac:.5,top:.5,cornice:.05,doorless:true,sides:true,
  more(k){let W=0xdcdad4,E=0xe9e8e3;if(!k.road||k.l<18)return;k.all(0,2.6,.05,0x4a4c4e);k.posts(-1e5,1e5,4.4,0,2.6,.5,.3,W);for(let i=1;i<6;i++){let y=2.85*i;k.all(y-.3,1.2,.4,W);k.glass(-1e5,1e5,y+.9,1.45,0x56636b,{bay:.95,frame:WHITE,out:.12});for(let [a,b] of [[9481.6,9486],[9495.4,9499.6]]){k.slab(a,b,y+.85,1.6,.16,0x5d5f60);k.slab(a-.6,b+.6,y-.3,1.25,.8,E)}}
   k.gable('point',9487,k.top-.02,4.4,2.5,0xeeeeea,WHITE,{out:-1.2});k.slab(9484.6,9496.6,2.65,.3,3,E);k.words('ROBYNDALE',9491.4,3.35,.85,8.4,0x4a4e52,{out:2.95})}}],
 // Pinehurst: three floors with four stacks of balconies over brick garages, its end walls run up under a slanted roof
 [9536,20,{...block,outline:[[9520.4,16],[9553,15.8],[9552,28.8],[9521.2,28.8]],floors:4,high:2.75,wall:0xcfc6b8,trim:0xe3ddd0,roof:0xb0605a,kind:1,bay:3.4,frac:.4,
  more(k){let W=0xcfc6b8,E=0xe3ddd0;k.band(k.top-.1,.18,k.road?1.6:.2,E,13,k.ends(''));if(k.road){k.all(0,k.top-.1,.03,W,8);k.all(0,2.4,.12,0x9a5f45,'brick');for(let i=0;i<8;i++)k.slab(9521.6+i*4,9524.6+i*4,.05,2.1,.17,0x33373b,12)
    for(let i=1;i<4;i++){let y=2.75*i-.1;k.windows([9527.2,9535,9542.8,9550.6],y+.95,2.5,1.25,{...dark,rim:.16,frame:E});for(let s of [9523,9531,9538.9,9546.8]){k.slab(s-1.9,s+1.9,y+.05,2.35,.07,0x8f887c);k.windows([s+.7],y+.2,1.6,1.9,{...dark,from:.06});k.balcony([[s-2,0],[s-2,1.3],[s+2,1.3],[s+2,0]],y,{c:E,high:.95,slab:[.2,E]})}}}
   else if(k.south&&k.l>8)k.shape([[k.at(-k.l/2),k.top-1.9],[k.at(k.l/2),k.top-1.9],[k.at(k.l/2),k.top+.1],[k.at(0),k.top+2],[k.at(-k.l/2),k.top+.1]],0x3a5a9a,.12)}}],
]

const PALISADE={h:1.75,col:0xa9b3a8,piers:2.8},FORECOURT={h:2.1,col:0x23282a,piers:3},PILLAR={h:2,col:0xf2f1ec,t:.6}
const RAILS={h:1.8,col:0x23282a,piers:3},PALE={h:1.7,col:0xb9bfc1,piers:2.8,type:17},MESH={h:1.55,col:0x23282a,post:0x23282a},LEAF={h:1.75,t:.7},GREEN_={h:1.7,col:0x2f4a3c,piers:2.8,type:17},SLATS={h:1.85,col:0x575c61}
const PANELS={h:2.2,col:0xf0f1ee,piers:2.7,low:[1.1,0xb9bcbc,0xd6d8d7]},CREAMY={h:1.9,col:0xe9e4d3,cap:0xf4f1e6,t:.2},OCHRE={h:1.95,col:0xd0a95e,cap:0xf2efe6,piers:2.6,t:.24},DRIVE={h:1.75,col:0x23282a,type:17},HOARD={h:2.1,col:0xc9b6a8,t:.06}
const PALEBRICK={h:1.6,col:0x9aa3a6,low:[1.1,0x8f5a40]},HEDGED={h:1.55,col:0x23282a,low:[.35,0x7d4a3a]},SLATTED={h:1.4,col:0x8b979f,low:[.65,0xa9764a],type:17}
const PRECAST={h:1.7,col:0x9fa19d,piers:2,t:.12},PEBBLE={h:1.9,col:0x9a806a,cap:0xb9bab6,piers:2,t:.14},BUFF={h:1.7,col:0xd3b08e,piers:2.6,t:.12},REED={h:1.7,col:0x3f7060,piers:2.8},GREYS={h:1.7,col:0xa3aaac,piers:2.6,type:17},LOWBRICK={h:1.8,col:0x23282a,low:[.7,0x7d4436]}
const FENCES=[
 // ---------------- the railway side: Sherwood behind black palings on two sides, with a hedge inside
 [[8246.9,-24,'bars',RAILS],[8250.6,-12,'bars',RAILS],[8268.6,-11.6,'way',{h:1.8,col:0x23282a}],[8272.2,-11.6,'bars',RAILS],[8284,-11.8,'bars',RAILS],[8285.6,-14.5,'bars',RAILS],[8285.6,-26,'bars',RAILS],[8281.4,-26.6]],
 [[8252,-12.8,'hedge',{h:1.5,t:.8}],[8267.6,-12.5,'hedge',{h:1.5,t:.8}],[8267.8,-15.9,'house']],[[8273,-12.5,'hedge',{h:1.5,t:.8}],[8283,-12.7]],
 // the drive between, and the pale palings of Heatherton with a gate at either end
 [[8286.8,-12,'way',PALE],[8294,-12,'bars',PALE],[8313.4,-12.4,'bars',PALE],[8315,-12.4,'gate',PALE],[8324.2,-12.6,'wall',{h:2.1,col:0xe3e4e2,cap:0xeceded}],[8324.6,-17]],
 // Eikenhof: black palings and a gate, then a brown wall up to the small garages
 [[8324.6,-12.6,'bars',RAILS],[8337.6,-12.7,'gate',DRIVE],[8343.4,-12.8,'wall',{h:1.7,col:0x8f7a66,cap:0xa8947f}],[8349.6,-13,'wall',{h:1.7,col:0x8f7a66,cap:0xa8947f}],[8349.8,-19.1]],
 // the corner of Pine Road: a low grey wall with black railings and a hedge behind, round into the side street
 [[8358.6,-20.6,'bars',{h:1.6,col:0x23282a,low:[.5,0xb4b9bd]}],[8358.6,-12.2,'bars',{h:1.6,col:0x23282a,low:[.5,0xb4b9bd]}],[8366.4,-12.2,'bars',{h:1.6,col:0x23282a,low:[.5,0xb4b9bd]}],[8383,-12.2,'bars',{h:1.6,col:0x23282a,low:[.5,0xb4b9bd]}],[8387.4,-17,'bars',{h:1.6,col:0x23282a,low:[.5,0xb4b9bd]}],[8384,-38,'bars',{h:1.6,col:0x23282a,low:[.5,0xb4b9bd]}],[8381.4,-54]],
 [[8360,-13.2,'hedge',{h:2.3,t:1.1}],[8366.6,-13.3,'hedge',{h:2.3,t:1.1}],[8376.8,-13.3]],
 // black mesh along the pavement, and the grey wall with white palings on it behind the strip of trees
 [[8399.8,-20.5,'mesh',MESH],[8400.7,-13.1,'mesh',MESH],[8402.6,-7.6,'mesh',MESH],[8425,-7.4,'mesh',MESH],[8448.6,-7.4,'mesh',MESH],[8448.8,-11]],
 [[7760.1,8399.3,'bars',PANELS],[7748.1,8410.5,'bars',PANELS],[8399.9,-20.7,'bars',PANELS],[8447.6,-13.2,'bars',PANELS],[8448.6,-11]],
 // Northdene: a low wall of red brick with black mesh, its gate frame, and the sliding gate of the drive
 [[8448.8,-11,'mesh',{h:1.6,low:[.6,0x9a4f3e,0xcfa765],col:0x23282a,post:0x23282a}],[8456.6,-11,'gate',DRIVE],[8457.8,-11,'mesh',{h:1.6,low:[.6,0x9a4f3e,0xcfa765],col:0x23282a,post:0x23282a}],[8463.6,-11,'way',DRIVE],[8468,-11,'wall',{h:1.8,col:0xe6e5df}],[8475.6,-7.6]],
 // the ochre wall between white pillars, right on the pavement, and a black gate at its end
 [[8475.8,-20,'wall',{h:1.8,col:0xe6e5df}],[8475.6,-7.6,'wall',OCHRE],[8494.4,-7.5,'gate',DRIVE],[8499.4,-7.6,'wall',OCHRE],[8499.8,-24]],
 // the pale grey flats: palisade gate, sandstone gate house, and a low white wall
 [[8500.2,-24,'bars',PALE],[8500.2,-8.4,'gate',PALE],[8507,-8.4]],[[8516.2,-8.4,'bars',{h:1.35,col:0x8b9094,low:[.75,0xeceae4],piers:3}],[8520.2,-8.4,'bars',{h:1.35,col:0x8b9094,low:[.75,0xeceae4],piers:3}],[8520.2,-13]],
 // the vet's car park, and the hoarding round the empty corner of Braeside Road
 [[8525.2,-13.4,'bars',DRIVE],[8525.4,-7.5,'way',DRIVE],[8531,-7.5,'bars',DRIVE],[8543.6,-7.5]],[[8543.8,-24,'panel',HOARD],[8543.8,-7.5,'panel',HOARD],[8577,-7.5,'panel',HOARD],[8580.2,-10,'panel',HOARD],[7807.3,8597.4,'panel',HOARD],[7801,8578,'panel',HOARD],[8543.8,-24]],
 // the tall hedge on the other corner, and palings up to the brick drive
 [[8591.4,-34.0,'hedge',{h:2.6,t:1}],[8591.4,-11.5,'hedge',{h:2.6,t:1}],[8592.2,-8,'hedge',{h:2.6,t:1}],[8616.6,-7.9,'hedge',{h:2.6,t:1}],[8617.8,-12]],[[8617.8,-12,'bars',RAILS],[8622.4,-12,'bars',RAILS],[8622.6,-30,'gate',{h:1.9,col:0xf0f1ee}],[8630.2,-30.4]],

 // ---------------- the mountain side: Beauleigh Mansions behind a black railing and a clipped hedge
 [[8274.2,23.6,'gate',DRIVE],[8269.4,22,'bars',{h:1.3,col:0x23282a,piers:3}],[8266.4,12,'bars',{h:1.3,col:0x23282a,piers:3}],[8270,7.4,'bars',{h:1.3,col:0x23282a,piers:3}],[8300,7,'bars',{h:1.3,col:0x23282a,piers:3}],[8315.8,7.1,'gate',DRIVE],[8318.8,7.1,'bars',{h:1.3,col:0x23282a,piers:3}],[8335,7.2]],
 [[8273.4,8.1,'hedge',{h:1.9,t:1}],[8300,8,'hedge',{h:1.9,t:1}],[8314.6,8.1]],[[8319.8,8.1,'hedge',{h:1.9,t:1}],[8334.4,8.2]],
 // the white house with the red stoep: green-black palisade and a gate between pale piers
 [[8335,7.2,'bars',GREEN_],[8341.2,7.2,'gate',DRIVE],[8346.2,7.2,'bars',GREEN_],[8357.6,7.3,'wall',{h:1.8,col:0xeeebe2,cap:0xf6f4ee}],[8366.6,8.4,'wall',{h:1.8,col:0xeeebe2,cap:0xf6f4ee}],[8370.6,11.4,'gate',{h:1.8,col:0x24282b}],[8374.6,17.2,'wall',{h:1.8,col:0xeeebe2,cap:0xf6f4ee}],[8384.8,32.6]],
 // the long mesh with the big trees behind it, and the cream wall of the white block
 [[8400.6,30,'mesh',MESH],[8396.4,14,'mesh',MESH],[8397.4,6.9,'mesh',MESH],[8430,6.5,'mesh',MESH],[8478.4,6.6,'mesh',MESH],[8478.6,12.4]],
 [[8400.5,29.6,'wall',CREAMY],[8398.6,12.7,'wall',CREAMY],[8432,12.4,'wall',CREAMY],[8478.6,12.4,'wall',CREAMY],[8479.4,24]],
 // behind the red brick forecourt
 [[8480,24,'bars',{h:1.4,col:0x4a4f54}],[8480,16.6,'way',{h:1.4,col:0x4a4f54}],[8486,16.6,'bars',{h:1.4,col:0x4a4f54}],[8513,15,'bars',{h:1.4,col:0x4a4f54}],[8518,17.4,'bars',{h:1.4,col:0x4a4f54}],[8519.4,24]],
 // Schoonzicht: the green gate at the back of its brick drive, the hedge along the pavement, and the sliding gate
 [[7741.9,8554.8,'bars',GREEN_],[8542.6,24,'bars',GREEN_],[8544.6,10,'gate',GREEN_],[8551.4,10,'hedge',{h:2.2,t:1}],[8552.4,8,'hedge',{h:2.2,t:1}],[8579,8.1,'wall',{h:1.9,col:0xeceae3,t:.5}],[8581.2,8.1,'gate',{h:1.8,col:0x3f6b50,type:17}],[8586.4,8.1,'wall',{h:1.9,col:0xeceae3,t:.4}],[8587.4,8.1,'hedge',{h:1.7,t:.8,col:0x8a3f3a}],[8596,8.1,'wall',{h:1.8,col:0xe6dfc9}],[8596.6,12.4]],
 [[8567,9.4,'bars',{h:1.8,col:0xb9bfc1,piers:2.8}],[8567,7.2,'bars',{h:1.8,col:0xb9bfc1,piers:2.8}],[8579.2,7.2,'bars',{h:1.8,col:0xb9bfc1,piers:2.8}],[8579.4,8]],
 // number 268: grey slats, with the gate set back from the pavement
 [[8603.6,12.4,'panel',SLATS],[8603.6,7.6,'panel',SLATS],[8612.4,7.6,'panel',SLATS],[8613.4,11.2,'gate',{h:1.8,col:0x3f4549}],[8624,11.2,'panel',SLATS],[8625,7.6,'panel',SLATS],[8641.6,7.6,'panel',SLATS],[8642.2,14,'panel',SLATS],[8640.6,34,'panel',SLATS],[7741.8,8650.2]],
 [[8642.2,12.8,'gate',GREEN_],[8649.4,12.8]],
 // ================================================ the shops: only the drives between them are fenced
 [[8649.2,24,'bars',GREEN_],[8650.6,12.8,'wall',{h:1.3,col:0x6f8a4a,ivy:1.4}],[8667.4,12.8,'gate',GREEN_],[8673.6,12.8,'wall',{h:1.9,col:0xcfcabc,t:.5}],[8674.4,12.8,'bars',RAILS],[8679,12.8,'gate',DRIVE],[8682.4,12.8,'bars',RAILS],[8694.4,12.8,'wall',{h:1.8,col:0x9a5a40,brick:true}],[8694.6,16.6]],
 [[8694.8,16.4,'bars',{h:1.6,col:0x23282a,foot:.7,wall:0xb07a4a,brick:true,piers:6}],[8694.8,10.8,'bars',{h:1.6,col:0x23282a,foot:.7,wall:0xb07a4a,brick:true,piers:6}],[8708.6,10.8,'way',{h:1.8,col:0x23282a}],[8710.6,10.8,'bars',{h:1.6,col:0x23282a,foot:.7,wall:0xb07a4a,brick:true,piers:6}],[8736.4,10.8,'bars',{h:1.6,col:0x23282a,foot:.7,wall:0xb07a4a,brick:true,piers:6}],[7747.5,8753.0,'bars',{h:1.6,col:0x23282a,foot:.7,wall:0xb07a4a,brick:true,piers:6}],[8738,40]],
 [[8695.6,11.8,'hedge',{h:1.8,t:.9}],[8708,11.8]],
 [[8761.5,-13.8,'gate',{h:2.9,col:0x7a5240}],[8763.9,-13.8]],[[8796.3,10.6,'bars',{h:1.9,col:0xe9e8e4,low:[.5,0x9a5a40]}],[8797.5,10.8]],
 // the brick planter in front of the cafe, with grass in it
 [[7759.9,8845.4,'wall',{h:.95,col:0x9c4a34,cap:0x6b6e70,brick:true}],[8826.4,-11.4,'wall',{h:.95,col:0x9c4a34,cap:0x6b6e70,brick:true}],[8829.6,-9.2,'wall',{h:.95,col:0x9c4a34,cap:0x6b6e70,brick:true}],[8838,-9.7,'wall',{h:.95,col:0x9c4a34,cap:0x6b6e70,brick:true}],[8838.4,-12.8]],[[8827.8,-11.8,'hedge',{h:1.2,t:.8}],[8830,-10.2,'hedge',{h:1.2,t:.8}],[8837.4,-11.4]],
 // white wall and black gate, then pale green palisade before the flowering hedge, down to the drive
 [[8872.4,-15.6,'wall',{h:1.9,col:WHITE}],[8879.6,-11.4,'gate',DRIVE],[8883,-11.4,'bars',{h:1.75,col:0xa9b3a8,piers:2.8}],[8908.6,-11.4,'bars',{h:1.75,col:0xa9b3a8,piers:2.8}],[8910.6,-24]],[[8885,-12.8,'hedge',{h:2.4,t:1.4}],[8896.4,-12.8]],
 // Brooks & Michaels: pale palisade in front of the next house, then black railings along the forecourt, the board between two white
 // pillars, the gate, the pillar with the number, and the hedge along the drive. Told from south to north, so that the gate slides behind the board
 [[8963.9,-41.8,'bars',PALISADE],[8967.9,-14.1,'bars',PALISADE],[8966,-10.6,'bars',PALISADE],[8933.4,-10.4,'bars',FORECOURT],[8933.4,-8.4,'bars',FORECOURT],[8919.6,-8.4,'wall',PILLAR],[8918.9,-8.4,'wall',{h:.7,col:WHITE,t:.3}],[8916.6,-8.4,'wall',PILLAR],[8915.9,-8.4,'way',FORECOURT],[8912.2,-8.4,'wall',PILLAR],[8911.2,-8.4,'hedge',{h:1.8,t:.8}],[8911.2,-20.6,'bars',FORECOURT],[8915.4,-20.6]],
 [[8919.4,-8.7,'hedge',{h:.6,t:.4}],[8920.4,-9.7,'hedge',{h:.6,t:.4}],[8929,-9.7]],[[8933.4,-10.4,'wall',{h:1.1,col:0xeceae5}],[8933.6,-15.4]],
 [[7745.9,8951.5,'wall',{h:1.1,col:0xeceae5}],[8933.6,-15.4,'wall',{h:1.1,col:0xeceae5}],[8963.6,-15.4]],
 // the pole fence on the other corner of Cumnor Avenue, and the gate of the grey house
 [[8983.4,-11,'fence',{h:1.9,col:0x4a3a30}],[8986,-7.8,'fence',{h:1.9,col:0x4a3a30}],[9009.6,-7.8,'wall',{h:1.9,col:0xeceae5}],[9010.4,-9.6,'gate',DRIVE],[9014.4,-9.6,'wall',{h:1.9,col:0xeceae5}],[9015,-7.9,'wall',PRECAST],[9041.4,-7.9,'wall',PRECAST],[9042.5,-10.4,'gate',DRIVE],[9042.5,-15.4,'wall',PRECAST],[9040.8,-33.3]],
 // Norfolk House and the garden with the bare trees
 [[8916.6,16,'bars',RAILS],[8918.6,9.2,'bars',{...RAILS,foot:.4,wall:0x8f5a44,brick:true}],[8932.4,9.2,'way',DRIVE],[8939,9.2,'bars',RAILS],[8970,9.2,'bars',RAILS],[9000,8.6,'way',{h:1.8,col:0x23282a}],[9004.6,8.4,'wall',PEBBLE],[9045.8,7.8]],
 [[8903.6,11.4,'bars',{h:1.9,col:0x9aa0a3,piers:2.4}],[8911.4,22.4]],
 // ================================================ from Hillbrow Road on, railway side: a brick wall with grey pales, the gates of Mount Oak, the hedge of Brentwood
 [[7738.2,9069.0,'bars',PALEBRICK],[7720.0,9068.5,'bars',PALEBRICK],[9055.4,-9.6,'bars',PALEBRICK],[9072.4,-9.8,'bars',PALEBRICK],[9073,-14,'gate',GREYS],[9079,-14,'bars',GREYS],[9084,-14,'way',GREYS],[9089.4,-14,'bars',GREYS],[9092.6,-14,'bars',GREYS],[9093,-12.2,'bars',HEDGED],[9130.8,-12.2,'bars',HEDGED],[9133.4,-14.6,'bars',HEDGED],[9133.8,-34]],
 [[9094,-13,'hedge',{h:1.55,t:.9}],[9130.4,-13,'hedge',{h:1.55,t:.9}],[9132.6,-15,'hedge',{h:1.55,t:.9}],[9132.9,-33]],
 // yellow-brown brick with grey slats on the corner of Auburn Road, a drive, number 347, the office block behind its hedge
 [[9148.4,-36,'bars',SLATTED],[9148.4,-13.4,'bars',SLATTED],[9150.4,-11.2,'bars',SLATTED],[9180.4,-10.6,'way',GREYS],[9186,-10,'bars',{h:1.75,col:0x23282a,low:[.9,0xeceeed]}],[9202.6,-9.4,'gate',RAILS],[9210,-9.4,'hedge',{h:1.6,t:1}],[9220.6,-9.4,'hedge',{h:1.6,t:1}],[9224.4,-13,'hedge',{h:1.6,t:1}],[9223.4,-36]],
 // Donore Court behind buff slats, then the black rails and gates of Southbury, Cornhill Gardens and Balgay Court
 [[9237.4,-40,'wall',BUFF],[9237.6,-15.4,'wall',BUFF],[9239.4,-13.6,'wall',BUFF],[9289,-13.4,'way',DRIVE],[9295.4,-13.4,'wall',BUFF],[9296.6,-13.4,'bars',RAILS],[9320.6,-13,'hedge',{h:1.6,t:1}],[9328,-12.2,'wall',{h:1.05,col:0x5a3c34,cap:0x4a322c,brick:true}],[9348,-12,'bars',RAILS],[9350.4,-12,'way',DRIVE],[9356,-12,'bars',RAILS],[9362,-12,'gate',DRIVE],[9367.6,-12,'bars',RAILS],[9382,-12,'way',DRIVE],[9391,-12.6,'bars',RAILS],[9394.4,-13,'way',DRIVE],[9401.6,-13,'bars',LOWBRICK],[9402.6,-13,'bars',LOWBRICK],[9404,-10.6,'bars',LOWBRICK],[9421,-10.6,'way',{h:1.8,col:0x23282a}],[9422.4,-10.6,'bars',LOWBRICK],[9466.8,-10.6,'bars',LOWBRICK],[9468.4,-12.6,'way',DRIVE],[9478,-12.6,'bars',LOWBRICK],[9486.6,-12.6,'bars',LOWBRICK],[9488.4,-10.6,'gate',{h:1.8,col:0x3a4a4c}],[9493,-9,'mesh',MESH],[9552,-8,'bars',GREEN_],[9558,-8,'bars',GREEN_],[9563,-12.6,'bars',GREEN_],[9570,-24,'bars',GREEN_],[7800.4,9546.5]],
 [[9297.6,-14.2,'hedge',{h:1.4,t:.9}],[9303,-14.2]],[[9368.4,-12.9,'hedge',{h:1.7,t:.9}],[9381.4,-12.9]],[[9507,-13.6,'hedge',{h:2,t:1.2}],[9549,-13]],
 // ---------------- the mountain side: grey pales round the church, the green rails of the car hire and its brick yard
 [[9045.8,14.6,'bars',GREYS],[9045.8,7.8,'bars',GREYS],[9055.6,7.4,'bars',GREYS],[9058.6,9.4,'bars',GREYS],[7698,9069.1]],
 [[9076.4,17.1,'wall'],[9074.9,17.3,'wall',{h:1.9,col:0xeff0ed}],[9071.0,9.3,'wall',{h:1.9,col:0xeff0ed}],[9072.6,7.5,'bars',REED],[9087.6,7.5,'way',REED],[9091,7.5,'bars',REED],[9117,7.4,'wall',{h:1.9,col:0xeff0ed,t:.6}],[9117.7,7.4,'gate',REED],[9127.6,7.4,'wall',{h:1.9,col:0xeff0ed,t:.6}],[9128.3,7.4,'bars',REED],[9161.4,7.4,'bars',REED],[9160.5,8.2,'bars',REED],[9149.1,13.6]],
 [[9099.3,30.3,'panel',{h:1.8,col:0x7d5a48}],[9100.6,33.4,'panel',{h:1.8,col:0x7d5a48}],[9132.6,20.4,'panel',{h:1.8,col:0x7d5a48}],[9149.1,13.6]],
 // the hedge past Bisset Road, the green gates of the car park, and rails with bushes round Palm Grove into Aliwal Road
 [[9176.4,20,'hedge',{h:1.7,t:1.3}],[9176,10,'hedge',{h:1.7,t:1.3}],[9191.4,7.5,'gate',REED],[9199.6,7.4,'bars',REED],[9203.4,7,'bars',REED],[9221.6,6.9,'way',REED],[9223.4,6.9,'bars',REED],[9252,6.9,'bars',REED],[9256.6,9.6,'bars',REED],[9263,20,'bars',REED],[7662.4,9288.9]],
 [[9225,8,'hedge',{h:1.3,t:1}],[9251.4,8,'hedge',{h:2.6,t:1.1}],[9255.4,10.4,'hedge',{h:2.6,t:1.1}],[9261.8,20.6,'hedge',{h:2.6,t:1.1}],[7662.0,9287.4]],
 // ivy over wall and rails on the other corner, the apron of number 306, and the cream wall behind the grass
 [[9283.9,28.2,'hedge',{h:1.7,t:.8}],[9277.2,19.5,'hedge',{h:1.7,t:.8}],[9275.6,9.6,'hedge',{h:1.7,t:.8}],[9278,7.6,'hedge',{h:1.7,t:.8}],[9305.6,7.4,'hedge',{h:1.7,t:.8}],[9306.4,12]],
 [[9319.2,15,'wall',{h:1.6,col:0xdcd0ae,piers:2.2,t:.12}],[9319.4,10.8,'wall',{h:1.6,col:0xdcd0ae,piers:2.2,t:.12}],[9349,10.6,'way',DRIVE],[9355,10.6,'wall',{h:1.6,col:0xdcd0ae,piers:2.2,t:.12}],[9361.6,10.6,'mesh',MESH],[9361.8,7.6,'mesh',MESH],[9402.4,7.6,'mesh',MESH],[9402.6,10.8]],
 [[7687.9,9382.1,'wall',{h:1.7,col:0x8a5442,brick:true}],[9361.8,30,'wall',{h:1.7,col:0x8a5442,brick:true}],[9361.8,10.8,'wall',{h:1.7,col:0x8a5442,brick:true}],[9402.6,10.8,'wall',{h:1.7,col:0x8a5442,brick:true}],[9402.8,30,'wall',{h:1.7,col:0x8a5442,brick:true}],[7694.9,9415.5]],
 // Monawee's hedge between green gates, the wall of Robyndale, and the pale pales of Pinehurst round into Riverstone Road
 [[9402.6,7.6,'gate',REED],[9411.4,7.6,'hedge',{h:1.8,t:1.1}],[9454.6,7.6,'gate',REED],[9460.4,7.6,'hedge',{h:1.8,t:1}],[9465,7.8,'gate',DRIVE],[9470,8.2,'wall',{h:1.5,col:0xd6d5d1,piers:4,t:.2}],[9512,8.6,'gate',DRIVE],[9518.8,9,'bars',GREYS],[9552.6,9.2,'bars',GREYS],[9558.6,13.6,'bars',GREYS],[9561.4,22,'bars',GREYS],[9554.7,36.6]],
]
const PIECES=[
 T_.billboard(8293.6,8296.4,6.86,.85,.42,0x22402f,[['BEAULEIGH MANSIONS',.5,1.06,.22,2.5,0xf0efe6]],{posts:0}),T_.box_(8255.6,8256.1,-7,-7.5,0,1.35,0xb4332c),T_.cabinet(8386.4,-9.4,0x9aa0a2),T_.cabinet(8599,-6.6,0x3f7a55),T_.cabinet(8558,7,0xa8acad,{w:.7,h:1.1}),
 T_.billboard(8406.9,8409.1,-6.5,1.5,.5,0xf0f1ee,[['KENILWORTH',.5,1.75,.3,1.9,0x1d2022]],{posts:2}),
 T_.roof(8406,8434,-15,-20,2.5,.16,0xdfe2e2,{posts:[7,2],fall:.2,type:12}),T_.roof(8440.4,8446,-16,-28,2.5,.16,0xeceeee,{posts:[2,4],fall:.2,type:12}),T_.roof(8468.4,8474.6,-11.6,-20,2.5,.16,0x9a4030,{posts:[2,3],fall:.25,type:12}),
 T_.box_(8507,8515.8,-8.4,-12.4,0,2.4,0xd9bb8c,8),T_.box_(8506.8,8516,-8.2,-12.6,2.4,2.55,0xe9e7e0),
 T_.pole(8538,-6.8,9.2),...[[8570.6,8573.4,0x3a6ea8],[8573.8,8577,0xe9e4d6]].map(([a,b,c])=>T_.billboard(a,b,-7.4,.35,1.6,c,[],{posts:0})),T_.bin(8577.6,-6.8),
 T_.billboard(8620.6,8622.4,-9,.7,1.5,0x5b3f86,[['305',.5,1.75,.5,1,WHITE],['Main Road',.5,1.2,.24,1.4,WHITE]],{posts:2}),T_.box_(8628.4,8632,-31,-34.6,0,2.7,0xeceeee),...[[8623.4,-9.4],[8623.2,-13],[8623.4,-17],[8633.8,-9.6],[8633.8,-13.4]].map(([s,d])=>T_.pot(s,d)),
 ...T_.sails(8490.4,8501,17.6,28,2,2,0x2f62b8),T_.box_(8544.2,8544.9,7.6,8.3,0,2.1,WHITE),T_.box_(8393.1,8393.6,12.6,13.1,0,1.4,0xb4332c),
 // ---------------- the shops
 ...[8672.6,8674.4,8684.6,8687,8689.6,8693.6,8700.4].map(s=>T_.pot(s,-10.4)),T_.bin(8709.6,-7.4),T_.pot(8712.4,-12.2),T_.pot(8725.4,-9.8),T_.bin(8755.6,-11.4),T_.pot(8752.4,-11.6),T_.pot(8786.8,-13.2),...[[8806.4,-11.2],[8811.4,-13.8],[8807.6,-8]].map(([s,d])=>T_.pot(s,d)),
 T_.billboard(8722.6,8725,-8.4,1.7,1.5,0x2f7a55,[['M4 Claremont',.5,2.95,.3,2,WHITE],['KENILWORTH ROAD',.5,2.45,.24,2,0x26282b,0,WHITE],['Kenilworth',.5,1.98,.3,1.6,WHITE]],{posts:2}),
 T_.billboard(8725.6,8728.2,5.9,2.1,1.7,0x2f7a55,[['MAIN ROAD',.5,3.6,.22,1.6,0x26282b,0,WHITE],['M4 Claremont',.5,3.18,.3,2,WHITE],['M4 Wynberg',.5,2.75,.3,1.8,WHITE],['Retreat',.6,2.38,.26,1,WHITE]],{posts:2}),
 T_.cabinet(8722.4,10.2,0x3fa05a),T_.cabinet(8730.2,10.2,0xa9adae),...[[8751.4,8.8],[8759,9],[8766.6,9],[8776,9]].map(([s,d])=>T_.pot(s,d)),...[[8785.4,7],[8791,7],[8795,7],[8799,7.2],[8803.6,7.2],[8808,7.2],[8812.6,8]].map(([s,d])=>T_.pot(s,d)),T_.bin(8813.6,6.8),
 T_.pylon(8844.6,-9.6,4.4,1.7,0x9a9c9c,[['KENILWORTH',3.75,.2,1.3,WHITE,0xd8622c],['MAIN',3.35,.2,.7,WHITE,0xd8622c]],{thick:.5}),T_.bin(8825.4,-7.2),T_.cabinet(8824.6,-9.6,0x9aa0a2,{w:.7,h:1.2}),T_.cabinet(8840.6,8.2,0xb9bbbb,{w:.8,h:1.5}),T_.cabinet(8842.6,8.2,0xb9bbbb),
 // the cafe under its pergola, tables under green umbrellas, brick planters
 T_.roof(8862.6,8872,-11.4,-15.1,2.75,.22,0x4a3a2e,{posts:[4,2],r:.09,post:0x5b4636,type:21}),...[[8849,8853.4],[8856,8860.4]].map(([a,b])=>T_.box_(a,b,-12.4,-13.4,0,.55,0x9c4a34,8)),T_.stall(8830.6,-13.6,'umbrella',0x2f6a4a,2.6,2.6),T_.stall(8834.6,-13.8,'umbrella',0x2f6a4a,2.6,2.6),
 
    // the chimney and the boards at Brooks & Michaels: their own between the pillars, the other two hung on the railings
    T_.box_(8921.5,8922.2,-23.9,-24.6,4,6.7,0x8c8a96),T_.box_(8921.4,8922.3,-23.8,-24.7,6.7,6.85,WHITE),T_.billboard(8916.75,8918.75,-8.4,.78,1.05,0x2b3440,[['BROOKS',.5,1.52,.24,1,WHITE],['& MICHAELS',.5,1.18,.24,1.3,WHITE]],{posts:0}),
    T_.billboard(8929.7,8932.5,-8.3,.5,1.3,WHITE,[['MGP',.5,1.35,.62,1.5,0x8e2434],['PAINTING',.5,.8,.2,1.3,0x4a4e52]],{posts:0}),T_.billboard(8927.3,8929.1,-8.3,1.1,.75,0x2c4a80,[['UPPER',.5,1.62,.2,.8,WHITE],['KENILWORTH',.5,1.32,.2,1.4,WHITE]],{posts:0}),
 ...[[8893.4,8.4],[8902,8.6]].map(([s,d])=>T_.pot(s,d)),T_.pole(8914.6,13,9),T_.box_(8675.4,8678.6,9.4,12,0,.45,0xc79a78,8),
 // ---------------- further south
 T_.pole(9052.6,-13.4,9),T_.cabinet(9053.2,-12.6,0x9aa0a2),T_.box_(9089.4,9092.4,-14.4,-16.4,2.3,2.45,0x4f7a63),T_.billboard(9073.4,9078,7.7,1.9,1.3,0x25364c,[['HABITAT',.55,2.65,.5,2.4,WHITE],['REALTY',.55,2.2,.3,1.4,WHITE]],{posts:2}),
 T_.billboard(9092.6,9096.2,7.7,1.9,1.2,0xeeeeec,[['vineyard',.5,2.7,.55,2.4,0x8e2434],['CAR HIRE',.5,2.2,.24,1.3,0x3a3f44]],{posts:2}),T_.billboard(9096.3,9100,7.7,1.9,1.2,0x25364c,[['HABITAT',.55,2.65,.4,2,WHITE],['REALTY',.55,2.25,.26,1.2,WHITE]],{posts:2}),
 T_.bin(9133,-7.6),T_.pole(9136.4,-24,9),T_.cabinet(9147,-13.4,0x3f7a55),T_.billboard(9196.6,9198,-9.1,.95,.5,0x2f5a45,[['347',.5,1.12,.34,.9,WHITE]],{posts:0}),T_.bin(9216.4,6),T_.box_(9222.7,9223.2,6.3,6.7,.5,1.6,0x5f8a78),
 T_.box_(9228,9251.6,4.85,4.93,.42,.74,0xb4b9bb),...even(9228,9251.6,7).map(s=>T_.post(s,4.98,.7,0x8b9298)),...[9235.6,9242,9248.2].map(s=>T_.billboard(s-.28,s+.28,6,.75,.56,WHITE,[['<',.5,.9,.55,.44,0xc8382c]],{posts:1})),
 T_.box_(9301,9304.4,-13.7,-15.6,0,2.1,0xeceeee),T_.box_(9300.8,9304.6,-13.5,-15.8,2.1,2.25,0x4a7fb0),T_.billboard(9359.4,9361.8,-11.8,1.05,.75,WHITE,[['CORNHILL',.5,1.55,.26,1.7,0x26282b],['GARDENS',.5,1.2,.26,1.6,0x26282b]],{posts:0}),
 T_.box_(9349.6,9352.6,-13,-16,0,2.5,0x5a3c34),T_.box_(9349.2,9353,-12.6,-16.4,2.5,2.7,0x3a3230),T_.pole(9393,-15,9),T_.billboard(9464,9466.6,-10.4,1.1,.55,WHITE,[['DENNEKAMP',.5,1.36,.26,2,0x3a4a55]],{posts:0}),T_.cabinet(9483.6,-9.8,0x6f7f78),
 T_.box_(9326.6,9327.8,8.4,9.4,0,.9,0x9a5648),T_.box_(9335.6,9346.4,15,21.4,2.4,2.6,0xeceeee),T_.box_(9335.4,9337.6,15,21,0,2.4,0x4f8a68),T_.box_(9315.8,9319,12.6,15,0,2.7,0xe6dcc6),T_.box_(9316.6,9318.8,12.45,12.6,.05,2.1,0xf4f4f1,12),
 T_.billboard(9506.4,9511,8.3,.7,.85,0xe0dfda,[['ROBYNDALE',.5,1.12,.42,3.6,0x4a4e52]],{posts:0}),
 T_.billboard(9565,9567.8,-8.6,1.7,2,0x2f7a55,[['M9 Guguletu',.45,3.4,.28,1.8,WHITE],['MAIN ROAD',.5,2.95,.24,1.6,0x26282b,0,WHITE],['M4 Retreat',.5,2.5,.28,1.7,WHITE],['M4 Claremont',.5,2.05,.28,2,WHITE]],{posts:2}),T_.cabinet(9556.4,8.6,0x9aa0a2),
]
const TREES=[
 // the railway side: street trees, the twisted one on the corner of Pine Road, the strip behind the mesh
 [8251,-8.6,8,8,DENSE],[8256.6,-8.4,8,7,DENSE],[8280.6,-13.6,5.4,5,DENSE],[8293.4,-14.4,5,3.6,DENSE],[8320,-26,9,8,DENSE],[8352,-15.4,4,3.6,DENSE],[8400,-9.4,8,11,DENSE],[8404,-10.4,6,5],[8412,-10.4,7,5.6],[8419,-10.6,6,5],[8426,-10.4,7.4,6],[8433,-10.6,6,5],[8440,-10.4,7,6],[8446.4,-10.2,5,4],
 [8489.6,-9.4,9.4,6,PALM],[8472,-22,6,5,DENSE],[8529,-17,5,4],[8548,-14,11,10,DENSE],[8556,-13,12,11,DENSE],[8565,-14,11,10,DENSE],[8573,-20,20,8,NORFOLK],[8551,-25,11,10],[8561,-27,12,10,DENSE],[8590.8,-12.6,9,8,DENSE],[8593,-10.4,7,6,DENSE],[8634.4,-10.6,17,8,NORFOLK],[8649.4,-10.4,9,6,PALM],[8627,-39,8,7],[8622,-44,9,8,DENSE],
 // the mountain side: palms, the big trees behind the mesh, the pines of Schoonzicht
 [8269,11.4,4,4.4,DENSE],[8270.4,15.4,4.2,4.4,DENSE],[8273.4,12.4,4,4.2,DENSE],[8271.8,19.4,4.4,4,DENSE],[8278,11,11,6.4,PALM],[8290,10.4,12,10],[8300,10.8,13,10],[8303.6,12.6,10,6],[8326,16,10,6.4,PALM],[8337.6,10.6,8,7,DENSE],[8350,10.4,9,8,DENSE],[8355.4,12,7,6],
 [8392.6,8.6,11,12,DENSE],[8399,9.4,11,9],[8407,9.6,12,9],[8412,9.4,10,8],[8421,9.6,12,10],[8428,9.4,11,9],[8436,9.6,14,12,DENSE],[8440.6,9.8,7,5.4,PALM],[8446,9.4,11,9],[8455,9.6,12,9],[8462,9.4,11,8],[8468,9.6,11,9],[8512.2,7.9,12,8],[8531,24,9,6,PALM],[8551.4,12.4,14,9,PINE],[8562,12.4,15,10,PINE],[8573,10.4,8,6,PALM],[8632,10,5,4.4,DENSE],[8651.4,9.6,9,7,DENSE],
 // round the shops: the dark trees before the ivy wall, thin ones along the low wall, the old tree of Mains Avenue, fever trees
 [8659.8,9.6,9,8,DENSE],[8665.6,9.6,9,7,DENSE],[8675.8,10.4,8,7,DENSE],[8677.6,10.8,6.4,4.6,PALM],...[8693.6,8698.2,8703.2,8713.6,8718.6,8723.6,8729,8735].map((s,i)=>[s,10+i%2*.4,7.4+i%3*.7,5+i%2,0]),...[[8699,14.6],[8712,15],[8719.6,14.6],[8703.6,17.4]].map(([s,d])=>[s,d,8.4,7,DENSE]),
 [8714.4,-29,20,8,NORFOLK],[8745.6,14,6,5],[8746.4,-34,9,8],[8772.8,8.8,3.4,2.4],[8787.8,7,3,2],[8804,7.2,3.2,2],[8810.6,7.6,3,2.2],[8826,18.6,14,14,DENSE],[8829.4,-12.6,4.6,6.4,5],[8881,-10.2,6.4,7,5],
 [8898,-14.4,7,7.6,DENSE],[8907,-14.6,8,8.6,5],[8931,-11.6,5.6,0,PALM],[8939,-13,3.2,3.6],...[[8943.6,10.6],[8949.4,12.4],[8956,10.8],[8963,12],[8970.4,11],[8978,12.6],[8986,11.4],[8994,12.4]].map(([s,d],i)=>[s,d,9+i%3,8,i%2?5:0]),...[8946.6,8952,8959.6,8967,8974.6,8982,8990.6,8997.4].map((s,i)=>[s,12+i%2,3+i%3*.5,3.2,BUSH]),
 ...[8985.6,8989.6,8993.8,8998.2,9002.6,9007.2].map((s,i)=>[s,-9.8-i%2*1.6,7+i%3*.8,5.6,DENSE]),[8921.4,12.4,3.4,3],[9006.6,10.4,5,5,DENSE],...[9011,9016,9021.6].map((s,i)=>[s,10.4,6.4+i,6,i%2?DENSE:0]),
 // further south, railway side: the garden behind the wall, the hedge of Brentwood, the row of dark trees before Donore Court, fever trees, planes, the thicket at Wetton Road
 [9020,-13,7,6],[9029,-11.4,7.6,7,DENSE],[9036,-11,7,3.6],[9040,-13,8,8,5],[9050.8,-20,8,9,5],[9055.6,-15,7.4,8,DENSE],[9060.4,-12.6,5.4,5],[9065,-12,5.4,6,DENSE],[9070,-13.6,7,6],[9094.8,-20,8,6,PALM],[9108,-15,6,5,PALM],[9110.4,-15.6,6.6,5,PALM],
 [9146.6,-11.4,4,3.4],[9151.8,-9.8,7.4,5,DENSE],[9158.6,-9.6,4.6,5,PALM],[9164.6,-9.4,6,5],[9172.4,-9.6,5.6,4.6,DENSE],[9183.8,-18,6,5,DENSE],[9190.6,-7.8,6,6,DENSE],[9197.4,-8.4,5,4.6],[9214.4,-13,8,6,PALM],[9221,-12.4,6,7.6,5],
 ...[[9243.4,-8.6],[9249.6,-7.4],[9257.6,-8.4],[9263.4,-7.6],[9268,-8.4],[9276,-7.8],[9281.6,-8.4]].map(([s,d],i)=>[s,d,12+i%3*1.4,9.6+i%2*1.4,i%3===1?LEAFY:LIMBS]),[9293.6,-9.6,9,8,DENSE],[9285,-14.6,3,3],...[[9307.6,-9],[9313,-9.8],[9318.6,-8.8]].map(([s,d],i)=>[s,d,8+i%2,8,5]),...[[9309.6,-16.6],[9306.6,-17.4]].map(([s,d])=>[s,d,5.4,5,4]),
 [9330.4,-15,6,6,DENSE],[9335,-14.4,6.4,7],[9340,-15,5.4,5,DENSE],[9347.6,-14.6,8.4,9,DENSE],[9368.4,-9.4,10,13,LEAFY],[9391.6,-9.6,4.6,5,5],...[[9410,-12.6],[9424.4,-12.4],[9431.6,-12.8],[9453.4,-13],[9457.6,-12.2]].map(([s,d],i)=>[s,d,13+i%3,12+i%2*2,LIMBS]),[9484.6,-12.4,4.6,3,PALM],
 ...[[9500,-13],[9507,-15],[9514,-12.4],[9524,-13],[9531,-11.6],[9538,-14],[9545,-12],[9552,-14],[9558.4,-13],[9564,-17],[9520,-17.4],[9536,-21],[9548,-22],[9558,-24]].map(([s,d],i)=>[s,d,8.6+i%4*1.5,8+i%3*1.4,i%3===1?0:DENSE]),...[9498.6,9511,9527,9541.6,9555].map(s=>[s,-10,3,3.4,BUSH]),
 // and on the mountain side: the gum by the church, the dark belt along the green rails, the palms of Palm Grove, the planes of Monawee
 [9028,11.4,9,8,LEAFY],[9044.6,17,8,7,5],...[[9076,11],[9081,12],[9085.4,10.6]].map(([s,d])=>[s,d,8.4,6.4,DENSE]),...[[9101,9.6],[9104,12],[9115.6,10.6],[9131,11],[9135.4,10],[9110,18],[9122,20],[9108,28]].map(([s,d],i)=>[s,d,13+i%3*1.5,11+i%2*2,i%3===1?LEAFY:LIMBS]),
 ...[9141.6,9146,9150.4,9155,9159.4].map((s,i)=>[s,10.4+i%2*1.4,8.6+i%3,6.4,i%2?0:DENSE]),[9170.6,12.4,14,15,LIMBS],[9190,30,11,10,5],...[[9205,11],[9209.4,13],[9213.6,11.4],[9226,12],[9231,14],[9217,18],[9206,20]].map(([s,d],i)=>[s,d,9+i%3*1.4,7.4+i%2,i%2?0:DENSE]),[9219.4,10,10,7,PALM],[9223.4,14,9,6.4,PALM],[9211,26,9,7,PALM],
 [9238.4,10.6,17,8,PINE],[9244.6,10.4,18,8,PINE],...[9232,9236,9241.6,9247.6,9253].map((s,i)=>[s,11.4,3.6+i%2*.6,4,BUSH]),[9281.4,11,5,5],[9296,10.4,8,8,DENSE],[9303,10.6,8.4,8,DENSE],[9322.4,13.4,8,7],...[[9325.6,14],[9328.4,13.4]].map(([s,d])=>[s,d,7,5.6,4]),[9334.4,13.6,4,4.4,5],
 [9383,12.4,6.4,6,DENSE],[9396.4,12.4,5,5],...[9366,9371.6,9377,9388.4,9393,9400].map((s,i)=>[s,9.2,1.8+i%3*.5,2.2,BUSH]),[9363.6,26,9,8,DENSE],[9408.6,15,7,7,DENSE],...[9418,9424,9429.4,9434.6,9441,9447,9455].map((s,i)=>[s,10.6+i%2*1.2,15+i%3,12+i%2*2,LIMBS]),[9430,24,12,6.6,PALM],[9446,24,12.6,6.6,PALM],
 [9462.4,12,7,7],[9516,15,6.6,6.6,DENSE],[9470.6,14.4,5,5],
]
const LAMPS=[[8268,-6.6],[8349,6.6],[8436,-6.2],[8492,-6.4],[8544.6,6.6],[8589,6.6],[8642.4,6.4],[8660.4,-6.4],[8687,6.4],[8712,-6.4],[8733,6.4],[8754.8,-11],[8784.6,6.6],[8842,6.4],[8866,-9.6],[8884,8.6],[8910.6,-6.2],[8929,8.4],[8959,-9],[8976,6.4],[9004,-6.4],[9039,-6.4],[9056,-6.4],[9084,6.4],[9128,6.4],[9160,-6.4],[9216,-6.4],[9262,-6.4],[9287,6.4],[9311,-6.4],[9331,6.4],[9372,6.4],[9414,-6.4],[9425,6.4],[9461,6.4],[9496,-6.4],[9523,6.4],[9540,-6.4],[9550,6.4]]
road.build({areas:['claremont','kenilworth'],fronts:FRONTS,rows:ROWS,fences:FENCES,pieces:PIECES,trees:TREES,lamps:LAMPS,
 // tar on the pavements and in the yards, brick on the drives and on the forecourt of the white offices
 paved:[[8250,8397,-13,-4,4,1],[8397,8449,-7.4,-4,4,1],[8449,8660,-13,-4,4,1],[8250,8660,4,7.4,4,1],[8283.4,8294.2,-46,-12,4,1],[8294.4,8313.6,-16.6,-12,4,1],[8313.6,8324.6,-46,-12,4,1],[8337.4,8349.8,-46,-12.6,4,1],[8349.8,8358.6,-19,-12,4,1],[8398.4,8447.6,-31,-13.4,4,1],[8463.6,8475,-40,-11,4,1],[8494.4,8507,-46,-7.6,4,1],[8520,8543.6,-23,-7.5,4,1],[8617.8,8622.4,-40,-12,4,1],[8622.6,8633.4,-31,-9,2,1],
  [8480,8541,5,17,2,1],[8480,8519,17,28,4,1],[8544.8,8551.6,5,24,2,1],[8581,8587,5,40,4,1],[8597,8603.4,5,12.6,4,1],[8612.4,8625,5,20,2,1],[8642.4,8649.4,5,40,4,1],[8346,8341,7,20,4,1],[8587.4,8595,20,69,7,1],
  [8650,8722,-13,-4,4,1],[8660,8737,4,16,4,1],[8634,8659.4,-46,-8.6,2,1],[8667.6,8674,12,60,4,1],[8679,8695,12.8,17,4,1],[8722,8812.6,-15.6,-10.4,2,1],[8799.6,8816,-22,-4.4,2,1],[8823,8874,-20.6,-4.4,2,1],[8874,9010,-13,-4,4,1],[8747,8818,4.6,11,2,1],[8815,8826,4.6,20,2,1],[8836,8904,4.6,11,2,1],[8904,9010,4,9.4,4,1],[8912,8933.2,-20,-8.4,2,1],[8932.4,8939.4,9,40,2,1],[8904,8917,9,40,4,1],
  [9010,9040,-7.8,-4,4,1],[9074,9092,-17.4,-4,4,1],[9092,9132,-12,-4,4,1],[9180.4,9186,-30,-4,4,1],[9186,9203,-9,-4,4,1],[9202.8,9210,-24,-4,4,1],[9210,9222,-9,-4,4,1],[9289,9296,-60,-4,4,1],[9296,9322,-12.6,-4.6,6,1],[9322,9348,-11.8,-4,6,1],[9348,9362,-11.8,-4,4,1],[9362,9382,-11.8,-5,6,1],[9382,9402,-40,-4,4,1],[9402,9468,-10.4,-4,4,1],[9468.6,9478,-60,-4,4,1],[9478,9488,-10.4,-4,4,1],[9010,9058,4,7.6,4,1],[9072,9164,4,7.2,4,1],[9091.4,9135,8,27,2,1],[9176,9190,4,9.4,4,1],[9190.4,9200,4,40,4,1],[9200,9254,4,6.8,4,1],[9277,9306,4,7.4,4,1],[9306.6,9319,4,12.4,4,1],[9349.2,9355,4,40,4,1],[9319,9402,4,7,4,1],[9403,9411,4,34,4,1],[9411,9470,4,7.4,4,1],[9465,9470,8,34,4,1],[9470,9554,4,8.8,4,1],[9512.2,9518.6,8,30,4,1],[9519.4,9552,9.4,15.8,2,1]],
 plain:[[8250,9570,-60,66]],wipe:[[8587,8596,20,70],[8467,8475,-24,-8],[8405,8435,-22,-13],[8439,8447.4,-34,-18],[8547,8584,-62,-20],[8614,8622,-32,-18],[8751,8782,10,31],[8834.6,8912,7,24],[8783,8797,9,11],[8721,8741.4,-24,-10.6],[8661,8707,-12,-10],[8633,8655,-36,-32.6],[9072,9077,-25,-17],[8762,8787.4,-14,-12]],
 centre:[[8256,8362,0,'dash'],[8406,8576,0,'dash'],[8594,8656,0,'dash'],[8656,8706,.4,'dash'],[8722,8806,.2,'dash'],[8842,9030,.2,'solid'],[9062,9150,0,'dash'],[9186,9224,0,'dash'],[9268,9360,0,'dash'],[9360,9470,0,'solid'],[9480,9560,0,'dash']],
 bays:[[8260,8290,-7.1,-4.9,6,'along',0],[8344,8363,4.4,2.4,6.3,'along',1],[8525.8,8543.2,-22.6,-17.6,2.6,'in',0],[8482,8540,8.4,13.4,2.7,'in',0],[8684,8708,-7.6,-5,6,'along',1],[8695.4,8707.4,5.2,10,2.9,'slant',0],[8711.6,8721.4,5.2,10,2.9,'slant',0],[8730,8800,-5.2,-10.2,2.95,'slant',0],[8751,8787,7.8,5.6,6,'along',1],[8852,8900,-8.8,-6.6,6,'along',0],[8934,8964,-8.4,-6.2,6,'along',0],[8848,8902,6.8,4.7,6,'along',0],[9094,9127,-6.8,-11.6,2.8,'in',0],[9326,9346,-6,-10.8,2.9,'in',null],[9104,9116.4,20,25,2.8,'in',0],[9309,9315,7.4,11.6,2.9,'in',null]],
 cars:[[8268,-6,1],[8287,-6,-1],[8347,-9.6,1],[8360.6,-9.4,1],[8372,-9.8,-1],[8410,-17.4,'in'],[8416,-17.4,'in'],[8425,-17.4,'in'],[8443,-22,'in'],[8486,11,'in'],[8494.4,11,'in'],[8505,11,'in'],[8527.2,-20,'in'],[8532.6,-20,'in']],
})
}
