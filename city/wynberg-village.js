'use strict' // keeps the names of the functions below out of the game's own
// Wynberg Village, which people there call Chelsea, and Maynardville Park beside it: Wolfe Street, Durban Road and the west of
// Church Street front by front, read off Street View by eye, the open-air theatre and the park from aerial pictures, and the
// quiet streets between them in the colours and roofs of the place. How to read a front: city/street-kit.js.
{
const {PI,cos,sin,abs,min,max,round,hypot}=Math
const {base,shop,old,hall,flats,house}=CITY.southMain.looks
const {WHITE,CREAM,GREY,LIGHT,SLATE,CHARCOAL,BLACK,RED,BRICK,GREEN,TIN,CONCRETE}=CITY.southMain.paint
const areas=['wynberg'],THATCH=0x8d8272,DARK=0x54504c,TAUPE=0xb9ad9c,CREAMY=0xe9e1cd,IRON=0x23282a
// the usual house of the Village: white walls, a tin roof, sashes with small panes
const cottage={...house,bare:true,stoep:false,high:3.3,wall:WHITE,trim:0xf6f4ee,roof:TIN,iron:1,kind:4,frac:.36,bay:3,sill:.7,head:2.35}
const thatched={...cottage,iron:0,thatch:1,roof:THATCH,high:2.9}
const tall={...cottage,floors:2,high:3.1}
const {even,YOUNG,DENSE}=CITY.southMain
// a house whose front is drawn by hand has windows round the corner too, where no neighbour stands against it
const flank=f=>{let {draw,floors,high,look,kind}=f;if(look!=='house'||kind!==0||!draw||f.shops||f.wrap==='s')return f
 return {...f,sides:true,draw(k){draw(k);if(!k.road&&k.l>5)for(let i=0;i<floors;i++)k.windows(even(-k.l/2+1.8,k.l/2-1.8,max(1,round(k.l/4.2))),i*high+.8,1,1.45,{glass:0x2c343a,frame:0xf6f4ee,panes:[2,4],sill:true})}}}
const flanks=list=>list.map(([a,b,d,f])=>[a,b,d,flank(f)])
// shutters beside the windows of a wall are part of a front's own drawing: s of the windows, their sill, height and width
const shutters=(k,at,y,h,w,c)=>{for(let s of at)for(let e of [-1,1])k.slab(s+e*(w/2+.24)-.2,s+e*(w/2+.24)+.2,y,h,.07,c,13)}
const sashes=(k,at,y=.75,w=1.05,h=1.65,c=0xf6f4ee,shut)=>{k.windows(at,y,w,h,{glass:0x2c343a,frame:c,panes:[2,4],sill:true});if(shut!==undefined)shutters(k,at,y,h,w,shut)}
const panel=(k,s,c,w=1,h=2.15,out=.07)=>{k.slab(s-w/2-.1,s+w/2+.1,0,h+.12,out-.02,0xf4f2ec);k.slab(s-w/2,s+w/2,0,h,out,c)}

// ==================================================================== Wolfe Street, from Church Street south
const W=CITY.streetKit([[7276,9811],[7275,9819],[7275,9836],[7279,9938],[7279,9951],[7278,9967],[7276,9977],[7272,9993],[7267,10013],[7254,10047],[7252,10053],[7220,10132],[7207,10158],[7190,10195],[7161,10259],[7137,10315]],1000),T=W.things
const D=CITY.streetKit([[7163,9812],[7151,9882],[7133,9982],[7133,9993],[7135,10004],[7152,10048],[7167,10077],[7187,10116],[7207,10158],[7229,10196],[7249,10231],[7258,10248],[7288,10300]],1000)
const wolfe={on:['Wolfe Street']}
const WOLFE=[
 // the west side
 [1007,1016.4,9.7,{...tall,roof:0x7d858b,iron:0,kind:0,draw(k){if(!k.road)return;for(let y of [.8,3.9])sashes(k,[1009.2,1014.2],y,1,1.6,0xf6f4ee,BLACK);panel(k,1011.7,BLACK)}}],
 [1062.4,1072.2,10.4,{...cottage,roof:0x98a1a6}],
 // number 57: a veranda of white columns and arches
 [1074.6,1086.2,10.9,{...cottage,roof:0x7f909c,draw(k){if(!k.road)return;let e=[1074.8,1086];k.arcade(...e,2.2,3.1,1.9,even(1075,1085.8,4).slice(1).map((s,i)=>[1075+i*3.6+.25,1075+(i+1)*3.6-.25,2.2,2.3,.45]),WHITE,{from:1.7});k.columns(1075,1085.8,3.6,2.3,1.8,.13,WHITE,{head:true});k.awning(...e,3.35,.35,2.1,0x7f909c,12,.1)}}],
 // number 45: a long beige hall with tall windows, and an entrance of two storeys under a gable with a round vent
 [1094.4,1114.2,7.2,{...hall,high:4.6,wall:0xddd2b8,trim:0xe9e1cd,top:.1,roof:0x8f979b,flat:false,iron:1,gable:1,draw(k){if(k.road)k.windows(even(1095,1113.8,6),.7,1.7,2.7,{glass:0x39434a,frame:WHITE,panes:[3,5]})}}],
 [1114.2,1122.7,7.2,{...hall,floors:1,high:6,wall:0xddd2b8,trim:0xe9e1cd,top:.05,gables:[['point',1118.4,4.2,2.3,0xddd2b8,WHITE,5.95]],draw(k){if(!k.road)return;panel(k,1118.4,BLACK,1.7,2.5,.12);k.slab(1116.6,1120.2,2.85,.22,1.4,WHITE);k.words('45',1118.4,3.4,.4,.6,BLACK,{out:.1});k.windows([1116.3,1120.6],3.7,.9,1.5,{glass:0x39434a,frame:WHITE,panes:[2,3]});k.shape(Array.from({length:14},(_,i)=>[1118.4+.45*cos(PI*i/7),6.7+.45*sin(PI*i/7)]),0x6a6f72,.1,13,.08)}}],
 [1123,1139.4,5.2,{...tall,wall:TAUPE,roof:DARK,iron:0,kind:0,draw(k){if(!k.road)return;for(let y of [.8,3.8])sashes(k,[1129,1133.2,1137.4],y,1.1,1.6);for(let j=0;j<9;j++)for(let s of [1127.25,1139.15])k.slab(s-.22-(j%2)*.08,s+.22+(j%2)*.08,j*.68,.6,.08,WHITE);for(let s of [1129,1137.4]){k.slab(s-1,s+1,3.4,.16,.8,WHITE);k.rail(s-1,s+1,3.56,.85,.78,IRON);k.slab(s-.7,s+.7,.45,.28,.3,0x6d8a4a,18)}panel(k,1131.1,IRON)}}],
 // the corner of Standard Lane: a shop with a tin veranda round it
 [1140,1151.8,7.8,{...cottage,high:3.5,roof:0x99a2a6,wrap:'s',shops:['Chelsea Village',' '],...wolfe,board:0x4d5b53,glass:2.3,canopy:[2.85,2.4,0xa9b1b4,{h:.08,fall:.5,posts:[2.9,.06,WHITE]}]}],
 // number 35: a balcony on carved posts over the garden
 [1199,1208.6,7.6,{...tall,kind:0,wall:WHITE,roof:0x8c979d,gables:[['point',1203.8,2.6,1.7,WHITE,WHITE,6.1]],draw(k){if(!k.road)return;for(let y of [.7,3.8])sashes(k,[1200.8,1206.8],y,1.1,1.8);panel(k,1203.8,0x5b3b2a);k.veranda({y:2.9,top:5.7,out:1.8,gap:3,thick:.18,c:WHITE,rail:[WHITE,1,'bars'],post:[.08,WHITE],upper:[.1,WHITE],roof:[0x8c979d,.12,.5]})}}],
 [1216,1228.6,10.6,{...old,high:3.7,wall:WHITE,trim:WHITE,top:.5,shops:false,kind:4,bay:3.2,frac:.36,sill:.7,head:2.4,sides:true}],
 [1229,1233,9.3,{...old,floors:2,high:3,wall:TAUPE,trim:0xc9beae,top:.3,shops:false,kind:4,gables:[['step',1231,1.6,1,TAUPE,0xc9beae,6.2]]}],
 // the grey corner of Riebeek Street with its balcony all round
 [1233.6,1245.4,5.6,{...tall,high:3.3,wall:0x9aa0a4,roof:0x7f878c,kind:0,wrap:'s',sides:true,draw(k){if(!k.road&&!k.south)return;let L=k.road?even(1235.2,1244.6,4):even(-k.l/2+2,k.l/2-2,4);for(let y of [.5,3.7])k.windows(L,y,1.15,2.1,{glass:0x2c343a,frame:WHITE,panes:[2,4]});k.veranda({y:3.1,top:6.15,out:2,gap:3.4,c:WHITE,wrap:'s',rail:[WHITE,1,'solid'],post:[.13,WHITE,{head:true}],upper:[.11,WHITE],roof:[0x8f979b,.14,.55]})}}],
 // over the street: ARTWENTY and the cafe, low taupe shops with small gables and a tin veranda
 [1256,1268.6,8,{...old,high:4.1,wall:0x8f8a76,trim:0x9d9884,top:.35,wrap:'n',shops:['Artwenty',' '],...wolfe,board:0x34332f,glass:2.3,draw(k){if(k.road)k.awning(1257,1267.6,2.42,.4,1.3,0x2b2d2c,18,.2)}}],
 [1268.6,1284.6,8,{...old,high:4,wall:TAUPE,trim:0xcfc5b6,top:.6,shops:['Prima Cafe',' ',' '],...wolfe,board:0x3b3834,glass:2.3,gables:[['point',1272,1.7,.9,TAUPE,0xcfc5b6,4.6],['point',1281,1.7,.9,TAUPE,0xcfc5b6,4.6]],canopy:[2.6,2.4,0x9fa7a9,{h:.08,fall:.28,posts:[3.1,.06,0x3a3f42]}]}],
 // the long white cottage, straight on the pavement
 [1286,1299.4,6.9,{...cottage,gable:1,high:3,roof:0xaab3b8,kind:0,draw(k){if(!k.road)return;sashes(k,[1288,1291,1295,1298],.8,.95,1.4,BLACK);panel(k,1293,0x2a3a3c)}}],
 // antiques: dark timber shopfronts under a tin canopy on posts with iron lace, urns on the parapet
 [1300,1317,6.7,{...old,high:4,wall:WHITE,trim:0xdedbd2,top:.5,shops:['Fine Art','Antiques','Fine Art'],...wolfe,board:0x4a3426,glass:2.3,canopy:[2.85,3.2,0xa9b1b4,{h:.08,fall:.45,posts:[3.3,.055,WHITE]}],draw(k){if(!k.road)return;for(let s of even(1300.4,1316.6,5))k.finial(s,4.5,.6,0xe4e1d7,'urn',.05);k.rail(1300.2,1316.8,2.55,.25,3.14,WHITE)}}],
 // In-Fin-Art: a white barn whose gable looks up the street
 [1317.8,1325.6,7.2,{...cottage,gable:1,high:3.6,name:'',shops:['In-Fin-Art',' '],...wolfe,board:0x2f3538,glass:2.35,roof:0x9ea6a8,canopy:[2.85,2.4,0xa9b1b4,{h:.08,fall:.4,posts:[3.4,.055,WHITE]}]}],
 // 1898: a curved gable between balustrades and urns, over a dark canopy on brackets
 [1362,1378,5.6,{...old,floors:2,high:3.6,wall:WHITE,trim:0xe9e6dc,top:.8,kind:0,wrap:'n',shops:['Healthy','Desray',' '],...wolfe,board:0x2c3a34,glass:2.35,canopy:[3.2,2.2,0x33393a,{h:.16}],gables:[['curl',1370,2.8,2,WHITE,0xe4e0d4,8]],draw(k){if(!k.road)return;k.windows([1363.8,1367,1370,1373,1376.2],4.3,1.05,1.9,{glass:0x2c343a,frame:WHITE,panes:[2,2],sill:true,shape:'pediment'});k.words('1898',1370,8.7,.45,1.2,0x55585a,{out:.12});for(let s of [1362.4,1366.8,1373.2,1377.6])k.finial(s,8,.65,0xe4e1d7,'urn',.05);k.dentils(1362.2,1377.8,7,.16,.14,0xe4e0d4)}}],
 // The Gatehouse: a beige barn with bargeboards, and the cottage beside it
 [1379.4,1388.6,5.6,{...cottage,gable:1,high:3.8,wall:0xd9cbb0,roof:0x9aa2a5,kind:0,shops:['The Gatehouse'],...wolfe,board:0x4a5a50,glass:2.2,draw(k){if(k.road){k.saddle(1384,4.9,3.8,2.7,3,0x9aa2a5,{type:12});k.awning(1382.6,1385.4,2.9,.4,1.2,0x9aa2a5,12,.08)}}}],
 [1388.8,1400.4,5.6,{...cottage,high:3.2,wall:0xd9cbb0,roof:0x9aa2a5,kind:0,draw(k){if(!k.road)return;sashes(k,[1390.8,1393.4,1398.4],.8,1.05,1.5);panel(k,1396,0x3d4a44)}}],
 // the row of town houses, each in its own colour, with dormers and small gables in tin roofs
 ...[[1422.4,1430.6,CREAMY],[1430.6,1439,0xb4b7b6],[1439,1447.4,WHITE],[1447.4,1455.8,WHITE]].map(([a,b,wall],i)=>[a,b,10+i*.2,{...cottage,high:3.7,wall,roof:0x8d969b,kind:0,draw(k){if(!k.road)return;let m=(a+b)/2;sashes(k,[m-2,m+2.2],.8,1.1,1.6);panel(k,m,[0x2a3a3c,BLACK,0x6b3a2e,0x3d4a44][i]);k.gable('point',i%2?m-2:m+2.2,3.6,1.5,1.7,wall,WHITE);k.windows([i%2?m-2:m+2.2],3.7,.7,.8,{glass:0x2c343a,frame:WHITE,panes:[2,2]});k.awning(m-1.1,m+1.1,2.75,.3,1.2,0x8d969b,12,.08)}}]),
 [1455,1464,8.1,{...old,high:3,wall:WHITE,trim:WHITE,top:.2,shops:false,draw(k){if(k.road){k.slab(1456.6,1461,0,2.3,.06,0x5b3f2c,6)}}}],
 [1478,1508,10.8,{...flats,floors:3,wall:CREAMY,trim:WHITE,roof:0x7d4a3c,flat:undefined,rails:'solid',bay:3.4}],
 // the east side: cottages straight on the pavement from the triangle on
 [1333,1349,-6.4,{...cottage,gable:1,roof:0x6e5648,kind:0,draw(k){if(!k.road)return;sashes(k,[1335,1338.4,1343.8,1347],.8,1,1.5,0xf6f4ee,0x7c93a3);panel(k,1341,0x7c93a3)}}],
 [1398,1407.6,-6,{...old,high:3,wall:WHITE,trim:WHITE,top:.25,shops:false,draw(k){if(k.road)k.slab(1399.4,1404,0,2.35,.06,0x6a4a34,6)}}],
 [1408.4,1421,-3.9,{...thatched,wall:WHITE,kind:0,draw(k){if(k.road)for(let s of [1411,1416])k.slab(s-1.3,s+1.3,0,2.2,.06,0x5b4030,6)}}],
 // the long thatched cottage with green shutters, and the one with buttresses over Victoria Road
 [1436.4,1446.4,-4.2,{...thatched,kind:0,draw(k){if(!k.road)return;sashes(k,[1438.4,1443.8],.8,1,1.35,0xf6f4ee,0x3f6a50)}}],
 [1447,1463.8,-4,{...thatched,kind:0,draw(k){if(!k.road)return;sashes(k,[1449,1452.4,1458.4,1461.8],.8,1,1.35,0xf6f4ee,0x3f6a50);panel(k,1455.4,0x3f6a50)}}],
 [1507,1519.6,-5.6,{...thatched,wall:0xdcdcd6,kind:0,draw(k){if(!k.road)return;sashes(k,[1509.4,1513,1517.4],.8,1,1.3,0xf6f4ee,0x7c3a2c);for(let s of [1507.3,1511.2,1515.2,1519.3])k.slab(s-.25,s+.25,0,2.1,.35,0xdcdcd6,8)}}],
]
const PALE_={h:1.1,col:WHITE},HIGH_={h:2,col:WHITE},HEDGE={h:1.6},BARS={h:1.7,foot:.7,wall:WHITE,col:IRON,piers:3},BLACKS={h:1.9,col:IRON,piers:2.6},PARK={h:2,col:0x26332b,post:0x26332b,piers:2.8},gate=k=>({h:k.h,col:IRON})
const WOLFE_FENCES=[
 [[1007.6,9.9,'bars',BLACKS],[1005.2,9.9,'bars',BLACKS],[1005.2,5.7,'bars',BLACKS],[1011,5.7,'way',gate(BLACKS)],[1012.4,5.7,'bars',BLACKS],[1018,5.7,'bars',BLACKS],[1018,9.9,'bars',BLACKS],[1016,9.9]],
 [[1019.6,20,'bars',BARS],[1019.6,5.8,'bars',BARS],[1030,5.8,'way',gate(BARS)],[1034,5.8,'bars',BARS],[1053,5.6,'bars',BARS],[1051.2,24,'bars',BARS],[1047,39]],
 [[1062.3,24,'wall',PALE_],[1062.3,5.8,'wall',PALE_],[1067,5.8,'way',gate(PALE_)],[1068.4,5.8,'wall',PALE_],[1073.6,5.8,'bars',BARS],[1080,5.8,'way',gate(BARS)],[1081.4,5.8,'bars',BARS],[1087.4,5.8,'bars',BARS],[1087.4,22]],
 [[1163,26,'wall',HIGH_],[1161,5.8,'wall',HIGH_],[1175.4,5.8,'wall',HIGH_],[1175.4,20,'wall',HIGH_],[1172,27.5]],
 [[1184.6,20,'wall',HIGH_],[1184.6,5.8,'wall',HIGH_],[1189,5.8,'way',gate(HIGH_)],[1192.4,5.8,'wall',HIGH_],[1198.6,5.8,'bars',BLACKS],[1203,5.8,'way',gate(BLACKS)],[1204.4,5.8,'bars',BLACKS],[1209.4,5.8,'wall',PALE_],[1220,5.8,'way',gate(PALE_)],[1221.4,5.8,'wall',PALE_],[1232.8,5.8,'house'],[1233.4,9]],
 [[1416,20,'wall',PALE_],[1409.6,5.9,'wall',PALE_],...[1425.4,1433.8,1442.2,1450.6].flatMap(s=>[[s,5.9,'way',gate(PALE_)],[s+1.3,5.9,'wall',PALE_]]),[1455.2,5.9,'wall',HIGH_],[1455.4,8.2]],
 [[1464.2,9,'bars',{...BLACKS,foot:.5,wall:0xd9cfb4}],[1464.4,5.9,'bars',{...BLACKS,foot:.5,wall:0xd9cfb4}],[1472,5.9,'way',gate(BLACKS)],[1477,5.9,'bars',{...BLACKS,foot:.5,wall:0xd9cfb4}],[1508.6,5.9,'bars',{...BLACKS,foot:.5,wall:0xd9cfb4}],[1509,12]],
 // the white wall with ivy over the road
 [[...D.spot(1374,5.4),'wall',{h:2,col:WHITE,ivy:1.4}],[1377.4,-6,'wall',{h:2,col:WHITE,ivy:1.4}],[1386,-6,'way',gate(HIGH_)],[1387.4,-6,'wall',{h:2,col:WHITE,ivy:1.4}],[1397.9,-6]],
 [[1421.2,-6,'wall',HIGH_],[1427,-5.4,'way',gate(HIGH_)],[1430.4,-5.2,'wall',HIGH_],[1436.3,-5]],
]
const WOLFE_PIECES=[
 ...[[1026,5.1],[1060.4,5.1],[1104,5.1],[1146,5.1],[1196,5.1],[1232,5.1],[1284.9,5.1],[1326.6,5.6],[1396.6,5],[1436,5.1],[1474,5.1]].map(([s,d])=>T.pole(s,d,8.6)),
 T.pot(1258,7),T.pot(1262,7),T.pot(1289.6,6.2,0x3a3d3f),T.pot(1296.6,6.2,0x3a3d3f),T.pot(1391.8,5,0x2c2f30),T.pot(1394.6,5,0x2c2f30),T.pot(1399.6,5,0x2c2f30),
 // the red pillar box in front of the antiques
 T.box_(1318,1318.5,4.6,5.1,0,1.5,0xb3262a,13),
 ...[[1270.6,4.9],[1276.4,4.9]].map(([s,d])=>T.stall(s,d,'umbrella',0xe9e6de,2.4,1.4)),T.bin(1299.4,4.4)]
W.build({areas,fronts:flanks(WOLFE),gone:[[1137,7],[1310,4.4],[1322,4.6],[1318.6,3.8],[1325.4,3.8]],fences:WOLFE_FENCES,pieces:WOLFE_PIECES,
 paved:[[1000,1256,2,7.4,4,1],[1256,1326,2,9,1,1],[1360,1402,2,7,1,1],[1020,1052,5.8,16,2,1],[1000,1318,-6.2,-2,4,1],[1331,1540,-6,-2,4,1],[1402,1520,2,6,4,1],[1424,1436,-22,-5.4,2,1]],
 plain:[[996,1326,3.6,26],[1358,1532,3.6,24],[1330,1520,-24,-3.4],[1000,1300,-7.4,-3.4]],
 bays:[[1024,1150,-5.1,-3.3,6,'along',null],[1258,1298,-5.1,-3.3,6,'along',null],[1365,1388,3.3,5.1,6,'along',null]],
 lamps:[[1036,5],[1086,-5],[1140,-5],[1190,-5],[1240,-5],[1296,-5],[1368,-4.7],[1424,4.9],[1480,4.9]],
 trees:[[1045,8,6,5,DENSE],[1057,8.6,9,8,DENSE],[1159,9,8,7,DENSE],[1214,5,5,4,YOUNG],[1254,5.2,4,3,YOUNG],[1470,9,9,8,DENSE],[1500,8,9,8,DENSE]],
 colours:{'Artwenty':['#34332f','#efe9da'],'Fine Art':['#4a3426','#e7d8a8'],'Antiques':['#4a3426','#e7d8a8'],'In-Fin-Art':['#2f3538','#f1efe8'],'The Gatehouse':['#4a5a50','#f1ead8'],'Prima Cafe':['#3b3834','#f1ead8'],'Chelsea Village':['#4d5b53','#f1ead8'],'Healthy':['#2c3a34','#dfe9cf'],'Desray':['#2c3a34','#f1efe8']}})

// ==================================================================== Durban Road, from the church to the triangle and on
const DURBAN=[
 // the west side
 [1056,1072,5.8,{...tall,wall:0x93a2ac,roof:0x6d757a,kind:4}],
 [1083,1096,6.2,{...cottage,high:3.6,shops:['Village Shop',' '],on:['Durban Road'],board:0x4b5a62,glass:2.2,canopy:[2.75,1.7,0xa9b1b4,{h:.08,fall:.35}],draw(k){if(k.road)k.saddle(1089.5,1.2,3.9,1.1,2.2,TIN,{type:12})}}],
 [1096,1109,5.4,{...cottage,gable:1}],
 // 1846, on the cut corner of Riebeek Street: a round-topped gable and blue shutters
 [1246.4,1267.6,5.3,{...cottage,high:3.4,roof:0x98a1a6,kind:0,corner:[4,0],wrap:'n',sides:true,gables:[['round',1258,2,1.9,WHITE,0xe9e6dc,3.4]],draw(k){if(!k.road||k.l<8)return;sashes(k,[1252.4,1255.4,1261,1264.8],.7,1.05,1.6,0xf6f4ee,0x4f7391);panel(k,1258,0xa5302a);k.words('1846',1258,3.9,.4,1,0x55585a,{out:.1})}}],
 [1278,1292,11.9,{...tall,high:2.8,roof:0x7d868b}],
 // number 20: a balcony on both floors between square columns
 [1310.4,1331,5.6,{...tall,high:3.4,wall:WHITE,roof:0x6e6a64,iron:0,kind:0,draw(k){if(!k.road)return;let L=even(1312,1329.4,6);for(let y of [.5,3.9])sashes(k,L,y,1.05,1.9,0xf6f4ee,BLACK);k.veranda({y:3.2,top:6.4,out:1.6,gap:3.5,c:WHITE,rail:[WHITE,1,'solid'],post:[.17,WHITE,{square:true}],upper:[.15,WHITE],roof:[0xe9e6dc,.25,0]})}}],
 [1333,1356,6,{...cottage,high:3.6,roof:0x6e6a64,iron:0,wall:WHITE}],
 // the east side
 [1042,1066.6,-5.9,{...cottage,roof:0x8e979b}],[1073,1085,-5.5,{...cottage,roof:0x9ba3a6}],[1087,1107,-8.5,{...cottage,roof:0x7f888c}],
 [1121,1132.4,-7.4,{...tall,roof:0x9ba3a6}],[1150,1171,-6.4,{...cottage,roof:DARK,iron:0}],
 // the thatched row behind its brick forecourt, and the thatched corner with blue shutters and a tall chimney
 [1200.6,1232.6,-7.4,{...thatched,deep:7,kind:0,high:3,draw(k){if(!k.road)return;sashes(k,[1203,1206.6,1212.8,1216.4,1222,1225.6,1230.6],.7,1.05,1.5);for(let s of [1209.6,1219.2,1228.2]){panel(k,s,0x35505c);k.shape([[s-.6,2.25],[s+.6,2.25],...Array.from({length:7},(_,i)=>[s+.6*cos(PI*i/6),2.25+.45*sin(PI*i/6)])],0xe9eef0,.08,13,.05)}}}],
 [1234,1248.6,-4.4,{...thatched,high:3,kind:0,wrap:'s',sides:true,draw(k){if(k.road&&k.l>5){sashes(k,[1236.6,1240,1245.4],.7,1.05,1.5,0xf6f4ee,0x4f7fa3);panel(k,1242.6,0x4f7fa3)}else if(k.south)sashes(k,even(-k.l/2+2,k.l/2-2,5),.7,1.05,1.5,0xf6f4ee,0x4f7fa3)}}],
 // white, with black and white awnings and clipped trees in black pots
 [1259,1274.6,-5.8,{...tall,iron:0,roof:0x9a958c,kind:0,draw(k){if(!k.road)return;let L=[1261,1264.4,1269.2,1272.6];sashes(k,L,3.9,1,1.5);sashes(k,L,.7,1.1,1.8);panel(k,1266.8,BLACK);for(let s of [...L,1266.8])for(let j=0;j<6;j++)k.awning(s-.75+j*.25,s-.5+j*.25,3.05,.45,.9,j%2?BLACK:WHITE,18,.18)}}],
 [1274.6,1291,-5.8,{...tall,iron:0,roof:0x9a958c,kind:0,draw(k){if(!k.road)return;let L=[1276.6,1280,1286,1289.4];for(let y of [.7,3.9])sashes(k,L,y,1,1.6,0xf6f4ee,BLACK);panel(k,1283,BLACK);k.slab(1281.6,1284.4,3.3,.14,.9,WHITE);k.rail(1281.6,1284.4,3.44,.9,.88,IRON)}}],
 // the cottage under a striped veranda
 [1291.2,1302,-5.8,{...cottage,iron:0,roof:0x8d8880,kind:0,draw(k){if(!k.road)return;sashes(k,[1293.4,1299.8],.6,1.1,1.7);panel(k,1296.6,BLACK);for(let j=0;j<18;j++)k.awning(1291.3+j*.59,1291.3+(j+1)*.59,3.15,.5,1.9,j%2?0x2a2d2e:WHITE,12,.1);k.posts(1291.4,1301.8,2.6,0,2.6,.05,1.85,WHITE)}}],
]
const TIMBER={h:1.8,col:0x7b6a54}
const DURBAN_FENCES=[
 // the grounds of the Dutch Reformed church: iron between cream pillars
 [[1002,17,'bars',{...BLACKS,foot:.4,wall:CREAMY}],[1002,6,'bars',{...BLACKS,foot:.4,wall:CREAMY}],[1022,6,'way',gate(BLACKS)],[1027,6,'bars',{...BLACKS,foot:.4,wall:CREAMY}],[1046,6,'bars',{...BLACKS,foot:.4,wall:CREAMY}],[1046,18]],
 [[1017.5,-14,'fence',TIMBER],[1008,-14,'fence',TIMBER],[1008,-5.4,'fence',TIMBER],[1036,-5.4,'fence',TIMBER],[1036,-14,'fence',TIMBER],[1022.6,-14]],
 [[1110,-20,'wall',HIGH_],[1110,-5.4,'wall',HIGH_],[1125,-5.4,'way',gate(HIGH_)],[1126.4,-5.4,'wall',HIGH_],[1176,-5.2,'way',gate(HIGH_)],[1179.6,-5.2,'wall',HIGH_],[1198.6,-5.4,'wall',HIGH_],[1199,-14]],
 [[1200.7,-7.3,'bars',{h:1,col:IRON}],[1200.7,-5,'bars',{h:1,col:IRON}],[1209,-5,'way',{h:1,col:IRON}],[1210.2,-5,'bars',{h:1,col:IRON}],[1218.6,-5,'way',{h:1,col:IRON}],[1219.8,-5,'bars',{h:1,col:IRON}],[1227.6,-5,'way',{h:1,col:IRON}],[1228.8,-5,'bars',{h:1,col:IRON}],[1233.6,-5]],
 [[1268.2,6,'panel',{h:1.7,col:0x8a7a62}],[1284,5.4,'way',{h:1.7,col:0x8a7a62}],[1285.3,5.4,'panel',{h:1.7,col:0x8a7a62}],[1297,5.4,'wall',PALE_],[1299,5.4,'way',{h:1.8,col:IRON}],[1303,5.4,'wall',PALE_],[1309.4,5.4]],
 // from the triangle on: a low white wall in the west, a hedge in the east
 [[1373,5.4,'wall',{h:1,col:WHITE}],[1390,5.2,'way',{h:1,col:IRON}],[1391.4,5.2,'wall',{h:1,col:WHITE}],[1412,5.2,'way',{h:1,col:IRON}],[1415,5.2,'wall',{h:1,col:WHITE}],[1438,5.2,'wall',{h:1,col:WHITE}],[1439,14]],
]
const posts_=[];for(let s=1112;s<1240;s+=3.4)posts_.push(D.things.bollard(s,4.4,0x6b5a45,.75,.09))
D.build({areas,fronts:flanks(DURBAN),fences:DURBAN_FENCES,
 pieces:[...posts_,...[[1014,4.6],[1052,4.6],[1100,4.6],[1190,-4.4],[1236,4.6],[1262,-4.6],[1306,4.7]].map(([s,d])=>D.things.pole(s,d,8.4)),...[1249.6,1253,1268.2].map(s=>D.things.pot(s,4.9)),...[1260,1262.8,1265.8,1267.9,1271,1273.6].map(s=>D.things.pot(s,-5,0x26292a))],
 paved:[[1030,1110,3.4,6,4,1],[1000,1200,-5.4,-3.4,4,1],[1200,1233.8,-7.4,-3.4,2,1],[1234,1306,-5.8,-3.4,1,1],[1244,1334,3.4,5.6,1,1],[1366,1440,-5.4,-3.4,4,1],[1366,1440,3.4,5.2,4,1],[1004,1045,6,16,2,1]],
 plain:[[1000,1366,-14,-3.2],[1000,1356,3.2,14],[1366,1440,3.2,8],[1112,1240,3.2,24]],
 bays:[[1006,1021,3.6,8,2.7,'slant'],[1276,1300,-4.9,-3.1,6,'along',null]],
 lamps:[[1030,-4.6],[1078,4.6],[1126,-4.6],[1172,-4.6],[1222,4.8],[1276,4.6],[1312,-5]],
 trees:[[1120,12,14,11,DENSE],[1142,16,16,12,DENSE],[1165,11,12,10,DENSE],[1188,15,15,12,DENSE],[1214,-5.9,9,8,DENSE],[1306,8,12,8,DENSE]],
 colours:{'Village Shop':['#4b5a62','#f1ead8']}})

// ==================================================================== the triangle where the two streets meet
{
 const {things:t}=W,corner=[[7197.6,10130],[7210.6,10129.3],[7205.4,10146]],mid=[7204.4,10133.6]
 const [s,d]=W.along(...mid),pieces=[]
 for(let i=0;i<3;i++){let [a,b]=[corner[i],corner[(i+1)%3]],n=round(hypot(b[0]-a[0],b[1]-a[1])/2.4);for(let j=0;j<n;j++){let q=j/n,x=a[0]+(b[0]-a[0])*q,z=a[1]+(b[1]-a[1])*q,[u,v]=W.along(x+(mid[0]-x)*.12,z+(mid[1]-z)*.12),[X,Z,r,draw]=t.bollard(u,v,0xf4f3ee,.85,.08);pieces.push([X,Z,r,()=>{if(roadAt(X,Z)[0]>.1)draw()}])}}
 let [bs,bd]=W.along(7204.8,10141);pieces.push(t.pylon(bs,bd,2.3,1.7,0x2c4a38,[['WYNBERG',1.9,.26,1.3,0xf1ead8],['VILLAGE',1.5,.26,1.2,0xf1ead8]],{thick:.12,foot:1.1,post:0x2c4a38}))
 let flat=(x,z)=>W.along(x,z)
 W.build({areas,pieces,paved:[[s-14,s+20,-7.4+d+1,d+9,2,0]],plain:[[s-14,s+20,d-9,d+9]],trees:[[...flat(7200.5,10131),10,9,DENSE],[...flat(7207.5,10131),11,9,DENSE],[...flat(7205,10137),9,8,DENSE]]})
}

// ==================================================================== Church Street, from Main Road west
const C=CITY.streetKit([[7681,9784],[7608,9790],[7508,9796],[7314,9811],[7291,9812]],1000)
const church={on:['Church Street']},BROWN_=0x5f4334,DBRICK=0x5a4538
const CHURCH=[
 [1002.8,1015,6.8,{...old,floors:2,high:3.6,wall:0x9a7a5e,trim:0x8b6d53,top:.4,kind:4,bay:3,frac:.4,shops:[' ',' '],...church,board:0x4b3a2e,canopy:[3.1,2.2,0x8b8f90,{h:.2}],sides:true}],
 // the Open Mosque: a white curly gable with round windows, dark blue below
 [1026.6,1039.4,7.8,{...old,floors:1,high:6,wall:WHITE,trim:WHITE,top:.2,shops:false,gables:[['curl',1033,5.4,2.6,WHITE,0xe6e3d8,6]],draw(k){if(!k.road)return;k.all(0,2.7,.05,0x27365c)
   for(let s of [1028.6,1031.4,1034.6,1037.4])k.shape(Array.from({length:14},(_,i)=>[s+.5*cos(PI*i/7),4.1+.5*sin(PI*i/7)]),0x2f4a6a,.08,13,.06)
   k.shape([[1031.9,0],[1034.1,0],[1034.1,2.1],...Array.from({length:7},(_,i)=>[1033+1.1*cos(PI*i/6),2.1+.95*sin(PI*i/6)]),[1031.9,2.1]],0x5b3b26,.12,13,.1);k.words('THE OPEN MOSQUE',1033,5.4,.45,5.6,0x27365c,{out:.12})}}],
 [1043.8,1053,8.6,{...old,deep:22,high:4,wall:0x9aa79a,trim:0x8a978a,top:.4,shops:['Avbob',' '],...church,board:0x5a665c,glass:2.2}],
 // a cottage of brown stone with white corners under a green tin roof
 [1053.6,1069,8.6,{...cottage,deep:14,high:3.4,wall:0x7a5a44,trim:0xf1efe8,roof:0x5f7d68,draw(k){if(k.road)for(let j=0;j<6;j++)for(let s of [1053.9,1068.7])k.slab(s-.25,s+.25,j*.56,.5,.07,WHITE)}}],
 // the church of 1851: a cream tower with slatted openings, its low vestibule, and the hall with an arched porch
 [1070,1077.6,10,{...old,high:3.8,wall:CREAMY,trim:CREAM,top:.3,shops:false,deep:7}],
 [1078,1086,11.8,{...old,floors:1,high:9.4,wall:0xe2d6ba,trim:CREAM,top:.6,shops:false,deep:8,sides:true,draw(k){let L=k.road?[1082]:[0];k.windows(L,5.6,1.3,2.4,{glass:0x5a5348,frame:CREAM,panes:[1,8],arch:true});if(k.road){k.windows(L,.1,1.5,2.7,{glass:0x4b3526,frame:CREAM,panes:[2,1],arch:true});k.words('1851',1082,4.4,.4,1,0x6d6350,{out:.1});for(let s of [1078.5,1085.5])k.finial(s,10,.9,CREAM,'spike',.1)}k.all(4.9,.2,.12,CREAM);k.all(8.9,.25,.14,CREAM)}}],
 [1088,1122.6,12,{...cottage,high:5,gable:1,wall:0xe9dfc6,roof:0x7d5f4c,iron:0,kind:0,gables:[['point',1105,5,3.4,0xe9dfc6,WHITE,5]],draw(k){if(!k.road)return;k.windows([1091,1095.4,1114.6,1119],1.2,1.2,2.6,{glass:0x4b5258,frame:WHITE,panes:[2,4],arch:true});k.slab(1102.8,1107.2,0,3.3,1.4,0xe9dfc6,8);k.shape([[1104,0],[1106,0],[1106,1.9],...Array.from({length:7},(_,i)=>[1105+cos(PI*i/6),1.9+.8*sin(PI*i/6)]),[1104,1.9]],0x4b3526,1.44,13,.05);for(let s of [1100.4,1109.6])k.finial(s,5.1,.7,CREAM,'urn',.1)}}],
 // a white Victorian cottage with a pointed gable and a tin veranda
 [1129.6,1146.8,14.3,{...cottage,high:3.7,roof:0x98a1a6,kind:0,gables:[['point',1133.4,2.8,2.4,WHITE,0xe6e3d8,3.7]],draw(k){if(!k.road)return;sashes(k,[1133.4,1139,1144.6],.6,1.2,1.9);panel(k,1141.8,0x3b2a22);k.awning(1136.6,1146.7,3.3,.5,1.9,0x98a1a6,12,.1);k.posts(1136.7,1146.6,2.45,0,2.75,.08,1.85,WHITE);k.words('CHEW',1133.4,3.4,.42,1.5,0x3a3d40,{out:.12})}}],
 // the takeaway: a tall striped parapet, and shop windows edged in red and white
 [1149,1166,7.6,{...old,high:5.6,wall:0xc9c6c2,trim:0x3a3d40,top:.1,wrap:'ns',shops:['Fresh Food','Take Aways'],...church,board:0xc0392f,glass:2.3,canopy:[3.2,2.2,0x8f9496,{h:.16}],bands:[[3.7,.6,.1,0xd98ba0],[4.4,.5,.1,0x3a3d40],[4.95,.55,.1,0xb9bcc0]]}],
 // the Magistrate's Court: six storeys of dark brick between white strips of windows, and a slanting top of concrete
 [1189.5,1238,14.8,{...flats,look:'late',floors:6,high:3.5,wall:BROWN_,brick:true,trim:0xe6e3da,rails:false,kind:3,bay:2.4,frac:.96,sill:1.1,head:2.5,dark:1,top:.2,sides:true,draw(k){for(let i=0;i<6;i++){k.all(i*3.5+.8,.28,.16,0xe6e3da);k.all(i*3.5+2.5,.28,.16,0xe6e3da)}k.all(20.9,2.5,.9,0xb9b6ab);if(k.road){k.slab(1209,1219,0,3.3,.3,0xc9c6bb);k.glass(1210,1218,.1,2.8,0x2a333b,{bay:2,frame:0x8b8f90,out:.34});k.words("MAGISTRATE'S COURT",1214,4,.55,9,0xf1efe8,{out:.34,back:BROWN_})}}}],
 // the police station: four storeys of dark brick with white bands, then a long low roof
 [1248,1308,16,{...flats,look:'late',floors:4,high:3.3,wall:DBRICK,brick:true,trim:0xeceae2,rails:false,kind:3,bay:2.2,frac:.94,sill:.9,head:2.4,dark:1,top:.2,draw(k){if(!k.road)return;for(let i=0;i<4;i++)k.all(i*3.3+2.45,.4,.18,0xeceae2);k.posts(1249,1307,3.6,11.4,1.8,1.6,.24,0xc4c1b6);k.words('POLICE STATION',1278,3.7,.6,8,WHITE,{out:.3,back:0x23407c})}}],
 [1308,1366,16,{...house,bare:true,stoep:false,high:3.4,wall:DBRICK,brick:true,roof:0x4a4642,kind:3,bay:3,frac:.8}],
]
const CREAMS={...BLACKS,foot:.5,wall:DBRICK,col:0xe9e7e0}
C.build({areas,fronts:CHURCH,gone:[[1060,20],[1268,8],[1370.6,16]],
 fences:[[[1129,14,'bars',BLACKS],[1129,8.4,'bars',BLACKS],[1137.4,8.4,'way',BLACKS],[1138.8,8.4,'bars',BLACKS],[1147.6,8.4,'bars',BLACKS],[1147.6,14]],
  [[1087.6,11.8,'bars',{...BLACKS,foot:.5,wall:CREAMY}],[1087.6,8.2,'bars',{...BLACKS,foot:.5,wall:CREAMY}],[1103,8.2,'way',BLACKS],[1107,8.2,'bars',{...BLACKS,foot:.5,wall:CREAMY}],[1123.6,8.2,'bars',{...BLACKS,foot:.5,wall:CREAMY}],[1123.6,13]],
  [[1246,30,'bars',CREAMS],[1246,8.4,'bars',CREAMS],[1262,8.4,'way',CREAMS],[1268,8.4,'bars',CREAMS],[1300,8.4,'way',CREAMS],[1306,8.4,'bars',CREAMS],[1376.4,8.4,'bars',CREAMS],[1376.4,30]]],
 pieces:[...[1272,1276,1280].map(s=>C.things.post(s,11.5,8,0xe4e6e6,.05)),...[1200,1204,1224,1228].map(s=>C.things.bollard(s,7.4,0xc9c6bb,.7,.2))],
 paved:[[1002,1168,2,15,2,1],[1184,1240,2,15,1,1],[1240,1376,2,8.2,4,1],[1248,1308,8.4,16,1,1],[1087.6,1123.6,8.2,12.4,14,1]],plain:[[1000,1380,3,16],[1090,1392,-7.4,-3]],
 bays:[[1010,1062,4.3,6.1,5.6,'along',null],[1250,1366,4.3,6.1,6,'along',null],[1196,1360,-6.2,-4.4,6,'along',null]],
 trees:[[1128,7.2,4,3,YOUNG],[1187,9,6,5,DENSE],[1243,10,7,6,DENSE]],
 colours:{'Avbob':['#5a665c','#f1efe8'],'Fresh Food':['#c0392f','#ffffff']}})

// ==================================================================== Maynardville Park. A place is metres east, and metres south of z 9960
const P=CITY.streetKit([[7230,9960],[7700,9960]],7230),t=P.things,{level,turned}=CITY.mason
const LOW={h:.55,col:WHITE},on=(K,s,d,...r)=>[...K.spot(s,d),...r],mesh=(x,z)=>[x,z,'mesh',PARK],door=(x,z)=>[x,z,'way',{h:2,col:0x26332b}]
// the fence goes all the way round: from the corner of Wolfe Street and Church Street south, along Piers Road, up the avenue in
// the east, along the brick court by a low white wall, and back along Church Street. Gates stand open where the paths come in
const ROUND=[
 mesh(7285,9828.6),...even(1030,1232,11).map(s=>on(W,s,-6.6,'mesh',PARK)),on(W,1246,-6.8,'way',PARK),on(W,1251,-6.8,'mesh',PARK),...even(1266,1314,3).map(s=>on(W,s,-6.6,'mesh',PARK)),
 mesh(7238,10120.6),door(7267,10121.4),mesh(7271,10121.3),mesh(7300,10120.6),mesh(7390,10116.8),door(7461.4,10110.4),mesh(7465.4,10110),door(7478,10109.2),mesh(7482,10109),mesh(7500,10107.6),mesh(7606.4,10099.6),
 mesh(7604,9987.6),[7587,9987.4,'wall',LOW],[7586.6,9950,'way',LOW],[7586.5,9946,'wall',LOW],[7583,9927,'wall',LOW],[7583,9880,'way',LOW],[7583,9876,'wall',LOW],[7583,9813.6,'wall',LOW],[7552,9813.6,'way',LOW],[7548,9813.6,'wall',LOW],
 [7513,9813.6,'wall',LOW],[7513,9819.8,'wall',LOW],[7502.4,9819.8,'way',LOW],[7498.4,9819.8,'wall',LOW],mesh(7489.6,9819.8),mesh(7441.4,9817.2),...[1246,1262].map(s=>on(C,s,-7.6,'mesh',PARK)),on(C,1264,-7.6,'way',PARK),on(C,1268,-7.6,'mesh',PARK),
 ...even(1290,1370,4).map(s=>on(C,s,-7.6,'mesh',PARK)),mesh(7294,9821.8),door(7292.4,9822.8),mesh(7288.4,9825.8),[7285,9828.6]]
// the open-air theatre: rows of seats in a bow before a timber stage, a lawn to meet on, the dressing rooms behind, a tall hedge round it all
const STAGE=[7377,9905.4],HEDGE_={h:2.4,t:.9},green=(x,z)=>[x,z,'hedge',HEDGE_]
const THEATRE=[green(7312,9907.4),green(7312,9921.6),green(7352,9923),green(7383,9919.4),[7397.6,9919.4,'way',{h:2,col:IRON}],green(7399.6,9916),green(7398.6,9894),green(7384,9888),green(7340,9887),green(7312,9890),[7312,9903.4,'way',{h:2,col:IRON}],[7312,9907.4]]
const rows=[];for(let i=0;i<14;i++){let r=9.4+i*1.25,wide=min(.95,12.4/r);for(let [a,b] of [[-wide,-.36],[-.36+1.5/r,.36-1.5/r],[.36,wide]]){let n=max(1,round((b-a)*r/2.1));rows.push([a,b,r,n])}}
const seats=rows.map(([a,b,r,n])=>{let m=(a+b)/2,x=STAGE[0]-r*cos(m),z=STAGE[1]+r*sin(m);return t0(x,z,(b-a)*r/2+1.5,()=>{for(let j=0;j<n;j++){let q=a+(b-a)*(j+.5)/n,X=STAGE[0]-r*cos(q),Z=STAGE[1]+r*sin(q),g=gnd(X,Z),w=(b-a)*r/n-.04,nx=cos(q),nz=-sin(q)
  P.box(X,Z,g-.6,.95,w,.12,nx,nz,0x4a4d4c);P.box(X,Z,g+.4,.07,w,.48,nx,nz,0x2f6a4c);P.box(X-nx*.25,Z-nz*.25,g+.42,.48,w,.06,nx,nz,0x2f6a4c);furniture.push([X-nz*w/2,Z+nx*w/2,X+nz*w/2,Z-nx*w/2,.22,false])}})})
function t0(x,z,r,fn){return [x,z,r,fn]}
const TIMBER_=0x6d543c,SETS=0x8a7355
const stage=[t0(7377,9905.4,9,()=>{let g=gnd(7377,9905.4),b=(x,z,y,h,w,d,c,type)=>P.box(x,z,g+y,h,w,d,-1,0,c,type);b(7377,9905.4,-.3,1.1,15,7.4,TIMBER_,13);b(7377,9905.4,.8,.05,15.2,7.6,0x3a322b,13)
  // the set: a gallery on posts between two towers, with an arch below it
  for(let z of [9899.4,9911.4]){b(7379.2,z,.8,5.6,2.6,2.4,SETS,8);b(7379.2,z,6.4,.3,3,2.8,0x5d4b39,13)}b(7379.6,9905.4,3.7,.25,9.6,2,0x5d4b39,13);for(let z of [9902,9908.8])b(7378.8,z,.8,2.9,.22,.22,0x5d4b39,13);b(7380.4,9905.4,.8,2.9,9.6,.2,0x3a3f3c,13);for(let i=0;i<=10;i++)b(7378.7,9900.8+i*.92,3.95,.95,.07,.07,0x5d4b39,13);b(7378.7,9905.4,4.88,.09,9.4,.1,0x5d4b39,13)
  for(let i=0;i<3;i++)b(7372.9-i*.32,9905.4,-.3,.9-i*.25,3,.34,0x5d4b39,13)
  for(let [a,b_] of [[9897.9,9903.8],[9907,9912.9]])furniture.push([7373.4,a,7373.4,b_,.1,false]);furniture.push([7373.4,9897.9,7381,9897.9,.1,false],[7373.4,9912.9,7381,9912.9,.1,false],[7374,9903.8,7374,9907,.3,false])}),
 // the lights, on two masts beside the seats
 ...[[7360,9891.6],[7360,9919.2]].map(([x,z])=>t0(x,z,2,()=>{let g=gnd(x,z);level(g);turned('trim',x,z,[[.09,-.1],[.07,7.4],[.01,7.42]],8,0x3a3f42);for(let j=0;j<4;j++)P.box(x+.35,z+(j-1.5)*.5,g+6.9,.36,.34,.4,1,0,0x26292b);P.box(x,z,g+6.7,.08,2.2,.08,1,0,0x3a3f42);furniture.push([x-.05,z,x+.05,z,.1,false])}))]
const globe=(x,z)=>t0(x,z,1,()=>{level(gnd(x,z));turned('trim',x,z,[[.07,-.1],[.05,3],[.06,3.05]],8,0x2b2f31);turned('trim',x,z,[[.06,3.04],[.24,3.14],[.31,3.36],[.24,3.58],[.01,3.68]],12,0xf4f2ea);furniture.push([x-.04,z,x+.04,z,.08,false])})
// the playground: swings, a tower with a slide, and a climbing frame, on sand
const play=t0(7352,10068,12,()=>{let S=(x,z,y,h,w,d,c,nx=1,nz=0)=>P.box(x,z,gnd(x,z)+y,h,w,d,nx,nz,c);for(let z of [10062,10068]){S(7345,z,0,2.5,.12,.12,0xc9402f)}S(7345,10065,2.45,.1,6.4,.1,0xc9402f);for(let z of [10063.4,10065,10066.6]){S(7345,z,.5,.06,.5,.2,0x26292b);for(let e of [-.22,.22])S(7345,z+e,.5,1.95,.02,.02,0x8b8f90)}
  for(let x of [7352,7354])for(let z of [10064,10066])S(x,z,0,3,.12,.12,0x2f5fae);S(7353,10065,1.3,.12,2.1,2.1,0xe0b02a);S(7353,10065,3,.12,2.5,2.5,0xc9402f);for(let i=0;i<8;i++)S(7354.3+i*.33,10065,1.25-i*.155,.08,.6,.36,0xe0b02a);for(let i=0;i<4;i++)S(7351.7,10065,.25+i*.28,.06,1.2,.08,0x8b8f90)
  for(let x of [7350,7352,7354])for(let z of [10071,10073])S(x,z,0,2,.08,.08,0x2f8a52);for(let y of [1,2])for(let z of [10071,10073])S(7352,z,y,.07,.07,4.1,0x2f8a52);for(let x of [7350,7351,7352,7353,7354])S(x,10072,2,.06,2,.06,0x2f8a52)
  furniture.push([7345,10062,7345,10062.1,.3,false],[7345,10068,7345,10068.1,.3,false],[7352,10065,7354,10065,1,false],[7350,10071,7354,10071,.08,false],[7350,10073,7354,10073,.08,false])})
P.build({areas,fences:[ROUND,THEATRE],
 rows:[[7390,-55,{...cottage,high:2.9,wall:0x6f6a5c,trim:0x5d594d,roof:TIN,kind:1}],[7299,-131.6,{...cottage,fresh:1,high:2.5,kind:1,bay:2.4,outline:[[7297.4,-133.4],[7300.8,-133.4],[7300.8,-130],[7297.4,-130]]}]],
 pieces:[...seats,...stage,play,...[[7520,9808.6],[7540,9808],[7560,9807.4],[7578,9806.6],[7591.6,9830],[7591.6,9860],[7590.6,9890],[7588.8,9915]].map(p=>globe(...p)),
  ...[[7300,9850],[7304,9890],[7300,9962],[7291,10012],[7437,9880],[7437,9940],[7450,9841],[7480,9840],[7440,10040],[7490,10034]].map(([x,z])=>globe(x+2,z)),
  // white pillars at the way in from the corner, and a board with the park's name
  ...[[7288.3,9826.2],[7292.6,9823]].map(([x,z])=>t.box_(x-.35,x+.35,z-9960.35,z-9959.65,0,2.7,WHITE,8)),t.box_(7295,7299,-138.5,-138.3,.4,1.6,0x2c4a38,13)],
 paved:[[7315,7345,-64,-38,7,1],[7343,7373,-69,-41,14,1],[7340,7358,99,115,6,1]],plain:[[7230,7612,-146,164]],keep:(x,d)=>!(x>7315&&x<7384&&d>-69&&d<-40)&&!(x>7338&&x<7360&&d>98&&d<116),
 bays:[[7517,7546,-151.6,-147,2.6,'in',null],[7554,7580,-151.6,-147,2.6,'in',null]],
 trees:[...[7524,7535,7546,7557,7568].map(x=>[x,-152.6,4,3,YOUNG]),...[-128,-114,-100,-86,-72,-58,-44].map(z=>[7591,z,4.4,3.2,YOUNG]),[7330,-73.6,13,11,DENSE],[7346,-74,14,12,DENSE],[7366,-74.4,14,12,DENSE],[7334,-34,13,11,DENSE],[7350,-34,14,11,DENSE],[7370,-37,13,10,DENSE],[7319,-46,6,5,DENSE],[7404,-60,12,10,DENSE]]})

// ==================================================================== the quiet streets: white, cream and grey under tin, slate and now and then thatch
const near=[[7090,9790],[7290,9815],[7300,9960],[7262,10050],[7700,10120],[7700,10980],[7000,10980],[6990,10330]],inside_=(x,z)=>{let hit=false;for(let i=0,k=near.length-1;i<near.length;k=i++){let [u,v]=near[i],[a,b]=near[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const WALLS=[WHITE,0xf4f1e8,WHITE,CREAMY,0xf1efe9,0xe6e2d6,0xd9d8d2,WHITE,0xddd0b6,0xb9bcba],ROOFS=[[TIN,1],[0x8d979c,1],[0x6d757a,1],[0x55524e,0],[0x6e6158,0],[0x7f8b83,1],[0xa9b0b2,1],[0x5b5f63,1]],TILES=[[0x9a5442,0],[0x8f5a48,0],[0xa0604a,0]]
CITY.local.push((area,i,j,data)=>{
 if(area!=='wynberg'||data.village||i<14||i>15||j<19||j>21)return
 data.village=true
 // cars on Wolfe Street park with two wheels on the pavement, or there is no room to drive past them
 data.cars=(data.cars||[]).filter(([x,z])=>{let [s,d]=W.along(x,z);return abs(d)>3.2||s<1005||s>1530})
 for(let b of data.B){
  if(b.front||b.draw||b.paint||b[3]||b[0]>2||b[1]>330||b[5]&&b[5]!=='yes'&&b[5]!=='house'&&b[5]!=='residential')continue
  let x=b[2].reduce((s,q)=>s+q[0],0)/b[2].length,z=b[2].reduce((s,q)=>s+q[1],0)/b[2].length;if(!inside_(x,z))continue
  // the further from the Village, the more homes have red tiles
  let u=hash(x*1.7,z*.9),v=hash(z*2.3,x*1.1),tiled=v<(x<7290&&z<10330?.03:x<7420?.18:.38),[roof,iron]=tiled?TILES[u*97%3|0]:ROOFS[v*89%8|0],thatch=!tiled&&x<7290&&u>.93
  b.wall=WALLS[u*83%10|0];if(b[1]>26)b.roof=thatch?THATCH:roof
  b.front={brick:false,wall:b.wall,trim:0xf6f4ee,kind:4,iron,thatch}}
})
}
