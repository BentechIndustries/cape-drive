'use strict'
// The public flights of steps between the streets. city/flights.js has the lines from the map (tools/public_steps.py), and
// CITY.stairs in city/stairs.js lays them on the ground: those of a square when it loads, after the streets modelled by hand
// (CITY.tile in city/city.js), those of Sea Point and Green Point with the garden walls there (index.html). They stop short of
// streets and of houses. Whatever a rule has put in the way makes room, from the first step to the last and on to the kerb:
// trees and bushes, garden walls, lamps, signs and parked cars here, gates and shrubs through CITY.wayThrough.
// tools/check_steps.js walks up every one of them, and on to the street.
{
const {rows,links,at}=CITY.flights,made=CITY.flights.laid=[],cells=new Map(),squares=new Set(),CELL=16
const TALL=1.4 // metres to climb from which a flight gets a handrail where the map says nothing about one
const WOOD=[0x8d7658,0x6f5b45,0x7c674e,8],EARTH=[0x9d8c70,0x75593f,0x75593f,8],METAL=[0x73787a,0x5d6264,0x6b7072,8]
// Along the Atlantic coast the public steps are concrete between low plastered walls, as at Florida Steps and Clifton Steps
const COAST=['camps','bantry','bakoven','victoria','llandudno'],PLASTER=[0xb8b1a3,0x979084,0xd6cebd,8]
// Flights that end below a raised road, and climb on to it: the end on the map, the edge of the road there, and its height.
// The road leaves its side wall open for them (CITY.deckGaps, city/city.js)
const RAISED=[[7883.2,4454.5,7885.7,4455.1,16.87]] // from the College of Music up to Baxter Road
for(let [x,z,u,v] of RAISED){let r=rows.find(r=>r.at(-2)===x&&r.at(-1)===z);if(r)r.splice(-2,2,u,v);(CITY.deckGaps??=[]).push([u,v,1.6])}
const raise=line=>{let [x,z]=line.at(-1),q=RAISED.find(q=>Math.hypot(q[2]-x,q[3]-z)<.6);if(!q)return line
 let [a,b]=line.at(-2),l=Math.hypot(x-a,z-b),t=Math.max(0,l-3.2)/l,k=[a+(x-a)*t,b+(z-b)*t];return [...line.slice(0,-1),[...k,gnd(...k)],[x,z,q[4]]]} // the last metres are built up
const pairs=(r,i=0)=>{let l=[];for(;i<r.length;i+=2)l.push([r[i],r[i+1]]);return l},lines=rows.map(r=>pairs(r,3))
const AHEAD=1.6,LINK=.95 // metres kept free beyond the last step, which stops short of the pavement, and to each side of a link
const longer=([a,b,...more])=>{let l=Math.hypot(a[0]-b[0],a[1]-b[1])||1;return [[a[0]+(a[0]-b[0])/l*AHEAD,a[1]+(a[1]-b[1])/l*AHEAD],a,b,...more]}
const kept=[...lines.map(l=>longer(longer(l).reverse()).reverse()),...links.map(l=>pairs(l))],wide=k=>rows[k]?rows[k][0]/2:LINK
const around=(l,m)=>{let xs=l.map(p=>p[0]),zs=l.map(p=>p[1]);return [Math.min(...xs)-m,Math.min(...zs)-m,Math.max(...xs)+m,Math.max(...zs)+m]}
const boxes=lines.map((l,k)=>around(l,rows[k][0]/2+3)),meet=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1]
const cell=(x,z)=>Math.floor(x/CELL)*65536+Math.floor(z/CELL)
kept.map((l,k)=>around(l,wide(k)+2)).forEach(([x0,z0,x1,z1],k)=>{for(let x=Math.floor(x0/CELL);x<=x1/CELL;x++)for(let z=Math.floor(z0/CELL);z<=z1/CELL;z++){let c=x*65536+z;if(!cells.has(c))cells.set(c,[]);cells.get(c).push(k)}})
for(let name of Object.keys(at))squares.add(name.slice(name.indexOf('/')+1))
for(let l of kept)for(let [x,z] of l)squares.add(Math.floor(x/500)+'_'+Math.floor(z/500))
const off=(l,x,z)=>{let best=1e9;for(let i=1;i<l.length;i++){let [a,b]=l[i-1],[c,d]=l[i],u=c-a,v=d-b,t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));best=Math.min(best,Math.hypot(x-a-u*t,z-b-v*t))}return best}
// is this on a flight of steps or on the way from there to the street, or within m metres of it?
const on=CITY.onSteps=(x,z,m=0)=>!!cells.get(cell(x,z))?.some(k=>off(kept[k],x,z)<=wide(k)+m)
CITY.wayThrough=(x,z)=>on(x,z,.35)
// the stretches of a line that are clear of streets and houses, as far as the edge of the game, where nobody gets through
function clearOf(line,half,houses){
 let along=[0];for(let i=1;i<line.length;i++)along.push(along[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]))
 let L=along.at(-1),n=Math.ceil(L/.25),parts=[],from=-1
 let spot=s=>{let i=1;while(i<along.length-1&&along[i]<s)i++;let [a,b]=line[i-1],[c,d]=line[i],l=along[i]-along[i-1]||1,t=(s-along[i-1])/l;return [a+(c-a)*t,b+(d-b)*t,(b-d)/l,(c-a)/l]}
 let past=line.some(p=>!inside(...p,perimeter)),within=s=>[-.6,0,.6].every(k=>{let [x,z]=spot(clamp(s+k,0,L));return inside(x,z,perimeter)})
 let free=s=>{let [x,z,u,v]=spot(s);return roadAt(x,z)[0]>.15&&(!past||within(s))&&![0,-half,half].some(o=>houses.some(p=>inside(x+u*o,z+v*o,p)))}
 for(let i=0;i<=n;i++){let ok=free(L*i/n);if(ok&&from<0)from=L*i/n
  if(from>=0&&(!ok||i===n)){let to=L*(ok?i:i-1)/n;if(to-from>=2)parts.push([spot(from),...line.filter((_,j)=>along[j]>from+.1&&along[j]<to-.1),spot(to)].map(q=>[q[0],q[1]]));from=-1}}
 return parts}
function flight(k,area,B){ // laid once: the floors that it adds for feet and wheels stay
 if(made[k])return made[k]
 let [width,look,rail]=rows[k],houses=B.filter(b=>b[5]!=='roof'&&meet(around(b[2],0),boxes[k])).map(b=>b[2]),joins=boxes.flatMap((b,j)=>j!==k&&meet(b,boxes[k])?[j]:[])
 made[k]=clearOf(lines[k],width/2,houses).map(line=>{
  let rise=(raise(line).at(-1)[2]??gnd(...line.at(-1)))-gnd(...line[0]),pick=hash(...line[0]),coast=COAST.includes(area),side=pick*7%1<.5?'left':'right'
  // the map has left and right along the line, CITY.stairs as seen going up
  let hold=rail==='b'?'both':rail==='l'||rail==='r'?rail==='l'===rise>=0?'left':'right':rail==='m'?width>1.5?'middle':side:rail==='y'||!rail&&Math.abs(rise)>TALL?width>=2.4||width>1.8&&pick<.25?'middle':side:undefined
  return Object.assign(CITY.stairs(raise(line),width,{rail:hold,look:{wood:WOOD,earth:EARTH,metal:METAL}[look]||(look||!coast?look||'concrete':PLASTER),kerb:look==='wood'||look==='metal'||look==='earth'?0:coast?.3:.12,
   least:line.every(p=>CITY.median(...p))?.5:.1, // where the game's ground is flat there are no steps, and a slab would lie about. On the divider of a road it needs more
   open:joins.length?(x,z)=>joins.some(j=>off(lines[j],x,z)<rows[j][0]/2-.05):undefined}),{line})})
 for(let s of made[k])CITY.flights.banks?.get(lines[k][0].join())?.(s) // earth against its sides
 return made[k]}
CITY.publicSteps=(area,i,j,data)=>{
 if(!squares.has(i+'_'+j))return
 for(let k of at[area+'/'+i+'_'+j]||[])for(let s of flight(k,area,data.B))(data.local??=[]).push(...s.local.filter(([x,z])=>Math.floor(x/500)===i&&Math.floor(z/500)===j))
 if(data.trees)data.trees=data.trees.filter(([x,z,kind,,w=1])=>!on(x,z,kind===CITY.kinds.BUSH?w/2+.1:.4))
 if(data.walls)data.walls=data.walls.filter(([x,z,r])=>![-1.2,-.6,0,.6,1.2].some(t=>on(x+t*sin(r),z+t*cos(r),.35))) // a stretch is 2.4 m long
 for(let [name,m] of [['lamps',.4],['signs',.4],['signals',.4],['things',.5],['cars',1.3]])if(data[name])data[name]=data[name].filter(q=>!on(q[0],q[1],m))}
// Sea Point and Green Point: drawn at once, with everything else that is there from the start
CITY.firstSteps=B=>{for(let k of at.core||[])for(let s of flight(k,'core',B))for(let [,,,draw] of s.local)draw()}
}
