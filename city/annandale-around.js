'use strict' // keeps the names of the functions below out of the game's own
// What stands on the four corners of the crossing beside the Engen: the white flats in Orange Street behind their grey wall, the walls
// and railings of the gardens, the green road signs, the date palms and the big trees. The crossing itself is in city/annandale-corner.js,
// the long white wall of the school in city/site-fences.js, the church in city/gardens-church.js. Built like those from the outlines in the
// map, with proportions, colours and what the signs say judged by eye from street and aerial pictures, none of which are in the game.
// Loaded after city/annandale-corner.js.
{
const {spot,hat,up,within,ALONG}=CITY.crossing,{face,opening,flat,around,ledge,level}=CITY.mason,K=CITY.kit([0,0],[1,0],{sparse:1})
const WHITE=0xeceee6,CREAM=0xe0d2b4,STEEL=0x9aa0a2,BLACK=0x25282b

// ---------------------------------------------------------------- the white flats
// Two storeys, and a third that stands back behind a parapet under a wide grey roof. The corner at the crossing, the north end, and the
// two corners away from the big road
const FLATS=[[2696,1844.7],[2683,1821.1],[2678.9,1822.3],[2680.2,1852.7]],[A,B,C,D]=FLATS
const RIDGE=[[2686.6,1841.8],6.84],END=[[2681.7,1824.3],2.69] // both ends of the ridge, each as far from three of the eaves
// one side of the house from p to q: at(metres along it, metres in front of it)
function side(p,q){let l=Math.hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[-u[1],u[0]];if(n[0]*(2685-p[0])+n[1]*(1838-p[1])>0)n=[u[1],-u[0]];return {l,n,at:(t,o=0)=>[p[0]+u[0]*t+n[0]*o,p[1]+u[1]*t+n[1]*o]}}
const EAST=side(A,B),SOUTH=side(A,D),WEST=side(C,D),FORWARD=side(SOUTH.at(10.3,1.6),SOUTH.at(SOUTH.l,1.6)) // the western half of the south side comes forward
const BODY=[A,SOUTH.at(10.3),FORWARD.at(0),FORWARD.at(FORWARD.l),D,C,B],TIP=[[2683.3,1821.6],[2684.2,1821.3],[2681.9,1817.4],[2678.2,1818.4],[2678.9,1822.3]]
const TOP=[[2693.7,1843.9],[2682.3,1823.4],[2679.5,1823.9],[2680.7,1850.7]]
function flats(){
 let g=gnd(...A)+1;level(g)
 const P=(q,y)=>[q[0],g+y,q[1]],walls=(ring,y0,y1)=>around(ring,(x,z,l,nx,nz,p,q)=>face('shell',[P(p,y0),P(q,y0),P(q,y1),P(p,y1)],[nx,0,nz],WHITE,8))
 const pane=(s,t,y,w,h,n=2,m=2)=>opening(...s.at(t),y,w,h,...s.n,0xf5f5f0,{round:false,rim:.06,nxw:n,nyw:m,bar:0xf0f0ec})
 const slab=(s,t,o,y,w,h,d,colour,type=8)=>{let [x,z]=s.at(t,o);block(store('trim',x,z),x,z,g+y,h,w,d,...s.n,C3(colour),type,.3)}
 const rail=(p,q,y,h)=>{let l=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(p[0]+q[0])/2,z=(p[1]+q[1])/2;panel(store('rail',x,z),x,z,g+y,g+y+h,l,(q[1]-p[1])/l,(p[0]-q[0])/l,C3(0x34393b),NOWIN,[17,.3,0,0],h)}
 // the two storeys and the terrace on them, with a thin moulding at each floor
 walls(BODY,-2.4,6.8);flat(BODY,5.9,0xbdbcb6);around(BODY,(x,z,l,nx,nz)=>{for(let y of [2.75,5.7])ledge(x,z,l,nx,nz,y,.09,.05,0xf6f6f1)});walls(TIP,-2.4,3.2);flat(TIP,3.1,0xb9b4a8)
 for(let [y,h] of [[.9,1.25],[3.9,1.15]]){
  for(let [t,w,n] of [[1.65,2.3,3],[9.2,.95,1],[10.7,.9,1],[17.3,2,2],[20.1,.9,1],[21.6,.9,1],[24.7,2.1,2]])pane(EAST,t,y,w,h,n)
  for(let t of [5.8,13.5])pane(EAST,t,y-.85,2.7,h+.85,4,3)
  for(let [s,t,w] of [[SOUTH,6.9,.9],[SOUTH,8.8,1.1],[FORWARD,2.6,1],[FORWARD,4.9,1.1]])pane(s,t,y,w,h,1)
  for(let t of [5,11,17,24])pane(WEST,t,y,1.4,h)}
 // balconies on the first floor: a white slab with a low front, and a dark railing on it
 for(let [t0,t1] of [[4.2,8.3],[11.9,16.4],[23.3,27]]){let m=(t0+t1)/2,w=t1-t0
  slab(EAST,m,.55,2.75,w,.16,1.1,WHITE,13);slab(EAST,m,1.06,2.9,w,.42,.08,WHITE);for(let t of [t0+.04,t1-.04])slab(EAST,t,.55,2.9,.08,.42,1.1,WHITE)
  let p=EAST.at(t0+.04,1.06),q=EAST.at(t1-.04,1.06);rail(p,q,3.32,.5);rail(EAST.at(t0+.04),p,3.32,.5);rail(q,EAST.at(t1-.04),3.32,.5)}
 // the storey that stands back, under wide white eaves and a roof of ribbed metal
 walls(TOP,5.9,8.3);{let e=side(TOP[0],TOP[1]),s=side(TOP[0],TOP[3]);for(let [t,w,n] of [[1.6,1.8,2],[5.4,2,2],[9.6,2,2],[15.2,2.1,2],[19.6,1.6,2]])pane(e,t,6.95,w,1.1,n);for(let [t,w,n] of [[2.2,.9,1],[4.9,2.5,3],[9.6,1.4,2]])pane(s,t,6.95,w,1.1,n)}
 face('shell',FLATS.map(q=>P(q,8.25)),[0,-1,0],0xf3f3ee);around(FLATS,(x,z,l,nx,nz,p,q)=>face('trim',[P(p,8.25),P(q,8.25),P(q,8.47),P(p,8.47)],[nx,0,nz],0xf6f6f2,13))
 {let [r,s]=[RIDGE,END].map(([q,far])=>P(q,8.45+.57*far)),e=FLATS.map(q=>P(q,8.45));for(let [p,out] of [[[e[0],e[1],s,r],[.8,1,-.4]],[[e[1],e[2],s],[-.2,1,-1]],[[e[2],e[3],r,s],[-1,1,0]],[[e[3],e[0],r],[.4,1,.9]]])face('shell',p,out,0x636a6e,21)}
 // the shed between the house and the wall in Upper Orange Street
 face('shell',[[2690,1852.6,2.5],[2679,1858.2,2.6],[2678,1855.8,3.6],[2681.4,1853.6,3.9]].map(([x,z,y])=>[x,gnd(x,z)+y,z]),[.3,1,.6],0xd9dcdb,21)}

// ---------------------------------------------------------------- walls and railings
const GREY=0xb2aaa9,along=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]
// a line for the kit: places, each with the kind of the piece that begins there
const CLIPPED={h:1.9,t:.9},MESH={h:1.8},PALINGS={h:1.85,col:0x2c4638,piers:2.8},SAGE={h:2.1,col:0x64805f,piers:3},ON_BRICK={h:1.9,foot:.6,wall:0x8a5a48,brick:1,col:0x64805f,piers:4}
const LINES=[
 // the grey wall round the flats: higher and higher along Upper Orange Street, with white railings on it along the big road, and the
 // fence towards the bowling greens behind the house
 [[...spot(-46,-20.5),'bars',{h:2.3,foot:1.75,wall:GREY,col:0xc9cbc9,piers:6}],[...spot(-13.8,-20.5),'gate',{type:21,col:0x8f8d90,h:2,pier:GREY}],[...spot(-12.7,-20.5),'wall',{h:2.1,col:GREY,cap:GREY}],[2700.8,1845.6,'wall',{h:2.1,col:GREY,cap:GREY}],[2692.8,1850.1,'wall',{h:2.1,col:GREY,cap:GREY}],
  [2689.6,1853.3,'wall',{h:2.7,col:GREY,cap:GREY}],[2686.4,1854.9,'wall',{h:3.3,col:GREY,cap:GREY}],[2683.2,1856.6,'wall',{h:4,col:GREY,cap:GREY}],[2677.3,1859.6,'mesh',MESH],[2676.6,1853,'mesh',MESH],[2676.6,1828,'mesh',MESH],[2676.4,1814.6,'mesh',MESH],spot(-46,-20.5)],
 // Hazlemere, the flats next to the station: a low cream wall that steps down the hill, with pale steel railings on it and two gates
 [[2754.4,1836.3,'bars',{h:2.3,foot:.85,wall:CREAM,col:0xd9d6cd,piers:0}],[...hat(24.5,13),'gate',{type:17,col:0xd9d6cd,h:2.2,pier:CREAM}],[...hat(28,12.9),'gate',{type:17,col:0xd9d6cd,h:2.2,pier:CREAM}],[...hat(29.4,12.8),'bars',{h:2.2,foot:.8,wall:CREAM,col:0xd9d6cd,piers:0}],[...hat(41,12.3),'bars',{h:2.2,foot:.8,wall:CREAM,col:0xd9d6cd,piers:0}],[...hat(53.5,11.7),'gate',{type:17,col:0xd9d6cd,h:2.1,pier:CREAM}],[...hat(56.5,11.5),'bars',{h:2,foot:.7,wall:CREAM,col:0xd9d6cd,piers:0}],hat(60.9,10.6)],
 // Across from the church: the clipped hedge of the bowling club, with a gate to its car park, and wire mesh round the greens behind it
 [[2657.4,1874.1,'mesh',MESH],[2662.6,1877.4,'gate',{type:22,col:BLACK,h:1.8}],[2666.3,1879.7,'hedge',CLIPPED],[2666.3,1890,'hedge',CLIPPED],[2665.9,1894.7,'hedge',CLIPPED],[2664.3,1898.3,'hedge',CLIPPED],[2664,1903.6,'hedge',CLIPPED],[2663.3,1907,'hedge',CLIPPED],[2662.9,1910.7,'hedge',CLIPPED],[2663,1913.7,'mesh',{...MESH,col:BLACK}],[2656.8,1917.3]],
 [[2641.3,1865.5,'mesh',MESH],[2623.2,1859.3,'mesh',MESH],[2609.6,1894.8,'mesh',MESH],[2612,1914.6]],
 // the dirt track beside it leads through a gate to the slope below the reservoir, which has a green palisade all the way round, from house to house
 [[2549.8,1921.5,'bars',PALINGS],[2556.5,1917.8,'bars',PALINGS],[2597,1942,'bars',PALINGS],[2601.2,1940,'bars',PALINGS],[2612,1914.6,'bars',PALINGS],[2641,1911.3,'bars',PALINGS],[2656.8,1917.3,'gate',{type:17,col:PALINGS.col,post:PALINGS.col,h:1.8}],[2657,1922.3,'bars',PALINGS],[2664.4,1923.7,'bars',PALINGS],[2665.3,1927.2,'bars',PALINGS],[2666.1,1950.8,'bars',PALINGS],[2666.8,1963.9,'bars',PALINGS],[2667.4,1988.6,'bars',PALINGS],
  [2619,1984.3,'bars',PALINGS],[2574,1980.4,'bars',PALINGS],[2530,1977,'bars',PALINGS],[2513.2,1965.8]],[[2521.4,1932.5,'bars',PALINGS],[2529.9,1924.8]],[[2532,1920.8,'bars',PALINGS],[2534.6,1921]],
 // creepers over the wall beside the church, and the green bars before the flats next door, on brick further up
 [[2680,1922.9,'hedge',{h:2.3,t:.8}],[2679.95,1926.5,'hedge',{h:2.3,t:.8}],[2680.1,1930.4]],
 [[2679.7,1930.8,'bars',SAGE],[2680,1936.4,'gate',{type:17,col:SAGE.col,post:SAGE.col,h:2}],[2680.2,1941.6,'bars',SAGE],[2680.6,1946.5,'bars',ON_BRICK],[2681.8,1970,'bars',ON_BRICK],[2685.3,1971.8]],
 // the yard for the bins behind the station's street wall
 [[2757.6,1840.2,'wall',{h:2,col:0xf0efea}],[2751.5,1846.7,'gate',{type:17,col:BLACK,h:1.9,pier:0xf0efea}],[2748.7,1844.1,'bars',{h:2.5,foot:1.95,wall:0xf0efea,col:BLACK,piers:0}],[2755,1837.4]]]
// The school fence of city/site-fences.js, set back from the kerbs of the crossing: its lines and its gates in the place of those worked out from the map
;(CITY.siteEdits??={})['Cape Town High School']=site=>{
 site[2]=[[[2796.8,1586],[2775.2,1566.6],[2751.6,1548],[2640.7,1677.7],[2693.5,1774.1],[2722,1820.9],[2728.7,1822.1],[2731.5,1819.9],[2751.5,1801.5],[2763.8,1789.7]],[[2766.7,1786.6],[2774.4,1779.1]],[[2776.7,1776.5],[2780.8,1776.6],[2781.9,1775.7],[2785.6,1772.1]],[[2794.2,1760.3],[2873.1,1656.8],[2804.2,1592.8]]]
 site[3]=[[2763.8,1789.7,2766.7,1786.6,-.7,-.72],[2774.4,1779.1,2776.7,1776.5,-.7,-.72]]}
// brick on top of Hazlemere's wall, in short pieces that follow the ground
function coping(p,q,y){let n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/2.5);for(let i=0;i<n;i++)K.strip(along(p,q,i/n),along(p,q,(i+1)/n),y,y+.09,.32,C3(0x9a6a48),20)}

// ---------------------------------------------------------------- the green signs
// One sheet for all of them, a pixel for a centimetre: left, top, width, height, and what is on it. Below that where each stands: the
// middle of its foot, the way it faces, how high its lower edge is, and its posts, metres to the right of the middle as one reads it
const GREEN='#126a48',BLUE='#1c4aa6',BROWN='#6b2f22',INK='#f3f4ee',NUMBER='#f2b632'
const SHEET=[1024,256],SIGNS={
 school:{at:[0,0,350,240],x:2727.1,z:1823.2,to:[-.34,.94],y:2.2,posts:[-1.2,0,1.2],draw(s){s.plate('ANNANDALE STREET');s.field(24,154);s.field(154,240)
  s.text('Muizenberg',108,56,30);s.text('M3',56,98,28,NUMBER);s.box(BLUE,94,70,188,76);s.text('(N2)',102,96,24,NUMBER);s.road(160,88);s.plane(190,88);s.text('Somerset West',106,132,28);s.arrow(312,92,1)
  s.arrow(32,196,-1);s.text('M3',54,206,28,NUMBER);s.text('(M62)',98,184,24,NUMBER);s.text('Camps Bay',166,184,27);s.box(BROWN,94,194,188,40);s.mountain(112,216);s.text('Table Mountain',134,223,21)}},
 hatfield:{at:[352,0,330,236],x:2740.7,z:1847.2,to:[.588,-.809],y:2.3,posts:[-1.3,0,1.3],draw(s){s.plate('ANNANDALE STREET');s.field(24,140);s.field(140,236)
  s.text('M3',46,74,28,NUMBER);s.text('(M62)',90,74,24,NUMBER);s.text('Camps Bay',156,74,27);s.box(BROWN,86,90,180,40);s.mountain(104,112);s.text('Table Mountain',124,119,21);s.arrow(296,82,1)
  s.arrow(30,190,-1);s.text('M3',50,200,28,NUMBER);s.box(BLUE,90,152,186,76);s.text('(N2)',98,178,24,NUMBER);s.road(156,170);s.plane(186,170);s.text('Somerset West',102,214,28)}},
 station:{at:[684,0,300,128],x:2739.45,z:1851.7,to:[-.62,-.784],y:2,posts:[-.75,1.05],draw(s){s.plate('HATFIELD STREET');s.field(24,78);s.field(78,128)
  s.text('M96',46,62,28,NUMBER);s.text('Oranjezicht',104,62,28);s.arrow(268,51,1);s.arrow(32,103,-1);s.ring(70,103);s.text('Cape Town',92,113,28)}},
 flats:{at:[684,132,206,112],x:2699.4,z:1849.4,to:[.62,.785],y:2.3,posts:[-.7,.7],draw(s){s.plate('HATFIELD STREET',20,15);s.field(20,66);s.field(66,112)
  s.ring(56,43);s.text('Cape Town',72,51,21);s.arrow(188,43,1,.8);s.arrow(20,89,-1,.8);s.text('M96',38,97,21,NUMBER);s.text('Oranjezicht',82,97,21)}}}
let lettering=null // drawn once, and shared by every time the signs are built
function sheet(){
 if(lettering)return lettering
 let c=document.createElement('canvas');[c.width,c.height]=SHEET;let g=c.getContext('2d');g.textBaseline='alphabetic'
 for(let {at:[X,Y,W,H],draw} of Object.values(SIGNS)){
  g.save();g.translate(X,Y);g.beginPath();g.rect(0,0,W,H);g.clip()
  let shape_=(x,y,k,p,ink=INK)=>{g.fillStyle=ink;g.beginPath();for(let [a,b] of p)g.lineTo(x+a*k,y+b*k);g.fill()}
  draw({box(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)},text(s,x,y,size,ink=INK){g.save();g.translate(x,y);g.scale(.86,1);g.fillStyle=ink;g.font=`600 ${size}px "DIN Alternate",Arial,sans-serif`;g.textAlign='left';g.fillText(s,0,0);g.restore()},
   plate(s,h=24,size=19){g.fillStyle='#c9ccd0';g.fillRect(0,0,W,h);g.fillStyle='#1d2126';g.font=`600 ${size}px Arial,sans-serif`;g.textAlign='center';g.fillText(s,W/2,h-5)},
   field(y0,y1){g.fillStyle=INK;g.fillRect(0,y0,W,y1-y0);g.fillStyle=GREEN;g.fillRect(3,y0+2,W-6,y1-y0-4)},
   arrow:(x,y,to,k=1)=>shape_(x,y,17*k,[[-1,-.24],[.2,-.24],[-.2,-.8],[.2,-.8],[1,0],[.2,.8],[-.2,.8],[.2,.24],[-1,.24]].map(([a,b])=>[a*to,b])),
   road:(x,y)=>{shape_(x,y,12,[[-.45,-1],[-.15,-1],[-.55,1],[-.95,1]]);shape_(x,y,12,[[.15,-1],[.45,-1],[.95,1],[.55,1]]);shape_(x,y,12,[[-1,-.35],[1,-.35],[1,-.1],[-1,-.1]])},
   plane:(x,y)=>shape_(x,y,13,[[1,0],[.7,-.15],[.25,-.15],[-.2,-.95],[-.45,-.95],[-.2,-.15],[-.65,-.15],[-.85,-.45],[-1,-.45],[-.9,0],[-1,.45],[-.85,.45],[-.65,.15],[-.2,.15],[-.45,.95],[-.2,.95],[.25,.15],[.7,.15]]),
   mountain:(x,y)=>{shape_(x,y,13,[[-1.1,.8],[-.75,0],[.75,0],[1.1,.8]]);shape_(x,y,13,[[-.3,-.9],[.3,-.9],[.3,-.35],[-.3,-.35]])},
   ring(x,y){g.strokeStyle=INK;g.lineWidth=3;g.beginPath();g.arc(x,y,10,0,7);g.stroke();g.fillStyle=INK;g.beginPath();g.arc(x,y,5,0,7);g.fill()}})
  g.restore()}
 let map=CITY.drawnOnce(new T.CanvasTexture(CITY.lean(c)));map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return lettering=new T.MeshStandardMaterial({map,roughness:.5,envMapIntensity:.5})}
function signs(){
 let p=[],n=[],u=[]
 for(let {at:[X,Y,W,H],x,z,to:[nx,nz],y,posts} of Object.values(SIGNS)){
  let g=gnd(x,z),w=W/100,h=H/100,rx=nz,rz=-nx // to the right of whoever reads it
  for(let t of posts)pole(STEEL,x+rx*t-nx*.11,(y+h-.1)/2,z+rz*t-nz*.11,.13,y+h-.1,.13)
  block(store('trim',x,z),x-nx*.03,z-nz*.03,g+y,h,w,.05,nx,nz,C3(0x8d9497),21,.3)
  for(let [a,b] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){p.push(x+rx*a*w/2+nx*.012,g+y+b*h,z+rz*a*w/2+nz*.012);n.push(nx,0,nz);u.push((X+(a+1)/2*W)/SHEET[0],1-(Y+(1-b)*H)/SHEET[1])}}
 let g=new T.BufferGeometry();for(let [k,v,s] of [['position',p,3],['normal',n,3],['uv',u,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,s))
 let o=new T.Mesh(g,sheet());o.receiveShadow=true;o.userData.still=true;o.userData.solid=false;plaques.add(o)}

// ---------------------------------------------------------------- small things on the pavements, and what grows there
const HALLWARD=Math.atan2(.481,.877)
function things(){
 const chest=(c,[x,z],w,h,d,r=ALONG)=>{box(c,x,h/2,z,w,h,d,0,r);furniture.push([x,z,x,z,Math.max(w,d)/2,false])}
 for(let p of [[2722.6,1821.9],[2724.4,1822.6],[2725.4,1823.1]])chest(0x7d8487,p,.55,1,.4,ALONG+PI/2) // telephone cabinets before the school wall
 chest(0x2f7d4a,hat(8.5,-9.3),.5,1,.5);chest(0x76838f,[2740.9,1849.5],.5,.9,.45);chest(0x858b8d,[2699.2,1848.1],.7,1.2,.45);chest(0x7b8f9c,[2698.3,1848.7],.4,.7,.35)
 // beside the wall of the church hall: two boxes of the telephone company, one of stone, and a thin pole
 chest(0xe9e8e2,[2715.3,1875],.52,1.37,.45,HALLWARD);chest(0x8494a3,[2716,1875.3],.55,.6,.4,HALLWARD);chest(0xa7a49a,[2713.3,1875.9],1,.62,.5,HALLWARD);pole(0xa9adac,2715,2.85,1874.5,.09,5.7,.09)
 // clipped bushes on short stems in the bed of the station
 for(let [x,z] of [[2746.9,1857.4],[2747.5,1860.1],[2749.5,1860.1],[2749.8,1866.3],[2752.3,1869]]){pole(0x6d5a48,x,.3,z,.16,.6,.16);shape(shrub,new T.Color(0x9bb36a).multiplyScalar(1.2),x,1.05,z,1.7,1.15,1.7,0,x)}}
// a Norfolk pine: one straight stem with branches in flat rounds that get smaller towards its tip
function norfolk(x,z,h){pole(0x6b5a4a,x,h*.48,z,.3,h*.96,.3);for(let i=0;i<10;i++){let k=i/9,w=h*(.56-.47*k);shape(shrub,new T.Color(0x4f6b48).multiplyScalar(1+.25*hash(i,x)),x,h*(.17+.77*k),z,w,.8-.35*k,w,0,i*1.3)}shape(shrub,new T.Color(0x5f7d55),x,h*.97,z,.5,1.4,.5)}
// What grows on the four corners: [place, kind, height, width], kinds as in city/trees.js
const PALM=1
const trees=({SHEOAK,FIG,LEAFY,LIMBS,PINE}=CITY.kinds)=>[
 // the corner of the station, and the planes in the garden of Hazlemere behind its fence
 [2748.8,1848.4,SHEOAK,21,8.5],[2751.4,1845.3,SHEOAK,22,9],[...hat(15.5,15),LIMBS,9.5,7.5],[...hat(23.4,15.6),SHEOAK,13.5,11],
 ...[33.5,41.5,49.5].map((h,i)=>[...hat(h,14.5-i*.2),LIMBS,11.5-i*.5,9.5]),[...hat(59.6,12.9),FIG,8.5,7],
 // behind the long white wall of the school
 [2734.2,1808.4,FIG,6,7],[2739.5,1806.8,FIG,6,7],[2745.1,1803.6,FIG,6.5,7],[2751.6,1797.9,FIG,8,8.5],[...hat(51,-14),FIG,8,8.5],[...hat(61,-14.5),LEAFY,12,9],[2743,1788,FIG,8.5,9],[2749,1793,FIG,9,10],[2730,1779,LEAFY,7.5,7.5],[2752.5,1786,LEAFY,10,9],
 ...[-72,-60,-52].map((s,i)=>[...spot(s,9.2),SHEOAK,14.5-i,8]),...[-44,-38.5,-33].map((s,i)=>[...spot(s,9.2),FIG,7.2-i*.3,6]), // before it, in the bricks of Orange Street
 // the garden of the white flats, and the park behind them down to the bowling greens
 [2696.6,1841.4,SHEOAK,12,7.5],[2673,1802.5,PALM,7],
 [2667.5,1792,LEAFY,9.2,8],[2665.5,1811.5,LEAFY,9.6,9],[2667.5,1821.5,FIG,7.5,8],[2666.5,1832,LEAFY,9.8,9],[2667.5,1842.5,LEAFY,9.2,8.5],[2666,1852.5,FIG,7,8.5],
 [2658,1786,LEAFY,10,9],[2656.5,1800,LEAFY,10,9],[2655.5,1811,FIG,8,9],[2657,1823,LEAFY,10,9.5],[2651.5,1832,FIG,8,9],[2655,1842.5,LEAFY,9.5,9],[2654,1853,FIG,7,8],[2646.5,1803,FIG,9,9],[2646.5,1820,LEAFY,10,9],
 // along Upper Orange Street across from the church: the huge fig at the way in to the bowling club, what looks over its hedge, and beyond the
 // dirt track an old oak at the kerb and the umbrella pines on the slope below the reservoir
 [2677.8,1867.6,FIG,8.5,9],[2668.5,1866,FIG,9.5,9],[2671.3,1874,FIG,12.5,14],[2671.3,1884.2,LEAFY,5,4],[2657.5,1887,FIG,9,9.5],[2653.5,1896,LEAFY,8.5,8],[2650,1902.5,PALM,7.5],[2646,1909,FIG,5,6],
 [2667.6,1927.5,LEAFY,10,11],[2665.4,1951.7,PALM,7.5],[2663.8,1953.4,PALM,8.5],[2650.2,1926,PINE,14,13],[2660.7,1935.9,PINE,9,8],[2654.5,1940.8,PINE,11,9],[2655.6,1945.5,PINE,12,9],[2660,1955,PINE,13,9],[2659.3,1968.4,PINE,12,10],[2661.8,1979,PINE,15,14],[2646.3,1974.6,PINE,13,11],[2643,1938,PINE,10,9],
 [2687.3,1860.6,LEAFY,3.8,4.6],[2682.6,1865,FIG,4.4,4],
 // the big plane before the church hall, the date palms in the bricks beside it, and what grows behind the church
 [2708.6,1872.7,LIMBS,14,14.5],[2700.1,1880.5,PALM,5.2],[2690.5,1895.8,PALM,5.6],[2681.4,1922.4,PALM,15],[2683.4,1927.6,FIG,12,9.5],[2694.5,1928.5,FIG,7.5,8],[2717.8,1922.6,LEAFY,7.4,7.5],[2726.3,1917.6,LEAFY,6.8,6.5],[2721.8,1890.2,LEAFY,4.6,4.4]]
// where the map has trees too, but as rules guess them
const GROVES=[[[2645,1778],[2672,1778],[2681,1800],[2676,1815],[2676.5,1856],[2693,1856],[2672,1893],[2668.6,1950],[2669.5,1986],[2640,1986],[2645,1950]],[[2726,1770],[2764,1770],[2776,1783],[2740,1812],[2729,1812]],
 [[2678,1914],[2700,1924],[2704,1932],[2690,1940],[2676,1938]],[[2703,1922],[2731,1909],[2734,1916],[2706,1931]]]
// ---------------------------------------------------------------- the front of Hazlemere
// brown brick before the balconies, and here and there a dark red pillar from the ground to the roof
function balconies(e,{y0,fh,top}){
 if(e.joined||!e.front||e.l<9)return
 let {x,z,l,nx,nz}=e,s=store('trim',x,z),n=Math.round(l/4.6),w=l/n,put=(a,o,y,h,wide,deep,c,type)=>block(s,x+a*nz+nx*o,z-a*nx+nz*o,y,h,wide,deep,nx,nz,C3(c),type,.3)
 for(let i=0;i<n;i++){let a=(i+.5)*w-l/2
  if(i%3===2){put(a,.14,y0-.6,top-y0+.9,1.3,.28,0x84332b,8);continue}
  for(let y=y0+fh;y<top-1;y+=fh){put(a,.6,y-.2,.2,w*.9,1.2,0xeee6d6,13);put(a,1.13,y,.95,w*.9,.14,0x9c7048,20);for(let k of [-1,1])put(a+k*(w*.45-.06),.55,y,.95,.12,1.02,0x9c7048,20)}}}

// ---------------------------------------------------------------- into the tables
CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||i!==5||j!==3||data.around)return;data.around=true
 const at=(x,z)=>data.B.find(b=>b[5]!=='roof'&&within(x,z,b[2]))
 let b=at(2684,1840);if(b){b[0]=3;b[2]=FLATS;delete b.front;delete b.roof;b.route=true;b.draw=flats}
 let hazel=at(2768,1828);if(hazel)Object.assign(hazel,{front:{look:'flats',brick:false,floors:3,high:2.9,trim:0xeee6d6,wall:0xc9b392,dark:0,kind:1,bay:4.6,frac:.5,sill:.1,head:2.2,rails:false,pipes:true,foot:[hat(30,17)],porch:balconies},wall:0xc9b392})
 for(let [x,z] of [[2716,1771],[2745,1718],[2735,1692]]){let b=at(x,z);if(b)Object.assign(b,{roof:b[1]<1000?0x6b3a34:undefined,wall:0xefeee9})} // the school: white walls and dark brown roofs
 {let b=at(2702,1937)??at(2690,1950);if(b)Object.assign(b,{wall:0xefede6,front:{look:'flats',floors:3,brick:false,flat:true,rails:false,trim:0x8a5f4c}})} // the flats above the church, on their garages
 {let b=at(2785,1762);if(b)Object.assign(b,{wall:0xf1f0ea,front:{look:'flats',floors:2,brick:false,flat:true,rails:false}})}
 // the garden walls by rule go where these stand
 let kept=[[hat(0,5),hat(64,5),hat(64,17),hat(0,17)],[hat(0,-5),hat(80,-5),hat(80,-14),hat(0,-14)],[up(0,-2),up(28,-2),up(60,-3),up(60,-14),up(0,-14)],[up(0,5),up(40,5),up(40,22),up(0,22)],[spot(-60,-17),spot(0,-17),spot(0,-24),spot(-60,-24)],[spot(-110,5),spot(-10,5),spot(-10,14),spot(-110,14)],[[2677,1931],[2683.6,1931],[2684.4,1972],[2678.6,1972]]]
 for(let k of ['walls','trees'])if(data[k])data[k]=data[k].filter(q=>![...kept,...k==='trees'?GROVES:[]].some(p=>within(q[0],q[1],p)))
 data.trees.push(...trees())
 let local=data.local??=[];for(let l of LINES)for(let [p,r,fn] of K.parts(l))local.push([p[0],p[1],r,fn])
 for(let [a,b,y] of [[[2754.4,1836.3],hat(24.5,13),.85],[hat(29.4,12.8),hat(41,12.3),.8],[hat(41,12.3),hat(53.5,11.7),.8],[hat(56.5,11.5),hat(60.9,10.6),.7]])local.push([...along(a,b,.5),12,()=>coping(a,b,y)])
 local.push([2727,1836,30,signs],[2726,1850,34,things],[2736.8,1783.6,5,()=>norfolk(2736.8,1783.6,13.6)])})
// the white tower of flats over the shopping centre, which stands behind the station as one looks up the road from the crossing
CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||i!==6||j!==4||data.tower)return;data.tower=true
 let [x,z,u,v]=[3007,2042,.993,.118],ring=[[-11.5,-11],[11.5,-11],[11.5,11],[-11.5,11]].map(([a,b])=>[x+a*u-b*v,z+a*v+b*u])
 data.B.push(Object.assign([21,506,ring,'',999,'apartments'],{wall:0xf0efea,front:{look:'tower',floors:21,high:3,brick:false,flat:true,trim:0xf4f3ee}}))})
}
