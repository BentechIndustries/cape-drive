'use strict'
// Darling Street from Adderley Street past the City Hall to Buitenkant Street, read by eye off street pictures and pictures
// from above, which were only looked at. Shop names are plain lettering. Places are [s, d]: metres from Adderley Street, and
// metres to the right of the line that the map has for the street, so the Grand Parade is below zero and the City Hall above.
// city/road-kit.js lays the four lanes, city/bowl-fronts.js dresses the buildings. Mutual Heights and the City Hall are
// landmarks of their own, and the Parade behind the row of posts is in city/parade.js.
{
const {old,late,plain,WHITE,IRON,PLANE,survey,on,all,uprights,deck}=CITY.fronts
const DARK=0x3d4850,BRICK=2,SLABS=1
// a round-arched window or door on a wall: middle, foot, width, height up to where the arch starts, what is drawn in it, how far out
const arched=(put,a,y,w,h,col=DARK,o=.04)=>{put(a,.01,y,h,w,o,col,13,false);for(let i=0,n=5;i<n;i++)put(a,.01,y+h+i*w/2/n,w/2/n+.01,w*Math.sqrt(1-((i+.5)/n)**2),o,col)}
// a window of many panes: middle, foot, width, height, panes across and up, how far out it stands, frame and glass
const panes=(put,a,y,w,h,n,k,o,col,glass=0x39434a)=>{put(a,o,y,h,w,.04,glass);for(let i=0;i<=n;i++)put(a+(i/n-.5)*(w-.1),o,y,h,.1,.09,col,13,false);for(let i=0;i<=k;i++)put(a,o,y+i*(h-.1)/k,.1,w,.09,col)}
const rail=(put,a,o,y,w,col=IRON,kind='bars')=>{put.sheet(a,o,y,.95,w,col,kind);for(let k of [-1,1])put.sheet(a+k*w/2,o/2,y,.95,o,col,kind,k)}
// plaster over the wall's own windows, which other sides of the house keep, and everything after it on top of that
const skin=(col,y0,y1,f)=>(e,m,put)=>{let D=.16,on=k=>(a,o,...q)=>k(a,o+D,...q);put(0,.01,y0,y1-y0,e.l,D,col,8);f(e,m,Object.assign(on(put),{sheet:on(put.sheet),post:on(put.post),solid:on(put.solid),ground:(a,o)=>put.ground(a,o+D)}))}
// a stone hood over a window: a slab, and a lower one under each end
const hood=(put,a,y,w,col,o=.4)=>{put(a,.01,y,.22,w,o,col);put(a,.01,y+.22,.2,w*.6,o*.7,col);for(let k of [-1,1])put(a+k*(w/2-.15),.01,y-.35,.35,.2,o*.6,col)}

// the long side of the old Standard Bank: cut stone with round arches, a columned door, balconies under the top cornice
const CREAM=0xd9c697,TAUPE=0xa89a80
const bank=on(30,skin(CREAM,-1,11,(e,m,put)=>{
 let l=e.l-1,n=Math.round(l/4.7),w=l/n,door=n>>1
 for(let i=0;i<12;i++)put(0,.01,-.9+i*.55,.49,l,.16,i<3?0x8f8a80:0xc9b88c,8);put(0,.01,5.7,.55,l+.4,.55,TAUPE);put(0,.01,10.3,.35,l,.3,TAUPE);put(0,.01,10.65,1,l+.6,1.05,CREAM);put(0,.01,18.6,.3,l,.25,TAUPE);put(0,.01,22.7,.9,l+.6,1.2,CREAM)
 for(let i=0;i<=n;i++){let a=(i/n-.5)*(l-1);put(a,.01,6.3,4.1,.7,.3,0xd0bf92,8);put(a,.01,11.7,6.9,.55,.22,0xd0bf92,8)}
 for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*(l-.6)
  if(i===door){put(a,.01,-.5,6.4,4.6,.5,CREAM,8);for(let k of [-1,1])for(let q of [1.45,1.95])put.post(a+k*q,.75,5.2,.2,CREAM);put(a,.01,5.1,.7,5,1,CREAM);arched(put,a,-.1,2.4,3.3,0x5e2f24,.54);put(a,.56,3.2,.14,2.4,.05,CREAM);put(a,.56,-.1,3.2,.07,.05,0x2f1812)}
  else{arched(put,a,1.2,2.2,2.3,0xb7a98b,.2);arched(put,a,1.35,1.8,2.2,DARK,.23);put(a,.2,4.55,.7,.45,.14,CREAM)}
  put(a,.01,6.9,2.6,1.9,.05,DARK);hood(put,a,9.6,2.7,CREAM,.45);put(a,.02,8.2,.08,1.9,.06,0xd9d2c0);put(a,.02,6.9,2.6,.08,.06,0xd9d2c0)
  if(i%2){put(a,.01,11.6,.2,3,.95,CREAM);rail(put,a,.9,11.8,2.9,0xd8caa4,'balusters')}}}))

// the podium of Cartwright's Corner: a concrete deck over the pavement on brown piers, and white slats behind ribs above it
const podium=on(14,(e,m,put)=>{
 let l=e.l;put(0,.01,4.5,.55,l,2.15,0xb9b4a8,8);put(0,2.1,4.3,1,l,.14,0xa9a498,8)
 for(let i=0;i<5;i++){let a=(i/4-.5)*(l-.5);put(a,1.6,-1,5.5,.42,.5,0x6d5142,8);put.solid(a,1.85,.22)}
 put(0,.01,6,8.6,l-.4,.1,0x7a766e,8);for(let i=0;i<26;i++)put(0,.12,6.3+i*.31,.17,l-1,.09,0xe3e1da);for(let i=0;i<=8;i++)put((i/8-.5)*(l-.5),.01,5.6,9.6,.42,.42,0x9a958a,8)
 for(let [a,w,c] of [[l*.22,5.4,0xf2cf2a],[-l*.24,3.4,0xc62f28]])put(a,2.25,5.4,.9,w,.08,c)})

// the old General Post Office. Its middle has six giant windows between pilasters, and the tall part stands back behind them
const STONE=0xbfb7a3,GRANITE=0x8c5a50,RED=0x8a4a38
const gpo=(floors,more)=>({...plain,look:'deco',floors,high:4.1,wall:STONE,trim:0xcfc8b6,bay:3.4,frac:.32,kind:4,sill:1,head:3,top:1.2,shops:false,more})
const giants=on(20,(e,m,put)=>{
 let n=6,l=e.l,w=l/n;put(0,.01,4,20.9,l,.1,STONE,8);put(0,.01,-1.5,4,l,.35,GRANITE);put(0,.01,2.5,.3,l,.5,0x9c6a5e)
 for(let i=0;i<=n;i++){let a=(i/n-.5)*(l-1.5);put(a,.01,2.8,15.7,1.35,.7,0xcdc5b1,8);for(let k of [-.42,0,.42])put(a+k,.7,3.6,14,.2,.1,0xd3ccba,13,false);put(a,.01,18.5,.6,1.7,.9,0xd3ccba)}
 for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*(l-1.5);panes(put,a,5,3.7,11.6,4,9,.12,RED);put(a,.1,-.6,3,2.2,.32,i%3===1?0x4a2a22:DARK);put(a,.11,17,1.7,1.5,.3,0xd3ccba);put(a,.11,16.7,.35,2.3,.42,0xcdc5b1);panes(put,a,20.3,3.6,2,3,2,.12,RED)}
 put(0,.01,19.1,.6,l,.8,0xcfc8b6);put(0,.01,23.1,.9,l,1,0xcfc8b6)
 // traders on the pavement, each under a cloth on four thin poles
 for(let i=0;i<5;i++){let a=(i-2)*6.2+1.2,g=put.ground(a,1.1),c=[0x2f5f9a,0xb5402f,0x3f7f52,0xc9912f,0x5b4a86][i];for(let x of [-1.2,1.2])for(let o of [.55,1.75])put(a+x,o,g,2.3,.05,.05,0x55595c,13,false);put(a,.4,g+2.3,.07,2.8,1.6,c);put(a,.6,g,.75,2.2,.9,0x6b5a48);for(let k=0;k<5;k++)put(a+(k-2)*.42,.7+(k%2)*.3,g+.75,.16+.08*(k%3),.34,.32,[0xd23b4a,0xe8b02c,0x5d8a3a,0xe2662c,0xf1ece2][(k+i)%5]);for(let x of [-.8,0,.8])put.solid(a+x,1.05,.45)}})
const ribs=on(20,skin(STONE,24.4,46,(e,m,put)=>{
 let n=10,l=e.l;for(let i=0;i<=n;i++)put((i/n-.5)*(l-1.1),.01,24.4,19,1,.6,0xcdc5b1,8)
 for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*(l-1.1);arched(put,a,25.2,1.75,16,0x39434a,.14);for(let k=1;k<6;k++)put(a,.12,25.2+k*2.7,.7,1.75,.12,0x9d978a);for(let k of [-.3,.3])put(a+k,.12,25.2,16,.08,.1,RED,13,false);put(a,.1,44,.9,.8,.05,DARK)}
 put(0,.01,43.2,.5,l,.8,0xcfc8b6);put(0,.01,45.6,.5,l,.5,0xcfc8b6)}))
const wing=on(7,(e,m,put)=>{
 if(e.l>14)return;put(0,.01,-1.5,4,e.l,.35,GRANITE);put(0,.01,2.5,.3,e.l,.5,0x9c6a5e);for(let k of [-1,1])put(k*(e.l/2-.7),.01,2.8,41,1.2,.35,0xcdc5b1,8)
 put(0,.01,-.6,9.4,5.2,.6,GRANITE);panes(put,0,-.2,3.2,6.2,4,5,.62,RED,0x4a2a24);put(0,.01,8.8,.5,5.8,.9,0x9c6a5e);panes(put,0,9.8,3.6,3,3,2,.1,RED);for(let y of [19.1,23.1,43.2])put(0,.01,y,.6,e.l,.7,0xcfc8b6)})

const HOUSE={...old,look:'manor',floors:2,high:3.4,wall:0x9aa3b8,trim:WHITE,bay:2.6,frac:.36,sill:.8,head:2.7,top:0,shops:false}
// peach plaster with dark red frames: the drill hall that is the library now
const PEACH=0xdf9f66,WINE=0x6e2a26,hall={...old,look:'flats',floors:2,high:4.4,wall:PEACH,trim:WINE,kind:4,bay:4,frac:.3,sill:1,head:3.2,top:.5,shops:false}
const big=(put,a,y,w,h)=>{arched(put,a,y-.25,w+.6,h+.25,WHITE,.08);arched(put,a,y,w,h,0x33383c,.12);for(let k of [-1,-.33,.33,1])put(a+k*(w/2-.06),.12,y,h+.3,.12,.06,WINE,13,false);for(let k=0;k<4;k++)put(a,.12,y+k*h/3,.12,w,.06,WINE)}
const low=(put,a,y,w,h)=>{put(a,.01,y-.2,h+.5,w+.5,.08,WHITE);put(a,.01,y,h,w,.12,0x33383c);for(let k of [-1,0,1])put(a+k*(w/2-.06),.12,y,h,.12,.06,WINE,13,false);for(let k of [0,.6,1])put(a,.12,y+k*(h-.1),.12,w,.06,WINE)}
const pipe=(put,a,h)=>put(a,.01,0,h,.12,.14,0x6b3a2a,13,false)

const DARLING=[
 // the side of the station: the post office, then a house with a turret and two eating places before the Parade opens up
 [95,-11,{even:1,cut:[[60,77.5,gpo(11,wing)],[77.5,112.5,{...gpo(6,giants),back:[5,gpo(11,ribs)]}],[112.5,130,{...gpo(11,wing),corner:'Lower Plein Street'}]]}],
 [172,-12.5,{even:1,cut:[
  [150,168,{...HOUSE,flat:false,roof:0xc9cac8,iron:1,crown:[[.6,3.2,2.2,'point']],stoep:deck(WHITE,{column:'square',rail:'lace',floors:1,gap:2.6,deep:2.2}),dome:[.1,1.7,2.6,0x9aa3b8,0xb9bcbc],signs:[[165,3,3,.6,'Corner Cafe',[2.2,2.3],0x2b2d30]]}],
  [168,175,{...old,look:'flats',floors:2,high:3.3,wall:0x232427,trim:0xb5302a,bay:3,frac:.4,kind:4,sill:.9,head:2.4,top:.1,board:0x232427,shops:['Tik Tok Bar'],crown:[[.5,6.4,2.6,'point']],awnings:[[.5,5,3.2,1.5,0xb5302a]]}],
  [175,196,{...old,look:'flats',floors:2,high:3.4,wall:0x9aa3b8,trim:WHITE,bay:2.2,frac:.36,kind:4,sill:1,head:2.1,top:.8,board:0xb5302a,slab:0xf0efea,cover:1,shops:['Take Aways','Superette','Fast Food'],belt:[[6.6,7.1,.25,WHITE]],more:uprights(4,.4,.3,-1,3.3,0x8f2a26)}]]}],
 // across the street: the cream office of 1905 with its loggia. Its podium and tower next door belong to Adderley Street
 [37,10.2,{...old,look:'manor',corner:'Parliament Street',floors:7,high:4.2,wall:0xd6c69c,trim:0xe4d8b6,bay:3.7,frac:.36,sill:.8,head:3.1,top:.9,shops:false,belt:[[-1.5,1.1,.3,0x8d867a,25],[4.9,5.4,.4,0xe4d8b6],[24.6,25.1,.5,0xe4d8b6],[29.2,30,1,0xe4d8b6]],
  more:on(16,(e,m,put)=>{let l=e.l,n=6,w=l/n
   for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*l
    if(i===n-1){put(a,.01,-.6,6.4,3.8,.55,0xd6c9a8,8);arched(put,a,-.4,2.5,3.1,0x2a2c2f,.6);put.sheet(a,.66,-.4,3.2,2.4,IRON,'bars');for(let k=0;k<4;k++)put(a,.01,5.8+k*.3,.31,3.6*Math.sqrt(1-(k/4.3)**2),.75-.1*k,0xe4d8b6)}
    else{put(a,.3,.1,.75,1.7,.05,DARK);arched(put,a,1.5,2.1,2.1,DARK,.06);hood(put,a,4.45,2.9,0xe4d8b6,.35)}
    for(let k=1;k<6;k++){hood(put,a,4.2*k+3.25,2.2,0xe4d8b6,.32);put(a,.01,4.2*k+.5,.22,2,.35,0xe4d8b6)}
    put(a,.01,25.3,3.8,w-.5,.06,0x4a453d);for(let k of [-1,1]){put(a+k*(w/2-.3),.01,25.2,4,.42,.45,0xe4d8b6)}rail(put,a,.35,25.2,w-.9,0xd6c69c,'balusters')}
   for(let k of [-.5,-.17,.17,.5])put(k*(l-.6),.02,5.4,19.2,.13,.13,0x6b4a3a,13,false)})}],
 // past Mutual Heights: a thin ornate house in terracotta, and the white Art Deco block on the corner of Plein Street
 [99,10.4,{...old,look:'manor',floors:7,high:3.8,wall:0xa8583f,trim:0xc98a6a,kind:0,top:1.2,board:0x26241f,shops:['Eastern Food Bazaar'],crown:[[.5,4,1.8,'round']],belt:[[8.6,9,.45,0xc07a5c],[25.6,26.3,.7,0xc07a5c]],
  more:on(4,(e,m,put)=>{let l=e.l;arched(put,0,4.6,l*.62,2,0x2f2a28,.08);for(let k of [-1,1])put(k*(l/2-.35),.01,3.9,22,.6,.35,0xb8674b,8)
   for(let f=2;f<7;f++)for(let i=-1;i<2;i++){let a=i*l*.25,y=f*3.8+1.5;put(a,.01,y,f===6?1.7:2.1,1.05,.06,DARK);put(a,.01,y+2.15,.2,1.3,.2,0xc98a6a);for(let k of [-.66,.66])put(a+k,.01,y-.1,2.3,.16,.2,0xc98a6a,13,false)}
   put(0,.01,3.1,.55,l-.2,1.7,0x1d1c1b);put(0,1.7,3.1,.9,l-.6,.12,0x1d1c1b)})}],
 [113,10.4,{...plain,look:'deco',corner:'Plein Street',floors:10,high:3.45,wall:0xeeece6,trim:0xf6f5f1,kind:3,bay:3,frac:.7,sill:.9,head:2.7,top:1.4,board:0x1f3d33,shops:['Pharmacy','Fashion Fusion','Portuguese Fast Food'],
  crown:[[.5,9,2.6,'step']],more:on(16,(e,m,put)=>{let n=7,l=e.l
   for(let i=0;i<=n;i++)put((i/n-.5)*(l-1),.01,4.6,i%3?31:33,.95,.42,0xf4f3ee,8);for(let i=0;i<n;i++)for(let k=1;k<10;k++)put(((i+.5)/n-.5)*(l-1),.01,k*3.45+2.85,1.25,l/n-1,.16,0x8d9bab)
   for(let i of [1,n-1])for(let q of [-.22,.22])put((i/n-.5)*(l-1)+q,.44,14,20,.16,.06,0xb23a2e);for(let i=1;i<n;i++)put((i/n-.5)*(l-1),.42,34.2,.9,.55,.08,0xb23a2e)
   put(0,.01,3.75,.65,l-.1,2.35,0x9b9d9f);rail(put,0,2.2,4.4,l-.2,0x9b9d9f)})}],
 // from Plein Street: Ackermans with its fluted corner, the stairs beside it, the bookmaker, and the corner with the onion dome
 [158,9.9,{even:1,cut:[
  [130,146.5,{...plain,look:'deco',corner:'Plein Street',floors:5,high:3.7,wall:0xdccb95,trim:0xe9dfb8,kind:4,bay:3,frac:.6,sill:.9,head:2.8,top:1.4,board:0xf0efea,slab:0x8f9294,cover:1,shops:['Ackermans'],
   more:on(4,(e,m,put)=>{let n=7;for(let i=0;i<=n;i++){let a=(i/n-.5)*(e.l-.4);put(a,.01,15,4.6+(i%2?.5:1.1),.34,.3,0xe9dfb8);put(a,.01,4.2,10.8,.16,.14,0xe9dfb8)}})}],
  [146.5,171.5,{...plain,floors:4,high:3.9,wall:0xdccb95,trim:0x8f8d86,kind:4,bay:4.1,frac:.62,sill:1,head:3,top:1.1,board:0x1d1e20,slab:0x8f9294,cover:1,shops:['Ackermans','Oriental Emporium','|clothes'],signs:[[159,5,8,1.1,'Ackermans',.2,0xf3f2ee]],belt:[[15.4,15.8,.25,0xe9dfb8]]}],
  [171.5,184,{...plain,floors:4,high:3.9,wall:0xd8c791,kind:0,top:1.5,board:0x1d1e20,slab:0x8f9294,cover:1,shops:['|clothes'],more:on(3,(e,m,put)=>{for(let k=1;k<4;k++)put(0,.01,k*3.9+1,1.4,.9,.05,DARK)})}]]}],
 [186,9.9,{...late,floors:3,high:4.1,wall:0xc3c5c7,trim:0xd9dadb,kind:0,top:1.2,board:0xd9569a,shops:['Phone Fix','Cosmetics'],signs:[[186.5,8.7,9,.8,'World Sports Betting',.66,0xe5732b]],
  more:on(9,(e,m,put)=>{let l=e.l;for(let y of [4.2,8.3])put(0,.01,y,.45,l-1,.55,0xe5732b);for(let k of [-1,1])put(k*(l/2-.7),.01,4.2,4.5,.45,.55,0xe5732b);panes(put,0,4.9,l-2,3.2,6,1,.06,0x2b2d30)
   for(let i=0;i<30;i++)put((i/29-.5)*(l-.4),.01,9.1,4.2,.12,.12,0xaeb1b4,13,false);for(let i=0;i<4;i++)put(((i+.5)/4-.5)*l,.05,10.2,1.3,1.5,.12,DARK)})}],
 [198,9.8,{...old,look:'manor',corner:'Corporation Street',floors:4,high:3.8,wall:0xdccda4,trim:0x7a4a34,bay:2.7,frac:.4,sill:.7,head:2.9,top:1,board:0xb3231f,shops:['KFC'],dome:[.2,1.6,2.6,0xdccda4,0x26282b],crown:[[.66,3.2,1.9,'point']],belt:[[4.1,4.5,.35,0xf0e8d2],[14.6,15.2,.55,0xf0e8d2]],
  more:on(5,(e,m,put)=>{for(let i=0;i<9;i++)put(0,.01,4.8+i*.38,.31,e.l-.1,.07,0xdccfae,8);for(let k of [-.25,.25]){arched(put,k*e.l,8.2,2,3.4,0xf0e8d2,.35);panes(put,k*e.l,8.4,1.6,3,2,3,.37,0x7a4a34)}})}],
 // past the City Hall: the library in its gabled drill hall
 [360,12.6,{even:1,cut:[
  [310,336,{...hall,corner:'Parade Street',crown:[[.5,9,1.7,'round']],belt:[[8.7,9.1,.3,0xeebb8c]],more:on(8,skin(PEACH,-1,8.75,(e,m,put)=>{for(let k of [-1,1]){low(put,k*e.l*.24,.9,2.4,2.1);big(put,k*e.l*.24,4.9,2.4,2)}pipe(put,e.l/2-.5,8.6)}))}],
  [336,343,{...hall,floors:1,high:4.2,top:0,more:on(4,skin(PEACH,-1,4.2,(e,m,put)=>{put(0,.02,0,2.9,1.9,.12,WINE);put(0,.01,2.9,.25,2.4,.3,WHITE);put(0,-.4,4.2,.25,e.l,1.2,0x9a4330)})),back:[4,{...hall}]}],
  [343,354,{...hall,signs:[[348.5,4,8,.6,'Central Library',.26,0xeebb8c]],crown:[[.5,9.6,2.6,'round']],more:on(7,skin(PEACH,-1,8.75,(e,m,put)=>{low(put,0,.8,3.6,2.2);big(put,0,4.7,3.6,2);pipe(put,e.l/2-.4,8.6)}))}],
  [354,376,{...hall,crown:[[.25,10.2,4,'point'],[.75,10.2,4,'point']],more:on(14,skin(PEACH,-1,8.75,(e,m,put)=>{for(let k of [-1,1]){low(put,k*e.l/4,.8,4.6,2.3);big(put,k*e.l/4,4.7,4.6,2.1);put(k*e.l/4,.02,10.2,.9,.9,.06,WINE)}for(let a of [-e.l/2+.3,0,e.l/2-.3]){put(a,.01,0,9.2,.7,.3,PEACH,8);pipe(put,a+.5,8.8)}}))}],
  [376,410,{...hall,corner:'Buitenkant Street',floors:1,high:5.4,top:.9,belt:[[-1.5,.7,.14,0xb98a64],[5.3,5.6,.3,0xeebb8c]],more:on(12,skin(PEACH,-1,5.35,(e,m,put)=>{let n=6;for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*e.l;if(i===3){put(a,.02,-.1,2.9,1.8,.14,WINE);hood(put,a,3.3,2.9,0xd9cbb4,.7)}else big(put,a,1.2,2.2,1.8);if(i)pipe(put,(i/n-.5)*e.l,5.2)}}))}]]}],
 // and from Buitenkant Street: the thick white walls of the old granary, and the new church with its wide flat roof
 [450,11.3,{even:1,cut:[
  [415,457,{...old,look:'flats',corner:'Buitenkant Street',floors:2,high:4.4,wall:0xf0eee7,trim:0x6b5a4a,kind:4,bay:4.2,frac:.3,sill:1,head:2.7,top:.9,shops:false,belt:[[-1.5,.8,.12,0xc9c5ba]],crown:[[.5,8,1.6,'step'],[.06,3,1.1,'step'],[.94,3,1.1,'step']],
   more:on(14,skin(0xf0eee7,-1,9,(e,m,put)=>{let n=8;for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*e.l;if(i===3){put(a,.02,-.2,2.8,2,.1,0x4a3326)}else{put(a,.01,1.3,1.4,1.15,.05,DARK);put.sheet(a,.1,1.3,1.4,1.15,IRON,'bars')}arched(put,a,5.4,1.05,1,DARK,.05);put(a,.01,5.2,.18,1.5,.18,0xd9d5ca)}for(let k of [-1,1])put(k*(e.l/2-.6),.01,-1.5,10.4,1.1,.4,0xe6e3da,8)}))}],
  [457,540,{...late,floors:2,high:4.8,wall:0xb9b2a4,trim:0x6e6a62,kind:3,bay:5,frac:.7,sill:1,head:3.8,top:.2,shops:false,signs:[[471,7.6,13,.8,'Universal Church',.35,0xb9b2a4]],
   more:on(14,skin(0xb9b2a4,-1,9.6,(e,m,put)=>{let l=e.l,n=8;put(0,-5,9.6,.6,l+1.5,8.2,0x8f8e8a);put(0,3.1,9.5,.8,l+1.5,.15,0xa5a39d);for(let i=0;i<=n;i++)put((i/n-.5)*(l-.3),.01,-1,10.4,.1,.05,0x9a9385,13,false)
    put(0,.01,-.2,6.2,9,.12,0x2e3a40);for(let i=0;i<=5;i++)put((i/5-.5)*8.9,.13,-.2,6.2,.12,.08,0x9b9d9c);put(0,.13,2.8,.2,9,.1,0x9b9d9c);for(let k of [-1,1]){put(k*(l/2-1.2),2.3,-1,10.6,.7,.7,0xa8a193,8);put.solid(k*(l/2-1.2),2.65,.45)}for(let i=0;i<3;i++)put(0,.01,-.2-i*.17,.17,10+i*.5,.5+i*.4,0xb0aca2)}))}]]}]
]
const ST=survey({name:'Darling Street',nth:1,from:1,to:481,front:6,outward:70,within:5,rows:DARLING.map(([s,d,front])=>[s,Math.sign(d),front,Math.abs(d)])})
if(ST){
 Object.assign(ST,{kerbs:[[1,5.6,5.6],[7,7.7,7.6],[58,7.9,7.7],[136,8.4,7.8],[202,9,8.2],[312,9.2,8.8],[414,8.7,9.2],[476,5.2,5.2]],
  lanes:[[0,10,0],[14,15.3,0],[136,16.2,-.3],[206,17.2,-.4],[312,18,-.2],[414,17.9,.25],[470,10,0]],
  walks:[[-1,1,50,11,BRICK],[-1,50,124,11.2,SLABS],[-1,124,200,12.8,SLABS],[-1,200,396,13.6,BRICK],[-1,396,481,14,BRICK],[1,1,50,10.6,BRICK],[1,50,205,10.7,SLABS],[1,205,312,13,SLABS],[1,312,410,14,SLABS],[1,410,481,12.6,SLABS]],
  // the pavement in front of the shops across Adderley Street, which the map leaves out
  isles:[[-39,-36.8,-19.5,1.2,BRICK]],
  bays:[[-1,4,30,.9],[-1,79,115,.9],[-1,154,194,.85],[-1,218,310,.85],[-1,325,392,.85],[1,33,45,.9],[1,74,98,.9],[1,156,194,.9],[1,250,300,.85],[1,326,385,.85]],
  paint:[...[[4,47,0],[68.6,121,0],[153.6,197,-.4],[217.6,394,-.2],[430.6,474,.2]].flatMap(([a,b,m])=>[['line',a,b,m],['dashes',a,b,m-3.05],['dashes',a,b,m+3.05]]),
   ...[[47,-1],[121.5,-1],[197.5,-1],[394,-1],[68,1],[153,1],[217,1],[430,1]].map(([s,k])=>['stop',s,0,k<0?-7.6:.3,k<0?-.3:7.5]),
   ...[48.6,51.4,63.6,66.4,122.8,125.6,147.8,151,199,202,213,215.5,397,400,423,427].map(s=>['across',s,0,-7.6,7.5]),
   ['hatch',67,78,-7.7,-5.8,0],['hatch',116,120,-7.7,-5.8,0],['hatch',69,73.5,5.6,7.5,0]]})
 CITY.road(ST);CITY.fronts.name(ST.rows)
 Object.assign(CITY.signColours??={},{'Corner Cafe':['#2b2d30','#f0efea'],'Tik Tok Bar':['#232427','#e8483e'],'Eastern Food Bazaar':['#26241f','#e9c46a'],'Fashion Fusion':['#232427','#f0efea'],'Portuguese Fast Food':['#b5302a','#ffffff'],'Ackermans':['#f3f2ee','#2f7a45'],
  'Oriental Emporium':['#1d1e20','#e8c14a'],'Cosmetics':['#d9569a','#ffffff'],'World Sports Betting':['#e5732b','#ffffff'],'KFC':['#b3231f','#ffffff'],'Central Library':['#eebb8c','#4a2420'],'Universal Church':['#b9b2a4','#f7f6f2']})
 // palms along the Parade, fan palms before the City Hall, the library and the church, plane trees by Cartwright's Corner: [s, d, kind, height, width]
 const trees=()=>[...[216,227.5,239,250.5,262,273.5,285,296.5,318,330,342,354,366,378,390].map(s=>[s,-15.4,1,9.5+hash(s,2)*3.5,5]),...[228,242,274,288,318,324.5,336.5,343.5,350.5,357.5,370,377,388].map(s=>[s,10.4,1,7+hash(s,5)*2.5,3.4]),
  ...[436,445,454,463,472].map(s=>[s,-10.2,1,7+hash(s,7)*3,3.6]),...[460,469,478].map(s=>[s,10.4,1,8+hash(s,9)*2,3.4]),...[3,12,21].map(s=>[s,8.7,PLANE,7.5+hash(s,1),4.2]),...[127,136].map(s=>[s-1,-13.5,PLANE,8,5])]
 // the row of posts between the pavement and the Parade
 const posts=s0=>{for(let s=s0;s<s0+12&&s<395;s+=2.4){if(s>303&&s<314)continue;let [x,z]=ST.spot(s,-13.5),y=gnd(x,z);CITY.fronts.drum(store('trim',x,z),x,z,y-.1,y+.85,.09,seen(0x3a3d40));furniture.push([x,z,x,z,.1,false])}}
 // Two buildings have their front on Adderley Street already. This side of them gets what belongs to it as well.
 const SIDES=[[3448,834,{shops:false,more:bank}],[3388,874,{shops:false,more:podium,signs:[[8,5.85,5.2,.8,'Cash Generator',[2.3,2.36],0xf2cf2a]]}]]
 CITY.fronts.name(SIDES.map(([,,f])=>[0,0,f]));CITY.signColours['Cash Generator']=['#f2cf2a','#1f3f8f']
 CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
  let {box}=ST;if(area!=='bowl'||data.darling||box[0]>i*500+650||box[2]<i*500-150||box[1]>j*500+650||box[3]<j*500-150)return;data.darling=true
  let mine=(x,z)=>x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500,middle=p=>[0,1].map(k=>(Math.min(...p.map(q=>q[k]))+Math.max(...p.map(q=>q[k])))/2),area4=[i*500-150,j*500-150,i*500+650,j*500+650]
  ST.lay(data,i,j)
  data.trees=(data.trees||[]).filter(([x,z])=>{if(!ST.near(x,z))return true;let [s,d]=ST.along(x,z);return s<.5||s>481||Math.abs(d)>17})
  data.B=data.B.filter(b=>{if(b[5]!=='roof')return true;let [x,z]=middle(b[2]);return Math.hypot(x-3544,z-934)>8}) // a loose roof in front of the café
  for(let b of data.B)if(/Central Library|Universal Church/.test(b[3]))b[3]='' // each has its name on one of its parts only
  CITY.fronts.dress(ST,data.B,area4)
  for(let b of data.B)for(let [X,Z,f] of SIDES)if(b.front&&!b.podium&&!b.sided){
   let p=b[2],[x,z]=middle(p);if(Math.hypot(x-X,z-Z)>12)continue
   let twin=[b.slice(0,6)],[s,d]=ST.along(x,z),far=Math.min(...p.map(q=>Math.abs(ST.along(...q)[1])));CITY.fronts.dress({...ST,rows:[[Math.max(6,s),Math.sign(d),{...f,floors:b[0]},far]]},twin,area4)
   let was=b.front.porch,more=twin[0].front?.porch;if(more){b.sided=true;b.front={...b.front,porch:(e,m)=>{was?.(e,m);more(e,m)}}}}
  for(let [s,d,kind,h,w] of trees()){let q=ST.spot(s,d);if(mine(...q))data.trees.push([...q,kind,h,w])}
  for(let s=210;s<395;s+=12){let q=ST.spot(s,-13.5);if(mine(...q))(data.local??=[]).push([...q,12,()=>posts(s)])}})
}
}
