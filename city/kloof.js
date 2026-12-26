'use strict'
// Kloof Street from Buitensingel up to Bellevue Street. The road, its bays and its paint were measured on pictures from
// above, the buildings read off street pictures by eye; the pictures were only looked at. Shop names are plain lettering.
// Places are [s, d]: metres uphill from Buitensingel, and metres to the right of the line that the map has for the street,
// below zero on the left. city/road-kit.js lays the road, city/bowl-fronts.js dresses the buildings, and city/kloof-plots.js has
// what was built by hand beside them: the church, the school, garden walls with their gates, trees and yards.
{
const {old,late,plain,glassy,iron,deck,WHITE}=CITY.fronts,BLACK=0x232528,GREY=0xaeb3b6
// a house with a tiled roof, or an iron one, and one with a lean-to over its door
const house={look:'manor',floors:1,brick:false,rails:false,cover:0,bay:2.9,frac:.42,sill:.75,head:2.45,high:3.3,top:0,flat:false,shops:false,dark:0,trim:WHITE,roof:0x9a4c36},tin={iron:1,roof:0x8d9492}
// a deep cottage: the ridge over its front rooms runs along the street, a lower roof lies behind
const cottage=({stoep,crown,signs,more,belt,wallAt,...f},deep=7.4)=>({...f,stoep,crown,signs,more,belt,wallAt,gable:1,back:[deep,{...f,gable:0,high:f.high-.8}]})
const porch=(colour,lean,more)=>({colour,lean,column:'slim',deep:1.9,...more})
// What fronts can have besides, for `more`; all() puts several together. Along a wall is counted from its middle, to the
// right of someone who looks at it: uphill on the left-hand side of the street, downhill on the right-hand side.
const all=(...list)=>(e,m,put)=>{for(let f of list)f(e,m,put)},on=(least,f)=>(e,m,put)=>{if(e.l>least)f(e,m,put)}
// uprights over its whole length: how many gaps between them, how wide, how far out, from which height to which
const uprights=(n,w,out,y0,y1,col)=>on(3,(e,m,put)=>{for(let i=0;i<=n;i++)put((i/n-.5)*(e.l-w),.01,y0,y1-y0,w,out,col)})
// slats on beams and posts: [from, to] along, [from, to] out of the wall, the height of its foot and its own height. With its
// far edge behind the wall it stands on the roof, otherwise on the pavement.
const pergola=([a,b],[o,p],y,h,col,{post=col,every=3.2,slat=.5}={})=>on(b-a-.5,(e,m,put)=>{
 let n=Math.max(1,Math.round((b-a)/every)),k=Math.round((b-a)/slat),street=p>0
 for(let i=0;i<=n;i++)for(let q of street?[p-.2]:[o+.1,p-.2]){let x=a+(b-a)*i/n,foot=street?put.ground(x,q)-.1:y;put(x,q-.06,foot,y+h-foot,.12,.12,post);if(street)put.solid(x,q,.08)}
 for(let q of [o+.05,p-.25])put((a+b)/2,q,y+h,.16,b-a+.2,.12,col)
 for(let i=0;i<=k;i++)put(a+(b-a)*i/k,o,y+h+.16,.1,.07,p-o,col)})
// plaster between windows that have a surround of the wall's own brick
const panels=(bay,frac,edge,rows,h,col)=>on(6,(e,m,put)=>{let n=Math.max(1,Math.floor(e.l/bay+.5)),bw=e.l/n,w=bw*(1-frac)-2*edge
 for(let i=0;i<=n;i++)for(let y of rows)put((i/n-.5)*e.l+(i?i<n?0:-w/4:w/4),.01,y,h,i%n?w:w/2,.05,col)})
// flaps beside every window, where the wall itself has its windows: at which heights, how high and wide
const shutters=(bay,frac,rows,h,col,w=.4)=>on(bay,(e,m,put)=>{let n=Math.max(1,Math.floor(e.l/bay+.5)),bw=e.l/n;for(let i=0;i<n;i++)for(let y of rows)for(let k of [-1,1])put(((i+.5)/n-.5)*e.l+k*(bw*frac/2+w/2+.08),.01,y,h,w,.05,col)})
// corner stones up to this height
const quoins=(h,col,w=.5)=>on(3,(e,m,put)=>{for(let k of [-1,1])for(let i=0,y=0;y<h-.4;i++,y+=.46){let b=i%2?w:w*.62;put(k*(e.l-b)/2,.01,y,.42,b,.05,col)}})
// parasols on the pavement or a terrace: [along, out], how high they stand
const parasols=(list,y,h,r,col)=>(e,m,put)=>{for(let [a,o] of list)if(Math.abs(a)<e.l/2){let g=y??put.ground(a,o);put(a,o-.03,g,h,.06,.06,0x6b6e72);for(let k=0;k<3;k++)put(a,o-r*(1-k*.3),g+h-.32+k*.14,.15,r*2*(1-k*.3),r*2*(1-k*.3),col)}}

const LOWER=[
 // from Buitensingel up to Union Street, left-hand side. The flats with the McDonald's are in city/bowl-towers.js
 [103,-9.2,{...plain,floors:1,high:7.7,wall:0xa9623f,brick:true,trim:0x77787a,bay:2.9,frac:.94,kind:3,sill:5.4,head:6.5,top:.5,way:.1,bare:1,shops:false,belt:[[6.55,8.25,.4,0x6f7173]],signs:[[.42,7.4,11,1,'Jubilee Community Church',.46,0x6f7173]],doors:[[.13,0,3.4,2.7,0x2a2d30,3]]}],
 [125,-9.2,{...old,look:'flats',floors:1,high:4.2,top:.5,wall:0xe9e2cc,trim:WHITE,bay:3,frac:.6,bare:1,shops:false}],
 [153,-5.8,{...plain,floors:3,high:3.5,wall:0xefeee9,trim:0xf5f4f0,bay:3.5,frac:.84,kind:3,sill:.5,head:2.9,top:.5,board:0x1f2022,slab:0x1f2022,cover:1,shops:['Clothing Store','Fashion Studio'],more:uprights(4,.55,.2,3.5,10.7,0xe2dfd6)}],
 [175,-5.4,{...late,floors:2,high:4.7,wall:0x777a7e,trim:0xdcd6c6,bay:2.8,frac:.6,kind:1,sill:.45,head:4.1,top:1,board:0x2b2d30,slab:0x2b2d30,cover:1,shops:['Clothing Store']}],
 [194,-10.4,{...plain,floors:3,high:3.1,wall:0xeeece6,trim:0xf3f2ee,roof:0xa4503a,flat:false,top:0,bay:4.4,frac:.52,shops:false,belt:[[2.7,3.95,.05,0x8b8d92],[5.8,7.05,.05,0x8b8d92]]}],
 [222,-11.2,{...late,dark:1,floors:1,high:4.6,wall:0xeeedea,trim:WHITE,board:0x1d1e20,slab:0xf4f3ef,cover:1,shops:['Montreal Bagels','Unframed Ice Cream','Clothing Store'],back:[10.3,{...plain,floors:3,high:3.1,wall:0xefeeea,trim:WHITE,roof:0xa4503a,flat:false,top:0,rails:'solid',whole:true,shops:false}]}],
 [245,-9.8,{...late,floors:1,high:4.4,wall:0x2b2c2f,trim:0x3a3027,top:.25,board:0x2a2622,shops:['|restaurant'],balustrade:[4.6,.95,0x1f2022,'bars'],signs:[[.3,3.95,2.7,.55,'Poke Co',[2.42,2.5],0x9fd0c4],[.68,3.95,4.4,.55,'La Parada',[2.42,2.5],0x2a2622]],
  more:all(on(9,(e,m,put)=>{put(0,.01,3.58,.72,e.l+.4,2.42,0x2e2a27);for(let a of [-e.l*.36,e.l*.05,e.l*.3])for(let [x,y,w,h] of [[-.85,0,.16,2.75],[.85,0,.16,2.75],[0,2.75,1.86,.16]])put(a+x,.02,y,h,w,.16,0xb07a34)}),pergola([-9.5,-1],[-6.5,-1.2],4.5,2.6,0x1f2022,{slat:2.8})),
  back:[8,{...late,floors:4,high:3.35,wall:0x3c3e43,trim:0x2b2d30,kind:1,bay:3.4,frac:.5,top:0,shops:false,more:on(6,(e,m,put)=>{put.sheet(0,.07,10.6,2.4,e.l-1,0x20262b,'glass');put(0,-3,13.35,.35,e.l+1.2,4.2,0x2b2d30)})}]}],
 // a pizza place and its neighbours in one low white house, red from the knee down
 [280,-8.8,{even:1,cut:[
  [260,276,{...old,look:'flats',floors:1,high:5.4,top:0,wall:0xf1f0ee,trim:0xb8913f,bay:2.3,frac:.62,sill:.95,head:3.1,bare:1,shops:false,belt:[[-1.2,.9,.04,0xb8352c],[5.1,5.4,.16,WHITE]],balustrade:[5.4,1,WHITE],signs:[[.2,3.9,1.9,1.2,'The Corner Cafe',.1,0xf1f0ee]]}],
  [276,282.4,{...late,floors:1,high:5.4,top:0,wall:0xb02f26,trim:0x8f2620,board:0xb8302a,shops:['I Love NY Pizza'],belt:[[5.1,5.4,.16,WHITE]],crown:[[.68,3.4,1.15,'point']],balustrade:[5.4,1,WHITE],awnings:[[.36,4,3.5,1.4,[0xc23a30,0xefece6]]]}],
  [282.4,295,{...old,look:'flats',floors:1,high:5.4,top:0,wall:0xf1f0ee,trim:WHITE,bay:2.2,frac:.78,kind:4,sill:1.75,head:3.4,way:.3,bare:1,shops:false,belt:[[-1.2,1.65,.04,0xb8352c],[5.1,5.4,.16,WHITE]],balustrade:[5.4,1,WHITE]}]]}],
 // the pub in the shade of the plane trees: glass between black posts on a red wall, then its black way in
 [294,-9.1,{...glassy,floors:1,high:3.1,wall:0x232527,trim:0x1c1d1f,sill:1.5,head:2.85,top:.2,bare:1,shops:false,belt:[[-1,.95,.05,0xb8352c],[.95,1.5,.06,0xefeeea]]}],
 [304,-9.6,{...late,floors:1,high:2.75,wall:0x26282a,trim:0x1c1d1f,kind:0,top:.15,way:.4,bare:1,shops:false,signs:[[.45,3.5,6.2,1.1,'Tigers Milk',[-.2,.06],0x1b1c1e]],belt:[[-1,.7,.04,0x4a3426]]}],
 [318,-20.6,{cut:[[260,307.8,{...late,floors:1,high:3.8,wall:0x3a3b3f,trim:0x2a2b2e,shops:false}]]}],
 [339,-11.6,{gone:1}],
 [382,-12.6,{...old,look:'flats',floors:1,high:4.4,wall:0xf0efec,trim:WHITE,top:0,flat:false,roof:0x74777b,kind:4,frac:.3,bare:1,shops:false,way:.12,belt:[[-1,1,.05,0x8a4b35,20],[4.1,4.4,.2,WHITE]]}],
 [410,-11.6,{cut:[
  [380,399.6,{...glassy,floors:1,high:3.9,wall:0x35513f,trim:0x4a6a55,board:0x2f4a3a,shops:['Zuney'],more:pergola([-3.9,3.9],[.1,3.4],0,3,0x7a5636,{post:0x5f432b}),back:[2.2,{...late,floors:3,high:3.5,wall:0x6c665f,trim:WHITE,kind:3,bay:3.4,frac:.8,shops:false}]}],
  [399.6,412.8,{...glassy,floors:1,high:3.9,wall:0x8f8a80,trim:0xe9e7e1,board:0x33353a,shops:['Blondie','Blondie'],stoep:deck(0xefede7,{column:'square',rail:'bars',paint:0x6b4a2e,slab:0xefede7,deep:3.2}),more:all(pergola([-3,6],[-3,-.4],4.2,2.7,0x7a5636),parasols([[-3.6,1.7],[0,1.7],[3.4,1.7]],null,2.6,1.35,0xe2b32c)),back:[4,{...late,floors:3,high:3.5,wall:0x6c665f,trim:WHITE,kind:3,bay:3.4,frac:.8,shops:false,more:uprights(4,.45,.3,0,10.6,0xefede7)}]}],
  [412.8,450,{...glassy,floors:1,high:4.1,wall:0xe6e4de,trim:0xe9e7e1,board:0x33353a,shops:['Garden Cafe','Wine Bar'],stoep:deck(0xe9e7e1,{column:'square',rail:false,slab:0x77797c,deep:2.6}),back:[4,{...late,floors:3,high:3.5,wall:0x6c665f,trim:WHITE,kind:3,bay:3.4,frac:.8,shops:false,more:uprights(5,.45,.3,0,10.6,0xefede7)}]}]]}],
 [445,-8,{...old,look:'late',dark:1,floors:2,high:4.1,wall:0xf0efec,trim:0xf5f4f0,kind:0,top:.35,board:0x4a2622,shops:['Izakaya','Sake Bar'],doors:[[.2,4.2,1,2.5,0xa32a7c],[.5,4.2,1,2.5,0xa32a7c],[.8,4.2,1,2.5,0xa32a7c]],signs:[[.65,6.1,2.3,1.1,'Joy',.08,0xf0efec]],belt:[[8.05,8.3,.2,WHITE]],
  more:on(7,(e,m,put)=>{for(let k of [-.3,0,.3]){put(k*e.l,.02,4.12,.06,1.5,.5,0xa32a7c);for(let i=0;i<7;i++)put(k*e.l+(i-3)*.23,.46,4.15,.9,.03,.03,0xa32a7c);put(k*e.l,.45,5.02,.05,1.5,.05,0xa32a7c)}})}],
 [457,-8,{cut:[[440,456.6,{...old,look:'flats',floors:2,high:3.9,wall:0xf3f2ee,trim:WHITE,bay:3,frac:.36,top:0,board:0x4a2622,bare:1,shops:false,belt:[[-1,1,.03,0x4a2622]],crown:[[.5,4.4,3,'point']]}],
  [456.6,470,{...old,look:'flats',floors:2,high:3.9,wall:0xf3f2ee,trim:WHITE,bay:2,frac:.34,top:.3,bare:1,shops:false,stoep:deck(WHITE,{column:false,rail:'balusters',deep:1.6}),crown:[[.24,3.4,2.4,'round']],more:on(4,(e,m,put)=>put(-.26*e.l,.1,8.6,1,1,.1,0x2b2d30))}]]}],
 [466,-12,{...house,floors:2,high:3.7,wall:0xf1f0ec,trim:0x7a2a2a,...tin,bare:1,shops:false,terrace:{deep:2.2,base:0xe9e7e1},stoep:porch(WHITE,0xb9bdbf,{rail:'lace'}),belt:[[3.05,3.5,.06,0xf1f0ec]]}],
 [474,-11.6,{...house,floors:2,high:3.7,wall:0xc9ccd0,trim:WHITE,...tin,bare:1,shops:false,terrace:{deep:2.2,base:0xd9d9d6},stoep:porch(WHITE,0xb9bdbf,{rail:'lace'})}],
 [495,-12.2,{cut:[[480,492.6,{...house,bare:1,floors:2,high:3.4,wall:0x9aa88f,trim:0x3a2c26,roof:0x6e6a66,bay:2.6,more:shutters(2.6,.42,[.7,4.1],1.8,0x3a2c26)}],[492.6,498.4,{...house,bare:1,wallAt:14.4,floors:2,high:3.2,wall:0x4a382e,trim:WHITE,roof:0x6e6a66,bay:2.8}],[498.4,510,{...house,bare:1,floors:2,high:3.4,wall:0x9aa88f,trim:0x3a2c26,roof:0x6e6a66,bay:2.6,more:shutters(2.6,.42,[.7,4.1],1.8,0x3a2c26)}]]}],
 [508,-6,{...old,wallAt:8.1,floors:2,high:4.1,wall:0x2f3034,trim:0x46484c,board:0x1f2022,shops:['Cocktail Lounge'],stoep:iron(0x232427,{roof:0x3a3c40,slab:0x2b2d30}),crown:[[.5,3.6,1.5,'point']]}],
 [522,-18,{...house,wall:0xf0eee8,roof:0xc0603a}],
 // number 89: an open porch, the white villa, and a hairdresser in front of its uphill end
 [545,-7.4,{cut:[[525,535.5,{...old,bare:1,look:'flats',floors:1,high:4.4,wall:0xf1f0ec,trim:WHITE,top:.25,kind:0,shops:false,doors:[[.5,0,2.2,3,0x3a3c3f,2]],belt:[[3.95,4.4,.16,WHITE]]}],
  [535.5,550,{...house,bare:1,floors:2,high:3.7,wall:0xf1f0ec,trim:WHITE,roof:0x8b8d90,bay:3.1,frac:.34,crown:[[.84,4.6,2.7,'point']],belt:[[3.5,3.75,.12,WHITE],[6.95,7.4,.22,WHITE]],more:all(shutters(3.1,.34,[.75,4.45],1.7,0xb9bdc0),quoins(6.9,0xdcdad4))}],
  [550,565,{...glassy,floors:1,high:3.7,wall:0xf1f0ec,trim:0xe6e6e3,board:0xf1f0ec,shops:['Hair Salon'],back:[5,{...house,floors:2,high:3.7,wall:0xf1f0ec,trim:WHITE,roof:0x8b8d90}]}]]}],
 [565,-14.2,{...house,bare:1,high:3.3,wall:0xf4f2ee,roof:0x77797c}],
 [590,-10,{...house,bare:1,wallAt:11.6,floors:2,high:3.5,wall:0xc3ad8c,trim:0xe9dfcc,roof:0x4a3a30,bay:3.6,frac:.6,kind:1,dark:1,stoep:deck(0xc3ad8c,{column:'square',floors:2,rail:'bars',paint:0x3a3026,slab:0xc3ad8c,roof:0x4a3a30,deep:2.1}),back:[13,{...house,floors:1,high:3.4,wall:0xc3ad8c,flat:true,top:.5,roof:undefined}]}],
 [609,-6.4,{...old,look:'flats',floors:1,high:4.4,wall:0xf1f0ec,trim:WHITE,top:.75,board:0xf1f0ec,shops:['Concept','|store','Cape Vaporium'],back:[8,{...house,high:5.6,wall:0xf1f0ec,trim:WHITE,roof:0xb9ad98,crown:[[.5,7,3,'point']]}]}],
 [624,-5,{...old,wallAt:7.5,turn:[1,2.4,'Weltevreden Street'],floors:2,high:3.9,wall:0xf1f0ec,trim:WHITE,kind:4,board:0x2a2b2e,shops:['Ricks Cafe','|restaurant'],stoep:iron(0x26312c,{roof:0x3a3d40}),crown:[[.24,3.4,2,'curl'],[.78,3.4,2,'curl']],more:parasols([[-2.4,-3.2],[1.8,-3.4]],7.7,3.3,1.3,0xb8322a)}],
 // a supermarket at the back of its car park, and the low office block at the uphill end of that
 [670,-23.2,{cut:[[630,686.6,{...late,within:9,plan:0xe3e4e4,floors:1,high:6.4,wall:0xc9cacb,trim:0xb5b6b6,kind:0,top:.3,board:0x2b2d2f,slab:0x55575a,cover:1,shops:['Minas','Moes Kitchen','Debonairs Pizza','The Pool Store',' '],belt:[[4.7,6.7,.3,0xd3d4d2]],signs:[[.3,5.7,13,1.8,'Checkers',.36,0xd3d4d2],[.74,5.7,8,1.3,'Liquor Shop',.36,0xd3d4d2]]}],
  [686.6,705,{...late,floors:1,high:4.4,wall:0xbfbdc6,trim:0xd6d5da,top:1.1,board:0x1d2a4d,slab:0x1d2a4d,cover:1,shops:['Seeff','|estate agency'],signs:[[.5,4.95,6,.6,'Palmhof Centre',.06,0xbfbdc6]]}]]}],
 // and right-hand side
 [31,10.4,{cut:[[0,31,{...late,floors:8,high:3.15,wall:0xd7d6d2,trim:0xf0efeb,kind:3,bay:2.6,frac:.94,sill:.9,head:2.5,rails:'rail',whole:true,reach:.8,board:0x2b2a2b,slab:0x2f3134,cover:1,shops:['Mexican Kitchen','Vintage Clothing']}],
  [31,62,{...late,floors:8,high:3.15,wall:0xd7d6d2,trim:0xf0efeb,kind:3,bay:2.6,frac:.94,sill:.9,head:2.5,board:0x8d9092,slab:0x2f3134,cover:1,shops:['Clothing Store','Design Studio'],belt:[1,2,3,4,5,6,7].map(k=>[k*3.15+2.55,k*3.15+2.7,.75,0xb9bdc0])}]]}],
 [78,11,{...late,floors:2,high:4.4,wall:0x232527,trim:0x3a3c40,bay:3.9,frac:.9,kind:3,sill:.9,head:3.5,top:.3,board:0x17181a,shops:['|studio'],signs:[[.6,10.9,11,3,'Museum of Illusions',[-.5,-.35],0x1f3f8a]],more:on(12,(e,m,put)=>{for(let k of [-4,0,4])put(.1*e.l+k,-.62,8.8,3.4,.14,.1,0x2a2c2f)}),back:[22,{...late,floors:2,high:3.8,wall:0x3a3c40,shops:false}]}],
 [106,11.4,{...glassy,floors:1,high:4.3,wall:0xb9b6b0,trim:0xc9c6c0,board:0x2a2b2d,shops:['Kitchen & Bar','Terrace Restaurant'],stoep:deck(0xb9b6b0,{column:'square',rail:'glass',deep:2.6}),back:[7,{...late,floors:3,high:3.6,wall:0x86604f,brick:true,trim:0xa06a3c,kind:1,bay:2.9,frac:.4,sill:.2,head:3.2,shops:false}]}],
 [120,6,{...glassy,floors:1,high:3.5,wall:0x232425,trim:0x1b1c1d,sill:1.15,head:3,top:.25,way:.15,bare:1,shops:false,signs:[[.36,3.3,2.8,.46,'Vodka Bar',.1,0x232425]]}],
 // an old villa on its terrace, black from the ground to the gable
 [136,10.6,{...old,look:'flats',floors:1,high:5.1,lift:.95,wall:0x2a2b2e,trim:0xb9812f,bay:2.86,frac:.42,kind:4,sill:.95,head:3.4,way:.5,top:.75,bare:1,shops:false,terrace:{deep:4,base:0x26272a,rail:0x17181a},belt:[[4.75,5.1,.22,0x232427]],crown:[[.5,5.6,3.3,'curl']],signs:[[.5,7.75,2.3,.62,"Rita's",.1,0x2a2b2e]],
  more:on(12,(e,m,put)=>{put.sheet(0,.1,5.95,1.15,1,0x101214,'plain');for(let k of [-1,1])pergola(k<0?[-6.9,-3]:[3,6.9],[-6.4,-.5],5.2,2.6,0x8a4030,{post:0x1c1d1f})(e,m,put)}),back:[14.5,{...late,floors:1,high:4.6,wall:0xe6e4df,shops:false}]}],
 [150,11,{...old,floors:2,high:3.6,wall:0xf0efeb,trim:0x26282b,board:0x232527,slab:0x232527,cover:1,shops:['Coffee Bar']}],
 [165,11.6,{...late,floors:2,high:4.2,wall:0xc3c4c2,trim:0xb9baba,kind:0,board:0xb5302a,slab:0xb5302a,cover:1,shops:['KwikSpar','KwikSpar','Bottle Store'],more:on(15,(e,m,put)=>{for(let i=0;i<4;i++)put.sheet((i-1.5)*e.l/4,.07,5.1,2.5,e.l/4-1,0x3d4044,'iron')})}],
 [185,21,{...house,floors:2,high:3.4,wall:0xe9e6de,roof:0x77797c}],
 // an old school with two storeys of glass on top
 [221,8.8,{...old,look:'manor',floors:2,high:4.4,wall:0x9c4f38,brick:true,trim:0xf0eee8,bay:3.1,frac:.42,kind:4,sill:.95,head:3.4,way:.5,top:.5,bare:1,shops:false,crown:[[.5,7,2,'point']],belt:[[-1.8,.72,.14,0xa98a5f,25],[8.4,8.85,.12,0xefece4]],more:panels(3.1,.42,.32,[.95,5.35],2.6,0xefece4),
  back:[3,{...glassy,floors:4,high:3.75,wall:0x5a5d61,trim:0x6a6d71,shops:false}]}],
 [256,8.2,{...plain,floors:4,high:3.1,wall:0xd9a94a,trim:0xf0e6cf,bay:3,frac:.6,rails:'solid',whole:true,reach:1.2,board:0x26282a,slab:0x2a2c2e,cover:1,shops:['vida e caffè','Health Food','Sushi Bar','Egghead Diner']}],
 // three storeys of dark glass in a white frame, and the white tower behind them
 [290,11.4,{...glassy,floors:3,high:3.6,wall:0xf0efec,trim:0xf3f2ee,bay:2.7,frac:.86,sill:.1,head:3.5,top:.5,board:0x2a2627,shops:["Nando's",'|restaurant',"Nando's"],more:on(12,(e,m,put)=>{uprights(6,.7,.5,3.7,10.4,0xf1f0ec)(e,m,put);put(0,.01,10.3,1,e.l,.52,0xf1f0ec)}),
  back:[6,{...late,floors:8,high:3.1,wall:0xf1f0ee,trim:0xf1f0ee,kind:1,bay:2.7,frac:.36,sill:.7,head:2.6,shops:false}]}],
 [350,5.8,{cut:[[310,375,{...late,wallAt:7.6,floors:3,high:4.1,wall:0xa3a5a6,trim:0x8d9093,kind:3,bay:3.6,frac:.9,sill:.3,head:3.2,top:.3,board:0x3a3c40,shops:['Starbucks','Gelato','Kauai','Sushi Box','Wellness Warehouse','Coffee Bar','Pharmacy'],stoep:deck(0x33363a,{column:false,rail:'bars',deep:2.1,slab:0x8d9093}),
   signs:[[.9,8.3,9.2,1.15,'Edge Gym',[2.02,2.12],0xf1f1ee],[.735,8.25,7.4,1,'Lifestyle on Kloof',[2.02,2.12],0xd9dbda],[.59,8.25,7.4,1,'Gelato',[2.02,2.12],0xd9a92c],[.45,8.25,7.4,1,'Sushi Box',[2.02,2.12],0xb8342c],[.31,8.25,7.4,1,'Pharmacy',[2.02,2.12],0xeeeeea]],
   more:on(30,(e,m,put)=>{ // steel posts up to the slats that shade the top storey
    let n=Math.round(e.l/8.2);for(let i=0;i<=n;i++){let a=(i/n-.5)*(e.l-.5),g=put.ground(a,2.1)-.1;put(a,2,g,13.1-g,.17,.22,0x2c2f33);put.solid(a,2.1,.12);put(a,0,12.85,.16,.12,3.5,0x2c2f33)}
    for(let k=0;k<7;k++)put(0,.25+k*.48,13+k*.09,.06,e.l+.6,.34,0x3a3d41)})}],
  [375,390,{...late,floors:3,high:4.2,wall:0xa9abad,trim:0xb9bbbd,kind:0,shops:false,signs:[[.5,10.6,6.4,1.2,'Clicks',.12],[.5,9,6.4,1.2,'Woolworths Food',.12],[.5,7.4,6.4,1.2,'Wellness Warehouse',.12,0xeeeeea]],more:on(9,(e,m,put)=>{for(let a of [-4,4])put.sheet(a,.06,1.2,5,1.7,0x3f7a4a,'plain')})}]]}],
 [558,11.2,{cut:[[535,553.4,{...old,floors:1,high:4.6,wall:0x77756f,trim:0x8a8881,board:0x24356e,shops:['Ocean Basket','Ocean Basket'],back:[7,{...plain,floors:6,high:3,wall:0xa9aaad,trim:0xe9e8e4,kind:3,bay:3,frac:.9,sill:.9,head:2.4,shops:false}]}],
  [553.4,580,{...old,floors:1,high:4.4,wall:0xb9b0a0,trim:WHITE,board:0xc8432b,shops:['Arnolds','Arnolds'],awnings:[[.5,18,3.6,1.8,0xc8432b]],back:[7,{...plain,floors:5,high:3,wall:0xeceae5,trim:0xf3f2ee,kind:3,bay:3,frac:.9,sill:.9,head:2.4,shops:false}]}]]}],
 [650,18.2,{...plain,floors:8,high:3,wall:0x7d4a35,brick:true,trim:WHITE,bay:3,frac:.5,rails:'solid',whole:false,reach:1.3,shops:false,fins:0xe9e6de}],
 [680,6.8,{...late,floors:1,high:3.6,wall:0x26282a,trim:0x3a3c40,kind:0,top:.3,shops:false,belt:[[3.25,3.75,.5,0x55585c]]}]
]

// flats of the sixties, with white slabs or solid balconies
const FLATS={...plain,floors:8,high:2.95,wall:0xe6dcc6,trim:0xc58a5a,bay:3.1,frac:.6,rails:'solid',whole:true,reach:1.2,shops:false}
// The balcony of the Junction follows the corner of Union Street in a long curve and then runs along Kloof Street: a floor on
// coloured columns, a deep white band with the railing on it, and a flat sail on steel posts. Metres along and out of the wall,
// which begins at -h.
const junction=on(20,(e,m,put)=>{
 let h=e.l/2,rim=[[-h-2.1,-3],[-h-1.2,-.9],[-h+.2,.95],[-h+1.9,2.1],[-h+3.9,2.6],[-h+9,2.6],[-h+14,2.6],[-h+19,2.6],[-h+24,2.6],[h,2.6]],wall=[[-h-1.6,-3],[-h-.9,-1.6],[-h,0],...rim.slice(3).map(([a])=>[a,0])]
 for(let i=1;i<rim.length;i++)put.face([[...wall[i-1],3.5],[...wall[i],3.5],[...rim[i],3.5],[...rim[i-1],3.5]],0xe3e4e4)
 put.run(rim,2.7,.84,.14,0xe3e4e4);put.run(rim,3.54,1,.05,GREY,'bars');put.run(rim,4.5,.05,.06,GREY)
 let ends=[0xb98a52,0xb98a52,0xb98a52,0x7f93a3,0x7f93a3,0x7f93a3];[-h+.6,-h+4.6,-h+10,-h+15.5,-h+21,-h+26.5].forEach((a,i)=>put.post(a,i?2.1:.5,2.8,.2,ends[i]))
 for(let a=-h+4;a<h-4;a+=4.2){put(a,2.45,3.5,2.7,.07,.07,GREY);put(a,.05,6.1,.06,.06,2.4,GREY)}put.face([[-h+4,.1,6.2],[h-4,.1,6.2],[h-4,2.6,6.2],[-h+4,2.6,6.2]],0xefeeea)
 // the terrace on its roof: a railing at the edge and an orange sail over the tables
 put.run([[-h+.1,-.15],[h,-.15]],7.25,.95,.05,GREY,'bars');put.face([[-h+8,-1.2,9.8],[-h+14.5,-1.8,10.6],[-h+10.5,-6,9.4]],0xd9a05c);for(let [a,o,y] of [[-h+8,-1.2,9.8],[-h+14.5,-1.8,10.6]])put(a,o,7,y-7,.09,.09,GREY)})
const UPPER=[
 // from Union Street up to Bellevue Street, left-hand side
 [745,-5,{even:1,cut:[[700,748,{...plain,plan:0xb9a88c,corner:'Union Street',wallAt:7.3,floors:2,high:3.5,wall:0xdfe0e0,trim:0xf0efeb,bay:3.2,frac:.86,kind:1,sill:.1,head:2.7,top:.3,board:0x2b2e33,shops:['|restaurant','|clothes','|studio','Save More Market','|restaurant'],more:junction,
   signs:[[.22,3.12,6.4,.72,'Junction',[2.68,2.72],0xe3e4e4],[.22,4.15,4.6,.62,'Sultan Sheesha',[2.68,2.76],0x1d1f22],[.46,3.12,3.6,.7,'Skin & Sage',[2.68,2.74],0x1d1f22],[.62,3.12,3.2,.7,'Gym',[2.68,2.74],0x2f5fa3],[.78,3.12,3.6,.7,'Wellness Studio',[2.68,2.74],0xf1f0ec]],
   back:[9.7,{...plain,plan:0xf0f0ee,floors:3,high:3.5,wall:0xdfe0e0,trim:0x7a5a48,bay:3.2,frac:.86,kind:3,sill:.3,head:2.6,top:.9,shops:false}]}],
  [748,790,{...plain,plan:0xf0f0ee,wallAt:7.3,floors:3,high:3.5,wall:0xe3e4e4,trim:0xf0efeb,bay:3.2,frac:.9,kind:3,sill:.9,head:2.5,top:.9,board:0x2b2e33,shops:['Hair Salon','|restaurant','|asian market'],stoep:deck([0x9fc2ae,0x9fc2ae,0xd08a74],{rail:'bars',paint:GREY,slab:0xe3e4e4}),signs:[[.76,3.5,4.4,1.5,'Jup Meng Asian Market',[2.66,2.78],0xc23a2e]],more:on(12,(e,m,put)=>{put(0,2.5,2.72,.84,e.l,.14,0xe3e4e4)})}]]}],
 // an old warehouse in mustard with its little porch, a white shop, a white arcade, and the green one at Camp Street
 [793,-9,{cut:[[760,782.6,{...late,wallAt:7.9,floors:1,high:5.2,wall:0xb98a1e,trim:0xc9a03c,top:.4,board:0xb98a1e,shops:['Our Local','|restaurant'],crown:[[.5,10,2.8,'curl']]}],
  [782.6,790,{...old,look:'flats',wallAt:6.6,floors:1,high:4,top:.8,wall:0xf1f0ec,trim:WHITE,board:0xf1f0ec,slab:0xf3f2ee,cover:1,shops:['|store']}],
  [790,797.7,{...old,look:'flats',wallAt:7.2,floors:1,high:4.1,top:.9,wall:0xf1f0ec,trim:WHITE,board:0xf1f0ec,shops:['|coffee bar'],stoep:deck(0xf1f0ec,{column:'square',rail:false,slab:0xf3f2ee,gap:2.6,arch:[.55,.75,0xf3f2ee]}),signs:[[.5,3.47,3,.56,'Plato',[2.5,2.55],0xf3f2ee]]}],
  [797.7,799.8,{...old,look:'flats',wallAt:6.4,floors:1,high:5.2,wall:0x20283a,trim:0x2c3650,top:.2,kind:0,shops:false,crown:[[.5,2,1.3,'step']]}],
  [799.8,830,{...old,wallAt:7.7,turn:[1,2.4,'Camp Street'],floors:1,high:4.4,wall:0xf1f0ea,trim:0x93a03c,top:.9,roof:undefined,plan:0x6d8a4c,board:0xf3f2ee,shops:["Yindee's"],stoep:deck(0x93a03c,{column:'square',rail:false,slab:0x93a03c,gap:2.4,arch:[.6,1,0xf1f0ea]}),crown:[[.88,2.6,1.1,'step']]}]]}],
 [773.7,-6,{...house,bare:1,high:2.9,wall:0xb98a1e,trim:0x232527,roof:0xc0962f,bay:1.9,frac:.7,kind:3,sill:.9,head:2.4}],
 [860,-20,{gone:1}], // the school, built in city/kloof-plots.js
 [975,-9.6,cottage({...house,bare:1,high:3.5,wall:0x3c3e42,trim:0x55585c,...tin,roof:0x4a4d51,stoep:porch(0x2b2d30,0x4a4d51,{rail:'bars',lace:false,deep:1.6}),crown:[[.17,3.4,2.2,'point']]})],
 // twin Victorian cottages under one iron roof
 [985,-9.4,cottage({...house,bare:1,high:3.5,wall:0xf0efeb,trim:0x3a3c3e,...tin,stoep:porch(0x2f4a3a,0x9a9d9e,{lace:WHITE,paint:BLACK,deep:1.5}),more:quoins(3.3,0xb3b5b3),signs:[[987,3.42,4.4,.6,'Judds Local',[1.2,1.28],0xd9dbd8]]})],
 [995,-9.4,cottage({...house,bare:1,high:3.5,wall:0xcfa3a4,trim:0x2b2d30,...tin,stoep:porch(0x2f4a3a,0x9a9d9e,{lace:WHITE,paint:BLACK,deep:1.5}),signs:[[992.6,3.42,4.6,.6,'Oysters & Wine Bar',[1.2,1.28],0xd9dbd8]]})],
 [1004,-9,{...house,bare:1,high:3.4,wall:0x3a322c,trim:0x6a5f55,roof:0x4a4744,stoep:porch(0x8b8377,0x3f4145,{column:'square',lace:false,deep:1.6})}],
 [1013,-9,cottage({...house,bare:1,high:3.4,wall:0xf1f0ec,trim:0x3a3c40,...tin,roof:0xc9b3a0,stoep:porch(BLACK,[0xb9a98f,0x4a3f38],{lace:BLACK,deep:1.6})})],
 [1022,-8.8,cottage({...house,bare:1,high:3.4,wall:0xf4f3ef,trim:WHITE,...tin,roof:0xb9a4aa,stoep:porch(WHITE,0xf1f1ee,{rail:'lace',deep:1.5})})],
 // the veranda of this one is closed with glass
 [1031,-6.6,{cut:[[1020,1040,{...glassy,bare:1,floors:1,high:2.9,wall:0xf4f3ef,trim:WHITE,bay:1.6,sill:.75,head:2.6,top:.1,shops:false,way:.5,belt:[[-1,.7,.05,0xc8502c]],signs:[[.5,3.3,4.6,.62,'Vadivelu',[-.3,-.2],0xd9622f]],back:[2.2,{...house,gable:1,high:3.4,wall:0xf4f3ef,...tin,roof:0xeeeeeb}]}]]}],
 [1041,-7.4,cottage({...house,bare:1,wallAt:7.4,high:3.4,wall:0x8b9aa6,trim:WHITE,...tin,roof:0x9a9d9e,stoep:porch(0x8b9aa6,0xe3e4e4,{lace:WHITE,rail:'lace',paint:WHITE,column:'square'})})],
 [1055,-7.6,{cut:[[1040,1055.6,{...old,bare:1,wallAt:8.4,look:'flats',floors:2,high:3.5,wall:0xf1f0ec,trim:0x8d8f92,top:.7,bay:2.6,frac:.36,shops:false,stoep:porch(WHITE,0x9a9d9e,{rail:'bars',lace:false}),signs:[[.5,3.95,4.6,.5,'Steadfast Africa',.1,0xf1f0ec]]}],
  [1055.6,1070,{...old,bare:1,look:'flats',floors:2,high:3.7,wall:0xf4f3ef,trim:0x8d9aa8,top:.4,bay:7,frac:.18,shops:false}]]}],
 [1080,-7.8,{cut:[[1050,1110,{...late,wallAt:7.4,floors:1,high:4.7,wall:0xd9d6cf,trim:0xe9e6de,kind:0,top:.5,board:0xd9cfb8,shops:['Premier Shoes','Premier Shoes','Premier Locksmiths','|coffee bar','Antiques'],more:on(20,(e,m,put)=>{put(0,.01,4.66,.45,e.l,1.75,0xbdbcc6)}),
  back:[5,{...plain,plan:0xe3e5e8,floors:3,high:3.4,wall:0xb9b4ad,trim:0xe9e7e2,bay:3.4,frac:.7,kind:1,sill:.4,head:2.5,top:.1,shops:false,more:on(5,(e,m,put)=>{for(let y of [3.55,6.95]){put(0,.01,y-.2,.2,e.l,1,0xe9e7e2);put(0,.86,y,1.05,e.l,.14,0x8f4f38,20)}put(0,.01,10.2,.16,e.l+.6,1.4,0xf1f0ec)})}]}]]}],
 [1116,-16.4,{...house,wall:0xf1f0ec,roof:0xc0603a}],
 [1143,-11.2,{...house,bare:1,wall:0xb9b1a2,roof:0x4a4643}],
 [1172,-16,{...old,look:'manor',floors:3,high:3,wall:0xf1f0ec,trim:0x6b4a35,shops:false}],
 [1217,-14.6,{...house,gable:1,iron:1,wall:0xf1efe8,roof:0xb23c2e}],
 // a double garage with two board doors under a band of rubble and a curved gable
 [1231,-8.8,{...old,bare:1,look:'flats',floors:1,high:3.1,wall:0xf1f0ec,trim:WHITE,kind:0,top:.2,shops:false,crown:[[.5,6.4,1.4,'curl']],more:on(5,(e,m,put)=>{put.sheet(0,.03,2.35,.7,e.l-.5,0xb3a48c,'rubble');for(let k of [-1,1]){for(let i=0;i<8;i++)put(k*e.l/4+(i-3.5)*.34,.01,0,2.25,.31,.05,i%2?0x6b4a2e:0x73502f);put(k*(e.l/2-.2),.01,0,2.35,.4,.12,WHITE)}put(0,.01,0,2.35,.4,.12,WHITE)})}],
 [1265,-15.2,{...plain,plan:0x9a9ea2,floors:3,high:3,wall:0xe9e6de,trim:WHITE,bay:3.1,frac:.56,rails:'solid',whole:false,shops:false}],
 [1326,-12.4,{...house,gable:1,floors:2,high:3.1,wall:0xf1f0ec,roof:0x8f3a30}],
 // a pizza place in the front room of a big house, which sticks out under three navy awnings
 [1360,-8.4,{within:6,cut:[[1340,1380,{...old,look:'flats',floors:1,high:3.7,top:.35,wall:0xb4bac2,trim:WHITE,plan:0xe3e4e4,board:0xf1f0ec,shops:['|restaurant','|pizza restaurant'],signs:[[.5,3.38,3.4,.6,'Bacinis',.1,0xf1f0ec]],awnings:[[.18,2.55,3.5,1.2,0x1f3a63],[.5,2.55,3.5,1.2,0x1f3a63],[.82,2.55,3.5,1.2,0x1f3a63]],
  back:[3.6,{...house,floors:2,high:3.5,wall:0xb4bac2,trim:0x5a4030,roof:0xb5482f,bay:2.3,kind:4}]}]]}],
 [1368,-11.4,{...house,floors:2,high:3.2,wall:0xf1f0ec,roof:0xb5482f}],
 // and right-hand side. A steakhouse in the garden of an old house at Upper Union Street, under black timber
 [712,6.8,{cut:[[690,717,{...glassy,bare:1,plan:0xc9c0ad,floors:1,high:3.1,wall:0x3b3e42,trim:0x2a2c2f,bay:2.4,sill:1.25,head:2.8,top:.3,shops:false,way:.12,belt:[[-1,1.2,.05,0x45494e],[2.85,3.4,.35,0x2a2c2f]],signs:[[.68,3.15,4.2,.5,'Van Hunks',[.37,.42],0x2a2c2f]],back:[6.3,{...house,high:4.8,wall:0xefeee9,roof:0x55585d}]}],[717,740,{...house,bare:1,wallAt:12.6,high:4.8,wall:0xefeee9,roof:0x55585d,crown:[[.5,4,2,'point']]}]]}],
 [738,10,{...late,floors:2,high:3.7,wall:0x86898d,trim:0x2b2d30,bay:3,frac:.8,kind:1,top:.3,board:0x26282b,slab:0x2a2c2e,cover:1,shops:['Eat Stanbul'],more:pergola([-4,4],[-5,-.5],7.6,2.3,WHITE,{slat:1})}],
 [748,10.8,{...glassy,bare:1,floors:1,high:4.7,wall:0x232527,trim:0x33353a,plan:0x4a4e55,board:0x1c1d1f,shops:['|bar','|bar'],more:on(6,(e,m,put)=>{put(0,.01,2.85,1.6,e.l,1.7,0x1a1b1d)}),signs:[[.5,3.66,5.4,1.15,'Vortex',[1.72,1.76],0x1a1b1d]]}],
 [757,8,{...house,bare:1,wallAt:8.6,high:3.5,wall:0x55585d,trim:0x6a6d72,roof:0x4a4d52,stoep:porch(0x3f4145,0xb3b6b8,{deep:1.9,lace:false}),signs:[[.5,3.1,3,.5,'Asoka',[1.95,2.02],0x3f4145]],more:on(6,(e,m,put)=>{for(let i=0,n=Math.floor(e.l/.34);i<n;i++)if(Math.abs((i-n/2)*.34-(e.way??9))>.8)put((i-n/2)*.34,1.7,-.4,1.5,.28,.05,i%3?0x7d4a30:0x6b3d28)})}],
 // the corner of Nicol Street: two low restaurants, the round one behind them, and the flats that go back from there
 [781,17,{gone:1}],
 [778,9.6,{...glassy,bare:1,floors:1,high:3.2,wall:0xe6dcc6,trim:0x6b4a2e,bay:1.9,sill:1,head:2.75,top:.2,shops:false,plan:0x8f8a80,belt:[[2.8,3.3,.4,0x6b4a2e]]}],
 [786,8.6,{...house,bare:1,high:3.3,wall:0x26332c,trim:0x35483c,roof:0x6b4a3a,kind:3,bay:1.9,frac:.9,sill:.5,head:2.7,signs:[[.5,2.95,3.4,.6,'Batanga',.6,0x26332c]]}],
 [781,14,{...glassy,bare:1,floors:2,high:3.9,wall:0x2b2d30,trim:0x232527,bay:2,sill:.8,head:3,top:.35,plan:0x77787c,shops:false,signs:[[.5,7.35,3.7,.8,'Saigon',.12,0x2b2d30]]}],
 [779,26.5,{...FLATS,wall:0xb9b3a6,trim:WHITE,more:on(6,(e,m,put)=>put.sheet(0,.08,8,15,e.l*.62,0x7a5c48,'plaster'))}],
 // the estate agents at Camp Street: a pale house of two storeys with a deep canopy on round columns
 [829,7.8,{...old,bare:1,wallAt:8.7,turn:[-1,2.4,'Camp Street'],floors:2,high:3.7,wall:0xc9ced2,trim:WHITE,plan:0xc9cccd,kind:4,bay:3.6,frac:.3,sill:.9,head:2.5,top:.7,board:0xf1f0ec,shops:['RE/MAX','|estate agency','|estate agency'],
  stoep:deck([0xb9bec2,0xb9bec2,0xb9bec2,0xb9bec2,0xb9bec2,0x5b8db5],{rail:'solid',paint:0xdfe2e4,slab:0xe9ebec}),crown:[[.28,3.4,2,'curl'],[.7,3.4,2,'curl']],balustrade:[7.45,.75,WHITE],belt:[[6.75,7,.14,WHITE]],more:on(12,(e,m,put)=>{put(e.l/2-1.7,.01,3.75,3,3.3,.05,0x5b8db5);for(let k of [-.375,-.125,.125,.375])put(k*e.l,.01,6.25,.22,1.5,.16,WHITE)})}],
 // a white guest house with a gabled turret and a veranda on two levels
 [850,9.6,{cut:[[830,847.4,{...house,bare:1,floors:3,high:3.15,wall:0xf1f0ec,trim:WHITE,roof:undefined,flat:true,top:.1,bay:4,frac:.3,sill:.7,head:2.6,crown:[[.5,4.6,3.8,'point']],more:all(shutters(4,.3,[.7,3.85,7],1.9,0x9aa3a8),quoins(9.3,0xdcdcd8))}],[847.4,870,{...house,bare:1,wallAt:9.8,floors:2,high:3.4,wall:0xf1f0ec,trim:WHITE,roof:0x55585c,stoep:deck(WHITE,{column:'slim',floors:2,rail:'balusters',roof:0x55585c,deep:1.9,gap:1.6})}]]}],
 [858,10.6,{cut:[[840,859.7,{...late,bare:1,floors:2,high:3.4,wall:0xf0efeb,trim:0x232527,kind:3,bay:1.7,frac:.9,sill:1.4,head:2.6,top:.15,plan:0xb3b6b8,board:0x1f2022,shops:['Lim'],belt:[[-1,3.3,.04,0x232527],[6.7,6.95,.7,WHITE]]}],[859.7,880,{...glassy,bare:1,floors:1,high:3.3,wall:0x2b2d30,trim:0x3a3c40,plan:0x4a4e55,shops:false,way:.5,back:[6,{...house,high:3.8,wall:0xe6e2d8,roof:0x6d6f62}]}]]}],
 // two old houses under one green iron roof
 [871,10.4,{within:4.5,cut:[[850,877.6,{...house,bare:1,wallAt:9.9,high:3.4,wall:0xd9a441,trim:0x2f63a3,...tin,roof:0x6d8a4c,stoep:porch(0xd9a441,0xeeeeea,{lace:false,deep:2.3,column:'square'}),signs:[[869,3.75,3.6,.6,"Toni's",[.5,.58],0x2f63a3]],more:on(6,(e,m,put)=>{for(let i=0,n=Math.floor(e.l/.36);i<n;i++)if(Math.abs((i-n/2)*.36-(e.way??9))>.9)put((i-n/2)*.36,2.02,.85,1.5,.27,.05,i%2?0x8a4a34:0x7d4230)})}],
  [877.6,900,{...house,bare:1,high:3.5,wall:0xf1f0ec,trim:0x8a9a8c,...tin,roof:0x6d8a4c,more:quoins(3.3,0x8a9a8c),crown:[[.24,4.8,2.6,'point']]}]]}],
 // a dry cleaner with a terrace on its roof, a sushi kitchen, an estate agent, a gym
 [896,7.8,{within:7,cut:[[880,900.4,{...old,look:'flats',floors:1,high:4.1,wall:0xf1f0ec,trim:0xf3f2ee,top:.2,board:0x1f2022,shops:['Swift Laundry','|laundry'],more:all(pergola([-4.6,2.4],[-4.8,-.7],4.3,2.4,0x4a3426),on(8,(e,m,put)=>{for(let i=0;i<4;i++)put(0,-.4,4.35+i*.24,.2,e.l-.4,.05,0x8a5a38);put.sheet(0,-.38,5.35,.7,e.l-.4,0xa9c4b3,'glass')})),back:[11,{...FLATS,floors:3,wall:0xf1f0ec,trim:WHITE,kind:3,frac:.9}]}],
  [900.4,909,{...old,look:'flats',floors:1,high:3.7,wall:0x4a4c50,trim:0x5f7d5a,top:.3,board:0x2b2d30,shops:['|sushi bar'],awnings:[[.5,8,3.6,1.3,0x5f7a45]],signs:[[.3,4,3.6,.6,'Taishan Kitchen',[.02,.14],0xc8432b]],back:[11,{...FLATS,trim:0xc58a5a}]}],
  [909,921.4,{...old,look:'flats',floors:1,high:3.9,wall:0x55585c,trim:0x77797e,top:.3,board:0x55585c,shops:['Greeff','Christies'],back:[11,{...FLATS,trim:0xc58a5a}]}],[921.4,940,{...late,corner:'De Lorentz Street',floors:1,high:3.9,wall:0xf1f0ec,trim:WHITE,plan:0xf1f0ec,board:0xf1f0ec,shops:['Stud'],back:[8,{...FLATS,floors:3,wall:0xf1f0ec,trim:WHITE}]}]]}],
 // charcoal at the corner of De Lorentz Street, then the black house with the long pale board
 [949,9.6,{within:9,cut:[[930,960,{...glassy,corner:'De Lorentz Street',floors:1,high:4.1,wall:0x3a3b3f,trim:0x2b2d30,board:0x3a3b3f,shops:['Corner Cafe','|restaurant'],back:[2.4,{...late,floors:2,high:3.9,wall:0x3a3b3f,trim:0x55585c,kind:1,bay:3.2,frac:.5,top:.3,shops:false,signs:[[.3,5.4,2.4,1.1,'Coffee Bar',.1,0xefeeea]]}]}]]}],
 [960,7.6,{...late,bare:1,floors:1,high:4.4,wall:0x26282b,trim:0x3a3c40,roof:0x5a6066,flat:false,top:0,board:0x26282b,shops:['|restaurant','|restaurant'],signs:[[.5,4,6,.85,'The Black Sheep',[.05,.62],0xd9dadb]]}],
 [972,17.2,{...house,bare:1,wallAt:16,floors:2,high:3.2,wall:0xe9dfc6,trim:0x5a4030,roof:0x4f4a45,crown:[[.27,4.4,2.4,'point'],[.74,4.4,2.4,'point']],more:pergola([-4.5,3],[.3,4.6],0,2.9,WHITE,{slat:.8})}],
 // a dress shop in white brick with an open room on its roof
 [981,9,{...old,look:'flats',floors:1,high:3.6,wall:0xf0efeb,trim:0xb0287f,brick:true,top:.15,board:0xf0efeb,shops:['Studio Dresses','|clothes'],balustrade:[3.75,1,0xe9e8e4,'bars'],more:on(6,(e,m,put)=>{for(let k of [-1,1])for(let o of [-.35,-4.3])put(k*(e.l/2-.4),o,3.6,2.8,.1,.1,0xe9e8e4);put(0,-4.8,6.4,.22,e.l+1,5.4,0xe3d3c2);for(let k of [-1,1])put(k*1.5,.02,0,2.7,.12,.1,0xb0287f)})}],
 [983,14.4,{...house,floors:2,high:3.2,wall:0xe9e2d0,trim:0x5a4030,roof:0xb5482f,wallAt:13.3}],
 [1006,17.2,{...house,floors:2,high:3.1,wall:0xb3b4b2,trim:WHITE,roof:0x9a4c36,signs:[[.5,2.95,5,.6,'Cafe Paradiso',.1]]}],
 // a hostel over a coffee bar: a long balcony on the shop, the rooms set back
 [1023,7.4,{cut:[[1010,1040,{...late,floors:1,high:4.1,wall:0x3f4145,trim:0x2b2d30,top:.1,plan:0x3f4b44,board:0x1f2022,shops:['Bootlegger','|hostel'],balustrade:[4.2,1,0x232527,'bars'],signs:[[.4,4.75,4.2,.9,'Curiocity',[.02,.08],0xf1f0ec]],back:[3.4,{...plain,floors:3,high:3.5,wall:0x5d6064,trim:0x2b2d30,roof:0x5a534c,flat:false,top:0,kind:1,bay:3,frac:.6,sill:.2,head:2.7,shops:false}]}]]}],
 // twin blocks of flats over shops, with a terrace behind a tiled edge
 ...[[1037,8,0x6f7a55,['Interiors','|design studio']],[1050,8.6,0x6fae9b,['|hair studio','Art Gallery']]].map(([s,d,roof,shops])=>[s,d,{cut:[[s-10,s+10,{...late,wallAt:8.2,floors:1,high:4,wall:0xb3aea4,trim:0xf0efeb,top:.1,board:0x7d7a72,shops,balustrade:[4.05,.85,0xefeee9,'lace'],more:on(8,(e,m,put)=>{put(0,.01,3.9,.34,e.l,1.3,0xf1f0ec);put(0,-.36,4.95,.12,e.l,.55,0xb5563c)}),
  back:[2.9,{...plain,floors:3,high:3.4,wall:0xe3dcc9,trim:0x6b4a35,roof,iron:1,flat:false,top:0,kind:1,bay:3.3,frac:.62,sill:.15,head:2.5,shops:false,more:uprights(4,.45,.7,4,10.1,0xa9a69e)}]}]]}]),
 [1066,8.6,{within:5,cut:[[1050,1061.2,{...late,bare:1,floors:3,high:3.4,wall:0xf0efeb,trim:0xe3e4e4,kind:3,bay:2.6,frac:.86,sill:.9,head:2.4,top:.1,plan:0x5f5a55,shops:false}],[1061.2,1080,{...late,floors:3,high:3.4,wall:0xe3e5e6,trim:0xf0efeb,kind:3,bay:2.6,frac:.9,sill:.9,head:2.4,top:.1,plan:0x5f5a55,board:0xe9ecef,slab:0xf3f3f1,cover:1,shops:['Continental Butchery','Butchery & Deli'],more:on(8,(e,m,put)=>{put(0,.01,3.35,.24,e.l,1.3,0xf3f3f1);put.sheet(0,1.24,3.6,.8,e.l-.2,0xf3f3f1,'bars')})}]]}],
 [1077,15,{cut:[[1060,1100,{...old,look:'flats',floors:1,high:3.9,wall:0x26352c,trim:0x35483c,top:.5,board:0x1f2c24,shops:['|furniture'],awnings:[[.24,3,2.9,.9,0x1b2620],[.76,3,2.9,.9,0x1b2620]],crown:[[.5,3.4,1.5,'curl']],back:[4,{...house,high:4,wall:0xcfd3d3,...tin,roof:0xa9b8c0}]}]]}],
 // the library: a curved gable at one end, a lower wing under red iron
 [1091,14.6,{cut:[[1080,1092.4,{...house,bare:1,signs:[[1088,2.98,3.6,.5,'Kloof Street Library',.1,0xf1f0ec]],high:3.6,wall:0xf3f2ee,trim:0x6b3a2c,kind:4,bay:1.5,frac:.72,sill:.9,head:2.5,...tin,roof:0xb33f30}],[1092.4,1100,{...house,bare:1,high:4,wall:0xf3f2ee,trim:0x6b3a2c,kind:4,bay:2.4,frac:.6,sill:.8,head:2.7,...tin,roof:0xb33f30,crown:[[.5,4.6,2.8,'curl']]}]]}],
 // the old arcade: five bays on round white columns, all under one tiled roof with a red half-moon in the middle
 [1110,7,{...house,bare:1,wallAt:8.8,high:3.8,wall:0xf1f0ec,trim:0x3a3c40,roof:0xb5482f,kind:3,bay:2.5,frac:.72,sill:.75,head:2.5,belt:[[-1,.5,.04,0x3f6b4a]],stoep:{colour:WHITE,column:'round',thick:.46,lean:0xb8402f,high:3.1,gap:4.9,deep:2.3,lace:false,brow:[.9,WHITE]},crown:[[.5,3.4,1.8,'round',0xb8402f]]}],
 [1212,24.4,{...plain,floors:4,high:3,wall:0xe3dccb,trim:WHITE,bay:3,frac:.56,rails:'solid',whole:false,shops:false}],
 [1238,18.4,{...house,floors:4,high:3,wall:0x8a4f3b,brick:true,trim:WHITE,bay:6.4,frac:.22,roof:0x9a5a44,signs:[[.5,5.7,5.2,.62,'Meulenhof',.08,0x8a4f3b]]}],
 [1256,11,{...plain,plan:0xf1f1ee,bare:1,floors:3,high:3.4,wall:0xbdb5a6,trim:WHITE,kind:4,bay:2.7,frac:.4,rails:'solid',whole:false,reach:1.4,top:1,shops:false,belt:[[3.3,3.5,.1,WHITE],[6.7,6.9,.1,WHITE],[10.2,10.7,.4,WHITE]],signs:[[.8,2.5,2,.4,'Ormeau',.06,0xbdb5a6]]}],
 // two white garages, and the cottages up to Ivy Street
 [1263.6,11,{...old,bare:1,look:'flats',floors:1,high:2.75,top:.15,wall:0xf1f0ec,trim:WHITE,kind:0,shops:false,more:on(5,(e,m,put)=>{for(let k of [-1,1])for(let i=0;i<4;i++)put(k*e.l/4,.01,.04+i*.54,.51,e.l/2-.7,.05,0xe3e4e2)})}],
 [1264,16.2,{...house,bare:1,wall:0x6a6660,roof:0x4f4b48}],
 [1272,17.8,{...house,wall:0xf1f0ec,roof:0x8b8d90}],
 [1294,15.6,{...house,bare:1,wall:0xf1f0ec,roof:0x9a4c36}],
 [1303,17.4,{...old,bare:1,look:'manor',floors:2,high:3.2,wall:0xf3f2ee,trim:WHITE,plan:0xe9e9e6,top:.2,shops:false,balustrade:[6.5,.8,WHITE,'bars'],awnings:[[.5,2,2.8,.9,WHITE]]}],
 [1314,12.4,{...house,bare:1,wall:0xe6e2d8,trim:WHITE,...tin,roof:0x5f7d5a,stoep:porch(WHITE,0x5f7d5a,{deep:1.5})}],
 [1322,14,{cut:[[1300,1318.6,{...old,bare:1,look:'deco',floors:1,high:4.2,wall:0xb3a9b8,trim:0xd6cfd9,top:.7,kind:4,shops:false}],[1318.6,1340,{...old,corner:'Firdale Avenue',look:'flats',floors:1,high:4,wall:0xf0efeb,trim:WHITE,plan:0x8d9296,board:0xb5302a,shops:['Corner Cafe'],awnings:[[.5,4.4,3,1.2,0xb5302a]]}]]}],
 // cream and green at the corner of Bellevue Street, and the pink one round the corner from it
 [1357,8,{cut:[[1330,1380,{...old,bare:1,look:'flats',corner:'Bellevue Street',floors:1,high:3.9,wall:0xefe6cf,trim:0x2f6a3f,plan:0x9aa3a8,top:.6,kind:4,board:0xefe6cf,slab:0xefe6cf,cover:1,shops:['|coffee bar','|coffee bar','Liquorice & Lime'],signs:[[.88,4.1,3.4,.7,'Liquorice & Lime',[.01,.16],0x1f3a2a]],back:[7,{...old,look:'flats',also:'Bellevue Street',floors:1,high:4,wall:0xd9a79c,trim:0xe3b9af,plan:0x9aa3a8,top:.8,board:0xd9a79c,slab:0xd9a79c,cover:1,shops:['Lucky Lou']}]}]]}]
]

const BRICK=2,SLABS=1,TAR=0
const st=CITY.fronts.survey({name:'Kloof Street',from:11,to:1367,front:6,outward:36,rows:[...LOWER,...UPPER].map(([s,d,front])=>[s,Math.sign(d),front,Math.abs(d)])})
if(st){
Object.assign(st,{
 kerbs:[[11,3.6,3.5],[17,3.6,6.8],[60,3.6,5.2],[112,4.1,5],[152,5,7],[197,5,4.6],[212,3.6,4.8],[264,5.9,5.5],[322,6.8,5],[359,6.8,3.5],[372,6.8,5],[396,6.8,3.5],[410,5,3.5],[428,6,5.3],[472,5.8,3.8],[495,5.6,5.7],[576,5.3,5.7],[617,4.8,4],[634,4.8,5],[714,4.3,5],[756,4.3,3.8],[772,4.3,5],[832,6.2,5.2],[944,5.2,5],[1006,4.7,4.5],[1031,4.6,6.8],[1068,5.3,5.3],[1125,5.5,6.4],[1228,5.9,5.9],[1290,5.9,3.8],[1304,5.6,5],[1345,5.8,5.5],[1363,3.6,5.5]],
 lanes:[[0,10.3,0],[17,10.3,1.3],[60,8.9,.75],[112,8.9,.5],[152,11.8,1],[198,8.8,-.1],[212,8.8,.55],[264,8.8,.9],[322,11.8,-.9],[410,8.8,-.8],[428,11.2,-.35],[495,11.2,0],[617,9.5,.1],[714,9.3,.4],[832,11.3,-.5],[944,10.2,-.1],[1006,8.9,-.1],[1031,11.3,1],[1068,10.7,0],[1125,11.8,.45],[1228,11.8,0],[1290,10.3,-.6],[1304,10.6,-.2],[1364,10.6,0]],
 walks:[[-1,11,31,9,BRICK],[-1,31,60,7.6,BRICK],[-1,60,92,6,BRICK],[-1,92,114.5,9.4,BRICK],[-1,114.5,144,6.1,BRICK],[-1,144,181,6.2,BRICK],[-1,181,206,6.3,BRICK],[-1,206,232,11.4,BRICK],[-1,232,262,10,BRICK],[-1,262,289.5,9,BRICK],[-1,289.5,320,8,BRICK],[-1,320,332,9.4,BRICK],[-1,332,345,11.6,BRICK],[-1,345,390,8.6,BRICK],
  [-1,390,439,11.6,BRICK],[-1,439,463,8.4,BRICK],[-1,463,481,7.7,BRICK],[-1,481,504,7.5,SLABS],[-1,504,513,6.3,SLABS],[-1,513,532,7.3,SLABS],[-1,532,559,8,SLABS],[-1,559,576,7.5,BRICK],[-1,576,602,7.4,SLABS],[-1,602,617,6.6,BRICK],[-1,617,634,5.6,BRICK],[-1,634,712,7,SLABS],[-1,712,816,5.2,SLABS],[-1,816,944,8.4,SLABS],
  [-1,944,967,9,BRICK],[-1,967,1010,6.8,SLABS],[-1,1010,1028,6.1,SLABS],[-1,1028,1047,5.6,SLABS],[-1,1047,1063,7,SLABS],[-1,1063,1099.5,5.8,SLABS],[-1,1099.5,1190,7.2,SLABS],[-1,1190,1226,7.2,SLABS],[-1,1226,1236,8.8,SLABS],[-1,1236,1306,6.9,SLABS],[-1,1306,1343,7.3,SLABS],[-1,1343,1367,8.6,SLABS],
  [1,11,58,10.8,BRICK],[1,58,96,11,BRICK],[1,96,115.5,11.6,BRICK],[1,115.5,126,6.4,BRICK],[1,126,147,6.4,BRICK],[1,147,177,11.4,BRICK],[1,177,198,9.5,BRICK],[1,198,243,9.6,BRICK],[1,243,275,8.6,BRICK],[1,275,310,11.4,BRICK],[1,310,374,8,BRICK],[1,374,387,8,BRICK],[1,387,488,9.2,SLABS],[1,488,540,8,SLABS],
  [1,540,576,9,BRICK],[1,576,612,7.7,SLABS],[1,612,673,7.7,SLABS],[1,673,694,7.6,BRICK],[1,694,730,6.4,BRICK],[1,730,742.5,9.2,BRICK],[1,742.5,753,10.2,BRICK],[1,753,769,8.8,BRICK],[1,769,791,9.4,BRICK],[1,791,808,6.6,BRICK],[1,808,842,7.8,BRICK],[1,842,854,7,SLABS],[1,854,867,7.2,SLABS],[1,867,889.5,7.2,SLABS],
  [1,889.5,936,7.2,SLABS],[1,936,956,8.6,SLABS],[1,956,976,6.8,SLABS],[1,976,992,7,SLABS],[1,992,1017,6.4,SLABS],[1,1017,1056,7.8,SLABS],[1,1056,1072,8.4,SLABS],[1,1072,1085,8,SLABS],[1,1085,1099.5,7.4,SLABS],[1,1099.5,1128,6.8,SLABS],[1,1128,1246,8.2,SLABS],[1,1246,1262,10,SLABS],[1,1262,1290,7.6,SLABS],[1,1290,1306,8.6,BRICK],[1,1306,1340,10.4,BRICK],[1,1340,1367,7.6,BRICK]],
tar:[[1330,1367,BRICK]],
 bays:[[1,17,56],[1,115,150],[1,158.5,170],[1,173,182],[1,185,194],[1,333,357],[1,375,393],[1,431,470],[1,499,571],[1,579,597],[1,733,755],[1,857,921],[1,948,962],[1,970,985],[1,1012,1018],[1,1034,1066],[1,1090,1096],[1,1103,1119],[1,1131,1225],[1,1231,1236],[1,1252,1262],[1,1306,1327],[1,1346,1358],
  [-1,326,360],[-1,360,406],[-1,435,476],[-1,493,565],[-1,578,614],[-1,836,928],[-1,955,1055],[-1,1071,1103],[-1,1143,1182],[-1,1196,1298],[-1,1315,1326],[-1,1353,1359]],
 yards:[[309,334,-8,-20.5,BRICK],[334,346,-8,-13.6,BRICK],[525,529.6,-7.4,-17,BRICK],[568,577,-7.4,-34,BRICK],[646,686,-7,-23,TAR],[866,881,-8.7,-15.5,BRICK],[1099.8,1111,-7,-21,TAR],
  [697,705,6.6,20,BRICK],[790.4,807,6.8,21,5],[965.3,976.2,6.8,15.6,BRICK],[1072.6,1085,7.8,14.6,SLABS],[1085.4,1098,7.6,14.6,BRICK],[1238.8,1243.4,8,34,TAR],[1243.4,1251.4,8,18,BRICK],[1260.2,1267.4,7.4,10.6,SLABS],[1319,1331,8,13,BRICK]],
 isles:[[155.5,158,4.9,6.9],[170.4,172.6,4.9,6.9],[182.4,184.6,4.9,6.9]],
 paint:[['dashes',17,54,1.3,.9],['dashes',68,94,.75],['line',112,152,-.6,0],['line',152,214,0,.8],['hatch',165,195,-4.8,-3.9],['box',96,104,.3,4.8],['line',214,250,.7],['line',214,250,1.8],['hatch',214,250,.7,1.8],['line',250,300,.7,-.3],['dashes',264,300,2.6],['hatch',268,290,-5.7,-4.8],['box',300.5,311.5,-.8,4.6],
  ['hatch',313,332,-2,-1],['line',313,400,-.9],['zigzag',400,414,-.7],['zebra',416,421,-4.7,3.2],['zigzag',423,450,-.6],['dashes',450,640,0],['line',640,680,0],['stop',672,0,-4.5,-.1],['zebra',681,685,-4.5,4.7],['dashes',686,700,0],['stop',696,0,.1,4.7],['line',700,804,0],['stop',804.6,0,-3.9,-.1],['hatch',820,827,-1.3,0],['stop',830.4,0,.1,4.9],['line',831,855,0],
  ['dashes',859,930,-.5,-.2],['dashes',945,984,-.1],['dashes',998,1024,-.1],['dashes',1036,1060,1],['dashes',1070,1112,0,.3],
  ['line',1115,1140,.3,.6],['line',1140,1160,.6,.8],['line',1160,1230,.8],['line',1230,1290,.8,0],['line',1290,1325,0,-.3],['zebra',1326.6,1329.4,-5.3,4.7]]
})
CITY.road(st)
CITY.kloof=st // city/kloof-plots.js goes on from here
CITY.fronts.on=on;CITY.fronts.uprights=uprights;CITY.fronts.shutters=shutters;CITY.fronts.all=all // for other streets
CITY.fronts.name(st.rows)
Object.assign(CITY.signColours??={},{"Rita's":['#2a2b2e','#d9b25a'],'Joy':['#f0efec','#7a3fb0'],'Vodka Bar':['#232425','#c23a2e'],'Museum of Illusions':['#1f3f8a','#ffffff'],'Workshop17':['#8a4b35','#ffffff'],
 'Junction':['#e3e4e4','#3a3d42'],'Sultan Sheesha':['#1d1f22','#ffffff'],'Skin & Sage':['#1d1f22','#c9a45c'],'Gym':['#2f5fa3','#ffffff'],'Wellness Studio':['#f1f0ec','#3f7a6a'],'Jup Meng Asian Market':['#c23a2e','#ffffff'],'Save More Market':['#2b2e33','#f2d23c'],
 'Our Local':['#b98a1e','#26282b'],'Plato':['#f3f2ee','#1f2022'],"Yindee's":['#f3f2ee','#2f5a3a'],'Judds Local':['#d9dbd8','#2b2d30'],'Oysters & Wine Bar':['#d9dbd8','#2b2d30'],'Vadivelu':['#d9622f','#ffffff'],'Steadfast Africa':['#f1f0ec','#77797c'],
 'Premier Shoes':['#d9cfb8','#3f6b4a'],'Bacinis':['#f1f0ec','#c23a2e'],'Seeff':['#1d2a4d','#ffffff'],'Palmhof Centre':['#bfbdc6','#26282b'],'Liquor Shop':['#d3d4d2','#2b2d2f'],'Van Hunks':['#2a2c2f','#e9e6de'],'Eat Stanbul':['#26282b','#5b9bd5'],
 'Vortex':['#1a1b1d','#d9dbda'],'Asoka':['#3f4145','#e9e6de'],'Batanga':['#26332c','#e9e6de'],'Saigon':['#2b2d30','#f2c23c'],'RE/MAX':['#f1f0ec','#c23a2e'],'Lim':['#1f2022','#c9cbcc'],"Toni's":['#2f63a3','#ffffff'],'Swift Laundry':['#1f2022','#ffffff'],
 'Taishan Kitchen':['#c8432b','#ffffff'],'Greeff':['#55585c','#ffffff'],'Christies':['#55585c','#ffffff'],'Stud':['#f1f0ec','#26282b'],'Coffee Bar':['#efeeea','#c23a2e'],'The Black Sheep':['#d9dadb','#1f2022'],'Studio Dresses':['#f0efeb','#26282b'],
 'Bootlegger':['#1f2022','#ffffff'],'Curiocity':['#f1f0ec','#1f2022'],'Continental Butchery':['#e9ecef','#26282b'],'Butchery & Deli':['#e9ecef','#c23a2e'],'Kloof Street Library':['#f1f0ec','#26304a'],'Meulenhof':['#8a4f3b','#ffffff'],'Ormeau':['#bdb5a6','#26282b'],
 'Liquorice & Lime':['#1f3a2a','#efe6cf'],'Lucky Lou':['#d9a79c','#ffffff'],'Concept':['#f1f0ec','#26282b'],'Cape Vaporium':['#f1f0ec','#26282b'],'Ricks Cafe':['#2a2b2e','#ffffff']})
}}
