'use strict'
// Other places in the eastern half of Constantia, by hand: the hotel and offices of Alphen, long white houses under slate-grey
// roofs round their yard; the Constantia Emporium, grey halls with dark roofs behind a car park; Christ Church, of stone, with its
// round turret; and the white gym by the sports ground. Outlines are from OpenStreetMap and off aerial pictures, fronts and
// heights were judged by eye off Street View. Names are plain lettering. Loaded after city/constantia-east-kit.js.
;(()=>{
const {grid,ahead,level,turned,hip}=CITY.mason,kit=CITY.houseKit,{rect,floor}=kit
const SLATE=0x7e8d97,WHITE=0xf1eee6,STONE=0xa39b8c,TILE=0x5d6165,CLAD=0x7f8588,COAL=0x3c4043,FRAME=0x2c3133
const ring=(f,a0,a1,b0,b1)=>[f.at(a0,b0),f.at(a1,b0),f.at(a1,b1),f.at(a0,b1)],mine=(x,z,i,j)=>Math.floor(x/500)===i&&Math.floor(z/500)===j,NEW=[]
const row=(area,p,draw,walls,paint=WHITE)=>{let b=[2,area,p,'',999,'yes'];b.paint=paint;b.route=true;b.draw=()=>{try{draw()}finally{level(0)}};b.carWalls=walls;let m=[0,1].map(k=>p.reduce((s,q)=>s+q[k]/p.length,0));NEW.push([...m,b])}

// ================================================================ Alphen: a along the house, b across it
// corner, the way a runs, length and depth, eaves, rise of the roof, its colour, and whether it has a row of dormers on that side (0 against b, 1 along b)
const LONG=[[6017.6,10590.4,.945,.326,32,14.7,5,4.4,SLATE,0],[6025.5,10621.8,-.289,.957,40.8,13.9,5,4.4,SLATE,0],[6012.2,10664.5,-.239,.971,24.3,13.2,5,4.4,SLATE,0],[5987.3,10695.5,.966,.259,38.6,12.9,5,4.2,SLATE,1],[6071.8,10626.7,-.323,.946,53.4,15,4.8,4.4,0xc3c7c9,1],[6055.5,10603,.933,.359,7,7.6,4,2.6,SLATE,1],[6069,10608.2,.933,.359,51.3,7.6,3.4,2.4,0x857f79,1],[6054,10683.6,-.22,.976,22.4,13,4.2,3.2,0x565b60,0],[6062.7,10710.9,.965,.263,20.7,12,4.6,3.6,0x7b6c62,1],[6071,10725,.953,.303,11,9,4.2,2.6,0x565b60,0]]
for(let [x,z,u,v,l,d,eave,rise,roof,side] of LONG){let f=grid(x,z,u,v);row(l*d,ring(f,0,l,0,d),()=>{
 let k=kit(f,floor(f,0,l,0,d));k.barn(0,l,0,d,{eave,rise,roof,apex:0})
 for(let s of [0,1]){let F=s?k.on(l/2,d,1):k.on(l/2,0,0),n=Math.max(2,Math.round(l/4.6));for(let i=0;i<n;i++){let w=-l/2+(i+.5)*l/n;if(i%4===1)F.box(w,0,1.1,2.2,.08,0x4a5a4e);else F.sash(w,1.2,.95,2.4,3,4,0xe9e7e0)
   if(s===side&&d>12&&i%2===0){let q=grid(...f.at(l/2+(s?-w:w),s?d-1.2:1.2),s?-f.ux:f.ux,s?-f.uz:f.uz),D=kit(q,k.g);D.barnB(-1.3,1.3,0,3.4,{eave:eave+2.1,rise:.7,ends:[0,0],roof,foot:eave-.4});D.on(0,0,0).pane(0,1.7,eave+.35,eave+1.95,4,2,0xe9e7e0)}}}
 for(let i=0,n=Math.round(l/12);i<n;i++)k.box((i+.5)*l/n,d/2+(side?-1.6:1.6),eave+rise-1.6,1.3,2.9,.8,WHITE,8,'shell')
 for(let [a,s] of [[0,2],[l,3]])k.on(a,d/2,s).sash(0,1.1,eave+.6,eave+2,3,3,0xe9e7e0)},rect(f,0,l,0,d))}
// the manor house: two storeys behind a parapet, five windows wide
{let f=grid(6035.1,10705.5,.972,.236),l=13.1,d=21;row(275,ring(f,0,l,0,d),()=>{let k=kit(f,floor(f,0,l,0,d));k.block(0,l,0,d,7.6,{top:0x4b4f52,rim:.8});for(let b of [0,d])k.box(l/2,b,6.9,l+.5,.3,.5,0xfbf9f3)
 for(let [F,w] of [[k.on(0,d/2,2),d],[k.on(l,d/2,3),d],[k.on(l/2,0,0),l],[k.on(l/2,d,1),l]]){let n=w>15?5:3;for(let i=0;i<n;i++){let u=(i-(n-1)/2)*w/(n+.4);F.sash(u,1.25,4.4,6.3,3,4,0xe9e7e0);if(i===(n-1)/2&&w>15){F.box(u,0,1.5,2.6,.1,0x3e5147);F.box(u,2.7,2.3,.35,.5);for(let s of [-1,1])F.box(u+s*.98,0,.24,2.7,.34)}else F.sash(u,1.25,.9,2.9,3,4,0xe9e7e0)}}},rect(f,0,l,0,d))}
// the hall and the restaurant under dark roofs
for(let [x,z,u,v,l,d,e,r] of [[6086.4,10718.2,.953,.303,21,19,4.6,2.4],[6067,10735,.953,.303,13,10,3.4,2.6],[6051.8,10731.8,.95,.31,8,7,3,2]]){let f=grid(x,z,u,v);row(l*d,ring(f,0,l,0,d),()=>{let g=floor(f,0,l,0,d),k=kit(f,g);k.block(0,l,0,d,e-.3,{rim:.2,cap:null});level(g);hip(f,-.5,l+.5,-.5,d+.5,e,r,0x4a4f53,21);level(0)
 for(let F of [k.on(l/2,0,0),k.on(l/2,d,1)])for(let i=0,n=Math.round(l/3.4);i<n;i++)F.pane(-l/2+(i+.5)*l/n,2.1,.15,2.6,3,3,0xe9e7e0)},rect(f,0,l,0,d))}

// ================================================================ the Emporium: a east along its entrance, b south
const E=grid(5518,12560,.975,-.224),HALLS=[[69,101,-7.3,6,8.6],[56,101,6,22.1,8.6],[56,108,22.1,51.2,8.8],[56,93,51.2,70,8.4],[41,56,4,70,7]]
const UNITS=[[6,50,5.5,20.8],[24,40,25,77],[0,16.2,60,75],[-34.8,-10.2,59.8,74.6]]
row(6700,[E.at(0,4),E.at(69,-7.3),E.at(101,-7.3),E.at(108,22),E.at(108,51),E.at(93,70),E.at(40,77),E.at(0,75),E.at(0,60),E.at(24,55),E.at(24,21),E.at(0,21)],()=>{
 let g=floor(E,0,56,5,70),k=kit(E,g);for(let [a0,a1,b0,b1,h] of HALLS)k.block(a0,a1,b0,b1,h,{wall:CLAD,top:COAL,rim:.5,foot:-4,cap:0x55595b})
 let o={wall:CLAD,roof:COAL,ends:[0,0],gutter:0x4a4e50,foot:-4,over:.5};k.barn(...UNITS[0],{...o,eave:7,rise:4.4});k.barnB(...UNITS[1],{...o,eave:5.4,rise:4.2});k.barn(...UNITS[2],{...o,eave:4,rise:3.6})
 k.block(23,50,20.8,27,5,{wall:CLAD,top:COAL,cap:0x55595b})
 // the entrance: glass over the whole gable, the name, and a frame of steel before it
 let F=k.on(6,13.15,2);F.pane(0,11,.1,3.6,8,2,FRAME);F.pane(0,11,4.1,6.6,8,2,FRAME);F.text('CONSTANTIA EMPORIUM',0,7.3,8,.75,'#f1f1ec');F.box(0,3.65,13,.36,.12,0x55595b)
 for(let b of [6,13,20])for(let a of [.4,3.4]){k.box(a,b,-.4,.24,4.4,.24,FRAME);furniture.push([...E.at(a,b),...E.at(a,b),.16,false])}for(let b of [6,13,20])k.box(3,b,3.8,6.2,.2,.2,FRAME);for(let a=.2;a<6;a+=.7)k.box(a,13,4,.09,.22,15.4,FRAME)
 F=k.on(28,20.8,1);for(let u=-19;u<=19;u+=5.4)F.pane(u,4,.6,3.4,3,2,FRAME)
 F=k.on(24,46,2);for(let u=-17;u<=12;u+=5.6)F.pane(u,4.6,.1,3.2,4,2,FRAME);F.box(-3,3.4,42,.24,2.6,0x4a4e50,9,0);for(let u=-22;u<=16;u+=6.2){F.box(u,-.3,.2,3.8,.2,FRAME,8,2.3)}
 F=k.on(8,60,0);for(let u of [-5,0,5])F.pane(u,3.8,.1,2.9,3,2,FRAME)},[...HALLS,...UNITS.slice(0,3)].flatMap(r=>rect(E,...r.slice(0,4))),CLAD)
{let u=UNITS[3];row(361,ring(E,...u),()=>{let k=kit(E,floor(E,...u));k.barn(...u,{wall:CLAD,roof:COAL,ends:[0,0],gutter:0x4a4e50,eave:4,rise:3.6,over:.5});let F=k.on(-22.5,59.8,0);for(let v of [-9,-4.5,0,4.5,9])F.pane(v,3.6,.1,2.9,3,2,FRAME)},rect(E,...u),CLAD)}

// ================================================================ Christ Church: a from its porch to the choir
const C=grid(4950.2,11656.6,.918,-.396),NAVE=[0,22,0,9],CROSS=[16,25.5,-3,18.4],HALL=[16,29,-12.8,-3.6]
row(494,[...ring(C,0,29,-12.8,18.4)],()=>{let k=kit(C,floor(C,0,28,-10,16)),o={wall:STONE,skin:18,roof:TILE,type:11,ends:[0,0],over:.35,gutter:0x6d675d}
 k.barn(...NAVE,{...o,eave:3.6,rise:4.6});k.barnB(...CROSS,{...o,eave:3.8,rise:5.2});k.barn(...HALL,{...o,eave:3.2,rise:3.6})
 for(let s of [0,1]){let F=s?k.on(8,9,1):k.on(8,0,0);for(let u of [-6,-2,2,6])F.pane(u,.9,1.1,2.9,2,4,0x5d5a52)}
 {let F=k.on(0,4.5,2);F.box(0,0,1.7,2.7,.14,0x5a3f2b);F.pane(0,1.8,3.7,5.6,3,3,0x5d5a52);F=k.on(20.75,18.4,1);for(let u of [-1.6,0,1.6])F.pane(u,1.1,1.6,u?4.2:5.2,2,5,0x5d5a52)}
 let [x,z]=C.at(15,10.6);level(k.g);turned('shell',x,z,[[2.1,-1.5],[2.1,8.2],[2.35,8.3],[2.35,8.6]],14,STONE,18);turned('shell',x,z,[[2.5,8.6],[.05,12.4]],14,TILE,11);turned('trim',x,z,[[.05,12.3],[.05,13.6]],5,0x6d675d)
 let q=C.at(29.3,9.3);turned('shell',...q,[[3.4,-1],[3.4,2.6]],8,0xd9d6cb);turned('shell',...q,[[3.7,2.6],[.05,4.2]],8,0xe7e8e4,9);level(0)},[...rect(C,...NAVE),...rect(C,...CROSS),...rect(C,...HALL),...rect(grid(...C.at(15,10.6),1,0),-1.7,1.7,-1.7,1.7),...rect(grid(...C.at(29.3,9.3),1,0),-2.8,2.8,-2.8,2.8)],STONE)

// ================================================================ rows of cars as on aerial pictures: a line through their middles
const ROWS=[[5480.3,12571.5,5506,12566],[5498.5,12598,5520.6,12593.3],[5498.5,12604,5520.6,12599.3],[5499,12618,5520.6,12611.7],[5529.7,12592.7,5540,12590.4],[5529.7,12598.4,5540,12596],[6139,10700,6137,10710],[6153,10692,6148.5,10705],[6079,10650,6074,10676],[6107,10697.5,6106,10706],[6047,11314,6057,11330],[6087,11338.5,6125,11350.5],[6081,11350,6091,11371],[6077,11405,6092,11431],[6040,11337,6045,11349],[6068,11365,6080,11385],[6046,11288,6051,11304],[6055,11336,6064,11353],[6054,11373,6062,11389]],BAYS=[]
for(let [x0,z0,x1,z1] of ROWS){let l=hypot(x1-x0,z1-z0),u=(x1-x0)/l,v=(z1-z0)/l,n=Math.round(l/2.55)+1;for(let k=0;k<n;k++)BAYS.push([x0+(x1-x0)*k/(n-1),z0+(z1-z0)*k/(n-1),-v,u])}
const OLD=[[6086,10729],[6070,10721],[6098,10624],[6031,10603],[6014,10641],[6056,10645],[6004,10676],[6047,10692],[6006,10706],[6040,10717],[6054,10736],[6000,10714],[6072,10742],[5581,12578],[5511,12631],[5545,12540],[4966,11656],[4980,11653]]
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='constantia')return
 let fresh=NEW.filter(([x,z])=>mine(x,z,i,j)),bays=BAYS.filter(b=>mine(b[0],b[1],i,j))
 data.B=data.B.filter(b=>{let m=[0,1].map(k=>b[2].reduce((s,q)=>s+q[k]/b[2].length,0));if(b[1]===3420){b.wall=b.paint=0xeceae3;b.roof=0xf1f1ee}return !OLD.some(o=>hypot(o[0]-m[0],o[1]-m[1])<2.5)})
 if(!fresh.length&&!bays.length)return
 for(let [,,b] of fresh)data.B.push(b)
 let hit=(x,z,r)=>fresh.some(([X,Z,b])=>hypot(X-x,Z-z)<80&&(inside(x,z,b[2])||[[r,0],[-r,0],[0,r],[0,-r]].some(([u,v])=>inside(x+u,z+v,b[2]))))
 for(let k of ['trees','lamps','cars','walls'])if(data[k])data[k]=data[k].filter(t=>!hit(t[0],t[1],k==='trees'?2:.6)&&!bays.some(b=>hypot(b[0]-t[0],b[1]-t[1])<(k==='cars'?3:2.6)))
 for(let [x,z,u,v] of bays){for(let s of [-1,1])(data.marks??=[]).push([x+v*1.27*s,z-u*1.27*s,Math.atan2(u,v),4.8,.1,0]);if(hash(x*3,z)<.6){let s=hash(z,x)<.6?1:-1;(data.cars??=[]).push([x,z,Math.atan2(u*s,v*s)])}}})
})()
