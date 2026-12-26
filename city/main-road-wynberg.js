'use strict' // keeps the names of the functions below out of the game's own
// Main Road through Wynberg south of Piers Road, as far as the end of its shops: see city/main-road.js. The block before it is
// in city/wynberg-main.js.
{
const {PI,cos,sin,abs,min,max,round}=Math
const road=CITY.southMain,{things:T_,even,YOUNG,DENSE,PLANE}=road,{base,shop,old,hall,flats,house}=road.looks
const {WHITE,CREAM,GREY,LIGHT,SLATE,CHARCOAL,BLACK,RED,BRICK,TILE,BROWN,BLUE,NAVY,YELLOW,ORANGE,GREEN,GLASS,TIN,CONCRETE,PURPLE}=road.paint
const LILAC=0xcfcbe0

const FRONTS=[
 // ================================================ the railway side
 // a tin canopy on thin posts, and a tall ribbed tin parapet above it
 [10091.5,10128,-8,{...shop,high:7.8,wall:0xc3c6c6,trim:0x8f979b,top:.1,corner:[4.5,0],wrap:'n',shops:['Bargain Shop','Bargain Shop','King Superette','King Superette','Chimzy'],board:0x8e2434,glass:2.5,
  canopy:[3.9,3.6,0x959da2,{h:.5,posts:[4.3,.05,0x8b9094]}],bands:[[4.6,3.2,.2,TIN,12],[4.0,.1,3.66,0xd9d5c9]],
  signs:[['KING SUPERETTE',10117,3.1,.55,4.2,WHITE,RED,.3],['BARGAIN SHOP',10109.5,3.1,.6,6.2,0xe89aa8,0x7c1f2e,.3],['CHIMZY',10123.4,3.1,.55,3.2,0xf0c030,BLACK,.3]]}],
 // the dairy shop and its neighbour: low tiled roofs behind a white fascia, on either side of a car park
 [10128.6,10143.6,-9.8,{...house,high:3.3,wall:0xd9d4c8,roof:0x77736d,look:'late',shops:['Butchery','Bakery'],board:0xe9e6df,glass:2.1,cover:0,cornice:.05,bare:true,bands:[[3.05,.4,.42,WHITE]]}],
 [10170.6,10187.3,-7.6,{...house,high:3.5,wall:0xd9d4c8,roof:0x77736d,look:'late',shops:['Dairy Shop','Dairy Shop'],board:0xe9e6df,glass:2.3,cover:0,cornice:.05,bare:true,wrap:'n',bands:[[3.3,.45,.42,WHITE]],signs:[['Dairy Shop',10177.5,3.9,.42,3.4,BLUE,WHITE,.5]]}],
 // Dina's: two low wings of the thirties round an entrance court, each ending in a pylon with bands
 ...[[10187.6,10212.4,[0,4.6],['Dina','Supermarket','Dina',' ']],[10219.2,10247.6,[4.6,0],['BIB','Hardware','Fashion',' ']]].map(([a,b,corner,shops],i)=>[a,b,-8,{...old,deep:7.4,high:6,wall:0xeeebe2,trim:0xe4e0d4,top:.2,corner,shops,board:0x8a8d90,glass:2.55,wrap:i?'s':'n',
  canopy:[3.5,3.6,0xe6e2d6,{h:.75,...i?{posts:[4.2,.19,0xece9e0,{square:true}]}:{}}],bands:[[4.1,.12,3.66,0xcfcabc],[-.05,.3,.14,0xe4e0d4]],
  draw(k){if(k.l>7.5)return;let C=0xe9e5da;k.part(0,.02,4.2,3.2,k.l*.62,.9,C);k.part(0,.02,7.3,.35,k.l*.36,.8,C);for(let q of [-1,1]){k.part(q*k.l*.4,.02,4.2,2.1,k.l*.17,.7,C);k.part(q*k.l*.31,.02,4.2,3.5,.22,1.05,WHITE)}for(let j=0;j<7;j++)k.part(0,.5,4.7+j*.37,.08,k.l*.6,.47,0xb9b4a6)}}]),
 [10208,10234,-15.6,{...flats,deep:10.2,floors:8,high:3.05,wall:0xbcbab4,trim:WHITE,top:.5,rails:false,bay:3.25,frac:.46,dark:1, // Milestone: grey walls in a white grid
  draw(k){let n=max(1,round(k.l/6.5));for(let i=0;i<=n;i++)k.part((i/n-.5)*(k.l-.5),.02,3,k.top-3,.45,.35,WHITE);for(let y=6.1;y<k.top;y+=6.1)k.all(y-.15,.32,.3,WHITE);k.all(k.top-.35,.6,.34,WHITE)}}],
 [10199.8,10207.4,-20.6,{...flats,floors:8,high:3.05,wall:0xe6e4de,trim:WHITE,rails:false,dark:1}],[10194,10199.7,-17.2,{...flats,floors:6,high:3.05,wall:0xe6e4de,trim:WHITE,rails:false,dark:1}],
 // number 227: a drive, a white veranda whose edge curves from column to column, a thick canopy, and a bookmaker; behind them brick flats with curved balconies
 [10250.4,10263.6,-11,{...shop,deep:5,high:4.4,wall:0xe4e0d5,board:0xd9d5ca,shops:[' ',' '],glass:2.6,canopy:[3.6,2,0xe9e6dd,{h:.3}]}],
 [10263.6,10277,-7.2,{...old,deep:8.8,high:5.5,wall:WHITE,trim:0xe4e2da,top:.35,wrap:'ns',shops:['Wholesale & Retail','Wholesale & Retail'],board:0x3a3d40,glass:2.6,
  draw(k){let e=k.road?[10263.7,10276.9]:[-1e5,1e5];if(!k.road)return
   let S=[10264,10270.4,10276.7];k.arcade(...e,3.4,5.2,3.05,S.slice(1).map((s,i)=>[S[i]+.45,s-.45,3.4,3.62,.42]),WHITE,{from:2.7});k.slab(...e,4.5,.3,2.75,WHITE);for(let y of [4.35,4.75])k.slab(...e,y,.07,3.09,0xb9bfc6);k.slab(...e,5.15,.16,3.15,0xdedcd4)
   k.columns(10264,10276.8,6.3,2.85,3.45,.2,0xe9e7df,{head:true,foot:0xa9a69c,footHigh:.5});for(let s of [10266.6,10267.3,10273.2,10273.9])k.finial(s,5.3,.7,WHITE,'urn',2.9);k.slab(10264.5,10276.4,5.3,.35,2.5,WHITE,13,2.3)}}],
 [10277,10283.4,-11,{...shop,deep:5,high:4.4,wall:0xdcd8cc,board:YELLOW,shops:['Barber'],glass:2.4}],
 [10283.4,10300.6,-7.4,{...old,deep:8.6,high:6.6,wall:WHITE,trim:0xe4e2da,top:.3,wrap:'n',shops:['Barclay Optical','Cell Shop',' '],board:GREEN,glass:2.35,canopy:[3.3,2.8,0xefede6,{h:.85}],piers:[5.6,.7,.3,0xe9e7df,{}],bands:[[5.4,.14,.16,0xd4d1c6]]}],
 [10300.6,10322.8,-7.6,{...shop,deep:8.4,high:7,wall:0xb9b7b1,trim:0xa5a39d,top:.15,wrap:'s',shops:['SB Sports Betting','SB Sports Betting',' ',' '],board:0x2a2c30,glass:2.75, // the bookmaker, under a slatted canopy on steel brackets
  draw(k){if(!k.road)return;k.slab(10300.8,10319.2,5.2,1.9,.16,0x1c1e22);k.words('SUPABETS',10309.5,6.45,.85,9.6,0xd8302c,{out:.24});k.words('SPORTS BETTING',10313.4,5.65,.5,7.6,WHITE,{out:.24})
   k.awning(10300.7,10322.4,5.05,.75,3,0x7d7468,21,.12);for(let s of even(10301,10322.2,8)){let q=k.a(s);k.part(q,.02,4.1,.14,.1,2.8,0x6b6257)}k.slab(10300.8,10322.6,3.55,.12,.3,0x8b8980)}}],
 [10251,10322.5,-16.2,{...flats,floors:8,high:2.95,wall:0xb9705f,trim:0xe9e2d2,rails:'rail',reach:1.7,whole:false,top:.5,dark:1,bay:3.4,sides:true, // brick flats in cream bands, sun shades on the roof
  draw(k){if(!k.road)return;let n=max(1,round(k.l/11.9));for(let i=0;i<=n;i++){let q=(i/n-.5)*(k.l-1);k.part(q,.02,4,k.top-3.4,.7,.35,0xe9e2d2)}for(let i=0;i<n;i++){let q=((i+.5)/n-.5)*(k.l-1),s=k.at(q);k.awning(s-3.6,s+3.6,k.top+1.5,.75,2.3,0x545b60,12,.08);for(let y=5.9;y<k.top-1;y+=2.95)k.part(q,.02,y-.2,.45,6.8,1.95,0xe9e2d2)}}}],
 // an old single-storeyed shop, with a round pediment on a parapet with dentils
 [10325.4,10344.8,-7,{...old,high:5.7,wall:0xefece3,trim:0xdedace,top:.9,cornice:.05,wrap:'n',shops:['MD Superette','Take Aways',' '],board:0x26282c,canopy:[3.5,2.6,0xe2dfd5,{h:.22,posts:[4.7,.1,0xe6e3da,{head:true}]}],bands:[[5.25,.14,.2,0xdedace],[-.02,.16,.3,0xdedace]],
  gables:[['round',10335.4,2.3,1.75,0xefece3,0xdedace,6.55]],draw(k){if(!k.road)return;k.dentils(10325.6,10344.6,5.42,.16,.14,0xdedace);for(let s of even(10325.6,10344.6,5))if(abs(s-10335.4)>3)k.finial(s,6.6,.5,0xe4e1d7,'urn',.05);k.words('MD CAFE',10329.6,4.3,.5,3.4,0xf0c030,{out:2.7,back:BLACK,from:2.5})}}],
 // a cream row with strip windows above its canopy, and a white one of two storeys whose shop with a brick top stands forward
 [10350.8,10371.3,-11,{...shop,high:5.9,wall:0xe2cfa6,trim:0xc9b489,top:.15,shops:['Wynberg Television','Wynberg Television','Barber'],board:RED,canopy:[3.75,2,0xb9a98a,{h:.28}],strips:[[10351.6,10356.4,4.5,.75,0x3a4148,{bay:1.2,frame:0xd9d4c6}],[10359.4,10364.2,4.5,.75,0x3a4148,{bay:1.2,frame:0xd9d4c6}],[10366.4,10370.4,4.5,.75,0x3a4148,{bay:1.2,frame:0xd9d4c6}]],
  draw(k){if(k.road)for(let i=0;i<6;i++)k.slab(10370.3,10370.9,.3+i*.5,.25,.14,i%2?RED:BLUE)}}],
 [10371.4,10384.4,-8.7,{...shop,floors:2,high:3.5,wall:0xe6e5e0,trim:0xd2d0c9,top:.15,shops:[' ','Computer Shop'],board:0x303337,canopy:[3.35,1.7,0xd9d8d2,{h:.9}],panes:[[[10372.9,10375.1,10376.6,10378.1,10380,10382.6],5.2,.95,.95,{glass:0x39424a,frame:0xc9c7c0,rim:.06,panes:[1,1]}]]}],
 [10384.4,10397.4,-7.6,{...shop,high:4.95,wall:0x9a5a48,brick:true,trim:0x8a4b3a,top:.1,shops:['Red Shop',' '],board:RED,canopy:[3.2,2.4,0xa58d7f,{h:.2}],over:[[[[10384.4,-8.9],[10397.4,-8.9],[10397.4,-31],[10384.4,-31]],2,{...shop,floors:2,high:3.5,wall:0xe6e5e0,trim:0xd2d0c9,top:.15,shops:false,kind:1,bay:2.4,frac:.36,sill:1.5,head:2.45}]]}],
 [10397.5,10409.4,-7,{...shop,high:4.4,wall:0x7fb23a,trim:0x6b9c2f,top:.1,shops:['Meat & Fish','Deli & Dairy'],board:0x2c6b2a,canopy:[3.5,2.7,0xd9d6cb,{h:.12,fall:.45}],draw(k){if(k.road)k.slab(10397.6,10409.3,3.95,.5,.06,0xcfcdc4,12)}}],
 // the long house with a veranda on two floors and a round gable
 [10409.5,10434.5,-7,{...old,floors:2,high:3.5,wall:0xdad6cb,trim:0xc9c4b8,top:1.1,cornice:.12,shops:[' ',"People's Food",' ',' '],board:0x4a4c4a,glass:2.4,kind:4,bay:2.9,frac:.5,sill:.3,head:2.4,wrap:'n',gables:[['curl',10422.3,5,2.2,0xd3cdc0,0xe6e2d8,8]],
  draw(k){if(!k.road)return;let G=0x3a463f;k.veranda({y:3.35,top:6.35,out:2.75,gap:4.95,c:0xe6e4de,rail:[0xe9e7e1,1.3,'panels'],post:[.17,G,{foot:0x5c6058,footHigh:.7,head:true}],upper:[.24,G],roof:[0xc3bcae,.22,.8]});for(let s of [10410,10414.8,10419.6,10424.6,10429.4,10434])k.slab(s-.45,s+.45,0,3.3,.14,0x4a4c49,18)}}],
 [10434.6,10446.6,-8.4,{...old,floors:2,high:3.6,wall:0xc7bfae,trim:0xb06a4e,top:.5,shops:[' ',' '],board:0x50555a,glass:2.5,kind:4,bay:3,frac:.42,canopy:[3.35,2.2,0x9aa0a3,{h:.2}]}],
 // the corner of York Road: a tall raw house with pink bands, and red boards as high as a man
 [10446.8,10460.4,-6,{...old,floors:2,high:4.4,wall:0xcdbfa8,trim:0xc77e66,top:.2,cornice:.1,wrap:'s',kind:4,bay:3.4,frac:.36,sill:1.1,head:2.9,bands:[[5.2,.18,.06,0xc77e66],[7.7,.18,.06,0xc77e66],[-.1,.3,.2,0xc77e66]],
  draw(k){let R=0xc8323a;if(k.road){k.slab(10447.2,10451,.1,2.7,.1,0x33363a);k.slab(10451.6,10460,1,3.1,.16,R);k.words('BAIZID',10455.8,3.6,.62,4.2,WHITE,{out:.22});k.words('SUPERMARKET',10455.8,2.85,.55,6.6,WHITE,{out:.22});k.words('& TAKE AWAYS',10455.8,2.15,.5,6.4,WHITE,{out:.22})}
   else if(k.south){k.part(0,.02,1,2.9,min(9,k.l-2),.14,R);k.words('BAIZID SUPERMARKET',0,2.7,.6,min(8,k.l-3),WHITE,{out:.2})}}}],
 // the grey corner house over the road, its upper veranda closed with blinds
 [10469.6,10485.9,-6,{...old,floors:2,high:4.1,wall:0x9da0a5,trim:0xeceaf2,top:.5,cornice:.14,wrap:'n',kind:4,bay:3.3,frac:.36,sill:.8,head:2.6,corner:[1.2,0],bands:[[-.1,.32,.3,0xeceaf2]],
  draw(k){if(k.south)return;let L=k.north?-1e5:10469.6;if(k.road||k.north&&k.l>6){if(k.north)return;k.veranda({y:3.4,top:6.35,out:1.9,gap:4.1,c:LILAC,rail:[0xe4e2ea,1.05,'solid'],post:[.14,0x4a4d55,{foot:0x33363c,footHigh:.6}],upper:[.1,0x8d8aa8],roof:[LILAC,.28,.45]});k.posts(-1e5,1e5,.13,4.72,1.62,.03,1.74,0xd9d4c4,13,1.7);k.slab(-1e5,1e5,4.72,1.62,1.62,0xb9b3a2,21,1.58)}
   if(k.road)k.words('CHURCH',10473.6,4.1,.45,3.2,0x4b3f7a,{out:2,back:WHITE,from:1.9})}}],
 // a garage with its hall open to the forecourt, and showrooms with deep bands
 [10486,10516.4,-10,{...hall,high:5.7,wall:0x46408c,trim:0x3a3478,top:.1,
  draw(k){if(!k.road)return;k.slab(10486.2,10516.2,4.25,1.5,.4,0x4a4396,12);k.words('TEKTON',10500.5,5,1,6.4,0x3a4a8c,{out:.55,back:0xd9e2ea});k.words('AUTOBODY REPAIRS',10509.6,4.85,.4,5.6,0x3a4a8c,{out:.55,back:0xd9e2ea});k.slab(10486.4,10506,0,3.5,.05,0x23262b);k.glass(10486.4,10506,3.5,.7,0x55606a,{bay:1,frame:0xc9ccce});k.glass(10506.6,10515.6,1,3.2,0x39424a,{bay:1.5,rows:3,frame:0xc9ccce});for(let s of [10486.3,10506.3,10516])k.slab(s-.28,s+.28,0,4.3,.2,0x2a5fd0)}}],
 [10516.8,10538,-8.4,{...hall,deep:46,high:6.1,wall:0x1f55c8,trim:0x1a49b0,top:.1,shops:['MVP Panel Shop','MVP Panel Shop','MVP Panel Shop'],board:0x22345e,glass:2.5,bands:[[3.5,2.6,.6,0x2159d2]],signs:[['MVP AUTO',10526.4,4.95,1.3,8.6,WHITE,undefined,.7],['CAPE TOWN',10533.4,4.4,.5,3.8,WHITE,undefined,.7]]}],
 [10538.2,10558.4,-9.2,{...hall,deep:46,high:6,wall:0x4c4a47,trim:0x3a3836,top:.1,shops:['Tyres','Brakes','Tyres'],board:0x2a2a2c,glass:2.55,bands:[[3.6,2.3,.4,0x35322f,12]],draw(k){if(k.road)for(let i=0;i<9;i++){let a=PI*(i+.5)/9;k.slab(10546.5-3.4*cos(a)-.35,10546.5-3.4*cos(a)+.35,3.6+2*sin(a),.35,.46,0xc98a3a)}},signs:[['TYRES',10553.6,4.7,.8,4,0xf0c030,undefined,.5]]}],
 [10559,10596,-8.7,{...hall,high:7,wall:0xdededa,trim:0xcfcfca,top:.05,wrap:'ns',shops:['Glass','Wynberg Glass','Wynberg Glass','Shower Doors','Mirrors',' '],board:0x26282c,glass:2.85,bands:[[4,3,.45,0xe4e4e0,12]],piers:[7.3,.6,.12,0xe4e4e0,{head:false}],signs:[['My Glass',10570.6,5.5,1.05,8.6,WHITE,0xd23a40,.6],['LAUNDRY',10586.4,5.3,.6,4.2,WHITE,0xa34a8c,.6]]}],

 // ================================================ the side of Maynardville
 // a long white block: a blank wall of concrete panels over a canopy
 [10102.4,10207.4,11,{...shop,high:6.9,wall:0xe6e5e0,trim:0xd3d2cc,top:.15,corner:[5,5],wrap:'ns',board:0x4a4d50,glass:2.35,shops:['Fabrics','Fabrics',' ',' ','Tupperware','Tupperware',' ',' ',' ',' ',' ',' ',' ',' ',' '],canopy:[3.2,2.6,0xdedcd6,{h:.6}],
  draw(k){if(!k.road&&!k.north&&!k.south)return;k.posts(-1e5,1e5,3.05,3.9,3,.04,.05,0xc3c1ba);if(!k.road||k.l<20)return
   let bars=(a,b)=>{k.slab(a,b,.1,2.3,.2,0x2a2d30);k.posts(a,b,.16,.1,2.3,.03,.24,0xc9ccce)};bars(10110,10114);k.slab(10118.6,10121.4,.3,2.3,.24,0x2f9a5a);k.slab(10119.3,10120.8,.9,1.1,.28,0x26352e);k.slab(10107.5,10108.3,4.2,2.2,.6,0x2f9a5a)
   k.slab(10150,10199,.1,3.05,.14,0x50555a);for(let s of even(10151,10176,8))k.slab(s-1.25,s+1.25,.5,2.1,.2,0xe9e8e4);for(let s of even(10151,10176,8))for(let q of [-1.25,1.25])k.slab(s+q-.05,s+q+.05,.5,2.1,.24,0x3f5fae);k.slab(10178,10184,.4,2.3,.2,0xd9d8d3);for(let [s,c] of [[10187.5,0xc98a6a],[10193.5,0x9fc0cf]])k.slab(s-2.3,s+2.3,.4,2.4,.2,c);for(let s of [10131,10146,10163])k.slab(s-.4,s+.4,3.75,.5,2.66,0xdedcd6)}}],
 // the fish shop on its wedge of ground: a veranda on both floors, square columns, and a blue board all round
 [10212,10221.6,8.4,{...old,floors:2,high:3.85,wall:0xe6e1d4,trim:0xd3cdbf,top:.1,cornice:.05,wrap:'n',shops:['Madina Fisheries'],board:0x2a4fb0,glass:2.2,kind:4,bay:3,frac:.5,sill:.2,head:2.3,
  draw(k){if(k.south)return;k.veranda({y:3.4,top:7.3,out:2.5,gap:3.6,c:0xe6e1d4,rail:[0xe9e5da,1.15,'solid'],post:[.24,0xe0dacb,{square:true}],upper:[.42,0xe0dacb],roof:[0xeceae2,.35,0]})
   if(k.road){k.slab(10212.1,10221.5,3.45,1.05,2.62,0x2446b4,13,2.5);k.words('MADINA',10216.6,4.2,.55,4.4,0xf0d83a,{out:2.68});k.words('FISHERIES 2',10217.2,3.72,.36,4.6,0xf0d83a,{out:2.68})}
   else{k.all(3.45,1.05,2.62,0x2446b4,13,2.5);let q=(k.V(1,0,0)[1]>k.V(-1,0,0)[1]?1:-1)*(k.l/2-3);k.words('MADINA',q,4.2,.55,4,0xf0d83a,{out:2.68});k.words('FISHERIES 2',q,3.72,.36,4.2,0xf0d83a,{out:2.68})}}}],
 // a chemist in two old shops: a canopy on round columns with a green board along its edge, and a moulded parapet
 [10222.2,10240.9,10.6,{...old,high:5.6,wall:0xe4e0d5,trim:0xd3cfc3,top:.3,shops:['Dis-Chem','Dis-Chem','Dis-Chem'],board:0x2f7f4a,glass:2.2,canopy:[3.3,2.1,0xe2dfd6,{h:.2,posts:[4.4,.16,0xe6e3da,{head:true,foot:0xc9c5b9,footHigh:.4}]}],bands:[[3.5,1.05,2.14,0x3f9a55],[5.1,.12,.14,0xd3cfc3]],signs:[['DIS-CHEM PHARMACY',10231.4,4.05,.62,11,0xf4f1c8,undefined,2.24]]}],
 [10240.9,10261.6,10.6,{...old,high:5.6,wall:0xe4e0d5,trim:0xd3cfc3,top:.3,corner:[0,3.2],wrap:'s',shops:['Dis-Chem','Dis-Chem','Dis-Chem'],board:0x2f7f4a,glass:2.2,canopy:[3.3,2.1,0xe2dfd6,{h:.2,posts:[4.4,.16,0xe6e3da,{head:true,foot:0xc9c5b9,footHigh:.4}]}],bands:[[3.5,1.05,2.14,0x3f9a55],[5.1,.12,.14,0xd3cfc3]],signs:[['DIS-CHEM PHARMACY',10249.6,4.05,.62,11,0xf4f1c8,undefined,2.24]]}],
 // the corner of Benjamin Road: a moulded parapet in steps, round columns, and a little pediment
 [10268.6,10295.8,10.4,{...old,high:4.8,wall:0xf0eee8,trim:0xe2dfd6,top:.25,corner:[3.4,0],wrap:'n',shops:['Modern Trading','Print Shop','Chic Space',' '],board:0xe9e6dd,canopy:[3.2,2.3,0xe2dfd6,{h:.22,posts:[4.3,.15,0xe6e3da,{head:true,foot:0xb9b6ac,footHigh:.3}]}],bands:[[4.6,.16,.18,0xe2dfd6],[-.02,.2,.3,0xe2dfd6]],gables:[['point',10284.6,3.4,1,0xf0eee8,0xe2dfd6,5]],
  signs:[['CHIC SPACE',10281,3.05,.5,3.8,BLACK,0xf0e25a,.3],['RAMADAN',10277.6,4.35,.5,2.8,WHITE,0x3a7fc4,.24]],draw(k){if(k.l<8||k.north)k.slab(-1e5,1e5,5,.75,.1,0xf0eee8);if(k.l<8&&k.road)k.words('MODERN TRADING',10270.3,2.95,.5,3.4,RED,{out:.3,back:WHITE});if(k.road){k.posts(10269,10276.5,.18,.2,2.4,.03,.22,0xe4e4e0)}}}],
 // a steep white gable, and the corner of Wellington Road with its slanting slate-blue fascia
 [10296,10304.4,10.2,{...old,high:5.4,wall:0xecebe6,trim:0xdad8d1,top:.1,shops:[' '],board:0x5a6a86,canopy:[3.2,1.8,0x6a7890,{h:.5}],gables:[['point',10300.2,4.1,3.6,0xecebe6,0xdad8d1,5.3]]}],
 [10304.6,10322.4,10.2,{...shop,floors:1,high:7.4,wall:0xe9e8e3,trim:0xdad8d1,top:.1,corner:[0,4.2],wrap:'s',shops:[' ','Charity Shop'],board:0x4a5872,glass:2.2,
  draw(k){let e=[-1e5,1e5];if(k.north)return;k.band(3.25,1.1,1.9,0x5f6f8a,13,1.1);k.band(4.35,.35,1.6,0x6f7e97,13,1.1);k.slab(...e,.3,2.7,.12,0x8fb0cc);k.posts(...e,3.2,.2,3,.16,.18,0x3a4150)
   if(k.road&&k.l>8){k.words('CHARITY SHOP',10311.5,1.5,.5,5.4,BLACK,{out:.24,back:WHITE});k.slab(10307,10317,4.75,2.55,.16,0x24407c);k.slab(10307,10317,5.5,.7,.2,0xd23338);k.words('SOLD',10312,5.85,.6,2.6,WHITE,{out:.27});k.words('PROPERTY',10312,6.75,.6,5.4,WHITE,{out:.22});k.words('OF OFFICE SPACE',10312,5.1,.32,5,WHITE,{out:.22})}}}],
 // behind its car park a hall with an arched roof and long blue and white boards; a car wash behind mesh; flats over purple shops
 [10336.4,10357.2,13.2,{...hall,high:4.9,wall:0xe4e5e2,trim:0xc9cbc8,top:.1,wrap:'n',shops:['Megastore','Megastore','Education'],board:0x2c63b0,glass:2.3,bands:[[3.35,1.35,.3,0xdfe6ee]],signs:[['MEGASTORE',10348,4.05,.75,7,0x2c63b0,undefined,.4],['EDUCATIONAL',10340.8,4.05,.55,5,WHITE,0x2c63b0,.4]],
  draw(k){if(k.north){k.all(3.35,1.35,.3,0x2c63b0);k.words('KING SOUND MEGASTORE',0,4.05,.8,min(14,k.l-3),WHITE,{out:.4})}if(k.road){let p=Array.from({length:11},(_,i)=>[10346.8-9*cos(PI*i/10),4.95+2.1*sin(PI*i/10)]);k.shape(p,0x9fb0b8,-1.5,12,.3)}}}],
 [10398.6,10426.4,8.4,{...flats,floors:3,high:3.1,wall:0xe4e0d4,trim:0xd3cfc2,roof:0xa5513a,rails:false,kind:1,bay:2.9,frac:.46,shops:[' ',' ',' ',' ',' '],board:0x3f2a78,glass:2.4,wrap:'n',canopy:[3.45,2.4,0xb9b4a8,{h:.45}],bands:[[-.02,.12,.5,0x5a4636]],
  draw(k){if(!k.road){if(k.north){k.all(3.6,1.2,.2,0x4b2f8f)}return}k.slab(10398.7,10418,3.85,.62,2.46,0x4f2f9c,13,2.2);k.words('HOLLYWOOD',10411.4,3,.62,4.6,WHITE,{out:.3,back:0x43298a});k.words('BETS',10415,3,.45,1.7,0xf0c030,{out:.3,back:0x43298a});k.words('HOLLYWOOD BETS',10404,3,.7,7,WHITE,{out:.3,back:0x43298a});k.slab(10418.6,10426,.1,2.5,.16,0xc9806a);k.posts(10419,10425.6,.4,.6,1.9,.05,.2,0xe9e8e4)}}],
 [10427,10460.4,8.2,{...hall,high:7.3,wall:0x8b9094,trim:0x55595d,top:.1,wrap:'s',shops:['Loans',' ','Social Grants',' ',' '],board:0x4a4d50,glass:2.4,canopy:[3.35,2.7,0x5c6064,{h:.5}],bands:[[4.4,2.6,.1,0x9aa0a4,12]],
  draw(k){if(k.road){for(let s of even(10433,10459.6,9))k.slab(s-1.3,s+1.3,.4,2.4,.2,s<10446?0xc98a4a:0xf0b03a);k.words('SASSA',10455,2.6,.4,2.4,0x55595d,{out:.26})}else if(k.south){k.all(.1,k.top-.2,.08,0x3f4245);k.part((k.V(1,0,0)[0]>k.V(-1,0,0)[0]?1:-1)*(k.l/2-5),.05,4.6,2,8,.16,0x4d5356);for(let s of even(-k.l/2+8,k.l/2-2,4))k.part(s,.02,.3,2.4,3,.14,0x9a9d96)}}}],
 // the liquor store: two white tin sheds with a yard full of crates between them
 [10481.8,10507,12.3,{...hall,high:7.2,wall:0xeeeeea,trim:0xdededa,top:.05,wrap:'ns',bands:[[.05,.6,.1,0xb0453a]],draw(k){k.all(.7,k.top-.8,.06,0xecece8,12);if(k.north){let q=(k.V(1,0,0)[0]>k.V(-1,0,0)[0]?1:-1)*(k.l/2-8),w=min(k.l/2-.3,14);k.shape([[-w,k.top-.05],[w,k.top-.05],[0,k.top+1.5]],0xf1f1ee,.08,12,.3);k.words('UL',q,5.6,2.4,4.2,RED,{out:.2});k.words('ULTRA',q-2.8*(k.V(1,0,0)[0]>k.V(-1,0,0)[0]?-1:-1)*0-2.7,3.7,.75,4.4,RED,{out:.2});k.words('LIQUORS',q+2.9,3.7,.75,5.6,0x2a4fb0,{out:.2})}
   if(k.road){k.slab(10483,10500,.1,3.2,.14,0xa9adb0,12);k.posts(10483,10500,2.8,.1,3.2,.12,.2,0x8f9498)}}}],
 [10540.4,10564.4,12.2,{...hall,high:8.4,wall:0xeeeeea,trim:0xdededa,top:.05,corner:[0,3],wrap:'ns',bands:[[.05,1.25,.1,0xb8402f],[5.4,2.9,.7,0xf1f1ee,12]],
  draw(k){if(k.north){k.words('ULTRA',-3.6,6.7,1.1,6,RED,{out:.86});k.words('LIQUORS',4,6.7,1.1,8,0x2a4fb0,{out:.86});k.words('ENTRANCE',3,4.6,.55,4.6,RED,{out:.2});k.part(3,.02,.1,3.4,4.4,.14,0x3a4046);k.part(-8,.02,.1,3.8,5,.12,0x55595d)}
   if(k.road){if(k.l>8){k.words('ULTRA',10546.4,6.7,1,5.2,RED,{out:.86});k.words('LIQUORS',10553.4,6.7,1,7,0x2a4fb0,{out:.86});k.glass(10542,10560,3.6,1.1,0x3a444c,{bay:2,frame:0xc9ccce})}else k.words('UL',10562.4,6.7,1.8,2.6,RED,{out:.86})}
   if(k.south){k.glass(-k.l/2+1,k.l/2-1,3.6,1,0x55606a,{bay:3,frame:0xc9ccce});k.words('UL',-3,6.7,1.8,3.4,RED,{out:.86});k.words('LIQUORS',4,6.7,.9,7,0x2a4fb0,{out:.86})}}}],
]

// a building whose walls do not run along the road: a point in it, and what it looks like
const ROWS=[
 // Build It: dark grey sheds with a red band, slantwise behind their car park
 [10606,28,{...hall,high:6.2,wall:0x43474b,trim:0x36393d,top:.12,sides:true,more(k){if(k.l<3||k.south)return;k.all(4.15,1.35,.16,0xd2302f);let q=k.road?10607:0;k.words('BUILD IT',q,4.85,.85,min(6,k.l*.45),WHITE,{out:.24});k.glass(k.road?k.at(-k.l/2+.6):-k.l/2+.6,k.road?k.at(k.l/2-.6):k.l/2-.6,.3,2.9,0x2c3338,{bay:2.4,rows:2,frame:0xb8302c})
  if(k.road)k.flag('BUILD IT',10602,1.8,3.6,1,WHITE,0xd2302f,{size:.6})}}],
]

const BLACK_PALINGS={h:2,col:0x23282a,piers:2.6},PALINGS={h:2.2,col:0x9aa2a0,piers:3},CRATES=[0xc23a35,0x2f5fbf,0x2f8a52,0xc23a35,0x3a3f45,0xb0563a]
const FENCES=[
 // the car park between the two tiled roofs
 [[10128.3,-8,'bars',BLACK_PALINGS],[10129,-5.9,'bars',BLACK_PALINGS],[10160.6,-5.9,'way',BLACK_PALINGS],[10167,-5.9,'bars',BLACK_PALINGS],[10187.3,-5.9,'bars',BLACK_PALINGS],[10187.7,-7.8]],
 // the car wash: a low wall with mesh on it, round the corner to the shed at the back, with its way in from the side street
 [[10357.3,13.4,'mesh',{h:2.1}],[10361.6,9.6,'mesh',{h:2.1,foot:.5,wall:0xb9b4a8}],[10385.8,9.6,'mesh',{h:2.1,foot:.5,wall:0xb9b4a8}],[10389.6,26.5,'way',{h:2.1,col:0x8b9094}],[10391.2,33.6]],
 // the yard between the two sheds, with its way out and its way in
 [[10507.1,12.5,'bars',PALINGS],[10523.6,12.5,'way',PALINGS],[10530.2,12.5,'bars',PALINGS],[10534.2,12.5,'way',PALINGS],[10540.3,12.5]],
 // the builders' car park: palings on a low wall, with its way in beside the shops' side
 [[10585.6,31.6,'bars',{h:1.8,foot:.5,wall:0x4a4e52,col:0xd9dad6,piers:3}],[10577.2,17,'bars',{h:1.8,foot:.5,wall:0x4a4e52,col:0xd9dad6,piers:3}],[10580.4,12.5,'bars',{h:1.8,foot:.5,wall:0x4a4e52,col:0xd9dad6,piers:3}],[10604.6,12.5,'way',{h:1.8,col:0x9aa2a0}],[10611.6,12.5,'bars',PALINGS],[10613.6,17.4]],
]
const PIECES=[
 T_.pylon(10141.2,-6.9,4.6,1.5,0x3f444a,[['199',4,.8,1.1,WHITE],['MAIN',3.1,.35,1,WHITE],['ROAD',2.6,.35,1,WHITE]]),
 T_.billboard(10367.6,10385.4,9.45,2.35,.95,0xe9e8e4,[['AMIGO CARWASH',.5,2.83,.62,12.5,RED]],{posts:4}),
 T_.billboard(10362,10367.4,9.45,1.75,1.75,0xd23a36,[['SOLD',.5,2.75,.75,2.6,BLACK,0,0xf0d02c],['AUCTION',.5,3.3,.3,2.2,WHITE],['ON SITE',.5,2.05,.3,2,WHITE]],{posts:2}),
 T_.shelter(10508.2,9.9),...[[10519.4,8.6],[10521.4,8.6]].map(([s,d])=>T_.bollard(s,d,0xd0432e,.95,.11)),
 ...[[10295.4,7.9],[10511.6,8.3],[10583.6,9.4],[10386.9,8.9]].map(([s,d])=>T_.bin(s,d)),
 ...T_.stack(10508,10517.6,16.4,4,CRATES),...T_.stack(10508,10515,18.4,3,CRATES),...T_.stack(10508,10513,21.4,4.4,CRATES,{deep:2}),...T_.stack(10508,10512,26,3.6,CRATES,{deep:3})]
const TREES=[[10172.4,-6.8,1.7,1.7,7],[10176.4,-6.8,2.1,1.6,7],[10181.2,-6.8,1.6,1.8,7],[10184.6,-6.8,2.4,1.7,7]]
const LAMPS=[[10104.4,8.7],[10148,8.95],[10199.5,8.95],[10233.8,8.95],[10276.6,9],[10318.6,8.6],[10372,6.4],[10419.5,6.1],[10467,6.6],[10515,6.9],[10574,8.4]]
road.build({areas:['wynberg'],fronts:FRONTS,rows:ROWS,fences:FENCES,pieces:PIECES,trees:TREES,lamps:LAMPS,
 // car parks and yards are tarred, forecourts laid in brick
 paved:[[10143.7,10170.5,-40,-5.9,4,1],[10336.8,10357.2,8.6,13.1,4,1],[10357.4,10392,9.7,48,4,1],[10507.2,10540.2,12.6,48,4,1],[10516,10540.2,6.5,12.6,14,1],[10578,10612,12.6,40,4,1],[10486.2,10517,-9.9,-4.6,2,1],[10092,10640,-60,66]],plain:[[10092,10640,-60,66]],
 centre:[[10096,10628,.9,'dash']],
 bays:[[10143,10200,5.4,7.7,6,'along',1],[10223,10262,5.4,7.6,6,'along',null],[10273,10318,5.5,7.6,6,'along',null],[10181,10249,-4.1,-2.1,6.2,'along',null],[10262,10322,-4.1,-2.1,6.4,'along',null],[10353,10382,-7,-4.9,5.8,'along',null],[10398,10446,-4.1,-2.1,6,'along',null],
  [10338,10356,8.9,13,2.6,'in'],[10486.6,10516.6,-9.4,-4.8,2.7,'in',null],[10520.5,10526.5,-6.2,-4.1,6,'along'],[10563,10595,-6.2,-4.1,5.3,'along'],[10577,10607,5.8,7.9,6,'along']],
 cars:[[10154.6,-29,'slant'],[10159.6,-29.6,'slant'],[10159.4,-25.6,'slant'],[10155,-23,'slant'],[10162,-21,'slant'],[10155.4,-20,'slant'],[10160,-16.6,'slant'],[10160.4,-13.2,'slant'],[10146,-22,'slant'],[10146,-27,'slant'],[10366,16,'in'],[10371,17,'out'],[10376,16,'in'],[10381,18,'out'],[10372,24,'in'],[10379,26,'in'],[10520,19,'in'],[10524,22,'in'],[10530,18,'slant'],[10527,27,'slant'],[10584,17,'in'],[10588,17,'in'],[10592,17,'in']],
 strokes:[[10532.5,-6.1,10557.8,-6.1,.11,1],[10532.5,-4.1,10557.8,-4.1,.11,1],[10532.5,-6.1,10532.5,-4.1,.11,1],[10557.8,-6.1,10557.8,-4.1,.11,1]]})
}
