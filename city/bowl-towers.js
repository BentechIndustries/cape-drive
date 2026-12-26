'use strict'
// Tall buildings of the City Bowl modelled by hand: the Pepperclub Hotel on Loop Street, and the two apartment blocks at the
// start of Kloof Street, one of them with McDonald's on the ground floor and the wall that carries the flag mural.
// Outlines come from the map; roofs, storeys and proportions follow satellite pictures and photographs, which are not in the game.
// Heights are estimates from the storeys. Loaded after city/landmarks.js, applied when the square of a building arrives.
{
const {grid,at3,ahead,aside,face,glazed,box_,opening,flat,around,strip,ledge,bar,words,level}=CITY.mason
// the wall of the grid f that faces 'f' front (-b), 'k' back (+b), 'r' (+a) or 'l' (-a), at c, from m0 to m1 along it
function side(f,d,c,m0,m1){
 let m=(m0+m1)/2,along='fk'.includes(d),[x,z]=along?f.at(m,c):f.at(c,m),s='fl'.includes(d)?-1:1
 return {f,d,c,m0,m1,x,z,l:m1-m0,nx:s*(along?-f.uz:f.ux),nz:s*(along?f.ux:f.uz)}}
// a piece against a wall: t along it, `out` its middle in front of the wall
function on(kind,w,t,out,y,l,h,deep,colour,type){
 let along='fk'.includes(w.d),s='fl'.includes(w.d)?-1:1,c=w.c+s*out
 along?box_(kind,w.f,t,c,y,l,h,deep,colour,type):box_(kind,w.f,c,t,y,deep,h,l,colour,type)}
const pipe=(w,t,y0,y1,colour,Y)=>{if(!holds)return;let along='fk'.includes(w.d),[x,z]=along?w.f.at(t,w.c):w.f.at(w.c,t);addHold({pipe:true,x,z,nx:w.nx,nz:w.nz,y0:Y+y0,y1:Y+y1,off:.2,col:C3(colour)})}
const rect=(f,a0,a1,b0,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>f.at(...q))
// water with a rim round it
function pool(f,a0,a1,b0,b1,y,rim,colour,edge){
 flat(rect(f,a0,a1,b0,b1),y+rim-.12,colour,8);let a=(a0+a1)/2,b=(b0+b1)/2
 for(let [u,v,w,d] of [[a,b0-.25,a1-a0+1,.5],[a,b1+.25,a1-a0+1,.5],[a0-.25,b,.5,b1-b0],[a1+.25,b,.5,b1-b0]])box_('shell',f,u,v,y,w,rim,d,edge)}
const lounger=(f,a,b,y)=>{box_('trim',f,a,b,y+.22,.7,.12,1.9,0xf0ece2);box_('trim',f,a,b+.75,y+.34,.7,.35,.3,0xf0ece2)}

// ================================================================ the Pepperclub Hotel: a runs along Loop Street and ends at 0 in
// Pepper Street, b goes from Loop Street towards Long Street
const HOTEL=grid(2832.5,963.8,.6743,-.7385)
const STONE=0xb8ad99,PALE=0xc6bdab,MARBLE=0x9c8574,DARK=0x33383a,PAVING=0xd8b79c,STEEL=0x7d8482
// the storeys of the street fronts: foot, height, and how the windows sit in them
const TALL=6.9,ROWS=11.2,HIGH=3.2,LOGGIA=20.8,T1=31.5,T2=37.5,T3=43.5,T4=47,DECK=56,PLANT=59.4
// The ground floor in Pepper Street: a cafe at the corner, then five wide bays of curtained windows set back between
// piers of brown stone. The floor inside is level, so the plain wall below the windows grows as the street falls away.
function pepperFoot(f,end,Y){
 const w=side(f,'r',0,0,end),SILL=.55,HEAD=3.7,BROWN=0x4a3a30,WALL=0xd3c9b5,PIERS=[.5,6.8,13.8,20.8,27.8,34.8,end-.5]
 let foot=t=>gnd(...f.at(.6,t))-Y,mid=(w.m0+w.m1)/2
 on('shell',w,mid,-.25,-7,w.l,7+SILL,.5,WALL);on('shell',w,mid,-.08,HEAD,w.l,1.3,.92,MARBLE);on('trim',w,mid,.39,HEAD+.63,w.l,.03,.02,0x7d6151)
 for(let t of PIERS){on('shell',w,t,-.06,-7,1,HEAD+7,.92,MARBLE);for(let y=foot(t)+1.1;y<HEAD-.3;y+=1.1)on('trim',w,t,.405,y,1.01,.025,.02,0x7d6151)}
 // the cafe: a green wall under a long counter, open above it
 {let g=side(f,'r',-.5,1,6.3);strip('shell',g.x,g.z,g.l,g.nx,g.nz,SILL,HEAD,0x2b2521,8)
  on('trim',w,3.65,.1,foot(6)-.4,5.3,1.02-foot(6)+.4,.3,0x4d6343);on('trim',w,3.65,.08,1.02,5.3,.08,.5,0xb98d5c)
  for(let i=0;i<5;i++){on('trim',w,1.6+i*1.05,-.3,2.55,.24,.22,.24,0xf2d9a0)}
  on('trim',w,3.65,-.44,1.35,4.9,.9,.08,0x5b4433);for(let t of [2.3,4.95])on('trim',w,t,.02,1.1,.09,HEAD-1.1,.09,BROWN)
  let look=grid(...f.at(.42,.5),-f.uz,f.ux);box_('trim',look,0,-.03,1.95,.94,.5,.05,0x17191a);words("RUBY'S",grid(...f.at(.49,.5),-f.uz,f.ux),0,2.2,.8,.24,'#f0ece2')}
 for(let k=1;k<6;k++){let a=PIERS[k]+.5,b=PIERS[k+1]-.5,l=b-a,g=side(f,'r',-.42,a,b),n=6
  strip('shell',g.x,g.z,g.l,g.nx,g.nz,SILL,HEAD,BROWN,3,[l/n,.97,.06,3.06],k*.17,99)
  for(let i=0;i<=n;i++)on('trim',w,a+.05+i*(l-.1)/n,-.36,SILL,i%3?.09:.16,HEAD-SILL,.14,BROWN);on('trim',w,(a+b)/2,-.36,HEAD-.22,l,.22,.14,BROWN)
  on('trim',w,(a+b)/2,.02,SILL-.12,l,.14,.34,0xaaa594) // the ledge, and a railing of thin bars on it
  for(let y of [.12,.3,.48,.66])on('trim',w,(a+b)/2,.08,SILL+y,l,.03,.03,0x5b4a40);on('trim',w,(a+b)/2,.08,SILL+.86,l,.06,.07,0x6d5b4f)
  for(let i=0;i<=4;i++)on('trim',w,a+.04+i*(l-.08)/4,.08,SILL,.05,.88,.05,0x5b4a40)}
 // in the wall below: a meter box and vents, glass doors, the way into the garage with its kiosk, a louvred door
 let y=foot(8.4);on('trim',w,8.4,.24,y-.2,.95,1.35,.44,0x7c8486);on('trim',w,18.9,.02,foot(18.9)+.45,.6,.35,.05,0x8b8779)
 y=foot(26.2);on('trim',w,26.2,.02,y-.1,2,2.3,.08,BROWN);for(let s of [-.47,.47])on('trim',w,26.2+s,.05,y,.84,2.08,.08,0x5f8a80);on('trim',w,25.1,.03,y+2.25,.34,.2,.05,0x2f9a56)
 y=foot(31.4);on('trim',w,31.3,.02,y-.6,6,3.3,.06,0x2a2725);on('trim',w,31.3,.12,y+2.7,6,.22,.3,0xe8e2d2);on('trim',w,31.3,.29,y+2.76,3,.1,.04,0xd9a520)
 for(let i=0;i<13;i++)on('trim',w,32.5,.08,y-.45+i*.24,3.5,.13,.08,0x7c7063);on('trim',w,29.6,.14,y-.6,1.9,1.5,.24,0x8a7868);on('trim',w,29.6,.1,y+.9,1.9,1.4,.14,0x5d5563);for(let s of [-1,0,1])on('trim',w,29.6+s*.92,.16,y+.9,.07,1.5,.12,BROWN)
 y=foot(39.4);on('trim',w,39.5,.02,y-.2,1.9,2.6,.08,BROWN);for(let i=0;i<9;i++)on('trim',w,39.5,.07,y+.05+i*.26,1.7,.12,.06,0x65503f)
 on('trim',w,36.9,.02,y+.45,2.3,1.6,.05,0x35352f);for(let i=0;i<10;i++)on('trim',w,35.95+i*.21,.06,y+.45,.08,1.6,.06,0x8d8a7d)}
function pepperclub(){
 let f=HOTEL,Y=gnd(...f.at(-8,-1));level(Y)
 const END=-50.7,LOW=-37.8,FAR=41.8 // the south-west end, where the front steps down, and the end in Pepper Street
 // --- the fronts up to the first terrace
 let front=(w,n,top,rows)=>{let bw=w.l/n,shops=w.d==='f' // Pepper Street has a ground floor of its own, see pepperFoot()
  if(shops)strip('shell',w.x,w.z,w.l,w.nx,w.nz,-6,4.7,DARK,3,[bw,.8,.4,8],.4,99)
  strip('shell',w.x,w.z,w.l,w.nx,w.nz,4.7,TALL,STONE,8);for(let k=0;k<n;k++){let t=w.m0+(k+.5)*bw;on('trim',w,t,.02,5.1,bw*.78,1.35,.1,0x2b2c2b,17)}
  strip('shell',w.x,w.z,w.l,w.nx,w.nz,TALL,ROWS,STONE,3,[bw,.8,.45,4],.4,4.3)
  strip('shell',w.x,w.z,w.l,w.nx,w.nz,ROWS,LOGGIA,STONE,3,[bw,.8,.55,2.75],.4,HIGH)
  // piers from the pavement to the terrace, sills between them, brown stone below
  for(let k=0;k<=n;k++){let t=w.m0+k*bw,e=k===0?.32:k===n?-.32:0;on('shell',w,t+e,.1,4.7,.66,top-4.7,.36,STONE);if(shops)on('trim',w,t+e,.12,-6,.9,10.7,.5,MARBLE)}
  if(shops)on('trim',w,(w.m0+w.m1)/2,.08,4.2,w.l,.9,.5,MARBLE)
  for(let y of [TALL-.35,ROWS-.3,ROWS+HIGH-.3,ROWS+2*HIGH-.3,LOGGIA-.3])on('trim',w,(w.m0+w.m1)/2,.08,y,w.l,.42,.26,STONE)
  // the open loggias of the upper storeys
  let back=side(f,w.d,w.c+('fl'.includes(w.d)?1:-1)*1.7,w.m0,w.m1);strip('shell',back.x,back.z,back.l,back.nx,back.nz,LOGGIA,top-1.1,0x9c9484,3,[bw,.8,.12,2.45],.6,HIGH)
  for(let i=0;i<=rows;i++){let y=LOGGIA+i*HIGH;on('shell',w,(w.m0+w.m1)/2,-.85,y-.15,w.l,i===rows?.3:.3,1.7,STONE);if(i<rows)on('trim',w,(w.m0+w.m1)/2,-.06,y+.85,w.l,.07,.07,STEEL)}
  for(let k=1;k<n;k++)on('trim',w,w.m0+k*bw,-.85,LOGGIA,.22,rows*HIGH,1.6,0xada28e)
  on('shell',w,(w.m0+w.m1)/2,-.12,top-1.1,w.l,1.1,.36,STONE)}
 let step=LOGGIA+2*HIGH+1.1
 front(side(f,'f',0,LOW,0),9,T1,3);front(side(f,'f',0,END,LOW),3,step,2);front(side(f,'r',0,0,FAR),13,T1,3);pepperFoot(f,FAR,Y)
 // --- the walls that nobody looks at from the street
 let bare=(d,c,m0,m1,y0,y1,colour=STONE,win)=>{let w=side(f,d,c,m0,m1);strip('shell',w.x,w.z,w.l,w.nx,w.nz,y0,y1,colour,win?3:8,win,.4,win?HIGH:y1-y0);return w}
 bare('l',END,0,14.4,-7,step-1.1);bare('l',LOW,0,3.4,step-.2,T1)
 bare('k',14.4,END,-36.5,-7,T3);bare('l',-36.5,14.4,21.5,-7,DECK,PALE,[2.4,.5,.9,2.4])
 bare('k',21.5,-36.5,-24.4,-7,DECK,PALE,[3,.55,.5,2.6]);bare('k',FAR,-14,0,-7,T1-1.1)
 let court=bare('l',-24.4,21.5,FAR,-7,DECK,PALE,[4.05,.78,.1,2.6]),stern=bare('k',FAR,-24.4,-14,-7,DECK,PALE,[5.2,.3,.6,2.6])
 // the balconies over the courtyard
 for(let y=24.4;y<DECK-3;y+=HIGH){on('shell',court,31.6,.75,y,19,.22,1.5,PALE);on('trim',court,31.6,1.46,y+.22,19,.85,.06,0xb7c0bd)}
 for(let y=24.4;y<DECK-3;y+=HIGH){on('trim',stern,-22.4,.6,y,3.4,.2,1.2,PALE);on('trim',stern,-22.4,1.17,y+.2,3.4,.9,.06,STEEL)}
 // --- the terraces: each set of storeys steps back behind the one below
 let floor=(p,y)=>flat(p.map(q=>f.at(...q)),y,PAVING)
 floor([[LOW,0],[0,0],[0,FAR],[-3.4,FAR],[-3.4,3.4],[LOW,3.4]],T1-1.1);floor([[END,0],[LOW,0],[LOW,3.4],[END,3.4]],step-1.1)
 floor([[END,3.4],[-3.4,3.4],[-3.4,FAR],[-7,FAR],[-7,6.2],[END,6.2]],T2);floor([[END,6.2],[-7,6.2],[-7,FAR],[-10.5,FAR],[-10.5,9.4],[-36.5,9.4],[-36.5,14.4],[END,14.4]],T3)
 floor([[-36.5,9.4],[-10.5,9.4],[-10.5,FAR],[-14,FAR],[-14,12.5],[-36.5,12.5]],T4)
 let stage=(y0,y1,a,b,fh,end,gaps)=>{ // gaps: where along the two walls a drainpipe goes up between the balconies
  let two=[side(f,'f',b,end,-a),side(f,'r',-a,b,FAR)]
  for(let w of two){let n=Math.round(w.l/4.2);strip('shell',w.x,w.z,w.l,w.nx,w.nz,y0,y1,PALE,3,[w.l/n,.84,.3,2.45],.7,fh)
   for(let k=0;k<=n;k++)on('trim',w,w.m0+k*w.l/n,.08,y0,.3,y1-y0,.3,PALE)
   // a railing of glass on a low kerb round the terrace above
   on('shell',w,(w.m0+w.m1)/2,-.1,y1-.35,w.l,.65,.3,PALE);{let g=side(f,w.d,w.c+(w.d==='f'?.1:-.1),w.m0,w.m1);strip('rail',g.x,g.z,g.l,g.nx,g.nz,y1+.3,y1+1.05,0xa9bab8,17);on('trim',w,(w.m0+w.m1)/2,-.1,y1+1.05,w.l,.07,.08,STEEL)}
   // the balconies half way up, for a hand or a foot
   let q=gaps[w.d==='f'?0:1];for(let y=y0+fh;y<y1-1;y+=fh){for(let [m0,m1] of [[w.m0,q-.8],[q+.8,w.m1]]){on('shell',w,(m0+m1)/2,.6,y-.12,m1-m0,.2,1.2,PALE);on('trim',w,(m0+m1)/2,1.16,y+.9,m1-m0,.06,.06,STEEL)}for(let k=0;k<=n;k++)if(Math.abs(w.m0+k*w.l/n-q)>.8)on('trim',w,w.m0+k*w.l/n,.6,y+.08,.1,1.1,1.1,PALE)}}
  bare('l',end,b,end===END?14.4:12.5,y0,y1,PALE);bare('k',FAR,-14,-a,y0,y1,PALE)}
 stage(T1-1.1,T2,3.4,3.4,3.55,END,[-18.4,24.2]);stage(T2,T3,7,6.2,3,END,[-31,24.2]);stage(T3,T4,10.5,9.4,3.5,-36.5,[-23.4,24.8])
 bare('f',3.4,END,LOW,step-1.1,T1-1.1,PALE,[4.3,.84,.12,2.45]);bare('l',END,3.4,14.4,step-1.1,T1-1.1);bare('l',-36.5,12.5,14.4,T3,DECK)
 // walls between the private terraces, with planting here and there
 for(let k=0;k<5;k++){box_('trim',f,-7.5-k*8.4,k>3?1.8:1.7,k>3?step-1.1:T1-1.1,.22,1.7,3.3,PALE);box_('trim',f,-1.7,8+k*8.4,T1-1.1,3.3,1.7,.22,PALE);box_('trim',f,-12-k*8.4,4.8,T2,.2,1.7,2.7,PALE);box_('trim',f,-5.2,12+k*7.2,T2,3.4,1.7,.2,PALE)}
 for(let [a,b,y,w,d] of [[-6.2,16,T2,1,3],[-6.2,30,T2,1,3],[-15,5.6,T2,3,.9],[-37,5.6,T2,3,.9],[-9.7,31,T3,1,4]]){box_('trim',f,a,b,y,w,.5,d,0x6f6a60);box_('trim',f,a,b,y+.5,w*.86,.55,d*.9,0x4f6b3a)}
 // --- the tower over them: bands of glass, a deck with the pool, the plant room full of machines
 for(let [d,c,m0,m1] of [['f',12.5,-36.5,-14],['r',-14,12.5,FAR]]){let w=side(f,d,c,m0,m1);strip('shell',w.x,w.z,w.l,w.nx,w.nz,T4,DECK,PALE,3,[w.l/Math.round(w.l/3.8),.72,.35,2.4],.7,3);let q=d==='f'?-29:22;for(let y of [T4+3,T4+6])for(let [a,b] of [[m0,q-.5],[q+.5,m1]])on('trim',w,(a+b)/2,.2,y-.15,b-a,.25,.5,PALE)} // open where a drainpipe goes up
 floor([[-36.5,12.5],[-14,12.5],[-14,FAR],[-24.4,FAR],[-24.4,21.5],[-36.5,21.5]],DECK)
 for(let [d,c,m0,m1] of [['f',12.5,-36.5,-14],['r',-14,12.5,FAR],['k',FAR,-24.4,-14],['l',-24.4,21.5,FAR],['k',21.5,-36.5,-24.4],['l',-36.5,12.5,21.5]]){let w=side(f,d,c,m0,m1);on('shell',w,(m0+m1)/2,-.14,DECK,w.l,1,.28,PALE)}
 pool(f,-22.9,-19.2,20.6,27.4,DECK,.45,0x1f8f97,PAVING);for(let i=0;i<4;i++)lounger(f,-22.8,30+i*2.4,DECK)
 // a long row of plant along the deck, and the big machines over the front wing; their tops are open
 box_('shell',f,-15.6,32.7,DECK,2.6,2,17,0xb9b6ac);for(let i=0;i<7;i++)box_('trim',f,-15.6,25.5+i*2.4,DECK+2,1.7,.5,1.5,0x8d9294)
 for(let [a0,a1,b0,b1] of [[-23.6,-14.5,13,20]])for(let [d,c,m0,m1] of [['f',b0,a0,a1],['r',a1,b0,b1],['k',b1,a0,a1],['l',a0,b0,b1]]){let w=side(f,d,c,m0,m1);strip('shell',w.x,w.z,w.l,w.nx,w.nz,DECK,PLANT,PALE,8);on('shell',w,(m0+m1)/2,-.12,DECK,w.l,PLANT-DECK,.24,PALE)}
 for(let i=0;i<6;i++)box_('trim',f,-22-(i%3)*2.6,14.8+(i>>1)*1.8,DECK,1.9,1.5,1.2,i%2?0xe4e4e0:0xbfc3c3)
 for(let i=0;i<10;i++)box_('trim',f,-35.2+(i>>1)*2.2,i%2?19.8:14.3,DECK,1.3,1.1,.9,0xe4e4e0)
 // the raised blue pool on the third terrace
 {let y=T3;box_('shell',f,-42.6,11,y,8.4,.75,5.2,0xcfc8bb);pool(f,-45.6,-41.4,9.5,12.4,y+.75,.35,0x35aede,0xe3ddd0);for(let i=0;i<5;i++)lounger(f,-47.4+i*1.9,7.5,y);box_('trim',f,-37.8,11,y,1.2,.38,2,0x8a5c3f)
  for(let [d,c,m0,m1] of [['l',END,6.2,14.4],['k',14.4,END,-36.5]]){let w=side(f,d,c,m0,m1);on('shell',w,(m0+m1)/2,-.14,y,w.l,1.05,.28,PALE)}}
 // --- the lower wings behind, with blue-grey roofs and one more pool
 let LOWER=21,wing=(a0,a1,b0,b1,top)=>{for(let w of [side(f,'f',b0,a0,a1),side(f,'r',a1,b0,b1),side(f,'k',b1,a0,a1),side(f,'l',a0,b0,b1)]){strip('shell',w.x,w.z,w.l,w.nx,w.nz,-7,top,0xc3c2bc,3,[w.l/Math.max(1,Math.round(w.l/3.4)),.62,.7,2.5],.2,3.4);on('shell',w,(w.m0+w.m1)/2,-.14,top-.05,w.l,.8,.28,0xc9c8c2)}}
 wing(-66.3,-24.5,31.6,46.1,LOWER)
 flat(rect(f,-66.3,-42,31.6,46.1),LOWER,0x8fa2ab,21);flat(rect(f,-42,-24.5,31.6,46.1),LOWER,PAVING);
 pool(f,-38,-28.5,33.6,36.8,LOWER,.4,0x1f8f97,PAVING);for(let i=0;i<5;i++)lounger(f,-37+i*2,39.6,LOWER)
 // --- at the street: the canopy over the drive, striped awnings at the corner, the name
 box_('shell',f,-16,-1.6,4.3,17,.95,3.4,STONE);box_('trim',f,-16,-3.2,4.15,17.3,.2,.4,MARBLE)
 for(let a of [-23.6,-8.4]){box_('shell',f,a,-2.7,-1,.9,5.4,.9,MARBLE,20);let [x,z]=f.at(a,-2.7);furniture.push([x,z,x,z,.55,false])}
 words('PEPPERCLUB',f,-16,4.8,7,.75,'#3b2f28');{let o=grid(...f.at(-16,-3.18),f.ux,f.uz);words('PEPPERCLUB',o,0,4.8,7,.75,'#3b2f28')}
 let awning=(w,m0,m1)=>{let n=Math.round((m1-m0)/.62),along=w.d==='f',P=(t,out,y)=>along?at3(f,t,-out,y):at3(f,out,t,y);for(let k=0;k<n;k++){let a=m0+k*(m1-m0)/n,b=m0+(k+1)*(m1-m0)/n;face('trim',[P(a,.3,4.1),P(b,.3,4.1),P(b,2.1,2.95),P(a,2.1,2.95)],[0,1,0],k%2?0x2f3130:0xf2efe6);face('trim',[P(a,.3,4.08),P(b,.3,4.08),P(b,2.1,2.93),P(a,2.1,2.93)],[0,-1,0],k%2?0x2f3130:0xf2efe6);for(let q of [1,-1])face('trim',[P(a,2.09+q*.01,2.95),P(b,2.09+q*.01,2.95),P(b,2.09+q*.01,2.7),P(a,2.09+q*.01,2.7)],along?ahead(f,-q):aside(f,q),k%2?0x2f3130:0xf2efe6)}}
 awning(side(f,'f',0,-6.8,-.4),-6.8,-.4);awning(side(f,'r',0,.6,6.6),.6,6.6)
 // --- the way up: a drainpipe from the pavement to the first terrace, and one from every terrace to the next
 let up=(d,c,t,y0,y1)=>pipe(side(f,d,c,t-1,t+1),t,y0,y1,0xa9a498,Y)
 up('r',.4,FAR-.32,-5,T1);up('f',-.4,-27.0,-1,T1);up('r',-3.18,24.2,T1-1.1,T2+.3);up('f',3.18,-18.4,T1-1.1,T2+.3);up('r',-6.8,24.2,T2,T3+.3);up('f',6,-31,T2,T3+.3);up('r',-10.3,24.8,T3,T4+.3);up('f',9.2,-23.4,T3,T4+.3);up('r',-13.78,22,T4,DECK+1);up('f',12.28,-29,T4,DECK+1)}
// two date palms and small trees along Loop Street, and trees in Pepper Street
const TREES=[[-13.5,-6.6,1,9],[-20.5,-6.6,1,9.5],[-2,-5,-1,6,5.5],[-30,-4.6,-1,6,4.6],[-37.5,-4.6,-1,7,6],[-45,-4.6,-1,6.5,5.5],[4.6,2,-1,6.5,6],[4.6,9,-1,5.6,4.8],[4.6,28.6,-1,5,4.4],[4.6,37.5,-1,6,5.5]]

// ================================================================ the blocks at the start of Kloof Street
const SALMON=0xd99a7c,GREY=0xc9c4ba,WHITE=0xf1f0ec,TILES=0x35363a,FLOOR=2.95,FOOT=4.2
// one storey of a flat's balcony: a dark opening with a window behind, a coloured panel in front and a box of flowers on it
function balcony(kind,X,Z,y,w,nx,nz,panel,flowers){
 let f=grid(X,Z,-nz,nx);face('shell',[at3(f,-w/2,-.03,y+.1),at3(f,w/2,-.03,y+.1),at3(f,w/2,-.03,y+2.55),at3(f,-w/2,-.03,y+2.55)],[nx,0,nz],0x4b4f50,19,[4,1,.03,.3])
 box_('shell',f,0,-.42,y-.08,w+.1,.16,.86,0xe7e4dc);box_('shell',f,0,-.82,y+.08,w+.1,.82,.1,panel);if(flowers){box_('trim',f,0,-.95,y+.62,w*.8,.2,.24,0x8a6b52);box_('trim',f,0,-.95,y+.82,w*.76,.22,.3,0x6b8f4a)}}
// a block of flats: `plan` gives for every side [from, to, what], so that the walls nobody describes stay plain
function flats(p,{ground,top,wall,roof=0xa5a7a6,sides}){
 around(p,(x,z,l,nx,nz,A,B)=>{let s=sides.find(q=>Math.hypot(q.a[0]-A[0],q.a[1]-A[1])<.5&&Math.hypot(q.b[0]-B[0],q.b[1]-B[1])<.5||Math.hypot(q.a[0]-B[0],q.a[1]-B[1])<.5&&Math.hypot(q.b[0]-A[0],q.b[1]-A[1])<.5)
  strip('shell',x,z,l,nx,nz,-7,top,s?.wall||wall,8);ledge(x,z,l,nx,nz,top-.12,.22,.12,0xe2dfd6);let f=grid(x,z,-nz,nx);box_('shell',f,0,.14,top-1,l,1.02,.26,s?.wall||wall);s?.draw({x,z,l,nx,nz,f})})
 flat(p,top-1,roof);let c=p.reduce(([x,z],q)=>[x+q[0]/p.length,z+q[1]/p.length],[0,0]);return c}
// the panes of a column of ordinary windows
function panes(e,t,w,h,sill,n,y0=FOOT){for(let i=0;i<n;i++){let f=e.f,y=y0+i*FLOOR+sill;face('shell',[at3(f,t-w/2,-.03,y),at3(f,t+w/2,-.03,y),at3(f,t+w/2,-.03,y+h),at3(f,t-w/2,-.03,y+h)],[e.nx,0,e.nz],0x5c6669,19,[2,1,.05,.3]);box_('trim',f,t,-.1,y-.1,w+.2,.1,.24,0xe7e4dc)
 if(holds)addHold({pipe:false,x:e.x+t*-e.nz,z:e.z+t*e.nx,nx:e.nx,nz:e.nz,w,y0:base+y-.5,y1:base+y+1,base:base+y,fh:99,u0:0,full:w,type:3,seed:0,bay:w,frac:1,sill:0,col:C3(0xe7e4dc)})}}
let base=0 // the pavement at the block that is being drawn
const downpipe=(e,t,y1,colour)=>holds&&addHold({pipe:true,x:e.x-t*e.nz,z:e.z+t*e.nx,nx:e.nx,nz:e.nz,y0:base-1,y1:base+y1,off:.2,col:C3(colour)})
// shops: dark tiles, big panes between them, red lintels
function shops(e,t0,t1,n,lintel,back=TILES){
 let f=e.f,w=(t1-t0)/n;face('shell',[at3(f,t0,-.05,-3),at3(f,t1,-.05,-3),at3(f,t1,-.05,FOOT-.3),at3(f,t0,-.05,FOOT-.3)],[e.nx,0,e.nz],back,20)
 for(let i=0;i<n;i++){let t=t0+(i+.5)*w;glazed('shell',[at3(f,t-w*.42,-.09,.15),at3(f,t+w*.42,-.09,.15),at3(f,t+w*.42,-.09,2.75),at3(f,t-w*.42,-.09,2.75)],[e.nx,0,e.nz],3,1,0x4a5255);box_('trim',f,t,-.14,2.75,w*.86,.3,.16,lintel)}}
function kloofCorner(p){
 let Y=gnd(2634,1266);level(base=Y)
 let [k0,k1]=[[2631.5,1261.9],[2613.3,1282.8]],m0=[2632.2,1262],m1=[2643.1,1271.3],n0=[2641,1273.8],n1=[2650.5,1282],o1=[2652,1296.6],top=FOOT+7*FLOOR+1.05
 // where t is counted along a wall: the frame of a wall runs to the left of somebody who looks at it from the street
 flats(p,{top,wall:GREY,sides:[
  {a:k0,b:k1,wall:GREY,draw(e){ // Kloof Street: windows and balconies in turn, from the corner uphill
    let way=Math.sign((k0[0]-e.x)*e.f.ux+(k0[1]-e.z)*e.f.uz),at=e.l/2
    for(let [kind,w] of [['w',3.6],['b',3],['w',3.2],['b',3],['w',3],['b',3],['w',3],['b',3],['w',2.9]]){let t=way*(at-w/2);at-=w
     if(kind==='w')panes(e,t,1.7,1.45,.95,7);else for(let i=0;i<7;i++)balcony('b',...e.f.at(t,0),FOOT+i*FLOOR,w-.35,e.nx,e.nz,SALMON,(i*3+Math.round(at))%2)}
    shops(e,way>0?-e.l/2+5.5:-e.l/2+.1,way>0?e.l/2-.1:e.l/2-5.5,6,0xa92b22);let u=way*(-e.l/2+2.9);shops(e,u-2.6,u+2.6,2,0xd98aa8,0xe3a3bb)
    canopy(e,way>0?-e.l/2+6:-e.l/2-1.6,way>0?e.l/2+1.6:e.l/2-6);let s=way*(e.l/2-7);shopSign(...e.f.at(s,-2.78).toSpliced(1,0,Y+3.76),5.2,.74,e.nx,e.nz,signOf("McDonald's"))
    downpipe(e,way*(-e.l/2+.35),top,0xb5b1a8)}},
  {a:m0,b:m1,wall:WHITE,draw(e){ // the wall that carries the flag: three columns of small windows, no signs over the shop
    let holes=[];for(let u of [.22,.47,.78]){let right=(u-.5)*e.l;panes(e,-right,1.2,1.3,.95,7);for(let i=0;i<7;i++)holes.push([right,FOOT+i*FLOOR+.95,1.2,1.3])}
    shops(e,-e.l/2+.1,e.l/2-.1,4,0xa92b22);canopy(e,-e.l/2-1.2,e.l/2+.4);CITY.murals?.flag?.({x:e.x,z:e.z,nx:e.nx,nz:e.nz,w:e.l,y0:FOOT+.6,y1:top-.2,holes})
    shopSign(...e.f.at(0,-2.78).toSpliced(1,0,Y+3.76),5.2,.74,e.nx,e.nz,signOf("McDonald's"))}},
  {a:n0,b:n1,wall:WHITE,draw(e){for(let t of [-3.1,3.1])for(let i=0;i<7;i++){balcony('b',...e.f.at(t,0),FOOT+i*FLOOR,5.2,e.nx,e.nz,SALMON,i%2);for(let s of [-1,1])box_('trim',e.f,t+s*2.65,-.45,FOOT+i*FLOOR,.14,2.7,.9,0xf6f4ee)}shops(e,-e.l/2+.1,e.l/2-.1,4,0xa92b22);canopy(e,-e.l/2,e.l/2)}},
  {a:n1,b:o1,wall:WHITE,draw(e){panes(e,-5.9,1.5,1.4,.95,7);panes(e,-3.2,.7,1.1,1.2,7);for(let i=0;i<7;i++)balcony('b',...e.f.at(0,0),FOOT+i*FLOOR,3.2,e.nx,e.nz,SALMON,false);panes(e,3,1.5,1.4,.95,7);panes(e,5.7,1.5,1.4,.95,7)
    shops(e,-e.l/2+.1,e.l/2-.1,4,0xb32025,0xe6e2da);box_('trim',e.f,0,-.2,2.95,e.l*.86,1,.2,0xb32025);shopSign(...e.f.at(0,-.33).toSpliced(1,0,Y+3.45),5.4,.76,e.nx,e.nz,signOf('Gull Grocer'));downpipe(e,e.l/2-.35,top,0xe2dfd6)}}]})
 // lift and tank rooms
 let f=grid(2632,1262,.7547,.6561);box_('shell',f,1,13,top-1,6,3.4,5,GREY);box_('trim',f,1,13,top+2.4,6.4,.2,5.4,0xb7b4ab);for(let i=0;i<4;i++)box_('trim',f,9+i*1.6,15,top-1,1,1.2,1,0xd8d8d4)}
function canopy(e,t0,t1){let f=e.f,w=t1-t0;box_('shell',f,(t0+t1)/2,-1.35,3.3,w,.16,2.7,0xb9bdbf);box_('shell',f,(t0+t1)/2,-2.7,3.3,w,.92,.12,0xc9cdcf);box_('trim',f,(t0+t1)/2,-2.71,4.14,w+.1,.1,.2,0x8f9496)}
// its neighbour on Orange Street: white, nine storeys of wide balconies between fins
function orangeFlats(p){
 let Y=gnd(2650,1309);level(base=Y);let top=FOOT+8*FLOOR+1.05
 flats(p,{top,wall:0xdedcd6,sides:[{a:[2653.1,1297.4],b:[2642.8,1320.8],wall:0xe9e8e4,draw(e){let n=5,w=e.l/n
  for(let k=0;k<n;k++)for(let i=0;i<8;i++)balcony('b',...e.f.at((k+.5)*w-e.l/2,0),FOOT+i*FLOOR,w-.4,e.nx,e.nz,0xf4f3ef,false)
  for(let k=0;k<=n;k++)box_('shell',e.f,Math.min(e.l/2-.14,Math.max(-e.l/2+.14,k*w-e.l/2)),-.5,FOOT-.3,.26,8*FLOOR+.4,1,0xf4f3ef)
  shops(e,-e.l/2+.1,e.l/2-.1,6,0x5b6063);box_('shell',e.f,0,-1.1,3.35,e.l,.25,2.2,0xd9d8d3);bar(at3(e.f,-e.l/2,.1,top+.9),at3(e.f,e.l/2,.1,top+.9),.07,STEEL)}}]})}

// ================================================================
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl')return
 // a building nobody named, by its size and one corner; what city/bowl-fronts.js made of it gives way
 let mark=(least,x,z,floors,paint,draw)=>{let b=data.B.find(b=>!b[3]&&b[1]>=least&&b[2].some(q=>Math.hypot(q[0]-x,q[1]-z)<1));if(!b||b.draw)return;b[0]=floors;b.paint=paint;delete b.front;b.draw=()=>draw(b[2]);return b}
 mark(600,2613.3,1282.8,8,GREY,kloofCorner);mark(480,2642.8,1320.8,9,WHITE,orangeFlats)
 let hotel=mark(2000,2863.6,991.8,17,STONE,pepperclub);if(hotel)hotel[2]=hotel[2].filter(q=>HOTEL.back(...q)[1]>-1) // the map counts the canopy over the drive as house
 let mine=(x,z)=>Math.floor(x/500)===i&&Math.floor(z/500)===j,near=(x,z)=>{let [a,b]=HOTEL.back(x,z);return a>-52&&a<8&&b>-8&&b<44}
 if(data.trees)data.trees=data.trees.filter(([x,z])=>!near(x,z))
 for(let [a,b,...t] of TREES){let q=HOTEL.at(a,b);if(mine(...q))(data.trees??=[]).push([...q,...t])}
 // small trees on the paving in front of the block at Kloof Street
 for(let [x,z,h] of [[2658,1280,5],[2650,1265,5.6],[2654.5,1272,4.8]])if(mine(x,z))(data.trees??=[]).push([x,z,-1,h,h*.8])})
}
