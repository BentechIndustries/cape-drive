'use strict' // keeps the names of the functions below out of the game's own
// Camps Bay Drive, from Victoria Road up the hill to Kloof Nek. The map draws it as a band ten metres wide with brick
// pavements on both sides. The real one is some seven and a half metres wide between the houses and along the bush, and has
// three lanes and hard shoulders above Geneva Drive. A pavement of tar runs on the side of the sea, and the side of the
// mountain has gravel, a wall of concrete under a planted bank, or a rock cutting. All of it was measured by eye from aerial
// pictures and Street View of September 2026, which were looked at only.
//
// Places are [s, d], see city/road-kit.js: s metres up from Victoria Road along the line in the map, d metres to the right of it
// for who drives up, below zero on the left. Load this file after city/road-kit.js, city/camps-bay-road.js and city/stairs.js.
{
const {sin,cos,min,max,abs,PI,ceil,floor}=Math
const st=CITY.fronts.survey({area:'camps',name:'Camps Bay Drive',from:26,to:3900})
if(st){
const ROAD=0,BRICK=2,PALE=3,TAR=4,GRASS=8,GRAVEL=13,L=-1,R=1,WHITE=0,YELLOW=1
const table=rows=>s=>{let i=1;while(i<rows.length-1&&rows[i][0]<s)i++;let [a,b]=rows[i-1],[c,d]=rows[i];return b+(d-b)*max(0,min(1,(s-a)/(c-a)))}
const list=t=>t.trim().split(/\s+/).map(q=>q.split(',').map(Number))

// ---------------------------------------------------------------- the kerbs, how far from the line of the map
const LEFT=table(list(`20,4.7 40,4.7 55,4.2 70,4.2 100,4 145,3.3 180,3.6 220,3.6 250,3.4 280,3.7 310,3 330,2.2 350,2.7 360,3.5 380,3.8 400,3.8 420,3.5 440,3.2 460,3 480,3 500,3.1 540,3.4 560,3.6 580,3.6 620,3.3 640,3.3 680,3.2 720,2.8
 760,3.1 800,3.3 840,3.1 880,3.1 920,2.9 945,2.4 960,2.7 1000,2.9 1040,3.1 1080,2.8 1120,2.9 1160,2.8 1200,2.8 1240,3.3 1280,3.5 1320,4 1340,3.8 1360,3.6 1400,4.2 1440,3.6 1470,3.8 1500,3.1 1530,2.2 1560,3.6 1580,4.4 1595,3.5 1612,4.4 1640,4.4 1680,3.8 1705,4.2 1740,3.8
 1760,3.7 1780,4.1 1800,3.5 1820,3.8 1850,4 1870,4.2 1920,4.4 1945,2.8 1960,2.4 1972,1.8 1980,3.1 2000,4 2040,4.1 2070,3.9 2100,4.2 2122,3.8 2140,4.2 2160,5 2180,4.1 2200,3.8 2240,4.1 2255,3.5 2280,4.2 2310,4.4 2340,4 2350,3.5 2400,3.3 2430,2.5 2450,3.4 2470,3 2485,3.8 2520,3.8 2550,4.1 2570,4.7
 2600,4.4 2640,4.1 2680,3.9 2720,3.8 2743,4.1 2752,7.5 2762,10.5 2822,10.5 2832,3.9 2860,3.8 2880,3.1 2910,3.7 2940,3.9 2960,4.2 2980,4.4 3000,6 3030,7.5 3070,9.3 3080,8.7 3100,8.4 3120,7.9 3150,7.8 3180,8.2 3200,7.2 3240,6.2 3270,6.4 3290,7.1 3305,8.2 3312,6.7 3330,7.7 3345,9.4 3378,9.5 3400,8.3
 3417,6.8 3422,8.8 3450,9 3480,8.6 3520,8.9 3560,8.4 3600,7.6 3650,8 3700,8 3720,6.5 3740,6.8 3770,7.5 3800,8 3850,8.4 3900,8`))
const RIGHT=table(list(`20,4.6 40,4.6 55,5.5 70,5 100,5 130,3.4 145,3.4 180,3.7 220,3.8 250,3.6 280,3.8 300,4.3 330,4.5 350,3.8 360,3.5 400,3.2 420,3.7 440,4.2 460,4.4 480,4.5 500,4.4 520,4.1 600,4.2 620,4.2 640,3.8 680,3.5 740,3.4 760,3.2 800,3.4 840,3.6 880,3.5 920,3.8 945,4 960,3.4 1000,3.5 1040,4.1
 1060,3.5 1160,3.7 1200,3.5 1240,3.2 1280,3 1300,2.6 1330,2.6 1350,4.2 1360,4.5 1400,3.9 1440,4.2 1500,4.6 1530,4.8 1550,4.5 1580,3.9 1595,4.5 1612,3.5 1640,3.7 1680,4.3 1705,3.8 1760,4.2 1800,4.2 1835,3.8 1858,4.2 1867,6.5 1878,6.5 1890,4.2 1920,4.1 1945,4.6 1960,5.6 1972,5.4 2000,4.6 2040,4.1 2070,4.3
 2099,3.9 2109,7 2121,7 2139,4.3 2180,3.7 2240,3.9 2255,4.3 2280,3.6 2310,3.6 2340,4 2400,4.5 2430,5.4 2450,4.6 2470,4.8 2500,4.3 2520,4.3 2550,3.9 2580,3.2 2600,3.6 2640,3.9 2699,4.1 2709,5.9 2729,5.9 2743,4.3 2760,3.5 2800,3.7 2830,4.2 2860,4.2 2880,4.9 2900,4.1 2940,4 2970,4.3 2980,5 3000,5.8
 3030,6.2 3080,5.8 3150,5.4 3200,5.8 3220,6.7 3240,7.2 3266,7.4 3274,8.7 3300,8 3336,7 3350,4.4 3378,4.9 3400,4.4 3440,4.2 3480,4.9 3496,4.8 3506,6.6 3540,6.7 3560,7.3 3600,7.6 3620,7.6 3634,5.4 3700,5 3720,6 3742,6.6 3752,8.4 3800,7.9 3832,6.3 3842,4.8 3882,4.7 3890,6.7 3900,7`))

// ---------------------------------------------------------------- the lines
// down the middle: halfway between the kerbs, and above Geneva Drive between the two lanes up and the one down
const UP=table(list('3062,-1.3 3120,-1.4 3150,-1.1 3180,0 3200,1.5 3240,2.7 3250,3.1 3300,1.6 3320,.4 3360,.6 3420,.2 3460,.6 3480,1 3520,.3 3540,.4 3580,1.4 3600,1.6 3620,2 3650,1.3 3705,1.4 3740,2.8 3770,2.2 3800,1 3810,.7 3840,.3 3880,1 3912,1.1'))
const half=s=>(RIGHT(s)-LEFT(s))/2,MID=table(Array.from({length:98},(_,i)=>100+i*30).map(s=>[s,abs(s-1873)<30?.1:abs(s-2115)<32?0:abs(s-2718)<32?.1:s>2740&&s<2840?-.2:(half(s-9)+half(s)+half(s+9))/3]).concat([[3035,-.2]]))
const GAPS=[[100,142],[585,613],[644,673],[1002,1007],[1042,1063],[1168,1189],[1234,1260],[1810,1830],[1868,1893],[2098,2123],[2140,2182],[2627,2658]]
const CORNERS=[0];st.row[2].forEach((q,i,l)=>i&&CORNERS.push(CORNERS[i-1]+Math.hypot(q[0]-l[i-1][0],q[1]-l[i-1][1])))
const paint=[],free=(s,t)=>!GAPS.some(([a,b])=>t>a&&s<b)
const along=(f,a,b,yellow=WHITE,by=0)=>{let ends=[a,...CORNERS.filter(s=>s>a+.5&&s<b-.5),b];for(let k=1;k<ends.length;k++)for(let g=ends[k-1],h=ends[k],n=ceil((h-g)/7),i=0;i<n;i++){let s=g+(h-g)*i/n,t=g+(h-g)*(i+1)/n;if(free(s+.1,t-.1)){let o=abs(f(s))>2?.22:0;paint.push(['line',s-o,t+o,f(s)+by,f(t)+by,yellow])}}}
const broken=(f,a,b,by=0)=>{for(let s=a;s<b-3;s+=7.2)paint.push(['line',s,s+3,f(s)+by,f(s+3)+by,WHITE])}
const frame=(a,b,c,d)=>{for(let o of [c,d])paint.push(['line',a,b,o,o,YELLOW]);for(let s of [a,b])paint.push(['stop',s,0,c,d,YELLOW,.12])} // where a bus stops
for(let [a,b] of GAPS.map((g,i)=>[i?GAPS[i-1][1]:46,g[0]]).concat([[2658,2990]]))along(s=>s<100?-1+max(0,s-90)*.02:MID(s),a,b)
for(let by of [-.13,.13])along(UP,3064,3354,WHITE,by),along(UP,3377,3900,WHITE,by) // nobody may cross it
broken(UP,3076,3900,-3.6);along(s=>UP(s),3062,3063,WHITE)
along(table([[3062,2.6],[3086,2.4]]),3062,3086);broken(table([[3090,2.2],[3130,1.7],[3166,1.2]]),3090,3168)
// the hard shoulders
const SHOULDER=table(list('3176,-6.4 3200,-4.6 3240,-3.6 3270,-3.7 3300,-5.2 3310,-6.4 3425,-6.8 3445,-6.8 3480,-6.4 3560,-5.9 3600,-5.3 3620,-4.8 3640,-5.7 3700,-5.6 3720,-4.6 3740,-3.9 3770,-4.9 3800,-5.6 3840,-6.3 3880,-5.8 3900,-6'))
along(SHOULDER,3176,3310,YELLOW);along(SHOULDER,3425,3452,YELLOW);along(SHOULDER,3474,3900,YELLOW)
along(table(list('3272,6.1 3300,5.3 3320,4.6 3346,4.1')),3272,3346);along(table(list('3498,4.5 3540,4.7 3560,5 3600,5.4 3628,5.2')),3498,3628);along(table(list('3744,6.3 3800,5.1 3836,4.6')),3744,3836)
// the striped island before Geneva Drive, and the lanes beside it
along(table([[2966,-.2],[3000,-.6],[3030,-.9],[3034,.2]]),2966,3034);along(table([[2966,0],[3000,1.3],[3030,2.5],[3034,1.8]]),2966,3034)
for(let s=2985;s<3031;s+=4)paint.push(['hatch',s,s+1.9,-.6*(s-2966)/50,2.2*(s-2966)/60,YELLOW])
paint.push(['line',3018,3033,-4.2,-4.3,WHITE],['dashes',3001,3018,-2.9,-4.1,WHITE],['arrow',3005,3010,-5,1,WHITE,-1],['arrow',3006,3011,-2,1,WHITE],['arrow',3022,3027,-5.9,1,YELLOW,-1],['arrow',3022,3027,-2.6,1,YELLOW],
 ['arrow',3066,3071,.8,-1,YELLOW,1],['arrow',3066,3071,4.4,-1,YELLOW],['arrow',3111,3116,.6,-1,WHITE,1],['arrow',3111,3116,4,-1,WHITE],['arrow',3148,3153,.4,-1,WHITE,1],['arrow',3148,3153,3.2,-1,WHITE],
 ['dashes',3333,3356,-6.8,-7,WHITE],['dashes',3376,3394,-6.7,-6.6,WHITE])
// where people cross
for(let s of [1003,1006])for(let o=-2.6;o<3.2;o+=1)paint.push(['stop',s,0,o,o+.5,WHITE,.12])
for(let [a,b,g,h] of [[1873,1876,1868.6,1880.2],[2175.6,2178.6,2171,2182]]){
 paint.push(['zebra',a,b,-LEFT(a)+.1,(a<1900?4.1:RIGHT(a))-.1]);for(let o=-LEFT(a)+.3;o<-.3;o+=.9)paint.push(['stop',g,0,o,o+.55,WHITE,.24]);for(let o=.3;o<3.6;o+=.9)paint.push(['stop',h,0,o,o+.55,WHITE,.24])
 for(let [s,o,e] of [[g-1.2,-1.9,-1],[h+1.2,1.8,1]])paint.push(['line',s,s+2.2*e,o-.55,o,WHITE],['line',s,s+2.2*e,o+.55,o,WHITE],['stop',s,0,o-.55,o+.55,WHITE,.12])}
for(let [a,b,c,d] of [[218,231,-3.4,-.8],[733,747,1.1,3.2],[827,845,-3,-1],[1008,1024,-2.8,-.9],[1833,1848,-3.7,-1.6],[1866,1878,4.4,6.4],[2108,2121,4.6,6.9],[2198,2212,-3.8,-1.4],[2709,2729,4.5,5.8],[3455,3470,-8.7,-6.3]])frame(a,b,c,d)
for(let [a,b,o] of [[1858,1890,4.2],[2099,2139,4.3],[2699,2743,4.2]])along(()=>o,a,b,WHITE) // the bays beside the road

// ---------------------------------------------------------------- where side streets and drives come in
const MOUTHS=[[L,96,143],[L,584,613],[R,643,673],[R,1041,1063],[L,1052,1066],[R,1171,1187],[R,1238,1256],[R,1810,1827],[L,1870,1892],[L,2101,2120],[R,2140,2176],[R,2626,2657],[L,2745,2834],[L,3030,3073],[L,3345,3378]]
// what lies behind the pavement between the houses: forecourts and drives, each as wide as in the picture
const FORE=[[L,165,198,TAR],[L,240,295,TAR],[L,313,327,TAR],[L,330,350,TAR],[L,350,361,BRICK],[L,380,392,TAR],[L,392,438,PALE],[L,458,473,BRICK],[L,480,504,PALE],[L,520,531,14],[L,552,557,BRICK],[L,627,643,TAR],[L,643,656,PALE],[L,658,668,BRICK],[L,674,678,PALE],[L,706,711,TAR],[L,727,732,TAR],[L,752,775,TAR],
 [R,288,300,TAR],[R,333,350,BRICK],[R,380,406,BRICK],[R,418,427,TAR],[R,440,456,TAR],[R,522,532,BRICK],[R,532,540,TAR],[R,690,705,TAR],[R,750,757,BRICK],[R,772,778,PALE],[R,778,784,TAR],[R,799,804,BRICK],[R,826,836,TAR],[R,847,854,TAR],[R,858,867,BRICK],[R,873,884,BRICK],[R,885,893,TAR],[R,921,937,TAR],[R,950,958,BRICK],[R,965,985,14],[R,1010,1026,GRAVEL],[R,1026,1034,TAR]]
const EDGE=8.4,wide=(side,a,b)=>max(...[a,(a+b)/2,b].map(s=>(side<0?LEFT:RIGHT)(s)))
const walks=[],pave=(side,a,b,w,layer)=>{for(let s=a;s<b-.5;){let t=min(b,s+14);walks.push([side,s,t,+(wide(side,s,t)+w).toFixed(2),layer]);s=t}},bare=(side,a,b)=>walks.push([side,a,b,0,GRASS])
pave(L,26,98,1.9,BRICK);pave(L,98,218,1.3,TAR);pave(L,218,231,2.6,BRICK);pave(L,231,760,1.3,TAR);bare(L,760,827);pave(L,827,845,1.8,BRICK);bare(L,845,1002);pave(L,1002,1052,2.4,BRICK);bare(L,1052,1300);pave(L,1300,1833,1.4,TAR);pave(L,1833,1849,2.4,BRICK);pave(L,1849,2197,1.4,TAR);pave(L,2197,2212,1.9,BRICK);pave(L,2212,3034,1.4,TAR)
pave(L,3034,3455,1.6,TAR);pave(L,3455,3470,2.2,BRICK);pave(L,3470,3900,2,TAR)
pave(R,26,1240,1.4,TAR);pave(R,1240,1312,1,TAR);bare(R,1312,3130);pave(R,3130,3246,1.15,TAR);bare(R,3246,3900)

Object.assign(st,{ease:5,keepWalls:true,mouths:MOUTHS,walks,paint,
 kerbs:Array.from({length:391},(_,i)=>[15+i*10,+LEFT(20+i*10).toFixed(2),+RIGHT(20+i*10).toFixed(2)]), // each change is over ten metres, so the line is the same as in the tables
 lanes:[[0,10,0],[60,8.6,0],[140,7.4,0],...Array.from({length:142},(_,i)=>150+i*20).map(s=>[s,7.4,+MID(s).toFixed(1)]),...Array.from({length:43},(_,i)=>3000+i*20).map(s=>[s,8,+(s<3040?.4:UP(s)).toFixed(1)]),[3862,8,.4],[3882,8,0]],
 rough:[...FORE.map(([side,a,b,layer])=>[side,a,b,EDGE,layer]),[L,26,3010,EDGE,GRASS],[L,3010,3900,10.4,GRASS],[R,26,3246,EDGE,GRASS],[R,3246,3370,10,GRASS],[R,3370,3900,EDGE,GRASS]],
 isles:[[2767,2817,-6.1,-4.2,TAR]]})
CITY.road(st)
CITY.campsBayDrive=st

// ---------------------------------------------------------------- beside it
const at=(s,d)=>st.place(s,d),out=(side,s,by)=>side*(st.kerb(s,side)+by)
const GREY=0x8f8b82,STEEL=0x6d716f
const LAMPS=[...Array.from({length:23},(_,i)=>[150+i*38,L,2.2]),...Array.from({length:21},(_,i)=>[1044+i*40,L,1.9]),...Array.from({length:50},(_,i)=>[1905+i*40,R,1.9])].filter(([s,side])=>!MOUTHS.some(m=>m[0]===side&&s>m[1]-3&&s<m[2]+3))
// a line of boxes that follows the ground: a wall of concrete panels, with a gap between them
// back: how far it turns off the road at both ends, into the slope behind it, which comes up to its top there
const wall=(side,a,b,by,h,t,col,back=0,type=13)=>{let n=ceil((b-a)/3),line=Array.from({length:n+1},(_,i)=>{let s=a+(b-a)*i/n;return at(s,out(side,s,by))});if(back)line=[at(a,out(side,a,by+back)),at(a,out(side,a,by+back/2)),...line,at(b,out(side,b,by+back/2)),at(b,out(side,b,by+back))]
 for(let i=0;i<line.length-1;i++){let s=a+i,p=line[i],q=line[i+1],x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,l=Math.hypot(q[0]-p[0],q[1]-p[1])
  let H=[i,i+1].map(k=>back?[.04,.55*h][min(k,line.length-1-k)]??h:h)
  parts.push([x,z,3,()=>{let u=(q[0]-p[0])/l,v=(q[1]-p[1])/l,N=[-v,u],g=[gnd(...p),gnd(...q)],c=C3(col).multiplyScalar(.9+.18*hash(s,a)),lift=k=>k?g[1]:g[0]
   let P=(k,o,y)=>{let w=k?q:p;return [w[0]+N[0]*o,lift(k)+y,w[1]+N[1]*o]}
   for(let k of [1,-1])CITY.stairs.face([P(0,k*t/2,-.5),P(1,k*t/2,-.5),P(1,k*t/2,H[1]),P(0,k*t/2,H[0])],[N[0]*k,0,N[1]*k],c,type,[[0,0],[l,0],[l,H[1]+.5],[0,H[0]+.5]]) // the wall under a bank
   CITY.stairs.face([P(0,-t/2,H[0]),P(1,-t/2,H[1]),P(1,t/2,H[1]),P(0,t/2,H[0])],[0,1,0],c,type,[[0,0],[l,0],[l,t],[0,t]])
   for(let k of [0,1]){let e=k?1:-1;CITY.stairs.face([P(k,-t/2,-.5),P(k,t/2,-.5),P(k,t/2,H[k]),P(k,-t/2,H[k])],[u*e,0,v*e],c,type,[[0,0],[t,0],[t,H[k]+.5],[0,H[k]+.5]])}
   furniture.push([...p,...q,t/2,false])}])}}
// posts with two rails, along the outer edge of the pavement
const railing=(side,a,b,by,h,col)=>{let n=ceil((b-a)/2.4),pts=Array.from({length:n+1},(_,i)=>{let s=a+(b-a)*i/n;return at(s,out(side,s,by))})
 pts.forEach((p,i)=>parts.push([...p,2,()=>{let q=pts[i+1],o=q||pts[i-1],l=Math.hypot(o[0]-p[0],o[1]-p[1]),u=(o[0]-p[0])/l,v=(o[1]-p[1])/l,t=store('rail',...p),c=C3(col);block(t,...p,gnd(...p)-.2,h+.2,.07,.07,-v,u,c,13)
  if(!q)return;let g=gnd(...p),e=gnd(...q);for(let y of [h-.04,h*.52])for(let k of [1,-1])for(let [w,n] of [[[[0,-.03],[0,.03]],[-v*k,0,u*k]]])CITY.stairs.face([[p[0]-v*k*.025,g+y+w[0][1],p[1]+u*k*.025],[q[0]-v*k*.025,e+y+w[0][1],q[1]+u*k*.025],[q[0]-v*k*.025,e+y+w[1][1],q[1]+u*k*.025],[p[0]-v*k*.025,g+y+w[1][1],p[1]+u*k*.025]],n,c,13,[[0,0],[l,0],[l,.06],[0,.06]])
  furniture.push([...p,...q,.06,false])}]))}
const parts=[]
wall(R,3136,3243,1.35,1.15,.28,GREY,5) // under the planted bank by Geneva Drive
wall(R,1992,2001,3,.9,.4,GREY,2);wall(R,2681,2695,2.4,.9,.4,GREY,2);wall(R,2793,2804,.9,.8,.5,0xd8d5cc)
railing(L,1002,1051.5,2.5,.95,0xe9e7e0);railing(L,1973,2000,1.6,1,STEEL);railing(L,2355,2381,1.6,1,STEEL);railing(L,3668,3732,2.15,1.05,STEEL);railing(L,3805,3828,2.15,1.05,STEEL);railing(L,3872,3899,2.15,1.05,STEEL)
// the kerbs by the way to the viewpoint, painted black and white
for(let [a,b] of [[3306,3343],[3380,3420]])for(let s=a,i=0;s<b;s+=1.1,i++){let p=at(s+.55,-st.kerb(s+.55,-1)-.09),r=st.turn(s+.55);parts.push([...p,1,()=>block(store('trim',...p),...p,gnd(...p)-.05,.21,1.09,.2,cos(r),-sin(r),C3(i%2?0xf0eee6:0x232323),13)])}

// Banks beside the road, steeper than the grid of heights can have them. Each: from, to, its profile as [d, height above the
// road, and out to where the ground is as high], colours, and what lies on it. The ground there counts as that high: CITY.shelves.
const BANKS=[
 {a:3138,b:3241,shift:s=>st.kerb(s,1)-6.2,top:table([[7.7,1.1],[10,3],[13,5.1],[16,6.5],[20,7.4],[26,8],[34,8.4]]),d:[7.7,10,13,16,20,26,34],col:()=>0x4f5a34,type:26,stones:true},
 {a:3636,b:3702,step:1.6,top:table([[9.2,.1],[10.4,2.6],[12,5.2],[14,6.6],[17,7.8],[21,9],[27,10.2]]),d:[9.2,9.6,10,10.5,11,11.6,12.3,13.2,14.4,17,21,27],col:(s,k)=>k<8+2*hash(s,3)?[0x857154,0x7b6648,0x8f7c5e,0x6f5f46][floor(hash(s,k)*4)]:0x5f6640,type:26,rough:.22}]
for(let b of BANKS){
 const n=ceil((b.b-b.a)/(b.step||3)),S=i=>b.a+(b.b-b.a)*i/n,m=b.d.length
 // it comes down to the ground at both ends
 const aside=b.shift||(()=>0),ease=s=>{let t=max(0,min(1,(s-b.a)/9,(b.b-s)/9));return t*t*(3-2*t)}
 const high=(s,d,x,z)=>{let g=townGnd(x,z),o=at(s,0),y=townGnd(...o)+b.top(d-aside(s));return y>g?g+(y-g)*ease(s):g}
 const ends=[S(0),S(n)].flatMap(s=>[b.d[0],b.d[m-1]].map(d=>at(s,d))),xs=ends.map(q=>q[0]),zs=ends.map(q=>q[1])
 ;(CITY.shelves??=[]).push([min(...xs)-4,max(...xs)+4,min(...zs)-4,max(...zs)+4,(x,z)=>{let [s,d]=st.along(x,z);return s>b.a&&s<b.b&&d-aside(s)>b.d[0]+.3&&d-aside(s)<b.d[m-1]?high(s,d,x,z):NaN}])
 const point=(i,k)=>{let s=S(i),d=aside(s)+b.d[k]+(b.rough&&k&&k<m-1?(hash(i*3.7,k+b.a)-.5)*2*b.rough:0),[x,z]=at(s,d);return [x,high(s,d,x,z)-(k===m-1?.1:k?0:.5),z]}
 for(let i=0;i<n;i++){let [x,z]=at(S(i+.5),(b.d[0]+b.d[m-1])/2);parts.push([x,z,16,()=>{
  for(let k=0;k<m-1;k++){let p=[point(i,k),point(i+1,k),point(i+1,k+1),point(i,k+1)],u=p[1].map((v,q)=>v-p[0][q]),v=p[3].map((w,q)=>w-p[0][q]),N=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]];if(N[1]<0)N=N.map(w=>-w);let l=Math.hypot(...N)||1;if(b.rough){let [d0,d1]=[b.d[k],b.d[k+1]],t=st.turn(S(i)),f=b.top(d1)-b.top(d0),e=d1-d0,h=Math.hypot(f,e);N=[cos(t)*f/h,e/h,-sin(t)*f/h].map((w,q)=>.65*w+.35*N[q]/l);l=Math.hypot(...N)}
   CITY.stairs.face(p,N.map(w=>w/l),C3(b.col(i,k)).multiplyScalar(.86+.28*hash(i,k*7+b.a)),b.type,p.map((q,j)=>[(i+(j===1||j===2))*(b.step||3),(k+(j>1))*2.4]))}
  // rows of round concrete baskets between the plants
  if(b.stones)for(let r=0;r<9;r++)for(let c=0;c<5;c++){let k=hash(i*5+c,r*9);if(k<.4)continue;let s=S(i)+(c+.3+.4*(r%2))*(S(1)-S(0))/5,d=8.12+aside(s)+r*.62,[u,w]=at(s,d),h=high(s,d,u,w),t=st.turn(s);if(s<b.a+3||s>b.b-3)continue
   block(store('trim',u,w),u,w,h-.2,.29,.44,.4,cos(t),-sin(t),C3([0x5d5b52,0x686459,0x54514a][floor(k*3)]),13)}
  if(b.rough&&i%2){let K=CITY.kit([0,0],[1,0],{sparse:1}),s=S(i)+hash(i,2);K.tufts(at(s,8.3),at(s+2,8.5),.1,.4+.5*hash(i,7),[0x5f6e35,0x7b7d43,0x4c5f33],1,i)} // bushes at its foot
  if(b.stones){let K=CITY.kit([0,0],[1,0],{sparse:1});for(let c=0;c<15;c++){let s=S(i)+3*hash(i*1.7,c*3.1+20),d=8.1+aside(s)+12*hash(c*2.3,i*1.9+4);if(s>b.a+3&&s<b.b-3){let p=at(s,d),q=at(s+1.4,d);K.tufts(p,q,high(s,d,...p)-townGnd(...p)+.1,.35+.55*hash(c*1.3,i*2.1),[0x5f6e35,0x7b7d43,0x4c5f33,0x8f8a55],.7,c)}}}}])}}

// the green boards before Geneva Drive, for who drives up, with their chevrons
const BOARDS=[[3034,9.4,3.6,2.5,[['M62',.36,.16],['Table Mountain  ↑',.62,.3],['Cape Town  ↑',.62,.3]]],[3052,9.8,4.4,2.6,[['M62   Cape Town  ↑',.7,.3],['Geneva Dr',.44,.2],['←  Camps Bay',.66,.3]]]]
for(let [s,d,w,h,rows] of BOARDS){let p=at(s,d);parts.push([...p,4,()=>{let M=CITY.mason,r=st.turn(s),f=M.grid(...p,cos(r),-sin(r)),g=gnd(...p);M.level(g)
  if(f.uz*0+f.at(0,1)[0]*sin(r)+f.at(0,1)[1]*cos(r)<p[0]*sin(r)+p[1]*cos(r))f=M.grid(...p,-cos(r),sin(r))
  for(let a of [-w*.32,w*.32]){M.box_('trim',f,a,.12,-.6,.12,h+2.2,.12,0x8b9092);let q=f.at(a,.12);furniture.push([...q,...q,.1,false])}
  M.box_('trim',f,0,0,1.5,w,h,.06,0x14603c);M.box_('trim',f,0,.03,1.44,w+.12,h+.12,.06,0xeef0ec)
  let y=1.5+h-.3,step=(h-.35)/rows.length;rows.forEach(([t,k,size],i)=>M.words(t,f,0,y-step*(i+.35),min(w*.94,w*k*1.45),size*1.9,'#f4f4f0'))}])}

const PALMS=[[298,5.6],[551,-6.2],[992,6.4],[998,6.8],[1003,6.4],[1009,6.4],[2352,-7.4],[2625,-9.4],[2690,8.6]]
const PINES=[[2972,-9.6,9],[3014,-10.4,11],[3022,-12.5,9],[2528,-8,12],[2540,-8.6,11],[2553,-8,12],[1730,-9,11],[1743,-8.4,12],[1520,9,10],[1548,9.4,11],[1410,9.6,10],[3408,8.8,9]]
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='camps'||data.campsBayDrive)return
 let x0=i*500,z0=j*500,mine=q=>q[0]>=x0&&q[0]<x0+500&&q[1]>=z0&&q[1]<z0+500;if(st.box[0]>x0+500||st.box[2]<x0||st.box[1]>z0+500||st.box[3]<z0)return
 data.campsBayDrive=true
 st.lay(data,i,j)
 let beside=(x,z,far)=>{if(!st.near(x,z))return null;let [s,d]=st.along(x,z);return s>st.from&&s<st.to&&abs(d)<far?[s,d]:null}
 data.lamps=(data.lamps||[]).filter(r=>!beside(r[0],r[1],st.kerb(st.along(r[0],r[1])[0],1)+3.6))
 for(let [s,side,by] of LAMPS){let q=at(s,out(side,s,by));if(mine(q))data.lamps.push([...q,st.turn(s)+side*PI/2,8.8,2.2,1.3])}
 data.trees=(data.trees||[]).flatMap(r=>{let b=beside(r[0],r[1],14);if(!b)return [r];let [s,d]=b,k=st.kerb(s,d),least=k+(d<0||s<1312||s>3130&&s<3246?2.9:1.7);return abs(d)<k?[]:abs(d)<least?[[...at(s,Math.sign(d)*(least+.4*hash(s,d))),...r.slice(2)]]:[r]})
 for(let [s,d] of PALMS){let q=at(s,d);if(mine(q))data.trees.push([...q,1,7.5+3*hash(s,d)])}
 for(let [s,d,h] of PINES){let q=at(s,d);if(mine(q))data.trees.push([...q,CITY.kinds?.PINE??0,h,h*1.05])}
 data.local=[...(data.local||[]),...parts.filter(mine)]})
}}
