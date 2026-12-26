'use strict' // keeps the names of the functions below out of the game's own
// The two churches of Rouwkoop Road in Rondebosch. St Michael's Catholic Church: the square church of red brick under a slate
// roof with a white top, its tower and cross over the porch, the court paved in squares, the old church that is its hall now, the
// rooms behind it and both car parks. And the Dutch Reformed church where the road goes on as St Andrews Road along the railway:
// pale walls, white buttresses and pointed windows, the tower with its spire, the round vestry, the hall and the offices.
// Outlines come from the map and from aerial pictures; heights, windows, colours and planting were read off Street View and
// photographs by eye, and the shapes of the roofs and the heights were checked against a 3D map. None of the pictures are in the game. Sides that no picture shows are guesses.
// Built with city/place-kit.js. Applied when a square arrives.
{
const M=CITY.mason,{sin,cos,PI}=Math,{at3,ahead,aside,face,box_,turned,opening,gable,hood,bar,words,look}=M
const WHITE=0xf4f2ec,DARK=0x24282b,SLATE=0x5d6166,BRICK=0x96604c,STONE=0xd8cbb0,CREAM=0xe2d2b8,PALE=0xdfdfd8,WOOD=0x4b2a20,GOLD=0xd8b23c
const kit=CITY.placeKit(),{frame,ROWS,OAK,LIGHT,GLOSSY,EVERGREEN,PLANE,CARS,big,clump,tuft,datePalm,cypress,rect,lay,path,near,lines_,floorOf,build,bare,stroke,slab,stick,solid,wallAt,steps,inside,middle,free,deliver}=kit
const heading=(x,z)=>Math.atan2(z,x)*180/PI
const R=frame(7866.7,5547,heading(.9468,-.3219)) // along Rouwkoop Road, o to the south: the churchyard is at o below -6
const S=frame(7882.8,5503.6,heading(.8966,.4428)) // the middle of St Michael's: d to the garden, o to the court
const O=frame(7856.5,5510.1,heading(.958,-.286)) // the old church, where its two roofs meet
const G=frame(8016.6,5401.6,heading(.96,-.28)) // the Dutch Reformed church, where its roofs meet: d to the railway, o to the south
const patch=(K,surface,p)=>{for(let t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))lay(K,surface,t.map(i=>p[i]))}
const world=(K,...l)=>l.map(q=>K.at(...q)),gridOf=K=>M.grid(...K.at(0,0),...K.toWorld(1,0))
// a window with a pointed head on a wall of the grid f: at (a, b), on the side that looks along s: 0 is b-, 1 b+, 2 a-, 3 a+
const lancet=(f,a,b,s,y,w,h,col=WHITE,how={})=>{let g=look(f,a,b,s);opening(...g.at(0,-.01),y,w,h,g.uz,-g.ux,col,{round:'point',rim:.14,nxw:Math.max(2,Math.round(w/.45)),nyw:Math.round(h/.5),bar:0x4a4f55,...how});return g}
const pane=(f,a,b,s,y,w,h,how={})=>{let g=look(f,a,b,s);opening(...g.at(0,-.01),y,w,h,g.uz,-g.ux,WHITE,{round:false,rim:.1,nxw:2,nyw:3,bar:0xf0f0ea,...how});return g}

// ================================================================ St Michael's
const EAVES=4.9,TOP=9,SLAB=4.3
function stMichael(){
 const f=gridOf(S),P=(a,b,y)=>at3(f,a,b,y),wall=(a0,b0,a1,b1,y0,y1,out,col=BRICK,type=20)=>face('shell',[P(a0,b0,y0),P(a1,b1,y0),P(a1,b1,y1),P(a0,b0,y1)],[f.ux*out[0]-f.uz*out[1],0,f.uz*out[0]+f.ux*out[1]],col,type)
 const N=(a,b,y=0)=>[f.ux*a-f.uz*b,y,f.uz*a+f.ux*b]
 // the corner towards the road is cut off for the porch
 wall(-14,-14,14,-14,-1,EAVES,[0,-1]);wall(-14,-14,-14,14,-1,EAVES,[-1,0]);wall(14,-14,14,5.3,-1,EAVES,[1,0]);wall(-14,14,6,14,-1,EAVES,[0,1])
 wall(6,14,6,11,-1,EAVES,[1,0]);wall(14,5.3,10.6,7.1,-1,EAVES,[.4,1])
 // the roof: slates up to a white one that is nearly flat
 const e=14.65,low=EAVES+.15,k=(TOP-low)/(e-9),up=m=>low+k*(e-m),y1=up(10.6),y2=up(11)
 const slope=(p,n)=>face('shell',p.map(q=>P(...q)),N(...n),SLATE,11)
 slope([[-e,-e,low],[e,-e,low],[9,-9,TOP],[-9,-9,TOP]],[0,-1,1]);slope([[-e,-e,low],[-e,e,low],[-9,9,TOP],[-9,-9,TOP]],[-1,0,1])
 slope([[e,-e,low],[e,5.1,low],[10.6,7.1,y1],[9,.2,TOP],[9,-9,TOP]],[1,0,1]);slope([[-e,e,low],[6,e,low],[6,11,y2],[1,9,TOP],[-9,9,TOP]],[0,1,1])
 slope([[10.6,7.1,y1],[9,.2,TOP],[1,9,TOP]],[1,1,1.6]);slope([[10.6,7.1,y1],[1,9,TOP],[6,11,y2]],[1,1,1.6])
 for(let [a,b] of [[[e,5.1,low],[10.6,7.1,y1]],[[6,e,low],[6,11,y2]]]){let out=a[0]>7?[.4,1]:[1,0];face('shell',[P(a[0],a[1],low-.5),P(b[0],b[1],low-.5),P(b[0],b[1],b[2]),P(...a)],N(...out),WHITE,8)} // the cut ends of both slopes
 face('shell',[P(10.6,7.1,-1),P(6,11,-1),P(6,11,y2-.5),P(10.6,7.1,y1-.5)],N(1,1),BRICK,20);face('trim',[P(10.65,7.16,y1-.55),P(6.05,11.06,y2-.55),P(6.05,11.06,y2+.02),P(10.65,7.16,y1+.02)],N(1,1),WHITE,13)
 face('shell',[[-9,-9],[9,-9],[9,.2],[1,9],[-9,9]].map(([a,b])=>P(a,b,TOP+.02)),[0,1,0],0xe6e8ea,21)
 box_('trim',f,-3.6,-5.4,TOP,3.6,.45,1.7,0xd9dcde,13);box_('trim',f,-3.6,-5.4,TOP+.45,3.4,.05,1.5,0x7fa3b0,13);box_('trim',f,-8,-7.6,TOP,.9,.7,.9,0xc9cccd,13)
 // white boards along the eaves, and what one sees under them
 for(let [a,b,w,d] of [[0,-e,2*e,.1],[-e,0,.1,2*e],[e,(5.1-e)/2,.1,e+5.1],[(6-e)/2,e,e+6,.1]])box_('trim',f,a,b,EAVES-.42,w,.6,d,WHITE,13)
 for(let [a0,a1,b0,b1] of [[-e,e,-e,-14],[-e,-14,-14,14],[14,e,-14,5.1],[-e,6,14,e]])face('trim',[P(a0,b0,EAVES-.4),P(a1,b0,EAVES-.4),P(a1,b1,EAVES-.4),P(a0,b1,EAVES-.4)],[0,-1,0],WHITE,13)
 // pointed windows under white hoods, with a white vent below each
 const light=(a,b,s,h=2.5)=>{let g=look(f,a,b,s),y=1.55;opening(...g.at(0,-.01),y,.95,h,g.uz,-g.ux,WHITE,{round:'point',rim:.05,nxw:2,nyw:5,bar:0x3a3f45})
  for(let t of [-1,1]){bar(at3(g,t*.62,-.12,y+h-.72),at3(g,0,-.12,y+h+.16),.17,WHITE);bar(at3(g,t*.62,-.12,y+h-.72),at3(g,t*.62,-.12,y+h-1.15),.15,WHITE)}
  box_('trim',g,0,-.06,.3,.95,.8,.1,0xe4e2da,21);box_('trim',g,0,-.08,y-.16,1.2,.12,.16,WHITE,13)}
 for(let b of [-12.2,-10.6,-7.2,-5.6,-2.2,-.6,2.8])light(14,b,3);for(let a of [-12,-10.4,-7,-5.4,-2,-.4,3])light(a,14,1);for(let b of [-10,-6,-2,2,6,10])light(-14,b,2,2.2);for(let a of [-10,-6,-2,2,6,10])light(a,-14,0,2.2)
 for(let [a,b] of [[14.12,-3.9],[14.12,-8.9],[-3.7,14.12],[-8.7,14.12]])box_('trim',f,a,b,-.2,.11,EAVES,.11,WHITE,13)
 // the porch: a white slab over the cut corner, doors of dark wood, and the foot of the tower at its tip
 face('shell',[[6,10.9],[10.6,7],[14,5.2],[14.6,5.2],[14.6,14.6],[6,14.6]].map(([a,b])=>P(a,b,SLAB)),[0,1,0],0xe9ebec,10);face('trim',[[6,10.9],[10.6,7],[14,5.2],[14.6,5.2],[14.6,14.6],[6,14.6]].map(([a,b])=>P(a,b,SLAB-.5)),[0,-1,0],WHITE,13)
 box_('trim',f,14.6,9.9,SLAB-.5,.1,.52,9.5,WHITE,13);box_('trim',f,10.3,14.6,SLAB-.5,8.7,.52,.1,WHITE,13)
 {let q=[8.3,9.05],n=N(3.9,4.6),l=Math.hypot(n[0],n[2]),g=M.grid(...f.at(...q),-n[2]/l,n[0]/l);box_('trim',g,0,-.05,0,5.6,3.5,.12,WOOD,21);for(let t of [-1.4,0,1.4])box_('trim',g,t,-.12,0,.12,3.5,.08,0x2f1a14,13);for(let t of [-.12,.12])box_('trim',g,t,-.16,1,.04,.5,.05,GOLD,13)}
 for(let [a,b,w,d] of [[12.1,14.1,4,.6],[14.1,12.1,.6,4],[10.4,12.4,.5,3.2],[12.4,10.4,3.2,.5]])box_('shell',f,a,b,-1,w,SLAB+.5,d,BRICK,20)
 // the tower: a cross in plan, brick with dark slots in its corners, a white foot and a white crown in steps
 const c=[12.05,11.75],T1=13.3;box_('shell',f,...c,SLAB,3.7,.75,3.7,WHITE)
 for(let [w,d] of [[3.2,1.7],[1.7,3.2]])box_('shell',f,...c,SLAB+.7,w,T1-SLAB-.7,d,BRICK,20)
 box_('shell',f,...c,SLAB+.7,2.35,T1-SLAB-1.1,2.35,0x2a2422,8);for(let i of [-1,1])for(let j of [-1,1])box_('shell',f,c[0]+i*1.18,c[1]+j*1.18,SLAB+.7,.42,T1-SLAB-1,.42,0x80503f,20)
 for(let [w,d,h] of [[3.3,1.45,.55],[1.45,3.3,.55],[2.3,2.3,.95]])box_('shell',f,...c,T1-.1,w,h,d,WHITE);for(let i of [-1,1])for(let j of [-1,1])box_('trim',f,c[0]+i*1.18,c[1]+j*1.18,SLAB+.75,.5,1.3,.5,WHITE,13)
 box_('trim',f,...c,T1+.8,.5,.9,.5,WHITE,13)
 {let [x,z]=f.at(...c);turned('trim',x,z,[[.13,T1+1.6],[.08,T1+4.6],[.01,T1+4.65]],8,WHITE)}
 {let g=M.grid(...f.at(...c),...[R.toWorld(1,0)].flat());box_('trim',g,0,0,T1+3.45,1.7,.14,.12,WHITE,13)}
}
{let [row]=S.rows({wings:[{r:[-14,14,-14,14],h:EAVES,f:1,roof:'flat',win:0,wall:BRICK}]});const wings=[{r:[-14,14,-14,14]}];row.draw=()=>{M.level(floorOf(S,wings));stMichael()};ROWS.push(row);near(S,9.5,9.5,6,()=>{for(let [p,q] of [[[14,5.3],[10.6,7.1]],[[10.6,7.1],[6,11]],[[6,11],[6,14]]])solid(S,p,q,.2)}) // the walls round the porch
bare(S,-15,15,-15,15)}

// ---------------------------------------------------------------- the old church, now the hall, and the rooms behind it
{
 const nave={h:5.4,f:1,roof:'gable',over:.3,col:SLATE,wall:STONE,win:0},flat={f:1,roof:'flat',win:0,wall:CREAM,rim:.3,cap:WHITE,col:0xd6d8d6}
 const wings=[{...nave,r:[-4.8,4.8,-8.8,9.8],run:'o',pitch:1.25},{...nave,r:[-23.5,-2,-4.3,5],run:'d',pitch:1.28},{...flat,r:[-20.6,-13,4.6,8],h:3.1},
  {...flat,r:[-12.4,8.4,-23.4,-8.6],h:4.2},{...flat,r:[-15.2,-12,-12.4,-4.2],h:3.3},{...flat,r:[8.2,16.4,-21,-13.4],h:4.2,roof:'lean',to:['o-'],pitch:.12,over:.2,col:0xd3dae0},{...flat,r:[8.2,12.4,-13.6,-9.4],h:3.4},
  {...flat,r:[-12.4,-7.8,-34.2,-23.3],h:3.6},{...flat,r:[-1.5,2,-34.2,-23.3],h:3.2,col:0x9a5a42},{r:[-12.2,2.2,-46.4,-34],h:5.6,f:2,roof:'hip',pitch:.62,col:0xa8543a,wall:CREAM,win:[2.8,.42,.9,2.2]}]
 build(O,wings,()=>{
  const f=gridOf(O),rock=0xcbbd9f
  // the gable towards the road between two buttresses, with one tall slit and a small one above it
  gable(look(f,0,9.86,1),9.6,-1,5.4,6,.3,STONE,8,rock);lancet(f,0,9.86,1,2.2,.6,3.4,rock);lancet(f,0,9.86,1,7.4,.35,1.1,rock,{nxw:1,nyw:2})
  gable(look(f,0,-8.86,0),9.6,4.8,5.4,6,.3,STONE,8,rock);lancet(f,0,-8.87,0,5.9,1,2.6,rock)
  gable(look(f,-23.56,.35,2),9.3,-1,5.4,5.95,.3,STONE,8,rock);lancet(f,-23.56,.35,2,3.2,1.2,3.6,rock);{let g=look(f,-23.5,.35,2);M.cross(g,0,.1,11.6,1,rock)}
  for(let [a,b,s] of [[-4.5,9.86,1],[4.5,9.86,1],[4.8,6.4,3],[4.8,2.4,3],[4.8,-1.6,3],[4.8,-5.6,3],[-23.5,-4,2],[-23.5,4.7,2]]){let g=look(f,a,b,s),q=(x,y,o)=>at3(g,x,-o,y);box_('shell',g,0,-.32,-1,.6,4.4,.66,STONE);face('shell',[q(-.36,3.36,.72),q(.36,3.36,.72),q(.36,4.6,0),q(-.36,4.6,0)],[ahead(g,-1)[0],.7,ahead(g,-1)[2]],rock);for(let t of [-1,1])face('shell',[q(t*.3,3.4,.65),q(t*.3,3.4,0),q(t*.3,4.5,0)],aside(g,t),STONE)}
  for(let b of [-7.4,-3.6,.4,4.4,8.2])lancet(f,4.8,b,3,1.8,.75,2.5,rock)
  for(let a of [-22,-11.2,-7.8])lancet(f,a,5,1,1.6,.75,2.6,rock);for(let a of [-21,-17.6])lancet(f,a,-4.3,0,1.6,.75,2.6,rock);for(let a of [-19.4,-17,-14.6])pane(f,a,8,1,.9,1.3,1.4)
  {let g=pane(f,-6,5,1,0,1.5,2.5,{glass:false,dark:0x7a2f22});box_('trim',g,0,-.12,0,.05,2.4,.05,0x3a1812,13)}
  // two dormers on the side of the car park, their fronts white
  for(let a of [-14.1,-8]){let g=look(f,a,3.9,1),q=(x,y,o)=>at3(g,x,o,y),y=6.8;box_('shell',g,0,1.05,y-1.2,1.3,2.5,2.1,WHITE);face('shell',[q(-.65,y+1.3,0),q(.65,y+1.3,0),q(0,y+2.2,0)],ahead(g,-1),WHITE)
   for(let t of [-1,1])face('shell',[q(t*.85,y+1.05,-.2),q(t*.85,y+1.05,2.6),q(0,y+2.3,2.6),q(0,y+2.3,-.2)],[g.ux*t*1.2,1,g.uz*t*1.2],SLATE,11);opening(...g.at(0,-.01),y+.1,.8,1.05,g.uz,-g.ux,WHITE,{round:false,rim:.06,nxw:2,nyw:2})}
  // the hall towards the car park: a row of tall windows, and a doorway of its own under a small pediment
  for(let i=0;i<7;i++)pane(f,-12.4,-22.4+i*1.35,2,1.5,.95,2,{nxw:1,nyw:4});{let g=look(f,-15.2,-10.4,2);box_('shell',g,0,.12,-1,3.4,4.3,.3,CREAM);face('shell',[at3(g,-1.9,-.08,3.3),at3(g,1.9,-.08,3.3),at3(g,0,-.08,4.3)],ahead(g,-1),CREAM)
   for(let t of [-1,1])bar(at3(g,t*2,-.16,3.28),at3(g,0,-.16,4.34),.2,WHITE);opening(...g.at(0,-.05),0,2.3,2.4,g.uz,-g.ux,WHITE,{round:false,rim:.1,nxw:4,nyw:3,bar:0x8a4a2c});M.rose(...g.at(0,-.09),3.7,.24,[g.uz,-g.ux],WHITE,5)}
  for(let i=0;i<4;i++)pane(f,16.4,-20+i*1.7,3,1.1,1,1.4);for(let b of [-32,-29.4,-26.8])pane(f,-12.4,b,2,1,1.1,1.5);for(let i=0;i<5;i++)pane(f,-10+i*3.6,-23.4,0,1.5,1.2,1.6)
 })
 near(O,-16.4,-10.4,3,()=>steps(O,[-15.4,-10.4],[-1,0],floorOf(O,wings),3,.34,0xb8ad9a,.6))
}

// ---------------------------------------------------------------- the ground of the churchyard
{
 const FRONT=-6.3
 patch(R,4,[[-27,FRONT],[4,FRONT],[8.3,-19],[6.1,-27.6],[-4,-34],[-26,-32]]);patch(R,4,[[-34.5,-3.6],[-24.8,-3.6],[-24.8,-20],[-34.5,-20]]) // the car park before the old church and its way in
 patch(R,7,[[17.4,FRONT],[58.6,FRONT],[59.4,-9],[59.6,-37],[49.6,-36.3],[29,-15.6],[17,-9.2]]);patch(R,30,[[4,FRONT],[8.3,-19],[6.1,-27.6],[8.4,-37],[29.4,-15.6],[37.6,-22.4],[39.6,-12.2],[30.6,-9],[18,-7.4],[17.4,FRONT]])
 patch(R,27,[[4.2,FRONT],[8.3,-19],[6.4,-26],[10,-25.6],[12.4,-19],[12.6,-10.6],[13,-9.4],[11.4,FRONT]]);patch(R,27,[[17.6,-9.2],[19.4,-10.6],[27,-10.4],[37,-10.4],[43.4,-9],[43.4,FRONT],[18.4,FRONT]]);patch(R,27,[[45.8,FRONT],[58.6,FRONT],[59.4,-9],[59.5,-31],[56,-31],[55.4,-12],[45.8,-9.4]])
 patch(R,4,[[11.4,FRONT],[18.2,FRONT],[17.4,-3.6],[11.6,-3.6]]);patch(R,27,[[-26.2,-32],[-24.6,-32],[-24.6,-13],[-26.2,-13]]);patch(R,2,[[44,FRONT],[45.6,FRONT],[45.6,-14],[41,-22],[39.6,-21.4],[44,-13.4]])
 lay(O,4,rect(-22,-12.4,-33,-5));lay(O,7,rect(-16.5,-12.4,-23.4,-13));lay(O,2,rect(-24.5,-4.8,5,9.4));lay(O,27,rect(-12.8,-5,6.4,9))
 // the court is laid in squares between lines of red brick, which run with the walls of the church
 const court=world(R,[8.6,-19.4],[7.6,-27],[9,-36],[29.4,-15.6],[37.4,-22.2],[39.4,-12.4],[30.6,-9.2],[18,-7.6],[13,-9.4],[12.6,-18.6]),hit=(d,o)=>inside(court,...S.at(d,o))&&!(d<14.1&&o<14.1)
 for(let turn of [0,1])for(let k=-6;k<=12;k++){let at=k*2.9+(turn?.6:0),from=null;for(let s=-20;s<=36;s+=.5){let q=turn?[s,at]:[at,s],on=s<36&&hit(...q);if(on&&from===null)from=s;if(!on&&from!==null){let a=from,b=s-.5;from=null;if(b-a>.9)near(S,...(turn?[(a+b)/2,at]:[at,(a+b)/2]),(b-a)/2+1,()=>stroke(S,turn?[a,at]:[at,a],turn?[b,at]:[at,b],.26,0x9a5344))}}}
 // white bays, and the yellow ones by the court
 const bays=(d0,n,o0,o1,step=2.5,lean=0)=>near(R,d0+n*step/2,(o0+o1)/2,n*step/2+3,()=>{for(let i=0;i<=n;i++)stroke(R,[d0+i*step,o0],[d0+i*step+lean,o1],.1)})
 bays(-20,6,-24.4,-19.8);bays(-19.5,6,-11.2,-6.7);near(R,0,-12,16,()=>{const y=(p,q)=>stroke(R,p,q,.12,GOLD);y([-2.6,-23.6],[-2.6,-6.8]);y([-2.6,-12],[4.8,-12]);y([.9,-12],[.9,-6.8]);y([-2.6,-23.6],[6.8,-23.6]);for(let i=0;i<4;i++)y([-2.6,-23.4+i*2.85],[6,-20.6+i*2.85]);for(let d of [-.9,2.7]){stroke(R,[d-.4,-9],[d+.4,-9],.1,GOLD);stroke(R,[d,-10],[d,-8.2],.1,GOLD)}
  for(let [p,q] of [[[11.9,-3.9],[17.2,-3.9]],[[11.9,-3.9],[17.2,-8.4]],[[17.2,-3.9],[13,-8.4]]])y(p,q)})
 bays(-58,8,-10.9,-6.9,2.6);bays(-56,7,-20.6,-16.2,2.6);near(R,-47,-18.4,12,()=>stroke(R,[-56,-20.6],[-37.8,-20.6],.1))
 for(let [d,o,s] of [[-16.2,-22,1],[-8.8,-22.2,1],[-13.2,-9,-1],[-51.6,-9,-1],[-46.4,-18.6,1]])CARS.push([...R.at(d,o),Math.atan2(...R.toWorld(0,s))])

 // ---------------------------------------------------------------- walls, gates and railings
 const low={h:.8,col:0xcfcbc2,cap:0xe2dfd6},red={h:.95,col:BRICK,brick:1,cap:WHITE},railed={h:1.75,foot:.8,wall:BRICK,brick:1,col:DARK,slim:1,piers:2.6},high={h:1.55,col:BRICK,brick:1,cap:WHITE},iron={h:1.7,type:17,col:DARK,pier:WHITE}
 lines_(R,[[-61,-6.3,'hedge',{h:.95,t:1}],[-36,-6.3,'open'],[-24.8,-6.3,'wall',low],[4,-6.3,'wall',red],[11,-6.3,'wall',red],[12.3,-7.1,'wall',red],[13,-9.3,'gate',{...iron,h:1.5}],[17.2,-9.3,'wall',red],[17.9,-7.1,'wall',red],[19.4,-6.3,'wall',red],[30,-6.3,'bars',railed],[43.8,-6.3,'gate',iron],[45.7,-6.3,'bars',railed],[57.6,-6.4,'wall',high],[59.2,-8.6,'wall',high],[59.5,-33,'gate',{h:1.7,type:17,col:DARK,pier:BRICK,brick:1}],[59.6,-36.8,'bars',{h:1.8,col:DARK}],[49.9,-36.2]],
  [[4,-6.3,'wall',{...red,h:.6}],[8.3,-19,'wall',{...red,h:.6}],[6.3,-27.2]],[[-24.8,-6.3,'wall',{...low,h:.45}],[-25.2,-13,'hedge',{h:.7,t:.8}],[-25.4,-30.4]])
 // the notice board at the gate, and the lamp of the car park
 near(R,12.4,-9.8,3,()=>{let g=wallAt(R,[10.6,-8.4],[.1,1]);M.level(R.level(10.6,-8.4));for(let t of [-1.05,1.05]){let [a,b]=R.back(...g.at(t,.06));stick(R,a,b,2.5,.09,WHITE)}box_('trim',g,0,0,1.05,2.2,1.4,.07,0x1f3558,13);box_('trim',g,0,-.02,1.1,2.1,1,.07,0xf4f4f0,13);words("ST MICHAEL'S CATHOLIC CHURCH",g,0,2.2,2,.16,'#f4f4f0');words('TIMES OF MASSES',g,0,1.85,1.2,.12,'#1f3558');for(let i=0;i<5;i++)for(let [t,w] of [[-.5,.5],[.45,.8]])box_('trim',g,t,-.06,1.62-i*.11,w,.035,.02,0x5a6a8a,13);solid(R,R.back(...g.at(-1.1,0)),R.back(...g.at(1.1,0)),.08)})
 // a small red shed under the tree at the way in
 build(R,[{r:[-22.4,-19.8,-10.4,-7.9],h:1.9,f:1,roof:'gable',run:'d',pitch:.5,over:.15,win:0,wall:0x8a3f30,col:0x7a7672,doors:[['d-',-9.1,.9,1.7,0x4a2219]]}])
 // the crucifix in the garden, with three figures at its foot
 near(R,47.2,-22,5,()=>{let [x,z]=R.at(47.2,-22),g=M.grid(x,z,...R.toWorld(.25,-.97));M.level(gnd(x,z));turned('trim',x,z,[[2.6,-.3],[2.6,.14],[.01,.16]],14,0xa8a29a,8)
  const BLACK=0x25211f,TIMBER=0x3a2a22;box_('trim',g,0,0,0,.26,5.3,.24,TIMBER,21);box_('trim',g,0,0,4.25,2.5,.24,.2,TIMBER,21)
  box_('trim',g,0,-.24,2.5,.24,.95,.2,BLACK,13);box_('trim',g,0,-.24,3.4,.36,.72,.22,BLACK,13);box_('trim',g,0,-.3,4.16,.2,.27,.2,BLACK,13);for(let t of [-1,1])bar(at3(g,t*.15,-.22,4.08),at3(g,t*1,-.22,4.4),.1,BLACK)
  for(let [a,b,h] of [[-1.55,-.5,1.75],[1.5,-.4,1.85],[.5,-.9,1.05]]){let [u,v]=g.at(a,b);turned('trim',u,v,[[.34,.1],[.27,h*.45],[.25,h*.76],[.1,h*.83],[.14,h*.9],[.12,h*.97],[.01,h]],9,BLACK);furniture.push([u,v,u,v,.25,false])}furniture.push([x,z,x,z,.18,false])})
 for(let [d,o] of [[33,-14.6],[21.6,-13.6]])kit.bench(R,d,o)

 // ---------------------------------------------------------------- what grows there
 const bush=(d,o,w,h,col=0x86a45c)=>near(R,d,o,w,()=>clump(...R.at(d,o),h*.45,w,h,col)),WARM={...OAK,leaf:[0xd8b878,0xc89a5c,0xb4b46c]}
 big(...R.at(-20.6,-11.8),10.5,7.5,{...EVERGREEN,low:.34,thick:.6,limbs:7});big(...R.at(-8.2,-25.6),7.4,6.2,{...LIGHT,low:.32});big(...R.at(9.4,-21.4),8.2,6.4,{...LIGHT,low:.3,limbs:6});big(...R.at(8,-11.6),8.4,7.4,{...WARM,low:.24,hang:7})
 big(...R.at(23.4,-9),4.6,6.4,{...GLOSSY,low:.14,limbs:7,hang:7});big(...R.at(35,-9.4),6.6,5,{...GLOSSY,low:.2});datePalm(...R.at(42.4,-10.4),3.8,.36);big(...R.at(50.4,-11.6),10.5,8.4,{...EVERGREEN,low:.28});big(...R.at(56.4,-16.4),12,9,{...PLANE,low:.36});big(...R.at(56.6,-27.4),11,9,{...WARM,low:.32,limbs:7});big(...R.at(51.4,-33),6.2,5,{...GLOSSY,low:.2})
 for(let [d,o,w,h] of [[14.8,-38,1.6,1.5]])bush(d,o,w,h);for(let [d,h] of [[-10,1.7],[-5.6,2],[-1.4,1.8],[3.6,2.1]])near(S,d,15.6,2,()=>clump(...S.at(d,15.6),h*.42,1.9,h,0x8fae66)) // clipped shrubs before both walls of the church
 for(let [o,h,w] of [[-11.8,3.2,2.4],[-7.6,4.2,3.4],[-3.4,3.8,3],[1.2,4,3.2]])near(S,16.6,o,3,()=>{let [x,z]=S.at(16.4,o);for(let i=0;i<4;i++)clump(x,z,h*(.18+.24*i),w*(1-.2*i),h*.42,[0x9fb05a,0x8ea650][i%2]);furniture.push([x,z,x,z,.4,false])})
 for(let i=0;i<13;i++)bush(20+i*1.75,-7.6,1.9,1.5+.8*hash(i,3),[0x7f9c58,0x9ab062,0x6f8f50][i%3]);for(let i=0;i<8;i++)bush(47.2+i*1.35,-7.7,1.5,1.2+.6*hash(i,5),[0x7f9c58,0x9ab062][i%2]);for(let i=0;i<5;i++)bush(5.2+i*1.1,-7.6-i*.3,1.4,1.1+.5*hash(i,8),[0x7f9c58,0x6f8f50][i%2])
 for(let [d,o] of [[-10.6,7.4],[-8.2,7.6],[-11.8,8]])near(O,d,o,2,()=>clump(...O.at(d,o),.7,1.8,1.6,0x7f9c58))
 for(let [d,h] of [[-56,4.4],[-49.4,4],[-43,4.6],[-37.6,4.2]])big(...R.at(d,-8),h,4.8,{...WARM,low:.24,limbs:6})
 big(...R.at(-27.6,-41),9,6.6,{...EVERGREEN,low:.26});big(...R.at(-28.6,-24.6),6,4.8,{...GLOSSY,low:.2})
}

// ================================================================ the Dutch Reformed church
{
 const H=6.4,W=PALE,roof={h:H,f:1,roof:'gable',over:.12,col:0x55524f,wall:W,win:0},GREY=0x6d7278,HALL=0xece4d6
 const wings=[{...roof,r:[-4.6,14.6,-5.2,5.2],run:'d',pitch:1.115},{...roof,r:[-4.3,4.3,-6.4,16.8],run:'o',pitch:1.35},
  {r:[11.8,15.4,-7.8,-4.2],h:12.8,f:1,roof:'flat',rim:0,win:0,wall:W,col:W},{r:[-7.2,-4.2,9.2,16.6],h:4.4,f:1,roof:'lean',to:['d+'],pitch:.14,over:.1,win:0,wall:W,col:0xa9a49a},{r:[11,13.9,5.1,7.9],h:3,f:1,roof:'lean',to:['o-'],pitch:.5,over:.1,win:0,wall:W,col:0x55524f}]
 build(G,wings,()=>{
  const f=gridOf(G),q=(a,b,y)=>at3(f,a,b,y),peak=5.8
  // the four gables, each with a coping, shoulders and a small finial
  const front=(a,b,s,w)=>{let g=look(f,a,b,s);gable(g,w,-1,H,peak,.4,W,8,WHITE);for(let t of [-1,1])box_('trim',g,t*(w/2+.05),.1,H-.35,.75,.95,.8,WHITE);{let [x,z]=g.at(0,.1);turned('trim',x,z,[[.2,H+peak+.2],[.12,H+peak+.7],[.24,H+peak+.95],[.03,H+peak+1.7]],8,WHITE)};box_('trim',g,0,-.05,-1,w+.1,1.75,.14,WHITE);return g}
  const great=(g,y,w,h,n=5)=>{let N=[g.uz,-g.ux];opening(...g.at(0,-.02),y,w,h,...N,WHITE,{round:'point',rim:.24,nxw:n,nyw:8,bar:0x565b61});box_('trim',g,0,-.14,y-.32,w+.8,.24,.3,WHITE,13)}
  {let g=front(15,0,3,10.4),N=[g.uz,-g.ux];great(g,4.95,2.5,4.7);box_('trim',g,0,-.05,1.75,3.2,2.75,.1,WHITE,13);box_('trim',g,0,-.08,1.95,2.8,2.3,.1,0xc9cbc6,13);for(let t of [-1.02,-.34,.34,1.02])opening(...g.at(t,-.12),2.05,.42,2.05,...N,WHITE,{round:false,rim:.09,nxw:1,nyw:3,bar:0x565b61});for(let t of [-1.75,1.75])box_('trim',g,t,-.1,3.3,.14,1.1,.2,WHITE,13);opening(...g.at(0,-.02),H+4,.42,.62,...N,WHITE,{round:'point',rim:.12,glass:false})}
  {let g=front(0,17.2,1,8.6),N=[g.uz,-g.ux];great(g,4.4,2.2,4,4);opening(...g.at(-2.9,-.05),0,1,2.4,...N,WHITE,{round:'point',rim:.25,glass:false,dark:0x54433a})}
  {let g=front(0,-6.8,0,8.6);great(g,4.2,1.7,4.3,4)}
  {let g=front(-5,0,2,10.4);great(g,7.6,1.2,2.1,3)}
  // stepped buttresses, and a pointed window between every two
  const prop=(a,b,s,y=4.6,w=.62)=>{let g=look(f,a,b,s),p=(x,o,y)=>at3(g,x,-o,y),n=ahead(g,-1);for(let [y0,y1,d] of [[-1,y*.5,.95],[y*.5-.2,y,.55]]){box_('shell',g,0,-d/2,y0,w,y1-y0,d,WHITE);face('shell',[p(-w/2-.05,d+.05,y1-.02),p(w/2+.05,d+.05,y1-.02),p(w/2+.05,0,y1+.55),p(-w/2-.05,0,y1+.55)],[n[0]*.55,d,n[2]*.55],WHITE);for(let t of [-1,1])face('shell',[p(t*w/2,d,y1-.02),p(t*w/2,0,y1-.02),p(t*w/2,0,y1+.5)],aside(g,t),WHITE)}}
  for(let b of [5.9,9.4,12.9,16.3])prop(4.3,b,3);for(let b of [7.7,11.2,14.7])lancet(f,4.3,b,3,1.8,1.05,3.4);for(let a of [7.4,10.6])prop(a,5.2,1);for(let a of [5.9,9])lancet(f,a,5.2,1,1.8,1.05,3.4)
  for(let a of [5,8,10.8])prop(a,-5.2,0);for(let a of [6.5,9.4])lancet(f,a,-5.2,0,1.8,1.05,3.4);for(let [a,s] of [[-3.8,0],[3.8,0]])prop(a,-6.7,s);for(let [a,s] of [[-3.8,1],[3.8,1]])prop(a,17.1,s);for(let b of [11,14.6])pane(f,-7.2,b,2,1.4,.8,1.1)
  for(let [a,b,w,d] of [[4.36,11.2,.12,11.8],[-4.36,11.2,.12,11.8],[9.6,5.26,10.4,.12],[8,-5.26,7.6,.12]])box_('trim',f,a,b,H-.32,w,.24,d,WHITE,13)
  // the corner by the road: an eight-sided turret with a point, and a wing wall that slopes down along the pavement
  {let [x,z]=f.at(14.7,5.35);turned('shell',x,z,[[.72,-1],[.72,4.2],[.55,4.7],[.55,8.7],[.72,8.9],[.72,9.3],[.6,9.4],[.03,12]],8,WHITE)}
  face('shell',[q(13.92,5.2,-1),q(13.92,8,-1),q(13.92,8,3),q(13.92,5.2,4.7)],aside(f,1),W);face('trim',[q(14,5.2,4.8),q(14,8.1,3.05),q(13.6,8.1,3.05),q(13.6,5.2,4.8)],[-f.uz*1.7,2.8,f.ux*1.7],WHITE);face('trim',[q(14.01,5.2,4.5),q(14.01,8.1,2.75),q(14.01,8.1,3.05),q(14.01,5.2,4.8)],aside(f,1),WHITE);{let g=look(f,12.4,7.9,1);opening(...g.at(0,-.01),.1,.9,2.1,g.uz,-g.ux,WHITE,{round:false,rim:.1,glass:false,dark:0x54433a})}
  // ---- the tower
  const c=[13.6,-6],h=1.8
  for(let [s,a,b] of [[0,c[0],c[1]-h],[1,c[0],c[1]+h],[2,c[0]-h,c[1]],[3,c[0]+h,c[1]]]){let g=look(f,a,b,s),N=[g.uz,-g.ux]
   box_('trim',g,0,-.06,-1,3.9,1.75,.16,WHITE);for(let u of [-1.52,1.52])for(let [y0,y1,d] of [[-1,3.8,.62],[3.7,7.6,.42],[7.5,12.1,.24]]){if(!s)d*=.5;if(s===1&&y0<7)continue;if(s===2&&u>0&&y0<7)continue;box_('shell',g,u,-d/2,y0,.7,y1-y0,d,WHITE);let p=(x,o,y)=>at3(g,u+x,-o,y),n=ahead(g,-1);face('shell',[p(-.38,d+.03,y1-.02),p(.38,d+.03,y1-.02),p(.38,0,y1+.5),p(-.38,0,y1+.5)],[n[0]*.5,d,n[2]*.5],WHITE);for(let k of [-1,1])face('shell',[p(k*.35,d,y1-.02),p(k*.35,0,y1-.02),p(k*.35,0,y1+.46)],aside(g,k),WHITE)}
   // two lights behind louvres in a pointed frame
   if(s!==1||1){opening(...g.at(0,-.02),7.75,1.45,3.5,...N,WHITE,{round:'point',rim:.2,nxw:2,nyw:1,bar:WHITE,glass:false,dark:0x33373b});for(let u of [-.36,.36]){opening(...g.at(u,-.06),7.8,.56,2.6,...N,WHITE,{round:'point',rim:.07,glass:false,dark:0x24282c});for(let i=0;i<6;i++)box_('trim',g,u,-.18,8+i*.34,.54,.05,.06,0x6b7076,13)}box_('trim',g,0,-.14,7.43,2,.24,.32,WHITE,13)}
   box_('trim',g,0,-.12,12.3,4.1,.28,.4,WHITE);box_('trim',g,0,-.16,12.58,4.3,.26,.5,WHITE)}
  {let g=look(f,c[0]+h,c[1],3),N=[g.uz,-g.ux];opening(...g.at(0,-.03),.75,1.65,3.5,...N,WHITE,{round:'point',rim:.12,glass:false,dark:0xaeb2ae});for(let u of [-1,1])bar(at3(g,u*1.25,-.2,3.9),at3(g,0,-.2,5.7),.3,WHITE);box_('trim',g,0,-.08,5.95,.16,1.25,.12,WHITE,13);box_('trim',g,0,-.08,6.65,.7,.16,.12,WHITE,13);box_('trim',g,0,-.45,-.4,2.4,1.1,.9,WHITE)}
  {let g=look(f,c[0],c[1]-h,0),N=[g.uz,-g.ux];opening(...g.at(0,-.03),2.1,.5,3.2,...N,WHITE,{round:'point',rim:.13,nxw:1,nyw:5,bar:0x565b61});box_('trim',g,0,-.12,1.8,1,.2,.28,WHITE,13)}
  {let [x,z]=f.at(...c),turn=Math.atan2(f.uz,f.ux)+PI/8;turned('shell',x,z,[[1.95,12.75],[1.75,13.1],[.17,23.3],[.17,23.5]],8,0xeeece4,8,turn);turned('trim',x,z,[[.17,23.4],[.3,23.6],[.12,23.8],[.24,24.1],[.1,24.4],[.03,25.1]],8,WHITE)
   for(let i of [-1,1])for(let j of [-1,1]){let [u,v]=f.at(c[0]+i*1.5,c[1]+j*1.5);turned('trim',u,v,[[.46,12.8],[.46,13],[.36,13.1],[.36,14.7],[.5,14.85],[.5,15],[.42,15.05],[.02,17.2]],8,WHITE,8,turn);for(let k=0;k<4;k++)box_('trim',M.grid(u,v,f.ux,f.uz),k<2?(k?.36:-.36):0,k>1?(k>2?.36:-.36):0,13.35,k<2?.06:.2,1.1,k<2?.2:.06,0x3a3f44,13)}}
  // ---- the eight-sided vestry against the west gable, in two heights, and the little porch beside it
  {let [x,z]=f.at(-7.5,.9),turn=Math.atan2(f.uz,f.ux)+PI/8,r=3.1;turned('shell',x,z,[[r,-1],[r,5.6]],8,W,8,turn);turned('shell',x,z,[[r+.35,5.55],[.05,10.4]],8,0x6d7073,11,turn);turned('trim',x,z,[[r+.05,5.25],[r+.3,5.4],[r+.3,5.62]],8,WHITE,8,turn);turned('trim',x,z,[[.12,10.2],[.05,11.1]],6,WHITE)
   for(let k of [2,3,4,5,6]){let a=turn+(k+.5)*PI/4,n=[cos(a),sin(a)],m=r*cos(PI/8);opening(x+n[0]*m,z+n[1]*m,3.3,.75,1.9,...n,WHITE,{round:'point',rim:.12,nxw:2,nyw:4,bar:0x565b61});if(k%2)opening(x+n[0]*m,z+n[1]*m,1.2,.8,1.1,...n,WHITE,{round:false,rim:.1,nxw:2,nyw:2,bar:0x565b61})}
   box_('shell',f,-6,6.6,-1,2.8,5.4,2.8,W);{let [u,v]=f.at(-6,6.6);turned('shell',u,v,[[2.25,4.35],[.05,7.7]],4,0xd3d8da,8,Math.atan2(f.uz,f.ux)+PI/4)};{let g=look(f,-7.4,6.6,2);opening(...g.at(0,-.01),.1,1.1,2.3,g.uz,-g.ux,WHITE,{round:'point',rim:.12,glass:false,dark:0x5a3a2a})}}
 })

 // ---------------------------------------------------------------- the hall, a tall one between lower ends, and the offices
 const low={f:1,roof:'flat',win:0,wall:HALL,cap:WHITE,col:0xcfd1cf,rim:.3},shed={f:1,roof:'gable',run:'d',pitch:.2,over:.3,wall:HALL,col:GREY,win:0}
 build(G,[{...low,r:[-32.5,-12.7,-4.2,10.4],h:6.1},{...shed,r:[-30.2,-15,-3.9,10.1],h:7,pitch:.34,over:.05},{...shed,r:[-32.3,-14.8,10.3,17.6],h:3.5},{...low,r:[-28.6,-14.6,17.4,21],h:3,on:[[-22,-18.6,18.2,20.2,'glass']]},{...shed,r:[-32.5,-9.2,20.8,27.4],h:3.3}],()=>{
  const f=gridOf(G),quoin=(a,b,s,n=16)=>{let g=look(f,a,b,s);for(let i=0;i<n;i++)box_('trim',g,0,-.03,.2+i*.4,i%2?.7:1,.34,.1,WHITE,13)}
  for(let a of [-32,-13.2])quoin(a,-4.2,0);for(let b of [-3.7,9.9]){quoin(-32.5,b,2);quoin(-12.7,b,3)}
  // Edison Road: five narrow windows under round arches, the middle one short over the door with its five red steps
  let g=look(f,-22.6,-4.2,0),N=[g.uz,-g.ux];for(let [y,o,h] of [[5.3,.22,.22],[5.6,.36,.24],[5.96,.5,.22]])box_('trim',g,0,-o/2,y,20.2,h,o,WHITE)
  for(let i=-2;i<=2;i++){let t=i*2.35,y=i?1.6:3.5;opening(...g.at(t,-.02),y,1.15,5.2-y,...N,0xd6cbb8,{round:true,rim:.1,glass:false,dark:0xd9cfbd});opening(...g.at(t,-.06),y+.1,.62,4.6-y,...N,WHITE,{round:false,rim:.06,nxw:2,nyw:i?8:3,bar:0xf0f0ea})}
  opening(...g.at(0,-.04),.1,2,2.5,...N,0xe4dac8,{round:false,rim:.3,nxw:4,nyw:2,bar:WHITE});opening(...g.at(8.2,-.03),.1,1.1,2.4,...N,WHITE,{round:false,rim:.12,glass:false,dark:0x5c3020});opening(...g.at(-8.2,-.03),1.5,.7,1.6,...N,WHITE,{round:false,rim:.1})
  for(let b of [-1.5,3,7.6])pane(f,-32.5,b,2,3.6,.6,1.5);for(let b of [0,4.5])pane(f,-12.7,b,3,2.2,1.1,2.4,{nxw:3,nyw:4});{let k=pane(f,-12.7,8,3,.1,1.6,2.5,{glass:false,dark:0x5c3020});box_('trim',k,0,-.12,.1,.05,2.4,.05,0x2f1a12,13)}
  for(let i=0;i<6;i++)pane(f,-30+i*3.7,27.4,1,1,1.7,1.4,{nxw:3,nyw:2});for(let b of [12.4,15.4])pane(f,-32.3,b,2,1,1.6,1.3,{nxw:3,nyw:2});for(let b of [12,15.6])pane(f,-14.8,b,3,1,1.6,1.4,{nxw:3,nyw:2});{let k=pane(f,-9.2,24,3,.1,1.5,2.3,{nxw:2,nyw:2});box_('trim',k,0,-.5,2.6,2.4,.12,1.1,WHITE,13)}for(let i=0;i<4;i++)pane(f,-27+i*4,17.6,1,1,1.2,1.2)
 })
 near(G,-22.6,-5.4,5,()=>steps(G,[-22.6,-4.3],[0,-1],G.level(-22.6,-4.2)+.16,3,.3,0xa8553f,.35))

 // ---------------------------------------------------------------- ground, fences and trees
 const edison=(x,m=3.5)=>5382+(8040.3-x)*.3657+m,derry=(x,m=3.9)=>5442.6+(8019.6-x)*.3286-m,rail=(z,m=5.4)=>8032.6+(5439.2-z)*.1346-m,B=(x,z)=>G.back(x,z)
 const nw=B(7973.5,edison(7973.5)),sw=B(7978.5,derry(7978.5)),gate=[B(8018.6,derry(8018.6)),B(8025,5437.4)],se=B(rail(5432.6),5432.6),ne=B(rail(5411),5411)
 patch(G,4,[nw,B(8011,edison(8011)),B(8025.5,edison(8025.5)),[13.5,-6],[13.9,7],ne,se,gate[1],gate[0],sw]);patch(G,4,[nw,B(7984,edison(7984)),[-33,-4],[-33,28],B(7990,derry(7990)),sw])
 patch(G,4,[B(8024.5,edison(8024.5)),B(8024.7,edison(8024.7,3)),B(8035,edison(8035,3)),B(rail(5404,4),5404),B(rail(5412,4),5412),B(rail(5412),5412),[13.4,7],[13.4,-4],[11,-5]]);patch(G,2,[[-12.7,-4.4],[-7,-5],[-4.6,9],[-4.6,17],[-5.6,28],[-9,28],[-9,20.8],[-14.4,20.8],[-14.6,10.4],[-12.7,10.4]]);patch(G,2,[B(7985.4,edison(7985.4)),B(8005.6,edison(8005.6)),[-12.7,-4.2],[-32.5,-4.2]]);patch(G,7,[[-3.4,17.4],[1.6,17.4],[1.4,19.6],[-3.2,19.6]])
 const bars={h:1.95,foot:.75,wall:0xe6e4dc,col:0xb4b8b8,slim:1,piers:3},plain={h:2,col:0xddd9cc},slide={h:1.95,type:17,col:0xb4b8b8,post:0xb4b8b8}
 lines_(G,[[...nw,'gate',slide],[...B(7980,edison(7980)),'bars',bars],[...B(8004.6,edison(8004.6)),'wall',plain],[-4.3,-6.5]],[[4.3,-6.6,'bars',bars],[11.8,-6.9]],
  [[13.7,7.8,'bars',bars],[...ne,'bars',bars],[...se,'bars',bars],[...gate[1],'gate',{...slide,pier:0xe6e4dc}],[...gate[0],'bars',bars],[...B(7990,derry(7990)),'gate',slide],[...B(7984.5,derry(7984.5)),'bars',bars],[...sw,'wall',{h:1.8,col:0xd6d0c2}],[...nw]])
 near(G,-20,31,18,()=>{for(let i=0;i<=8;i++)stroke(G,[-30+i*2.6,29],[-29.2+i*2.6,33.2],.1)});for(let [d,o] of [[-28.2,31.2],[-15.2,31],[-17.8,31.3]])CARS.push([...G.at(d,o),Math.atan2(...G.toWorld(0,1))]);for(let [d,o] of [[-36.4,-.6],[-36.6,2],[-36.4,4.6],[-36.2,14]])CARS.push([...G.at(d,o),Math.atan2(...G.toWorld(1,0))])
 // the name of the church behind the railings, and a white board
 {let p=B(rail(5414,5.2),5414),n=B(rail(5414,4),5414+.17);let v=[n[0]-p[0],n[1]-p[1]],l=Math.hypot(...v);v=v.map(k=>k/l);near(G,...p,3,()=>{let g=wallAt(G,p,v);M.level(G.level(...p));for(let t of [-.95,.95]){let [a,b]=G.back(...g.at(t,.06));stick(G,a,b,2.3,.08,DARK)}box_('trim',g,0,0,.95,2,1.25,.06,DARK,13);box_('trim',g,0,-.02,1.02,1.86,1.1,.06,0xf4f4f0,13);words('NG KERK RONDEBOSCH',g,0,1.8,1.5,.17,'#2b3a4a');words('NG GEMEENTE RONDEBOSCH',g,0,1.5,1.4,.12,'#2b3a4a');for(let i=0;i<3;i++)box_('trim',g,0,-.06,1.38-i*.12,1.1,.035,.02,0x6a7684,13);solid(G,G.back(...g.at(-1,0)),G.back(...g.at(1,0)),.08)})}
 const FLAME={...OAK,leaf:[0xe08a48,0xc8743c,0xb8a050,0x9aa858],low:.26,limbs:6},SUN={...LIGHT,leaf:[0xf0dc5c,0xe0cc50,0xd4dc70],low:.24}
 const tree=(x,z,h,w,how)=>big(x,z,h,w,how)
 tree(8026.6,5427.4,6.4,5.6,FLAME);tree(8028.4,5411.6,5.4,4.2,{...EVERGREEN,low:.3});tree(8029.2,5421,4.4,3.4,{...GLOSSY,low:.3});tree(8016,5437,4.6,4.6,SUN);tree(8009.4,5440,6,5,{...EVERGREEN,low:.26});tree(8001.4,5442.6,7.4,8,{...GLOSSY,low:.26,limbs:7,hang:8});tree(7980.4,5440.6,9.6,10,{...WOODS_(),low:.28,limbs:8,hang:8})
 tree(7976.6,5415.6,5.6,4,{...GLOSSY,low:.24});tree(7977.4,5424.6,5.2,4,{...EVERGREEN,low:.22});tree(7977.8,5431.6,5,4,{...LIGHT,low:.24});cypress(G,-6.6,31.2,10.5,1.1)
 for(let i=0;i<9;i++){let x=7992+i*2.4,z=derry(x,2.75);near(G,...B(x,z),1,()=>clump(x,z,.3,2.3,.75,[0x5f7f48,0x7a9654][i%2],1))} // the low green along Derry Road
 for(let [d,o] of [[5.9,8.6],[5.8,12],[7.4,7]])near(G,d,o,1,()=>{let [x,z]=G.at(d,o);slab(G,'trim',d,o,G.level(d,o)-.1,.6,.9,.9,0x8f9a86,13);clump(x,z,.75,.9,.7,0x86a45c);solid(G,[d,o],[d,o],.45)})
}
function WOODS_(){return {...OAK,leaf:[0xb49c5c,0x9c9a58,0xc0a868]}}

// ================================================================ into the squares
// what the rules put on both plots makes room
const YARD=[...world(R,[-24.8,-4],[57.5,-4],[60.6,-8],[60.8,-37.4],[49.4,-36.5]),S.at(14.4,-14.4),S.at(-14.4,-14.4),...world(O,[17.5,-22],[9,-24.5],[3,-47.5],[-13,-47.5],[-13,-24],[-25,-6])],WEST=world(R,[-62,-4],[-24.8,-4],[-24.8,-34],[-36,-40])
const KERK=[[7972.6,5410.4],[8011,5395],[8026,5389.6],[8033.8,5388.4],[8034.2,5398],[8033,5410],[8030.6,5432.8],[8026,5438.6],[8018.4,5440.6],[7977.6,5454]]
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||(i!==15&&i!==16)||(j!==10&&j!==11)||data.rouwkoop)return
 data.rouwkoop=true
 const gone=(x,z)=>inside(YARD,x,z)||inside(KERK,x,z)
 data.B=data.B.filter(b=>{let [x,z]=middle(b[2]);return !(gone(x,z)||b[3]==="St. Michael's Catholic Church"||b[3]==='Church Hall')})
 for(let k of ['walls','trees','cars','things','lamps'])if(data[k])data[k]=data[k].filter(([x,z])=>!gone(x,z)&&!(k==='trees'&&(inside(WEST,x,z)||!free(x,z,1))))
 for(let r of data.signs||[])if(r[3]==='Derry Road'&&hypot(r[0]-8024.2,r[1]-5438.2)<1)[r[0],r[1]]=[8028.6,5436.6] // clear of the gate
 deliver(data,i*500,j*500)})
}
