'use strict'
// Fences round places that have one in real life: schools, hospitals, military sites, depots, substations, sports grounds and a few
// public buildings. Where they stand
// is worked out by tools/site_fences.js and kept in city/site-fences-data.js; how they look is decided here. The best known
// were looked up on pictures, the others get what is usual for their kind. Gates stand open, so there is a way in for cars
// and for people, and a fence can be climbed like any other.
if(!window.noSites){
const K=CITY.kit([0,0],[1,0],{sparse:1})
const GREEN=0x3f5f47,GREY=0x9aa2a0,BLACK=0x23282a,BROWN=0x85695a,WHITE=0xe9e6de,PLASTER=0xd9d2c4
// [kind of line, how it looks], as in city/plots.js
const LOOKS={
 darkmesh:['mesh',{h:2,col:0x2f3b34}],blackmesh:['mesh',{h:2,col:0x2f3b34,post:0x23282a}],wire:['mesh',{h:1.4}],concrete:['bars',{h:1.8,col:0xb9b09e,piers:2.6,pales:.055}],plinth:['bars',{h:2.2,foot:.4,wall:BROWN,brick:1,col:GREY,piers:3}],stone:['bars',{h:2.1,foot:.7,wall:0xa79f92,col:BLACK,piers:8}],
 stonebars:['bars',{h:2.2,foot:1.3,wall:0x8d8272,col:GREY,piers:8}],brickwall:['wall',{h:1.75,col:BROWN,brick:1,piers:9}],panels:['wall',{h:1.9,col:0x9c8a70,piers:7}],
 hedged:['hedge',{h:1.85,t:.7,pillars:WHITE}],steep:['bars',{h:2.2,col:GREY,piers:3,step:1}], // white pillars at the gates; short pieces on rough ground
 palisade:['bars',{h:2.2,col:GREY,piers:3}],clinker:['bars',{h:1.95,foot:1,wall:0x6a5048,brick:1,col:GREY,piers:6}],green:['bars',{h:2.2,col:GREEN,piers:3}],railings:['bars',{h:2,col:BLACK,piers:2.6}],
 low:['bars',{h:2,foot:.55,wall:PLASTER,col:BLACK,piers:6}],brick:['bars',{h:2.05,foot:.95,wall:BROWN,brick:1,col:GREEN,piers:7}],
 capped:['bars',{h:1.75,foot:.6,wall:BROWN,brick:1,col:BLACK,piers:9,pillars:WHITE}],highwhite:['wall',{h:2.5,col:WHITE}],named:['wall',{h:1.9,col:WHITE}],dark:['bars',{h:2.2,foot:.6,wall:0x4a4d4b,col:GREEN,piers:6,zap:1}],
 white:['wall',{h:1.75,col:WHITE,piers:7}],mesh:['mesh',{h:1.8}],high:['mesh',{h:2.4}],screen:['wall',{h:2.3,col:PLASTER,piers:6,zap:1}],
 clipped:['hedge',{h:1.85,t:.7}],
 plaster:['wall',{h:2,col:WHITE,piers:4.7}],front:['bars',{h:2.1,foot:.9,wall:WHITE,col:BLACK,piers:3.7}],
 terrace:['bars',{h:2.1,foot:1.3,wall:0x8a4b35,brick:1,col:BLACK,piers:5.5}],amber:['bars',{h:2,foot:1.1,wall:0xb98a5c,brick:1,col:BLACK,piers:6}]}
const USUAL={school:['palisade','green','low','railings','palisade'],kindergarten:['low','railings','green'],college:['low','railings','palisade'],university:['railings','low'],hospital:['low','railings','green'],
 military:['palisade'],substation:['palisade','screen'],plant:['palisade'],works:['palisade'],industrial:['high']}
// as they really are, by name; a function where one side differs from the next
const REAL={"Rondebosch Boys' High School":(x,z)=>z<5760&&x<8530?'clinker':z>6000||z>5920&&x>8670?'wire':'palisade', // brick and railings on Canigou Avenue, low wire along the lower fields
 'Westerford High School':(x,z)=>z>5838&&x>7425?'brick':'palisade', // brick and green railings towards Main Road
 'Upper Cambridge Sports Field':(x,z)=>z>2310&&x<5130?'high':'palisade','Fort Wynyard':()=>'railings','Mowbray Maternity Hospital':()=>'stonebars','Vista High School':()=>'steep',
 "Herschel Girls' Senior School":()=>'hedged',"Herschel Girls' Preparatory School":(x,z)=>z<8068?'hedged':x<7225?'mesh':'brickwall',"Greenfield Girls' Primary School":()=>'hedged',
 'International School of Cape Town':(x,z)=>z>8400?'green':z<7790?'darkmesh':'hedged','Western Province Preparatory School':(x,z)=>x<6890?'panels':x<7100?'railings':'mesh',
 'Grove Primary Grade R':()=>'brick','Claremont Primary School':()=>'mesh','Claremont High School':()=>'white','Livingstone High School':()=>'mesh',
 'Abbotts College Claremont':(x,z)=>z<7575?'white':'palisade','Newlands Main Substation':()=>'brickwall',
 "Sans Souci Girls' High School":(x,z)=>x>7175?'clipped':'mesh','Hoërskool Groote Schuur':()=>'railings','Laerskool Groote Schuur':(x,z)=>x>8180?'white':'palisade',
 "Rustenburg Girls' Junior School":(x,z)=>z>4740&&x>7870?'highwhite':x>7918&&z>4726?'named':x>7922?'capped':x>7870&&z<4662?'railings':'palisade','Grove Primary School':()=>'dark','Observatory Junior School':()=>'palisade','Vista Nova Special Needs School':()=>'plinth',"Red Cross War Memorial Children's Hospital":()=>'palisade',
 'Cape Town High School':(x,z)=>z<1678||x>2790?'green':z>1774&&x<2752?'plaster':'front'} // the long white wall round the corner of Orange and Hatfield Street
const kloof=(x,z)=>{let st=CITY.kloof;return !!st&&st.near(x,z)&&Math.abs(st.along(x,z)[1])<16} // the side of Kloof Street
REAL['Hoërskool Jan van Riebeeck']=(x,z)=>kloof(x,z)?'terrace':'palisade';REAL['Laerskool Jan van Riebeeck']=(x,z)=>kloof(x,z)?'amber':'palisade'
const STEEP=['Lion Battery','Camps Bay High School'] // short pieces where the ground is rough
const cells=new Map(),name=(x,z)=>Math.floor(x/8)*65536+Math.floor(z/8),SQUARES=new Map()
const square=(x,z)=>{let n=Math.floor(x/500)+','+Math.floor(z/500);if(!SQUARES.has(n))SQUARES.set(n,{parts:[],yards:[],ways:[]});return SQUARES.get(n)}
const ROUND=45 // how far from a house its garden wall can stand
const add=(x,z,r,fn)=>square(x,z).parts.push([x,z,r+2,fn])
const look=(site,x,z)=>{let own=REAL[site[1]],list=USUAL[site[0]]||[site[0]];let [kind,k]=LOOKS[own?own(x,z):list[Math.floor(hash(site[4][0][0],site[4][0][1])*list.length)]];return [kind,STEEP.includes(site[1])?{...k,step:1}:k]}
for(let site of [...CITY.sites,...CITY.paarden.fences]){
 CITY.siteEdits?.[site[1]]?.(site) // what a street file knows better, such as city/kloof-plots.js
 let [,,lines,gates,edge]=site
 for(let l of lines){
  // in stretches of 24 m at most, so that only what is near gets drawn
  let line=[];l.forEach((p,i)=>{let q=l[i+1];if(!q)return line.push(p);let L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(L/24)
   for(let k=0;k<n;k++){let a=[p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n];line.push([...a,...look(site,a[0]+(q[0]-p[0])/n/2,a[1]+(q[1]-p[1])/n/2)])}
   for(let k=0;k<=L;k+=2){let x=p[0]+(q[0]-p[0])*k/L,z=p[1]+(q[1]-p[1])*k/L,c=name(x,z);if(!cells.has(c))cells.set(c,[]);cells.get(c).push([x,z])}})
  for(let [p,r,fn] of K.parts(line))add(p[0],p[1],r,fn)}
 for(let [x,z,u,v,n,m] of gates){let L=Math.hypot(u-x,v-z),d=[(u-x)/L,(v-z)/L],[kind,k]=look(site,x,z),h=Math.min(2.1,k.h),solid=kind==='wall'||k.foot||k.pillars
  square((x+u)/2,(z+v)/2).ways.push([(x+u)/2,(z+v)/2,...d,n,m,L/2])
  for(let k=1;k<L;k++){let c=name(x+d[0]*k,z+d[1]*k);if(!cells.has(c))cells.set(c,[]);cells.get(c).push([x+d[0]*k,z+d[1]*k])} // no garden wall, tree or car in the gateway either
  add((x+u)/2,(z+v)/2,L,()=>{
   for(let p of [[x,z],[u,v]])if(solid)K.pillar(...p,h+.2,k.pillars??k.wall??k.col,k.pillars?.84:.5,k.brick&&!k.pillars?20:8);else box(k.col??BLACK,p[0],h/2+.05,p[1],.14,h+.1,.14)
   let bars=(a,b)=>K.stretch(a,b,'gate',{type:17,col:kind==='bars'?k.col:BLACK,h:h-.1}) // the gate, one leaf
   // a wide gate slides open behind the fence, a small one is pushed open into the grounds
   if(L>3.6){let [a,b,k]=roadAt(x-d[0]*L*.9,z-d[1]*L*.9)[0]>.2?[x,z,-.9]:[u,v,.9];bars([a+n*.45,b+m*.45],[a+n*.45+d[0]*L*k,b+m*.45+d[1]*L*k])} // the gate, slid open, away from a street at the corner
   else bars([x,z],[x+n*(L-.1),z+m*(L-.1)])})} // the gate, pushed open
 let xs=edge.map(p=>p[0]),zs=edge.map(p=>p[1]),yard=[Math.min(...xs)-ROUND,Math.min(...zs)-ROUND,Math.max(...xs)+ROUND,Math.max(...zs)+ROUND,edge,new Set(site[5])]
 for(let i=Math.floor(yard[0]/500);i<=Math.floor(yard[2]/500);i++)for(let j=Math.floor(yard[1]/500);j<=Math.floor(yard[3]/500);j++)square(i*500+1,j*500+1).yards.push(yard)}
const near=(x,z,r)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)if((cells.get(name(x+i*8,z+j*8))||[]).some(q=>Math.hypot(q[0]-x,q[1]-z)<r))return true;return false}
CITY.siteFence=near
// the stretches of garden wall that the map tables put along the same edge, in the grounds or in front of a house in the grounds go,
// and what stood in the line
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 let mine=SQUARES.get(i+','+j);if(!mine||data.fenced)return;data.fenced=true
 let yard=(x,z,house)=>mine.yards.some(y=>x>y[0]&&x<y[2]&&z>y[1]&&z<y[3]&&(y[5].has(house)||inside(x,z,y[4])))
 if(data.walls)data.walls=data.walls.filter(w=>!near(w[0],w[1],2.2)&&!yard(w[0],w[1],w[4]))
 // a gateway is kept clear, too: a tree or a car in it goes, a lamppost stands beside it
 let inWay=(x,z,r,out)=>mine.ways.find(([X,Z,a,b,n,m,h])=>Math.abs((x-X)*a+(z-Z)*b)<h+r&&Math.abs((x-X)*n+(z-Z)*m)<out)
 if(data.trees)data.trees=data.trees.filter(t=>!near(t[0],t[1],1.25)&&!inWay(t[0],t[1],.4,5))
 if(data.cars)data.cars=data.cars.filter(c=>!near(c[0],c[1],2.2)&&!inWay(c[0],c[1],1.2,5.5))
 if(data.lamps)data.lamps=data.lamps.map(l=>{let w=inWay(l[0],l[1],.3,3.2);if(!w)return l
  let [X,Z,a,b,,,h]=w,s=(l[0]-X)*a+(l[1]-Z)*b,by=(s<0?-1:1)*(h+.9)-s;return [l[0]+a*by,l[1]+b*by,...l.slice(2)]})
 data.local=[...(data.local||[]),...mine.parts]})
}
