'use strict' // keeps the names of the functions below out of the game's own
// Finsbury Avenue in Newlands, traced plot by plot from aerial pictures and checked against Street View of September 2026
// and views from above from several sides. Drawn with the kit in city/plots.js, which explains the notation. Loaded after city/south.js
// and city/plots.js. It replaces what the south tables hold along this one street and is applied when their squares arrive,
// so the tables can be made again by tools/city.py without losing it.
//
// The game's Hiddingh Avenue is wider than the real one and comes up to d = 4, so what stands at that corner is set back.
// Places are given as [d, o] in metres: d runs up the street from its south-west end to Lady Anne Avenue, o is the
// distance to the right of the mapped line, so the kerbs are at o = -5 and 1.
{
const O=[6152,6877],U=[.64672,-.76273],K=CITY.kit(O,U),{at,back,pillar,bed,pave,oval,pool,tufts}=K,ALONG=K.along,MID=-2
const WHITE=0xf1eee7,CREAM=0xe6dcc4,PINK=0xcdb6a4,BRICK=0xb39a86,TIMBER=0x6b5a48,SLAT=0xaaa294,BLACK=0x23282a,STEEL=0x41474d
const LUSH=[0xd4ea86,0xb8d674,0xe4f0a0,0xa6c668],IVY=[0xa2c468,0x8cb05a],BLOSSOM=[0xc8de80,0xb0cc70,0xfffdf0]

// lettering drawn on a canvas
function board(d,o,y,w,h,turn,paint){
 let cv=document.createElement('canvas');cv.width=256;cv.height=Math.round(256*h/w);paint(cv.getContext('2d'),cv.width,cv.height)
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;let [x,z]=at(d,o),g=gnd(x,z)
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,alphaTest:.4,roughness:.7,envMapIntensity:.4}))
 m.position.set(x,g+y,z)
 m.rotation.y=turn+Math.PI // faces the driver
 m.userData.still=true;m.geometry.userData.air=y>2;plaques.add(m)
 let b=new T.Mesh(new T.CircleGeometry(w*.52,8,Math.PI/8),new T.MeshStandardMaterial({color:0x8f9392,roughness:.6}));b.position.set(x+Math.sin(turn)*.01,g+y,z+Math.cos(turn)*.01);b.rotation.y=turn;b.userData.still=true;b.geometry.userData.air=y>2;plaques.add(b)} // its grey back
const about=(g,w,h)=>{g.fillStyle='#e9eaea';g.fillRect(0,0,w,h);g.fillStyle='#33404c';g.textAlign='center';g.font=`bold ${h*.085}px Arial`;g.fillText('HELPERUS RITZEMA VAN LIER',w/2,h*.13,w*.86);g.font=`${h*.06}px Arial`;g.fillText('(1764 - 1793)',w/2,h*.21);g.fillStyle='#8d959b';for(let c of [0,1])for(let i=0;i<13;i++)g.fillRect(w*(.07+c*.45),h*(.29+i*.05),w*(i%5===4?.24:.4),h*.014)} // its columns of small print
const octagon=(g,w)=>{let ring=(r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++)g.lineTo(w/2+r*Math.cos((i+.5)*Math.PI/4),w/2+r*Math.sin((i+.5)*Math.PI/4));g.fill()};ring(w*.53,'#f2f0ea');ring(w*.49,'#b8251f');g.fillStyle='#f4f2ec';g.font=`bold ${w*.3}px Arial`;g.textAlign='center';g.textBaseline='middle';g.fillText('STOP',w/2,w*.52,w*.8)}
// line and lettering on the left half of the road, and the sign on the left kerb. way 1 is up the street, -1 down it
CITY.ownStops=[...CITY.ownStops||[],...[5,121,139].map(d=>at(d,MID))] // city/stops.js leaves these to us
function halt(d,way,back=.6){ // back: how far before the line the sign stands
 let turn=ALONG+(way>0?0:Math.PI),left=way>0?-1:1,o=MID+left*1.45
 paintLine(...at(d,o),turn+Math.PI/2,2.8,.3,PAINT);stopWord(...at(d-way*STOP.before,MID+left*.92),turn)
 let [a,b]=at(d-way*back,MID+left*3.75);toppling('sign',a,b,()=>{pole(0x9a9d9b,a,1.2,b,.07,2.4,.07);furniture.push([a,b,a,b,.05,false]);board(d-way*(back+.06),MID+left*3.75,2.3,.72,.72,turn,octagon)})}


// ---------------------------------------------------------------- the houses, by street number
const glass=[4.2,.8,.15,2.5],HOUSES={
 // mountain side
 n5:{wings:[{front:[['o+',13.4]],r:[6,21.8,-32,-15],h:3.6,roof:'hip',col:0x9c8a86,tile:21,on:[[8.5,9.1,-22,-21.2,'glass'],[10.8,11.4,-22,-21.2,'glass'],[11.2,16.6,-28.4,-27,'solar'],[9.6,18.2,-30.8,-29.1,'solar']]},{r:[14.5,22.4,-34.4,-31.4],h:3,roof:'flat',rim:0,col:0x9aa7ab},{r:[21.8,28.4,-32.6,-27.6],h:2.8,roof:'flat',rim:0,col:0xe9e7e0,win:glass},{r:[22.4,27.8,-27.4,-21.4],h:2.6,post:1,slats:1},{r:[3.4,14,-34.5,-32],h:2.7,roof:'flat',rim:0,col:0x9aa7ab}],stacks:[[14.3,-17.4,6.6]]},
 n7:{wings:[{front:[['o+',44.8]],r:[32,46.4,-41.8,-32],h:4,roof:'hip',col:0x4a4747},{r:[33.5,38,-46,-41.5],h:3,roof:'flat',col:0xb9babb},{r:[38,46.4,-45.5,-41.5],h:3,roof:'hip',col:0x4a4747},{r:[34,43,-32,-29.6],h:2.9,roof:'lean',to:['o-'],pitch:.12,col:0xcfcabd,win:glass},
  {r:[30.6,37.2,-14,-8.3],h:2.7,roof:'flat',wall:0xa9a99f,col:0x8b8b85,cap:0xb9b8ae,win:0,doors:[['o+',33.9,5,2.15,0x59655f]]}],stacks:[[41,-40.5,7]]},
 n9:{wings:[{front:[['o+',58.8]],r:[52.4,62.8,-22.5,-13.4],h:6.1,f:2,roof:'flat',dark:1,win:[3,.4,.9,2.3]},{r:[62.8,67,-21.5,-14.4],y:3.1,h:3,f:1,roof:'flat',dark:1,win:[2.2,.5,.9,2]},{r:[62.9,66.9,-21.4,-14.5],h:2.9,post:1,col:0xb9b3a6},{r:[52,57,-37,-22.5],h:3.3,roof:'flat',win:glass,dark:1},{r:[57,65.6,-49,-36],h:3.3,roof:'flat',dark:1,win:glass,on:[[58.4,61.2,-48,-38,'solar'],[61.6,64.2,-48,-38,'solar']]}],stacks:[[57.6,-13,8.6,WHITE,1.7,.9]]},
 n11:{wings:[{r:[74.4,83.6,-29.4,-16.2],h:3.5,roof:'hip',col:0x716d69,pitch:.72,dark:1},{front:[['o+',70.4]],r:[67.8,79,-39,-26.5],h:3.5,roof:'hip',col:0x716d69,pitch:.72,dark:1,on:[[74.6,77.2,-34.4,-31.2,'solar']]},{r:[77.8,84.6,-41,-28.8],h:3.3,roof:'flat',dark:1,win:glass,on:[[80.4,81.4,-34.4,-33.2,'glass']]}],stacks:[[74.8,-24,7]]},
 n13:{wings:[{r:[92.4,101,-28,-19.8],h:5.8,f:2,roof:'hip',col:0x7f848b,on:[[98.4,99.8,-24.4,-22.6,'glass'],[93.6,94.6,-24.4,-23.2,'glass']]},{r:[90.8,98.2,-36,-28],h:5.6,f:2,roof:'hip',col:0x7f848b},{r:[87.8,92.4,-30.2,-20.2],h:5.4,f:2,roof:'flat',cap:0xe9e9e6,col:0xdadbd8},{front:[['o+',99]],r:[93.8,101,-19.8,-16.6],h:2.9,roof:'flat',col:0xe4e3de,win:glass},{r:[101,104.2,-37,-24.5],h:2.7,roof:'hip',col:0x7f848b,win:0}]},
 // the corner of Ravensberg Avenue, and the flat roofed one behind it
 r15:{wings:[{r:[146.6,159.5,-29.8,-20.2],h:4.9,f:2,roof:'gable',run:'d',col:0x4b4744,pitch:.75,barge:0x2e2b28,dark:1},{front:[['o+',153.2]],r:[151.6,157.6,-29,-18.4],h:5,f:2,roof:'gable',run:'o',col:0x4b4744,pitch:.8,barge:0x2e2b28,dark:1},{r:[160,165.6,-30,-18.8],h:4.6,f:2,roof:'gable',run:'o',col:0x69766f,pitch:.8,barge:0x2e2b28,dark:1},{r:[155.6,161,-30,-25.4],h:3,roof:'flat'}],stacks:[[151.4,-23.8,8.6]]},
 r15b:{wings:[{front:[['d-',-43]],r:[145,165,-47,-39.2],h:4.4,roof:'flat',dark:1,win:glass,on:[[148,160,-46,-41.5,'solar']]},{r:[145,149.6,-53.4,-47],h:4.4,roof:'flat'},{r:[160,165,-49.4,-47],h:4.4,roof:'flat'}]},
 n19:{wings:[{front:[['o+',178.2]],r:[168.8,186.4,-33,-21],h:5.3,f:2,roof:'hip',col:0x848a91,wall:CREAM,on:[[173.6,176.6,-25,-23.2,'solar'],[177.4,181.6,-25.4,-22.6,'solar'],[183,185.4,-29,-25,'solar']]},{r:[171.8,181,-42,-33],h:5.3,f:2,roof:'hip',col:0x848a91,wall:CREAM},{r:[169.8,176.4,-21.2,-15.6],h:3,roof:'hip',win:0,col:0x848a91,wall:CREAM,doors:[['o+',171.5,2.5,2.2,0xeceae4],['o+',174.7,2.5,2.2,0xeceae4]]}]},
 n21:{wings:[{r:[190.2,201.4,-41,-28],h:5.4,f:2,roof:'hip',col:0x7b746a,wall:CREAM},{r:[190.6,196.2,-45.6,-40],h:5.4,f:2,roof:'hip',col:0x7b746a,wall:CREAM},{front:[['o+',198.6]],r:[196.6,200.6,-30.2,-26.8],h:2.9,roof:'flat',wall:CREAM}],stacks:[[199.8,-36,8.4,CREAM]]},
 n23:{wings:[{front:[['o+',222]],r:[210.6,224.6,-42.5,-30.4],h:5.6,f:2,roof:'hip',col:0x474648,on:[[220.6,222.4,-37,-35.2,'solar']]},{r:[211.5,219,-46.6,-41],h:5.6,f:2,roof:'hip',col:0x474648}],stacks:[[213.5,-35,9]]},
 n25:{wings:[{front:[['o+',242.6]],r:[240.4,248.6,-46.5,-30.5],h:4.6,f:2,roof:'gable',run:'o',pitch:.3,col:0x6f6963,tile:21,on:[[245.4,248,-45.4,-42.8,'solar'],[245.4,248,-42,-39.8,'solar'],[245.6,247.8,-39,-37.8,'glass']]},{r:[245,248.6,-36.5,-31.4],h:5.3,f:2,roof:'flat'}]},
 n27:{wings:[{front:[['o+',255]],r:[252.6,262,-46,-25],h:3.4,roof:'hip',col:0x8fae8d,tile:21,on:[[258.6,261.2,-32.4,-28.6,'solar'],[255.8,258.8,-44.6,-43,'solar']]},{r:[256,268.8,-43.4,-33.6],h:3.4,roof:'hip',col:0x8fae8d,tile:21,on:[[265.4,267.8,-40,-37,'solar'],[261.4,264.8,-42.4,-40.2,'solar']]},{r:[264.7,271.2,-17.5,-9.6],h:3.1,roof:'flat',col:0x6f8a96,rim:.3,win:0,doors:[['o+',268.1,4.7,2.2,0xe2e0d9]]}],stacks:[[256.4,-26.4,5.6]]},
 n29:{wings:[{front:[['o+',281.4]],r:[274.6,285,-47.5,-28],h:3.5,roof:'hip',col:0x6b655f},{r:[277,292.4,-42,-31],h:3.5,roof:'hip',col:0x6b655f,on:[[288.6,291,-38,-35,'solar']]},{r:[286.4,291.4,-31.2,-24.6],h:3,roof:'flat',win:glass},{r:[273,278.6,-32,-28],h:2.8,roof:'flat'},{r:[271.3,277.9,-15.2,-9.6],h:3.1,roof:'flat',rim:.3,win:0,doors:[['o+',273.2,2.5,2.2,0x4b5258],['o+',276,2.5,2.2,0x4b5258]]}],stacks:[[282.4,-35.4,6.4]]},
 n31:{wings:[{r:[295.6,309.4,-40.4,-28.6],h:3.5,roof:'hip',col:0x706a66,on:[[306,307.2,-35.2,-33.8,'glass']]},{r:[296,300,-47.4,-40],h:3,roof:'flat',col:0x4a4a4a,on:[[296.5,299.5,-46.6,-41.2,'solar']]},{front:[['o+',305.4]],r:[303.4,307.4,-29.6,-26.8],h:2.8,roof:'gable',run:'o',col:0x625d5a,pitch:.7},{r:[295.8,301.4,-30.4,-27.4],h:2.8,roof:'flat',win:glass},
  {r:[292.6,298.2,-14,-9],h:2.5,roof:'flat',rim:.25,wall:0x99705f,cap:0x99705f,brick:1,win:0,doors:[['o+',294,2.3,2.05,0x6d4031],['o+',296.7,2.3,2.05,0x6d4031]]}],stacks:[[305.6,-33.4,6.6]]},
 n33:{wings:[{front:[['o+',323.5]],r:[320.4,337.8,-22,-13.2],h:6,f:2,roof:'hip',col:0x3c3d43,tile:21,pitch:.42,dark:1,win:[3.4,.32,.75,2.25],on:[[324,334.4,-20.6,-19.2,'solar']]},{r:[320.4,337.8,-25.2,-22],h:3,roof:'flat',win:glass,dark:1},{r:[313.7,320.4,-22.4,-9.1],h:3.6,roof:'flat',rim:.4,col:0x3f4146,win:0,doors:[['o+',315.4,2.4,2.2,0x3d4246],['o+',318.6,2.4,2.2,0x3d4246]]},{r:[321.6,325.4,-13.2,-11.4],h:3,post:1}]},
 b8:{wings:[{r:[315.6,325,-54.6,-38],h:4.6,f:2,roof:'hip',col:0xa9664c},{front:[['d+',-43]],r:[320,337.4,-47.8,-38],h:4.6,f:2,roof:'hip',col:0xa9664c,on:[[328.6,329.8,-46.2,-44.8,'glass']]},{r:[325,331.6,-51,-47.6],h:2.7,roof:'flat'}],stacks:[[333.4,-44,8.6]]},
 // past Broadway Avenue
 h9:{wings:[{front:[['d-',-40]],r:[358.6,372.4,-49,-30],h:4.8,f:2,roof:'hip',col:0x595c62,wall:0xe6cdbf,on:[[362,363,-36.8,-35.6,'glass'],[362,363,-41.8,-40.6,'glass']]},{r:[369,372.4,-39.4,-34.8],h:2.8,roof:'flat',win:glass}]},
 n35:{wings:[{r:[366.4,385,-28.6,-20],h:3.3,roof:'gable',run:'d',col:0x4a4643,wall:PINK,pitch:.5,on:[[376,377.4,-27.4,-26.2,'glass']]},{r:[374.4,380,-22,-17.4],h:3.3,roof:'gable',run:'o',col:0x4a4643,wall:PINK,pitch:.75},{front:[['o+',364]],r:[360.2,366.4,-28.8,-19],h:3,roof:'flat',wall:PINK,col:0xbcbcb8},{r:[354.7,360.2,-29,-22],h:2.7,roof:'flat',rim:0,col:0xeceae4,win:0,doors:[['d-',-25.5,5,2.2,0xe2e0d9]],on:[[355.4,357.8,-28.2,-24.6,'solar']]},{r:[366.2,373.6,-20,-17.6],h:2.5,roof:'lean',to:['o-'],pitch:.15,col:0xa7b9bd,tile:21,win:glass}]},
 n37:{wings:[{r:[389.8,403.8,-32.2,-22.6],h:3.3,roof:'gable',run:'d',col:0x4d4a4a,pitch:.6,on:[[400.6,402,-30.6,-29,'solar']]},{front:[['o+',397.7]],r:[396,399.4,-24.4,-21],h:3.2,roof:'gable',run:'o',col:0x4d4a4a,pitch:.7}],stacks:[[392.5,-27.4,7]]},
 n39:{wings:[{r:[410.4,421.2,-19,-8],h:5,f:2,roof:'gable',run:'o',col:0x3f3f42,pitch:.42,dark:1,wall:CREAM},{front:[['d-',-5.8]],r:[410.4,421.2,-8,1.6],doors:[['d-',-1.5,4.4,2.2,0xe6e4dd]],h:5,f:2,roof:'gable',run:'o',col:0x3f3f42,pitch:.4,dark:1,wall:CREAM},{r:[411.8,421.2,-23.8,-19],h:2.9,roof:'flat',win:glass}]},
 // Table Mountain behind you: the other side
 n6:{wings:[{front:[['o-',12.4]],r:[6.4,20.6,7.8,23.2],h:5.4,f:2,roof:'hip',col:0xaeb1ad,tile:21,pitch:.5,dark:1},{r:[5.5,7,19.4,23.4],h:2.8,roof:'flat'},{r:[20.6,22.6,9,22.6],h:3,roof:'flat',rim:0,col:0xc4c6c2,win:glass,dark:1,on:[[20.9,22.6,15.6,22.2,'solar']]}],stacks:[[13.3,16,9.4]]},
 n8:{wings:[{front:[['o-',42.4]],r:[34,45.4,10,22.6],h:4.2,roof:'hip',col:0x4c4648},{r:[32.4,36,16,22.6],h:3.4,roof:'hip',col:0x4c4648},{r:[37.4,44.6,22.6,26],h:2.8,roof:'flat',rim:0,col:0xe9e7e0,win:glass},{r:[40.8,44.8,30,38],h:2.8,roof:'flat'}],stacks:[[36,14.8,7]]},
 n10:{wings:[{front:[['o-',60.4]],r:[49,63,15,21.8],h:3.6,roof:'hip',col:0x76767a},{r:[53.6,63,18,30.4],h:3.6,roof:'hip',col:0x76767a},{r:[62.8,66.8,14.6,20.6],h:2.8,roof:'flat',rim:0,col:0x66706a}]},
 n12:{wings:[{front:[['o-',77.8]],r:[70,82.6,12.8,22.8],h:5.8,f:2,roof:'hip',pitch:.32,col:0x8c8985,dark:1,win:[3.4,.55,.7,2.5]},{r:[68,83,22.8,28],h:3.2,roof:'flat',dark:1,win:glass,on:[[72,73.2,24.6,26,'glass'],[77.8,79,24.6,26,'glass']]},{r:[73.6,81,28,31.6],h:3,roof:'lean',to:['o-'],pitch:.14,col:0x7f8184,tile:21,dark:1,win:glass},{r:[67.4,74,2.5,8.4],h:2.8,roof:'flat',win:0,doors:[['o-',70.6,4.9,2.2,0xeceae4]]}]},
 n14:{wings:[{front:[['o-',93]],r:[85.9,94.4,12.6,28.6],h:3.6,roof:'hip',col:0x9a8f84},{r:[93.4,102.4,9,28.6],h:3.6,roof:'hip',col:0x9a8f84,on:[[95.6,96.3,16,17,'glass'],[95.6,96.3,20.6,21.6,'glass'],[99.8,100.5,17,18,'glass']]},{r:[102.4,104,14,28.4],h:2.8,roof:'flat',win:0},{r:[96.8,103.2,2.9,8.8],h:2.7,roof:'flat',win:0,doors:[['o-',100,4.9,2.15,0xd2d3d1]]}],stacks:[[93.2,27.6,6.4]]},
 r20:{wings:[{r:[106.6,117,16,28.4],h:5.2,f:2,roof:'hip',col:0x57483f},{front:[['o-',111.2]],r:[108.4,114,14.6,20],h:5.2,f:2,roof:'gable',run:'o',col:0x57483f,pitch:.7},{r:[114,119.6,27,30],h:2.8,roof:'flat',col:0xa9b3ba},{r:[102.8,106.6,25.2,29.6],h:2.8,roof:'flat'}],stacks:[[110.4,16.4,9.8,0x9a6a55]]},
 r17:{wings:[{front:[['o-',150.4]],r:[146,163.4,12.4,21.6],h:4.2,f:1,roof:'hip',col:0x585c62,pitch:1.05,win:[2.9,.5,1,2.4]},{r:[151.8,157.8,12,21],h:7.4,f:2,roof:'hip',col:0x585c62,pitch:.7,on:[[155.6,157,14.8,18.2,'solar']]},{r:[146.6,151,14.6,20],y:4.3,h:2.1,f:1,roof:'flat',wall:0x9a9d9e,win:[1.5,.7,.5,1.7]},{r:[158.2,161.6,11.6,15],y:4.2,h:2.2,f:1,roof:'hip',col:0x585c62,wall:0x9a9d9e,win:[1.5,.7,.5,1.7]},{r:[157.8,163.8,20,24],h:3,roof:'flat',on:[[158.6,163,20.7,23.3,'glass']]},{r:[163.4,166,16,26],h:2.8,roof:'flat',win:0}],stacks:[[152.2,20.2,11.6],[162.4,17,8.8]]},
 n20:{wings:[{front:[['o-',180.2]],r:[172.6,183,12,22.4],h:3,f:1,roof:'gable',run:'o',col:0x4a4a4f,pitch:1.2,shingle:0x77706a},{r:[174.6,181,12.05,13],y:3,h:2.3,f:1,roof:'flat',rim:0,win:[2.8,.45,.7,2]},{r:[180.8,183.6,14,18.2],y:3,h:2.5,f:1,roof:'flat'},{r:[167.4,172.6,16,22.6],h:2.8,roof:'flat',win:0,doors:[['o-',170,4.2,2.2,0x3a3d40]]},{r:[180.6,184,9.4,13],h:2.8,roof:'flat'}],stacks:[[180.4,17.4,9.8]]},
 n22:{wings:[{front:[['o-',214.4]],r:[211.8,220,12.4,30],h:3.2,roof:'hip',col:0xab5f4a,on:[[216.8,218.6,15.8,17.8,'solar']]},{r:[217,230.8,16.4,28.4],h:3.2,roof:'hip',col:0xab5f4a,on:[[220.6,227.6,18.2,19.3,'solar'],[227.8,228.8,21.6,22.8,'glass']]},{r:[212.8,231,28.2,31],h:2.8,roof:'flat',rim:0,col:0xdfe1de}],stacks:[[211.9,19.2,6.6]]},
 n24:{wings:[{r:[236.6,248,15,22.4],h:5.6,f:2,roof:'gable',run:'d',col:0x55555a,pitch:.85},{r:[239.4,244.4,20.6,26.6],h:5.4,f:2,roof:'gable',run:'o',col:0x55555a,pitch:.95},{r:[248,252.8,15,24],h:5.2,f:2,roof:'flat',on:[[249.6,250.8,17,18.2,'glass'],[249.6,250.8,20.6,21.8,'glass']]},{r:[240.4,249.2,23.4,31],h:3.2,roof:'flat',win:glass,on:[[245,248.6,25,30,'solar']]},{r:[231.8,236.6,19,31],h:2.9,roof:'flat',col:0xc3cfcd},{front:[['o-',242.8]],r:[241.4,244.2,13.4,15.2],h:3,roof:'gable',run:'o',col:0x55555a}],stacks:[[242.6,15.4,10.2]]},
 g2:{wings:[{r:[280.6,289.8,12.2,26.8],h:3.5,roof:'hip',col:0x5b514c},{front:[['o-',293]],r:[285,299,15.8,26],h:3.5,roof:'hip',col:0x5b514c},{r:[292.4,299,26,31],h:2.6,post:1,slats:1,col:0x8e8b86}],stacks:[[281.6,16.8,6.6]]},
 g1:{wings:[{front:[['o-',331]],r:[326.6,335.6,8.8,24],h:4.6,f:2,roof:'hip',col:0x85827e,on:[[332.6,334.6,12.2,13.6,'solar']]},{r:[327,340.4,13.8,23.6],h:5.3,f:2,roof:'hip',col:0x85827e,on:[[331.4,333.2,15,17.2,'solar'],[333.6,335.4,15,17.2,'solar'],[335.9,336.9,15,17.2,'solar']]},{r:[323.6,327,11,15.8],h:2.9,roof:'hip',col:0x85827e},{r:[321.6,327,18.6,22.4],h:2.9,roof:'hip',col:0x85827e},{r:[334.4,340.4,23.4,27],h:2.9,roof:'hip',col:0x85827e},{r:[340.6,346.6,17.4,22.2],h:2.6,post:1,slats:1}],stacks:[[327,13.2,8.6]]},
 n30:{wings:[{front:[['o-',364.4]],r:[353.4,365.4,8.2,17.2],h:5.6,f:2,roof:'hip',col:0x6b645c,pitch:.45,win:[2.9,.36,.9,2.2],dark:1},{r:[349.6,356.8,8,21],h:2.9,roof:'hip',col:0x6b645c,pitch:.5,win:0,doors:[['o-',353.4,5.2,2.2,0x4a5056]]},{r:[358.4,365.4,13,21.4],h:3.2,roof:'hip',col:0x6b645c},{r:[364,376.4,8.8,17.6],h:3.2,roof:'hip',col:0x6b645c}]},
 l1:{wings:[{front:[['o-',400]],r:[397,409,10.4,24],h:3.4,roof:'hip',col:0x7d7e82},{r:[393.8,397,17.4,23],h:2.8,roof:'flat',win:0}],stacks:[[402.6,11.8,6.6]]},
}

// ---------------------------------------------------------------- walls, fences, hedges and gates: every plot is closed all round
const w=(h=1.8,more={})=>['wall',{h,...more}],side=['panel',{h:1.8}],ivy=(h=2,more={})=>['wall',{h,ivy:h-.12,...more}]
// the plots with an electric fence. It runs right round the plot, over the side and back walls, the gates and the garage too
const ELECTRIC=[[4.4,29.4,-35,-7.2],[29.4,48,-50,-7.3],[188.8,209.6,-49.2,-8.6],[251,271.9,-49.2,-8.6],[271.9,292.5,-49.2,-9.1],[313.4,341.8,-36,-9],[29.2,48,2.9,49],[48,66.8,2.6,49],[85.4,104.4,2.9,30.4],[137.6,167,3.3,26.6],[208.2,232.4,3.5,31.9],[232.4,267.6,3.6,32]]
const LINES=[
 // 5 to 13: Hiddingh Avenue round the corner to the graveyard
 [[4.4,-35,...w(2,{piers:4.5})],[4.5,-11.2,...w(2)],[7.6,-7.3,...ivy(2,{piers:4.4})],[12.4,-7.2,...w(2)],[12.9,-8.3,'gate',{h:2,col:0xd8d6cf,type:13,pier:WHITE}],[14.2,-8.3,...w(2)],[14.8,-7.2,...ivy(2,{piers:4.6})],[29.4,-7.3,...w(2)],[30.6,-8.4,'house',{zap:3.1}],
  [37.2,-8.4,...w(2)],[38,-9.6,'gate',{h:1.9,col:TIMBER,type:21,pier:0xa9a99f}],[41,-9.6,...w(1.6,{col:0xa9a99f})],[41,-7.4,'hedge',{h:1.75,t:1.1,zap:.02}],[48,-7.4,'wall',{h:1.7,brick:1,col:BRICK,cap:BRICK}],[49.6,-7.4,...w(1.9)],[55,-7.4,'hedge',{h:2,t:1}],[57.6,-7.4,'wall',{h:1.7,brick:1,col:BRICK,cap:BRICK}],
  [58,-9,'gate',{h:1.9,type:17,col:BLACK,pier:BRICK,brick:1}],[59.4,-9.2,'wall',{h:1.75,brick:1,col:BRICK,cap:BRICK}],[60.2,-7.7,'wall',{h:1.75,brick:1,col:BRICK,cap:BRICK}],[61.4,-8.3,'wall',{h:1.75,brick:1,col:BRICK,cap:BRICK}],[62.2,-10.2,'gate',{h:1.9,type:17,col:BLACK,pier:BRICK,brick:1}],[65,-10.2,...w(1.9)],[65.4,-7.4,...w(1.9)],
  [68.4,-7.4,'gate',{h:1.7,type:17,col:STEEL,pier:WHITE}],[71.6,-7.4,...w(1.9)],[74,-7.3,...w(1.7,{piers:5.2})],[82,-7.2,...w(1.95,{ivy:1.2})],[85.8,-6.6,...w(2)],[100.8,-6.5,'gate',{h:1.8,type:17,col:BLACK,pier:WHITE}],[104.6,-6.6,'mesh',{h:1.6}],[107.8,-6.8,'gate',{h:1.7,type:22,col:0xa9b0ae,post:0x9aa19f}],[109.2,-6.8,'mesh',{h:1.6}],
  [120.4,-6.8,'mesh',{h:1.6}],[123.6,-10,'mesh',{h:1.6}],[124,-40]],
 [[4.4,-35,...side],[29.3,-35]],[[29.3,-50,...side],[29.4,-7.3]],[[48,-50,...side],[48,-7.4]],[[66.9,-50,...w(1.9)],[66.9,-24,...w(1.9)],[66.9,-7.4]],[[85.8,-50,...side],[85.8,-6.6]],[[104.8,-40,...w(1.9)],[104.6,-6.6]],
 [[29.3,-50,...side],[85.8,-50]],[[85.8,-40.4,...side],[104.8,-40,...side],[124,-40]],
 // 15 Ravensberg Avenue to 33: between Ravensberg and Broadway
 [[139.8,-53.8,...side],[140,-37,'fence',{h:1.7,col:TIMBER,ivy:1.6}],[140,-14.6,'fence',{h:1.7,col:TIMBER,ivy:1.6}],[144.6,-9.4,'hedge',{h:2,t:1.1,leaf:0x6a6a35}],[150.3,-9.2,'gate',{h:1.9,col:TIMBER,type:21,post:TIMBER}],[151.4,-9.2,'fence',{h:1.7,col:0x4a4038,top:.35,wide:.7}],[157,-9.2,'gate',{h:1.8,col:0x3d3832,type:21,post:0x3d3832}],[160.6,-9.2,'hedge',{h:2,t:1.2}],
  [167.8,-9.2,...w(1.9)],[170.4,-9.4,'gate',{h:1.8,type:17,col:0xe4e2da,pier:WHITE}],[176.4,-9.4,'bars',{h:1.8,foot:.7,col:0xe4e2da}],[177.6,-9.4,'gate',{h:1.8,type:17,col:0xe4e2da,pier:WHITE}],[178.8,-9.4,'bars',{h:1.8,foot:.7,col:0xe4e2da,piers:4.5}],[188.8,-9,'bars',{h:1.8,col:0xb7c0bf}],[193,-9,'bars',{h:1.6,ivy:1.5}],[203.8,-9.4,'gate',{h:1.6,col:0xe8e6df,type:6,post:0xb9bdbb}],[206.2,-9.4,'bars',{h:1.3,ivy:1.25}],
  [209.6,-8.6,'bars',{h:1.3,ivy:1.25}],[222.4,-8.6,'gate',{h:1.7,type:17,col:BLACK,pier:BRICK,brick:1}],[226.2,-8.6,'hedge',{h:1.6,t:1}],[230.2,-8.6,'hedge',{h:2.3,t:1.2}],[232.4,-8.6,'gate',{h:1.9,type:17,col:BLACK,pier:WHITE}],[235.4,-8.6,'hedge',{h:2.3,t:1.2}],[251,-8.6,'hedge',{h:2.3,t:1.2}],[264.7,-9.6,'house',{zap:3.45}],[277.9,-9.6,...w(2,{piers:3.8})],[286.8,-9.6,'gate',{h:1.95,col:STEEL,type:21,pier:WHITE}],[288,-9.6,...w(2)],
  [290,-9.6,'gate',{h:1.9,col:0x4a5560,type:6,pier:WHITE}],[292.4,-9.1,'house'],[298.2,-9.1,'gate',{h:2,col:0x5b3a2c,type:21,pier:0x99705f,brick:1}],[299.4,-9.1,'fence',{h:1.7,col:TIMBER,ivy:1.65,top:.5}],[313.4,-9,...w(2)],[313.7,-9.1,'house',{zap:4.05}],
  [320.4,-9.1,...w(2.25)],[326,-9.1,'gate',{h:2.1,type:17,col:BLACK,pier:WHITE}],[327.3,-9.1,...w(2.25)],[334,-9.1,...w(1.9,{ivy:1.6})],[337.4,-9,...w(1.9,{ivy:1.6})],[341.8,-13.6,...w(1.9)],[341.8,-36,...w(1.9)],[341.8,-55]],
 [[139.8,-37,...side],[167.8,-37]],[[167.8,-53.8,...side],[167.8,-9.2]],[[188.8,-49.2,...side],[188.8,-9]],[[209.6,-49.2,...side],[209.6,-8.6]],[[230.2,-49.2,...side],[230.2,-8.6]],[[251,-49.2,...side],[251,-8.6]],[[271.9,-49.2,...w(1.9)],[271.9,-15.3]],[[292.6,-49,...w(1.9)],[292.4,-9.1]],[[313.4,-49,...side],[313.4,-9]],
 [[139.8,-53.8,...side],[167.8,-53.8]],[[167.8,-49.2,...side],[313.4,-49]],[[313.4,-36,...w(1.9)],[341.8,-36]],[[313.4,-49,...side],[313.4,-55,...side],[341.8,-55]],
 // 35 to 39: from Broadway to the end of the street
 [[354.2,-49.6,...w(1.9,{col:PINK})],[354.3,-29.2,'house'],[354.3,-22,...w(1.9,{col:PINK})],[354.3,-13.4,...ivy(2.1,{col:PINK,top:.5})],[358.8,-8.6,...ivy(2.1,{col:PINK,top:.5})],[366.2,-8.4,'gate',{h:2.1,col:0x3a3a38,type:21,pier:PINK}],[367.4,-8.4,...ivy(2.1,{col:PINK,top:.4})],[386,-8.2,...w(1.8,{ivy:1.6})],
  [398,-8.2,...w(1.8,{ivy:1.6})],[404.4,-8.2,...w(1.7)],[404.4,-4.4,'gate',{h:1.8,type:17,col:BLACK,pier:WHITE}],[404.4,1.4,...w(1.7)],[404.4,4.6,...side],[424.8,4.6]],
 [[354.3,-29.4,...w(1.9,{col:PINK})],[386,-29.4]],[[386,-49.6,...side],[386,-8.2]],[[354.2,-49.6,...side],[386,-49.6]],[[405.2,-39,...side],[405.2,-8.2,...side],[404.4,-8.2]],[[386,-39,...side],[423.6,-39,...side],[424.8,4.6,...side],[424.8,26]],
 // 6 to 14 and round into Ravensberg Avenue
 [[4.9,26.2,...w(1.9,{ivy:1.6})],[4.8,7,...w(2.1)],[5.2,4.8,'gate',{h:2.1,col:0x4a3f38,type:7,pier:WHITE}],[5.9,3.6,...w(2.1)],[7,3,...w(1.6,{ivy:1.5,top:.7,wide:1.2})],[29.2,3,'hedge',{h:1.6,t:1.1,zap:.1}],[39.4,2.9,'fence',{h:2,col:0x7a6a58,ivy:1.1}],[42.8,2.9,'gate',{h:2,col:SLAT,type:6,post:0x4a4d4c}],[46.6,2.9,'hedge',{h:3.2,t:1.4}],
  [62,2.9,'fence',{h:2,col:0x2f4a3a}],[62.2,6,'gate',{h:2,type:17,col:0x24402f,post:0x24402f}],[66.4,6,'fence',{h:2.1,col:0x2f4a3a}],[66.8,6]],[[66.8,2.6,'fence',{h:2.1,col:0x2f4a3a}],[67.4,2.5,'house'],[74,2.5,...w(1.9,{ivy:1.7})],[76,2.7,'gate',{h:1.9,type:17,col:BLACK,pier:WHITE}],[79.6,2.7,...ivy(1.95)],[85.4,2.9,...ivy(1.9)],[93.4,3,'gate',{h:2,col:0x33383a,type:21,post:0x33383a}],[94.7,3,...ivy(1.9)],
  [96.8,2.9,'house',{zap:2.95}],[103.2,2.9,...w(1.9)],[116.2,3.1,...w(1.9)],[122,8.4,...w(1.9)],[122.2,30.6]],
 [[29.2,49,...side],[29.2,3]],[[48,49,...side],[48,2.9]],[[66.8,49,...side],[66.8,6,'panel',{h:1.8,zap:0}],[66.8,2.6]],[[85.4,49,...side],[85.4,30.4,...w(1.9)],[85.4,2.9]],[[104.4,30.4,...w(1.9)],[104.2,2.9]],
 [[4.9,26.2,...side],[29.2,26.2]],[[29.2,49,...side],[85.4,49]],[[85.4,30.4,...side],[122.2,30.6]],
 // 17 Ravensberg Avenue and 20, to Thibault Avenue
 [[137.6,26.6,...w(1.9,{piers:4.6})],[137.6,8.2,...w(1.9,{ivy:1.3})],[142.4,3.4,...w(1.9,{piers:4.8,ivy:1.2})],[152,3.4,...w(1.9,{piers:4.8})],[167,3.3,...w(1.9)],[168,3.3,'gate',{h:1.9,col:0x4a4744,type:21,pier:WHITE}],[174.5,3.3,'bars',{h:2,ivy:2.1}],[182.6,3.2,'gate',{h:1.9,col:0x4a4541,type:21,pier:0x6e675f}],[183.8,3.2,'bars',{h:2,ivy:2}],[191,3.2,'bars',{h:2,ivy:2}],[195.6,8,'bars',{h:2,ivy:2}],[195.6,26.6]],
 [[137.6,26.6,...side],[195.6,26.6]],[[167,26.6,...side],[167,3.3]],
 // 22 to Avenue Grande
 [[208.2,31.8,'bars',{h:1.8,col:0xe4e3dd,foot:.5}],[208.2,8,...w(1.9,{ivy:1.6})],[212.8,3.6,'gate',{h:1.9,col:0x9da1a0,type:6,pier:WHITE}],[216.4,3.5,'bars',{h:2.1,ivy:1.95}],[232.4,3.6,'bars',{h:2.1,ivy:1.95}],[236.4,3.7,'gate',{h:1.9,col:BLACK,type:17,pier:WHITE}],[239.6,3.7,...w(1.8,{piers:4.4})],[254,3.8,...w(1.8,{ivy:1.3})],[267.6,3.9,'panel',{h:1.75,top:1.1,wide:1.3}],[298.6,4.1,'panel',{h:1.75,top:1.1,wide:1.3}],[303.2,8.8,'panel',{h:1.75,top:1.1,wide:1.3}],[303,32.2]],
 [[208.2,31.8,...side],[303,32.2]],[[232.4,31.9,...w(1.9)],[232.4,3.6]],[[267.6,32,...side],[267.6,3.9]],
 // Avenue Grande to Lady Anne Avenue, where the first house has a hedge grown right over its wall
 [[315.8,40.6,...w(1.9,{col:CREAM,top:.6})],[315.8,9,...w(1.9,{col:CREAM,top:1.2,ivy:1.8})],[320.6,4.3,...w(1.9,{col:CREAM,top:1.4,wide:1.4,ivy:1.8})],[348,4.3,...w(1.9,{col:CREAM})],[349.4,4.3,...w(1.9,{col:CREAM})],[349.4,8,'house'],[356.8,8,...w(1.95)],[356.8,4.4,...w(1.95)],[359.8,4.4,'bars',{h:1.95,foot:1.15,col:0x7e8a92,wall:WHITE,piers:4.6}],[363.8,4.4,'gate',{h:1.95,col:0x7e868c,type:21,pier:WHITE}],[365.2,4.4,'bars',{h:1.95,foot:1.15,col:0x7e8a92,wall:WHITE,piers:4.6}],[371,4.4,...w(1.8,{piers:3})],[375.6,4.5,...w(1.8)],[380.2,9.2,...w(1.8,{piers:4})],[380.2,26.6]],
 [[315.8,40.6,...side],[348,40.6,...side],[348,4.3]],[[348,26.4,...side],[380.2,26.6]],
 [[392.8,26.6,...w(1.6,{ivy:1.5})],[392.8,9.4,...w(1.6,{ivy:1.5})],[397.4,4.8,...w(1.6,{ivy:1.5})],[404.4,4.6]],[[392.8,26.6,...side],[424.8,26]],
].map(l=>K.electrify(l,ELECTRIC))
const POOLS=[[76,80,36.4,42.4],[22.6,26,-22.4,-15.6],[23.6,25.8,12,18.6,0,0x4aa58c],[51,55.6,7,13.4,1,0x2f8a66,0xa2674f],[59,61.4,-32,-28,1],[88,92.4,-17,-8.4,0,0xaaa69a],[107.6,117,4.8,8.4,0,0x2f9a50],[86.2,88.6,5.2,8.8],[159.6,166.4,-35.4,-31,1],[175.4,187,-47.4,-43],[254.8,258.2,-16,-12,1],[253.6,262.8,24.8,28],[270.6,276.8,8,17,1,0x4c6f82,0xa2674f],[301,308.6,-47.6,-45],[335,339.4,-34.4,-26.4],[338,343.6,9,15.6,1,0x2b7cc0,0xa2674f],[362.2,366.6,-13.4,-11],[369.4,378.4,20.8,24.6,1,0x3f9fd0],[376,382.4,-42.4,-33],[398.4,403,-18,-13]]
// drives, paths and yards
const PAVED=[[72,75.5,31.6,44,0xb5a595],[80.5,82.6,31.6,44,0xb5a595],[75.5,80.5,31.6,35.9,0xb5a595],[75.5,80.5,42.9,44,0xb5a595],[372.8,375.5,-46,-31.4,0xa2674f],[382.9,384.4,-46,-31.4,0xa2674f],[375.5,382.9,-46,-42.9,0xa2674f],[375.5,382.9,-32.5,-31.4,0xa2674f],[12.8,14.4,-15,-5.6,0x8d6f60],[30.8,37,-8.3,-5.6,0x9a958b],[38,41,-30,-5.6,0x8d6f60],[58,59.6,-13,-5.6,0x8d6f60],[62,67,-36,-5.6,0x8b5b48],[68,72.8,-26,-5.6,0x8b5b48],[93.5,94.6,1,12,0xb9b2a5],[101,104.4,-24,-5.6,0x6f6d6a],[96.8,103.2,1,3,0xa7a39a],[67.4,74,1,2.6,0xb9b5aa],[62.4,66.2,1,14,0x77716b],[42.8,46.6,1,9.6,0x9a958b],[33,45.6,3.6,9.8,0x9a958b],
 [150.4,151.2,-18,-5.6,0xa49c90],[157,160.6,-18.4,-5.6,0x8b5b48],[152,167,-18.4,-16,0x8b5b48],[169.8,176.4,-15.6,-5.6,0xc9c2b4],[177.6,178.8,-20.6,-5.6,0xa98f72],[168.2,174.3,1,16,0xb3aea3],[144,152,10,14,0xb9b2a5],[182.6,183.8,1,9.2,0xb3a78f],[204,206,-28,-5.6,0x6f6d6a],[213,216,1,12,0x9a958b],[223,226,-30,-5.6,0x7d6a62],[229.6,235.4,-8.6,-5.6,0x6f6d6a],[232.6,235.2,-30,-8.6,0x6f6d6a],[236.6,239.4,1,13.4,0x9a8f84],[237,252,13.2,15,0xb9b2a5],
 [264.8,278,-9.6,-5.6,0x66625f],[278,286,-9.6,-5.6,0x94786a],[286.9,288,-24,-5.6,0xa9a196],[290,298.4,-9.1,-5.6,0x77716b],[313.8,320.4,-9.1,-5.6,0x8f8a84],[326.2,327.2,-13,-5.6,0xc9c4b8],[366.3,367.3,-18,-5.6,0xa49c90],[349.6,356.6,1,8,0xa39a8c],[364,365,1,8,0xb3aea3],[354.3,360,-28.8,-22,0xa9a196],[404.4,410.4,-6,1.4,0x9a958b],[388,404.4,-5,1.4,0x77716b],[365.6,376,17.8,21,0x8b5b48],[357,376,4.8,8,0x94786a]]

// ---------------------------------------------------------------- the verges, the graveyard and what stands in the street
function graveyard(){
 pave(108.4,113.2,-23,-16,0x9b968b,.016);pave(108.8,112.8,-22.6,-16.4,0xb0aa9d,.02)
 let n=K.toWorld(0,1),tomb=(d,o,y,h,a,b,c)=>{let [x,z]=at(d,o);block(store('trim',x,z),x,z,gnd(x,z)+y,h,a,b,...n,C3(c),8,.4)}
 tomb(110.7,-19.2,-.2,.45,2.7,3.4,0xc9c4b8);tomb(110.7,-19.2,.25,.8,2.1,2.8,0xe9e7e0);tomb(110.7,-19.2,1.05,.14,2.4,3.1,0xf4f2ec);furniture.push([...at(110.7,-20.2),...at(110.7,-18.2),1.2,false])
 let ring=[[109,-22.4],[112.6,-22.4],[112.6,-16.6],[109,-16.6],[109,-22.4]];ring.slice(1).forEach((q,i)=>K.stretch(ring[i],q,'bars',{h:.95,col:BLACK,piers:1.2}))
 for(let y=0;y<3;y++)tomb(110.7,-19.2,1.19+y*.13,.13,1.7-y*.5,2.3-y*.5,0xf4f2ec);for(let e of [-.75,.75])tomb(110.7,-19.2+e,1.5,.34,.16,.16,0xf4f2ec)
 // the board that says who lies here, facing the corner of the street
 for(let e of [-.6,.6]){let [x,z]=at(122.2+e*.26,-15.3+e*.97);pole(0x8f9697,x,1.15,z,.07,2.3,.07)}board(122.25,-15.3,1.75,1.7,1.05,ALONG+Math.PI+.26,about)
 // the path bends from the gate to the tomb
 let bend=[[108.5,-6.2],[108.5,-7],[108.8,-9.6],[110.2,-11.6],[113,-12.8],[115.6,-15.6],[115.4,-18.6],[113.2,-20]];for(let i=1;i<bend.length;i++)for(let k=0;k<4;k++){let p=K.mix(bend[i-1],bend[i],(k+.5)/4);oval(...p,.65,.65,0xb7ad98,.018)}
 for(let i=0;i<46;i++){let d=106+hash(i,3)*17,o=-39+hash(7,i)*31;if(Math.hypot(d-110.7,o+19.4)<4.4)continue;bed(d,d+.5,o,o+.5,.45+.35*hash(i,i),IVY)}
 bed(110,120,-8.4,-7.6,.6,IVY);bed(104.9,107.4,-9,-7.4,.8,IVY);bed(112.4,120,-6.6,-5.7,.4,LUSH)
 let [x,z]=at(110.2,-5.8),[u,v]=at(112,-6.3);beam(0xd8b43a,x,.05,z,u,2.6,v,.07)} // the stay of the pole, in its yellow sleeve
const VERGE=[
 [14,14,()=>{bed(8.4,12.4,-6.9,-6,.75,BLOSSOM);bed(15,29,-6.9,-6.2,.55,LUSH);halt(5,-1);bed(7,29,1.5,2.3,.55,LUSH);for(let [d,o] of [[6.3,2.3],[7.2,1.9]]){let [x,z]=at(d,o);shape(shrub,new T.Color(0x9fb56a),x,.5,z,1.3,1,1.3,0,d)}}],
 [44,16,()=>{bed(41,57,-6.6,-5.8,.6,LUSH);bed(29.4,42.4,1.5,2.2,.6,LUSH);bed(47,61,1.4,1.9,.4,IVY)}],
 [85,20,()=>{bed(74,100,-6.3,-5.5,.5,LUSH);bed(79.8,96,1.4,2.3,.6,LUSH)}],
 [115,16,graveyard],[121,4,()=>halt(121,1,4.4)],
 [152,16,()=>{halt(139,-1);bed(143,156.6,-8.4,-6.4,.75,LUSH);bed(161,170.6,-8.4,-6.2,.75,LUSH);bed(141.5,160.6,1.5,2.7,.65,[...LUSH,0xf3f1ea])}],
 [193,24,()=>{bed(176,203.4,-8.2,-6,.75,LUSH);bed(206.6,221.6,-7.8,-5.8,.7,LUSH);bed(167.6,177.8,1.4,2.2,.5,IVY);bed(180.2,194,1.4,2.2,.5,IVY)}],
 [240,24,()=>{bed(227,262,-7.4,-5.8,.75,LUSH);bed(217,239.8,1.5,2.7,.7,LUSH);bed(242.8,267,1.6,2.9,.7,LUSH)}],
 [290,24,()=>{K.stretch([284.4,-6.2],[286.4,-6.2],'hedge',{h:.8,t:1.1});K.stretch([288.4,-6.2],[289.8,-6.2],'hedge',{h:.8,t:1.1});bed(299.6,313,-7.8,-5.8,.8,LUSH);bed(286,298,2.5,3.3,.6,LUSH)}],
 [330,24,()=>{bed(320.8,325.8,-8.2,-5.8,.65,LUSH);bed(327.6,341,-8.2,-5.8,.65,LUSH);bed(321,347,1.6,3,.75,IVY)}],
 [368,22,()=>{bed(359,369,5.2,6,1.2,LUSH);bed(357.4,359.4,5.2,6,1,LUSH);bed(355,365.8,-7.6,-5.8,.8,IVY);bed(367.8,385,-7.6,-5.6,1.1,LUSH);for(let [a,b] of [[357.2,363.6],[365.6,376]])K.stretch([a,3.5],[b,3.5],'hedge',{h:.55,t:.55})}],
 [396,14,()=>{bed(387,403.6,-7.4,-5.6,.9,LUSH);bed(398,404,1.8,3.8,.8,LUSH)}],
]
// concrete poles on the mountain side carry the street lamps and four wires
const POLES=[[29.6,-5.8],[58.5,-5.7],[100,-5.8],[118.6,-5.9],[143.5,-5.8],[168.4,-5.7],[203,-5.7],[229,-5.7],[255,-5.7],[281,-5.7],[311,-5.8],[332,-5.7],[362,-5.7],[387,-6]]
// across the road stand steel and timber ones, some with a line of their own: [d, o, timber, height, lamp]
const ACROSS=[[25,1.7,0,7.4],[42,1.9,1,7],[69,1.7,0,7.4],[87.3,1.7,0,7.6,1],[107.2,1.7,1,6.6],[235.8,1.9,0,7.6],[273,2.1,1,4.4],[349.2,3.5,1,7],[67.3,-5.9,1,7.4],[313.2,-7.6,1,7]],SPANS=[[0,1],[1,2],[2,3],[3,4]],OVER=[[0,0],[2,4],[7,5],[12,7]] // which of them carry wires to each other, and which to the poles opposite
function wires(a,b,{top=7,n=4,gap=.28}={}){
 let [x,z]=at(...a),[u,v]=at(...b),m=[(x+u)/2,(z+v)/2],mid=(gnd(x,z)+gnd(u,v))/2-gnd(...m)
 for(let i=0;i<n;i++){let y=top+i*gap;beam(BLACK,x,y,z,m[0],y-.35+mid,m[1],.022,airTube);beam(BLACK,m[0],y-.35+mid,m[1],u,y,v,.022,airTube)}}
// the trees that make the street, each with its own shape. The others in the gardens come from the canopy map
const PLANE={bark:0xb3aa9b,low:.45},DARK={leaf:[0x9cc070,0x88ac60],round:.95,low:.22,bark:0x7a6a5a},BARE={bare:1,bark:0xa89e92,low:.3},GRAVE={leaf:[0xa4c470,0x8cb062,0xb4cc7c],low:.24,bark:0x8d8274,limbs:6}
const YELLOW=[0xf4ec92,0xe4e084,0xd8dc8c],ROSE=[0xffb0dc,0xffc4e4]
const TREES9=[[255.6,-20.4,{h:5.5,w:5.5,low:.25,leaf:ROSE}],[300.2,9.6,{h:15,w:15,...PLANE,thick:1}],[300.6,28.6,{h:15,w:14,...PLANE,leaf:YELLOW,thick:1}],[67,38,{h:12,w:12,...PLANE}],[43.4,-12.4,{h:14,w:15,...PLANE,thick:1}],[51,-9.8,{h:13,w:13,...PLANE,thick:.9}],[60.8,-10.4,{h:12,w:10,...PLANE}],[23.6,5.6,{h:6.5,w:6,low:.3,leaf:[0xffe48a,0xf0d874]}],[107.6,-10.8,{h:13,w:9,...DARK}],[111,-13.6,{h:12,w:10,...GRAVE}],[117.6,-14.4,{h:9,w:8,...GRAVE}],[121.6,-20,{h:14,w:11,...GRAVE}],[108.6,-29.4,{h:14,w:12,...GRAVE}],[115.6,-33.6,{h:13,w:11,...GRAVE}],[121.4,-34,{h:12,w:10,...GRAVE}],[107.4,-37,{h:12,w:9,...DARK}],
 [38.4,5.6,{h:6.6,w:5.4,...DARK}],[66.8,2.2,{h:6,w:4.2,low:.3,leaf:[0xc8d486,0xd8b070,0xb8cc78]}],[86,2.1,{h:4.6,w:3.6,low:.3}],[75,-9.4,{h:6,w:5,low:.3}],[145.4,-7,{h:9,w:9,...BARE,lean:1.6}],[152.4,-7,{h:8,w:8,...BARE,lean:-1.2}],[159.6,-6.9,{h:9,w:9,...BARE,lean:1.4}],[166.6,-7.2,{h:14,w:13,...PLANE,thick:.9}],[190.4,1.9,{h:14,w:13,...PLANE}],
 [193,-7.2,{h:12,w:11,...PLANE,leaf:YELLOW}],[205,-7.4,{h:13,w:11,...PLANE,leaf:YELLOW}],[217,-6.9,{h:18,w:14,...PLANE,thick:1,lean:1}],[227.8,-7,{h:16,w:12,...PLANE,thick:.85,lean:-1}],[242.4,2.4,{h:4.6,w:4,low:.25,leaf:BLOSSOM}],[281.4,-19.6,{h:15,w:16,...PLANE,leaf:YELLOW,thick:1}],[303.6,-15.6,{h:15,w:16,...PLANE,thick:1}],
 [322.4,-6.7,{h:6.2,w:6.5,...BARE}],[338.4,-6.8,{h:14,w:15,...PLANE,leaf:[0xf4ff9c,0xdcf08c],lean:1.4}],[358,-6.8,{h:9,w:7,...PLANE}],[361.4,-6.8,{h:9,w:6.5,...PLANE}],[365,-6.6,{h:16,w:14,...PLANE,thick:.95}],[390,-6.8,{h:11,w:9,...BARE,low:.4}],[395.6,3,{h:12,w:12,...BARE,low:.4}],[189.4,15,{h:16,w:17,...PLANE,thick:1}],[202,10,{h:13,w:11,...PLANE}],[328,4.6,{h:5,w:6,...DARK}],[338,4.8,{h:5.4,w:6.5,...DARK}]]
const PALMS=[[236,-9.8,1,7.5],[246,-9.8,1,8.5],[310,-12.4,1,9],[202,16,1,8],[202.4,21,1,7.5]]

// the blocks this file is responsible for: what the tables hold there gives way to it
const ZONES=[[.1,125,-50.3,-5.4],[139,168.4,-54.2,-5.4],[168,314,-49.6,-5.4],[313,342.4,-55.4,-5.4],[353.6,386.6,-50,-5.4],[386,425.4,-39.4,-5.4],[404.6,425.4,-39.4,26.8],[.1,29.4,1.6,26.6],[29,86,1.6,49.4],[85,122.8,1.6,31],[137,196,1.6,27],[207.8,303.6,1.6,32.4],[315.2,348.4,1.6,41],[347.8,380.8,1.6,27],[392.2,425.4,1.6,26.8]]
const zone=(d,o,m=0)=>ZONES.some(r=>K.inRect(d,o,r,m)),homes=Object.values(HOUSES),rows=homes.flatMap(h=>K.rows(h)),solidWings=homes.flatMap(h=>h.wings.filter(w=>!w.y))
K.basins(POOLS)
const PARTS=[...TREES9.map(([d,o,k])=>[[d,o],k.w/2,()=>K.tree(d,o,k)]),...LINES.flatMap(l=>K.parts(l)),...VERGE.map(([d,r,fn])=>[[d,MID],r,fn]),...POOLS.map(p=>[[(p[0]+p[1])/2,(p[2]+p[3])/2],6,()=>pool(p)]),...PAVED.map(p=>[[(p[0]+p[1])/2,(p[2]+p[3])/2],8,()=>pave(...p)]),
 ...POLES.map((p,i)=>[p,3,()=>{let [x,z]=at(...p);let r=Math.atan2(-U[1],U[0]);lampPost(x,z,r,6.6,1.6,true);shape(mastPole,0xb4b5b0,x,4.05,z,.2,8.1,.2);telephonePole(x,z,.1,8.1,{y:7.5,l:.55,ax:0,az:1},[Math.sin(r),Math.cos(r)]);shape(airCube,0x6f6a60,x,7.5,z,.1,1.1,.1);if(i)wires(POLES[i-1],p);for(let [j,k] of OVER)if(j===i)wires(p,ACROSS[k],{top:6.2,n:2,gap:.12})}]),
 ...ACROSS.map(([d,o,timber,h,lamp],i)=>[[d,o],3,()=>{let [x,z]=at(d,o);let r=Math.atan2(U[1],-U[0]);if(lamp)lampPost(x,z,r,6.6,1.6,true);shape(mastPole,timber?0x5b4a3a:0xaeb2b1,x,h/2,z,timber?.22:.15,h,timber?.22:.15);if(h>6)shape(airCube,timber?0x4a3e33:0x33383a,x,h-.5,z,.12,.5,.12);telephonePole(x,z,timber?.11:.075,h,null,lamp?[Math.sin(r),Math.cos(r)]:null);for(let [j,k] of SPANS)if(k===i)wires(ACROSS[j],[d,o],{top:6.2,n:3,gap:.14})}])]
K.keepOpen(...PAVED,...LINES.flatMap(l=>K.gateways(l)),...homes.flatMap(h=>K.doorways(h)))
for(let q of PARTS.slice(-POLES.length-ACROSS.length)){let draw=q[2];q[2]=()=>toppling('mast',...at(...q[0]),draw)} // the poles come last
CITY.plotted??={}
CITY.plotted['Finsbury Avenue']={loose:()=>K.loose(LINES,homes.map(h=>h.wings.filter(w=>!w.y))),at,lanes:[-3.4,-.6],length:402} // for tools/check_walls.js

// the ground behind the walls is mapped as bare earth: here it is lawn
function grass({ground}){let [v,t]=ground[8],[w,u]=ground[7],keep=[];for(let i=0;i<t.length;i+=3){let p=[0,1,2].map(k=>[v[2*t[i+k]],v[2*t[i+k]+1]]),[d,o]=back((p[0][0]+p[1][0]+p[2][0])/30,(p[0][1]+p[1][1]+p[2][1])/30)
 if(d>-10&&d<440&&o>-95&&o<65)for(let q of p){u.push(w.length/2);w.push(...q)}else keep.push(t[i],t[i+1],t[i+2])}ground[8]=[v,keep]}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||data.finsbury)return
 let x0=i*500,z0=j*500,mine=(x,z)=>x>=x0&&x<x0+500&&z>=z0&&z<z0+500
 if(![[5,-20],[5,20],[100,-20],[100,20],[200,0],[300,-20],[300,20],[395,-20],[395,20]].some(p=>mine(...at(...p))))return
 data.finsbury=true
 let middle=p=>back(p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length)
 data.B=data.B.filter(b=>!zone(...middle(b[2]))||b[3])
 for(let b of rows){let xs=b[2].map(q=>q[0]),zs=b[2].map(q=>q[1]);if(mine((Math.min(...xs)+Math.max(...xs))/2,(Math.min(...zs)+Math.max(...zs))/2))data.B.push(Object.assign([...b],{paint:b.paint,draw:b.draw}))}
 data.walls=(data.walls||[]).filter(r=>!zone(...back(r[0],r[1]),3))
 grass(data);data.lamps=(data.lamps||[]).filter(r=>{let [d,o]=back(r[0],r[1]);return !(d>0&&d<404&&o>-8&&o<3.5)})
 data.trees=(data.trees||[]).filter(r=>{let [d,o]=back(r[0],r[1]);return !(d>-2&&d<404&&o>-9.8&&o<4.8)&&!solidWings.some(w=>K.inRect(d,o,w.r,1.4))&&!POOLS.some(p=>K.inRect(d,o,p,1))&&K.clearOf(d,o,.6)&&!(d>104&&d<124&&o<-6&&o>-40)&&![...TREES9,...PALMS].some(t=>Math.hypot(t[0]-d,t[1]-o)<3)})
 for(let [d,o,...more] of PALMS){let q=at(d,o);if(mine(...q))data.trees.push([...q,...more])}
 for(let [d,o,k] of TREES9){let q=at(d,o);if(!k.bare&&mine(...q))(data.woods??=[]).push([...q,0,k.h,k.w])} // how they look from further off
 data.local=[...(data.local||[]),...PARTS.map(([p,r,fn])=>[...at(...p),r+3,fn]).filter(r=>mine(r[0],r[1]))]})
}
