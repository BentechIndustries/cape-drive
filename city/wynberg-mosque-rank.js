'use strict' // keeps the names of the functions below out of the game's own
// The second taxi rank of Wynberg, east of the station: an open steel roof beside Mosque Road where the minibuses stand in a row,
// the stony ground north of it where more of them wait, the traders on the other pavement, and the shops south of it. Judged from
// street pictures, which were only looked at. The first rank is in city/wynberg-station.js, the tools are those of city/street-kit.js.
{
const {max,min,hypot}=Math
// Mosque Road from Broad Road southwards: above zero is the side of the rank, below it that of the traders
const road=CITY.streetKit([[8028.4,9783.5],[8035.6,9812.1],[8068.8,9896.5],[8077.3,9921.1]])
// the yard, straight from north to south, so that a place in it is [z - 9840, 8050 - x]
const yard=CITY.streetKit([[8050,9840],[8050,9930]]),Y=(x,z)=>[z-9840,8050-x]
// the lane in front of the shops from the west: above zero is their side
const lane=CITY.streetKit([[7979.4,9922.4],[8026.4,9921.8],[8077.3,9921.1]])
const {things:T_,even,YOUNG}=road,{shop}=CITY.southMain.looks,{WHITE,YELLOW,RED,CHARCOAL}=CITY.southMain.paint

// ---------------------------------------------------------------- the roof: wider at its south end, on two rows of steel columns
const STEEL=0x9ea4a7,POST=0x6f7679,ROOF=[[8036,9860.5],[8045.5,9860.5],[8056.4,9893],[8041,9893]],HIGH=4.1,THICK=.42
const shelter=road.placed(...road.along(8045,9877),22,({x,z})=>{
 let g=max(...ROOF.map(q=>gnd(...q))),into=store('trim',x,z),face=(p,n,c,type=13)=>{let [A,B,C]=p,a=[0,1,2].map(i=>B[i]-A[i]),b=[0,1,2].map(i=>C[i]-A[i]),k=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
  if(k[0]*n[0]+k[1]*n[1]+k[2]*n[2]<0)p=[...p].reverse();quad(into,p,n,seen(c),p.map(v=>n[1]?[v[0]-x,v[2]-z,40,40]:[hypot(v[0]-p[0][0],v[2]-p[0][2]),v[1]-g,40,1]),NOWIN,[type,.3,0,0])}
 let at=(q,y)=>[q[0],g+y,q[1]];face(ROOF.map(q=>at(q,HIGH+THICK)),[0,1,0],0xb4b9bb);face(ROOF.map(q=>at(q,HIGH)),[0,-1,0],0x83898c)
 ROOF.forEach((a,i)=>{let b=ROOF[(i+1)%4],l=hypot(b[0]-a[0],b[1]-a[1]);face([at(a,HIGH),at(b,HIGH),at(b,HIGH+THICK),at(a,HIGH+THICK)],[(b[1]-a[1])/l,0,-(b[0]-a[0])/l],STEEL)})
 // columns under both long edges with a beam from one to the other
 for(let i=0;i<6;i++){let t=.05+.18*i,[p,q]=[[0,3,1],[1,2,-1]].map(([a,b,o])=>[ROOF[a][0]+(ROOF[b][0]-ROOF[a][0])*t+o*1.1,ROOF[a][1]+(ROOF[b][1]-ROOF[a][1])*t])
  for(let [u,v] of [p,q]){let e=gnd(u,v);road.box(u,v,e-.15,g+HIGH-e+.15,.2,.2,1,0,POST);furniture.push([u,v,u,v,.14,false])}
  road.box((p[0]+q[0])/2,p[1],g+HIGH-.26,.26,q[0]-p[0],.14,0,1,POST)}})

// ---------------------------------------------------------------- the yard with its taxis, nose to the roof, and what stands round it
const MESH={h:2,col:0x2c3236,post:0x2c3236},RAILS={h:1.7,foot:.6,wall:0xcfc3a4,col:0x2c3236,piers:3},WHITEWALL={h:1.9,col:0xe6e2d6},SIDE=6
const taxi=(s,d,to)=>[s,d,to,'taxi'],row=even(9863.6,9891,10)
// the place along Mosque Road where its fence comes to z on the map
const zAt=z=>{let s=z-9783.5;for(let i=0;i<9;i++)s+=z-road.spot(s,SIDE)[1];return s}
// the ground from one z to another, from its west side to the fence along the road, in strips that follow the bend
const strips=(z0,z1,west,to)=>even(z0,z1,Math.ceil((z1-z0)/2)).map(z=>[z-9841,z-9839,8050-road.spot(zAt(z),SIDE-.4)[0],8050-west,to])
yard.build({areas:['wynberg'],gone:[Y(8045,9877)],
 // brick under the roof and before it, sand and stones to the north, tar between the trees to the south
 paved:[[20,53.4,-7,14.5,24],...strips(9849,9895,8014,4),...strips(9792,9849,8011,27),[57,80,-14,27,4]],
 plain:[[6,60,-25,37],[-30,6,-8,34]],
 strokes:row.concat(9894).flatMap((z,i)=>[[z-9841.5,14.6,z-9841.5,22,.1,0]]),
 cars:[...row.filter((_,i)=>i!==3&&i!==7).map(z=>taxi(z-9840,18.3,'out')),...[[8029,9826,1],[8027,9833,1],[8026,9840,1],[8037,9843,-1]].map(([x,z,to])=>taxi(...Y(x,z),to==1?'out':1)),
  ...[8032,8039,8046].map(x=>taxi(...Y(x,9900.6),'out'))],
 trees:[...even(9866,9891,6).map(z=>[...Y(8018,z),4.6,0,9]),[...Y(8030,9908),4,3.4,YOUNG],[...Y(8045.6,9905.4),4.4,4,YOUNG],[...Y(8052,9911),4,3.2,YOUNG]]})
road.build({areas:['wynberg'],
 // the other pavement, all brick
 paved:[[62,128,-21,-3.4,1]],plain:[[62,128,-15,6]],
 fences:[
  // railings on a low wall from the railway to the way in, dark mesh from there round to the wall of the mosque, which goes back to the railway
  [[8017,9790,'bars',RAILS],[8023.6,9791,'bars',RAILS],[zAt(9796),SIDE,'bars',RAILS],[zAt(9851),SIDE,'way',MESH],[zAt(9860),SIDE,'mesh',MESH],[zAt(9893.9),SIDE,'mesh',MESH],[8059.4,9893.9]],
  // the way out to the lane, and what is south of the yard
  [[8040,9893.9,'mesh',MESH],[8052.4,9893.9,'way',MESH],[8059.4,9893.9]],
  [[8040,9893.9,'mesh',MESH],[8029,9893.9,'way',MESH],[8020.4,9893.9,'mesh',MESH],[8016.4,9893.9,'wall',WHITEWALL],[8016.4,9862,'wall',WHITEWALL],[7991.1,9862]]],
 pieces:[shelter,
  // cones of concrete along the kerb
  ...even(zAt(9863),zAt(9891),11).map(s=>T_.bollard(s,4,0xb9b5a9,.75,.17)),...even(66,122,20).map(s=>T_.bollard(s,-4.2,0xb9b5a9,.75,.17)),
  // the traders: blue containers, and red cloth beside them
  ...[[8064,9862.5,3],[8073,9887,3],[8077.6,9886.5,5]].map(([x,z,l])=>{let [s,d]=road.along(x,z);return T_.box_(s-l/2,s+l/2,d-1.1,d+1.1,0,2.4,0x2f56a8,12)}),
  ...[[8064.6,9868,RED],[8068.6,9878.6,RED],[8074.4,9892.4,0x2c5d3c],[8077.4,9897.8,RED]].map(([x,z,c])=>T_.stall(...road.along(x,z),'umbrella',c,2.4)),
  T_.bin(zAt(9880),4.8),T_.bin(road.along(8066,9872)[0],-5.4),
  T_.billboard(zAt(9888)-1.1,zAt(9888)+1.1,5.4,2.3,.9,YELLOW,[['TAXI RANK',.5,2.75,.34,1.8,CHARCOAL]],{posts:1,post:POST})],
 trees:[[zAt(9872),4.8,3.6,3,YOUNG],[zAt(9883.4),4.8,3.4,2.8,YOUNG]]})

// ---------------------------------------------------------------- the shopping centre south of the lane: salmon plaster, a long white canopy
lane.build({areas:['wynberg'],
 rows:[[55,14,{...shop,on:['Bexhill Road','Mosque Road'],high:5.4,wall:0xd99a80,trim:0xe9e3d8,top:.6,sides:true,shops:['Superette','Fashion','Take Aways','Furniture','Cell Shop','Pharmacy'],board:0xe9e3d8,glass:2.5,
  more(k){if(!k.road||k.l<12)return;k.band(3.3,.3,2,0xf1f0ec);k.words('CASTLETOWN CENTRE',k.at(0),4.75,.8,min(13,k.l-3),WHITE,{out:.1})}}]]})
}
