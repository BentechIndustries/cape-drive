'use strict' // keeps the names of the functions below out of the game's own
// The Table Mountain Aerial Cableway: both stations, the buildings beside them, the ropes and the two round cabins, which can
// be ridden. Outlines and the line are from the map (OpenStreetMap through Overture). It has two cabins on double ropes and no
// masts, and the floor of a cabin turns round once on the way. The stations are stone buildings of 1929, renewed in 1997. Their
// heights, doors and windows are by eye. The real ride takes four to five minutes, this one two and a half.
{
const {sheet,quad4,upward,wall,crate,mesh,add,masonry,steel,plain,rod}=CITY.table.kit
const V=T.Vector3,FAR=9000
// The line of the floors of the cabins: from the dock of the lower station to that of the upper one. The ropes hang through.
const LOW={x:1673.5,z:3588.4,y:337},TOP={x:1660,z:4571,y:1060.3},SPAN=TOP.z-LOW.z,SAG=35,TRACK=4,R=2.15,TALL_=2.45,HANG=6.4
const lineAt=(t,side)=>({x:LOW.x+(TOP.x-LOW.x)*t+side*TRACK,y:LOW.y+(TOP.y-LOW.y)*t-4*SAG*t*(1-t),z:LOW.z+SPAN*t})
const TRIP=150,STAY=28,TURN=TRIP+STAY,ROCK=[1,.98,.94],ROOF=[.34,.34,.32],TIMBER=[.2,.13,.08],PANE=[.045,.065,.075],FLOOR=[.8,.8,.78]
const seeThrough=new T.MeshStandardMaterial({color:0x9fb6bd,roughness:.08,metalness:.1,transparent:true,opacity:.28,side:T.DoubleSide,envMapIntensity:1.2,depthWrite:false})

// ---------------------------------------------------------------- walls with openings, floors and roofs
// a wall from a to b between two heights. Holes are [from, to, foot, top, what], the first two along the wall and the others in
// real heights. What is 'open', 'glass' to look through, 'pane' of a closed building or 'door'.
function front(o,a,b,y0,y1,holes=[],s=o.rock,colour=ROCK,thick=.4){
 let l=hypot(b[0]-a[0],b[1]-a[1]),at=t=>[a[0]+(b[0]-a[0])*t/l,a[1]+(b[1]-a[1])*t/l],cuts=[0,...holes.flatMap(h=>[h[0],h[1]]),l].sort((p,q)=>p-q)
 for(let i=1;i<cuts.length;i++){let p=cuts[i-1],q=cuts[i];if(q-p<.01)continue
  let hole=holes.find(h=>h[0]<(p+q)/2&&h[1]>(p+q)/2),up=y0
  for(let h of holes.filter(h=>h[0]<(p+q)/2&&h[1]>(p+q)/2).sort((g,h)=>g[2]-h[2])){if(h[2]>up+.01)wall(s,at(p),at(q),[up,up],[h[2],h[2]],thick,colour);up=h[3]
   if(h[4]==='glass')wall(o.glass,at(p),at(q),[h[2],h[2]],[h[3],h[3]],.05,[1,1,1]);else if(h[4]!=='open')wall(o.plain,at(p),at(q),[h[2],h[2]],[h[3],h[3]],.14,h[4]==='door'?TIMBER:PANE)
   if(h[4]!=='open'&&h[4]!=='door')for(let t=p+1.2;t<q-.5;t+=1.2)wall(o.plain,at(t-.04),at(t+.04),[h[2],h[2]],[h[3],h[3]],.2,[.13,.14,.14])}
  if(y1>up+.01)wall(s,at(p),at(q),[up,up],[y1,y1],thick,colour)}}
// a flat piece in any outline, seen from above and below
function slab(s,p,y,thick,colour){
 let q=p.map(v=>new T.Vector2(...v));for(let t of T.ShapeUtils.triangulateShape(q,[])){let [a,b,c]=t.map(i=>p[i]),turn=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])>0;if(!turn)[b,c]=[c,b]
  for(let [Y,list] of [[y,[a,b,c]],[y-thick,[a,c,b]]])for(let v of list){s.p.push(v[0],Y,v[1]);s.u.push(v[0]*.4,v[1]*.4);s.c.push(...colour)}}
 p.forEach((a,i)=>{let b=p[(i+1)%p.length];wall(s,a,b,[y-thick,y-thick],[y,y],.04,colour)})}
// a closed building: windows all round, as many rows as there are floors above the ground, and one door
function house(o,p,y,floors,colour,s=o.rock,rise=3.2){
 let top=y+floors*rise+.4,door=0;p.forEach((a,i)=>{let b=p[(i+1)%p.length];if(hypot(b[0]-a[0],b[1]-a[1])>hypot(p[(door+1)%p.length][0]-p[door][0],p[(door+1)%p.length][1]-p[door][1]))door=i})
 p.forEach((a,i)=>{let b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor((l-.8)/2.9),holes=[]
  let ground=Math.min(gnd(...a),gnd(...b)),high=Math.max(gnd(...a),gnd(...b))
  for(let k=0;k<n;k++){let m=l*(k+.5)/n;for(let f=0;f<floors;f++){let Y=y+f*rise;if(Y+1<high+.4)continue;holes.push(i===door&&k===n>>1&&Math.abs(high-Y)<1?[m-.95,m+.95,high,Y+2.5,'door']:[m-.85,m+.85,Y+1,Y+2.4,'pane'])}}
  front(o,a,b,ground-1,top+.45,holes,s,colour)})
 slab(o.plain,p,top,.3,ROOF)}
// a flight of real steps from one point up to another, with a wall on its open side
function flight(o,a,b,y0,y1,wide,side){
 let n=Math.ceil((y1-y0)/.178),dx=(b[0]-a[0])/n,dz=(b[1]-a[1])/n;for(let i=0;i<n;i++)wall(o.rock,[a[0]+dx*i,a[1]+dz*i],[b[0],b[1]],[y0+(y1-y0)*i/n-(i?0:.6),y0+(y1-y0)*i/n-(i?0:.6)],[y0+(y1-y0)*(i+1)/n,y0+(y1-y0)*(i+1)/n],wide,FLOOR)
 let l=hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l*side*(wide/2+.12),nz=(b[0]-a[0])/l*side*(wide/2+.12);wall(o.rock,[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[y0-.8,y0-.8],[y0+1.05,y1+1.05],.24,ROCK)}

// ---------------------------------------------------------------- the upper station
function upper(o){
 let y=TOP.y,h=y+9,foot=y-6,p=[[1651.6,4575.5],[1667.8,4575.8],[1667.3,4600],[1662.5,4601.3],[1659.3,4604.8],[1651.2,4597.3]],bay=side=>TOP.x+side*TRACK-1651.6
 front(o,p[0],p[1],foot,h,[...[-1,1].map(s=>[bay(s)-1.1,bay(s)+1.1,y,y+2.6,'open']),...[-1,1].map(s=>[bay(s)-1.1,bay(s)+1.1,y+3.2,y+5.4,'glass']),[bay(0)-1.6,bay(0)+1.6,y+1,y+5.4,'glass']])
 front(o,p[1],p[2],foot,h,[...[2.5,7.5,13,18].map(k=>[k,k+3,y+1,y+4,'glass'])]);front(o,p[2],p[3],y-1,h);front(o,p[3],p[4],y-1,h,[[1.2,3.4,y,y+2.6,'open']]);front(o,p[4],p[5],y-2,h,[[2,5,y+1,y+4,'glass'],[6.5,9.5,y+1,y+4,'glass']]);front(o,p[5],p[0],foot,h,[2,7,12,17].map(k=>[k,k+3,y+1,y+4,'glass']))
 slab(o.rock,p,y,.5,FLOOR);slab(o.plain,p,h-.5,.4,ROOF)
 slab(o.rock,[[1652,4573.2],[1668,4573.2],[1668,4575.6],[1652,4575.6]],y,.45,FLOOR) // the landing, and railings between the docks
 for(let [a,b] of [[1652.1,1654.9],[1657.1,1662.9],[1665.1,1667.9]])o.rail([[a,4573.3],[b,4573.3]],y);for(let x of [1652.1,1667.9])o.rail([[x,4573.3],[x,4575.5]],y)
 slab(o.plain,[[1652.2,4567],[1667.8,4567],[1667.8,4576],[1652.2,4576]],h-.6,.4,ROOF)} // the roof reaches out over the cabins
const CAFE=[[1687.3,4655.7],[1681.7,4654.2],[1683.3,4661.4],[1688,4662.9],[1689.1,4666.9],[1698.5,4671.1],[1695.2,4675.1],[1696.5,4677.5],[1692.1,4681.1],[1693.6,4683.5],[1694.1,4686.8],[1693.1,4691],[1702.9,4694.1],[1707.4,4698.7],[1709.2,4690.7],[1708.4,4686.4],[1708.8,4682.6],[1705.8,4675],[1710.6,4672.2],[1708.4,4668.3],[1704.6,4664.4],[1695.5,4659.4],[1696.2,4658]]
const SHOP=[[1677.8,4666.1],[1675.4,4674.4],[1686.4,4677.4],[1688.7,4669.3]],TERRACE=[[1693.1,4691],[1690.6,4695.1],[1698.2,4702.3],[1700.3,4693.1]]

// ---------------------------------------------------------------- the lower station
const TICKETS=[[1667.9,3580.7],[1635.6,3558.3],[1633.1,3555.9],[1630.7,3561.2],[1616.6,3549.5],[1614.3,3552.7],[1622.7,3561.6],[1634.9,3568.5],[1634,3572],[1653.4,3585.4],[1655.3,3582.6],[1663,3587.9]]
function lower(o){
 let y=LOW.y,h=y+9,W=[1664.3,3581],E=[1693.8,3581],bay=s=>LOW.x+s*TRACK,X=1677.2
 let row=(Y,from=0,to=9)=>Array.from({length:9},(_,i)=>i).filter(i=>i>=from&&i<=to).map(i=>[1+i*3.15,3+i*3.15,Y,Y+1.7,'pane'])
 front(o,W,E,327,h,[...row(329.9,5),...row(333.4,5),[X-1.4-W[0],X+1.4-W[0],y,y+2.9,'open'],...[0,1,2,5,6,7,8].map(i=>[1+i*3.15,3+i*3.15,y+1,y+4.4,'glass'])]) // to the road
 front(o,E,[1693.8,3591],327,h,[[1.4,4,y+1,y+4.4,'glass'],[6,8.6,y+1,y+4.4,'glass']])
 front(o,W,[1664.3,3591],327,h,[[1.4,4,y+1,y+4.4,'glass']])
 // the cabins leave between two walls, under the open sky
 for(let x of [1664.3,1693.8])wall(o.rock,[x,3591],[x,3604],[327,327],[y+6,y+8],.4,ROCK)
 slab(o.rock,[W,E,[1693.8,3586.2],[1664.3,3586.2]],y,.6,FLOOR);front(o,[1664.3,3586],[1693.8,3586],328,y-.6) // the hall ends at the docks, which are open to the mountain
 slab(o.plain,[W,E,[1693.8,3591],[1664.3,3591]],h-.5,.4,ROOF)
 for(let [a,b] of [[1664.6,bay(-1)-1.1],[bay(-1)+1.1,bay(1)-1.1],[bay(1)+1.1,1693.5]])o.rail([[a,3586.05],[b,3586.05]],y)
 for(let x of [1684,1689])wall(o.rock,[x,3590.4],[x+.6,3590.4],[330,330],[h-.9,h-.9],.6,ROCK)
 let g=gnd(1694.4,3578.6);flight(o,[1694.4,3578.9],[1679.4,3578.9],g,y,2.6,1);slab(o.rock,[[1674.2,3577.6],[1679.45,3577.6],[1679.45,3580.9],[1674.2,3580.9]],y,.5,FLOOR);front(o,[1674.4,3577.7],[1679.4,3577.7],327,y+1.05,[],o.rock,ROCK,.24);front(o,[1674.3,3577.6],[1674.3,3580.9],327,y+1.05,[],o.rock,ROCK,.24)
 let q=TICKETS;q.forEach((a,i)=>{let b=q[(i+1)%q.length],l=hypot(b[0]-a[0],b[1]-a[1]),lo=Math.min(gnd(...a),gnd(...b)),hi=Math.max(gnd(...a),gnd(...b)),n=Math.floor(l/3.4),holes=[];for(let k=0;k<n;k++){let m=l*(k+.5)/n,Y=lo+(hi-lo)*(i<6?.5:1);holes.push(i<6&&k%3===1?[m-1,m+1,Y+.05,Y+2.4,'door']:[m-1.05,m+1.05,Y+1,Y+2.4,'pane'])}front(o,a,b,lo-1,336.6,holes)});slab(o.plain,q,336.2,.3,ROOF)}

// ---------------------------------------------------------------- a cabin: a round room with a floor that turns
const SIDES=20,ringAt=(i,r)=>[r*sin((i+.5)*2*PI/SIDES),r*cos((i+.5)*2*PI/SIDES)]
const gap=i=>i===SIDES-1||i===0||i===1||i===SIDES-2?1:i===SIDES/2-1||i===SIDES/2||i===SIDES/2+1||i===SIDES/2-2?-1:0 // 1 is the door towards the summit, -1 the one towards the city
function cabinShape(){
 let body=sheet(),glass=sheet(),WHITE=[.8,.82,.82],BLUE=[.03,.12,.27],DARK=[.05,.055,.06]
 let band=(s,r0,y0,r1,y1,c,skip)=>{for(let i=0;i<SIDES;i++){if(skip&&gap(i))continue;let [a,b]=ringAt(i-1,r0),[d,e]=ringAt(i,r0),[f,g]=ringAt(i,r1),[h,k]=ringAt(i-1,r1);quad4(s,[a,y0,b],[d,y0,e],[f,y1,g],[h,y1,k],c);quad4(s,[d,y0,e],[a,y0,b],[h,y1,k],[f,y1,g],c.map(v=>v*.8))}}
 band(body,1.5,-.42,R,-.08,DARK);band(body,R,-.08,R,.35,BLUE,true);band(body,R,.35,R,1,WHITE,true);band(glass,R,1,R,2.12,[1,1,1],true);band(body,R,2.12,R,TALL_,WHITE);band(body,R,TALL_,.9,TALL_+.32,WHITE);band(body,.9,TALL_+.32,.05,TALL_+.36,WHITE);band(body,.05,-.42,1.5,-.42,DARK);band(body,R,2.2,.05,2.2,[.6,.62,.62])
 for(let i=0;i<SIDES;i+=2){let [x,z]=ringAt(i,R);wall(body,[x-.03,z],[x+.03,z],[1,1],[2.12,2.12],.06,DARK)}
 // the arm up to the carriage that runs on the two ropes
 wall(body,[-.16,0],[.16,0],[TALL_+.3,TALL_+.3],[HANG+.1,HANG+.1],.5,[.35,.38,.4]);wall(body,[-.45,-1.9],[-.45,1.9],[HANG-.12,HANG-.12],[HANG+.32,HANG+.32],.16,[.35,.38,.4]);wall(body,[.45,-1.9],[.45,1.9],[HANG-.12,HANG-.12],[HANG+.32,HANG+.32],.16,[.35,.38,.4]);wall(body,[-.5,0],[.5,0],[HANG,HANG],[HANG+.2,HANG+.2],.4,[.35,.38,.4])
 let floor=sheet();for(let i=0;i<SIDES;i++){let [a,b]=ringAt(i-1,R-.03),[c,d]=ringAt(i,R-.03);quad4(floor,[0,0,0],[a,0,b],[c,0,d],[0,0,0],i%2?[.13,.14,.15]:[.17,.18,.19])}
 let doors=[1,-1].map(k=>{let s=sheet(),g=sheet();for(let i=0;i<SIDES;i++)if(gap(i)===k){let [a,b]=ringAt(i-1,R-.02),[d,e]=ringAt(i,R-.02);for(let [t,y0,y1,c] of [[s,-.05,1,WHITE],[g,1,2.12,[1,1,1]]]){quad4(t,[a,y0,b],[d,y0,e],[d,y1,e],[a,y1,b],c);quad4(t,[d,y0,e],[a,y0,b],[a,y1,b],[d,y1,e],c.map(v=>v*.8))}}return [s,g]})
 return {body,glass,floor,doors}}
let built=null,line=null,clock=TRIP+STAY/2,shapes=null
const ease=t=>{let e=.07;return t<e?t*t/(2*e*(1-e)):t>1-e?1-(1-t)*(1-t)/(2*e*(1-e)):(t-e/2)/(1-e)}
// how far up the first cabin is, 0 to 1. The other one is as far down.
const ofFirst=()=>{let u=clock%(2*TURN);return u<TRIP?ease(u/TRIP):u<TURN?1:u<TURN+TRIP?1-ease((u-TURN)/TRIP):0}
const cabins=[-1,1].map(side=>({side,half:[R+.4,R+.4],tall:TALL_+.6,matrix:new Float32Array(16),r:0,speed:0,s:'',cable:true,x:0,y:0,z:0,gone:false,
 shape(o,tri){
  let {body,floor,doors}=shapes,put=p=>{for(let i=0;i<p.length;i+=9)tri(p[i]+o.x,p[i+1]+o.y,p[i+2]+o.z,p[i+3]+o.x,p[i+4]+o.y,p[i+5]+o.z,p[i+6]+o.x,p[i+7]+o.y,p[i+8]+o.z)}
  put(body.p);put(floor.p);put(shapes.glass.p);doors.forEach((d,i)=>{if(o.at!==(i?0:1)){put(d[0].p);put(d[1].p)}})}}))
// the gates at the four docks: shut while no cabin stands there
const gates=[]
function build(){
 shapes=cabinShape();built=[]
 let o={rock:sheet(),glass:sheet(),plain:sheet(),bars:[],rail(p,y){for(let i=1;i<p.length;i++)for(let r of [.35,.7,1.05])this.bars.push([p[i-1][0],y+r,p[i-1][1],p[i][0],y+r,p[i][1],r>1?.06:.03]);for(let i=1;i<p.length;i++){let l=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]),n=Math.max(1,Math.round(l/1.5));for(let k=0;k<=n;k++){let x=p[i-1][0]+(p[i][0]-p[i-1][0])*k/n,z=p[i-1][1]+(p[i][1]-p[i-1][1])*k/n;this.bars.push([x,y,z,x,y+1.05,z,.05])}}}}
 let finish=()=>{let list=[mesh(o.rock,masonry,true,true,FAR),mesh(o.plain,plain,true,true,FAR),mesh(o.glass,seeThrough,true,false,700)]
  let q=new T.InstancedMesh(rod,steel,o.bars.length),a=new V,b=new V,up=new V(0,1,0);o.bars.forEach(([x,y,z,u,v,w,t],i)=>{a.set(x,y,z);b.set(u,v,w).sub(a);let l=b.length();dummy.position.copy(a).addScaledVector(b,.5);dummy.quaternion.setFromUnitVectors(up,b.divideScalar(l));dummy.scale.set(t,l,t);dummy.updateMatrix();q.setMatrixAt(i,dummy.matrix)});q.computeBoundingSphere();list.push(add(q,true,true,300))
  built.push(...list.filter(Boolean));o.rock=sheet();o.glass=sheet();o.plain=sheet();o.bars=[]}
 upper(o);house(o,CAFE,1060.9,1,ROCK,o.rock,3.6);house(o,SHOP,1060.8,1,ROCK);house(o,TERRACE,1060.4,1,ROCK,o.rock,2.8);finish();lower(o);finish()
 // the ropes: two to run on and one that pulls, for each cabin
 let n=48,p=[];line=new T.LineBasicMaterial({color:0x33383a,transparent:true,opacity:.75})
 for(let side of [-1,1])for(let [e,h] of [[-.45,HANG-.12],[.45,HANG-.12],[0,HANG-.4]])for(let i=0;i<n;i++)for(let k of [i,i+1]){let t=-.012+1.017*k/n,q=lineAt(t,side);p.push(q.x+e,q.y+h,q.z)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));let ropes=new T.LineSegments(g,line);g.computeBoundingSphere();ropes.userData={still:true,solid:false};S.add(ropes);built.push(ropes)
 for(let c of cabins){
  let group=c.o=new T.Group;group.userData.solid=false
  let part=(s,m)=>{let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(s.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(s.u,2));g.setAttribute('color',new T.Float32BufferAttribute(s.c,3));g.computeVertexNormals();let q=new T.Mesh(g,m);q.userData={solid:false,still:true};q.castShadow=m===plain;group.add(q);return q}
  part(shapes.body,plain);part(shapes.glass,seeThrough);c.floor=part(shapes.floor,plain);c.doors=shapes.doors.map(([s,g])=>[part(s,plain),part(g,seeThrough)]);group.userData.still=true;S.add(group)}
 for(let [end,z] of [[0,3586.05],[1,4573.3]])for(let c of cabins){
  let q=lineAt(end,c.side),s=sheet();for(let k=0;k<=6;k++)wall(s,[q.x-1.1+k*.36,z],[q.x-1.06+k*.36,z],[q.y+.05,q.y+.05],[q.y+1.1,q.y+1.1],.04,[.3,.32,.33]);wall(s,[q.x-1.1,z],[q.x+1.1,z],[q.y+1.05,q.y+1.05],[q.y+1.12,q.y+1.12],.06,[.3,.32,.33])
  let m=mesh(s,plain,false,true,250),t=[];for(let i=0;i<s.p.length;i+=9)t.push([s.p.slice(i,i+9),i%2?0:0]);gates.push({x:q.x,z,r:1.4,end,c,m,solids(){return c.at===end?[]:t}});onfoot.movers.push(gates.at(-1))}}
function move(dt,x,z){
 if(!built){if(hypot(x-1668,z-4080)>4500)return;build()}
 clock+=dt;let up=ofFirst(),B=new T.Matrix4
 for(let c of cabins){
  let t=c.side<0?up:1-up,q=lineAt(t,c.side),was=c.y;c.x=q.x;c.y=q.y;c.z=q.z;c.t=t;c.at=t===0?0:t===1?1:-1
  c.r=t*2*PI;c.s=q.z.toFixed(4)+c.at;c.speed=0
  B.makeRotationY(c.r).setPosition(q.x,q.y,q.z);B.toArray(c.matrix)
  c.o.position.set(q.x,q.y,q.z);c.floor.rotation.y=c.r;c.doors.forEach((d,i)=>{for(let m of d)m.visible=c.at!==(i?0:1)});c.o.visible=hypot(q.x-x,q.z-z)<4000
  if(walk&&hypot(q.x-person.x,q.z-person.z)<45)onfoot.trains.push(c)}
 // a line is never thinner than a dot of the screen, so from the city the ropes fade instead
 {let k=clamp((z-LOW.z)/SPAN,0,1),d=hypot(x-1667,z-LOW.z-k*SPAN);line.opacity=clamp(330/(d+1),.05,.8)}
 for(let g of gates)g.m.visible=g.c.at!==g.end}
let step=CITY.trainStep;CITY.trainStep=(dt,x,z)=>{step(dt,x,z);move(Math.min(dt,.12),x,z)}
{let distance=CITY.distance;CITY.distance=(x,z)=>{if(!built)move(0,x,z);distance(x,z)}} // while the game stands still, such as on the loading screen
CITY.cableway={cabins,set:t=>clock=t,move} // for tests: 0 is the first cabin setting out from below

// the blocks the map would put there, and anything that grows in the way
const HOUSES=[[1614,3549,1703,3606],[1650,4574,1711,4703]]
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='tafelberg')return
 let mid=p=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length],inside=([x,z],m=0)=>HOUSES.some(b=>x>b[0]-m&&z>b[1]-m&&x<b[2]+m&&z<b[3]+m)
 data.B=data.B.filter(b=>!(b[1]>50&&inside(mid(b[2]))));if(data.trees)data.trees=data.trees.filter(t=>!inside(t,4)&&!(Math.abs(t[0]-1671)<9&&t[1]>3580&&t[1]<3700))})
{let clear=CITY.clearing;CITY.clearing=(x,z)=>HOUSES.some(b=>x>b[0]-2&&z>b[1]-2&&x<b[2]+2&&z<b[3]+2)||clear?.(x,z)}
}
