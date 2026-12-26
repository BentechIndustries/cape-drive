'use strict'
// Buitengracht Street between Strand Street and Buiten Street, read by eye off street pictures and pictures from above,
// which were only looked at. Shop names are plain lettering. Every place is counted along the carriageway that leads up from
// the Foreshore: [s, d], metres from its first point in the map and metres to its right. Buildings below zero stand on the
// city side. Those above 25 stand across the street, on the side of the Bo-Kaap: between the two carriageways lies a strip
// up to 14 metres wide, with paving, plane trees and parked cars. What stands at Wale Street is in city/wale.js.
{
const {old,late,plain,glassy,deck,WHITE,IRON,survey,on,all,uprights,shutters}=CITY.fronts,M=CITY.mason
const DARK=0x1f2224,BRICK=2,SLABS=1,TAR=0
const glass=(e,m,a,w,[y0,y1],across,up,col=0x3a464e,o=.06,bar=.05)=>{M.level(m.y0);M.strip('trim',e.x+a*e.nz+o*e.nx,e.z-a*e.nx+o*e.nz,w,e.nx,e.nz,y0,y1,col,19,[across,up,bar,.3])}
const each_=(e,bay,fn)=>{let n=Math.max(1,Math.floor(e.l/bay+.5)),w=e.l/n;for(let i=0;i<n;i++)fn(((i+.5)/n-.5)*e.l,w,i)} // the bays in which a wall has its windows
// white hoods over the windows, and corner stones round them
const hoods=(bay,w,rows,col=WHITE)=>on(2.5,(e,m,put)=>each_(e,bay,a=>{for(let y of rows){put(a,.01,y,.2,w,.2,col);put(a,.01,y+.2,.14,w*.7,.16,col)}}))
const stones=(bay,w,rows,h,col=WHITE)=>on(2.5,(e,m,put)=>each_(e,bay,a=>{for(let y of rows){for(let k of [-1,1])for(let i=0;i<4;i++)put(a+k*(w/2+(i%2?.16:.24)),.01,y+i*h/4,h/4-.03,i%2?.32:.48,.07,col);put(a,.01,y+h,.3,w+.9,.09,col);put(a,.01,y-.2,.2,w+.6,.14,col)}}))
const PLANK={...old,floors:3,high:3.7,trim:WHITE,kind:4,bay:2.5,frac:.4,sill:.7,head:2.7,top:.9,belt:[[3.5,3.8,.14,WHITE],[7.2,7.4,.1,WHITE],[11,11.4,.3,WHITE]]}
const edges=on(3,(e,m,put)=>{for(let k of [-1,1])put(k*(e.l/2-.25),.01,0,11,.5,.1,WHITE)})

const ROWS=[
 // the city side. From Castle Street: the painted brick block with the carpet shops, and the wall of green
 [768,-10.9,{...late,corner:'Castle Street',floors:3,high:4.3,wall:0xc4c8c7,brick:true,trim:0x6b7378,kind:3,bay:4.7,frac:.84,sill:1.1,head:3,top:.9,board:0xb5322c,slab:0xd4d6d4,cover:1,shops:['Rugs & Kilims','Lighting','Furniture'],
  more:on(12,(e,m,put)=>{let a=e.l/2-2.6;put(a,.01,3.6,12.6,5,.7,0xb7b6b0,8);glass(e,m,a+.4,2.4,[4.6,14.6],2,7,0x33507a,.74);for(let i=1;i<4;i++)put(-e.l/2+i*4.7,.01,4.3,8.8,.4,.35,0x8a9194)}),signs:[[.86,15.4,3.6,.6,'Nucleus',[.7,.8],0x26282b]]}],
 [797,-10.2,{...late,corner:'Hout Street',floors:3,high:4,wall:0x2a2e2d,trim:0x3a3f3d,kind:0,top:.6,shops:false,
  more:on(20,(e,m,put)=>{let l=e.l*.7,a=-e.l*.13;for(let i=0,n=Math.round(l/.55);i<n;i++)put(a+((i+.5)/n-.5)*l,.05,4.3,8,.5,.22+.12*hash(i,3),[0x2f4d36,0x274230,0x36573d][i%3]);for(let k of [-1,1])put(a+k*l/2,.01,4.2,8.3,.2,.5,0x4a4f4d);put(a,.01,12.4,.2,l,.5,0x4a4f4d)
   for(let [u,v,w,y] of [[0,0,.3,4.4],[-.2,-1.6,.18,7],[.2,1.5,.18,7.4],[0,.7,.14,8.4],[-.1,-.8,.14,8.8]])put.face([[a+u-w,.42,y],[a+u+w,.42,y],[a+v+w*.4,.42,11.9],[a+v-w*.4,.42,11.9]],0xa98d64)
   let b=e.l/2-e.l*.09;for(let i=0;i<14;i++)put(b,.05,4.4+i*.58,.28,e.l*.17,.25,0x17191a)
   for(let i=0,n=Math.round(e.l/3);i<n;i++)glass(e,m,((i+.5)/n-.5)*e.l,1.6,[.9,3.2],2,2,0x59646a,.07);put(0,.01,3.7,.3,e.l,.4,0x3a3f3d)})}],
 // from Hout Street: two plastered houses with white hoods over their windows, one ochre and one slate blue
 ...[831.6,836.6].map((s,i)=>[s,-9,{...PLANK,corner:i?undefined:'Hout Street',wall:0xd6a862,board:0x232425,shops:[i?'Bo-Vine':'Laundry'],awnings:[[.5,4.5,3.7,1.8,0x26272a]],more:all(hoods(2.5,1.35,[6.45,10.15]),edges)}]),
 [842,-9,{...PLANK,wall:0x596273,board:0x4a4657,shops:['Studio House'],more:all(hoods(2.5,1.35,[6.45,10.15]),edges)}],
 // the navy front with its white pilasters over a veranda, the white store with its roof to the street, number 73 and its white neighbour
 [853,-9.4,{...old,floors:2,high:4.4,wall:0x1f2b45,trim:WHITE,kind:4,bay:2.55,frac:.42,sill:.5,head:3.4,top:1.4,board:DARK,shops:['Antiques','Tiles'],stoep:deck(IRON,{column:'slim',floors:1,rail:false,slab:0xe4e3de}),belt:[[8.7,9.1,.3,WHITE],[4.3,4.6,.14,WHITE]],crown:[[.5,7,.8,'step',WHITE]],
  more:on(9,(e,m,put)=>{let n=Math.floor(e.l/2.55+.5);for(let i=0;i<=n;i++)put((i/n-.5)*(e.l-.5),.01,4.6,4.1,.5,.2,WHITE)})}],
 [865,-9.3,{...old,look:'manor',floors:4,high:3.3,wall:0xeeeeea,trim:DARK,kind:4,bay:4,frac:.34,sill:.8,head:2.5,top:0,flat:false,iron:1,roof:0xc9cccb,shops:false,belt:[[3.2,3.35,.08,0xd9d9d4],[6.5,6.65,.08,0xd9d9d4],[9.8,9.95,.08,0xd9d9d4]],
  more:on(6,(e,m,put)=>{put(-.4,.02,-.3,3,2.4,.08,0x4a4038);put(2.6,.03,1,1.4,1.7,.06,0x5a2a26)}),signs:[[.6,8.6,2,.5,'Acre',.05,0xeeeeea]]}],
 [873.6,-9.4,{...old,look:'manor',floors:4,high:3.3,wall:0x5f5051,trim:WHITE,kind:4,bay:3.9,frac:.36,sill:.7,head:2.6,top:0,flat:false,roof:0x9c7059,shops:false,belt:[[3.3,3.5,.12,0x55474a]],
  more:all(stones(3.9,1.4,[4,7.3,10.6],1.9),on(6,(e,m,put)=>{put(1.6,.02,-.3,3.1,2.9,.06,WHITE);glass(e,m,1.6,2.4,[-.2,2.5],4,3,0x35463f,.1);for(let k of [-.1,3.3]){put(k,.5,-.4,1,.6,.6,0x35393b);put(k,.55,.6,1,.5,.5,0x4d6a3c)}}))}],
 [885.5,-9.6,{...old,corner:'Shortmarket Street',floors:2,high:4.4,wall:0xf0efeb,trim:0x4a4a48,kind:4,bay:5,frac:.26,sill:.8,head:2.9,top:1.1,shops:false,belt:[[9.4,9.8,.25,WHITE]],
  more:all(shutters(5,.26,[.75,5.15],2.2,0x6b3a28,.45),on(12,(e,m,put)=>{put(0,.01,-1.2,1.35,e.l-1,1.5,0x9a5a45);for(let i=0;i<=8;i++)put.solid((i/8-.5)*(e.l-2),1.2,.35);put(-.4,.02,.1,2.5,1.4,.08,0x7a4028);for(let k of [-5,3.5]){put(k,.4,.15,.8,.7,.7,0x6b7f3a);put(k,.45,.95,1.1,.6,.6,0x4d6a3c)}
   glass(e,m,0,e.l-1,[9.9,12],8,1,0x9db4bd,-2);put(0,-5.2,12,.18,e.l-.4,3.6,0xe4e3de);for(let k of [-1,1])put(k*(e.l/2-.4),-2.2,9.6,2.5,.2,.2,WHITE)}))}],
 // the white block over the filling station at Church Street is in city/wale.js. Between Wale and Dorp Street
 [1185,-7,{...late,corner:'Dorp Street',floors:4,high:3.5,wall:0x3b3c40,trim:0x55575b,kind:3,bay:3,frac:.7,top:.8,board:DARK,shops:['Night Club']}],
 // from Leeuwen Street: the long white offices with slatted sunshades over every strip of windows
 [1310,-11.4,{...late,corner:'Pepper Street',floors:5,high:3.9,wall:0xe8ebed,trim:0xc9d2da,kind:3,bay:3.4,frac:.96,sill:1.6,head:2.9,top:1,shops:false,belt:[[-1.5,1.3,.12,0x74889f],...[1,2,3,4].map(k=>[k*3.9+.35,k*3.9+1.5,.06,0x7f93ad])],
  more:on(20,(e,m,put)=>{let n=Math.round(e.l/10.2);for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*e.l,w=e.l/n;put(a+w/2-.35,.01,1.3,19,.7,.1,0xe8ebed);for(let f=0;f<5;f++){for(let k=0;k<4;k++)put(a,.35+k*.17,2.7+f*3.9+(3-k)*.13,.06,w-1.1,.13,0xcfc9b4);for(let k of [-1,0,1])put(a+k*(w-1.3)/2,.12,1.4+f*3.9,1.9,.07,.14,0x35544f);if(i%2)put(a-2,.07,.6+f*3.9,.5,1.4,.05,0x9fb0c2)}}})}],
 // the Buitengracht Centre: a car showroom under a tower with a blank end, and the white block over the filling station
 [1390,-8.9,{...late,corner:'Pepper Street',floors:2,high:4.6,wall:0x8f8d86,trim:0xbdb6a5,kind:0,top:1.2,shops:false,belt:[[4.2,5.2,.5,0xb7b0a0],[9,10.4,.35,0xb7b0a0]],
  back:[7,{...late,floors:13,high:3.4,wall:0xb0aca2,trim:0xd0c3a6,kind:3,bay:3.2,frac:.92,sill:1.1,head:2.6,rails:false,shops:false}],
  more:on(8,(e,m,put)=>{let n=Math.max(1,Math.round(e.l/6));for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*e.l,w=e.l/n;if((i+1)%4)glass(e,m,a,w-.5,[-.3,4],3,2,0x3c4a50,.08);else put(a,.02,-1,5.2,w-.4,.12,0x55565a);put(a+w/2-.15,.01,-1.2,5.4,.3,.45,0x6d6c68)}
   for(let i=0,k=Math.round(e.l/1.6);i<k;i++)put(((i+.5)/k-.5)*e.l,.02,5.4,3.4,.06,.05,0x5f5f5b)}),signs:[[1376,3,5.4,.8,'Buitengracht Centre',[.12,.2],0x55565a]]}],
 [1472,-13,{...plain,corner:'Buiten Street',floors:5,high:3.7,wall:0xeeefee,trim:0x3f5268,kind:1,bay:3.4,frac:.72,sill:1,head:2.7,top:.9,shops:false,belt:[[3.7,4.7,.7,0x2f57a0],[-1.5,3.7,.05,0x3b3c3e]],
  more:on(30,(e,m,put)=>{let n=Math.round(e.l/6);for(let i=0;i<=n;i++){let a=(i/n-.5)*(e.l-.5);put(a,.01,4.7,14.3,.35,.2,WHITE);if(i>1){put(a,.2,-1,4.8,.4,.4,0xb9b5a6);put.solid(a,.4,.3);for(let k of [-1,1])put.face([[a+k*.1,.4,2.2],[a+k*.1,.4,2.7],[a+k*1.7,.4,3.7],[a+k*1.7,.4,3.3]],0xb9b5a6)}}
   put(-e.l/2+6.5,.06,-1,4.7,11,.5,0xb98d52);glass(e,m,-e.l/2+4,5,[-.2,2.5],4,2,0x46535a,.58)}),
  signs:[[1448.6,3.2,4,.8,'Superette',[.55,.62],0xb5322c],[1451,4.2,5,.9,'Fuel',[.68,.74],0xeeefee]]}],
 // across the street, from Shortmarket Street down: a car workshop in white and blue, The Studios with their round tops
 [880,31.4,{...old,corner:'Shortmarket Street',floors:2,high:4.4,wall:0xeef0f0,trim:0x7d8790,kind:4,bay:3.4,frac:.34,sill:1,head:2.6,top:1,shops:false,belt:[[-1.5,3.3,.06,0x2b4a9c],[3.3,4.9,.2,0x2f62b4]],
  more:on(12,(e,m,put)=>each_(e,5,(a,w,i)=>{put(a,.08,-.2,3,2.6,.05,i%2?0x1c2630:0x3a4148)})),signs:[[.5,4.1,14,1.1,'Cape City Auto Care',[.2,.28],0xf0c93a]]}],
 [992,31.8,{...plain,look:'deco',corner:'Longmarket Street',floors:8,high:3.8,wall:0xe4e0d1,trim:0xf0ede2,kind:4,bay:3.6,frac:.44,sill:1,head:2.7,top:1.2,shops:false,belt:[[-1.5,4.2,.12,0x5b646c],[4.2,4.6,.3,0xf0ede2]],
  more:on(10,(e,m,put)=>{let wide=e.l>20,n=wide?4:1,w=e.l/n;for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*e.l;if(wide){put(a,.01,16.6,14.6,w-1,.35,0xeae6d9);glass(e,m,a,w-2.2,[17.4,21],8,6,0x4a565d,.4);glass(e,m,a,w-2.2,[21.8,25.6],8,6,0x4a565d,.4)
     for(let k=0;k<7;k++){let t=(k+.5)/7;put(a,.01,31.2+t*2.4,.36,(w-1)*Math.sqrt(1-t*t),.35,0xeae6d9);if(k<6)put(a,.37,26.6+t*2.6,.42,(w-2.4)*Math.sqrt(1-t*t),.05,0x4a565d)}put(a,.36,26.4,.25,w-1.8,.1,0xf0ede2)}
    else for(let r=0;r<3;r++)for(let k=-1;k<2;k++)put(a+k*1.5,.02,15+r*4.4,2.9,.6,.05,0x39434a)
    if(wide)glass(e,m,a,w-2,[-.2,3.6],4,2,0x39454c,.16);else{put(a,.14,-.4,4,4.4,.08,0x23272a);put(a,.14,3.5,.5,5,.9,0x3c444a)}}}),signs:[[1000,13.6,7,1,'The Studios',[.02,.1],0xe4e0d1]]}],
 // Merchant House with its white blades beside a strip of brick, a workshop with a café, and the hotel at Wale Street
 [1018.6,31.8,{...plain,floors:11,high:3.4,wall:0x33404f,trim:0xe9eaea,kind:1,bay:2.1,frac:.8,sill:.7,head:2.8,top:1,shops:false,belt:[[-1.5,4.8,.1,0xaeb0ae],[4.8,5.3,2.2,0xd0cbbd],[5.3,7,.12,0x7a5240]],
  more:on(12,(e,m,put)=>{let l=e.l-2.2,a=-1.1;for(let i=0;i<=9;i++)put(a+(i/9-.5)*(l-.3),.01,7,31,.3,.75,0xf0f1f1);for(let i=0;i<9;i++)for(let r=0;r<9;r++)put(a+((i+.5)/9-.5)*(l-.3),.02,6.95+r*3.4,.95,l/9-.3,.08,0xdfe2e3)
   put(e.l/2-1.1,.01,4.9,33.6,2.2,.3,0x9a5238);glass(e,m,-e.l*.17,e.l*.6,[1.2,3.9],6,3,0x2f383d,.14);put(e.l*.3,.12,-.3,3.6,3.4,.06,0x1d2022)}),signs:[[.8,4.2,3.8,.8,'Merchant House',.2,0xaeb0ae]]}],
 [1050,29,{...late,corner:'Church Street',floors:3,high:4.2,wall:0xaab2b9,trim:0xdfe3e5,kind:4,bay:4.4,frac:.8,sill:1.1,head:3,top:.7,board:0x26282b,slab:0x4a4e52,cover:1,shops:['Coffee Bar','Laude'],
  back:[14,{...late,floors:5,high:3.6,wall:0xb4bac0,trim:0xdfe3e5,kind:3,bay:4,frac:.8,shops:false}],
  more:on(12,(e,m,put)=>{let c=[0xf0efeb,0x26304a,0xf0efeb,0x2f62a8,0xf0efeb,0xeceae4];for(let i=0;i<6;i++)put(((i+.5)/6-.5)*(e.l-.4),.02,7.7,1.35,e.l/6-.15,.18,c[i])}),signs:[[.42,8.4,6.6,1.1,'Panel Beaters',[.2,.3],0x26304a]]}],
 [1084,30.4,{...plain,corner:'Wale Street',floors:13,high:3.3,wall:0xc4bcad,trim:0xd6cfc1,kind:1,bay:3.5,frac:.46,sill:.8,head:2.4,top:1.2,shops:false,belt:[[-1.5,5.4,.1,0x8c8579],[5.4,6.6,1.6,0xb4ac9e],[38,38.5,.35,0xd6cfc1]],
  more:on(6,(e,m,put)=>{let n=Math.round(e.l/4.6);for(let i=0;i<=n;i++){let a=(i/n-.5)*(e.l-.9);put(a,.7,-1.2,6.7,.8,.8,0xaaa294);put.solid(a,1.1,.45)}for(let i=0;i<n;i++)glass(e,m,((i+.5)/n-.5)*e.l,e.l/n-1.1,[-.2,4.6],3,3,0x34393c,.14)}),signs:[[1101,6,6,.8,'Hyatt Regency',[1.65,1.72],0xb4ac9e]]}]
]
const GREEN=[[757,819.4,18.1],[824.3,897.4,17.3],[903.7,955,16.6],[959.8,1030,16.4],[1030,1058,15.8]] // the strip between the carriageways, from street to street, and how far across
const TIP=[[1058,1070,14.6],[1070,1080,13],[1080,1090,11.6],[1090,1098,10.4]] // and its narrow end at Wale Street, paved all over
const bend=l=>l.flatMap(([a,b,...r])=>{let n=Math.ceil((b-a)/9),at=k=>a+(b-a)*k/n;return [...Array(n)].map((_,k)=>[at(k),at(k+1),...r])}) // in short pieces, because the street bends
const ST=[0,1].map(nth=>survey({name:'Buitengracht Street',nth,from:735,to:1515,front:6,outward:75,within:6,rows:[]})).find(st=>st?.row[2][0][1]<0)
if(ST){
 ST.rows=ROWS.map(([s,d,front])=>[s,Math.sign(d),front,Math.abs(d)])
 Object.assign(ST,{kerbs:[[735,5,5]],lanes:[[0,10,0]],walks:[[-1,735,895,5.05,SLABS],[-1,895,1515,5.05,SLABS],[1,735,1515,0,SLABS]],
  yards:bend([...GREEN.flatMap(([a,b,far])=>[[a,b,4.95,8.6,SLABS],[a,a+4,8.6,far,SLABS],[b-4,b,8.6,far,SLABS],[a+4,b-4,8.6,far-1.6,TAR],[a+4,b-4,far-1.6,far,SLABS]]),...TIP.map(([a,b,far])=>[a,b,4.95,far,SLABS]),
   ...[[757,817],[829,893],[1040,1103],[1133,1188],[1216,1260],[1357,1427]].map(([a,b])=>[a,b,-11.5,-8,SLABS]),[1446,1505,-15,-8,TAR]]),
  bays:[[-1,770,814,.88,1],[-1,832,890,.88,1],[-1,1070,1096,.88,1],[-1,1220,1258,.88,1]],
  paint:[...[[735,744],[757,816],[829,892],[909,1020],[1034,1104],[1130,1190],[1212,1342],[1360,1425],[1440,1506]].map(([a,b])=>['dashes',a,b,1.15]),...[744,817.5,893.5,953,1021.5,1105,1190.5,1343,1427,1507].map(s=>['stop',s,0,-4.9,4.9])]})
 CITY.road(ST);CITY.fronts.name(ST.rows)
 Object.assign(CITY.signColours??={},{'Nucleus':['#26282b','#f0efeb'],'Acre':['#eeeeea','#3b3a37'],'Buitengracht Centre':['#55565a','#e4e3de'],'Fuel':['#eeefee','#2f57a0'],'Cape City Auto Care':['#f0c93a','#1f3f8f'],'The Studios':['#e4e0d1','#5b646c'],
  'Merchant House':['#aeb0ae','#26282b'],'Laude':['#1d1f20','#eceae4'],'Panel Beaters':['#26304a','#ffffff'],'Hyatt Regency':['#b4ac9e','#26304a'],'Rugs & Kilims':['#b5322c','#ffffff'],'Tiles':['#1f2224','#e4e3de'],'Bo-Vine':['#232425','#f0efeb'],'Laundry':['#232425','#f0efeb']})
 // two building sites: hoarding all the way round, with a gate, and on one of them the frame of a tower that is going up
 const fence=(p,h=2.7)=>{M.level(0);M.around(p,(x,z,l,nx,nz,[a,b],[c,d])=>{let n=Math.max(1,Math.round(l/4));for(let i=0;i<n;i++){let P=k=>[a+(c-a)*k/n,b+(d-b)*k/n],[u,v]=P(i),[U,V]=P(i+1),g=Math.min(gnd(u,v),gnd(U,V)),X=(u+U)/2,Z=(v+V)/2,gate=l>30&&i===(n>>1);block(store('trim',X,Z),X,Z,g-.5,h+.5,l/n+.02,gate?.1:.14,nx,nz,C3(gate?0x9a9d9e:0x1d1f21),gate?21:21,.3);furniture.push([u,v,U,V,.1,false])}})}
 const SITE=[[1216,-11],[1260.6,-11],[1260.6,-70],[1216,-70]],TOWER=[[906,31.6],[955,31.2],[956,94.5],[931.4,94.5],[930.8,59.6],[906.2,59.8]]
 const place=l=>l.map(q=>ST.spot(...q).map(v=>Math.round(v*100)/100))
 function frame(p){
  let [x,z]=ST.spot(931,46),[u,v]=ST.spot(930,46),f=M.grid(x,z,u-x,v-z),y0=Math.min(...p.map(q=>gnd(...q)));M.level(y0)
  for(let k=0;k<=11;k++)M.box_('shell',f,0,0,k*3.6-.4,46,.4,23,0xb5b0a5);for(let i=0;i<=6;i++)for(let b of [-10.8,0,10.8])M.box_('trim',f,(i/6-.5)*44.6,b,-1,.7,40.8,.7,0xa8a398);M.box_('shell',f,12,3,0,8,45,7,0xaaa59a)
  for(let {x,z,l,nx,nz} of M.wallsOf(f,-22.4,22.4,-11,11))for(let k=1;k<5;k++)M.strip('trim',x,z,l,nx,nz,k*3.6,k*3.6+3.1,0x5b7f9c,19,[Math.round(l/2.2),1,.06,.3])
  fence(p)}
 CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
  let [x0,z0,x1,z1]=[2560,370,3160,1020];if(area!=='bowl'||data.buitengracht||x0>i*500+650||x1<i*500-150||z0>j*500+650||z1<j*500-150)return;data.buitengracht=true
  let mine=(x,z)=>x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500,middle=p=>[0,1].map(k=>(Math.min(...p.map(q=>q[k]))+Math.max(...p.map(q=>q[k])))/2)
  let amid=(x,z)=>{if(!ST.near(x,z))return false;let [s,d]=ST.along(x,z);return [...GREEN,...TIP].some(([a,b,far])=>s>a-3&&s<b+3&&d>5.2&&d<far+.6)}
  data.trees=(data.trees||[]).filter(([x,z])=>!amid(x,z))
  ST.lay(data,i,j)
  // the navy house has a front with many small steps in the map
  for(let b of data.B)if(!b.front&&!b.draw){let [x,z]=middle(b[2]);if(!ST.near(x,z))continue;let [s,d]=ST.along(x,z)
   if(Math.abs(s-852.7)<2&&Math.abs(d+24.6)<3)b[2]=place([[846.1,-9.1],[861,-9.1],[860.9,-40.4],[844.6,-40.3]])
   for(let [p,draw,S,D] of [[SITE,fence,1238,-40.6],[TOWER,frame,935.7,58.5]])if(Math.abs(s-S)<4&&Math.abs(d-D)<4){b[2]=place(p);b[0]=1;b.paint=0x1d1f21;b.open=b.route=true;b.draw=()=>draw(b[2])}}
  CITY.fronts.dress(ST,data.B,[i*500-150,j*500-150,i*500+650,j*500+650])
  let car=(s,d,r)=>{let q=ST.spot(s,d);if(mine(...q))(data.cars??=[]).push([...q,ST.turn(s,d)+r])}
  for(let [a,b,far] of GREEN){
   for(let k=0,n=Math.round((b-a-6)/10);k<=n;k++){let s=a+3+(b-a-6)*k/n,q=ST.spot(s,6.9);if(mine(...q))data.trees.push([...q,-1,8.5+hash(s,5)*3,7+hash(s,7)*2])}
   for(let s=a+5.6;s<b-5;s+=2.8)car(s,11.4,Math.PI/2)}
  // the car park on Riebeek Square
  for(let d of [-15,-21,-33,-39])for(let s=930;s<1012;s+=2.9)if(hash(s,d)<.75)car(s,d,Math.PI/2)
  for(let [s,d] of [[1066,7],[1076,7],[1087,7],[1222,-8.6],[1236,-8.4],[1251,-8.6]]){let q=ST.spot(s,d);if(mine(...q))data.trees.push([...q,-1,9.5+hash(s,1)*2,6.5])}})
}
}
