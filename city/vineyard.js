'use strict' // keeps the names of the functions below out of the game's own
// The Vineyard Hotel on Colinton Road and the block opposite it: the cricket oval with its two small clubhouses, and the
// offices called The Oval, whose Colinton House bends round the field. Outlines come from Overture Maps and OpenStreetMap,
// heights from Open Buildings. Where windows, roofs, paths and planting are was read off aerial pictures, Street View and
// photographs by eye, and heights of floors are estimates. None of the pictures are in the game, and the signs are plain lettering.
// The field is levelled in city/newlands-ground.js. Uses CITY.kit (city/plots.js), CITY.mason (city/landmarks.js) and
// CITY.carve (city/spencer-road.js). Applied when a square arrives.
{
const M=CITY.mason,WHITE=0xf4f2eb,CREAM=0xeee6d2,SLATE=0x55595e,MANSARD=0x434d58,DARK=0x262a2d,SHUTTER=0x5c2d26,GREEN=0x2f5b49,PLINTH=0x62666a,LINE=0xf0f0ea
// a place to measure from: d runs along the direction, o to the right of it
const frame=(x,z,deg)=>{let a=deg*PI/180;return Object.assign(CITY.kit([x,z],[Math.cos(a),Math.sin(a)],{sparse:1}),{deg})}
const H=frame(6800,6980,-46.5) // the hotel: d along Colinton Road to the north-east, o towards the road
const SPA=frame(6730,7005,45),RIVER=frame(6665,6962,0),PAVILION=frame(6837.5,6903,-33.7),F=frame(6970,7045,-1.6),MAP=frame(0,0,0)
const HARRIERS=frame(6796.8,7058.9,-17.5),COTTAGE=frame(6882.8,7125.5,-38),PITCH=frame(6880,7062,-39),NETS=frame(6844,7103.4,41)
// everything of the map inside these is taken away first
const GROUNDS=[[6683,6985],[6728,7024],[6771,7058],[6777,7056],[6806,7026],[6896,6930],[6878,6890],[6859,6862],[6828,6831],[6802,6854],[6712,6920],[6696,6906],[6645,6956],[6664,6974]]
const OVAL=[[6858,6980],[6941,7017],[6946,7036],[6948,7070],[6931,7102],[6903,7115],[6880,7126],[6878,7136],[6862,7132],[6845,7116],[6827,7092],[6806,7077],[6789,7073],[6789,7058]]
const OFFICES=[[6939,7018],[7050,7018],[7058,7024],[7046,7044],[7008,7079],[6986,7096],[6954,7118],[6909,7133],[6878,7136],[6880,7126],[6903,7112],[6931,7101],[6947,7070],[6945,7036]]
const FIELD=[[6918,7106],[6926,7101],[6933,7093],[6939,7085],[6943,7072],[6944,7058],[6941,7045],[6935,7033],[6924,7021],[6907,7010],[6890,7004],[6872,7004],[6855,7010],[6839,7020],[6824,7033],[6816,7045],[6814,7056],[6817,7070],[6825,7084],[6836,7096],[6851,7106],[6871,7113],[6889,7114],[6906,7111]]

// ---------------------------------------------------------------- what the squares get
const LAID=[],ROWS=[],PARTS=[],CARS=[],PLANTED=[],BARE=[]
const rect=(d0,d1,o0,o1)=>[[d0,o0],[d1,o0],[d1,o1],[d0,o1]]
const lay=(K,surface,...shapes)=>{for(let p of shapes)LAID.push([surface,p.map(q=>K.at(...q))])} // surfaces as in GROUND, convex shapes, later ones on top
const path=(K,surface,wide,line)=>{for(let i=1;i<line.length;i++){let [a,b]=line[i-1],[c,d]=line[i],l=Math.hypot(c-a,d-b),u=(c-a)/l*wide/2,v=(d-b)/l*wide/2,e=i<line.length-1?.35:0;lay(K,surface,[[a+v,b-u],[c+v+u*e,d-u+v*e],[c-v+u*e,d+u+v*e],[a-v,b+u]])}}
const round=(K,surface,d,o,r,n=12)=>lay(K,surface,Array.from({length:n},(_,i)=>[d+r*Math.cos(i*2*PI/n),o+r*Math.sin(i*2*PI/n)]))
const near=(K,d,o,reach,fn)=>PARTS.push([...K.at(d,o),reach,fn])
const lines_=(K,...list)=>{for(let l of list)for(let [p,r,fn] of K.parts(l))near(K,p[0],p[1],r+3,fn)}
const floorOf=(K,wings)=>{let g=[];for(let {r:[a,b,c,e],y,post} of wings)if(!y&&!post)for(let d of [a,b])for(let o of [c,e])g.push(K.level(d,o));g.sort((a,b)=>a-b);return g[Math.floor(g.length*.7)]+.12} // as CITY.kit does
// a house of the kit. more: what else is drawn with its walls, given the height of its floor
const build=(K,wings,more)=>{let rows=K.rows({wings});if(more){let draw=rows[0].draw;rows[0].draw=()=>{draw();let y=floorOf(K,wings);M.level(y);more(y)}}ROWS.push(...rows);for(let w of wings)if(!w.y)BARE.push([K,...w.r])}
const bare=(K,...r)=>BARE.push([K,...r]) // no trees of the map
const plant=(K,kind,h,w,...spots)=>{for(let [d,o] of spots)PLANTED.push([...K.at(d,o),kind,h,w])}
const bays=(K,d0,d1,o,deep,step=2.55)=>{ // a row of parking places along d, some with cars
 let n=Math.floor(Math.abs(d1-d0)/step),k=Math.sign(d1-d0),face=K.toWorld(0,Math.sign(deep)),r=Math.atan2(face[0],face[1])
 near(K,(d0+d1)/2,o+deep/2,Math.abs(d1-d0)/2+3,()=>{for(let i=0;i<=n;i++)stroke(K,[d0+k*i*step,o],[d0+k*i*step,o+deep],.1)})
 for(let i=0;i<n;i++){let [x,z]=K.at(d0+k*(i+.5)*step,o+deep*.48);CARS.push([x,z,hash(z,x)<.7?r:r+PI])}}

// ---------------------------------------------------------------- pieces
const stroke=(K,p,q,w=.08,col=LINE)=>{let [x,z]=K.at(...p),[u,v]=K.at(...q);paintLine((x+u)/2,(z+v)/2,Math.atan2(u-x,v-z),hypot(u-x,v-z)+w,w,col,.016)}
const slab=(K,kind,d,o,y,h,w,l,col,type=8)=>{let [x,z]=K.at(d,o);block(store(kind,x,z),x,z,y,h,w,l,...K.toWorld(0,1),C3(col),type,.3)} // y above the sea, w along d
const stick=(K,d,o,h,w,col)=>{let [x,z]=K.at(d,o);pole(col,x,h/2-.1,z,w,h+.2,w);furniture.push([x,z,x,z,Math.max(.06,w/2),false])}
const post=(K,d,o,y,w,col=WHITE)=>{let g=K.level(d,o)-.2;slab(K,'trim',d,o,g,y-g,w,w,col,13);let p=K.at(d,o);furniture.push([...p,...p,w*.7,false])} // from the ground up to y
const solid=(K,p,q,r=.1)=>furniture.push([...K.at(...p),...K.at(...q),r,false])
// a grid on a wall at p that looks along n: b runs into the building
const wallAt=(K,p,n)=>{let [x,z]=K.at(...p),[u,v]=K.toWorld(...n);return M.grid(x,z,-v,u)}
function sash(K,p,n,y,w,h,{shut,...how}={}){
 let g=wallAt(K,p,n);M.opening(...g.at(0,-.01),y,w,h,g.uz,-g.ux,WHITE,{round:false,nxw:4,nyw:4,rim:.13,...how})
 if(shut)for(let s of [-1,1])M.box_('trim',g,s*(w/2+.16+w*.24),-.04,y-.04,w*.48,h+.08,.07,SHUTTER,21)
 if(how.glass!==false)M.box_('trim',g,0,-.08,y-.2,w+.4,.1,.22,WHITE,13)}
// panes from p to q, between two heights over the floor
const glaze=(K,p,q,n,y0,y1,nx,ny,col=DARK,off=.06)=>{let [u,v]=[n[0]*off,n[1]*off],P=(p,h)=>M.at3(K.grid??=M.grid(...K.at(0,0),...K.toWorld(1,0)),p[0]+u,p[1]+v,h),N=K.toWorld(...n);M.glazed('trim',[P(p,y0),P(q,y0),P(q,y1),P(p,y1)],[N[0],0,N[1]],nx,ny,col)}
// a railing between two points, both at the same height above the sea
const railing=(K,p,q,y,h=1,col=DARK,type=17)=>{let P=(p,h)=>{let [x,z]=K.at(...p);return [x,y+h,z]},[a,b]=K.toWorld(q[1]-p[1],p[0]-q[0]);M.level(0);for(let s of [-1,1])M.face('rail',[P(p,0),P(q,0),P(q,h),P(p,h)],[a*s,0,b*s],col,type)}
const umbrella=(K,d,o,r=1.6,col=0xf6f3ea,h=2.3)=>near(K,d,o,3,()=>{let [x,z]=K.at(d,o);stick(K,d,o,h+.3,.07,0x8d7a5e);M.level(K.level(d,o));M.turned('trim',x,z,[[r,h],[.06,h+r*.38]],8,col)})
const table=(K,d,o,col=0x6f5b45)=>near(K,d,o,3,()=>{let g=K.level(d,o);slab(K,'trim',d,o,g+.7,.06,.9,.9,col,13);slab(K,'trim',d,o,g-.1,.8,.1,.1,DARK,13);for(let s of [-1,1]){slab(K,'trim',d+s*.85,o,g+.4,.07,.45,.45,col,13);slab(K,'trim',d+s*1.05,o,g-.1,1,.06,.42,col,13)}solid(K,[d-.8,o],[d+.8,o],.4)})
const lounger=(K,d,o,to=1)=>near(K,d,o,2,()=>{let g=K.level(d,o);slab(K,'trim',d,o,g+.12,.2,1.9,.62,0xf2efe6,13);slab(K,'trim',d-to*.75,o,g+.3,.28,.5,.62,0xf2efe6,13);solid(K,[d-.7,o],[d+.7,o],.25)})
const bench=(K,d,o)=>near(K,d,o,2,()=>{let g=K.level(d,o);slab(K,'trim',d,o,g+.42,.07,1.8,.42,0x7a5a3a,13);for(let s of [-.7,.7])slab(K,'trim',d+s,o,g-.1,.52,.1,.38,0x8d8a84,13);solid(K,[d-.7,o],[d+.7,o],.25)})
const ball=(K,d,o,r=.7)=>near(K,d,o,2,()=>{let [x,z]=K.at(d,o);shape(shrub,new T.Color(0xbfd87e).multiplyScalar(1.4),x,r*.8,z,r*2,r*1.9,r*2,0,d);furniture.push([x,z,x,z,r*.6,false])})
const pot=(K,d,o)=>near(K,d,o,2,()=>{let [x,z]=K.at(d,o);M.level(gnd(x,z));M.turned('trim',x,z,[[.24,-.1],[.36,.5],[.3,.52]],8,0x8a5a42);shape(shrub,new T.Color(0xbfd87e).multiplyScalar(1.4),x,.95,z,.9,1,.9,0,d);furniture.push([x,z,x,z,.3,false])})
// a dark board with the name of the hotel on it, in front of the hedge
const board=(K,d,o,turn,text,w=3.4)=>{let P=frame(...K.at(d,o),K.deg+turn);near(P,0,0,5,()=>{let g=Math.max(P.level(-w/2,0),P.level(w/2,0));slab(P,'trim',0,0,g-.4,1.95,w,.16,0x23302c,13);M.level(g);M.words(text,wallAt(P,[0,.08],[0,1]),0,.85,w*.86,.52,'#efe9d8');solid(P,[-w/2,0],[w/2,0],.15)})}
// what feet and wheels stand on: a floor or a flight from p to q, w wide, with the heights at both ends, laid once
const FLOORS=new Set(),carry=(K,p,q,w,y0,y1)=>{let [x,z]=K.at(...p),[u,v]=K.at(...q),key=x.toFixed(1)+z.toFixed(1)+u.toFixed(1);if(FLOORS.has(key))return;FLOORS.add(key);let l=hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,r=w/2+2
 deckCells.add(Math.min(x,u)-r,Math.min(z,v)-r,Math.max(x,u)+r,Math.max(z,v)+r,{x,z,u,v,dx,dz,l,w,y0,y1,h0:9,h1:9,n:-1,name:'',fill:true,a:0,b:0,ax:dz,az:-dx,bx:dz,bz:-dx})}
// steps down from a floor at y, from the wall at p towards n; first: how far the floor goes on before them
const steps=(K,p,n,y,w,deep=.34,col=0xc9c2b2,first=0)=>{let P=k=>[p[0]+n[0]*k,p[1]+n[1]*k],low=K.level(...P(first+2)),m=Math.max(1,Math.ceil((y-low)/.16));for(let i=0;i<m;i++){let k=first+(i+1)*deep,top=y-.02-i*.16,h=i===m-1?Math.max(.3,top-low+.8):.17;slab(K,'trim',p[0]+n[0]*k/2,p[1]+n[1]*k/2,top-h,h,n[0]?k:w,n[0]?w:k,col,8)}if(first)carry(K,P(0),P(first+deep),w,y,y);carry(K,P(first+deep),P(first+m*deep+.3),w,y,low)} // each one reaches back to the wall

// ================================================================ the hotel
lay(H,7,rect(-77,101,-60,32.6));lay(MAP,7,[[6690,6993],[6728,7026],[6771,7061],[6776,7052],[6735,7000],[6705,6975]])
{ // the manor house of 1800 under four slate roofs, with a valley between them
 const m={h:7.2,f:2,win:0,roof:'hip',col:SLATE,wall:WHITE,pitch:.5},[a,b]=[-14.5,5.6],C=(a+b)/2,step=4.05
 const wings=[{...m,r:[a,b,5,17]},{...m,r:[a,b,-25.5,-13.5]},{...m,r:[a,-6.4,-25.5,17]},{...m,r:[-2.4,b,-25.5,17]},{r:[-6.4,-2.4,-13.5,5],h:7.2,f:2,win:0,roof:'flat',rim:0,col:0x6d7174,wall:WHITE}]
 build(H,wings,y=>{
  for(let i=-2;i<3;i++){
   let d=C+i*step
   sash(H,[d,17],[0,1],4.55,1.15,1.75,{shut:1});if(i)sash(H,[d,17],[0,1],.85,1.25,2.4,{shut:1,nyw:5})
   let g=wallAt(H,[d,17],[0,1]);if(i)M.box_('trim',g,0,-.12,3.52,2.8,.1,.3,WHITE,13)
   sash(H,[d,-25.5],[0,-1],4.55,1.15,1.75,{shut:1});if(i)sash(H,[d,-25.5],[0,-1],.15,1.5,2.7,{nyw:5})}
  for(let o of [-21.5,-16.5,-11.5])for(let h of [.95,4.55])sash(H,[a,o],[-1,0],h,1.15,1.9,{shut:1});for(let o of [-21.5,-14,-6,2,11])sash(H,[b,o],[1,0],4.55,1.15,1.75,{shut:1})
  // the front door between two lanterns, and over it a small gable that carries a chimney
  let g=wallAt(H,[C,17],[0,1]),q=g.at(0,-.01);M.opening(...q,0,1.9,3.05,g.uz,-g.ux,WHITE,{round:false,glass:false,dark:0x5b3a26,rim:.2});glaze(H,[C-.95,17],[C+.95,17],[0,1],2.35,3.05,5,1,WHITE,.13);M.box_('trim',g,0,-.12,.05,.06,2.3,.04,0x2f1f16,13)
  for(let s of [-1,1]){M.box_('trim',g,s*1.45,-.16,1.9,.24,.42,.24,0x2b2d2c,13);M.box_('trim',g,s*1.45,-.16,1.96,.16,.28,.27,0xf5dfa8,13)}
  M.box_('trim',g,0,-.6,-.6,3.4,.62,1.2,0xbdb6a8,8)
  let w=2.6,R=1.75,P=(x,b,y)=>M.at3(g,x,b,7.1+y);M.face('shell',[P(-w,-.03,-.5),P(w,-.03,-.5),P(w,-.03,0),P(0,-.03,R),P(-w,-.03,0)],M.ahead(g,-1),WHITE)
  for(let s of [-1,1]){M.face('shell',[P(s*(w+.05),-.3,.02),P(s*(w+.05),4.4,.02),P(0,4.4,R+.12),P(0,-.3,R+.12)],[g.ux*s*R,w,g.uz*s*R],SLATE,11);M.face('trim',[P(s*(w+.05),-.31,.02),P(0,-.31,R+.12),P(0,-.31,R-.2),P(s*(w-.45),-.31,.02)],M.ahead(g,-1),WHITE)}
  M.box_('shell',g,0,.5,8.4,1.15,2.3,.8,WHITE);M.box_('trim',g,0,.5,10.7,1.35,.16,1,WHITE)
  for(let [d,o] of [[a+2.6,-19.5],[b-2.6,-19.5]]){slab(H,'shell',d,o,y+8,2.9,1.1,.8,WHITE);for(let s of [-.26,.26]){let [x,z]=H.at(d+s,o);M.turned('trim',x,z,[[.13,10.9],[.16,11.5]],6,0xa9563a)}}
  // the garden door under its fanlight
  g=wallAt(H,[C,-25.5],[0,-1]);M.opening(...g.at(0,-.01),0,2.1,3.3,g.uz,-g.ux,WHITE,{glass:false,dark:0x5b3a26});M.box_('trim',g,0,-.13,2.2,2.1,.08,.05,WHITE,13);M.box_('trim',g,0,-.13,.05,.06,2.2,.04,0x2f1f16,13)})
 // the stoep on the garden side: cream awnings, and a pergola with bougainvillea
 let y=()=>floorOf(H,wings);bare(H,a-1,b+1,-33,-25);lay(H,3,rect(a+.6,b-.4,-30,-25.5))
 near(H,C,-27.6,12,()=>{let Y=y();slab(H,'trim',C,-27.6,Y-1.6,1.55,b-a-.6,4.2,0xc4b8a4,8);M.level(Y)
  let P=(d,o,h)=>M.at3(M.grid(...H.at(0,0),...H.toWorld(1,0)),d,o,h)
  for(let i of [0,1,3,4]){let d0=a+.7+i*3.78,d1=d0+3.6;for(let s of [-1,1])M.face('trim',[P(d0,-25.6,3.62),P(d1,-25.6,3.62),P(d1,-29.3,2.85),P(d0,-29.3,2.85)],[0,s,0],CREAM,13);M.face('trim',[P(d0,-29.3,2.85),P(d1,-29.3,2.85),P(d1,-29.3,2.6),P(d0,-29.3,2.6)],M.ahead(M.grid(...H.at(0,0),...H.toWorld(1,0)),-1),CREAM,13)}
  for(let i=0;i<=5;i++)post(H,a+.6+i*3.78,-29.4,Y+2.9,.24);slab(H,'trim',C,-29.4,Y+2.82,.16,b-a-1,.2,WHITE,13)
  for(let i=0;i<8;i++)slab(H,'trim',C-1.75+i*.5,-27.6,Y+3,.12,.09,4,WHITE,13)
  for(let i=0;i<13;i++){let k=hash(i,7),[x,z]=H.at(C-2.6+5.2*(i%7)/6,i<7?-29.3:-27.4);shape(shrub,new T.Color([0xe0408f,0xc8347f,0xf05fa6][i%3]).multiplyScalar(1.5),x,Y+3.15+k*.3-gnd(x,z),z,1.5,.9,1.5,0,k*6)}
  steps(H,[C,-29.7],[0,-1],Y,3.6);carry(H,[a+.4,-27.6],[b-.4,-27.6],4.2,Y,Y);solid(H,[a+1,-29.6],[C-1.9,-29.6],.12);solid(H,[C+1.9,-29.6],[b-.6,-29.6],.12)})
 for(let d of [a+2.6,a+6.2,b-6.2,b-2.6])near(H,d,-27.5,3,()=>{let Y=y();slab(H,'trim',d,-27.5,Y+.66,.06,1,1,0x6f5b45,13);slab(H,'trim',d,-27.5,Y-.1,.8,.1,.1,DARK,13);for(let s of [-1,1])slab(H,'trim',d+s*.9,-27.5,Y+.4,.07,.45,.45,0x6f5b45,13)})
 for(let d of [a+.9,C-2.3,C+2.3,b-.9]){pot(H,d,18.2)}for(let d of [-12,-9,-6.4,-2.5,0,3])near(H,d,20.6,1,()=>stick(H,d,20.6,.85,.16,0x7a5f45))
}
{ // The Square with its glass edges, the lobby, and the block that links them to the wings
 const flat={roof:'flat',win:0,wall:WHITE,cap:WHITE}
 build(H,[{...flat,r:[5.7,17.5,-19,4.7],h:3.7,f:1,col:0xe6dfcb,rim:.2,on:[[6.4,8,-18.2,4,'glass'],[15.2,16.8,-18.2,4,'glass']]},{...flat,r:[5.7,17.5,4.5,15.7],h:4.3,f:1,col:0x8f999d,rim:.15,on:[[6.6,16.6,5.4,14.8,'glass']]},{r:[17.4,26,-18,22.4],h:10.4,f:3,roof:'flat',col:0xdedcd4,wall:WHITE,cap:WHITE,win:[3.2,.36,.6,2.6]}],()=>{
  glaze(H,[6,-19],[17.2,-19],[0,-1],.05,3.3,8,2);glaze(H,[6,15.7],[17.2,15.7],[0,1],.05,3.9,8,2)})
 lay(H,3,rect(6.4,18.6,-25,-19));for(let d of [8,11.6,15.2])for(let o of [-23.2,-20.6])table(H,d,o);umbrella(H,9.8,-22);umbrella(H,14.4,-22)
 // the canopy over the way in, steel and glass, with red screens on both sides of it
 near(H,11,21.6,9,()=>{let y=H.level(11,16)+3.55;slab(H,'trim',11,21.6,y,.14,6.4,11.6,0x7f8b90,13);for(let d of [7.9,14.1])slab(H,'trim',d,21.6,y-.14,.3,.16,11.8,0xd4d7d6,13);for(let o of [16.6,21.6,26.8])for(let d of [8,14])post(H,d,o,y,.18,0xb9bfc0)
  for(let d of [8,14])for(let o of [18.2,20]){let g=H.level(d,o);slab(H,'trim',d,o,g-.1,2.7,.1,1.3,0x8c3f2c,21);solid(H,[d,o-.65],[d,o+.65],.08)}})
}
{ // the wing along the garden: bay windows between slanted fins, dark roof with a darker ridge
 const w={h:9.9,f:3,roof:'hip',pitch:.34,col:SLATE,wall:WHITE,win:[5.1,.3,.6,2.6]}
 build(H,[{...w,r:[26,74,-24.4,-4]}],y=>{
  for(let i=0;i<9;i++){let d=26+48*(i+.5)/9;for(let [o,s] of [[-24.4,-1],[-4,1]]){slab(H,'shell',d,o+s*.45,y-1.5,11.2,2.9,.9,WHITE);solid(H,[d-1.35,o+s*.8],[d+1.35,o+s*.8],.08);for(let k=0;k<3;k++)glaze(H,[d-1.2,o+s*.9],[d+1.2,o+s*.9],[0,s],k*3.3+.25,k*3.3+2.75,3,1,0x4a3428)}
   if(i)slab(H,'trim',26+48*i/9,-25,y-.6,10.2,.16,1.5,WHITE,8)}
  slab(H,'shell',50,-14.2,y+13,.5,27,2.6,0x33383d,10)})
 bare(H,25,75,-31,-24);lay(H,3,rect(26,74,-29.6,-24.4));for(let i=0;i<9;i++){let d=26+48*(i+.5)/9;if(i%2)umbrella(H,d+1.1,-27.6,1.3);table(H,d-.9,-27.7);if(i)lines_(H,[[26+48*i/9,-25.6,'hedge',{h:1.1,t:.6}],[26+48*i/9,-29.4]])}
 lines_(H,[[26,-24.2,'hedge',{h:.9,t:.6}],[26,-29.9,'hedge',{h:.9,t:.6}],[74,-29.9,'hedge',{h:.9,t:.6}],[74,-24.2]])
}
{ // the wing along the road: white, with tall windows, under a dark mansard with a flat white top
 const win=[2.9,.38,.3,2.75],white={f:3,h:9.6,roof:'flat',rim:.25,col:0xe3e1da,wall:WHITE,win},top={y:9.6,h:3,f:1,roof:'flat',rim:.12,col:0xe9e8e2,cap:WHITE,wall:MANSARD,win:[2.9,.34,.5,2.2],dark:0}
 build(H,[{...white,r:[41.6,99.8,10.6,20.8]},{...top,r:[42.2,99.2,11.2,20.2]},{...white,r:[91,100.1,15,22.8],h:11.6,win:[4,.3,1,2.8]},{r:[26.1,41.7,12.4,20.6],h:6.6,f:2,roof:'gable',pitch:.3,col:SLATE,wall:WHITE,win},{y:3.9,r:[79.8,83.2,-4.2,10.7],h:2.9,f:1,roof:'flat',rim:.1,col:0x8f999d,win:0,wall:0x59666c,cap:0x59666c}],y=>{for(let s of [-1,1])glaze(H,[s<0?79.8:83.2,-3.5],[s<0?79.8:83.2,10.5],[s,0],4.1,6.6,8,1);slab(H,'shell',81.5,3.2,y+3.72,.24,3.6,15,0x59666c,13)})
}
{ // the pavilion at the end of the garden, and the wing beyond it
 const top={y:9.7,h:3,f:1,roof:'hip',pitch:.3,col:SLATE,wall:MANSARD,win:[3,.36,.5,2.2]},white={f:3,h:9.7,roof:'flat',rim:.2,col:0xe3e1da,wall:WHITE,win:[3,.4,.45,2.65]}
 // the white stairs outside its end, over the gate of the yard: two flights to a storey, and a gallery along the wall
 const escape_=y=>{let S=3.23,P=(d,o,h)=>{let [x,z]=H.at(d,o);return [x,h,z]},rail=(p,q,h,k=h)=>{let [a,b]=H.toWorld(q[1]-p[1],p[0]-q[0]);for(let s of [-1,1])M.face('rail',[P(...p,h),P(...q,k),P(...q,k+1),P(...p,h+1)],[a*s,0,b*s],WHITE,17)}
  let flight=(d,p,q,h,k)=>{for(let s of [-1,1]){M.face('trim',[P(d-.6,p,h),P(d+.6,p,h),P(d+.6,q,k),P(d-.6,q,k)],[0,s,0],s>0?0xcfd0cc:0xaeb0ad,13);rail([d+s*.6,p],[d+s*.6,q],h,k)}},floor=(d,o,h,w,l)=>slab(H,'trim',d,o,h-.14,.14,w,l,0xdedfdb,13)
  M.level(0);for(let k=0;k<3;k++){let h=y+k*S,m=h+S/2,u=h+S
   flight(119.65,-37.9,-40.4,k?h:H.level(119.65,-37.9)+.03,m);flight(118.35,-40.4,-37.9,m,u);floor(119,-40.95,m,2.6,1.1);rail([120.25,-41.5],[120.25,-40.4],m);rail([117.75,-41.5],[120.25,-41.5],m)
   floor(119,-37.35,u,2.6,1.1);rail([120.25,-37.9],[120.25,-36.8],u);rail([118.9,-36.8],[120.25,-36.8],u);floor(118.25,-34.2,u,1.3,5.2);rail([118.9,-36.8],[118.9,-31.6],u);rail([117.7,-31.6],[118.9,-31.6],u)
   M.level(u);M.box_('trim',wallAt(H,[k<2?117.6:116.9,-33.4],[1,0]),0,-.05,0,.95,2.1,.08,0x8d9294,13);M.level(0)
   for(let s of [0,1]){let [a,b]=[H.at(120.25,s?-37.9:-36.8),H.at(120.25,s?-36.8:-37.9)];beam(0xdedfdb,a[0],h+.1-gnd(...a),a[1],b[0],u-.2-gnd(...b),b[1],.07)}}
  for(let [d,o] of [[120.25,-41.5],[120.25,-37.9],[120.25,-36.8],[118.95,-41.5],[118.95,-36.8]])post(H,d,o,y+3*S+1.1,.14,0xdedfdb)
  for(let [p,q] of [[[120.25,-41.5],[120.25,-36.8]],[[117.8,-41.5],[120.25,-41.5]],[[117.8,-36.8],[120.25,-36.8]]])solid(H,p,q,.1)}
 build(PAVILION,[{...white,r:[0,19.6,.4,23]},{...top,r:[.7,18.9,1.1,22.3]}])
 build(H,[{...white,r:[82,117.6,-41.8,-29.5],wins:{'d+':0}},{...top,r:[82.7,116.9,-41.1,-30.2],wins:{'d+':0}},{r:[86,94,-30,-21],h:8.6,f:3,roof:'flat',rim:.2,col:0xe3e1da,wall:WHITE,win:[3,.4,.4,2.4]}],y=>{for(let i=0;i<8;i++){let d=82+35.6*(i+.5)/8;for(let k=1;k<3;k++){slab(H,'trim',d,-42.5,y+k*3.23-.1,.16,3.2,1.5,WHITE,13);railing(H,[d-1.6,-43.2],[d+1.6,-43.2],y+k*3.23+.05);for(let s of [-1.6,1.6])railing(H,[d+s,-41.9],[d+s,-43.2],y+k*3.23+.05);M.level(y)}}escape_(y)})
 lay(H,3,rect(82,117.6,-46,-41.8));for(let i=0;i<8;i+=2)table(H,84.3+i*4.45,-44.2);bare(H,81,119,-47,-41);lay(H,14,[[117.6,-42],[125.8,-39],[123.1,-31.6],[117.6,-29.5]]);bare(H,117,125,-43,-29)
}
{ // the conference centre: white and flat, with dark steel in front of it, and a grey metal roof over its hall
 const w={h:7.6,f:2,roof:'flat',rim:.45,col:0xe6e5df,cap:WHITE,wall:WHITE,win:0}
 build(H,[{...w,r:[-60.3,-17.6,-5,16.4]},{...w,r:[-42.6,-31.5,-7.5,-4.8],h:7,win:0},{y:7.6,r:[-37,-17.9,-3.6,10],h:.9,f:1,win:0,roof:'gable',pitch:.2,tile:9,col:0x8c9294,wall:0xcfd0cc},{...w,r:[-39,-19,16.3,20],h:3.7,f:1,rim:.12,win:0},{...w,r:[-48.2,-42,16.3,19.6],h:4.1,f:1,rim:.3,win:0}],y=>{
  glaze(H,[-38.6,20],[-19.4,20],[0,1],.1,3.1,12,1);glaze(H,[-47.4,19.6],[-42.8,19.6],[0,1],.05,2.7,4,1);railing(H,[-39,19.8],[-19,19.8],y+3.8);for(let d of [-39,-19])railing(H,[d,16.5],[d,19.8],y+3.8)
  M.level(y);M.words('CONFERENCE CENTRE',wallAt(H,[-45.1,19.6],[0,1]),0,3.45,5,.42,'#3a3f41')
  for(let k of [0,1]){let h=y=>[k*3.8+.6,k*3.8+3][y];for(let i=0;i<4;i++)glaze(H,[-60.3,-3.6+i*5],[-60.3,-.6+i*5],[-1,0],h(0),h(1),3,1);for(let i=0;i<9;i++){let d=-58.4+i*4.7;if(k||d<-50)glaze(H,[d-1.5,16.4],[d+1.5,16.4],[0,1],h(0),h(1),3,1);if(d<-44.5||d>-30)glaze(H,[d-1.5,-5],[d+1.5,-5],[0,-1],h(0),h(1),3,1)}}
  // screens of slats
  for(let d of [-57.5,-52.5]){for(let k=0;k<9;k++)slab(H,'trim',d,16.9,y+.7+k*.78,.12,4,.1,0x3c3a37,13);for(let s of [-1.9,1.9])slab(H,'trim',d+s,16.8,y-.8,8.2,.12,.12,0x3c3a37,13)}
  for(let i=0;i<4;i++){let o=-2+i*5;slab(H,'trim',-60.9,o,y+3.75,.14,1.3,3.4,0x3c3a37,13);railing(H,[-61.5,o-1.7],[-61.5,o+1.7],y+3.9);M.level(y)}})
 // the lawn beside it with its eight-sided parasol
 lay(H,12,rect(-31,-15.2,-25,-8));lines_(H,[[-31.2,-7.8,'hedge',{h:.7,t:.6}],[-31.2,-25.2,'hedge',{h:.7,t:.6}],[-24.5,-25.2,'open'],[-20.5,-25.2,'hedge',{h:.7,t:.6}],[-14.8,-25.2]]);bare(H,-31,-15,-25,-8)
 near(H,-22.3,-15,5,()=>{let [x,z]=H.at(-22.3,-15);stick(H,-22.3,-15,3.6,.16,WHITE);M.level(H.level(-22.3,-15));M.turned('trim',x,z,[[3.1,2.35],[3.1,2.6],[.1,3.9]],8,CREAM)});for(let [d,o] of [[-24,-15],[-20.6,-15],[-22.3,-12.8],[-22.3,-17.2]])table(H,d,o)
}
{ // the spa: a tall white wall to Lothian Road, and a long low front of glass along the pool
 const w={roof:'flat',f:1,win:0,wall:WHITE,cap:WHITE,col:0xe6e5df}
 build(SPA,[{...w,r:[-34,12,3.4,12],h:5.4,rim:.3,on:[[-32,-20,5,10.5,'solar'],[-18,-9,5,10.5,'solar']]},{...w,r:[-34,12,-3,3.5],h:3.9,rim:.25},{...w,r:[-7,0,-1.6,4.2],y:3.8,h:1.7,rim:.1,wall:0x3a4145,cap:DARK},{...w,r:[-46.7,-33.9,-5,-.4],h:3.6,rim:.2}],y=>{
  glaze(SPA,[-33.4,-3],[11.4,-3],[0,-1],.05,3.4,22,1);slab(SPA,'trim',-11,-4.6,y+3.35,.16,46,3.4,0x3a3f42,13);for(let i=0;i<=10;i++)slab(SPA,'trim',-33.6+45.2*i/10,-6,y-1,4.4,.14,.14,0x3a3f42,13)
  glaze(SPA,[-6.8,-1.6],[-.2,-1.6],[0,-1],4,5.2,5,1)})
 for(let i=0;i<=10;i++)near(SPA,-33.6+45.2*i/10,-6,1,()=>solid(SPA,[-33.6+45.2*i/10,-6],[-33.6+45.2*i/10,-6],.12))
 lay(SPA,3,rect(-34,12,-8.5,-3),rect(-19,-1,-34,-7));lay(SPA,18,rect(-13,-6.4,-31,-11));bare(SPA,-35,12,-35,-2)
 const y=()=>floorOf(SPA,[{r:[-34,12,3.4,12]},{r:[-34,12,-3,3.5]},{r:[-46.7,-33.9,-5,-.4]}])
 near(SPA,-10,-7,24,()=>steps(SPA,[-11,-3],[0,-1],y(),45.6,.34,0xc9c2b2,3.4));near(SPA,-40.3,-5,8,()=>{M.level(y());glaze(SPA,[-45.6,-5],[-35,-5],[0,-1],.4,2.9,5,1)})
 near(SPA,-9.7,-21,12,()=>{for(let [p,q] of [[[-13.2,-31.2],[-6.2,-31.2]],[[-13.2,-10.8],[-6.2,-10.8]],[[-13.2,-31.2],[-13.2,-10.8]],[[-6.2,-31.2],[-6.2,-10.8]]])stroke(SPA,p,q,.4,0xe9e4d6)})
 for(let o of [-28,-23,-18]){umbrella(SPA,-3.4,o,1.5);umbrella(SPA,-16.4,o,1.5);for(let s of [-1.2,1.2]){lounger(SPA,-3.2,o+s,-1);lounger(SPA,-16.6,o+s,1)}}
 plant(SPA,1,11,0,[-19.8,-9],[.2,-9])
 lines_(SPA,[[-19.6,-7.6],[-19.6,-34.6],[-.4,-34.6],[-.4,-7.6]].map((q,i)=>i<3?[...q,'hedge',{h:.6,t:.5}]:q))
}
{ // the riverside suites, white on two floors, with patios and slatted roofs over them
 build(RIVER,[{r:[-1,34,-3.6,4],h:6.7,f:2,roof:'flat',rim:.3,col:0xefeee9,cap:WHITE,wall:WHITE,win:[4.4,.5,.3,2.7]},{r:[5.6,32,3.8,9.4],h:6.3,f:2,roof:'flat',rim:.3,col:0xefeee9,cap:WHITE,wall:WHITE,win:[4.4,.3,.9,2.6]}],y=>{for(let i=0;i<8;i++){let d=1.2+4.38*i;slab(RIVER,'trim',d,-4.7,y+3.2,.16,3.6,2,WHITE,13);railing(RIVER,[d-1.8,-5.65],[d+1.8,-5.65],y+3.36);for(let k=0;k<5;k++)slab(RIVER,'trim',d,-3.9-k*.4,y+6.5,.12,3.7,.12,WHITE,13);for(let s of [-1.8,1.8])slab(RIVER,'trim',d+s,-4.6,y+6.4,.12,.12,2,WHITE,13);for(let s of [-1.8,1.8])slab(RIVER,'trim',d+s,-5.6,y-.6,7.2,.12,.12,WHITE,13)}})
 lay(RIVER,3,rect(-1,34,-7,-3.6));bare(RIVER,-2,35,-8,-3);for(let i=0;i<8;i++)near(RIVER,1.2+4.38*i,-5.6,2,()=>{for(let s of [-1.8,1.8])solid(RIVER,[1.2+4.38*i+s,-5.6],[1.2+4.38*i+s,-5.6],.1)})
}
{ // the garden: a white fountain, curved ledges in the lawn, clipped box, and paths between them
 const [fd,fo]=[-4.45,-40.9]
 path(H,3,2.4,[[fd,-31],[fd,-37]]);path(H,3,2,[[-70,-36],[-50,-34],[-20,-33],[20,-33],[50,-34],[80,-49],[112,-49]]);path(H,3,2,[[20,-33],[20,-25]]);path(H,3,2,[[fd,-45],[fd-6,-56]]);round(H,3,fd,fo,4.4,16);round(H,3,44.8,-49.4,3,12);path(H,3,1.8,[[44.8,-46.5],[45,-34]]);bare(H,fd-6,fd+6,-47,-30)
 near(H,fd,fo,5,()=>{let [x,z]=H.at(fd,fo);M.level(gnd(x,z));M.turned('trim',x,z,[[2.3,-.2],[2.3,.5],[2.05,.5],[2.05,.34]],20,WHITE);M.face('trim',Array.from({length:16},(_,i)=>[x+2.06*cos(i*PI/8),gnd(x,z)+.4,z+2.06*sin(i*PI/8)]),[0,1,0],0x4f8f98,13)
  M.level(gnd(x,z));M.turned('trim',x,z,[[.42,.2],[.24,.6],[.2,1.15],[1.1,1.4],[1.16,1.5]],12,WHITE);M.turned('trim',x,z,[[1.1,1.44],[.02,1.46]],12,0x8fc0c6,13);M.turned('trim',x,z,[[.2,1.4],[.13,1.9],[.62,2.1],[.66,2.18],[.12,2.16],[.14,2.45],[.02,2.75]],10,WHITE);furniture.push([x,z,x,z,2.2,false])})
 near(H,44.8,-49.4,3,()=>{let [x,z]=H.at(44.8,-49.4);M.level(gnd(x,z));M.turned('trim',x,z,[[1.4,-.2],[1.4,.45],[1.2,.45],[1.2,.3],[.02,.32]],14,0xcfc8b8);M.turned('trim',x,z,[[.3,.2],[.2,1],[.55,1.2],[.5,1.3],[.02,1.32]],10,0xcfc8b8);furniture.push([x,z,x,z,1.4,false])})
 // the ledges run from one bush to the next
 for(let r of [10,14.5,19]){let P=t=>[fd-3+r*Math.cos(t),fo-2-r*.55*Math.sin(t)-3];for(let i=0;i<8;i++){let a=P(PI*(.16+.68*i/8)),b=P(PI*(.16+.68*(i+1)/8)),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];near(H,...m,3,()=>{H.strip(a,b,-.4,.38,.5,C3(0xb3a892),18);solid(H,a,b,.25)})}for(let k of [.16,.84])ball(H,...P(PI*k),.75)}
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)ball(H,12+i*2,-43+j*2.2,.6);for(let [d,o] of [[-12,-36.5],[3,-36.5],[-12,-46],[3,-46],[30,-37],[60,-39]])bench(H,d,o)
 for(let d of [-9.6,.7])for(let o of [-32.4,-35])ball(H,d,o,.55)
 plant(H,3,15,13,[34,-42],[62,-47],[-28,-40],[-44,-24]);plant(H,3,9,8,[32,3],[42,4.6],[53,3],[64,4.4],[72,2.6],[36,6.8]);path(H,3,1.8,[[27,3.2],[78,3.2]])
 // the wood along the river, and trees by the bays
 plant(H,3,17,15,[-47,-82.3],[69,-90.2],[79.6,-64.5],[63.5,-62.4],[42.6,-70.4],[76.9,-98.1],[107.5,-91.4],[-37.7,-76.7],[103.2,-57.7],[-56.2,-63.1],[31.9,-60.2],[54.3,-73.2],[-44.3,-93.7],[-28.2,-71.2],[-46.8,-57.2],[26.5,-100],[96.7,-87.9]);plant(H,3,12,11,[94.4,-64.8],[-22.4,-59.2],[-6.6,-72.4],[88.1,-96.2],[-31.2,-86.6],[-50.3,-72.4],[54.4,-93.4],[-17.9,-81.9],[20.3,-76.8],[14,-62.3],[1.2,-66.3],[-6,-59.8],[45.1,-95.9],[9.4,-73.6],[50.8,-58.1],[63.7,-98.5],[32.7,-76.2]);plant(H,3,9,8,[-57,30.6],[-47,30.8],[-41.5,30.6],[41,30.3],[50.6,30.4],[70.4,30.4],[89,30.4],[-75,24],[-75.4,8],[-75.6,-8])
}
{ // the front: dark cobbles before the door, the drive round to the conference centre and the lane with its bays
 lay(H,2,rect(-73,-16,20.4,28.5),rect(-73,-61.8,-19,20.6));path(H,2,6.4,[[-34.8,36.8],[-34.8,31],[-30,25],[-24,23.6]]);lay(H,2,rect(-16.1,17,20.4,28.8));path(H,2,6.4,[[9.5,36.8],[9.5,27]]);lay(H,1,rect(-15.8,5.4,17,29.6));path(H,2,6.4,[[31.5,36.8],[31.5,24.5],[96,24.5]]);lay(H,2,rect(17,34,22.4,28.4))
 lay(H,3,rect(-13,4,17,18.6));bare(H,-73,98,17,32.4);bare(H,-74,-60,-20,18);bays(H,37,91,32.2,-4.6);bays(H,-60,-38,28.4,-4.8)
 {let K=frame(...H.at(-73,0),H.deg+90);bays(K,-17,18,0,-4.8)}
 const hedge={h:2.05,t:.95},[wx,wz]=SPA.at(11.8,11.9),c=H.at(-75,31)
 lines_(MAP,[[wx,wz,'wall',{h:2.3}],[...c]]);lines_(H,[[-75,31,'hedge',hedge],[-72.4,32.9,'hedge',hedge],[-38.6,32.9]],[[-31,32.9,'hedge',hedge],[5.4,32.9]],[[13.6,32.9,'hedge',hedge],[27.6,32.9]],[[35.4,32.9,'hedge',hedge],[100.4,32.9]])
 // the wall of old red brick up Melba Road, and round the bend a white one with the gate of the yard behind the hotel, which
 // goes on past the neighbour's door and garage
 {const brick=['wall',{h:2.3,brick:1,col:0x9c6a55,cap:0x7a5546}],old=['wall',{h:2.1,col:0xd9d5c8}]
  lines_(MAP,[[...H.at(100.4,32.9),...brick],[6893.5,6928.1,...brick],[6864,6870.8,...brick],[6862,6871.2,...old],[6861.1,6868.1,'gate',{h:2.2,type:7,col:0xa9adb0}],[6858.9,6862.7,...old],[6861.6,6860.4,'gate',{h:2,type:17,col:0xe6e6e2}],[6862.4,6859.8,...old],[6864.3,6857.9,'gate',{h:2.1,type:7,col:0x6b6e72}],[6865.6,6855.2,...old],[6865.8,6854.4]])
  lay(MAP,14,[[6861.1,6868.1],[6859.1,6863.1],[6863,6862.9],[6863.55,6866.9]]);near(MAP,6861.5,6861.9,2,()=>{let [x,z]=[6861.5,6861.9];stick(MAP,x,z,1.7,.11,0x8a7a62);shape(shrub,new T.Color(0x55702f).multiplyScalar(1.5),x,2.3,z,1.8,1.25,1.8,0,1)})}
 // piers at the three ways in, brick at the main one, and its gate folded back
 for(let [a,b] of [[-38.6,-31],[5.4,13.6],[27.6,35.4]])for(let [d,s] of [[a,1],[b,-1]]){let main=a===5.4;near(H,d,32.9,3,()=>H.pillar(d,32.9,2.5,main?0x9a5a42:WHITE,.75,main?20:8));near(H,d+s*.45,30.6,3,()=>{H.strip([d+s*.45,32.5],[d+s*.5,28.9],.1,1.9,.01,C3(DARK),17,{kind:'rail'});solid(H,[d+s*.45,32.5],[d+s*.5,28.9],.05)})}
 board(H,-68.6,34.15,0,'The Vineyard Hotel');board(H,91.5,34.15,0,'The Vineyard Hotel');board(H,17.2,34.15,0,'THE VINEYARD HOTEL',3.4)
 lines_(H,[[100,11.4,'bars',{h:2}],[...H.back(...PAVILION.at(19.6,22.8))]])
 plant(H,1,12,0,[60.7,30.4],[-20,30.8],[80,30.4])
}

// ================================================================ the cricket oval
lay(MAP,7,[[6862,6982],[6937,7020],[6945,7036],[6947,7070],[6930,7102],[6880,7126],[6862,7129],[6830,7092],[6791,7072],[6789.5,7062]]);lay(MAP,7,FIELD);lay(PITCH,7,rect(-13,13,-11,11))
for(let o of [-6.6,-3.3,3.3,6.6])lay(PITCH,8,rect(-11.2,11.2,o-1.5,o+1.5));lay(PITCH,6,rect(-11.2,11.2,-1.5,1.5))
near(PITCH,0,0,12,()=>{for(let s of [-1,1]){stroke(PITCH,[s*8.84,-1.8],[s*8.84,1.8],.06);stroke(PITCH,[s*10.06,-1.32],[s*10.06,1.32],.06);for(let e of [-.11,0,.11])stick(PITCH,s*10.06,e,.72,.035,0xd9b77c)}})
FIELD.forEach((q,i)=>{let to=[6879.5,7059],p=FIELD[(i+1)%FIELD.length],k=v=>v.map((c,j)=>c+(to[j]-c)*.035),[a,b]=[k(q),k(p)];near(MAP,(a[0]+b[0])/2,(a[1]+b[1])/2,12,()=>stroke(MAP,a,b,.13,WHITE))}) // the boundary
for(let [d,o] of [[50,-7],[-50,5]])near(PITCH,d,o,5,()=>{let g=PITCH.level(d,o);slab(PITCH,'trim',d,o,g+.4,3.2,.12,6.4,WHITE,13);for(let s of [-2.6,2.6])slab(PITCH,'trim',d,o+s,g-.1,.6,1.6,.12,0x6d7274,13);solid(PITCH,[d,o-3.2],[d,o+3.2],.2)})
{ // nets, two lanes
 let K=NETS,h=2.9,mesh=['mesh',{h}];bare(K,-1,21,-1,8);lay(K,9,rect(0,20,0,7.2));for(let i=0;i<3;i++)lines_(K,i?[[0,i*3.6,...mesh],[20,i*3.6]]:[[20,0,...mesh],[0,0,...mesh],[0,7.2]]);near(K,10,3.6,12,()=>{for(let i=0;i<2;i++)stroke(K,[1.5,i*3.6+.5],[1.5,i*3.6+3.1],.06)})
}
{ // the clubhouse of the Harfield Harriers: a green roof, and awnings in red and blue towards the field
 let K=HARRIERS;lay(K,3,rect(-1,16.5,-1.5,16.4));bare(K,-2,18,-3,17)
 build(K,[{r:[0,8.6,0,15],h:3.1,f:1,roof:'gable',run:'o',pitch:.42,col:GREEN,tile:9,wall:WHITE,win:[3,.5,.9,2.2],front:[['d-',7.5,0x2f4a44]]},{r:[8.5,11.6,.4,14.6],h:2.9,f:1,roof:'lean',to:['d-'],pitch:.16,col:GREEN,tile:9,wall:WHITE,win:[2.8,.7,.8,2.2]}],y=>{for(let i=0;i<5;i++){let o=1.9+2.8*i,P=(d,o,h)=>M.at3(M.grid(...K.at(0,0),...K.toWorld(1,0)),d,o,h),c=i%2?0x2f5f94:0xb23a36;for(let s of [-1,1])M.face('trim',[P(11.62,o-1.3,2.62),P(11.62,o+1.3,2.62),P(13.9,o+1.3,1.95),P(13.9,o-1.3,1.95)],[0,s,0],c,13)}})
 for(let o of [2,7.5,13])bench(frame(...K.at(15.2,o),K.deg+90),0,0)
}
{ // the cottage by Protea Road, white under a steep green roof
 let K=COTTAGE;build(K,[{r:[-1.1,13.3,.2,8],h:2.7,f:1,roof:'gable',pitch:1,col:GREEN,wall:WHITE,win:[3.4,.34,.8,2.1],front:[['o+',10,0x2f4a44]]},{r:[3.9,8.1,-2.2,4],h:2.8,f:1,roof:'gable',run:'o',pitch:1.05,col:GREEN,wall:WHITE,win:0}],()=>{sash(K,[6,-2.2],[0,-1],0,1.5,2.5,{round:true,glass:false,dark:0x5b3a26});sash(K,[6,-2.2],[0,-1],3.2,.7,1.1,{nxw:2,nyw:2})})
 lay(K,3,[[2,-2.2],[1,-5],[3.5,-8],[8.5,-8],[11,-5],[10,-2.2]]);bare(K,-2,14,-9,9);bench(K,3.2,-3.4);bench(K,9.2,-3.4);plant(K,1,10,0,[-3.2,9.6])
}
{ // a clipped hedge along Colinton Road, ivy on the fence of Oakdale Road, a green fence with a hedge along Protea Road
 const O=frame(6861.4,6974.2,27.2),hedge={h:2.05,t:.95},green={h:2,col:0x2f5a45,post:0x2f5a45},ivy={...green,ivy:1.85}
 const L=[[...F.at(-23.9,-18.9),'bars',ivy],[...O.at(80,7),'bars',ivy],[...O.at(45,7.4),'bars',ivy],[...O.at(11,7.4)]],R=[[...O.at(8.2,7.4),'bars',ivy],[...O.at(7,7.4),'hedge',hedge],[...O.at(6.2,7.4),'hedge',hedge],[...H.at(-55.4,48.4)]]
 lines_(MAP,L,R,[[...H.at(-58.8,48.4),'hedge',hedge],[...H.at(-68,48.6),'hedge',hedge],[6790.6,7073,'bars',green],[6806.5,7076.6,'bars',ivy],[6826.8,7090.6,'bars',ivy],[6850.4,7120.6,'bars',ivy],[6862,7130.4,'bars',ivy],[6878,7134.8,'wall',{h:1.1}],[6878,7127.4,'wall',{h:1.1}],[...COTTAGE.at(-1,3)]],[[...COTTAGE.at(13.2,6.6),'wall',{h:1.1}],[6901,7120,'wall',{h:1.1}],[6904.8,7115.6]])
 for(let [K,d,o] of [[O,11,7.4],[O,8.2,7.4],[H,-55.4,48.4],[H,-58.8,48.4]])near(K,d,o,2,()=>K.pillar(d,o,2.3,WHITE,.5))
 for(let d of [-40,-22,-4,14,30])bench(H,d,53);plant(H,3,15,13,[-46,52],[-34,52.6],[-22.5,52],[-11,52.8],[1,52],[13,52.6],[25,52.2]);plant(MAP,3,13,11,[6857,7118],[6868,7124],[6842,7100.5])
}

// ================================================================ The Oval: white offices with green roofs
const WINDOW=[2.9,.5,.6,2.6],STOREY=3.5
// arched heads over the windows of the top floor, on the wall from p to q
function arches(p,q,N,y){
 let l=hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.floor(l/WINDOW[0]+.5)),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],r=Math.min(.56,l/n*WINDOW[1]*.5)
 for(let i=0;i<n;i++){let t=l*(i+.5)/n,arc=(r,o)=>Array.from({length:7},(_,k)=>[p[0]+u[0]*(t+r*cos(PI*k/6))+N[0]*o,y+r*sin(PI*k/6),p[1]+u[1]*(t+r*cos(PI*k/6))+N[1]*o]);M.level(0);M.face('trim',arc(r+.15,.03),[N[0],0,N[1]],0xdedbd0,8);M.face('trim',arc(r,.05),[N[0],0,N[1]],0x46545e,13)}}
const wing=(r,k={})=>({r,h:3*STOREY,f:3,roof:'flat',rim:.55,col:0x8a8f8e,cap:0xe6e3d8,wall:WHITE,base:PLINTH,win:WINDOW,...k}),cover=(r,at=3*STOREY,k={})=>({r:[r[0]+1.1,r[1]-1.1,r[2]+1.1,r[3]-1.1],y:at-.1,h:.5,f:1,win:0,wall:WHITE,roof:'hip',pitch:.6,over:.15,col:GREEN,tile:9,...k})
// string courses, arches and lanterns of a straight block; sides: the walls that stand free
function trimmed(K,[a,b,c,e],y,sides='o-o+d-d+'){
 for(let [s,p,q,n] of [['o-',[a,c],[b,c],[0,-1]],['o+',[a,e],[b,e],[0,1]],['d-',[a,c],[a,e],[-1,0]],['d+',[b,c],[b,e],[1,0]]])if(sides.includes(s)){let N=K.toWorld(...n);arches(K.at(...p),K.at(...q),N,y+2*STOREY+WINDOW[3]-.06)}
 for(let h of [2*STOREY-.12,3*STOREY-.2])slab(K,'trim',(a+b)/2,(c+e)/2,y+h,.18,b-a+.3,e-c+.3,0xe3dfd2,13)}
const lantern=(K,d,o,y)=>{slab(K,'shell',d,o,y,2.3,2,2,WHITE);for(let [w,l] of [[1.4,2.06],[2.06,1.4]])slab(K,'trim',d,o,y+.7,1.2,w,l,0x5d6a66,21);slab(K,'trim',d,o,y+2.2,.16,2.5,2.5,WHITE,13);let g=M.grid(...K.at(d,o),...K.toWorld(1,0));M.level(y);M.hip(g,-1.3,1.3,-1.3,1.3,2.36,1.5,GREEN,9)}
const entrance=(K,d,o,s,y)=>{M.level(y);glaze(K,[d-1.7,o],[d+1.7,o],[0,s],.05,2*STOREY+2.2,4,6);slab(K,'trim',d,o+s*.7,y+2.75,.2,4,1.5,WHITE,13);steps(K,[d,o],[0,s],y,4.6,.36,0x9a5a45);M.level(y)}
{
 const A=[-24,23.7,-19.5,-7.8],B=[30.5,71.6,-19.5,-7.8],C=[0,32,12,24],porch=(d,o0,o1)=>wing([d-5.4,d+5.4,o0,o1],{h:3*STOREY-.3,win:[3.6,.36,.75,2.55]})
 // each is built with its own roof, so that whichever square it stands in brings all of it
 const tower=(r,h)=>[wing(r,{h}),cover(r,h,{pitch:.8})],office=(r,sides,doors,panes,also,more)=>build(F,[wing(r),cover(r),...doors.map(d=>porch(d,-7.9,-6.3)),...also],y=>{
  trimmed(F,r,y,sides);lantern(F,(r[0]+r[1])/2,-13.65,y+3*STOREY+2.9);for(let d of doors)entrance(F,d,-6.3,1,y);M.level(y);for(let d of panes)glaze(F,[d-1.2,-19.5],[d+1.2,-19.5],[0,-1],.4,3*STOREY-.3,3,7);more?.(y)})
 office(B,'o-',[39,62.4],[39.31,61.33],tower([71.5,77.6,-17,-11.2],11.6))
 office(A,'o-d-',[-15.5,7.6],[-16.55,7.3],[{...wing([23.6,30.6,-17,-10.2],{h:5.2,f:1,win:[3.2,.44,1,3.4],rim:.4}),y:5}],y=>{
  slab(F,'shell',27.1,-13.6,y+4.86,.2,6.8,6.7,0xe3dfd2,13)
  // the wide arch under the bridge
  for(let [o,s] of [[-17,-1],[-10.2,1]]){let g=wallAt(F,[27.1,o],[0,s]),n=10,P=i=>{let x=-3.5+7*i/n;return [x,3.6+1.15*Math.sqrt(Math.max(0,1-(x/3.6)**2))]};for(let i=0;i<n;i++){let [a,b]=[P(i),P(i+1)];for(let t of [-1,1])M.face('trim',[M.at3(g,a[0],-.03,a[1]),M.at3(g,b[0],-.03,b[1]),M.at3(g,b[0],-.03,5.15),M.at3(g,a[0],-.03,5.15)],M.ahead(g,t),WHITE)}}})
 lines_(F,[[23.7,-16.6,'gate',{h:2.3,type:17,col:DARK}],[30.5,-16.6]])
 const annex=[.6,18.4,23.9,40.6];build(F,[...tower([38,44.2,11.2,17.6],11.4),wing([31.9,38.2,13.5,17],{h:7,f:2})])
 build(F,[wing(C),cover(C),wing(annex,{h:3*STOREY-.6,win:[4.4,.5,.3,2.6],col:0xe6e5df}),...tower([1.2,7.4,40.5,47],11.4),{...wing([-8.4,.1,15,23],{h:5.6,f:1,win:[3.2,.44,1,3.4],rim:.4}),y:4.9}],y=>{
  slab(F,'shell',-4.2,19,y+4.76,.2,8.4,7.9,0xe3dfd2,13);trimmed(F,C,y,'o-');lantern(F,16,18,y+3*STOREY+2.9);entrance(F,16,12,-1,y);for(let i=0;i<4;i++)for(let k=1;k<3;k++){let o=26+i*4.2,h=y+k*3.3;slab(F,'trim',19,o,h-.1,.16,1.5,3.2,WHITE,13);railing(F,[19.7,o-1.6],[19.7,o+1.6],h+.05);for(let s of [-1.6,1.6])railing(F,[18.4,o+s],[19.7,o+s],h+.05);M.level(y)}})
}
// a block between two bent lines of points, a and b, with a hipped roof along the middle
function bent(a,b,floors){
 let ring=[...a,...[...b].reverse()],n=a.length-1,mid=a.map((q,i)=>[(q[0]+b[i][0])/2,(q[1]+b[i][1])/2]),mix=(p,q,k)=>p.map((v,i)=>v+(q[i]-v)*k),area=Math.abs(ring.reduce((s,q,i)=>{let r=ring[(i+1)%ring.length];return s+q[0]*r[1]-r[0]*q[1]},0))/2
 let row=[floors,Math.round(area),ring,'',999,'local'],H=floors*STOREY;row.paint=WHITE
 row.draw=()=>{let g=ring.map(q=>gnd(...q)).sort((p,q)=>p-q),y=g[Math.floor(g.length*.7)]+.12,low=g[0]-y-1
  M.level(y);M.around(ring,(x,z,l,nx,nz,p,q)=>{M.strip('shell',x,z,l,nx,nz,low,.02,PLINTH);M.strip('shell',x,z,l,nx,nz,0,H,WHITE,l>1.6?4:8,l>1.6?WINDOW:NOWIN,.3,STOREY);for(let h of [H-STOREY-.12,H-.2])M.ledge(x,z,l,nx,nz,h,.18,.16,0xe3dfd2);M.strip('shell',x,z,l,nx,nz,H,H+.5,WHITE);if(l>1.6){arches(p,q,[nx,nz],y+H-STOREY+WINDOW[3]-.06);M.level(y)}})
  let up=(q,h)=>[q[0],y+h,q[1]],E=H+.35,R=H+3.4;M.level(0);let ridge=mid.map((q,i)=>i===0?mix(q,mid[1],.45):i===n?mix(q,mid[n-1],.45):q)
  for(let side of [a,b])for(let i=0;i<n;i++){let p=mix(side[i],mid[i],.06),q=mix(side[i+1],mid[i+1],.06),out=[side[i][0]-mid[i][0],8,side[i][1]-mid[i][1]];M.face('shell',[up(p,E),up(q,E),up(ridge[i+1],R)],out,GREEN,9);M.face('shell',[up(p,E),up(ridge[i+1],R),up(ridge[i],R)],out,GREEN,9)}
  for(let [i,j] of [[0,1],[n,n-1]])M.face('shell',[up(mix(a[i],mid[i],.06),E),up(mix(b[i],mid[i],.06),E),up(ridge[i],R)],[mid[i][0]-mid[j][0],4,mid[i][1]-mid[j][1]],GREEN,9)}
 ROWS.push(row)}
{ // Colinton House bends round the field; a lower block follows it towards the cottage
 bent([[6946.7,7058.7],[6947,7070.5],[6945.7,7076.4],[6943.7,7082.2],[6941.4,7087.5],[6938.5,7091.9],[6935,7096.5],[6930,7102]],[[6962.2,7058.3],[6962.7,7070],[6960,7077],[6957.3,7085.8],[6954.4,7092.4],[6950.5,7099.3],[6946,7105.2],[6940.6,7108.2]],3)
 bent([[6904.3,7114.5],[6909.7,7113.2],[6915,7111.2],[6921.6,7107.9]],[[6907,7128],[6914.4,7126.3],[6921.6,7123.6],[6927.1,7121.5]],2)
 for(let [x,z,turn,h] of [[6938,7110,-37,11.6],[6928.3,7118.7,-35.8,8]]){let K=frame(x,z,turn),r=[-3.4,3.4,-3.4,3.4];build(K,[wing(r,{h,f:h>10?3:2}),cover(r,h,{pitch:.8})])}
}
{ // the court between them: red brick with grey bands, bays and trees, and a white wall with bars along Protea Road
 lay(MAP,2,[[6946.5,7037],[7046,7036],[7044,7044],[7012,7072],[6970,7072],[6947,7058]],[[6963,7068],[7008,7068],[7004,7077],[6986,7093],[6955,7113],[6946,7106]],[[6946,7105],[6956,7112],[6930,7124],[6927,7122]]);lay(MAP,7,[[6880,7134],[6904,7117],[6907,7128],[6930,7123],[6931,7126],[6907,7131.4]])
 lay(MAP,2,[[7005,7074],[7016,7062],[7024,7070],[7013,7081]],[[6993.8,7018],[7000.4,7018],[7000.4,7038],[6993.8,7038]]);for(let d=-20;d<72;d+=12)lay(F,1,rect(d,d+.7,-7.6,10))
 bays(F,-10,30,10,-4.8);bays(F,46,68,-1.2,-4.6);bays(frame(...F.at(22,30),F.deg+90),-2,14,0,-4.8);bare(F,-24,78,-22,48);plant(F,3,8,7,[-19,3],[-13.4,8],[33.6,7],[50,8],[24.6,28])
 const bars={h:1.7,foot:.7,wall:WHITE,piers:3.6},front=[[6878,7134.8],[6888.4,7134.9],[6890,7134.8],[6907,7132.4],[6922,7129],[6936,7124],[6954,7116.2],[6971,7106.2],[6986,7094.4],[7008.4,7072.2],[7014.6,7066],[7030,7052.6],[7043.6,7043.6],F.at(75,-11.3)]
 lines_(MAP,front.slice(0,2).map((q,i)=>i?q:[...q,'bars',bars]),front.slice(2,10).map((q,i)=>i<7?[...q,'bars',bars]:q),front.slice(10).map((q,i)=>i<3?[...q,'bars',bars]:q));for(let i of [9,10])near(MAP,...front[i],2,()=>MAP.pillar(...front[i],2.4,WHITE,.6))
 // to the field: bars with a gate for people on foot between the blocks
 lines_(MAP,[[...F.at(-22.6,-7.9),'bars',{h:1.8}],[6946.9,7047,'gate',{h:1.8,type:17,col:DARK}],[6946.9,7049,'bars',{h:1.8}],[6946.9,7058.8]],[[6929.6,7115.6,'bars',{h:1.8}],[6933.8,7110.6]])
 near(F,6,4,8,()=>{for(let d of [2,11]){let g=F.level(d,8.8);slab(F,'trim',d,11.1,g-.3,.85,2.4,.9,0x9a5a45,20)}})
}

// ================================================================ into the squares
const within=(r,x,z,m=0)=>{let [d,o]=r[0].back(x,z);return d>r[1]-m&&d<r[2]+m&&o>r[3]-m&&o<r[4]+m},inside=(p,x,z)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const ours=(x,z)=>inside(GROUNDS,x,z)||inside(OVAL,x,z)||inside(OFFICES,x,z),free=(x,z,m)=>!BARE.some(r=>within(r,x,z,m))&&!inside(FIELD,x,z)
const middle=p=>p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]),bounds=p=>[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))]
// garden walls, a path and a drive of Melba Road (city/homes.js) that were made for the block that stood here before, so they go:
// the middle of each
const STRAY=[[6831.1,6881.9],[6852.4,6924.9],[6838,6897],[6830.5,6882.5],[6880.95,6944.9],[6878.4,6901.6],[6863.05,6869.3],[6862,6866.95],[6860,6867],[6864,6868.8],[6860.8,6860],[6865.35,6950.05],[6859.8,6886.6]],stray=(x,z)=>STRAY.some(p=>hypot(p[0]-x,p[1]-z)<.8)
;(CITY.local=CITY.local||[]).unshift((area,i,j,data)=>{if(area==='south')for(let b of data.homes||[]){
 let K=CITY.kit(b.O,b.U,{sparse:1}),mid=(p,q)=>K.at((p[0]+q[0])/2,(p[1]+q[1])/2)
 b.lines=b.lines.filter(l=>!stray(...mid(l[0],l.at(-1))));b.paved=b.paved.filter(r=>!stray(...mid([r[0],r[2]],[r[1],r[3]])))}})
const SQUARES=new Set(['13_13','13_14','14_13','14_14'])
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'&&area!=='claremont'||!SQUARES.has(i+'_'+j)||data.vineyard)return;data.vineyard=true
 let x0=i*500,z0=j*500,mine=(x,z)=>x>=x0&&x<x0+500&&z>=z0&&z<z0+500
 if(data.B)data.B=data.B.filter(b=>!ours(...middle(b[2])))
 for(let kind of ['walls','cars','lamps'])if(data[kind])data[kind]=data[kind].filter(r=>!ours(r[0],r[1])&&!stray(r[0],r[1]))
 if(data.trees)data.trees=data.trees.filter(r=>free(r[0],r[1],1.6)&&!PLANTED.some(t=>hypot(t[0]-r[0],t[1]-r[1])<4))
 if(area!=='south')return
 for(let b of ROWS)if(mine(...middle(b[2])))data.B.push(Object.assign([...b],{paint:b.paint,draw:b.draw}))
 while(data.ground.length<GROUND.length)data.ground.push([[],[]])
 CITY.carve(data.ground,[x0,z0,x0+500,z0+500],LAID.filter(([,p])=>{let b=bounds(p);return b[0]<x0+500&&b[2]>x0&&b[1]<z0+500&&b[3]>z0}));
 (data.trees??=[]).push(...PLANTED.filter(t=>mine(t[0],t[1])));(data.cars??=[]).push(...CARS.filter(c=>mine(c[0],c[1])))
 data.local=[...(data.local||[]),...PARTS.filter(p=>mine(p[0],p[1]))]})
}
