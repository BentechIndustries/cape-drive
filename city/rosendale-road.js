'use strict' // keeps the names of the functions below out of the game's own
// Rosendale Road in Rondebosch, from Main Road along the mall to the footbridge over the Liesbeek, and the top of Roslyn Road:
// the tall hedge in front of the white flats, the picket fence on the corner, the gabled house, the cottage clinic under its
// plane trees, and on the side of the mall the bollards and the fence behind it. Then the palisade along Main Road, from the
// hedge on the corner to Wiersma Road. Set out by eye from Street View of September 2026 and October 2024, from places seen in
// two pictures; outlines of the buildings from OpenStreetMap. None of the pictures are in the game.
// The roads with their kerbs and paint are in city/rondebosch-road.js. Uses CITY.kit (city/plots.js) and CITY.mason
// (city/landmarks.js). Applied when a square arrives.
{
const M=CITY.mason,{face,bar,turned}=M,{spot}=CITY.rondebosch,{hypot,sin,cos,PI,floor}=Math
const MAP=CITY.kit([0,0],[1,0],{sparse:1}) // d is x and o is z: places in the world
const frame=(p,q)=>{let l=hypot(q[0]-p[0],q[1]-p[1]);return CITY.kit(p,[(q[0]-p[0])/l,(q[1]-p[1])/l],{sparse:1})} // d from p to q
const WHITE=0xf1efe9,TILE=0x86604c,PALE=0xb1ada4,GREEN=0x2f4f40,STEEL=0x9aa1a3,IVY=0x1f2a24

// ---------------------------------------------------------------- what the squares get
const ROWS=[],PARTS=[],TREES=[],LAMPS=[],CARS=[]
const near=(x,z,reach,fn)=>PARTS.push([x,z,reach,fn])
const lines_=(K,...list)=>{for(let l of list)for(let [p,r,fn] of K.parts(l))near(...K.at(...p),r+3,fn)}
const build=(K,...wings)=>ROWS.push(...K.rows({wings}))
const tree=(x,z,more)=>near(x,z,more.w/2+2,()=>MAP.tree(x,z,more))

// ---------------------------------------------------------------- the hedge that hides the flats, from Main Road round into Roslyn Road
const hedge=(h,t=1)=>['hedge',{h,t,col:0x46612c}]
lines_(MAP,[[7815.3,5186.8,...hedge(1.9)],[7823.3,5189.5,...hedge(2.1)],[7831,5190.3,...hedge(2.4)],[7840,5190.8,...hedge(2.5)],[7851,5191.1,...hedge(2.5)],[7861.5,5191.5,...hedge(2.45)],[7864.6,5192.8,...hedge(2.4)],[7866.7,5194.7,...hedge(2.3)],[7867.8,5197.6,...hedge(2.2)],[7867.6,5206,...hedge(2.1)],[7866.8,5222,...hedge(2.1)],[7866,5238,...hedge(2)],[7865.5,5249.6,'wall',{h:1.8}],[7863.5,5249.6]])
// the flats: three floors of white plaster under a wide white eave and brown tiles
{const K=frame([7825.35,5197.5],[7859.8,5199]),more={h:9.9,f:3,roof:'hip',pitch:.34,over:1,col:TILE,wall:WHITE,win:[3.3,.52,.9,2.15]}
 const loggia=(side,...at)=>at.flatMap(a=>[0,3.3,6.6].map(y=>[side,a,a+3.2,y,1.5,'solid',WHITE])),small=(side,...at)=>at.flatMap(a=>[3.3,6.6].map(y=>[side,a,a+1.7,y,.8,'bars',WHITE]))
 build(K,{r:[-11.76,-.25,-2.5,27.7],...more,decks:[...loggia('d-',5,17)]},{r:[-.3,34.5,0,11.63],...more,decks:[...small('o-',6,21.8),...loggia('d+',2.6)]},{r:[22.7,34.5,11.5,32.04],...more,decks:[...loggia('d+',15.5,25)]})}
for(let [x,z,h,w,o={}] of [[7827,5194.4,17,12.5],[7818.6,5192.4,16,11],[7838.4,5194.3,10.5,11,{leaf:[0xa9d466,0xbbe076,0x9cc658]}],[7845.6,5195,8,7.5],[7863.3,5196.6,11,9],[7863.2,5216.4,13,12,{leaf:[0xa9cf6a,0xbadc7c],limbs:6}]])tree(x,z,{h,w,low:.24,limbs:7,thick:h*.034,bark:0x6d6052,leaf:[0x9dbb6c,0x88a85a,0xacc97a],...o})
lines_(MAP,[[7834,5193,...hedge(2.6,1.4)],[7841.5,5193.4]]) // shrubs behind it

// ---------------------------------------------------------------- the corner of Roslyn Road: pickets with a hedge growing over them, a white wall, two houses
const pickets=['fence',{h:1.15,t:.05,col:0xf4f3ee,top:1.05,wide:.8,leaf:0x7a8c3c}]
lines_(MAP,[[7895.7,5196.5,...hedge(2.2,.8)],[7895.7,5190.6,...hedge(2.55)],[7889.4,5190.5,...hedge(2.55)],[7883.4,5190.4,...pickets],[7879.6,5190.4,...pickets],[7877.6,5192.2,...pickets],[7877.3,5198.4,'gate',{h:1.3,col:0xf4f3ee,type:21}],[7877.2,5199.7,...pickets],[7877.1,5202,...hedge(2.1)],[7876.7,5212.4,'wall',{h:1.65,col:0xf0eee8}],[7876,5229.4,'wall',{h:1.65,col:0xf0eee8}],[7880.2,5229]])
near(7876.4,5221,10,()=>{for(let i=0;i<3;i++)MAP.strip([7876.7,5212.6],[7876.05,5229.2],1.8+i*.17,1.93+i*.17,.04,C3(0xf4f3ef),13);for(let k=0;k<=7;k++){let t=k/7;MAP.pillar(7876.7-.65*t,5212.6+16.6*t,2.3,0xf0eee8,.12,13,null)}}) // slats over the wall
// a white house with a hipped roof, and a gable in the Cape Dutch manner to the street
{const K=frame([7880.1,5195.9],[7894.3,5196.5]);build(K,{r:[0,14.2,2.6,13.4],h:3.3,f:1,roof:'hip',pitch:.62,col:PALE,wall:WHITE,win:[2.9,.5,.8,2.1],front:[['o-',7.4,0x3a4a3a]]},{r:[9.3,13.7,.3,8],h:3.3,f:1,roof:'gable',run:'o',pitch:.85,over:.05,col:PALE,wall:WHITE,wins:{'o-':0},win:0},{r:[.2,9.2,.2,2.7],h:2.7,post:1,col:0xeeece4})
 near(...K.at(11.5,.2),5,()=>{let y=MAP.level(...K.at(11.5,-1))-.1,half=[[2.5,0],[2.5,3.3],[2.35,3.75],[1.95,3.95],[1.8,4.4],[1.72,4.9],[1.35,5.45],[.7,5.8],[0,5.9]],ring=[...half.map(([a,h])=>[11.5+a,h]),...half.slice(0,-1).reverse().map(([a,h])=>[11.5-a,h])]
  let P=(q,o)=>{let [x,z]=K.at(q[0],o);return [x,y+q[1],z]},out=K.toWorld(0,-1),tris=T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(...q)),[]);M.level(0)
  for(let t of tris)for(let [o,s] of [[.05,1],[.4,-1]])face('trim',t.map(i=>P(ring[i],o)),[out[0]*s,0,out[1]*s],0xf3f1eb)
  ring.forEach((q,i)=>{let r=ring[(i+1)%ring.length],m=[(q[0]+r[0])/2-11.5,(q[1]+r[1])/2-2.5],n=K.toWorld(m[0],0);if(i<ring.length-1)face('trim',[P(q,-.03),P(r,-.03),P(r,.45),P(q,.45)],[n[0]*.3,Math.max(.01,m[1]),n[1]*.3],0xe6e3da)})
  let win=(a,b,y0,y1)=>{let s=(d0,d1,h0,h1,o,c)=>face('trim',[[d0,h0],[d1,h0],[d1,h1],[d0,h1]].map(q=>P(q,o)),[out[0],0,out[1]],c,13);s(a-.12,b+.12,y0-.12,y1+.12,.03,0xffffff);s(a,b,y0,y1,.02,0x22292c);for(let k of [1/3,2/3])s(a+(b-a)*k-.025,a+(b-a)*k+.025,y0,y1,.01,0xf4f3ee);for(let k=1;k<3;k++)s(a,b,y0+(y1-y0)*k/3-.02,y0+(y1-y0)*k/3+.02,.01,0xf4f3ee)}
  win(10.5,12.5,1,2.6);win(11.15,11.85,4.1,5)})}
{const K=frame([7880.6,5216.9],[7922.4,5218.4]);build(K,{r:[0,41.8,0,12],h:5.8,f:2,roof:'gable',run:'d',pitch:.8,over:.25,col:0x8b8e90,wall:WHITE,win:[4.2,.42,.9,2.1]})}
tree(7886.6,5192.8,{h:12,w:6.6,low:.18,limbs:6,round:1.15,thick:.42,bark:0x7d7060,leaf:[0xe8cf62,0xd9c257,0x9fb84f,0xf0dc7c]}) // in yellow flower above the hedge
tree(7877.4,5232.9,{h:14,w:15,low:.2,limbs:8,thick:1,bark:0x9b8b78,leaf:[0x86a34f,0x9ab85c,0x76933f]}) // the old tree on the pavement

// ---------------------------------------------------------------- the clinic in its cottage: dark green tiles, a veranda behind white bars, brick all round
{const K=frame([7895.8,5196.75],[7907.9,5197.4]),bars=['bars',{h:2.6,col:0xf1f0ea,post:0xf1f0ea}]
 build(K,{r:[0,12.1,3.1,15],h:3.2,f:1,roof:'hip',pitch:.46,over:.6,col:GREEN,wall:0xe8e3d6,win:[2.6,.5,.8,2.1],front:[['o-',8.6,0x3f5a48]]},{r:[0,4.8,0,9],h:3.2,f:1,roof:'hip',pitch:.46,over:.6,col:GREEN,wall:0xe8e3d6,win:[2.3,.7,.8,2.1]},{r:[4.8,12.1,.1,3.2],h:2.75,post:1,col:0xeae6da})
 lines_(K,[[4.8,.3,...bars],[7.6,.3,'gate',{h:2.6,col:0xf1f0ea,type:17,post:0xf1f0ea}],[9,.3,...bars],[12,.3,...bars],[12,3.1]]) // the bars between the columns
 near(...K.at(9.2,-2),6,()=>{for(let d of [7.3,9.1])MAP.strip(K.at(d,-4.2),K.at(d,-.1),.05,.95,.01,C3(0x3f7a55),17,{kind:'rail'})})} // rails up to its door
for(let [x,z,h] of [[7899.6,5192.5,14],[7903.8,5194,13],[7906.4,5191.6,12]])tree(x,z,{h,w:9.5,low:.34,limbs:6,thick:.5,bark:0x8f8676,leaf:[0xa8cc62,0xb8da72,0x97bd55]})

// ---------------------------------------------------------------- along the mall
const striped=(x,z,h,r,square)=>near(x,z,1,()=>{let g=gnd(x,z),t=store('trim',x,z),n=5;for(let i=0;i<n;i++){let y0=g+(i?h*i/n:-.1),y1=g+h*(i+1)/n,c=i%2?0x26282a:0xe6b52e;if(square)block(t,x,z,y0,y1-y0,r*2,r*2,1,0,C3(c),13,.3);else pole(c,x,(y0+y1)/2-g,z,r*2,y1-y0,r*2)}furniture.push([x,z,x,z,r,false])})
for(let [x,z] of [[7854,5179.45],[7859.5,5179.95],[7863.95,5180.4],[7867.8,5180.85]])striped(x,z,.95,.1)
for(let [x,z] of [[7837.27,5174.6],[7844.42,5173.3]])striped(x,z,1.3,.09,true)
// steel pales behind the building, down to the path along the river and back
const pales=(h,col)=>['fence',{h,t:.04,col,type:17}]
lines_(MAP,[[7906.4,5179.4,'gate',{h:2.1,col:STEEL,type:17,post:STEEL}],[7910,5180.7,...pales(2.1,STEEL)],[7913.6,5181.6,...pales(2.1,STEEL)],[7915.4,5177.5,...pales(2.1,STEEL)],[7914.6,5160,...pales(2.1,STEEL)],[7914.2,5142.2,...pales(2.1,STEEL)],[7905.8,5141.7]])

// ---------------------------------------------------------------- along Main Road, from the hedge to Wiersma Road
{const at=(s,d,...what)=>[...spot(s,d),...what],ivy=['bars',{h:2,col:IVY,post:IVY}]
 lines_(MAP,[[7815.3,5186.8,...ivy],...[1031,1040,1050,1060,1070,1080,1090,1100,1108].map(s=>at(s,-15.8,...ivy)),at(1115,-16.4,...ivy),at(1121,-17.8,...pales(1.9,STEEL)),at(1125.4,-18.2,'gate',{h:1.9,col:STEEL,type:17,pier:0xf1efe9}),at(1135.6,-18.2,...pales(1.9,STEEL)),at(1147.4,-17.2,'wall',{h:1.9,col:0xf1efe9}),at(1153,-17.8,'wall',{h:1.9,col:0xc9b494}),at(1165,-17,'gate',{h:2,col:0x8a8f90,pier:0xc9b494}),at(1168.4,-17,'wall',{h:1.9,col:0xc9b494}),at(1180,-16.6,'wall',{h:1.9,col:0xc9b494}),at(1191,-16.2)])
 // ivy and shrubs that grow through the pales
 lines_(MAP,[1027,1040,1050,1060,1070,1080,1090,1100].map((s,i)=>at(s,-16.7,...hedge(i%3===1?2.5:2.1,.9))).concat([at(1112,-16.7)]))}

// ---------------------------------------------------------------- lamps, signs, parked cars
for(let [x,z,r] of [[7838.3,5189,PI],[7892.1,5189.5,PI],[7909.4,5190,PI],[7868.8,5199.4,PI/2],[7866.9,5231.5,PI/2]])LAMPS.push([x,z,r])
for(let [x,z,r] of [[7884.4,5187.65,-PI/2],[7890.3,5187.65,-PI/2],[7898.2,5187.8,-PI/2],[7904.2,5187.8,-PI/2],[7869.9,5204,PI],[7869.6,5210.4,PI],[7869.3,5216.6,PI]])CARS.push([x,z,r])
// a round or three-cornered plate on a pole, towards u, v. layers: [radius, colour, corners, turned by] one on the other
const plate=(x,z,u,v,y,...layers)=>near(x,z,1,()=>{
 let l=hypot(u-x,v-z),nx=(u-x)/l,nz=(v-z)/l,g=gnd(x,z);M.level(0);pole(0x8d9294,x,(y+.3)/2,z,.06,y+.3,.06)
 layers.forEach(([r,c,n=20,turn=0],k)=>{let P=(o)=>Array.from({length:n},(_,i)=>{let a=turn+i*2*PI/n,s=r*cos(a);return [x-nz*s+nx*o,g+y+r*sin(a),z+nx*s+nz*o]});face('trim',P(.05+k*.006),[nx,0,nz],c,13);if(!k)face('trim',P(.045),[-nx,0,-nz],0x9a9fa1,13)})
 furniture.push([x,z,x,z,.05,false])})
plate(7888.4,5182.55,7840,5180,2.3,[.31,0xc23a2c],[.24,0xf2f1ec],[.05,0x1d1f21]) // no stopping
plate(...spot(1015.8,-14.6),...spot(1000,-8),1.5,[.34,0xf2f1ec],[.31,0x1f56a8]) // keep left, at the head of the island

// ================================================================ called by city/city.js when a square has loaded
const inside_=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const HERE=[[7803,5182],[7826,5185.5],[7915,5188.6],[7915,5215],[7905,5231.5],[7874,5236],[7864,5250],[7862,5250],[7862,5230],[7812,5228],[7803,5194]] // where the map's garden walls, trees and lamps go
const HOUSES=[[7819,5210],[7887,5203],[7902,5205],[7900,5223]] // drawn here
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i!==15||j<10||j>11||data.rosendale)return;data.rosendale=true
 let mine=q=>floor(q[0]/500)===i&&floor(q[1]/500)===j,gone=q=>inside_(q[0],q[1],HERE)
 for(let k of ['walls','trees','lamps','cars'])if(data[k])data[k]=data[k].filter(q=>!gone(q))
 if(data.B)data.B=[...data.B.filter(b=>b.draw||!HOUSES.some(q=>inside_(...q,b[2]))),...ROWS.filter(b=>mine(b[2][0])).map(b=>Object.assign([...b],{paint:b.paint,draw:b.draw}))]
 for(let [k,list] of [['lamps',LAMPS],['cars',CARS],['trees',TREES],['local',PARTS]])data[k]=[...(data[k]||[]),...list.filter(mine)]
})
}
