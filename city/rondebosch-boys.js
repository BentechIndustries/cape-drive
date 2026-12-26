'use strict' // keeps the names of the functions below out of the game's own
// Rondebosch Boys' High School between Canigou Avenue and Oakhurst Avenue with its fields, and the Western Province Cricket Club
// south of it: rugby, cricket, hockey and football fields, tennis courts, pools, practice nets and bowling greens, the school
// buildings under red tiles, the grandstand and the clubhouse. Outlines are OpenStreetMap's. Roofs, colours and lines were read
// off aerial pictures and Street View by eye, heights are estimates, and none of the pictures are in the game.
// The fence of the school is in city/site-fences.js. Built with city/place-kit.js. Applied when a square arrives.
{
const {frame,LAID,ROWS,BARE,rect,lay,near,lines_,build,bare,stroke,slab,stick,solid,bench,inside,free,deliver}=CITY.placeKit()
const WHITE=0xf4f2eb,CREAM=0xefe6cf,TILE=0xa5523a,GREY=0x868b8e,DARK=0x2b2f33,BRICK=0x8a5440,LINE=0xf0f0ea,CHALK=0xe2ead2
const sub=(K,d,o,turn=0)=>frame(...K.at(d,o),K.deg+turn)
const RUGBY=frame(8511.2,5867.1,-25.1),SCHOOL=frame(8454.6,5722,61.5) // d runs along the touchline to the north-east; from Canigou Avenue to the south
const FIELDS=frame(8714.5,6026,-57.1),CLUB=frame(8823,6312.5,-39) // the lower fields, measured from the row of trees between two of them; the clubhouse of the cricket club

// ---------------------------------------------------------------- lines, posts and nets. Every field has its middle at 0, 0 and lies along d
const {PI,cos,sin,hypot}=Math
const arc=(K,a,b,r,from,to,w=.08,col=LINE)=>{let n=Math.max(4,Math.ceil((to-from)*r/(r>20?3:1.4))),P=i=>[a+r*cos(from+(to-from)*i/n),b+r*sin(from+(to-from)*i/n)];for(let i=0;i<n;i++)stroke(K,P(i),P(i+1),w,col)}
const bar=(K,p,h,q,g,w,col)=>{let [x,z]=K.at(...p),[u,v]=K.at(...q);beam(col,x,h,z,u,g,v,w)}
const box=(K,d0,d1,o0,o1,w=.08,col=LINE)=>{for(let o of [o0,o1])stroke(K,[d0,o],[d1,o],w,col);for(let d of [d0,d1])stroke(K,[d,o0],[d,o1],w,col)}
function rugby(K,L=47,W=32,deep=8){
 for(let s of [-1,1]){stroke(K,[-L-deep,s*W],[L+deep,s*W],.12,CHALK);for(let e of [L,L+deep,L-22])stroke(K,[s*e,-W],[s*e,W],.12,CHALK)
  for(let o=-W+5;o<W;o+=6)stroke(K,[s*10-1.5,o],[s*10+1.5,o],.1,CHALK)
  for(let e of [-2.8,2.8]){stick(K,s*L,e,9.5,.13,WHITE);let g=K.level(s*L,e);slab(K,'trim',s*L,e,g,1.9,.42,.42,0x1d2f5c,13)}bar(K,[s*L,-2.8],3,[s*L,2.8],3,.12,WHITE)}
 stroke(K,[0,-W],[0,W],.12,CHALK)}
const goal=(K,d,to,w,h,deep)=>{ // posts, a bar and a net behind them
 for(let e of [-w,w])stick(K,d,e,h,.1,WHITE);bar(K,[d,-w],h,[d,w],h,.1,WHITE)
 let g=[[d,-w],[d+to*deep,-w],[d+to*deep,w],[d,w]];for(let i=1;i<4;i++)K.strip(g[i-1],g[i],0,h*.9,.01,C3(0xd6d8d4),22,{kind:'rail'})}
function football(K,L=48,W=31){
 box(K,-L,L,-W,W,.12,CHALK);stroke(K,[0,-W],[0,W],.12,CHALK);arc(K,0,0,9.15,0,2*PI,.12,CHALK)
 for(let s of [-1,1]){for(let [a,b] of [[16.5,20.15],[5.5,9.15]])box(K,s*(L-a),s*L,-b,b,.12,CHALK);goal(K,s*L,s,3.66,2.44,1.8)}}
function hockey(K,L,W){
 box(K,-L,L,-W,W);for(let d of [-L+22.9,0,L-22.9])stroke(K,[d,-W],[d,W])
 for(let s of [-1,1]){let D=14.63,a=s>0?PI:0;stroke(K,[s*(L-D),-1.83],[s*(L-D),1.83]);for(let e of [-1,1]){let b=a-e*s*PI/2;arc(K,s*L,e*1.83,D,Math.min(a,b),Math.max(a,b))}
  goal(K,s*L,s,1.83,2.14,1.2)}}
function tennis(K){
 let L=11.885,W=5.485;box(K,-L,L,-W,W);for(let s of [-1,1]){stroke(K,[-L,s*4.115],[L,s*4.115]);stroke(K,[s*6.4,-4.115],[s*6.4,4.115]);stick(K,0,s*6.3,1.08,.09,0x39434a)}
 stroke(K,[-6.4,0],[6.4,0]);K.strip([0,-6.3],[0,6.3],.06,1,.012,C3(0x39434a),22,{kind:'rail'});bar(K,[0,-6.3],1.02,[0,6.3],1.02,.06,WHITE)}
// a row of courts side by side along d behind a wire fence with a gap to walk in by, on a surface of GROUND
const courts=(K,n,wide,half,surface)=>{let D=n*wide/2;lay(K,surface,rect(-D,D,-half,half));bare(K,-D-1,D+1,-half-1,half+1)
 for(let i=0;i<n;i++)near(K,(i+.5)*wide-D,0,16,()=>tennis(sub(K,(i+.5)*wide-D,0,90)))
 let k={h:2.6,col:0x2f3b34};lines_(K,[[-D,-half,'mesh',k],[-1,-half,'open'],[1,-half,'mesh',k],[D,-half,'mesh',k],[D,half,'mesh',k],[1,half,'open'],[-1,half,'mesh',k],[-D,half,'mesh',k],[-D,-half]])}
// the worn square of a cricket field with one wicket set out, a white rope round the field, and a screen at both ends
function cricket(K,rope,screens=1){
 lay(K,7,rect(-13,13,-9.5,9.5));lay(K,6,rect(-11,11,-1.5,1.5),rect(-10.6,10.6,4.6,7.2));bare(K,-14,14,-11,11)
 near(K,0,0,13,()=>{for(let s of [-1,1]){stroke(K,[s*8.84,-1.8],[s*8.84,1.8],.06);stroke(K,[s*10.06,-1.32],[s*10.06,1.32],.06);for(let e of [-.11,0,.11])stick(K,s*10.06,e,.72,.035,0xd9b77c)}})
 for(let i=0;i<4;i++)near(K,rope*.7*cos((i+.5)*PI/2),rope*.7*sin((i+.5)*PI/2),rope*.8,()=>arc(K,0,0,rope,i*PI/2,(i+1)*PI/2,.14,WHITE))
 if(screens)for(let s of [-1,1]){let d=s*(rope+3);bare(K,d-2,d+2,-5,5);near(K,d,0,6,()=>{let g=K.level(d,0);slab(K,'trim',d,0,g+.4,3.6,.12,7,WHITE,13);for(let o of [-2.8,2.8])slab(K,'trim',d,o,g-.1,.6,1.6,.12,0x6d7274,13);solid(K,[d,-3.5],[d,3.5],.2)})}}
// practice nets: n lanes along d from 0, 0 on, on green mats, open at the end where the batsmen walk in
const cage=(K,n,long=20,wide=3.6)=>{let h=2.9,O=n*wide;bare(K,-1,long+1,-1,O+1);lay(K,9,rect(0,long,0,O));for(let i=0;i<=n;i++)lines_(K,[[0,i*wide,'mesh',{h}],[long,i*wide]]);lines_(K,[[0,0,'mesh',{h}],[0,O]])
 near(K,long/2,O/2,long/2+2,()=>{for(let i=0;i<=4;i++)bar(K,[long*i/4,0],h,[long*i/4,O],h,.05,0x6d7274);for(let i=0;i<n;i++){stroke(K,[1.8,(i+.5)*wide-1.3],[1.8,(i+.5)*wide+1.3],.06);for(let e of [-.11,0,.11])stick(K,1,(i+.5)*wide+e,.72,.035,0xd9b77c)}})}
// a pool in its deck, with lines along its lanes and a block to start from at the end of each
function pool(K,L,W,lanes,deck=4){
 lay(K,2,rect(-L-deck,L+deck,-W-deck,W+deck));lay(K,3,rect(-L-.5,L+.5,-W-.5,W+.5));lay(K,18,rect(-L,L,-W,W));bare(K,-L-deck,L+deck,-W-deck,W+deck);K.basins([[-L,L,-W,W]])
 near(K,0,0,L+3,()=>{for(let i=0;i<lanes;i++){let o=-W+(i+.5)*2*W/lanes;stroke(K,[-L+1.5,o],[L-1.5,o],.22,0x28505f);let g=K.level(-L-.7,o);slab(K,'trim',-L-.7,o,g-.1,.6,.6,.55,WHITE,13);solid(K,[-L-.7,o],[-L-.7,o],.3)}})}

// ---------------------------------------------------------------- houses
const hall={roof:'hip',pitch:.5,over:.5,col:TILE,wall:CREAM,h:6.8,f:2,win:[3,.5,.95,2.35]},low={...hall,h:3.2,f:1},drop=[]
const gone=(...list)=>drop.push(...list) // houses of the map that these stand for, by their first corner
const own=(K,r,floors,paint,draw)=>{let b=[floors,Math.round((r[1]-r[0])*(r[3]-r[2])),K.rect(r).map(q=>K.at(...q)),'',999,'local'];b.paint=paint;b.draw=draw;ROWS.push(b);BARE.push([K,...r])}

{ // the school itself, round two courtyards, with a brick tower over the way in, and the Memorial Hall at its south end
 let S=SCHOOL;gone([8466,5765],[8465,5798],[8512,5682])
 build(S,[{...hall,r:[.9,70.2,-7.8,3.7]},{...hall,r:[12.6,23.4,-3,24]},{...hall,r:[-.2,25.7,18.9,29.6]},{...hall,r:[-3.6,6.9,19,50.9]},{...hall,r:[3,47,47.9,59.9]},{...hall,r:[24.6,28.9,27,49],h:6.4},
  {...hall,r:[28.8,39,17.6,40.3],h:7.6,roof:'gable',pitch:.35,col:GREY,tile:9,win:[3.2,.55,1.2,3]},{...hall,r:[41.9,47.2,31,58],h:6.5},{...hall,r:[42.4,66,30.4,41.4]},{...hall,r:[43,52.1,-1,10.1],h:6.4},
  {r:[11.2,16.6,7.2,12],h:11.6,f:3,roof:'hip',pitch:.7,over:.45,col:TILE,wall:BRICK,brick:1,win:[2.2,.4,1,2.6],front:[['d-',9.6,0x4a3324]],decks:[['d-',8.3,10.9,4.2,.9,'bars',WHITE],['d-',8.3,10.9,8,.9,'bars',WHITE]]}])
 build(S,[{...hall,r:[63.6,92.6,35.2,60.8],h:7.4,roof:'gable',pitch:.3,col:GREY,tile:9,on:[[68,88,37.5,46.5,'solar']]}])
 build(S,[{...hall,r:[69.7,87.4,-8,33.8],h:9.6,f:2,roof:'gable',pitch:.42,col:GREY,tile:9,win:[3.6,.5,1.1,3.6],on:[[80,86,-4,29,'solar']]},{...low,r:[87,93.6,-5.3,10],roof:'flat',rim:.35,front:[['d+',2.4,0x4a3324]]}])
 lay(S,3,rect(43,69,10.4,30),rect(7,24.4,29.8,47.6),rect(24,41.6,4,17.4));lay(S,4,rect(1,12.4,4,18.6)) // the yards, and tar before the way in
 // Canigou house on the other side of the drive
 build(S,[{...hall,r:[-37,-28.4,-69.4,-34.2]},{...hall,r:[-36.6,13,-69,-60.2]},{...hall,r:[-36.6,-17.5,-51.2,-33.4]},{...hall,r:[-18,-1.7,-45.9,-34.1],h:6.5},{...hall,r:[-9,12,-51.2,-44.4],h:6.5},{...hall,r:[4,12.8,-67,-44.6]}])
}
{ // round the rugby field: the Mears Center, the low classrooms beside it, the pavilions and Mason House
 let K=RUGBY;gone([8427,5793],[8426,5881],[8462,5951],[8459,5912],[8604,5832],[8609,5873],[8652,5873],[8588,5908],[8637,5927],[8554,5959],[8450,5883],[8554,5655],[8554,5693],[8482,5825],[8522,6065],[8774,6099])
 build(K,[{...hall,r:[-120.3,-82.9,-42,-23.6]}]);build(K,[{...low,r:[-56.5,-46.4,-102.6,-67.2]},{...low,r:[-50,-33,-99.7,-89.8]}])
 build(K,[{...low,r:[-78.6,-68.6,18.2,38.2],col:GREY,tile:9,roof:'gable',pitch:.4}]);build(K,[{...low,r:[-69,-62.4,-12,2],h:2.7}])
 build(K,[{...hall,r:[89.8,113.5,-148.2,-125.4]},{...low,r:[112,123,-133.2,-127.4]},{...hall,r:[92,129.8,-121.4,-110.6]},{...low,r:[102,109.6,-126.5,-120.5]}]);build(K,[{...low,r:[113.4,131,-173.2,-161.6]}])
 // the cricket pavilion of 1942, looking over the oval, with a veranda along its front and a clock in the gable
 let C=frame(...K.at(-68.4,54.2),K.deg+50);build(C,[{...low,r:[-13.4,0,-13.2,0],h:3.8,col:TILE,front:[['d+',-6.6,0x2a3d2e]]},{r:[0,2.8,-13.2,0],h:2.9,roof:'lean',to:['d-'],pitch:.12,post:1,col:TILE}])
 near(C,3.6,-6.6,8,()=>{for(let i=0;i<3;i++)slab(C,'trim',3.1+i*.5,-6.6,C.level(4,-6.6)-.4,.9-i*.2,.5,12,0xb9b2a5,8)})
 // the academy with its indoor nets: a long grey roof with strips of glass
 build(K,[{...hall,r:[51.2,66.5,68.8,103.8],h:7,run:'o',roof:'gable',pitch:.28,col:GREY,tile:9,wall:0xdedbd2,win:[4,.5,1,2.4],on:[72,79,86,93].flatMap(o=>[[53,57,o,o+2.2,'glass'],[60.5,64.5,o,o+2.2,'glass']]),front:[['d-',86,0x1d2f5c]]}])
 // the pavilion at the end of the oval, and the one with the green roof between the lower fields
 let B=frame(...K.at(-82.2,174.7),K.deg-43.2);build(B,[{...low,r:[0,17.4,0,12.2],h:2.9,col:TILE,front:[['o-',9,0x2a3d2e]]}])
 let D=frame(...CLUB.at(96.1,-197),CLUB.deg+160.8);build(D,[{...low,r:[0,17,0,9.4],h:3,roof:'gable',pitch:.45,col:0x5d7a5a,tile:9,front:[['o-',8,0x2a3d2e]]}])
}
{ // the grandstand: rows of seats under a long dark roof, open to the field
 let K=sub(RUGBY,0,0,90),d0=-42.2,o0=-27,o1=24.2,n=8,rise=.42,deep=.95,mid=(o0+o1)/2,l=o1-o0
 own(K,[-51.8,d0,o0,o1],2,0xb9b6ad,()=>{
  let g=K.level(d0,mid),low=Math.min(...[[d0,o0],[d0,o1],[-51.8,o0],[-51.8,o1]].map(q=>K.level(...q)))-.5,top=g+.25+n*rise,roof=top+3.4
  for(let i=0;i<n;i++){let d=d0-(i+.5)*deep,y=g+.25+(i+1)*rise;slab(K,'shell',d,mid,low,y-low,.96,l,0xb9b6ad);slab(K,'trim',d-.2,mid,y,.42,.4,l-1.6,i%2?0x7d5b3c:0x8a6644,13)}
  slab(K,'shell',-50.85,mid,low,roof-low,1.9,l,CREAM);slab(K,'shell',-46.6,mid,roof,.24,11.6,l+1.4,DARK,9);slab(K,'trim',-40.8,mid,roof-.42,.5,.14,l+1.4,WHITE,13)
  for(let i=0;i<=8;i++){let o=o0+.3+(l-.6)*i/8;slab(K,'trim',-46.2,o,roof-.34,.34,10.6,.18,WHITE,13);slab(K,'trim',-44.4,o,g+1,roof-g-1.2,.2,.2,WHITE,13)}
  for(let o of [o0+.1,o1-.1])for(let i=1;i<n;i++)slab(K,'trim',d0-(i+.5)*deep,o,g+.25+(i+1)*rise,1.1,.96,.12,CREAM)})
}

// ---------------------------------------------------------------- fields, courts and pools of the school
near(RUGBY,0,0,58,()=>rugby(RUGBY,46.4,31.4));bare(RUGBY,-58,58,-36,33.5);for(let d of [-14,0,14])bench(RUGBY,d,-35)
{let K=frame(8542.6,5968.2,120.6);cricket(K,54);bare(K,-50,50,-50,50);cage(frame(8513.6,6042.6,21),4,20)}
near(FIELDS,-75,-47,58,()=>rugby(sub(FIELDS,-75,-47),47,32));bare(FIELDS,-140,-10,-86,-6);near(FIELDS,-42,46,58,()=>football(sub(FIELDS,-42,46)));bare(FIELDS,-120,38,9,84)
near(FIELDS,20,166,58,()=>rugby(sub(FIELDS,20,166),46,32));bare(FIELDS,-40,80,126,206)
courts(frame(8702.3,5971.7,33.6),4,18.2,18.2,9);courts(frame(8660.7,5953.2,33.6),1,17.2,17.6,9);cage(sub(frame(8702.3,5971.7,33.6),14,19.8),3,20)
{ // the long house by the pool, the swimming pool with eight lanes, and a smaller one beyond the changing rooms
 let H=frame(...RUGBY.at(101,-1.6),-56.04);build(H,[{...low,r:[-37.4,0,0,7.2],h:3.4,front:[['o+',-28,0x1d2f5c],['o+',-9,0x1d2f5c]]}])
 pool(frame(8613.6,5848.6,-54.8),16.2,12.5,8,3.6);let P=frame(8629.2,5896.4,-54.4);pool(P,12.5,8,0,2.6)
 let R=frame(...RUGBY.at(86.1,46.6),RUGBY.deg+59.4);build(R,[{...low,r:[-22.8,0,0,7],h:3}]);let L=frame(...RUGBY.at(125.1,65.2),RUGBY.deg+60);build(L,[{...low,r:[-26,-12,.2,9.6],h:3},{...low,r:[-12.6,0,-.2,4],h:3}])
 let E=frame(...RUGBY.at(80.4,112.3),RUGBY.deg-30.6);build(E,[{...low,r:[0,38,-8.6,-1],h:3,roof:'gable',pitch:.4}])
}

// ---------------------------------------------------------------- the Western Province Cricket Club
{
 let W=CLUB,C={roof:'gable',run:'d',pitch:.3,over:.8,col:0x5f666b,tile:9,wall:WHITE,h:6.6,f:2,win:[3.4,.7,.5,2.5]};gone([8950,6373],[9094,6371],[8975.1,6470.4])
 build(W,[{...C,r:[31.4,61,126.8,147.4],on:[[36,57,129,135,'solar']],decks:[['o-',32,59,3.3,2.6,'glass']]},{...C,r:[60.2,90,122.3,149],on:[[64,86,124.5,133,'solar']]},{...C,r:[60.4,71.9,116.6,125],run:'o'},{...C,r:[89.9,105.8,115.8,147],run:'o',h:7.4},
  {...C,r:[105.6,134.6,125.2,145.4],on:[[109,131,127.4,133.5,'solar']],decks:[['o-',107,133,3.3,2.6,'glass']]},{r:[72.4,89.6,117.6,122.4],h:3.2,roof:'flat',rim:0,post:1,col:WHITE}])
 lay(W,3,rect(31,59.8,121,126.6),rect(72,89.8,112,122.2),rect(106,134,119,125))
 for(let d of [38,46,54,111,119,127])bench(W,d,122)
 cricket(frame(8908.8,6315.8,118),54);bare(frame(8908.8,6315.8,0),-46,46,-46,46);cricket(frame(8808.8,6429,118),42,0);bare(frame(8808.8,6429,0),-30,34,-34,36)
 // a dark green pitch behind the clubhouse and a lighter one with a blue edge
 let A=frame(9004,6402.7,-40.9),B=frame(8922.5,6480,-40.9);lay(A,17,rect(-44,44,-27.4,27.4));near(A,0,0,50,()=>hockey(A,42.4,25.2));bare(A,-46,46,-29,29)
 lay(B,10,rect(-44,44,-28.4,28.4));lay(B,16,rect(-41.4,41.4,-25.6,25.6));near(B,0,0,50,()=>hockey(B,40.6,24.8));bare(B,-46,46,-30,30)
 let k={h:2.4,col:0x2f3b34};lines_(B,[[-44.6,-29,'mesh',k],[-2,-29,'open'],[2,-29,'mesh',k],[44.6,-29,'mesh',k],[44.6,29,'mesh',k],[-44.6,29,'mesh',k],[-44.6,-29]])
 pool(frame(8983.7,6330.4,-41),4.6,2.7,0,1.8)
 courts(frame(8993,6254.2,16.6),3,18,17.6,9);courts(frame(9030.8,6219.8,16.6),3,18,17.6,9);courts(frame(8719.2,6502.8,39.1),3,20.8,16,15)
 for(let [x,z,deg,n] of [[9033.6,6249,106.6,2],[9025.8,6270.6,106.6,2],[8992.6,6291.8,106.6,2],[9009.4,6286.6,106.6,2]])cage(frame(x,z,deg),n,18,4) // the nets by the tennis courts
 // the bowling club: a white house and four greens, each in its ditch, with a hedge round them
 let G=frame(9094.1,6371.3,-41.8);build(G,[{...low,r:[-22.6,0,-38.6,-.2],run:'o',h:3.6,wall:WHITE,col:0x7a8287,tile:9,pitch:.35,front:[['d+',-18,0x2f4a44]],win:[3,.6,.8,2.4]},{r:[0,3,-36,-3],h:2.8,roof:'lean',to:['d-'],pitch:.1,post:1,col:WHITE}])
 bare(G,6,94,-40,47)
 for(let d of [10,52])for(let o of [-36,6]){lay(G,14,rect(d-.6,d+37.6,o-.6,o+37.6));lay(G,12,rect(d,d+37,o,o+37));for(let i of [9,28])bench(G,d+i,o<0?o-1.6:o+38.6)
  near(G,d+18.5,o+18.5,20,()=>{for(let i=1;i<7;i++)for(let e of [.3,36.7]){let [x,z]=G.at(d+e,o+i*5.3),g=gnd(x,z);slab(G,'trim',d+e,o+i*5.3,g,.3,.05,.3,WHITE,13)}})}
}

// ================================================================ into the squares
// garden walls, beds and sheds that the street rows of city/homes.js have along Canigou Avenue on the ground of the school
const school=(x,z)=>inside(CITY.sites.find(s=>s[1]==="Rondebosch Boys' High School")[4],x,z)||CITY.siteFence(x,z,1.9)
;(CITY.local=CITY.local||[]).unshift((area,i,j,data)=>{if(area==='south'&&i===16&&j===11)for(let b of data.homes||[]){
 let K=CITY.kit(b.O,b.U,{sparse:1}),mine=(d,o)=>school(...K.at(d,o)),box=r=>mine((r[0]+r[1])/2,(r[2]+r[3])/2)
 for(let l of b.lines||[])for(let k=0;k<l.length-1;k++)if(mine((l[k][0]+l[k+1][0])/2,(l[k][1]+l[k+1][1])/2))l[k]=[l[k][0],l[k][1],'open']
 for(let k of ['beds','paved','pools'])if(b[k])b[k]=b[k].filter(r=>!box(r))
 if(b.poles)b.poles=b.poles.map(p=>hypot(p[0]-8446.2,p[1]-5675.4)<1?[p[0]+b.U[0]*5,p[1]+b.U[1]*5,...p.slice(2)]:p) // one stood in the gateway
 if(b.houses)b.houses=b.houses.filter(h=>{let [d0,d1,o0,o1]=h.wings[0].r;return !school(...CITY.kit(h.O,h.U,{sparse:1}).at((d0+d1)/2,(o0+o1)/2))})}})
// Two scenes share the squares from x 8500 on. The one of the east brings everything, the one of the south only makes room
const SQUARES=new Set(['16_11','17_11','17_12','18_12','17_13'])
CITY.local.push((area,i,j,data)=>{
 if(!data.B||!SQUARES.has(i+'_'+j)||(area!=='south'&&area!=='east')||data.boys)return;data.boys=true
 data.B=data.B.filter(b=>!drop.some(([x,z])=>hypot(b[2][0][0]-x,b[2][0][1]-z)<1.6))
 for(let k of ['walls','trees','cars','lamps','things'])if(data[k])data[k]=data[k].filter(([x,z])=>free(x,z,k==='trees'?1:0))
 if(area==='south'&&i>16)CITY.carve(data.ground,[i*500,j*500,i*500+500,j*500+500],LAID.map(([,p])=>[null,p]))
 else deliver(data,i*500,j*500)})
}
