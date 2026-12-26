// The inside of Victoria Wharf, the mall at the V&A Waterfront, built with the kit in city/interior.js.
// Plan positions are the real ones (metres, as outside), with y = 0 on the ground floor.
// The README says where the plan and the shops come from.
;(()=>{
const wharf={},{site,open,frame,quad,P3,box,bar,drum,globe,art,rnd,lettering,overlap,corners,shop,TABLES,PLANTS,dummyFigure,kiosk,bench,doorway,solid}=CITY.interior(wharf)
// ---------------------------------------------------------------- doors
// x, z in the doorway, the way it faces (nx, nz) and its width. `in` is where you stand after coming in.
// The outside of the building keeps its own list (CITY.wharfDoors: [x, z, width, nx, nz, name]) and wins where it has one.
const DOORS=[
 {name:'Breakwater Boulevard',x:3175,z:-1407.1,nx:-.62,nz:-.78,w:9,in:[3181.6,-1397.2]},
 {name:'Amphitheatre square',x:3260,z:-1293.7,nx:.59,nz:.81,w:9,in:[3250.9,-1300.5]},
 {name:'East wing',x:3343.2,z:-1335.7,nx:-.15,nz:.99,w:7,in:[3341.9,-1343.6]},
 {name:'Table Bay Hotel',x:3344.7,z:-1522.8,nx:-.57,nz:-.82,w:7,in:[3351,-1514.4]},
 {name:'Food court',x:3222,z:-1243.3,nx:.27,nz:.96,w:4.2,in:[3215.6,-1254.8]}]
for(let [x,z,w,nx,nz,name] of CITY.wharfDoors||[]){let d=DOORS.find(d=>hypot(d.x-x,d.z-z)<15);if(d)Object.assign(d,{x,z,w,nx,nz,name:name||d.name})}

const UP=5.4,SLAB=.45,HEAD=9 // floor of the upper level, its thickness, and the ceiling height over it
const FA=frame(3178.5,-1401.5,.583,.8125),FB=frame(3228.2,-1331.7,.841,-.541),FC=frame(3340.9,-1337.6,.154,-.988)
const FD=frame(3189,-1339,.301,.9535),FE=frame(3187,-1391.4,.875,-.484),FN=frame(3365.5,-1495.5,-.555,-.832)
const FF=frame(...FD.at(95,-60),-FD.dz,FD.dx) // the food court lies across the end of its mall; t runs in from the windows
const RING=[3365.5,-1495.5,10.8]
// ---------------------------------------------------------------- the plan
// Open areas by level. Each is a rectangle in a frame; holes are openings in the upper floor.
const A={f:FA,s0:0,s1:133,h:6.8,k:'nave',eave:12.4,ridge:18},B={f:FB,s0:0,s1:0,h:5.2,k:'nave',eave:11.2,ridge:15.6},C1={f:FC,s0:0,s1:57,h:5.6,k:'white'}
const COURT={f:FC,s0:57,s1:91,h:14,k:'court',top:14.4},C2={f:FC,s0:91,s1:152,h:5.6,k:'white'},HUB={f:FA,s0:46,s1:69,t0:6.8,t1:37,k:'court',top:12.4}
const D={f:FD,s0:9,s1:82,h:5,k:'white'},FOOD={f:FF,s0:0,s1:91,t0:0,t1:13,k:'food',top:HEAD},E_={f:FE,s0:0,s1:0,h:4,k:'white',upper:true},N={f:FN,s0:9,s1:30.5,h:4,k:'white'}
for(let o of [A,B,C1,COURT,C2,HUB,D,FOOD,E_,N]){o.t0??=-o.h;o.t1??=o.h}
const zones=[A,B,C1,COURT,C2,HUB,D,FOOD,E_,N]
const inZone=(o,x,z,pad=0)=>{let [s,t]=o.f.to(x,z);return s>o.s0-pad&&s<o.s1+pad&&t>o.t0-pad&&t<o.t1+pad}
const inRing=(x,z,pad=0)=>hypot(x-RING[0],z-RING[1])<RING[2]+pad
// walk a frame's axis from s until it enters (or leaves) a zone
function reach(f,s,test){while(!test(...f.at(s,0)))s+=.05;return s}
B.s0=reach(FB,0,(x,z)=>!inZone(A,x,z));B.s1=reach(FB,B.s0+5,(x,z)=>inZone(COURT,x,z))
E_.s0=reach(FE,0,(x,z)=>!inZone(A,x,z));E_.s1=reach(FE,E_.s0+5,(x,z)=>inZone(C2,x,z)||inRing(x,z))
D.s0=reach(FD,0,(x,z)=>!inZone(HUB,x,z)&&!inZone(A,x,z))
C2.s1=reach(FC,C2.s0,(x,z)=>inRing(x,z,-1.4))
A.holes=[[7,24],[29,46],[51,66],[72,88],[93,109],[114,126]].map(([a,b])=>[a,b,-3.2,3.2])
B.holes=[];for(let s=B.s0+8;s<B.s1-14;s+=19)B.holes.push([s,s+14,-2,2])
C1.holes=[[8,19],[24,35],[40,51]].map(([a,b])=>[a,b,-2.2,2.2]);COURT.holes=[[62,86,-8.6,8.6]];C2.holes=[[97,108],[113,124],[129,140]].map(([a,b])=>[a,b,-2.2,2.2])
HUB.holes=[[50,65,11.4,32]];D.holes=[[24,38],[43,57],[62,78]].map(([a,b])=>[a,b,-2,2]);E_.holes=[];N.holes=[]
for(let o of zones)o.level=o===FOOD?[0]:o.upper?[1]:[0,1]
// Shops along one side of a mall, in walking order: name, share of the frontage, depth of the room.
// Names and the side they are on follow the mall's own directory and map; the widths are shared out by rule.
const RUNS=[
 [FOOD,1,0,['FNB//4',"Nando's//4",'Anat//4','Steers//4','Debonairs Pizza//4','KFC//4','Simply Asia//4',"Fisherman's Choice//4",'Cinnabon//4','Krispy Kreme//4']],
 [A,1,0,['Sportsmans Warehouse/16/14','MTN','The Cross Trainer','Burnt Studios','Murdocks','Out of Africa','Totalsports','Samsung']],
 [A,-1,0,['iStore','Audiolens','Fossil','Mr Price/11/16','Yuppiechef','American Swiss','Tanur Jewellers','Gelato Mania','Factorie',"Gibson's",'TANG']],
 [A,1,1,['Sportscene','Under Armour','Vans','Calvin Klein Jeans','Rip Curl','Starbucks','TAG Heuer','Mr Cobbs','Spur']],
 [A,-1,1,['Primi','Seafolly','Colourbox','Superdry','Kingsley Heath','Markham','Fabiani','EDGE for Men','GalXBoy','Tigers Milk']],
 [B,-1,0,['Imali Express','Cotton On/9/14','Nedbank','Carrol Boyes','Pick n Pay/16/26','Polo','Crocs','Wellness Warehouse/10/12','Table Bay Pharmacy']],
 [B,1,0,['Typo','Belthazar/12','Le Creuset',"The Cock 'n Bull/10","Levi's"]],
 [B,-1,1,['Country Road','Browns','Witchery','Adidas','G-Star RAW','Timberland','Birkenstock']],
 [B,1,1,['Scotch & Soda','Freedom of Movement']],
 [C1,1,0,['Mugg & Bean/10','Exclusive Books/14/16','Think','Pandora','Guess']],[C1,-1,0,['Karibu/12','Lovisa']],
 [C1,1,1,['Soho','Swatch','Louis Vuitton/12/14','Coach','W Cafe/10']],[C1,-1,1,['Luxity','Lacoste','We Are EGG','Michael Kors']],
 [COURT,1,0,['Woolworths/30/20']],[COURT,1,1,['Woolworths/30/20']],[COURT,-1,0,['Jo Malone London','Forever New']],[COURT,-1,1,['Gucci','Dolce & Gabbana']],
 [C2,1,0,['MAC','Willoughby & Co/12','Tashas/10']],[C2,-1,0,['Faithful to Nature','Bootlegger','eyeQ Optometrists']],
 [C2,1,1,['Ladur\u00e9e','Burberry','BeachCult']],[C2,-1,1,['Versace','Charles Greig','BHH Boutique']],
 [HUB,1,0,['Havaianas']],[HUB,1,1,['Sorbet']],
 [D,1,0,['H&M/26/22','The Body Shop','Yokico','Truworths/14/14']],[D,-1,0,['Lindt','Nike/10/12','Naartjie','The North Face','Keedo',"Marcel's",'Woolworths Now Now']],
 [D,1,1,['Ster-Kinekor/26/20','Ocean Basket/10','Wimpy/10']],[D,-1,1,['Tommy Hilfiger','Old School','Steve Madden',"McDonald's/12"]],
 [E_,-1,1,['Sunglass Hut','Psycho Bunny','Replay','Plug & Play','Represent','Al Capone Premium','Apsley']],
 [E_,1,1,['Gant','FIELDS','Inner Secrets','Trenton','Trenery','Old Khaki','VEJA','TSHEPO','Tiger of Sweden','Geri']],
 [N,1,0,['Partners Hair']],[N,1,1,['Kamaldien']]]
const KIOSKS=[[A,26.5,'The Watch Boutique'],[A,48.4,'IQOS'],[A,99.5,'Superfine'],[A,118,'Kapten & Son'],[B,36,'Gratiae'],[C1,30,'Zahava']]

// ---------------------------------------------------------------- pictures, drawn here
// cream tiles of 30 cm, 2.4 m to the picture
const tiles=()=>art(512,512,(g,w)=>{g.fillStyle='#b9a688';g.fillRect(0,0,w,w);for(let i=0;i<8;i++)for(let j=0;j<8;j++){let k=.95+rnd()*.1;g.fillStyle=`rgb(${229*k},${210*k},${176*k})`;g.fillRect(i*64+1,j*64+1,62,62)}
 g.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<900;i++)g.fillRect(rnd()*w,rnd()*w,2,2)})
// the border of dark, white and terracotta mosaic; one metre long, 0.9 m wide
const border=()=>art(256,256,(g,w)=>{g.fillStyle='#d9c6a2';g.fillRect(0,0,w,w);let row=(y,h,a,b,n)=>{for(let i=0;i<n;i++){g.fillStyle=i%2?a:b;g.fillRect(i*w/n,y,w/n+1,h)}}
 for(let s of [0,1]){let y=v=>s?w-v-18:v;row(y(6),18,'#33302e','#e8dcc2',8);row(y(26),18,'#e8dcc2','#33302e',8)}
 g.fillStyle='#33302e';g.fillRect(0,56,w,12);g.fillRect(0,188,w,12);g.fillStyle='#9c4a34';g.fillRect(0,76,w,104)
 g.fillStyle='#7d3626';for(let i=0;i<8;i++)g.fillRect(i*32,76,1.5,104);g.fillRect(0,128,w,1.5)})
// the upstairs panels: small red and buff lozenges
const carpet=()=>art(256,256,(g,w)=>{g.fillStyle='#8f4a38';g.fillRect(0,0,w,w);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let x=i*64+32,y=j*64+32,q=(r,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.fill()};q(30,'#d8c29a');q(21,'#4a3a36');q(13,'#d8c29a');q(6,'#8f4a38')}})
// the east wing: pale polished stone with a star in each tile of 1.5 m
const stars=()=>art(512,512,(g,w)=>{g.fillStyle='#ece6da';g.fillRect(0,0,w,w);for(let i=0;i<500;i++){let k=205+rnd()*40;g.fillStyle=`rgba(${k},${k-6},${k-18},.35)`;g.fillRect(rnd()*w,rnd()*w,3,3)}
 let star=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<16;i++){let a=i*PI/8,q=i%2?r*.42:r;g.lineTo(x+q*cos(a),y+q*sin(a))}g.fill()};star(256,256,215,'#d9cdb8');star(256,256,120,'#f4efe6');for(let x of [0,512])for(let y of [0,512])star(x,y,85,'#cbbba1')
 g.strokeStyle='#bfb6a6';g.lineWidth=2;g.strokeRect(0,0,w,w)})
const bricks=()=>art(512,512,(g,w)=>{g.fillStyle='#8d7f73';g.fillRect(0,0,w,w);let h=w/24;for(let r=0;r<24;r++)for(let i=-1;i<8;i++){let k=.78+rnd()*.42;g.fillStyle=`rgb(${140*k},${78*k},${60*k})`;g.fillRect(i*73.14+(r%2?36:0)+1.5,r*h+1.5,70,h-3)}})
// long boards for the slopes of the roof
const boards=()=>art(256,256,(g,w)=>{g.fillStyle='#eae5da';g.fillRect(0,0,w,w);for(let i=0;i<8;i++){g.fillStyle='#cfc8ba';g.fillRect(0,i*32,w,2);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(0,i*32+2,w,2)}})

// ---------------------------------------------------------------- floors
const near=(v,a,b)=>v<a?a-v:v>b?v-b:0
// how much daylight falls on a spot: full under an opening, less with the distance from it
const lit=(o,s,t,level)=>{let d=9;for(let [a,b,c,e] of o.holes||[])d=Math.min(d,hypot(near(s,a,b),near(t,c,e)));if(o===FOOD)return .92;return level?.82+.14*Math.exp(-d/3):.70+.28*Math.exp(-d/2.4)}
function cuts(a,b,extra,step=2.3){let list=[a,b,...extra.filter(v=>v>a&&v<b)].sort((p,q)=>p-q),out=[];for(let i=1;i<list.length;i++){let n=Math.max(1,Math.ceil((list[i]-list[i-1])/step));for(let k=0;k<n;k++)out.push(list[i-1]+(list[i]-list[i-1])*k/n)}out.push(b);return out}
// Where two malls meet, their rectangles overlap. Only one of them gets the floor there, since two in one plane flicker:
// what is left of a convex shape outside of others, as convex pieces
function leftOver(piece,others){
 let list=[piece],cut=(p,a,b,s)=>{let out=[],f=q=>s*((b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]));p.forEach((q,i)=>{let r=p[(i+1)%p.length],u=f(q),w=f(r);if(u>=0)out.push(q);if(u>0&&w<0||u<0&&w>0)out.push([q[0]+(r[0]-q[0])*u/(u-w),q[1]+(r[1]-q[1])*u/(u-w)])});return out}
 let area=p=>p.reduce((s,q,i)=>{let r=p[(i+1)%p.length];return s+q[0]*r[1]-r[0]*q[1]},0)/2
 for(let o of others){let s=Math.sign(area(o)),next=[]
  for(let p of list){let rest=p,out=[]
   for(let i=0;i<o.length&&rest.length>2;i++){let a=o[i],b=o[(i+1)%o.length],off=cut(rest,a,b,-s);if(off.length>2&&Math.abs(area(off))>1e-4)out.push(off);rest=cut(rest,a,b,s)}
   if(rest.length>2&&Math.abs(area(rest))>1e-4)next.push(...out);else next.push(p)}
  list=next}
 return list}
function floors(o){
 let {f,s0,s1,t0,t1}=o,holes=o.holes||[],S_=cuts(s0,s1,holes.flatMap(h=>[h[0],h[1]])),T_=cuts(t0,t1,holes.flatMap(h=>[h[2],h[3]]))
 let kind=o.k==='nave'||o===HUB||o===D||o===FOOD?'tile':'star',u=kind==='tile'?2.4:1.5
 for(let level of o.level){let y=level*UP,over=[ringEdge,...zones.slice(0,zones.indexOf(o)).filter(q=>q.level.includes(level)).map(shape)].map(p=>p.map(q=>f.to(...q)))
  for(let i=1;i<S_.length;i++)for(let j=1;j<T_.length;j++){
   let [a,b,c,d]=[S_[i-1],S_[i],T_[j-1],T_[j]],ms=(a+b)/2,mt=(c+d)/2,open=level&&holes.some(h=>ms>h[0]&&ms<h[1]&&mt>h[2]&&mt<h[3]);if(open)continue
   for(let L of leftOver([[a,c],[b,c],[b,d],[a,d]],over))for(let i=1;i<L.length-1;i+=2){let Q=[L[0],L[i],L[i+1],L[i+2]||L[i+1]]
    quad(kind,Q.map(([s,t])=>P3(f,s,t,y)),0xffffff,Q.map(([s,t])=>lit(o,s,t,level)),Q.map(([s,t])=>[s/u,t/u]),false)
    if(level)quad('paint',Q.map(([s,t])=>P3(f,s,t,y-SLAB)),0xf1ece2,.74,null,false)}}
  if(level){ // one solid piece per strip between the openings
   let s=s0;for(let h of [...holes,[s1,s1,0,0]]){if(h[0]>s)solid([P3(f,s,t0,y),P3(f,h[0],t0,y),P3(f,h[0],t1,y),P3(f,s,t1,y)],[P3(f,s,t0,y-SLAB),P3(f,h[0],t0,y-SLAB),P3(f,h[0],t1,y-SLAB),P3(f,s,t1,y-SLAB)])
    if(h[1]>h[0])for(let [a,b] of [[t0,h[2]],[h[3],t1]])solid([P3(f,h[0],a,y),P3(f,h[1],a,y),P3(f,h[1],b,y),P3(f,h[0],b,y)],[P3(f,h[0],a,y-SLAB),P3(f,h[1],a,y-SLAB),P3(f,h[1],b,y-SLAB),P3(f,h[0],b,y-SLAB)])
    s=Math.max(s,h[1])}
   for(let h of holes)rim(o,h,y)}
  // borders of mosaic across the floor
  if(kind==='tile'&&o!==HUB){let strip=(a,b,c,d,long,lift=.013)=>quad('border',[P3(f,a,c,y+lift),P3(f,b,c,y+lift),P3(f,b,d,y+lift),P3(f,a,d,y+lift)],0xffffff,level?.88:.86,long?[[a,0],[b,0],[b,1],[a,1]]:[[c,0],[c,1],[d,1],[d,0]],false)
   if(o!==FOOD)for(let s=s0+4.2;s<s1-2;s+=o===A?10.6:12){let free=!level||!holes.some(h=>s+.9>h[0]&&s<h[1]);if(free)strip(s,s+.8,t0+.5,t1-.5,false);else for(let h of holes)if(s+.9>h[0]&&s<h[1])for(let [a,b] of [[t0+.4,h[2]-.2],[h[3]+.2,t1-.4]])strip(s,s+.8,a,b,false)}
   if(level&&o===A)for(let h of holes)for(let [a,b] of [[t0+.6,h[2]-.5],[h[3]+.5,t1-.6]])quad('carpet',[P3(f,h[0]+2.5,a,y+.005),P3(f,h[1]-2.5,a,y+.005),P3(f,h[1]-2.5,b,y+.005),P3(f,h[0]+2.5,b,y+.005)],0xffffff,.86,[[h[0],a],[h[1],a],[h[1],b],[h[0],b]],false)}}
 // small lamps in the ceiling under the galleries
 if(o.level.length===2)for(let s=s0+2;s<s1;s+=3.2)for(let t of o===HUB||o===COURT?[t0+2.2,t1-2.2]:[t0+1.6,t1-1.6]){if(holes.some(h=>s>h[0]-.4&&s<h[1]+.4&&t>h[2]-.4&&t<h[3]+.4))continue
  quad('glow',[P3(f,s-.16,t-.16,UP-SLAB-.01),P3(f,s+.16,t-.16,UP-SLAB-.01),P3(f,s+.16,t+.16,UP-SLAB-.01),P3(f,s-.16,t+.16,UP-SLAB-.01)],0xffe6bd,1.5,null,false)}}
// the edge of an opening: a deep white fascia in black frames, then a rail of steel bars with a wooden top
function railing(f,a,b,c,d,y,style){ // from (s,t) to (s,t)
 let l=hypot(b[0]-a[0],b[1]-a[1])
 let at=(q,h,off=0)=>P3(f,a[0]+(b[0]-a[0])*q/l+off*c,a[1]+(b[1]-a[1])*q/l+off*d,h),n=Math.max(1,Math.round(l/1.7)),brick=style!=='white'
 quad('paint',[at(0,y-1.05),at(l,y-1.05),at(l,y+.12),at(0,y+.12)],0xf6f3ec,[.82,.82,.96,.96],null,true)
 if(brick)for(let h of [y-1.05,y+.12])bar(at(0,h,.03),at(l,h,.03),.07,0x23262a)
 for(let i=0;i<=n;i++){let q=l*i/n;bar(at(q,y-(brick?1.05:0),.03),at(q,y+1.02),.055,brick?0xdfe2e2:0xffffff,.9);if(brick&&i<n+1)bar(at(q,y-1.05,.035),at(q,y+.1,.035),.075,0x23262a)}
 if(brick)for(let h of [.28,.43,.58,.73,.88])bar(at(0,y+h),at(l,y+h),.026,0xe8eaea,.92)
 else quad('glass',[at(0,y+.12),at(l,y+.12),at(l,y+1),at(0,y+1)],0xd8ecec,1,null,false)
 bar(at(0,y+1.05),at(l,y+1.05),.075,brick?0x8a5a35:0xc9ccce)
 solid([at(0,y),at(l,y),at(l,y+1.08),at(0,y+1.08)])}
function rim(o,[a,b,c,d],y){
 let st=o.k==='nave'||o===HUB||o===D?'steel':'white',open=ESCALATORS.filter(e=>e.zone===o&&e.top>=a-1&&e.top<=b+1)
 railing(o.f,[a,c],[b,c],0,1,y,st);railing(o.f,[a,d],[b,d],0,-1,y,st)
 for(let [s,k] of [[a,1],[b,-1]]){ // leave the head of an escalator open
  let gaps=open.filter(e=>Math.abs(e.top-s)<.6).flatMap(e=>[[e.t-1.25,e.t+1.25]]),t=c
  for(let [p,q] of [...gaps,[d,d]]){if(p-t>.3)railing(o.f,[s,t],[s,p],k,0,y,st);t=q}}}

// ---------------------------------------------------------------- escalators. foot and top are places along the mall
const ESCALATORS=[{zone:A,t:0,foot:98.5-23.5,top:88},{zone:COURT,t:0,foot:73,top:86},{zone:HUB,t:20,foot:63,top:50},{zone:D,t:0,foot:65,top:78},{zone:C2,t:0,foot:142-14,top:0}].slice(0,4)
for(let e of ESCALATORS)e.f=e.zone.f

const ringEdge=Array.from({length:32},(_,i)=>[RING[0]+(RING[2]+.3)*cos(i*PI/16),RING[1]+(RING[2]+.3)*sin(i*PI/16)])
const shape=o=>corners(o.f,o.s0,o.s1,o.t0,o.t1),ringShape=Array.from({length:16},(_,i)=>[RING[0]+RING[2]*cos(i*PI/8),RING[1]+RING[2]*sin(i*PI/8)])
// Shops on the end walls of the courts, in the order the walls are built
const END_SHOPS=['Kenzo','Longchamp','Maje','Tory Burch','Marc Jacobs','Sandro','AMIRI','Montblanc','Africology','Vodacom','Nicci','Carlton Hair']
// Along one side of a mall: shops wherever that side is not open to another mall
function openBeside(o,side,s,level){let [x,z]=o.f.at(s,(side>0?o.t1:o.t0)+side*.35);return zones.some(q=>q!==o&&q.level.includes(level)&&inZone(q,x,z))||inRing(x,z,.2)}
function stretches(o,side,level){let out=[],from=null;for(let s=o.s0;s<=o.s1+.01;s+=.1){let shut=!openBeside(o,side,s,level);if(shut&&from===null)from=s;if(!shut&&from!==null){if(s-from>.4)out.push([from,s]);from=null}}if(from!==null&&o.s1-from>.4)out.push([from,o.s1]);return out}
const wallTo=o=>o.k==='nave'?o.eave:o.top||HEAD
function runShops([o,side,level,names]){
 let list=names.map(n=>{let [name,w,d]=n.split('/');return {name,w:+w||6.5,d:+d||8.5}}),free=stretches(o,side,level),total=free.reduce((t,[a,b])=>t+b-a,0),want=list.reduce((t,q)=>t+q.w,0),i=0
 free.forEach(([a,b],n)=>{
  let share=[],sum=0,quota=(b-a)/total*want
  while(i<list.length&&(n===free.length-1||sum+list[i].w*.5<quota||!share.length&&b-a>3)){share.push(list[i]);sum+=list[i++].w}
  if(b-a<2.6||!share.length){plain(o,side,level,a,b);return}
  for(let s=a,k=(b-a)/sum;share.length;){let q=share.shift(),e=s+q.w*k;shop(o,side,level,s,e,q.name,q.d);s=e}})}
function plain(o,side,level,a,b){let t=side>0?o.t1:o.t0,y=level*UP,nave=o.k==='nave'||o===HUB||o===D;quad(nave?'brick':'paint',[P3(o.f,a,t,y),P3(o.f,b,t,y),P3(o.f,b,t,level?HEAD:o===FOOD?HEAD:UP),P3(o.f,a,t,level?HEAD:o===FOOD?HEAD:UP)],nave?0xffffff:0xf5f1ea,.85,[[a/2,0],[b/2,0],[b/2,2],[a/2,2]])}

// ---------------------------------------------------------------- roofs
const STEEL=0xeef0ee
// a half round window in a brick wall; q(s,y) gives a point on the wall, o stands a little proud of it
function lunette(q,o,s,y,r){
 let n=12,p=(i,R)=>[s+R*cos(PI*i/n),y+R*sin(PI*i/n)]
 for(let i=0;i<n;i++){let a=p(i,r),b=p(i+1,r),c=p(i,r+.22),d=p(i+1,r+.22);quad('day',[o(s,y),o(s,y),o(...a),o(...b)],0xffffff,1,[[0,0],[0,0],[a[0]/6,a[1]/6],[b[0]/6,b[1]/6]],false);quad('paint',[o(...a),o(...b),o(...d),o(...c)],0xf3efe6,.95,null,false)}
 for(let i=-3;i<=3;i++){let u=i*r/3.6;bar(o(s+u,y),o(s+u,y+Math.sqrt(r*r-u*u)),.05,0xf6f4ee)}for(let h of [.32,.64]){let u=r*Math.sqrt(1-h*h);bar(o(s-u,y+r*h),o(s+u,y+r*h),.05,0xf6f4ee)}
 quad('paint',[o(s-r-.35,y-.2),o(s+r+.35,y-.2),o(s+r+.35,y),o(s-r-.35,y)],0xf3efe6,.95,null,false)}
function nave(o){
 let {f,s0,s1,h,eave,ridge}=o,P=(s,t,y)=>P3(f,s,t,y),gap=h*.34,slope=t=>eave+(ridge-eave)*(1-Math.abs(t)/h),bay=5.6,n=Math.round((s1-s0)/bay);bay=(s1-s0)/n
 for(let m of [-1,1]){
  // brick over the shops with a white cornice under it, and an arched window in each bay
  let wall=(a,b,y0,y1,kind,c,k,off=0)=>quad(kind,[P(a,m*(h-off),y0),P(b,m*(h-off),y0),P(b,m*(h-off),y1),P(a,m*(h-off),y1)],c,k,[[a/2,y0/2],[b/2,y0/2],[b/2,y1/2],[a/2,y1/2]])
  for(let i=0;i<n;i++){let a=s0+i*bay,b=a+bay,s=(a+b)/2,r=Math.min(1.75,(eave-HEAD-.75));wall(a,b,HEAD,eave,'brick',0xffffff,[.84,.84,.98,.98]);lunette(null,(u,y)=>P(u,m*(h-.07),y),s,HEAD+.85,r)
   box('paint',f,a-.22,a+.22,Math.min(m*h,m*(h-.8)),Math.max(m*h,m*(h-.8)),HEAD+.1,HEAD+.55,0xf6f3ec,{bare:m>0?'t1':'t0'})}
  box('paint',f,s0,s1,Math.min(m*h,m*(h-.32)),Math.max(m*h,m*(h-.32)),HEAD-.04,HEAD+.45,0xf8f5ee,{hard:true,bare:(m>0?'t1':'t0')+' s0 s1'})
  // boarded slope, then glass up to the ridge
  for(let i=0;i<n;i++){let a=s0+i*bay,b=a+bay;quad('board',[P(a,m*h,eave),P(b,m*h,eave),P(b,m*gap,slope(gap)),P(a,m*gap,slope(gap))],0xffffff,[.80,.80,.97,.97],[[a/2,0],[b/2,0],[b/2,2],[a/2,2]],false)
   quad('day',[P(a,m*gap,slope(gap)),P(b,m*gap,slope(gap)),P(b,0,ridge),P(a,0,ridge)],0xffffff,1,[[a/9,0],[b/9,0],[b/9,.4],[a/9,.4]],false)
   for(let k=0;k<4;k++)bar(P(a+bay*k/4,m*gap,slope(gap)-.05),P(a+bay*k/4,0,ridge-.05),.06,0xffffff)}
  for(let t of [gap,gap*.5])bar(P(s0,m*t,slope(t)-.06),P(s1,m*t,slope(t)-.06),.1,0xffffff)
  for(let q of [.55,.8])bar(P(s0,m*h*q,slope(h*q)-.08),P(s1,m*h*q,slope(h*q)-.08),.09,STEEL,.92)}
 // round lattice trusses, one to a bay
 for(let i=0;i<=n;i++){let s=clamp(s0+i*bay,s0+.24,s1-.24),N_=16,arch=(q,r)=>{let a=PI*q/N_;return P(s,-(h-.35-r)*cos(a),HEAD+.6+(ridge-HEAD-1.5-r)*Math.sin(a)**.92)}
  for(let k=0;k<N_;k++){bar(arch(k,0),arch(k+1,0),.11,STEEL);bar(arch(k,.55),arch(k+1,.55),.08,STEEL,.95);bar(k%2?arch(k,0):arch(k,.55),k%2?arch(k+1,.55):arch(k+1,0),.05,STEEL,.9)}
  for(let m of [-1,1]){bar(P(s,m*h,eave-.1),P(s,0,ridge-.15),.1,STEEL,.92)}}}
// the end of a gabled mall above a height: brick beside a joining mall, a wall of glass where it meets the open air
function gable(o,s,y0,glazed){
 let {f,h,eave,ridge}=o,P=(t,y,d=0)=>P3(f,s+d,t,y),slope=t=>eave+(ridge-eave)*(1-Math.abs(t)/h),out=s<=o.s0?.06:-.06
 for(let i=0;i<12;i++){let a=-h+i*h/6,b=a+h/6;quad(glazed?'day':'brick',[P(a,y0),P(b,y0),P(b,slope(b)),P(a,slope(a))],0xffffff,glazed?1:.9,[[a/(glazed?14:2),y0/(glazed?14:2)],[b/(glazed?14:2),y0/(glazed?14:2)],[b/(glazed?14:2),slope(b)/(glazed?14:2)],[a/(glazed?14:2),slope(a)/(glazed?14:2)]],true)}
 if(glazed){let teal=0x8fb0ae;for(let t=-h+.05;t<=h;t+=h/7)bar(P(t,y0,out),P(t,slope(t),out),.1,teal);for(let y=y0;y<ridge-.4;y+=1.15){let w=y<eave?h:h*(ridge-y)/(ridge-eave);bar(P(-w,y,out),P(w,y,out),.08,teal)}
  let arc=i=>P(-(h-.4)*cos(PI*i/14),HEAD+(ridge-HEAD-1)*sin(PI*i/14),out*2);for(let i=0;i<14;i++)bar(arc(i),arc(i+1),.22,0xf4f3ee)}
 else lunette(null,(u,y)=>P(u,y,out),0,Math.max(y0+.9,HEAD+.9),1.7)}
// flat white ceiling with square pyramids of glass over the openings
function ceiling(o,y=o.top||HEAD){
 let {f,s0,s1,t0,t1}=o,holes=(o===FOOD?[-48,-34,-20,-6,8,20].map(t=>[t+60,t+66,4,9]):o===E_?Array.from({length:Math.floor((s1-s0)/7)},(_,i)=>[s0+2+i*7,s0+7+i*7,-1.3,1.3]):o===COURT?[[66,82,-7,7]]:o===HUB?[[52,63,13,30]]:o===N?[[17,22,-1.8,1.8]]:o.holes),S_=cuts(s0,s1,holes.flatMap(h=>[h[0],h[1]]),50),T_=cuts(t0,t1,holes.flatMap(h=>[h[2],h[3]]),50)
 for(let i=1;i<S_.length;i++)for(let j=1;j<T_.length;j++){let [a,b,c,d]=[S_[i-1],S_[i],T_[j-1],T_[j]];if(holes.some(h=>(a+b)/2>h[0]&&(a+b)/2<h[1]&&(c+d)/2>h[2]&&(c+d)/2<h[3]))continue
  quad('paint',[P3(f,a,c,y),P3(f,b,c,y),P3(f,b,d,y),P3(f,a,d,y)],0xf8f5ef,.88)}
 for(let [a,b,c,d] of holes){let up=y+.7,tip=up+Math.min(b-a,d-c)*.42,P=(s,t,h)=>P3(f,s,t,h),K=[[a,c],[b,c],[b,d],[a,d]],m=Math.min(b-a,d-c)/2,long=b-a>d-c,R=long?[[a+m,(c+d)/2],[b-m,(c+d)/2]]:[[(a+b)/2,c+m],[(a+b)/2,d-m]]
  for(let i=0;i<4;i++){let p=K[i],q=K[(i+1)%4];quad('paint',[P(...p,y),P(...q,y),P(...q,up),P(...p,up)],0xffffff,.94,null,false);bar(P(...p,y),P(...q,y),.12,0xffffff)}
  let tops=long?[[0,1],[1,1],[1,0],[0,0]]:[[0,0],[0,1],[1,1],[1,0]]
  for(let i=0;i<4;i++){let p=K[i],q=K[(i+1)%4],[u,v]=tops[i];quad('day',[P(...p,up),P(...q,up),P(...R[v],tip),P(...R[u],tip)],0xffffff,1-.05*(i%2),[p,q,R[v],R[u]].map(w=>[w[0]/9,w[1]/9]),false)
   for(let k=0;k<=4;k++){let g=k/4,e=[p[0]+(q[0]-p[0])*g,p[1]+(q[1]-p[1])*g],z=[R[u][0]+(R[v][0]-R[u][0])*g,R[u][1]+(R[v][1]-R[u][1])*g];bar(P(...e,up),P(...z,tip),k%4?.05:.11,0xffffff)}
   bar(P((p[0]+R[u][0])/2,(p[1]+R[u][1])/2,(up+tip)/2),P((q[0]+R[v][0])/2,(q[1]+R[v][1])/2,(up+tip)/2),.05,0xffffff)}}
 // walls from the top of the openings to a higher ceiling
 if(y>HEAD+.1)for(let [a,b,c,d,l] of [[s0,s1,t0,t0,1],[s0,s1,t1,t1,1],[s0,s0,t0,t1,0],[s1,s1,t0,t1,0]]){if(o===HUB&&l&&c===t0)continue // that side is the main gallery's own brick wall
  quad('paint',[P3(f,a,c,HEAD),P3(f,b,d,HEAD),P3(f,b,d,y),P3(f,a,c,y)],0xf4f0e8,[.84,.84,.95,.95])
  let long=l?b-a:d-c,n=Math.floor(long/5),mid=[(s0+s1)/2,(t0+t1)/2];for(let i=0;i<n;i++){let q=(i+.5)*long/n,at=(u,h)=>l?P3(f,a+u,c+Math.sign(mid[1]-c)*.05,h):P3(f,a+Math.sign(mid[0]-a)*.05,c+u,h);lunette(null,at,q,HEAD+.8,Math.min(1.6,y-HEAD-1.4))}}}
// a row of downlights in the ceiling over the walkways
function lampsIn(o){let y=(o.top||HEAD)-.01;for(let s=o.s0+1.5;s<o.s1;s+=3)for(let t of [o.t0+1.5,o.t1-1.5])quad('glow',[P3(o.f,s-.15,t-.15,y),P3(o.f,s+.15,t-.15,y),P3(o.f,s+.15,t+.15,y),P3(o.f,s-.15,t+.15,y)],0xffe9c4,1.5,null,false)}

// The round hall at the north end: a ring gallery, brick piers, high windows and a white dome
function rotunda(){
 let [x,z,r]=RING,n=32,P=(i,R,y)=>[x+R*cos(i/n*2*PI),y,z+R*sin(i/n*2*PI)],open=(i,level)=>{let q=P(i+.5,r+.5,0);return [C2,N,E_].some(o=>o.level.includes(level)&&inZone(o,q[0],q[2],.2))},hole=5.4
 for(let i=0;i<n;i++){
  for(let [a,b] of [[0,4],[4,8],[8,r+.3]])quad('star',[P(i,a,0),P(i+1,a,0),P(i+1,b,0),P(i,b,0)],0xffffff,a<8?.98:.8,[P(i,a,0),P(i+1,a,0),P(i+1,b,0),P(i,b,0)].map(q=>[q[0]/1.5,q[2]/1.5]),false)
  quad('star',[P(i,hole,UP),P(i+1,hole,UP),P(i+1,r+.3,UP),P(i,r+.3,UP)],0xffffff,.92,[P(i,hole,0),P(i+1,hole,0),P(i+1,r+.3,0),P(i,r+.3,0)].map(q=>[q[0]/1.5,q[2]/1.5]))
  quad('paint',[P(i,hole,UP-SLAB),P(i+1,hole,UP-SLAB),P(i+1,r+.3,UP-SLAB),P(i,r+.3,UP-SLAB)],0xf5f1e8,.76)
  quad('paint',[P(i,hole,UP-1),P(i+1,hole,UP-1),P(i+1,hole,UP+.12),P(i,hole,UP+.12)],0xf8f5ee,.92)
  for(let h of [.3,.5,.7,.9])bar(P(i,hole,UP+h),P(i+1,hole,UP+h),.028,0xe8eaea);bar(P(i,hole,UP+1.05),P(i+1,hole,UP+1.05),.08,0x8a5a35);bar(P(i,hole,UP),P(i,hole,UP+1.05),.05,0xe4e6e6);solid([P(i,hole,UP),P(i+1,hole,UP),P(i+1,hole,UP+1.08),P(i,hole,UP+1.08)])
  for(let level of [0,1]){if(open(i,level))continue;let y=level*UP,top=level?HEAD:UP-SLAB,g=i%4===0
   quad(g?'brick':'paint',[P(i,r,y),P(i+1,r,y),P(i+1,r,top),P(i,r,top)],g?0xffffff:0x2b2724,.9,[[0,0],[1,0],[1,top/2],[0,top/2]])
   if(!g)quad('glow',[P(i+.08,r-.04,y+.35),P(i+.92,r-.04,y+.35),P(i+.92,r-.04,y+2.6),P(i+.08,r-.04,y+2.6)],[0xf0d9ae,0xe9e2d4,0xd9c08e][i%3],.62,null,false);if(!g)dummyFigure(P(i+.5,r-.25,y+.12),[0x2b2d30,0xf4f0e8,0x7b3a34,0x31465e][i*7%4])}
  quad('paint',[P(i,r,HEAD),P(i+1,r,HEAD),P(i+1,r,HEAD+2.6),P(i,r,HEAD+2.6)],0xf6f3ec,.92)
  if(i%2)quad('day',[P(i+.15,r-.05,HEAD+.8),P(i+.85,r-.05,HEAD+.8),P(i+.85,r-.05,HEAD+2),P(i+.15,r-.05,HEAD+2)],0xffffff,1,[[0,0],[.1,0],[.1,.1],[0,.1]],false)
  for(let j=0;j<4;j++){let a=j/4*PI/2,b=(j+1)/4*PI/2,R=q=>r*cos(q),Y=q=>HEAD+2.6+3.6*sin(q);quad('paint',[P(i,R(a),Y(a)),P(i+1,R(a),Y(a)),P(i+1,R(b),Y(b)),P(i,R(b),Y(b))],0xfbf9f4,.86+.1*j/3,null,false)}}
 for(let i=0;i<n;i+=4){let q=P(i,hole+.1,0);drum('paint',q[0],q[2],0,HEAD,.17,0xf4f1ea,1,10,.17,true)}
 for(let level of [0,1])for(let i=2;i<n;i+=8){if(open(i,level))continue;let a=(i+.5)/n*2*PI,f=frame(x+r*cos(a),z+r*sin(a),-sin(a),cos(a));let y=level*UP+3.1;box('paint',f,-1.9,1.9,.1,.42,y-.36,y+.36,0x1d1916);lettering(level?['Shimansky','BOSS'][i>>3&1]:['Caroline Fine Flowers','Skins'][i>>3&1],f,0,.45,y,.6,-1,3.6)}}

// ---------------------------------------------------------------- what stands about
function lampPair(f,s,t){for(let m of [-1,1]){let [x,z]=f.at(s+m*.28,t);drum('paint',x,z,0,8.1,.055,0x57646f,1,6);globe(x,8.4,z,.27)
 for(let i=0;i<10;i++){let a=i/10*2*PI,b=(i+1)/10*2*PI,q=e=>P3(f,s+m*.28+.36*cos(e),t,8.4+.36*sin(e));bar(q(a),q(b),.035,0x57646f)}}}
function endWall(o,s,out,door,kind='paint',top=HEAD){ // a plain end with a door in it, and glass upstairs
 let {f}=o,h=o.t1,P=(t,y,d=0)=>P3(f,s+d*out,t,y);quad(kind,[P(-h,0),P(h,0),P(h,top),P(-h,top)],0xf5f1ea,.88);doorway(f,s+out*.04,door,out)
 let w=h-.8;quad('day',[P(-w,UP+.3,.05),P(w,UP+.3,.05),P(w,HEAD-.4,.05),P(-w,HEAD-.4,.05)],0xffffff,1,[[0,0],[.5,0],[.5,.3],[0,.3]],false);for(let i=0;i<=6;i++)bar(P(-w+w*i/3,UP+.3,.1),P(-w+w*i/3,HEAD-.4,.1),.08,0xffffff);bar(P(-w,UP+1.6,.1),P(w,UP+1.6,.1),.07,0xffffff)}

// ---------------------------------------------------------------- putting it up
function build(){
 for(let o of zones)floors(o)
 for(let run of RUNS)runShops(run)
 let done=new Set(RUNS.map(([o,side,level])=>zones.indexOf(o)+','+side+','+level))
 for(let o of zones)for(let side of [-1,1])for(let level of o.level)if(!done.has(zones.indexOf(o)+','+side+','+level))for(let [a,b] of stretches(o,side,level))plain(o,side,level,a,b)
 // the ends of the rectangles, wherever nothing joins on
 for(let o of zones)for(let [s,out] of [[o.s0,-1],[o.s1,1]])for(let level of o.level){
  if(o===A||o===C1&&out<0||o===N&&out>0)continue
  let y=level*UP,top=level||o===FOOD?HEAD:UP,brick=o.k==='nave'||o===HUB||o===D,from=null
  let wall=(a,b)=>{if(b-a>5&&o!==FOOD&&END_SHOPS.length)return shop({f:frame(...o.f.at(s,a),-o.f.dz,o.f.dx),t0:0,t1:0,k:o.k==='court'&&o!==HUB?'white':'nave'},-out,level,0,b-a,END_SHOPS.shift(),8)
   if(b-a>.15)quad(brick?'brick':'paint',[[a,y],[b,y],[b,top],[a,top]].map(([t,y])=>P3(o.f,s+out*.03,t,y)),brick?0xffffff:0xf5f1ea,.86,[[a/2,0],[b/2,0],[b/2,2],[a/2,2]])}
  for(let t=o.t0;t<=o.t1;t+=.1){let [x,z]=o.f.at(s+out*.3,t),shut=!zones.some(q=>q!==o&&q.level.includes(level)&&inZone(q,x,z))&&!inRing(x,z,.2);if(shut&&from===null)from=t;if(!shut&&from!==null){wall(from,t);from=null}}
  if(from!==null)wall(from,o.t1)}
 nave(A);nave(B);gable(A,A.s0,2.9,true);gable(A,A.s1,2.9,true);doorway(FA,A.s0,A.h,1);doorway(FA,A.s1,A.h,-1);gable(B,B.s0+.1,HEAD,false);gable(B,B.s1-.1,HEAD,false)
 for(let o of [C1,COURT,C2,HUB,D,FOOD,E_,N]){ceiling(o);lampsIn(o)}
 endWall(C1,C1.s0,1,2.6);endWall(N,N.s1,-1,2.4)
 // the gallery over the food court ends in a rail; the food court looks out through a long window
 railing(FD,[D.s1,D.t0],[D.s1,D.t1],1,0,UP,'steel')
 for(let [a,b] of [[-58,-4],[4,29]]){let P=(t,y,d=0)=>P3(FD,94.95-d,t,y);quad('day',[P(a,.6),P(b,.6),P(b,6.5),P(a,6.5)],0xffffff,1,[[0,0],[(b-a)/14,0],[(b-a)/14,.5],[0,.5]],false);for(let t=a;t<=b+.01;t+=(b-a)/Math.round((b-a)/2))bar(P(t,.6,.05),P(t,6.5,.05),.1,0xffffff);for(let y of [.6,2.8,6.5])bar(P(a,y,.05),P(b,y,.05),.12,0xffffff)}
 doorway(FD,94.96,3,-1);rotunda()
 for(let [o,s,name] of KIOSKS)kiosk(o,s,name,o===A?1.7:1.15)
 for(let h of A.holes)for(let s of [h[0]+2,h[1]-2])for(let t of [-3.05,3.05])if(s>12)lampPair(FA,s,t)
 for(let h of B.holes)for(let t of [-1.9,1.9])lampPair(FB,(h[0]+h[1])/2,t)
 // the big round information sign at the head of the main escalators, and a desk under the crossing
 {let [x,z]=FA.at(70.5,0),f=frame(x,z,-FA.dz,FA.dx);drum('paint',x,z,0,1.1,1.5,0x2b3f52,1,20,1.5,true);for(let i=0;i<20;i++){let a=i/20*2*PI,b=(i+1)/20*2*PI;for(let d of [-.06,.06])quad('paint',[P3(f,0,d,2.4),P3(f,0,d,2.4),P3(f,.75*cos(a),d,2.4+.75*sin(a)),P3(f,.75*cos(b),d,2.4+.75*sin(b))],0x1f3550,1,null,false)}
  for(let m of [-1,1]){box('glow',f,-.09,.09,m*.08-.01,m*.08+.01,1.95,2.5,0xffffff,{hard:false,glow:true});box('glow',f,-.09,.09,m*.08-.01,m*.08+.01,2.62,2.8,0xffffff,{hard:false,glow:true})}bar([x,1.1,z],[x,1.8,z],.08,0x57646f)}
 for(let [o,s,t,level] of [[A,3.5,4.6,0],[A,3.5,-4.6,0],[A,48.5,-4.8,1],[A,69,5.2,1],[A,90.5,4.8,1],[A,111,-4.8,1],[HUB,67.5,9,0],[HUB,67,35,0],[COURT,60,11.5,0],[COURT,60,-11.5,0],[COURT,88,11.5,1],[COURT,88,-11.5,1],[D,60,3.4,0],[FOOD,57,9,0],[FOOD,89.5,11.5,0],[C1,21.5,0,1],[C2,110.5,0,1],[B,B.s0+24,0,1]])PLANTS.push([...o.f.at(s,t),level*UP])
 for(let [o,s,t,level] of [[A,27,-1.2,0],[A,27,1.2,0],[A,111.5,1.4,0],[HUB,60,12,0],[C1,37.5,0,0],[C2,94,2,0],[D,41,0,0],[B,B.s0+21,0,0],[COURT,60,5,0]])bench(o.f,s,t,level*UP)
 for(let t=-56;t<28;t+=3.1)for(let s of [87.6,90.2,92.8])if(Math.abs(t)>5||s<90)if(hash(s,t)<.86&&Math.abs(t)>2.5)TABLES.push([...FD.at(s,t),0,hash(t,s)*3])
}
const crowd=({walk_,person_})=>{
 for(let t of [-4.6,-3.9,3.9,4.7])walk_(FA,3,A.s1-4,t,0,11);for(let t of [-5.4,-4.5,4.6,5.5])walk_(FA,3,A.s1-4,t,UP,6)
 for(let t of [-3.6,3.6])walk_(FB,B.s0+1,B.s1+6,t,0,12);for(let t of [-3.7,3.7])walk_(FB,B.s0+1,B.s1+2,t,UP,6)
 for(let t of [-3.9,3.9])walk_(FC,4,C2.s1,t,0,16);for(let t of [-4,4])walk_(FC,4,56,t,UP,6);for(let t of [-3.9,3.9])walk_(FC,93,C2.s1,t,UP,6)
 for(let t of [-3.6,3.6])walk_(FD,D.s0+1,D.s1+3,t,0,11);for(let t of [-3.6,3.6])walk_(FD,D.s0+1,D.s1-2,t,UP,6)
 for(let t of [-1.8,1.6])walk_(FE,E_.s0+1,E_.s1-1,t,UP,9)
 {let f=frame(...FD.at(84.6,0),-FD.dz,FD.dx);walk_(f,-57,28,0,0,12)}}
const posts=post=>{
 post(FA,4,A.s1-5,4.3,0,.2);post(FA,4,A.s1-5,-4.3,0,.8);post(FA,4,A.s1-5,5,UP,.6)
 post(FB,B.s0+1,B.s1+5,3.4,0,.5);post(FB,B.s0+1,B.s1+2,-3.7,UP,.3)
 post(FC,4,C2.s1,-3.7,0,.15);post(FC,4,C2.s1,3.7,0,.85);post(FC,4,56,4,UP,.5);post(FC,93,C2.s1,-3.8,UP,.5)
 post(FD,D.s0+1,D.s1+3,3.4,0,.4);post(FD,D.s0+1,D.s1-2,-3.5,UP,.7);post(frame(...FD.at(84.6,0),-FD.dz,FD.dx),-57,28,0,0,.3);post(FE,E_.s0+1,E_.s1-1,1.2,UP,.5)}
const label=(x,z,l)=>(inRing(x,z)?'Rotunda':inZone(FOOD,x,z)?'Food court':inZone(HUB,x,z)?'Centre court':inZone(COURT,x,z)?'East court':'Victoria Wharf')+(l?' · upper level':'')
const nameAt=([o,name])=>{let p=shape(o);return [p.reduce((s,q)=>s+q[0],0)/4,p.reduce((s,q)=>s+q[1],0)/4,name,o===FOOD?0:34]}
Object.assign(wharf,{name:'Victoria Wharf',area:'V&A Waterfront',levels:[0,UP],floors:['Ground floor','Upper floor'],doors:DOORS,escalators:ESCALATORS,bounds:[3120,-1540,3420,-1230],opens:9,shuts:21,
 brick:o=>o.k==='nave'||o===HUB||o===D,counter:o=>o===FOOD,top:(level,o)=>level||o===FOOD?HEAD:UP-SLAB,
 taken:(c,level,o)=>zones.some(z=>z!==o&&z.level.includes(level)&&overlap(c,shape(z)))||overlap(c,ringShape),
 mats:{tile:[tiles],star:[stars],border:[border],carpet:[carpet],brick:[bricks,true],board:[boards,true]},
 build,crowd,posts,label,
 areas:l=>[...zones.filter(o=>o.level.includes(l)).map(shape),ringShape],
 holes:l=>l?[...zones.flatMap(o=>(o.holes||[]).map(h=>corners(o.f,...h))),Array.from({length:24},(_,i)=>[RING[0]+5.4*cos(i*PI/12),RING[1]+5.4*sin(i*PI/12)])]:[],
 stands:KIOSKS.map(([o,s])=>[corners(o.f,s-2,s+2,-1.3,1.3),0]),
 tags:l=>[[HUB,'Centre court'],[COURT,'East court'],[FOOD,'Food court']].filter(([o])=>o.level.includes(l)).map(nameAt)})
open()
})()
