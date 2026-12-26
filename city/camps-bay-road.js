'use strict' // keeps the names of the functions below out of the game's own
// Victoria Road along the beach of Camps Bay, from the bend above Glen Beach to the last bend before Bakoven. The map draws it
// as a band ten metres wide. The real one is up to thirteen metres from kerb to kerb and swings from side to side: the
// kerbs come out at the bus stops and corners and go back where cars park. All of it was measured by eye from aerial
// pictures and Street View of September 2026, which were looked at only.
//
// Places are [s, o]: s metres along the mapped line of the road, southwards from the bend by Strathmore Road, and o metres from
// that line, below zero towards the mountain and above zero towards the sea.
//   CITY.beachRoad.spot(s, o)   where that is on the map
//   CITY.beachRoad.back(x, z)   the other way round, near the road
//   CITY.beachRoad.land(s), .sea(s)   how far out the kerbs stand
//   CITY.beachRoad.trim(lines, gone)   lines of points on the map without the stretches where gone([x, z]) is true
// Load this file after city/lay.js, city/stairs.js and city/camps-bay.js.
{
const {sin,cos,min,max,abs,PI,hypot,atan2,ceil,floor}=Math
const camps=CITY.areas.find(a=>a.name==='camps'),ROW=camps.R.find(r=>r[0]==='Victoria Road')
const near=ROW[2].filter(q=>q[1]>3400&&q[1]<4760&&q[0]<-480),zero=near.findIndex(q=>q[0]===-600.7&&q[1]===3518.2)
const run=[0];for(let i=1;i<near.length;i++)run.push(run[i-1]+hypot(near[i][0]-near[i-1][0],near[i][1]-near[i-1][1]));for(let i=0,z=run[zero];i<run.length;i++)run[i]-=z
const spot=(s,o=0)=>{let [x,z]=point(s),[u,v]=way(s);return [x-o*v,z+o*u]},heading=s=>{let [u,v]=way(s);return atan2(u,v)}
const START=-20,END=run[near.findIndex(q=>q[0]===-708.6&&q[1]===4580.9)] // from here on north and south the road is as the map has it
function mapped(s){let i=1;while(i<near.length-1&&run[i]<s)i++;let k=(s-run[i-1])/(run[i]-run[i-1]),[a,b]=near[i-1],[c,d]=near[i];return [a+(c-a)*k,b+(d-b)*k]}
function point(s){let r=min(9,abs(s-START),abs(END-s)),x=0,z=0;for(let k=-2;k<3;k++){let [a,b]=mapped(s+k*r/2);x+=a*(3-abs(k))/9;z+=b*(3-abs(k))/9}return [x,z]} // the corners of the line rounded off
function way(s){let [a,b]=point(s-4),[c,d]=point(s+4),l=hypot(c-a,d-b);return [(c-a)/l,(d-b)/l]}
function back(x,z){let best=[1e9,0,1e9];for(let i=1;i<near.length;i++){let [a,b]=near[i-1],u=near[i][0]-a,v=near[i][1]-b,l=hypot(u,v),t=clamp9(((x-a)*u+(z-b)*v)/l/l),p=x-a-t*u,q=z-b-t*v,d=hypot(p,q);if(d<best[0])best=[d,run[i-1]+t*l,(q*u-p*v)/l>0?d:-d]}return [best[1],best[2]]}
const clamp9=t=>min(1,max(0,t))
const table=rows=>{let f=s=>{let i=1;while(i<rows.length-1&&rows[i][0]<s)i++;let [a,b]=rows[i-1],[c,d]=rows[i];return b+(d-b)*clamp9((s-a)/(c-a))};f.at=rows.map(r=>r[0]);return f}

// ---------------------------------------------------------------- the kerbs
const land=table([[START,-5],[0,-3],[50,-3.7],[100,-3.7],[150,-4.6],[175,-4.7],[187,-3.4],[195,-4.7],[210,-4.8],[230,-5.4],[245,-6.2],[256,-6.6],[261,-6.8],[276,-6.8],[280,-6.6],[320,-6.6],[331,-6.2],[336,-4.4],[342,-4.3],[344,-5.5],[346,-5.5],[352,-6],[376,-6],[377.5,-4.7],[397,-4.7],[410,-4.8],[432,-4.7],[434.5,-6.3],[613,-6.3],[640,-6.2],[650,-5.6],[660,-4.7],[670,-4.3],[712,-4.4],[750,-4.1],[757,-4.3],[780,-3.4],[806,-5.8],[828,-4.6],[835,-3.6],[895,-3.6],[950,-3.9],[987,-3.9],[1006,-5.4],[1015,-4.7],[1030,-4.2],[1050,-3.5],[1080,-4],[1120,-4.2],[END,-5]])
const sea=table([[START,5],[0,6.6],[60,6.6],[150,5.6],[180,5.1],[195,5.6],[220,5.7],[240,5.5],[250,5.2],[253,4],[289,4],[293,6.2],[600,6.2],[620,6.4],[630,7],[640,7.5],[653,7.9],[655.5,6.2],[671.5,6.2],[674,8.5],[700,8.5],[717,8.2],[740,6.7],[745,6.1],[765,6.1],[780,6.6],[800,6],[820,5.5],[840,5.3],[880,5.3],[900,5.5],[960,5.5],[980,5.1],[1000,4.6],[1030,4.6],[1060,4.75],[1110,4.2],[1120,4.25],[END,5]])
// a rounded corner from a to b, with its point at c
const bend=(a,c,b,n=6)=>Array.from({length:n+1},(_,i)=>{let t=i/n,u=1-t;return [0,1].map(k=>u*u*a[k]+2*u*t*c[k]+t*t*b[k])})
const stations=(a,b,...lines)=>[...new Set([a,b,...lines.flatMap(f=>f.at||[]).filter(s=>s>a+.4&&s<b-.4),...Array.from({length:max(0,ceil((b-a)/7)-1)},(_,i)=>a+(b-a)*(i+1)/ceil((b-a)/7))])].sort((p,q)=>p-q)
const along=(f,a,b)=>stations(a,b,f).map(s=>[s,f(s)])
// the corners of the side streets: where each leaves this road's kerb, and where it joins its own as the map has it
const CORNER={
 argyleN:bend([163,-4.65],[172.8,-4.7],[175.8,-14]),argyleS:bend([182.4,-14],[179.2,-2.8],[187,-3.4]),
 fairwayN:bend([243.5,-6.15],[248.9,-6.4],[249.2,-13]),fairwayS:bend([255.7,-13],[255.4,-6.7],[261,-6.8]),
 kampN:bend([317,-6.6],[323,-6.6],[323,-13.5]),kampS:bend([329.9,-13.5],[330.3,-4.2],[338,-4.35]),
 meadwayN:bend([393,-4.7],[398.7,-4.7],[398.7,-11]),meadwayS:bend([405.7,-11],[405.8,-4.8],[411,-4.8]),
 driveN:[[712,-4.4],[716.5,-4.8],[720,-5.6],[724,-7.5],[727,-10],[730.4,-13.6],[735.3,-20]],
 driveS:[[743.7,-13.1],[744,-10.4],[744.5,-7.8],[745.6,-6],[747.6,-4.7],[750.6,-4.1],[754,-4.2]],
 linkN:bend([801,-7.1],[811,-7.1],[821.6,-13.3]),linkS:[[836.9,-13.3],[829.5,-9.6],[828,-7.6],[828.2,-5.6],[830.6,-4.1],[833,-3.8],[835,-3.6]],
 link2N:bend([985,-3.9],[996,-4.2],[988,-13.3])}
const {argyleN,argyleS,fairwayN,fairwayS,kampN,kampS,meadwayN,meadwayS,driveN,driveS,linkN,linkS,link2N}=CORNER
// Bays behind a gutter: in front of the shops by the traffic lights, and slanting ones under the trees further south
const BAYS=[[754,-4.6],[755.6,-6],[758,-7.1],[801,-7.1]],LOT=[[997.6,-13.7],[1003,-13.6],[1030,-12.8],[1060,-10],[1076,-7.9],[1085,-7.2],[1087.6,-4.7],[1091,-4.05]]
const KERBS=[
 [...along(land,START,163),...argyleN],[...argyleS,...along(land,187,243.5),...fairwayN],[...fairwayS,...along(land,261,317),...kampN],[...kampS,...along(land,338,393),...meadwayN],
 [...meadwayS,...along(land,411,606.8)],[...along(land,612.6,712),...driveN],[...driveS,...BAYS,...linkN],[...linkS,...along(land,835,985),...link2N],[...LOT,...along(land,1091,END)],
 [...along(sea,START,966.5),...bend([966.5,5.35],[970,5.3],[970.2,9])],[...bend([977.6,9],[977.6,5.1],[981.5,5.05]),...along(sea,981.5,END)]].map(l=>l.filter((q,i)=>!i||hypot(q[0]-l[i-1][0],q[1]-l[i-1][1])>.15))
// how far from this road the map's own kerbs have made way for these
const CUT=table([[START,9],[165,9],[166,14],[190,14],[191,9],[243,9],[244,13],[262,13],[263,9],[316,9],[317,13.5],[340,13.5],[341,9],[392,9],[393,11],[412,11],[413,9],[712,9],[713,20],[739.4,20],[739.6,13.1],[775,13.1],[776,9],[800,9],[801,13.3],[840,13.3],[841,9],[980,9],[981,13.3],[1012,13.3],[1013,9]])

// ---------------------------------------------------------------- the ground, from the bottom up
const ROAD=0,BRICK=2,PALE=3,TAR=4,LAWN=7,EARTH=8
const strip=(a,b,f,g,surface)=>{f=typeof f==='number'?(v=>()=>v)(f):f;g=typeof g==='number'?(v=>()=>v)(g):g;let S=stations(a,b,f,g);return CITY.lay.strip(S.map(s=>spot(s,f(s))),S.map(s=>spot(s,g(s))),surface)}
const fan=(middle,line,surface)=>line.slice(1).map((q,i)=>[[spot(...middle),spot(...line[i]),spot(...q)],surface])
const mouth=(n,s)=>{let m=9,even=l=>{let d=[0];for(let i=1;i<l.length;i++)d.push(d[i-1]+hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));return Array.from({length:m},(_,k)=>{let t=k/(m-1)*d.at(-1),i=1;while(i<d.length-1&&d[i]<t)i++;let f=(t-d[i-1])/(d[i]-d[i-1]);return spot(...[0,1].map(j=>l[i-1][j]+(l[i][j]-l[i-1][j])*f))})};return CITY.lay.strip(even(n),even([...s].reverse()),ROAD)}
const shift=(f,by)=>Object.assign(s=>f(s)+by,{at:f.at})
const WALL=table([[186,8.4],[245,8.6],[262,9.4],[600,9.4],[655,9.6],[735,9.6],[760,9],[905,9.2]]) // the low wall round the lawns
function ground(){return [
 // what the map has beside its narrower road
 ...strip(START,165,-8.3,-5.4,EARTH),...strip(187,247,-24,-7.2,LAWN),...strip(836,985,-8.3,-5.6,LAWN),...strip(1091,END,-8.3,-6,EARTH),
 ...strip(188,655,8,11.6,LAWN),...strip(735,806,9,11.6,LAWN),...strip(856,905,9,11.6,LAWN),...strip(905,966,6.9,8.4,EARTH),...strip(978,END,6.2,8.4,EARTH),
 // the road itself with the mouths of the side streets, the bays and the slanting ones
 ...strip(START,END,shift(land,-.7),sea,ROAD),...mouth(argyleN,argyleS),...mouth(fairwayN,fairwayS),...mouth(kampN,kampS),...mouth(meadwayN,meadwayS),...fan([735.5,-2.5],[...driveN.slice(1),...driveS],ROAD),...mouth(linkN,linkS),
 ...strip(754,806,-7.1,land,ROAD),...mouth(link2N,[LOT[0],[1000,-12],[1003,-9],[1006,-5.4]]),...strip(1003,1091,table(LOT),land,ROAD),
 ...strip(969.9,977.8,4.8,9.2,ROAD), // into the car park by the rocks
 // the pavement towards the mountain
 ...strip(START,163,-5.9,land,TAR),...fan([163,-14],argyleN,TAR),...fan([187,-14],argyleS,TAR),...strip(187,243.5,table([[187,-8.6],[243.5,-7.1]]),land,TAR),...fan([243.5,-13],fairwayN,TAR),
 ...fan([261,-13],fairwayS,BRICK),...strip(261,317,-10.6,land,BRICK),...fan([317,-13.5],kampN,BRICK),...fan([338,-13.5],kampS,BRICK),...strip(338,393,-11.6,land,BRICK),...fan([393,-11],meadwayN,BRICK),
 ...fan([411,-11],meadwayS,BRICK),...strip(411,505,-9.6,land,BRICK),...strip(505,606,-10.4,land,BRICK),...strip(606,712,-12.4,land,BRICK),...fan([712,-18],driveN,BRICK),
 ...fan([754,-13.1],driveS,BRICK),...fan([754,-9.2],BAYS.slice(0,3),BRICK),...strip(758,801,-9.2,-7.1,BRICK),...fan([801,-13.3],linkN,BRICK),...fan([836.9,-5],linkS,BRICK),...strip(835,985,-6.2,land,BRICK),...fan([984,-9],link2N,BRICK),...strip(1091,END,-6.2,land,TAR),
 // and the promenade
 ...strip(START,235,sea,table([[START,8],[0,8.5],[60,8.5],[160,8],[186,8.2],[235,8.4]]),TAR),...strip(235,655,sea,WALL,BRICK),...strip(655,735,sea,table([[655,9.6],[658,14.5],[712,14.5],[735,9.6]]),BRICK),...strip(735,905,sea,WALL,BRICK),...strip(905,969.9,sea,7.3,TAR),...strip(977.8,END,sea,6.7,TAR),
 // brick paths from it to the beach
 ...PATHS.flatMap(([l,w])=>path(l,w,BRICK)),
 // the crossing outside the shopping centre is raised and laid in brick; and pale gutters in front of the bays
 ...strip(614,620,land,sea,BRICK),...strip(754,806,shift(land,-.2),shift(land,.25),PALE),...strip(1006,1091,shift(land,-.2),shift(land,.25),PALE),
 // the lawn at the tip of the island before Link Street, where a mapped path left a patch
 [[[-771.7,4300.25],[-765.9,4300.25],[-762.5,4306.8],[-771.9,4306.8]],LAWN]]}
const PATHS=[[[[181.5,7.6],[181.3,12],[179.5,16],[175,19.8],[168,21.8],[158,22.4],[146,22.2],[136,23]],3.4],[[[619.3,9],[619.4,15],[619.6,24]],3.2],[[[573,9.2],[573,17]],17]]
function path(line,w,surface){let side=k=>line.map((q,i)=>{let a=line[max(0,i-1)],b=line[min(line.length-1,i+1)],u=b[0]-a[0],v=b[1]-a[1],l=hypot(u,v);return spot(q[0]-v/l*k*w/2,q[1]+u/l*k*w/2)});return CITY.lay.strip(side(1),side(-1),surface)}

// ---------------------------------------------------------------- the street for the drivers and the maps
// The line of the road runs midway between the kerbs. Each part has its width, and how far to the right of that line, going south,
// the paint and the lanes lie: cars park on one side only in the last but one.
const MIDDLE=table([[START,0],[0,1.8],[50,1.45],[100,1.45],[150,.5],[174.4,.25],[195,.4],[230,.1],[251.7,-.25],[291,-.2],[326.4,0],[345,.1],[402.1,0],[434,-.05],[600,-.05],[620,.1],[640,.6],[655,1.4],[672,1.95],[700,2],[717,1.9],[736.3,1.3],[765,1],[780,1.5],[795,.8],[808.5,.2],[828,.5],[840,.9],[895,.95],[950,.8],[987,.6],[1006.4,.1],[1030,.2],[1050,.55],[1080,.35],[1120,0],[END,0]])
const PARTS=[[START,174.4,10],[174.4,251.7,10.6],[251.7,326.4,12.8],[326.4,402.1,12.2],[402.1,655,12.5],[655,736.3,12.9],[736.3,808.5,10.6],[808.5,1006.4,9.1,-.9],[1006.4,END,9]]
const tenth=q=>q.map(v=>Math.round(v*10)/10),middle=s=>tenth(spot(s,MIDDLE(s)))
CITY.edits.push(()=>{
 let {R}=camps,[name,width,line,...more]=ROW,from=run.findIndex(s=>s>START),to=run.indexOf(END),at=q=>line.findIndex(p=>p[0]===q[0]&&p[1]===q[1])
 // the side streets, which end on the old line, go on to the new one
 for(let r of R)if(r!==ROW)for(let e of [0,r[2].length-1]){let q=r[2][e],[s,o]=back(...q);if(s>START&&s<END&&abs(o)<.3&&hypot(...spot(s,o).map((v,k)=>v-q[k]))<1)r[2][e]=middle(PARTS.map(p=>p[0]).reduce((a,b)=>abs(b-s)<abs(a-s)?b:a))}
 let south=line.slice(at(near[to])),last=near[to]
 for(let [a,b,w,aside] of PARTS){let p=stations(a,b,MIDDLE).filter(s=>s===a||s===b||(s-a>9&&b-s>9)).map(middle);if(b===END)p[p.length-1]=last;R.push([name,w,p,...more,...aside?[aside]:[]])}
 R.push([name,width,south,...more]);line.splice(at(near[from]),line.length,middle(START))})

// ---------------------------------------------------------------- paint
const WHITE=0,YELLOW=1
const LINE=table([[START,0],[0,2],[50,1.6],[150,.5],[290,0],[620,0],[640,1],[660,2],[716,2],[745,.9],[780,.9],[790,.5],[810,0],[890,0],[950,-.4],[980,0],[1000,.8],[1050,1.2],[1090,.5],[1120,0],[END,0]]) // down the middle
const GAPS=[[173,186],[248,256],[275.5,280.5],[322,332],[390.5,394.5],[398,406],[502.5,507.5],[606,620.5],[716.5,746],[806,829],[964.5,977.5],[990,1006]]
function paint(add){
 let mark=(s,o,turn,len,wide,c=WHITE)=>{let q=spot(s,o);add([q[0],q[1],heading(s)+turn,len,wide,c])},stroke=([s,o],[t,p],wide=.12,c=WHITE)=>{let [x,z]=spot(s,o),[u,v]=spot(t,p),l=hypot(u-x,v-z),n=ceil(l/8);for(let i=0;i<n;i++){let k=(i+.5)/n;add([x+(u-x)*k,z+(v-z)*k,atan2(u-x,v-z),l/n+.02,wide,c])}}
 let box=(s0,s1,o0,o1,cross)=>{stroke([s0,o0],[s1,o0],.14,YELLOW);stroke([s1,o0],[s1,o1],.14,YELLOW);stroke([s1,o1],[s0,o1],.14,YELLOW);stroke([s0,o1],[s0,o0],.14,YELLOW);if(cross){stroke([s0,o0],[s1,o1],.14,YELLOW);stroke([s0,o1],[s1,o0],.14,YELLOW)}}
 // the middle: one white line, broken between Link Street's two ends
 for(let s=START+2;s<END;s+=4){if(GAPS.some(([a,b])=>s>a-2&&s<b+2))continue;let broken=s>830&&s<890;if(!broken||floor(s/4)%2)stroke([s-(broken?1.1:2),LINE(s-2)],[s+(broken?1.1:2),LINE(s+2)])}
 for(let [a,b,o] of [[676,713.5,-1.2]])for(let s=a;s<b;s+=6)stroke([s,o],[s+2.4,o],.11) // the lane that turns left into Camps Bay Drive
 for(let s of [684,704]){stroke([s,-2.8],[s+3.4,-2.8],.14);stroke([s+3.4,-2.75],[s+3.4,-3.9],.14);stroke([s+3.05,-3.5],[s+3.45,-4.05],.3)}
 // zebra crossings with their stop lines, and boxes that must stay clear
 for(let [a,b] of [[276,280],[391,394.2],[503,507],[614.7,619.3],[965,969]]){let m=(a+b)/2,l=land(m),e=sea(m);for(let o=l+.75;o<e-.3;o+=1.15)mark(m,o,0,b-a,.58);stroke([a-1.6,l+.3],[a-1.6,LINE(m)-.15],.3);stroke([b+1.6,LINE(m)+.15],[b+1.6,e-.3],.3)}
 box(248.4,255.3,-6,3.8,true);box(606.6,612.8,-5.9,6,true);box(970.4,977,-3.5,4.9,true)
 box(212.5,221,-4.6,-2.6);box(551,557,4,6);box(672.5,690,-4.1,-2);box(868.5,880,-3.4,-1.2);box(1117,1131,2.3,4.1)
 stroke([716,-4.1],[716,LINE(716)-.1],.32);stroke([745.4,LINE(745)+.1],[745.4,5.9],.32);for(let s of [718.3,748.6])for(let o=s<730?-4:-3.6;o<sea(s)-.6;o+=1.3)stroke([s,o],[s,o+.7],.13);for(let s of [721.2,751.4])for(let o=s<730?-3.6:-3.6;o<sea(s)-.6;o+=1.3)stroke([s,o],[s,o+.7],.13) // where people cross at the lights
 // the corners of the bays
 for(let {s,o,side,r} of bays())if(r===undefined){let q=o-side*1.05;mark(s-2.95,q,0,1.1,.1);mark(s-2.95,q+side*.35,PI/2,.7,.1)}
 for(let {s,o,r,first} of bays())if(r!==undefined){let [x,z]=spot(s,o),h=heading(s)+r;add([x+1.32*cos(h),z-1.32*sin(h),h,4.4,.1,WHITE]);if(first)add([x-1.32*cos(h),z+1.32*sin(h),h,4.4,.1,WHITE])}
}

// ---------------------------------------------------------------- where cars park
let places=null
function bays(){
 if(places)return places
 places=[]
 for(let [a,b,side] of [[195,211,-1],[223,243,-1],[262,274,-1],[283,316,-1],[347,376,-1],[436,500,-1],[510,604,-1],[623,662,-1],[759,801,-1],[128,248,1],[295,389,1],[397,500,1],[510,550,1],[558,605,1],[624,652,1],[675,712,1],[753,804,1],[832,867,1],[881,962,1],[983,1115,1]])
  for(let n=floor((b-a)/5.9),i=0;i<n;i++){let s=a+(i+.5)*(b-a)/n;places.push({s,side,o:side<0?(a===759?-7.1:land(s))+1.08:sea(s)-1.08})}
 for(let i=0;i<25;i++){let s=1005+i*2.95,k=clamp9((s-1030)/46);places.push({s,side:-1,o:-9.9+2.6*k,r:-PI/2+.32+.5*k,first:!i})} // nose in under the trees
 return places}

// ---------------------------------------------------------------- lamps, wall, palms
const LAMPS=[[-5,8.2],[36,8.3],[74,8.2],[114,8],[155.4,7.8],[197.1,7.6],[238.2,7.6],[278.9,9],[319,8.9],[359.6,8.9],[401.2,8.8],[440.5,8.9],[480,8.8],[519.5,8.9],[559.5,8.9],[600.2,9],[641,9.1],[682.5,11.2],[720.8,11.2],[759.6,8.4],[798.3,8.5],[840.4,8.3],[877,8],[917,7],[957,7],[994.5,6.3],[1033,6.3],[1070,6.3],[1108,6]]
const PALMS=[250.7,265,279,293,307.6,321.4,333,348,363,378.6,405.4,428,441.5,457,472,486.5,505.6,522,538.5,553.6,569,584.6,600,630,645.6,656.7,668,678.6,687.5,696.7,704,713,732,743,757,768,780,792,802].map(s=>[s,12.6]).concat([[666,18.4],[671.7,17.9],[678,20],[819,10.6],[858.6,11.5],[871.4,11.2],[883,10.7]])
// The wall is knee-high, of the brown sandstone of the mountain. Where a path goes through it turns in beside it and runs out into the lawn.
const WALLS=[[185.5,390],[397.5,496.5],[500.5,563.6],[582.4,616.8],[621.8,655],[735,806],[856.5,905]],STONE=0xb08a60,CAP=0xb9a88c
function lowWall(points,from,to){ // points on the map; the first and the last metres run out into the ground
 let L=[0];for(let i=1;i<points.length;i++)L.push(L[i-1]+hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))
 let high=l=>.5*min(1,from?l/from:1,to?(L.at(-1)-l)/to:1),T=.17,side=(i,k,y)=>{let a=points[max(0,i-1)],b=points[min(points.length-1,i+1)],u=b[0]-a[0],v=b[1]-a[1],l=hypot(u,v),x=points[i][0]-v/l*k,z=points[i][1]+u/l*k;return [x,gnd(x,z)+y,z]}
 for(let i=1;i<points.length;i++){let a=high(L[i-1]),b=high(L[i]),u=points[i][0]-points[i-1][0],v=points[i][1]-points[i-1][1],l=hypot(u,v),n=[-v/l,u/l]
  for(let k of [1,-1])CITY.stairs.face([side(i-1,k*T,-.3),side(i,k*T,-.3),side(i,k*T,b),side(i-1,k*T,a)],[n[0]*k,0,n[1]*k],C3(STONE),25,[[L[i-1],0],[L[i],0],[L[i],.3+b],[L[i-1],.3+a]])
  CITY.stairs.face([side(i-1,-T-.03,a),side(i,-T-.03,b),side(i,T+.03,b),side(i-1,T+.03,a)],[0,1,0],C3(CAP),25,[[L[i-1],0],[L[i],0],[L[i],.4],[L[i-1],.4]])
  if(a>.2&&b>.2)furniture.push([...points[i-1],...points[i],T,false])}}
function wallParts(){ // in pieces of twenty metres or so
 let out=[]
 for(let [a,b] of WALLS){
  let turn=(s,k)=>bend([s+k*3.2,WALL(s)],[s,WALL(s)],[s-k*.2,WALL(s)+4.6],5),line=[...[...turn(a,1)].reverse(),...stations(a+3.2,b-3.2,WALL).slice(1,-1).map(s=>[s,WALL(s)]),...turn(b,-1)].map(q=>spot(...q)),n=ceil(line.length/5)
  for(let i=0;i<n;i++){let p=line.slice(floor(i*(line.length-1)/n),floor((i+1)*(line.length-1)/n)+1),[x,z]=p[floor(p.length/2)];out.push([x,z,18,()=>lowWall(p,i?0:2.4,i<n-1?0:2.4)])}}
 return out}

// ---------------------------------------------------------------- putting it into the squares of the map
const SIGNS={'Victoria Road':[[166.1,-6,161,-5.4],[244.1,-6,241,-7],[318.1,-6,314,-7.4],[394.1,-6,391,-5.4],[727,-6,711,-5.2],[800.1,-6,801.5,-7.9],[996.1,6,998.5,6]],'Camps Bay Drive':[[730.3,-12.1,726.6,-11.9]],'Link Street':[[818.2,-12.2,814.5,-10.8],[1001,-11.7,986.4,-8]],'The Fairway':[[256.5,-8.9,257,-9.6]]}
const SIGNALS=[[718.6,-6.1,0],[718.2,9.1,0],[746.6,6.9,PI],[745.7,-9.4,2.9]] // which way those drive who look at it, from the heading south
let made=null
// lines without the stretches that lie where gone([x, z]) is true
function trim(lines,gone){
 let out=[]
 for(let l of lines){let now=[];l.forEach((q,n)=>{
   let p=l[n-1];if(p){let a=gone(p),b=gone(q);if(a!==b){let lo=0,hi=1;for(let k=0;k<14;k++){let t=(lo+hi)/2;if(gone([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])===a)lo=t;else hi=t}now.push([p[0]+(q[0]-p[0])*lo,p[1]+(q[1]-p[1])*lo]);if(b){out.push(now);now=[]}}}
   if(!gone(q))now.push(q)});out.push(now)}
 return out.filter(l=>l.length>1)}
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='camps'||i!==-2||j<7||j>9||data.beachRoad)return
 data.beachRoad=true
 let x0=i*500,z0=j*500,mine=q=>q[0]>=x0&&q[0]<x0+500&&q[1]>=z0&&q[1]<z0+500,inner=(s,o,m=0)=>s>START&&s<END&&o>-CUT(s)-m&&o<max(9.9,sea(s)+2)
 made??=ground();CITY.lay(data,made,[x0,z0,x0+500,z0+500])
 // the kerbs: what the map has in this road goes, and the side streets keep theirs from the corners on
 data.curbs=trim(data.curbs||[],q=>{let [s,o]=back(...q);return s>START&&s<END&&o>-CUT(s)&&o<9})
 for(let l of KERBS){let now=[];for(let q of l.map(q=>spot(...q))){if(mine(q))now.push(q);else{if(now.length){now.push(q);data.curbs.push(now)}now=[q].filter(()=>false)}}if(now.length>1)data.curbs.push(now)}
 let old=(kind,test)=>data[kind]=(data[kind]||[]).filter(r=>{let [s,o]=back(r[0],r[1]);return !test(s,o,r)})
 old('marks',(s,o)=>s>START&&s<END&&o>-CUT(s)+2&&o<9);paint(m=>mine(m)&&data.marks.push([...m,1])) // the 1 says that a line was drawn by hand
 old('lamps',(s,o)=>s>START-2&&s<END&&o>-8.4&&o<9);for(let [s,o] of LAMPS){let q=spot(s,o);if(mine(q))data.lamps.push([...q,heading(s)+PI/2,8.8,2.6,1.3])}
 // people walk under the shop fronts too, where no lamps stand
 data.walks=[...data.walks||[]];for(let s=20;s<980;s+=34)if(!GAPS.some(([a,b])=>s>a-3&&s<b+3)){let q=spot(s,land(s)-1.5);if(mine(q))data.walks.push([...q,heading(s)-PI/2])}
 old('signals',(s,o)=>s>715&&s<750&&abs(o)<12);for(let [s,o,r] of SIGNALS){let q=spot(s,o);if(mine(q))data.signals.push([...q,heading(s)+r])}
 data.signs=(data.signs||[]).map(r=>{let [s,o]=back(r[0],r[1]),to=(SIGNS[r[3]]||[]).find(q=>hypot(q[0]-s,q[1]-o)<1.5);return to?[...spot(to[2],to[3]),...r.slice(2)]:r})
 data.things=(data.things||[]).map(r=>{let [s,o]=back(r[0],r[1]);return s>186&&s<905&&o>8.6&&o<10.5?[...spot(s,10.6),...r.slice(2)]:r}) // on the lawn, not in its wall
 old('cars',(s,o)=>inner(s,o));for(let {s,o,side,r} of bays()){let q=spot(s,o);if(mine(q))data.cars.push([...q,heading(s)+(r??(side<0?0:PI))+(hash(s,o)<.06?PI:0)])}
 old('walls',(s,o)=>inner(s,o,-3))
 // trees keep their trunks off the pavements
 data.trees=(data.trees||[]).map(r=>{let [s,o]=back(r[0],r[1]);if(s<START||s>END)return r;let to=o<0&&o>-7.4&&s>187?-8:o>=0&&o<max(sea(s)+2.6,s>186&&s<905?10.4:0)?max(sea(s)+3.2,s>186&&s<905?11:0)+hash(s,o):0;return to?[...spot(s,to),...r.slice(2)]:r})
 for(let [s,o] of PALMS){let q=spot(s,o),k=hash(s*3.1,o);if(mine(q))data.trees.push([...q,1,s===405.4?5:9.8+3.4*k])}
 data.local=[...(data.local||[]),...wallParts().filter(mine)]})
CITY.beachRoad={spot,back,heading,land,sea,trim}
}
