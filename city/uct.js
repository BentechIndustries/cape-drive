// The upper campus of the University of Cape Town: the rugby fields of the Green Mile below their wall, the flights of steps above
// them, the plaza on University Avenue, the Sarah Baartman Hall with its portico and colonnades, and the stone buildings
// under tiled roofs around it.
// Outlines, lamps and floodlights come from the map. The rest was set out from aerial pictures and Street View, and sizes
// are estimates. None of the pictures are in the game. Drawn with the tools of city/landmarks.js.
(()=>{
const {grid,at3,ahead,aside,up,face,glazed,box_,turned,column,opening,flat,around,strip,ledge,look,mass,bays,bar,level}=CITY.mason
// a runs out of the front of the hall and down the hill to the east, b across it to the south
const G=CITY.campusGrid=grid(7012.2,4623.8,.981,.195),at=G.at,back=G.back
const STONE=0x9d8a6b,DRESSED=0xcdbd9d,PALE=0xddd3bb,TILE=0x9f553b,MAROON=0x64302b,IVY=0x5a6b38,GRANITE=0xaaa595,TREAD=0xbab4a4,GREEN=0x24493a,SLATE=0x5b5f62

// ---------------------------------------------------------------- the lie of the land
// city/south-landmarks.js levels the avenue and the fields and lowers the slope below the flights of steps drawn here.
const HALL=98.6,AVENUE=92.9,COURT=97,MID=.3
// flights: [from a, its height, to a, its height, number of steps], and level in between
const FRONT=[[5.8,HALL,13,94.75,21],[17.2,94.75,20.7,AVENUE,10]]
const JAMMIE=[[46,92.97,52,90.35,15],[55.5,90.35,61.5,87.75,15],[65,87.75,71,85.15,15]]
// The ground starts to fall before the first step does, so paving carries on level from here: [from a, to a, height]
const HEAD=[36.5,46,92.97],BROW=[111.5,118.5,80.3]
const LOWER=[[118.5,80.3,122.9,78.4,12],[129.3,78.4,137.7,75.95,16]]
// Below Rugby Road: steps to a terrace, whose wall stands on the rugby field, and stairs down along the wall at both ends.
// Set out from an aerial picture; the heights were measured on a photograph taken from the field.
const FIELD=70,TERRACE=74.35,LAND=70.6,WALL=154.2,BACK=150.2,NOTCH=[145.1,-10.9,8] // NOTCH: from a, and between which b, the steps cut into the bank
const DOWN=[[145.3,75.9,150.6,TERRACE,11]],FLIGHTS=[[0,TERRACE,5.2,72.475,13],[6.7,72.475,11.9,LAND,13]] // the stairs: metres from the end of the terrace
const ENDS=[[-1,-12.7,19.7],[1,9.6,13.8]] // each end: which way it goes, where the terrace stops, how far its landing reaches
// The line where the bank is cut away, from north to south: behind the concrete rows, behind the stairs, behind the rows again
const EDGE=[[7176,4487],[7172.6,4525],[7170.2,4552],[7164.9,4600],[7166,4620.7],G.at(BACK,-32.6),G.at(BACK,28.5),[7149.5,4703],[7144.6,4703.3],[7139.8,4725],[7133,4750],[7120.5,4790],[7115.2,4810.4],[7118.5,4811],[7116.5,4820],[7121.5,4828]]
const REACH=7190 // as far east as the cut goes. The ground is level there
const DUG={floor:z=>townGnd(REACH,z),at(x,z){
 let i=1;while(i<EDGE.length-1&&EDGE[i][1]<=z)i++
 let [a,b]=EDGE[i-1],[c,d]=EDGE[i];if(x>a+(c-a)*(z-b)/(d-b))return this.floor(z)
 let [u,v]=G.back(x,z);return u>NOTCH[0]&&u<BACK+.5&&v>NOTCH[1]&&v<NOTCH[2]?this.floor(z):NaN}}
;(CITY.shelves??=[]).push([7115,REACH,EDGE[0][1],EDGE.at(-1)[1],(x,z)=>DUG.at(x,z),(x,z)=>DUG.floor(z)])
// What the flights and floors look like to feet and wheels: slopes that reach down to the ground.
let floors=false
function carry(a0,y0,a1,y1,b,w,g=G){
 let [x,z]=g.at(a0,b),[u,v]=g.at(a1,b),l=hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,r=w/2+2
 deckCells.add(Math.min(x,u)-r,Math.min(z,v)-r,Math.max(x,u)+r,Math.max(z,v)+r,{x,z,u,v,dx,dz,l,w,y0,y1,h0:9,h1:9,n:-1,name:'',fill:true,a:0,b:0,ax:dz,az:-dx,bx:dz,bz:-dx})}
function lay(flights,b,w,g=G){flights.forEach(([a0,y0,a1,y1],i)=>{carry(a0,y0,a1,y1,b,w,g);let n=flights[i+1];if(n)carry(a1,y1,n[0],n[1],b,w,g)})}
// the stairs at one end of the terrace: a runs down them, b across from the middle
const stair=([k,b])=>grid(...at((BACK+WALL-.4)/2,b),-k*G.uz,k*G.ux)
function carryAll(){
 if(floors)return;floors=true
 lay(TO_SUBWAY,0,7.6,DEEP)
 carry(-3.4,HALL,5.8,HALL,MID,19.6);lay(FRONT,MID,19);lay(JAMMIE,.9,17);lay(LOWER,-1.5,18);carry(HEAD[0],HEAD[2],HEAD[1],HEAD[2],.9,17.6);carry(BROW[0],BROW[2],BROW[1],BROW[2],-1.5,18.6)
 lay(DOWN,-1.45,18);carry(150.6,TERRACE,152.4,TERRACE,-1.55,22.3)
 for(let e of ENDS){let g=stair(e);lay(FLIGHTS,0,3.5,g);carry(11.9,LAND,e[2],LAND,0,3.5,g)}
 for(let k of [-1,1]){carry(-10.4,COURT,10,COURT,k*21.6+MID,22.6);carry(10,COURT,17.2,COURT,k*31+MID,3.8)}}

// ---------------------------------------------------------------- steps
const abs=(kind,a,b,y0,y1,da,db,colour,type=8)=>{level(0);box_(kind,G,a,b,y0,da,y1-y0,db,colour,type)}
function steps(flights,b,w,head,g=G){
 if(head){level(0);let [a0,a1,y]=head,P=(a,s,v)=>at3(g,a,b+s*w/2,v);face('shell',[P(a0,-1,y),P(a1,-1,y),P(a1,1,y),P(a0,1,y)],up,TREAD);face('shell',[P(a0,-1,y),P(a0,1,y),P(a0,1,y-.6),P(a0,-1,y-.6)],aside(g,-1),GRANITE)}
 flights.forEach(([a0,y0,a1,y1,n],i)=>{let t=(a1-a0)/n,h=(y0-y1)/n
  level(0);for(let j=0;j<n;j++){let a=a0+j*t,y=y0-j*h,c=j%2?GRANITE:TREAD,foot=j===n-1&&!flights[i+1]?.6:0,P=(q,s,v)=>at3(g,q,b+s*w/2,v)
   face('shell',[P(a,-1,y),P(a+t,-1,y),P(a+t,1,y),P(a,1,y)].map(q=>[q[0],q[1]-(j?0:.01),q[2]]),up,j?c:TREAD);face('shell',[P(a+t,-1,y),P(a+t,1,y),P(a+t,1,y-h-foot),P(a+t,-1,y-h-foot)],aside(g,1),0xa39d8e)}
  let m=flights[i+1];if(m){let P=(q,s)=>at3(g,q,b+s*w/2,y1);face('shell',[P(a1,-1),P(m[0],-1),P(m[0],1),P(a1,1)],up,TREAD)}})}
// a low wall beside a flight, whose top follows it
function cheek(flights,b,t=.6,over=.5,head,g=G){
 let line=flights.flatMap(([a0,y0,a1,y1])=>[[a0,y0],[a1,y1]]);line[0]=[line[0][0]-.3,line[0][1]];if(head)line.unshift([head[0],head[2]]);level(0)
 line.slice(1).forEach(([a1,y1],i)=>{let [a0,y0]=line[i],lo=Math.min(gnd(...g.at(a0,b)),gnd(...g.at(a1,b)))-1.2,P=(a,s,y)=>at3(g,a,b+s*t/2,y)
  for(let s of [-1,1])face('shell',[P(a0,s,lo),P(a1,s,lo),P(a1,s,y1+over),P(a0,s,y0+over)],ahead(g,s),GRANITE)
  face('shell',[P(a0,-1,y0+over),P(a1,-1,y1+over),P(a1,1,y1+over),P(a0,1,y0+over)],up,TREAD)})
 let [a,y]=line.at(-1),lo=gnd(...g.at(a,b))-1,P=(s,v)=>at3(g,a,b+s*t/2,v);face('shell',[P(-1,lo),P(1,lo),P(1,y+over),P(-1,y+over)],aside(g,1),GRANITE)
 furniture.push([...g.at(line[0][0],b),...g.at(a,b),t/2,false])}
const pedestal=(a,b,y0,y1,da,db)=>{abs('shell',a,b,y0-1,y1,da,db,GRANITE);abs('trim',a,b,y1,y1+.16,da+.14,db+.14,TREAD)}

// ---------------------------------------------------------------- the hall
// a slope of roof with its thickness: tiles above, boards below, closed along its edges
function plate(p,n,colour,t=.14){
 let low=p.map(([x,y,z])=>[x,y-t,z]),c=p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[2]/p.length],[0,0])
 face('shell',p,n,colour,21);face('shell',low,n.map(v=>-v),0xc9bda2)
 p.forEach((a,i)=>{let j=(i+1)%p.length,b=p[j],d=[b[2]-a[2],a[0]-b[0]],s=d[0]*((a[0]+b[0])/2-c[0])+d[1]*((a[2]+b[2])/2-c[1])<0?-1:1;face('trim',[a,b,low[j],low[i]],[d[0]*s,0,d[1]*s],DRESSED)})}
function hall(){
 let E=10.9,B0=-9.6,B1=10.2,m=(B0+B1)/2
 level(HALL)
 mass(G,-35,0,B0,B1,-3,E,STONE,{top:null});mass(G,-37.5,-35,-6.2,8.1,-3,8.5,STONE)
 for(let [b0,b1,s] of [[-13.4,B0,-1],[B1,13.8,1]]){mass(G,-34.5,-5.1,b0,b1,-3,6,STONE,{top:null,sides:[0,1,2,3]})
  let o=s<0?b0-.4:b1+.4,i=s<0?b1:b0;plate([at3(G,-34.9,o,5.9),at3(G,-4.7,o,5.9),at3(G,-4.7,i,8),at3(G,-34.9,i,8)],up,SLATE)
   for(let [a,d] of [[-34.5,-1],[-5.1,1]])for(let t of [-1,1])face('shell',[at3(G,a+d*.02*t,s<0?b0:b1,5.9),at3(G,a+d*.02*t,i,5.9),at3(G,a+d*.02*t,i,7.95)],aside(G,d*t),STONE)
  for(let j=0;j<7;j++){let [x,z]=at(-32+j*4,s<0?b0:b1);opening(x,z,1.6,1.3,2.8,-G.uz*s,G.ux*s,DRESSED,{round:false,nxw:2,nyw:3,bar:MAROON,rim:.2});[x,z]=at(-32+j*4,s<0?B0:B1);opening(x,z,8.3,1.3,1.5,-G.uz*s,G.ux*s,DRESSED,{round:false,nxw:2,nyw:2,bar:MAROON,rim:.15})}}
 // the roof of the hall, and the portico's gable in front of it
 let rise=3.5,w=(B1-B0)/2+.55
 for(let s of [-1,1])plate([at3(G,-35.4,m+s*w,E),at3(G,.3,m+s*w,E),at3(G,.3,m,E+rise),at3(G,-35.4,m,E+rise)],[-G.uz*s*rise,w,G.ux*s*rise],SLATE)
 face('shell',[at3(G,-35.03,m-w,E-.02),at3(G,-35.03,m+w,E-.02),at3(G,-35.03,m,E+rise)],aside(G,-1),STONE);face('shell',[at3(G,.02,m-w,E-.02),at3(G,.02,m+w,E-.02),at3(G,.02,m,E+rise-.02)],aside(G,1),STONE)
 for(let j=0;j<4;j++){let [x,z]=at(-37.5,-4.4+j*3.5);opening(x,z,4.6,1.3,2.2,-G.ux,-G.uz,DRESSED,{round:false,nxw:2,nyw:3,bar:MAROON,rim:.2})}
 // floor and columns
 box_('shell',G,2.65,MID,-6,6.4,6,20.4,GRANITE);let H=8.3,D=4.3
 for(let i=0;i<6;i++){let b=m+(i-2.5)*3.46;column(G,D,b,0,H,.6,PALE,14);for(let s of [-1,1])box_('trim',G,D,b+s*.62,H-.62,1.3,.46,.34,PALE);let q=at(D,b);furniture.push([...q,...q,.65,false])} // the scrolls of the capitals stand to the sides
 for(let s of [-1,1])box_('trim',G,.25,m+s*8.9,0,.6,H,1.3,STONE)
 box_('shell',G,2.6,m,H,5.6,1.15,20.2,PALE);box_('trim',G,2.7,m,H+1.15,6.2,.28,20.9,PALE);box_('trim',G,2.65,m,H+.5,5.8,.1,20.4,DRESSED)
 let y=H+1.43,top=E+rise-y,W=10.6,F=5.6
 face('shell',[at3(G,F-.75,m-W+.8,y),at3(G,F-.75,m+W-.8,y),at3(G,F-.75,m,y+top-.35)],aside(G,1),0x9c7d57)
 for(let s of [-1,1]){plate([at3(G,F+.1,m+s*W,y),at3(G,-.2,m+s*W,y),at3(G,-.2,m,y+top),at3(G,F+.1,m,y+top)],[-G.uz*s*top,W,G.ux*s*top],SLATE)
  let P=(a,b,v)=>at3(G,a,m+s*b,y+v),q=[[W,-.05],[0,top+.1],[0,top-.75],[W-2.2,-.05]];face('shell',q.map(([b,v])=>P(F+.12,b,v)),aside(G,1),PALE);face('trim',[P(F+.12,W-2.2,-.05),P(F+.12,0,top-.75),P(F-.75,0,top-.75),P(F-.75,W-2.2,-.05)],[0,-1,0],PALE)}
 {let r=at(-1,m);pole(0xe8e8e4,r[0],HALL-gnd(...r)+E+rise+3.5,r[1],.12,7,.12)}
 // doors under the portico: an arched one between two pairs of plain ones
 let g=look(G,0,m,3),d=(t,w,h,round,c)=>{let [x,z]=[g.at(t,0)[0],g.at(t,0)[1]];opening(x,z,.02,w,h,G.ux,G.uz,PALE,{round,nxw:2,nyw:4,bar:c,rim:.32,dark:0x2c1c16})}
 d(0,1.9,4.3,true,0x4a2f22);for(let t of [-3.46,3.46])d(t,1.5,2.9,false,0x2d6a70);for(let t of [-6.92,6.92])d(t,1.5,2.9,false,MAROON)
 for(let t of [-6.92,-3.46,0,3.46,6.92]){let [x,z]=g.at(t,0);opening(x,z,5.4,1.2,1.3,G.ux,G.uz,DRESSED,{round:false,nyw:2,bar:MAROON,rim:.14})}
 // the steps and the blocks beside them
 steps(FRONT,MID,19);for(let k of [-1,1]){pedestal(7.1,MID+k*10.3,COURT-3,HALL+.35,2.6,1.7);pedestal(13.8,MID+k*10.6,93,95.9,3,2);pedestal(19.6,MID+k*10.8,92.6,94.3,2.8,2.4)
  for(let [a0,a1,y] of [[8.4,12.3,97.35],[15.3,18.2,95.1]])abs('shell',(a0+a1)/2,MID+k*10.1,92,y,a1-a0,.7,GRANITE);furniture.push([...at(5.9,MID+k*10.2),...at(20.8,MID+k*10.5),.5,false])}}
// one side of the court in front of the hall: k is -1 to the north and 1 to the south
function colonnade(k){
 let R=b=>MID+k*b,H=4.9,s0=10.4,s1=28.9,s2=32.7,roof=0xb8654a;level(COURT)
 let slab=(a0,a1,b0,b1,y,c)=>{let p=[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>at(q[0],R(q[1])));flat(p,y,c)}
 slab(-10.4,10,s0,s2,0,0xb7b0a0);slab(10,17.2,s1,s2,0,0xb7b0a0)
 let side=(a0,b0,a1,b1,na,nb,y0,y1,c,t=8)=>{level(COURT);face('shell',[at3(G,a0,R(b0),y0),at3(G,a1,R(b1),y0),at3(G,a1,R(b1),y1),at3(G,a0,R(b0),y1)],[G.ux*na-G.uz*nb*k,0,G.uz*na+G.ux*nb*k],c,t)}
 side(10,s0,10,s1,1,0,-5,0,GRANITE);side(17.2,s1,17.2,s2,1,0,-6,0,GRANITE);side(10,s1,17.2,s1,0,-1,-6,0,GRANITE)
 furniture.push([...at(10,R(s0)),...at(10,R(s1)),.25,false],[...at(10,R(s1)),...at(17.2,R(s1)),.25,false],[...at(17.2,R(s1)),...at(17.2,R(s2)),.25,false])
 // back walls
 side(-10.4,s0,-10.4,s2,1,0,0,7.2,STONE);side(-10.4,s0,-10.4,s2,-1,0,-5,7.2,STONE)
 furniture.push([...at(-10.4,R(s0)),...at(-10.4,R(s2)),.2,false])
 let post=(a,b)=>{column(G,a,R(b),0,H,.42,0xcfc4aa,10);let q=at(a,R(b));furniture.push([...q,...q,.45,false])}
 for(let i=0;i<5;i++)post(-6.6,14.2+i*3.55);for(let i=0;i<6;i++)post(-2.4+i*3.8,s1+.5)
 // what they carry, a roof that leans on the wall behind, and creepers along its edge
 let beam_=(a0,b0,a1,b1)=>{box_('shell',G,(a0+a1)/2,R((b0+b1)/2),H,Math.abs(a1-a0)||.75,.7,Math.abs(b1-b0)||.75,DRESSED)}
 beam_(-6.6,s0+.6,-6.6,s1+.8);beam_(-6.9,s1+.5,17.4,s1+.5)
 let y=H+.7,v=7.1,tilt=(a,b)=>[G.ux*a-G.uz*b*k,2.4,G.uz*a+G.ux*b*k]
 // two slopes with boards under them. They run into the building behind, and meet over the corner
 let e=s2+1,w=v+.55,slope=(p,n)=>{face('shell',p.map(q=>at3(G,q[0],R(q[1]),q[2])),n,roof,11);face('shell',p.map(q=>at3(G,q[0],R(q[1]),q[2]-.16)),[n[0],-n[1],n[2]].map((t,i)=>i===1?t:-t),0xc9bda2)}
 slope([[-5.9,s0,y-.1],[-5.9,s1-.2,y-.1],[-10.5,e,w],[-10.5,s0,w]],tilt(1,0));slope([[-5.9,s1-.2,y-.1],[17.7,s1-.2,y-.1],[17.7,e,w],[-10.5,e,w]],tilt(0,-1))
 let end=(p,na,nb)=>{for(let t of [-1,1])face('shell',p.map(q=>at3(G,q[0]+na*t*.02,R(q[1])+nb*t*.02*k,q[2])),[(G.ux*na-G.uz*nb*k)*t,0,(G.uz*na+G.ux*nb*k)*t],DRESSED)}
 end([[17.5,s1-.2,y-.1],[17.5,s1-.2,H+.1],[17.5,e,H+.1],[17.5,e,w-.03]],1,0);end([[-5.9,s0+.15,y-.1],[-5.9,s0+.15,H+.1],[-10.5,s0+.15,H+.1],[-10.5,s0+.15,w-.03]],0,-1)
 for(let i=0;i<8;i++){let c=hash(i*3+k,7),h=.45+.75*c;face('trim',[at3(G,-6+i*2.95,R(s1-.28),y-h),at3(G,-6+(i+1)*2.95,R(s1-.28),y-h*.8),at3(G,-6+(i+1)*2.95,R(s1-.28),y+.08),at3(G,-6+i*2.95,R(s1-.28),y+.08)],[G.uz*k,0,-G.ux*k],IVY,18)}
 // the bed and the hedge below the court
 hedge(11,R(s0+2.6),11,R(s1-1),1.7,3.4);hedge(16.8,R(s0+2.6),16.8,R(s1-1),1,1.2)}

// ---------------------------------------------------------------- hedges, creepers, trees, lamps
// a hedge along a line on the grid, w wide and h high, that follows the ground
function hedge(a0,b0,a1,b1,w,h,colour=0x4a6330){
 let l=hypot(a1-a0,b1-b0),n=Math.max(1,Math.round(l/5)),ea=(a1-a0)/l,eb=(b1-b0)/l;
 level(0);for(let i=0;i<n;i++){let P=(t,s,y)=>{let a=a0+ea*l*t-eb*s*w/2,b=b0+eb*l*t+ea*s*w/2,q=at(a,b);return [q[0],gnd(...q)+y,q[1]]},t=i/n,u=(i+1)/n,k=.92+.16*hash(i,a0),H=h*k,m=P((t+u)/2,0,0)
  for(let s of [-1,1]){let c=P((t+u)/2,s,0);face('trim',[P(t,s,-.3),P(u,s,-.3),P(u,s*.8,H),P(t,s*.8,H)],[c[0]-m[0],0,c[2]-m[2]],colour,18)}
  face('trim',[P(t,-.8,H),P(u,-.8,H),P(u,.8,H),P(t,.8,H)],up,colour,18)
  for(let [e,s] of [[t,-1],[u,1]]){let o=P(e,0,0);face('trim',[P(e,-1,-.3),P(e,1,-.3),P(e,.8,H),P(e,-.8,H)],[(o[0]-m[0]),0,(o[2]-m[2])],colour,18)}}
 furniture.push([...at(a0,b0),...at(a1,b1),w/2,false])}
function cypress(x,z,h=8,r=1.15){level(gnd(x,z));let c=[0x3c5230,0x445c35,0x39502f][Math.floor(hash(x,z)*3)];turned('trim',x,z,[[r*.5,-.2],[r*.95,h*.12],[r,h*.4],[r*.72,h*.72],[r*.3,h*.93],[.01,h]],8,c,18,hash(z,x));furniture.push([x,z,x,z,.35,false])}
const lamp=([x,z])=>{pole(GREEN,x,.3,z,.34,.6,.34);pole(GREEN,x,2,z,.15,3.5,.15);pole(GREEN,x,3.8,z,.3,.14,.3);pole(0xf5f1e2,x,4.08,z,.44,.44,.44);pole(GREEN,x,4.34,z,.3,.12,.3);lights9.push([x,z,4]);furniture.push([x,z,x,z,.14,false])}
const LAMPS=[[7088,4676],[7091,4663],[7104,4681],[7108,4667],[7130,4657],[7127,4670],[7123,4686],[7111,4652],[7117,4616],[7114,4633],[7118,4604],[7136,4622],[7133,4637],[7102,4602],[7100,4614],[7097,4630],[7094,4649],[7142,4638],[7138,4603],[7157,4638.5],[7153,4662],[7139,4658],[7037,4611],[7031,4640],[7055,4619],[7052,4650]]
// the tall trees beside the steps
const CYPRESS=[[50,-12,9],[57,-13,10],[64,-12.5,9.5],[69,-14,9],[52,14,10],[59,13.5,9],[66,14.5,10],[70,17,8.5],[74.6,-24,9],[74.5,-31,10],[74.6,24,9.5],[75.4,31,9],[75.4,38,10],[76,-38,9]]
const TREES=[[24,-15,5,5],[24,17,5,5],[38,-22,6,6],[40,24,6,6],[28,-30,6,6],[27,32,6,6],[60,-20,8,8],[62,22,8,8],[55,-21,7,6],[128,-20,4,4],[128,17,4,4],[124,-32,5,5],[123,30,5,5]]

// ---------------------------------------------------------------- the stone buildings
// an outline without its smallest jogs
function plain(p,least=.9){
 let far=0,best=0;p.forEach((q,i)=>{let d=hypot(q[0]-p[0][0],q[1]-p[0][1]);if(d>best){best=d;far=i}})
 let thin=list=>{if(list.length<3)return list;let [a,b]=[list[0],list.at(-1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,k=0,m=0;list.forEach((q,i)=>{let d=Math.abs((q[0]-a[0])*(b[1]-a[1])-(q[1]-a[1])*(b[0]-a[0]))/l;if(d>m){m=d;k=i}});return m<least?[a,b]:[...thin(list.slice(0,k+1)).slice(0,-1),...thin(list.slice(k))]}
 let out=[...thin(p.slice(0,far+1)).slice(0,-1),...thin([...p.slice(far),p[0]]).slice(0,-1)]
 return out.length>3?out:p}
// the outline moved in by d, or null where that would fold it over
function inset(p,d){
 let n=p.length,s=area2(p)>0?1:-1,e=p.map((q,i)=>{let o=p[(i+1)%n],l=hypot(o[0]-q[0],o[1]-q[1])||1;return [(o[0]-q[0])/l,(o[1]-q[1])/l]}),out=p.map((q,i)=>{let [a,b]=[e[(i+n-1)%n],e[i]],na=[-a[1]*s,a[0]*s],nb=[-b[1]*s,b[0]*s],k=1+na[0]*nb[0]+na[1]*nb[1];return k<.25?null:[q[0]+(na[0]+nb[0])/k*d,q[1]+(na[1]+nb[1])/k*d]})
 if(out.some(q=>!q))return null
 for(let i=0;i<n;i++){let o=out[i],q=out[(i+1)%n];if((q[0]-o[0])*e[i][0]+(q[1]-o[1])*e[i][1]<.05)return null}
 if(d>0)for(let i=0;i<n;i++)for(let j=i+2;j<n;j++){if(!i&&j===n-1)continue;let [a,b,c,f]=[out[i],out[(i+1)%n],out[j],out[(j+1)%n]],t=(u,v,w)=>(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]);if(t(a,b,c)*t(a,b,f)<0&&t(c,f,a)*t(c,f,b)<0)return null}
 return out}
const FLOOR=3.9
function building(p,storeys,tone,ivy){
 let hs=p.map(q=>gnd(...q)),lo=Math.min(...hs),hi=lo+(Math.max(...hs)-lo)*.4,E=storeys*FLOOR+.5,colour=[STONE,0x95815f,0xa5936f][tone%3];level(hi)
 around(p,(x,z,l,nx,nz)=>{
  strip('shell',x,z,l,nx,nz,lo-hi-1.5,E,colour);if(l<2.2)return
  let w={x,z,l,nx,nz},n=Math.floor((l-.6)/3.4),foot=Math.min(...[-.45,0,.45].map(k=>gnd(x+k*l*nz+nx*.6,z-k*l*nx+nz*.6)))-hi,P=(t,o,y)=>[x+t*nz+nx*o,hi+y,z-t*nx+nz*o]
  ledge(x,z,l,nx,nz,FLOOR*(storeys-1)+.35,.22,.12,DRESSED);level(0)
  // creepers climb some of the bays, behind the windows
  if(ivy)for(let i=0,k=Math.max(1,Math.round(l/1.7));i<k;i++){let c=hash(x+(i>>2)*1.7,z);if(c>ivy)continue;let h=E*(.4+.35*hash(z+(i>>2),x)+.2*hash(i,z)),t0=(i/k-.5)*l,t1=((i+1)/k-.5)*l,g=[t0,t1].map(t=>gnd(x+t*nz,z-t*nx)-hi-.2),h1=h*(.8+.2*c/ivy);if(h-g[0]>1)face('shell',[P(t0,.05,g[0]),P(t1,.05,g[1]),P(t1,.05,h1),P(t0,.05,h)],[nx,0,nz],[IVY,0x526334,0x66743f][i%3],18)}
  if(n>0)for(let s=storeys-1;s>-3;s--){let y=s*FLOOR+1.15,h=s===storeys-1?1.75:2.2;if(y<foot+.5)break
   bays(w,n,(X,Z)=>{let Q=(u,v,o)=>[X+u*nz+nx*o,hi+y+v,Z-u*nx+nz*o];face('trim',[Q(-.93,-.2,.08),Q(.93,-.2,.08),Q(.93,h+.2,.08),Q(-.93,h+.2,.08)],[nx,0,nz],DRESSED);glazed('shell',[Q(-.7,0,.11),Q(.7,0,.11),Q(.7,h,.11),Q(-.7,h,.11)],[nx,0,nz],2,3,MAROON,.06)},.2)}
  level(hi)})
 // tiled slopes all round, and a flat roof in the middle where the building is deep
 let over=[.85,.5,.25,.12].find(v=>inset(p,-v))||.05,out=inset(p,-over)||p.map(q=>[...q]),d=5.4,inn=null;while(d>1&&!(inn=inset(p,d)))d-=.35
 let fall=.52,y0=E-.12,y1=inn?y0+(d+over)*fall:y0,at_=(q,y)=>[q[0],hi+y,q[1]];level(0)
 if(!inn){flat(out,hi+y0+.15,TILE,11);return}
 p.forEach((q,i)=>{let j=(i+1)%p.length,[a,b,c,e]=[out[i],out[j],inn[j],inn[i]],m=[(a[0]+b[0]-c[0]-e[0])/2,(a[1]+b[1]-c[1]-e[1])/2],l=hypot(...m)||1,o=[m[0]/l*fall,1,m[1]/l*fall]
  face('shell',[at_(a,y0),at_(b,y0),at_(c,y1),at_(e,y1)],o,TILE,11);face('trim',[at_(a,y0-.22),at_(b,y0-.22),at_(b,y0+.02),at_(a,y0+.02)],[m[0],0,m[1]],PALE);face('trim',[at_(p[i],y0-.2),at_(p[j],y0-.2),at_(b,y0-.2),at_(a,y0-.2)],[0,-1,0],DRESSED)})
 flat(inn,hi+y1-.02,d>4?0x8f8b83:TILE,d>4?10:11)}
// what the map has there: storeys, and how much creeper. The others are of concrete and keep the look of the city.
const STONEWORK={'A C Jordan':[3,.6],'Mathematics Building':[3,.6],'Beattie Building':[3,.45],'Centlivres Building':[3,.3],'Fuller Hall':[3,.4],'Upper Campus Residence':[3,.4],'Otto Beit Building':[3,.25],'Jagger Library':[3,.35],'Hlanganani':[3,.2],'Computer Science Building':[3,.55],"Steve Biko Students' Union":[3,.2],'Electrical & Mechanical Engineering Building':[3,.5],'Menzies Building':[3,.3],'Geological Sciences Building':[3,.3],'John Day Zoology Building':[3,.5],'R W James Building':[3,.3],'H W Pearson Building':[3,.6],'Chancellor Oppenheimer Library':[3,.1],'Chemical Engineering Building':[3,.15],'Environmental & Geographical Science Building':[3,.2],'Huri ǂ oaxa':[3,.1],'Oppenheimer Institute':[2,.2],'Kaplan Centre':[2,.2],'Humanities Building':[3,.2],'Snape Building':[3,.05]}
const CAMPUS=[[6830,4340],[7180,4300],[7180,4480],[7165,4600],[7150,4790],[7030,4960],[6890,4940],[6820,4760],[6900,4480]]

// ---------------------------------------------------------------- the fields
// Each has its middle, half its length and half its width between the lines, the way it runs, and the depth of its in-goal.
// Lines and posts are where the aerial picture has them: a full pitch in front of the steps, another south of the path, and
// at the north end half a pitch with one set of posts. The grass between the first and the last is open.
const field=(x,z,u,v,L,W,goal,half)=>({g:grid(x,z,u,v),L,W,goal,half,ends:half?[1]:[-1,1]})
const FIELDS=[field(7205.2,4647.5,-.128,.992,48.9,32,8),field(7172.8,4774.5,-.276,.961,50,32,9.5),field(7234.8,4450.6,-.146,.989,50,32.5,5,true)]
const MASTS=[[7183,4486],[7179,4545],[7171.5,4616],[7155,4689],[7139,4760],[7269,4494],[7264,4556],[7255,4627],[7239,4706],[7219,4779]]
function lines(){ // [x,z,turn,length,width,colour]
 let out=[]
 for(let {g,L,W,goal,half} of FIELDS){
  let line=(a0,b0,a1,b1,dash=0)=>{let l=hypot(a1-a0,b1-b0),n=dash?Math.round(l/dash):Math.ceil(l/7),r=Math.atan2(...(([x,z],[u,v])=>[u-x,v-z])(g.at(a0,b0),g.at(a1,b1)));for(let i=0;i<n;i++){let t=(i+.5)/n;out.push([...g.at(a0+(a1-a0)*t,b0+(b1-b0)*t),r,dash?dash*.45:l/n+.05,.13,0])}}
  if(half){for(let [a,b] of [[-W,-W],[W,W]])line(9,a,L,b);line(L,-W,L,W);line(L-22,-W,L-22,W);line(10,-W,10,W,4);line(L-5,-W+5,L-5,W-5,8);continue}
  let E=L+goal;for(let s of [-1,1]){line(-E,s*W,E,s*W);line(s*E,-W,s*E,W);line(s*L,-W,s*L,W);line(s*(L-22),-W,s*(L-22),W);line(s*10,-W,s*10,W,4);line(s*(L-5),-W+5,s*(L-5),W-5,8);line(-L,s*(W-5),L,s*(W-5),9);line(-L,s*(W-15),L,s*(W-15),9)}
  line(0,-W,0,W)}
 return out}
function posts({g,L},s){
 let [x,z]=g.at(s*L,0),r=Math.atan2(-g.uz,g.ux);for(let k of [-1,1]){let [u,v]=g.at(s*L,k*2.8);pole(0xf4f4f0,u,5.5,v,.13,11,.13);pole(0x2f6fb0,u,1,v,.5,2,.5);furniture.push([u,v,u,v,.25,false])}
 box(0xf4f4f0,x,3.05,z,.1,.12,5.6,0,r)}
function mast([x,z]){let d=gnd(x,z)-townGnd(x,z) // where the bank is cut away
 pole(0x3f4744,x,8+d,z,.28,16,.28);let east=x>7200?-1:1,r=Math.atan2(east,0);box(0x3f4744,x,15.2+d,z,2.6,.12,.12,0,r);for(let y of [14.9,15.5])for(let t of [-.8,0,.8])box(0xe9e8dc,x+east*.25,y+d,z+t,.62,.5,.25,0,r);furniture.push([x,z,x,z,.2,false])}
// ---------------------------------------------------------------- between Rugby Road and the fields
const CONCRETE=0xbda982,COPING=0xc9c0aa,SAND=[0xb98c55,0xa97d4b,0xc49a63]
// a wall that keeps the bank back along a line: from below the field up to `over` above the ground behind it. The field is on
// the left of the line; `ends` closes its first and last side
function retain(line,over=.9,t=.4){
 level(0)
 line.slice(1).forEach((q,i)=>{let p=line[i],l=hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/7)),g=grid(...p,q[0]-p[0],q[1]-p[1]),top=e=>{let v=g.at(e,.3);return Math.round((Math.max(townGnd(...v),DUG.floor(v[1]))+over)*20)/20}
  for(let k=0;k<n;k++){let a=l*k/n,b=l*(k+1)/n,y0=top(a),y1=top(b),low=e=>DUG.floor(g.at(e,0)[1])-.5,P=(e,s,y)=>at3(g,e,s,y),r=i&&!k?a-.05:a
   face('shell',[P(a,0,low(a)),P(b,0,low(b)),P(b,0,y1),P(a,0,y0)],ahead(g,-1),CONCRETE)
   face('shell',[P(a,t,y0-over-.6),P(b,t,y1-over-.6),P(b,t,y1),P(a,t,y0)],ahead(g,1),CONCRETE)
   face('shell',[P(a,-.06,y0),P(b,-.06,y1),P(b,t+.06,y1),P(a,t+.06,y0)],up,COPING)
   if(!i&&!k||k===n-1)for(let [e,y,s] of [[a,y0,-1],[b,y1,1]])if(s<0?!i&&!k:k===n-1)face('shell',[P(e,0,low(e)),P(e,t,low(e)),P(e,t,y),P(e,0,y)],aside(g,s),CONCRETE)}
  furniture.push([...g.at(0,t/2),...g.at(l,t/2),t/2,false])})}
// five rows of concrete to sit on in front of that wall. d runs from the wall to the grass
const TERRACES=[EDGE.slice(0,4),EDGE.slice(8,13)],ROW=.9,RISE=.48
function terrace(line,i){
 let [a,b]=[line[i],line[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]),dir=j=>{let [p,q]=[line[j],line[j+1]],k=hypot(q[0]-p[0],q[1]-p[1]);return [(q[0]-p[0])/k,(q[1]-p[1])/k]},own=dir(i),n=5,m=Math.max(1,Math.round(l/10)),g=grid(...a,...own)
 // square to the line, and halfway between two pieces where they meet
 let turn=j=>{if(j<0||j>line.length-2)return 0;let o=dir(j),s=(o[0]*own[0]+o[1]*own[1]),c=o[0]*own[1]-o[1]*own[0];return c/(1+s)},[A,B]=[turn(i-1),turn(i+1)]
 let P=(k,j,y)=>{let e=l*k/m,d=j*ROW,s=(1-k/m)*A+k/m*B,q=g.at(e+s*d*(k===0||k===m?1:0),-d);return [q[0],DUG.floor(q[1])+y,q[1]]},h=j=>j<n?.3+RISE*(n-1-j):-.4
 level(0);for(let k=0;k<m;k++)for(let j=0;j<n;j++){
  face('shell',[P(k,j,h(j)),P(k+1,j,h(j)),P(k+1,j+1,h(j)),P(k,j+1,h(j))],up,j%2?0xa7a49b:0xb3b0a6);face('shell',[P(k,j+1,h(j)),P(k+1,j+1,h(j)),P(k+1,j+1,h(j+1)),P(k,j+1,h(j+1))],ahead(g,-1),0x8a877e)
  if(!k&&!i||k===m-1&&i===line.length-2){for(let c of [0,1])if(c?k===m-1&&i===line.length-2:!k&&!i)face('shell',[P(k+c,j,h(j)),P(k+c,j+1,h(j)),P(k+c,j+1,-.4),P(k+c,j,-.4)],aside(g,c?1:-1),0x8a877e)}}
 furniture.push([...g.at(0,-n*ROW),...g.at(l,-n*ROW),.1,false])}

// the wall on the field, the terrace on top of it and the stairs at both ends
const ARCH={b:-1.6,r:1.65,y:2.15,half:2.55,pier:1.75,deep:1.5} // the niche: its middle, radius, where the curve starts, and the piers beside it
function front(){
 let T0=.4,O=.95,at_=(b,y,a=WALL)=>at3(G,a,b,y),low=FIELD-.4,{b:m,r,y:spring,half,pier,deep}=ARCH;level(0)
 // the way the top of the wall runs: level along the terrace, down beside the stairs
 let way=([k,b0,far])=>[[b0,TERRACE],...FLIGHTS.flatMap(([d0,y0,d1,y1])=>[[b0+k*d0,y0],[b0+k*d1,y1]])].slice(1),piece=(p,q)=>{
  let [b0,y0]=p,[b1,y1]=q;if(Math.abs(b0-b1)<.01)return
  face('shell',[at_(b0,low),at_(b1,low),at_(b1,y1+O),at_(b0,y0+O)],aside(G,1),CONCRETE);face('shell',[at_(b0,y0-.6,WALL-T0),at_(b1,y1-.6,WALL-T0),at_(b1,y1+O,WALL-T0),at_(b0,y0+O,WALL-T0)],aside(G,-1),CONCRETE)
  let lip=(a0,a1,y,out)=>face('trim',[at_(b0,y0+y-.16,a0),at_(b1,y1+y-.16,a0),at_(b1,y1+y,a1),at_(b0,y0+y,a1)],out,COPING)
  face('shell',[at_(b0,y0+O,WALL-T0-.08),at_(b1,y1+O,WALL-T0-.08),at_(b1,y1+O,WALL+.1),at_(b0,y0+O,WALL+.1)],up,COPING);lip(WALL+.1,WALL+.1,O,aside(G,1));lip(WALL-T0-.08,WALL-T0-.08,O,aside(G,-1));lip(WALL+.06,WALL+.06,-.05,aside(G,1))}
 for(let e of ENDS){let [k,b0,far]=e,line=way(e),g=stair(e),edge=m+k*(half+pier);piece([edge,TERRACE],[b0,TERRACE]);line.slice(1).forEach((q,i)=>piece(line[i],q))
  steps(FLIGHTS,0,3.4,null,g)
  // the landing at the bottom, a pier, and a last few steps: to the field at the north end, on to the path at the south end
  let [,,d,y]=FLIGHTS[1],end=b0+k*d,shut=b0+k*far,east=k<0?WALL-1.2:WALL
  face('shell',[at_(end,y,BACK),at_(shut,y,BACK),at_(shut,y,east),at_(end,y,east)],up,TREAD)
  let post=(a,b,h=1.25,w=.8)=>{abs('shell',a,b,low,y+h,w,w,CONCRETE);abs('trim',a,b,y+h,y+h+.14,w+.16,w+.16,COPING);let q=at(a,b);furniture.push([...q,...q,w/2,false])}
  post(WALL-.2,end+k*.3)
  if(k<0){let q=grid(...at(east-.01,(end+shut)/2),G.ux,G.uz),w=Math.abs(shut-end)-1.2;steps([[0,y,1.4,FIELD,4]],0,w,null,q);post(WALL-.2,shut)
   face('shell',[at_(shut,low,BACK),at_(shut,low,WALL),at_(shut,y+O,WALL),at_(shut,y+O,BACK)],ahead(G,-1),CONCRETE);face('shell',[at_(shut+.35,y-.3,BACK),at_(shut+.35,y-.3,WALL),at_(shut+.35,y+O,WALL),at_(shut+.35,y+O,BACK)],ahead(G,1),CONCRETE);face('shell',[at_(shut-.05,y+O,BACK),at_(shut-.05,y+O,WALL),at_(shut+.4,y+O,WALL),at_(shut+.4,y+O,BACK)],up,COPING)
   for(let e of [end,shut-k*.6])face('shell',[at_(e,y,east),at_(e+k*.6,y,east),at_(e+k*.6,y,WALL),at_(e,y,WALL)],up,TREAD)
   furniture.push([...at(BACK,shut+.2),...at(WALL,shut+.2),.2,false])}
  else{steps([[far,y,far+1.4,FIELD,4]],0,3.4,null,g);piece([end,LAND-.3],[shut+.1,LAND-.3]);post(WALL-.2,shut+.3,.9)}
  furniture.push([...at(WALL-.2,m),...at(WALL-.2,end),.2,false])}
 // the terrace, paved
 face('shell',[at_(-12.7,TERRACE,150.5),at_(9.6,TERRACE,150.5),at_(9.6,TERRACE,WALL-.2),at_(-12.7,TERRACE,WALL-.2)],up,TREAD)
 for(let [b0,b1,s] of [[-12.7,NOTCH[1],1],[NOTCH[2],9.6,-1]])face('shell',[at_(b0,TERRACE,BACK),at_(b1,TERRACE,BACK),at_(b1,TERRACE,150.5),at_(b0,TERRACE,150.5)],up,TREAD)
 for(let b=-11.4;b<9;b+=3.1)for(let [u,v] of [[0,0],[.9,0],[0,.9],[.9,.9]])face('trim',[[0,0],[.5,0],[.5,.5],[0,.5]].map(([p,q])=>at_(b+v+q,TERRACE+.012,151.3+u+p)),up,0x6f6b63) // dark slabs in fours
 // the niche of rough sandstone under it
 let top=TERRACE-.55,n=10,ring=(R,i)=>{let t=PI*i/n;return [m-R*cos(t),FIELD+spring+R*sin(t)]},out=WALL+.12,back=WALL-deep
 for(let s of [-1,1]){face('shell',[at_(m+s*r,low,out),at_(m+s*half,low,out),at_(m+s*half,FIELD+spring,out),at_(m+s*r,FIELD+spring,out)],aside(G,1),SAND[0])
  face('shell',[at_(m+s*r,low,out),at_(m+s*r,low,back),at_(m+s*r,FIELD+spring,back),at_(m+s*r,FIELD+spring,out)],ahead(G,-s),SAND[1])
  for(let j=0;j<8;j++){let h=(top-FIELD+.4)/8;abs('shell',WALL-.05,m+s*(half+pier/2),low+j*h,low+(j+1)*h-.05,.9-(j%2)*.08,pier-(j%2)*.1,SAND[j%3])}
  abs('trim',WALL-.05,m+s*(half+pier/2),top,TERRACE+.05,1.1,pier+.2,COPING);abs('shell',WALL-.15,m+s*(half+pier/2),TERRACE+.05,TERRACE+O+.05,.7,pier,CONCRETE);abs('trim',WALL-.15,m+s*(half+pier/2),TERRACE+O+.05,TERRACE+O+.2,.9,pier+.16,COPING)}
 for(let i=0;i<n;i++){let [b0,y0]=ring(r,i),[b1,y1]=ring(r,i+1),[c0,z0]=ring(r+.75,i),[c1,z1]=ring(r+.75,i+1),q=(b,y)=>[clamp(b,m-half,m+half),Math.min(y,top)]
  face('shell',[at_(b0,y0,out),at_(b1,y1,out),at_(b1,y1,back),at_(b0,y0,back)],[-G.uz*(m-(b0+b1)/2),FIELD+spring-(y0+y1)/2,G.ux*(m-(b0+b1)/2)],SAND[1])
  face('trim',[at_(b0,y0,out+.1),at_(b1,y1,out+.1),at_(...q(c1,z1),out+.1),at_(...q(c0,z0),out+.1)],aside(G,1),SAND[i%2?0:2])
  face('shell',[at_(b0,y0,out),at_(b1,y1,out),at_(b1,top,out),at_(b0,top,out)],aside(G,1),SAND[0])}
 for(let s of [-1,1])face('shell',[at_(m+s*r,FIELD+spring,out),at_(m+s*half,FIELD+spring,out),at_(m+s*half,top,out),at_(m+s*r,top,out)],aside(G,1),SAND[0])
 face('shell',[at_(m-r,low,back),at_(m+r,low,back),at_(m+r,FIELD+spring+r,back),at_(m-r,FIELD+spring+r,back)],aside(G,1),0x7d5637);flat(quad4(back,WALL+.4,m-r,m+r),FIELD+.02,0x8f877a)
 // a railing of stone balusters between the piers
 abs('shell',WALL-.15,m,top,TERRACE+.12,.62,half*2,COPING);abs('trim',WALL-.15,m,TERRACE+.8,TERRACE+O+.05,.42,half*2,COPING)
 for(let j=-5;j<=5;j++)abs('trim',WALL-.15,m+j*.44,TERRACE+.12,TERRACE+.8,.17,.17,COPING,8)
 // the steps up to the road, and the empty plinth on them. The statue of Rhodes was taken away in 2015
 steps(DOWN,-1.45,17.9);pedestal(147.1,-1.5,74.9,75.75,2,2);abs('shell',147.1,-1.5,75.9,77.6,1.35,1.35,GRANITE);abs('trim',147.1,-1.5,77.6,77.76,1.55,1.55,TREAD);{let q=at(147.1,-1.5);furniture.push([...q,...q,1,false])}}

// ---------------------------------------------------------------- the ground
const quad4=(a0,a1,b0,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>at(...q))
// the steps at the end of the path, down to the subway under the M3
const DEEP=grid(7223.2,4717.3,.97,.24),SUBWAY=p=>p.map(q=>DEEP.at(...q)),TO_SUBWAY=[[0,71.2,3.6,70.1,8],[5.2,70.1,8.8,69,8],[10.6,69,14.2,67.85,8]]
const LAID=[[1,quad4(20.6,37,-26,26)],[1,quad4(27,38,-46,-26)],[1,quad4(27,38,26,46)],[3,quad4(20.6,24,-13,13)],[12,quad4(37,75,-34,-8)],[12,quad4(37,75,9.8,34)],[14,quad4(71,78,-9,11)],[14,quad4(114,140,-11,8)],[14,quad4(36.6,47,-8,10)],[7,quad4(10,20.6,-28.5,-10)],[7,quad4(10,20.6,10.5,29)],
 // the turf up to the foot of the wall, the beds above the stairs, and the path between the pitches
 ...EDGE.slice(1).flatMap((q,i)=>{let p=EDGE[i];return q[1]-p[1]>.05?[[12,[p,[REACH,p[1]],[REACH,q[1]],q]]]:[]}),[12,quad4(NOTCH[0],BACK+.5,NOTCH[1],NOTCH[2])],
 [7,quad4(147,BACK,-32,NOTCH[1])],[7,quad4(147,BACK,NOTCH[2],28.5)],
 ...FIELDS.map(({g,L,W,goal,half})=>[12,[[half?8:-L-goal-1,-1],[L+goal+1,-1],[L+goal+1,1],[half?8:-L-goal-1,1]].map(([s,t])=>g.at(s,t*(W+1.5)))]),
 [1,[[7155.6,4681.5],[7159,4681.5],[7157.9,4699.6],[7154.4,4700.6]]],[12,[[7188,4702],[7219,4708],[7219,4722],[7188,4716]]],[1,[[7154.4,4700.6],[7157.9,4699.6],[7217,4710.6],[7216.4,4713.8]]],
 [1,SUBWAY([[-7.5,-4.5],[-2,-4.5],[-2,3.6],[-7.5,3.6]])],[1,SUBWAY([[-2,-7],[16.4,-7],[16.4,6.5],[-2,6.5]])]]

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i<13||i>14||j<8||j>9||data.uct)return
 data.uct=true;carryAll()
 let box=[i*500,j*500,i*500+500,j*500+500],mine=(x,z)=>x>=box[0]&&x<box[2]&&z>=box[1]&&z<box[3],middle=p=>{let a=p.map(q=>q[0]),b=p.map(q=>q[1]);return [(Math.min(...a)+Math.max(...a))/2,(Math.min(...b)+Math.max(...b))/2]}
 let local=(x,z,r,fn)=>{if(mine(x,z))(data.local??=[]).push([x,z,r,fn])},put=(a,b,r,fn)=>local(...at(a,b),r,fn)
 // The map has the steps, courts, colonnades and terraces as buildings. They are drawn below. It also has six parked buses
 // as buildings, and the steps to the subway.
 data.B=data.B.filter(b=>{let [x,z]=middle(b[2]);if(b[5]==='grandstand')return !(x>7100&&x<7190);if(b[3])return true;if(b[1]<50&&(z>4826&&z<4854&&x>7118&&x<7170||x>7222&&x<7232&&z>4712&&z<4724))return false;let [a,c]=back(x,z);return !(a>-8&&a<98&&Math.abs(c)<34||a>-62&&a<-46&&c<-30&&c>-62&&b[0]<2)})
 for(let b of data.B){
  let [x,z]=middle(b[2]),known=STONEWORK[b[3]]
  if(b[3]==='Sarah Baartman Hall'){b[0]=3;b.paint=b.wall=STONE;b.roof=SLATE;b.draw=hall;continue}
  if(!known||!inside(x,z,CAMPUS)){if(inside(x,z,CAMPUS)&&b[1]<=90)b.paint=b.wall=STONE;else if(inside(x,z,CAMPUS)){b[0]=Math.min(b[0],5);b.paint=b.wall=[0xcfc4ae,0xc4b9a3,0xd6ccb9][Math.round(x+z)%3];if(b[1]<700)b.roof=TILE}continue}
  let ring=plain(b[2]),k=Math.round(x+z);b[2]=ring;b[0]=known[0];b.paint=b.wall=STONE;b.roof=TILE;b.draw=()=>building(ring,known[0],k,known[1])}
 let off=(x,z)=>{let [a,b]=back(x,z);return a>-11&&a<21&&Math.abs(b)<33||a>=21&&a<74&&Math.abs(b)<11.5||a>=21&&a<47&&Math.abs(b)<27||a>112&&a<141&&Math.abs(b+1.5)<11||FIELDS.some(({g,L,W,goal,half})=>{let [s,t]=g.back(x,z);return (half?s>8:s>-L-goal-3)&&s<L+goal+3&&Math.abs(t)<W+4})||DUG.at(x,z)===DUG.at(x,z)&&x<REACH&&z>EDGE[0][1]&&z<EDGE.at(-1)[1]||a>144&&a<151&&b>-34&&b<29||DEEP.back(x,z).every((v,i)=>v>[-8,-8][i]&&v<[17,8][i])||TERRACES.some(q=>q.slice(1).some((v,n)=>{let u=q[n],l=hypot(v[0]-u[0],v[1]-u[1]),dx=(v[0]-u[0])/l,dz=(v[1]-u[1])/l,s=(x-u[0])*dx+(z-u[1])*dz,t=(x-u[0])*dz-(z-u[1])*dx;return s>-1&&s<l+1&&t>-1&&t<16}))}
 for(let k of ['trees','lamps','walls','cars','things'])data[k]=(data[k]||[]).filter(r=>!off(r[0],r[1]))
 for(let [a,b,h,w] of TREES){let [x,z]=at(a,b);if(mine(x,z))data.trees.push([x,z,0,h,w])}
 for(let a of [101,113.5])for(let k of [-1,1])for(let n=0;n<10;n++){let [x,z]=at(a,k*(13+n*2.7));if(mine(x,z)&&hash(x,z)<.72)data.cars.push([x,z,Math.atan2(G.ux,G.uz)+(hash(z,x)<.5?0:PI),true])}
 for(let m of lines())if(mine(m[0],m[1]))(data.marks??=[]).push(m)
 while(data.ground.length<15)data.ground.push([[],[]])
 CITY.carve(data.ground,box,LAID)
 // Stonework that can be seen from far off goes in as a building without walls, so it does not vanish like small things do. No
 // drainpipes on it (route).
 let stand=(ring,draw)=>{let [x,z]=middle(ring);if(!mine(x,z))return;let b=[1,Math.round(Math.abs(area2(ring))),ring,'',999,'roof'];b.open=b.route=true;b.draw=draw;data.B.push(b)},on=(a0,a1,b0,b1,draw)=>stand(quad4(a0,a1,b0,b1),draw)
 for(let k of [-1,1])on(-10.4,17.2,Math.min(k*10.4,k*32.7)+MID,Math.max(k*10.4,k*32.7)+MID,()=>colonnade(k))
 on(36.5,71,-8,9.8,()=>{steps(JAMMIE,.9,17,HEAD);for(let k of [-1,1])cheek(JAMMIE,.9+k*8.8,.6,.5,HEAD)})
 on(111.5,138.7,-11,8,()=>{steps(LOWER,-1.5,18,BROW);for(let k of [-1,1])cheek(LOWER,-1.5+k*9.3,.7,.45,BROW)
// the war memorial in the middle of the steps: a wide base and a white slab across it
  pedestal(122.9,-1.6,78.2,80.7,4.6,7.6);abs('shell',122.9,-1.6,80.86,82.1,.8,4.2,0xe6e2d6);abs('trim',122.9,-1.6,82.1,82.22,1,4.4,PALE)
  furniture.push([...at(122.9,-4.4),...at(122.9,1.2),2.3,false])
  hedge(127,-14,127,-11.4,16,2.2);hedge(127,8.6,127,11.6,16,2.2)})
 for(let [a,b,h] of CYPRESS)put(a,b,2,()=>{if(roadAt(...at(a,b))[0]>1.3)cypress(...at(a,b),h)})
 for(let [a0,b0,a1,b1] of [[72.5,-35.4,72.5,-9.5],[72.5,11.3,72.5,34.4],[73,34.4,70.4,34.4],[36.8,-31.8,36.8,-8.8],[36.8,10.6,36.8,32.2],[36.3,-31.8,44.4,-31.8],[36.3,32.2,44.8,32.2]])put((a0+a1)/2,(b0+b1)/2,14,()=>hedge(a0,b0,a1,b1,1.1,1.2))
 // the round bed in the plaza
 put(33,-13.5,4,()=>{let [x,z]=at(33,-13.5);level(gnd(x,z));turned('trim',x,z,[[2.6,-.3],[2.6,.45],[2.2,.45],[2.2,.3],[.01,.3]],16,TREAD);shape(shrub,new T.Color(1,1,1),x,.9,z,2.6,1.5,2.6,0,1);furniture.push([x,z,x,z,2.6,false])})
 for(let q of LAMPS)local(...q,1,()=>lamp(q))
 for(let q of MASTS)local(...q,2,()=>mast(q))
 for(let f of FIELDS)for(let s of f.ends)local(...f.g.at(s*f.L,0),4,()=>posts(f,s))
 // between the road and the fields. The line of the wall is cut in pieces, so that each belongs to its own square
 let wall=(line,over)=>line.slice(1).forEach((q,i)=>{let p=line[i],n=Math.ceil(hypot(q[0]-p[0],q[1]-p[1])/50),P=k=>[p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n];for(let k=0;k<n;k++){let [a,b]=[P(k),P(k+1)];stand([a,b,[b[0]+1,b[1]+.3],[a[0]+1,a[1]+.3]],()=>retain([a,b],over))}})
 wall([[REACH,EDGE[0][1]],...EDGE.slice(0,6),at(BACK,NOTCH[1]),at(NOTCH[0],NOTCH[1])]);wall([at(NOTCH[0],NOTCH[2]),at(BACK,NOTCH[2]),...EDGE.slice(6),[7135.5,EDGE.at(-1)[1]]])
 on(NOTCH[0],WALL,-33,25,front)
 stand(SUBWAY([[0,-4],[14.2,-4],[14.2,4],[0,4]]),()=>{steps(TO_SUBWAY,0,7.6,null,DEEP);for(let k of [-1,1])cheek(TO_SUBWAY,k*4.05,.5,.8,null,DEEP)})
 for(let [a,b,h,w] of [[148.6,-30,5,4],[148.7,-24,6,5],[148.6,-17.5,5,4],[148.7,14,6,5],[148.6,20,7,6],[148.7,26,5,4]]){let [x,z]=at(a,b);if(mine(x,z))data.trees.push([x,z,0,h,w])}
 for(let q of TERRACES)q.slice(1).forEach((v,n)=>{let u=q[n];stand([u,v,[v[0]+15,v[1]+2],[u[0]+15,u[1]+2]],()=>terrace(q,n))})
})
})()
