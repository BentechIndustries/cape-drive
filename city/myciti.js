// MyCiTi buses: the bus, the streets each route runs along, and the stops. city/traffic.js drives them with the cars.
// The streets were picked by hand after looking at the City of Cape Town's "MyCiTi Bus Routes" map
// (citymaps.capetown.gov.za, looked up December 2026); no route lines are copied here. The stops come from
// city/myciti-stops.js, which tools/myciti.py makes from OpenStreetMap.
'use strict'
{
const BLUE=0x1f4fae,RED=0xc4232b,WHITE=0xffffff,GREY=0x9aa1a6 // the livery
// Each route: what its sign says, its streets by part of the map, because street names come back in other suburbs, and
// where its two ends are, in the order of the sign.
// 105 is left out: with cars parked on both sides, High Level Road is too narrow here for a bus to pass another car.
const ROUTES=[
 ['104  Sea Point – Civic Centre',{old:['Beach Road','Dock Road','Granger Bay Boulevard'],bantry:['Beach Road'],waterfront:['Dock Road','Breakwater Boulevard','South Arm Road','Granger Bay Road'],
  bowl:['Walter Sisulu Avenue','D.F. Malan Street','Dock Road','Hertzog Boulevard','Heerengracht Street']},[[-560,630],[3900,330]]],
 ['108  Hout Bay – Adderley',{old:['Main Road','Regent Road','Somerset Road'],bantry:['Victoria Road','Regent Road','Queens Road'],camps:['Victoria Road'],victoria:['Victoria Road'],llandudno:['Victoria Road'],bowl:['Somerset Road','Riebeek Street','Adderley Street']},[[-3230,10860],[3350,870]]],
 ['109  Hout Bay – Adderley',{old:['Main Road','Regent Road','Somerset Road'],bantry:['Victoria Road','Regent Road','Queens Road'],camps:['Victoria Road'],victoria:['Victoria Road'],llandudno:['Victoria Road'],bowl:['Somerset Road','Riebeek Street','Adderley Street']},[[-3230,10860],[3350,870]]],
 ['106  Camps Bay – Civic Centre',{camps:['Camps Bay Drive','Geneva Drive','Victoria Road','Argyle Street','Tree Road'],
  bowl:['Kloof Nek Road','Camps Bay Drive','Kloof Street','New Church Street','Long Street','Loop Street','Wale Street','Adderley Street','Hertzog Boulevard','Heerengracht Street']},[[-620,3830],[3900,330]]],
 ['101  Vredehoek – Civic Centre',{bowl:['Loop Street','Orange Street','Annandale Street','Mill Street','Buitenkant Street','Upper Buitenkant Street','Upper Mill Street','Gardenia Avenue','Upper Maynard Street','Saint James Street',
  'Highlands Avenue','Davenport Road','Noordelik Avenue','Exner Avenue','Derry Street','Lower Plein Street','Darling Street','Adderley Street','Riebeek Street','Strand Street','Hertzog Boulevard','Heerengracht Street']},[[3350,2850],[3900,330]]],
 ['103  Oranjezicht – Civic Centre',{bowl:['Upper Orange Street','Molteno Road','Chesterfield Road','Montrose Avenue','Marmion Road','Camp Street','Hof Street','Annandale Street','Mill Street','Buitenkant Street','Lower Plein Street',
  'Darling Street','Adderley Street','Strand Street','Hertzog Boulevard','Heerengracht Street']},[[2250,3150],[3900,330]]],
 ['113  Upper Kloof – Waterfront',{old:['Portswood Road','Helen Suzman Boulevard'],waterfront:['Breakwater Boulevard','Dock Road','Portswood Road','Helen Suzman Boulevard'],
  bowl:['Kloof Street','Hans Strijdom Avenue','Adderley Street','Wale Street','Loop Street','Long Street','Lower Plein Street','Helen Suzman Boulevard','Darling Street','Strand Street','Bellevue Street','Constantia Road','Port Road']},[[1350,2380],[2950,-1300]]],
 ['102  Salt River – Civic Centre',{bowl:['Hanover Street','Darling Street','Adderley Street','Hertzog Boulevard','Heerengracht Street'],
  woodstock:['Hanover Street','Roodebloem Road','Upper Roodebloem Road','Salt River Road','Albert Road','Foundry Road','Malta Road','Coronation Road','Rhodes Avenue','Upper Mountain Road','Victoria Road','Voortrekker Road']},[[7100,1700],[3900,330]]]]
const OFTEN=.04,APART=170 // share of the vehicles on a route's streets, and the least distance between two buses in metres
const PATIENCE=12,AGAIN=90 // seconds until a bus sets out for somebody waiting at a stop, and until the one after it
const DWELL=[6,10] // seconds at a stop
const NARROW=7 // no buses on streets narrower than this

// ---------------------------------------------------------------- the routes on the lanes of city/traffic.js
// l.bus of a lane is a sum of 2 to the power of the routes that use it, l.line of those whose own street it is.
function plan(lanes){
 const known=new Map(),mark=(id,area,name)=>{let sum=0;ROUTES.forEach(([,by],i)=>{if(by[area]?.includes(name))sum+=2**i});if(sum)known.set(id,sum)}
 R.forEach(([n],i)=>mark(i,'old',n));for(let a of CITY.areas)a.R.forEach(([n],i)=>mark(1e5+a.firstStreet+i,a.name,n))
 const wide=l=>l.e.o.w>=NARROW
 for(let l of lanes)l.bus=l.line=wide(l)&&!l.e.o.deck?known.get(l.id)||0:0
 // A bus drives to one end of its route and then to the other. l.way holds, for each route and end, how far that still is.
 // The streets of a route do not always join up, so the way there may use others, at three times their length; those
 // then belong to the route as well.
 const into=new Map(lanes.map(l=>[l,[]])),facing=(p,q)=>Math.atan2(q[0]-p[0],q[1]-p[1]);for(let l of lanes)l.way={}
 for(let l of lanes){let p=l.e.p,a=l.dir>0?facing(p.at(-2),p.at(-1)):facing(p[1],p[0])
  for(let {to:m} of l.next)if(wide(m)&&!m.e.o.deck){let q=m.e.p,b=m.dir>0?facing(q[0],q[1]):facing(q.at(-1),q.at(-2));into.get(m).push([l,Math.abs(Math.atan2(sin(b-a),cos(b-a)))>2.8?600:0])}}
 // the ways of route i that lead to one of these lanes, back to the first lane that will do
 const waysTo=(i,ends,done=()=>false)=>{
  let far=new Map(),next=new Map(),astray=new Map(),rows=[] // the lanes by how far they are, in metres
  let reach=(l,d,n)=>{if(!(far.get(l)<=d)){far.set(l,d);next.set(l,n);astray.set(l,n?astray.get(n)+(n.bus&2**i?0:n.e.length):0);(rows[d]??=[]).push(l)}}
  for(let l of ends)reach(l,0,null)
  for(let d=0;d<rows.length;d++)for(let l of rows[d]||[])if(far.get(l)===d){
   if(done(l))return {next,first:l}
   for(let [k,turn] of into.get(l))if(wide(k)&&!k.e.o.deck)reach(k,d+turn+Math.ceil(l.e.length)*(l.bus&2**i?1:3),l)}
  return {far,next,astray}}
 ROUTES.forEach((route,i)=>{
  let own=lanes.filter(l=>l.bus&2**i),ends=[];if(!own.length)return
  let to=route[2].map(([x,z])=>{let off=l=>hypot(l.end.x-x,l.end.z-z),near=Math.min(...own.map(off)),last=own.filter(l=>off(l)<near+60);ends.push(...last);return waysTo(i,last)})
  for(let l of own)if(to.some(t=>!(t.astray.get(l)<4500))){l.bus&=~(2**i);l.line&=~(2**i)} // no way back from here, or only a long one over other streets
  own=new Set(own.filter(l=>l.bus&2**i));for(let {next} of to)for(let l of own)for(let k=next.get(l);k&&!own.has(k);k=next.get(k))k.bus|=2**i
  // Its buses don't get into every street of theirs that way. One that is sent for somebody has to, so there is a way there too.
  let led=new Set(),follow=l=>{for(let row=[l];row.length;){let a=row.pop();if(led.has(a))continue;led.add(a);for(let {to:b} of a.next)if(b.bus&2**i)row.push(b)}}
  ends.forEach(follow);for(let l of own)if(!led.has(l)){let {first,next}=waysTo(i,[l],k=>led.has(k));if(first){for(let k=first;k;k=next.get(k))k.bus|=2**i;for(let k of first.next)if(k.to.bus&2**i)follow(k.to)}}
  for(let l of lanes)if(l.bus&2**i)l.way[i]=to.map(t=>t.far.get(l)??1e9)})}
// Whoever waits on foot beside a stop gets a bus soon.
let wait={stop:null,since:0,look:0,none:false,bus:null},sent=null // none: no bus calls there. bus: the last one that set out to them
function waiting(){
 let q=walk&&CITY.myciti.find(q=>hypot(q[0]-person.x,q[1]-person.z)<14)||null
 if(q!==wait.stop)wait={stop:q,since:robotTime,look:robotTime+1.5,none:false,bus:null}
 if(wait.bus?.gone&&wait.bus.due){wait.bus=null;wait.since=robotTime-PATIENCE-1} // it never got here: the next one sets out at once
 if(q&&robotTime>wait.look){wait.look=robotTime+3;wait.none=!berths(q).size}
 return q&&robotTime-wait.since>PATIENCE?q:null}
// Where on which lanes a bus stands at this stop: on its own side of the road, unless no bus has come there for a while
function berths(q){
 let all=[];for(let l of CITY.traffic.lanes)if(l.bus&&l.live&&l.lane.some(p=>hypot(p.x-q[0],p.z-q[1])<16))for(let s of l.halts??=halts(l)){let p=CITY.traffic.locate(l,s+nose);if(l.calls[s]===q||hypot(p.x-q[0],p.z-q[1])<14)all.push([l,s])}
 let own=all.filter(([l,s])=>l.calls[s]===q);return new Map(own.length&&robotTime-wait.since<PATIENCE+60?own:all)}
// A bus sets out to them where they can't see it, on the shortest way that keeps to streets with traffic: on any other it
// would be gone before it arrived. place: puts a vehicle so many metres along a lane, if there is room. far: from this
// distance they may come and go
function send(place,far){
 let q=waiting(),open=[],seen=ROUTES.map(()=>new Set());if(!q||wait.bus?.due&&!wait.bus.gone&&robotTime-wait.since<PATIENCE+60)return // it is still on its way
 let start=(l,s,tag,lanes)=>{sent={tag,lanes};let o=place(l,s);sent=null;if(o){wait.since=robotTime+AGAIN;wait.bus=o}return o}
 for(let [l,s] of berths(q))ROUTES.forEach((_,tag)=>{if(l.bus&2**tag)open.push([4*toDoor(q,l,s),l,s,tag,[l]])})
 while(open.length){ // from the stop backwards, the nearest first
  let near=open.reduce((a,b)=>b[0]<a[0]?b:a),[d,l,end,tag,lanes]=near;open.splice(open.indexOf(near),1);if(seen[tag].has(l))continue;seen[tag].add(l)
  for(let i=l.lane.length;i--;){let {s,x,z}=l.lane[i];if(s<end-9&&hypot(x-person.x,z-person.z)>far&&start(l,s,tag,lanes))return}
  if(l.start.gate){if(start(l,0,tag,lanes))return}
  else if(l.tail.live)for(let a of l.tail.in)if(a.live&&a.bus&2**tag&&a.next.some(k=>k.to===l))open.push([d+end+(a.e===l.e?600:0),a,a.total,tag,[a,...lanes]])}}
// the kind of a moving car, or a bus where one is due
function moving(kind,l,n,s){
 if(sent)return 'bus';if(!l.line||(n*.618033989+hash(l.id,l.dir*5+1))%1>=OFTEN)return kind
 let {x,z}=CITY.traffic.locate(l,s);return vehicles.some(o=>o.kind==='bus'&&hypot(o.x-x,o.z-z)<APART)?kind:'bus'}
const routeOf=(l,n)=>{if(sent)return sent.tag;let all=ROUTES.map((_,i)=>i).filter(i=>l.bus&2**i);return all[n%all.length]}
// The end of its route that a bus in this street is facing: the one it would not have to turn round for.
function faces(tag,l){
 let back=l?.head.out.find(m=>m.e===l.e),detour=[0,1].map(end=>{let far=l?.way?.[tag]?.[end]??1e9;return far-(back?.way?.[tag]?.[end]??far)})
 return detour[1]<detour[0]?1:0}
// Which street a bus turns into next: the shortest way to the end of its route that it is making for, and there it turns
// round. A bus that somebody is waiting for goes by their stop first.
function ways(o,links){
 let at=o.due?o.due.indexOf(links[0]?.from):-1,way=links.filter(k=>at>=0&&k.to===o.due[at+1]);if(way.length)return way
 let left=(k,end=o.goal)=>k.to.way?.[o.tag]?.[end]??1e9,near=(...end)=>Math.min(...links.map(k=>left(k,...end)))
 if(o.goal===undefined||o.due){o.goal=faces(o.tag,links[0]?.to);o.due=null}
 if(near()<1)o.turn=true;else if(o.turn){o.turn=false;o.goal=1-o.goal}
 let least=near();if(least<1e9)return links.filter(k=>left(k)===least)
 let any=links.filter(k=>k.to.bus);return any.length?any:links}

// ---------------------------------------------------------------- calling at the stops
const nose=2.35 // the middle of the open door is this far in front of the middle of the bus
// where on a lane the middle of a bus stands at each stop beside it, with the door just before the sign and clear of the crossings
function halts(l){
 let out=[];l.calls={}
 for(let stop of CITY.myciti){
  let [x,z]=stop,best=null,near=12;for(let q of l.lane){let d=hypot(q.x-x,q.z-z);if(d<near){near=d;best=q}}
  if(!best||(x-best.x)*cos(best.h)-(z-best.z)*sin(best.h)<.8)continue // it stands on the left
  let s=clamp(best.s-nose-1.1,5,l.total-5),busy=s=>l.zones.some(q=>!q.zone.wide&&s>q.a-3&&s<q.b+1)
  for(let d=0;d<30&&busy(s);d+=2)s=clamp(s-2,5,l.total-5)
  if(l.total>14&&!busy(s)&&!out.some(q=>Math.abs(q-s)<(l.calls[q][2]===stop[2]?12:40))){out.push(s);l.calls[s]=stop}}
 return out.sort((a,b)=>a-b)}
const toDoor=(q,l,s)=>{let p=CITY.traffic.locate(l,s+nose);return hypot(p.x-q[0],p.z-q[1])} // metres from the sign of stop q
// A sign beside a crossing has a place for the bus before it and one after it: is there a closer one than this on its way?
const closer=(o,l,s)=>o.path.slice(o.path.indexOf(l)+1).some(m=>m.bus&&m.live&&(m.halts??=halts(m)).some(t=>m.calls[t]===l.calls[s]&&toDoor(l.calls[s],m,t)<toDoor(l.calls[s],l,s)))
// ---------------------------------------------------------------- with the player on board
// The bus the player is in, looked up once a frame before the traffic moves. To everybody else on the road they are not
// there: city/traffic.js, city/riders.js and city/response.js.
let riding=null
const parting=[] // cars that fade away because they held it up
function look(dt){
 waiting();let was=riding;riding=aboard()||(walk&&!mall?.on?busAt(person.x,onfoot.hero.y,person.z):null);if(was&&was!==riding)was.wasOn=robotTime
 for(let i=parting.length;i--;){let c=parting[i];c.going-=dt/.7;if(c.gone||c.going<=0){parting.splice(i,1);if(!c.gone)CITY.traffic.remove(c)}}
 return riding}
// It never stands still for good. After so many seconds what the player left in the road is put beside it, then the cars that
// hold it up go, then it drives on past whatever is left (o.push, for city/traffic.js), and in the end it opens the door.
const HOLDUP=[4,10,16,23]
function unstick(o,dt){
 if(o.push>0)o.push-=dt
 if(o.speed>2)o.stuck=0
 if(o.speed>.3||o.dwell>0||o.let>0||o.edge)return
 let red=false,d=-o.s;for(let l of o.path){if(d>60)break;for(let q of l.stops||[])if(q.light.phase&&d+q.s>0&&d+q.s<60)red=true;d+=l.total}
 let was=o.stuck||0,now=o.stuck=was+(red?dt/5:dt),at=t=>was<t&&now>=t,[own_,others,past,open]=HOLDUP // a red light is no reason to worry
 if(at(own_)||at(others))clearRoad(o)
 if(at(others)||at(past)){
  let u=sin(o.r),w=cos(o.r),same=new Set(o.holds.flatMap(z=>z.zone.in.map(h=>h.o)))
  for(let c of vehicles){if(c===o||c.going)continue
   let dx=c.x-o.x,dz=c.z-o.z,on=dx*u+dz*w,off=Math.abs(dx*w-dz*u);if((on>0&&on<24&&off<7||same.has(c)&&hypot(dx,dz)<40)&&(c.speed<.5||at(past))){c.going=1;parting.push(c)}}}
 if(at(past))o.push=6
 if(at(open)){o.let=LETS;o.stuck=0}}
// How near the middle of a car is to the line the bus follows when it holds it up, as in avoid() of city/traffic.js. One that
// stands at the kerb or in a parking bay beside the road is further off, and stays where the player left it
const BLOCKS=2.4
// The cars the player left in the way go to the nearest place where nobody has to pass, if possible with nothing in between.
// far: how far ahead of the bus. hidden: only those that are out of the player's sight
function clearRoad(o,far=50,hidden=false){
 let way=[],d=-o.s,u=sin(o.r),w=cos(o.r),eye=cam.position,look=hidden&&cam.getWorldDirection(new T.Vector3());for(let l of o.path){for(let p of l.lane||[])if(d+p.s>0&&d+p.s<far)way.push(p);d+=l.total}
 let mine={x:pos.x,z:pos.z,y:ride.y},all=[...CITY.garage.blocks,...CITY.carjack.state().phase==='idle'?[mine]:[]]
 for(let q of all){
  let dx=q.x-o.x,dz=q.z-o.z,on=dx*u+dz*w;if(Math.abs(q.y-o.matrix[13])>3||!(on>0&&on<13&&Math.abs(dx*w-dz*u)<BLOCKS)&&!way.some(p=>{let e=q.x-p.x,f=q.z-p.z,s=sin(p.h),c=cos(p.h);return Math.abs(e*c-f*s)<BLOCKS&&Math.abs(e*s+f*c)<3}))continue
  if(hidden&&(q.x-eye.x)*look.x+(q.z-eye.z)*look.z>.4*hypot(q.x-eye.x,q.z-eye.z))continue
  as(q.y,()=>CITY.garage.shift(q===mine?null:q,()=>roomBeside(q,all)))}}
function roomBeside(q,all){
 let near=[],best=1e9,h=0,add=l=>{for(let p of l.lane||[]){let d=hypot(p.x-q.x,p.z-q.z);if(d<45)near.push(p);if(d<best){best=d;h=p.h}}}
 for(let l of CITY.traffic.lanes)if(l.live){add(l);for(let k of l.links||[])add(k)}
 for(let width of [.9,.25,0])for(let r=1.5;r<40;r+=.75)for(let i=0;i<20;i++){
  let t=h+PI/2+(i%2?-1:1)*Math.ceil(i/2)*PI/10,x=q.x+r*sin(t),z=q.z+r*cos(t) // to the left first
  if(near.some(p=>hypot(p.x-x,p.z-z)<2.75)||!onfoot.inBounds(x,z)||houseAt(x,z)||all.some(b=>b!==q&&hypot(b.x-x,b.z-z)<4.5))continue
  if(Math.abs(footing(x,z)-q.y)<2.5&&!fixedCarHit(x,z,h+PI)&&!trafficHit(x,z,h+PI)&&(!width||clearPath(q.x,q.z,x,z,width)===1))return [x,z,h]}
 return null}
// how far a bus may go before its next stop; it also opens and shuts the door
// Seconds: how long it waits for somebody who stays in the doorway, how long for people at one stop in all, and how long
// it lets the player off between two stops, or on when they come to its shut door
const DOORWAY=2.5,KEEPS=15,LETS=9
function call(o,dt){
 let gap=1e3,off=-o.s,wish=boarding(o),still=o.speed<.3,here=false
 if(riding===o)unstick(o,dt)
 else{
  // the player waits at its next stop, and has left a car where it can't get past: that goes to the kerb, while they look away if possible
  let was=o.stuck||0;o.stuck=still&&!o.dwell&&!(o.let>0)&&wait.stop&&o.next===wait.stop[2]?was+dt:0
  if(o.stuck>5&&Math.floor(o.stuck)>Math.floor(was))clearRoad(o,75,o.stuck<12)
  if(o.stuck>2){let [a,b,c]=own(o,person.x,onfoot.hero.y,person.z);here=Math.abs(a)<2.2&&Math.abs(b)<2.5&&c<-4.4&&c>-8.5} // they stand in front of it themselves: then it calls right there
  if(o.let>2.4&&o.knock!==1)o.let=2.4}
 // Whoever comes to the door of a bus that has not left yet is let in, once: o.knock counts to 1, and is 2 when they are in
 if(o.speed>2)o.knock=0
 else if(riding===o){if(o.knock===1&&wish<2){o.knock=2;o.let=Math.min(o.let,1.3)}}
 else if(wish===2&&still&&o.run[3]<.02&&!(o.let>0)&&!(o.knock>=1)&&!(robotTime-o.wasOn<20)&&(o.knock=(o.knock||0)+dt*2)>=1){o.knock=1;o.let=LETS}
 o.blocked=wish===2?(o.blocked||0)+dt:0
 if(wish&&o.blocked<DOORWAY&&o.kept<KEEPS&&o.dwell>o.stay-1.7){o.dwell=o.stay-1.7;o.kept+=dt}
 let open=still&&(o.let>1.2||o.dwell>.6&&o.dwell<o.stay-1.6||riding===o&&o.edge) // where the map ends, everybody gets off
 if(wish===2&&!open&&o.run[3]>0)makeWay(o,dt)
 o.run[3]=clamp(o.run[3]+(open?dt:-dt)/1.1,0,1);o.next=null
 if(o.let>0){o.let-=dt;return 0}
 for(let l of o.path){
  if(off>70)break
  if(l.bus&&l.live)for(let s of l.halts??=halts(l)){
   let d=off+s,stop=l.calls[s],name=stop[2],key=l.id+' '+l.dir+' '+Math.round(s);if(d<-1||o.served===key||d>70||d<1&&o.calling!==key&&o.speed>2||!(o.calling===key&&o.dwell>0)&&closer(o,l,s)||
     // of two signs of one stop it takes the one where somebody waits, or else the first
     o.calling!==key&&(o.last?.[0]===name&&hypot(o.last[1]-o.x,o.last[2]-o.z)<60||wait.stop!==stop&&wait.stop?.[2]===name&&l.halts.some(q=>l.calls[q]===wait.stop)))continue
   if(!(o.calling===key&&o.dwell>o.stay-1.6))o.next??=name;if(o.calling!==key){if(d<o.speed*o.speed/6)continue;o.calling=key;o.dwell=o.kept=0;o.stay=DWELL[0]+(DWELL[1]-DWELL[0])*Math.random()+(wait.stop?.[2]===name?4:0)} // a little longer for the player
   if((d<.6||here||o.dwell>0)&&still){o.dwell+=dt;o.wait=0;if(o.dwell>o.stay){o.served=key;o.last=[name,o.x,o.z];o.dwell=0;continue}}
   return o.dwell>0?0:Math.max(0,d)}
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
 if(CITY.areas.find(a=>a.tiles.some(([u,v])=>u===i&&v===j)).name!==area)return // the squares of several districts can lie over each other
 CITY.myciti.forEach((row,n)=>{let [x,z]=mapped[n];if(Math.floor(x/500)===i&&Math.floor(z/500)===j)(data.things??=[]).push([x,z,0,'myciti',row])})})
const drawOld=()=>{for(let row of CITY.myciti)if(!CITY.has(row[0],row[1])&&inside(row[0],row[1],perimeter)){let e=CITY.kerbside('myciti',row[0],row[1],{solids:furniture,shelter:!!row[3]});if(e)drawStop(e,row)}}

// ---------------------------------------------------------------- the bus
// An Optare Solo SR, the 9 m bus of these routes: 8.9 m long, 2.507 m wide and 2.775 m high, with the front wheels right at
// the nose, 0.815 m behind it, and the doors behind them, on both sides. Colours and lettering are kept plain.
const shape={half:[1.26,4.47],axles:[-3.635,2.138],wheel:.44,ball:5,lamp:[[.78,.67],[1.22,.67],[1.22,.81],[.78,.81]],rear:[[3.35,.75],[4.15,.75],[4.15,.95],[3.35,.95]]}
const signs=(g,Y,H)=>{ // a row of the sheet for each route, then the name on the side
 ROUTES.forEach(([s],i)=>{let y=Y+i*56;g.fillStyle='#0b0c0d';g.fillRect(0,y,512,56);g.fillStyle='#ffab1a';g.textAlign='center';g.font='bold 40px Arial';g.fillText(s,256,y+38,496)})
 let y=Y+8*56;g.fillStyle='#f0f0ec';g.fillRect(0,y,512,H);g.fillStyle='#1d4f91';g.font='bold 118px Arial';g.fillText('MyCiTi',256,y+106,470)}
// ---------------------------------------------------------------- the inside, which belongs to the closest model only
// Seats as [x, z, height of the floor under the feet]: pairs on both sides of the aisle, raised over the back wheels, and
// a row across the back. The doors on the right take the place of one pair.
const FLOOR=.36,BACK=.56,SEATS=[]
for(let i=0;i<5;i++)for(let x of i===2?[-1,-.6]:[-1,-.6,.6,1])SEATS.push([x,[-.85,.1,1.05,1.86,3.1][i],i>2?BACK:FLOOR]) // knees in front of and behind the wheel
for(let x of [-1,-.5,0,.5,1])SEATS.push([x,3.85,BACK])
const DRIVER=[.62,-3.02,.5],sag=(y,z)=>{let t=Math.min(1,Math.max(0,(z+1.6)/3.6));return y-.26*Math.max(0,y-1.7)*t*t*(3-2*t)} // the fall of the roof
function interior(k,{wall,sideAt,normal,skin,at,DOORS,BELT,HIGH,TOP}){
 const LINING=0xc6cacc,DARK=0x1c1f22,YELLOW=0xe0b020,CLOTH=0x24477c
 let block=(c,x,y,z,w,h,l,both=false)=>k.solid('cloth',c,new T.BoxGeometry(w,h,l),x,y,z,0,0,0,both),rod=(...p)=>k.rod('trim',YELLOW,p,.016,false,6)
 // the floor, which is raised at the back, and the boxes over the wheels
 let [front,back]=shape.axles,FLOORING=0x4a4e52,area=(x0,x1,z0,z1,y,h)=>block(FLOORING,(x0+x1)/2,y-h/2,(z0+z1)/2,x1-x0,h,z1-z0)
 area(-.76,.76,-4.1,4.3,FLOOR,.04);area(-.42,.42,3.4,4.3,BACK,BACK-FLOOR)
 for(let s of [-1,1]){let to=(a,b,...q)=>area(Math.min(s*a,s*b),Math.max(s*a,s*b),...q)
  to(.76,1.19,front+.56,back-.56,FLOOR,.04);to(.42,.76,1.36,4.3,BACK,BACK-FLOOR);to(.76,1.19,1.36,back-.55,BACK,BACK-FLOOR);to(.76,1.19,back+.56,4.3,BACK,BACK-FLOOR)
  for(let z of [front,back]){block(LINING,s*.98,.98,z,.44,.02,1.1);block(LINING,s*.76,.66,z,.02,.66,1.1);for(let e of [-1,1])block(LINING,s*.94,.66,z+e*.55,.36,.66,.02)}}
 // the panels under the windows and round the back, and the ceiling with its lamps
 let N=(s,y)=>normal(s,y).map(v=>-v)
 for(let v of [-1,1]){at(v);let [a,b]=DOORS[v].map(z=>sideAt(z))
  // above the wheels it starts at the lid of the box
  let F=sideAt(front+.52),[p,q]=[back-.52,back+.52].map(z=>sideAt(z));for(let [from,to,low] of [[1.2,F,.98],[F,a,FLOOR-.02],[b,p,FLOOR-.02],[p,q,.98],[q,3,FLOOR-.02]])if(to>from)skin('lining',LINING,(s,y)=>wall(s,y,-.035),span(from,to,5),span(low,BELT+.01,3),{N,inward:true})
  skin('lining',LINING,(s,y)=>wall(s,y,-.035),span(sideAt(3.5),5,10),span(FLOOR,HIGH+.04,5),{N,inward:true})
  skin('lining',DARK,(s,y)=>wall(s,y,-.045),span(4.12,5,4),[1.5,2.2],{N,inward:true})
  skin('lining',LINING,(s,y)=>wall(s,y,-.03),span(1.9,3,10),[HIGH-.02,TOP-.04],{N,inward:true})}
 at(0)
 k.skin('cloth',0xdfe2e3,(x,z)=>[x,TOP-.05,z],span(-1.1,1.1,4),span(-3.75,4.25,14),{both:false,N:()=>[0,-1,0],from:[0,9,0]})
 k.skin('lamp',0xffffff,(x,z)=>[x,TOP-.056,z],[.42,.56],span(-2.7,3.7,10),{N:()=>[0,-1,0],from:[0,9,0]})
 // the driver's place, with a screen behind it
 block(0x2a2d30,0,1.078,-3.98,2.2,.195,.42);block(0x2a2d30,0,.71,-3.98,1.5,.57,.42);block(DARK,.62,1.2,-3.76,1.05,.12,.2);k.solid('trim',DARK,new T.TorusGeometry(.23,.018,6,20),DRIVER[0],1.24,-3.5,-.7)
 block(LINING,.68,.86,-2.46,1.04,1,.05);k.solid('cloth',DARK,new T.BoxGeometry(1.04,.05,.05),.68,1.98,-2.46);block(LINING,.16,.74,-3.05,.04,.75,1.2)
 k.rod('trim',DARK,[[.16,1.36,-2.46],[.16,2.45,-2.46]],.02,false,6);k.rod('trim',DARK,[[1.17,1.36,-2.46],[1.15,2.2,-2.46]],.02,false,6)
 block(0x2f3438,-.02,1.05,-3.25,.2,.3,.16);k.solid('cloth',0x2d6fc4,new T.BoxGeometry(.16,.14,.02),-.02,1.24,-3.17,-.5) // where cards are tapped
 // seats: a cushion, a back and the frame under them, with a yellow grip on the side of the aisle
 let cushion=(w,h,l,x,y,z,lean=0)=>{let g=new T.BoxGeometry(w,h,l,2,2,2),p=g.attributes.position;for(let i=0;i<p.count;i++){let u=Math.abs(p.getX(i))/w*2,v=Math.abs(p.getY(i))/h*2;if(u>.9&&v>.9)p.setXY(i,p.getX(i)*.93,p.getY(i)*.96)}g.computeVertexNormals();k.solid('cloth',CLOTH,g,x,y,z,lean)}
 for(let [x,z,y] of [...SEATS,DRIVER]){
  cushion(.39,.1,.42,x,y+.42,z);cushion(.39,.68,.07,x,y+.8,z+.25,.1);block(DARK,x,y+.79,z+.292,.37,.66,.015);block(0x4b5054,x,y+.18,z+.06,.05,.36,.3)
  if(Math.abs(x)===.6)rod([x-Math.sign(x)*.17,y+1.12,z+.27],[x-Math.sign(x)*.17,y+1.2,z+.3],[x+Math.sign(x)*.17,y+1.2,z+.3],[x+Math.sign(x)*.17,y+1.12,z+.27])}
 // poles from floor to ceiling, and the rails along the aisle
 for(let [x,z] of [[-.38,-1.25],[.38,-1.25],[-.38,.62],[.38,.3],[.38,1.58],[-.38,2.5],[.38,2.5]])rod([x,FLOOR,z],[x,TOP-.06,z])
 for(let x of [-.38,.38])rod(...span(-1.25,2.5,8).map(z=>[x,TOP-.34,z]))
 // the number and the way it goes, over the driver
 k.solid('trim',DARK,new T.BoxGeometry(1.2,.2,.05),0,TOP-.2,-3.55);k.solid('sign',WHITE,new T.PlaneGeometry(1.1,.17),0,TOP-.2,-3.52)}
// Where people walk, stand and hold on. Flat pieces of nine numbers, in the measures of the bus; the doors on the left come last
const hull=(()=>{
 let out=[],quad=(a,b,c,d,to=out)=>to.push([...a,...b,...c],[...a,...c,...d]),X=1.25,top=2.72,W=(x,z0,z1,y0,y1,to)=>quad([x,y0,z0],[x,y0,z1],[x,sag(y1,z1),z1],[x,sag(y1,z0),z0],to)
 let box=(x0,x1,z0,z1,y0,y1)=>{for(let x of [x0,x1])quad([x,y0,z0],[x,y0,z1],[x,y1,z1],[x,y1,z0]);for(let z of [z0,z1])quad([x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]);quad([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1])}
 W(X,-4.1,4.42,.1,2.6);W(-X,-4.1,-2.81,.1,2.6);W(-X,-1.67,4.42,.1,2.6)
 quad([-X,.1,4.42],[X,.1,4.42],[X,sag(2.6,4.4),4.3],[-X,sag(2.6,4.4),4.3])
 quad([-X,.1,-4.4],[X,.1,-4.4],[X,1.3,-4.36],[-X,1.3,-4.36]);quad([-X,1.3,-4.36],[X,1.3,-4.36],[X,2.6,-3.92],[-X,2.6,-3.92])
 let zs=[-3.95,-1.6,-.4,.8,2,4.3];for(let i=1;i<zs.length;i++){let [a,b]=[zs[i-1],zs[i]],[p,q,u,v]=[sag(2.6,a),sag(2.6,b),sag(top,a),sag(top,b)]
  quad([-X,p,a],[-.95,u,a],[-.95,v,b],[-X,q,b]);quad([-.95,u,a],[.95,u,a],[.95,v,b],[-.95,v,b]);quad([X,p,a],[.95,u,a],[.95,v,b],[X,q,b])}
 box(-.75,.75,-2.05,-.35,2.6,2.9)
 quad([-X,FLOOR,-4.2],[X,FLOOR,-4.2],[X,FLOOR,4.4],[-X,FLOOR,4.4])
 box(.14,X,-4.2,-2.44,FLOOR,1.8);box(-X,.14,-4.2,-3.78,FLOOR,1.2);box(-X,-.77,-3.8,-3.08,FLOOR,1) // the driver, the dashboard, the wheel
 box(-X,-.4,-1.1,4.4,FLOOR,1.5);box(.4,X,-1.1,.34,FLOOR,1.5);box(.4,X,1.35,4.4,FLOOR,1.5);box(-.4,.4,3.4,4.4,FLOOR,1.5) // the seats
 let door=[];W(-X,-2.81,-1.67,.1,2.6,door);return {out,door,size:sag(2.9,-1.2)}})()
const solids=new WeakMap()
function solid(o){ // [nine numbers, steepness] of every piece, set down where the bus is now
 let open=o.run?.[3]>.5,was=solids.get(o),e=o.matrix;if(was&&was.open===open&&was.x===e[12]&&was.z===e[14]&&was.u===e[8]&&was.y===e[13])return was.list
 let list=[];for(let p of open?hull.out:[...hull.out,...hull.door]){
  let q=new Array(9);for(let i=0;i<9;i+=3)for(let j=0;j<3;j++)q[i+j]=e[j]*p[i]+e[4+j]*p[i+1]+e[8+j]*p[i+2]+e[12+j]
  let ax=q[3]-q[0],ay=q[4]-q[1],az=q[5]-q[2],bx=q[6]-q[0],by=q[7]-q[1],bz=q[8]-q[2],nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=Math.hypot(nx,ny,nz)
  if(l>1e-6)list.push([q,Math.abs(ny/l)])}
 solids.set(o,{open,x:e[12],y:e[13],z:e[14],u:e[8],list});return list}

// ---------------------------------------------------------------- getting on, sitting down and getting off
const title=o=>{let name=ROUTES[o.tag][0],[,n,...ends]=name.match(/^(\S+)\s+(.+) – (.+)$/);return n+' to '+ends[o.goal??faces(o.tag,o.path?.at(-1))]}
const own=(o,x,y,z)=>{let e=o.matrix,a=x-e[12],b=y-e[13],c=z-e[14];return [e[0]*a+e[1]*b+e[2]*c,e[4]*a+e[5]*b+e[6]*c,e[8]*a+e[9]*b+e[10]*c]}
const world=(o,x,y,z)=>{let e=o.matrix;return [e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]]}
// the bus on whose floor somebody at this point is
const busAt=(x,y,z)=>nearbyCars.find(o=>{if(o.kind!=='bus'||!o.matrix||hypot(o.x-x,o.z-z)>5)return false;let [a,b,c]=own(o,x,y,z);return Math.abs(a)<1.3&&Math.abs(c)<4.45&&b>.05&&b<1.4})||null
const aboard=()=>{let o=walk&&onfoot.carrier;return o&&o.kind==='bus'&&(onfoot.hero.mode==='sit'||busAt(person.x,onfoot.hero.y,person.z)===o)?o:null}
// 2 while the player stands in the doorway, 1 while they are on their way to it, from outside or inside
function boarding(o){
 if(!walk||!o.matrix||onfoot.hero.mode!=='foot'||hypot(o.x-person.x,o.z-person.z)>28)return 0
 let [a,b,c]=own(o,person.x,onfoot.hero.y,person.z),e=o.matrix,x=-1.2-a,z=-2.24-c,far=hypot(x,z);if(b<-1&&far<7||b>1.4||b<-3)return 0
 if(c>-3.2&&c<-1.3&&a<-.7&&a>-1.75)return 2
 let comes=(vx*e[0]+vz*e[2])*x+(vx*e[8]+vz*e[10])*z>.6*far;if(riding===o)return comes?1:0
 return !(robotTime-o.wasOn<20)&&(a<=-1.75&&a>-5&&c>-5.5&&c<1.5||comes&&far<24)?1:0} // not if they have only just got off
// The door is about to shut on them: a little further in, or out if they are nearly there
function makeWay(o,dt){
 let [a]=own(o,person.x,onfoot.hero.y,person.z),to=a>-1.25?-.82:-1.66,k=clamp(to-a,-1.3*dt,1.3*dt),e=o.matrix;if(to>-1?a>to:a<to)return
 person.x+=e[0]*k;person.z+=e[2]*k}
const seatFree=(o,i)=>!o.folk?.some(h=>h.place===i)
function nearSeat(o){
 let [a,,c]=own(o,person.x,onfoot.hero.y,person.z),best=null,near=1.25,lx=-sin(yaw),lz=-cos(yaw),e=o.matrix,u=e[0]*lx+e[2]*lz,w=e[8]*lx+e[10]*lz
 SEATS.forEach(([x,z],i)=>{let dx=x-a,dz=z-c,d=hypot(dx,dz),k=d-.45*(dx*u+dz*w)/(d||1);if(d<1.25&&k<near&&seatFree(o,i)){near=k;best=i}})
 return best}
let seat=null // the one the player sits on
// By the front door of a bus that stands still, and not turned to the seats: the player can always get off
function atDoor(o){
 if(o.speed>.3||onfoot.hero.mode!=='foot')return false
 let c=own(o,person.x,onfoot.hero.y,person.z)[2],e=o.matrix,lx=-sin(yaw),lz=-cos(yaw);return c<-1.5&&e[0]*lx+e[2]*lz<.5&&e[8]*lx+e[10]*lz<.3}
// Out through the open door at once, for when something stands in front of it: to the nearest place with room for them
function stepOff(o){
 let h=onfoot.hero,top=o.matrix[13]+.7
 for(let [a,c] of [[-1.8,-2.24],[-1.8,-1.5],[-1.8,-3],[-2.5,-2.24],[-1.8,-.4],[-1.8,1],[-2.5,-.6],[-1.8,-4.2],[-1.2,-5.1],[.3,-5.1],[-1.8,2.6],[-3.3,-2.24],[-1.8,4.2],[-.6,5.1],[.6,5.1],[1.8,0],[1.8,-3],[1.8,3]]){
  let [x,,z]=world(o,a,0,c);if(!onfoot.inBounds(x,z)||houseAt(x,z)||as(top,()=>circleHit(x,z,.34)||trafficHit(x,z,o.r,[.3,.9])))continue
  onfoot.alight();person.x=x;person.z=z;h.y=h.top=h.took=as(top,()=>footing(x,z));h.grounded=true;vx=vy=vz=0;onfoot.settle();return true}
 return false}
// The bus whose open door the player stands at, or can't walk to because a parked car or a pole is in front of it
const beside=()=>walk&&!mall?.on&&onfoot.hero.mode==='foot'&&nearbyCars.find(o=>{
 if(o.kind!=='bus'||!(o.run[3]>.7)||!o.matrix||riding===o)return false
 let [a,b,c]=own(o,person.x,onfoot.hero.y,person.z),far=hypot(a+1.2,c+2.24);if(a>-1.26||b<-1||b>1.4||far>4.2)return false
 let [x,,z]=world(o,-1.6,0,-2.24);return far<2.2||clearPath(person.x,person.z,x,z,.3)<1})||null
function getOn(o){
 let h=onfoot.hero;onfoot.alight();[person.x,h.y,person.z]=world(o,-.3,FLOOR,-2.24);h.top=h.took=h.y;h.grounded=true;vx=vy=vz=0;onfoot.settle()}
function use(){ // E. True when it was meant for the bus
 let o=aboard(),h=onfoot.hero;if(!o){let b=beside();if(b)getOn(b);return !!b}
 if(h.mode==='sit'){stand();return true}
 if(atDoor(o)){if(o.run[3]>.9)stepOff(o);else o.let=LETS;return true}
 let i=h.grounded?nearSeat(o):null;if(i!==null){seat=i;h.mode='sit';h.grounded=true;h.slide=0;h.tuck=h.dodge=null;vx=vz=vy=0;let e=o.matrix;h.settle=0;h.from=own(o,person.x,h.y,person.z);yaw=Math.atan2(e[8],e[10])}
 return true}
function stand(){
 let o=onfoot.carrier,h=onfoot.hero;h.mode='foot';h.grounded=!!o;h.top=h.took=h.y;vx=vz=vy=0
 if(o){let [x,y,z]=world(o,0,FLOOR,Math.min(3,SEATS[seat][1]));person.x=x;person.z=z;h.y=h.top=h.took=y}
 seat=null}
// every step while sitting: the eye goes down to the seat, and any way to walk or jump gets up again
function sit(dt,go){
 let o=onfoot.carrier,h=onfoot.hero;if(!o||o.kind!=='bus'||seat===null){stand();h.grounded=false;return}
 h.settle=Math.min(1,h.settle+dt*2.6);if(go&&h.settle===1)return stand()
 let [x,z,y]=SEATS[seat],t=ease(h.settle),q=world(o,h.from[0]+(x-h.from[0])*t,h.from[1]+(y-h.from[1])*t,h.from[2]+(z-.03-h.from[2])*t)
 person.x=q[0];h.y=h.top=h.took=q[1];person.z=q[2];vx=vy=vz=0}
// the others: a driver, and three to seven passengers who sit there as long as the bus drives
function folk(draw){
 for(let o of nearbyCars){if(o.kind!=='bus'||!o.matrix||hypot(o.x-cam.position.x,o.z-cam.position.z)>30)continue
  if(!o.folk){let free=[...SEATS.keys()],n=3+Math.floor(Math.random()*5);o.folk=[]
   for(let i=-1;i<n;i++){let place=i<0?-1:free.splice(Math.floor(Math.random()*free.length),1)[0]
    if(place===seat&&onfoot.carrier===o)continue
    let h={place,x:0,z:0,r:0,homeX:0,homeZ:0,span:0,dir:1,step:Math.random()*6,speed:0,run:false,idle:true,rest:i<0?'drive':'seat',bent:0,scale:.94+Math.random()*.07,rag:null,seated:true,q:Array.from({length:15},()=>new T.Vector3())}
    dressWalker(h);o.folk.push(h)}}
  let e=o.matrix;for(let h of o.folk){let [x,z,y]=h.place<0?DRIVER:SEATS[h.place],q=world(o,x,y-.04,z+.08);h.x=q[0];h.z=q[2];h.r=Math.atan2(-e[8],-e[10]);pose(h);h.up=q[1]-gnd(h.x,h.z);draw(h)}}}
// what the line at the bottom of the screen says
function hint(){
 if(!walk)return ''
 let o=aboard(),line=o&&title(o)
 if(!o){let q=CITY.myciti.find(q=>hypot(q[0]-person.x,q[1]-person.z)<6),at=beside(),b=at||nearbyCars.find(b=>b.kind==='bus'&&b.run[3]>.5&&(boarding(b)||q&&hypot(b.x-person.x,b.z-person.z)<28))
  return b?'MyCiTi '+title(b)+'　 ·　'+(at?'E　Get on':'Walk in through the open door'):q?'MyCiTi stop '+q[2]+'　 ·　'+(wait.stop!==q?'Wait here for a bus':wait.none?'No bus stops here':wait.since>robotTime?'A bus is on its way':'Wait here for a bus'):''}
 let where=o.edge&&o.speed<.3?'Last stop, everyone off':o.run[3]>.5?'Doors open'+(o.next?' at '+o.next:''):o.next?'Next stop '+o.next:''
 let act=does(o),key=act&&act!=='Wait'?'E　'+{Stand:'Stand up',Sit:'Sit down',Open:'Open the door','Get off':'Get off'}[act]:''
 if(o.wait>6&&o.run[3]<.5&&act!=='Open')where='You can get off at the front'
 return [line,where,key].filter(Boolean).join('　 ·　')}
// what E does, which is also the word on the button of the touch screen
const does=o=>onfoot.hero.mode==='sit'?'Stand':atDoor(o)?o.run[3]>.9?'Get off':o.let>0?'Wait':'Open':nearSeat(o)!==null?'Sit':''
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
 // close up the doorways are open, so the panels stop on either side of them
 let split=list=>{if(!fine)return [list];let [a,b]=DOORS[side].map(z=>sideAt(z));return [[...list.filter(s=>s<a-1e-4),a],[b,...list.filter(s=>s>b+1e-4)]].filter(l=>l.length>1)}
 // blue along the bottom, and white above a red line that dips under the windscreen and again beside the door
 const DOORS={'-1':[-2.86,-1.62],1:[.35,1.55]},S_=z=>sideAt(z,1.7),shin=s=>s>1&&s<3?foot(zAt(s)):low,N=(s,v)=>normal(s,low+(BELT-low)*v)
 let line=s=>{if(s<2)return .8+.27*ease(s/1.6);let z=zAt(s),[a,b]=DOORS[side];return side<0?z<(a+b)/2?1.07:.74+.38*ease((z+.3)/1.9):z>(a+b)/2?BELT:.74+.33*ease((-.3-z)/2)}
 for(side of [-1,1]){
  let edge=s=>Math.max(shin(s),Math.min(BELT,line(s))),end=sideAt(side<0?1.6:.35)
  for(let part of split(columns)){skin('paint',BLUE,(s,v)=>wall(s,shin(s)+(edge(s)-shin(s))*v),part,span(0,1,n(5,3,1)),{N});skin('paint',WHITE,(s,v)=>wall(s,edge(s)+(BELT-edge(s))*v),part,span(0,1,n(5,3,1)),{N})}
  for(let part of split([...span(0,2,n(16,8,4)),...span(2,end,n(24,10,5)).slice(1)]).filter((l,i)=>!i||side<0))skin('paint',RED,(s,v)=>wall(s,edge(s)-.06+.06*v,lift*1.4),part,[0,1],{N})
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
  k.skin('cloth',0x08090a,(t,x)=>[x,r+(arch-.004)*sin(t),c-(arch-.004)*cos(t)],span(-.3,PI+.3,n(18,8,4)),[.8,1.2],{N:t=>[0,-sin(t),cos(t)],from:[1,r,c],inward:true});k.solid('cloth',0x08090a,wellEnd(arch+.02,n(18,10,6),low+.02-r),.8,r,c,0,PI/2,0,true)}
 k.solid('cloth',0x0a0b0c,new T.BoxGeometry(1.6,.06,8.4),0,low+.04,0);k.solid('cloth',0x0a0b0c,new T.BoxGeometry(2.36,.05,axles[1]-axles[0]-2*arch,1,1,n(32,16,1)),0,low+.04,(axles[0]+axles[1])/2)
 for(let c of axles)for(let s of [-1,1]){
  let was=Object.fromEntries(Object.entries(k.bins).map(([name,b])=>[name,b.p.length/3])),x=s*1.08,rim=(name,color,pts)=>k.solid(name,color,new T.LatheGeometry(pts.map(q=>new T.Vector2(...q)),n(28,14,8)),x,r,c,0,s<0?PI:0,-PI/2)
  rim('tyre',0x151515,[[r*.6,-.12],[r*.96,-.12],[r,-.08],[r,.08],[r*.96,.12],[r*.6,.1]]);rim('alloy',0xb4b8bb,[[r*.62,.1],[r*.56,.06],[r*.3,.05],[r*.26,.12],[0,.13]])
  if(fine)for(let i=0;i<8;i++)k.solid('trim',0x26292b,new T.CircleGeometry(.022,8),x+s*.062,r+r*.44*cos(i*PI/4),c+r*.44*sin(i*PI/4),0,s*PI/2)
  for(let [name,b] of Object.entries(k.bins)){b.hub??=[];for(let i=was[name]||0;i<b.p.length/3;i++)b.hub[i]=c}}
 // the doors: two leaves behind the front wheel on the left, for the stops, which slide apart, with the dark way in behind them,
 // and two ahead of the back wheel on the right, for the stations in the middle of the road
 for(side of [-1,1]){let [a,b]=DOORS[side].map((z,i)=>z+(i?-.05:.05)),m=(a+b)/2,B=.36,H=2.24,leaf=(tag,p,q)=>{
   if(fine){let bar=(u,v,y,w)=>patch('door'+tag,DARK,sideAt(u),sideAt(v),y,w,1,12,lift*3);bar(p,p+.07,B,H);bar(q-.07,q,B,H);bar(p,q,B,B+.14);bar(p,q,H-.12,H);bar(p,q,1.12,1.17);if(side>0)patch('glass',0x26343a,sideAt(p+.07),sideAt(q-.07),B+.14,H-.12,1,8,lift*3);return}
   patch('door'+tag,DARK,sideAt(p),sideAt(q),B,H,1,n(12,6,1),lift*3);patch('pane'+tag,0x1b262b,sideAt(p+.07),sideAt(q-.07),B+.12,H-.1,1,n(12,6,1),lift*4)}
  if(!fine)patch('cloth',0x07090a,sideAt(a),sideAt(b),B,H,2,n(12,6,1),lift*2.2)
  leaf('A',a,m-.008);leaf('B',m+.008,b)}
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
 if(fine)interior(k,{wall,sideAt,normal,skin,at:v=>{side=v},DOORS,BELT,HIGH,TOP})
 // the roof is highest over the door and falls away in one sweep towards the tail
 for(let b of Object.values(k.bins))for(let i=1;i<b.p.length;i+=3)b.p[i]-=.26*Math.max(0,b.p[i]-1.7)*ease((b.p[i+1]+1.6)/3.6)
 return {bins:k.bins,wall}}
CITY.buses={solid,busAt,aboard,look,within:()=>riding,get button(){let o=aboard(),word=o?does(o):beside()?'Get on':'';return word?[word,o?'On the bus':'Get on the bus']:null},use,sit,folk,seats:SEATS,get hint(){return hint()},due:()=>{let way=sent?.lanes;sent=null;return way},plan,moving,send,routeOf,ways,halts,call,isStop,drawOld,drawStop,shape,build,signs,name:[0,0,512,140],routes:ROUTES}
}
