'use strict' // keeps the names of the functions below out of the game's own
// Stegmann Road in Claremont, from Main Road to Claremont Boulevard and from the railway to Palmyra Road, with Central Street where it
// runs under the parkade: kerbs, paving, paint, parked cars, bus shelters, fences, trees, the park and the burial ground. Read off Street
// View of August 2025 and October 2026 by eye, the kerbs also off aerial pictures. The pictures were only looked at. The buildings are in
// city/stegmann-houses.js and city/stegmann-east.js, and this file puts them in their places. A place is [s,v] and a height is metres
// above the sea, as there.
{
const {PI,sin,cos,hypot,round,min,max,abs}=Math
const {inside,size,slice}=CITY.streetKit,{beside,strip,outside,relay}=CITY.paving
const {XZ,level,sheet,box,beam,pillar,ground,solid,rod,bush,front,H}=CITY.stegmann,{ONE,tone}=H
const W=list=>list.map(q=>XZ(...q)),EASTWARD=PI/2+.14 // the way along the street

// ---------------------------------------------------------------- the kerbs
const NORTH=[[-13.9,10.6],[-13.5,9.6],[-12,7.7],[-10.8,6.5],[-8,4.9],[-5,4.7],[14,4.45],[30,4.2],[45,3],[60,3],[70,3.3],[87,3.5],[100,4.2],[110,3.8],[128.4,3.8],[126.7,8.1]]
const SOUTH=[[-14.4,-3.7],[-14.5,-2.6],[-12.9,-.6],[-9,-.5],[-4.5,-2.8],[7,-3.1],[66.5,-3.1],[69,-3.8],[70.4,-5.6],[70.4,-34.8],[69.6,-36.2],[68,-36.6]]
const SOUTH_EAST=[[85,-36.7],[83.2,-36.3],[82.2,-35],[82.2,-9.4],[82.4,-8.2],[83.2,-6.2],[84.8,-3.9],[88,-3.1],[132.6,-3.1],[134,-3.6],[134.5,-4.8]]
// past the railway. The kerb runs on round the corner of Palmyra Road
const PARK=[[186.4,.6],[196,.7],[230,1],[245,1],[265,1.3],[277,1.3],[317,1.2],[333,1.2],[342.6,.8]]
const CARPARK=[[186.4,-5.3],[194.7,-5.3],[196.3,-5.3],[197.6,-5.9],[199.2,-7.2],[201.6,-10.1],[201.8,-11.4]]
const MOSQUE=[[209.2,-11.4],[209.4,-10.5],[209.8,-7.9],[211.8,-5.7],[213.2,-5.1],[215.5,-4.9],[275,-4.85],[283,-4.6],[300,-4.6],[339.7,-5.2],[344,-6.3],[352.9,-11.7],[363.5,-20]]
// the pavement of Palmyra Road by the deli, widened to an island where the signals stand
const CORNER=[[7787.6,6936.7],[7784.6,6941.4],[7780,6948.4],[7775.4,6955.6],[7774.2,6955.8],[7772.6,6953.2],[7771.8,6950.6],[7773.2,6948.2],[7776.4,6945.8],[7779.6,6943.6],[7780,6941]]
const DELI=[[342.6,.8],[343,1.4],[349,1.9],[372,1.6]]
const KERBS=[...[SOUTH,SOUTH_EAST,PARK,CARPARK,MOSQUE,DELI].map(W),...outside(W(NORTH),()=>false),CORNER]
const PANELS=[[109,8.1],[126.4,8.1]] // the wall of concrete panels
// what is laid out anew, west and east of the railway
const WEST=W([[-13.9,10.6],[-9,10.6],[-6.6,7.3],[78.8,7.3],[80,17],[97.6,17],[98.4,30],[113.4,30],[126.6,30],[143.2,30],[143.6,0],[143.2,-5],[141,-20],[137,-20],[137,-36.7],[84.9,-37.6],[67.9,-37.6],[60,-30],[-9,-16],[-14.4,-3.7]])
const EAST=[...W([[180,12],[186.2,12],[186.2,30],[246,30],[283,30],[283,3.6],[333,3.6],[342,3],[349,4.3]]),[7778.2,6938.8],[7787.6,6936.7],[7775,6956.4],...W([[363.5,-20],[355,-17],[343,-9.6],[300,-16],[272,-16],[272,-36],[217,-36],[217,-12],[180,-12]])]
const laid=(x,z)=>inside(x,z,WEST)||inside(x,z,EAST)

// ---------------------------------------------------------------- the ground
const TAR=0,WALK=4,DRY=8,CONCRETE=14,GREY=20,TAN=22,CLAY=25,EARTH=27,GRIT=30 // layers of the ground: GROUND in index.html
const BURIAL=[...W([[272.6,-6.2],[333,-6.3],[339.5,-6.7],[344.6,-8.3]]),[7757.7,6956.2],[7760.6,6957.9],[7764.4,6959.6],[7768.2,6960.9],[7768.4,6968.3],[7765.5,6973]]
const LAID=[
 [WALK,W([[-13.9,10.6],[-9,10.6],[-6.6,7],[78.8,7],[80,17],[97.6,17],[98.4,30],[143.2,30],[143.6,0],[143.2,-5],[141,-20],[137,-36.7],[-9,-36.4],[-14.4,-3.7]])],
 [21,W([[-13.9,10.6],[-9,10.6],[-6.6,7],[-5,7],[-5,4],[-8,4],[-14,6]])],
 [TAR,[W([...NORTH,[126.7,30],[143.2,30],[143.6,0],[143.2,-3],[134.2,-3.2],...[...SOUTH_EAST].slice(0,-1).reverse(),...[...SOUTH].reverse(),[-16.5,-3],[-16.5,10.6]]),W([[80,8.6],[98,8.6],[98,30],[82,30]]),W([[102.3,-3.1],[113.4,-3.1],[113.4,-36],[82.2,-36],[82.2,-19],[102.3,-19]]),W([[133.4,-3.2],[137.8,-3.2],[137.8,-20],[131,-20]])]],
 [CONCRETE,W([[28,5.3],[64.5,5.3],[64.5,7.2],[28,7.2]])],
 [GRIT,[W([[-5,4.8],[14,4.55],[27.6,4.3],[27.6,7.2],[-6.6,7.2]]),W([[46.5,-3.2],[66,-3.2],[66,-5.2],[46.5,-5.2]])]],
 [GREY,W([[96,4.5],[113.4,4.2],[113.4,6.1],[96,6.1]])],[CONCRETE,W([[15.5,-4.9],[32.4,-4.9],[32.4,-6.7],[15.5,-6.7]])],
 [EARTH,[W([[108.8,4.9],[127.9,4.9],[126.6,8.2],[108.8,8.2]]),W([[109,8.2],[126.5,8.2],[126.5,30],[113.4,30],[113.4,19.6],[109,19.6]])]],
 // tan paving between the houses behind the long wall, and their beds
 [TAN,W([[186.4,7],[283,7],[284,74],[186.4,74]]),[WALK,DRY,7]],
 [EARTH,[W([[232.4,8],[283,8],[283,11.4],[232.4,11.4]]),W([[246.4,11.4],[251.6,11.4],[251.6,40],[246.4,40]])]],
 [WALK,W([[186.4,3.2],[186.4,-11.4],[216.8,-12.8],[216.8,-6.4],[272.6,-6.2],[327,-6.2],[338,-6.8],[343.6,-8],[353,-13.4],[362.6,-20.6],[364.5,-17],[372,-10],[372,4],[348,4.2],[342,3.2],[333,3.4],[283,3.4],[283,7],[186.4,7]])],
 [DRY,W([[180,3.4],[186.3,3.4],[186.3,-7],[180,-7]])],
 [TAR,[[...W([[186.4,.6],...PARK.slice(1),...DELI.slice(1)]),[7780,6941],...CORNER.slice(4,-1).reverse(),[7776.6,6957.5],...W([...MOSQUE].reverse().slice(0,-1)),...W([[201.8,-11.4],...[...CARPARK].reverse().slice(1)])]]],
 [DRY,[W([[186.4,3.2],[225,3.2],[225,7],[186.4,7]]),W([[231.4,3.2],[277,3.2],[277,7],[231.4,7]])]],
 [EARTH,[W([[194.9,-7],[198.4,-7.2],[201.2,-10.8],[201.2,-11.4],[194.9,-11.4]]),W([[210.4,-11.4],[210.8,-8.2],[212.6,-6.7],[216.7,-6.5],[216.7,-11.4]]),W([[217,-6.5],[232,-6.5],[232,-36],[217,-36]])]],
 [CLAY,[W([[186.4,3.12],[225,3.12],[225,3.3],[186.4,3.3]]),W([[231.4,3.12],[277,3.12],[277,3.3],[231.4,3.3]]),W([[225,3.1],[231.4,3.1],[231.4,12],[225,12]])]],
 [GREY,W([[232,-6.5],[272.6,-6.4],[272.6,-10.6],[259,-10.6],[259,-15],[232,-15]])],
 [DRY,[[...BURIAL,[7764,6976],[7700,7074],[7676,7062],[7681,6996]]],[7]]]
// Aerial pictures show the burial ground bare between slanting paths
const PATHS=[[870,455,795,575],[945,435,835,640],[1025,435,905,680],[1110,425,960,730],[1200,410,1010,760],[1275,400,1060,800],[1345,445,1130,830],[795,622,1120,780],[780,600,870,640]].map(([a,b,c,d])=>[[a,b],[c,d]].map(([x,y])=>[7746.8+(x-1280)/7.45,6951.9+(y-392)/7.45]))
for(let k=1;k<6;k++){let [a,b]=PATHS[k],[c,d]=PATHS[k+1];if(k%2)LAID.push([EARTH,[a,c,d,b],[DRY]])}
for(let p of PATHS)LAID.push([CONCRETE,strip(p,-.55,.55),[DRY,EARTH]])

// ---------------------------------------------------------------- paint: x, z, heading, length, width, colour
const MARKS=[],YELLOW=1,RED=2
const paint=(line,w=.12,c=0)=>W(line).forEach((q,i,l)=>{if(i){let p=l[i-1];MARKS.push([(p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(q[0]-p[0],q[1]-p[1]),hypot(q[0]-p[0],q[1]-p[1]),w,c,1])}})
// STOP, 1.9 m high for those who drive east (1) or west (-1)
const STOP={S:[[1,1,0,1],[0,1,0,.5],[0,.5,1,.5],[1,.5,1,0],[1,0,0,0]],T:[[.5,0,.5,1],[0,1,1,1]],O:[[0,0,0,1],[0,1,1,1],[1,1,1,0],[1,0,0,0]],P:[[0,0,0,1],[0,1,1,1],[1,1,1,.5],[1,.5,0,.5]]}
const stop=(s,v,way)=>[...'STOP'].forEach((l,i)=>{for(let [a,b,c,d] of STOP[l])paint([[a,b],[c,d]].map(([x,y])=>[s+way*y*1.9,v-way*(i*.72+x*.5)]),.11)})
paint([[67,2.5],[67,-3]],.3);stop(64.2,-.1,1);paint([[84.9,-.1],[84.9,-3.5]],.3);stop(88.4,-2.95,-1)
paint([[85.2,.2],[102,.3]]);for(let s=108;s<130;s+=6)paint([[s,.4],[s+2,.4]])
paint([[45,.3],[62,.3]],.12,YELLOW);paint([[-5.6,4.3],[-4.6,2.4],[12,2.1],[13,4]],.12,YELLOW);paint([[0,-1.3],[12,-1.1],[12.6,-2.8]],.12,YELLOW)
for(let [s,v] of [[3,3.3],[6,-2]])for(let k=0;k<12;k++){let P=a=>[s+.55*cos(a),v+.55*sin(a)];paint([P(k*PI/6),P((k+1)*PI/6)],.1,YELLOW)}
paint([[45,-2.45],[62,-2.45]],.1,RED);paint([[87,3.1],[100,3.75],[110,3.4],[127,3.4]],.1,RED);paint([[88,-2.7],[101.4,-2.7],[102.4,-3.8]],.1,RED);paint([[114,-2.7],[131,-2.7],[133.4,-3]],.1,RED);paint([[-13.2,-1.2],[-12.5,-.1],[-9,0],[-4.6,-2.2]],.1,RED)
for(let s of [13.4,19.2,25,30.6]){paint([[s,-3],[s,-1.1]],.1);paint([[s-.45,-1.1],[s+.45,-1.1]],.1)}
for(let v=-7;v>-33;v-=4){paint([[79.5,v],[79.5,v-1.8]]);paint([[73.6,v],[73.6,v-1.8]])}paint([[76.4,-6],[76.4,-34]]);paint([[76.7,-28],[79.2,-28]],.3);paint([[79.8,-28],[81.8,-28]],.3)
for(let v=9;v<28;v+=2.6)paint([[127,v],[132,v]],.1) // the car park beside the boulevard
paint([[216,-4.4],[275,-4.35],[300,-4.1],[339,-4.7],[344,-5.8],[352.6,-11.1],[361.6,-18]],.12,YELLOW);paint([[349.6,-2.6],[354.5,-5.9]])
for(let s of [352,355.4,358.8,362.2,365.6])paint([[s,1.6],[s+2.6,-2.6]],.1)

// parked cars
const CARS=[],car=(s,v,r)=>CARS.push([...XZ(s,v),r])
for(let s of [16,21.9,27.8,96,103,109,115.4,121.6])s<30?car(s,-2.05,EASTWARD):car(s,2.6,EASTWARD)
for(let v of [-10.5,-16.4,-22.2])car(81,v,.14)
for(let [s,v] of [[129.4,10.3],[129.4,15.5],[129.4,18.1],[129.4,23.3],[129.4,25.9]])car(s,v,EASTWARD)
for(let [s,v] of [[84.4,12],[87.4,12.4],[90.4,12.8]])car(s,v+1.4,.5)
for(let s=218;s<337;s+=6.05)if(s<240||s>244.6)car(s,-3.7+(s>279?.25:0),EASTWARD+PI)
for(let s of [199,206,213,219,234.6,240.6,247.8,254,281,287.4,293.6,300,314,320.4,327])car(s,-.2+(s>260?.35:0),EASTWARD)
for(let s of [353,356.4,359.8,363.2,366.6])car(s+1.3,-.7,.14+.56)
for(let k=0;k<5;k++)car(190+(k%2)*8,-15-k*5.4,EASTWARD)

// ---------------------------------------------------------------- trees: x, z, kind, height, width
const OAK=CITY.kit([0,0],[1,0]),TREES=[],tree=(s,v,kind,h,w,lean)=>TREES.push([...XZ(s,v),kind,h,w,0,lean])
for(let [s,v,h,w] of [[113,13,7.2,8],[118,12.6,7,8.6],[123,12.4,7,8],[117,18.5,7.4,8.4],[123.4,18,7.2,8.4],[122,24.5,7.4,9]])tree(s,v,-1,h+.6,w)
tree(136.6,-9.4,5,6.4,6.6);tree(139,-13.4,5,5,4.6)
// the old tree by the parkade, and the cork oaks over the northern pavement
for(let [s,v,h,w] of [[82.6,9.6,11.5,10],[202,5.5,9.4,10],[213.5,4.9,10,11],[235.6,6,9,9.6],[242.6,5.9,10,10],[250.3,6.4,10.4,11],[266.7,5.4,7,7],[272.2,5.6,6.4,6]]){let [x,z]=XZ(s,v);TREES.push([x,z,h>8?CITY.limbTree(x,z,()=>OAK.tree(x,z,{h,w,low:.36,limbs:5,twigs:3,thick:.5,bark:0x9a8f82})):-1,h,w,0])}
tree(225.1,4.4,1,7.4,4.4);tree(234,4.6,1,6.2,4);tree(205.6,-9.6,1,3.2,3.4);tree(239.6,-13,1,13,10)
for(let [s,v,h,w] of [[219.8,-9,8.4,7],[225,-8.6,9,7.6],[229.8,-9.4,8,6.4],[221,-15,9.6,8],[222,-24,10,9]])tree(s,v,3,h,w)
for(let [s,v,h,w] of [[288,7.4,14,5.6],[299.4,8.4,15.4,6],[327,7,15,6],[334.6,7.6,13.6,5.4]])tree(s,v,10,h,w)
TREES.push([7753.5,6983.2,4,14,22,0],[7704,6990.5,4,10.5,13,0]) // the umbrella pines of the burial ground
for(let q of [[371.5,-.2],[375.8,1.4]])tree(...q,0,3.6,2.4)

// ---------------------------------------------------------------- what stands along the street
// fn gets the height of the ground at its place
const PIECES=[],put=(s,v,r,fn)=>PIECES.push([...XZ(s,v),r,()=>{level();fn(ground(s,v))}])
const STEEL=0x8d9396,BLACK=0x1d1f22,WHITE=0xf0efea,mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2]
// a line of pieces about `reach` long, each on the ground under it
function line(l,reach,draw,stops=.09){for(let i=1;i<l.length;i++){let [a,b]=l[i-1],[c,d]=l[i],n=max(1,round(hypot(c-a,d-b)/reach));for(let k=0;k<n;k++){let p=[a+(c-a)*k/n,b+(d-b)*k/n],q=[a+(c-a)*(k+1)/n,b+(d-b)*(k+1)/n];put(...mid(p,q),reach,()=>{draw(p,q,ground(...p),ground(...q));solid(p,q,stops)})}}}
const post=(p,y,h,r,c,type=13)=>box('trim',...p,y-.15,h+.15,r,r,tone(c),type)
// bars between two posts, from y0 to y1 above the ground
const bars=(y1,c,{y0=.1,thick=.06,type=17}={})=>(p,q,g,k)=>{post(p,g,y1+.05,thick,c);post(q,k,y1+.05,thick,c);let n=[q[1]-p[1],p[0]-q[0]];sheet('rail',[[...p,g+y0],[...q,k+y0],[...q,k+y1],[...p,g+y1]],[...n,0],tone(c),type);rod([...p,g+y1],[...q,k+y1],.045,tone(c));rod([...p,g+y0],[...q,k+y0],.045,tone(c))}
// broad pales of steel
const pales=(h=2.1,c=STEEL)=>(p,q,g,k)=>{post(p,g,h,.09,c);post(q,k,h,.09,c);let l=hypot(q[0]-p[0],q[1]-p[1]),n=round(l/.2);for(let i=1;i<n;i++){let t=i/n;box('trim',p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,g+(k-g)*t+.06,h,.07,.035,tone(c),13)}for(let y of [.4,h-.35])rod([...p,g+y],[...q,k+y],.05,tone(c))}
// a wall with its coping
const masonry=(h,t,c,{type=8,cap=0,top=.08}={})=>(p,q,g,k)=>{let y=min(g,k);beam('trim',p,q,y-.4,h+.4,t,tone(c),type);if(cap)beam('trim',p,q,y+h,top,t+.1,tone(cap),13)}
const pole=(p,g,h,c=STEEL,r=.07)=>{post(p,g,h,r,c);solid(p,p,.06)}
// a round sign on a post, seen from both sides
function forbids(s,v,h=2.3,c=0xb93a2e){put(s,v,.6,g=>{pole([s,v],g,h+.3);for(let d of [1,-1]){let f=front([s,v+.3*d],[s,v-.3*d]);f.disc(.3,g+h,.3,.05,tone(c));f.disc(.3,g+h,.21,.06,tone(WHITE));f.hoop(.3,g+h,0,.21,.07,.65,.95,tone(c));f.hoop(.3,g+h,0,.21,.07,.65+PI,.95+PI,tone(c))}})}
const stump=(s,v,h=.75,r=.13,c=0x8f7a5c)=>put(s,v,.4,g=>{pillar(s,v,[[r,g-.2],[r,g+h-.05],[r*.6,g+h]],8,tone(c),8);solid([s,v],[s,v],r)})

// eleven shells of white plastic over the benches of the bus stop, on tapered ribs
for(let k=-6;k<5;k++){let s=49.8+3.35*k,up=20.73+(k%2?.05:0);put(s,6,2.4,()=>{
 let L=[[6.72,.95],[6.74,2],[6.6,2.4],[6.25,2.72],[5.75,2.93],[5.25,2.98],[5.08,2.9],[5.05,2.76]],a=s-1.62,b=s+1.62
 for(let i=1;i<L.length;i++){let [v,y]=L[i-1],[V,Y]=L[i],n=[0,y-Y,v-V];sheet('trim',[[a,v,up+y],[b,v,up+y],[b,V,up+Y],[a,V,up+Y]],[0,Y-y,V<v?v-V:0],tone(0xeceeec),13);sheet('trim',[[a,v-.02,up+y-.02],[b,v-.02,up+y-.02],[b,V-.02,up+Y-.02],[a,V-.02,up+Y-.02]],[0,y-Y,V-v],tone(0xd3d6d4),13)}
 for(let d of [-.92,.92]){let g=ground(s+d,6.1);rod([s+d,6.1,g-.1],[s+d,6.5,up+1.3],.12,tone(WHITE));rod([s+d,6.5,up+1.3],[s+d,6.45,up+2.45],.09,tone(WHITE));rod([s+d,6.45,up+2.45],[s+d,5.4,up+2.88],.06,tone(WHITE));solid([s+d,6.2],[s+d,6.2],.12)}
 box('trim',s,6.25,up+.88,.09,3,.42,tone(0x9aa0a3),13);for(let i=0;i<4;i++)box('trim',s-1.26+i*.84,5.3,ground(s,5.3)-.06,.1,.42,.12,tone(0xe0b52c),13);for(let i=0;i<4;i++)box('trim',s-.84+i*.84,5.3,ground(s,5.3)-.06,.1,.42,.12,tone(0x26282a),13)})}

// the doctor's side and the Tin Roof: signs, a bin
put(6,5.2,.6,g=>{pole([6,5.2],g,2.9);box('trim',6,5.2,g+2.2,.62,.5,.05,tone(0x2358a6),13)});put(30,-3.9,.6,g=>{pole([28.9,-3.7],g,2.6);box('trim',28.9,-3.7,g+1.9,.7,.5,.04,tone(0xe6c23a),13)});forbids(65.2,-3.8);forbids(85.4,-5.2);forbids(84.3,-30.3,2.2)
// black railings before the white cottage, turned back to its wall at both ends, with a gap to walk in by
line([[15.6,-6.6],[15.6,-4.9],[24.4,-4.9]],2.2,bars(1.35,BLACK));line([[25.3,-4.9],[29.9,-4.9],[29.9,-6.6]],2.2,bars(1.35,BLACK))

// before the old cottage and the car park of the flats
for(let s of [80.5,82.4,84.2,85.8,87.5,89.2,91.3])stump(s,7.4)
line([[89.9,11.2],[92,8.2],[95.3,8.2]],1.7,pales(2.5));put(95.6,8.2,.5,g=>{box('trim',95.55,8.2,g-.1,2.6,.24,.24,tone(0xa39a86),8);solid([95.55,8.2],[95.55,8.2],.15)});line([[95.8,8.2],[98.3,8.2],[98.7,8.2]],2.6,bars(2.3,BLACK))
line([[80.2,16],[84,16.4],[89.9,16.8],[89.9,11.2]],2.4,pales(2.1));put(98.2,6.4,.5,g=>pole([98.3,6.5],g,5.3,0x9a9ea0,.1))
// the wall of pebbled panels, round the corner and along the car park of the boulevard
const panels=(p,q,g,k)=>{let y=min(g,k);beam('trim',p,q,y-.3,2.4,.07,tone(0x8f7a58),8);for(let h of [.45,.9,1.35,1.8])beam('trim',p,q,y+h,.025,.09,tone(0x6d5f4a),13);for(let e of [p,q])box('trim',...e,y-.3,2.5,.15,.17,tone(0xaaa494),8)}
line([PANELS[0],PANELS[1],[126.4,52.2]],1.55,panels)
for(let s=110;s<127.6;s+=1.75)stump(s,4.85,.72,.14)
line([[130.6,4.1],[133.8,4.3],[137,4.5]],3.2,(p,q,g,k)=>{for(let [e,y] of [[p,g],[q,k]])box('trim',...e,y-.1,.95,.17,.17,tone(0x8a5a44),18);for(let i=0;i<5;i++){let P=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,g+(k-g)*t+.78-.9*t*(1-t)];rod(P(i/5),P((i+1)/5),.035,tone(0x4a3a34))}})
put(134.4,5.4,.7,g=>{box('trim',134.4,5.4,g+.08,.86,.56,.62,tone(0x24483a),13);box('trim',134.4,5.4,g+.94,.1,.64,.7,tone(0x3fae62),13);solid([134.4,5.4],[134.4,5.4],.35)})

// the yard behind steel pales: green cloth, a gate, and the green container with its machines
{const cloth=(p,q,g,k)=>{pales(2.1)(p,q,g,k);let [a,b]=[p,q].map(([s,v])=>[s,v-.12]);if(p[1]===q[1])beam('trim',a,b,min(g,k)+.05,1.65,.03,tone(0x1d3a24),18)}
 line([[113.6,-5.1],[119.8,-5.1]],2.1,pales(2.1));line([[119.8,-5.1],[133.7,-5.1]],2.3,cloth);line([[133.7,-5.1],[137.5,-5.1]],3.8,pales(2));line([[137.5,-5.1],[140.4,-5.1]],2.9,cloth);line([[140.4,-5.1],[139.6,-12],[136.9,-19.6]],2.3,pales(2.1))
 put(135.4,-5,1,g=>{let f=front([136,-5],[134.8,-5]);f.disc(.6,g+1.35,.34,.06,tone(0xb93a2e));f.disc(.6,g+1.35,.25,.07,tone(WHITE));f.hoop(.6,g+1.35,0,.25,.08,.65,.95,tone(0xb93a2e));f.hoop(.6,g+1.35,0,.25,.08,.65+PI,.95+PI,tone(0xb93a2e))})
 for(let s of [129.2,132.6])put(s,-5,.6,g=>{let f=front([s+.35,-5],[s-.35,-5]);f.pane(0,.7,g+1,g+1.95,.07,tone(0x4fa58a));f.disc(.35,g+1.4,.26,.08,tone(0xe58a5e))})
 put(125,-7.2,7,()=>{let G=0x9fd44a,y=19.55;box('trim',125,-7.2,y+.1,2.6,10.8,2.4,tone(G),12);box('trim',125,-7.2,y+2.68,.05,10.9,2.5,tone(0x8bc23c),13);for(let s of [126.8,125.8])box('trim',s,-5.98,y+2,.42,.5,.05,tone(0x3a4146),13);solid([120.6,-7.2],[129.4,-7.2],1.2)
  for(let [a,b] of [[120.4,124.2],[125.2,128]]){for(let v of [-6.4,-8])for(let s of [a,b])rod([s,v,y+2.7],[s,v,y+4],.07,tone(G));for(let v of [-6.4,-8]){rod([a,v,y+4],[b,v,y+4],.07,tone(G));sheet('rail',[[a,v,y+2.7],[b,v,y+2.7],[b,v,y+4],[a,v,y+4]],[0,1,0],tone(G),22,true)}for(let s of [a,b])rod([s,-6.4,y+4],[s,-8,y+4],.07,tone(G));beam('trim',[a+.5,-7.2],[b-.5,-7.2],y+2.9,.8,.8,tone(0xb3a78c),12)}})}

// ---------------------------------------------------------------- past the railway: the north side
line([[186.2,7],[186.2,-11.4]],2.2,pales(2.1)) // where the street ends before the rails
const SPEAR=0x24272a,PLINTH=0xb5ab98
const garden=(p,q,g,k)=>{let y=max(g,k),low=min(g,k);beam('trim',p,q,low-.3,y-low+1.12,.24,tone(PLINTH),8);beam('trim',p,q,y+.82,.06,.32,tone(0xcfc7b6),13);bars(1.85,SPEAR,{y0:.95,thick:.05})(p,q,y,y);for(let e of [p,q]){box('trim',...e,low-.3,y-low+2.3,.42,.42,tone(PLINTH),8);box('trim',...e,y+2,.09,.54,.54,tone(0xcfc7b6),13)}}
line([[186.4,7],[225.4,7]],3.3,garden);line([[232.4,7],[252.9,7]],3.3,garden);line([[225.4,7],[228.9,7]],3.5,bars(1.9,0xc9c6bc));line([[228.9,7],[232.4,7]],3.5,bars(1.9,0xc9c6bc))
line([[252.9,6.8],[272.4,6.8]],3,masonry(1.9,.24,0xc4bba8,{cap:0xb0a693}));line([[272.4,6.8],[277.6,6.8]],2.6,bars(1.9,SPEAR));line([[277.6,6.8],[282.8,6.8]],2.6,masonry(1.9,.24,0xc4bba8,{cap:0xb0a693}));line([[282.8,6.8],[282.8,3.4]],3.4,masonry(1.9,.24,0xc4bba8,{cap:0xb0a693}))
forbids(257,3.0,2.2);forbids(330,2.6,2.2)
// the bed in front of them
for(let k=0;k<104;k++){let s=187.6+k*.86+(k*.37%1)*.5,v=3.8+(k*.61%1)*2.7;if(s>224&&s<232.4)continue;put(s,v,1,g=>bush(s,v,g,.4+(k*.43%1)*.4,1.2+(k*.29%1)*.7,[0x9fb56a,0xb4c878,0xa6ba6c][k%3]))}
// black sheet behind the railings of the garages
line([[196.6,7.2],[219.6,7.2]],3.3,(p,q,g,k)=>beam('trim',p,q,max(g,k)+.9,1,.03,tone(BLACK),13))
// the park: wire between steel posts, with a gate that stands open
const wire=(p,q,g,k)=>{bars(2.1,STEEL,{y0:.12,thick:.07,type:22})(p,q,g,k);beam('trim',p,q,min(g,k)-.15,.25,.14,tone(0xa8a59c),8)}
line([[282.8,3.4],[308.2,3.4]],2.9,wire);line([[309.5,3.4],[333,3.4]],2.9,wire);line([[308.2,3.4],[308,4.8]],1.4,bars(2,STEEL))
line([[333,3.4],[336.6,3.3]],1.8,masonry(2.1,.24,0x9a5138,{type:20,cap:0x8a4a34}));line([[336.6,3.3],[342,2.9]],2.7,masonry(2.6,.26,0xc99a5a,{cap:0xb98a4c}));put(339.6,3,1,g=>{let f=front([340.4,2.96],[338.6,3.1]);f.pane(.1,1.7,g,g+2.2,.16,tone(0x7a4e30),21)})
for(let [x,z,r] of [[7706,6926,3],[7706.6,6936,2.7]]){let a=(x-7411)*.9902-(z-6994)*.1394,b=-((x-7411)*.1394+(z-6994)*.9902);put(a,b,4,g=>{pillar(a,b,[[r,g-.1],[r,g+.09],[r-.12,g+.1],[.01,g+.1]],20,tone(0x3a4a4c),13);rod([a-1.2,b,g],[a-1.2,b,g+2.2],.08,tone(0xc8372d));rod([a+1.2,b,g],[a+1.2,b,g+2.2],.08,tone(0xc8372d));rod([a-1.2,b,g+2.2],[a+1.2,b,g+2.2],.08,tone(0xe0b52c));for(let d of [-.4,.4]){rod([a+d,b,g+2.2],[a+d,b,g+.6],.02,tone(BLACK))}box('trim',a,b,g+.55,.05,.9,.24,tone(BLACK),13)})}

// ---------------------------------------------------------------- the south side: the car park, the mosque, the burial ground
const MESH=bars(1.9,BLACK,{y0:.05,thick:.05})
line([[186.2,-11.4],[202.6,-11.4]],2.4,MESH);line([[208.6,-11.4],[214,-11.4],[216.8,-12.8]],2.6,MESH);line([[202.6,-11.4],[202.4,-14.4]],3,MESH)
line([[216.8,-12.8],[216.8,-6.4]],1.6,(p,q,g,k)=>{let y=min(g,k);beam('trim',p,q,y-.3,2.2,.08,tone(0xe4e2db),8);for(let e of [p,q])box('trim',...e,y-.3,2.35,.15,.17,tone(0xcfcdc6),8)})
const MOSQUEWALL=(p,q,g,k)=>{let y=max(g,k),low=min(g,k);beam('trim',p,q,low-.3,y-low+1.42,.2,tone(WHITE),8);beam('trim',p,q,y+1.12,.06,.3,tone(0x5d5f62),13);bars(1.9,BLACK,{y0:1.2,thick:.04})(p,q,y,y);for(let e of [p,q]){box('trim',...e,low-.3,y-low+2.3,.42,.42,tone(WHITE),8);box('trim',...e,y+2,.07,.52,.52,tone(0x5d5f62),13);pillar(...e,[[.05,y+2.06],[.12,y+2.15],[.12,y+2.26],[.02,y+2.36]],6,tone(0x4a4c4f),13)}}
line([[216.8,-6.35],[240.6,-6.35]],4.3,MOSQUEWALL);line([[243.7,-6.35],[271.1,-6.35]],4.3,MOSQUEWALL);line([[240.6,-6.35],[242.15,-6.35]],1.55,bars(1.8,BLACK));line([[242.15,-6.35],[243.7,-6.35]],1.55,bars(1.8,BLACK));line([[271.1,-6.35],[272.7,-6.35]],1.6,bars(1.7,BLACK))
for(let k=0;k<26;k++){let s=218.4+k*1.6,v=-7.5-(k*.37%1)*.8;if(s<239.6||s>245&&s<257)put(s,v,1.3,g=>bush(s,v,g,1+(k*.43%1)*.7,1.5,k%3?0x7f9a5a:0x9fb56a))}
// a dark tent in the garden beside the hall
put(225,-20,7,g=>{for(let [a,b,c,d] of [[-4.6,-4,4.6,-4],[4.6,-4,4.6,4],[4.6,4,-4.6,4],[-4.6,4,-4.6,-4]])sheet('trim',[[225+a,-20+b,g+2.1],[225+c,-20+d,g+2.1],[225,-20,g+3.8]],[(a+c)/6,(b+d)/6,1.4],tone(0x4a4238),13,true);for(let a of [-4.5,4.5])for(let b of [-3.9,3.9]){rod([225+a,-20+b,g-.1],[225+a,-20+b,g+2.1],.07,tone(0x6a5a48));solid([225+a,-20+b],[225+a,-20+b],.08)}})
for(let [s,v,h] of [[230.4,-5.7,8.4],[257.2,-5.6,8.4]])put(s,v,1,g=>{pillar(s,v,[[.13,g-.2],[.09,g+h]],7,tone(0x9c958a),13);box('trim',s,v,g+h-.6,.1,1.3,.09,tone(0x8a8276),13);solid([s,v],[s,v],.13)})
// the wall round the burial ground: rough white, then white panels between grey pillars as far as Palmyra Road
line([[272.7,-6.2],[272.7,-10.4]],2.1,masonry(1.4,.24,0xe4e2da));line([[272.7,-6.2],[322,-6.2]],4,masonry(1.4,.28,0xe4e2da))
const back=([x,z])=>[(x-7411)*.9902-(z-6994)*.1394,-((x-7411)*.1394+(z-6994)*.9902)]
line([[322,-6.2],...BURIAL.slice(1).map(back),...[[7740.4,7009.8],[7734,7019.4],[7713.6,7054.2]].map(back)],3.6,(p,q,g,k)=>{masonry(1.5,.18,WHITE,{cap:0x74777a})(p,q,g,k);for(let e of [p,q])box('trim',...e,min(g,k)-.3,2.05,.36,.36,tone(0x74777a),8)})
// wire along the lane at the back and the car park, as far as the wall of the mosque
line([[7713.6,7054.2],[7706,7052.6],[7700,7053.4],[7651.6,7067.6],[7638,7067.4],[7629,7060],[7628,7050],[7629.6,7007],XZ(216.8,-12.8)].map(back),3,wire)
put(...back([7690,6990]),4,g=>{let [s,v]=back([7690,6990]);box('trim',s,v,g-.2,2.6,3.4,2.8,tone(WHITE),8);box('trim',s,v,g+2.4,.12,3.9,3.3,tone(0x8f979b),12);solid([s-.6,v],[s+.6,v],1.4)})
for(let q of [[7703,6976],[7722,6972],[7738,6970]]){let [s,v]=back(q);put(s,v,1.4,g=>{box('trim',s,v,g+.38,.07,1.7,.42,tone(0xb9b5a8),8);for(let d of [-.6,.6])box('trim',s+d,v,g-.1,.5,.12,.38,tone(0xb9b5a8),8);solid([s-.6,v],[s+.6,v],.22)})}
put(...back([7763.6,6962.4]),2.4,g=>{let [s,v]=back([7763.6,6962.4]),f=front([s+1.3,v],[s-1.3,v]);for(let a of [.2,2.4]){let p=f.P(a);post(p,g,3.3,.09,STEEL);solid(p,p,.06)}f.pane(0,2.6,g+1.9,g+3.3,.06,tone(WHITE));f.words('MOSLEM CEMETERY',1.3,g+2.95,2.1,.24,0x2f6a4a,.08);for(let y of [2.6,2.4,2.2])f.pane(.4,2.2,g+y,g+y+.05,.075,tone(0x6d7276))})

// ---------------------------------------------------------------- the corner of Palmyra Road
for(let [x,z,fn] of [[7780.6,6942.4],[7783.2,6939.3]].map(q=>[...q,(s,v,g)=>{box('trim',s,v,g-.1,.65,.8,.8,tone(0xb0aca0),8);solid([s,v],[s,v],.42)}]).concat([
 [7777.4,6947.4,(s,v,g)=>{pillar(s,v,[[.45,g-.1],[.45,g+.7],[.38,g+.72],[.01,g+.72]],12,tone(0xaaa79e),8);solid([s,v],[s,v],.45)}],[7778.8,6945.8,(s,v,g)=>{box('trim',s,v,g-.1,.6,.7,.5,tone(0xaaa79e),8);solid([s,v],[s,v],.34)}],
 [7777.9,6945.2,(s,v,g)=>{box('trim',s,v-.7,g-.1,1.35,.7,.4,tone(0x8d9396),13);solid([s,v-.7],[s,v-.7],.34)}],[7783.6,6941.1,(s,v,g)=>{pillar(s,v,[[.3,g-.05],[.35,g+.84],[.38,g+.92],[.01,g+1.05]],12,tone(0x2f7d4a),13);solid([s,v],[s,v],.35)}]]))put(...back([x,z]),.8,g=>fn(...back([x,z]),g))

forbids(350.9,-11.4,2.2)

// ---------------------------------------------------------------- lamps with an arm, and the names of the streets
const LAMPS=[[3,5],[35.7,4.7],[63.1,3.6],[91.1,4.1],[125,4.5],[220.9,3.0],[254.6,3],[290,3],[322,3]].map(q=>[...XZ(...q),.14]),SIGNS=[[...XZ(-10.4,7.6),1.32,'Stegmann Road'],[...XZ(86.2,-4.6),EASTWARD,'Stegmann Road'],[...XZ(83.7,-33.7),.14,'Central Street']]
// where people stop: the place at the line, the heading, twice as wide as their half, and the sign
const STOPS=[[66.4,-.6,EASTWARD,6.4,[66.6,-3.9],true],[85.5,-1.9,EASTWARD-PI,6.8,[85.6,4.2],true],[73.4,-4.6,.14-PI,6,null,false]]

// ---------------------------------------------------------------- the houses
const middle=p=>[0,1].map(k=>p.reduce((n,q)=>n+q[k],0)/p.length),at=([x,z])=>back([x,z])
function dress(rows,area,i,j){
 let mine=CITY.stegmannHouses.map(h=>h.plan)
 for(let n=rows.length;n--;){let b=rows[n];if(b[5]==='roof')continue;let p=b[2],[s,v]=at(middle(p))
  if(b[3]==='53 Main Road'){let q=slice(slice(p,(x,z)=>at([x,z])[1]-20),(x,z)=>75.4-at([x,z])[0]);b[2]=q;b[1]=round(size(q));continue}
  if(v<-9&&v>-15&&s>0&&s<16&&b[0]===3){let q=slice(slice(p,(x,z)=>-9.5-at([x,z])[1]),(x,z)=>14.9-at([x,z])[0]);b[2]=q;b[1]=round(size(q));continue} // the Tin Roof: its strip along the street is drawn by hand
  if(s>0&&s<80&&v>27&&v<41&&b[0]>8||!b.draw&&s>14&&mine.some(q=>inside(...middle(p),q)||inside(...middle(q),p)))rows.splice(n,1)}
 for(let h of CITY.stegmannHouses){let m=middle(h.plan);if(Math.floor(m[0]/500)!==i||Math.floor(m[1]/500)!==j||area!==owner(i,j))continue
  let q=[h.storeys,round(size(h.plan)),h.plan,'',999,'commercial'];q.front={high:h.high};q.draw=h.draw;q.pipes=false;if(h.open)q.open=true;rows.push(q)}}

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
const owner=(i,j)=>i===14&&j===13?'south':'claremont',TOUCHED=['14_13','14_14','15_13','15_14']
CITY.local=CITY.local||[]
CITY.local.push((area,i,j,data)=>{
 if(area!=='claremont'&&area!=='south'||!TOUCHED.includes(i+'_'+j)||data.stegmannRoad)return
 data.stegmannRoad=true
 let here=r=>Math.floor(r[0]/500)===i&&Math.floor(r[1]/500)===j,free=r=>!laid(r[0],r[1])
 relay(data,[7380,6890,7800,7076],LAID);dress(data.B,area,i,j)
 data.curbs=(data.curbs||[]).flatMap(c=>c.some(q=>q[0]>7380&&q[0]<7800&&q[1]>6890&&q[1]<7040)?outside(c,laid):[c])
 for(let kind of ['cars','lamps','walls','trees','things'])if(data[kind])data[kind]=data[kind].filter(free)
 if(data.trees)data.trees=data.trees.filter(r=>hypot(r[0]-7753.5,r[1]-6983.2)>9&&hypot(r[0]-7704,r[1]-6990.5)>6&&!CITY.stegmannHouses.some(h=>inside(r[0],r[1],h.plan)))
 if(data.walls)data.walls=data.walls.filter(r=>{let [s,v]=back(r);return !(s>184&&s<345&&v>-14&&v<32||s>76&&s<143&&v>-36&&v<32||s>344&&s<364&&v<-10&&v>-34)})
 for(let kind of ['marks','signs'])if(data[kind])data[kind]=data[kind].filter(r=>free(r)||r[0]>7766)
 if(area!==owner(i,j))return // of the two scenes that share a square, only one brings what is new
 for(let [s,v,r,w,post,halt] of STOPS){let [x,z]=XZ(s,v),q=CITY.stops().find(q=>hypot(q.x-x,q.z-z)<11&&cos(q.r-r)>.7);if(q)Object.assign(q,{x,z,r,w,stop:halt,post:post?XZ(...post):null,fixed:true,painted:halt})}
 data.curbs.push(...KERBS.filter(l=>here(l[0].map((v,k)=>(v+l[1][k])/2))))
 for(let [kind,list] of [['trees',TREES],['marks',MARKS],['cars',CARS],['lamps',LAMPS],['signs',SIGNS],['local',PIECES]])(data[kind]??=[]).push(...list.filter(here))})

// The roads of the map, for traffic: their real middle
for(let a of CITY.areas)if(a.name==='claremont')for(let r of a.R){
 if(r[0]==='Central Street')r[2]=[[7489.4,6983],XZ(76.4,-8),XZ(76.4,-28),...r[2].slice(1)]
 if(r[0]==='Stegmann Road'&&r[2][0][0]>7590)r[1]=6,r[2]=[XZ(186.6,-2.1),XZ(230,-1.9),XZ(275,-1.8),XZ(330,-1.9),[7748,6948.3],...r[2].slice(4)]}
}
