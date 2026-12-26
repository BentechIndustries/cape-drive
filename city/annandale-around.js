'use strict' // keeps the names of the functions below out of the game's own
// What stands on the four corners of the crossing beside the Engen: the white flats in Orange Street behind their grey wall, the walls
// and railings of the gardens, the green road signs, the date palms and the big trees. The crossing itself is in city/annandale-corner.js,
// the long white wall of the school in city/site-fences.js, the church in city/annandale.js. Built like those from the outlines in the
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
 {let [r,s]=[RIDGE,END].map(([q,far])=>P(q,8.45+.57*far)),e=FLATS.map(q=>P(q,8.45));for(let [p,out] of [[[e[0],e[1],s,r],[.8,1,-.4]],[[e[1],e[2],s],[-.2,1,-1]],[[e[2],e[3],r,s],[-1,1,0]],[[e[3],e[0],r],[.4,1,.9]]])face('shell',p,out,0xb7bcbf,21)}
 // the shed between the house and the wall in Upper Orange Street
 face('shell',[[2690,1852.6,2.5],[2679,1858.2,2.6],[2678,1855.8,3.6],[2681.4,1853.6,3.9]].map(([x,z,y])=>[x,gnd(x,z)+y,z]),[.3,1,.6],0xd9dcdb,21)}

// ---------------------------------------------------------------- walls and railings
const GREY=0xb2aaa9,along=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k]
// a line for the kit: places, each with the kind of the piece that begins there
const LINES=[
 // the grey wall round the flats: higher and higher along Upper Orange Street, with white railings on it along the big road, and the
 // fence towards the bowling greens behind the house
 [[...spot(-46,-20.5),'bars',{h:2.3,foot:1.75,wall:GREY,col:0xc9cbc9,piers:6}],[...spot(-13.8,-20.5),'gate',{type:21,col:0x8f8d90,h:2,pier:GREY}],[...spot(-12.7,-20.5),'wall',{h:2.1,col:GREY,cap:GREY}],[2700.8,1845.6,'wall',{h:2.1,col:GREY,cap:GREY}],[2692.8,1850.1,'wall',{h:2.1,col:GREY,cap:GREY}],
  [2689.6,1853.3,'wall',{h:2.7,col:GREY,cap:GREY}],[2686.4,1854.9,'wall',{h:3.3,col:GREY,cap:GREY}],[2683.2,1856.6,'wall',{h:4,col:GREY,cap:GREY}],[2677.1,1859.7,'mesh',{h:1.8}],[2674.6,1853,'mesh',{h:1.8}],[2673.6,1822,'mesh',{h:1.8}],[2676.4,1814.6,'mesh',{h:1.8}],spot(-46,-20.5)],
 // Hazlemere, the flats next to the station: a low cream wall that steps down the hill, with pale steel railings on it and two gates
 [[2754.4,1836.3,'bars',{h:2.3,foot:.85,wall:CREAM,col:0xd9d6cd,piers:0}],[...hat(24.5,13),'gate',{type:17,col:0xd9d6cd,h:2.2,pier:CREAM}],[...hat(28,12.9),'gate',{type:17,col:0xd9d6cd,h:2.2,pier:CREAM}],[...hat(29.4,12.8),'bars',{h:2.2,foot:.8,wall:CREAM,col:0xd9d6cd,piers:0}],[...hat(41,12.3),'bars',{h:2.2,foot:.8,wall:CREAM,col:0xd9d6cd,piers:0}],[...hat(53.5,11.7),'gate',{type:17,col:0xd9d6cd,h:2.1,pier:CREAM}],[...hat(56.5,11.5),'bars',{h:2,foot:.7,wall:CREAM,col:0xd9d6cd,piers:0}],hat(60.9,10.6)],
 // the yard for the bins behind the station's street wall
 [[2757.6,1840.2,'wall',{h:2,col:0xf0efea}],[2751.5,1846.7,'gate',{type:17,col:BLACK,h:1.9,pier:0xf0efea}],[2748.7,1844.1,'bars',{h:2.5,foot:1.95,wall:0xf0efea,col:BLACK,piers:0}],[2755,1837.4]]]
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
  draw({box(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)},text(s,x,y,size,ink=INK){g.fillStyle=ink;g.font=`600 ${size}px "DIN Alternate",Arial,sans-serif`;g.textAlign='left';g.fillText(s,x,y)},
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
function things(){
 const chest=(c,[x,z],w,h,d,r=ALONG)=>{box(c,x,h/2,z,w,h,d,0,r);furniture.push([x,z,x,z,Math.max(w,d)/2,false])}
 for(let p of [[2722.6,1821.9],[2724.4,1822.6],[2725.4,1823.1]])chest(0x7d8487,p,.55,1,.4,ALONG+PI/2) // telephone cabinets before the school wall
 chest(0x2f7d4a,hat(8.5,-9.3),.5,1,.5);chest(0x76838f,[2740.9,1849.5],.5,.9,.45);chest(0x858b8d,[2699.2,1848.1],.7,1.2,.45);chest(0x7b8f9c,[2698.3,1848.7],.4,.7,.35)
 chest(0xe9e8e2,[2713.2,1872.7],.9,1.1,.45,.4);chest(0x8b9092,[2714.1,1872.9],.4,.8,.35,.4)
 // clipped bushes on short stems in the bed of the station
 for(let [x,z] of [[2746.9,1857.4],[2747.5,1860.1],[2749.5,1860.1],[2749.8,1866.3],[2752.3,1869]]){pole(0x6d5a48,x,.3,z,.16,.6,.16);shape(shrub,new T.Color(0x9bb36a).multiplyScalar(1.2),x,1.05,z,1.7,1.15,1.7,0,x)}}
// a Norfolk pine: one straight stem with branches in flat rounds that get smaller towards its tip
function norfolk(x,z,h){pole(0x6b5a4a,x,h*.48,z,.3,h*.96,.3);for(let i=0;i<9;i++){let k=i/8,w=h*(.46-.38*k);shape(shrub,new T.Color(0x5f7d55).multiplyScalar(1+.25*hash(i,x)),x,h*(.2+.76*k),z,w,.5-.2*k,w,0,i*1.3)}shape(shrub,new T.Color(0x6f8d62),x,h*.97,z,.5,1.2,.5)}
const TREES=[ // [place, kind, height, width]: 0 a plane, 1 a date palm, 2 a casuarina (drawn as a gum), 3 a dark round one, 4 a pine
 [...[2748.8,1848.4],2,21,8.5],[2751.4,1845.3,2,22,9],[2700,1839,6,9.5,4.6], // in the corner of the station, and in the garden of the flats
 [2700.1,1880.5,1,8.5],[2690.5,1895.8,1,8],
 ...[[33.5,14.6],[41.5,14.2],[49.5,14]].map(([h,k],i)=>[...hat(h,k),0,11.5-i*.6,8.5]), // before Hazlemere
 ...[-72,-60,-52].map((s,i)=>[...spot(s,9.2),2,15-i,7]),...[-44,-38.5,-33].map((s,i)=>[...spot(s,9.2),3,7.5-i*.3,6])]

// ---------------------------------------------------------------- into the tables
CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||i!==5||j!==3||data.around)return;data.around=true
 const at=(x,z)=>data.B.find(b=>b[5]!=='roof'&&within(x,z,b[2]))
 let b=at(2684,1840);if(b){b[0]=3;b[2]=FLATS;delete b.front;delete b.roof;b.route=true;b.draw=flats}
 let hazel=at(2768,1828);if(hazel)Object.assign(hazel,{front:{look:'flats',brick:false,floors:4,high:2.85,trim:0xf0ece0,wall:0xd5c3a8,dark:0,kind:1,bay:4.2,frac:.55,sill:.75,head:2.3,rails:'solid',whole:true,reach:1.2,pipes:true,foot:[hat(30,17)]},wall:0xd5c3a8})
 // the garden walls by rule go where these stand
 let kept=[[hat(0,5),hat(62,5),hat(62,16),hat(0,16)],[hat(0,-5),hat(80,-5),hat(80,-14),hat(0,-14)],[up(0,-2),up(28,-2),up(60,-3),up(60,-14),up(0,-14)],[up(0,5),up(40,5),up(40,22),up(0,22)],[spot(-60,-17),spot(0,-17),spot(0,-24),spot(-60,-24)],[spot(-110,5),spot(-10,5),spot(-10,14),spot(-110,14)]]
 for(let k of ['walls','trees'])if(data[k])data[k]=data[k].filter(q=>!kept.some(p=>within(q[0],q[1],p)))
 data.trees.push(...TREES)
 let local=data.local??=[];for(let l of LINES)for(let [p,r,fn] of K.parts(l))local.push([p[0],p[1],r,fn])
 for(let [a,b,y] of [[[2754.4,1836.3],hat(24.5,13),.85],[hat(29.4,12.8),hat(41,12.3),.8],[hat(41,12.3),hat(53.5,11.7),.8],[hat(56.5,11.5),hat(60.9,10.6),.7]])local.push([...along(a,b,.5),12,()=>coping(a,b,y)])
 local.push([2727,1836,30,signs],[2726,1850,34,things],[2736.8,1783.6,5,()=>norfolk(2736.8,1783.6,11)])})
}
