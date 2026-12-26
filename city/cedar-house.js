'use strict' // keeps the names of the functions below out of the game's own
// Cedar House High School, on the corner of Ascot Road, Rosmead Avenue and Bray Road in Kenilworth: the old house with its
// gables, the long red and white hall, the two cottages on Bray Road, the green classrooms, the courts, the big cedar in the
// middle and the wall round all of it. Laid out from aerial pictures; storeys, colours, windows, walls and signs were
// read by eye off Street View (September and October 2026) and 3D views from four sides. None of the pictures are in the game.
// Estimated: heights in metres, the backs of the cottages, and how the cedar branches.
// Built with city/place-kit.js. S measures from Ascot Road: d along it towards Rosmead Avenue, o away from it to Bray Road.
{
const M=CITY.mason,WHITE=0xefece4,CREAM=0xe3dfd4,BRICK=0x9a5a44,REDBRICK=0xb0523a,RED=0x9d3b2f,TILE=0x94604a,OLDTILE=0x8c7d69,TIN=0x7b8288,SLATE=0x59626b,GREY=0x676a74,DARK=0x24282b,PANEL=0x3b4249,TEAL=0x2f9184
const {frame,MAP,LAID,BARE,WOODS,EVERGREEN,PLANE,OAK,OLD,CAMPHOR,big,datePalm,rect,lay,path,near,lines_,build,bare,bays,stroke,slab,stick,post,solid,wallAt,sash,railing,bench,cordyline,CARS,inside,middle,free,deliver}=CITY.placeKit()
const S=frame(8540,9121,3)
const patch=(surface,p)=>{let q=p.map(v=>S.at(...v));for(let t of T.ShapeUtils.triangulateShape(q.map(v=>new T.Vector2(...v)),[]))lay(MAP,surface,t.map(i=>q[i]))}

// ---------------------------------------------------------------- the edge of the plot, and what lies on the ground
const NORTH=[[-2.3,5.5],[2.4,5.2],[4,5.1],[5.2,5],[10,4.8],[16.6,4.6],[30,3.9],[43.4,3.3],[49,2.9],[71.6,2.2]],EAST=[[77.4,7.4],[77.9,30],[78.5,60],[78.6,61.6],[78.8,66.4]],SOUTH=[[72.6,72.4],[54,72.7],[31,73.2],[26,73.2],[-1.2,73.6]]
const PLOT=[...NORTH,...EAST,...SOUTH]
patch(7,PLOT) // grass, and on it the yards
patch(4,[[4,3],[9.4,2.6],[9.4,5],[4,5.3]]);patch(4,[[43.4,1.4],[49,1],[49,3.2],[43.4,3.6]]);patch(4,[[26,73],[31,73],[31,75],[26,75]]) // the crossings of the gates
patch(4,[[4.5,5.2],[16.6,4.7],[21,9],[21.5,17],[17,20.5],[10,17],[4,13.5],[3,8]]);patch(4,[[-1.2,16],[2.4,13],[4.4,14.5],[3.4,29],[-.6,29]]) // where visitors park
patch(4,[[43.4,3.4],[49,3],[46.5,10],[41,19],[36.5,27],[36,57.2],[29,57.2],[30.2,40],[29.4,28],[28.8,18.5],[34,16.5],[40,11.5]]) // the drive from the gate, past the house, to the hall
patch(4,[[36,27],[57.8,27],[57.8,30.4],[74.6,30.4],[74.6,53],[68,57],[36,57]]) // the yard under the cedar, with the ball court
patch(27,[[45.5,14],[50,10],[56,12],[57,22],[46,23.5],[42.5,20]]) // worn ground where the cars stand
lay(S,9,rect(58.3,70.2,6.8,29));lay(S,15,rect(44.6,49.4,28,32.6))
patch(23,[[13.5,20.5],[16,22],[14,24],[13.6,29],[10.9,30.2],[10.9,38],[16.8,39],[16.8,51],[18,54.2],[8.3,54.2],[8.3,30],[10,24]]) // the sandy yard behind the house
lay(S,2,rect(6.4,18,54.2,69.5));lay(S,4,rect(24.6,32.6,59.8,73.2),rect(26.6,30,46,57.4));lay(S,2,rect(27.4,30,38.8,46))
lay(S,13,rect(17,27,70,73),rect(-1,17,69.6,73.2),rect(33,53,69,72.6));lay(S,13,rect(28.4,32,20,38))

// ---------------------------------------------------------------- the old house: brick below, white above
const low={roof:'flat',rim:0,col:WHITE,wall:BRICK,brick:1,f:1},up={f:1,wall:WHITE,over:.5}
const gutter=(d,o,n,y,w)=>{let g=wallAt(S,[d,o],n);M.box_('trim',g,0,-.05,y,w,.16,.1,WHITE,13)}
build(S,[
 {...low,r:[17,27,23,38.4],h:3.1,wins:{'d+':0}},{...up,r:[16.9,27.1,22.9,38.4],y:3.1,h:2.7,wins:{'d+':0},roof:'gable',run:'o',pitch:.86,col:OLDTILE,barge:WHITE},
 {...low,r:[21.8,28.4,21.8,27.6],h:3.1,win:0},{...up,r:[21.7,28.5,21.7,27.7],y:3.1,h:2.7,roof:'gable',run:'d',pitch:.95,col:TILE,barge:WHITE,win:0},
 {r:[28.4,29.6,23,26.4],h:2.6,f:1,roof:'hip',pitch:.7,col:TILE,wall:WHITE,win:[1.1,.8,.8,2.2]},
 {...up,r:[15.9,18.5,24.4,27],y:3.1,h:2.5,roof:'gable',run:'d',pitch:.95,col:TILE,barge:WHITE,win:[2,.5,.7,1.9]},
 {...low,r:[14.4,17,24,28.2],h:2.7,roof:'hip',pitch:.62,col:TILE,win:[1.9,.6,.8,2.2]},
 {...low,r:[13,20,30.6,37.2],h:3.1,win:0},{...up,r:[12.8,20,30.4,37.4],y:3.1,h:2.7,roof:'gable',run:'d',pitch:.95,col:TILE,barge:WHITE,shingle:0xa34a3a,win:0},
 {...low,r:[11.2,13.1,31,36.8],h:2.8,roof:'lean',to:['d+'],pitch:.62,col:OLDTILE,win:[1.9,.6,.8,2.2]},
 {...low,r:[17.2,26.8,38.3,46.4],h:3.1},{...up,wall:BRICK,brick:1,r:[17.1,26.9,38.3,46.5],y:3.1,h:2.6,roof:'hip',pitch:1.02,col:TILE},
 {...up,r:[22.4,27.6,40.6,46],y:3.1,h:2.6,roof:'gable',run:'d',pitch:1,col:TILE,barge:WHITE,win:[1.8,.5,.8,1.9]},
 {r:[17.2,26.8,46.4,50.4],h:3.9,f:1,roof:'flat',rim:.5,wall:BRICK,brick:1,col:0xc9c8c2,cap:WHITE,win:[2.6,.45,1,2.2],doors:[['d+',48.4,1,2.1,0x3a4b46,7]]},
],y=>{
 let R=(d,o,n,yy,w,h,k={})=>sash(S,[d,o],n,yy,w,h,{nx:3,ny:2,...k})
 // the gable towards the courts: a row of small panes, and a cross in plaster above it
 R(28.52,24.7,[1,0],4.05,3.2,1,{nx:5});let c=wallAt(S,[28.52,24.7],[1,0]);M.box_('trim',c,0,-.05,6.1,.2,1.15,.08,0xcfccc3,13);M.box_('trim',c,0,-.05,6.55,.85,.2,.08,0xcfccc3,13)
 // the gable towards the lawn, with a bay on brackets
 M.box_('trim',wallAt(S,[12.8,33.9],[-1,0]),0,-.3,3.7,3.6,1.9,.6,WHITE,8);R(12.18,33.9,[-1,0],4.2,3.2,1.15,{nx:5});M.box_('trim',wallAt(S,[12.8,33.9],[-1,0]),0,-.36,5.6,3.9,.12,.8,TILE,11)
 // the front to Ascot Road: windows upstairs and down, and white posts beside the door
 R(18.6,22.88,[0,-1],4,1.3,1.35);R(18.6,22.98,[0,-1],.8,1.4,1.7);R(24.6,21.68,[0,-1],4,1.5,1.35);R(25.6,21.78,[0,-1],.8,1.5,1.7)
 slab(S,'trim',20.9,21.7,y+2.62,.2,3,2.5,WHITE,13);for(let d of [19.6,20.1,22.1])post(S,d,20.6,y+2.62,.2);M.box_('trim',wallAt(S,[20.8,22.98],[0,-1]),0,-.05,0,1.2,2.2,.1,0x4a3024,7)
 // the veranda along the side of the courts, on round white columns, with a balcony on top of it behind a railing of looped bars
 slab(S,'trim',28.15,33.1,y+2.82,.26,2.3,11.1,WHITE,13);for(let o of [28,31.5,35,38.3]){let [x,z]=S.at(29,o);M.level(y);M.turned('trim',x,z,[[.2,-.4],[.2,.08],[.15,.14],[.13,2.6],[.19,2.7],[.2,2.84]],10,WHITE);furniture.push([x,z,x,z,.18,false])}
 for(let [p,q] of [[[29.2,27.7],[29.2,38.6]],[[27.1,38.6],[29.2,38.6]]]){let L=hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(L/.32),P=(k,h)=>{let [x,z]=S.at(p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k);return [x,y+h,z]};for(let h of [3.16,4.02])M.bar(P(0,h),P(1,h),.05,WHITE)
  for(let i=0;i<n;i++){let a=(i+.22)/n,b=(i+.78)/n;M.bar(P(a,3.16),P(a,3.78),.026,WHITE);M.bar(P(b,3.16),P(b,3.78),.026,WHITE);M.bar(P(a,3.78),P((a+b)/2,3.92),.026,WHITE);M.bar(P((a+b)/2,3.92),P(b,3.78),.026,WHITE)}}
 for(let [o,w,h] of [[29.2,1.7,2.3],[31.9,1.7,2.3],[34.6,1.1,2.3],[37,1.7,1.35]])R(27.02,o,[1,0],h>2?.12:.35,w,h,{nx:4,ny:4});for(let [o,w] of [[29.6,1.1],[32,1.1],[36.4,1.3]])R(27.12,o,[1,0],4,w,1.25,{nx:4,ny:3});M.box_('trim',wallAt(S,[27.12,34.4],[1,0]),0,-.05,3.15,.95,2.05,.1,0x2f3331,7)
 R(28.2,38.45,[0,1],.2,1.7,2.4,{nx:5,ny:5}) // the glazed end
 {let g=wallAt(S,[22,38.75],[0,1]);for(let i=0;i<4;i++)M.box_('trim',g,0,-.08,9.05+i*.2,1.5-i*.36,.08,.12,0xe9e6dc,13)} // the louvres under the ridge
 // the tall window of the stairs, and the drainpipes
 R(17.08,39.6,[-1,0],2.2,.9,2.6,{nx:2,ny:4});for(let [d,o,n] of [[17.02,28.8,[-1,0]],[17.02,45.6,[-1,0]],[27.12,39.4,[1,0]]])M.box_('trim',wallAt(S,[d,o],n),0,-.06,0,.1,5.6,.1,WHITE,13)
},[[24.6,23.4,10.8,BRICK,1.3,.7],[20.8,33.2,11.2,BRICK,.8,1],[18.4,36.6,10.2,BRICK,.8,.8],[26,38.2,10.6,BRICK,.8,1]])

// ---------------------------------------------------------------- the hall: red below, white above, a steep slate roof out of the middle of a low one of steel
const PLAIN=[2.5,.42,.9,2.1]
build(S,[
 {r:[32.4,70.4,57.4,68.6],h:3.2,f:1,roof:'flat',rim:0,col:RED,wall:RED,win:[3.2,.36,1,2],doors:[['d-',62.8,1.1,2.1,0x3c4146,7],['o-',47.2,1.7,2.2,0x3c4146,7],['o-',58,1.7,2.2,0x3c4146,7]]},
 {r:[32.3,70.5,57.3,68.7],y:3.2,h:2.9,f:1,roof:'hip',pitch:.3,tile:12,col:TIN,wall:CREAM,win:[2.5,.45,.8,2.1],over:.55},
 {r:[35.2,67.8,59.4,66.6],y:6.6,h:.7,f:1,roof:'hip',pitch:.95,col:SLATE,wall:CREAM,win:0,over:.4},
 {r:[51,67.6,53.6,57.5],y:3.4,h:1.9,f:1,roof:'lean',to:['o+'],pitch:.22,tile:12,col:TIN,wall:CREAM,win:[2.5,.45,.5,1.5]}, // the upper floor over the walk along the yard
 {r:[70.4,73.1,58.8,66],h:3.2,f:1,roof:'flat',rim:0,col:RED,wall:RED,win:0},{r:[70.4,73.2,58.7,66.1],y:3.2,h:2.6,f:1,roof:'flat',rim:.2,wall:WHITE,col:0xc4c5c2,win:0},
 {r:[51.4,67.8,68.6,70.9],h:3.1,f:1,roof:'flat',rim:.3,wall:CREAM,col:0xc4c5c2,win:PLAIN,doors:[['o+',57.5,1.9,2.2,0xdfe1de,6]]},
],y=>{
 for(let d=51.4;d<68;d+=2.7)post(S,d,53.9,y+3.42,.5,RED);slab(S,'trim',59.3,53.9,y+2.75,.66,16.6,.5,RED,8);slab(S,'trim',59.3,55.5,y+3.24,.16,16.6,3.9,CREAM,13)
 // the name on the end wall towards Rosmead Avenue
 let e=wallAt(S,[73.22,62.4],[1,0]);M.box_('trim',e,0,-.04,3.9,5,1.1,.06,0xf4f4ef,13);M.words('CEDAR HOUSE',wallAt(S,[73.27,62.7],[1,0]),0,4.55,3.5,.5,'#4c5358');M.words('high school',wallAt(S,[73.27,62.7],[1,0]),0,4.13,2,.28,'#2f9184')
 // the fire stairs on Bray Road: a landing at the upper floor and a flight along the wall
 slab(S,'trim',49.4,69.5,y+3.2,.12,2.6,1.5,0x747b80,12);railing(S,[48.2,70.2],[50.7,70.2],y+3.3,1,0x747b80);railing(S,[50.7,68.8],[50.7,70.2],y+3.3,1,0x747b80);M.box_('trim',wallAt(S,[49.5,68.72],[0,1]),0,-.05,3.3,1,2.1,.08,0xe8e8e4,7)
 for(let i=0;i<18;i++)slab(S,'trim',48-i*.27,69.6,y+3.1-i*.178,.05,.3,1.2,0x747b80,12);for(let o of [69,70.2])for(let k of [0,1]){let [x,z]=S.at(48.1,o),[u,v]=S.at(43.2,o);beam(0x747b80,x,3.25+k-.1,z,u,.1+k,v,.07)}for(let d of [48.3,50.6])post(S,d,70.1,y+3.2,.09,0x747b80);solid(S,[43.2,69.6],[48.2,69.6],.6)
 for(let d of [35.4,38.4,41.4]){let g=wallAt(S,[d,68.72],[0,1]);M.box_('trim',g,0,-.24,2.2,.95,.75,.42,0xdadbd7,13)} // air conditioners
})
// the flat roof between the hall and the cottage, with steps on its other side
build(S,[{r:[25.4,32.4,57.2,59.8],h:2.9,post:1,roof:'flat',col:0xcfcdc5}]);lines_(S,[[[25.6,57.3,'wall',{h:1.1,col:RED,cap:RED}],[31.2,57.3]]])
// ---------------------------------------------------------------- the two cottages on Bray Road and the shade between them
build(S,[{r:[20,25.2,54.8,67.6],h:3.1,f:1,roof:'gable',run:'o',pitch:.8,tile:12,col:GREY,wall:BRICK,brick:1,barge:WHITE,win:[2.6,.42,.9,2.2],doors:[['d-',60.9,1,2.1,0xe9e6dc,7]]},
 {r:[18.8,22,59.4,62.4],y:2.7,h:1.2,f:1,roof:'gable',run:'d',pitch:.9,tile:12,col:GREY,wall:WHITE,win:0},{r:[20.2,24.8,67.6,70],h:2.5,f:1,roof:'flat',rim:.15,wall:WHITE,col:0xb9bbb8,win:[2,.4,1.2,2]}],y=>{ // its verandah
 let P=(d,o,h)=>{let [x,z]=S.at(d,o);return [x,y+h,z]};M.level(0);M.face('trim',[P(17.8,54.6,2.35),P(17.8,67.6,2.35),P(20,67.6,3.2),P(20,54.6,3.2)],[-.35,1,0],0x94483a,12);M.face('trim',[P(17.8,54.6,2.33),P(20,54.6,3.18),P(20,67.6,3.18),P(17.8,67.6,2.33)],[.35,-1,0],WHITE,13);for(let o=54.8;o<67.7;o+=3.15)post(S,18,o,y+2.35,.13)
},[[23.4,58,6.3,BRICK]])
build(S,[{r:[1,6.6,57.6,69.4],h:3.2,f:1,roof:'hip',pitch:.72,tile:12,col:0x9c4a38,wall:BRICK,brick:1,win:[2.6,.42,.9,2.2],doors:[['d+',63.4,1,2.1,0xe9e6dc,7]]},{r:[4.6,7,64.6,67.8],y:2.7,h:1.1,f:1,roof:'gable',run:'d',pitch:.85,tile:12,col:0x9c4a38,wall:WHITE,win:0}],y=>{
 let P=(d,o,h)=>{let [x,z]=S.at(d,o);return [x,y+h,z]};M.level(0);M.face('trim',[P(8.4,57.4,2.4),P(8.4,69.6,2.4),P(6.6,69.6,3.1),P(6.6,57.4,3.1)],[.35,1,0],0x8f4234,12);M.face('trim',[P(8.4,57.4,2.38),P(6.6,57.4,3.08),P(6.6,69.6,3.08),P(8.4,69.6,2.38)],[-.35,-1,0],WHITE,13);for(let o=57.6;o<69.7;o+=3)post(S,8.2,o,y+2.4,.12)})
for(let [a,b] of [[58.2,63.4],[63.9,69.1]])near(S,12.2,(a+b)/2,6,()=>{ // sails of pale cloth, pulled up in the middle
 let g=S.level(12.2,a),P=(d,o,h)=>{let [x,z]=S.at(d,o);return [x,g+h,z]},m=(a+b)/2,C=[[8.7,a],[15.7,a],[15.7,b],[8.7,b]];M.level(0)
 for(let i=0;i<4;i++){let p=C[i],q=C[(i+1)%4],n=S.toWorld((p[0]+q[0])/2-12.2,(p[1]+q[1])/2-m);for(let k of [1,-1])M.face('trim',[P(...p,2.7),P(...q,2.7),P(12.2,m,3.9)],[n[0]*.2*k,k,n[1]*.2*k],0xd8d3c6,13);post(S,...p,g+2.8,.1,0x5b6064)}
 stick(S,12.2,m,3.9,.1,0x5b6064)})
// the tuck shop under the sails, its back to Bray Road: a cabin of orange planks with a hatch, a counter and a wooden deck
near(S,12.7,71.2,7,()=>{let WOOD=0xc4713a,g=Math.max(S.level(9.8,70),S.level(15.6,70))+.32,n=[0,-1],T_=(d,o)=>wallAt(S,[d,o],n);M.level(g)
 slab(S,'trim',12.7,70.6,g-.6,.6,6.4,4,0xb0703f,21) // the deck
 let wall=(d,o,w,l,y,h)=>slab(S,'trim',d,o,g+y,h,w,l,WOOD,21);wall(12.7,72.5,5.8,.1,0,2.5);for(let d of [9.85,15.55])wall(d,71.55,.1,2,0,2.6);wall(12.7,70.6,5.8,.1,0,1);wall(10.75,70.6,1.9,.1,1,1.65);wall(14.75,70.6,1.7,.1,1,1.65);wall(12.8,70.6,2.3,.1,2.2,.45)
 slab(S,'trim',12.7,70.25,g+.98,.07,5.8,.6,0xb5652f,21);slab(S,'trim',12.7,71.1,g+2.65,.14,6.6,4,0xb5652f,21);slab(S,'trim',12.7,69.12,g+2.5,.24,6.6,.06,WOOD,21);for(let d of [9.6,15.8])slab(S,'trim',d,69.2,g,2.6,.12,.12,WOOD,13)
 slab(S,'trim',12.8,72.4,g+.02,2.4,2.6,.08,0x3b2f27,13);slab(S,'trim',13.45,72,g+.02,1.95,.7,.6,0x20262a,13);slab(S,'trim',13.45,71.68,g+.5,1.2,.55,.04,0xb9d3da,13);slab(S,'trim',13.45,71.67,g+1.75,.18,.62,.05,0xb23a30,13)
 for(let [d,l] of [[14.8,['Chips  R12','Chocolates  R10','Lollipops  R3','Sandwiches  R12','Fruit roll  R15']],[10.7,['Cool drink  R12','Iced tea  R16','Juice  R10','Lemon lime  R6','Ice cream  R5']]]){let b=T_(d,70.55);M.box_('trim',b,0,-.02,1.12,1.5,1.4,.05,0x2c3032,13);l.forEach((t,i)=>M.words(t,T_(d,70.5),0,2.34-i*.255,1.3,.19,'#e4e6e2'))}
 for(let i=0;i<4;i++)slab(S,'trim',11.7+i*.36,69.6,g,.3,.32,.24,[0x3f8a4a,0xd07a2c,0xa8322c,0x8a4a9c][i],13);for(let d of [9.6,15.8])solid(S,[d,69.2],[d,69.2],.08);solid(S,[9.8,71.5],[15.6,71.5],1)
 let b=S.level(17,69.2);slab(S,'trim',17,69.4,b-.05,1.05,.55,.65,0xe8b52a,13);slab(S,'trim',17,69.4,b+1,.08,.6,.72,0xd9a51f,13);solid(S,[17,69.4],[17,69.4],.35)})
bench(S,18.6,68.9)
// ---------------------------------------------------------------- the classrooms with green roofs, and a white roof on posts
const CLASS={f:1,h:2.9,roof:'gable',run:'o',pitch:.16,tile:12,wall:WHITE,win:[1.9,.66,.95,2.1]}
build(S,[{...CLASS,r:[.4,7.9,31.6,42.3],col:0x3f8f72,doors:[['d+',33,1,2.1,0x8a3a2c,7]]}]);build(S,[{...CLASS,r:[.5,6.7,43.9,52.2],col:0x5fae90,doors:[['d+',50.9,1,2.1,0x8a3a2c,7]]}])
build(S,[{r:[1.2,6.6,52.8,57.2],h:2.6,post:1,roof:'flat',col:0xe9e9e4}])

// ---------------------------------------------------------------- the courts
const LINE=0xe6e6de,ring=(d,o,r,a=0,b=2*PI)=>{let n=Math.ceil(r*(b-a)*1.4);for(let i=0;i<n;i++){let t=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n;stroke(S,[d+r*Math.cos(t),o+r*Math.sin(t)],[d+r*Math.cos(u),o+r*Math.sin(u)],.07,LINE)}},marks=(...l)=>{for(let [a,b,c,e] of l)stroke(S,[a,b],[c,e],.07,LINE)}
near(S,69,41,16,()=>{marks([64.2,30.9,74.2,30.9],[64.2,52.6,74.2,52.6],[64.2,30.9,64.2,52.6],[74.2,30.9,74.2,52.6],[64.2,41.7,74.2,41.7],[66.9,30.9,66.9,36],[71.5,30.9,71.5,36],[66.9,36,71.5,36],[66.9,47.5,71.5,47.5],[66.9,47.5,66.9,52.6],[71.5,47.5,71.5,52.6]);ring(69.2,41.7,1.8);ring(69.2,36,1.8,0,PI);ring(69.2,47.5,1.8,PI,2*PI)
 for(let [o,k] of [[30.4,1],[53,-1]]){let g=S.level(69.2,o);stick(S,69.2,o,3.2,.14,0x4d5559);slab(S,'trim',69.2,o+k*.35,g+3,.1,.1,.8,0x4d5559,13);slab(S,'trim',69.2,o+k*.75,g+2.75,1.05,1.7,.06,0xf0efe9,13);slab(S,'trim',69.2,o+k*1.02,g+3,.05,.46,.46,0xd05a2a,13)}})
near(S,64.2,18,14,()=>{marks([58.8,7.2,69.8,7.2],[58.8,28.6,69.8,28.6],[58.8,7.2,58.8,28.6],[69.8,7.2,69.8,28.6],[58.8,17.9,69.8,17.9],[61.2,7.2,61.2,10.4],[67.4,7.2,67.4,10.4],[61.2,10.4,67.4,10.4],[61.2,25.4,67.4,25.4],[61.2,25.4,61.2,28.6],[67.4,25.4,67.4,28.6])
 for(let o of [7.4,28.4])for(let [p,q] of [[62.6,66]]){let g=S.level(64.3,o);for(let d of [p,q])stick(S,d,o,2.1,.09,0xf0efe9);slab(S,'trim',64.3,o,g+2.02,.09,3.4,.09,0xf0efe9,13)}})
near(S,47,30.3,4,()=>marks([44.7,30.3,49.3,30.3],[47,28.1,47,32.5]));near(S,33.4,33,5,()=>marks([31,30.3,35.8,30.3],[31,35.7,35.8,35.7],[31,30.3,31,35.7],[35.8,30.3,35.8,35.7],[33.4,30.3,33.4,35.7],[31,33,35.8,33]))
// the net round the green court, open towards the yard
const NET={h:3.6,col:0x2f8a74,post:0x8b9296,piers:3.2}
lines_(S,[[60.6,29.3,'mesh',NET],[58.1,29.3,'mesh',NET],[58.1,6.6,'mesh',NET],[70.4,6.6,'mesh',NET],[70.4,29.3,'mesh',NET],[63.4,29.3]])
// tables with benches, where the pupils eat
const eat=(d,o,turn=0)=>{let K=frame(...S.at(d,o),S.deg+turn);near(K,0,0,2,()=>{let g=K.level(0,0);slab(K,'trim',0,0,g+.7,.06,1.8,.75,0x7c8082,13);for(let s of [-1,1]){slab(K,'trim',0,s*.68,g+.42,.05,1.8,.28,0x7c8082,13);slab(K,'trim',s*.6,0,g-.05,.75,.09,1.2,0x5e6264,13)}solid(K,[-.6,0],[.6,0],.5)})}
for(let [d,o,t] of [[8.9,33.6,90],[8.9,38,90],[9.4,43.6,90],[12.2,43.6,90],[9.2,49.4,90],[11.8,39,0],[14.4,41,0],[61.6,33.6,0],[61.6,36.4,0],[61.6,39.2,0],[46.2,25.6,8],[49.8,25.6,-5],[53.4,25.6,0],[41.8,24.4,-20],[70.6,57.6,20],[75.6,58.4,0]])eat(d,o,t)

// ---------------------------------------------------------------- walls, gates and signs
const LOW={h:1.95,foot:1.15,wall:REDBRICK,brick:1,piers:3.6,zap:1},BLACK={h:2.1,col:DARK,piers:2.6,zap:1},SLAB={h:2,col:PANEL,post:PANEL,rail:.25,piers:2.4,zap:1},DOOR={h:2.1,type:17,col:DARK,pier:REDBRICK,brick:1},SIGN={h:1.95,col:0x787a86,cap:0x8b8d96,t:.3,zap:1}
const at_=(l,k={})=>l.map(p=>[...p,...(k[p.join()]||[])])
const RING=[[-2.3,5.5,'bars',BLACK],[2.4,5.2,'gate',DOOR],[4,5.1,'open'],[9.4,4.8,'bars',BLACK],[16.6,4.6,'bars',LOW],[43.4,3.3,'open'],[49,2.9,'bars',LOW],[71.6,2.2,'wall',SIGN],[77.4,7.4,'bars',LOW],[78.5,60,'gate',DOOR],[78.6,61.6,'bars',LOW],[78.8,66.4,'wall',SIGN],[72.6,72.4,'bars',LOW],[54,72.7,'panel',SLAB],[31,73.2,'open'],[26,73.2,'panel',SLAB],[-1.2,73.6,'panel',{...SLAB,h:1.8}],[-2.3,5.5]]
lines_(S,RING)
for(let [a,b] of [[[9.6,5.15],[14.8,4.95]],[[49.2,3.3],[54.6,3.1]],[[31.2,72.8],[36,72.7]]])lines_(S,[[...a,'gate',{h:2,type:17,col:DARK,pier:undefined,post:DARK}],b]) // the gates for cars, slid open behind the fence
// a board with the name: K looks along +o at those who read it
const board=(K,y,w,h,second)=>{let g=wallAt(K,[0,0],[0,1]);M.level(K.level(0,.5));M.box_('trim',g,0,-.03,y,w,h,.06,0xf5f5f0,13);let s=wallAt(K,[w*.39,.04],[0,1]);M.box_('trim',s,0,-.01,y+.02,w*.22,h-.04,.06,TEAL,13)
 let n=wallAt(K,[-w*.06,0],[0,1]);M.words('CEDAR HOUSE',n,0,y+h*.62,w*.58,h*.36,'#4c5358');M.words('education for our time',n,0,y+h*.27,w*.56,h*.2,'#6a7176');M.words(second,wallAt(K,[w*.39,.06],[0,1]),0,y+h*.5,w*.19,h*.24,'#ffffff')
 let t=wallAt(K,[-w*.43,.02],[0,1]);M.box_('trim',t,0,-.03,y+h*.2,h*.42,h*.6,.04,TEAL,13)}
const facing=(p,q)=>{let [x,z]=S.at((p[0]+q[0])/2,(p[1]+q[1])/2),a=S.at(...p),b=S.at(...q);return frame(x,z,Math.atan2(b[1]-a[1],b[0]-a[0])*180/PI)} // from left to right for those who read it, with +o towards them
{let K=facing([77.4,7.4],[71.6,2.2]),A=frame(...K.at(0,.2),K.deg);near(A,0,0,5,()=>board(A,.85,3.4,.95,'Ascot Rd'))
 K=facing([72.6,72.4],[78.8,66.4]);let B=frame(...K.at(0,.2),K.deg);near(B,0,0,5,()=>board(B,.85,3.4,.95,'Rosmead'))
 // the beds in front of both, behind a foot of brick
 for(let [p,q,r] of [[[72,1.1],[78.6,6.8],[78,8.6]],[[79.8,66],[73.2,73.2],[72,73.2]]]){lines_(S,[[...p,'wall',{h:.38,t:.26,brick:1,col:0x8a5a48,cap:0x8a5a48}],q]);for(let i=1;i<9;i++)for(let k of [.35,.75]){let a=i/9,c=S.at(p[0]+(q[0]-p[0])*a+(p[0]>79?-k:-k*.7),p[1]+(q[1]-p[1])*a+(p[0]>79?-k*.9:k*.8));near(MAP,...c,2,()=>shape(shrub,new T.Color(0xb9cf80).multiplyScalar(1.4),c[0],.3,c[1],.62,.5,.62,0,i+k))}}}
{let K=frame(...S.at(51.9,5),S.deg+178);near(K,0,0,4,()=>{for(let s of [-1.75,1.75])stick(K,s,-.05,3.1,.1,0x5a6266);board(K,2.15,3.4,.85,'Ascot Rd')})}
// the way in for visitors: a small roof behind the gate, and the board with the number
near(S,3.6,8,4,()=>{let g=S.level(3.6,8);slab(S,'trim',3.6,7.8,g+2.4,.14,2.6,4,0xeceae3,13);for(let [d,o] of [[2.5,6.2],[4.7,6.2],[2.5,9.5],[4.7,9.5]])post(S,d,o,g+2.4,.14,0x5a4436);let w=wallAt(S,[11.2,4.72],[0,-1]);M.level(S.level(11.2,4));M.box_('trim',w,0,-.05,.95,.75,1,.05,TEAL,13);M.words('5',wallAt(S,[11.2,4.7],[0,-1]),0,1.45,.3,.42,'#ffffff')})
near(S,2.6,16,2,()=>{stick(S,2.6,16,7.5,.09,0xe9e9e4)}) // the flagpole
near(S,8.4,19.6,3,()=>{for(let i=0;i<12;i++){let a=i*PI/6,[x,z]=S.at(8.4+1.05*Math.cos(a),19.6+1.4*Math.sin(a));box(0xeceae2,x,.15,z,.32,.42,.72,0,-a-S.deg*PI/180)}let [x,z]=S.at(8.4,19.6);shape(cyl,0x35504a,x,.12,z,1.8,.12,2.5);furniture.push([x,z,x,z,1.1,false])}) // the pond

// ---------------------------------------------------------------- the cedar, and the other trees
// A cedar holds its leaves in flat plates, one above the other, on limbs that leave the trunk nearly level.
const cedar=(d,o,h,w)=>{let [x,z]=S.at(d,o);WOODS.push([x,z,0,h,w]);bare(S,d-w*.46,d+w*.46,o-w*.44,o+w*.44)
 near(MAP,x,z,w/2,()=>{
  let bark=0x7d7063,limbs=[],fork=h*.2,crook=[x,fork,z,.75];bough(gumTrunk,bark,x,-.4,z,x,fork+.3,z,2)
  const plate=(u,y,v,s,i)=>{let c=new T.Color([0x9fb58a,0x8fa87e,0xadc096,0x86a07a][i%4]).multiplyScalar(1.75+.35*hash(i,u));shape(domeLeaf,c,u,y,v,s,s*.24,s*.86,0,i*1.7);shape(domeLeaf,c,u+s*.2*Math.cos(i),y-s*.07,v+s*.2*Math.sin(i),s*.7,s*.17,s*.7,0,i*2.3)}
  // three stems side by side carry the crown
  let stems=[0,1,2].map(i=>{let a=.5+i*2.09,r=w*.07;return [x+r*Math.cos(a),h*(.9-.05*i),z+r*Math.sin(a)]});stems.forEach((q,i)=>{bough(gumTrunk,bark,x,fork,z,...q,1);limbs.push([crook,[(x+q[0])/2,h*.5,(z+q[2])/2,.3]]);plate(q[0],h*.93-i*.5,q[2],w*.3,i)})
  let n=0;for(let [t,r,m] of [[.3,.44,8],[.44,.42,8],[.58,.37,7],[.72,.28,6],[.84,.17,5]])for(let i=0;i<m;i++){
   let a=i*2*PI/m+t*9+.35*hash(i,t),k=r*w*(.82+.3*hash(t,i)),u=x+k*Math.cos(a),v=z+k*Math.sin(a),y=h*t+h*.05*hash(i,m),s=stems[i%3],f=Math.max(.12,t-.12),sx=x+(s[0]-x)*f,sz=z+(s[2]-z)*f
   bough(gumTrunk,bark,sx,h*(t-.09),sz,u,y,v,.62-.4*t);if(t<.5)limbs.push([crook,[x+(u-x)*.55,h*(t-.04),z+(v-z)*.55,.16]])
   plate(u,y+.35,v,w*(.27-.09*t),n++);plate(x+(u-x)*.6,y+.75,z+(v-z)*.6,w*(.28-.1*t),n++)}
  treeFoot(x,z,1.05,[[x,0,z,1],crook],limbs)})}
cedar(47.5,42.6,18.5,31)
cordyline(...S.at(30.2,22.6),2.9,1.1);cordyline(...S.at(30.6,23.2),2.1,1)
const T_=(d,o,h,w,look)=>big(...S.at(d,o),h,w,look),GUM={low:.42,leaf:[0x8fa56c,0xa6b67e,0x7d9460],bark:0x8d8172,limbs:6,round:1.05},SILKY={low:.34,leaf:[0xc3d182,0xe0a45a,0xb1c878,0xcfd98e],bark:0x8a7c6c,round:1.15},SHRUB={low:.2,leaf:[0x9fbf72,0xb5cd84],round:.95,twigs:2,limbs:4,bark:0x7a6c5c}
datePalm(...S.at(37.4,12),12.5,.38);datePalm(...S.at(53,71.7),8.5,.42)
{let [x,z]=S.at(12.6,7);WOODS.push([x,z,0,19,11]);bare(S,8,17,3,11);near(MAP,x,z,6,()=>{ // the old casuarina at the gate, with two stems from one foot
 bough(gumTrunk,0x85796c,x,-.3,z,x,2.4,z,1.7);let ends=[[-.9,.2],[1.1,-.2]].map(([a,b])=>[x+a,z+b]);for(let [i,[u,v]] of ends.entries()){bough(gumTrunk,0x85796c,x,2.1,z,u,17.4,v,.95);for(let k=0;k<13;k++){let a=k*2.4+i,r=1+2.7*hash(k,i),y=8+k*.8,s=3.2+1.6*hash(i,k);bough(gumTrunk,0x85796c,u,y-1.6,v,u+r*Math.cos(a),y,v+r*Math.sin(a),.2);shape(gumLeaf,new T.Color(.62,.78,.6),u+r*Math.cos(a),y+.3,v+r*Math.sin(a),s,s*.62,s,0,a)}}
 treeFoot(x,z,.85,[[x,0,z,.85],[x,2.4,z,.7]],ends.map(([u,v])=>[[x,2.4,z,.5],[u,12,v,.3]]))})}
T_(24.5,8.6,12.5,15,CAMPHOR);T_(32.2,11,8.5,7,GUM);T_(40.8,6,5.5,5.4,SHRUB);T_(46.2,11,6,5,EVERGREEN);T_(55.4,5.2,7,6,EVERGREEN);T_(62.6,4.4,14,8.5,SILKY);T_(68.6,4,14.5,8.5,SILKY);T_(73.6,9.6,9,6,SHRUB);T_(74,18.5,13,10,GUM)
T_(75.4,46,7.5,7,EVERGREEN);T_(5.4,27.4,6.5,6,SHRUB);T_(5.6,15.4,6,5,SHRUB);T_(-.4,8.4,5,3.6,EVERGREEN);T_(7.2,71.9,8.5,7,OAK);T_(18.6,71.6,8,6.4,OAK);T_(33.6,71,5.5,4,EVERGREEN)
near(S,31.6,46,8,()=>{for(let i=0;i<9;i++){let [x,z]=S.at(36.6+.1*i,45.8+i*1.2);shape(shrub,new T.Color(0xa9c47a).multiplyScalar(1.35),x,.55,z,1.5,1.25,1.5,0,i)}}) // the hedge by the drive

// ---------------------------------------------------------------- cars
const car=(d,o,turn)=>CARS.push([...S.at(d,o),Math.atan2(...S.toWorld(Math.sin(turn),Math.cos(turn)))])
for(let i=0;i<6;i++)if(i!==4)car(43.6+i*2.7,21.4,i%2?0:PI);for(let i=0;i<3;i++)car(51.2+i*2.6,8.8,0);car(35.6,18.6,.5);car(9.4,14.4,.4);car(12.4,15.4,.4);car(15.4,16.2,.4);car(6.4,9.4,1.4);car(18.6,8.6,1.2);car(27.6,64,0)
near(S,12,16,6,()=>{for(let i=0;i<5;i++)stroke(S,[7.8+i*2.9,12.2+i*.75],[8.9+i*2.9,16.6+i*.75],.08)})

// ================================================================ into the square
const RIM=PLOT.map(p=>S.at(...p)),ours=(x,z)=>inside(RIM,x,z),edge=(x,z)=>{let [d,o]=S.back(x,z);return d>-3.6&&d<80.5&&o>1&&o<75}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='kenilworth'||i!==17||j!==18||data.cedar)return;data.cedar=true
 data.B=data.B.filter(b=>!ours(...middle(b[2])))
 for(let k of ['trees','cars','things'])if(data[k])data[k]=data[k].filter(([x,z])=>!ours(x,z)&&free(x,z,1))
 data.walls=(data.walls||[]).filter(([x,z])=>!edge(x,z));if(data.woods)data.woods=data.woods.filter(([x,z])=>!ours(x,z))
 deliver(data,8500,9000)})
}
