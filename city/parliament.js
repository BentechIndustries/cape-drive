// The notable buildings around the Company's Garden, modelled by hand: Parliament (the building of 1885, the old Assembly
// chamber and the National Assembly of 1983), Tuynhuys and the house beside it, the National Library, the National Gallery,
// the Centre for the Book, the High Court, the two synagogues and the Holocaust Centre.
// Outlines come from the map; roofs were traced from aerial pictures, and fronts and proportions follow Street View and
// photographs. Heights are estimates. None of the pictures are in the game. Grid and helpers: city/garden.js, city/landmarks.js.
(()=>{
const {grid,at3,ahead,aside,up,face,glazed,box_,turned,column,hip,opening,flat,around,strip,ledge,look,wallsOf,mass,bays,cornice,gable,words,level}=CITY.mason
const G=CITY.gardenGrid,ground=(a,b)=>gnd(...G.at(a,b))
const WHITE=0xf0ede4,PLASTER=0xe9e6dc,BRICK=0x8c6354,SLATE=0x595c5f,TILE=0x84594a,TIN=0x9fa5a3,PALEROOF=0xdcdad2,SAND=0xc6ab7c,DRESSED=0xd9c6a0,TEAK=0x6b4a33,DARK=0x23262a
// a pilaster or pier on a wall: t metres along it from the middle
const pier=(w,t,y0,y1,colour,wide=.55,deep=.28)=>{let x=w.x-t*w.nz,z=w.z+t*w.nx;block(store('trim',x,z),x+w.nx*deep/2,z+w.nz*deep/2,Y+y0,y1-y0,wide,deep,w.nx,w.nz,C3(colour),8,.3,false)}
let Y=0;const on=y=>{Y=y;level(y)}
const urn=(f,a,b,y,s=1,c=WHITE)=>turned('trim',...f.at(a,b),[[.3*s,y],[.14*s,y+.25*s],[.42*s,y+.8*s],[.34*s,y+1.1*s],[.12*s,y+1.25*s],[.04*s,y+1.6*s]],8,c)
// a railing of turned balusters under a coping, as one flat piece
const balustrade=(w,y,h=.95,c=WHITE)=>{strip('rail',w.x-w.nx*.1,w.z-w.nz*.1,w.l,w.nx,w.nz,y,y+h-.15,c,17);cornice(w,y+h-.18,.18,.12,c);let n=Math.max(1,Math.round(w.l/6));for(let i=0;i<=n;i++)pier(w,(i/n-.5)*(w.l-.6),y-.05,y+h,c,.6,.18)}
// a pediment on the grid g (b into the building): its foot at height y, from b0 back to b1
function pediment(g,w,y,rise,b0,b1,c,roof,type=11,relief=true){
 let h=w/2;face('shell',[at3(g,-h+.3,b0+.45,y),at3(g,h-.3,b0+.45,y),at3(g,0,b0+.45,y+rise-.3)],ahead(g,-1),c)
 for(let s of [-1,1]){face('shell',[at3(g,s*(h+.2),b0,y),at3(g,s*(h+.2),b1,y),at3(g,0,b1,y+rise),at3(g,0,b0,y+rise)],[g.ux*s*rise,h,g.uz*s*rise],roof,type)
  face('trim',[at3(g,s*(h+.2),b0-.02,y-.05),at3(g,0,b0-.02,y+rise),at3(g,0,b0-.02,y+rise-.6),at3(g,s*(h-1.4),b0-.02,y-.05)],ahead(g,-1),c);face('trim',[at3(g,s*(h-1.4),b0,y-.05),at3(g,0,b0,y+rise-.6),at3(g,0,b0+.45,y+rise-.6),at3(g,s*(h-1.4),b0+.45,y-.05)],[-g.ux*s,-1,-g.uz*s],c)}
 if(relief){let r=rise*.27,[x,z]=g.at(0,b0+.4);face('trim',Array.from({length:10},(_,i)=>[x+r*.8*cos(i*PI/5)*g.ux,Y+y+rise*.4+r*sin(i*PI/5),z+r*.8*cos(i*PI/5)*g.uz]),ahead(g,-1),0xd9d2c0);for(let s of [-1,1])for(let k of [1,2])box_('trim',g,s*r*1.25*k,b0+.38,y+.1,r*.8,rise*(.62-.2*k),.16,0xd9d2c0)}
 face('shell',[at3(g,-h,b1,y),at3(g,h,b1,y),at3(g,0,b1,y+rise)],ahead(g,1),c)}
// a row of n columns in front of a wall, with what they carry and stairs up to them. b=0 of the grid g is the wall, d how far they stand out
function portico(g,w,n,d,y0,y1,r,{c=WHITE,roof=SLATE,rise=w*.19,ent=1.7,stairs=true,ped=0,back=2,type=11,wide=w+1.4}={}){
 let floor=y0-ped
 if(stairs&&floor>.3){box_('trim',g,0,-d/2-.3,-3,w+1,3+floor,d+1.5,0xcdc7b8);let k=Math.max(2,Math.round(floor/.34));for(let i=1;i<k;i++)box_('trim',g,0,-d-1-i*.38,-1.5,w-1,1.5+floor*(1-i/k),.8,0xc6c0b0)}
 for(let i=0;i<n;i++){let a=(i/(n-1)-.5)*(w-r*2.8);if(ped){box_('trim',g,a,-d,floor,r*3,ped,r*3,c);box_('trim',g,a,-d,floor+ped-.2,r*3.4,.2,r*3.4,c)}column(g,a,-d,y0,y1,r,c,12);let [x,z]=g.at(a,-d);furniture.push([x,z,x,z,r*1.5,false])}
 for(let s of [-1,1])box_('trim',g,s*(w/2-r*1.4),-.15,y0,r*2.2,y1-y0,.4,c)
 box_('shell',g,0,(back-d-r*1.6)/2,y1,w+.4,ent,d+r*1.6+back,c);box_('trim',g,0,(back-d-r*1.6)/2,y1+ent*.4,w+.7,.12,d+r*1.6+back+.2,c);box_('trim',g,0,(back-d-r*1.6)/2,y1+ent-.1,wide+.3,.4,d+r*1.6+back+1.1,c)
 let m=Math.round(w/.7);for(let i=0;i<m;i++)box_('trim',g,((i+.5)/m-.5)*w,-d-r*1.6-.18,y1+ent-.36,.32,.26,.3,c)
 if(rise)pediment(g,wide,y1+ent+.28,rise,-d-r*1.6-.5,back+1,c,roof,type)}
// a hipped roof with an edge under it
const roofOver=(a0,a1,b0,b1,y,h,c,type=11,i0,i1)=>hip(G,a0,a1,b0,b1,y,h,c,type,i0,i1,WHITE)
// a dormer that looks along side s of the grid: its middle, its foot, and how far it goes back
const dormer=(a,b,side,y,w=1.5,h=1.7,c=WHITE,roof=SLATE)=>{let g=look(G,a,b,side);box_('trim',g,0,.9,y-.6,w,h+.6,1.8,c);let [x,z]=g.at(0,-.02);opening(x,z,y+.25,w*.55,h*.62,g.uz,-g.ux,c,{round:false,rim:0,nyw:2});for(let s of [-1,1])face('trim',[at3(g,s*(w/2+.15),-.15,y+h),at3(g,s*(w/2+.15),2.2,y+h),at3(g,0,2.2,y+h+w*.4),at3(g,0,-.15,y+h+w*.4)],[g.ux*s,1.2,g.uz*s],roof,11);face('trim',[at3(g,-w/2,-.02,y+h),at3(g,w/2,-.02,y+h),at3(g,0,-.02,y+h+w*.38)],ahead(g,-1),c)}
// a plain dressed house over its outline: rows of windows [foot, height, width, how] in walls of height E
function plain(p,E,colour,rows,{type=8,trim=WHITE,every=3.6,parapet=.5,roof=0x9a9890,base=null,skip=()=>false,least=2.4,h=()=>E}={}){
 around(p,(x,z,l,nx,nz)=>{let [a,b]=G.back(x,z);if(skip(a,b,l))return;let w={x,z,l,nx,nz},H=h(a,b);strip('shell',x,z,l,nx,nz,-4,H+parapet,colour,type);if(parapet)strip('shell',x-nx*.35,z-nz*.35,l,-nx,-nz,H-.3,H+parapet,colour)
  cornice(w,H-.35,.35,.38,trim);if(parapet)cornice(w,H+parapet-.12,.16,.12,trim);if(base)cornice(w,-.6,1.4,.1,base);if(l<least)return
  let n=Math.max(1,Math.round(l/every));for(let [y,k,o,how] of rows)if(y+k<H-.3)bays(w,n,(X,Z)=>opening(X,Z,y,Math.min(o,l*.5),k,nx,nz,trim,{round:false,...how}))})
 flat(p,(x,z)=>h(...G.back(x,z))-.1,roof)}

// ================================================================ Parliament. The style of 1885: red brick over a white ground floor, with white dressings, and white Corinthian porticoes
const BASE=4.7,EAVE=14.4
function dress(w,{eave=EAVE,every=3.9,rail=true,brick=BRICK}={}){
 strip('shell',w.x,w.z,w.l,w.nx,w.nz,-4,BASE,WHITE,20);strip('shell',w.x,w.z,w.l,w.nx,w.nz,BASE,eave,brick,20)
 cornice(w,BASE-.35,.5,.25,WHITE);cornice(w,9.75,.35,.16,WHITE);cornice(w,eave-1.05,.3,.18,WHITE);cornice(w,eave-.5,.5,.62,WHITE)
 if(rail)balustrade(w,eave);if(w.l<2.2)return
 let n=Math.max(1,Math.round(w.l/every)),{nx,nz}=w
 bays(w,n,(x,z)=>{let e=Math.min(1.5,w.l/n*.5);opening(x,z,.9,e,2.7,nx,nz,WHITE,{nyw:3,rim:.12});opening(x,z,5.75,e,2.9,nx,nz,WHITE,{round:false,nyw:3,rim:.24});opening(x,z,10.55,e,2.15,nx,nz,WHITE,{nyw:3,rim:.2})
  let g=grid(x,z,-nz,nx);box_('trim',g,0,-.16,5.4,e+.8,.2,.34,WHITE);face('trim',[at3(g,-e*.75,-.2,9),at3(g,e*.75,-.2,9),at3(g,0,-.2,9.6)],ahead(g,-1),WHITE);box_('trim',g,0,-.12,8.86,e*1.6,.16,.26,WHITE)})
 for(let i=0;i<=n;i++)pier(w,(i/n-.5)*(w.l-.7),BASE+.1,eave-1,WHITE,.5,.2)}
const wings=(a0,a1,b0,b1,sides,how)=>{let w=wallsOf(G,a0,a1,b0,b1);for(let i of sides)dress(w[i],how);return w}
const chimney=(a,b,y,h=2.6)=>{box_('trim',G,a,b,y-1,1.9,h+1,1,BRICK,20);box_('trim',G,a,b,y+h,2.2,.3,1.3,WHITE);for(let e of [-.5,.5])turned('trim',...G.at(a+e,b),[[.2,y+h+.3],[.17,y+h+.9]],6,0xb5714f)}
function council(p){
 on(ground(122,18));let E=EAVE
 wings(94,151,22.5,64.5,[0,1]);flat([[93,22.5],[152,22.5],[152,64.5],[93,64.5]].map(q=>G.at(...q)),E,0x8f8c86)
 wings(82.5,162.8,30,56,[2,3])
 // four corner pavilions under steep roofs
 for(let [a0,a1] of [[81.2,94],[151,163.8]])for(let [b0,b1] of [[21,33.5],[54,66.2]]){wings(a0,a1,b0,b1,[0,1,2,3],{eave:E+1.2});let m=(a0+a1)/2,k=(b0+b1)/2;flat([[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>G.at(...q)),E+1.2,0x8f8c86)
  hip(G,m-4.6,m+4.6,k-4.6,k+4.6,E+1.3,4.6,PALEROOF,11,3.4,3.4);box_('trim',G,m,k,E+5.7,3,.35,3,WHITE);for(let u of [-1,1])for(let v of [-1,1])urn(G,m+u*5.6,k+v*5.4,E+2.2,.9)
  for(let s of [0,1]){let g=look(G,m,s?b1:b0,s);if(s?k>40:k<40){box_('trim',g,0,.4,E+1.3,4.6,2.2,.9,BRICK,20);face('trim',[at3(g,-2.7,-.1,E+3.5),at3(g,2.7,-.1,E+3.5),at3(g,0,-.1,E+4.9)],ahead(g,-1),WHITE);box_('trim',g,0,.3,E+3.3,5.4,.25,1.2,WHITE);opening(...g.at(0,-.06),E+1.6,1.2,1.5,g.uz,-g.ux,WHITE)}}}
 // white roofs along the ranges, and the cross ridge between the porticoes
 roofOver(94,151,23.5,33,E+.1,3,PALEROOF,11,0,0);roofOver(94,151,51,63.5,E+.1,3,PALEROOF,11,0,0);roofOver(83.5,93,33.5,54,E+.1,2.8,PALEROOF,11,0,0);roofOver(152,161.8,33.5,54,E+.1,2.8,PALEROOF,11,0,0)
 for(let a of [99,111,134,146])for(let b of [28.2,57.2])chimney(a,b,E+2.4)
 mass(G,113.5,131.8,20,64.8,E-1,E+1.9,WHITE,{top:null})
 for(let [b,s] of [[21.5,0],[65,1]]){let g=look(G,122.6,b,s),w=wallsOf(G,113.4,131.8,21.5,65)[s];strip('shell',w.x,w.z,w.l,w.nx,w.nz,-4,E,BRICK,20)
  for(let a of [-6.4,-3.2,0,3.2,6.4]){let q=g.at(a,0);opening(...q,BASE+.3,1.9,3.7,w.nx,w.nz,WHITE,{glass:a!==0,dark:TEAK,nyw:3,rim:.28});opening(...q,10.2,1.5,2.4,w.nx,w.nz,WHITE,{round:false,nyw:3})}
  portico(g,17.6,6,4.6,BASE+1.5,E-.4,.55,{roof:PALEROOF,ped:1.5,back:21,rise:3.9});balustradeSteps(g,17.6,4.6,BASE)}
 frontPorch(E)
 // lamp standards at the foot of the stairs
 for(let a of [111,134.2])for(let b of [12,76]){let [x,z]=G.at(a,b);turned('trim',x,z,[[.5,-.3],[.42,.5],[.14,.7],[.09,3.4],[.2,3.5]],8,DARK);for(let i=0;i<3;i++){let u=i*2*PI/3;turned('trim',x+.42*cos(u),z+.42*sin(u),[[.02,3.35],[.2,3.6],[.02,3.85]],6,0xf0ead2)}}}
// the end towards Adderley Street, behind Queen Victoria: a porch with no pediment on pairs of columns, a landing in front of it
// and stairs that go down to both sides, with gilded lamps
function frontPorch(E){
 const STONE_=0xa09d96,PALE=0xbab6ac,GOLD=0xb8923c,g=look(G,162.8,43.8,3),foot=-.45,rise=BASE-foot,n=Math.ceil(rise/.19),run=.31,e0=4.6,e1=e0+n*run,front=-7.2
 box_('shell',g,0,-2.4,-3,13,BASE+3,4.8,STONE_,20);box_('shell',g,0,-6,-3,e0*2,BASE+3,2.4,STONE_,20);box_('trim',g,0,-2.4,BASE-.02,13.3,.1,5,PALE);box_('trim',g,0,-6.05,BASE-.02,e0*2+.1,.1,2.5,PALE)
 for(let s of [-1,1]){
  for(let i=0;i<n;i++)box_('trim',g,s*(e0+(i+.5)*run),-6,-3,run+.01,3+BASE-(i+1)*rise/n,2.2,PALE)
  // a stone wall beside the stairs on both sides, with balusters that go down with them
  for(let b of [front,-4.8]){let P=(e,o,y)=>at3(g,s*e,b+o,y),low=foot+.12
   for(let o of [-.16,.16])face('trim',[P(e0,o,-3),P(e1,o,-3),P(e1,o,low+.1),P(e0,o,BASE+.1)],ahead(g,o),STONE_,20);face('trim',[P(e0,-.16,BASE+.1),P(e1,-.16,low+.1),P(e1,.16,low+.1),P(e0,.16,BASE+.1)],up,PALE)
   face('rail',[P(e0,0,BASE+.1),P(e1,0,low+.1),P(e1,0,low+.85),P(e0,0,BASE+.85)],ahead(g,-1),PALE,17)
   for(let o of [-.17,.17])face('trim',[P(e0,o,BASE+.8),P(e1,o,low+.8),P(e1,o,low+1),P(e0,o,BASE+1)],ahead(g,o),PALE);face('trim',[P(e0,-.17,BASE+1),P(e1,-.17,low+1),P(e1,.17,low+1),P(e0,.17,BASE+1)],up,PALE)
   for(let [e,y] of [[e0,BASE],[e1+.3,foot]]){box_('trim',g,s*e,b,-3,.75,y+4.25,.75,STONE_,20);box_('trim',g,s*e,b,y+1.25,.95,.16,.95,PALE);standard(g,s*e,b,y+1.4,GOLD)}
   furniture.push([...g.at(s*e0,b),...g.at(s*e1,b),.2,false])}
  // the columns, in pairs, on one block for each pair
  box_('trim',g,s*5,-3.9,BASE,2.7,1.45,1.35,WHITE);box_('trim',g,s*5,-3.9,BASE+1.4,2.9,.16,1.55,WHITE);for(let e of [4.28,5.72])column(g,s*e,-3.9,BASE+1.5,E-.4,.5,WHITE,12),box_('trim',g,s*e,-.12,BASE,1,E-.4-BASE,.35,WHITE)
  furniture.push([...g.at(s*4,-3.9),...g.at(s*6,-3.9),.7,false])
  strip('rail',...g.at(s*6.4,-2.2),3.2,s*g.ux,s*g.uz,BASE+.05,BASE+1,PALE,17);box_('trim',g,s*6.4,-2.2,BASE+.95,.3,.14,3.2,PALE)}
 {let [x,z]=g.at(0,front);strip('rail',x,z,e0*2-.7,g.uz,-g.ux,BASE+.05,BASE+.9,PALE,17);box_('trim',g,0,front,BASE+.82,e0*2-.7,.17,.34,PALE);furniture.push([...g.at(-e0,front),...g.at(e0,front),.2,false])}
 // what the columns carry: a deep beam with a cornice on small blocks, and a railing between two solid ends on top
 box_('shell',g,0,-2.3,E-.4,13,1.75,4.8,WHITE);box_('trim',g,0,-2.35,E+.3,13.25,.12,4.95,WHITE);box_('trim',g,0,-2.5,E+1.25,14.2,.38,5.6,WHITE)
 for(let i=0;i<19;i++)box_('trim',g,(i/18-.5)*12.6,-4.85,E+.98,.3,.27,.36,WHITE)
 for(let s of [-1,1])box_('trim',g,s*4.7,-4.1,E+1.6,3.2,2,1.1,WHITE);box_('trim',g,0,-4.1,E+1.6,6.4,.4,.9,WHITE);{let [x,z]=g.at(0,-4.5);strip('rail',x,z,6.4,g.uz,-g.ux,E+2,E+3.2,WHITE,17)}box_('trim',g,0,-4.1,E+3.2,6.4,.4,.9,WHITE);box_('trim',g,0,-4.1,E+3.55,13,.16,1.3,WHITE)
 // the door, under a small gable
 box_('trim',g,0,-.2,BASE+.05,3,4.7,.55,WHITE);opening(...g.at(0,-.5),BASE+.1,1.8,3.7,g.uz,-g.ux,WHITE,{glass:false,dark:TEAK,round:false,rim:.2});face('trim',[at3(g,-1.9,-.62,BASE+4.7),at3(g,1.9,-.62,BASE+4.7),at3(g,0,-.62,BASE+5.7)],ahead(g,-1),WHITE);box_('trim',g,0,-.35,BASE+4.6,3.8,.18,.7,WHITE)}
// a gilded lamp: a twisted stem on a round foot, and a lantern with a crown
const standard=(g,a,b,y,c)=>{let [x,z]=g.at(a,b);turned('trim',x,z,[[.3,y],[.3,y+.12],[.17,y+.25],[.22,y+.5],[.12,y+.72],[.17,y+.95],[.08,y+1.15],[.13,y+1.25]],8,c);turned('trim',x,z,[[.13,y+1.25],[.21,y+1.72]],6,0xf4ecd0);turned('trim',x,z,[[.25,y+1.7],[.25,y+1.77],[.1,y+1.92],[.03,y+2.1]],6,c);lights9.push([x,z,Y+y+1.5-gnd(x,z)])}
const balustradeSteps=(g,w,d,y)=>{for(let s of [-1,1]){box_('trim',g,s*(w/2+.9),-d-3,-1,1.1,1+y*.55,6,WHITE);urn(g,s*(w/2+.9),-d-5.2,y*.55,1.1)}}
function oldAssembly(p){
 on(ground(62,9));let E=12.6;around(p,(x,z,l,nx,nz)=>{let [a,b]=G.back(x,z),low=b>75;if(low){strip('shell',x,z,l,nx,nz,-4,6,WHITE,20);cornice({x,z,l,nx,nz},5.6,.5,.4,WHITE);if(l>5)bays({x,z,l,nx,nz},Math.round(l/3),(X,Z)=>opening(X,Z,.4,1.5,3.8,nx,nz,WHITE,{nyw:3}));return}dress({x,z,l,nx,nz},{eave:E})})
 // the hall sticks out at the back, lower than the rest: each has a roof of its own, and the wall between them goes on up
 let deep=q=>G.back(...q)[1]>75;flat(p.filter(q=>!deep(q)),E-.1,0x9a978f);flat([[58.6,74.4],[65.3,74.4],[65.3,84.2],[58.6,84.2]].map(q=>G.at(...q)),6,0x9a978f);dress(wallsOf(G,58.6,65.3,60,74.5)[1],{eave:E})
 roofOver(60,70,9,42,E,4.6,PALEROOF,21,0,0);roofOver(49,58,20,40,E,4.4,SLATE);roofOver(70.5,75.5,8,40,E,2.2,SLATE,11,0,0);roofOver(49.5,75.5,61,71.5,E,3,PALEROOF);roofOver(49.5,57,52,64,E,2.4,PALEROOF);roofOver(68,75.5,52,64,E,2.4,PALEROOF)
 {let g=look(G,62,7.4,0);box_('shell',g,0,.4,E,13,2.4,1.2,BRICK,20);pediment(g,13.6,E+2.4,2.8,-.5,3,WHITE,SLATE)}
 roofOver(58.8,65,74,84,6,1.6,TIN,21)}
function assembly(p){
 on(ground(0,20));let E=14.4,T=E+4.6
 around(p,(x,z,l,nx,nz)=>{let [a,b]=G.back(x,z);if(a<-32.4){strip('shell',x,z,l,nx,nz,-4,7.4,WHITE,20);cornice({x,z,l,nx,nz},7,.6,.5,WHITE);if(l>2)bays({x,z,l,nx,nz},Math.max(1,Math.round(l/3)),(X,Z)=>opening(X,Z,1.2,1.3,4.6,nx,nz,WHITE,{nyw:4}));return}if(b>73.6&&a<-5&&a>-19)return;dress({x,z,l,nx,nz},{eave:E})})
 let [a0,a1,b0,b1]=[-32,36,7.6,72.6]
 // the round bay is lower: a roof of its own, and the wall behind it goes on up
 let bay=q=>G.back(...q)[0]<-32.4;flat(p.filter(q=>!bay(q)),E-.05,0x6b6f73);flat([...p.filter(bay),...[[-32,56],[-31.7,27.2]].map(q=>G.at(...q))],7.4,0xb07c50);dress(wallsOf(G,-31.9,0,27.2,56)[2],{eave:E})
 // the mansard: steep slates with dormers, a flat walk on top, and the roofs above that
 {let k=3,q=[[a0+.6,b0+.6],[a1-.6,b0+.6],[a1-.6,b1-.6],[a0+.6,b1-.6]],t=[[a0+k,b0+k],[a1-k,b0+k],[a1-k,b1-k],[a0+k,b1-k]],o=[ahead(G,-1),aside(G,1),ahead(G,1),aside(G,-1)]
  for(let i=0;i<4;i++){let j=(i+1)%4;face('shell',[at3(G,...q[i],E),at3(G,...q[j],E),at3(G,...t[j],T),at3(G,...t[i],T)],[o[i][0],.5,o[i][2]],SLATE,11)}
  let F=(a,c,b,d)=>flat([[a,b],[c,b],[c,d],[a,d]].map(v=>G.at(...v)),T,0x72767a);F(a0+k,6,b0+k,b1-k);F(24,a1-k,b0+k,b1-k);F(6,24,b0+k,19);F(6,24,56.5,b1-k)}
 for(let a=-28;a<34;a+=4.4){dormer(a,b0+1.4,0,E+.9);if(a<-20||a>-5)dormer(a,b1-1.4,1,E+.9)}for(let b=13;b<70;b+=4.4)dormer(a0+1.4,b,2,E+.9)
 {let w=[[15,19,18,1],[15,56.5,18,0],[6,37.75,37.5,3],[24,37.75,37.5,2]];for(let [a,b,l,s] of w){let g=look(G,a,b,s),[x,z]=g.at(0,0);strip('shell',x,z,l,g.uz,-g.ux,E-8,T,BRICK,20);bays({x,z,l,nx:g.uz,nz:-g.ux},Math.round(l/3.6),(X,Z)=>{for(let y of [E-3.6,E+.6])opening(X,Z,y,1.3,2.2,g.uz,-g.ux,WHITE,{round:false})})}flat([[6,19],[24,19],[24,56.5],[6,56.5]].map(v=>G.at(...v)),E-7,0x4a4c4e)}
 roofOver(-22,-2.2,12,59,T,4.6,0x8f5a48,11);for(let b=25;b<50;b+=4)box_('trim',G,-13,b,T+3.7,1.2,.6,1.4,0xeae8e0);roofOver(24.4,32.5,19.5,56.5,T,3,SLATE);roofOver(-1.8,32.5,10.8,18.8,T,2.6,SLATE);roofOver(-1.8,32.5,57,69.4,T,2.8,SLATE)
 for(let b of [14,60]){mass(G,24.5,31,b-3,b+3,T-1,T+3.6,WHITE,{top:0x8d8c87});for(let w of wallsOf(G,24.5,31,b-3,b+3))cornice(w,T+3.2,.45,.4,WHITE)}
 roofOver(36.2,43.8,45,60,E,3.4,SLATE);roofOver(36.2,43.8,21.5,30,E,3,SLATE)
 // the entrance on Stalplein
 {let g=look(G,-12.3,73.5,1),w=wallsOf(G,-18.4,-6.2,60,73.5)[1];strip('shell',w.x,w.z,w.l,w.nx,w.nz,-4,E,BRICK,20);for(let a of [-3.6,0,3.6]){opening(...g.at(a,0),1.4,1.9,4.2,w.nx,w.nz,WHITE,{glass:a!==0,dark:TEAK,nyw:3});opening(...g.at(a,0),7.4,1.5,3,w.nx,w.nz,WHITE,{round:false,nyw:3})}
  portico(g,12.2,4,6.4,1.2,E-1.4,.62,{back:3,rise:3.1})}}

// ================================================================ Tuynhuys, 1700 on, given its rococo front back in 1967; and the house next to it
const panes={round:false,nxw:4,nyw:6,bar:0xf4f1e8,rim:.16}
function tuynhuys(p){
 on(ground(-84,69));let E=7.4,main=(a,b)=>a>-96.2&&a<-71.6&&b<96.5
 plain(p,E,PLASTER,[[1,2.3,1.3,panes],[4.7,1.9,1.3,panes]],{every:3.7,parapet:0,skip:main,base:0xd4d0c4,h:(a,b)=>b>95?6:E})
 for(let [a0,a1,b0,b1,h,c,i0,i1] of [[-250.5,-206.8,70.5,79,2.6],[-262,-209,83.8,91.8,2.6],[-203.4,-192,68.6,95.5,3],[-203,-128,83.6,92,2.6],[-189,-149,67.6,77.5,2.8],[-158,-148.6,67.6,84,2.6],[-144,-121,67.6,84,3.4],[-122,-96,68,78,2.8,0x8a6256],[-130,-96,84.4,95,2.8],[-71.6,-45.5,67.6,79.4,2.8],[-50,-37.8,69,87,3],[-69,-52,79.6,87.6,1.4,0x8a6256]])roofOver(a0-.4,a1+.4,b0-.4,b1+.4,E,h,c??TIN,c?11:21,i0,i1)
 // verandahs with curved roofs of rusty iron in front of the wings
 for(let [a0,a1] of [[-121,-97],[-70.8,-48]]){let b=67.4,n=Math.round((a1-a0)/3.4);for(let k=0;k<4;k++){let y=u=>3.9-1*u*u,B=u=>b-2.7*u;face('trim',[at3(G,a0,B(k/4),y(k/4)),at3(G,a1,B(k/4),y(k/4)),at3(G,a1,B((k+1)/4),y((k+1)/4)),at3(G,a0,B((k+1)/4),y((k+1)/4))],[-ahead(G,1)[0]*.5,1,-ahead(G,1)[2]*.5],0x8e5a44,21)}for(let i=0;i<=n;i++)box_('trim',G,a0+(a1-a0)*i/n,b-2.6,-.4,.14,3.35,.14,WHITE);box_('trim',G,(a0+a1)/2,b-1.4,-.5,a1-a0,.62,3,0xb9b2a2)}
 // the middle: a balcony on columns, tall windows, and a curved pediment with figures
 let H=9.8,[a0,a1]=[-95.5,-72.3],w=mass(G,a0,a1,72,94.2,-4,H,PLASTER,{top:0xeceae3}),m=(a0+a1)/2
 for(let [i,v] of w.entries()){cornice(v,H-.5,.5,.6,WHITE);cornice(v,H+.75,.25,.25,WHITE);strip('shell',v.x,v.z,v.l,v.nx,v.nz,H,H+.9,PLASTER);if(i<2){bays(v,7,(x,z,k)=>{if(i===0||k!==3)opening(x,z,.6,1.4,2.9,v.nx,v.nz,WHITE,k===3?{round:false,glass:false,dark:0x33261c}:panes);opening(x,z,5.2,1.4,3.1,v.nx,v.nz,WHITE,{...panes,nyw:7})});for(let t of [-11.1,-5,5,11.1])pier(v,t,-.4,H-.5,WHITE,.7,.25)}}
 roofOver(-92,-76,75.5,91,H+.2,1.3,PALEROOF,10);box_('trim',G,m,83.2,H+1,5.6,1.4,5.6,0xe6e4dc)
 box_('trim',G,m,70,-.5,a1-a0,1,4.4,0xc9c3b4);box_('trim',G,m,69.9,4.2,a1-a0+.4,.45,4.6,WHITE);for(let i=0;i<8;i++){let a=a0+.7+(a1-a0-1.4)*i/7;column(G,a,68.4,.5,4.2,.26,WHITE,10);let [x,z]=G.at(a,68.4);furniture.push([x,z,x,z,.4,false])}balustrade({...wallsOf(G,a0,a1,67.8,72)[0]},4.65)
 for(let i=1;i<4;i++)box_('trim',G,m,67.8-i*.36,-.6,6-.0*i,1.1-i*.26,.8,0xc6c0b0)
 {let g=look(G,m,71.9,0),k=14,arc=(b,r=0)=>Array.from({length:k+1},(_,i)=>{let t=i/k*2-1;return at3(g,t*(5.2+r),b,H+.9+(2.9+r)*Math.pow(cos(t*PI/2),1.15)+(Math.abs(t)>.82?.5:0))});let A=arc(-.25),B=arc(.9);face('shell',[at3(g,5.2,-.25,H+.8),at3(g,-5.2,-.25,H+.8),...A],ahead(g,-1),PLASTER);face('shell',[at3(g,5.2,.9,H+.8),at3(g,-5.2,.9,H+.8),...B],ahead(g,1),PLASTER)
  let C=arc(-.45,.22),D=arc(1.1,.22);for(let i=0;i<k;i++){let t=(i+.5)/k*2-1;face('trim',[C[i],C[i+1],D[i+1],D[i]],[g.ux*t*1.4,1,g.uz*t*1.4],WHITE);face('trim',[A[i],A[i+1],C[i+1],C[i]].map((v,q)=>q<2?[v[0]+(C[i][0]-A[i][0]),v[1]-.05,v[2]+(C[i][2]-A[i][2])]:v),ahead(g,-1),WHITE)}
  let [x,z]=g.at(0,-.32);face('trim',Array.from({length:12},(_,i)=>[x+.75*cos(i*PI/6)*g.ux,Y+H+2.4+.95*sin(i*PI/6),z+.75*cos(i*PI/6)*g.uz]),ahead(g,-1),0xc9b98e) // the arms of the Company
  for(let s of [-1,1]){turned('trim',...g.at(s*2.1,-.4),[[.5,H+.9],[.42,H+1.6],[.3,H+2.1],[.12,H+2.25],[.2,H+2.45],[.02,H+2.7]],8,WHITE);for(let a of [6.6,11.2])urn(g,s*a,.3,H+1,1)}urn(g,0,.3,H+4,.9)}
 // the porch on Stalplein
 {let g=look(G,-83,95,1);for(let a of [-2.9,0,2.9])opening(...g.at(a,.75),.6,1.5,3.2,g.uz,-g.ux,WHITE,{glass:a!==0,dark:0x33261c,round:false});portico(g,7,4,6,.6,5.4,.3,{rise:0,ent:1,stairs:true});balustrade({x:g.at(0,-6.6)[0],z:g.at(0,-6.6)[1],l:7.4,nx:g.uz,nz:-g.ux},6.6)}}
function goodHope(p){ // De Goede Hoop: a white double-storeyed house under dark slates
 on(ground(-198,48));let E=7.2;plain(p,E,PLASTER,[[1,2.3,1.25,panes],[4.6,1.9,1.25,panes]],{every:3.4,parapet:0});roofOver(-209.6,-186.6,50,65.4,E,4.6,0x474c52);roofOver(-203,-193,46.6,56,E,3.4,0x474c52,11,0,5);for(let a of [-206,-190.5])dormer(a,51.6,0,E+.9,1.4,1.4,WHITE,0x474c52)
 for(let a of [-204,-191]){box_('trim',G,a,58,E+2,1.2,4,1.8,PLASTER);box_('trim',G,a,58,E+6,1.5,.25,2.1,WHITE)}
 let g=look(G,-198,46.9,0);portico(g,6.4,4,2.4,.6,3.8,.22,{rise:0,ent:.6});balustrade({x:g.at(0,-2.6)[0],z:g.at(0,-2.6)[1],l:6.8,nx:g.uz,nz:-g.ux},4.7,.85)}

// ================================================================ the National Library, 1860: a white classical front towards the garden
const shutterless={bar:TEAK,nxw:2,nyw:4,rim:.24}
function library(p){
 on(ground(80,-53));let E=10.6,back=(a,b)=>a>100&&(b<-64||b>-30)
 around(p,(x,z,l,nx,nz)=>{let [a,b]=G.back(x,z);if(a<85&&b>-64&&b<-42)return;let w={x,z,l,nx,nz},H=back(a,b)?9.4:E;strip('shell',x,z,l,nx,nz,-4,H+.9,PLASTER);strip('shell',x-nx*.4,z-nz*.4,l,-nx,-nz,H-.3,H+.9,PLASTER);strip('trim',x+nx*.06,z+nz*.06,l+.1,nx,nz,-4,1.5,0xd8d4c8,20)
  cornice(w,1.4,.25,.16,WHITE);cornice(w,6,.4,.2,WHITE);cornice(w,H-1.1,.22,.15,WHITE);cornice(w,H-.35,.45,.6,WHITE);cornice(w,H+.78,.16,.12,WHITE);if(l<2.6)return
  let n=Math.max(1,Math.round(l/3.7));bays(w,n,(X,Z)=>{opening(X,Z,2.1,1.5,3.1,nx,nz,WHITE,shutterless);opening(X,Z,6.9,1.4,2.2,nx,nz,WHITE,{...shutterless,round:false,nyw:3})});if(l>8&&!back(a,b))for(let i=0;i<=n;i++)pier(w,(i/n-.5)*(l-.7),1.6,H-1.1,WHITE,.6,.2)})
 // the outline on the map takes in the portico, which has its own roof
 flat(p.map(q=>{let [a,b]=G.back(...q);return a<85&&b>-66&&b<-40?G.at(Math.max(a,82),b):q}),(x,z)=>(back(...G.back(x,z))?9.4:E)-.1,0xa8a49a)
 let R=0xa79f94;roofOver(85.5,98.5,-81,-26.5,E,3.2,R);roofOver(82.5,100.5,-88,-81.4,E,2.6,R);roofOver(82.5,99.5,-26,-19.6,E,2.6,R);for(let [a,b] of [[91,-85],[94,-85],[90,-75],[90,-62],[90,-42],[90,-36],[89,-22.5],[92,-22.5]]){box_('trim',G,a,b,E+1.4,1,2.8,1.4,WHITE);box_('trim',G,a,b,E+4.2,1.3,.25,1.7,WHITE)}
 for(let [a0,a1,b0,b1] of [[98,129,-102,-90.5],[108,120,-90,-67],[120,129,-75,-67]])roofOver(a0+.6,a1-.6,b0,b1,9.4,1.8,0xa9b8a6,21);roofOver(101,124,-29,-19.6,9.4,2.6,0x8f9290)
 // the domed reading room, copied from the one in the Fitzwilliam Museum, behind the middle
 {let [x,z]=G.at(116,-53.5),t=PI/8+Math.atan2(G.uz,G.ux);roofOver(98,110,-59.4,-47.6,E,2.6,R,11,0,0);turned('shell',x,z,[[10.6,E-1],[10.6,E+1.2],[11,E+1.3],[3,E+4.6],[2,E+4.8]],8,[PLASTER,WHITE,R,R],8,t);turned('trim',x,z,[[1.9,E+4.6],[1.9,E+5.5],[1.3,E+6.2],[.05,E+6.6]],12,0x9fb4bd)}
 // the portico
 {let b=[-63.6,-42.6],w=mass(G,81.5,86,...b,-4,E+.9,PLASTER,{top:0xa8a49a,sides:[0,1,2]});for(let v of w.slice(0,3)){cornice(v,E-.35,.45,.6,WHITE);cornice(v,1.4,.25,.16,WHITE)}let g=look(G,81.5,-53.1,2),n=[g.uz,-g.ux]
  for(let a of [-8.6,-3.4,0,3.4,8.6]){opening(...g.at(a,0),1.9,1.7,3.5,...n,WHITE,a?shutterless:{glass:false,dark:TEAK});opening(...g.at(a,0),6.9,1.4,2.2,...n,WHITE,{...shutterless,round:false,nyw:3})}
  portico(g,10.4,6,3.6,1.4,E-1.9,.44,{roof:R,rise:2.5,back:4})}}

// ================================================================ the National Gallery, 1930: white walls, clay tiles, and a deep porch
function gallery(p){
 on(ground(-299,97));let E=6.4,porch=(a,b)=>a>-305.6&&a<-291&&b<103,small=(a,b)=>b<113&&(a<-322||a>-275)||b>129.5&&b<146&&a<-322||b>129&&b<146&&a>-276
 around(p,(x,z,l,nx,nz)=>{let [a,b]=G.back(x,z);if(porch(a,b))return;let w={x,z,l,nx,nz},H=small(a,b)?5.4:E;strip('shell',x,z,l,nx,nz,-4,H+(small(a,b)?0:.7),PLASTER);cornice(w,-.6,1.5,.1,0x9b9890);cornice(w,H-.4,.4,.35,WHITE);if(!small(a,b)){strip('shell',x-nx*.4,z-nz*.4,l,-nx,-nz,H-.3,H+.7,PLASTER);cornice(w,H+.6,.14,.1,WHITE)}
  if(b<114&&l>2.4){let n=Math.max(1,Math.round(l/3.6));bays(w,n,(X,Z)=>{opening(X,Z,1.5,1.3,2.5,nx,nz,WHITE,{round:false,bar:TEAK,nxw:2,nyw:4});let g=grid(X,Z,-nz,nx);for(let s of [-1,1])box_('trim',g,s*1.05,-.06,1.5,.62,2.5,.1,TEAK,21)})}else if(l>14)bays(w,Math.round(l/7),(X,Z)=>opening(X,Z,1.4,2.2,2.8,nx,nz,WHITE,{glass:false,dark:0xdedacd,rim:.2}))})
 flat(p,(x,z)=>(small(...G.back(x,z))?5.4:E)-.1,0xe2e0d8)
 for(let [a0,a1,b0,b1] of [[-329.4,-322,95.8,112.6],[-275.6,-267.8,95.8,112.6],[-329.4,-322.6,129.4,145.6]])roofOver(a0-.4,a1+.4,b0-.4,b1+.4,5.4,2.7,TILE)
 roofOver(-311,-287,102.8,112.6,E+.2,2.8,TILE);roofOver(-309,-303.4,109,131.4,E+.2,2,TILE);roofOver(-294.6,-289,109,131.4,E+.2,2,TILE);roofOver(-309,-289,126.6,131.4,E+.2,1.6,TILE)
 // the courtyard is part of the outline on the map as a hole; close it with white walls
 for(let c of [-315,-283]){hip(G,c-1.8,c+1.8,105.2,109,E+.9,1.8,TILE);box_('trim',G,c,107.1,E-.2,3.3,1.1,3.4,PLASTER)
  let g=look(G,c,101.3,0);for(let s of [-1.6,1.6]){column(g,s,-.35,.9,E-.6,.3,WHITE,10);box_('trim',g,s,-.35,-.4,.9,1.3,.9,0xb5b1a6)}opening(...g.at(0,-.03),1.5,1.5,3.2,g.uz,-g.ux,WHITE,{glass:false,dark:0xcfcabb,rim:.2});for(let s of [-3.6,3.6])urn(g,s,.3,E+.7,.8)}
 for(let [a0,a1,b0,b1,h] of [[-317.5,-311.5,133,165,1.5],[-285.6,-279.6,133,165,1.5],[-316,-312.5,112,131,1],[-284,-281,112,131,1]])roofOver(a0,a1,b0,b1,E,h,0xf0efea,21);for(let b of [137,153])roofOver(-310.6,-287.4,b,b+7,E,1.4,0xeceae2,21)
 // the middle: two Tuscan columns in a deep porch, a frieze, and the arms on the parapet
 let H=9.4,[a0,a1,b0]=[-305.3,-291.4,95.5];for(let [x0,x1] of [[a0,a0+3.4],[a1-3.4,a1]]){mass(G,x0,x1,b0,103,-4,H-2,PLASTER,{top:null});box_('trim',G,(x0+x1)/2,b0+.1,-.5,3.7,1.4,.5,0x9b9890);opening(...G.at((x0+x1)/2,b0),2.2,1.2,3,-ahead(G,1)[0],-ahead(G,1)[2],WHITE,{glass:false,dark:0xcfcabb,rim:.18})}
 mass(G,a0,a1,b0,104,H-2,H,PLASTER,{top:0xd9d6cc});{let [x,z]=G.at((a0+a1)/2,101.8),n=ahead(G,-1);strip('shell',x,z,7.2,n[0],n[2],-1,H-2,0xd8d3c4);for(let a of [-2.2,0,2.2])opening(...G.at((a0+a1)/2+a,101.8),1,a?1.3:1.7,3.6,n[0],n[2],WHITE,{round:false,glass:a!==0,dark:TEAK,bar:TEAK,nyw:5})}
 for(let a of [-300.1,-296.6]){column(G,a,96.3,1,H-2,.52,WHITE,14);let [x,z]=G.at(a,96.3);furniture.push([x,z,x,z,.7,false])}
 for(let w of wallsOf(G,a0,a1,b0,104)){cornice(w,H-2,.25,.18,WHITE);cornice(w,H-.55,.55,.55,WHITE)}let g=look(G,(a0+a1)/2,b0,0);box_('shell',g,0,.6,H,11.6,1.1,1.2,PLASTER);box_('trim',g,0,.6,H+1.1,12,.2,1.5,WHITE);box_('trim',g,0,.5,H+1.3,3.4,1.1,1,WHITE);turned('trim',...g.at(0,.3),[[.9,H+1.3],[.8,H+2.2],[.4,H+2.9],[.05,H+3.1]],8,WHITE)
 words('SOUTH AFRICAN NATIONAL GALLERY',g,0,H-1.35,9.6,.55,'#6b6353')
 box_('trim',G,(a0+a1)/2,98.4,-1,7.2,2,6.6,0xb5b1a6);for(let i=0;i<5;i++)box_('trim',G,(a0+a1)/2,94.8-i*.4,-.6,11,1.4-i*.2,.8,0xb5b1a6);for(let s of [-1,1]){box_('trim',G,(a0+a1)/2+s*6,93.6,-.5,1.1,1.6,3.4,0x9b9890);urn(G,(a0+a1)/2+s*6,92.6,1.1,1);furniture.push([...G.at((a0+a1)/2+s*6,92.2),...G.at((a0+a1)/2+s*6,95),.55,false])}}

// ================================================================ the Centre for the Book, 1913: sandstone, domes of copper on the corners, and a great ribbed dome behind
function book(p){
 on(ground(-222,-120));let E=12.4
 around(p,(x,z,l,nx,nz)=>{let [a,b]=G.back(x,z);if(b<-149&&a>-235&&a<-209)return;let w={x,z,l,nx,nz};strip('shell',x,z,l,nx,nz,-4,4.6,0xb39a6e,20);strip('shell',x,z,l,nx,nz,4.6,E+.8,SAND,20);strip('shell',x-nx*.4,z-nz*.4,l,-nx,-nz,E-.3,E+.8,SAND);cornice(w,4.4,.45,.28,DRESSED);cornice(w,E-1.4,.25,.18,DRESSED);cornice(w,E-.4,.5,.7,DRESSED);cornice(w,E+.7,.16,.14,DRESSED);if(l<2)return
  let n=Math.max(1,Math.round(l/3.5)),front=b>-123&&l>20;bays(w,n,(X,Z,i,t)=>{opening(X,Z,1,1.4,2.7,nx,nz,DRESSED,{nyw:3});if(!front)opening(X,Z,5.9,1.4,3.6,nx,nz,DRESSED,{round:false,nyw:4});opening(X,Z,10.2,.0+1.1,.7,nx,nz,DRESSED,{round:false,nxw:2,nyw:1,rim:.12})});if(!front)for(let i=0;i<=n;i++)pier(w,(i/n-.5)*(l-.7),4.9,E-1.4,DRESSED,.5,.18)})
 flat(p,E-.1,0x8f8c80)
 let GREENTILE=0x5d6f5c;roofOver(-237.5,-206,-131.5,-122.6,E,3,GREENTILE);roofOver(-245,-236.8,-150.5,-129,E,2.8,GREENTILE);roofOver(-206.4,-198.3,-150.5,-129,E,2.8,GREENTILE)
 // the front: loggias with columns on both sides of the entrance block
 let g=look(G,-221.8,-122,1),n=[g.uz,-g.ux]
 for(let s of [-1,1]){let m=s*10.3;box_('trim',g,m,-.9,4.6,9.6,.35,1.9,DRESSED);for(let i=0;i<5;i++)column(g,m+(i-2)*2.2,-1.3,4.95,E-1.6,.32,DRESSED,12);box_('trim',g,m,-.8,E-1.6,10,.9,2,DRESSED);for(let i=0;i<4;i++)opening(...g.at(m+(i-1.5)*2.2,0),5.3,1.3,3.8,...n,DRESSED,{round:false,nyw:4});balustrade({x:g.at(m,-1.8)[0],z:g.at(m,-1.8)[1],l:9.6,nx:n[0],nz:n[1]},4.95,.9,DRESSED);for(let i=0;i<5;i++)box_('trim',g,m+(i-2)*2.2,-1.1,-.4,.8,5,1.2,0xb39a6e,20)
  // corner pavilions with a niche and a small green dome
  let c=s*20.8,q=(a,b)=>g.at(c+a,b);mass(g,c-2.9,c+2.9,-1.7,4.4,-4,E+2.6,SAND,{type:20,top:null});for(let v of wallsOf(g,c-2.9,c+2.9,-1.7,4.4)){cornice(v,4.4,.45,.28,DRESSED);cornice(v,E-.2,.5,.55,DRESSED);cornice(v,E+2.3,.4,.5,DRESSED);for(let t of [-2.4,2.4])pier(v,t,4.9,E-.2,DRESSED,.7,.2)}opening(...q(0,-1.7),5.8,1.7,4.6,...n,DRESSED,{glass:false,dark:0x8f7a55,rim:.3});opening(...q(0,-1.7),.9,1.5,2.7,...n,DRESSED,{nyw:3})
  turned('shell',...q(0,1.35),[[2.6,E+2.7],[2.6,E+3.4],[2.75,E+3.5],[2.5,E+4.6],[1.7,E+5.7],[.5,E+6.3],[.35,E+7],[.02,E+7.5]],12,[DRESSED,DRESSED,0x5f8a76,0x5f8a76,0x5f8a76,DRESSED,0x5f8a76],8)}
 // the entrance
 mass(g,-4.4,4.4,-2.4,3,-4,E+2.4,SAND,{type:20,top:0x8f8c80});for(let v of wallsOf(g,-4.4,4.4,-2.4,3)){cornice(v,4.4,.45,.28,DRESSED);cornice(v,E-.2,.5,.6,DRESSED);cornice(v,E+2.1,.4,.45,DRESSED)}
 opening(...g.at(0,-2.4),4.7,3,5.2,...n,DRESSED,{glass:false,dark:0x3a2a20,rim:.45});opening(...g.at(0,-2.52),4.8,2.2,4.4,...n,TEAK,{bar:TEAK,nxw:4,nyw:5,rim:.1});for(let a of [-3.6,-2.6,2.6,3.6])column(g,a,-2.9,4.9,E-.4,.3,DRESSED,10);pediment(g,9.2,E+2.4,1.9,-2.9,2.5,DRESSED,GREENTILE)
 // double stairs that curve up to it
 box_('trim',g,0,-4,-1,5,5.6,3.4,DRESSED,20);opening(...g.at(0,-5.7),.2,1.8,3,...n,SAND,{glass:false,dark:0x2a221b,rim:.3});for(let s of [-1,1]){for(let i=0;i<13;i++){let u=i/13*1.35;box_('trim',grid(...g.at(s*(2.5+3.4*sin(u)),-3.6-3.2*(1-cos(u))),g.ux*cos(u)-g.uz*s*-sin(u),g.uz*cos(u)+g.ux*s*-sin(u)),0,0,-1,.62,5.3-i*.35,2,DRESSED)}let q=g.at(s*7.4,-7.6);turned('trim',...q,[[.55,-.4],[.5,1.7],[.62,1.8],[.62,2],[.12,2.1],[.12,2.9],[.34,3.1],[.34,3.6],[.05,3.9]],8,DRESSED);furniture.push([...q,...q,.6,false]);furniture.push([...g.at(s*3,-4),...g.at(s*6,-6),.9,false])}
 furniture.push([...g.at(-2.4,-4),...g.at(2.4,-4),1.5,false])
 // the reading room: 24 ribs up to a lantern
 {let [x,z]=G.at(-222.9,-144),R=12.4,c=0x7b5b46,prof=[0,.16,.32,.48,.64,.8,.93].map(t=>[Math.max(1.5,R*Math.pow(1-t*t,.62)*(1-.12*t)),E+3.2+t*7.4]);turned('shell',x,z,[[R,-4],[R,E+2.6],[R+.5,E+2.7],[R+.5,E+3.2]],24,[SAND,DRESSED,DRESSED],20);turned('shell',x,z,prof,24,c,21)
  for(let i=0;i<24;i++){let u=i*PI/12;for(let k=1;k<prof.length;k++){let P=([r,y],s)=>[x+(r+.14)*cos(u)-s*.12*sin(u),Y+y+.05,z+(r+.14)*sin(u)+s*.12*cos(u)];face('trim',[P(prof[k-1],-1),P(prof[k-1],1),P(prof[k],1),P(prof[k],-1)],[cos(u),.8,sin(u)],0x5f4738)}if(i%2){let r=R+.03;opening(x+r*cos(u+PI/24)*.99,z+r*sin(u+PI/24)*.99,E+.2,1.5,1.8,cos(u+PI/24),sin(u+PI/24),DRESSED,{nyw:2})}}
  let T=prof.at(-1)[1];turned('trim',x,z,[[1.9,T-.3],[1.9,T],[1.4,T+.1],[1.4,T+1.9],[1.8,T+2],[1.1,T+2.8],[.2,T+3.3],[.1,T+4.6],[.02,T+4.8]],12,[DRESSED,DRESSED,0x3d464a,DRESSED,c,c,c,c])}}

// ================================================================ the High Court in Queen Victoria Street, 1914: a long stone front
// under slate slopes, with paler metal roofs inside them and two courtyards. The map draws its outline as one line that
// also runs through the courtyards, so only the walls of the outer ring are taken from it.
function court(p){
 on(ground(58,-121));let E=15.6,C=grid(3022,1002,.653,-.757),SLOPE=0x5b5c55,PALE=0xb4bfbf,at=(q,y)=>at3(C,q[0],q[1],y)
 let ring=p.filter((_,i)=>i<=30||i>=53&&i<=58||i>=85)
 let yards=[[[-32,-4],[-26.5,-4],[-26.5,13],[-14.7,13],[-14.7,17.7],[-32,17.7]],[[13,-4],[17.6,-4],[17.6,9.6],[13,9.6]]]
 around(ring,(x,z,l,nx,nz)=>{let w={x,z,l,nx,nz},[a,b]=G.back(x,z);strip('shell',x,z,l,nx,nz,-4,5,0xb8a888,20);strip('shell',x,z,l,nx,nz,5,E+1,0xcdbf9f,20);cornice(w,4.8,.45,.25,DRESSED);cornice(w,E-1.5,.25,.2,DRESSED);cornice(w,E-.5,.55,.7,DRESSED)
  block(store('shell',x,z),x-nx*.21,z-nz*.21,Y+E-.6,1.6,l,.4,nx,nz,C3(0xcdbf9f),8,.3,false);block(store('trim',x,z),x-nx*.2,z-nz*.2,Y+E+.98,.16,l+.3,.62,nx,nz,C3(DRESSED),8,.3) // the parapet
  if(l<2.6)return;let n=Math.max(1,Math.round(l/3.9))
  bays(w,n,(X,Z)=>{opening(X,Z,1.1,1.5,2.8,nx,nz,DRESSED,{nyw:3});opening(X,Z,6,1.5,3.3,nx,nz,DRESSED,{round:false,nyw:4});opening(X,Z,10.7,1.4,2.3,nx,nz,DRESSED,{round:false,nyw:3})});if(b>-124&&l>5)for(let i=0;i<=n;i++)pier(w,(i/n-.5)*(l-.8),5.3,E-1.5,DRESSED,.75,.3)})
 // the gutter behind the parapet, under everything else, with the courtyards left open
 let level=(outer,holes,y,colour)=>{let v=q=>q.map(c=>new T.Vector2(...c)),all=[outer,...holes].flat();for(let t of T.ShapeUtils.triangulateShape(v(outer),holes.map(v))){let q=t.map(k=>all[k]);if((q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[1][1]-q[0][1])*(q[2][0]-q[0][0])>0)q.reverse();quad(store('shell',3022,1002),q.map(c=>at(c,y)),up,C3(colour),q,NOWIN,[10,.3,0,0])}}
 let outer=ring.map(q=>C.back(...q));if(area2(outer)<0)outer.reverse();level(outer,yards,E-.1,0x97958c)
 // slate from the parapet up to a ridge, and metal from there down to the inner roofs
 let R=(a0,a1,b0,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]],eaves=R(-44,33.2,-16.2,30),ridge=R(-37.4,26.6,-9.6,23.4),well=R(-32,17.6,-4,17.7),RIDGE=E+4.4,IN=E+2.6
 for(let k=0;k<4;k++){let n=(k+1)%4,o=[[0,-1],[1,0],[0,1],[-1,0]][k],way=s=>[(o[0]*C.ux-o[1]*C.uz)*s,1,(o[0]*C.uz+o[1]*C.ux)*s]
  face('shell',[at(eaves[k],E-.1),at(eaves[n],E-.1),at(ridge[n],RIDGE),at(ridge[k],RIDGE)],way(.68),SLOPE,11)
  face('shell',[at(ridge[k],RIDGE),at(ridge[n],RIDGE),at(well[n],IN),at(well[k],IN)],way(-.33),PALE,21)}
 for(let yard of yards){let s=area2(yard)>0?1:-1;each([...yard,yard[0]],(_,__,l,___,a,b,u,v)=>{ // white walls round the courtyards
  let [x0,z0]=C.at(a,b),[x1,z1]=C.at(u,v),nx=-(z1-z0)/l*s,nz=(x1-x0)/l*s,x=(x0+x1)/2,z=(z0+z1)/2;strip('shell',x,z,l,nx,nz,-3,IN,0xe4dfd0)
  if(l>4)bays({x,z,l,nx,nz},Math.round(l/3.6),(X,Z)=>{for(let y of [1,5.8,10.6])opening(X,Z,y,1.2,2.2,nx,nz,WHITE,{round:false,nyw:3,rim:.12})})})}
 // the roofs over the middle: three low ones, the glass over the hall, and dark skylights
 for(let q of [R(-26.5,13,-4,13),R(-14.7,17.6,13,17.7),R(13,17.6,9.6,13)])level(q,[],IN,0xb9bab4)
 for(let [a0,a1,b0,b1] of [[-26,-10.6,-3.4,12.4],[-1.4,12.5,-3.4,12.4]])hip(C,a0,a1,b0,b1,IN,1.5,PALE,21,0,0,0xd5d0c2)
 box_('trim',C,-6,4.6,IN,8.6,.7,15,0xd5d0c2);{let q=R(-10,-2,-2.6,11.8);glazed('trim',q.map(c=>at(c,IN+.74)),up,5,9,0x9aa2a4)}
 for(let a of [-12,-8,-4,0,4,8])box_('trim',C,a,15.4,IN,2.6,.22,3.4,0x2f3a44)
 // flat white blocks over the entrances in the middle of the two long sides, and chimneys on the ridge
 for(let [a0,a1,b0,b1] of [[-13,9,-16.4,-7.6],[-24,3,21.6,30.2]]){box_('shell',C,(a0+a1)/2,(b0+b1)/2,E-.1,a1-a0,5,b1-b0,0xe2dccb,20);for(let [a,b,w,d] of [[(a0+a1)/2,b0+.2,a1-a0,.4],[(a0+a1)/2,b1-.2,a1-a0,.4],[a0+.2,(b0+b1)/2,.4,b1-b0-.8],[a1-.2,(b0+b1)/2,.4,b1-b0-.8]])box_('shell',C,a,b,E+4.9,w,.8,d,0xe2dccb,8);box_('trim',C,a0+5,(b0+b1)/2,E+4.9,2.4,1.3,2,0xc9c9c4);box_('trim',C,a1-6,(b0+b1)/2,E+4.9,3,.9,1.6,0xb7b9b7)}
 for(let [a,b] of [[-30,-9.6],[-20,-9.6],[16,-9.6],[-31,23.4],[10,23.4],[21,23.4],[-37.4,0],[-37.4,14],[26.6,-2],[26.6,14]]){box_('trim',C,a,b,RIDGE-1,1.5,3,1,0xcfc4aa,20);box_('trim',C,a,b,RIDGE+2,1.8,.25,1.3,DRESSED)}}

// ================================================================ the synagogues of 1905 and 1863, and the Holocaust Centre
function shul(p){
 on(ground(-402,95));let CREAM=0xe8dcbc,E=10.4,T=[[-413.2,-406],[-397.4,-390.3]]
 plain(p,E,CREAM,[[1.6,3,1.5,{round:true,nyw:4}],[6,2.8,1.5,{round:true,nyw:4}]],{every:4.2,trim:0xf5efdd,skip:(a,b)=>b<97.5,roof:0xb4b6b3})
 roofOver(-409,-395,102,131,E,2,TIN,21)
 // the front between two baroque towers: a porch, and a big half-round window over it
 let g=look(G,-401.7,96.8,0),n=[g.uz,-g.ux];box_('shell',g,0,.8,-4,8.8,E+6,1.6,CREAM);opening(...g.at(0,0),5,6.4,5,...n,0xf5efdd,{nxw:7,nyw:4,rim:.5});box_('trim',g,0,.4,E+.9,9,.4,2,0xf5efdd);pediment(g,8.8,E+1.9,2.2,-.3,3,0xf5efdd,TIN,21,false);box_('trim',g,0,-1.3,3.7,6.4,.6,2.8,0xf5efdd);for(let a of [-2.7,-1.1,1.1,2.7])column(g,a,-2.4,.5,3.7,.24,0xf5efdd,10);box_('trim',g,0,-1.4,-.5,7,1,3.4,0xb8b2a2);opening(...g.at(0,-.02),.5,1.9,2.9,...n,0xf5efdd,{round:false,glass:false,dark:0x4a2f22})
 {let q=g.at(0,-.1);for(let [t,s] of [[PI/2,1],[-PI/2,1]]){let P=k=>{let u=t+k*2*PI/3;return [q[0]+.7*cos(u)*g.ux+n[0]*.35,Y+E+2.7+.7*sin(u),q[1]+.7*cos(u)*g.uz+n[1]*.35]};face('trim',[P(0),P(1),P(2)],[n[0],0,n[1]],0xb99a4a)}}
 for(let [a0,a1] of T){let c=(a0+a1)/2,w=mass(G,a0,a1,95.6,102.8,-4,16.4,CREAM,{top:null});for(let v of w){for(let y of [5.4,10.4,15.9])cornice(v,y,.5,y>15?.6:.3,0xf5efdd);for(let t of [-3.1,3.1])pier(v,t,-.4,15.9,0xf5efdd,.7,.22);opening(v.x,v.z,1.4,1.4,3,v.nx,v.nz,0xf5efdd,{nyw:4});opening(v.x,v.z,6.6,1.3,2.9,v.nx,v.nz,0xf5efdd,{nyw:4});opening(v.x,v.z,11.6,1.8,3.6,v.nx,v.nz,0xf5efdd,{glass:false,dark:0x4b4538})}
  flat([[a0,95.6],[a1,95.6],[a1,102.8],[a0,102.8]].map(q=>G.at(...q)),16.4,0xb4b6b3);for(let u of [-1,1])for(let v of [-1,1])urn(G,c+u*3,99.2+v*3,16.4,.9,0xf5efdd)
  turned('shell',...G.at(c,99.2),[[2.5,16.4],[2.5,17],[2.1,17.1],[2.1,19.4],[2.6,19.5],[2.5,20.1],[2,21.1],[1,21.9],[.6,22.1],[.6,23],[.75,23.1],[.05,24]],8,[CREAM,CREAM,0xd9ccaa,0xf5efdd,0xf5efdd,0xc9c4b4,0xc9c4b4,0xc9c4b4,CREAM,CREAM,0xc9c4b4],8,PI/8+Math.atan2(G.uz,G.ux))}
 // the dome over the middle
 turned('shell',...G.at(-402.3,115),[[7,E-.5],[7,E+2.6],[7.4,E+2.7],[7.1,E+4.2],[6,E+6.4],[4,E+8.2],[1.5,E+9.2],[1.1,E+9.3],[1.1,E+10.6],[.05,E+11.6]],16,[CREAM,0xf5efdd,0x7a5346,0x7a5346,0x7a5346,0x7a5346,0x7a5346,CREAM,0x7a5346],8)
 // the green railing towards the avenue
 for(let [a0,a1] of [[-414,-404.5],[-399,-378]]){let r=wallsOf(G,a0,a1,89.8,92)[0];strip('rail',r.x,r.z,r.l,r.nx,r.nz,.4,1.9,0x2c5a42,17);box_('trim',G,(a0+a1)/2,89.8,-.5,a1-a0,.95,.4,CREAM);for(let a of [a0,a1])box_('trim',G,a,89.8,-.5,.6,2.7,.6,CREAM)}furniture.push([...G.at(-414,89.8),...G.at(-404.5,89.8),.2,false],[...G.at(-399,89.8),...G.at(-378,89.8),.2,false])}
function oldShul(p){
 on(ground(-384,99));let C=0xf0e8d2,E=8;plain(p,E,C,[[1.4,4.6,1.4,{round:true,nyw:5}]],{every:3.6,parapet:0,trim:WHITE});roofOver(-390.2,-380,98.2,119.6,E,3,0x5d7a5c,21,0,3);let g=look(G,-385,98.3,0),n=[g.uz,-g.ux];pediment(g,10.2,E,2.8,-.6,2,C,0x5d7a5c,21,false)
 for(let a of [-4.5,-1.7,1.7,4.5]){box_('trim',g,a,-.2,.2,.8,E-.7,.45,WHITE)}box_('trim',g,0,-.2,E-.6,10.2,.6,.8,WHITE);opening(...g.at(0,-.02),.2,1.8,3.6,...n,WHITE,{glass:false,dark:0x4a2f22})}
function holocaust(p){on(ground(-436,134));plain(p,7.4,0xe6dcc6,[[1.2,2.1,1.6,{nyw:3}],[4.7,1.7,1.6,{nyw:3}]],{every:3.8,base:0xb9a88a,roof:0xc9c7c0});roofOver(-456,-417,147,166,7.4,2.6,TILE)}
// the old schools and offices: white walls and clay tiles, or red brick
const schoolhouse=(E,c,roofs)=>p=>{let q=p.reduce(([x,z],v)=>[x+v[0]/p.length,z+v[1]/p.length],[0,0]);on(gnd(...q));plain(p,E,c,[[1,2.2,1.3,{}],[4.6,1.9,1.3,{}]],{every:3.6,parapet:0});for(let r of roofs)roofOver(...r.slice(0,4),E,...r.slice(4))}

CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl')return
 let mark=(name,floors,paint,draw)=>{let b=data.B.find(typeof name==='function'?name:b=>b[3]===name);if(!b||b.draw)return;b[0]=floors;b.paint=paint;b.draw=()=>draw(b[2])}
 let nameless=(size,a,b)=>q=>!q[3]&&q[1]===size&&(([u,v])=>hypot(u-a,v-b)<25)(G.back(...q[2][0]))
 mark('National Council of Provinces',5,BRICK,council);mark('Old Assembly Chamber',4,BRICK,oldAssembly);mark('National Assembly',5,BRICK,assembly);mark('Tuynhuys',2,PLASTER,tuynhuys);mark(nameless(391,-198,56),2,PLASTER,goodHope)
 mark('National Library of South Africa (Cape Town Campus)',3,PLASTER,library);mark('South African National Gallery',2,PLASTER,gallery);mark('Centre for the Book',4,SAND,book);mark('Western Cape Division of the High Court',5,0xcdbf9f,court)
 mark('Gardens Shul',3,0xe8dcbc,shul);mark('Old Shul',2,0xf0e8d2,oldShul);mark('Cape Town Holocaust Centre',2,0xe6dcc6,holocaust)
 mark("Old St. George's Grammar School",2,PLASTER,schoolhouse(7,PLASTER,[[132.4,167,-65.4,-54,3.4,TILE],[132.6,142.4,-64,-45.2,3.2,TILE]]))
 mark(nameless(639,-214,-90),1,PLASTER,schoolhouse(3.7,PLASTER,[[-260,-208.5,-103.3,-84.6,3.2,TILE]]));mark(nameless(489,-234,59),2,PLASTER,schoolhouse(6.6,PLASTER,[]))})
atlasPins.push([...G.at(122,43),'Parliament'],[...G.at(-299,110),'National Gallery'])
})()
