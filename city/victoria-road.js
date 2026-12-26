'use strict';
// Victoria Road under the Twelve Apostles, from Bakoven to Suikerbossie: how wide it is, its lines, and what stands along it.
// Read by eye off Street View (September 2026) and aerial pictures, which were looked at only. Its line comes from OpenStreetMap.
// Everything is measured along the road in metres from Bakoven, and across it from the middle: minus is the side of the
// mountain, on the left going south, plus is the side of the sea. city/atlantic.js draws what stands beside the tar.
(()=>{
// ---------------------------------------------------------------- the tar. tools/victoria_road.py reads these three tables
// Where the middle of the real road lies beside the mapped line, because a third lane was added on one side: [metres along, aside]
const SHIFT=[[0,0],[4660,0.4],[4725,2.4],[4920,2.4],[5040,2.2],[5110,0],[5658,0],[5702,1.6],[5943,1.6],[5987,0],[6190,0],[6262,3.9],[6455,3.9],[6505,1.9],[6800,1.9],[6856,0],[8000,0]]
// how far the tar reaches on the side of the mountain and of the sea, changing evenly from row to row
const WIDE=[[389,5,5],[430,5.8,5.8],[2862,5.8,5.8],[2890,7.4,7.4],[2985,7.4,7.4],[3018,5.8,5.8],[4660,5.8,5.8],[4725,7.5,5.4],[5040,7.5,5.4],[5110,5.8,5.8],[5658,5.8,5.8],[5702,7.4,7.4],[5943,7.4,7.4],[5987,5.8,5.8],[6200,5.8,5.8],[6262,6,6],[6362,6,6],[6394,7.5,5.6],[6800,7.5,5.4],[6856,5.8,5.8],[7360,5.8,5.8],[7404,5,5]]
// lay-bys: from, to, how far out, how long they take to widen, side (-1 the mountain's, 1 the sea's), what of (0 tar, 5 brick, 13 gravel), 1 for a row of stones along it
const LAYBYS=[[768,864,9,8,-1,0],[776,858,14.6,8,-1,13],[785,844,8.9,1,1,5],[1203,1252,11,12,-1,13],[1374,1431,12,14,1,13],[1770,1816,9.6,8,-1,13],[2438,2518,8.4,8,1,0],[2516,2546,11.6,8,1,13],[2527,2570,9,8,-1,0],[3183,3270,8.6,8,1,0],[4668,4744,15,22,1,13,1],[5104,5161,16.5,16,1,13],[5628,5724,10.4,12,1,0],[6180,6274,14.4,14,1,0],[6398,6436,10.6,9,-1,0],[6520,6556,8.7,9,1,0],[2806,2824,17.4,2.4,-1,5],[2894,2928,17,2.4,-1,5]]

// The old track above Llandudno, which leaves the road and joins it again: [metres along, across] of its corners, up to where
// it goes on as the map has it
const TRACKS=[[[6084,0],[6070,-5.5],[6056,-10.9],[6041,-14.6],[6026,-15.4],[6009,-15.4],[5996,-12.6],[5987,-8.3],[5972,0]],[[6336,0],[6329,-5.5],[6320,-9.6],[6308,-12.2],[6290,-13],[6253,-12.9],[6228,-14.2],[6205,-15.4],[6182,-16.1],[6126,-16],[6114,-16.6],[6103,-18.4]]]
// where only grass and bush lie beside the tar although the map has pavements and parking there, and where a mouth stays as it
// is in the map: from, to, across from and to
const CLEAR=[[6172,6868,-17,15],[6860,7364,-8,8]]
const MOUTHS=[[6434,6492,4,45]]

// Where the road was cut into the slope: [metres along, foot of the rock, height of the rubble before it, height of the edge
// above, how far that lies behind the foot, how much is firm rock and how much is loose earth, 1 to 0, how orange it is; the
// pale ones are below 0]. Distances are from the middle of the road. Between two rows it changes evenly.
const CUTS=[
 [[478,9,.4,.6,2,.1,.6],[492,9.2,.7,3.2,4,.2,.7],[510,9.4,.9,6,6,.25,.8],[545,9.2,.9,6.8,6.5,.3,.7],[575,9.2,1,6.2,6.4,.3,.6],[600,9.4,1.2,6.6,8,.25,.5],[640,9.4,1.2,7.2,9,.2,.5],[680,9.8,1.2,7.6,8.6,.2,.7],[720,10.2,1.2,7.8,8,.2,.9],[738,10.6,1,5.4,7,.2,.9],[748,11,.5,.8,3,.1,.7]],
 [[1142,13,.4,.6,2,.1,.7],[1150,13.6,.8,3,3.4,.2,.9],[1162,14,.8,4,4,.2,.9],[1174,14,.7,2.8,4,.2,.8],[1181,13,.4,.6,2,.1,.7]],
 [[1186,9.5,.5,.8,2,.5,.3],[1192,9.4,1,5.6,3,.9,.2],[1200,9.4,1,7.4,3.6,1,.2],[1210,9.6,1,7.6,3.8,1,.2],[1217,10.4,1,4.6,4,.8,.3],[1224,12,.6,1,3,.4,.4]],
 [[1250,11,.5,.8,3,.4,.5],[1258,10,.9,4.4,3.6,.8,.5],[1272,9.4,.9,5.2,4,.9,.5],[1284,9.4,.8,4.6,4,.8,.5],[1292,9.6,.5,.9,3,.4,.5]],
 [[1380,9.8,.3,.5,1.4,.1,.4],[1384,9.3,.25,1.1,.4,.1,.4],[1435,9.3,.25,1.2,.4,.1,.4],[1445,9.3,.25,3,.8,.1,.4],[1480,9.3,.25,5,1.3,.1,.4],[1600,9.3,.25,5.4,1.4,.1,.4],[1700,9.3,.25,5.4,1.4,.1,.4],[1730,9.3,.25,4,1.1,.1,.4],[1752,9.3,.25,1.6,.5,.1,.4],[1762,9.3,.25,1,.4,.1,.4],[1767,9.8,.3,.5,1.4,.1,.4]],
 [[1940,9.4,.5,.7,2,.1,.6],[1946,9.4,.8,3,3,.2,.9],[1954,9.6,.8,3.4,3.4,.2,.9],[1962,9.8,.5,.8,3,.1,.6]],
 [[1984,8.6,.4,.7,2,0,.4],[1994,8.4,.6,3,3.6,.1,.4],[2010,8.2,.7,4.4,5,.1,.4],[2035,8.2,.7,4.8,5.4,.1,.35],[2060,8.8,.8,4.6,5.4,.1,.35],[2080,10,1.2,5.8,6,.15,.2],[2096,10.8,1.8,8.6,7,.2,-.2],[2110,11,2,9.8,7.4,.25,-.3],[2130,11,2,9.6,7.4,.2,-.3],[2146,11,1.6,6.6,6,.2,.1],[2158,10.6,.9,2.4,4,.1,.4],[2176,10.2,.9,2.6,4,.1,.4],[2188,9.8,1.2,6.8,6,.15,.4],[2200,9.4,1.3,10.4,7.6,.2,.4],[2225,9.2,1.2,11.6,8,.25,.3],[2250,9.4,1.2,11,8,.25,.35],[2264,9.8,1,6.6,6.4,.2,.6],[2276,9.8,1,6.4,6,.3,.8],[2290,9.6,1.6,9.6,7,.6,.4],[2304,9.4,2.6,12.6,8,.75,.2],[2325,9.4,2.8,13,8,.8,.15],[2340,9.8,2,10.4,7.4,.7,.25],[2352,10.4,1,3.6,5,.3,.4],[2362,10.6,.5,.9,3,.1,.4]],
 [[2584,9.6,.5,.8,3,.2,.5],[2594,9.4,1,5.4,5,.4,.5],[2606,9.2,1.2,8,6,.5,.4],[2630,9.2,1.2,8.8,6.4,.5,.4],[2650,9.4,1.2,7.8,6.2,.5,.45],[2664,9.8,.8,3.6,5,.3,.5],[2672,10,.5,.8,3,.1,.5]],
 [[3078,8.8,.4,.7,2,.05,.5],[3092,8.6,.6,3,3.6,.1,.7],[3110,8.6,.7,4,4.6,.1,.7],[3130,8.6,.7,4.2,5,.1,.6],[3160,8.8,.6,3.4,4.6,.05,.5],[3180,9,.6,3.2,4.4,.05,.5],[3200,9,.7,4.2,5,.1,.6],[3225,9,.8,4.8,5,.15,.8],[3240,9,.8,4.8,5,.15,.8],[3262,9.2,.6,4,5,.1,.5],[3285,9.6,.6,3.4,5,.05,.4],[3296,9.6,.4,.8,3,0,.4]],
 [[3380,8.6,.4,.8,3,.1,-.6],[3388,8.2,.5,5,6,.2,-.9],[3396,8,.5,9.6,9,.25,-1],[3415,8,.5,11.6,10.6,.25,-1],[3435,8,.5,10.6,10,.25,-1],[3446,8.2,.5,6,7,.2,-.9],[3456,8.6,.4,1,3,.1,-.5]],
 [[3464,10.2,.4,.8,2.4,.05,.7],[3472,10.6,.8,4.6,4.4,.1,1],[3478,11.1,2.2,7.6,6,.1,1],[3490,11.1,2.2,10,8,.15,1],[3515,11.1,2.2,10.4,8.4,.15,1],[3530,11.1,2.2,7.6,6.6,.1,.9],[3542,11.1,2.2,4.2,3.6,.05,.6],[3560,11.1,2.2,3.2,2.6,0,.4],[3566,11.1,2.2,3.4,2.6,.1,.4],[3590,11.1,2.2,4.2,3.4,.3,.3],[3608,11.1,2.2,3.4,3,.2,.3],[3613,9.9,1.6,3,2.6,.3,.3],[3640,9.9,1.6,3.4,3,.4,.2],[3668,9.9,1.6,2.6,2.6,.3,.3],[3674,10,.5,.9,2.4,.2,.3]],
 [[3684,9.6,.5,.8,3,.6,.2],[3692,9.8,1.2,5,4,.9,.3],[3704,10,1.4,7.4,5,1,.3],[3722,10.4,1.6,7.8,5.4,1,.2],[3734,10.6,1.4,6,5,.9,.2],[3744,11,.6,1,3,.5,.3]],
 [[3816,10.4,.4,.6,2,0,.6],[3822,10.4,.6,2.8,3,.1,.9],[3830,10.4,.6,2.8,3,.1,.9],[3836,10.4,.4,.6,2,0,.6]],
 [[3962,9,.4,.6,2,0,.6],[3966,8.6,.8,1.6,3,0,.7],[3974,8.4,.9,3.6,5,.1,.8],[3992,8,.9,6.8,7.5,.1,1],[4010,7.9,.8,8.8,9.5,.15,1],[4024,8.2,.9,7.6,9,.1,1],[4034,10,.8,2.6,5,0,.9],[4042,13,.4,.5,3,0,.8]],
 [[4104,9,.4,.6,2,.2,.6],[4116,9.5,1,3,4,.3,.6],[4128,9.5,1,3.2,4.5,.4,.5],[4146,9.4,.9,4.2,5,.4,.4],[4160,9,1,3.4,5,.3,.5],[4176,9,.9,4.8,5.5,.4,.4],[4192,8.9,.6,4.2,4.5,.4,.4],[4200,8.8,.4,3.4,2.2,.3,.4],[4204,8.7,.25,2.7,.3,.2,.4],[4222,8.7,.25,3,.3,.2,.4],[4240,8.7,.25,2.7,.3,.2,.4],[4244,8.9,.5,3,2.4,.3,.4],[4246,9.4,.9,3.6,4.5,.4,.4],[4262,9.6,1.2,4.4,5,.5,.4],[4284,9.4,1.2,5.4,5.5,.6,.4],[4302,9.6,1.4,4.4,5,.6,.3],[4320,9.6,1,5,4.5,.9,.1],[4334,9,.8,5.6,4,1,0],[4350,9.4,1.2,4.2,5,.5,.4],[4364,9.6,1.2,4.2,5,.4,.5],[4374,10.6,.9,1.8,4,.2,.5],[4384,11.2,.5,.8,3,0,.5]],
 [[4462,10,.4,.8,2,.5,.3],[4478,10,1.2,3.6,4,.7,.3],[4494,10,1.8,5.6,5,.7,.4],[4512,10.4,2.1,6.4,5,.8,.3],[4530,10.2,2,8,5,.9,.2],[4548,9.8,1.8,8.8,5.5,.9,.2],[4570,9.6,1.9,9.4,5.5,1,.1],[4600,9.8,2.2,10.4,6,1,.1],[4622,9.8,2,10,6,1,.15],[4638,10.4,1.6,6,5,.7,.3],[4650,11.5,1.4,3.4,4,.4,.4],[4664,11.5,1.4,3.6,4,.4,.4],[4676,10.4,1.8,7.4,5,.8,.2],[4692,9.8,2.4,11,6,1,.15],[4712,10.6,2.6,11.6,6.4,1,.3],[4728,11.4,2.4,10.8,6.6,1,.3],[4738,12.6,1.6,6.4,6,.6,.6],[4748,12,2,9,6.4,.9,.4],[4766,11.6,2,9.4,6.4,.9,.3],[4784,11.4,2,9.8,6.6,1,.2],[4802,11.4,1.8,8.4,6,.9,.2],[4814,12,1.6,5.4,5,.6,.4],[4826,11.2,1.8,7.6,5.4,.8,.3],[4850,10.8,1.7,8.6,5.6,.9,.3],[4880,10.8,1.7,9.4,6,.9,.3],[4908,11,1.8,8.8,6,.8,.4],[4930,11.6,1.8,7.4,6,.6,.5],[4950,12,1.6,6.4,6,.5,.6],[4968,12,1,1,3,.4,.6]],
 [[4978,11,.6,1,3,.5,.4],[4988,10.4,1.2,5.4,4.4,1,.3],[5004,10.2,1.3,6.8,5,1,.3],[5022,10.4,1.2,6.2,5,1,.35],[5034,11,.9,3.4,4.6,.6,.5],[5044,11,.9,5.2,5,.4,.6],[5058,11,.9,5.4,5,.4,.5],[5068,11.2,.7,2,4,.2,.5],[5080,11.4,.8,3,4.4,.2,.5],[5092,11.6,.9,5.4,5,.3,.5],[5106,12.4,.9,7.6,6,.25,.3],[5122,13,1,9,7.6,.2,.25],[5140,13,1,8.8,7.4,.3,.25],[5151,12.4,1,6.6,6,.6,.3],[5160,11,.9,5,5,.3,.8],[5168,9.4,.8,6.6,5.4,.4,.1],[5178,8.8,.7,8.6,7,.5,-.2],[5200,8.6,.7,9.2,7.4,.55,-.3],[5230,8.6,.7,9.2,7.4,.55,-.3],[5250,8.8,.7,8.4,7,.5,-.2],[5262,9.4,.6,3.6,5,.3,.1],[5270,10,.4,.7,3,.1,.3]],
 [[5338,9.4,.4,.7,2,.1,.2],[5350,9,.6,4.6,4.6,.3,0],[5364,8.6,.7,7.4,6,.45,-.1],[5400,8.4,.7,7.6,6,.45,-.1],[5440,8.4,.7,7,5.6,.4,0],[5470,8.6,.8,8,6.4,.4,.3],[5490,9,.9,9.6,8.4,.4,.5],[5520,9.2,1,10,9,.4,.55],[5556,9,1,10,8.6,.5,.5],[5575,8.8,1,10.6,7.6,.6,.45],[5610,8.8,1,11,7.8,.65,.4],[5632,9.6,1.1,9.6,7.4,.6,.3],[5646,12,1.8,9.4,7,.5,-.2],[5660,14,2.6,9.8,6.6,.6,-.5],[5700,14,2.6,10,6.6,.6,-.5],[5745,13.4,2.4,9.8,6.6,.6,-.5],[5765,11,1.8,9.4,6,.85,-.4],[5800,10.4,1.6,9.8,6,.9,-.4],[5840,10.4,1.6,9.4,6,.85,-.2],[5862,10.6,1.3,7.6,6,.6,.2],[5878,10,.9,6,7,.15,.35],[5920,9.6,.8,6.2,7.4,.1,.35],[5950,9.8,.8,5.4,7,.1,.35],[5964,10.2,.5,.9,3,0,.3]],
 [[6088,9.6,.5,.7,2.4,.04,.08],[6098,8.8,.7,5.4,5,.04,.08],[6112,8.5,.8,5.8,5.4,.04,.08],[6126,8.4,.8,5.3,4.9,.04,.08],[6182,8.4,.8,4.2,4.9,.04,.08],[6205,8.4,.7,3.4,4.3,.04,.08],[6228,8.4,.6,2.7,3.2,.04,.08],[6253,8.2,.5,1.9,2.2,.04,.08],[6280,8,.4,1.1,2.6,.04,.08],[6304,8,.3,.5,1.8,.04,.08]],
 [[6576,10.6,.4,.6,2,.15,.7],[6584,10.2,.8,3.6,4,.2,.8],[6594,9.9,1,7.4,6,.25,.9],[6615,9.8,1.1,9,6.6,.25,.9],[6636,9.8,1,8.2,6.2,.25,.8],[6648,10,.8,4.2,4.4,.2,.8],[6658,10.6,.4,.6,2,.15,.7]],
 [[6981,11.4,.4,.6,2,.6,.4],[6987,11,.6,3,2.6,1,.4],[7000,10.8,.8,4.2,3,1,.35],[7020,10.8,.8,4.2,3,1,.35],[7031,11,.6,2.8,2.6,.9,.4],[7038,11.4,.4,.6,2,.5,.4]],
 [[7083,10.4,.4,.6,2,.4,.4],[7090,10.2,.5,2.2,2.6,.7,.4],[7105,10.2,.6,2.6,3,.6,.4],[7118,10.2,.5,2,2.6,.6,.4],[7126,10.6,.4,.6,2,.3,.4]]]
// Above this one runs the old track, on a ledge: metres along, how wide the ledge is
const LEDGE=[[6088,0],[6098,6.4],[6103,6.6],[6112,4.9],[6304,4.8]]
// Walls that hold the slope at the foot of a cutting: from, to, what of, how far out they stand, tiers. crib: beams of concrete
// laid crosswise, stone: tan stones in mortar, gabion: baskets of flat stones, each tier a step behind the one below
const WALLS=[[1384,1762,'crib',8.5],[3478,3560,'gabion',9.6,2],[3566,3608,'gabion',9.6,2],[3613,3668,'gabion',9.6,1],[4204,4240,'stone',8.4]]
// no kerb there: the grass or the shoulder begins right at the tar. From, to, side
const NOKERB=[[392,690,-1],[864,1290,-1],[1985,2385,-1],[2482,2588,-1],[3076,3184,-1],[392,600,1],[900,1428,1],[2437,2546,1]]
// neither kerb nor verge: car parks and lay-bys lie level with the road
const LEVEL=[[3946,4012,1],[3963,4037,-1],...LAYBYS.map(l=>[l[0]+1,l[1]-1,l[4]])]

// ground that lies level with the road further out than the tar: from, to, side, how far out
const BENCH=[[1400,1752,-1,17],[1797,1913,-1,10],[2446,2516,1,23],[2527,2569,-1,14],[3184,3268,1,26],[3884,3930,-1,11],[5312,5356,-1,12],[5628,5698,1,22],[5698,5724,1,13],[5984,6056,-1,18],[6296,6392,-1,12]]

// the yard of the hotel was levelled far into the slope: from, to, how far up
const YARD=[2890,2950,46]

// How high the road lies where it runs just above the water: [metres along, height], the sea is at -3.62. The survey of the
// land can't tell the road from the shore below it, and had it up to six metres too low there.
const RISE=[[392,3.2],[420,3.9],[480,6],[540,6.8],[1300,6.9],[1400,7.3],[1500,9],[1600,10.4],[1700,11],[1900,12.3],[2000,12.8],[2600,12.9],[2700,11.4],[2780,10.3],[3000,10.2],[3060,11.6],[3100,13.2],[3160,15]]

// ---------------------------------------------------------------- the line of the road
const AREAS=['bakoven','victoria','llandudno','houtbay'],LIGHTS=[-3232.4,10858],STEP=2,CELL=40 // it ends at the lights of Suikerbossie
let path=[];{
 let rows=CITY.areas.filter(a=>AREAS.includes(a.name)).flatMap(a=>a.R.filter(r=>r[0]==='Victoria Road')),end=[-1039.3,5345],row
 while(Math.hypot(end[0]-LIGHTS[0],end[1]-LIGHTS[1])>5&&(row=rows.find(r=>Math.hypot(r[2][0][0]-end[0],r[2][0][1]-end[1])<1.6))){rows.splice(rows.indexOf(row),1);path.push(...row[2].slice(path.length?1:0));end=row[2].at(-1)}}
// points STEP metres apart, and the way to the sea at each
const X=[],Z=[],U=[],V=[];{
 let run=0,want=0
 for(let i=1;i<path.length;i++){let [a,b]=path[i-1],[u,v]=path[i],l=Math.hypot(u-a,v-b);for(;want<=run+l;want+=STEP){let t=(want-run)/l;X.push(a+(u-a)*t);Z.push(b+(v-b)*t)}run+=l}
 for(let k=0;k<2;k++)for(let a of [X,Z]){let was=a.slice();for(let i=2;i<a.length-2;i++)a[i]=(was[i-2]+4*was[i-1]+6*was[i]+4*was[i+1]+was[i+2])/16}
 for(let i=0;i<X.length;i++){let a=Math.max(0,i-2),b=Math.min(X.length-1,i+2),x=X[b]-X[a],z=Z[b]-Z[a],l=Math.hypot(x,z);U.push(-z/l);V.push(x/l)}}
const LONG=(X.length-1)*STEP
const between=(list,s)=>{let q=Math.max(0,Math.min(X.length-1.001,s/STEP)),i=Math.floor(q);return list[i]+(list[i+1]-list[i])*(q-i)}
// the place at s along and o across, and the way to the sea there
const at=(s,o=0)=>{let u=between(U,s),v=between(V,s);return [between(X,s)+u*o,between(Z,s)+v*o,u,v]}
const heading=s=>Math.atan2(between(V,s),-between(U,s)) // of someone who drives south, as in paintLine()
const cells=new Map;for(let i=0;i<X.length;i++)for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){let k=(Math.floor(X[i]/CELL)+a)*4096+Math.floor(Z[i]/CELL)+b,l=cells.get(k);if(!l)cells.set(k,[i,i]);else{l[0]=Math.min(l[0],i);l[1]=Math.max(l[1],i)}}
// [along, across] of a place, or null further than some 40 m off
function near(x,z){
 let l=cells.get(Math.floor(x/CELL)*4096+Math.floor(z/CELL));if(!l)return null
 let best=1e9,n=0;for(let i=l[0];i<=l[1];i++){let d=(X[i]-x)**2+(Z[i]-z)**2;if(d<best){best=d;n=i}}
 let u=U[n],v=V[n],a=x-X[n],b=z-Z[n],o=a*u+b*v,t=a*v-b*u // t: how far on along the road
 return [n*STEP+t,o]}
// a value that changes evenly from row to row of a table [metres along, value...]
const ramp=(rows,s,k=1)=>{if(s<=rows[0][0])return rows[0][k];for(let i=1;i<rows.length;i++)if(s<rows[i][0]){let a=rows[i-1],b=rows[i];return a[k]+(b[k]-a[k])*(s-a[0])/(b[0]-a[0])}return rows.at(-1)[k]}
// where this file draws the road. Bakoven and the last metres before the lights are built like other streets
const MINE=[[392,7360]],mine=s=>MINE.some(([a,b])=>s>a&&s<b)

// how far out the road and what lies level with it reach at s, on one side: 1 the mountain's, 2 the sea's
const reach=(s,side)=>{let w=ramp(WIDE,s,side);for(let [a,b,far,l,k] of LAYBYS)if((k>0)===(side===2)&&s>a&&s<b){let t=Math.min(1,(s-a)/l,(b-s)/l);w=Math.max(w,w+(far-w)*t*t*(3-2*t))}return w}

// the row of a cutting at s and how far it goes on from there, or nothing: see CUTS
const cutRow=s=>{let c=CUTS.find(c=>s>=c[0][0]&&s<=c.at(-1)[0]);return c&&[...[1,2,3,4].map(k=>ramp(c,s,k)),Math.min(s-c[0][0],c.at(-1)[0]-s)]}

// The ground was levelled for a narrower road. Without this the outer edge of the tar and the barrier would dip into the
// slope between two points of the grid.
CITY.levels.push((land,W)=>{
 let {x:X0,z:Z0}=CITY.grid,C=14,ground=(x,z)=>{let u=(x-X0)/C,v=(z-Z0)/C,i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,k=j*W+i;return (land[k]*(1-f)+land[k+1]*f)*(1-g)+(land[k+W]*(1-f)+land[k+W+1]*f)*g}
 let soft=(a,b,x)=>{let t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)},mean=()=>Array.from({length:Math.floor(LONG/4)+1},(_,i)=>{let y=0;for(let k=-3;k<4;k++)y+=ground(...at(Math.max(0,Math.min(LONG,(i+k)*4))));return y/7})
 {
  // the shore stays where it is: the ground is lifted by less and less towards it, and up the slope
  let was=mean(),from=RISE[0][0],to=RISE.at(-1)[0],lift=[],shore=[],n=0,even=(l,r)=>l.map((_,i)=>{let y=0;for(let k=-r;k<=r;k++)y+=l[Math.max(0,Math.min(l.length-1,i+k))];return y/(2*r+1)})
  for(let s=from;s<=to;s+=4){lift.push(Math.max(0,ramp(RISE,s)-was[s/4]));let o=8;while(o<80&&ground(...at(s,o))>-3.5)o+=2;shore.push(o)}
  lift=even(lift,5);shore=even(shore,3);let box=[1e9,1e9,-1e9,-1e9];for(let s=from;s<=to;s+=20){let [x,z]=at(s);box=[Math.min(box[0],x),Math.min(box[1],z),Math.max(box[2],x),Math.max(box[3],z)]}
  for(let j=Math.floor((box[1]-140-Z0)/C);j<(box[3]+140-Z0)/C;j++)for(let i=Math.floor((box[0]-140-X0)/C);i<(box[2]+140-X0)/C;i++){
   let x=X0+i*C,z=Z0+j*C,best=1e9,s=0;for(let q=from;q<=to;q+=8){let d=(X[q/STEP]-x)**2+(Z[q/STEP]-z)**2;if(d<best){best=d;s=q}}
   if(best>140**2)continue
   let q=s/STEP,a=x-X[q],b=z-Z[q],o=a*U[q]+b*V[q],k=Math.max(0,Math.min(lift.length-1,Math.round((s-from+a*V[q]-b*U[q])/4)))
   let far=o<0?1-soft(12,130,-o):1-soft(7.5,shore[k],o);if(far>0)land[j*W+i]+=lift[k]*far}}
 let way=mean()
 {let [a,b,out]=YARD,[x0,z0]=at((a+b)/2,-out/2),R=Math.ceil(90/C);for(let j=Math.round((z0-Z0)/C)-R;j<=(z0-Z0)/C+R;j++)for(let i=Math.round((x0-X0)/C)-R;i<=(x0-X0)/C+R;i++){
  let x=X0+i*C,z=Z0+j*C,best=1e9,n=0;for(let q=a-30;q<=b+30;q+=STEP){let d=(X[q/STEP]-x)**2+(Z[q/STEP]-z)**2;if(d<best){best=d;n=q/STEP}}
  let o=(X[n]-x)*U[n]+(Z[n]-z)*V[n],s=n*STEP;if(o>4&&o<out+14)land[j*W+i]=mixed(land[j*W+i],way[s/4|0]+.1,(1-soft(out+2,out+10,o))*soft(a-10,a-2,s)*(1-soft(b+2,b+10,s)))}}
 let done=new Map
 for(let s=0;s<=LONG;s+=4)for(let o=-28;o<=36;o+=4){let [x,z]=at(s,o),i=Math.round((x-X0)/C),j=Math.round((z-Z0)/C),k=j*W+i;if(done.has(k))continue
  let n=near(X0+i*C,Z0+j*C);if(!n||!mine(n[0])){done.set(k,null);continue}
  let side=n[1]<0?1:2,over=Math.abs(n[1])-BENCH.reduce((far,[a,b,k,out])=>(k>0)===(side===2)&&n[0]>a&&n[0]<b?Math.max(far,out):far,reach(n[0],side)),q=Math.max(0,Math.min(way.length-1.001,n[0]/4)),f=Math.floor(q),y=way[f]+(way[f+1]-way[f])*(q-f)-(side===2?Math.max(0,over-2)*.3:0)
  let here=MINE.reduce((t,[a,b])=>Math.max(t,Math.min(soft(a,a+25,n[0]),soft(b,b-25,n[0]))),0)
  let lay=LAYBYS.some(([a,b,,,k])=>(k>0)===(side===2)&&n[0]>a&&n[0]<b)?6:0 // the edge of a lay-by is sharper than the grid can show, so the level ground goes on
  let to=mixed(land[k],y,(1-soft(4+lay,11+lay,over))*here)
  // Under a cutting the ground lies well below the face, which would dip into it otherwise
  let c=side===1&&cutRow(n[0]);if(c){let [foot,rubble,high,run,more]=c,d=-n[1],face=d<foot?0:d<foot+run?rubble+(high-rubble)*(d-foot)/run:high+(d-foot-run)*.4;if(d>8&&d<foot+run+9)to=mixed(to,Math.min(to,Math.max(y-.1,y+face-2.2)),soft(9,24,more))}
  done.set(k,to)}
 for(let [k,y] of done)if(y!==null)land[k]=y
 even(land,W,way)})
// The road is narrower than the grid, so the slopes beside it still showed in the lanes as waves of up to 40 cm. Here the
// points round it get the heights that together make the tar between them come out even, while each of them stays as near
// as it can to where it was. This is least squares, solved with conjugate gradients.
function even(land,W,way){
 let {x:X0,z:Z0}=CITY.grid,C=14,ids=new Map,node=[],K=[],F=[],off=[],[a,b]=MINE[0],r=9
 let flat=way.map((_,i)=>{let y=0,w=0;for(let k=-r;k<=r;k++){let j=i+k;if(j>=0&&j<way.length){let q=r+1-Math.abs(k);y+=way[j]*q;w+=q}}return y/w}),high=s=>{let q=Math.min(flat.length-1.001,s/4),i=Math.floor(q);return flat[i]+(flat[i+1]-flat[i])*(q-i)}
 for(let s=a+8;s<b-8;s+=3){
  let end=Math.min(1,(s-a)/40,(b-s)/40),from=-reach(s,1)-.2,to=reach(s,2)+.2,n=Math.ceil((to-from)/3)
  for(let i=0;i<=n;i++){
   let o=from+(to-from)*i/n,[x,z]=at(s,o),u=(x-X0)/C,v=(z-Z0)/C,p=Math.floor(u),q=Math.floor(v),f=u-p,g=v-q,k=q*W+p,w=end*(Math.abs(o)<4.5?1:.45),miss=high(s)
   ;[[k,(1-f)*(1-g)],[k+1,f*(1-g)],[k+W,(1-f)*g],[k+W+1,f*g]].forEach(([k,m])=>{if(!ids.has(k)){ids.set(k,node.length);node.push(k)}miss-=land[k]*m;K.push(ids.get(k));F.push(m*w)});off.push(miss*w)}}
 const HOLD=.03,N=node.length,dot=(p,q)=>{let y=0;for(let i=0;i<p.length;i++)y+=p[i]*q[i];return y}
 let there=d=>off.map((_,i)=>{let y=0;for(let k=i*4;k<i*4+4;k++)y+=F[k]*d[K[k]];return y}),back=e=>{let y=new Float64Array(N);e.forEach((v,i)=>{for(let k=i*4;k<i*4+4;k++)y[K[k]]+=F[k]*v});return y}
 let move=new Float64Array(N),left=back(off),dir=left.slice(),was=dot(left,left)
 for(let n=0;n<120&&was>1e-6;n++){
  let step=back(there(dir));for(let i=0;i<N;i++)step[i]+=HOLD*dir[i]
  let t=was/dot(dir,step);for(let i=0;i<N;i++){move[i]+=t*dir[i];left[i]-=t*step[i]}
  let now=dot(left,left),m=now/was;was=now;for(let i=0;i<N;i++)dir[i]=left[i]+m*dir[i]}
 node.forEach((k,i)=>land[k]+=move[i])}
const mixed=(a,b,t)=>a+(b-a)*t

// ---------------------------------------------------------------- lines
// d: dashes, 3 m every 9 m. A line beside them forbids overtaking for that side: m the mountain's, s the sea's, b both.
const LINES=[[392,'d'],[820,'s'],[1060,'d'],[1240,'m'],[1420,'b'],[1660,'m'],[1860,'d'],[2140,'b'],[2560,'b'],[2820,'d'],[3000,'b'],[3180,'d'],[3420,'m'],[3640,'b'],[3834,''],[3853,'b'],[4030,'s'],[4262,'d'],[4345,'m'],[4440,'b'],[4860,'m'],[5040,'d'],[5400,'b'],[5620,'d'],[5840,'b'],[6880,'b'],[7100,'m']]
const kindAt=s=>{let k='';for(let [a,b] of LINES)if(s>=a)k=b;return k}
const THIRD=[[4735,5040],[6396,6800]] // two lanes on the mountain's side
const EDGE={mountain:[[0,3.7],[2862,3.7],[2890,5.5],[2985,5.5],[3018,3.7],[4660,3.7],[4725,6.75],[5040,6.75],[5110,3.7],[5658,3.7],[5702,5.5],[5943,5.5],[5987,3.7],[6200,3.7],[6262,5.5],[6362,5.5],[6394,6.75],[6800,6.75],[6856,3.7],[8000,3.7]],sea:[[0,3.7],[2862,3.7],[2890,5.5],[2985,5.5],[3018,3.7],[5658,3.7],[5702,5.5],[5943,5.5],[5987,3.7],[6200,3.7],[6262,5.5],[6362,5.5],[6394,3.7],[8000,3.7]]}
// Islands painted in the middle, where the two directions lie apart: from, to, half as wide as they are, how long both ends
// taper, and what is in them: bars of yellow across them, or arrows of yellow, pointing at whoever comes. Between those at
// the hotel cars wait to turn in.
const ISLANDS=[[2866,2894,1.7,26,1,'bars'],[2966,3016,1.7,4,46,'bars'],[5664,5832,1.7,44,3,'arrows'],[5840,5982,1.7,3,44,'arrows'],[6226,6394,1.7,34,28,'bars']],WAIT=[2930,2966],PARTED=[[2866,3016],[5664,5982],[6226,6394]]
// Arrows in the lanes: metres along, across, 1 for who drives south, -1 for who drives north, 1 to turn right
const ARROWS=[[2949,0,-1,1],[6438,-1.75,1,1],[6438,-5.2,1,0]],STOPS=[[6449,-6.6,-.3],[6474,.3,3.6]] // and lines to stop at: along, across from and to
const WHITE_=0,YELLOW_=1,marks=new Map
const mouths=[] // of side streets: metres along, side, half as wide as the mouth
{
 for(let a of CITY.areas)if(AREAS.includes(a.name))for(let [name,w,p] of a.R)if(name!=='Victoria Road')for(let [q,o] of [[p[0],p[1]],[p.at(-1),p.at(-2)]]){let n=near(...q),m=near(...o);if(n&&Math.abs(n[1])<2&&mine(n[0]))mouths.push([n[0],Math.sign(m?m[1]:1),w/2+4])}
 let put=(s,o,l,w,c)=>{ // a piece of a line round s; o: how far across, a number or a table of its own
  let of=typeof o==='number'?()=>o:q=>c===YELLOW_&&o===EDGE.mountain?-ramp(o,q):ramp(o,q),[x,z]=at(s,of(s)),[a,b]=at(s-l/2,of(s-l/2)),[u,v]=at(s+l/2,of(s+l/2)),k=Math.floor(x/500)+'_'+Math.floor(z/500)
  if(!marks.has(k))marks.set(k,[]);marks.get(k).push([(a+u)/2,(b+v)/2,Math.atan2(u-a,v-b),Math.hypot(u-a,v-b)+.02,w,c])}
 let open=(s,side)=>mouths.some(m=>m[1]===side&&Math.abs(s-m[0])<m[2]),crossed=s=>mouths.some(m=>Math.abs(s-m[0])<m[2]-1)
 for(let [a,b] of MINE)for(let s=a+2;s<b;s+=4){
  if(!open(s,-1))put(s,EDGE.mountain,4,.13,YELLOW_);if(!open(s,1))put(s,EDGE.sea,4,.13,YELLOW_)
  let k=kindAt(s);if(!crossed(s)&&!PARTED.some(([c,d])=>s>c&&s<d)){if(k==='m'||k==='b')put(s,-.2,4,.1,WHITE_);if(k==='s'||k==='b')put(s,.2,4,.1,WHITE_)}}
 for(let [a,b] of MINE)for(let s=a+1.5;s<b;s+=9){if(kindAt(s)&&!crossed(s)&&!PARTED.some(([c,d])=>s>c-1&&s<d+1))for(let k of [-.75,.75])put(s+k,0,1.5,.1,WHITE_)
  if(THIRD.some(([c,d])=>s>c&&s<d))for(let k of [-.75,.75])put(s+k,-3.5,1.5,.1,WHITE_)}
 let bar=(s,o,S,O,w,c)=>{let [a,b]=at(s,o),[u,v]=at(S,O),k=Math.floor((a+u)/1e3)+'_'+Math.floor((b+v)/1e3);if(!marks.has(k))marks.set(k,[]);marks.get(k).push([(a+u)/2,(b+v)/2,Math.atan2(u-a,v-b),Math.hypot(u-a,v-b),w,c])}
 for(let [a,b,half,long0,long1,what] of ISLANDS){
  let wide=s=>half*Math.max(0,Math.min(1,(s-a)/long0,(b-s)/long1)),n=Math.round((b-a)/3)
  for(let i=0;i<n;i++){let s=a+(b-a)*i/n,S=a+(b-a)*(i+1)/n;for(let k of [-1,1])bar(s,k*(wide(s)+.06),S,k*(wide(S)+.06),.12,WHITE_)}
  for(let s=a+3;s<b-3;s+=what==='bars'?2.4:4.5){
   let w=wide(s)-.16;if(w<.35)continue
   if(what==='bars'){let W=wide(s+w)-.16;bar(s-w,w,s+W,-W,.3,YELLOW_)}
   else for(let k of [-1,1])for(let [q,W] of [[0,.42]])bar(s+q,.05*k,s+q+(s<(a+b)/2?1:-1)*w*.9,k*w,W,YELLOW_)}}
 for(let s=WAIT[0];s<WAIT[1];s+=4){put(s+2,-1.76,4,.12,WHITE_);if(s%12<8)put(s+2,1.76,2,.1,WHITE_)}
 for(let [s,o,o1] of STOPS)bar(s,o,s,o1,.35,WHITE_)
 for(let [s,o,way,turn] of ARROWS){ // a shaft, and a tip of short bars that get narrower
  if(!turn){bar(s-way*2.6,o,s+way*.5,o,.16,WHITE_);for(let k=0;k<8;k++)bar(s+way*(.5+k*.17),o-.44*(1-k/8),s+way*(.5+k*.17),o+.44*(1-k/8),.18,WHITE_);continue}
  bar(s-way*2.6,o-way*.3,s+way*.62,o-way*.3,.16,WHITE_);bar(s+way*.5,o-way*.3,s+way*.5,o+way*.12,.3,WHITE_);for(let k=0;k<7;k++)bar(s+way*.5-.8*(1-k/7),o+way*(.12+k*.09),s+way*.5+.8*(1-k/7),o+way*(.12+k*.09),.1,WHITE_)}
}
// The squares bring lines from tools/city.py that follow the corners of the map. These take their place.
// Two areas can share a square. What stands along the road goes into the one of these that comes first.
const owns=(area,i,j)=>['victoria','houtbay','llandudno','bakoven'].find(n=>CITY.areas.some(a=>a.name===n&&a.tiles.some(t=>t[0]===i&&t[1]===j)))===area
let known=false // whether the stops know that the lines above are there: Llandudno, which has the lights, can't see the paint of this street
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(!AREAS.includes(area))return
 if(!known){known=true;for(let [s,o,o1] of STOPS){let [x,z]=at(s,(o+o1)/2);for(let q of CITY.stops())if(q.light&&q.name==='Victoria Road'&&Math.hypot(q.x-x,q.z-z)<14)q.painted=true}}
 let old=([x,z,r,l,w,c,hand])=>{let n=near(x,z);if(!n||!mine(n[0]))return false
  let far=Math.abs(n[1]),along=Math.abs(Math.sin(r-heading(n[0])))<.3;if(n[0]>6165&&n[0]<6885&&far<(along?14:8))return true
  return (l===4.05||l===3&&w===.11||!hand&&(c?w<=.12:w===.11))&&far<8&&along} // the last ones come from city/lanes.js
 data.marks=(data.marks||[]).filter(m=>!old(m))
 if(owns(area,i,j))data.marks.push(...(marks.get(i+'_'+j)||[]).map(m=>[...m,1]))}) // the 1 says that a line was drawn by hand

// whether there is a kerb, and whether there is anything at all beside the tar
const open=(s,side)=>mouths.some(m=>m[1]===side&&Math.abs(s-m[0])<m[2]+1.5)||LEVEL.some(([a,b,k])=>k===side&&s>a&&s<b),kerbless=(s,side)=>open(s,side)||NOKERB.some(([a,b,k])=>k===side&&s>a&&s<b)

CITY.victoriaRoad={at,near,heading,ramp,mine,reach,cuts:CUTS,walls:WALLS,open,kerbless,parts:MINE,mouths,long:LONG,wide:WIDE,laybys:LAYBYS,ledge:LEDGE,owns}
})()
