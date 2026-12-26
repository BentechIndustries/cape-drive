'use strict' // keeps the names of the functions below out of the game's own
// St Bernard's Catholic Church between Buchan Road and Stirling Road, a little below the corner of Feldhausen Avenue: the
// white church with its tower, the brick hall behind the car park, the garden behind a hedge and railings, and the walled
// plot opposite, as far as Chamberlain Road. Heights, windows, roofs and planting were read off Street View (September 2026)
// and aerial pictures by eye. None of the pictures are in the game, and the notice boards are plain lettering.
// Built with city/place-kit.js. Applied when a square arrives. The junction itself is in city/feldhausen.js.
{
const M=CITY.mason,WHITE=0xf4f1e8,CREAM=0xf0eadb,DARK=0x24282b,TILE=0xa67c66,MOSS=0x69665f,GREY=0x5d5b59,STONE=0x8f7759,BRICK=0xb39a84
const {frame,MAP,LAID,PARTS,WOODS,OAK,PLANE,LIGHT,GLOSSY,EVERGREEN,LEAFLESS,CARS,big,clump,tuft,yucca,frond,datePalm,cypress,rect,lay,path,near,lines_,floorOf,build,bare,plant,stroke,slab,stick,solid,wallAt,railing,steps,carry,inside,middle,free,deliver}=CITY.placeKit()
const P=frame(6745.4,7095.3,Math.atan2(7134.5-7095.3,6704.8-6745.4)*180/PI) // Protea Road, as in city/feldhausen.js: o is positive on the side of the church
const inP=(...l)=>l.map(q=>P.at(...q)),AXIS=80.45 // d of the door, the round window and the ridge

// ---------------------------------------------------------------- the ground
const patch=(surface,p)=>{for(let t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))lay(P,surface,t.map(i=>p[i]))}
{
 patch(0,[[88,3],[88,4.6],[95.6,5],[98.6,9.4],[98.6,55],[101,55],[101,3]]) // the corner of Stirling Road is wider and rounder than on the map
 patch(7,[[41.3,7],[52,6.7],[78.3,6.9],[95.3,6.1],[95.5,8.8],[95.5,53.6],[39.6,53.6],[39.9,18.9],[40.5,8]])
 lay(P,13,rect(41.5,95,7.2,12.4),rect(75,95,12.4,18));lay(P,4,rect(43.4,67.7,12.5,33.2),rect(39.6,43.6,19.8,31)) // bare earth under the trees, the car park
 lay(P,2,rect(68.2,75.6,12.3,31.2),rect(75.4,86,11.4,21.6),[[78.9,8.7],[81.6,8.7],[83.4,11.6],[77.4,11.6]],[[86,17],[92.2,22.3],[91.5,26.8],[86,21.6]],rect(90,91.6,26.4,34),rect(86.8,91,22.4,27.2));lay(P,1,rect(68.4,75,31,40));lay(P,14,rect(84.9,95.4,48.6,53.5),rect(68.6,77,49,53.5))
 // the pavement of Protea Road, bare earth and grass along Buchan Road, grass with flat stones along Stirling Road
 patch(4,[[43.8,4.2],[94,4.4],[95.6,4.9],[95.3,6.3],[78.3,7],[52,6.8],[41.4,7.1]]);patch(13,[[36.2,55],[36.2,14],[38,9.3],[40.6,5.9],[43.8,4.2],[41.4,7.1],[40.5,8.1],[39.9,19],[39.6,55]]);lay(P,7,rect(38,39.6,8,19.3),rect(37.4,39.7,26.4,55));lay(P,4,[[36.2,18.4],[40.2,20],[40.2,25.6],[36.2,27.2]])
 patch(7,[[95.4,6.2],[95.6,4.9],[97.2,5.8],[98.2,7.3],[98.7,9.4],[98.7,55],[95.4,55]]);lay(P,13,[[96.4,8],[98,8.4],[98,14.5],[96.6,14.5]]);for(let i=0;i<11;i++)lay(P,3,rect(96.3+.16*hash(i,1),97.3+.12*hash(i,2),9.4+i*1.5,10.35+i*1.5))
}

// ---------------------------------------------------------------- the church
const face=(p,n,col,type=8,kind='shell')=>M.face(kind,p,n,col,type)
{
 const nave={roof:'gable',run:'o',pitch:1.2,over:.42,col:TILE,wall:CREAM,win:0,f:1},low={win:0,f:1,wall:CREAM}
 const wings=[{...nave,r:[74.95,85.95,31,44.7],h:5.4},{...nave,r:[73.65,87.25,21.2,31.1],h:3.84},{...nave,r:[76.3,84.6,44.6,48],h:7.3,pitch:1.12,over:.25},
  {...low,r:[74.87,78.3,19.9,23.3],h:11.6,roof:'flat',rim:0,col:WHITE,wall:WHITE},{...low,r:[78.2,82.7,19.62,21.4],h:2.4,roof:'flat',rim:0,col:0x8f8d88,wall:WHITE}, // the tower and the porch
  {...low,r:[72,77,22.4,27.4],h:3.2,roof:'hip',pitch:.85,over:.3,col:GREY},{...low,r:[85.3,88,23.4,27],h:3,roof:'gable',run:'d',pitch:1.1,over:.25,col:GREY,wall:WHITE,barge:WHITE},
  {...low,r:[70.3,76.5,40,49],h:3,roof:'hip',pitch:.55,over:.4,col:0x8f4b3b,win:[2.6,.42,.9,2.1]},{...low,r:[84.5,89.6,45.5,48.4],h:2.5,roof:'lean',to:['d-'],pitch:.3,over:.3,col:0x7d5a48,win:[2.4,.4,.9,2]}]
 const G=()=>wallAt(P,[AXIS,0],[0,-1]) // seen from Protea Road: a is d from the middle of the church, b is o
 const at=(d,o,y)=>M.at3(G(),d-AXIS,o,y),N=(d,o)=>{let [x,z]=P.toWorld(d,o);return [x,0,z]}
 const bx=(kind,d0,d1,o0,o1,y0,y1,col,type=8)=>M.box_(kind,G(),(d0+d1)/2-AXIS,(o0+o1)/2,y0,d1-d0,y1-y0,o1-o0,col,type)
 // a thin wall with any outline, seen from both sides, from o0 to o1
 const plate=(kind,p,o0,o1,col,type=8)=>{for(let t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])){let v=t.map(i=>p[i]);face(v.map(q=>at(q[0],o0,q[1])),N(0,-1),col,type,kind);face(v.map(q=>at(q[0],o1,q[1])),N(0,1),col,type,kind)}
  let turn=T.ShapeUtils.area(p.map(q=>new T.Vector2(...q)))>0?1:-1;p.forEach((a,i)=>{let b=p[(i+1)%p.length],[x,z]=P.toWorld((b[1]-a[1])*turn,0);face([at(...[a[0],o0,a[1]]),at(b[0],o0,b[1]),at(b[0],o1,b[1]),at(a[0],o1,a[1])],[x,(a[0]-b[0])*turn,z],col,type,kind)})}
 // a pointed window or opening in a wall at p that looks along n
 const lancet=(p,n,y,w,h,rim=.14,how={})=>{let g=wallAt(P,p,n);M.opening(...g.at(0,-.01),y,w,h,g.uz,-g.ux,WHITE,{round:'point',rim,nxw:2,nyw:5,bar:0x8f8f8a,...how});return g}
 build(P,wings,()=>{
  // moss has turned the side towards Stirling Road grey
  for(let [o0,o1,e] of [[20.78,31.52,7.24],[31.52,45.12,5.93]])face([at(AXIS+.1,o0,12.08),at(AXIS+.1,o1,12.08),at(AXIS+e,o1,12.2-1.2*e),at(AXIS+e,o0,12.2-1.2*e)],[N(1.2,0)[0],1,N(1.2,0)[2]],MOSS,11)
  {let e=4.42,y=11.95+.1;face([at(AXIS+.08,45,y),at(AXIS+.08,48.27,y),at(AXIS+e,48.27,y-1.12*e),at(AXIS+e,45,y-1.12*e)],[N(1.12,0)[0],1,N(1.12,0)[2]],MOSS,11)}
  for(let s of [-1,1])for(let [e,y,o0,o1] of [[7.25,3.36,20.75,31.5],[5.95,4.92,31.5,45.05],[4.44,6.98,45.05,48.3]])bx('trim',AXIS+s*e-.06,AXIS+s*e+.06,o0,o1,y-.2,y+.06,WHITE,13)
  // the gable: white boards along the edge, its point cut off under a small dark roof on two brackets, and a round window
  for(let s of [-1,1])plate('trim',[[AXIS+s*.7,11.12],[AXIS+s*7.25,3.26],[AXIS+s*7.25,2.92],[AXIS+s*.7,10.76]],20.66,20.78,WHITE,13)
  plate('trim',[[AXIS-.75,10.72],[AXIS+.75,10.72],[AXIS+.72,11.2],[AXIS-.72,11.2]],20.66,20.9,WHITE,13);for(let s of [-1,1])bx('trim',AXIS+s*.42-.07,AXIS+s*.42+.07,20.45,21.2,10.35,11.15,DARK,13)
  {let [x,z]=P.at(AXIS,21);M.turned('shell',x,z,[[1.25,11.12],[.75,11.62],[.5,12],[.01,12.42]],4,0x4a4542,11,P.deg*PI/180+PI/4)}
  {let g=wallAt(P,[AXIS,21.2],[0,-1]);M.rose(...g.at(0,0),8.2,.62,[g.uz,-g.ux],WHITE,8)}
  bx('trim',73.6,87.3,21.05,21.25,-1,.5,STONE,25)
  // before it a thin white wall that rises over the door in a curve
  let curve=[[78.2,3.05],[78.75,3.25],[79.25,3.8],[79.6,4.6],[79.9,5.35],[80.2,5.82],[AXIS,5.95]],top=[...curve,...curve.slice(0,-1).reverse().map(([d,y])=>[2*AXIS-d,y]),[83.4,2.5]]
  plate('shell',[[78.2,-1],...top,[83.4,-1]],19.35,19.6,WHITE);for(let i=1;i<top.length;i++){let [a,b]=[top[i-1],top[i]];face([at(a[0],19.27,a[1]+.06),at(b[0],19.27,b[1]+.06),at(b[0],19.68,b[1]+.06),at(a[0],19.68,a[1]+.06)],[0,1,0],0xe2ddd0,13,'trim');face([at(a[0],19.27,a[1]+.06),at(b[0],19.27,b[1]+.06),at(b[0],19.27,b[1]-.08),at(a[0],19.27,a[1]-.08)],N(0,-1),0xe2ddd0,13,'trim')}
  {let g=G();M.opening(...g.at(0,19.34),0,1.95,3.25,g.uz,-g.ux,STONE,{round:'point',glass:false,dark:0x6d2f25,rim:.5});M.box_('trim',g,0,19.2,.04,.05,2.9,.03,0x3c1812,13);for(let s of [-1,1])for(let y of [.7,1.7])M.box_('trim',g,s*.56,19.21,y,.7,.06,.03,0x2b2523,13)}
  // the tower: a stage with a ledge, a plain one, the bells behind pointed openings, battlements and a cross with a ring
  const [t0,t1,u0,u1]=[74.87,78.3,19.9,23.3],mid=[(t0+t1)/2,(u0+u1)/2]
  bx('shell',t0-.13,t1+.13,u0-.13,u1+.13,-1,4.4,WHITE);bx('trim',t0-.2,t1+.2,u0-.2,u1+.2,4.4,4.52,WHITE,13);bx('trim',t0-.06,t1+.06,u0-.06,u1+.06,11.72,11.84,WHITE,13);bx('shell',t0+.2,t1-.2,u0+.2,u1-.2,11.7,15.2,WHITE);bx('trim',t0+.08,t1-.08,u0+.08,u1-.08,15.1,15.24,WHITE,13)
  for(let [n,p] of [[[0,-1],[mid[0],u0+.2]],[[0,1],[mid[0],u1-.2]],[[-1,0],[t0+.2,mid[1]]],[[1,0],[t1-.2,mid[1]]]]){let g=wallAt(P,p,n)
   for(let s of [-1,1]){M.box_('trim',g,s*1.24,-.05,11.7,.56,3.45,.12,WHITE);M.opening(...g.at(s*.49,-.01),12.47,.55,1.52,g.uz,-g.ux,WHITE,{round:'point',glass:false,dark:0x23262a,rim:.07});M.box_('trim',g,s*.49,-.12,12.52,.44,.98,.03,0x4a4d50,6)}
   M.box_('trim',g,0,-.05,11.7,1.95,.54,.12,WHITE);M.box_('trim',g,0,-.05,14.33,1.95,.82,.12,WHITE)
   M.box_('trim',g,0,.1,15.2,2.9,.3,.2,WHITE);for(let [a,w,h] of [[0,1.02,.62],[0,.56,.84],[-1.27,.56,.84],[1.27,.56,.84]])M.box_('trim',g,a,.1,15.2,w,h,.22,WHITE)}
  bx('trim',t0+.3,t1-.3,u0+.3,u1-.3,15.18,15.26,0xb9b4a8,13)
  bx('trim',mid[0]-.075,mid[0]+.075,mid[1]-.075,mid[1]+.075,15.2,19.7,DARK,13);bx('trim',mid[0]-.9,mid[0]+.9,mid[1]-.07,mid[1]+.07,18.73,18.88,DARK,13)
  for(let i=0;i<12;i++){let p=j=>at(mid[0]+.44*Math.cos(j*PI/6),mid[1],18.8+.44*Math.sin(j*PI/6));M.bar(p(i),p(i+1),.09,DARK)}
  lancet([76.6,u0-.13],[0,-1],1.67,.3,1.16,.12);{let g=wallAt(P,[76.6,u0-.13],[0,-1]);M.box_('trim',g,0,-.12,1.5,.62,.08,.22,0xd8d2c4,13)}
  // the round of the baptistery beside it with twin windows, the nave with a window between every two buttresses
  for(let a of [73.55,74.05])lancet([a,22.4],[0,-1],1.6,.3,.86,.08);for(let o of [24.4,24.9])lancet([72,o],[-1,0],1.6,.3,.86,.08)
  for(let [d,n,list,posts] of [[85.95,[1,0],[32.4,34.9,38.2,41.6],[33.6,36.5,39.9,43.3]],[74.95,[-1,0],[32.6,35.4,38.1],[31.4,34,36.8]]]){for(let o of list)lancet([d,o],n,1.35,1,2.65,.16)
   for(let o of posts){let g=wallAt(P,[d,o],n);M.box_('shell',g,0,-.32,-1,.5,3.9,.66,CREAM);let q=(a,b,y)=>M.at3(g,a,b,y);face([q(-.32,-.74,2.82),q(.32,-.74,2.82),q(.32,0,3.75),q(-.32,0,3.75)],(v=>[v[0],.8,v[2]])(N(...n)),GREY,11)
    for(let s of [-1,1])face([q(s*.25,-.65,2.9),q(s*.25,0,2.9),q(s*.25,0,3.7)],M.aside(g,s),CREAM)}}
  for(let o of [28.6,30])lancet([87.25,o],[1,0],1.1,.7,1.9,.13);for(let o of [28.7,30.2])lancet([73.65,o],[-1,0],1.1,.7,1.9,.13)
  for(let s of [-.42,.42]){lancet([84.6,46.35+s],[1,0],5.6,.5,1.25,.12);lancet([AXIS+s*3,48],[0,1],3.2,1,3,.16)}for(let i=0;i<7;i++){let g=wallAt(P,[84.6,45+i*.44],[1,0]);M.box_('trim',g,0,-.05,7,.17,.17,.06,0x4a4541,13)}
  // the porch towards Stirling Road, with a lamp
  {let g=wallAt(P,[88,25.2],[1,0]);M.opening(...g.at(0,-.01),0,1.5,2.5,g.uz,-g.ux,WHITE,{glass:false,dark:0x5a2c22,rim:.18});M.box_('trim',g,1.25,-.14,1.9,.2,.36,.2,0x2b2d2c,13);M.box_('trim',g,1.25,-.14,1.97,.14,.2,.23,0xf5dfa8,13)}})
 near(P,AXIS,18.6,4,()=>{let y=floorOf(P,wings);steps(P,[AXIS,19.34],[0,-1],y,3.5,.34,0xb3a28c,.5);for(let s of [-1,1]){railing(P,[AXIS+s*1.85,19.2],[AXIS+s*1.85,17.9],y-.12,.95,DARK);solid(P,[AXIS+s*1.85,19.2],[AXIS+s*1.85,17.9],.06)}})
 near(P,88.6,25.2,3,()=>steps(P,[88,25.2],[1,0],floorOf(P,wings),2.6,.34,0xb87a55,.4))
}
{ // the garage of the priest behind the church, and a shed behind the hall
 build(P,[{r:[76.6,85,50.3,54.4],h:2.7,f:1,roof:'flat',win:0,wall:WHITE,col:0xc9c6bd,rim:.2,doors:[['d+',51.9,2.6,2.1,0x6b4a35,6]]}])
 build(P,[{r:[54.3,60.5,50.4,53.3],h:2.3,f:1,roof:'lean',to:['o-'],pitch:.12,over:.2,win:0,wall:CREAM,col:0x8c3f33,doors:[['d-',52,.9,2,0x5b4c3d]]}])
}
{ // the hall: brown brick towards the car park, blank plaster at both ends, a long tiled roof with two strips of glass that start at its edge
 const w={r:[43.4,68.3,33,49.4],h:3.85,f:1,roof:'gable',run:'d',pitch:.72,over:.3,col:GREY,wall:0xd3d0c8,win:0,barge:WHITE,skins:[...[[43.4,49.7,-.2,2.7],[51.5,51.95,-.2,2.7],[51.95,53.25,-.2,.9],[53.25,53.7,-.2,2.7],[56.9,58.8,-.2,2.7],[60.8,68.3,-.2,2.7],[43.4,68.3,2.7,3.65]].map(([a,b,y0,y1])=>['o-',a,b,y0,y1,BRICK,20]),['o+',43.4,68.3,-.2,.9,BRICK,20]],
  doors:[['o-',59.8,1.9,2.6,0xb9c6cc,19,WHITE],['o-',55.3,3.1,2.6,0x3a2620,7,0x5a4030],['o-',50.6,1.7,2.6,0xb9c6cc,19,WHITE]],wins:{'o+':[4,.34,1,2.4]},on:[[49.5,51.4,33.9,37.6,'glass'],[59.9,61.9,33.9,37.6,'glass'],[49.5,51.4,45,48.6,'glass'],[59.9,61.9,45,48.6,'glass']]}
 build(P,[w],y=>{let g=wallAt(P,[52.6,33],[0,-1]);M.opening(...g.at(0,-.02),1,1.15,1.55,g.uz,-g.ux,WHITE,{round:false,nxw:2,nyw:2,rim:.1})
  let q=(d,o,h)=>M.at3(M.grid(...P.at(0,0),...P.toWorld(1,0)),d,o,h),r=o=>3.85+.72*(o-33);face([q(43,41.2,9.86),q(68.7,41.2,9.86),q(68.7,49.75,3.7),q(43,49.75,3.7)],[P.toWorld(0,.72)[0],1,P.toWorld(0,.72)[1]],0x8a7260,11) // the side away from the car park is brown
  // white wedges carry the glass out over the edge
  for(let d of [49.5,51.4,59.9,61.9])for(let s of [-1,1]){let v=P.toWorld(s,0);face([q(d+s*.05,32.6,r(32.6)-.05),q(d+s*.05,37.7,r(37.7)),q(d+s*.05,37.7,r(37.7)+.2),q(d+s*.05,32.6,r(32.6)+.55)],[v[0],0,v[1]],WHITE,13,'trim')}
  for(let [a,b] of [[49.5,51.4],[59.9,61.9]]){let v=P.toWorld(0,-1);face([q(a,32.6,r(32.6)-.1),q(b,32.6,r(32.6)-.1),q(b,32.6,r(32.6)+.55),q(a,32.6,r(32.6)+.55)],[v[0],0,v[1]],WHITE,13,'trim')
   face([q(a,32.6,r(32.6)+.55),q(b,32.6,r(32.6)+.55),q(b,37.7,r(37.7)+.2),q(a,37.7,r(37.7)+.2)],[0,1,0],0x5c6c74,13,'trim')}})
}
// parking places before the hall and along the garden
near(P,55,28,16,()=>{for(let d of [44.3,47.05,49.6,52.2,54.8,57.4,60,62.6,65.2])stroke(P,[d,25.7],[d,30.3],.1)});near(P,55,16,12,()=>{for(let d of [44.3,47,54.8,57.5,62.7])stroke(P,[d,13.5],[d,18.3],.1)})
for(let [d,o,s] of [[58.7,28,1],[48.4,28.1,1],[66.6,27.8,1],[45.7,15.9,-1],[56.2,16,-1]])CARS.push([...P.at(d,o),Math.atan2(...P.toWorld(0,s))])

// ---------------------------------------------------------------- what stands round it
{
 const bars={h:1.75,col:DARK,post:DARK,ivy:1.12,t:.5},open={h:1.75,col:DARK,post:DARK},tall={h:2.45,t:1.1,col:0x8a9a48,leaves:[0xd8e086,0xc0ce70,0xe4bc80,0xccd87c,0xd4dc80]},gate={h:1.85,type:17,col:DARK,post:DARK},wall={h:2,col:WHITE}
 // railings with a clipped hedge along Protea Road that step back to the gate, bare at the corner, and a tall hedge with red tips along the other two streets
 lines_(P,[[41.3,7,'bars',bars],[52,6.7,'bars',bars],[60,7.05,'bars',bars],[70,7,'bars',bars],[78.3,6.9,'bars',open],[79.1,8.9,'gate',gate],[81.2,8.8,'bars',open],[82.1,6.7,'bars',bars],[91.2,6.3,'bars',open],[95.3,6.1,'bars',open],[95.5,9.2,'hedge',tall],[95.5,49.1,'gate',{...gate,h:2}],[95.5,53.6,'wall',wall],[85,53.6]],
  [[76.6,53.6,'wall',wall],[39.7,53.6,'hedge',{...tall,h:2.9}],[40,38,'hedge',{...tall,h:2.65}],[40.2,25.4,'gate',{...gate,h:1.8}],[39.9,20.3,'hedge',{...tall,h:2.7}],[39.9,13,'hedge',tall],[40.4,8.2,'hedge',tall],[41.3,7]])
 // the notice boards
 for(let [d,o,n,w] of [[94.3,7.7,[.779,-.629],2.4],[47,10,[-.6,-.8],2.4]])near(P,d,o,3,()=>{let g=wallAt(P,[d,o],n),y=P.level(d,o);for(let s of [-1,1]){let [a,b]=P.back(...g.at(s*(w/2-.35),.09));stick(P,a,b,3.1,.09,0xd8d8d2)}M.level(y+.28);M.box_('trim',g,0,0,1.5,w,1.3,.06,0x2f4aa0,13);M.box_('trim',g,0,-.01,1.55,w-.1,1.2,.07,0xf4f4f0,13)
  M.words("ST BERNARD'S CATHOLIC CHURCH",g,0,2.5,w-.24,.24,'#2f4aa0');M.words('TIMES OF SERVICES',g,0,2.2,w*.42,.13,'#2f4aa0');for(let i=0;i<5;i++){M.box_('trim',g,.55,-.05,2.06-i*.1,.6,.035,.02,0x5a6ab0,13);M.box_('trim',g,-.2,-.05,2.06-i*.1,.28,.035,.02,0x5a6ab0,13)}solid(P,P.back(...g.at(-w/2,0)),P.back(...g.at(w/2,0)),.08)})
 // cypresses at the corner of Stirling Road, a tree that spreads low over the gate, palms and spiky plants behind the railings, planes and oaks along the streets
 for(let [d,o,h,r] of [[93.8,9.6,12.5,.95],[92.5,10.6,11.6,.9],[91.2,9.6,11.2,.8],[92.2,8.7,9.8,.7],[89,9.9,9.2,.55],[90.2,11.4,9.8,.75],[93.6,11.8,9,.8],[91.4,12.6,8.4,.7]])cypress(P,d,o,h,r)
 big(...P.at(85.2,11.4),7.2,10,{...LIGHT,low:.2,thick:.42,limbs:8,hang:8,leaf:[0xd8e48c,0xc4d678,0xe6eea0],bark:0x5b5048});big(...P.at(79.4,12.6),3.7,6,{...LIGHT,low:.3,thick:.16,limbs:6,hang:4,leaf:[0xd8e48c,0xc4d678,0xe6eea0],bark:0x5b5048});big(...P.at(88.6,14.4),4.6,4.4,{...LIGHT,low:.24,thick:.14,hang:3,leaf:[0xc6d2a0,0xb4c48c,0xd8e0b4]})
 big(...P.at(72.6,9.9),9.6,6.6,{...GLOSSY,low:.24,limbs:7});big(...P.at(65.4,10),10.5,8,{...GLOSSY,low:.26,limbs:7});big(...P.at(58.4,9.9),9.5,7.5,{...OAK,low:.26});for(let [d,o,h] of [[52.5,9.8,17],[47.8,10.8,16],[59.2,12.2,15]])big(...P.at(d,o),h,8.5,{...EVERGREEN,low:.2,limbs:9,leaf:[0x9aa87c,0x86966c,0xb0bc92],bark:0x6b5d50,hang:9})
 datePalm(...P.at(41.2,16.9),6.2);yucca(...P.at(43.6,10.4),[[0,0,6.3,1.3],[.9,.3,5,1.2],[-.7,.5,4.3,1.2],[.2,-.8,3.4,1.1]]);for(let [d,o,h] of [[45.3,9.4,3.4],[49.8,9.4,2.9],[62.2,9.5,2.2]])near(P,d,o,2,()=>{let [x,z]=P.at(d,o);stick(P,d,o,h,.16,0x8d7f6c);tuft(x,h-.35,z,1.05,0x9c875a);tuft(x,h,z,1.3,0x8fa566);tuft(x,h+.15,z,1.1,0xa9bb80)})
 for(let [d,o,l] of [[50.9,8.6,1.1],[55.4,8.8,1.3],[68.9,8.7,1.2],[43,12.4,1.2]])near(P,d,o,2,()=>frond(...P.at(d,o),l))
 big(...P.at(36.95,31.7),10,8.5,{...PLANE,low:.36});big(...P.at(37.7,28),9,8,{...LEAFLESS,limbs:7,thick:.42,low:.3,bark:0x978d80}) // two planes, the first with only a few leaves so early in spring
 near(P,37.7,28,4,()=>{let [x,z]=P.at(37.7,28);for(let i=0;i<30;i++){let a=i*2.4,r=8*(.12+.4*Math.sqrt(hash(i,7)));clump(x+r*Math.cos(a),z+r*Math.sin(a),10.4*(1-.36*(r/4)**2)-1.7*hash(i,3),1+.6*hash(i,1),.8,[0xd8e88c,0xc6da78,0xe4f09c][i%3])}})
 for(let [d,o,h,w] of [[97.1,19.4,10,8],[96.9,32.8,9.5,8.5],[97,45,9,7.5]])big(...P.at(d,o),h,w,{...PLANE,low:.3})
 big(...P.at(91.2,43.6),11,8,{...PLANE,low:.34});big(...P.at(91,33),8.5,6,{...EVERGREEN,low:.24});big(...P.at(92.6,20.5),5.2,4.4,{...LIGHT,low:.26,thick:.15,leaf:[0xc6d2a0,0xb4c48c,0xd8e0b4]});for(let [d,o] of [[72.4,33.6],[71.8,36.6],[70.6,14.6],[71,18.4],[92.8,29],[89.6,30.4]])near(P,d,o,2,()=>clump(...P.at(d,o),.75,1.5,1.6,0x9fbb62))
 for(let i=0;i<9;i++)near(P,91.8+i*.4,7.4,1,()=>{let [x,z]=P.at(91.8+i*.4,7.1+.8*hash(i,5));tuft(x,.1,z,.75,i%2?0x9fbb62:0x86a45c)}) // agapanthus behind the bare railings
 // the lamp at the corner of Stirling Road stands on a slim pole held by a stay, with a timber guard round its foot
 near(P,97.2,6,6,()=>{let [x,z]=P.at(97.2,6),[u,v]=P.at(96.3,12);stick(P,97.2,6,9,.2,0xa9adad);lampPost(x,z,Math.atan2(...P.toWorld(.2,-1)),7.6,1.9,true);beam(0x23282a,x,7.4,z,u,0,v,.025,airTube);beam(0xcfc6b2,u,0,v,u+(x-u)*.24,1.75,v+(z-v)*.24,.12);furniture.push([u,v,u,v,.1,false])})
}

// ---------------------------------------------------------------- the plot opposite, behind a wall of pale concrete made to look like bricks, under big trees
const FRONT=[[80,-5.2],[90,-4.95],[100,-4.85],[104.6,-8.6],[106.6,-14.6],[109,-22.6],[111.4,-30.4],[112.4,-33.6],[113.4,-36.9]]
{
 patch(7,[...FRONT.slice(0,7),[96.4,-33.7],[81.2,-27.3],[81.2,-22.7]]);patch(13,[[80,-3.95],[100,-3.95],[104.6,-4.1],[106.6,-4.9],[107.9,-6.8],[108.5,-9.2],[106.2,-9.4],...FRONT.slice(0,4).reverse()]);patch(7,[[108.5,-9.2],[110.3,-15.2],[112.9,-25],[115.3,-34],[116.2,-37.5],[113.4,-36.9],[111.4,-30.4],[109,-22.6],[106.6,-14.6],[104.8,-9.2]]);lay(P,4,[[112.6,-33.8],[115.3,-33.6],[116.2,-37.2],[113.5,-36.9]])
 const pale={h:1.95,type:20,col:0xcfd6d8,post:0xd2d8da,piers:2.05},[a,b,c,d,e,f,g,h,i]=FRONT
 lines_(P,[...[a,b,c].map(q=>[...q,'panel',pale]),...[d,e,f].map(q=>[...q,'panel',{...pale,zap:1}]),[...g,'panel',pale],[...h,'gate',{h:1.9,type:21,col:0x5f8a78,pier:WHITE}],i],[[...g,'wall',{h:1.9,col:WHITE}],[100.2,-33.1,'wall',{h:1.9,col:WHITE}],[96.3,-33.2]],[[81.2,-22.7,'wall',{h:1.9,col:WHITE}],[81.2,-27.3]])
 for(let [d,o,h,w,how] of [[82.4,-8.6,8.6,7.6,LIGHT],[88.4,-8.2,8.2,7,GLOSSY],[94.2,-8.6,8.6,7.4,OAK],[99.6,-9.4,8.8,7.6,EVERGREEN],[103,-14.6,9.4,7.6,EVERGREEN],[104.8,-21,8.6,7,OAK],[84.6,-16.4,9,8,PLANE],[97.4,-17.6,9.6,8.4,EVERGREEN]])big(...P.at(d,o),h,w,{...how,low:.2,limbs:7,thick:.3,hang:7})
 for(let i=0;i<11;i++){let d=80.6+i*1.72;near(P,d,-5.4,3,()=>{let [x,z]=P.at(d,-5.7);clump(x,z,2.35+.5*hash(i,2),2.1,1.5+.5*hash(i,5),[0x9fbb62,0x86a45c,0xb4c872][i%3],1.7);if(i%3===1)shape(shrub,new T.Color(0xc4488c).multiplyScalar(1.2),x,2.7,z,.8,.6,.8,0,i)})}
 for(let [d,h] of [[81.4,3.4],[83.6,3],[85.6,2.6]])near(P,d,-5.8,3,()=>clump(...P.at(d,-5.8),2.7,3.1,h,0xb8d47a,2.4));for(let i=0;i<8;i++)near(P,80.6+i*.8,-4.9,2,()=>{let [x,z]=P.at(80.6+i*.8,-4.95);shape(shrub,new T.Color(i%2?0x9fbb62:0x86a45c).multiplyScalar(1.35),x,.98,z,1.5,2.15,.7,0,Math.atan2(...P.toWorld(0,1)))}) // the ivy of the house beside it goes on along the wall
 near(P,104.8,-8.9,3,()=>{for(let [d,o,h] of [[102.9,-6.9,2.5],[103.6,-7.7,2.9],[104.2,-8.2,2.6]])clump(...P.at(d,o),h*.45,1.5,h,0x6f8d50)})
 for(let [d,o] of [[108.6,-17.4],[110.4,-23],[107.6,-12.8]])near(P,d,o,2,()=>{let [x,z]=P.at(d,o);tuft(x,.15,z,.95,0x93a874);tuft(x,.3,z,.7,0xa8ba84)});near(P,100.4,-4.3,3,()=>{for(let i=0;i<9;i++){let [x,z]=P.at(100.2+i*.52,-4.35-.25*hash(i,1)),r=.16+.12*hash(i,4);M.level(gnd(x,z));M.turned('trim',x,z,[[r,-.05],[r*1.05,r*.8],[.02,r*1.35]],6,[0xcdbfae,0xb59a86,0xd9d2c4][i%3],25,i)}})
 // two silver poles, the one at the corner with a lamp
 near(P,104.6,-4.45,6,()=>{let [x,z]=P.at(104.6,-4.45);stick(P,104.6,-4.45,9.2,.2,0xa9adad);lampPost(x,z,Math.atan2(...P.toWorld(.5,.86)),7.8,2,true)});near(P,108.6,-11.5,4,()=>stick(P,108.6,-11.5,8.6,.18,0xa9adad))
 for(let [d,o,n] of [[91.8,-4.85,[0,1]],[104.9,-9.9,[.95,.3]]])near(P,d,o,2,()=>{let g=wallAt(P,[d,o],n);M.level(P.level(d,o));M.box_('trim',g,0,-.12,1.2,.5,.42,.03,0x2f4f9c,13)}) // boards of the firms that guard it
}

// ================================================================ into the square
const CHURCH=inP([37,5],[97,5],[97.5,55],[37,55]),PLOT=inP([79.6,-4],[104,-4],[108.6,-8],[114.5,-37.2],[97.2,-36],[81.4,-27],[80.4,-22])
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i!==13||j!==14||data.bernard)return;data.bernard=true
 const gone=(x,z)=>inside(CHURCH,x,z)||inside(PLOT,x,z)
 data.B=data.B.filter(b=>!inside(CHURCH,...middle(b[2])))
 for(let k of ['walls','trees','cars','things'])if(data[k])data[k]=data[k].filter(([x,z])=>!gone(x,z)&&(k!=='trees'||free(x,z,1)))
 data.lamps=(data.lamps||[]).filter(([x,z])=>{let [d,o]=P.back(x,z);return !gone(x,z)&&!(d>94&&d<113&&Math.abs(o)<13)})
 for(let r of data.signs||[])if(r[3]==='Chamberlain Road'&&hypot(r[0]-6679,r[1]-7180)<25)[r[0],r[1]]=P.at(117,-6)
 deliver(data,6500,7000)})
}
