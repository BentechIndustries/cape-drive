'use strict'
// The bridge of Lower Church Street over the railway in Woodstock, from Albert Road to Beach Road and on towards the N1. The rule
// that makes the raised roads (tools/flyovers.py) found no street at its southern end, so it stopped there 7 m up in the air with
// blocks across it. Here it comes down to Albert Road on the two halves that the street has there, and Beach Road climbs to it
// from the side, where it used to end at the foot of a wall. Lines and bridges are from OpenStreetMap (ODbL), heights are estimates.
// The land is flat and at zero here. Loaded after city/land.js and before index.html, which makes the raised roads.
{
const NAME='Lower Church Street',{hypot,min,max,round}=Math
const FORK=[5887.8,1106.5],SIDE=[5948.3,882.5] // where the two halves meet, and where Beach Road comes in
const OVER=6.55,LOW=5.7,CORNER=4.7 // the height over the tracks, over Beach Road, and at the corner where Beach Road comes in
// a line with a point every 6 m or so and always at its own ends, each with its height. high: from how far along it is
const lay=(p,high)=>{
 let at=[0];p.forEach((q,i)=>i&&at.push(at[i-1]+hypot(q[0]-p[i-1][0],q[1]-p[i-1][1])))
 let long=at.at(-1),n=max(1,round(long/6))
 return Array.from({length:n+1},(_,k)=>{
  let s=long*k/n,i=max(1,at.findIndex(a=>a>=s-1e-6)),t=(s-at[i-1])/(at[i]-at[i-1]),h=+high(s,long).toFixed(2),r=v=>+v.toFixed(1)
  return [r(p[i-1][0]+t*(p[i][0]-p[i-1][0])),r(p[i-1][1]+t*(p[i][1]-p[i-1][1])),h,h]})}
// from height a to b over l metres: an even slope, rounded off over a quarter of the way at the foot and at the top
const climb=(a,b,l)=>s=>{let t=min(1,max(0,s/l)),e=.25,k=1/(1-e),y=t<e?k*t*t/(2*e):t>1-e?1-k*(1-t)**2/(2*e):k*(t-e/2);return a+(b-a)*y}

const rows=CITY.land.decks,find=(x,z)=>rows.findIndex(d=>d[3]===NAME&&hypot(d[1][0][0]-x,d[1][0][1]-z)<1)
const south=find(5889.6,1084.5),middle=find(5920.8,947.8)
if(south>=0&&middle>=0){
 // The slope starts where the halves leave Albert Road and ends just before the first track. The two share it down to the traffic
 // island. SEAM is the line between them, and beyond the island's nose the edge of each: z, the left kerb, the edge of the half
 // that runs north, the edge of the other one, the right kerb. The first piece runs on as the bridge does.
 const SEAM=[[1106.5,5882.6,5887.8,5887.8,5893],[1112.5,5881.4,5887.1,5887.1,5892.3],[1121,5877.7,5884.7,5884.7,5891.5],[1130,5874.6,5882.4,5882.4,5890.8],[1140,5871.1,5880.1,5880.1,5889.7],[1150,5867.7,5877.9,5877.9,5888.5],[1159,5864.7,5875.4,5876.9,5887],[1168,5861.8,5872.6,5875,5885.2]]
 const REST=30,rise=climb(0,OVER,1168-1106.5+REST),up=z=>rise(1168-z) // REST: metres of the slope beyond the fork
 const half=side=>SEAM.map(([z,...x],i)=>{
  let mid=k=>(SEAM[k][1+side]+SEAM[k][2+side])/2,a=max(0,i-1),b=min(SEAM.length-1,i+1),lean=(mid(b)-mid(a))/(SEAM[b][0]-SEAM[a][0]),c=1/hypot(1,lean),w=(x[1+side]-x[side])*c
  let h=+(i===SEAM.length-1?0:up(z+(side?1:-1)*lean*(i?1:.5)*w/2*c)).toFixed(2) // the road is level from side to side, so both have the same height along the seam
  return [+mid(i).toFixed(1),z,h,h,+w.toFixed(1)]})
 const bridge=lay([FORK,...rows[south][1].map(q=>[q[0],q[1]])],(s,l)=>s<REST?up(1106.5-s):s<100?OVER:climb(OVER,LOW,l-100)(s-100))
 const fill=bridge.filter(q=>q[1]<1014).length // from the last track on it lies on a bank
 // the halves come before the bridge in the list, so that the traffic (city/traffic.js) joins the ends of both to it
 rows[south]=[10.5,half(0).reverse(),[0,0,99,0],NAME]
 const line=rows[middle][1],cut=line.findIndex(q=>q[1]<SIDE[1]+1),xy=q=>[q[0],q[1]]
 const first=lay([...line.slice(0,cut).map(xy),SIDE],(s,l)=>climb(LOW,CORNER,l-18)(s-18))
 const second=lay([SIDE,...line.slice(cut+1).map(xy)],(s,l)=>climb(CORNER,OVER,l)(s))
 rows[middle]=[10.5,first,[0,0,0,first.filter(q=>q[1]<928).length],NAME]
 rows.push([10.5,second,[0,0,second.length,0],NAME],
  [10.5,half(2),[0,0,99,0],NAME],[10.5,bridge,[0,0,5,fill],NAME],
  [6.5,lay([[5889.1,938.9],[5890.1,919.7],[5895,890.3],[5900.5,882],[5907.5,877.4],[5915.8,874.6],[5926.4,874.8],[5936.7,876.7],SIDE],(s,l)=>climb(0,CORNER,l-7)(s)),[0,0,99,0],'Beach Road']) // level where it runs into the other
 ;(CITY.deckGaps??=[]).push([5887.7,1107,1.6]) // no end of a wall in the middle of the road, where the two halves part
 const next=rows.find(d=>d[3]===NAME&&hypot(d[1].at(-1)[0]-5963.8,d[1].at(-1)[1]-818.9)<1&&d[1][0][1]<800);if(next)next[1].at(-1).splice(2,2,OVER,OVER)}
// the ramp down from the bridge over the N1 has no name on the map, but it is this street going on, and runs both ways
const north=rows.find(d=>!d[3]&&hypot(d[1].at(-1)[0]-5954.2,d[1].at(-1)[1]-781.6)<1);if(north)north[3]=NAME
}
