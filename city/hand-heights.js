'use strict'
// Fronts that were read by eye off street pictures, and which the City's laser survey (city/heights.js) shows to be a storey or
// more higher or lower. tools/check_heights.js finds them. Kept in one place, apart from the fronts, because the numbers follow
// the survey: [x, z, storeys, metres by which the walls go up or down in all]. x, z is the middle of the outline in the map.
// Left out are houses built since the survey of 2023, steep ground, and tall blocks, where its mean says little.
{
const LIST=[
 [-2523,14059,2,-2.8], [-2276,14249,1,2.5], [-2258,14262,1,-2.7], [1856,2319,2,2.4], [2105,1919,1,2.9], [2380,1140,2,3.5],
 [2784,420,2,3.2], [2795,408,2,2.5], [2924,285,2,3.4], [3722,1170,3,4.0], [7081,7052,1,2.4], [7131,9897,1,2.8],
 [7211,10106,1,2.5], [7219,10090,1,2.9], [7497,12615,2,3.6], [7673,9316,1,2.7], [7708,8836,2,6.5], [7757,9135,2,2.9],
 [7841,4868,2,-3.0], [7941,5649,2,-2.9], [8537,44,1,-2.4], [8634,7679,1,2.7], [8698,2435,2,3.5], [8769,514,2,6.7],
 [8918,7533,2,2.5], [8932,2438,2,2.5], [8943,2767,2,4.3], [8956,2588,1,-2.5], [8971,6949,2,-2.8], [8978,2577,1,-3.4],
 [8981,2631,2,-2.4], [9027,7530,3,4.6], [9121,7536,2,2.5], [9221,5422,1,2.9], [9365,7943,1,-4.7], [9486,5777,1,2.4],
 [9565,7529,2,-3.6], [9887,4417,2,-2.5]]
CITY.surveyed=b=>{
 let was=b.front.floors;if(!was||b.front.grow)return
 let p=b[2],x=p.reduce((s,q)=>s+q[0],0)/p.length,z=p.reduce((s,q)=>s+q[1],0)/p.length,row=LIST.find(r=>inside(r[0],r[1],p)&&Math.hypot(r[0]-x,r[1]-z)<25)
 if(row){b[0]=row[2];b.front={...b.front,floors:row[2],was,grow:row[3]}}}
}
