'use strict' // keeps the names of the functions below out of the game's own
// Warwick Street in Claremont, the side across from the mall, from Cavendish Street to Pearce Road: Citadel with its curved balconies,
// blades of stone and blue glass on a podium, the grey offices of Cavendish Close with their slanting roof of glass panels round two
// sides of the brick car park of Warwick Square, and the Grove Building, which rises in steps from a parking deck over a row of shops.
// Heights and widths were measured by eye in Street View of October 2024 and September 2026 and in aerial pictures, which were only
// looked at. What can't be seen from the street is a guess. Names are plain lettering. Loaded after city/cavendish-west.js.
{
const {sin,cos,hypot,round,min,max,PI}=Math
const {inside,size}=CITY.streetKit,{beside,outside,relay}=CITY.paving,{bar}=CITY.mason
const H=CITY.byHand(),{wall,lying,sheet,box,beam,round:pillar,solid,front,at,pairs,tone,ONE}=H
const HOUSES=[],PIECES=[],put=(x,z,r,fn)=>PIECES.push([x,z,r,()=>{H.Y=gnd(x,z);fn(x,z)}])
const WHITE=0xf0efea,DARK=0x26282b,INK=0x1d2024,LEAF=[0x5f8a42,0x476f35],W=(p,y)=>[p[0],H.Y+y,p[1]]
const chance=n=>{let s=sin(n*91.7)*43758.5453;return s-Math.floor(s)}
const walls=(plan,low,top,c,skip=[],type=8)=>pairs(plan).forEach(([p,q],i)=>{if(!skip.includes(i))wall('shell',p,q,low,top,tone(c),type)})
const rail=(line,y,h,c)=>pairs(line,false).forEach(([p,q])=>{let l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/2));for(let k=0;k<=n;k++)box('trim',...at(p,q,k/n),y,h,.06,.06,tone(c),13);for(let e of [.45,1])beam('trim',p,q,y+h*e-.05,.06,.06,tone(c),13)})
const foot=(f,s,o=.3)=>H.ground(...f.P(s,o)) // the pavement in front of a place on a wall, above Y

// ---------------------------------------------------------------- Citadel: seven storeys on the corner of Cavendish Street
{
const STONE=0xd9d8d3,SHADE=0xbcbbb6,BLUE=0x2c4468,NIGHT=0x23272c,FL=[7.4,10.7,14,17.3,20.6],TOP=23.9
const WA=[7222.1,7275.7],WB=[7249.6,7264.2],F=front(WA,WB),S=[7228.7,7330.6],GAR=[7225.6,7309.1]
const BODY=[F.P(6.5,-4),F.P(29,-4),[7267.4,7307.4],[7259.3,7316.8],[7229.4,7329.6],[7227.6,7316],[7226.6,7306],[7224.9,7298.5],[7223.4,7291],[7223.6,7284.6],[7225.6,7280.4]]
const soft=p=>p.flatMap((q,i)=>{if(i===p.length-1)return [q];let o=p[i-1]||q,e=p[i+1],n=p[i+2]||e;return [0,.33,.67].map(t=>[0,1].map(k=>.5*(2*q[k]+(e[k]-o[k])*t+(2*o[k]-5*q[k]+4*e[k]-n[k])*t*t+(3*q[k]-o[k]-3*e[k]+n[k])*t*t*t)))}) // a smooth line through the same places
// the edge of the balconies, from the glass bay over the garage round to Warwick Street
const EDGE=soft([[7227.2,7315.6],[7225.9,7309.5],[7224.1,7303.2],[7221.6,7296.8],[7219.4,7291],[7218.1,7286.4],[7217.9,7282.6],[7219.2,7279.9],[7221.8,7278.4],[7224.6,7278.6],F.P(6.3,-4.4)])
const PLAN=[F.P(6.6),WB,[7268.3,7307.9],[7259.8,7317.5],S,GAR,...BODY.slice(7)]
const shelf=(y0,y1,top=true)=>{pairs(EDGE,false).forEach(([p,q])=>wall('shell',p,q,y0,y1,tone(STONE)));let p=[...EDGE,...BODY.slice(5).reverse()];lying('shell',p,y0,-1,tone(SHADE),8);if(top)lying('shell',p,y1-.35,1,tone(SHADE),8)}
HOUSES.push({storeys:7,high:3.4,plan:PLAN,draw(){
 H.Y=28
 let f=F,l=f.l
 // the podium: green stone with a black louvre along the pavement, and plants on top
 f.pane(7,l,-2,3.35,0,tone(0xaeb0a4),8,ONE,'shell');wall('shell',f.P(7,-4),f.P(7),-2,3.35,tone(0xaeb0a4));wall('shell',WB,f.P(l,-4),-3,3.35,tone(0xaeb0a4));lying('shell',[f.P(7),WB,f.P(l,-4),f.P(7,-4)],3.3,1,tone(0x5d5140),8)
 f.slab(13.7,29.4,.75,1.3,.05,tone(INK),13);for(let k=0;k<8;k++)f.slab(13.7,29.4,.8+k*.16,.07,.1,tone(0x34373b),13);f.words('PRIVATE',9.6,2.4,.9,.16,0x55564f,.04);f.words('PROPERTY',9.6,2.15,1.1,.16,0x55564f,.04)
 for(let k=0;k<15;k++){let [x,z]=f.P(8.4+k*1.45,-.55);shape(shrub,new T.Color(LEAF[k%2]),x,H.Y+3.35-gnd(x,z)+.15,z,1.3,.6+.3*chance(k),.9,0,k)}
 // the body, with strips of windows towards the alley and a flat roof that reaches out over the terrace
 let B=BODY;wall('shell',B[0],B[1],3.3,TOP,tone(NIGHT),19,[14,6,.03,.15]);for(let i of [1,2,3])wall('shell',B[i],B[i+1],-3,TOP,tone(STONE));for(let i=5;i<11;i++)wall('shell',B[i],B[(i+1)%11],6,TOP-.6,tone(NIGHT),19,[max(1,round(hypot(B[i][0]-B[(i+1)%11][0],B[i][1]-B[(i+1)%11][1])/1.5)),5,.03,.2])
 lying('shell',B,TOP-.6,1,tone(0x9a9c9c),10);pairs(B).forEach(([p,q],i)=>{if(i<4)front(p,q).slab(0,front(p,q).l,TOP-.7,.9,.06,tone(STONE),8,-.3)})
 {let r=[...beside(EDGE,1.5).slice(1),...B.slice(5,7).reverse()];pairs(r.slice(0,EDGE.length-1),false).forEach(([p,q])=>wall('shell',p,q,TOP-.75,TOP,tone(STONE)));lying('shell',r,TOP-.75,-1,tone(SHADE),8);lying('shell',r,TOP,1,tone(0xc9c8c3),10)}
 {let e=front(B[1],B[2]);for(let y of FL)for(let [a,b] of [[2,8],[11,16.5],[19,24.5],[27,32.5],[35,40]]){if(b>e.l)continue;e.pane(a,b,y+1.05,y+2.45,.03,tone(NIGHT),19,[4,1,.04,.2]);e.slab(a-.1,b+.1,y+.1,.95,a<3?.7:.06,tone(STONE),8)}for(let s=4;s<e.l-3;s+=6)e.window(s,s+3,1.2,2.8,tone(NIGHT),[3,1],{lit:.3})
  let g=front(B[3],B[4]);for(let y of [4.2,...FL])for(let s=3;s<g.l-4;s+=5.4)g.window(s,s+3.4,y+1.05,y+2.45,tone(NIGHT),[3,1],{lit:.2})}
 // the tall blade beside the steps, and four round-topped fins behind it
 for(let [s,a,b,top,w,low] of [[6.9,-.1,-6,25.6,.9,-2],[8.7,-1.3,-4.1,24.2,.8,3.3],[9.9,-1.8,-4.1,23.6,.8,3.3],[11.1,-2.2,-4.1,23,.8,3.3],[12.3,-2.6,-4.1,22.4,.8,3.3]]){f.slab(s-w/2,s+w/2,low,top-low,a,tone(STONE),8,b,'shell');let q=f.P(s,a-.05);pillar('shell',...q,[[w/2,max(low,3.3)],[w/2,top-.3],[.02,top]],10,tone(STONE))}
 // windows behind the plants, and the wide slab over them
 f.pane(13,28.6,3.35,6.5,-3.9,tone(NIGHT),19,[11,1,.04,.35]);for(let s of [13.2,20.6])f.slab(s,s+.9,3.3,3.2,-3.1,tone(STONE),8,-4,'shell')
 {let c=[f.P(9.5,-4),f.P(9.5,-.6),f.P(10.4,0),f.P(27.2,0),f.P(28.4,-.5),f.P(29,-1.7),f.P(29,-4)];pairs(c,false).forEach(([p,q])=>wall('shell',p,q,6.4,7.4,tone(STONE)));lying('shell',c,6.4,-1,tone(SHADE),8);lying('shell',c,7.38,1,tone(STONE),8)}
 // the bay of blue glass
 {let c=[f.P(13.4,-4),f.P(13.4,-1.9),f.P(20.6,-1.9),f.P(20.6,-4)];pairs(c,false).forEach(([p,q],i)=>{wall('shell',p,q,7.4,20.6,tone(BLUE),19,[i===1?5:2,8,.025,.1])});for(let y of FL.slice(1,4))f.slab(13.42,20.58,y-.35,.75,-1.86,tone(0x24364f),13,-1.95);lying('shell',c,20.6,1,tone(0x8d9090),10);f.slab(13.3,20.7,20.4,.35,-1.8,tone(NIGHT),13,-2)}
 // balconies beside it, and the round column at the corner
 for(let y of FL)f.slab(20.6,26.6,y-.3,1.35,-1.9,tone(STONE),8,-2.25,'shell'),lying('shell',[f.P(20.6,-2.2),f.P(26.6,-2.2),f.P(26.6,-4),f.P(20.6,-4)],y-.28,-1,tone(SHADE)),lying('shell',[f.P(20.6,-2.2),f.P(26.6,-2.2),f.P(26.6,-4),f.P(20.6,-4)],y,1,tone(SHADE))
 {let q=f.P(27.6,-2.6),s=[[1.3,3.3]];for(let y of [6.3,...FL])s.push([1.3,y-.08],[1.22,y-.06],[1.22,y+.02],[1.3,y+.04]);s.push([1.3,22.2],[.9,22.6],[.02,22.7]);pillar('shell',...q,s,18,tone(STONE))}
 // the curved balconies, a storey apart; the lowest shelters the way in
 shelf(6.3,7.5);for(let y of FL.slice(1,4))shelf(y-.35,y+.65);shelf(FL[4]-.4,FL[4]+.6);for(let k=0;k<EDGE.length-1;k++){let p=beside(EDGE,.12),g=front(p[k],p[k+1]);g.slab(0,g.l,FL[4]+1.02,.05,.03,tone(0xb9bdbf),13,-.03);g.pane(0,g.l,FL[4]+.6,FL[4]+1.02,0,tone(0x9fb4c0),13)}
 // the lobby: tall dark glass behind round columns, and a wall of stone where the ramp for wheelchairs goes up
 {let c=[...B.slice(6),B[0]];pairs(c,false).forEach(([p,q])=>{let g=front(p,q);g.pane(0,g.l,-2,6.35,.02,tone(NIGHT),19,[max(1,round(g.l/1.7)),3,.04,.5],'shell');g.slab(0,g.l,3.6,.12,.07,tone(INK),13)})
  for(let q of [[7222.2,7296.2],[7220.3,7289.6],[7219.7,7283.2]])pillar('shell',...q,[[.52,H.ground(...q)-.3],[.52,1.6],[.46,1.62],[.46,6.35]],16,tone(0xe6e5e0)),solid(q,q,.5)
  let g=front(B[8],B[9]);g.words('CITADEL',g.l/2,4.6,3.6,.6,0xc9cbcd,.1);let m=front(B[7],B[8]);m.words('THE CITADEL',m.l/2,4.5,2.6,.36,0xd8b9a0,.1);m.slab(m.l/2-1.4,m.l/2+1.4,.9,2.4,.12,tone(INK),13);m.pane(m.l/2-1.25,m.l/2+1.25,.95,3.2,.13,tone(0x55626b),19,[4,1,.04,.5])}
 // Cavendish Street: stone over the ways into the garage, and four storeys of blue glass on top. g runs from the south
 {let g=front(S,GAR),L=g.l,O=1.9,B0=5.3,P=[[0,1.6],[6.7,8],[18.1,19],[L-.5,L]],LOWG=-2.4
  for(let [a,b] of P)g.slab(a,b,LOWG,O-LOWG,0,tone(STONE),8,-.9,'shell'),solid(g.P(a,-.4),g.P(b,-.4),.4)
  g.pane(0,L,O,B0,0,tone(STONE),8,ONE,'shell');lying('shell',[g.P(0),g.P(L),g.P(L,-6),g.P(0,-6)],O,-1,tone(0x8f9190));lying('shell',[g.P(0),g.P(L),g.P(L,-3),g.P(0,-3)],B0,1,tone(SHADE))
  g.pane(0,L,LOWG,O,-6,tone(0x33363a),13,ONE,'shell');g.pane(0,L,LOWG,-.2,-5.95,tone(0x2f5a45));wall('shell',g.P(0,-6),g.P(0),LOWG,O,tone(0x55585b));wall('shell',g.P(L-.04),g.P(L-.04,-6),LOWG,O,tone(0x55585b));for(let a=1.6;a<L-.6;a+=1.45)for(let d=0;d<6;d+=1.5)lying('shell',[g.P(a,-d),g.P(min(a+1.45,L-.5),-d),g.P(min(a+1.45,L-.5),-d-1.5),g.P(a,-d-1.5)],q=>H.ground(...q)+.05,1,tone(0x54575a),0)
  for(let s=1.7;s<6.6;s+=.7)g.slab(s,s+.07,foot(g,s)-.2,O-foot(g,s)+.2,-.3,tone(INK),13,-.38);solid(g.P(1.6,-.35),g.P(6.7,-.35),.1)
  for(let [a,b,t] of [[8.3,12.7,'NO ENTRY'],[13.4,17.8,'TENANT ENTRANCE'],[19.2,L-.6,'VISITORS']]){let y=O-.32;g.slab(a,b,y,.14,-.05,tone(0xe9e8e4),13,-.17);for(let k=0;k<4;k++)g.slab(a+(b-a)*(k+.1)/4,a+(b-a)*(k+.35)/4,y+.01,.12,-.04,tone(0xc4302f),13,-.18);g.words(t,(a+b)/2,y+.26,min(2,b-a-.4),.17,0xb02a2a,-.03);let q=foot(g,a+.5,-1.6);g.slab(a+.1,a+.42,q-.1,1.15,-1.5,tone(0xe8b71e),13,-1.9);g.slab(a+.4,b-.2,q+.85,.09,-1.66,tone(0xf0efe9),13,-1.72)}
  solid(g.P(8.3,-1.7),g.P(L-.6,-1.7),.15)
  g.words('CITADEL',14.7,3.45,5,1.04,0x4e545a,.06);g.words('CITADEL',14.7,3.47,4.9,1,0x8f939b,.14)
  // stone all the way up in the south, with fine joints, and the glass beside it
  g.pane(0,10.6,B0,TOP,0,tone(STONE),8,ONE,'shell');wall('shell',B[4],S,-2,TOP,tone(STONE));lying('shell',[g.P(0),g.P(10.6),g.P(10.6,-3),g.P(0,-3)],TOP,1,tone(SHADE),10);for(let y of [7.4,9.1,10.7,12.4,14,15.7,17.3,19,20.6])g.slab(0,10.6,y,.05,.02,tone(0x8f8f8b),13)
  let c=[g.P(10.6,-.5),g.P(16.6,-.5),g.P(17.4,-2.2)];pairs(c,false).forEach(([p,q])=>wall('shell',p,q,B0-.1,20.6,tone(BLUE),19,[p===c[0]?5:1,9,.03,.15]));for(let y of FL.slice(1))g.slab(10.6,16.8,y-.15,.22,-.1,tone(STONE),13,-.6);lying('shell',[g.P(10.6,-.4),g.P(16.8,-.4),g.P(16.8,-4),g.P(10.6,-4)],20.6,1,tone(SHADE),10);wall('shell',g.P(10.6),g.P(10.6,-3),B0,TOP,tone(STONE))
  for(let s of [L-1.6])g.words('19',s,.4,.7,.6,0x55585a,.05)}}})
}

// ---------------------------------------------------------------- Cavendish Close: two grey storeys along Warwick Street and two wings behind a gallery, round a corner of the car park
{
const A=[7249.6,7264.2],B=[7278.3,7252.1],C=[7280.1,7256.3],D=[7277.8,7264.4],E=[7286.7,7283.4],G=[7320.2,7269.9],K=[7326,7283.3],J=[7268.3,7307.9],PLAN=[A,B,C,D,E,G,K,J]
const GREY=0x9b9ca0,PALE=0xc9cacd,WOOD=0x5e1f1b,LOW=-3.4
HOUSES.push({storeys:2,high:4.5,plan:PLAN,draw(){
 H.Y=28.1
 let f=front(A,B),l=f.l,TOP=9,PIERS=[[9,9.05],[11.95,12.95],[17.35,18.1],[20.8,21.6],[24.1,24.75],[27.2,28.5],[30.3,l]]
 // the plain end: three small windows, and grey shutters below
 f.pane(0,9.05,LOW,TOP,0,tone(GREY),8,ONE,'shell');for(let s of [1.95,4.25,6.65])f.window(s,s+1.15,4.7,6,tone(DARK),[1,1],{out:.02,sill:.05,sillColour:0xc4c5c7,rim:.05,rimColour:0xb7b8bb})
 f.slab(-.02,6.2,2.2,.1,.12,tone(0xaeafb2),13);for(let [a,b] of [[.05,1.7],[3.3,4.5],[4.7,6.1]])f.slab(a,b,-.6,2.8,.05,tone(0xa9aaad),13);for(let k=0;k<11;k++)f.slab(1.9,3.1,k*.2,.09,.06,tone(0xb4b5b7),13);f.pane(1.85,3.15,-.4,2.2,.03,tone(0x7b7d80))
 // the rest: a frame of piers and beams, with the windows and the shops deep in it
 f.pane(9.05,l,6.6,TOP,0,tone(GREY),8,ONE,'shell');f.pane(9.05,l,3.1,3.9,0,tone(GREY),8,ONE,'shell');for(let [y,w] of [[6.6,-1],[3.1,-1],[3.9,1]])lying('shell',[f.P(9.05),f.P(l),f.P(l,-1.4),f.P(9.05,-1.4)],y,w,tone(0x808186));wall('shell',f.P(9.05,-1.4),f.P(9.05),LOW,6.6,tone(GREY))
 for(let [a,b] of PIERS.slice(1))f.slab(a,b,LOW,6.65-LOW,0,tone(GREY),8,-1,'shell'),solid(f.P(a+.2,-.4),f.P(b-.2,-.4),.35)
 f.pane(9.05,l,3.9,6.6,-.75,tone(0x3a3f44),19,[13,2,.05,.35],'shell');f.slab(9,28.6,6.72,.06,.75,tone(PALE),13);for(let [a,b] of PIERS.slice(1))bar(W(f.P(b,.02),7.1),W(f.P(b,.72),6.75),.03,tone(PALE))
 f.slab(-.1,l,TOP-.2,.3,.22,tone(0xb0b1b5),8,-.2)
 // the old delicatessen in dark red wood, with a deck behind a railing of grey boards
 {f.pane(9.05,19.6,LOW,3.1,-1.2,tone(WOOD),13,ONE,'shell');f.slab(9.05,19.6,2.4,.7,-1.05,tone(0x7a2a22),13,-1.2)
  for(let [a,b] of [[9.4,11.8],[13.1,15],[15.2,17.2]]){f.window(a,b,.6,2.3,tone(INK),[3,2],{out:-1.12,lit:.2,bar:.05});f.slab(a,b,1.32,.1,-.9,tone(0xb98a5a),13,-1.15)}f.pane(18.2,19.4,-.4,2.3,-1.1,tone(0x8a2a22),19,[2,1,.14,.2])
  let y0=foot(f,17,.6),c=0x77736c;f.slab(9.2,18,y0-.3,.12-y0+.3,.95,tone(0x5f5c56),6,-1.2);rail([f.P(9.2,0),f.P(9.2,.9),f.P(18,.9),f.P(18,0)],.1,1,c);solid(f.P(9.2,.9),f.P(18,.9),.1)}
 // two shops of brown wood and glass
 f.pane(19.6,l,LOW,3.1,-1.3,tone(0x3a2a22),13,ONE,'shell');for(let [a,b] of [[19.8,22.4],[22.6,25.2],[25.4,28],[28.2,l-.2]]){let y=foot(f,(a+b)/2,0);f.pane(a,b,y+.3,2.5,-1.2,tone(0x5b4032),27,[2,1,.05,1])}
 // the corner: a bay of glass over an open way in, and the name on a wall above it
 for(let [p,q,name] of [[B,C,1],[C,D,0]]){let g=front(p,q),L=g.l;g.pane(0,L,3.1,3.95,.45,tone(PALE),8,ONE,'shell');g.pane(0,L,3.9,6.9,.4,tone(0x4a5258),19,[name?3:5,3,.05,.25],'shell');g.pane(0,L,6.8,name?9.6:8.4,.45,tone(PALE),8,ONE,'shell');lying('shell',[g.P(0,.45),g.P(L,.45),g.P(L,-1.5),g.P(0,-1.5)],3.1,-1,tone(0xb9babd));g.pane(0,L,LOW,3.1,-1.2,tone(DARK),27,[name?2:4,1,.05,.8],'shell')
  if(name){lying('shell',[g.P(0,.45),g.P(L,.45),g.P(L,-.6),g.P(0,-.6)],9.6,1,tone(GREY));g.words('CAVENDISH',L/2,8.5,2.6,.42,0x4a5a78,.5);g.words('CLOSE',L/2,8,1.3,.36,0x4a5a78,.5);let k=g.P(L-.2,-.2),y=H.ground(...k)-.3;pillar('trim',...k,[[.26,y],[.26,3.1]],14,tone(PALE));solid(k,k,.26);let c=g.P(L/2,.47);sheet('trim',[[...g.P(L/2-.35,.47),8.85],[...g.P(L/2+.35,.47),8.85],[...g.P(L/2,.47),9.3]],[...g.n,0],tone(0x4a5a78))}}
 // the backs and the roof
 wall('shell',J,A,LOW,TOP,tone(PALE));wall('shell',K,J,LOW-1,7.6,tone(PALE));{let g=front(J,A);for(let y of [1,4.8])for(let s=4;s<g.l-3;s+=5.5)g.window(s,s+1.8,y,y+1.4,tone(DARK),[2,1],{sill:.06});let h=front(K,J);for(let y of [-.6,3.6])for(let s=4;s<h.l-3;s+=5.5)h.window(s,s+2.2,y,y+1.4,tone(DARK),[2,1],{sill:.06})}
 lying('shell',[A,B,C,D,front(D,E).P(0,-6.6),front(E,G).P(6.6,-6.6),front(E,G).P(front(E,G).l,-6.6),K,J],8.3,1,tone(0xb4b8ba),21);for(let q of [[7262,7275],[7270,7290],[7300,7288]]){box('shell',...q,8.3,.9,1.6,1.6,tone(0xc4c6c8),8)}
 // The gallery round the car park, a little lower. Sheets of clear and tinted plastic slope down over it, and in the corner nearly to the ground
 H.Y=26.6
 let RIDGE=9.9,OUT=1.6,EAVE=3.3,DEEP=6.6,k=(RIDGE-EAVE)/(OUT+DEEP),o=y=>OUT-(y-EAVE)/k // how far out the slope is at a height
 let w1=front(D,E),w2=front(E,G),TINT=[0x8f8b98,0x77737f,0x9a97a2,0x6d6a72,0x8a9aa2],CLEAR=[0xdcdcd8,0xe6e6e2,0xcfd0ce]
 for(let [g,cut,near] of [[w1,s=>s>g1-6?max(EAVE,5.6-(s-g1+6)*.6):s<2?5.6:5.6,1],[w2,s=>s<2.2?EAVE:s<6?EAVE+(s-2.2)*.6:s>32.5?EAVE+.2:s>28.9?5.6-(s-28.9)*.58:5.6,0]]){
  let L=g.l,n=round(L/1.45),m=near?L:0 // in the corner both slopes meet in a line that runs back into the building
  let clip=(s,out)=>near?min(s,L-out*.985):max(s,out*.985),V=(s,y)=>[...g.P(clip(s,o(y)),o(y)),y],up=[g.n[0]*k,g.n[1]*k,1]
  for(let i=0;i<n;i++){let a=L*i/n,b=L*(i+1)/n,ya=cut(a+.01),yb=cut(b-.01);if(near&&i===n-1)b=L+3;if(!near&&!i)a=-3
   let P=(s,t,e)=>{let y0=s===a?ya:yb,y=y0+(RIDGE-y0)*t,q=V(s,y);return [q[0],q[1],q[2]+e]};sheet('shell',[P(a,0,0),P(b,0,0),P(b,1,0),P(a,1,0)],up,tone(0xe9e9e6),13);sheet('shell',[P(a,0,-.06),P(b,0,-.06),P(b,1,-.06),P(a,1,-.06)],[-up[0],-up[1],-1],tone(0x9b9ba0),13)
   for(let j=0;j<5;j++){let t0=(j+.04)/5,t1=(j+.96)/5,r=chance(i*7+j*3+(near?50:0)),pale=near?j===2:i>n-9||j===1,M=(s,u)=>{let p=P(a,u,.03),q=P(b,u,.03);return p.map((v,c)=>v+(q[c]-v)*s)};sheet('trim',[M(.04,t0),M(.96,t0),M(.96,t1),M(.04,t1)],up,tone(pale?CLEAR[round(r*2)]:TINT[Math.floor(r*5)]),13)}}
  wall('shell',g.P(near?L-DEEP:L,-DEEP),g.P(near?0:DEEP,-DEEP),7.5,RIDGE,tone(PALE))
  // the floor of the gallery, its glass front and the shops below
  g.pane(0,L,LOW,3.05,-2.6,tone(0x33363a),13,ONE,'shell');g.pane(0,L,3.3,6.7,-2.9,tone(0x4a4f54),19,[round(L/1.2),2,.06,.4],'shell');g.slab(near?0:-1,L,2.95,.4,-.3,tone(PALE),8,-2.9,'shell');lying('shell',[g.P(0,-.3),g.P(L,-.3),g.P(L,-2.9),g.P(0,-2.9)],2.94,-1,tone(0xb9babd))
  for(let s=near?2:1.6;s<L-2;s+=2.75){let y=foot(g,s+1.2,-2.4);g.pane(s,s+2.5,y+.05,2.6,-2.54,tone(round(s*3)%4===1?0x7a5638:DARK),27,[2,1,.05,1])}
  rail([g.P(near?1:4.5,-.4),g.P(near?L-3:L-.2,-.4)],3.35,1,PALE)
  for(let s=near?1.5:5;s<L-1;s+=5.4){let q=g.P(s,-.25),y=H.ground(...q)-.2,t=cut(s)>5?6.4:cut(s)+1.2;box('trim',...q,y,t-y,.26,.26,tone(WHITE),8);solid(q,q,.15);if(cut(s)>5&&s<L-4)bar(W(g.P(s+.1,-.3),3.4),W(g.P(s+1.3,-1.3),5.6),.07,tone(WHITE))}}
 // the glazed end of the long wing towards the Grove Building
 {let g=front(G,K),L=g.l;g.pane(0,L,LOW,8.4,0,tone(PALE),8,ONE,'shell');sheet('shell',[[...g.P(0,.01),4],[...g.P(DEEP,.01),RIDGE],[...g.P(L,.01),8.3],[...g.P(L,.01),3.5],[...g.P(0,.01),3.5]],[...g.n,0],tone(PALE),8);g.window(1.5,6,3.6,6.2,tone(WHITE),[4,2],{out:.04,lit:.4});g.pane(1.2,5.6,-1.2,2.2,.04,tone(DARK),27,[3,1,.05,1])}}})
const g1=front(D,E).l
}

// ---------------------------------------------------------------- the Grove Building. s: metres along Pearce Road from the corner of the square, v: metres in from that road
{
const O=[7355.6,7261.9],Q=(s,v)=>[O[0]+.41*s-.912*v,O[1]+.912*s+.41*v],BLUE=0x86b9cc,WALL=0xf1f0ec,BRICK=0x8a5a4c,DECK=5.7,ST=3.05
const OUTER=[[7378.8,7314.5],[7379.4,7313.3],[7371.8,7297.6],[7366.9,7299.8],[7364.4,7294.1],[7369.1,7292],O,[7322.7,7275.6],[7344.7,7324.7],[7374,7312.5]].reverse()
const blockOf=(s0,s1,v0,v1)=>[Q(s0,v0),Q(s1,v0),Q(s1,v1),Q(s0,v1)] // its fronts: Pearce Road, south, back, north
// a white block with a thin roof that juts out, and strips of windows on the sides that are named
const white=(p,y0,y1,{c=WALL,lip=.35,strips=[],holes=[]}={})=>{walls(p,y0,y1,c);let m=p.map(q=>{let k=[0,1].map(i=>p.reduce((n,r)=>n+r[i],0)/4),l=hypot(q[0]-k[0],q[1]-k[1]);return at(q,k,-lip/l*1.4)});lying('shell',m,y1+.25,1,tone(0xd9d8d3),10);lying('shell',m,y1,-1,tone(0xc9c8c3));pairs(m).forEach(([a,b])=>wall('shell',a,b,y1,y1+.25,tone(WALL)))
 for(let i of strips){let f=front(p[i],p[(i+1)%4]);for(let y=y0+.95;y+1.7<y1;y+=ST)f.window(.3,f.l-.3,y,y+1.55,tone(0xe4e4e0),[max(2,round((f.l-.6)/.75)),2],{out:.03,bar:.05,sill:.07,lit:.3})}
 for(let [i,s,y,w,h] of holes){let f=front(p[i],p[(i+1)%4]);f.window(s-w/2,s+w/2,y,y+h,tone(0x5a5f63),[2,2],{rim:.07,rimColour:0xf4f3f0,sill:.07,lit:.2})}}
HOUSES.push({storeys:2,high:2.9,plan:OUTER,draw(){
 H.Y=23.5
 // the row of shops, and the parking deck on it with a blue edge
 let p=OUTER;walls(p,-1,4.2,0x4a4d50,[]);lying('shell',p,DECK,1,tone(0xc9bfa8),8)
 pairs(p).forEach(([a,b],i)=>{let f=front(a,b),l=f.l;if(l<.2)return;let north=Math.abs(f.n[0])<.6&&f.n[1]<0,east=f.n[0]>.8
  let shops=l>20&&(north||east),out=shops&&north?1.6:0;f.pane(-out*0,l,4.15,DECK+.5,out,tone(north&&shops?WALL:BLUE),8,ONE,'shell');if(out){f.pane(0,l,4.15,4.8,out+.02,tone(BLUE),8);lying('shell',[f.P(0,out),f.P(l,out),f.P(l),f.P(0)],4.15,-1,tone(0xdedcd6));lying('shell',[f.P(0,out),f.P(l,out),f.P(l),f.P(0)],DECK,1,tone(0xc9bfa8));wall('shell',f.P(l,out),f.P(l),4.15,DECK+.5,tone(BLUE));wall('shell',f.P(0),f.P(0,out),4.15,DECK+.5,tone(BLUE))}
  if(shops||l>5)rail([f.P(0,out-.15),f.P(l,out-.15)],DECK+.5,.75,0xb9bcbd)
  if(!shops)return
  let n=round(l/4.6),w=l/n;for(let k=0;k<n;k++){let y=foot(f,(k+.5)*w),c=[DARK,0x3a4a44,DARK,0x4a3a34][k%4];f.pane(k*w+.3,(k+1)*w-.3,min(y+.1,3.2),3.5,.04,tone(c),27,[3,1,.04,1]);f.pane(k*w+.3,(k+1)*w-.3,3.5,4.1,.05,tone(0x8f9496),6)}
  if(!out){f.slab(0,l,4.05,.12,1.3,tone(0x4e5257),21);for(let k=0;k<=n*2;k++)bar(W(f.P(l*k/n/2,.03),4.6),W(f.P(l*k/n/2,1.25),4.15),.03,tone(0x4e5257))}
  let signs=north?[[26.8,2.2,'TRIZON COMPUTERS',0xf0c21e,INK],[20.5,1.9,'SECOND HAND ROSE',0xf0efea,0x7a3a4a],[12,2,'PRESSED ON POINT',0xf0efea,0x2f5a8a],[4.5,2,'CHOCOTAG',0x5a3a2a,WHITE]]:[[5.5,2.6,'FLORA NICHE',0x2f7a4a,WHITE],[11,1.6,'TRIZON',0xc4c8ca,0x5a5f63],[18,2,'CLARECARE DENTAL',0xf0efea,0x3a6a8a],[28,2,'HAPPY FEET',0xe8dcb4,0x5a4a2a]]
  for(let [s,w,t,c,ink] of signs){f.slab(s-w/2,s+w/2,4.95,.95,out+.14,tone(c),13,out);f.words(t,s,5.42,w*.86,.24,ink,out+.17)}
  if(north)f.words('GROVE ON THE SQUARE',l-3.2,5.8,5,.36,0x3a5a66,out+.04)})
 // the way into the building itself
 {let f=front([7371.8,7297.6],[7379.4,7313.3]),l=f.l;f.slab(.5,l-6,3.3,.75,.4,tone(WALL),8);f.words('GROVE BUILDING',(l-5.5)/2,3.68,min(8,l-8),.6,0x33373a,.44);f.pane(1,l-7,-.3,3.2,.04,tone(DARK),19,[6,2,.05,.5])}}})
// What stands on the deck, from the square to the south: two low blocks, the tower of the fire stairs with its balconies, the long wing and the brick stairs
HOUSES.push({storeys:5,high:4,plan:blockOf(4.5,53,17,28),draw(){
 H.Y=23.5;let D=DECK-.05
 white(blockOf(4.5,11.5,17,28),D,15.2,{holes:[[3,3.4,11,1.5,1.5],[0,2,10.6,1.2,1.3],[0,5,10.6,1.2,1.3],[3,8,7,2.4,1.5]]});white(blockOf(11.5,17,17.4,27.6),D,18,{holes:[[0,3.2,14.8,1.2,1.3]]})
 white(blockOf(17,53,18,28),D,20.9,{strips:[0,2]});white(blockOf(17.05,24,19.2,27.8),20.9,23.8,{lip:.3})
 white(blockOf(16.6,22.4,16.6,21.6),D,29,{lip:.7,holes:[[3,2.5,26.3,.9,.8]]})
 // a balcony at every landing, round at the back and cut off in front
 for(let k=0;k<5;k++){let y=D+3.1+k*3.9,l=[Q(23.6,18),Q(23.6,15.4),Q(22.6,14.4),Q(18.4,13.9),Q(17.4,14.2),Q(17.1,16.6)].reverse(),low=.9;pairs(l,false).forEach(([a,b])=>{wall('shell',a,b,y-.3,y+low,tone(WALL));wall('shell',b,a,y,y+low,tone(0xdddcd7))});lying('shell',l,y,1,tone(0xc9c8c3));lying('shell',l,y-.3,-1,tone(0xd2d1cc))}
 white(blockOf(33.6,38.4,10,18.2),D,22,{c:WALL,lip:.4,holes:[[3,2.2,8,1.2,2],[3,2.2,11.6,1.2,2],[3,2.2,15.2,1.2,2],[3,2.2,18.6,1.2,2]]});{let f=front(Q(33.6,10),Q(38.4,10));f.pane(.02,f.l-.6,D,21.9,.04,tone(BRICK),20,ONE,'shell')}
 white(blockOf(33.8,39,18.4,27),20.9,26,{lip:.6})
 white(blockOf(38.4,53,11.5,18.2),D,20.9,{strips:[0]});{let f=front(Q(38.4,11.5),Q(53,11.5));f.pane(0,f.l,D,D+2.6,.05,tone(BRICK),20);for(let k=0;k<5;k++)f.window(1+k*2.7,2.4+k*2.7,D+1.2,D+2,tone(WHITE),[2,1],{out:.07})
  for(let y of [D+3.2,D+6.3,D+9.4]){let l=[Q(44,11.5),Q(44.6,9),Q(52,7.6),Q(53,11.5)];pairs(l,false).forEach(([a,b])=>{wall('shell',a,b,y-.35,y+1,tone(WALL));wall('shell',b,a,y,y+1,tone(0xdddcd7))});lying('shell',l,y,1,tone(0xc9c8c3));lying('shell',l,y-.35,-1,tone(0xd2d1cc))}}}})
}

// ---------------------------------------------------------------- the ground. The kerbs are the map's, open where cars drive into the square
const TAR=0,BRICK=2,EARTH=27,PAVED=Array.from({length:30},(_,i)=>i+1).filter(i=>i!==9)
const WK=[[7210.6,7282],[7210.9,7278.6],[7221.8,7273.2],[7239.2,7265.9],[7276.1,7250.4],[7309.1,7236.5],[7317,7231.4],[7343.1,7220.3]],PK=[[7343.1,7220.3],[7345.6,7226.2],[7361.1,7263.1],[7376.6,7299.9],[7382.4,7313.8]]
const SQUARE=[[7276.1,7250.4],[7309.1,7236.5],[7317,7231.4],[7343.1,7220.3],[7361.1,7263.1],[7356.4,7263.3],[7320,7278],[7287,7291],[7274,7262]]
const STREET=[...WK.slice(0,5),[7281,7257],[7252,7270],[7222,7283],[7225,7299],[7227,7309],[7229,7331],[7223,7333.6],[7222.4,7328.2],[7218.6,7307.6],[7216,7298],[7211.5,7287.3]]
const EASTSIDE=[...PK.slice(2),[7380,7315],[7374,7301],[7365,7299],[7363,7293],[7366,7290],[7355,7263]]
const ALLEY=[[7250.6,7264.6],[7252.4,7269],[7269,7308.6],[7265,7311.4],[7248,7271]]
const LAID=[[BRICK,SQUARE],[BRICK,STREET],[BRICK,EASTSIDE]]
const HERE=[[7210.7,7278.7],...WK.slice(2),...PK.slice(1),[7376,7317],[7345,7326],[7326,7284],[7270,7309],[7260,7318.6],[7229,7331.6],[7222.6,7331],[7218.7,7307.6],[7216,7298],[7211.4,7287]]
const OPEN=[[[7332.6,7222],[7338,7222],[7338.6,7225],[7333,7227.6]],[[7352,7247],[7356,7246.6],[7359.2,7253.6],[7355,7255]]]

// ---------------------------------------------------------------- what stands on it: planters of brick with trees, a booth, a gate and a railing at the kerb, and rows of parked cars
const TREES=[[7304,7243.4,-1,7.5,7.6],[7313.4,7241,-1,5,4.6],[7322.6,7236.6,-1,6.5,6],[7340.8,7229.6,-1,7,6],[7347.2,7242.4,-1,6.4,4.8],[7304.8,7255.2,-1,6,6.2],[7334,7264.6,-1,5,3.8],
 [7217.6,7299.4,-1,6,4.6],[7219,7303.9,-1,6.4,5],[7220,7308,-1,6.2,4.8],[7216.4,7295.4,-1,5.6,4.2]]
const planter=(x,z,a,b,r=.4,n=3)=>put(x,z,max(a,b)+.6,()=>{let g=min(H.ground(x-1,z-1),H.ground(x+1,z+1)),ring=(k,m=16)=>Array.from({length:m},(_,i)=>{let t=i*2*PI/m,u=a*k*cos(t),v=b*k*sin(t);return [x+u*cos(r)-v*sin(r),z+u*sin(r)+v*cos(r)]})
 let o=ring(1),i=ring(1-.24/min(a,b)),h=g+.95;pairs(o).forEach(([p,q])=>wall('trim',p,q,g-.4,h,tone(0xb0704e),20));pairs(i).forEach(([p,q])=>wall('trim',q,p,h-.25,h,tone(0x9a6244),20));pairs(o).forEach(([p,q],k)=>lying('trim',[p,q,i[(k+1)%16],i[k]],h,1,tone(0xa56847),20));lying('trim',i,h-.2,1,tone(0x5d4a36),8)
 for(let k=0;k<n;k++){let t=k*2.4,c=.55*(n>1);shape(shrub,new T.Color(LEAF[k%2]),x+cos(t)*a*c,H.Y+h+.1-gnd(x+cos(t)*a*c,z+sin(t)*b*c),z+sin(t)*b*c,1.3,.8+.4*chance(k+x),1.2,0,k)}
 let d=[cos(r)*(a-b),sin(r)*(a-b)];a>b?solid([x-d[0],z-d[1]],[x+d[0],z+d[1]],b):solid([x,z],[x,z],a)})
for(let [x,z,a,b,r,n] of [[7304,7243.4,3,2.3,-.4,3],[7284.2,7252.8,2.2,1.6,-.4,5],[7293.4,7249,1.9,1.4,-.4,5],[7313.4,7241,2,1.5,-.4,3],[7322.6,7236.6,2.4,1.8,-.4,3],[7331.6,7231.4,2.2,1.6,-.4,5],[7340.8,7229.6,2.6,2.3,-.4,3],[7347.2,7242.4,2.2,1.6,1.15,3],[7304.8,7255.2,1.9,1.6,-.4,3],[7324,7268.8,1.9,1.2,1.15,4],[7334,7264.6,1.8,1.3,1.15,3],[7344.2,7260.6,1.7,1.2,1.15,4],[7352.4,7257,2,1.8,0,6]])planter(x,z,a,b,r,n)
// the booth where people pay, and the barriers on both sides of it
put(7336.4,7239.4,5,(x,z)=>{let u=[.915,-.403],v=[.403,.915],P=(a,b)=>[x+u[0]*a+v[0]*b,z+u[1]*a+v[1]*b],p=[P(-1.1,-.9),P(1.1,-.9),P(1.1,.9),P(-1.1,.9)],l=-.3;walls(p,l,2.7,WHITE);lying('shell',p,2.7,1,tone(0xdddcd8));pairs(p).forEach(([a,b])=>{let f=front(a,b);f.window(.4,f.l-.4,1.05,2.1,tone(0x55585b),[2,1],{rim:.08});f.slab(-.03,f.l+.03,2.55,.22,.08,tone(0xe2e1dc),13)});solid(P(-.4,0),P(.4,0),.85)
 for(let [a,b] of [[-1.7,-5],[1.7,4.2]]){let q=P(a,0),r=P(b,0),y=H.ground(...q);box('trim',...q,y-.1,1.15,.32,.32,tone(0x3a3d40),13);solid(q,q,.2);beam('trim',q,r,y+.95,.09,.09,tone(0xf0efe9),13);for(let k of [.3,.6,.9])beam('trim',at(q,r,k-.08),at(q,r,k+.02),y+.94,.11,.11,tone(0xc4302f),13)}})
// the gate of the square on Warwick Street, and the railing of steel hoops beside it
put(7317.2,7235.4,3,(x,z)=>{let u=[.915,-.403],f=front([x-u[0]*1.5,z-u[1]*1.5],[x+u[0]*1.5,z+u[1]*1.5]),y=foot(f,1.5,0)-.3;for(let [a,b] of [[0,.45],[2.55,3]])f.slab(a,b,y,3.2,.2,tone(0xc4bfb2),8,-.2),solid(f.P((a+b)/2),f.P((a+b)/2),.25);f.slab(-.1,3.1,y+2.75,.75,.26,tone(0xc4bfb2),8,-.26);let g=front(f.P(3),f.P(0));for(let h of [f,g]){h.words('WARWICK SQUARE',1.5,y+3.13,2.7,.3,0x3a3d40,.29);for(let k=0;k<7;k++)h.slab(.5,2.5,y+2.05+k*.1,.05,.1,tone(0x8f8b80),13)}})
{let P=[7312,7236.4],Q=[7315.6,7234.6];put((P[0]+Q[0])/2,(P[1]+Q[1])/2,2.6,()=>{let n=4;for(let k=0;k<n;k++){let a=at(P,Q,(k+.08)/n),b=at(P,Q,(k+.92)/n),g=min(H.ground(...a),H.ground(...b));for(let q of [a,b])box('trim',...q,g-.1,1,.05,.05,tone(0xb4b8ba),13);for(let y of [.5,.87])beam('trim',a,b,g+y,.05,.05,tone(0xb4b8ba),13)}solid(P,Q,.08)})}
const UP=.4,ACROSS=-1.17,CARS=[]
for(let [x,z] of [[7311.5,7254],[7314,7253],[7316.6,7252],[7319.2,7250.9],[7321.8,7249.8],[7324.4,7248.7],[7327,7247.6],[7329.7,7246.6],[7332.3,7245.6],[7313.5,7259],[7316.1,7257.9],[7318.7,7256.8],[7321.4,7255.8],[7326.6,7253.6],[7329.3,7252.6],[7331.9,7251.5],[7291,7263.2],[7293.6,7262.1],[7296.2,7261],[7298.8,7259.9],[7293,7268.6],[7298.4,7266.4],[7301,7265.3],[7287.6,7250.6],[7290,7249.9],[7297.2,7246.6],[7308.6,7242.4],[7327.2,7234.2],[7296.6,7276.4],[7299.2,7275.3],[7304.4,7273.2],[7307,7272.2],[7320.9,7269],[7327.2,7266.4],[7329.8,7265.4],[7337.4,7262.4],[7340,7261.4]])CARS.push([x,z,UP+(chance(x*3+z)>.5?PI:0)+(chance(x+z)-.5)*.06])
for(let z of [7236.4,7239.1,7244.6])CARS.push([7341.4+(z-7236)*.43,z,ACROSS])
const MARKS=[],stroke=(p,q,w=.1,c=0)=>MARKS.push([(p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(q[0]-p[0],q[1]-p[1]),hypot(q[0]-p[0],q[1]-p[1]),w,c,1])
for(let [x,z,n] of [[7310.2,7254.6,10],[7312.2,7259.6,9],[7289.7,7263.8,6],[7291.7,7269.2,5]])for(let k=0;k<n;k++){let a=[x+k*2.61,z-k*1.06];stroke([a[0]-.9,a[1]-2.1],[a[0]+.9,a[1]+2.1])}
for(let k=0;k<7;k++){let c=at([7302.9,7230.9],[7306.2,7238.5],(k+.5)/7);stroke([c[0]-1.37,c[1]+.6],[c[0]+1.37,c[1]-.6],.5)} // the crossing by the mall

// ---------------------------------------------------------------- the steps up to Citadel's lobby
let climb;const steps=()=>climb??=CITY.stairs([[7214.2,7291.7,gnd(7214.2,7291.7)],[7216.8,7290.6,28.45],[7222.8,7288.2,28.45]],11,{look:[0xd6d5d0,0xb4b3ae,0xc9c8c3,8],kerb:.02,tread:.42,path:0xd6d5d0})

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
const GONE=[[7240,7300],[7270,7280],[7350,7295]] // the map's own houses here
CITY.local=CITY.local||[]
CITY.local.push((area,i,j,data)=>{
 if(area!=='claremont'||i!==14||j!==14||data.warwickStreet)return
 data.warwickStreet=true
 let laid=r=>inside(r[0],r[1],HERE)
 relay(data,[7208,7218,7386,7336],LAID)
 data.curbs=data.curbs.flatMap(c=>c.some(q=>q[0]>7300&&q[0]<7364&&q[1]>7215&&q[1]<7266)?outside(c,(x,z)=>OPEN.some(p=>inside(x,z,p))):[c])
 for(let k of ['walls','trees','things','cars'])if(data[k])data[k]=data[k].filter(r=>!laid(r))
 data.cars=data.cars.filter(r=>!(r[0]>7212&&r[0]<7317&&r[1]>7224&&r[1]<7272)) // nobody may stop on Warwick Street
 for(let k=data.B.length;k--;){let b=data.B[k];if(!b.draw&&b[5]!=='roof'&&GONE.some(q=>inside(...q,b[2])))data.B.splice(k,1)}
 for(let h of HOUSES){let q=[h.storeys,round(size(h.plan)),h.plan,'',999,'commercial'];q.front={high:h.high};q.draw=h.draw;q.pipes=h.pipes||false;data.B.push(q)}
 for(let [k,list] of [['trees',TREES],['marks',MARKS],['cars',CARS],['local',[...PIECES,...steps().local]]])(data[k]??=[]).push(...list)})
}
