'use strict'
// The land round the Baxter Theatre in Rondebosch. The satellite reads the tops of the trees and of the theatre itself, so its
// car park and the lower half of Burg Road came out five metres too high. In fact they lie level with Main Road, and the theatre
// stands more than sixteen metres high there, while it has one low storey at Baxter Road. Levels were judged off Street View.
// Loaded after city/land.js and before the page makes its ground. z, the first x, and a height every 14 m from there on
for(let [z,x,...row] of [
 [4542,7932,8.4,6.2],
 [4556,7904,12,8,5.8,5.7],
 [4570,7876,16.8,13,10,7,5.9,5.7],
 [4584,7862,16,9,8,7.1,6.7,6.4,6],
 [4598,7848,17,11.5,7.7,7.4,7.1,6.9,6.7,6.3],
 [4612,7848,15,10.3,7.7,7.4,7.1,7,6.8,6.5],
 [4626,7834,16.2,13,9.4,8,7.5,7.2,7,6.8,6.7],
 [4640,7834,15.2,12.6,10.2,8.4,7.5,7.2,7,6.9,6.9],
 [4654,7834,15,12.7,10.4,8.7,7.8,7.4,7.2,7,6.9],
 [4668,7834,14.1,12.7,11,9.7,8.9,8.3,7.8,7.1,7],
 [4682,7848,12,10.9,9.9,9.3,8.7,7.7]])row.forEach((y,i)=>CITY.heights.push([x+14*i,z,y]))
