'use strict'
// The land along Belmont Road in Rondebosch, from the fountain over the Liesbeek to the foot of the railway bridge, and under
// Riverside Mall. The satellite sees roofs, and where the tall buildings here were taken off its heights again a hollow of four
// metres was left. In Street View the road runs level from Main Road over the river to where it climbs to the railway, and the
// land falls gently to both sides. Levels were judged by eye, from where the horizon crosses the street.
// Loaded after city/land.js and before the page makes its ground.
{
// z, then a height every 14 m to the east, from x 7862 on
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
// The road up to the railway bridge starts at the river. Its first places, 6 m apart: [height, how far above the land]
const RAMP=[[6.86,0],[6.88,0],[6.89,0],[6.89,0],[6.86,0],[6.83,0],[6.77,0],[6.72,.03],[6.75,.23],[6.85,.5],[7,.86],[7.18,1.29],[7.38,1.71],[7.6,2.21],[7.83,2.71],[8.07,3.23],[8.32,3.73],[8.57,4.2],[8.82,4.52],[9.07,4.84],[9.32,5.09],[9.57,5.24],[9.82,5.39],[10.06,5.4],[10.3,5.45]]
const bridge=CITY.land.decks.find(([,p])=>Math.hypot(p[0][0]-7903.7,p[0][1]-5047.4)<1)
if(bridge)RAMP.forEach(([y,h],i)=>bridge[1][i].splice(2,2,y,h))
}
