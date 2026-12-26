// Minibus taxis keep to the streets their real routes use. The streets were picked by hand after looking at the
// City of Cape Town's "Taxi Routes" map (citymaps.capetown.gov.za, looked up December 2026); no route lines are
// copied here. Streets that only one or two routes loop through between houses are left out on purpose.
{
 // by part of the map, because names such as Victoria Road and Queens Road come back in quiet suburbs.
 // main: many routes. some: a few routes, so only the odd minibus.
 const STREETS={
  old:{main:['Main Road','Regent Road','Somerset Road','Strand Street'],some:['High Level Road','Beach Road','Helen Suzman Boulevard']},
  bantry:{main:['Regent Road','Queens Road','Victoria Road'],some:['High Level Road','Beach Road']},
  camps:{some:['Victoria Road','Camps Bay Drive']},
  waterfront:{some:['Dock Road']},
  bowl:{main:['Somerset Road','Strand Street','Adderley Street','Darling Street','Sir Lowry Road','Christiaan Barnard Street','Hans Strijdom Avenue','Hertzog Boulevard'],
   some:['Buitengracht Street','Wale Street','Long Street','Lower Long Street','Kloof Street','New Church Street','Kloof Nek Road','Buitenkant Street','Plein Street','Heerengracht Street']},
  woodstock:{main:['Sir Lowry Road','Victoria Road','Main Road','Albert Road','Newmarket Street','Voortrekker Road'],some:['Lower Main Road']},
  railway:{main:['Voortrekker Road']},
  south:{main:['Main Road','Durban Road','Klipfontein Road']},
  claremont:{main:['Main Road']},
  kenilworth:{main:['Main Road'],some:['Rosmead Avenue','Wetton Road']},wynberg:{main:['Main Road','Maynard Road'],some:['Broad Road','Ottery Road','Rosmead Avenue']},
  plumstead:{main:['Main Road'],some:['Victoria Road']}}
 // where many routes end: Mowbray station, the Grand Parade, Sea Point and Camps Bay
 const RANKS=[[8262,3560,90],[3540,955,80],[-541,590,35],[-736,4143,22]]
 // where the way up to the rank above Cape Town Station leaves the bridge, x and z. city/rank-life.js takes the minibuses that get there off the road
 const STATION=[4204.5,899.2]
 let known=null
 function kindOf(id){ // filled on first use, because index.html sets up the older street table after this file loads
  if(id<0)return CITY.land.decks[-1-id]?.[3]==='Christiaan Barnard Street'?'main':undefined // a raised road: only the way to the rank above the station
  if(!known){
   known=new Map();R.forEach(([n],i)=>{for(let k in STREETS.old)if(STREETS.old[k].includes(n))known.set(i,k)})
   for(let a of CITY.areas)a.R.forEach(([n],i)=>{let s=STREETS[a.name];for(let k in s)if(s[k].includes(n))known.set(1e5+a.firstStreet+i,k)})}
  return known.get(id)}
 // the kind of route on the street at a point: 'main', 'some' or undefined
 function route(x,z){
  let best=1e9,id=-1
  for(let s of roadCells.at(x,z)){
   let dx=s.u-s.X,dz=s.v-s.Z,t=clamp(((x-s.X)*dx+(z-s.Z)*dz)/(dx*dx+dz*dz||1),0,1),d=hypot(x-s.X-t*dx,z-s.Z-t*dz)-s.w/2
   if(d<best){best=d;id=s.id}}
  return best<1?kindOf(id):undefined}
 const other=(x,z)=>['hatch','sedan','suv','city','hatch','bakkie'][Math.floor(hash(z+1,x+4)*6)]
 const stops=new Map(),spot=(x,z)=>x.toFixed(1)+' '+z.toFixed(1)
 CITY.taxis={route,stops,
  waiting:[], // parked minibuses with people in them
  // who is in a car: 4 to 9 passengers in a minibus, only the driver in any other. city/riders.js explains the number
  load:(kind,t)=>kind==='taxi'?(4+Math.floor(t*6)+.05+.9*(t*97%1))/16:(.05+.9*t)/16,
  // a minibus that has pulled over has its driver and passengers in it
  board(o){
   if(!stops.has(spot(o.x,o.z)))return
   o.run=[0,.05,0,CITY.taxis.load('taxi',hash(o.x+8,o.z))];o.speed=0;o.parked=true;CITY.taxis.waiting=CITY.taxis.waiting.filter(q=>standing.includes(q));CITY.taxis.waiting.push(o)},
  // the kind of a parked car: `kind` as drawn from the usual mix, unless the place says otherwise
  parked(kind,x,z){
   if(stops.has(spot(x,z)))return 'taxi'
   let k=route(x,z);if(k&&hash(x+2,z+11)<(k==='main'?.14:.06))return 'taxi'
   return kind==='taxi'?other(x,z):kind},
  // the kind of a moving car, the nth on its lane; spread evenly along it
  moving(kind,road,n){
   let k=road.taxi;if(k&&(n*.618033989+hash(road.id,road.dir*3))%1<(k==='main'?.25:.06))return 'taxi'
   return kind==='taxi'?other(road.id,n):kind},
  // Marks the lanes that minibuses may use. Every marked lane leads on to another one or to the station, so that a minibus
  // is never forced into a side street.
  plan(lanes){
   for(let l of lanes)l.taxi=kindOf(l.id)
   let ends=l=>{let [x,z]=l.dir>0?l.e.p.at(-1):l.e.p[0];return l.taxi&&hypot(x-STATION[0],z-STATION[1])<3}
   for(let again=true;again;){
    again=false
    for(let l of lanes)if(l.taxi&&!l.next.some(n=>n.to.taxi)&&!ends(l)){l.taxi=undefined;again=true}}}}
 // Places at the kerb on the left of the busy routes in the city squares. Most are taken by ordinary cars, and
 // some by a minibus that has pulled over to pick people up.
 function pullOver(area,i,j,data){
  let a=CITY.areas.find(a=>a.name===area),x0=i*500,z0=j*500,cars=data.cars??=[],own=STREETS[area];if(!own)return
  a.R.forEach(([n,w,p,way],k)=>{
   let id=1e5+a.firstStreet+k,much=kindOf(id);if(!much||w<8||w<9&&!way)return // moving traffic needs the room
   let along=0
   each(p,(x,z,l,r,X,Z)=>{
    let t=Math.ceil(along/7)*7-along,at0=along;along+=l
    for(;t<l;t+=7){
     let n7=Math.round((at0+t)/7)
     for(let side of way?[1]:[1,-1]){
      let px=X+t*sin(r)+side*(w/2-1.05)*cos(r),pz=Z+t*cos(r)-side*(w/2-1.05)*sin(r)
      if(px<x0||px>=x0+500||pz<z0||pz>=z0+500)continue
      let rank=RANKS.some(([u,v,d])=>hypot(px-u,pz-v)<d)
      // one stop every 170 m or so, with one or two minibuses; more where many routes end
      let q=Math.floor(n7/24),first=2+Math.floor(hash(id+side,q)*18),here=n7-q*24-first,busy=hash(q,id-side)
      if(rank?hash(px,pz)<.3:!(busy<(much==='main'?.6:.15)&&(here===0||here===1&&much==='main'&&busy<.25)))continue
      if([-9,0,9].some(e=>roadAt(px+e*sin(r),pz+e*cos(r),id)[0]<2.5)||route(px,pz)!==much)continue
      if(cars.some(c=>hypot(c[0]-px,c[1]-pz)<6.2)||(data.signals||[]).some(s=>hypot(s[0]-px,s[1]-pz)<14))continue
      px=+px.toFixed(1);pz=+pz.toFixed(1);if(hash(px+6,pz)<.15)stops.set(spot(px,pz),1);cars.push([px,pz,r+(side<0?Math.PI:0)+(hash(px,3)-.5)*.04])}}})})}
 CITY.local=(CITY.local||[]);CITY.local.push(pullOver)}
