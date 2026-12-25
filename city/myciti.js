// MyCiTi buses: the bus, the streets each route runs along, and the stops. city/traffic.js drives them with the cars.
// The streets were picked by hand after looking at the City of Cape Town's "MyCiTi Bus Routes" map
// (citymaps.capetown.gov.za, looked up December 2026); no route lines are copied here. The stops come from
// city/myciti-stops.js, which tools/myciti.py makes from OpenStreetMap.
'use strict'
{
const BLUE=0x1f4fae,RED=0xc4232b,WHITE=0xffffff,GREY=0x9aa1a6 // the livery
// Each route: what its sign says, and its streets by part of the map, because street names come back in other suburbs.
// 105 is left out: with cars parked on both sides, High Level Road is too narrow here for a bus to pass another car.
const ROUTES=[
 ['104  Sea Point – Civic Centre',{old:['Beach Road','Dock Road','Granger Bay Boulevard'],bantry:['Beach Road'],waterfront:['Dock Road','Breakwater Boulevard','South Arm Road','Granger Bay Road'],
  bowl:['Walter Sisulu Avenue','D.F. Malan Street','Dock Road','Hertzog Boulevard','Heerengracht Street']}],
 ['108  Hout Bay – Adderley',{old:['Main Road','Regent Road','Somerset Road'],bantry:['Victoria Road','Regent Road','Queens Road'],camps:['Victoria Road'],bowl:['Somerset Road','Riebeek Street','Adderley Street']}],
 ['109  Hout Bay – Adderley',{old:['Main Road','Regent Road','Somerset Road'],bantry:['Victoria Road','Regent Road','Queens Road'],camps:['Victoria Road'],bowl:['Somerset Road','Riebeek Street','Adderley Street']}],
 ['106  Camps Bay – Civic Centre',{camps:['Camps Bay Drive','Geneva Drive','Victoria Road','Argyle Street','Tree Road'],
  bowl:['Kloof Nek Road','Camps Bay Drive','Kloof Street','New Church Street','Long Street','Loop Street','Wale Street','Adderley Street','Hertzog Boulevard','Heerengracht Street']}],
 ['101  Vredehoek – Civic Centre',{bowl:['Loop Street','Orange Street','Annandale Street','Mill Street','Buitenkant Street','Upper Buitenkant Street','Upper Mill Street','Gardenia Avenue','Upper Maynard Street','Saint James Street',
  'Highlands Avenue','Davenport Road','Noordelik Avenue','Exner Avenue','Derry Street','Lower Plein Street','Darling Street','Adderley Street','Riebeek Street','Strand Street','Hertzog Boulevard','Heerengracht Street']}],
 ['103  Oranjezicht – Civic Centre',{bowl:['Upper Orange Street','Molteno Road','Chesterfield Road','Montrose Avenue','Marmion Road','Camp Street','Hof Street','Annandale Street','Mill Street','Buitenkant Street','Lower Plein Street',
  'Darling Street','Adderley Street','Strand Street','Hertzog Boulevard','Heerengracht Street']}],
 ['113  Upper Kloof – Waterfront',{old:['Portswood Road','Helen Suzman Boulevard'],waterfront:['Breakwater Boulevard','Dock Road','Portswood Road','Helen Suzman Boulevard'],
  bowl:['Kloof Street','Hans Strijdom Avenue','Adderley Street','Wale Street','Loop Street','Long Street','Lower Plein Street','Helen Suzman Boulevard','Darling Street','Strand Street','Bellevue Street','Constantia Road','Port Road']}],
 ['102  Salt River – Civic Centre',{bowl:['Hanover Street','Darling Street','Adderley Street','Hertzog Boulevard','Heerengracht Street'],
  woodstock:['Hanover Street','Roodebloem Road','Upper Roodebloem Road','Salt River Road','Albert Road','Foundry Road','Malta Road','Coronation Road','Rhodes Avenue','Upper Mountain Road','Victoria Road','Voortrekker Road']}]]
const OFTEN=.04,APART=170 // share of the vehicles on a route's streets, and the least distance between two buses in metres
const PATIENCE=12,AGAIN=90 // seconds until a bus sets out for somebody waiting at a stop, and until the one after it
const DWELL=[6,10] // seconds at a stop
const NARROW=7 // no buses on streets narrower than this

// ---------------------------------------------------------------- the routes on the lanes of city/traffic.js
// l.bus of a lane is a sum of 2 to the power of the routes that use it.
function plan(lanes){
 const known=new Map(),mark=(id,area,name)=>{let sum=0;ROUTES.forEach(([,by],i)=>{if(by[area]?.includes(name))sum+=2**i});if(sum)known.set(id,sum)}
 R.forEach(([n],i)=>mark(i,'old',n));for(let a of CITY.areas)a.R.forEach(([n],i)=>mark(1e5+a.firstStreet+i,a.name,n))
 const wide=l=>l.e.o.w>=NARROW
 for(let l of lanes)l.bus=wide(l)&&!l.e.o.deck?known.get(l.id)||0:0
 // Where a route's lane leads to no other lane of it, over a nameless piece or at the end of the line, the shortest
 // way back to the route is added, so that a bus never gets lost.
 for(let i=0;i<ROUTES.length;i++){
  let bit=2**i
  for(let round=0,again=true;again&&round<60;round++){
   again=false
   for(let l of lanes){
    if(!(l.bus&bit)||l.gate||l.next.some(n=>n.to.bus&bit))continue
    let from=new Map(),far=new Map([[l,0]]),open=[l],found=null
    while(open.length&&!found){
     let k=open.reduce((a,b)=>far.get(b)<far.get(a)?b:a);open.splice(open.indexOf(k),1)
     if(k!==l&&k.bus&bit){found=k;break}
     for(let {to} of k.next){let d=far.get(k)+(to.bus&bit?0:to.e.length);if(wide(to)&&!to.e.o.deck&&d<350&&!(far.get(to)<=d)){if(!far.has(to))open.push(to);far.set(to,d);from.set(to,k);if(!open.includes(to))open.push(to)}}}
    if(found)for(let k=from.get(found);k&&k!==l;k=from.get(k))k.bus|=bit
    else l.bus&=~bit
    again=true}}}}
// Whoever waits on foot beside a stop gets a bus soon: the next vehicle to set out on a street from which one of the
// routes leads there is a bus, and it takes that way.
let wait={stop:null,since:0},sent=null
function waiting(){
 let q=walk&&CITY.myciti.find(q=>hypot(q[0]-person.x,q[1]-person.z)<14)||null
 if(q!==wait.stop)wait={stop:q,since:robotTime}
 return q&&robotTime-wait.since>PATIENCE?q:null}
const callsAt=(l,q)=>l.lane&&l.live&&(l.halts??=halts(l)).some(s=>{let p=l.lane.reduce((a,b)=>Math.abs(b.s-s-nose)<Math.abs(a.s-s-nose)?b:a);return hypot(p.x-q[0],p.z-q[1])<14})
function wayTo(l,q){ // {tag, lanes} from this lane to the stop, over one route
 for(let tag=0;tag<ROUTES.length;tag++)if(l.bus&2**tag){
  let from=new Map([[l,null]]),row=[l]
  for(let hops=0;hops<24&&row.length;hops++){let next=[]
   for(let a of row)for(let {to:b} of a.next)if(b.bus&2**tag&&!from.has(b)){from.set(b,a);next.push(b)
    if(callsAt(b,q)){let lanes=new Set();for(let c=b;c;c=from.get(c))lanes.add(c);return {tag,lanes}}}
   row=next}}
 return null}
// the kind of a moving car, or a bus where one is due
function moving(kind,l,n){
 sent=null;if(!l.bus)return kind
 let q=waiting();if(q&&(sent=wayTo(l,q))){wait.since=robotTime+AGAIN;return 'bus'}
 if((n*.618033989+hash(l.id,l.dir*5+1))%1>=OFTEN)return kind
 let {x,z}=l.lane[l.lane.length>>1];return vehicles.some(o=>o.kind==='bus'&&hypot(o.x-x,o.z-z)<APART)?kind:'bus'}
const routeOf=(l,n)=>{if(sent)return sent.tag;let all=ROUTES.map((_,i)=>i).filter(i=>l.bus&2**i);return all[n%all.length]}
// what a bus may turn into next: its own route, or at worst another one
function ways(o,links){let way=o.due&&links.filter(k=>o.due.has(k.to));if(way?.length)return way;let own=links.filter(k=>k.to.bus&2**o.tag&&k.turn<2.8);if(own.length)return own;let any=links.filter(k=>k.to.bus);return any.length?any:links}

// ---------------------------------------------------------------- calling at the stops
const nose=2.35 // the middle of the open door is this far in front of the middle of the bus
// where on a lane the middle of a bus stands at each stop beside it, clear of the crossings
function halts(l){
 let out=[]
 for(let [x,z] of CITY.myciti){
  let best=null,near=12;for(let q of l.lane){let d=hypot(q.x-x,q.z-z);if(d<near){near=d;best=q}}
  if(!best||(x-best.x)*cos(best.h)-(z-best.z)*sin(best.h)<.8)continue // it stands on the left
  let s=clamp(best.s-nose,5,l.total-5),busy=s=>l.zones.some(q=>!q.zone.wide&&s>q.a-3&&s<q.b+1)
  for(let d=0;d<30&&busy(s);d+=2)s=clamp(s-2,5,l.total-5)
  if(l.total>14&&!busy(s)&&!out.some(q=>Math.abs(q-s)<40))out.push(s)}
 return out.sort((a,b)=>a-b)}
// how far a bus may go before its next stop; it also opens and shuts the door
function call(o,dt){
 let gap=1e3,off=-o.s;o.run[3]=clamp(o.run[3]+(o.dwell>.6&&o.dwell<o.stay-1.6?dt:-dt)/1.1,0,1)
 for(let l of o.path){
  if(off>70)break
  if(l.bus&&l.live)for(let s of l.halts??=halts(l)){
   let d=off+s,key=l.id+' '+l.dir+' '+Math.round(s);if(d<-1||o.served===key||d>70||d<1&&o.calling!==key&&o.speed>2)continue
   if(o.calling!==key){if(d<o.speed*o.speed/6)continue;o.calling=key;o.dwell=0;o.stay=DWELL[0]+(DWELL[1]-DWELL[0])*Math.random()}
   if(d<.6&&o.speed<.3){o.dwell+=dt;o.wait=0;if(o.dwell>o.stay){o.served=key;o.dwell=0;continue}}
   return Math.max(0,d)}
  off+=l.total}
 o.dwell=0;return o.run[3]>.02?0:gap}

// ---------------------------------------------------------------- the stops
const mapped=CITY.myciti.map(q=>[q[0],q[1]])
const isStop=(x,z)=>mapped.some(q=>hypot(q[0]-x,q[1]-z)<3) // these take the place of the plain sign there

// the sign, and both halves of the shelter behind it, each with the room it takes, for CITY.clearPosts: no tree grows there
CITY.stopPosts=near=>CITY.myciti.filter((q,n)=>near(mapped[n])).flatMap(q=>{
 let e=CITY.kerbside('myciti',q[0],q[1],{shelter:!!q[3]});if(!e)return []
 let {x,z,r,shelter}=e,to=(a,b,room)=>[x+a*sin(r)+b*cos(r),z+a*cos(r)-b*sin(r),room],set=Math.max(0,.5-roadAt(x,z)[0])
 return [to(0,set+.3,.4),...(shelter?[to(-1.2,set+1.65,.9),to(-3.2,set+1.65,.9)]:[])]})
// at: where CITY.kerbside has put it, with r along the road and the kerb on the left. row: its entry in CITY.myciti
function drawStop({x,z,r,shelter},row){
 if(row){row[0]=x;row[1]=z} // the buses call where it stands
 let [d,road]=roadAt(x,z);if(!road)return
 let to=(a,b)=>[x+a*sin(r)+b*cos(r),z+a*cos(r)-b*sin(r)],block=(c,a,b,y,w,h,l)=>{let [X,Z]=to(a,b);box(c,X,y,Z,w,h,l,0,r)}
 let set=Math.max(0,.5-d) // stops drawn on the road itself move on to the pavement
 // the sign: a white board between two leaning red posts
 {let [X,Z]=to(0,set+.3);toppling('stop',X,Z,()=>{let at=(c,b,y,w,h,l,tilt=0)=>{let [u,v]=to(0,set+.3+b);box(c,u,y,v,w,h,l,0,r,tilt)}
  at(RED,-.24,1.62,.09,3.25,.09,.05);at(RED,.24,1.55,.09,3.1,.09,-.03);at(0xeeeeea,0,2.1,.36,1.9,.05);at(BLUE,0,2.72,.26,.44,.06);at(0xeeeeea,0,2.76,.17,.16,.07);at(BLUE,0,1.85,.1,.8,.06)
  furniture.push([X,Z,X,Z,.25,false])})}
 if(!shelter)return
 let b0=set+1.05,free=[-3.9,-2,0].every(a=>{let [u,v]=to(a,b0+1.3);return !houseAt(u,v)&&roadAt(u,v)[0]>.6});if(!free)return
 for(let a of [-3.8,-.6])for(let b of [b0,b0+1.2])block(0x34393d,a,b,1.2,.08,2.4,.08)
 block(0xc9cccb,-2.2,b0+.5,2.47,1.9,.07,4);block(0x34393d,-2.2,b0-.43,2.42,.06,.14,4)
 block(0x8fa6b0,-2.2,b0+1.22,1.35,.03,1.7,3.1);block(BLUE,-2.2,b0+1.19,1.4,.03,1.5,1);block(0xdfe5e6,-2.2,b0+1.17,1.3,.03,1.1,.84)
 block(0x34393d,-3.8,b0+.6,1.3,1.2,2,.1);block(0x3f7fb5,-3.8,b0+.6,1.35,1,1.7,.13);block(0xeeeeea,-3.8,b0+.6,1.9,.8,.2,.14) // the end wall, with a poster
 block(0x3c4448,-2.2,b0+.95,.46,.36,.06,2.4);for(let a of [-3,-1.4])block(0x3c4448,a,b0+.95,.22,.08,.44,.08)
 let [A,B]=to(-3.8,b0+1.2),[U,V]=to(-.6,b0+1.2);furniture.push([A,B,U,V,.1,false])}
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 CITY.myciti.forEach((row,n)=>{let [x,z]=mapped[n];if(Math.floor(x/500)===i&&Math.floor(z/500)===j)(data.things??=[]).push([x,z,0,'myciti',row])})})
const drawOld=()=>{for(let row of CITY.myciti)if(!CITY.has(row[0],row[1])&&inside(row[0],row[1],perimeter)){let e=CITY.kerbside('myciti',row[0],row[1],{solids:furniture,shelter:!!row[3]});if(e)drawStop(e,row)}}

// ---------------------------------------------------------------- the bus
// An Optare Solo SR, the 9 m bus of these routes: 8.9 m long, 2.507 m wide and 2.775 m high, with the front wheels right at
// the nose, 0.815 m behind it, and the doors behind them, on both sides. Colours and lettering are kept plain.
const shape={half:[1.26,4.47],axles:[-3.635,2.138],wheel:.44,ball:5}
const signs=(g,Y,H)=>{ // a row of the sheet for each route, then the name on the side
 ROUTES.forEach(([s],i)=>{let y=Y+i*56;g.fillStyle='#0b0c0d';g.fillRect(0,y,512,56);g.fillStyle='#ffab1a';g.textAlign='center';g.font='bold 40px Arial';g.fillText(s,256,y+38,496)})
 let y=Y+8*56;g.fillStyle='#f0f0ec';g.fillRect(0,y,512,H);g.fillStyle='#1d4f91';g.font='bold 118px Arial';g.fillText('MyCiTi',256,y+106,470)}
function build(level){
 let k=kit(),fine=level===2,n=(a,b,c)=>[c,b,a][level],{axles,wheel:r}=shape,low=.27,arch=r+.07,TOP=2.6,lift=[.03,.012,.006][level],DARK=0x101214
 let wide=through([[.27,1.2],[.5,1.248],[.9,1.2535],[1.5,1.24],[2.1,1.19],[2.6,1.08]]),front=through([[.27,-4.38],[.5,-4.44],[.9,-4.45],[1.3,-4.39],[2,-4.17],[2.6,-3.92]]),rear=through([[.27,4.38],[.5,4.45],[1.4,4.45],[2.2,4.38],[2.6,4.28]])
 let cf=.32,cr=.2,za=-3.9
 // s runs from the middle of the nose (0) round the corner (1 to 2), along the side (2 to 3), round to the middle of the tail (5)
 let wall=(s,y,out=0)=>{
  let w=wide(y)+out,f=front(y)-out,b=rear(y)+out,A=f+.45,B=b-.35,x,z
  if(s<1){x=(w-cf)*s;z=f+.1*(x/w)**2}else if(s<2){let t=(s-1)*PI/2,c=.1*((w-cf)/w)**2;x=w-cf+cf*sin(t);z=A-(A-f-c)*cos(t)}else if(s<3){x=w;z=A+(B-A)*(s-2)}
  else if(s<4){let t=(s-3)*PI/2;x=w-cr+cr*cos(t);z=B+(b-B)*sin(t)}else{x=(w-cr)*(5-s);z=b}
  return [x,y,z]}
 let sideAt=(z,y=1)=>{let A=front(y)+.45,B=rear(y)-.35;return 2+clamp((z-A)/(B-A),0,1)}
 let normal=(s,y)=>{let f=facing(wall,s,y),[x,,z]=wall(s,y);return f[0]*x+f[2]*(z-clamp(z,-3.4,3.6))<0?f.map(v=>-v):f}
 // side: 0 for both sides alike, or the one that is being built, -1 left and 1 right, as the doors are not opposite each other
 let side=0,flip=q=>[q[0]*side,q[1],q[2]]
 let skin=(name,color,F,us,vs,o={})=>side?k.skin(name,color,(u,v)=>flip(F(u,v)),us,vs,{...o,both:false,N:o.N&&((u,v)=>flip(o.N(u,v)))}):k.skin(name,color,F,us,vs,o)
 // a patch of the shell between the heights a and b, from s to t
 let patch=(name,color,s,t,a,b,nx,ny,o=lift,both=true)=>skin(name,color,(u,v)=>wall(u,v,o),span(s,t,nx),span(a,b,ny),{both,N:normal})
 // the lower body, with the arches cut out, then the pillars and the plain band over the windows
 let zs=[...span(za,axles[0]-arch,n(3,2,1))].filter(z=>z<axles[0]-arch+1e-6)
 zs=[...span(0,PI,n(18,10,5)).map(t=>axles[0]-(arch-1e-4)*cos(t)),...span(axles[0]+arch,axles[1]-arch,n(10,4,1)),...span(0,PI,n(18,10,5)).map(t=>axles[1]-(arch-1e-4)*cos(t)),...span(axles[1]+arch,4.05,n(4,2,1))]
 zs=zs.filter((z,i)=>z>front(1)+.45&&(!i||z-zs[i-1]>1e-3))
 let foot=z=>{for(let c of axles)if(Math.abs(z-c)<arch)return Math.max(low,r+Math.sqrt(arch*arch-(z-c)**2));return low}
 let columns=[...span(0,1,n(6,3,1)),...span(1,2,n(8,4,2)).slice(1),...zs.map(z=>sideAt(z)),...span(3,4,n(7,4,1)),...span(4,5,n(6,3,1)).slice(1)].filter((s,i,l)=>!i||s-l[i-1]>1e-4)
 let zAt=s=>wall(s,1)[2],BELT=1.12
 // blue along the bottom, and white above a red line that dips under the windscreen and again beside the door
 const DOORS={'-1':[-2.86,-1.62],1:[.35,1.55]},S_=z=>sideAt(z,1.7),shin=s=>s>1&&s<3?foot(zAt(s)):low,N=(s,v)=>normal(s,low+(BELT-low)*v)
 let line=s=>{if(s<2)return .8+.27*ease(s/1.6);let z=zAt(s),[a,b]=DOORS[side];return side<0?z<(a+b)/2?1.07:.74+.38*ease((z+.3)/1.9):z>(a+b)/2?BELT:.74+.33*ease((-.3-z)/2)}
 for(side of [-1,1]){
  let edge=s=>Math.max(shin(s),Math.min(BELT,line(s))),end=sideAt(side<0?1.6:.35)
  skin('paint',BLUE,(s,v)=>wall(s,shin(s)+(edge(s)-shin(s))*v),columns,span(0,1,n(5,3,1)),{N});skin('paint',WHITE,(s,v)=>wall(s,edge(s)+(BELT-edge(s))*v),columns,span(0,1,n(5,3,1)),{N})
  skin('paint',RED,(s,v)=>wall(s,edge(s)-.06+.06*v,lift*1.4),[...span(0,2,n(16,8,4)),...span(2,end,n(24,10,5)).slice(1)],[0,1],{N})
  // the yellow line along the sill
  if(level)for(let [a,b] of [[axles[0]+arch+.05,axles[1]-arch-.05],[axles[1]+arch+.05,4]])patch('trim',0xd9a514,sideAt(a),sideAt(b),.33,.365,3,1,lift)}
 side=0
 // the glass: clear beside the player and dark further off. Posts, doors and the rear panel stay solid
 const HIGH=2.28,POSTS={'-1':[-2.86,-1.62,-.42,.9,2.2,3.45],1:[-2.86,-1.7,-.6,.35,1.55,2.5,3.45]},glass=(s,t,a,b,both=true)=>fine?patch('glass',0x26343a,s,t,a,b,6,4,.002,both):patch('gloss',DARK,s,t,a,b,n(6,4,3),n(3,2,1),0,both)
 // over the windows: black under a thin white edge, then pale, and red round the tail
 {let a=1.78,b=S_(2.3),c=S_(2.75);patch('trim',DARK,0,b,HIGH,TOP-.07,n(30,14,7),2,0);patch('paint',WHITE,0,b,TOP-.07,TOP,n(30,14,7),1,0)
  patch('paint',GREY,b,c,HIGH,TOP,2,1,0);patch('paint',RED,c,5,HIGH,TOP,n(16,8,5),2,0)
  patch('paint',WHITE,a,a+.2,BELT-.1,TOP-.02,2,n(6,4,2),lift)}
 patch('trim',DARK,0,3,HIGH-.03,HIGH+.02,n(40,20,10),1,.003)
 glass(0,1.75,BELT-.12,HIGH-.02) // windscreen
 patch('trim',DARK,0,1.78,BELT-.16,BELT-.1,n(14,8,3),1,.006)
 patch('trim',DARK,1.75,S_(-3.62),BELT,HIGH,2,3,0);glass(S_(-3.62),S_(-2.91),BELT,HIGH)
 for(side of [-1,1]){let posts=POSTS[side]
  posts.forEach((a,i)=>{let b=posts[i+1];patch('trim',DARK,S_(a-.05),S_(a+.05),BELT,HIGH,1,3,0)
   if(b&&a!==DOORS[side][0])glass(S_(a+.05),S_(b-.05),BELT,HIGH)})}
 side=0
 // the blue corner behind the last window, and the back with its own window
 patch('paint',BLUE,S_(3.5),3,BELT,HIGH,2,3,0);patch('paint',BLUE,3,5,BELT,HIGH,n(12,6,3),n(4,2,1),0);patch('gloss',DARK,4.12,5,1.5,2.2,n(5,3,1),2,lift*3)
 // roof, with the air conditioner on it
 k.skin('paint',WHITE,(s,t)=>{let [x,,z]=wall(s,TOP);return [x*(1-t),TOP+.175*(1-(1-Math.min(1,t*2.4))**2),z*(1-.3*t)]},span(0,5,n(40,20,10)),[0,...span(.03,.42,n(6,3,1)),1],{from:[0,1,0]})
 k.solid('trim',0xe2e4e4,new T.BoxGeometry(1.5,.16,1.7),0,TOP+.22,-1.2);if(level)k.solid('trim',GREY,new T.BoxGeometry(1.1,.05,1.2),0,TOP+.32,-1.2)
 // wheel arches, floor and wheels
 for(let c of axles){
  k.skin('cloth',0x08090a,(t,x)=>[x,r+(arch-.004)*sin(t),c-(arch-.004)*cos(t)],span(-.3,PI+.3,n(18,8,4)),[.8,1.2],{N:t=>[0,-sin(t),cos(t)],from:[1,r,c],inward:true});k.solid('cloth',0x08090a,new T.CircleGeometry(arch+.02,n(18,10,6)),.8,r,c,0,PI/2,0,true)}
 k.solid('cloth',0x0a0b0c,new T.BoxGeometry(1.6,.06,8.4),0,low+.04,0);k.solid('cloth',0x0a0b0c,new T.BoxGeometry(2.36,.05,axles[1]-axles[0]-2*arch),0,low+.04,(axles[0]+axles[1])/2)
 for(let c of axles)for(let s of [-1,1]){
  let was=Object.fromEntries(Object.entries(k.bins).map(([name,b])=>[name,b.p.length/3])),x=s*1.08,rim=(name,color,pts)=>k.solid(name,color,new T.LatheGeometry(pts.map(q=>new T.Vector2(...q)),n(28,14,8)),x,r,c,0,s<0?PI:0,-PI/2)
  rim('tyre',0x151515,[[r*.6,-.12],[r*.96,-.12],[r,-.08],[r,.08],[r*.96,.12],[r*.6,.1]]);rim('alloy',0xb4b8bb,[[r*.62,.1],[r*.56,.06],[r*.3,.05],[r*.26,.12],[0,.13]])
  if(fine)for(let i=0;i<8;i++)k.solid('trim',0x26292b,new T.CircleGeometry(.022,8),x+s*.062,r+r*.44*cos(i*PI/4),c+r*.44*sin(i*PI/4),0,s*PI/2)
  for(let [name,b] of Object.entries(k.bins)){b.hub??=[];for(let i=was[name]||0;i<b.p.length/3;i++)b.hub[i]=c}}
 // the doors: two leaves behind the front wheel on the left, for the stops, which slide apart, with the dark way in behind them,
 // and two ahead of the back wheel on the right, for the stations in the middle of the road
 for(side of [-1,1]){let [a,b]=DOORS[side].map((z,i)=>z+(i?-.05:.05)),m=(a+b)/2,B=.36,H=2.24,leaf=(tag,p,q)=>{
   patch('door'+tag,DARK,sideAt(p),sideAt(q),B,H,1,n(12,6,1),lift*3);patch('pane'+tag,0x1b262b,sideAt(p+.07),sideAt(q-.07),B+.12,H-.1,1,n(12,6,1),lift*4)}
  patch('cloth',0x07090a,sideAt(a),sideAt(b),B,H,2,n(12,6,1),lift*2.2);leaf('A',a,m-.008);leaf('B',m+.008,b)}
 side=0
 // lamps, plates, signs and mirrors
 patch('gloss',level?0x7b8388:0xd4dade,.7,1.7,.63,.85,n(8,5,2),1,lift*1.6);for(let [a,b] of [[.78,.95],[1,1.22]])patch('head',level?WHITE:0xd4dade,a,b,.67,.81,2,1,lift*2.4)
 patch('tail',0x8d0d0b,3.35,4.15,.75,1.2,n(5,3,1),1,lift*2);if(level)patch('gloss',0xc9cfd1,3.45,4.1,.93,1,3,1,lift*2.6)
 let flat=(name,at,y,w,h,back,o)=>{let z=wall(back?5:0,y)[2],slant=back?0:Math.atan2(front(y+h/2)-front(y-h/2),h);k.solid(name,WHITE,new T.PlaneGeometry(w,h),at,y,z+(back?o:-o),back?0:slant,back?0:PI)}
 if(level){flat('plate',0,.5,.5,.11,false,.03);flat('plate',0,.62,.5,.11,true,.03);k.solid('trim',DARK,new T.BoxGeometry(1.7,.3,.05),0,2.42,wall(0,2.42)[2]+.02,.36);flat('sign',0,2.42,1.56,.24,false,.045)}
 if(level){k.rod('trim',DARK,[[1,2.3,-4],[1.36,2.28,-4.3],[1.4,2.05,-4.36]],.02,true,6);k.solid('trim',DARK,new T.BoxGeometry(.2,.36,.1),1.4,1.9,-4.36,0,0,0,true)}
 if(level){ // the name on both sides, under the windows
  let [X,Y,U,V]=CITY.buses.name,m=n(8,4,1),w=.95,h=.26,y0=.815
  for(let side of [1,-1]){let p=[],q=[],t=[],ix=[],z0=side<0?-.5:-.2
   for(let i=0;i<=m;i++)for(let j of [0,1]){let z=z0+(i/m-.5)*w,y=y0+j*h,s=sideAt(z),f=normal(s,y),o=wall(s,y,lift*2.2),u=side>0?1-i/m:i/m;p.push([o[0]*side,o[1],o[2]]);q.push([f[0]*side,f[1],f[2]]);t.push([(X+U*u)/512,1-(Y+V*(1-j))/PLATES]);if(i&&j){let l=p.length-1;ix.push(l,l-1,l-2,l-1,l-3,l-2)}}
   k.twice('decal',WHITE,p,q,ix,false,t)}}
 if(fine){ // seats, the driver and a few passengers
  let seat=(x,z,y=.5)=>{k.solid('cloth',0x23406b,new T.BoxGeometry(.44,.1,.42),x,y+.4,z);k.solid('cloth',0x23406b,new T.BoxGeometry(.44,.62,.09),x,y+.75,z+.24)}
  let sitter=(x,z,y,shirt,skin)=>{let ball=(c,Y,dz,a,b,d)=>{let g=new T.SphereGeometry(1,8,6);g.scale(a,b,d);g.computeVertexNormals();k.solid('cloth',c,g,x,y+Y,z+dz)};ball(shirt,.74,.05,.2,.32,.14);ball(skin,1.2,.05,.08,.115,.095);ball(0x0c0a09,1.24,.075,.088,.09,.095);ball(0x20242a,.5,-.1,.19,.09,.28)}
  k.solid('cloth',0x3a3e42,new T.BoxGeometry(2.2,.05,7.6),0,.42,0);k.solid('cloth',0x141517,new T.BoxGeometry(2.1,.5,.35),0,.95,-3.75)
  k.solid('trim',DARK,new T.TorusGeometry(.23,.018,6,20),.6,1.2,-3.5,-.7);seat(.6,-2.95,.55);sitter(.6,-2.95,.55,0x24406e,0x4a2a1a)
  for(let i=0;i<5;i++)for(let x of i===2?[-.98,-.52]:[-.98,-.52,.52,.98])seat(x,-.9+i*.95,i>2?.8:.5)
  ;[[-.98,-.9,.5,0x9c3a33,0x5b3422],[.98,.05,.5,0x4c7a5a,0x8a5a3c],[-.52,1,.5,0xc9b28a,0x4a2a1a],[.52,1.95,.8,0x33373a,0xc99a7a],[-.98,2.9,.8,0x7a5a8c,0x6d432c],[.98,2.9,.8,0xd8d8d2,0x5b3422]].forEach(q=>sitter(...q))
  for(let z of [-1.55,1.4])k.rod('chrome',0xe0b020,[[.3,.45,z],[.3,2.5,z]],.018,true,6)}
 // the roof is highest over the door and falls away in one sweep towards the tail
 for(let b of Object.values(k.bins))for(let i=1;i<b.p.length;i+=3)b.p[i]-=.26*Math.max(0,b.p[i]-1.7)*ease((b.p[i+1]+1.6)/3.6)
 return {bins:k.bins}}
CITY.buses={due:()=>{let way=sent?.lanes;sent=null;return way},plan,moving,routeOf,ways,halts,call,isStop,drawOld,drawStop,shape,build,signs,name:[0,0,512,140],routes:ROUTES}
}
