'use strict' // keeps the names of the functions below out of the game's own
// The player's garage: the first three of the ten lock-up garages off Worcester Road in Sea Point, with their yard. The row, the brown
// slatted doors between grey piers, the brick paving, the low wall with its black railing and the sliding gate are as in street
// pictures of September 2026. That three of them are one garage with a wide door is made up. This file draws what stands still.
// city/home-garage.js moves the doors and the gate, and city/garage.js keeps the cars in it.
CITY.homeGarage=(()=>{
const O=[253.7,-54.4],U=[.5812,-.8137],N=[.8137,.5812] // u runs along the row from the street, n out of the doors to the yard
const at=(u,n)=>[O[0]+u*U[0]+n*N[0],O[1]+u*U[1]+n*N[1]],back=(x,z)=>[(x-O[0])*U[0]+(z-O[1])*U[1],(x-O[0])*N[0]+(z-O[1])*N[1]]
const way=(a,b)=>[a*U[0]+b*N[0],a*U[1]+b*N[1]]
const ONE=3.097,LONG=10*ONE,HOME=3*ONE,DEEP=-6.55,SET=-.3,HIGH=2.2 // width of one, length of the row and of the player's part, the back wall, how far back the doors are and how high
const DOORS=[[.4,5.9],[6.5,8.95]] // of the player's garage, from and to
const FRONT=-9.2,GATE=[.3,5.8],SIDE=9.6 // the wall along the street, the gate in it, and where the wall turns back to the flats
const GREY=0xb9b8b4,INNER=0xe2ded4,BROWN=0x4a3428,BLACK=0x1b1c1e

function walls(from,to,top,home){
 const s=(k,u,n)=>store(k,...at(u,n)),low=Math.min(...[from,to].flatMap(u=>[0,DEEP].map(n=>gnd(...at(u,n)))))-.4
 // a wall seen from one side, from a to b along the row or across it
 const face=(kind,u0,n0,u1,n1,y0,y1,out,col,type=8)=>{let [x,z]=at((u0+u1)/2,(n0+n1)/2);panel(s(kind,(from+to)/2,-3),x,z,y0,y1,hypot(u1-u0,n1-n0),...way(...out),C3(col),NOWIN,[type,.3,0,.2])}
 const box_=(u0,u1,n0,n1,y0,y1,col,type=8)=>{let [x,z]=at((u0+u1)/2,(n0+n1)/2);block(s('shell',(from+to)/2,-3),x,z,y0,y1-y0,u1-u0,n1-n0,...N,C3(col),type,.3)}
 box_(from,to,DEEP,0,top-.22,top,GREY) // the roof
 box_(from,to,DEEP,DEEP+.2,low,top-.2,GREY)
 box_(from,from+.2,DEEP+.2,0,low,top-.2,GREY);box_(to-.2,to,DEEP+.2,0,low,top-.2,GREY)
 const doors=home?DOORS:Array.from({length:Math.round((to-from)/ONE)},(_,i)=>[from+i*ONE+.36,from+(i+1)*ONE-.36])
 let u=from+.2
 for(let [a,b] of [...doors,[to-.2,to-.2]]){box_(u,a,SET,0,low,top-.2,GREY);u=b}
 for(let [a,b] of doors){let g=Math.max(gnd(...at(a,0)),gnd(...at(b,0)))
  box_(a,b,SET,0,g+HIGH,top-.2,GREY)
  if(!home)face('shell',a,SET+.04,b,SET+.04,low,g+HIGH,[0,1],BROWN,6)
  else for(let n of [SET+.01])addWay(at(a,n),at(b,n),true)
  let [x,z]=at(b+(home?.27:.36),.05);if(home||Math.round(a/ONE)%2)shape(ball,0xf3ead2,x,HIGH+.3,z,.24,.28,.24)}
 if(!home)return
 // the inside: pale walls in front of the grey ones, a strip light, a workbench, shelves with paint and oil, and tyres
 const D=DEEP+.21,T=top-.23
 face('trim',from+.21,D,to-.21,D,low,T,[0,1],INNER);face('trim',from+.21,D,from+.21,SET,low,T,[1,0],INNER);face('trim',to-.21,D,to-.21,SET,low,T,[-1,0],INNER)
 const thing=(u,n,y,w,d,h,col,type=13)=>{let [x,z]=at(u,n),g=gnd(x,z);block(s('trim',u,n),x,z,g+y,h,w,d,...N,C3(col),type,.4)}
 for(let u of [3,7.7]){thing(u,-4.7,2.52,.16,2,.06,0xffffff);thing(u,-4.7,2.57,.05,1.6,.3,0x8d9092)}
 const E=.21,m=-3.9 // along the wall to the street
 thing(E+.28,m,.84,.52,3.4,.06,0x8a6a48);for(let n of [-1.6,0,1.6])thing(E+.28,m+n,-.05,.46,.1,.9,0x5a4632);thing(E+.28,m,.25,.46,3.2,.04,0x5a4632)
 thing(E+.25,m+1.1,.9,.3,.5,.22,0xb3261e);thing(E+.3,m+.35,.9,.18,.18,.2,0x2c4d6e);thing(E+.22,m-1.2,.9,.2,.3,.34,0x3a3d40)
 thing(E+.14,m,1.75,.26,3.2,.04,0x5a4632);for(let i=0;i<9;i++)thing(E+.14,m-1.35+i*.33,1.79,.19,.2,.15+.12*hash(i,4),[0xd8d2c4,0x2f6b8f,0xc0392b,0xe0a63b,0x3c3f43][i%5])
 for(let [u,n,k] of [[8.72,D+.36,4],[.62,-1.3,3]])for(let i=0;i<k;i++){let [x,z]=at(u,n);pole(0x17181a,x,.11+i*.22,z,.62,.2,.62);pole(0x9a9da0,x,.215+i*.22,z,.3,.012,.3)}
 const line=(u0,n0,u1,n1,r=.05)=>furniture.push([...at(u0,n0),...at(u1,n1),r,false])
 for(let l of [[0,DEEP,HOME,DEEP],[0,DEEP,0,0],[HOME,DEEP,HOME,0],[0,-.1,.35,-.1],[5.95,-.1,6.45,-.1],[9,-.1,HOME,-.1],[.6,-5.6,.6,-2.2],[.62,-1.3,.62,-1.3,.3],[8.72,D+.36,8.72,D+.36,.3]])line(...l)}

function yard(){
 // the bushes of the houses beside the row, which are laid out by now, stay clear of its walls, or they would show inside
 for(let i=yardPlants.length;i--;){let [x,z,k]=yardPlants[i],[u,n]=back(x,z),r=k*.75;if(u>-r&&u<LONG+r&&n>DEEP-r&&n<r)yardPlants.splice(i,1)}
 // what lies there: worn tan bricks in the yard, and concrete in the garage
 const sheet=(ground,...quads)=>overlay(quads.flatMap(([u0,u1,n0,n1])=>[[u0,n0],[u1,n0],[u1,n1],[u0,n0],[u1,n1],[u0,n1]].flatMap(p=>at(...p))),GROUND[ground])
 sheet(22,[FRONT,0,-7.9,0],[FRONT,31,0,8.35],[FRONT,2.65,8.35,SIDE],[-12,FRONT,GATE[0]-.3,GATE[1]+.3]);sheet(14,[.2,HOME-.2,DEEP+.2,0])
 // a low brick wall with a railing on it. The neighbour's own wall ends where this one begins
 const run=(a,b)=>{let l=hypot(b[0]-a[0],b[1]-a[1]),t=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=Math.max(1,Math.round(l/2.4)),O=way(t[1],-t[0])
  for(let i=0;i<n;i++){let p=k=>at(a[0]+t[0]*l*k/n,a[1]+t[1]*l*k/n),A=p(i),B_=p(i+1),[x,z]=p(i+.5),g=(gnd(...A)+gnd(...B_))/2,w=l/n
   block(store('shell',x,z),x,z,g-.3,.85,w+.01,.23,...O,C3(0x9a5a42),20,.6);block(store('trim',x,z),x,z,g+.55,.06,w+.01,.29,...O,C3(0x8a4f3b),13)
   for(let s of [-1,1])panel(store('rail',x,z),x,z,g+.6,g+1.75,w,s*O[0],s*O[1],C3(BLACK),NOWIN,[17,.3,0,0])
   let [X,Z]=A;block(store('trim',X,Z),X,Z,g+.5,1.32,.07,.07,...O,C3(BLACK),13)}
  furniture.push([...at(...a),...at(...b),.12,false])}
 const post=(u,n)=>{let [x,z]=at(u,n),g=gnd(x,z);block(store('trim',x,z),x,z,g-.3,2.25,.16,.16,...N,C3(BLACK),13);furniture.push([x,z,x,z,.1,false])}
 run([FRONT,-7.75],[FRONT,GATE[0]-.08]);run([FRONT,GATE[1]+.08],[FRONT,SIDE]);run([FRONT,SIDE],[2.6,SIDE])
 for(let n of [GATE[0]-.08,GATE[1]+.08,SIDE])post(FRONT,n);post(2.45,SIDE)
 for(let [u,n,k] of [[-7.7,7.6,1.9],[-7.4,8.6,1.6],[-5.6,8.7,1.4],[-8,-6.6,1.1]])yardPlants.push([...at(u,n),k,.4])}

CITY.edits.push(()=>{
 const own=b=>{if(b[5]!=='garage')return false;let c=[0,1].map(k=>b[2].reduce((s,q)=>s+q[k],0)/b[2].length),[u,n]=back(...c);return u>0&&u<LONG&&n<0&&n>DEEP}
 const list=B.filter(own),ring=(a,b)=>[[a,DEEP],[a,0],[b,0],[b,DEEP]].map(p=>at(...p)),top=u=>Math.max(...[0,8].map(n=>gnd(...at(u,n))))+2.95
 if(list.length!==10)return console.warn('the garages off Worcester Road have changed')
 const [home,rest]=list;for(let b of list.slice(2))B.splice(B.indexOf(b),1)
 home[2]=ring(0,HOME);rest[2]=ring(HOME,LONG);home.paint=rest.paint=GREY;home.route=rest.route=home.open=true
 home.draw=()=>{walls(0,HOME,top(HOME/2),true);yard()}
 rest.draw=()=>{walls(HOME,6*ONE,top(4.5*ONE)+.05);walls(6*ONE,LONG,top(8*ONE)+.1)}})
return {at,back,way,DOORS,HOME,DEEP,SET,HIGH,FRONT,GATE,BROWN,BLACK}})()
