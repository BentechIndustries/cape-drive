'use strict' // keeps the names of the functions below out of the game's own
// Wynberg station and what stands round it: Station Road with its taxi rank and shops, the old town hall and the corner building
// on Maynard Road, the tall block of flats. Read off Street View of October 2026 by eye, which was only looked at. Heights are
// estimates, names are plain lettering, never the shops' own signs. The tools are those of city/street-kit.js.
//
// Broad Road, which dips under the line beside the station, is in city/underpasses.js.
{
const {PI,cos,sin,abs,min,max,round,hypot}=Math
// Station Road from Lower Church Street southwards: above zero is the side of the shops, below it that of the station
const road=CITY.streetKit([[7982.5,9753.7],[7968,9778.7],[7941.2,9832.1],[7936,9845.7],[7934.6,9852.5],[7933.2,9856.9],[7903.7,9916.3],[7898.3,9922.8],[7890,9923.2],[7840,9923]])
// Maynard Road from the station westwards: above zero is the north side
const cross=CITY.streetKit([[7936,9845.7],[7783,9847.6]])
const {things:T_,even}=road,C_=cross.things,{shop,old,flats,house}=CITY.southMain.looks,{WHITE,LIGHT,CHARCOAL,BLACK,RED,BLUE,NAVY,YELLOW,GREEN,TIN}=CITY.southMain.paint
const near={on:['Station Road','Maynard Road','Broad Road']}

// ---------------------------------------------------------------- the station and the white halls north of it
const STATION={...house,...near,look:'late',bare:true,kind:0,cover:0,cornice:.08,high:4.3,wall:0xdad8d2,trim:0xeceae4,roof:0x9ba3a7,shops:[' ',' ',' ',' ',' ',' ',' ',' '],board:0xcfcdc6,glass:2.5,
 more(k){if(!k.road)return
  // the shops' own boards, from the north
  for(let [a,b,c,text,col] of [[74,79.6,0xd2455c,'Cell Shop',WHITE],[80,85,BLUE,'Airtime',WHITE],[85.4,91.2,0x2c7a3c,'Rite Meat',0xf4e6d0],[102.8,107.6,YELLOW,'Take Aways',BLACK],[108,111.6,BLACK,'Hair Salon',0xf0c030],[112,116,0xeceae4,'Superette',RED]]){k.slab(a,b,2.75,.85,.22,c);k.words(text,(a+b)/2,3.17,.5,min(3.6,(b-a)*.7),col,{out:.27})}
  // the way in: three openings in a wall that stands forward, under a pediment with mouldings
  let W=0xe2e0da,H=0xf0eee8;k.slab(92.2,101.8,0,3.6,.12,0x26292c);k.arcade(92,102,0,5.7,.75,[[92.9,95.4,0,2.9,.4],[95.9,98.1,0,2.9,.5],[98.6,101.1,0,2.9,.4]],W);k.slab(91.8,102.2,3.75,.16,.85,H);k.slab(91.7,102.3,5.55,.24,.98,H);for(let s of [92.4,95.65,98.35,101.6])k.slab(s-.2,s+.2,0,5.5,.86,H)
  k.gable('point',97,5.78,5.2,1.55,W,H,{w:.26,out:.72});k.words('WYNBERG',97,4.72,.62,4.6,0x33424f,{out:.8})
  // a barred gate at the south end
  k.slab(116.6,120.6,0,3,.08,0x26292c);k.posts(116.7,120.5,.16,.1,2.7,.035,.16,0x8b9094)}}
const HALL={...house,look:'late',bare:true,brick:true,cover:0,cornice:.05,high:3.7,wall:0xe9e7e1,trim:0xe4e2dc,roof:0x8f979b,kind:0,sides:true,
 more(k){let n=round(k.l/3.4);for(let i=0;i<n;i++){let q=((i+.5)/n-.5)*k.l;k.part(q,.02,1.35,1.25,1.5,.05,0xd6d4cd);k.part(q,.07,1.45,1.05,1.3,.02,0x39434b);for(let j=-4;j<5;j++)k.part(q+j*.16,.1,1.35,1.25,.025,.03,0xc4c6c4)}}}

// ---------------------------------------------------------------- the old town hall: cream plaster with white bands, three gables with turrets, and a dark red wall at its west end
const HALL2={...old,...near,floors:2,high:5.3,wall:0xe6d198,trim:0xf1eee4,roof:0xa5432e,flat:false,top:0,cornice:.3,sides:true,
 more(k){let W=0xf1eee4,F=0x3a2a22,G=0x2c3a4c,l=k.l
  if(k.south&&l>9)k.all(1.2,k.top-1.4,.035,0x7f2738)
  k.all(-.3,1.55,.12,0x8d8270,18);k.all(1.25,.14,.2,W)
  for(let y of [2.5,3.7,6.5,7.9,9.3])k.all(y,.3,.07,W);k.band(4.85,.18,.22,W);k.band(5.03,.24,.36,W);k.band(9.95,.2,.3,W);k.band(10.15,.32,.5,W)
  // windows: pairs with straight heads below, with round ones above
  let pair=(q,a)=>{for(let e of [-.72,.72]){k.part(q+e,.02,1.6,2.9,1.2,.09,W);k.part(q+e,.11,1.72,2.55,.98,.02,F);for(let [u,v,w,h] of [[-.23,1.8,.38,1.6],[.23,1.8,.38,1.6],[0,3.5,.84,.68]])k.part(q+e+u,.13,v,h,w,.02,G);k.part(q+e,.02,4.27,.42,.34,.2,W)}k.windows([k.at(q-.72),k.at(q+.72)],6.35,.95,2.5,{arch:true,from:.07,rim:.16,frame:F,panes:[2,2]})}
  if(!k.road){if(l>9)for(let q of even(-l/2+1.5,l/2-1.5,round(l/5.4)))pair(q);return}
  if(l<9&&l>5.5){ // the three parts that stand forward: one tall window, a shaped gable and a turret on either side
   k.windows([k.at(0)],6.2,1.7,2.9,{arch:true,from:.07,rim:.24,frame:F,panes:[3,2]});for(let q of [-1.5,1.5])pair_(q);for(let q of [-l/2+.45,l/2-.45])k.part(q,.02,1.4,9,.8,.16,W)
   k.gable('curl',k.at(0),10.4,l/2-.5,2.6,0xe6d198,W);for(let q of [-l/2+.6,l/2-.6]){k.part(q,-.5,10.4,1.5,.9,.7,0xe6d198);k.part(q,-.56,11.9,.2,1.1,.86,W);k.finial(k.at(q),12.1,.75,W,'spike',-.1)}k.finial(k.at(0),13,.6,W,'urn',.05)
   function pair_(q){k.part(q,.02,1.6,2.9,1.3,.09,W);k.part(q,.11,1.72,2.55,1.06,.02,F);k.part(q,.13,1.8,2.36,.9,.02,G);k.part(q,.02,4.27,.42,.34,.2,W)}}
  else if(l>5)for(let q of even(-l/2+.4,l/2-.4,max(1,round(l/4.6))))pair(q)}}

// ---------------------------------------------------------------- the corner of Maynard Road: long windows over a flat canopy on square posts, and boards everywhere
const CREAM_=0xe6dcbc,CORNER={...shop,...near,floors:3,high:3.6,wall:CREAM_,trim:0xd9ceac,top:.7,sides:true,shops:['Station Liquors',' ','Superette','Take Aways','Cell Shop',' '],board:0x2a2f3a,glass:2.55,
 more(k){if(!(k.road||k.north||k.l>13))return;let l=k.l,B=0xd6dad6
  for(let y of [4.35,7.95]){k.all(y,2.5,.05,B);if(l>1.5)k.glass(-1e5,1e5,y+.95,1.5,0x3c4750,{bay:1.05,rows:2,frame:0xf0f0ec,from:.06})}
  let n=max(1,round(l/5.6));for(let i=0;i<=n;i++)k.part((i/n-.5)*(l-.4),.02,3.7,k.top-3.8,.4,.16,CREAM_);k.band(k.top-.75,.75,.3,CREAM_)
  if(k.road){for(let [s,w,c,t,col] of [[13.8,3.4,WHITE,'Station Liquors',NAVY],[24,4,0x7b4a2c,'African Quick Loans',WHITE],[35,3.6,WHITE,'Fabrics',RED]]){k.words(t,s,4.02,.42,w,col,{back:c,out:.5,from:.3})}k.words('THE STYLE',30,7.4,.5,4,0x55606a,{out:.13})}
  else if(k.north){k.slab(-l/2+.2,l/2-.2,3.75,1.15,.5,YELLOW);k.words('FRYDAYS',.6,4.33,.7,3.2,WHITE,{back:RED,out:.6,from:.5});k.slab(-l/2+.5,2.4,5.1,1.2,.2,0xf2f2ee);k.words('COMPUTER & SKILLS',-1.4,5.72,.45,min(5.4,l-3),NAVY,{out:.24})}
  else if(k.l>4)k.words('African Quick Loans',0,4.3,.5,min(l-1.4,4.4),WHITE,{back:0x7b4a2c,out:.4,from:.2})}}

// ---------------------------------------------------------------- the shops south of it
const CLOTHES={...shop,...near,high:6.7,wall:0xc9cbca,trim:0xb5b8b8,shops:['American Clothing','American Clothing',' '],board:0x8b9094,glass:2.7,
 more(k){if(!k.road)return;k.awning(-1e5,1e5,3.45,.12,1.9,0x9aa1a4,12,.2) // two big black and white pictures of shoes
  for(let q of [-.25,.25]){let c=q*k.l,w=k.l*.42;k.part(c,.02,3.95,2.5,w,.08,q<0?0xe9e9e7:0x1f2022);let d=q<0?0x2a2b2d:0xe4e4e2,s=k.at(c);k.shape([[s-w*.36,4.5],[s+w*.36,4.5],[s+w*.36,4.95],[s+w*.12,5.15],[s-w*.08,5.75],[s-w*.34,5.75]],d,.13,13,.03);k.shape([[s-w*.38,4.32],[s+w*.38,4.32],[s+w*.38,4.48],[s-w*.38,4.48]],q<0?0x8a8a88:0x9a9a98,.13,13,.03)}}}
const TINFRONT={...shop,...near,high:5.6,wall:0x5f86b4,trim:0x52769f,shops:[' '],board:0x3f5f88,glass:2.6,more(k){if(k.road){k.all(3.5,2.1,.1,0x6a92c0,12);k.awning(-1e5,1e5,3.45,.12,1.9,0x9aa1a4,12,.2)}}}
const MEAT={...shop,...near,high:5,wall:0xd8c9a8,brick:true,trim:0xc9b98f,shops:['Atlantic Meat','Atlantic Meat'],board:0xb98f3e,glass:2.6,more(k){if(k.road){k.all(3.5,1,.2,0xc39a48);k.words('ATLANTIC MEAT',k.at(0),4,.6,min(6,k.l-1.2),WHITE,{out:.26});k.awning(-1e5,1e5,3.45,.12,1.9,0x9aa1a4,12,.2)}}}
const VERANDA={...old,...near,high:4.6,wall:0xe6e2d6,trim:0xd4cfc0,top:.8,shops:['Superette','Tavern','Cosmetics','Barber'],board:YELLOW,glass:2.35,sides:true,
 more(k){if(!k.road)return;k.awning(-1e5,1e5,3.55,.55,2.35,0xa9b0b2,12,.12);k.columns(-1e5,1e5,3.6,2.15,2.95,.05,0xb3302c);k.words('COLD DRINKS',k.at(k.l*.24),4.2,.6,4,WHITE,{back:RED,out:.16})
  if(k.l>12)k.gable('step',k.at(-k.l/2+2.6),k.top-.08,2.3,1.4,0xeceae3,0xd4cfc0)}}
const WHITEHOUSE={...old,...near,floors:2,high:3.7,wall:0xecebe6,trim:0xdedcd4,flat:false,roof:0x7c746a,top:0,cornice:.2,kind:4,bay:3.2,frac:.36,sill:.9,head:2.5,sides:true,shops:['Fashion',' ','Furniture',' ','Take Aways',' '],board:0xd2512c,glass:2.45,more(k){if(k.road)k.band(3.35,.22,1.5,0xc9c6bd)}}

// ---------------------------------------------------------------- the tall block: brown brick and yellow brick by turns, blue frames, eight storeys, the top one set back
const BUFF=0xd8b06a,BROWN_=0x8d4c38,tower=(c,s)=>({...flats,...near,floors:7,high:2.95,brick:true,wall:c,trim:c===BUFF?0xc79f5c:0x7e4331,rails:false,bay:2.7,frac:.44,sill:.75,head:2.3,top:.6,dark:1,bare:true,shops:s||false,board:0xd9d5ca,glass:2.6,
 more(k){for(let q=-k.l/2+1.35,n=max(1,round(k.l/2.7)),i=0;i<n;i++)for(let f=1;f<7;f++)k.part((( i+.5)/n-.5)*k.l,.02,f*2.95+.48,.2,1.5,.1,0x2f4f9c);k.band(3.1,.45,.25,0x6d7276);k.band(k.top-.35,.35,.3,0x4d6a55)
  if(s&&k.road){for(let q of [-k.l/2+.4,0,k.l/2-.4])k.part(q,.02,0,3.1,.6,.35,0xc9485a);k.words(s[0],k.at(-k.l*.24),3.35,.5,4,WHITE,{back:RED,out:.5,from:.3})}}})
const world=(...p)=>p,part=(x,z,p,f)=>{let [s,d]=road.along(x,z);return [s,d,{...f,fresh:true,outline:p}]}
const BLOCK=[];for(let [x0,x1,c] of [[7936,7950,BUFF],[7914,7936,BROWN_],[7904.6,7914,BUFF],[7884,7904.6,BROWN_],[7866,7884,BUFF]])BLOCK.push(part((x0+x1)/2,9787,world([x0,9781.4],[x1,9781.4],[x1,9794.2],[x0,9794.2]),tower(c,x1===7950&&['Frydays','Pharmacy',' '])))
for(let [x0,x1,c] of [[7926.5,7942.2,BUFF],[7904.6,7926.5,BROWN_],[7884,7904.6,BUFF],[7866,7884,BROWN_]])BLOCK.push(part((x0+x1)/2,9808,world([x0,9801.4],[x1,9801.4],[x1,9813.9],[x0,9813.9]),tower(c,x1===7942.2&&['Fruit & Veg',' ','Cell Shop'])))
BLOCK.push(part(7909,9798,world([7904.6,9794.2],[7914,9794.2],[7914,9801.4],[7904.6,9801.4]),tower(BUFF)))
for(let p of [[[7870,9783.4],[7946,9783.4],[7946,9792.2],[7870,9792.2]],[[7870,9803.4],[7938,9803.4],[7938,9811.9],[7870,9811.9]]])BLOCK.push([...road.along(p[1][0]-2,p[1][1]+4),{...flats,fresh:true,floors:8,high:2.9,wall:0xb9bdbb,trim:0x4d6a55,rails:false,bay:3.2,frac:.5,outline:p}])

const NEXT={...shop,...near,floors:2,high:3.6,wall:0x9a9fa5,trim:0x8b9096,top:.4,kind:1,bay:4.2,frac:.42,shops:['Fresh Meat','Halaal Meat'],board:0x2e7a3d,glass:2.5,sides:true,more(k){if(k.road)k.band(3.35,.22,1.6,0x8d9296)}}
const taxi=(s,d,to=1)=>[s,d,to,'taxi']
road.build({areas:['wynberg'],
 gone:[[72,44],[132,-9]],
 rows:[[97,-19,STATION],[62,-20,HALL],[46,-20,HALL],
  [148,8,{...CLOTHES,set:4.7,cut:[[-1e5,145.5,CLOTHES],[145.5,151,TINFRONT],[151,1e5,MEAT]]}],[172,10,{...VERANDA,set:4.9}],[196,-8,WHITEHOUSE],[131,-18,{...shop,high:3.6,wall:0x5a5f63,trim:0x4c5054,sides:true}]],
 // tar from wall to wall where the taxis stand, brick before the station and under the canopies
 paved:[[34,70,2.1,14,4,1],[70,89,2.1,8.4,4,1],[89,102,2.1,8.4,4,1],[34,89,-9,-2.1,4,1],[89,99,-9,-2.1,4,1],[99,123,-14.4,-2.1,1,1],[123,152,-15.6,-2.1,4,1],[104,186,2.1,7.6,2,1],[152,182,-7,-2.1,1,1]],
 plain:[[30,190,-17,12]],
 pieces:[T_.roof(124,140.3,-14.5,-3.3,4.35,.3,0xa9afb1,{posts:[4,2],r:.13,post:0x7b5140,fall:-.45,type:12,under:0x6e7376}),
  ...even(125,139.4,4).flatMap(s=>[-13.7,-4.1].map(d=>T_.box_(s-.35,s+.35,d-.35,d+.35,0,1.5,0xaaa69b))),
  ...even(109,122,7).map(s=>T_.bollard(s,-2.7,0x33363a,.95,.11)),...even(56,70,6).map(s=>T_.bollard(s,6.6,s%2>1?0xe9e7e0:0xe0b83a,.8,.1)),
  ...[[108,-12,0xc23a34],[111.4,-11.6,0x2c5d3c],[114.8,-11.2,0xd9a23a],[118.2,-11.2,0x2f62a8]].map(([s,d,c])=>T_.stall(s,d,'umbrella',c,2.5)),...[[111,-6.6,0x3f7fbf],[114.8,-6.1,0x4a7d4a]].map(([s,d,c])=>T_.stall(s,d,'umbrella',c,2.3)),
  T_.bin(110.4,-9.6,0x2f7a4d),T_.bin(121,-6,0x2f7a4d),T_.bin(143,3.4,0x2f7a4d),
  // the big dead tree before the station
  road.placed(118.4,-7.6,4,({x,z})=>{let c=0x8f8475;bough(gumTrunk,c,x,-.2,z,x+.2,3.4,z,.34);solidAt_(x,z,.42);for(let i=0;i<6;i++){let a=i*1.05+.3,r=1.5+i%3*.6,X=x+.2+r*cos(a),Z=z+r*sin(a),Y=5.6+i%2*1.3;bough(gumTrunk,c,x+.2,3.2,z,X,Y,Z,.17);for(let e of [-.5,.5])bough(gumTrunk,c,X,Y,Z,X+1.3*cos(a+e),Y+1.2+e*.5,Z+1.3*sin(a+e),.07)}})],
 cars:[...[40,47,54,61,68,75,82,89].map(s=>taxi(s,-4.4,-1)),...[44,51,58,65,78,85,92].map(s=>taxi(s,4.4)),...[126.5,132.4,138.2].flatMap(s=>[taxi(s,-7),taxi(s,-11)])]})
function solidAt_(x,z,r){furniture.push([x,z,x,z,r,false])}
road.build({areas:['wynberg'],rows:BLOCK})
cross.build({areas:['wynberg'],
 rows:[[32,12.5,{...HALL2,outline:[[7878.6,9823],[7922.4,9823.6],[7922.3,9840.2],[7914.5,9840.2],[7914.5,9839],[7903.6,9839],[7903.6,9840.3],[7896.9,9840.3],[7896.9,9839],[7886.2,9839],[7886.2,9840.2],[7878.5,9840.2]]}],
  [26,-12.4,{...CORNER,outline:[[7893,9853.7],[7925.6,9853.1],[7925.7,9860.8],[7923.6,9864.2],[7910.6,9864.6],[7893.3,9865.3]]}],[48.6,-12,{...CORNER,floors:2,wall:0xb9bdc0,trim:0xa9adb0,shops:['Fresh Meat','Hardware'],more(k){if(k.road)k.band(3.35,.22,2,0x8d9296)}}],[62.5,-10.5,NEXT],[81,-12,{...NEXT,wall:0xe9e7e0,shops:['Fashion',' ']}]],
 paved:[[4,60,-4.6,-2.1,4,1],[6,44,-8,-4.6,2,1]],plain:[[4,60,-9,7.4]],
 pieces:[...even(10,57,20).map(s=>C_.bollard(s,2.8,0x2b2e31,1,.12)),
  // the canopy goes round the corner on dark square posts
  C_.roof(9.9,43,-7.2,-4.6,3.6,.34,0x9da2a5,{posts:[8,1],one:1,r:.12,post:0x34373a})],
 cars:[16,30,44,52].map(s=>[s,-3.7,-1,'taxi'])})
// the part of that canopy on Station Road, and double lamps as high as a house instead of the usual ones; no kerb where it is all one floor
road.build({areas:['wynberg'],rows:[],paved:[[112,113,4,5,2]],pieces:[T_.roof(109,126.6,2.45,5.4,3.6,.34,0x9da2a5,{posts:[5,1],one:0,r:.12,post:0x34373a})]})
const LAMPS=[[44,-6],[74,-6],[101,-3.2],[150,-3],[177,-3]]
;(CITY.local||=[]).push((area,i,j,data)=>{if(area!=='wynberg'||i!==15||j!==19||data.stationLamps)return
 data.stationLamps=true;let open=([x,z])=>{let [s,d]=road.along(x,z);return s>34&&s<102&&abs(d)<3.4||s>123&&s<152&&d<0&&d>-3.4}
 data.lamps=(data.lamps||[]).filter(([x,z])=>{let [s,d]=road.along(x,z);return s<30||s>186||abs(d)>9})
 for(let [s,d] of LAMPS){let [x,z]=road.spot(s,d),[u,v]=road.spot(s,0);data.lamps.push([x,z,Math.atan2(u-x,v-z),10.6,2,true])}
 if(data.curbs)data.curbs=data.curbs.flatMap(c=>{let out=[],run=[];for(let q of c)if(open(q)){if(run.length>1)out.push(run);run=[]}else run.push(q);if(run.length>1)out.push(run);return out})})
}
