'use strict'
// The land round Riverside Mall in Rondebosch. The satellite sees roofs and trees, and where they were taken off its heights
// again a hollow of four metres was left at Belmont Road, and Main Road dipped where it climbs. Levels were judged by eye off
// Street View, from where the horizon crosses the street and from one front seen from two places.
// Loaded after city/land.js and before the page makes its ground.
{
// Belmont Road, from the fountain over the Liesbeek to the foot of the railway bridge: it runs level from Main Road over the
// river to where it climbs to the railway, and the land falls gently to both sides. z, then a height every 14 m from x 7862 on
const LAND=[
 [4976,[4.9,4.8,4.4,3.9,3.8,3.7,3.4,3.1,2.9,3.0,3.2]],
 [4990,[5.0,5.0,5.0,4.8,4.7,4.6,4.3,3.9,3.7,3.6,3.7]],
 [5004,[5.3,5.4,5.5,5.6,5.6,5.4,5.2,4.8,4.5,4.2,4.1]],
 [5018,[5.7,5.8,6.0,6.2,6.3,6.2,6.0,5.6,5.2,4.8,4.4]],
 [5032,[6.0,6.2,6.5,6.7,6.7,6.7,6.5,6.2,5.7,5.0,4.3]],
 [5046,[6.4,6.6,6.7,6.9,6.9,6.9,6.7,6.3,5.7,4.8,3.9]],
 [5060,[6.7,6.7,6.8,6.8,6.8,6.7,6.5,6.1,5.5,4.6,3.8]],
 [5074,[6.9,6.8,6.7,6.6,6.4,6.3,6.1,5.8,5.3,4.5,3.7]],
 [5088,[7.0,6.8,6.5,6.2,6.1,6.0,5.8,5.5,5.0,4.3,3.7]],
 [5102,[6.9,6.5,6.1,5.8,5.7,5.6,5.4,5.2,4.8,4.3,3.8]],
 [5116,[6.7,6.1,5.7,5.4,5.3,5.2,5.1,4.9,4.6,4.2,3.9]],
 [5130,[6.2,5.7,5.3,5.1,5.0,4.9,4.7,4.6,4.3,4.1,4.2]],
 [5144,[5.6,5.2,5.0,4.8,4.7,4.6,4.5,4.3,4.0,3.9,4.0]],
 [5158,[4.8,4.8,4.8,4.7,4.5,4.5,4.3,4.0,3.7,3.6,3.8]]]
for(let [z,row] of LAND)row.forEach((y,i)=>CITY.heights.push([7862+14*i,z,y]))
// Main Road runs level past the front of the mall and climbs from there to Church Street, and Rosendale Road drops from it to
// the river. z, the first x, and the heights from there on
const CLIMB=[
 [5060,7848,[6.3]],
 [5074,7834,[6.6,6.5]],
 [5088,7834,[6.6,6.6]],
 [5102,7806,[8.7,7.0,6.5,6.7]],
 [5116,7806,[8.1,6.8,6.7,7.0]],
 [5130,7764,[10.4,10.4,9.2,7.3,7.0,7.0,7.1]],
 [5144,7750,[10.9,10.5,10.4,8.6,7.2,7.2,7.5,6.7]],
 [5158,7750,[10.6,10.7,10.1,7.8,7.5,7.6,7.7,5.7]],
 [5172,7750,[10.7,10.8,8.4,7.9,7.8,7.5,7.0,5.2]],
 [5186,7750,[10.8,9.8,8.5,8.3,7.9,7.2,6.3,5.0]],
 [5200,7736,[11.0,11.0,8.9,8.8,8.6,7.8,6.7,5.7,4.9]],
 [5214,7736,[11.1,9.7,9.4,9.1,8.3,6.4,5.5,4.7,4.3]],
 [5228,7736,[10.7,10.1,9.8,8.8,6.6,5.6,4.8,4.3]],
 [5242,7722,[11.3,10.9,10.6,9.5,7.2,6.0,5.1,4.5]],
 [5256,7722,[11.6,11.3,10.2,7.8,6.6,5.5]],
 [5270,7722,[11.6,11.0,8.5,7.2,6.1]],
 [5284,7722,[11.5,9.2,7.8,6.7,5.9]],
 [5298,7722,[9.6,8.2,7.3]]]
for(let [z,x,row] of CLIMB)row.forEach((y,i)=>CITY.heights.push([x+14*i,z,y]))
// The road up to the railway bridge starts at the river. Its first places, 6 m apart: [height, how far above the land]
const RAMP=[[6.86,0],[6.88,0],[6.89,0],[6.89,0],[6.86,0],[6.83,0],[6.77,0],[6.72,.03],[6.75,.23],[6.85,.5],[7,.86],[7.18,1.29],[7.38,1.71],[7.6,2.21],[7.83,2.71],[8.07,3.23],[8.32,3.73],[8.57,4.2],[8.82,4.52],[9.07,4.84],[9.32,5.09],[9.57,5.24],[9.82,5.39],[10.06,5.4],[10.3,5.45]]
const bridge=CITY.land.decks.find(([,p])=>Math.hypot(p[0][0]-7903.7,p[0][1]-5047.4)<1)
if(bridge)RAMP.forEach(([y,h],i)=>bridge[1][i].splice(2,2,y,h))
}
