'use strict' // keeps the names of the functions below out of the game's own
// Cedar House Prep School, on the corner of Wetton Road and Bathurst Road in Wynberg: the dark old house along Wetton Road,
// the two new blocks that frame the lawn behind it, the brick gate on Bathurst Road, the field, and the two houses between
// the school and Penrith Road. Laid out from aerial pictures; colours, windows, fences and signs were read by eye off
// Street View (September and October 2026). None of the pictures are in the game. Estimated: heights, and all walls that face the lawn.
// Built with city/place-kit.js. P measures from the corner: d along Wetton Road to the east, o away from the field (so the plot has o below 0).
{
const M=CITY.mason,WHITE=0xefece4,NAVY=0x40434a,CHAR=0x37393d,REDBRICK=0xa85240,COPING=0x8b8a80,TILE=0x6f6459,STEEL=0x4d5662,TERRA=0xc06a48,DARK=0x24282b,CLOTH=0x33383b,TAN=0xb39e84,IVORY=0xe4dcc8
const {frame,MAP,BARE,WOODS,EVERGREEN,OAK,OLD,GLOSSY,big,datePalm,cordyline,yucca,clump,rect,lay,path,near,lines_,build,bare,stroke,slab,stick,post,solid,wallAt,sash,umbrella,table,tuft,CARS,inside,middle,free,deliver}=CITY.placeKit()
const P=frame(8115,9583,.9)
const patch=(surface,p)=>{let q=p.map(v=>P.at(...v));for(let t of T.ShapeUtils.triangulateShape(q.map(v=>new T.Vector2(...v)),[]))lay(MAP,surface,t.map(i=>q[i]))}
const WEST=[[6.7,-8.2],[8.6,-18],[11.2,-28],[13.2,-35],[15.6,-41.6],[16.6,-45.4],[20.2,-59.6],[21.6,-65.6]]
const SCHOOL=[[9.4,-5.6],[58.2,-5.6],[58.2,-36.6],[61.8,-36.6],[61.8,-65.6],...[...WEST].reverse()],HOMES=[[58.2,-5.6],[90.4,-5.4],[96.4,-9],[96.6,-36],[58.2,-36.6]]

// ---------------------------------------------------------------- what lies on the ground
patch(7,SCHOOL)
patch(4,[[21.4,-65.5],[61.7,-65.5],[61.7,-43],[55.8,-43],[55.8,-50.4],[57.6,-50.4],[57.6,-59.8],[20.2,-59.8]]) // the drive along the back, with the small court
lay(P,4,rect(18.6,20.4,-65.4,-60.2))
patch(27,[[24,-52.6],[31,-55],[36,-53],[35,-48.4],[30,-46.6],[25,-48.6]]);patch(27,[[38,-51.6],[43,-52.6],[46.6,-50.6],[44,-46.8],[39,-47.4]]) // worn in front of the goals
patch(4,[[13.2,-44.6],[19.2,-44.4],[19.2,-41.2],[13.2,-40.8]]) // the way in from Bathurst Road
lay(P,2,rect(19.2,31,-44.4,-24.6));lay(P,13,rect(46.4,57.4,-41.4,-24.4));lay(P,13,rect(31,46.4,-26.4,-24.6))
lay(P,3,rect(49,58.1,-24.4,-5.7));lay(P,13,rect(33.6,49,-8.8,-7.2));lay(P,27,rect(33.6,48.6,-7.2,-5.8))
lay(P,3,rect(58.3,67,-36,-5.7),rect(67,81.4,-36,-24),rect(72.6,74.6,-10,-5.7));lay(P,13,rect(81.7,90.4,-27,-5.6),rect(90.4,96.2,-35.6,-9.4))

// ---------------------------------------------------------------- the old house, dark, with a white band under its windows
const OPEN=[2.6,.52,.9,2.1]
const plaster=(p,n,w,y,h=.12)=>M.box_('trim',wallAt(P,p,n),0,-.04,y,w,h,.06,0xe6e6e2,13)
build(P,[
 {r:[27,49,-21,-9],h:3,f:1,roof:'hip',pitch:.62,col:TILE,wall:NAVY,win:0,over:.6},
 {r:[27,48.6,-25.3,-21],h:3.1,f:1,roof:'flat',rim:.12,col:0xe9e9e6,wall:NAVY,cap:WHITE,win:OPEN,doors:[['o-',34,1.8,2.2,0x3a4a52,6],['o-',43,1.8,2.2,0x3a4a52,6]]},
 {r:[18,27,-24.4,-12.6],h:3.1,f:1,roof:'flat',rim:.2,col:STEEL,wall:CHAR,cap:0x9ba0a2,win:[2.3,.7,.6,2.3]},
],y=>{
 for(let [d,w] of [[29.6,1.3],[34.2,1.9],[38.4,1.2],[43,2],[47.2,1.1]])sash(P,[d,-8.98],[0,1],1.05,w,1.15,{nx:Math.round(w/.6),ny:2});plaster([38,-8.98],[0,1],21.8,.82)
 for(let [o,w] of [[-12,1.2],[-17,1.4]])sash(P,[49.02,o],[1,0],1.05,w,1.15,{nx:2,ny:2})
 let g=wallAt(P,[36.4,-8.98],[0,1]);M.box_('trim',g,0,-.2,1.3,.85,.65,.36,0xd6d7d3,13) // an air conditioner
 for(let d of [35,39.6]){let q=wallAt(P,[d,-11.4],[0,1]);M.box_('trim',q,0,0,4.38,1.05,.14,1.1,0xc9d2d8,13)} // skylights
 slab(P,'trim',22.4,-11.5,y+2.9,.16,9.4,2.4,0x9ba0a2,13);for(let d of [18.2,21.2,24.2,26.8])post(P,d,-10.5,y+2.9,.16,CHAR) // the covered walk towards the corner
})
build(P,[{r:[49,51.8,-16,-9.4],h:2.6,post:1,roof:'flat',col:CLOTH}]);build(P,[{r:[50.6,58,-20.6,-15.8],h:2.7,post:1,roof:'flat',col:0xe6e6e2}])
build(P,[{r:[52.6,57,-15,-9.4],h:2.6,f:1,roof:'flat',rim:.1,wall:CHAR,col:0xc9ccca,win:0,doors:[['o+',54.8,1.6,2.1,0x5c6468,7]]}])

// ---------------------------------------------------------------- the two new blocks, brick outside, with a covered walk towards the lawn
const NEW={h:3.5,f:1,roof:'flat',rim:.25,wall:REDBRICK,brick:1,col:STEEL,cap:COPING}
build(P,[{...NEW,r:[16.8,26.6,-41.2,-27.6],win:0},{...NEW,r:[18.2,26.6,-27.6,-24.4],h:3,win:0}],y=>{
 // panels of bricks with gaps between them, along Bathurst Road
 for(let o of [-39.6,-36.9,-34.2,-31.5,-29]){let g=wallAt(P,[16.78,o],[-1,0]);for(let r=0;r<11;r++)for(let c=0;c<4;c++)if((r+c)%2)M.box_('trim',g,(c-1.5)*.21,-.01,.95+r*.145,.13,.1,.04,0x2a1b18,13)}
 for(let o=-39.4;o<-28;o+=3.6){let g=wallAt(P,[26.62,o],[1,0]);M.opening(...g.at(0,-.01),.05,2.6,2.6,g.uz,-g.ux,0x30353a,{round:false,nx:3,ny:2,nxw:3,nyw:2,rim:.1})}
 for(let [d,o,n] of [[20.6,-24.36,[0,1]]])plaster([d,o],n,3,2.7,.1)
 slab(P,'trim',28.8,-33,y+3,.2,4.4,16.4,STEEL,13);for(let o=-40.8;o<-25;o+=3.9)post(P,30.7,o,y+3,.14,DARK)
})
build(P,[{...NEW,r:[49,56.8,-39.8,-26.6],win:[2.8,.45,1.1,2.3]},{...NEW,r:[52,56.8,-26.6,-20.8],h:3,win:[2.4,.4,1.1,2.1]}],y=>{
 for(let o=-38;o<-27;o+=3.6){let g=wallAt(P,[48.98,o],[-1,0]);M.opening(...g.at(0,-.01),.05,2.6,2.6,g.uz,-g.ux,0x30353a,{round:false,nxw:3,nyw:2,rim:.1})}
 slab(P,'trim',47.8,-32.6,y+3,.2,2.4,15.6,STEEL,13);for(let o=-40;o<-25;o+=3.7)post(P,46.8,o,y+3,.14,DARK)
})
// the gate of brick on Bathurst Road, with an arch and the name in the ironwork
const PORCH={h:2.9,t:.35,brick:1,col:REDBRICK,cap:COPING}
lines_(P,[[19,-44.4,'wall',PORCH],[31,-44.4,'gate',{h:2,type:17,col:DARK,post:DARK}],[31,-42.6,'wall',{...PORCH,h:1.2}],[31,-41.3,'wall',{...PORCH,h:1.2}],[26.6,-41.3]],[[19,-44.4,'wall',PORCH],[19,-43.7,'open'],[19,-41.9,'wall',PORCH],[19,-41.2]])
near(P,19,-42.8,3,()=>{let g=P.level(19,-42.8);slab(P,'trim',19,-42.8,g+2.35,.55,.35,1.9,REDBRICK,8);slab(P,'trim',19,-42.8,g+2.88,.1,.45,2,COPING,13)
 for(let s of [-1,1])for(let i=0;i<3;i++)slab(P,'trim',19,-42.8+s*(.86-i*.14),g+1.95+i*.13,.42-i*.13,.33,.14,REDBRICK,8)
 M.level(g);for(let s of [-1,1]){let q=wallAt(P,[19.9,-42.8+s*.88],[0,-s]);for(let i=0;i<7;i++)M.box_('trim',q,-.75+i*.25,0,.1,.03,1.9,.03,DARK,13);for(let h of [.1,1,2])M.box_('trim',q,0,0,h,1.6,.05,.04,DARK,13);solid(P,[19.2,-42.8+s*.88],[20.6,-42.8+s*.88],.05)} // both leaves stand open
 M.box_('trim',wallAt(P,[18.8,-42.8],[-1,0]),0,-.01,2.38,1.7,.34,.04,DARK,13);M.words('CEDAR HOUSE',wallAt(P,[18.76,-42.8],[-1,0]),0,2.55,1.5,.22,'#e8e6de')})
near(P,16.3,-40.4,2,()=>{let [x,z]=P.at(16,-40.5);M.level(gnd(x,z));M.turned('trim',x,z,[[.3,-.1],[.42,.5],[.38,.52]],8,0xb9ac94);tuft(x,1,z,1,0x9fb668);furniture.push([x,z,x,z,.4,false])})

// ---------------------------------------------------------------- fences, gates and signs
const MESH={h:2,col:DARK,post:DARK,piers:2.6},FOOT={...MESH,h:2.2},SCREEN={h:2.1,col:CLOTH,post:DARK,rail:.05,piers:2.6}
lines_(P,[[9.4,-5.6,'panel',SCREEN],[31.4,-5.6,'mesh',FOOT],[52.4,-5.6,'gate',{h:2.1,type:17,col:DARK,post:DARK}],[55.4,-5.6,'mesh',FOOT],[58.2,-5.6,'panel',SCREEN],[58.2,-36.6,'panel',SCREEN],[61.8,-36.6,'panel',{...SCREEN,h:1.8}],[61.8,-65.6,'wall',{h:1.9,col:WHITE,cap:WHITE}],[21.6,-65.6,'gate',{h:2,type:17,col:DARK,post:DARK}],[20.2,-59.8,'mesh',MESH],[16.4,-44.7,'open'],[15.4,-41,'mesh',MESH],[13.2,-35,'mesh',MESH],[11.2,-28,'mesh',MESH],[8.6,-18,'mesh',MESH],[6.7,-8.2,'mesh',MESH],[9.4,-5.6]])
lines_(P,[[31.4,-5.35,'wall',{h:.42,t:.25,col:0x9b978c,cap:0xa9a59a}],[52.2,-5.35]])
lines_(P,[[21.9,-59.6,'mesh',{h:2.5,col:0x7d858a,post:0x7d858a,piers:3.4}],[18.8,-46,'mesh',{h:2.5,col:0x7d858a,post:0x7d858a,piers:3.4}],[19,-44.4]]) // the higher net behind the bed
for(let i=0;i<9;i++)near(P,20.6-i*.35,-58+i*1.45,2,()=>{let [x,z]=P.at(20.2-i*.38,-58+i*1.45);tuft(x,.18,z,.7,i%2?0x8fae66:0xa4c07a)})
near(P,49.6,-5.45,2,()=>{let g=P.level(49.6,-5);slab(P,'trim',49.4,-5.53,g+1,.75,.9,.05,0x4b4693,13);M.level(g);M.words('CEDAR HOUSE',wallAt(P,[49.4,-5.48],[0,1]),0,1.55,.75,.12,'#ffffff');M.words('27',wallAt(P,[49.4,-5.48],[0,1]),0,1.28,.34,.3,'#ffffff')})
{ // the board on two posts towards Bathurst Road
 let a=P.at(11.4,-29.9),b=P.at(12.1,-32.4),K=frame((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[1]-a[1],b[0]-a[0])*180/PI+180)
 near(K,0,0,4,()=>{for(let s of [-1.25,1.25])stick(K,s,-.1,3,.11,0x5d6f80);let g=wallAt(K,[0,0],[0,1]);M.level(K.level(0,0));M.box_('trim',g,0,-.03,2.35,2.4,.6,.06,0xf3efe0,13);M.words('CEDAR HOUSE',wallAt(K,[-.25,.04],[0,1]),0,2.72,1.5,.24,'#3f6f9a');M.words('preparatory school',wallAt(K,[-.25,.04],[0,1]),0,2.49,1.3,.14,'#c08a3a');M.box_('trim',wallAt(K,[.92,.03],[0,1]),0,-.01,2.4,.44,.5,.05,CHAR,13)})}
for(let i=0;i<5;i++)near(P,41.6+i*1.7,-7,2,()=>{let [x,z]=P.at(41.6+i*1.7,-7);M.level(gnd(x,z));M.turned('trim',x,z,[[.28,-.1],[.42,.6],[.36,.62]],4,0xc2b49a);shape(shrub,new T.Color(0xa9bf78).multiplyScalar(1.3),x,.72,z,.6,.4,.6,0,i);furniture.push([x,z,x,z,.35,false])}) // tubs of concrete

// ---------------------------------------------------------------- the lawn, the field and the drive
for(let [d,o] of [[43.4,-39],[38.8,-34.5],[35.2,-30.2]]){table(P,d,o,0x75797b);umbrella(P,d+.1,o,1.75,0xf4f3ee,2.4)}table(P,35.7,-40,0x75797b);table(P,42.5,-28.7,0x75797b)
near(P,24,-53,4,()=>{for(let o of [-55,-51])stick(P,22.8,o,2,.08,0xf0efe9);slab(P,'trim',22.8,-53,P.level(22.8,-53)+1.94,.08,.08,4,0xf0efe9,13)})
near(P,58.6,-46.6,5,()=>{let Y=0xd9b53c;for(let l of [[56.1,-49.8,61.2,-49.8],[56.1,-43.4,61.2,-43.4],[56.1,-49.8,56.1,-43.4],[61.2,-49.8,61.2,-43.4],[56.1,-46.6,61.2,-46.6]])stroke(P,[l[0],l[1]],[l[2],l[3]],.08,Y)})
const car=(d,o,a)=>CARS.push([...P.at(d,o),a]);car(27.4,-63.4,PI/2);car(59.6,-54,0)

// ---------------------------------------------------------------- the two houses next door
build(P,[{r:[67.2,80.4,-20.4,-10.2],h:3.1,f:1,roof:'hip',pitch:.6,col:TERRA,wall:WHITE,win:0,over:.6,doors:[['o+',73.6,1.2,2.2,0x3a2c26,7]]},{r:[67.4,80,-24,-20.4],h:2.8,f:1,roof:'lean',to:['o-'],pitch:.12,tile:12,col:0x8fae84,wall:WHITE,win:OPEN},
 {r:[58.7,67.2,-23,-11.4],h:2.9,f:1,roof:'flat',rim:.15,wall:WHITE,col:0xc7644a,win:0,doors:[['o+',65.6,1.6,2.2,0x3b4046,17],['o-',62,1.4,2.1,0x5c4a3c,7]]}],y=>{
 for(let [d,w] of [[69.8,1.9],[77.6,2]])sash(P,[d,-10.18],[0,1],.85,w,1.45,{nx:3,ny:3});for(let d of [67.3,72.4,74.8,80.2])for(let i=0;i<5;i++)M.box_('trim',wallAt(P,[d,-10.18],[0,1]),0,-.03,.1+i*.6,i%2?.34:.5,.3,.06,0x7a5c50,13)
 sash(P,[80.42,-15],[1,0],.9,1.4,1.3,{nx:3,ny:2})},[[70.4,-13,6.6,WHITE,.8,.8]])
build(P,[{r:[58.8,65.6,-10.6,-6.4],h:2.4,post:1,roof:'flat',col:0xc4594a}]);build(P,[{r:[70,80.6,-35.6,-31.4],h:2.5,f:1,roof:'flat',rim:.05,wall:WHITE,col:0x8fae84,win:0,doors:[['o+',75,2.4,2.1,0x6c7468,12]]}])
build(P,[{r:[82.4,93.4,-27,-12],h:3,f:1,roof:'gable',run:'o',pitch:.42,col:0x777b7e,wall:WHITE,barge:0xa8463a,win:OPEN},{r:[82.4,86.6,-12,-7.2],h:2.8,f:1,roof:'lean',to:['o+'],pitch:.3,col:0x777b7e,wall:WHITE,win:OPEN},{r:[83.6,96,-35.4,-29.4],h:2.7,f:1,roof:'flat',rim:.1,wall:WHITE,col:0xe6e6e2,win:0}])
const HOME={h:1.7,foot:.75,wall:TAN,col:IVORY,piers:3,pier:TAN}
lines_(P,[[58.5,-5.6,'gate',{h:1.7,type:17,col:IVORY,pier:TAN}],[66.6,-5.6,'bars',HOME],[73,-5.6,'gate',{h:1.7,type:17,col:IVORY,pier:TAN}],[74.2,-5.6,'bars',HOME],[81.6,-5.6,'wall',{h:1.8,col:0xa08a70,cap:TAN}],[81.6,-36.2,'wall',{h:1.9,col:0xc9c2b2,cap:WHITE}],[58.2,-36.6]])
lines_(P,[[81.6,-5.6,'wall',{h:1.7,col:WHITE,cap:WHITE}],[90.4,-5.4,'wall',{h:1.7,col:WHITE,cap:WHITE}],[96.4,-9,'gate',{h:1.8,type:17,col:DARK,pier:WHITE}],[96.4,-12.6,'wall',{h:1.9,col:WHITE,cap:WHITE}],[96.6,-36,'wall',{h:1.9,col:WHITE,cap:WHITE}],[81.6,-36.2]])
for(let [d,o] of [[69,-7.4],[71.4,-7.6],[76,-7.2],[78.4,-7.6],[80,-7.2]])near(P,d,o,2,()=>clump(...P.at(d,o),.5,1.4,1.2,0xa9c47a))

// ---------------------------------------------------------------- trees
const T_=(d,o,h,w,look)=>big(...P.at(d,o),h,w,look),CONIFER={low:.3,leaf:[0x6f8a62,0x5f7a54,0x7a9468],bark:0x5d5044,limbs:7,thick:.8,round:.75}
T_(28,-7.2,11.5,13,CONIFER);T_(12.6,-10.4,12,13,GLOSSY);T_(14.4,-19.6,8,7,EVERGREEN);T_(50.6,-63,12,19,OLD);T_(66,-62,10,11,EVERGREEN);T_(66.4,-52,10,11,OAK);T_(83,-42,13,19,OLD);T_(63.4,-30.4,6.5,7,EVERGREEN)
datePalm(...P.at(16.2,-16.4),9.5,.4)
{let [x,z]=P.at(14.4,-27.4);yucca(x,z,[[0,0,2.9,1.1],[.6,.5,1.7,.9]]);let [u,v]=P.at(13.4,-24.6);near(MAP,u,v,2,()=>clump(u,v,.7,2.2,1.6,0xa3b878))}
near(P,38.6,-6.5,2,()=>{let [x,z]=P.at(37.6,-6.6);clump(x,z,1.5,1.9,2.2,0xd2d873)})

// ================================================================ into the square
const RIM=[SCHOOL,HOMES].map(l=>l.map(p=>P.at(...p))),ours=(x,z)=>RIM.some(r=>inside(r,x,z)),edge=(x,z)=>{let [d,o]=P.back(x,z);return o>-67&&o<-4.6&&d<97.6&&(ours(x,z)||RIM.some(r=>r.some((p,i)=>{let q=r[(i+1)%r.length],l=(q[0]-p[0])**2+(q[1]-p[1])**2,t=Math.max(0,Math.min(1,((x-p[0])*(q[0]-p[0])+(z-p[1])*(q[1]-p[1]))/l));return hypot(x-p[0]-t*(q[0]-p[0]),z-p[1]-t*(q[1]-p[1]))<1.6})))}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='kenilworth'||i!==16||j!==19&&j!==18||data.cedarPrep)return;data.cedarPrep=true
 data.B=data.B.filter(b=>!ours(...middle(b[2])))
 for(let k of ['trees','cars','things'])if(data[k])data[k]=data[k].filter(([x,z])=>!ours(x,z)&&free(x,z,1))
 data.walls=(data.walls||[]).filter(([x,z])=>!edge(x,z));if(data.woods)data.woods=data.woods.filter(([x,z])=>!ours(x,z))
 deliver(data,8000,j*500)})
}
