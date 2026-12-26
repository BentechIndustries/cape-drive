'use strict'
// Klein Constantia by hand: the winery under its flat roof with the solar panels, the white manor house, the pool, the cottages
// along the drive and the board at the turn. Outlines are from OpenStreetMap and Overture Maps; heights, doors, windows and gables
// were judged by eye from aerial pictures and are estimates, and none of the pictures are in the game. The farm stands on squares of
// Constantia, and the mountain behind it is city/constantiaberg-land.js. Uses the tools of city/landmarks.js.
;(()=>{
const {grid,at3,ahead,aside,face,box_,bar,look,level,opening,mass,flat,ledge,around,strip,words}=CITY.mason,up=[0,1,0]
const WHITE=0xf3f1ea,TRIM=0xfaf8f2,GREEN=0x2f5a3c,THATCH=0x7d705c,ROOF=0x8e9a8c,DARK=0x3b4146
const facing=g=>[g.uz,-g.ux]
const safe=fn=>()=>{try{fn()}finally{level(0)}}
const dome=(w,y,h,n=5)=>Array.from({length:n+1},(_,i)=>[w*Math.cos(i/n*PI/2),y+h*Math.sin(i/n*PI/2)])
// a gable with a curved edge, t thick, from the foot to the top as [half its width, height]
function gable(g,line,t){
 for(let i=1;i<line.length;i++){let [w0,y0]=line[i-1],[w1,y1]=line[i],dw=w1-w0,dy=y1-y0;if(hypot(dw,dy)<.01)continue
  if(dy>.01)for(let [b,s] of [[0,-1],[t,1]])face('shell',[at3(g,-w0,b,y0),at3(g,w0,b,y0),...w1>.02?[at3(g,w1,b,y1),at3(g,-w1,b,y1)]:[at3(g,0,b,y1)]],ahead(g,s),WHITE)
  for(let s of [-1,1])face('shell',[at3(g,s*w0,-.08,y0),at3(g,s*w0,t+.08,y0),at3(g,s*w1,t+.08,y1),at3(g,s*w1,-.08,y1)],[g.ux*s*dy,-dw+.001,g.uz*s*dy],TRIM)}}
// thatch over a rectangle, the ridge along a or along b
function thatch(f,a0,a1,b0,b1,y,h,along='a',out=.4){
 let m=along==='a'?(b0+b1)/2:(a0+a1)/2,w=along==='a'?(b1-b0)/2:(a1-a0)/2,[l0,l1]=along==='a'?[a0,a1]:[b0,b1],k=h/w
 for(let s of [-1,1]){let P=(l,o,y)=>along==='a'?at3(f,l,m+s*o,y):at3(f,m+s*o,l,y),side=along==='a'?ahead(f,s):aside(f,s),e=w+out,v=y-out*k
  face('shell',[P(l0,e,v),P(l1,e,v),P(l1,0,y+h),P(l0,0,y+h)],[side[0]*h,w,side[2]*h],THATCH,18);face('trim',[P(l0,e,v-.3),P(l1,e,v-.3),P(l1,e,v),P(l0,e,v)],side,THATCH,18)
  face('trim',[P(l0,e,v-.3),P(l1,e,v-.3),P(l1,w-.1,v-.2),P(l0,w-.1,v-.2)],[0,-1,0],THATCH,18)}}
function sash(g,a,y,w,h){let [x,z]=g.at(a,0);opening(x,z,y,w,h,...facing(g),WHITE,{round:false,nxw:Math.max(2,Math.round(w/.3)),nyw:Math.round(h/.4),rim:.1,bar:0xf2efe6});for(let s of [-1,1])box_('trim',g,a+s*(w/2+.34),-.06,y,.5,h*.52,.06,GREEN)}

// ---------------------------------------------------------------- the winery: a runs along the yard, b away from it
const W=grid(2562,13633,.759,-.651),HIGH=6.2
// the wall on the yard doesn't run square to the rest
let Y=grid(2569,13628,12,-18);const yard=()=>Math.max(...[1,6,11,16,21].map(a=>townGnd(...Y.at(a,-1))))+.05
const side=(p,a,b)=>{let near=q=>p.reduce((s,t)=>hypot(t[0]-q[0],t[1]-q[1])<hypot(s[0]-q[0],s[1]-q[1])?t:s),[u,v]=[near(a),near(b)];return grid(...u,v[0]-u[0],v[1]-u[1])} // along a wall of the outline
function winery(p){Y=side(p,[2569,13628],[2581,13610]);level(yard())
 around(p,(x,z,l,nx,nz)=>{strip('shell',x,z,l,nx,nz,-7,HIGH+.7,WHITE);ledge(x,z,l,nx,nz,HIGH+.45,.28,.2,TRIM)})
 flat(p,HIGH,ROOF)
 // the solar panels, in rows with a path between them
 for(let [a0,a1,b0,b1] of [[3,53,3,19.5],[40,66,-20.5,-6]])for(let b=b0;b+2.1<=b1;b+=2.9)for(let a=a0;a+6<=a1;a+=6.7){let p=(u,v,y)=>at3(W,a+u,b+v,HIGH+y);face('trim',[p(0,0,.55),p(6,0,.55),p(6,2.1,.2),p(0,2.1,.2)],[W.uz*.2,1,-W.ux*.2],0x1d2a3d);for(let u of [2,4])bar(p(u,0,.57),p(u,2.1,.22),.05,0x9aa3ab)}
 // the eight-sided lantern where the two halves meet
 {let n=8,c=(k,r,y)=>at3(W,34.9+r*cos((k+.5)*PI/4),-2.2+r*sin((k+.5)*PI/4),y);for(let k=0;k<n;k++){let A=c(k,4,HIGH),B=c(k+1,4,HIGH),m=[(A[0]+B[0])/2-W.at(34.9,-2.2)[0],0,(A[2]+B[2])/2-W.at(34.9,-2.2)[1]]
  face('shell',[A,B,c(k+1,4,HIGH+1.5),c(k,4,HIGH+1.5)],m,TRIM);face('shell',[c(k,4.2,HIGH+1.5),c(k+1,4.2,HIGH+1.5),c(0,0,HIGH+3)],[m[0],4,m[2]],0x8fa6a2,19);bar(c(k,4.2,HIGH+1.52),c(0,.05,HIGH+3.02),.09,TRIM)}}
 // the doors to the yard, the way in to taste, and the windows on the garden
 // each stands on the ground before it, since the yard slopes
 let low=a=>townGnd(...Y.at(a,-1))-yard()+.12,door=(a,w,h)=>{let g=look(Y,a,0,0),[x,z]=g.at(0,0),y0=low(a);opening(x,z,y0,w,h,...facing(g),WHITE,{round:false,glass:false,rim:.16,dark:DARK});for(let y=.5;y<h;y+=.5)box_('trim',g,0,-.13,y0+y,w-.1,.04,.03,0x565d63);box_('trim',g,0,-.5,y0-1,w+.6,1,1,0xa39f95)}
 for(let a of [3.2,8.2,18.6])door(a,3.2,3.4)
 {let g=look(Y,13.4,0,0),[x,z]=g.at(0,0),y0=low(13.4);opening(x,z,y0,2.2,3,...facing(g),0xc9b79a,{round:true,glass:false,rim:.3,dark:0x5b3d27});box_('trim',g,0,-.7,y0+3.75,4,.16,1.4,0xd8d3c6);box_('trim',g,0,-.6,y0-1,3.4,1,1.2,0xa39f95)}
 {let g=look(side(p,[2581,13606],[2572,13595]),7.2,0,0);for(let k of [-1.5,-.5,.5,1.5]){let [x,z]=g.at(k*3.2,0);opening(x,z,3.6,2,1.2,...facing(g),WHITE,{round:false,nxw:3,nyw:1,rim:.12,bar:DARK})}}
 {let g=side(p,[2619,13613],[2577,13649]);for(let k=0;k<9;k++){let [x,z]=g.at(4.5+k*5.8,0);opening(x,z,2.2,2.6,2.2,...facing(g),WHITE,{round:false,nxw:3,nyw:2,rim:.14,bar:DARK})}}
 {let g=side(p,[2603,13594],[2619,13613]);for(let a of [6,12.4,18.8]){let [x,z]=g.at(a,0);opening(x,z,2.2,2.6,2.2,...facing(g),WHITE,{round:false,nxw:3,nyw:2,rim:.14,bar:DARK})}}}

// ---------------------------------------------------------------- the manor house: the long house with a low flat room before it, three wings round a court
const M=grid(2630,13530,.735,-.678),LONG=35.2
const stand=()=>Math.max(...[[1,-1],[9,-1],[18,-1],[27,-1],[34,-1]].map(q=>townGnd(...M.at(...q))))+.35
function manor(){level(stand());let E=3.9
 mass(M,0,LONG,0,8.5,-4,E,WHITE,{top:null,sides:[0,1,2,3]});mass(M,28.2,LONG,8.5,22.6,-4,E,WHITE,{top:null,sides:[1,2,3]});mass(M,12.2,28.2,16,22.6,-4,E,WHITE,{top:null,sides:[0,1,2]});mass(M,12.2,19.8,22.6,29.9,-4,3.4,WHITE,{top:0xb8a794,sides:[1,2,3]})
 mass(M,12.2,12.6,8.5,16,-4,2.6,WHITE,{top:TRIM,sides:[2,3]})
 thatch(M,.4,LONG-.4,0,8.5,E,4.1);thatch(M,28.2,LONG,4.2,22.2,E,3.4,'b');thatch(M,12.6,31.7,16,22.6,E,3.2)
 let end=(w,r)=>[[w,-4],[w,E+.1],[w+.1,E+.5],[w*.86,E+1.1],[w*.62,E+1.8],[w*.48,E+r-1],[w*.36,E+r-.2],...dome(w*.36,E+r-.2,.8)]
 gable(look(M,0,4.25,2),end(4.3,4.1),.42);gable(look(M,LONG,4.25,3),end(4.3,4.1),.42);gable(look(M,31.7,22.6,1),end(3.5,3.4),.4);gable(look(M,12.2,19.3,2),end(3.3,3.2),.4)
 // the gable over the front door, with its window
 let g=look(M,17.6,0,0),[x,z]=g.at(0,0);gable(g,[[3.4,E-.4],[3.4,E+.5],[3.1,E+1.1],[2.4,E+1.5],[2,E+2],[1.95,E+3.6],[2.15,E+3.65],[2.15,E+3.9],...dome(1.95,E+3.9,.95)],.45)
 for(let s of [-1,1])face('shell',[at3(g,s*2,.4,E+3.5),at3(g,0,.4,E+4.6),at3(g,0,4.4,E+4.2),at3(g,s*3.4,.4,E+.5)],[g.ux*s,1.5,g.uz*s],THATCH,18)
 sash(g,0,E+.9,1.1,1.6);
 for(let a of [2.6,6.4,26.4,29.6,32.8])sash(look(M,a,0,0),0,.7,1.3,2.2)
 for(let b of [12,16,20])sash(look(M,LONG,b,3),0,.8,1.1,1.9);for(let a of [22.4,26])sash(look(M,a,22.6,1),0,.8,1.1,1.9);for(let a of [3,7.5])sash(look(M,a,8.5,1),0,.8,1.1,1.9);sash(look(M,16,29.9,1),0,.8,1.5,1.9)
 for(let a of [6.5,28.8]){box_('shell',M,a,4.25,E+3,1,2.3,.8,WHITE);box_('trim',M,a,4.25,E+5.3,1.2,.18,1,TRIM)}}
function room(){level(stand());mass(M,8.7,23.8,-4.8,0,-4,2.9,WHITE,{top:0x8d979b,sides:[0,2,3]});let g=look(M,11.4,-4.8,0),[x,z]=g.at(0,0);ledge(...look(M,16.25,-4.8,0).at(0,0),15.1,...facing(g),2.65,.25,.16,TRIM)
 opening(x,z,0,1.7,2.3,...facing(g),TRIM,{round:false,glass:false,rim:.2,dark:GREEN});box_('trim',g,0,-.1,0,.05,2.2,.05,0x234531);box_('trim',g,0,-.6,-3,3,2.95,1.2,0xa39a8a)
 for(let a of [14.2,17,19.8,22.4])sash(look(M,a,-4.8,0),0,.7,1.1,1.6)}

// ---------------------------------------------------------------- the pool, and the board where the farm road leaves the public one
const PIECES=[],P=grid(2674.5,13557.5,.72,-.69)
PIECES.push([2674.5,13557.5,10,()=>{let at=[[-7,-3],[7,-3],[7,3],[-7,3]],y=Math.max(...[-8,-4,0,4,8].flatMap(a=>[-4,0,4].map(b=>townGnd(...P.at(a,b)))))+.05;level(y);face('trim',at.map(([a,b])=>at3(P,a,b,.08)),up,0x3fa9b8,8)
 for(let s of [-1,1]){box_('trim',P,0,s*3.4,-2.5,15.6,2.7,.8,0xd9d2c4);box_('trim',P,s*7.4,0,-2.5,.8,2.7,6,0xd9d2c4)}
 at.forEach((q,i)=>furniture.push([...P.at(...q),...P.at(...at[(i+1)%4]),.4,false]))}])
const BOARD=[2596.5,13846,.62,.78]
PIECES.push([BOARD[0],BOARD[1],3,()=>{let f=grid(...BOARD);level(townGnd(BOARD[0],BOARD[1]));box_('trim',f,0,0,-.6,3.6,1.9,.36,WHITE);box_('trim',f,0,0,1.3,3.8,.1,.5,TRIM)
 for(let s of [0,1])words('Klein Constantia',look(f,0,s?.06:-.06,s),0,.45,3,.5,'#27402f');furniture.push([...f.at(-1.8,0),...f.at(1.8,0),.25,false])}])
CITY.kleinConstantia={W,M,yard,stand}

const mine=(x,z,i,j)=>Math.floor(x/500)===i&&Math.floor(z/500)===j,mid=b=>b[2].reduce(([x,z],q)=>[x+q[0]/b[2].length,z+q[1]/b[2].length],[0,0])
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='constantia'||i<4||i>5||j<26||j>27)return
 data.B=(data.B||[]).filter(b=>{let [x,z]=mid(b);return hypot(x-2563,z-13623)>9||b[1]>400}) // the lorries in the yard, which the map takes for a building
 for(let b of data.B){let [x,z]=mid(b),draw=b[3]==='Klein Constantia Winery'?()=>winery(b[2]):hypot(x-2652,z-13527)<8&&b[1]>500?manor:hypot(x-2640,z-13517)<4&&b[1]<80?room:null
  if(draw){b[0]=2;b[3]='';b[5]='yes';b.paint=WHITE;b.draw=safe(draw);b.route=true;let p=b[2];b.carWalls=p.map((q,k)=>[q,p[(k+1)%p.length]])}
  // the wing, the stores, the gatehouse and the cottages on the drive: white, one floor, dark roofs
  else if(x>2476&&x<2645&&z>13500&&z<13800&&b[1]>30&&b[0]>0){b[0]=1;b.wall=b.paint=WHITE;b.roof=0x4b4a49;b.front={look:'house',brick:false,kind:4}}}
 if(data.trees)data.trees=data.trees.filter(([x,z])=>{let [a,b]=P.back(x,z);return Math.abs(a)>10||Math.abs(b)>6})
 for(let [x,z,r,fn] of PIECES)if(mine(x,z,i,j))(data.local??=[]).push([x,z,r,safe(fn)])})
})()
