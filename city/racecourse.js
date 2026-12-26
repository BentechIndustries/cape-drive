'use strict' // keeps the names of the functions below out of the game's own
// Kenilworth Racecourse on Rosmead Avenue: the grandstand with its blue seats, the offices and stables round it, the white rails
// along the tracks, the big screen, the wall along the avenue, and the office park of Kenilworth Campus north of it. The tracks
// and the fynbos in the middle come from the map data. Laid out from aerial pictures; storeys, colours and walls were read
// by eye off Street View and 3D views (September and October 2026). None of the pictures are in the game.
// Estimated: heights in metres, the backs of the stables and what the stables look like from the yard.
// Built with city/place-kit.js. Q measures from Rosmead Avenue at Ascot Road: d along it to the south, o below 0 towards the
// tracks. G does the same from the north end of the seats, and turns with the grandstand.
{
const M=CITY.mason,WHITE=0xf0efea,PALE=0xdfe0dc,GLASS=0x2b3138,SEAT=0x33479a,TERRA=0xb4583c,CAMPUS=0xab6048,BRICK=0x8c4a3a,SAND=0xd9c4a0,BLUE=0x7fb4dc,SLATE=0x4f545a,TIN=0xb9bcbc,GREEN=0x3f6b57,PURPLE=0x4a3182,DARK=0x24282b
const {frame,MAP,rect,lay,near,lines_,build,bare,slab,stick,post,solid,wallAt,datePalm,big,CARS,EVERGREEN,inside,middle,free,deliver}=CITY.placeKit()
const Q=frame(8640,9120,91.5),G=frame(8754,9136,95.5)

// ---------------------------------------------------------------- what lies on the ground
lay(Q,4,rect(-205,-46,-150,-60),rect(-46,56,-125,-13),rect(56,110,-60,-30),rect(56,154,-40,-12))
lay(Q,3,rect(-330,-205,-160,-46),rect(-385,-330,-110,-50),rect(-205,-191,-150,-50),rect(-436,-376,-184,-128))
for(let d of [-181,-163,-145])lay(Q,3,rect(d-4,d+4,-146,-100),rect(d-4,d+4,-78,-52))
lay(Q,2,rect(-134,-127,-138,-105),rect(-120,-110,-136,-111),rect(-103,-93,-134,-111),rect(-86,-76,-131,-107),rect(-69,-59,-129,-102),rect(-53,-46,-134,-94),[[-134,-150],[-46,-141],[-46,-135],[-134,-144]])
lay(Q,7,rect(-376,-332,-180,-112),rect(-134,-62,-104,-90),rect(-134,-62,-62,-14),[[127,-138],[166,-140],[166,-92],[140,-84],[127,-96]],rect(98,152,-38,-31))
lay(Q,2,[[62,-118],[126,-113],[126,-106],[62,-111]],[[107,-106],[126,-106],[128,-92],[118,-74],[107,-69]],rect(-76,-66,-58,-24),rect(-113,-76,-24,-14),rect(104,150,-26,-17))
lay(Q,4,rect(12,62,-124,-113))
lay(Q,14,rect(154,240,-33,-11),rect(177,232,-33,-31));lay(Q,27,rect(178,292,-135,-98),rect(238,264,-98,-14),rect(264,292,-46,-14),rect(191,231,-60,-39))
lay(Q,4,rect(-60,-47.5,-60,-4),rect(222,231,-32,-4));bare(Q,-61.5,-46.5,-60,-4);bare(Q,221,232,-32,-4);bare(Q,-79,-66,-13,-5) // the ways in, without trees

// ---------------------------------------------------------------- the grandstand
const FULL=[2.9,.74,.9,2.7],OFFICE=[2.8,.52,.9,2.2]
build(G,[
 {r:[-30.8,0,14,31.2],h:7.4,f:2,roof:'flat',rim:.8,wall:WHITE,col:TIN,win:OFFICE},{r:[-27,0,-4.4,14],h:2.7,f:1,roof:'flat',rim:0,wall:WHITE,col:0xc9c8c2,win:0},
 {r:[0,63.4,12,35.6],h:18,f:5,roof:'flat',rim:.1,wall:WHITE,col:0xe2e2de,win:OFFICE},{r:[0,63.4,1,12],h:2.9,f:1,roof:'flat',rim:0,wall:WHITE,col:0xc9c8c2,win:[5.8,.5,.1,2.4]},
 {r:[28.6,38,35.6,41],h:20,f:5,roof:'flat',rim:.3,wall:WHITE,col:TIN,win:[3.6,.3,.9,2.2]},
 {r:[63.4,94.4,1,39.5],h:17.4,f:5,roof:'flat',rim:.7,wall:WHITE,col:0xd6d7d4,win:FULL},{r:[94.4,106.6,1,19],h:14,f:4,roof:'flat',rim:.7,wall:WHITE,col:0xd6d7d4,win:FULL},
 {r:[63.4,96.6,39.5,59.2],h:7,f:2,roof:'gable',run:'d',pitch:.14,tile:12,wall:WHITE,col:0xe4e4e0,win:[3.4,.4,1,2.2],doors:[['o+',76,3,2.4,0x3b4248,6]]},
],y=>{
 // the seats: rows of blue on steps of concrete, in blocks with stairs between them
 let tier=(d0,d1,o0,y0,rows,gaps)=>{for(let i=0;i<rows;i++)slab(G,'trim',(d0+d1)/2,o0+i*.95+.475,y+y0-.3,.3+i*.5,d1-d0,.95,0xcfcdc6,8)
  let cuts=[d0,...gaps,d1];for(let k=1;k<cuts.length;k++){let a=cuts[k-1]+(k>1?.7:.3),b=cuts[k]-(k<cuts.length-1?.7:.3);for(let i=0;i<rows;i++){let o=o0+i*.95+.6;slab(G,'trim',(a+b)/2,o,y+y0+i*.5+.1,.32,b-a,.42,SEAT,13);slab(G,'trim',(a+b)/2,o+.2,y+y0+i*.5+.38,.42,b-a,.07,i%3?SEAT:0x2c3f8c,13)}}
  slab(G,'trim',(d0+d1)/2,o0,y+y0,.95,d1-d0,.12,WHITE,13)}
 tier(0,63.4,1,2.9,11,[12.4,25,37.6,50.2]);tier(-27,0,-4.4,2.7,8,[-19,-10])
 // the dark glass over the seats, and the roof that reaches out over them
 for(let [h,o] of [[8.8,11.9],[12.2,11.4]]){slab(G,'trim',31.7,o,y+h,2.5,62.8,.3,GLASS,6);slab(G,'trim',31.7,o-.5,y+h-.75,.7,63.4,1.4,WHITE,13)}
 {let P=(d,o,h)=>{let [x,z]=G.at(d,o);return [x,y+h,z]};M.level(0);M.face('trim',[P(-.6,-1.5,17),P(64,-1.5,17),P(64,36.4,19.6),P(-.6,36.4,19.6)],[0,1,0],0xb4b8ba,12);M.face('trim',[P(-.6,-1.5,16.6),P(-.6,36.4,18.4),P(64,36.4,18.4),P(64,-1.5,16.6)],[0,-1,0],WHITE,13)
  slab(G,'trim',31.7,-1.5,y+16.4,.75,64.6,.25,0x3a4047,13);for(let d of [.1,63.3])for(let o=1;o<36;o+=4)slab(G,'trim',d,o+1,y+16.9+(o+3)*.068,1.1,.2,4.1,WHITE,13);for(let d=6;d<63;d+=12.6)for(let o=2;o<12;o+=3)slab(G,'trim',d,o+1,y+16.3+(o+2)*.05,.5,.3,3.1,WHITE,13)
  M.level(y);M.words('KENILWORTH RACECOURSE',wallAt(G,[31.7,-1.68],[0,-1]),0,16.8,15,.55,'#f2f2ee')}
 // the balconies of the rooms at the south end
 for(let h of [3.4,6.9,10.4,13.9]){slab(G,'trim',79,-.2,y+h-.25,.3,31.4,2.6,WHITE,13);slab(G,'trim',79,-1.45,y+h,1,31.4,.08,h>13?WHITE:GLASS,13);if(h<13){slab(G,'trim',101,-.2,y+h-.25,.3,12.4,2.6,WHITE,13);slab(G,'trim',101,-1.45,y+h,1,12.4,.08,GLASS,13);slab(G,'trim',107.3,9.6,y+h-.25,.3,1.6,20,WHITE,13);slab(G,'trim',108,9.6,y+h,1,.08,20,GLASS,13)}}
 for(let [d,o,w,l,h] of [[6,28,3,3,2],[48,29,3.4,3,2],[73,30,9,7,1.3],[86,24,5,5,1.6]])slab(G,'trim',d,o,y+(d<63?18.9:17.4),h+.6,w,l,0xc3c6c6,12)
 let g=wallAt(G,[-30.95,22],[-1,0]);M.box_('trim',g,0,-.05,4.2,8,1.4,.08,PURPLE,13);M.words('KENILWORTH',wallAt(G,[-31.05,22],[-1,0]),0,4.9,6.6,.8,'#ffffff')
})
solid(G,[-27,-4.4],[0,-4.4],.15)
lay(G,2,rect(-26,108,-9,1))

// ---------------------------------------------------------------- what stands between the grandstand and the avenue
{ // the square house with a court in its middle, blue tin outside and slate inside
 let K=frame(...Q.at(-6.6,-39),98.7),k={h:3,f:1,roof:'lean',wall:WHITE,win:[3,.45,1,2.1]},A=15.8,B=14.2,a=10.4,b=8.8
 build(K,[{...k,r:[-A,A,-B,-b],to:['o+'],col:BLUE},{...k,r:[-A,A,b,B],to:['o-'],col:BLUE},{...k,r:[-A,-a,-b,b],to:['d+'],col:BLUE},{...k,r:[a,A,-b,b],to:['d-'],col:BLUE},
  {...k,r:[-a,a,-b,-5],to:['o-'],col:SLATE},{...k,r:[-a,a,5,b],to:['o+'],col:SLATE},{...k,r:[-a,-6.6,-5,5],to:['d-'],col:SLATE},{...k,r:[6.6,a,-5,5],to:['d+'],col:SLATE}])}
build(Q,[{r:[25.5,51,-46,-39.5],h:6.2,f:2,roof:'hip',pitch:.5,col:TERRA,wall:WHITE,win:OFFICE},{r:[28,47,-39.5,-24.4],h:3.6,f:1,roof:'hip',pitch:.6,col:0x9a5540,wall:WHITE,win:OFFICE}])
build(Q,[{r:[9,25.6,-26,-17.4],h:3.2,f:1,roof:'gable',run:'d',pitch:.2,tile:12,col:0x6d675f,wall:0xc9c4b8,win:0,doors:[['o-',17,3.4,2.7,0x5b5f60,12]]},{r:[25.6,44,-24.2,-13.4],h:3.3,f:1,roof:'flat',rim:.2,col:0xbdbcb6,wall:WHITE,win:OFFICE}])
build(Q,[{r:[50,86,-28.4,-16.4],h:6.8,f:2,roof:'flat',rim:.6,col:0xd0d2cc,wall:WHITE,win:FULL,doors:[['o-',66,2,2.3,0x5b3a28,7]]}],y=>{ // a gallery along both floors, behind arches
 for(let e of [-29.9,-14.9]){let n=e<-20?-1:1;slab(Q,'trim',68,e,y+3.1,.3,36,2.8,WHITE,13);slab(Q,'trim',68,e,y+6.5,.3,36,2.8,WHITE,13);slab(Q,'trim',68,e+n*1.3,y+3.4,.9,36,.12,WHITE,13);for(let d=50.4;d<87;d+=4.4)post(Q,d,e+n*1.2,y+6.5,.4)}})
for(let o of [-49,-41,-33])build(Q,[{r:[-44,-37.6,o-3.6,o+3.6],h:2.7,f:1,roof:'flat',rim:0,col:0xeceeee,wall:PALE,win:[3,.4,1,2]}])
const sail=(d,o,w,l,turn)=>{let K=frame(...Q.at(d,o),91.5+turn);near(K,0,0,6,()=>{let g=K.level(0,0),P=(a,b,h)=>{let [x,z]=K.at(a,b);return [x,g+h,z]},C=[[-w/2,-l/2],[w/2,-l/2],[w/2,l/2],[-w/2,l/2]];M.level(0)
 for(let i=0;i<4;i++){let p=C[i],q=C[(i+1)%4],n=K.toWorld((p[0]+q[0])/2,(p[1]+q[1])/2);for(let k of [1,-1])M.face('trim',[P(...p,2.4),P(...q,2.4),P(0,0,3.5)],[n[0]*.15*k,k,n[1]*.15*k],0x2f6ea6,13)}for(let i of [0,2])post(K,...C[i],g+2.45,.1,0x5b6064)})}
for(let i=0;i<3;i++)for(let k=0;k<2;k++)if(i||!k)sail(-6+i*7+k*1.4,-64.6+k*5+i*.9,7,5,7);for(let i=0;i<4;i++)for(let k=0;k<2;k++)sail(24+i*7.1,-59.4+k*5+i*1,7,5,7)
build(Q,[{r:[-80,-74.6,-56,-24],h:3.4,f:1,roof:'gable',run:'o',pitch:.6,col:TERRA,wall:WHITE,win:OFFICE},{r:[-88,-80,-55,-41],h:3.4,f:1,roof:'hip',pitch:.6,col:TERRA,wall:WHITE,win:OFFICE},{r:[-112,-87,-33,-25.4],h:3,f:1,roof:'flat',rim:.2,col:0xd8d6cc,wall:WHITE,win:FULL}])

// ---------------------------------------------------------------- the stables and the yards south of it
const STABLE={h:2.9,f:1,roof:'gable',pitch:.42,tile:12,wall:BRICK,brick:1,win:[3.6,.3,1.1,2.1]}
build(Q,[{r:[154.6,177,-28,-13.6],h:3.8,f:1,roof:'hip',pitch:.55,col:TERRA,wall:WHITE,win:OFFICE}]);build(Q,[{...STABLE,r:[178,239,-39.4,-33.4],run:'d',col:0x7d5a4c}]);build(Q,[{...STABLE,r:[231,236.6,-89,-46],run:'o',col:0xa04a34}])
build(Q,[{...STABLE,r:[185.6,190.6,-97,-61],run:'o',col:GREEN,wall:WHITE,brick:0}]);build(Q,[{r:[206,220.4,-31.4,-23],h:2.9,f:1,roof:'flat',rim:.1,col:0x8c8b87,wall:0xcac5ba,win:0,doors:[['o+',213,3,2.5,0x5b5f60,12]]}])
build(Q,[{...STABLE,r:[264,292,-53,-46.4],run:'d',col:0x9ba0a2,wall:0xcac5ba,brick:0}]);build(Q,[{r:[252,292,-39.6,-36],h:2.5,f:1,roof:'lean',to:['o-'],pitch:.15,tile:12,col:0x8a6a5c,wall:0xcac5ba,win:0}])
{let K=frame(...Q.at(194,-143),70);build(K,[{r:[-3,3,-2.4,2.4],h:5.6,f:2,roof:'flat',rim:.2,col:0xe2e3e0,wall:WHITE,win:FULL}],y=>{for(let h of [2.9,5.6]){slab(K,'trim',0,-3.2,y+h-.15,.2,6.6,1.8,WHITE,13);slab(K,'trim',0,-4,y+h,.95,6.6,.07,WHITE,13)}})} // the stewards' tower

// ---------------------------------------------------------------- Kenilworth Campus: offices of brick under hipped tiles
const HALL={h:10.4,f:3,roof:'hip',pitch:.46,col:CAMPUS,wall:0xc7a184,win:[2.7,.55,.8,2.3],over:.7},campus=(...l)=>build(Q,l.map(r=>({...HALL,r})),y=>{for(let [a,b,c,e] of l){for(let [d,o,n,w] of [[(a+b)/2,c-.03,[0,-1],b-a],[(a+b)/2,e+.03,[0,1],b-a],[a-.03,(c+e)/2,[-1,0],e-c],[b+.03,(c+e)/2,[1,0],e-c]])M.box_('trim',wallAt(Q,[d,o],n),0,0,3.25,w,.3,.07,0xe8dcc8,13)}})
campus([-330,-313.4,-162,-126.4],[-290,-274,-162,-126.4],[-313.4,-290,-156,-133]);campus([-313,-275,-103,-87],[-310,-278,-87,-61.6],[-313,-275,-61.6,-46.4])
campus([-260,-244,-156,-103.6],[-226,-209,-148.6,-96],[-244,-226,-138,-111]);campus([-260,-244,-82,-46.4],[-226,-209,-82,-46.4],[-244,-226,-79,-47.6])
campus([-436,-401,-184,-170],[-401,-387.4,-184,-134])
build(Q,[{r:[-223,-209.4,-96,-82],h:7.4,f:2,roof:'flat',rim:.5,wall:0xd9c6a8,col:0xcdbb9c,win:FULL,doors:[['d+',-89,3,2.6,0x3b4248,6]]}],y=>{slab(Q,'trim',-206,-89,y+3.1,.35,6.4,9,0xd9c6a8,13);for(let o of [-92.6,-85.4])post(Q,-203.4,o,y+3.1,.4,0xd9c6a8);M.words('Kenilworth Campus',wallAt(Q,[-202.75,-89],[1,0]),0,3.27,4.6,.34,'#4a3a30')})
build(Q,[[-375,-361,-82,-51.4],[-361,-331,-64.4,-51.4],[-345,-331,-97,-64.4]].map(r=>({...HALL,r,h:7,f:2,col:0xa84a38,wall:0xe3dccb})))
for(let [d,o] of [[-399,-103],[-386,-112],[-412,-156],[-417,-164],[-356,-84],[-349,-84]])datePalm(...Q.at(d,o),7.5,.42)

// ---------------------------------------------------------------- the wall along the avenue
const LOW={h:1.7,col:WHITE,cap:WHITE,piers:9},RED={h:2.1,col:BRICK,brick:1,cap:0xb8aa9a,piers:14},LEAF={h:2.2,type:6,col:0x4c3426,pier:WHITE}
lines_(Q,[[-352,-51.4,'mesh',{h:1.8,col:DARK,post:DARK}],[-352,-15.6,'wall',LOW],[-272,-15.4,'wall',LOW],[-198,-14.4,'wall',LOW],[-132,-13.4,'wall',LOW],[-66,-13.4,'wall',{...LOW,h:1.9}],[-61.4,-18.4,'wall',{...LOW,h:1.9}],[-74.4,-27]],[[-45.9,-19.7,'wall',{...LOW,h:1.9}],[-43.4,-12.4,'wall',RED],[-6,-11.4,'gate',LEAF],[-1,-11.4,'wall',RED],[45,-11,'gate',LEAF],[50,-11,'wall',RED],[88,-10.8,'gate',LEAF],[94,-10.8,'wall',RED],[150,-10.8,'wall',RED],[222,-10.4,'gate',{...LEAF,pier:BRICK,brick:1}],[231,-10.4,'wall',RED],[313.6,-10.2]])
build(Q,[{r:[-46,-42.6,-24,-19.6],h:2.6,f:1,roof:'hip',pitch:.4,col:TERRA,wall:WHITE,win:[1.6,.6,.9,2]}])
for(let [a,b] of [[-61,-55.4],[-47,-52.6]])near(Q,(a+b)/2,-24,4,()=>{stick(Q,a+(a<b?.6:-.6),-24,1.1,.28,0xd8d9d6);let g=Q.level(a,-24);slab(Q,'trim',(a+b)/2,-24,g+.95,.1,Math.abs(b-a),.08,0xc23b2f,13)})
near(Q,-74,-13.2,5,()=>{let g=wallAt(Q,[-74,-13.24],[0,1]);M.level(Q.level(-74,-13));M.box_('trim',g,0,-.04,.55,6,1.1,.08,PURPLE,13);M.words('KENILWORTH RACECOURSE',wallAt(Q,[-74,-13.12],[0,1]),0,1.1,5.4,.46,'#ffffff')})

// ---------------------------------------------------------------- the white rails along the tracks, with a gap here and there to cross
const RAILS=[[[8864,8637],[8871,8624],[8882,8608],[8905,8577],[8936,8548],[9011,8492],[9049,8460],[9087,8436],[9121,8421],[9165,8408],[9188,8406],[9231,8407],[9283,8415],[9434,8157],[9445,8140],[9453,8137],[9466,8145],[9302,8426],[9330,8440],[9348,8452],[9376,8477],[9390,8490],[9413,8521],[9432,8557],[9445,8589],[9454,8619],[9500,8799],[9500,8889],[9418,8565],[9411,8546],[9400,8527],[9384,8505],[9360,8480],[9330,8458],[9295,8438],[9251,8511],[9268,8521],[9295,8541],[9318,8562],[9342,8589],[9356,8606],[9416,8713],[9450,8784],[9497,8890]],[[8860,8651],[8851,8686],[8820,8890],[8781,9118],[8774,9177],[8772,9228],[8776,9271],[8778,9287],[8790,9315],[8812,9350],[8833,9373],[8874,9405],[8912,9430],[8936,9443],[8964,9455],[8982,9460],[9009,9464],[9010,9443],[8968,9433],[8938,9423],[8914,9409],[8896,9394],[8880,9378],[8855,9350],[8842,9330],[8832,9311],[8824,9289],[8822,9275],[8822,9263],[8826,9245],[8833,9228],[9043,8870],[9042,8867],[9240,8529],[9253,8536],[9275,8551],[9298,8571],[9324,8598],[9340,8620],[9476,8894],[9509,8969],[9533,9018],[9553,9094],[9559,9132],[9558,9189],[9549,9232],[9544,9252],[9523,9295],[9482,9348],[9464,9367],[9444,9386],[9389,9418],[9372,9425],[9355,9432],[9331,9439],[9238,9460],[9156,9459],[9117,9457],[9014,9444],[9013,9464],[9190,9474],[9241,9474],[9348,9457],[9374,9449],[9407,9434],[9454,9407],[9492,9367],[9522,9332],[9541,9302],[9562,9258],[9574,9208],[9575,9198],[9578,9198],[9620,9368],[9608,9372],[9611,9380],[9614,9388],[9618,9390],[9628,9392],[9633,9392],[9640,9388],[9647,9383],[9652,9377],[9656,9366],[9657,9356],[9641,9360],[9592,9164],[9618,9157],[9585,9087],[9582,9076],[9554,9017],[9517,8866]],[[8852,8802],[8862,8741],[8875,8679],[8885,8651],[8912,8604],[8933,8578],[8967,8551],[8864,8950],[8800,9189],[8790,9187],[8852,8802]],[[8871,9000],[8972,8611],[8970,8606],[8976,8584],[8988,8555],[9000,8533],[9007,8523],[9031,8514],[9072,8502],[9107,8498],[9139,8499],[9162,8503],[9201,8510],[9222,8518],[8815,9216],[8871,9000]],[[9086,8481],[9112,8478],[9141,8477],[9172,8483],[9196,8489],[9232,8503],[9272,8431],[9255,8426],[9233,8424],[9211,8423],[9175,8425],[9150,8430],[9126,8437],[9100,8449],[9075,8464],[9042,8490],[9043,8494],[9066,8484],[9086,8481]]]
const piece=(p,q)=>{let L=hypot(q[0]-p[0],q[1]-p[1]);if(L<.5)return;near(MAP,(p[0]+q[0])/2,(p[1]+q[1])/2,L/2+3,()=>{
 let n=Math.max(1,Math.round(L/6)),at=k=>[p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n];for(let i=0;i<=n;i++){let [x,z]=at(i);pole(0xf1f1ec,x,.55,z,.07,1.15,.07);if(i<n){let [u,v]=at(i+1);beam(0xf6f6f2,x,1.12,z,u,1.12,v,.11)}}
 furniture.push([...p,...q,.08,false])})}
for(let line of RAILS){let run=0;for(let i=1;i<line.length;i++){let a=line[i-1],b=line[i],L=hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/40)),P=k=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
 for(let k=0;k<n;k++){run+=L/n;if(run>240&&L/n>14){run=0;piece(P(k/n),P((k+.5)/n-4.5/L));piece(P((k+.5)/n+4.5/L),P((k+1)/n))}else piece(P(k/n),P((k+1)/n))}}}
// the screen in the middle, and the boards under it
{let K=frame(8893,9161,-69);near(K,0,0,20,()=>{let g=K.level(0,0);for(let d of [-4.4,4.4])for(let o of [0,1.6])stick(K,d,o,8.4,.24,0x5d6468);slab(K,'trim',0,.4,g+3.6,5.2,10,.5,0x1d2126,13);slab(K,'trim',0,.12,g+3.9,4.6,9.2,.06,0x47606e,13)
 for(let i=-2;i<=2;i++){slab(K,'trim',i*7.4,-1.4,g+.2,2.3,7,.14,PURPLE,13);M.level(g);if(i%2===0)M.words('KENILWORTH',wallAt(K,[i*7.4,-1.5],[0,-1]),0,1.35,5.2,.8,'#ffffff')}solid(K,[-18.5,-1.4],[18.5,-1.4],.12)})}

// ---------------------------------------------------------------- cars and a few trees that the pictures show
const car=(d,o,a)=>{let [x,z]=Q.toWorld(Math.cos(a),Math.sin(a));CARS.push([...Q.at(d,o),Math.atan2(x,z)])}
for(let i=0;i<9;i++)if(hash(i,3)<.7)car(-196,-146+i*5.4,0);for(let d of [-181,-163,-145])for(let i=0;i<14;i++)if(hash(d,i)<.45)car(d+(i%2?2.4:-2.4),-144+i*3,i%2?0:PI);for(let i=0;i<8;i++)if(hash(i,8)<.5)car(-36+i*2.8,-112,PI/2)
for(let [d,o,h,w] of [[-52,-74,13,18],[-46,-40,12,14],[-66,-88,9,9],[-16,-16,9,10],[-28,-15,9,11]])big(...Q.at(d,o),h,w,EVERGREEN)

// ================================================================ into the squares
const LAND=[[-354,-11],[-354,-48],[-386,-60],[-440,-120],[-440,-190],[-200,-168],[-20,-156],[90,-165],[296,-175],[296,-12],[150,-9.4],[-40,-10]].map(p=>Q.at(...p)),ours=(x,z)=>inside(LAND,x,z),tent=(x,z)=>x>8815&&x<9075&&z>9110&&z<9380 // tents of one big race day
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='kenilworth'||i<17||i>19||j<16||j>19||data.races)return;data.races=true
 data.B=data.B.filter(b=>{let [x,z]=middle(b[2]);return !ours(x,z)&&!tent(x,z)})
 for(let k of ['trees','cars','things'])if(data[k])data[k]=data[k].filter(([x,z])=>!(k==='cars'&&ours(x,z))&&free(x,z,1.5))
 data.walls=(data.walls||[]).filter(([x,z])=>{let [d,o]=Q.back(x,z);return !(ours(x,z)||d>-354&&d<313&&o<-9&&o>-30||tent(x,z))});if(data.woods)data.woods=data.woods.filter(([x,z])=>free(x,z,1.5))
 deliver(data,i*500,j*500)})
}
