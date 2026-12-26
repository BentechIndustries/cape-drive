'use strict' // keeps the names of the functions below out of the game's own
// Main Road through Wynberg south of Piers Road, as far as the end of its shops: see city/main-road.js. The block before it is
// in city/wynberg-main.js.
{
const {PI,cos,sin,abs,min,max,round}=Math
const road=CITY.southMain,{things:T_,even,YOUNG,DENSE,PLANE}=road,{base,shop,old,hall,flats,house}=road.looks
const {WHITE,CREAM,GREY,LIGHT,SLATE,CHARCOAL,BLACK,RED,BRICK,TILE,BROWN,BLUE,NAVY,YELLOW,ORANGE,GREEN,GLASS,TIN,CONCRETE,PURPLE}=road.paint
const LILAC=0xcfcbe0,floor_=Math.floor

const FRONTS=[
 // ================================================ the railway side
 // a tin canopy on thin posts, and a tall ribbed tin parapet above it
 [10091.5,10128,-8,{...shop,high:7.8,wall:0xc3c6c6,trim:0x8f979b,top:.1,corner:[4.5,0],wrap:'n',shops:['Bargain Shop',' ','Bargain Shop','King Superette','Chimzy'],board:0x8e2434,glass:2.5,
  canopy:[3.9,3.6,0x959da2,{h:.5,posts:[4.3,.05,0x8b9094]}],bands:[[4.6,3.2,.2,TIN,12],[4.0,.1,3.66,0xd9d5c9]]}],
 // the dairy shop and its neighbour: low tiled roofs behind a white fascia, on either side of a car park
 [10128.6,10143.6,-9.8,{...house,high:3.3,wall:0xd9d4c8,roof:0x77736d,look:'late',shops:[' ',' '],board:0xe9e6df,glass:2.1,cover:0,cornice:.05,bare:true,bands:[[3.05,.4,.42,WHITE]]}],
 [10170.6,10187.3,-7.6,{...house,high:3.5,wall:0xd9d4c8,roof:0x77736d,look:'late',shops:[' ',' '],board:0x4a4d4c,glass:2.3,cover:0,cornice:.05,bare:true,wrap:'n',bands:[[3.3,.6,.62,WHITE]],signs:[['Dairy Shop',10176.6,3.6,.36,2.6,BLUE,undefined,.68]]}],
 // Dina's: two low wings of the thirties round an entrance court, each ending in a pylon with bands
 ...[[10187.6,10212.4,[0,4.6],[' ',' ',' ',' ']],[10219.2,10247.6,[4.6,0],['Hardware',' ','Fashion',' ']]].map(([a,b,corner,shops],i)=>[a,b,-8,{...old,deep:6.5,high:6,wall:0xeeebe2,trim:0xe4e0d4,top:.2,corner,shops,board:0x8a8d90,glass:2.55,wrap:i?'s':'n',
  canopy:[3.5,3.6,0xe6e2d6,{h:.75}],bands:[[4.1,.12,3.66,0xcfcabc],[-.05,.3,.14,0xe4e0d4]],
  draw(k){if(i&&k.road&&k.l>8)k.columns(10226.4,10247.4,4.2,3.35,3.55,.19,0xece9e0,{square:true});if(k.l>7.5||!k.road)return;let C=0xe9e5da,B=0x3f56a8;k.part(0,.02,4.2,3.2,k.l*.62,.9,C);k.part(0,.02,7.3,.35,k.l*.36,.8,C);for(let q of [-1,1]){k.part(q*k.l*.4,.02,4.2,2.1,k.l*.17,.7,C);k.part(q*k.l*.31,.02,4.2,3.5,.22,1.05,WHITE)}for(let j=0;j<7;j++)k.part(0,.5,4.7+j*.37,.08,k.l*.6,.47,0xb9b4a6)
   // two big pictures in the windows, under a striped blue edge
   if(!i){k.part(0,.02,.3,2.75,k.l*.92,.12,0x8a8478);for(let q of [-1,1])k.poster(k.at(q*k.l*.23),.5,k.l*.42,1.75,q>0?0xd98aa4:0x7fb6dc,B,'food',.2);for(let j=-6;j<7;j++)k.part(j*k.l*.068,.12,2.3,.62,k.l*.034,.12,B);k.words('Dina',k.at(-k.l*.24),2.55,.5,1.9,WHITE,{out:.3,back:B});k.words('SUPERMARKET',k.at(k.l*.2),2.55,.34,2.6,WHITE,{out:.3,back:B})}
   else for(let q of [-1,1])k.poster(k.at(q*k.l*.22),.6,k.l*.36,1.7,q>0?0xc9d6e6:0xe6e4de,0x3a78c8,'text',.2)}}]),
 [10208,10234,-15.6,{...flats,deep:10.2,floors:8,high:3.05,wall:0xbcbab4,trim:WHITE,top:.5,rails:false,bay:3.25,frac:.46,dark:1, // Milestone: grey walls in a white grid
  draw(k){let n=max(1,round(k.l/6.5));for(let i=0;i<=n;i++)k.part((i/n-.5)*(k.l-.5),.02,3,k.top-3,.45,.35,WHITE);for(let y=6.1;y<k.top;y+=6.1)k.all(y-.15,.32,.3,WHITE);k.all(k.top-.35,.6,.34,WHITE)}}],
 [10199.8,10207.4,-20.6,{...flats,floors:8,high:3.05,wall:0xe6e4de,trim:WHITE,rails:false,dark:1}],[10194,10199.7,-17.2,{...flats,floors:6,high:3.05,wall:0xe6e4de,trim:WHITE,rails:false,dark:1}],
 // number 227: a drive, a white veranda whose edge curves from column to column, a thick canopy, and a bookmaker; behind them brick flats with curved balconies
 [10250.4,10263.6,-11,{...shop,deep:4.2,high:4.4,wall:0xe4e0d5,board:0xd9d5ca,shops:[' ',' '],glass:2.6,canopy:[3.6,2,0xe9e6dd,{h:.3}]}],
 [10263.6,10277,-7.2,{...old,deep:8,high:5.5,wall:WHITE,trim:0xe4e2da,top:.35,wrap:'ns',shops:['Wholesale & Retail','Wholesale & Retail'],board:0x3a3d40,glass:2.6,posters:[[[10266.6],.45,2.3,1.9,0xe9dcae,0xc8533f,'food']],
  draw(k){let e=k.road?[10263.7,10276.9]:[-1e5,1e5];if(!k.road)return
   let S=[10264,10270.4,10276.7];k.arcade(...e,3.4,5.2,3.05,S.slice(1).map((s,i)=>[S[i]+.45,s-.45,3.4,3.62,.42]),WHITE,{from:2.7});k.slab(...e,4.5,.3,2.75,WHITE);for(let y of [4.35,4.75])k.slab(...e,y,.07,3.09,0xb9bfc6);k.slab(...e,5.15,.16,3.15,0xdedcd4)
   k.columns(10264,10276.8,6.3,2.85,3.45,.2,0xe9e7df,{head:true,foot:0xa9a69c,footHigh:.5});for(let s of [10266.6,10267.25,10273.2,10273.85])k.slab(s-.16,s+.16,5.3,1.15,3,WHITE,13,2.7);k.slab(10264.5,10276.4,5.3,.35,2.5,WHITE,13,2.3)}}],
 [10277,10283.4,-11,{...shop,deep:4.2,high:4.4,wall:0xdcd8cc,board:YELLOW,shops:['Barber'],glass:2.4}],
 [10283.4,10300.6,-7.4,{...old,deep:7.8,high:6.6,wall:WHITE,trim:0xe4e2da,top:.3,wrap:'n',shops:['Barclay Optical','Cell Shop',' '],board:GREEN,glass:2.35,canopy:[3.3,2.8,0xefede6,{h:.85}],piers:[5.6,.7,.3,0xe9e7df,{}],bands:[[5.4,.14,.16,0xd4d1c6]]}],
 [10300.6,10322.8,-7.6,{...shop,deep:7.6,high:7,wall:0xb9b7b1,trim:0xa5a39d,top:.15,wrap:'s',shops:[' ',' ',' ',' '],board:0x2a2c30,glass:2.75, // the bookmaker, under a slatted canopy on steel brackets
  posters:[[[10302.6,10305.4],.4,2,2.1,0x23262b,0xd8302c,'text'],[[10309.6,10312.4],.4,2,2.1,0x2a2c30,0xf0c030,'text']],
  draw(k){if(!k.road)return;k.slab(10300.8,10319.2,4.95,2.1,.16,0x1c1e22);k.words('SUPABETS',10309.5,6.3,.85,9.6,0xd8302c,{out:.24});k.words('SPORTS BETTING',10313.4,5.42,.5,7.6,WHITE,{out:.24})
   k.awning(10300.7,10322.4,4.42,.55,2.9,0x7d7468,21,.12);for(let s of even(10301,10322.2,8)){let q=k.a(s);k.part(q,.02,3.62,.14,.1,2.7,0x6b6257)}k.slab(10300.8,10322.6,3.4,.12,.3,0x8b8980)}}],
 [10251,10322.5,-16.2,{...flats,floors:8,high:2.95,wall:0xb9705f,trim:0xe9e2d2,rails:'rail',reach:1.7,whole:false,top:.5,dark:1,bay:3.4,sides:true, // brick flats in cream bands, sun shades on the roof
  draw(k){if(!k.road)return;let n=max(1,round(k.l/11.9));for(let i=0;i<=n;i++){let q=(i/n-.5)*(k.l-1);k.part(q,.02,4,k.top-3.4,.7,.35,0xe9e2d2)}for(let i=0;i<n;i++){let q=((i+.5)/n-.5)*(k.l-1),s=k.at(q);k.part(q,-.35,k.top-.3,1.95,7.4,.4,0xb9705f,8);k.awning(s-3.6,s+3.6,k.top+1.5,.75,2.3,0x545b60,12,.08);for(let y=5.9;y<k.top-1;y+=2.95)k.part(q,.02,y-.2,.45,6.8,1.95,0xe9e2d2)}}}],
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
  draw(k){if(!k.road)return;let G=0x3a463f;k.veranda({y:3.35,top:6.35,out:2.75,gap:4.95,wrap:'n',c:0xe6e4de,rail:[0xe9e7e1,1.3,'panels'],post:[.17,G,{foot:0x5c6058,footHigh:.7,head:true}],upper:[.24,G],roof:[0xc3bcae,.22,.8]});for(let s of [10410,10414.8,10419.6,10424.6,10429.4,10434])k.slab(s-.45,s+.45,0,3.3,.14,0x4a4c49,18);k.posts(10411,10414.4,.16,.2,2.4,.03,.2,0xd3d5d4)}}],
 [10434.6,10446.6,-8.4,{...old,floors:2,high:3.6,wall:0xc7bfae,trim:0xb06a4e,top:.5,shops:[' ',' '],board:0x50555a,glass:2.5,kind:4,bay:3,frac:.42,canopy:[3.35,2.2,0x9aa0a3,{h:.2}]}],
 // the corner of York Road: a tall raw house with pink bands, and red boards as high as a man
 [10446.8,10460.4,-6,{...old,floors:2,high:4.4,wall:0xcdbfa8,trim:0xc77e66,top:.2,cornice:.1,wrap:'s',kind:4,bay:3.4,frac:.36,sill:1.1,head:2.9,bands:[[5.2,.18,.06,0xc77e66],[7.7,.18,.06,0xc77e66],[-.1,.3,.2,0xc77e66]],
  draw(k){let R=0xc8323a;if(k.road){k.slab(10447.2,10451,.1,2.7,.1,0x33363a);k.slab(10451.6,10460,1,3.1,.16,R);k.words('BAIZID',10455.8,3.6,.62,4.2,WHITE,{out:.22});k.words('SUPERMARKET',10455.8,2.85,.55,6.6,WHITE,{out:.22});k.words('& TAKE AWAYS',10455.8,2.15,.5,6.4,WHITE,{out:.22})}
   else if(k.south){k.part(0,.02,1,2.9,min(9,k.l-2),.14,R);k.words('BAIZID SUPERMARKET',0,2.7,.6,min(8,k.l-3),WHITE,{out:.2})}}}],
 // the grey corner house over the road, its upper veranda closed with blinds
 [10469.6,10485.9,-6,{...old,floors:2,high:4.1,wall:0x9da0a5,trim:0xeceaf2,top:.5,cornice:.14,wrap:'n',kind:4,bay:3.3,frac:.36,sill:.8,head:2.6,corner:[-2.6,0],bands:[[-.1,.32,.3,0xeceaf2]],
  draw(k){if(k.south||!k.road&&!(k.north&&k.l>6))return;k.veranda({y:3.4,top:6.35,out:1.9,gap:4.1,wrap:'n',c:LILAC,rail:[0xe4e2ea,1.05,'solid'],post:[.14,0x4a4d55,{foot:0x33363c,footHigh:.6}],upper:[.1,0x8d8aa8],roof:[LILAC,.28,.45]});k.band(4.72,1.62,1.62,0xb9b3a2,21,k.ends('n'),1.58);k.posts(-1e5,1e5,.13,4.72,1.62,.03,1.74,0xd9d4c4,13,1.7)
   if(k.road&&k.l>8)k.words('CHURCH',10474.6,4.1,.45,3.2,0x4b3f7a,{out:2,back:WHITE,from:1.9})}}],
 // a garage with its hall open to the forecourt, and showrooms with deep bands
 [10486,10516.4,-10,{...hall,high:5.7,wall:0x46408c,trim:0x3a3478,top:.1,
  draw(k){if(!k.road)return;k.slab(10486.2,10516.2,4.25,1.5,.4,0x4a4396,12);k.slab(10489,10506,4.4,1.25,.5,0xdfe7ee);k.words('TEKTON',10501.6,5.02,.85,6.2,0x3a4a8c,{out:.56});k.words('AUTOBODY REPAIRS',10494.4,5,.42,6.6,0x3a4a8c,{out:.56});k.slab(10486.4,10506,0,3.5,.05,0x23262b);k.glass(10486.4,10506,3.5,.7,0x55606a,{bay:1,frame:0xc9ccce});k.glass(10506.6,10515.6,1,3.2,0x39424a,{bay:1.5,rows:3,frame:0xc9ccce});for(let s of [10486.3,10506.3,10516])k.slab(s-.28,s+.28,0,4.3,.2,0x2a5fd0)}}],
 [10516.8,10538,-8.4,{...hall,deep:46,high:6.1,wall:0x1f55c8,trim:0x1a49b0,top:.1,shops:[' ',' ',' '],board:0x22345e,glass:2.5,bands:[[3.5,2.6,.6,0x2159d2]],signs:[['MVP AUTO',10526.4,4.95,1.3,8.6,WHITE,undefined,.7],['CAPE TOWN',10533.4,4.4,.5,3.8,WHITE,undefined,.7]]}],
 [10538.2,10558.4,-9.2,{...hall,deep:46,high:6,wall:0x4c4a47,trim:0x3a3836,top:.1,shops:['Tyres','Brakes','Tyres'],board:0x2a2a2c,glass:2.55,bands:[[3.6,2.3,.4,0x35322f,12]],draw(k){if(k.road)for(let i=0;i<9;i++){let a=PI*(i+.5)/9;k.slab(10546.5-3.4*cos(a)-.35,10546.5-3.4*cos(a)+.35,3.6+2*sin(a),.35,.46,0xc98a3a)}},signs:[['TYRES',10553.6,4.7,.8,4,0xf0c030,undefined,.5]]}],
 [10559,10596,-8.7,{...hall,high:7,wall:0xdededa,trim:0xcfcfca,top:.05,wrap:'ns',shops:[' ','Wynberg Glass','Wynberg Glass','Shower Doors','Mirrors',' '],board:0x26282c,glass:2.85,bands:[[4,3,.45,0xe4e4e0,12]],signs:[['My Glass',10570.6,5.5,1.05,8.6,WHITE,0xd23a40,.6],['LAUNDRY',10586.4,5.3,.6,4.2,WHITE,0xa34a8c,.6]],posters:[[[10581.6,10583.2],.5,1.2,2,0xf0e0a0,0xd23a40,'food']],
  draw(k){if(k.road)for(let i=0;i<7;i++){let s=10559.3+i*6.06;k.slab(s-.12,s+.12,0,4,.3,0x3a3f45)}if(k.road)k.slab(10559.6,10565,0,3.7,.12,0x1d2023)}}],
 // ------------------------------------------------ from Malton Road over Rockley Road to the Burlington Arcade
 // a low house whose tin roof comes down over the pavement, and one of two storeys with a balcony on thin posts
 [10596.1,10610.5,-6.9,{...house,look:'late',bare:true,kind:0,cover:0,high:3.3,wall:0xeceae4,roof:0x8f989c,shops:[' ','Car Hire'],board:0x23304c,glass:2.1,canopy:[2.85,2.3,0xb4babb,{h:.1,fall:.5,posts:[4.8,.05,0x8b9094]}]}],
 [10611,10626.4,-6,{...old,floors:2,high:3.7,wall:0xdfdcd4,trim:0xd0cdc5,top:.1,roof:0x4b4f53,flat:undefined,kind:4,bay:3,frac:.42,sill:.2,head:2.2,shops:['Eagles Business Junction','Lucky Numbers'],board:0xc4252c,glass:2.3,
  posters:[[[10612],.55,1.4,1.75,0xf0e3a6,0xd9a441,'food'],[[10616],.6,1,1.7,0xf0e3a6,0xd9a441,'food'],[[10618.9],.5,1.1,2.1,0xc4252c,WHITE,'text'],[[10620.8,10624.4],.5,1.6,2.1,0xc4252c,WHITE,'text']],
  draw(k){if(k.road)k.veranda({y:3.35,thick:.6,top:6.55,out:2.3,gap:5.2,c:WHITE,rail:[0x5b7597,1,'bars'],post:[.06,0x8fa3b4],upper:[.1,WHITE],roof:[0xd3d7d8,.2,.55]})}}],
 // number 359, the corner of Rockley Road: a shop under a flat canopy that goes round it, louvres under a wide roof, and a sign as high as the upper floor
 [10639.6,10652.4,-6,{...shop,floors:2,high:3.5,wall:0xc9ced3,trim:0xb4babf,top:.05,roof:0x767c80,flat:undefined,corner:[4,0],wrap:'n',shops:[' ',' '],board:0x2a2c30,glass:2.2,canopy:[2.95,2.2,0xc3c9cd,{h:.42}],bands:[[-.12,.3,.9,0xd9dee2]],
  draw(k){k.all(5.15,1.35,.08,0x4a2a22);for(let j=0;j<8;j++)k.all(5.2+j*.165,.06,.2,0x7a4334)
   if(k.road&&k.l<7){let W=0xe4e7ea,q=k.l/2-.4,s=k.at(0);for(let e of [-q,q])k.part(e,1.7,3.35,2.75,.13,.13,W);k.part(0,1.7,3.6,1.6,q*2,.08,0xdfe3e6);k.line([[k.at(-q),6.1],[s,6.95],[k.at(q),6.1]],.13,W,1.84,.12);k.words('Banoko Corner',s,5.6,.4,3.4,0x2f4a7c,{back:WHITE,out:1.94,from:1.8});k.words('359',s,6.4,.5,1,SLATE,{back:0xdfe3e6,out:1.98,from:1.8});for(let e of [-1.7,0,1.7])k.poster(k.at(e),.55,1.6,1.8,e?0xc4252c:0x6fa9c4,WHITE,e?'text':'food',.2)}
   else if(k.road)k.poster(10645,.5,1.6,1.9,0xe0b62e,RED,'food',.2)}}],
 // the old car wash: a grey wall with steps in it and painted panels
 [10652.5,10668.5,-6,{...shop,high:4.9,wall:0xa9adb5,trim:0x9da1a9,top:.1,canopy:[3,2,0xaeb2ba,{h:.32}],
  draw(k){if(!k.road)return;let C=0x969aa4,F=0x868a94,I=0xeceef0;k.shape([[10656.5,4.9],[10656.5,5.3],[10657.1,5.3],[10657.1,5.7],[10663.9,5.7],[10663.9,5.3],[10664.5,5.3],[10664.5,4.9]],0xa9adb5,.03,8,.3)
   for(let [a,b] of [[10652.8,10655.6],[10655.8,10659.4],[10659.6,10661],[10663.4,10665],[10665.2,10668.2]]){k.slab(a,b,.45,2.4,.08,F);k.slab(a+.07,b-.07,.52,1.5,.11,C);k.slab(a+.07,b-.07,2.1,.68,.11,C)}
   k.slab(10661.2,10663.2,.1,2.75,.1,0x5d616b);k.posts(10661.2,10663.2,.17,.1,2.75,.04,.16,0xa4a8b0);for(let [t,s,y,h,w] of [['CAR',10657.6,1.8,.4,1.2],['WASH',10657.7,1.3,.4,1.6],['363',10657.6,.82,.34,.8],['CAR',10666.7,1.8,.34,1],['WASH',10666.7,1.38,.34,1.3],['363',10666.7,.95,.3,.7],['GO',10654,1.8,.34,.7]])k.words(t,s,y,h,w,I,{out:.16})}}],
 // the car hire: three storeys, blind to the north, with cream bands in front
 [10731.8,10746.9,-8.5,{...shop,floors:3,high:3.65,wall:0xf0efec,trim:0xdedcd4,top:.35,shops:['Car Hire','Car Hire'],board:0x2b3a5c,glass:2.2,canopy:[2.95,1.6,0xe6e0cf,{h:.38}],strips:[[10732.6,10746.2,4.75,1.55,0x3a444c,{bay:1.7,frame:0xe9e3d2}],[10732.6,10746.2,8.35,1.55,0x3a444c,{bay:1.7,frame:0xe9e3d2}]],
  draw(k){if(k.road){k.slab(10731.9,10746.8,3.4,k.top-3.45,.045,0xd9cba6);k.words('CAR HIRE',10739.4,7.1,.6,5,0x2f5fae,{out:.1})}else if(k.north){let o=k.V(1,0,0),e=k.V(-1,0,0),q=abs(road.along(o[0],o[2])[1])<abs(road.along(e[0],e[2])[1])?1:-1;
   let w=9.4,m=q*(k.l/2-w/2-1);k.part(m,.02,7.4,2.6,w,.16,0x2f58c4);k.words('CAPE TOWN',m-1.6,8.7,.8,5.2,WHITE,{out:.22});k.poster(m+3.2,7.5,2.4,2.4,0x2f58c4,0x3a78d8,'face',.2);for(let [t,y] of [['CAR RENTAL',5.9],['VAN HIRE',4.5]])k.words(t,q*(k.l/2-3.2),y,.62,4.4,WHITE,{out:.2,back:0xd0343a})}}}],
 // the Burlington Arcade: dark glass under a deep ribbed band, and offices set back above it
 [10747.6,10811.6,-9,{...shop,deep:17,high:4.75,wall:0xc0aa78,trim:0xae9a68,top:.1,corner:[0,5],wrap:'s',shops:[' ',' ',' ',' ',' ',' ','Cafe',' ',' ',' '],board:0x3a3c40,glass:2.35,canopy:[3.55,2,0xc9b27a,{h:1.08}],bands:[[2.95,.6,1.9,0x47484b]],
  over:[[[[10752.6,-14.4],[10807,-14.4],[10807,-26],[10752.6,-26]],2,{...shop,floors:2,high:4.1,wall:0xbfae86,trim:0xa8976f,top:.1,shops:false,sides:true,more(k){k.glass(-1e5,1e5,5.3,1.35,0x3a444c,{bay:1.8,frame:0xd9d2be});k.band(6.75,1.4,.9,0xc4b48c);k.posts(-1e5,1e5,1.8,5.2,1.5,.3,.45,0xb3a279)}}]],
  draw(k){if(!k.road&&!k.south)return;k.posts(-1e5,1e5,.5,3.62,1,.2,2.05,0xab9a71,13,1.97)
   if(k.road&&k.l>9){k.words('TRAINING CENTRE',10755.6,4.12,.55,6.6,0xc8323a,{out:2.2,back:0xf4f3ef,from:2.05});k.words('PACS',10770,4.12,.5,2.4,0x5a4fc0,{out:2.2,back:0xe6e4f0,from:2.05});for(let s of [10760.6,10763.4,10766.2])k.poster(s,.5,2.3,1.9,0x8fd3cf,0xc85a48,'text',.18)}
   else if(k.road){k.words('BURLINGTON ARCADE',k.at(0),4.12,.45,4.6,0x2f5fae,{out:2.2,back:0xd9e4ea,from:2.05});k.words('SKY TOOL HIRE',k.at(0),3.24,.36,4,WHITE,{out:2,back:0x2f78c8,from:1.92})}}}],
 // ------------------------------------------------ to the end of the shops
 // red tiles and a tin canopy round the corner, and a pink front with a parapet
 [10833.4,10845.8,-6.6,{...house,look:'late',bare:true,kind:0,cover:0,high:3.5,wall:0xeee8da,roof:0x97584a,wrap:'n',shops:[' ','Corner Shop'],board:0xe9e4d8,glass:2,canopy:[2.75,2.3,0xe3dcc4,{h:.1,fall:.55,posts:[3.4,.06,0x8b9094]}],signs:[['TO LET',10843.4,1.45,.5,1.7,WHITE,0xd0343a,.2]],
  draw(k){if(k.road)k.slab(10839.6,10841,4.4,2.1,-2.4,0xa8705c,8,-3.4)}}],
 [10846,10860.9,-6.6,{...old,high:5.9,wall:0xe5b7ad,trim:0xdba99e,top:.4,shops:[' ',' '],board:0x4b4f54,glass:2.3,canopy:[3.25,2.3,0xd9c9a4,{h:.5,posts:[5,.17,0x6d7f96,{foot:0x55637a,footHigh:.5}]}],
  draw(k){if(k.road){k.shape([[10852.6,5],[10854.4,5],...Array.from({length:9},(_,i)=>[10853.5+.9*cos(PI*i/8),5+.8*sin(PI*i/8)])],0x5a4a4c,.05,13,.06);for(let [a,b] of [[10846.6,10852],[10854.6,10860.2]]){k.slab(a,b,.05,.75,.14,0xd98a4e);k.slab(a,b,.8,1.75,.05,0x3a3a36);k.rail(a,b,.8,1.75,.14,0x7d8478)}}else if(k.north)k.all(0,k.top,.04,0xf0eeea)}}],
 // a tyre dealer, a windscreen shop and a garage in a row behind their parking
 [10893.8,10918.4,-13.9,{...shop,floors:2,high:3.35,wall:0xf0f0ee,trim:0xd9dadb,top:.15,shops:['Fruit & Veg','PG Glass','PG Glass',' '],board:0x9aa4ae,glass:2.2,canopy:[3,1.3,0xd3d6d8,{h:.35}],strips:[[10894.6,10917.6,4.55,1.35,0x4a5a68,{bay:3.8,frame:0xe9eaea}]],bands:[[3.35,.95,1.2,0xb9bfc4]],
  draw(k){if(k.road){k.slab(10894,10897.6,3.35,.95,1.26,0xd0343a,13,1.2);k.slab(10900.6,10907.6,3.35,.95,1.26,0x2f9ad0,13,1.2);k.words('PG GLASS',10902.8,3.85,.55,3.4,WHITE,{out:1.32});k.words('3 MAIN ROAD',10911.6,3.85,.4,4,0x3a4046,{out:1.32});k.words('KAIROS COMMUNITY CHURCH',10912.4,5.2,.3,3.4,0xe9eaea,{out:.14});k.slab(10908,10910.4,0,3,.12,0xdedfe0);k.posts(10908.4,10910,.2,.1,2.4,.04,.18,0x55606a)}}}],
 [10918.4,10932.8,-13.9,{...shop,high:4.3,wall:0xe6e7e6,trim:0x1f3f9c,top:.1,shops:[' ','Autocare'],board:0x1f3f9c,glass:2.3,canopy:[3,1.3,0x1f3f9c,{h:1.1}],draw(k){if(!k.road)return;for(let [t,s,w,c] of [['HI-Q',10920.6,2.1,0xf0c62e],['AUTOCARE',10924.6,3.2,WHITE],['HI-Q',10929,2,0xf0c62e]])k.words(t,s,3.55,.62,w,c,{out:1.38});k.poster(10920.6,.3,3,2.3,0x2f58b4,0xdfe6f4,'text',.2)}}],
 [10932.8,10957.2,-14.4,{...shop,high:4.2,wall:0xdfe0de,trim:0xc9cac8,top:.1,shops:[' ',' ',' ',' '],board:0x33363a,glass:2.3,canopy:[2.95,1.3,0x3a3d42,{h:1}],draw(k){if(!k.road)return;k.slab(10932.9,10936.6,3,1,1.36,0xf0c62e,13,1.3);k.words('DUNLOP',10934.7,3.5,.5,3,BLACK,{out:1.42});k.slab(10944,10957,3,1,1.36,0xf0c62e,13,1.3);for(let s of even(10944.6,10952.6,4)){let q=k.a(s);k.part(q,1.36,3.2,.6,.9,.04,0x2a2c30);k.part(q,1.4,3.38,.24,.45,.03,0xf0c62e)}k.words('EXHAUST',10955,3.72,.3,2.6,WHITE,{out:1.44,back:0x2f58b4});k.words('BRAKES',10955,3.24,.3,2.6,0x2f7a3f,{out:1.44,back:0xf0c62e})}}],

 // ================================================ the side of Maynardville
 // a long white block: a blank wall of concrete panels over a canopy
 [10102.4,10207.4,11,{...shop,high:6.9,wall:0xe6e5e0,trim:0xd3d2cc,top:.15,corner:[5,5],wrap:'ns',board:0x4a4d50,glass:2.35,shops:['Fabrics','Fabrics',' ',' ','Tupperware','Tupperware',' ',' ',' ',' ',' ',' ',' ',' ',' '],canopy:[3.2,2.6,0xdedcd6,{h:.6}],
  draw(k){if(!k.road&&!k.north&&!k.south)return;k.posts(-1e5,1e5,3.05,3.9,3,.04,.05,0xc3c1ba);if(!k.road||k.l<20)return
   let bars=(a,b)=>{k.slab(a,b,.1,2.3,.2,0x2a2d30);k.posts(a,b,.16,.1,2.3,.03,.24,0xc9ccce)};bars(10110,10114);k.slab(10117.5,10122,.1,3,.16,0x9b9f9d);k.slab(10119.6,10120.9,.5,2,.36,0x2f9a5a);k.slab(10119.85,10120.65,1.15,.75,.4,0x26352e);k.slab(10107.5,10108.3,4.2,2.2,.6,0x2f9a5a)
   k.slab(10150,10162,.1,3.08,.14,0x2f3f38);k.poster(10159.2,.55,2.2,2.3,0x6b2f28,0xc8322e,'face',.2);k.poster(10161.3,.5,1.15,2.3,0x9fd3e0,WHITE,'fruit',.2);k.poster(10154.6,.55,2.2,2.3,0xe9e6da,0x3f8f4a,'food',.2);k.slab(10162,10166.7,.1,3.08,.2,0xe9e8e3);k.windows([10164.6],1.1,1,1.1,{glass:0xd3d2cc,frame:0x8b8980,rim:.05,panes:[1,1],from:.18})
   k.slab(10166.7,10199,.1,3.08,.14,0x43484b);for(let [i,s] of even(10167,10198.6,11).entries()){k.slab(s-1.36,s+1.36,.42,2.06,.18,0x3f5fae);k.slab(s-1.3,s+1.3,.48,1.94,.21,0xf0efeb);if(!i)k.poster(s,.6,2.2,1.6,0xf0efeb,0x3f5fae,'text',.24)}for(let s of [10131,10146,10163])k.slab(s-.4,s+.4,3.75,.5,2.66,0xdedcd6)}}],
 // the fish shop on its wedge of ground: a veranda on both floors, square columns, and a blue board all round
 [10212,10221.6,8.4,{...old,floors:2,high:3.85,wall:0xe6e1d4,trim:0xd3cdbf,top:.1,cornice:.05,wrap:'n',shops:[' '],board:0x2a4fb0,glass:2.2,kind:4,bay:3,frac:.5,sill:.2,head:2.3,
  draw(k){if(k.south)return;k.veranda({y:3.4,top:7.3,out:2.5,gap:3.6,c:0xe6e1d4,rail:[0xe9e5da,1.15,'solid'],post:[.24,0xe0dacb,{square:true}],upper:[.42,0xe0dacb],roof:[0xeceae2,.35,0]})
   if(k.road){k.poster(10220.6,.3,.9,2.4,0x2446b4,0xf0d83a,'text',.22);k.slab(10213,10219.6,.05,2.5,.06,0x2a2622);k.slab(10212.1,10221.5,3.45,1.05,2.62,0x2446b4,13,2.5);k.words('MADINA',10216.6,4.2,.55,4.4,0xf0d83a,{out:2.68});k.words('FISHERIES 2',10217.2,3.72,.36,4.6,0xf0d83a,{out:2.68})}
   else{k.all(3.45,1.05,2.62,0x2446b4,13,2.5);let q=(k.V(1,0,0)[1]>k.V(-1,0,0)[1]?1:-1)*(k.l/2-3);k.words('MADINA',q,4.2,.55,4,0xf0d83a,{out:2.68});k.words('FISHERIES 2',q,3.72,.36,4.2,0xf0d83a,{out:2.68})}}}],
 // a chemist in two old shops: a canopy on round columns with a green board along its edge, and a moulded parapet
 [10222.2,10240.9,10.6,{...old,high:5.6,wall:0xe4e0d5,trim:0xd3cfc3,top:.3,wrap:'n',shops:[' ','Dis-Chem',' '],board:0x2f7f4a,glass:2.2,canopy:[3.3,2.1,0xe2dfd6,{h:.2,posts:[4.4,.16,0xe6e3da,{head:true,foot:0xc9c5b9,footHigh:.4}]}],bands:[[3.5,1.05,2.14,0x3f9a55],[5.1,.12,.14,0xd3cfc3]],signs:[['DIS-CHEM PHARMACY',10231.4,4.05,.62,11,0xf4f1c8,undefined,2.24]]}],
 [10240.9,10261.6,10.6,{...old,high:5.6,wall:0xe4e0d5,trim:0xd3cfc3,top:.3,corner:[0,3.2],wrap:'s',shops:['Dis-Chem','Dis-Chem','Dis-Chem'],board:0x2f7f4a,glass:2.2,canopy:[3.3,2.1,0xe2dfd6,{h:.2,posts:[4.4,.16,0xe6e3da,{head:true,foot:0xc9c5b9,footHigh:.4}]}],bands:[[3.5,1.05,2.14,0x3f9a55],[5.1,.12,.14,0xd3cfc3]],signs:[['DIS-CHEM PHARMACY',10249.6,4.05,.62,11,0xf4f1c8,undefined,2.24]]}],
 // the corner of Benjamin Road: a moulded parapet in steps, round columns, and a little pediment
 [10268.6,10295.8,10.4,{...old,high:4.8,wall:0xf0eee8,trim:0xe2dfd6,top:.25,corner:[3.4,0],wrap:'n',shops:['Modern Trading',' ','Chic Space',' '],board:0xe9e6dd,canopy:[3.2,2.3,0xe2dfd6,{h:.22,posts:[4.3,.15,0xe6e3da,{head:true,foot:0xb9b6ac,footHigh:.3}]}],bands:[[4.6,.16,.18,0xe2dfd6],[-.02,.2,.3,0xe2dfd6]],gables:[['point',10284.6,3.4,1,0xf0eee8,0xe2dfd6,5]],
  signs:[['CHIC SPACE',10281,3.05,.5,3.8,BLACK,0xf0e25a,.3],['RAMADAN',10277.6,4.35,.5,2.8,WHITE,0x3a7fc4,.24]],draw(k){if(k.l<8||k.north)k.slab(-1e5,1e5,5,.75,.1,0xf0eee8);if(k.l<8&&k.road)k.words('MODERN TRADING',10270.3,2.95,.5,3.4,RED,{out:.3,back:WHITE});if(k.road){k.posts(10269,10276.5,.18,.2,2.4,.03,.22,0xe4e4e0)}}}],
 // a steep white gable, and the corner of Wellington Road with its slanting slate-blue fascia
 [10296,10304.4,10.2,{...old,high:5.4,wall:0xecebe6,trim:0xdad8d1,top:.1,shops:[' '],board:0x5a6a86,canopy:[3.2,1.8,0x6a7890,{h:.5}],gables:[['point',10300.2,4.1,3.6,0xecebe6,0xdad8d1,5.3]]}],
 [10304.6,10322.4,10.2,{...shop,floors:1,high:7.4,wall:0xe9e8e3,trim:0xdad8d1,top:.1,corner:[0,4.2],wrap:'s',shops:[' ',' '],board:0x4a5872,glass:2.2,
  draw(k){let e=[-1e5,1e5];if(k.north)return;let r=k.ends('s');k.band(3.25,1.1,1.9,0x5f6f8a,13,r);k.band(4.35,.35,1.6,0x6f7e97,13,r);k.slab(...e,.3,2.7,.12,0x8fb0cc);k.posts(...e,3.2,.2,3,.16,.18,0x3a4150)
   if(k.road&&k.l>8){k.words('CHARITY SHOP',10311.5,1.5,.5,5.4,BLACK,{out:.24,back:WHITE});k.slab(10307,10317,4.75,2.55,.16,0x24407c);k.slab(10307,10317,5.5,.7,.2,0xd23338);k.words('SOLD',10312,5.85,.6,2.6,WHITE,{out:.27});k.words('PROPERTY',10312,6.75,.6,5.4,WHITE,{out:.22});k.words('OF OFFICE SPACE',10312,5.1,.32,5,WHITE,{out:.22})}}}],
 // behind its car park a hall with an arched roof and long blue and white boards; a car wash behind mesh; flats over purple shops
 [10336.4,10357.2,13.2,{...hall,high:4.9,wall:0xe4e5e2,trim:0xc9cbc8,top:.1,wrap:'n',shops:['Megastore','Megastore','Education'],board:0x2c63b0,glass:2.3,bands:[[3.35,1.35,.3,0xdfe6ee]],signs:[['MEGASTORE',10348,4.05,.75,7,0x2c63b0,undefined,.4],['EDUCATIONAL',10340.8,4.05,.55,5,WHITE,0x2c63b0,.4]],
  draw(k){if(k.north){k.all(3.35,1.35,.3,0x2c63b0);k.words('KING SOUND MEGASTORE',0,4.05,.8,min(14,k.l-3),WHITE,{out:.4})}if(k.road){let p=Array.from({length:11},(_,i)=>[10346.8-9*cos(PI*i/10),4.95+2.1*sin(PI*i/10)]);k.shape(p,0x9fb0b8,-1.5,12,.3)}}}],
 [10398.6,10426.4,8.4,{...shop,high:4.5,wall:0xe4e0d4,trim:0xd3cfc2,top:.1,shops:[' ',' ',' ',' ',' '],board:0x3f2a78,glass:2.4,wrap:'n',canopy:[3.45,2.4,0xc9c3b4,{h:.45}],bands:[[-.02,.12,.5,0x5a4636]],
  over:[[[10411.8,8.7],[10426.3,8.7],[10426.3,16.6],[10411.8,16.6]],[[10403.3,12.6],[10411.8,12.6],[10411.8,19],[10403.3,19]],[[10403.6,17.4],[10411.4,17.4],[10417.6,34],[10409.4,34]]].map(q=>[q,3,{...flats,high:3.1,wall:0xe4e0d4,trim:0x6b4a3a,roof:0x8d4a3c,flat:undefined,rails:false,kind:1,bay:2.4,frac:.5,sill:.9,head:2.4,shops:false}]),
  draw(k){if(!k.road){if(k.north)k.all(3.9,.65,.2,0x4b2f8f);return}
   k.awning(10398.7,10420,4.62,.6,2.46,0x4f2f9c,13,.12);k.words('HOLLYWOOD',10415.4,3,.62,4.6,WHITE,{out:.3,back:0x43298a});k.words('BETS',10411.6,3,.45,1.7,0xf0c030,{out:.3,back:0x43298a});k.words('HOLLYWOOD BETS',10404,3,.7,7,WHITE,{out:.3,back:0x43298a});k.slab(10420.4,10426,.1,3.3,.16,0xc9806a);k.slab(10421,10424.6,.7,1.9,.2,0x3a4046);k.posts(10421,10424.6,.4,.6,2.1,.05,.24,0xe9e8e4)}}],
 [10427,10460.4,8.2,{...hall,high:7.3,wall:0x8b9094,trim:0x55595d,top:.1,wrap:'s',shops:['Loans',' ',' ',' ',' '],board:0x4a4d50,glass:2.4,canopy:[3.35,2.7,0x5c6064,{h:.5}],bands:[[4.4,2.6,.1,0x9aa0a4,12]],
  draw(k){if(k.road){for(let s of even(10433,10459.6,9))k.slab(s-1.3,s+1.3,.4,2.4,.2,s<10446?0xc98a4a:0xf0b03a);k.words('SASSA',10455,2.6,.4,2.4,0x55595d,{out:.26})}else if(k.south){k.all(.1,k.top-.2,.08,0x3f4245);k.part((k.V(1,0,0)[0]>k.V(-1,0,0)[0]?1:-1)*(k.l/2-5),.05,4.6,2,8,.16,0x4d5356);for(let s of even(-k.l/2+8,k.l/2-2,4))k.part(s,.02,.3,2.4,3,.14,0x9a9d96)}}}],
 // the liquor store: two white tin sheds with a yard full of crates between them
 [10481.8,10507,12.3,{...hall,high:7.2,wall:0xeeeeea,trim:0xdededa,top:.05,wrap:'ns',rear:[[10509.9,38.9],[10488.5,39]],bands:[[.05,.6,.1,0xb0453a]],draw(k){k.all(.7,k.top-.8,.06,0xecece8,12);if(k.north){let w=k.l/2-.2,o=k.V(1,0,0),e=k.V(-1,0,0),q=abs(road.along(o[0],o[2])[1])<abs(road.along(e[0],e[2])[1])?1:-1;k.shape([[-w,k.top-.05],[w,k.top-.05],[0,k.top+2.2]],0xf1f1ee,.08,12,.3);k.words('UL',q*(k.l/2-6),5.6,2.4,4.2,RED,{out:.2});k.words('ULTRA',q*(k.l/2-6)-2.7,3.7,.75,4.4,RED,{out:.2});k.words('LIQUORS',q*(k.l/2-6)+2.9,3.7,.75,5.6,0x2a4fb0,{out:.2})}
   if(k.road){k.slab(10483,10500,.1,3.2,.14,0xa9adb0,12);k.posts(10483,10500,2.8,.1,3.2,.12,.2,0x8f9498)}}}],
 [10540.4,10564.4,12.2,{...hall,high:8.4,wall:0xeeeeea,trim:0xdededa,top:.05,corner:[0,3],wrap:'ns',bands:[[.05,1.25,.1,0xb8402f],[5.4,2.9,.7,0xf1f1ee,12]],
  draw(k){if(k.north){k.words('ULTRA',-3.6,6.7,1.1,6,RED,{out:.86});k.words('LIQUORS',4,6.7,1.1,8,0x2a4fb0,{out:.86});k.words('ENTRANCE',3,4.6,.55,4.6,RED,{out:.2});k.part(3,.02,.1,3.4,4.4,.14,0x3a4046);k.part(-8,.02,.1,3.8,5,.12,0x55595d)}
   if(k.road){if(k.l>8){k.words('ULTRA',10555,6.7,1,5.2,RED,{out:.86});k.words('LIQUORS',10548.3,6.7,1,7,0x2a4fb0,{out:.86});k.glass(10542,10560,3.6,1.1,0x3a444c,{bay:2,frame:0xc9ccce})}else k.words('UL',10562.4,6.7,1.8,2.6,RED,{out:.86})}
   if(k.south){k.glass(-k.l/2+1,k.l/2-1,3.6,1,0x55606a,{bay:3,frame:0xc9ccce});k.words('UL',-3,6.7,1.8,3.4,RED,{out:.86});k.words('LIQUORS',4,6.7,.9,7,0x2a4fb0,{out:.86})}}}],
 // ------------------------------------------------ from the builders' yard to Kemms Road
 // a long white shop block: a high blind parapet with raised letters, a strip of windows under it and a thin canopy
 [10642.7,10704.7,9.1,{...shop,high:6.7,wall:0xf1f0eb,trim:0xdedcd4,top:.1,wrap:'s',shops:[' ','Car Sound',' ',' ','Alphen Print',' ',' ',' ',' ','Fabrics'],board:0x2a2b2e,glass:2.15,canopy:[3.1,2.4,0xe6e3da,{h:.3}],strips:even(10643.6,10704,10).map(s=>[s-2.6,s+2.6,3.85,.72,0x4a5560,{bay:.62,frame:0xc9c7be}]),
  posters:[[[10650.6,10653.4],.5,1.9,1.9,0xbfd9e6,0x2f78c8,'text'],[[10663],.4,2.4,2.1,0x1d1f22,0xe07a2a,'text'],[[10666,10668.6],.4,2,2.1,0xd0402e,WHITE,'text'],[[10700.6],.4,1.7,2.2,0x232a3a,0x6fb4d8,'face']],
  draw(k){if(k.road&&k.l>20){k.words('BUILDINGS',10661.5,5.85,1.05,14.6,0xdbd9d1,{out:.09});k.slab(10655.4,10661,.05,.75,.2,0xc23a35);k.slab(10661.4,10673,.05,.5,.2,0xd9803a);k.slab(10661.4,10665,2.25,.75,.3,0xe07a2a);k.posts(10674,10704.4,3.05,0,3.1,.34,.3,0x9a978f);k.words('PARKING BEHIND THE BUILDING',10700.6,3.86,.36,6.4,BLACK,{back:WHITE,out:2.52,from:2.4});k.posts(10655.6,10660.8,.4,.7,2.2,.04,.2,0x33363a)}
   else if(k.south){k.slab(-k.l/2+.2,k.l/2-.2,.1,2.95,.1,0x2a2440);let c=[0xe07a2a,0x3fa0b4,0xc8323a,0x7a3f96,0xf0c62e];for(let i=0,n=floor_((k.l-1)/2.4);i<n;i++)k.poster((i+.5-n/2)*2.4,.25,2.2,2.6,c[i%5],c[(i+2)%5],i%2?'fruit':'face',.2)}}}],
 // the corner of Kemms Road: a dark works building with a low gable and long steel windows
 [10719,10740.6,9.3,{...shop,floors:2,high:3.95,wall:0x6f7279,trim:0x7d8087,top:.05,wrap:'n',shops:['Bond Trading','Bond Trading','Bond Trading'],board:0x26282b,glass:2.3,strips:[[10720.4,10721.4,5.2,1.5,0x46525c,{bay:.45,rows:4,frame:0xd3d5d3}],[10729,10739.6,5.2,1.5,0x46525c,{bay:.46,rows:4,frame:0xd3d5d3}]],
  draw(k){if(k.north||k.south){let w=k.l/2,y=k.top-.03,W=0xe4e5e2;k.shape([[-w,y],[w,y],[0,y+1.3]],0x6f7279,.03,8,.3);k.saddle(0,w,y,1.3,10.9,0xe9eae7,{type:12,trim:W})}
   if(k.north){let o=k.V(1,0,0),e=k.V(-1,0,0),q=abs(road.along(o[0],o[2])[1])<abs(road.along(e[0],e[2])[1])?1:-1;for(let [m,w] of [[2.6,5.2],[-3.4,3.8]])k.glass(q*m-w/2,q*m+w/2,5.2,1.5,0x46525c,{bay:.45,rows:4,frame:0xd3d5d3});k.glass(q*3-2.6,q*3+2.6,.4,2.4,0x39444c,{bay:.9,rows:2,frame:0x2b2e33})}
   if(k.road){k.slab(10718.9,10740.5,3.3,.5,2.4,0x4d5056);k.slab(10721.6,10728.4,4.75,1.4,.5,WHITE);k.words('bond',10726.4,5.68,.66,2.6,BLACK,{out:.58});k.words('TRADING',10724.6,5.06,.36,4.8,0xb8342e,{out:.58});k.words('bond TRADING',10723.4,3.85,.42,4,WHITE,{back:0x1d1f22,out:2.56,from:2.42});k.words('384',10733,1.6,.34,.8,WHITE,{out:.12})}}}],
 // fish and chips behind a curved gable, a house with its front yard, and a little shop with a round one
 [10741,10752.9,10.2,{...old,high:4.2,wall:0xecebe6,trim:0xd9d7cf,top:.1,shops:['Fish & Chips','Cafe'],board:0x2f5fae,glass:2.1,gables:[['curl',10749,3.6,2,0xe4e3de,0xcfcdc5,4.2]],canopy:[2.95,2.7,0xe4e3dd,{h:.1,fall:.5,posts:[5.6,.06,0x8b9094]}]}],
 [10752.9,10757.6,10.2,{...old,deep:15,high:4.2,wall:0xf0efea,trim:0xd9d7cf,top:.1,shops:['Fish & Chips'],board:0xe4ecf4,glass:2.1,canopy:[2.95,2.7,0xe4e3dd,{h:.1,fall:.5}],posters:[[[10756.6],.3,1.1,1.6,0xc4252c,WHITE,'food'],[[10754],1.4,.8,1,0x3f8f4a,WHITE,'text']],draw(k){if(!k.road)return;k.words('GATSBYS',10755.2,3.75,.5,3.4,WHITE,{out:2.75,back:0x2f5fae});k.columns(10753,10753.9,9,2.4,2.9,.24,0x9a5243,{square:true,brick:true,foot:0xc4252c,footHigh:1.2})}}],
 [10757.6,10763.8,15.4,{...house,look:'late',deep:12,high:3.1,wall:0xf0efea,roof:0xd3d5d3,kind:4,bay:2.6,bare:true,canopy:[2.35,1.9,0xdfe0dc,{h:.1,fall:.35,posts:[2.9,.06,0xe4e3de]}]}],
 [10763.8,10770.6,9.8,{...old,deep:9,high:3.9,wall:0xecebe6,trim:0xc9cbc8,top:.05,shops:[' '],board:0x55595d,glass:2,gables:[['round',10767.2,2.5,1.9,0xdfe0dd,0xb9bcba,3.9]],canopy:[2.85,2.9,0xe9e9e4,{h:.1,fall:.45}],draw(k){if(!k.road)return;k.columns(10763.9,10764.9,9,2.6,2.8,.27,0x8f9499,{square:true,brick:true});k.slab(10764,10770.4,.05,.75,.12,0x8f9499);k.slab(10764.5,10770,.75,1.75,.06,0x2b3035);k.posts(10764.5,10770,.3,.75,1.75,.03,.1,0x6b7075)}}],
 // the oldest hardware store: a long tin roof and canopy, and its name three times
 [10773.6,10800.6,9.9,{...house,look:'late',bare:true,kind:0,cover:0,high:3.5,wall:0xa9adb4,roof:0xa9aca8,shops:['R. James Hardware','R. James Hardware',' ','R. James Hardware'],board:0xf2f1ec,glass:2,canopy:[2.75,3.1,0xc9ccca,{h:.1,fall:.4,posts:[5.3,.07,0x2b2e33]}],
  posters:[[[10784.8,10786.4,10788],.5,1.4,1.5,0xd0343a,WHITE,'text'],[[10789.7],.5,1.1,1.8,0xe0a83a,0x27365c,'text'],[[10776],.45,3.6,1.7,0xc3d9e0,0x27365c,'text']],draw(k){if(k.road){k.words('OPEN',10780.4,1.75,.42,1.7,WHITE,{out:.24,back:0xd0343a})}}}],
 // the paint shop: tan tiles that reach out over the pavement, on round columns painted like its tins
 [10802.3,10818.4,10,{...house,look:'late',bare:true,kind:0,cover:0,high:4.4,wall:0x8d929b,roof:0xa3947a,wrap:'s',shops:['Wynberg Paints','Duram','Wynberg Paints'],board:0x27365c,glass:2.3,
  draw(k){let B=0x9a9fa8;if(k.road){k.awning(-1e5,1e5,4.95,1,3.35,0xa3947a,11,.16);k.slab(-1e5,1e5,3.2,.68,3.25,B,13,2.9);for(let [s,c] of [[10802.8,0xd9b23a],[10807.6,0x8d929b],[10812.6,0x2f3f9c],[10817.7,0x9c2f3f]])k.columns(s-.4,s+.4,9,3.05,3.2,.19,c,{head:true,foot:B,footHigh:.8});k.poster(10814.4,.7,1.4,1.4,0xd0343a,WHITE,'text',.2);k.rail(10803,10818,.6,1.9,.16,0xb9bec4)}
   else if(k.south){k.shape([[-k.l/2,k.top-.1],[k.l/2,k.top-.1],[k.l/2-1.4,k.top+2],[k.l/2-2.6,k.top+2]].map(q=>q),0xeceae5,.05,8,.3)}}}],
 // the old corner house: a tin canopy with a frilled edge all round it, and a pediment over the corner
 [10829.9,10863.1,9.6,{...old,high:5.1,wall:0x9b9d9c,trim:0x7f8385,top:.45,cornice:.16,wrap:'n',corner:[3.4,0],shops:[' ','Heritage Homes','Taps & Tiles',' ',' '],board:0x26272a,glass:2.2,posters:[[[10857.2],.35,2.4,2.1,0x7fb0dc,0xc85aa0,'food'],[[10860.6],.35,3,2.1,0xb8322e,0x7a1f1f,'food']],
  draw(k){if(k.south)return;let G=0x55585c,r=k.ends('n');k.band(3.6,.55,2.95,G,13,r,2.6);k.awning(-1e5,1e5,5,.62,3.1,0x8f9391,12,.12);k.band(4.12,.26,3.14,WHITE,13,r,3.06);k.columns(-1e5,1e5,5.4,2.78,3.6,.065,0x7d8892,{foot:0x8b9094,footHigh:.35})
   if(k.road&&k.l>8)for(let s of even(10833,10862.6,7))k.slab(s-.32,s+.32,0,3.6,.2,0x33363b);if(k.road&&k.l>8)k.slab(10832.8,10836.8,.05,3.4,.06,YELLOW)
   if(k.road&&k.l<6||k.north){k.all(.05,3.4,.05,YELLOW);k.all(1,1.5,.1,0x2a2c30)}
   if(k.road&&k.l<6){let s=k.s,D=0x6a6d72;k.slab(s-2,s+2,5.4,1.7,.14,D);k.slab(s-2.25,s+2.25,7.1,.24,.34,0x8a8d90);k.slab(s-1.5,s+1.5,5.7,1.1,.2,0xc9b98c);k.shape([[s-1.9,7.32],...Array.from({length:9},(_,i)=>[s+1.9*cos(PI-PI*i/8),7.32+1*sin(PI*i/8)]),[s+1.9,7.32]],D,.14,8,.35)}}}],
 // the Wynberg Hotel: white with dark timbers over arches of red brick, two wings and a porch between them
 ...[[10863.4,10873.6,17],[10873.6,10890.6,19.2],[10890.6,10900.2,17]].map(([a,b,d],i)=>[a,b,d,{...house,floors:2,look:'late',bare:true,cover:0,high:3.55,wall:0xf1f0ea,trim:0xe4e2da,roof:0x8d4a3c,kind:0,sides:true,
  draw(k){let e=[-1e5,1e5],B=0x9a4a36,D=0x2c2a2a;k.band(-.1,.7,.12,B,'brick');k.band(3.5,.16,.16,D);k.slab(...e,6.95,.18,.12,D)
   if(!k.road){let n=max(1,round(k.l/4));for(let j=0;j<n;j++)k.windows([(j+.5-n/2)*k.l/n],4.5,1.1,1.5,{frame:D,rim:.1,panes:[2,3]});k.all(0,3.4,.06,B,8);return}
   let n=i===1?6:3,S=even(a+.5,b-.5,n),w=(b-a-1)/n;k.arcade(a,b,0,3.45,.42,S.map(s=>[s-w*.33,s+w*.33,s===S[2]&&i===1?0:.55,1.75,.85]),B,{brick:true});k.slab(a+.2,b-.2,.5,2.7,.05,0x23282d)
   for(let s of [a+.35,b-.35])k.slab(s-.14,s+.14,3.6,3.4,.12,D);for(let [j,s] of S.entries())if(i!==1||j%2===0||j>3){k.windows([s],4.45,.95,1.55,{frame:0xf1f0ea,rim:.08,panes:[2,3]});for(let o of [-1,1])k.slab(s+o*.86-.27,s+o*.86+.27,4.4,1.65,.12,D)}
   if(i===0){k.slab(a+2.9,a+3.9,4.6,1.2,.1,0xc4252c);k.shape([[a+2.9,4.6],[a+3.9,4.6],[a+3.4,4.05]],0xc4252c,.1,13,.08)}
   if(i===1){k.slab(10879.4,10886.4,3.35,.25,4.2,0xe9e6de);k.arcade(10879.4,10886.4,0,3.4,4.2,[[10879.9,10882.6,0,1.9,.8],[10883.2,10885.9,0,1.9,.8]],B,{brick:true,from:3.8});for(let s of [10879.6,10886.2])k.slab(s-.2,s+.2,0,3.4,4.2,B,8);k.slab(10879.4,10886.4,3.6,.75,4.25,WHITE,13,4);k.words('WYNBERG HOTEL',10882.9,3.98,.42,5.4,0x2f7a4d,{out:4.32})}}}]),
 // Supa Quick on its corner: a ribbed grey band all round, over glass behind dark bars
 [10920.4,10952.4,10.7,{...shop,high:4.95,wall:0x8d979d,trim:0x6f787e,top:.08,corner:[-8,0],wrap:'n',shops:false,bands:[[3.15,1.75,.55,0x86919a,12],[3.05,.12,.6,0x4d555b]],
  draw(k){if(k.south)return;k.all(.1,2.95,.05,0x262b30);k.posts(-1e5,1e5,2.6,.1,2.95,.14,.12,0x7f878c);k.posts(-1e5,1e5,.17,.1,2,.035,.34,0x3a3f45,13,.3);for(let y of [.3,1.9])k.band(y,.06,.36,0x3a3f45,13,.8,.28)
   if(k.road&&k.l>9){for(let s of even(10930,10951,6))k.slab(s-1.5,s+1.5,3.75,.42,.62,0x4fb0a4)}
   else if(k.l<10&&abs(k.s-10922.8)<1)k.facing([10919.9,15.4],[10925.4,9.9],[10914,4],w=>{w.part(0,.02,3.1,1.8,7.6,.12,0xf2f2ef);w.words('SUPA QUICK',0,4.2,.8,6.2,0xd0282c,{out:.16});w.words('TYRES  EXHAUSTS',0,3.45,.4,5,0x2f58b4,{out:.16})})}}],
 // Concorde Cars: a long black band over a wall of glass
 [10953,10997.4,8.8,{...shop,high:4.8,wall:0x26282c,trim:0x1d1f22,top:.06,shops:false,bands:[[3.35,1.45,.7,0x1f2125]],strips:[[10953.6,10996.8,.15,3.15,0x39444c,{bay:2.4,frame:0x2b2e33,out:.08}]],signs:[['Concorde Cars',10960,4.12,.72,8.4,WHITE,undefined,.76],['Concorde Cars',10973.4,4.12,.72,8.4,WHITE,undefined,.76]],draw(k){if(k.road){k.slab(10953.2,10954.6,0,3.3,.3,0x2f4038);k.posts(10959,10997,7.2,0,3.35,.2,.3,0x1d1f22)}}}],
]

// a building whose walls do not run along the road: a point in it, and what it looks like
const ROWS=[
 // Build It: dark grey sheds with a red band, slantwise behind their car park
 [10606,28,{...hall,high:6.2,wall:0x43474b,trim:0x36393d,top:.12,sides:true,more(k){if(k.l<3||k.south)return;k.all(3.3,k.top-3.4,.1,0x3a3e42,12);let q=k.road?10607:0,w=min(9,k.l*.7);k.slab(k.road?k.at(q===10607?k.a(10607)-w/2:0):-w/2,k.road?k.at(k.a(10607)+w/2):w/2,3.7,1.9,.2,0xd2302f);k.words('BUILD IT',q,4.65,1.25,w*.8,WHITE,{out:.28});k.glass(k.road?k.at(-k.l/2+.6):-k.l/2+.6,k.road?k.at(k.l/2-.6):k.l/2-.6,.3,2.9,0x2c3338,{bay:2.4,rows:2,frame:0xb8302c})
  if(k.road)k.flag('BUILD IT',10602,1.8,3.6,1,WHITE,0xd2302f,{size:.6})}}],
 // a plain white block of two storeys with grey windows, in Benjamin Road
 [10253,34,{...flats,floors:2,high:3.2,wall:0xecebe6,trim:0xd5d3cb,rails:false,kind:1,bay:2.6,frac:.42,dark:1}],
]

const BLACK_PALINGS={h:2,col:0x23282a,piers:2.6},PALINGS={h:2.2,col:0x9aa2a0,piers:3},CRATES=[0xc23a35,0x2f5fbf,0x2f8a52,0xc23a35,0x3a3f45,0xb0563a]
const YARD={h:1.8,low:[.5,0x4a4e52],col:0xc9cbc8,piers:3},SAFE={h:1.9,col:0x9aa0a4,piers:2.8},MESH={h:1.9,col:0x9aa2a0}
const FENCES=[
 // the car park between the two tiled roofs
 [[10128.3,-8,'bars',BLACK_PALINGS],[10129,-5.9,'bars',BLACK_PALINGS],[10160.6,-5.9,'way',BLACK_PALINGS],[10167,-5.9,'bars',BLACK_PALINGS],[10187.3,-5.9,'bars',BLACK_PALINGS],[10187.7,-7.8]],
 // the car wash: a low wall with mesh on it, round the corner to the shed at the back, with its way in from the side street
 [[10357.3,13.4,'mesh',{h:2.1}],[10361.6,9.6,'mesh',{h:2.1,low:[.5,0xb9b4a8]}],[10385.8,9.6,'mesh',{h:2.1,low:[.5,0xb9b4a8]}],[10391.3,26.5,'way',{h:2.1,col:0x8b9094}],[10391.2,33.6]],
 // the yard between the two sheds, with its way out and its way in
 [[10507.1,12.5,'bars',PALINGS],[10523.6,12.5,'way',PALINGS],[10530.2,12.5,'bars',PALINGS],[10534.2,12.5,'way',PALINGS],[10540.3,12.5]],
 // the builders' car park: palings on a low wall, with its way in beside the shops' side
 [[10585.6,31.6,'bars',YARD],[10577.2,17,'bars',YARD],[10580.4,12.5,'bars',YARD],[10604.6,12.5,'way',{h:1.8,col:0x9aa2a0}],[10611.6,12.5,'bars',PALINGS],[10613.6,17.4]],
 // the builders' yard, where timber and bricks are stacked
 [[10611.8,12.4,'mesh',MESH],[10613.2,8.9,'mesh',MESH],[10634,8.9,'mesh',MESH],[10642.5,9.3]],
 // the car park of the car hire, behind palings from the old car wash to its own wall, with a drive beside it
 [[10668.7,-6.2,'bars',SAFE],[10676,-6.1,'bars',SAFE],[10700,-6.1,'bars',SAFE],[10723.6,-6.1,'way',SAFE],[10730,-6.1,'bars',SAFE],[10731.7,-8.6]],[[10691.9,-44.5,'wall',{h:1.8,col:0xc9c6bd}],[10691.9,-54.8,'wall',{h:1.8,col:0xc9c6bd}],[10731.7,-54.3]],
 // the front yard between two shops: palings on a white wall, and a gate between pillars
 [[10757.6,10,'bars',{h:1.7,foot:.9,wall:0xeceae4,col:0x8d949b,piers:9}],[10760.2,10,'way',{h:1.7,col:0x8d949b}],[10761.5,10,'bars',{h:1.7,foot:.9,wall:0xeceae4,col:0x8d949b,piers:9}],[10763.8,10]],
 // a timber fence round the empty corner behind the tiled shop
 [[10832.9,-17.5,'fence',{h:1.8,col:0xb9a98c}],[10829,-30,'fence',{h:1.8,col:0xb9a98c}],[10826.6,-44,'fence',{h:1.8,col:0xb9a98c}],[10829.4,-54,'fence',{h:1.8,col:0xb9a98c}],[7802.8,10853.4]],
 // the used cars: a dark fence with a wide gate, a low wall along the lane, and round the back to the works
 [[10861,-7.4,'bars',{h:1.9,col:0x2f4a40,piers:2.8}],[10868,-7.4,'way',{h:1.9,col:0x2f4a40}],[10876.6,-7.4,'bars',{h:1.9,col:0x2f4a40,piers:2.8}],[10881.6,-7.4,'wall',{h:1.1,col:0x9a9f9c}],[10881.8,-30,'wall',{h:1.1,col:0x9a9f9c}],[10882,-52,'wall',{h:1.1,col:0x9a9f9c}],[10878.8,-52.4]],
 // the car lot with the blue and white canopy
 [[10957.4,-14.6,'bars',SAFE],[10957.6,-10.5,'bars',SAFE],[10970.4,-10.5,'way',SAFE],[10976.8,-10.5,'bars',SAFE],[10981.4,-10.6,'bars',SAFE],[10985.6,-18.6,'bars',SAFE],[10983.6,-26,'bars',SAFE],[10978.4,-27]],
]
// name boards of shops: the board, its letters
const COLOURS={'Eagles Business Junction':['#f1efe8','#d8302c'],'Alphen Print':['#e07a2a','#1d1f22'],'Car Sound':['#1d1f22','#7fc4e8'],'Fish & Chips':['#e4ecf4','#2f5fae'],'Wynberg Paints':['#f4f3ee','#8e2434'],'Duram':['#23346c','#ffffff'],'R. James Hardware':['#f2f1ec','#2f4fae'],'PG Glass':['#2f9ad0','#ffffff'],
 'Bargain Shop':['#7c1f2e','#e89aa8'],'King Superette':['#c22f2b','#ffffff'],'Chimzy':['#202225','#f0c030'],'Wholesale & Retail':['#2a2523','#c8533f']}
const TIMBER=[0xb98a52,0xc79a62,0xa5743f,0xb0573f,0x9a9d96]
const PIECES=[
 // the electricity box, goods behind the mesh, boards on it, and a grey roof on posts
 T_.cabinet(10316.6,9.1,0x2f8f57),T_.cabinet(10612.2,8.1,0x2f8f57),T_.cabinet(10185.6,-5.7,0xd9a52c,{w:1.7,h:1.9,deep:1}),T_.pylon(10160,-13.4,6.4,2.6,0x4a4d50,[['hype',4.9,.62,1.9,0xe07a2a]]),
 T_.roof(10614.6,10621,9.8,15,2.5,.16,0x8d9396,{posts:[3,2],fall:.3,type:12}),...T_.stack(10622.6,10636,11.4,2.6,TIMBER,{deep:1.6,step:1.5}),...T_.stack(10621.6,10637,14.6,3,TIMBER,{deep:2.2,step:1.6}),...T_.stack(10622,10638,20,2.6,TIMBER,{deep:3,step:2}),
 T_.billboard(10628.4,10633.2,9.35,2.1,1,0xd2302f,[['BUILD IT',.5,2.6,.6,3.6,WHITE]],{posts:2}),T_.billboard(10617.4,10620.4,9.05,.7,1.15,0xd2302f,[['BRICKS',.5,1.28,.4,2.2,WHITE]],{posts:2}),T_.billboard(10621.2,10624.2,9.05,.7,1.15,0x3f4347,[['TIMBER',.5,1.28,.4,2.2,WHITE]],{posts:2}),
 ...[[10615.4,10.6],[10616.4,10.6],[10617.4,10.6]].map(([s,d])=>T_.bin(s,d,0x2f3a35)),
 // shade nets in the car park, the brown roof and more nets
 ...T_.sails(10669.4,10675.2,-7.2,-27,1,4,0xb4b8b6),...T_.sails(10710.2,10723,-7,-31.4,2,5,0xd6d2c4),...T_.sails(10699,10733,-36,-52,6,2,0xc6c8c4),
 T_.pole(10759,7,9.4),
 // the big roof of the used cars on its slanting posts, with the name on a white band under it, and nets on either side
 T_.roof(10861.8,10879.4,-9,-40,6.5,.42,0x59625e,{posts:[4,4],r:.13,post:0x4a5a52,fall:.5,type:12,under:0x4a544f}),T_.billboard(10862,10879.2,-9.4,3.9,.85,0xf0f1f2,[['AUTO PEDIGREE',.26,4.34,.5,6.2,0x2f4fae],['AUTO PEDIGREE',.75,4.34,.5,6.2,0x2f4fae]],{posts:0}),T_.pylon(10879.3,-15.4,4.75,11,0xf0f1f2,[['AUTO PEDIGREE',4.34,.5,6.6,0x2f4fae]],{thick:.08,foot:3.9,post:0x4a5a52}),
 ...T_.sails(10862.2,10867.8,-8.2,-22,1,3,0x8d9396),T_.box_(10870,10877,-27,-33,0,3.2,0xe4e5e4),T_.billboard(10886.4,10891.4,-13.6,3.9,.9,0x2f4fae,[['AUTO PEDIGREE',.5,4.35,.36,4,WHITE]],{posts:2,r:.07}),
 ...[[10866.6,-5.9],[10881.2,-5.9]].map(([s,d])=>T_.banner(s,d,0xc4252c)),
 // a green stall in front of the tyre shops
 T_.stall(10897.2,-11.4,'tent',0x2f7f4a,3.4,2.4),...[[10900.4,-10.4],[10901.4,-10.2],[10903.2,-10.6]].map(([s,d])=>T_.bin(s,d,0x2f3a35)),
 // the canopy of the car lot, and a dark net
 T_.roof(10962.6,10970.8,-12.6,-24,3.3,.75,0xe4eaee,{posts:[2,3],r:.09,post:0x8b9094}),T_.billboard(10962.6,10970.8,-12.5,3.42,.5,0x2f78c8,[['CAR WASH',.35,3.67,.36,3.6,WHITE]],{posts:0}),...T_.sails(10957.9,10962.3,-12.4,-22,1,2,0x5d6468),
 // white bollards along the hotel's forecourt, and the banners of the car showroom
 ...[[10861.7,7.4],[10863.3,7.4],[10865,7.4],[10870.6,7.3],[10872.4,7.3],[10874.2,7.3],[10876,7.3],[10877.8,7.3],[10879.6,7.3]].map(([s,d])=>T_.bollard(s,d,0xeeeeea,.95,.1)),...[[10953.8,7.4],[10965.2,7.4],[10979,7.4],[10991,7.4]].map(([s,d])=>T_.banner(s,d,0x7a2a3a)),
 ...[[10719.8,7.3],[10741,-6.2],[10828.6,7.6],[10849.2,-5.4],[10932,-5.8]].map(([s,d])=>T_.bin(s,d)),
 T_.pylon(10141.2,-6.9,5,1.6,0x24272b,[['199',4.4,.8,1.15,WHITE],['Dairy Shop',3.6,.32,1.3,WHITE],['BUTCHERY',2.8,.24,1.2,0x24272b,0xd9c9a0],['BAKERY',2.2,.24,1.1,WHITE,0x2f6fb4]]),
 T_.billboard(10367.6,10385.4,9.45,2.35,.95,0xe9e8e4,[['AMIGO CARWASH',.5,2.83,.7,15,RED]],{posts:4}),
 T_.billboard(10362,10367.4,9.45,1.75,1.75,0xd23a36,[['SOLD',.5,2.75,.75,2.6,BLACK,0,0xf0d02c],['AUCTION',.5,3.3,.3,2.2,WHITE],['ON SITE',.5,2.05,.3,2,WHITE]],{posts:2}),
 T_.shelter(10510.4,9.3),...[[10519.4,8.6],[10521.4,8.6]].map(([s,d])=>T_.bollard(s,d,0xd0432e,.95,.11)),
 ...[[10295.4,7.9],[10513.3,6.9],[10583.6,9.4],[10386.9,8.9]].map(([s,d])=>T_.bin(s,d)),
 ...T_.stack(10508,10517.6,16.4,4,CRATES),...T_.stack(10508,10515,18.4,3,CRATES),...T_.stack(10508,10513,21.4,4.4,CRATES,{deep:2}),...T_.stack(10508,10512,26,3.6,CRATES,{deep:3})]
const TREES=[[10171.6,-7.3,3,2.6,1],[10877,15.2,2.4,3.4,7],[10889.4,18,1.8,1.6,7],[10934,40,12,9,2],[10965,-60,9,7,DENSE],[10172.4,-6.8,1.7,1.7,7],[10176.4,-6.8,2.1,1.6,7],[10181.2,-6.8,1.6,1.8,7],[10184.6,-6.8,2.4,1.7,7]]
const LAMPS=[[10104.4,8.7],[10148,8.95],[10199.5,8.95],[10233.8,8.95],[10276.6,9],[10318.6,8.6],[10372,6.4],[10419.5,6.1],[10467,6.6],[10515,6.9],[10574,8.4],[10628,6.6],[10673,6.5],[10719.4,6.8],[10771,7.2],[10829.4,7.2],[10874,6.9],[10910,-5.3],[10957.5,-5.4],[11005,-6.6]]
road.build({areas:['wynberg','plumstead'],fronts:FRONTS,rows:ROWS,fences:FENCES,pieces:PIECES,trees:TREES,lamps:LAMPS,
 colours:COLOURS,
 // car parks and yards are tarred, forecourts laid in concrete
 paved:[[10092,10296,-14,-3.9,4,1],[10341,10640,-14,-3.9,4,1],[10092,10640,3.9,14,4,1],[10640,11000,-14,-3.6,4,1],[10640,11000,3.6,16,4,1],[10160.6,10167.2,-40,-3.9,1,1],[10143.7,10170.5,-40,-5.9,4,1],[10613,10641,9,40,4,1],[10669,10731.6,-56,-5.9,4,1],[10757.7,10763.8,10,15.4,14,1],[10861.2,10884,-52,-7.5,4,1],[10884,10957.2,-13.9,-4.4,4,1],[10884,10893.6,-52,-13.9,4,1],[10957.4,10986,-27,-5,14,1],[10863.4,10898,7.2,19.4,14,1],[10640,10998,-60,60],[10296,10341,-14,-3.9,1,1],[10336.8,10357.2,8.6,13.1,4,1],[10357.4,10392,9.7,48,4,1],[10507.2,10540.2,12.6,48,4,1],[10516,10540.2,6.5,12.6,14,1],[10578,10612,12.6,40,4,1],[10486.2,10517,-9.9,-4.6,2,1],[10092,10640,-60,66]],plain:[[10092,10640,-60,66],[10640,10998,-45,42]],wipe:[[10612,10642,8,48],[10696,10731,-60,-5],[10753,10773,9,30]],
 centre:[[10096,10628,.9,'dash'],[10646,10832,.8,'dash'],[10845,10862,.8,'solid'],[10862,11000,1.1,'dash']],
 bays:[[10143,10200,5.4,7.7,6,'along',1],[10223,10262,5.4,7.6,6,'along',null],[10273,10318,5.5,7.6,6,'along',null],[10181,10249,-4.1,-2.1,6.2,'along',null],[10262,10322,-4.1,-2.1,6.4,'along',null],[10353,10382,-7,-4.9,5.8,'along',null],[10398,10446,-4.1,-2.1,6,'along',null],
  [10338,10356,8.9,13,2.6,'in'],[10486.6,10516.6,-9.4,-4.8,2.7,'in',null],[10520.5,10526.5,-6.2,-4.1,6,'along'],[10563,10595,-6.2,-4.1,5.3,'along'],[10577,10607,5.8,7.9,6,'along'],[10721,10741,5.4,7.5,6.4,'along'],[10751,10819,5.4,7.6,6,'along'],[10754,10806,-5.2,-3,6,'along'],[10697,10709.4,-12.6,-7.2,2.5,'in',null],[10693,10709.4,-23,-18,2.5,'in',null],[10693,10709.4,-28.6,-23.6,2.5,'out',null],[10863.8,10873.4,12,16.4,2.6,'in',null],[10874,10879,14,18.6,2.5,'in',null],[10899,10956.4,-13.4,-8.2,2.6,'in']],
 cars:[[10712,-10,'in'],[10715,-15,'in'],[10718.6,-20,'in'],[10721,-10,'in'],[10713.4,-25,'in'],[10720,-25.4,'in'],[10671.4,-10,'in'],[10673.6,-15,'in'],[10680,-14,'in'],[10683,-14,'in'],[10686,-14,'in'],[10689,-21,'in'],[10681,-21,'in'],[10730.4,-22,1],[10730.2,-15,1],...[[10864,-12],[10866.6,-12.4],[10871,-12.6],[10873.8,-12.4],[10876.6,-12.6],[10871,-18.4],[10873.8,-18.4],[10876.6,-18.6],[10871,-24],[10874,-24],[10864.4,-18],[10866.8,-24],[10864.2,-29]].map(([s,d])=>[s,d,'in','sale']),...[[10960,-14.6,'in'],[10961,-20,'in'],[10966.4,-15,1],[10966.4,-20,1],[10974,-20,'slant'],[10978,-15,'slant'],[10974.6,-13.4,'slant'],[10981,-21,'slant'],[10960,12.6,-1],[10970,13,-1],[10980,12.6,-1],[10989,13,-1]].map(c=>[...c,'sale']),[10154.6,-29,'slant'],[10159.6,-29.6,'slant'],[10159.4,-25.6,'slant'],[10155,-23,'slant'],[10162,-21,'slant'],[10155.4,-20,'slant'],[10160,-16.6,'slant'],[10160.4,-13.2,'slant'],[10146,-22,'slant'],[10146,-27,'slant'],[10366,16,'in'],[10371,17,'out'],[10376,16,'in'],[10381,18,'out'],[10372,24,'in'],[10379,26,'in'],[10520,19,'in'],[10524,22,'in'],[10530,18,'slant'],[10527,27,'slant'],[10584,17,'in'],[10588,17,'in'],[10592,17,'in']],
 strokes:[[10532.5,-6.1,10557.8,-6.1,.11,1],[10532.5,-4.1,10557.8,-4.1,.11,1],[10532.5,-6.1,10532.5,-4.1,.11,1],[10557.8,-6.1,10557.8,-4.1,.11,1],[10832.6,.8,10832.6,-4.2,.3,0],[10843.2,.8,10843.2,6,.3,0]]})
}
