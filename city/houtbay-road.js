'use strict';
// Main Road in Hout Bay from the circle to the hotel: what is painted on it, black and white kerbs, lamps, road signs, low walls
// with plants, sunshades and parked cars. Measured by eye on aerial pictures and on Street View of October 2026, looked at only.
// The car parks, islands and forecourts themselves come from tools/houtbay_ground.py.
{
const {grid,at3,face,ahead,box_,words,level,turned}=CITY.mason,{stands,umbrella}=CITY.houtKit
const K=CITY.kit([0,0],[1,0]),near=(x,z,X,Z,r)=>hypot(x-X,z-Z)<r
const WHITE=0,YELLOW9=1,RED9=2 // as in PAINTS in city/city.js

// ---------------------------------------------------------------- lines
const PAINT9=[] // [x, z, heading, length, width, colour]
const stroke=(a,b,w,c)=>PAINT9.push([(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[0]-a[0],b[1]-a[1]),hypot(b[0]-a[0],b[1]-a[1]),w,c])
const line=(c,w,...p)=>p.slice(1).forEach((q,i)=>stroke(p[i],q,w,c))
// a broken line: so many metres of paint, then a gap
function broken(c,w,on,off,...p){
 let s=0;for(let i=1;i<p.length;i++){let [a,b]=[p[i-1],p[i]],l=hypot(b[0]-a[0],b[1]-a[1]),at=t=>[a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l]
  for(let k=Math.floor(s/(on+off));k*(on+off)<s+l;k++){let u=Math.max(0,k*(on+off)-s),v=Math.min(l,k*(on+off)+on-s);if(v-u>.05)stroke(at(u),at(v),w,c)}s+=l}}
// a line moved to its right (or to its left, with a negative d)
const beside=(p,d)=>p.map((q,i)=>{let a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return [q[0]-(b[1]-a[1])/l*d,q[1]+(b[0]-a[0])/l*d]})
// an arrow and a give-way triangle for traffic that heads along r
const along=(x,z,r)=>(o,s)=>[x+s*sin(r)-o*cos(r),z+s*cos(r)+o*sin(r)] // o to the right, s forwards
function arrow(x,z,r,turn=0,c=YELLOW9){
 let at=along(x,z,r),tip=turn?at(turn*1.05,.75):at(0,1.35)
 if(turn){line(c,.17,at(0,-1.3),at(0,.15),at(turn*.75,.72));line(c,.2,at(turn*.5,1.15),tip,at(turn*.45,.3))}
 else{line(c,.17,at(0,-1.3),at(0,1.1));line(c,.2,at(-.38,.5),tip,at(.38,.5))}}
const yields=(x,z,r)=>{let at=along(x,z,r);line(WHITE,.13,at(0,-1.25),at(.45,1.15),at(-.45,1.15),at(0,-1.25))}
const zebra=(a,b,n,long)=>{let r=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);for(let i=0;i<n;i++){let t=(i+.5)/n;PAINT9.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,r,long,.5,WHITE])}}
// slanting strokes between two lines
const hatch=(a,b,c,d,n,colour=YELLOW9,w=.26)=>{for(let i=0;i<n;i++){let t=(i+.5)/n,m=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];line(colour,w,m(a,b,Math.max(0,t-.22)),m(c,d,Math.min(1,t+.22)))}}

// the circle, clockwise from the north
line(WHITE,.13,[-2366.6,13926],[-2367.4,13929.8],[-2370.1,13942.7]);line(WHITE,.13,[-2366.1,13926],[-2364.9,13934.7],[-2362.5,13942.3]);line(YELLOW9,.13,[-2370.1,13942.7],[-2366.3,13942.1],[-2362.5,13942.3])
hatch([-2367.2,13929.2],[-2367.6,13932.2],[-2365.7,13929.2],[-2365.3,13932.2],3);broken(WHITE,.27,.6,.4,[-2362.3,13942.5],[-2357.6,13944.2])
line(WHITE,.13,[-2349.3,13955.6],[-2344.5,13957.1],[-2339.3,13957.7]);line(WHITE,.13,[-2349.1,13961.2],[-2344.6,13959.5],[-2339.3,13959]);line(WHITE,.13,[-2349.3,13955.6],[-2349.1,13961.2])
hatch([-2349.1,13956.2],[-2349,13960.6],[-2348.2,13956.2],[-2348.2,13960.4],3);hatch([-2341.4,13957.7],[-2339.4,13957.9],[-2341.4,13958.8],[-2339.4,13958.9],2)
for(let x of [-2339.1,-2336.1])broken(WHITE,.13,.9,.6,[x,13953.4],[x+.7,13965.6]);line(WHITE,.13,[-2336,13957.8],[-2330,13958.6],[-2318,13961]);line(WHITE,.13,[-2336,13958.8],[-2330,13959.2],[-2318,13961.4])
broken(WHITE,.27,.6,.35,[-2348.9,13961.6],[-2349.2,13968.3]);line(WHITE,.13,[-2348.7,13964.9],[-2344,13962.9],[-2339.5,13962.2])
yields(-2346.6,13963.1,-1.5);yields(-2346.6,13966.1,-1.4);arrow(-2342.2,13961,-1.5);arrow(-2342.4,13964.3,-1.45,-1)
line(YELLOW9,.13,[-2366.2,13975.8],[-2361.6,13975.5]);line(WHITE,.13,[-2366.2,13975.8],[-2366.2,13977.6]);line(WHITE,.13,[-2361.6,13975.5],[-2361.4,13981.6],[-2362.6,13985.6]);hatch([-2365.9,13975.9],[-2362.2,13975.7],[-2365.9,13977],[-2362.2,13977],4);broken(WHITE,.27,.6,.4,[-2366.4,13976.4],[-2373.6,13975.6])
broken(WHITE,.27,.6,.35,[-2382.2,13943.6],[-2383.3,13951.2]);line(WHITE,.13,[-2391.4,13948.3],[-2383,13948.3]);line(WHITE,.13,[-2400,13951.2],[-2380.7,13951.4]);line(YELLOW9,.13,[-2380.7,13951.4],[-2381.8,13956.5],[-2382.5,13961.4]);line(WHITE,.13,[-2382.5,13961.4],[-2395,13956.8],[-2404,13953.4])
yields(-2385.3,13946.6,1.57);yields(-2385.6,13949.8,1.57);arrow(-2388.8,13946.6,1.57,1);arrow(-2389,13949.8,1.57)
// from the circle to Mainstream: one lane north, and two south, for shoppers and for the beach
line(WHITE,.13,[-2363,13986],[-2364,13998],[-2364.6,14012],[-2364.7,14034],[-2365.4,14047],[-2364.9,14053]);line(YELLOW9,.13,[-2353.9,13990],[-2353,14012],[-2352.8,14034],[-2353.6,14052]);arrow(-2363.2,14046.6,-.05,1);arrow(-2358.1,14046.6,-.07);yields(-2363.2,14051.1,-.05);yields(-2358.7,14051.1,-.07)
broken(WHITE,.25,.6,.4,[-2364.8,14053.6],[-2354.4,14054]);zebra([-2371.6,14058.4],[-2362.4,14057.8],8,3.2);zebra([-2361.2,14057.8],[-2354.2,14057.4],6,3.2)
line(WHITE,.13,[-2363.3,14069],[-2366,14082],[-2369,14093.6],[-2370.2,14097],[-2370.8,14104.3])
// the car park of the Woodcutters Arms, and the cars beside the road after it
broken(WHITE,.13,1.4,1,[-2380.5,14101.2],[-2375.3,14097.8]);arrow(-2378.6,14103,2.25,0,WHITE);arrow(-2380.1,14118,PI)
for(let i=0;i<6;i++){let z=14104.9+3.66*i,x=-2384.8-.08*i;line(WHITE,.1,[x,z],[x+2.7,z+3.3]);line(WHITE,.1,[x-1.9,z+1.3],[x,z]);line(WHITE,.1,[x-1.9,z+1.3],[x-.1,z+3.6])}
for(let [a,b] of [[[-2379.4,14151.2],[-2377.3,14151]],[[-2378.4,14157.8],[-2376.2,14157.6]],[[-2376.9,14164],[-2374.6,14163.6]],[[-2375,14170.3],[-2372.9,14169.6]],[[-2373.3,14176],[-2371.2,14175.2]]])line(WHITE,.1,a,b)
// the filling station: white bricks at both ways in, and bays
for(let [a,b] of [[[-2296.1,14275.9],[-2288.3,14284.1]],[[-2270.4,14300],[-2266,14304.1]]])broken(WHITE,.36,.2,.25,a,b)
for(let z of [14309.8,14312.2,14314.8,14317.6,14320.3])line(WHITE,.1,[-2265.3,z],[-2259.6,z]);for(let [a,b] of [[[-2300.6,14286.1],[-2298.4,14284.1]],[[-2299.4,14288.3],[-2296.9,14286]],[[-2297,14289.6],[-2295.1,14287.9]],[[-2294,14292.3],[-2292.1,14290.7]]])line(WHITE,.1,a,b)
// where Beach Crescent comes out, as wide as it is there
line(WHITE,.3,[-2239.7,14319],[-2245.4,14314.4]);line(WHITE,.13,[-2237.4,14320.9],[-2240,14323.5],[-2243,14325.6],[-2246,14327.1]);broken(WHITE,.1,1.6,2.6,[-2249.5,14328],[-2300,14334.4])
// people cross by the beach shops, and motorbikes stand behind the yellow lines
zebra([-2210.4,14343.6],[-2202.6,14336.4],9,3);broken(WHITE,.25,.6,.4,[-2207.3,14345.6],[-2204.6,14343.1]);broken(WHITE,.25,.6,.4,[-2208.3,14337],[-2205.3,14334.3])
line(YELLOW9,.13,[-2213.6,14341.4],[-2212.2,14342.8],[-2213.2,14343.8],[-2208.6,14348.2],[-2206.6,14349.8]);hatch([-2212.2,14342.8],[-2206.9,14348.4],[-2213,14343.6],[-2207.9,14348.6],7);hatch([-2186.2,14372.4],[-2183.8,14375],[-2184.8,14371.4],[-2182.6,14373.8],4)
broken(WHITE,.1,1.5,1.6,[-2194.6,14371],[-2178.4,14389]);for(let [x,z] of [[-2194.5,14371],[-2190.5,14375.4],[-2186.6,14379.6],[-2183,14383.8]])line(WHITE,.1,[x,z],[x+1.5,z-1.4])
// the way to the beach, and the bays between the road and the hotel
line(WHITE,.13,[-2163.3,14483.1],[-2152.8,14488.6]);broken(WHITE,.27,.9,.5,[-2152.7,14488.6],[-2150.4,14483.9]);arrow(-2173.1,14495.2,-.2);line(YELLOW9,.13,[-2175.8,14507.2],[-2176.2,14508.6])
for(let i=0;i<4;i++)line(WHITE,.1,[-2141.2-1.45*i,14491.6+2.75*i],[-2138.4-1.45*i,14493.6+2.75*i]);for(let i=0;i<10;i++){let t=i/9;line(WHITE,.1,[-2151.6-8.9*t,14509.6+17.8*t],[-2148.2-9.2*t,14512.4+17.6*t])}
for(let i=0;i<5;i++)line(WHITE,.1,[-2163.2-.62*i,14533.4+1.05*i],[-2161.6-.62*i,14534.3+1.05*i]);for(let o of [0,.32])line(YELLOW9,.1,...beside([[-2155.4,14495.2],[-2156.5,14499.4],[-2158.8,14503.7],[-2161.2,14507.4],[-2164.5,14514.5],[-2167.8,14521.1],[-2170.2,14525.6],[-2173.4,14532.6],[-2176.2,14538.6],[-2178.9,14544.2],[-2182.6,14552.7],[-2186.4,14561.2],[-2188.7,14568.3],[-2190.6,14574.9],[-2193.4,14586.7]],-o))
const HILL=[[-2148.6,14492.2],[-2153.2,14501.8],[-2160.8,14517.1],[-2168.8,14533.4],[-2173.1,14541.2],[-2180.3,14557.4],[-2187.6,14577.5],[-2191.5,14592]]
broken(WHITE,.13,3,6.1,...HILL)
// The middle of the road follows the street on the map: double as far as the house with iron lace, broken to the crossing by the
// beach shops, whole through the bend, and broken again up the hill
let laid=false,road=[]
function centre(){
 if(laid)return;laid=true
 road=CITY.areas.find(a=>a.name==='houtbay').R.find(r=>r[0]==='Main Road'&&[[-2370.6,14103],[-2147.7,14490.5]].every(([x,z])=>r[2].some(q=>near(...q,x,z,3))))?.[2]||[];if(!road.length)return
 let part=(z0,z1)=>{let p=[];for(let i=1;i<road.length;i++){let [[x,z],[u,v]]=[road[i-1],road[i]],at=k=>{let t=(k-z)/(v-z);return [x+(u-x)*t,k]};if(v<=z0||z>=z1)continue;if(!p.length)p.push(z<z0?at(z0):[x,z]);p.push(v>z1?at(z1):[u,v])}return p}
 if(road[0][1]>road.at(-1)[1])road=[...road].reverse()
 for(let d of [-.17,.17])line(WHITE,.11,...beside(part(14105,14245),d));broken(WHITE,.13,1.9,2.6,...part(14246,14333));line(WHITE,.13,...part(14344.6,14351.6));broken(WHITE,.13,1.8,2.8,...part(14354,14388))
 line(WHITE,.13,...part(14388,14430));broken(WHITE,.13,3,6.1,...part(14434,14484));line(WHITE,.11,...beside(part(14197,14248),-4.6))}

// ---------------------------------------------------------------- black and white kerbs
// in these places [x, z, radius] the kerbs of the map are painted, a metre of each
const STRIPED=[[-2365.7,13958.2,34],[-2362,14055,15.5],[-2377.5,14117.5,16.5],[-2163,14497,14.5]],inStripes=(x,z)=>STRIPED.some(q=>near(x,z,...q))
const PLAIN9=[[-2389,14108,9],[-2372,14069,7]] // but not these: the fronts of the shops and the mouth of Mainstream
function stripes(list){for(let [x,z,r,l,dark] of list){level(gnd(x,z));box_('trim',grid(x,z,sin(r),cos(r)),0,0,-.12,l+.01,.235,.25,dark?0x24262a:0xf0efea)}}
function striped(path){ // gives back pieces for data.local, some 14 m of kerb in each
 let out=[],list=[],s=0,flush=()=>{if(list.length){let [x,z]=list[list.length>>1];let l=list;out.push([x,z,9,()=>stripes(l)]);list=[]}}
 for(let i=1;i<path.length;i++){let [[a,b],[c,d]]=[path[i-1],path[i]],l=hypot(c-a,d-b),n=Math.max(1,Math.round(l)),r=Math.atan2(c-a,d-b)
  for(let k=0;k<n;k++){let t=(k+.5)/n,x=a+(c-a)*t,z=b+(d-b)*t;if(l<.3||!inStripes(x,z)||PLAIN9.some(q=>near(x,z,...q))){flush();continue}list.push([x,z,r,l/n,(s++)%2===1]);if(list.length>13)flush()}}
 flush();return out}

// ---------------------------------------------------------------- lamps: [x, z, and a point their arm reaches towards]
const LAMPS=[[-2378.3,13940,-2368,13946],[-2376.3,13975,-2368,13968],[-2348.9,14045.4,-2357,14045],[-2377.4,14117.4,-2371,14117.4],[-2379.9,14146.3,-2372,14146],[-2376.4,14173.2,-2367,14170],[-2334.9,14235.8,-2325,14233],[-2309.5,14258,-2302,14251],[-2280.6,14283,-2273,14277],[-2252.7,14308,-2246,14300],[-2220.2,14338,-2213,14331],[-2193.5,14367,-2186,14361],[-2158,14403.4,-2150,14400],[-2147.4,14436,-2138,14434],[-2145.8,14472.6,-2138,14470],[-2162.8,14508.2,-2155,14505],[-2180.8,14543.5,-2173,14541],[-2194.6,14581.4,-2188,14579]]

// ---------------------------------------------------------------- signs
const GREY9=0x8c9194,disc=(f,b,s,y,r,colour,n=16)=>face('trim',Array.from({length:n},(_,i)=>at3(f,r*cos(i*2*PI/n),b,y+r*sin(i*2*PI/n))),ahead(f,s),colour)
const tri=(f,b,s,y,w,h,colour)=>face('trim',[at3(f,-w/2,b,y+h),at3(f,w/2,b,y+h),at3(f,0,b,y)],ahead(f,s),colour)
// a post for traffic that heads along r: f looks back at it
function post(x,z,r,fn,high=2.6){let f=grid(x,z,-cos(r),sin(r));level(gnd(x,z));box_('trim',f,0,.05,-.3,.07,high+.3,.07,GREY9);stands(f,0,.05,.06);fn(f)}
const giveWay=f=>{tri(f,0,-1,1.72,.95,.84,0xb8251f);tri(f,-.012,-1,1.86,.6,.53,0xf4f2ec);tri(f,.012,1,1.72,.95,.84,GREY9)}
const keepLeft=f=>{disc(f,0,-1,1.25,.32,0xf2f1ec);disc(f,-.01,-1,1.25,.29,0x1f4f9c);disc(f,.012,1,1.25,.32,GREY9);let P=(a,y)=>at3(f,a,-.02,1.25+y),E=ahead(f,-1),w=0xf4f3ee // the arrow points down to the left
 face('trim',[P(.15,.19),P(.19,.15),P(-.07,-.11),P(-.11,-.07)],E,w);face('trim',[P(-.18,-.18),P(-.18,.04),P(.04,-.18)],E,w)}
const noTurn=f=>{disc(f,0,-1,2.1,.36,0xb8251f);disc(f,-.01,-1,2.1,.28,0xf4f2ec);disc(f,.012,1,2.1,.36,GREY9);let P=(a,y)=>at3(f,a,-.02,2.1+y),E=ahead(f,-1),k=0x17191a
 face('trim',[P(-.1,-.18),P(-.03,-.18),P(-.03,.06),P(-.1,.06)],E,k);face('trim',[P(-.1,0),P(-.1,.07),P(.06,.07),P(.06,0)],E,k);face('trim',[P(.05,-.05),P(.17,.035),P(.05,.12)],E,k);let Q=(a,y)=>at3(f,a,-.03,2.1+y);face('trim',[Q(-.23,.17),Q(-.17,.23),Q(.23,-.17),Q(.17,-.23)],E,0xb8251f)}
const SIGNS=[[-2375,13941.6,0,giveWay],[-2358,13939,-.25,giveWay],[-2367.4,13934.2,-.2,keepLeft,1.6],[-2384.6,13942.4,1.57,giveWay],[-2384.4,13957,1.9,keepLeft,1.6],[-2347.6,13968.9,-1.4,giveWay],[-2342.3,13958.3,-1.5,keepLeft,1.6],[-2374.6,13977.6,PI,giveWay],[-2362.6,13983,PI,keepLeft,1.6],[-2361.3,14043.4,0,f=>{noTurn(f);keepLeft(f)}],[-2362.4,14066.6,PI,keepLeft,1.6],[-2377,14104,PI-.1,keepLeft,1.6],[-2149.6,14482.4,1.1,giveWay]]

// ---------------------------------------------------------------- low walls with plants, hedges and sunshades
const LOCAL=[],LILY=0xeceae4,put=(x,z,r,fn)=>LOCAL.push([x,z,r,fn])
const wall=(a,b,h=.45,t=.24,col=LILY)=>{let n=Math.max(1,Math.ceil(K.span(a,b)/3));for(let i=0;i<n;i++){let p=K.mix(a,b,i/n),q=K.mix(a,b,(i+1)/n);K.strip(p,q,-.4,h,t,C3(col),8,{ends:true});solid(...p,...q,t/2,true)}}
const run=(p,fn)=>p.slice(1).forEach((q,i)=>put((q[0]+p[i][0])/2,(q[1]+p[i][1])/2,K.span(p[i],q)/2+2,()=>fn(p[i],q)))
const LEAF=[0xd9ec92,0xbfd87e,0xe6f0a4,0xacc874],bed=(a,b,o,size=.8)=>{let l=K.span(a,b),n=[(b[1]-a[1])/l*o,-(b[0]-a[0])/l*o];K.tufts([a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],.05,size,LEAF,.9)}
// before the cycle shop, and round the beds before the two gables
run([[-2386.9,14131.9],[-2384.9,14135.1],[-2382.9,14138],[-2382.3,14141],[-2381.5,14150],[-2380.4,14157]],(a,b)=>{wall(a,b,.4,.3);bed(a,b,-.05,.5)})
run([[-2383,14159.7],[-2380.2,14159],[-2378.1,14168.3],[-2381,14169.1]],(a,b)=>wall(a,b));run([[-2380.4,14171.4],[-2377.4,14170.8],[-2374.9,14178.6],[-2378.8,14179.5]],(a,b)=>wall(a,b))
put(-2380.4,14164,7,()=>{bed([-2381,14160.6],[-2379,14168],0,1);bed([-2382,14161.6],[-2380.2,14168.4],0,.9)});put(-2377.6,14175,6,()=>{bed([-2378.4,14172],[-2376.2,14178],0,1);bed([-2379.4,14172.4],[-2377.6,14178.6],0,.9)})
run([[-2389.4,14185.4],[-2378.6,14180.5]],(a,b)=>wall(a,b,.75,.35));put(-2384,14181,8,()=>{let f=grid(-2384.8,14180.6,.92,-.4);level(gnd(-2384.8,14180.6)+.03);for(let a of [-3.4,-.4,3.6]){umbrella(f,a,0,0,0xb8392e);let [x,z]=f.at(a,.1);turned('trim',x,z,[[.45,.68],[.45,.74],[0,.74]],8,0x6a4a34);for(let s of [-.8,.8])box_('trim',f,a+s,.1,0,.42,.45,.42,0x5a4030)}})
// the filling station's garden
put(-2300.5,14273,7,()=>{let f=grid(-2300.8,14273,.72,.69);level(gnd(-2300.8,14273)+.03);for(let a of [-3.6,-1.2,1.1,3.6]){umbrella(f,a,.2,0,0xc4412f);let [x,z]=f.at(a,.3);turned('trim',x,z,[[.42,.68],[.42,.74],[0,.74]],8,0x8a8c8a)}})
run([[-2286,14283.6],[-2280.4,14281.6],[-2272.6,14290.4]],(a,b)=>{bed(a,b,-.9,.9);bed(a,b,-1.9,.8)})
for(let [x,z,c] of [[-2289.4,14283.4,0x6a3f98],[-2277.4,14293.6,0x6a3f98],[-2264.4,14303.4,0xe07a22]])put(x,z,3,()=>{let f=grid(x,z,.757,.653);level(gnd(x,z));box_('trim',f,0,0,-.3,.05,3.9,.05,0xd8dadb);stands(f,0,0,.06);for(let s of [-1,1])face('trim',[at3(f,.03,s*.012,.7),at3(f,.75,s*.012,.95),at3(f,.85,s*.012,2.8),at3(f,.03,s*.012,3.55)],ahead(f,s),c)})
put(-2256.2,14314.9,4,()=>{let f=grid(-2256.2,14314.9,.17,.985);level(gnd(-2256.2,14314.9)+.02);box_('trim',f,0,0,-.2,3.2,.3,2.4,0xc9c7be);box_('trim',f,0,0,.1,2.1,1.35,1.25,0xe9ece9);box_('trim',f,0,0,1.45,2.25,.08,1.4,0x3f6fa3);stands(f,-.6,0,.6,.6,0)})
// the coffee shop: a deck with orange umbrellas and square grey sunshades
put(-2134.5,14403,11,()=>{let f=grid(-2135,14404.2,.649,.761);level(gnd(-2137,14402)+.02);for(let [x,z] of [[-2139.6,14396.3],[-2136.8,14400.2]]){let [a,b]=f.back(x,z);umbrella(f,a,b,0,0xd9822b)}
 for(let [x,z] of [[-2133.5,14404.5],[-2131.1,14403.7],[-2132.2,14406.5],[-2129.7,14405.6],[-2130.5,14408.6],[-2128.2,14407.5],[-2128.9,14410.4]]){let [a,b]=f.back(x,z);umbrella(f,a,b,.1,0xa9b1b4)}})
// hedges by the lane under the plane trees and before the hotel
run([[-2147.3,14397],[-2142.6,14393]],(a,b)=>K.stretch(a,b,'hedge',{h:1.1,t:1.5}));run([[-2173.6,14553.6],[-2177.3,14563.4]],(a,b)=>K.stretch(a,b,'hedge',{h:.95,t:1.3}));run([[-2177.9,14564.6],[-2180.2,14570.4]],(a,b)=>{wall(a,b,.4,.3);bed(a,b,-.4,.7)})
// along the park: white bollards, benches and a bin
for(let i=0;i<13;i++){let z=13990+4.1*i,x=-2350.8-(z>14030?(z-14030)*.02:0);put(x,z,1,()=>{level(gnd(x,z));let f=grid(x,z,1,0);box_('trim',f,0,0,-.3,.16,.92,.16,0xecebe5);stands(f,0,0,.1)})}

// ---------------------------------------------------------------- parked cars: [x, z, and the way they point]
const CARS=[[-2383.8,14103.9,.6,.8],[-2383.8,14111.1,.6,.8],[-2384.4,14118.6,.6,.8],[-2384.9,14126.2,.6,.8],[-2378.5,14147.6,.06,1],[-2375.3,14167,.25,.97],[-2373.3,14173,.3,.95],[-2380.6,14186.6,.94,-.35],[-2379.4,14189,.94,-.35],[-2378.9,14191.6,.94,-.3],[-2378.2,14194,.94,-.3],[-2377.3,14196.6,.94,-.3],[-2335.6,14231.5,.68,.73],
 [-2210,14354.7,.84,-.55],[-2200.6,14364.2,.62,.78],[-2207.6,14364.5,.5,.87],[-2181.5,14395.4,.66,.75],[-2174.9,14346.6,.1,1],[-2172.3,14348.4,0,1],[-2165.3,14356.9,.3,.95],[-2160.1,14361.4,.4,.9],[-2157.9,14365.4,.7,.7],[-2155.1,14367.6,.7,.7],[-2152.6,14370.4,.7,.7],
 [-2125,14454.7,1,0],[-2125,14457.4,1,0],[-2125.9,14464,1,.08],[-2126.2,14466.6,1,.08],[-2127.4,14473.4,.97,.25],[-2130.9,14477.2,.78,-.62],[-2127.9,14478.6,.78,-.62],[-2126.1,14480.6,.78,-.62],[-2122.9,14481.4,.8,-.6],
 [-2147.9,14439.2,1,0],[-2147.4,14441.7,1,0],[-2147.4,14444.6,1,.05],[-2146.2,14452.1,1,.05],[-2147,14457.4,1,-.1],[-2147.7,14460.7,1,.1],[-2149,14463.6,.96,.25],[-2152.6,14467.6,.55,.83],[-2154.7,14469.3,.45,.9],[-2157.2,14470.6,.25,.97],[-2160.1,14471.4,.15,1],[-2162.9,14471.6,-.15,1],[-2165.2,14471.2,-.2,1],[-2167.8,14470.9,.05,1],[-2157.9,14455.2,.6,.8],[-2159.9,14457,.65,.76],
 [-2149.6,14512.7,.62,.78],[-2151.6,14514.6,.7,.7],[-2152.7,14517,.7,.7],[-2154.2,14518.6,.72,.7],[-2155.3,14521.4,.7,.72],[-2157.7,14525.8,.68,.73],[-2159.6,14527.6,.72,.7],[-2162,14533.2,.5,-.87],
 [-2407.5,14062.6,.05,1],[-2404.9,14062.4,0,1],[-2402.3,14062.4,0,1],[-2399.6,14062.6,0,1],[-2392.8,14060.6,0,1],[-2394,14073.6,.1,1],[-2397.2,14073.6,0,1]]
// motorbikes, leaning on their stands: two wheels, an engine, a tank and handlebars
function motorbike(x,z,r,colour){
 let f=grid(x,z,sin(r),cos(r));level(gnd(x,z)+.02);for(let a of [-.68,.68])for(let [w,h,y] of [[.62,.3,.16],[.4,.6,.01]])box_('trim',f,a,0,y,w,h,.11,0x1b1c1e)
 box_('trim',f,0,0,.28,.55,.36,.3,0x6f7478);box_('trim',f,.12,0,.66,.55,.24,.3,colour);box_('trim',f,-.42,0,.7,.75,.12,.26,0x1f2022);box_('trim',f,.55,0,.62,.08,.45,.08,0x7d8286);box_('trim',f,.48,0,1.05,.06,.05,.72,0x1f2022);stands(f,-.6,0,.22,.6,0)}
const BIKES=[[-2213.4,14345.8],[-2212.2,14347],[-2211,14348.3],[-2209.8,14349.6],[-2208.7,14350.9]]
BIKES.forEach(([x,z],i)=>put(x,z,2,()=>motorbike(x,z,2.3+.1*(i%3-1),[0x9c2a22,0x24262a,0x2f4f86,0xd9d7d0,0x24262a][i])))

// ---------------------------------------------------------------- into the squares of the map
const DROP=[[-2365.7,13958.2,52]] // the rule's lines go: round the circle, along Main Road and up the hill as far as these lines run
const off=(x,z,p,r)=>p.some((q,i)=>{if(!i)return false;let [a,b]=p[i-1],l=(q[0]-a)**2+(q[1]-b)**2||1,t=Math.max(0,Math.min(1,((x-a)*(q[0]-a)+(z-b)*(q[1]-b))/l));return hypot(a+t*(q[0]-a)-x,b+t*(q[1]-b)-z)<r})
const ours=(x,z)=>DROP.some(q=>near(x,z,...q))||x>-2374&&x<-2350&&z>13950&&z<14108||off(x,z,road,8)||off(x,z,HILL,8)
let calm=false
CITY.local.push((area,i,j,data)=>{
 if(area!=='houtbay'||i!==-5||j<27||j>29)return
 centre()
 // on the circle and at the way to the beach one gives way, nobody stops
 if(!calm){calm=true;for(let q of CITY.stops())if(q.stop&&(near(q.x,q.z,-2365.7,13958.2,26)||near(q.x,q.z,-2154,14488,9)))q.stop=false}
 let mine=(x,z)=>Math.floor(x/500)===i&&Math.floor(z/500)===j
 data.marks=[...(data.marks||[]).filter(m=>!ours(m[0],m[1])),...PAINT9.filter(m=>mine(m[0],m[1])).map(m=>[...m,1])] // the 1 says that a line was drawn by hand, see city/lanes.js
 data.lamps=(data.lamps||[]).filter(l=>!ours(l[0],l[1])&&!LAMPS.some(q=>near(l[0],l[1],q[0],q[1],14)));for(let [x,z,X,Z] of LAMPS)if(mine(x,z))data.lamps.push([x,z,Math.atan2(X-x,Z-z)])
 data.cars=(data.cars||[]).filter(c=>!ours(c[0],c[1]));for(let [x,z,a,b] of CARS)if(mine(x,z))data.cars.push([x,z,Math.atan2(a,b),true])
 for(let path of data.curbs||[])for(let q of striped(path))(data.local??=[]).push(q)
 for(let q of LOCAL)if(mine(q[0],q[1]))(data.local??=[]).push(q)
 for(let [x,z,r,fn,high] of SIGNS)if(mine(x,z))(data.local??=[]).push([x,z,1.5,()=>post(x,z,r,fn,high)])})
}
