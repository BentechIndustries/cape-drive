// Real fronts for buildings on well-known streets, read off street pictures by eye: storeys, colours, balconies and shops.
// The pictures were only looked at. Shop names are plain lettering, never the shops' own signs.
//
// Along Main Road a place is given as s, metres from its south end at Queens Road, and d, metres from the middle of the
// road: below zero on the sea side, above it on the mountain side.
{
const AXIS=[[250,238],[270,209],[313,148],[379,54],[435,-25],[509,-129],[585,-235],[642,-314],[705,-403],[790,-521],[876,-642],[906,-685],[963,-727],[1104,-826],[1167,-861],[1244,-875]]
const spot=(s,d)=>{for(let i=1;;i++){let [x,z]=AXIS[i-1],[u,v]=AXIS[i],l=Math.hypot(u-x,v-z);if(s<=l||i===AXIS.length-1)return [x+(s*(u-x)-d*(v-z))/l,z+(s*(v-z)+d*(u-x))/l];s-=l}}
// where a point lies: s, d and the length of the axis
const along=(x,z)=>{let best=[0,1e9],from=0;for(let i=1;i<AXIS.length;i++){let [a,b]=AXIS[i-1],[u,v]=AXIS[i],l=Math.hypot(u-a,v-b),dx=(u-a)/l,dz=(v-b)/l,t=Math.max(0,Math.min(l,(x-a)*dx+(z-b)*dz)),X=x-a-t*dx,Z=z-b-t*dz,d=Math.hypot(X,Z);if(d<Math.abs(best[1]))best=[from+t,dx*Z-dz*X>0?d:-d];from+=l}return best}

// floors: storeys. high: metres a storey. wall, trim, board (above the shops), slab (canopy): colours. look: the game's own
// building style. bay and frac: window rhythm and share of the wall. sill and head: of the windows. kind: 0 no windows,
// 1 plain, 3 strips, 4 small panes. rails: false, 'solid', 'glass' or 'rail' balconies; whole: along the entire front.
// top: height of the wall above the roof. cover: 0 no canopy over the pavement, 'posts' one on posts. shops: false or names, ' ' for a bare board. glass: height of the shop windows
const flats={look:'flats',brick:false,flat:true},late={look:'late',brick:false,flat:true},old={look:'main',brick:false}
const MAIN=[
 // the sea side
 [34,-13,{...late,floors:2,wall:0xb9b4a8,rails:'rail',whole:true,dark:1,reach:1.4,trim:0xcfcbc0,board:0x2b2d2e,slab:0xc9c5bb,shops:['Exotic Tobacco','Greeff','Main Road Barber','Phone Fix']}],
 [81,-12,{...late,floors:4,wall:0xe9e2d0,kind:3,bay:4.5,frac:.93,rails:false,dark:1,trim:0xe9e2d0,board:0xe9e2d0,slab:0xe2dccb,shops:['Whitehouse','Bottle Store','Seeff','Launderette']}],
 [130,-14,{...flats,floors:3,wall:0xe6e5e0,bay:2.6,frac:.62,rails:false,dark:0,board:0x2f7a3d,slab:0xdcdad2,shops:['Spice Supermarket','Flag Shop']}],
 [145,-17,{...flats,floors:3,wall:0xd4d5d3,bay:2.6,frac:.6,rails:false,dark:0,board:0xe8e4da,shops:['Phone Fix']}],
 [160,-13,{...old,floors:2,wall:0xd9a32c,rails:false,top:.9,board:0x9c2a22,slab:0xd8c9a0,shops:['Gold Exchange','Pawn Shop','Fast Food']}],
 [174,-13,{...flats,floors:3,wall:0x8fa3b0,rails:false,dark:0,shops:['Main Road Barber']}],
 [186,-14,{...flats,floors:3,wall:0x8fa3b0,rails:false,dark:0,shops:['Tattoo']}],
 [202,-12,{...late,floors:1,high:2.6,wall:0x232425,kind:0,top:.05,rails:false,shops:false}], // a building site behind a black hoarding
 [313,-13,{...old,floors:1,high:4.6,wall:0xf0c21e,trim:0xf7ead0,rails:false,top:1.3,board:0xd9471f,slab:0xc7431f,shops:['Hello Asia']}],
 [364,-12,{...late,floors:7,high:3.7,wall:0xb9bfc4,kind:3,bay:2.4,frac:.96,sill:.1,head:3.4,dark:1,trim:0xc9cdd0,rails:'glass',whole:true,reach:1.2,top:.5,board:0x55595c,slab:0x8d9194,shops:['The Equinox','Nail Bar','Pharmacy']}],
 [417,-14,{cut:[[395,418.5,{...flats,floors:3,wall:0x24483a,trim:0xe9e7df,bay:3.4,frac:.6,rails:'solid',whole:true,board:0x2a2a28,slab:0x2f3b35,shops:['Big Bowls','Wine Bar']}],
  [418.5,440,{...flats,floors:4,wall:0xf0efeb,trim:0x2455b8,bay:2.6,frac:.66,rails:'solid',whole:false,reach:.8,board:0x23407c,slab:0xf0efeb,shops:['The Falafel Guy','Wine Shop','Holiday Hostel']}]]}],
 [465,-12,{...old,floors:1,high:4,wall:0x7a5a3c,rails:false,kind:1,cover:'posts',board:0x4a3524,shops:['Garden Terrace']}],
 [482,-14,{...late,floors:8,wall:0xdcdcd8,bay:3.2,frac:.5,rails:'glass',whole:false,dark:1,shops:false}], // white blocks with pierced walls
 [499,-15,{...late,floors:8,wall:0xdcdcd8,bay:3.2,frac:.5,rails:'glass',whole:false,dark:1,shops:false}],
 [583,-12,{...late,floors:3,wall:0xf1f0ec,kind:3,bay:4,frac:.94,dark:1,rails:false,trim:0xf1f0ec,board:0x54307d,slab:0xe6e4de,shops:['Anytime Fitness','Marais Cafe']}],
 [653,-12,{...flats,look:'deco',floors:3,wall:0x5d7089,trim:0xe6e8ea,bay:3,frac:.5,rails:'solid',whole:false,reach:1,dark:0,cover:0,board:0x26292c,shops:['Phone Fix','London House','Debonairs Pizza']}],
 [699,-15,{...late,floors:9,high:3.1,wall:0x595f66,trim:0x494e54,bay:3.1,frac:.8,rails:'rail',whole:false,dark:1,reach:1.5,board:0x33373b,slab:0x73787d,shops:['Greek Grill','Design Studio']}],
 [720,-14,{...old,floors:1,high:4.6,wall:0xeceae4,rails:false,top:.9,board:0xeceae4,slab:0xe4e2dc,shops:['Coffee & Co']}],
 [752,-12,{...old,floors:1,high:4.6,wall:0xeceae4,rails:false,top:.9,board:0xeceae4,slab:0xeceae4,shops:['Coffee Bar','Athletic Recovery','Ink & Gold','Launderette','Hair Studio','Sushi Bar','Oh My Nails'],
  over:[[737,774,-15,-26,7,{...flats,wall:0xe9e8e4,bay:3.4,frac:.8,rails:false,dark:0,shops:false,fins:0x8a3f2c}]]}],
 [883,-13,{...old,look:'manor',floors:2,high:4.3,wall:0x8a2f33,trim:0x8a2f33,rails:false,bay:3.1,frac:.42,sill:.7,head:3.2,top:1.2,cover:0,board:0x7a282c,shops:['Moro','Mia Africa','The Laser Lab','Onehundred','Pauline\'s'],
  over:[[868,898,-13.5,-34,5,{...flats,high:3.45,wall:0xe9e2dd,trim:0x8a3438,bay:4,frac:.7,rails:'rail',whole:true,reach:1.6,dark:0,shops:false}]]}],
 [995,-13,{...flats,floors:3,wall:0xf0efeb,bay:3,frac:.6,rails:false,board:0x2f6a4a,slab:0xf0efeb,shops:['Green Grocer','Book Exchange'],
  over:[[981,1009,-17,-42,10,{...flats,wall:0xe3e1da,rails:'glass',whole:true,shops:false}]]}],
 [1046,-14,{...flats,floors:3,high:3.3,wall:0x9a5a3e,brick:true,trim:0xf0eee8,kind:3,bay:2.3,frac:.86,sill:.8,head:2.8,rails:false,dark:0,board:0xd9d5c8,slab:0xe8e5dc,shops:['Montagu','Dinky\'s','Vodacom','Printing & Copy']}],
 [1076,-13,{...late,floors:7,wall:0xf3f2ee,trim:0xf3f2ee,bay:3.2,frac:.85,rails:'glass',whole:true,reach:1.8,dark:1,board:0xd98a24,shops:['Eighty2 on M','Camp & Stream']}],
 [1109,-12,{...old,floors:2,high:4,wall:0xeeece6,trim:0xb5402c,bay:2.6,frac:.45,rails:false,top:1.2,cover:'posts',board:0xb5402c,shops:['Kanela','Bootlegger','Pizza Oven','Delicatessen']}],
 [1157,-16,{...late,floors:4,high:3.4,wall:0xe7e7e6,trim:0xe7e7e6,bay:4.2,frac:.5,rails:'rail',whole:false,reach:.7,dark:1,cover:0,board:0x26282a,shops:['Love Home','Luggage World','Launderette','Persian Rugs'],
  over:[[1141,1174,-22,-42,8,{...late,high:3.4,wall:0xeeeeec,trim:0xeeeeec,bay:3.4,frac:.55,rails:'rail',whole:true,dark:1,shops:false}]]}],
 [1187,-15,{...late,floors:4,wall:0xe9e9e7,trim:0xdfe3e6,kind:3,bay:3,frac:.92,rails:'glass',whole:true,reach:1.1,dark:0,board:0x5a2c24,slab:0x54504a,shops:['Coffee Bar','Bakery']}],
 [1211,-15,{...late,floors:3,wall:0xf0f0ee,kind:3,rails:false,shops:['Juice Bar']}],
 [1238,-14,{...flats,look:'deco',floors:3,high:3.3,wall:0xf1f1ef,trim:0x7da3bd,bay:3.1,frac:.62,rails:false,dark:0,board:0x3a3d40,slab:0xe6e6e2,shops:['Green Grocer','Pharmacy','Pet Shop','Phone Fix']}],
 [1297,-14,{...late,cut:[[1268,1302,{...late,floors:2,high:4.6,wall:0x9b9ba0,brick:true,trim:0x8b8b90,bay:2.6,frac:.62,sill:1.5,head:3.4,rails:false,dark:0,top:1.2,cover:0,board:0x4a4b4e,shops:['Home Store','Crazy Store','Life Church']}],
  [1302,1326,{...late,floors:2,high:4.6,wall:0x3c3e41,kind:0,rails:false,top:2,board:0x232425,slab:0x55575a,shops:['Woolworths Food','Coffee Bar']}]]}],
 [1356,-12,{...flats,look:'deco',floors:4,wall:0x98a2b3,trim:0xe9eaec,bay:4.4,frac:.6,rails:'solid',whole:false,reach:.8,dark:0,board:0x2f3338,slab:0x3a3d40,shops:['Yusra\'s Kitchen','Superette','Salon Viviane','Phone Fix']}],
 [1409,-13,{cut:[[1385,1404,{...late,floors:4,wall:0xf2f2f0,trim:0x3a3d40,bay:4,frac:.42,rails:'rail',whole:false,reach:1.1,dark:1,board:0x2b2d2f,shops:['Design Studio','Florist']}],
  [1404,1430,{...flats,floors:7,wall:0xe6dcc2,trim:0xf0e9d6,bay:3,frac:.6,rails:false,dark:0,board:0xe8e0cb,slab:0xe6dcc2,shops:['Superette','Main Road Barber','Coffee Bar']}]]}],
 // the mountain side
 [12,13,{...old,floors:2,wall:0xf1efe9,roof:0x4a4643,rails:false,cover:'posts',board:0x1f4a38,shops:['Starbucks']}],
 [22,13,{...late,floors:2,wall:0x3a3d40,kind:3,frac:.95,rails:false,board:0x26282a,shops:['Steakhouse']}],
 [34,14,{...old,floors:2,wall:0xf2f0ea,roof:0xa8593a,rails:false,board:0x232425,shops:['Woolworths Food']}],
 [57,19,{...old,floors:2,wall:0xf2f0ea,roof:0xa8593a,rails:false,board:0x232425,shops:['Piazza St John','Woolworths Food']}],
 [83,19,{...late,floors:8,wall:0xeeeeeb,trim:0xeeeeeb,bay:3.6,frac:.85,rails:'glass',whole:true,reach:1.9,dark:1,shops:false}],
 [123,14,{...old,floors:1,high:3.8,wall:0xeeece5,roof:0x4e4a47,rails:false,shops:['Travel Clinic','Optometrist']}],
 [152,19,{...late,floors:2,high:3.5,wall:0xb9a891,trim:0xc9bba6,kind:3,bay:4,frac:.93,rails:false,dark:1,board:0xb9a891,slab:0xb9a891,shops:['Coastal Property','Dental Studio','The Arthurs','Bridal','Travel'],
  over:[[136,151,24,46,6,{...flats,high:3.3,wall:0xd5d5d2,bay:3.2,frac:.6,rails:'rail',whole:false,shops:false}],[155,170,24,46,6,{...flats,high:3.3,wall:0xd5d5d2,bay:3.2,frac:.6,rails:'rail',whole:false,shops:false}]]}],
 [185,18,{...flats,floors:4,wall:0xd9dad8,rails:'solid',whole:true,trim:0xf0f0ee,board:0x55585a,shops:['Vape Shop','Dry Cleaner','Fast Food']}],
 [240,15,{...late,floors:1,high:6,wall:0x4b4e51,trim:0xdededb,kind:0,rails:false,top:1.4,board:0x2f3234,slab:0xa9adb0,shops:['Checkers','Checkers','Checkers','Bottle Store']}],
 [305,19,{...flats,floors:7,wall:0xe6e6e3,trim:0xc9ccce,bay:3.4,frac:.65,rails:'solid',whole:true,shops:['McDonald\'s'],board:0xa92b22}],
 [530,18,{...late,look:'flats',floors:8,wall:0xc98a72,trim:0xd9a48f,bay:3.2,frac:.5,rails:'rail',whole:false,dark:1,board:0x35302e,shops:['Three43']}],
 [541,18,{...late,floors:8,wall:0x3f7391,trim:0x3f7391,kind:3,bay:2,frac:.96,sill:.1,head:3,rails:false,dark:1,board:0x35302e,shops:['Lobby Bar']}],
 [560,17,{...flats,floors:4,wall:0xe3e7ea,trim:0xf1f1ef,bay:3.6,frac:.7,rails:'solid',whole:true,board:0x2f3336,slab:0xe9ebec,shops:['Co2 Cafe','Delicatessen','Hair Studio']}],
 [592,16,{...late,floors:7,high:3.5,wall:0xb7bcc0,trim:0xcdd1d4,kind:3,bay:2.2,frac:.97,sill:.5,head:3.3,rails:false,dark:0,board:0x777c80,shops:['Bank']}],
 [603,20,{...flats,floors:7,wall:0xc9c9c5,rails:'rail',shops:['Tailor']}],
 [633,18,{...late,floors:2,wall:0xe9e7e0,rails:false,board:0x1f3f8a,shops:['Betting World']}],
 [663,17,{...late,floors:8,wall:0x77797a,trim:0x9a9c9c,bay:3,frac:.9,sill:.1,head:2.6,kind:1,rails:'rail',whole:true,reach:1.4,dark:1,shops:false}], // a new block inside its scaffolding in 2026
 [730,13,{...flats,floors:6,wall:0x9da5ad,trim:0xf0f1f1,bay:3.7,frac:.84,sill:.3,head:2.6,rails:false,fins:0xf4f5f5,dark:1,board:0x26292b,slab:0x3a3e40,shops:['The Kitchen Bar','Garden Terrace','Wine Bar','Cocktail Lounge']}],
 [770,14,{...late,floors:2,wall:0xeeedea,roof:0x4c4f52,rails:'glass',whole:true,board:0x2f3336,shops:['Real Estate','Gelato']}],
 [786,15,{...late,floors:2,wall:0xeeedea,kind:3,rails:false,board:0x6fae3a,shops:['Health Shop','Optician']}],
 [811,18,{...flats,floors:4,wall:0xe7c3b2,trim:0xf2efe9,rails:false,board:0x2f3336,shops:['Pharmacy','Sushi Bar','Bistro']}],
 [834,19,{...old,floors:2,wall:0xbcd3de,rails:false,shops:['Antiques','Bistro']}],
 [844,19,{...old,floors:2,wall:0xf0ede4,rails:false,shops:['Book Exchange']}],
 [861,18,{...old,floors:2,wall:0xe3d5b4,rails:false,cover:'posts',shops:['Fish & Chips','Upholsterer','Cycle Shop','Bottle Store']}],
 [896,16,{wall:0xb99f78}],
 [917,18,{...late,floors:9,high:3.6,wall:0xc4ab82,trim:0xb79d74,kind:1,bay:3.4,frac:.4,rails:false,dark:1,shops:false}],
 [938,15,{...old,floors:2,wall:0xefece4,rails:false,shops:['Guest House','Marais Cafe']}],
 [1052,15,{cut:[[955,1062,{...late,floors:2,high:4.1,wall:0xf4f3f0,trim:0x3b3a38,kind:3,bay:7,frac:.9,sill:.5,head:2.2,rails:false,dark:0,top:.7,board:0x35332f,slab:0x35332f,shops:['Jewellers','Property Group','Interiors','Flower Market','Coffee & Co','Wine Shop','Fine Foods']}],
  [1062,1145,{...late,floors:2,high:4.1,wall:0xe4e0d6,trim:0x2f4a4c,kind:3,bay:6.4,frac:.94,sill:.4,head:3.3,rails:false,dark:1,top:1.6,board:0x2c3f42,slab:0xcfcabd,shops:['Launderette','Luxcape','Upholsterer','Pet World','KFC','KFC']}]],
  over:[[1090,1112,30,46,12,{...late,wall:0xb3ad9f,trim:0xa8a294,bay:4.6,frac:.4,rails:false,dark:1,shops:false}]]}],
 [1172,11,{...old,floors:2,wall:0xe9d7b0,roof:0x9a4c33,rails:false,shops:['Tuck Shop','Locksmith']}],
 [1256,15,{...late,floors:1,high:4.2,wall:0xf0f0ed,rails:false,top:.4,board:0x2c5fa8,slab:0xf0f0ed,shops:['Superette','Surf Shop','Bottle Store']}],
 [1251,19,{...flats,wall:0xf1f0ec,rails:'solid',whole:false,shops:false}],
 [1268,18,{...flats,wall:0xf1f0ec,rails:'solid',whole:false,trim:0xa9633f,shops:false}],
 [1357,18,{cut:[[1290,1316,{...late,floors:3,high:3.6,wall:0x9da0a0,kind:3,bay:3,frac:.96,sill:.2,head:3.4,rails:false,dark:1,board:0x3a3d3f,slab:0xc5c5c0,shops:['Office Suites','Kitchen Studio']}],
  [1316,1345,{...late,floors:3,high:3.6,wall:0xaaa99f,trim:0xa09f95,kind:3,bay:3.4,frac:.95,sill:1.1,head:3,rails:false,dark:1,top:1,board:0x2b2b2b,slab:0xb5b2a6,shops:['Lingkon\'s Superette','Hair Studio']}],
  [1345,1391,{...late,floors:2,high:4,wall:0xe9e7e2,trim:0x2c4f94,kind:3,bay:4,frac:.8,rails:false,dark:0,top:1.1,board:0x3a3e3a,shops:['Mexican Kitchen','Gym','Tile Centre']}],
  [1391,1425,{...late,floors:5,wall:0x6d675f,trim:0x7b756c,bay:3.6,frac:.6,rails:'rail',whole:true,dark:1,shops:['Lobby Bar']}]]}]]
CITY.signColours={'Checkers':['#2b2d2f','#4fc1c0'],'Woolworths Food':['#1c1c1c','#ffffff'],'McDonald\'s':['#a92b22','#f5c431'],'KFC':['#b3202a','#ffffff'],'Starbucks':['#1f4a38','#ffffff'],'Crazy Store':['#f2c21f','#20306e'],'Hello Asia':['#d9471f','#fff2c9'],
 'Debonairs Pizza':['#26292c','#f0932b'],'The Falafel Guy':['#262b1f','#e6c53a'],'Big Bowls':['#7d6a34','#f3ecd6'],'Vodacom':['#c4202a','#ffffff'],'Dinky\'s':['#2f8f8a','#fff4d2'],'Montagu':['#e2912c','#33261a'],'Anytime Fitness':['#54307d','#ffffff'],'Betting World':['#1f3f8a','#ffffff'],
 'Spice Supermarket':['#2f7a3d','#ffffff'],'Yusra\'s Kitchen':['#cf3a22','#ffe45c'],'Lingkon\'s Superette':['#2b2b2b','#ffffff'],'Coastal Property':['#1d5fa6','#ffffff'],'Mia Africa':['#c9c3b6','#2b2b2b'],'Moro':['#7a282c','#e8c46a'],'Kanela':['#e9e6df','#33302c'],'Love Home':['#1f1f20','#e23a34']}
CITY.shopNames=[...new Set(MAIN.flatMap(([,,f])=>[f,...(f.cut||[]).map(q=>q[2])]).flatMap(f=>f.shops||[]))]
// Forecourts: a flat canopy on posts, as s from, s to, d from, d to
const CANOPIES=[[254,277,-13,-25],[466,492,16,28]]
// Pavement trees, seen from above: side, s from, s to, metres apart, height
const TREES=[[-1,5,105,8.5,5.2],[-1,120,215,9,5],[-1,228,244,8,5],[-1,905,975,8.5,4.8],[1,28,105,9,5.6],[1,135,215,8.5,5.6],[1,285,310,9,5.4],[1,395,435,9,5.6],[1,455,500,9,5.4],[1,520,575,8.5,5.6],[1,600,705,9,5.4],[1,712,870,8.8,5.6],[1,1058,1142,20,4.6]]
// Garden walls along the pavement: s from, s to, d, height, colour
const WALLS=[[512,560,-11.5,1.1,0x9c8a6c],[902,974,-11.5,1.2,0xe9e6dd],[876,926,11.6,1.2,0xa8946c],[1190,1240,11.6,1.5,0xb08d64],[318,444,12.5,1.3,0xd8d3c4]]
// Zebra crossings, as s
const ZEBRAS=[527,930,1041,1214]

const inside=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
// the part of an outline on one side of the line across the road at s
const slice=(p,s,way)=>{let out=[],side=p.map(q=>way*(along(...q)[0]-s));p.forEach((q,i)=>{let k=(i+1)%p.length,a=side[i],b=side[k];if(a>=0)out.push(q);if(a*b<0){let t=a/(a-b);out.push([q[0]+t*(p[k][0]-q[0]),q[1]+t*(p[k][1]-q[1])])}});return out}
const size=p=>Math.abs(p.reduce((n,[x,z],i)=>{let [u,v]=p[(i+1)%p.length];return n+x*v-u*z},0)/2)
// Gives every building named above its front. Long rows are cut into the houses they are made of, and blocks that stand
// back above their shops are put on top. rows is changed in place.
CITY.dress=rows=>{
 let wear=(b,front)=>{b.front=front;b[0]=front.floors||b[0];if(front.wall!==undefined)b.wall=front.wall;if(front.roof!==undefined)b.roof=front.roof}
 for(let [s,d,front] of MAIN){
  let [x,z]=spot(s,d),i=rows.findIndex(b=>inside(x,z,b[2]));if(i<0)continue
  let b=rows[i],base=b
  if(front.cut){
   let p=b[2].slice();if(p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop()
   let parts=front.cut.map(([s0,s1,f],k)=>{let q=p;if(k)q=slice(q,s0,1);if(k<front.cut.length-1)q=slice(q,s1,-1);if(q.length<3)return null
    let part=[...b];part[1]=Math.round(size(q));part[2]=q;wear(part,f);return part}).filter(Boolean)
   rows.splice(i,1,...parts);base=null
   for(let [s0,s1,d0,d1,n,f] of front.over||[]){let m=spot((s0+s1)/2,(d0+d1)/2);base=parts.find(q=>inside(...m,q[2]));tower(base,s0,s1,d0,d1,n,f)}
  }else{wear(b,front);for(let [s0,s1,d0,d1,n,f] of front.over||[])tower(b,s0,s1,d0,d1,n,f)}}
 function tower(base,s0,s1,d0,d1,n,f){
  let p=[spot(s0,d0),spot(s1,d0),spot(s1,d1),spot(s0,d1)],row=[n,Math.round(size(p)),p,'',base?.[4]??250,'yes']
  if(base&&!p.every(q=>inside(...q,base[2])))p.forEach((q,i)=>{let m=[(base[2][0][0]+base[2][Math.floor(base[2].length/2)][0])/2,(base[2][0][1]+base[2][Math.floor(base[2].length/2)][1])/2];for(let k=0;k<12&&!inside(...q,base[2]);k++)q=p[i]=[q[0]+(m[0]-q[0])*.08,q[1]+(m[1]-q[1])*.08]})
  wear(row,f);row.podium=base;rows.push(row)}
 for(let [s0,s1,d0,d1] of CANOPIES)rows.push([1,Math.round((s1-s0)*Math.abs(d1-d0)),[spot(s0,d0),spot(s1,d0),spot(s1,d1),spot(s0,d1)],'',250,'roof'])}
CITY.mainRoad={spot,along,length:1380,half:7.1,trees:TREES,walls:WALLS,zebras:ZEBRAS}
}
