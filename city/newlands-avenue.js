'use strict' // keeps the names of the functions below out of the game's own
// The school and sports grounds along Newlands Avenue: SACS (the South African College Schools, high school and junior school)
// and the Imhoff Sports Complex, also known as the Westerford Sports Grounds. Set out from aerial pictures and Street View by
// eye; outlines of the pitches from OpenStreetMap. Heights are estimates, and none of the pictures are in the game.
// The land under the pitches is levelled in city/newlands-ground.js. Uses CITY.kit (city/plots.js), CITY.mason (city/landmarks.js)
// and CITY.carve (city/spencer-road.js). Applied when a square arrives.
{
const M=CITY.mason,WHITE=0xf4f2eb,SLATE=0x54575b,STONE=0x958a76,TILE=0x9a5a40,LINE=0xf0f0ea
// a place to measure from: d runs along the direction, o to the right of it
const frame=(x,z,deg)=>{let a=deg*PI/180;return Object.assign(CITY.kit([x,z],[Math.cos(a),Math.sin(a)],{sparse:1}),{deg})}
const sub=(K,d,o,turn=0)=>frame(...K.at(d,o),K.deg+turn)
const ASTRO=frame(6627,5943,-30),FIELD=frame(6568,5823,-50),SCHOOL=frame(6790,6100,24.35),MAP=frame(0,0,0)
const AVENUE=[[6544.7,6043],[6569,6027.4],[6600.5,6009.2],[6661.4,5973.3],[6701.9,5947.1],[6725.5,5932.2],[6739.5,5921.5],[6748,5914],[6768.2,5895.1],[6787.1,5876.7]]
const between=(line,x0,x1)=>{let at=x=>{let i=line.findIndex((q,k)=>k&&q[0]>=x),[a,b]=line[i-1],[c,d]=line[i];return [x,b+(d-b)*(x-a)/(c-a)]};return [at(x0),...line.filter(q=>q[0]>x0&&q[0]<x1),at(x1)]}

// ---------------------------------------------------------------- what the squares get
const LAID=[],ROWS=[],PARTS=[],CARS=[],PLANTED=[],EMPTY=[],BARE=[],NOWALL=[]
const rect=(d0,d1,o0,o1)=>[[d0,o0],[d1,o0],[d1,o1],[d0,o1]]
const lay=(K,surface,...shapes)=>{for(let p of shapes)LAID.push([surface,p.map(q=>K.at(...q))])} // surfaces as in GROUND, convex shapes, later ones on top
const path=(K,surface,wide,line)=>{for(let i=1;i<line.length;i++){let [a,b]=line[i-1],[c,d]=line[i],l=Math.hypot(c-a,d-b),u=(c-a)/l*wide/2,v=(d-b)/l*wide/2,e=i<line.length-1?.35:0;lay(K,surface,[[a+v,b-u],[c+v+u*e,d-u+v*e],[c-v+u*e,d+u+v*e],[a-v,b+u]])}}
const near=(K,d,o,reach,fn)=>PARTS.push([...K.at(d,o),reach,fn])
const lines_=(K,...list)=>{for(let l of list)for(let [p,r,fn] of K.parts(l))near(K,p[0],p[1],r+3,fn)}
const build=(K,...houses)=>{for(let wings of houses){ROWS.push(...K.rows({wings}));for(let w of wings)if(!w.y)BARE.push([K,...w.r])}}
const own=(K,r,floors,paint,draw)=>{let b=[floors,Math.round((r[1]-r[0])*(r[3]-r[2])),K.rect(r).map(q=>K.at(...q)),'',999,'local'];b.paint=paint;b.draw=draw;ROWS.push(b);BARE.push([K,...r])}
const clear=(K,...r)=>EMPTY.push([K,...r]),bare=(K,...r)=>BARE.push([K,...r]) // no buildings of the map and no trees, and no trees only
const plant=(K,kind,h,w,...spots)=>{for(let [d,o] of spots)PLANTED.push([...K.at(d,o),kind,h,w])}
const bays=(K,d0,d1,o,deep,step=2.55)=>{ // a row of parking places along d, some with cars
 let n=Math.floor(Math.abs(d1-d0)/step),k=Math.sign(d1-d0),face=K.toWorld(0,Math.sign(deep)),r=Math.atan2(face[0],face[1])
 near(K,(d0+d1)/2,o+deep/2,Math.abs(d1-d0)/2+3,()=>{for(let i=0;i<=n;i++)stroke(K,[d0+k*i*step,o],[d0+k*i*step,o+deep],.1,LINE)})
 for(let i=0;i<n;i++){let [x,z]=K.at(d0+k*(i+.5)*step,o+deep*.48);CARS.push([x,z,hash(z,x)<.7?r:r+PI])}}

// ---------------------------------------------------------------- pieces
const stroke=(K,p,q,w=.08,col=LINE)=>{let [x,z]=K.at(...p),[u,v]=K.at(...q);paintLine((x+u)/2,(z+v)/2,Math.atan2(u-x,v-z),hypot(u-x,v-z)+w,w,col,.016)}
const arc=(K,a,b,r,from,to,w=.08,col=LINE)=>{let n=Math.max(4,Math.ceil((to-from)*r/1.3)),P=i=>[a+r*cos(from+(to-from)*i/n),b+r*sin(from+(to-from)*i/n)];for(let i=0;i<n;i++)stroke(K,P(i),P(i+1),w,col)}
const slab=(K,kind,d,o,y,h,w,l,col,type=8)=>{let [x,z]=K.at(d,o);block(store(kind,x,z),x,z,y,h,w,l,...K.toWorld(0,1),C3(col),type,.3)} // y above the sea, w along d
const stick=(K,d,o,h,w,col)=>{let [x,z]=K.at(d,o);pole(col,x,h/2-.1,z,w,h+.2,w);furniture.push([x,z,x,z,Math.max(.06,w/2),false])}
const bar=(K,p,h,q,g,w,col)=>{let [x,z]=K.at(...p),[u,v]=K.at(...q);beam(col,x,h,z,u,g,v,w)}
const floorOf=(K,[a,b,c,e])=>{let g=[[a,c],[b,c],[b,e],[a,e]].map(q=>K.level(...q)).sort((p,q)=>p-q);return g[2]+.12} // as CITY.kit does
// courts lie along d, with their middle at 0, 0
function tennis(K,rings){
 let L=11.885,W=5.485
 for(let s of [-1,1]){stroke(K,[-L,s*W],[L,s*W]);stroke(K,[s*L,-W],[s*L,W]);stroke(K,[-L,s*4.115],[L,s*4.115]);stroke(K,[s*6.4,-4.115],[s*6.4,4.115]);stick(K,0,s*6.3,1.08,.09,0x39434a)}
 stroke(K,[-6.4,0],[6.4,0]);K.strip([0,-6.3],[0,6.3],.06,1,.012,C3(0x39434a),22,{kind:'rail'});bar(K,[0,-6.3],1.02,[0,6.3],1.02,.06,0xf4f4f0)
 if(rings)for(let s of [-1,1]){arc(K,s*L*1.2,0,4.9,s>0?PI/2:-PI/2,s>0?1.5*PI:PI/2,.06,0xe6c65a);stick(K,s*(L*1.2),0,3.05,.1,0x2f5f94)}}
function hockey(K,L=45.6,W=27.5){
 for(let s of [-1,1]){
  stroke(K,[-L,s*W],[L,s*W]);stroke(K,[s*L,-W],[s*L,W]);stroke(K,[s*(L-22.9),-W],[s*(L-22.9),W])
  let D=14.63,in_=s*(L-D);stroke(K,[in_,-1.83],[in_,1.83]);for(let e of [-1,1]){let a=s>0?PI:0,m=e>0?[a-PI/2*s*1,a]:[a,a+PI/2*s];arc(K,s*L,e*1.83,D,Math.min(...m),Math.max(...m))}
  stroke(K,[s*(L-6.4)-.12,0],[s*(L-6.4)+.12,0],.2)
  // the goal: white posts, a net and dark boards at its foot
  for(let e of [-1.86,1.86])stick(K,s*(L+.05),e,2.18,.08,0xf4f4f0);bar(K,[s*(L+.05),-1.86],2.18,[s*(L+.05),1.86],2.18,.08,0xf4f4f0)
  let g=[[s*L,-1.86],[s*(L+1.2),-1.86],[s*(L+1.2),1.86],[s*L,1.86]];for(let i=1;i<4;i++){K.strip(g[i-1],g[i],0,.46,.04,C3(0x26323a),13);K.strip(g[i-1],g[i],.46,2.1,.01,C3(0xd6d8d4),22,{kind:'rail'})}}
 stroke(K,[0,-W],[0,W])}
function rugby(K,L=48,W=33){
 let c=0xe2ead2;for(let s of [-1,1]){stroke(K,[-L-8,s*W],[L+8,s*W],.12,c);for(let e of [L,L+8,L-22])stroke(K,[s*e,-W],[s*e,W],.12,c)
  for(let e of [-2.8,2.8])stick(K,s*L,e,9.5,.13,WHITE);bar(K,[s*L,-2.8],3,[s*L,2.8],3,.12,WHITE);for(let e of [-2.8,2.8])box(0x1f4f96,...(([x,z])=>[x,.95,z])(K.at(s*L,e)),.42,1.9,.42,0,Math.atan2(...K.toWorld(1,0)))}
 stroke(K,[0,-W],[0,W],.12,c)}
function wicket(K){ // lies along d
 for(let s of [-1,1]){stroke(K,[s*8.84,-1.8],[s*8.84,1.8],.06);stroke(K,[s*10.06,-1.32],[s*10.06,1.32],.06);for(let e of [-.11,0,.11])stick(K,s*10.06,e,.72,.035,0xd9b77c)}}
const cricket=(K,d,o,turn)=>{let P=sub(K,d,o,turn);lay(P,6,rect(-11.4,11.4,-1.6,1.6));near(P,0,0,12,()=>wicket(P))}
// practice nets: n lanes along d
const cage=(K,d,o,turn,n,long=20,wide=3.6)=>{let P=sub(K,d,o,turn),h=2.9,o1=n*wide;bare(P,-1,long+1,-1,o1+1);lay(P,9,rect(0,long,0,o1))
 for(let i=0;i<=n;i++)lines_(P,[[0,i*wide,'mesh',{h}],[long,i*wide]]);lines_(P,[[0,0,'mesh',{h}],[0,o1]])
 near(P,long/2,o1/2,long/2+2,()=>{for(let i=0;i<=5;i++)bar(P,[long*i/5,0],h,[long*i/5,o1],h,.05,0x6d7274);for(let i=0;i<n;i++)stroke(P,[1.5,(i+.5)*wide-1.3],[1.5,(i+.5)*wide+1.3],.06)})}
// floodlight mast: part of the skyline, so it is made with the walls of the buildings
const mast=(K,d,o,to,h=15)=>own(K,[d-.3,d+.3,o-.3,o+.3],1,0x9aa0a2,()=>{let g=K.level(d,o),[x,z]=K.at(d,o),n=K.toWorld(...to),s=store('shell',x,z)
 block(s,x,z,g-.4,h*.55+.4,.3,.3,...n,C3(0x9aa0a2),13);block(s,x,z,g+h*.55,h*.45,.2,.2,...n,C3(0x9aa0a2),13)
 for(let k of [0,1])block(s,x+n[0]*.25,z+n[1]*.25,g+h-1.5+k*.8,.5,2.6,.35,...n,C3(0xe9ebe6),13)})
// seats in steps between o0 and o1, rising from the edge at d0 towards d1. roof: colour of the one over them
function stand(K,d0,d1,o0,o1,seat,roof,step=.42,col=0xb9b6ad){
 let k=Math.sign(d1-d0),deep=Math.abs(d1-d0),n=Math.floor(deep/.95),mid=(o0+o1)/2,l=o1-o0
 own(K,[Math.min(d0,d1),Math.max(d0,d1),o0,o1],roof?2:1,col,()=>{
  let g=K.level(d0,mid),low=Math.min(...[[d0,o0],[d0,o1],[d1,o0],[d1,o1]].map(q=>K.level(...q)))-.5
  for(let i=0;i<n;i++){let d=d0+k*(i+.5)*.95,y=g+.25+(i+1)*step;slab(K,'shell',d,mid,low,y-low,.96,l,col);if(seat)slab(K,'trim',d+k*.2,mid,y,.4,.42,l-1.4,seat,13)}
  if(roof){let y=g+n*step+3.1;slab(K,'shell',d1-k*.12,mid,low,y-low,.24,l,WHITE);slab(K,'shell',(d0+d1)/2-k*.6,mid,y,.22,deep+1.6,l+1,roof,9)
   for(let i=0,m=Math.round(l/6);i<=m;i++){let o=o0+.3+(l-.6)*i/m;slab(K,'trim',(d0+d1)/2-k*.6,o,y-.32,.34,deep+1.2,.16,0x2a2d30,13);slab(K,'trim',d0+k*deep*.45,o,g+n*step*.45,y-g-n*step*.45,.16,.16,0x2a2d30,13)}}})}
// terraces of stone blocks above a pitch, going up in the direction of -o
const terraces=(K,d0,d1,o,n,rise=.46,deep=1.35)=>{bare(K,d0-1,d1+1,o-n*deep,o);near(K,(d0+d1)/2,o-n*deep/2,(d1-d0)/2+2,()=>{let g=K.level((d0+d1)/2,o+.6),low=Math.min(g,...[d0,d1].flatMap(d=>[K.level(d,o),K.level(d,o-n*deep)]))-.6;for(let i=0;i<n;i++)slab(K,'trim',(d0+d1)/2,o-(i+.5)*deep,low,g-low+(i+1)*rise,d1-d0,deep+.02,i%2?0xb29d7d:0xa8937a,18);furniture.push([...K.at(d0,o-.3),...K.at(d1,o-.3),.3,false])})}
const shelter=(K,d,o,w,to,col)=>near(K,d,o,w,()=>{let g=K.level(d,o);slab(K,'trim',d,o-to*.8,g-.2,2.4,w,.12,col,13);slab(K,'trim',d,o,g+2.2,.1,w+.3,1.9,col,9);for(let s of [-1,1])slab(K,'trim',d+s*w/2,o,g-.2,2.4,.1,1.6,col,13);slab(K,'trim',d,o-to*.4,g+.4,.08,w-.3,.42,0x9a7a52,13);furniture.push([...K.at(d-w/2,o-to*.8),...K.at(d+w/2,o-to*.8),.1,false])})
const bench=(K,d,o)=>near(K,d,o,2,()=>{let g=K.level(d,o);slab(K,'trim',d,o,g+.42,.07,1.8,.42,0x7a5a3a,13);for(let s of [-.7,.7])slab(K,'trim',d+s,o,g-.1,.52,.1,.38,0x8d8a84,13);let [x,z]=K.at(d,o);furniture.push([x,z,x,z,.35,false])})
const screen=(K,d,o,turn)=>{let P=sub(K,d,o,turn);near(P,0,0,5,()=>{let g=P.level(0,0);slab(P,'trim',0,0,g+.4,3.4,.12,6,WHITE,13);for(let s of [-2.4,2.4]){slab(P,'trim',0,s,g-.1,.6,1.6,.12,0x6d7274,13)}furniture.push([...P.at(0,-3),...P.at(0,3),.2,false])})}

// Four columns under a pediment, as at the front of SACS. The wall it stands on is at o, looking towards side; y: the floor
function portico(K,d,o,side,w,y,h,{deep=3,rise=w*.2,n=4,roof=SLATE,back=3,stairs=true}={}){
 let [x,z]=K.at(d,o),u=K.toWorld(-side,0),g=M.grid(x,z,...u),r=.36,ent=1.1,wide=w+1;M.level(y)
 let low=K.level(d,o+side*(deep+1.2))-y;M.box_('shell',g,0,-deep/2-.2,low-.8,w+.6,.8-low,deep+1,0xc9c2b2,8)
 if(stairs){let m=Math.max(1,Math.round(-low/.17));for(let i=1;i<m;i++)M.box_('trim',g,0,-deep-.7-i*.32,low-.5,w*.8,.5-low-i*.17,.34,0xa9684c,20)}
 for(let i=0;i<n;i++){let a=(i/(n-1)-.5)*(w-r*3);M.column(g,a,-deep+.4,0,h,r,WHITE,10);let q=g.at(a,-deep+.4);furniture.push([...q,...q,r*1.4,false])}
 for(let s of [-1,1])M.box_('trim',g,s*(w/2-r*1.5),-.1,0,r*2,h,.3,WHITE)
 for(let i=0;i<n-1;i++){let a=((i+.5)/(n-1)-.5)*(w-r*3),q=g.at(a,-.02);if(i===(n-2)/2)M.opening(...q,0,1.7,2.9,g.uz,-g.ux,WHITE,{round:false,glass:false,dark:0x5b3a26});else M.opening(...q,.8,1.3,2,g.uz,-g.ux,WHITE,{round:false,nxw:3,nyw:4});M.opening(...q,h*.6,1.3,1.9,g.uz,-g.ux,WHITE,{round:false,nxw:3,nyw:4})}
 M.box_('shell',g,0,(back-deep-.3)/2,h,w+.3,ent,deep+back+.3,WHITE);M.box_('trim',g,0,(back-deep-.3)/2,h+ent-.18,wide+.4,.3,deep+back+1,WHITE)
 gable(g,wide,h+ent+.12,rise,-deep-.6,back,roof);M.box_('trim',g,0,-deep-.12,h+ent+.4,w*.3,rise*.34,.16,0xddd6c6)}
function gable(g,w,y,rise,b0,b1,roof,colour=WHITE){
 let h=w/2,m=.3;M.face('shell',[M.at3(g,-h,b0+m,y),M.at3(g,h,b0+m,y),M.at3(g,0,b0+m,y+rise)],M.ahead(g,-1),colour);M.face('shell',[M.at3(g,-h,b1,y),M.at3(g,h,b1,y),M.at3(g,0,b1,y+rise)],M.ahead(g,1),colour)
 for(let s of [-1,1]){M.face('shell',[M.at3(g,s*(h+.25),b0,y+.02),M.at3(g,s*(h+.25),b1,y+.02),M.at3(g,0,b1,y+rise+.12),M.at3(g,0,b0,y+rise+.12)],[g.ux*s*rise,h,g.uz*s*rise],roof,11)
  M.face('trim',[M.at3(g,s*(h+.25),b0-.02,y-.1),M.at3(g,0,b0-.02,y+rise+.1),M.at3(g,0,b0-.02,y+rise-.34),M.at3(g,s*(h-1.4),b0-.02,y-.1)],M.ahead(g,-1),colour)
  M.face('trim',[M.at3(g,s*(h+.25),b0,y-.1),M.at3(g,0,b0,y+rise-.34),M.at3(g,0,b0+m+.02,y+rise-.34),M.at3(g,s*(h+.25),b0+m+.02,y-.1)],[-g.ux*s*rise,-h,-g.uz*s*rise],colour)}}
// a clock with its hands at ten past ten, over a point of a wall
function clock(g,b,y,r){M.level(0);let P=(a,h,o=0)=>M.at3(g,a,b-o,y+h),disc=(r,c,o)=>M.face('trim',Array.from({length:16},(_,i)=>P(r*cos(i*PI/8),r*sin(i*PI/8),o)),M.ahead(g,-1),c,13);disc(r,0x2d3134,.02);disc(r*.88,WHITE,.04)
 for(let [t,l,w] of [[2.2,.5,.07],[1.05,.75,.05]]){let c=cos(t),s=sin(t);M.face('trim',[P(-s*w,c*w,.06),P(s*w,-c*w,.06),P(c*r*l+s*w,s*r*l-c*w,.06),P(c*r*l-s*w,s*r*l+c*w,.06)],M.ahead(g,-1),0x24282a,13)}}
// White gateposts with a little gable on them, the mark of both schools. The gate stands open, folded back
function gateway(K,d0,d1,o,name){
 near(K,(d0+d1)/2,o,(d1-d0)/2+4,()=>{
  for(let d of [d0,d1]){let g=K.level(d,o),[x,z]=K.at(d,o),n=K.toWorld(0,-1);slab(K,'trim',d,o,g-.4,3.1,1.5,.8,WHITE);slab(K,'trim',d,o,g+2.55,.16,1.75,1,WHITE,13);let f=M.grid(...K.at(d,o),...K.toWorld(1,0));M.level(g);gable(f,1.5,2.71,.55,-.5,.5,WHITE)
   furniture.push([...K.at(d-.75,o),...K.at(d+.75,o),.4,false]);let e=d===d0?1:-1;K.strip([d+e*.8,o+.3],[d+e*.95,o+4.2],.08,1.9,.01,C3(0x1d2022),17,{kind:'rail'});furniture.push([...K.at(d+e*.8,o+.3),...K.at(d+e*.95,o+4.2),.05,false])
   if(name&&d===d0)M.words(name,M.grid(...K.at(d,o-.28),...K.toWorld(1,0)),0,1.5,1.1,.3,'#22324f')}})}

// ================================================================ Imhoff Sports Complex: the hockey pitch
{
 let K=ASTRO,P=sub(K,-.6,1,.2)
 clear(K,-116,142,-99,36);clear(FIELD,-92,78,-56,86)
 lay(K,15,[[-49.5,-29.6],[47.8,-31],[48.6,31.6],[-49.6,32.4]]);lay(P,16,rect(-46.6,46.6,-28.3,28.3));near(P,0,0,54,()=>hockey(P))
 lines_(K,[[-50,-30.2,'mesh',{h:2.6}],[-14,-30.8,'open'],[-9,-30.8,'mesh',{h:2.6}],[48.4,-31.6,'mesh',{h:2.6}],[49.2,32,'mesh',{h:2.6}],[-50.2,33,'mesh',{h:2.6}],[-50,-30.2]])
 for(let [d,o] of [[-49,-31.2],[-17,-31.8],[14,-32.2],[43,-32.6],[-47,33.8],[-17,33.6],[15,33.3],[46,32.9]])mast(K,d,o,[0,o<0?1:-1])
 terraces(K,-50,-18,-32.6,5);shelter(K,-3,-29.8,8,1,0x2f5f94);shelter(K,-30,-29.4,6,1,0x2f5f94)
 stand(K,50,54.5,-26,-10,null,0x6d7b84,.4)
 // the courts to the west of it, green on dark red, some for netball as well
 lay(sub(K,-83,-18,62),7,rect(-54,44,-21,24));lay(sub(K,-83,-18,62),15,rect(-46,36,-17,17));bare(sub(K,-83,-18,62),-47,38,-18,18);NOWALL.push([sub(K,-83,-18,62),-62,46,-20,30]);let courts=[[-97,-52,-28,0],[-90,-35,-28,0],[-71,-55,62,0],[-86,-17,-28,1],[-77,-1,-28,1],[-69,14,-28,0]]
 for(let [d,o,t] of courts){let C=sub(K,d,o,t);lay(C,15,rect(-16.4,16.4,-8.9,8.9))}
 for(let [d,o,t,n] of courts){let C=sub(K,d,o,t);lay(C,9,rect(-11.9,11.9,-5.5,5.5));near(C,0,0,19,()=>tennis(C,n));bare(C,-16,16,-9,9)}
 {let C=sub(K,-83,-18,62);lines_(C,[[36,1.6,'mesh',{h:2.4}],[36,17.4,'mesh',{h:2.4}],[-46.4,17.4,'mesh',{h:2.4}],[-46.4,-17.4,'mesh',{h:2.4}],[36,-17.4,'mesh',{h:2.4}],[36,-2]])}
 // the caretaker's house and a white tank
 build(K,[{r:[2,14,-58.5,-45],h:3.1,f:1,roof:'hip',col:0x9c4a38,wall:0xefe9db,front:[['o+',8]]},{r:[-3,2,-56,-49],h:2.6,f:1,roof:'lean',to:['d+'],col:0x9c4a38,pitch:.2,wall:0xefe9db}])
 near(K,-17,-58,4,()=>{let [x,z]=K.at(-17,-58);pole(0xe9ebe8,x,1.3,z,3.4,2.8,3.4);furniture.push([x,z,x,z,1.7,false])})
 // the way in from Alcis Road, the car park and its bays
 lay(K,4,[[50,-62],[119,-83],[123,-99],[57,-80]],[[49,-71],[58,-80],[56,-56],[49,-58]],[[17,-57],[36,-58],[50,-58],[40,-40],[17,-40]]);path(K,4,5.6,[[133,-99],[112,-88],[70,-67],[52,-53],[41,-43],[21,-37.6],[-10,-41],[-34,-44.6],[-68,-76]])
 bare(K,17,125,-99,-40);bays(sub(K,54,-61.2,-16.9),0,66,0,-4.8);bays(sub(K,59,-80.2,-16.1),4,62,0,4.6)
 lines_(K,[[55,-55.5,'wall',{h:.55,col:0xd9d3c6}],[86,-65,'wall',{h:.55,col:0xd9d3c6}],[118,-75.5,'bars',{h:.9,col:WHITE,post:WHITE}],[132,-68]])
 // the second field, with nets by the avenue
 bare(K,58,141,-74,24);cricket(K,104,-22,84);cage(K,58,8,0,3);lines_(K,[[55,-55.5,'bars',{h:.9,col:WHITE,post:WHITE}],[62,-52,'bars',{h:.9,col:WHITE,post:WHITE}],[98,-63.4,'open'],[100,-64,'bars',{h:.9,col:WHITE,post:WHITE}],[132,-68]])
 bench(K,70,-48);bench(K,88,-54);bench(K,116,-61)
}
{ // the main field, below Union Avenue, with the pavilion on its south side
 let K=FIELD;bare(K,-86,76,-47,50.5);cricket(K,-4,-1,35);near(K,0,0,56,()=>arc(K,0,-1,46,0,2*PI,.1,WHITE))
 stand(K,16.5,20,53,63,0x2f5f94,null)
 own(K,[-1,14.5,52,66],2,0xd8d3c7,()=>{
  let y=floorOf(K,[-1,14.5,52,66]),C=0xd8d3c7,low=y-3,side=y+3,g=M.grid(...K.at(6.75,52),...K.toWorld(1,0));M.level(y)
  slab(K,'shell',6.75,59,low,y-low+.02,15.6,14.2,0xa8a297);slab(K,'shell',6.75,62.5,y,2.8,15.4,7,C);slab(K,'shell',6.75,59,y+2.8,.36,15.8,14.4,C)
  for(let d of [-.8,3,6.75,10.5,14.3]){slab(K,'trim',d,52.6,y-.3,3.2,.3,.3,C,13);furniture.push([...K.at(d,52.6),...K.at(d,52.6),.2,false])}
  for(let q of [[[-1,59],[14.5,59]],[[-1,59],[-1,66]],[[14.5,59],[14.5,66]],[[-1,66],[14.5,66]]])furniture.push([...K.at(...q[0]),...K.at(...q[1]),.1,false])
  slab(K,'shell',6.75,65.8,side,3.1,15.5,.4,C);for(let d of [-.8,14.3])slab(K,'shell',d,60,side,3.1,.3,12,C)
  M.glazed('trim',[M.at3(g,-7.5,3.2,3.2),M.at3(g,7.5,3.2,3.2),M.at3(g,7.5,3.2,6),M.at3(g,-7.5,3.2,6)],M.ahead(g,-1),7,2,0x3a4044)
  for(let [p,q] of [[[-1,52],[14.5,52]],[[-1,52],[-1,55]],[[14.5,52],[14.5,55]]]){let b=y+3.16,a=(p,h)=>{let [x,z]=K.at(...p);return [x,b+h,z]};M.level(0);for(let s of [-1,1])M.face('rail',[a(p,0),a(q,0),a(q,1),a(p,1)],[K.toWorld(0,s)[0]+K.toWorld(s,0)[0],0,K.toWorld(0,s)[1]+K.toWorld(s,0)[1]],0x2a2d30,17)}
  M.level(y);let R=(a,b,h)=>M.at3(g,a,b,h);for(let [k,e] of [[0,1],[.22,-1]].map(q=>[q[0]?0:.24,q[1]]))M.face('shell',[R(-8.9,-1.4,7+k),R(8.9,-1.4,7+k),R(8.9,14.8,6.1+k),R(-8.9,14.8,6.1+k)],[0,k?1:-1,0],0x474c50,9)
  slab(K,'trim',6.75,50.65,y+6.96,.3,17.8,.12,0x33373a,13)})
 build(K,[{r:[1.5,12.5,67.5,82],h:3.2,f:1,roof:'hip',col:0x9c4a38,wall:0xefe9db,front:[['d-',74]]}])
 let picket={h:1,col:WHITE,post:WHITE};lines_(K,[[-41.5,56,'bars',picket],[-41.5,52.5,'bars',picket],[-3,52.5]],[[22,52.5,'bars',picket],[56,50.5,'bars',picket],[56.6,61,'bars',picket],[22,62.5]])
 own(K,[-46,-38,54,58],1,WHITE,()=>{let y=floorOf(K,[-46,-38,54,58]);slab(K,'shell',-42,56,y-2.5,5.6,8,3.6,WHITE);slab(K,'shell',-42,55.8,y+3.1,.2,8.8,4.8,0x474c50,9);slab(K,'trim',-42,54.12,y+.7,1.9,6.6,.1,0x1d2a24,13)})
 screen(K,-50,-34,35);screen(K,39,34,35);shelter(K,-60,-36,6,1,0x3f7f86);bench(K,24,51.2);bench(K,34,50);bench(K,-20,51.2)
}
{ // along the avenue: an old concrete wall under ivy, then a low one by the second field
 let north=shift(AVENUE,8.4),old={h:2.1,col:0xaaa391,cap:0x9d9684},run=(x0,x1,kind,k)=>{let l=between(north,x0,x1);lines_(MAP,l.map((q,i)=>i<l.length-1?[...q,kind,k]:q))}
 for(let [a,b,ivy] of [[6570.5,6578,1],[6578,6602,1],[6602,6612,0],[6612,6646,1],[6646,6656,0],[6656,6686,1]])run(a,b,'wall',ivy?{...old,ivy:2,face:-1}:old);run(6686,6764,'wall',{h:.75,col:0xd9d3c6})
 lines_(MAP,[[6567.6,6002.9,'wall',old],between(north,6570.5,6571)[0]])
}

// ================================================================ SACS, the high school
const S=SCHOOL
clear(S,-119,88,-45,38);clear(S,-77,-17,48,140);clear(S,-6,30,-114,-80)
{
 const base=STONE,W=WHITE,win=[2.9,.46,.95,2.6],big={h:7.4,f:2,roof:'hip',col:SLATE,wall:W,base,win}
 // lawns, tar in front with bays, brick paving; the main drive goes on top of it all
 lay(S,7,rect(-119,86,-45,40),rect(-28,84,49,60));lay(S,5,rect(-54,57,-28,36),rect(-72,-56,-37,36),rect(-114,-56,13,36),rect(56,86,-27,34));lay(S,7,rect(-33.4,39.4,-10.4,20.4));lay(S,2,rect(48,57,-10,18),rect(-27,56,50,55.6))
 lay(S,5,rect(-33.4,39.4,2.6,5),rect(11,13.4,-10.4,20.4),rect(-21,-19,-10.4,20.4));lay(S,4,rect(-32,86,36.6,49),rect(-119,-32,34.8,42.5));lay(S,7,rect(60,76,40,47))
 path(S,0,6,[[-177.5,9.3],[-148.5,30.8],[-135.8,35.9],[-112.2,40],[-16.9,45.5],[56.7,49.3],[99,50.8]]);bare(S,-32,84,34,50)
 bays(S,-30,2,37,4.6);bays(S,22,56,37,4.6)
 build(S,[{...big,r:[-24,48,21,34]},{...big,r:[4,20.6,19,35.4],h:7.9,roof:'gable',run:'o',pitch:.42}],
  [{...big,r:[-33,56,-24,-11]},{...big,r:[4,19,-25.5,-9.5],h:8.1,roof:'gable',run:'o',pitch:.5}],
  [{...big,r:[-50,-34,-14,34]}],[{...big,r:[-50,-34,-39,-14.2],h:9,f:1,win:[3.6,.42,1.6,7]}],
  [{...big,r:[40,46.5,-10.8,20.8],h:3.5,f:1,roof:'gable',win:[2.4,.7,.5,2.7]}],
  [{...big,r:[57.5,76.5,-25,32],h:7},{r:[76.5,83.4,-4,15],h:3,f:1,roof:'lean',to:['d-'],pitch:.16,tile:9,col:0x6f9a94,wall:W,base}],[{r:[48.2,57.4,18.4,28],h:3.3,f:1,roof:'flat',wall:W,base}],
  [{...big,r:[-70,-57,-35,24]}],[{...big,r:[-97,-71,14,31.5],h:8.6,win:[3.6,.42,1,5.6],f:1},{...big,r:[-113,-97,16,30],h:7}])
 own(S,[4.6,20,34.2,39],2,W,()=>portico(S,12.3,35.4,1,13.4,floorOf(S,[-24,48,21,34]),6.4,{back:1.4,deep:3.2}))
 own(S,[-91,-77,31.6,36.4],2,W,()=>portico(S,-84,31.5,1,12.5,floorOf(S,[-97,-71,14,31.5]),7.2,{back:4,deep:2.8,stairs:false}))
 near(S,11.5,-26,5,()=>{let g=M.grid(...S.at(11.5,-25.5),...S.toWorld(1,0));clock(g,0,floorOf(S,[-33,56,-24,-11])+9.3,1.05)})
 // the quad: a round basin where the paths cross, a flagpole and benches
 near(S,12.2,3.8,4,()=>{let [x,z]=S.at(12.2,3.8);pole(0xcfc8b8,x,.3,z,4.4,.6,4.4);pole(0x35666e,x,.605,z,3.9,.03,3.9);pole(0xcfc8b8,x,.8,z,.5,1.2,.5);pole(0xcfc8b8,x,1.42,z,1.5,.14,1.5);furniture.push([x,z,x,z,2.2,false])})
 near(S,-19.8,12,3,()=>{stick(S,-22.6,12,9,.1,0xeceee9);let [x,z]=S.at(-22,12);box(0x2f5f94,x,8.1,z,1.3,.85,.03,0,Math.atan2(...S.toWorld(0,1)))});for(let d of [-12,-4,24,32])bench(S,d,1.6)
 plant(S,3,12,12,[6,11],[-28,-5]);plant(S,3,9,9,[30,-5],[72,43.5],[64,43.5],[-104,2],[-88,0],[-104,-20],[-86,-22],[-96,-38]);plant(S,6,11,3.6,[-23,52.8],[-7,52.8],[26,52.8],[44,52.8])
}
{ // pool, courts and stands west of the big field
 let K=sub(S,0,0);lay(S,3,rect(-59,-31,50,95));lay(S,18,rect(-49,-31.6,62,88));lay(S,4,rect(-75.5,-60,49.5,83));near(S,-67.5,66.5,18,()=>{let C=sub(S,-67.5,66.5,90);for(let s of [-1,1]){stroke(C,[-14,s*7],[14,s*7]);stroke(C,[s*14,-7],[s*14,7]);arc(C,s*12.4,0,6.2,s>0?PI/2:-PI/2,s>0?1.5*PI:PI/2);stick(C,s*14.6,0,3.1,.14,0x39434a);let [x,z]=C.at(s*13.6,0);box(WHITE,x,3.3,z,1.8,1.05,.05,0,Math.atan2(...C.toWorld(1,0)));bar(C,[s*14.6,0],3,[s*13.6,0],3.1,.08,0x39434a)}stroke(C,[0,-7],[0,7]);arc(C,0,0,1.8,0,2*PI)})
 bare(S,-77,-30,48,96);near(S,-40.3,75,16,()=>{for(let i=1;i<7;i++)bar(S,[-49+17.4*i/7,62.3],.06,[-49+17.4*i/7,87.7],.06,.07,i%2?0xd8dfe2:0x3f74b0);for(let i=0;i<7;i++){let g=S.level(-49+17.4*(i+.5)/7,61.4);slab(S,'trim',-49+17.4*(i+.5)/7,61.4,g-.1,.6,.55,.55,WHITE,13)}})
 stand(S,-51.5,-57.5,61,87,0x2f5f94,0xe9ebe8);lines_(S,[[-59,50,'wall',{h:2}],[-30.6,50,'wall',{h:2}],[-30.6,54.5]]);lines_(S,[[-59,50,'wall',{h:2}],[-59,95,'wall',{h:2}],[-30.6,95]])
 // the pavilion: brick below, white above with a long veranda that looks over the field
 build(S,[{r:[-29.6,-21,56,97],h:6.3,f:2,roof:'hip',col:0x6e4334,wall:WHITE,base:0x9a5a42,win:[3,.55,.8,2.4],doors:[['d+',66,3,2.4,0x2f4a44,3],['d+',86,3,2.4,0x2f4a44,3]]}])
 near(S,-19.8,76.5,24,()=>{let y=floorOf(S,[-29.6,-21,56,97]);slab(S,'trim',-19.7,76.5,y+2.95,.22,2.8,41,0xe9e5da,13);slab(S,'trim',-19.6,76.5,y+6.05,.14,3.2,41.6,0x6e4334,9)
  for(let i=0;i<=10;i++){let o=56.3+40.4*i/10,[x,z]=S.at(-18.5,o);slab(S,'trim',-18.5,o,S.level(-18.5,o)-.2,y+6.1-S.level(-18.5,o)+.2,.2,.2,WHITE,13);furniture.push([x,z,x,z,.12,false])}
  M.level(0);let P=(o,h)=>{let [x,z]=S.at(-18.4,o);return [x,y+3.17+h,z]};for(let s of [-1,1])M.face('rail',[P(56.3,0),P(96.7,0),P(96.7,.95),P(56.3,.95)],[...S.toWorld(s,0).slice(0,1),0,S.toWorld(s,0)[1]],WHITE,17)})
 stand(S,-25.4,-37.5,101,137,0x2f5f94,0x2f3235,.44)
}
{ // the big field, the one to the west, and De Villiers Field across from the junior school
 bare(S,-17,124,59,199);cricket(S,54,120,80);{let P=sub(S,54,128,0);near(P,0,0,66,()=>rugby(P))}screen(S,64,190,0+80);screen(S,46,61.5,80);for(let d of [10,26,74,92,108])bench(S,d,58.2)
 let Q=sub(S,-112,152,117);bare(Q,-40,44,-30,30);near(Q,2,0,52,()=>rugby(Q,36,26))
 bare(S,-2,84,-190,-46);cricket(S,16,-97,-80);near(S,33,-108,9,()=>{let g=S.level(33,-108);slab(S,'trim',33,-108,g-.3,.62,11,24,WHITE,13)}) // the covers rolled to one side
 bare(S,92,218,-88,10);for(let [d,o] of [[137,-24],[192,-42]])cricket(S,d,o,85);{let P=sub(S,158,-40,0);near(P,0,0,50,()=>rugby(P,38,24))}
}

// ================================================================ SACS, the junior school
clear(S,92,240,-187,-97)
{
 const W=0xf6f3e8,win=[2.7,.5,.85,2.5],J={h:6.5,f:2,roof:'hip',col:TILE,wall:W,win,base:STONE}
 lay(S,7,rect(92,240,-186,-92));lay(S,5,rect(94,216,-172,-104));lay(S,4,rect(112,154,-121,-105),rect(217,250,-171,-119));lay(S,7,rect(110,120,-160,-136),rect(170,186.4,-168,-126),rect(189,216,-104,-98),rect(203,212,-160,-134))
 build(S,[{...J,r:[96,108,-168,-137.2],col:0x80493a},{...J,r:[96,108,-137,-111],col:0xb08a62}],[{...J,r:[114,151,-134,-124]},{r:[130,136,-125,-120.6],h:3.3,f:1,roof:'gable',run:'o',pitch:.55,col:0x6f9a7c,tile:9,wall:W,win:0,front:[['o+',133,0x2d4560]]}],
  [{...J,r:[122,142,-160,-134.2],h:7.8,f:1,col:0x8c5b46,win:[3.4,.42,1.4,6.2]}],[{r:[143.4,155,-161,-136],h:5.8,f:2,roof:'flat',wall:W,win,rim:.3,on:[[145,153.5,-159,-150,'solar'],[145,153.5,-148.5,-139,'solar']]}],
  [{...J,r:[157,169,-170,-124.4]}],[{...J,r:[157,187,-124,-105],h:6.9,col:0xb5623c},{...J,r:[166,178,-125,-103.6],h:7.3,roof:'gable',run:'o',pitch:.5,col:0xb5623c}],[{...J,r:[187.4,198,-170,-123]}],
  [{...J,r:[201,214,-170,-160.4]},{...J,r:[201,214,-133.6,-123]},{...J,r:[212,217,-160.4,-133.6],h:3.4,f:1,roof:'gable'}],
  [{r:[203,217,-119.5,-107],h:3.7,f:1,roof:'hip',col:TILE,wall:W,win:[2.8,.7,.4,2.6]},{r:[191.5,203,-118,-107.5],h:2.9,post:1,col:0x3f74a8},{r:[217,234,-118,-107.5],h:2.9,post:1,col:0x3f74a8}])
 // copper ventilators on the ridges
 for(let [d,o,r] of [[162,-114.5,[157,187,-124,-105]],[182,-114.5,[157,187,-124,-105]],[132,-147,[122,142,-160,-134.2]]])near(S,d,o,3,()=>{let [x,z]=S.at(d,o),y=floorOf(S,r)+(r[0]<150?7.8+5.6:6.9+5.6);M.level(y);M.turned('trim',x,z,[[.7,0],[.7,.9],[1,.95],[.6,1.5],[.05,2.4]],8,[WHITE,0x7fae97,0x7fae97,0x7fae97])})
 terraces(S,128,143,-96.5,4,.4,1.1);bays(S,114,152,-105.4,-4.7);bays(S,248,220,-119.6,-4.7);{let P=sub(S,249.6,-121,-90);bays(P,4,46,0,-4.7);let Q=sub(S,221,-121,-90);bays(Q,6,46,0,4.7)}
 for(let d of [193,197,226,230])bench(S,d,-104.6);plant(S,3,11,11,[115,-150],[178,-147],[206.5,-147],[100,-103],[146,-99],[182,-98]);plant(S,6,9,3.2,[94,-108],[120,-104])
 // the gate on Dean Street
 let o=-185.4;gateway(S,80.2,90,o,'SACS');let k={h:1.7,foot:.7,wall:WHITE,piers:3.4};lines_(MAP,[[6824.2,5912.3,'bars',k],S.at(41,o)]);lines_(S,[[41,o,'bars',k],[79.4,o]],[[90.8,o,'bars',k],[140,o,'bars',k],[196,o-.5,'bars',k],[214,o-.8]])
}
{ // courts, pools and the hockey pitch behind it
 clear(S,146,276,41,120);clear(S,138,242,122,204)
 bare(S,149,207,42,100);bare(S,223,265,46,113);lay(S,4,rect(149,173,43,61));lay(S,15,rect(173.6,205.6,43.4,59.6));lay(S,15,rect(154,201,61.6,98.6))
 let courts=[[189.6,51.5,0,16],[165.4,80,90,16],[181.5,80,90,16]] // then the third, a little shorter of room
 courts.push([161.5,52,0,null]);for(let [d,o,t,g] of courts){let C=sub(S,d,o,t);if(g)lay(C,g,rect(-11.9,11.9,-5.5,5.5));near(C,0,0,14,()=>tennis(C))}
 {let C=sub(S,194,80,90);lay(C,16,rect(-11.9,11.9,-5.5,5.5));near(C,0,0,14,()=>tennis(C))}
 lines_(S,[[173.4,43,'mesh',{h:2.6}],[206,43,'mesh',{h:2.6}],[206,60.4,'mesh',{h:2.6}],[201.6,61,'mesh',{h:2.6}],[201.6,99,'mesh',{h:2.6}],[153.4,99,'mesh',{h:2.6}],[153.4,43,'mesh',{h:2.6}],[170,43]]);cage(S,205.5,68,0,4,15,4.4)
 // two pools with pale decks, blue sails for shade and the changing rooms
 lay(S,4,rect(260.5,290,48,120));lay(S,3,rect(224,264,47,112));lay(S,18,rect(239,259,76,109),rect(240,259,60.5,70))
 near(S,249,92,20,()=>{for(let i=1;i<8;i++)bar(S,[239+2.5*i,76.3],.06,[239+2.5*i,108.7],.06,.08,i%2?0xd8dfe2:0x3f74b0);for(let i=0;i<8;i++){let d=240.25+2.5*i;slab(S,'trim',d,75.2,S.level(d,75.2)-.1,.7,.6,.6,WHITE,13);stroke(S,[d,78],[d,107],.22,0x1d3c5c)}})
 near(S,233.5,92,18,()=>{for(let i=0;i<4;i++){let o0=76.5+i*8.2,o1=o0+7.4;M.level(0);let P=(d,o,h)=>{let [x,z]=S.at(d,o);return [x,S.level(233,92)+h,z]},q=[P(230,o0,2.7),P(236.6,o0,3.6),P(236.6,o1,2.8),P(230,o1,3.7)];for(let s of [-1,1])for(let t of [[0,1,2],[0,2,3]])M.face('trim',t.map(k=>q[k]),[0,s,0],0x3f74b8,13);for(let [d,o,h] of [[230,o0,2.8],[236.6,o0,3.7],[236.6,o1,2.9],[230,o1,3.8]])stick(S,d,o,S.level(233,92)+h-S.level(d,o),.12,0xd9dcdc)}})
 stand(S,229.4,224.6,80,104,0x2f5f94,null,.38);build(S,[{r:[235,259.6,48.4,55.6],h:3.1,f:1,roof:'gable',pitch:.25,col:0x8b9093,tile:9,wall:WHITE,win:[3,.4,1.7,2.4],front:[['o+',243,0x2f5f94],['o+',252,0x2f5f94]]}])
 lines_(S,[[223.6,46.6,'bars',{h:2}],[264.4,46.6,'bars',{h:2}],[264.4,86]],[[264.4,92,'bars',{h:2}],[264.4,112.4,'bars',{h:2}],[223.6,112.4,'bars',{h:2}],[223.6,46.6]]);{let P=sub(S,288,50,90);bays(P,2,68,0,4.8)}
 // the hockey pitch, darker than the one at Imhoff
 let P=sub(S,188.3,166.4,3.6);lay(P,17,rect(-49.5,49.5,-31,31));near(P,0,0,54,()=>hockey(P));lines_(P,[[-50,-31.6,'mesh',{h:2.6}],[-6,-31.6,'open'],[-1,-31.6,'mesh',{h:2.6}],[50,-31.6,'mesh',{h:2.6}],[50,31.6,'mesh',{h:2.6}],[-50,31.6,'mesh',{h:2.6}],[-50,-31.6]])
 for(let d of [-48,-16,16,48])for(let s of [-1,1])mast(P,d,s*32.6,[0,-s]);terraces(P,-30,-10,-33.2,4,.42);terraces(P,4,28,-33.2,4,.42);shelter(P,-3.5,30.4,6,-1,0x2f5f94);shelter(P,8,30.4,6,-1,0x2f5f94);bare(P,-51,51,-33,33)
 // three pairs of black tennis courts beyond it
 for(let o of [150,181,212]){lay(S,4,rect(260,293,o-15,o+15));near(S,276.5,o,22,()=>{for(let s of [-1,1])tennis(sub(S,276.5+s*7.6,o,90))});lines_(S,[[260,o-15,'mesh',{h:2.4}],[293,o-15,'mesh',{h:2.4}],[293,o+15,'mesh',{h:2.4}],[260,o+15,'mesh',{h:2.4}],[260,o-15]]);clear(S,260,293,o-15,o+15)}
}
{ // the way in from Newlands Avenue, white walls on both sides of it
 let G=frame(6611,6012.6,-30.6);gateway(G,-5.4,5.4,.4,'SACS');bare(G,-7,7,-6,12)
 let south=shift(AVENUE,-8.2),k={h:1.9,col:WHITE,piers:7},left=between(south,6572,6604.9),right=between(south,6615.4,6734);left.push(G.at(-6.15,.4));right.unshift(G.at(6.15,.4));left.unshift([6587.6,6042.4],[6577.3,6043.8]);right.push([6740.8,5938.8]) // and round the corner to the houses on both sides
 for(let l of [left,right])lines_(MAP,l.map((q,i)=>i<l.length-1?[...q,'wall',k]:q))
 plant(G,6,12,3.8,[-9,8],[9,8],[-9,15],[10,15])
}

// ================================================================ into the squares
const within=(r,x,z,m=0)=>{let [d,o]=r[0].back(x,z);return d>r[1]-m&&d<r[2]+m&&o>r[3]-m&&o<r[4]+m},any=(list,x,z,m)=>list.some(r=>within(r,x,z,m))
const middle=p=>p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]),bounds=p=>[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))]
const EDGES=[shift(AVENUE,8.4),shift(AVENUE,-8.2)],SQUARES=new Set(['12_11','13_11','12_12','13_12','14_12','14_11'])
const byWall=(x,z)=>EDGES.some(l=>l.some((q,i)=>{if(!i)return false;let [a,b]=l[i-1],u=q[0]-a,v=q[1]-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);return x>6550&&x<6766&&hypot(x-a-t*u,z-b-t*v)<1.1}))
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||!SQUARES.has(i+'_'+j)||data.avenue)return;data.avenue=true
 let x0=i*500,z0=j*500,mine=(x,z)=>x>=x0&&x<x0+500&&z>=z0&&z<z0+500
 data.B=data.B.filter(b=>!any(EMPTY,...middle(b[2])));for(let b of ROWS)if(mine(...middle(b[2])))data.B.push(Object.assign([...b],{paint:b.paint,draw:b.draw}))
 while(data.ground.length<GROUND.length)data.ground.push([[],[]])
 CITY.carve(data.ground,[x0,z0,x0+500,z0+500],LAID.filter(([,p])=>{let b=bounds(p);return b[0]<x0+500&&b[2]>x0&&b[1]<z0+500&&b[3]>z0}))
 for(let kind of ['walls','cars','lamps'])if(data[kind])data[kind]=data[kind].filter(r=>!any(EMPTY,r[0],r[1])&&!any(BARE,r[0],r[1])&&!(kind==='walls'&&(byWall(r[0],r[1])||any(NOWALL,r[0],r[1]))))
 data.trees=(data.trees||[]).filter(r=>!any(BARE,r[0],r[1],1.6)&&!byWall(r[0],r[1])&&!PLANTED.some(t=>hypot(t[0]-r[0],t[1]-r[1])<3))
 data.trees.push(...PLANTED.filter(t=>mine(t[0],t[1])));(data.cars??=[]).push(...CARS.filter(c=>mine(c[0],c[1])))
 data.local=[...(data.local||[]),...PARTS.filter(p=>mine(p[0],p[1]))]})
}
