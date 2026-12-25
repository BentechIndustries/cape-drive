'use strict' // keeps the names of the functions below out of the game's own
// Main Road through Wynberg, read off Street View of October 2026 by eye: storeys, colours, windows, shops, canopies, columns
// and trees. The pictures were only looked at. Heights are estimates. Names are plain lettering, never the shops' own signs.
// The tools are those of city/street-kit.js. A place s along the road is, within two metres, the z of the game; d is above
// zero on the side of Maynardville and Wynberg Village, below it on the side of the railway.
{
const {PI,cos,sin,max,min,round,floor,abs}=Math
const road=CITY.streetKit([[7763.3,9550.7],[7771,9576],[7772.8,9582.4],[7775.6,9593.9],[7783.6,9633.5],[7787.1,9666.4],[7787.7,9689.8],[7787.6,9700],[7787.4,9716.4],[7783.8,9816.2],[7783,9847.6],[7780.1,9922.7],[7776.3,10034.2],[7774.6,10078.9],[7773.8,10090.9],[7772.7,10101.2],[7772.3,10106.7]],9547.4)
const {spot,things:T_}=road
const base={brick:false,flat:true,rails:false,cover:0,kind:0,pipes:false,glass:2.75},old={...base,look:'main',dark:0},late={...base,look:'late',dark:1},flats={...base,look:'flats',dark:0}
const WHITE=0xf1f0ec,CREAM=0xe4dfd0,CHARCOAL=0x3b3f44,BLACK=0x202225,RED=0xc22f2b,BRICK=0x9c5a44,GREY=0x9aa0a6,BLUE=0x2b5fa8,YELLOW=0xe8b52c,GREEN=0x2f8a4a,GLASS=0x2a333b
const seq=(a,b,gap)=>Array.from({length:floor((b-a)/gap+.001)+1},(_,i)=>a+i*gap)
// places in a wall that does not face the road, evenly spread
const inWall=(k,gap,end=1.2)=>{let n=max(1,round((k.l-end*2)/gap));return Array.from({length:n},(_,i)=>((i+.5)/n-.5)*(k.l-end*2))}
// a Cape Dutch gable: its white coping over a wall of the building's colour. [half width, height] from the shoulder to the top
const curl=(k,s,y,pts,wall,trim,{out=.06,w=.28}={})=>{let p=[...pts.map(([a,h])=>[s-a,y+h]),...pts.slice(0,pts.at(-1)[0]<.05?-1:undefined).reverse().map(([a,h])=>[s+a,y+h])];k.shape(p,wall,out,8,.35);k.line(p,w,trim,out+.05,.42)}

const ROWS=[
 // ================================================ the railway side
 [9680,-30,{outline:[[9591.5,-19.5],[9592.8,-13.4],[9597,-9.2],[9603,-8],[9662,-8],[9662,-10],[9676.4,-10],[9676.4,-8],[9714.5,-8],[9714.5,-12.4],[9767.6,-12.4],[9770.3,-17],[9770.1,-61.5],[9767.5,-82],[9716.3,-78],[9690,-80],[9690,-96.6],[9700,-100],[9700,-117],[9674,-120],[9666,-117],[9633,-115],[9614.4,-116.6],[9609.3,-110.6],[9601.5,-77.6],[9595,-52.6],[9591,-28.5]],cut:[ // Maynard Mall: brick arches on piers, two storeys high, under a grey band of names
  [-1e5,9714.4,{...base,floors:2,high:4.6,look:'late',brick:true,wall:BRICK,trim:0x8b9196,top:.35,shops:false,sides:true,
   more(k){
    if(!k.road){k.all(k.top-1.6,1.9,.12,GREY);return}
    k.slab(9560,9662,k.top-1.55,1.9,.56,GREY);k.slab(9676,9715,k.top-1.55,1.9,.56,GREY)
    for(let [s0,s1,n] of [[9604.6,9662,7],[9676.4,9714.4,5]]){let w=(s1-s0)/n,S=Array.from({length:n},(_,i)=>s0+(i+.5)*w)
     k.arcade(s0,s1,0,k.top-1.5,.5,S.map(s=>[s-w/2+.55,s+w/2-.55,0,5.7,1]),BRICK,{brick:true})
     for(let s of S){k.windows([s-2.2,s,s+2.2],4,1.8,1.95,{glass:0x20282c,frame:0x2f5a48,rim:.05,panes:[2,3]});k.rail(s-w/2+.55,s+w/2-.55,.05,1.15,.34,0x2b2e32);k.shape([[s-.4,6.6],[s+.4,6.6],[s+.5,7.25],[s-.5,7.25]],0x7d858c,.58)}
     for(let i=0;i<=n;i++)for(let j=0;j<5;j++)k.slab(s0+i*w-.54,s0+i*w+.54,3.9+j*.38,.2,.54,0x93a1ae)}
    // the lower part between them, with a row of windows and panels above
    k.windows(seq(9663.5,9675.2,1.95),4.1,1.5,1.7,{glass:0x20282c,frame:0x2f5a48,rim:.05,panes:[2,3]});for(let s of seq(9662.5,9676,1.95))for(let j=0;j<5;j++)k.slab(s-.2,s+.2,4+j*.36,.2,.12,0x93a1ae)
    for(let i=0;i<7;i++)k.slab(9662.2+i*2,9664.2+i*2,k.top-1.5,1.8,.1+i%2*.02,[GREY,0x86bf3f,0xb6bcc1,0x86bf3f,GREY,0xb6bcc1,0x86bf3f][i])
    k.slab(9663,9675.6,.2,2.9,.08,0x1d1f22);k.words('PEDROS',9672,1.7,.7,3.6,0xe9e6de,{out:.1});k.words('FLAME GRILLED CHICKEN',9667,1.9,.45,5,0xd8752a,{out:.1})
    let y=k.top-.6;for(let [t,s,w,c,b] of [['BEARES',9632.6,4.6,WHITE,0x2c5a56],['OK FURNITURE',9640.8,5,RED,WHITE],['MR PRICE',9650,4.8,WHITE,RED],['RUSSELLS',9658.4,5.8,YELLOW,0x2566b8],['JUMBO',9681,3.6,WHITE,RED],['CAPITEC',9688.5,4,WHITE,0x1f5f86],['SANLAM',9696,3.6,WHITE,0x2b74b8],['NEDBANK',9705,5,WHITE,0x1e6b45]])k.words(t,s,y,.72,w,c,{out:.72,back:b})}}],
  [9714.4,1e5,{...late,floors:1,high:5.4,wall:0xaeaca5,trim:0x9b9993,top:.15,board:0x3a3d40,shops:['PEP','PEP','Markham','Refinery','Sportscene','Hungry Lion','Vodacom'],
   more(k){if(!k.road)return // a covered way along the shops, behind flat arches on brick piers
    let n=8,w=(9767.4-9714.8)/n,p=i=>9714.8+i*w
    k.slab(9714.8,9767.4,4.95,.4,3,0xb9b7b0);k.arcade(9714.8,9767.4,0,5.3,3.2,Array.from({length:n},(_,i)=>[p(i)+.45,p(i+1)-.45,0,3.7,.35]),0xb9b7b0,{from:2.6})
    for(let i=0;i<=n;i++)k.slab(max(9714.9,p(i)-.5),min(9767.3,p(i)+.5),0,3.3,3.28,BRICK,'brick',2.54)
    for(let [t,i,wd,c,b] of [['PEP',.5,2.6,WHITE,0x1f5fae],['MARKHAM',2,3.8,WHITE,BLACK],['REFINERY',3,3.8,BLACK,WHITE],['SPORTSCENE',4,4.2,WHITE,BLACK],['HUNGRY LION',5,4.4,0xf2c23a,RED],['VODACOM',6.9,4,WHITE,0xc9252c]])k.words(t,p(i)+w/2,4.62,.5,wd,c,{out:3.32,back:b})}}]],
  over:[[[[9715.5,-17],[9768.5,-18.5],[9768.5,-60],[9716,-76]],2,{...late,high:4.6,wall:0x9da5ac,trim:0x8d959c,top:.4,shops:false,sides:true,more(k){k.all(5,k.top-4.6,.06,0xa3abb2,12);if(k.road){for(let i=0;i<9;i++)k.slab(9718,9728,6.2+i*.28,.12,.16,0x737b82);k.words('ACKERMANS',9736,7.6,1.1,7,WHITE,{back:GREEN})}}}],
   [[[9722,-14.6],[9740,-14.6],[9740,-20.5],[9722,-20.5]],1,{...late,high:15.4,wall:0xb4bbc1,trim:0x8d959c,top:.2,shops:false,sides:true,more(k){k.all(5.2,k.top-5.2,.06,0xb4bbc1,12);k.all(k.top-.5,.5,.14,0x7f878e);let s=k.road?9733:0;if(k.north)return;k.words('MM',s,11.4,1.9,k.road?6:4,0x5fb54a,{out:.24,back:BLACK});k.words('ZONE FITNESS',s,8.2,.95,k.road?8:4.8,0x1f3b26,{back:0x6cc04a})}}],
   [[[9750,-13.4],[9769,-13.4],[9769.8,-19.5],[9750,-19.5]],1,{...late,high:15.8,wall:0xc3c9cd,trim:0x8d959c,top:.2,shops:false,sides:true,more(k){k.all(5.2,k.top-5.2,.06,0x8d959c,12);let s=k.road?9760:0,w=min(9,k.l-.6);if(k.north)return
     k.all(k.top-.35,.5,.2,WHITE);k.part(-k.l/2+.3,.02,5.4,k.top-5.4,.6,.16,WHITE);k.part(k.l/2-.3,.02,5.4,k.top-5.4,.6,.16,WHITE)
     k.part(k.a(s),.05,8,4,w-.8,.14,BLACK);k.words('MM',s,10.6,1.7,w*.6,0x5fb54a,{out:.24});k.words('MAYNARD MALL',s,8.8,.55,w*.78,WHITE,{out:.24})}}]]}],
 [9798,-20,{outline:[[9781.2,-13.6],[9785.8,-8.3],[9815,-8.3],[9812.5,-81.5],[9780.9,-76.2],[9780.4,-22.3]],...late,floors:1,high:5.2,wall:0x8f8475,trim:0x7f7567,top:.15,board:0x2b2d30,shops:['Renegade','Renegade','Jet','Jet','Jet'],sides:true,
  more(k){if(!k.road&&!k.north)return;let e=k.road?[9779,9815]:[-1e5,1e5] // a deep band of pebble concrete over the pavement
   k.slab(...e,3.3,1.95,2.1,0xa39480,18);k.posts(...e,1.5,3.32,1.9,.05,2.13,0x7b705f,13,2);k.slab(...e,3.2,.12,2.16,0x6d6459)
   k.words('RFO',9789.2,4.3,.9,2.6,WHITE,{out:2.2,back:0x4a4e53});k.words('JET',9806,4.3,1.15,3.6,0xe4e6e8,{out:2.2})}}],
 [9820,-20,{set:7.7,ends:[9815,9826.5],...late,floors:2,high:4.7,brick:true,wall:0xa8452f,trim:0x8f3a28,top:.3,board:0x4c5054,shops:['Clothing','Clothing'], // 69 on Main
  more(k){k.slab(9815,9826.5,3.6,2,2.2,0x969a9d);for(let y of [3.85,4.25,4.9,5.25])k.slab(9815,9826.5,y,.07,2.23,0x2f3235);k.slab(9815,9826.5,3.1,.5,2.05,0x8d9194,12);k.words('AMERICAN CLOTHING',9823.4,4.6,.85,5.4,WHITE,{out:2.32,back:0x7c8084})
   k.words('69',9818.6,7.6,.8,1.1,0xd9d4cc,{out:.12});k.words('on Main',9818.6,6.9,.5,2.2,0xd9d4cc,{out:.12,face:1});k.posts(9815.3,9826.2,1.1,k.top-1,.35,.12,.08,0x7e3323)
   k.flag('69 ON MAIN',9826.1,6.2,4.6,1,0xd8d9da,0x4d555d,{size:.5})}}],
 [9834,-20,{set:7.9,ends:[9826.5,9841.7],...old,floors:2,high:3.75,wall:CHARCOAL,trim:CHARCOAL,top:.1,cornice:.05,board:CHARCOAL,glass:2.7,shops:["McDonald's","McDonald's"],sides:true, // an old gabled house, charcoal and white
  more(k){
   if(!k.road){k.all(k.top-.1,.3,.12,WHITE);if(k.south)k.windows(inWall(k,3.6),5.1,1.1,1.6,{panes:[3,4],shape:'hood'});return}
   k.slab(9831.8,9832.7,0,k.top+1.35,.3,WHITE);k.slab(9831.6,9832.9,k.top+1.35,.25,.42,WHITE)
   // the low part with its curly parapet, the high one with its gable
   curl(k,9829.2,k.top,[[2.55,0],[1.9,.45],[1.05,.7],[.55,.6],[.25,1],[0,1.1]],CHARCOAL,WHITE,{w:.2})
   curl(k,9837.2,k.top,[[4.4,.9],[1.75,3.35],[1.5,3.45],[1.4,3.95],[.85,4.45],[0,4.65]],CHARCOAL,WHITE,{w:.26})
   k.words('34',9837.2,k.top+3.75,.75,1.05,WHITE,{out:.14,face:1});for(let i=0;i<7;i++)k.slab(9836.1+i*.32,9836.4+i*.32,k.top+3.05+.09*(i-3)**2*.6,.16,.18,WHITE)
   k.windows([9837.2],k.top+1.15,.85,1,{glass:0x4b5157,panes:[1,5],shape:'pediment'});k.windows([9834.7,9839.7],5.2,1.15,1.65,{panes:[3,4],shape:'pediment'});k.windows([9829.2],5.3,.85,1.15,{panes:[3,3],shape:'pediment'})
   k.slab(9826.6,9832,3.3,1.15,2.9,CHARCOAL);k.slab(9832,9841.6,4.05,.3,2.95,WHITE);k.slab(9832,9841.6,3.35,.7,2.8,CHARCOAL)
   k.columns(9826.6,9841.6,4.85,2.7,3.35,.21,WHITE,{square:true,foot:CHARCOAL,footHigh:1.1,head:true})
   k.finial(9827,4.45,.62,WHITE,'urn',2.7);k.finial(9831.6,4.45,.62,WHITE,'urn',2.7);k.finial(9836.7,4.35,.45,WHITE,'ball',2.7);k.finial(9841.2,4.35,.45,WHITE,'ball',2.7)}}],
 [9900,-30,{outline:[[9854,-8.3],[9895.9,-8.3],[9895.9,-7.4],[9917.2,-7.4],[9913.2,-67],[9895,-65.8],[9895.4,-60.5],[9872.8,-58.9],[9874.5,-34.5],[9861.6,-33.6],[9861.1,-40.1],[9865.7,-40.4],[9864.1,-64.8],[9849.8,-63.8]],cut:[
  [-1e5,9875,{...late,floors:2,high:4,wall:0xcdb894,trim:0xb9a581,top:.9,board:0x3a3d40,shops:['Ahmed Repairs','Bonnie Home','Bonnie Home'],
   more(k){k.glass(9854.3,9874.8,4.9,1.75,0x3a2f29,{bay:1.7,rows:1,frame:0x6b4a38,out:.1});k.posts(9854,9875,.6,6.75,2.1,.03,.03,0xb39f7c);k.slab(9854,9875,3.35,.8,2.4,0xc9b490);k.words('TO LET',9862,7.5,.6,2.6,RED,{back:WHITE})}}],
  [9875,9895.9,{...late,floors:2,high:4,wall:0xb7b5ae,trim:0xa5a39c,top:.2,board:0x8f8d86,shops:['Traders','Traders',' ',' '],
   more(k){k.glass(9875.2,9895.7,6.05,1,0x3a444c,{bay:1.7,frame:0x55595c,out:.08});k.slab(9875,9895.9,7.1,1.4,1,0xc3c1ba);k.awning(9875,9895.9,5.9,.85,2.4,0xb1afa8,13,1.25);k.slab(9875.4,9885,3.85,1.1,2.44,YELLOW);k.words('TRADERS',9880,4.4,.55,3.6,0x6b4a22,{out:2.5});k.words('FASHION',9890.5,4.45,.6,2.6,WHITE,{out:2.5,back:0x27407c});k.words('FASHION WAREHOUSE',9890.6,3.3,.55,8,RED,{out:.3,back:WHITE})}}],
  [9895.9,1e5,{...old,floors:2,high:4.7,wall:CREAM,trim:CREAM,top:.7,cornice:.05,shops:false,sides:true, // Brito's, in an old bank
   more(k){if(k.north)return;let S=k.road?[9900.3,9904.4,9908.5,9912.6]:inWall(k,4.1,1.9),P=k.road?[9898.3,9902.35,9906.45,9910.55,9914.7]:Array.from({length:S.length+1},(_,i)=>(i/S.length-.5)*(k.l-1))
    k.stone(-.1,1.65,.14);k.all(1.55,.16,.24,0xb59a78)
    for(let p of P){k.pilaster(p,1.7,k.top-2.3,.72,.3,0xeae6da,{});k.part(k.a(p),.3,k.top-1.15,.35,.86,.16,0xf0ece0)}
    k.all(k.top-.6,.45,.4,0xeae6da);k.all(k.top-.15,.3,.85,0xefebdf);k.all(k.top+.15,.5,.2,CREAM);for(let p of P)k.finial(p,k.top+.65,.42,0xb9b6ab,'spike',.1)
    if(k.road)for(let s of [9896.9,9916.1])for(let i=0;i<14;i++)k.slab(s-.75+i%2*.12,s+.75-i%2*.12,1.7+i*.5,.47,.2,[0xa88a63,0x977853,0xb59a74][i%3],18)
    k.windows(S,1.95,1.35,2.45,{arch:true,glass:GLASS,frame:0xd9d4c6,rim:.16,panes:[2,3],bar:0x2f3438});k.windows(S,5.6,1.5,2,{glass:0x24303a,frame:0x3a4147,rim:.06,panes:[4,4]})
    if(k.road)k.flag("Brito's",9896.2,4.2,4.6,.95,WHITE,0x1f3f9a,{size:.7});else k.words("BRITO'S",0,4.75,.6,3.2,WHITE,{back:0x1f3f9a})}}]]}],
 [9938,-20,{outline:[[9928.2,-13],[9932,-8.4],[9947.4,-8.4],[9946.5,-46.5],[9928.1,-46]],...late,floors:1,high:4.9,wall:0xeeede9,trim:WHITE,top:.1,board:RED,shops:['Studio 88','Studio 88','Studio 88'],sides:true,
  more(k){if(!k.road&&!k.north)return;k.all(3.55,.55,2.3,WHITE);if(k.road){if(k.l>8)k.columns(9932.4,9947.2,4.7,2.2,3.6,.15,RED);k.all(.1,.5,.06,RED)}},
  over:[[[[9931,-13.5],[9947.3,-13.5],[9946.6,-46],[9930.4,-45.6]],2,{...late,high:4.6,wall:0xf0efec,trim:WHITE,top:.4,shops:false}]]}],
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
 [9704,14,{set:10.9,...late,floors:1,high:4.9,wall:0x2a2c2f,trim:0x3a3d40,top:.1,board:0x7a3b2c,shops:['Debonairs'],more(k){k.slab(9699.7,9708.7,3.45,.85,3.6,WHITE);k.words('DEBONAIRS PIZZA',9704.2,3.9,.45,4.6,WHITE,{out:3.7,back:0x7a3b2c})}}],
 [9722,30,{set:11.2,ends:[9708.8,9738.6],...late,floors:1,high:6.9,wall:0xb9b7b0,trim:0xa9a7a0,top:.15,board:0x2b2d30,glass:2.6,shops:[' ',' ','Fashion Fusion','Fashion Fusion',"Rabia's"], // low shops under one long slab, with boards and lamps on the parapet
  more(k){k.slab(9708.8,9738.6,3.45,.65,3.1,0xc7c4bc);k.slab(9708.8,9738.6,3.6,3.3,.03,0xb9b7b0);k.posts(9708.8,9738.6,1.2,4.2,2.7,.02,.06,0x9f9d96)
   k.words('KISMET SPICE',9710.9,6.1,.9,3.8,0x6cc04a,{back:0x1c2430});k.words('SPICE & HERBS WHOLESALE',9710.9,5.1,.36,3.8,WHITE,{back:RED});k.words('PARKING',9715.2,6.35,.4,2.6,WHITE,{back:0x2b2d30});k.words('INSTALLATIONS PAYMENTS SALES',9717.1,5.4,.5,4.2,WHITE,{back:0x2566b8});k.words('FASHION',9724,6.95,.5,3.4,WHITE,{back:BLACK});k.words('FUSION',9724,6.1,1.05,5.2,0xe2572b,{back:BLACK});k.words("DOCTOR'S SURGERY",9731.2,6.35,.5,3.4,0x2f7a3d,{back:0xe4d34a});k.words('MEDICAL PRACTITIONER',9731.2,5.6,.36,3.4,0x27407c,{back:0xe4d34a})
   k.slab(9709,9715.6,2.55,.9,2.85,0xd3cdbf);k.words('Riverstone Mall',9712.3,3,.62,5.2,0x4a3527,{out:2.92,face:1});k.words("RABIA'S KITCHEN",9734.4,3.6,.8,7,WHITE,{out:3.2,back:0x2b4fa8});for(let s of [9731.2,9734.4,9738.2])k.slab(s-.3,s+.3,0,2.7,.16,RED)
   for(let s of seq(9711,9737.5,5.2)){let q=k.a(s);k.part(q,-.3,k.top,1.9,.05,.05,0xb9bcbe);k.part(q,-.3,k.top+1.85,.05,.05,1.1,0xb9bcbe);k.part(q,.75,k.top+1.7,.16,.34,.22,0xd9dadb)}}}],
 [9764,12,{outline:[[9742.7,7.8],[9763.3,7.8],[9766.8,8.7],[9769.3,11.2],[9770.2,14.6],[9772,31.5],[9750,33.1],[9749.4,24.1],[9744,24.5]],...old,floors:2,high:4.6,wall:0x4b4e57,trim:0x4b4e57,top:1.1,cornice:.05,on:['Main Road','Church Street'],board:0x55585f,glass:2.65,shops:['Cellular',' '],sides:true, // Rivetts Pharmacy at the corner of Church Street
  more(k){if(k.north)return;let e=[-1e5,1e5],short=k.l<6
   k.all(k.top+.95,.16,.34,WHITE);k.all(k.top-.02,.14,.3,WHITE);k.all(k.top+.2,.07,.12,WHITE);k.posts(...e,.42,k.top+.34,.46,.12,.1,0xd9dadb)
   k.all(4.1,.5,2.2,0x3f424a);k.all(4.6,.1,2.3,WHITE);k.all(4.04,.07,2.24,WHITE);k.all(8.55,.08,.1,WHITE)
   // the boards below the canopy, as tall as a man
   let row=k.road?(short?[['RIVETTS',k.s,WHITE,0x3a4a94]]:[['PHARMACY',9760.5,0x27407c,0x9cc65a],['LOW PRICES',9755,WHITE,RED]]):short?[['ringpharm',0,WHITE,0x3a4a94]]:null
   if(row)for(let [t,s,c,b] of row){let w=short?k.l-.1:5.2;k.part(k.a(s),.02,2.75,1.3,w,.22,b);k.words(t,s,3.4,.7,w*.74,c,{out:.27})}
   else for(let [t,q,w,c,b] of [['POSTNET',k.l/2-3,5.6,WHITE,RED],['Rivetts',k.l/2-8.4,4.8,0x27407c,0x9cc65a],['Cafe',k.l/2-13,3.8,WHITE,0x2b2d30]]){if(k.V(q,0,0)[0]>k.V(-q,0,0)[0])q=q;else q=-q;k.part(q,.02,2.75,1.3,w,.24,b);k.words(t,q,3.4,.75,w*.76,c,{out:.29})}
   if(short){k.glass(...e,.25,2.45,0x39444b,{bay:1.5,frame:0x2b2f33,out:.08});if(k.l>2.4)k.windows([k.road?k.s:0],5.6,1,2.1,{panes:[2,4],rim:.1});return}
   let S=k.road?[9745,9750.2,9751.6,9756.8,9758.2,9761.8]:inWall(k,3.4);k.windows(S,5.6,1.05,2.1,{panes:[2,4],rim:.1,sill:true});if(k.road){k.posts(9742.8,9763.2,10.2,4.7,k.top-3.7,.3,.18,0x3f424a);k.words('GOLD EXCHANGE',9746,5.15,.55,4,0x6cc04a,{back:BLACK})}}}],
 [9801,10,{outline:[[9783.2,13.4],[9783.8,10],[9785.4,8],[9788,7],[9797.6,7],[9803.7,7],[9803.6,16.4],[9794,16.1],[9793.8,29],[9784.9,28.8]],cut:[
  [-1e5,9797.6,{...old,floors:2,high:4.9,wall:0xe3ddca,trim:0xe3ddca,top:.35,cornice:.05,shops:false,sides:true, // Central: Old Mutual on the ground floor
   more(k){if(k.south)return;let e=[-1e5,1e5];k.all(-.1,.85,.12,0xb7b3a8);k.glass(...e,.75,2,0x2b363c,{bay:1.6,frame:0x22262a,out:.08});k.all(2.78,1.25,.5,0x9a8468,21);k.all(3.98,1.5,.8,0x159a50);k.all(5.48,1.55,.2,0x8f5140,'brick');k.all(7,.14,.34,WHITE)
    let long=k.l>5,S=k.road?(long?[9790.6,9794.8]:[k.s]):long?inWall(k,4):[0],w=min(1.9,k.l-.6);for(let s of S){k.part(k.a(s),.2,5.6,1.25,w,.05,0x2a2c2e);for(let i=0;i<5;i++)k.part(k.a(s)+(i/4-.5)*(w-.3),.24,5.6,1.25,.16,.08,WHITE)}
    k.windows(S,7.5,min(1.5,k.l-.8),1.4,{panes:[3,1],rim:.16});k.all(k.top-.3,.3,.42,WHITE)
    let shape=[[2.4,0],[2,.7],[1.1,1],[1,1.7],[.55,2.1],[0,2.2]]
    if(k.road&&long){k.words('OLD MUTUAL',9793,4.72,.7,5,WHITE,{out:.9});curl(k,9792.7,k.top+.2,shape,0xe3ddca,WHITE);k.windows([9792.7],k.top+.7,.7,.8,{panes:[2,2],rim:.1})}
    else if(!k.road&&k.l>8){k.words('OLD MUTUAL',0,4.72,.7,5,WHITE,{out:.9});curl(k,0,k.top+.2,shape,0xe3ddca,WHITE)}
    else if(k.road)k.words('CENTRAL',k.s,k.top+.62,.55,min(2.6,k.l-.3),0x8a877c,{out:.12})}}],
  [9797.6,1e5,{...old,floors:2,high:4.1,wall:0xe6aea4,trim:0xe6aea4,top:.1,cornice:.05,board:0x2566b8,shops:[' '],
   more(k){curl(k,9800.6,k.top-.1,[[2.95,0],[2.8,.8],[2,1.3],[1.6,2.3],[.85,2.6],[.7,3.3],[0,3.6]],0xe6aea4,0xf0cfc8);k.windows([9800.6],5.2,1.5,1.7,{panes:[3,2],rim:.16,sill:true});k.windows([9800.6],k.top+.8,.7,.8,{panes:[2,2],rim:.1});k.words('J.B. CELL & SOUND',9800.6,3.2,.55,5,WHITE,{out:.26,back:0x2566b8});k.slab(9797.7,9803.6,3.65,.4,2,0xe6aea4)}}]],
  over:[[[[9785.6,10.6],[9796.8,9.6],[9796.8,15.6],[9793.2,16],[9793,28],[9785.9,28]],3,{...old,high:3.5,flat:false,roof:0xa4513c,wall:0xe3ddca,trim:0xe3ddca,shops:false}]]}],
 [9815,20,{set:7.4,ends:[9803.9,9828],...old,floors:2,high:4,wall:0x6189bd,trim:0x6189bd,top:.5,cornice:.05,board:RED,shops:['Choice','Choice','Cell Tek','Cell Tek'],
  more(k){k.slab(9804,9828,3.4,.35,2.1,0x5279ac);k.windows([9806.6,9810.6,9814.6,9818.2,9821.8,9825.6],4.9,1.5,1.75,{panes:[3,2],rim:.16,sill:true});k.slab(9804,9828,k.top+.3,.22,.25,WHITE);k.words('CHOICE',9809.6,4.25,.8,4.6,WHITE,{out:2.2,back:RED});k.words('CELL TEK & ELECTRONICS',9821.6,4.1,.5,6.4,WHITE,{out:2.2,back:0x27407c})},
  over:[[[[9804.6,8.6],[9827.6,9.2],[9826.8,24],[9804.2,24]],2,{...old,high:4,flat:false,roof:0x7d5a45,wall:0x6189bd,trim:0x6189bd,shops:false}]]}],
 [9836,20,{set:7.1,ends:[9828.2,9844],...late,floors:4,high:3.3,wall:0xe4e2db,trim:0xd6d4cc,kind:1,bay:1.75,frac:.62,sill:.75,head:2.5,top:.7,board:0x26282b,on:['Main Road','Maynard Road'],shops:['Bayport','Superette','Superette'],
  more(k){k.posts(9828.4,9843.9,1.75,3.5,k.top-3,.22,.42,0xefede6);k.slab(9828.2,9844,2.95,.6,2,0x8f9268);k.flag('Bayport',9828.7,4.4,4.6,.9,WHITE,0x26354f,{size:.6})}}],
 [9900,40,{outline:[[9950.2,8.7],[9860.1,8.7],[9853.6,15.5],[9854,23.9],[9857.7,71.4],[9860.6,92.8],[9861.5,96.7],[9903.5,95.3],[9902.9,76.8],[9909.6,76.7],[9910.2,95.2],[9919.4,94.8],[9959.5,93.3],[9965.1,88],[9963.8,43.4],[9950.6,43.4]],...late,floors:4,high:3.8,wall:0x9a9fa3,trim:0x8b9094,glass:3.3,kind:3,bay:3.2,frac:.97,sill:.9,head:2.7,top:.8,board:0x33373b,shops:['78 on Main','Fashion','Supermarket','Supermarket','Cellular','Fitness','Bakery','Bank','Shoes','Clothing','Optical','Pharmacy','Takeaways','Furniture'],sides:true,
  more(k){if(!k.road&&!k.north)return;k.all(3.75,1.15,1.5,0xc5cacd);k.all(4.88,.08,1.55,0x8b9094);k.posts(-1e5,1e5,2.4,3.77,1.1,.04,1.53,0x9a9fa3,13,1.4);if(k.road&&k.l>20){k.posts(9860.3,9950,7.5,0,3.8,.7,.16,0xa9aeb1);k.words('78 ON MAIN',9870,k.top+.1,.9,7,0x4a4e53,{out:.12})}}}],
 [9958,20,{fresh:true,outline:[[9950.4,7.6],[9963.6,7.6],[9966.7,10.8],[9966.6,43],[9950.8,43]],...old,floors:2,high:4.9,wall:0x5a75a3,trim:0x5a75a3,top:1.5,cornice:.05,shops:false,sides:true, // 110 on Main: a bank of the 1920s
  more(k){if(k.north)return;k.stone(-.1,1.1,.13);k.all(1,.14,.2,WHITE);k.all(k.top-.4,.4,.55,WHITE);k.all(k.top+1.42,.16,.2,WHITE);k.all(5.2,.16,.18,WHITE)
   for(let q of [-1,1])for(let i=0;i<13;i++)k.part(q*(k.l/2-.38),.02,1.16+i*.63,.5,.66,.1,WHITE)
   if(k.l<6){let s=k.road?k.s:0;k.part(0,.02,0,3.4,2.4,.22,WHITE);k.part(0,.1,.1,3,1.7,.16,0x3a3f44);k.words('SPARROW',s,4,.62,2.7,WHITE,{back:0x2a8f96});k.words('110',s,k.top+.95,.5,1.1,WHITE,{out:.12});k.words('on Main',s,k.top+.5,.32,1.3,WHITE,{out:.12,face:1});k.windows([s],6,1.35,2,{panes:[4,4],rim:.12});k.part(0,.05,5.36,.2,2.8,.6,WHITE);return}
   let S=k.road?[9953.4,9955.2,9959.2,9961]:inWall(k,3.6);k.windows(S,1.5,1.1,2.7,{arch:true,panes:[2,4],rim:.16,bar:0x2b2f33});k.windows(S,6,1.05,2,{panes:[3,4],rim:.12})}}],
 [9985,20,{set:8.5,ends:[9976.4,9994],...late,floors:2,high:5.1,wall:0x56678f,trim:0x4d5d83,top:.6,board:0xd9a62c,on:['Main Road','Millbank Road'],glass:2.5,shops:[' '],sides:true,
  more(k){if(k.south)return;k.all(k.top+.4,.2,.14,YELLOW);k.bullnose(-1e5,1e5,4.9,2.4,0x34404f,{fall:.25,r:1});k.all(2.6,.75,1.9,0xe0a82a)
   if(k.road){k.words('CASH CONVERTERS',9985,2.98,.5,6.4,0x7a2a1e,{out:2});for(let s of [9980.2,9986,9991.4]){k.slab(s-1.1,s+1.1,5.9,2.1,.05,0x44527a);k.slab(s-1.2,s+1.2,8,.14,.14,YELLOW)}k.posts(9976.6,9993.8,4.2,0,2.6,.35,.12,YELLOW);k.flag('cash converters',9977,5.1,5.2,1,0x7a2a1e,0xe8b52c,{size:.55})}}}],
 [9997,20,{set:8.3,ends:[9994,10002],...old,floors:1,high:5,wall:0x2f6a45,trim:0x2f6a45,top:.5,cornice:.05,board:0x23563a,shops:[' '],more(k){k.slab(9994.1,10001.9,3.4,.3,2.3,WHITE);k.slab(9994.1,10001.9,3.7,.12,2.36,0xe0782a);k.slab(9994.2,10001.8,4.05,1.25,.2,0x23563a);k.words('KEKKEL EN KRAAI',9998,4.65,.7,6.2,WHITE,{out:.26})}}],
 [10010,20,{set:8.4,ends:[10002,10032.4],cut:[
  [-1e5,10013,{...late,floors:2,high:4.2,wall:0x6a6e72,trim:0x5a5e62,top:.3,board:BLACK,shops:['Going Under'],more(k){for(let i=0;i<13;i++)k.slab(10002.2,10012.8,4.5+i*.32,.16,.18,0x9fa3a6);k.slab(10002.1,10013,3.4,.45,2.2,BLACK);k.words('GOING UNDER',10007.5,4,.6,5,RED,{out:2.26,back:BLACK})}}],
  [10013,10020,{...late,floors:2,high:4.2,wall:0xc9c5ba,trim:0xb9b5aa,kind:1,bay:2.2,frac:.55,top:.3,board:0x2f6fae,shops:['Novelties'],more(k){k.slab(10013.1,10019.9,3.4,.35,2.2,0xd6d2c8)}}],
  [10020,1e5,{...late,floors:2,high:4.2,wall:0x3a3d42,trim:0x33363a,kind:3,bay:3,frac:.9,top:.5,board:0x33363a,shops:['Furniture','Furniture'],more(k){for(let s of [10021.2,10025.1,10029])k.awning(s-.9,s+2.3,4.1,1,1.5,WHITE);k.columns(10020.4,10032,3.8,1.9,4,.12,BLACK);k.slab(10020.1,10032.3,4,.4,2.1,0x33363a)}}]]}],
 [10042,20,{set:8.6,ends:[10032.6,10051],...late,floors:2,high:4.6,wall:0x55606a,trim:0x4a545d,kind:3,bay:3,frac:.9,top:.5,board:RED,shops:['Jumbo','Jumbo','Rage'], // 130 on Main: round arches on slim piers
  more(k){let n=5,w=18/n;k.slab(10032.8,10050.8,4.35,.2,2.1,0x55606a);k.arcade(10032.8,10050.8,0,5,2.45,Array.from({length:n},(_,i)=>[10032.8+i*w+.22,10032.8+(i+1)*w-.22,0,2.6,1.55]),0x5f6b76,{from:2.05});k.slab(10032.8,10050.8,5,.35,2.5,0xd8762c);k.words('130 ON MAIN',10042,5.18,.3,3.4,WHITE,{out:2.56})}}],
 [10062,20,{set:8.6,ends:[10051.2,10073.6],...late,floors:2,high:4.7,wall:0xb3bfcb,trim:0x93a1b0,kind:1,bay:3.6,frac:.5,top:.3,board:0x55616d,glass:2.7,shops:['Good Price',' ','Rage',' '], // a balcony on block columns, blue below
  more(k){k.slab(10051.4,10073.4,4.4,.95,2.6,0x9fb0c2);for(let s of [10051.9,10059,10066.1,10073]){k.slab(s-.4,s+.4,5.35,1.75,2.62,0x93a5b8,13,1.82);k.slab(s-.48,s+.48,7.1,.14,2.7,0xaab8c6,13,1.74)}k.columns(10051.5,10066.5,7.1,2.18,4.4,.4,0x93a5b8,{square:true,foot:0x3f73ad,footHigh:4});k.columns(10072.6,10073.4,3,2.18,4.4,.4,0x93a5b8,{square:true})
   k.rail(10051.4,10073.4,5.4,1.05,2.5,0xc9ccce);k.slab(10051.4,10073.4,6.42,.07,.1,0xb9bcbe,13,2.45);for(let [a,b] of [[10067,10072.2],[10060.4,10065]]){k.slab(a,b,.1,3,.12,0x9a9ea1,6)}k.words('GOOD PRICE',10070,3.5,.5,3.2,0x3f73ad,{out:.24});k.words('SALE',10066.4,2.2,.5,.42,0xd8583a,{upright:true,out:.3})}}],
 [10082,20,{set:9,ends:[10074.4,10091],...late,floors:1,high:4.9,wall:0xe9e7e1,trim:0xd9d6cf,top:.7,board:YELLOW,on:['Main Road','Piers Road'],shops:['Superette','Loans','Cellular'],more(k){k.slab(10074.5,10090.9,3.5,.4,2.4,0xe9e7e1);k.words('SUPERETTE',10078.5,4.6,.8,5,0x27407c,{back:0xf0d02c});k.words('LOANS',10086.5,4.6,.8,3.4,0xf0d02c,{back:0x27407c})}}],
]

// buildings that are only a canopy in the aerial pictures
const GONE=[[10004,-7],[9750,15]]
const PIECES=[
 ...seq(9606,9764,3.4).map(s=>T_.bollard(s,-5.7,0xe9e7e0,.95,.09)),
 ...[9862,9889,9912].map(s=>T_.bin(s,6.4)),...[9868,9884,9900,9916,9932,9946].map(s=>T_.pot(s,6.9)),T_.bin(9915.5,-5.7),T_.bin(9806,-5.4),
 // the traders along the pavement
 ...[[9787.5,'tent',0x2d6b45],[9790.4,'tent',0x2f3235],[9793.4,'umbrella',0x2c5d3c],[9797,'tent',0x1f3f38],[9800.2,'tent',0xc0352c],[9803.2,'tent',0xc0352c]].map(([s,kind,c])=>T_.stall(s,-6.05,kind,c,2.6,1.9)),
 ...[[10021,'sheet',0x3a6f9e],[10025,'umbrella',RED],[10035.5,'sheet',0x5b7a4a],[10039,'tent',0xd9d6cc],[10050,'sheet',0x3a5f86],[10062.5,'umbrella',0x2c5d3c],[10066,'sheet',0x8a8272]].map(([s,kind,c])=>T_.stall(s,-7.1,kind,c,2.8,1.9)),
 // the overgrown plot north of the old factory, behind steel palings
 ...T_.palisade([[9634,7],[9664.5,7],[9665.5,60],[9636,62],[9634,7]])]
const TREES=[...seq(9864,9947,9.2).map((s,i)=>[s,7.2,7+i%3*.7,4.6+i%2*.5]),...seq(10023,10072,8).map((s,i)=>[s,-8.6,4.6+i%2*.4,3.4]),
 ...[[9638,10,9,8],[9645,12,8,7.5],[9653,10.5,9.5,8.5],[9661,12,8,7],[9640,22,8,8],[9650,26,7,7],[9659,24,8,8],[9643,38,9,9],[9656,40,8,8],[9640,52,9,9],[9654,54,9,8]]]
road.build({areas:['wynberg','kenilworth'],rows:ROWS,gone:GONE,pieces:PIECES,trees:TREES,
 paved:[[9600,9632,5,12],[9666,9772,-60,68],[9772,10092,-60,66]],plain:[[9592,9632,-60,14],[9632,10096,-62,66]],
 lines:[[9785,9841,4.1,2],[9785,9841,-4.1,2],[9853,9916,-4.6,2],[9853,9966,4.6,2],[9928,10080,-4.6,2],[9977,10080,4.6,2]],
 colours:{'PEP':['#1f5fae','#ffffff'],'Markham':['#202225','#ffffff'],'Refinery':['#eceae4','#202225'],'Sportscene':['#202225','#ffffff'],'Hungry Lion':['#c22f2b','#f2c23a'],'Vodacom':['#c9252c','#ffffff'],'Renegade':['#4a4e53','#ffffff'],'Jet':['#3a3d40','#e4e6e8'],"McDonald's":['#3b3f44','#ffffff'],
  'Ahmed Repairs':['#2f5f9e','#ffffff'],'Bonnie Home':['#c22f2b','#ffffff'],'Traders':['#e8b52c','#5b3f1e'],'Studio 88':['#c22f2b','#ffffff'],'ZE Africa':['#c22f2b','#ffffff'],'Home & Toys':['#e8b52c','#3a3d40'],'Cash Loan':['#4c5054','#e8d9a0'],
  'Clicks':['#1f5fae','#ffffff'],'Power Fashion':['#c22f2b','#ffffff'],'Webbers':['#5b4032','#e9e2d2'],'Wata Photos':['#f1f0ec','#c22f2b'],'Debonairs':['#2a2c2f','#ffffff'],'Fashion Fusion':['#202225','#ffffff'],"Rabia's":['#2b4fa8','#ffffff'],'PostNet':['#c22f2b','#ffffff'],'Old Mutual':['#8c8070','#f1f0ec'],'Choice':['#c22f2b','#ffffff'],'Cell Tek':['#27407c','#ffffff'],'Bayport':['#26354f','#ffffff'],'78 on Main':['#33373b','#ffffff'],
  'Going Under':['#202225','#d8392f'],'Novelties':['#2f6fae','#ffffff'],'Jumbo':['#c22f2b','#ffffff'],'Rage':['#c22f2b','#ffffff'],'Good Price':['#3f6f9e','#ffffff'],'Loans':['#27407c','#f0d02c']}})
}
