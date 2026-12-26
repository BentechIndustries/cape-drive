'use strict' // keeps the names of the functions below out of the game's own
// Newlands Stadium from its short sides: the Jan Pickard Stand along Kelvin Road with the blocks at both ends of it, one of
// them the main entrance, and the back of the Danie Craven Stand to the south with the corners beside it. Read off Street View
// and pictures from above, which were only looked at. Called by city/newlands-rugby.js, after city/newlands-rugby-outside.js.
{
const {Y,P,N,S,CORNERS,shop,wall,flat,end,bar,strut,glass,windows,suites,gate,pieces}=CITY.rugby,{pane,line2,walls,lid,solid,box4,hip,lettered}=CITY.rugby.outside,{face,up,down}=CITY.standKit
const CREAM=0xe9e4d8,WHITE=0xefeee9,CONCRETE=0xa7a49b,GREY=0x8b8982,DARK=0x22282c,TAN=0xb9ab94,BRICK=0x8a4a3c,WOOD=0x4a2c20,ROOF=0xd8cbb9,CREAMROOF=0xd9d4bb,BLUE=0x5f86b4,SILL=0xdcd6c6
const ROAD=-1.8,MID=35.9 // the level of Kelvin Road, and the middle of the stand on it
const find=(q,u,v)=>{let best=null,least=1;for(let R of walls(q)){let [x,z]=P(u,v),a=R.at(R.len/2,0),d=Math.hypot(a[0]-x,a[1]-z);if(d<least){least=d;best=R}}return best}
// small windows in pairs, one pair over the other. ts: the middle of each pair
const pairs=(R,ts,ys)=>{for(let t of ts)for(let y of ys){let s=shop(R,t,0);for(let k of [-.55,.55])pane(s,R,t+k-.45,t+k+.45,.03,y,y+1,2,2);bar(s,R,t-1.05,t+1.05,0,.1,y-.09,y,SILL)}}

// ---------------------------------------------------------------- the Jan Pickard Stand: gates below, three rows of windows above
function kelvin(){
 const L=37.6,LINES=[-4.3,-.1,2.2,6.4,11.55,13.6,18.5,23.25,25.2,30.1],o=N.out
 for(let m of [0,1]){let X=(a,b)=>m?[2*MID-b,2*MID-a]:[a,b]
  for(let k=1;k<LINES.length;k++){let [a,b]=X(LINES[k-1],LINES[k]),s=shop(N,(a+b)/2,L),slab=k===3
   if(slab){bar(s,N,a,b,L-.4,L+.35,1.2,22.7,CREAM);bar(s,N,a,b,L-.4,L+.35,-5,1.2,TAN);{let r=N,t=(a+b)/2;face(s,Array.from({length:14},(_,i)=>{let [x,z]=r.at(t+.62*Math.cos(i/7*Math.PI),L+.37);return [x,Y+20.4+.62*Math.sin(i/7*Math.PI),z]}),DARK,o)}continue}
   // the hall behind the gates
   wall(s,N,a,b,L-4,-5,4.3,0x3f3e3a,o);flat(s,N,a,b,L-4,L,4.3,4.3,0x77746b,down);bar(s,N,a,b,L-3,L-2.6,3.6,4.3,0x8d8a80)
   if(b-a>1.9)gate(s,N,a+.2,b-.2,L-.3,ROAD,2.85)
   // a white wall with sliding windows, a slot with slanting grey sheet and dark glass, and two more floors
   if(b-a>2.4)windows(s,N,a,b,L,4.3,9.1,CREAM,[b-a>4?(b-a)/2:b-a,1.77/(b-a>4?(b-a)/2:b-a),1.55,2.95],4.8,o,.4);else wall(s,N,a,b,L,4.3,9.1,CREAM,o)
   flat(s,N,a,b,L,L-.9,9.1,9.9,0x8f9293,up,12);wall(s,N,a,b,L-.9,9.9,11.7,0x262d31,o);flat(s,N,a,b,L-.9,L,11.7,11.7,GREY,down);for(let t=a+1.2;t<b;t+=1.3)bar(s,N,t-.04,t+.04,L-.9,L-.8,9.9,11.7,0x8f9293)
   wall(s,N,a,b,L,11.7,14.4,CREAM,o);if(b-a>2.4&&k!==5)windows(s,N,a,b,L,14.4,22.7,CREAM,[1.6,.58,1.5,3],4.15,o,.2);else wall(s,N,a,b,L,14.4,22.7,CREAM,o)}
  for(let v of LINES){let [a]=X(v,v),s=shop(N,a,L);bar(s,N,a-.22,a+.22,L-.7,L-.02,-5,4.3,0xb1aea3);bar(s,N,a-.22,a+.22,L-3.4,L-2.9,-5,4.3,0x8d8a80)}}
 // the middle: white panels between concrete columns, a glass door, brick piers
 let a=30.1,b=2*MID-a,s=shop(N,MID,L),w=(b-a)/3;wall(s,N,a,b,L-1.2,-5,4.3,0x5a5850,o);flat(s,N,a,b,L-1.2,L,4.3,4.3,GREY,down);wall(s,N,a,b,L,4.3,22.7,WHITE,o)
 for(let k=0;k<=3;k++){let t=a+k*w;bar(s,N,t-.25,t+.25,L-.3,L+.35,-5,22.7,CONCRETE);if(k%3)for(let y of [8,13.2,18.4]){end(s,N,t-.25,[[L+.35,y],[L+1,y+1.6],[L+.35,y+1.6]],CONCRETE,N.less);end(s,N,t+.25,[[L+.35,y],[L+1,y+1.6],[L+.35,y+1.6]],CONCRETE,N.along);flat(s,N,t-.25,t+.25,L+.35,L+1,y,y+1.6,CONCRETE,down);flat(s,N,t-.25,t+.25,L+.35,L+1,y+1.6,y+1.6,CONCRETE)}}
 for(let y of [6.9,12.2,17.4])bar(s,N,a,b,L-.1,L+.2,y,y+.5,CONCRETE)
 bar(s,N,a,b,L-.2,L+.25,.9,2.15,WHITE);glass(s,N,a+w+.4,b-w-.4,L-.9,ROAD,.85,o,1.2);for(let [p,q] of [[a+.25,a+w-.3],[b-w+.3,b-.25]]){wall(s,N,p,q,L-.5,-5,.9,BRICK,null,20)}
 wall(s,N,a,b,L-.4,2.15,4.3,0x2b3338,o)}
lettered([169,MID],40,N,31.6,40.2,37.87,1,1.05,'JAN PICKARD STAND','#efeee9','#33383b')

// ---------------------------------------------------------------- the main entrance and the block over it, and its mirror image at the other end
const FLOORS=[9.8,13.4,17.1,21.1],TOP=23.2
const WESTERN=[[135.4,-5.5],[135.4,-34],[150.4,-32.4],[164.3,-16.1],[164.3,-5.5]],EASTERN=[[141,84],[143,77.3],[164,77.3],[164.3,87],[158.8,92.5],[143.4,111.6],[140.6,111.6]]
function crown(q){lid(q,TOP,CREAMROOF,up,12);for(let R of walls(q)){let s=shop(R,R.len/2,0);bar(s,R,-.3,R.len+.3,-.1,.45,TOP-.75,TOP+.05,0xe3dccb,12)}}
const body=(R,y0=4)=>wall(shop(R,R.len/2,0),R,0,R.len,0,y0,TOP,CREAM,R.out)
const foot=(R,col=CREAM)=>wall(shop(R,R.len/2,0),R,0,R.len,0,-5,4,col,R.out)
function redDoor(R,t,g){let s=shop(R,t,0);wall(s,R,t-.5,t+.5,.03,g,g+2.05,0xa3322b,R.out,21);bar(s,R,t-.7,t+.7,0,.15,g+2.1,g+2.25,WHITE)}
function entrance(){
 for(let R of walls(WESTERN)){body(R);foot(R)}crown(WESTERN)
 let slant=find(WESTERN,157.35,-24.25),front=find(WESTERN,164.3,-10.8),west=find(WESTERN,142.9,-33.2),L=slant.len,s=shop(slant,L/2,0),g=ROAD+.1
 // eight narrow doors with turnstiles between plaster piers, and a long board without a name over them
 let W0=(L-5)/8;for(let k=0;k<8;k++){let t=2.5+k*W0+W0/2;wall(s,slant,t-.55,t+.55,.03,g-.3,g+2.15,WOOD,slant.out,21)}
 for(let k=0;k<=8;k++){let t=2.5+k*W0;bar(s,slant,t-.22,t+.22,0,.35,-5,g+2.6,TAN)}
 bar(s,slant,2,L-2,0,.5,g+2.6,g+3.9,WHITE);for(let [p,q] of [[.15,2.1],[L-2.1,L-.15]])gate(s,slant,p,q,.06,g,2.5)
 for(let k=0;k<4;k++){let t=2.6+k*(L-5)/4;pane(s,slant,t,t+(L-5)/4-.5,.03,5.2,7.3,7,3)}
 pairs(slant,[2.2,5.6,9,12.4,15.8,19.2],FLOORS)
 // Kelvin Road: a blue double gate, and steps up to a red door beside a brick wall
 if(front){let a=shop(front,5,0);gate(a,front,.7,4.4,.06,ROAD,2.75);gate(a,front,4.6,8.3,.06,ROAD,2.75);wall(a,front,8.5,front.len,.04,-5,3.2,BRICK,front.out,20);redDoor(front,9.6,ROAD+1.6);pairs(front,[1.9,front.len-1.6],FLOORS)
  for(let k=0;k<5;k++)bar(a,front,8.7,10.5,.05,.05+.3*(6-k),-5,ROAD+.32*(k+1),CONCRETE)}
 // the west side, with the porch of the suites
 if(west){let a=shop(west,8,0),G=-1.3;pairs(west,[2,6.2,10.4,13.6],FLOORS);gate(a,west,.4,3.6,.06,G,2.6);bar(a,west,3.7,4.4,0,.4,-5,G+3,TAN)}
 porch()}
// four brick steps that end short of the kerb, tan columns, blue doors and a low hipped roof
const PORCH=box4(141,147,-34.5,-32.6)
function porch(){let g=-.9,s=store('shell',...P(144,-35));solid(PORCH,-3,g+.05,BRICK,{type:20})
 let R=walls(PORCH).find(R=>{let a=R.at(0,0),b=R.at(R.len,0),c=P(144,-34.5);return Math.hypot((a[0]+b[0])/2-c[0],(a[1]+b[1])/2-c[1])<.3});if(!R)return
 for(let k=0;k<3;k++)bar(s,R,.6,R.len-.6,0,.2*(3-k),-3,g-.12*(4-k)+k*.05+.1,BRICK,20)
 for(let t of [.25,2,4,R.len-.25])for(let d of [-.3])bar(s,R,t-.18,t+.18,d-.18,d+.18,g,g+2.7,TAN)
 wall(s,R,.1,R.len-.1,-1,g,g+2.7,CREAM,R.out);glass(s,R,1.6,4.4,-.97,g+.05,g+2.3,R.out,.7,0x2c4a6c)
 solid(box4(140.8,147.2,-34.75,-32.6),g+2.7,g+3.6,0xe3dcb8,{bottom:true});hip(box4(140.8,147.2,-34.75,-32.6),g+3.62,1.1,CREAMROOF,.2)}
lettered([144,-34.75],16,line2([140.8,-34.75],[147.2,-34.75]),.5,5.9,.03,1.95,.5,"PRESIDENT'S SUITE",'#e3dcb8','#33383b')
function northeast(){
 for(let R of walls(EASTERN)){body(R);foot(R)}crown(EASTERN)
 let front=find(EASTERN,164.15,82.15),turn=find(EASTERN,161.55,89.75),slant=find(EASTERN,151.1,102.05)
 if(front){let a=shop(front,5,0);gate(a,front,3.2,6.2,.06,ROAD,2.75);gate(a,front,6.4,9.4,.06,ROAD,2.75);redDoor(front,1.4,ROAD+1.6);for(let k=0;k<5;k++)bar(a,front,.5,2.3,.05,.05+.3*(6-k),-5,ROAD+.32*(k+1),CONCRETE);bar(a,front,2.9,9.5,.02,.2,2,4.6,WHITE);wall(a,front,3.1,9.3,.23,2.2,4.4,0xc9ccca,front.out);pairs(front,[2,front.len-2],FLOORS)}
 if(turn)pairs(turn,[2,5.6],FLOORS)
 if(slant){let L=slant.len,a=shop(slant,L/2,0);for(let t=1;t<L-3.4;t+=3.6)gate(a,slant,t,t+3.2,.06,ROAD,2.7);pairs(slant,[2.4,6.4,10.4,14.4,18.4,22.4].filter(t=>t<L-1.4),FLOORS);for(let t=1.2;t<L-5;t+=5)pane(a,slant,t,t+4,.03,5.2,7.2,6,3)}}
CORNERS.northwest=[WESTERN,TOP,entrance];CORNERS.northeast=[EASTERN,TOP,northeast]
CITY.rugby.more.push([1,PORCH,()=>{},CREAMROOF])

// ---------------------------------------------------------------- the back of the Danie Craven Stand: a concrete frame, and white rooms hung on it
const BACK=49.6,INNER=47.1
function danie(){
 const a=-7,b=79.35,o=S.out,LINES=[-7,-.9,5.2,11.4,18.1,24.8,31.5,38.7,45,51.3,57.4,63.6,68.8,74,79.35]
 for(let k=1;k<LINES.length;k++){let t=LINES[k-1],q=LINES[k],s=shop(S,(t+q)/2,BACK),hung=q<11.5||t>63.5,tower=k===7,g=low(S,(t+q)/2,BACK)
  // rails on open floors; a dark passage behind them, and blue gates at the ground
  for(let f=0;f<5;f++){let y=f?3.2+3.5*f:-3,y1=6.7+3.5*f;windows(s,S,t,q,INNER,y,Math.min(y1,20.5),0x8f8d85,[2.9,.5,.9,2.5],f?3.5:Math.min(y1,20.5)-y,o,f*.17);if(f&&!tower){bar(s,S,t,q,INNER,f%2?BACK:INNER+.6,y-.35,y,CONCRETE)}}
  if(!tower)gate(s,S,t+.5,q-.5,BACK-.6,g,2.6)
  // a pillar with a haunched bracket that carries what hangs above
  bar(s,S,t-.3,t+.3,BACK-.9,BACK-.1,-3,17,0xb5b2a8);for(let [e,out] of [[t-.3,S.less],[t+.3,S.along]])end(s,S,e,[[INNER,16],[BACK-.1,17],[BACK+(hung?.9:.1),20.2],[INNER,20.2]],0xb5b2a8,out);flat(s,S,t-.3,t+.3,BACK-.1,BACK+(hung?.9:.1),17,20.2,0xb5b2a8,o)
  if(hung){flat(s,S,t,q,INNER,BACK+.9,20.5,20.5,GREY,down);windows(s,S,t,q,BACK+.9,20.5,31.7,WHITE,k%3===2?[q-t,.3,1.1,2.5]:[q-t,.62,1.1,2.5],3.73,o,.4);flat(s,S,t,q,INNER,BACK+.9,31.7,31.7,0xb3aea2);for(let [e,out] of [[t,S.less],[q,S.along]])if([-7,63.6].includes(e)||[11.4,79.35].includes(e))end(s,S,e,[[INNER,20.5],[BACK+.9,20.5],[BACK+.9,31.7],[INNER,31.7]],WHITE,null)}
  else if(!tower){windows(s,S,t,q,INNER,20.5,31.6,WHITE,[3.1,.55,1.1,2.5],3.7,o,.4);flat(s,S,t,q,INNER,BACK,20.2,20.2,0x7f8f7c)}}
 {let s=shop(S,35,BACK),q=[31.5,38.7];bar(s,S,...q,INNER,51,-3,33.5,WHITE);for(let y=3;y<31;y+=3.5)for(let t of [33,35.7])pane(s,S,t,t+1.5,51.03,y,y+1.3,3,2);gate(s,S,33.4,36.8,51.05,low(S,35,51.5),2.4)}
 // steel over the terrace in front of the west bay
 {let s=shop(S,2,52),y=20.9;for(let t=-6;t<11.5;t+=2.9)strut(s,S,[t,BACK+.9,y],[t,BACK+4,y],.14,0x8f9391);for(let d of [2.4,4])strut(s,S,[-6.4,BACK+d,y+.14],[11.4,BACK+d,y+.14],.12,0x8f9391)}}
const low=(R,t,d)=>gnd(...R.at(t,d))-Y
// the corner tower with its box on top, and the block at the other end
const STAIRS=box4(-50.3,-41.8,-13.4,-7),SOUTHEAST=[[-14,91.5],[-14,97.3],[-24.9,107],[-35,97],[-42,97],[-42,79.6],[-24,79.6]]
function stairs(){for(let R of walls(STAIRS)){let s=shop(R,R.len/2,0);wall(s,R,0,R.len,0,-3,34.8,WHITE,R.out);bar(s,R,-.1,R.len+.1,0,.15,32.2,32.5,SILL);if(R.len<7||R.out[0]*N.out[0]+R.out[2]*N.out[2]<.5)for(let y=4.4;y<31;y+=3.4)for(let t of R.len>7?[2,R.len-2.8]:[R.len/2-.4])pane(s,R,t,t+.8,.03,y,y+.9,2,2)}lid(STAIRS,34.8,0xb3aea2)}
function southeast(){let h=24;for(let R of walls(SOUTHEAST)){let s=shop(R,R.len/2,0);wall(s,R,0,R.len,0,-3,6.3,CREAM,R.out);R.len>3?windows(s,R,0,R.len,0,6.3,h-1.6,WHITE,[3.1,.4,1.1,2.3],3.4,R.out):wall(s,R,0,R.len,0,6.3,h-1.6,WHITE,R.out);bar(s,R,-.2,R.len+.2,-.1,.5,h-1.6,h,ROOF,12)}lid(SOUTHEAST,h,ROOF,up,12)}
CORNERS.stairs=[STAIRS,34.8,stairs];CORNERS.southeast=[SOUTHEAST,24,southeast]

// ---------------------------------------------------------------- inside: the balconies go round the southern corners on a slant, below a box of plain boards
function bowlCorner(p,q,box,col){let r=line2(p,q),R=r.out[0]*S.out[0]+r.out[2]*S.out[2]>0?r:line2(q,p);suites(R,0,R.len,0,11.1,3,3.15,1.7,WHITE);let s=shop(R,R.len/2,1);wall(s,R,0,R.len,1.7,box[0][1]<0?6.3:-3,10.8,CREAM,R.front)
 solid(box,21.5,30.6,col,{bottom:true});for(let W of walls(box)){if(W.len<6)continue;wall(shop(W,W.len/2,0),W,.8,W.len-.8,.04,23,29.6,0xc4c8cf,W.out)}}
CITY.rugby.corners=()=>{bowlCorner([-20.4,-4.7],[-14.4,-10.9],[[-24,-1.6],[-7.7,-1.6],[-8,-14],[-14,-13.9],[-24,-3.9]],0x3a4f92);bowlCorner([-23.5,79.8],[-14.2,90],[[-24.8,78],[-7.2,77.7],[-8.2,90],[-14,91.4],[-24.8,80]],0xa93b38)}
// the rails on two floors of the south side, drawn close by
for(let [a,b] of [[-7,31.5],[38.7,79.35]])pieces.push([-49,(a+b)/2,35,()=>{for(let f of [1,3])wall(store('rail',...S.at((a+b)/2,BACK)),S,a,b,BACK-.05,3.2+3.5*f,4.25+3.5*f,0x8f9391,null,17)}])
// paving in front of the gates, as far as the kerbs
const LAID=[[[135.4,-34],[150.4,-32.4],[162.7,-34.6],[135.4,-36.2]],[[150.4,-32.4],[164.3,-16.1],[171.1,-16.1],[171.2,-35],[162.7,-34.6]],[[164.3,-16.1],[164.3,-5.5],[171.1,-5.5],[171.1,-16.1]],
 [[164,77.3],[171.1,77.3],[171.2,101],[158.8,92.5],[164.3,87]],[[158.8,92.5],[171.2,101],[166,111],[143.4,111.6]],[[-42,-24],[-52,-31.4],[-60,-32.6],[-60,-14],[-42,-13.4]]]
CITY.rugby.after.push((data,mine,box)=>{while(data.ground.length<GROUND.length)data.ground.push([[],[]]);CITY.carve(data.ground,box,LAID.map(q=>[4,q.map(p=>P(...p))]))})
Object.assign(CITY.rugby.outside,{kelvin,danie})
}
