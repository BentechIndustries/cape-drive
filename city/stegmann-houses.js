'use strict' // keeps the names of the functions below out of the game's own
// The buildings along Stegmann Road in Claremont between Main Road and Claremont Boulevard, drawn piece by piece with the tools of
// city/by-hand.js: the flats of The Claremont on their long podium, with the doctor's rooms at the corner, the Tin Roof with its bands
// of magenta, the white cottage beside it, the parkade that spans Central Street, the red front under it, and the old cottage with
// the iron lace. Read off Street View of August 2025 and October 2026 by eye, every wall from at least two places. The pictures were
// only looked at. Names are plain lettering. city/stegmann-road.js puts the buildings in their places.
//
// A place is [s,v]: metres along the street from the corner of Main Road, and metres to the north of its middle. Heights are metres
// above the sea, because the floors are level and the street falls by three metres on the way.
{
const {PI,sin,cos,hypot,round,min,max,abs}=Math
const H=CITY.byHand([7411,6994],[.9902,-.1394]),{ONE,tone}=H
const N=([s,v,y])=>y===undefined?[s,-v]:[s,-v,y],XZ=(s,v)=>H.S(s,-v)
const level=()=>{H.Y=gnd(...XZ(50,0))-20.73} // the ground that the heights were measured from
const wall=(k,p,q,...r)=>H.wall(k,N(p),N(q),...r),lying=(k,p,...r)=>H.lying(k,p.map(N),...r),sheet=(k,p,[a,b,up],...r)=>H.sheet(k,p.map(N),[a,-b,up],...r)
const box=(k,s,v,...r)=>H.box(k,s,-v,...r),beam=(k,p,q,...r)=>H.beam(k,N(p),N(q),...r),pillar=(s,v,...r)=>H.round('trim',s,-v,...r) // a box is so wide along the street and so deep across it
const ground=(s,v)=>H.ground(s,-v),solid=(p,q=p,r)=>H.solid(N(p),N(q),r)
const rod=([s,v,y],[S,V,Y],w,c)=>{let [a,b]=XZ(s,v),[A,B]=XZ(S,V);CITY.mason.bar([a,H.Y+y,b],[A,H.Y+Y,B],w,c)}
const bush=(s,v,y,h,w,c)=>{let [x,z]=XZ(s,v);shape(shrub,new T.Color(c),x,y-ground(s,v)+h*.44,z,w*1.1,h,w*1.1,0,(s*7+v*3)%6)}
// a wall from p to q with the building on the right, and those along the street or across it, named for the way they look: places on them are s or v
const plain=f=>({...f,P:(t,o)=>{let [u,v]=f.P(t,o);return [u,-v]}}),front=(p,q)=>plain(H.front(N(p),N(q)))
const turn=f=>{let o={n:f.n,P:(t,q)=>{let [u,v]=f.P(-t,q);return [u,-v]},words:(t,s,...r)=>f.words(t,-s,...r),disc:(s,...r)=>f.disc(-s,...r),hoop:(s,...r)=>f.hoop(-s,...r)};for(let k of ['pane','slab','window','awning'])o[k]=(a,b,...r)=>f[k](-b,-a,...r);return o}
const south=v=>turn(H.front([0,-v],[-1,-v])),north=v=>plain(H.front([0,-v],[1,-v])),east=s=>turn(H.front([s,0],[s,1])),west=s=>plain(H.front([s,0],[s,-1]))
CITY.stegmann={XZ,level,wall,lying,sheet,box,beam,pillar,ground,solid,rod,bush,front,south,north,east,west,H}
// Colours as in the pictures. The game's own are there only when it runs
const HUES={cement:0xa3a6a5,shade:0x7f8384,coping:0xb7bab8,slate:0x39424a,white:0xecebe7,off:0xd6d5d0,frame:0xd5d7d6,dark:0x202326,night:0x2b2e31,steel:0x98a1a6,rail:0xaab1b5,ceiling:0x8a8680,brick:0xd9d6cd,teal:0x2f9a9c,poster:0x25262a,photo:0x77797d,pale:0xe4e8e6,leaf:0x8fa862,door:0x74747e,rust:0x8a4a34,deck:0xb3a692,
 sky:0x9fb0c4,cap:0x8b9bb0,sheet:0xc3c6c6,under:0x54585b,glazed:0x5e6a70,glass:0xa9c4c4,recess:0x4b5054,tan:0xcfc4a4,
 magenta:0xb558ab,lead:0x4c4d52,grey:0x74787d,edge:0x55575b,blue:0x24439a,tin:0xaeb2b2,green:0x9fd44a,pink:0xe06ab8,board:0xe9ebe6,
 black:0x1d1e20,wood:0x8a4b2c,bars:0x9a5a34,cloth:0x34363a,shop:0x676c73,concrete:0xdcdcd7,joint:0x9d9b95,beam:0x7d7a75,lamp:0xf6edc0,red:0xc53a3a,maroon:0x9c2c2e,navy:0x2a4c8c,
 zinc:0x7b8287,lace:0xe9ebea,iron:0x2c2f31,stoep:0x9a4a3c,plaster:0xa9adad,stone:0x8d9091}
const C={},paint=()=>{if(!C.white)for(let k in HUES)C[k]=tone(HUES[k])}
const HOUSES=CITY.stegmannHouses=[] // {plan: the ground it covers, storeys, high: a storey, draw, pipes: none, open: people and cars go under it}
const house=(plan,storeys,high,draw,more)=>HOUSES.push({plan:plan.map(q=>XZ(...q)),storeys,high,draw(){paint();level();draw()},...more})
const LOW=18.6 // below the ground everywhere here
const TILES=[.3,.3,.009,0],GRID=[.31,.22,.03,0]
const tiles=(f,a,b,y0,y1,out=.02)=>f.pane(a,b,y0,y1,out,C.slate,34,TILES)
// steel bars in squares in front of a dark opening
const grid=(f,a,b,y0,y1,win=GRID)=>{f.pane(a,b,y0,y1,.02,C.dark);f.pane(a,b,y0,y1,.06,C.steel,34,win,'rail');for(let [c,d] of [[a-.05,a],[b,b+.05]])f.slab(c,d,y0,y1-y0,.05,C.shade)}

// ---------------------------------------------------------------- The Claremont: the podium
const DECK=26.9
{
const K=[-9.4,10],L=[-6.6,7],M=[-9.2,20],E0=[78.8,7],E1=[80.6,93.2]
const PLAN=[M,K,L,E0,E1,[77,93.3],[75.4,20]]
const OPEN=[[8.3,17.2],[18,24.2],[44.3,49],[49.6,54.6],[55.2,60],[60.7,62.6]],LATTICE=[[24.9,29.4],[30.2,34.1],[35,39],[39.4,43.6]]
// the shop at the corner: dark posters between slate, under a canopy of dark slats
function posters(f,list){
 for(let [a,b,n] of list){f.pane(a,b,23.7,26.12,.03,C.frame);let w=(b-a)/n;for(let k=0;k<n;k++){let c=a+k*w+.05,d=a+(k+1)*w-.05,m=(c+d)/2;f.pane(c,d,23.82,25.68,.045,(k+n)%2?C.poster:C.photo);for(let e of [0,.5])f.pane(c+e*w,c+e*w+w/2-.1,25.78,26.06,.045,C.poster)
  if((k+n)%2){f.words('workerslife',m,25.34,min(.95,w*.8),.18,0xf1efe9,.055);for(let y of [24.95,24.8,24.66,24.35])f.pane(m-w*.3,m+w*(y*7%1)*.3,y,y+.035,.055,C.off)}else{f.pane(m-w*.22,m+w*.05,23.82,25.2,.052,C.poster);f.pane(m,m+w*.25,23.82,24.9,.054,C.off)}}}}
function corner(){
 let main=front(K,M),bend=front(L,K),side=south(7),l=bend.l
 for(let [f,a,b,w] of [[main,0,10,[[.2,2.6,2],[3.6,9,3]]],[bend,0,l,[[l-1.85,l-.05,2],[l-3.65,l-2.65,1]]],[side,L[0],7.7,[[-6.2,-1.7,3],[-.9,6.9,5]]]]){
  f.pane(a,b,LOW,26.2,0,C.shade,8,ONE,'shell');tiles(f,a,b,LOW,26.12);posters(f,w);f.pane(a,b,26.2,DECK+.05,.04,C.white,8,ONE,'shell');f.pane(a,b,DECK,27.9,-.15,C.glass,14,ONE,'rail');f.slab(a,b,27.9,.05,0,C.rail,13,-.18)}
 // the canopy, all the way round
 let inn=[M,K,L,[8,7]],out=[[-10.7,20.1],[-10.9,9.6],[-7.3,5.6],[8,5.6]]
 for(let i=0;i<3;i++)for(let way of [1,-1])sheet('trim',[[...inn[i],26.1],[...inn[i+1],26.1],[...out[i+1],26.5],[...out[i],26.5]],[0,0,way],way>0?C.shade:C.night,way>0?13:6)
 for(let i=0;i<3;i++){beam('trim',out[i],out[i+1],26.48,.07,.07,C.steel,13);let [p,q,P,Q]=[inn[i],inn[i+1],out[i],out[i+1]],n=max(2,round(hypot(q[0]-p[0],q[1]-p[1])/1.9));for(let k=0;k<=n;k++){let t=k/n,g=(a,b)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];rod([...g(p,q),26.17],[...g(P,Q),26.57],.05,C.steel)}}
 // the board of the doctor over the corner
 for(let [f,s] of [[front([-5.2,7.2],[-7.7,9.5]),1],[front([-7.7,9.5],[-5.2,7.2]),-1]]){f.pane(0,3.4,27.35,28.62,.04,s>0?C.teal:C.shade);if(s<0)continue;f.words('MEDICAL DOCTOR',1.7,27.93,2.5,.36,0xf4f6f4,.06);f.words('The Claremont Medical Practice',1.55,28.33,1.7,.16,0xe9f0c8,.06);f.pane(.3,3.1,27.7,27.72,.05,C.pale)}
 for(let q of [[-5.3,7.1],[-7.6,9.3]])box('trim',...q,26.9,1.7,.08,.08,C.steel,13)}
function streetSide(){
 let f=south(7),pil=[]
 // the doctor's rooms: a teal board over pictures, between slate
 f.pane(7.7,27.6,LOW,24.13,0,C.shade,8,ONE,'shell');tiles(f,7.7,27.6,LOW,23.98)
 for(let [a,b,t] of [[8.1,9.85,''],[9.9,11.7,'GENERAL PRACTICE'],[11.75,14.6,'MEDICAL DOCTOR'],[14.65,17.6,''],[18.5,22.4,'THE CLAREMONT MEDICAL PRACTICE'],[22.45,24.7,'']]){
  f.pane(a,b,21.95,23.98,.035,C.frame);f.pane(a+.04,b-.04,22,23.22,.05,t.length>20?C.glazed:C.pale,13);f.pane(a+.04,b-.04,23.26,23.6,.055,C.teal);for(let k=0;k<2;k++)f.pane(a+.06+k*(b-a)/2,a+(k+1)*(b-a)/2-.06,23.68,23.93,.05,C.dark)
  if(t)f.words(t,(a+b)/2,23.43,min(b-a-.3,t.length*.17),.24,0xf4f6f4,.07);if(t.length<20)H.sheet('trim',[[a+.1,23.2],[a+.5,23.2],[b-.7,22.02],[b-1.2,22.02]].map(([s,y])=>{let [S,V]=f.P(s,.065);return [S,-V,y]}),[0,1,0],C.leaf)}
 // behind the bus shelters: slate, and bars in squares above it
 f.pane(27.6,66,LOW,22.1,0,C.shade,8,ONE,'shell');tiles(f,27.6,66,LOW,22.1);f.pane(27.6,66,22.1,24.13,0,C.cement,8,ONE,'shell');for(let s=28.4;s<65;s+=5.4)grid(f,s,min(65.4,s+4.6),22.15,24.05)
 f.pane(7.7,66,24.13,25.13,0,C.cement,8,ONE,'shell');f.slab(7.7,66,25.1,.05,.02,C.coping,13,-.4)
 // the parking on the first floor stands open, with a pipe to stop the cars
 let edges=[7.6,...[...OPEN,...LATTICE].sort((a,b)=>a[0]-b[0]).flat(),66];for(let k=0;k<edges.length;k+=2){let [a,b]=[edges[k],edges[k+1]],high=a>24&&b<44.4?28.88:26.75;f.slab(a,b,25.13,high-25.13,0,C.cement,8,-.42,'shell');pil.push((a+b)/2)}
 for(let [a,b] of [[7.6,24.4],[44,66]]){f.pane(a,b,26.73,27.53,0,C.cement,8,ONE,'shell');lying('trim',[[a,6.95],[b,6.95],[b,8.1],[a,8.1]],27.5,1,C.shade,18);f.slab(a,b,27.5,.06,.03,C.coping,13,-.1);let g=south(8.1);g.pane(a,b,27.4,28.5,0,C.cement,8,ONE,'shell');g.slab(a,b,28.5,.06,.03,C.coping,13,-.2)}
 for(let [a,b] of [[7.6,24.4],[24.4,44],[44,66]])lying('shell',[[a,7],[b,7],[b,13],[a,13]],26.74,-1,C.ceiling);lying('trim',[[7.6,7.3],[66,7.3],[66,13],[7.6,13]],25.02,1,C.night);south(13).pane(7.6,66,25,26.8,0,C.dark)
 for(let [a,b] of OPEN){beam('trim',[a,7.25],[b,7.25],25.42,.14,.14,C.rail,13);for(let [s,g] of [[a+.02,east],[b-.02,west]]){let w=g(s);w.pane(7.4,10.4,25,26.75,0,C.brick,20,ONE)}lying('trim',[[(a+b)/2-.6,9.5],[(a+b)/2+.6,9.4],[(a+b)/2+.6,9.5],[(a+b)/2-.6,9.6]],26.66,-1,C.lamp,13)}
 for(let [a,b] of LATTICE){f.pane(a,b,25.13,28.82,-.12,C.steel,34,[.33,.33,.035,0],'rail');for(let y of [25.13,28.8])f.slab(a,b,y,.06,-.08,C.steel,13,-.16);for(let s=a+.6;s<b;s+=1.15)bush(s,8.2,26.7,1.1+(s*7%1)*.6,1.15,HUES.leaf)}
 for(let s of [10.4,15,20.6,46.5,50,53.6,57.5,61.6])rod([s,6.95,24.75],[s-.25,6.7,26.7],.035,C.dark)
 // the east end: louvred doors, and bars in the openings
 f.pane(66,78.8,LOW,27.53,0,C.cement,8,ONE,'shell');tiles(f,66,78.8,LOW,21.8);f.slab(66,78.8,24.05,.03,.01,C.shade);f.slab(66,78.8,27.5,.06,.03,C.coping,13,-.2)
 for(let [a,b,y0,y1] of [[64.35,65,25.2,26.7],[67,70.6,25.2,26.75],[71.6,73.3,25.2,26.75],[73.95,78,25.2,26.75],[67.1,70.4,21.85,24.05]])grid(f,a,b,y0,y1)
 for(let [a,b] of [[71.3,73.4],[74.9,77.2]]){f.pane(a-.12,b+.12,20.2,23.45,.03,C.shade);f.slab(a-.1,b+.1,20,.52,.2,C.slate);let m=(a+b)/2;for(let [c,d] of [[a,m-.03],[m+.03,b]]){f.pane(c,d,20.52,23.35,.05,C.door);for(let [y,Y] of [[20.75,21.55],[21.75,23.2]])f.pane(c+.13,d-.13,y,Y,.06,C.door,6)}}
 rod([73.75,7.05,23.9],[73.75,6.7,23.9],.2,C.rust);rod([73.75,6.72,23.95],[74.1,6.72,23.55],.2,C.rust)
 // clipped bushes in the trough along the edge
 for(let [s,h,w] of [[-5,.9,1.1],[-3.4,.7,1],[-.7,.8,1.2],[1.6,.9,1.1],[3.3,.8,1.1],[4.9,.6,.8],[6.3,.7,.9],[9.3,.5,.6],[12.1,.8,1],[13.3,1.1,1.3],[15,.9,1.3],[15.9,.8,1.2],[16.7,.9,1.2],[17.7,.8,1],[18.5,.9,1.1],[20,1,1.2],[21.4,.8,1.2],[22.9,.7,1],[45.1,.7,1],[45.8,.8,1],[46.6,.4,.7],[47.8,.4,.8],[50.1,.75,.9],[50.8,.3,.5],[53.2,.6,.9],[54.7,1.05,1.3],[56.7,.35,.7],[59,1.1,1.6],[62.4,.8,1.1],[64.5,.8,1.2],[67.5,.9,1.3],[70,.8,1.1],[73,1,1.3],[75,1.15,1.3],[76.3,1.1,1.2],[77.9,1.25,1.4]])bush(s,s<7?7.6+max(0,(-4-s)*.8):7.5,s<7?26.9:27.45,h*1.15,w,s%.4<.2?0x7f9a5a:HUES.leaf)
 lying('trim',[[66,7],[78.8,7],[78.8,8.1],[66,8.1]],27.5,1,C.shade,18)}
function eastSide(){ // along the car park behind the old cottage
 let f=front(E1,E0),l=f.l,at=v=>93.2-v;f.pane(0,l,LOW,27.53,0,C.cement,8,ONE,'shell');tiles(f,0,l,LOW,21.6);f.slab(0,l,24.05,.03,.01,C.shade);f.slab(0,l,27.5,.06,.03,C.coping,13,-.2)
 for(let v=8.3;v<90;v+=6.3)grid(f,at(v+4.3),at(v),25.2,26.75)
 for(let [v,w,c,t] of [[17,5,0xb8322c,''],[23,5.6,0xe0b52c,'BARBER'],[30,6,0x3a4a6a,''],[38,6,0xe9e7e0,''],[46,6,0x2f7a5a,''],[56,6,0x3a4a6a,'']]){let a=at(v+w),b=at(v);f.pane(a,b,20.1,23.1,.04,C.frame,27,[4,1,.04,3]);f.slab(a-.1,b+.1,23.1,.7,.14,tone(c));if(t)f.words(t,(a+b)/2,23.45,2.2,.5,0x26282b,.16)}
 for(let v of [67,78]){let a=at(v+3);f.pane(a,a+3,20,22.8,.03,C.door,6)}}
house(PLAN,2,3.2,()=>{corner();streetSide();eastSide();lying('shell',PLAN,DECK,1,C.deck,10)})
}

// ---------------------------------------------------------------- the towers on the podium: white walls with grey joints, bands of blue-grey with round windows, and roofs bent like a sail
{
const FLOOR=2.75
// low: the side where the roof comes down and stands out on struts. faces: what goes up each side, from a to b along it
function tower({a:[s0,v0],b:[s1,v1],n,low,rise=1.9,out=1.9,faces}){
 let top=DECK+n*FLOOR,side={S:south(v0),N:north(v1),W:west(s0),E:east(s1)},ends={S:[s0,s1],N:[s0,s1],W:[v0,v1],E:[v0,v1]},across=low==='E'||low==='W',each=fn=>{for(let k=0;k<n;k++)fn(DECK+k*FLOOR,k)}
 for(let k in side){let f=side[k],[a,b]=ends[k];f.pane(a,b,DECK-.3,DECK,0,C.white,8,ONE,'shell');f.pane(a,b,DECK,top,0,C.white,29,[0,FLOOR,0,0],'shell')
  for(let [what,p,q,sill=.8,h=1.4,nx=2,ny=1] of faces[k]||[]){
   if(what==='w')each(y=>f.window(p,q,y+sill,y+sill+h,C.frame,[nx,ny],{out:.02,bar:.03,lit:.25}))
   if(what==='strip')f.pane(p,q,DECK,top,.03,C.shade)
   if(what==='glass'){f.pane(p,q,DECK,top,.05,C.steel,19,[max(1,round((q-p)/.95)),n*2,.035,.3]);each(y=>f.slab(p,q,y-.1,.22,.09,C.shade))}
   if(what==='dark'){f.pane(p,q,DECK,top,.02,C.recess);each(y=>{f.pane(p+.1,q-.1,y+.1,y+2.3,.035,C.shade,19,[2,1,.03,.1]);f.slab(p,q,y+.95,.05,.12,C.steel);f.slab(p,q,y-.1,.16,.12,C.shade)})}
   if(what==='band'){f.pane(p,q,DECK,top,.045,C.sky,29,[0,.69,0,0]);each(y=>{f.disc((p+q)/2,y+1.45,.78,.06,C.frame);f.disc((p+q)/2,y+1.45,.63,.075,C.frame,19,[2,2,.035,.15])})}
   if(what==='balcony'){let o=sill;f.pane(p,q,DECK,top,.02,C.recess);each(y=>{f.pane(p+.12,q-.12,y+.05,y+2.3,.035,C.frame,19,[3,1,.04,.3]);f.slab(p,q,y-.14,.18,o,C.white,8);f.pane(p,q,y+.12,y+1,o-.04,C.glass);f.slab(p,q,y+1.02,.05,o,C.rail,13,o-.07)
    if(o>.6)for(let e of [p,q])f.slab(e-.03,e+.03,y+.12,.92,o-.05,C.glass,13,.1)})}
   if(what==='bay')each(y=>{f.slab(p,q,y+.6,1.75,.55,C.white,8);f.pane(p+.08,q-.08,y+.72,y+2.25,.57,C.frame,19,[2,1,.04,.2])})
   if(what==='frame'){let m=sill;f.slab(p,q,DECK,3*FLOOR+.6,m,C.white,8);for(let k=0;k<3;k++){let y=DECK+k*FLOOR+.95;f.pane(p+.6,q-.6,y,y+1.55,m+.015,C.recess);f.pane(p+.75,q-.75,y+.3,y+1.4,m+.03,C.shade,19,[2,1,.03,.2]);f.slab(p+.55,q-.55,y+.02,.05,m+.05,C.steel)}}}}
 // the roof is a bow: it rises quickly at its low side and is nearly level at the high one
 let T=[0,.14,.34,.62,1],[lo,hi]=low==='E'?[s1,s0]:low==='W'?[s0,s1]:low==='S'?[v0,v1]:[v1,v0],[g0,g1]=across?[v0,v1]:[s0,s1],way=Math.sign(lo-hi)
 let bow=[[lo+way*out,top-.62],...T.map(t=>[lo+(hi-lo)*t,top+rise*sin(t*PI/2)]),[hi-way*.5,top+rise]],P=(c,g,y)=>across?[c,g,y]:[g,c,y]
 for(let [k,g,e] of [[across?'S':'W',g0,-1],[across?'N':'E',g1,1]]){let d=across?[0,e,0]:[e,0,0];sheet('shell',[P(lo,g,top),...bow.slice(1,-1).map(([c,y])=>P(c,g,y)),P(hi,g,top)],d,C.cap,8)
  for(let i=1;i<bow.length;i++){let [c,y]=bow[i-1],[u,z]=bow[i];sheet('trim',[P(c,g+e*.45,y-.16),P(u,g+e*.45,z-.16),P(u,g+e*.45,z+.1),P(c,g+e*.45,y+.1)],d,C.shade)}}
 let high=side[{S:'N',N:'S',E:'W',W:'E'}[low]];high.pane(g0,g1,top,top+rise,0,C.cap,29,[0,.65,0,0],'shell')
 for(let i=1;i<bow.length;i++){let [c,y]=bow[i-1],[u,z]=bow[i],l=way*(z-y),m=abs(u-c),d=across?[l,0,m]:[0,l,m],p=o=>[P(c,g0-.45,y+o),P(u,g0-.45,z+o),P(u,g1+.45,z+o),P(c,g1+.45,y+o)];sheet('shell',p(.1),d,C.sheet,12);sheet('trim',p(-.1),d.map(q=>-q),C.under)}
 let [c,y]=bow[0];beam('trim',P(c,g0-.45).slice(0,2),P(c,g1+.45).slice(0,2),y-.2,.32,.1,C.shade,13);for(let g=g0+.8;g<g1;g+=(g1-g0-1.6)/max(1,round((g1-g0)/5))-.001)rod(P(lo,g,top-1.8),P(lo+way*(out-.4),g,top-.6),.09,C.steel)}
const towers=[
 {a:[-3.5,18.4],b:[13.4,37],n:9,low:'S',faces:{S:[['w',1.6,2.8],['band',3.1,5.5],['w',6.1,7.4],['balcony',8.5,11.7,.3],['dark',11.8,13.4]],
  W:[['bay',18.5,20.4],['band',21.8,25],['balcony',25.1,28.4,1.5],['frame',28.4,32.9,.9],['balcony',28.5,32.4,.3],['glass',32.9,34.4],['w',35,36.3]],N:[['w',-2,-.6],['w',2,3.4],['w',6,7.4],['w',10,11.4]]}},
 {a:[14,12.3],b:[25.2,29],n:9,low:'E',faces:{S:[['strip',14,14.7],['band',18,20],['strip',23.9,25.2]],W:[['strip',12.3,12.95],['w',13.7,15.2],['w',16.8,18.2,1.7,.5]],
  E:[['strip',12.3,13],['glass',13.3,16.4],['balcony',17,20.4,.3],['balcony',20.8,24.2,.3],['w',25,26.3],['w',27,28.2,1.5,.6]]}},
 {a:[14.6,29.1],b:[25.8,42],n:9,low:'W',faces:{E:[['w',30,31.4],['w',32.2,33.6],['band',34.4,36.6],['w',37.4,38.8],['w',39.8,41.2]],N:[['w',16,17.4],['band',18.8,21],['w',23,24.4]],W:[['balcony',37.5,41,.3]]}},
 {a:[44.1,11.8],b:[55.5,28],n:8,low:'W',rise:2.4,faces:{S:[['strip',44.1,45],['band',48.6,51.2],['strip',54.4,55.5]],E:[['strip',11.8,12.4],['w',13.2,14.7],['w',15.5,17,1.7,.5]],
  W:[['strip',11.8,12.8],['glass',13.1,16],['balcony',16.5,19.8,.3],['balcony',20.2,23.6,.3],['w',24.6,26],['w',26.6,27.8,1.5,.6]]}},
 {a:[57.9,17],b:[76,28],n:8,low:'S',faces:{S:[['balcony',58,60.9,.3],['band',61.2,63.6],['w',64,64.7,.8,1.3,1],['w',66.2,67.7,1.6,.55],['w',69.2,70.9],['bay',73.3,75]],E:[['w',17.3,18.5,.6,1.6],['w',19.3,21,.4,1.9],['w',21.5,23.2,.4,1.9],['w',24.3,25.6,1.5,.5]],W:[['w',18,19.4]]}},
 {a:[39.5,28.6],b:[57,42],n:8,low:'W',faces:{W:[['w',29.4,30.8],['balcony',31.4,34.6,.3],['band',35.2,37.4],['w',38,39.4],['w',40.2,41.4]],S:[['w',40.4,41.8]],N:[['w',41,42.4],['balcony',44,47.4,.3],['band',48.2,50.4],['w',51.4,52.8],['w',54,55.4]]}},
 {a:[57.3,28.6],b:[72.6,45],n:8,low:'E',faces:{E:[['w',30,31.4],['balcony',33,36.4,.3],['frame',32.4,36.6,.8],['balcony',36.8,40.2,.3],['glass',40.6,43.6],['strip',43.8,45]],N:[['w',59,60.4],['band',62,64.2],['w',65.4,66.8],['w',69,70.4]]}}]
for(let t of towers){let [s0,v0]=t.a,[s1,v1]=t.b;house([[s0,v0],[s1,v0],[s1,v1],[s0,v1]],t.n+2,FLOOR,()=>tower(t))}
}

// ---------------------------------------------------------------- the Tin Roof: bands of dark grey and magenta, two long ledges, and blue panes with letters
{
const F=-5.2,END=15.4,BEND=-6.7,M=[-9,-9.5]
house([[END,F],[END,-15.8],[END-.5,-15.8],[END-.5,-9.5],M,[BEND,F]],3,3.7,()=>{
 let f=north(F),b=front(M,[BEND,F]),l=b.l,g=20.4
 for(let [w,p,q] of [[f,BEND,END],[b,0,l]]){
  for(let [y0,y1,c] of [[g,24.05,C.lead],[24.05,25.95,C.magenta],[25.95,28.5,C.grey],[28.5,32.2,C.grey]])w.pane(p,q,y0,y1,0,c,8,ONE,'shell')
  let e=w===f?END+.8:l+.35;w.slab(p-(w===f?.5:0),e,25.9,.5,1.2,C.edge,8,0,'shell');w.slab(p-(w===f?.5:0),e,28.52,.55,1.2,C.edge,8,0,'shell')
  w.slab(p-.1,w===f?12.4:l+.1,31.95,.65,.35,C.shade,8,0,'shell')}
 // the blue panes, with a word in some of them
 f.pane(BEND,12.7,27.95,28.52,.03,C.blue);for(let k=0;k<=16;k++){let s=BEND+.05+k*1.2;f.slab(s-.03,s+.03,27.95,.57,.06,C.frame)}f.slab(BEND,12.7,27.92,.05,.07,C.frame);for(let [s,w] of [[9.9,.9],[7.3,.55],[-.2,.8]])f.pane(s-w/2,s+w/2,27.98,28.45,.05,C.shade,6)
 for(let [s,w,c] of [[4.3,.3,C.green],[3.4,.3,C.green],[2.5,.3,C.green],[1.7,.26,C.green],[.8,.3,C.green],[-2,.42,C.pink],[-3,.36,C.pink],[-4.1,.36,C.pink],[-5,.3,C.pink],[-5.9,.36,C.pink]])f.pane(s-w/2,s+w/2,28.02,28.46,.055,c)
 // the top floor: white steel windows with slats under them, and air conditioners
 for(let [a,c] of [[10,11.7],[7.2,9],[4.5,6.2],[1.8,3.4],[-.9,.8],[-3.7,-1.9],[-5.9,-4.7]]){f.window(a,c,30.2,31.9,C.frame,[2,2],{out:.04,lit:.35,bar:.03});f.pane(a,c,29.95,30.2,.04,C.tin,6)}
 for(let [s,y] of [[-.1,31.15],[-5.3,31.3]]){f.slab(s-.45,s+.45,y,.55,.62,C.off);f.pane(s-.38,s+.38,y+.06,y+.49,.63,C.shade,6)}
 f.slab(-3.8,-2.6,26.45,1.05,.45,C.off);for(let y of [26.95])f.disc(-3.4,y,.4,.47,C.shade)
 // the stairs at the end behind blocks with holes, over a gate of wire mesh
 for(let [y0,y1] of [[24.9,25.88],[26.75,28.45],[29.3,31.6]]){f.pane(13,15.2,y0,y1,.02,C.dark);f.pane(13,15.2,y0,y1,.04,C.edge,34,[.13,.13,.034,0],'rail')}
 f.slab(12.7,12.95,g,25.9-g,.08,C.edge);f.slab(12.7,15.4,24.05,.12,.1,C.magenta);f.pane(12.95,14.7,21,23.3,.02,C.dark);f.pane(12.95,14.7,21.2,23.2,.06,C.steel,22,ONE,'rail');for(let s of [12.97,13.82,14.68])f.slab(s-.03,s+.03,21.15,2.1,.08,C.steel);f.slab(12.95,14.7,23.2,.05,.08,C.steel);f.slab(12.95,14.7,22.2,.05,.08,C.steel);f.pane(12.2,12.55,22.2,22.9,.03,C.navy);f.pane(12.24,12.51,22.35,22.75,.04,tone(0xe0b52c))
 // windows and posters in the magenta, and the two boards with the name
 for(let [a,c,k] of [[6.35,7.1,0],[4.9,5.6,0],[3.5,4.2,0],[.9,1.7,1],[-.45,.4,2],[-1.7,-1,1],[-3,-2.3,1]]){f.pane(a,c,24.12,25.08,.02,C.dark);if(k===1)for(let y of [24.9,24.7,24.5,24.3])f.pane(a+.08,c-.08-(y*9%1)*.2,y,y+.09,.03,C.off);if(k===2){f.pane(a+.08,c-.08,24.55,24.8,.035,C.white);f.pane(a+.15,c-.15,24.8,25,.03,tone(0x3f8a5a))}}
 for(let [a,c,y,h,o] of [[8,10.4,24.08,.98,.25],[-6.35,-3.2,23.98,1.5,.12]]){f.slab(a-.05,c+.05,y-.05,h+.1,o,C.edge);f.pane(a,c,y,y+h,o+.015,C.board);f.words('the',a+(c-a)*.55,y+h*.8,(c-a)*.12,h*.22,0x26282a,o+.03);f.words('Tin Roof',a+(c-a)*.36,y+h*.52,(c-a)*.62,h*.5,0x26282a,o+.03);f.pane(a+(c-a)*.72,a+(c-a)*.92,y+h*.2,y+h*.85,o+.03,tone(0x8fb07a));f.pane(a+(c-a)*.1,a+(c-a)*.55,y+h*.13,y+h*.2,o+.03,C.navy)}
 f.slab(-1.1,.1,25.05,.42,.5,C.dark,13,.4);f.words('NOW OPEN',-.5,25.26,.95,.26,0xd8e04a,.52)
 // the duct of the kitchen, which hangs over the pavement and ends in a box of slats
 f.slab(5.2,7.15,25.95,1.5,1.75,C.tin,13,.35);f.pane(5.2,7.15,26,27.4,1.77,C.tin,6);for(let w of [west(5.2),east(7.15)])w.pane(F+.36,F+1.74,26,27.4,.02,C.tin,6)
 rod([6.15,F+1.1,26],[6.7,F+.95,25.2],.8,C.tin);rod([6.5,F+1,25.4],[7.7,F+.55,25.02],.62,C.tin);box('trim',4,F+.45,25,.62,.95,.8,C.edge)
 // round the corner to Main Road
 b.pane(.5,l-.5,27.95,28.5,.03,C.glass);b.pane(.5,l-.5,26.7,27.95,.03,C.glazed);for(let t of [.5,l/2,l-.5])b.slab(t-.04,t+.04,26.7,1.8,.06,C.frame);b.window(1.3,3.6,30.2,31.9,C.frame,[3,2],{out:.04,lit:.35,bar:.03});b.pane(.7,1.9,24.2,25.6,.03,C.dark);b.pane(2.5,4.2,24.2,25.6,.03,C.board)
 for(let t of [3.9,3.2])b.pane(t-.22,t+.22,26.05,26.3,1.22,C.white)
 // the wall over the cottage: white brick that has seen many winters
 let w=east(END);w.pane(-15.8,F,g,32.2,0,C.brick,20,ONE,'shell');w.slab(-15.8,F,32.1,.3,.06,C.joint);lying('shell',[[END+.05,F-.2],[END+.05,-15.8],[END-.5,-15.8],[END-.5,-9.5],M,[BEND,F]],32.2,1,C.shade,10)})
// the back of the grey building on Hawthorne Road
house([[END,-15.5],[32.4,-15.5],[32.4,-16.1],[END,-16.1]],4,3.8,()=>{let f=north(-15.5);f.pane(END,32.4,18,35.8,0,C.shade,8,ONE,'shell');south(-16.1).pane(END,32.4,18,35.8,0,C.shade,8,ONE,'shell');f.slab(END,27,35.8,.12,.05,C.edge);f.slab(27,32.4,35.8,.5,.05,C.shade)
 for(let s of [18.6,20.7,22.8,24.8,27,29.2]){f.window(s-.45,s+.45,33.1,34.25,C.dark,[2,2],{out:.03,lit:.3});f.awning(s-.55,s+.55,34.42,.14,.4,C.edge)}lying('shell',[[END,-15.5],[32.4,-15.5],[32.4,-16.1],[END,-16.1]],35.8,1,C.shade,10)})
}

// ---------------------------------------------------------------- the white cottage with the dark arches
{
const F=-6.6
house([[15.5,F],[30.4,F],[30.4,-14.6],[15.5,-14.6]],1,3.8,()=>{
 let f=north(F),g=20.4;f.pane(15.45,30.4,g,24.82,0,C.white,8,ONE,'shell');east(30.4).pane(-14.6,F,g,24.82,0,C.white,8,ONE,'shell');f.slab(17,30.45,24.6,.2,.16,C.tin);f.slab(17,30.45,24.52,.08,.08,C.white);f.slab(15.45,17,24.6,.22,.1,C.white)
 // a hipped roof of corrugated iron
 {let y=24.86,Y=27.1,a=16.9,b=30.75,c=F+.35,d=-14.9,r=-10.7,p=21.3,q=26.6;sheet('shell',[[a,c,y],[b,c,y],[q,r,Y],[p,r,Y]],[0,1,1.6],C.zinc,12);sheet('shell',[[a,d,y],[b,d,y],[q,r,Y],[p,r,Y]],[0,-1,1.6],C.zinc,12);sheet('shell',[[b,c,y],[b,d,y],[q,r,Y]],[1,0,1.8],C.zinc,12);sheet('shell',[[a,c,y],[a,d,y],[p,r,Y]],[-1,0,1.8],C.zinc,12);lying('trim',[[15.5,F],[17,F],[17,-14.6],[15.5,-14.6]],24.8,1,C.shade,10)
  beam('trim',[p,r],[q,r],Y-.05,.12,.16,C.tin,13);rod([17.2,c,24.6],[16.6,F+.12,24.1],.1,C.white);rod([16.6,F+.12,24.15],[16.6,F+.12,21],.1,C.white)}
 let arch=(a,b,y0,y1,rise,o,c)=>sheet('trim',[[a,F+o,y0],[b,F+o,y0],...Array.from({length:7},(_,i)=>{let t=1-i/6;return [a+(b-a)*t,F+o,y1-rise*(2*t-1)**2]})],[0,1,0],c)
 for(let [a,b] of [[20.6,22.95],[25.95,28.6]]){let m=(a+b)/2;arch(a-.1,b+.1,21.62,23.36,.42,.03,C.off);arch(a,b,21.7,23.28,.4,.05,C.dark);f.words('LOUNGE',m,22.2,1.3,.2,0x3f9a4a,.06);H.sheet('trim',[[m-.14,22.5],[m+.14,22.5],[m,22.95]].map(([s,y])=>[s,-F-.06,y]),[0,-1,0],tone(0x3f9a4a))
  f.slab(m-.75,m+.75,23.75,.06,.08,C.white);f.slab(m-.6,m+.6,23.55,.2,.05,C.off);f.slab(m-.08,m+.08,23.58,.14,.08,C.white)}
 f.pane(23.75,25.05,21.2,23.85,.03,C.off);f.pane(23.85,24.95,21.3,23.75,.05,C.black);f.pane(23.9,24.9,21.3,23.7,.08,C.black,17,ONE,'rail');f.slab(23.6,25.2,23.95,.06,.1,C.white);f.slab(23.8,25,24.02,.2,.05,C.off)
 for(let [a,b] of [[25.1,25.85],[23,23.65]]){f.pane(a,b,22,23.4,.05,C.black);f.words('NOW OPEN',(a+b)/2,22.86,.6,.16,0x5fc24a,.06);for(let y of [22.65,22.52,22.39,22.26])f.pane(a+.12,b-.2,y,y+.04,.06,C.off);f.pane((a+b)/2-.08,(a+b)/2+.08,23.1,23.3,.06,tone(0x3f9a4a))}
 f.pane(29.1,29.6,22.1,22.7,.03,C.off);for(let s of [28.9,25.4,21.6,18.9])f.slab(s-.1,s+.1,24.2,.1,.14,C.dark);for(let [s,y,r] of [[17.6,25.6,.5],[16.3,25.7,.55]]){rod([s,F+.1,24.8],[s,F+.1,y],.05,C.shade);f.disc(s,y,r,.34,C.off)}
 // the wall and the steel door of the yard beside it
 for(let k=0;k<6;k++){let a=30.4+k/3,b=a+1/3,y=t=>23.35+.45*((t-30.4)/2)**2;sheet('trim',[[a,F,g],[b,F,g],[b,F,y(b)],[a,F,y(a)]],[0,1,0],C.white,8,true)}f.pane(30.65,31.95,21,23.15,.03,C.off);f.pane(30.7,31.9,21.05,23.1,.045,C.pale);f.pane(31.05,31.55,22.2,22.7,.055,C.off);solid([30.4,F],[32.4,F],.1);bush(31.2,F-.6,23.2,.8,1.3,0x9fc05a);bush(31.9,F-.8,23.5,.7,1,0x8fb052)})
}

// ---------------------------------------------------------------- the parkade: six white bands on dark decks, over shops and over Central Street
{
const A=32.4,B=113.4,F=-5,BACK=-36.3,BASE=26,BANDS=[0,3.9,6.8,9.65,12.5,15.4].map(y=>BASE+y),TOP=43.4,PANEL=[4.2,.92,0,0]
// what stands on the street west of Central Street: the club in black and an empty shop in grey
house([[A,F],[66.3,F],[66.3,BACK],[A,BACK]],1,5.4,()=>{
 let f=north(F),g=19.4;f.pane(A,47,g,25.35,0,C.black,8,ONE,'shell');f.pane(A,47,25.35,BASE,0,C.white,8,ONE,'shell');f.pane(47,66.3,g,BASE,0,C.shop,8,ONE,'shell')
 let e=east(66.3);e.pane(BACK,F,g,BASE,0,C.shop,8,ONE,'shell');west(A).pane(BACK,F,g,BASE,0,C.white,8,ONE,'shell');south(BACK).pane(A,66.3,g,BASE,0,C.shop,8,ONE,'shell')
 // the club: a door of brown wood, windows behind bars, and an awning of black cloth
 f.pane(32.45,34.1,20.6,23.05,.03,C.night);f.pane(32.65,33.45,20.9,22.95,.05,C.wood);f.slab(32.4,34.3,20.7,.2,.35,C.shade);f.pane(35.5,36.9,20.6,23.2,.03,C.night);f.pane(35.7,36.7,20.8,23,.045,C.edge,6)
 for(let a of [37,38.6,41.2,42.5]){f.pane(a,a+.5,21.9,23.5,.03,C.dark);f.pane(a,a+.5,21.9,23.5,.05,C.bars,17,ONE,'rail')}f.pane(39.7,40.4,21.9,23,.03,C.photo);f.pane(39.78,40.32,22,22.9,.045,C.maroon);f.pane(45.8,46.7,20.6,23,.03,C.dark);f.pane(45.8,46.7,20.8,23,.06,C.shade,17,ONE,'rail')
 {let n=5,Q=(i,s)=>{let t=i/n*PI/2;return [s,F+.04+1.05*sin(t),23.15+1.1*cos(t)]};for(let i=0;i<n;i++){sheet('trim',[Q(i,35.4),Q(i,46.6),Q(i+1,46.6),Q(i+1,35.4)],[0,sin((i+.5)/n*PI/2),cos((i+.5)/n*PI/2)],C.cloth,13,true)}
  for(let [s,d] of [[35.4,-1],[46.6,1]])sheet('trim',[[s,F+.04,23.15],...Array.from({length:n+1},(_,i)=>Q(n-i,s))],[d,0,0],C.cloth,13,true);beam('trim',[35.4,F+1.08],[46.6,F+1.08],22.95,.24,.04,C.cloth,13)
  f.words('Boogie',44.3,23.62,2.3,.85,0xe35a8a,1.14)}
 f.slab(32.25,32.5,23.7,2,.95,C.black,13,.15);for(let [w,s] of [[west(32.25),-1],[east(32.5),1]]){w.words('OPEN',F+.55,24.9,.66,.24,0xf1efe9,.02);w.words('WE ARE',F+.55,25.2,.6,.17,0xf1efe9,.02);w.pane(F+.3,F+.8,24,24.5,.02,C.shade)}
 // the empty shop: tall panes, a light box without a name, and two air conditioners
 for(let [a,b,n] of [[47.6,53.6,4],[54,61,5]]){f.pane(a,b,21.1,23.35,.02,C.frame,27,[n,1,.045,3]);f.pane(a,b,20.75,21.12,.03,C.shade)}f.pane(57.1,58.6,20.7,23.35,.05,C.frame,19,[2,2,.06,.4]);f.slab(49.9,53.8,24.05,1.25,.22,C.white);f.pane(53.1,53.7,24.12,25.22,.24,C.shade);f.words('SPIN CLASS',51.5,24.7,2.1,.42,0x9aa3a8,.25)
 for(let a of [47.55,48.55]){f.slab(a,a+.85,25.1,.6,.4,C.off);f.disc(a+.36,25.4,.22,.42,C.shade)}for(let [a,b,y,h] of [[62.2,63.3,24.1,.8],[47.9,48.9,24.2,.4],[45.2,45.8,24.9,.5]])f.pane(a,b,y,y+h,.03,C.tin,6)
 f.pane(62,65.4,20.6,23.3,.03,C.edge,6);f.slab(47,66.3,25.85,.15,.06,C.edge)
 // along Central Street
 for(let [a,b,y,h] of [[-9,-7.4,24.2,.8],[-17,-15.5,24.2,.8]])e.pane(a,b,y,y+h,.03,C.tin,6);for(let v of [-12,-20.6])e.slab(v-.45,v+.45,23.8,.65,.4,C.off);e.pane(-11.8,-8,20.6,23,.03,C.frame,27,[3,1,.045,3]);e.pane(-33,-29,20,23.2,.03,C.edge,6);e.pane(-26,-24.9,20,22.3,.03,C.door)
 let h=south(BACK);for(let s of [36,42,50,57])h.pane(s,s+4,20,23.4,.03,C.edge,6)})
// east of Central Street: the red front, whose corner is cut off, and behind it the wall of the lanes that lead into the parkade
const G=88.2,Q=102.3,CUT=[85.9,-8]
house([[G,F],[Q,F],[Q,-19],[B,-19],[B,BACK],[87.5,BACK],CUT],1,5.4,()=>{
 let f=north(F),c=front(CUT,[G,F]),w=front([87.5,BACK],CUT),l=c.l,g=18.8
 f.pane(G,Q,g,BASE+.3,0,C.red,8,ONE,'shell');c.pane(0,l,g,BASE+.3,0,C.red,8,ONE,'shell');w.pane(0,w.l,g,BASE+.3,0,C.shop,8,ONE,'shell');east(Q).pane(-19,F,g,BASE+.3,0,C.red,8,ONE,'shell');north(-19).pane(Q,B,g,BASE+.3,0,C.shop,8,ONE,'shell');south(BACK).pane(87.5,B,g,BASE+.3,0,C.shop,8,ONE,'shell');east(B).pane(BACK,-19,g,BASE+.3,0,C.off,8,ONE,'shell')
 // frosted windows full of words
 for(let [a,b,n] of [[88.6,91.2,2],[91.75,95.85,3]]){f.pane(a,b,20.62,22.95,.03,C.off,19,[n,1,.03,0]);f.pane(a+.04,b-.04,20.66,22.9,.045,tone(0xa9b7b4));for(let k=0;k<n*12;k++){let x=a+.25+(b-a-.7)*((k*.618)%1),y=20.95+1.6*((k*.383)%1);f.pane(x,min(b-.1,x+.2+.35*((k*.27)%1)),y,y+.09,.055,k%4?C.shop:C.dark)}f.words('SOM',b-.55,21.05,.8,.42,0x26282b,.06)}
 f.words('LIFESTYLE',93.9,21.95,1.5,.3,0x26282b,.06);f.pane(91.5,92.35,23.7,24.45,.03,C.tin,6);f.pane(97.4,97.7,24.9,25.15,.03,C.off)
 // a door behind a trellis, in a frame with round corners that runs on to the lanes
 f.pane(96.9,98.6,20.2,22.95,.02,C.dark);f.pane(96.9,98.6,20.2,22.95,.07,C.off,34,[.17,.34,.022,0],'rail');f.slab(96.15,96.55,g,23.55-g,.22,C.red,8);f.slab(99.45,99.85,g,23.55-g,.22,C.red,8);f.slab(96.7,101.6,23.75,.38,.22,C.red,8);f.hoop(96.95,23.36,.4,.79,.2,PI/2,PI,C.red,8);f.hoop(99.05,23.36,.4,.79,.2,0,PI/2,C.red,8);f.hoop(100.4,23.36,.4,.79,.2,PI/2,PI,C.red,8)
 f.pane(100.1,102.1,20,23.3,.02,C.maroon);f.slab(100.4,102.3,23.3,.45,.22,C.red,8)
 // the cut corner, with drawings of dogs in its windows under ribs of red tin
 c.pane(.3,l-.2,20.62,22.85,.03,C.frame,19,[3,1,.04,0]);for(let k=0;k<3;k++){let a=.36+k*(l-.5)/3,b=a+(l-.5)/3-.1,m=(a+b)/2;c.pane(a,b,20.68,22.8,.045,tone([0x5b8f9a,0x8fb7c0,0xd9e2e0][k]));c.disc(m,21.75,.3,.055,C.dark);c.disc(m+.12,22.1,.2,.06,C.dark);c.pane(m-.3,m+.1,21.1,21.6,.055,C.dark)}
 c.slab(.1,l,23.25,2.1,.12,C.red,13);c.pane(.1,l,23.25,25.35,.14,C.red,6);w.slab(w.l-9,w.l-.1,23.25,2.1,.12,C.navy,13);w.pane(w.l-9,w.l-.1,23.25,25.35,.14,C.navy,6);w.pane(w.l-5.6,w.l-.4,20.6,22.85,.03,C.frame,27,[4,1,.045,3]);for(let k=0;k<4;k++)w.pane(w.l-14+k*1.7,w.l-12.7+k*1.7,20.9,22.7,.03,tone([0xe0b52c,0x5b8f9a,0xe9e7e0,0x3f8a5a][k]))
 w.pane(4,8,20,23.2,.03,C.edge,6);w.pane(10.5,11.6,20,22.3,.03,C.door)
 // what is painted on the side wall of the lanes
 {let h=north(-19);h.pane(Q+.3,B-.3,20,25.2,.02,C.dark);for(let s of [Q+2.6,Q+5.4,Q+8.2])h.slab(s-.2,s+.2,g,7.4,.2,C.maroon,8)}
 lying('shell',[[Q,F],[B,F],[B,-19],[Q,-19]],BASE+.28,-1,C.beam)})
// the decks: nothing stands in the way under them
house([[A,F],[B,F],[B,BACK],[A,BACK]],8,3,()=>{
 let f=north(F),b=south(BACK),w=west(A),e=east(B),D=.32
 // stairs at the west end, closed up to the top; the short sides are closed too
 f.pane(A,39.5,25.35,TOP,.02,C.white,29,PANEL,'shell');for(let y of BANDS.slice(1))f.pane(36.3,38.4,y-1.4,y-.15,.05,C.shade,6);w.pane(BACK,F,19.4,TOP+.3,.02,C.white,29,[5.2,2.9,0,0],'shell');e.pane(BACK,F,BASE,TOP+.3,0,C.white,29,[5.2,2.9,0,0],'shell')
 for(let y of BANDS){let h=y>41?2:1.8;f.pane(39.5,B,y,y+h,0,C.white,29,PANEL,'shell');b.pane(A,B,y,y+h,0,C.white,29,PANEL,'shell');north(BACK+D).pane(A,B,y,y+h,0,C.shade,8,ONE,'shell');south(F-D).pane(39.5,B,y,y+h,0,C.shade,8,ONE,'shell')
  lying('shell',[[39.5,F],[B,F],[B,F-D],[39.5,F-D]],y,-1,C.joint);lying('shell',[[39.5,F],[B,F],[B,F-D],[39.5,F-D]],y+h,1,C.white)}
 // the ceilings with their beams and tubes, as they are seen from the street
 for(let [k,y] of BANDS.entries()){let c=y+(k?.35:.3);lying('shell',[[k?A:66.3,F-D],[B,F-D],[B,BACK+D],[k?A:66.3,BACK+D]],c,-1,k?C.ceiling:C.beam);lying(k===5?'shell':'trim',[[A,F-D],[B,F-D],[B,BACK+D],[A,BACK+D]],c+.3,1,k===5?C.concrete:C.edge,10)
  if(k)for(let s=40.4;s<B-5;s+=8.1){beam('trim',[s,F-D],[s,BACK+D],c-.6,.6,.36,C.joint);if(k<4)lying('trim',[[s+3.3,F-3.5],[s+4.9,F-3.5],[s+4.9,F-3.7],[s+3.3,F-3.7]],c-.12,-1,C.lamp,13);box('trim',s,F-1.2,c-2.7,2.2,.5,.6,C.joint)}}
 // over the road the ceiling is carried by deep beams on square columns
 for(let v of [F-.6,-11.5,-18.6,-25,-31,BACK+.6])beam('trim',[66.3,v],[88,v],BASE-.75,1,.55,C.joint);for(let s of [69.6,76.4,83.2])beam('trim',[s,F-.4],[s,BACK+.4],BASE-.45,.7,.4,C.beam)
 for(let [s,v] of [[83.2,-6.8],[83.2,-18.6],[83.2,-27],[69.6,-7],[69.6,-19.5],[69.6,-24]]){let y=ground(s,v);box('trim',s,v,y-.2,BASE-y,.9,.9,C.shop);solid([s,v],[s,v],.5)}
 for(let [s,v,c] of [[83.2,-6.8,0xe9e7e0],[69.6,-19.5,0x9fc23a],[69.6,-7,0x9fc23a]]){let t=north(v+.45);t.slab(s-.4,s+.4,ground(s,v)+1.1,1.5,.05,tone(c));t.disc(s,ground(s,v)+1.9,.2,.06,C.dark)}
 {let t=north(-11.5+.28);t.pane(73.6,80,25.42,26.1,.02,C.dark);t.words('STADIUM',78.4,25.76,2.9,.5,0xf1efe9,.04);t.words('PARKADE',75.4,25.76,2.7,.5,0xf1efe9,.04)}
 // the name on the lowest band, and high up at the east end
 f.words('STADIUM',76.2,BASE+1.33,2.9,.62,0x2a2c2f,.04);f.words('ON MAIN',76.2,BASE+.72,2.9,.62,0x2a2c2f,.04);f.pane(68.7,74.3,BASE+.6,BASE+1.5,.02,C.dark);f.words('PARKADE',71.5,BASE+1.05,4.9,.82,0xf1efe9,.04)
 e.words('STADIUM ON MAIN',F-4.2,TOP-.75,7,.75,0x2a2c2f,.04);e.pane(F-7.7,F-.8,TOP-2.1,TOP-1.25,.02,C.dark);e.words('PARKADE',F-4.2,TOP-1.68,4.6,.72,0xf1efe9,.04)
 // the lanes: red columns, two booths between islands, booms, and the boards
 for(let s of [105.7,113.05]){let y=ground(s,-8);box('trim',s,-8,y-.2,BASE+.3-y,.7,.7,C.red);solid([s,-8],[s,-8],.42)}
 for(let s of [105.7,109.6]){let y=ground(s,-9.5);box('trim',s,-10.4,y-.1,.24,.9,6.4,C.maroon);box('trim',s,-10.6,y+.1,2.3,.95,1.5,C.off,13);box('trim',s,-10.6,y+1.1,.95,1,1.2,C.glazed,13);box('trim',s,-10.6,y+2.35,.12,1.2,1.8,C.white,13);solid([s,-7.6],[s,-13],.5)
  let m=s>108?-1:1;box('trim',s,-7.9,y+.05,1.05,.32,.4,C.dark,13);for(let k=0;k<6;k++){let a=s+m*(.2+k*.5);beam('trim',[a,-7.9],[a+m*.5,-7.9],y+.95,.08,.06,k%2?C.off:C.red,13)}}
 f.slab(102.4,102.56,23.4,4.6,1.15,C.white,13,.2);for(let [p,d] of [[east(102.56),1],[west(102.4),-1]]){p.pane(F+.24,F+1.12,23.5,27.9,.012,tone(0x2358a6));p.words('P',F+.68,27.1,.7,.95,0xf4f4f0,.03);p.pane(F+.3,F+1.05,23.55,24.5,.02,C.white);p.disc(F+.68,24.02,.3,.03,C.maroon);H.sheet('trim',[[F+.45,25.6],[F+.92,25.6],[F+.68,24.9]].map(([v,y])=>{let [S,V]=p.P(v,.03);return [S,-V,y]}),[d,0,0],C.red)}
 {let t=west(B-.15);t.slab(-13.6,-6.6,22.9,3,.12,C.board);t.words('WELCOME TO',-10.1,25.45,3.6,.55,0x33363a,.15);t.words('STADIUM ON MAIN',-10.1,24.6,6,.85,0x33363a,.15);t.words('PARKING',-10.1,23.6,3.6,.75,0x33363a,.15)}
 // the roof is a parking deck too
 for(let v of [-8,-20.6,-33])box('trim',72,v,TOP-1.2,.05,78,.12,C.white,13)
},{open:true})
}

// ---------------------------------------------------------------- the old hall by the railway with its big green arches, and the shed of white iron between brick piers in front of it
{
const LIME=0x97d34a,BRICK=0xb0764f,PALE=0xb9b4a8
house([[114,-9.5],[130.5,-9.5],[130.5,-19.4],[114,-19.4]],1,5.7,()=>{
 let f=north(-9.5),e=east(130.5),L=tone(LIME),R=tone(BRICK);f.pane(114,130.5,18,25.05,0,C.off,12,ONE,'shell');for(let [a,b,y] of [[116,116.8,26],[122.8,123.7,26.1],[129.6,130.5,26.2]])f.slab(a,b,18,y-18,.18,R,20,-.4,'shell');f.slab(129.5,130.6,25.7,.6,.2,L,8,-.5);f.slab(114,130.5,24.98,.1,.12,C.shade)
 e.pane(-19.4,-9.5,18,24.9,0,R,20,ONE,'shell');e.slab(-19.4,-9.5,24.4,.75,.12,L,8);for(let v of [-17,-14.2,-11.6])e.slab(v-.03,v+.03,18.6,5.8,.02,C.wood);e.pane(-18.2,-15.8,20.9,21.9,.03,C.shade,6);e.slab(-18.25,-15.75,21.9,.22,.05,C.white);e.pane(-10.9,-9.8,19,21.4,.03,C.dark);e.pane(-10.7,-10.2,21.6,21.8,.03,C.navy)
 west(114).pane(-19.4,-9.5,18,25.05,0,C.off,12,ONE,'shell');lying('shell',[[114,-9.5],[130.5,-9.5],[130.5,-19.4],[114,-19.4]],25,1,C.shade,12)})
const A=[122.5,-19.4],B=[136.6,-19.4],D=[136.7,-32.1],E=[122.6,-32.1]
house([A,B,D,E],2,3.7,()=>{
 let L=tone(LIME),R=tone(BRICK),P=tone(PALE),m=(A[0]+B[0])/2,gable=(p,q,c)=>{let f=front(p,q),l=f.l,V=(s,y,o=0)=>[...f.P(s,o),y],up=[[0,26.2],[.5,26.5],[1.6,26.6],[2.6,27.3],[l/2,28.4],[l-2.6,27.3],[l-1.6,26.6],[l-.5,26.5],[l,26.2]],n=[f.n[0],-f.n[1]]
  sheet('shell',[V(0,18),V(l,18),...[...up].reverse().map(q=>V(...q))],[...n,0],c,c===R?20:8);for(let i=1;i<up.length;i++){let [a,y]=up[i-1],[b,Y]=up[i];sheet('trim',[V(a,y-.3,.08),V(b,Y-.3,.08),V(b,Y,.08),V(a,y,.08)],[...n,0],C.off)}return f}
 let arch=(f,a,b,y0,y1,o,c)=>{let r=(b-a)/2,p=[[a,y0],[b,y0]];for(let i=0;i<=8;i++){let t=i/8*PI;p.push([a+r+r*cos(t),y1-r*.62+r*.62*sin(t)])}sheet('trim',p.map(([s,y])=>[...f.P(s,o),y]),[f.n[0],-f.n[1],0],c)}
 let f=gable(B,A,P);arch(f,.9,3.9,18.6,23.9,.03,L);f.pane(1.2,3.6,24.05,24.55,.04,C.white);f.words('SERVICE CENTRE',2.4,24.3,2,.26,0x55595e,.05);gable(E,D,R)
 let e=front(D,B);e.pane(0,e.l,18,26.2,0,R,20,ONE,'shell');e.slab(0,e.l,26,.25,.1,C.off);for(let [a,b] of [[.9,5.9],[6.8,11.8]]){arch(e,a-.35,b+.35,18,24.65,.02,C.brick);arch(e,a,b,18,24.3,.035,L);e.pane(a+1.2,b-1,18.9,19.45,.05,C.shade,6);e.pane(a+.6,b-.4,21.7,22.45,.05,C.white);e.words('SERVICE CENTRE',(a+b)/2+.1,22.07,3.2,.36,0x55595e,.06)}
 west(A[0]).pane(-32.1,-19.4,18,26.2,0,R,20,ONE,'shell')
 for(let [a,b,d] of [[A[0]-.1,m,-1],[m,B[0]+.2,1]]){let y=d<0?[26.1,28.2]:[28.2,26.1];sheet('shell',[[a,-19.5,y[0]],[b,-19.5,y[1]],[b,-32,y[1]],[a,-32,y[0]]],[d*2,0,7],C.shade,12)}})
}

// ---------------------------------------------------------------- the old cottage: a long roof of grey iron that comes down over the stoep, on white posts with iron lace
{
const A=98.75,B=108.75,F=6.05,WALL=8.4,RIDGE=12.2,EAVE=22.86,TOP=26.25
house([[A,F],[B,F],[B,19.6],[A,19.6]],1,3.4,()=>{
 let f=south(WALL),o=south(F),g=ground(104,F)
 lying('trim',[[A-.05,F-.15],[B+.1,F-.15],[B+.1,WALL],[A-.05,WALL]],g+.1,1,C.stoep);o.slab(A-.05,B+.1,g-.3,.4,.15,C.stoep)
 f.pane(A,B,g-.3,EAVE+1.2,0,C.recess,8,ONE,'shell');for(let [a,b] of [[100.65,101.8],[104.3,105.6]]){f.pane(a-.12,b+.12,g+.8,g+2.75,.02,C.iron);f.pane(a,b,g+.9,g+2.68,.04,C.plaster,19,[1,2,.05,.4])}f.pane(103.1,104.05,g+.1,g+2.6,.03,C.iron)
 // posts, lace, and the bars between them with a door in the middle
 let posts=[99,102.75,105.1,108.45];for(let s of posts){o.slab(s-.06,s+.06,g,EAVE-g-.1,.02,C.lace,13,-.1);solid([s,F],[s,F],.08);for(let d of [-1,1])if(s+d*.6>A&&s+d*.6<B)o.pane(s+min(0,d*.72)+(d>0?.05:-.05),s+max(0,d*.72)+(d>0?.05:-.05),EAVE-.78,EAVE-.14,-.03,C.lace,23,ONE,'rail')}
 for(let k=1;k<posts.length;k++){let a=posts[k-1]+.06,b=posts[k]-.06;o.pane(a,b,g+.12,EAVE-.35,-.05,C.iron,17,ONE,'rail');for(let [y,h] of [[g+.12,.05],[g+1.02,.16],[EAVE-.42,.05]])o.slab(a,b,y,h,-.03,C.iron,13,-.08);for(let s of k===2?[103.3,104.4]:[(a+b)/2])o.slab(s-.05,s+.05,g+.1,EAVE-g-.5,-.02,C.iron,13,-.1)}
 // the roof, with a bend above the stoep
 let a=A-.15,b=B+.2,line=[[F-.25,EAVE],[WALL-.1,EAVE+.98],[RIDGE,TOP],[19.7,EAVE+.2]];for(let i=1;i<line.length;i++){let [v,y]=line[i-1],[V,Y]=line[i],d=[0,y-Y,V-v];sheet('shell',[[a,v,y],[b,v,y],[b,V,Y],[a,V,Y]],d,C.zinc,12);if(i===1)sheet('trim',[[a,v,y-.05],[b,v,y-.05],[b,V,Y-.05],[a,V,Y-.05]],[0,Y-y,v-V],C.iron)}
 o.slab(a,b,EAVE-.1,.13,.36,C.lace,13,.22);beam('trim',[a,RIDGE],[b,RIDGE],TOP-.03,.08,.2,C.zinc,13)
 // the ends: plastered up to the ridge, with a chimney each
 for(let [s,d] of [[A,-1],[B,1]]){sheet('shell',[[s,WALL,18.6],[s,19.6,18.6],[s,19.6,EAVE+.2],[s,RIDGE,TOP-.05],[s,WALL,EAVE+.95]],[d,0,0],C.plaster,8);let c=s-d*.42;box('trim',c,RIDGE,TOP-.5,.85,.78,.8,C.stone);box('trim',c,RIDGE,TOP+.3,.95,.62,.62,C.stone);box('trim',c,RIDGE,TOP+1.2,.16,.8,.8,C.stone);pillar(c,RIDGE,[[.13,TOP+1.3],[.1,TOP+1.75]],8,C.plaster)}
 {let e=east(B);for(let v of [9.6,12.2]){e.slab(v-.42,v+.42,22,.62,.32,C.off);e.disc(v-.1,22.31,.22,.34,C.shade)}e.pane(7,8,20.4,22,.02,C.tan)}north(19.6).pane(A,B,18.6,EAVE+.2,0,C.plaster,8,ONE,'shell')})
// what was built on behind it
house([[A,19.6],[113.2,19.6],[113.2,22.6],[A,22.6]],1,2.8,()=>{let p=[[A,19.6],[113.2,19.6],[113.2,22.6],[A,22.6]],w=[south(19.6),east(113.2),north(22.6),west(A)];for(let [f,a,b] of [[w[0],A,113.2],[w[1],19.6,22.6],[w[2],A,113.2],[w[3],19.6,22.6]]){f.pane(a,b,18.6,22.6,0,C.plaster,8,ONE,'shell');f.slab(a-.1,b+.1,22.5,.14,.12,C.lace)}for(let s of [110,111.8])w[0].window(s-.5,s+.5,20.6,21.8,C.lace,[2,2]);lying('shell',p,22.6,1,C.zinc,12)})
}
}
