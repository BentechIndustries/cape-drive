'use strict' // keeps the names of the functions below out of the game's own
// Main Road through the middle of Rondebosch, from Rustenburg Avenue to Church Street, as wide as it is: kerbs, lanes, parking
// bays, arrows, crossings and lights, the island with the fountain, the red brick pavements, and the churchyard of St Paul's
// behind its wall. Kerbs, lines and crowns of trees were read off aerial pictures straightened along the road, heights, walls
// and colours off Street View of September 2026, by eye. None of the pictures are in the game.
//
// Places are [s, d] as in city/rondebosch-main.js: s metres along the road from Rosebank southwards, d metres from the middle
// of the road, above zero on the mountain side. Uses CITY.kit (city/plots.js), CITY.mason (city/landmarks.js) and CITY.carve
// (city/spencer-road.js). Applied when a square arrives.
{
const {spot,along,ROAD,P}=CITY.rondebosch,M=CITY.mason,{PI,sin,cos,hypot,atan2,min,max,floor,ceil,round}=Math
const FROM=560,TO=1160 // the stretch, by s
const TAR=0,PALE=1,BRICK=2,DRIVE=4,LAWN=7,GRAY=14 // surfaces as in GROUND
const WHITE=0,YELLOW=1,RED=2 // colours of the paint, as in PAINTS
const luck=(a,b)=>{let v=sin(a*12.9898+b*78.233)*43758.5453;return v-floor(v)} // hash() of index.html is not there yet when this file loads

// ---------------------------------------------------------------- the kerbs, from one side street to the next
// [x, z, 1] is a place in the world: where a side street goes on as the map has it
const EAST=[
 [[560,-5],[566,-6.2],[596,-6.2],[604,-6.5],[620,-6.6],[622,-8.8],[671,-8.9],[672.5,-6.4],[675,-6.4],[680,-7.5],[682.8,-9.2],[684.2,-12.2],[683.6,-16],[680,-26],[677,-36]], // Fountain Square
 [[682,-36],[686,-26],[690.5,-16],[694.5,-12.4],[698,-11.3],[702,-11],[740,-10.9],[775,-10],[785,-9.4],[800,-9.4],[830,-9.6],[848,-10.3],[856,-10.4],[863,-10.7],[867,-12],[870,-15],[872,-20],[873.5,-28],[874,-36],[876,-46]], // Belmont Road
 [[887,-46],[889.6,-38],[891.2,-30],[891.7,-20],[891.7,-14],[892.3,-10.5],[893.5,-8],[896,-6.2],[900,-5.7],[930,-5.9],[945,-6.3],[953,-7],[958,-8.2],[963,-9],[975,-9.2],[985,-8.4],[993,-6.8],[997,-6.5],[1000,-7.5],[1003,-10],[1005.5,-13],[7826.2,5171.1,1],[7828.9,5173,1],[7832.5,5174.6,1],[7837.3,5175.6,1],[7841,5175.4,1],[7844.3,5174.3,1],[7846,5173.3,1],[7847.6,5172.6,1]], // the ramp of the mall
 [[7849.4,5178.2,1],[7849.7,5178.9,1],[7850.6,5179.6,1],[7855,5180,1],[7861,5180.5,1],[7868,5181.3,1],[7874.7,5182.6,1]], // Rosendale Road
 [[7862.4,5188.6,1],[7849.2,5189,1],[7847.3,5189.1,1],[7838.7,5188.8,1],[1013.6,-36],[1018,-29],[1021,-24],[1021.8,-18],[1022.3,-13],[1025,-10.2],[1029,-8.3],[1036,-6.8],[1060,-7],[1080,-6.7],[1130,-6.6],[1139,-6.1],[1150,-5.3],[1160,-5]]]
const WEST=[
 [[560,5],[568,5.8],[582,5.9],[587,6.6],[590.5,8.6],[7917.6,4766.4,1]], // Rustenburg Avenue
 [[7915.3,4771.4,1],[598,9.6],[600,6.8],[603,5.9],[606,6.9],[607.5,8.9],[645,8.9],[647,8],[649.5,6.9],[660,6.7],[675,7],[679,8.3],[680.4,11],[681,18],[684,29.5]], // Grotto Road
 [[691.5,29.5],[688.2,18],[687.6,15],[688.5,12.5],[690.5,10],[694,8.6],[698,8],[744,8.2],[747,9.3],[749,11],[749,14],[749.3,24]], // Devonshire Hill Road
 [[753.3,24],[754.6,14],[755.3,10.5],[757,8.7],[760,8.6],[777,9],[780.5,10],[783.5,12.5],[785.8,17],[789,20.7],[793,23.6]], // Church Street
 [[794.6,19.3],[792.8,17.3],[792.2,14],[792.2,9.5],[793,7],[795.5,5.9],[860,5.9],[900,6],[950,5.8],[980,5.4],[1000,5.1],[1010,4.9],[1020,5.1],[1030,5.7],[1040,6],[1100,5.9],[1112,5.6],[1117,5]],
 [[1117,5],[1160,5]]]
const world=q=>q[2]?[q[0],q[1]]:spot(q[0],q[1])
// from s0 to s1 with a stop on both sides of every bend of the road, so that what is drawn from stop to stop bends with it
const BENDS=P.slice(1,-1).flatMap(p=>{let [s]=along(...p);return [s-2,s+2]}),stops=(s0,s1,more=[])=>{let on=s1>s0?1:-1,out=[s0];for(let s of [...BENDS,...more].sort((a,b)=>on*(a-b)))if(on*(s-out.at(-1))>.4&&on*(s1-s)>.4)out.push(s);return [...out,s1]}
const dense=line=>line.flatMap((q,i)=>{let p=line[i-1];if(!p||p[2]||q[2])return [world(q)];return stops(p[0],q[0]).slice(1).map((s,k,l)=>k===l.length-1?world(q):spot(s,p[1]+(q[1]-p[1])*(s-p[0])/(q[0]-p[0])))})
const across=(line,s)=>{for(let i=1;i<line.length;i++){let [a,b]=line[i-1],[c,d]=line[i];if(a!==c&&(s-a)*(s-c)<=0&&s>=min(a,c))return b+(d-b)*(s-a)/(c-a)}} // d of a line at s
// how far the kerb is from the middle of the road, for every metre of it. In the mouth of a side street it goes straight on
const HALF=[EAST,WEST].map(runs=>{
 let out=[];for(let s=FROM;s<=TO;s++){let best=1e9;for(let run of runs)for(let i=1;i<run.length;i++){let [a,b,c]=run[i-1],[u,v,w]=run[i];if(c||w||a===u||(s-a)*(s-u)>0)continue;best=min(best,Math.abs(b+(v-b)*(s-a)/(u-a)))}out.push(best<11.4?best:NaN)}
 for(let i=0;i<out.length;i++)if(isNaN(out[i])){let j=i;while(isNaN(out[j]))j++;for(let k=i;k<j;k++)out[k]=out[i-1]+(out[j]-out[i-1])*(k-i+1)/(j-i+1)}
 return out})
const kerb=(s,side)=>{let t=clamp_(s-FROM,0,TO-FROM-1e-6),i=floor(t),l=HALF[side>0?1:0];return l[i]+(l[i+1]-l[i])*(t-i)},clamp_=(v,a,b)=>max(a,min(b,v))
// roadAt() in index.html takes the edge of the road from here, so that nobody walks and nothing stands in a parking bay
;(CITY.kerbs??=new Map()).set(ROAD[2],(X,Z,u,v)=>{let [a]=along(X,Z),[b]=along(u,v);return max(a,b)<=FROM||min(a,b)>=TO?null:(t,right)=>{let s=a+(b-a)*t;return s<FROM||s>TO?ROAD[1]/2:kerb(s,right===(b>a)?1:-1)}})

// ---------------------------------------------------------------- what the squares get
const LAID=[],MARKS=[],CARS=[],PARTS=[],TREES=[],LAMPS=[],LOOPS=[],SIGNALS=[]
const heading=s=>{let [x,z]=spot(s-.5,0),[u,v]=spot(s+.5,0);return atan2(u-x,v-z)}
const kit=(s,d=0,turn=0)=>{let r=heading(s)+turn;return CITY.kit(spot(s,d),[sin(r),cos(r)],{sparse:1})} // along the road from s, to the right of it
const near=(s,d,reach,fn)=>PARTS.push([...spot(s,d),reach,fn])
const lay=(surface,...shapes)=>{for(let p of shapes)LAID.push([surface,p.map(world)])} // convex, later ones on top
// a surface between two lines along the road, each a number, a list of [s, d] or a function of s
const band=(surface,s0,s1,a,b,more)=>{let f=e=>typeof e==='function'?e:typeof e==='number'?()=>e:s=>across(e,s),A=f(a),B=f(b),at=stops(s0,s1,more||[a,b].flatMap(e=>typeof e==='object'?e.map(q=>q[0]):[]));for(let i=1;i<at.length;i++){let p=at[i-1],q=at[i];lay(surface,[[p,A(p)],[q,A(q)],[q,B(q)],[p,B(p)]])}}
const seg=(p,q,c=WHITE,w=.12)=>{let [x,z]=world(p),[u,v]=world(q);MARKS.push([(x+u)/2,(z+v)/2,atan2(u-x,v-z),hypot(u-x,v-z),w,c,1])} // the 1 says that a line was drawn by hand, see city/lanes.js
const line=(s0,s1,d,c=WHITE,w=.12)=>{let f=typeof d==='number'?()=>d:s=>across(d,s),n=ceil((s1-s0)/6);for(let i=0;i<n;i++){let a=s0+(s1-s0)*i/n,b=s0+(s1-s0)*(i+1)/n;seg([a,f(a)],[b,f(b)],c,w)}}
const dashes=(s0,s1,d,long=1.6,gap=2.9,w=.12)=>{let f=typeof d==='number'?()=>d:s=>across(d,s);for(let s=s0;s+long<=s1;s+=long+gap)seg([s,f(s)],[s+long,f(s+long)],WHITE,w)}
// an arrow on a lane, for traffic that goes south (way 1) or north (-1), or out of a side street towards the mountain (0)
const arrow=(s,d,way,to,c)=>arrowOn((f,r)=>way?[s+way*f,d+way*r]:[s-r,d+f],to,c)
// the same in the world, at x, z for traffic towards u, v
const arrowTo=(x,z,u,v,to,c)=>{let l=hypot(u-x,v-z),X=(u-x)/l,Z=(v-z)/l;arrowOn((f,r)=>[x+X*f-Z*r,z+Z*f+X*r,1],to,c)}
function arrowOn(q,to,c=WHITE){ // q: metres ahead and to the right, to a place
 let stroke=(a,b,w)=>seg(q(...a),q(...b),c,w)
 stroke([-1.7,0],[to==='ahead'?.8:.25,0],.15)
 if(to!=='left'&&to!=='right'){if(to!=='ahead')stroke([.2,0],[.8,0],.15);for(let i=0;i<5;i++){let w=.4*(1-(i+.3)/5);stroke([.85+i*.18,-w],[.85+i*.18,w],.2)}}
 let k=to.endsWith('left')?-1:to.endsWith('right')?1:0;if(k){stroke([.1,0],[.55,k*.35],.15);for(let i=0;i<4;i++){let w=.36*(1-(i+.3)/4);stroke([.6-w,k*(.42+i*.15)],[.6+w,k*(.42+i*.15)],.17)}}}
const box_=(s0,s1,d0,d1,...cuts)=>{for(let [p,q] of [[[s0,d0],[s1,d0]],[[s0,d1],[s1,d1]],[[s0,d0],[s0,d1]],[[s1,d0],[s1,d1]]])seg(p,q,YELLOW,.12);let all=[d0,...cuts,d1];for(let i=1;i<all.length;i++){seg([s0,all[i-1]],[s1,all[i]],YELLOW,.12);seg([s0,all[i]],[s1,all[i-1]],YELLOW,.12)}} // keep clear
const bays=(s0,s1,d0,d1,gap,share,c=WHITE)=>{let n=round((s1-s0)/gap),k=d0<0?0:PI;for(let i=0;i<=n;i++)seg([s0+(s1-s0)*i/n,d0],[s0+(s1-s0)*i/n,d1],c,.1);for(let i=0;i<n;i++){let s=s0+(s1-s0)*(i+.5)/n,[x,z]=spot(s,(d0+d1)/2);if(luck(x,z)<share)CARS.push([x,z,heading(s)+k])}}

// ---------------------------------------------------------------- the ground: pavements, then the road over them, then the islands
const FENCE=[[794,9.2],[860,9.4],[876,9.3],[900,8.9],[920,8.7],[950,8.5],[1000,8.9],[1045,8.9],[1117,8.6]] // the edge of the churchyard and the field before it
band(GRAY,FROM,672,-12.6,-5);band(GRAY,672,700,-12.4,-5);band(BRICK,698,850,-13.6,-8);band(GRAY,FROM,749,5,12);band(GRAY,755,786,5,11.4);band(GRAY,790,1117,4.5,FENCE)
band(BRICK,624,656.5,9.2,30);lay(GRAY,[[792,8],[795,8],[795,18.6],[792,17]])
lay(BRICK,[[849,-9],[867,-11],[862,-22],[853.5,-18]],[[853.5,-18],[862,-22],[862,-46],[858.5,-45]],[[862,-22],[867,-11],[873,-20],[876,-46],[862,-46]]) // round the big tree beside the fountain
lay(BRICK,[[891,-46],[894.5,-46],[897.5,-20],[891,-20]],[[891,-20],[897.5,-20],[904,-14.2],[891,-8]]);band(BRICK,891,1000,[[891,-24.6],[904,-14.2],[941,-20.1],[941.1,-17.4],[1000,-17.4]],-5);lay(BRICK,[[1000,-17.4],[1010,-17.4],[1010,-5],[1000,-5]],[[1003,-24],[1010,-24],[1010,-17.4],[1003,-17.4]])
// Rosendale Road: grey round the brown tower, dark brick along its wall and by the door beside the ramp, tar in front of the car park
{let at=l=>l.map(q=>[...q,1]);lay(GRAY,at([[7824,5168],[7834,5168],[7837.5,5176],[7828.5,5174.5]]),at([[7830,5172],[7848,5170],[7848,5173.5],[7837.3,5176]]))
 lay(BRICK,at([[7836.6,5172.4],[7848.2,5169.6],[7848.2,5172.2],[7837.4,5174.4]]))
 lay(DRIVE,at([[7849,5177.6],[7867.4,5178.6],[7867.8,5181.7],[7849,5180.4]]),at([[7867.4,5178.6],[7875,5179.6],[7875,5183],[7867.8,5181.7]]),at([[7862,5186],[7875,5186],[7875,5188.7],[7862.4,5188.8]]))
 lay(BRICK,at([[7896.4,5190],[7908.4,5190],[7908.4,5200],[7896.4,5200]]))} // and brick in front of the clinic
band(PALE,898,1003,[[898,-12],[904,-11.4],[930,-12.6],[1003,-12.6]],[[898,-14],[904,-13.2],[930,-14.4],[1003,-14.4]])
band(DRIVE,1022,1138,-14.4,-6);lay(GRAY,[[1021,-24],[1023.5,-24],[1025.5,-9],[1021.8,-10]])
band(GRAY,1138,1150,-14.4,-5);band(GRAY,1150,TO,-9,-5)
// South of Rosendale Road the map's road stays as it is. On the side of the mountain a footpath of tar, a lawn with rows of trees,
// and from Wiersma Road to Rouwkoop Road a lane for parking behind the trees, up to the wall of the presidents' estate
const ESTATE=[[1147.6,26.7],[1158,23],[1200,22.6],[1300,22.4],[1400,23.4],[1436,24],[1480,15.5],[1500,13],[1525,10.4],[1560,9.8],[1640,9.5]],SOUTH=1650,LANE=[1236,1420]
band(LAWN,1165,1500,7.6,ESTATE);band(GRAY,1160,1640,4.9,7.8);band(GRAY,1500,1640,7.7,ESTATE)
band(DRIVE,...LANE,13.2,17.4);band(DRIVE,1409,1420,4.9,13.6)
band(GRAY,1199.6,1319,-8.2,-4.9);band(GRAY,1335,1401,-7.4,-4.9);band(GRAY,1417,1476,-8.2,-4.9)
let road=null // the tar in triangles, made when the first square asks
function tar(){
 if(road)return road
 let ring=[...EAST.flatMap(r=>dense(r)),...WEST.flatMap(r=>dense(r)).reverse()].filter((q,i,l)=>!i||hypot(q[0]-l[i-1][0],q[1]-l[i-1][1])>.05)
 return road=T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(...q)),[]).map(t=>[TAR,t.map(i=>ring[i])])}
const ON_TOP=LAID.length // what is laid from here on lies on the tar
// the island with the fountain, and the crossings of red brick on both sides of it
const ISLAND=[[879,-6.8],[881,-7.3],[882.4,-9.3],[882.7,-14],[882.5,-24],[881.5,-31],[881.1,-33],[880.4,-33],[879.4,-31],[878.2,-24],[876,-14.5],[875.8,-12],[876.3,-9.5],[877.3,-7.6]]
lay(BRICK,ISLAND.filter((_,i)=>i<5||i>9),[[882.5,-24],[881.5,-31],[881.1,-33],[880.4,-33],[879.4,-31],[878.2,-24]]);LOOPS.push([...ISLAND,ISLAND[0]])
lay(LAWN,[[878.7,-24],[881.9,-24],[881,-31],[879.9,-31]],[[877.4,-17.6],[881.9,-17],[881.9,-24],[878.7,-24]])
lay(BRICK,[[882.6,-10.6],[892.2,-10.8],[893.4,-8.2],[882,-8.6]],[[866.6,-11.8],[875.9,-9.6],[876.1,-11.6],[868.4,-13.2]])
const TEAR=[[1015.4,-14],[1016.2,-14],[1016.9,-15.5],[1017,-20],[1016,-21.5],[1015,-20],[1014.8,-15.5]];lay(GRAY,TEAR);LOOPS.push([...TEAR,TEAR[0]])

// ---------------------------------------------------------------- the paint
line(FROM,672,-.1);line(703,784.7,0);line(793.2,849,0);line(898,995,[[898,.2],[925,0],[940,-.2],[995,-.2]]);line(1036.4,1132,[[1036,.1],[1080,-.4],[1115,-.4],[1132,-.8]])
dashes(FROM,632,-3.1);dashes(646,655,-3.1);line(664.4,672,-3.1);dashes(703.5,784,-3.1);dashes(794,830,-3.1);line(830,849,-3.1);dashes(912,976,-3.1);line(977,995,-3.1);dashes(799,830,-6.3,1.8,1.4,.16);line(830,849,-6.3);line(853,861,-6.9)
dashes(FROM,632,3);dashes(646,664,3);line(702.8,720,3.1);dashes(721,784,3.1);dashes(794,849,3,1.6,2.9);dashes(854,893,3,.8,1.2,.1);line(898,911,3);dashes(912,994,2.9);line(1036.5,1051,3.1);dashes(1056,1102,2.8,3.4,4.4);line(1104,1131,2.6)
line(604,620,-5.9,YELLOW);line(702,777,-8.2,YELLOW,.1);line(761,779,6.7,YELLOW);seg([779,6.7],[779,8.9],YELLOW);line(953,993,-6.3,YELLOW);line(1052,1087,3.6,YELLOW);seg([1087,3.6],[1087,5.7],YELLOW)
for(let [a,b,w=.4] of [[[672,-6.2],[672,-.1]],[[702.7,.1],[702.7,7.8]],[[849,-10],[849,0]],[[897.9,.2],[897.9,5.9]],[[995.2,-6.4],[995.2,-.2]],[[1036.3,.1],[1036.3,5.9]],[[883,-12.2],[891.5,-12.1]],[[1017.3,-15.4],[1021.7,-15.4]],[[1009.4,-15.4],[1014.6,-15.4]],[[783,10.8],[791.9,9.4]],[[684,-12.6],[692.6,-12.2]],[[680.9,12.4],[687.8,12.4]],
 [[673.3,-6],[673.1,6.8],.16],[[676.4,-6.8],[675.8,7],.16],[[698.6,-11],[698.6,7.8],.16],[[701.6,-10.8],[701.6,7.9],.16],[[850,-10],[850,5.7],.16],[[853,-10.1],[853,5.7],.16],[[893.8,-3.5],[893.8,5.7],.16],[[896.8,-5.8],[896.8,5.7],.16],[[997.6,-6.3],[997.6,5],.16],[[1000.2,-7],[1001.1,4.9],.16],[[1031.3,-7.4],[1031,5.5],.16],[[1033.6,-6.8],[1034.4,5.6],.16],
 [[1005.7,-12.9],[1013,-12.5],.16],[[1013,-12.5],[1022,-12.7],.16],[[1003.7,-10.3],[1013,-9.8],.16],[[1013,-9.8],[1024.6,-10.2],.16]])seg(a,b,WHITE,w)
box_(633,645.7,-5.8,-.2);box_(658.7,664.3,-5.8,-.2);box_(784.7,793.2,-8.8,5.7,-.1)
for(let i=0;i<7;i++){let s=863+i*1.35;seg([s,-7.1],[min(872,s+3.4),-7.1-min(3.4,min(872,s+3.4)-s)*(i<1?.6:1)],YELLOW,.3)}for(let [a,b] of [[[861.5,-7],[872,-6.8]],[[861.5,-7],[868.6,-10.4]],[[868.6,-10.4],[871,-10.4]],[[871,-10.4],[872,-6.8]]])seg(a,b,YELLOW,.14)
line(883.6,883.7,-13,WHITE);for(let s of [885.7,888.8])seg([s-.6,-34],[s,-12.4],WHITE);for(let [s,d,to] of [[884.3,-18,'right'],[887.2,-18,'ahead-right'],[890.2,-18,'left']])arrow(s,d,0,to,YELLOW)
for(let [s,d,way,to,c] of [[630.3,-4.5,1,'ahead'],[630.3,-1.6,1,'ahead'],[668.5,-4.6,1,'ahead',YELLOW],[668.5,-1.6,1,'ahead-right',YELLOW],[706,1.5,-1,'ahead',YELLOW],[706,4.5,-1,'ahead-left',YELLOW],[740.5,1.6,-1,'ahead'],[740.5,4.7,-1,'ahead'],[813,-7.9,1,'left'],[813,-4.7,1,'ahead'],[813,-1.6,1,'ahead'],[845,-8.2,1,'left',YELLOW],[845,-4.7,1,'ahead',YELLOW],[845,-1.6,1,'ahead',YELLOW],[903,1.6,-1,'ahead-right',YELLOW],[939.5,1.4,-1,'ahead-right'],[990,-1.6,1,'ahead'],[1041,1.6,-1,'ahead-right']])arrow(s,d,way,to,c)
// Rosendale Road: one lane in, along the mall, and two that wait for the lights
{let path=(line,c,w)=>line.slice(1).forEach((q,i)=>seg([...line[i],1],[...q,1],c,w)),dash=(p,q,long,gap)=>{let l=hypot(q[0]-p[0],q[1]-p[1]),at=e=>[p[0]+(q[0]-p[0])*e/l,p[1]+(q[1]-p[1])*e/l,1];for(let e=0;e+long<=l+.01;e+=long+gap)seg(at(e),at(e+long))}
 path([[7830.5,5181.9],[7838.5,5182.3],[7847,5182.9],[7861,5183.5]]);dash([7863.2,5183.6],[7911,5185.3],3,4.5);dash([7836,5185.1],[7861,5186.1],3,4.5)
 for(let [x,to] of [[7842.6,'right'],[7850.2,'right'],[7857.6,'right']])arrowTo(x,5184+(x-7842)*.04,x-1,5183.94+(x-7842)*.04,to)
 for(let [x,to] of [[7842.8,'left'],[7850.4,'left'],[7857.8,'left']])arrowTo(x,5186.8+(x-7842)*.03,x-1,5186.78+(x-7842)*.03,to)
 arrowTo(7836.2,5180.3,7838.2,5180.4,'ahead')
 path([[7827.3,5172.7],[7828.6,5173.6],[7832.3,5175.2],[7837.2,5176.2],[7841.2,5176],[7844.5,5174.9],[7846.3,5173.9]],RED);path([[7850.4,5180.2],[7855,5180.6],[7861,5181.1],[7868,5181.9],[7874.7,5183.2],[7909.4,5183.7]],RED);path([[7831,5187.4],[7838.7,5188.2],[7847.3,5188.5],[7862.4,5188],[7868.6,5188.1]],RED)}
bays(702,777,-8.4,-10.3,6.25,.7);bays(703.5,745,6.2,8.1,5.9,.75);bays(760,778,6.9,8.7,6,.7);bays(607.5,645,6.9,8.8,6.25,.6);bays(622,640.8,-6.8,-8.7,6.2,.75);bays(645.6,670.5,-6.8,-8.7,6.2,.7)
for(let s=1040;s<1128;s+=2.75){let [x,z]=spot(s,-11);if(luck(x,z)<.4&&s<1125)CARS.push([...spot(s+1.37,-10.9),heading(s)-PI/2])}

// the crossing by the milestone, its stop lines, the parking bays, and the red line round the corner of Rouwkoop Road
for(let i=0;i<8;i++)seg([1386.2,-4.1+i*1.17],[1390.8,-4.1+i*1.17],WHITE,.55)
for(let [a,b] of [[[1383.8,-4.8],[1383.8,-.1]],[[1393.2,.1],[1393.2,4.8]]])seg(a,b,WHITE,.35)
// two lanes southwards and a wide one back, from Groote Schuur Avenue on. After the last bend the lines go over into those of city/lanes.js
for(let [a,b] of [[1150,1193],[1204,1322],[1335,1383.6],[1393.4,1405]])line(a,b,-.05);line(1416,1540,[[1416,-.05],[1470,-.05],[1540,-1.65]])
for(let [a,b] of [[1151,1193],[1205,1322],[1339,1383],[1396,1405]])dashes(a,b,2.9);dashes(1417,1540,[[1417,2.9],[1470,2.9],[1540,1.7]]);line(1226,1263,-3.2,YELLOW,.1);line(1396,1409,3.1,YELLOW,.1);line(1340,1376,3.1,YELLOW,.1);line(1397,1402.6,-4.6,RED,.1);line(1417,1428,-4.6,RED,.1)
for(let s=1244;s<1408;s+=6.2){let [x,z]=spot(s,18.4);if(luck(x,z)<.34)CARS.push([x,z,heading(s)+(luck(z,x)<.5?PI:0)])}

// ---------------------------------------------------------------- lamps, lights, trees
for(let [s,d] of [[588,-6.8],[616.5,-7.1],[677.5,8.5],[703.5,8.7],[733.5,8.8],[766,-10.9],[795.4,6.6],[830,6.5],[864,6.5],[938.1,-6.9],[968.9,-8.6],[969,6.2],[998,5.8],[1032,6.4],[1063,6.6],[1092,6.5],[1125,-7.2],[1161,-5.8],[1212.5,8.3],[1235,-5.7],[1269.5,-5.7],[1306,-5.7],[1331,8],[1355,-5.6],[1393,-5.6],[1421,-5.7],[1455,-5.7],[1376,8]])LAMPS.push([...spot(s,d),heading(s)+(d<0?-PI/2:PI/2)])
for(let [s,d,way] of [[673.4,-7,1],[672.6,7.6,1],[702,8.6,-1],[702.4,-11.6,-1],[850.6,-10.9,1],[851.4,6.5,1],[896.4,6.6,-1],[880.6,-8.4,-1],[996,-7.2,1],[996.4,5.8,1],[1035,6.6,-1],[1030.4,-8.9,-1],[892.4,-12.3,0],[881.9,-12.8,0],[1022.8,-14.6,0],[1016,-15.4,0],[1385,-5.6,1],[1392.4,5.6,-1]])SIGNALS.push([...spot(s,d),heading(s)+(way>0?0:way<0?PI:-PI/2)])
const FLOOR=CITY.kit([0,0],[1,0],{sparse:1}) // d is x and o is z
const FIG=[0x9db96b,0x8aa55c,0xb0c67c,0x7c9552],PLANE=[0xbfd87e,0xcfe48a,0xacc874,0xdcee96],DARK=[0x6f8a52,0x5f7a49,0x7f9a5c]
const big=(s,d,h,w,leaf=FIG,more={})=>near(s,d,w/2+2,()=>raised(()=>kit(s).tree(0,d,{h,w,low:.3,limbs:7,thick:h*.066,bark:0x9a9184,leaf,...more}),spot(s,d)))
// the figs behind the churchyard wall, the round trees of the field, and the one that spreads over the slip road at the fountain
for(let [s,d,w,h] of [[877,12,13,15],[890,11.6,12.5,15],[903,12,11.5,14],[912,13,9.5,13],[921.5,12.4,9.5,13],[933,12,11.5,15],[945,11.4,12,15],[956,12,10.5,14],[965,12.6,10,13],[981.5,11.6,15.5,15],[996,18,12.5,12],[1009,21,10,11]])big(s,d,h,w)
big(864.5,-22.5,16,21,FIG,{limbs:8});big(870,-41,11,14)
for(let [s,d,w,h] of [[801.5,12.4,9.5,8],[815,24.6,12,10],[826.5,26.6,11,9.5],[838,28.4,12,10],[848.6,29,10,9],[868.5,34.6,13.5,12]])big(s,d,h,w,PLANE,{thick:.45});near(828.4,11.6,5,()=>kit(828.4).tree(0,11.6,{h:7,w:7.5,low:.4,bare:1,lean:.4,thick:.5,bark:0x8a8072}))
const plant=(kind,h,w,...spots)=>{for(let [s,d] of spots)TREES.push([...spot(s,d),kind,h,w])}
plant(0,5.6,4.8,[892.4,-22],[894.6,-34])
// in front of the mall: light trunks, crowns well above the heads, and a few young ones between them
for(let [x,z,h,w] of [[7858.4,5065.4,7.5,6.5],[7854.35,5075.85,8,7],[7852.8,5087.7,8,7.5],[7856.1,5088,4.6,3.6],[7850.35,5098.9,7.5,6.5],[7853.35,5099.8,7.2,6],[7847.2,5109.4,7.8,6.8],[7850.4,5110.4,4.6,3.6],[7842.5,5121.4,8,7.2],[7838.9,5127.5,7.4,6.4],[7837.9,5132.4,4.4,3.4],[7833.3,5145.1,7.6,6.6],[7834.3,5147.9,6.8,5.8],[7832.8,5152.6,7.2,6]])PARTS.push([x,z,w/2+2,()=>FLOOR.tree(x,z,{h:h*1.08,w:w*.85,low:.33,limbs:7,round:1.15,thick:.26,bark:0xb3a896,leaf:[0xd6e29a,0xc4d488,0xe4ecb0]})])
for(let [s,d,h,w] of [[1035,-19,14,12],[1046,-18.4,15,13],[1058,-18.6,14,12],[1070,-18.4,16,14],[1084,-18.6,15,13],[1098,-18.4,14,12],[1111,-18.8,13,11]])big(s,d,h,w,[0xa9c471,0x95b35f,0xb9d182],{limbs:6,thick:h*.045});
big(584,12.8,17,20,FIG,{limbs:9});big(571,13,14,13,FIG);for(let [s,d,h] of [[590.6,-14.6,8.5],[590.4,-19.5,9],[590.6,-24.5,8]])big(s,d,h,5.6,DARK,{limbs:6,low:.2,round:1.3,thick:.3})
for(let [s,d,h,w] of [[661.5,9.8,9.5,8],[667,9.9,12,11.5],[672.4,9.9,10.5,9]]){big(s,d,h,w,PLANE,{limbs:7,low:.32,thick:.36,bark:0x6f665b});near(s,d,2,()=>{let k=kit(s,d),g=gnd(...k.at(0,0));for(let o of [-.8,.8]){slab(k,0,o,g-.1,g+.55,2.2,.16,0x9a7563,6);slab(k,o*1.3,0,g-.1,g+.55,.16,1.6,0x9a7563,6)}slab(k,0,0,g-.1,g+.45,2,1.5,0x4a3a2c,8)})} // in planters before the restaurants
plant(0,9.5,9,[762.6,12.4],[771.4,12.8],[779,14.8])
// the graveyard: a cedar, cypresses, dark conifers and date palms
big(1014.5,13,15,13,DARK,{limbs:6,low:.22,round:.55});big(1004,14.6,13,10,DARK,{low:.25});plant(CITY.kinds?.SLIM??6,12,3.4,[1027,36],[1040.6,30],[1043,31.5],[1031.6,38.6],[1052,33]);plant(0,5,4,[1025.6,12],[1031.6,12.6],[1042,12.4]);plant(0,9,8,[1050.6,12],[1058.4,12],[1096,12.4]);plant(1,12,undefined,[1069,12.6],[1075.6,15.6],[1083,12.8],[1086,18.4],[1066.6,21.4],[1077.4,21.4],[1063.6,28.6])

// along the estate: two or three rows of oaks and planes with light leaves, a tall pine, a date palm and the old oak by the lane
const LIGHT=[0xc9dc7e,0xb6cc6c,0xd8e892,0xa4bd60]
for(let s=1171;s<1525;s+=8.4)if(s<1406||s>1424)if(hypot(s-1346.5,0)>5.5&&hypot(s-1391,0)>4){let d=8.9+.5*luck(s,1);big(s,d,9.5+3*luck(s,2),7.4+1.6*luck(2,s),LIGHT,{limbs:5,low:.34,thick:.36,bark:0x7d7264,round:.95})}
for(let s=1176;s<1470;s+=9.6)for(let [d,on] of [[12.6,s<LANE[0]||s>LANE[1]+16],[20.4,s<1434]])if(on)plant(0,9+3*luck(s,d),7.6+1.4*luck(d,s),[s+3*luck(d,s),d-(d>20?.6:1)*luck(s,d)])
for(let s=1168;s<1640;s+=11.5){let d=across(ESTATE,min(s,1639))+5+4*luck(s,3);plant(0,11+5*luck(3,s),9.5+3*luck(s,4),[s,d])} // the woods behind the wall
big(1346.5,9.6,15.5,14,PLANE,{limbs:7,thick:1.05});plant(4,16,8,[1161,11.5]);plant(1,11,undefined,[1199,18.6])
// on the side of the river: the old oaks at the gates, bare trees by the blue house and the shop, planes before the last flats
big(1106,-19.6,15,15,FIG,{limbs:8});big(1118,-21.5,15,14,FIG,{limbs:8});big(1138.4,-15.4,7,8,LIGHT,{limbs:6,low:.35,thick:.4});big(1292,-10.6,14,15,PLANE,{limbs:7,thick:1.1});for(let s of [1229,1236,1243,1250,1257])big(s,-11.4,9.5,7.6,DARK,{limbs:6,low:.2,round:1.1,thick:.3})
for(let s of [1427,1437,1448,1459])big(s,-11.6,11,9.5,PLANE,{limbs:6,thick:.45});big(1372,-8.6,13,13,LIGHT,{limbs:7,thick:.8})
for(let [s,d,h,w,t] of [[1206.6,-10,11,14,.5],[1336.6,-10.6,14,12,.85],[1397.9,-7,16,13,1],[1400.4,-7.4,17,13,1.05]])near(s,d,w/2+2,()=>kit(s).tree(0,d,{h,w,low:.4,limbs:6,bare:1,thick:t,bark:0x6f655a}))

// ---------------------------------------------------------------- the churchyard stands above the road, behind a plastered wall that grows from the lychgate southwards
const RISE=[[876,0],[895,.7],[915,1.15],[940,1.6],[952,1.55],[968,.95],[982,.35],[992,0]],BACK=23
const wallAt=s=>across(FENCE,s)
{
 let lift=(x,z)=>{let [s,d]=along(x,z),r=across(FENCE,clamp_(s,794,1117));return townGnd(x,z)+(across(RISE,s)||0)*clamp_((BACK-d)/(BACK-r),0,1)}
 let ends=[876,990,935].flatMap(s=>[spot(s,8),spot(s,BACK)]),X=ends.map(q=>q[0]),Z=ends.map(q=>q[1])
 ;(CITY.shelves??=[]).push([min(...X)-4,max(...X)+4,min(...Z)-2,max(...Z)+2,(x,z)=>{let [s,d]=along(x,z);return s>876&&s<992&&d>across(FENCE,s)&&d<BACK+4?lift(x,z):NaN},lift])}
for(let [a,b] of [[0,.45],[.45,1]])band(LAWN,876,992,s=>wallAt(s)+a*(BACK-wallAt(s)),s=>wallAt(s)+b*(BACK-wallAt(s)),Array.from({length:18},(_,i)=>882.5+i*6))
// what the graphics card lifts by the height of the town goes up with the ground of the churchyard
function raised(draw,at){let had=new Map([...batches].map(([g,a])=>[g,a.length]));draw();for(let [g,a] of batches)for(let k=had.get(g)||0;k<a.length;k++){let e=a[k][0].elements;e[13]+=shelfAt(at?at[0]:e[12],at?at[1]:e[14])}}
const PLASTER=0x9b9687,COPE=0xb9b5aa
for(let s=876;s<992;s+=4)near(s+2,9,3,()=>{
 let [a,b]=[s,s+4].map(s=>{let r=wallAt(s),o=spot(s,r),q=spot(s,r+.32),g=townGnd(...o);return {o,q,g,y:g+across(RISE,s)+.05}}),out=[a.o[0]-a.q[0],0,a.o[1]-a.q[1]],P=(q,y)=>[q[0],y,q[1]]
 M.face('trim',[P(a.o,a.g-.4),P(b.o,b.g-.4),P(b.o,b.y),P(a.o,a.y)],out,PLASTER,8);M.face('trim',[P(a.o,a.y),P(b.o,b.y),P(b.q,b.y),P(a.q,a.y)],M.up,COPE);furniture.push([...a.o,...b.o,.16,false])})
// ferns and weeds on the bank under the figs
for(let i=0;i<10;i++){let s0=880+i*9;near(s0+4.5,13,8,()=>raised(()=>{for(let k=0;k<11;k++){let s=s0+9*luck(k,s0),d=wallAt(s)+1.1+7.5*luck(s0,k)**1.4,[x,z]=spot(s,d),w=.9+1.1*luck(x,z);shape(shrub,new T.Color([0x9ec05e,0x86a94e,0xb4d06c][k%3]).multiplyScalar(1.4),x,w*.24,z,w*1.2,w*.8,w*1.2,0,k)}}))}

// ---------------------------------------------------------------- the railings: along the road, back along Church Street, from the hall round the graves
const MAP=CITY.kit([0,0],[1,0],{sparse:1}),bars=['bars',{h:1.15,col:0x1d2022,post:0x1d2022}],run=(...l)=>{for(let [p,r,fn] of MAP.parts(l.map((q,i)=>[...world(q),...(q[3]||(i<l.length-1?bars:[]))])))PARTS.push([p[0],p[1],r+2,()=>raised(fn)])}
const edge=(s0,s1,step=8,o=.16)=>{let n=ceil((s1-s0)/step);return Array.from({length:n+1},(_,i)=>{let s=s0+(s1-s0)*i/n;return [s,wallAt(s)+o]})}
run(...edge(794.8,871.9).reverse(),[794.8,17.4],[797,19.6],[868,37.4,0,['gate',{h:1.15,col:0x1d2022,type:17}]],[874.4,39.2,0,bars],[897.6,45.6],[902,40.6])
run(...edge(875.8,985.6),[986,wallAt(986)+.16,0,['gate',{h:1.15,col:0x1d2022,type:17}]],...edge(988,1112),[1112,10.4],[1036,43.6],[1028.6,48.6],[1007.4,49])

// The estate of the presidents: a white wall with pillars and railings from the gate of Groote Schuur Avenue to Klipper Road, plain
// plaster for eighty metres where Main Road comes closer. It ends at the first house in Klipper Road
const estate=['bars',{h:2.05,foot:.75,wall:0xf4f2ec,piers:4.6,col:0x1d1f22,post:0x1d1f22}],plaster=['wall',{h:2.2,col:0xf1efe9,cap:0xe4e1d8}],on=(what,l)=>l.map(q=>[q[0],q[1],0,what])
run(...on(estate,ESTATE.filter(q=>q[0]<1436)),...on(plaster,ESTATE.filter(q=>q[0]>=1436&&q[0]<1525)),...on(estate,ESTATE.filter(q=>q[0]>=1525)),[7517,5717.8,1,estate],[7480.5,5705.4,1,estate],[7476.3,5700.4,1])
run([7693.4,5241.3,1,['bars',{h:2,col:0x1d1f22,post:0x1d1f22}]],[7698.8,5229.8,1])
// Fences on the side of the river: bright blue pales round the house at Wiersma Road, sheets of steel before the building site,
// and a low wall with pillars and railings round the pink flats at Haldane Road
const blue=['fence',{h:1.85,t:.04,col:0x1f63d6,type:17}],pink=['bars',{h:1.75,foot:.65,wall:0xe9dcd2,piers:3.4,col:0x1d1f22,post:0x1d1f22}],sheet=['fence',{h:2,t:.05,col:0x8d979d,type:21}]
run([1202,-21.5,0,blue],[1201.2,-8,0,blue],[1209.6,-7.9,0,['gate',{h:1.85,col:0x1f63d6,type:17}]],[1210.8,-7.9,0,blue],[1222.6,-7.8,0,blue],[1223,-13,0,blue],[1219.8,-14.1])
run([1264.4,-13,0,sheet],[1264.6,-8.2,0,sheet],[1286,-8.2,0,sheet],[1286.4,-14.5])
run([1288.5,-15,0,pink],[1288.5,-7.4,0,pink],[1317.6,-7.4,0,pink],[1320.8,-10.4,0,pink],[1320.9,-29])
run(...[1336,1348,1360,1372,1384].map(s=>[s,-5.35,0,['bars',{h:1,col:0x9aa1a3,post:0x9aa1a3}]])) // keeps people off the road before the crossing

// ---------------------------------------------------------------- what stands on the pavement in front of the mall
const put=(x,z,reach,fn)=>PARTS.push([x,z,reach,()=>{M.level(0);fn(x,z,gnd(x,z))}]),stand=(x,z,r)=>furniture.push([x,z,x,z,r,false])
for(let [x,z] of [[7849.3,5078.1],[7848.1,5079.9],[7847.9,5081.5],[7847.75,5083],[7847.65,5084.25],[7847.5,5085.6],[7847.3,5087.2],[7847.15,5088.7],[7847,5090.1],[7846.85,5091.7],[7846.55,5093.3],[7846.1,5095],[7845.7,5096.7],[7845.05,5100.8],[7844.25,5102.7],[7843.3,5106.3],[7843,5108.2],[7842.7,5110.35],[7842.55,5112.3],[7842.3,5113.8],[7842,5116.15],[7841.6,5118.1],[7841.4,5120.4],[7825.4,5159.2],[7825.6,5161.3],[7826.28,5167.99],[7826.81,5169.64]])
 put(x,z,1,(x,z,g)=>{M.turned('trim',x,z,[[.17,g-.1],[.17,g+.62],[.13,g+.72],[.01,g+.75]],9,0x9c8463);stand(x,z,.17)})
const slab=(k,d,o,y0,y1,w,l,c,type=13)=>{let [x,z]=k.at(d,o),n=k.toWorld(0,1);block(store('trim',x,z),x,z,y0,y1-y0,w,l,n[0],n[1],C3(c),type,.3)} // w along d
put(7830.58,5157.96,2,(x,z,g)=>{let k=kit(997.2,-14.2);slab(k,0,0,g-.1,g+1.25,1,.45,0xcbbf9e);slab(k,0,0,g+1.25,g+1.3,1.06,.5,0xb5aa8b);slab(k,1.5,-.2,g+.4,g+.5,1.5,.5,0x3b3a38);for(let a of [.95,2.05])slab(k,a,-.2,g-.1,g+.4,.18,.44,0x4a4845);M.turned('trim',...k.at(2.7,-.2),[[.2,g],[.24,g+.8],[.01,g+.84]],10,0x35383a);furniture.push([...k.at(-.5,0),...k.at(2.7,-.1),.24,false])})
// the bus shelter: a flat blue roof on yellow-brown posts
put(...spot(976,-11.6),4,(x,z,g)=>{let k=kit(976,-11.6);slab(k,0,0,g+2.35,g+2.47,3.6,2,0x2f5f94);for(let [d,o] of [[-1.6,-.85],[1.6,-.85],[-1.6,.85],[1.6,.85]]){slab(k,d,o,g-.1,g+2.35,.1,.1,0xa97f35);stand(...k.at(d,o),.07)}slab(k,0,.6,g+.42,g+.5,2.6,.4,0x7b5a3a);for(let d of [-1.1,1.1])slab(k,d,.6,g-.1,g+.42,.1,.3,0x55585a);furniture.push([...k.at(-1.3,.6),...k.at(1.3,.6),.2,false]);slab(k,-2.6,.2,g-.05,g+.95,.5,.5,0x2f7d4a);stand(...k.at(-2.6,.2),.27)})
// names on boards: a green one with chevrons that sends drivers round the bend at the churchyard, and the name of the suburb
const sign=(s,d,to,w,h,y,text,back,ink)=>put(...spot(s,d),w/2+1,(x,z,g)=>{let k=kit(s,d),[u,v]=to,l=hypot(u-x,v-z),n=[(u-x)/l,(v-z)/l],f=M.grid(x,z,-n[1],n[0]);for(let a of [-w*.36,w*.36]){let q=[x+n[1]*a,z-n[0]*a];pole(0x8d9294,q[0],(y+h/2)/2,q[1],.08,y+h/2,.08);stand(...q,.06)}
 block(store('trim',x,z),x+n[0]*.07,z+n[1]*.07,g+y-h/2,h,w,.04,...n,C3(back),13,.3);M.words(text,{...f,at:()=>[x+n[0]*.11,z+n[1]*.11]},0,g+y,w*.92,h*.62,ink)})
// the round column for posters at Rustenburg Avenue, and pots with palms before the restaurant on the corner
put(7922.4,4759.6,2,(x,z,g)=>{M.turned('trim',x,z,[[.42,g-.1],[.42,g+.35],[.36,g+.4],[.36,g+2.3]],14,0xdcdad2);M.turned('trim',x,z,[[.375,g+.55],[.375,g+1.85]],14,0xc77d7f);M.turned('trim',x,z,[[.62,g+2.3],[.62,g+2.75],[.3,g+2.8],[.02,g+3.05]],14,0xc9cfd0);stand(x,z,.42)})
for(let i=0;i<7;i++)near(603+i*1.7,10.4+.5*luck(i,2),2,()=>{let k=kit(603+i*1.7,10.4+.5*luck(i,2)),[x,z]=k.at(0,0),g=gnd(x,z),w=1+.6*luck(i,5);M.turned('trim',x,z,[[.24,g],[.33,g+.5],[.3,g+.52]],9,[0x8a5a44,0x4c4a48][i%2]);shape(shrub,new T.Color(0x8fb052).multiplyScalar(1.4),x,.95,z,w,w*1.2,w,0,i);stand(x,z,.3)})
// the roof of dark tiles over the clothes shop and the bank
near(719,26,30,()=>{let k=kit(719.5,26.2),y=gnd(...k.at(0,-13))+8.75,h=4.4,P=(a,b,t)=>{let [x,z]=k.at(a,b);return [x,y+t*h,z]},way=(a,b)=>{let [x,z]=k.toWorld(a,b);return [x,2,z]},A=27.2,B=13.2,I=12
 M.level(0);for(let s of [-1,1]){M.face('trim',[P(-A,s*B,0),P(A,s*B,0),P(A-I,0,1),P(I-A,0,1)],way(0,s),0x55575a,11);M.face('trim',[P(s*A,-B,0),P(s*A,B,0),P(s*(A-I),0,1)],way(s,0),0x55575a,11);slab(k,0,s*B,y-.22,y+.04,2*A,.14,0xe4e3de);slab(k,s*A,0,y-.22,y+.04,.14,2*B,0xe4e3de)}})
// the entrance of the flats with the dark brick wall: a portal of concrete, and steps up to it
near(1262,-9.6,5,()=>{let k=kit(1262,-9.8),g=gnd(...k.at(0,0));for(let d of [-1.3,1.3]){slab(k,d,0,g-.2,g+2.5,.35,1.6,0xa5a29b,8);stand(...k.at(d,0),.3)}slab(k,0,0,g+2.5,g+3.1,3.1,1.8,0xb7b4ad,8);for(let i=0;i<3;i++)slab(k,0,1.1+i*.35,g-.2,g+.45-i*.15,2.2,.36,0x6e6a64,8)})
// the shop at the crossing: a dark board over a veranda with white pillars, and glass between them
near(1389.6,-8.4,9,()=>{let k=kit(1389.6,-8),g=gnd(...k.at(0,1)),n=[...k.toWorld(0,1)];slab(k,0,0,g+2.75,g+3.6,15.6,2.7,0x1b1c1f);slab(k,0,.1,g+3.6,g+3.82,16,3,0xeceae4);slab(k,0,0,g-.3,g+.12,15.6,2.7,0x8a4f3f,6)
 for(let d of [-7.6,-4,-.4,3.2,6.6]){slab(k,d,1.2,g,g+2.75,.36,.36,0xf0eee8);stand(...k.at(d,1.2),.2)}for(let [a,b] of [[-7.4,-4.2],[-3.8,-.6],[-.2,3]]){slab(k,(a+b)/2,1.2,g+1,g+1.06,b-a,.05,0xb9bec0);for(let e of [a+.1,(a+b)/2,b-.1])slab(k,e,1.2,g+.1,g+1,.05,.05,0xb9bec0)}})
// boxes for electricity and bins by the footpath, and the brown sign that shows the way to Rondebosch
for(let [s,d,w,h,c] of [[1161.5,8.6,.8,1.2,0xe4e3dd],[1150,10,1.2,1,0x2f8f45],[1257.8,-7.6,.4,1.15,0x7f8588],[1360,7.2,.5,.95,0x2f7d4a],[1414,8.3,.5,.95,0x2f7d4a]])near(s,d,1.5,()=>{let k=kit(s,d),g=gnd(...k.at(0,0));slab(k,0,0,g-.1,g+h,w,.45,c);stand(...k.at(0,0),w/2)})
sign(1152.5,-10.4,spot(1190,-4),2.2,.55,2,'RONDEBOSCH',0x6b3a24,'#f2f0ea')
sign(887.5,8.4,spot(887.5,-10),3,.75,1.5,'› › › ›',0x1f6b45,'#d8432f');sign(965,7.6,spot(945,2),1.7,.42,2.3,'RONDEBOSCH',0xf1f0ec,'#1d2023')
// the bridge over the Liesbeek has plastered walls with a coping
const parapet=['wall',{h:1,t:.3,col:0xd9d3c4,cap:0xe8e4d8,piers:3}]
run([7901.4,5061,1,parapet],[7903.2,5055.4,1,parapet],[7917.6,5055.4,1,parapet],[7918.2,5058.5,1]);run([7902.6,5036.8,1,parapet],[7904.2,5040.6,1,parapet],[7916.6,5040.8,1,parapet],[7917.2,5037.8,1])
// old graves in the lawn south of the church, in rows that face east, some fallen
for(let i=0;i<46;i++){let s=1009+luck(i,3)*46,d=17+floor(luck(3,i)*7)*2.4;near(s,d,1.5,()=>{M.level(0);let k=kit(s,d,-.35),g=gnd(...k.at(0,0)),h=.6+.7*luck(i,8),c=[0x9d988b,0xb3ada0,0x86827a,0xc6c1b5][i%4];slab(k,0,0,g-.1,g+h,.12,.6,c,8);if(i%3)slab(k,1.05,0,g-.1,g+.16,1.9,.8,c,8);else slab(k,0,0,g+h,g+h+.4,.12,.16,c,8);stand(...k.at(0,0),.3)})}
// steps through the churchyard wall up to the hall
near(987,9.6,4,()=>{let k=kit(987,9.2),lo=townGnd(...k.at(0,-.6)),hi=gnd(...k.at(0,1.8)),n=max(2,ceil((hi-lo)/.16));for(let i=0;i<n;i++)slab(k,0,(i+.5)*.32-.4,lo-.3,lo+(hi-lo)*(i+1)/n,2,.34,0xb0aca2,8)})

// ================================================================ called by city/city.js when a square has loaded
const inside_=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const ROSENDALE=[[7822,5164],[7848.4,5164],[7849,5176.5],[7874.6,5178.4],[7874.6,5184.5],[7862.6,5190],[7836,5190],[7822,5186]] // in the world
const MOUTHS=[[671,697,-36,-9],[848,897,-46,-6],[1000,1027,-36,-6],[584,602,5,18],[678,696,5,29.5],[743,758,5,24],[778,797,5,23.6]]
const south=(s,d)=>s>1140&&s<SOUTH&&(d>4.5&&d<(across(ESTATE,min(s,1640))||28)+2.4||d<0&&d>-9.6&&s>1165||s>1200&&s<1224&&d<0&&d>-17||s>1319&&s<1322.5&&d<0&&d>-29.5)
const swept=(s,d,m=0)=>s>FROM&&s<TO&&(d>-kerb(s,-1)-m-.8&&d<(s<1117?kerb(s,1)+m+.8:3))||MOUTHS.some(r=>s>r[0]&&s<r[1]&&d>r[2]&&d<r[3])||inside_(...spot(s,d),ROSENDALE)
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i<14||i>16||j<8||j>11||data.kerbed)return;data.kerbed=true
 let x0=i*500,z0=j*500,mine=q=>q[0]>=x0&&q[0]<x0+500&&q[1]>=z0&&q[1]<z0+500,box=[x0,z0,x0+500,z0+500]
 let here=([,p])=>{let X=p.map(q=>q[0]),Z=p.map(q=>q[1]);return min(...X)<box[2]&&max(...X)>x0&&min(...Z)<box[3]&&max(...Z)>z0},all=[...LAID.slice(0,ON_TOP),...tar(),...LAID.slice(ON_TOP)].filter(here)
 if(!all.length)return
 while(data.ground.length<GROUND.length)data.ground.push([[],[]])
 CITY.carve(data.ground,box,all)
 // the map's own kerbs, paint, lamps, lights and trees go where these take over
 let runs=[];for(let c of data.curbs||[]){let run=[];c.forEach((q,k)=>{let p=c[k-1],n=p?ceil(hypot(q[0]-p[0],q[1]-p[1])/2):1;for(let e=1;e<=n;e++){let o=p?[p[0]+(q[0]-p[0])*e/n,p[1]+(q[1]-p[1])*e/n]:q,[s,d]=along(...o);if(Math.abs(d)<50&&swept(s,d)){if(run.length>1)runs.push(run);run=[]}else if(e===n||run.length===0||n>1&&e===1)run.push(o)}});if(run.length>1)runs.push(run)}
 data.curbs=runs.map(r=>r.map(q=>q.map(v=>round(v*10)/10)))
 let part=line=>{let run=[];for(let q of line){if(mine(q)){run.push(q)}else{if(run.length)data.curbs.push([...run,q]);run=[]}}if(run.length>1)data.curbs.push(run)}
 for(let r of [...EAST,...WEST])part(dense(r));for(let r of LOOPS)part(r.map(world))
 let gone=(m,f=()=>false)=>r=>{let [s,d]=along(r[0],r[1]);return !(Math.abs(d)<50&&(swept(s,d,m)||f(s,d)))},yard=(s,d)=>s>793&&s<1112&&d>8&&d<(s<900?18.5+(s-794)*.27:s<1000?26:50-(s-1000)*.36)
 for(let [k,m,f] of [['marks',0,(s,d)=>s>1335&&s<1404&&Math.abs(d)<5],['lamps',3,(s,d)=>s>1140&&s<1472&&Math.abs(d)<9],['signals',6,(s,d)=>s>1380&&s<1405&&Math.abs(d)<9],['walls',1.5,(s,d)=>yard(s,d)||south(s,d)||s>849&&s<870&&d<0],['trees',1.2,(s,d)=>yard(s,d)||south(s,d)||s>848&&s<1004&&d<0&&d>-19||s>1022&&s<1128&&d<0&&d>-22||s>FROM&&s<794&&d>5&&d<18],['cars',0]])if(data[k])data[k]=data[k].filter(gone(m,f))
 for(let q of data.signs||[]){let [s,d]=along(q[0],q[1]),to={'Belmont Road':[893.4,-13.6],'Fountain Square':[696.4,-12.2],'Rosendale Road':[1007.2,-16.2],'Church Street':s<900?[793.4,10.4]:null,'Devonshire Hill Road':[748.2,12.2]}[q[3]];if(s<FROM||s>TO||Math.abs(d)>16)continue;if(!to&&Math.abs(d)<kerb(s,d)+.45)to=[s,Math.sign(d)*(kerb(s,d)+.5)];if(to)[q[0],q[1]]=spot(...to)}
 for(let [k,list] of [['marks',MARKS],['cars',CARS],['lamps',LAMPS],['signals',SIGNALS],['trees',TREES],['local',PARTS]])data[k]=[...(data[k]||[]),...list.filter(mine)]
 // the parish hall south of the church
 let hall=spot(985,42),b=data.B.find(b=>inside_(...hall,b[2]));if(b&&!b.draw){b.paint=b.wall=0xdad7ce;b.roof=0x5a5d60}
})
}
