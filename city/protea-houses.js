'use strict' // keeps the names of the functions below out of the game's own
// The buildings along Protea Road in Claremont, drawn piece by piece with the tools of city/by-hand.js. On the far side: Protea Glen
// and Stellenberg, the house in the car yard, Polo at number 10, Beadica House, Volpes, the brick offices at Wodin Road, Ockham, two
// houses under red tiles and the School of Rock. On the near side: Paramount Place, the white flats at Corwen Street, the coffee house
// and the offices with planted terraces. Read off Street View of September 2025 and 2026 and off aerial pictures by eye. The pictures
// were only looked at. Names are plain lettering. city/protea-road.js puts the buildings in their places.
//
// Places are [s,d] on the grid of Sunclare, as in city/protea-road.js. Far fronts look to a larger d, near ones to a smaller d.
{
const {PI,sin,cos,hypot,round,min,max,abs}=Math
const K=CITY.byHand([7196.9,6939],[.7205,-.6934]),{wall,lying,sheet,box,beam,round:pillar,arc,rails,solid,front,pairs,ground,ONE}=K,{S}=CITY.sunclare
const HUES={white:0xf1f1ee,pale:0xdedfda,shade:0xb9bab5,dim:0x6d7072,dark:0x24282b,black:0x1c1d20,pane:0x33424c,night:0x1d2a3e,frame:0xe9eae6,metal:0xd3d7da,seam:0xb3b8bc,steel:0x3a4046,blue:0x24427c,navy:0x1f3868,slate:0x8d9294,tile:0xb0583a,tile2:0x8d9490,ridge:0x9a4a32,
 brick:0xc0a070,trim:0x33363a,concrete:0xd6d3c4,glass:0x2c4266,green:0x7fae95,render:0xe2e0da,quoin:0xf3f2ee,maroon:0x5a3230,banner:0x2f5a9a,timber:0x6a4a34,orange:0xd9552f,leaf:0x6b8a4a,leaf2:0x8a9a50,earth:0x5a4a3a,under:0x8f9290,wood:0x7a5638,grey:0x9fa19e,arch:0x4a4d52}
const C={},paint=()=>{if(!C.white)for(let k in HUES)C[k]=K.tone(HUES[k])}
const HOUSES=[] // plan, storeys, high: a storey, draw, and `over` for a front that is put before a building of the map
const house=(plan,storeys,high,draw,over)=>HOUSES.push({plan:plan.map(q=>S(...q)),storeys,high,over,draw(){paint();draw()}})
// plants on and before the buildings, which can only be made with the small things of the street: s, d, how far they reach, and how they are drawn
const PLANTS=CITY.proteaPlants=[],leaf=(s,d,y,h,w,c,k,deep=w)=>{let [x,z]=S(s,d);shape(shrub,new T.Color(c),x,y-ground(s,d),z,w,h,deep,0,k)}
const rect=(s0,s1,d0,d1)=>[[s0,d0],[s1,d0],[s1,d1],[s0,d1]]
// A wall whose places are given by their own s, or by d for a wall that runs away from the road. way: 'near' looks at Protea Road from
// the near side, 'far' from the far side, 'east' towards Main Road, 'west' away from it
function face_(way,a,b,at){
 let [p,q]=way==='far'?[[b,at],[a,at]]:way==='near'?[[a,at],[b,at]]:way==='east'?[[at,a],[at,b]]:[[at,b],[at,a]],f=front(p,q),up=way==='near'||way==='east',c=t=>up?t-a:b-t,o={f,l:f.l,n:f.n,a,b,P:(t,z=0)=>f.P(c(t),z)}
 for(let k of ['pane','slab','window','awning'])o[k]=(u,v,...r)=>f[k](min(c(u),c(v)),max(c(u),c(v)),...r)
 o.disc=(t,...r)=>f.disc(c(t),...r);o.words=(w,t,...r)=>f.words(w,c(t),...r);o.shape=(p,out,colour,type=13)=>sheet('trim',p.map(([t,y])=>[...f.P(c(t),out),y]),[...f.n,0],colour,type);return o}
// a box of four walls with a flat roof and a rim round it
function body(s0,s1,d0,d1,y0,y1,colour,{type=8,roof=C.grey,rim=.5}={}){
 for(let [w,a,b,at] of [['far',s0,s1,d1],['near',s0,s1,d0],['east',d0,d1,s1],['west',d0,d1,s0]])face_(w,a,b,at).pane(a,b,y0,y1,0,colour,type,ONE,'shell');lying('shell',rect(s0,s1,d0,d1),y1-rim,1,roof,10)
 for(let [a,b,e] of [[[s0,d0],[s1,d0],.12],[[s0,d1],[s1,d1],-.12]])beam('trim',[a[0],a[1]+e],[b[0],b[1]+e],y1-rim,rim+.04,.24,colour,type);for(let [s,e] of [[s0,.12],[s1,-.12]])beam('trim',[s+e,d0],[s+e,d1],y1-rim,rim+.04,.24,colour,type)
 solid([s0,d1],[s1,d1],.1);solid([s0,d0],[s1,d0],.1);solid([s0,d0],[s0,d1],.1);solid([s1,d0],[s1,d1],.1)}
// a roof that slopes on all four sides, with eaves e metres out
function hip(s0,s1,d0,d1,y,rise,colour,type=11,e=.5,under=C.white){
 s0-=e;s1+=e;d0-=e;d1+=e;let w=min(s1-s0,d1-d0)/2,long=s1-s0>d1-d0,A=long?[s0+w,(d0+d1)/2,y+rise]:[(s0+s1)/2,d0+w,y+rise],B=long?[s1-w,(d0+d1)/2,y+rise]:[(s0+s1)/2,d1-w,y+rise],p=(s,d)=>[s,d,y],k=w/rise
 if(long){sheet('shell',[p(s0,d1),p(s1,d1),B,A],[0,1,k],colour,type);sheet('shell',[p(s1,d0),p(s0,d0),A,B],[0,-1,k],colour,type);sheet('shell',[p(s0,d0),p(s0,d1),A],[-1,0,k],colour,type);sheet('shell',[p(s1,d1),p(s1,d0),B],[1,0,k],colour,type)}
 else{sheet('shell',[p(s0,d0),p(s0,d1),B,A],[-1,0,k],colour,type);sheet('shell',[p(s1,d1),p(s1,d0),A,B],[1,0,k],colour,type);sheet('shell',[p(s0,d1),p(s1,d1),B],[0,1,k],colour,type);sheet('shell',[p(s1,d0),p(s0,d0),A],[0,-1,k],colour,type)}
 lying('shell',rect(s0,s1,d0,d1),y-.02,-1,under);for(let [a,b] of pairs(rect(s0,s1,d0,d1)))beam('trim',a,b,y-.12,.2,.1,under,13)}
const chimney=(s,d,y,h,c)=>{box('trim',s,d,y,h,.9,.6,c,8);box('trim',s,d,y+h,.14,1.1,.8,c,8);for(let e of [-.25,.25])pillar('trim',s+e,d,[[.12,y+h],[.12,y+h+.45]],8,c)}
const win=(w,a,b,y0,y1,{frame=C.white,panes=[2,2],rim=.1,rimColour=frame,sill=.1,out=.04,lit=.25,bar=.04}={})=>w.window(a,b,y0,y1,frame,panes,{out,rim,rimColour,sill,sillColour:rimColour,lit,bar})
const lowest=(...p)=>min(...p.map(q=>ground(...q)))-.5
const seats=(...p)=>{K.Y=max(...p.map(q=>gnd(...S(...q))))} // heights are counted from the highest of these places

// ================================================================ the far side
// Protea Glen: the narrow end of the flats, with windows of glass blocks on the stairs and bays one above the other
house(rect(165.6,177.6,-34.2,-33.8),8,2.95,()=>{seats([165,-26],[178,-28]);let y=1.6,F=2.95,top=y+F*7+2.6
 let f=face_('far',165.5,177.6,-33.9);f.pane(165.5,177.6,-1,top,.14,C.white,8,ONE,'shell');f.slab(165.2,178,top-.1,.28,.5,C.pale,8)
 for(let i=0;i<8;i++){let a=y+i*F;f.pane(166.5,167.6,a+.2,a+2.5,.17,C.shade,27,[5,9,.03,0]);if(!i)continue
  f.slab(171.6,175.8,a-.45,1.15,.95,C.seam,8);f.slab(171.7,175.7,a+.7,1.75,.8,C.pane);f.pane(171.7,175.7,a+.7,a+2.45,.83,C.white,19,[5,2,.05,.3]);f.slab(171.6,175.8,a+2.42,.1,.95,C.white)}
 f.words('PROTEA GLEN',169.3,4.2,2.2,.3,0x24365c,.2);f.slab(168.4,169.5,-1,3.3,.18,C.dark) // and the low rooms before them, under a flat roof
 body(169.8,177.6,-33.8,-29.4,-1,3.1,C.white,{roof:C.shade});let g=face_('far',169.8,177.6,-29.4);g.slab(169.2,178,2.75,.3,.5,C.white,8);for(let a of [170.6,173,175.4])win(g,a,a+1.6,1.4,2.4,{panes:[3,1]})},true)

// Stellenberg: galleries along the whole front, a tower of glass for the stairs, and living rooms at the end
house(rect(98.9,145.1,-36.5,-35.9),7,2.9,()=>{seats([122,-29],[130,-29]);let Y=3,F=2.85,top=Y+F*6
 let f=face_('far',98.9,145.1,-36.3);f.pane(98.9,145.1,-1.5,top+.5,.14,C.white,8,ONE,'shell');f.slab(98.4,145.6,top+.3,.25,1.9,C.white,8);f.pane(99.4,139,-1,Y-.5,.16,C.dark,13);for(let s=102;s<130;s+=5.2)f.slab(s-.2,s+.2,-1,Y+.6,1.4,C.pale,8,1)
 for(let i=0;i<6;i++){let y=Y+i*F;f.slab(99,129.2,y-.25,.25,1.6,C.white,8,0,'shell');f.slab(99,129.2,y-.25,1.15,1.6,C.white,8,1.48,'shell');f.pane(99,129.2,y,y+F-.25,.17,C.shade,8);for(let k=0;k<5;k++){let a=100+k*5.9;for(let [b,w,h,c] of [[0,.85,2,k%2?C.dim:C.timber],[1.3,.6,1,0],[2.4,1.8,1.1,0],[4.7,.6,.8,0]])if(h>1.9)f.pane(a+b,a+b+w,y,y+h,.2,c);else f.pane(a+b,a+b+w,y+.95,y+.95+h,.2,C.white,19,[w>1?3:1,1,.06,.3])}
  f.slab(129.2,133.4,y+F-.4,.4,.5,C.white,8);f.pane(129.7,132.9,y,y+F-.4,.18,C.steel,19,[4,4,.04,.12]);f.pane(134.2,137.2,y+.25,y+2.2,.18,C.white,19,[3,2,.07,.5]);f.slab(137.3,139.4,y-.2,.2,1.3,C.white,8);f.slab(137.3,139.4,y,.95,1.3,C.white,8,1.2);f.pane(137.5,139.2,y+.1,y+2.2,.17,C.pane)}
 f.slab(99,133.4,Y-.55,.35,1.75,C.black);f.words('STELLENBERG',126,Y-.38,3,.32,0xeceae4,1.8);f.slab(129.1,129.5,-1.5,top+2,.6,C.white,8);f.slab(133,133.4,-1.5,top+2,.6,C.white,8)
 let e=face_('east',-47.9,-36.3,145.1);e.pane(-47.9,-36.3,-1.5,top+.5,.14,C.white,8,ONE,'shell')},true)

// the house in the car yard, white under a roof of grey tin
house(rect(49.8,64,-46.4,-35.4),2,2.8,()=>{seats([50,-34],[64,-34]);body(49.8,64,-46.4,-35.4,-1,4.1,C.white);hip(53,63.4,-45,-35.8,4.05,1.9,C.tile2,21,.2);let f=face_('far',49.8,64,-35.4);for(let a of [51.2,54.4,60.2])win(f,a,a+1.6,1,2.6,{panes:[2,2]});f.pane(57.2,58.3,0,2.3,.05,C.timber);f.slab(56.6,58.9,2.5,.12,1.1,C.dim)
 body(51.2,62.4,-52,-46.5,-1,5.4,C.white);let w=face_('west',-46.4,-35.4,49.8);for(let d of [-44,-40])win(w,d,d+1.3,1,2.3)})

// Polo, number 10: blue glass behind deep frames, a dark slab with the name, and a blank side to the parking
house([[23.9,-25.2],[42.8,-25.2],[42.8,-53.4],[37.6,-53.4],[37.6,-56],[29,-56],[29,-46],[23.9,-46]],3,3.9,()=>{seats([24,-24],[42,-24]);let P=C.concrete,G=[C.glass,C.night],T=12.2
 let glass=(w,a,b,y0,y1,out,k=0)=>{w.pane(a,b,y0,y1,out,G[k],19,[max(2,round(abs(b-a)/1.35)),y1-y0>2.4?3:2,.025,.05]);w.slab(a,b,y0-.05,.08,out+.05,C.dim)}
 let S0=23.9,S1=42.8,f=face_('far',S0,S1,-26.6),low=-1
 // the back and the sides
 for(let [w,a,b,at] of [['west',-46,-26.6,S0],['east',-53.4,-26.6,S1],['near',29,S1,-53.4],['west',-53.4,-46,29],['near',S0,29,-46]])face_(w,a,b,at).pane(a,b,low,T,0,C.pale,8,ONE,'shell')
 lying('shell',rect(S0,S1,-46,-26.6),T-.4,1,C.grey,10);lying('shell',rect(29,S1,-53.4,-46),T-.4,1,C.grey,10);f.pane(S0,S1,low,T,-.3,C.night,13,ONE,'shell')
 // ground floor: an open bay for cars at the west end, then glass on a pale foot with vents
 f.pane(S0,28,low,3.5,-.26,C.black);f.slab(27.4,28.1,low,4.6,1.4,P,8);glass(f,28.1,34.4,1,3.7,1.2);f.slab(28.1,34.4,low,2,1.3,P,8);for(let s of [28.8,30.6,32.6])f.pane(s,s+.9,.2,.75,1.33,C.dim,6)
 // two storeys above it, each in a frame of its own, the upper one set back
 f.slab(S0-.1,34.4,3.7,.4,2.2,P,8);glass(f,S0,34.4,4.1,6.9,1.7,1);f.slab(S0-.1,34.4,6.9,.4,2.2,P,8);f.slab(S0-.1,S0+.35,3.7,3.6,2.2,P,8);glass(f,26,34.4,7.5,10.9,.9);f.slab(25.7,34.4,10.9,.5,1.3,P,8);f.slab(25.7,26.2,7.3,4,1.3,P,8)
 let w=face_('west',-46,-26.6,S0);w.pane(-28.4,-26.6,4.2,6.8,.05,C.night)
 // the slab with the names, and the glass and the steps beside it
 f.slab(34.4,37.2,low,T+2.2,1.9,C.steel,8);f.words('POLO',35.8,6.4,1.9,.62,0xe4e6e8,1.98);f.words('10',35.8,3.7,1.2,.95,0xe4e6e8,1.98);f.disc(35.8,9.6,.75,1.95,C.metal);f.disc(35.8,9.6,.5,1.98,C.steel);f.shape([[35.4,7.5],[36.2,7.5],[36.3,8.1],[36,8.7],[35.7,8.1]],1.96,C.metal)
 glass(f,37.2,41.8,5,11.2,1.2,1);f.slab(37.2,41.8,4.2,.8,1.4,C.steel,8);f.slab(37.2,41.8,11.2,1,1.4,C.steel,8);f.slab(41.8,S1,low,T+1,1.9,C.steel,8);f.pane(37.2,41.8,low,4.2,-.2,C.dark);f.pane(38.4,40.8,.9,3.5,-.1,C.pane,19,[4,1,.04,.4]);for(let s of [37.4,41.2])f.slab(s,s+.45,.8,3.4,0,C.ridge,20);for(let i=0;i<5;i++)f.slab(37.2,41.8,low,1.17+i*.15,1.9-i*.32,C.shade,8)
 let e=face_('east',-53.4,-26.6,S1);for(let d of [-50,-44,-38])for(let y of [4.6,8.2])win(e,d,d+2.2,y,y+1.4,{frame:C.steel,panes:[2,1],sill:0});for(let [d,y] of [[-31,4.3],[-31,8]])w.pane(d,d+1.9,y,y+2.1,.05,C.night,19,[1,1,.05,.1]);w.pane(-31.2,-29,1.1,3.4,.05,C.night);w.slab(-31.4,-28.9,1,.12,.14,P);body(38.4,42.4,-44,-36.4,T-.5,T+2.4,C.pale)})

// Beadica House: white, two storeys, everything round the windows in dark grey
house([[5.8,-32.9],[20.2,-32.9],[20.2,-45.7],[14.3,-45.7],[14.3,-56.9],[6.5,-56.9],[6.5,-45.7],[5.8,-45.7]],2,3.4,()=>{seats([6,-31],[20,-31]);let f=face_('far',5.8,20.2,-32.9),T=C.trim,H=7.1
 body(5.8,20.2,-45.7,-32.9,-1,H,C.white,{roof:C.tile2});hip(6.2,19.8,-45.3,-33.3,H-.5,.9,C.slate,21,0);body(6.5,14.3,-56.9,-45.7,-1,H-.3,C.white,{roof:C.tile2})
 let sash=(w,a,b,y0,y1,panes=[1,2])=>{win(w,a,b,y0,y1,{frame:C.trim,panes,rim:.15,sill:.16,lit:.15,bar:.05});w.slab(a-.28,b+.28,y1+.12,.16,.16,T)}
 for(let a of [7.4,9.1,11.5,14.2,16.7])sash(f,a,a+.95,4.25,5.95);sash(f,7.4,8.4,1.05,2.75);sash(f,9.1,11.6,.95,2.8,[4,3]);sash(f,12.3,14.9,.95,2.8,[4,3]);f.pane(9.2,14.8,1.05,2.7,.075,C.white,27,[8,3,.09,2])
 f.slab(5.6,20.4,6.45,.32,.16,T);f.slab(5.5,20.5,6.75,.3,.32,T);f.slab(5.8,20.2,3.4,.1,.05,C.pale);f.words('BEADICA HOUSE',12.4,3.75,4,.42,0x2b2e32,.12)
 // the porch: two pillars under a pointed roof
 f.slab(16.2,19.2,-.6,.75,1.4,C.shade,8);for(let s of [16.4,18.6])f.slab(s,s+.4,0,2.75,1.3,T,8,.9);f.slab(16.1,19.3,2.7,.35,1.4,T,8);f.shape([[16,3.05],[19.4,3.05],[17.7,3.85]],1.38,T);for(let [a,b,e] of [[16,17.7,-1],[17.7,19.4,1]])sheet('trim',[[...f.P(a,0),e<0?3.05:3.87],[...f.P(a,1.45),e<0?3.05:3.87],[...f.P(b,1.45),e<0?3.87:3.05],[...f.P(b,0),e<0?3.87:3.05]],[e*.5,0,1],T,13,true);f.pane(16.9,18.5,.15,2.65,.04,C.black,19,[4,2,.05,.02])
 let w=face_('west',-45.7,-32.9,5.8);for(let d of [-43,-39,-35.4])sash(w,d,d+.95,4.25,5.95)
 // the white gate of the school of computing beside it, in front of the way to Volpes
 let g=face_('far',2.9,5.8,-31.6);for(let s of [2.9,5.2])box('trim',s+.3,-31.9,-.6,3.7,.6,.6,C.white,8);box('trim',4.35,-31.9,2.5,1.1,3.1,.66,C.white,8);f.words('logiscool',4.35,3.12,2,.45,0xd9552f,1.72);for(let s of [3.2,5.5])solid([s,-31.9],[s,-31.9],.3)})

// Volpes: a low house, blue with white corners, under a hipped roof of grey tiles
house([[-8,-34],[3.3,-34],[3.2,-51.5],[-4.3,-51.5],[-7.9,-48]],1,3.2,()=>{seats([-8,-33],[3,-33]);body(-8,3.2,-51.5,-34,-1,3.3,C.blue);hip(-8,3.2,-51.5,-34,3.2,2.9,C.tile2,11,.55);chimney(-4.4,-42,4,2.6,C.shade)
 let f=face_('far',-8,3.2,-34),w=face_('west',-51.5,-34,-8);for(let s of [-7.9,2.9])for(let i=0;i<8;i++)f.slab(s-(i%2?.05:.02),s+(i%2?.34:.2),i*.4,.38,.06,C.white,8);for(let i=0;i<8;i++)w.slab(i%2?-34.5:-34.3,-34,i*.4,.38,.06,C.white,8)
 let shop=(a,b)=>{f.slab(a-.2,b+.2,.35,2.55,.1,C.white,8);f.pane(a,b,.55,2.7,.13,C.white,27,[2,1,.05,3])};shop(-6.9,-4.3);shop(-.9,1.6);f.pane(-3.4,-1.7,0,2.4,.06,C.white,19,[4,6,.12,.3]);f.slab(-3.8,-1.3,2.6,.85,.5,C.navy,13);f.words('VOLPES',-2.55,3.12,2.1,.42,0xf1f1ee,.56);f.pane(-3.3,-1.8,2.72,2.8,.53,C.white)
 for(let d of [-46,-40])w.slab(d,d+.9,2.2,.7,.4,C.pale)})

// number 16, offices of yellow brick: white panels round the windows, a slate roof, and blue banners under the top floor
house([[-62.4,-30.8],[-46,-30.8],[-46,-56],[-62.4,-56]],3,3.5,()=>{seats([-62,-29],[-46,-29]);let H=10.6,F=3.45;body(-62.4,-46,-56,-30.8,-1,H,C.brick,{type:20,rim:.2});hip(-62.4,-46,-56,-30.8,H,3.4,C.tile2,11,.7)
 let blueish={frame:C.night,panes:[2,2],rimColour:C.white,rim:.14,sill:.12,lit:.1,bar:.05}
 let side=(w,a,b)=>{let l=b-a,bay=[a+l*.18,a+l*.82];w.slab(a,b,H-.35,.35,.22,C.white,8);w.slab(a,b,-1,1.35,.05,C.shade,8)
  for(let c of bay){w.slab(c-2.9,c+2.9,2*F-.2,.5,.14,C.white,8);w.slab(c-2.4,c+2.4,2*F-.95,.62,.2,C.banner);w.slab(c-3,c+3,F-.15,.14,.1,C.white,8);for(let e of [-1.5,1.5]){w.slab(c+e-1.1,c+e+1.1,.3,6,.08,C.white,8);win(w,c+e-.72,c+e+.72,.9,2.5,{...blueish,out:.1});win(w,c+e-.72,c+e+.72,F+.6,F+2.4,{...blueish,out:.1});win(w,c+e-.7,c+e+.7,2*F+.7,2*F+2.5,blueish)}}
  let n=max(1,round((l*.64-6)/2.4));for(let i=0;i<n;i++){let c=a+l/2+(i-(n-1)/2)*2.2;for(let k=0;k<3;k++)win(w,c-.42,c+.42,k*F+.8,k*F+2.2,blueish)}}
 side(face_('far',-62.4,-46,-30.8),-62.4,-46);let e=face_('east',-56,-30.8,-46);side(e,-56,-30.8);side(face_('west',-56,-30.8,-62.4),-56,-30.8)
 // the way in on Wodin Road, under a tall window of blue glass
 e.pane(-44.4,-42.4,3.6,10,.16,C.glass,19,[2,6,.04,.1]);e.slab(-45.4,-41.4,2.7,.4,1.8,C.white,8);for(let d of [-45.2,-41.8])e.slab(d,d+.3,-.6,3.4,1.7,C.white,8,1.35);e.pane(-44.3,-42.5,-.1,2.5,.18,C.wood,21)})

// Ockham, number 20: a white gable end, and a stair that winds up to the door beside it
house([[-72.2,-30.1],[-72.2,-37.7],[-81.3,-37.7],[-81.3,-28.2],[-76.4,-28.2],[-76.4,-30.1]],2,2.9,()=>{seats([-81,-27.4],[-73,-28]);let f=face_('far',-81.3,-76.4,-28.2),T=5.7
 body(-81.3,-76.4,-37.7,-28.2,-1,T,C.white,{rim:.1});f.shape([[-81.3,T-.05],[-76.4,T-.05],[-76.4,T+.35],[-78.6,T+.95],[-79.1,T+.95],[-79.1,T+1.4],[-79.4,T+1.4],[-79.4,T+.9],[-81.3,T+.3]],.02,C.white,8);f.slab(-76.6,-75.9,T-.75,1.05,.05,C.white,8,-1);f.slab(-81.8,-81.1,T-.9,1.05,.05,C.white,8,-1)
 for(let [a,b,e] of [[-81.9,-78.9,-1],[-78.9,-75.8,1]])sheet('shell',[[a,-28.1,e<0?T+.3:T+1],[a,-37.9,e<0?T+.3:T+1],[b,-37.9,e<0?T+1:T+.3],[b,-28.1,e<0?T+1:T+.3]],[e*.25,0,1],C.ridge,11,true)
 for(let y of [.9,3.45])win(f,-79.7,-78.1,y,y+1.55,{frame:C.steel,panes:[2,1],rim:.08,sill:.08,lit:.5});for(let k=0;k<6;k++)f.slab(-79.65+k*.31,-79.61+k*.31,.85,1.7,.12,C.black,13,.09);f.slab(-77.5,-76.7,1.7,.8,.05,C.banner)
 body(-76.4,-72.2,-37.7,-30.1,-1,5.5,C.white,{rim:.1});let g=face_('far',-76.4,-72.2,-30.1);sheet('shell',[[-76.6,-29.4,5.5],[-71.7,-29.4,5.5],[-71.7,-38,6.6],[-76.6,-38,6.6]],[0,.12,1],C.ridge,11,true);g.pane(-75.9,-75,2.95,5,.05,C.black);g.slab(-74.5,-72.5,4.3,.55,.06,C.trim);g.words('OCKHAM',-73.5,4.57,1.5,.3,0xeceae4,.1)
 g.slab(-76.3,-73.3,2.75,.14,1.1,C.black);rails([g.P(-76.3,1.05),g.P(-73.6,1.05)],2.88,.95,C.black);pillar('trim',-72.9,-29.1,[[.06,-.5],[.06,3.9]],8,C.black);for(let i=0;i<13;i++){let a=i*.5+PI,y=.1+i*.21,at=(t,r=.9)=>[-72.9+r*cos(t),-29.1+r*sin(t)],step=[[-72.9,-29.1],at(a-.27),at(a+.27)];lying('trim',step,y+.04,1,C.black);lying('trim',step,y,-1,C.black);pillar('trim',...at(a),[[.015,y],[.015,y+.95]],4,C.black);if(i)rails([at(a-.5),at(a)],y-.1,1,C.black)}solid([-72.9,-29.1],[-72.9,-29.1],.7)})

// two houses alike, white under orange tiles, each with a gable towards the road
for(let [s0,s1] of [[-81,-63.9],[-100.1,-83.2]])house([[s0,-53.3],[s1,-53.3],[s1,-42.1],[s0+10.4,-42.1],[s0+10.4,-39.9],[s0+3.8,-39.9],[s0+3.8,-42.1],[s0,-42.1]],1,3.1,()=>{seats([s0,-41],[s1,-41]);body(s0,s1,-53.3,-42.1,-1,3.2,C.render);hip(s0,s1,-53.3,-42.1,3.1,3.6,C.tile,11,.6);let a=s0+3.8,b=s0+10.4,m=(a+b)/2,f=face_('far',a,b,-39.9)
 body(a,b,-46,-39.9,-1,3.1,C.white,{rim:.1});f.shape([[a,3.1],[b,3.1],[m,5.6]],0,C.white,8);for(let [p,q,e] of [[a-.5,m,-1],[m,b+.5,1]])sheet('shell',[[p,-39.5,e<0?2.75:5.65],[p,-47,e<0?2.75:5.65],[q,-47,e<0?5.65:2.75],[q,-39.5,e<0?5.65:2.75]],[e*.8,0,1],C.tile,11,true);win(f,m-1.5,m+1.5,.9,2.4,{panes:[4,2]});f.slab(m-.3,m+.3,3.7,.5,.05,C.dim,6)
 let g=face_('far',s0,s1,-42.1);win(g,s0+11.6,s0+13.6,.9,2.4);g.pane(s0+1,s0+2.1,0,2.3,.05,C.timber);chimney(s0+2.6,-48,4.6,2.2,C.ridge)})

// School of Rock, number 24: an old villa, grey with white corners, a gable of carved wood over a bay, and little pointed roofs behind the wall
house([[-121,-37],[-114.8,-35.8],[-114.8,-39.4],[-100.6,-39.4],[-100.6,-50.4],[-112.6,-50.4],[-112.6,-59],[-128.8,-59],[-127,-44.4],[-121,-42]],2,3.3,()=>{seats([-120,-34],[-101,-34]);let R=C.render,Q=C.quoin
 body(-121,-114.8,-50.4,-37,-1,6.6,R,{rim:.1});body(-114.8,-100.6,-50.4,-39.4,-1,6.1,R,{rim:.1});body(-128.8,-112.6,-59,-50.4,-1,4.2,R,{rim:.1});body(-127,-121,-50.4,-44,-1,4.2,R,{rim:.1});hip(-128.8,-112.6,-59,-50.4,4.1,2.6,C.slate,21,.4);hip(-127,-120.6,-50.4,-44,4.1,1.8,C.slate,21,.3)
 let f=face_('far',-121,-114.8,-37),g=face_('far',-114.8,-100.6,-39.4),corner=(w,s)=>{for(let i=0;i<16;i++)w.slab(s-(i%2?.32:.2),s+(i%2?.32:.2),i*.41,.38,.07,Q,8)};corner(f,-120.75);corner(f,-115.05);corner(g,-100.9)
 // the gable
 let a=-121,b=-114.8,m=(a+b)/2;f.shape([[a,6.5],[b,6.5],[m,8.6]],.02,Q,8);for(let [p,q,e] of [[a-.7,m,-1],[m,b+.7,1]])sheet('shell',[[p,-36.2,e<0?6.3:8.8],[p,-50.6,e<0?6.3:8.8],[q,-50.6,e<0?8.8:6.3],[q,-36.2,e<0?8.8:6.3]],[e*.67,0,1],C.slate,21,true);for(let [p,q] of [[a-.7,m],[b+.7,m]])f.shape([[p,6.05],[q,8.5],[q,8.85],[p,6.4]],.82,Q);for(let k=0;k<6;k++){f.disc(m+(k-2.5)*.75,7+abs(k-2.5)*-.18+.35,.2,.8,Q);}f.slab(m-.05,m+.05,8.7,1.3,.84,Q,13,.74)
 // the bay under it, with a balcony
 f.slab(m-1.9,m+1.9,-1,4,1.1,R,8);f.slab(m-2.1,m+2.1,3.2,1.05,1.3,Q,8);win(f,m-1.1,m+1.1,.8,2.6,{out:1.14,panes:[2,2]});for(let s of [m-1.65,m+1.18])f.slab(s,s+.45,.7,1.95,1.18,C.maroon,6,1.1);win(f,m-1.3,m+1.3,4.4,6,{panes:[3,2]});for(let s of [m-2.6,m+2.1])win(f,s,s+.5,4.4,5.9,{panes:[1,2]})
 // the long wing
 hip(-114.8,-100.6,-50.4,-39.4,6,2.2,C.slate,21,.3);for(let s of [-112.8,-109,-104.8]){win(g,s,s+1.4,3.9,5.3,{panes:[2,2]});g.slab(s-.25,s+1.65,5.4,.14,.16,Q)}for(let s of [-111.6,-105]){win(g,s,s+2,.8,2.5,{panes:[4,2]});for(let e of [-.6,2.05])g.slab(s+e,s+e+.5,.7,1.95,.09,C.maroon,6)}g.slab(-114.7,-101,3.2,.15,.08,Q);g.words('SCHOOL OF ROCK',-107.6,3.2,7,.75,0x26282b,.25);g.disc(-105.9,3.2,.5,.2,C.ridge)
 chimney(-107,-46,7,1.8,Q);for(let [s,d] of [[-124.6,-40.6],[-129.6,-47]]){for(let k=0;k<6;k++){let t=k*PI/3;pillar('trim',s+1.7*cos(t),d+1.7*sin(t),[[.07,-.5],[.07,2.88]],6,Q);}pillar('trim',s,d,[[2.3,2.5],[1.3,3.1],[.5,3.7],[.02,4.6]],8,C.steel,21);solid([s,d],[s,d],1.8)}})

// ================================================================ the near side
// Paramount Place: plates of pale metal, strips of windows with green blinds, a flat canopy over the shops, and the way into the parking
house([[146.6,-2.7],[204.6,-.4],[204,13],[163,13],[163,4],[146.6,4]],7,3.6,()=>{seats([165,-4],[200,-2]);let L=C.metal,line=s=>-2.5+(s-146.2)*.0417,slope=(a,b,off=0)=>{let p=[a,line(a)-off],q=[b,line(b)-off],f=front(p,q),c=s=>(s-a)/(b-a)*f.l,o={f,l:f.l,P:(s,z)=>f.P(c(s),z)};for(let k of ['pane','slab','window'])o[k]=(u,v,...r)=>f[k](c(u),c(v),...r);o.words=(w,s,...r)=>f.words(w,c(s),...r);o.disc=(s,...r)=>f.disc(c(s),...r);return o}
 let f=slope(163,204.4,.12),low=-1.4,T=23.9,E=195.8 // beyond E stands the round bay of city/claremont-north.js, over the shops at the corner
 // the shops: dark glass between pale columns, one of them in a black frame
 f.pane(172,204.4,low,4.5,0,C.dark,13,ONE,'shell');for(let s=172.6;s<203;s+=4.05){if(s>180&&s<184)continue;f.pane(s,s+3.7,.25,3.6,.04,C.black,27,[3,1,.03,2]);f.slab(s+3.7,s+4.05,low,5,.1,C.seam)}f.slab(180.4,184.8,low,5.4,.22,C.black);f.pane(181.6,183.6,.1,2.9,.25,C.pane,19,[4,1,.03,.6]);f.words('@home',182.6,3.4,2.1,.5,0xf4f2ec,.28)
 f.slab(171.6,204.8,4.35,.3,3.4,C.pale,13,0,'shell');lying('trim',[f.P(171.6,3.4),f.P(204.8,3.4),f.P(204.8,0),f.P(171.6,0)],4.34,-1,C.ridge,21);f.slab(171.6,204.8,4.6,.22,3.55,C.metal);for(let s=174;s<204;s+=4.05)f.slab(s-.06,s+.06,4.75,.35,3.1,C.white);for(let s=173.2;s<204;s+=8.1){let [u,v]=f.P(s,2.5);pillar('trim',u,v,[[.32,low],[.32,4.36]],12,C.metal);solid([u,v],[u,v],.32)}
 // the tower over them
 f.pane(163,204.4,4.5,8.7,.1,L,29,[2.7,1.8,0,0],'shell');f.pane(163,E,8.7,T,.1,L,29,[2.7,1.8,0,0],'shell');wall('shell',[163,13],[163,line(163)-.22],4,T,L,29,[2.7,1.8,0,0]);wall('shell',[E,line(E)-.22],[E,13],8.6,T,L,29,[2.7,1.8,0,0]);lying('shell',[[163,line(163)],[E,line(E)],[E,13],[163,13]],T-.4,1,C.shade,10);wall('shell',[E,13],[163,13],8,T,L,8)
 for(let k=0;k<4;k++){let y=10.4+k*3.4;f.slab(164,E,y-.2,.12,.2,C.seam);for(let i=0;i<11;i++){let a=165.2+i*2.8;f.pane(a,a+2.3,y,y+1.55,.14,C.white,19,[2,1,.05,.1]);f.pane(a+.08,a+2.22,y+1.55*(.25+((i*7+k*3)%5)*.12),y+1.5,.15,C.green,19,[2,1,.05,0])}}f.slab(163,E+.2,T-.25,.4,.5,L,8);f.slab(163,204.4,8.7,.12,.3,C.seam);f.words('Concentrix',170,T-.9,6,.95,0x24365c,.16)
 // the doors of the offices, in a portal of the same metal with a canopy of its own
 let p=slope(158.6,172.4,2.4);p.pane(158.6,163.2,low,7.3,0,L,29,[2.2,1.8,0,0],'shell');p.pane(170.4,172.4,low,7.3,0,L,29,[2.2,1.8,0,0],'shell');p.pane(163.2,170.4,4,7.3,0,L,29,[2.2,1.8,0,0],'shell');for(let [s,e] of [[158.6,-1],[172.4,1]])wall('shell',...(e<0?[p.P(s,-2.6),p.P(s,0)]:[p.P(s,0),p.P(s,-2.6)]),low,7.3,L,8);lying('shell',[p.P(158.6,0),p.P(172.4,0),p.P(172.4,-2.6),p.P(158.6,-2.6)],7.3,1,C.shade)
 p.pane(163.2,170.4,low,4,-1.4,C.dark);p.pane(163.6,170,.1,3,-1.36,C.pane,27,[5,1,.05,1]);for(let s of [163.2,170.4])wall('trim',...(s<165?[p.P(s,0),p.P(s,-1.4)]:[p.P(s,-1.4),p.P(s,0)]),low,4,C.seam,8);p.words('concentrix',167.6,3.5,2.6,.4,0xe4e6e8,-1.3);p.slab(162.4,173.6,4.35,.22,1.9,C.white,13);p.slab(162.4,173.6,4.6,.12,2,C.metal);p.slab(160.6,160.9,3,2.6,.35,C.dim,13);solid([158.8,-4.2],[163.2,-4],.2);solid([170.4,-3.8],[172.4,-3.7],.2);solid([163.2,-2.6],[170.4,-2.4],.1)
 // the way into the parking under a wide low beam that carries the name
 let g=slope(146.6,158.6,.12);g.pane(146.6,158.6,low,4.2,0,C.black,13,ONE,'shell');for(let s of [146.6,152.2,158])g.slab(s,s+.6,low,5.6,.5,C.dim,8);for(let [a,b] of [[147.4,152],[153,157.8]]){g.slab(a,b,3,.16,.12,C.orange);g.slab(b-.9,b-.5,low,2.6,.2,K.tone(0xe0a52c))}
 g.slab(146.4,158.6,4.2,.34,2.6,C.pale,13);lying('trim',[g.P(146.4,2.6),g.P(158.6,2.6),g.P(158.6,0),g.P(146.4,0)],4.19,-1,C.wood,21);g.pane(146.6,158.6,4.4,7,.3,L,29,[2.7,1.3,0,0],'shell');lying('shell',[g.P(146.6,.3),g.P(158.6,.3),[158.6,4],[146.6,4]],7,1,C.shade);g.slab(147.6,157.6,5,1.05,.6,C.white,13);g.words('Paramount Place',153,5.53,7.4,.72,0x3a3d40,.64);for(let s of [148.3,157]){g.disc(s,5.53,.42,.63,K.tone(0x2f8a4a));g.pane(s-.06,s+.06,5.28,5.7,.65,C.white)}
 // the round tower of glass behind it
 arc('shell',[155,9.6],[[4.4,7],[4.4,T+.6]],20,C.white,8,PI,2*PI);for(let k=0;k<5;k++){let y=8.4+k*3.3;arc('trim',[155,9.6],[[4.5,y],[4.5,y+1.9]],20,C.pane,13,PI+.15,2*PI-.15);arc('trim',[155,9.6],[[4.52,y+.9],[4.52,y+1.9]],20,C.green,13,PI+.15,2*PI-.15);arc('trim',[155,9.6],[[4.4,y-.35],[4.75,y-.35],[4.75,y],[4.4,y]],20,C.white,8,PI,2*PI)}lying('shell',Array.from({length:21},(_,i)=>[155+4.4*cos(PI+i*PI/20),9.6+4.4*sin(PI+i*PI/20)]),T+.6,1,C.shade)
 // planters
 for(let s of [176.2,187,195.4]){let [u,v]=f.P(s,2.7);pillar('trim',u,v,[[.32,low],[.42,.1],[.5,.85],[.42,.86]],14,C.white);solid([u,v],[u,v],.5)}},true)

// The flats at Corwen Street: six storeys of white boxes that jump from side to side, over two storeys of green glass
house(rect(-78.2,-35.2,10,11.4),8,3.4,()=>{seats([-76,8],[-40,8]);let f=face_('near',-78.4,-35,11.35),low=-1.4,B=6.7,F=3.25,N=6,top=B+N*F
 f.pane(-78.4,-35,low,B,.12,C.dark,13,ONE,'shell');f.pane(-77,-36,.1,2.9,.16,C.steel,27,[16,1,.03,1]);f.pane(-77,-36,3.7,6.1,1.5,C.green,19,[18,1,.03,.12]);f.slab(-77,-36,3.2,.5,1.9,C.white,8);f.slab(-77,-36,6.05,.65,1.6,C.dim,8);for(let s=-76;s<-36;s+=6.6)f.slab(s-.25,s+.25,low,4.7,1.7,C.pale,8,1.2);f.slab(-62,-54.4,-.2,3.5,3,C.white,8,2.6);f.pane(-61.6,-54.8,-.2,2.9,3.02,C.dark)
 f.pane(-78.4,-35,B,top+1,.5,C.shade,8,ONE,'shell');f.slab(-78.4,-35,B-.3,.6,2.7,C.white,8,0,'shell');f.slab(-78.4,-35,top,.7,2.7,C.white,8,0,'shell')
 for(let [s,e] of [[-78.4,-1],[-35,1]])for(let k=0;k<1;k++)f.slab(min(s,s-e*.5),max(s,s-e*.5),B,N*F,2.7,C.white,8,0,'shell')
 // a stack of plain balconies at the west end
 f.slab(-73,-72.6,B,N*F,2.7,C.white,8,.4,'shell');for(let k=0;k<N;k++){let y=B+k*F;f.slab(-78,-73,y-.25,.25,2.5,C.white,8,.4,'shell');f.pane(-77.4,-73.4,y+.1,y+2.4,.55,C.white,19,[4,1,.05,.3]);rails([f.P(-78,2.45),f.P(-73,2.45)],y,1,C.steel)}
 let n=12,w=(72.6-35.5)/n;for(let k=0;k<N;k++)for(let i=0;i<n;i++){let a=-72.6+i*w,y=B+k*F,flip=(i+k*2+(k>>1))%3
  if(flip===0){f.slab(a,a+w,y-.15,F+.1,2.9,C.white,8,.4,'shell');f.pane(a+.35,a+w-.35,y+.35,y+F-.4,2.94,C.steel,19,[2,2,.04,.2]);f.slab(a+.25,a+w-.25,y+.25,.1,3.1,C.dim)} // a room that stands out
  else{f.slab(a,a+w,y-.2,.24,2.5,C.white,8,.4,'shell');f.pane(a+.3,a+w-.2,y+.1,y+2.3,.55,C.white,19,[3,1,.06,.35]);if(flip===1)f.slab(a-.35,a+w+.5,y-.2,1.25,3.15,C.white,8,2.7,'shell');else{f.slab(a+w*.5,a+w,y+1.05,F-1.2,2.8,C.white,8,2.3,'shell');rails([f.P(a,2.6),f.P(a+w,2.6)],y,1,C.steel)}}}
 // glass and a railing on the roof
 f.pane(-70,-42,top+.7,top+3.2,-1.2,C.pane,19,[16,1,.03,.1]);f.slab(-71,-41,top+3.2,.3,0,C.white,8,-6);rails([f.P(-78,2.4),f.P(-35.5,2.4)],top+.7,.9,C.dim)
 let e=face_('east',8.7,11.4,-35),v=face_('west',8.7,11.4,-78.4);for(let o of [e,v])o.pane(8.7,11.4,low,B,0,C.white,8,ONE,'shell');solid([-78,9.8],[-36,9.8],.4)},true)

// KOFI: a low white pavilion on a terrace, a grille of orange clay beside the steps
house(rect(-86.4,-77.4,-8.4,-3.6),1,3.6,()=>{seats([-86,-9.6],[-78,-9.6]);let f=face_('near',-86.4,-77.4,-8.4),W=C.white;for(let [w,a,b,at] of [['near',-83.6,-77.4,-8.4],['west',-8.4,-3.6,-86.4],['east',-8.4,-3.6,-77.4],['far',-86.4,-77.4,-3.6]])face_(w,a,b,at).pane(a,b,-1,1.35,0,W,20,ONE,'shell');lying('shell',rect(-86.4,-77.4,-8.4,-3.6),1.35,1,C.shade)
 f.slab(-77.7,-77.4,1.3,3.3,0,W,8,-4.8);f.slab(-86.4,-82.6,1.3,3.3,-.6,W,20,-4.8);f.slab(-86.8,-77,4.55,.32,.5,W,8,-5);f.pane(-82.4,-77.8,1.4,4.5,-3.6,C.steel,27,[4,1,.04,1]);for(let s of [-82.3,-79.8,-77.6])f.slab(s-.07,s+.07,1.3,3.3,0,C.dim,13,-.15);rails([f.P(-82,-.05),f.P(-77.6,-.05)],1.35,.9,C.dim)
 f.slab(-83.8,-82.5,.6,3.9,.12,C.orange,8,-.1);for(let i=0;i<3;i++)for(let k=0;k<9;k++)f.pane(-83.65+i*.4,-83.4+i*.4,.8+k*.4,1.03+k*.4,.13,C.ridge);f.disc(-84.9,3.3,.36,-.56,C.orange);f.words('KOFI',-79,4.72,1.6,.42,0xd9552f,.55);for(let i=0;i<7;i++)f.slab(-86.3,-83.9,-.8,.95+i*.17,.9-i*.32,C.shade,8,-2.6);solid([-83.4,-8.3],[-77.5,-8.3],.12);solid([-86.2,-5.6],[-77.6,-5.6],.2)})

// The terraced offices: the storeys lean back one behind the other, and plants hang down over every edge
house([[-112.8,-10.1],[-82.9,-9.9],[-83,18],[-83.4,18],[-83.4,-9.5],[-112.8,-9.7]],4,3.4,()=>{seats([-112,-10],[-84,-10]);let low=-1.5,W=C.white
 for(let [p,q,open] of [[[-112.9,-10.1],[-82.9,-9.8],1],[[-82.9,-9.8],[-83,18.2],1]]){let f=front(p,q),l=f.l,e=1.75
  f.pane(0,l,low,5.4,.08,C.black,13,ONE,'shell');f.slab(0,l,1.6,.35,.5,C.dim,8);f.pane(0,l,1.95,2.9,.5,C.dim,17,ONE,'rail');for(let s=1.6;s<l;s+=7)f.slab(s-.35,s+.35,low,7,1.1,C.under,8,.1)
  // two edges that slope outwards on their way down, with glass between them
  for(let [y,h,o,i] of [[5.3,2.7,e,e-.75],[9,2.2,.95,.3]]){let P=(s,o,y)=>[...f.P(s,o),y],a=y===5.3?-(p[0]<-100?0:e):0,b=l+(p[0]<-100?(y===5.3?e:.9):0),A=p[0]<-100?0:(y===5.3?-e:-.9);sheet('shell',[P(A,o,y),P(b,o,y),P(b,i,y+h),P(A,i,y+h)],[...f.n,.28],W,8);sheet('shell',[P(A,0,y),P(b,0,y),P(b,o,y),P(A,o,y)],[0,0,-1],C.under,8);sheet('shell',[P(A,i,y+h),P(b,i,y+h),P(b,0,y+h),P(A,0,y+h)],[0,0,1],C.earth,18)
   if(p[0]<-100)sheet('shell',[P(A,0,y),P(A,o,y),P(A,i,y+h),P(A,0,y+h)],[-f.n[1]*-1,0,0].map((v,k)=>k?0:-1),W,8)}
  f.pane(0,l,8,9.05,.1,C.glass,19,[round(l/2.2),1,.04,.1]);for(let s=1;s<l;s+=6.6)f.slab(s,s+.4,8,1,.3,W,8)}
 solid([-112.6,-10.4],[-83,-10.1],.3)},true)

// what hangs over the two lowest edges
for(let [p,q] of [[[-112.9,-10.1],[-82.9,-9.8]],[[-82.9,-9.8],[-83,18.2]]])for(let [y,i] of [[8,1],[11.2,.3]])for(let k=0,l=hypot(q[0]-p[0],q[1]-p[1]);k*4.6<l;k++){let P=(s,o)=>front(p,q).P(s,o),m=P(k*4.6+2.3,i);PLANTS.push([...m,3,()=>{seats([-112,-10],[-84,-10])
 for(let n=0;n<4;n++){let s=k*4.6+.6+n*1.15,h=.55+((k*4+n)*37%10)*.06;if(s>l)break;leaf(...P(s,i-.35),y+h*.35,h,1.5,[0x7f9a5a,0x9aa55a,0x6b8a4a][(k+n)%3],k+n);if((k+n)%3===0)leaf(...P(s+.4,i+.2),y-.35,1.1,.8,[0x9a8a4a,0x8a5a44,0x7f9a5a][k%3],k)}}])}
for(let s of [176.2,187,195.4]){let d=-2.6+(s-146.2)*.0417-2.7;PLANTS.push([s,d,1,()=>{seats([165,-4],[200,-2]);leaf(s,d,1.5,1.5,1.1,0x6f8a4c,s)}])}

// ---------------------------------------------------------------- the map's own buildings make room
const {inside,size}=CITY.streetKit,middle=p=>[0,1].map(k=>p.reduce((n,q)=>n+q[k],0)/p.length)
CITY.proteaHouses=(rows,area,j)=>{
 let gone=[...HOUSES.filter(h=>!h.over).map(h=>h.plan),rect(-48,-40,-10.5,-3).map(q=>S(...q))]
 for(let i=rows.length;i--;){let b=rows[i];if(!b.draw&&b[5]!=='roof'&&gone.some(p=>inside(...middle(b[2]),p)||b[1]<900&&inside(...middle(p),b[2])))rows.splice(i,1)}
 if(area!==(j===13?'south':'claremont'))return
 for(let h of HOUSES)if(Math.floor(middle(h.plan)[1]/500)===j){let q=[h.storeys,round(size(h.plan)),h.plan,'',999,'commercial'];q.front={high:h.high};q.draw=h.draw;rows.push(q)}}
}
