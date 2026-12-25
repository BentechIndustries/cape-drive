'use strict';
// The village of Hout Bay along Main Road, from Kronendal to the beach: the shops, the hotels, stone walls, big trees and the
// planted circle. Outlines come from the map. Fronts, heights, colours and trees follow Street View of October 2026, looked at only.
// What stands away from Main Road follows aerial pictures. Names are plain lettering, never logos.
{
const {grid,at3,face,ahead,aside,up,box_,mass,flat,opening,words,level,around,strip,hip,turned}=CITY.mason
const {front,ground,sheet,stands,rail,sash,sign,board,boards,ridged,door,umbrella,LILY}=CITY.houtKit
const WHITE=0xf1eee6,SLATE=0x4b5157,GREEN=0x1f4a39,TIN=0xb4babb,GLASS=0x3f464a,K=CITY.kit([0,0],[1,0])
const middle=p=>{let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);return [(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2]}
const shell=(p,y0,y1,colour,type=8,top)=>{around(p,(x,z,l,nx,nz)=>strip('shell',x,z,l,nx,nz,y0,y1,colour,type));if(top!==undefined)flat(p,y1,top)}
// a shop window with a thin dark frame, and a dark opening without glass
const pane=(f,a,b,s,y,w,h,nx=2,colour=0xe4e2da)=>sash(f,a,b+s*.03,0,s,y,w,h,nx,1,0x2e3337,colour)
const dark=(f,a,b,s,y,w,h,colour=0x3a3d40)=>face('trim',[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]].map(([u,v])=>at3(f,a+u,b+s*.04,y+v)),ahead(f,s),colour)
const SHOPS=['BAKERY','DELI','SURF SHOP','COFFEE','GIFTS','BARBER','PHARMACY','OPTICIAN','FLOWERS','BOOKS','WINES','BIKES']

// ---------------------------------------------------------------- Kronendal
// The homestead of 1800, now a restaurant: two long wings with a short one between, white walls, and rounded gables.
// The wings are [x from, x to, z from, z to]; the front looks west, at Main Road
const WINGS=[[-2637,-2629.6,12889,12910],[-2622.6,-2615,12890,12915]],LINK=[-2629.6,-2622.6,12897,12902],WALL=3.8,RIDGE=6.5
const outline=t=>{t=Math.abs(t);return t<.3?.8+.2*Math.sqrt(1-(t/.3)**2):t<.66?.8-.42*Math.sin((t-.3)/.36*Math.PI/2):t<.72?.38:.38*(1-((t-.72)/.28)**2)+.04}
// a rounded gable in the plane of g, looking along minus b, w wide at its foot
function rounded(g,w,y,rise,thick=.4,shape=outline){
 let n=36,P=(i,b,h)=>at3(g,(i/n-.5)*w,b,h),top=i=>y+rise*shape(i/n*2-1)
 for(let i=0;i<n;i++){
  for(let [b,s] of [[0,-1],[thick,1]])face('shell',[P(i,b,y),P(i+1,b,y),P(i+1,b,top(i+1)),P(i,b,top(i))],ahead(g,s),WHITE)
  let slope=(top(i+1)-top(i))/(w/n);face('shell',[P(i,-.08,top(i)),P(i+1,-.08,top(i+1)),P(i+1,thick+.05,top(i+1)),P(i,thick+.05,top(i))],[-slope*g.ux,1,-slope*g.uz],0xffffff)}
 for(let [i,s] of [[0,-1],[n,1]])face('shell',[P(i,0,y),P(i,thick,y),P(i,thick,top(i)),P(i,0,top(i))],aside(g,s),WHITE)}
function kronendal(){
 let f=grid(0,0,1,0);level(Math.max(...[...WINGS,LINK].flatMap(([a,b,c,d])=>[[a,c],[b,c],[b,d],[a,d]]).map(q=>gnd(...q)))+.12)
 let roof=(a0,a1,b0,b1,ridge,long)=>{ // two slopes; long: the ridge runs along b
  let e=.35,P=(a,b,y)=>at3(f,a,b,y),drop=.3
  if(long){let m=(a0+a1)/2,k=ridge-WALL,o=k/((a1-a0)/2)*e;for(let [q,s] of [[a0-e,-1],[a1+e,1]])for(let [t,dy] of [[1,0],[-1,-.05]])face('shell',[P(q,b0,WALL-o+dy),P(q,b1,WALL-o+dy),P(m,b1,ridge+dy),P(m,b0,ridge+dy)],[s*k*t,(a1-a0)/2*t,0],t>0?SLATE:WHITE,t>0?11:8)}
  else{let m=(b0+b1)/2,k=ridge-WALL,o=k/((b1-b0)/2)*e;for(let [q,s] of [[b0-e,-1],[b1+e,1]])for(let [t,dy] of [[1,0],[-1,-.05]])face('shell',[P(a0,q,WALL-o+dy),P(a1,q,WALL-o+dy),P(a1,m,ridge+dy),P(a0,m,ridge+dy)],[0,(b1-b0)/2*t,s*k*t],t>0?SLATE:WHITE,t>0?11:8)}}
 let pane_=(x,z,nx,nz)=>opening(x,z,.85,1.15,1.75,nx,nz,WHITE,{round:false,nxw:3,nyw:5,rim:.12,bar:0xf7f5ee})
 for(let [a0,a1,b0,b1] of WINGS){
  mass(f,a0,a1,b0,b1,-2,WALL,WHITE);roof(a0,a1,b0+.3,b1-.3,RIDGE,true)
  rounded(grid((a0+a1)/2,b0-.03,1,0),a1-a0+.3,WALL,RIDGE-WALL+.75);rounded(grid((a0+a1)/2,b1+.03,-1,0),a1-a0+.3,WALL,RIDGE-WALL+.75)
  for(let [z,s] of [[b0,-1],[b1,1]])for(let k of [-.24,.24])pane_((a0+a1)/2+k*(a1-a0),z+s*.02,0,s)}
 let [a0,a1,b0,b1]=LINK;mass(f,a0,a1,b0,b1,-2,WALL,WHITE,{sides:[0,2]});roof(a0-3.4,a1+3.4,b0,b1,5.7,false)
 for(let x of [a0+1.9,a1-1.9]){pane_(x,b0-.02,0,-1);pane_(x,b1+.02,0,1)}
 // the front: a tall gable with a sash window over the green door, single windows beside it and pairs further out. Every window
 // has white panes above and a dark green panel below
 let [w0,,c0,c1]=WINGS[0],m=(c0+c1)/2,g=grid(w0-.04,m,0,-1),centre=t=>{t=Math.abs(t);return t<.56?3.75+1.05*Math.sqrt(1-(t/.56)**2):t<.62?3.55:.45+1.75*(1-(t-.62)/.38)**2+(t>.93?.25:0)};rounded(g,6.1,WALL-.02,1,.45,centre)
 box_('trim',g,0,-.05,WALL+3.55,3.9,.2,.2,WHITE);sash(g,0,-.03,0,-1,WALL+1,1.35,2.1,3,5,0xf7f5ee,GREEN);box_('trim',g,0,-.05,WALL-.12,6,.12,.14,WHITE)
 for(let q of [-1,1]){let P=(a,b,y)=>at3(g,a,b,y);for(let [t,dy] of [[1,0],[-1,-.05]])face('shell',[P(q*2.75,.35,WALL-.1+dy),P(q*2.75,3.7,WALL-.1+dy),P(0,3.7,WALL+2.6+dy),P(0,.35,WALL+2.6+dy)],[0,t,q*-t*.8],t>0?SLATE:WHITE,t>0?11:8)}
 let shutter=(a,b=-.02,f=g,s=-1)=>{box_('trim',f,a,b,.35,1.5,2.55,.1,GREEN);sash(f,a,b+s*.06,0,s,1.7,1.2,1.1,4,3,0xf7f5ee,0xf7f5ee);for(let k of [-.32,.32])box_('trim',f,a+k,b+s*.06,.5,.48,.95,.05,0x2b5a48)}
 for(let k of [-8.4,-5,-2,2,5,8.4])shutter(k)
 box_('trim',g,0,-.03,0,2,3.1,.16,GREEN);for(let k of [-.42,.42]){box_('trim',g,k,-.12,.05,.74,1.5,.06,0x2b5a48)}sash(g,0,-.13,0,-1,1.7,1.5,.95,4,3,0xf7f5ee,GREEN);sign('KRONENDAL',g,0,-.05,0,-1,WALL-.38,2.5,.36,'#a98a3c');for(let k of [-1.35,1.35])box_('trim',g,k,-.18,2.2,.2,.42,.2,0x17191a)
 let [e0,e1,h0,h1]=[WINGS[1][0],WINGS[1][1],WINGS[1][2],WINGS[1][3]];for(let t of [.14,.38,.62,.86])pane_(e1+.02,h0+(h1-h0)*t,1,0);for(let z of [12892.5,12906,12911])pane_(e0-.02,z,-1,0);for(let z of [12892,12906.5])pane_(-2629.58,z,1,0)
 // the stoep: a white wall with an iron rail on it, open at the door, and the curved wall with the name at its north end
 mass(g,-10.7,10.7,-1.25,0,-2,0,WHITE,{top:0x9c6a55});for(let [a0,a1] of [[-10.7,-1.3],[1.3,10.7]]){box_('shell',g,(a0+a1)/2,-1.2,-2,a1-a0,2.25,.24,WHITE);stands(g,a0,-1.2,.14,a1,-1.2);for(let h of [.5,.85])box_('trim',g,(a0+a1)/2,-1.2,h,a1-a0,.05,.05,0x17191a);let n=5;for(let i=0;i<=n;i++)box_('trim',g,a0+.05+(a1-a0-.1)*i/n,-1.2,.2,.08,.8,.08,0x17191a)}
 box_('shell',g,-10.6,-.6,-2,.24,2.25,1.3,WHITE);stands(g,-10.6,-1.2,.14,-10.6,0)
 {let n=9,q=t=>[10.7+3.1*Math.sin(t*1.45),-1.2+1.6*(1-Math.cos(t*1.45))];for(let i=0;i<n;i++){let [a,b]=q(i/n),[u,v]=q((i+1)/n),l=hypot(u-a,v-b),A=g.at(a,b),B=g.at(u,v),h=grid((A[0]+B[0])/2,(A[1]+B[1])/2,(B[0]-A[0])/l,(B[1]-A[1])/l);box_('shell',h,0,0,-2,l+.05,2.75+.55*Math.sin((i+.5)/n*PI),.22,WHITE)}box_('shell',g,12.2,.2,-2,3.2,2.8,.24,WHITE);stands(g,10.7,-1.2,.14,12.6,-.8);stands(g,12.6,-.8,.14,13.8,.3);stands(g,13.8,.3,.14,10.7,.3)}
 sign('KRONENDAL',g,12,-1.12,0,-1,.8,1.9,.32,'#5b4a24');sign('1713',g,12,-1.12,0,-1,.4,1,.28,'#5b4a24')}

// ---------------------------------------------------------------- Mainstream, at the way in from Main Road
// two storeys of white plaster: brown brick shopfronts below, a gallery with square openings above
const mainstream=p=>()=>{
 let f=grid(-2398.7,14053.6,-.9985,.0545),L=44;level(gnd(...f.at(8,-1))+.05);shell(p,-3,7.1,LILY,8,0xe6e6e0)
 box_('shell',f,3,1.6,6.9,6.4,2.2,3.4,LILY);sign('MAINSTREAM',f,3,-.1,0,-1,7.9,5.2,.8,'#3a5560')
 box_('shell',f,L/2,-.7,3.35,L,.45,1.6,LILY);box_('shell',f,L/2,-1.42,3.75,L,.8,.14,LILY)
 for(let i=0,n=8;i<=n;i++){let a=.2+(L-.4)*i/n;box_('shell',f,a,-1.3,-2,.5,5.4,.4,LILY);stands(f,a,-1.3,.25);if(i<n){let m=a+(L-.4)/n/2;dark(f,m,0,-1,4.1,3.9,2.1);box_('trim',f,m,-.12,4.1,3.7,.05,.05,0xb9bdbf);box_('trim',f,m,-.02,-.6,4.9,3.9,.1,0x7a4b3a);pane(f,m,-.08,-1,.25,3.6,2.3,3,0x7a4b3a);board(SHOPS[i%12],f,m,-.12,0,-1,3,3.4,.5,'#f3f0e8',[0x35505c,0x6b2f2c,0x2d3f35][i%3])}}}
// ---------------------------------------------------------------- the low shops round the car park south of it
function hipped(f,a0,a1,b0,b1,y,rise,colour=TIN){hip(f,a0-.4,a1+.4,b0-.4,b1+.4,y,rise,colour,12)}
const lowShops=p=>()=>{
 let f=grid(-2390.3,14102.2,0,1),P=(a,b,y)=>at3(f,a,b,y);level(gnd(-2388.5,14113)+.05) // a goes south along the road, b into the buildings
 // the Woodcutters Arms: white, with a steep gable to the road and a green board over the way in
 mass(f,.3,21.8,0,15.6,-2.5,3.2,LILY,{top:null});mass(f,10.3,24.3,15.6,24,-2.5,3.2,LILY,{top:null});hipped(f,.3,21.8,0,15.6,3.2,4,0xc3c7c4);hipped(f,10.3,24.3,14,24,3.2,3,0xc3c7c4)
 mass(f,12.9,20.3,-2.6,3,-2.5,3.2,LILY,{top:null});face('shell',[P(12.9,-2.6,3.2),P(20.3,-2.6,3.2),P(16.6,-2.6,6.9)],ahead(f,-1),LILY);for(let s of [-1,1])sheet([P(16.6+s*4.1,-2.9,2.82),P(16.6+s*4.1,8,2.82),P(16.6,8,7),P(16.6,-2.9,7)],[f.ux*s,.9,f.uz*s],0xc3c7c4,12)
 for(let a of [14.5,16.6,18.7])pane(f,a,-2.6,-1,.5,1.5,2,2);sign('SPIRIT',f,16.6,-2.6,0,-1,4.1,2.2,.6,'#8b8f8d')
 sheet([P(.1,-1.5,2.6),P(12.3,-1.5,2.6),P(12.3,.1,3.1),P(.1,.1,3.1)],[f.uz*.3,1,-f.ux*.3],0xc3c7c4,12);box_('trim',f,6.3,-1.5,2.45,12,.62,.1,0x23493a);sign('WOODCUTTERS ARMS',f,6.3,-1.46,0,-1,2.76,7.4,.46,'#e9d9a0');for(let a of [.4,4.3,8.3,12]){box_('trim',f,a,-1.35,-1.5,.14,4.1,.14,0x23493a);stands(f,a,-1.35,.1)}
 for(let a of [2.5,10.3])pane(f,a,0,-1,.7,2.8,1.7,3);door(f,6.3,0,0,-1,2,2.3,0xa3392d);for(let a of [12.6,17.3,22])pane(f,a,24,1,.9,1.8,1.4,2)
 // shops behind white posts, under a long tin roof
 mass(f,34.3,50.6,-2.4,8,-2.5,3,0xd9d2c4,{top:null});mass(f,25.2,46,8,25,-2.5,3,0xd9d2c4,{top:null});hipped(f,34.3,50.6,-2.4,8,3,3);hipped(f,25.2,46,7,25,3,3.6)
 sheet([P(34,-5.1,2.5),P(51,-5.1,2.5),P(51,-2.3,3.2),P(34,-2.3,3.2)],[f.uz*.25,1,-f.ux*.25],TIN,12);for(let i=0;i<=5;i++){let a=34.3+16.4*i/5;box_('trim',f,a,-4.95,-1.5,.2,4.05,.2,WHITE);stands(f,a,-4.95,.12);if(i<5)i===2?door(f,a+1.64,-2.4,0,-1,1.8,2.3,0x4a2f22):pane(f,a+1.64,-2.4,-1,.3,2.7,2.1,3,0x3d3129)}
 board('THE OLD POST OFFICE',f,42.5,-5.15,0,-1,2.35,6,.42,'#3a4146',0xe9e7df);for(let i=0;i<4;i++)pane(f,28+5*i,25,1,.7,2.4,1.7,2);for(let b of [12,17,21])sash(f,25.18,b,-1,0,.8,2,1.6,2,1,0x3a3f42,0xd9d2c4)}
// two gables of dark brown brick with white edges, and white shops between them
const twoGables=p=>()=>{
 let f=grid(-2387,14155.5,.306,.952),L=21.2,P=(a,b,y)=>at3(f,a,b,y),BROWN=0x57423a;level(Math.max(gnd(...f.at(0,-1)),gnd(...f.at(L,-1)))+.05);shell(p,-3,3,0xe9e5da,8);hipped(f,.3,L-.3,.6,14,3,3.4);hipped(f,3,16,12,30,3,3.2)
 let outline=t=>{t=Math.abs(t);return t<.3?4.6+.75*Math.cos(t/.3*PI/2):t<.62?4.6-1.1*Math.sin((t-.3)/.32*PI/2):t<.7?3.5:3.5-.55*Math.sin((t-.7)/.3*PI/2)},w=4.6
 for(let c of [2.5,L-2.5]){let n=24,top=i=>outline(i/n*2-1),x=i=>c+(i/n-.5)*w
  for(let i=0;i<n;i++){for(let [b,s] of [[-.55,-1],[-.2,1]])face('shell',[P(x(i),b,-1),P(x(i+1),b,-1),P(x(i+1),b,top(i+1)),P(x(i),b,top(i))],ahead(f,s),BROWN,20);let k=(top(i+1)-top(i))/(w/n);face('shell',[P(x(i),-.68,top(i)+.06),P(x(i+1),-.68,top(i+1)+.06),P(x(i+1),-.1,top(i+1)+.06),P(x(i),-.1,top(i)+.06)],[-k*f.ux,1,-k*f.uz],0xffffff);face('trim',[P(x(i),-.66,top(i)-.2),P(x(i+1),-.66,top(i+1)-.2),P(x(i+1),-.66,top(i+1)+.07),P(x(i),-.66,top(i)+.07)],ahead(f,-1),0xffffff)}
  for(let s of [-1,1])face('shell',[P(c+s*w/2,-.55,-1),P(c+s*w/2,0,-1),P(c+s*w/2,0,2.95),P(c+s*w/2,-.55,2.95)],aside(f,s),BROWN,20);pane(f,c,-.56,-1,.4,2.2,2.2,2,0xffffff)}
 sheet([P(4.9,-1.9,2.5),P(L-4.9,-1.9,2.5),P(L-4.9,.1,3.1),P(4.9,.1,3.1)],[f.uz*.3,1,-f.ux*.3],TIN,12);for(let i=0;i<=3;i++){let a=5+(L-10)*i/3;box_('trim',f,a,-1.8,-1.5,.18,4.05,.18,WHITE);stands(f,a,-1.8,.12);if(i<3)i===1?door(f,a+1.9,0,0,-1,1.8,2.3,0x4a2f22):pane(f,a+1.9,0,-1,.4,2.6,2,3)}
}
// ---------------------------------------------------------------- number 29: a long white house behind iron lace
const lace=p=>()=>{
 let {f,long:L,deep}=front(p,.83,-.55),P=(a,b,y)=>at3(f,a,b,y),b0=2.8,IRON=0x1d2022;level(ground(f,L,2)+.35);mass(f,0,L,b0,Math.min(deep,13),-3,3.1,LILY,{top:null});hip(f,-.3,L+.3,b0-.2,Math.min(deep,13)+.3,3.1,2.4,TIN,12)
 mass(f,0,L,0,b0,-3,.0,0x9a5a44,{type:20,top:0xa8674f});sheet([P(-.3,-.15,2.55),P(L+.3,-.15,2.55),P(L+.3,b0,3.1),P(-.3,b0,3.1)],[f.uz*.2,1,-f.ux*.2],TIN,12)
 let n=Math.round(L/3.7);for(let i=0;i<=n;i++){let a=.1+(L-.2)*i/n;box_('trim',f,a,.1,0,.1,2.6,.1,IRON);stands(f,a,.1,.08);for(let s of [-1,1])for(let k=1;k<5;k++)if((i>0||s>0)&&(i<n||s<0))box_('trim',f,a+s*k*.17,.1,2.52-.42/k,.17,.42/k,.05,IRON)
  if(i<n){let m=a+(L-.2)/n/2;if(i%2){opening(...f.at(m,b0-.02),0,1.3,2.5,f.uz,-f.ux,LILY,{round:true,nxw:2,nyw:3,bar:0x3a241a,rim:.1})}else sash(f,m,b0-.03,0,-1,.8,1.3,1.4,3,3,0x4a2c1f,LILY)}}
 for(let [t,c] of [[.12,0xb8643f],[.4,0x9a5c3f],[.88,0xb8643f]]){let [x,z]=f.at(L*t,.45);turned('trim',x,z,[[.2,0],[.27,.45]],8,c);shape9(x,z,.8,.5)}}
const shape9=(x,z,y,r)=>{let t=turned;for(let k of [0,1])t('trim',x,z,k?[[r*.95,y+.1],[r*.4,y+.45],[0,y+.6]]:[[0,y-.4],[r*.8,y-.2],[r*.95,y+.1]],7,0x4d6b34)}
// ---------------------------------------------------------------- the yellow row with six dormers, the corner block and the round pavilion
const yellow=p=>()=>{
 let CREAM=0xe0c998,f=grid(-2233.2,14337,.6805,.7327),L=30.6,P=(a,b,y)=>at3(f,a,b,y);level(gnd(...f.at(L/2,-1.5))+.05);shell(p.filter(([x,z])=>x>-2247||z>14356),-3,6.3,CREAM,8,0x8e8f8b)
 let n=7,w=L/n;for(let i=0;i<=n;i++){let a=L*i/n;box_('shell',f,Math.min(L-.3,Math.max(.3,a)),-1.9,-1.5,.6,4.7,.6,CREAM);stands(f,Math.min(L-.3,Math.max(.3,a)),-1.9,.3)}
 box_('shell',f,L/2,-1.1,3.05,L,1.15,2.2,CREAM);for(let i=0;i<n;i++){let a=(i+.5)*w;pane(f,a,0,-1,.15,w-1,2.6,3,CREAM);board(SHOPS[(i*5+2)%12],f,a,-2.15,0,-1,3.62,w-1.2,.55,i%3===1?'#f4f1e6':'#2c3a4a',i%3===1?0x33506b:0xe9e5d8);dark(f,a,0,-1,4.35,w-.9,1.75,0x514a40);box_('trim',f,a,-.05,4.35,.9,1.7,.06,0xe6e0cf)}
 for(let i=0;i<=n;i++)box_('shell',f,Math.min(L-.25,Math.max(.25,i*w)),-.9,4.2,.4,2.1,1.8,CREAM);box_('shell',f,L/2,-.9,6.05,L,.28,2.2,0xcdb684)
 for(let i=0;i<6;i++){let a=L*(i+.5)/6,D=3.4;mass(f,a-1.25,a+1.25,D,D+5,6.2,7.7,0xf2efe4,{top:null});for(let s of [-1,1])sheet([P(a+s*1.6,D-.35,7.35),P(a+s*1.6,D+5,7.35),P(a,D+5,9.4),P(a,D-.35,9.4)],[f.ux*s,.8,f.uz*s],0x7f9a86,12);face('shell',[P(a-1.25,D,7.7),P(a+1.25,D,7.7),P(a,D,9.25)],ahead(f,-1),0xf2efe4);sash(f,a,D-.02,0,-1,6.5,1.1,1.3,2,2,0x6b8a78,0xf2efe4)}
 for(let i=0;i<9;i++)sheet([P(2+i*2.9,10,6.5),P(4.6+i*2.9,10,6.5),P(4.6+i*2.9,14,7.7),P(2+i*2.9,14,7.7)],[f.uz*.3,1,-f.ux*.3],0x1f2a3c,8,0x8b8f92)
 // the corner block, with a brown roof
 let g=grid(-2248.2,14337,1,-.06),Q=(a,b,y)=>at3(g,a,b,y);mass(g,0,14,0,9.5,-3,6.6,CREAM,{top:null});ridged(g,-.3,14.3,-.5,10,6.6,2.6,0x6d5242,CREAM,11,.4);for(let i=0;i<5;i++)sheet([Q(1.3+i*2.4,.9,7.55),Q(3.5+i*2.4,.9,7.55),Q(3.5+i*2.4,3.6,8.95),Q(1.3+i*2.4,3.6,8.95)],[g.uz*.52,1,-g.ux*.52],0x1c2638,8,0x6d5242)
 for(let i=0;i<4;i++){let a=1.9+i*3.4;pane(g,a,0,-1,.3,2.6,2.2,2,CREAM);sash(g,a,-.02,0,-1,4.1,1.5,1.4,2,2,0x4d3a30,0xf2ead6)}box_('trim',g,7,-.06,3.05,14,.7,.12,0x2f5d93);sign('PROPERTY   BANK   TRAVEL',g,7,-.08,0,-1,3.4,8,.4,'#f3f3ee')
 // the pavilion: eight sides under a pyramid roof with a lantern
 let [x,z]=[-2258.6,14347.6];turned('shell',x,z,[[6.2,-3],[6.2,3.1]],8,0xbda97f,8,PI/8);turned('shell',x,z,[[7.8,2.95],[7.8,3.1],[2,5.9],[0,5.9]],8,0x7d796f,12,PI/8);turned('shell',x,z,[[7.7,2.94],[0,2.94]],8,0xcfc6b2,8,PI/8);turned('shell',x,z,[[1.5,5.7],[1.5,6.7]],8,0xd9d2bf,8,PI/8);turned('shell',x,z,[[2,6.7],[0,7.6]],8,0x7d796f,12,PI/8)
 for(let i=0;i<8;i++){let r=i*PI/4,nx=Math.cos(r),nz=Math.sin(r),q=5.76;opening(x+nx*q,z+nz*q,.3,3,2.2,nx,nz,0xcdbd97,{round:false,nxw:3,nyw:1,bar:0x4d3a30,rim:.1});let [X,Z]=[x+Math.cos(r+PI/8)*7.3,z+Math.sin(r+PI/8)*7.3];turned('trim',X,Z,[[.14,-1.5],[.14,3]],6,0x5a4636);furniture.push([X,Z,X,Z,.14,false])}}
// ---------------------------------------------------------------- red brick flats with white balconies, over shops
const beachBlock=(p,shops)=>()=>{
 let {f,long:L,deep:D}=front(p,.75,-.66),P=(a,b,y)=>at3(f,a,b,y),BRICK=0xb5705a,W=0xeeece6;level(gnd(...f.at(L/2,-2))+.05);shell(p,-3,9.5,BRICK,20,0x8a8c8a)
 let faces=shops?[[0,-1]]:[[0,-1],[D,1]];for(let [b,s] of faces){let n=Math.round(L/5.2),w=L/n;for(let y of [3.1,6.2,9.1])box_('shell',f,L/2,b+s*.06,y,L+.1,.42,.24,W)
  for(let i=0;i<n;i++){let a=(i+.5)*w;for(let k of [1,2]){let y=k*3.1+.42
    if(i%2){dark(f,a,b,s,y,w-.5,2.5,0x47423d);opening(...f.at(a,b+s*.05),y+.1,w-1.6,2.1,-f.uz*s,f.ux*s,W,{round:false,nxw:3,nyw:1,bar:W,rim:.06});box_('shell',f,a,b+s*.75,y-.3,w-.3,.2,1.5,W);box_('shell',f,a,b+s*1.45,y-.1,w-.3,1,.12,W);for(let t of [-1,1]){box_('shell',f,a+t*(w/2-.2),b+s*.75,y-.1,.12,1,1.4,W)}}
    else for(let t of [-1,1])sash(f,a+t*w*.22,b+s*.02,0,s,y+.75,1.35,1.35,2,1,W,W)}
   if(shops)pane(f,a,b,s,.15,w-.7,2.5,3,W);else{sash(f,a-w*.2,b+s*.02,0,s,.9,1.4,1.3,2,1,W,W);sash(f,a+w*.2,b+s*.02,0,s,.9,1.4,1.3,2,1,W,W)}}
  if(shops){box_('shell',f,L/2,b+s*1.3,2.75,L+.4,.42,2.7,W);for(let i=0;i<=n;i+=2){let a=Math.min(L-.2,Math.max(.2,i*w));box_('trim',f,a,b+s*2.4,-1.5,.18,4.3,.18,W);stands(f,a,b+s*2.4,.12)}for(let i=1;i<n;i+=2)board(['BEACH STORE','PIZZA','ICE CREAM','SWIMWEAR','LAUNDRY','GRILL'][(i-1)/2%6],f,(i+.5)*w,b+s*2.68,0,s,2.96,w-1.4,.36,'#f4f3ee',[0x2f5d93,0xa33a2c,0x3f7f86][(i>>1)%3])}}
 for(let [a,s] of [[0,-1],[L,1]])for(let k of [1,2])for(let t of [.3,.7])sash(f,a+s*.02,D*t,s,0,k*3.1+1.1,1.4,1.3,2,1,W,W)
 for(let i=0;i<4;i++)box_('shell',f,L*(i+.5)/4,D/2,9.4,3,1.2,2.4,0xb9b4aa)}
// ---------------------------------------------------------------- the brown brick restaurant on the corner by the beach
const corner=p=>()=>{
 let {f,long:L,deep:D}=front(p,.78,.62),P=(a,b,y)=>at3(f,a,b,y),BRICK=0xbc9a78,TILE=0xb2614a;level(gnd(...f.at(L/2,-1))+.06);let [a0,a1,b0,b1]=[4,L-3.4,5,D-3.5]
 mass(f,a0-1.6,a1+1.6,b0-1.6,b1+1.6,-3,2.9,0xb59168,{type:20,top:null})
 for(let [q0,q1,n] of [[[a0-4.2,b0-4.2],[a1+4.2,b0-4.2],[0,-1]],[[a1+4.2,b0-4.2],[a1+4.2,b1+3],[1,0]],[[a1+4.2,b1+3],[a0-4.2,b1+3],[0,1]],[[a0-4.2,b1+3],[a0-4.2,b0-4.2],[-1,0]]]){let inn=([a,b])=>[Math.min(a1,Math.max(a0,a)),Math.min(b1,Math.max(b0,b))];sheet([P(...q0,2.55),P(...q1,2.55),P(...inn(q1),4.1),P(...inn(q0),4.1)],[(n[0]*f.ux-n[1]*f.uz)*.4,1,(n[0]*f.uz+n[1]*f.ux)*.4],TILE,11,0x6d4a34)}
 for(let i=0;i<=5;i++){let a=a0-4+(a1-a0+8)*i/5;box_('trim',f,a,b0-4,-1.5,.3,4.05,.3,BRICK,20);stands(f,a,b0-4,.2)}for(let i=1;i<=3;i++){let b=b0-4+(b1-b0+6.8)*i/3;for(let a of [a0-4,a1+4]){box_('trim',f,a,b,-1.5,.3,4.05,.3,BRICK,20);stands(f,a,b,.2)}}
 mass(f,a0,a1,b0,b1,2.9,8.9,BRICK,{type:20,top:0x9a9388});box_('trim',f,(a0+a1)/2,b0-.03,6.35,a1-a0+.1,.28,.1,0xe9e3d3)
 for(let y of [4.6,6.95])for(let i=0,n=5;i<n;i++)sash(f,a0+(a1-a0)*(i+.5)/n,b0-.02,0,-1,y,1.5,1.05,2,1,0xe9e3d3,BRICK)
 for(let [a,s] of [[a0,-1],[a1,1]])for(let y of [4.6,6.95])for(let t of [.25,.6])sash(f,a+s*.02,b0+(b1-b0)*t,s,0,y,1.5,1.05,2,1,0xe9e3d3,BRICK)
 for(let i=0;i<4;i++)pane(f,a0+(a1-a0)*(i+.5)/4,b0-1.6,-1,.4,2.4,2,3,0xe9e3d3)
 {let n=14,c=(a0+a1)/2,w=6.4,h=t=>9.2+1.5*Math.cos(t*PI/2);for(let i=0;i<n;i++){let [s,t]=[i/n*2-1,(i+1)/n*2-1];for(let [b,k] of [[b0,-1],[b0+.35,1]])face('shell',[P(c+s*w/2,b,8.8),P(c+t*w/2,b,8.8),P(c+t*w/2,b,h(t)),P(c+s*w/2,b,h(s))],ahead(f,k),BRICK,20);face('shell',[P(c+s*w/2,b0-.05,h(s)),P(c+t*w/2,b0-.05,h(t)),P(c+t*w/2,b0+.4,h(t)),P(c+s*w/2,b0+.4,h(s))],[0,1,0],0xc9a883)}}
 for(let a=a0+.3;a<=a1;a+=(a1-a0-.6)/6)for(let b of [b0+.4,b1-.4]){box_('trim',f,a,b,8.9,.2,1.9,.2,BRICK)}for(let a=a0+.3;a<=a1;a+=(a1-a0-.6)/9)box_('trim',f,a,(b0+b1)/2,10.8,.12,.18,b1-b0+.8,0x6b4c34);for(let b of [b0+.4,b1-.4])box_('trim',f,(a0+a1)/2,b,10.65,a1-a0+.6,.18,.14,0x6b4c34)
 rail(f,a0-3.8,b0-4,a1+3.8,b0-4,0,0xe5e2da,.9)}
// ---------------------------------------------------------------- dark painted brick with a balcony, opposite the corner
const seattle=p=>()=>{
 let {f,long:L,deep:D}=front(p,-.78,.62),COAL=0x565c62,FASCIA=0xe9e8e2,P=(a,b,y)=>at3(f,a,b,y);level(gnd(...f.at(L/2,-3))+.75);mass(f,0,L,0,D,-3.5,6.1,COAL,{type:20,top:0x9b9d9a})
 box_('shell',f,L/2,D/2-.4,6.05,L+1.2,.5,D+1.8,FASCIA);let m=L*.52
 // the balcony on the left, seen from the road, behind a timber rail
 dark(f,m+(L-m)/2,0,-1,3.35,L-m-.6,2.4,0x34383c);for(let i=0;i<2;i++)opening(...f.at(m+(L-m)*(i+.5)/2,-.05),3.4,3.2,2.1,f.uz,-f.ux,COAL,{round:false,nxw:3,nyw:1,bar:0x6a4a34,rim:.08});box_('shell',f,m+(L-m)/2,-.8,3.05,L-m,.24,1.6,COAL);for(let h of [.25,.55,.85])box_('trim',f,m+(L-m)/2,-1.52,3.3+h,L-m-.1,.14,.07,0x8a5a3c);for(let a of [m+.1,L-.1]){box_('shell',f,a,-1.45,-1.5,.3,7.6,.3,COAL,20);stands(f,a,-1.45,.2)}
 for(let t of [.14,.44,.8])sash(f,m*t,-.02,0,-1,4,1.7,1.35,2,1,0x25292c,COAL)
 for(let a of [L*.62,L*.86])pane(f,a,0,-1,.05,3.6,2.4,3,COAL);for(let a of [L*.12,L*.3,L*.44])pane(f,a,0,-1,.05,2.1,2.3,2,COAL)
 board('COFFEE COMPANY',f,L*.76,-1.6,0,-1,2.85,5,.5,'#f2f1ec',0x2f3a48);board('THAI & NOODLE BAR',f,L*.25,-.1,0,-1,2.95,5.4,.8,'#b4312a',0xf4f3ee)
 mass(f,0,L,-3.4,0,-3.5,0,0x8f918f,{top:0x9b9c99});for(let i=1;i<=4;i++)box_('trim',f,L*.52,-3.4-.32*i+.16,-1.5,2.6,1.5-.17*i,.32,0xa3a4a1)
 for(let [a,b] of [[.1,L*.52-1.4],[L*.52+1.4,L-.1]]){for(let h of [.45,.95])box_('trim',f,(a+b)/2,-3.3,h,b-a,.05,.05,0xaeb4b8);for(let i=0;i<=3;i++)box_('trim',f,a+(b-a)*i/3,-3.3,0,.06,1,.06,0xaeb4b8);stands(f,a,-3.3,.08,b,-3.3)}
 for(let [a,s] of [[0,-1],[L,1]])for(let y of [.8,3.9])sash(f,a+s*.02,D*.5,s,0,y,1.5,1.2,2,1,0x25292c,COAL)}
// ---------------------------------------------------------------- Chapmans Peak Hotel
// teal plaster with white edges: a tall gabled wing at the south end, a gallery of two storeys, a lower wing, and a glazed room
const hotel=p=>()=>{
 let f=grid(-2165.5,14544.4,.492,-.8706),L=40.4,TEAL=0x728a88,W=0xf3f2ec,P=(a,b,y)=>at3(f,a,b,y);level(Math.max(gnd(...f.at(4,-1)),gnd(...f.at(22,-1)))+.55);shell([[-2157,14552.9],[-2165.5,14551.9],[-2166.5,14581.7],[-2154.4,14582],[-2142.5,14574],[-2139.1,14553.2]],-4,6,0xd9dcda,8,0x9b9d9a);mass(f,.6,L-.6,9.4,22,-4,3.2,TEAL,{top:0x8b8f8e})
 let tall=(a0,a1,b0,b1,high,rise,chimneys)=>{let m=(a0+a1)/2;mass(f,a0,a1,b0,b1,-4,high,TEAL,{top:null});ridgeB(f,a0,a1,b0,b1,high,rise,0x4a4f55);for(let [b,s] of [[b0,-1],[b1,1]]){face('shell',[P(a0,b,high),P(a1,b,high),P(m,b,high+rise)],ahead(f,s),TEAL)}
  for(let s of [-1,1]){let e=m+s*(a1-a0)/2;for(let [w,o] of [[.34,.06]])face('trim',[P(e,b0-o,high-.05),P(m,b0-o,high+rise-.05),P(m,b0-o,high+rise+w),P(e,b0-o,high+w)],ahead(f,-1),W);sheet([P(e+s*.12,b0-.3,high+.05),P(m,b0-.3,high+rise+.3),P(m,b0+.3,high+rise+.3),P(e+s*.12,b0+.3,high+.05)],[f.ux*s*.8,1,f.uz*s*.8],W,8,W);if(chimneys)box_('shell',f,e-s*.35,b0+.5,high-.3,.9,1.5,1,TEAL)}}
 tall(.4,8.6,-.6,11,7.4,3.4,true);tall(23.6,30.6,-.4,9.5,5.9,2.7,true)
 for(let y of [1,3.95])sash(f,4.5,-.62,0,-1,y,1.7,1.75,2,2,0x5a3a2c,W);sash(f,4.5,-.62,0,-1,7.6,1.3,1.25,2,2,W,W);box_('trim',f,4.5,-.66,3.35,8.2,.16,.1,W)
 for(let a of [25.6,28.6])sash(f,a,-.42,0,-1,3.7,1.2,1.5,2,2,0x5a3a2c,W);for(let a of [25.6,28.6])sash(f,a,-.42,0,-1,.6,1.6,1.9,2,2,0x5a3a2c,W)
 // the concrete wing behind, with balconies
 {let g=grid(-2165.6,14552,-.033,.9995);for(let i=0;i<5;i++)for(let y of [.2,3.1]){let a=3+i*5.9;if(a>28)continue;let q=grid(...g.at(a,0),g.ux,g.uz);opening(...q.at(0,.04),y,4,2.2,-1,-.03,0xd9dcda,{round:false,nxw:3,nyw:1,bar:0x4a4f55,rim:.06});box_('trim',q,0,-1.0,y+2.75-.2-2.6,5.2,.16,1.9,0xc9ccca)}}
 // the gallery
 mass(f,8.6,23.6,2.6,11,-4,6,TEAL,{top:null});ridged(f,8.2,24,.4,11.4,6,3,0x4a4f55,TEAL,11,.1);box_('shell',f,16.1,1.1,2.95,15,.25,3,W);for(let i=0;i<=5;i++){let a=8.8+14.6*i/5;box_('trim',f,a,-.3,-1.5,.2,7.4,.2,W);stands(f,a,-.3,.13);if(i<5){let m=a+1.46;i===2?door(f,m,2.6,0,-1,1.6,2.3,0x5a3a2c):pane(f,m,2.6,-1,.3,1.9,2.1,2,W);opening(...f.at(m,2.58),3.3,1.6,2.2,f.uz,-f.ux,W,{round:false,nxw:2,nyw:3,bar:0x5a3a2c,rim:.1})}}rail(f,8.8,-.28,23.4,-.28,3.2,W,.95)
 // the room with roll-down blinds on brown posts
 mass(f,30.6,L,1.5,9,-4,3.3,TEAL,{top:null});sheet([P(26,-4.6,2.9),P(L+.2,-4.6,2.9),P(L+.2,1.6,3.6),P(26,1.6,3.6)],[f.uz*.12,1,-f.ux*.12],0x9a8a74,12,0x6b4c34);for(let i=0;i<=4;i++){let a=26.2+(L-26.4)*i/4;box_('trim',f,a,-4.4,-2,.26,5,.26,0x6b4633);stands(f,a,-4.4,.16)}box_('trim',f,(26.2+L)/2,-4.4,2.7,L-26,.26,.2,0x6b4633);for(let i=0;i<4;i++)opening(...f.at(26.2+(L-26.4)*(i+.5)/4,1.46),.4,3,2.1,f.uz,-f.ux,TEAL,{round:false,nxw:3,nyw:1,bar:0x4a4f55,rim:.05})
 // the low wall in front, open at the steps
 for(let [a0,b0,a1,b1] of [[.4,-.6,.4,-4.6],[.4,-4.6,13.6,-4.6],[13.6,-4.6,13.6,-3],[18.6,-3,18.6,-4.6],[18.6,-4.6,L,-4.6],[L,-4.6,L,1.5]]){let w=Math.abs(a1-a0)+.26,d=Math.abs(b1-b0)+.26;box_('shell',f,(a0+a1)/2,(b0+b1)/2,-2.6,w,3.5,d,TEAL);box_('trim',f,(a0+a1)/2,(b0+b1)/2,.9,w+.08,.1,d+.08,W);stands(f,a0,b0,.15,a1,b1)}
 mass(f,.4,L,-4.5,.6,-3.5,0,0xa7a298,{top:0xb1a898});for(let i=1;i<=4;i++)box_('trim',f,16.1,-4.5-.3*i+.15,-2,4.6,2-.14*i,.3,0xb9a98f)
 for(let [a,b] of [[3,-2.8],[7,-2.8],[11,-2.8]])umbrella(f,a,b,0,0x23272a);sign('CHAPMANS PEAK HOTEL',f,16.1,-.36,0,-1,5.75,7.6,.5,'#2f5552',0xf3f2ec)}
// a roof with its ridge along b
function ridgeB(f,a0,a1,b0,b1,y,rise,colour){let P=(a,b,h)=>at3(f,a,b,h),m=(a0+a1)/2;for(let s of [-1,1]){let e=m+s*(a1-a0)/2;sheet([P(e+s*.25,b0,y-.2),P(e+s*.25,b1,y-.2),P(m,b1,y+rise),P(m,b0,y+rise)],[f.ux*s*rise,(a1-a0)/2,f.uz*s*rise],colour,11)}}

// ---------------------------------------------------------------- what the other buildings look like
// [middle of the outline, floors, wall, roof (null: flat), colour of a flat roof, front, more]
const shop={look:'late',flat:true,rails:0,high:3.9,bay:3.4,frac:.4,kind:1,faces:()=>true}
const SEEN=[
 [-2521,14069,2,0xeeece6,null,0xb9bab6,{...shop,frac:.72,board:0x3c5560,shops:['Supermarket','Clothing','Bank','Pharmacy','Phones','Stationery']}],
 [-2479,14157,1,0xf0eee8,null,0xf2f2ee,{...shop,high:6.4,frac:.2,board:0x2f4f7c,shops:['Pick n Pay','Pick n Pay','Pick n Pay Clothing']}],
 [-2424,14263,1,0xe7e1d3,null,0x74797c,{...shop,high:6,frac:.2,board:0x2b7f7a,shops:['Checkers','Checkers','PEP','Capitec Bank']}],
 [-2492,14235,1,0xd9cdb4,null,0xc9c9c4,{look:'late',flat:true,rails:0,high:4.2,kind:1,frac:.5,shops:false}],
 [-2225,14110,2,0xeccfa4,null,0x7f8f7c,{look:'main',flat:true,high:3.5,trim:0xf0e2c6,bay:3.1,frac:.38,kind:1,shops:false}],
 [-2150,14357,3,0xd9dad8,null,0x9b9d9a,{...shop,high:3.3,frac:.5,board:0xf0efea,slab:0xf4f3ee,kind:1,shops:['Coffee','Estate Agent','Deli','Hairdresser','Design','Gallery']}],
 [-2341,14153,3,0xf2f1ec,null,0xb9bab6,{look:'flats',flat:true,floors:3,kind:1,trim:0xffffff,rails:'solid',shops:false}],
 [-2305,14214,2,0xe9e0c4,0x6b5038,null,{look:'house',flat:false,shops:false}],
 [-2279,14244,1,0xeadfc2,0x6b5038,null,{look:'house',flat:false,shops:false}],
 [-2254,14264,2,0xeadfc2,0x6b5038,null,{look:'house',flat:false,shops:false}],
 [-2209.7,14308.9,1,0xe9e6dc,0x4f7f6c,null,{look:'main',flat:false,high:3.4,shops:['Bistro']}],
 [-2212.4,14291.9,1,0xe9e6dc,0x4f7f6c,null,{look:'main',flat:false,high:3.4,shops:['Garden Cafe']}],
 [-2115.5,14449.7,1,0xe9e4d6,0x7a6a5c,null,{look:'house',flat:false,shops:false}],
 [-2682,12588,1,WHITE,0x6a6f72,null,{look:'church',flat:false,shops:false},'church']]
const DRAWN=[[-2337.6,14178.5,p=>gatehouse(p)],[-2417,14032,mainstream],[-2403,14128,lowShops],[-2396,14170,twoGables],[-2337,14250,lace],[-2239,14363,yellow],[-2201,14387,p=>beachBlock(p,true)],[-2216,14406,p=>beachBlock(p,false)],[-2178,14429,corner],[-2127,14397,seattle],[-2147,14546,hotel]]
const GONE=[[-2176,14414],[-2125.6,14507],[-2123.7,14523]] // the tiled roof of the corner restaurant, drawn with it, and a block that was pulled down for a building site
// names on the wall: [text, x, z, the way it looks, height above the ground, width, height of the letters, ink, board]
const NAMES=[['HOUT BAY MANOR',-2233,14099,-.848,.53,6.3,6,.5,'#3a3f45']]

// ---------------------------------------------------------------- along the road
// the east side of Main Road. A bank of loose stones under tall bushes comes first, then white garden walls with a black rail
// on them, up to a small gatehouse and round the drive of the flats, then walls of big stones that hold up the gardens
const BANK=[[-2364.6,14100],[-2365.1,14113],[-2366.2,14127],[-2366.5,14137],[-2365.6,14149],[-2364.5,14157],[-2362.8,14164],[-2360.5,14171],[-2357.9,14177]]
const HARBOUR_VIEW=[[-2354.4,14137.5],[-2357.4,14139.6],[-2357,14147],[-2355.2,14154],[-2354.6,14165.2],[-2350.8,14178.6],[-2344.2,14179.7]]
const NEXT_DOOR=[[-2325.6,14184.9],[-2330,14186],[-2338.2,14188.8],[-2346.4,14188.5],[-2344.2,14192.2],[-2336,14203],[-2328.2,14211.8],[-2324.4,14215.6]]
const STONES=[[-2335.4,14210,.35],[-2329.6,14215.2,.7],[-2324.4,14219.8,1.3],[-2314.6,14228.4,2.1],[-2300,14242.9,2],[-2289,14252.6,1.7],[-2278,14262.1,1.4],[-2271.4,14267.6,1.2],[-2263.2,14269.2,1.1]]
const stoneWall=(a,b,h0,h1)=>{let n=Math.max(1,Math.ceil(K.span(a,b)/2.5));for(let i=0;i<n;i++){let p=K.mix(a,b,i/n),q=K.mix(a,b,(i+1)/n),h=h0+(h1-h0)*(i+.5)/n;K.strip(p,q,-.6,h,.55,C3(0xa98a6a),18,{u:i*2.5,seed:hash(a[0],i)});solid(...p,...q,.28,true)}}
const LOCAL=[],pairs=(l,fn)=>l.slice(1).forEach((b,i)=>{let a=l[i];LOCAL.push([(a[0]+b[0])/2,(a[1]+b[1])/2,K.span(a,b)/2+3,()=>fn(a,b,i)])})
pairs(BANK,(a,b,k)=>{let L=K.span(a,b),n=Math.ceil(L/1.1),[u,v]=[(b[0]-a[0])/L,(b[1]-a[1])/L],high=k<4?1.15:.5
 for(let i=0;i<Math.ceil(L/2.4);i++){let p=K.mix(a,b,i/Math.ceil(L/2.4)),q=K.mix(a,b,(i+1)/Math.ceil(L/2.4)),y=(e,h)=>gnd(...e)+h,o=1.7,P=[p[0]-v*-o,p[1]+u*-o],Q=[q[0]-v*-o,q[1]+u*-o];face('trim',[[p[0],y(p,-.05),p[1]],[q[0],y(q,-.05),q[1]],[Q[0],y(Q,high),Q[1]],[P[0],y(P,high),P[1]]],[v*-.6,1,u*.6],0x8a7350,18);face('trim',[[P[0],y(P,high),P[1]],[Q[0],y(Q,high),Q[1]],[Q[0]+v*2.2,y(Q,-.1),Q[1]-u*2.2],[P[0]+v*2.2,y(P,-.1),P[1]-u*2.2]],[v*.6,1,u*-.6],0x6f7a3f,18)}
 for(let i=0;i<n*(k<4?3:1);i++){let t=(i+hash(i,k))/(n*(k<4?3:1)),o=.15+1.3*hash(k,i),[x,z]=K.mix(a,b,t),s=.2+.24*hash(i,k+3),X=x+v*o,Z=z-u*o;level(gnd(X,Z)+high*o/1.7);turned('trim',X,Z,[[s*.9,-.15],[s,s*.35],[s*.6,s*.8],[0,s*.9]],6,[0xb79a7c,0x9c8069,0xc2ab8e,0x8b7a6c][i%4],18,6*hash(i,5))}
 solid(a[0]+v*.6,a[1]-u*.6,b[0]+v*.6,b[1]-u*.6,.4,true)})
pairs(HARBOUR_VIEW,(a,b)=>{K.stretch(a,b,'wall',{h:1.75,col:0xeceae4,cap:0xf6f5f0,step:4});K.stretch(a,b,'bars',{h:2.45,foot:0})})
LOCAL.push([-2344.2,14179.7,2,()=>K.pillar(-2344.2,14179.7,2.3,0xeceae4,.5)],[-2347.6,14179.2,3,()=>{level(gnd(-2347.6,14180));let f=grid(-2347.6,14179.12,.986,.164);box_('trim',grid(-2347.6,14179.3,.986,.164),0,0,1.05,1.5,.75,.05,0x22352f);let g=grid(-2347.6,14179.36,-.986,-.164);words('HARBOUR VIEW',g,0,1.45,1.35,.24,'#f1efe6');words('46',g,0,1.2,.4,.2,'#f1efe6')}])
// a black gate beside the gatehouse, and one across the drive
LOCAL.push([-2342.4,14179.7,3,()=>K.stretch([-2344.2,14179.7],[-2340.7,14179.7],'gate',{h:1.7,type:17,col:0x1d2022})],[-2334.5,14183.8,5,()=>K.stretch([-2334.6,14180.4],[-2334.5,14187.5],'gate',{h:1.7,type:17,col:0x1d2022})])
const gatehouse=p=>()=>{let f=grid(-2340.6,14180.4,1,0),P=(a,b,y)=>at3(f,a,b,y);level(gnd(-2337,14181.5)+.05);mass(f,0,6,-3.7,0,-1,2.5,0xeceae4,{top:null});hip(f,-.35,6.35,-4.05,.35,2.45,1.2,0x4a4f55,11);sash(f,3,.02,0,1,1,1.4,1.1,2,1,0x23282b,0xeceae4);sash(f,-.02,-1.9,-1,0,1,1,1.1,2,1,0x23282b,0xeceae4)}
pairs(NEXT_DOOR,(a,b,k)=>K.stretch(a,b,'wall',{h:1.95,col:0xeceae4,cap:0xf6f5f0,piers:3.4}));NEXT_DOOR.forEach(p=>LOCAL.push([...p,1,()=>{K.pillar(...p,2.15,0xeceae4,.42);level(gnd(...p));turned('trim',...p,[[.3,2.2],[0,2.5]],4,0xf6f5f0,8,PI/4)}]))
LOCAL.push([-2342,14187.4,5,()=>K.stretch([-2346.2,14187.5],[-2338.6,14187.8],'hedge',{h:1.7,t:1})],[-2323.6,14217.7,3,()=>K.stretch([-2324.4,14215.6],[-2323.1,14221],'bars',{h:1.8,col:0xe9e8e2})])
pairs(STONES,(a,b)=>stoneWall(a,b,a[2],b[2]))
// the pylon with the names of the shops, and the wide sign, at the way into Mainstream
LOCAL.push([-2380.5,14057,4,()=>{let f=grid(-2380.5,14057,-.4,.916);level(gnd(-2380.5,14057)+.02);for(let a of [-.85,.85]){box_('trim',f,a,0,-1,.22,2.9,.22,0x6b3a2c)}stands(f,-.9,0,.15,.9,0);box_('trim',f,0,0,1.8,2,5.4,.3,0x2f4a55)
 for(let [i,t] of ['MAINSTREAM','SUPERMARKET','PHARMACY','BAKERY','BANK','CLOTHING'].entries())for(let s of [-1,1]){let [x,z]=f.at(0,s*.17),nx=-f.uz*s,nz=f.ux*s;words(t,grid(x,z,-nz,nx),0,6.5-i*.78,1.7,i?.34:.42,i?'#2c3b42':'#f4f3ee',i?0xe3e5e2:null)}}])
LOCAL.push([-2386.5,14073,5,()=>{let f=grid(-2386.5,14073,.69,.72);level(gnd(-2386.5,14073)+.02);for(let a of [-2.4,2.4])box_('trim',f,a,.06,-1,.1,3.2,.1,0x5b6063);stands(f,-2.4,0,.1,2.4,0);box_('trim',f,0,0,.9,5.6,1.6,.08,0xe9ecec);let [x,z]=f.at(0,-.06);words('MAINSTREAM',grid(x,z,f.ux,f.uz),0,1.95,4.8,.62,'#27343c');words('SHOPS  RESTAURANTS  PARKING',grid(x,z,f.ux,f.uz),0,1.25,4.4,.3,'#2f6f86')}])
// the circle: green cover inside brown stones, some rocks, a dragon tree, and a black and white kerb
const RING=[-2365.7,13958.2]
LOCAL.push([...RING,9,()=>{let [x,z]=RING,y=gnd(x,z);level(y);turned('trim',x,z,[[6.3,.12],[6.1,.32],[3,.75],[0,.95]],20,0x7c8f45);turned('trim',x,z,[[8.35,.1],[6.3,.2]],24,0xa5876b,18)
 for(let i=0;i<34;i++){let a=i*PI/17,b=a+PI/17,m=(a+b)/2,f=grid(x+8.62*Math.cos(m),z+8.62*Math.sin(m),-Math.sin(m),Math.cos(m));box_('trim',f,0,0,-.1,1.62,.32,.3,i%2?0x24262a:0xf0efea)}
 for(let i=0;i<11;i++){let r=1+3.2*hash(i,2),a=6.28*hash(i,5),s=.25+.45*hash(i,7),[X,Z]=[x+r*Math.cos(a),z+r*Math.sin(a)];turned('trim',X,Z,[[s,.4],[s*1.05,.75+s*.4],[s*.5,.8+s],[0,.82+s]],6,i%3?0xb9a88d:0x9c8a72,18,a)}
 for(let i=0;i<26;i++){let r=6*Math.sqrt(hash(i,12)),a=6.28*hash(i,15),s=.3+.35*hash(i,17),[X,Z]=[x+r*Math.cos(a),z+r*Math.sin(a)],h=.9-r*.1;turned('trim',X,Z,[[s,h],[s*.7,h+s*.6],[0,h+s*.75]],6,[0x6d8a3a,0x93a04e,0x7a7f3c,0xb06a4a][i%4],8,a)}}])
// big trees: [x, z, height, width, how low the crown starts]
const BIG=[[-2359.5,14206.5,10,15,.2],[-2367,14193.5,9,12,.24],[-2341,14196.4,7.5,9,.24],[-2350.5,14213.5,8.5,11,.22],[-2383.5,14078,15,12,.35],[-2388,14068.5,16,13,.35],[-2378.5,14046,10,10,.34],[-2240.5,14289.2,10,14,.22],[-2246,14274,8,9,.26],[-2229,14300.5,9,11,.25],
 [-2208,14322.5,11,11,.3],[-2190.5,14336.5,12,12,.3],[-2176,14352,11,11,.3],[-2160,14371,11,11,.3],[-2256.5,14311,6,8,.3],[-2157.5,14404.5,6.5,10,.3],
 [-2322.5,14262.5,7.5,8,.3],[-2316,14270.5,6.5,7,.3],[-2222.5,14352.5,6,6.5,.25],[-2205.5,14357.5,4.4,4.4,.2],[-2190.5,14372,4.4,4.6,.2],[-2176.5,14388.5,4.2,4.4,.2],[-2348,13986,10,11,.3],[-2344,14000,9,10,.3],[-2347.5,14016,10,12,.3],[-2343,14033,9,11,.3],[-2350,14050,10,11,.3],[-2338,14062,8,9,.3],
 [-2351,14076,8,8,.12],[-2354,14084,8,8,.1],[-2356.5,14092,7.5,7.5,.1],[-2356,14100,8,8,.1],[-2357,14108,8.5,8,.1],[-2357.2,14116,8,8,.1],[-2356.5,14124,7.6,7.5,.1]]
const PINES=[[-2354,13846,15,13],[-2349,13868,14,14],[-2338,13853,12,11],[-2342,13880,13,12],[-2362,13898,12,12],[-2416.5,13703,17,11],[-2409,13716,16,11]]
const MILKWOODS=[[-2151,14417.5,6.5,7],[-2153.5,14425.5,7,8],[-2148.5,14452,6.5,8],[-2152,14462,6,7],[-2158,14473.5,6.5,8],[-2162,14447,6,7],[-2166,14460,6.5,7],[-2173,14470,6,7],[-2170,14482,6,7]]
const ISLAND_PINE=[-2411,14083,19,8]
for(let q of BIG){let [x,z,h,w,low]=q;q.kind=CITY.limbTree(x,z,()=>K.tree(x,z,{h,w,low,limbs:h>8?7:5,twigs:3,thick:Math.min(.9,h*.06),bark:0xa89a86}))}
const near=(x,z,X,Z,r)=>hypot(x-X,z-Z)<r
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='houtbay'||i<-7||i>-5||j<25||j>29)return
 let mine=(x,z)=>Math.floor(x/500)===i&&Math.floor(z/500)===j
 for(let b of data.B){
  let [x,z]=middle(b[2])
  if(GONE.some(q=>near(x,z,...q,2.6))){b.open=true;b.draw=()=>{};continue}
  if(b[1]===350&&near(x,z,-2626,12902,3)){b[0]=1;b.paint=WHITE;b.draw=kronendal;continue}
  let own=DRAWN.find(q=>near(x,z,q[0],q[1],3));if(own){b[0]=2;b.paint=LILY;b.draw=own[2](b[2]);continue}
  for(let [X,Z,floors,wall,roof,plan,front_,type] of SEEN)if(near(x,z,X,Z,3)){b[0]=floors;b.wall=b.paint=wall;if(roof!==null)b.roof=roof;if(plan!==null)b.plan=plan;b.front={floors,wall,...front_};if(type)b[5]=type}}
 let crowd=[...BIG,...PINES,...MILKWOODS,ISLAND_PINE]
 if(data.trees)data.trees=data.trees.filter(t=>!crowd.some(q=>near(t[0],t[1],q[0],q[1],Math.max(4,q[3]*.42)))&&!near(t[0],t[1],...RING,9))
 if(data.walls)data.walls=data.walls.filter(w=>![BANK,HARBOUR_VIEW,NEXT_DOOR,STONES].some(l=>l.slice(1).some((b,k)=>{let a=l[k];return near(w[0],w[1],(a[0]+b[0])/2,(a[1]+b[1])/2,K.span(a,b)/2+5)})))
 for(let q of BIG)if(mine(q[0],q[1]))(data.trees??=[]).push([q[0],q[1],q.kind,q[2],q[3]])
 for(let [x,z,h,w] of PINES)if(mine(x,z))(data.trees??=[]).push([x,z,z<13800?CITY.kinds.OPEN:CITY.kinds.PINE,h,w])
 for(let [x,z,h,w] of MILKWOODS)if(mine(x,z))(data.trees??=[]).push([x,z,CITY.kinds.BENT,h,w])
 if(mine(...ISLAND_PINE))(data.trees??=[]).push([ISLAND_PINE[0],ISLAND_PINE[1],CITY.kinds.SLIM,ISLAND_PINE[2],ISLAND_PINE[3]])
 for(let q of LOCAL)if(mine(q[0],q[1]))(data.local??=[]).push(q)
 for(let [text,x,z,nx,nz,y,w,h,ink,back] of NAMES)if(mine(x,z))(data.local??=[]).push([x,z,250,()=>{level(gnd(x+nx,z+nz));words(text,grid(x+nx*.12,z+nz*.12,-nz,nx),0,y,w,h,ink,back||null)}])})
}
