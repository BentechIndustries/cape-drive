'use strict'
// What has to be known about Newlands before its places are built: how high the ground lies, a street and two stops.
// The land under the sports grounds, pools and forecourt along Newlands Avenue. The measured heights are 14 m apart and slope
// right across the pitches; the real ones were cut into the hillside and lie nearly flat, with banks and terraces above them.
// Each piece is a rectangle: the point it is measured from and its direction in degrees, then from and to along and across it,
// then the height there and how much that rises for each metre along and across. See city/newlands-avenue.js for the grounds.
// Loaded after city/south.js and before the page makes its ground.
{
const LEVEL=[
 [6627,5943,-30,-52,50,-31,33,52.6,-.009,0], // hockey pitch of the Imhoff Sports Complex
 [6568,5823,-50,-62,62,-46,49,59.8,0,-.03], // its main field
 [6790,6100,24.35,234,264,56,113,24.3,0,0], // swimming pools of SACS
 [6790,6100,24.35,139,238,132,200,28,-.02,0], // and the hockey pitch
 [6462,6158,0,-16,16,-8,10,52.3,-.05,0], // BP
]
for(let [x,z,deg,d0,d1,o0,o1,y,along,across] of LEVEL){
 let u=Math.cos(deg*Math.PI/180),v=Math.sin(deg*Math.PI/180),r=Math.hypot(Math.max(-d0,d1),Math.max(-o0,o1))
 for(let i=Math.ceil((x-r+1420)/14);i*14-1420<x+r;i++)for(let j=Math.ceil((z-r+2500)/14);j*14-2500<z+r;j++){
  let X=i*14-1420,Z=j*14-2500,d=(X-x)*u+(Z-z)*v,o=(Z-z)*u-(X-x)*v
  if(d>d0&&d<d1&&o>o0&&o<o1)CITY.heights.push([X,Z,y+(d-(d0+d1)/2)*along+(o-(o0+o1)/2)*across])}}
// The cricket oval opposite the Vineyard Hotel, nearly level inside its boundary. See city/vineyard.js.
for(let x=6812;x<6950;x++)for(let z=7000;z<7120;z++)if((x+1420)%14===0&&(z+2500)%14===0&&Math.hypot((x-6879)/64,(z-7059)/55)<1)CITY.heights.push([x,z,29.6-(x-6879)*.008])
// Feldhausen Avenue is 3.7 m wide with bare ground beside it, not the 7 m of the map, and one-way: no traffic goes through it.
// Colinton and Lothian Road stop at Protea Road, and city/feldhausen.js paints both. What drives there has to know this from the
// start, while that file comes to an iPhone only when somebody is near.
const south=CITY.areas.find(a=>a.name==='south'),street=name=>south?.R.find(r=>r[0]===name),wide=(name,w)=>{let row=street(name);if(row)row[1]=w}
wide('Feldhausen Avenue',5);wide('Selborne Road',6.4)
{ // Protea Road is 8.2 m wide past St Bernard's church, not 10 m
 let row=street('Protea Road'),p=row?.[2]||[],a=p.findIndex(q=>q[0]===6704.8),b=p.findIndex(q=>q[0]===6745.4)
 if(a>0&&b>a){let [name,w,,...more]=row,q=[6660.5,7177.3]
  south.R[south.R.indexOf(row)]=[name,8.2,[q,...p.slice(a,b+1)],...more];south.R.push([name,w,[...p.slice(0,a),q],...more],[name,w,p.slice(b),...more]);CITY.number()}}
CITY.ownStops=[...CITY.ownStops||[],[6777.4,7075.9],[6769.2,7061.9],[6703.9,7135.4]] // the last one is before the zebra in Protea Road
}
