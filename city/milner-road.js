'use strict' // keeps the names of the functions below out of the game's own
// Milner Road along Rondebosch Common, from Klipfontein Road to Park Road: the west side of the Red Cross War Memorial Children's
// Hospital, the houses at Loch Road, Vista Nova School, the big house at number 17 and Common Ground Church, the service road before
// them with the stone pines on the grass, and the grass and tar beside the whole street down to Rosmead Avenue. Outlines, roofs and
// trees were read off aerial pictures and Street View by eye, heights are estimates, and none of the pictures are in the game.
// The homes further south are made by tools/homes.py from what tools/real_homes.py knows, and the fences of the hospital and the
// school are in city/site-fences.js. Built with city/place-kit.js. Applied when a square arrives.
{
const {frame,MAP,LAID,ROWS,BARE,rect,lay,path,near,lines_,build,bare,stroke,slab,stick,solid,wallAt,glaze,table,bays,plant,datePalm,inside,free,deliver}=CITY.placeKit()
const {PINE,NORFOLK,FIG,LEAFY,PLANE}=CITY.kinds,M=CITY.mason
const WHITE=0xf4f2eb,CREAM=0xe6dcc2,GREY=0x8f979a,PALE=0xc9cccb,STEEL=0x7f949c,SLATE=0x3b444c,BROWN=0x5d5350,DARK=0x2b2f33,TEAL=0x2f6670,BLACK=0x23282a,ORANGE=0xb0653f
const TREES=[] // x, z, kind, height, width
const ROAD=0,BRICK=2,TAR=4,GRASS=7,WATER=18
// words on a wall at x, z that runs along deg and looks to the right of it, y over the ground
const sign=(x,z,deg,y,text,w,h,col,board)=>{let P=frame(x,z,deg);near(P,0,0,w,()=>{M.level(P.level(0,1));if(board)M.box_('trim',wallAt(P,[0,.02],[0,1]),0,-.03,y-h*.8,w+.5,h*1.6,.06,board,13);M.words(text,wallAt(P,[0,.1],[0,1]),0,y,w,h,col)})}

// ---------------------------------------------------------------- the hospital: d runs east and o south
{
 const K=frame(9390,4170,4.3),ward={roof:'hip',pitch:.18,over:.5,col:PALE,tile:9,wall:CREAM,h:20.5,f:6,win:[2.6,.84,1,2.5],dark:1},low={...ward,pitch:.35,wall:WHITE,h:4,f:1,win:[3,.5,1,2.3]}
 // the long wing of six floors with its square tower, and the lower ones behind it
 build(K,[{...ward,r:[-4.7,10.6,-3.6,35.9]},{...ward,r:[-19.3,7.9,23.8,36.1]},{...ward,r:[-3.5,9.5,-30,-16.5],h:4,f:1},{...ward,roof:'flat',rim:.6,r:[-5.3,9.2,-15.6,-4.4],h:25,f:7,wall:0xd9cdb2}])
 build(K,[{...ward,r:[8.8,29.8,-19.4,-8.8],h:3.8,f:1,roof:'gable'},{...ward,r:[28.8,46.5,-28.7,34.5],h:4,f:1,roof:'gable'}])
 build(K,[{...low,r:[16.7,27.1,20.6,33.6]}]);build(K,[{...low,r:[59.2,71.2,-10.3,10],h:4.4},{...low,r:[55.2,72.7,10.2,21.2],h:4.4}]);build(K,[{...low,r:[44,58.1,-19.9,-13.7],roof:'flat',rim:.3,h:3.4}])
 build(K,[{...low,r:[47,70.7,24.8,42.9],h:7,f:2,col:WHITE,on:[[50.1,67.8,25.6,29.1,'solar']]}])
 // the sheds along the service road: two long white ones joined by three short ones, and the grey one south of them
 build(K,[{...low,r:[-27.2,-20.8,79.5,134.1],roof:'gable',run:'o',col:WHITE},{...low,r:[-13.8,-7,78.8,128.2],roof:'gable',run:'o',col:WHITE},{...low,r:[-21.1,-12.3,86,91.5],run:'d',col:WHITE},{...low,r:[-20.3,-12.7,103.7,109.3],run:'d',col:WHITE},{...low,r:[-21.5,-12.7,121.8,127.9],run:'d',col:WHITE}])
 build(K,[{...low,r:[-13.7,-3.4,132,169.7],h:3.8},{...low,r:[-17.4,-10.9,143.9,152.8],h:3.8},{...low,r:[-28.4,-17.5,151.7,170.7],h:3.8},{...low,r:[-28.5,14.3,166.2,173.5],h:3.8}])
 build(K,[{...low,r:[-24.9,-15,176.4,186],col:STEEL}]);build(K,[{...low,r:[-25.2,-14.9,187.2,196.1],col:GREY,roof:'flat',rim:.2,h:3}])
 build(K,[{...low,r:[3.2,11.8,59.7,88.1],roof:'gable',run:'o',h:5,col:WHITE},{...low,r:[8.2,14.7,61.2,70.2],h:4.6,col:WHITE}]);build(K,[{...low,r:[16.3,24.7,61.7,74.2],roof:'flat',rim:.3,h:4.4}]);build(K,[{...low,r:[16,24,76,97.2],roof:'flat',rim:.4,h:5,col:GREY}])
 build(K,[{...low,r:[11.3,23.6,100,114.3],h:5.4,col:STEEL}]);build(K,[{...low,r:[2.7,9.3,110.3,118.4],h:4,col:STEEL}]);build(K,[{...low,r:[2.9,8.2,95.9,109.7],roof:'gable',h:4,col:GREY}])
 build(K,[{...low,r:[11.7,45.1,181.2,203.2],roof:'gable',run:'d',pitch:.2,h:6.5,col:WHITE,wall:0xdfe0dc,win:[6,.3,3,4.4]}])
 // cars stand in the shade of tents and under iron roofs
 const tent=(r,n,col)=>{let [a,b,c,e]=r;for(let i=0;i<n;i++)build(K,[{r:[a+(b-a)*i/n+.05,a+(b-a)*(i+1)/n-.05,c,e],h:2.5,roof:'hip',pitch:.32,over:.1,post:1,col}])}
 tent([-26.9,-5.5,-28.6,-23.5],3,TEAL);tent([-22.9,-.4,45.5,49.8],4,TEAL);tent([-26.1,-13.5,60.1,63.9],2,TEAL);tent([19.9,39.8,45.7,50.4],3,GREY);tent([44.6,57.5,45.8,50.2],2,GREY)
 for(let i=0;i<5;i++)build(K,[{r:[42.2,46.6,207.3,220.3].map((v,k)=>k<2?v+i*3.4:v+i*.4),h:2.5,roof:'flat',rim:0,post:1,col:PALE}])
 lay(K,TAR,rect(-31.3,-.5,-20.9,16.5),rect(8.4,31.1,-6.7,37.8),rect(-34.6,-5.6,64.2,77.7),rect(-33.7,-33.4,79.2,134.9),rect(-35,-17.5,135,150.3),rect(13.7,30.6,165.2,178.9),rect(-35.9,78.4,51.4,53),rect(8,15.4,37.4,49.7),rect(24.9,34.4,55.4,95.5),rect(33.2,74.3,87,97.9))
 lay(K,BRICK,rect(42.3,60.9,-11.4,11.9));lay(K,WATER,rect(46.1,55.6,-9.6,8.3));K.basins([[46.1,55.6,-9.6,8.3]]);bare(K,42.3,60.9,-11.4,11.9)
 let lot=frame(9356,4252,94.6);bays(lot,0,84,0,4.9) // cars before the white sheds, their noses to the wall
}
// ---------------------------------------------------------------- the houses at the corner of Loch Road
{
 const K=frame(9340,4400,1.7),house={roof:'hip',pitch:.5,over:.5,col:BROWN,wall:0xd8c6a4,h:3.4,win:[3,.5,.9,2.2]},shed={...house,roof:'gable',pitch:.2,tile:9,wall:WHITE,h:4.6,win:[4.5,.3,2,3.2]}
 build(K,[{...house,r:[4.5,23.3,-4.3,9.8],front:[['d-',5,0x4a3324]]},{...house,r:[15,32,-.9,9.6]},{...house,r:[26,52.4,9,13.4],h:3}])
 build(K,[{...shed,r:[10.5,25.7,17.9,35],run:'o',col:0x2f7048},{...shed,r:[25.2,39.2,17.8,34],run:'d',col:PALE,h:4}])
 for(let i=0;i<6;i++)build(K,[{...shed,r:[39,49.6,14.2,16.9].map((v,k)=>k<2?v:v+i*3.27),run:'d',pitch:.75,h:2.4,col:0xa9a496,win:0}])
 build(K,[{...house,r:[2.4,10.2,17.4,29.2],h:2.8,col:0x7a5a52}])
 build(K,[{...house,r:[8.4,22.5,41.1,58.4],col:0x6b6660,wall:WHITE},{...shed,r:[21.8,31.3,40,58.8],run:'o',col:0x85898a,h:3.4}])
 lay(K,BRICK,rect(23.3,33.2,-10,-.6),rect(32.6,51.7,-3.8,7.4),rect(-3.7,4.9,1.5,13.6))
 let k={h:1.9,col:0xb49a78,piers:5},g={h:1.8,type:17,col:BLACK,pier:0xb49a78}
 lines_(MAP,[[9391.4,4401.6,'wall',k],[9364,4391.4,'gate',g],[9359.5,4389.7,'wall',k],[9341,4382.8,'wall',k],[9335.2,4385.4,'wall',k],[9333.6,4406,'gate',g],[9333.2,4410.5,'wall',k],[9331.6,4438,'wall',{...k,col:WHITE}],[9330.6,4455,'gate',{...g,pier:WHITE}],[9330.4,4459,'wall',{...k,col:WHITE}],[9329.6,4472,'wall',{...k,col:WHITE}],[9366,4473]])
 lines_(MAP,[[9366,4473,'mesh',{h:1.8}],[9376.6,4472.6,'mesh',{h:1.8}],[9377.6,4436]])
 for(let [x,z,h] of [[9347.4,4390,8],[9379.8,4403,7],[9345,4464,8]])datePalm(x,z,h)
}
// ---------------------------------------------------------------- Vista Nova School
{
 const K=frame(9330,4540,1.7),wing={roof:'gable',run:'d',pitch:.24,over:.6,col:GREY,tile:9,wall:WHITE,h:3.4,win:[2.6,.7,.9,2.4]}
 build(K,[{...wing,r:[6.7,35.2,-67.7,-61.6]},{...wing,r:[8.9,33.7,-63.9,-53.6]}]);build(K,[{...wing,r:[42.5,71,-67.3,-61.2]},{...wing,r:[44.7,69.4,-64.9,-53.1]}])
 build(K,[{...wing,r:[5.6,34.1,-42.9,-37],col:0x7f9791},{...wing,r:[7.8,32.4,-39.2,-28.5],col:0x7f9791}]);build(K,[{...wing,r:[7.4,30.8,-24.2,-16],h:3.2}])
 build(K,[{...wing,r:[40.7,68.5,-42.5,-34.5]}]);build(K,[{...wing,r:[74.8,86.6,-66.6,-33.6],run:'o',col:0x6f7c82}])
 // the way in: a white gabled front of two floors with panels of orange brick, and the hall with its ribbed wall
 build(K,[{...wing,r:[6.6,17.4,-13.2,4.2],run:'d',h:6.4,f:2,pitch:.32,win:[2.8,.5,.9,2.2],skins:[['d-',-6.4,-3.6,.2,6,ORANGE,20],['d-',-1.2,1.6,.2,6,ORANGE,20]],front:[['d-',-2.4,0x2f4a6a]]},
  {...wing,r:[.8,16.1,4.7,42.7],run:'o',col:0x868f92,tile:0,pitch:.42,h:6,f:1,wall:CREAM,win:[3.4,.45,3.4,5]},{...wing,r:[15.2,27.8,14,45.4],run:'o',roof:'flat',rim:.2,h:4},{...wing,r:[7.9,25.4,43.1,50.3],roof:'flat',rim:.2,h:4},
  {...wing,r:[15.3,63.4,-3,16],h:5,col:STEEL,on:[[15.5,63,4.5,8,'glass']]},{...wing,r:[6.3,44.9,49.8,68],h:4.6}])
 build(K,[{...wing,r:[46.4,61.7,63.2,72],roof:'flat',rim:.1,h:3,col:WHITE}])
 lay(K,TAR,rect(-9.7,8,-36.5,-12.4),rect(-9,2.7,-11.9,80),rect(-6.8,25.3,63.1,80.4));lay(K,GRASS,rect(29.8,50,18.1,47.5),rect(32.7,72,-30.3,-4.9))
 bays(frame(9338.6,4504,91.7),0,24,0,4.6);bays(frame(9320.5,4606,91.7),0,18,0,-4.6)
 sign(9336.55,4537.5,91.7,4.6,'VISTA NOVA SCHOOL',5.4,.62,'#ffffff',0x1d4f8c)
 datePalm(9391,4517,7);for(let [x,z,w,h] of [[9398,4513,13,10],[9421,4481,12,9],[9379,4572,12,10],[9378,4586,12,11],[9384,4595,9,9],[9421,4543,11,9]])TREES.push([x,z,LEAFY,h,w])
}
// ---------------------------------------------------------------- number 17: a long low house under slate in a big garden
{
 const K=frame(9350,4680,6.7),house={roof:'hip',pitch:.55,over:.5,col:SLATE,wall:WHITE,h:3.6,win:[3,.5,.6,2.5],dark:1}
 build(K,[{...house,r:[2.2,10.8,-21.4,-10.6]},{...house,r:[8.6,31.7,-20.5,-10.1]},{...house,r:[.2,13.6,-13.7,13.3],front:[['d-',-9,0x4a3324]]},{...house,r:[1.5,14.5,14.2,29.9]},{...house,r:[10.4,30.9,8.5,25.9]},{...house,r:[-3.5,31.3,26.2,35.5]}])
 let tent=(A,B,w,n)=>{let l=Math.hypot(B[0]-A[0],B[1]-A[1]),T=frame(...A,Math.atan2(B[1]-A[1],B[0]-A[0])*180/PI);for(let i=0;i<n;i++)build(T,[{r:[l*i/n+.05,l*(i+1)/n-.05,-w/2,w/2],h:2.7,roof:'hip',pitch:.45,over:.05,post:1,col:0xf1ece0}])}
 tent([9389.8,4649.5],[9385.6,4706.3],4.8,8);tent([9362.7,4656.5],[9380.8,4658.1],4.4,2)
 path(MAP,BRICK,5.6,[[9313.4,4676.3],[9342.1,4678.2]]);path(MAP,BRICK,5.6,[[9346.4,4687.9],[9346.2,4661.1],[9355,4650.4],[9367.9,4646.3],[9383.4,4647.1]]);path(MAP,BRICK,5.6,[[9377,4640.2],[9377,4647.1]]);path(MAP,BRICK,7,[[9385.2,4647.1],[9380.7,4709.3]])
 let k={h:2,col:0x27382f,piers:2.8},g={h:2,type:17,col:0x27382f}
 lines_(MAP,[[9314.6,4639.4,'bars',k],[9373.6,4642.2,'gate',g],[9379,4642.4,'bars',k],[9420.3,4644,'bars',k],[9419,4724.4,'fence',{h:1.9,col:0x2f4a3a}],[9309.4,4721.4,'bars',k],[9312,4679,'gate',g],[9312.4,4674,'bars',k],[9314.6,4639.4]])
 for(let [p,h] of [[[9315.1,4659.5],8],[[9333.8,4673.4],9.5],[[9334.4,4682.3],9.5],[[9314.5,4712.7],7]])datePalm(...p,h)
 TREES.push(...[[[9331.4,4692.7],17,13],[[9332,4640.2],10,7],[[9318.6,4639.6],7,6],[[9353.4,4640.7],8,7],[[9318,4649.8],8,6],[[9313.8,4684.1],8,6],[[9396.8,4647.1],10,8],[[9406.4,4692.7],9,8],[[9411.8,4701.8],13,10],[[9387.1,4714.6],15,11],[[9338.4,4722.7],14,11],[[9310,4723.8],12,9],[[9329.3,4714.1],8,6]].map(([p,w,h])=>[...p,LEAFY,h,w]))
}
// ---------------------------------------------------------------- Common Ground Church, with its round front of glass
{
 const K=frame(9330,4755,2),hall={roof:'gable',run:'o',pitch:.09,over:.3,col:0x4b5a66,tile:9,wall:0x55595c,h:7,f:2,win:0},flat={...hall,roof:'flat',rim:.4,col:0xb9bdbf}
 build(K,[{...hall,r:[-.6,23.2,-12.3,18.5]},{...hall,r:[-8,.3,-3.8,14.1],roof:'flat',rim:.1,h:6.4},{...hall,r:[22.2,27.7,-5.8,12.6],h:5.4,roof:'flat',rim:.1},{...flat,r:[-6.3,0,-11.4,-4],h:7,wall:0x63686b,win:[3,.6,.9,2.9]},{...flat,r:[-6.6,-.4,14.1,21.3],h:7,wall:0x63686b,win:[3,.6,.9,2.9]},
  {...flat,r:[-4.9,22.2,-22.2,-12.7],h:4.2,wall:0xb5b3ac,win:[4,.5,1,2.6],f:1},{...flat,r:[22.5,36,-20.9,-8.6],h:4,wall:0xb5b3ac,win:[4,.4,1,2.6],f:1}])
 let arc=[[-8.1,-5.4],[-10.3,-1.3],[-11.4,3.3],[-11.2,7.5],[-9.8,12.3],[-7.3,16]]
 near(K,arc[2][0]+3,(arc[0][1]+arc[5][1])/2,18,()=>{let g=Math.max(...arc.map(q=>K.level(...q)))+.1,back=arc[0][0]+.3
  for(let i=1;i<arc.length;i++){let [p,q]=[arc[i-1],arc[i]],A=K.at(...p),B=K.at(...q),T=frame(...A,Math.atan2(B[1]-A[1],B[0]-A[0])*180/PI),l=Math.hypot(B[0]-A[0],B[1]-A[1])
   M.level(g);for(let y of [.3,3.7])glaze(T,[0,0],[l,0],[0,1],y,y+2.8,3,2,0x2b3136,0) // two floors of glass, a balcony between them and a pale roof over it
   slab(T,'trim',l/2,.5,g+3.1,.5,l+.5,1.7,0xd8d8d4,13);slab(T,'trim',l/2,.2,g+6.5,.6,l+.5,1.2,0xe9e8e3,13);slab(T,'shell',l/2,-.1,g-1,1.3,l+.1,.3,0x8d8f8e);solid(T,[0,.1],[l,.1],.2)
   let P=h=>[A,B,K.at(back,q[1]),K.at(back,p[1])].map(([x,z])=>[x,h,z]);M.level(0);M.face('trim',P(g+7),[0,1,0],0xe9e8e3,13)}})
 sign(...[9324,4747.1],92,5.3,'COMMON GROUND',5,.7,'#f0f0ea')
 lay(K,BRICK,rect(-24.7,1.3,-5.4,40.3),rect(-7.2,39.4,18.1,40.1));lay(K,TAR,rect(-24,39,-31.9,-23.7),rect(-23.6,-4.9,-22,-6),rect(22.7,39.8,-8.1,9.2),rect(-23.6,-6.3,39.9,44.9))
 bays(frame(...[9324.8,4793.8],2),0,40,0,-4.6);bays(frame(...[9332.3,4776.1],2),0,18,0,4.8);bays(frame(...[9317.3,4722.5],2),0,50,0,4.8);bays(frame(...[9307.1,4734.8],92),0,28,0,-4.6)
 let T=frame(...[9308.8,4752],2);for(let o of [0,4.5,9,13.5])for(let d of [0,3.8])table(T,d,o,0x4a3a30)
 let k={h:1.8,col:0x27382f,piers:3},g={h:1.8,type:17,col:0x27382f}
 lines_(MAP,[[9308.4,4723.6,'bars',k],[9307.6,4728,'gate',g],[9307.2,4734,'bars',k],[9303.4,4786,'gate',g],[9302.9,4791,'bars',k],[9302.5,4798.6,'fence',{h:1.9,col:0x3a4a40}],[9334.8,4799.2]])
 lines_(MAP,[[9309,4723.4,'fence',{h:1.9,col:0x2f4a3a}],[9370.4,4726,'wall',{h:1.8,col:WHITE}],[9368.4,4797.6,'wall',{h:1.8,col:WHITE}],[9356.4,4797.2]])
 // the hall behind the car park, and the homes from here to Park Road
 build(K,[{...hall,r:[8,26.4,40.6,52.9],run:'d',pitch:.35,h:4.4,f:1,col:0x5a656e},{...flat,r:[25.7,28.5,40.6,53.1],h:5,wall:WHITE}])
}
{
 const K=frame(9322,4835,4),house={roof:'hip',pitch:.5,over:.5,col:0x6b6660,wall:WHITE,h:3.6,win:[3,.5,.8,2.3]}
 build(K,[{...house,r:[-.1,14.4,-26.6,-11.3]},{...house,r:[13.4,20.4,-17.3,-11.5],roof:'flat',rim:.3,h:2.9}])
 build(K,[{...house,r:[-16.2,5.3,-4,9.8],col:0x7f8487,h:4},{...house,r:[4.2,20.2,-3.3,10.6],roof:'flat',rim:.4,h:3.6,col:0x55595c}]);build(K,[{...house,r:[23.1,37.4,-2.5,6.8]},{...house,r:[32.3,43.4,-8.5,16.1]}])
 let k={h:2.1,col:WHITE,piers:6},g={h:2,type:13,col:0x6d7274,pier:WHITE}
 lines_(MAP,[[9302.5,4798.8,'wall',k],[9298.6,4823.6,'wall',k],[9299.4,4833,'wall',k],[9303.4,4845,'wall',k],[9308.6,4849.4,'wall',k],[9324,4854.2,'gate',g],[9328,4855.4,'wall',k],[9340.4,4858,'gate',{...g,type:6,col:0x6b4a34}],[9344,4858.6,'wall',k],[9365,4859.6,'wall',k],[9367,4798]])
 lines_(MAP,[[9299,4824.6,'wall',{...k,h:1.8}],[9341.6,4827.4,'wall',{...k,h:1.8}],[9340.4,4857.8]])
 for(let [x,z,w,h] of [[9315.5,4806,11,9],[9326,4798.5,8,8],[9314,4824,9,7],[9348,4826,9,8],[9347,4812,9,8],[9361,4806,13,11],[9360,4836,10,9]])TREES.push([x,z,LEAFY,h,w])
}
// ---------------------------------------------------------------- stone pines on the grass, and what grows behind the fences: x, z, width, height
TREES.push(...[[9381,4066,20,13],[9374,4093,14,13],[9371,4110,13,14],[9370,4122,14,14],[9384,4127,14,10],[9402,4130,14,11],[9419,4133,13,10],[9424,4062,16,13],[9436,4068,12,11],[9455,4084,16,13],[9367,4187,14,12],[9358,4192,11,11],[9358,4210,12,10],
 [9342,4174,13,12],[9334.6,4210,12,11],[9326,4277,12,13],[9334,4276,7,10],[9326,4328,16,14],[9323,4345,18,15],[9322,4386,14,14],[9322,4397,16,15],[9318.6,4424,17,15],[9313.6,4466,14,14],[9310,4506,18,14],[9306,4520,13,13],[9305.4,4533,13,13],[9304.6,4546,13,13],[9303.6,4559,13,13],[9303.2,4572,13,14],[9302.8,4585,13,13],[9303,4598,15,14],[9302.8,4610,14,13],[9298.8,4642,13,13],[9298.8,4660,17,15],[9296,4740,20,17]].flatMap(([x,z,w,h],i)=>[[x,z,PINE,h,w],...w>12&&z>4160?[[x+1.4-i%3,z+3.4,PINE,h*.84,w*.8]]:[]])) // the big ones have more than one trunk
TREES.push(...[[9366,4139],[9359.4,4148],[9374,4156],[9362,4236],[9359,4246]].map(([x,z],i)=>[x,z,NORFOLK,21+i%3*2,8.5])) // tall Norfolk pines behind the fence
TREES.push(...[[9379,4155,15,8],[9360,4159,8,7],[9358,4172,9,8],[9349,4383,14,10],[9361,4386,11,10],[9338,4396,9,7],[9337,4417,9,7],[9336,4428,9,8],[9335,4463,16,13],[9343,4359,11,9],[9380,4328,13,10],[9380,4313,10,8],[9386,4351,9,7],[9293.6,4772,9,8],[9289,4784,7,6],[9306.4,4771,10,8],[9306,4782,13,10],[9289,4801,9,8],[9298,4801.4,6,6],[9297,4812,8,7]].map(([x,z,w,h])=>[x,z,LEAFY,h,w]))
// palms and big trees that one knows the street by further south
for(let [x,z] of [[9646.7,5972.7],[9635.6,6011.1],[9625.8,6044.7],[9614.2,6085.1],[9598,6142.6],[9594.5,6156.1],[9589.3,6175.6],[9587.2,6183.3],[9564.1,6187.4],[9466.5,6597.9],[9445.9,6605.7]])datePalm(x,z,7.5+hash(x,z)*3)
for(let [x,z] of [[9633,5942.9],[9630.9,5950.6]])plant(MAP,1,9,4,[x,z])
TREES.push(...[[9495,5169.3],[9498.9,5178.5],[9591.6,6086.9]].map(([x,z])=>[x,z,NORFOLK,18,8]),...[[9338.1,4931.9],[9764.7,5705.2]].map(([x,z])=>[x,z,PINE,14,14]),...[[9609.3,6025.4],[9512.7,6366],[9515.1,6435.3],[9512.1,6445.9],[9574.4,6227.7],[9570.2,6242.1],[9411.8,6729.5]].map(([x,z],i)=>[x,z,FIG,10+i%3,10]))
for(let [x,z,kind,h,w] of TREES)plant(MAP,kind,h,w,[x,z])
const YARD=[[9358,4036],[9462,4080],[9440,4310],[9432,4400],[9422,4470],[9428,4620],[9421,4640],[9420,4726],[9371,4726],[9371,4800],[9369,4866],[9345,4863],[9300,4850],[9282,4806],[9281,4745],[9293,4610],[9304,4430],[9317,4300],[9330,4180]] // in here the trees are these, and not the ones of the canopy map

// ---------------------------------------------------------------- the ground: the service road and the grass before it
// middle of the service road; it ends at the hospital and before the church, and Loch Road and Balfour Road cross it
const SERVICE=[[[9350.6,4158],[9350,4167],[9347.6,4210],[9344.6,4242],[9341.6,4275],[9339.8,4297],[9336,4345],[9334.4,4366]],[[9331.2,4384],[9329.8,4397],[9328.4,4419],[9325.4,4460],[9321.6,4502],[9315.4,4566],[9313,4609],[9311.4,4625]],[[9309.8,4638],[9309.4,4647],[9305,4690],[9301.2,4744],[9297.6,4769],[9293.4,4796]]]
const KERB=[[9365.5,4040],[9343.6,4131],[9338,4154.5],[9333.6,4176],[9327.1,4218.4],[9318.5,4299.3],[9315,4352]],KERB2=[[9310.4,4396],[9305.1,4480],[9294.6,4604]],KERB3=[[9290.4,4640],[9281.5,4748],[9281.1,4762],[9282.2,4782.5],[9284.6,4800]] // the kerb of Milner Road
const along=(l,z)=>{for(let i=1;i<l.length;i++)if(z<=l[i][1]||i===l.length-1){let [a,b]=[l[i-1],l[i]];return a[0]+(b[0]-a[0])*Math.max(0,Math.min(1,(z-b[1])/(b[1]-a[1])+1))}}
for(let [i,kerb] of [KERB,KERB2,KERB3].entries()){let road=SERVICE[i],z0=kerb[0][1],z1=kerb.at(-1)[1],n=Math.round((z1-z0)/14)
 for(let k=0;k<n;k++){let a=z0+(z1-z0)*k/n,b=z0+(z1-z0)*(k+1)/n,far=z=>i===0&&z<4150?along([[9366,4040],[9362,4070],[9355.4,4150]],z)-1.4:along(road,z)+3.2;LAID.push([GRASS,[[along(kerb,a)+.3,a],[far(a),a],[far(b),b],[along(kerb,b)+.3,b]]])}
 path(MAP,ROAD,6.2,road);
 for(let k=1;k<road.length;k++){let [p,q]=[road[k-1],road[k]];near(MAP,(p[0]+q[0])/2,(p[1]+q[1])/2,30,()=>{for(let s of [-3.15,3.15])MAP.strip([p[0]+s,p[1]],[q[0]+s,q[1]],-.1,.11,.14,C3(0xb9b7b0),8,{kind:'trim'})})}
 path(MAP,ROAD,1.8,road.map(([x,z])=>[x+4.4,z]))} // a tar path along the fences
lay(MAP,GRASS,[[9366,4052],[9400,4050],[9462,4092],[9455,4138],[9358,4138],[9360,4080]]) // the open corner of the hospital grounds
// the narrow grass between the two halves of the road: a point on either kerb, again and again
for(let run of [[[9365.5,4013.7,9358.2,4011.7],[9363,4022.3,9355.8,4020.3],[9360.6,4031,9353.4,4029.1],[9358.2,4039.7,9351.1,4037.8],[9355.7,4048.4,9348.8,4046.5],[9353.3,4057,9346.6,4055.3],[9350.9,4065.7,9344.3,4064],[9348.5,4074.4,9342,4072.7],[9346,4083,9339.7,4081.4],[9343.6,4091.9,9337.3,4090.5],[9341.1,4100.6,9335.4,4099.3],[9338.7,4109.2,9333.5,4108.1],[9336.3,4117.9,9331.6,4116.9],[9333.8,4126.6,9329.7,4125.7],[9331.7,4135.3,9327.7,4134.4],[9329.6,4144,9325.8,4143.2],[9327.5,4153,9323.8,4152.3],[9325.7,4161.8,9322.2,4161.2],[9323.9,4170.6,9320.6,4170.1],[9322.4,4179.8,9319.2,4179.3],[9321,4188.7,9318,4188.3],[9319.7,4197.6,9316.9,4197.2],[9318.3,4206.5,9315.7,4206.1],[9317,4215.3,9314.5,4215],[9315.9,4224.4,9313.5,4224.1],[9315,4233.3,9312.5,4233],[9314,4242.3,9311.5,4242],[9313.1,4251.2,9310.5,4250.9],[9312.1,4260.2,9309.5,4259.9],[9311.2,4269.1,9308.4,4268.8],[9310.2,4278.1,9307.4,4277.8],[9309.3,4287,9306.4,4286.7],[9308.3,4296,9305.4,4295.7],[9307.6,4304.9,9304.4,4304.6],[9306.9,4313.9,9303.4,4313.5],[9306.3,4322.9,9302.4,4322.5]],
 [[9299.7,4403.8,9295.1,4403.3],[9299.1,4412.7,9294.3,4412.3],[9298.5,4421.7,9293.5,4421.3],[9297.9,4430.7,9292.7,4430.2],[9297.3,4439.7,9292,4439.2],[9296.7,4448.7,9291.2,4448.2],[9296.1,4457.6,9290.4,4457.1],[9295.5,4466.6,9289.6,4466.1],[9294.9,4475.6,9288.8,4475.1],[9294.2,4484.6,9288.1,4484.1],[9293.4,4493.6,9287.3,4493],[9292.6,4502.5,9286.6,4502],[9291.9,4511.5,9285.8,4511],[9291.1,4520.5,9285.1,4520],[9290.3,4529.4,9284.3,4528.9],[9289.5,4538.4,9283.6,4537.9],[9288.8,4547.4,9282.8,4546.9],[9288,4556.3,9282.1,4555.8],[9287.2,4565.3,9281.3,4564.8],[9286.4,4574.3,9280.6,4573.8],[9285.6,4583.2,9279.8,4582.7],[9284.9,4592.2,9279.1,4591.6],[9284.1,4601.1,9278.3,4600.6]],
 [[9279.6,4645.9,9274.3,4645.4],[9278.8,4654.9,9273.5,4654.4],[9278.1,4663.8,9272.7,4663.4],[9277.3,4672.8,9271.9,4672.3],[9276.6,4681.8,9271.1,4681.3],[9275.8,4690.7,9270.3,4690.3],[9275.1,4699.7,9269.5,4699.2],[9274.3,4708.8,9268.7,4708.4],[9273.5,4717.8,9268.1,4717.4],[9272.8,4726.6,9267.5,4726.1],[9272,4735.6,9266.7,4735.1],[9271.3,4744.6,9266,4744.3],[9270.9,4754,9265.6,4754],[9270.7,4763.2,9265.8,4763.5],[9271.2,4772.7,9266.8,4773.3],[9271.8,4782,9268.3,4782.7],[9272.9,4791.2,9270.3,4791.9],[9274.5,4800.7,9273.1,4801.2]],
 [[9309.5,4893,9307.8,4893.7],[9312.8,4901.6,9311.3,4902.2],[9316,4910,9314.8,4910.5],[9319.2,4918.4,9318.2,4918.8],[9322.4,4926.8,9321.7,4927.1]]])for(let i=1;i<run.length;i++){let [a,b,c,d]=run[i-1],[e,f,g,h]=run[i];LAID.push([GRASS,[[a,b],[c,d],[g,h],[e,f]]])}
// beside the street: tar to walk on, and grass at the kerb where there is room for it. Worked out once, when the first square needs it
let sides=()=>{sides=()=>{};const open=(x,z)=>roadAt(x,z)[0]>.1
 for(let [name,w,p,oneWay] of CITY.allStreets())if(name==='Milner Road'&&p[0][0]>9100&&p[0][1]>3980){
  for(let i=1;i<p.length;i++){let [x,z]=p[i-1],[u,v]=p[i],l=hypot(u-x,v-z),n=Math.max(1,Math.round(l/13)),a=(u-x)/l,b=(v-z)/l;if(l<1)continue
   for(let k=0;k<n;k++)for(let s of [-1,1]){
    let P=(t,o)=>[x+a*t-b*s*(w/2+o),z+b*t+a*s*(w/2+o)],t0=l*k/n,t1=l*(k+1)/n,mid=P((t0+t1)/2,7)
    if(mid[1]<4860&&mid[0]>along([...KERB,...KERB2,...KERB3,[9300,4860]],mid[1])-20)continue // the side of the Common has a path, the other one is laid above
    if(oneWay&&[3,5,7,9,11].some(o=>roadAt(...P((t0+t1)/2,o))[0]<0))continue // the other half of the road is on this side
    let strip=(surface,o0,o1)=>{let q=[P(t0,o0),P(t1,o0),P(t1,o1),P(t0,o1)];if(q.every(e=>open(...e))&&open(...P((t0+t1)/2,o1))&&open(...P(t0+(t1-t0)*.25,o1+1))&&open(...P(t0+(t1-t0)*.75,o1+1)))LAID.push([surface,q])}
    strip(TAR,.25,mid[1]<4860?2.4:2.9);if(mid[1]>4860&&(mid[1]<5860||mid[1]>6590))strip(GRASS,.3,1.45)}}}}

// ================================================================ into the squares
// Two scenes share the squares from x 8500 on. The one of the south has the road along the Common and brings what stands there; the
// ground beside the street comes with the scene that has the street
const SQUARES=new Set(['18_8','18_9']),STRAY=[[9780,5662,7],[9519,6272.8,5]] // and two ends of garden wall of the map that the plots of tools/homes.py left over
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(!data.B||area!=='south'&&area!=='east'||i<18||i>19||j<8||j>15||data.milner)return;data.milner=true;sides()
 let hand=SQUARES.has(i+'_'+j)
 if(data.walls)data.walls=data.walls.filter(([x,z])=>!STRAY.some(([a,b,r])=>hypot(x-a,z-b)<r))
 if(hand){
  let own=ROWS.map(r=>r[2].reduce((s,q)=>[s[0]+q[0]/r[2].length,s[1]+q[1]/r[2].length],[0,0]))
  data.B=data.B.filter(b=>{let n=b[2].length,c=b[2].reduce((s,q)=>[s[0]+q[0]/n,s[1]+q[1]/n],[0,0]);return b[3]||b[1]>4000||!(b[1]<60&&inside(YARD,...c))&&free(...c,1)&&!own.some(q=>inside(b[2],...q))}) // the plain blocks of the map that these stand for, and the school buses it has as sheds
  for(let k of ['walls','cars','things'])if(data[k])data[k]=data[k].filter(([x,z])=>free(x,z,k==='walls'?6:0)&&!(k==='walls'&&inside(YARD,x,z)))
  if(data.trees)data.trees=data.trees.filter(([x,z])=>free(x,z,1)&&!inside(YARD,x,z))}
 if(hand===(area==='south'))deliver(data,i*500,j*500)
 else CITY.carve(data.ground,[i*500,j*500,i*500+500,j*500+500],LAID.map(([,p])=>[null,p]))})
}
