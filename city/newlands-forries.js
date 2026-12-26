'use strict' // keeps the names of the functions below out of the game's own
// Two places on Newlands Avenue that people know by name: the Foresters Arms, or Forries, at number 52 with its deck, its garden
// under the trees and the solar roofs over its car park, and the Ou Meul Bakkery at number 67, on the corner of Governor's Lane.
// Outlines, roofs, bays and trees were set out by eye from pictures from above, the fronts, storeys and heights from Street View
// and photos of 2023 to 2026. Neither gives measures, so heights are estimates. None of the pictures is in the game.
// Places are [s, o] as in city/newlands-road.js: metres along
// the avenue, and metres to the side, below zero towards the mountain.
// Load after city/place-kit.js and city/newlands-road.js.
{
const P=CITY.placeKit(),M=CITY.mason,ROAD=CITY.newlandsRoad,{lay,rect,near,lines_,build,bare,bays,slab,solid,sash,glaze,railing,umbrella,table,steps,carry,wallAt,within,middle}=P
// the avenue is straight past both places, so each has a frame of its own that counts the same metres
const along=(s0,s1)=>{let [x,z]=ROAD.spot(s0),[u,v]=ROAD.spot(s1),a=Math.atan2(v-z,u-x);return P.frame(x-s0*Math.cos(a),z-s0*Math.sin(a),a*180/PI)}
const F=along(745,790),J=along(500,540),WHITE=0xf3f1ea,SLATE=0x4b4e52,GONE=[[F,741.5,791.5,-84.4,-8.6],[J,500.6,521.6,26,42.2]]

const LETTERS="500 # 'Montserrat', 'Century Gothic', 'Avenir Next', Futura, Arial, sans-serif"
// a tall narrow lantern on a wall that looks along n
const lantern=(K,[d,o],n,y)=>{let x=d+n[0]*.24,z=o+n[1]*.24;slab(K,'trim',d+n[0]*.1,o+n[1]*.1,y+.5,.05,.2,.2,0x1f2224,13);slab(K,'trim',x,z,y,.4,.22,.22,0xe6dcb8,13);for(let [h,w] of [[-.05,.28],[.4,.32],[.45,.16]])slab(K,'trim',x,z,y+h,.06,w,w,0x1f2224,13)}

// ================================================================ the Foresters Arms
{
 const TIMBER=0x43352c,BLACK=0x25282b,STEEL=0x9da2a5,PLANTER=0x8f9294,CLOTH=0xf0ece0,PUTTY=0x8f8a80,YARD={h:1.8,col:WHITE,cap:WHITE},SHRUBS=[0x8fae58,0xa9c46c,0x7c9c50],LAVENDER=[0x9fb07a,0xb3bd8c,0x9c94b4]
 const floor=()=>F.level(758,-52)+.85,W={wall:WHITE,floor:0,col:SLATE,wins:{'o-':0}},SKIN=[['d-',-61.6,-52.4,-1.2,.5]]
 // On the left the tall house of two storeys, its gable towards the car park. To the right a long roof from it to a second gable,
 // and in front of that low rooms with a flat roof
 const wings=[{...W,r:[748.5,757.5,-76,-52.4],h:5.3,f:2,roof:'gable',run:'o',pitch:.98,shingle:TIMBER,barge:BLACK,wins:{'o-':0,'o+':0,'d-':0,'d+':0},skins:[...SKIN,['d-',-53.3,-52.4,.5,1],['d-',-55.6,-55,.5,1],['d-',-57,-56.9,.5,1],['o+',748.5,750.1,-1.2,1],['o+',755.9,757.5,-1.2,1]].map(q=>[...q,0xa8714b,20])},
  {...W,r:[757.5,771.5,-67.4,-58.4],h:4.4,f:1,roof:'gable',run:'d',pitch:.98,shingle:TIMBER,barge:BLACK,win:0},
  {...W,r:[764.4,771.5,-68.4,-57.6],h:5.4,f:2,roof:'gable',run:'o',pitch:1.02,shingle:TIMBER,barge:BLACK,win:0},
  {...W,r:[757.5,776,-58.4,-53],h:3.2,f:1,roof:'flat',rim:.28,col:0xe9e9e4,win:0},
  {...W,r:[771.5,776,-70,-58.4],h:3.2,f:1,roof:'flat',rim:.28,col:0xe9e9e4,wins:{'o-':0,'d+':[2.6,.6,.5,2.4]}},
  {...W,r:[762,767.4,-82,-67],h:2.9,f:1,roof:'flat',rim:.2,col:0xe4e4df,win:0},
  {...W,r:[750.4,755,-79.4,-76],h:2.7,f:1,roof:'flat',rim:.2,col:0xdcdcd6,win:0},
  {...W,r:[745.8,748.5,-61.6,-57],h:2.9,f:1,roof:'flat',rim:.2,col:0xdcdcd6,win:0,front:[['d-',-60.4,0x2b2622]]}]
 for(let w of wings)Object.defineProperty(w,'floor',{get:floor,enumerable:true})
 build(F,wings,()=>{
  let Y=floor(),g=wallAt(F,[753,-52.4],[0,1]);M.level(Y)
  // tall glass doors in the gable, the name over them, one window above and the vent in the timber
  glaze(F,[751.7,-52.4],[754.3,-52.4],[0,1],.02,2.75,4,5,BLACK,.06)
  M.words('Foresters Arms',g,0,3.28,5,.78,'#25282b',null,"700 # 'Old English Text MT', 'UnifrakturCook', Luminari, 'Palatino Linotype', Georgia, serif")
  sash(F,[753,-52.4],[0,1],4.3,1.5,1.6,{nxw:4,nyw:4,bar:BLACK});slab(F,'trim',753,-52.36,Y+7.3,.9,.5,.08,0x1f1a17,21)
  sash(F,[767.95,-57.6],[0,1],3.9,1.4,1.2,{nxw:4,nyw:3,bar:BLACK});slab(F,'trim',767.95,-57.56,Y+6.9,.8,.5,.08,0x1f1a17,21)
  // towards Manson Road tall dark windows down to the brick, small ones upstairs
  for(let o of [-54.2,-56.3])sash(F,[748.5,o],[-1,0],.55,1.3,2.4,{nxw:4,nyw:5,bar:BLACK,rim:.07})
  for(let o of [-57.2,-61.4])sash(F,[748.5,o],[-1,0],3.6,1.3,1.35,{nxw:4,nyw:4,bar:BLACK,rim:.07})
  lantern(F,[750.6,-52.4],[0,1],Y+2.1);lantern(F,[745.8,-59.2],[-1,0],Y+1.9);for(let d of [757.9,762.6,768.9])lantern(F,[d,-53],[0,1],Y+2)
  for(let d of [749.3,756.7]){let [x,z]=F.at(d,-52.4),[u,v]=F.at(d,-50.6);beam(0xb9bcba,x,Y+3.7-gnd(x,z),z,u,Y+5.7-gnd(u,v),v,.07)} // flagpoles that lean out
  // the long front: a wide opening, an arched door in a frame of brick, and two more wide ones
  for(let [a,b,n] of [[758.6,761.9,3],[765,768.2,3],[770.2,775.4,5]])glaze(F,[a,-53],[b,-53],[0,1],.02,2.45,n,2,BLACK,.06)
  M.opening(...F.at(763.7,-52.99),.02,1.3,2.3,...F.toWorld(0,1),0x9a6a4c,{nxw:3,nyw:4,rim:.28})
  // the timber deck in front, as high as the floor inside, on posts over the slope, with dark rails and steps to the cars
  slab(F,'trim',762.4,-51.1,Y-.18,.16,27.2,2.7,0x4a3f36,8);for(let d=749;d<777;d+=2.7){let g=F.level(d,-49.9);slab(F,'trim',d,-49.85,g-.3,Y-g+.12,.14,.14,TIMBER,13)}
  slab(F,'trim',762.4,-49.86,F.level(762,-50)-.9,Y-.18-F.level(762,-50)+.9,27,.08,0x3a322c,21)
  for(let [p,q] of [[[748.8,-49.8],[764.4,-49.8]],[[767.6,-49.8],[776,-49.8]],[[748.8,-52.4],[748.8,-49.8]],[[776,-53],[776,-49.8]]]){railing(F,p,q,Y-.02,1,TIMBER);solid(F,p,q,.08)}
  carry(F,[748.8,-51.1],[776,-51.1],2.7,Y-.02,Y-.02)
  steps(F,[766,-49.8],[0,1],Y-.02,3.1,.32,0x7a6f64)
  for(let [d,c] of [[750.4,PUTTY],[756.4,PUTTY],[760.2,CLOTH],[770.4,CLOTH],[773.8,CLOTH]]){ // tables and umbrellas on it
   slab(F,'trim',d,-50.9,Y+.7,.05,.8,.8,0x3f332b,13);slab(F,'trim',d,-50.9,Y,.72,.09,.09,BLACK,13);for(let s of [-.75,.75])slab(F,'trim',d+s,-50.9,Y,.46,.4,.4,0x3f332b,13);solid(F,[d-.5,-50.9],[d+.5,-50.9],.35)
   let [x,z]=F.at(d,-50.9);M.level(Y);M.turned('trim',x,z,[[.035,0],[.035,2.3]],6,0xd9d6cc);M.turned('trim',x,z,[[1.35,2.2],[.05,2.75]],8,c)}
 },[[755.6,-70,10.6,WHITE,.9,.9],[769.8,-64.5,10.2,WHITE,.8,.8]])
 F.keepOpen([747,778,-54,-46])

 // the ground: tar with bays, a pale yard of gravel towards Manson Road, lawn and trodden earth in the garden
 lay(F,4,[[744.4,-50],[790.6,-47.4],[790.6,-26.2],[746.4,-26.2]],[[773,-26.4],[778,-26.4],[778,-24],[773,-24]],[[737.5,-49.4],[745.4,-49.4],[746,-38],[738.4,-38]],[[757.5,-84],[765,-84],[765,-74],[757.5,-74]],rect(776,781.8,-54.2,-47))
 lay(F,13,[[742,-62.8],[748.6,-62.8],[748.6,-49.6],[741,-49.6]]);lay(F,2,rect(748.4,776,-52.4,-49.8));lay(F,7,[[776,-84],[785.4,-84],[787,-60],[776,-60]],[[765,-84],[776,-84],[776,-70],[765,-70]],[[781.8,-60],[787,-60],[789.2,-46.8],[781.8,-46.8]],rect(776,781.8,-60,-54.2));lay(F,27,rect(777,785,-60,-55))
 bare(F,741.5,792,-50,-26);bare(F,741,778,-84,-46);bare(F,775,786,-70,-55);bare(F,776,790,-55,-46)
 bays(F,746.6,764,-46.2,4.6);bays(F,750.4,771,-29.8,-4.6)
 const SIDE=P.frame(...F.at(781.4,-44.2),F.deg+90);bays(SIDE,0,17,-3.6,-4.8) // across the drive the cars stand along the avenue
 near(F,743,-43.6,6,()=>{for(let a of [-1.5,1.5])P.stroke(F,[741.5+a*.1,-43.6+a],[744,-43.6+a],.1)})
 // long roofs of solar panels over the cars, on grey steel posts with slanted arms. They rise towards o1 of their frame
 const carport=(K,d0,d1,o0,o1,low,high)=>{let L=d1-d0,n=Math.max(2,Math.round(L/6.5)),mid=o0+(o1-o0)*.42;near(K,(d0+d1)/2,mid,L/2+3,()=>{
  let base=Math.max(K.level(d0,mid),K.level(d1,mid)),q=(d,o,h)=>{let [x,z]=K.at(d,o);return [x,base+h,z]},s=store('trim',...K.at((d0+d1)/2,mid)),at=(d,o,h)=>{let [x,z]=K.at(d,o);return [x,base+h-gnd(x,z),z]}
  roofSlope(s,[q(d0,o0,low),q(d1,o0,low),q(d1,o1,high),q(d0,o1,high)],C3(0xc9ccca),13,.3,.1)
  roofSlope(s,[q(d0+.1,o0+.1*Math.sign(o1-o0),low+.05),q(d1-.1,o0+.1*Math.sign(o1-o0),low+.05),q(d1-.1,o1,high+.05),q(d0+.1,o1,high+.05)],C3(0x2a3446),15,.3)
  for(let i=0;i<=n;i++){let d=d0+.8+(L-1.6)*i/n,h=k=>low+(high-low)*k-.2;beam(STEEL,...at(d,mid,-1),...at(d,mid,h(.42)),.2);beam(STEEL,...at(d,mid,1.2),...at(d,o0+(o1-o0)*.88,h(.88)),.13);beam(STEEL,...at(d,mid,1.6),...at(d,o0+(o1-o0)*.12,h(.12)),.12);beam(STEEL,...at(d,o0,h(0)),...at(d,o1,h(1)),.12);solid(K,[d,mid],[d,mid],.13)}})}
 carport(F,746.4,771.4,-35.2,-29.2,3,4.1);carport(SIDE,-.4,17.6,-9,-3.4,3,4)
 // a trailer that sells food, at the back of the car park
 near(F,779.4,-49,8,()=>{let g=Math.max(F.level(779.4,-52),F.level(779.4,-46)),GREEN=0x26352f
  slab(F,'trim',779.4,-49,g+.55,2.35,2.3,7.4,GREEN,13);slab(F,'trim',779.4,-49,g+2.9,.1,2.5,7.6,0x1d2824,13);slab(F,'trim',778.22,-49,g+1.15,1.1,.06,2.6,0x11181a,13);slab(F,'trim',778.05,-46.4,g+1.2,1,.3,1,WHITE,13);slab(F,'trim',778,-46.4,g+1.3,.8,.24,.8,0x20282c,13)
  for(let [d,w] of [[778.75,.5],[779.4,.6],[780.05,.5]]){slab(F,'trim',d,-45.28,g+1.65,.95,w,.05,WHITE,13);slab(F,'trim',d,-45.25,g+1.72,.8,w-.12,.05,0x33413f,13)}slab(F,'trim',779.4,-45.27,g+.7,.8,.6,.05,0xd9d6c8,13)
  for(let o of [-49.6,-48.4])for(let d of [778.3,780.5])slab(F,'trim',d,o,g,.72,.2,.72,0x17191a,13)
  slab(F,'trim',779.4,-44.8,g+.4,.12,.12,1.2,0x2a2d2e,13);for(let o of [-52.2,-45.8])slab(F,'trim',779.4,o,g-.1,.7,.12,.12,0x2a2d2e,13);solid(F,[779.4,-51.6],[779.4,-46.4],1.12)})
 // grey planters under the palms, with bushes that hide the cars from the avenue, and a bed with a rim of rough stones by the drive
 for(let [d0,d1,o0,o1] of [[747.4,771,-28.6,-27],[745.8,746.8,-35.4,-29]]){let n=Math.max(1,Math.round((d1-d0)/6));for(let i=0;i<n;i++){let a=d0+(d1-d0)*i/n,b=d0+(d1-d0)*(i+1)/n;near(F,(a+b)/2,(o0+o1)/2,6,()=>F.bed(a+.2,b-.2,o0+.15,o1-.15,.95,i%2?SHRUBS:LAVENDER))}}
 near(F,769.6,-23.4,5,()=>{for(let r of [[767.7,771.4,-22.4,-21.4],[771,772,-26,-22.4],[767.6,769,-26,-22.4]])F.bed(...r,.6,SHRUBS)})
 const MESH={h:1.25,col:0x2a302e,post:0x2a302e},LOW={h:.55,col:PLANTER,cap:PLANTER},ROUGH={h:.4,col:0xa8865e,cap:0xa8865e,stone:1}
 lines_(F,[[745.1,-36,'wall',LOW],[746.8,-36,'wall',LOW],[747.4,-28.8,'wall',LOW],[771.8,-28.8,'wall',LOW],[771.8,-26.8,'wall',LOW],[745.9,-26.8,'wall',LOW],[745.1,-36]],
  [[767.2,-26.8,'wall',ROUGH],[767.2,-21,'wall',ROUGH],[772.3,-21,'wall',ROUGH],[772.3,-26.8,'wall',ROUGH],[771.8,-26.8]],
  // the lot of gravel under the palms has a dark mesh fence towards the footpath and Manson Road, and is open to the drive
  [[745.9,-26.8,'mesh',MESH],[747.2,-10.5,'mesh',MESH],[772,-10.5,'mesh',MESH],[772.2,-14.6,'open'],[772.3,-20.4,'mesh',MESH],[772.3,-21]],
  // white walls behind, a hedge between the yard and the back
  [[748.5,-63,'hedge',{h:2.2,t:1}],[743.4,-63,'wall',YARD],[741.2,-84.6,'wall',YARD],[785.4,-84.6,'panel',{h:1.8,col:0xa3a29b}],[787,-60,'panel',{h:1.8,col:0xa3a29b}],[789.2,-46.8,'panel',{h:1.2,col:0xa3a29b,top:.7}],[786,-46.8,'gate',{h:1.2,type:17,col:BLACK}],[784.4,-46.8,'panel',{h:1.2,col:0xa3a29b,top:.7}],[781.8,-46.8,'bars',{h:1.2}],[781.8,-54.2,'bars',{h:1.2}],[776,-54.2]],
  [[784.4,-84,'hedge',{h:3.6,t:1.2}],[785.9,-60,'hedge',{h:3.6,t:1.2}],[787.9,-48.2]])
 // tables in the garden, those by the building under umbrellas on a small deck
 near(F,780.6,-66,7,()=>{for(let d=776.6;d<784;d+=1.4)P.stroke(F,[d,-69],[d,-63],1.36,0x6a5a4b)})
 for(let [d,o,u] of [[778.4,-66,1],[782,-66,1],[779.4,-57.6,0],[783.4,-56,0],[784,-51.4,1]]){table(F,d,o,0x5f4a3a);if(u)umbrella(F,d,o,1.7,CLOTH,2.35)}
 // a dark red banner on a pole by the footpath
 near(F,772.6,-11.4,4,()=>{P.stick(F,772.8,-11.4,4.6,.09,0xaeb2b2);let g=F.level(772.8,-11.4);slab(F,'trim',772.4,-11.4,g+2.4,2,.62,.04,0x5c2430,13)})
}

// ================================================================ the Ou Meul Bakkery
{
 // two storeys under a low green roof. A veranda runs round the upper floor towards the avenue and the lane, with two bays standing in it
 const GREEN=0x2f6b4c,ROOF=0x6f9a78,PLASTER=0xf1efe9,TAN=0xcfae98,TIMBER=0x6d4527,UP=3.05
 const floor=()=>J.level(510,28)+.1,GABLE={h:.3,f:1,y:5.45,pitch:.72,tile:9,col:ROOF,wall:PLASTER,barge:GREEN,win:0,over:.3,roof:'gable'},BAYS=[[505,508.2],[513.9,517.1]]
 const wings=[{r:[503.2,518,29,41.4],h:5.6,f:2,roof:'flat',rim:0,col:ROOF,wall:PLASTER,win:[3.4,.42,1,2.1],wins:{'o-':0,'d-':0}},
  {r:[501.6,518,27.4,41.6],y:5.5,h:.15,f:1,roof:'hip',pitch:.32,tile:9,col:ROOF,wall:GREEN,win:0},
  ...BAYS.map(([a,b])=>({r:[a,b,27.38,29],y:2.95,h:2.55,f:1,roof:'flat',rim:0,col:ROOF,wall:PLASTER,win:0})),
  ...BAYS.map(([a,b])=>({...GABLE,r:[a,b,27.36,32],run:'o'})),...[[31,34],[36.6,39.6]].map(([a,b])=>({...GABLE,r:[501.56,506,a,b],run:'d'})),
  {r:[518,521.3,28.6,36.6],h:3.1,f:1,roof:'flat',rim:.2,col:0xdfe0dc,wall:PLASTER,win:0}]
 for(let w of [wings[0],wings.at(-1)])Object.defineProperty(w,'floor',{get:floor,enumerable:true})
 build(J,wings,()=>{
  let Y=floor(),rail=(p,q)=>{let [x,z]=J.at(...p),[u,v]=J.at(...q);for(let h of [.35,.68,1])beam(GREEN,x,Y+UP+h-gnd(x,z),z,u,Y+UP+h-gnd(u,v),v,.06)},stilt=(d,o,a,b,w=.12)=>slab(J,'trim',d,o,a,b-a,w,w,GREEN,13)
  M.level(Y)
  // glass doors and windows in timber frames on both sides of the shop
  glaze(J,[504.2,29],[508.6,29],[0,-1],.4,2.35,4,2,TIMBER,.06);glaze(J,[509.3,29],[512.3,29],[0,-1],.02,2.45,3,3,TIMBER,.06);glaze(J,[513,29],[517.4,29],[0,-1],.4,2.35,4,2,TIMBER,.06)
  for(let [a,b,h] of [[30.2,33.4,.02],[34.6,37.2,.5],[38.2,40.8,.5]])glaze(J,[503.2,a],[503.2,b],[-1,0],h,2.4,3,2,TIMBER,.06)
  // the floor of the veranda, a white band all round, and the name along it
  slab(J,'trim',509.8,28.2,Y+UP-.2,.18,16.4,1.6,PLASTER,8);slab(J,'trim',502.4,35.3,Y+UP-.2,.18,1.6,12.6,PLASTER,8);slab(J,'trim',509.8,27.34,Y+UP-.4,.6,16.5,.1,PLASTER,13);slab(J,'trim',501.55,34.5,Y+UP-.4,.6,.1,14.3,PLASTER,13)
  M.level(Y);M.words('OU MEUL BAKKERY',wallAt(J,[509.8,27.28],[0,-1]),0,UP-.1,9.5,.5,'#3c3f42',null,LETTERS)
  // the wall behind it, pinkish, with small windows in green frames
  slab(J,'trim',510.6,28.96,Y+UP,2.45,14.9,.06,TAN,8);slab(J,'trim',503.16,35.2,Y+UP,2.45,.06,12.4,TAN,8)
  for(let d of [509.9,512.3]){slab(J,'trim',d,28.92,Y+UP+1,1,1.7,.08,GREEN,13);glaze(J,[d-.75,28.9],[d+.75,28.9],[0,-1],UP+1.1,UP+1.9,3,2,GREEN,.03)}
  for(let o of [32.5,35.3,38.1])sash(J,[503.12,o],[-1,0],UP+.9,1.5,1.1,{bar:0xf4f2ea})
  for(let [a,b] of BAYS){slab(J,'trim',(a+b)/2,27.36,Y+UP+.95,1.42,b-a,.06,GREEN,13);glaze(J,[a+.12,27.33],[b-.12,27.33],[0,-1],UP+1.05,UP+2.27,4,1,GREEN,.03)}
  for(let [p,q] of [[[501.7,27.5],[505,27.5]],[[508.2,27.5],[513.9,27.5]],[[517.1,27.5],[517.95,27.5]],[[501.7,27.5],[501.7,41.3]],[[501.7,41.3],[503.2,41.3]]])rail(p,q)
  for(let [d,o] of [[501.7,27.5],[511,27.5],[517.95,27.5],[501.7,32.2],[501.7,36.8],[501.7,41.3]])stilt(d,o,Y+UP,Y+5.55)
  // the awning over the forecourt, with a scalloped edge
  {let q=(d,o,h)=>{let [x,z]=J.at(d,o);return [x,Y+h,z]},E=[501.7,517.9];roofSlope(store('trim',...J.at(510,26.6)),[q(E[0],26,2.35),q(E[1],26,2.35),q(E[1],27.3,2.75),q(E[0],27.3,2.75)],C3(0xeae4d6),13,.3,.04)
   let n=40,step=(E[1]-E[0])/n;for(let i=0;i<n;i++)slab(J,'trim',E[0]+(i+.5)*step,26,Y+2.16,.2,step*.8,.03,0xeae4d6,13)}
  for(let d of [503.9,508.95,512.65,517.7]){slab(J,'trim',d,28.8,Y+2.45,.05,.05,.4,0x202326,13);slab(J,'trim',d,28.6,Y+2.32,.14,.26,.26,0x202326,13)}
  // posts under it, a paved floor in front of the shop, and beside the lane a deck that stays level while the lane drops away
  for(let d of [501.7,505.8,512.6,517.8]){stilt(d,27.5,J.level(d,27.5)-.2,Y+UP-.5);solid(J,[d,27.5],[d,27.5],.1)}
  slab(J,'trim',510.6,28.2,Y-.6,.59,15,1.7,0xa8604a,20);carry(J,[503.2,28.2],[518,28.2],1.8,Y,Y)
  slab(J,'trim',502.48,34.35,Y-2.6,2.5,1.5,14.1,PLASTER,8);slab(J,'trim',502.48,34.35,Y-.1,.09,1.5,14.1,0xa8604a,20);carry(J,[502.48,27.3],[502.48,41.4],1.5,Y,Y)
  for(let [p,q] of [[[501.78,28.9],[501.78,41.35]],[[501.78,41.35],[503.2,41.35]]]){let [x,z]=J.at(...p),[u,v]=J.at(...q);for(let h of [.35,.68,1])beam(GREEN,x,Y+h-gnd(x,z),z,u,Y+h-gnd(u,v),v,.06);solid(J,p,q,.08)}
  for(let o of [28.9,32.05,35.15,38.25,41.35])stilt(501.78,o,Y-.05,Y+1.05,.09)
  for(let o of [30.6,34,37.6]){slab(J,'trim',502.5,o,Y+.68,.05,.7,.7,0x2b2a29,13);slab(J,'trim',502.5,o,Y,.7,.08,.08,0x2b2a29,13);for(let s of [-.7,.7])slab(J,'trim',502.5,o+s,Y,.45,.38,.38,0xf1efe9,13);solid(J,[502.5,o-.5],[502.5,o+.5],.25)}
 })
 bare(J,500,522,14.5,43)
 for(let d of [504.6,507.4,514.6,516.9])table(J,d,25.2,0x2f2d2c);for(let d of [503.2,510.8,518.6])P.pot(J,d,26.4)
 // the tall white wall on the side of the neighbours, with ivy over its top and the name on it
 lines_(J,[[521.5,15.4,'wall',{h:3,col:0xf1efe9,cap:0xf1efe9}],[521.5,28.6]],[[521.5,15.4,'hedge',{h:1.1,t:.8}],[526.2,15.4,'hedge',{h:1.1,t:.8}],[526.2,21.8]])
 near(J,521.5,22,8,()=>{M.level(J.level(521,22));let g=wallAt(J,[521.37,21],[-1,0]);M.words('Ou Meul',g,0,1.55,5.2,1.1,'#26282a',null,LETTERS);M.words('bakkery',g,1.4,.68,2.4,.5,'#26282a',null,LETTERS)
  for(let o=16.4;o<28;o+=1.5){let [x,z]=J.at(521.5,o);P.clump(x,z,3.05,1.5,.6,[0x8fae58,0xa9c46c,0x7c9c50][Math.floor(o)%3],1.5)}})
 // the old plane in a bed between the forecourt and the footpath, with a bench under it
 lay(J,8,[[504.4,9.4],[518.6,9.4],[518,14.8],[505.6,14.8]])
 for(let [a,b] of [[506,509],[513.4,517.6]])near(J,(a+b)/2,12,5,()=>J.bed(a,b,13.4,14.5,.55,[0x8fae58,0xa9c46c,0xb48fae]))
 P.bench(J,514,10.6);near(J,517.4,10.4,2,()=>{P.stick(J,517.4,10.4,1,.5,0x2f5a44)})
 const [x,z]=J.at(511,11.6);P.big(x,z,14.5,15,{low:.34,bark:0x74614c,leaf:[0xc3d983,0xa9c56c,0xd3e494,0x97b45c],limbs:7})
}

// ================================================================ into the squares
const gone=(x,z)=>GONE.some(r=>within(r,x,z)),SQUARES=new Set(['12_12','13_12','12_13'])
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||!SQUARES.has(i+'_'+j)||data.forries)return;data.forries=true
 if(data.B)data.B=data.B.filter(b=>!gone(...middle(b[2])))
 for(let kind of ['walls','lamps'])if(data[kind])data[kind]=data[kind].filter(r=>!gone(r[0],r[1]))
 if(data.trees)data.trees=data.trees.filter(r=>P.free(r[0],r[1],1)||r[2]===1)
 P.deliver(data,i*500,j*500)})
}
