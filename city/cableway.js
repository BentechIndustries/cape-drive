'use strict' // keeps the names of the functions below out of the game's own
// The Table Mountain Aerial Cableway: both stations, the buildings beside them, the ropes and the two round cabins, which can
// be ridden. Outlines and the line are from the map (OpenStreetMap through Overture). It has two cabins on double ropes and no
// masts, and the floor of a cabin turns round once on the way. The front of the lower station, the queue shelters, the kiosks and
// the old stone tea room follow Street View of 2015 to 2022, and the back of the lower station with its two docks and the courtyard
// between them, the roofs and the parasols an aerial picture. They were looked at only: nothing is copied from them. The insides and
// the cabins are by eye. The real ride takes four to five minutes, this one two and a half.
{
const {sheet,quad4,upward,wall,crate,parasol,mesh,add,masonry,timber,steel,plain,bricks,stuff,rod}=CITY.table.kit
const V=T.Vector3,FAR=9000
// The line of the floors of the cabins: from the docks of the lower station to those of the upper one. The ropes hang through. The
// docks below are further apart, so the two lines draw together on the way up: `half` is half the distance between them.
const LOW={x:1678.4,z:3599.8,y:340.4,half:10.2},TOP={x:1660,z:4571,y:1060.3,half:4},SPAN=TOP.z-LOW.z,SAG=35,R=2.15,TALL_=2.45,HANG=6.4
const lineAt=(t,side)=>({x:LOW.x+(TOP.x-LOW.x)*t+side*(LOW.half+(TOP.half-LOW.half)*t),y:LOW.y+(TOP.y-LOW.y)*t-4*SAG*t*(1-t),z:LOW.z+SPAN*t})
const TRIP=150,STAY=28,TURN=TRIP+STAY,ROCK=[1,.98,.94],ROOF=[.34,.34,.32],TIMBER=[.2,.13,.08],PANE=[.045,.065,.075],FLOOR=[.8,.8,.78]
const seeThrough=new T.MeshStandardMaterial({color:0x9fb6bd,roughness:.08,metalness:.1,transparent:true,opacity:.28,side:T.DoubleSide,envMapIntensity:1.2,depthWrite:false})

// small pictures drawn here: roughcast, ivy, and roofs of slates or tiles in rows
const picture=(n,draw)=>{let cv=document.createElement('canvas');cv.width=cv.height=n;let k=0;draw(cv.getContext('2d'),()=>hash(k++,73),n);let t=CITY.drawnOnce(new T.CanvasTexture(cv));t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
const roughcast=stuff(picture(128,(g,R,n)=>{g.fillStyle='#a9a59b';g.fillRect(0,0,n,n);for(let i=0;i<5200;i++){g.fillStyle=R()<.5?'rgba(70,67,60,.13)':'rgba(232,228,216,.13)';g.fillRect(R()*n,R()*n,1+R()*1.6,1+R()*1.6)}}),1)
const ivy=stuff(picture(256,(g,R,n)=>{g.fillStyle='#2c3a16';g.fillRect(0,0,n,n);for(let i=0;i<2300;i++){let x=R()*n,y=R()*n,w=5+R()*7,a=R()*6.3;g.fillStyle=`hsl(${62+R()*24},${44+R()*22}%,${21+R()*R()*32+i/2300*12}%)`;for(let u of [0,-n,n])for(let v of [0,-n,n]){g.beginPath();g.ellipse(x+u,y+v,w*.6,w*.45,a,0,7);g.fill()}}}),1)
const slates=stuff(picture(128,(g,R,n)=>{g.fillStyle='#4e4a48';g.fillRect(0,0,n,n);for(let j=0;j<8;j++)for(let i=-1;i<8;i++){g.fillStyle=`hsl(${8+R()*30},${3+R()*6}%,${38+R()*16}%)`;g.fillRect(i*16+(j%2)*8+.6,j*16,14.8,14.6);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(i*16+(j%2)*8,j*16+13,16,2.4)}}),1)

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
 slab(o.plain,p,top,.3,[.27,.27,.26])}

// ---------------------------------------------------------------- the upper station
// A tall block of grey-brown roughcast right on the edge, with a ledge at every floor and few windows. It steps down in tiers
// towards the summit, and one more floor shows below on the side of the cliff.
const EARTHY=[.84,.75,.64],LEDGE=[.95,.86,.75]
function upper(o){
 let y=TOP.y,h=y+8.9,foot=y-9,g=o.render,A=[1651.6,4575.5],B=[1667.8,4575.8],C=[1667.45,4592],D=[1651.4,4592],p=[C,[1667.3,4600],[1662.5,4601.3],[1659.3,4604.8],[1651.2,4597.3],D],bay=side=>TOP.x+side*TOP.half-A[0]
 let ledge=(pts,Y,tall=.3,out=.55)=>pts.slice(1).forEach((b,i)=>{let a=pts[i],l=hypot(b[0]-a[0],b[1]-a[1]),k=.2/l;wall(g,[a[0]-(b[0]-a[0])*k,a[1]-(b[1]-a[1])*k],[b[0]+(b[0]-a[0])*k,b[1]+(b[1]-a[1])*k],[Y,Y],[Y+tall,Y+tall],out,LEDGE)})
 // ---- the block with the docks: two tall dark bays towards the city, where the ropes come in
 front(o,A,B,foot,h,[-1,1].flatMap(s=>[[bay(s)-1.1,bay(s)+1.1,y,y+2.6,'open'],[bay(s)-1.9,bay(s)+1.9,y+3,y+7.4,'pane']]),g,EARTHY)
 front(o,B,C,foot,h,[[2,3.3,y-4.3,y-2.4,'pane'],[5.6,6.9,y-4.3,y-2.4,'pane'],[9.4,10.7,y-4.3,y-2.4,'pane'],[1.6,4.2,y+1.2,y+2,'glass'],[6,7.4,y+.1,y+2.5,'glass'],[8.6,9.7,y+1,y+2.3,'glass'],[11.2,15.2,y+1.3,y+2,'glass'],[3,4.2,y+4.3,y+5.6,'glass'],[7.2,8.8,y+4,y+6,'glass'],[12.4,13.6,y+4.3,y+5.6,'glass']],g,EARTHY)
 front(o,D,A,foot,h,[[2,3.2,y+1.1,y+2.3,'glass'],[5,8.6,y+1.3,y+2.1,'glass'],[11,12.2,y+1.1,y+2.3,'glass'],[3.6,4.8,y+4.3,y+5.6,'glass'],[9.8,11,y+4.3,y+5.6,'glass'],[6,7.2,y-4,y-2.4,'pane']],g,EARTHY)
 front(o,C,D,y+3.6,h,[],g,EARTHY)
 slab(o.plain,[A,B,C,D],y+8.6,.4,ROOF)
 ledge([B,C],y-.75,.4);for(let Y of [y+3.05,y+6.9])ledge([D,A,B,C],Y,.28);ledge([A,B,C,D,A],h,.22,.62)
 {let q=[[1652.2,4582.6],[1666.9,4582.6],[1666.7,4591.4],[1652,4591.4]];q.forEach((a,i)=>front(o,a,q[(i+1)%4],y+8.6,y+10.6,i===1?[[3,4.4,y+9.2,y+10,'pane']]:[],g,EARTHY));slab(o.plain,q,y+10.4,.3,ROOF);ledge([...q,q[0]],y+10.6,.2,.6)}
 // ---- the tiers towards the summit, with the way out
 front(o,p[0],p[1],foot,y+4.3,[[1.6,2.9,y+1,y+2.3,'glass'],[4.6,5.9,y+1,y+2.3,'glass']],g,EARTHY);front(o,p[1],p[2],y-2,y+4.3,[[1.4,3.2,y+.9,y+2.3,'pane']],g,EARTHY);front(o,p[2],p[3],y-1,y+4.3,[[1.2,3.4,y,y+2.6,'open']],g,EARTHY)
 front(o,p[3],p[4],y-3,y+4.3,[[2,4.4,y+1,y+2.4,'glass'],[6.4,8.8,y+1,y+2.4,'glass']],g,EARTHY);front(o,p[4],p[5],foot,y+4.3,[[1.6,3.4,y+1,y+2.4,'glass']],g,EARTHY)
 slab(o.plain,p,y+4,.35,ROOF);ledge(p,y+4.3,.22,.6);ledge(p,y+2.95,.26)
 {let q=[[1666.3,4592.2],[1666.2,4596.4],[1653,4596.4],[1653,4592.2]];front(o,q[0],q[1],y+4,y+6.9,[[1.2,2.8,y+4.9,y+6.1,'pane']],g,EARTHY);front(o,q[1],q[2],y+4,y+6.9,[[3,4.6,y+4.9,y+6.1,'pane'],[8.4,10,y+4.9,y+6.1,'pane']],g,EARTHY);front(o,q[2],q[3],y+4,y+6.9,[],g,EARTHY);slab(o.plain,q,y+6.7,.3,ROOF);ledge(q,y+6.9,.2,.6)}
 // ---- the floor of the hall, the landing, and railings between the docks
 slab(g,[A,B,...p],y,.5,CONCRETE)
 slab(g,[[1652,4573.2],[1668,4573.2],[1668,4575.6],[1652,4575.6]],y,.45,CONCRETE)
 for(let [a,b] of [[1652.1,1654.9],[1657.1,1662.9],[1665.1,1667.9]])o.rail([[a,4573.3],[b,4573.3]],y);for(let x of [1652.1,1667.9])o.rail([[x,4573.3],[x,4575.5]],y)
 for(let s of [-1,1])for(let e of [-.45,.45])wall(o.plain,[TOP.x+s*TOP.half+e,4569.6],[TOP.x+s*TOP.half+e,4575.6],[y+HANG+.45,y+HANG+.45],[y+HANG+.75,y+HANG+.75],.22,[.3,.31,.32]) // steel arms over the docks, that the ropes hang from
 o.rail([[1668.4,4581.9],[1668.4,4583.3]],y,.17) // the shallow balcony before the door on the side of the cliff
 // ---- masts and boxes on the roof
 for(let [x,z,t] of [[1653,4577,3.2],[1655.5,4579,2.1],[1660,4577.4,3.8],[1664,4578,2.4],[1667.1,4576.5,2.9],[1667.2,4579.4,1.9],[1654,4584,3.4],[1658.6,4588.8,4.4],[1663.5,4585,2.7],[1665.6,4590,3.6]]){let Y=z<4582.6?h:y+10.6;o.bars.push([x,Y-.4,z,x,Y+t,z,.05])}
 for(let [x,z,w,t,d] of [[1657.6,4579.6,1.8,1,1.3],[1662,4579.8,1.1,1.3,1.1]])crate(o.plain,x,h-.3,z,w,t,d,0,[.42,.42,.4])}
const CAFE=[[1687.3,4655.7],[1681.7,4654.2],[1683.3,4661.4],[1688,4662.9],[1689.1,4666.9],[1698.5,4671.1],[1695.2,4675.1],[1696.5,4677.5],[1692.1,4681.1],[1693.6,4683.5],[1694.1,4686.8],[1693.1,4691],[1702.9,4694.1],[1707.4,4698.7],[1709.2,4690.7],[1708.4,4686.4],[1708.8,4682.6],[1705.8,4675],[1710.6,4672.2],[1708.4,4668.3],[1704.6,4664.4],[1695.5,4659.4],[1696.2,4658]]
const SHOP=[[1677.8,4666.1],[1675.4,4674.4],[1686.4,4677.4],[1688.7,4669.3]],TERRACE=[[1693.1,4691],[1690.6,4695.1],[1698.2,4702.3],[1700.3,4693.1]]

// a pitched roof of tiles or slates over four corners. The ridge runs from the middle of the side b-c to that of d-a. Its ends are gables.
const TILE=[.46,.33,.25],SLATE=[.68,.72,.78],METAL=[.2,.24,.285]
function tiled(o,a,b,c,d,y,rise,colour,over=.45,ends=true,s=o.slate){
 let mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],e=mid(d,a),f=mid(b,c),l=hypot(f[0]-e[0],f[1]-e[1]),u=[(f[0]-e[0])/l,(f[1]-e[1])/l],P=(q,t)=>[q[0]+u[0]*t,q[1]+u[1]*t],ridge=y+rise
 for(let [p,q] of [[a,b],[d,c]]){let w=hypot(p[0]-e[0],p[1]-e[1]),out=[(p[0]-e[0])/w*over,(p[1]-e[1])/w*over],low=y-rise*over/w,k=ends?over:0,A=P(p,-k),B=P(q,k),E=P(e,-k),G=P(f,k)
  let v=[[A[0]+out[0],low,A[1]+out[1]],[B[0]+out[0],low,B[1]+out[1]],[G[0],ridge,G[1]],[E[0],ridge,E[1]]],L=hypot(w,rise)
  let t=[[0,0],[l,0],[l,L],[0,L]];for(let [way,shade] of [[[0,1,2,0,2,3],1],[[0,2,1,0,3,2],.5]])for(let i of way){s.p.push(...v[i]);s.u.push(t[i][0]*.42,t[i][1]*.42);s.c.push(...colour.map(v=>v*shade))}}
 if(ends)for(let [p,q] of [[a,d],[b,c]]){let m=mid(p,q);both(o.plain,[p[0],y-.1,p[1]],[q[0],y-.1,q[1]],[m[0],ridge-.05,m[1]],[m[0],ridge-.05,m[1]],[.7,.69,.65])}}
// The old tea room of 1930, now the shop: rubble walls, a steep slate roof between two stone gables, a tall chimney on the
// gable towards the sea and a small round bay under a pointed roof beside it
function tearoom(o){
 let [a,b,c,d]=SHOP,y=1060.9,eaves=y+2.7,rise=5.1,mid=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],w=mid(a,b),e=mid(d,c),OAK=[.33,.17,.06]
 front(o,a,d,y-2,eaves,[[3.6,5,y+.9,y+2.1,'pane'],[6.4,7.8,y+.9,y+2.1,'pane'],[9.2,10.3,y,y+2.15,'door']]);front(o,b,c,y-2,eaves,[[1.4,3.4,y+.9,y+2.2,'pane'],[4.7,6.7,y+.2,y+2.3,'door'],[8,10,y+.9,y+2.2,'pane']])
 for(let [p,q,m] of [[a,b,w],[d,c,e]]){front(o,p,q,y-2,eaves);for(let [s,t] of [[p,m],[m,q]])wall(o.rock,s,t,[eaves,eaves],s===m?[eaves+rise+.45,eaves+.45]:[eaves+.45,eaves+rise+.45],.5,ROCK)}
 tiled(o,a,d,c,b,eaves,rise,SLATE,.35,false)
 let u=[(w[0]-e[0])/hypot(w[0]-e[0],w[1]-e[1]),(w[1]-e[1])/hypot(w[0]-e[0],w[1]-e[1])],x=w[0]+u[0]*.45,z=w[1]+u[1]*.45,turn=Math.atan2(u[0],u[1]);crate(o.rock,x,y-1.5,z,1.9,8.4,1.3,turn,ROCK);crate(o.rock,x,y+6.9,z,1.35,4,1,turn,ROCK);crate(o.plain,x,y+10.9,z,1.6,.18,1.25,turn,[.3,.29,.26]);crate(o.plain,x,y+11.08,z,.4,.45,.4,turn,[.2,.1,.06])
 let bx=a[0]+.5,bz=a[1]-.7,n=8,P=(i,r)=>[bx+r*cos((i+.5)*PI/4),bz+r*sin((i+.5)*PI/4)];for(let i=0;i<n;i++){let p=P(i,1.7),q=P(i+1,1.7);front(o,p,q,y-2,y+2.3,[[.2,1.1,y+.95,y+2.05,'pane']]);let [s,t]=[P(i,2.1),P(i+1,2.1)];both(o.slate,[s[0],y+2.2,s[1]],[t[0],y+2.2,t[1]],[bx,y+3.9,bz],[bx,y+3.9,bz],SLATE,.42)}}

// ---------------------------------------------------------------- the lower station
// Two towers of grey roughcast with tall pairs of windows, and between them balconies under a pergola. In front lies a terrace
// with parasols on a round wall full of ivy. The way in is a doorway in that wall: through it, up to the level of the terrace,
// up again to the hall and once more to the gallery. Behind it two halls reach back towards the mountain, a cabin docks in each,
// and a courtyard lies between them.
const TICKETS=[[1667.9,3580.7],[1635.6,3558.3],[1633.1,3555.9],[1630.7,3561.2],[1616.6,3549.5],[1614.3,3552.7],[1622.7,3561.6],[1634.9,3568.5],[1634,3572],[1653.4,3585.4],[1655.3,3582.6],[1663,3587.9]]
const GREY=[.98,.97,.94],CONCRETE=[1.2,1.17,1.1],WHITE=[.78,.77,.73],DARK=[.05,.055,.06],BRICK=[2.5,1.9,1.6],LEAF=[1,1,1],RED=[.5,.03,.03]
// the floors under the two cabins below, which are ground to stand on like any other
const PIT=338.6,HALLS=[[1664.1,1672.6],[1684.8,1692.4]];for(let [a,b] of HALLS)CITY.shelves.push([a,b,3597.6,3604.6,()=>PIT])
// solid steps from one point up to another
function stairs(o,a,b,y0,y1,wide,s=o.render,colour=CONCRETE,foot=null){let n=Math.ceil((y1-y0)/.178),dx=(b[0]-a[0])/n,dz=(b[1]-a[1])/n;for(let i=0;i<n;i++){let low=foot??(i?y0+(y1-y0)*i/n:y0-.7);wall(s,[a[0]+dx*i,a[1]+dz*i],foot===null?b:[a[0]+dx*(i+1),a[1]+dz*(i+1)],[low,low],[y0+(y1-y0)*(i+1)/n,y0+(y1-y0)*(i+1)/n],wide,colour)}}
// a four-sided roof piece seen from both sides
const both=(s,a,b,c,d,colour,size)=>{quad4(s,a,b,c,d,colour,size);quad4(s,a,d,c,b,colour.map(v=>v*.55),size)}
function lower(o){
 let y=337,D=LOW.y,T_=333.4,R_=344.6,TOPS=347.3,HIGH=350.6,BACK=3594,g=o.render,F=330.9 // the hall, the docks, the terrace, the roof between the towers, the towers, the halls of the cabins, the wall in front of those, the passage
 // ---- the towers, with lighter edges, a ledge and the little window at the top
 for(let [x0,x1,door] of [[1667.9,1673.4,0],[1684.9,1690.4,1]]){
  front(o,[x0,3581],[x1,3581],327.5,TOPS,[...[[1,2.2],[3.3,4.5]].map(([p,q])=>[p,q,339.2,343.9,'glass']),[2.1,3.4,345.4,346.4,'pane'],...(door?[[2.2,4,T_,T_+2.4,'open']]:[[1.4,4,T_+.9,T_+2.5,'pane']])],g,GREY)
  for(let x of [x0+.2,x1-.2])wall(g,[x-.32,3580.78],[x+.32,3580.78],[327.5,327.5],[344.6,344.6],.3,CONCRETE)
  wall(g,[x0-.1,3580.76],[x1+.1,3580.76],[338.3,338.3],[338.75,338.75],.36,CONCRETE)
  for(let [p,q] of [[1,2.2],[3.3,4.5]])for(let k=1;k<8;k++)wall(o.plain,[x0+p,3581],[x0+q,3581],[339.2+k*.59,339.2+k*.59],[339.24+k*.59,339.24+k*.59],.1,DARK) // the bars of the steel windows
  slab(o.plain,[[x0,3581],[x1,3581],[x1,BACK],[x0,BACK]],TOPS-.4,.3,METAL)}
 for(let x of [1667.9,1690.4])front(o,[x,3581],[x,BACK],327.5,TOPS,[[1.2,1.9,341.4,342.3,'pane'],[3,3.7,341.4,342.3,'pane'],[3,3.7,335.2,336.1,'pane'],[7,8.2,342,343.6,'glass'],[10,11.2,342,343.6,'glass']],g,GREY)
 for(let x of [1673.4,1684.9]){front(o,[x,3581],[x,3582.3],327.5,TOPS,[],g,GREY);front(o,[x,3582.3],[x,BACK],R_-.4,TOPS,[],g,GREY)}
 // ---- between them: white walls, doors to two balconies, and the pergola
 front(o,[1673.4,3582.1],[1684.9,3582.1],327.5,R_+.3,[[5.6,8.6,F-.5,333,'open'],[.7,4.9,T_+.05,T_+2.5,'pane'],[9,10.8,T_+.05,T_+2.5,'pane'],[1,4.6,y+.9,y+2.7,'glass'],[4.9,6.2,y,y+2.5,'open'],[6.5,10.4,y+.9,y+2.7,'glass'],[1.6,9.9,y+3.7,y+6.1,'pane']],o.plain,WHITE)
 for(let [Y,wide] of [[y,0],[y+3.4,1]]){
  let P=[[1675.4,3579.6],[1682.5,3579.6],[1682.5,3582],[1675.4,3582]];slab(o.plain,P,Y,.28,WHITE);wall(o.plain,[1675.9,3580.9],[1682,3580.9],[Y-.62,Y-.62],[Y-.28,Y-.28],2,WHITE)
  o.rail([P[3],P[0],P[1],P[2]],Y,.17);wall(o.plain,[1675.4,3579.6],[1682.5,3579.6],[Y+1.04,Y+1.04],[Y+1.12,Y+1.12],.12,TIMBER);for(let x of [1675.46,1678.95,1682.44])wall(o.plain,[x-.04,3579.6],[x+.04,3579.6],[Y,Y],[Y+1.05,Y+1.05],.08,TIMBER)
  if(wide)for(let [a,b] of [[1673.6,1675.3],[1682.6,1684.7]]){slab(o.plain,[[a,3581],[b,3581],[b,3582],[a,3582]],Y+.5,.12,DARK);o.rail([[a,3581.05],[b,3581.05]],Y+.5)}}
 wall(o.plain,[1673.6,3579.5],[1684.7,3579.5],[344,344],[344.3,344.3],.2,DARK);for(let x of [1673.75,1684.55])wall(o.plain,[x,3579.5],[x,3581],[344,344],[344.3,344.3],.16,DARK)
 for(let x=1674.4;x<1684.4;x+=.95){wall(o.plain,[x,3578.9],[x,3582],[344.3,344.3],[344.42,344.62],.1,DARK);upward(o.plain,[x+.12,344.48,3579.2],[x+.75,344.48,3579.2],[x+.75,344.66,3581.8],[x+.12,344.66,3581.8],[.7,.7,.66]);quad4(o.plain,[x+.12,344.46,3579.2],[x+.75,344.46,3579.2],[x+.75,344.64,3581.8],[x+.12,344.64,3581.8],[.5,.5,.47])}
 slab(o.plain,[[1673.4,3582.1],[1684.9,3582.1],[1684.9,BACK],[1673.4,BACK]],R_,.3,METAL)
 for(let x of [1675.9,1682.4]){crate(o.plain,x,R_,3584.6,3.1,.4,2.6,0,WHITE);crate(o.plain,x,R_+.4,3584.6,2.7,.06,2.2,0,[.5,.36,.2])} // skylights
 // ---- the terrace on its wall of ivy, with the doorway and the passage behind it
 let W=[[1667.7,3580.6],[1669.3,3577.2],[1672.8,3575.4],[1677.9,3574.6],[1682.7,3574.7],[1687.1,3576],[1690.6,3578.5],[1692.8,3582],[1692.9,3586]]
 W.slice(1).forEach((b,i)=>{let a=W[i],l=hypot(b[0]-a[0],b[1]-a[1]);front(o,a,b,327.5,T_+.95,i===3?[[1,4,327.5,332,'open']]:[],o.ivy,LEAF,.55)})
 slab(o.brick,[...W,[1690.4,3586],[1690.4,3581.1],[1684.9,3581.1],[1684.9,3582.1],[1673.4,3582.1],[1673.4,3581.1],[1667.9,3581.1]],T_,.3,BRICK)
 for(let x of [1678.8,1682])wall(o.plain,[x,3573.9],[x,3582],[327.5,327.5],[T_-.3,T_-.3],.24,WHITE)
 for(let x of [1678.75,1682.05])wall(o.ivy,[x-.3,3573.9],[x+.3,3573.9],[328,328],[332.05,332.05],.5,LEAF);wall(o.ivy,[1678.3,3573.9],[1682.5,3573.9],[332,332],[332.9,332.9],.95,LEAF)
 let foot=gnd(1680.4,3575.5);slab(g,[[1679,3573.4],[1681.9,3573.4],[1681.9,3576],[1679,3576]],foot+.06,.4,CONCRETE);stairs(o,[1680.4,3576],[1680.4,3579.2],foot+.06,F,2.8);slab(g,[[1679,3579.1],[1681.9,3579.1],[1681.9,3586],[1679,3586]],F,.5,CONCRETE)
 // ---- up to the terrace, and round to the hall
 wall(g,[1678.9,3582.2],[1678.9,3586],[327.5,327.5],[y-.3,y-.3],.24,GREY)
 stairs(o,[1681.9,3583.2],[1686.8,3583.2],F,T_,1.8,g,CONCRETE,327.5);slab(g,[[1686.7,3581.1],[1690.3,3581.1],[1690.3,3586],[1686.7,3586]],T_,.4,CONCRETE)
 stairs(o,[1686.8,3585.1],[1680.9,3585.1],T_,y,1.6,g,CONCRETE,327.5);wall(g,[1681.9,3584.2],[1686.6,3584.2],[F-.5,F-.5],[y+1,T_+1],.2,GREY)
 slab(g,[[1668,3581.1],[1673.4,3581.1],[1673.4,3582.2],[1680.95,3582.2],[1680.95,3586.1],[1675.4,3586.1],[1675.4,3588.3],[1668,3588.3]],y,.4,CONCRETE);o.rail([[1680.9,3582.3],[1680.9,3584.2]],y)
 front(o,[1667.9,3586.1],[1690.4,3586.1],327,y-.4,[[11.1,13.9,F-.6,F+2.6,'pane']],g,GREY)
 // ---- up to the gallery, on a level with the cabins
 stairs(o,[1675.4,3587.2],[1681.3,3587.2],y,D,1.9,g,CONCRETE,336.5);wall(g,[1675.6,3586.15],[1681.3,3586.15],[336.5,336.5],[y+1,D+1],.14,GREY)
 slab(g,[[1681.3,3586.1],[1690.3,3586.1],[1690.3,BACK],[1667.9,BACK],[1667.9,3588.3],[1681.3,3588.3]],D,.4,CONCRETE)
 front(o,[1667.9,3588.35],[1681.3,3588.35],336.6,D-.3,[[1.4,4.2,y+1,y+2.4,'pane']],g,GREY);front(o,[1681.3,3586.1],[1690.4,3586.1],y-.4,D-.3,[],g,GREY)
 o.rail([[1668.1,3588.45],[1681.3,3588.45]],D);o.rail([[1681.4,3586.2],[1690.2,3586.2]],D)
 // ---- the two halls of the cabins, open to the mountain, with a pit under the floor of each cabin
 for(let [[x0,x1],c,way] of [[HALLS[0],LOW.x-LOW.half,[4.4,8]],[HALLS[1],LOW.x+LOW.half,[.7,4.7]]]){
  let inner=x0<1670?x1:x0;for(let x of [x0,x1])front(o,[x,BACK],[x,3603.6],327,HIGH,x===inner?[[.9,3.1,D+.9,D+3,'glass'],[4.2,8.8,D+.9,D+4.6,'glass']]:[[1.2,2.4,D+2,D+3.4,'pane'],[4.6,5.8,D+2,D+3.4,'pane'],[7.4,8.6,D+2,D+3.4,'pane']],g,GREY)
  front(o,[x0,BACK],[x1,BACK],327,HIGH,[[...way,D,D+2.7,'open']],g,GREY);front(o,[x0-.2,3603.6],[x1+.2,3603.6],HIGH-.8,HIGH+.3,[],g,CONCRETE,.7);front(o,[x0,3597.5],[x1,3597.5],333,D-.3,[],g,GREY)
  slab(o.plain,[[x0,BACK],[x1,BACK],[x1,3603.4],[x0,3603.4]],HIGH+.05,.3,METAL);slab(o.plain,[[x0+1.6,BACK+.8],[x1-1,BACK+.8],[x1-1,3602.8],[x0+1.6,3602.8]],HIGH+.4,.4,METAL.map(v=>v*1.1))
  slab(g,[[x0,BACK],[x1,BACK],[x1,3597.6],[x0,3597.6]],D,.4,CONCRETE);slab(g,[[x0,3597.6],[x1,3597.6],[x1,3604.6],[x0,3604.6]],PIT,3.4,[.72,.7,.66])
  o.rail([[x0+.2,3597.45],[c-1.1,3597.45]],D);o.rail([[c+1.1,3597.45],[x1-.2,3597.45]],D)
  wall(o.plain,[x0,3596.4],[x1,3596.4],[D+3.7,D+3.7],[D+4.15,D+4.15],.5,[.3,.31,.32]);for(let e of [-.45,.45])wall(o.plain,[c+e,3595.8],[c+e,3597.4],[D+4.15,D+4.15],[D+4.3,D+4.9],.2,[.3,.31,.32])} // the beam that the ropes come in on
 for(let [a,b] of [[[1664.1,3590],[1664.1,BACK]],[[1664.1,3590],[1667.9,3590]]])front(o,a,b,330,345,[[1.4,2.4,342,343.4,'pane']],g,GREY);slab(o.plain,[[1664.1,3590],[1667.9,3590],[1667.9,BACK],[1664.1,BACK]],344.9,.3,METAL)
 // ---- the courtyard between them, on a round wall
 {let w=[[1672.6,3603.6],[1674.6,3605.6],[1678.7,3606.6],[1682.8,3605.6],[1684.8,3603.6]];w.slice(1).forEach((b,i)=>front(o,w[i],b,335,D+.95,[],g,CONCRETE,.3));slab(o.brick,[[1684.8,BACK],[1672.6,BACK],...w],D,.4,BRICK)
  front(o,[1672.6,BACK],[1684.8,BACK],D-.4,R_+.3,[[.9,3.4,D+.9,D+2.6,'glass'],[4.4,7.8,D,D+2.6,'open'],[8.8,11.3,D+.9,D+2.6,'glass']],o.plain,WHITE)
  for(let z of [3599.4,3602.8])parasol(o.plain,1678.7,z,D,4,.05)}
 // ---- the yard for deliveries at the side towards the road, one floor high, with the hoist up to its roof
 {let q=[[1690.4,3586],[1698.4,3586.8],[1699.8,3598.2],[1692.4,3598.2]],G=gnd(1696,3585),Y=335.2;front(o,q[0],q[1],326,Y,[[2.4,5.4,G,G+3.2,'pane']],g,GREY);front(o,q[1],q[2],326,Y,[[2,3.6,Y-1.7,Y-.7,'pane'],[6,7.6,Y-1.7,Y-.7,'pane']],g,GREY);front(o,q[2],q[3],326,Y,[],g,GREY)
  slab(o.plain,[q[0],q[1],q[2],q[3],[1692.4,BACK],[1690.4,BACK]],Y,.3,[.25,.25,.245]);o.rail([[1690.7,3586.1],[1698.3,3586.9],[1699.7,3598.1],[1692.7,3598.1]],Y)
  crate(o.plain,1697.2,G-.3,3585.6,1.9,Y-G+.3,1.6,-.1,[.68,.69,.68]);crate(o.plain,1697.2,Y,3585.6,2.4,.12,2,-.1,DARK);for(let [u,v] of [[-1,-.8],[1,-.8],[1,.8],[-1,.8]])crate(o.plain,1697.2+u,Y+.1,3585.6+v,.09,2,.09,0,[.6,.61,.6]);crate(o.plain,1697.2,Y+2.1,3585.6,2.2,.1,1.8,-.1,[.6,.61,.6])}
 // ---- parasols and tables: on the terrace in two rows, across the road, and by the way to the tickets
 for(let [x,z] of [[1672.9,3577.3],[1675.9,3576.8],[1678.9,3576.6],[1681.9,3576.7],[1684.9,3577.4]])parasol(o.plain,x,z,T_,2,.1);for(let [x,z] of [[1671.2,3580],[1674.2,3579.9],[1677.2,3579.8],[1680.2,3579.8],[1683.2,3579.9]])parasol(o.plain,x,z,T_,2,.1)
 for(let [x,z] of [[1687,3564.8],[1690,3565.3],[1692.8,3566],[1695.6,3566.7],[1698.4,3567.4],[1702.3,3568.4],[1703.6,3571.3],[1707.4,3572],[1708.8,3575],[1712.2,3575.8],[1714,3579.6],[1642.6,3557.7]])parasol(o.plain,x,z,gnd(x,z),2)
 // ---- low hedges, clipped square, at the foot of the ivy
 for(let [a,b,t] of [[[1674.3,3574.55],[1678.1,3573.95],1.15],[[1682.9,3574],[1684.7,3574.5],.95],[[1685.2,3574.7],[1688.8,3576.3],.9]])wall(o.ivy,a,b,[gnd(...a)-.2,gnd(...b)-.2],[gnd(...a)+t,gnd(...b)+t],.8,[.42,.6,.36])
 // ---- the kiosks, made from old cable cars: white, with a red roof
 for(let [x,z,turn] of [[1672.2,3572.9,-.18],[1700.7,3570.6,-.55]]){let G=gnd(x,z),c=cos(turn),s=sin(turn);crate(o.plain,x,G-.2,z,3,1.35,1.9,turn,[.85,.85,.83]);crate(o.plain,x,G+1.1,z,2.9,.95,1.8,turn,PANE);for(let [u,v] of [[-1.42,-.87],[1.42,-.87],[1.42,.87],[-1.42,.87],[0,-.87]])crate(o.plain,x+u*c+v*s,G+1.1,z-u*s+v*c,.16,1,.16,turn,[.85,.85,.83]);crate(o.plain,x,G+2.05,z,3.2,.22,2.1,turn,RED);crate(o.plain,x,G+2.27,z,2.7,.12,1.6,turn,[.8,.8,.78])}
 for(let [x,z] of [[1675.6,3573],[1677.6,3573.1],[1683.6,3573.1],[1685.6,3573.6],[1687.6,3574.3]]){let G=gnd(x,z);crate(o.plain,x,G-.2,z,.34,.85,.34,.3,[.42,.41,.37]);crate(o.plain,x,G+.65,z,.24,.12,.24,.3,[.42,.41,.37])}
 // ---- the ticket office and shop beside it: white walls under roofs of grey metal, and a porch of timber and brown tiles along the road
 let q=TICKETS;q.forEach((a,i)=>{let b=q[(i+1)%q.length],l=hypot(b[0]-a[0],b[1]-a[1]),lo=Math.min(gnd(...a),gnd(...b)),hi=Math.max(gnd(...a),gnd(...b)),n=Math.floor(l/3.4),holes=[];for(let k=0;k<n;k++){let m=l*(k+.5)/n,Y=lo+(hi-lo)*(i<6?.5:1);if(Y+2.5>335.4)continue;holes.push(i<6&&k%3===1?[m-1,m+1,Y+.05,Y+2.4,'door']:[m-1.05,m+1.05,Y+1,Y+2.4,'pane'])}front(o,a,b,lo-1,335.6,holes,o.plain,WHITE)})
 slab(o.plain,q,335.5,.25,METAL);tiled(o,[1667.2,3580.2],[1635.4,3558.2],[1630.6,3565.6],[1662.4,3587.6],335.55,1.2,METAL,.45,true,o.plain);tiled(o,[1631.4,3561.6],[1616.8,3549.4],[1614.2,3552.8],[1622.8,3561.9],335.55,1.6,[.33,.27,.23])
 {let P=(t,w)=>[1667.9-.8217*t+.5699*w,3580.7-.5699*t-.8217*w],at=(t,w,h)=>{let [x,z]=P(t,w);return [x,h,z]},A=1.4,B=24.6
  for(let t=A;t<B-.1;t+=2.9){both(o.slate,at(t,4.2,333.75),at(t+2.9,4.2,333.75),at(t+2.9,.2,335.25),at(t,.2,335.25),TILE,.42);let c=[[t,0],[t+2.9,0],[t+2.9,4.3],[t,4.3]].map(q=>{let p=P(...q);return [p[0],gnd(...p)+.06,p[1]]});upward(g,...c,CONCRETE)}
  for(let t=A;t<B+.1;t+=2.9){let p=P(t,3.8),G=gnd(...p);wall(o.plain,P(t,.2),P(t,5),[334.95,333.2],[335.15,333.4],.14,TIMBER);wall(o.plain,P(t-.09,3.8),P(t+.09,3.8),[G-.3,G-.3],[333.6,333.6],.18,TIMBER)}
  wall(o.plain,P(A-.2,3.8),P(B+.2,3.8),[333.35,333.35],[333.65,333.65],.16,TIMBER)}
 // ---- where people queue: dark timber with a roof of corrugated sheets, open towards the city above a rail
 SHELTERS.forEach((p,i)=>{
  let far=[0,1,2,3].map(i=>[p[i],p[(i+1)%4]]).filter(([a,b])=>hypot(b[0]-a[0],b[1]-a[1])>3.5).sort((a,b)=>a[0][1]+a[1][1]-b[0][1]-b[1][1]),G=Math.max(...p.map(q=>gnd(...q))),[A,B]=far[0]
  for(let q of p)wall(o.plain,[q[0]-.07,q[1]],[q[0]+.07,q[1]],[gnd(...q)-.3,gnd(...q)-.3],[G+2.75,G+2.75],.14,DARK)
  slab(o.plain,p,G+2.85,.1,[.16,.14,.12]);for(let [Y,H] of [[.5,.1],[.98,.12],[2.12,.1],[2.3,.1],[2.48,.1]])wall(o.plain,A,B,[G+Y,G+Y],[G+Y+H,G+Y+H],.07,Y>2?TIMBER:DARK)})}
const SHELTERS=[[[1666.6,3560.9],[1671.2,3562.4],[1672,3559.9],[1667.3,3558.5]],[[1671.7,3562.5],[1676.5,3563.7],[1677.1,3561.3],[1672.3,3560.1]],[[1683.2,3562.8],[1677.3,3561.3],[1676.7,3563.7],[1682.5,3565.3]],[[1667,3558.1],[1662.5,3556.1],[1661.4,3558.4],[1665.9,3560.4]],[[1655.9,3554.8],[1661,3557.8],[1662.3,3555.7],[1657.1,3552.7]],[[1656.8,3552.3],[1652.2,3548.6],[1650.6,3550.5],[1655.3,3554.2]]]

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
 let o={rock:sheet(),glass:sheet(),plain:sheet(),render:sheet(),ivy:sheet(),slate:sheet(),brick:sheet(),bars:[],rail(p,y,pales=0){if(pales)for(let i=1;i<p.length;i++){let l=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);for(let d=pales;d<l;d+=pales){let x=p[i-1][0]+(p[i][0]-p[i-1][0])*d/l,z=p[i-1][1]+(p[i][1]-p[i-1][1])*d/l;this.bars.push([x,y+.05,z,x,y+1.05,z,.02])}}for(let i=1;i<p.length;i++)for(let r of [.35,.7,1.05])this.bars.push([p[i-1][0],y+r,p[i-1][1],p[i][0],y+r,p[i][1],r>1?.06:.03]);for(let i=1;i<p.length;i++){let l=hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]),n=Math.max(1,Math.round(l/1.5));for(let k=0;k<=n;k++){let x=p[i-1][0]+(p[i][0]-p[i-1][0])*k/n,z=p[i-1][1]+(p[i][1]-p[i-1][1])*k/n;this.bars.push([x,y,z,x,y+1.05,z,.05])}}}}
 let finish=()=>{let list=[mesh(o.rock,masonry,true,true,FAR),mesh(o.render,roughcast,true,true,FAR),mesh(o.ivy,ivy,true,true,FAR),mesh(o.slate,slates,true,true,FAR),mesh(o.brick,bricks,true,false,FAR),mesh(o.plain,plain,true,true,FAR),mesh(o.glass,seeThrough,true,false,700)]
  let q=new T.InstancedMesh(rod,steel,o.bars.length),a=new V,b=new V,up=new V(0,1,0);o.bars.forEach(([x,y,z,u,v,w,t],i)=>{a.set(x,y,z);b.set(u,v,w).sub(a);let l=b.length();dummy.position.copy(a).addScaledVector(b,.5);dummy.quaternion.setFromUnitVectors(up,b.divideScalar(l));dummy.scale.set(t,l,t);dummy.updateMatrix();q.setMatrixAt(i,dummy.matrix)});q.computeBoundingSphere();list.push(add(q,true,true,300))
  built.push(...list.filter(Boolean));for(let k of ['rock','glass','plain','render','ivy','slate','brick'])o[k]=sheet();o.bars=[]}
 upper(o);house(o,CAFE,1061,1,ROCK,o.rock,2.65);tearoom(o);house(o,TERRACE,1060.4,1,ROCK,o.rock,2.8);finish();lower(o);finish()
 // the ropes: two to run on and one that pulls, for each cabin
 let n=48,p=[];line=new T.LineBasicMaterial({color:0x33383a,transparent:true,opacity:.75})
 for(let side of [-1,1])for(let [e,h] of [[-.45,HANG-.12],[.45,HANG-.12],[0,HANG-.4]])for(let i=0;i<n;i++)for(let k of [i,i+1]){let t=-.0036+1.0086*k/n,q=lineAt(t,side);p.push(q.x+e,q.y+h,q.z)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));let ropes=new T.LineSegments(g,line);g.computeBoundingSphere();ropes.userData={still:true,solid:false};S.add(ropes);built.push(ropes)
 for(let c of cabins){
  let group=c.o=new T.Group;group.userData.solid=false
  let part=(s,m)=>{let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(s.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(s.u,2));g.setAttribute('color',new T.Float32BufferAttribute(s.c,3));g.computeVertexNormals();let q=new T.Mesh(g,m);q.userData={solid:false,still:true};q.castShadow=m===plain;group.add(q);return q}
  part(shapes.body,plain);part(shapes.glass,seeThrough);c.floor=part(shapes.floor,plain);c.doors=shapes.doors.map(([s,g])=>[part(s,plain),part(g,seeThrough)]);group.userData.still=true;S.add(group)}
 for(let [end,z] of [[0,3597.45],[1,4573.3]])for(let c of cabins){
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
 {let k=clamp((z-LOW.z)/SPAN,0,1),d=hypot(x-1669,z-LOW.z-k*SPAN);line.opacity=clamp(330/(d+1),.05,.8)}
 for(let g of gates)g.m.visible=g.c.at!==g.end}
let step=CITY.trainStep;CITY.trainStep=(dt,x,z)=>{step(dt,x,z);move(Math.min(dt,.12),x,z)}
{let distance=CITY.distance;CITY.distance=(x,z)=>{if(!built)move(0,x,z);distance(x,z)}} // while the game stands still, such as on the loading screen
CITY.cableway={cabins,lineAt,set:t=>clock=t,move} // for tests: 0 is the first cabin setting out from below

// the blocks the map would put there, and anything that grows in the way
const HOUSES=[[1614,3549,1703,3608],[1685,3563,1716,3581],[1650,4574,1711,4703]]
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='tafelberg')return
 let mid=p=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length],inside=([x,z],m=0)=>HOUSES.some(b=>x>b[0]-m&&z>b[1]-m&&x<b[2]+m&&z<b[3]+m)
 data.B=data.B.filter(b=>{let [x,z]=mid(b[2]);return !(inside([x,z])&&(b[1]>50||x>1649&&z<3568))});if(data.trees)data.trees=data.trees.filter(t=>!inside(t,4)&&!(Math.abs(t[0]-1678)<16&&t[1]>3580&&t[1]<3700))})
{let clear=CITY.clearing;CITY.clearing=(x,z)=>HOUSES.some(b=>z<4000&&x>b[0]-2&&z>b[1]-2&&x<b[2]+2&&z<b[3]+2)||clear?.(x,z)}
}
