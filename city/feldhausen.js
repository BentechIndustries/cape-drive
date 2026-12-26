'use strict' // keeps the names of the functions below out of the game's own
// The corner where Feldhausen Avenue, Colinton Road and Lothian Road meet Protea Road, with the mouths of Buchan and
// Selborne Road just below it, and the homes that stand round it. The streets and the ground plans come from OpenStreetMap
// and Open Buildings. How the kerbs bend, how wide Feldhausen Avenue is, the paint, the crash barriers, the trees, walls,
// roofs and windows were read off Street View (September 2026) and aerial pictures by eye. None of the pictures are in the game.
// Built with city/place-kit.js. Applied when a square arrives. The hotel and the oval are in city/vineyard.js.
{
const M=CITY.mason,WHITE=0xf1efe8,CREAM=0xeae0c8,GREY=0x6c6a74,DARK=0x24282b,SLATE=0x565c66,KERB=[0x353431,0xdfdcd2]
const {frame,MAP,LAID,PARTS,CARS,WOODS,EVERGREEN,PLANE,OAK,OLD,LIGHT,GLOSSY,CAMPHOR,LEAFLESS,big,clump,tuft,cordyline,aloe,yucca,frond,palm,airy,cypress,rect,lay,path,near,lines_,build,bare,plant,stroke,slab,stick,solid,wallAt,sash,ball,pot,inside,middle,free,deliver}=CITY.placeKit()
const line_=(a,b)=>frame(...a,Math.atan2(b[1]-a[1],b[0]-a[0])*180/PI)
const P=line_([6745.4,7095.3],[6704.8,7134.5]) // Protea Road down to Selborne Road: o is positive on the mountain side
const F=line_([6760.4,7086.1],[6839.4,7245.8]) // Feldhausen Avenue away from the corner: o is positive on the mountain side
const S=line_([6712.2,7127.5],[6784.1,7270.7]) // Selborne Road, the same way
// the middle of Protea Road as it is painted. Beside it, o is positive on the side of Feldhausen Avenue
const ROAD=[[6672.6,7166],[6704.8,7134.5],[6745.3,7095.6],[6748.7,7092.9],[6752.3,7090.5],[6756.3,7088.1],[6760.6,7085.7],[6765.7,7083.5],[6770.2,7081.9],[6775.5,7081.35],[6782.5,7081.4],[6788.5,7082.05],[6794.5,7083.2],[6797.9,7084.2],[6804.3,7086.4],[6810.1,7089.1],[6813,7090.8],[6817.7,7094.1],[6821.6,7097.7],[6825.2,7101.6],[6835,7115],[6844.9,7128.6],[6848.8,7132.9]]
const beside=(i,o)=>{let a=ROAD[Math.max(0,i-1)],b=ROAD[Math.min(ROAD.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);return [ROAD[i][0]-(b[1]-a[1])/l*o,ROAD[i][1]+(b[0]-a[0])/l*o]}
const along=(i,j,o)=>Array.from({length:j-i+1},(_,k)=>beside(i+k,o))
// Feldhausen Avenue is 3.7 m from edge to edge, not the 7 m of the map: a kerb towards the sea, bare ground on the other side.
const SEA=-1.95,HILL=1.75,E=-3.9,W=6 // its edges, and the garden walls that stand along it

// ---------------------------------------------------------------- where the kerbs run
const LOTHIAN=[[6755.7,7056.7],[6761.8,7061.2],[6766,7064.4],[6767.6,7066.4],[6768.4,7068.6],[6768.5,7071],[6768.2,7073.6],[6767.5,7075.6],[6766.5,7077.2],[6764.9,7079],[6762.5,7080.6],[6759.5,7081.8],[6756,7083.2],[6752.7,7084.8],[6749.5,7086.8],[6746.5,7088.7],[6743.1,7092],P.at(2,4)]
const BUCHAN=[P.at(2,4),P.at(12,4),P.at(24,4.2),P.at(28,4.3),P.at(29.2,4.5),P.at(29.9,5),P.at(30.1,5.9),P.at(30,7.2),P.at(29.8,9.2),P.at(29.6,14),P.at(29.4,41)]
const OVAL=[[6792.5,7052],[6788.5,7056.2],[6784.3,7060.4],[6781.2,7063.6],[6779.6,7066],[6779,7067.25],[6778.6,7068.75],[6778.6,7070.5],[6779,7072.25],[6779.6,7073.9],[6780.5,7075.25],[6781.5,7076.1],[6783,7076.7],[6785.5,7077],[6788,7077.4],[6793.1,7078.4],[6799.4,7079.6],[6805.9,7081.6]]
const EAST=[F.at(174,-3.4),F.at(168,SEA),F.at(60,SEA),F.at(14.4,SEA),[6766.3,7093.6],[6765.7,7091.9],[6765.9,7090.3],[6766.4,7089.3],[6767.2,7088.4],[6768.6,7087.7],[6770.7,7087.3],[6772.8,7086.9],[6776.5,7086.5]]
const TIP=[F.at(14.4,HILL),[6762.9,7098.2],[6761.2,7096.9],[6760.7,7094.7],[6760.6,7093],[6759.6,7092.1],[6757.9,7092],[6756,7092.8],[6753,7095],[6750.3,7097.6],P.at(2,-4.3)] // the grass between Feldhausen Avenue and Protea Road
const WEST=[...TIP,P.at(13,-4.05),P.at(17,-3.75),P.at(36,-3.7),[6720.3,7124.6],[6719,7126.2],[6718,7127.9],[6717.7,7129.5],[6717.8,7130.95],[6718.3,7132.6],[6719,7134.3],[6720,7136.2],[6721.7,7139.3],S.at(24.5,-3.4)]
const SELBORNE=[S.at(24.5,3.4),S.at(16,2.6),S.at(8,2.45),[6712.9,7134.6],[6712.3,7134.15],P.at(51.4,-4.5),P.at(54,-4.4),P.at(57,-4.3),P.at(60,-4),P.at(100,-3.9),P.at(104.6,-4.1),P.at(106.6,-4.9),P.at(107.9,-6.8),P.at(108.5,-9.2),P.at(110.3,-15.2),P.at(112.9,-25),P.at(116.2,-37.5)] // and on into Chamberlain Road
const CHURCH=[P.at(36.2,41),P.at(36.2,14),[6709.4,7110.1],[6711.1,7111.8],[6712.8,7113.3],[6713.6,7115],[6713.95,7116.4],[6714,7117.6],[6713.7,7119.05],[6713.1,7120.4],[6712.3,7121.4],P.at(44,4.2),P.at(57,4.3),P.at(66,4.4),P.at(94,4.4),P.at(95.8,4.9),P.at(97.4,6),P.at(98.3,7.5),P.at(98.7,9.6),P.at(98.7,55)] // round the church into Stirling Road
const HOTEL=[[6768.5,7058.4],[6771,7060.2],[6773,7060.6],[6775,7059.8],[6777,7058]]
const KERBS=[[...LOTHIAN,...BUCHAN.slice(1)],OVAL,EAST,WEST,SELBORNE,CHURCH,HOTEL,[F.at(174,3.4),F.at(168,HILL)]],GONE=[...KERBS,[F.at(174,3.4),F.at(14,3.4)]] // the map has a kerb there as well

// ---------------------------------------------------------------- the ground, surfaces as in GROUND
const patch=(surface,p)=>{for(let t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))lay(MAP,surface,t.map(i=>p[i]))}
const ribbon=(surface,i,j,o0,o1)=>{let a=along(i,j,o0),b=along(i,j,o1);for(let k=1;k<a.length;k++)lay(MAP,surface,[a[k-1],a[k],b[k],b[k-1]])}
const inP=(...l)=>l.map(q=>P.at(...q)),inS=(...l)=>l.map(q=>S.at(...q))
const GATES=[[6789.6,7061.4],[6791.3,7063.8],[6790.9,7067.6],[6791.6,7071.2],[6792.4,7074.6],[6792.7,7077.3]] // the way in to the clubhouse of the oval, a little past its gate
const FRONT=[F.at(14.3,-4.8),[6772.6,7092.6],[6777,7092],[6783,7091.4],[6792.5,7092.7],[6802.6,7095.6],[6810.1,7099.5],[6818.7,7107.6],[6827.3,7118.1],[6836.7,7131],F.at(82,-48.6)] // the wall on the outside of the bend
const CORNER=F.at(11.4,6.1)
const HOUSE=inP([14.3,-7.6],[16.9,-7.05],[18.5,-9],[22.1,-9.05],[21.5,-6.9],[23.5,-7.2]) // the front of the house at 83 Protea Road
const CREAMY=[P.at(29,-6.8),P.at(37.5,-6.8),[6721.95,7129.95],[6721.1,7132.15],...inS([11.3,-5.35],[24.5,-5.35])] // the wall of the cream house next to it, round into Selborne Road
const BOARDS=[P.at(80,-5.2),[6707.5,7139.5],[6710.1,7139.95],[6714.6,7141.3],S.at(32,4)] // the white fence of the house on the other side of Selborne Road
{ // tar where the corners are wider than on the map
 patch(0,[[6737,7094],[6750,7082.5],[6762,7075],[6763,7066],[6754.5,7056.5],[6759.5,7051.2],[6771,7060.2],[6775,7059.8],[6788,7047],[6793.5,7051.5],[6785,7062],[6781,7070],[6786,7077],[6800,7079],[6806,7081.3],[6803,7090],[6776,7087.4],[6769.6,7089.8],[6769,7097],[6762,7098],[6754.8,7094.6],[6745,7102]])
 patch(0,[...inP([28,3],[28.5,41],[37.3,41],[37.3,12],[46,5.5],[46,2])]);patch(0,[...inP([34,-3]),P.at(34,-5),S.at(9,-4),S.at(24.5,-3.6),S.at(24.5,3.6),S.at(9,3.6),...inP([53,-5.5],[60,-4.4],[60,-3])])
 // gardens
 patch(7,inP([-34.2,10.6],[-30.3,6.8],[2,6.8],[2,25.5],[-29,25.5],[-31,27.2],[-32.4,22.1]));patch(7,inP([0,6.8],[22.8,6.8],[27.2,11.3],[28.2,17.3],[28.2,41],[0,41]));patch(7,[...FRONT,F.at(82,-25.5),F.at(78,-25.5),F.at(78,E)]);patch(7,[CORNER,F.at(29,W),F.at(68.6,W),F.at(68.6,30.5),F.at(17.3,30.5)])
 patch(7,[P.at(1,-11.9),...HOUSE,...CREAMY,S.at(24.5,-31),F.at(17.3,30.5)]);patch(7,[...BOARDS,S.at(32,26.6)])
 // the paved corner of Lothian Road, and tar pavements from there to Buchan Road and up it
 patch(1,[...LOTHIAN,...inP([2,6.7],[-30.3,6.8],[-34.2,10.6],[-32.4,22.1])]);patch(4,[...BUCHAN,...inP([28.1,41],[28.2,17.3],[27.2,11.2],[22.8,6.7],[2,6.7])])
 // the corner of the oval, and the tar pavement between the crash barrier and the hedge
 patch(1,[...OVAL,...[...GATES].reverse(),[6794.6,7056]]);patch(4,[...OVAL.slice(14),[6807.8,7078.6],[6804.8,7077.4],[6800.6,7076.7],[6796,7076.7],[6793.6,7075.6],[6791.5,7073.6],[6790.2,7074.4]]);ribbon(4,14,22,-5,-8)
 // outside the bend: a verge with a tar path through it
 ribbon(7,9,22,5,9.8);patch(7,[...EAST.slice(3),beside(9,9.8),FRONT[1],FRONT[0]]);ribbon(4,9,22,7.2,8.7);path(MAP,4,1.5,[beside(9,7.95),[6771.2,7090.7],[6769,7092.2],[6766.7,7093]])
 // Feldhausen Avenue: grey brick towards the sea, bare ground under the planes on the other side with a stone edge, and brick before the gates
 patch(1,[...EAST.slice(3,5),FRONT[0]]);patch(1,[F.at(14.3,SEA),F.at(78,SEA),F.at(78,E),F.at(29.4,E),FRONT[0]]);lay(F,1,rect(78,168,-3.7,SEA));lay(F,13,rect(14,82,HILL,W+.2),rect(82,168,HILL,3.7));lay(F,1,rect(29.3,36.4,HILL,W),rect(42.6,52.4,HILL,W));lay(F,2,rect(52.4,66,HILL,W+.4))
 // the sea side of Protea Road: grass as far as the first house, with a tar path at the back, and tar from there to Selborne Road
 patch(7,[...TIP,...inP([10.4,-4.15],[10.4,-8.88],[1.2,-11.9]),CORNER,F.at(14.4,6.3)]);path(MAP,4,1.8,[...inP([13,-6.4],[5,-6.3],[-.7,-8.4],[-3.4,-9.1],[-6.5,-9.5]),[6760.9,7095.4]])
 patch(4,[P.at(10.4,-4.15),...WEST.slice(TIP.length),...[...CREAMY].reverse(),...[...HOUSE].reverse(),P.at(10.4,-8.88)]);lay(P,13,[[7,-10],[14.25,-7.6],[14.25,-6.5],[10.5,-7.2],[7,-8.4]]) // bare earth under the ivy
 // the corner below Selborne Road, with a planted strip before the fence. Further on the hedge hangs over the edge of the road
 patch(4,[...SELBORNE.slice(0,8),...BOARDS.slice(1),S.at(24.5,4)]);patch(7,[P.at(57.6,-4.3),P.at(56.6,-5.6),[6709.9,7139.2],[6714.2,7140.4],S.at(24.5,3.6),...[...BOARDS].reverse().slice(0,4)]);patch(7,[...SELBORNE.slice(7,10),...inP([100,-5.2],[57.6,-5.2])])
 // drives and yards
 patch(7,[F.at(69,5.2),F.at(84.2,5.2),F.at(84.2,28.6),F.at(69,28.6)]);lay(F,1,rect(69,79.6,HILL,5.2),rect(70.4,74,5,10));lay(F,2,rect(78,85,-25.6,E)) // numbers 8 and 5
 lay(F,3,rect(29.3,36.4,W,13));lay(F,1,rect(48.9,52.3,W,13));lay(F,2,rect(38.5,57,-21.5,E),rect(40.8,56.8,-44,-33));lay(F,1,rect(24,29.6,-10,E),rect(58,81,-46,-40));lay(F,9,rect(48.5,54.5,-42.5,-39.6))
 lay(P,1,rect(21.5,28.2,17.6,31.6),rect(27.4,29.5,32.2,37.6));lay(P,3,[[18.5,-9.1],[22.1,-9.1],[21.5,-6.9],[16.9,-7.05]],[[23.5,-10.4],[29.4,-8.6],[29,-6.8],[23.5,-7.2]]);lay(S,1,rect(8.5,15,-10,-5.35),rect(20.6,24.4,-9.6,-5.35))
}

// ---------------------------------------------------------------- paint
const run=(pts,w=.12,col=PAINT)=>{for(let i=1;i<pts.length;i++){let [a,b]=[pts[i-1],pts[i]];near(MAP,(a[0]+b[0])/2,(a[1]+b[1])/2,hypot(b[0]-a[0],b[1]-a[1])/2+2,()=>stroke(MAP,a,b,w,col))}}
const paint=(col,up,a,b,c)=>{let t=C3(col),k=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])>0;for(let [x,z] of k?[a,c,b]:[a,b,c]){lines.v.push(x,up,z);lines.c.push(t.r,t.g,t.b);lines.m.push(0,0,0,0);lines.r.push(0)}} // a triangle on the ground
const words=new Map()
function roadWord(text,x,z,r,w,h){ // letters drawn out along the road, faded by traffic. r: the heading of those who read them
 if(!words.has(text)){let cv=document.createElement('canvas'),g=cv.getContext('2d');cv.width=1024;cv.height=512;g.fillRect(0,0,1024,512);g.fillStyle='#fff';g.font='bold 250px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.setTransform(960/g.measureText(text).width,0,0,2.1,512,268);g.fillText(text,0,0)
  let map=new T.CanvasTexture(cv);map.anisotropy=16;words.set(text,onLand(inGround(new T.MeshStandardMaterial({color:PAINT,alphaMap:map,opacity:.5,transparent:true,depthWrite:false,roughness:.8,envMapIntensity:.55,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}))))}
 let g=new T.PlaneGeometry(w,h,4,3).rotateX(-PI/2).rotateY(r+PI).translate(x,.016,z),o=new T.Mesh(g,words.get(text));g.computeBoundingSphere();g.boundingSphere.center.y+=gnd(x,z);o.receiveShadow=true;o.userData.still=true;plaques.add(o)}
{
 const UP=2.339,DOWN=-.803,word=(text,x,z,...how)=>near(MAP,x,z,4,()=>roadWord(text,x,z,...how)) // the headings of Protea Road: up to Feldhausen Avenue, and down
 run([P.at(41,.08),P.at(8,.1),P.at(2.5,.1),ROAD[2]]);for(let l of [[[6747.75,7093.6],[6749.6,7092.4]],[[6750.5,7091.6],[6754,7089.45]],[[6763.25,7084.55],[6768.1,7082.6]],[[6781.75,7081.4],[6784.25,7081.6]],[[6790.1,7082.35],...along(12,22,0)]])run(l)
 run([[6761.1,7094.4],[6761,7092.8],[6759.8,7091.7],[6757.8,7091.6],[6755.7,7092.4],[6753.4,7094.1],[6749.6,7097],[6748,7098.1],[6747.6,7097.6]],.12,YELLOW);run([[6758.6,7092.1],[6765.7,7089]],.07,0x8f8662)
 word('CHILDREN',6788.6,7083.7,-1.63,4.6,2.6);word('CHILDREN',...P.at(13.1,-1.1),DOWN,4.1,2.1);word('STADIG',...P.at(23.4,1.9),UP,2.9,1.8);word('SLOW',...P.at(19.7,1.8),UP,2.3,1.9)
 // where cars wait at Selborne Road, the crossing below it, and the lines before that
 run([P.at(41,.05),P.at(41.2,-3.6)],.3);run([P.at(52.45,2.4),P.at(52.45,-3.9)],.2,0xb9b8b0);for(let k=0;k<7;k++)run([P.at(54.5,-3.5+k*1.2),P.at(57.9,-3.5+k*1.2)],.6);run([P.at(63.65,-.05),P.at(63.65,4)],.3);run([P.at(60.2,.05),P.at(63.2,.05)]);run([P.at(64,.05),P.at(93.2,0)]);run([P.at(97.5,0),ROAD[0]])
 for(let d=14.4;d<168;d+=25.6)run([F.at(d,HILL+.05),F.at(d+25.6,HILL+.05)],.17,0xa7a498) // the flat stones along the edge of Feldhausen Avenue
 near(F,5.5,0,3,()=>{stroke(F,[4.6,0],[5.5,0],.16);paint(PAINT,.016,F.at(5.4,-.42),F.at(5.4,.42),F.at(6.5,0))}) // into the one-way street
 // Lothian and Colinton Road stop at Protea Road: city/newlands-ground.js says that both are painted here
 run([[6775,7068.1],[6774.8,7069.25],[6775.1,7072],[6775.75,7075.75]]);run([[6775.5,7066.9],[6775.9,7065.6]]);run([[6776.9,7063.4],[6784.4,7055.2]]);run([[6775.6,7075.85],[6780.6,7075.55]],.3);near(MAP,6777.7,7073.1,3,()=>stopWord(6777.7,7073.1,.1))
 run([[6768.9,7063],[6758.2,7054]]);run([[6768.9,7063],[6771.1,7060.4]],.3);near(MAP,6768.4,7060.2,3,()=>stopWord(6768.4,7060.2,.87));run([[6770.1,7059.9],[6760.4,7051.7]],.12,YELLOW);run([[6756.2,7056.1],[6762.2,7060.6],[6766.1,7063.6],[6768,7066]],.12,YELLOW)
}

// ---------------------------------------------------------------- along the kerb
// kerb stones painted black and white, a metre each
for(let pts of [LOTHIAN.slice(1),OVAL.slice(2),along(14,21,-5)])for(let i=1;i<pts.length;i++){let [a,b]=[pts[i-1],pts[i]],l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l)),r=Math.atan2(b[0]-a[0],b[1]-a[1])
 near(MAP,(a[0]+b[0])/2,(a[1]+b[1])/2,l/2+2,()=>{for(let k=0;k<n;k++){let t=(k+.5)/n;box(KERB[(i*7+k)%2],a[0]+(b[0]-a[0])*t,.05,a[1]+(b[1]-a[1])*t,.2,.17,l/n+.01,0,r)}})}
// a crash barrier: a steel beam on posts, bent down into the ground at both ends, with a round nose where it begins, or cut off
function barrier(pts,nose=false,cut=false){
 let far=[0];for(let i=1;i<pts.length;i++)far.push(far[i-1]+hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))
 let L=far.at(-1),n=Math.max(2,Math.round(L/2)),spot=s=>{let i=1;while(i<pts.length-1&&far[i]<s)i++;let k=(s-far[i-1])/(far[i]-far[i-1]);return [pts[i-1][0]+(pts[i][0]-pts[i-1][0])*k,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*k]}
 let up=s=>cut?1:Math.min(1,((nose?L-s:Math.min(s,L-s))+.12)/1.6)
 for(let j=0;j<n;j++){let s=j*L/n,e=(j+1)*L/n,a=spot(s),b=spot(e),m=spot((s+e)/2);near(MAP,...m,2.2,()=>{
  M.level(0);let A=gnd(...a),B=gnd(...b),l=hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l
  for(let k of [-1,1])for(let [y0,y1,d0,d1] of [[.4,.55,.03,.09],[.55,.72,.09,.03]]){let Q=(p,g,s,y,d)=>[p[0]+nx*d*k,g+y*up(s)-.02,p[1]+nz*d*k];M.face('trim',[Q(a,A,s,y0,d0),Q(b,B,e,y0,d0),Q(b,B,e,y1,d1),Q(a,A,s,y1,d1)],[nx*k,y0<.5?-.35:.35,nz*k],0x9d9a92,13)}
  if(nose&&!j){M.level(A);M.turned('trim',...a,[[.17,.36],[.19,.55],[.17,.74],[.01,.75]],10,0x9d9a92,13)}
  if(cut)for(let e of [!j&&a,j===n-1&&b])if(e)box(0x2d2b28,e[0],.56,e[1],.16,.4,.12,0,Math.atan2(nz,-nx))
  pole(0x4a4640,m[0]-nx*.02,.34,m[1]-nz*.02,.12,.76,.12);furniture.push([...a,...b,.1,false])})}}
barrier([[6763,7079.85],[6759.7,7081.1],[6756.2,7082.55],[6752.9,7084.15],[6749.1,7086.6]],false,true);barrier([[6792.8,7077.8],[6799.5,7079],...along(14,20,-5.5),beside(21,-5.5)],true);barrier([beside(17,5.6),beside(18,5.6),beside(19,5.6),[6825.6,7110.6]])
for(let [x,z] of [[6767,7067],[6767.6,7068.8],[6767.7,7070.95],[6767.5,7073.3],[6767,7075.3],[6765.8,7076.9],[6764.5,7078.4],[6752,7083.6],P.at(-11.5,4.9)])near(MAP,x,z,2,()=>{M.level(gnd(x,z));M.turned('trim',x,z,[[.15,-.1],[.145,.86],[.11,.96],[.01,1]],9,0x9b9a94);furniture.push([x,z,x,z,.15,false])})
// stones painted white along the verge, most of them set upright
const onKerb=x=>{let i=ROAD.findIndex(q=>q[0]>x),[a,b]=[beside(i-1,5.75),beside(i,5.75)],k=(x-ROAD[i-1][0])/(ROAD[i][0]-ROAD[i-1][0]);return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}
for(let [x,z,h] of [[6769.4,7089.4,.36],[6772.5,7088.3,.6],[6777.4,7087.9,.5],[6784.3,7087.3,.66],[6792.4,7088.4,.5],[6774.8,7090.4,.15],[6776.4,7089.5,.15],[6801.3,7090.9,.2],...[[6797.6,.45],[6804,.55],[6808.6,.42],[6813,.5]].map(([x,h])=>[...onKerb(x),h])])near(MAP,x,z,2,()=>{let k=.17+.05*hash(x,z);M.level(gnd(x,z));M.turned('trim',x,z,[[k,-.1],[k*1.06,h*.8],[k*.72,h],[.01,h*1.02]],5,0xf0eee6,8,x*5);furniture.push([x,z,x,z,.2,false])})
near(MAP,6763.9,7079.8,1,()=>pole(0x2d2b28,6763.9,.2,7079.8,.1,.75,.1)) // a stump beside the end of the barrier
// lids of shafts: pale ones in the pavements, dark ones in the road
for(let [x,z,r,col] of [[6721.2,7111.7,.36,0xb3b0a6],[6721.5,7109.4,.3,0xb3b0a6],[6719.4,7130.9,.34,0xa6a399],[6713.2,7139,.34,0xa6a399],[6761.8,7090.2,.33,0x33322f],[6753.6,7089.4,.33,0x3a3936]])near(MAP,x,z,1.5,()=>{let q=i=>[x+r*Math.cos(i*PI/5),z+r*Math.sin(i*PI/5)];for(let i=0;i<10;i++)paint(col,.014,[x,z],q(i),q(i+1))})

// ---------------------------------------------------------------- signs
// everything on a sign is seen by those who come along with heading r, and measured to their right
const facing=(x,z,r)=>M.grid(x,z,Math.cos(r),-Math.sin(r)),flat=(g,off,col,q,to=-1)=>M.face('trim',q.map(([a,y])=>M.at3(g,-a,off,y)),M.ahead(g,to),col),disc=(r,y,n=14,turn=0)=>Array.from({length:n},(_,i)=>[r*Math.cos(turn+i*2*PI/n),y+r*Math.sin(turn+i*2*PI/n)])
const bar=(g,off,col,a,b,c,d,w)=>{let l=hypot(c-a,d-b),u=-(d-b)/l*w/2,v=(c-a)/l*w/2;flat(g,off,col,[[a+u,b+v],[c+u,d+v],[c-u,d-v],[a-u,b-v]])}
const signpost=(x,z,h,fn,col=0x8f9293)=>near(MAP,x,z,3,()=>{stick(MAP,x,z,h,.07,col);M.level(gnd(x,z));fn()}),before=(x,z,r,off=.06)=>facing(x-Math.sin(r)*off,z-Math.cos(r)*off,r)
const says=(text,x,z,r,a,y,w,h,col,off=.085)=>M.words(text,before(x,z,r,off-.14),a,y,w,h,col) // lettering, so far before the post
const red=0xb02a2a,white=0xf1efe8,black=0x1e1f20
const stopSign=(x,z,r,y,R=.33)=>signpost(x,z,y+R*.9,()=>{let g=before(x,z,r),k=R/Math.cos(PI/8);flat(g,.012,0x8f9293,disc(k,y,8,PI/8),1);flat(g,0,white,disc(k,y,8,PI/8));flat(g,-.01,red,disc(k*.92,y,8,PI/8));says('STOP',x,z,r,0,y-.01,R*1.5,R*.62,'#f4f2ec')})
// a round sign that forbids something: [heading of those who read it, how high, what, half its width]
const forbid=(x,z,...signs)=>signpost(x,z,Math.max(...signs.map(s=>s[1]+s[3]*.9)),()=>{for(let [r,y,what,R] of signs){let g=before(x,z,r),k=R/.31;flat(g,.012,0x8f9293,disc(R,y),1);flat(g,0,red,disc(R,y));flat(g,-.01,white,disc(R*.76,y))
 let part=(a,b,c,d,w,col,off)=>bar(g,off,col,a*k,y+b*k,c*k,y+d*k,w*k)
 if(what==='right'){part(-.07,-.14,-.07,.05,.05,black,-.02);part(-.09,.05,.07,.05,.05,black,-.02);flat(g,-.02,black,[[.06*k,y+.12*k],[.15*k,y+.05*k],[.06*k,y-.02*k]])}else{part(-.05,-.14,-.05,.14,.05,black,-.02);part(-.05,.12,.07,.12,.045,black,-.02);part(-.05,.01,.07,.01,.045,black,-.02);part(.07,.14,.07,-.01,.045,black,-.02)}
 part(-.16,.16,.16,-.16,.045,red,-.03)}})
stopSign(6780.6,7073.8,.1,2.82);stopSign(6770.1,7058.8,.87,1.38);forbid(6767.65,7072.3,[-1.75,2.32,'right',.44],[-.35,3,'park',.28],[PI-.35,3,'park',.28]);forbid(6793.5,7089.1,[-1.63,2.4,'right',.31])
signpost(6782.2,7065.4,3.4,()=>{let r=.25,g=before(6782.2,7065.4,r),y=3.15,q=k=>[[-.38*k,y-.385*k],[.38*k,y-.385*k],[.445*k,y+.385*k],[-.445*k,y+.385*k]],w=(t,Y,s)=>says(t,6782.2,7065.4,r,0,Y,s,.2,'#f4f2ec') // the way to the hotel
 flat(g,.012,0x8f9293,q(1),1);flat(g,0,white,q(1));flat(g,-.01,0x6b3f2a,q(.94));w('Vineyard',y+.24,.68);w('Hotel',y-.25,.46);bar(g,-.02,white,-.08,y+.09,-.24,y-.07,.05);flat(g,-.02,white,[[-.3,y-.13],[-.3,y+.03],[-.14,y-.13]]);bar(g,-.02,white,.02,y-.08,.32,y-.08,.05);bar(g,-.02,white,.03,y+.05,.03,y-.13,.04);bar(g,-.02,white,.1,y-.03,.3,y-.03,.05)})
near(MAP,6788.2,7072.4,3,()=>{let r=2.25,g=facing(6788.2,7072.4,r);M.level(gnd(6788.2,7072.4));for(let s of [-.6,.6]){let [x,z]=g.at(s,.05);stick(MAP,x,z,1.78,.06,0x8f9293)} // the bend, for those who come up Protea Road
 M.box_('trim',g,0,.02,1.22,1.6,.61,.03,0xe9e7df,13);for(let i=0;i<3;i++)for(let k of [-1,1]){let a=-.68+i*.46;flat(g,-.01,red,[[a,1.525+k*.26],[a+.22,1.525+k*.26],[a+.46,1.525],[a+.24,1.525]])}})
near(MAP,6791.5,7074.8,3,()=>{let a=[6790.2,7073.4],b=[6792.9,7076.3],l=hypot(b[0]-a[0],b[1]-a[1]),r=Math.atan2(b[0]-a[0],b[1]-a[1]),at=k=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];for(let i=0;i<11;i++){let [x,z]=at((i+.5)/11);box(i%2?0x23231f:0xe0a92c,x,.33,z,.1,.26,l/11+.005,0,r)}for(let k of [.1,.5,.9]){let [x,z]=at(k);pole(0x6a5a49,x,.08,z,.12,.4,.12)}furniture.push([...a,...b,.12,false])})
near(MAP,6768.5,7089.05,2,()=>pole(0xa08f74,6768.5,1.1,7089.05,.1,2.3,.1)) // the timber post under the name of Feldhausen Avenue
// at the corner of Selborne Road rough stones stand in for the kerb, with the grids of two drains beside it
for(let i=0;i<13;i++){let t=i/12,[a,b,c]=[[6712.5,7134.3],[6711.6,7134.9],[6710.1,7134.9]],x=(1-t)**2*a[0]+2*t*(1-t)*b[0]+t*t*c[0],z=(1-t)**2*a[1]+2*t*(1-t)*b[1]+t*t*c[1];near(MAP,x,z,1.5,()=>{let u=x+(hash(i,3)-.5)*.25,v=z+(hash(3,i)-.5)*.25,r=.17+.09*hash(i,8);M.level(gnd(u,v));M.turned('trim',u,v,[[r,-.05],[r*1.02,.13],[r*.6,.21],[.02,.23]],6,[0xcac5b8,0xb7b1a3,0xd6d1c4][i%3],25,i)})}
for(let [d,o,w,l] of [[50.4,-6.7,.55,.9],[53.6,-4.05,.9,.45]])near(P,d,o,2,()=>{let q=(a,b)=>P.at(d+a*w/2,o+b*l/2);for(let [col,k,up] of [[0x8d8a82,1.15,.016],[0x1f2020,1,.022]]){let c=(a,b)=>P.at(d+a*k*w/2,o+b*k*l/2);paint(col,up,c(-1,-1),c(1,-1),c(1,1));paint(col,up,c(-1,-1),c(1,1),c(-1,1))}for(let i=-1;i<2;i++)stroke(P,[d-w*.4,o+i*l*.28],[d+w*.4,o+i*l*.28],.05,0x7b7a74)})

// ---------------------------------------------------------------- trees
// the corner of Feldhausen Avenue
big(6777.6,7096.2,17,14,{...EVERGREEN,lean:-4,thick:1.25});big(6788,7094.5,15,14,{...EVERGREEN,lean:-6,thick:.9});big(6777.4,7094,8.5,8,{...EVERGREEN,low:.2,lean:-1});big(6773,7091.3,5,4.2,{...GLOSSY,low:.2,thick:.13});big(6799,7095.6,9,8,{...CAMPHOR,low:.26});big(6807.4,7099.6,5,4.5,LIGHT);big(6815,7104.8,12,10,PLANE)
// the corner of the oval: two light trees hang down to its gate, and two old ones stand behind them
big(6793.8,7069.1,14,11,OLD);big(6798.4,7069.4,14,11,OLD);big(6789.5,7071.5,6.5,6.6,{...LIGHT,low:.2,hang:5});big(6790.5,7062.5,9,9,{...LIGHT,low:.22,hang:6});big(6812.6,7079.6,10.5,9.5,{...PLANE,low:.46});big(6829.4,7090.8,10,9,PLANE)
// the corner of Lothian Road: behind the grey wall a wide tree without leaves, bushes, and one with red flowers
big(...P.at(-24.9,9.6),6.2,8,{...LEAFLESS,thick:.34});cordyline(6763.7,7067.2,2.1);cordyline(6763.9,7065.5,1.7);big(...P.at(-30.4,14.6),6.6,5.4,{...PLANE,leaf:[0xf6f08a,0xe8e87a,0xfaf6a6]});big(...P.at(-29.4,20.5),6.5,5,OAK)
for(let [d,o,w,h,col] of [[-10.8,8,1.7,2.7,0xb0705a],[-12.6,8,2.2,2.9,0xa8785c],[-14.6,8.5,2.2,3.3,0xb8d07c],[-16.9,8.2,2.4,3.4,0x9c7a56],[-19.4,8.3,2.6,3.6,0x93a26c],[-30.2,8.7,2.8,4.4,0xc4604c],[-28.9,9.4,2,3.6,0x93a666]])near(P,d,o,2,()=>clump(...P.at(d,o),h*.55,w,h*.95,col))
big(...P.at(8.8,5.8),13.5,11,{...OAK,thick:1.05});big(...P.at(17.8,5.75),13,10,{...OAK,thick:.95});for(let [d,o] of [[8.8,5.8],[17.8,5.75]])near(P,d,o,3,()=>{for(let i=0;i<6;i++){let [x,z]=P.at(d+.75*Math.cos(i*2.4),o+.6*Math.sin(i*2.4));clump(x,z,1.5+i*.62,1.1,1.2,0xc6d882)}}) // leaves sprout from their trunks
// between Feldhausen Avenue and Selborne Road: a camphor tree with a bush round its foot, a leaning tree, and two tall palms
big(6756.5,7095,13.5,11,{...CAMPHOR,low:.42,thick:1});near(MAP,6756.4,7093.8,2,()=>{clump(6756.4,7093.8,1.5,2.6,3.2,0xd2d684,2.3);clump(6757.4,7094.4,1.1,1.6,2.2,0xc2cc74)})
near(MAP,6751.3,7102.2,6,()=>frame(6751.3,7102.2,180).tree(0,0,{...LIGHT,h:13.5,w:10.5,low:.42,limbs:6,lean:6,thick:.62,hang:5,bark:0x8d8478}));WOODS.push([6751.3,7102.2,0,13.5,10]);bare(P,-1,3.5,-12,-8);palm(6752.1,7103,14.8);palm(...P.at(6.2,-8.15),14.2);near(P,10.2,-7.9,2,()=>tuft(...P.at(10.2,-7.9).toSpliced(1,0,.1),1.05,0x86a260));near(MAP,6752.1,7103,2,()=>{for(let i=0;i<7;i++)clump(6752.1,7103,.6+i*.8,.95-.05*i,1.1,i%2?0x7f9a52:0x93ad5e)})
near(MAP,...CORNER,2,()=>{let [x,z]=F.at(11.2,5.6);stick(MAP,x,z,6.1,.16,0x6a5a49);for(let i=0;i<8;i++)clump(x,z,.6+i*.75,.55+.35*(i>5),1,i%2?0x55703a:0x6d8a4a)}) // an old pole under ivy
big(...P.at(12.6,-13.4),10,7,{...LIGHT,thick:.4});for(let [d,h,w] of [[17.5,12,8.5],[25.9,13,9],[41.9,13,10],[67.2,13,10],[92,12.5,9]])big(...F.at(d,2.9),h,w,PLANE);big(...F.at(78.1,2.9),17,14.5,{...OAK,low:.4,thick:1.35,bark:0xb0a698,limbs:7});near(F,78.1,2.9,2,()=>{for(let [a,y,w] of [[1.2,2.7,.8],[3.4,3.3,1],[.4,3.9,1.1],[4.6,2.2,.6],[2.4,4.4,1.1]]){let [x,z]=F.at(78.1,2.9);clump(x+.75*Math.cos(a),z+.75*Math.sin(a),y,w,w*1.1,0xb4c872)}})
big(...F.at(24.6,8.6),13,7,OAK);big(...F.at(28,8.4),13,7,OAK);big(...F.at(48,8.2),4.8,4.6,{...EVERGREEN,low:.2,thick:.2});big(...F.at(51.9,8.2),6,4.4,{...LIGHT,thick:.18});big(...F.at(45.8,-5.6),6.8,6,{...EVERGREEN,low:.25,thick:.22,limbs:6});big(...F.at(83.1,7.6),4.8,4.6,{...LIGHT,low:.34,thick:.14,hang:3});near(F,83.4,3.9,2,()=>{clump(...F.at(83.4,3.9),1.15,2,2.3,0xc2cc6c);for(let i=0;i<11;i++){let [x,z]=F.at(79.9+i*.45,2.5+1.1*hash(i,3));tuft(x,.1,z,.62,i%3?0x9fbb62:0x86a45c)}for(let d of [80.2,81.5,82.8,84.1])stick(F,d,2.15,.5,.15,0x5b4c3d)}) // a round bush by the gate, and a bed behind short timber posts
// behind the cream house: a very tall old tree with only a few leaves
big(...S.at(25.7,-7.3),16,13.5,{...LEAFLESS,limbs:7,thick:1.1,bark:0x9a9080,low:.24});near(S,25.7,-7.3,5,()=>{let [x,z]=S.at(25.7,-7.3);for(let i=0;i<26;i++){let a=i*2.4,r=13.5*(.16+.36*Math.sqrt(hash(i,7))),h=16*(.98-.42*(r/7)**2)+hash(i,3)-.8;clump(x+r*Math.cos(a),z+r*Math.sin(a),h,1.7+hash(i,1),1.1,[0xb3a47c,0x9c9468,0xc0ac84][i%3])}}) // its first leaves are brown
// in front of number 83: three small trees with round crowns
big(...P.at(15.6,-9.5),7.6,4.8,GLOSSY);big(...P.at(16.9,-11),8.6,6,GLOSSY);big(...P.at(22.7,-8.7),6.4,5,{...GLOSSY,low:.36})
// by the white wall of the cream house: a bush with yellow leaves that hangs over it, and tree aloes
near(P,31.4,-7.8,3,()=>{for(let [d,o,r,y,h] of [[30.4,-8.4,2.3,2.5,2.6],[32,-8.5,2.5,2.7,3],[33.3,-8.3,1.9,2.3,2.2],[30.6,-6.75,1.3,2.05,1.1],[31.7,-6.72,1.4,1.95,1.4],[32.8,-6.75,1.2,2.05,1]]){let [x,z]=P.at(d,o);shape(shrub,new T.Color(0xe2dc74).multiplyScalar(1.45),x,y,z,r,h,o>-7?.75:r,0,o>-7?Math.atan2(...P.toWorld(0,1)):d)}})
aloe(6728.8,7122.6,6.2,4);aloe(6723.7,7132.4,5.9,3);aloe(6724.7,7133.8,5.4,2);aloe(6724,7135.2,6,3);aloe(6725,7136.7,5.2,2);near(P,34,-8,2,()=>{clump(...P.at(34,-8),1.3,2.2,2.3,0xb4b89c);clump(...P.at(35.4,-8.3),1.1,1.5,1.8,0xb09a80)})
// below Selborne Road: a flowering tree whose crown hangs down to the fence, a yucca with two heads, a palm, the planes over the street
big(...S.at(12.6,5.3),9.5,7.6,{low:.3,leaf:[0xe6eebc,0xd4e4a0,0xf0f2d6],bark:0x8d857a,limbs:7,hang:7});yucca(6708.2,7140.2,[[-.55,-.5,8.3,1],[-1.2,-.8,8.4,1,.66]]);yucca(6709.5,7140.4,[[0,.1,7,.95],[.65,.4,5.3,.9],[-.77,.1,5.2,.95],[.87,-.1,3.4,.85],[-.44,.5,4.1,.9],[.2,.9,6,.9]]);big(...S.at(19.5,6.2),16.5,14.5,PLANE);big(...S.at(29.5,4.8),16,14,PLANE);big(...S.at(46,4.6),16,14,PLANE);plant(S,1,11.6,0,[31,16.3]);for(let [d,o,l] of [[60.2,-5.5,1.7],[61.6,-5.35,1.4]])near(P,d,o,2,()=>frond(...P.at(d,o),l))
near(P,54.9,-8.4,2,()=>clump(...P.at(54.9,-8.4),.5,2.2,1.15,0xa8c86a))
{ // what grows along Protea Road: dark bushes behind the fence and over it as far as the pole, then ivy on the wall, a thin tree and a bush in front of the house
 const flat=Math.atan2(...P.toWorld(0,1)),green=(i,...c)=>new T.Color(c[Math.floor(hash(i,7)*c.length)]).multiplyScalar(1.35)
 for(let i=0;i<8;i++){let d=61.5+i*1.25,h=(i<4?3.6:2.5)+.9*hash(i,3);near(P,d,-5.6,3,()=>{let [x,z]=P.at(d,-5.6-.3*hash(i,1));shape(shrub,green(i,0x7c9a58,0x86a45c,0x6f8d50),x,h*.46,z,2+.6*hash(i,2),h*1.02,1.8,0,i)})}
 for(let [d,o,h] of [[61.2,-7.2,5.2],[62.4,-7.5,5.8],[63.6,-7.2,6.4],[64.6,-7.6,6.3]])near(P,d,o,3,()=>{let [x,z]=P.at(d,o);shape(shrub,green(d,0x6f8d50,0x64824a,0x7c9a58),x,h*.6,z,2.7,h*.84,2.6,0,d*2)})
 for(let i=0;i<9;i++){let d=71.2+i*.55;near(P,d,-5,2,()=>{let [x,z]=P.at(d,-4.95);shape(shrub,green(i,0x9fbb62,0x86a45c,0xa8c86a),x,.98+.1*hash(i,2),z,1.5,2.15,.8,0,flat)})}
 for(let [d,o,y,w,h] of [[76.55,-4.95,1.05,.6,2.1],[77.6,-4.8,.2,1.5,.6],[79.1,-4.8,.25,1.7,.7]])near(P,d,o,2,()=>{let [x,z]=P.at(d,o);shape(shrub,green(d,0x9fbb62,0xa8c86a),x,y,z,w,h,.55,0,flat)})
 airy(...P.at(75.4,-6.8),6.3,5.6);near(P,78.4,-7.1,3,()=>clump(...P.at(78.4,-7.1),1.9,2.1,3,0xb8d47a))
 for(let i=0;i<5;i++)near(P,57.6+i*.85,-4.9,2,()=>clump(...P.at(57.6+i*.85,-4.95),.3,1.1,.8,i%2?0x9fbb62:0x8aa85a))}
big(...P.at(68.05,5),19,16.5,{...OAK,low:.42,thick:1.05,limbs:7});near(P,68.6,5.9,2,()=>clump(...P.at(68.9,5.7),.5,1.3,1.2,0xb4c872))
bare(P,-32,32,4,26);bare(F,10,85,-49,9);bare(MAP,6737,6808,7055,7098);bare(P,-10,52,-20,20)
for(let [d,o,h,r] of [[-.4,10.6,8,.55],[-.5,9.4,7.5,.5],[.9,9.1,6.9,.5],[2.6,9.4,6.4,.6],[4.9,9.3,5.6,.6],[6.4,9.2,7.8,.7],[22.5,7.3,8.3,.66],[23.6,8.4,6.3,.48],[22.9,11.1,9.2,.52],[25.5,10.7,5.6,.45],[26.4,12.4,7.6,.72],[26.8,15.9,7.6,.66],[23.1,16.7,3.9,.4],[22.9,13.5,3.9,.3]])cypress(P,d,o,h,r)
for(let [d,o,r] of [[28.4,12.4,.75],[28.3,13.8,.6]])ball(P,d,o,r)
for(let [d,o,r] of [[56,-6.2,1.4],[58.4,-6.4,1.6],[60.8,-6.3,1.4]])ball(F,d,o,r);for(let d of [37.6,48.7])near(F,d,W-.85,2,()=>{let [x,z]=F.at(d,W-.85);M.level(gnd(x,z));M.turned('trim',x,z,[[.2,-.05],[.3,.3],[.33,.62],[.27,.63]],10,0x7e8790);stick(MAP,x,z,1.1,.05,0x6b5a50);clump(x,z,1.42,.86,.86,0x7f9a52);furniture.push([x,z,x,z,.33,false])})
for(let [d,o] of [[28.3,8.8],[27.7,8.3]])near(P,d,o,2,()=>{let [x,z]=P.at(d,o);M.level(gnd(x,z));M.turned('trim',x,z,[[.42,-.1],[.45,.2],[.3,.46],[.02,.52]],7,0x9d9486,25,x);furniture.push([x,z,x,z,.35,false])})
for(let [d,o] of [[56.4,-6.4],[56,-7.2],[55.6,-8.1],[55.2,-9]])near(P,d,o,2,()=>{let [x,z]=P.at(d,o);for(let k=0;k<3;k++){let u=x+(hash(k,d)-.5)*.8,v=z+(hash(d,k)-.5)*.8,r=.1+.1*hash(k,o);M.level(gnd(u,v));M.turned('trim',u,v,[[r,-.05],[r*1.05,r*.7],[.02,r*1.3]],6,0xb3a48c,25,k)}}) // stones along the fence
{ // agapanthus at the corner of the white wall, and a creeper that hangs over it further on
 let out=(i,t,k)=>{let [a,b]=[FRONT[i],FRONT[i+1]],l=hypot(b[0]-a[0],b[1]-a[1]);return [a[0]+(b[0]-a[0])*t+(b[1]-a[1])/l*k,a[1]+(b[1]-a[1])*t-(b[0]-a[0])/l*k]}
 for(let i=0;i<2;i++)for(let k=0;k<5;k++){let [x,z]=out(i,(k+.5)/5,.6);near(MAP,x,z,1.5,()=>{clump(x,z,.26,1.05,.6,0x9fbb62,.85);tuft(x,.12,z,.7,0x9fbb62)})}
 for(let i=2;i<4;i++){let n=i===2?6:9;for(let k=0;k<n;k++){let [x,z]=out(i,(k+.5)/n,.16),h=.5+.5*hash(k,i);near(MAP,x,z,1.5,()=>shape(shrub,new T.Color(k%2?0xd4e48e:0xbcd47a).multiplyScalar(1.4),x,1.72-h*.42,z,1.15,h,.5,0,i===2?.1:-.14))}}}
// ---------------------------------------------------------------- walls, hedges and gates
{
 const white={h:1.75,col:WHITE},slate={h:1.7,col:0x6d6b74,cap:0x6d6b74},hedge={h:2,t:.9},cream={h:1.9,col:CREAM},iron=(h,col)=>({h,type:17,col}),panels=(h,col,how)=>({h,col,post:col,...how}),tall={h:2.1,col:WHITE},slats={h:1.9,type:7,col:0x34383d,post:0x4a4f55}
 const creeper=panels(2.1,0x7d7062,{ivy:2.05,top:1.2,wide:1.1}),blocks={h:2.1,col:0x8a8f98,cap:0x8a8f98,zap:1},lilac={h:1.9,col:0x8c90a0,piers:3.4},beige={h:2,col:0xe4dac8}
 lines_(P,[[-9.5,6.75,'wall',{...slate,h:1.88}],[-13.2,6.75,'wall',slate],[-30.3,6.75,'gate',{h:1.75,type:7,col:0x77767f}],[-34.2,10.6,'wall',{h:1.35,col:0xe4e0d5,stone:1}],[-32.4,22.1,'hedge',hedge],[-31,27.2,'hedge',hedge],[-27.4,27.2]],
  [[-1.2,6.75,'wall',white],[22.8,6.7,'wall',{...white,h:1.85}],[27.2,11.2,'wall',{...white,h:1.85}],[28.25,18.2,'gate',{h:1.8,type:21,col:DARK}],[28.3,21.7,'wall',{...white,h:1.85}],[28,31.7,'wall',white],[27.4,31.7]],[[27.4,37.7,'wall',white],[27.9,40.4,'wall',white],[14,40.4,'wall',white],[14,37.3]])
 // the outside of the bend, from Feldhausen Avenue round to the last of the homes and back along number 5
 lines_(MAP,[...FRONT.slice(0,8).map((q,i)=>[...q,'wall',{...white,piers:3.1,...(i<2?{zap:1}:{})}]),...FRONT.slice(8,11).map(q=>[...q,'wall',{h:2,col:0xa9adb0,cap:WHITE,piers:3.6}]),[...F.at(82,-25.6),'wall',white],[...F.at(84.9,-25.6),'panel',panels(2.1,0x7d7062,{ivy:2.05,top:.6})],[...F.at(84.9,-3.95),'gate',{...iron(2,0x64786a),pier:CREAM}],[...F.at(78.7,-3.95),'wall',cream],[...F.at(76.5,-3.95),'wall',{h:1.8,col:0xe9e7e0,brick:1}],[...F.at(71.4,-3.95),'panel',panels(1.78,0xd3c8b0,{piers:2.4})],[...F.at(57.5,E),'panel',panels(1.78,0x9b9da6)],[...F.at(43.1,E),'gate',{...iron(1.8,DARK),pier:WHITE}],[...F.at(39.7,E),'wall',white],[...F.at(37.2,-4.2)]],
  [[...FRONT[0],'wall',{...white,piers:3.4}],[...F.at(24.6,-4.2),'gate',{h:1.9,type:21,col:0x3a3f44}],[...F.at(27.3,-4.2)]],[[...FRONT[8],'wall',white],[...F.at(57,-33),'wall',white],[...F.at(55.2,-33)]],[[...F.at(57.5,E),'wall',white],[...F.at(57.5,-9.3),'wall',white],[...F.at(57.9,-9.3)]],[[...F.at(37.2,-10.9),'wall',white],[...F.at(38,-10.9),'wall',white],[...F.at(38,-29.5),'wall',white],[...F.at(40.8,-29.5)]],[[...F.at(82,-25.6),'wall',white],[...F.at(77.4,-25.6),'wall',cream],[...F.at(77.4,-16),'wall',{...cream,h:2.55}],[...F.at(77.4,-3.95)]])
 // between Feldhausen Avenue and Selborne Road. At 83 the wall steps back for the gate and for the garage, with a small gate beside that
 lines_(MAP,[[...CORNER,'panel',creeper],[...P.at(1.2,-11.9),'panel',panels(1.75,0x84786a,{top:.6,wide:.6})],[...P.at(9.7,-9.1),'panel',panels(1.75,0x84786a,{top:.55,wide:.7})],[...HOUSE[0],'wall',blocks],[...HOUSE[1],'wall',blocks],[...HOUSE[2],'gate',slats],[...HOUSE[3],'wall',blocks],[...HOUSE[4],'wall',{...blocks,zap:0}],[...HOUSE[5],'wall',blocks],[...P.at(23.45,-9),'gate',{h:2,type:7,col:0x34383d,post:0x8a8f98}],[...P.at(23.55,-10)]],
  [[...P.at(29.2,-8),'wall',tall],...CREAMY.slice(0,3).map(q=>[...q,'wall',{h:2.2,col:WHITE}]),[...CREAMY[3],'wall',cream],[...CREAMY[4],'wall',cream],[...S.at(12.15,-5.35),'gate',{h:1.85,type:6,col:0x7a4430}],[...S.at(13.45,-5.35),'wall',cream],[...S.at(14.9,-5.35)]],[[...S.at(20.7,-5.35),'wall',white],[...S.at(24.5,-5.35),'wall',cream],[...S.at(24.5,-31)]],
  [[...CORNER,'panel',creeper],[...F.at(20.1,W+.1),'gate',{h:2,type:6,col:0x2f5a45,pier:0x9c5a44,brick:1}],[...F.at(21.05,W+.1),'panel',creeper],[...F.at(25.3,W),'panel',panels(2.1,0x7d7062)],[...F.at(29,W),'gate',{...iron(1.7,0x2f5550),pier:WHITE}],[...F.at(36.4,W-.3),'wall',tall],[...F.at(43.7,W-.3),'gate',{h:2.1,type:21,col:0xa0bac4,pier:WHITE}],[...F.at(44.7,W-.3),'wall',tall],[...F.at(49.3,W-.2),'gate',{h:2.1,type:21,col:0xa0bac4,pier:WHITE}],[...F.at(52.25,W),'wall',tall],[...F.at(54.1,W+.1)]],
  [[...F.at(59.7,W+.2),'wall',lilac],[...F.at(62,W+.3),'gate',{h:1.9,type:6,col:WHITE}],[...F.at(63,W+.3),'wall',lilac],[...F.at(68.6,5.6),'wall',lilac],[...F.at(70.7,5.2),'gate',{h:1.85,type:7,col:0xa6b6c0,post:0x8c90a0}],[...F.at(73.6,5.2),'wall',beige],[...F.at(79.65,5.2),'gate',{h:1.95,type:21,col:0x7d9a96}],[...F.at(81,5.2),'wall',beige],[...F.at(84.2,5.2),'wall',white],[...F.at(84.2,28.8),'wall',white],[...F.at(68.6,30.5),'wall',white],[...F.at(36.8,30.5),'wall',white],[...F.at(35.6,28.75),'wall',white],[...F.at(19,28.75),'wall',white],[...HOUSE[0]]],[[...F.at(68.6,5.6),'wall',white],[...F.at(68.6,30.5)]],
  [[...F.at(36.8,W-.3),'wall',cream],[...F.at(36.8,30.5)]],[[...F.at(54.4,10.3),'wall',cream],[...F.at(54.4,30.5)]],[[...S.at(7.3,-19.6),'wall',cream],[...S.at(24.5,-19.6)]])
 near(P,12,-8.3,4,()=>{for(let i=0;i<9;i++){let d=10+i*.52,o=-9.05+(d-9.7)*.326,[x,z]=P.at(d,o+.12),h=.7+.6*hash(i,4);shape(shrub,new T.Color(i%2?0x93ad5e:0x7f9a52).multiplyScalar(1.4),x,1.8-h*.45,z,.8,h,.4,0,Math.atan2(...P.toWorld(-.31,.95)))}})
 // the corner below Selborne Road: a fence of white boards with small columns along the top, and a wall behind the house
 const boards={h:1.62,col:0xefe9db,post:WHITE,rail:.3,piers:2.4},[A0,A1,A2,A3,A4]=BOARDS
 lines_(MAP,[...[A0,A1,A2,A3].map(q=>[...q,'panel',boards]),[...S.at(23.6,4),'gate',{h:1.9,type:21,col:WHITE,post:WHITE}],[...S.at(27,4),'panel',boards],[...A4,'wall',white],[...S.at(32,26.6),'wall',white],[...A0]])
 for(let [a,b] of [[A0,A1],[A1,A2],[A2,A3],[A3,S.at(23.6,4)],[S.at(27,4),A4]]){let l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/2.5),q=i=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n];for(let i=0;i<n;i++)near(MAP,(q(i)[0]+q(i+1)[0])/2,(q(i)[1]+q(i+1)[1])/2,3,()=>{for(let k=1;k<7;k++)MAP.strip(q(i),q(i+1),k*.24-.009,k*.24+.009,.114,C3(0xbdb6a6),13,{top:false})})} // the joints between its boards
}

// ---------------------------------------------------------------- the homes
// their outlines are those of the roofs on aerial pictures, less the eaves
{ // the mountain side: a tiled roof with a white chimney and a grey garage behind the grey wall, a house under grey tiles, and a white modern one with its garage at Buchan Road
 const w={h:3.1,f:1,roof:'hip'},tiles={...w,h:3.2,col:0x9b9c99,wall:CREAM,pitch:.5}
 build(P,[{...w,r:[-25.8,-10.7,11.3,20.7],col:0x7d6a5c,wall:CREAM,pitch:.55,front:[['o-',-18]]}],null,[[-19.6,14.3,6.6,WHITE,.7,1]])
 build(P,[{r:[-9.5,-1.2,6.7,14.2],h:2.9,f:1,roof:'flat',rim:.1,col:0xd4d4d0,cap:GREY,wall:GREY,win:0,doors:[['o-',-4.75,4.3,2,0xe9e7e0,6,GREY]],skins:[['o-',-9,-8.1,.05,1.85,0x2f3236,7]]},{r:[-8.4,-1.4,14.1,21.8],h:3.5,f:1,roof:'flat',col:0xe8e6df,wall:WHITE,dark:1}])
 build(P,[{...tiles,r:[7,22.1,11.5,19.8]},{...tiles,r:[14.9,21.9,9,16]},{...tiles,r:[11.4,14.2,10.9,13.5],h:2.7,win:0,front:[['o-',12.8]]}],null,[[18.1,14.9,6.6,WHITE,.7,.9]])
 build(P,[{r:[11.5,21.1,22.7,37.3],h:6.4,f:2,roof:'flat',rim:.4,col:0x8c8d8b,cap:WHITE,wall:WHITE,dark:1,win:[3.4,.6,.5,2.5],front:[['d+',27]]},{r:[9,11.6,23.5,37],h:3,f:1,roof:'flat',rim:.3,col:0x8c8d8b,cap:WHITE,wall:WHITE,dark:1,win:[3.4,.6,.5,2.5]},{r:[21,27.4,31.6,37.8],h:2.9,f:1,roof:'flat',rim:.3,col:0x8c8d8b,cap:WHITE,wall:WHITE,win:0,doors:[['d+',34.9,4.8,2.2,WHITE]]}])
}
{ // the corner house of the bend: white below, pale brick above, dark metal roofs, and a white garage at the street
 const roof={roof:'hip',col:0x46505f,tile:21,pitch:.42,dark:1},low={...roof,h:6,f:2,wall:WHITE,win:[3.6,.42,.8,2.3]}
 build(F,[{...low,r:[27.1,35.3,-29.7,-10.9]},{...low,r:[23.7,30,-26.6,-14.9]},{r:[27.3,37.2,-11,-8],h:3.05,f:1,roof:'flat',rim:.3,col:0x4d555c,cap:WHITE,wall:WHITE,dark:1},{r:[30.3,37.2,-8.1,-4.2],h:3.05,f:1,roof:'flat',rim:.3,col:0x4d555c,cap:WHITE,wall:WHITE,win:0,doors:[['o+',33.8,4.6,2.2,0x2a2f35]]}],y=>{
  for(let [d,o,w,l] of [[31.2,-29.74,8.2,.06],[25.4,-26.64,3.4,.06]])for(let x=d-w/2+.7;x<d+w/2;x+=1.4)slab(F,'trim',x,o,y+3.1,2.7,.5,l,0xc3c5c8,20)})
 near(MAP,6804,7099.6,8,()=>{for(let [col,k,up] of [[0xe4e0d5,1.25,.02],[0x2f95c4,1,.032]]){let q=[[6799.6,7096.9],[6804.6,7097.8],[6807.8,7100.7],[6804.6,7103],[6801.4,7101.6]].map(([x,z])=>[6803.6+(x-6803.6)*k,7100+(z-7100)*k]);for(let i=0;i<5;i++)paint(col,up,[6803.6,7100],q[i],q[(i+1)%5])}})
 near(F,24,-4,2,()=>{M.level(F.level(24,-4));M.words('75',wallAt(F,[24,-4.1],[0,1]),0,1.35,.3,.2,'#2b2d30')});near(F,12.2,6.4,2,()=>{M.level(F.level(12.2,6.4));M.words('77',wallAt(F,[12.2,6.36],[0,-1]),0,.95,.46,.34,'#efeee8')});near(F,80.3,5.2,2,()=>{M.level(F.level(80.3,5.2));M.words('8',wallAt(F,[80.3,5.16],[0,-1]),0,1.35,.3,.3,'#efeee8');M.box_('trim',wallAt(F,[79,5.2],[0,-1]),0,-.13,1.2,.42,.62,.03,0x2f4f9c,13)});near(F,44.2,W-.3,2,()=>slab(F,'trim',44.2,W-.3,F.level(44.2,W-.3)+2.14,.32,1.7,.42,WHITE,8))
 // a white house of two floors with a terrace, a parking place under light blue sheets, and the grey cottage at the street
 const pale={roof:'hip',col:0xb9b2a6,wall:WHITE,pitch:.42,f:2,h:5.6,win:[3.2,.5,.8,2.3]},cottage={h:2.7,f:1,roof:'hip',col:0xc9c7c0,wall:0xb3b5b8,pitch:.45}
 build(F,[{...pale,r:[40.8,55.2,-32.4,-21.6],front:[['o+',45]],decks:[['o+',40.9,48.4,2.85,2.2,'bars',WHITE]]},{...pale,r:[50.1,55.7,-37.7,-31]},{...pale,r:[44.7,49.4,-33.9,-29]}],null,[[47.5,-27,8.5,0x4a4b4d,.8,.8]])
 build(F,[{post:1,r:[39.7,49,-17.3,-12.3],h:2.5,col:0x86a9b5}]);build(F,[{...cottage,r:[49.2,55.3,-15.4,-8],front:[['d-',-10.4]]},{...cottage,r:[49.7,54.7,-21.7,-13],roof:'gable',run:'o'}]);build(F,[{h:1.9,f:1,roof:'gable',tile:21,col:0x9a9da0,wall:0xa3a6a8,win:0,over:.08,pitch:.25,r:[51.3,54.1,-6.9,-5]}])
 const tiled={h:3,f:1,roof:'hip',col:0xc07a50,wall:WHITE,pitch:.58}
 build(F,[{...tiled,r:[56.5,75,-22,-14.8],on:[[63.2,70.8,-20.9,-19.4,'solar']]},{...tiled,r:[56.5,62.7,-18,-10.3],on:[[57.4,58.9,-15.4,-12.7,'solar']]},{...tiled,r:[68.6,75,-18,-10.3],front:[['o+',73.2]],on:[[69.3,70.9,-14.9,-13,'solar']]},{post:1,r:[62.8,68.5,-14.9,-9.8],h:2.6,col:0xf0efea}])
 lay(F,3,rect(57.6,65.6,-9.2,-4.6),rect(39.6,47.8,25.2,29.8));lay(F,18,rect(58.2,65,-8.6,-5.2),rect(40.4,47,26,29))
 build(F,[{h:5.6,f:2,roof:'hip',col:0x8a5a4c,wall:0xc3c5c4,pitch:.4,r:[62,80.6,-39.6,-28],win:[3.4,.42,.8,2.3],front:[['o-',71]]},{h:3,f:1,roof:'hip',col:0x8a5a4c,wall:0xc3c5c4,pitch:.4,r:[66.7,71.8,-43.2,-38]},{post:1,r:[70.2,79.8,-28.1,-25.9],h:2.6,col:0xb9bcbd}])
 // number 5, of which the street shows a car port under white sheets behind a green gate
 build(F,[{post:1,r:[78.3,84,-15.5,-4.4],h:2.7,col:0xe6e8e8}]);build(F,[{h:3,f:1,roof:'hip',col:0x8fa0ac,tile:21,wall:CREAM,pitch:.35,over:.3,r:[78.7,83.8,-24,-16.7],front:[['o+',81.2]]}])
}
{ // between Feldhausen Avenue and Selborne Road
 const w={h:3,f:1,roof:'hip',pitch:.52},coal={...w,col:0x44464a,wall:CREAM}
 build(F,[{...w,h:3.2,pitch:.75,r:[17.7,28.8,10.9,23],col:0x8a7465,wall:CREAM,front:[['o-',24]]},{...w,r:[21.5,32.1,22.6,27.5],col:0x93634e,wall:CREAM},{r:[31.7,35.6,10.8,22.9],h:2.9,f:1,roof:'flat',rim:.25,col:0xe9e8e2,wall:CREAM,cap:CREAM,win:0,doors:[['o-',33.6,2.5,2.1,0x8a6a4a]]}])
 build(F,[{...coal,r:[37.3,50.1,10.6,21.6],front:[['o-',43.4]]},{...coal,r:[45.4,50,9.9,16.5],roof:'gable',run:'o'},{...coal,y:3.1,r:[40.8,43.2,12.4,16.6],h:1.3,roof:'gable',run:'o',win:[2.2,.6,.3,1.1]},{...coal,r:[40.2,45.6,19.4,21.9],h:3.9,roof:'flat',rim:.1,rail:'bars',col:0xb9b2a5}])
 build(F,[{...w,r:[56.4,66.5,10.5,23.7],col:0xb4552f,wall:WHITE,front:[['o-',64.5]],on:[[57,58.4,14.6,19.8,'solar']]},{...w,r:[56.6,60,23.6,26],h:2.5,roof:'lean',to:['o-'],pitch:.2,over:.15,col:0xb4552f,wall:WHITE},{...w,r:[62.4,66.4,23.6,27],h:2.5,roof:'lean',to:['o-'],pitch:.2,over:.15,col:0xb4552f,wall:WHITE},{r:[54.1,59.7,W-.05,10.4],h:3.1,f:1,roof:'flat',rim:.3,col:0xa9b8c1,wall:0x8c90a0,cap:WHITE,win:0,doors:[['o-',56.9,5.1,2.3,WHITE]]}])
 // number 8: cream walls under light metal sheets, with two gables towards the street, a verandah between them, a porch and a car port
 const tin={h:3.2,f:1,col:0xb9c0c4,tile:21,wall:CREAM,over:.35},turned={...tin,roof:'gable',run:'o'}
 build(F,[{...tin,r:[69.4,83.2,13,24],roof:'hip',pitch:.4},{...turned,r:[69.4,73.3,10,16],pitch:.6},{...turned,r:[78,83.2,10,17],pitch:.75,barge:0x5f7f86},{...turned,r:[78.9,81.7,8.6,10.1],h:2.5,pitch:.6,win:0,front:[['o-',80.3,0x5f7f86]]},{...tin,post:1,r:[73.3,78,10.2,13.2],h:2.7,roof:'lean',to:['o+'],pitch:.15},{...tin,post:1,r:[70.1,73.6,5.9,10],h:2.6}])
 // number 83: a garage a little way back from the wall, and behind it the house with a bay window upstairs and a porch
 build(S,[{h:2.6,f:1,roof:'hip',col:0x857d73,wall:0x8a8f98,pitch:.45,r:[2.4,7.3,-24.5,-18.6],win:0,doors:[['d-',-21.4,5,2.1,0x3a3d42,7,0x7c7f84]]}])
 build(S,[{...w,r:[8.9,19.6,-31.5,-24.6],h:5.6,f:2,pitch:.42,col:0x857d73,wall:0xd8dadb,dark:1,win:[3.4,.42,.9,2.3],wins:{'d-':0},on:[[10.6,17.6,-30.9,-29.2,'solar'],[12,16.4,-27,-25.6,'solar']]},{r:[8.2,9,-28.4,-25.2],h:5.5,f:2,roof:'flat',rim:0,col:0x857d73,wall:0xd8dadb,dark:1,win:[3.2,.62,.9,2.4]},{...w,r:[7.3,9,-30.9,-28.3],h:2.6,pitch:.45,col:0x857d73,wall:0xd8dadb,win:0,front:[['d-',-29.6,0x8a6a4a]]},{...w,r:[15.1,19.2,-24.7,-20.6],h:2.5,roof:'lean',to:['o-'],pitch:.2,over:.2,col:0x7a6858,wall:WHITE}])
 near(P,22.4,-7,2,()=>{let n=[.153,.988],g=wallAt(P,[22.5,-7.05],n);M.level(P.level(22.5,-7));M.words('83',g,.22,1.72,.62,.36,'#6f8292');for(let [a,y,h,col] of [[-.62,1.36,.56,0x2f4f9c],[-.62,1.92,.12,0x2f6a48]])M.box_('trim',g,a,-.13,y,.5,h,.03,col,13);let k=wallAt(P,[15.8,-7.28],[-.207,.978]);M.level(P.level(15.8,-7.2));M.box_('trim',k,0,-.13,1.28,.4,.44,.04,WHITE,13)})
 // the cream house of two floors at the corner of Selborne Road, with a porch under a slate roof, and its garage at the street
 const house={h:5.9,f:2,roof:'hip',col:SLATE,wall:CREAM,pitch:.42,dark:1}
 build(S,[{...house,r:[9.4,19.8,-18.6,-10.5],win:[3.1,.4,.8,2.3]},{...house,r:[19.6,24.3,-16,-9.6],win:[3.1,.4,.8,2.3]},{...house,r:[10.9,14.6,-10.8,-8.6],h:3,f:1,win:0,front:[['o+',12.8,0x4a2f22]]},{...w,r:[14.9,20.7,-10.7,-5.6],h:2.7,col:SLATE,wall:CREAM,win:0,doors:[['o+',17.7,4.4,2.1,0x5a3526,6,CREAM]]}])
}
{ // the other side of Selborne Road: a white house under steep red tiles, its gables towards Protea Road and away from it, and a roof that leans on the near one
 const w={wall:WHITE,col:0xa8503f,f:2,h:6.9,win:[3,.4,.8,2.2]},RED=0x9c3a30
 build(S,[{...w,r:[18.8,28.2,14.9,22.9],roof:'gable',run:'d',pitch:.87,over:.3,wins:{'o+':0}},{...w,r:[16.8,18.9,13.9,22.9],h:6.1,roof:'lean',to:['d+'],pitch:.72,over:.5,win:0,front:[['o-',17.6]]},{...w,r:[22.8,28.2,22.7,24.3],h:5.2,roof:'lean',to:['o-'],pitch:.5,over:.2}],y=>{M.level(y) // red shutters between its windows, which stand in a row under the eaves
  for(let o of [15.1,17.1,19.1,21.1]){sash(S,[16.8,o+.2],[-1,0],4.35,1.15,1.15,{nx:2,ny:1});slab(S,'trim',16.76,o-.76,y+4.3,1.25,.07,.5,RED,21);sash(S,[16.8,o+.2],[-1,0],.8,1.15,1.35,{nx:3,ny:1})}slab(S,'trim',16.76,22.45,y+4.3,1.25,.07,.5,RED,21)
  sash(S,[17.6,22.9],[0,1],.75,1,1.75,{shut:RED,nx:3,ny:3});for(let d of [20.4,25.4]){sash(S,[d,22.9],[0,1],.75,1.4,1.4,{shut:RED,nx:2,ny:1});sash(S,[d,22.9],[0,1],3.9,1.2,1.25,{shut:RED,nx:2,ny:1})}},[[19.1,18.9,10.9,WHITE,.7,.9],[27.8,18.9,10.9,WHITE,.7,.9]])
}
near(P,27.55,38.5,2,()=>{M.level(P.level(28,39));M.words('78',wallAt(P,[28,39],[1,0]),0,1.45,.42,.32,'#2b2d30')})
// ---------------------------------------------------------------- poles, wires, lamps and cars
// timber poles with wires along Feldhausen Avenue
{const at=[[15.2,-3.45],[45.6,-3.3],[75.5,-3.3],[106,-3.3]].map(([d,o])=>F.at(d,o)),h=9.2,to=F.toWorld(0,1)
 const arm=(x,z,h,n)=>{block(store('trim',x,z),x,z,gnd(x,z)+h-.6,.12,.1,1.7,...n,C3(0x5b4c3d),13);furniture.push([x,z,x,z,.14,false])}
 at.forEach(([x,z],i)=>{near(MAP,x,z,6,()=>{pole(i?0x6a5a49:0x9a9a96,x,h/2-.2,z,i?.24:.18,h+.4,i?.24:.18);arm(x,z,h,to)
  let q=at[i+1];if(q)for(let k of [-.7,-.25,.25,.7]){let a=[x+to[0]*k,z+to[1]*k],b=[q[0]+to[0]*k,q[1]+to[1]*k],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],y0=gnd(x,z)+h-.45,y1=gnd(...q)+h-.45,y=(y0+y1)/2-.5;for(let [p,yp,r,yr] of [[a,y0,m,y],[m,y,b,y1]])beam(0x23282a,p[0],yp-gnd(...p),p[1],r[0],yr-gnd(...r),r[1],.02,airTube)}})})
 near(MAP,...at[0],6,()=>{let [x,z]=at[0],[u,v]=[6768.45,7096.3];beam(0x23282a,x,h-1.2,z,u,0,v,.025,airTube);beam(0x8a7a62,u,0,v,u+(x-u)*.24,2.1,v+(z-v)*.24,.1);furniture.push([u,v,u,v,.1,false])}) // held by a stay, with a timber guard round its foot
 for(let d of [39.3,57.2]){let [x,z]=F.at(d,-3.35);near(MAP,x,z,3,()=>{pole(0x6a5a49,x,2.55,z,.17,5.3,.17);furniture.push([x,z,x,z,.1,false])})}
 // along Protea Road: a slim one by number 83 with white boxes on it, and one of metal below Selborne Road that carries a lamp. At Buchan Road a metal one, with wires to two of the houses
 {let [x,z]=P.at(13.6,-6.9),[u,v]=P.at(13.05,-7);near(MAP,x,z,4,()=>{pole(0x9c917f,x,2.6,z,.15,5.6,.15);furniture.push([x,z,x,z,.1,false]);for(let s of [-1,1])slab(P,'trim',13.6+s*.14,-6.75,P.level(13.6,-6.9)+4.75,.38,.2,.12,0xe9e9e6,13);pole(0x8a7a62,u,1.1,v,.12,2.6,.12);furniture.push([u,v,u,v,.08,false])})}
 {let [x,z]=P.at(73.1,-4.25);near(MAP,x,z,4,()=>{pole(0xa9adad,x,h/2-.2,z,.2,h+.4,.2);arm(x,z,h,P.toWorld(0,1));lampPost(x,z,Math.atan2(...P.toWorld(.25,.97)),6.6,1.9,true)})}
 {let [x,z]=P.at(29.2,16.3);near(MAP,x,z,4,()=>{pole(0xa9adad,x,3.3,z,.13,7,.13);furniture.push([x,z,x,z,.1,false]);for(let [d,o,y] of [[21.1,27,6.2],[21.9,12.4,3.4]]){let [u,v]=P.at(d,o);beam(0x23282a,x,6.6,z,u,gnd(x,z)+y-gnd(u,v),v,.02,airTube)}})}
 {let [x,z]=[6766.2,7055.4];near(MAP,x,z,4,()=>{pole(0x7d7f7c,x,3.6,z,.2,7.6,.2);for(let y of [6.4,7])block(store('trim',x,z),x,z,gnd(x,z)+y,.1,.1,1.2,.6,.8,C3(0x5b4c3d),13);furniture.push([x,z,x,z,.12,false]);lampPost(x,z,Math.atan2(-.35,.94),5.5,1.8,true) // by the hotel's hedge, held by a stay with a guard round its foot
  let [u,v]=[6769.9,7057.7];beam(0x23282a,x,6.2,z,u,0,v,.025,airTube);beam(0x8a7a62,u,0,v,u+(x-u)*.3,1.86,v+(z-v)*.3,.09);furniture.push([u,v,u,v,.1,false])})}
 near(P,-4.5,-10.9,2,()=>{slab(P,'trim',-4.5,-10.9,P.level(-4.5,-10.9)-.1,1.3,.7,.35,0x7d8486,13);solid(P,[-4.8,-10.9],[-4.2,-10.9],.2)}) // what the telephones and the traffic lights need
 near(P,54.8,-5.5,2,()=>{stick(P,54.8,-5.5,1.3,.12,0x8f9ba4);slab(P,'trim',54.8,-5.5,P.level(54.8,-5.5)+1.25,.66,.5,.3,0xe4e4de,13)})
 for(let [K,d,o,n,y,w,h,col] of [[P,22.5,6.7,[0,-1],1,.35,.52,0x6a4a34],[P,27.6,14,[.99,-.15],1.05,.42,.5,0x2f4f9c],[S,12,-5.35,[0,1],1.1,.42,.5,0x2f4f9c]])near(K,d,o,2,()=>{let g=wallAt(K,[d,o],n);M.level(K.level(d,o));M.box_('trim',g,0,-.13,y,w,h,.03,col,13)}) // boards of the firms that guard the homes
}
const LAMPS=[],lamp=(p,to)=>LAMPS.push([...p,Math.atan2(to[0]-p[0],to[1]-p[1])])
for(let [d,o] of [[-12,6.3],[15.2,-6.7],[36.7,-6.2]])lamp(P.at(d,o),P.at(d,0))
for(let [a,b] of [[[6773.2,7088.4],[6770.5,7081.9]],[[6804.7,7079],[6802.5,7085.4]],[beside(19,6.4),beside(19,0)],[beside(21,-7.4),beside(21,0)],[S.at(11.7,-3.8),S.at(11.7,0)],[F.at(44.4,-3.3),F.at(44.4,0)]])lamp(a,b)
for(let d of [62.8,96,124]){let [x,z]=F.at(d,3);CARS.push([x,z,Math.atan2(...F.toWorld(1,0))])}
for(let [d,o] of [[80,-11.6],[82.3,-8.6]])CARS.push([...F.at(d,o),Math.atan2(...F.toWorld(0,1))]);CARS.push([...F.at(33.6,8.4),Math.atan2(...F.toWorld(0,1))])

// ================================================================ into the square
const HOMES=[[P.at(-33,4.2),P.at(33,4.2),P.at(33,41.5),P.at(10.6,41.5),P.at(8,38),P.at(8,25.5),P.at(-33,25.5)],[P.at(2,-5.2),P.at(44,-5.2),S.at(9,-3.6),S.at(24.5,-3.6),S.at(24.5,-31),F.at(68.6,30.6),F.at(68.6,28.9),F.at(84.6,28.9),F.at(84.6,2.6),F.at(12,2.6)],[F.at(12,-2.9),F.at(85.3,-2.9),F.at(85.3,-26),F.at(82,-26),F.at(82,-49),...along(9,21,5.3).reverse()],[...BOARDS,S.at(32.4,4),S.at(32.4,27),P.at(80,-6)]]
const EDGE=[[[6744,7086],[6752,7053],[6768,7058],[6788,7049],[6802,7062],[6802,7082],[6770,7086]]] // only the walls go here
const ours=(x,z)=>HOMES.some(p=>inside(p,x,z)),feld=(x,z)=>F.back(x,z),protea=(x,z,m)=>ROAD.some((q,i)=>{if(!i)return false;let [a,b]=ROAD[i-1],u=q[0]-a,v=q[1]-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);return hypot(a+t*u-x,b+t*v-z)<m})
// how far a point is from a line of kerb, unless it lies past one of its ends
const beyond=(pts,x,z)=>{let best=9,end=false;for(let i=1;i<pts.length;i++){let [a,b]=pts[i-1],u=pts[i][0]-a,v=pts[i][1]-b,t=((x-a)*u+(z-b)*v)/(u*u+v*v),k=clamp(t,0,1),d=hypot(a+k*u-x,b+k*v-z);if(d<best){best=d;end=i===1&&t<0||i===pts.length-1&&t>1}}return end?9:best}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i!==13||j!==14||data.feldhausen)return;data.feldhausen=true
 data.B=data.B.filter(b=>!ours(...middle(b[2])))
 for(let k of ['walls','trees','cars','lamps','things'])if(data[k])data[k]=data[k].filter(([x,z])=>!ours(x,z))
 data.walls=data.walls.filter(([x,z])=>!EDGE.some(p=>inside(p,x,z)))
 data.trees=(data.trees||[]).filter(([x,z])=>{let [d,o]=S.back(x,z);return free(x,z,1)&&!protea(x,z,6)&&!(d>8&&d<62&&o>-8&&o<5.2)}) // on Selborne Road they stand behind the fences
 data.cars=(data.cars||[]).filter(([x,z])=>{let [d,o]=feld(x,z);return !(d>-4&&d<176&&Math.abs(o)<5)&&!protea(x,z,9)})
 data.lamps=(data.lamps||[]).filter(([x,z])=>{let [d,o]=feld(x,z);return !(d>0&&d<100&&Math.abs(o)<9)&&!protea(x,z,11)&&hypot(x-6781.2,z-7065)>3}).concat(LAMPS)
 data.marks=(data.marks||[]).filter(([x,z])=>!protea(x,z,16)&&hypot(x-6769.4,z-7061.5)>2&&hypot(x-6780.8,z-7061.9)>3)
 data.signals=[...(data.signals||[]).filter(([x,z])=>!protea(x,z,16)),[...P.at(57.5,4.55),2.339],[...P.at(54.6,-4.9),-.803]]
 for(let [k,p] of [['Feldhausen Avenue',[6768.5,7089.05]],['Selborne Road',P.at(42.3,-6.2)],['Buchan Road',P.at(37.8,7.5)],['Lothian Road',[6764.4,7065.6]],['Colinton Road',[6783.9,7062.2]]])for(let r of data.signs||[])if(r[3]===k&&hypot(r[0]-p[0],r[1]-p[1])<20){r[0]=p[0];r[1]=p[1]}
 data.signs=(data.signs||[]).filter(r=>r[3]!=='Protea Road'||!protea(r[0],r[1],12))
 let runs=[];for(let c of data.curbs||[]){let cur=[];const put=q=>{if(GONE.some(k=>beyond(k,...q)<5)){if(cur.length>1)runs.push(cur);cur=[]}else cur.push(q)}
  c.forEach((q,n)=>{if(n){let a=c[n-1],m=Math.ceil(hypot(q[0]-a[0],q[1]-a[1])/1.5);if(GONE.some(k=>k.some(e=>hypot(e[0]-a[0],e[1]-a[1])<200)))for(let s=1;s<m;s++)put([a[0]+(q[0]-a[0])*s/m,a[1]+(q[1]-a[1])*s/m])}put(q)});if(cur.length>1)runs.push(cur)}
 data.curbs=[...runs,...KERBS]
 deliver(data,6500,7000)})
}
