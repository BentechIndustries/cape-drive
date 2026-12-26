'use strict' // keeps the names of the functions below out of the game's own
// The houses behind the garden walls of Newlands Avenue. The map has their outlines and nothing else, so they were all built by one
// rule. Here each gets the roof it has: hipped, gabled or flat, of tiles, slate or iron, in its own colour, read by eye off pictures
// from above. Their shape comes from the outline of the map, cut into wings. The storeys were counted on Street View where
// a house can be seen over its wall. Elsewhere garden walls and trees hide it, and storeys, walls, windows and porches are made up.
// Places are [s, o] as in city/newlands-road.js. Load after that file, city/plots.js and city/homes.js.
{
const {hypot,abs,min,max,round,floor}=Math,ROAD=CITY.newlandsRoad
const ROOF={dark:0x3d4146,slate:0x54585d,grey:0x6c6f73,ash:0x94999c,pale:0xc9cdcc,white:0xe9eae7,cream:0xd3d0c0,ice:0xa9bcbf,sky:0x9fb4c2,steel:0x687c8a,navy:0x363d4e,red:0xb0583a,rust:0x80483a,clay:0x7d574a,umber:0x5d5048,sage:0x708f80,fern:0x628a6c,green:0x315f47}
const IRON=new Set(['ash','ice','steel','sage','fern','green','white','cream']) // roofs of corrugated iron, the others are tiled
const WALLS=[0xf4f1e8,0xf4f1e8,0xf0eadb,0xe9dfc4,0xf2efe6,0xe4e0d6,0xdcd5c6,0xf4f1e8]
// [s, o, roof: h hipped, g gabled, f flat, x no house at all, its colour, 'g' for a garage at the road or the storeys where Street View shows them]
const HOUSES=[
 // towards the mountain
 [48,-23,'g','dark'],[64,-21,'f','grey'],[68,-27,'g','grey'],[74,-17,'f','white'],[105,-19,'f','pale'],[110,-26,'f','white'],[116,-19,'x'],
 [149,-28,'h','dark'],[176,-27,'h','slate'],[193,-23,'h','rust'],[196,-34,'f','white'],[225,-26,'h','slate'],[232,-37,'h','dark'],[265,-26,'h','slate'],
 [322,-30,'g','dark'],[338,-38,'g','dark'],[384,-24,'f','sky'],[394,-27,'f','pale'],[406,-32,'h','ash'],[450,-39,'h','red'],[452,-23,'f','white'],
 [513,-28,'g','dark'],[535,-33,'h','steel'],[565,-33,'h','steel'],[587,-37,'h','ash'],[606,-33,'f','rust'],[615,-35,'h','umber'],[636,-28,'h','slate'],
 [666,-38,'h','clay'],[703,-30,'g','steel',2],[712,-23,'g','steel',2],[724,-29,'g','ice',2],[877,-32,'g','slate'],[881,-25,'g','slate'],[895,-25,'f','dark'],
 [942,-23,'f','white'],[959,-32,'h','steel'],[975,-35,'h','slate'],[1254,-27,'x'],[1294,-24,'h','umber'],[1326,-37,'h','ash'],[1349,-23,'h','steel'],
 [1367,-26,'h','umber'],[1373,-43,'h','umber'],[1391,-29,'h','umber'],[1440,-27,'h','grey'],[1475,-37,'g','dark'],[1489,-37,'f','white'],
 // towards Newlands Village
 [93,21,'f','pale','g'],[102,28,'h','red','c1'],[134,32,'h','red'],[157,24,'f','sage','g'],[172,30,'h','grey'],[280,34,'h','dark'],[300,24,'x'],
 [302,33,'h','grey'],[337,30,'h','grey'],[372,37,'g','ash'],[384,23,'f','dark','g'],[392,39,'g','dark'],[409,29,'g','grey'],[441,41,'g','umber'],
 [443,25,'f','umber','g'],[464,29,'g','ice'],[485,33,'g','pale',1],[531,26,'g','white',1],[542,35,'f','white'],[551,26,'g','dark'],[578,31,'h','grey'],
 [578,44,'f','white'],[592,22,'f','sage','g'],[601,32,'g','sage'],[616,24,'f','grey'],[617,31,'f','pale'],[637,41,'h','slate',2],[641,23,'h','dark',2],
 [644,32,'x'],[651,35,'f','pale'],[656,25,'f','pale'],[667,41,'h','slate'],[669,27,'f','white'],[681,29,'f','white'],[722,14,'g','grey','g'],
 [724,29,'f','grey'],[730,10,'f','grey'],[744,27,'h','clay'],[770,22,'f','navy'],[796,20,'g','dark'],[806,43,'f','pale'],[812,19,'f','dark'],
 [867,14,'g','umber',2],[867,27,'g','dark',2],[900,16,'f','ice'],[920,49,'g','umber'],[975,33,'h','green'],[1016,21,'g','green'],[1195,24,'h','ice'],
 [1216,20,'g','ice',2],[1226,21,'g','ice',2],[1239,21,'g','ice',2],[1242,44,'g','steel'],[1253,22,'g','ice',2],[1289,20,'h','dark'],[1294,44,'g','grey'],
 [1323,23,'g','clay'],[1337,40,'g','white'],[1365,23,'g','steel'],[1372,38,'h','rust'],[1374,26,'f','grey'],[1382,25,'f','sage'],[1395,23,'h','steel'],
 [1413,31,'f','white'],[1417,21,'g','cream',1],[1420,47,'g','cream'],[1441,21,'f','pale'],[1448,32,'f','sage'],[1452,21,'h','navy'],[1456,32,'f','pale'],
 [1478,22,'g','dark'],[1481,33,'g','ash']
]
const SQUARES=new Set(['11_13','12_13','12_12','13_12','13_11','14_11'])
const middle=p=>p.reduce((a,q)=>[a[0]+q[0]/p.length,a[1]+q[1]/p.length],[0,0])
const inside=(p,x,z)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}

// An outline as rectangles that may overlap, the biggest first, in a frame along its longest side
function wings(ring){
 let best=[0];ring.forEach((a,i)=>{let b=ring[(i+1)%ring.length],l=hypot(b[0]-a[0],b[1]-a[1]);if(l>best[0])best=[l,(b[0]-a[0])/l,(b[1]-a[1])/l]})
 let O=middle(ring),U=[best[1],best[2]],K=CITY.kit(O,U,{sparse:1}),p=ring.map(q=>K.back(...q))
 let cuts=k=>{let v=p.map(q=>q[k]).sort((a,b)=>a-b),out=[v[0]];for(let x of v)if(x-out.at(-1)>.7)out.push(x);out[out.length-1]=v.at(-1);return out},D=cuts(0),E=cuts(1)
 let cell=D.slice(1).map((d,i)=>E.slice(1).map((e,j)=>inside(p,(D[i]+d)/2,(E[j]+e)/2))),done=cell.map(r=>r.map(()=>false)),out=[]
 for(;out.length<5;){let top=null
  for(let a=0;a<D.length-1;a++)for(let c=0;c<E.length-1;c++)for(let b=a+1;b<D.length;b++)for(let e=c+1;e<E.length;e++){
   let all=true,fresh=0;for(let i=a;i<b&&all;i++)for(let j=c;j<e;j++){if(!cell[i][j]){all=false;break}if(!done[i][j])fresh+=(D[i+1]-D[i])*(E[j+1]-E[j])}
   if(!all||fresh<7||min(D[b]-D[a],E[e]-E[c])<2.2)continue
   let score=fresh+.15*(D[b]-D[a])*(E[e]-E[c]);if(!top||score>top[0])top=[score,a,b,c,e]}
  if(!top)break
  let [,a,b,c,e]=top;for(let i=a;i<b;i++)for(let j=c;j<e;j++)done[i][j]=true;out.push([D[a],D[b],E[c],E[e]])}
 return {K,rects:out}}
// the side of a wing that looks at the avenue: [its name, from, to, where it lies, which way out]
const facing=(K,r)=>[['o-',r[0],r[1],r[2],-1],['o+',r[0],r[1],r[3],1],['d-',r[2],r[3],r[0],-1],['d+',r[2],r[3],r[1],1]].map(f=>{
 let m=(f[1]+f[2])/2,far=k=>abs(ROAD.back(...(f[0][0]==='o'?K.at(m,f[3]+f[4]*k):K.at(f[3]+f[4]*k,m)))[1]);return [far(0),far(0)-far(3),f]}).filter(q=>q[1]>1.8).sort((a,b)=>a[0]-b[0])[0]

function house(b,[s,o,kind,colour,more],all){
 let {K,rects}=wings(b[2]);if(!rects.length)return null
 let k=hash(s,o),col=ROOF[colour],floors=more>0?more:min(2,max(1,b[0])),wall=b.wall??b.paint??WALLS[floor(k*WALLS.length)],garage=more==='g',parts=[],hip=kind==='h',flat=kind==='f'
 let list=rects.map((r,i)=>{let size=min(r[1]-r[0],r[3]-r[2]),small=size<4.2,h=(garage?2.75:floors*2.95+.15)-(i&&small?.25:0)
  return {r,h,f:garage?1:floors,wall,col,...flat||small&&i?{roof:'flat',rim:.3}:{roof:hip?'hip':'gable',pitch:IRON.has(colour)?.42:.58,tile:IRON.has(colour)?9:11},...!flat&&small&&!i?{roof:'gable'}:{},win:garage?0:[2.9+k,.46+.1*hash(o,i),.85,2.25],...hash(o,s)<.4?{dark:1}:{}}})
 let front=list.map(w=>[w,facing(K,w.r)]).filter(q=>q[1]&&q[1][2][2]-q[1][2][1]>2.6).sort((a,b)=>a[1][0]-b[1][0])[0],stacks=[]
 if(front){let [w,[far,,[name,a,c,at,n]]]=front,m=(a+c)/2,long=c-a
  if(garage){let two=long>5.4;w.doors=(two&&long<8?[[name,m,4.8]]:two?[[name,m-1.8,2.6],[name,m+1.8,2.6]]:[[name,m,min(2.7,long-.6)]]).map(d=>[...d,2.2,k<.5?0x5a4636:0xdedbd2])}
  else{
   m+=(k-.5)*min(3,long*.3);w.front=[[name,m,[0x5a3a28,0x2f4a44,0x3a3f45,0x7a2f2a,0x2d4560][floor(hash(s,3)*5)]]]
   // a porch on posts along part of the front, where nothing is in its way
   let half=min(long/2-.2,2.4+2.2*hash(o,7)),deep=2.1,spot=(u,v)=>name[0]==='o'?K.at(u,at+n*v):K.at(at+n*v,u),from=max(a,m-half),to=min(c,m+half),room=far-deep-(o<0?ROAD.L:ROAD.R).wall(s)
   let clear=[0,.5,1].every(t=>[.6,deep+.5].every(v=>{let [x,z]=spot(from+(to-from)*t,v);return !all.some(q=>q!==b&&inside(q[2],x,z))&&!list.some(q=>q!==w&&K.inRect(...K.back(x,z),q.r))}))
   if(!flat&&floors===1&&room>1.2&&clear&&to-from>3.4&&hash(s,11)<.7)parts.push({r:name[0]==='o'?[from,to,min(at,at+n*deep),max(at,at+n*deep)]:[min(at,at+n*deep),max(at,at+n*deep),from,to],h:2.55,post:1,col})}}
 if(!flat&&!garage&&(list[0].r[1]-list[0].r[0])*(list[0].r[3]-list[0].r[2])>70){let r=list[0].r,wide=min(r[1]-r[0],r[3]-r[2]),along=r[1]-r[0]>=r[3]-r[2],d=(r[0]+r[1])/2,e=(r[2]+r[3])/2,off=(k<.5?-1:1)*(max(r[1]-r[0],r[3]-r[2])-wide)*.36
  stacks.push([along?d+off:d,along?e:e+off,list[0].h+wide/2*list[0].pitch+.75,wall])}
 let rows=K.rows({wings:[...list,...parts],stacks});return {rows,K,front:front&&!garage&&front}}

// bushes along the front of a house, on both sides of its door
const GREENS=[[0xd4ea86,0xb8d674,0xa6c668],[0xa2c468,0x8cb05a],[0xc8de80,0xb0cc70,0xfffdf0],[0x9cc070,0xc87fa0]]
function beds(b,{K,front},add){
 let [w,[,,[name,a,c,at,n]]]=front,door=w.front[0][1];if(name[0]!=='o'){K=CITY.kit(K.at(0,0),K.toWorld(0,1),{sparse:1});at=-at;n=-n} // the bed runs along the wall
 for(let [p,q] of [[a+.4,door-1.2],[door+1.2,c-.4]])if(q-p>2){let m=K.at((p+q)/2,at+n);add([...m,(q-p)/2+3,()=>K.bed(p,q,min(at+n*.5,at+n*1.5),max(at+n*.5,at+n*1.5),.8,GREENS[floor(hash(p,at)*GREENS.length)])])}}

CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||!SQUARES.has(i+'_'+j)||data.avenueHomes||!data.B)return;data.avenueHomes=true
 let x0=i*500,z0=j*500,mine=(x,z)=>x>=x0&&x<x0+500&&z>=z0&&z<z0+500,local=[...data.local||[]],gone=new Set,made=[]
 for(let row of HOUSES){let [s,o]=row,b=data.B.find(b=>!b.draw&&!b.front&&!gone.has(b)&&(([p,q])=>abs(p-s)<1.2&&abs(q-o)<1.2)(ROAD.back(...middle(b[2]))));if(!b)continue
  if(row[2]==='x'){gone.add(b);continue}
  let h=house(b,row,data.B);if(!h)continue
  gone.add(b);made.push(...h.rows);if(h.front)beds(b,h,p=>local.push(p))}
 data.B=data.B.filter(b=>!gone.has(b)).concat(made)
 // the drives go on from the gates to the first wall that is in their way
 let tar=[],kept=[]
 for(let [S,a,c] of ROAD.GATES){let from=S.wall((a+c)/2)+2.2,to=from,m=(a+c)/2,hit=o=>[a+.2,m,c-.2].some(s=>{let [x,z]=ROAD.spot(s,o*S.side);return data.B.some(b=>inside(b[2],x,z))||roadAt(x,z)[0]<.6});if(c-a<2)continue
  while(to<from+13&&!hit(to+.5))to+=.5
  if(to-from<1.5)continue
  let at=[from,(from+to)/2,to];tar.push(...CITY.lay.strip(at.map(o=>ROAD.spot(a-.1,o*S.side)),at.map(o=>ROAD.spot(c+.1,o*S.side)),hash(a,c)<.5?4:2));kept.push([S.side,a,c,from,to])}
 while(data.ground.length<GROUND.length)data.ground.push([[],[]])
 CITY.lay(data,tar,[x0,z0,x0+500,z0+500])
 data.trees=(data.trees||[]).filter(r=>{if(made.some(b=>inside(b[2],r[0],r[1])))return false;let [s,o]=ROAD.back(r[0],r[1]);return !kept.some(q=>o*q[0]>q[3]-1&&o*q[0]<q[4]+1&&s>q[1]-.8&&s<q[2]+.8)})
 // the two round water tanks behind the sports ground, with blue-green covers
 for(let [s,o] of [[1256.6,-25.4],[1256.2,-40.8]]){let [x,z]=ROAD.spot(s,o);if(mine(x,z))local.push([x,z,8,()=>{CITY.mason.level(gnd(x,z));CITY.mason.turned('trim',x,z,[[4.5,-1],[4.5,2.5],[4.6,2.55],[4.4,2.7],[.05,3]],20,[0xc9c6bc,0xc9c6bc,0x3d7a7c,0x3d7a7c]);furniture.push([x-1.5,z,x+1.5,z,3.4,false],[x,z-1.5,x,z+1.5,3.4,false])}])}
 data.local=local})
}
