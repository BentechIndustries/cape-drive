'use strict' // keeps the names of the functions below out of the game's own
// Real fronts for the best-known streets of the City Bowl, read off street pictures by eye: storeys, colours, windows,
// shops and the iron verandas over the pavement. The pictures were only looked at. Shop names are plain lettering.
//
// Applied when a square of the city arrives. A place is given as s, metres along the street from its first point in
// city/bowl.js, and d, metres from the middle of the road: above zero on the right of someone who walks along it.
// The fields of a front are those of city/fronts.js. Besides them:
// stoep: a veranda over the pavement, out to the kerb. See veranda() below.
// turn: the veranda of a corner house goes round into the other street: which end (-1 where s begins), metres, street.
// corner: the other street of a corner house without such a veranda, for its shops
// crown: what stands on the parapet, as [middle 0 to 1, width, height, shape, its own colour]. back: [metres behind the front, its own front],
// where also names the street its shops look onto. cut: [[from s, to s, its own front or null for a piece that is left out], ...],
// with even: 1 for one floor from end to end; gone: 1 takes the building away
// belt: bands across the front, as [from, to, how far out, colour, type of surface], heights above its floor. awnings: [middle 0 to 1, width,
// height, depth, colour or two for a striped one]. doors: [middle 0 to 1, height of the foot, width, height, colour, look], on top of what is there.
// signs: [middle 0 to 1, height, width, height of the board, name, how far out or [from, to], colour of the board].
// balustrade: [height of its foot, its own height, colour, kind], a railing on the edge of the roof, between piers
// more: (e, m, put) adds whatever else there is. put(along, out, y, h, w, d, colour, type) is a box: along is counted from the
// middle of the wall to the right of someone who looks at it, y from its floor. put.sheet(along, out, y, h, w, colour, kind)
// is something flat, or a railing one can look through: see SHEETS; put.ground(along, out) is the height of the ground there
// put.face([[along, out, y], ...], colour, kind) is any flat piece with three or four corners, seen from both sides, and
// put.run([[along, out], ...], y, h, thick, colour, kind) a band or a railing that turns corners
{
const old={look:'main',brick:false,on:null,rails:false,cover:0,bay:2.7,frac:.44,sill:.6,head:2.9,high:3.9,top:.9,trim:0xefeae0,flat:true}
const late={look:'late',brick:false,flat:true,rails:false,cover:0,dark:1},plain={look:'flats',brick:false,flat:true,rails:false,cover:0,dark:0}
const WHITE=0xefeee9,IRON=0x26292c
// posts: colour, slim iron or 'round' and 'square' columns. floors: 1 a deck above the shops, 2 a roof over it too.
// rail: 'lace', 'bars', 'balusters' or 'solid', or false for a canopy without a balcony. roof: colour of the topmost slab
// colour may be a list: the posts take them from one end of the wall to the other. gap: metres from post to post
// arch: [rise, band, colour], flat arches from post to post under a band. lean: instead of all that a cottage veranda, one roof of
// corrugated iron in this colour (two for a striped one) on posts in front of the door; brow: [height, colour] of the beam along its edge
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
 [1056,1,{cut:[[1044,1058,{...old,floors:2,high:4.1,wall:0x3a4438,trim:0xd6d2c2,stoep:iron(0xc23a2e,{rail:'lace',paint:0xe6e2d8,slab:0xe9e7e0}),board:0x23261f,shops:['Bistro','Wine Bar','Lobby Bar']}],
  [1058,1068,{...old,floors:2,high:4.1,wall:0xd6cdbd,trim:0xe6dfd0,stoep:deck(0xd6cdbd,{floors:2}),board:0x2b2a28,shops:['Bistro']}]]}],
 [1078,1,{...late,floors:6,high:3.5,wall:0x9aa0a6,trim:0xc9cdd0,kind:3,bay:2.8,frac:.92,sill:.2,head:3,stoep:deck(0x59677a,{column:'slim',floors:2,rail:'bars',slab:0x59677a}),board:0x1f2221,shops:['Bistro','Cocktail Lounge','Pizza Oven'],back:[15,{...plain,floors:13,wall:0xc6bdab,shops:false}]}], // behind it the Pepperclub, see city/bowl-towers.js
 [1111,1,{...old,turn:[-1,2.6,'Bloem Street'],look:'manor',floors:3,high:3.8,wall:0xc3dcf0,trim:WHITE,stoep:iron(WHITE,{topRail:true}),board:0x2f3a33,shops:['Midnight Market','Urban Hive'],crown:[[.3,2,2.4,'point'],[.52,2,2.4,'point'],[.74,2,2.4,'point'],[.95,2,2.4,'point']],dome:[.09,1.7,3.6,0x9dc4e4,0x43474c]}],
 [1126,1,{...old,floors:3,high:3.7,wall:0xaea05c,trim:0xe9e8df,stoep:deck(0x2c2f30,{column:false,rail:'bars',deep:1.4}),board:0x232324,shops:['Vape Shop','Holiday Hostel']}],
 [1136,1,{...old,floors:4,high:3.2,wall:0xcfd0d4,trim:0x7fd3bd,board:0x2f3033,shops:['Fast Food']}],
 [1151,1,{...old,floors:2,high:4.4,wall:0xe56f62,trim:0xf0b23c,frac:.36,board:0x232426,slab:0x3a3c40,cover:1,shops:['The Lounge','SOHO','SOHO']}],
 [1166,1,{...old,turn:[1,2.4,'Buiten Street'],floors:3,high:3.6,wall:0x43464c,trim:0x55585f,frac:.7,stoep:deck(0x43464c,{floors:2,rail:'glass',column:'square',topRail:true}),board:0x2b2d31,shops:['Coffee Bar','Wine Bar']}],
 [1190,1,{...old,turn:[-1,2.4,'Buiten Street'],floors:3,high:3.5,wall:0xe6e2d8,trim:0x7d8086,roof:0xa14b36,flat:false,stoep:deck(0x8a8d93,{floors:2,paint:0x8a8d93,slab:0xe6e2d8}),board:0x2b2c2b,shops:['Emperors','Long Street Hotel']}],
 [1208,1,{...old,floors:1,high:4.8,wall:0x5a5d62,trim:0x7a7d82,stoep:iron(0x4a4d52,{floors:1,rail:false,slab:0x55585d}),board:0x232426,shops:['Marvel Bar','Marvel Bar']}],
 // and left-hand side
 [820,-1,{...late,floors:9,high:3.4,wall:0xc7bfb0,trim:0xe6e4de,bay:2.7,frac:.46,kind:1,sill:.7,head:2.9,arcade:[5.6,6.4],board:0xd9a83c,cover:0,shops:['African Crafts','Curios','African Crafts','Superette','Hair Studio']}], // the provincial offices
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
 [1085,-1,{...old,floors:2,high:4,wall:0x3a3c43,trim:0xb9bcc6,stoep:iron(0x7089b8),board:0x232428,shops:['The Concept Bar','The Concept Bar','Bistro','Coffee Bar']}],
 [1118,-1,{...plain,floors:8,high:3.2,wall:0xece9e1,trim:0xece9e1,bay:2.5,frac:.68,sill:.9,head:2.7,kind:1,fins:0xf3f1ea,board:0x2c5a48,slab:0xeeece6,cover:1,shops:['Hair Studio','Phone Fix','Tattoo','Infusion']}],
 [1152,-1,{...old,floors:2,high:4.2,wall:0xb9563b,trim:0xe0a27c,stoep:deck(0x9a5138,{column:'square',floors:2,rail:'solid',paint:0xcb704c,glass:true}),board:0x2b2624,shops:['Superette','Pizza Oven','Lobby Bar']}],
 [1170,-1,{...old,look:'manor',floors:4,high:3.8,wall:0xe6d6a8,trim:0xf0e6c6,stoep:iron(IRON,{topRail:true,slab:0xd9d2c4}),board:0x232324,shops:['Bridal','Tailor','Hair Studio'],crown:[[.15,3.4,2.6,'step'],[.5,3.4,2.6,'step'],[.85,3.4,2.6,'step']]}],
 [1195,-1,{...old,floors:2,high:4.4,wall:0x4c5160,trim:0xdedbd2,board:0x35302f,shops:['Tyson Coffee','Steers','Phone Fix'],stoep:deck(0x2c2f34,{column:false,rail:'bars',deep:.7,gaps:true}),crown:[[.6,5,1,'point']]}],
 [1212,-1,{...old,floors:3,high:3.6,wall:0x35363a,trim:0xb5302a,stoep:iron(0x2a2c2f,{rail:'bars',slab:0xc2352c,topRail:true}),board:0x232426,shops:['KFC','The Waiting Room'],crown:[[.5,4,1.6,'step']]}],
 [1223,-1,{...old,floors:2,high:4,wall:0x4d7db8,trim:0xc6d8ea,stoep:iron(0x3f6fa8,{column:'round',floors:1,rail:false}),board:0x2a3b52,shops:['Curios'],crown:[[.5,4,1.4,'point']]}],
 [1233,-1,{...old,floors:2,high:4,wall:0x8fcf9a,trim:0x55b069,stoep:deck(0x55b069,{floors:2,rail:'solid',paint:0x55b069,lower:0xdca546}),board:0xb98a3c,shops:['African Crafts','Vape Shop']}],
 [1243,-1,{...old,floors:2,high:3.9,wall:0xe9dcc6,trim:0xf0e8d8,stoep:deck(0xe9dcc6,{floors:2,column:'slim',rail:'solid',paint:0xe9dcc6}),board:0xd9c8ae,shops:['African Crafts','Mother City Barbers']}],
 [1253,-1,{...old,floors:2,high:4.1,wall:0xc0c4d6,trim:0xf2f2f4,stoep:deck(0xe6e7ee,{column:'square'}),board:0x232426,shops:['Tattoo','Coffee Bar'],crown:[[.5,8,2,'round']]}]]

// Adderley Street from Wale Street down to Strand Street. The two carriageways are streets of their own, and both have
// their buildings on the left: the first the side of St George's Mall, the second, walked up from Strand Street, the other side.
// order: giant columns, see porch(): from and to (0 to 1), how many, metres above the pavement, thickness, how far out.
const glassy={...late,kind:3,frac:.95,sill:.3,head:3.1}
const ADDERLEY=[
 [-21,-1,{...late,floors:3,high:4.4,wall:0xc49a6c,trim:0x1f2c4a,kind:3,bay:4.4,frac:.6,sill:.2,head:4.2,board:0xb3202a,shops:['Habitat Aparthotel','Bank']}],
 [-6,-1,{...plain,floors:14,high:3.3,wall:0xa9adb0,trim:0xb9bcbd,bay:3.4,frac:.5,sill:.8,head:2.5,board:0x1f2c4a,shops:['Habitat Aparthotel']}],
 [13,-1,{...old,look:'manor',floors:4,high:5,wall:0xb98d5f,trim:0xa67c50,bay:4.2,frac:.3,sill:1.2,head:3.6,shops:false,top:1.6,order:[.14,.86,4,9.6,18.6,.62,.35]}], // the old Reserve Bank
 [27,-1,{...plain,floors:16,high:3.3,wall:0xd9d0ba,trim:0xd0c6ae,bay:2.9,frac:.46,sill:.8,head:2.4,kind:4,fins:0xdfd7c3,board:0xcfc6b2,slab:0xd9d1bf,cover:1,shops:['Best Price Shop','Office Suites']}],
 [64,-1,{...plain,floors:12,high:3.4,wall:0xb4ab9b,trim:0xaaa090,bay:2.7,frac:.62,sill:.7,head:2.7,kind:4,fins:0xbdb4a4,board:0xc7bfae,slab:0xcfc8b8,cover:1,shops:['Phone Fix','Constitution House','Best Price Shop','Fast Food','Superette']}],
 [96,-1,{...glassy,floors:13,high:3.4,wall:0x6f8494,trim:0x8d9ba3,bay:1.6,fins:0x9aa7ae,board:0xd9c23a,slab:0xd6c04a,cover:1,shops:['Pep Cell','Gold Exchange','Fast Food']}],
 [122,-1,{...old,look:'manor',floors:7,high:3.8,wall:0xd3ccbf,trim:0xe9e4d8,bay:3.2,frac:.44,stoep:deck(0x35373a,{rail:'bars',paint:0xe4dfd0,cap:0xe4dfd0,slab:0xd9d3c4}),board:0x2b3f86,shops:['Westminster House','Cash Crusaders']}],
 [131,-1,{...old,look:'manor',floors:7,high:3.8,wall:0xdfdad0,trim:0xf0ece2,bay:2.4,frac:.6,sill:.4,head:3.2,stoep:deck(0x35373a,{rail:'bars',paint:0xe4dfd0,cap:0xe4dfd0,slab:0xd9d3c4}),board:0x2f3336,shops:['Fast Food','Bank']}],
 [154,-1,{...old,look:'manor',floors:5,high:5,wall:0xb1aba2,trim:0xbdb7ad,bay:4.6,frac:.4,sill:.9,head:3.9,shops:false,top:1.5,order:[.24,.76,6,9.8,19.6,.62,.4],crown:[[.5,14,1.6,'step']]}], // the First National Bank of 1913
 [214,-1,{cut:[[150,199,{...old,look:'manor',floors:6,high:4,wall:0xdcd4c4,trim:0xeae3d5,bay:3.3,frac:.42,sill:.5,head:3.2,stoep:deck(0x5a6a74,{column:'slim',rail:'bars',paint:0x34383c,slab:0xcfc8ba}),board:0x2c2e30,shops:['Fast Food','Gold Exchange'],crown:[[.5,7,1.6,'round']]}],
  [199,229,{...plain,look:'deco',floors:8,high:3.7,wall:0xe3dfd6,trim:0xeeebe3,bay:2.9,frac:.62,sill:.7,head:3,kind:4,fins:0xf0ede5,board:0xe9e7e1,slab:0x26282a,cover:1,shops:['Sportswear','Shoe City','Clothing Hall']}],
  [229,262,{...plain,look:'deco',floors:8,high:3.7,wall:0xd6cfc1,trim:0xe3ddd0,bay:2.7,frac:.6,sill:.7,head:3,kind:4,fins:0xe1dbcd,board:0x2a2c2f,slab:0x2a2c2f,cover:1,shops:['Sports Scene','Legit']}]]}],
 [263,-1,{...plain,floors:10,high:3.5,wall:0xb29b81,trim:0xbba58b,bay:2.2,frac:.46,sill:.6,head:2.7,kind:1,dark:1,fins:0xbca68c,board:0x232426,slab:0xd4cec2,cover:1,shops:['Markham']}],
 [282,-1,{...plain,floors:10,high:3.6,wall:0xaaa69d,trim:0xb7b3aa,bay:2.6,frac:.5,sill:.7,head:2.8,kind:4,dark:1,fins:0xb9b5ab,board:0x23272c,slab:0xc9c5bb,cover:1,shops:['Ackermans','Truworths','Identity']}],
 [298.5,-1,{...old,look:'manor',floors:5,high:3.6,wall:0xe6e2d8,trim:0xf4f1ea,bay:2.2,frac:.42,board:0x26282b,slab:0x26282b,cover:'posts',shops:['KFC'],crown:[[.5,5.4,4,'round']]}],
 [304,-1,{...plain,floors:6,high:3.5,wall:0xd4b27c,trim:0xe4cda2,bay:3,frac:.4,board:0xd0a044,slab:0xe2ddd0,cover:1,shops:['Fast Food']}],
 [310,-1,{...old,look:'manor',floors:5,high:3.7,wall:0xdcd0b8,trim:0xeee6d6,bay:2.6,frac:.42,stoep:deck(0x2b2d30,{column:'square',rail:'bars',slab:0xb5aa98}),board:0xe9e4da,shops:['Daily Delights'],crown:[[.5,5,1.5,'step']]}],
 [350,-1,{...late,floors:5,high:4.3,wall:0x8b7358,trim:0x99825f,kind:1,bay:3.6,frac:.13,sill:.1,head:4.2,ribs:0x8b7358,board:0x1c1c1c,slab:0xb9b1a3,cover:1,shops:['Woolworths','Woolworths','Clothing Hall','Woolworths Food']}]]
const HEAD=[
 [612,-1,{cut:[[590,609.5,{...old,look:'manor',floors:5,high:3.6,wall:0x9fb6cc,trim:0xf3f1ec,bay:2.2,frac:.46,board:0x3a3f46,slab:0x3b4046,cover:'posts',shops:['Barber Shop'],crown:[[.5,4.6,3,'round']],back:[13,{...plain,floors:10,wall:0xdcdad4,bay:3,frac:.5,shops:false}]}],
  [609.5,613.5,{...glassy,floors:4,high:3.6,wall:0x4e5b63,trim:0x59666e,bay:1.4,board:0x2c3034,slab:0x3b4046,cover:'posts',shops:['Barber Shop'],back:[13,{...plain,floors:10,wall:0xdcdad4,bay:3,frac:.5,shops:false}]}],
  [613.5,622,{...old,look:'manor',floors:4,high:3.9,wall:0xb9803e,trim:0xd29d55,bay:2.3,frac:.42,stoep:deck(0xc48d49,{column:'square',rail:'balusters',slab:0xc48d49}),board:0x5b3d22,shops:['Antiques'],crown:[[.5,6.4,3.2,'round']],back:[13,{...plain,floors:10,wall:0xdcdad4,bay:3,frac:.5,shops:false}]}],
  [622,630,{...glassy,floors:4,high:3.7,wall:0x3c3f4a,trim:0x5a5870,bay:1.8,stoep:deck(0x3b4046,{column:'slim',rail:'bars',slab:0x6b6f74}),board:0x2c3034,shops:['The Laundry'],back:[13,{...plain,floors:10,wall:0xdcdad4,bay:3,frac:.5,shops:false}]}],
  [630,638,{...old,look:'manor',floors:4,high:3.8,wall:0x7a94b5,trim:0xf3f1ec,bay:2.3,frac:.56,stoep:deck(0x3f7f78,{column:'slim',rail:'balusters',paint:0xf0eee8,slab:0x3f7f78}),board:0xd8a9b8,shops:['Hair Studio'],crown:[[.5,7,4.2,'point']],back:[13,{...plain,floors:10,wall:0xdcdad4,bay:3,frac:.5,shops:false}]}],
  [638,655.5,{...plain,floors:11,high:3.2,wall:0xa59d92,trim:0xb3aba0,bay:3,frac:.72,sill:.9,head:2.4,dark:1,board:0x3a2d3a,slab:0x35373a,cover:1,shops:['Blessing Beauty','Hair Studio','Phone Fix']}],
  [655.5,700,{...plain,floors:10,high:3.2,wall:0x9a5236,brick:true,trim:0xe8e5de,bay:3.1,frac:.4,sill:.9,head:2.4,dark:1,stoep:deck(0x5a5f63,{column:false,rail:'solid',paint:0x4a5358,floors:2,roof:0xe6e3dc,deep:2.2}),board:0xe3dccb,shops:['The Piazza','Superette','Charity Shop']}]]}],
 [565,-1,{...late,floors:3,high:5.2,wall:0x8e8a82,trim:0x7f7b74,kind:3,bay:6,frac:.5,sill:.4,head:3.4,ribs:0x9a968e,board:0xdedbd3,slab:0x6f6b65,cover:1,shops:['Shoe City','Mimi Q','Clothing Hall','Cartwrights Corner','Supermarket'],
  over:[3399,872,24,30,24,{...late,high:3.3,wall:0x8a7f73,trim:0x7c7267,kind:1,bay:2.2,frac:.56,sill:.7,head:2.6,dark:1,fins:0x8a7f73,shops:false}]}],
 [497,-1,{...old,look:'manor',floors:5,high:4.7,wall:0xd6c496,trim:0xe3d5ad,bay:3.6,frac:.4,sill:.8,head:3.6,shops:false,top:1.5,wallAt:15.9,portico:[.5,14,4,1.4,10.6,.75,'Standard Bank'],dome:[.5,4.2,4.4,0xe0d2a8,0x6c6a74]}],
 [445,-1,{...plain,look:'deco',floors:12,high:3.6,wall:0xddd9ce,trim:0x2c3036,bay:2.6,frac:.44,sill:.5,head:3,kind:4,fins:0xe9e5db,bands:[1.62,2.55],board:0x26292d,slab:0x2c3036,cover:1,shops:['Nando\'s','Old Mutual','Eleven Adderley','Offices',"McDonald's",'Fast Food'],back:[24,{...plain,floors:18,wall:0xd8d4c9,bay:2.8,frac:.44,shops:false}]}],
 [372,-1,{...glassy,floors:3,high:5.4,wall:0xc9ced0,trim:0x7d858a,bay:2.2,frac:.93,sill:.1,head:5.2,top:3.4,board:0xe0a73c,slab:0xe9eaea,cover:1,shops:['Golden Acre','Enter Here'],
  over:[3568,756,24,34,29,{...plain,high:3.4,wall:0xc7bda9,trim:0xc7bda9,kind:1,bay:2,frac:.5,sill:.2,head:3.2,dark:1,ribs:0xc7bda9,shops:false}]}]]
// St George's Mall from Wale Street to Strand Street. Most houses on its right are those of Adderley Street.
const MALL=[
 [12,-1,{...plain,look:'deco',floors:11,high:3.7,wall:0xdcd6c6,trim:0xe8e3d5,bay:3.4,frac:.4,sill:.8,head:2.8,kind:4,board:0xb58c5f,slab:0xcdb48c,cover:1,shops:['Mandela Rhodes Place','Coffee Bar']}],
 [28,-1,{...plain,look:'deco',floors:12,high:3.7,wall:0xdcd6c6,trim:0xe8e3d5,bay:3.4,frac:.4,sill:.8,head:2.8,kind:4,board:0xb58c5f,slab:0xcdb48c,cover:1,shops:['Mandela Rhodes Place']}],
 [52,-1,{...plain,look:'deco',floors:12,high:3.7,wall:0xdcd6c6,trim:0xe8e3d5,bay:3.4,frac:.4,sill:.8,head:2.8,kind:4,board:0xb58c5f,slab:0xcdb48c,cover:1,shops:['Mandela Rhodes Place','Wine Bar','Coffee Bar']}],
 [95,-1,{...old,look:'manor',floors:5,high:4.2,wall:0xe9e4d6,trim:0xb9a689,bay:4.2,frac:.6,sill:.5,head:3.6,kind:4,fins:0x8b4a36,board:0x4a4f4c,shops:["Food Lover's Market",'Royale Coffee Co','African Crafts','Newspaper House']}],
 [120,-1,{...plain,floors:15,high:3.3,wall:0xd6d0c4,trim:0xc9c3b6,bay:2.8,frac:.5,board:0x3a4a44,slab:0xcfc9bc,cover:1,shops:['Curios','Fast Food']}],
 [136,-1,{...plain,floors:8,high:3.4,wall:0xe3ddd0,trim:0xefe9dc,bay:2.9,frac:.46,kind:4,board:0x6a3a2c,slab:0xd9d3c6,cover:1,shops:['Coffee Bar','Jewellers']}],
 [178,-1,{...plain,look:'deco',floors:10,high:3.6,wall:0xe6e2d8,trim:0xf1eee6,bay:3.3,frac:.5,sill:.6,head:2.9,kind:4,board:0xe0dcd1,slab:0xe9e5db,cover:'posts',shops:['African Crafts','Curios','Coffee Bar']}],
 [218,-1,{...old,look:'manor',floors:6,high:3.9,wall:0xeae6da,trim:0xf5f2ea,bay:3.1,frac:.4,sill:.8,head:3,board:0x3f8f7a,shops:['Green Super Market'],roof:0x9a5a3f,crown:[[.5,5,2.6,'step']]}],
 [240,-1,{...late,floors:13,high:3.4,wall:0x8d7f7e,trim:0x7d6f70,bay:3.4,frac:.5,sill:.8,head:2.6,kind:4,ribs:0x978988,board:0x2c4a3c,slab:0xa5b6ba,cover:1,shops:['Coffee Bar','Office Suites','Sushi Bar','Bank']}],
 [262,-1,{...old,look:'manor',floors:4,high:4.6,wall:0xe4e1d9,trim:0xf0ede6,bay:3.4,frac:.44,sill:.7,head:3.8,shops:false,top:1.4,order:[.1,.9,4,5.2,14.4,.45,.25]}],
 [274,-1,{...glassy,floors:8,wall:0x5a7086,trim:0x8fa1ae,bay:1.7,board:0x2b3036,slab:0x9aa6ad,cover:1,shops:['Bank']}],
 [316,-1,{...late,floors:7,high:3.7,wall:0xa3a29c,trim:0x94938d,kind:1,bay:1.8,frac:.34,sill:.2,head:3.6,ribs:0xadaca5,board:0x26282a,slab:0x83827d,cover:1,shops:['Bank','Office Suites']}],
 [340,-1,{...old,look:'manor',floors:4,high:4.1,wall:0xb5aea1,trim:0xc6bfb2,bay:3.1,frac:.42,board:0x35393c,shops:['Coffee Bar','Curios']}],
 [380,-1,{...glassy,floors:32,high:3.2,wall:0xdfe2e2,trim:0xdfe2e2,bay:3.2,frac:.8,sill:.8,head:2.6,board:0x2f4a6a,slab:0xdfe2e2,cover:1,shops:['Cape Sun Hotel','Coffee Bar']}],
 // the right-hand side, where Adderley Street has not dressed them
 [16,1,{...old,look:'manor',floors:6,high:4.2,wall:0xb8b2a4,trim:0xc5bfb1,bay:3.6,frac:.36,sill:.8,head:3.2,shops:false,top:1.4,crown:[[.5,8,1.8,'round']]}], // the old bank that is the Taj hotel now
 [38,1,{...glassy,floors:13,wall:0xd5dcdc,trim:0xe6eaea,bay:2.6,frac:.6,sill:.7,head:2.6,board:0x9aa39a,slab:0xe2e6e6,cover:1,shops:['Mint','Coffee Bar']}],
 [61,1,{...old,look:'manor',floors:3,high:4,wall:0xd9cdb6,trim:0xe9e0cc,stoep:deck(0x35393c,{column:false,rail:'bars',deep:1.2}),board:0x4a4038,shops:['Bistro','Wine Bar']}],
 [94,1,{...plain,floors:9,high:3.3,wall:0xe9e7e0,trim:0xf3f1ea,bay:2.7,frac:.52,sill:.8,head:2.4,dark:1,board:0xb3202a,slab:0xe9e7e0,cover:1,shops:['Wimpy','Wimpy','Coffee Bar']}],
 [127,1,{...plain,floors:14,high:3.3,wall:0xc3b9a6,trim:0xb7ad9a,bay:2.9,frac:.5,board:0x2f4a3c,slab:0xc9c0ae,cover:1,shops:['Curios','Fast Food','Pharmacy']}],
 [168,1,{...old,look:'manor',floors:8,high:4.1,wall:0xddd3bd,trim:0xeae1cd,bay:4,frac:.46,sill:.7,head:3.4,board:0x3d3a34,shops:['The Old Bank','Coffee Bar']}],
 [194,1,{...plain,floors:9,high:3.6,wall:0xd4ccbc,trim:0xe3dccd,bay:2.9,frac:.46,kind:4,board:0x23405c,slab:0xd6cfc0,cover:1,shops:['Curios','Jewellers']}],
 [340,1,{...plain,floors:9,high:3.4,wall:0xe4e4e0,trim:0x4a5866,bay:2.6,frac:.62,ribs:0x55636f,board:0xd9dad8,slab:0xe9e9e6,cover:1,shops:['College','Bookshop']}]]

// Loop Street, counted from Buitensingel: from above Wale Street to below Strand Street
const LOOP=[
 // the left-hand side of someone who walks towards the harbour
 [605,-1,{...old,floors:2,high:4.2,wall:0xa3262b,trim:0xefe6d8,frac:.4,stoep:iron(0xe9e2d4,{lower:0x1f1c1c}),board:0x241c1b,shops:['Sports Bar','Big Screens']}],
 [621,-1,{...late,floors:2,high:4,wall:0x7f8a80,trim:0xb5bbb4,kind:3,frac:.9,board:0x3f8a4a,shops:['Superette']}],
 [638,-1,{...plain,look:'deco',floors:8,high:3.4,wall:0xe9e8e4,trim:0xf4f3ef,bay:2.9,frac:.42,board:0x2b2d30,slab:0xd9d7d0,cover:1,shops:['Coffee Bar','Printing & Copy']}],
 [653,-1,{...old,look:'manor',floors:4,high:3.8,wall:0x9b9a98,trim:0xefeeea,bay:3.4,frac:.4,crown:[[.5,5,2,'round']],shops:false}],
 [704,-1,{...late,floors:11,high:3.5,wall:0xd9b98a,trim:0x4fb3b8,kind:3,bay:3,frac:.94,sill:.6,head:3,fins:0x4fb3b8,board:0x2467a8,slab:0xd6d8d8,cover:1,shops:false,back:[30,{...late,floors:8,high:3.6,wall:0x3f4246,trim:0x2c2e31,bay:3.2,frac:.86,kind:3,fins:0x2c2e31,also:'Bree Street',board:0xe0d5bd,slab:0xe6dcc6,cover:1,shops:['Showroom']}]}], // the province's tall offices, and City Park behind them
 [753,-1,{...old,floors:4,high:3.9,wall:0xd9ccb2,trim:0xefe6d2,bay:3.1,frac:.4,board:0xe8e3d8,slab:0x9b2140,cover:1,shops:['Poke','Studio House']}],
 [771,-1,{...old,floors:3,high:3.6,wall:0x6f6552,trim:0xf0ece0,bay:3,frac:.5,kind:4,shops:false,crown:[[.5,10,3.2,'point']]}],
 [788,-1,{...plain,look:'deco',floors:8,wall:0xcf7a55,trim:0xe7c9ae,bay:2.7,frac:.46,board:0x8d3a2c,slab:0x7a3026,cover:1,shops:['Kitchen & Bar','Coffee Bar']}],
 [814,-1,{...late,floors:7,high:3.4,wall:0x1f4d4a,trim:0x2f6a64,bay:1.7,frac:.7,sill:.2,head:3,fins:0x1b4643,board:0x16312f,slab:0x2a655f,cover:1,shops:['All Day Hope']}],
 [831,-1,{...plain,floors:4,high:3.5,wall:0xdedfdd,bay:2.8,frac:.66,board:0x55585c,shops:['Office Suites']}],
 [847,-1,{...old,floors:2,high:4.4,wall:0xb99a4e,trim:0xf0e9d6,frac:.36,shops:false}],
 [863,-1,{...old,floors:2,high:4.3,wall:0x7a2036,trim:0xf0ebe2,board:0x64182b,shops:['Bistro','Wine Bar'],crown:[[.85,6,2.4,'point']]}],
 [892,-1,{...old,floors:2,high:4.4,wall:0xc4714f,trim:0xe3c3a8,stoep:deck(0x3a2d2a,{column:'slim',rail:'bars'}),board:0x20362f,shops:['Art Gallery']}],
 [913,-1,{...old,look:'deco',floors:4,high:3.7,wall:0xa49a88,trim:0x857b6b,bay:3.6,frac:.6,kind:4,board:0xb3282d,shops:['Motor Repairs','Car Service'],back:[34,{...old,floors:2,high:4.4,wall:0xc4b48c,trim:0xa8986f,bay:4.4,frac:.5,kind:4,also:'Bree Street',board:0x8a7a55,shops:['Motor Repairs']}]}],
 [934,-1,{...old,floors:6,high:3.5,wall:0xaaa79f,trim:0xc9c6bd,bay:3,frac:.52,board:0x3b3d40,shops:['Office Suites'],crown:[[.75,7,3,'point']]}],
 [966,-1,{...late,look:'deco',floors:5,high:3.7,wall:0xd9cdb6,trim:0xe6dcc8,kind:3,bay:4,frac:.94,sill:1.1,head:2.8,board:0xe4e5e5,shops:['Car Dealer','Car Service']}],
 [982,-1,{...plain,floors:5,wall:0xb3b4b2,shops:false}],
 [994,-1,{...late,floors:11,high:3.3,wall:0xe3e2de,trim:0x4a4c4e,kind:4,bay:1.4,frac:.7,sill:.3,head:2.9,board:0x1f7f86,slab:0xe9e6de,cover:1,shops:['Bank']}],
 [1055,-1,{...late,floors:9,high:3.5,wall:0x3a3b3e,trim:0x3a3b3e,kind:3,bay:3,frac:.96,sill:1.3,head:2.7,board:0x25262a,shops:['Shared Offices','Coffee Bar']}],
 [1089,-1,{...old,floors:2,high:4.1,wall:0xf0efeb,trim:0x2f2c29,bay:3.2,frac:.42,shops:false}],
 [1164,-1,{...old,floors:2,high:4.6,wall:0xc9c5cb,trim:0xe3e0e3,stoep:deck(0xb7b3ba,{column:'round',floors:2,rail:'solid'}),board:0x2d2a2c,shops:['Sports Bar','Restaurant']}],
 // and the right-hand side
 [606,1,{...old,floors:2,high:4.2,wall:0xe4e2dc,board:0x3c3e40,shops:['Superette']}],
 [635,1,{...late,floors:15,high:3.2,wall:0x7d4a38,trim:0x26282b,bay:2.6,frac:.5,kind:1,board:0x26282b,shops:['Office Suites']}],
 [646,1,{...late,floors:4,high:3.6,wall:0x2a2c31,trim:0x3a3d43,bay:3.4,frac:.7,board:0x8d9488,shops:['Night Club']}],
 [656,1,{...old,floors:2,high:4.6,wall:0xc67f6a,trim:0xf5f0ea,bay:3,frac:.42,shops:false}],
 [680,1,{...late,floors:2,high:4,wall:0xe6e6e3,trim:0xf2f2f0,kind:3,bay:3.4,frac:.8,board:0x2a2c2e,shops:['Coffee Bar']}],
 [691,1,{...old,floors:3,high:3.8,wall:0xe9e7e1,board:0x2b2d30,shops:['Phone Fix']}],
 [709,1,{...old,floors:2,high:4.4,wall:0x8fb2d9,trim:0xe9eef4,frac:.36,board:0xb5232b,shops:['Phone Fix','Superette']}],
 [726,1,{...old,floors:3,high:3.6,wall:0xd9d9d8,trim:0x4a4d52,bay:2.8,frac:.36,board:0x3b3d42,shops:['Bistro'],crown:[[.5,16,3.4,'point']]}],
 [754,1,{...late,floors:15,high:3.1,wall:0x35507d,trim:0x46638f,kind:3,bay:2.2,frac:.94,sill:.2,head:2.9,brick:false,board:0x3a3b3d,slab:0xe9e4d6,cover:1,shops:['Restaurant','Coffee Bar']}],
 [780,1,{...plain,look:'deco',floors:10,wall:0xeeece6,trim:0xf5f3ee,bay:3.6,frac:.24,board:0x3a3834,slab:0x8b8375,cover:1,shops:['Kitchen & Bar','Tapas','Coffee Bar']}],
 [814,1,{...old,floors:2,high:4.4,wall:0xd6ba84,trim:0x8a3a28,frac:.36,board:0x8a3a28,shops:['Cadiz Taverna','Take Aways']}],
 [823,1,{...old,floors:3,wall:0xc58a8e,trim:0xe3c4c2,board:0x5f8fb5,shops:['Mother City Barbers']}],
 [833,1,{...old,floors:4,high:3.5,wall:0x3a3d42,trim:0x5a5e64,bay:2.6,frac:.5,board:0x1f2123,slab:0x1f2123,cover:1,shops:['Restaurant','Wine Bar']}],
 [846,1,{...plain,floors:11,wall:0xe9e9e6,bay:2.4,frac:.6,board:0x2b2d30,slab:0xdcdad3,cover:1,shops:['Office Suites']}],
 [857,1,{...old,look:'manor',floors:2,high:5,wall:0xf0efeb,trim:0xf8f7f3,bay:4,frac:.56,board:0x1c1d1f,slab:0x1c1d1f,cover:1,shops:['Ebony'],crown:[[.5,7,2.6,'round']]}],
 [867,1,{...late,floors:2,high:4.1,wall:0xeeedea,trim:0xeeedea,bay:3.4,frac:.6,board:0x2b2421,slab:0x4a352c,cover:1,shops:['Coffee Bar']}],
 [892,1,{...old,floors:4,high:3.8,wall:0x8fa364,trim:0xe9e2c4,bay:2.8,frac:.38,board:0x3a4530,shops:['Curios','Cafe on Long'],crown:[[.5,6,3,'round']]}],
 [914,1,{...plain,floors:5,wall:0xe9ebee,trim:0x3f63a0,bay:2.7,frac:.46,board:0x26282b,slab:0x2f3134,cover:1,shops:['Coffee Bar','Merchant Place']}],
 [935,1,{...plain,look:'deco',floors:7,wall:0xe9e8e3,bay:3,frac:.4,board:0x8e2f5a,slab:0xdedcd5,cover:1,shops:['Hotel']}],
 [966,1,{...old,look:'deco',floors:5,high:4,wall:0xd2c5b0,trim:0xe4dac8,bay:4.2,frac:.7,kind:4,board:0x2f4a42,shops:['Car Service','Car Service']}],
 [981,1,{...old,floors:5,high:3.9,wall:0x9a9e9c,trim:0xc6c9c6,frac:.6,kind:4,board:0x2f4a42,shops:['Car Service'],crown:[[.5,7,3,'round']]}],
 [995,1,{...old,look:'deco',floors:4,high:4.2,wall:0xd8ccb6,trim:0xe9e0cf,bay:4,frac:.62,kind:4,board:0x3b3a37,shops:['Design Studio']}],
 [1053,1,{...late,floors:18,high:3,wall:0xe4e4e4,trim:0x8d9298,kind:3,bay:2.8,frac:.9,sill:.9,head:2.7,board:0x1e1f21,slab:0x232426,cover:1,shops:['Grand Hotel','Fast Food','Coffee Bar']}],
 [1144,1,{...old,floors:3,high:4,wall:0xb9b3bd,trim:0xe9e5ea,stoep:iron(0xe9e6e0,{floors:1}),board:0x2b2d30,shops:['Night Club']}],
 [1158,1,{...old,floors:3,high:4,wall:0xc3bdc6,trim:0xefecef,stoep:iron(0xe9e6e0,{floors:1}),board:0x2b2d30,shops:['Kitchen & Bar'],crown:[[.5,6,2.4,'round']]}],
 [1171,1,{...old,floors:3,high:4,wall:0xe6e1d4,trim:0xf4f1e8,stoep:iron(0xe9e6e0,{floors:1}),board:0x3c4a3a,shops:['Restaurant'],dome:[.9,1.6,2.6,0xe6e1d4,0x6a6f72]}],
]
// Bree Street has a carriageway each way with an island between them. First the one that leads inland, counted from the
// Foreshore: the buildings on its left, from Riebeek Street to Buitensingel
const BREE=[
 [343,-1,{...old,floors:3,high:4,wall:0xe9e8e3,bay:3.4,shops:false}],
 [360,-1,{...old,floors:3,high:4.1,wall:0xefeeea,trim:0xf7f6f2,bay:3.2,frac:.36,board:0x2b2d30,slab:0x2b2d30,cover:1,shops:['Villa 47','Emporio']}],
 [456,-1,{...late,look:'deco',floors:6,high:3.8,wall:0xbdb6a6,trim:0xc9c3b5,kind:3,bay:3.2,frac:.78,sill:1,head:3,board:0x2a2d33,slab:0x3d434c,cover:1,shops:['Car Hire','Coffee Bar']}],
 [498,-1,{...old,floors:2,high:4.2,wall:0xb9b3a2,trim:0xa9a392,bay:4,shops:false}],
 [514,-1,{...old,floors:2,high:4.2,wall:0xb4b2a4,trim:0xa5a294,bay:4,shops:false}],
 [528,-1,{...old,floors:2,high:4.4,wall:0xc4b48c,trim:0xa8986f,bay:4.4,frac:.5,kind:4,board:0x8a7a55,shops:['Motor Repairs']}],
 [536,-1,{...old,floors:2,high:4.4,wall:0xc4b48c,trim:0xa8986f,bay:4.4,frac:.5,kind:4,shops:false}],
 [546,-1,{...old,look:'manor',floors:2,high:4.5,wall:0xefeeea,trim:0xf7f6f2,bay:3,frac:.4,shops:false}],
 [572,-1,{...old,floors:2,high:4.4,wall:0x2f4a66,trim:0xe9ebee,bay:3,frac:.46,board:0x22384f,shops:['Design Studio','Coffee Bar']}],
 [588,-1,{...old,look:'manor',floors:2,high:4.6,wall:0xedece8,trim:0xf7f6f2,bay:3.2,frac:.42,board:0xedece8,slab:0xd8cba8,cover:1,shops:['herringbone']}],
 [604,-1,{...old,floors:2,high:4.4,wall:0xe3dcc8,trim:0xefeae0,bay:2.6,frac:.4,board:0x232f3d,slab:0xa8232f,cover:1,shops:['Bistro','Wine Bar']}],
 [620,-1,{...old,floors:2,high:4.4,wall:0xe9e8e4,trim:0x2c2f33,bay:2.6,frac:.42,board:0x2c2f33,shops:['Restaurant']}],
 [648,-1,{...old,floors:3,high:4,wall:0x46554b,trim:0x2f3a33,bay:3,frac:.44,board:0x5a2338,slab:0xded6bd,cover:1,shops:['Rub & Vine','The Blue Room']}],
 [661,-1,{...old,look:'manor',floors:3,high:4,wall:0xc4543a,trim:0xb14a33,bay:3.4,frac:.36,board:0x2b3b4a,shops:['Culture']}],
 [668,-1,{...old,look:'manor',floors:3,high:4,wall:0xc4543a,trim:0xb14a33,bay:3.4,frac:.36,board:0x2b3b4a,shops:['Burger & Lobster']}],
 [681,-1,{...late,floors:4,high:3.6,wall:0x3b3e43,trim:0x4b4f55,kind:3,bay:3,frac:.8,board:0x26282b,slab:0x26282b,cover:1,shops:['City Park','Kitchen & Bar']}],
 [790,-1,{...old,look:'manor',floors:2,high:4.6,wall:0xc79a5e,trim:0xefeae0,bay:3.4,frac:.42,shops:false}],
 [822,-1,{...old,floors:2,high:4.4,wall:0xecebe6,bay:3,frac:.42,board:0x2b2d30,slab:0xd6c08a,cover:1,shops:['Deli','Bakery','Coffee Bar']}],
 [896,-1,{...late,floors:9,high:3.2,wall:0xc9cbcc,trim:0xb3b6b8,kind:3,bay:3.2,frac:.96,sill:1.3,head:2.5,shops:false}], // the parking garage at Wale Street
 [957,-1,{...old,floors:3,high:4.2,wall:0xd9caa0,trim:0xc4b58a,bay:3.6,frac:.6,kind:4,board:0x6f9a8c,shops:['Motor Repairs']}],
 [973,-1,{...old,floors:2,high:4.2,wall:0xb58a5c,trim:0x8f6a44,bay:3.4,frac:.6,board:0x3a3f45,slab:0x8f9498,cover:1,shops:['Art Gallery','Studio House']}],
 [989,-1,{...plain,look:'deco',floors:5,high:3.4,wall:0x8a7560,trim:0xb98a55,bay:3,frac:.6,board:0x2b2d30,shops:['Office Suites']}],
 [1021,-1,{...old,look:'manor',floors:1,high:4.8,wall:0xf0ece6,trim:0xf7f5f0,stoep:deck(0xf4f1ea,{floors:1,rail:false,slab:0xb4523a}),shops:false,crown:[[.5,8,1.6,'round']]}],
 [1032,-1,{...late,floors:2,high:4,wall:0x85898d,trim:0x6b6f73,kind:3,bay:3.4,frac:.7,board:0x2b2d30,shops:['Studio House']}],
 [1042,-1,{...late,floors:2,high:4,wall:0x9a9d9f,trim:0x7c7f82,kind:3,bay:3.4,frac:.7,board:0x3a3d41,shops:['Design Studio']}],
 [1053,-1,{...plain,floors:3,high:3.6,wall:0xe6e5e1,bay:2.8,frac:.5,board:0x2b2d30,shops:['Coffee Bar']}],
 [1064,-1,{...late,floors:3,high:3.6,wall:0x6f7478,trim:0x55595d,bay:2.8,frac:.6,board:0x2b2d30,shops:['Restaurant']}],
 [1075,-1,{...plain,floors:4,high:3.4,wall:0xdddcd7,bay:2.8,frac:.5,board:0x3a3d41,shops:['Office Suites']}],
]
// and the one that leads to the harbour, counted from Buitensingel's end, again with the buildings on its left
const BREEBACK=[
 [75,-1,{...plain,look:'deco',floors:3,high:3.9,wall:0xf0efec,trim:0xf7f6f3,bay:3.6,frac:.6,board:0x2b2d30,shops:['The List']}],
 [120,-1,{...late,floors:4,high:4,wall:0xe9ebee,trim:0x3d5a78,kind:3,bay:4.4,frac:.8,sill:.9,head:2.9,shops:false}],
 [150,-1,{...late,floors:5,high:4,wall:0xe9ebee,trim:0x3d5a78,kind:3,bay:4.4,frac:.8,sill:.9,head:2.9,shops:false}],
 [280,-1,{...late,floors:13,high:3.1,wall:0x34363b,trim:0x2a2c30,bay:2.4,frac:.5,kind:4,fins:0x2a2c30,board:0xb5472f,slab:0xb5472f,cover:1,shops:['Office Suites','Parking Garage']}],
 [304,-1,{...plain,look:'deco',floors:7,high:3.2,wall:0x54585e,trim:0x3e4247,bay:2.7,frac:.46,board:0x1f2123,slab:0x1f2123,cover:1,shops:['Hotel','Coffee Bar']}],
 [350,-1,{...plain,floors:5,high:3.4,wall:0xe3e1da,bay:2.8,frac:.5,board:0x8f2f2f,slab:0x8f2f2f,cover:1,shops:['Restaurant']}],
 [370,-1,{...late,floors:7,high:3.3,wall:0xb5795c,trim:0xe9e4d6,bay:2.8,frac:.5,kind:1,brick:true,roof:0x7fa38a,board:0x2b2d30,slab:0x3a3d41,cover:1,shops:['Bistro','Wine Bar']}],
 [386,-1,{...late,floors:7,high:3.3,wall:0xb5795c,trim:0xe9e4d6,bay:2.8,frac:.5,kind:1,brick:true,roof:0x7fa38a,board:0x2b2d30,slab:0x3a3d41,cover:1,shops:['Heritage Hotel']}],
 [400,-1,{...plain,floors:6,high:3.4,wall:0xe9e7e0,bay:2.8,frac:.46,board:0x2b2d30,slab:0x3a3d41,cover:1,shops:['Restaurant']}],
 [462,-1,{...old,floors:2,high:4.4,wall:0xe3c27a,trim:0xefe6cf,bay:3.4,frac:.36,board:0xa8302a,slab:0xb03a34,cover:1,shops:['Restaurant','Take Aways']}],
 [514,-1,{...old,floors:1,high:5,wall:0xd6c69a,trim:0xefe6cf,bay:4,frac:.4,shops:false}],
 [560,-1,{...old,floors:2,high:4.6,wall:0xc9632f,trim:0xe9dcc0,bay:3,frac:.4,board:0x3a2a24,shops:['Kitchen & Bar']}],
 [576,-1,{...old,floors:2,high:4.6,wall:0xe0d2a8,trim:0xefe6cf,bay:3,frac:.4,board:0x7a3b2a,shops:['Restaurant']}],
 [588,-1,{...old,floors:2,high:4.4,wall:0xd5d8dc,trim:0xf0f1f2,bay:3,frac:.36,shops:false}],
 [596,-1,{...old,floors:2,high:4.4,wall:0xd5d8dc,trim:0xf0f1f2,bay:3,frac:.36,board:0x2b2d30,shops:['Coffee Bar']}],
 [610,-1,{...old,floors:3,high:4,wall:0xb33a3a,trim:0xefe9e2,bay:3,frac:.44,board:0x2b2d30,shops:['Hostel']}],
 [638,-1,{...late,floors:5,high:3.6,wall:0x3a3c40,trim:0x2b2d30,bay:3,frac:.5,board:0x1f2123,shops:['Wine Bar','Design Studio']}],
 [652,-1,{...old,floors:3,high:4,wall:0xe9b02f,trim:0xf0c14e,bay:2.8,frac:.36,shops:false,crown:[[.5,6.4,3,'point']]}],
 [659,-1,{...old,floors:3,high:4,wall:0xe9b02f,trim:0xf0c14e,bay:2.8,frac:.36,board:0x3a2f24,shops:['Kitchen & Bar'],crown:[[.5,6.4,3,'point']]}],
 [666,-1,{...old,floors:3,high:4,wall:0xe9b02f,trim:0xf0c14e,bay:2.8,frac:.36,shops:false,crown:[[.5,6.4,3,'point']]}],
 [680,-1,{...late,floors:11,high:3.3,wall:0x7fa0b4,trim:0xe0e1de,kind:3,bay:2.6,frac:.92,sill:1,head:3,fins:0xe0e1de,board:0x8f2f2f,shops:['Office Suites']}],
 [726,-1,{...late,floors:3,high:5,wall:0x6b5f5a,trim:0xc9ccc9,bay:5,frac:.7,board:0x26282b,slab:0xc9ccc9,cover:1,shops:['Health Club','Coffee Bar'],back:[12,{...late,floors:10,high:3.5,wall:0xc3cbca,trim:0x8fa6ab,kind:3,bay:3.4,frac:.6,shops:false}]}],
 [803,-1,{...old,floors:2,high:4.6,wall:0xd9c79c,trim:0xefe6cf,bay:4,frac:.4,shops:false,back:[9,{...late,floors:4,high:4,wall:0xe3e6e8,trim:0x6b7680,kind:3,bay:2.4,frac:.92,shops:false}]}],
 [838,-1,{...old,floors:2,high:4.4,wall:0xeceae3,bay:3.2,frac:.4,shops:false}],
]

// kerb: half the width of the road in life. The map has it narrower, because its outlines take the verandas in, and
// front: where the walls really stand behind them.
// fixed: the map has the road and the walls right, and only the brick pavement is laid. lane: the width that traffic
// gets where it is less than from kerb to kerb. nth: which of the rows with this name in city/bowl.js, the longest first.
const MALLNAME="Saint George's Mall"
const STREETS=[{name:'Long Street',parked:[372,1255],from:336,to:1262,kerb:5.3,front:8.7,rows:LONG},
 {name:'Adderley Street',nth:0,fixed:true,from:1,to:383,kerb:5,front:8,lane:7.4,brick:[-14,-5],rows:ADDERLEY},
 {name:'Adderley Street',nth:1,fixed:true,from:318,to:712,kerb:5,front:11,lane:7.4,brick:[-15,-5],rows:HEAD},
 {name:'Loop Street',fixed:true,parked:[596,1180],lines:[-1.25,1.25],from:590,to:1180,kerb:5,front:8.7,rows:LOOP},
 {name:'Bree Street',nth:1,fixed:true,parked:[428,1078],sides:[-1],from:425,to:1080,kerb:5,front:9.5,lane:7.4,brick:[-10.6,6.6],rows:BREE},
 {name:'Bree Street',nth:0,fixed:true,parked:[104,754],sides:[-1],from:102,to:757,kerb:5,front:9.5,lane:7.4,brick:[-10.6,6.6],rows:BREEBACK},
 {name:MALLNAME,nth:1,path:true,fixed:true,from:0,to:412,kerb:5,front:10,brick:[-12,12],rows:MALL}]

const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
// finds a street in the map and gives it what is needed to measure along it
function survey(st){
 let bowl=CITY.areas.find(a=>a.name==='bowl'),row=(st.path?bowl?.P:bowl?.R)?.filter(r=>r[0]===st.name).sort((a,b)=>b[2].length-a[2].length||b[2][0][1]-a[2][0][1])[st.nth||0];if(!row)return
 let P=row[2];st.row=row;st.was=row[1]/2
 st.spot=(s,d)=>{for(let i=1;;i++){let [x,z]=P[i-1],[u,v]=P[i],l=Math.hypot(u-x,v-z);if(s<=l||i===P.length-1)return [x+(s*(u-x)-d*(v-z))/l,z+(s*(v-z)+d*(u-x))/l];s-=l}}
 st.along=(x,z)=>{let best=[0,1e9],from=0;for(let i=1;i<P.length;i++){let [a,b]=P[i-1],[u,v]=P[i],l=Math.hypot(u-a,v-b),dx=(u-a)/l,dz=(v-b)/l,t=Math.max(0,Math.min(l,(x-a)*dx+(z-b)*dz)),X=x-a-t*dx,Z=z-b-t*dz,d=Math.hypot(X,Z);if(d<Math.abs(best[1]))best=[from+t,dx*Z-dz*X>0?d:-d];from+=l}return best}
 let xs=P.map(p=>p[0]),zs=P.map(p=>p[1]);st.box=[Math.min(...xs)-20,Math.min(...zs)-20,Math.max(...xs)+20,Math.max(...zs)+20]
 st.near=(x,z)=>x>st.box[0]&&z>st.box[1]&&x<st.box[2]&&z<st.box[3]
 return st}
for(let st of STREETS)if(survey(st)){
 // the road at its real width: only the stretch between from and to, so the row of the street is cut in three
 let P=st.row[2],cutAt=s=>{let f=0;for(let i=1;i<P.length;i++){let l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(f+l>s)return [i,st.spot(s,0)];f+=l}return [P.length,P.at(-1)]}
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
const BRICK=2,ROAD=0
function pave(st,data){
 let add=[],[D0,D1]=st.brick||[-10.6,10.6]
 data.ground.forEach((layer,k)=>{
  if(k===ROAD||k===BRICK)return
  let [v,index]=layer,keep=[],more=[]
  for(let i=0;i<index.length;i+=3){
   let t=[0,1,2].map(n=>[v[2*index[i+n]]/10,v[2*index[i+n]+1]/10]),xs=t.map(q=>q[0]),zs=t.map(q=>q[1]),near=Math.max(...xs)>st.box[0]&&Math.min(...xs)<st.box[2]&&Math.max(...zs)>st.box[1]&&Math.min(...zs)<st.box[3]
   let sd=near&&t.map(q=>st.along(...q)),d=sd&&sd.map(q=>q[1])
   if(!near||Math.min(...d)>D1||Math.max(...d)<D0||Math.max(...sd.map(q=>q[0]))<=st.from+1||Math.min(...sd.map(q=>q[0]))>=st.to-1){keep.push(index[i],index[i+1],index[i+2]);continue}
   let mid=slice(slice(t,(x,z)=>D1-st.along(x,z)[1]),(x,z)=>st.along(x,z)[1]-D0)
   more.push(slice(t,(x,z)=>st.along(x,z)[1]-D1),slice(t,(x,z)=>D0-st.along(x,z)[1]))
   for(let [way,s] of [[1,st.from+1],[-1,st.to-1]]){more.push(slice(mid,(x,z)=>way*(s-st.along(x,z)[0])));mid=slice(mid,(x,z)=>way*(st.along(x,z)[0]-s))}
   add.push(mid)}
  if(more.length)data.ground[k]=fan(v,keep,more)})
 if(add.length)data.ground[BRICK]=fan(data.ground[BRICK]?.[0]||[],data.ground[BRICK]?.[1]||[],add)}
function fan(v,index,list){v=[...v];index=[...index];for(let p of list){if(p.length<3)continue
 // two centimetres larger than cut, or hair-thin gaps show between the pieces
 let k=v.length/2,mx=p.reduce((n,q)=>n+q[0],0)/p.length,mz=p.reduce((n,q)=>n+q[1],0)/p.length;p=p.map(([x,z])=>{let l=Math.hypot(x-mx,z-mz)||1;return [x+(x-mx)/l*.02,z+(z-mz)/l*.02]});for(let q of p)v.push(q[0]*10,q[1]*10);for(let i=2;i<p.length;i++)index.push(k,k+i-1,k+i)}return [v,index]}

const inside=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const size=p=>Math.abs(p.reduce((n,[x,z],i)=>{let [u,v]=p[(i+1)%p.length];return n+x*v-u*z},0)/2)
// the part of an outline where fn is above zero
const slice=(p,fn)=>{let out=[],f=p.map(q=>fn(...q));p.forEach((q,i)=>{let k=(i+1)%p.length,a=f[i],b=f[k];if(a>=0)out.push(q);if(a*b<0){let t=a/(a-b);out.push([q[0]+t*(p[k][0]-q[0]),q[1]+t*(p[k][1]-q[1])])}});return out}

// ---------------------------------------------------------------- verandas, crowns and domes, drawn only close by
const LACE=23
const kerbAt=(st,s,d)=>typeof st.kerb==='function'?st.kerb(s,d):st.kerb // a street with a file of its own can be wider here than there
// One edge of a building, called by raise() in index.html. at: the edge. m: its floor, storey height, roof line and the
// height of the first floor.
function porch(st,side,front,e,m){
 let {x,z,l,nx,nz}=e,tx=nz,tz=-nx,[s,d]=st.along(x,z),[X,Z]=st.spot(s,0),len=Math.hypot(X-x,Z-z)||1
 if(e.joined&&!front.clear||l<3||d*side<0)return // the upper storeys behind a lower front part are joined to it
 let [X1,Z1]=st.spot(s+1,0),along=(X1-X)*nx+(Z1-Z)*nz,wing=front.turn&&along*front.turn[0]>.85 // the side of a corner house that faces the other street
 if(!wing&&((X-x)*nx+(Z-z)*nz)/len<.9)return
 let spare=Math.min(...[-.5,0,.5].map(k=>Math.abs(st.along(x+k*l*tx,z+k*l*tz)[1])))-kerbAt(st,s,d) // the pavement at its narrowest: a wall may stand askew to the street
 let trim=store('trim',x,z),rail=store('rail',x,z),L=l,flat=(col,a,y,h,w,out,deep,bottom=true)=>block(trim,x+a*tx+nx*(out+deep/2),z+a*tz+nz*(out+deep/2),y,h,w,deep,nx,nz,seen(col),13,0,bottom)
 if(!wing)for(let [at,w,h,shape,own] of front.crown||[])crown(trim,x+(at-.5)*l*tx,z+(at-.5)*l*tz,tx,tz,nx,nz,m.top+(front.top||0)-.05,Math.min(w,l),h,shape,own===undefined?front:{wall:own,trim:own})
 if(front.dome&&!wing){let [at,r,h,wall,cap]=front.dome,a=(at-.5)*l;dome(trim,x+a*tx-nx*r,z+a*tz-nz*r,m.top,r,h,wall,cap)}
 if(!wing&&l>9)grand(front,e,m,trim)
 if(!wing)extras(front,e,m,trim,at=>at>1?(at-s)*((X1-X)*tx+(Z1-Z)*tz):(at-.5)*l)
 if(!wing&&l>9&&front.arcade)arcade(front,e,m,Math.max(2,spare-.3))
 let v=front.stoep;if(!v)return
 // at a corner the front wing runs on over the corner
 if(front.turn&&!wing){let [way,by]=front.turn,k=way*((X1-X)*tx+(Z1-Z)*tz)>0?1:-1;l+=by-.2;x+=k*(by-.2)/2*tx;z+=k*(by-.2)/2*tz}
 let deep=wing?front.turn[1]-.2:v.deep||Math.max(1.4,Math.min(3.8,spare-.35))
 while(deep>.8&&!wing&&[-.5,-.25,0,.25,.5].some(k=>roadAt(x+k*l*tx+nx*deep,z+k*l*tz+nz*deep)[0]<.25))deep-=.1 // clear of the kerb of a street that crosses, too
 let up=m.ground+.02,above=v.floors===2?Math.min(m.fh-.35,3.3):0,n=Math.max(1,Math.round(l/(v.gap||3.7))),paint=(list,i)=>seen(Array.isArray(list)?list[Math.floor(i/(n+1)*list.length)]:list),post=paint(v.colour,0),slab=v.slab??front.trim??[v.colour].flat()[0]
 let round=v.column==='round',thick=v.column==='slim'?.13:round?.3:.36
 if(v.lean!==undefined)return cottage(v,e,m,deep,spare)
 // the deck and what hangs from its edge
 flat(slab,0,up-.24,.24,l-.02,.02,deep)
 let lace=(y,h,out,w=l-.1,a=0)=>panel(rail,x+a*tx+nx*out,z+a*tz+nz*out,y,y+h,w,nx,nz,post,NOWIN,[LACE,.3,0,0],h)
 if(v.rail==='lace'&&v.column==='slim')lace(up-.62,.38,deep-.06)
 let posts=(y0,y1,colour)=>{for(let i=0;i<=n;i++){let a=(i/n-.5)*(l-.36),out=deep-.2,px=x+a*tx+nx*out,pz=z+a*tz+nz*out,foot=y0??gnd(px,pz)-.1
  if(y0===undefined)furniture.push([px,pz,px,pz,thick/2,false]) // a car stops against it
  if(round)drum(trim,px,pz,foot,y1,thick/2,paint(colour,i));else block(trim,px,pz,foot,y1-foot,thick,thick,nx,nz,paint(colour,i),13,0,false)
  if(v.column!=='slim'&&y0===undefined){block(trim,px,pz,y1-.2,.2,thick*1.5,thick*1.5,nx,nz,paint(v.cap??colour,i),13);block(trim,px,pz,foot,.5,thick*1.4,thick*1.4,nx,nz,paint(v.cap??colour,i),13,0,false)}}}
 if(v.column&&deep>1.1)posts(undefined,up-.24,v.lower??v.colour) // a narrow one hangs from the wall
 if(v.arch){let [rise,band,col=slab]=v.arch,w=(l-.36)/n;for(let i=0;i<n;i++)arch(trim,(a,o,h)=>[x+a*tx+nx*o,h,z+a*tz+nz*o],[nx,nz],((i+.5)/n-.5)*(l-.36),w,w-thick,up-.24-band-rise,rise,up-.24,deep-.2+thick*.4,thick*.8,seen(col))}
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
// the veranda of a cottage: a lean-to on posts, with lace under its edge, and a railing that leaves the way to the door free
function cottage(v,{x,z,l,nx,nz,way},m,deep,spare){
 let tx=nz,tz=-nx,trim=store('trim',x,z),rail=store('rail',x,z),y=m.y0+(v.high||2.55),hi=y+(v.rise??Math.min(.9,deep*.34)),thick=v.thick||(v.column==='slim'?.1:.24),post=seen(v.colour),r=l/2+(v.wider||0),lean=[v.lean].flat(),bands=lean.length>1?Math.round(r*2/.52):1
 let P=(a,o,h)=>[x+a*tx+nx*o,h,z+a*tz+nz*o],k=(hi-y)/deep,q=Math.hypot(1,k),n=Math.max(2,Math.round(l/(v.gap||2.6))),out=deep-.12
 for(let i=0;i<bands;i++){let a=2*r*i/bands-r,b=a+2*r/bands;quad(trim,[P(a,.02,hi),P(a,deep+.15,y+.04),P(b,deep+.15,y+.04),P(b,.02,hi)],[nx*k/q,1/q,nz*k/q],seen(lean[i%lean.length]),[[a+r,0],[a+r,deep],[b+r,deep],[b+r,0]],NOWIN,[v.tiles?11:21,.3,0,0])}
 quad(trim,[P(-r,.02,hi-.06),P(r,.02,hi-.06),P(r,deep+.15,y-.02),P(-r,deep+.15,y-.02)],[0,-1,0],seen(0xc9c5ba),[[0,0],[2*r,0],[2*r,deep],[0,deep]],NOWIN,[13,.3,0,0])
 let [deepBeam,beam]=v.brow||[.16,v.edge??v.colour];block(trim,x+nx*out,z+nz*out,y-deepBeam,deepBeam,2*r-.04,v.brow?.22:.12,nx,nz,seen(beam),13)
 if(v.lace!==false)panel(rail,x+nx*out,z+nz*out,y-.48,y-.14,l-.1,nx,nz,seen(v.lace??v.colour),NOWIN,[LACE,.3,0,0],.34)
 for(let i=0;i<=n;i++){let a=(i/n-.5)*(l-.3),[px,,pz]=P(a,out,0),foot=gnd(px,pz)-.1
  if(round9(way,a))continue
  furniture.push([px,pz,px,pz,thick/2,false]);if(v.column==='round')drum(trim,px,pz,foot,y-.1,thick/2,post);else block(trim,px,pz,foot,y-.1-foot,thick,thick,nx,nz,post,13,0,false)
  if(v.rail&&i<n){let b=((i+.5)/n-.5)*(l-.3),w=(l-.3)/n-thick,[X,,Z]=P(b,out,0),g=Math.max(m.y0-.1,gnd(X,Z)+.05);if(way===undefined?i!==n>>1:Math.abs(b-way)>w/2+.5)panel(rail,X,Z,g,g+.95,w,nx,nz,seen(v.paint??v.colour),NOWIN,[v.rail==='bars'?17:LACE,.3,0,v.rail==='balusters'?1:0],.95)}}}
const round9=(way,a)=>way!==undefined&&Math.abs(a-way)<.75 // no post in front of the door
// bands, awnings and doors on a front, and what a street file draws there itself
function extras(front,e,m,trim,place){
 let {x,z,l,nx,nz}=e,tx=nz,tz=-nx,put=(a,o,y,h,w,d,col,type=13,under=true)=>block(trim,x+a*tx+nx*(o+d/2),z+a*tz+nz*(o+d/2),m.y0+y,h,w,d,nx,nz,seen(col),type,.3,under)
 for(let [y0,y1,out,col,type] of front.belt||[])put(0,.01,y0,y1-y0,l+.02,out,col,type)
 for(let [at,w,y,deep,col] of front.awnings||[]){
  let cloth=[col].flat(),bands=cloth.length>1?Math.round(w/.42)|1:1,a=(at-.5)*l,P=(b,o,h)=>[x+(a+b)*tx+o*nx,m.y0+h,z+(a+b)*tz+o*nz],fall=deep*.55,r=w/2,q=Math.hypot(1,.55),c=seen(cloth[0])
  for(let i=0;i<bands;i++){let u=-r+w*i/bands,v=u+w/bands;quad(trim,[P(u,.03,y),P(u,deep,y-fall),P(v,deep,y-fall),P(v,.03,y)],[nx*.55/q,1/q,nz*.55/q],seen(cloth[i%cloth.length]),[[0,0],[0,deep],[1,deep],[1,0]],NOWIN,[13,.3,0,0]);put(a+(u+v)/2,deep-.03,y-fall-.24,.25,v-u,.03,cloth[i%cloth.length])}
  quad(trim,[P(-r,.03,y-.02),P(r,.03,y-.02),P(r,deep,y-fall-.02),P(-r,deep,y-fall-.02)],[0,-1,0],c,[[0,0],[w,0],[w,deep],[0,deep]],NOWIN,[13,.3,0,0])
  for(let k of [-1,1]){let t=[P(k*r,.03,y),P(k*r,deep,y-fall),P(k*r,.03,y-fall)];if(k<0)t.reverse();quad(trim,t,[k*tx,0,k*tz],c,[[0,0],[deep,0],[0,fall]],NOWIN,[13,.3,0,0])}}
 for(let [at,y,w,h,col,look=0] of front.doors||[]){let a=(at-.5)*l,c=seen(front.trim??0xefeae0);panel(trim,x+a*tx+nx*.05,z+a*tz+nz*.05,m.y0+y,m.y0+y+h,w,nx,nz,seen(col),[.1,h>2.4?h-2.05:0,look,0],[24,.3,[c.r,c.g,c.b].reduce((s,v)=>s*12+Math.round(Math.sqrt(v)*11),0),0],h)}
 for(let [at,y,w,h,name,far=.12,board] of front.signs||[]){let a=place(at),k=signOf(name),[from,out]=Array.isArray(far)?far:[.01,far];if(w<l+.5&&Math.abs(a)<=l/2){put(a,from,y-h/2,h,w,out-from,board??signLook[k].board);shopSign(x+a*tx+nx*(out+.02),m.y0+y,z+a*tz+nz*(out+.02),w-.1,h-.06,nx,nz,k,board===undefined?null:[w-.02,h-.02,board])}}
 put.sheet=(a,o,y,h,w,col,kind='bars',turn=0)=>{let k=SHEETS[kind],u=turn?turn*tx:nx,v=turn?turn*tz:nz;panel(rail_(kind,x,z)??trim,x+a*tx+nx*o,z+a*tz+nz*o,m.y0+y,m.y0+y+h,w,u,v,seen(col),NOWIN,k,h)}
 put.face=(q,col,kind='plain')=>{let p=q.map(([a,o,y])=>[x+a*tx+nx*o,m.y0+y,z+a*tz+nz*o]),less=(a,b)=>a.map((v,i)=>v-b[i]),u=less(p[1],p[0]),v=less(p[2],p[0]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],g=Math.hypot(...n)||1,w=Math.hypot(...u),h=Math.hypot(...less(p[2],p[1])),uv=[[0,0],[w,0],[w,h],[0,h]].slice(0,p.length)
  for(let k of [1,-1])quad(trim,k>0?p:[...p].reverse(),n.map(v=>v*k/g),seen(col),k>0?uv:[...uv].reverse(),NOWIN,SHEETS[kind])}
 put.run=(line,y,h,t,col,kind)=>{for(let i=1;i<line.length;i++){let [a,o]=line[i-1],[b,q]=line[i],w=Math.hypot(b-a,q-o),u=(o-q)/w,v=(b-a)/w,X=x+(a+b)/2*tx+(o+q)/2*nx,Z=z+(a+b)/2*tz+(o+q)/2*nz,N=[u*tx+v*nx,u*tz+v*nz]
  if(kind)panel(rail_(kind,x,z)??trim,X,Z,m.y0+y,m.y0+y+h,w,...N,seen(col),NOWIN,SHEETS[kind],h);else block(trim,X,Z,m.y0+y,h,w+t*.5,t,...N,seen(col),13,.3)}}
 put.ground=(a,o)=>gnd(x+a*tx+nx*o,z+a*tz+nz*o)-m.y0
 put.solid=(a,o,r)=>{let X=x+a*tx+nx*o,Z=z+a*tz+nz*o;furniture.push([X,Z,X,Z,r,false])} // a post that stops whoever runs into it
 put.post=(a,o,y1,r,col)=>{let X=x+a*tx+nx*o,Z=z+a*tz+nz*o;drum(trim,X,Z,gnd(X,Z)-.1,m.y0+y1,r,seen(col));put.solid(a,o,r)} // a round one, from the pavement up
 if(front.balustrade&&l>1.5){let [y,h,col,kind='balusters']=front.balustrade,n=Math.max(1,Math.round(l/3.4)),w=(l-.36)/n;put(0,-.3,y,.14,l,.36,col)
  for(let i=0;i<=n;i++){put((i/n-.5)*(l-.36),-.3,y,h+.06,.36,.36,col);if(i<n)put.sheet(((i+.5)/n-.5)*(l-.36),-.12,y+.12,h-.2,w-.34,col,kind)}
  put(0,-.29,y+h-.1,.12,l,.34,col)}
 front.more?.(e,m,put)}
// what put.sheet can draw: railings one can look through, glass, boards, and the surfaces of the walls
const SHEETS={bars:[17,.3,0,0],lace:[23,.3,0,0],balusters:[23,.3,0,1],glass:[14,.3,0,0],plain:[13,.3,0,0],plaster:[8,.4,0,0],brick:[8,.4,0,1],rubble:[25,.4,0,0],iron:[21,.3,0,0],tiles:[11,.3,0,0]},rail_=(kind,x,z)=>['bars','lace','balusters','glass'].includes(kind)?store('rail',x,z):null
// a flat plate with an arch cut out of it: P gives a place in the world for metres along, out and a height, n is the way its
// front looks. a: its middle, w: how wide it is, span: how wide its opening is; y0 where the arch springs, rise, y1 its upper edge;
// o: the front of the plate, d: how thick it is
function arch(s,P,n,a,w,span,y0,rise,y1,o,d,col){
 let k=[8,.4,0,0],S=8,at=i=>{let t=-Math.cos(PI*i/S);return [a+t*span/2,y0+rise*Math.sqrt(1-t*t)]},put=(q,m,uv)=>{let f=[0,1,2].map(i=>q[1][i]-q[0][i]),g=[0,1,2].map(i=>q[2][i]-q[0][i]),c=[f[1]*g[2]-f[2]*g[1],f[2]*g[0]-f[0]*g[2],f[0]*g[1]-f[1]*g[0]],back=c[0]*m[0]+c[1]*m[1]+c[2]*m[2]<0;quad(s,back?[...q].reverse():q,m,col,back?[...uv].reverse():uv,NOWIN,k)}
 let edge=[[a-w/2,y0],...Array.from({length:S+1},(_,i)=>at(i)),[a+w/2,y0]]
 for(let i=1;i<edge.length;i++){let [u,h]=edge[i-1],[v,g]=edge[i],l=Math.hypot(v-u,g-h),side=[0,1].map(i=>P(1,0,0)[i*2]-P(0,0,0)[i*2])
  for(let e of [0,1])put([P(u,o-e*d,h),P(v,o-e*d,g),P(v,o-e*d,y1),P(u,o-e*d,y1)],[e?-n[0]:n[0],0,e?-n[1]:n[1]],[[u,h],[v,g],[v,y1],[u,y1]])
  if(l>.01){let m=[(g-h)/l,-(v-u)/l];put([P(u,o,h),P(v,o,g),P(v,o-d,g),P(u,o-d,h)],[m[0]*side[0],m[1],m[0]*side[1]],[[0,0],[l,0],[l,d],[0,d]])}}}
// an arcade over the pavement: concrete piers at the kerb with a deep beam on them, and above it a lattice of white tubes that
// leans this way and that in front of the whole wall. arcade: height of the beam, metres from pier to pier
function arcade(front,e,m,deep){
 let {x,z,l,nx,nz}=e,tx=nz,tz=-nx,[high,gap]=front.arcade,at=(a,o)=>[x+a*tx+o*nx,z+a*tz+o*nz],n=Math.max(1,Math.round(l/gap)),grey=seen(0xb9b4a8)
 let B=(kind,a,o,y,h,w,d,c=grey)=>{let q=at(a,o+d/2);block(store(kind,x,z),...q,y,h,w,d,nx,nz,c,8,.3)}
 let g=a=>gnd(...at(a,deep-.4)),floor=Math.max(g(-l/2),g(0),g(l/2))+high-1.2
 B('trim',0,.02,floor,1.5,l,deep);for(let i=0;i<=n;i++){let a=(i/n-.5)*(l-.7),y=g(a);B('trim',a,deep-.75,y-.4,floor-y+.4,.7,.7);let [X,Z]=at(a,deep-.4);furniture.push([X,Z,X,Z,.42,false])}
 let foot=floor+1.7,top=m.top+(front.top||0),o=1.15,w=3.2,k=Math.round(l/w),white=0xf1f1ee
 let tube=(a,y,b,v,r)=>{let [p,q]=at(a,o),[c,d]=at(b,o);CITY.mason.bar([p,y,q],[c,v,d],r*2,white)}
 for(let i=0;i<=k;i++){let a=(i/k-.5)*l,lean=(hash(i,l)-.5)*2.6,mid=foot+(top-foot)*(.3+.4*hash(l,i)),b=Math.max(-l/2,Math.min(l/2,a+lean));tube(a,foot,b,mid,.16);tube(b,mid,a,top,.16);if(i<k&&i%2)tube(a,foot,Math.min(l/2,a+w*1.4),top,.13)}
 for(let y=foot;y<=top+.1;y+=(top-foot)/3)tube(-l/2,y,l/2,y,.13)}
// the giant columns, porticoes, ribs and bands of the banks and department stores
function grand(front,e,m,trim){
 let {x,z,l,nx,nz}=e,tx=nz,tz=-nx,trimmed=front.trim??0xefeae0,at=(a,o)=>[x+a*tx+o*nx,z+a*tz+o*nz],bar=(a,o,y,h,w,d,col,under=true)=>block(trim,...at(a,o+d/2),y,h,w,d,nx,nz,seen(col),13,0,under)
 let foot=gnd(...at(0,1))-.1
 if(front.order){let [f,t,n,y0,y1,r,out]=front.order,w=(t-f)*l
  bar(((f+t)/2-.5)*l,.01,foot+y0-.5,.5,w+1.2,out+r+.3,trimmed);bar(((f+t)/2-.5)*l,.01,foot+y1,.9,w+1.2,out+r+.4,trimmed)
  for(let i=0;i<n;i++){let a=(f+(i+.5)/n*(t-f)-.5)*l;drum(trim,...at(a,out),foot+y0,foot+y1-.6,r,seen(front.wall));bar(a,out-r*1.25,foot+y1-.6,.6,r*2.5,r*2.5,trimmed)}}
 if(front.portico&&l>front.portico[1]-2){let [c,w,n,y0,y1,r,name]=front.portico,a0=(c-.5)*l,D=3.4
  for(let k=0;k<4;k++)bar(a0,.01,foot,y0*(1-k/4),w+1-k*.1,D+1.5-k*.4,0xb7ab8a,false)
  for(let i=0;i<n;i++){let a=a0+(i/(n-1)-.5)*(w-2*r-.6);drum(trim,...at(a,D-.6),foot+y0,foot+y1-.9,r,seen(front.trim));bar(a,D-.6-r*1.3,foot+y1-.9,.9,r*2.6,r*2.6,front.trim)}
  bar(a0,.01,foot+y1,1.5,w+.4,D+.5,front.trim);crown(trim,...at(a0,D+.3),tx,tz,nx,nz,foot+y1+1.5,w+.6,3.4,'point',front)
  let P=(a,o,h)=>{let [X,Z]=at(a,o);return [X,h,Z]},y=foot+y1+1.5 // the two slopes behind the pediment, on a low wall
  bar(a0,.02,y,.92,w,D-.05,front.trim)
  for(let k of [-1,1]){let q=[P(a0+k*w/2,D,y+.9),P(a0+k*w/2,0,y+.9),P(a0,0,y+3.4),P(a0,D,y+3.4)],s=Math.hypot(w/2,2.5);if(k<0)q.reverse();quad(trim,q,[k*2.5/s*tx,w/2/s,k*2.5/s*tz],seen(0x8d8a86),[[0,0],[D,0],[D,s],[0,s]],NOWIN,[13,.3,0,0])}
  if(name)shopSign(...at(a0,D+.53).toSpliced(1,0,foot+y1+.75),w*.7,1.1,nx,nz,signOf(name))}
 if(front.ribs!==undefined){let n=Math.round(l/1.8);for(let i=0;i<=n;i++)bar((i/n-.5)*(l-.4),.02,m.ground+1,m.top-m.ground-1+(front.top||0),.42,.42,front.ribs)}
 for(let k of front.bands||[])bar(0,.02,m.ground+k*m.fh-m.fh,.7,l,.75,front.trim)}
// a round post, six-sided: a street has some two hundred of them
function drum(s,x,z,y0,y1,r,col){
 for(let i=0;i<6;i++){let a=i*PI/3,b=a+PI/3,c=a+PI/6,p=(t,y)=>[x+r*cos(t),y,z+r*sin(t)];quad(s,[p(b,y0),p(a,y0),p(a,y1),p(b,y1)],[cos(c),0,sin(c)],col,[[0,0],[r,0],[r,y1-y0],[0,y1-y0]],NOWIN,[13,.3,0,0])}}
// a gable that stands on the parapet: pointed, rounded like the Cape Dutch ones, stepped, or with scrolls under a small pediment
function crown(s,x,z,tx,tz,nx,nz,y,w,h,shape,front){
 let r=w/2,line=shape==='point'?[[-r,0],[-r,h*.28],[0,h],[r,h*.28],[r,0]]:shape==='step'?[[-r,0],[-r,h*.55],[-r*.55,h*.62],[-r*.5,h],[r*.5,h],[r*.55,h*.62],[r,h*.55],[r,0]]:shape==='curl'?(half=>[...half,[0,h],...half.map(([a,b])=>[-a,b]).reverse()])([[-r,0],[-r,h*.1],[-r*.86,h*.2],[-r*.7,h*.23],[-r*.6,h*.32],[-r*.56,h*.45],[-r*.5,h*.72],[-r*.56,h*.74],[-r*.56,h*.8]]):[[-r,0],...Array.from({length:9},(_,i)=>{let t=PI*(1-i/8);return [r*cos(t)*(1-.18*sin(t)),h*(.25+.75*sin(t))]}),[r,0]]
 let P=(a,v,o)=>[x+a*tx+o*nx,y+v,z+a*tz+o*nz],wall=seen(front.wall),pale=seen(front.trim??0xefeae0),k=[8,.4,0,front.brick?1:0]
 let fill=(p,o,m,col)=>{let q=p.map(([a,v])=>P(a,v,o)),mid=P(0,h*.3,o),uv=p.map(([a,v])=>[a+r,v]),C=[r,h*.3];for(let i=1;i<q.length;i++)quad(s,m>0?[mid,q[i],q[i-1]]:[mid,q[i-1],q[i]],[nx*m,0,nz*m],col,m>0?[C,uv[i],uv[i-1]]:[C,uv[i-1],uv[i]],NOWIN,k)}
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
// The building is the one behind that place on the pavement. Where houses stand at any distance from the road (st.outward)
// the rows also say how far from the middle of the road the front is there.
function dress(st,rows,box){
 let there=(x,z)=>rows.findIndex(b=>!b.draw&&!b.front&&b[5]!=='roof'&&(!st.outward||close(b,x,z))&&inside(x,z,b[2])),boxes=new Map()
 let close=(b,x,z)=>{let q=boxes.get(b);if(!q)boxes.set(b,q=[0,1,2,3].map(k=>Math[k<2?'min':'max'](...b[2].map(v=>v[k%2]))));return x>=q[0]&&x<=q[2]&&z>=q[1]&&z<=q[3]}
 for(let [s,side,front,far] of st.rows){
  let [x,z]=st.spot(s,side*(st.fixed?st.front+5:12.5));if(x<box[0]||z<box[1]||x>box[2]||z>box[3])continue
  let i=there(x,z);if(st.outward){i=-1;for(let d=far-1;i<0&&d<far+5;d+=.5)i=there(...st.spot(s,side*d))}
  if(i<0)continue
  let b=rows[i],p=b[2].slice();if(p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop()
  let wear=(p,f)=>{
   let q=[...b],own={bare:true,...f,on:[f.also||st.name,...f.turn?[f.turn[2]]:[],...f.corner?[f.corner]:[]],faces:f.faces||onMall};q.length=Math.min(q.length,6);q[1]=Math.round(size(p));q[2]=p;q[0]=f.floors;q.front=own;q.wall=f.wall;q.paint=f.wall;if(f.roof!==undefined)q.roof=f.roof;if(f.plan!==undefined)q.plan=f.plan
   if(['stoep','crown','dome','order','portico','arcade','ribs','bands','belt','awnings','doors','signs','balustrade','more'].some(k=>f[k]!==undefined)){
    let most=st.outward?Math.min(...p.map(v=>depth(...v)))+(f.within||4):1e9;own.porch=(e,m)=>depth(e.x,e.z)<most&&porch(st,side,f,e,m)} // not on walls further back that look to the street too
   if(st.outward)own.foot=foot // storeys are counted from the pavement: the ground behind may lie much higher
   return q}
  if(front.gone){rows.splice(i,1);continue} // built by hand instead
  let depth=(x,z)=>st.along(x,z)[1]*side,out=[],line=st.outward?Math.min(...p.map(v=>depth(...v))):st.front // where its front stands
  let foot
  let feet=q=>{let near=Math.min(...q.map(v=>depth(...v)));return q.filter(v=>depth(...v)<near+2.5)}
  for(let [s0,s1,f] of front.cut||[[-1e4,1e4,front]]){
   if(!f)continue
   let q=p;if(front.cut){q=slice(q,(x,z)=>st.along(x,z)[0]-s0);q=slice(q,(x,z)=>s1-st.along(x,z)[0])}
   // the outline takes the veranda in: the wall goes back to where it really is
   if(!st.fixed&&q.length>2&&Math.min(...q.map(v=>depth(...v)))<st.front-.8)q=slice(q,(x,z)=>depth(x,z)-st.front)
   if(f.wallAt)q=slice(q,(x,z)=>depth(x,z)-f.wallAt) // what stands out in front of it is modelled
   if(f.turn&&q.length>2){let [way,by]=f.turn,S=q.filter(v=>depth(...v)<line+6).map(v=>st.along(...v)[0]*way),end=Math.max(...S)-by;q=slice(q,(x,z)=>end-st.along(x,z)[0]*way)}
   if(q.length<3||size(q)<(front.cut?15:6))continue
   foot=feet(front.even?p:q)
   if(f.back){let far=line+f.back[0],rear=slice(q,(x,z)=>depth(x,z)-far);q=slice(q,(x,z)=>far-depth(x,z));if(rear.length>2)out.push(wear(rear,st.outward?{clear:1,...f.back[1]}:f.back[1]))}
   if(q.length>2)out.push(wear(q,f))}
  if(!out.length)continue
  rows.splice(i,1,...out)
  if(front.over){ // a tower that stands on it, square to the street: middle, width along the street, depth, storeys
   let [X,Z,w,h,n,f]=front.over,[S]=st.along(X,Z),[a,b]=st.spot(S,0),[c,d]=st.spot(S+1,0),ux=c-a,uz=d-b,p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[X+i*w/2*ux-j*h/2*uz,Z+i*w/2*uz+j*h/2*ux])
   let row=[n,Math.round(w*h),p,'',250,'yes'];row.front={...f,on:[]};row.wall=f.wall;row.podium=out[0];if(f.ribs!==undefined)row.front.porch=(e,m)=>grand(f,e,m,store('trim',e.x,e.z));rows.push(row)}}}
// does this wall look onto the mall?
const mall=STREETS.find(st=>st.path)
function onMall(x,z,nx,nz){
 if(!mall.near?.(x,z))return false
 let [s,d]=mall.along(x,z),[X,Z]=mall.spot(s,0),l=Math.hypot(X-x,Z-z)
 return l<14&&s>0&&((X-x)*nx+(Z-z)*nz)/l>.9}
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||data.fronted)return;data.fronted=true // the square can be asked for again
 let box=[i*500-150,j*500-150,i*500+650,j*500+650]
 for(let st of STREETS)if(st.spot&&st.box[0]<box[2]&&st.box[2]>box[0]&&st.box[1]<box[3]&&st.box[3]>box[1]){st.fixed?pave(st,data):widen(st,data);dress(st,data.B,box)}
 let own=(x,z)=>Math.floor(x/500)===i&&Math.floor(z/500)===j
 for(let st of STREETS)if(st.parked&&st.spot)bays(st,data,own)
 if(mall.spot)furnish(data,own)})
// the line down the middle of a street, or the lines between the lanes of a one-way one, parking bays along both kerbs, and the cars that stand in most of them
function bays(st,data,own){
 let {R}=CITY.areas.find(a=>a.name==='bowl'),[from,to]=st.parked,seen=st.cross,cross=st.cross??=[],D=st.kerb-1.1,L=6 // the crossings are the same for every square
 if(!seen)for(let q of R)if(q[0]!==st.name&&q[2].some(([x,z])=>x>st.box[0]&&x<st.box[2]&&z>st.box[1]&&z<st.box[3]))for(let i=1;i<q[2].length;i++){
  let [a,b]=q[2][i-1],[u,v]=q[2][i],n=Math.ceil(Math.hypot(u-a,v-b)/3);for(let k=0;k<=n;k++){let [s,d]=st.along(a+(u-a)*k/n,b+(v-b)*k/n);if(Math.abs(d)<2.2)cross.push(s)}}
 let clear=(s,r)=>!cross.some(c=>Math.abs(c-s)<r),turn=s=>{let [a,b]=st.spot(s-1,0),[u,v]=st.spot(s+1,0);return Math.atan2(u-a,v-b)},line=(s,d,r,l,w)=>{let [x,z]=st.spot(s,d);if(own(x,z))data.marks.push([x,z,r,l,w,0])}
 data.marks??=[];data.cars??=[]
 // what the map has along the kerbs gives way
 let mine=([x,z])=>{let [s,d]=st.along(x,z);return st.near?.(x,z)&&s>from&&s<to&&Math.abs(d)<st.kerb+.5};data.cars=data.cars.filter(q=>!mine(q));data.marks=data.marks.filter(q=>!mine(q)||!clear(st.along(q[0],q[1])[0],9))
 for(let s=from,i=0;s<to;s+=L,i++){let r=turn(s)
  if(clear(s,8)&&i%3!==2)for(let d of st.lines||[0])line(s,d,r,3,.12)
  if(!clear(s,13))continue
  for(let k of st.sides||[-1,1]){line(s-L/2,k*(D-1.05),r,1.1,.1);line(s-L/2,k*(D-.75),r+Math.PI/2,.7,.1)
   let [x,z]=st.spot(s,k*D);if(own(x,z))data.cars.push([x,z,k>0||st.sides?r:r+Math.PI])}}}

// the two palms on the pavement in front of the Palm Tree mosque: [s, d, height]
const PALMS=[[963.5,-6.4,13],[956,-7,4.6]]
CITY.local.push((area,i,j,data)=>{
 let st=STREETS[0];if(area!=='bowl'||!st.spot)return;let [X,Z]=st.spot(960,-8);if(data.trees)data.trees=data.trees.filter(([x,z])=>Math.hypot(x-X,z-Z)>15)
 for(let [s,d,h] of PALMS){let [x,z]=st.spot(s,d);if(Math.floor(x/500)===i&&Math.floor(z/500)===j)(data.trees??=[]).push([x,z,1,h,h*.6])}})

// ---------------------------------------------------------------- the island of Adderley Street, and life on the mall
const ISLAND=[[118,171],[193,250],[261,325]],HALFISLE=1.5
const PLANE=-1 // a street tree that city/trees.js leaves as it is: 0 there may become a pine or an olive
const STALLS=[0xb5402f,0x2f5f9a,0x3f7f52,0xc9912f,0x6a4a86,0x2b7f86]
// the middle line between the two carriageways of a street: [x, z] at s metres along the first one
const between=(one,two)=>s=>{let [x,z]=one.spot(s,0),[S]=two.along(x,z),[u,v]=two.spot(S,0);return [(x+u)/2,(z+v)/2]}
// a raised island from s0 to s1, half metres to each side of that line, with a tree every twelve metres: tree(x, z, s) or false
function island(data,own,mid,s0,s1,half,tree){
 let way=s=>{let [x,z]=mid(s-1),[u,v]=mid(s+1),l=Math.hypot(u-x,v-z);return [(u-x)/l,(v-z)/l]}
 for(let s=s0;s<s1;s+=12){
  let e=Math.min(s1,s+12),side=(s,d)=>{let [x,z]=mid(s),[a,b]=way(s);return [x-d*b,z+d*a]},p=[side(s,-half),side(e,-half),side(e,half),side(s,half)],[x,z]=mid((s+e)/2)
  if(!own(x,z))continue
  // cut out of the tarmac and laid in brick
  let [v,index]=data.ground[ROAD],keep=[],more=[],box=[0,1].flatMap(k=>[Math.min(...p.map(q=>q[k])),Math.max(...p.map(q=>q[k]))]),lines=p.map((q,i)=>{let r=p[(i+1)%4],m=[(p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2],f=(x,z)=>(r[0]-q[0])*(z-q[1])-(r[1]-q[1])*(x-q[0]);return f(...m)>0?f:(x,z)=>-f(x,z)})
  for(let i=0;i<index.length;i+=3){let t=[0,1,2].map(n=>[v[2*index[i+n]]/10,v[2*index[i+n]+1]/10])
   if(Math.max(...t.map(q=>q[0]))<box[0]||Math.min(...t.map(q=>q[0]))>box[1]||Math.max(...t.map(q=>q[1]))<box[2]||Math.min(...t.map(q=>q[1]))>box[3]){keep.push(index[i],index[i+1],index[i+2]);continue}
   for(let f of lines){more.push(slice(t,(x,z)=>-f(x,z)));t=slice(t,f);if(t.length<3)break}}
  data.ground[ROAD]=fan(v,keep,more);data.ground[BRICK]=fan(data.ground[BRICK]?.[0]||[],data.ground[BRICK]?.[1]||[],[p])
  ;(data.curbs??=[]).push([p[0],p[1]],[p[3],p[2]],...(s===s0?[[p[0],p[3]]]:[]),...(e===s1?[[p[1],p[2]]]:[]))
  let green=tree(x,z,(s+e)/2);if(green)(data.trees??=[]).push(green)}}
function furnish(data,own){
 let [one,two]=STREETS.filter(st=>st.name==='Adderley Street'),mid=between(one,two)
 for(let [s0,s1] of ISLAND)island(data,own,mid,s0,s1,HALFISLE,(x,z)=>[x,z,PLANE,10+2*hash(x,z),7])
 for(let s=336;s<374;s+=12){let [x,z]=mid(s);if(own(x,z))data.trees.push([x,z,PLANE,10+2*hash(x,z),7])} // from here the map has the island itself
 if(data.marks)data.marks=data.marks.filter(([x,z])=>!one.near(x,z)||!ISLAND.some(([a,b])=>{let [s]=one.along(x,z);if(s<a-1||s>b+1)return false;let [u,v]=mid(s);return Math.hypot(u-x,v-z)<HALFISLE+.5}))
 // St George's Mall: two rows of trees, blue lamp posts with flower baskets, benches, and stalls between them
 let local=data.local??=[],open=s=>![72,146,210,286,354].some(c=>Math.abs(s-c)<8) // the side streets
 if(data.trees)data.trees=data.trees.filter(([x,z])=>!mall.near(x,z)||Math.abs(mall.along(x,z)[1])>9.5||mall.along(x,z)[0]<1||mall.along(x,z)[0]>405||Math.hypot(...mall.spot(mall.along(x,z)[0],0).map((q,k)=>q-[x,z][k]))>9.5)
 for(let s=8,n=0;s<404;s+=11,n++){if(!open(s))continue
  let [a,b]=mall.spot(s,0),[c,d]=mall.spot(s+1,0),ux=c-a,uz=d-b
  for(let k of [-1,1]){let [x,z]=mall.spot(s,k*3.6);if(own(x,z))data.trees.push([x,z,PLANE,10.5+2*hash(x,z),7])}
  if(!open(s+5.5))continue
  let k=n%2?1:-1,[x,z]=mall.spot(s+5.5,k*4),[X,Z]=mall.spot(s+5.5,-k*4.6)
  if(own(x,z))local.push(n%4<2?[x,z,2,()=>lantern(x,z,ux,uz)]:[x,z,2,()=>bench(x,z,ux,uz)])
  if(n%3&&own(X,Z))local.push([X,Z,3,()=>stall(X,Z,ux,uz,STALLS[n%6],n)])}
 // the flower sellers of Trafalgar Place, beside the old Standard Bank
 for(let i=0;i<9;i++){let [x,z]=two.spot(471+(i%2)*4.6,-(15+(i>>1)*6.4)),[c,d]=two.spot(472,0),[a,b]=two.spot(471,0);if(own(x,z))local.push([x,z,3,()=>stall(x,z,c-a,d-b,[0x2f5fb0,0x3f9a5f,0xd9d6cc,0x2f5fb0,0xb5402f][i%5],i,true)])}}
// Bree Street: the island with its palms, between the side streets
const PALMISLE=[[427,474],[494,551],[570,626],[646,687],[706,755],[776,840],[868,924],[950,996],[1015,1076]]
CITY.local.push((area,i,j,data)=>{
 let [one,two]=STREETS.filter(st=>st.name==='Bree Street').sort((a,b)=>b.nth-a.nth);if(area!=='bowl'||!one.spot||data.palmed)return;data.palmed=true
 let own=(x,z)=>Math.floor(x/500)===i&&Math.floor(z/500)===j,mid=between(one,two)
 // what the map has between the carriageways gives way
 let amid=(x,z,by)=>{if(!one.near(x,z))return false;let [s]=one.along(x,z);if(s<one.from||s>one.to)return false;let [u,v]=mid(s);return Math.hypot(u-x,v-z)<by}
 data.curbs=(data.curbs||[]).filter(c=>!c.every(p=>amid(...p,3)));if(data.trees)data.trees=data.trees.filter(([x,z])=>!amid(x,z,4))
 for(let [s0,s1] of PALMISLE)island(data,own,mid,s0,s1,1.5,(x,z,s)=>s>640&&s<760&&hash(x,z)<.6?false:[x,z,1,8+5*hash(x,z),5])
 if(data.marks)data.marks=data.marks.filter(([x,z])=>!amid(x,z,1.9))})
const BLOOMS=[0xd23b4a,0xe8b02c,0xe86fa0,0xf1ece2,0x8a4fb0,0xe2662c]
function stall(x,z,ux,uz,cloth,n,flowers){
 let y=gnd(x,z),t=store('trim',x,z),put=(a,o,h,tall,w,d,col,under=false)=>block(t,x+a*ux-o*uz,z+a*uz+o*ux,y+h,tall,w,d,-uz,ux,seen(col),13,0,under)
 for(let a of [-1.3,1.3])for(let o of [-1,1]){let X=x+a*ux-o*uz,Z=z+a*uz+o*ux;put(a,o,0,2.3,.05,.05,0x55595c);furniture.push([X,Z,X,Z,.03,false])}
 let P=(a,o,h)=>[x+a*ux-o*uz,y+h,z+a*uz+o*ux]
 for(let k of [-1,1]){let q=[P(-1.5,0,2.9),P(-1.5,k*1.25,2.25),P(1.5,k*1.25,2.25),P(1.5,0,2.9)];if(k<0)q.reverse();let m=[-uz*k*.46,.89,ux*k*.46];quad(t,q,m,seen(cloth),[[0,0],[1,0],[1,1],[0,1]],NOWIN,[13,.3,0,0]);quad(t,[...q].reverse(),m.map(v=>-v),seen(cloth),[[0,0],[1,0],[1,1],[0,1]],NOWIN,[13,.3,0,0])}
 put(0,0,0,.72,2.4,1.1,0x6b5a48)
 for(let i=0;i<6;i++){let a=(i%3-1)*.78,o=i<3?-.27:.27;put(a,o,.72,flowers?.34+.12*(i%2):.12+.1*(i%3),.62,.42,BLOOMS[(i+n)%6])}
 if(!flowers)for(let i=0;i<5;i++)put((i-2)*.5,1.02,1,1.1,.42,.05,BLOOMS[(i*2+n)%6],true) // clothes along the back
 furniture.push([x-1.2*ux,z-1.2*uz,x+1.2*ux,z+1.2*uz,.6,false])}
function lantern(x,z,ux,uz){
 let y=gnd(x,z),t=store('trim',x,z),put=(a,h,tall,w,col)=>block(t,x+a*ux,z+a*uz,y+h,tall,w,w,ux,uz,seen(col),13,0,true)
 drum(t,x,z,y-.1,y+3.6,.065,seen(0x4f86a8));put(0,0,.8,.2,0x26323a);put(0,3.6,.45,.34,0xf6efd8);put(0,4.05,.12,.42,0x2b2f33);put(0,2.95,.05,1.5,0x2b2f33)
 for(let k of [-1,1]){put(k*.62,2.3,.3,.42,0x5d6b3a);put(k*.62,2.6,.2,.56,BLOOMS[k<0?0:2])}
 furniture.push([x,z,x,z,.12,false])}
function bench(x,z,ux,uz){
 let y=gnd(x,z),t=store('trim',x,z),put=(a,h,tall,w,d,col)=>block(t,x+a*ux,z+a*uz,y+h,tall,w,d,-uz,ux,seen(col),13,0,true)
 put(0,.42,.09,1.8,.5,0x7a5236);for(let a of [-.7,.7])put(a,0,.42,.09,.44,0x35383a)
 furniture.push([x-.8*ux,z-.8*uz,x+.8*ux,z+.8*uz,.25,false])}

// the streets themselves, before index.html reads them: drivers, the maps and the pavements go by this width
for(let a of CITY.areas)if(a.name==='bowl')for(let st of STREETS){
 let k=a.R.indexOf(st.row);if(k<0||!st.cut)continue
 let [n,w,p,...more]=a.R[k],[[i0,q0],[i1,q1]]=st.cut
 let parts=[[w,[...p.slice(0,i0),q0]],[st.lane||st.kerb*2,[q0,...p.slice(i0,i1),q1]],[w,[q1,...p.slice(i1)]]].filter(([,q])=>q.some(v=>Math.hypot(v[0]-q[0][0],v[1]-q[0][1])>1))
 a.R[k]=[n,...parts[1],...more];for(let v of [parts[0],parts[2]])if(v)a.R.push([n,...v,...more])}
const count=()=>{let n=0;for(let a of CITY.areas){a.firstStreet=n;n+=a.R.length}CITY.streetCount=n} // rows added to the tables shift the numbers
const name=rows=>{let all=f=>[f,...(f.cut||[]).flatMap(q=>all(q[2])),...f.back?all(f.back[1]):[]],named=rows.flatMap(([,,f])=>all(f)).flatMap(f=>[...f.shops||[],...f.portico?.slice(6)||[],...(f.signs||[]).map(q=>q[4])]);CITY.shopNames=[...new Set([...(CITY.shopNames||[]),...named])]}
count();name(STREETS.flatMap(st=>st.rows))
// for the streets that have a file of their own
CITY.fronts={old,late,plain,glassy,iron,deck,WHITE,IRON,PLANE,survey,dress,name,count,slice,fan,size,inside,crown,drum,dome,bench}
Object.assign(CITY.signColours??={},{'Burger King':['#d9dad6','#b3322a'],'Grand Daddy':['#35343a','#ffffff'],'Tigers Milk':['#e9e6de','#c23a2e'],'Pan African Market':['#54221e','#f0c65a'],'Mali South':['#2446a0','#ffffff'],'Hot Ink':['#e6e8ea','#2c4fa3'],
 'Mama Africa':['#c9762f','#3a1a12'],'KarBros':['#1f1f20','#ffffff'],'Stones':['#b5302a','#ffffff'],'Steers':['#3a2f55','#f08a2c'],"Nando's":['#b5302a','#ffffff'],'SOHO':['#e0562c','#1f1f20'],'The Concept Bar':['#232428','#ffffff'],'Long Street Hotel':['#2b2c2b','#ffffff'],
 'Emperors':['#26251f','#d9b45a'],'Urban Hive':['#c9d6e0','#23425e'],'Midnight Market':['#232324','#f2d23c'],'Infusion':['#1f2a26','#4fc18a'],'Skyy':['#e6e8ea','#1f4fa3'],'Bank':['#128089','#ffffff'],'Sticky':['#d8552e','#ffffff']})
}
