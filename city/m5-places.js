'use strict'
// Well-known places along the M5, modelled by hand: Kenilworth Centre and the shops of Access Park, the Red Cross War
// Memorial Children's Hospital, the observatory in Observatory, the coaches in the yards beside the Salt River, and the
// concrete barrier down the middle of the freeway.
// Outlines come from the map; fronts, roofs and proportions follow street and satellite pictures, which are not in the game.
// Heights are estimates. Loaded after city/fronts.js and before the page's own script, which paints the shop signs
// from CITY.shopNames; applied when the square of a building arrives.
{
const {grid,at3,face,box_,flat,around,strip,ledge,words,level,column,hip,opening,glazed,bar}=CITY.mason
const inside=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[u,v]=p[j];if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c}
const middle=p=>{let a=p.map(q=>q[0]),b=p.map(q=>q[1]);return [(Math.min(...a)+Math.max(...a))/2,(Math.min(...b)+Math.max(...b))/2]}
// n points evenly along a line of length l, no further than `gap` apart, as steps from its middle
const spread=(l,gap,fn)=>{let n=Math.max(1,Math.round(l/gap));for(let i=0;i<=n;i++)fn((i/n-.5)*l,i,n)}

// ================================================================ Kenilworth Centre, between Doncaster Road and Chichester
// Road: an open, dark parking level on columns all the way round, a cream parapet of ribbed concrete with cars on the deck
// behind it, and the shops as a grey block in the middle, with solar panels on most of the roof.
const CONCRETE=0xa9a498,CREAM=0xd3c9ae,SHADE=0x17181a,PANELS=0x9ea2a3,ROOF=0xc3c1b9,RED=0xb3231d
const DECK=4.7,PARAPET=6.1,HIGH=10.6
const SHOPS=[[9284,8013],[9346,8079],[9238,8193],[9176,8131],[9205,8096],[9187,8074],[9221,8045],[9238,8061],[9247,8050],[9240,8043],[9262,8023]]
const NORTH=[[9196.1,7962.4],[9241.4,7987.2],[9210.4,8016.5],[9231.8,8040.2],[9184.5,8083.6],[9161.5,8059.4],[9143,8076.6],[9122,8029]]
// solar panels on the roof: middle, length along Doncaster Road and across it
const SOLAR=[[9279,8071,24,16],[9293,8053,17,20],[9262,8097,14,18],[9247,8112,30,12],[9226,8134,30,18],[9208,8118,16,12],[9236,8160,34,9],[9209,8165,9,14],[9304,8088,17,12],[9216,8089,20,10]]
const rib=(x,z,nx,nz,y0,y1,w,out,colour)=>block(store('trim',x,z),x+nx*out/2,z+nz*out/2,Y+y0,y1-y0,w,out,nx,nz,C3(colour),8,.3,false)
let Y=0
const ground=y=>{Y=y;level(y)}
function wing(p,y0,y1,colour,top){around(p,(x,z,l,nx,nz)=>{strip('shell',x,z,l,nx,nz,y0,y1,colour,21);ledge(x,z,l,nx,nz,y1-.35,.5,.18,0xdadbd8)});flat(p,y1-.05,top)}
function kenilworth(p){
 ground(gnd(9318,8020)+.1)
 around(p,(x,z,l,nx,nz)=>{
  let low=gnd(x+nx*2,z+nz*2)-Y,round=Math.hypot(x-9378,z-8064)<24 // the round ramp at the corner of the two roads
  strip('shell',x,z,l,nx,nz,low-3,3.75,SHADE);strip('shell',x,z,l,nx,nz,low-3,low+.25,CONCRETE)
  ledge(x,z,l,nx,nz,3.7,.85,.55,CONCRETE)
  if(l>1.4){let n=Math.max(1,Math.round(l/8.4));for(let i=0;i<=n;i++){let t=(i/n-.5)*(l-.7);rib(x+t*nz,z-t*nx,nx,nz,low-1,3.75,.6,.5,CONCRETE)}
   ledge(x,z,l-.6,nx,nz,low+.25,.65,.3,0x8f8b80)}
  // ribs down the parapet, close enough to read as folds from the street
  strip('shell',x,z,l,nx,nz,4.5,PARAPET,CREAM);if(!round)spread(l-.3,.95,t=>rib(x+t*nz,z-t*nx,nx,nz,4.55,PARAPET-.12,.42,.16,CREAM));ledge(x,z,l,nx,nz,PARAPET-.14,.2,.3,0xe2dac3)
  // the back of the parapet, seen from the deck
  if(round){strip('shell',x,z,l,nx,nz,PARAPET,9.2,0x8d9193);ledge(x,z,l,nx,nz,9,.3,.25,0xd9d9d4);ledge(x,z,l,nx,nz,6.5,.25,.2,0xd9d9d4)}})
 flat(p,DECK,0x6f7072)
 wing(SHOPS,DECK,HIGH,PANELS,ROOF);wing(NORTH,DECK,8.8,0xbfbdb4,0xcfcdc5)
 let f=grid(9240,8080,.7071,-.7071) // a runs up Doncaster Road, b towards Chichester Road
 for(let [x,z,l,w] of SOLAR){let [a,b]=f.back(x,z);for(let k=0;k<w/2.2;k++){let c=b-w/2+1.1+k*2.2,q=[[a-l/2,c-.95,.02],[a+l/2,c-.95,.02],[a+l/2,c+.95,.4],[a-l/2,c+.95,.4]].map(([u,v,h])=>at3(f,u,v,HIGH+h));face('shell',q,[0,1,0],0x1c2740,15)}}
 // plant on the roof: vents and cooling units in white boxes
 for(let i=0;i<34;i++){let k=(i*.618)%1,m=(i*.414+.3)%1,x=9176+k*168,z=8018+m*170;if(inside(x,z,SHOPS)&&!SOLAR.some(([u,v,l,w])=>{let [a,b]=f.back(x,z),[c,d]=f.back(u,v);return Math.abs(a-c)<l/2+2&&Math.abs(b-d)<w/2+2}))box_('shell',f,...f.back(x,z),HIGH-.1,2+2*k,1.2+m,1.6+m,0xe4e3dd)}
 // the car ports over the bays along Doncaster Road carry panels as well
 for(let i=0;i<9;i++){let [a,b]=f.back(9367-i*9.6,8076+i*8.7);if(!inside(...f.at(a,b),p))continue;box_('trim',f,a,b,DECK,.16,2.7,.16,0x8b8f90);face('shell',[at3(f,a-4.6,b-2.4,DECK+2.6),at3(f,a+4.6,b-2.4,DECK+2.6),at3(f,a+4.6,b+2.4,DECK+3.1),at3(f,a-4.6,b+2.4,DECK+3.1)],[0,1,0],0x1c2740,15)}
 // the way in from Chichester Road: a red canopy, and the red tower with its sign
 let g=grid(9309,8019,.854,.52);box_('shell',g,0,1.4,3.9,27,1,5.4,RED);for(let a of [-12.5,-4.2,4.2,12.5])box_('trim',g,a,-1,-1,.45,5,.45,0xd8d5cc)
 let t=grid(9286,8006,.854,.52);box_('shell',t,0,0,-1,3.6,15.5,3.6,RED);t=grid(...t.at(0,-1.68),t.ux,t.uz);words('K',t,0,11.4,2.8,2.8);words('KENILWORTH',t,0,8.2,3.3,.5);words('CENTRE',t,0,7.5,3.3,.5)
 for(let [k,q] of [[2,.24],[1,.42]]){let [x,z]=SHOPS[k-1],[u,v]=SHOPS[k],l=Math.hypot(u-x,v-z);words('KENILWORTH CENTRE',grid(x+(u-x)*q,z+(v-z)*q,(u-x)/l,(v-z)/l),0,8.7,17,1.5,'#c62a22')}}

// ================================================================ the main building of the observatory: a white house of one storey in
// the shape of an H, with a porch on four columns towards the round lawn
const WHITE=0xf0eee6,TRIM=0xdcd8cc,SLATE=0x8f9391
function observatory(p){
 const f=grid(8535,2046.8,-1,0) // a runs west, b north from the front of the porch
 ground(gnd(8535,2052)+.35);const EAVES=4.7
 around(p,(x,z,l,nx,nz)=>{
  let [,b]=f.back(x,z),porch=b<2.4&&Math.abs(x-8535)<4.6
  if(porch)return
  strip('shell',x,z,l,nx,nz,-2,EAVES,WHITE);ledge(x,z,l,nx,nz,0,.45,.12,TRIM);ledge(x,z,l,nx,nz,EAVES-.5,.5,.3,TRIM);ledge(x,z,l,nx,nz,EAVES+.35,.22,.2,TRIM);strip('shell',x,z,l,nx,nz,EAVES,EAVES+.5,WHITE)
  if(l<2.6)return;let n=Math.max(1,Math.round(l/3.3));for(let i=0;i<n;i++){let t=((i+.5)/n-.5)*l;opening(x+t*nz,z-t*nx,1,1.1,2.2,nx,nz,TRIM,{round:false,rim:.14,nxw:2,nyw:4})}})
 flat(p,EAVES+.1,SLATE)
 // low roofs over the two wings and the middle, behind the parapet
 for(let [a0,a1,b0,b1] of [[11.7,22.2,-7.1,20.8],[-21.2,-11.3,-7.4,20.7]])hip(f,a0+.6,a1-.6,b0+.6,b1-.6,EAVES+.1,1.7,0xc9ccc8,12)
 hip(f,-11.3,11.7,3,15,EAVES+.1,1.6,0xc9ccc8,12)
 // the porch
 strip('shell',8535,2044.3,8.8,0,1,-.4,EAVES,WHITE);opening(8535,2044.32,.05,1.7,3,0,1,TRIM,{round:false,glass:false,dark:0x2f4a3c})
 for(let k of [-1,1])opening(8535+k*2.9,2044.32,1,1,2.2,0,1,TRIM,{round:false,rim:.14})
 box_('shell',f,0,1.25,-1.2,9.4,1.25,3.1,TRIM);for(let i=0;i<2;i++)box_('trim',f,0,-.55-.35*i,-1.2,9.4,1.05-.16*(i+1),.4,TRIM)
 for(let a of [-3.7,-1.35,1.35,3.7])column(f,a,.35,.05,3.75,.3,WHITE,12)
 box_('shell',f,0,1.25,3.75,8.9,.85,2.7,WHITE);box_('trim',f,0,1.2,4.5,9.4,.18,3.1,TRIM)
 face('shell',[at3(f,-4.6,-.05,4.68),at3(f,4.6,-.05,4.68),at3(f,0,-.05,6.3)],[0,0,1],WHITE)
 for(let k of [-1,1])face('shell',[at3(f,k*4.8,-.3,4.66),at3(f,k*4.8,3,4.66),at3(f,0,3,6.42),at3(f,0,-.3,6.42)],[-k,2.7,0],0xc9ccc8,12)}

// ================================================================ the sign of the children's hospital where its drive leaves Klipfontein Road
function hospitalSign(){
 ground(gnd(9613,4207));let f=grid(9613,4207,.80,.60);box_('trim',f,0,.2,-.5,9.4,2.3,.4,0xf0eee8);box_('trim',f,0,.2,1.8,9.8,.14,.6,0xa9694b);for(let a of [-4.9,4.9])box_('trim',f,a,.2,-.5,.6,2.9,.6,0xa9694b,18)
 furniture.push([...f.at(-4.9,.2),...f.at(4.9,.2),.3,false]);let t=grid(...f.at(0,.12),f.ux,f.uz);words('RED CROSS WAR MEMORIAL',t,0,1.35,7.8,.42,'#b3231d');words("CHILDREN'S HOSPITAL",t,0,.8,7,.46,'#26313a')}

// ================================================================ the ground beside a building: the pad where the helicopter lands at the hospital
function helipad(){
 let x=9677,z=4269,r=.52;ground(gnd(x,z)+.12);let f=grid(x,z,Math.cos(r),Math.sin(r)),q=(a,b,y,colour)=>face('trim',[[-a,-b],[a,-b],[a,b],[-a,b]].map(p=>at3(f,...p,y)),[0,1,0],colour)
 q(10,10,0,0xe9e7e1);q(7,2.3,.03,0xd46a2a);q(2.3,7,.05,0xd46a2a)}

// ================================================================ the middle of the freeway north of Settlers Way: a concrete barrier with lamps on both sides
const half=(name,least)=>CITY.areas.find(a=>a.name==='east').R.filter(r=>r[0]===name&&r[3]&&len(r[2])>least)
const len=p=>{let s=0;for(let i=1;i<p.length;i++)s+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return s}
const nearest=(x,z,p)=>{let best=[1e9];for(let i=1;i<p.length;i++){let [a,b]=p[i-1],[u,v]=p[i],dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1))),X=a+t*dx,Z=b+t*dz,d=Math.hypot(X-x,Z-z);if(d<best[0])best=[d,X,Z]}return best}
let barrier=null
function middleLine(){ // [x, z, lamp?] every 4 m, in runs
 if(barrier)return barrier;barrier=[]
 for(let [name,least] of [['Black River Parkway',1000],['Settlers Way',900]]){
  let [A,B]=half(name,least).map(r=>r[2]);if(!B)continue;let run=[],k=0,total=len(A),at=0
  for(let i=1;i<A.length;i++){let [a,b]=A[i-1],[u,v]=A[i],l=Math.hypot(u-a,v-b)
   while(at<=l){let x=a+(u-a)*at/l,z=b+(v-b)*at/l,[d,X,Z]=nearest(x,z,B),q=[(x+X)/2,(z+Z)/2]
    if(d>12&&d<22&&!CITY.deckNear?.(...q)){run.push([...q,k%10===0]);k++}else if(run.length){if(run.length>2)barrier.push(run);run=[]}
    at+=4}
   at-=l}
  if(run.length>2)barrier.push(run)}
 return barrier}
const GREY=0xa39d90
function stretch(run,i,j){ // from point i to point j of one run
 for(let k=i;k<j;k++){
  let [x,z,lamp]=run[k],[u,v]=run[k+1],l=Math.hypot(u-x,v-z),nx=(v-z)/l,nz=-(u-x)/l,g=gnd(x,z),h=gnd(u,v),P=(e,o,y)=>[(e?u:x)+nx*o,(e?h:g)+y,(e?v:z)+nz*o]
  if(roadAt(x,z)[0]<.6||roadAt(u,v)[0]<.6)continue // where a loop joins, the strip in the middle ends
  for(let s of [-1,1]){face('trim',[P(0,s*.32,-.4),P(1,s*.32,-.4),P(1,s*.32,.12),P(0,s*.32,.12)],[nx*s,0,nz*s],GREY);face('trim',[P(0,s*.32,.12),P(1,s*.32,.12),P(1,s*.14,.85),P(0,s*.14,.85)],[nx*s,.25,nz*s],GREY)}
  face('trim',[P(0,-.14,.85),P(1,-.14,.85),P(1,.14,.85),P(0,.14,.85)],[0,1,0],0xb7b1a4);furniture.push([x,z,u,v,.3,false])
  if(lamp){let H=11.5;block(store('trim',x,z),x,z,g+.8,H,.17,.17,nx,nz,C3(0x7f8486),8,.3,false)
   for(let s of [-1,1]){bar([x,g+H+.6,z],[x+nx*s*2.6,g+H+1.1,z+nz*s*2.6],.1,0x7f8486);block(store('trim',x,z),x+nx*s*2.9,z+nz*s*2.9,g+H+1.02,.16,.36,.9,nx,nz,C3(0xd8d8d2),8,.3)}}}}

// ================================================================ the yards beside the Salt River: what the map has there as rows of narrow houses are
// coaches standing on the tracks. Silver ones with yellow ends, the new blue ones, and brown ones that are out of use.
const LONG=18.8,PAINT=[[0x9da1a2,0xd6a52b,777],[0x9da1a2,0xd6a52b,777],[0x3366a8,0xe6e8e8,357],[0x7a5240,0x7a5240,532]]
let sidings=null
const nearTrack=(x,z,most)=>{ // the nearest track that no train uses: which one, how far along, and the point and direction there
 if(!sidings){let near=p=>p.some(([x,z])=>x>8080&&z<1530),used=[];(function find(o){if(Array.isArray(o)&&Array.isArray(o[0])&&typeof o[0][0]==='number')used.push(o);else if(o&&typeof o==='object')Object.values(o).forEach(find)})(CITY.rails.ways);used=used.filter(near)
  sidings=CITY.rails.tracks.map(t=>t[1]).filter(near).filter(p=>!used.some(q=>p.every(([x,z])=>nearest(x,z,q)[0]<1.5)));sidings.used=used}
 let best=[most];sidings.forEach((p,n)=>{for(let i=1,s=0;i<p.length;i++){let [a,b]=p[i-1],[u,v]=p[i],l=Math.hypot(u-a,v-b)||1,t=Math.max(0,Math.min(1,((x-a)*(u-a)+(z-b)*(v-b))/l/l)),X=a+t*(u-a),Z=b+t*(v-b),d=Math.hypot(X-x,Z-z);if(d<best[0])best=[d,n,s+t*l,X,Z,(u-a)/l,(v-b)/l];s+=l}})
 return best.length>1&&!sidings.used.some(q=>nearest(best[3],best[4],q)[0]<2.7)?best:null}
function coach(x,z,ux,uz,[side,end,frame]){
 ground(gnd(x,z)+.27);let f=grid(x,z,ux,uz),n=[-uz,ux]
 box_('shell',f,0,0,.5,LONG-.5,.5,2.2,0x2c2e30);for(let a of [-6.4,6.4])box_('trim',f,a,0,-.3,2.9,1.05,2,0x1c1d1e)
 for(let k of [-1,1]){let [X,Z]=f.at(0,k*1.38),[u,v]=[n[0]*k,n[1]*k];strip('shell',X,Z,LONG,u,v,1,1.85,side);strip('shell',X,Z,LONG,u,v,2.72,3.3,side);panel(store('shell',X,Z),X,Z,Y+1.85,Y+2.72,LONG,u,v,C3(0x1d262d),[1.57,.2,.05,0],[22,.3,frame,0],.87)
  let [E,G]=f.at(k*LONG/2,0);strip('shell',E,G,2.76,ux*k,uz*k,1,3.3,end);panel(store('trim',E,G),E+ux*k*.03,G+uz*k*.03,Y+2,Y+2.85,2.1,ux*k,uz*k,C3(0x1d262d),[.7,.04,.05,0],[22,.3,111,0],.85)
  face('shell',[at3(f,-LONG/2,k*1.4,3.28),at3(f,LONG/2,k*1.4,3.28),at3(f,LONG/2,k*.85,3.72),at3(f,-LONG/2,k*.85,3.72)],[n[0]*k,1.2,n[1]*k],0xb4b7b4)
  face('shell',[at3(f,k*LONG/2,-1.4,3.28),at3(f,k*LONG/2,1.4,3.28),at3(f,k*LONG/2,.85,3.72),at3(f,k*LONG/2,-.85,3.72)],[ux*k,0,uz*k],end)}
 face('shell',[at3(f,-LONG/2,-.85,3.72),at3(f,LONG/2,-.85,3.72),at3(f,LONG/2,.85,3.72),at3(f,-LONG/2,.85,3.72)],[0,1,0],0xc0c2be)}
const BRIDGE=[[8472,1207],[8491,1200],[8510,1194]] // a train that stood on the bridge over the river
function yards(data,mine){
 let here=[],out=[]
 for(let b of data.B){
  let [x,z]=middle(b[2]);if(z>1530||b.draw||b[3]||b[5]==='roof'||b[1]>260){out.push(b);continue}
  let wide=1e9,long=0;b[2].forEach(([a,c],i)=>{let [u,v]=b[2][(i+1)%b[2].length],l=Math.hypot(u-a,v-c);if(l<1)return;let e=b[2].map(q=>(q[0]-a)*(u-a)/l+(q[1]-c)*(v-c)/l),o=b[2].map(q=>(q[0]-a)*(v-c)/l-(q[1]-c)*(u-a)/l),w=[Math.max(...e)-Math.min(...e),Math.max(...o)-Math.min(...o)].sort((p,q)=>p-q);if(w[0]<wide)[wide,long]=w})
  if(wide>4.5||!nearTrack(x,z,4)&&!(nearTrack(x,z,9)&&long>8)){out.push(b);continue}
  if(long>7)here.push([x,z,long])}
 for(let [x,z] of BRIDGE)if(mine(x,z))here.push([x,z,LONG])
 let taken=[];for(let [x,z,long] of here.sort((p,q)=>q[2]-p[2])){
  let t=nearTrack(x,z,4.5);if(!t)continue;let n=Math.max(1,Math.round(long/19.2))
  for(let i=0;i<n;i++){let o=(i-(n-1)/2)*19.4,c=n>1?nearTrack(t[3]+t[5]*o,t[4]+t[6]*o,4.5):t;if(!c||taken.some(q=>q[1]===c[1]?Math.abs(q[2]-c[2])<LONG+.5:Math.hypot(q[3]-c[3],q[4]-c[4])<3))continue
   taken.push(c);let [,,,X,Z,u,v]=c,k=Math.abs(Math.sin(c[1]*12.9898)*43758.5453)%1,p=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[X+a*u*LONG/2-b*v*1.4,Z+a*v*LONG/2+b*u*1.4]),b=[1,53,p,'',0,'yes'];b.paint=b.wall=PAINT[k*4|0][0];b.route=true;b.draw=()=>coach(X,Z,u,v,PAINT[k*4|0]);out.push(b)}}
 data.B=out}

// ================================================================ fronts of places that people know, and of buildings whose use the map tells
const plain={look:'late',brick:false,flat:true,rails:false}
const SHOP={...plain,floors:1,high:5.4,wall:0x8a9194,trim:0x6d7478,board:0x25282a,slab:0x2a2c2e,kind:0,top:.6,dark:1,cover:'posts',unit:9,faces:(x,z,nx,nz)=>![3,5].some(d=>houseAt(x+nx*d,z+nz*d))}
const FRONTS=[ // a point in the building, and what it looks like
 [9510,7942,{...SHOP,shops:['ASICS','Sneaker Factory','Sole Connection','Puma','Factorie','Falco Milano','Street Fever']}],
 [9616,7990,{...SHOP,shops:['Adidas Outlet','Levi\'s','Nike Factory Store','Cotton On','Reebok','Mr Price','Under Armour','Crocs','JAM Clothing']}],
 [9678,7926,{...SHOP,wall:0xa58d7c,shops:['Cape Union Mart','Footgear','Nino\'s','Salomon','Decor Lab','Mega']}],
 [9642,7871,{...SHOP,shops:['Chateau Gateaux','Chicken Run','Luggage']}],
 [9467,7994,{...SHOP,shops:['Hi-Tec','PostNet','Lovisa']}],
 [9461,7913,{...SHOP,high:6,wall:0xd9d8d2,shops:['Food Lover\'s Market','Pick n Pay Clothing','Shen Sports']}],
 [9370,7935,{...plain,floors:2,high:4.4,wall:0xb9bab6,trim:0x55595b,kind:3,bay:4,frac:.9,dark:1,shops:false}],
 [9545,7888,{...plain,floors:1,high:6.5,wall:0x6f6d64,kind:0,shops:false}],
 // Belvedere Road, by the corner of Wyndover Road: white upper floor over a row of shops, and the black one across the street
 [9128,6782,{...plain,floors:2,high:3.7,wall:0xf0eee7,trim:0x8fa2ad,roof:0x8a4a36,flat:false,kind:1,bay:3.6,frac:.42,sill:1,head:2.4,dark:1,cover:'posts',board:0xf0eee7,slab:0xe9e6dc,on:['Belvedere Road','Milldene Avenue'],shops:['Edo Sushi','Snoekies','Chaos Computers','Nice \'N Spicy']}],
 [9150,6808,{...plain,floors:3,high:3.9,wall:0x2b2e30,trim:0x1c1e20,kind:3,bay:4.6,frac:.9,sill:.5,head:3.5,dark:1,top:.7,cover:0,board:0x2b2e30,on:['Belvedere Road'],shops:['Seattle Coffee Co','Architects','Gym']}],
 [9083,6806,{...plain,floors:1,high:5.4,wall:0xddd9cd,trim:0xc9c4b5,kind:0,top:.8,board:0x1f1c18,slab:0xcfcabb,on:['Belvedere Road'],shops:['Spirit O Sphere','Spirit O Sphere','Harrington\'s','Dry Cleaners']}],
 [9065,6817,{...plain,floors:1,high:5.2,wall:0xb5b3ac,trim:0x9a9c9c,kind:0,top:.3,board:0xb2302a,slab:0x8d8f8e,on:['Belvedere Road'],shops:['Belvedere Cafe','Carpets']}],
 [9054,6828,{...plain,look:'main',flat:false,floors:1,high:3.4,wall:0xe8e4d8,trim:0x3d7a34,roof:0x5b5f62,kind:0,board:0x27337a,on:['Belvedere Road'],shops:['Pharmacy']}],
 // Red Cross War Memorial Children's Hospital
 [9434,4246,{...plain,floors:10,high:3.5,wall:0xd9d0ba,trim:0xc7bda6,kind:3,bay:3.4,frac:.86,sill:1,head:2.6,dark:1,top:1.6,shops:false}]]
const LOOKS={
 industrial:(k,area,n)=>({...plain,floors:1,high:area>700?6.5:5,wall:[0xb8b9b4,0xd8d3c4,0x9aa3a6,0xa9694b,0xc9c4b4,0xe2dfd6][k*6|0],brick:k*6>=3&&k*6<4,kind:n>1&&area<1500?1:0,top:.6,shops:false}),
 retail:(k,area,n)=>({...plain,floors:Math.min(2,Math.max(1,n)),high:4.2,wall:[0xd9d6cc,0xb9bab6,0xcfc4ae,0x9b9da0][k*4|0],kind:n>1?3:0,bay:4,frac:.85,top:.9,shops:false}),
 office:(k,area,n)=>({...plain,floors:Math.max(1,n),high:3.4,wall:[0xe5e1d8,0xc9c7c2,0xb7aea1,0xa9694b][k*4|0],brick:k*4>=3,kind:3,bay:3.6,frac:.88,shops:false}),
 hospital:(k,area,n)=>({...plain,floors:Math.max(1,Math.min(4,n)),high:3.6,wall:[0xf0eee8,0xe9e6dc,0xf4f2ec][k*3|0],trim:0xc9ccca,kind:1,bay:3.1,frac:.5,top:.5,dark:0,shops:false}),
 school:(k,area,n)=>({look:'flats',rails:false,floors:Math.max(1,Math.min(3,n)),high:3.3,brick:k<.45,wall:k<.45?[0x9a5a42,0xa9694b][k*4|0]:[0xf1ede3,0xe6dcc6,0xdfd6c4][k*3|0],kind:1,bay:2.8,frac:.62,flat:area>500,shops:false})}

const named=FRONTS.flatMap(([,,f])=>f.shops||[])
CITY.shopNames=[...new Set([...(CITY.shopNames||[]),...named])];CITY.signColours??={};for(let n of named)CITY.signColours[n]??=['#25282a','#f4f4f0']

// ================================================================
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='east')return
 const mine=(x,z)=>x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500,add=(x,z,r,fn)=>{if(mine(x,z))(data.local??=[]).push([x,z,r,fn])}
 let mark=(name,floors,paint,draw)=>{let b=data.B.find(b=>b[3]===name);if(!b||b.draw)return;b[0]=floors;b.paint=paint;delete b.front;b.draw=()=>draw(b[2]);return b}
 mark('Kenilworth Centre',3,CREAM,kenilworth);mark('South African Astronomical Observatory',2,WHITE,observatory)
 for(let [x,z,front] of FRONTS)if(x>i*500-150&&x<i*500+650&&z>j*500-150&&z<j*500+650){let b=data.B.find(b=>!b.draw&&!b.front&&inside(x,z,b[2]));if(b){b.front=front;b[0]=front.floors;b.wall=b.paint=front.wall}}
 for(let b of data.B){let look=!b.draw&&!b.front&&LOOKS[b[5]];if(!look||b[1]<90)continue;let q=b[2][0],k=Math.abs(Math.sin(q[0]*12.9898+q[1]*78.233)*43758.5453)%1;b.front=look(k,b[1],b[0]||1);b[0]=b.front.floors;b.wall=b.paint=b.front.wall}
 data.B=data.B.filter(b=>!(b[1]<100&&[[9367,7990],[9302,7953]].some(q=>Math.hypot(middle(b[2])[0]-q[0],middle(b[2])[1]-q[1])<6))) // canopies in the car park
 if(i<18&&j<4)yards(data,mine)
 add(9677,4269,16,helipad);add(9613,4207,8,hospitalSign)
 for(let run of middleLine())for(let k=0;k<run.length-1;k+=15){let e=Math.min(run.length-1,k+15);let [x,z]=run[Math.min(run.length-1,k+7)];add(x,z,36,()=>stretch(run,k,e))}})
}
