'use strict' // keeps the names of the functions below out of the game's own
// Newlands Stadium from the street: the Railway Stand over Boundary Road with its leaning ribs, and the lift tower across the
// road with the bridge into the stand. What is where, and how high, was read off Street View (April 2010 and September 2026)
// and pictures from above, which were only looked at. Sponsors' names are left out, the gates keep their numbers.
// city/newlands-rugby.js comes first: it has the seats, the roofs and the tools, and calls what is made here.
{
const {Y,W,place,shop,wall,flat,end,bar,strut,windows}=CITY.rugby,{face,own,picture,up,down}=CITY.standKit
const TAN=0xcbb797,CREAM=0xe9e4d8,WHITE=0xefeee9,SILL=0xdcd6c6,CONCRETE=0xa7a49b,WOOD=0x6b3f2a,STEEL=0xcfd3cf,DARK=0x22282c,BRICK=0x8a4a3c,ROOF=0xd8cbb9,GREY=0x8b8982
const low=(R,t,d)=>gnd(...R.at(t,d))-Y // the ground there, over the field
// a window of steel, nx by ny panes. blind: how many have something behind them
const pane=(s,R,a,b,d,y0,y1,nx,ny,{out=R.out,col=0xd3d6d2,blind=.25,bar=.028}={})=>{let w=b-a,h=y1-y0;face(s,[place(R,a,d,y0),place(R,b,d,y0),place(R,b,d,y1),place(R,a,d,y1)],col,out,19,[nx,ny,bar,blind],[[0,0,w,h],[w,0,w,h],[w,h,w,h],[0,h,w,h]],[19,Math.abs(a*.37)%1,0,0])}

// ---------------------------------------------------------------- Boundary Road: 28 bays between ribs that lean out over the pavement
const FROM=-13,BAY=5.3,BAYS=28,TO=FROM+BAY*BAYS,line=k=>FROM+BAY*k
const STREET=34.6,PLANE=34.1,LEDGE=35.65 // the wall at the pavement, the windows above it half a metre further back, and the edge of the ledge
const under=t=>t<29.4?4.45:3.7-.0076*(t-29.4) // the underside of the ledge, which steps down once
// at the pavement, from the south: what, from, to, and the number of a gate
const DOORS=[['strip',-13,-7.9],['niche',-7.35,-4.5],['gate',-3.35,-2.65,7],['doors',-2.1,.1],['doors',6.3,8],['gate',8.45,9.1,8],['pub',9.8,13.5],['gate',15.85,16.5,9],['gate',17.85,18.5,10],['doors',19,20.9],
 ['hatch',22.4,23.4],['doors',27.2,29.1],['strip',29.7,34.1],['strip',35.3,36.5],['shutter',37.6,39.4],['doors',40.2,42],['doors',48.4,50.3],['strip',51.1,55.6],['gate',58.5,59.2,11],['strip',59.6,61],['doors',61.5,63.4],
 ['gate',65.7,66.4],['doors',67,68.7],['strip',69,70.1],['doors',71.9,73.6],['doors',80.4,82.3],['strip',82.7,87.2],['strip',87.8,92.6],['doors',93.1,95],['doors',101.6,103.6],['strip',104,108.4],['shutter',109.2,111.9],
 ['gate',112.3,112.95,14],['doors',114.5,116.3],['doors',122.9,124.9],['gate',126.05,126.75,15],['doors',127.5,129.8],['strip',130.4,135.1]]
function doorway(s,a,b){ // set back behind the wall: two leaves of brown boards with steel at the foot
 let back=STREET-.85,g=low(W,(a+b)/2,back),top=under(a)-g>3.1&&a<29?g+2.65:under(b),head=g+2.05,m=(a+b)/2
 for(let [t,o] of [[a,W.along],[b,W.less]])end(s,W,t,[[back,-4],[STREET,-4],[STREET,top],[back,top]],TAN,o)
 flat(s,W,a,b,back,STREET,g+.03,g+.03,0x7d6a60);flat(s,W,a,b,back,STREET,top,top,TAN,down)
 wall(s,W,a,b,back,head,top,TAN,W.out);wall(s,W,a,b,back,-4,g+.25,STEEL,W.out);wall(s,W,a,m-.012,back,g+.25,head,WOOD,W.out,21);wall(s,W,m+.012,b,back,g+.25,head,WOOD,W.out,21);wall(s,W,m-.012,m+.012,back-.01,g+.25,head,0x2a1a12,W.out)
 for(let [t,k] of [[a,1],[b,-1]])face(s,[place(W,t,STREET-.02,top),place(W,t+k*.5,STREET-.02,top),place(W,t,STREET-.02,top-.24)],TAN,W.out)
 return top}
function street(){
 let at=FROM
 const plain=(a,b)=>{let n=Math.ceil((b-a)/9);for(let k=0;k<n;k++){let p=a+(b-a)*k/n,q=a+(b-a)*(k+1)/n;face(shop(W,(p+q)/2,STREET),[place(W,p,STREET,-4),place(W,q,STREET,-4),place(W,q,STREET,under(q-1e-3)),place(W,p,STREET,under(p))],TAN,W.out)}}
 for(let [what,a,b] of [...DOORS,['end',TO+.7,0]]){ // the north end of the wall reaches the stair tower
  if(what==='strip')continue
  plain(at,a);if(what==='end')break
  let s=shop(W,a,STREET),g=low(W,(a+b)/2,STREET+.5),head=what==='gate'?g+1.98:g+1.27,back=STREET-.14;at=b
  const over=y=>face(s,[place(W,a,STREET,y),place(W,b,STREET,y),place(W,b,STREET,under(b)),place(W,a,STREET,under(a))],TAN,W.out),reveal=(d,y)=>{for(let [t,o] of [[a,W.along],[b,W.less]])end(s,W,t,[[d,-4],[STREET,-4],[STREET,y],[d,y]],TAN,o);flat(s,W,a,b,d,STREET,y,y,TAN,down)}
  if(what==='doors')over(doorway(s,a,b))
  else if(what==='gate'||what==='hatch'){over(head);reveal(back,head);wall(s,W,a,b,back,-4,head,what==='gate'?WOOD:0xdadbd6,W.out,what==='gate'?21:8)}
  else if(what==='niche'){ // open to the pavement, with a barred window at the back
   let d=STREET-1.3,top=under(a);reveal(d,top);wall(s,W,a,b,d,-4,top,TAN,W.out);flat(s,W,a,b,d,STREET,g+.03,g+.03,0x7d6a60);pane(s,W,a+.35,a+2.95,d+.03,g+1.08,g+2.48,12,5,{col:0x6e4334,bar:.02})}
  else if(what==='shutter'){let top=g+2.55,step=b-a>2?.3:0;over(top);reveal(back-.3,top);wall(s,W,a,b,back-.3,-4,top,0xcfcab8,W.out);wall(s,W,a+.32,b-.38,back-.27,g+step,top-.3,0xc9c4b2,W.out,6);if(step){bar(s,W,a-.05,b+.05,back-.3,STREET+.32,-4,g+.15,BRICK);bar(s,W,a,b,back-.3,STREET+.02,g+.15,g+.3,BRICK)}}
  else if(what==='pub'){ // a shop front of dark timber, its board without a name
   let top=g+2.45,d=STREET-.55;over(top);reveal(d,top);wall(s,W,a,b,d,-4,top,0xcdbf9f,W.out);flat(s,W,a,b,d,STREET,g+.12,g+.12,0xc7bfae);wall(s,W,a,b,STREET,-4,g+.12,0xc7bfae,W.out)
   let m=(a+b)/2;wall(s,W,m-.85,m+.85,d+.03,g+.12,g+1.15,0x5a3a28,W.out,21);pane(s,W,m-.85,m+.85,d+.03,g+1.15,g+2.2,6,3,{col:0x5a3a28})
   for(let t of [a-.12,b-.32])bar(s,W,t,t+.44,STREET,STREET+.12,g,g+2.55,0x4a2f22)
   for(let t of [a-.02,b-.22])for(let [y0,y1] of [[g+.2,g+.95],[g+1.05,g+2.1]])wall(s,W,t,t+.24,STREET+.14,y0,y1,0x2d4470,W.out)
   bar(s,W,a-.15,b+.15,STREET,STREET+.22,g+2.42,g+3.05,0x1c2a4a);wall(s,W,a-.05,b+.05,STREET+.235,g+2.5,g+2.97,0x243a66,W.out)}}
 // the ledge, and the strips of small windows right below it
 for(let [a,b] of [[FROM-.4,29.4],[29.4,65],[65,100],[100,TO+.4]]){
  let s=shop(W,(a+b)/2,STREET),p=under(a),q=under(b-1e-3),h=.32,Q=(t,d,y)=>place(W,t,d,y)
  face(s,[Q(a,LEDGE,p),Q(b,LEDGE,q),Q(b,LEDGE,q+h),Q(a,LEDGE,p+h)],WHITE,W.out);face(s,[Q(a,PLANE,p+h),Q(b,PLANE,q+h),Q(b,LEDGE,q+h),Q(a,LEDGE,p+h)],SILL,up);face(s,[Q(a,STREET,p),Q(b,STREET,q),Q(b,LEDGE,q),Q(a,LEDGE,p)],0xd9cdb9,down)
  for(let [t,y,o] of [[a,p,W.less],[b,q,W.along]])end(s,W,t,[[STREET,y],[LEDGE,y],[LEDGE,y+h],[PLANE,y+h]],WHITE,o)}
 for(let [what,a,b] of DOORS)if(what==='strip'){let s=shop(W,a,STREET),y=under(b);bar(s,W,a-.08,b+.08,STREET,STREET+.05,y-.78,y-.7,TAN);pane(s,W,a,b,STREET+.03,y-.7,y-.13,Math.round((b-a)/.42),1,{col:0xc9c3b2,blind:.5,bar:.03})}}
function front(){
 // from the ledge up. [d, y] of the lower and the upper edge of each strip, its colour, and how it is turned
 const STRIPS=[[[PLANE,0],[PLANE,8.15],CREAM],[[PLANE,8.15],[34.3,8.15],SILL,down],[[34.3,8.15],[34.3,10.9],CREAM],[[34.3,10.9],[34,10.9],SILL,up],[[34,11.5],[34.35,11.5],SILL,down],[[34.35,11.5],[34.35,13.53],CREAM],[[34.35,13.53],[34,13.53],SILL,up],
  [[34,14.25],[34.6,14.25],SILL,down],[[34.6,14.25],[34.6,14.8],CREAM],[[34.6,14.8],[35.1,15.5],SILL,down],[[35.1,15.5],[35.1,16.66],CREAM],[[35.1,16.66],[34.9,16.66],SILL,up],[[34.9,16.66],[34.9,17.2],CREAM],[[34.9,19],[34.9,19.3],CREAM],[[34.9,19.3],[35.15,19.3],SILL,down],[[35.15,19.3],[35.7,20.7],CREAM],[[35.7,20.7],[35.1,20.7],SILL,up],[[35.1,20.7],[35.1,21.4],DARK],
  [[35.1,21.4],[38.7,21.4],0xd9d2c0,down],[[38.7,29],[40.1,29.15],0xcfc8b6,down],[[40.1,29.15],[40.1,29.45],WHITE]]
 for(let k=0;k<BAYS;k+=7){let a=line(k),b=line(k+7),s=shop(W,(a+b)/2,36)
  for(let [[d0,y0],[d1,y1],col,o] of STRIPS)flat(s,W,a,b,d0,d1,y0||under(b)+.3,y1,col,o||W.out)
  for(let [y0,y1] of [[10.9,11.5],[13.53,14.25]])pane(s,W,a,b,34,y0,y1,70,1,{blind:.1,bar:.03,col:0xb9b7ac})
  windows(s,W,a,b,38.7,21.4,29,WHITE,[1.325,.42,1.35,2.25],3.8,W.out,.2)}
 for(let k=0;k<=BAYS;k++){ // a slim pier on the ledge, and on it the rib
  let t=Math.min(TO-.24,Math.max(FROM+.24,line(k))),a=t-.23,b=t+.23,s=shop(W,t,36),y=under(t)+.3,q=[[PLANE,7.7],[35,7.9],[36.6,19],[36.8,21.4],[PLANE,21.4]]
  for(let [p,o] of [[a-.02,W.less],[b+.02,W.along]])end(s,W,p,[[PLANE,y],[34.5,y],[34.5,7.8],[PLANE,7.8]],CREAM,o);wall(s,W,a-.02,b+.02,34.5,y,7.8,CREAM,W.out)
  for(let [p,o] of [[a,W.less],[b,W.along]])end(s,W,p,q,CREAM,o)
  flat(s,W,a,b,q[0][0],q[1][0],q[0][1],q[1][1],SILL,down);flat(s,W,a,b,q[1][0],q[2][0],q[1][1],q[2][1],CREAM,W.out);flat(s,W,a,b,q[2][0],q[3][0],q[2][1],q[3][1],CREAM,W.out)
  if(k%3===1&&k<BAYS)strut(s,W,[t+.4,35.4,y],[t+.4,38.5,21.4],.07,0x8f9391)}
 for(let k=0;k<BAYS;k++){ // the big windows over the ledge: six panes by three, but for a few bays
  let a=line(k)+.31,b=line(k+1)-.31,s=shop(W,a,36),grid=(p,q)=>pane(s,W,p,q,PLANE+.04,5.55,7.95,Math.round((q-p)/.78),3);bar(s,W,a,b,PLANE,PLANE+.1,5.47,5.55,SILL)
  if(k===0)pane(s,W,a,b,PLANE+.04,7.2,7.95,10,1);else if(k===19)grid(b-3.12,b);else if(k===22)grid(a,a+3.12);else if(k===27)grid(a,a+3.5)
  else if(k===26){grid(b-1.56,b);wall(s,W,a,b-1.6,PLANE+.04,5.55,7.95,0x8d8a7e,W.out,6)}else if(k!==14)grid(a,b)
  pane(s,W,a,b,34.95,17.2,19,8,2)}}
CITY.rugby.outside={street,front,under,line,BAYS,FROM,TO,STREET,PLANE,LEDGE,low,pane}
}
