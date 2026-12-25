'use strict' // keeps the names of the functions below out of the game's own
// Rondebosch: St Paul's church with its war memorial and lychgate, the fountain at Belmont Road, and St Thomas's church.
// Outlines are those of the map. Roofs were traced from aerial pictures, and fronts and proportions follow photographs and
// Street View of September and October 2026. Heights are estimates. None of the pictures are in the game.
// Loaded after city/landmarks.js, whose tools it uses, and applied when the squares arrive.
{
const {grid,at3,ahead,aside,up,face,glazed,box_,turned,opening,strip,ledge,look,mass,rose,bar,stones,hood,tracery,cross,level}=CITY.mason
const {sin,cos,PI,hypot}=Math
const STONE=0x8a6a49,TONES=[0x9c6c3f,0x74543a,0xb48b58,0x684a37,0xa67c4e,0x8f7553],DRESSED=0xb7a482,SLATE=0x65645f,LEAD=0x3b3a38
const wall=g=>({x:g.at(0,0)[0],z:g.at(0,0)[1],nx:g.uz,nz:-g.ux}) // the wall that the grid g stands on
const lancet=(g,a,y,w,h,{b=0,stone=DRESSED,nx=1,ny=4,rim=.18,head=true}={})=>{let [x,z]=g.at(a,b);opening(x,z,y,w,h,g.uz,-g.ux,stone,{round:'point',nxw:nx,nyw:ny,bar:LEAD,rim});if(head)hood(x,z,y,w,h,g.uz,-g.ux,stone,true,.16)}
const DOWN=[0,-1,0],EAVES=0x54402f
// the boards under an eave, so that no sky shows between it and the wall: over [a0,a1] and [b0,b1], seen from below
const soffit=(f,a0,a1,b0,b1,y,colour=EAVES)=>face('trim',[at3(f,a0,b0,y),at3(f,a1,b0,y),at3(f,a1,b1,y),at3(f,a0,b1,y)],DOWN,colour)
const hip=(f,a0,a1,b0,b1,y,...more)=>{CITY.mason.hip(f,a0,a1,b0,b1,y,...more);soffit(f,a0,a1,b0,b1,y)}
// a gable whose coping also has an underside and lower ends
const gable=(g,w,y0,y1,rise,t,colour,type,cope)=>{CITY.mason.gable(g,w,y0,y1,rise,t,colour,type,cope);let h=w/2,k=h+.25,b0=-.22,b1=t+.2
 for(let s of [-1,1]){let P=(x,b,y)=>at3(g,s*x,b,y);face('trim',[P(k,b0,y1-.35),P(k,b1,y1-.35),P(0,b1,y1+rise-.15),P(0,b0,y1+rise-.15)],[-g.ux*s*rise,-h,-g.uz*s*rise],cope);face('trim',[P(k,b0,y1-.35),P(k,b1,y1-.35),P(k,b1,y1+.1),P(k,b0,y1+.1)],aside(g,s),cope)}}
// a sloping roof over [a0,a1] and [b0,b1]: its height at a0 and at a1, with the wall ends below it
const lean=(f,a0,a1,b0,b1,y0,y1,colour,type=11)=>{face('shell',[at3(f,a0,b0,y0),at3(f,a0,b1,y0),at3(f,a1,b1,y1),at3(f,a1,b0,y1)],up,colour,type);soffit(f,a0,a0+Math.sign(a1-a0)*.6,b0,b1,y0)}
const cheek=(f,a0,a1,b,y0,y1,base,out,colour,type=20)=>face('shell',[at3(f,a0,b,base),at3(f,a1,b,base),at3(f,a1,b,y1),at3(f,a0,b,y0)],ahead(f,out),colour,type)
// a buttress in two steps against the wall that g stands on
const buttress=(g,a,h,w=.75,d=1)=>{furniture.push([...g.at(a,-.1),...g.at(a,-d),w/2,false]);box_('trim',g,a,-d/2,-1,w,h*.55+1,d,STONE,20);face('trim',[at3(g,a-w/2,-d,h*.55),at3(g,a+w/2,-d,h*.55),at3(g,a+w/2,-d*.5,h*.72),at3(g,a-w/2,-d*.5,h*.72)],[g.uz,1,-g.ux],DRESSED);box_('trim',g,a,-d/4,h*.5,w,h*.35,d/2,STONE,20);face('trim',[at3(g,a-w/2,-d/2,h*.85),at3(g,a+w/2,-d/2,h*.85),at3(g,a+w/2,0,h),at3(g,a-w/2,0,h)],[g.uz,1,-g.ux],DRESSED)
 for(let s of [-1,1])for(let [e,y] of [[d,.55],[d/2,.85]])face('trim',[at3(g,a+s*w/2,-e,h*y),at3(g,a+s*w/2,-e/2,h*y),at3(g,a+s*w/2,-e/2,h*(y+.16))],aside(g,s),STONE,20)}

// two slopes over [a0,a1] and [b0,b1] with the ridge along b, and a wall under it at the ends named in `ends` (-1 for b0, 1 for b1), o behind the edge
function ridge(f,a0,a1,b0,b1,y,rise,colour,{ends=[],type=11,wall:c=STONE,o=.25,over=.3}={}){
 let m=(a0+a1)/2,drop=over*rise/(m-a0)
 for(let s of [-1,1]){let e=s<0?a0-over:a1+over;face('shell',[at3(f,e,b0,y-drop),at3(f,e,b1,y-drop),at3(f,m,b1,y+rise),at3(f,m,b0,y+rise)],[f.ux*s*rise,m-a0,f.uz*s*rise],colour,type);soffit(f,e,s<0?a0+.1:a1-.1,b0,b1,y-drop)}
 for(let e of ends){let b=e<0?b0+o:b1-o;face('shell',[at3(f,a0,b,y),at3(f,a1,b,y),at3(f,m,b,y+rise)],ahead(f,e),c,20)
  for(let s of [-1,1]){let k=s<0?a0-over:a1+over,B=e<0?b0:b1;face('trim',[at3(f,k,B,y-drop-.16),at3(f,m,B,y+rise-.16),at3(f,m,B,y+rise),at3(f,k,B,y-drop)],ahead(f,e),0x6e4a38)
   face('trim',[at3(f,k,B,y-drop-.02),at3(f,m,B,y+rise-.02),at3(f,m,b-e*.1,y+rise-.02),at3(f,k,b-e*.1,y-drop-.02)],[-f.ux*s*rise,a0-m,-f.uz*s*rise],EAVES)}}}

// ================================================================ St Paul's: brown sandstone under slates. The front of 1875 with the bell, the choir and
// chapels by William White of 1884, and the porch of 1962. a runs along the front, b from the porch to the altar.
const PAUL=grid(7811.7,5057.55,.948,.318),MID=-.45
function stPaul(){
 let f=PAUL,front=look(f,MID,4.2,0),NAVE=8.6,RISE=5.4,n0=-4.5,n1=3.6
 level(gnd(...f.at(0,4)))
 // the nave and its aisles
 mass(f,n0,n1,4.7,30,-4,NAVE,STONE,{type:20,top:null,sides:[1,2,3]})
 hip(f,n0-.3,n1+.3,4.6,30.2,NAVE-.1,RISE,SLATE,11,0,0,STONE)
 for(let [s,edge,far,out] of [[-1,-7.2,-9,2],[1,6.3,8.1,3]]){
  let inner=s<0?n0:n1
  for(let [e,b0,b1] of [[edge,4.2,25.1],[far,25.1,30.2]]){
   let w=mass(f,Math.min(e,inner),Math.max(e,inner),b0,b1,-4,4.7,STONE,{type:20,top:null,sides:[0,1,out]})
   lean(f,e+s*.35,inner,b0,b1,4.55,7.1,SLATE);for(let [b,o] of [[b0,-1],[b1,1]])cheek(f,e,inner,b,4.7,7.05,4.6,o,STONE)
   let g=look(f,e,(b0+b1)/2,out),long=b1-b0>8,porch=s>0&&long;ledge(w[out].x,w[out].z,b1-b0,w[out].nx,w[out].nz,4.3,.3,.18,DRESSED)
   stones(w[out],.2,4.2,.8,TONES)
   for(let i=0,n=long?5:2;i<n;i++){let a=((i+.5)/n-.5)*(b1-b0);if(!(porch&&i===2))lancet(g,a,1.5,.6,2)}
   if(long)for(let i=0;i<=5;i++){if(porch&&(i===2||i===3))continue;buttress(g,(i/5-.5)*(b1-b0-.8),3.9,.6,.7)}}
  // small round lights above the aisles
  let g=look(f,inner,17,out);for(let i=0;i<5;i++){let [x,z]=g.at((i-2)*4.7,0);rose(x,z,7.75,.3,[g.uz,-g.ux],DRESSED,3)}
  // the front of the aisle, with a lancet and a heavy corner
  let h=look(f,(edge+inner)/2,4.2,0);lancet(h,0,1.5,.75,2.5);buttress(look(f,edge-s*.4,4.2,0),0,4.2);buttress(look(f,edge,4.7,out),0,4.2)
  bar(at3(f,edge+s*.4,4.1,4.75),at3(f,inner,4.1,7.3),.26,DRESSED);buttress(look(f,inner-s*.1,4.2,0),0,7.4,.8,1.1)}
 // the front of the nave
 gable(front,n1-n0,-4,NAVE,RISE+.15,.6,STONE,20,DRESSED)
 stones({...wall(front),l:13},.2,8.4,.9,TONES,(t,y)=>Math.abs(t)<2.3||y>4.3&&Math.abs(t)>4)
 // the turret grows out of the wall in three stages. The bell hangs in an open arch.
 {let g=look(f,MID,3.6,0),t=b=>look(f,MID,b,0),D=1.5
  mass(g,-1.85,1.85,0,D,-1,10,STONE,{type:20,top:DRESSED});stones({...wall(g),l:3.7},5,9.7,1.4,TONES,(u,y)=>Math.abs(u)<.6&&y>7.4&&y<9.2)
  box_('trim',g,0,.7,9.9,3.95,.22,D+.25,DRESSED);lancet(g,0,8,.62,1.05,{ny:2})
  mass(g,-1.6,1.6,.12,D-.12,10,12.7,STONE,{type:20,top:DRESSED});stones({...wall(t(3.72)),l:3.2},10.2,12.5,1.4,TONES)
  for(let s of [-1,1]){box_('shell',g,s*1.02,.75,12.7,.85,2.5,1.1,STONE,20);face('trim',[at3(g,s*1.6,.12,12.7),at3(g,s*1.6,D-.12,12.7),at3(g,s*1.42,D-.2,13.5),at3(g,s*1.42,.2,13.5)],[g.ux*s,.5,g.uz*s],DRESSED)}
  // the arch: two leaning blocks close it above the bell
  for(let [b,o] of [[.2,-1],[1.3,1]])for(let s of [-1,1])face('shell',[at3(g,s*1.44,b,15.1),at3(g,s*.6,b,14.2),at3(g,s*.42,b,14.85),at3(g,0,b,15.4),at3(g,0,b,16.2),at3(g,s*1.2,b,16.2)],ahead(g,o),STONE,20)
  for(let s of [-1,1]){for(let [a0,y0,a1,y1] of [[.6,14.2,.42,14.85],[.42,14.85,0,15.4]])face('shell',[at3(g,s*a0,.2,y0),at3(g,s*a0,1.3,y0),at3(g,s*a1,1.3,y1),at3(g,s*a1,.2,y1)],[-g.ux*s,-1,-g.uz*s],DRESSED)
   face('shell',[at3(g,s*1.44,.2,15.1),at3(g,s*1.44,1.3,15.1),at3(g,s*1.2,1.3,16.2),at3(g,s*1.2,.2,16.2)],[g.ux*s,.2,g.uz*s],DRESSED)}
  hood(...g.at(0,.2),12.8,1.1,2.5,g.uz,-g.ux,DRESSED,true,.14)
  mass(g,-1,1,.2,1.3,16.2,17.1,STONE,{type:20,top:null});box_('trim',g,0,.75,16.1,2.5,.2,1.35,DRESSED);gable(look(g,0,.2,0),2,17.1,17.1,1.2,1.1,STONE,20,DRESSED)
  let [x,z]=g.at(0,.75);turned('trim',x,z,[[.36,13.2],[.3,13.4],[.2,13.85],[.05,14]],10,0x2f3330);bar(at3(g,-.7,.75,14.05),at3(g,.7,.75,14.05),.1,0x3a2c20);cross(g,0,.75,18.4,1,LEAD)}
 // the porch: brown brick, a tall red door under a pointed arch, a lower wing on each side
 {let g=look(f,0,0,0),BRICK=0x8b6b4d,TILE=0x77604f,EDGE=0xc9c4b6
  mass(g,-2.5,2.5,.4,3.7,-4,4.4,BRICK,{type:6,top:null,sides:[2,3]});gable(g,5,-4,4.4,3,.45,BRICK,6,EDGE)
  hip(g,-2.75,2.75,.5,3.75,4.35,3.05,TILE,11,0,0,BRICK)
  let q=g.at(0,0);opening(...q,.25,2,3.5,g.uz,-g.ux,EDGE,{round:'point',glass:false,dark:0x2a1512,rim:.3})
  for(let s of [-1,1]){let h=look(g,s*.5,-.13,0);box_('trim',g,s*.5,-.14,.25,.94,1.95,.06,0x7c2320);for(let y of [.7,1.75])box_('trim',h,0,-.06,y,.8,.07,.03,0x241513)}
  glazed('trim',[[-.95,2.28],[.95,2.28],[.62,2.95],[0,3.55],[-.62,2.95]].map(([a,y])=>at3(g,a,-.13,y)),[g.uz,0,-g.ux],6,3,0x4a1a18,.05)
  lancet(g,0,5,.42,.85,{stone:EDGE,ny:2,head:false})
  for(let s of [-1,1]){let e=s*4,i=s*2.5;mass(g,Math.min(e,i),Math.max(e,i),1.1,4.2,-4,2.5,BRICK,{type:6,top:null,sides:[0,s<0?2:3]})
   let v=e+s*.3;face('shell',[at3(g,v,.8,2.4),at3(g,i,.8,2.4),at3(g,i,2.6,4.4)],[g.uz,1,-g.ux],TILE,11);face('shell',[at3(g,v,.8,2.4),at3(g,v,4.2,2.4),at3(g,i,4.2,4.4),at3(g,i,2.6,4.4)],[g.ux*s,1,g.uz*s],TILE,11);let [x,z]=g.at(s*3.25,1.1);opening(x,z,1,.36,.8,g.uz,-g.ux,EDGE,{round:false,nxw:1,nyw:2,bar:LEAD,rim:.08})
   let w=look(g,e,2.6,s<0?2:3);opening(...w.at(0,0),.9,1.9,1.2,w.uz,-w.ux,EDGE,{round:false,nxw:4,nyw:1,bar:0x5a2a22,rim:.1})}
  // round steps of brick between two low white piers
  let [x,z]=g.at(0,-1.2);for(let i=0;i<3;i++)turned('trim',x,z,[[3.3-i*.45,-1.2],[3.3-i*.45,-.16+i*.14],[.01,-.155+i*.14]],28,i%2?0x94604a:0x9d6a52)
  for(let s of [-1,1]){box_('trim',g,s*3.3,-1.5,-1,.7,1.45,.7,0xd8d4c8);furniture.push([...g.at(s*3.3,-1.5),...g.at(s*3.3,-1.5),.5,false])}}
 // the side door towards Main Road
 {let g=look(f,9.2,13.2,3);mass(f,6.2,9.2,11.45,14.95,-4,2.6,STONE,{type:20,top:null,sides:[0,1]});gable(g,3.5,-4,2.6,1.7,.4,STONE,20,DRESSED);hip(f,6.2,9,11.3,15.1,2.55,1.7,SLATE,11,0,0,STONE);opening(...g.at(0,0),.1,1.3,2.4,g.uz,-g.ux,DRESSED,{round:'point',glass:false,dark:0x4a2119,rim:.22})}
 // the choir between two chapels, three roofs side by side
 for(let [a0,a1,eave,rise,k] of [[-11.3,-3.3,6.6,5.1,0],[-3.3,3.6,6.6,5.9,1],[3.6,8.15,6.6,3.3,2]]){let m=(a0+a1)/2,w=a1-a0,b1=42.35
  hip(f,a0-(k?0:.3),a1+(k===2?.3:0),30.2,b1-.3,eave-.05,rise,SLATE,11,0,0,STONE)
  let s=look(f,m,b1,1),n=look(f,m,30.1,0);gable(s,w,-4,eave,rise,.5,STONE,20,DRESSED);gable(n,w,-4,eave,rise,.4,STONE,20,DRESSED)
  let [p,h,y]=[[2.8,5.2,3.4],[3.4,6.4,3.2],[1.6,3.8,3.4]][k],lights=[3,5,2][k]
  let big=(g,y,p,h)=>{lancet(g,0,y,p,h,{nx:lights*2,ny:7,rim:.3});tracery(...g.at(0,0),y,p,h,g.uz,-g.ux,DRESSED,lights)}
  big(s,y,p,h);if(!k)big(look(f,-7.1,30.1,0),6.7,2.4,3.5)
  stones({...wall(s),l:w},.2,eave,.8,TONES,(t,v)=>Math.abs(t)<p/2+.5&&v>y-.5);for(let e of [-1,1])buttress(s,e*(w/2-.4),5.8);cross(s,0,.25,eave+rise+.3,1.1,DRESSED)}
 {let g=look(f,-11.3,36.2,2),w=mass(f,-11.3,-10.9,30.1,42.35,-4,6.6,STONE,{type:20,top:null,sides:[2]});stones(w[2],.2,6.2,.8,TONES);for(let i=0;i<3;i++)lancet(g,(i-1)*3.9,2.2,.8,3);for(let i=0;i<4;i++)buttress(g,(i-1.5)*3.9,5.6)}
 mass(f,7.8,8.15,30.1,42.35,-4,6.6,STONE,{type:20,top:null,sides:[3]})
 // the vestry: a low wing under a metal roof
 {let w=mass(f,8.1,12.95,30.1,39.3,-4,2.9,STONE,{type:20,top:null,sides:[0,1,3]}),g=look(f,12.95,34.7,3);lean(f,13.2,8.1,29.9,39.5,2.8,4.4,0x8d8f8c,21);for(let [b,o] of [[30.1,-1],[39.3,1]])cheek(f,12.95,8.1,b,2.9,4.35,2.8,o,STONE);for(let [b,s] of [[30.1,0],[39.3,1]]){let q=look(f,10.6,b,s);stones({...wall(q),l:4.6},.2,2.6,.8,TONES);for(let e of s?[-1.1,1.1]:[0])opening(...q.at(e,0),1,.8,1.3,q.uz,-q.ux,DRESSED,{round:false,nxw:2,nyw:3,bar:LEAD,rim:.12})}for(let a of [-2.8,2.8])for(let e of [-.35,0,.35])opening(...g.at(a+e*1.6,0),1,.36,1.3,g.uz,-g.ux,DRESSED,{round:false,nxw:1,nyw:3,bar:LEAD,rim:.1});opening(...g.at(0,0),.1,1,2.1,g.uz,-g.ux,DRESSED,{round:false,glass:false,dark:0x4a2119,rim:.14});stones(w[3],.2,2.6,.8,TONES)}}

// ---------------------------------------------------------------- the Cross of Sacrifice of 1921, between the church and Main Road
const MEMORIAL=[7817.3,5096]
function memorial(){
 let [x,z]=MEMORIAL,PALE=0xb39a72;level(gnd(x,z))
 turned('trim',x,z,[[2.1,-.6],[2.1,.06],[.01,.065]],24,0xa79a83)
 turned('trim',x,z,[[1.05,0],[1.05,.6],[.98,.66],[.72,.66],[.72,1.36],[.66,1.44],[.36,1.44],[.36,1.56],[.24,1.72],[.19,4.5],[.27,4.6],[.27,4.72],[.12,4.95]],8,PALE,8,PI/8)
 let f=grid(x,z,-.12,.99);box_('trim',f,0,0,4.9,.15,1.05,.13,PALE);box_('trim',f,0,0,5.42,.68,.15,.13,PALE);furniture.push([x,z,x,z,1.1,false])}

// ---------------------------------------------------------------- the lychgate of 1934 and the railings along Main Road
const GATE=grid(7839.1,5033.1,-.12,.993),WOOD=0x5e3b26,OAK=0x74492e
function lychgate(){
 let f=GATE,W=1.45,D=2.9;level(gnd(...f.at(0,D/2)))
 for(let s of [-1,1]){for(let b of [.2,D-.2]){box_('trim',f,s*W,b,-.5,.24,3,.24,WOOD);bar(at3(f,s*W,b,1.8),at3(f,s*.75,b,2.45),.14,WOOD);furniture.push([...f.at(s*W,b),...f.at(s*W,b),.2,false])}
  box_('trim',f,s*W,D/2,2.4,.2,.22,D+.9,WOOD);box_('trim',f,s*W,D/2,-.5,.08,1.45,D-.6,OAK);box_('trim',f,s*(W+.42),.1,-.7,.55,1.45,.55,0xb9b19c,20)
  // slates on both sides, seen from below as boards
  let P=(b,k,o)=>at3(f,s*(W+.62)*k,b,2.32+(1-k)*2.05+o)
  face('trim',[P(-.7,1,.1),P(D+.7,1,.1),P(D+.7,0,.1),P(-.7,0,.1)],[f.ux*s,1,f.uz*s],0x6e6a66,11);face('trim',[P(-.7,1,0),P(D+.7,1,0),P(D+.7,0,0),P(-.7,0,0)],[-f.ux*s,-1,-f.uz*s],OAK)
  for(let b of [-.68,D+.68])bar(P(b,1,.02),P(b,0,.02),.2,WOOD)}
 for(let b of [.2,D-.2]){box_('trim',f,0,b,2.4,W*2+.6,.24,.2,WOOD);for(let a of [-1.1,-.55,0,.55,1.1])box_('trim',f,a,b,2.6,.1,1.62*(1-Math.abs(a)/2.07),.1,WOOD)}
 // stone steps up to the churchyard
 for(let i=0;i<9;i++){let b=D+.6+i*.62,h=gnd(...f.at(0,b))-gnd(...f.at(0,D/2));box_('trim',f,0,b,h-.5,2.2,.58,.6,i%2?0xa3967c:0xaea187)}}
// the edge of the churchyard along the pavement
const EDGE=[[7843,5000.4],[7842.4,5010],[7839.6,5031],[7839.1,5035.2],[7838.4,5043],[7836.1,5066],[7834.4,5079],[7832.4,5091],[7829.5,5102]]
const along=[];for(let i=1;i<EDGE.length;i++){let [x,z]=EDGE[i-1],[u,v]=EDGE[i],l=hypot(u-x,v-z),n=Math.ceil(l/3);if(i!==3)for(let k=0;k<n;k++)along.push([x+(u-x)*k/n,z+(v-z)*k/n,x+(u-x)*(k+1)/n,z+(v-z)*(k+1)/n,i>3])}
// and round the back of it to the church
for(let line of [[[7843,5000.4],[7822.8,5001],[7811,5040],[7810.5,5058.2]],[[7829.5,5102],[7812.4,5096.4]]])line.slice(1).forEach(([u,v],k)=>{let [x,z]=line[k],n=Math.ceil(hypot(u-x,v-z)/3);for(let i=0;i<n;i++)along.push([x+(u-x)*i/n,z+(v-z)*i/n,x+(u-x)*(i+1)/n,z+(v-z)*(i+1)/n,z>5060])})
function railing([x,z,u,v,south]){
 let l=hypot(u-x,v-z),nx=-(v-z)/l,nz=(u-x)/l,m=[(x+u)/2,(z+v)/2],base=Math.min(gnd(x,z),gnd(u,v)),low=south?.75:.3
 if(nx<0){nx=-nx;nz=-nz}
 level(base);let g=grid(...m,-nz,nx)
 box_('trim',g,0,0,-.6,l,.6+low,.36,0x9b917d,20);box_('trim',g,0,0,low,l+.02,.07,.44,0xb0a794)
 for(let s of [-1,1])strip('rail',m[0]+nx*.02*s,m[1]+nz*.02*s,l,nx*s,nz*s,low+.07,low+1.2,0x1d2022,17)
 box_('trim',g,-l/2,0,low,.07,1.35,.07,0x1d2022);furniture.push([x,z,u,v,.2,false])}

// ================================================================ the Rondebosch Fountain: a trough on horses' legs round a lamp, cast in Glasgow in 1891, again in 2020
const FOUNTAIN=[7860.4,5041.35],IRON=0x24272b
function fountain(){
 let [x,z]=FOUNTAIN,Y0=Math.max(...[0,1,2,3].map(i=>gnd(x+cos(i*PI/2),z+sin(i*PI/2))));level(Y0+.03)
 let P=(r,t,y)=>[x+r*cos(t),Y0+.03+y,z+r*sin(t)],T_=(shape,n,c=IRON,turn=0)=>turned('trim',x,z,shape,n,c,8,turn)
 T_([[1.62,-.3],[1.62,.02],[.01,.025]],28,0x8f5a4a)
 // four legs with hooves, and between them the low bowls for dogs
 for(let i=0;i<4;i++){let t=PI/4+i*PI/2;for(let [[r,y],[s,h],w] of [[[.98,.66],[1.03,.42],.2],[[1.03,.42],[.86,.2],.13],[[.86,.2],[.93,.06],.12]])bar(P(r,t,y),P(s,t,h),w,IRON)
  let [a,b]=[x+.95*cos(t),z+.95*sin(t)];turned('trim',a,b,[[.12,0],[.08,.14],[.01,.15]],8,IRON)
  let u=t+PI/4,[c,d]=[x+.93*cos(u),z+.93*sin(u)];turned('trim',c,d,[[.13,0],[.31,.13],[.31,.17],[.25,.17],[.01,.1]],14,IRON)}
 T_([[.62,0],[.62,.1],[.52,.16],[.52,.6]],8,IRON,PI/8)
 // the trough. Today it holds plants.
 T_([[.5,.46],[.84,.5],[1.05,.64],[1.13,.78],[1.18,.8],[1.18,.88],[1.08,.88],[1.02,.76]],32)
 T_([[1.04,.78],[.93,.93],[.68,.99],[.3,.96]],18,[0x5d7a34,0x6f8c3c,0x7d9a45])
 // the post: an eight-sided foot, mouldings, an ornate lower shaft, a ring, and a fluted column with a leafy head
 T_([[.36,.8],[.36,1.22],[.4,1.24],[.4,1.32]],8,IRON,PI/8)
 T_([[.38,1.32],[.33,1.42],[.26,1.46],[.27,1.56],[.2,1.64],[.16,1.76],[.18,1.9],[.14,2.02],[.15,2.36],[.21,2.42],[.21,2.52],[.13,2.58]],16)
 T_([[.12,2.56],[.1,4.02],[.15,4.06],[.12,4.14],[.21,4.36],[.23,4.42],[.1,4.5],[.07,4.62],[.14,4.68]],12)
 for(let i=0;i<8;i++){let t=i*PI/4;bar(P(.125,t,2.62),P(.103,t,3.98),.026,0x33373c);bar(P(.13,t,4.16),P(.25,t,4.38),.05,IRON)}
 for(let i=0;i<4;i++){let t=PI/4+i*PI/2;bar(P(.14,t,2.3),P(.3,t,2.42),.045,IRON);bar(P(.3,t,2.42),P(.3,t,2.52),.05,IRON)}
 // the six-sided lantern, wider at the top, under a crown with a cross
 for(let i=0;i<6;i++){let t=i*PI/3,v=t+PI/3,m=t+PI/6,o=[cos(m),.1,sin(m)],p=[P(.13,t,4.7),P(.13,v,4.7),P(.4,v,5.36),P(.4,t,5.36)]
  glazed('trim',p,[cos(m),-.3,sin(m)],1,1,IRON,.03);bar(P(.135,t,4.7),P(.41,t,5.38),.045,IRON);bar(P(.42,t,5.38),P(.42,v,5.38),.06,IRON)
  face('trim',[P(.42,t,5.4),P(.42,v,5.4),P(.33,v,5.58),P(.33,t,5.58)],o,0xd8c58e);face('trim',[P(.33,t,5.58),P(.33,v,5.58),P(.12,v,5.72),P(.12,t,5.72)],[cos(m)*.4,1,sin(m)*.4],0xb7b98f)
  for(let [r,y,s,h] of [[.42,5.4,.33,5.58],[.33,5.58,.12,5.72]])bar(P(r,t,y),P(s,t,h),.035,IRON);bar(P(.42,t,5.38),P(.47,t,5.24),.035,IRON);bar(P(.13,t,5.72),P(.18,t,5.92),.04,IRON)}
 T_([[.13,5.7],[.14,5.8],[.09,5.86],[.02,5.98],[.02,6.2]],8);let f=grid(x,z,.94,.34);box_('trim',f,0,0,6.1,.17,.03,.03,IRON)
 lights9.push([x,z,5.1]);furniture.push([x,z,x,z,1.15,false])}

// ================================================================ St Thomas's on Camp Ground Road: sandstone under orange tiles, with a slim bell turret at the road
const THOMAS=grid(8484.1,5189.25,.985,-.174)
function stThomas(){
 let f=THOMAS,TILE=0x8c4c36,WARM=0x8f7450,WARMS=[0xa88350,0x7a5e40,0xb89765,0x866843,0x9a7649],EAVE=3.7;level(gnd(...f.at(9,0)))
 let o={type:20,top:null},wing=(a0,a1,s,b,eave,rise)=>{ // a wing across the nave, with its gable at b
  mass(f,a0,a1,Math.min(0,b),Math.max(0,b),-4,eave,WARM,{...o,sides:[2,3,s<0?0:1]});ridge(f,a0,a1,Math.min(0,b-.25),Math.max(0,b+.25),eave,rise,TILE,{ends:[s],wall:WARM})
  let g=look(f,(a0+a1)/2,b,s<0?0:1);stones({...wall(g),l:a1-a0},.2,eave,1,WARMS);for(let e of [-1,1])buttress(g,e*((a1-a0)/2-.35),eave*.95);return g}
 mass(f,0,26.6,-4.1,4.1,-4,EAVE,WARM,{...o,sides:[2,3,0,1]});hip(f,.3,27,-4.5,4.5,EAVE-.15,5,TILE,11,0,0,WARM)
 // the round choir, and the flat-roofed vestry round it
 mass(f,26.6,35.2,-7.2,7.1,-4,2.9,0xd9d2c2,{top:0xc6c8c4,sides:[0,1,3]})
 for(let [a,b,s,long,list] of [[30.9,-7.2,0,8.6,[['w',-2.6],['d',0],['w',2.6]]],[30.9,7.1,1,8.6,[['w',-2.4],['w',0],['w',2.4]]],[35.2,-.05,3,14.3,[['w',-5.4],['w',-2.7],['d',0],['w',2.7],['w',5.4]]]]){ // its openings are a guess
  let g=look(f,a,b,s);ledge(...g.at(0,0),long,g.uz,-g.ux,2.75,.22,.16,0xb9ae98);ledge(...g.at(0,0),long,g.uz,-g.ux,-.6,.95,.06,WARM)
  for(let [kind,e] of list)kind==='d'?opening(...g.at(e,0),.1,1,2.1,g.uz,-g.ux,0xb9ae98,{round:false,glass:false,dark:0x5a3323,rim:.12}):opening(...g.at(e,0),1.05,1.5,1.15,g.uz,-g.ux,0xf0ede4,{round:false,nxw:3,nyw:2,bar:0xf0ede4,rim:.1})}
 for(let i=0;i<8;i++){let P=(i,r,y)=>at3(f,28.5+r*sin(i*PI/8),-r*cos(i*PI/8),y),u=(i+.5)*PI/8,n=[f.ux*sin(u)+f.uz*cos(u),0,f.uz*sin(u)-f.ux*cos(u)];face('shell',[P(i,4.1,2),P(i+1,4.1,2),P(i+1,4.1,EAVE+1),P(i,4.1,EAVE+1)],n,WARM,20);face('shell',[P(i,4.5,EAVE+.9),P(i+1,4.5,EAVE+.9),at3(f,28.5,0,EAVE+4.8)],[n[0],1,n[2]],TILE,11);face('trim',[P(i,4,EAVE+.9),P(i+1,4,EAVE+.9),P(i+1,4.5,EAVE+.9),P(i,4.5,EAVE+.9)],DOWN,EAVES)}
 for(let s of [-1,1]){mass(f,26.6,28.5,s<0?-4.1:0,s<0?0:4.1,2,EAVE+1,WARM,{...o,sides:[s<0?0:1]});face('shell',[at3(f,26.5,s*4.5,EAVE+.9),at3(f,28.5,s*4.5,EAVE+.9),at3(f,28.5,0,EAVE+4.8),at3(f,26.5,0,EAVE+4.8)],[-f.uz*s,1,f.ux*s],TILE,11);soffit(f,26.5,28.5,Math.min(s*4,s*4.5),Math.max(s*4,s*4.5),EAVE+.9)}
 for(let [s,b] of [[-1,-13],[1,13.7]]){let g=wing(18.35,26.6,s,b,EAVE,4.9);opening(...g.at(0,0),1.1,2.2,4.2,g.uz,-g.ux,WARM,{round:false,nxw:4,nyw:6,bar:0xd8d6cc,rim:.2})}
 for(let [a0,a1,s,b] of [[3.8,10,-1,-9.7],[8,14.7,1,10.25]]){let g=wing(a0,a1,s,b,3,4.3);for(let e of [-1.5,0,1.5])lancet(g,e,1.4,.62,1.7,{stone:WARM,nx:2,ny:4})}
 // The roof comes down low over an aisle between the wings. Windows in white frames.
 for(let [a0,a1,s,b] of [[10,18.35,-1,-7.3],[14.7,18.35,1,7]]){mass(f,a0,a1,Math.min(s*4.1,b),Math.max(s*4.1,b),-4,2.5,WARM,{...o,sides:[s<0?0:1]});face('shell',[at3(f,a0,b+s*.35,2.4),at3(f,a1,b+s*.35,2.4),at3(f,a1,s*4,4.2),at3(f,a0,s*4,4.2)],[-f.uz*s,2,f.ux*s],TILE,11);soffit(f,a0,a1,Math.min(b-s*.1,b+s*.35),Math.max(b-s*.1,b+s*.35),2.4)}
 for(let [a,b,s,list] of [[2,-4.1,0,[0]],[14.2,-7.3,0,[-2,2]],[4,4.1,1,[0]],[16.5,7,1,[0]]]){let g=look(f,a,b,s);for(let e of list)opening(...g.at(e,0),1,1.6,b*b>20?1.1:1.9,g.uz,-g.ux,0xdedad0,{round:false,nxw:4,nyw:2,bar:0xdedad0,rim:.1})}
 // the front to the road: a star in a round window, and the bell above it
 {let g=look(f,0,0,2),n=[g.uz,-g.ux];gable(g,8.2,-4,EAVE,5.1,.5,WARM,20,WARM);stones({...wall(g),l:7.6},.3,EAVE,.9,WARMS);for(let e of [-1,1])buttress(g,e*3.7,EAVE+.2,.8,1.2)
  let [x,z]=g.at(0,0),R=(r,t,b)=>at3(g,r*sin(t),-b,5.4+r*cos(t)),ring=(r,b,c,k=20)=>face('trim',Array.from({length:k},(_,i)=>R(r,i*2*PI/k,b)),[g.uz,0,-g.ux],c)
  ring(1.3,.07,0xb59c74);ring(.98,.1,0x2b3032);for(let i=0;i<5;i++){let t=i*2*PI/5;face('trim',[R(.12,t,.13),R(.42,t+.42,.13),R(.86,t,.13),R(.42,t-.42,.13)],[g.uz,0,-g.ux],0x8fa9b0)}opening(x,z,7.3,.24,.6,...n,WARM,{round:false,glass:false,rim:.08})
  let D=.9,B=(a0,a1,y0,y1)=>mass(g,a0,a1,-.12,D,y0,y1,WARM,{...o,top:WARM});B(-1.05,1.05,7.9,9.4);B(-.85,-.3,9.4,10.6);B(.3,.85,9.4,10.6)
  for(let [b,e] of [[-.12,-1],[D,1]])face('shell',[at3(g,-.3,b,10.4),at3(g,0,b,10.75),at3(g,.3,b,10.4),at3(g,.85,b,10.6),at3(g,.85,b,11),at3(g,-.85,b,11),at3(g,-.85,b,10.6)],ahead(g,e),WARM,20)
  ridge(g,-.85,.85,-.2,D+.08,11,1.5,0x8d7a5c,{ends:[-1,1],type:8,wall:WARM,o:.08,over:.12});let [u,v]=g.at(0,.4);turned('trim',u,v,[[.2,9.7],[.17,9.9],[.05,10.2]],8,0x2f3330);box_('trim',g,0,.4,10.2,.6,.06,.06,0x3a2c20)}}

// ================================================================
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||data.rondebosch)return
 let build=(name,floors,paint,draw)=>{let b=data.B.find(b=>b[3]===name);if(b&&!b.draw){b[0]=floors;b.paint=paint;b.draw=draw}}
 if(i===17&&j===10){data.rondebosch=true;build("St Thomas's",2,0x8f7450,stThomas)}
 if(i!==15||j!==10)return
 data.rondebosch=true;build("St Paul's",3,STONE,stPaul)
 let put=(x,z,r,draw)=>(data.local??=[]).push([x,z,r,draw])
 put(...FOUNTAIN,3,fountain);put(...MEMORIAL,3,memorial);put(...GATE.at(0,4),7,lychgate)
 for(let r of along)put((r[0]+r[2])/2,(r[1]+r[3])/2,2,()=>railing(r))
 // the name of the road moves over for the fountain
 for(let s of data.signs||[])if(hypot(s[0]-FOUNTAIN[0],s[1]-FOUNTAIN[1])<2.5){s[0]=7867.5;s[1]=5042.4}
 // The map puts trunks where the crowns reach over the pavement. They grow behind the railings. The drive in front of the
 // porch, the way through the gate and the memorial stay clear.
 let rim=z=>{for(let k=1;k<EDGE.length;k++)if(z<=EDGE[k][1])return EDGE[k-1][0]+(EDGE[k][0]-EDGE[k-1][0])*(z-EDGE[k-1][1])/(EDGE[k][1]-EDGE[k-1][1]);return -1e9}
 data.trees=(data.trees||[]).filter(t=>{
  let e=rim(t[1]);if(t[1]>=5000.4&&t[0]>e-1.6&&t[0]<e+4)t[0]=e-1.8
  let [a,b]=PAUL.back(t[0],t[1]),[c,d]=GATE.back(t[0],t[1])
  return !(a>-8.5&&a<8&&b>-13&&b<4||a>-13&&a<14.5&&b>=4&&b<44||Math.abs(c)<2.8&&d>-2&&d<12||hypot(t[0]-MEMORIAL[0],t[1]-MEMORIAL[1])<3.5)})})
}
