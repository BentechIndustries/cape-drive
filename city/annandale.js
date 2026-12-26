'use strict' // keeps the names of the functions below out of the game's own
// The Engen at 27 Annandale Street, Gardens, and what stands across the road from it: the church and its halls on the corner of
// Hatfield Street and the flats beside them. Outlines come from the map. Proportions, colours and what stands where were judged by
// eye from street and aerial pictures, none of which are in the game. Heights are estimates. Names are plain lettering, and the
// oval on the tall sign carries the name instead of the chain's mark.
// The canopy, its pumps and the lettering are those of city/fuel.js. Loaded after it.
{
const {grid,at3,ahead,aside,up,face,box_,turned,hip,opening,flat,look,mass,gable,cross,level}=CITY.mason
const WHITE=0xf1f0ec,BRICK=0x63402f,BLUE=0x1b378f,METAL=0x93a3ad,GLASS=0x23292d
// s metres along the road towards the mountain from the corner of Hatfield Street, o from the middle of the side the station is on
const spot=(s,o)=>[2724+.519*s+.854*o,1844.4+.854*s-.519*o],along=(x,z)=>[(x-2724)*.519+(z-1844.4)*.854,(x-2724)*.854-(z-1844.4)*.519]
const ALONG=Math.atan2(.519,.854),ACROSS=Math.atan2(.854,-.519)
const within=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}

// ---------------------------------------------------------------- the shop: a runs from its south end, b into the building
const SHOP=grid(2791.9,1906.7,-.485,-.874),LONG=46.9,DEEP=12
const PLUS=[18.7,27.7],QUICK=[38.1,46.9],HIGH=4.05,DOOR=2.4 // the two gables, the wall between them, half the width of the entrance
const outline=[[-7,0],[0,0],[PLUS[0],0],[PLUS[0]+.1,2.9],[PLUS[1],2.9],[PLUS[1],1.9],[QUICK[0],1.9],[QUICK[0],-.4],[QUICK[1],-.4],[QUICK[1],DEEP],[0,DEEP],[-7,4.4]].map(q=>SHOP.at(...q))
const floorOf=()=>Math.max(...[2,12,22,32,42].map(a=>gnd(...SHOP.at(a,-1))))
function shop(){
 let f=SHOP,g=floorOf();level(g)
 const wall=(a0,a1,b,y0,y1,colour=WHITE,type=8,t=.3)=>box_('shell',f,(a0+a1)/2,b+t/2,y0,a1-a0,y1-y0,t,colour,type)
 const pane=(a0,a1,b,y0,y1,n,m=1)=>{CITY.mason.glazed('trim',[at3(f,a0,b,y0),at3(f,a1,b,y0),at3(f,a1,b,y1),at3(f,a0,b,y1)],ahead(f,-1),n,m,GLASS,.05)}
 // the back and the ends, and a long roof of pale metal
 mass(f,0,LONG,.3,DEEP,-1.4,3.6,WHITE,{top:null,sides:[1,2,3]})
 hip(f,-.1,LONG+.1,.3,DEEP+.2,3.6,3.3,METAL,21)
 mass(f,-7,0,.2,4.3,-1.4,2.7,WHITE,{top:0x9d9c97}) // the store at the south end
 // between the south end and the entrance: brick below, windows, and a dark board with the name
 wall(0,PLUS[0],0,-1.4,HIGH);wall(0,PLUS[0],-.06,-1.4,.95,BRICK,20)
 for(let [a,w] of [[4.2,3.6],[9.4,3.6]])pane(a-w/2,a+w/2,-.05,1,2.55,3)
 box_('trim',f,6.8,-.12,2.85,9.4,.75,.14,0x24282a,13);box_('trim',f,14.6,-.08,1.05,2,1.7,.08,BLUE,13)
 // the row of square columns, with the windows in its shade
 let [c0,c1]=[PLUS[1],QUICK[0]];wall(c0,c1,0,2.85,HIGH);wall(c0,c1,1.9,-1.4,2.95)
 face('shell',[at3(f,c0,.2,2.86),at3(f,c1,.2,2.86),at3(f,c1,1.95,2.86),at3(f,c0,1.95,2.86)],[0,-1,0],0xe2e1dc)
 pane(c0+.3,c1-2.4,1.86,.25,2.6,6);pane(c1-2,c1-.4,1.86,.05,2.3,2)
 for(let i=1;i<4;i++){let a=c0+(c1-c0)*i/4;box_('trim',f,a,.27,-1,.5,3.9,.5,WHITE,8);box_('trim',f,a,.27,-1,.62,2.02,.62,BRICK,20);box_('trim',f,a,.27,2.6,.62,.25,.6,WHITE,13);furniture.push([...f.at(a,.27),...f.at(a,.27),.32,false])}
 box_('trim',f,c0+7.6,-.08,3.05,2.5,.8,.1,0x3a2530,13)
 box_('trim',f,(0+c0)/2,.12,HIGH,c0,.09,.5,WHITE,13);box_('trim',f,(c0+c1)/2,.12,HIGH,c1-c0,.09,.5,WHITE,13)
 // short posts under the roof that comes over from the canopy
 for(let a of [29.2,33.8])box_('trim',f,a,.3,HIGH,.14,1.2,.14,WHITE,13)
 // the two gables. A roof runs back from each into the long one
 for(let [[a0,a1],b,rise] of [[PLUS,-.35,2.25],[QUICK,-.4,2.1]]){
  let m=(a0+a1)/2,w=a1-a0,e=4.3,front=look(f,m,b,0);gable(front,w,e,e,rise,.35,WHITE,8,0xe4e3df)
  for(let s of [-1,1]){face('shell',[at3(f,m+s*w/2,b+.3,e),at3(f,m,b+.3,e+rise),at3(f,m,DEEP/2,e+rise),at3(f,m+s*w/2,DEEP/2,e)],[aside(f,s)[0]*rise,w/2,aside(f,s)[2]*rise],METAL,21)
   face('shell',[at3(f,m+s*w/2,b+.3,2.8),at3(f,m+s*w/2,DEEP/2,2.8),at3(f,m+s*w/2,DEEP/2,e),at3(f,m+s*w/2,b+.3,e)],aside(f,s),WHITE)
   for(let y=1.1;y<4.2;y+=.52)box_('trim',f,m+s*(w/2-.5),b-.02,y,1,.42,.07,0xf6f5f2,13)}} // grooved corners
 {let [a0,a1]=QUICK,m=(a0+a1)/2;wall(a0,a1,-.4,-1.4,4.3,WHITE,8,.35);box_('shell',f,m,-.44,-1.4,8.95,2.55,.1,BRICK,20);pane(m-.95,m+.95,-.45,1.2,3,1)
  mass(f,a0,a1,-.1,.4,-1.4,4.3,WHITE,{top:null,sides:[2,3]});for(let s of [-1,1])box_('trim',f,m+s*2.6,-.48,2.95,.3,.3,.16,0xdedfdb,13)}
 {let [a0,a1]=PLUS,m=(a0+a1)/2,b=-.35,arch=t=>2.62+.72*(1-t*t),n=10 // t from -1 to 1 across the entrance
  for(let s of [-1,1]){let e=m+s*DOOR,o=s<0?a0:a1;wall(Math.min(e,o),Math.max(e,o),b,-1.4,4.3,WHITE,8,.35);wall(Math.min(e,o),Math.max(e,o),b-.05,-1.4,.95,BRICK,20,.1)
   face('shell',[at3(f,e,b,-1.4),at3(f,e,2.9,-1.4),at3(f,e,2.9,3.4),at3(f,e,b,3.4)],aside(f,-s),WHITE);face('shell',[at3(f,o,b,-1.4),at3(f,o,.4,-1.4),at3(f,o,.4,4.3),at3(f,o,b,4.3)],aside(f,s),WHITE)
   // boards with the names of what is inside, either side of the way in
   box_('trim',f,m+s*(DOOR+.42),b-.12,.05,.86,2.75,.16,BLUE,13)
   ;[0x7fb43c,0x26282b,0x2456a6,0x8c1d2c,0xd9d8d2].forEach((c,i)=>box_('trim',f,m+s*(DOOR+.42),b-.21,2.25-i*.5,.72,.42,.03,c,13))}
  for(let i=0;i<n;i++){let t0=i/n*2-1,t1=(i+1)/n*2-1,A=m+t0*DOOR,C=m+t1*DOOR
   face('shell',[at3(f,A,b,arch(t0)),at3(f,C,b,arch(t1)),at3(f,C,b,4.3),at3(f,A,b,4.3)],ahead(f,-1),WHITE)
   // a blue band over the arch, a little proud of the wall
   let rim=t=>.42+.1*(1-t*t),P=(a,t,k,o)=>at3(f,a,b-o,arch(t)+k)
   face('trim',[P(A,t0,0,.1),P(C,t1,0,.1),P(C,t1,rim(t1),.1),P(A,t0,rim(t0),.1)],ahead(f,-1),0x2458a8,13);face('trim',[P(A,t0,rim(t0),.1),P(C,t1,rim(t1),.1),P(C,t1,rim(t1),0),P(A,t0,rim(t0),0)],up,0x2458a8,13);face('trim',[P(A,t0,0,.1),P(C,t1,0,.1),P(C,t1,0,-.35),P(A,t0,0,-.35)],[0,-1,0],0x2458a8,13)}
  // inside: a glass door, the cash machine and a ceiling
  wall(m-DOOR,m+DOOR,2.9,-1.4,3.5);pane(m-DOOR+.2,m+.6,2.86,.05,2.5,3);box_('trim',f,m+1.6,2.8,.1,1,2.1,.16,0x8c1d2c,13);box_('trim',f,m+1.6,2.7,1,.6,.6,.06,0x15181b,13)
  face('shell',[at3(f,m-DOOR,b,3.36),at3(f,m+DOOR,b,3.36),at3(f,m+DOOR,2.95,3.36),at3(f,m-DOOR,2.95,3.36)],[0,-1,0],0xdcdbd6)
  for(let s of [-1,1])furniture.push([...f.at(m+s*DOOR,-.2),...f.at(m+s*DOOR,2.8),.12,false],[...f.at(m+s*DOOR,-.2),...f.at(m+s*(DOOR+2),-.2),.2,false])
  box_('shell',f,m,1.3,-1.4,2*DOOR,1.42,3.2,0x8f8a84,8)}}

// ---------------------------------------------------------------- the forecourt
// A low white wall with square pillars and dark railings between them, down to the last pillar on both ends
function pillars(line,rail=true){
 let {lowWall}=CITY.forecourt;lowWall(line,.42,0xf3f2ee,8,.26)
 let post=(x,z)=>{let g=gnd(x,z),t=store('trim',x,z);block(t,x,z,g-.3,1.42,.46,.46,.854,-.519,C3(0xf3f2ee),8,.3);block(t,x,z,g+1.12,.1,.58,.58,.854,-.519,C3(0xfaf9f6),13);furniture.push([x,z,x,z,.24,false])}
 line.forEach(([x,z],i)=>{post(x,z);if(!i)return
  let [u,v]=line[i-1],l=hypot(x-u,z-v),n=Math.max(1,Math.round(l/3.1)),dx=(x-u)/l,dz=(z-v)/l
  for(let k=0;k<n;k++){if(k)post(u+dx*l*k/n,v+dz*l*k/n);let t=(k+.5)/n*l,X=u+dx*t,Z=v+dz*t,g=gnd(X,Z)
   if(rail)panel(store('rail',X,Z),X,Z,g+.38,g+1.02,l/n-.4,dz,-dx,C3(0x25282b),NOWIN,[17,.3,0,0],.64)
   else block(store('trim',X,Z),X,Z,g+.72,.05,l/n-.4,.05,dz,-dx,C3(0x3a3c3e),13)}})}
// The tall blue sign: a fin whose edge towards the road runs up into a point, with the oval on its other side and white boards
// with the prices below. a counts towards the road
function totem(x,z){
 let g=gnd(x,z),nx=.519,nz=.854,{word}=CITY.forecourt,edge=y=>.95+.75*(y/9.2)**3,back=y=>y<6?-.8+.012*y*y:-.37+1.95*((y-6)/3)**.8
 const P=(a,y,k)=>[x-a*nz+k*nx,g+y,z+a*nx+k*nz],top=8.8,N=14
 for(let i=0;i<N;i++){let y0=i?i/N*top:-.3,y1=(i+1)/N*top,b=Math.max(0,y0)
  for(let k of [-1,1])face('trim',[P(back(b),y0,k*.22),P(edge(b),y0,k*.22),P(edge(y1),y1,k*.22),P(back(y1),y1,k*.22)],[nx*k,0,nz*k],BLUE,13)
  for(let [e,d] of [[back,-1],[edge,1]])face('trim',[P(e(b),y0,-.22),P(e(b),y0,.22),P(e(y1),y1,.22),P(e(y1),y1,-.22)],[-nz*d,d<0&&y0>6?.6:0,nx*d],0x16296b,13)}
 for(let k of [-1,1]){
  let oval=(w,h,o,c)=>face('trim',Array.from({length:20},(_,i)=>P(-.5+w*cos(i*PI/10),6.75+h*sin(i*PI/10),k*o)),[nx*k,0,nz*k],c,13)
  oval(1.12,.9,.27,0xf4f3ef);oval(1.02,.8,.285,0xb8352c);oval(.9,.66,.3,WHITE)
  let put=(key,a,y,h,w,o=.33)=>{let [X,Y,Z]=P(a,y,k*o);word(key,X,Y,Z,h,w,nx*k,nz*k)}
  put('ENGEN|#1b378f',-.5,6.75,.46,1.5);put('ENGEN|#ffffff',.12,5.3,.52,1.65,.24);put('1plus|#ffffff',.1,4.65,.5,1.2,.24)
  for(let i=0;i<7;i++){let [X,Y,Z]=P(-.22,.75+i*.48,k*.27);block(store('trim',X,Z),X,Z,Y,.44,1.42,.12,nx,nz,C3(i===2||i===3?0x15171a:0xeceeee),13)} // the boards
  put('prices',-.22,3.4,.8,1.2,.35);put('Quickshop|#4c9a2e',-.22,1.45,.34,1.25,.35)}
 furniture.push([x-nz*.8,z+nx*.8,x+nz*.8,z-nx*.8,.24,false])}
function lampPost(x,z,r){let g=gnd(x,z),s=store('trim',x,z);pole(0xeceeee,x,2.9,z,.09,5.8,.09);block(s,x+.3*sin(r),z+.3*cos(r),g+5.7,.07,.24,.7,cos(r),-sin(r),C3(0xe4e6e6),13);furniture.push([x,z,x,z,.07,false])}
const YARD=[spot(14.8,8.1),spot(43.6,8.1),spot(43.6,5.1),spot(53,5.1),spot(53,8.1),spot(88,8.1),[2779.8,1919.8],[2778.1,1921.2],[2781,1925.6],[2783.4,1928.3],[2785.2,1926.8],[2796.2,1912.6],SHOP.at(0,.6),SHOP.at(PLUS[0],.6),SHOP.at(PLUS[0],3),SHOP.at(QUICK[0],3),SHOP.at(QUICK[0],-.2),SHOP.at(QUICK[1],-.2),[2776.3,1860.6],[2754.5,1836.8]]
const BED=[spot(15.4,8.3),spot(42.6,8.3),spot(42.9,10.6),spot(40.5,12.9),spot(18.4,12.9)]
// the paving goes round the bed
const PAVED=[...BED.slice(1).reverse(),BED[0],YARD.at(-1),...YARD.slice(1,-1).reverse()].reverse()
// bays: middle, and the way a car points
const FRONT=Array.from({length:8},(_,i)=>[...spot(19.8+i*2.65,15.6),ACROSS]),BACK=Array.from({length:8},(_,i)=>{let t=6.4+i*2.65;return [2754.5+.677*t-.736*3.4,1836.8+.736*t+.677*3.4,Math.atan2(.736,-.677)]})
// ---------------------------------------------------------------- the street in front
// tar on the pavement, red brick by the bus stop and down the middle strip, and what is painted on the road
const STRIP=[] // the edges of the middle strip, [s, towards the church, towards the station], a little inside its kerbs
function street(){
 let {pave}=CITY.forecourt,clear=(s,o)=>roadAt(...spot(s,o))[0]>.24
 for(let s=12;s<=94;s+=3){let m=[-7,-7.6,-8.2,-8.8,-9.6].find(o=>clear(s,o));if(m===undefined)continue;let a=m,b=m;while(a>m-6&&clear(s,a-.1))a-=.1;while(b<m+6&&clear(s,b+.1))b+=.1;STRIP.push([s,a,b])}
 let band=(s0,s1)=>{let l=STRIP.filter(q=>q[0]>=s0&&q[0]<=s1);return l.slice(1).map(([s,a,b],i)=>[spot(l[i][0],l[i][1]),spot(s,a),spot(s,b),spot(l[i][0],l[i][2])])}
 for(let [s0,s1,kind] of [[12,60,'rust'],[60,69,'bed'],[69,81,'rust'],[81,84,'slab'],[84,94,'bed']]){let p=band(s0,s1);if(p.length)pave(p,kind)}
 let kerb=s=>{let o=6.6;while(o>4&&clear(s,o-.05))o-=.05;return o},side=(s0,s1,kind)=>{let l=[];for(let s=s0;s<=s1;s+=(s1-s0)/6)l.push(s);pave([[...l.map(s=>spot(s,kerb(s))),spot(s1,7.75),spot(s0,7.75)]],kind)}
 side(14.8,53.2,'dark');side(53.2,69.4,'rust');side(69.4,87.6,'dark')
 const line=(s0,o0,s1,o1,w,c)=>{let [x,z]=spot(s0,o0),[u,v]=spot(s1,o1);paintLine((x+u)/2,(z+v)/2,Math.atan2(u-x,v-z),hypot(u-x,v-z),w,c)},YELLOW=0xd9a431
 // the bay of the bus stop, and the red line after it
 line(55.4,2.2,69.6,2.2,.12,YELLOW);line(55.4,2.2,54,4.7,.12,YELLOW);line(69.6,2.2,69.6,4.7,.12,YELLOW);line(71,4.65,86,4.65,.1,0xa8483f)
 for(let s of [58.6,66.4])for(let i=0;i<10;i++){let t=i*PI/5,r=.62,q=a=>[s+1.25*r*cos(a),3.4+r*sin(a)];line(...q(t),...q(t+PI/5),.12,YELLOW)}
 // arrows: d 1 towards the mountain, -1 towards town. turn: the way it bends, for the lane beside the strip
 const arrow=(s,o,d,c=PAINT,turn=0)=>{line(s-d*1.9,o,s+d*(turn?.6:1),o,.17,c);let tip=(a,b)=>turn?[s+d*(.6+b),o+turn*a]:[s+d*a,o+b];if(turn)line(s+d*.6,o,s+d*.6,o+turn*.5,.17,c)
  let from=turn?.5:.9;for(let i=0;i<4;i++){let k=from+i*.24;line(...tip(k,-.5+i*.13),...tip(k,.5-i*.13),.26,c)}}
 for(let s of [47,60]){arrow(s,-11.5-.012*s,-1,PAINT,1);for(let o of [-14.2,-17.6])arrow(s,o-.012*s,-1)}
 for(let o of [-3.3,0])arrow(61,o,1)
 for(let [s,o] of [[33,0],[34.5,3.3],[72,0],[73.5,3.2]])arrow(s,o,1,YELLOW)
 // keep left: the round blue sign at the head of the strip
 {let [x,z]=spot(35.5,-7.6),g=gnd(x,z);pole(0x6f5236,x,1.15,z,.09,2.3,.09)
  let at=(a,y,o)=>[x+a*.854-o*.519,g+y,z-a*.519-o*.854],disc=(r,o,c)=>face('trim',Array.from({length:18},(_,i)=>at(r*cos(i*PI/9),2.35+r*sin(i*PI/9),o)),[-.519,0,-.854],c,13)
  disc(.36,.06,WHITE);disc(.33,.07,0x1d55a8);face('trim',Array.from({length:18},(_,i)=>at(.36*cos(i*PI/9),2.35+.36*sin(i*PI/9),.05)),[.519,0,.854],0x8d9294,13)
  for(let q of [[[.03,-.05],[.26,.18],[.19,.25],[-.04,.02]],[[-.2,-.2],[.14,-.13],[-.13,.14]]])face('trim',q.map(([a,y])=>at(a,2.35+y,.08)),[-.519,0,-.854],WHITE,13)
  furniture.push([x,z,x,z,.06,false])}}
CITY.annandale=()=>{
 let {word,pave,arrow}=CITY.forecourt
 pave([PAVED],'grey');pave([BED],'gravel')
 pillars([spot(15.2,8),spot(42.8,8)],false);pillars([spot(53.4,8),spot(87.6,8),[2779.6,1919.6]])
 pillars([spot(15.2,8),[2754.2,1836.6],[2776.4,1860.3]],false);pillars([[2796,1912.8],[2785.4,1926.6],[2784.5,1925.5]],false)
 totem(...spot(41.4,10.1))
 for(let [s,o,r] of [[57,8.7,ACROSS],[69,8.7,ACROSS],[81,8.7,ACROSS],[22,12.6,ACROSS],[34.5,12.6,ACROSS]])lampPost(...spot(s,o),r)
 street();{let [x,z]=spot(62.6,7.2);box(0x2f7d4a,x,.5,z,.55,1,.5,0,ALONG);furniture.push([x,z,x,z,.3,false])} // the green bin at the bus stop
 // what grows in the gravel, and stones
 for(let i=0;i<17;i++){let s=17.5+i*1.42,o=9.3+3*hash(i,3),[x,z]=spot(s,o),k=.45+.45*hash(i,7),c=new T.Color(i%3?0x7d9a58:0xa9a86a).multiplyScalar(1.15);if(s>39.4)continue
  if(i%4===1){shape(ball,new T.Color(0xa58a68),x,.14,z,.55,.42,.45,0,i);continue}
  shape(i%5===2?bloom:shrub,c,x,k*.4,z,k*1.2,k,k*1.2,0,i)}
 for(let list of [FRONT,BACK])list.forEach(([x,z,r],i)=>{for(let e of i?[1]:[-1,1])paintLine(x+e*1.325*cos(r),z-e*1.325*sin(r),r,4.9,.1,0xe4e0d4,.085)})
 for(let [s,o,r] of [[48.3,10.8,ACROSS],[56,20.4,ALONG],[78,20,ALONG]])arrow(...spot(s,o),r)
 {let [x,z]=[2782,1920.6];arrow(x,z,Math.atan2(-.7,.7))}
 // names on the shop
 {let f=SHOP,g=floorOf(),n=[-.874,.485],on=(key,a,b,y,h,w)=>{let [x,z]=f.at(a,b);word(key,x,g+y,z,h,w,...n)}
  on('1plus|#2b86cf',(PLUS[0]+PLUS[1])/2,-.44,4.85,1.15,3.4);on('Quickshop|#4c9a2e',(QUICK[0]+QUICK[1])/2,-.5,4.35,1,4.6)
  on('Woolworths Food|#ffffff',6.8,-.22,3.24,.6,6);on('Steers|#ffffff',PLUS[1]+7.6,-.16,3.47,.6,2.1)}}

// ---------------------------------------------------------------- across the road
const CREAM=0xd8cfb8,SLATE=0x514a47
// a block whose ridge runs along b, with a gable at both ends
function gabled(f,a0,a1,b0,b1,y0,y1,rise,wall,type,roof,cope=wall){
 let m=(a0+a1)/2,w=a1-a0,o=.35;mass(f,a0,a1,b0,b1,y0,y1,wall,{type,top:null,sides:[2,3]})
 gable(look(f,m,b0,0),w,y0,y1,rise,.3,wall,type,cope);gable(look(f,m,b1,1),w,y0,y1,rise,.3,wall,type,cope)
 for(let s of [-1,1]){let e=w/2+o,low=y1-rise*o/(w/2),d=aside(f,s);face('shell',[at3(f,m+s*e,b0+.15,low+.12),at3(f,m+s*e,b1-.15,low+.12),at3(f,m,b1-.15,y1+rise+.12),at3(f,m,b0+.15,y1+rise+.12)],[d[0]*rise,w/2,d[2]*rise],roof,11)}}
// the same with a gable whose top is cut off by a small slope of the roof
function clipped(f,a0,a1,b0,b1,y0,y1,rise,wall,type,roof){
 let m=(a0+a1)/2,h=(a1-a0)/2,o=.4,cut=.62,y=y1+rise*cut,k=h*(1-cut),deep=2.1,top=y1+rise+.12,low=y1-rise*o/h
 mass(f,a0,a1,b0,b1,y0,y1,wall,{type,top:null,sides:[0,1,2,3]})
 face('shell',[at3(f,a0,b0,y1),at3(f,a1,b0,y1),at3(f,m+k,b0,y),at3(f,m-k,b0,y)],ahead(f,-1),wall,type);face('shell',[at3(f,a0,b1,y1),at3(f,a1,b1,y1),at3(f,m,b1,y1+rise)],ahead(f,1),wall,type)
 for(let s of [-1,1]){let d=aside(f,s),e=m+s*(h+o);face('shell',[at3(f,e,b0-.3,low+.12),at3(f,e,b1+.2,low+.12),at3(f,m,b1+.2,top),at3(f,m,b0+deep,top),at3(f,m+s*(k+.05),b0-.3,y+.12)],[d[0]*rise,h,d[2]*rise],roof,11)
  face('trim',[at3(f,e,b0-.31,low+.14),at3(f,m+s*(k+.05),b0-.31,y+.14),at3(f,m+s*(k+.05),b0-.31,y-.16),at3(f,e,b0-.31,low-.16)],ahead(f,-1),0xf1eee4,13)}
 let l=ahead(f,-1);face('shell',[at3(f,m-k-.05,b0-.3,y+.12),at3(f,m+k+.05,b0-.3,y+.12),at3(f,m,b0+deep,top)],[l[0]*(top-y),deep,l[2]*(top-y)],roof,11);box_('trim',f,m,b0-.31,y-.1,2*k+.1,.04,.24,0xf1eee4,13)}
const lancets=(f,a,b,side,list,stone)=>{let g=look(f,a,b,side);for(let [t,y,w,h] of list)opening(...g.at(t,0),y,w,h,g.uz,-g.ux,stone,{round:'point',rim:.16,nxw:2,nyw:4})}
// the old church hall with its three pointed windows towards the junction, and the church behind it
const HALL=grid(2718.7,1878.6,.481,.877),CHURCH=grid(2694.8,1896.4,.779,.627)
function church(){
 let f=HALL;level(gnd(...f.at(5,3)));clipped(f,0,10.3,0,22.5,-1.4,3.9,4,CREAM,8,SLATE)
 box_('shell',f,5.15,.1,-1.4,10.5,.5,2.1,0x6f6b64,18);for(let a of [.12,10.18])for(let i=0;i<7;i++)box_('trim',f,a,.02,.75+i*.44,i%2?.5:.8,.2,.4,0xeee8d8,8)
 lancets(f,5.15,0,0,[[-1.5,1.3,.8,2.5],[0,1.3,.9,3.4],[1.5,1.3,.8,2.5]],0xeee8d8)
 for(let [a,side] of [[0,2],[10.3,3]])lancets(f,a,11.2,side,[-8.2,-4.9,-1.6,1.7,5].map(t=>[t,1.2,.85,1.9]),0xeee8d8)
 f=CHURCH;level(gnd(...f.at(8,8)));gabled(f,0,15.8,2,24.5,-2.6,5.2,5.4,CREAM,8,SLATE,0xe6dfcc)
 lancets(f,0,13,2,[-7.5,-3.7,.1,3.9].map(t=>[t,1.6,1.1,2.9]),0xeee8d8);lancets(f,7.9,24.5,1,[[-2.4,2,1,3.2],[0,2,1.2,4.4],[2.4,2,1,3.2]],0xeee8d8)
 mass(f,15.6,26.4,11.8,19.6,-2.6,3.4,CREAM,{top:null,sides:[0,1,3]});hip(f,14,26.7,11.5,19.9,3.4,3.1,SLATE,11,.01)
 let [x,z]=f.at(-.5,20.6);turned('shell',x,z,[[1.75,-3.2],[1.75,6.6],[1.95,6.7],[1.95,7]],8,CREAM);turned('shell',x,z,[[1.9,7],[1.5,8.3],[.7,9.1],[.02,9.5]],8,SLATE,11);furniture.push([x,z,x,z,1.7,false])
 // the slender spire on the ridge
 ;[x,z]=f.at(7.9,11.6);turned('shell',x,z,[[1.05,9.6],[1.05,12.2],[1.3,12.3],[.62,14.6],[.03,21.4]],8,SLATE,11)}
// the brick hall with the white cross
const CROSS=grid(2725.3,1902.2,.487,.873),DARK=0x8a7060
function hall(){
 let f=CROSS,W=10.5,E=4.6;level(gnd(...f.at(5,1)));gabled(f,0,W,0,21.7,-1.2,E,1.75,DARK,20,0x77726a,CREAM)
 for(let a of [.3,W-.3])box_('trim',f,a,-.06,-1.1,.6,E+1.1,.16,CREAM,8)
 cross(f,W/2,-.12,2.1,2.7,0xf6f4ee)
 for(let [a,s] of [[0,-1],[W,1]])for(let i=0;i<6;i++){let b=.4+i*4.15;box_('trim',f,a+s*.14,b,-1.2,.36,E+1.1,.5,CREAM,8)
  if(i<5){let g=look(f,a,b+2.08,s<0?2:3);opening(...g.at(0,0),.9,1.7,3,g.uz,-g.ux,CREAM,{round:false,rim:.12,nxw:2,nyw:3})}}
 mass(f,-13.2,.1,12.1,19.8,-1.6,4,0xe3ddcc,{top:0xcbc9c2});for(let a of [-10.4,-6.6,-2.8]){let g=look(f,a,12.1,0);opening(...g.at(0,0),1.6,1.6,1.3,g.uz,-g.ux,0xf4f1e8,{round:false,rim:.1,nxw:2,nyw:1})}}
function palisade(line){ // white palings
 line.forEach(([x,z],i)=>{let g=gnd(x,z);block(store('trim',x,z),x,z,g-.3,1.85,.09,.09,.873,-.487,C3(WHITE),13);if(!i)return
  let [u,v]=line[i-1],l=hypot(x-u,z-v),n=Math.ceil(l/2.6),dx=(x-u)/l,dz=(z-v)/l
  for(let k=0;k<n;k++){let X=u+dx*l*(k+.5)/n,Z=v+dz*l*(k+.5)/n,h=gnd(X,Z);panel(store('rail',X,Z),X,Z,h+.05,h+1.5,l/n,dz,-dx,C3(0xf4f3ef),NOWIN,[17,.3,0,0],1.45);block(store('trim',X,Z),X,Z,h+1.18,.07,l/n,.04,dz,-dx,C3(0xf4f3ef),13)}
  furniture.push([u,v,x,z,.06,false])})}
function garden(){
 let f=CROSS;palisade([f.at(-13.35,-5.6),f.at(-6.6,-5.3)]);palisade([f.at(-2.6,-5.15),f.at(0,-5),f.at(18.3,-5),f.at(18.6,-2.1)])
 for(let [a0,a1] of [[-13.3,-6.7],[-2.5,18.2]])CITY.forecourt.lowWall([a0,a1].map(a=>f.at(a,-4.9-.045*Math.max(0,-a))),.42,0x4c3f3a,20,.24)
 for(let i=0;i<11;i++){let [x,z]=f.at(5.5+i*1.2,-3.9+.4*hash(i,2)),k=.8+.5*hash(i,5);shape(shrub,new T.Color(0x7f9a58).multiplyScalar(1+.2*hash(i,1)),x,k*.42,z,k*1.4,k,k*1.2,0,i)}}
// white piers with white slats between them, in front of the large flats, with an opening where cars drive in
function slats(line){let s=store('trim',...line[0]),white=C3(0xf1f0ec);CITY.forecourt.lowWall(line,.25,0xe6e4de,8,.2);line.forEach(([x,z],i)=>{
 let pier=(X,Z)=>{let g=gnd(X,Z);block(s,X,Z,g-.3,2.05,.36,.36,.873,-.487,white,8,.3);block(s,X,Z,g+1.75,.08,.46,.46,.873,-.487,white,13)};pier(x,z);if(!i)return
 let [u,v]=line[i-1],l=hypot(x-u,z-v),n=Math.max(1,Math.round(l/3.2)),dx=(x-u)/l,dz=(z-v)/l
 for(let k=0;k<n;k++){let X=u+dx*l*(k+.5)/n,Z=v+dz*l*(k+.5)/n,g=gnd(X,Z);if(k)pier(u+dx*l*k/n,v+dz*l*k/n);for(let j=0;j<5;j++)block(s,X,Z,g+.32+j*.27,.2,l/n-.3,.05,dz,-dx,white,13)}
 furniture.push([u,v,x,z,.16,false])})}
function front(){let f=CROSS;slats([f.at(33.9,-3.9),f.at(33.7,-6.3),f.at(49,-6)]);slats([f.at(53.4,-5.9),f.at(72.4,-5.5),f.at(72.4,-2.9)])}

// the strip between the two halves of the road: stones and a few dry plants, most of them in its beds of gravel
const strip=s=>spot(s,-7.6-.02*Math.max(0,40-s))
const bare=s=>[2730.1,1865.3,2747.7,1894.3,2724.6,1884.1,2741.7,1913.5].some((v,i,l)=>i%2===0&&hypot(strip(s)[0]-v,strip(s)[1]-l[i+1])<1.3)
function planting(from,to){for(let s=from;s<to;s+=.8){
 let h=hash(s,4),[x,z]=strip(s),bed=s>59.5&&s<68.5||s>84.5;if(h>(bed?.75:.16)||bare(s)||roadAt(x,z)[0]<.9)continue
 x+=(hash(s,9)-.5)*2;z+=(hash(s,11)-.5)*1.2;if(roadAt(x,z)[0]<.6)continue;let k=.3+.45*hash(s,6)
 if(!bed||hash(s,13)<.62)shape(ball,new T.Color(hash(s,2)<.5?0xa9825c:0xb9a184),x,k*.3,z,k*1.3,k*.85,k,0,s);else shape(shrub,new T.Color(h<.35?0x86995c:0xb3a56a).multiplyScalar(1.1),x,k*.4,z,k*1.2,k,k*1.1,0,s)}}

// ---------------------------------------------------------------- into the tables
CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||i!==5||j!==3||data.annandale)return;data.annandale=true
 const at=(x,z)=>data.B.find(b=>b[5]!=='roof'&&within(x,z,b[2]))
 const model=(x,z,floors,paint,draw,shape)=>{let b=at(x,z);if(!b)return;b[0]=floors;b.paint=paint;delete b.front;delete b.roof;if(shape)b[2]=shape;b.route=true;b.draw=draw} // route: no drainpipe of its own, which would stand in the middle of a gable
 model(2785,1885,1,WHITE,shop,outline);model(2712,1886,2,CREAM,church);model(2720,1910,2,DARK,hall)
 // the flats next to the hall, and the large block with the orange roof, one row for each of its wings
 let flats={look:'flats',brick:false,wall:0x9f9d95,trim:0xe6e4dc,dark:0,kind:4,bay:3.1,frac:.4,sill:.85,head:2.35,rails:false,floors:4,high:3.1,pipes:true}
 let near=at(2729,1927);if(near)Object.assign(near,{front:{...flats,floors:3,wall:0xa6a6a1,kind:1,bay:3.6,frac:.6,rails:'solid',whole:true,reach:1.2},roof:0x56585b,wall:0xa6a6a1})
 let block=at(2750,1955);if(block){data.B.splice(data.B.indexOf(block),1)
  for(let [p,area] of [[[[2763,1964],[2745,1929.8],[2735.2,1935],[2753.2,1969.2]],428],[[[2735.2,1935],[2720.6,1942.7],[2726.2,1953.2],[2740.7,1945.5]],196],[[[2753.2,1969.2],[2730.5,1969.4],[2728.6,1957.6],[2747,1957.4]],240]])
   data.B.push(Object.assign([4,area,p,'',999,'apartments'],{front:{...flats,pipes:area>400},roof:0xb5643c,wall:flats.wall}))}
 for(let b of data.B)if(b[5]==='roof'&&within(b[2][0][0],b[2][0][1],YARD))b.route=true
 // nothing by rule on the forecourt, on the strip or in front of the hall
 let kept=[YARD,[spot(0,-5),spot(88,-5),spot(88,-10.4),spot(0,-10.4)],[[-1,.5],[-1,-6],[20,-6],[20,.5]].map(q=>CROSS.at(...q)),[[33,-3],[33,-7],[73,-6.5],[73,-2.4]].map(q=>CROSS.at(...q))],clear=t=>!kept.some(p=>within(t[0],t[1],p))
 for(let k of ['trees','cars','walls'])if(data[k])data[k]=data[k].filter(clear)
 // no lane line beside the bay of the bus stop. Then where people cross the other half, and the line the cars wait at
 data.marks=(data.marks||[]).filter(m=>{let [s,o]=along(m[0],m[1]);return m[4]!==.11||s<53||s>71||o<0||o>4})
 for(let [s,w] of [[24.6,.12],[27.3,.12],[29.2,.3]])data.marks.push([...spot(s,-15),ACROSS,9.2,w,0,1])
 data.trees.push([...spot(17.6,10.6),2,12,8],[...strip(76),7+1,5.6,6],[2789.4,1919.2,0,7.5,6],...[[.12,7.5],[.32,8.4],[.5,7.2],[.68,8.8],[.88,7.8]].map(([t,h],i)=>[2756.6+19*t,1835.2+20*t,i%2*2,h,5.2])) // the gum at the corner, a milkwood on the strip, and the tree at the way out
 let taken=(l,free)=>l.filter((_,i)=>!free.includes(i));data.cars.push(...taken(FRONT,[5]),...taken(BACK,[0,4]))
 let local=data.local??=[];local.push([...strip(24),26,()=>planting(9,42)],[...strip(60),26,()=>planting(42,79)],[...CROSS.at(9,-3),14,garden],[...CROSS.at(53,-6),24,front])})
}
