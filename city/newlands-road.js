'use strict' // keeps the names of the functions below out of the game's own
// Newlands Avenue from the lights at Union Avenue to the fork at Newlands Village. The map draws it as a bare band ten metres
// wide. The real one is a two-lane road hardly eight metres from kerb to kerb, under old oaks and planes whose crowns meet over
// it. The trees stand in planted verges, the footpaths run behind them, and behind those come garden walls, hedges and gates.
// Everything was measured by eye from aerial pictures and Street View of 2009 to 2026, which were looked at only.
//
// Places are [s, o]: s metres along the mapped line of the road, northwards from Union Avenue, and o metres from that line, below
// zero towards the mountain and above zero towards Newlands Village.
//   CITY.newlandsRoad.spot(s, o)   where that is on the map
//   CITY.newlandsRoad.back(x, z)   the other way round, near the road
//   CITY.newlandsRoad.meet(block)   brings the walls of the plots at Kildare Road up to those of this one
// The grounds of SACS and the Imhoff Sports Complex are in city/newlands-avenue.js, the BP is in city/fuel.js.
// Load this file after city/plots.js, city/lay.js and city/homes.js.
{
const {sin,cos,min,max,abs,PI,hypot,atan2,ceil,floor,sign}=Math
const south=CITY.areas.find(a=>a.name==='south'),NAME='Newlands Avenue',ROW=south.R.filter(r=>r[0]===NAME).sort((a,b)=>b[2].length-a[2].length)[0]
const near=[[5874.8,6748],[5919.3,6701.1],...ROW[2]] // the first two lie on the half of the road that comes from Union Avenue
const run=[0];for(let i=1;i<near.length;i++)run.push(run[i-1]+hypot(near[i][0]-near[i-1][0],near[i][1]-near[i-1][1]))
const clamp9=t=>min(1,max(0,t))
const START=104,END=1484 // from here on south and north the road is as the map has it
function mapped(s){let i=1;while(i<near.length-1&&run[i]<s)i++;let k=(s-run[i-1])/(run[i]-run[i-1]),[a,b]=near[i-1],[c,d]=near[i];return [a+(c-a)*k,b+(d-b)*k]}
function point(s){let x=0,z=0;for(let k=-2;k<3;k++){let [a,b]=mapped(s+k*4);x+=a*(3-abs(k))/9;z+=b*(3-abs(k))/9}return [x,z]} // the corners of the line rounded off
function way(s){let [a,b]=point(s-3),[c,d]=point(s+3),l=hypot(c-a,d-b);return [(c-a)/l,(d-b)/l]}
const spot=(s,o=0)=>{let [x,z]=point(s),[u,v]=way(s);return [x-o*v,z+o*u]},heading=s=>{let [u,v]=way(s);return atan2(u,v)}
function back(x,z){let best=[1e9,0,1e9];for(let i=1;i<near.length;i++){let [a,b]=near[i-1],u=near[i][0]-a,v=near[i][1]-b,l=hypot(u,v),t=clamp9(((x-a)*u+(z-b)*v)/l/l),p=x-a-t*u,q=z-b-t*v,d=hypot(p,q);if(d<best[0])best=[d,run[i-1]+t*l,q*u-p*v>0?d:-d]}return [best[1],best[2]]}
const table=rows=>{let f=s=>{let i=1;while(i<rows.length-1&&rows[i][0]<s)i++;let [a,b]=rows[i-1],[c,d]=rows[i];return b+(d-b)*clamp9((s-a)/(c-a))};f.at=rows.map(r=>r[0]);return f}

// ---------------------------------------------------------------- across the road
// L is the side towards the mountain, R the other one; both are counted outwards from the line. kerb, the two edges of the
// footpath, and the garden walls. Cars stand in bays from Magnolia Road to Cypress Road and outside the shops across the road.
const L={side:-1,
 kerb:table([[START,5],[114,3.8],[488,3.8],[498,4.9],[681,4.9],[686,3.8],[830,3.8],[860,4.2],[1474,4.2],[END,5]]),
 inner:table([[START,6.9],[992,6.9],[1010,6],[1260,6],[1276,6.6],[END,6.6]]),outer:table([[START,8.8],[992,8.8],[1010,7.8],[1260,7.8],[1276,8.4],[END,8.4]]),
 wall:table([[0,10.6],[996,10.6],[1010,8.4],[1262,8.4],[1274,9.7],[1600,9.7]])}
const R={side:1,
 kerb:table([[START,5],[118,3.8],[506,3.8],[511,4.9],[600,4.9],[606,3.8],[835,3.8],[860,4.2],[1474,4.2],[END,5]]),
 inner:table([[START,6.9],[682,6.9],[697,3.95],[781,3.95],[792,5.9],[END,5.8]]),outer:table([[START,8.8],[682,8.8],[697,5.5],[781,5.5],[792,7.6],[END,7.5]]),
 wall:table([[0,10.6],[686,10.6],[697,5.75],[781,5.75],[784,8.8],[873,8.5],[905,8.3],[1262,8.2],[1273,8.4],[1340,8.4],[1352,8],[1600,8]])}

// ---------------------------------------------------------------- the side streets
// where each meets this road, which side it is on, its width, and how far in the map's own surface makes way
const STREETS=[['Rutherglen Avenue',L],['Van Reenen Street',L],['Ravensberg Avenue',R],['Cannon Street',L],['Avenue La Caille',R],['Hilltop Lane',L],['Magnolia Road',L],["Governor's Lane",R],['Kent Road',R],['Upper Wheelan Street',R],['Cypress Road',L],['Kildare Road',R],['Manson Road',L,26.6],['Palmboom Road',R],['Greenford Road',L,26.6],['Papenboom Grove',L],['Hampton Avenue',L],['Anneberg Road',R],['Alcis Road',L],['Dean Street',R],['Avenue Road',R],['Mount Pleasant Road',L]].map(([name,S,deep])=>{
 let best=null;for(let [n,w,p] of south.R)if(n===name)for(let q of [p,[...p].reverse()]){let l=q.map(a=>back(...a));if(abs(l[0][1])<.6&&l[1][1]*S.side>0&&(!best||w>best.w))best={w,line:l.map(([s,o])=>[s,o*S.side])}}
 if(!best)return null
 let {w,line}=best,at=o=>{let i=1;while(i<line.length-1&&line[i][1]<o)i++;let [a,b]=line[i-1],[c,d]=line[i],k=(o-b)/(d-b||1);return [a+(c-a)*k,w/2*hypot(1,(c-a)/(d-b||1))]}
 return {name,S,w,s:line[0][0],deep,edge:(o,k)=>{let [s,h]=at(o);return s+k*h}}}).filter(Boolean)
const bend=(a,c,b,n=6)=>Array.from({length:n+1},(_,i)=>{let t=i/n,u=1-t;return [0,1].map(k=>u*u*a[k]+2*u*t*c[k]+t*t*b[k])})
const TURN=3.2 // the rounded corners
for(let q of STREETS){let {S,edge}=q,to=(q.deep||S.wall(q.s)+.4),corner=k=>{let e=edge(S.kerb(q.s),k),r=min(TURN,q.w*.6),o=S.kerb(e+k*r);return [...bend([e+k*r,o],[e,o],[edge(o+r,k),o+r]),...Array.from({length:max(1,ceil((to-o-r)/4))},(_,i,n=max(1,ceil((to-o-r)/4)))=>{let p=o+r+(to-o-r)*(i+1)/n;return [edge(p,k),p]})]};q.low=corner(-1);q.high=corner(1);q.to=to}
const mouthAt=(S,s,m=0)=>STREETS.find(q=>q.S===S&&s>q.low[0][0]-m&&s<q.high[0][0]+m)
const stations=(a,b,...lines)=>[...new Set([a,b,...lines.flatMap(f=>f.at||[]).filter(s=>s>a+.4&&s<b-.4),...Array.from({length:max(0,ceil((b-a)/7)-1)},(_,i)=>a+(b-a)*(i+1)/ceil((b-a)/7))])].sort((p,q)=>p-q)

// ---------------------------------------------------------------- walls, hedges and gates
// Runs from one side street to the next: the way from a house to the corner as places [s, distance from the middle], then what stands
// along the footpath as [from, kind, options], then the way from the next corner to a house or on to the wall of the side street.
const WHITE=0xf2efe6,CREAM=0xe9dfc4,GREY=0xa9a79f,BRICK={brick:1,col:0xa0573f,cap:0x8d4c38},BLACK=0x1f2224,STEEL=0x2c3033
const w=(h,col,k)=>['wall',{h,col,cap:col,...k}],g=(col=BLACK,h=1.9,k)=>['gate',{h,col,type:6,...k}],bg=(col=BLACK,h=1.9)=>['gate',{h,col,type:17,pier:WHITE}],hd=(h,t=.9,k)=>['hedge',{h,t,...k}],OPEN=['open'],HOUSE=['house']
const cream=w(1.9,CREAM),white=w(1.9,WHITE),grey=w(1.9,GREY,{ivy:1}),low=(col,h=.7)=>w(h,col),timber=['fence',{h:1.8,col:0x6d5038}],MAROON=['bars',{h:1.9,foot:.55,brick:1,wall:0x8b7663,col:0x6b2a2f,post:0x6b2a2f,piers:4.2}]
const IRON=['bars',{h:1.7,col:0x2f5a44,post:0x2f5a44}]
const RUNS=[
 [L,[[38.4,15],[40,15]],[[40,...w(1.7,0xa39882,{stone:1})],[50,...g(0xd9d5cb,2)],[54,...w(1.7,0xa39882,{stone:1})],[62,...w(1.3,0x8a6248,{brick:1,cap:0x7d583f})],[90,...timber],[111.6,...g(0x6d5038)],[116,...timber],[120.9]],[[121,17.2]]],
 [L,[[138.7,25],[133.9,25]],[[133.7,...w(1.9,0x5a5c5e)],[149,...bg()],[156,...w(1.9,0x5a5c5e)],[158,...bg()],[166,...w(1.9,0x5a5c5e)],[172,...hd(1.9)],[201]],[[201,20],[198.7,20]]],
 [L,[[216.3,16.4],[214.1,16.4]],[[214,...hd(3,1.3,{col:0x8a5a34})],[235,...timber],[246,...w(1.9,WHITE)],[247.5,...bg()],[252,...w(1.9,WHITE)],[253.5,...grey],[287]],[[287,20],[269.4,20]]],
 [L,[[317.6,28.4],[297,28.4]],[[297,...bg()],[301.6,...white],[318,...w(1.9,WHITE,{ivy:1.1})],[335,...white],[352,...['fence',{h:2,col:0x8e9a8a}]],[366,...w(1,0x9a5f45,{brick:1,cap:0x86503a})],[379,...g(BLACK,1.4)],[383,...g(0x6d5038,1.5)],[390,...low(WHITE,1)],[398,...hd(1.7)],[419.6]],[[419.7,23],[414.2,23]]],
 [L,[[435.8,20.2],[433,20.2]],[[432.8,...g(0x6a4a34)],[437.2,...cream],[461]],[[461,16.6],[458.2,16.6]]],
 [L,[[506.4,28],[473.5,28]],[[473.4,...w(1,0x7d6a55,{top:.6})],[500,...w(1.8,CREAM,{piers:3.6})],[511,...g(0x3c4446)],[515,...w(1.8,CREAM,{piers:3.6})],[527,...hd(2.2)],[545,...white],[547,...g(0xdedbd2)],[551.5,...white],[553,...hd(2.6,1.2)],[575,...grey],[596,...g(0x49524e)],[600,...grey],[630,...['panel',{h:1.9,col:WHITE}]],[660,...bg()],[664.4,...['panel',{h:1.9,col:WHITE}]],[689.5]],[[689.8,15.6]]],
 [L,[[700.4,20.6]],[[700,...white],[711,...g(0xe4e1d8)],[715,...white],[734]],[[734,17.4],[732.6,17.4]]],
 [L,[[875.6,23],[868,23]],[[868,...low(WHITE,.9)],[883,...g(0x4a4038,1.3)],[886.4,...low(WHITE,.9)],[905,...bg()],[910,...low(WHITE,1)],[913,...bg()],[917,...low(WHITE,1)],[920]],[[917.4,18.6],[912.2,22.4],[898.4,22.9]]],
 [L,[[928.7,19.9]],[[930.6,...cream],[946,...bg()],[950,...cream],[978,...w(1.2,0x8f8570,{ivy:1})],[993.4]],[[991.3,17],[988.4,25],[981.6,25.6]]],
 [L,[[1285.4,18],[1277.2,18]],[[1276.8,...hd(1.9,1.1)],[1290,...cream],[1327,...bg()],[1332,...HOUSE],[1339,...cream],[1352,...w(.8,0x8d8672,{ivy:1,top:1.1})],[1400,...hd(2.3,1.1)],[1422,...g(0x5a4a3a)],[1427,...hd(2,1)],[1440,...w(1.8,WHITE,{ivy:1})],[1457]],[[1455.4,24],[1445.2,24]]],
 [L,[[1469.7,12.2]],[[1470,...white],[1475,...bg()],[1479,...w(1.6,WHITE,{ivy:1})],[1500,...w(1.6,0x9a937f,{ivy:1})],[1519]],[[1531,12.6]]],
 [R,[[95,17.4],[96.8,17.4]],[[96.8,...white],[117.6,...g(0x6a4a34)],[123,...white],[127,...hd(1.8,1,{})],[147,...w(1.8,0x8a5a44,{brick:1})],[148,...g(0x6a4a34)],[151.4,...w(1.8,0x8a5a44,{brick:1})],[162,...['bars',{h:1.7,foot:.7,wall:WHITE,col:WHITE,piers:2.6}]],[176,...g(0x3c4446)],[180,...['bars',{h:1.7,foot:.7,wall:WHITE,col:WHITE,piers:2.6}]],[194,...hd(1.9)],[207.4]],[[208.6,23.6],[203,23.6]]],
 [R,[[238.2,28.4],[222.3,28.4]],[[221.2,...hd(2,1.1)],[263.6,...bg(WHITE)],[267.4,...hd(1.7)],[291,...w(1.7,CREAM)],[313.5]],[[313.6,23],[305.2,23]]],
 [R,[[329,21],[326.4,21]],[[326.4,...cream],[340.6,...g(0x3a3530,2.2)],[344,...cream],[344.8,...g(0x3a3530,2.2)],[348.2,...cream],[352,...['fence',{h:1.9,col:0x4e4438}]],[376,...cream],[384,...g(0x6a4a34)],[388,...cream],[424,...g(BLACK)],[428,...hd(2.6,1.2)],[446,...w(2,WHITE)],[455,...g(0x7a5638,2.3)],[461,...w(2,WHITE)],[462.4,...g(0x7a5638,2.3)],[468,...w(1.9,WHITE)],[480,...w(1,CREAM,{top:.6})],[496.4]],[[496,22],[492,22]]],
 [R,[[543.4,20.6],[540.8,20.6]],[[540.8,...cream],[546,...g(0x2f5f94,2)],[547.4,...cream],[559.6]],[[559.4,20.4]]],
 [R,[[570.4,21.8]],[[570,...hd(1.9)],[582,...g(0x4a5a44)],[585.6,...cream],[597,...w(1.9,0x8d978a)],[606,...g(0x5f6a60)],[610,...w(1.9,0x8d978a)],[623.4]],[[623.2,22.4],[620.6,22.4]]],
 [R,[[632.3,18.4]],[[632.2,...['bars',{h:1.3,foot:.6,wall:WHITE,col:BLACK,piers:3}]],[643,...g(0x2f5a44,1.5)],[647,...['bars',{h:1.3,foot:.6,wall:WHITE,col:BLACK,piers:3}]],[658,...hd(1.7)],[678.6]],[]],
 [R,[],[[710.4,...IRON],[729.6,...HOUSE],[734.1,...w(1.9,0xa0573f,BRICK)],[739,...g(0x3a3530,2)],[743,...w(1.9,0xa0573f,BRICK)],[766,...low(WHITE,1.1)],[781]],[[783.8,21.6],[776.8,21.6]]],
 [R,[[797.6,9.4]],[[798.4,...low(0xb59a72,.9)],[803,...g(0x6a4a34,1.2)],[805,...low(0xb59a72,.9)],[812]],[[812,12.6]]],
 [R,[[859.6,13],[857.4,13]],[[857.4,...['panel',{h:1.9,col:WHITE}]],[877,...w(1.9,0xd9d2c4)],[890,...g(0x3c4446)],[894,...w(1.9,0xd9d2c4)],[905,...w(2,WHITE,{ivy:1})],[945,...w(2,WHITE,{piers:7})],[1039]],[[1040.2,8.7]]],
 [R,[[1052.3,8.7]],[[1053.5,...w(2,WHITE,{piers:4})],[1061,...MAROON],[1106,...['gate',{h:1.9,col:0x6b2a2f,type:17,pier:0x8b7663,brick:1}]],[1111,...MAROON],[1126,...['mesh',{h:1.9,post:0x33483a}]],[1175,...cream],[1203,...bg()],[1208.4,...cream],[1259.8]],[[1261.2,20],[1255,20]]],
 [R,[[1278.2,13],[1273.9,13]],[[1273.3,...white],[1284.8,...bg()],[1292,...white],[1317,...bg(WHITE)],[1322,...white],[1331,...hd(1.7)],[1339.4]],[[1341.8,16],[1342.8,20.4],[1330,20.4]]],
 [R,[[1360.4,17],[1357,16.2]],[[1353.4,...w(1.5,WHITE,{top:.6})],[1372,...bg()],[1376,...w(1.5,WHITE,{top:.6})],[1386,...white],[1403,...g(0x5a4a3a)],[1407,...white],[1453,...g(0xd9b23c,1.8)],[1454.4,...white],[1464,...timber],[1474,...hd(1.8)],[1486.4]],[[1486.6,23],[1482.4,23]]]]
// from the parking places under the palms to the gardens behind them: low brick between the side streets
// (the wall round the car park of the Foresters Arms is in city/newlands-forries.js)
const LOTS=[[[-1,801.4,45.6],[-1,804.8,26],[-1,836,26],[-1,868,26],[-1,868,23]],
 // and the low wall of the Imhoff grounds, on round the corner of Alcis Road
 [[-1,1244.6,8.5],[-1,1260.4,8.6],[-1,1263.4,15.6]]]
const LINES=[]
for(let [S,from,along,to] of RUNS){
 let out=[],o=S.side,first=along[0],last=along.at(-2),solid=k=>k[1]==='gate'||k[1]==='house'?['wall',{h:1.9,col:WHITE,cap:WHITE}]:k.slice(1)
 for(let q of from)out.push([...spot(q[0],q[1]*o),...solid(first)])
 along.forEach((k,i)=>{let next=along[i+1];if(!next){out.push([...spot(k[0],S.wall(k[0])*o),...solid(last)]);return}
  let n=k[1]==='gate'||k[1]==='house'?1:max(1,ceil((next[0]-k[0])/12));for(let j=0;j<n;j++){let s=k[0]+(next[0]-k[0])*j/n;out.push([...spot(s,S.wall(s)*o),...k.slice(1)])}})
 for(let q of to)out.push([...spot(q[0],q[1]*o),...solid(last)])
 LINES.push(out.map((q,i)=>i<out.length-1?q:q.slice(0,2)))}
for(let l of LOTS){let look=l===LOTS[1]?low(0xd9d3c6,.75):w(.75,0x9a5f45,{brick:1});LINES.push(l.map(([k,s,o],i)=>i<l.length-1?[...spot(s,k*o),...look]:spot(s,k*o)))}
const GATES=RUNS.flatMap(([S,,along])=>along.flatMap((k,i)=>k[1]==='gate'?[[S,k[0],along[i+1][0]]]:[])),gateAt=(S,s,m)=>GATES.some(([T,a,b])=>T===S&&s>a-m&&s<b+m)
// the map's walls along the side streets give way to these as far as the houses at the corners
const DROP=[[L,121,16.4],[L,134,26.2],[L,201,21.2],[L,214,17.6],[R,208,25],[R,222,29.6],[R,314,24],[R,326,22.2],[L,420,24],[L,433,21.6],[L,461,17.8],[L,473,13],[R,560,21.4],[R,570,22.8],[L,689,11.9],[R,684,24],[L,700,21],[L,734,18.4],[L,746,27.2],[L,790,34],[L,806,45],[R,783,23.4],[L,991,27],[L,1006,20],[R,1261,21.6],[L,1277,19.6],[R,1274,14],[R,1342,22],[R,1357,18.2],[L,1456,25],[L,1470,12.2],[R,1486,24.2]]

// ---------------------------------------------------------------- the ground, from the bottom up
const ROAD=0,RED=2,PAVED=2,TAR=4,GREYBRICK=5,LAWN=7,EARTH=8,GRAVEL=13
const FORECOURTS=[[R,502,521.4,29.4,RED],[R,521.4,540.4,20,GREYBRICK],[R,815,857,8.4,TAR]] // Ou Meul and the shop beside it at Governor's Lane, and the BP, whose own paving lies on top
let made=null
function ground(){
 let strip=(S,a,b,f,h,surface)=>{let F=typeof f==='number'?()=>f:f,H=typeof h==='number'?()=>h:h,at=stations(a,b,F,H);return CITY.lay.strip(at.map(s=>spot(s,F(s)*S.side)),at.map(s=>spot(s,H(s)*S.side)),surface)}
 let even=(l,S)=>{let d=[0];for(let i=1;i<l.length;i++)d.push(d[i-1]+hypot(l[i][0]-l[i-1][0],l[i][1]-l[i-1][1]));return Array.from({length:12},(_,k)=>{let t=k/11*d.at(-1),i=1;while(i<d.length-1&&d[i]<t)i++;let f=(t-d[i-1])/(d[i]-d[i-1]||1),[s,o]=[0,1].map(j=>l[i-1][j]+(l[i][j]-l[i-1][j])*f);return spot(s,o*S.side)})}
 let out=[strip(L,746,867,8.6,25.9,GRAVEL)]
 for(let S of [L,R]){out.push(strip(S,START,END,0,S.wall,EARTH),strip(S,START,END,S.inner,S.outer,TAR))
  for(let [T,a,b,o,surface] of FORECOURTS)if(T===S)out.push(strip(S,a,b,S.kerb,o,surface))
  for(let [T,a,b] of GATES)if(T===S&&a>START&&b<END)out.push(strip(S,a-.2,b+.2,S.kerb,s=>S.wall(s)+2.4,hash(a,b)<.5?TAR:PAVED))}
 out.push(strip(L,773,778,3,26,TAR),strip(L,846,850.6,3,9,TAR)) // the ways into the parking places
 for(let q of STREETS)out.push(CITY.lay.strip(even(q.low,q.S),even(q.high,q.S),ROAD),strip(q.S,q.low[0][0],q.high[0][0],q.S.kerb(q.s)-.8,s=>q.S.kerb(s)+.02,ROAD),strip(q.S,q.low[0][0]+1.3,q.high[0][0]-1.3,q.S.kerb(q.s)-.8,s=>q.S.kerb(s)+.25,ROAD))
 for(let S of [L,R])out.push(strip(S,START,END,-.4,S.kerb,ROAD))
 return out.flat()}
const KERBS=[];for(let S of [L,R]){let from=START,add=(a,b,head=[],tail=[])=>KERBS.push([...head,...stations(a,b,S.kerb).map(s=>[s,S.kerb(s)]),...tail].map(([s,o])=>[s,o*S.side])),head=[]
 for(let q of STREETS.filter(q=>q.S===S).sort((a,b)=>a.s-b.s)){add(from,q.low[0][0],head,q.low.slice(1));from=q.high[0][0];head=[...q.high.slice(1)].reverse()}add(from,END,head)}

// ---------------------------------------------------------------- paint and parked cars
const gapped=(s,m)=>STREETS.some(q=>s>q.low[0][0]-m&&s<q.high[0][0]+m)
function paint(add){
 let stroke=([s,o],[t,p],wide=.12,c=0)=>{let [x,z]=spot(s,o),[u,v]=spot(t,p),l=hypot(u-x,v-z),n=ceil(l/8);for(let i=0;i<n;i++){let k=(i+.5)/n;add([x+(u-x)*k,z+(v-z)*k,atan2(u-x,v-z),l/n+.02,wide,c])}}
 // the middle: broken as far as Kildare Road, one line from there on
 for(let s=START+2;s<END;s+=4){let broken=s>200&&s<700;if(gapped(s,-1.6)||broken&&floor(s/4)%2)continue;stroke([s-(broken?1.1:2),0],[s+(broken?1.1:2),0])}
 // red along the kerbs at the corners, where nobody may stop, and the yellow box between Van Reenen Street and Ravensberg Avenue
 for(let q of STREETS)if(q.w>5)for(let [a,b] of [[q.low[0][0]-9,q.low[0][0]],[q.high[0][0],q.high[0][0]+9]])if(a>START&&b<END&&!mouthAt(q.S,(a+b)/2,3))stroke([a,q.S.side*(q.S.kerb(a)-.3)],[b,q.S.side*(q.S.kerb(b)-.3)],.11,2)
 let box=[[204.5,-3.6],[217,-3.6],[217,3.6],[204.5,3.6]];box.forEach((q,i)=>stroke(q,box[(i+1)%4],.14,1));stroke(box[0],box[2],.14,1);stroke(box[1],box[3],.14,1)
 for(let {s,o,side,end} of bays()){stroke([s-3,o+side*1],[s-3,o-side*1.05],.1);if(end)stroke([s+3,o+side*1],[s+3,o-side*1.05],.1)}}
let places=null
function bays(){
 if(places)return places
 places=[];for(let [S,a,b] of [[L,500,544],[L,554,594],[L,602,658],[L,666,678],[R,513,540],[R,573,581],[R,588,600]])for(let n=max(1,floor((b-a)/6)),i=0;i<n;i++){let s=a+3+i*6;places.push({s,side:S.side,o:S.side*(S.kerb(s)-1.05),end:i===n-1})}
 return places}
// nose in on the gravel under the palms, in front of the shops and beside the wall at Avenue La Caille
const NOSED=[[-1,753,16.4,.1,7,2.9],[-1,812,18,-.1,11,2.9],[1,504.2,22.4,0,2,2.8],[1,514.4,22.4,0,2,2.8]]

// ---------------------------------------------------------------- trees, lamps and what grows in the verges
const OAK={bark:0x74614c,low:.42,limbs:6,twigs:2,leaf:[0xc3d983,0xa9c56c,0xd3e494,0x97b45c]},PLANE={bark:0x9b8a70,low:.46,limbs:5,twigs:2,leaf:[0xd6e892,0xbfd87e,0xe2eea2]}
const LAMPS=[];for(let s=128;s<1480;s+=36){let n=s;while(gapped(n,2.5)||gateAt(R,n,1.2)||n>812&&n<860)n+=2;if(!LAMPS.length||n-LAMPS.at(-1)>20)LAMPS.push(n)}
const TREES=[];for(let S of [L,R])for(let s=S===L?26:108,n=0;s<END-3;n++){
 let k=((n*.618034+(S===L?0:.37))%1),step=8.6+3.4*k,at=s+step*.2;s+=step
 let r=S.inner(at)-S.kerb(at)
 if(at>START&&(r<1.5||mouthAt(S,at,2.6))||at<START&&S===R||gateAt(S,at,1.5)||FORECOURTS.some(q=>q[0]===S&&at>q[1]-1&&at<q[2]+1)||S===R&&LAMPS.some(l=>abs(l-at)<1.6)||S===L&&(abs(at-775.5)<4.2||abs(at-848)<4)||abs(at-1046)<8)continue
 let big=[[877,L],[925,R],[1192,L],[1192,R],[1416,L]].some(([t,T])=>T===S&&abs(t-at)<5.5),h=big?18.5:12.5+4.5*((k*7.31)%1),plane=at>1395&&at<1460||(k*3.7)%1<.22
 TREES.push([at,S.side*(at<START?6.6:S.kerb(at)+(big?1.35:1.05+.5*((k*5.3)%1))),h,h*(.86+.16*((k*11.7)%1)),plane,big])}
const PALMS=[[409,-13.4,7],[749.5,-22.5,8.5],[762.5,-23,9],[770,-23,8],[818,-13.5,9],[836,-12.6,8],[856,-13.8,8.6],[1476,-12.6,9.5],[1478.5,10.4,8]]

const K=CITY.kit([0,0],[1,0],{sparse:1}) // on the map itself: d is x, o is z
const PLANTED=TREES.map(([s,o,h,wide,plane,big])=>{let [x,z]=spot(s,o),lean=(big?1.6:1.1)*-sign(o)
 let kind=CITY.limbTree(x,z,(X,Z)=>{let U=way(s),k=CITY.kit([X,Z],U,{sparse:1});k.tree(0,0,{...plane?PLANE:OAK,h,w:wide,lean,thick:min(.95,h*(big?.05:.038))})});return [x,z,kind,h,wide]})
function lamp(s){ // dark green, with one short arm over the road
 let [x,z]=spot(s,R.kerb(s)+.55),r=heading(s)+PI/2,[u,v]=[-way(s)[1]*-1,way(s)[0]*-1],h=7.4,GREEN=0x2f4a3c
 toppling('lamp',x,z,()=>{pole(GREEN,x,h/2,z,.13,h,.13);pole(GREEN,x,.55,z,.2,1.1,.2);beam(GREEN,x,h-.1,z,x+u*1.7,h+.16,z+v*1.7,.07);box(0x37423d,x+u*2,h+.14,z+v*2,.3,.13,.8,0,atan2(u,v));box(0xebe4cc,x+u*2,h+.06,z+v*2,.24,.05,.64,0,atan2(u,v));lights9.push([x+u*2,z+v*2,h])})}
const BLOOM=[0xa9c86a,0x8fb25a,0xbcd67c],IVY=[0x7f9d4c,0x6d8b42,0x93b05a]
// ivy and agapanthus under the trees, in stretches of twelve metres with bare earth and leaves between them
const BEDS=[];for(let S of [L,R])for(let s=START+8;s<END-14;s+=12){let k=hash9(s*1.7+S.side*3.1),n=S.inner(s)-S.kerb(s);if(n<1.5||k<.3)continue;BEDS.push([S,s,k])}
function hash9(x){let s=sin(x*127.1)*43758.5453;return s-floor(s)}
function bed([S,s,k]){
 let U=way(s),k9=CITY.kit(spot(s),U,{sparse:1}),a=S.kerb(s)+.45,b=S.inner(s)-.35
 for(let d=-6;d<6;d+=3){let m=s+d+1.5;if(mouthAt(S,m,2)||gateAt(S,m,1.8)||TREES.some(t=>t[1]*S.side>0&&abs(t[0]-m)<1.9)||FORECOURTS.some(q=>q[0]===S&&m>q[1]-2&&m<q[2]+2)||S===L&&(abs(m-775.5)<4.2||abs(m-848)<4))continue
  k9.bed(d,d+3,(b-(b-a)*(.5+.3*hash9(m)))*S.side,b*S.side,k>.7?.62:.42,k>.7?BLOOM:IVY)}}
// short timber posts that keep cars off the verge
const POSTS=[];for(let [a,b] of [[520,690],[748,866]])for(let s=a;s<b;s+=2.6)if(!mouthAt(L,s,.6)&&!gateAt(L,s,1)&&abs(s-775.5)>3.4&&abs(s-848.3)>3.2)POSTS.push([s,L.inner(s)-.35])
const post=([s,o])=>{let [x,z]=spot(s,-o);pole(0x6f563c,x,.24,z,.17,.68,.17);furniture.push([x,z,x,z,.09,false])}

// ---------------------------------------------------------------- the street for the drivers and the maps
CITY.edits.push(()=>{ROW[1]=7.8})

// ---------------------------------------------------------------- putting it into the squares of the map
const PARTS=[...LINES.flatMap(l=>K.parts(l)).map(([p,r,fn])=>[p[0],p[1],r+3,fn]),...LAMPS.map(s=>[...spot(s,R.kerb(s)+.55),3,()=>lamp(s)]),...BEDS.map(q=>[...spot(q[1],5*q[0].side),8,()=>bed(q)]),
 ...Array.from({length:ceil(POSTS.length/6)},(_,i)=>{let l=POSTS.slice(i*6,i*6+6),q=l[l.length>>1];return [...spot(q[0],-q[1]),9,()=>l.forEach(post)]})]
// a kiosk of the map on the footpath, and a shed on the pavement
const GONE=[[288,-7.6],[742,7.6]]
// what the buildings that stand out look like: [s, o, floors, walls, roof colour]
const SEEN=[[640,24,2,0xf4f1e8,0x5d5f60],[531,19,1,0xf4f1e8],[551,26,2,0xe9cfc2,0x7d5142],[382,-27,2,0xa0573f,0x5a4a42],[794.5,18,1,0xc9ad82,0x4d4a48],[866,12,1,0xeee4c8,0x8a4a3a],[1283,16,1,0xf1eee4,0x5f7f6a],[1217,20,2,0xeadfc6,0x7a5a48],[1225,20,2,0xeadfc6,0x7a5a48],[1236,20,2,0xeadfc6,0x7a5a48]]
const SQUARES=new Set(['11_13','12_13','12_12','13_12','13_11','14_11'])
const segments=LINES.flatMap(l=>l.slice(1).map((q,i)=>[l[i],q])),fromWall=(x,z)=>{let best=1e9;for(let [[a,b],[c,d]] of segments){if(min(a,c)>x+3||max(a,c)<x-3||min(b,d)>z+3||max(b,d)<z-3)continue;let t=clamp9(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2||1));best=min(best,hypot(a+t*(c-a)-x,b+t*(d-b)-z))}return best}
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||!SQUARES.has(i+'_'+j)||data.newlandsRoad)return
 data.newlandsRoad=true
 let x0=i*500,z0=j*500,mine=q=>q[0]>=x0&&q[0]<x0+500&&q[1]>=z0&&q[1]<z0+500,sideOf=o=>o<0?L:R
 while(data.ground.length<GROUND.length)data.ground.push([[],[]])
 CITY.lay(data,made??=ground(),[x0,z0,x0+500,z0+500])
 let inside=(s,o,m=0)=>s>START&&s<END&&abs(o)<(mouthAt(sideOf(o),s)?.to??sideOf(o).wall(s))+m
 data.curbs=CITY.beachRoad.trim(data.curbs||[],q=>{let [s,o]=back(...q);return s>START&&s<END&&abs(o)<(mouthAt(sideOf(o),s,1)?.to??max(8,sideOf(o).wall(s)))})
 for(let l of KERBS){let now=[];for(let q of l.map(q=>spot(...q))){if(mine(q))now.push(q);else if(now.length){now.push(q);data.curbs.push(now);now=[]}}if(now.length>1)data.curbs.push(now)}
 let old=(kind,test)=>data[kind]=(data[kind]||[]).filter(r=>{let [s,o]=back(r[0],r[1]);return !test(s,o,r)})
 let middle=p=>p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0])
 data.B=(data.B||[]).filter(b=>{let [s,o]=back(...middle(b[2]));return !GONE.some(q=>hypot(q[0]-s,q[1]-o)<2.5)})
 for(let b of data.B){let [s,o]=back(...middle(b[2])),k=SEEN.find(q=>hypot(q[0]-s,q[1]-o)<4.5);if(k&&!b.draw){b[0]=k[2];b.wall=b.paint=k[3];if(k[4])b.roof=k[4]}}
 // the lines in the middle and those of the map near them. The stop lines of the side streets stay
 old('marks',(s,o)=>s>START&&s<END&&abs(o)<4.6);paint(m=>mine(m)&&data.marks.push([...m,1])) // the 1 says that a line was drawn by hand
 old('lamps',(s,o)=>s>START-6&&s<END&&abs(o)<11)
 // people walk on the footpaths, not in the verge where the lamps are
 data.walks=[...data.walks||[]];for(let S of [L,R])for(let s=START+20;s<END-16;s+=38)if(!gapped(s,2)){let q=spot(s,S.side*(S.inner(s)+S.outer(s))/2);if(mine(q))data.walks.push([...q,heading(s)+PI/2,0,0,0])}
 // names of streets stand in the verge at the corner
 data.signs=(data.signs||[]).map(r=>{let [s,o]=back(r[0],r[1]);if(s<START||s>END||abs(o)>12.5)return r;let S=sideOf(o),q=STREETS.find(q=>q.S===S&&q.name===r[3]);return q&&abs(q.s-s)<12?[...spot(q.high[0][0]+1.1,S.side*(S.kerb(s)+.7)),...r.slice(2)]:abs(o)<8&&r[3]===NAME?[...spot(s,S.side*(S.kerb(s)+.7)),...r.slice(2)]:r})
 old('cars',(s,o)=>inside(s,o,3));let car=(s,o,r)=>{let q=spot(s,o);if(mine(q))data.cars.push([...q,heading(s)+r])}
 for(let {s,o,side} of bays())if(hash(s,o)<.72)car(s,o,side<0?PI:0)
 for(let [k,a,o,t,n,step] of NOSED)for(let i=0;i<n;i++)if(hash(a+i,o)<.62)car(a+i*step,k*o,PI/2+t+(hash(o,a+i)<.3?PI:0))
 old('walls',(s,o)=>DROP.some(([S,t,to])=>S.side*o>0&&abs(s-t)<7&&abs(o)<to)||s>95&&s<END&&abs(o)<11)
 // nothing of the map's own grows on the road, the verge, the path or in a wall
 data.trees=(data.trees||[]).filter(r=>{let [s,o]=back(r[0],r[1]);return !(s>20&&s<END&&abs(o)<(s<START?o<0?10.6:0:sideOf(o).wall(s)+.8))&&!(o<0&&o>-26.6&&s>746&&s<868)&&!(o>0&&(o<21&&s>505&&s<541||o<30&&s>500&&s<521.5))&&fromWall(r[0],r[1])>1.3})
 data.trees.push(...PLANTED.filter(mine).map(q=>[...q]));for(let [s,o,h] of PALMS){let q=spot(s,o);if(mine(q))data.trees.push([...q,1,h])}
 data.local=[...(data.local||[]),...PARTS.filter(mine)]})
// The plots at the corners of Kildare Road are laid out with the houses of that street. Their walls come forward to this one's:
// [from along, from across, to s, to o], the first two in the plan of those plots
const MEET=[[-2.41,-7.5,697.4,R.wall(697.4)],[-3.01,-20.02,710.4,R.wall(710.4)],[-1.41,7.5,682.6,R.wall(682.6)],[.99,4.9,685,11.4],[-1.11,11.4,678.6,R.wall(678.6)]]
const meet=b=>{for(let l of b.lines)for(let q of l){let to=MEET.find(m=>m[0]===q[0]&&m[1]===q[1]);if(!to)continue
 let [x,z]=spot(to[2],to[3]),u=x-b.O[0],v=z-b.O[1];q[0]=u*b.U[0]+v*b.U[1];q[1]=v*b.U[0]-u*b.U[1];if(to[2]===697.4&&q[3]?.face)q.splice(2,2,...IRON)}}
CITY.newlandsRoad={spot,back,heading,meet,L,R,GATES}
}
