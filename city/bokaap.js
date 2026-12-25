// Bo-Kaap: rows of flat-roofed houses, each painted its own bright colour, with a white cornice and a raised stoep.
// Outlines come from the map. The houses listed by hand have the colours and storeys they had in Street View in September
// 2026, which was only looked at. The rest get a colour by rule from the same range. Murals and shop signs are left out.
(()=>{
const inside=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const AREA=[[2566,522],[2664,500],[2650,440],[2690,395],[2790,290],[2900,215],[2985,262],[3040,300],[2985,372],[2880,482],[2806,566],[2838,640],[2790,690],[2735,745],[2560,590]]
const WHITE=0xf4f2ec,GREY=0x6f7276
const BLUE=0x3f8fc9,PINK=0xe58bab,YELLOW=0xf7cc1e,GREEN=0x1f9e4c,AQUA=0x5dbfc4,ORANGE=0xf57a14,CORAL=0xee5534,PURPLE=0x7a2c62,VIOLET=0x5c55a8,LIME=0x8ccf4a,SAGE=0x8dba9b,PERIWINKLE=0x8aa6dd,TURQUOISE=0x2f9fb4,ROSE=0xf0aebb
const PAINTS=[BLUE,PINK,YELLOW,GREEN,AQUA,ORANGE,CORAL,PURPLE,VIOLET,LIME,SAGE,PERIWINKLE,TURQUOISE,ROSE,0xf0e6cf,0xefeee9,0xe9b56a,0xc9405a]
// the middle of the outline, colour, storeys, trim
const KNOWN=[
 // Wale Street, the south side, going up from the grey house below Van der Meulen Street
 [2729,577,GREY],[2723,561,BLUE],[2718,556.5,SAGE],[2711,551,YELLOW],[2709,546.5,YELLOW],[2703.5,542,PINK,2,GREY],[2697,538,BLUE],[2692.5,534,PINK],[2688,530,AQUA,2],[2683.5,526,0x7fa08c],[2678.5,521,0xf5cb55],[2674,513.5,VIOLET],[2668,511,0x8e3f86],
 // the north side, going up from the corner of Rose Street
 [2778,562,CORAL],[2740,538,TURQUOISE],[2734,536,GREEN],[2718,515,GREEN],[2713,518.5,GREEN],[2705,505.5,0xf0b6a2,2],[2695,500,CORAL],[2689.5,493.5,0x4c7a3a,2],
 // Rose Street, between Helliger Lane and Church Street, and the dark green house past it
 [2805,532,ORANGE],[2814,525,SAGE],[2820,520,YELLOW],[2829,508,0x1f4a48,2,0xe9b7bf],
 // Chiappini Street
 [2807,455,PURPLE],[2801,464,PERIWINKLE],[2795,473.5,LIME,2],[2788,445,ROSE,2],[2776,455,0xd98a4a,2]]
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||i<5||i>6||j<0||j>1)return
 let mid=b=>{let n=b[2].length;return [b[2].reduce((s,q)=>s+q[0],0)/n,b[2].reduce((s,q)=>s+q[1],0)/n]}
 let paint=(b,wall,floors,trim=WHITE)=>{b[0]=floors;b.mid=mid(b);b.wall=b.paint=wall;delete b.roof
  b.front={look:'main',floors,high:floors>1?3.4:3.9,wall,trim,flat:true,brick:false,kind:4,bay:3,frac:.36,sill:.75,head:2.75,dark:0,rails:false,shops:false,top:.75,cornice:.36,terrace:true}}
 let plain=data.B.filter(b=>!b.front&&!b.draw&&b[5]!=='roof')
 for(let [x,z,wall,floors=1,trim] of KNOWN){
  let away=b=>{let [u,v]=mid(b);return hypot(u-x,v-z)},b=plain.find(b=>inside(x,z,b[2]))||plain.filter(b=>away(b)<3).sort((a,b)=>away(a)-away(b))[0]
  if(b)paint(b,wall,floors,trim)}
 for(let b of data.B){
  if(b.front||b.draw||b[5]==='roof')continue
  let [x,z]=mid(b)
  if(b[1]<26||b[1]>330||b[0]>2||b[3]||!inside(x,z,AREA)||!/^(yes|house|residential|terrace)$/.test(b[5]))continue
  // no two neighbours alike: the next free colour among the houses close by
  let near=data.B.filter(o=>o.front?.terrace&&hypot(o.mid[0]-x,o.mid[1]-z)<13).map(o=>o.wall),at=Math.floor(hash(x,z)*PAINTS.length)
  while(near.includes(PAINTS[at])&&near.length<PAINTS.length)at=(at+5)%PAINTS.length
  paint(b,PAINTS[at],b[0]||1)}
 // the Shafee mosque on Chiappini Street: pale pink under a red roof, with a round white minaret
 let hall=data.B.find(b=>inside(2752,470,b[2]))
 if(hall&&!hall.front){hall[0]=2;hall.wall=hall.paint=0xf0d9cf;hall.roof=0xa8432f
  hall.front={look:'flats',floors:2,high:3.4,wall:0xf0d9cf,trim:WHITE,roof:0xa8432f,brick:false,kind:1,bay:3.6,frac:.36,rails:false,shops:false}}
 if(i===5&&j===0)(data.local??=[]).push([2754,480,30,()=>{
  let y=gnd(2754,480);CITY.mason.level(y)
  CITY.mason.turned('trim',2754,480,[[1.9,-1],[1.9,8],[2.3,8],[2.3,8.5],[1.7,8.5],[1.7,10.4],[2,10.4],[2,10.9],[1.2,10.9],[1.2,12.8]],20,WHITE,8)
  CITY.mason.turned('trim',2754,480,[[1.45,12.8],[.05,14.9]],20,0x59606a,11)}])
})
})()
