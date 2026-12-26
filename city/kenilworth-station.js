'use strict' // keeps the names of the functions below out of the game's own
// Kenilworth station with its level crossing, the car parks on both sides of the line and what stands round them, Kenilworth Road
// from Main Road to the station, and the walls of the side streets of Main Road up to where the game's own garden walls begin.
// Read off Street View of October 2026 by eye, which was only looked at. Heights are estimates, names are plain
// lettering, never the shops' own signs. The tools are those of city/street-kit.js, Main Road itself is in city/main-road-kenilworth.js.
//
// The tracks, platforms and booms are those of city/trains.js.
{
const {PI,cos,sin,abs,min,max,round}=Math
const main=CITY.southMain,{WHITE,LIGHT,CHARCOAL,BLACK,RED,NAVY,YELLOW}=main.paint,{shop,flats,house}=main.looks,{DENSE}=main
const PALM=1,PINE=4,NORFOLK=10,FIG=13,LEAFY=14,LIMBS=15 // kinds of tree, as in CITY.kinds, which is filled in later
const near={on:['Kenilworth Road','Thomas Road','2nd Avenue']}
const plain={...house,...near,look:'flats',rails:false,doorless:true,sides:true},block={...flats,...near,rails:false,doorless:true,sides:true,flat:false}
const dark={glass:0x3d464e,frame:WHITE,rim:.07,panes:[3,1]}

// Kenilworth Road from Main Road eastwards: above zero is the south side, where the station stands. Everything round the
// station is told in metres of the map, and at() turns them into places along this road
const road=CITY.streetKit([[7764.1,8736.8],[7772.6,8737.8],[7857.6,8739.9],[7914.2,8741.6],[8001,8743],[8081,8745],[8131,8746],[8298,8751]])
const {things:T_,even}=road,at=(x,z)=>road.along(x,z),line=l=>l.map(([x,z,...r])=>[...at(x,z),...r]),box=(x0,x1,z0,z1,...r)=>{let [a,c]=at(x0,z0),[b,d]=at(x1,z1);return T_.box_(a,b,c,d,...r)}
const put=(name,x,z,...r)=>T_[name](...at(x,z),...r),row=(x,z,f)=>[...at(x,z),f],plan=(...p)=>p

// ---------------------------------------------------------------- the station: pale grey over navy, sky blue boards under the eaves, white rims round the windows
const PALE=0xd5d8dc,DADO=0x26335a,SKY=0x3f7fc4,SLATE_=0xb9b9b2,BARS={glass:0x3a4048,frame:WHITE,rim:.2,panes:[2,6],bar:0x4d6f9c,arch:true}
const station={...plain,floors:1,wall:PALE,trim:WHITE,flat:true,top:.05,cornice:0,kind:0}
const HOUSE_={...station,high:3.7,outline:plan([8117.4,8784.4],[8126.8,8783.6],[8128.6,8804],[8119.4,8805]),
 more(k){k.all(0,1.65,.05,DADO,8);if(k.road||k.south&&k.l<12){let s=k.road?k.at(0):0;k.saddle(s,k.l/2,3.6,2.5,k.road?20.4:.4,SLATE_,{trim:SKY,over:.5});k.gable('point',s,3.62,k.l/2,2.5,PALE,SKY,{out:.04});if(k.road)k.windows([s],1.5,1.5,1.9,BARS)}
  else if(k.l>12){k.all(3.4,.32,.45,SKY);if(!k.north)return // the long side on Thomas Road: two brown doors, three barred windows, small signs
   let q=k.near;for(let e of [-8.2,-2.6,6.6])part(k,e*q);for(let e of [2.4,9]){k.part(e*q,.05,0,2.75,1.7,.1,0x2a2422);k.part(e*q,.1,.05,2.5,1.4,.09,0x6b4028);k.part(e*q,.05,2.75,.28,1.9,.13,WHITE)}
   for(let e of [-5.4,-4.6,.2])k.part(e*q,.05,1.75,.8,.6,.07,e>0?0xc23a34:WHITE)}}}
function part(k,q){k.windows([q],1.15,1.05,1.75,BARS)}
const SHED={...station,high:3.5,outline:plan([8115.4,8750.2],[8120.8,8750],[8121,8761.4],[8115.8,8761.6]),
 more(k){k.all(0,1.6,.05,DADO,8);if(k.road||k.south){let s=k.road?k.at(0):0;if(k.road)k.saddle(s,k.l/2,3.42,1.3,11.4,0xc9cdcc,{trim:WHITE});k.gable('point',s,3.44,k.l/2,1.3,PALE,WHITE,{out:.04});if(k.road)k.windows([s],1.5,1,1.5,BARS)}
  if(k.north){for(let q of [-3,2.4]){k.part(q,.05,0,2.5,1.1,.08,0x24272c)}for(let q of [-4.6,-.6,.4,4.4])k.part(q,.05,2.7,.35,.7,.06,0x3d464e)}
  if(k.road||k.north)for(let y=.1;y<3.2;y+=.62)for(let e of [-1,1])k.part(e*(k.l/2-.2),.05,y,.36,.36,.05,y<1.5?DADO:WHITE)}}
const TOILETS={...station,high:2.7,flat:false,roof:0xb9bdbc,outline:plan([8116.2,8763.8],[8120,8763.6],[8120.4,8771.4],[8116.6,8771.6]),
 more(k){k.all(0,1.6,.05,DADO,8);k.all(2.5,.2,.3,SKY);k.all(2.0,.42,.06,0x7e858a)}}
const CABIN={...station,floors:2,high:3,wall:0xb98a68,brick:true,outline:plan([8135.6,8752.4],[8140,8752.2],[8140.2,8758.2],[8135.8,8758.4]),
 more(k){k.all(0,1,.06,0xc9c7c0);k.all(5.75,.4,.2,0x3f86b8);if(k.road||k.north)k.windows([k.road?k.at(0):0],3.9,1.8,1.2,{...dark,frame:0x3f86b8});if(k.south){k.part(-1.4,.02,.4,2.1,1,.1,0x3f86b8);k.part(1.2,.02,4,1,1.6,.1,0x3f86b8)}}}
const SHELTER={...station,high:2.7,more(k){k.all(0,1.2,.05,DADO,8);k.all(2.4,.3,.25,SKY)}}

// ---------------------------------------------------------------- the other side: grey flats behind the car park, the restaurants, and on 2nd Avenue Sigree and the white flats
const GREYFLATS={...block,floors:3,high:2.8,wall:0xa7a39b,trim:0xb9b5ad,roof:0x6e5a4e,kind:1,bay:3.1,frac:.34,sill:1,head:2.1,
 more(k){k.band(k.top-.1,.18,.6,0xe3e1da,13,k.ends('ns'));if(k.south||!k.road)return;let s=k.at(0);if(k.l<14)return;k.slab(s-1.4,s+1.4,1,6.6,.12,WHITE);k.glass(s-1.2,s+1.2,1.2,6.2,0x59666e,{bay:.8,rows:8,frame:WHITE,out:.16})}}
const HARRYS={...shop,...near,high:3.6,wall:0x2b3240,trim:0x39404c,top:.2,flat:false,roof:0x8f979b,shops:[' ',' ',' '],board:0x2b3240,glass:2.4,sides:true,
 more(k){if(!k.road)return;let s=k.at(0);k.slab(s-k.l/2+.2,s+k.l/2-.2,3.05,1.75,.3,0xf1efe8);k.words('Fat Harry\'s',s,4.05,.95,min(6.4,k.l-1.4),BLACK,{out:.34,face:1});if(k.l>9)k.words('PUB & GRILL',s,3.35,.32,3.4,CHARCOAL,{out:.34});k.awning(-1e5,1e5,2.95,.35,2,0xd9dcdb,12,.15)}}
const CORNER={...shop,...near,floors:2,high:3.6,wall:0x55565a,trim:0x66676b,top:.25,flat:false,roof:0xa3a8a8,kind:0,shops:[' ',' ',' '],board:0x1f2022,glass:2.6,sides:true,
 more(k){let L=k.l;if(k.road&&L>5){let s=k.at(0);k.windows([s-L*.28,s+L*.28],4.7,1.3,1.5,{...dark,frame:0x7a4a30,panes:[2,2]});k.slab(s-L*.38,s+L*.38,3.75,.7,.25,0x1b1c1f);k.words('THE BODY ARCHITECT',s,4.1,.4,L*.62,WHITE,{out:.29});k.awning(-1e5,1e5,3.4,.4,1.8,0x4b4f53,12,.15)}
  if(k.south&&L>8){k.windows([-3,0,3],4.6,1.25,1.5,{...dark,frame:0x7a4a30,panes:[2,2]});k.part(-.4,.02,3.55,.85,6.4,.35,0x17181a);k.words('SIGREE',-.4,4.06,.62,3.9,0xd0402f,{out:.4});k.words('INDIAN CUISINE',-.4,3.68,.17,2.4,0xd9b45a,{out:.4});k.awning(-1e5,1e5,3.45,.4,2.1,0x7f8a4a,12,.15)
   k.part(4.4,.02,4.6,.95,.95,.08,WHITE)}}}
const WHITES={...plain,floors:4,high:2.75,wall:0xeeeeea,trim:WHITE,roof:0x9a5444,kind:1,bay:3.4,frac:.5,more(k){k.band(k.top-.1,.16,.7,0x7b5a4a,13,k.ends('ns'))}}
const FACEBRICK={...plain,floors:2,high:2.8,wall:0xb98a5a,brick:true,roof:0x6f6258,trim:WHITE,kind:1,bay:3.2,frac:.55,dark:1,more(k){k.band(k.top-.12,.2,.55,WHITE,13,k.ends('ns'))}}
const gabled=(wall,roof,trim)=>({...plain,floors:1,high:3.4,wall,roof,trim,kind:4,
 more(k){if(!k.road||k.l<8)return;for(let q of [-1]){let s=k.at(q*(k.l/2-2.6));k.saddle(s,2.5,3.3,3.1,5,roof,{trim:WHITE});k.gable('point',s,3.3,2.5,3.1,wall,WHITE,{w:.3});k.line([[s-1.2,4.4],[s+1.2,4.4]],.14,WHITE,.14);k.line([[s,4.4],[s,6]],.14,WHITE,.14);k.balcony([[s-1.7,0],[s-1.1,1],[s+1.1,1],[s+1.7,0]],0,{c:wall,high:3.2,slab:[.1,wall]});k.glass(s-1,s+1,1,1.7,0x4a4642,{bay:.7,frame:WHITE,out:1.06})}
  k.awning(k.at(-k.l/2+5.4),k.at(k.l/2),3.2,.5,1.9,roof,12,.12);k.posts(k.at(-k.l/2+5.4),k.at(k.l/2),2.6,0,2.7,.13,1.8,WHITE,13,1.67)}})

// ---------------------------------------------------------------- and west of it the clinic, dark grey villas with white gables and a balcony between them
const VILLA=(wall,more)=>({...plain,floors:2,high:3.4,wall,roof:0x4e5458,trim:WHITE,kind:1,bay:3.3,frac:.34,sill:.9,head:2.5,more(k){k.band(3.35,.18,.12,WHITE);k.band(k.top-.15,.2,.4,WHITE,13,k.ends('ns'));for(let e of [-1,1])k.part(e*(k.l/2-.2),.02,0,k.top-.2,.38,.08,WHITE);more?.(k)}})
const gables=(k,Q,wall)=>{for(let q of Q){let s=k.road?k.at(q):q;k.part(q,.02,0,k.top,5,.5,wall);if(k.road){k.saddle(s,2.6,k.top-.1,2,6,0x4e5458,{trim:WHITE});k.gable('point',s,k.top-.1,2.5,2,wall,WHITE,{out:.55,w:.3})}for(let y of [.9,4.3])k.part(q,.5,y,1.9,1.5,.07,WHITE),k.part(q,.55,y+.12,1.66,1.26,.05,0x3d464e)}}
const CLINIC=VILLA(0x55595f,k=>{if(k.road&&k.l>9)gables(k,[-k.l/2+3,k.l/2-3],0x55595f);if(k.south&&k.l>12){gables(k,[-k.l/2+3.4,k.l/2-3.4],0x55595f);k.balcony([[-k.l/2+6.2,0],[-k.l/2+6.2,2],[k.l/2-6.2,2],[k.l/2-6.2,0]],3.5,{c:WHITE,high:0,rail:[WHITE,.95],slab:[.25,WHITE]});k.posts(-k.l/2+6.4,k.l/2-6.4,3,0,3.3,.16,1.95,WHITE,13,1.79)}})

const ROWS=[
 row(8123,8794,HOUSE_),row(8118,8756,SHED),row(8118.4,8767,TOILETS),row(8138.4,8754.6,CABIN),row(8141,8778,SHELTER),row(8143.6,8805.4,SHELTER),
 row(8152,8690,GREYFLATS),row(8182,8706,HARRYS),row(8190,8707,HARRYS),row(8203,8707,CORNER),row(8195,8663,WHITES),row(8197,8686,WHITES),row(8170,8681,{...plain,floors:1,high:3.4,wall:0xd9d9d5,roof:0xb9bdbc,trim:WHITE}),
 row(8175,8769,FACEBRICK),row(8176,8796,FACEBRICK),...[[8153,8770],[8152,8785],[8192.5,8769],[8191.5,8796]].map(([x,z])=>row(x,z,{...FACEBRICK,floors:1,high:2.6,more:undefined})),
 row(8207,8768,gabled(0x5d6166,0x7d8589,WHITE)),row(8222,8768,gabled(0xe3e1d8,0xa9a59b,WHITE)),
 row(8048,8766,CLINIC),row(8068,8778,CLINIC),row(8068,8835,VILLA(0x6a727a)),
 // Kenilworth Road between Main Road and the station: iron roofed cottages behind white walls, grey flats, a stone house, white houses with black shutters
 ...[[7823,8717],[7836,8717],[7849,8720],[7868,8722]].map(([x,z],i)=>row(x,z,{...plain,floors:1,high:3.3,wall:i===1?0xe3e4e2:0xf0f0ec,roof:i===2?0x7f878b:0x959da0,trim:WHITE,kind:4})),
 row(7842,8762,{...block,flat:true,floors:4,high:2.85,wall:0xa39b90,trim:0xb3aca2,kind:1,bay:3.4,frac:.4,more(k){if(k.road)for(let i=1;i<4;i++)for(let q of [-.3,.2])k.balcony([[k.at(q*k.l-2.2),0],[k.at(q*k.l-2.2),1.5],[k.at(q*k.l+2.2),1.5],[k.at(q*k.l+2.2),0]],2.85*i,{c:0xa39b90,high:0,rail:[0x3a4046,.95],slab:[.35,0xb3aca2]})}}),
 row(7872,8757,{...plain,floors:2,high:3,wall:0xb09668,roof:0x6a4f42,trim:WHITE,kind:4,more(k){k.stone(0,5.8,.04,[0xb09668,0xa08657,0xbfa678,0x93794c])}}),
]

const CREEPER={h:2,t:1.2},CORNERHEDGE={h:1.8,t:1},PALINGS={h:1.8,col:0xaab0b2,piers:3,type:17},RAILS=0xaeb3b6,NAVYFENCE={h:1.95,col:RAILS,piers:3.2,low:[.75,DADO],type:17},CLIN={h:1.8,col:0xe9ebec,piers:3,low:[.6,0x5b6066]},BOARDS={h:1.9,col:0x565b61},FLATWALL={h:1.75,col:0xa9afb2,piers:3,low:[1.1,0x6e4a3e]},WHITEWALL={h:1.6,col:0xdfe2e2,piers:2.8,low:[1.05,0xecebe6]},COTTAGE={h:1.8,col:0x3a3f44,piers:3,low:[1.25,0xeeeeea]},TALL={h:2.2,col:0xc5bfb5,t:.2},GREYWALL={h:1.5,col:0x9b978f,t:.2},SHUT={h:1.8,col:0x23282a,type:17}
const FENCES=[
 // the station's own: navy with grey rails between its houses and on along Thomas Road
 [[8116.2,8761.6,'bars',NAVYFENCE],[8116.4,8763.8]],[[8117,8771.6,'bars',NAVYFENCE],[8117.6,8784.4]],
 [[8119.6,8804.8,'bars',NAVYFENCE],[8120.9,8806,'bars',NAVYFENCE],[8123.6,8828,'bars',NAVYFENCE],[8127.2,8859.6,'bars',NAVYFENCE],[8130,8860]],
 // north of the crossing: creeper over the wall along the line, pale palings and the hedge round the corner of Kenilworth Road
 [[8100.4,8500,'hedge',CREEPER],[8103.6,8550,'hedge',CREEPER],[8107.4,8602,'hedge',CREEPER],[8111.8,8658,'hedge',CREEPER],[8115.8,8706,'hedge',CREEPER],[8116.2,8734]],
 [[8095.4,8677,'bars',PALINGS],[8100.4,8676.6,'bars',PALINGS],[8101.8,8692,'bars',PALINGS],[8103.4,8712,'hedge',CORNERHEDGE],[8102.6,8726,'hedge',CORNERHEDGE],[8097,8736.6,'hedge',CORNERHEDGE],[8076.4,8737.6,'hedge',CORNERHEDGE],[8075.6,8729.6]],
 // the clinic: low wall and white rails on Kenilworth Road, tall grey boards round the car park
 [[8034.4,8767,'bars',CLIN],[8034.4,8750.4,'bars',CLIN],[8058,8750.8,'way',SHUT],[8063,8750.8,'bars',CLIN],[8083,8751.2,'panel',BOARDS],[8083.6,8772,'panel',BOARDS],[8084.4,8792,'panel',BOARDS],[8085,8812,'panel',BOARDS],[8085.4,8832,'panel',BOARDS],[8085.6,8851]],
 // the face brick flats: brown brick with grey rails, up to the ramp of the platform
 [[8149.7,8765.3,'bars',FLATWALL],[8147,8764.6,'bars',FLATWALL],[8147,8752,'bars',FLATWALL],[8168,8752.4,'way',SHUT],[8172.6,8752.6,'bars',FLATWALL],[8198.6,8753.4,'bars',WHITEWALL],[8204,8753.6,'way',SHUT],[8208,8753.7,'bars',WHITEWALL],[8215.4,8754,'bars',WHITEWALL],[8226.6,8754.4,'way',SHUT],[8231,8754.6,'bars',WHITEWALL],[8231.2,8758.4]],
 // the grey wall behind the car park
 [[8145.4,8703.6,'wall',GREYWALL],[8146,8712.4,'wall',GREYWALL],[8157.4,8709.6,'wall',GREYWALL],[8171,8709.6]],
 // Kenilworth Road, north side and south side
 [[7805.4,8727.4,'bars',COTTAGE],[7805.4,8733.2,'bars',COTTAGE],[7829,8733.8,'way',SHUT],[7833.4,8733.9,'bars',COTTAGE],[7855,8734.4,'wall',{h:1.8,col:0xe6e4dc}],[7862,8734.6,'wall',{h:1.8,col:0xe6e4dc}],[7862.2,8731.6]],
 [[7787.4,8745.4,'wall',TALL],[7788,8743.8,'wall',TALL],[7812,8744.4,'wall',TALL],[7834,8745,'way',SHUT],[7839,8745.1,'wall',TALL],[7853.4,8745.5,'wall',TALL],[7851.7,8755.1]],
]
const PIECES=[
 // concrete tubs with little trees along the station, bins, the board with its name on the platform side
 ...[8774.4,8777.6].map(z=>put('pot',8115.2,z,0xb9b0a2)),put('bin',8116.6,8783,0x2f7a4d),put('bin',8103.4,8769.4,0x2f7a4d),put('cabinet',8096.4,8753,0x6f7a74),
 // the grey cage where the way to the other platform begins
 box(8143.6,8146,8753,8757.4,2.35,2.5,0x8b9094),...T_.palisade([[8143.6,8757.4],[8143.6,8753],[8146,8753],[8146,8757.4]],0x9aa1a5,2.3),
 // timber posts and rails round the car park
 ...[[8144.6,8742],[8147.6,8742.3],[8150.6,8742.4],[8153.6,8742.5],[8144.2,8738.6],[8143.9,8735.2],[8143.6,8731.8]].map(([x,z])=>put('bollard',x,z,0x8a6b48,.75,.09)),...even(8160,8206,12).map(x=>put('bollard',x,8742.9+(x-8160)*.03,0x8a6b48,.75,.09)),
 put('pot',8186,8742.4),put('pot',8174,8742.2),...even(8659,8692,9).map(z=>put('bollard',8213.2,z,0xeceae4,.75,.11)),
 // no waiting on the station side, and boards that point to the clinic
 ...[[8104,8812],[8104.6,8826]].map(([x,z])=>put('sign',x,z,1,'nostop')),
]
const TREES=[
 // the flame trees and date palms on the islands, the Norfolk pine and the dark trees of the clinic, creeper and shrubs along the line
 [8101.4,8762,11,9,LIMBS],[8103,8778,10,8,LIMBS],[8105.4,8806,9,9,LEAFY],[8092,8757,9,6,PALM],[8089,8761.6,10,7,PALM],[8086.4,8757,8,6,PALM],[8080,8757.6,20,8,NORFOLK],[8070,8756,14,14,FIG],[8055,8757,13,13,LEAFY],[8040,8757,9,6,PALM],
 ...[8776,8786,8797,8808,8820,8832,8843].map((z,i)=>[8088+i%2,z,7.4+i%3*1.4,7,i%2?LEAFY:DENSE]),[8107.4,8846,9,6,PALM],[8122.4,8840,5,5,DENSE],[8121.4,8832,6,5,LEAFY],
 // north of the crossing
 [8097.6,8734.6,9,8,DENSE],[8092.4,8731.6,7,6,PALM],[8086,8733,8,6,PALM],[8080,8730.6,17,12,PINE],[8072,8734.6,8,8,DENSE],...[8662,8670,8679,8688,8697,8706,8715].map((z,i)=>[8114.8+i%2*.8,z,4.6+i%3,5,i%2?DENSE:LEAFY]),
 // the other side: oaks on the pavement before the face brick flats, trees in the car park, cork oaks on 2nd Avenue
 [8160.4,8750.8,12,13,FIG],[8176,8755.4,8,7,LEAFY],[8190,8755.6,7,6,LEAFY],[8142.4,8763,7,6,LEAFY],[8145.8,8768,8,7,LEAFY],[8158.6,8713.6,6,6,LEAFY],[8167,8713,4,4.4,DENSE],[8148.6,8716,7,7,LEAFY],[8143.8,8727,8,8,LEAFY],[8201,8742.8,3.4,3,0],[8169,8742.4,3.2,3,0],[8211,8688,10,11,LIMBS],[8211.4,8668,10,11,LIMBS],[8212,8652,9,9,FIG],
 // Kenilworth Road: the evergreens over the north wall, the row before the station
 [7812,8729.6,5,4.6,LEAFY],[7827,8730,5,5,LEAFY],[7845,8748.6,8,7,LEAFY],[7870,8749.6,6,6,LEAFY],[7898,8733.4,9,9,DENSE],[7905.6,8733,10,9,DENSE],[8008,8750.6,11,12,LIMBS],[8022,8751,11,12,LIMBS],
]
const BAY=0,strip=(x0,x1,z0,z1,to)=>{let [a,c]=at(x0,(z0+z1)/2),[b]=at(x1,(z0+z1)/2),[,d0]=at((x0+x1)/2,z0),[,d1]=at((x0+x1)/2,z1);return [a,b,d0,d1,to,1]}
// bays nose to tail are painted by hand: lines along x or along z, and cars in some of them
const strokes=[],cars=[],bay=(x0,z0,x1,z1,n,to)=>{let along=abs(x1-x0)>abs(z1-z0);for(let i=0;i<=n;i++){let t=i/n;strokes.push(along?[...at(x0+(x1-x0)*t,z0),...at(x0+(x1-x0)*t,z1),.1,BAY]:[...at(x0,z0+(z1-z0)*t),...at(x1,z0+(z1-z0)*t),.1,BAY]);if(i<n&&(i*7+n)%5<3)cars.push([...(along?at(x0+(x1-x0)*(i+.5)/n,(z0+z1)/2):at((x0+x1)/2,z0+(z1-z0)*(i+.5)/n)),to])}}
bay(8086.6,8778,8091.6,8841,24,-1);bay(8096.4,8782,8101.4,8834,20,1)
bay(8157,8713.4,8206,8718.4,18,'out');bay(8157,8726,8198,8731,15,'in');bay(8156,8737.2,8205,8741.8,18,'in')
// the zebra before the station's door has its zigzags, the crossing its yellow box
for(let [x0,z0,x1,z1] of [[8120.6,8742.6,8131.6,8742.8],[8131.6,8742.8,8131.6,8749.8],[8131.6,8749.8,8120.6,8749.4],[8120.6,8749.4,8120.6,8742.6],[8120.6,8742.6,8131.6,8749.8],[8131.6,8742.8,8120.6,8749.4]])strokes.push([...at(x0,z0),...at(x1,z1),.14,1])

road.build({areas:['kenilworth'],rows:ROWS,fences:FENCES.map(line),pieces:PIECES,trees:TREES.map(([x,z,...r])=>[...at(x,z),...r]),strokes,cars,
 gone:[at(8116,8773.6),at(8119.4,8776.4)],
 paved:[strip(8083.8,8102.4,8767,8850,4),strip(8102.4,8109.4,8766,8790,1),strip(8102.4,8110.4,8790,8806,1),strip(8102.4,8112.4,8806,8850,1),strip(8089,8106,8750.4,8766,1),strip(8113.6,8117.6,8750,8784,1),strip(8114.6,8119.6,8784,8806,1),strip(8143,8147,8751,8760,4),strip(8147,8199,8750.2,8752.2,4),strip(8172,8208,8709,8713.4,1),strip(8143,8213,8741.4,8743.6,4)],
 plain:[[24,140,-10.4,12],[296,350,-84,-4.5],[345,382,-46,-4.5],[262,382,4.5,110],[374,452,-92,-4.5],[374,470,4.5,18]]})

// ---------------------------------------------------------------- the side streets. Each runs away from Main Road; a line begins where the one in city/main-road-kenilworth.js ends, m(s,d)
const m=(s,d)=>main.spot(s,d)
const PALEWALL={h:1.85,col:0xe3e2dd,t:.2},SLAT={h:1.8,col:0x4a5158},REDBRICK={h:1.8,col:0x23282a,piers:4,low:[1.15,0x8a4a3a]},PRECAST={h:1.5,col:0xa3a5a0,piers:2.4,t:.12},PICKETS={h:1.6,col:0x5a5650},ICE={h:1.8,col:0xe9e9e4,piers:2.6,t:.14},IVY={h:1.7,t:.9},MESH={h:1.8,col:0x8b9094,post:0x8b9094},BROWNBRICK={h:1.4,col:0x7a4e40,brick:true},GREYBRICK={h:2.1,col:0xa5a7a8,brick:true},MINT={h:1.7,col:0xb9ccbd},WHITERAILS={h:1.6,col:0xeceeee,piers:3,type:17},GREENRAILS={h:1.7,col:0x2f4a3c,type:17}
const white=(wall=0xefefeb,roof=0x5b5d5e,floors=1,more)=>({...plain,on:undefined,floors,high:floors>1?2.9:3.2,wall,roof,trim:WHITE,kind:4,more})
const SIDE=[
 [[[7708.6,8403.7],[7699.3,8424.1],[7567.2,8724.4]], // Oak Avenue
  [[[34.6,6.7,'gate',SLAT],[40.4,6.2,'wall',PALEWALL],[61,5.8,'wall',PALEWALL],[62.6,6.9]],[[m(8400.6,30),'mesh',MESH],[62,-8.4,'mesh',MESH],[82,-8.4,'mesh',MESH],[101.6,-8.4,'mesh',MESH],[102.4,-16.4]]],
  [[41,18,{...white(0xf2f2ee,0x5b5d5e,2),flat:true}],[58,20,white()]],[[47,8,7,6,LEAFY],[53,8.4,8,7,LEAFY],[58,8,7,6,DENSE]]],
 [[[7722.2,8425.2],[7744.3,8406.1],[7762.3,8389.4],[7835.8,8323.7]], // Pine Road
  [[[m(8381.4,-54),'bars',{h:1.6,col:0x23282a,low:[.6,0x9aa0a2]}],[61,-6.3,'bars',{h:1.6,col:0x23282a,low:[.6,0x9aa0a2]}],[61,-9.4]],[[45.4,5.8,'wall',PALEWALL],[49.4,5.8]],[[56.6,5.8,'wall',PALEWALL],[66,5.8,'wall',PALEWALL],[66.4,12.4]]],
  [[65,16,white(0xe6ddb8,0x57524c,2)]],[[82,-8,10,6,PALM],[90,-8.4,10,6,PALM],[54,9.4,9,8,LEAFY],[62,9,9,9,LEAFY]]],
 [[[7774.1,8604],[7871.2,8600.8]], // Braeside Road
  [[[34,5.9,'hedge',IVY],[55.6,5.9,'hedge',IVY],[56,11.2]],[[[7807.3,8597.4],'panel',{h:1.7,col:0xc9c6bb}],[46,-5.4,'panel',{h:1.7,col:0xc9c6bb}],[85.6,-5.4,'panel',{h:1.7,col:0xc9c6bb}],[86.2,-12]]],
  [],[[13,-13,18,8,NORFOLK],[22,-5.2,9,10,LIMBS],[40,9,8,7,DENSE],[20,9,9,8,DENSE]]],
 [[[7759.7,8761],[7639.6,8739.1]], // Myrtle Road
  [[[m(8738,40),'bars',GREENRAILS],[66.6,5.7,'bars',GREENRAILS],[67,9]],[[30.4,-9.9,'wall',{h:2.2,col:0xa9a49a}],[35.8,-7.9]]],
  [[50,-14,white(0xeceeee,0x5f5148,2)]],[[42,7.6,6,6,DENSE],[48,7.4,5.6,6,DENSE],[55,7.6,6,6,DENSE],[62,7.6,5.6,6,DENSE]]],
 [[[7744.5,8838.5],[7736.5,8839.7],[7728.8,8842.8],[7706.7,8855.4],[7687.8,8865.6],[7653.3,8887.4],[7609.8,8915.2]], // Mains Avenue
  [[[[7681.7,8884.9],'bars',{h:1.8,col:0x23282a}],[73.4,-5.6,'bars',{h:1.8,col:0x23282a}],[84,-5.4,'way',{h:1.8,col:0x23282a}],[89,-5.4,'bars',{h:1.8,col:0x23282a}],[95,-5.4,'bars',{h:1.8,col:0x23282a}],[95.4,-13]],[[54.4,7.5,'bars',GREENRAILS],[54.6,5.6,'bars',GREENRAILS],[59,5.6]],[[67.8,5.6,'bars',GREENRAILS],[72,5.6,'wall',{h:1.6,col:0x9d9a92}],[95.4,5.6,'wall',{h:1.6,col:0x9d9a92}],[96,9.2]]],
  [[88,-18,white(0xe6dcc4,0x8e4438)],[81,15,white(0xb9c3cf,0x8f979b,2)]],[[76,-8.6,8,7,PALM],[62,9,19,9,NORFOLK],[70,8.4,9,6,PALM],[91,-8,7,7,LEAFY]]],
 [[[7744.5,8838.5],[7752.5,8837.7],[7796,8838.4],[7830.4,8841],[7854.5,8842.4],[7911.4,8843.7]], // Summerley Road
  [[[60.6,6.9,'bars',WHITEWALL],[61,5.5,'bars',WHITEWALL],[86.4,5.5,'bars',WHITEWALL],[87,6.7]],[[41.6,-5.2,'mesh',MESH],[73.6,-5.2]]],
  [],[[64,7,6,5,LEAFY],[80,7.4,6,6,LIMBS],[92,-8,8,8,DENSE]]],
 [[[7718.6,8989.1],[7851,8992.8],[7876.4,8989.5],[7964.5,8977.1]], // Cumnor Avenue
  [[[43,-5.5,'wall',PALEWALL],[52,-5.5,'way',{h:1.7,col:0x5a3426}],[57,-5.5,'wall',PALEWALL],[74,-5.5,'wall',PALEWALL],[74.4,-16.8]],[[m(8983.4,-11),'bars',REDBRICK],[13.4,6,'bars',REDBRICK],[76.6,6,'bars',REDBRICK],[77.2,12.5]]],
  [[76,-20,white(0xf0f0ed,0x45474a,2)],[84,18,white(0xe9e4d8,0x6a5a50)]],[...[42,48.4,55,61,67.6,73].map((s,i)=>[s,8.4,7.4+i%3,7,i%2?LEAFY:DENSE])]],
 [[[7708.7,9062.5],[7789.3,9064.6]], // Hillbrow Road
  [[[34,-5.5,'wall',PRECAST],[52.4,-5.5,'wall',PRECAST],[53,-12.2]],[[[7738.2,9069.0],'panel',PICKETS],[48.4,5.6,'panel',PICKETS],[49,15.4]]],
  [[62,-17,white(0xeceae4,0x6f6a62,2)],[59,20,white(0xc9cdd0,0x7b7a74)]],[[26,-7.6,8,8,DENSE],[44,8.4,9,8,LEAFY],[38,8,7,7,LEAFY]]],
 [[[7700.3,9153.8],[7746.9,9158.5],[7759.6,9157.9],[7797.3,9153],[7852.7,9146.5]], // Auburn Road
  [[[33.6,-9.4,'wall',GREYBRICK],[34.8,-5.6,'wall',GREYBRICK],[60,-5.6,'wall',ICE],[72.6,-5.6,'wall',ICE],[73.2,-7]],[[m(9148.4,-36),'wall',MINT],[46.4,7.4]]],
  [[59,8,white(0xdfe6e0,0x5f7a62)],[59,-14,white(0xe9e4d8,0x6d6259)]],[[88,-9,14,6,NORFOLK],[96,-10,15,6,NORFOLK],[50,-9,6,6,LEAFY]]],
 [[[7687.5,9178.9],[7661,9091.2],[7644.6,9035.4]], // Bisset Road
  [[[3.6,-9.2,'bars',WHITERAILS],[4,-4,'bars',WHITERAILS],[40.4,-4,'bars',WHITERAILS],[41,-10.7]]],
  [],[[30,-6,6,6,LEAFY],[24,5.2,6,4,LEAFY],[31,5.2,6,4,LEAFY]]],
 [[[7692.2,9243.3],[7876.8,9244.2]], // Indian Road
  [[[m(9223.4,-36),'wall',ICE],[57,-5.4,'wall',ICE],[73.4,-5.4,'wall',ICE],[74,-14.6]],[[m(9237.4,-40),'bars',{h:1.7,col:0x35606a,low:[.8,0x9a5a46]}],[79.4,6.4,'bars',{h:1.7,col:0x35606a,low:[.8,0x9a5a46]}],[79.8,13.2]]],
  [[65,-18,{...white(0xf3f3f0,0x9a5a4a),more(k){if(k.road&&k.l>6)k.gable('curl',k.at(0),3.1,2.6,2.2,0xf3f3f0,WHITE)}}]],[[45,9.4,9,10,LIMBS],[56,9.6,9,10,LIMBS],[67,9.4,9,10,LIMBS],[52,-8,6,6,LEAFY]]],
 [[[7691.3,9273.5],[7684.8,9275.3],[7678.8,9279.8],[7658.8,9303.1],[7634.2,9334.1],[7595.6,9389.4]], // Aliwal Road
  [[[[7662.4,9288.9],'wall',PALEWALL],[37.4,6.4]],[[46.4,6.4,'wall',PALEWALL],[64.4,6.4,'wall',PALEWALL],[65,15]],[[38,-5.6,'wall',BROWNBRICK],[65,-5.6,'wall',BROWNBRICK],[65.6,-9.2]]],
  [],[...[36,48,54,60].map((s,i)=>[s,5,9+i%2,8,FIG]),[46,-8,8,8,LEAFY],[56,-8.4,8,8,LEAFY]]],
 [[[7771,9576],[7746.7,9576.8],[7740.1,9576.8],[7732.5,9575.6],[7725.8,9573.6],[7718,9570.4],[7711,9566.5],[7679.5,9543.2],[7628.5,9503.5]], // Riverstone Road
  [[[43,6.8,'bars',{h:1.7,col:0xa3aaac,type:17}],[84,6.8,'bars',{h:1.7,col:0xa3aaac,type:17}],[84.4,9.4]]],[],[[60,9,8,8,LEAFY],[72,8.8,8,8,DENSE]]],
]
for(let [axis,fences,rows,trees] of SIDE){let r=CITY.streetKit(axis),own=([p,...q])=>Array.isArray(p)?[...r.along(...p),...q]:[p,...q];r.build({areas:['kenilworth'],rows,trees,fences:fences.map(l=>l.map(own))})}

// The rule paints two zebras across the island at the crossing, where there are none
;(CITY.local||=[]).push((area,i,j,data)=>{if(area!=='kenilworth'||i!==16||j!==17||!data.marks)return
 data.marks=data.marks.filter(([x,z,,,w])=>!(w>.5&&x>8097&&x<8115&&z>8746&&z<8753))})
}
