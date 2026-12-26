'use strict';
// The painted beach huts of Muizenberg: 36 of them in two rows on the sand, and the lifeguards' block at the east end of the
// first row. Where each one stands in its row, and which are single or double, comes from OpenStreetMap through Overture Maps.
// The order of the colours follows aerial and street pictures and photographs of 2026, which were only looked at. Heights,
// steps and the numbers over the doors of the second row are estimates.
//
// The real beach lies 7 km south of where the map ends. Until the land in between is built, the rows stand on the made-up
// southern beach, at their real longitude and as far from the sea wall as in reality. TO MOVE THEM HOME, once there is
// ground there, change STANDS to 'real' and `area` in that row to the name of the new area. Nothing else depends on it.
// Loaded before city/seafront.js, because it first clears the sunshades and loungers of the made-up beach out of the way.
{
const STANDS='here'
// for each row the middle of its line in the world, and which way the line runs from west to east, in degrees south of east
const {area:AREA,rows:LINES}={
 here:{area:'beach',rows:[[8230,14336.8,3],[8344,14355,16.5]]},
 real:{area:'muizenberg',rows:[[8230,21155.6,-24.6],[8344,21103,-25.4]]}}[STANDS]
const RED=0xc8323c,BLUE=0x1f4f9c,YELLOW=0xf0b92a,GREEN=0x1f5f4c,OLD=0x75695a,DARK=0x1c1e20
// every hut has the colour of the roof of the one before it on its walls, all along both rows
const PAIRS=[[RED,BLUE],[BLUE,YELLOW],[YELLOW,GREEN],[GREEN,RED]] // walls; roof, doors and steps
// metres along the row to the middle of each hut, how wide it is, the pair the row begins with, and the first number on its doors
const ONE=2,TWO=3.7,ROWS=[
 {first:0,number:2,huts:[[-47.3,ONE],[-43.7,TWO],[-39,TWO],[-34.8,TWO],[-30,TWO],[-23.4,ONE],[-20,TWO],[-15.5,TWO],[-11.1,TWO],[-6.6,TWO],[-2.9,ONE],[.7,TWO],[5.3,TWO],[9.8,TWO],[13.4,ONE],[16.2,ONE],[19.7,TWO],[24.2,TWO],[28.6,TWO],[32.1,ONE],[35.6,TWO]],block:42.4},
 {first:1,number:38,huts:[[-27.9,3.2],[-24.2,TWO],[-19.7,TWO],[-15.8,ONE],[-12.1,TWO],[-7.8,TWO],[-4,ONE],[-1.2,ONE],[2.5,TWO],[7,TWO],[11.3,TWO],[15.8,TWO],[20.4,TWO],[24.2,ONE],[27.8,TWO]]}]

const {grid,at3,ahead,aside,face,box_,bar,words,level}=CITY.mason
const DEEP=2.7,FLOOR=.8,EAVES=2.25,LAPS=[.17,.011,0,.5],FLAT=[1,1,1,1],hex=c=>'#'+c.toString(16).padStart(6,'0')
const boards=(p,out,c)=>face('shell',p,out,c,30,LAPS),plain=(p,out,c)=>face('trim',p,out,c,8,FLAT)
const solid=(f,a,b,u,v,r=.06)=>furniture.push([...f.at(a,b),...f.at(u,v),r,false])
// a floor or a flight that feet stand on, from one end to the other, laid once however often the hut is drawn again
const laid=new Set,carry=(f,a,b,u,v,w,y0,y1)=>{
 let [x,z]=f.at(a,b),[X,Z]=f.at(u,v),key=[x,z,X,Z].map(q=>q.toFixed(1)).join();if(laid.has(key))return;laid.add(key)
 let l=hypot(X-x,Z-z),dx=(X-x)/l,dz=(Z-z)/l,r=w/2+2
 deckCells.add(Math.min(x,X)-r,Math.min(z,Z)-r,Math.max(x,X)+r,Math.max(z,Z)+r,{x,z,u:X,v:Z,dx,dz,l,w,y0,y1,h0:9,h1:9,n:-1,name:'',fill:true,a:0,b:0,ax:dz,az:-dx,bx:dz,bz:-dx})}
const standsOn=(f,w)=>{let g=Math.max(...[-w/2,w/2].flatMap(a=>[0,DEEP].map(b=>gnd(...f.at(a,b)))));level(g);return g}
// posts under a floor, with a brace to each side of the corners at the back
function stilts(f,w,paint){
 let n=w>5?4:w>3?3:2
 for(let i=0;i<n;i++){let a=(i/(n-1)-.5)*(w-.24);for(let b of [.12,DEEP-.12])box_('trim',f,a,b,-1.2,.13,FLOOR+1.2,.13,b<1?paint:OLD)}
 for(let s of [-1,1]){let a=s*(w/2-.12);bar(at3(f,a,DEEP-.12,.12),at3(f,a-s*.6,DEEP-.12,FLOOR-.04),.09,OLD);bar(at3(f,a,DEEP-.12,.12),at3(f,a,DEEP-.75,FLOOR-.04),.09,OLD)}
 for(let b of [.12,DEEP-.12])box_('trim',f,0,b,FLOOR-.14,w-.04,.14,.12,b<1?paint:OLD)
 plain([[-1,0],[1,0],[1,DEEP],[-1,DEEP]].map(([s,b])=>at3(f,s*w/2,b,FLOOR)),[0,-1,0],OLD)}

// Everything is measured from the middle of the front, which looks out to sea: a to the west, b into the hut
function hut(f,w,walls,trim,number){
 let g=standsOn(f,w),h=w/2,E=FLOOR+EAVES,rise=w>3?1.3:.9,R=E+rise,P=(a,b,y)=>at3(f,a,b,y)
 stilts(f,w,trim)
 for(let [b,s] of [[0,-1],[DEEP,1]])boards([P(-h,b,FLOOR),P(h,b,FLOOR),P(h,b,E),P(0,b,R),P(-h,b,E)],ahead(f,s),walls)
 for(let s of [-1,1]){
  boards([P(s*h,0,FLOOR),P(s*h,DEEP,FLOOR),P(s*h,DEEP,E),P(s*h,0,E)],aside(f,s),walls)
  for(let b of [-.02,DEEP+.02])box_('trim',f,s*(h-.05),b,FLOOR,.13,EAVES,.06,walls)
  // the roof reaches out over the walls, with a board along the slope at both ends
  let k=rise/h,o=.17,e=h+o,y=E-o*k+.05,top=R+.05,n=[f.ux*s*rise,h,f.uz*s*rise],q=[[e,-.28,y],[e,DEEP+.2,y],[0,DEEP+.2,top],[0,-.28,top]]
  boards(q.map(([a,b,c])=>P(s*a,b,c)),n,trim);plain(q.map(([a,b,c])=>P(s*a,b,c-.05)),n.map(v=>-v),trim)
  for(let b of [-.29,DEEP+.21])plain([P(s*e,b,y-.17),P(0,b,top-.2),P(0,b,top+.02),P(s*e,b,y+.02)],ahead(f,b<0?-1:1),trim),plain([P(s*e,b,y-.17),P(0,b,top-.2),P(0,b,top+.02),P(s*e,b,y+.02)],ahead(f,b<0?1:-1),trim)
  plain([P(s*e,-.28,y-.06),P(s*e,DEEP+.2,y-.06),P(s*e,DEEP+.2,y),P(s*e,-.28,y)],aside(f,s),trim)}
 // the doors, each with its number, and the louvres at the back
 let doors=w>3?[.55,-.55]:[-.2],low=w>3?.98:.72
 doors.forEach((a,i)=>{box_('trim',f,a,-.025,FLOOR,low-.24,1.82,.05,trim);box_('trim',f,a-.26,-.06,FLOOR+.85,.05,.09,.03,DARK);words(''+(number+i),grid(...f.at(a,-.03),f.ux,f.uz),0,FLOOR+1.97,.26,.2,'#17191b',hex(walls))
  let v=w>3?a*1.5:0;box_('trim',f,v,DEEP+.02,FLOOR+1.72,.62,.36,.04,trim);for(let k=0;k<4;k++)box_('trim',f,v,DEEP+.045,FLOOR+1.77+k*.075,.52,.03,.02,DARK)})
 // the landing before the doors, with steps down along the front: to both sides of a double hut, to the west of a single one
 let [a0,a1]=w>3?[-.98,.98]:[-.9,.2],D=1.02,run=.86,N=4,RAIL=.9
 box_('trim',f,(a0+a1)/2,-D/2,FLOOR-.07,a1-a0,.07,D,trim);box_('trim',f,(a0+a1)/2,-D+.04,FLOOR-.24,a1-a0,.2,.07,trim)
 for(let a of [a0+.05,a1-.05])box_('trim',f,a,-D+.05,-1,.1,1+FLOOR+RAIL,.1,trim)
 carry(f,a0-.05,-D/2,a1+.05,-D/2,D,g+FLOOR,g+FLOOR)
 let pales=(a,b,y)=>box_('trim',f,a,b,y+.02,.045,RAIL-.06,.035,trim)
 for(let n=Math.round((a1-a0)/.13),i=1;i<n;i++)pales(a0+(a1-a0)*i/n,-D+.05,FLOOR)
 bar(P(a0,-D+.05,FLOOR+RAIL),P(a1,-D+.05,FLOOR+RAIL),.08,trim);solid(f,a0,-D+.05,a1,-D+.05)
 for(let s of w>3?[-1,1]:[1]){
  let a=s>0?a1:a0,end=a+s*run,low=Math.max(-.6,gnd(...f.at(end,-D/2))-g)
  for(let i=1;i<N;i++)box_('trim',f,a+s*run*(i-.5)/(N-1),-D/2,FLOOR-(FLOOR-low)*i/N-.05,run/(N-1)+.03,.05,D-.12,trim)
  for(let b of [-D+.05,-.07]){let q=[[a,FLOOR-.24],[a,FLOOR],[end,low+.16],[end,low-.12]].map(([u,y])=>[u,y]);for(let t of [-1,1])plain(q.map(([u,y])=>P(u,b+t*.025,y)),ahead(f,t),trim)
   plain([P(a,b-.025,FLOOR),P(a,b+.025,FLOOR),P(end,b+.025,low+.16),P(end,b-.025,low+.16)],[0,1,0],trim)}
  bar(P(a,-D+.05,FLOOR+RAIL),P(end,-D+.05,low+RAIL+.1),.08,trim);box_('trim',f,end,-D+.05,low-.4,.09,RAIL+.5,.09,trim)
  for(let i=1;i<6;i++)pales(a+s*run*i/6,-D+.05,FLOOR+(low+.1-FLOOR)*i/6)
  carry(f,a,-D/2,end+s*.12,-D/2,D-.1,g+FLOOR,g+low);solid(f,a,-D+.05,end,-D+.05)}
 if(w<3){bar(P(a0+.05,-D+.05,FLOOR+RAIL),P(a0+.05,-.05,FLOOR+RAIL),.08,trim);for(let i=1;i<7;i++)pales(a0+.05,-D+.05+(D-.1)*i/7,FLOOR);solid(f,a0+.05,-D,a0+.05,0)}}

// the lifeguards' block: a long red box on yellow beams, a rail round its flat roof and a frame for the look-out at the east end
function block(f,w){
 standsOn(f,w);let h=w/2,T_=FLOOR+2.5,P=(a,b,y)=>at3(f,a,b,y);stilts(f,w,YELLOW)
 for(let [b,s] of [[0,-1],[DEEP,1]]){boards([P(-h,b,FLOOR),P(h,b,FLOOR),P(h,b,T_),P(-h,b,T_)],ahead(f,s),RED);box_('trim',f,0,b+s*.03,FLOOR-.12,w+.1,.14,.08,YELLOW);box_('trim',f,0,b+s*.03,T_-.06,w+.1,.12,.08,YELLOW)}
 for(let s of [-1,1]){boards([P(s*h,0,FLOOR),P(s*h,DEEP,FLOOR),P(s*h,DEEP,T_),P(s*h,0,T_)],aside(f,s),RED);box_('trim',f,s*(h+.03),DEEP/2,T_-.06,.08,.12,DEEP+.1,YELLOW)}
 face('shell',[P(-h,0,T_),P(h,0,T_),P(h,DEEP,T_),P(-h,DEEP,T_)],[0,1,0],0x9b8a6d,8)
 box_('trim',f,-h+1.3,-.03,FLOOR+.95,1.7,.95,.05,0xa8452f);box_('trim',f,h-1.2,-.03,FLOOR,.85,1.95,.05,YELLOW)
 for(let a of [-h+.08,-h+2.3])for(let b of [.08,DEEP-.08])box_('trim',f,a,b,T_,.12,1.25,.12,YELLOW)
 for(let b of [.08,DEEP-.08])box_('trim',f,-h+1.19,b,T_+1.25,2.5,.12,.16,YELLOW);for(let a of [-h+.08,-h+2.3])box_('trim',f,a,DEEP/2,T_+1.25,.16,.12,DEEP,YELLOW)
 // steps up to its door from the sand
 for(let i=0;i<4;i++)box_('trim',f,h-1.2,-.17-.27*i,FLOOR*(1-i/4)-.06,1,.06,.29,YELLOW);for(let a of [h-1.7,h-.7])bar(P(a,-.05,FLOOR-.06),P(a,-1.15,-.05),.08,YELLOW)
 carry(f,h-1.2,-.02,h-1.2,-1.15,1,gnd(...f.at(0,0))+FLOOR,gnd(...f.at(h-1.2,-1.2)))}

// ---------------------------------------------------------------- where they stand
const HUTS=ROWS.flatMap(({first,number,huts,block:long},r)=>{
 let [x,z,deg]=LINES[r],u=Math.cos(deg*PI/180),v=Math.sin(deg*PI/180),n=number
 let place=(d,w,draw)=>{let front=[x+u*d-v*DEEP/2,z+v*d+u*DEEP/2],f=grid(...front,-u,-v);return {f,w,x:x+u*d,z:z+v*d,p:[[-w/2,0],[w/2,0],[w/2,DEEP],[-w/2,DEEP]].map(q=>f.at(...q)),draw}}
 return [...huts.map(([d,w],i)=>{let [walls,trim]=PAIRS[(first+i)%4],k=n;n+=w>3?2:1;let o=place(d,w,()=>hut(o.f,w,walls,trim,k));return Object.assign(o,{walls})}),
  ...long?[(()=>{let o=place(long,7.3,()=>block(o.f,7.3));return Object.assign(o,{walls:RED})})()]:[]]})
CITY.muizenbergHuts=HUTS
// nothing of the made-up beach in the way of the huts or their steps
for(let [kind,m] of [['shades',5],['rest',5],['loungers',11.5],['towers',5.5],['showers',4],['nets',12],['boards',5],['boats',5]])if(CITY.seafront[kind])
 CITY.seafront[kind]=CITY.seafront[kind].filter(([x,z])=>!HUTS.some(o=>hypot(o.x-x,o.z-z)<m))
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!==AREA)return
 for(let o of HUTS)if(Math.floor(o.x/500)===i&&Math.floor(o.z/500)===j){let b=[1,Math.round(o.w*DEEP),o.p,'',999,'local'];b.paint=b.wall=o.walls;b.draw=o.draw;data.B.push(b)}})
}
