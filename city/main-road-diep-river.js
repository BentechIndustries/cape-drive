'use strict' // keeps the names of the functions below out of the game's own
// Main Road through Diep River, from the stream south of Plumstead to the southern end of the map: see city/main-road.js.
// The stretch before it is in city/main-road-plumstead.js, the two stations are in city/diep-river-stations.js.
{
const {PI,cos,sin,abs,min,max,round}=Math
const road=CITY.southMain,{things:T_,even,YOUNG,DENSE,PLANE}=road,{base,shop,old,hall,flats,house}=road.looks
const {WHITE,CREAM,GREY,LIGHT,SLATE,CHARCOAL,BLACK,RED,BRICK,TILE,BROWN,BLUE,NAVY,YELLOW,ORANGE,GREEN,GLASS,TIN,CONCRETE,PURPLE}=road.paint
const E9=[-1e5,1e5],INK=0x26282b,FRAME=0xd9dbda
// a showroom: a wall of glass between piers under a deep band
const show=(a,b,{glass=3.2,band,frame=0x2b2e33,bay=2.4}={})=>({shops:false,strips:[[a+.4,b-.4,.12,glass,0x39444c,{bay,frame,out:.08}]],...band&&{bands:[[glass+.15,...band]]}})
// a brick house in a row, with a brown roof and a chimney
const row=(wall,roof=0x5f4a40)=>({...house,high:3,wall,trim:0xe6e2d8,roof,bay:2.8,frac:.5})

// the row at Kendal Road: `more` for what a front has besides
const STRIPED=(shops,own,more)=>({...shop,high:6.6,wall:0xf1f1ee,trim:0xe4e5e2,top:.1,shops,board:0xe9eae6,glass:2.6,canopy:[3.4,2.6,0xf0f0ec,{h:.32}],...own,
 draw(k){if(!k.road&&!k.north)return;let n=max(3,round(k.l/1.05)),w=k.l/n,h=k.top-3.95;for(let i=0;i<n;i++)if(i%2){let q=((i+.5)/n-.5)*k.l;k.part(q,.02,3.85,h,w,.05,0x3f78c4);k.part(q,min(2.6,k.edge)-.03,3.42,.28,w,.07,0x3f78c4)}k.all(.05,.5,.05,0x7f98bd);more?.(k)}})
const FRONTS=[
 // ================================================ the railway side
 // the home for old people beside the car park, two storeys behind a veranda
 [12470,12503,-18.4,{...house,floors:2,high:3,wall:0xe9dfc4,trim:WHITE,roof:0x7d8388,bay:3.2,frac:.5,draw(k){if(k.road)k.veranda({y:2.9,top:5.6,out:1.9,gap:4.1,c:WHITE,rail:[WHITE,1,'bars'],post:[.09,WHITE],upper:[.11,WHITE],roof:[0x7d8388,.14,.5]})}}],
 // sweets under a red canopy, and the men's shop, behind cars on a paved lot
 [12562.8,12568.2,-21,{...shop,high:3.6,wall:0xeceae4,shops:['Tasty Treats'],board:RED,glass:2.2,canopy:[2.9,1.4,0xc8402f,{h:.1,fall:.5}]}],
 [12568.4,12587.8,-18.2,{...shop,high:4.6,wall:0xdedcd5,trim:0xc9c7c0,roof:0x6f6a62,flat:undefined,shops:["The Mens Room",'Hair & Beauty','The Mens Room'],board:BLACK,glass:2.4,canopy:[3.2,1.5,0x2a2c2f,{h:.5}]}],
 [12592,12598.8,-18,{...hall,high:3.8,wall:0xc9cdc8,roof:0x1f6a52,flat:undefined,draw(k){if(k.road)k.slab(12592.6,12598.2,0,2.9,.08,0x8d9396,12)}}],
 [12607.4,12627.4,-13.7,{...flats,look:'late',floors:2,high:3.3,wall:0x9a5a46,brick:true,trim:WHITE,roof:0x5b4c42,flat:undefined,rails:false,kind:3,bay:4.6,frac:.86,sill:.9,head:2.4,canopy:[3.05,1.1,WHITE,{h:.45}],piers:[4.9,.5,.25,0xefeee9,{head:false}]}],
 [12629,12650,-16.4,{...hall,high:4.6,wall:0x8f969c,trim:0xe4e6e6,roof:0xe2e3e1,flat:undefined,...show(12630,12649,{glass:2.5,frame:0xe4e6e6}),bands:[[3,1.1,.35,0x7b838a]],signs:[['iDS',12633,3.55,.7,2,WHITE],['DESIGN CENTRE',12641,3.55,.45,6.4,WHITE]]}],
 // a yellow cottage on the corner beside a long white workshop
 [12680.6,12692,-15.4,{...house,high:3.2,wall:0xe9cf7a,trim:WHITE,roof:0xa03a30,bay:3.2}],
 [12692.2,12699.4,-15,{...old,high:4.2,wall:0xefeee9,top:.4,shops:[' '],board:0x5a6068,glass:2.3}],
 // shops with striped awnings round a corner
 [12717.6,12734.2,-15,{...shop,high:4.7,wall:0xc3d3dc,trim:0xeef1f2,top:.4,corner:[0,4.2],wrap:'s',shops:[' '],board:0x33506c,glass:2.3,
  draw(k){if(!k.road&&!k.south)return;if(k.road)[['Superette',12721.6],['Take Aways',12726],['Bakery',12730.6]].forEach(([w,s])=>k.words(w,s,4.2,.42,3.6,0x33506c));let l=k.l/2-.1;k.awning(...E9,3.55,.85,1.7,0xeef0ee,13,.3);let n=max(2,round(k.l/.9));for(let i=0;i<n;i+=2){let a=k.at(-l+i*2*l/n),b=k.at(-l+(i+1)*2*l/n);k.awning(min(a,b),max(a,b),3.57,.85,1.72,0x2f6a9a,13,.31)}}}],
 // behind the petrol station
 [12777,12808.4,-27,{...hall,high:4.6,wall:0xe6e5df,roof:0xb3b1a8,flat:undefined,shops:['Workshop',' ','Tyres',' ','Quick Shop'],board:0x3a3d40,glass:2.4}],
 [12809,12815.2,-24.4,{...house,high:2.9,wall:0xeeece4,roof:0xa03a30,kind:4}],
 // the restaurant behind its trees, with a wooden terrace
 [12831,12841,-22.4,{...house,floors:2,high:3,wall:0x7f93a3,trim:WHITE,roof:0x9a5e4c,bay:3,draw(k){if(!k.road)return;k.slab(...E9,.02,.35,3.2,0x8a6a4a,21);k.rail(...E9,.35,1,3.1,0x6d5238);k.awning(...E9,3.2,.5,3,0xc9c4b4,13,.12);k.columns(...E9,4.6,2.9,2.8,.08,0x6d5238);k.words('RESTAURANT',k.at(0),4,.5,5.4,WHITE)}}],
 [12864.4,12880,-19.4,{...hall,high:4.6,wall:0xecebe5,trim:0xd6d5cf,top:.1,shops:[' ',' ','Fruit & Veg'],board:0xc4252c,glass:2.4,canopy:[3,2,0xdfe0dd,{h:.14,fall:.3,posts:[4.8,.06,0x8b9094]}],bands:[[3.6,1.35,.12,0xdadcda,12]],signs:[['DIEP RIVER SUPERMARKET',12872.2,4.2,.62,11,WHITE,0xc4252c,.2]]}],
 // the accountants, white with a blue-grey roof and a chimney
 [12897.4,12909,-13.2,{...house,floors:2,high:3.1,wall:0xf1f1ed,trim:WHITE,roof:0x6d8394,bay:3,frac:.46,signs:[['PKF',12903.2,2.75,.6,2.2,0x2f4f8f]]}],
 [12909.2,12923.8,-20.8,{...house,high:3.6,wall:0xecece7,roof:0x73706a,bay:3.4}],
 [12931.4,12943.6,-13.7,{...shop,floors:2,high:3.2,wall:0xf0efeb,trim:0x3a414c,top:.3,kind:3,bay:4,frac:.84,sill:.9,head:2.4}],
 // a low white hall under a broad brown-red roof, and a tin one beside it
 [12969.4,12989,-13,{...house,look:'late',high:3.5,wall:0xeeede7,trim:WHITE,roof:0x7d4136,kind:3,bay:3.8,frac:.7,bare:true}],
 [12992.2,13008.8,-13,{...hall,high:4.4,wall:0xe3e4e2,trim:0xcfd1cf,...show(12993,13008,{glass:2.6,frame:WHITE}),bands:[[3.1,1.2,.3,0xd3d6d5,12]]}],
 // the Tramways centre: two storeys, white over dark, under a thin roof that reaches far out
 ...[[13026.4,13052.4,-27],[13052.6,13067,-24.6],[13067.2,13083,-27]].map(([a,b,d],i)=>[a,b,d,{...shop,floors:2,high:3.6,wall:i===1?0x4a5056:0xf0f0ec,trim:0xf0f0ec,top:.05,shops:i===1?[' ','Tramways',' ']:i?[' ','Physio',' ']:['Pharmacy','Cafe','Deli',' ','Vet'],board:0x2f5f86,glass:2.6,
  strips:[[a+.8,b-.8,4.5,1.7,0x39454e,{bay:1.7,frame:0xe9eaea}]],bands:[[3.45,.35,1.5,0xf4f4f1],[-.05,.22,1.7,0xf4f4f1]],signs:i===1?[['TRAMWAYS',a+7.2,6.55,.6,6.4,WHITE]]:[]}]),
 // ------------------------------------------------ south of Kendal Road
 // the dark green brick house on its corner: black and white awnings, a painted window wall, bay trees in pots
 [13202,13249.6,-11.4,{...shop,high:5.4,wall:0x2f4a3c,brick:true,trim:0x24392e,top:.5,corner:[5,3],wrap:'ns',shops:false,
  draw(k){if(!k.road&&!k.north&&!k.south)return;if(!k.road||k.l<12){k.windows([k.at(0)],.9,min(2.4,k.l-1.4),1.9,{frame:WHITE,rim:.1,panes:[3,2]});return}
   for(let s of even(13208,13246,8)){k.windows([s],.8,2.9,2.1,{frame:WHITE,rim:.1,panes:[4,2]});k.awning(s-1.8,s+1.8,3.75,.75,1.35,0x1d1f21,13,.22);for(let q of [-1.35,-.45,.45,1.35])k.awning(s+q-.2,s+q+.2,3.77,.75,1.37,0xf0efea,13,.23)}
   k.words('INTERIORS',13227,4.45,.62,7.4,0xe9dfc0);k.poster(13246.2,.7,1.3,2.2,0x8fb0c8,0x5f7f4a,'food',.12)}}],
 // the long row with the striped parapet, blue and white upright over the shops and on the edge of the canopy, and white boards on it
 [13267.4,13285.4,-12,STRIPED(['SMEG',' ','SMEG',' '],{corner:[4,0],wrap:'n',signs:[['REST ASSURED',13277.4,5.1,1,8.4,0xd4688f,0xf4f4f1]]},k=>{if(k.north)k.words('REST ASSURED',k.at(0),5.1,.8,min(6.4,k.l-.6),0xd4688f,{back:0xf4f4f1})})],
 [13285.6,13304,-12.2,STRIPED(['Samsung','Weber','Restonic'],{signs:[['APPLIANCES',13291,5,.9,7,0x3a3f46,0xf4f4f1]]})],
 [13304.2,13323,-12.2,STRIPED(["Mama's Wool",'Haberdashery',' '],{signs:[["MAMA'S WOOL & HABBY",13313,3.98,.6,9,0x2f4f8f,0xf4f4f1]]})],
 [13323.4,13339,-11.6,STRIPED(['Curtains','Blinds','Curtains'],{signs:[['CURTAINS & BLINDS',13331.2,5.1,1,11,0x23282e]]})],
 [13339.2,13353.4,-11.8,STRIPED(['Upholstery',' ','Lamps'],{high:5.1,signs:[['UPHOLSTERY',13344,4.3,.6,4.4,0xe8b8a0,0x6b2f3a]]})],
 [13355.2,13361.8,-11.4,{...old,high:4.6,wall:0xd6d0c0,top:.4,shops:['Locksmith'],board:0xe0b62e,glass:2.3,canopy:[3,1.3,0x9aa0a3,{h:.12}]}],
 // number 135, a white house with a curved gable that has become a shop, behind its forecourt
 [13362,13378,-16.8,{...house,high:3.6,wall:0xf3f2ed,trim:WHITE,roof:0x6b4a3c,shops:[' ',' '],board:0x2a2c2f,glass:2.2,gables:[['curl',13370,3,2.6,0xf3f2ed,0xe2dfd6,3.6]],signs:[['135',13370,4.6,.6,1.4,INK]]}],
 // the auto centre, and the flats that look over it
 [13387,13413.8,-13.2,{...hall,high:5,wall:0xf0f1ee,trim:0x3f7a58,roof:0x5f7a5c,flat:undefined,shops:['Auto Centre','Tyres','Brakes','Exhausts','Batteries'],board:0x2f7a4f,glass:2.7,bands:[[3.8,1.1,.2,0x3f7a58]],signs:[['AUTO CENTRE',13400.4,4.32,.7,8.6,WHITE,undefined,.3]]}],
 // used cars in a pale showroom between two streets
 [13428.4,13459.2,-12,{...hall,high:5.8,wall:0xd3d6d6,trim:0xbfc3c3,top:.1,corner:[3.6,0],wrap:'n',shops:false,draw(k){if(!k.road&&!k.north)return;k.glass(...E9,.12,3.3,0x39444c,{bay:3.4,frame:0xe4e5e4});k.band(3.6,1.6,.5,0xe1e4e4,12,k.ends('n'));k.posts(...E9,4.8,0,3.6,.7,.34,0xd9dcdc);if(k.road&&k.l>8){k.words('MEKOR',13438,4.4,.95,5.6,0x2f4f9c,{out:.56});k.words('PRE-OWNED',13450,4.4,.7,6.4,RED,{out:.56})}}}],
 // a petrol station's shop, then flats over a yellow launderette
 [13468.8,13480,-30.8,{...shop,high:3.8,wall:0xe6e7e4,shops:['Fresh Stop',' '],board:0xf2551f,glass:2.5,bands:[[2.95,.8,.25,0xf2551f]]}],
 [13495,13521,-14.2,{...flats,deep:20,floors:4,high:3,wall:0xc3c7c9,trim:0xe9eaea,rails:'rail',reach:1.3,bay:4.2,frac:.62,dark:1,top:.5}],
 [13491.6,13512.4,-9.2,{...shop,deep:4.4,high:3.9,wall:0xf0c22e,trim:0xd9aa1e,top:.1,shops:['GPT Laundry','Cell Shop','Superette'],board:0x2f5fae,glass:2.4,canopy:[3.1,1.6,0xe4b41e,{h:.3}]}],
 [13526,13553.8,-8.8,{...shop,floors:2,high:3.5,wall:0xf1f2f0,trim:0x2f62b0,top:.3,shops:[' '],board:0x2f62b0,glass:2.5,kind:3,bay:4.6,frac:.8,sill:1,head:2.4,bands:[[3.35,.32,.3,0x2f62b0],[-.1,.3,.2,0x2f62b0]],
  draw(k){if(!k.road)return;[['LIGHTING',13530],['TILES',13537],['BATHROOMS',13543.5],['PAINT',13550]].forEach(([w,s])=>k.words(w,s,4,.4,4,0x2f62b0));for(let s of even(13527,13552.8,5)){k.awning(s-2,s+2,3.3,.75,1.5,0x3f72c0,13,.2)}}}],
 [13554.2,13565.4,-11.6,{...hall,high:6,wall:0x2f5fa8,trim:0x274f8c,top:.05,...show(13555,13564.6,{glass:2.8,frame:0xe4e6e8}),signs:[['ABB',13559.8,4.6,1.2,4,WHITE,undefined,.14]]}],
 // three car dealers side by side
 [13599.2,13612,-14,{...hall,high:6.2,wall:0x26282b,trim:0x1d1f21,top:.05,...show(13600,13611.6,{glass:3.5,band:[1.7,.5,0x1d1f22]}),signs:[['KIA',13605.6,4.6,1.1,4,WHITE,undefined,.58]]}],
 [13612.2,13624.4,-14,{...hall,high:6.2,wall:0xd9dcde,trim:0xbfc4c8,top:.05,...show(13612.6,13624,{glass:3.5,band:[1.7,.5,0x2f58a8]}),signs:[['TATA MOTORS',13618.2,4.6,.8,8.6,WHITE,undefined,.58]]}],
 [13624.8,13638,-9.2,{...hall,high:6.4,wall:0x4c5157,trim:0x3a3e43,top:.05,...show(13625.4,13637.4,{glass:3.6,band:[1.9,.5,0x3f4449]}),signs:[['PRE-OWNED',13631.4,4.7,.7,7,WHITE,undefined,.58]]}],
 [13638.2,13656.8,-14.6,{...hall,high:5.4,wall:0xeceeed,trim:0xd3d6d6,top:.05,...show(13639,13656,{glass:3,frame:WHITE}),signs:[['SERVICE & PARTS',13647.4,4.2,.6,8.4,0x2f58a8,undefined,.14]]}],
 // ------------------------------------------------ south of Eton Road
 // the home store in the old factory: shops in front, then a long blank wall with a dark foot
 [13670.8,13718,-10.3,{...hall,floors:1,high:8,wall:0xe6e7e4,trim:0xcfd1ce,top:.1,wrap:'n',shops:['Mr Price Home',' ','Mr Price Home',' ',' ','Mr Price Home',' '],board:0xc4252c,glass:3,bands:[[3.6,.5,2.2,0x26282b],[.02,.4,.08,0x3a3d40]],
  signs:[['MR PRICE HOME',13682,5.9,1.3,14,WHITE,0xc4252c],['HOME',13707,5.9,1.3,5,WHITE,0xc4252c]],
  draw(k){if(k.north){k.words('MR PRICE HOME',0,5.9,1.2,min(13,k.l-3),WHITE,{back:0xc4252c})}
   // a frame tower of rusty steel over the corner
   if(k.road)for(let s of [13671.4,13675.4])for(let o of [-.4,-4.2])k.slab(s-.12,s+.12,8,4.4,o+.24,0x7d4a32,13,o);if(k.road)for(let y of [9.4,10.9,12.3])k.slab(13671.3,13675.5,y,.18,-.14,0x7d4a32,13,-.4)}}],
 [13718.2,13752.4,-10.3,{...hall,high:7.6,wall:0xdfe0dd,trim:0xcfd1ce,top:.1,corner:[0,3],draw(k){if(!k.road&&!k.south)return;k.all(0,1.1,.07,0x4a4e52);k.posts(...E9,5.6,1.1,k.top-1.2,.12,.05,0xcccecb);if(k.road)for(let s of even(13722,13746,5))k.glass(s-1.6,s+1.6,5.4,.7,0x4a545c,{bay:1.1,frame:0xc3c6c4})}}],
 [13765.4,13788.2,-13.8,{...hall,high:5.8,wall:0xeceeed,trim:0xd3d6d6,roof:0x4c4f52,...show(13766,13787.6,{glass:3.1,band:[1.7,.55,0xf4f5f3]}),draw(k){if(k.road){k.posts(13766,13787.6,.42,3.3,1.55,.12,.66,0xdfe2e1);k.words('SUZUKI',13776.8,4.1,1,7,0xd0282c,{out:.8,back:WHITE})}}}],
 [13800,13841,-15.8,{...flats,floors:3,high:2.9,wall:0x9a5240,brick:true,trim:0xd9d9d4,rails:'solid',reach:1.2,bay:4.1,frac:.6,top:.35}],
 // brick houses in a row behind their trees
 [13862,13876.8,-19,row(0x9c5b45)],[13883.4,13894.6,-18.2,row(0xa8674f)],[13898.2,13909.6,-19.2,row(0x9c5b45)],[13915.4,13926.8,-20,row(0xa8674f)],
 [13946.6,13962.2,-10.8,{...shop,high:4.2,wall:0xe6e3d9,trim:0xd3cfc4,roof:0x8d9499,flat:undefined,shops:['Vet Shop',' ','Motor Spares'],board:0x33506c,glass:2.3,canopy:[2.9,1.2,0x9aa0a3,{h:.12}]}],
 [13965.4,13980,-11.4,{...house,high:3,wall:0xf0ede4,trim:WHITE,roof:0x4a4643,bay:3}],

 // ================================================ the side of the vineyards
 // car dealers in glass behind their rows of cars
 [12549.4,12566,20,{...hall,high:6.4,wall:0xe9ebec,trim:0xf4f5f4,...show(12550,12565.4,{glass:4,band:[.9,.4,0x26282b]}),signs:[]}],
 [12566.2,12594.2,18,{...hall,high:7,wall:0xe9ebec,trim:0xf4f5f4,...show(12567,12593.6,{glass:4.2,band:[1,.5,0x26282b]}),bands:[[4.35,1.1,.5,0x26282b],[-.3,.45,1.1,0xf4f5f4]],signs:[['HYUNDAI',12576,4.9,.85,7.4,WHITE,undefined,.58],['DIEP RIVER',12587.4,4.9,.5,5,WHITE,undefined,.58]]}],
 [12606.4,12626.2,18,{...hall,floors:2,high:3.5,wall:0x3a4149,trim:0x2b3036,kind:0,...show(12607,12625.6,{glass:3.1,band:[.8,.5,0x2f58a8]}),strips:[[12607,12625.8,.12,3.1,0x39444c,{bay:2.4,frame:0x2b2e33,out:.08}],[12607,12625.8,4.3,2.1,0x33424e,{bay:1.6,frame:0x22262b}]],signs:[['MOTORS',12616.4,3.68,.6,6,WHITE,undefined,.58]]}],
 [12633.2,12655.6,17,{...hall,high:6.2,wall:0xdddedb,trim:0xc9cbc8,...show(12634,12655,{glass:3.2,band:[1.4,.4,0xc4252c]}),signs:[['CARS',12644,4.05,.9,5,WHITE,undefined,.5]]}],
 [12656.2,12675,18.6,{...shop,high:4.6,wall:0x6b6e70,trim:0x55585a,top:.3,shops:['Cafe',' ','Deli'],board:0x2f3336,glass:2.4}],
 [12669.6,12675,9.8,{...old,deep:7,high:4.2,wall:0xdfdfdb,trim:0x8d9397,corner:[0,-2.4],wrap:'s',top:.8,shops:[' '],board:0x4a5157,glass:2.3,bands:[[3.2,.14,.14,0x7b8287],[3.6,.14,.14,0x7b8287]],strips:[[12670,12672.6,.6,2.1,0x26343c]],sides:true,
  draw(k){if(k.south&&k.l>4)k.windows(even(-k.l/2+1.8,k.l/2-1.4,2).map(q=>k.at(q)),.8,1.7,1.7,{panes:[2,2]})}}],
 // the old corner shop, with a red-brown veranda over the pavement
 [12684.4,12702.8,10.4,{...house,look:'main',high:4,wall:0xd9c9a8,trim:0x7a3a30,roof:0x743c33,corner:[2,0],wrap:'n',shops:['General Dealer',' ','Antiques'],board:0x7a3a30,glass:2.3,canopy:[2.85,3.4,0x7a3a30,{h:.12,fall:.6,posts:[4.4,.08,0xe6dfcd,{foot:0x7a3a30,footHigh:.7}]}]}],
 [12703.2,12708.6,12.4,{...hall,deep:9,high:3.4,wall:0x9aa2a6,roof:0xa9b0b3,shops:[' '],board:0x5b6268,glass:2.2}],
 [12737.6,12785,30,{...hall,deep:14,high:6.4,wall:0xeef0ef,trim:0xdadcdb,...show(12739,12784,{glass:3.6,band:[1.6,.7,0xf6f7f5]}),signs:[['USED CARS',12752,4.55,.9,8.4,0x5a3f9c,undefined,.8],['FINANCE',12774,4.55,.7,5.6,0x5a3f9c,undefined,.8]]}],
 [12787.4,12819.4,23.4,{...hall,high:7,wall:0xeef0ef,trim:0xdadcdb,...show(12788,12819,{glass:4,band:[1.8,.6,0xf6f7f5]}),signs:[['MOTOR CITY',12803.4,5.05,1.1,11,0x5a3f9c,undefined,.7]]}],
 // brick offices behind black palings, with a green roof
 [12874.2,12899.2,19.6,{...house,look:'late',floors:2,high:3.2,wall:0x8b8580,brick:true,trim:0xe3e2dc,roof:0x5f7d5c,kind:3,bay:3.6,frac:.7,sill:.9,head:2.4,bare:true,draw(k){if(k.road){k.slab(12884.6,12888.8,0,3.2,1.6,0xe3e2dc,13,1.3);k.slab(12884.6,12888.8,3.2,.4,1.8,0x5f7d5c);k.slab(12885.2,12888.2,.05,2.7,.1,0x2b3238)}}}],
 [12910,12930,24,{...house,high:3.2,wall:0xd9cfbd,roof:0x5b4f47,bay:3.2}],
 // cottages with tiled roofs behind their walls and hedges
 [12987,12997.2,14.4,{...house,high:3.1,wall:0xeae6da,roof:0x454547,bay:2.9}],[13002,13016,16,{...house,high:3.1,wall:0xf0ede4,roof:0x7a2f2c,bay:2.9}],[13021,13033,14.4,{...house,high:3.1,wall:0xeee9dc,roof:0xa8402f,bay:2.9}],[13035.2,13048,16.6,{...house,high:3.1,wall:0xf0eee6,roof:0x5f8a72,bay:2.9}],[13069,13085,15,{...house,high:3.1,wall:0xf3f2ec,roof:0x9b9088,bay:2.9}],
 // dark grey shops with bright boards on a corner
 [13102.2,13128.6,13.2,{...shop,high:4.8,wall:0x55595e,trim:0x44484c,top:.2,wrap:'s',shops:['Pet Shop','Take Aways','Launderette','Barber','Pharmacy','Cafe'],board:0x2a9aa0,glass:2.5,canopy:[3.1,1.7,0x3f4347,{h:.25}],bands:[[3.6,.9,.1,0x2f6fb4]]}],
 [13143,13166.6,24,{...flats,look:'late',floors:2,high:3.3,wall:0xe3e1da,trim:0xcfccc3,rails:false,kind:3,bay:4,frac:.8,top:.4}],
 // Vencasa, three grey storeys behind a car park, a golf shop and a dealer in car parts on the corner
 [13428,13444,16.2,{...shop,floors:3,high:3,wall:0x9da3a8,trim:0xe3e5e6,roof:0x3f4c57,flat:undefined,kind:3,bay:3.6,frac:.8,sill:.9,head:2.4,signs:[['VENCASA',13436,6.05,.6,5.4,WHITE]]}],
 [13453.4,13466,12.8,{...shop,high:5.4,wall:0xf0f0ec,trim:0xdadbd7,top:.1,shops:['Big Golf',' '],board:0x1f6a3a,glass:2.6,canopy:[3.2,1.4,0xe4e5e2,{h:.2}],signs:[['BIG GOLF',13459.8,4.35,.9,7,WHITE,0x1f6a3a]]}],
 [13466.2,13480,12.8,{...shop,high:5.2,wall:0xe9e4d8,trim:0xd3ccbc,top:.2,corner:[0,3],wrap:'s',shops:['Korean Car Parts',' ','Korean Car Parts'],board:0x1d1f22,glass:2.5,canopy:[3.1,1.4,0x8d9396,{h:.2}],posters:[[[13469,13473.4],.5,1.7,1.9,0xe07aa0,WHITE,'text']],signs:[['KOREAN CAR PARTS',13472.6,4.2,.75,9.6,0xf0c62e,0x1d1f22]]}],
 [13499.6,13509,14.2,{...house,high:3.1,wall:0x7fa3c4,trim:WHITE,roof:0xb03a2e,bay:2.8}],
 [13512,13523,16,{...house,look:'late',high:3.3,wall:0xe6ddc8,roof:0x5b4037,shops:['Bargains',' '],board:0x3a3d40,glass:2.2}],
 // the old hall with its railing over a row of shops
 [13524.4,13551.8,12.6,{...shop,deep:5,high:4.1,wall:0xf0efea,trim:0xdedcd5,top:.1,corner:[0,3],wrap:'s',shops:['We Sell Foam','Foam & Fabric','Upholstery',' ','Take Aways','Cell Shop'],board:0x2f7f4a,glass:2.4,canopy:[3.1,1.5,0x2a2c2f,{h:.25}],draw(k){if(k.road&&k.l>8){k.slab(13538.2,13551,3.4,.65,.2,0xc4252c);k.rail(...E9,4.1,.95,.02,0xe9eae8)}}}],
 [13525.4,13550,18.2,{...house,look:'main',deep:27,floors:2,high:3.4,wall:0xf3f2ed,trim:WHITE,roof:0xb0442f,bay:3.2,frac:.44}],
 // parts and tyres in a dark shed, then the restaurant in its garden
 [13583.4,13608,12.8,{...hall,high:5.8,wall:0x9c2f2a,trim:0x842722,roof:0x4a4643,shops:['Pre-Owned Perfection',' ','Continental','Tyres','Continental'],board:0xf0a82e,glass:2.7,canopy:[3.3,1.3,0xf0a82e,{h:.7}],signs:[['PRE-OWNED PERFECTION',13589.6,4.8,.55,10,WHITE],['CONTINENTAL',13602.4,4.8,.55,7,0x26282b,0xf0c62e]]}],
 [13608.2,13620.8,22.2,{...house,high:3.2,wall:0xd9cfba,roof:0x9a9a94,bay:3}],
 [13630.2,13638.8,9.2,{...house,look:'main',high:3.6,wall:0x3a3d40,trim:0x8a6a4a,roof:0x4a4640,kind:4,bay:2.6,signs:[['RESTAURANT',13634.5,3,.46,5.4,0xe9d9b0]]}],
 // a white cottage with an arched porch
 [13652.4,13674,13,{...house,high:3.1,wall:0xf3f2ed,trim:WHITE,roof:0x7f878c,bay:3.1,draw(k){if(k.road){k.arcade(13661,13665.4,0,3.3,1.5,[[13661.8,13664.6,0,1.6,1.1]],0xf3f2ed,{from:1.2});k.gable('point',13663.2,3.25,2.4,1.5,0xf3f2ed,WHITE,{out:1.45})}}}],
 [13684.2,13712.6,16,{...house,look:'late',high:3.3,wall:0xe3e6e6,roof:0x5f7585,kind:3,bay:4,frac:.7,bare:true}],
 // number 250: two white wings with gables and a blue awning between them, under a green tin roof
 ...[[13726,13732.2,10.2,1],[13732.2,13740.8,13.6,0],[13740.8,13746.6,10.2,1]].map(([a,b,d,wing])=>[a,b,d,{...house,deep:wing?14:11,high:3.7,wall:0xf3f3ef,trim:WHITE,roof:0x5f7a4a,kind:wing?4:0,bay:2.6,gables:wing?[['curl',(a+b)/2,2.5,2.4,0xf3f3ef,0xe0dfd8,3.7]]:[],shops:wing?false:['250 Vape Shop'],board:0x2f5fae,glass:2.2,canopy:wing?undefined:[2.8,3,0x2f62b0,{h:.12,fall:.5}]}]),
 [13750.6,13769.2,26.4,{...house,high:3.2,wall:0xeceae2,roof:0x7b8085,bay:3.2}],
 [13805,13818,24.6,{...house,floors:2,high:2.8,wall:0xf0e6cc,trim:WHITE,roof:0x5f5a55,bay:2.9}],
 [13880,13891,18.4,{...house,high:3.1,wall:0xf0ede4,roof:0x84473a,bay:2.9}],
]

const FLATTISH={...flats,floors:3,high:2.8,wall:0xb9bdbf,trim:WHITE,roof:0x6f757a,flat:undefined,rails:'rail',reach:1.2,bay:3.6}
const home=(s,d,wall,roof,floors=1)=>[s,d,{...house,floors,wall,roof}]
// a building whose walls do not run along the road: a point in it, and what it looks like
const ROWS=[
 // the long cottages under red tiles, with white walls between them and a veranda in front
 [12398,-25,{...house,high:2.9,wall:0xefe6cf,trim:WHITE,roof:0xb0533c,bay:3.4,frac:.44,more(k){if(k.l<20)return;k.awning(...E9,2.95,.45,2,0xb0533c,11,.1);k.columns(...E9,4.6,1.75,2.4,.07,WHITE);for(let t of [-.26,-.2,.12,.18])k.part(t*k.l,.02,0,3.3,.3,.35,WHITE)}}],
 [12524,-59,FLATTISH],[12407,-95,{...flats,floors:2,high:3,wall:0xe6dcc4,trim:WHITE,roof:0x8f5a48,flat:undefined,rails:false}],
 // the 3 Arts Village: a cream shopping centre behind its car park
 [12358,94,{...hall,floors:2,high:4.6,wall:0xe3d9c2,trim:0xc9bda3,top:.5,sides:true,more(k){if(k.l<18)return;k.glass(k.at(-k.l/2+1),k.at(k.l/2-1),.1,3.1,0x39444c,{bay:3.2,frame:0x3a3d40});k.band(3.5,.5,2.2,0xc8583a);k.words('3ARTS VILLAGE',k.at(0),6.4,1.3,min(15,k.l-4),0x9c3f2a)}}],
 [12477,42,{...hall,high:5.2,wall:0x3a322c,trim:0x2b2622,shops:["Nando's",' '],board:0xc4252c,sides:true,more(k){k.glass(k.at(-k.l/2+.5),k.at(k.l/2-.5),.1,2.8,0x39444c,{bay:2.2,frame:0x1d1f22});k.band(3.2,1.2,.4,0x8a2f24);if(k.l>12)k.words("NANDO'S",k.at(0),3.8,.8,6,WHITE,{out:.46})}}],
 [12478,83,{...hall,high:5,wall:0x4a3a30,trim:0xc4252c,sides:true,more(k){k.glass(k.at(-k.l/2+.5),k.at(k.l/2-.5),.1,2.8,0x39444c,{bay:2.2,frame:0x1d1f22});k.band(3.4,.9,.4,0xc4252c);if(k.l>12)k.words('BURGER KING',k.at(0),3.85,.6,7,WHITE,{out:.46})}}],
 // the police station: yellow ochre with white edges under grey hipped roofs
 [12855,27,{...house,high:3.5,wall:0xd9a441,trim:WHITE,roof:0x8d9296,bay:3.2,frac:.42,sides:true,more(k){k.band(.02,.5,.08,WHITE);if(k.road&&k.l>10){let s=k.at(0);k.slab(s-3.4,s+3.4,2.55,.9,.3,0x2f5fae);k.words('DIEP RIVER',s,3.18,.36,4.4,WHITE,{out:.36});k.words('SAPS',s,2.78,.34,2,WHITE,{out:.36})}}}],[12849,65,{...house,high:3.5,wall:0xd9a441,trim:WHITE,roof:0x8d9296}],
 home(12531,28,0xeee9dc,0x8a4636),home(12950,15,0xf0ede4,0xb8452f),
 // terraced houses behind the white wall
 ...[[13326,28],[13338,28],[13351,28],[13365,28],[13377,28],[13392,28],[13404,30],[13406,42]].map(([s,d],i)=>home(s,d,i%2?0xe4e4de:0xf0efe9,0x9a4a35,2)),
 // Thornton Mews and the houses after it
 [13797,48,{...flats,floors:2,high:2.9,wall:0x9da2a4,trim:WHITE,roof:0x55585b,flat:undefined,rails:false}],[13841,21,{...flats,floors:2,high:2.9,wall:0xefe6cf,trim:WHITE,roof:0x55565a,flat:undefined,rails:false}],
 home(13927,31,0xf0ede4,0x54504c),home(13977,25,0xf2f0ea,0xe0e0dc),home(13988,25,0xe9e2d2,0x5b4c44),home(13949,36,0xf0ede4,0x7f5140),home(14036,35,0xe6e3da,0x8d9497),
 home(14035,-36,0xf0ede4,0x4a4e54),home(14040,-22,0xf0ede4,0x4a4e54),
]

const LOW={h:1.3,col:0xeceae4},WHITEWALL={h:1.9,col:0xefede6},SAFE={h:1.9,col:0x9aa0a4,piers:2.8},DARK={h:1.9,col:0x3a3f44,piers:2.8},GREENBARS={h:1.9,foot:.6,wall:WHITE,col:0x3f7a5a,piers:3},BLUEBARS={h:1.9,foot:.5,wall:0xe6d9b0,col:0x2f5fae,piers:2.9},PRECAST={h:1.8,col:0xd8bd7a}
const HEDGE={h:1.7}
const FENCES=[
 // the old people's cottages: white wall with green palings from the stream to the street, and round behind to the buildings
 [[12353.6,-30.4,'bars',GREENBARS],[12357.2,-13.4,'bars',GREENBARS],[12403,-13,'way',GREENBARS],[12408.8,-13,'bars',GREENBARS],[12431,-9.8,'bars',GREENBARS],[12442,-9.2,'way',SAFE],[12449,-9.2,'bars',SAFE],[12468,-8.6,'bars',SAFE],[12505,-8.6,'way',DARK],[12511,-8.6,'bars',DARK],[12548.6,-8.6,'bars',DARK],[12549.4,-14,'bars',DARK],[12547.4,-33,'bars',DARK],[12538.6,-33.4]],
 // iDS: grey palisade before its trees, round the corner of the street
 [[12650.2,-17.4,'bars',SAFE],[12650.6,-9.4,'bars',SAFE],[12661,-9.4,'bars',SAFE],[12665.6,-15,'bars',SAFE],[12663.9,-26,'bars',SAFE],[12662.6,-34,'bars',SAFE],[12645,-36]],
 // round the building plot behind its boards
 [[12734.6,9.1,'fence',{h:2,col:0xc9cac6,type:13}],[12736.6,40]],
 // the palings of the police station, blue between cream pillars
 [[12836.4,36,'bars',BLUEBARS],[12836.4,9.8,'bars',BLUEBARS],[12850.6,9.8,'way',BLUEBARS],[12854.8,9.8,'bars',BLUEBARS],[12872.6,9.8,'bars',{h:1.9,foot:.5,wall:0x8b8580,col:0x2b2f31,piers:2.9}],[12901.4,9.8,'bars',DARK],[12903.4,9.6,'way',DARK],[12908.4,9.6,'bars',DARK],[12931.4,9.4,'panel',PRECAST],[12963,9.4,'panel',PRECAST],[12967.4,14.4,'panel',PRECAST],[12967,36]],
 // gardens of the cottages, street by street
 [[12988.6,22,'wall',LOW],[12984.4,22,'wall',LOW],[12984.4,11.4,'wall',LOW],[12987.6,9,'hedge',HEDGE],[13013,9,'way',{h:1.3,col:0x8d9296}],[13017,9,'wall',LOW],[13049,9,'wall',LOW],[13051.6,12,'wall',LOW],[13051.6,33]],
 [[13070.6,22,'wall',LOW],[13064.6,22,'wall',LOW],[13064.6,12,'wall',LOW],[13068.6,8.8,'wall',LOW],[13086,8.8,'way',{h:1.3,col:0x8d9296}],[13090.4,8.8,'wall',LOW],[13099.6,8.8,'wall',LOW],[13099.8,27]],
 // the white wall before the terraced houses
 [[13316.4,38,'wall',WHITEWALL],[13316.4,26,'wall',WHITEWALL],[13323,20.6,'wall',WHITEWALL],[13396,20.6,'way',{h:1.9,col:0x3a3f44}],[13401,20.6,'wall',WHITEWALL],[13410.6,24,'wall',WHITEWALL],[13411,48]],
 // the garden restaurant
 [[13608.4,12.6,'fence',{h:1.8,col:0xe9e6dc}],[13609.4,9.6,'fence',{h:1.8,col:0xe9e6dc}],[13624,9.6,'way',{h:1.8,col:0x8a6a4a}],[13627,9.6,'fence',{h:1.8,col:0xe9e6dc}],[13630,9.6]],
 // number 250's garden, and the wall round the houses after it
 [[13746.8,11.2,'wall',LOW],[13757,10.8,'way',{h:1.3,col:0x8d9296}],[13760.6,10.8,'wall',LOW],[13768.8,10.8,'wall',LOW],[13769.4,26]],
 [[13783.4,44,'wall',WHITEWALL],[13783.8,21,'wall',WHITEWALL],[13819.6,21,'wall',WHITEWALL],[13820,36]],
 [[13879,40,'wall',WHITEWALL],[13879,16.4,'fence',{h:1.8,col:0x8d9296}],[13915,16.4,'way',{h:1.8,col:0x8d9296}],[13919.4,16.4,'fence',{h:1.8,col:0x8d9296}],[13968.6,16.4,'wall',WHITEWALL],[13969,30]],
 [[14013.6,46,'wall',WHITEWALL],[14013.6,21.4,'wall',WHITEWALL],[14046.6,21.4,'wall',WHITEWALL],[14046.6,30,'wall',WHITEWALL],[14041.8,30]],
 // white palings before the brick flats, a wall before the brick houses
 [[13791.6,-34,'bars',{h:1.7,col:0xeceeec,piers:2.8}],[13791.6,-9.4,'bars',{h:1.7,col:0xeceeec,piers:2.8}],[13841,-9.4,'way',{h:1.7,col:0xeceeec}],[13845,-9.4,'bars',{h:1.7,col:0xeceeec,piers:2.8}],[13846.8,-9.4,'bars',{h:1.7,col:0xeceeec,piers:2.8}],[13846.8,-40]],
 [[13863.4,-25,'wall',{h:1.4,col:0xe6dcc0}],[13859.4,-25,'wall',{h:1.4,col:0xe6dcc0}],[13859.4,-11,'wall',{h:1.4,col:0xe6dcc0}],[13861,-9.6,'wall',{h:1.4,col:0xe6dcc0}],[13932,-9.6,'wall',{h:1.4,col:0xe6dcc0}],[13934.4,-12,'wall',{h:1.4,col:0xe6dcc0}],[13934.4,-34]],
 [[14030.4,-35,'wall',WHITEWALL],[14023.4,-35,'wall',WHITEWALL],[14023.4,-15.4,'wall',WHITEWALL],[14051,-15.4,'wall',WHITEWALL],[14054.6,-18.6,'wall',WHITEWALL],[14054.6,-33,'wall',WHITEWALL],[14046.8,-33]],
]
const COLOURS={"The Mens Room":['#202225','#ffffff'],'Tasty Treats':['#c22f2b','#ffffff'],'SMEG':['#1d1f22','#ffffff'],'Samsung':['#23407c','#ffffff'],'Weber':['#1d1f22','#ffffff'],'Restonic':['#f1efe8','#2f4f8f'],'Rest Assured':['#2f4f8f','#ffffff'],'GPT Laundry':['#2f5fae','#ffffff'],
 'Mr Price Home':['#c4252c','#ffffff'],'Korean Car Parts':['#1d1f22','#f0c62e'],'Continental':['#f0a82e','#1d1f22'],'We Sell Foam':['#2f7f4a','#ffffff'],"Nando's":['#1d1f22','#ffffff'],'250 Vape Shop':['#2f5fae','#ffffff'],'Big Golf':['#1f6a3a','#ffffff'],'Fresh Stop':['#2b2e33','#ffffff']}
const PIECES=[
 // the pylon of the shopping village by its entrance, those of the centre and the petrol station
 T_.pylon(12378,6.6,6.2,2.4,0xe3d9c2,[['3ARTS',5.2,.6,1.9,0x9c3f2a],['VILLAGE',4.3,.42,1.9,0x9c3f2a],["NANDO'S",3.2,.36,1.8,WHITE,0x8a2f24],['BURGER KING',2.3,.3,1.8,WHITE,0xc4252c]]),
 T_.pylon(13023,-8.8,6,1.9,0x2f6fb4,[['TRAMWAYS',4.9,.4,1.6,WHITE],['CENTRE',4.2,.34,1.4,WHITE],['PHARMACY',3.2,.24,1.4,0x2f6fb4,WHITE],['DELI',2.5,.24,1,0x2f6fb4,WHITE]]),
 // red shade canopies over the cars at the corner
 T_.roof(12755,12763,-16.6,-24,2.7,.14,0xc4392c,{posts:[2,2],fall:.2}),T_.roof(12764.6,12773.6,-20.4,-30,2.7,.14,0xc4392c,{posts:[2,2],fall:.2}),
 // buses stop at blue roofs on yellow posts
 T_.shelter(12480.4,9.2),T_.shelter(13380.4,8.9),T_.shelter(13805,9.6),
 // flags and banners of the car dealers
 ...[12552,12563,12574,12585].map(s=>T_.banner(s,9.2,0x2b5fa8)),...[12740,12752,12764,12776,12790,12806].map(s=>T_.banner(s,8.2,0x5a3f9c)),...[13567,13575].map(s=>T_.banner(s,9.4,0xe07a2a)),...[13768,13777,13786].map(s=>T_.banner(s,-9.6,0xe07a2a)),
 // bay trees in pots before the green house, bollards before the forecourts
 ...[13206,13216,13226,13236,13246].map(s=>T_.pot(s,-10.2,0x2a2c2f)),...even(13566,13584,7).map(s=>T_.bollard(s,-8.4,0x2f5fae,.95,.09)),...even(13462,13467,3).map(s=>T_.bollard(s,-8.2,0xe9e7e0)),
 // boards round the building plot, stacks of bricks inside
 T_.billboard(12709,12720.4,9,-.12,2.22,0xdfe0dc,[['BUILDING SUPPLIES',.5,1.3,.5,8,0x2f5f3a]],{posts:4}),T_.billboard(12720.6,12734.6,9,-.12,2.22,0xdfe0dc,[],{posts:5}),...T_.stack(12713,12727,18,1.5,[0xb39c80,0xa88c70,0x9d8f80,0xb0a290],{deep:1.4,step:1.7}),...T_.stack(12713,12727,23,1.5,[0xb39c80,0xa88c70,0x9d8f80,0xb0a290],{deep:1.4,step:1.7}),...T_.stack(12713,12723,28,1.5,[0xb39c80,0xa88c70,0x9d8f80],{deep:1.4,step:1.7}),
 // the black hoarding of the empty ground at the corner
 T_.pole(12668,-10,9.4),T_.cabinet(12603,-8.2,0x2f8f57),T_.cabinet(13101,-8.4,0x2f8f57),T_.cabinet(13415,8.4,0x8d9396),...[12566,12700,12893,13140,13262,13432,13552,13660,13754].map((s,i)=>T_.bin(s,i%3===0?-7.4:7.6)),
]
const row_=(a,b,n,d,h,w,kind)=>even(a,b,n).map((s,i)=>[s,d+(i%2?.5:-.4),h*(.9+.05*(i*7%5)),w,kind])
const TREES=[
 // along the stream and round the big fig of the shopping village
 [12344,-23,8,8,DENSE],[12349,-18,7,7,DENSE],...row_(12362,12400,7,-15.6,3.4,3.6,DENSE),[12438,-13.4,6,8,DENSE],
 [12384,16,9,11,DENSE],[12397,17.4,13,24,DENSE],[12407,14,9,11,DENSE],[12347,14,10,11,DENSE],[12352,22,10,11,DENSE],[12344,27,11,12,DENSE],[12379,6.6,3,3.4,DENSE],[12424,10.4,3.2,3.6,YOUNG],...even(12448,12482,5).map(s=>[s,13,2.8,2.6,YOUNG]),
 [12452,-18,8,9,DENSE],[12462,-22,8.5,10,DENSE],[12466,-15,6,7,DENSE],[12483,-12,5,6,DENSE],[12494,-11.4,5.5,7,DENSE],[12509,-16.4,9,11,DENSE],[12521,-21,8,9,DENSE],[12515,-24,8,8,DENSE],
 [12507,18,9,10,DENSE],[12515,22,9,11,DENSE],[12521,11.6,6,7,DENSE],[12543,15.6,6,7,DENSE],...[12556,12566,12586,12591,12619].map(s=>[s,10.8,2.2,1.6,YOUNG]),
 [12655,-21,9,10,DENSE],[12659,-15.4,7,7,DENSE],[12663,-24,8,8,DENSE],[12733,-29,5,5,DENSE],
 // the restaurant garden, thick with trees
 [12818,-18,5,5,DENSE],...[[12824,-26],[12826,-18],[12833,-15],[12842,-17],[12848,-25],[12851,-16],[12857,-28],[12838,-11.4]].map(([s,d],i)=>[s,d,8+i%3,10,DENSE]),[12859,-14,4.6,6,DENSE],[12867.6,-14,4,5,YOUNG],
 [12840,11,4,5,DENSE],[12847,11.4,5,6,DENSE],[12859,11.6,4.6,5,DENSE],[12872,12.6,6,6,DENSE],[12842.6,14,4,3.4,1],
 [12936,16,6,8,DENSE],[12944,24,7,8,DENSE],[12955,11.8,7.4,12,PLANE],[12972,24,6,6,DENSE],[12980,25,6,7,DENSE],[13000.6,12.4,5,5,DENSE],[13021.6,11,6.4,8.6,DENSE],[13033.6,12.4,4,4.4,DENSE],[13096,17,6.4,8,DENSE],
 [12943,-10.4,3.4,4,YOUNG],[12960,-15,3,1.6,YOUNG],[12960,-22,3,1.6,YOUNG],[12974,-10.8,9,3.2,1],[12989.4,-10.8,9,3.2,1],...[12994,12999,13004].map(s=>[s,-9.6,1.4,1.8,7]),[13013,-23,4,4.6,DENSE],[13013,-13,4.4,6,DENSE],
 [13024,-24,6,7,DENSE],[13031,-23.4,6,7,DENSE],...[13043,13051,13061].map(s=>[s,-8.6,2.8,2.2,YOUNG]),[13084.6,-11,4.6,5,DENSE],[13084,-21,6,7,DENSE],
 // tall gums along the empty ground
 ...even(13119,13168,8).map((s,i)=>[s,-10+(i%2),14+i%3*1.4,9+i%2*1.6,2]),[13100,-16,8,9,DENSE],[13106,-24,7,8,DENSE],[13174,-18,8,9,DENSE],[13170,-27,7,7,DENSE],
 [13146,10.6,5,7,DENSE],[13153,11.6,5,6.4,DENSE],[13161,10.4,3,3.4,YOUNG],[13139.6,21,5,7,DENSE],[13138,27,5,7,DENSE],[13195,17,4,6,DENSE],
 // umbrella pines on the sandy verge
 ...[[13334,15,9,8],[13339,13.4,8,6],[13348,17,7,7],[13359,13,10,11],[13367,12,9,8],[13396,13,11,14],[13402,16,8,9]].map(([s,d,h,w])=>[s,d,h,w,PLANE]),[13412,30,6,7,DENSE],
 [13488.6,-25.6,5,6,DENSE],[13490,-16,3.6,3,DENSE],[13492,33,5,7,DENSE],[13614,10,6,7.6,DENSE],[13620,12.4,5,6,DENSE],[13641.4,8.8,5.4,7,PLANE],[13651,10.6,5,6,DENSE],[13660.4,11.4,8,6.6,1],[13683.4,8.6,5,6.6,DENSE],[13701,9.8,4,4,YOUNG],[13715,10,4,4.6,DENSE],
 ...row_(13795,13846,10,-11.8,5.4,6,DENSE),...row_(13868,13929,11,-12.8,6,6.6,DENSE),[13931,9,14,16,2],[13944,12,8,10,DENSE],[13952,12,8,9,DENSE],[13966,14.4,5,6,DENSE],[13900,19,4,5,DENSE],[13989,12.6,6,9,DENSE],[13998,18,4,5,DENSE],
 [13986,-12,5,6,DENSE],[13998,-11,7,9,DENSE],[14006,-12.4,8,10,DENSE],[14013,-11,6,8,DENSE],[14057,-11.4,7,9,DENSE],[14038.4,13,5.4,6,PLANE],[14058.4,20,6,8,1],[14055,27,6,6,DENSE],
]
const LAMPS=[[12350,3.4],[12392,-11.2],[12436,-7.6],[12478,7.2],[12529,-7.6],[12572,7.4],[12618,-7.2],[12663,7.4],[12711,-7.2],[12757,7.4],[12800,-7.2],[12846,7.4],[12892,-7.2],[12938,7.4],[12984,-7],[13030,7.6],[13076,-7],[13122,7.4],[13208,-7],[13265,-7.4],[13294,-7.4],[13332,-7.4],[13370,-7.4],[13403,-7.4],[13437,-7.4],[13474,-7.6],[13509,-7.4],[13546,-7.6],[13579,-7.6],[13631,-7.2],[13676,7.6],[13721,-8.8],[13765,7.6],[13792,-7.4],[13838,-7.4],[13880,-7.4],[13915,-7.4],[13957,-6.6],[14003,-6.6],[14028,-6.6]]
const tar=(a,b,c,d)=>[a,b,c,d,4,1],brickwork=(a,b,c,d)=>[a,b,c,d,2,1]
const sale=(a,b,n,d,how='in')=>even(a,b,n).map(s=>[s,d,how,'sale'])
road.build({areas:['plumstead'],fronts:FRONTS,rows:ROWS,fences:FENCES,pieces:PIECES,trees:TREES,lamps:LAMPS,colours:COLOURS,
 gone:[[12545,-11],[12543,42],[12757,-23],[12768,-34],[12769,-25],[13015,-28],[13112,-16],[13087,18],[13088,26],[13091,24],[13683,13],[13697,14],[13751,20],[13792,-26],[13881,-18],[13914,-23],[13930,-24],[13910,22],[13935,19],[13982,-16],[12672,12]],
 // forecourts and car parks, and sand where the ground lies open
 paved:[tar(12443,12470,-30,-9),tar(12503,12548,-33,-9),brickwork(12562.6,12588,-18,-6.2),tar(12588,12650,-18,-6.2),brickwork(12403.4,12408.6,-19,-13),[12410,12440,8,24,6],[12446,12496,8,32,6],tar(12549.4,12656,7.4,20),brickwork(12656,12669.4,9.6,18.4),
  brickwork(12692,12699.4,-15,-7.6),tar(12699.6,12717.4,-40,-7),tar(12717.6,12734,-15,-7),brickwork(12747,12814,-27,-7.4),[12709,12735.4,10,40,14,1],tar(12736,12821,9.8,30),tar(12864,12886,-19.4,-7),brickwork(12897.4,12909,-13,-7.2),tar(12909.2,12925,-20.8,-8.4),tar(12904,12931,9.8,24),tar(12944,12959,-34,-8.8),brickwork(12966,12989.4,-13,-7.4),
  brickwork(13022,13084,-27,-7.8),[13102,13168,-36,-13,6],tar(13100,13130,7.6,13),tar(13142,13170,15.6,23.8),[13196,13307,8.4,40,6],[13316,13411,8,20.4,6],tar(13261,13378,-17,-6.2),tar(13387,13414,-13,-6.6),brickwork(13428,13459,-12,-6.6),brickwork(13459.4,13491,-31,-7),tar(13422.6,13453,7.6,21),tar(13453,13481,7.4,12.8),
  tar(13499,13553,7.6,16),brickwork(13565.8,13585,-34,-7.4),tar(13562,13583,8,33),tar(13583,13608,7.6,12.8),[13598.6,13624.6,-14,-7.6,14,1],tar(13638,13657.4,-14.6,-7.6),tar(13670,13753,-10.3,-7.6),brickwork(13764.6,13789,-13.8,-7.6),tar(13676,13713,9.4,16),brickwork(13750,13769,11,26),[13781,13819.6,8,20.6,6],tar(13820,13876,8.6,18.6),brickwork(13946,13980.6,-10.8,-6.4),tar(13983,14016,-22,-14),[13880,13925,7.6,16,6]],
 plain:[[12345,14062,-45,42]],
 centre:[[12590,12676,.2,'dash'],[12690,12745,.2,'solid'],[12745,13060,.3,'dash'],[13270,13305,.2,'dash'],[13480,13660,.1,'dash'],[13700,13860,-.4,'dash'],[13865,13940,.1,'solid']],
 bays:[[13264,13330,-5.7,-3.5,6.4,'along'],[13488,13552,-5.7,-3.5,6.4,'along'],[13596,13626,-5.7,-3.5,6,'along'],[13676,13752,-7.2,-5,6.3,'along'],[13330,13362,3.7,5.8,6.4,'along'],[13425,13468,3.7,5.8,6.4,'along'],[13500,13550,3.9,6,6.4,'along'],[13586,13636,3.9,6,6.4,'along'],[13694,13712,3.9,6,6.2,'along'],[13729,13760,3.9,6,6.2,'along'],
  [12514,12540,-13.4,-8.9,2.6,'out'],[12543.4,12548.4,-17,-12.6,2.5,'out',null],[12414,12432,-17.6,-13.4,2.8,'slant'],[12564,12588,-13,-8.4,2.7,'in',null],[12700.4,12716.6,-20.6,-16,2.6,'in'],[12700.4,12716.6,-27.6,-23,2.6,'out'],[12911,12924,-19.6,-15,2.6,'in'],[12946,12957.6,-18,-13.4,2.6,'in'],[12911,12929,18.6,23.2,2.6,'in'],[13024,13054,-13.6,-8.8,2.6,'out'],[13062,13082,-13.6,-8.8,2.6,'out'],[13034,13082,-24.4,-19.8,2.6,'in'],[13103,13128,7.8,12.2,2.6,'in',null],[13144,13166,17,21.6,2.6,'in'],
  [13426,13444,8.8,13.2,2.7,'slant'],[13639.4,13657,-13.4,-8.8,2.6,'in',null],[13822,13876,10.6,15.2,2.6,'in'],[13985,14012,-20,-15.4,2.6,'in'],[13948,13961.6,-10.2,-6.8,2.7,'slant',null]],
 // cars for sale, in rows
 cars:[...sale(12550,12562,5,13.6),...sale(12568,12592,9,13.8),...sale(12607,12625,7,13.6),...sale(12633,12655,8,13.4),...sale(12738,12761,9,13.2),...sale(12738,12755,7,19.4),...sale(12741,12760,6,25.4),...sale(12778,12786,3,13.2),...sale(12748,12776,6,-11.4),...sale(12788,12818,7,16,'slant'),...sale(13564,13581,8,11.6),...sale(13564,13581,8,16.8),...sale(13564,13581,8,21.8),...sale(13564,13581,7,26.8),...sale(13601,13623,6,-10.4,'slant'),...sale(13767,13787,5,-10.6,'slant'),...sale(13686,13699,4,12.6),...sale(13702,13712,3,12.6),...even(13275,13304,10).map(s=>[s,11,'in'])]})
// A thin gap in the pavement near the cottages, where two squares of the map don't quite meet: tar for it, in tenths of a metre
const GAPS={'14,25':[74083,129999,74093,130000,74081,130000],'14,26':[74087,130000,74110,130003,74111,130000]}
CITY.local.push((area,i,j,data)=>{let gap=area==='plumstead'&&GAPS[i+','+j],tar=gap&&data.ground?.[4];if(!tar?.[1]||data.gapped)return
 let n=tar[0].length/2;data.ground[4]=[[...tar[0],...gap],[...tar[1],n,n+1,n+2]];data.gapped=true})
}
