'use strict'
// The fence round the goods yard and Ysterplaat station: one line that goes along the north side of the goods line, round its
// end and back beside the open space in front of the station, along the platforms, down the bank of the Salt River, round
// the containers and up Sunnyside Crescent to the truck gate. Gates are drawn by city/goods-yard.js.
// It takes the place of what tools/rail_fences.py made along the edge of the old map, where the tracks were cut off. Loaded
// between city/rail-fences-data.js and city/rail-fences.js, which builds it with the rest.
if(CITY.railFences&&CITY.goodsYard){
const near=(p,x,z,r=1)=>Math.hypot(p[0]-x,p[1]-z)<r,cut=481 // the old edge ran along here
const out=[]
for(let [look,line] of CITY.railFences){
 let at=line.findIndex(p=>near(p,7817.2,481)),south=line.findIndex(p=>near(p,8308.6,617.9))
 if(at>=0)line=line.slice(at) // from the north side of the tracks on to the west
 else if(south>=0)line=[...line.slice(0,south+1),[8353.9,630.4]] // the south side, as far as the truck gate
 else if(line.every(([x,z])=>x>7800&&Math.abs(z-cut)<1))continue
 out.push([look,line])}
out.push(['palisade',[[7817.2,481],[7882,464.3],[7986,448.4],[8090,423.1],[8138,415.3],[8186,404.1],[8298.7,397.1]]],
 ['palisade',[[8304.7,396.7],[8370,392.7],[8386,390.3],[8418,383.8],[8586,341],[8594,340.4],[8598.4,341.8],[8599.4,350.4],[8593.6,352.1],[8540.3,366.6],[8419.8,396.4],[8388.1,402.9],[8361.1,405.9],
  [8386.7,459],[8568.7,371.4],[8575.1,373],[8611.1,355.8],[8630,363.5],[8643.5,378],[8644.9,393.4],[8640.3,416.7],[8635.8,429.5],[8629.5,443.4],[8583.5,532],[8452.9,772.3],[8438.1,801.8],[8405.4,801.6],[8404.9,799.4],[8366.3,638.8],[8362.7,628.3]]],
 // where a path went on over the river
 ['palisade',[[8464.5,1201.1],[8464.1,1195.1]]])
CITY.railFences=out
}
