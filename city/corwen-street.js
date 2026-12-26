'use strict' // keeps the names of the functions below out of the game's own
// Corwen Street in Claremont where it meets Dreyer Street and Vineyard Road, drawn with the tools of city/by-hand.js: the offices at
// number 18 to 20 with their round corners and white edges, a coffee shop behind clear glass under them, and beside them the row of
// shops under a white wall with louvres and the flats that stand back above it. Read off Street View of August 2025 and off aerial
// pictures by eye. The pictures were only looked at. Names are plain lettering. city/dreyer-street.js puts it in its place.
{
const {PI,sin,cos,hypot,round,min,max,abs}=Math
const H=CITY.byHand(),{wall,lying,sheet,box,beam,rails,solid,front,at,pairs,ground,ONE}=H
const HUES={edge:0xebe8df,soffit:0xcdc3ab,frame:0xdfe3dc,slat:0x8f8b74,blind:0xc3cdba,shade:0xe4e6e1,glass:0x7b756c,glass2:0x6d6a66,glass3:0x87857b,night:0x2b2a28,gap:0x5c6163,transom:0x5f5c50,mint:0xa3cfc6,steel:0x2f3836,brick:0xb18c7b,back:0x99604d,paint:0xcfc8bf,blue:0x55749e,rust:0x7d3b28,plaster:0xe2e0d9,wood:0xc9a873,orange:0xe5a24e,sand:0xc9a86e,green:0x55753d,leaf:0x6b8a4a,
 white:0xf0efea,cap:0x5d6062,louvre:0xb2b7b4,canopy:0x8f9390,under:0x4c4f50,slate:0x777c7f,pale:0x94999b,dark:0x24272a,stone:0xc9bfae,olive:0x2b9fd0,bed:0xcf2a2f,recess:0xa39d91,door:0x3a3f43,pot:0x4a4c4c}
const C={},paint=()=>{if(!C.white)for(let k in HUES)C[k]=H.tone(HUES[k])}
const hash_=n=>{let s=sin(n*127.1)*43758.5453;return s-Math.floor(s)}

// ---------------------------------------------------------------- number 18 to 20: glass and blinds between white edges, eight storeys
{
const UP=[[7254.2,7019.7],[7268.4,7018.1],[7275.1,7023.3],[7276.6,7034.8],[7271.4,7041],[7259.2,7042.1],[7250.9,7042.6]] // the edges of the floors stand far out over the pavement of Corwen Street
const DOWN=[[7254.1,7023.7],[7269.4,7022.3],[7274.6,7025.6],[7275.1,7034.8],[7272.6,7038.8],[7268.6,7041.2],[7250.9,7042.4]]
const FIRST=4.35,HIGH=2.7,FLOORS=7,THICK=.3
// corners as round as the real ones, and the same line further in
const soft=(p,r)=>p.flatMap((q,i)=>{let o=p.at(i-1),e=p[(i+1)%p.length];if(!i||i===p.length-1)return [q];let a=at(q,o,r/hypot(o[0]-q[0],o[1]-q[1])),b=at(q,e,r/hypot(e[0]-q[0],e[1]-q[1]));return [0,.33,.67,1].map(t=>at(at(a,q,t),at(q,b,t),t))})
const inner=(p,d)=>p.map((q,i)=>{let o=p.at(i-1),e=p[(i+1)%p.length],n=([a,b],[c,f])=>{let l=hypot(c-a,f-b)||1;return [(f-b)/l,(a-c)/l]},m=n(o,q),k=n(q,e),s=d/max(.35,1+m[0]*k[0]+m[1]*k[1]);return [q[0]-(m[0]+k[0])*s,q[1]-(m[1]+k[1])*s]})
const WIDE=[2.4,.95,2.1,2.3,.95,1.9]
function floors(){
 let edge=soft(UP,1.7),line=inner(edge,.6)
 for(let i=0;i<=FLOORS;i++){let y=FIRST+i*HIGH
  pairs(edge,false).forEach(([a,b])=>wall('shell',a,b,y-THICK,y,C.edge,8));lying('shell',edge,y,1,C.edge);lying('shell',edge,y-THICK,-1,C.soffit);if(i===FLOORS)break
  pairs(line,false).forEach(([p,q],n)=>{let l=hypot(q[0]-p[0],q[1]-p[1]),cuts=[0];if(l>2.6){let k=(i*2+n)%6;while(cuts.at(-1)<l-1.2)cuts.push(cuts.at(-1)+WIDE[k++%6]);cuts=cuts.map(c=>c*l/cuts.at(-1))}else cuts.push(l)
   let f=front(p,q),top=y+HIGH-THICK;cuts.slice(1).forEach((b,k)=>{let a=cuts[k],w=b-a,r=hash_(i*17+n*5+k*3.7);f.pane(a,b,y,top,0,[C.glass,C.glass2,C.glass3][(i+n+k)%3])
    if(w<1.3&&l>2.6)f.pane(a+.04,b-.04,y+.04,top,.03,r>.9?C.mint:C.slat,r>.9?13:6);else f.pane(a+.04,b-.04,y+.65+r*.7,top,.03,r<.45?C.blind:C.shade,r<.45?6:13)
    f.slab(b-.05,b+.05,y,HIGH-THICK,.07,C.frame)})})}
 // the board of an agent behind the glass of the first floor, towards Dreyer Street
 let N=pairs(line,false).filter(([p,q])=>hypot(p[0]-q[0],p[1]-q[1])>4);for(let [k,a,b] of [[1,.9,5],[2,1.6,7.2]]){let f=front(...N[k]);f.pane(a,b,FIRST+.35,FIRST+.88,.05,C.orange);f.words('NOW LETTING',b-1.3,FIRST+.62,2.6,.4,0xf6f2ea,.1)}
 // the roof: a terrace with a border of shrubs
 let y=FIRST+FLOORS*HIGH;lying('shell',inner(edge,3.4),y+.05,1,C.sand,10);pairs(inner(edge,1.9),false).forEach(([p,q],n)=>{let l=hypot(q[0]-p[0],q[1]-p[1]),k=max(1,round(l/1.5));for(let i=0;i<k;i++){let m=at(p,q,(i+.5)/k),h=.5+hash_(n*9+i)*.6;box('trim',...m,y,h,1.7,1.7,i%2?C.green:C.leaf,18)}})
 // the back, over the roof of the shops: painted brick, and red brick at the end, with small holes in it
 let w=front(UP.at(-1),UP[0]);w.pane(0,w.l,-.6,y+.7,.05,C.paint,20,ONE,'shell');w.slab(0,5.2,-.6,y+1.4,.2,C.back,20,.04,'shell');for(let i=0;i<34;i++){let s=.6+((i*.618)%1)*(w.l-1.2);w.slab(s-.08,s+.08,11+((i*.377)%1)*(y-12),.16,s<5.2?.24:.09,C.dark,13,s<5.2?.2:.05)}}
function shop(){
 let top=FIRST-THICK,N=pairs(DOWN,false).map(([p,q])=>front(p,q)),low=f=>min(ground(...f.P(0)),ground(...f.P(f.l)))-.4,glass=(f,a,b,y,n)=>{f.pane(a,b,y,top,0,C.steel,27,[n,1,.03,1]);for(let k=0;k<=n;k++)f.slab(a+(b-a)*k/n-.035,a+(b-a)*k/n+.035,y,top-y,.05,C.steel)},column=(f,s)=>{f.slab(s-.28,s+.28,.2,3,.04,C.blue,13);f.slab(s-.28,s+.28,3.2,top-3.2,.04,C.steel,13)}
 let [n,door,east,s1,s2,south]=N;for(let f of N)solid(f.P(0),f.P(f.l),.05)
 // towards Corwen Street: white plaster, then glass on a pale kerb
 n.pane(0,4.4,low(n),top,.02,C.plaster,8,ONE,'shell');for(let i=0;i<5;i++)for(let j=0;j<8;j++)n.pane(.3+i*.2,.42+i*.2,1+j*.24,1.14+j*.24,.03,C.dark);n.pane(4.4,n.l,low(n),.35,.04,C.plaster,8);glass(n,4.4,n.l,.35,5);column(n,12.1)
 // the doors at the corner, between white posts and panels the colour of rust
 door.pane(0,door.l,low(door),.18,.03,C.plaster,8);door.pane(0,2.5,.15,3.2,-.02,C.night);for(let s of [.7,1.72,2.44])door.slab(s-.02,s+.02,.15,3.05,.03,C.steel);door.pane(1.86,2.3,1.5,1.62,0,C.shade);door.pane(.16,.62,.15,3.2,.02,C.rust);door.pane(2.8,3.5,.15,3.2,.02,C.rust);glass(door,3.5,door.l,.35,1);door.pane(0,3.5,3.55,top,0,C.transom);for(let s of [1.2,2.4])door.slab(s-.02,s+.02,3.55,top-3.55,.04,C.steel);door.slab(-.1,3.5,3.2,.36,.1,C.steel);for(let s of [0,2.65])door.slab(s-.15,s+.15,low(door),3.2-low(door),.14,C.shade,8)
 // towards Dreyer Street and Vineyard Road: a foot of old brick
 for(let f of [east,s1,s2,south]){f.pane(0,f.l,low(f),.72,.05,C.brick,20);f.slab(0,f.l,.7,.05,.1,C.brick);glass(f,0,f.l,.74,f===south?7:f===east?4:2)}
 column(east,east.l*.48);for(let [f,s,w,y] of [[east,8.1,1.15,2.1],[east,1.3,.55,2.35]]){let P=(a,b)=>[...f.P(s+a,.07),y+b];sheet('trim',[P(-w,0),P(0,-w*.62),P(w,0),P(0,w*.62)],[...f.n,0],C.wood,13,true);if(w>1)f.words('COFFEE',s,y,1.5,.3,0x6a4a30,.09)}
 south.pane(8,10,low(south),3,.08,C.rust,19,[2,1,.05,.4]);south.slab(7.9,10.1,3,.2,.14,C.steel)}
CITY.dreyerHouses.push({plan:DOWN,storeys:8,high:2.9,draw(){paint();H.Y=gnd(7280.9,7016.6);floors();shop()}})
}

// ---------------------------------------------------------------- the row of shops, and the flats above it
// The wall towards the street runs from B up to A, the wall of the flats from E to D and, a little further back, from G to F
{
const A=[7254.1,7023.7],B=[7219.2,6986.5],Z=[7203.3,6978.7],D=[7239.3,7024.6],E=[7222.1,7006.3],F=[7219.8,7008.7],G=[7191.3,6977.8]
const STRIP=[A,B,Z,[7197.6,6984.8],F,E,D,[7252.9,7030.7]],SPLIT=35.4,TERRACE=9.2,LOW=6.5 // the white wall is so long, then dark ones; the floor of the terrace on top, and of the one beside it
function shops(){
 let f=front(B,A),p=(a,b,...r)=>f.pane(f.l-b,f.l-a,...r),s=(a,b,...r)=>f.slab(f.l-b,f.l-a,...r),w=(t,a,...r)=>f.words(t,f.l-a,...r),low=min(ground(...f.P(0,.5)),ground(...f.P(f.l,.5)))-.5 // a and b: metres from the corner of the round offices
 p(0,SPLIT,4.9,TERRACE+.55,0,C.white,8,ONE,'shell');s(0,SPLIT,TERRACE+.5,.07,.1,C.cap);lying('shell',[A,B,E,D,[7252.9,7030.7]],TERRACE,1,C.sand,10);lying('shell',[B,Z,[7197.6,6984.8],F,E],LOW,1,C.sand,10);wall('shell',E,B,LOW-.2,TERRACE+.55,C.white) // the part before the garages is lower
 for(let k=0;k<12;k++){let a=4.8+k*2.65;p(a,a+1.55,7.35,9.35,.03,C.gap,13);for(let i=0;i<10;i++)s(a,a+1.55,7.4+i*.2,.11,.09,C.louvre)}
 rails([f.P(f.l,-.35),f.P(f.l-SPLIT,-.35)],TERRACE+.5,.75,C.cap)
 for(let k=0;k<10;k++){let [x,z]=f.P(f.l-3.4-k*3.4,-1.15);H.round('trim',x,z,[[.36,TERRACE],[.42,TERRACE+.5],[.36,TERRACE+.5]],8,C.pot);H.round('trim',x,z,[[.3,TERRACE+.45],[.62,TERRACE+.72],[.72,TERRACE+1.05],[.58,TERRACE+1.4],[.02,TERRACE+1.6]],8,k%2?C.green:C.leaf,18)}
 // the canopy over the pavement, and the darker walls to the north of it
 for(let [o,out] of [[f,1.95]]){o.slab(0,o.l,4.7,.26,out,C.canopy,13,0,'shell');lying('shell',[o.P(0,out),o.P(o.l,out),o.P(o.l),o.P(0)],4.69,-1,C.under)}
 for(let [o,a,b] of [[f,0,f.l-SPLIT]]){o.pane(a,b,4.9,9.3,0,C.slate,8,ONE,'shell');o.slab(a,b,5.6,.9,.25,C.pale,8);o.slab(a,b,9.2,.14,.12,C.cap);for(let y of [7.3,7.9,8.5])o.slab(a,b,y,.05,.06,C.cap)}
 wall('shell',STRIP[3],Z,low,LOW,C.slate)
 // the shops
 p(0,f.l,low,4.7,-.02,C.dark,13,ONE,'shell');// the wall from Z to B, with the garages, is in city/corwen-west.js
 s(4.3,9.2,3.55,.95,.35,C.olive,13,.03);w('Olive Cafe',6.75,4.05,4.6,.75,0xf6f6f3,.38);p(4.4,9.1,.3,3.5,.03,C.white,27,[3,1,.03,1]);s(9.35,14,3.6,.95,.3,C.dark,13,.03);p(9.5,13.9,.3,3.5,.03,C.white,27,[4,1,.03,0])
 s(14.2,30.6,3.45,1.15,.4,C.bed,13,.03);w('Dial a Bed',22,4.03,6.9,1,0xf6f6f3,.43);p(14.5,28,.3,3.4,.03,C.white,27,[8,1,.03,3]);p(28,30.4,low,3.45,.04,C.bed)
 p(31.2,37.5,.2,3.4,.03,C.pale,19,[4,1,.02,.35]);p(38,44.5,.2,3.4,.03,C.pale,27,[4,1,.03,0]);p(45,50.6,.2,3.4,.03,C.pale,19,[3,1,.02,.35]);for(let [a,b,c] of [[32,34.4,C.bed],[45.6,47.4,C.shade]])p(a,b,1.2,2.6,.05,c);for(let a of [4.1,9.25,14.1,30.8,37.75,44.75])s(a-.22,a+.22,low,3.6-low,.18,a>14&&a<31?C.stone:C.white,8)
 solid(B,A,.1);solid(Z,B,.1)}
// Balconies with white parapets between walls with windows. Behind them the wall of the map's building stands a little further back
const BASE=9.8,STOREY=4,DEEP=1.6
function flats(){
 let f=front(E,D),l=f.l,glass=(o,a,b,y,Y,out,n,k)=>{o.window(a,b,y,Y,C.white,[n,1],{out,lit:.5,bar:.04,sill:.06,sillColour:C.white});if(k%3)o.pane(a+.06,b-.06,Y-(Y-y)*(k%3?.35+.2*(k%2):0),Y-.05,out+.015,C.shade)} // some with a blind
 let balcony=(a,b,n)=>{for(let k=0;k<5;k++){let y=BASE+k*STOREY;f.slab(a,b,y-.3,.3,0,C.white,8,-DEEP,'shell');f.pane(a,b,y,y+STOREY-.3,-DEEP+.04,C.recess,8);glass(f,b-.5-(b-a)*.62,b-.5,y+.05,y+2.3,-DEEP+.08,3,k+n);f.slab(a,b,y-.3,1.15,.06,C.white,8,-.08,'shell');f.slab(a,b,y+1.15,.05,.02,C.cap,13,-.03);for(let q of [a+.04,(a+b)/2,b-.04])f.slab(q-.02,q+.02,y+.85,.31,.02,C.cap,13,-.02)}}
 let between=(a,b,n)=>{f.slab(a,b,TERRACE-.4,31-TERRACE,0,C.white,8,-DEEP,'shell');for(let k=0;k<5;k++){let y=BASE+k*STOREY+1.15,m=(a+b)/2;glass(f,m-1.15,m+1.15,y,y+1.75,.03,2,k*2+n)}}
 ;[[0,4,0],[4,9,1],[9,12.6,0],[12.6,17.4,1],[17.4,20.7,0],[20.7,l,1]].forEach(([a,b,open],n)=>(open?balcony:between)(l-b,l-a,n));f.slab(0,l,29.75,1.3,.1,C.white,8,-DEEP,'shell');lying('shell',[f.P(0,.1),f.P(l,.1),f.P(l,-DEEP),f.P(0,-DEEP)],31.08,1,C.canopy);wall('shell',f.P(0,-DEEP),f.P(0),TERRACE-.4,31,C.white,8);wall('shell',f.P(l),f.P(l,-DEEP),TERRACE-.4,31,C.white,8)
 // the part further north: narrow bays between fins, and a tower at the end
 let g=front(G,F),n=g.l;g.pane(0,n,LOW-.3,TERRACE,-DEEP+.05,C.white,8,ONE,'shell');for(let k=0;k<7;k++){let a=n-(1.2+k*4.6),b=a-4.6;g.slab(a-.14,a+.14,TERRACE-.4,30.6-TERRACE,0,C.white,8,-DEEP,'shell');for(let j=0;j<5;j++){let y=BASE+j*STOREY;g.slab(b,a,y-.3,1.45,-.12,C.white,8,-DEEP,'shell');g.pane(b,a,y+1.15,y+STOREY-.3,-DEEP+.05,C.recess,8);glass(g,a-2.8,a-.5,y+1.2,y+3.1,-DEEP+.09,2,k+j*2)}}
 g.slab(n-33.6,n,29.75,1,0,C.white,8,-DEEP,'shell');g.slab(0,n-33.4,TERRACE-.4,31-TERRACE,.05,C.white,8,-DEEP,'shell');for(let s of [2.6,6.2])for(let j=0;j<5;j++)glass(g,s-.6,s+.6,BASE+j*STOREY+1.2,BASE+j*STOREY+2.6,.09,1,j)}
CITY.dreyerHouses.push({plan:STRIP,storeys:2,high:4.6,draw(){paint();H.Y=gnd(7280.9,7016.6);shops();flats()}})
}
}
