'use strict'
// The visitors' centre of Kirstenbosch at Gate 1, by hand: the pergola and the ticket hall by the car park, the court between
// the shops with its steps up to the conservatory, and the car park, paved with bricks from edge to edge. Outlines are from
// OpenStreetMap, where things stand was read by eye off aerial pictures and what they look like off Street View; heights are
// estimates. The paving comes from PAVED in tools/city.py, the level ground from POINTS in tools/area_land.py. Names are plain
// lettering. Loaded after city/bishopscourt.js.
;(()=>{
const {grid,at3,ahead,aside,face,glazed,box_,turned,bar,words,look,level}=CITY.mason,up=[0,1,0],down=[0,-1,0],FLAT=[1,1,1,1]
const F=grid(4533.3,8100.6,.8586,.5126) // a runs along the front from the west, b away from the car park
const LOW=110.92,MID=112.4,HIGH=113.4,M=MID-LOW,H=HIGH-LOW // the court, the one above its steps, the terrace before the conservatory
const TAN=0xc9aa84,PIER=0xb79f80,BEAM=0xb5a58b,ROOF=0x7f9b80,EAVE=0x55806c,TEAL=0x24584b,STRUT=0x3f7d6d,GREENS=0x1f4a3c,TIMBER=0x86745f,DARKWOOD=0x5f5142,CREAM=0xe0d5bf,SAIL=0xefede6,DOOR=0x82422c
const BRICKS=0x8d7d6e,BAND=0xa8988a,CONCRETE=0xaaa396,POT=0xa9583a,PALE=0xe6e0d0
const mix=(a,b,t)=>a+(b-a)*t,P=(a,b,y)=>at3(F,a,b,y)
const PIECES=[],add=(a,b,r,fn)=>{let [x,z]=F.at(a,b);PIECES.push([x,z,r,()=>{level(LOW);fn();level(0)}])}
const stop=(a,b,c,d,r=.15)=>furniture.push([...F.at(a,b),...F.at(c,d),r,false])
// letters on a wall at a, b: side 0 faces the car park, 1 the glass houses, 2 the west and 3 the east
const sign=(text,a,b,side,y,w,h,colour,back)=>words(text,look(F,a,b,side),0,y,w,h,colour,back)
// a ball of leaves, by its height over the lower court: what stands on a terrace knows only the ground that is drawn under it
const bush=(x,z,y,w,h,c,q)=>shape(shrub,new T.Color(c).multiplyScalar(.7+.3*q),x,LOW+y-townGnd(x,z),z,w,h,w,0,q*6)
const at=(kind,p,out,c,t,win)=>face(kind,p.map(q=>P(...q)),out,c,t,win)
// upright pieces along a or along b, from y0 up to a height at each end; s is the way they face
const alongA=(b,a0,a1,y0,h0,h1,s,c=TAN,t=8,kind='shell')=>at(kind,[[a0,b,y0],[a1,b,y0],[a1,b,h1],[a0,b,h0]],ahead(F,s),c,t)
const alongB=(a,b0,b1,y0,h0,h1,s,c=TAN,t=8,kind='shell')=>at(kind,[[a,b0,y0],[a,b1,y0],[a,b1,h1],[a,b0,h0]],aside(F,s),c,t)
const paneA=(b,a0,a1,y0,y1,s,nx,ny,c=TEAL)=>glazed('trim',[[a0,b,y0],[a1,b,y0],[a1,b,y1],[a0,b,y1]].map(q=>P(...q)),ahead(F,s),nx,ny,c,.05)
const paneB=(a,b0,b1,y0,y1,s,nx,ny,c=TEAL)=>glazed('trim',[[a,b0,y0],[a,b1,y0],[a,b1,y1],[a,b0,y1]].map(q=>P(...q)),aside(F,s),nx,ny,c,.05)
const slab=(a0,a1,b0,b1,y,c=BRICKS,t=20)=>at('trim',[[a0,b0,y],[a1,b0,y],[a1,b1,y],[a0,b1,y]],up,c,t,FLAT)
// a roof of ribbed sheets: `y` gives its height, and the ribs run down the slope. rim: the sides that get a gutter board
function roof(a0,a1,b0,b1,y,alongb,rim='abAB'){
 let q=[[a0,b0],[a1,b0],[a1,b1],[a0,b1]];if(alongb)q=[q[0],q[3],q[2],q[1]]
 at('shell',q.map(([a,b])=>[a,b,y(a,b)]),up,ROOF,21)
 for(let [k,p,r,o] of [['a',[a0,b0],[a0,b1],aside(F,-1)],['A',[a1,b0],[a1,b1],aside(F,1)],['b',[a0,b0],[a1,b0],ahead(F,-1)],['B',[a0,b1],[a1,b1],ahead(F,1)]])if(rim.includes(k)){let h=y(...p),g=y(...r);at('trim',[[...p,h-.26],[...r,g-.26],[...r,g+.03],[...p,h+.03]],o,EAVE)}}

// ---------------------------------------------------------------- the ground: courts and steps, for whoever walks there
const RISE=M/9,CLIMB=(HIGH-MID)/6
function floorAt(a,b){
 if(a<-8||a>41||b<3||b>64.6||a<6&&b<49.4)return NaN
 if(b>=58||a<15.3&&b>=(a<12.3?49.4:46))return HIGH
 if(a<12.4||a>32||b<16.4&&(a<14.6||a>24.8))return NaN
 if(b<40.7)return LOW
 if(b<43.4&&a<28.2)return LOW+RISE*(Math.floor((b-40.7)/.3)+1)
 if(b>=47&&b<56&&a<17.4)return MID+CLIMB*(Math.floor((17.4-a)/.35)+1)
 return MID}
{let q=[[-8,3],[41,3],[41,64.6],[-8,64.6]].map(v=>F.at(...v)),xs=q.map(v=>v[0]),zs=q.map(v=>v[1]);(CITY.shelves??=[]).push([Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs),(x,z)=>floorAt(...F.back(x,z))])}

// ---------------------------------------------------------------- the block by the car park: tickets on the west side, the restaurant on the east, and the way through between them
const IN=14.6,OUT=24.8 // where the way through begins and ends
const FRONT=b=>7.6-.163*(b+.2) // its roof is highest over the car park
function tickets(){level(LOW)
 alongA(3,0,IN,-2,FRONT(3),FRONT(3),-1);alongA(3,IN,OUT,3.9,FRONT(3),FRONT(3),-1);alongB(0,3,13.6,-3,FRONT(3),FRONT(13.6),-1)
 alongA(13.6,-8,0,-2,4,4,-1);alongB(-8,13.6,18.3,-2,4,4,-1);alongA(18.3,-8,-6,-2,4,4,1);alongB(IN,3,16.4,0,4.1,4.1,1)
 alongA(13.6,0,39.1,4,FRONT(13.6),FRONT(13.6),1)
 roof(-.5,39.6,-.2,13.8,(a,b)=>FRONT(b))
 // the long flat roof between this block and the court
 at('shell',[[-8.2,13.5,4.3],[50.6,13.5,4.3],[50.6,16.3,4.3],[-8.2,16.3,4.3]],up,CREAM,10);alongA(16.3,-8.2,50.6,3.9,4.3,4.3,1,PALE,8,'trim');alongB(-8.2,13.5,16.3,3.9,4.3,4.3,-1,PALE,8,'trim');alongB(50.6,13.5,16.3,3.9,4.3,4.3,1,PALE,8,'trim')
 at('shell',[[-8,16.3,4],[12.3,16.3,4],[12.3,18.4,3.85],[-8,18.4,3.85]],up,SAIL,9)
 at('trim',[[IN,3,4.05],[OUT,3,4.05],[OUT,16.4,4.05],[IN,16.4,4.05]],down,PALE)
 // the ticket window with its counter, three narrow windows, and the name in three languages
 paneA(2.93,10.9,13.1,.9,2.2,-1,3,1);at('trim',[[10.7,2.6,.86],[13.3,2.6,.86],[13.3,3,.86],[10.7,3,.86]],up,BEAM);at('trim',[[10.7,2.6,.76],[13.3,2.6,.76],[13.3,2.6,.86],[10.7,2.6,.86]],ahead(F,-1),BEAM)
 for(let a of [5.5,6.3,7.8])paneA(2.93,a-.18,a+.18,.7,2.05,-1,1,2)
 sign('tickets · kaartjies · amatikiti',8.2,2.95,0,2.5,5.2,.38,'#5b4330')
 // the way in: deep and dark, with thin posts and a lattice over them
 for(let y of [3.2,3.86])bar(P(IN,2.95,y),P(OUT,2.95,y),.09,GREENS);for(let k=0,n=16;k<n;k++){let a=mix(IN,OUT,k/n),b=mix(IN,OUT,(k+1)/n);bar(P(a,2.95,3.2),P(b,2.95,3.86),.04,GREENS);bar(P(a,2.95,3.86),P(b,2.95,3.2),.04,GREENS)}
 for(let a of [17.1,19.85,22.4]){box_('trim',F,a,2.95,-.3,.14,3.55,.14,GREENS);stop(a,2.95,a,2.95,.1)}
 // round columns of concrete; a steel post on each spreads into four rods under the roof
 for(let a of [2.9,8.5,14.1,19.7,25.3,30.9,36.5]){turned('trim',...F.at(a,.75),[[.25,-2],[.25,5.1],[.02,5.12]],12,TAN);stop(a,.75,a,.75,.25);box_('trim',F,a,.75,5.1,.14,1,.14,STRUT);for(let s of [-1,1])at('trim',[[a-.3,.75+s*.02,5.85],[a+.3,.75+s*.02,5.85],[a,.75+s*.02,5.35]],ahead(F,s),STRUT)
  for(let [i,j] of [[-1.5,-.1],[1.5,-.1],[-1.5,2.4],[1.5,2.4]])bar(P(a,.75,5.75),P(a+i,j,FRONT(j)-.12),.08,STRUT)}
 for(let j of [-.1,2.4])bar(P(-.4,j,FRONT(j)-.14),P(39.5,j,FRONT(j)-.14),.13,STRUT)}
function restaurant(){level(LOW)
 alongA(3,OUT,39.1,-2.4,FRONT(3),FRONT(3),-1);alongB(OUT,3,16.4,0,4.1,4.1,-1);alongB(39.1,3,13.6,-2.6,FRONT(3),FRONT(13.6),1)
 // tall dark glass, then the wall with the name and a strelitzia in relief under a strip of ribbed metal
 paneA(2.93,28.3,30.4,0,5.3,-1,2,4,0x23302c);alongA(2.94,30.4,36.2,5.3,6.1,6.1,-1,0xa9bcc0,21,'trim');box_('trim',F,33.3,2.9,.85,5.8,.09,.2,BEAM);paneA(2.93,36.5,38.7,.95,3,-1,1,10)
 for(let [o,w,h,l] of [[-.55,.3,1.5,-.5],[-.22,.32,2,-.28],[.05,.3,2.2,.1],[.32,.32,1.9,.42],[.58,.28,1.4,.75]])at('trim',[[31.9+o*.4-w/2,2.9,2.7],[31.9+o*.4+w/2,2.9,2.7],[31.9+o*.4+l+w*.18,2.9,2.7+h],[31.9+o*.4+l-w*.1,2.9,2.7+h]],ahead(F,-1),0x94764f,9)
 sign('KIRSTENBOSCH',33.3,2.95,0,2.1,4.6,.5,'#3a2f27')
 // the terrace with the red parasols, over a low storey
 alongA(5,39.1,52,-3.4,0,0,-1,PIER);alongB(52,5,16.4,-3.4,0,0,1,PIER);alongA(5,39.1,52,0,1,1,-1,PIER);alongB(52,5,9.4,0,1,1,1,PIER);alongB(52,9.4,16.4,0,3.2,3.1,1)
 at('shell',[[39.1,5,.02],[52,5,.02],[52,9.4,.02],[39.1,9.4,.02]],up,0x9b8c7c,10)
 for(let [a0,b0,a1,b1] of [[39.2,5.12,51.9,5.12],[51.88,5.12,51.88,9.3]]){box_('trim',F,(a0+a1)/2,(b0+b1)/2,.98,Math.max(.3,a1-a0+.2),.1,Math.max(.3,b1-b0+.2),BEAM);bar(P(a0,b0,1.35),P(a1,b1,1.35),.06,STRUT)}
 for(let a of [44.5,48.6]){paneA(4.93,a-.45,a+.45,-1.7,-.8,-1,1,1)}
 alongA(9.4,39.1,52,0,3.3,3.3,-1);paneA(9.33,39.6,51.5,.1,2.9,-1,8,2);roof(38.9,52.3,9,13.6,(a,b)=>3.35-.03*(b-9),0,'bA')
 for(let a of [41.2,44.1,47,49.9]){let [x,z]=F.at(a,7);turned('trim',x,z,[[.04,0],[.04,2.3]],6,0xd9d6cc);turned('trim',x,z,[[1.35,2.05],[.03,2.65]],8,0xb3281f);turned('trim',x,z,[[1.35,2.05],[1.35,1.9]],8,0xb3281f);turned('trim',x,z,[[.5,.72],[.5,.77],[.02,.77]],8,0x4a3a2c)}
 // what closes the court on this side, under the flat roof
 alongB(50.5,13.6,17,-3,4,4,1);alongA(17,51,50.5,-3,4,4,1)
 // the portico of the court: a pale roof on concrete posts, glass behind it
 at('shell',[[12.2,16.3,4.12],[32.4,16.3,4.12],[32.4,18.7,4],[12.2,18.7,4]],up,SAIL,9);at('trim',[[12.2,16.4,3.95],[32.4,16.4,3.95],[32.4,18.5,3.35],[12.2,18.5,3.35]],down,CONCRETE)
 alongA(18.7,12.2,32.4,3.32,4.05,4.05,1,CONCRETE,8,'shell');alongB(32.4,16.4,18.7,3.3,4,4,1,CONCRETE);alongB(12.2,16.4,18.7,3.3,4,4,-1,CONCRETE)
 alongA(16.4,OUT,32.4,0,4,4,1);alongA(16.4,12.2,IN,0,4,4,1);for(let a of [12.5,18.9,25.4,31.9])box_('trim',F,a,18.1,-.3,.55,3.7,1.1,CONCRETE)
 paneA(16.47,25.8,31.6,0,3.5,1,5,2)
 paneA(16.4,IN,OUT,2.5,3.6,1,8,1);for(let a of [IN,OUT-1.6])paneA(16.4,a,a+1.6,0,2.5,1,1,1);stop(IN,16.4,IN+1.6,16.4);stop(OUT-1.6,16.4,OUT,16.4)}
// ---------------------------------------------------------------- the two wings along the court
const WEST=(a,b)=>a>6.3?7.2-.5*(a-6.3):7.2-.21*(6.3-a),STRIP=(a,b)=>3.7+.22*(a-31.4),EAST=(a,b)=>5.9+.133*(a-37.1)
const slope=(b,p,s,c=TAN)=>{for(let i=1;i<p.length;i++){let [a0,h0]=p[i-1],[a1,h1]=p[i];alongA(b,a0,a1,-3,h0,h1,s,c)}}
function hall(){level(LOW) // the exhibition hall on the west side
 slope(18.3,[[-10.9,3.5],[6.3,7.1],[11.6,4.5]],-1);slope(49,[[-7.3,4.2],[6.3,7.1],[11.6,4.5]],1);alongB(11.6,18.3,49,-.2,4.4,4.4,1,0xe2d7c2)
 at('shell',[[-10.9,18.3,-3],[-7.3,49,-3],[-7.3,49,4.3],[-10.9,18.3,3.55]],aside(F,-1),TAN)
 at('shell',[[-11.4,18,WEST(-11.4)],[-7.7,49.4,WEST(-7.7)],[6.3,49.4,7.2],[6.3,18,7.2]],up,ROOF,21);roof(6.3,12.8,18,49.4,WEST,1,'bBA')
 box_('trim',F,6.3,33.7,7.12,.5,.22,31.2,CREAM);for(let b of [23.5,33.2,43.5]){box_('shell',F,7.7,b,6.4,1.6,1.05,1.3,0xb7c0c2)}
 // its front to the court: a wide glass bay with the doors, windows over a bench, and a plain wall beside the steps
 paneB(11.67,27.6,37.4,0,2.35,1,8,1);paneB(11.67,27.6,37.4,2.75,4.1,1,8,1);box_('trim',F,11.75,32.5,2.35,.2,.42,10,GREENS);sign('CONFERENCE & EXHIBITION CENTRE',11.75,32.5,3,2.56,7.4,.32,'#d9c9a0')
 for(let b of [31.6,33.5])for(let s of [-.46,.46])box_('trim',F,11.72,b+s,0,.1,2.3,.86,DOOR);box_('trim',F,11.72,26.4,0,.1,2.3,.9,DOOR)
 paneB(11.67,18.9,25.7,.95,2.5,1,6,1);paneB(11.67,18.9,25.7,2.65,3.9,1,6,1);box_('trim',F,11.75,22.3,2.48,.16,.18,7,GREENS)
 for(let [b0,b1] of [[19,25.8]]){box_('trim',F,12.1,(b0+b1)/2,-.2,.8,.65,b1-b0,PIER,20);box_('trim',F,12.1,(b0+b1)/2,.45,.95,.07,b1-b0+.1,BAND);stop(12.1,b0,12.1,b1,.4)}
 level(0)}
function shops(){level(LOW)
 alongB(32.8,18.3,49,-.2,STRIP(32.8),STRIP(32.8),1*-1);slope(18.3,[[32.8,4],[37.5,5]],-1);slope(49,[[32.8,4],[37.5,5]],1)
 roof(31.4,37.7,18.1,49.4,STRIP,1,'abB');alongB(37.5,17,54,4.8,5.95,5.95,-1,0xc3cdca,21)
 alongA(17,37.5,51,-3,5,5,-1);alongA(17,37.5,51,5,EAST(37.5),EAST(51),-1,0xa9bcc0,21);alongA(54,37.5,51,-3,EAST(37.5),EAST(51),1);alongB(51,17,54,-3,EAST(51),EAST(51),1);alongB(37.5,49,54,-2,5,5,-1)
 roof(37,55.2,16.6,54.4,EAST,1)
 // tall posts carry the roof along the drive, before a floor of glass
 for(let b=18.6;b<54;b+=5)box_('trim',F,54,b,-4,.5,4+EAST(54)-.1,.5,TAN);bar(P(54,16.8,EAST(54)-.16),P(54,54.2,EAST(54)-.16),.14,STRUT)
 for(let k=0;k<6;k++)paneB(51.07,18+k*6,23.2+k*6,3.4,7.2,1,4,3);for(let k=0;k<3;k++)paneB(51.07,19+k*6,22+k*6,.4,2,1,3,1);box_('trim',F,51.4,35.5,3.1,.9,.22,36.6,CONCRETE)
 // shop windows and doors to the court
 for(let [b0,b1] of [[22.3,28],[28.7,33.3],[34,37.6]]){paneB(32.73,b0,b1,.7,3.3,-1,Math.round((b1-b0)/1.2),2);box_('trim',F,32.55,(b0+b1)/2,-.2,.55,.85,b1-b0,PIER,20)}
 paneB(32.73,38.2,42.6,0,2.4,-1,5,1);box_('trim',F,32.68,40.4,2.4,.18,.5,4.6,GREENS);sign('KIRSTENBOSCH SHOP',32.7,40.4,2,2.65,4,.36,'#d9b45c');for(let b of [40,41])box_('trim',F,32.68,b,0,.1,2.35,.92,DOOR)
 paneB(32.73,43.6,48.4,M+.2,3.6,-1,5,1)
 for(let b of [28.35,33.65])sign('SHOP',32.8,b,2,2.2,.62,.3,'#d8d5cc','#1f3d34')}

// ---------------------------------------------------------------- the pergola before the ticket hall: heavy beams on deep piers, and tubs
add(13.3,-3.5,17,()=>{
 for(let a of [1.1,7.2,13.3,19.5,25.6]){box_('trim',F,a,-5.15,-1.5,.57,5.8,1.5,TAN);box_('trim',F,a,-3,4.45,.42,.62,4.1,BEAM);let [x,z]=F.at(a,-1);turned('trim',x,z,[[.26,-1],[.26,4.45]],10,TAN);stop(a,-5.7,a,-4.6,.29);stop(a,-1,a,-1,.27)}
 box_('trim',F,13.35,-5.7,4.3,25.2,1.25,.6,BEAM);box_('trim',F,13.35,-1,4.45,25,.6,.4,BEAM)
 for(let b=-4.9;b<-1.3;b+=.44)for(let k=0;k<4;k++){let a0=1.4+k*6.13;box_('trim',F,a0+2.8,b,4.7,5.6,.13,.09,DARKWOOD)}
 // tubs with orange flowers
 for(let [a,b] of [23.8,21.2,17.9,15.3,12,9.4,6.3,3.3].map(a=>[a,-5.4])){let [x,z]=F.at(a,b),q=hash(a,b),g=gnd(x,z);level(g);turned('trim',x,z,[[.44,0],[.6,.74],[.5,.74],[.5,.62],[.02,.62]],4,CREAM,8,.54);level(LOW);shape(shrub,new T.Color(0x6f8f45).multiplyScalar(.8+.3*q),x,.82,z,.95,.6,.95,0,q*6);for(let i=0;i<6;i++){let t=i*1.05+q*6;shape(shrub,new T.Color(0xe07a24),x+.3*cos(t),1.08+.08*(i%2),z+.3*sin(t),.24,.18,.24,0,t)}stop(a,b,a,b,.48)}})

// ---------------------------------------------------------------- floors, steps and what stands in the court
add(22,28,20,()=>{
 slab(12.4,32.8,16.4,40.7,.02);slab(IN,OUT,2.6,16.4,.02);at('trim',[[IN,2.6,-.4],[OUT,2.6,-.4],[OUT,2.6,.02],[IN,2.6,.02]],ahead(F,-1),BAND,20)
 // bands of paler bricks: a wide circle, and lines across it
 let line=(p,w=.24)=>{for(let i=1;i<p.length;i++){let [a,b]=p[i-1],[c,d]=p[i],l=hypot(c-a,d-b),u=-(d-b)/l*w/2,v=(c-a)/l*w/2;at('trim',[[a+u,b+v,.03],[c+u,d+v,.03],[c-u,d-v,.03],[a-u,b-v,.03]],up,BAND,20,FLAT)}}
 let arc=(a,b,r,t0,t1)=>line(Array.from({length:15},(_,i)=>{let t=mix(t0,t1,i/14);return [a+r*cos(t),b+r*sin(t)]}))
 arc(22.4,31.5,7.4,-2.2,2.6);arc(14.6,29.5,5.6,-1.1,1.15);arc(31,30.5,5.6,2.1,4.2);for(let b of [25.4,30.6,35.8])line([[13,b],[32,b]]);for(let a of [18.6,26.2])line([[a,19],[a,40.6]])
 for(let [a,b] of [[18.2,23.3],[22.3,23],[24.8,23.1]]){let [x,z]=F.at(a,b);turned('trim',x,z,[[.62,0],[.62,.05],[.02,.09]],10,0x6f8a3c);for(let i=0;i<5;i++)bush(x+.35*cos(i*1.3),z+.35*sin(i*1.3),.14,.5,.3,0x8fae55,i/5);pole(0x6b5a45,x,LOW+.8-townGnd(x,z),z,.09,1.7,.09);for(let i=0;i<4;i++)bush(x+.5*cos(i*1.7+a),z+.5*sin(i*1.7+a),2+.25*(i%3),1.5,1.2,0x8fae5a,hash(i,a));stop(a,b,a,b,.12)}
 // tables of the café under two dark parasols
 for(let [a,b] of [[29.2,24.6],[29.4,28.4]]){let [x,z]=F.at(a,b);turned('trim',x,z,[[.04,0],[.04,2.35]],6,0xd9d6cc);turned('trim',x,z,[[1.5,2.1],[.03,2.7]],8,0x24292d);turned('trim',x,z,[[.45,.7],[.45,.75],[.02,.75]],8,0x3a2f27);stop(a,b,a,b,.45);for(let i=0;i<4;i++){let t=i*PI/2+.5,g=grid(x+.85*cos(t),z+.85*sin(t),-sin(t),cos(t));box_('trim',g,0,0,0,.42,.44,.42,0x4a1f1c);box_('trim',g,0,-.2,.44,.42,.42,.05,0x4a1f1c)}}})
// the steps to the upper court, nine of them, with a rail; walls and planters on both sides
add(22,45,20,()=>{
 for(let i=0;i<9;i++){let b=40.7+i*.3,y=RISE*(i+1);alongA(b,15.7,28.2,y-RISE,y,y,-1,BAND,20,'trim');slab(15.7,28.2,b,b+.32,y,i%2?0x9a8a7b:0x94857a)}
 for(let [a,s] of [[15.7,1],[28.2,-1]])at('trim',[[a,40.7,-.2],[a,43.4,-.2],[a,43.4,M+.05],[a,40.7,.2]],aside(F,s),CONCRETE)
 for(let a of [17.2])for(let y of [.5,.95]){bar(P(a,40.4,y),P(a,43.6,y+M),.06,STRUT);if(y>.9)for(let k=0;k<=3;k++)bar(P(a,40.4+k*1.06,y+M*k/3),P(a,40.4+k*1.06,M*k/3-.1),.06,STRUT)}
 slab(12.4,32.8,43.4,58,M+.01);slab(28.2,32.8,41,43.4,M+.01)
 box_('trim',F,30.5,41.05,-.3,4.6,M+1.15,.3,CONCRETE);box_('trim',F,30.5,41.05,M+.85,4.7,.08,.42,BAND);stop(28.2,41.05,32.8,41.05,.2);stop(28.2,41,28.2,43.2,.15);box_('trim',F,28.2,42.2,M,.25,.9,2.4,CONCRETE)
 // stepped planters by the plain wall, with clay pots
 for(let [b0,b1,h] of [[36.6,39.3,.7],[39.3,41.6,1.15],[41.6,43.6,M+.45]]){box_('trim',F,13.8,(b0+b1)/2,-.2,3.1,h+.2,b1-b0,CONCRETE);box_('trim',F,13.8,(b0+b1)/2,h,3.25,.07,b1-b0+.12,BAND);stop(12.4,(b0+b1)/2,15.2,(b0+b1)/2,.9);let [x,z]=F.at(14.3,(b0+b1)/2),q=hash(b0,h);turned('trim',x,z,[[.22,h],[.46,h+.38],[.4,h+.38],[.02,h+.32]],10,POT);bush(x,z,h+.6,1,.7,0x8fae6a,q);for(let e of [-1.1,-.6,1])bush(...F.at(13.8+e,(b0+b1)/2),h+.22,.9,.6,0x86a862,hash(e,b0))}
 // the second flight, to the west, and the terrace before the glass houses
 let c=H-M;for(let i=0;i<6;i++){let a=17.4-i*.35,y=M+c/6*(i+1);alongB(a,47,56,y-c/6,y,y,1,BAND,20,'trim');slab(a-.37,a,47,56,y,i%2?0x9a8a7b:0x94857a)}
 slab(-8,15.3,49.4,58,H+.01);slab(12.4,15.3,46,49.4,H+.01);slab(-8,41,58,64.8,H+.01);alongB(-8,49.4,64.8,-2,H,H,-1,CONCRETE,8,'trim');alongA(49.4,-8,-7.3,-2,H,H,-1,CONCRETE,8,'trim')
 for(let [b0,b1] of [[43.6,47],[56,58]]){box_('trim',F,15.3,(b0+b1)/2,0,.35,H+.5,b1-b0,CONCRETE);stop(15.3,b0,15.3,b1,.2)}alongA(46,12.4,15.3,M-.1,H,H,-1,CONCRETE,8,'trim');box_('trim',F,13.8,46,H,3,.5,.3,CONCRETE);stop(12.4,46,15.3,46,.2)
 box_('trim',F,28.2,58,0,25.8,H+.5,.4,CONCRETE);box_('trim',F,28.2,58,H+.5,25.9,.08,.55,BAND);stop(15.3,58,41,58,.25);box_('trim',F,41,61.4,0,.35,H+.9,7,CONCRETE);stop(41,58,41,64.8,.2)
 for(let a=16.4;a<32;a+=1.1){let q=hash(a,3);bush(...F.at(a,57.5),M+.55,1+.4*q,.8+.7*q,[0x86a862,0x9aa868,0x7f9f86][Math.floor(q*3)],q)}
 box_('trim',F,28.2,57.1,M-.1,25.4,.45,.18,CONCRETE)
 // the drop beside the upper court towards the trees in the east
 box_('trim',F,32.6,53.6,0,.35,M+.95,8.8,CONCRETE);stop(32.6,49,32.6,58,.2)})

// ---------------------------------------------------------------- timber posts with beams on them along both sides, hung on cables
const post=(a,b,y0,s)=>{box_('trim',F,a,b,y0-.3,.3,6,.3,TIMBER);box_('trim',F,a,b,y0+5,.36,.24,.36,GREENS);for(let k of [-1,1])bar(P(a,b,y0+5.1),P(a+s*1.4,b+k*2.2,y0+3.95),.03,GREENS);stop(a,b,a,b,.2)
 bush(...F.at(a+s*.35,b),y0+2.95,.95,.75,0xa7b39a,hash(a,b))}
const beams=(a0,a1,b0,b1,y,n)=>{for(let i=0;i<n;i++)box_('trim',F,mix(a0,a1,i/(n-1)),(b0+b1)/2,y,.09,.24,b1-b0,TIMBER);for(let m=Math.round((b1-b0)/2.5),k=0;k<=m;k++)box_('trim',F,(a0+a1)/2,mix(b0+.2,b1-.2,k/m),y-.22,a1-a0+.5,.22,.1,TIMBER)}
for(let [s,w,bs,b0,b1,y,a0,a1] of [[1,14.3,[22.3,27.4,32.5,37.5],19.4,41.6,0,12.3,16],[-1,29.7,[24.5,29.5,34.5,39.5],22.4,41.6,0,28.2,31.6]])add(w,(b0+b1)/2,14,()=>{for(let b of bs)if(!(s>0&&b>37))post(w,b,y,s);else{box_('trim',F,w,b,.7,.3,5,.3,TIMBER);box_('trim',F,w,b,5,.36,.24,.36,GREENS)}beams(a0,a1,b0,b1,y+3.85,5)})
for(let [w,bs,b0,b1,y,a0,a1] of [[14.2,[48.4,53,57.4],46.4,58.6,H,12.7,15.6],[26.4,[44.6,49,53.4,56.8],44,57.4,M,26.2,30.2]])add(w,(b0+b1)/2,9,()=>{for(let b of bs)for(let a of a1-a0>3.5?[a0+.2,a1-.2]:[w]){box_('trim',F,a,b,y-.3,.24,3.6,.24,TIMBER);stop(a,b,a,b,.17)}beams(a0,a1,b0,b1,y+3.3,6)})
add(24,61.4,14,()=>{for(let a of [16,20,27,31,35.5])for(let b of [59,63.6]){box_('trim',F,a,b,H-.3,.24,3.3,.24,TIMBER);stop(a,b,a,b,.17)}beams(14.6,37,58.6,64,H+3,2);for(let a=15.5;a<37;a+=1.35)box_('trim',F,a,61.3,H+3.24,.08,.2,5.6,TIMBER)})
// stone figures on tree stumps at the feet of the posts
const figure=(a,b,k)=>{let [x,z]=F.at(a,b);level(gnd(x,z));turned('trim',x,z,[[.27,0],[.24,.45+.3*hash(a,b)],[.02,.46+.3*hash(a,b)]],8,0x8a7a66);let y=.45+.3*hash(a,b),c=[0x8d938a,0x4c4a48,0x6f7a70,0xa39c8c][k%4];turned('trim',x,z,k%2?[[.17,y],[.1,y+.2],[.2,y+.45],[.08,y+.62],[.13,y+.78],[.02,y+.9]]:[[.2,y],[.22,y+.25],[.1,y+.4],[.17,y+.6],[.02,y+.72]],8,c);level(LOW);furniture.push([x,z,x,z,.28,false])}
for(let [i,[a,b]] of [[14.9,22.3],[14.9,27.4],[14.9,32.5],[29,29.5],[29,34.5],[29,39.3]].entries())add(a,b,3,()=>{for(let k=0;k<3;k++)figure(a+(k-1)*.12*(k%2?-1:1),b+(k-1)*.62,i+k)})

// ---------------------------------------------------------------- the way into the garden, under a small roof between the hall and the glass houses
add(8,57,11,()=>{let f=look(F,6.2,49.2,3),l=15.4,a0=5.2,a1=10.8 // along b, from the hall to the glass houses
 for(let [s,e] of [[0,a0],[a1,l]])for(let n=Math.ceil((e-s)/1.8),i=0;i<n;i++){let a=mix(s,e,i/n),b=mix(s,e,(i+1)/n);face('rail',[at3(f,a,0,H),at3(f,b,0,H),at3(f,b,0,H+2),at3(f,a,0,H+2)],ahead(f,1),0x26332c,17);bar(at3(f,a,0,H-.3),at3(f,a,0,H+2.1),.09,0x26332c)}
 for(let a of [a0,a1]){box_('trim',f,a,0,H-1,.7,3.6,.7,0x9a9284,18);let [x,z]=f.at(a,0);furniture.push([x,z,x,z,.4,false])}
 box_('trim',f,(a0+a1)/2,0,H+2.6,a1-a0+1.1,.72,.22,0x2f4a38);words('KIRSTENBOSCH',f,(a0+a1)/2,H+2.96,4.4,.48,'#f2efe2')
 furniture.push([...f.at(0,0),...f.at(a0,0),.1,false],[...f.at(a1,0),...f.at(l,0),.1,false])
 // a light roof on thin posts from the hall towards the glass houses
 for(let [a,b0,b1] of [[6.6,49.4,54.8],[8.6,54.8,60.6]]){let y=(q,b)=>H+3.3+.06*(q-6.6)+(b0>50?-.12:0),q=[[a,b0],[a,b1],[11.9,b1],[11.9,b0]];at('shell',q.map(([u,v])=>[u,v,y(u,v)]),up,0x86b3ae,21)
  for(let [u,v] of b0<50?[[6.75,49.7],[6.75,54.5],[11.75,49.7]]:[[11.75,54.9],[8.75,60.3],[11.75,60.3]]){box_('trim',F,u,v,H-.5,.1,y(u,v)-H+.45,.1,GREENS);stop(u,v,u,v,.08)}
  for(let u of [a+.05,11.85])bar(P(u,b0,y(u,b0)-.08),P(u,b1,y(u,b0)-.08),.12,GREENS)}})

// ---------------------------------------------------------------- the car park: walls, lamps, who parks there, and yellow arrows
const V=[-F.uz,F.ux] // the rows run the way b does
const YARD=[[4569,8041.7],[4588,8043.3],[4617,8043.3],[4622.5,8048],[4623,8056],[4615.5,8066],[4606.7,8081.7],[4598.3,8100],[4593.3,8115],[4586.7,8130],[4581.7,8145],[4573.3,8165],[4570,8181.7],[4564.2,8190.8],[4550,8180],[4550,8172],[4566,8143],[4570,8133],[4558,8124],[4529,8107],[4534.4,8094.4],[4537.5,8083.3],[4545.8,8070],[4555.8,8059.2],[4563.5,8046.5]] // as in tools/city.py
// the wall on the west side hides a store house, and ends at it
add(-4,-7,14,()=>{for(let [a,b,c,d,h] of [[0,2.9,-2.2,2.9,2.7],[-2.2,2.9,-2.2,-5.9,2.7],[-2.2,-5.9,-6.45,-18,2.5]]){let l=hypot(c-a,d-b),p=F.at(a,b),q=F.at(c,d),f=grid(...p,q[0]-p[0],q[1]-p[1]);box_('trim',f,l/2,0,-1.2,l+.2,h+1.2,.26,PIER);box_('trim',f,l/2,0,h,l+.3,.08,.38,BEAM);stop(a,b,c,d,.16)}
 for(let k=0;k<4;k++){let [x,z]=F.at(-2-k*.9,-7.2-k*3.1);pole(0x4f5a55,x,.65,z,.05,1.3,.05);box(0x1f6b4a,x,1.45,z,.36,.42,.04,0,Math.atan2(F.ux,F.uz));furniture.push([x,z,x,z,.06,false])}
 let [x,z]=F.at(-.9,-5.6);level(gnd(x,z));turned('trim',x,z,[[.24,0],[.24,1.15],[.27,1.15],[.27,1.25],[.03,1.34]],10,0xb3201c);furniture.push([x,z,x,z,.26,false])}) // the red letter box
const lamp=(x,z)=>PIECES.push([x,z,3,()=>toppling('lamp',x,z,()=>{pole(TEAL,x,.25,z,.2,.5,.2);pole(TEAL,x,1.9,z,.11,3.4,.11);pole(0xf2ecd4,x,3.72,z,.3,.26,.3);pole(TEAL,x,3.9,z,.86,.1,.86);lights9.push([x,z,3.7])})])
for(let q of [[4574.2,8059.6],[4562.4,8080.6],[4592.4,8059.2],[4573.6,8091.2],[4607.4,8063.6],[4584.6,8102.6],[4579.6,8115.6],[4583,8143.4],[4575.5,8163.5]])lamp(...q)
// trees in the beds and between the rows of cars: a place, height and width
const TREES=[[4579.3,8052.5,5.4,5.5],[4571.7,8063.3,6,6.5],[4563.3,8076.7,6.2,7],[4557.2,8086.5,7,9],[4596.7,8052.5,5,5],[4590.8,8061.7,5,5],[4588.3,8066.7,4.6,4],[4578.3,8081.7,5,4.6],[4575.8,8086,4.8,4.6],[4568.6,8099.4,6.4,8],
 [4611.5,8053.5,5.6,6],[4605.8,8066.7,5.4,5.6],[4602.5,8072,4.6,4.2],[4595.6,8083.8,5.4,5.6],[4585.8,8098.3,5.2,5.6],[4583.3,8104.8,4.8,4.6],[4578.8,8112.2,7,9]]
const plot=(x,z,r)=>PIECES.push([x,z,r+1,()=>{ // a bed of low leaves inside an edge of bricks
 for(let i=0,n=Math.round(r*4.4);i<n;i++){let t=i*2*PI/n,s=(i+1)*2*PI/n,g=grid(x+r*cos(t),z+r*sin(t),x+r*cos(s)-x-r*cos(t),z+r*sin(s)-z-r*sin(t)),l=hypot(cos(s)-cos(t),sin(s)-sin(t))*r;level(gnd(x+r*cos(t),z+r*sin(t)));box_('trim',g,l/2,0,-.1,l+.03,.2,.16,0x97806c);level(0)}
 for(let i=0;i<r*r*2.1;i++){let t=i*2.4,k=(r-.55)*Math.sqrt(hash(i,x)),q=hash(z,i);shape(shrub,new T.Color(q<.25?0xb6bf6a:0x86a856).multiplyScalar(.7+.35*q),x+k*cos(t),.22,z+k*sin(t),.75+.4*q,.45+.25*q,.75+.4*q,0,q*6)}}])
for(let p of [[4579.3,8052.5,2.8],[4557.2,8086.5,4.6],[4596.7,8052.5,2.8],[4568.6,8099.4,3.4],[4611.5,8053.5,3],[4578.8,8112.2,4.6]])plot(...p)
const CARS=[] // rows: from where to where, how far beside that line, and which way they point. The game leaves some of the bays empty
for(let [x,z,u,v,side,turn] of [[4575.4,8056.2,4560.6,8082.6,-2.9,-.15],[4575.4,8056.2,4560.6,8082.6,2.9,-.15],[4593.6,8055.6,4572,8094.4,-2.7,1.04],[4593.6,8055.6,4572,8094.4,2.7,1.04],[4608.8,8057,4583,8106,-2.8,-.05],[4608.8,8057,4583,8106,2.8,.54]]){
 let l=hypot(u-x,v-z),n=Math.floor(l/2.7),d=[(u-x)/l,(v-z)/l];for(let i=0;i<n;i++){let s=(i+.5)*l/n;CARS.push([x+d[0]*s+d[1]*side,z+d[1]*s-d[0]*side,Math.atan2(cos(turn),sin(turn))+(hash(x,i+side)<.3?PI:0)])}}
for(let [x,z,r] of [[4550,8071,.4],[4548.4,8073.6,.4],[4546.8,8076.2,.4],[4571.2,8176.4,-.95],[4569.4,8179.6,-.95]])CARS.push([x,z,r+PI/2])
// lines and arrows in yellow
const YELLOWS=0xd2ab3c,arrow=(x,z,r)=>PIECES.push([x,z,4,()=>{let s=sin(r),c=cos(r);paintLine(x,z,r,2.6,.18,YELLOWS);for(let e of [-1,1])paintLine(x+s*1.2+e*c*.28,z+c*1.2-e*s*.28,r-e*.75,.95,.18,YELLOWS)}])
const BACK=Math.atan2(V[0],V[1])
for(let [x,z,r] of [[4561.6,8061,BACK],[4562.4,8094.6,BACK+PI],[4583,8066,BACK+PI],[4600.8,8067,BACK],[4588.6,8118,BACK+.3],[4586.6,8117,BACK+.3],[4582.4,8126.8,BACK-.1],[4606,8076,BACK]])arrow(x,z,r)
PIECES.push([4583,8134,14,()=>{for(let i=0;i<5;i++){let [x,z]=F.at(58.2,14+i*3.4);paintLine(x,z,BACK+PI/2+.12,5.4,.11,YELLOWS)}}])

function store_(){level(LOW)
 let y=a=>2.9-.12*(a+6.5);alongB(-6.5,-18,7.4,-2,y(-6.5),y(-6.5),1);alongB(-14.4,-18,7.4,-2,y(-14.4),y(-14.4),-1);slope(-18,[[-14.4,y(-14.4)],[-6.5,y(-6.5)]],-1);slope(7.4,[[-14.4,y(-14.4)],[-6.5,y(-6.5)]],1)
 at('shell',[[-14.9,-18.4,y(-14.9)],[-14.9,7.8,y(-14.9)],[-6.1,7.8,y(-6.1)],[-6.1,-18.4,y(-6.1)]],up,0x8d949b,21)}
const mine=(x,z,i,j)=>Math.floor(x/500)===i&&Math.floor(z/500)===j
const block_=(p,floors,draw)=>{let q=p.map(v=>F.at(...v)),b=[floors,Math.round(Math.abs(q.reduce((s,[x,z],i)=>{let [u,v]=q[(i+1)%q.length];return s+x*v-u*z},0)/2)),q,'',999,'yes'];b.paint=TAN;b.draw=()=>{try{draw()}finally{level(0)}};b.carWalls=q.map((v,k)=>[v,q[(k+1)%q.length]]);return b}
const HOUSES=()=>[block_([[0,3],[IN,3],[IN,16.4],[12.4,16.4],[12.4,18.3],[-8,18.3],[-8,13.6],[0,13.6]],2,tickets),block_([[OUT,3],[39.1,3],[39.1,5],[52,5],[52,16.4],[OUT,16.4]],2,restaurant),
 block_([[-10.9,18.3],[11.6,18.3],[11.6,49],[6,49],[-7.3,49]],1,hall),block_([[-14.4,-18],[-6.5,-18],[-6.5,7.4],[-14.4,7.4]],1,store_),block_([[32.8,18.3],[37.5,18.3],[37.5,17],[51,17],[51,54],[37.5,54],[37.5,49],[32.8,49]],2,shops)]
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='kirstenbosch'||i<8||i>9||j!==16)return
 let near=(x,z,m=0)=>{let [a,b]=F.back(x,z);return a>-12-m&&a<56+m&&b>-1-m&&b<65+m||a>-15-m&&a<-6+m&&b>-19-m&&b<8+m},lot=(x,z)=>inside(x,z,YARD)
 let mid=b=>b[2].reduce(([x,z],q)=>[x+q[0]/b[2].length,z+q[1]/b[2].length],[0,0])
 data.B=data.B.filter(b=>b[5]==='greenhouse'||!near(...mid(b))||b[1]<200&&F.back(...mid(b))[1]>60);if(i===9)data.B.push(...HOUSES())
 for(let k of ['lamps','cars','trees'])data[k]=(data[k]||[]).filter(r=>!lot(r[0],r[1])&&!near(r[0],r[1],k==='trees'?1:0))
 for(let [x,z,h,w] of TREES)if(mine(x,z,i,j))data.trees.push([x,z,0,h,w])
 for(let c of CARS)if(mine(c[0],c[1],i,j))data.cars.push(c)
 for(let [x,z,r,fn] of PIECES)if(mine(x,z,i,j))(data.local??=[]).push([x,z,r,fn])})
})()
