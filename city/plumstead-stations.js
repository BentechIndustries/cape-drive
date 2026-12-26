'use strict' // keeps the names of the functions below out of the game's own
// Wittebome and Plumstead stations with what stands round them, read off Street View of 2026 by eye, which was only looked at. Names
// are plain lettering. The tools are those of city/street-kit.js, the platforms are in city/rail-buildings.js and city/trains.js.
{
const {PI,cos,sin,abs,min,max,round,hypot}=Math
const {base,shop,flats,house}=CITY.southMain.looks,{WHITE,LIGHT,CHARCOAL,BLACK,RED,TIN}=CITY.southMain.paint
const EDGE=0x3f74b8,FACEBRICK=0xc06a36,RAILS=0x3c78c4,TOP=1.34 // the platforms are that high above the ground
const hut={...base,look:'late',floors:1,sides:true,doorless:true},tiled={...house,look:'late',bare:true,kind:0,cover:0,cornice:.06,sides:true,doorless:true}
// a building of the map, found by a corner or a point inside it
const of=road=>(x,z,f)=>[...road.along(x,z),f]
// the lower half of these walls is painted grey, the upper half white: that is how the railway paints them
const twotone=(k,low=0x70777c,h=1.5)=>k.all(0,h,.03,low)
const slats=(k,q,y,w,h,c=0xf0eee8)=>{k.part(q,.1,y-.1,h+.2,w+.2,.05,c);k.part(q,.15,y,h,w,.02,0x4a545a);for(let n=max(2,round(w/.17)),i=0;i<=n;i++)k.part(q+(i/n-.5)*w,.17,y,h,.03,.03,c)}
// the height of a platform, as city/trains.js has it: that much above the line
const platformAt=(x,z)=>{let line=CITY.rails.bed,best=1e9,y=0;for(let i=1;i<line.length;i++){let [a,b,h]=line[i-1],[c,d,k]=line[i],t=max(0,min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2))),q=(a+t*(c-a)-x)**2+(b+t*(d-b)-z)**2;if(q<best){best=q;y=h+t*(k-h)}}return max(gnd(x,z),y)+TOP}
// steps up to a platform, in the squares as they load: the last point of the line is the edge of the platform
const climbs=[]
const rise=(line,w)=>climbs.push([line,w])
;(CITY.local||=[]).push((area,i,j,data)=>{for(let [line,w,done] of climbs){let [x,z]=line[0];if(done||data.climbs?.includes(line)||Math.floor(x/500)!==i||Math.floor(z/500)!==j)continue
 if(CITY.areas.find(a=>a.tiles.some(t=>t[0]===i&&t[1]===j))?.name!==area)continue
 (data.climbs||=[]).push(line);data.local=[...(data.local||[]),...CITY.stairs(line.map(([x,z,up])=>[x,z,up?platformAt(x,z):gnd(x,z)]),w,{look:'concrete',kerb:.12,rail:'both',path:0x9a958b}).local]}})

// ================================================================ Wittebome
{
// Exeter Road southwards: below zero is the side of the station
const road=CITY.streetKit([[7842.6,10799.2],[7873.3,10858.4],[7884.6,10881.1],[7899.7,10913.6],[7904.6,10924.4],[7910.2,10936.4],[7925.8,10966.4]]),{things:T_,even}=road,at=of(road),S=(x,z)=>road.along(x,z)
const STATION={...tiled,high:3.55,wall:0xc9cccd,trim:EDGE,roof:0x585a5e,more(k){let l=k.l
  if(!k.road){twotone(k);if(l>12)for(let q of even(-l/2+1,l/2-1,5))k.windows([k.at(q)],1.2,1.5,1.2,{frame:0xeceae4,rim:.08,panes:[3,2]});return}
  k.part(.9,.02,0,3.3,l-3.4,.09,FACEBRICK,'brick');k.part(-l/2+.8,.02,0,1.7,1.5,.05,0x6f7a78)
  for(let q of [-6.1,-4.7])slats(k,q,1.75,.8,.75);for(let q of [-2.4,.5,3.3,6])slats(k,q,1.05,1.7,1.35)
  k.part(8,.02,0,2.25,1.1,.16,RAILS);k.part(8,.18,.1,2,.05,.03,0x2c5a98);k.part(-3.5,.02,0,3.2,.12,.2,EDGE);k.part(7.1,.02,0,3.2,.12,.2,EDGE);k.all(3.2,.22,.16,EDGE)}}
const BOX={...hut,high:3.5,wall:0xdcdedd,trim:0xeceae4,top:.25,more(k){twotone(k,0x7b8286,1.4);k.band(k.top-.3,.3,.2,0xeceae4);if(k.road)k.part(0,.02,0,2.1,1,.08,0x4a5a66)}}
const wall=(s0,s1,d0,d1,h=3.05)=>T_.box_(s0,s1,d0,d1,0,h,0x8d9498)
// the open passage north of the station: a flat roof between two grey walls, through which one gets to the platform
const [p0,p1]=[S(7895.6,10880.8)[0]-9.4,S(7895.6,10880.8)[0]-.4],PD=[-7.4,-15.6],[bs]=S(7895.6,10880.8)
road.build({areas:['wynberg'],
 gone:[S(7900,10874)],
 rows:[at(7904,10887,STATION),at(7930,10915,BOX)],
 paved:[[bs-12,bs+21,-7.6,-3.5,1,1],[p0,p1,-17,-3.5,1,1],[bs+23.5,bs+45,-20,-3.5,4,1]],
 plain:[[bs-30,bs+52,-46,-3.4]],
 fences:[
  // the wall with spikes north of the passage, and the palings round the bank behind it
  [[bs-29,-42.6,'bars',{h:1.9,foot:.8,wall:0xb98a52,col:0x9aa2a4,piers:4}],[bs-29,-24,'bars',{h:1.9,foot:.8,wall:0xb98a52,col:0x9aa2a4,piers:4}],[bs-29,-5.6,'bars',{h:1.9,foot:.8,wall:0xb98a52,col:0x9aa2a4,piers:4}],[p0-.1,-5.8,'bars',{h:1.9,foot:.8,wall:0xb98a52,col:0x9aa2a4,piers:4}],[p0-.1,-7.4]],
  // and palings from the passage to the platform
  [[p0+.15,PD[1],'bars',{h:1.8,col:0x9aa2a4}],[p0+.15,-39.4]],
 ],
 pieces:[wall(p0,p0+.3,PD[1],PD[0]),wall(p0,p0+3.2,PD[0]-1.1,PD[0]+.15),wall(p1-1.9,p1,PD[0]-1.1,PD[0]+.15),T_.roof(p0,p1,PD[1],PD[0]+.35,2.95,.85,0xb9bdbf,{posts:[2,2],r:.12,post:0x7b8286,under:0x8d9296}),
  T_.billboard(p1-4.4,p1-.3,PD[0]+.42,3.05,.62,0xb7799a,[['WITTEBOME CAFE',.5,3.36,.3,3.3,WHITE]],{posts:0}),
  ...even(p0-.4,p1+2,6).map(s=>T_.bollard(s,-4.6,0x3f4448,.85,.13)),T_.bin(p0+4.2,-5.2,0x2f7a4d),
  // long low benches of concrete before the windows
  ...[[bs+.6,bs+3],[bs+3.1,bs+5.6],[bs+8.6,bs+10.8],[bs+10.9,bs+13],[bs+13.1,bs+15]].map(([a,b])=>T_.box_(a,b,-6,-5.5,0,.45,0x6d7478)),
 ],
 trees:[[bs+22,-13,8.5,8,5],[bs+18,-17,9,8,41],[bs+10,-20,9.5,9,41],[bs+2,-22,9,7,41],[bs+26,-19,8,7,5],[bs-7,-22,10,9,41],[bs-14,-18,11,9,41],[bs-21,-20,12,10,41],[bs-24,-13,9,7,41]],
 cars:[[bs+33,-10,'in'],[bs+36,-10,'in'],[bs+41,-17,'out']]})
// steps from the passage to the platform, and from Castletown Road on the other side, with blue rails
const W1=[[7898.6,10873.6,0],[7907.6,10869.6,0],[7912.6,10868.4,0],[7917.4,10866.7,TOP]],E1=[[7940,10859.3,0],[7936.3,10860.4,0],[7933.2,10861.3,TOP]]
rise(W1,2.4);rise(E1,2.4)
// Castletown Road southwards: above zero is the side of the station, with its crooked trees on the bank
const east=CITY.streetKit([[7913.6,10775],[7925.6,10807.3],[7985.9,10980]]),E_=east.things,[z0]=east.along(7944.9,10862.5)
const hutE={...hut,high:2.9,wall:0x8c9398,trim:EDGE,top:.05,flat:true}
east.build({areas:['wynberg'],rows:[],
 paved:[[z0-6,z0+3,3.5,16,1,1]],plain:[[z0-60,z0+62,3.4,16]],
 pieces:[E_.box_(z0+22,z0+25.6,10,12.4,0,3.1,0xc9cccb),E_.box_(z0+21.8,z0+25.8,9.8,12.6,3.1,3.3,EDGE),E_.box_(z0+52,z0+56.4,12.6,15,0,3.1,0x7d858a),E_.box_(z0+51.8,z0+56.6,12.4,15.2,3.1,3.3,EDGE),E_.cabinet(z0-9,6.6,0x7f8a86),
  // the small roof over the head of the steps
  E_.roof(z0-5.2,z0-.8,9.6,12.8,3.5,.22,0x6f777b,{posts:[2,2],r:.07,post:EDGE})],
 trees:[[z0-34,8,8,7,5],[z0-26,8.6,9,8,5],[z0-18,9,8.5,3.4,6],[z0-12,9.6,8,6,41],[z0+4,7.4,8.4,8,5],[z0+11,8,9,8.6,5],[z0+17,7.6,8.2,8,5],[z0+28,7.8,9,8,5],[z0+35,8.2,8.4,8,5],[z0+43,7.8,8.8,8,5],[z0+50,8.4,8,7.6,5]],
 lamps:[[z0-10,4.4],[z0+24,4.4],[z0+54,4.4]]})
// the shop on the corner of Bega Road in its red boards, and the grey cottage beside it
const far=of(east),RED2=0xc8262b
east.build({areas:['wynberg'],rows:[far(7951,10833,{...shop,high:3.6,wall:0xe9e6de,trim:0xd8d5cc,top:.35,shops:[' ',' '],board:RED2,glass:2.3,more(k){if(k.road){k.all(2.45,.8,.18,RED2);k.words('STATION SUPERETTE',k.at(0),2.85,.46,min(6,k.l-1),WHITE,{out:.24});k.awning(-1e5,1e5,2.4,.15,1.2,0x9aa1a4,12,.12)}}}),
 far(7957,10843.5,{...tiled,high:3.3,wall:0x9fa5a8,trim:WHITE,roof:0x6b6e70,more(k){if(k.road)k.windows([k.at(-2.4),k.at(2.4)],1,1.4,1.4,{frame:WHITE,rim:.1,panes:[2,2]});if(k.road)k.part(0,.02,0,2.1,1,.08,0x5a3a30)}})]})
}

// ================================================================ Plumstead
{
// Kenneth Road southwards: below zero is the side of the station
const road=CITY.streetKit([[7818.7,11647],[7802.6,11725.1],[7796.9,11754.9],[7794.2,11767.3],[7796.2,11785.8],[7796.8,11791.8],[7790.3,11839.5]]),{things:T_,even}=road,at=of(road),S=(x,z)=>road.along(x,z)
const RED3=0x9a4836,QUOIN=0x33292a,GUTTER=0x3f78c0
const arched=(k,q,y,w,h)=>{k.part(q,.02,y-.15,h+.5,w+.62,.05,QUOIN,'brick');k.windows([k.at(q)],y,w,h,{arch:true,from:.05,rim:.12,frame:0xf0eee8,panes:[2,3]});for(let i=0;i<6;i++)k.part(q+(i/5-.5)*(w-.1),.16,y,h,.025,.02,0xf4f3ee)}
const MAIN={...tiled,high:4.1,brick:true,wall:RED3,trim:GUTTER,roof:0xa84a34,more(k){let l=k.l
  k.all(0,.6,.07,0x6d747b);k.all(3.86,.2,.2,GUTTER);for(let q of [-l/2+.22,l/2-.22])for(let y=.6;y<3.8;y+=.5)k.part(q,.02,y,.3,.4,.05,QUOIN)
  if(!k.road){if(l>15){for(let q of even(-l/2+1.5,l/2-1.5,6))arched(k,q,1.3,1,1.7);k.awning(-1e5,1e5,4.05,.55,3,0x858d92,12,.16);k.columns(-1e5,1e5,5.4,2.7,3.6,.07,GUTTER)}else if(l>6)arched(k,0,1.5,1,1.6);return}
  // from the north: a door that was bricked up, two windows, the board, the door with its steps, and three windows more
  k.part(-l/2+2.2,.02,.6,2.4,1.2,.05,QUOIN);k.part(-l/2+2.2,.07,.6,2.15,.9,.02,0xa9583f)
  for(let q of [-l/2+5.2,-l/2+9,4.4,7.4,10.4])if(q<l/2-1)arched(k,q,1.35,1,1.75)
  k.part(.9,.02,.68,2.6,1.5,.07,0xf0eee8);k.part(.9,.09,.68,2.15,1.15,.02,0x2a2422);k.part(.9,.1,2.95,.05,1.2,.02,0xf0eee8)
  k.words('PLUMSTEAD',k.at(-1.55),2.92,.34,2.1,BLACK,{back:0xd8c98c,out:.12});k.words('Entrance 1',k.at(1),3.55,.26,1.7,WHITE,{back:0x4a5056,out:.14})
  for(let i=0;i<4;i++)k.part(.9,.02,0,.68-i*.17,3.4,.55+i*.34,i%2?0x9a968e:0xa5a199)
  for(let q of [-.95,2.75])for(let [o,y,h] of [[.35,.6,1],[1.7,0,1.05]])k.part(q,o,y,h,.06,.06,RAILS);for(let q of [-.95,2.75]){k.part(q,.35,1.5,.06,.06,.55,RAILS);k.part(q,.85,1.2,.06,.06,.5,RAILS);k.part(q,1.3,.98,.06,.06,.5,RAILS)}}}
const SMALL={...tiled,high:3.5,wall:0xd9dbdc,trim:0x9fb0c4,roof:0x9c4a36,more(k){twotone(k,0x747d86,1.75);if(k.l>9)for(let q of [-2.6,.4])k.windows([k.at(q)],1.9,1.2,.9,{frame:0xeceae4,rim:.08,panes:[4,2]})
  if(k.road)for(let i=0;i<3;i++)k.part(.4,.02,0,.54-i*.18,3.4,1.1+i*.3,0xb9b6ae)}}
const COTTAGE={...tiled,high:3.3,wall:0xe6dccb,trim:0xf0eee8,roof:0xdfe0dc,more(k){if(k.l>4)k.windows([k.at(0)],1,1.3,1.4,{frame:0xeceae4,rim:.1,panes:[2,3]});if(k.road&&k.l<9)k.part(k.l/2-1.1,.02,0,2.1,.95,.08,0x3f6a58)}}
const GREY={...hut,high:3.2,wall:0xb3b9bc,trim:0x9fc0dc,top:.1,more(k){twotone(k,0x868d90,1.6);k.band(k.top-.12,.26,.18,0x9fc0dc)}}
// the shelter on the island platform and the way in from Dalegarth Road. They stand on the ground here and reach up through the platform
const SHELTER={...tiled,high:3.9,wall:0xe6e4dc,trim:WHITE,roof:0xa84a34,more(k){k.all(0,2.3,.04,0x9fb4c8);if(k.l>6)for(let q of [-2.8,2.8])k.windows([k.at(q)],2.5,1.1,1,{frame:WHITE,rim:.08,panes:[2,2]});if(k.l>6)k.part(0,.02,1.34,2.1,1.4,.06,0x3a4248)}}
const EASTDOOR={...hut,high:3.3,wall:0xeeeeea,trim:0x5f94cc,top:.35,more(k){k.band(k.top-.45,.3,.22,0x5f94cc);k.all(0,.35,.04,0xb9bdbf);if(k.l>6){for(let q of [-2.4,0,2.4]){k.part(q,.02,1.1,1.5,1.5,.05,0x7b6a58);for(let i=-3;i<4;i++)k.part(q+i*.2,.07,1.1,1.5,.05,.04,0xf0f0ec)}}else if(!k.north&&!k.south){}else{k.part(0,.02,0,2.5,2.2,.06,0x33302e);for(let i=-4;i<5;i++)k.part(i*.24,.08,0,2.5,.04,.04,0x8b8278)}}}
const [n0]=S(7809.5,11726.4),[s0]=S(7811.9,11739),[s1]=S(7806.5,11765)
const wallk={h:1.35,col:0x5b574f,cap:0x6a655c}
road.build({areas:['plumstead'],
 rows:[at(7813,11752,MAIN),at(7814,11731,SMALL),at(7820,11718,COTTAGE),at(7810.3,11771,GREY),at(7808,11796,{...GREY,trim:0xb3b9bc}),at(7830,11692.6,GREY),at(7828.3,11701.4,{...GREY,wall:0xe9e8e3}),at(7843.5,11721,SHELTER),at(7857,11720.9,EASTDOOR),
  // the back of the shopping centre: brick piers under a white band, and the brick church beside it
  at(7755,11800,{...shop,high:7.2,brick:true,wall:0xb59a7a,trim:0xeeeeea,top:.3,shops:false,more(k){k.band(k.top-1.7,1.7,.25,0xf0f0ec);if(k.l>9)for(let q of even(-k.l/2,k.l/2,max(2,round(k.l/7))))for(let e of [-.55,.55])k.part(q+e,.02,0,5.6,.6,.3,0xa88c6c,'brick');if(k.l>24&&(k.north||k.road))k.words('CHECKERS',k.at(k.north?-k.l*.2:0),k.top-.86,1.05,8.4,0x1f9a94,{out:.32});if(k.l>14)k.part(k.l*.22,.02,0,2.6,2.6,.36,0xb03a30)}}),
  at(7752,11746,{...shop,high:5.4,brick:true,wall:0x4f4039,trim:0xeceae4,flat:false,roof:0xdfe2e2,shops:false,more(k){if(k.l>8)for(let q of even(-k.l/2+1,k.l/2-1,max(2,round(k.l/4.4))))k.windows([k.at(q)],1.3,.8,2.6,{frame:0xeceae4,rim:.07,panes:[1,3]})}})],
 paved:[[n0-20,s1+22,-6.6,-3.4,2,1],[n0+7,s1+9,-9.6,-3.4,2,1]],
 plain:[[n0-22,s1+24,-30,-3.3]],
 fences:[
  // the dark block wall of the cottage, with its gate, round to the small house
  [[n0-19.6,-14,'wall',wallk],[n0-19.4,-6.7,'wall',wallk],[n0-8.4,-6.7,'gate',{h:1.3,col:0x9aa2a4}],[n0-7.2,-6.7,'wall',wallk],[n0-1,-6.9,'wall',wallk],[n0-.9,-9.6]],
  // palings from the grey box to the wall in the south
  [[s1+9.6,-9.4,'bars',{h:1.9,foot:.35,wall:0x9a9d9c,col:0xb4b9ba}],[s1+24.6,-8.2]]],
 pieces:[
  // brick beds with bushes under the windows, benches, bollards
  ...[[s0+4.6,s0+11.8],[s0+16.6,s0+24.6]].map(([a,b])=>T_.box_(a,b,-8.4,-7.2,0,.55,0xa2543c)),...[[s0+1.6,-5.2],[s0+9.4,-5],[s0+20,-5]].map(([s,d])=>T_.box_(s-.9,s+.9,d-.22,d+.22,0,.45,0x5a5148)),
  ...even(n0+8,s1+7,12).map(s=>T_.bollard(s,-3.9,0x3f4448,.85,.11)),T_.bin(s1-1,-4.4,0x2f7a4d),T_.box_(s1+1.4,s1+3.2,-6,-5,0,1.5,0xa8442f),
  // the station's name on yellow boards at both ends of the island
  ...[[7846.4,11692],[7829.6,11790]].map(([x,z])=>{let [s,d]=S(x,z);return T_.billboard(s-1.9,s+1.9,d,2.9,.75,0xe8cf5a,[['PLUMSTEAD',.5,3.28,.44,3.1,BLACK]],{posts:2,r:.05,back:0xe8cf5a})}),
  // old date palms down the middle of the island
  ...[[7846.4,11704],[7834.6,11766.3],[7832.4,11778.6],[7826.4,11800],[7823.4,11812]].map(([x,z],i)=>[x,z,5,function palm(){tree(x,z,9+i%2*.8);furniture.push([x,z,x,z,.35,false])}]),
 ],
 trees:[[s0+5,-7.8,1.4,1.6,7],[s0+9,-7.8,1.5,1.6,7],[s0+19,-7.8,1.4,1.7,7],[s0+22.6,-7.8,1.5,1.6,7],[s0+3.4,-6.2,7.5,6.4,5],[s0+13.6,-4.9,8,7,5],[s0+18.4,-6.2,7.4,6.6,5],[s0+25,-5.4,7,6,5],[s0-1.6,-7.6,6.6,0,1],[n0-14,-10,2.2,2.6,7],
  ],
 cars:[[s0-22,2.6,1],[s0+3,2.6,-1],[s0+16,2.6,-1]]})
rise([[7817.6,11736.2,0],[7819.4,11736.6,0],[7824,11737.5,TOP]],2.1)
// Dalegarth Road southwards: above zero is the side of the line, with the way down to the subway and a row of old date palms
const east=CITY.streetKit([[7888.3,11666],[7874.7,11731.6],[7861.6,11798.1],[7855.5,11816]]),E_=east.things,D=(x,z)=>east.along(x,z),whites={h:1.7,foot:.7,wall:0xeeeeea,col:0xf0f0ec,piers:2.4}
east.build({areas:['plumstead'],rows:[],
 plain:[[4,150,3.4,36]],
 fences:[[[...D(7853.6,11724.6),'bars',whites],[...D(7852.2,11733.4),'bars',whites],[...D(7857.6,11734.4),'bars',whites],[...D(7859,11725.5)]]],
 trees:[[7871.4,11699],[7866.6,11714],[7864,11739.4],[7857,11744.6],[7860.6,11753.6],[7853.6,11761],[7858.4,11766],[7854.4,11780.4],[7851.8,11792]].map(([x,z],i)=>[...D(x,z),7.4+i%3*.9,0,1])})
}
}
