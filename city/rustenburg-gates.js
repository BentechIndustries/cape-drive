'use strict'
// The fence of Rustenburg Girls' Junior School along Main Road, as it really runs: low brick with railings between white pillars,
// a gate to the lawn, one to the villa, the drive between two white walls with the name of the school, and a high white wall round
// the corner into Rustenburg Avenue. How each part looks is in city/site-fences.js, which asks for this and loads later.
// The land is made level here too: the satellite read the tops of the trees. Heights every 14 m, like in city/baxter-ground.js
{
for(let [z,x,...row] of [
 [4682,7890,8.9,8.2,7.6],[4696,7890,8.6,8,7.3],[4710,7890,8.2,7.7,7.25],[4724,7890,7.9,7.55,7.2],[4738,7890,7.8,7.4,7.1],[4752,7890,7.5,7.2,6.9]])row.forEach((y,i)=>CITY.heights.push([x+14*i,z,y]))
const LINES=[[[7918.6,4658.8],[7928.4,4660.1],[7931.4,4661],[7929.4,4680],[7927.4,4685.4],[7924.6,4688]],[[7924.3,4691.6],[7926.5,4694.4],[7926.3,4703],[7925.6,4709.9]],[[7925.4,4712.1],[7924.2,4726.6],[7919,4731.6]],
 [[7918.4,4740.4],[7918.9,4744],[7922.2,4746.2],[7921,4761.4],[7917.4,4765.7],[7870.4,4760.5]]]
const GATES=[[7924.6,4688,7924.3,4691.6,-1,-.08],[7925.6,4709.9,7925.4,4712.1,-1,-.08],[7919,4731.6,7918.4,4740.4,-1,-.07]]
;(CITY.siteEdits??={})["Rustenburg Girls' Junior School"]=site=>{
 site[2]=[...site[2].filter(l=>!l.some(([x,z])=>x>7919||x>7871&&z>4756)),...LINES]
 site[3]=[...site[3].filter(g=>g[1]<4659&&g[0]<7920),...GATES]}
}
