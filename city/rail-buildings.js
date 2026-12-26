'use strict'
// Buildings beside the railway, kept off the rails. Outlines on the map are up to two metres out, so trains ran through the
// walls of some. tools/rail_buildings.py works out which ones lose a strip (city/rail-buildings-data.js); this puts them into
// the squares as they load. Harfield Road Station is set out by hand. Loaded before city/trains.js, which draws the platforms.
if(CITY.rails){
const {cuts,through:sheds,walls:gone}=CITY.railBuildings,spot=p=>Math.round(p[0]*100)+','+Math.round(p[1]*100),CUT=new Map(cuts.map(([p,q])=>[spot(p),q])),GONE=new Set;for(let i=0;i<gone.length;i+=2)GONE.add(spot([gone[i],gone[i+1]]))
const size=p=>Math.abs(p.reduce((s,[a,b],i)=>{let [c,d]=p[(i+1)%p.length];return s+a*d-c*b},0)/2)
// a siding that runs through a building on the map stops at its wall
{let out=[],inShed=(x,z)=>sheds.some(p=>CITY.in(x,z,[p]))
 for(let [old,p] of CITY.rails.tracks){
  if(!p.some((q,i)=>i&&sheds.some(s=>s.some(c=>Math.hypot(c[0]-q[0],c[1]-q[1])<120)))){out.push([old,p]);continue}
  let run=[],end=()=>{let l=run.slice(1).reduce((s,q,i)=>s+Math.hypot(q[0]-run[i][0],q[1]-run[i][1]),0);if(l>6)out.push([old,run]);run=[]}
  p.forEach((q,i)=>{let a=p[i-1]||q,n=Math.max(1,Math.ceil(Math.hypot(q[0]-a[0],q[1]-a[1])));for(let k=i?1:n;k<=n;k++){let x=a[0]+(q[0]-a[0])*k/n,z=a[1]+(q[1]-a[1])*k/n;if(inShed(x,z))end();else run.push([x,z])}});end()}
 CITY.rails.tracks=out}

// ---------------------------------------------------------------- Harfield Road Station
// One platform between the two tracks, with the station's buildings in a row on it. On the map they stand two metres
// further east, over the track. Lengths and order are the map's, the looks are from Street View (2025).
const O=[7967.9,8020],U=[.4606,.8876],END=[-83,86],FLOOR=1.34,K=CITY.kit(O,U,{sparse:1})
const WHITE=0xdfe2e3,PLINTH=0x8f9496,BLUE=0x2c5c9c,TILES=0x8f7466,SHEET=0xb9bfc2,SLITS=[1.9,.5,1.9,2.4]
// [middle, length, width, eaves, roof, doors: side and place]
const HUTS=[[-49.9,14.6,5.8,3.1,'hip',TILES,[]],[-32.3,12.2,5.6,3.1,'hip',TILES,[['o-',-30]]],[-10.6,4.4,3.2,2.6,'flat',WHITE,[['o+',-10.6]]],[1.6,7.3,3.7,2.7,'flat',WHITE,[['o-',1]]],
 [17.6,21.5,6.2,3.2,'hip',TILES,[['o-',12],['o-',22],['o+',17]]],[36.1,13.3,6,3.1,'hip',TILES,[['o+',34]]],[55.3,5.7,4.4,2.7,'gable',SHEET,[['o-',55]]]]
const tracks=CITY.rails.ways.filter(w=>w[0]==="Simon's Town line").map(w=>w[2].map(q=>K.back(...q))).map(p=>p[0][0]>p.at(-1)[0]?[...p].reverse():p)
// how far across the frame each track lies at d, the western one first
const across=d=>tracks.map(p=>{let i=p.findIndex(q=>q[0]>=d),[a,b]=[p[i-1],p[i]];return a[1]+(b[1]-a[1])*(d-a[0])/(b[0]-a[0])}).sort((a,b)=>a-b)
const stops=[];for(let d=END[0];d<=END[1];d+=13)stops.push(d)
const HALF=1.72,[near,far]=[1,0].map(i=>stops.map(d=>K.at(d,across(d)[i]+(i?-HALF:HALF)).map(v=>+v.toFixed(2)))),island=[...near,...far.reverse()]
const at=CITY.rails.platforms.findIndex(p=>Math.hypot(p.reduce((s,q)=>s+q[0],0)/p.length-O[0],p.reduce((s,q)=>s+q[1],0)/p.length-O[1])<20)
if(at>=0)CITY.rails.platforms[at]=island
// the height of the line, as city/trains.js has it
const line=CITY.rails.bed,bedAt=(x,z)=>{let best=1e9,y=0;for(let i=1;i<line.length;i++){let [a,b,h]=line[i-1],[c,d,k]=line[i],t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2),0,1),q=(a+t*(c-a)-x)**2+(b+t*(d-b)-z)**2;if(q<best){best=q;y=h+t*(k-h)}}return Math.max(gnd(x,z),y)}
const middle=d=>{let [a,b]=across(d);return (a+b)/2}
const home=([d,l,w,h,roof,col,doors])=>{let o=middle(d);return K.rows({wings:[{floor:bedAt(...K.at(d,o))+FLOOR,r:[d-l/2,d+l/2,o-w/2,o+w/2],h,f:1,roof,pitch:.34,over:.5,col,wall:WHITE,base:PLINTH,win:l>5?SLITS:null,rim:.15,doors:doors.length?doors.map(([s,m])=>[s,m,1,2.1,BLUE,7]):undefined}]})}
const station=(x,z,r=0)=>{let [d,o]=K.back(x,z);if(d<END[0]-r||d>END[1]+r)return false;let [a,b]=across(clamp(d,END[0],END[1]));return o>a-r&&o<b+r}
// city/trains.js puts shelters and lamps down the middle of a platform; not where a building stands
const places=CITY.onPlatform // what the files of the stations have added so far
CITY.onPlatform=(x,z)=>{let [d,o]=K.back(x,z);return places?.(x,z)||Math.abs(o)<30&&HUTS.some(h=>Math.abs(d-h[0])<h[1]/2+6)||BARE.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)}
// Plumstead has one wide platform between its tracks, which the map draws as two strips with grass between them. There and in
// Wittebome the platforms are open to the sky but for what city/plumstead-stations.js puts on them
const BARE=[[7831,11750,95],[7930,10880,95]],strip=(x,z)=>CITY.rails.platforms.findIndex(p=>Math.hypot(p.reduce((s,q)=>s+q[0],0)/p.length-x,p.reduce((s,q)=>s+q[1],0)/p.length-z)<6)
{let a=strip(7831,11758),b=strip(7844,11736);if(a>=0&&b>=0&&a!==b){CITY.rails.platforms[a]=[[7848,11673.7],[7815.5,11828.4],[7825.6,11831.5],[7835.4,11783.5],[7845.9,11734.9],[7852.2,11703.4],[7853.8,11693.9],[7854.9,11686],[7856.3,11674.8]];CITY.rails.platforms.splice(b,1)}}
const mean=p=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length]

// The path from Foundry Road to the footbridge of Salt River station, and from there along its wall to the foot of the
// stairs, is kept clear of garden walls and bushes
const PATHS=[[[7371.5,1310.1],[7374.3,1302.8],[7387.8,1295.2],[7400,1296.6]],[[7385.6,1286.8],[7383.9,1296.8]]],WIDE=2
const onPath=(x,z)=>PATHS.some(p=>p.some(([a,b],i)=>{if(!i)return false;const [c,d]=p[i-1],t=clamp(((x-c)*(a-c)+(z-d)*(b-d))/((a-c)**2+(b-d)**2),0,1);return Math.hypot(c+(a-c)*t-x,d+(b-d)*t-z)<WIDE}))
const through=CITY.wayThrough;CITY.wayThrough=(x,z)=>through?.(x,z)||onPath(x,z)
// where garden walls would stand wrong: on the siding of a yard at Newlands brewery, and before the open front of Claremont station
const YARDS=[[7570,7598,6479,6498],[7560,7579,7180,7304]]

// Garden walls of houses beside the line, which on the map tables run on across it, stop short of it, where the
// fence of the railway stands
const CLEAR=5.5,cells=new Map(),cell=(x,z)=>Math.floor(x/20)+','+Math.floor(z/20)
const wide=new Set,area60=(x,z)=>Math.floor(x/60)*65536+Math.floor(z/60) // where the line is not far off, for a quick look
for(const [,p] of CITY.rails.tracks)for(let i=1;i<p.length;i++){const [a,b]=[p[i-1],p[i]],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/30);for(let k=0;k<=n;k++)for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)wide.add(area60(a[0]+(b[0]-a[0])*k/n+u*60,a[1]+(b[1]-a[1])*k/n+v*60))}
for(const [,p] of CITY.rails.tracks)for(let i=1;i<p.length;i++){const [a,b]=[p[i-1],p[i]],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5));for(let k=0;k<=n;k++){const q=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],c=cell(...q);if(!cells.has(c))cells.set(c,[]);cells.get(c).push(q)}}
const fences=new Map();for(const [,l] of CITY.railFences||[])for(let i=1;i<l.length;i++){const [a,b]=[l[i-1],l[i]],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/10),got=new Set();for(let k=0;k<=n;k++)got.add(cell(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n));for(const c of got){if(!fences.has(c))fences.set(c,[]);fences.get(c).push([a,b])}}
const crosses=(p,q)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const [a,b] of fences.get(cell(p[0]+i*20,p[1]+j*20))||[]){const e=[q[0]-p[0],q[1]-p[1]],f=[b[0]-a[0],b[1]-a[1]],D=e[0]*f[1]-e[1]*f[0];if(Math.abs(D)<1e-6)continue
  const t=((a[0]-p[0])*f[1]-(a[1]-p[1])*f[0])/D,u=((a[0]-p[0])*e[1]-(a[1]-p[1])*e[0])/D;if(t>=0&&t<=1&&u>=0&&u<=1)return true}return false}
// Where a train would touch something: within m metres of the middle of a track. Houses keep their porches, balconies and
// awnings out of it, see room() in index.html, and no garden bush grows there
CITY.onRails=(x,z,m=2)=>{if(!wide.has(area60(x,z)))return false;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const q of cells.get(cell(x+i*20,z+j*20))||[])if((q[0]-x)**2+(q[1]-z)**2<m*m)return true;return false}
// The stairs from the footbridge at Salt River station end two metres from its wall, so that people can get on to them
const flight=CITY.rails.foot.find(([,p,stair])=>stair&&Math.hypot(p.at(-1)[0]-7384.89,p.at(-1)[1]-1286.55)<.1);if(flight)flight[1].splice(-1,1,[7386.71,1287.1,0])
// where the stairs and ramps of a station come down, less than a person's height and a bush above the ground
const treads=CITY.rails.foot.flatMap(([w,p])=>p.slice(1).flatMap((b,i)=>{const a=p[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]))||1;return Array.from({length:n+1},(_,k)=>a.map((v,j)=>v+(b[j]-v)*k/n)).filter(([x,z,y])=>y-gnd(x,z)<2.6).map(([x,z])=>[x,z,w/2+1.1])}))
const stays=CITY.bushStays;CITY.bushStays=(x,z,cover)=>stays(x,z,cover)&&!(wide.has(area60(x,z))&&(CITY.onRails(x,z,3.4)||onPath(x,z)||treads.some(([a,b,r])=>Math.hypot(a-x,b-z)<r)))
// on the line, or between it and its fence: from the track outwards the spot comes before a fence
const onLine=(x,z)=>{let best=14,to=null;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const q of cells.get(cell(x+i*20,z+j*20))||[]){const d=Math.hypot(q[0]-x,q[1]-z);if(d<best){best=d;to=q}}
 if(!to)return false;if(best<CLEAR)return true
 return !crosses([x,z],to)&&crosses([x,z],[x+(x-to[0])*8/best,z+(z-to[1])*8/best])}
// and city/walls.js, which joins loose ends, doesn't join them across it
const join=CITY.joinWalls,mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
CITY.joinWalls=function*(...list){
 const got=yield* join(...list)
 // where the wall would meet the railway's fence, from 4 m before the cut to 4 m beyond it
 const meets=(w,L,t)=>{let best=null;const u=[(w.b[0]-w.a[0])/L,(w.b[1]-w.a[1])/L]
  for(const [,l] of CITY.railFences||[])for(let i=1;i<l.length;i++){const [p,q]=[l[i-1],l[i]];if(Math.min(p[0],q[0])>Math.max(w.a[0],w.b[0])+1||Math.max(p[0],q[0])<Math.min(w.a[0],w.b[0])-1||Math.min(p[1],q[1])>Math.max(w.a[1],w.b[1])+1||Math.max(p[1],q[1])<Math.min(w.a[1],w.b[1])-1)continue
   const e=[q[0]-p[0],q[1]-p[1]],D=u[0]*e[1]-u[1]*e[0];if(Math.abs(D)<1e-6)continue
   const d=((p[0]-w.a[0])*e[1]-(p[1]-w.a[1])*e[0])/D,k=((p[0]-w.a[0])*u[1]-(p[1]-w.a[1])*u[0])/D;if(k>=0&&k<=1&&d>=0&&d<=L&&Math.abs(d-t)<(best===null?4:Math.abs(best-t)))best=d}
  return best??t}
 // and where it doesn't, the way from the cut end to the nearest point of that fence
 const close=(p,w)=>{let best=14,to=null;for(const [,l] of CITY.railFences||[])for(let i=1;i<l.length;i++){const [a,b]=[l[i-1],l[i]],D=(b[0]-a[0])**2+(b[1]-a[1])**2;if(!D)continue
   const q=mix(a,b,clamp(((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/D,0,1)),d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<best){best=d;to=q}}
  return to&&best>.15?[{...w,a:p,b:to,posts:3}]:[]}
 const trim=w=>{if(!wide.has(area60(...w.a))&&!wide.has(area60(...w.b)))return [w];const L=Math.hypot(w.b[0]-w.a[0],w.b[1]-w.a[1]),n=Math.max(1,Math.ceil(L/.4)),on=Array.from({length:n+1},(_,i)=>onLine(...mix(w.a,w.b,i/n)));if(!on.includes(true))return [w];if(w.gate)return []
  const out=[];for(let i=0,j;i<=n;i=j+1){j=i;if(on[i])continue;while(j<n&&!on[j+1])j++
   const s=i?meets(w,L,i*L/n):0,e=j<n?meets(w,L,j*L/n):L;if(e-s>.8)out.push({...w,a:mix(w.a,w.b,s/L),b:mix(w.a,w.b,e/L),posts:(i?1:w.posts&1)|(j<n?2:w.posts&2)},...(i?close(mix(w.a,w.b,s/L),w):[]),...(j<n?close(mix(w.a,w.b,e/L),w):[]))}
  return out}
 const runs=[];let n=0;for(const w of got.runs){runs.push(...trim(w));if(++n%100===0)yield}
 got.runs=runs;got.gates=got.gates.filter(w=>trim(w).length);return got}

CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 for(let b of data.B){let q=CUT.get(spot(b[2][0]));if(q){if(!b[6]&&spot(q[0])!==spot(b[2][0]))b[6]=b[2][0];b[2]=q;b[1]=Math.round(size(q))}else if(q===0)b.gone=1}
 data.B=data.B.filter(b=>!b.gone)
 if(data.walls)data.walls=data.walls.filter(([x,z])=>!GONE.has(spot([x,z]))&&!YARDS.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)&&!(Math.abs(x-7376.5)<4.6&&Math.abs(z-1302)<3))
 if(Math.abs(O[0]-(i+.5)*500)>400||Math.abs(O[1]-(j+.5)*500)>400||data.harfield)return
 // each in the place of the old one in the table, because the plain boxes of the far view go by that order
 data.harfield=true;data.B=data.B.flatMap(b=>{let m=mean(b[2]),h;if(!station(...m))return [b];h=HUTS.find(h=>Math.abs(h[0]-K.back(...m)[0])<4);return h?home(h):[]})
 for(let k of ['walls','trees','cars','things'])if(data[k])data[k]=data[k].filter(r=>!station(r[0],r[1],2))})
}
