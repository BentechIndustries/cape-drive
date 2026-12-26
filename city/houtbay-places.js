'use strict';
// Known places of Hout Bay: Mariner's Wharf, the teal-roofed buildings by the fishing pier, and the leopard on its rock.
// Outlines come from the map. Roofs and colours follow aerial pictures; walls, windows and heights are estimates.
{
const {grid,at3,face,up,ahead,aside,box_,mass,opening,words,level,flat,turned}=CITY.mason
const middle=p=>{let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);return [(Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2]}
const WHITE=0xeeebe2,RED=0xa3443b,TEAL=0x5f949b

// ---------------------------------------------------------------- shared pieces
const CREAM=0xe4dccb,GREEN=0x47705c,PINE=0x4d8068,OXBLOOD=0x74251f,RUST=0x7c3a2c,DARK=0x1d1f20
// overlapping boards on a wall from (a0,b0) to (a1,b1) that looks towards (na,nb); top is a height, or a function of how far along
function boards(f,a0,b0,a1,b1,na,nb,y0,top,colour,step=.24){
 let l=hypot(a1-a0,b1-b0),out=[na*f.ux-nb*f.uz,0,na*f.uz+nb*f.ux],high=typeof top==='function'?top:()=>top,n=typeof top==='function'?24:1
 let P=(t,o,y)=>at3(f,a0+(a1-a0)*t+na*o,b0+(b1-b0)*t+nb*o,y),most=Math.max(...Array.from({length:n+1},(_,i)=>high(i/n)))
 for(let y=y0;y<most-.01;y+=step){
  let Y1=Math.min(y+step,most),from=1,to=0;for(let i=0;i<=240;i++){let t=i/240;if(high(t)>=(y+Y1)/2){from=Math.min(from,t);to=Math.max(to,t)}}
  if((to-from)*l>.05)face('shell',[P(from,.045,y),P(to,.045,y),P(to,.004,Y1),P(from,.004,Y1)],[out[0],.12,out[2]],colour)}}
// both sides of a sheet, for roofs and canopies that can be seen from below
const sheet=(q,n,colour,type=11,under=0xcfc8b8,drop=.09)=>{face('shell',q,n,colour,type);face('shell',q.map(v=>[v[0],v[1]-drop,v[2]]),n.map(v=>-v),under)}
const stands=(f,a,b,r=.12,u=a,v=b)=>furniture.push([...f.at(a,b),...f.at(u,v),r,false])
// a wooden rail with upright bars, from (a0,b0) to (a1,b1)
function rail(f,a0,b0,a1,b1,y,colour=OXBLOOD,high=.95){
 let l=hypot(a1-a0,b1-b0),n=Math.max(1,Math.round(l/.24)),along=Math.abs(a1-a0)>Math.abs(b1-b0),bar=(t,y0,w,h)=>box_('trim',f,a0+(a1-a0)*t,b0+(b1-b0)*t,y0,w,h,w,colour)
 for(let i=0;i<=n;i++)bar(i/n,y,i%9?.045:.13,i%9?high:high+.12)
 for(let h of [.1,high-.02])box_('trim',f,(a0+a1)/2,(b0+b1)/2,y+h,along?l:.07,.09,along?.07:l,colour)}
// a window with a wide pale surround and dark red bars, on a wall that looks towards (na,nb)
const sash=(f,a,b,na,nb,y,w,h,nx=2,ny=2,frame=OXBLOOD,round_=CREAM)=>{let [x,z]=f.at(a,b);opening(x,z,y,w,h,na*f.ux-nb*f.uz,na*f.uz+nb*f.ux,round_,{round:false,nxw:nx,nyw:ny,bar:frame,rim:.1})}
// letters on a wall or a board that looks towards (na,nb)
const sign=(text,f,a,b,na,nb,y,w,h,ink,back)=>{let [x,z]=f.at(a+na*.14,b+nb*.14),nx=na*f.ux-nb*f.uz,nz=na*f.uz+nb*f.ux;words(text,grid(x,z,-nz,nx),0,y,w,h,ink,back)}
const board=(text,f,a,b,na,nb,y,w,h,ink,colour)=>{let along=Math.abs(nb)>.5;box_('trim',f,a,b,y-h/2,along?w:.1,h,along?.1:w,colour);sign(text,f,a-na*.05,b-nb*.05,na,nb,y,w*.96,h*.92,ink)}

// ---------------------------------------------------------------- Mariner's Wharf
// Built from Street View of October 2026 and December 2014 and an aerial picture, all looked at only. a runs along the front to
// the beach, from the car park to the harbour; b goes into the building. Two wings with steep red roofs meet at the corner by
// the harbour. The one to the beach has the restaurant's deck in front on green posts, the one to the harbour green boards
// above and the fish market and shops below. Behind the wings are flat roofs and two sheds.
const WHARF=grid(-3398,14549,.563,.826),LONG=53,DEEP=41,FLOOR=2.95,EAVE=5.5,RIDGE=8.1
const inner=[[0,2.2],[50.5,2.2],[50.5,DEEP],[0,DEEP]].map(q=>WHARF.at(...q))
function lifeboat(f,a,b,y){ // seven metres long, with its keel at y
 let n=14,half=s=>1.15*Math.pow(1-Math.pow(Math.abs(s),2.6),.6),rim=s=>1.25+.42*s*s,keel=s=>.5*Math.pow(Math.abs(s),6),S_=i=>i/n*2-1
 let ring=i=>{let s=S_(i),w=half(s)+.03,k=keel(s),r=rim(s);return [[0,k],[w*.62,k+.2],[w*.94,k+.62],[w,r]].map(([o,h])=>[s*3.5,o,h])}
 for(let i=0;i<n;i++){let p=ring(i),q=ring(i+1)
  for(let s of [-1,1]){for(let j=0;j<3;j++){let [A,B,C,D]=[p[j],q[j],q[j+1],p[j+1]].map(([u,o,h])=>at3(f,a+u,b+s*o,y+h));face('shell',[A,B,C,D],[-f.uz*s,j?.05:-.9,f.ux*s],j===2?0xe9e4d8:0xddd5c4);if(j===2)face('shell',[A,B,C,D],[f.uz*s,-.02,-f.ux*s],0x6b5540)}}
  face('shell',[[p[3],-1],[q[3],-1],[q[3],1],[p[3],1]].map(([[u,o,h],s])=>at3(f,a+u,b+s*o,y+h-.3)),up,0x7a6248)}
 for(let [u,h] of [[-1.3,2.6],[1.2,3]])box_('trim',f,a+u,b,y+.6,.11,h,.11,0x6d5238)}
// a square sunshade that falls over when a car drives into it
let cloth;function umbrella(f,a,b,y,colour=0x1d4d3c){
 let [x,z]=f.at(a,b),foot=at3(f,a,b,y)[1]-gnd(x,z)
 toppling('umbrella',x,z,()=>{pole(0xd8d6cf,x,foot+1.25,z,.05,2.5,.05);shape(cloth??=new T.ConeGeometry(Math.SQRT1_2,1,4).rotateY(PI/4),colour,x,foot+2.42,z,2.9,.6,2.9,0,Math.atan2(-f.uz,f.ux));furniture.push([x,z,x,z,.06,false])})}
function wharf(){
 let f=WHARF,P=(a,b,y)=>at3(f,a,b,y),E=ahead(f,-1),W=ahead(f,1),N=aside(f,-1),Q=aside(f,1),tilt=(v,k)=>[v[0]*k,1,v[2]*k]
 level(Math.max(...[[0,-3],[0,20],[0,DEEP],[LONG,0],[LONG,20],[LONG,DEEP],[26,-3]].map(q=>gnd(...f.at(...q))))+.06)
 mass(f,0,50.5,2.2,DEEP,-2.5,4.9,CREAM,{top:0x85877f})
 // the wing to the beach
 let ridge=5.2,hip_=49.4
 mass(f,0,47,2.2,2.6,4.9,EAVE,CREAM,{top:null,sides:[0]})
 sheet([P(-.6,.1,EAVE-.12),P(54.4,.1,EAVE-.12),P(hip_,ridge,RIDGE),P(-.6,ridge,RIDGE)],tilt(E,.52),RED)
 sheet([P(-.6,ridge,RIDGE),P(hip_,ridge,RIDGE),P(44,10.2,4.86),P(-.6,10.2,4.86)],tilt(W,.62),0x8c5148)
 // the wing to the harbour
 sheet([P(54.4,.1,EAVE-.12),P(54.4,DEEP+.5,EAVE-.12),P(hip_,DEEP+.5,RIDGE),P(hip_,ridge,RIDGE)],tilt(Q,.52),RED)
 sheet([P(hip_,ridge,RIDGE),P(hip_,DEEP+.5,RIDGE),P(35.6,DEEP+.5,4.8),P(44,10.2,4.86)],tilt(N,.24),0x7d807b)
 // gables: white boards to the car park, green ones to the harbour lane
 let north=t=>{let b=.4+t*9.4;return b<ridge?EAVE-.1+(b-.4)*.54:RIDGE-(b-ridge)*.66},south=t=>{let a=35.8+t*17.4;return a<hip_?4.8+(a-35.8)*.243:RIDGE-(a-hip_)*.52}
 let wall=(line,top,y0,colour,n,out)=>{for(let i=0;i<24;i++){let t=i/24,u=(i+1)/24;face('shell',[P(...line(t),y0),P(...line(u),y0),P(...line(u),top(u)),P(...line(t),top(t))],out,colour)}}
 wall(t=>[-.02,.4+t*9.4],north,4.6,WHITE,1,N);boards(f,-.02,.4,-.02,9.8,-1,0,4.6,north,WHITE)
 wall(t=>[35.8+t*17.4,DEEP+.02],south,2.6,PINE,1,W);boards(f,35.8,DEEP+.02,53.2,DEEP+.02,0,1,FLOOR,south,PINE)
 sash(f,-.05,5,-1,0,5.5,.9,1.2,2,1,0x4b3226,0x4b3226)
 mass(f,35.8,53.2,DEEP-.4,DEEP+.04,-2.5,FLOOR,0xcfc8b8,{type:21,top:null,sides:[2]})
 // the upper floor to the harbour: green boards and twelve sash windows
 mass(f,50.5,53.2,1.2,DEEP,FLOOR-.35,EAVE+.35,PINE,{top:null,sides:[0,1]});boards(f,53.2,1.2,53.2,DEEP,1,0,FLOOR,EAVE,PINE);boards(f,47,1.2,53.2,1.2,0,-1,FLOOR,EAVE+.3,PINE)
 mass(f,47,50.6,1.2,2.3,FLOOR-.35,EAVE+.35,PINE,{top:null,sides:[0,3]})
 flat([[47,1.2],[53.2,1.2],[53.2,DEEP],[50.4,DEEP],[50.4,2.3],[47,2.3]].map(q=>f.at(...q)),FLOOR-.36,0xb9b09e);face('shell',[P(47,1.2,FLOOR-.36),P(53.2,1.2,FLOOR-.36),P(53.2,DEEP,FLOOR-.36),P(47,DEEP,FLOOR-.36)],[0,-1,0],0x9c9484)
 for(let i=0;i<14;i++)sash(f,53.26,3+i*2.72,1,0,3.55,1.05,1.5);for(let a of [48.6,51.4])sash(f,a,1.14,0,-1,3.55,.95,1.5)
 for(let [a,w] of [[46.4,1.9],[49.2,1.5]])sash(f,a,DEEP+.08,0,1,4.05,w,1.75,w>1.7?4:3,3,OXBLOOD,OXBLOOD);sash(f,43.4,DEEP+.08,0,1,3.9,.9,.85,2,2);for(let a of [41.2,39.6,38.2])sash(f,a,DEEP+.08,0,1,4.15,.8,.42,2,1)
 sign("MARINER'S",f,46.9,DEEP+.06,0,1,6.65,3.6,.62,'#f4f1e6');sign('WHARF',f,46.9,DEEP+.06,0,1,6.02,2.4,.6,'#f4f1e6')
 // the ground floor there: columns, a boarded shop on the left, benches behind
 box_('trim',f,53.24,(1.2+DEEP)/2,FLOOR-.42,.14,.42,DEEP-1.2,CREAM);box_('trim',f,53.36,32,FLOOR-.46,.1,.5,17,0x4d2a20)
 for(let b=1.4;b<DEEP;b+=4.4){box_('trim',f,53,b,-2,.38,FLOOR+1.6,.38,CREAM);stands(f,53,b,.2)}
 mass(f,50.4,52.7,25.5,37.5,-2,1,RUST,{type:21,top:0x5c3527,sides:[0,1,2]});mass(f,50.4,52.7,25.5,37.5,2.3,FLOOR-.4,RUST,{top:null,sides:[0,1,2]});stands(f,52.6,25.7,.1,52.6,37.3)
 for(let i=0;i<5;i++)sash(f,52.72,26.7+i*2.4,1,0,1.02,2.2,1.25,3,1,0x4d2a20,0x4d2a20)
 for(let [b,w,h,dark] of [[4,2,1.5],[7.4,1.4,2.4,1],[10.6,2.2,1.5],[14,2.2,1.5],[17.4,1.4,2.4,1],[20.8,2.2,1.5],[23.8,1.3,2.4,1]])sash(f,50.55,b,1,0,dark?.05:.9,w,h,dark?2:3,dark?3:2,0x4d2a20,0x4d2a20)
 for(let b of [4,10.6,14,20.8]){box_('trim',f,51.4,b,0,.5,.5,2.2,0x3f4a42);stands(f,51.4,b-1,.26,51.4,b+1)}
 sign('FISH MARKET',f,53.4,36.4,1,0,FLOOR-.2,5.4,.42,'#efe7d3');sign('LIQUOR COVE',f,53.4,28.6,1,0,FLOOR-.2,5.2,.42,'#efe7d3')
 board("MARINER'S WHARF",f,52,20,1,0,6.95,7,.75,'#f4f1e6',OXBLOOD)
 // the deck: green posts and beams, a red rail, umbrellas
 let D0=-3.8,A1=47
 flat([[-3.6,D0],[A1,D0],[A1,2.3],[0,2.3],[0,21.5],[-3.6,21.5]].map(q=>f.at(...q)),FLOOR,0x7b6a55);for(let [a0,a1,b0,b1] of [[-3.6,A1,D0,2.3],[-3.6,0,2.3,21.5]])face('shell',[P(a0,b0,FLOOR-.2),P(a1,b0,FLOOR-.2),P(a1,b1,FLOOR-.2),P(a0,b1,FLOOR-.2)],[0,-1,0],0x55483a)
 box_('trim',f,(A1-3.6)/2,D0,FLOOR-.42,A1+3.6,.42,.2,GREEN);box_('trim',f,-3.6,(21.5+D0)/2,FLOOR-.42,.2,.42,21.5-D0,GREEN);box_('trim',f,A1,(D0+1.2)/2,FLOOR-.42,.2,.42,1.2-D0,GREEN);box_('trim',f,-1.8,21.5,FLOOR-.42,3.6,.42,.2,GREEN)
 for(let a=-3.3;a<A1;a+=4.55)for(let b of [D0+.15,.2])if(b<0||a>-1){box_('trim',f,a,b,-2,.44,FLOOR+1.6,.44,GREEN);box_('trim',f,a,b,.9,.47,.09,.47,DARK);stands(f,a,b,.24)}
 for(let b of [1,6,11,16,21.2]){box_('trim',f,-3.3,b,-2,.5,FLOOR+3,.5,GREEN);stands(f,-3.3,b,.27)}
 rail(f,-3.6,D0,3.4,D0,FLOOR);rail(f,11,D0,A1,D0,FLOOR);rail(f,-3.6,D0,-3.6,21.5,FLOOR);rail(f,A1,D0,A1,1.2,FLOOR);rail(f,-3.6,21.5,0,21.5,FLOOR)
 ;['THIS DECK','SERVED ON','& DRINKS','SEAFOOD'].forEach((t,i)=>board(t,f,14+i*4.2,D0-.06,0,-1,FLOOR+.52,3.7,.72,'#20282b',0xf1efe8))
 for(let a=13;a<46;a+=3.9)umbrella(f,a,-1.7,FLOOR);for(let a=15;a<46;a+=3.9)box_('trim',f,a,-1.6,FLOOR,1.5,.74,.8,0x6b4a33)
 for(let a of [2,5.2,8.4,11.6,15,18.4,21.8,25.2,28.6,32,35.4,38.8,42.2])sash(f,a,2.14,0,-1,FLOOR+(a%3>1.4?.05:.9),1.7,a%3>1.4?2.05:1.15,3,a%3>1.4?3:1,OXBLOOD,RUST)
 for(let a=1.5,i=0;a<46;a+=3.4,i++)sash(f,a,2.14,0,-1,i%3===1?.05:.75,i%3===1?1.8:2.5,i%3===1?2.4:1.6,i%3===1?2:4,i%3===1?3:1,0x3f2a20,i%2?CREAM:RUST)
 for(let a=17;a<44;a+=5.2){box_('trim',f,a,-1.6,.42,1.7,.07,.75,RUST);for(let s of [-.75,.75])box_('trim',f,a,-1.6+s,.25,1.7,.06,.28,RUST);box_('trim',f,a,-1.6,0,1.2,.42,.1,0x4d2a20);stands(f,a-.7,-1.6,.6,a+.7,-1.6)}
 flat([[-3.8,D0-.3],[LONG+.4,D0-.3],[LONG+.4,DEEP],[50.4,DEEP],[50.4,2.3],[0,2.3],[0,21.8],[-3.8,21.8]].map(q=>f.at(...q)),.03,0x8d8a84)
 // the stair up to it, the names beside it, and the lifeboat on its front
 for(let i=0;i<14;i++)box_('trim',f,1.4,-3.1+i*.3,0,2,(i+1)*.21,.32,OXBLOOD);stands(f,.5,-3,.15,.5,1.1);stands(f,2.3,-3,.15,2.3,1.1);stands(f,.6,-3.1,.15,2.3,-3.1)
 board('SEAFOOD RESTAURANT',f,1.6,-.3,0,-1,EAVE-.3,5.4,.42,'#efe7d3',0x55301f);board('WHARFSIDE GRILL',f,-.3,3.5,-1,0,EAVE-.75,5,.42,'#efe7d3',0x55301f)
 lifeboat(f,7.2,D0-.35,FLOOR-.35);for(let a of [5,9.4])box_('trim',f,a,D0-.35,-1.5,.36,FLOOR+1.3,.36,GREEN),stands(f,a,D0-.35,.2);board("Mariner's Wharf",f,7.2,D0-.5,0,-1,FLOOR+2.1,5.2,.62,'#f4f1e6',0x55301f)
 // two sheds behind the deck to the road: white, its roof rising to the west, and a lower one in red-brown
 let shed=(a0,a1,b0,b1,y0,y1,colour,roof)=>{let top=t=>y0+(y1-y0)*t
  wall(t=>[a0,b0+(b1-b0)*t],top,FLOOR-.4,colour,1,N);wall(t=>[a1,b0+(b1-b0)*t],top,4.5,colour,1,Q);boards(f,a0,b0,a0,b1,-1,0,FLOOR,top,colour,.3)
  for(let [b,y,out] of [[b0,y0,E],[b1,y1,W]])face('shell',[P(a0,b,4.5),P(a1,b,4.5),P(a1,b,y),P(a0,b,y)],out,colour)
  sheet([P(a0-.25,b0-.15,y0+.02),P(a1+.2,b0-.15,y0+.02),P(a1+.2,b1+.15,y1+.06),P(a0-.25,b1+.15,y1+.06)],tilt(E,(y1-y0)/(b1-b0)),roof,21)}
 shed(-.06,20,9.8,17.6,5.05,7.35,WHITE,0xa8aaa6);shed(-.04,19,17.6,23.4,5.6,5.05,RUST,0x8b8e8a)
 for(let b of [11.4,13.8,16.2])sash(f,-.1,b,-1,0,4.05,1.7,.42,5,1);sash(f,-.08,20.6,-1,0,4.1,1.6,.42,4,1);for(let b of [10.6,13.4,16.2])sash(f,-.02,b,-1,0,.9,1.5,.6,4,1,0x4d2a20,WHITE)
 board('WHARFSIDE GRILL',f,.6,14.9,-1,0,7.15,4.2,.85,'#c9c5bb',DARK);board('BISTRO',f,.6,11,-1,0,6,1.9,.75,'#c9c5bb',DARK)
 // the white ship's bridge beside them, with its portholes and red funnel
 mass(f,-3.4,-.6,22.2,29.6,-2,2.6,WHITE,{top:0xd9d5cb});mass(f,-3.6,-.4,21.9,29.9,2.6,4.95,WHITE,{top:0xcfcac0});stands(f,-2,23.6,1.4,-2,28.2)
 for(let i=0;i<5;i++){let [x,z]=f.at(-3.62,23.2+i*1.35);opening(x,z,4.15,.4,.2,-f.ux,-f.uz,0xb9b3a6,{round:true,nxw:1,nyw:1,bar:DARK,rim:.06})}
 sign("MARINER'S WHARF",f,-3.6,25.8,-1,0,3.25,3.4,.3,'#2a2a2a');turned('shell',...f.at(-2,26.5),[[1,4.9],[.95,5.9],[.7,6.35],[0,6.45]],16,0xb14a30)
 for(let b of [22.4,29.4])box_('trim',f,-2,b,4.95,.07,.9,.07,0x9b958a)
 // green posts that keep cars off, and flagpoles
 for(let i=0;i<9;i++){let [a,b]=[-9.2,-5+i*2.6];box_('trim',f,a,b,-.8,.17,1.75,.17,PINE);stands(f,a,b,.1)}for(let b of [18.5,21.5,24.5]){box_('trim',f,-6.2,b,-1,.08,8.4,.08,0xdfe0dc);stands(f,-6.2,b,.07)}}

// ---------------------------------------------------------------- the sheds and offices of the harbour
// a runs along the longest side of an outline, from 0 to long; b goes into the building, from 0 to deep
function lying(p){
 let best=[0];each([...p,p[0]],(x,z,l,r,X,Z,u,v)=>{if(l>best[0])best=[l,X,Z,u,v]});let [l,X,Z,u,v]=best,f=grid(X,Z,u-X,v-Z),q=p.map(o=>f.back(...o)),m=q.reduce((s,o)=>s+o[1],0)
 if(m<0){f=grid(u,v,X-u,Z-v);q=p.map(o=>f.back(...o))}
 let lo=k=>Math.min(...q.map(o=>o[k])),a=lo(0),b=lo(1);f=grid(...f.at(a,b),f.ux,f.uz);return {f,long:Math.max(...q.map(o=>o[0]))-a,deep:Math.max(...q.map(o=>o[1]))-b}}
const ground=(f,long,deep)=>Math.max(...[[0,0],[long,0],[0,deep],[long,deep]].map(q=>gnd(...f.at(...q))))
// a gabled roof over a0..a1, b0..b1 with its ridge along a, and the walls under its ends
function ridged(f,a0,a1,b0,b1,y,rise,colour,wall,type=21,over=.35){
 let P=(a,b,h)=>at3(f,a,b,h),m=(b0+b1)/2,k=rise/(m-b0);for(let [b,s] of [[b0,-1],[b1,1]])sheet([P(a0-over,b+s*over,y-k*over),P(a1+over,b+s*over,y-k*over),P(a1+over,m,y+rise),P(a0-over,m,y+rise)],[-f.uz*s*k,1,f.ux*s*k],colour,type)
 for(let [a,s] of [[a0,-1],[a1,1]])face('shell',[P(a,b0,y),P(a,b1,y),P(a,m,y+rise)],aside(f,s),wall)}
const door=(f,a,b,na,nb,w,h,colour=0x8f979b)=>{let [x,z]=f.at(a+na*.03,b+nb*.03),nx=na*f.ux-nb*f.uz,nz=na*f.uz+nb*f.ux;box_('trim',f,a,b,h,na?.16:w+.3,.18,na?w+.3:.16,0x5d6366);face('trim',[[-1,0],[1,0],[1,h],[-1,h]].map(([s,y])=>{let [X,Z]=[x-nz*s*w/2,z+nx*s*w/2];return at3(grid(X+nx*.04,Z+nz*.04,1,0),0,0,y)}),[nx,0,nz],colour,21)}
// A shed: height of its walls, their colour and kind (21 ribbed, 8 plaster), roof, rise (0: flat), and doors and windows along both long sides
const shed=(p,{high=5,wall=0xe4e3dd,type=21,roof=0xa9adad,rise=1.6,doors=2,panes=0,door:shut=0x8f979b,words:name,ink='#2c3236',ruin=false})=>()=>{
 let {f,long,deep}=lying(p),square=p.length<6;level(ground(f,long,deep)+.03)
 if(ruin){let out=[];each([...p,p[0]],(x,z,l,r,X,Z,u,v)=>out.push([X,Z,u,v]));for(let [X,Z,u,v] of out){let g=grid(X,Z,u-X,v-Z),l=hypot(u-X,v-Z);stands(g,0,0,.2,l,0);for(let i=0,n=Math.max(1,Math.round(l/6));i<n;i++)box_('shell',g,(i+.5)*l/n,0,-2,l/n,2+high*(.55+.45*hash(X+i,Z)),.4,wall)}
  for(let i=1,n=Math.round(deep/11);i<n;i++)for(let k=0;k<4;k++)if(hash(p[0][0]+i,k)>.2){let b=deep*i/n;box_('shell',f,long*(k+.5)/4,b,-2,long/4-.2,2+high*(.4+.5*hash(k,i)),.35,wall);stands(f,long*k/4+.2,b,.17,long*(k+1)/4-.2,b)}return}
 if(square)mass(f,0,long,0,deep,-2.5,high,wall,{type,top:rise?null:roof});else{CITY.mason.around(p,(x,z,l,nx,nz)=>CITY.mason.strip('shell',x,z,l,nx,nz,-2.5,high,wall,type));flat(p,high,roof)}
 if(rise&&square)ridged(f,0,long,0,deep,high,rise,roof,wall)
 if(square)for(let [b,nb] of [[-.02,-1],[deep+.02,1]]){
  for(let i=0;i<doors;i++)door(f,long*(i+.5)/doors,b,0,nb,Math.min(3.6,long/doors*.6),Math.min(3.8,high-.8),shut)
  for(let i=0;i<panes;i++)if(!doors||Math.abs((i+.5)/panes*doors%1-.5)>.34||high>6.4)sash(f,long*(i+.5)/panes,b,0,nb,high>6.4?high-2.3:1.1,1.5,high>6.4?1.3:1.2,3,2,0x596268,wall)}
 if(name)sign(name,f,long*.5,-.03,0,-1,high-.75,Math.min(long*.6,name.length*.62),.75,ink)}
// the same, but with b=0 on the side that looks towards (nx,nz)
function front(p,nx,nz){
 let {f}=lying(p),[ux,uz]=[[f.ux,f.uz],[-f.uz,f.ux],[-f.ux,-f.uz],[f.uz,-f.ux]].reduce((m,q)=>q[1]*nx-q[0]*nz>m[1]*nx-m[0]*nz?q:m),g=grid(0,0,ux,uz),q=p.map(o=>g.back(...o)),lo=k=>Math.min(...q.map(o=>o[k])),a=lo(0),b=lo(1)
 return {f:grid(...g.at(a,b),ux,uz),long:Math.max(...q.map(o=>o[0]))-a,deep:Math.max(...q.map(o=>o[1]))-b}}
// the same, laid along the longest wall on that side of an outline with more corners, so that nothing goes on past the end of the wall
function longest(p,nx,nz){
 let {f}=front(p,nx,nz),q=p.map(o=>f.back(...o)),walls=q.map((o,i)=>[o,q[(i+1)%q.length]]).map(([o,e])=>o[0]<e[0]?[o,e]:[e,o]).filter(([o,e])=>Math.abs(e[1]-o[1])<.5*(e[0]-o[0])&&!q.some(c=>c[1]<Math.min(o[1],e[1])-6))
 let [o,e]=walls.reduce((m,w)=>w[1][0]-w[0][0]>m[1][0]-m[0][0]?w:m),long=hypot(e[0]-o[0],e[1]-o[1]),A=f.at(...o),B=f.at(...e)
 return {f:grid(...A,(B[0]-A[0])/long,(B[1]-A[1])/long),long,deep:0}}
const LILY=0xeceae3,PALE=0xd3d6d4,GLASS_BAR=0x4b5356,BLUE=0x3f6cc0
// The fishery offices on the quay: three storeys of white plaster with bays of pale blue brick at the ground, round balconies
// in the middle, a pointed teal gable over every pair of windows and a chimney on the end wall. low: [from, to, how deep] of
// the part towards the water
const offices=(p,nx,nz,floors,low,deep)=>()=>{
 let {f,long:L,deep:D}=front(p,nx,nz),wall=0xeef0ee,BRICK=0xc3d2d8,b1=deep||D,high=floors*2.9,P=(a,b,y)=>at3(f,a,b,y),n=Math.max(2,Math.round(L/4.2)),w=L/n;level(ground(f,L,D)+.03)
 mass(f,0,L,0,b1,-2.5,high,wall,{top:null});ridged(f,.3,L-.3,0,b1,high,3.1,TEAL,wall)
 for(let [a,s] of [[0,-1],[L,1]]){for(let [h,d,k] of [[high-.4,b1*.7,1.3],[high+.9,b1*.46,1.3],[high+2.2,b1*.2,1.7]])box_('shell',f,a+s*.05,b1/2,h,.4,k,d,wall);for(let [b,y] of [[b1*.36,3.4],[b1*.36,6.2],[b1*.62,6.2]])sash(f,a+s*.27,b,s,0,y,.75,1.15,1,2,GLASS_BAR,wall)
  door(f,a+s*.02,b1*.3,s,0,2.4,2.6,0x7a4232)}
 for(let [b,s] of [[0,-1],[b1,1]])for(let i=0;i<n;i++){
  let a=(i+.5)*w,o=b+s*.12,shut=s<0&&i<2
  box_('trim',f,i*w,b+s*.1,-1.5,.42,4.5,.34,wall);if(i===n-1)box_('trim',f,L-.2,b+s*.1,-1.5,.42,4.5,.34,wall);box_('trim',f,a,b+s*.1,2.72,w,.3,.34,wall)
  if(floors>2||s<0)face('shell',[P(a-w/2+.2,b+s*.03,-1),P(a+w/2-.2,b+s*.03,-1),P(a+w/2-.2,b+s*.03,2.75),P(a-w/2+.2,b+s*.03,2.75)],ahead(f,s),BRICK,20)
  if(floors>2&&i===Math.floor(n/2)){ // two round balconies between piers that stand out
   for(let t of [-1,1])box_('shell',f,a+t*w*.5,b+s*.45,-1.5,.3,high+2.4,.9,wall)
   for(let k=1;k<floors;k++){let y=k*2.9,arc=(t,q=1)=>[a+(t-.5)*w*.94,b+s*q*(.75+1.05*Math.sin(PI*t))],m=8
    for(let t=0;t<m;t++){let A=arc(t/m),B=arc((t+1)/m),v=[B[1]-A[1],A[0]-B[0]],l=hypot(...v)*(s<0?-1:1)*-1;for(let k2 of [1,-1])face('shell',[P(...A,y-.25),P(...B,y-.25),P(...B,y+.85),P(...A,y+.85)],[k2*(v[0]*f.ux-v[1]*f.uz)/l,0,k2*(v[0]*f.uz+v[1]*f.ux)/l],wall)}
    for(let [Y,k2] of [[y,1],[y-.25,-1]])for(let t=0;t<m;t++)face('shell',[P(arc(t/m)[0],b,Y),P(arc((t+1)/m)[0],b,Y),P(...arc((t+1)/m),Y),P(...arc(t/m),Y)],[0,k2,0],0xc9ccc9)
    box_('trim',f,a,b+s*1.75,y+1,w*.5,.05,.05,0x8b9093);opening(...f.at(a,b+s*.04),y+.1,2.2,2.1,s*-f.uz*1,s*f.ux*1,wall,{round:false,nxw:3,nyw:1,bar:GLASS_BAR,rim:.08})}
   sheet([P(a-w*.55,b+s*1.9,high+.15),P(a+w*.55,b+s*1.9,high+.15),P(a+w*.55,b-s*1.5,high+1.5),P(a-w*.55,b-s*1.5,high+1.5)],[-f.uz*s*.4,1,f.ux*s*.4],TEAL,21);continue}
  if(shut)door(f,a,b+s*.03,0,s,w*.78,2.5,0xb9c2c4);else if(floors>2||s<0)sash(f,a,b+s*.05,0,s,1.35,1.15,.6,2,1,GLASS_BAR,wall)
  if(floors>2&&s<0&&i===1){for(let q of [-1,1])sash(f,a+q*.8,b+s*.02,0,s,3.75,.7,1,1,2,GLASS_BAR,wall)}
  else if(floors>2)sash(f,a,b+s*.02,0,s,3.55,1.15,1.75,3,4,GLASS_BAR,wall)
  if(floors>2&&s<0&&i===1){face('trim',[P(a-w*.44,b+s*.05,high-2.2),P(a+w*.44,b+s*.05,high-2.2),P(a+w*.44,b+s*.05,high+.5),P(a-w*.44,b+s*.05,high+.5)],ahead(f,s),0x6d7577);sheet([P(a-w*.6,b+s*.9,high+.55),P(a+w*.6,b+s*.9,high+.55),P(a+w*.6,b-s*1.2,high+1.35),P(a-w*.6,b-s*1.2,high+1.35)],[-f.uz*s*.35,1,f.ux*s*.35],TEAL,21);continue}
  box_('shell',f,a,o-s*.05,high-.2,w*.62,1.5,.3,wall);face('shell',[P(a-w*.31,o+s*.1,high+1.3),P(a+w*.31,o+s*.1,high+1.3),P(a,o+s*.1,high+2.5)],ahead(f,s),wall)
  for(let q of [-1,1])sheet([P(a+q*w*.42,o+s*.4,high+.98),P(a+q*w*.42,o-s*3.4,high+.98),P(a,o-s*3.4,high+2.62),P(a,o+s*.4,high+2.62)],[f.ux*q,.8,f.uz*q],TEAL,21)
  sash(f,a,b+s*.27,0,s,high-1.1,1.05,1.35,2,2,GLASS_BAR,wall)}
 if(low){ // the low part to the water, with open bays under a sloping roof
  let [q0,q1,c1]=low;sheet([P(q0-.2,b1-.1,5.2),P(q1+.2,b1-.1,5.2),P(q1+.2,c1+.3,3.9),P(q0-.2,c1+.3,3.9)],[-f.uz*.12,1,f.ux*.12],TEAL,21);mass(f,q0,q1,b1,c1-3.2,-2.5,3.7,0xb9bfbd,{top:null});box_('shell',f,(q0+q1)/2,c1-.2,3.1,q1-q0,.8,.4,wall)
  for(let i=0,m=Math.round((q1-q0)/5);i<=m;i++){let a=q0+.25+(q1-q0-.5)*i/m;box_('shell',f,a,c1-.25,-2.5,.5,5.7,.5,wall);stands(f,a,c1-.25,.28)}
  for(let i=0,m=Math.round((q1-q0)/5);i<m;i++)door(f,q0+(q1-q0)*(i+.5)/m,c1-3.18,0,1,3,2.7,0x6f7b80)}}
// The sea rescue station: two black ribbed sheds side by side on pale walls, with red panels
const rescue=p=>()=>{
 let {f,long,deep}=front(p,-.64,.77),COAL=0x2f3438,LOW=0xc9cbc9,RED_=0xb8262a,m=deep/2,P=(a,b,y)=>at3(f,a,b,y);level(ground(f,long,deep)+.03);mass(f,0,long-1.5,0,deep,-2.5,3.1,LOW,{top:null})
 for(let [a0,a1,b0,b1] of [[-.3,long+.3,-.4,m-.15],[-.3,long-1.6,m+.15,deep+.4]]){
  face('shell',[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>P(...q,3.1)),[0,-1,0],0x26292c);mass(f,a0,a1,b0,b1,3.1,5.9,COAL,{type:21,top:null});ridged(f,a0,a1,b0,b1,5.9,1.9,0x3b4146,COAL,21,.12)
  for(let [a,s] of [[a0,-1],[a1,1]]){let c=(b0+b1)/2;sash(f,a+s*.02,c,s,0,4.1,2.4,1.5,3,1,COAL,RED_)}}
 mass(f,long-1.5,long+.15,.2,m-.6,-2.5,3.1,LOW,{top:null});box_('shell',f,long-1.3,m+.4,-1.5,.5,4.6,1.7,RED_)
 box_('shell',f,long*.3,-.62,3.5,long*.42,1.9,.5,RED_);sash(f,long*.3,-.88,0,-1,3.8,long*.34,1.3,5,1,COAL,RED_)
 for(let i=0;i<4;i++)door(f,(long-1.5)*(i+.5)/4,0,0,-1,3.4,2.7,0xb9bdbb)
 for(let i=0;i<3;i++)door(f,(long-1.5)*(i+.5)/3,deep,0,1,3.2,2.6,0xb9bdbb)
 sign('SEA RESCUE',f,long*.77,-.42,0,-1,5.2,5.2,.75,'#f2f2ee');sign('STATION 8  HOUT BAY',f,long*.77,-.42,0,-1,4.4,4.6,.4,'#f2f2ee')}
// The restaurant at the end of the pier road: a blue roof that comes almost down to the ground, in two steps with a row of
// windows between, and a deck under white umbrellas to the water
const lookout=p=>()=>{
 let {f,long,deep}=front(p,-.8,-.6),SKY=0x7f9dc4,P=(a,b,y)=>at3(f,a,b,y),w=deep*.62;level(ground(f,long,deep)+.03)
 let ends=(b0,y0,b1,y1)=>{for(let [a,s] of [[.02,-1],[long-.02,1]])face('shell',[P(a,b0,-2.5),P(a,b1,-2.5),P(a,b1,y1),P(a,b0,y0)],aside(f,s),LILY)},slope=(b0,y0,b1,y1,o=.3)=>{let s=b1>b0?1:-1,k=(y1-y0)/Math.abs(b1-b0);sheet([P(-o,b0,y0),P(long+o,b0,y0),P(long+o,b1,y1),P(-o,b1,y1)],[f.uz*k*s,1,-f.ux*k*s],SKY,21,0x7788a0)}
 mass(f,0,long,.4,w,-2.5,1,LILY,{top:null});ends(.4,1.1,4.4,4.1);slope(0,.85,4.4,4.1);mass(f,0,long,4.4,5,3.4,5.4,LILY,{top:null});ends(4.4,5.4,10.5,9);slope(4.1,5.2,10.5,9);ends(10.5,9,w,3.4);slope(w+.5,3.1,10.5,9)
 mass(f,0,long,w-.3,w,-2.5,3.3,LILY,{top:null})
 for(let i=0,n=9;i<n;i++)sash(f,long*(i+.5)/n,4.38,0,-1,4.25,long/n-.35,.85,3,1,0x59636a,LILY)
 let light=(a,b,b0,y0,b1,y1)=>{let k=(y1-y0)/(b1-b0),y=q=>y0+(q-b0)*k+.1;for(let [r,o,c] of [[0,.0,0x3a4148],[.13,.03,0x1c2a3a]])face('trim',[[-.55+r,-.75+r],[.55-r,-.75+r],[.55-r,.75-r],[-.55+r,.75-r]].map(([u,v])=>P(a+u,b+v,y(b+v)+o)),[f.uz*k,1,-f.ux*k],c)}
 for(let i=0;i<8;i++)light(long*(i+.6)/8.2,2.4,0,.85,4.4,4.1);for(let i=0;i<5;i++)light(long*(i+.6)/5.2,7.6,4.1,5.2,10.5,9)
 for(let i=0,n=8;i<n;i++)sash(f,long*(i+.5)/n,w+.02,0,1,.45,long/n-.4,2.3,3,1,0x3d5570,LILY)
 for(let [a,s] of [[0,-1],[long,1]])for(let b of [7,10.5,14])sash(f,a+s*.02,b,s,0,4.1,1.6,1.3,2,1,0x59636a,LILY)
 mass(f,0,long,w,deep,-2.5,.35,0x8a7a64,{top:0x8a7355})
 for(let i=0;i<5;i++)for(let j=0;j<2;j++){let a=long*(i+.5)/5,b=w+(deep-w)*(j+.5)/2;umbrella(f,a,b,.35,0xf3f1ea)}
 rail(f,0,deep-.1,long,deep-.1,.35,0xe9e6dc);stands(f,0,deep-.1,.1,long,deep-.1);for(let a of [.1,long-.1]){rail(f,a,w,a,deep-.1,.35,0xe9e6dc);stands(f,a,w,.1,a,deep-.1)}}
// The two fisheries under one wide gable of white painted brick, with bright blue trim, canopies and yard wall
const fishery=p=>()=>{
 let {f,long,deep}=front(p,.5,.86),W=28,P=(a,b,y)=>at3(f,a,b,y),BRICK=0xe9eae6;level(ground(f,long,deep)+.03)
 let step=3.6;mass(f,0,W,0,deep-4,-2.5,5,BRICK,{type:20,top:null});
 for(let s of [-1,1]){let a0=s<0?-.3:W+.3;sheet([P(a0,-.3,4.95),P(W/2,-.3,9),P(W/2,deep-3.7,9),P(a0,deep-3.7,4.95)],[f.ux*s*.29,1,f.uz*s*.29],0x8d9aa0,21,0x9aa3a6);for(let b of [-.34,deep-3.66])face('trim',[P(a0,b,4.6),P(W/2,b,8.65),P(W/2,b,9.1),P(a0,b,5.05)],ahead(f,b<0?-1:1),BLUE)}
 for(let [b,s] of [[0,-1],[deep-4,1]])face('shell',[P(0,b,5),P(W,b,5),P(W/2,b,9)],ahead(f,s),BRICK,20)
 mass(f,W,long,step,deep-6,-2.5,4.6,LILY,{top:0xe6e4d8});box_('trim',f,(W+long)/2,step,4.3,long-W,.4,.2,BLUE)
 board('CHAPMANS PEAK FISHERIES',f,8.6,-.08,0,-1,6.1,6.4,1.1,'#27488f',0xf4f5f3);board('PREMIER FISHING',f,20.5,-.08,0,-1,4.75,4.6,.9,'#27488f',0xf4f5f3)
 door(f,8.6,0,0,-1,5,4.4,0x3f474b);for(let a of [17,20.4])door(f,a,0,0,-1,1.7,2.3,a<18?0xf0f0ec:BLUE);sash(f,24.4,-.02,0,-1,1,1.7,1.3,2,1,BLUE,BLUE);box_('trim',f,21,-.03,-1.5,14,2.4,.05,BLUE)
 // the yard in front: a blue wall all the way round with a sliding gate, and canopies over the way in
 for(let [a0,b0,a1,b1] of [[.2,0,.2,-3.6],[.2,-3.6,14.2,-3.6],[14.2,-3.6,14.2,0]]){box_('shell',f,(a0+a1)/2,(b0+b1)/2,-1.5,Math.abs(a1-a0)+.24,4.3,Math.abs(b1-b0)+.24,BLUE);stands(f,a0,b0,.14,a1,b1)}
 box_('trim',f,4.5,-3.76,.1,5.4,2.6,.06,0x3a66c0);for(let a of [14.8,19.6,24.4]){let A=P(a,-4.6,2.75),B=P(a+4.4,-4.6,2.75);sheet([A,B,P(a+4.4,-.2,3.35),P(a,-.2,3.35)],[f.uz*.13,1,-f.ux*.13],0x4d9fd6,8,0x3f86b6);for(let q of [a+.08,a+4.32]){box_('trim',f,q,-4.5,-1.5,.08,4.25,.08,0xd9dcdc);stands(f,q,-4.5,.08)}}
 for(let i=0;i<6;i++){let b=5+(deep-12)*(i+.5)/6;sash(f,-.02,b,-1,0,2.9,2,1.1,3,2,0x8f9699,BRICK)}}
// The yacht club: slate boards over grey plaster, white corner boards, round windows and a balcony under a pale hipped roof
const club=p=>()=>{
 let {f,long,deep}=front(p,.5,.86),SLATE=0x46525e,LOW=0xb4b8b8,P=(a,b,y)=>at3(f,a,b,y);level(ground(f,long,deep)+.03);mass(f,0,long,0,deep,-2.5,3,LOW,{top:null});mass(f,0,long,0,deep,3,5.9,SLATE,{top:null})
 for(let [a0,b0,a1,b1,na,nb] of [[0,0,long,0,0,-1],[long,deep,0,deep,0,1],[0,deep,0,0,-1,0],[long,0,long,deep,1,0]])boards(f,a0,b0,a1,b1,na,nb,3,5.9,SLATE)
 CITY.mason.hip(f,-.6,long+.6,-.6,deep+.6,5.9,3.1,0xc3c8c6,21,undefined,undefined,0xeceae3);box_('shell',f,long/2,deep/2,8.3,1.5,1.5,1.5,SLATE);CITY.mason.hip(f,long/2-1,long/2+1,deep/2-1,deep/2+1,9.8,.8,0x5d6b78,21)
 for(let a of [0,long])for(let b of [0,deep])box_('trim',f,a,b,3,.26,2.95,.26,0xf0efea);box_('trim',f,long/2,-.05,2.9,long,.2,.14,0xf0efea);box_('trim',f,long/2,deep+.05,2.9,long,.2,.14,0xf0efea)
 sash(f,3.2,-.05,0,-1,3.6,1.7,1.7,2,2,0xf0efea,0xf0efea);for(let a of [7.4,10]){let [x,z]=f.at(a,-.08);for(let [r,o,c] of [[.36,.02,0xf0efea],[.26,.05,0x1c2a3a]])face('trim',Array.from({length:4},(_,k)=>P(a+r*Math.cos(PI/2*k),-.08-o,4.6+r*Math.sin(PI/2*k))),ahead(f,-1),c)}
 for(let a of [3.2,8,12.6])sash(f,a,-.02,0,-1,.95,1.5,1.2,2,2,0xf0efea,LOW);door(f,long-3,0,0,-1,1.8,2.4,0x2c5c8c)
 for(let b of [3,7.3,11.6]){sash(f,-.05,b,-1,0,3.7,1.5,1.5,2,2,0xf0efea,0xf0efea);sash(f,long+.05,b,1,0,3.7,1.5,1.5,2,2,0xf0efea,0xf0efea)}
 // the balcony on the corner
 box_('shell',f,long-2.6,-.9,2.9,5.2,.18,1.8,0xd9dad6);rail(f,long-5.2,-1.75,long,-1.75,3.08,0x22262a);for(let a of [long-5.15,long-.05]){rail(f,a,0,a,-1.75,3.08,0x22262a);box_('trim',f,a,-1.7,-1.5,.12,7.4,.12,0x22262a);stands(f,a,-1.7,.1)}
 opening(...f.at(long-2.6,-.05),3.1,3.2,2.2,f.uz,-f.ux,0xf0efea,{round:false,nxw:4,nyw:1,bar:0xf0efea,rim:.1});sheet([P(long-5.4,-2,5.55),P(long+.2,-2,5.55),P(long+.2,.1,6),P(long-5.4,.1,6)],[f.uz*.2,1,-f.ux*.2],0xc3c8c6,21)
 sign('HOUT BAY YACHT CLUB',f,6.4,-.1,0,-1,2.6,5.4,.42,'#f0f0ec',0x2b3f5c)}
// The fish factory with its shop upstairs: a white hall under a ribbed roof, a loading platform with steps, and a deck above it
// under a steel roof
const factory=p=>()=>{
 let {f,long,deep}=front(p,.5,.86),P=(a,b,y)=>at3(f,a,b,y),STEEL=0x3a4044,w=6;level(ground(f,long,deep)+.03);mass(f,0,long,w,deep,-2.5,6.4,LILY,{top:null})
 for(let i=0,n=8;i<n;i++)sheet([P(long*i/n,w-.2,6.75),P(long*(i+1)/n,w-.2,6.75),P(long*(i+1)/n,deep+.2,6.45),P(long*i/n,deep+.2,6.45)],[0,1,0],i%2?0xaab0b0:0xeeeeea,21)
 mass(f,0,long,1,w,-2.5,3.6,LILY,{top:0xb9b7b0});for(let b of [1])box_('trim',f,long/2,b,3.45,long,.2,.2,0xd5d6d2);rail(f,0,1.1,long,1.1,3.6,STEEL,1);for(let a of [.06,long-.06]){rail(f,a,1.1,a,w,3.6,STEEL,1)}
 sheet([P(-.4,.2,6.9),P(long*.72,.2,6.9),P(long*.72,w+.2,7.3),P(-.4,w+.2,7.3)],[f.uz*.07,1,-f.ux*.07],0xa9aeae,21,0x8f9494);for(let i=0;i<=6;i++)box_('trim',f,.1+(long*.72-.4)*i/6,1.15,3.6,.12,3.4,.12,0xe4e5e1)
 for(let i=0;i<5;i++)opening(...f.at(long*.72*(i+.5)/5,w-.02),3.7,3.1,2.2,f.uz,-f.ux,LILY,{round:false,nxw:4,nyw:1,bar:STEEL,rim:.08})
 mass(f,long*.74,long,.98,w+.1,3.6,6.8,0xe3e5e3,{type:21,top:0xd9dbd8})
 // the platform, with a stair at its end
 mass(f,long*.42,long,-1.7,1,-2.5,1,0x9a9b96,{top:0x8d8e8a});for(let i=0;i<4;i++)box_('trim',f,long*.42-.18-.34*i,-.35,-1.5,.34,2.3-.25*i,2.7,0x8d8e8a);rail(f,long*.42,-1.6,long,-1.6,1,STEEL,.95)
 for(let a of [.55,.7,.86])door(f,long*a,.98,0,-1,2.4,3.1,0xb9bfc0)
 box_('trim',f,long*.21,.92,.75,long*.36,2.4,.1,0xf4f5f3);sign('FACTORY SHOP',f,long*.21,.9,0,-1,2.35,long*.26,.8,'#2f5f94');sign('UPSTAIRS',f,long*.21,.9,0,-1,1.45,long*.16,.6,'#b0402f');stands(f,long*.42,-1.7,.1,long,-1.7);for(let [a,s] of [[0,-1],[long,1]])for(let i=0;i<4;i++)sash(f,a+s*.02,w+(deep-w)*(i+.5)/4,s,0,3.4,1.5,1.1,2,1,0x6d7577,LILY)}
// A low white place with a corrugated verandah on dark posts along its front: cafes and shops of the yard
const verandah=(p,{to=[.78,.62],words:name,ink='#2b3437',colour=LILY,wide=3,high=3.5,posts=0x2a2e30,low})=>()=>{
 let {f,long,deep}=p.length<6?front(p,...to):longest(p,...to),P=(a,b,y)=>at3(f,a,b,y),n=Math.round(long/3.6);level(gnd(...f.at(long/2,-1))+.05)
 if(p.length<6)mass(f,0,long,wide,deep,-2.5,high,colour,{top:0xdedfda});else{CITY.mason.around(p,(x,z,l,nx,nz)=>CITY.mason.strip('shell',x,z,l,nx,nz,-2.5,high,colour,8));flat(p,high,0xdedfda)}
 let b0=p.length<6?0:-2.6,b1=p.length<6?wide:0;sheet([P(-.2,b0-.2,2.6),P(long+.2,b0-.2,2.6),P(long+.2,b1,3.1),P(-.2,b1,3.1)],[f.uz*.17,1,-f.ux*.17],0xe6e8e6,12,0xb9bcb9)
 for(let i=0;i<=n;i++){let a=.1+(long-.2)*i/n;box_('trim',f,a,b0,-1.5,.12,4.15,.12,posts);stands(f,a,b0,.09)}
 for(let i=0;i<n;i++)i%3===1?door(f,long*(i+.5)/n,b1-.02,0,-1,1.7,2.3,0x3c5a68):sash(f,long*(i+.5)/n,b1-.04,0,-1,.8,2,1.4,2,1,0x3a3f42,colour)
 if(name)board(name,f,long*.5,b1-.12,0,-1,high+.25,Math.min(long*.6,name.length*.55),.8,ink,0xf6f6f2)}
// a row of craft stalls under one roof, each with its own colour
const stalls=(p,to)=>()=>{
 let {f,long,deep}=front(p,...to),n=Math.round(long/3.3),C=[0xc98f97,0x4f9da0,0xe6e2d6,0x3f8f93,0xb7c9c4,0xd6a94e];level(gnd(...f.at(long/2,-1))+.05);mass(f,0,long,0,deep,-2.5,2.9,0xd9d6cc,{top:null});ridged(f,0,long,0,deep,2.9,1.3,0x8d9694,0xd9d6cc,12)
 for(let [b,s] of [[0,-1],[deep,1]])for(let i=0;i<n;i++){let a=long*(i+.5)/n,c=C[Math.floor(hash(i+s,p[0][0])*6)],o=b+s*.03;box_('trim',f,a,o,-1.5,long/n-.12,4.3,.06,c);i%2?door(f,a,o+s*.03,0,s,1.5,2.2,0x33505a):sash(f,a,o+s*.05,0,s,.95,1.9,1.2,2,1,0x2e4148,c)}}
// a container or a wooden kiosk by the water: a counter under a flap, and what it sells
const SELLS=['SEAL ISLAND TRIPS','FISH & CHIPS','SNOEK','ICE CREAM','BOAT TRIPS','CURIOS','CALAMARI','GLASS BOTTOM BOAT']
const kiosk=p=>()=>{
 let [x,z]=middle(p),{f,long,deep}=front(p,-.8,-.6),c=[0xc0342c,0xe9e6dc,0x2b62a8,0x3f9aa0,0xc0342c,0xe9e6dc][Math.floor(hash(x,z)*6)],P=(a,b,y)=>at3(f,a,b,y),h=2.6;level(ground(f,long,deep)+.03);mass(f,0,long,0,deep,-2.5,h,c,{type:21,top:0xd9dad6})
 face('trim',[P(.4,-.03,1),P(long-.4,-.03,1),P(long-.4,-.03,2.05),P(.4,-.03,2.05)],ahead(f,-1),0x23282a);box_('trim',f,long/2,-.2,.95,long-.7,.07,.45,0xa9835a);sheet([P(.3,-1.2,2.3),P(long-.3,-1.2,2.3),P(long-.3,0,2.5),P(.3,0,2.5)],[f.uz*.2,1,-f.ux*.2],c===0xe9e6dc?0xc0342c:0xf0eee6,8)
 board(SELLS[Math.floor(hash(z,x)*8)],f,long/2,-.06,0,-1,h+.3,long*.92,.6,c===0xe9e6dc?'#f6f4ee':'#23303a',c===0xe9e6dc?0xb03a5c:0xf6f4ee)}

// the kiosk by the fishing pier: a white container on a blue foot, pink boards with what it sells, and a brushwood roof over the deck on top
const munchies=p=>()=>{
 let {f,long,deep}=front(p,-.53,-.85),P=(a,b,y)=>at3(f,a,b,y),PINK=0xb84a68;level(ground(f,long,deep)+.03);mass(f,0,long,0,deep,-2.5,.5,BLUE,{top:null});mass(f,0,long,0,deep,.5,2.7,0xe9e6dc,{type:21,top:0xb9b2a4});mass(f,long*.62,long,deep*.35,deep,2.7,5,BLUE,{type:21,top:0xd9dad6})
 for(let [b,s] of [[0,-1],[deep,1]])board('HAKE & CHIPS   CALAMARI   SNOEK',f,long*.36,b,0,s,3.2,long*.66,.8,'#f6efe6',PINK);board('SOFT SERVE',f,long,deep*.5,1,0,3.2,deep*.6,.8,'#f6efe6',PINK);face('trim',[P(long*.5,-.03,1.05),P(long-.4,-.03,1.05),P(long-.4,-.03,2.2),P(long*.5,-.03,2.2)],ahead(f,-1),0x23282a);box_('trim',f,long*.73,-.2,1,long*.44,.07,.45,0xa9835a)
 sheet([P(-.3,-.3,5),P(long*.62,-.3,5),P(long*.62,deep+.3,5.25),P(-.3,deep+.3,5.25)],[f.uz*.04,1,-f.ux*.04],0x7d6a4f,8,0x5e4f3b);for(let a of [.1,long*.3,long*.6])for(let b of [.1,deep-.1])box_('trim',f,a,b,2.7,.1,2.45,.1,0x6e5a40)
 rail(f,0,.1,long*.62,.1,2.7,BLUE);rail(f,0,deep-.1,long*.62,deep-.1,2.7,BLUE);rail(f,.1,0,.1,deep,2.7,BLUE)}
// ---------------------------------------------------------------- what the squares hold
// [middle of the outline, how it is drawn]. Read off aerial pictures and Street View of October 2026
const HARBOUR=[
 [-3436,14600,fishery],[-3453,14632,club],[-3426,14647,munchies],[-3423,14654,kiosk],[-3417,14651,kiosk],[-3484,14645,factory],[-3507,14660,p=>shed(p,{high:5.2,wall:PALE,roof:0x9fae9c,rise:0})],
 [-3452,14679,p=>offices(p,-.53,-.85,3,[0,27,26.4],14.4)],[-3489,14702,p=>offices(p,-.6,-.8,2)],
 [-3506,14730,p=>shed(p,{high:3.9,wall:PALE,type:8,roof:0x4d565c,rise:2,doors:4,panes:9})],[-3563,14712,p=>stalls(p,[.8,.59])],
 [-3576,14751,p=>verandah(p,{words:'FISH & GRILL',ink:'#a3302a'})],[-3608,14774,p=>shed(p,{high:3.6,wall:LILY,type:8,roof:0xdfe1de,rise:1.2,doors:2,panes:4})],
 [-3644,14823,p=>verandah(p,{to:[.84,.54],words:'COFFEE SHOP'})],[-3619,14814,p=>shed(p,{high:3,wall:0x6f97a6,type:21,roof:0x8a7355,rise:0,doors:1,panes:4})],[-3616,14870,lookout],[-3634,14884,rescue],
 [-3524,15365,p=>shed(p,{high:7.2,wall:0xd5d8d8,type:8,roof:0xcfd1cc,rise:2,doors:4,panes:9})],[-3487,15375,p=>shed(p,{high:7.2,wall:0xd5d8d8,type:8,roof:0xd6d7d2,rise:0})],
 [-3607,15330,p=>shed(p,{high:6.6,wall:0xb9bab5,type:8,roof:0x4a474a,rise:0})],[-3631,15356,p=>shed(p,{high:5.6,wall:0xd5d6d1,type:21,roof:0xecedea,rise:0})],
 [-3474,15337,p=>shed(p,{high:3.8,wall:LILY,type:8,roof:0x59605c,rise:1.8,doors:2,panes:5})],
 ...[[-3591,15303],[-3564,15300],[-3650,15261],[-3665,15228],[-3668,15192],[-3697,15178]].map(([x,z])=>[x,z,p=>shed(p,{high:4.2,wall:0xb3aa9a,type:8,ruin:true})])]
CITY.houtKit={front,ground,sheet,stands,rail,sash,sign,board,boards,ridged,door,umbrella,LILY} // for city/houtbay-village.js
// canopies and containers that stand in the way of what Street View shows there
const GONE=[[-3447,14641],[-3424,14627],[-3429,14631],[-3411,14619],[-3640,14899],[-3646,14893]]
const {FIELD,ROWS}=CITY.houtHarbour // the parking field on the quay, in city/houtbay-harbour.js
// the date palms on the bank below Harbour Road
const PALMS=[[-3482,14607],[-3503,14630],[-3515,14641],[-3524,14653],[-3536,14664],[-3547,14676],[-3671,14836],[-3664,14836],[-3682,14850],[-3690,14862],[-3698,14876],[-3706,14889],[-3722,14917],[-3733,14945],[-3734,14975]]
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='houtbay'||i<-8||i>-7||j<28||j>31)return
 for(let b of data.B){
  let [x,z]=middle(b[2]);if(x<-3790||x>-3345||z<14540||z>15440)continue
  if(b[1]===2169&&hypot(x+3400,z-14582)<6){b[2]=inner;b[1]=1960;b[0]=1;b.paint=CREAM;b.draw=wharf;continue}
  if(GONE.some(([X,Z])=>hypot(x-X,z-Z)<3)){b[0]=1;b.open=true;b.draw=()=>{};continue}
  let known=HARBOUR.find(([X,Z])=>hypot(x-X,z-Z)<3.2);if(known){b[0]=2;b.draw=known[2](b[2]);b.paint=LILY;if(known[0]<-3560&&known[1]>15150&&known[1]<15310)b.open=true;continue}
  if(b[1]<80&&x>-3595&&x<-3510&&z>14755&&z<14840){b[0]=1;b.paint=LILY;b.draw=kiosk(b[2]);continue}
  let low=gnd(x,z)<0;if(low&&b[1]<420&&z<14900){b[0]=1;b.paint=LILY;b.draw=shed(b[2],{high:3.1+hash(x,z)*.8,wall:[LILY,PALE,0xdcd6c8][Math.floor(hash(z,x)*3)],type:8,roof:[0x8d9694,0xb8bab6,0x7f5a4a][Math.floor(hash(x,z+3)*3)],rise:b[1]<160?1.1:0,doors:1,panes:Math.min(5,Math.round(Math.sqrt(b[1])/3))})}}
 for(let [a0,a1] of ROWS)for(let a=a0+1.3;a<a1;a+=2.6)for(let s of [-1,1]){let [x,z]=FIELD.at(a,s*2.6);if(Math.floor(x/500)===i&&Math.floor(z/500)===j)(data.cars??=[]).push([x,z,Math.atan2(-FIELD.uz,FIELD.ux)+(hash(x,z)<.7?0:PI),true])}
 for(let [x,z] of PALMS)if(Math.floor(x/500)===i&&Math.floor(z/500)===j)(data.trees??=[]).push([x,z,1,7.5+2*hash(x,z),5.6])})

// ---------------------------------------------------------------- the leopard
// Bronze, by Ivan Mitford-Barberton, 1963: it sits on top of a granite outcrop in the water below Chapman's Peak Drive.
{
 const [X,Z]=[-2229,14750],{boulder,stone}=CITY.granite,SEA=-.42-SHORE,parts=[[0,0,9,7,4.6,0,0],[4.6,2.5,6,5,2.8,.7,0],[-4.4,-1.6,6.5,5,2.6,2,0],[1.2,-3.6,5,4,2.2,1.1,0],[.3,.2,4.6,3.4,2.4,.4,2.1]]
 let rock=new T.InstancedMesh(boulder(2.7,3),stone,parts.length),foot=Math.max(gnd(X,Z),SEA-1.5)
 parts.forEach(([x,z,l,w,h,turn,y],i)=>{dummy.position.set(X+x,foot+y+h*.22,Z+z);dummy.rotation.set(0,turn,0);dummy.scale.set(l/2,h*.8,w/2);dummy.updateMatrix();rock.setMatrixAt(i,dummy.matrix);rock.setColorAt(i,C3(0xc3b8a4));if(!y)solid(X+x,Z+z,X+x,Z+z,w*.42)})
 rock.computeBoundingSphere();rock.castShadow=rock.receiveShadow=rock.userData.still=true;rock.userData.within=1500;S.add(rock)
 let bronze=new T.MeshStandardMaterial({color:0x4a4334,metalness:.55,roughness:.5}),ball=new T.SphereGeometry(1,14,10),group=new T.InstancedMesh(ball,bronze,17)
 // seated, looking out over the bay: [x, y, z, half sizes, lean], with z forward
 let body=[[0,.42,-.28,.27,.36,.34,0],[0,.72,-.02,.21,.42,.23,-.35],[0,1.0,.12,.18,.24,.18,0],[0,1.27,.2,.115,.2,.12,.35],[0,1.45,.3,.135,.13,.15,0],[0,1.4,.45,.075,.065,.09,0],[-.09,1.57,.25,.04,.05,.025,0],[.09,1.57,.25,.04,.05,.025,0],[-.13,.42,.2,.065,.45,.075,0],[.13,.42,.2,.065,.45,.075,0],[-.13,.05,.27,.075,.05,.12,0],[.13,.05,.27,.075,.05,.12,0],[-.24,.24,-.1,.1,.2,.28,0],[.24,.24,-.1,.1,.2,.28,0],[-.24,.05,.08,.075,.05,.16,0],[.24,.05,.08,.075,.05,.16,0],[.2,.06,-.62,.05,.05,.32,0]]
 let base=foot+2.1+2.4*1.0,turn=-2.5,m=new T.Matrix4().makeRotationY(turn).setPosition(X+.3,base,Z+.2)
 body.forEach(([x,y,z,a,b,c,lean],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(-lean,0,0);dummy.scale.set(a,b,c);dummy.updateMatrix();group.setMatrixAt(i,dummy.matrix.clone().premultiply(m))})
 group.computeBoundingSphere();group.castShadow=group.userData.still=true;group.userData.within=350;group.userData.solid=false;S.add(group);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1)}
}
