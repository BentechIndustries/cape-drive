'use strict' // keeps the names of the functions below out of the game's own
// Steurhof and Diep River, the last two stations on the line to the south. The platforms are as wide as in the pictures from
// above, with their roofs on them and a palisade round each, open where people come in: at the stairs of the bridge and at the
// zebra in Steurhof, and at the forecourt in Diep River. Read off Street View of October 2026 by eye, which was only looked
// at. Heights are estimates and names are plain lettering. The tools are those of city/street-kit.js. Loaded before city/trains.js, which draws the platforms.
if(CITY.rails){
const {hypot,max,round}=Math,{looks,paint:{WHITE,NAVY}}=CITY.southMain,{house}=looks
// the middle of the line at each station, southwards: above zero is the west side, below it the east side
const steurhof=CITY.streetKit([[7757.2,12436],[7743.2,12660]]),river=CITY.streetKit([[7600,13180],[7560.7,13334.5],[7557.9,13345.5]]),{things:T_,even}=steurhof,R_=river.things
const STEEL={h:2,col:0x9aa0a4,piers:2.8},WIRE={h:2.1,col:0x8f9590,piers:3},SHEET=0xc3c8ca,POST=0x5c6467,FLOOR=1.34

// ---------------------------------------------------------------- the platforms, wider than on the map: [kit, a point on the old one, corners as [s,d]]
const WIDE=[
 [steurhof,[7745,12548],[[5.8,3.7],[84,3.7],[139,3.75],[219.4,4.05],[219.4,9.6],[5.8,9.6]]],
 [steurhof,[7756,12548],[[5.4,-4.1],[112.5,-3.7],[219.7,-3.9],[219.7,-10.4],[5.4,-10.4]]],
 [river,[7571,13267],[[11.9,5.4],[91.5,5.4],[170.8,5.9],[170.8,13.4],[84.9,13.4],[84.9,9],[56,9],[56,14.8],[11.9,14.8]]]]
const mid=p=>[0,1].map(i=>p.reduce((n,q)=>n+q[i],0)/p.length)
for(const [kit,at,corners] of WIDE){const k=CITY.rails.platforms.findIndex(p=>{const [x,z]=mid(p);return hypot(x-at[0],z-at[1])<3});if(k>=0)CITY.rails.platforms[k]=corners.map(q=>kit.spot(...q))}

// ---------------------------------------------------------------- roofs on the platforms: [kit, s from, s to, d from, d to], on two rows of posts
const ROOFS=[[steurhof,17,26.4,6,9.2],[steurhof,44.4,61.2,5.4,9.2],[steurhof,119.6,128,6,9.2],[steurhof,133.4,150,5.4,9.2],
 [steurhof,43.6,65.6,-5.8,-10],[steurhof,134.2,151,-5.8,-10],[river,119.8,135.4,8.4,12.6]]
const canopy=([kit,a,b,c,d])=>kit.things.roof(a,b,c,d,FLOOR+2.85,.22,SHEET,{posts:[Math.max(2,Math.round((b-a)/5)),2],post:POST,type:12,under:0x9da2a5,fall:.15})
// a bench of planks under each of them
const bench=([kit,a,b,c,d])=>even(a+3,b-3,Math.max(1,Math.round((b-a)/8))).map(s=>kit.things.box_(s-1,s+1,(c+d)/2-.22,(c+d)/2+.22,FLOOR+.3,FLOOR+.46,0x6f5338))
const board=(kit,text,s,d)=>kit.things.billboard(s-1.7,s+1.7,d,FLOOR+1.75,.75,NAVY,[[text,.5,.375,.42,2.9,WHITE]],{posts:2,post:POST})
// city/trains.js puts its own shelters and lamps down the middle of a platform; not where a roof or a building stands
const before=CITY.onPlatform;CITY.onPlatform=(x,z)=>before?.(x,z)||x>7500&&z>12400&&(ROOFS.some(([kit,a,b,c])=>{const [s,d]=kit.along(x,z);return s>a-7&&s<b+7&&d*c>0&&Math.abs(d)<20})||river.along(x,z)[0]>40&&river.along(x,z)[0]<104&&river.along(x,z)[1]>3)

// ---------------------------------------------------------------- Steurhof: a small ticket office at the stairs on either side
const OFFICE={...house,on:['Cannon Street'],look:'late',bare:true,kind:0,cover:0,cornice:.1,high:3,flat:true,top:.3,wall:0xe6e2d6,trim:0x2f5f9f,sides:true,more(k){k.all(2.55,.3,.05,0x2f5f9f);if(k.l>3.4)k.words('TICKETS',k.at(0),2.7,.26,1.7,WHITE,{out:.08})}}
// the white hut with a tiled roof on the west platform
const TILED={...house,look:'late',bare:true,kind:0,cover:0,cornice:.14,high:4.2,wall:0xe3e4e4,trim:0xf0f0ee,roof:0x8a5a45,sides:true,fresh:true,outline:[[208,5.9],[214,5.9],[214,9.3],[208,9.3]],more(k){k.all(-.05,2.3,.03,0x8b95a6);if(k.l>5)k.part(0,.03,FLOOR,2.1,1,.05,0x3f74b8)}}
// the blue rails of the subway to the other platform
const SUBWAY=[[84.6,-11.6,84.6,-13.2],[84.6,-11.6,93,-11.6],[84.6,-13.2,93,-13.2]].flatMap(([a,b,c,d])=>[.55,1.05].map(y=>T_.box_(Math.min(a,c)-.03,Math.max(a,c)+.03,Math.min(b,d)-.03,Math.max(b,d)+.03,y,y+.06,0x3f82d0)).concat([[a,b],[c,d]].map(([s,q])=>T_.post(s,q,1.12,0x3f82d0,.04))))
steurhof.build({areas:['plumstead'],
 gone:[[52.6,7.4],[54.6,-8.2],[21.6,8.9],[123.7,7.5],[141.7,7.4],[142.7,-8.7]],rows:[[224.4,-7.9,OFFICE],[211,7.6,TILED]],
 // tar at the ways in
 paved:[[79,94.4,-14.2,-10.6,4,1],[97.4,101.6,9.9,13.6,4,1]],
 fences:[[[5.3,3.9,'mesh',WIRE],[5.3,10.1,'mesh',WIRE],[98,10.1,'way',WIRE],[101,10.1,'mesh',WIRE],[219.9,10.1,'way',WIRE],[219.9,7,'mesh',WIRE],[219.9,4.2]],
  [[4.9,-4.3,'mesh',WIRE],[4.9,-10.9,'mesh',WIRE],[80,-10.9,'way',WIRE],[83,-10.9,'mesh',WIRE],[220.2,-10.9,'mesh',WIRE],[220.2,-4.1]]],
 plain:[[0,224,3,12.5],[0,224,-13,-3]],
 // big stone pines on the verge of Prince Avenue, small trees along Cannon Street (kinds as in city/trees.js)
 trees:[...[[30,9,13],[58,10,14],[76,9,12],[88,10,14],[206,9,12]].map(([s,h,w])=>[s,11.9,h,w,4]),...[14,29,47,66,108,126,147,169,190].map((s,i)=>[s,-12.1,4.2+i%3*.5,4.6+i%2,40])],
 pieces:[...SUBWAY,...ROOFS.filter(r=>r[0]===steurhof).flatMap(r=>[canopy(r),...bench(r)]),...[35,110,175].flatMap(s=>[board(steurhof,'STEURHOF',s,9),board(steurhof,'STEURHOF',s,-9.8)])]})

// ---------------------------------------------------------------- Diep River: the station faces its forecourt, a long low building in two greys of blue under a sheet roof, with brick walls on either side
const front=CITY.streetKit([[7580.6,13175],[7540.4,13333]])
const PALE=0xc3cad4,DUSK=0x8089a0,EDGE=0x3f74b8,GRILLE=0x23272c
const HALL={...house,on:['Paddington Road'],look:'late',bare:true,kind:0,cover:0,cornice:.12,high:3.7,wall:PALE,trim:PALE,roof:0xa9a69c,shops:false,sides:true,fresh:true,outline:[[7579,13232.7],[7569.8,13230.5],[7563.6,13256.5],[7563,13259],[7572.6,13260.2]],
 more(k){const l=k.l;k.all(-.05,1.5,.03,DUSK);k.band(3.3,.32,.55,EDGE);if(l<12)return
  const bars=(q,w,y,h,c)=>{for(let i=0,n=round(w/.22);i<=n;i++)k.part(q-w/2+i*w/n,.1,y,h,.035,.03,c)}
  // two wide ways in behind steps, the southern one shut with a grille, a barred blue door and small windows
  for(const [q,open] of [[-l*.2,1],[-l*.02,0]]){k.part(q,.02,.35,2.6,3,.05,GRILLE);if(open)k.part(q+.7,.07,.35,2.5,1.3,.03,0x2f5f9f);else bars(q,2.8,.4,2.5,0x9a9fa5)}
  k.part(-l*.11,.02,0,.17,9,1.1,0x8d9199);k.part(-l*.11,.02,.17,.17,8.6,.7,0x9a9ea5)
  k.part(l*.13,.02,.3,2.2,1.05,.06,EDGE);bars(l*.13,.95,.35,2.1,0xd5dae0);k.part(l*.13,.02,0,.28,2.4,.8,0x8d9199)
  for(const [q,w] of [[-l*.4,.8],[-l*.33,.8],[l*.22,1.5]]){k.part(q,.02,1.35,1.4,w,.06,0xe4e6e6);k.part(q,.08,1.42,1.26,w-.14,.02,0x39434b);bars(q,w-.2,1.42,1.26,0xb9bec2)}
  k.words('DIEP RIVER',k.at(l*.36),2.55,.4,3.2,WHITE,{back:NAVY,out:.1})}}
const HUT={...house,look:'late',bare:true,kind:0,cover:0,cornice:.1,high:3,flat:true,top:.3,wall:PALE,trim:EDGE,sides:true,more(k){k.all(-.05,1.3,.03,DUSK)}}
// the small brick building north of it, white at its corners
const STORE={...house,look:'late',bare:true,kind:0,cover:0,cornice:.12,high:3,wall:0xd9dcdc,trim:0xe9eae8,roof:0xe2e3e0,sides:true,fresh:true,outline:[[28.9,11],[44.5,11],[44.5,15.4],[28.9,15.4]],
 more(k){k.part(0,.02,.1,2.3,k.l-1.4,.05,0xb8794f,8);if(k.l>9)for(const q of even(-k.l*.3,k.l*.3,3))k.part(q,.08,1.5,.7,1.3,.03,0x39434b)}}
// the ruin on the other side, white walls without a roof and bare brick along their tops
const RUIN={...house,look:'late',bare:true,kind:0,cover:0,cornice:.02,high:3.6,flat:true,top:.1,wall:0xe6e6e2,trim:0xa7583f,roof:0x6d655a,sides:true,
 more(k){for(let i=0,n=round(k.l/.8);i<n;i++)k.part(((i+.5)/n-.5)*k.l,-.18,k.top-.05,.12+((i*7+round(k.l))%5)*.13,k.l/n,.22,0xa7583f,8);if(k.l>9)k.gable('point',k.at(0),k.top-.05,k.l/2-.4,1.7,0xe6e6e2,0xa7583f,{w:.14})}}
// the flats across the forecourt: grey ones with a slate roof, and pale blue ones with brick balconies and red tiles south of Paddington Road
const GREY={...looks.flats,on:['Paddington Road','Mile End Road'],floors:2,high:2.9,flat:undefined,wall:0xc9ccd1,trim:0xe4e6e8,roof:0x6f7780,bay:3.4,frac:.5,rails:false,shops:false,sides:true,more(k){k.all(-.05,.9,.04,0x7f8794);if(k.l>9)k.band(2.75,.75,.7,0xd6d9dd)}}
const BLUISH={...looks.flats,on:['Paddington Road','Mile End Road'],floors:2,high:2.9,flat:undefined,wall:0xc5cedd,trim:0xe9eaea,roof:0xb5532f,bay:3.2,frac:.46,rails:false,shops:false,sides:true,more(k){if(k.l<9)return;for(const q of even(-k.l*.32,k.l*.32,max(1,round(k.l/12)))){k.part(q,.02,2.75,.95,3.4,.75,0xb5714a,8);k.part(q,.02,3.7,1.7,3.2,.05,0x39434b)}}}
const BRICK={h:2.1,col:0xbd8056,cap:0xa86a45},PALINGS={h:1.8,foot:.7,wall:0xa5694a,col:0x2b2f33,piers:2.8},GREYBARS={h:1.8,foot:.6,wall:0xa5694a,col:0xb9bec2,piers:2.8}
front.build({areas:['plumstead'],gone:[front.along(7571,13246)],rows:[[...front.along(7571,13246),HALL],...[[7508,13230,GREY],[7505,13288,BLUISH],[7522,13274,BLUISH],[7520,13299,BLUISH]].map(([x,z,f])=>[...front.along(x,z),f])],
 fences:[[[7505.6,13206.6,'bars',PALINGS],[7503.1,13223.6,'way',PALINGS],[7502.7,13226.8,'bars',PALINGS],[7500,13244.6,'bars',PALINGS],[7538.2,13250.6,'bars',PALINGS],[7543,13213.2,'bars',PALINGS],[7505.6,13206.6]],
  [[7493.6,13312.4,'bars',GREYBARS],[7499.4,13258.4,'way',GREYBARS],[7502.6,13258.9,'bars',GREYBARS],[7533.8,13266.4,'bars',GREYBARS],[7528.4,13318.6]]],
 pieces:[front.things.bin(18,8,0x35383b),front.things.bin(19.4,8.2,0x35383b)]})
river.build({areas:['plumstead'],
 gone:[[36.7,13.4],[127.6,10.9],[133,-5.7]],rows:[[59,-7.2,HUT],[73,-13.8,RUIN],[36.7,13.2,STORE]],
 fences:[[[11.4,5.6,'bars',STEEL],[11.4,15.1,'wall',BRICK],[21,15.1,'way',STEEL],[24,15.1,'wall',BRICK],[28.9,15.1,'house'],[44.5,15.1,'wall',BRICK],[56.4,15.1]],
  // the way in by the ramp at the south end of the hall
  [[83.4,15.2,'wall',BRICK],[86.4,15.2,'way',STEEL],[89.4,15.2,'wall',BRICK],[112,14.4,'bars',STEEL],[171.3,14,'bars',STEEL],[171.3,6.1]],
  [[11.3,-1.8,'bars',STEEL],[11.3,-4.7,'bars',STEEL],[56.8,-4.7]],[[66.4,-4.7,'bars',STEEL],[70,-4.7,'way',STEEL],[73,-4.7,'bars',STEEL],[168.4,-4.7,'bars',STEEL],[168.4,-2]]],
 plain:[[0,176,3,16],[0,176,-6,-1]],
 pieces:[...ROOFS.filter(r=>r[0]===river).flatMap(r=>[canopy(r),...bench(r)]),R_.roof(129.2,137,-3.9,-2.3,FLOOR+2.75,.2,SHEET,{posts:[2,1],post:POST,type:12}),
  board(river,'DIEP RIVER',50,13.6),board(river,'DIEP RIVER',110,12.8),board(river,'DIEP RIVER',150,12.8),board(river,'DIEP RIVER',100,-3.8),board(river,'DIEP RIVER',30,-3.8)]})
}
