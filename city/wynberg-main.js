'use strict' // keeps the names of the functions below out of the game's own
// Main Road through Wynberg, read off Street View of October 2026 by eye: storeys, colours, windows, shops, canopies, columns
// and trees. The pictures were only looked at. Heights are estimates. Names are plain lettering, never the shops' own signs.
// The tools are those of city/street-kit.js. A place s along the road is, within two metres, the z of the game; d is above
// zero on the side of Maynardville and Wynberg Village, below it on the side of the railway.
{
const {PI,cos,sin,max,min,round,floor,abs}=Math
const road=CITY.streetKit([[7763.3,9550.7],[7771,9576],[7772.8,9582.4],[7775.6,9593.9],[7783.6,9633.5],[7787.1,9666.4],[7787.7,9689.8],[7787.6,9700],[7787.4,9716.4],[7783.8,9816.2],[7783,9847.6],[7780.1,9922.7],[7776.3,10034.2],[7774.6,10078.9],[7773.8,10090.9],[7772.7,10101.2],[7772.3,10106.7]],9547.4)
const {spot,things:T_,YOUNG,DENSE,PLANE}=road
const base={bare:true,brick:false,flat:true,rails:false,cover:0,kind:0,pipes:false,glass:2.75},old={...base,look:'main',dark:0},late={...base,look:'late',dark:1},flats={...base,look:'flats',dark:0}
const WHITE=0xf1f0ec,CREAM=0xe4dfd0,CHARCOAL=0x3b3f44,BLACK=0x202225,RED=0xc22f2b,BRICK=0x9c5a44,GREY=0x9aa0a6,BLUE=0x2b5fa8,YELLOW=0xe8b52c,GREEN=0x2f8a4a,GLASS=0x2a333b,PANEL=0xb9bfc4,MALL=0x8d949c,BEIGE=0x9f8d79,FRAME=0x3f6a55,TIN=0x8d959c
const seq=(a,b,gap)=>Array.from({length:floor((b-a)/gap+.001)+1},(_,i)=>a+i*gap)
// places in a wall that does not face the road, evenly spread
const inWall=(k,gap,end=1.2)=>{let n=max(1,round((k.l-end*2)/gap));return Array.from({length:n},(_,i)=>((i+.5)/n-.5)*(k.l-end*2))}
// a Cape Dutch gable: its white coping over a wall of the building's colour. [half width, height] from the shoulder to the top
const curl=(k,s,y,pts,wall,trim,{out=.06,w=.28}={})=>{let p=[...pts.map(([a,h])=>[s-a,y+h]),...pts.slice(0,pts.at(-1)[0]<.05?-1:undefined).reverse().map(([a,h])=>[s+a,y+h])];k.shape([[s-pts[0][0],y-.06],...p,[s+pts[0][0],y-.06]],wall,out,8,.35);k.line(p,w,trim,out+.05,.42)}

const ROWS=[
 // ================================================ the railway side
 [9680,-30,{outline:[[9591.3,-20.7],[9592.4,-15.5],[9595.5,-11.3],[9599.7,-8.8],[9604,-8],[9662,-8],[9662,-10],[9676.4,-10],[9676.4,-8],[9714.5,-8],[9714.5,-12.4],[9767.6,-12.4],[9770.3,-17],[9770.1,-61.5],[9767.5,-82],[9716.3,-78],[9690,-80],[9690,-96.6],[9700,-100],[9700,-117],[9674,-120],[9666,-117],[9633,-115],[9614.4,-116.6],[9609.3,-110.6],[9601.5,-77.6],[9595,-52.6],[9591,-28.5]],cut:[
  // Maynard Mall. Its round north corner: big green windows between grey piers, on a brick foot
  [-1e5,9611.2,{...base,floors:1,high:7,look:'late',wall:MALL,trim:MALL,top:.35,shops:false,sides:true,more(k){
    if(k.south)return
    k.band(-.1,1.05,.14,BRICK,'brick');k.band(.95,.12,.24,0x7d858c);k.band(4.5,.2,.3,0x7d858c);k.band(k.top-.15,.5,.42,0x7d858c)
    let n=max(1,round(k.l/4.9)),w=k.l/n,q=i=>(i/n-.5)*k.l;for(let i=0;i<=n;i++)k.slab(k.at(max(q(i)-.55,-k.l/2)),k.at(min(q(i)+.55,k.l/2)),1.05,3.45,.18,0x9aa1a8)
    for(let i=0;i<n;i++){k.windows([k.at((q(i)+q(i+1))/2)],1.25,w-1.4,3.1,{glass:0x20282c,frame:FRAME,rim:.08,panes:[4,3]});k.slab(k.at(q(i)+.7),k.at(q(i+1)-.7),2.2,.13,.13,FRAME)}
    for(let [at,t,wd,h,c,b] of [[9591.85,'SHOPRITE',4.4,.95,0xd8342c],[9593.95,'ZONE',4.2,.8,0x4a2a5a,0x6cc04a],[9597.6,'FITNESS',4.2,.8,0x4a2a5a,0x6cc04a],[9601.8,'CAPITEC',3.6,.7,0x1d2c50,WHITE],[9607.5,'RUSSELLS',3.4,.62,0xf2c23a,0x2566b8]])if(abs(k.s-at)<1&&k.l<9)k.words(t,k.at(0),5.75,h,min(wd,k.l-.6),c,{out:.16,back:b,pad:.4})}}],
  // the way in: a plastered arch, under a tower that is turned towards the crossing
  [9611.2,9629.2,{...base,floors:1,high:7.1,look:'late',wall:BEIGE,trim:BEIGE,top:.2,shops:false,more(k){if(!k.road)return
    k.glass(9616.1,9624.3,.05,4.8,0x2a333b,{bay:1.7,rows:2,out:.06});k.arcade(9611.3,9629.1,0,7.1,.45,[[9616,9624.4,0,3.3,1.6]],BEIGE);k.slab(9611.2,9629.2,6.8,.5,.65,0xae9c86);k.slab(9611.3,9629.1,3.1,.18,.55,0xae9c86)}}],
  // brick arches on piers, two storeys high, under a grey band of names
  [9629.2,9676.4,{...base,floors:2,high:4.6,look:'late',brick:true,wall:BRICK,trim:0x8b9196,top:.35,shops:false,
   more(k){if(!k.road)return
    k.slab(9629.2,9662,k.top-1.55,1.9,.56,GREY)
    let s0=9629.3,n=4,w=8.19,S=seq(s0+w/2,9662,w)
    k.arcade(9629.2,9662,0,k.top-1.5,.5,S.map(s=>[s-w/2+.55,s+w/2-.55,0,5.7,1]),BRICK,{brick:true})
    for(let s of S){k.windows([s-2.2,s,s+2.2],4,1.8,1.95,{glass:0x20282c,frame:FRAME,rim:.05,panes:[2,3]});k.slab(s-w/2+.5,s+w/2-.5,0,3.9,.04,0x5d3529,'brick');k.rail(s-w/2+.55,s+w/2-.55,.05,1.15,.34,0x2b2e32);k.shape([[s-.26,6.62],[s+.26,6.62],[s+.32,7.1],[s-.32,7.1]],0x9aa0a4,.58)}
    for(let i=0;i<=n;i++)for(let j=0;j<5;j++)k.slab(s0+i*w-.54,s0+i*w+.54,3.9+j*.38,.2,.54,0x93a1ae)
    // the lower part, with a row of windows, coloured panels above and a painted arch below
    k.windows([9664.3,9665.8,9668,9670.2,9672.4,9674.6],4.3,1.3,2.3,{glass:0x20282c,frame:FRAME,rim:.05,panes:[2,4]});for(let s of [9665,9666.9,9669.1,9671.3,9673.5,9675.7])for(let j=0;j<6;j++)k.slab(s-.28,s+.28,4.3+j*.38,.24,.12,0xa3adb8)
    for(let [a,b,c] of [[9662,9664,GREY],[9664,9664.7,0x86bf3f],[9664.7,9667.7,0xa3aab0],[9667.7,9668.8,0x86bf3f],[9668.8,9670.2,GREY],[9670.2,9671.3,0x86bf3f],[9671.3,9673.6,0xa3aab0],[9673.6,9674.7,0x86bf3f],[9674.7,9676.3,GREY]])k.slab(a,b,k.top-2.2,2.45,.1,c)
    k.arcade(9662.1,9676.2,0,3.1,.2,[[9663.2,9675.2,0,1.75,.75]],BRICK,{brick:true});k.slab(9663.3,9675.1,.05,2.4,.05,0x1d1f22);for(let [t,y,h,wd] of [['Viva!',2.05,.42,1.3],['FLAME',1.55,.3,1.5],['GRILLED',1.15,.3,2],['CHICKEN',.75,.3,2]])k.words(t,9668.6,y,h,wd,0xe9e6de,{out:.1})
    for(let [s,c] of [[9665.2,0xd8a07a],[9666.5,0x8fb0c4],[9671,0xd98a6a],[9672.5,0xb9c48a]])k.shape([[s-.32,1.75],[s-.05,2],[s+.32,1.6],[s+.3,1],[s-.02,.45],[s+.02,1.05]],c,.09,13,.04)
    let y=k.top-.6;for(let [t,s,w,c,b] of [['BEARES',9633.4,4.6,WHITE,0x2c5a56],['OK FURNITURE',9641.6,5,RED,WHITE],['MR PRICE',9650,4.8,WHITE,RED],['RUSSELLS',9658.2,5.8,YELLOW,0x2566b8]])k.words(t,s,y,.72,w,c,{out:.72,back:b})}}],
  // low arches, and windows in striped brick above them
  [9676.4,9714.4,{...base,floors:2,high:5,look:'late',brick:true,wall:BRICK,trim:0x8b9196,top:.45,shops:false,
   more(k){if(!k.road)return
    let n=5,w=38/n,S=seq(9676.4+w/2,9714,w);k.slab(9676.4,9714.4,8.9,1.6,.5,GREY);k.slab(9676.4,9714.4,10.35,.2,.62,0x7d858c)
    for(let s of S)k.slab(s-w/2+.4,s+w/2-.4,0,4,.05,0x3b221b,'brick');k.arcade(9676.4,9714.4,0,8.95,.42,[...S.map(s=>[s-w/2+.55,s+w/2-.55,0,2.75,1.15]),...S.flatMap(s=>[-2.15,0,2.15].map(q=>[s+q-.85,s+q+.85,6,8,0]))],BRICK,{brick:true})
    for(let y of [4.95,5.5,8.15])k.slab(9676.4,9714.4,y,.3,.46,0x8494a3);for(let s of S)for(let q of [-1.08,1.08])for(let j=0;j<3;j++)k.slab(s+q-.22,s+q+.22,6.1+j*.62,.32,.46,0x8494a3)
    for(let s of S){k.windows([s-2.15,s,s+2.15],6,1.7,2,{glass:0x20282c,frame:FRAME,rim:0,panes:[3,4],from:.1});k.shape([[s-.2,3.72],[s+.2,3.72],[s+.24,4.12],[s-.24,4.12]],0x9aa0a4,.5)}
    for(let [t,s,w,c,b] of [['JUMBO',9680.5,3.6,WHITE,RED],['SANLAM',9701.6,3.4,0x2b5a9a,WHITE],['NEDBANK',9709.3,5,WHITE,0x1e7a4c]])k.words(t,s,9.6,.72,w,c,{out:.66,back:b})}}],
  // a covered way along the shops, behind flat arches on brick piers, with the upper floor over it
  [9714.4,1e5,{...late,floors:2,high:4.6,wall:0x9da5ac,trim:TIN,top:.25,shops:false,
   more(k){if(!k.road)return
    let w=7.55,p=i=>9714.6+i*w,A=(i,j)=>Array.from({length:j-i},(_,k)=>[p(i+k)+.75,p(i+k+1)-.75,0,3.05,.75])
    k.slab(9714.5,9767.5,0,4.85,.06,0x8a4a36,'brick');k.slab(9714.5,9767.5,3.75,1.55,4,0xcfc8ba,13,.06);for(let [a,b] of [[9714.5,9737.6],[9749,9767.5]]){k.slab(a,b,5.3,3.9,2.8,0x9da5ac);k.slab(a+.5,b-.4,7.5,.85,2.9,0x2b333a,12);k.glass(a+.5,b-.4,6,1.35,0x8f9aa1,{bay:1.5,frame:0xaab1b7,from:2.8,out:.06})}
    k.arcade(p(0),p(3),0,5.35,4.6,A(0,3),BEIGE,{from:4});k.arcade(p(3),p(7),0,6.05,4.6,A(3,7),BEIGE,{from:4});k.slab(p(0),p(3),5.2,.2,4.75,0xae9c86,13,3.95);k.slab(p(3),p(7),5.9,.2,4.75,0xae9c86,13,3.95)
    for(let i=0;i<=7;i++){k.slab(max(9714.6,p(i)-.75),min(9767.4,p(i)+.75),0,3.05,4.68,BRICK,'brick',3.92);if(i<7)k.slab(p(i)+w/2-.22,p(i)+w/2+.22,3.5,.36,4.72,0xd6d2c6,13,4.6)}
    for(let [t,i,wd,c,b,y] of [['PEP',.4,3,WHITE,0x2566b8,4.55],['MARKHAM',1.5,3.8,WHITE,BLACK,4.55],['REFINERY',2.6,4.4,WHITE,BLACK,4.55],['sportscene',3.55,4,WHITE,BLACK,5.3],['HUNGRY LION',4.6,4.4,0xf2c23a,RED,5.3],['VODACOM',6.4,4,WHITE,0xc9252c,5.3]])k.words(t,p(i)+w/2-3.7,y,.52,wd,c,{out:4.74,back:b})}}]],
  over:[
   [[[9618,-13.8],[9624.2,-8.4],[9629.4,-14.1],[9623.2,-19.5]],1,{...late,high:13.9,wall:0xb9bfc4,trim:TIN,top:.2,shops:false,sides:true,more(k){if(k.l<7.9&&!k.road)return
     k.all(k.top-1,1.15,.5,TIN,12);k.part(k.l/2-.65,.02,5,k.top-5.6,1.25,.5,TIN,12);k.part(-.35,.05,8.4,4.4,k.l-2.6,.16,BLACK);k.posts(-1e5,1e5,.32,8.45,4.3,.05,.2,0x33373b);k.words('MM',k.at(-.35),11.3,2,k.l-4,0x5fc04a,{out:.26});k.words('Maynard Mall',k.at(-.35),9.2,.62,k.l-3.4,0x5fc04a,{out:.26})}}],
   [[[9737.5,-12.6],[9749,-12.6],[9749,-18],[9737.5,-18]],1,{...late,high:13,wall:0x9da5ac,trim:TIN,top:.2,shops:false,sides:true,more(k){if(k.north)return
     if(k.road){let F=2.6;k.all(5.3,k.top-5.2,F,0x2b333a,12);k.all(k.top-1.1,1.25,F+.7,TIN,12,F);for(let q of [-1,1])k.part(q*(k.l/2-.75),F,5.35,k.top-5.4,1.5,.7,TIN,12)
      k.words('ACKERMANS',9743.2,8.85,.95,5.8,WHITE,{back:0x2f9a5a,out:F+.2});k.words('OUR VERY FIRST',9743.2,9.72,.25,2.6,WHITE,{back:0x2f9a5a,out:F+.2,pad:4});k.slab(9739.7,9746.7,7.3,.75,F+.12,0xdfe2e4)}
     else if(k.south){k.all(5.3,k.top-5.2,.06,TIN,12);k.words('MM',0,10.9,1.4,3.2,0x5fc04a,{out:.24,back:BLACK});k.words('ZONE FITNESS',0,8.5,.7,k.l-1.4,0x1f3b26,{back:0x6cc04a,out:.24})}}}],
   [[[9750.6,-13.4],[9769,-13.4],[9769.8,-19.5],[9750.6,-19.5]],1,{...late,high:15.8,wall:0xc3c9cd,trim:TIN,top:.2,shops:false,sides:true,more(k){k.all(5.2,k.top-5.2,.06,TIN,12);let s=k.road?9760:0,w=min(9,k.l-.6);if(k.north)return
     k.all(k.top-.35,.5,.2,WHITE);k.part(-k.l/2+.3,.02,5.4,k.top-5.4,.6,.16,WHITE);k.part(k.l/2-.3,.02,5.4,k.top-5.4,.6,.16,WHITE)
     k.part(k.a(s),.05,8,4,w-.8,.14,BLACK);k.words('MM',s,10.6,1.7,w*.6,0x5fb54a,{out:.24});k.words('Maynard Mall',s,8.8,.6,w*.78,0x5fb54a,{out:.24})}}]]}],
 [9798,-20,{outline:[[9781.2,-13.6],[9785.8,-8.3],[9815,-8.3],[9812.5,-81.5],[9780.9,-76.2],[9780.4,-22.3]],...late,floors:1,high:5.2,wall:0x8f8475,trim:0x7f7567,top:.15,board:0x2b2d30,shops:['Renegade','Renegade','Jet','Jet','Jet'],sides:true,
  more(k){if(!k.road&&!k.north)return;let e=k.road?[9779,9815]:[-1e5,1e5] // a deep band of pebble concrete over the pavement
   k.slab(...e,3.3,1.95,2.1,0xa39480,18);k.posts(...e,1.5,3.32,1.9,.05,2.13,0x7b705f,13,2);k.slab(...e,3.2,.12,2.16,0x6d6459)
   k.words('RFO',9789.2,4.3,.9,2.6,WHITE,{out:2.2,back:0x4a4e53});k.words('JET',9806,4.3,1.15,3.6,0xe4e6e8,{out:2.2})}}],
 [9820,-20,{set:7.7,ends:[9815,9826.5],...late,floors:2,high:4.7,brick:true,wall:0xa8452f,trim:0x8f3a28,top:.3,board:0x4c5054,shops:['Clothing','Clothing'], // 69 on Main
  more(k){k.slab(9815,9826.5,3.6,2,2.2,0x969a9d);for(let y of [3.85,4.25,4.9,5.25])k.slab(9815,9826.5,y,.07,2.23,0x2f3235);k.slab(9815,9826.5,3.1,.5,2.05,0x8d9194,12);k.words('AMERICAN CLOTHING',9823.4,4.6,.85,5.4,WHITE,{out:2.32,back:0x7c8084})
   k.words('69',9818.6,7.6,.8,1.1,0xd9d4cc,{out:.12});k.words('on Main',9818.6,6.9,.5,2.2,0xd9d4cc,{out:.12,face:1});k.posts(9815.3,9826.2,1.1,k.top-1,.35,.12,.08,0x7e3323)
   k.flag('69 ON MAIN',9826.1,6.2,4.6,1,0xd8d9da,0x4d555d,{size:.5})}}],
 [9834,-20,{set:7.9,ends:[9826.5,9841.7],...old,floors:2,high:3.75,wall:CHARCOAL,trim:CHARCOAL,top:.1,cornice:.05,board:CHARCOAL,glass:2.65,shops:[' ',' '],sides:true, // an old gabled house, charcoal and white
  more(k){
   if(!k.road){k.all(k.top-.1,.3,.12,WHITE);if(k.south)k.windows(inWall(k,3.6),5.1,1.1,1.6,{panes:[3,4],shape:'hood'});return}
   k.slab(9831.8,9832.7,0,k.top+1.35,.3,WHITE);k.slab(9831.6,9832.9,k.top+1.35,.25,.42,WHITE)
   // the low part with its curly parapet, the high one with its gable
   curl(k,9829.2,k.top,[[2.55,0],[1.9,.45],[1.05,.7],[.55,.6],[.25,1],[0,1.1]],CHARCOAL,WHITE,{w:.2})
   curl(k,9837.2,k.top,[[4.4,.9],[1.75,3.35],[1.5,3.45],[1.4,3.95],[.85,4.45],[0,4.65]],CHARCOAL,WHITE,{w:.26})
   k.words('34',9837.2,k.top+3.75,.75,1.05,WHITE,{out:.14,face:1});for(let i=0;i<7;i++)k.slab(9836.1+i*.32,9836.4+i*.32,k.top+3.05+.09*(i-3)**2*.6,.16,.18,WHITE)
   k.windows([9837.2],k.top+1.15,.85,1,{glass:0x4b5157,panes:[1,5],shape:'pediment'});k.windows([9834.7,9839.7],5.2,1.15,1.65,{panes:[3,4],shape:'pediment'});k.windows([9829.2],5.3,.85,1.15,{panes:[3,3],shape:'pediment'})
   k.slab(9826.6,9832,3.3,1.15,2.9,CHARCOAL);k.slab(9832,9841.6,4.05,.3,2.95,WHITE);k.slab(9832,9841.6,3.35,.7,2.8,CHARCOAL)
   k.words("McDonald's",9836.9,3.08,.92,5.6,WHITE,{out:.3});k.words('M',9826.9,5,.75,.7,0xf2b722,{out:.12});k.columns(9826.6,9841.6,4.85,2.7,3.35,.21,WHITE,{square:true,foot:CHARCOAL,footHigh:1.1,head:true})
   k.finial(9827,4.45,.62,WHITE,'urn',2.7);k.finial(9831.6,4.45,.62,WHITE,'urn',2.7);k.finial(9836.7,4.35,.45,WHITE,'ball',2.7);k.finial(9841.2,4.35,.45,WHITE,'ball',2.7)}}],
 [9900,-30,{outline:[[9854,-8.3],[9895.9,-8.3],[9895.9,-7.4],[9917.2,-7.4],[9913.2,-67],[9895,-65.8],[9895.4,-60.5],[9872.8,-58.9],[9874.5,-34.5],[9861.6,-33.6],[9861.1,-40.1],[9865.7,-40.4],[9864.1,-64.8],[9849.8,-63.8]],cut:[
  [-1e5,9875,{...late,floors:2,high:4,wall:0xcdb894,trim:0xb9a581,top:.9,board:0x3a3d40,shops:['Ahmed Repairs','Bonnie Home','Bonnie Home'],
   more(k){k.glass(9854.3,9874.8,4.9,1.75,0x3a2f29,{bay:1.7,rows:1,frame:0x6b4a38,out:.1});k.posts(9854,9875,.6,6.75,2.1,.03,.03,0xb39f7c);k.slab(9854,9875,3.35,.8,2.4,0xc9b490);k.words('TO LET',9862,7.5,.6,2.6,RED,{back:WHITE})}}],
  [9875,9895.9,{...late,floors:2,high:4,wall:0xb7b5ae,trim:0xa5a39c,top:.2,board:0x8f8d86,shops:['Traders','Traders',' ',' '],
   more(k){k.glass(9875.2,9895.7,6.05,1,0x3a444c,{bay:1.7,frame:0x55595c,out:.08});k.slab(9875,9895.9,7.1,1.4,1,0xc3c1ba);k.awning(9875,9895.9,5.9,.85,2.4,0xb1afa8,13,1.25);k.slab(9875.4,9885,3.85,1.1,2.44,YELLOW);k.words('TRADERS',9880,4.4,.55,3.6,0x6b4a22,{out:2.5});k.words('FASHION',9890.5,4.45,.6,2.6,WHITE,{out:2.5,back:0x27407c});k.words('FASHION WAREHOUSE',9890.6,3.3,.55,8,RED,{out:.3,back:WHITE})}}],
  [9895.9,1e5,{...old,floors:2,high:4.7,wall:0xe9dcc0,trim:0xe9dcc0,top:.7,cornice:.05,shops:false,sides:true, // Brito's, in an old bank
   more(k){if(k.north)return;let S=k.road?[9900.3,9904.4,9908.5,9912.6]:inWall(k,4.1,1.9),P=k.road?[9898.3,9902.35,9906.45,9910.55,9914.7]:Array.from({length:S.length+1},(_,i)=>(i/S.length-.5)*(k.l-1))
    k.stone(-.1,1.65,.14,[0xb58d5c,0xa67f50,0xc39b68,0x967247]);k.all(1.55,.16,.24,0xc4a67a)
    for(let p of P){k.pilaster(p,1.7,k.top-2.3,.72,.3,0xeee3ca,{});k.part(k.a(p),.3,k.top-1.15,.35,.86,.16,0xf0ece0)}
    k.all(k.top-.6,.45,.4,0xeee3ca);k.all(k.top-.15,.3,.85,0xf0e7d2);k.all(k.top+.15,.5,.2,0xe9dcc0);for(let p of P)k.finial(p,k.top+.65,.42,0xb9b6ab,'spike',.1)
    if(k.road)for(let s of [9896.9,9916.1])for(let i=0;i<14;i++)k.slab(s-.75+i%2*.12,s+.75-i%2*.12,1.7+i*.5,.47,.2,[0xb58d5c,0xa67f50,0xc39b68][i%3],18)
    k.windows(S,1.95,1.35,2.45,{arch:true,glass:GLASS,frame:0xd9d4c6,rim:.16,panes:[2,3],bar:0x2f3438});k.windows(S,5.6,1.5,2,{glass:0x24303a,frame:0x3a4147,rim:.06,panes:[4,4]})
    if(k.road)k.flag("Brito's",9896.2,4.2,4.6,.95,WHITE,0x1f3f9a,{size:.7});else k.words("BRITO'S",0,4.75,.6,3.2,WHITE,{back:0x1f3f9a})}}]]}],
 [9938,-20,{outline:[[9928.6,-7.7],[9947.4,-7.7],[9946.5,-46.5],[9928.1,-46]],...late,floors:2,high:5.6,wall:0xb9bac4,trim:0xb0b1bc,top:.2,board:0x55585f,glass:2.6,shops:[' ',' ',' '],sides:true, // the Amazing store: a deep canopy on red columns
  more(k){if(!k.road&&!k.north)return;let R=0x8f2f34,W=0xd3d2da
   let o=k.road?3.05:1.1;k.all(3.45,.75,o,W);k.all(4.2,1.3,o-.15,0xc6c5d2);k.all(5.45,.14,o-.05,WHITE);k.all(.05,.5,.08,R)
   if(!k.road){k.words('STUDIO 88',(k.V(1,0,0)[0]>k.V(-1,0,0)[0]?1:-1)*(k.l/2-2.6),4.85,.7,3.6,WHITE,{back:BLACK,out:1.2});return}
   k.words('AMAZING',9941.2,4.85,.72,4.4,RED,{back:0x3fa53c,out:2.98,pad:4});k.words('STUDIO 88',9930.9,4.85,.6,2.6,WHITE,{back:BLACK,out:2.98});k.columns(9933,9946.9,4.6,2.82,3.45,.17,R,{square:true});for(let s of [9929.3,9947])k.slab(s-.3,s+.3,0,3.4,.1,R);k.windows([9945.8],10.4,.7,.6,{glass:0x4b5157,rim:.05,panes:[1,4]})}}],
 [9950,-20,{set:7.8,ends:[9947.5,9952.2],...late,floors:1,high:4.8,wall:0xcfcdc6,trim:0xb5b3ac,top:.2,board:RED,shops:['ZE Africa'],more(k){k.slab(9947.5,9952.1,3.3,1.7,2.3,0x5f9a45,12);k.slab(9947.5,9952.1,4.6,.35,2.36,0xe0c23a);k.columns(9947.7,9952,4,2.15,3.4,.05,0xe9e8e4);k.words('ZE AFRICA',9949.8,4.1,.6,3.2,WHITE,{out:2.42,back:RED})}}],
 [9960,-20,{set:7.8,ends:[9952.2,9966.6],cut:[
  [-1e5,9959.4,{...late,floors:1,high:4.8,wall:0xc7cbd0,trim:0x9aa5b2,top:.2,board:0x2f5f9e,shops:['Home & Toys'],more(k){k.slab(9952.2,9959.4,3.3,1.75,2.3,0x3f6fa8,12);k.columns(9952.4,9959.2,3.4,2.15,3.4,.05,0xe9e8e4);k.words('HOME & TOYS',9955.8,4.2,.6,4.4,0x3a3d40,{out:2.36,back:YELLOW})}}],
  [9959.4,1e5,{...late,floors:1,high:4.8,wall:0xdedbd2,trim:0xc9c6bd,top:.2,board:0x4c5054,shops:['Cash Loan'],more(k){k.slab(9959.4,9966.6,3.3,1.75,2.3,0xe4e0d2,12);k.columns(9959.6,9966.4,3.4,2.15,3.4,.05,0xe9e8e4);k.words('CASH $ LOAN',9963,4.2,.6,4.2,0x3a3d40,{out:2.36,back:0xd9cf9a})}}]]}],
 [9974,-20,{set:7.9,ends:[9966.6,9981.4],...old,floors:1,high:5,wall:0xcfcbc1,trim:0xbdb9ae,top:.6,cornice:.12,board:0x3b4a5a,shops:[' '],
  more(k){k.slab(9966.7,9981.3,3.35,.7,2.35,0x4a5968);k.columns(9967,9981,3.5,2.15,3.4,.13,0x27365c);k.words('CLOTHING FACTORY SHOP',9974,3.7,.42,7,WHITE,{out:2.42});let p=Array.from({length:13},(_,i)=>[9974-2.7*cos(PI*i/12),k.top+.55+2*sin(PI*i/12)]);k.shape(p,0xcfcbc1,.04,8);k.line(p,.22,0xe6e3da,.08)}}],
 [9989,-20,{set:7.9,ends:[9981.4,9996.7],...old,floors:1,high:5.2,wall:0xe3dfd4,trim:0xd3cfc3,top:1,cornice:.12,board:0xb8452f,shops:[' '],
  more(k){k.words('FASHION FOR CHANGE',9988,3.1,.42,5.4,WHITE,{back:0xb8452f});k.slab(9981.5,9996.6,3.4,.4,2.4,0xe8e4d9);k.slab(9981.5,9996.6,3.8,.12,2.5,0xd6d2c6);k.columns(9981.8,9996.4,4.8,2.15,3.4,.19,0xe3dfd4,{square:true,head:true,foot:0xb9b4a7,footHigh:.5});for(let s of seq(9983.5,9995,3.8))k.slab(s,s+2.6,k.top+.25,.5,.06,0xd9d5c9)}}],
 [10005,-20,{set:8.4,ends:[9996.7,10013.2],...old,floors:1,high:5.4,wall:0xe9e6dd,trim:0xdbd7cc,top:.35,cornice:.12,board:0x3a5f8f,shops:['Superette','Cellular','Salon'],
  more(k){ // number 117: a long low gable with an arch in the middle
   let c=10005,y=k.top+.3,p=[[9997.2,y],[10000.6,y+.75],[10002.7,y+.95],...Array.from({length:9},(_,i)=>[c-1.9*cos(PI*i/8),y+1.05+1.35*sin(PI*i/8)]),[10007.3,y+.95],[10009.4,y+.75],[10012.8,y]]
   k.shape(p,0xe9e6dd,.05,8,.35);k.line(p,.24,0xd3cfc3,.1,.42);k.words('117',c,y+1.5,.6,1.3,0x55534d,{out:.1,face:1});for(let s of [9997.4,10012.5])k.finial(s,y+.1,.5,0xd9d5ca,'urn',.05)
   k.slab(9996.9,10013,3.45,.4,2.8,0xe2dfd5);k.columns(9997.3,10012.7,5,2.55,3.5,.17,0xe6e3da,{head:true})}}],
 [10040,-20,{outline:[[10017.6,-10.6],[10075.6,-10.6],[10079,-14.4],[10077.6,-102.8],[10007.7,-101.7],[10008.3,-48.3],[10028.3,-48.4],[10027.9,-93],[10062.2,-93.6],[10063.1,-29.7],[10025.4,-29],[10021.5,-35.3],[10017.5,-35.2]],...late,floors:1,high:5.4,wall:0x525d6b,trim:0x47515e,top:.2,board:0x47515e,shops:['Clicks','Clicks','Clicks','Power Fashion','Power Fashion','Power Fashion','Hungry Lion','Webbers','Webbers'],sides:true,
  more(k){if(!k.road&&!k.south)return;k.all(3.55,.32,2.6,WHITE);k.all(3.87,.1,2.4,0xc9ccce);if(k.road&&k.l>20){k.posts(10017.6,10075.6,6.45,3.9,1.6,.25,.1,0x47515e)
   for(let [t,s,w,c,b] of [['CLICKS',10026.5,5,WHITE,0x1f5fae],['POWER FASHION',10045,7,WHITE,RED],['HUNGRY LION',10059,4.6,0xf2c23a,RED],['WEBBERS',10069,4.6,0xe9e2d2,0x5b4032]])k.words(t,s,4.72,.85,w,c,{out:.24,back:b})}}}],

 // ================================================ the side of Maynardville
 [9685,30,{outline:[[9672.6,10.8],[9699.4,10.8],[9702.3,31.9],[9706,41],[9706.3,64.6],[9703.7,64.8],[9672.4,51.5]],...late,floors:1,high:5,wall:0xdedbd3,trim:0xd3d0c7,top:.15,shops:false,sides:true, // an old factory: a white front below, bare grey brick above
  more(k){if(!k.road)return;let W=0xe6e3db;k.slab(9672.6,9699.4,3.95,.18,.1,W);k.slab(9672.6,9699.4,4.95,.25,.16,W)
   for(let s of [9673,9676.4,9681.2,9684.4,9694.1,9699])k.pilaster(s,0,4.9,.5,.12,W,{})
   let dark=0x2a2d30,bars=(s0,s1,y,h)=>{k.slab(s0,s1,y,h,.05,dark);k.posts(s0+.05,s1-.05,.16,y,h,.035,.09,0xc9ccce)}
   bars(9676.9,9680.7,.1,3.2);bars(9681.6,9682.5,.1,2.6);bars(9682.7,9684,.95,2.3);k.slab(9684.9,9689,.1,2.6,.08,0x8a5a34,21);k.slab(9689.5,9693.6,.1,3.6,.06,0x25282b);k.posts(9689.6,9693.5,.5,.1,3.4,.05,.1,0x55595c);k.slab(9695.6,9698.4,.3,2.6,.06,0x4a2a22);k.slab(9695.6,9698.4,2.9,.55,.14,0x2b2d30);k.words('GRILL & PHOTOS',9697,3.17,.34,2.5,WHITE,{out:.17})
   for(let s of [9676.65,9680.95,9684.35])k.slab(s-.4,s+.4,.05,2.4,.16,0xe0ac2f);k.slab(9673.4,9676,.05,2.4,.08,0xe0ac2f)
   let c=9678.8,y=5.1,g=[[c-2.3,y],[c-2.3,y+.35],[c-1.4,y+.5],[c-1.2,y+.95],[c,y+1.2],[c+1.2,y+.95],[c+1.4,y+.5],[c+2.3,y+.35],[c+2.3,y]];k.shape(g,W,.12);k.line(g.slice(1,-1),.14,0xd3cfc5,.16);k.slab(c-.5,c+.5,y+.1,.75,.16,0xd9c9c4)
   k.shape([[9688.8,4.4],[9688.8,5.5],[9691.3,6.15],[9693.8,5.5],[9693.8,4.4]],YELLOW,.24);k.words('MUKKIES',9691.3,5.6,.36,2.4,RED,{out:.27});k.words('SPICE',9691.3,5.2,.5,2.2,0x27407c,{out:.27});k.words('& PACKAGING',9691.3,4.7,.42,4.4,0x27407c,{out:.27});k.words('MUKKIES SPICE & PACKAGING',9691.5,3.85,.42,4.2,0x27407c,{back:WHITE,out:.26});k.words('AAIRAH SUPERETTE',9687,3.3,.8,3.9,WHITE,{back:RED,out:.26})},
  over:[[[[9673.2,12],[9680.8,12],[9681,40],[9673,40]],2,{...late,high:4.2,brick:true,wall:0x7e7a72,trim:0x6b675f,top:.1,shops:false}],[[[9681,13.4],[9689.8,13.4],[9689.8,40],[9681,40]],2,{...late,high:3,brick:true,wall:0x7e7a72,trim:0x6b675f,top:.1,shops:false,sides:true,more(k){if(k.road){k.slab(9681,9689.8,7.4,.3,.2,0x3f5f86);k.slab(9681,9689.8,6.3,.2,.2,0x3f5f86)}}}],[[[9689.8,12],[9699.2,12],[9701.6,31.5],[9701.6,40],[9690,40]],2,{...late,high:4.2,brick:true,wall:0x7e7a72,trim:0x6b675f,top:.1,shops:false}]]}],
 [9704,14,{outline:[[9699.6,10.3],[9708.8,6.85],[9708.8,20],[9699.6,20]],...late,floors:1,high:4.7,wall:0x2a2c2f,trim:0x3a3d40,top:.1,board:0x26282b,shops:[' '],more(k){if(!k.road)return
   let plan=o=>[[9699.6,10.3],[9699.6,8.2+o],[9709.5,5.1+o],[9709.5,6.7]];k.wing(plan(0),4.38,.46,0xdedcd6);k.wing(plan(-.12),4.84,.12,0xc9c7c1);k.wing(plan(-.05),4.3,.08,0xb9b6ad);k.board([9702.2,7.3],[9709.5,4.98],4.9,1.36,0x1c1e20,[['DEBONAIRS',.1,.46,.92,5.36,0xd5d8dc],['PIZZA',.6,.32,1.12,5.5,0xf08a2c]])}}],
 [9722,30,{set:11.2,ends:[9708.8,9738.6],...late,floors:1,high:6.9,wall:0xb9b7b0,trim:0xa9a7a0,top:.15,board:0x2b2d30,glass:2.6,shops:[' ',' ',' ',' ',' '], // low shops under one long slab, with boards and lamps on the parapet
  more(k){k.slab(9708.8,9738.6,3.45,.65,3.1,0xc7c4bc);k.slab(9708.8,9738.6,3.6,3.3,.03,0xb9b7b0);k.posts(9708.8,9738.6,1.2,4.2,2.7,.02,.06,0x9f9d96)
   k.words('KISMET SPICE',9710.9,6.1,.9,3.8,0x6cc04a,{back:0x1c2430});k.words('SPICE & HERBS WHOLESALE',9710.9,5.1,.36,3.8,WHITE,{back:RED});k.words('PARKING',9715.2,6.35,.4,2.6,WHITE,{back:0x2b2d30});k.words('INSTALLATIONS PAYMENTS SALES',9717.1,5.4,.5,4.2,WHITE,{back:0x2566b8});k.words('FASHION',9724,6.95,.5,3.4,WHITE,{back:BLACK});k.words('FUSION',9724,6.1,1.05,5.2,0xe2572b,{back:BLACK});k.words("DOCTOR'S SURGERY",9731.2,6.35,.5,3.4,0x2f7a3d,{back:0xe4d34a});k.words('MEDICAL PRACTITIONER',9731.2,5.6,.36,3.4,0x27407c,{back:0xe4d34a})
   k.words('FASHION FUSION',9723.5,3.06,.42,3.6,WHITE,{out:.24});k.words('FASHION',9729.4,3.06,.36,1.9,WHITE,{out:.24,back:0x7a2f8a});k.slab(9709,9715.6,2.55,.9,2.85,0xd3cdbf);k.words('Riverstone Mall',9712.3,3,.62,5.2,0x4a3527,{out:2.92,face:1});k.words("RABIA'S KITCHEN",9734.4,3.6,.8,7,WHITE,{out:3.2,back:0x2b4fa8});for(let s of [9731.2,9734.4,9738.2])k.slab(s-.3,s+.3,0,2.7,.16,RED)
   for(let s of seq(9711,9737.5,5.2)){let q=k.a(s);k.part(q,-.3,k.top,1.9,.05,.05,0xb9bcbe);k.part(q,-.3,k.top+1.85,.05,.05,1.1,0xb9bcbe);k.part(q,.75,k.top+1.7,.16,.34,.22,0xd9dadb)}}}],
 [9764,12,{outline:[[9742.7,7.8],[9763.3,7.8],[9766.8,8.7],[9769.3,11.2],[9770.2,14.6],[9772,31.5],[9750,33.1],[9749.4,24.1],[9744,24.5]],...old,floors:2,high:4.6,wall:0x4b4e57,trim:0x4b4e57,top:1.1,cornice:.05,on:['Main Road','Church Street'],board:0x55585f,glass:2.65,shops:[' ',' '],sides:true, // Rivetts Pharmacy at the corner of Church Street
  more(k){if(k.north)return;let e=[-1e5,1e5],short=k.l<6
   k.band(k.top+.95,.16,.34,WHITE);k.band(k.top-.02,.14,.3,WHITE);k.band(k.top+.2,.07,.12,WHITE);k.posts(...e,.42,k.top+.34,.46,.12,.1,0xd9dadb)
   k.band(4.1,.5,2.2,0x3f424a);k.band(4.6,.1,2.3,WHITE);k.band(4.03,.07,2.24,WHITE);k.band(8.55,.08,.1,WHITE)
   // the boards below the canopy, as tall as a man
   let row=k.road?(short?[['RIVETTS',k.s,WHITE,0x3a4a94]]:[['PHARMACY',9760.5,0x27407c,0x9cc65a],['LOW PRICES',9755,WHITE,RED]]):short?[['ringpharm',0,WHITE,0x3a4a94]]:null
   if(row)for(let [t,s,c,b] of row){let w=short?k.l-.1:5.2;k.part(k.a(s),.02,2.75,1.3,w,.22,b);k.words(t,s,3.4,.7,w*.74,c,{out:.27})}
   else for(let [t,q,w,c,b] of [['POSTNET',k.l/2-3,5.6,WHITE,RED],['Rivetts',k.l/2-8.4,4.8,0x27407c,0x9cc65a],['Cafe',k.l/2-13,3.8,WHITE,0x2b2d30]]){if(k.V(1,0,0)[0]<k.V(-1,0,0)[0])q=-q;k.part(q,.02,2.75,1.3,w,.24,b);k.words(t,q,3.4,.75,w*.76,c,{out:.29})}
   if(short){k.glass(...e,.25,2.45,0x39444b,{bay:1.5,frame:0x2b2f33,out:.08});if(k.l>2.4)k.windows([k.road?k.s:0],5.6,1,2.1,{panes:[2,4],rim:.1});return}
   let S=k.road?[9745,9750.2,9751.6,9756.8,9758.2,9761.8]:inWall(k,3.4);k.windows(S,5.6,1.05,2.1,{panes:[2,4],rim:.1,sill:true});if(k.road){k.posts(9742.8,9763.2,10.2,4.7,k.top-3.7,.3,.18,0x3f424a);k.words('GOLD EXCHANGE',9746,5.15,.55,4,0x6cc04a,{back:BLACK})}}}],
 [9801,10,{outline:[[9783.2,14],[9784.5,9.4],[9788.4,7],[9797.6,7],[9803.7,7],[9803.6,16.4],[9794,16.1],[9793.8,29],[9784.9,28.8]],cut:[
  [-1e5,9797.6,{...old,floors:2,high:4.9,wall:0xe3ddca,trim:0xe3ddca,top:.35,cornice:.05,shops:false,sides:true, // Central: Old Mutual on the ground floor
   more(k){if(k.south)return;let e=[-1e5,1e5];k.band(-.1,.85,.12,0xb7b3a8);k.glass(...e,.75,2,0x2b363c,{bay:1.6,frame:0x22262a,out:.08});k.band(2.78,1.25,.5,0x9a8468,21);k.band(3.98,1.5,.8,0x159a50);k.band(5.48,1.55,.2,0x8f5140,'brick');k.band(7,.14,.34,WHITE)
    let long=k.l>5,S=k.road?(long?[9790.6,9794.8]:[k.s]):long?inWall(k,4):[0],w=min(1.9,k.l-.6);for(let s of S){k.part(k.a(s),.2,5.6,1.25,w,.05,0x2a2c2e);for(let i=0;i<5;i++)k.part(k.a(s)+(i/4-.5)*(w-.3),.24,5.6,1.25,.16,.08,WHITE)}
    k.windows(S,7.5,min(1.5,k.l-.8),1.4,{panes:[3,1],rim:.16});k.band(k.top-.3,.3,.42,WHITE)
    let shape=[[2.4,0],[2,.7],[1.1,1],[1,1.7],[.55,2.1],[0,2.2]]
    if(k.road&&!long)k.words('OLD MUTUAL',k.at(0),4.72,.62,k.l-.9,WHITE,{out:.86});if(k.road&&long){curl(k,9792.7,k.top+.2,shape,0xe3ddca,WHITE);k.windows([9792.7],k.top+.7,.7,.8,{panes:[2,2],rim:.1})}
    else if(!k.road&&k.l>8){k.words('OLD MUTUAL',0,4.72,.7,5,WHITE,{out:.9});curl(k,0,k.top+.2,shape,0xe3ddca,WHITE)}
    else if(k.road)k.words('CENTRAL',k.at(0),k.top-.75,.55,2.6,0x8a877c,{out:.12})}}],
  [9797.6,1e5,{...old,floors:2,high:4.1,wall:0xe6aea4,trim:0xe6aea4,top:.1,cornice:.05,board:0x2566b8,shops:[' '],
   more(k){curl(k,9800.6,k.top-.1,[[2.95,0],[2.8,.8],[2,1.3],[1.6,2.3],[.85,2.6],[.7,3.3],[0,3.6]],0xe6aea4,0xf0cfc8);k.windows([9800.6],5.2,1.5,1.7,{panes:[3,2],rim:.16,sill:true});k.windows([9800.6],k.top+.8,.7,.8,{panes:[2,2],rim:.1});k.words('J.B. CELL & SOUND',9800.6,3.2,.55,5,WHITE,{out:.26,back:0x2566b8});k.slab(9797.7,9803.6,3.65,.4,2,0xe6aea4)}}]],
  over:[[[[9785.6,10.6],[9796.8,9.6],[9796.8,15.6],[9793.2,16],[9793,28],[9785.9,28]],3,{...old,high:3.5,flat:false,roof:0xa4513c,wall:0xe3ddca,trim:0xe3ddca,shops:false}]]}],
 [9815,20,{set:7.4,ends:[9803.9,9828],...old,floors:2,high:4,wall:0x6189bd,trim:0x6189bd,top:.5,cornice:.05,board:RED,shops:['Choice','Choice','Cell Tek','Cell Tek'],
  more(k){k.slab(9804,9828,3.4,.35,2.1,0x5279ac);k.windows([9806.6,9810.6,9814.6,9818.2,9821.8,9825.6],4.9,1.5,1.75,{panes:[3,2],rim:.16,sill:true});k.slab(9804,9828,k.top+.3,.22,.25,WHITE);k.words('CHOICE',9809.6,4.25,.8,4.6,WHITE,{out:2.2,back:RED});k.words('CELL TEK & ELECTRONICS',9821.6,4.1,.5,6.4,WHITE,{out:2.2,back:0x27407c})},
  over:[[[[9804.6,8.6],[9827.6,9.2],[9826.8,24],[9804.2,24]],2,{...old,high:4,flat:false,roof:0x7d5a45,wall:0x6189bd,trim:0x6189bd,shops:false}]]}],
 [9836,20,{set:7.1,ends:[9828.2,9844],...late,floors:4,high:3.3,wall:0xe4e2db,trim:0xd6d4cc,kind:1,bay:1.75,frac:.62,sill:.75,head:2.5,top:.7,board:0x26282b,on:['Main Road','Maynard Road'],shops:['Bayport','Superette','Superette'],
  more(k){k.posts(9828.4,9843.9,1.75,3.5,k.top-3,.22,.42,0xefede6);k.slab(9828.2,9844,2.95,.6,2,0x8f9268);k.flag('Bayport',9828.7,4.4,4.6,.9,WHITE,0x26354f,{size:.6});k.slab(9839.2,9844,3.55,k.top-3.5,.46,0xb4b7ba);for(let i=1;i<7;i++)k.slab(9839.2,9844,3.55+i*1.45,.05,.48,0x94989c);for(let i=1;i<3;i++)k.slab(9839.2+i*1.6-.02,9839.2+i*1.6+.03,3.55,k.top-3.5,.48,0x94989c);k.words('TO LET',9841.6,8.2,.9,2.6,RED,{back:WHITE,out:.6})}}],
 [9900,40,{outline:[[9956.4,12.2],[9916,12.2],[9916,13.2],[9899.4,13.2],[9899.4,12.2],[9862.2,12.2],[9858.1,16.9],[9858.6,24],[9861.7,71.5],[9861.7,92.8],[9861.5,96.7],[9903.5,95.3],[9902.9,76.8],[9909.6,76.7],[9910.2,95.2],[9919.4,94.8],[9956.4,93.3]],cut:[
  // 78 on Main: strips of glass in grey panels, a metal canopy round the corner, and more floors set back under a roof like a wing
  [-1e5,9899.4,{...late,floors:4,high:3.4,wall:0xa3a19d,trim:0x94928e,glass:2.9,top:.2,board:0x6d7276,shops:[' ',' ',' ',' ',' ',' ',' ',' '],on:['Main Road','Maynard Road'],sides:true,more(k){
    if(!k.road&&!k.north)return;let e=[-k.l/2+.9,k.l/2-.9].map(k.at),long=k.road&&k.l>20
    k.band(3.55,.62,4.3,PANEL);k.band(4.17,.62,4.05,0xc6cbcf);k.band(3.5,.05,4.1,0x6d7276);k.posts(-1e5,1e5,1.5,3.57,1.2,.03,4.33,0x9aa1a6,13,4.2)
    for(let y of [6.3,9.9])for(let [a,b] of long?[[9863.4,9881.5],[9884,9898]]:[e])k.glass(a,b,y,1.15,0x26354a,{bay:2.4,frame:0x3a4048,out:.04})
    for(let y of [5.8,7.7,9.4,11.3])k.band(y,.05,.03,0x85837f)
    if(long){k.slab(9884,9899.3,-.1,3.6,.1,0x55575a,18);k.slab(9895,9898.9,.05,3.2,.16,0x9a9890,12)}
    if(k.road&&k.l<8)k.words('78 on Main',k.at(0),4.2,.85,5,0x4a4e53,{out:4.36})}}],
  // the entrance in the middle, set back, with a glass roof
  [9899.4,9916,{...late,floors:3,high:4.4,wall:0x77787a,trim:0x6d6e70,top:.2,shops:false,more(k){if(!k.road)return
    k.glass(9901.3,9907.7,.05,3.35,0x6f8284,{bay:1.6,rows:2,frame:0xb5bcc0});k.slab(9900.9,9908.1,3.5,1.9,.5,PANEL);k.slab(9908.3,9909.7,.05,3.3,.14,0x8a887f,12);k.slab(9910,9916,.4,2.9,.08,0x39444a);k.slab(9910,9916,-.1,.55,.12,0x6d7276)
    k.slab(9899.6,9909.4,5.75,.1,3.4,0xa9c4c2);k.posts(9900.4,9908.6,2.7,5.5,.25,.09,3.3,0x8f999c)
    k.slab(9909.8,9916,3.55,.62,5.3,PANEL);k.slab(9909.8,9916,4.17,.62,5.05,0xc6cbcf)}}],
  // the south end: dark plaster, one strip of windows, and the pink way in
  [9916,1e5,{...late,floors:3,high:4,wall:0x606165,trim:0x57585c,glass:2.9,top:.3,board:0x6d7276,shops:[' ',' ',' ',' ',' ',' '],more(k){if(!k.road)return;let PINK=0xd63f7c
    k.slab(9916,9955.6,-.1,.5,.12,0x55575a);for(let [a,b,c,d] of [[9916,9930.9,9932.6,1],[9956.3,9942.1,9940.4,1]]){for(let [y,o,C] of [[3.55,0,PANEL],[4.17,.25,0xc6cbcf]])k.wing([[a,13.2],[a,8.9+o],[b,8.9+o],[c,12.2+o/2],[c,13.2]],y,.62,C);}
    for(let [a,b] of [[9919,9932.2],[9941.2,9952.6]])k.glass(a,b,7.4,1.25,0x26354a,{bay:2.6,frame:0x3a4048,out:.04});k.slab(9953.4,9955.6,7.2,1.7,.08,0x8a6a66,12)
    for(let s of [9918.4,9932.4,9940.6,9955.9]){k.slab(s-.12,s+.12,4.7,6.9,.3,0x5d6266);k.slab(s-.28,s+.28,11.2,.5,.45,0x6b7074)}
    k.glass(9934,9939,.05,3.3,0x2f363b,{bay:1.7,frame:0xb5bcc0});k.arcade(9932.7,9940.2,0,9.3,.8,[[9934,9939,0,3.35,0]],PINK)
    for(let [a,b,y,h] of [[9932.6,9933.3,0,9.4],[9939.6,9940.3,0,9.4],[9932.6,9940.3,8.75,.65]])k.slab(a,b,y,h,.98,0xe0528a);k.words('hc',9935.6,6.75,1.75,1.75,0x33343a,{out:.84});k.line([[9938.05,6.95],[9937.75,7.2],[9937.35,6.95],[9936.95,7.2],[9936.7,6.95],[9937.4,6.3],[9938.05,6.95]],.17,WHITE,.88,.1)}}]],
  over:[[[[9866.5,14.4],[9863.8,18.6],[9866,62],[9894.5,62],[9894.5,14.4]],7,{...late,high:3.62,wall:0xacaaa5,trim:0x9b9995,kind:3,bay:2.6,frac:.97,sill:1.1,head:2.35,top:.1,shops:false,sides:true,more(k){k.band(k.top+.05,.3,1.9,0xd3d6d8,13,1.2);k.band(k.top-.25,.3,.12,0x3a4048)}}]]}],
 [9958,20,{fresh:true,outline:[[9955.8,8.9],[9959.8,8.9],[9963.6,12.6],[9963.9,43],[9956.2,43]],...old,floors:2,high:5.6,wall:0x4f6ba0,trim:0x4f6ba0,top:2,cornice:.05,shops:false,sides:true, // 110 on Main: a bank of the 1920s, with a hall as high as two storeys
  more(k){if(k.north)return;k.stone(-.1,1.8,.13);k.all(1.72,.14,.2,WHITE);k.band(7.2,.18,.22,WHITE,13,1.1);k.band(k.top-.35,.42,.6,WHITE,13,1.1);k.band(k.top+1.86,.18,.24,WHITE,13,1.1)
   for(let i=0;i<9;i++)k.all(2.35+i*.55,.045,.04,WHITE)
   if(k.l>4.6&&k.l<7){let P=p=>p.map(([q,y])=>[k.at(q),y]);k.part(0,.02,0,3.9,2.7,.24,WHITE);k.part(0,.1,.1,3.55,1.9,.18,0x23272b);for(let q=-.8;q<.9;q+=.16)k.part(q,.2,.1,3.5,.03,.03,0x55595d)
    let p=Array.from({length:13},(_,i)=>[1.95*cos(PI*i/12),4.35+2.3*sin(PI*i/12)]);k.shape(P(p),0x1d2126,.09,13,.07);for(let i=1;i<12;i++){let a=PI*i/12;k.line(P([[2*cos(a),4.4+2.35*sin(a)],[2.7*cos(a),4.4+2.75*sin(a)]]),.06,WHITE,.08,.04)}k.shape(P([[-.22,6],[.22,6],[.3,7.1],[-.3,7.1]]),WHITE,.2)
    k.words('SPARROW',k.at(.2),5.1,.6,2.9,WHITE,{back:0x2a9a98,out:.3});k.words('110',k.at(0),k.top+1.35,.62,1.4,WHITE,{out:.12});k.words('On Main',k.at(0),k.top+.72,.42,1.8,WHITE,{out:.12,face:1});k.windows([k.at(0)],7.65,1.7,2.35,{panes:[4,5],rim:.16});return}
   if(k.road){k.part(0,.02,1.9,4.9,2.7,.12,WHITE);k.windows([k.at(0)],2.3,1.7,4.1,{panes:[3,5],rim:.1,bar:0x2b2f33,from:.12});k.part(0,.02,6.95,.3,3.4,.5,WHITE);let c=k.at(0),q=Array.from({length:9},(_,i)=>[c-1.7*cos(PI*i/8),7.25+1.05*sin(PI*i/8)]);k.shape(q,0x4f6ba0,.3);k.line(q,.18,WHITE,.5,.4);k.windows([c],8.75,1,1.5,{panes:[3,3],rim:.14});return}
   let S=inWall(k,3.9);k.windows(S,2.5,1.15,3.5,{arch:true,panes:[2,4],rim:.18,bar:0x2b2f33});k.rail(-1e5,1e5,2,.8,.3,0x1f2326);k.windows(S,7.75,1.15,1.95,{panes:[3,4],rim:.13})}}],
 [9985,20,{outline:[[9975.4,12.2],[9978.8,8.6],[9994,8.4],[9994,32],[9975.6,32]],...late,floors:1,high:4.6,wall:0x44527a,trim:0x44527a,top:.05,board:0xe9a81e,on:['Main Road','Millbank Road'],glass:2.45,shops:[' '],sides:true, // Cash Converters: the way in is cut out of the corner, and the floor above stands over it
  more(k){let Y=0xffb21c,B=0x17304f,W=0x4b66a4;if(k.south)return
   if(!k.road&&k.l<7){k.posts(-1e5,1e5,.17,.1,2.35,.045,.12,Y);k.all(2.4,.12,.14,Y);return}
   if(!k.road)return
   for(let s of [9979.1,9982.7,9987,9990.6,9993.8])k.slab(s-.11,s+.11,.1,2.5,.14,Y)
   k.wing([[9975.4,8.1],[9978.8,8.7],[9975.5,12.1]],.02,.03,0xe6e6e2);k.wing([[9975.2,8],[9994,8],[9994,31.9],[9975.7,31.9]],4.55,5.75,W,8)
   k.facing([9975.2,8],[9994,8],[9985,0],u=>{u.all(8.7,.2,.12,Y);u.all(10.12,.2,.18,Y);u.bullnose(-1e5,1e5,5.5,2.5,B,{fall:.28,r:1.5,ribs:.42,under:0x6b5526});u.all(2.5,.95,.5,Y)
    for(let s of [9977.55,9983.5,9989.5]){u.slab(s-.7,s+.7,6.05,1.2,.05,0x3f5690);u.slab(s-.8,s+.8,7.25,.1,.14,Y)}
    u.words('cash',9979.4,2.96,.62,1.5,0x8a2a1c,{out:.56});u.words('converters',9977.1,2.94,.5,2.7,WHITE,{out:.56});u.words('cash converters',9988.4,2.96,.55,4.4,0x8a2a1c,{out:.56});u.flag('cash converters',9975.35,6.1,4.9,1.35,0x8a2a1c,Y,{size:.62})})
   k.facing([9975.2,8],[9975.7,31.9],[9970,20],u=>{u.all(8.7,.2,.12,Y);u.all(10.12,.2,.18,Y);u.bullnose(-1e5,1e5,5.5,1.6,B,{fall:.28,r:1,ribs:.42,under:0x6b5526});u.all(2.5,.95,.5,Y);for(let q of [-8,-2.5,3,8.5]){u.slab(q-.7,q+.7,6.05,1.2,.05,0x3f5690);u.slab(q-.8,q+.8,7.25,.1,.14,Y)}})}}],
 [9997,20,{set:8.3,ends:[9994,10002],...old,floors:1,high:5,wall:0x2f6a45,trim:0x2f6a45,top:.5,cornice:.05,board:0x23563a,shops:[' '],more(k){k.slab(9994.1,10001.9,3.4,.3,2.3,WHITE);k.slab(9994.1,10001.9,3.7,.12,2.36,0xe0782a);k.slab(9994.2,10001.8,4.05,1.25,.2,0x23563a);k.words('KEKKEL EN KRAAI',9998,4.65,.7,6.2,WHITE,{out:.26})}}],
 [10010,20,{set:8.4,ends:[10002,10032.4],cut:[
  [-1e5,10013,{...late,floors:2,high:4.2,wall:0x6a6e72,trim:0x5a5e62,top:.3,board:BLACK,shops:['Going Under'],more(k){for(let i=0;i<13;i++)k.slab(10002.2,10012.8,4.5+i*.32,.16,.18,0x9fa3a6);k.slab(10002.1,10013,3.4,.45,2.2,BLACK);k.words('GOING UNDER',10007.5,4,.6,5,RED,{out:2.26,back:BLACK})}}],
  [10013,10020,{...late,floors:2,high:4.2,wall:0xc9c5ba,trim:0xb9b5aa,kind:1,bay:2.2,frac:.55,top:.3,board:0x2f6fae,shops:['Novelties'],more(k){k.slab(10013.1,10019.9,3.4,.35,2.2,0xd6d2c8)}}],
  [10020,1e5,{...late,floors:2,high:4.2,wall:0x3a3d42,trim:0x33363a,kind:3,bay:3,frac:.9,top:.5,board:0x33363a,shops:[' ',' '],more(k){for(let s of [10021.2,10025.1,10029])k.awning(s-.9,s+2.3,4.1,1,1.5,WHITE);k.columns(10020.4,10032,3.8,1.9,4,.12,BLACK);k.slab(10020.1,10032.3,4,.4,2.1,0x33363a)}}]]}],
 [10042,20,{set:8.6,ends:[10032.6,10051],...late,floors:2,high:4.6,wall:0x55606a,trim:0x4a545d,kind:3,bay:3,frac:.9,top:.5,board:RED,shops:['Jumbo','Jumbo','Rage'], // 130 on Main: round arches on slim piers
  more(k){let n=5,w=18/n;k.slab(10032.8,10050.8,4.35,.2,3.1,0x55606a);k.arcade(10032.8,10050.8,0,5,3.45,Array.from({length:n},(_,i)=>[10032.8+i*w+.22,10032.8+(i+1)*w-.22,0,2.6,1.55]),0x5f6b76,{from:3.05});k.slab(10032.8,10042.6,5,1.1,3.4,0xd8762c,13,.02);k.slab(10042.6,10050.8,5,1.1,3.4,0x26304a);k.words('130 On Main',10036.8,5.5,.6,4.6,0x2f4f9e,{out:3.46});k.words('RAGE MAN',10045,5.5,.6,3.4,WHITE,{out:3.46});k.words('RAGE',10049,5.5,.5,1.8,WHITE,{out:3.5,back:RED})}}],
 [10062,20,{set:8.6,ends:[10051.2,10073.6],...late,floors:2,high:4.7,wall:0xb3bfcb,trim:0x93a1b0,kind:1,bay:3.6,frac:.5,top:.3,board:0xb9c1c9,glass:2.7,shops:[' ',' ',' ',' '], // a balcony on block columns, blue below
  more(k){k.slab(10051.4,10073.4,4.4,.95,3.5,0x9fb0c2);for(let s of [10051.9,10059,10066.1,10073]){k.slab(s-.4,s+.4,5.35,1.75,3.52,0x93a5b8,13,2.72);k.slab(s-.48,s+.48,7.1,.14,3.6,0xaab8c6,13,2.64)}k.columns(10051.5,10066.5,7.1,3.08,4.4,.4,0x93a5b8,{square:true,foot:0x3f73ad,footHigh:2.2});k.columns(10072.6,10073.4,3,3.08,4.4,.4,0x93a5b8,{square:true})
   k.rail(10051.4,10073.4,5.4,1.05,3.4,0xc9ccce);k.slab(10051.4,10073.4,6.42,.07,.1,0xb9bcbe,13,3.35);for(let [a,b] of [[10068.3,10073.2],[10062.7,10067.3]]){k.slab(a,b,.05,2.75,.14,0x9a9ea1,6);k.slab(a,b,2.7,.3,.3,0xaab2b8)}k.slab(10067.4,10068.2,0,2.9,.16,0x2b2d30);k.words('SALE',10067.8,2.2,.5,.42,0xd8583a,{upright:true,out:.2});k.words('GOOD PRICE',10069.6,3.4,.5,3.4,0x3f73ad,{out:.24});k.words('RAGE',10059.6,3.2,.45,1.8,WHITE,{back:RED,out:.3})}}],
 [10082,20,{set:9,ends:[10074.4,10091],...late,floors:1,high:4.9,wall:0xe9e7e1,trim:0xd9d6cf,top:.7,board:YELLOW,on:['Main Road','Piers Road'],shops:['Superette','Loans','Cellular'],more(k){k.slab(10074.5,10090.9,3.5,.4,2.4,0xe9e7e1);k.words('SUPERETTE',10078.5,4.6,.8,5,0x27407c,{back:0xf0d02c});k.words('LOANS',10086.5,4.6,.8,3.4,0xf0d02c,{back:0x27407c})}}],
]

// buildings that are only a canopy in the aerial pictures
const GONE=[[10004,-7],[9750,15]]
const kerb=s=>s<9625?-4.2:s<9680?-4.55:-5.05
const PIECES=[
 ...seq(9598.5,9764,4.9).map(s=>T_.bollard(s,kerb(s)-.5,0xe9e7e0,.95,.1)),
 T_.post(9975.45,8.25,4.6,0x44527a,.17),T_.sign(9696.6,-5.5,-1),T_.sign(9708.4,4.6),T_.sign(9983,5.2),T_.sign(9998.5,-5,-1),T_.sign(10036,-7.4,-1),
 T_.bin(9895.2,5.4),T_.bin(9915.5,-4.4),T_.bin(9806,-5.2),...[[9876.5,6.6],[9894.7,6.9],[9902.3,7.2],[9932.8,6.5],[9938.7,6.2],[9947.6,6.2]].map(q=>T_.pot(...q)),
 // the little pointed roof on the round corner of the mall
 road.placed(9603,-21,14,({x,z,g})=>{let {level,turned}=CITY.mason;level(g);turned('trim',x,z,[[2.5,6.8],[2.5,8.7],[2.85,8.75],[2.85,8.95],[.05,13.4]],14,0x8b949c)}),
 // the traders along the pavement
 ...[[9787.5,'tent',0x2d6b45],[9790.4,'tent',0x2f3235],[9793.4,'umbrella',0x2c5d3c],[9797,'tent',0x1f3f38],[9800.2,'tent',0xc0352c],[9803.2,'tent',0xc0352c]].map(([s,kind,c])=>T_.stall(s,-6.05,kind,c,2.6,1.9)),T_.stall(9857,-6.4,'sheet',0x1f4a35,3.2,2),
 ...[[10021,'sheet',0x3a6f9e],[10025,'umbrella',RED],[10035.5,'sheet',0x5b7a4a],[10041,'sheet',0x2f5f8e],[10044.5,'tent',0x2f6a4a],[10050,'sheet',0x3a5f86],[10062.5,'umbrella',0x2c5d3c],[10066,'sheet',0x8a8272]].map(([s,kind,c])=>T_.stall(s,s<10030?-6.6:-8.4,kind,c,2.8,1.9)),
 // a raised path behind a low white wall, under big trees, and the hedge as far as the driveway
 ...T_.palisade([[9586,24],[9586.5,14],[9630.8,13.8]],0x4a5055,1.9),...T_.wall([[9586.6,14],[9586.9,7],[9588.2,6.35],[9612.5,6.35]],.95,WHITE),...T_.wall([[9617,6.2],[9630.6,6.1],[9630.8,13.8]],1,WHITE,{pillars:true}),
 // the overgrown plot north of the old factory, behind steel palings, with its gate in the driveway
 ...T_.palisade([[9635.4,49],[9634.2,7],[9664.5,7],[9665.5,60],[9636,62],[9635.7,53]]),...T_.palisade([[9635.4,49],[9635.7,53]],0x7d868c,1.8),
 ...[[9869.3,7.1],[9880.2,7.3],[9888.1,6.6],[9897.5,6.4],[9912.7,8.2],[9923.5,7],[9930.4,6.6],[9941.8,6.5],[9952.5,6.9]].map(q=>T_.guard(...q))]
const TREES=[...[[9861.5,7,9.5,6.6],[9869.3,7.1,8.4,6],[9880.2,7.3,8.2,6],[9888.1,6.6,8,5.6],[9897.5,6.4,7.6,5.2],[9912.7,8.2,7.6,5.4],[9923.5,7,7,4.6],[9930.4,6.6,5.6,3.8],[9942,6.9,3.1,2.7],[9952.3,7.3,8.6,5],[10053,-9,5.6,4]].map(t=>[...t,YOUNG]),
 [9610,-6.8,3.2,3.4,DENSE],...[[9588,10.5,9,8],[9594.5,9,11,9],[9601,11,12,10],[9608,9.2,11,9],[9615,11,12,9.5],[9622.5,10.5,10,8.5],[9592,18,10,9],[9601,19,11,10],[9611,18,10,9],[9621,18.5,10,9]].map(t=>[...t,DENSE]),...seq(9618,9630,2).map(s=>[s,7.3,1.9,1.9,DENSE]),
 ...[[9638,10,9,8],[9645,12,8,7.5],[9653,10.5,9.5,8.5],[9661,12,8,7],[9640,22,8,8],[9650,26,7,7],[9659,24,8,8],[9643,38,9,9],[9656,40,8,8],[9640,52,9,9],[9654,54,9,8]].map(t=>[...t,DENSE])]
const LAMPS=[[9602.3,6.9],[9644.5,5.6],[9690,8],[9733,7],[9766.4,-5.9],[9818.3,-4.95],[9860,-4.95],[9899,-4.95],[9944.5,5.35],[9997.4,-5.1],[10034,-7.3],[10050.8,5.3],[10088,5.3]]
// minibus taxis wait in the lay-bys, two and a half metres deep, across from the mall
const CARS=[[9676,6,-1,'taxi'],[9682.5,6,-1],[9689,6,-1,'taxi'],[9718.5,5.25,-1,'taxi'],[9725,5.25,-1,'taxi'],[9731.5,5.25,-1,'taxi'],[9738,5.25,-1]]
road.build({areas:['wynberg','kenilworth'],rows:ROWS,gone:GONE,pieces:PIECES,trees:TREES,lamps:LAMPS,cars:CARS,
 paved:[[9600,9632,5,12],[9666,9772,-60,68],[9772,10092,-60,66]],plain:[[9585,9632,-60,34],[9632,10096,-62,66]],
 lines:[[9785,9841,4.25,2],[9785,9841,-4.05,2],[9853,9897,-4.05,2],[9892,9897,4.25,2],[9904,9947,-3.25,2],[9904,9947,4.45,2],[9953,9967,-4.3,2],[9953,9967,4.3,2],[9977,10026,-4.3,2],[9977,10026,4.3,2],[10034,10080,-6.45,2],[10034,10080,4.45,2]],
 colours:{'PEP':['#1f5fae','#ffffff'],'Markham':['#202225','#ffffff'],'Refinery':['#eceae4','#202225'],'Sportscene':['#202225','#ffffff'],'Hungry Lion':['#c22f2b','#f2c23a'],'Vodacom':['#c9252c','#ffffff'],'Renegade':['#4a4e53','#ffffff'],'Jet':['#3a3d40','#e4e6e8'],"McDonald's":['#3b3f44','#ffffff'],
  'Ahmed Repairs':['#2f5f9e','#ffffff'],'Bonnie Home':['#c22f2b','#ffffff'],'Traders':['#e8b52c','#5b3f1e'],'Studio 88':['#c22f2b','#ffffff'],'ZE Africa':['#c22f2b','#ffffff'],'Home & Toys':['#e8b52c','#3a3d40'],'Cash Loan':['#4c5054','#e8d9a0'],
  'Clicks':['#1f5fae','#ffffff'],'Power Fashion':['#c22f2b','#ffffff'],'Webbers':['#5b4032','#e9e2d2'],'Wata Photos':['#f1f0ec','#c22f2b'],'Debonairs':['#2a2c2f','#ffffff'],'Fashion Fusion':['#202225','#ffffff'],"Rabia's":['#2b4fa8','#ffffff'],'PostNet':['#c22f2b','#ffffff'],'Old Mutual':['#8c8070','#f1f0ec'],'Choice':['#c22f2b','#ffffff'],'Cell Tek':['#27407c','#ffffff'],'Bayport':['#26354f','#ffffff'],'78 on Main':['#33373b','#ffffff'],
  'Going Under':['#202225','#d8392f'],'Novelties':['#2f6fae','#ffffff'],'Jumbo':['#c22f2b','#ffffff'],'Rage':['#c22f2b','#ffffff'],'Good Price':['#3f6f9e','#ffffff'],'Loans':['#27407c','#f0d02c']}})
}
