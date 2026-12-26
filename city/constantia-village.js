'use strict'
// Constantia Village: the shopping centre under its skirt of green roofs with an arcade round it, the two smaller buildings
// across the car park, and the car park itself, paved with bricks, with its bays along the lanes of the map. Then the walls
// and roofs of the other places people know: the Constantia Emporium and Alphen. Outlines and lanes are from OpenStreetMap;
// heights, roofs and columns were judged by eye off Street View and aerial pictures. Names are plain lettering and not signs
// of the shops.
;(()=>{
const {grid,at3,ahead,aside,face,glazed,box_,look,level,flat,strip,words}=CITY.mason,up=[0,1,0]
const WHITE=0xf2efe7,GREEN=0x4f7f61,PALE=0xcfccc3,FRAME=0x3f5a49,PAVE=0x9c7a66
const size=p=>p.reduce((s,[x,z],i)=>{let [u,v]=p[(i+1)%p.length];return s+x*v-u*z},0)/2
// the outline with each side moved in by its own distance
function inset(p,d){
 let s=Math.sign(size(p)),n=p.length,side=i=>{let [a,b]=[p[i],p[(i+1)%n]],l=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;return {u,v,x:a[0]-v*s*d[i],z:a[1]+u*s*d[i]}}
 return p.map((q,i)=>{let a=side((i+n-1)%n),b=side(i),D=a.u*b.v-a.v*b.u;if(Math.abs(D)<.12)return [b.x,b.z];let t=((b.x-a.x)*b.v-(b.z-a.z)*b.u)/D;return [a.x+a.u*t,a.z+a.v*t]})}
const EAVE=3.6,TOP=7
// A low building with a sloping roof of metal round a flat one. `open` tells the sides with an arcade under that roof
function centre({p,open,deep=8.5,walk=3.8,roof=GREEN,walls=WHITE,eave=EAVE,top=TOP,every=5}){
 let n=p.length,is=p.map((_,i)=>open.includes(i)),front=inset(p,is.map(v=>v?walk:0)),inner=inset(p,is.map(v=>v?deep:0)),s=Math.sign(size(p))
 let base=null,floor=()=>base??=Math.max(...p.map(q=>townGnd(...q)))+.05
 let edges=p.map((a,i)=>{let b=p[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;return {i,a,b,l,u,v,out:[v*s,0,-u*s],fa:front[i],fb:front[(i+1)%n],ia:inner[i],ib:inner[(i+1)%n]}})
 let at=(q,y)=>[q[0],floor()+y,q[1]],slope=eave+(top-eave)*walk/deep
 let shell=()=>{level(0)
  for(let e of edges){let {a,b,out,fa,fb,ia,ib}=e
   if(!is[e.i]){face('shell',[at(a,-4),at(b,-4),at(b,top+.35),at(a,top+.35)],out,walls);continue}
   face('shell',[at(a,eave),at(b,eave),at(ib,top),at(ia,top)],[out[0]*.4,1,out[2]*.4],roof,21);face('shell',[at(fa,-4),at(fb,-4),at(fb,slope),at(fa,slope)],out,walls)
   face('trim',[at(a,eave-.3),at(b,eave-.3),at(b,eave+.02),at(a,eave+.02)],out,WHITE)
   face('trim',[at(a,.02),at(b,.02),at(fb,.02),at(fa,.02)],up,PAVE,20,[1,1,1,1])
   face('trim',[at(a,-4),at(b,-4),at(b,.02),at(a,.02)],out,PAVE,20,[1,1,1,1])
   // the windows of the shops
   let l=hypot(fb[0]-fa[0],fb[1]-fa[1]),m=Math.max(1,Math.round(l/every)),F=(t,y,o=.05)=>[fa[0]+(fb[0]-fa[0])*t+out[0]*o,floor()+y,fa[1]+(fb[1]-fa[1])*t+out[2]*o]
   for(let k=0;k<m;k++)glazed('trim',[F((k+.08)/m,.12),F((k+.92)/m,.12),F((k+.92)/m,3),F((k+.08)/m,3)],out,3,2,FRAME,.05)}
  level(floor());flat(inner,top-.35,PALE)}
 let posts=edges.filter(e=>is[e.i]).flatMap(e=>{let m=Math.max(1,Math.round(e.l/every));return Array.from({length:m+(is[(e.i+1)%n]?0:1)},(_,k)=>{let t=Math.min(.985,Math.max(.015,k/m)),x=e.a[0]+(e.b[0]-e.a[0])*t-e.out[0]*.45,z=e.a[1]+(e.b[1]-e.a[1])*t-e.out[2]*.45;return [x,z,e]})})
 return {p,edges,floor,shell,posts,walls:edges.map(e=>[e.fa,e.fb]).concat(edges.flatMap(e=>is[e.i]?[]:[[e.a,e.b]])),slope}}
// a white gable over a way in, set in the roof: on side i of a centre, at t along it
function porch(c,i,t,w,text){let e=c.edges[i],x=e.a[0]+(e.b[0]-e.a[0])*t,z=e.a[1]+(e.b[1]-e.a[1])*t,g=look(grid(x,z,e.u,e.v),0,0,0),f=grid(x,z,-e.out[2]*1,e.out[0]*1)
 if(f.at(0,1)[0]*e.out[0]+f.at(0,1)[1]*e.out[2]>x*e.out[0]+z*e.out[2])f=grid(x,z,e.out[2],-e.out[0])
 level(c.floor());let h=w/2,y0=EAVE+.1,y1=EAVE+.1+h*.62,F=-1.7
 for(let [b,s] of [[F,-1],[F+.35,1]])face('shell',[at3(f,-h,b,y0),at3(f,h,b,y0),at3(f,0,b,y1)],ahead(f,s),WHITE)
 face('shell',[at3(f,-h,F,y0-.75),at3(f,h,F,y0-.75),at3(f,h,F,y0),at3(f,-h,F,y0)],ahead(f,-1),WHITE)
 for(let s of [-1,1]){face('shell',[at3(f,s*(h+.3),F-.3,y0-.1),at3(f,s*(h+.3),9,y0-.1),at3(f,0,9,y1+.1),at3(f,0,F-.3,y1+.1)],[f.ux*s*.62,1,f.uz*s*.62],GREEN,21);box_('trim',f,s*(h-.45),F+.35,-3,.8,y0+3-.7,.8,WHITE);let [X,Z]=f.at(s*(h-.45),F+.35);furniture.push([X,Z,X,Z,.4,false])}
 if(text)words(text,f,0,y0+.02,w*.8,.75,'#2f4a3a')
 level(0)}

// ---------------------------------------------------------------- the three buildings
const MALL=centre({p:[[5381.6,11725.7],[5430.8,11711.7],[5591.4,11728.9],[5586.2,11773.9],[5582.2,11811.7],[5559.2,11809.4],[5556.2,11832],[5444.8,11819.4],[5447.7,11793.2],[5444.4,11771.2],[5428.5,11769],[5402.6,11776.3]],open:[0,1,2,3,11]})
const EAST=centre({p:[[5559,11591],[5597,11630],[5591.7,11637.7],[5603.3,11649.1],[5643,11608.1],[5645.3,11579],[5623,11559.4],[5614.5,11567.5],[5590.1,11558.2]],open:[0,3,4,5,8],deep:6.5,walk:2.6,top:6.4})
const WEST=centre({p:[[5335.9,11643.3],[5348,11682.2],[5401.4,11666.9],[5395.9,11645.7],[5418.2,11639.3],[5413.3,11620.6]],open:[0,1,2,3,4],deep:6,walk:2.2,top:6.2,roof:0x7b7f80})
const PORCHES=[[MALL,1,.07,14],[MALL,1,.36,20,'CONSTANTIA VILLAGE'],[MALL,1,.75,14],[MALL,0,.45,10],[MALL,2,.5,12],[MALL,11,.55,10]]

// ---------------------------------------------------------------- the car park
const YARD=[[5470,11572],[5484,11570],[5497,11612],[5506,11600],[5501,11584],[5540,11572],[5560,11563],[5592,11548],[5625,11541],[5655,11553],[5664,11572],[5662,11600],[5650,11655],[5644,11692],[5644,11700],[5620,11702],[5618,11720],[5612,11780],[5603,11834],[5444,11822],[5410,11822],[5398,11806],[5352,11800],[5317,11712],[5328,11692],[5343,11690],[5325,11636],[5332,11627],[5414,11602],[5425,11610],[5433,11632],[5480,11618]]
const AISLES=[[[5405.7,11803.6],[5440.5,11794.8]],[[5399.2,11795.5],[5356.7,11808.5]],[[5343.9,11776.6],[5381.4,11765.9]],[[5343.9,11724.8],[5368.4,11717.5]],[[5332.4,11745.3],[5372,11732.5]],[[5353.5,11703.5],[5324.6,11712.1],[5322.1,11715.7],[5348.9,11790.1],[5352,11792.1],[5388.3,11782.7]],[[5338.6,11761.3],[5377,11749.7]],[[5419.9,11683.3],[5353.5,11703.5]],[[5422,11664.8],[5348.9,11687.5],[5353.5,11703.5]],[[5436.7,11692.9],[5453.3,11695],[5460.6,11634.8]],[[5419,11690.4],[5436.7,11692.9],[5442.2,11640.7]],[[5478.6,11629.8],[5471.2,11692.2],[5468.5,11696.3],[5453.3,11695]],[[5497.3,11639.6],[5476.7,11645.8]],[[5490.7,11700.9],[5497.3,11639.6]],[[5497.3,11639.6],[5505.7,11637.2],[5511.6,11638.4],[5515.5,11641.6],[5508.4,11708.1],[5494.8,11706.3],[5490.7,11700.9]],[[5508.4,11708.1],[5523.6,11709.8],[5529.9,11655.2],[5515.5,11641.6]],[[5557,11681.2],[5545.8,11670.5]],[[5523.6,11709.8],[5539.6,11711.7],[5545.8,11670.5],[5529.9,11655.2]],[[5537.9,11622.4],[5507.8,11594],[5503.8,11585.3],[5507.2,11581.4],[5532.5,11574.4],[5539.4,11575.3],[5550.6,11586.4]],[[5602.7,11664.1],[5650.1,11612.4]],[[5650.1,11612.4],[5635.7,11664.7],[5630.3,11670.5],[5602.7,11664.1]],[[5600.4,11710.2],[5614.4,11712],[5617.3,11717],[5609.9,11774.5],[5606.5,11793.3],[5601.3,11796.5],[5588.4,11795.6]]]
const LANES=[[[5392.8,11788.7],[5427.4,11779.8],[5438.7,11781.7],[5441.4,11785.9],[5437.9,11810.6],[5430.3,11819.4],[5417.3,11819.5],[5405.7,11803.6],[5392.8,11788.7],[5381.4,11765.9],[5368.4,11717.5],[5411.1,11704.8],[5418.2,11696.1],[5424.2,11649.8],[5428.4,11645],[5480.5,11629.1],[5495.5,11619.6]],[[5363,11700.6],[5368.4,11717.5]],[[5428.4,11645],[5420,11615.8],[5413.1,11610.7],[5333.1,11632.7],[5328.8,11638.7],[5348.9,11687.5]],[[5566.2,11828.8],[5581.4,11825.8],[5588.4,11795.6],[5602.1,11688.1]],[[5602.7,11664.1],[5557,11713.7],[5599.2,11718.6]],[[5558.2,11662.1],[5576,11655.4],[5581,11643.1]],[[5559.7,11622.3],[5581,11643.1],[5593.8,11630.1],[5574.5,11612.2],[5559.7,11622.3],[5517.4,11578.1]],[[5479.4,11565.8],[5495.5,11619.6],[5515.8,11624.2],[5558.2,11662.1],[5602.1,11688.1],[5647.4,11700]],[[5542.4,11694.8],[5568.8,11670.4]],[[5527.1,11633],[5537.9,11622.4],[5550.6,11586.4],[5579.3,11558.5],[5616.3,11547.7],[5646.4,11558.1],[5657.3,11576.6],[5650.1,11612.4]]]
const all=[...AISLES,...LANES].flatMap(p=>p.slice(1).map((b,i)=>[p[i],b])),off=(x,z)=>Math.min(...all.map(([a,b])=>{let u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v),0,1);return hypot(x-a[0]-t*u,z-a[1]-t*v)}))
const BAYS=[],HEADS=[],HOUSES=[MALL.p,EAST.p,WEST.p],WIDE=2.5
for(let p of AISLES)for(let i=1;i<p.length;i++){let [a,b]=[p[i-1],p[i]],l=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,n=Math.floor((l-2)/WIDE);if(n<3)continue
 for(let s of [-1,1]){let run=0;for(let k=0;k<n;k++){let t=(l-n*WIDE)/2+(k+.5)*WIDE,at=o=>[a[0]+u*t-v*s*o,a[1]+v*t+u*s*o],m=at(5.6),end=at(8)
  let fits=[[-1.1,3.4],[1.1,3.4],[-1.1,8],[1.1,8]].every(([e,o])=>{let q=at(o);return inside(q[0]+u*e,q[1]+v*e,YARD)&&!HOUSES.some(h=>inside(q[0]+u*e,q[1]+v*e,h))})&&off(...end)>2.8&&off(...m)>2.9&&!BAYS.some(r=>hypot(r[0]-m[0],r[1]-m[1])<(Math.abs(r[2]*u+r[3]*v)>.9?2.3:4.3))
  if(!fits){run=0;continue}
  if(++run%6===0){HEADS.push([...at(7.2),m]);continue} // a tree takes the place of every sixth bay
  BAYS.push([m[0],m[1],u,v,-v*s,u*s])}}}

const mine=(x,z,i,j)=>Math.floor(x/500)===i&&Math.floor(z/500)===j,mid=b=>b[2].reduce(([x,z],q)=>[x+q[0]/b[2].length,z+q[1]/b[2].length],[0,0])
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='constantia')return
 for(let b of data.B){let [x,z]=mid(b)
  for(let c of [MALL,EAST,WEST])if(b[1]>2000&&inside(...[[5500,11770],[5610,11600],[5370,11655]][[MALL,EAST,WEST].indexOf(c)],b[2])){
   b[0]=2;b[2]=c.p.map(q=>[...q]);b[3]='';b[5]='yes';b.paint=WHITE;b.route=true;b.draw=()=>{try{c.shell();for(let q of PORCHES)if(q[0]===c)porch(...q)}finally{level(0)}};b.carWalls=c.walls}
  if(b.draw)continue
  if(b[3]==='Constantia Emporium'){b[0]=2;b[3]='';b.wall=b.paint=0xd3cec2;b.roof=0x43464a;b.front={look:'house',brick:false,kind:4,bay:3.6}}
  else if(x>5985&&x<6125&&z>10580&&z<10755){b[0]=b[1]>140?2:1;b.wall=b.paint=WHITE;b.roof=0x66727b;b.front={look:'house',brick:false,kind:4}}}
 if(i<10||i>11||j!==23)return
 for(let c of [MALL,EAST,WEST])for(let [x,z,e] of c.posts)if(mine(x,z,i,j))(data.local??=[]).push([x,z,1,()=>{let f=grid(x,z,e.u,e.v);level(c.floor());box_('trim',f,0,0,-.5,.36,EAVE+.45,.36,WHITE);box_('trim',f,0,0,EAVE-.35,.56,.2,.56,WHITE);level(0);furniture.push([x,z,x,z,.2,false])}])
 let taken=(x,z,r)=>BAYS.some(b=>hypot(b[0]-x,b[1]-z)<r)
 data.trees=(data.trees||[]).filter(([x,z])=>!inside(x,z,YARD)||!taken(x,z,3.4)&&off(x,z)>3.2&&!HOUSES.some(h=>inside(x,z,h)));data.cars=(data.cars||[]).filter(([x,z])=>!inside(x,z,YARD));data.lamps=(data.lamps||[]).filter(([x,z])=>!inside(x,z,YARD)||off(x,z)>3.2&&!taken(x,z,2.6))
 for(let [x,z] of HEADS)if(mine(x,z,i,j)&&!data.trees.some(t=>hypot(t[0]-x,t[1]-z)<4))data.trees.push([x,z,0,4.4+1.8*hash(x,z),3.8+1.2*hash(z,x)])
 for(let [x,z,u,v,p,q] of BAYS)if(mine(x,z,i,j)){let s=hash(x,z)<.5?1:-1;data.cars.push([x,z,Math.atan2(p*s,q*s)]);for(let e of [-1,1])(data.marks??=[]).push([x+u*e*WIDE/2,z+v*e*WIDE/2,Math.atan2(p,q),5,.1,1])}})
CITY.constantiaBays=BAYS
})()
