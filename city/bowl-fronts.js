'use strict' // keeps the names of the functions below out of the game's own
// Real fronts for the best-known streets of the City Bowl, read off street pictures by eye: storeys, colours, windows,
// shops and the iron verandas over the pavement. The pictures were only looked at. Shop names are plain lettering.
//
// Applied when a square of the city arrives. A place is given as s, metres along the street from its first point in
// city/bowl.js, and d, metres from the middle of the road: above zero on the right of someone who walks along it.
// The fields of a front are those of city/fronts.js. Besides them:
// stoep: a veranda over the pavement, out to the kerb. See veranda() below.
// turn: the veranda of a corner house goes round into the other street: which end (-1 where s begins), metres, street.
// crown: what stands on the parapet, as [middle 0 to 1, width, height, shape]. back: [metres behind the front, its own front]
{
const old={look:'main',brick:false,on:null,rails:false,cover:0,bay:2.7,frac:.44,sill:.6,head:2.9,high:3.9,top:.9,trim:0xefeae0,flat:true}
const late={look:'late',brick:false,flat:true,rails:false,cover:0,dark:1},plain={look:'flats',brick:false,flat:true,rails:false,cover:0,dark:0}
const WHITE=0xefeee9,IRON=0x26292c
// posts: colour, slim iron or 'round' and 'square' columns. floors: 1 a deck above the shops, 2 a roof over it too.
// rail: 'lace', 'bars', 'balusters' or 'solid', or false for a canopy without a balcony. roof: colour of the topmost slab
const iron=(colour,more)=>({colour,column:'slim',floors:2,rail:'lace',...more}),deck=(colour,more)=>({colour,column:'round',floors:1,rail:'balusters',...more})

const LONG=[
 // from Strand Street to Wale Street, right-hand side
 [368,1,{...late,floors:15,wall:0xd8d3c8,trim:0xc4bfb4,bay:2.6,frac:.34,kind:1,board:0x2b2d30,slab:0x3a3c40,cover:1,shops:['Gym','Fast Food']}],
 [384,1,{...old,floors:3,wall:0xb4613f,trim:0xc98a66,frac:.7,board:0x7d3f28,shops:['Merchants on Long'],crown:[[.5,6,2,'round']]}],
 [397,1,{...late,floors:7,wall:0xe0dbcf,trim:0xe0dbcf,bay:3.3,frac:.62,board:0x6a4a3a,slab:0xe8e4da,cover:1,shops:['Burger King','Burger King','Fast Food']}],
 [426,1,{...old,floors:5,high:3.4,wall:0x64636a,trim:0xf1efea,stoep:deck(0x5c5b61,{column:'square',floors:2,rail:'balusters',glass:true}),board:0x35343a,shops:['Grand Daddy']}],
 [443,1,{...old,look:'manor',floors:2,high:4.9,wall:0xd2c6b5,trim:WHITE,bay:3.6,frac:.44,sill:.8,head:4.1,shops:false,top:.6,crown:[[.5,8.5,3.6,'round']]}], // the mission church of 1804
 [454,1,{...old,floors:3,wall:0x8d8f94,board:0x2b2d30,shops:['Cafe on Long']}],
 [468,1,{...old,floors:5,wall:0x3b3f45,trim:0xe9e4d8,bay:3.2,frac:.56,stoep:iron(WHITE),board:0x24272a,shops:['Tigers Milk','Kitchen & Bar']}],
 [498,1,{...plain,look:'deco',floors:8,wall:0xe3d2c4,trim:0xf2ede6,bay:3.1,frac:.46,kind:4,fins:0xf1ebe4,board:0x9a6a50,slab:0x6a4c3c,cover:1,shops:['Office Suites','Design Studio']}],
 [514,1,{...plain,floors:8,wall:0xcfccc6,bay:2.8,frac:.5,fins:0x5c5f66,board:0x33363a,slab:0x3a3d42,cover:1,shops:['Coffee Bar']}],
 [527,1,{...plain,floors:6,wall:0xdedad2,bay:2.8,frac:.44,board:0xe5e1d8,shops:['Worldart']}],
 [543,1,{...old,floors:4,high:3.6,wall:0xc9bba9,trim:0xf3eee4,stoep:deck(0x8a8d90,{column:false,rail:'lace',deep:1.7}),board:0xdedad0,shops:['Art Gallery','Worldart'],crown:[[.2,3.4,1.5,'point'],[.8,3.4,1.5,'point']]}],
 [571,1,{...old,floors:5,wall:0xb9ab98,trim:0xf2ecdf,stoep:deck(0xc9c4b9,{column:'slim',rail:false}),board:0x3c3a37,shops:['Design Studio','Jewellers'],crown:[[.25,3,1.8,'point'],[.75,3,1.8,'point']]}],
 [588,1,{...old,floors:4,wall:0xe6bd55,trim:0xf5efde,stoep:iron(0xb9b5a8,{topRail:true}),board:0x54221e,shops:['Pan African Market','Antiques','Mother City Barbers']}],
 [599,1,{...old,floors:2,wall:0x6a6e75,board:0xd8552e,shops:['Sticky']}],
 [608,1,{...plain,look:'deco',floors:3,high:3.5,wall:0xd6d2d0,trim:0xeceae6,bay:3.4,frac:.62,stoep:deck(0x5a5552,{column:false,rail:'bars',deep:1.8}),board:0xe3b3a6,shops:['African Crafts','Gold Exchange']}],
 [634,1,{...old,floors:3,high:4.1,wall:0xe3ae98,trim:0xf6efe6,board:0xf1ece4,shops:['Bridal','Fast Food','Florist'],crown:[[.08,3.2,2,'point'],[.5,5,1.6,'step'],[.92,3.2,2,'point']]}],
 [650,1,{...late,floors:2,high:3.8,wall:0x5d5f66,trim:0x4a4c52,kind:3,frac:.9,board:0x2b4fa0,shops:['Mali South'],stoep:deck(0x3c3e44,{column:false,rail:'bars',deep:1.5})}],
 [664,1,{...old,floors:2,high:4.2,wall:0x705d56,trim:0x8a766e,board:0x4a3a34,shops:['African Crafts','Art Gallery']}],
 [680,1,{...old,look:'manor',floors:3,high:4,wall:0xc8bbae,trim:0xd6cbbe,frac:.34,board:0xb23a30,shops:['Village Cafe','Travel','Superette'],crown:[[.5,7,1.3,'step']]}],
 [706,1,{...old,floors:3,wall:0xb9495b,trim:0xf5efe9,stoep:deck(0xe9e4dc,{column:false,rail:'balusters',deep:1.1}),board:0x2d2b2c,shops:['Mother City Barbers','Art Gallery']}],
 [715,1,{...old,floors:4,wall:0xe9e5dd,trim:WHITE,frac:.66,board:0xd8d2c6,shops:['Art Gallery'],crown:[[.5,4,1.6,'point']]}],
 [724,1,{...plain,look:'deco',floors:8,high:3.5,wall:0x505a6b,trim:0x5d677a,bay:2.9,frac:.56,kind:4,board:0x2b2f36,slab:0x9aa0a8,cover:1,shops:['African Crafts','Printing & Copy']}],
 [745,1,{...late,floors:16,wall:0xbba585,trim:0xcbb898,bay:2.5,frac:.6,rails:false,shops:false}],
 // and left-hand side
 [370,-1,{...plain,floors:8,wall:0xa5452f,brick:true,trim:0x8a8e92,bay:2.9,frac:.62,rails:'rail',whole:false,reach:.7,board:0x3a5a50,slab:0x3f4346,cover:1,shops:['CT Cafe','Superette','Phone Fix','Mother City Barbers']}],
 [385,-1,{...old,floors:2,high:4.1,wall:0x9db4c1,stoep:iron(0x6f8e9c,{floors:1,rail:'balusters'}),board:0xd9dcdc,shops:['Skyy']}],
 [391,-1,{...old,floors:3,wall:0xe0dfda,trim:0xf4f3ef,stoep:iron(0x8a8d8a,{floors:1,rail:'bars'}),board:0x3a4a44,shops:['Tattoo'],crown:[[.5,4,1.5,'point']]}],
 [401,-1,{...old,floors:3,wall:0xcdcbcb,trim:0xb9b7b6,stoep:iron(0x33463f,{floors:1,rail:false}),board:0xb23a30,shops:["Friend's Cafe",'Gold Exchange']}],
 [419,-1,{...old,floors:3,wall:0x9aa0a8,trim:0xb7bbc0,stoep:deck(0xd8d4c9,{rail:'bars'}),board:0xb5302a,shops:['Superette'],crown:[[.5,4.6,2.2,'point']]}],
 [429,-1,{...old,floors:3,wall:0xe0bd80,trim:0xf3e8cd,stoep:iron(0xf0ead8,{column:'round',lower:0xe0bd80}),board:0x3b4a7a,shops:['Phone Fix','Superette']}],
 [443,-1,{...old,floors:3,high:3.7,wall:0xa9afba,trim:0xc4c8d0,frac:.56,stoep:deck(0xe4e4e2,{rail:'bars'}),board:0xe6e8ea,shops:['Hot Ink','Hot Ink'],crown:[[.5,11,1.1,'step']]}],
 [456,-1,{...old,floors:3,wall:0xc6d8e9,trim:0x2f63b3,stoep:deck(0xe2e0d8,{column:'slim',rail:false}),board:0x2f4a3a,shops:['Infusion','Travel']}],
 [470,-1,{...old,floors:5,high:3.5,wall:0xdfae92,trim:0xf0e6da,stoep:deck(0xa3543a,{column:'square',floors:2,rail:'bars',paint:0xb23a2c,roof:0xa9402f}),board:0x3a3230,shops:['Kitchen & Bar','Dental Studio']}],
 [497,-1,{...plain,floors:12,wall:0xe9e8e4,bay:3,frac:.42,board:0x222426,slab:0xe6e2d8,cover:1,shops:['Bottle Store','Wine Shop','Phone Fix']}],
 [516,-1,{...late,floors:11,wall:0xe6e0d2,trim:0xeee9dd,bay:3.2,frac:.8,rails:'solid',whole:true,reach:1.1,board:0x3a3d3e,slab:0xe6e0d2,shops:['Coffee Bar','Travel']}],
 [538,-1,{...plain,floors:9,wall:0x9d4b37,brick:true,trim:0xe0d8cb,bay:2.9,frac:.46,board:0xd9d3c6,shops:['Bank','Pharmacy','Coffee Bar']}],
 [573,-1,{...old,look:'manor',floors:3,wall:0xb1b5bc,trim:0xf2f0eb,stoep:deck(0xdd8a33,{column:'square',rail:'bars',paint:0x2c2f32,slab:0x33363a}),board:0x2c2f32,shops:['Lobby Bar','Cocktail Lounge','Bistro'],crown:[[.1,4,3,'point'],[.9,4,2,'round']]}],
 [600,-1,{...plain,floors:6,high:3.6,wall:0xab5b41,brick:true,trim:0xd3bf9a,bay:2.6,frac:.56,board:0xcbb48c,shops:['Office Suites','Office Suites']}],
 [641,-1,{...late,floors:7,high:3.4,wall:0xd4cfc5,trim:0xbdb8ae,kind:3,bay:2.4,frac:.96,sill:1.1,head:2.6,board:0x128089,slab:0xe9e6de,cover:1,shops:['Bank','Bank','Holiday Hostel','Pharmacy']}],
 [663,-1,{...old,floors:2,high:4.2,wall:0x72bf50,trim:0xf2f1ea,stoep:iron(0xe4e2d6,{floors:1}),board:0x2f5a34,shops:['African Crafts','Curios'],crown:[[.5,5,1.8,'point']]}],
 [679,-1,{...old,turn:[1,2.2,'Church Street'],look:'manor',floors:3,high:3.6,wall:0xe6e5e2,trim:0xf4f3f0,stoep:deck(0xf1f0ec,{floors:2,rail:'solid',glass:true,paint:0x7d3f28}),board:0x46302a,shops:['African Crafts','Curios','Tailor'],crown:[[.4,5,1.1,'step']]}],
 [703,-1,{...old,floors:3,wall:0xb9bfca,trim:0xf4f3ef,stoep:iron(0xe9e7e0,{floors:1,rail:false}),board:0x3b2f45,shops:['Hair Studio'],crown:[[.5,3.4,1.8,'point']]}],
 [712,-1,{...old,floors:3,wall:0x8e9cb2,trim:0xf4f3ef,stoep:iron(0xe9e7e0,{floors:1,rail:false}),board:0xd9a83c,shops:['Hair Studio'],crown:[[.5,3.4,2,'round']]}],
 [740,-1,{...late,floors:9,wall:0x2a2d32,trim:0xe9e8e2,kind:3,bay:2.2,frac:.9,sill:.9,head:2.8,fins:0xe9c52d,board:0xa58b7e,slab:0x3a3c40,cover:1,shops:["Maria's",'Antiques','Travel','Superette']}],
 // from Wale Street up to the top, right-hand side
 [801,1,{...old,floors:2,high:4,wall:0x4c5450,trim:0xc9ccc6,stoep:deck(0xd4d2ca,{rail:false}),board:0x23292a,shops:['African Crafts','Curios']}],
 [813,1,{...old,floors:3,high:3.6,wall:0xdba488,trim:0xe6bba4,board:0xd9a83c,slab:0xd8a48a,stoep:deck(0xd8a48a,{column:'slim',rail:false}),shops:['Curios','Fast Food']}],
 [824,1,{...old,floors:3,wall:0x36343a,trim:WHITE,stoep:deck(0xe9e7e2,{rail:'bars'}),board:0x2b2a2d,shops:['African Crafts'],crown:[[.5,5,3.2,'round']]}],
 [834,1,{...old,floors:2,high:4.1,wall:0xd9d2c3,trim:0xe9e4d8,stoep:deck(0xb5302a,{rail:false,slab:0xd9d2c3}),board:0x1f1f20,shops:['KarBros','KarBros']}],
 [845,1,{...old,look:'manor',floors:2,high:4.4,wall:0x777880,trim:0xf3f2ee,bay:3,frac:.36,shops:false,crown:[[.5,3.4,1.2,'round']],dome:[.12,1.15,3.4,0x777880,0x4a4c52]}], // Noor el Hamedia mosque
 [882,1,{...old,turn:[-1,2.6,'Dorp Street'],floors:2,high:4.5,wall:0x5b6054,trim:0xf1f0ea,stoep:deck(0x5b6054,{cap:WHITE}),board:0x33302a,shops:['Curios','Office Suites'],crown:[[.5,7,1.2,'step']]}],
 [898,1,{...old,floors:3,high:3.9,wall:0xb4b8c1,trim:0xf2f1ed,stoep:deck(0xe6e6e4,{rail:'bars'}),board:0x3b3f47,shops:['Office Suites','Travel'],crown:[[.5,7,1.1,'step']]}],
 [915,1,{...old,look:'manor',floors:3,high:3.9,wall:0x8a4a3c,brick:true,trim:0xeee6d9,stoep:deck(0xd9d2c6,{rail:'solid',paint:0x8a4a3c}),board:0x4a2f28,shops:['Antiques','Cafe on Long','Curios'],crown:[[.3,3.2,2.3,'point'],[.62,3.2,2.3,'point']],dome:[.93,1.6,1.8,0x8a4a3c,0xb5422f]}],
 [949,1,{...late,floors:6,high:3.3,wall:0xa3573b,brick:true,trim:0xe6e3da,kind:3,bay:3.2,frac:.94,sill:1.1,head:2.8,board:0x35373b,slab:0x3a3c40,cover:1,shops:['Superette','Coffee Bar']}],
 [964,1,{...late,floors:4,high:3.3,wall:0x2a2e34,trim:0x3a3e45,kind:3,bay:2.6,frac:.96,sill:.4,head:3,board:0x2a2c2f,shops:['Midnight Market','Tattoo']}],
 [981,1,{...late,floors:5,high:3.3,wall:0x43474c,trim:0x35383c,kind:3,bay:2.8,frac:.9,board:0xb5302a,slab:0x2a2c2f,cover:1,shops:['Stones','Stones']}],
 [1000,1,{...late,floors:8,wall:0xa3a3a5,trim:0xd2c7b3,bay:3.4,frac:.5,rails:'rail',whole:false,reach:.6,fins:0xd2c7b3,board:0x3c3e42,slab:0x9a9c9f,cover:1,shops:['Bistro','Wine Bar']}],
 [1034,1,{...old,floors:2,high:4.4,wall:0xecdccf,trim:0xb5532c,bay:3.2,frac:.36,board:0xc9762f,shops:['Mama Africa','Mama Africa','Mama Africa']}],
 [1056,1,{...old,floors:2,high:4.1,wall:0x3a4438,trim:0xd6d2c2,stoep:iron(0xc23a2e,{rail:'lace',paint:0xe6e2d8,slab:0xe9e7e0}),board:0x23261f,shops:['Bistro','Wine Bar','Lobby Bar']}],
 [1078,1,{...old,floors:2,high:4.1,wall:0xd6cdbd,trim:0xe6dfd0,stoep:deck(0xd6cdbd,{floors:2}),board:0x2b2a28,shops:['Bistro','Cocktail Lounge','Pizza Oven'],back:[15,{...late,floors:7,wall:0xd8d3c4,trim:0xd8d3c4,kind:3,bay:2.4,frac:.9,shops:false}]}],
 [1111,1,{...old,turn:[-1,2.6,'Bloem Street'],look:'manor',floors:3,high:3.8,wall:0xc3dcf0,trim:WHITE,stoep:iron(WHITE,{topRail:true}),board:0x2f3a33,shops:['Midnight Market','Urban Hive'],crown:[[.3,2,2.4,'point'],[.52,2,2.4,'point'],[.74,2,2.4,'point'],[.95,2,2.4,'point']],dome:[.09,1.7,3.6,0x9dc4e4,0x43474c]}],
 [1126,1,{...old,floors:3,high:3.7,wall:0xaea05c,trim:0xe9e8df,stoep:deck(0x2c2f30,{column:false,rail:'bars',deep:1.4}),board:0x232324,shops:['Vape Shop','Holiday Hostel']}],
 [1136,1,{...old,floors:4,high:3.2,wall:0xcfd0d4,trim:0x7fd3bd,board:0x2f3033,shops:['Fast Food']}],
 [1151,1,{...old,floors:2,high:4.4,wall:0xe56f62,trim:0xf0b23c,frac:.36,board:0x232426,slab:0x3a3c40,cover:1,shops:['The Lounge','SOHO','SOHO']}],
 [1166,1,{...old,turn:[1,2.4,'Buiten Street'],floors:3,high:3.6,wall:0x43464c,trim:0x55585f,frac:.7,stoep:deck(0x43464c,{floors:2,rail:'glass',column:'square',topRail:true}),board:0x2b2d31,shops:['Coffee Bar','Wine Bar']}],
 [1190,1,{...old,turn:[-1,2.4,'Buiten Street'],floors:3,high:3.5,wall:0xe6e2d8,trim:0x7d8086,roof:0xa14b36,flat:false,stoep:deck(0x8a8d93,{floors:2,paint:0x8a8d93,slab:0xe6e2d8}),board:0x2b2c2b,shops:['Emperors','Long Street Hotel']}],
 [1208,1,{...old,floors:1,high:4.8,wall:0x5a5d62,trim:0x7a7d82,stoep:iron(0x4a4d52,{floors:1,rail:false,slab:0x55585d}),board:0x232426,shops:['Marvel Bar','Marvel Bar']}],
 // and left-hand side
 [820,-1,{...late,floors:9,high:3.4,wall:0xc7bfb0,trim:0xe6e4de,bay:2.7,frac:.46,kind:1,sill:.7,head:2.9,fins:0xeceae5,board:0x5c5650,slab:0xc7bfb0,cover:1,shops:['African Crafts','Curios','African Crafts','Superette','Hair Studio']}], // the provincial offices
 [881,-1,{...late,floors:7,wall:0xe6e7ea,trim:0xe6e7ea,bay:3.4,frac:.4,kind:1,board:0x3a3d42,slab:0x55585d,cover:1,shops:['Coffee Bar']}],
 [900,-1,{cut:[[880,907,{...old,floors:2,high:4.2,wall:0xe3e2de,trim:WHITE,stoep:iron(WHITE),board:0x2a2c30,shops:['Interiors','Cafe on Long','Florist'],crown:[[.8,4,1.8,'round']]}],
  [907,932,{...old,floors:2,high:4.2,wall:0x7d766c,trim:0xd9d2c4,stoep:iron(0x5a4a3f,{rail:'bars',lower:0xe6e2d8}),board:0x4a5a3c,shops:['Garden Terrace','Florist'],crown:[[.25,3.4,1.8,'round']]}]]}],
 [947,-1,{...old,look:'flats',floors:3,high:3.8,wall:0x9d6248,brick:true,trim:0xb98a6e,board:0xe0a82e,shops:['Hair Studio','Hair Studio']}],
 [959,-1,{...old,look:'manor',floors:2,high:3.7,wall:0xdad5ca,trim:0xe9e6de,frac:.32,shops:false}], // the Palm Tree mosque
 [971,-1,{...plain,floors:5,high:3.2,wall:0xeae8e4,trim:0x2c2d30,bay:3.2,frac:.66,fins:0x2c2d30,board:0xe3e1da,slab:0xdcdad2,cover:1,shops:['Lobby Bar','Bistro']}],
 [984,-1,{...old,floors:2,high:4.3,wall:0xa83a31,trim:0xf2efe8,stoep:iron(0xe9e8e2,{lower:0x7fb2d6,slab:0xa83a31}),board:0x24272c,shops:['Space Bar'],crown:[[.25,2.4,2.2,'round'],[.75,2.4,2.2,'round']]}],
 [1002,-1,{...old,floors:2,high:4.3,wall:0xc6c8cb,trim:0xf4f3ef,stoep:iron(WHITE),board:0xc2452f,shops:['Jewellers','African Crafts'],crown:[[.25,3,1.7,'step'],[.75,3,1.7,'step']]}],
 [1015,-1,{...old,floors:3,high:3.6,wall:0xa0583f,trim:0xa9d6bb,stoep:deck(0xa9d6bb,{floors:2,column:'slim',rail:'solid',paint:0xa9d6bb}),board:0x2f4a3c,shops:['African Crafts','Long St Backpackers']}],
 [1028,-1,{...old,floors:2,high:4,wall:0x3f769c,trim:0x5a8cb0,stoep:iron(0x6e3b29,{rail:'bars',roof:false}),board:0x5a3626,shops:['Bistro','Coffee Bar']}],
 [1041,-1,{...old,look:'manor',floors:5,high:3.5,wall:0xe9dfcb,trim:0xf2ebdc,stoep:deck(0xddd0b6,{column:'square',rail:'solid',paint:0xe9dfcb}),board:0xb5302a,shops:["Nando's","Nando's"],crown:[[.5,5,2,'round']]}],
 [1059,-1,{...old,floors:2,high:4.2,wall:0x3f6f92,trim:0x7fb0cf,stoep:iron(0x6a9dc0),board:0x23303a,shops:["O'live",'Fast Food','Curios','Lobby Bar'],crown:[[.55,5,1.2,'step']]}],
 [1085,-1,{...old,floors:2,high:4,wall:0x3a3c43,trim:0xb9bcc6,stoep:iron(0x9ca8c4),board:0x232428,shops:['The Concept Bar','The Concept Bar','Bistro','Coffee Bar']}],
 [1118,-1,{...plain,floors:8,high:3.2,wall:0xece9e1,trim:0xece9e1,bay:2.5,frac:.68,sill:.9,head:2.7,kind:1,fins:0xf3f1ea,board:0x2c5a48,slab:0xeeece6,cover:1,shops:['Hair Studio','Phone Fix','Tattoo','Infusion']}],
 [1152,-1,{...old,floors:2,high:4.2,wall:0xb9563b,trim:0xe0a27c,stoep:deck(0x9a5138,{column:'square',floors:2,rail:'solid',paint:0xcb704c,glass:true}),board:0x2b2624,shops:['Superette','Pizza Oven','Lobby Bar']}],
 [1170,-1,{...old,look:'manor',floors:4,high:3.8,wall:0xe6d6a8,trim:0xf0e6c6,stoep:iron(IRON,{topRail:true,slab:0xd9d2c4}),board:0x232324,shops:['Bridal','Tailor','Hair Studio'],crown:[[.15,3.4,2.6,'step'],[.5,3.4,2.6,'step'],[.85,3.4,2.6,'step']]}],
 [1195,-1,{...old,floors:2,high:4.4,wall:0x4c5160,trim:0xdedbd2,board:0x35302f,shops:['Tyson Coffee','Steers','Phone Fix'],stoep:deck(0x2c2f34,{column:false,rail:'bars',deep:.7,gaps:true}),crown:[[.6,5,1,'point']]}],
 [1212,-1,{...old,floors:3,high:3.6,wall:0x35363a,trim:0xb5302a,stoep:iron(0x2a2c2f,{rail:'bars',slab:0xc2352c,topRail:true}),board:0x232426,shops:['KFC','The Waiting Room'],crown:[[.5,4,1.6,'step']]}],
 [1223,-1,{...old,floors:2,high:4,wall:0x4d7db8,trim:0xc6d8ea,stoep:iron(0x3f6fa8,{column:'round',floors:1,rail:false}),board:0x2a3b52,shops:['Curios'],crown:[[.5,4,1.4,'point']]}],
 [1233,-1,{...old,floors:2,high:4,wall:0x8fcf9a,trim:0x55b069,stoep:deck(0x55b069,{floors:2,rail:'solid',paint:0x55b069,lower:0xdca546}),board:0xb98a3c,shops:['African Crafts','Vape Shop']}],
 [1243,-1,{...old,floors:2,high:3.9,wall:0xe9dcc6,trim:0xf0e8d8,stoep:deck(0xe9dcc6,{floors:2,column:'slim',rail:'solid',paint:0xe9dcc6}),board:0xd9c8ae,shops:['African Crafts','Mother City Barbers']}],
 [1253,-1,{...old,floors:2,high:4.1,wall:0xc0c4d6,trim:0xf2f2f4,stoep:deck(0xe6e7ee,{column:'square'}),board:0x232426,shops:['Tattoo','Coffee Bar'],crown:[[.5,8,2,'round']]}]]

// kerb: half the width of the road in life. The map has it narrower, because its outlines take the verandas in, and
// front: where the walls really stand behind them.
const STREETS=[{name:'Long Street',from:336,to:1262,kerb:5.3,front:8.7,rows:LONG}]

const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
for(let st of STREETS){
 let row=CITY.areas.find(a=>a.name==='bowl')?.R.find(r=>r[0]===st.name);if(!row)continue
 let P=row[2];st.was=row[1]/2
 st.spot=(s,d)=>{for(let i=1;;i++){let [x,z]=P[i-1],[u,v]=P[i],l=Math.hypot(u-x,v-z);if(s<=l||i===P.length-1)return [x+(s*(u-x)-d*(v-z))/l,z+(s*(v-z)+d*(u-x))/l];s-=l}}
 st.along=(x,z)=>{let best=[0,1e9],from=0;for(let i=1;i<P.length;i++){let [a,b]=P[i-1],[u,v]=P[i],l=Math.hypot(u-a,v-b),dx=(u-a)/l,dz=(v-b)/l,t=Math.max(0,Math.min(l,(x-a)*dx+(z-b)*dz)),X=x-a-t*dx,Z=z-b-t*dz,d=Math.hypot(X,Z);if(d<Math.abs(best[1]))best=[from+t,dx*Z-dz*X>0?d:-d];from+=l}return best}
 let xs=P.map(p=>p[0]),zs=P.map(p=>p[1]);st.box=[Math.min(...xs)-20,Math.min(...zs)-20,Math.max(...xs)+20,Math.max(...zs)+20]
 st.near=(x,z)=>x>st.box[0]&&z>st.box[1]&&x<st.box[2]&&z<st.box[3]
 // the road at its real width: only the stretch between from and to, so the row of the street is cut in three
 let cutAt=s=>{let f=0;for(let i=1;i<P.length;i++){let l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(f+l>s)return [i,st.spot(s,0)];f+=l}return [P.length,P.at(-1)]}
 st.cut=[cutAt(st.from),cutAt(st.to)]}

const cars=(st,d)=>Math.abs(d)>1.5?d+Math.sign(d)*(st.kerb-st.was):d
const wider=(st,d)=>{let a=Math.abs(d),k=st.kerb,w=st.was,end=st.front;return a>=end||a<w-.6?d:Math.sign(d)*(a<w?a+(k-w)*(a-w+.6)/.6:k+(a-w)*(end-k)/(end-w))}
const lamp=(st,d)=>Math.abs(d)>st.was&&Math.abs(d)<st.was+1.6?Math.sign(d)*(st.kerb+.3):wider(st,d) // at the kerb, clear of the verandas
// moves what stands beside the road out to the new kerb; the change comes in over the last few metres of the stretch
function widen(st,data){
 let move=(x,z,how=wider)=>{if(!st.near(x,z))return [x,z];let [s,d]=st.along(x,z);if(s<st.from-6||s>st.to+6||Math.abs(d)>=st.front)return [x,z];let t=smooth((s-st.from+6)/6)*smooth((st.to+6-s)/6),to=d+(how(st,d)-d)*t;return st.spot(s,to)}
 for(let [v] of data.ground)for(let i=0;i<v.length;i+=2){let [x,z]=move(v[i]/10,v[i+1]/10);if(x!==v[i]/10||z!==v[i+1]/10){v[i]=x*10;v[i+1]=z*10}}
 pave(st,data)
 data.curbs=(data.curbs||[]).map(c=>c.map(p=>move(...p)))
 for(let kind of ['lamps','signs','signals','things','walls'])for(let r of data[kind]||[])[r[0],r[1]]=move(r[0],r[1],kind==='lamps'?lamp:wider)
 for(let r of data.cars||[])[r[0],r[1]]=move(r[0],r[1],cars)}

// red brick from the kerb to the walls, in place of whatever lay there or under the verandas
const BRICK=2,ROAD=0,PAVED=10.6
function pave(st,data){
 let add=[]
 data.ground.forEach((layer,k)=>{
  if(k===ROAD||k===BRICK)return
  let [v,index]=layer,keep=[],more=[]
  for(let i=0;i<index.length;i+=3){
   let t=[0,1,2].map(n=>[v[2*index[i+n]]/10,v[2*index[i+n]+1]/10]),xs=t.map(q=>q[0]),zs=t.map(q=>q[1]),near=Math.max(...xs)>st.box[0]&&Math.min(...xs)<st.box[2]&&Math.max(...zs)>st.box[1]&&Math.min(...zs)<st.box[3]
   let sd=near&&t.map(q=>st.along(...q)),d=sd&&sd.map(q=>q[1])
   if(!near||Math.min(...d)>PAVED||Math.max(...d)<-PAVED||Math.max(...sd.map(q=>q[0]))<=st.from+1||Math.min(...sd.map(q=>q[0]))>=st.to-1){keep.push(index[i],index[i+1],index[i+2]);continue}
   let mid=slice(slice(t,(x,z)=>PAVED-st.along(x,z)[1]),(x,z)=>PAVED+st.along(x,z)[1])
   for(let side of [-1,1])more.push(slice(t,(x,z)=>st.along(x,z)[1]*side-PAVED))
   for(let [way,s] of [[1,st.from+1],[-1,st.to-1]]){more.push(slice(mid,(x,z)=>way*(s-st.along(x,z)[0])));mid=slice(mid,(x,z)=>way*(st.along(x,z)[0]-s))}
   add.push(mid)}
  if(more.length)data.ground[k]=fan(v,keep,more)})
 if(add.length)data.ground[BRICK]=fan(data.ground[BRICK]?.[0]||[],data.ground[BRICK]?.[1]||[],add)}
function fan(v,index,list){v=[...v];index=[...index];for(let p of list){if(p.length<3)continue;let k=v.length/2;for(let q of p)v.push(q[0]*10,q[1]*10);for(let i=2;i<p.length;i++)index.push(k,k+i-1,k+i)}return [v,index]}

const inside=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const size=p=>Math.abs(p.reduce((n,[x,z],i)=>{let [u,v]=p[(i+1)%p.length];return n+x*v-u*z},0)/2)
// the part of an outline where fn is above zero
const slice=(p,fn)=>{let out=[],f=p.map(q=>fn(...q));p.forEach((q,i)=>{let k=(i+1)%p.length,a=f[i],b=f[k];if(a>=0)out.push(q);if(a*b<0){let t=a/(a-b);out.push([q[0]+t*(p[k][0]-q[0]),q[1]+t*(p[k][1]-q[1])])}});return out}

// ---------------------------------------------------------------- verandas, crowns and domes, drawn only close by
const LACE=23
// One edge of a building, called by raise() in index.html. at: the edge. m: its floor, storey height, roof line and the
// height of the first floor.
function porch(st,side,front,e,m){
 let {x,z,l,nx,nz}=e,tx=nz,tz=-nx,[s,d]=st.along(x,z),[X,Z]=st.spot(s,0),len=Math.hypot(X-x,Z-z)||1
 if(e.joined||l<3||d*side<0)return
 let [X1,Z1]=st.spot(s+1,0),along=(X1-X)*nx+(Z1-Z)*nz,wing=front.turn&&along*front.turn[0]>.85 // the side of a corner house that faces the other street
 if(!wing&&((X-x)*nx+(Z-z)*nz)/len<.9)return
 let trim=store('trim',x,z),rail=store('rail',x,z),L=l,flat=(col,a,y,h,w,out,deep,bottom=true)=>block(trim,x+a*tx+nx*(out+deep/2),z+a*tz+nz*(out+deep/2),y,h,w,deep,nx,nz,seen(col),13,0,bottom)
 if(!wing)for(let [at,w,h,shape] of front.crown||[])crown(trim,x+(at-.5)*l*tx,z+(at-.5)*l*tz,tx,tz,nx,nz,m.top+(front.top||0)-.05,Math.min(w,l),h,shape,front)
 if(front.dome&&!wing){let [at,r,h,wall,cap]=front.dome,a=(at-.5)*l;dome(trim,x+a*tx-nx*r,z+a*tz-nz*r,m.top,r,h,wall,cap)}
 let v=front.stoep;if(!v)return
 // at a corner the front wing runs on over the corner
 if(front.turn&&!wing){let [way,by]=front.turn,k=way*((X1-X)*tx+(Z1-Z)*tz)>0?1:-1;l+=by-.2;x+=k*(by-.2)/2*tx;z+=k*(by-.2)/2*tz}
 let deep=wing?front.turn[1]-.2:v.deep||Math.max(1.4,Math.min(3.8,Math.abs(d)-st.kerb-.35)),up=m.ground+.02,above=v.floors===2?Math.min(m.fh-.35,3.3):0,n=Math.max(1,Math.round(l/3.7)),post=seen(v.colour),slab=v.slab??front.trim??v.colour
 let round=v.column==='round',thick=v.column==='slim'?.13:round?.3:.36
 // the deck and what hangs from its edge
 flat(slab,0,up-.24,.24,l-.02,.02,deep)
 let lace=(y,h,out,w=l-.1,a=0)=>panel(rail,x+a*tx+nx*out,z+a*tz+nz*out,y,y+h,w,nx,nz,post,NOWIN,[LACE,.3,0,0],h)
 if(v.rail==='lace'&&v.column==='slim')lace(up-.62,.38,deep-.06)
 let posts=(y0,y1,colour)=>{for(let i=0;i<=n;i++){let a=(i/n-.5)*(l-.36),out=deep-.2,px=x+a*tx+nx*out,pz=z+a*tz+nz*out,foot=y0??gnd(px,pz)-.1
  if(y0===undefined)furniture.push([px,pz,px,pz,thick/2,false]) // a car stops against it
  if(round)drum(trim,px,pz,foot,y1,thick/2,seen(colour));else block(trim,px,pz,foot,y1-foot,thick,thick,nx,nz,seen(colour),13,0,false)
  if(v.column!=='slim'&&y0===undefined){block(trim,px,pz,y1-.2,.2,thick*1.5,thick*1.5,nx,nz,seen(v.cap??colour),13);block(trim,px,pz,foot,.5,thick*1.4,thick*1.4,nx,nz,seen(v.cap??colour),13,0,false)}}}
 if(v.column)posts(undefined,up-.24,v.lower??v.colour)
 let fence=y=>{
  let out=deep-.08,col=seen(v.paint??v.colour),ends=[[l/2-.05,1],[.05-l/2,-1]]
  if(v.rail==='solid'){flat(v.paint??v.colour,0,y,.95,l-.05,out-.1,.14);for(let [a,k] of ends)block(trim,x+a*tx+nx*out/2,z+a*tz+nz*out/2,y,.95,.12,out,nx,nz,col,13,0,false);return}
  let kind=v.rail==='bars'?[17,.3,0,0]:v.rail==='glass'?[14,.3,0,0]:[LACE,.3,0,v.rail==='balusters'?1:0],h=v.rail==='balusters'?.85:1
  let runs=v.gaps?Array.from({length:n},(_,i)=>[((i+.5)/n-.5)*l,1.7]):[[0,l-.1]]
  for(let [a,w] of runs)panel(rail,x+a*tx+nx*out,z+a*tz+nz*out,y,y+h,w,nx,nz,col,NOWIN,kind,h)
  if(v.rail==='balusters')flat(v.paint??v.colour,0,y+h,.12,l-.04,out-.1,.2)
  if(!v.gaps)for(let [a,k] of ends)panel(rail,x+a*tx+nx*out/2,z+a*tz+nz*out/2,y,y+h,out,k*tx,k*tz,col,NOWIN,kind,h)}
 if(v.rail)fence(up)
 if(above&&v.roof!==false){
  let y=up+above
  if(v.column)posts(up,y,v.colour);if(v.rail==='lace'&&v.column==='slim')lace(y-.42,.42,deep-.1)
  if(v.glass)panel(rail,x+nx*(deep-.14),z+nz*(deep-.14),up+.95,y,l-.3,nx,nz,seen(0xffffff),NOWIN,[14,.3,0,0],above)
  if(v.topRail){flat(slab,0,y,.16,l,.02,deep);fence(y+.16)}
  else{ // a lean-to of corrugated iron
   let hi=Math.min(m.top+(front.top||0)*.5,y+.55),P=(a,o,h)=>[x+a*tx+nx*o,h,z+a*tz+nz*o],k=(hi-y)/deep,q=Math.hypot(1,k),r=l/2
   quad(trim,[P(-r,.02,hi),P(-r,deep+.12,y+.1),P(r,deep+.12,y+.1),P(r,.02,hi)],[nx*k/q,1/q,nz*k/q],seen(v.roof??0x9a9d9e),[[0,0],[0,deep],[l,deep],[l,0]],NOWIN,[21,.3,0,0])
   quad(trim,[P(-r,.02,hi-.05),P(r,.02,hi-.05),P(r,deep+.12,y+.05),P(-r,deep+.12,y+.05)],[0,-1,0],seen(0xc9c5ba),[[0,0],[l,0],[l,deep],[0,deep]],NOWIN,[13,.3,0,0])
   flat(slab,0,y-.02,.16,l,deep-.04,.14)}}}
// a round post, six-sided: a street has some two hundred of them
function drum(s,x,z,y0,y1,r,col){
 for(let i=0;i<6;i++){let a=i*PI/3,b=a+PI/3,c=a+PI/6,p=(t,y)=>[x+r*cos(t),y,z+r*sin(t)];quad(s,[p(b,y0),p(a,y0),p(a,y1),p(b,y1)],[cos(c),0,sin(c)],col,[[0,0],[r,0],[r,y1-y0],[0,y1-y0]],NOWIN,[13,.3,0,0])}}
// a gable that stands on the parapet: pointed, rounded like the Cape Dutch ones, or stepped
function crown(s,x,z,tx,tz,nx,nz,y,w,h,shape,front){
 let r=w/2,line=shape==='point'?[[-r,0],[-r,h*.28],[0,h],[r,h*.28],[r,0]]:shape==='step'?[[-r,0],[-r,h*.55],[-r*.55,h*.62],[-r*.5,h],[r*.5,h],[r*.55,h*.62],[r,h*.55],[r,0]]:[[-r,0],...Array.from({length:9},(_,i)=>{let t=PI*(1-i/8);return [r*cos(t)*(1-.18*sin(t)),h*(.25+.75*sin(t))]}),[r,0]]
 let P=(a,v,o)=>[x+a*tx+o*nx,y+v,z+a*tz+o*nz],wall=seen(front.wall),pale=seen(front.trim??0xefeae0),k=[8,.4,0,front.brick?1:0]
 let fill=(p,o,m,col)=>{let q=p.map(([a,v])=>P(a,v,o)),mid=P(0,h*.3,o);for(let i=1;i<q.length;i++)quad(s,m>0?[mid,q[i],q[i-1]]:[mid,q[i-1],q[i]],[nx*m,0,nz*m],col,[[0,0],[1,0],[1,1]],NOWIN,k)}
 fill([...line,line[0]],.06,1,wall);fill([...line,line[0]],-.24,-1,wall)
 for(let i=1;i<line.length;i++){let [a,b]=line[i-1],[c,d]=line[i],u=c-a,v=d-b,g=Math.hypot(u,v)||1;if(i===1||i===line.length-1)v=0
  let n=[-(d-b)/g,u/g];quad(s,[P(a,b,.16),P(c,d,.16),P(c,d,-.26),P(a,b,-.26)],[n[0]*tx,n[1],n[0]*tz],pale,[[0,0],[g,0],[g,.4],[0,.4]],NOWIN,[13,.3,0,0])
  let q=([p,o])=>P(p*.9,o*.88,.16);quad(s,[P(a,b,.16),q([a,b]),q([c,d]),P(c,d,.16)],[nx,0,nz],pale,[[0,0],[0,.3],[g,.3],[g,0]],NOWIN,[13,.3,0,0])}}
// a small eight-sided tower with a domed cap
function dome(s,x,z,y,r,h,wall,cap){
 let ring=[[r,0],[r,h],[r*1.15,h+.05],[r*1.15,h+.3],[r*.95,h+.35],[r*.72,h+r*.75],[r*.36,h+r*1.12],[.05,h+r*1.3]]
 for(let k=1;k<ring.length;k++)for(let i=0;i<8;i++){let [a,b]=ring[k-1],[c,d]=ring[k],t=i*PI/4,u=t+PI/4,m=t+PI/8,p=(q,o,v)=>[x+q*cos(o),y+v,z+q*sin(o)],e=Math.hypot(d-b,a-c)||1
  quad(s,[p(a,u,b),p(a,t,b),p(c,t,d),p(c,u,d)],[cos(m)*(d-b)/e,(a-c)/e,sin(m)*(d-b)/e],seen(k===1?wall:k<5?0xefeae0:cap),[[0,0],[r*.77,0],[r*.77,h],[0,h]],k===1?[r*.77,.5,h*.3,h*.82]:NOWIN,[k===1?4:13,.3,0,0])}}

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
function dress(st,rows,box){
 for(let [s,side,front] of st.rows){
  let [x,z]=st.spot(s,side*12.5);if(x<box[0]||z<box[1]||x>box[2]||z>box[3])continue
  let i=rows.findIndex(b=>!b.draw&&!b.front&&b[5]!=='roof'&&inside(x,z,b[2]));if(i<0)continue
  let b=rows[i],p=b[2].slice();if(p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop()
  let wear=(p,f)=>{
   let q=[...b],own={...f,on:[st.name,...f.turn?[f.turn[2]]:[]]};q.length=Math.min(q.length,6);q[1]=Math.round(size(p));q[2]=p;q[0]=f.floors;q.front=own;q.wall=f.wall;q.paint=f.wall;if(f.roof!==undefined)q.roof=f.roof
   if(f.stoep||f.crown||f.dome)own.porch=(e,m)=>porch(st,side,f,e,m);return q}
  let depth=(x,z)=>st.along(x,z)[1]*side,out=[]
  for(let [s0,s1,f] of front.cut||[[-1e4,1e4,front]]){
   let q=p;if(front.cut){q=slice(q,(x,z)=>st.along(x,z)[0]-s0);q=slice(q,(x,z)=>s1-st.along(x,z)[0])}
   // the outline takes the veranda in: the wall goes back to where it really is
   if(q.length>2&&Math.min(...q.map(v=>depth(...v)))<st.front-.8)q=slice(q,(x,z)=>depth(x,z)-st.front)
   if(f.turn&&q.length>2){let [way,by]=f.turn,S=q.filter(v=>depth(...v)<st.front+6).map(v=>st.along(...v)[0]*way),end=Math.max(...S)-by;q=slice(q,(x,z)=>end-st.along(x,z)[0]*way)}
   if(q.length<3||size(q)<15)continue
   if(f.back){let far=st.front+f.back[0],rear=slice(q,(x,z)=>depth(x,z)-far);q=slice(q,(x,z)=>far-depth(x,z));if(rear.length>2)out.push(wear(rear,f.back[1]))}
   out.push(wear(q,f))}
  if(out.length)rows.splice(i,1,...out)}}
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||data.fronted)return;data.fronted=true // the square can be asked for again
 let box=[i*500-150,j*500-150,i*500+650,j*500+650]
 for(let st of STREETS)if(st.spot&&st.box[0]<box[2]&&st.box[2]>box[0]&&st.box[1]<box[3]&&st.box[3]>box[1]){widen(st,data);dress(st,data.B,box)}})

// the streets themselves, before index.html reads them: drivers, the maps and the pavements go by this width
for(let a of CITY.areas)if(a.name==='bowl')for(let st of STREETS){
 let k=a.R.findIndex(r=>r[0]===st.name);if(k<0||!st.cut)continue
 let [n,w,p,...more]=a.R[k],[[i0,q0],[i1,q1]]=st.cut
 let parts=[[w,[...p.slice(0,i0),q0]],[st.kerb*2,[q0,...p.slice(i0,i1),q1]],[w,[q1,...p.slice(i1)]]].filter(([,q])=>q.length>1)
 a.R[k]=[n,...parts[1],...more];for(let v of [parts[0],parts[2]])if(v)a.R.push([n,...v,...more])}
{let n=0;for(let a of CITY.areas){a.firstStreet=n;n+=a.R.length}CITY.streetCount=n} // the rows added above have shifted the numbers
let named=STREETS.flatMap(st=>st.rows.flatMap(([,,f])=>[f,...(f.cut||[]).map(q=>q[2])])).flatMap(f=>f.shops||[])
CITY.shopNames=[...new Set([...(CITY.shopNames||[]),...named])]
Object.assign(CITY.signColours??={},{'Burger King':['#d9dad6','#b3322a'],'Grand Daddy':['#35343a','#ffffff'],'Tigers Milk':['#e9e6de','#c23a2e'],'Pan African Market':['#54221e','#f0c65a'],'Mali South':['#2446a0','#ffffff'],'Hot Ink':['#e6e8ea','#2c4fa3'],
 'Mama Africa':['#c9762f','#3a1a12'],'KarBros':['#1f1f20','#ffffff'],'Stones':['#b5302a','#ffffff'],'Steers':['#3a2f55','#f08a2c'],"Nando's":['#b5302a','#ffffff'],'SOHO':['#e0562c','#1f1f20'],'The Concept Bar':['#232428','#ffffff'],'Long Street Hotel':['#2b2c2b','#ffffff'],
 'Emperors':['#26251f','#d9b45a'],'Urban Hive':['#c9d6e0','#23425e'],'Midnight Market':['#232324','#f2d23c'],'Infusion':['#1f2a26','#4fc18a'],'Skyy':['#e6e8ea','#1f4fa3'],'Bank':['#128089','#ffffff'],'Sticky':['#d8552e','#ffffff']})
}
