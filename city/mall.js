// The inside of Victoria Wharf, the mall at the V&A Waterfront. It is a scene of its own: while the player is in it
// the city is neither drawn nor moved, and nothing here is built before the first visit. Plan positions are the
// real ones (metres, as outside), with y = 0 on the ground floor, so the map and the doors need no conversion.
// The README says where the plan and the shops come from. index.html reaches all of this through `mall`.
;(()=>{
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
const B3=(a,b,c)=>[a,b,c]
// A straight mall has a frame: s along it, t to its right, both in metres from its start
function frame(x,z,dx,dz){let l=hypot(dx,dz);dx/=l;dz/=l;return {x,z,dx,dz,at:(s,t)=>[x+dx*s-dz*t,z+dz*s+dx*t],to:(X,Z)=>[(X-x)*dx+(Z-z)*dz,-(X-x)*dz+(Z-z)*dx]}}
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

// ---------------------------------------------------------------- geometry, collected by material
const bins={},fresh=()=>({p:[],c:[],u:[],i:[]}),bin=k=>bins[k]??=fresh()
let solidQuads=[],shutters=[]
const tones=new Map(),tone=c=>{if(!tones.has(c)){let q=new T.Color(c);tones.set(c,[q.r,q.g,q.b])}return tones.get(c)}
// The light in here is worked into the colours: k is how bright a face is, one number or one for each corner
function quad(kind,q,colour,k=1,uv=null,hard=true){
 let b=bin(kind),n=b.p.length/3,[r,g,l]=tone(colour),lamp=kind==='glow'||kind==='exit'||kind==='day'||kind==='sign'
 for(let i=0;i<4;i++){let v=k.length?k[i]:k;if(!lamp)v*=v;b.p.push(...q[i]);b.c.push(r*v,g*v,l*v);uv?b.u.push(...uv[i]):b.u.push(0,0)}
 b.i.push(n,n+1,n+2,n,n+2,n+3);if(hard)solidQuads.push(q)}
const P3=(f,s,t,y)=>{let [x,z]=f.at(s,t);return [x,y,z]}
// a box in a frame. Its sides darken a little towards the floor.
function box(kind,f,s0,s1,t0,t1,y0,y1,colour,{k=1,hard=true,top=true,under=true,glow=false}={}){
 let P=(s,t,y)=>P3(f,s,t,y),w=glow?[1,1,1,1,1,1]:[.86,.86,.74,.74,1,.55],low=glow?1:y1-y0>.5?.8:1
 let side=(a,b,c,d,m,u)=>quad(kind,[P(a,b,y0),P(c,d,y0),P(c,d,y1),P(a,b,y1)],colour,[k*m*low,k*m*low,k*m,k*m],[[0,y0/2],[u/2,y0/2],[u/2,y1/2],[0,y1/2]],hard)
 side(s0,t0,s1,t0,w[0],s1-s0);side(s0,t1,s1,t1,w[1],s1-s0);side(s0,t0,s0,t1,w[2],t1-t0);side(s1,t0,s1,t1,w[3],t1-t0)
 let lid=(y,m)=>quad(kind,[P(s0,t0,y),P(s1,t0,y),P(s1,t1,y),P(s0,t1,y)],colour,k*m,[[0,0],[(s1-s0)/2,0],[(s1-s0)/2,(t1-t0)/2],[0,(t1-t0)/2]],hard)
 if(top)lid(y1,w[4]);if(under)lid(y0,w[5])}
// a thin steel member between two points
const beamA=new T.Vector3(),beamB=new T.Vector3(),beamU=new T.Vector3(),beamV=new T.Vector3()
function bar(a,b,w,colour,k=1,kind='paint'){
 beamA.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();beamU.set(0,1,0);if(Math.abs(beamA.y)>.9)beamU.set(1,0,0)
 beamV.crossVectors(beamA,beamU).normalize().multiplyScalar(w/2);beamU.crossVectors(beamV,beamA).normalize().multiplyScalar(w/2)
 let R=(p,i)=>{let u=i===0||i===3?-1:1,v=i<2?-1:1;return [p[0]+beamU.x*u+beamV.x*v,p[1]+beamU.y*u+beamV.y*v,p[2]+beamU.z*u+beamV.z*v]}
 for(let i=0;i<4;i++){let j=(i+1)%4;quad(kind,[R(a,i),R(b,i),R(b,j),R(a,j)],colour,k*[.7,.82,1,.82][i],null,false)}}
const drum=(kind,x,z,y0,y1,r,colour,k=1,n=10,r1=r,hard=false)=>{for(let i=0;i<n;i++){let a=i/n*2*PI,b=(i+1)/n*2*PI,m=.78+.2*cos(a-1)
 quad(kind,[[x+r*cos(a),y0,z+r*sin(a)],[x+r*cos(b),y0,z+r*sin(b)],[x+r1*cos(b),y1,z+r1*sin(b)],[x+r1*cos(a),y1,z+r1*sin(a)]],colour,kind==='glow'?k:k*m,null,hard)
 quad(kind,[[x,y1,z],[x,y1,z],[x+r1*cos(a),y1,z+r1*sin(a)],[x+r1*cos(b),y1,z+r1*sin(b)]],colour,k,null,false)}}
const globe=(x,y,z,r)=>{for(let j=0;j<5;j++){let a=PI*j/5,b=PI*(j+1)/5;for(let i=0;i<8;i++){let u=i/8*2*PI,v=(i+1)/8*2*PI,P=(e,w)=>[x+r*sin(e)*cos(w),y+r*cos(e),z+r*sin(e)*sin(w)];quad('glow',[P(a,u),P(a,v),P(b,v),P(b,u)],0xfff0d2,1.25,null,false)}}}

// ---------------------------------------------------------------- pictures, drawn here
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
function art(w,h,fn,repeat=true){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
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
const slats=()=>art(64,64,(g,w)=>{g.fillStyle='#9a9fa3';g.fillRect(0,0,w,w);for(let i=0;i<4;i++){g.fillStyle='#6d7276';g.fillRect(0,i*16,w,3);g.fillStyle='#b7bcbf';g.fillRect(0,i*16+3,w,3)}})
const sky=()=>art(512,512,(g,w)=>{let q=g.createLinearGradient(0,0,0,w);q.addColorStop(0,'#bcd9f0');q.addColorStop(1,'#e9f4fb');g.fillStyle=q;g.fillRect(0,0,w,w);for(let i=0;i<60;i++){let x=rnd()*w,y=rnd()*w,r=20+rnd()*60,c=g.createRadialGradient(x,y,0,x,y,r);c.addColorStop(0,'rgba(255,255,255,.35)');c.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=c;for(let u of [-w,0,w])for(let v of [-w,0,w]){g.setTransform(1,0,0,1,u,v);g.fillRect(x-r,y-r,2*r,2*r)}g.setTransform(1,0,0,1,0,0)}})
// shop names: 4 across and 42 down on one sheet
const signs=[],signAt=new Map(),SIGN_W=4,SIGN_H=42
function signCell(name){let k=name.toUpperCase();if(!signAt.has(k)){signAt.set(k,signs.length);signs.push(name)}let n=signAt.get(k);if(n>=SIGN_W*SIGN_H)return null;let i=n%SIGN_W,j=Math.floor(n/SIGN_W);return [i/SIGN_W,1-(j+1)/SIGN_H,(i+1)/SIGN_W,1-j/SIGN_H]}
const signSheet=()=>art(2048,2016,(g,w,h)=>{let W=w/SIGN_W,H=h/SIGN_H;g.clearRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff'
 signs.forEach((s,n)=>{let f=['bold 32px Arial','32px Georgia','bold 32px Georgia','32px Arial','bold 30px "Trebuchet MS",Arial'][n*7%5];g.font=f;let t=n%3?s.toUpperCase():s,k=Math.min(1,(W-24)/g.measureText(t).width);g.save();g.translate((n%SIGN_W+.5)*W,(Math.floor(n/SIGN_W)+.52)*H);g.scale(k,1);g.fillText(t,0,0);g.restore()})},false)
// letters facing +-t of a frame, centred on s
function lettering(name,f,s,t,y,h,side,w=99,colour=0xffffff,k=1.15){
 let c=signCell(name);if(!c)return;let W=Math.min(w,h*512/48),H=W*48/512,a=s+side*W/2,b=s-side*W/2
 quad('sign',[P3(f,a,t,y-H/2),P3(f,b,t,y-H/2),P3(f,b,t,y+H/2),P3(f,a,t,y+H/2)],colour,k,[[c[0],c[1]],[c[2],c[1]],[c[2],c[3]],[c[0],c[3]]],false)}

// ---------------------------------------------------------------- floors
const near=(v,a,b)=>v<a?a-v:v>b?v-b:0
// how much daylight falls on a spot: full under an opening, less with the distance from it
const lit=(o,s,t,level)=>{let d=9;for(let [a,b,c,e] of o.holes||[])d=Math.min(d,hypot(near(s,a,b),near(t,c,e)));if(o===FOOD)return .92;return level?.82+.14*Math.exp(-d/3):.70+.28*Math.exp(-d/2.4)}
function cuts(a,b,extra,step=2.3){let list=[a,b,...extra.filter(v=>v>a&&v<b)].sort((p,q)=>p-q),out=[];for(let i=1;i<list.length;i++){let n=Math.max(1,Math.ceil((list[i]-list[i-1])/step));for(let k=0;k<n;k++)out.push(list[i-1]+(list[i]-list[i-1])*k/n)}out.push(b);return out}
function floors(o){
 let {f,s0,s1,t0,t1}=o,holes=o.holes||[],S_=cuts(s0,s1,holes.flatMap(h=>[h[0],h[1]])),T_=cuts(t0,t1,holes.flatMap(h=>[h[2],h[3]]))
 let kind=o.k==='nave'||o===HUB||o===D||o===FOOD?'tile':'star',u=kind==='tile'?2.4:1.5
 for(let level of o.level){let y=level*UP
  for(let i=1;i<S_.length;i++)for(let j=1;j<T_.length;j++){
   let [a,b,c,d]=[S_[i-1],S_[i],T_[j-1],T_[j]],ms=(a+b)/2,mt=(c+d)/2,open=level&&holes.some(h=>ms>h[0]&&ms<h[1]&&mt>h[2]&&mt<h[3]);if(open)continue
   let L=[[a,c],[b,c],[b,d],[a,d]]
   quad(kind,L.map(([s,t])=>P3(f,s,t,y)),0xffffff,L.map(([s,t])=>lit(o,s,t,level)),L.map(([s,t])=>[s/u,t/u]),false)
   if(level)quad('paint',L.map(([s,t])=>P3(f,s,t,y-SLAB)),0xf1ece2,.74,null,false)}
  if(level){ // one solid piece per strip between the openings
   let s=s0;for(let h of [...holes,[s1,s1,0,0]]){if(h[0]>s)solidQuads.push([P3(f,s,t0,y),P3(f,h[0],t0,y),P3(f,h[0],t1,y),P3(f,s,t1,y)],[P3(f,s,t0,y-SLAB),P3(f,h[0],t0,y-SLAB),P3(f,h[0],t1,y-SLAB),P3(f,s,t1,y-SLAB)])
    if(h[1]>h[0])for(let [a,b] of [[t0,h[2]],[h[3],t1]])solidQuads.push([P3(f,h[0],a,y),P3(f,h[1],a,y),P3(f,h[1],b,y),P3(f,h[0],b,y)],[P3(f,h[0],a,y-SLAB),P3(f,h[1],a,y-SLAB),P3(f,h[1],b,y-SLAB),P3(f,h[0],b,y-SLAB)])
    s=Math.max(s,h[1])}
   for(let h of holes)rim(o,h,y)}
  // borders of mosaic across the floor
  if(kind==='tile'&&o!==HUB){let strip=(a,b,c,d,long,lift=.006)=>quad('border',[P3(f,a,c,y+lift),P3(f,b,c,y+lift),P3(f,b,d,y+lift),P3(f,a,d,y+lift)],0xffffff,level?.88:.86,long?[[a,0],[b,0],[b,1],[a,1]]:[[c,0],[c,1],[d,1],[d,0]],false)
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
 solidQuads.push([at(0,y),at(l,y),at(l,y+1.08),at(0,y+1.08)])}
function rim(o,[a,b,c,d],y){
 let st=o.k==='nave'||o===HUB||o===D?'steel':'white',open=ESCALATORS.filter(e=>e.zone===o&&e.top>=a-1&&e.top<=b+1)
 railing(o.f,[a,c],[b,c],0,1,y,st);railing(o.f,[a,d],[b,d],0,-1,y,st)
 for(let [s,k] of [[a,1],[b,-1]]){ // leave the head of an escalator open
  let gaps=open.filter(e=>Math.abs(e.top-s)<.6).flatMap(e=>[[e.t-1.25,e.t+1.25]]),t=c
  for(let [p,q] of [...gaps,[d,d]]){if(p-t>.3)railing(o.f,[s,t],[s,p],k,0,y,st);t=q}}}

// ---------------------------------------------------------------- escalators. foot and top are places along the mall
const ESCALATORS=[{zone:A,t:0,foot:98.5-23.5,top:88},{zone:COURT,t:0,foot:73,top:86},{zone:HUB,t:20,foot:63,top:50},{zone:D,t:0,foot:65,top:78},{zone:C2,t:0,foot:142-14,top:0}].slice(0,4)
const stepsOf=[]
function escalator({zone:{f},t,foot,top}){
 let run=top-foot,dir=Math.sign(run),l=Math.abs(run),P=(q,u,y)=>P3(f,foot+dir*q,t+u,y),flat=1.3,rise=q=>UP*clamp((q-flat)/(l-2*flat),0,1)
 for(let m of [-1,1]){let mid=m*.58
  for(let [a,b] of [[0,flat],[flat,l-flat],[l-flat,l+.1]])solidQuads.push([P(a,mid-.52,rise(a)+.02),P(b,mid-.52,rise(b)+.02),P(b,mid+.52,rise(b)+.02),P(a,mid+.52,rise(a)+.02)])
  stepsOf.push({f,foot,dir,l,flat,rise,t:t+mid,way:m*dir})}
 for(let u of [-1.12,0,1.12]){
  let w=.045
  for(let [a,b] of [[0,flat],[flat,l-flat],[l-flat,l]]){
   quad('glass',[P(a,u,rise(a)+.1),P(b,u,rise(b)+.1),P(b,u,rise(b)+.95),P(a,u,rise(a)+.95)],0xcfe0e2,1,null,true)
   bar(P(a,u,rise(a)+.98),P(b,u,rise(b)+.98),.09,0x1c1e20);for(let e of [-w,w])bar(P(a,u+e,rise(a)+.09),P(b,u+e,rise(b)+.09),.16,0xb9bdbf)}}
 for(let u of [-1.14,1.14])quad('paint',[P(flat,u,0),P(l,u,0),P(l,u,rise(l)),P(flat,u,rise(flat))],0xd9d6cf,.72)
 quad('paint',[P(flat,-1.14,-.02),P(l,-1.14,UP-.5),P(l,1.14,UP-.5),P(flat,1.14,-.02)],0xe4e1da,.6)}

// ---------------------------------------------------------------- shops
const rooms=[[],[]] // corners of every room so far, so that no two share a place
const overlap=(p,q)=>{for(let [a,b] of [[p,q],[q,p]])for(let i=0;i<a.length;i++){let [x,z]=a[i],[u,v]=a[(i+1)%a.length],nx=v-z,nz=x-u,lo=(r)=>Math.min(...r.map(c=>c[0]*nx+c[1]*nz)),hi=(r)=>Math.max(...r.map(c=>c[0]*nx+c[1]*nz));if(hi(a)<=lo(b)+.02||hi(b)<=lo(a)+.02)return false}return true}
const corners=(f,s0,s1,t0,t1)=>[f.at(s0,t0),f.at(s1,t0),f.at(s1,t1),f.at(s0,t1)]
const shape=o=>corners(o.f,o.s0,o.s1,o.t0,o.t1),ringShape=Array.from({length:16},(_,i)=>[RING[0]+RING[2]*cos(i*PI/8),RING[1]+RING[2]*sin(i*PI/8)])
const LOOKS=[{wall:0xf2eee6,floor:0xb58a5f,goods:[0x2b2d30,0xe9e4da,0x7b8a94,0xa88a5c]},{wall:0x34363a,floor:0x9d978d,goods:[0xe8e6e0,0xb5423a,0x31465e,0xd9a94a]},{wall:0xe6ddcf,floor:0xcfc6b8,goods:[0xc58a7c,0xf4f0e8,0x55757a,0x8a6a4c]},{wall:0xfaf9f6,floor:0xe2ded6,goods:[0x1f2226,0xc9b8a0,0xffffff,0x5a6b7e]},{wall:0x5b4433,floor:0x7a5a40,goods:[0xd8c29a,0x2c3a30,0xefe6d4,0x9c4a34]}]
const FOODISH=/bean|cafe|caffe|grill|belthazar|karibu|baia|kauai|tang|gibson|spur|starbucks|primi|milk|willoughby|tashas|ladur|basket|wimpy|mcdonald|kfc|nando|steers|pizza|anat|asia|choice|kreme|cinnabon|kleinsky|marcel|now now|gelato|bootlegger/i
function shop(o,side,level,a,b,name,depth){
 let {f}=o,t=side>0?o.t1:o.t0,y=level*UP,w=b-a,food=FOODISH.test(name),counter=o===FOOD
 let d=Math.max(depth,2),hit=()=>{let c=corners(f,a+.05,b-.05,Math.min(t+side*.05,t+side*d),Math.max(t+side*.05,t+side*d));return zones.some(z=>z!==o&&z.level.includes(level)&&overlap(c,shape(z)))||overlap(c,ringShape)&&true||rooms[level].some(r=>overlap(c,r))}
 while(d>2.4&&hit())d-=.6
 // a wide shop that is partly in the way of another keeps a room behind the rest of its front
 if((d<=2.4||hit())&&w>8){shop(o,side,level,a,(a+b)/2,name,depth);shop(o,side,level,(a+b)/2,b,name,depth);return}
 let head=y+3.2,q=signCell(name)===null
 // piers and the wall over the shopfront
 let nave=o.k==='nave'||o===HUB||o===D,pier=nave?'brick':'paint',pc=nave?0xffffff:0xf3efe7,top=level||counter?HEAD:UP-SLAB
 for(let s of [a,b])box(pier,f,s-.28,s+.28,Math.min(t,t-side*.14),Math.max(t,t-side*.14),y,top,pc,{under:false,top:false,k:.92})
 let band=(y0,y1,c,k,kind='paint')=>quad(kind,[P3(f,a,t,y0),P3(f,b,t,y0),P3(f,b,t,y1),P3(f,a,t,y1)],c,k,null,true)
 band(y+3.5,top,nave?0xefe9dc:0xf8f5ee,[.86,.86,.8,.8])
 let own=[...name].reduce((n,c)=>(n*31+c.charCodeAt(0))%9973,7),look=LOOKS[own%LOOKS.length],dark=nave||own%5<2,fas=dark?[0x1e2023,0x2c3138,0x40291c,0x5b1f1c,0x203a34][(own>>3)%5]:0xfbfaf7
 band(y+2.8,y+3.5,fas,1);lettering(name,f,(a+b)/2,t-side*.06,y+3.15,.62,side,w-1.3,dark?0xffffff:0x1c1e20,dark?1.35:1)
 if(d<=2.4||hit()){ // no room behind: a lit window with goods in it
  band(y,y+2.8,0x2b2d30,.95);for(let s=a+.6;s<b-1.3;s+=1.3){quad('glow',[P3(f,s,t-side*.02,y+.35),P3(f,s+1.1,t-side*.02,y+.35),P3(f,s+1.1,t-side*.02,y+2.6),P3(f,s,t-side*.02,y+2.6)],[0xf0e4ca,0xe4d6bd,0xefe9dd][Math.floor(hash(s,a)*3)],.72,null,false);if(hash(s,7)<.6)dummyFigure(P3(f,s+.55,t-side*.03,y+.3),look.goods[Math.floor(hash(s,b)*4)])}return}
 rooms[level].push(Object.assign(corners(f,a,b,Math.min(t,t+side*d),Math.max(t,t+side*d)),{shop:name,mid:f.at((a+b)/2,t+side*d/2),w,d,turn:Math.atan2(f.dz,f.dx)}))
 a+=.12;b-=.12
 let e=t+side*d,X=(s,u,h)=>P3(f,s,t+side*u,h),k0=1.02
 // the room itself, evenly lit
 quad('paint',[X(a,0,y+.01),X(b,0,y+.01),X(b,d,y+.01),X(a,d,y+.01)],look.floor,[.86,.86,.95,.95]);quad('paint',[X(a,.03,head),X(b,.03,head),X(b,d,head),X(a,d,head)],0xf7f4ee,.88)
 for(let s of [a+.02,b-.02])quad('paint',[X(s,.03,y),X(s,d,y),X(s,d,head),X(s,.03,head)],look.wall,[.8,.82,k0,.98]);quad('paint',[X(a,d,y),X(b,d,y),X(b,d,head),X(a,d,head)],look.wall,[.86,.86,1.05,1.05])
 for(let u=1.4;u<d-.6;u+=2.4)for(let s=a+1.2;s<b-.8;s+=2.2)quad('glow',[X(s-.45,u-.09,head-.015),X(s+.45,u-.09,head-.015),X(s+.45,u+.09,head-.015),X(s-.45,u+.09,head-.015)],0xfff3dc,1.6,null,false)
 let stuff=(s0,s1,u0,u1,y0,y1,c,opt)=>box('paint',f,s0,s1,Math.min(t+side*u0,t+side*u1),Math.max(t+side*u0,t+side*u1),y0,y1,c,{under:false,...opt})
 if(counter){shutter(X,a+.2,b-.2,y,y+2.8) // food court: an open counter with the menu lit up over it
  stuff(a+.35,b-.35,.1,.8,y,y+1.08,fas===0xfbfaf7?0x8a3b2c:fas);stuff(a+.3,b-.3,.02,.88,y+1.08,y+1.14,0xe9e6e0);stuff(a+.3,b-.3,d-.6,d-.05,y,y+1,0xb9bdc0)
  for(let s=a+.6;s+1.3<b-.4;s+=1.45){let c=[0xd9a94a,0xb5423a,0xe8ddc4][Math.floor(hash(s,a)*3)];quad('glow',[X(s,1,y+2.05),X(s+1.3,1,y+2.05),X(s+1.3,1,y+2.75),X(s,1,y+2.75)],0x2a2320,1,null,false);for(let r=0;r<4;r++)quad('glow',[X(s+.1,.98,y+2.14+r*.14),X(s+.5+hash(r,s)*.6,.98,y+2.14+r*.14),X(s+.5+hash(r,s)*.6,.98,y+2.2+r*.14),X(s+.1,.98,y+2.2+r*.14)],c,1.1,null,false)}
  for(let s=a+.7;s<b-.6;s+=1.1)stuff(s,s+.5,.25,.6,y+1.14,y+1.42,look.goods[Math.floor(hash(s,9)*4)],{hard:false});return}
 shutter(X,a+.2,b-.2,y,y+2.8)
 // shopfront: glass either side of an open doorway
 let gap=Math.min(2.6,w*.42),m=(a+b)/2+(w>6.5?(hash(b,a)-.5)*(w-gap-3):0),frame_=nave?0x24272a:0xc9ccce
 let left=m-gap/2,right=m+gap/2;if(w>13){left=m-2.4;right=m+2.4}
 for(let [p,r] of [[a+.28,left],[right,b-.28]]){if(r-p<.25)continue
  quad('glass',[X(p,0,y+.12),X(r,0,y+.12),X(r,0,y+2.8),X(p,0,y+2.8)],0xd8e8ea,1,null,true)
  stuff(p,r,0,.09,y,y+.14,frame_);for(let n=Math.max(1,Math.round((r-p)/1.6)),i=0;i<=n;i++){let s=p+(r-p)*i/n;bar(X(s,0,y),X(s,0,y+2.8),.07,frame_)}
  // things on show behind the glass
  if(!food)for(let s=p+.55;s<r-.35;s+=.95){let c=look.goods[Math.floor(hash(s,b)*4)];if(hash(s,a)<.55)dummyFigure(X(s,.55,y),c);else{stuff(s-.24,s+.24,.35,.8,y,y+.55+hash(a,s)*.5,look.wall);stuff(s-.12,s+.12,.45,.7,y+1,y+1.3,c,{hard:false})}}}
 if(food){let [cx,cs]=[d-1.5,look.goods[2]];stuff(a+1,b-1,cx,cx+.7,y,y+1.05,fas===0xfbfaf7?0x5b4433:fas);stuff(a+.95,b-.95,cx-.05,cx+.75,y+1.05,y+1.1,0xe9e6e0)
  for(let s=a+.8;s<b-.8;s+=.6)for(let h of [1.5,1.9,2.3])if(hash(s,h)<.8)stuff(s,s+.34,d-.32,d-.06,y+h,y+h+.24,look.goods[Math.floor(hash(h,s)*4)],{hard:false})
  for(let u=1.7;u<d-2.6;u+=2.2)for(let s=a+1.4;s<b-1;s+=2.3)if(Math.abs(s-m)>1.1)TABLES.push([...f.at(s,t+side*u),y,hash(s,u)*3]);return}
 // shelves along the walls, rails and tables in the middle, a till at the back
 for(let h of [.45,1.05,1.65,2.2]){if(h>.5){stuff(a+.03,a+.4,1.2,d-.4,y+h-.04,y+h,0xe6e1d8,{hard:false});stuff(b-.4,b-.03,1.2,d-.4,y+h-.04,y+h,0xe6e1d8,{hard:false});stuff(a+.4,b-.4,d-.4,d-.04,y+h-.04,y+h,0xe6e1d8,{hard:false})}
  for(let s of [a+.05,b-.4])for(let u=1.2;u<d-.7;u+=.85){let g=look.goods[Math.floor(hash(u+h,s)*4)];if(h<.5)stuff(s,s+.35,u,u+.8,y,y+.42,look.wall,{k:.9});stuff(s+.03,s+.32,u+.05,u+.7*(.6+.4*hash(u,s+h)),y+h,y+h+.3+.14*hash(h,u),g,{hard:false})}
  for(let s=a+.6;s<b-1;s+=.95){let g=look.goods[Math.floor(hash(s+h,u_(a))*4)];stuff(s,s+.8*(.6+.4*hash(s,h)),d-.36,d-.06,y+h,y+h+.32,g,{hard:false})}}
 stuff(a+.5,b-.5,d-.4,d-.04,y,y+.42,look.wall,{k:.9})
 for(let u=2.1;u<d-2.4;u+=2.1)for(let s=a+1.6;s<b-1.4;s+=2.4){if(Math.abs(s-m)<.95)continue
  if(hash(s,u)<.5){stuff(s-.55,s+.55,u-.35,u+.35,y,y+.78,look.wall===0x34363a?0xb9a58a:0x9a8468);for(let i of [-.35,0,.35])stuff(s+i-.13,s+i+.13,u-.2,u+.2,y+.78,y+.9+.1*hash(i,s),look.goods[Math.floor(hash(s+i,u)*4)],{hard:false})}
  else{bar(X(s-.6,u,y+1.35),X(s+.6,u,y+1.35),.04,0xaeb2b4);for(let i of [-.6,.6])bar(X(s+i,u,y),X(s+i,u,y+1.35),.04,0xaeb2b4);for(let i=-.52;i<.55;i+=.13)stuff(s+i,s+i+.08,u-.22,u+.22,y+.55,y+1.3,look.goods[Math.floor(hash(s+i,u)*4)],{hard:false});solidQuads.push([X(s-.6,u,y),X(s+.6,u,y),X(s+.6,u,y+1.35),X(s-.6,u,y+1.35)])}}
 if(d>4)stuff(m-.9,m+.9,d-1.5,d-.95,y,y+1.02,fas===0xfbfaf7?0x9a8468:fas)}
const u_=v=>v*1.7
// what comes down over a shopfront at closing time
function shutter(X,a,b,y0,y1){let q=[X(a,-.05,y0),X(b,-.05,y0),X(b,-.05,y1),X(a,-.05,y1)];quad('shutter',q,0xffffff,.9,[[a,0],[b,0],[b,(y1-y0)*2],[a,(y1-y0)*2]],false);shutters.push(q)}
const TABLES=[],PLANTS=[]
// a dressed figure in a window
function dummyFigure([x,y,z],c){drum('paint',x,z,y+.02,y+.85,.10,0x3a3d42,.95,6,.13);drum('paint',x,z,y+.85,y+1.42,.15,c,1,7,.19);drum('paint',x,z,y+1.42,y+1.52,.05,0xe6ddd0,1,5);drum('paint',x,z,y+1.52,y+1.74,.085,0xe6ddd0,1,7,.07)}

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
   box('paint',f,a-.22,a+.22,Math.min(m*h,m*(h-.8)),Math.max(m*h,m*(h-.8)),HEAD+.1,HEAD+.55,0xf6f3ec)}
  box('paint',f,s0,s1,Math.min(m*h,m*(h-.32)),Math.max(m*h,m*(h-.32)),HEAD-.04,HEAD+.45,0xf8f5ee,{hard:true})
  // boarded slope, then glass up to the ridge
  for(let i=0;i<n;i++){let a=s0+i*bay,b=a+bay;quad('board',[P(a,m*h,eave),P(b,m*h,eave),P(b,m*gap,slope(gap)),P(a,m*gap,slope(gap))],0xffffff,[.80,.80,.97,.97],[[a/2,0],[b/2,0],[b/2,2],[a/2,2]],false)
   quad('day',[P(a,m*gap,slope(gap)),P(b,m*gap,slope(gap)),P(b,0,ridge),P(a,0,ridge)],0xffffff,1,[[a/9,0],[b/9,0],[b/9,.4],[a/9,.4]],false)
   for(let k=0;k<4;k++)bar(P(a+bay*k/4,m*gap,slope(gap)-.05),P(a+bay*k/4,0,ridge-.05),.06,0xffffff)}
  for(let t of [gap,gap*.5])bar(P(s0,m*t,slope(t)-.06),P(s1,m*t,slope(t)-.06),.1,0xffffff)
  for(let q of [.55,.8])bar(P(s0,m*h*q,slope(h*q)-.08),P(s1,m*h*q,slope(h*q)-.08),.09,STEEL,.92)}
 // round lattice trusses, one to a bay
 for(let i=0;i<=n;i++){let s=clamp(s0+i*bay,s0+.15,s1-.15),N_=16,arch=(q,r)=>{let a=PI*q/N_;return P(s,-(h-.35-r)*cos(a),HEAD+.6+(ridge-HEAD-1.5-r)*Math.sin(a)**.92)}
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
  for(let h of [.3,.5,.7,.9])bar(P(i,hole,UP+h),P(i+1,hole,UP+h),.028,0xe8eaea);bar(P(i,hole,UP+1.05),P(i+1,hole,UP+1.05),.08,0x8a5a35);bar(P(i,hole,UP),P(i,hole,UP+1.05),.05,0xe4e6e6);solidQuads.push([P(i,hole,UP),P(i+1,hole,UP),P(i+1,hole,UP+1.08),P(i,hole,UP+1.08)])
  for(let level of [0,1]){if(open(i,level))continue;let y=level*UP,top=level?HEAD:UP-SLAB,g=i%4===0
   quad(g?'brick':'paint',[P(i,r,y),P(i+1,r,y),P(i+1,r,top),P(i,r,top)],g?0xffffff:0x2b2724,.9,[[0,0],[1,0],[1,top/2],[0,top/2]])
   if(!g)quad('glow',[P(i+.08,r-.04,y+.35),P(i+.92,r-.04,y+.35),P(i+.92,r-.04,y+2.6),P(i+.08,r-.04,y+2.6)],[0xf0d9ae,0xe9e2d4,0xd9c08e][i%3],.62,null,false);if(!g)dummyFigure(P(i+.5,r-.25,y+.12),[0x2b2d30,0xf4f0e8,0x7b3a34,0x31465e][i*7%4])}
  quad('paint',[P(i,r,HEAD),P(i+1,r,HEAD),P(i+1,r,HEAD+2.6),P(i,r,HEAD+2.6)],0xf6f3ec,.92)
  if(i%2)quad('day',[P(i+.15,r-.05,HEAD+.8),P(i+.85,r-.05,HEAD+.8),P(i+.85,r-.05,HEAD+2),P(i+.15,r-.05,HEAD+2)],0xffffff,1,[[0,0],[.1,0],[.1,.1],[0,.1]],false)
  for(let j=0;j<4;j++){let a=j/4*PI/2,b=(j+1)/4*PI/2,R=q=>r*cos(q),Y=q=>HEAD+2.6+3.6*sin(q);quad('paint',[P(i,R(a),Y(a)),P(i+1,R(a),Y(a)),P(i+1,R(b),Y(b)),P(i,R(b),Y(b))],0xfbf9f4,.86+.1*j/3,null,false)}}
 for(let i=0;i<n;i+=4){let q=P(i,hole+.1,0);drum('paint',q[0],q[2],0,HEAD,.17,0xf4f1ea,1,10,.17,true)}
 for(let level of [0,1])for(let i=2;i<n;i+=8){if(open(i,level))continue;let a=(i+.5)/n*2*PI,f=frame(x+r*cos(a),z+r*sin(a),-sin(a),cos(a));let y=level*UP+3.1;box('paint',f,-1.9,1.9,.1,.42,y-.36,y+.36,0x1d1916);lettering(level?['Shimansky','BOSS'][i>>3&1]:['Caroline Fine Flowers','Skins'][i>>3&1],f,0,.45,y,.6,-1,3.6)}}

// ---------------------------------------------------------------- what stands about
function kiosk(o,s,name){
 let {f}=o,w=o===A?1.7:1.15,l=2,c=0x7f93a3
 for(let [a,b,p,q] of [[s-l,s+l,-w,-w+.5],[s-l,s+l,w-.5,w],[s-l,s-l+.5,-w,w]])box('paint',f,a,b,p,q,0,1.02,0xe9e6df)
 for(let i of [-l+.1,l-.1])for(let j of [-w+.1,w-.1])bar(P3(f,s+i,j,0),P3(f,s+i,j,2.45),.08,0x5d6b76)
 box('paint',f,s-l-.35,s+l+.35,-w-.35,w+.35,2.45,2.72,c)
 for(let m of [-1,1]){quad('glow',[P3(f,s-l+.1,m*(w+.02),.25),P3(f,s+l-.1,m*(w+.02),.25),P3(f,s+l-.1,m*(w+.02),.92),P3(f,s-l+.1,m*(w+.02),.92)],0xfff0d0,.95,null,false);lettering(name,f,s,-m*(w+.37),2.585,.26,m,3.6)}
 for(let i=-l+.6;i<l-.3;i+=.55)for(let m of [-1,1])box('paint',f,s+i,s+i+.3,m*(w-.25)-.12,m*(w-.25)+.12,1.02,1.2+.2*hash(i,s),[0xc58a7c,0x55757a,0xd9a94a,0x2b2d30][Math.floor(hash(s+i,m)*4)],{hard:false})}
function lampPair(f,s,t){for(let m of [-1,1]){let [x,z]=f.at(s+m*.28,t);drum('paint',x,z,0,8.1,.055,0x57646f,1,6);globe(x,8.4,z,.27)
 for(let i=0;i<10;i++){let a=i/10*2*PI,b=(i+1)/10*2*PI,q=e=>P3(f,s+m*.28+.36*cos(e),t,8.4+.36*sin(e));bar(q(a),q(b),.035,0x57646f)}}}
function plant(x,z,y,h=2.3){drum('paint',x,z,y,y+.75,.26,0xf0ede6,1,10,.38,true);drum('paint',x,z,y+.75,y+h*.7,.04,0x6b4f38,1,5)
 for(let i=0;i<120;i++){let a=hash(i,x)*7,b=hash(z,i)*2-1,r=.62*Math.sqrt(1-b*b),c=[x+r*cos(a),y+h*.82+b*.55,z+r*sin(a)],u=hash(i,3)*3,w=.15;quad('paint',[[c[0]-w*cos(u),c[1],c[2]-w*sin(u)],[c[0]+.05*sin(u),c[1]-w*.45,c[2]],[c[0]+w*cos(u),c[1]-.05,c[2]+w*sin(u)],[c[0]-.05*sin(u),c[1]+w*.45,c[2]]],[0x48663a,0x5b7a45,0x3b5631][i%3],.7+.3*(b+1)/2,null,false)}}
function table(x,z,y,r){let f=frame(x,z,sin(r),cos(r));drum('paint',x,z,y+.7,y+.75,.42,0xc9a77a,1,12,.42,true);drum('paint',x,z,y,y+.7,.045,0x3a3d40,1,6)
 for(let m of [-1,1]){box('paint',f,m*.78-.2,m*.78+.2,-.2,.2,y+.42,y+.47,0x40474c);box('paint',f,m*.96-.02,m*.96+.02,-.2,.2,y+.47,y+.88,0x40474c);for(let a of [-.17,.17])for(let b of [-.17,.17])bar(P3(f,m*.78+a,b,y),P3(f,m*.78+a,b,y+.43),.03,0x2c3033)}
 SEATS.push([...f.at(-.78,0),y,Math.atan2(f.dx,f.dz)],[...f.at(.78,0),y,Math.atan2(-f.dx,-f.dz)])}
const SEATS=[]
function bench(f,s,t,y){box('paint',f,s-.9,s+.9,t-.22,t+.22,y+.4,y+.47,0x9a6f45);for(let i of [-.7,.7])box('paint',f,s+i-.05,s+i+.05,t-.2,t+.2,y,y+.4,0x3a3d40);for(let i of [-.45,.4])SEATS.push([...f.at(s+i,t),y,Math.atan2(-f.dz,f.dx)+(t>0?0:PI)])}
// glass doors to the outside, with the light of the day behind them
function doorway(f,s,half,out,y1=2.9,tint='day'){
 let P=(t,y,d=0)=>P3(f,s+d*out,t,y),n=Math.max(2,Math.round(half*2/1.3))
 quad(tint,[P(-half,0),P(half,0),P(half,y1),P(-half,y1)],0xffffff,1,[[0,0],[.5,0],[.5,.2],[0,.2]])
 for(let i=0;i<=n;i++){let t=-half+2*half*i/n;bar(P(t,0,.05),P(t,y1,.05),.1,0x2f4a50)}for(let y of [.08,1.05,y1])bar(P(-half,y,.05),P(half,y,.05),y===1.05?.05:.12,0x2f4a50)
 // a green exit sign over the middle, square to the mall
 let g=frame(...f.at(s+out*.12,0),-f.dz*out,f.dx*out),q=.75;quad('exit',[P3(g,-q,0,y1+.12),P3(g,q,0,y1+.12),P3(g,q,0,y1+.52),P3(g,-q,0,y1+.52)],0x127a43,.9,null,false);lettering('EXIT',g,0,-.03,y1+.32,.34,1)}
function endWall(o,s,out,door,kind='paint',top=HEAD){ // a plain end with a door in it, and glass upstairs
 let {f}=o,h=o.t1,P=(t,y,d=0)=>P3(f,s+d*out,t,y);quad(kind,[P(-h,0),P(h,0),P(h,top),P(-h,top)],0xf5f1ea,.88);doorway(f,s+out*.04,door,out)
 let w=h-.8;quad('day',[P(-w,UP+.3,.05),P(w,UP+.3,.05),P(w,HEAD-.4,.05),P(-w,HEAD-.4,.05)],0xffffff,1,[[0,0],[.5,0],[.5,.3],[0,.3]],false);for(let i=0;i<=6;i++)bar(P(-w+w*i/3,UP+.3,.1),P(-w+w*i/3,HEAD-.4,.1),.08,0xffffff);bar(P(-w,UP+1.6,.1),P(w,UP+1.6,.1),.07,0xffffff)}

// ---------------------------------------------------------------- putting it up
let shutterMesh=null,scene=null,mats=null,store=null,stepMesh=null,hemi=null,lampSun=null,town=null,shoppers=[]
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
   if(b-a>.15)quad(brick?'brick':'paint',[P3(o.f,s,a,y),P3(o.f,s,b,y),P3(o.f,s,b,top),P3(o.f,s,a,top)],brick?0xffffff:0xf5f1ea,.86,[[a/2,0],[b/2,0],[b/2,2],[a/2,2]])}
  for(let t=o.t0;t<=o.t1;t+=.1){let [x,z]=o.f.at(s+out*.3,t),shut=!zones.some(q=>q!==o&&q.level.includes(level)&&inZone(q,x,z))&&!inRing(x,z,.2);if(shut&&from===null)from=t;if(!shut&&from!==null){wall(from,t);from=null}}
  if(from!==null)wall(from,o.t1)}
 nave(A);nave(B);gable(A,A.s0,2.9,true);gable(A,A.s1,2.9,true);doorway(FA,A.s0,A.h,1);doorway(FA,A.s1,A.h,-1);gable(B,B.s0+.1,HEAD,false);gable(B,B.s1-.1,HEAD,false)
 for(let o of [C1,COURT,C2,HUB,D,FOOD,E_,N]){ceiling(o);lampsIn(o)}
 endWall(C1,C1.s0,1,2.6);endWall(N,N.s1,-1,2.4)
 // the gallery over the food court ends in a rail; the food court looks out through a long window
 railing(FD,[D.s1,D.t0],[D.s1,D.t1],1,0,UP,'steel')
 for(let [a,b] of [[-58,-4],[4,29]]){let P=(t,y,d=0)=>P3(FD,94.95-d,t,y);quad('day',[P(a,.6),P(b,.6),P(b,6.5),P(a,6.5)],0xffffff,1,[[0,0],[(b-a)/14,0],[(b-a)/14,.5],[0,.5]],false);for(let t=a;t<=b+.01;t+=(b-a)/Math.round((b-a)/2))bar(P(t,.6,.05),P(t,6.5,.05),.1,0xffffff);for(let y of [.6,2.8,6.5])bar(P(a,y,.05),P(b,y,.05),.12,0xffffff)}
 doorway(FD,94.96,3,-1);rotunda();for(let e of ESCALATORS)escalator(e)
 for(let [o,s,name] of KIOSKS)kiosk(o,s,name)
 for(let h of A.holes)for(let s of [h[0]+2,h[1]-2])for(let t of [-3.05,3.05])if(s>12)lampPair(FA,s,t)
 for(let h of B.holes)for(let t of [-1.9,1.9])lampPair(FB,(h[0]+h[1])/2,t)
 // the big round information sign at the head of the main escalators, and a desk under the crossing
 {let [x,z]=FA.at(70.5,0),f=frame(x,z,-FA.dz,FA.dx);drum('paint',x,z,0,1.1,1.5,0x2b3f52,1,20,1.5,true);for(let i=0;i<20;i++){let a=i/20*2*PI,b=(i+1)/20*2*PI;for(let d of [-.06,.06])quad('paint',[P3(f,0,d,2.4),P3(f,0,d,2.4),P3(f,.75*cos(a),d,2.4+.75*sin(a)),P3(f,.75*cos(b),d,2.4+.75*sin(b))],0x1f3550,1,null,false)}
  for(let m of [-1,1]){box('glow',f,-.09,.09,m*.07-.01,m*.07+.01,1.95,2.5,0xffffff,{hard:false,glow:true});box('glow',f,-.09,.09,m*.07-.01,m*.07+.01,2.62,2.8,0xffffff,{hard:false,glow:true})}bar([x,1.1,z],[x,1.8,z],.08,0x57646f)}
 for(let [o,s,t,level] of [[A,3.5,4.6,0],[A,3.5,-4.6,0],[A,48.5,-4.8,1],[A,69,5.2,1],[A,90.5,4.8,1],[A,111,-4.8,1],[HUB,67.5,9,0],[HUB,67,35,0],[COURT,60,11.5,0],[COURT,60,-11.5,0],[COURT,88,11.5,1],[COURT,88,-11.5,1],[D,60,3.4,0],[FOOD,57,9,0],[FOOD,89.5,11.5,0],[C1,21.5,0,1],[C2,110.5,0,1],[B,B.s0+24,0,1]])PLANTS.push([...o.f.at(s,t),level*UP])
 for(let [x,z,y] of PLANTS)plant(x,z,y)
 for(let [o,s,t,level] of [[A,27,-1.2,0],[A,27,1.2,0],[A,111.5,1.4,0],[HUB,54,20,0],[HUB,60,12,0],[C1,37.5,0,0],[C2,94,2,0],[D,41,0,0],[B,B.s0+21,0,0],[COURT,60,5,0]])bench(o.f,s,t,level*UP)
 for(let t=-56;t<28;t+=3.1)for(let s of [87.6,90.2,92.8])if(Math.abs(t)>5||s<90)if(hash(s,t)<.86&&Math.abs(t)>2.5)TABLES.push([...FD.at(s,t),0,hash(t,s)*3])
 for(let q of TABLES)table(...q)
 // ---- meshes
 let basic=(map,o={})=>new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map:map||null,...o})
 mats={paint:basic(),tile:basic(tiles()),star:basic(stars()),border:basic(border()),carpet:basic(carpet()),brick:basic(bricks()),board:basic(boards()),shutter:basic(slats()),exit:basic(),day:basic(sky()),glow:basic(),glass:basic(null,{transparent:true,opacity:.16,depthWrite:false}),sign:basic(signSheet(),{transparent:true,alphaTest:.25,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4})}
 scene=new T.Scene();scene.background=new T.Color(0x9fb4c0);scene.environment=env
 for(let k in bins){let b=bins[k],g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('color',new T.Float32BufferAttribute(b.c,3));if(mats[k].map)g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));g.setIndex(b.i);let m=new T.Mesh(g,mats[k]);m.renderOrder=k==='glass'?3:k==='sign'?2:0;if(k==='shutter'){m.visible=false;shutterMesh=m}scene.add(m);delete bins[k]}
 hemi=new T.HemisphereLight(0xfff6e8,0xc9b79c,2);lampSun=new T.DirectionalLight(0xfff2dc,1.5);lampSun.position.set(30,100,20);scene.add(hemi,lampSun)
 let g=new T.BoxGeometry(1,.2,.4,1,1,10),edge=g.attributes.position,shade=[];for(let i=0;i<edge.count;i++)shade.push(...tone(g.attributes.normal.getY(i)>.9&&Math.abs(edge.getZ(i))>.17?0xf2c230:0x4a4f54)) // yellow edges show the steps moving
 g.setAttribute('color',new T.Float32BufferAttribute(shade,3))
 stepMesh=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:true}),stepsOf.length*34);stepMesh.frustumCulled=false;scene.add(stepMesh);moveSteps(0)
 store=onfoot.solids.make();onfoot.solids.within(store,()=>{for(let [a,b,c,d] of solidQuads){onfoot.solids.add(...a,...b,...c);onfoot.solids.add(...a,...c,...d)}});solidQuads=[]
 crowd()}
let phase=0
function moveSteps(dt){
 phase=(phase+dt*.55)%.4;let n=0
 for(let e of stepsOf){let r=Math.atan2(e.f.dx,e.f.dz);for(let q=.2;q<e.l-.1;q+=.4){let u=e.way*e.dir>0?q+phase-.2:q-phase+.2,[x,z]=e.f.at(e.foot+e.dir*u,e.t);dummy.position.set(x,e.rise(u)-.1,z);dummy.rotation.set(0,r,0);dummy.scale.set(1,1,.98);dummy.updateMatrix();stepMesh.setMatrixAt(n++,dummy.matrix)}}
 stepMesh.count=n;stepMesh.instanceMatrix.needsUpdate=true}

// ---------------------------------------------------------------- shoppers: the people of the city, on paths of their own
function crowd(){
 let walk_=(f,s0,s1,t,y,n)=>{let l=Math.abs(s1-s0),path=[];for(let i=0;i<=l;i++)path.push(f.at(s0+(s1-s0)*i/l,t));for(let i=0;i<n;i++)person_(path,Math.floor(rand()*(path.length-1)),y)}
 let person_=(path,leg,y)=>{let [x,z]=path[leg],h={x,z,r:rand()*6,homeX:x,homeZ:z,path,leg,homeLeg:leg,along:0,span:0,dir:rand()<.5?-1:1,step:rand()*6,speed:.7+rand()*.55,run:false,scale:.93+rand()*.14,rag:null,up:y,q:Array.from({length:15},()=>new V())}
  h.idle=rand()<.12;dressWalker(h);shoppers.push(h);return h}
 for(let t of [-4.6,-3.9,3.9,4.7])walk_(FA,3,A.s1-4,t,0,11);for(let t of [-5.4,-4.5,4.6,5.5])walk_(FA,3,A.s1-4,t,UP,6)
 for(let t of [-3.6,3.6])walk_(FB,B.s0+1,B.s1+6,t,0,12);for(let t of [-3.7,3.7])walk_(FB,B.s0+1,B.s1+2,t,UP,6)
 for(let t of [-3.9,3.9])walk_(FC,4,C2.s1,t,0,16);for(let t of [-4,4])walk_(FC,4,56,t,UP,6);for(let t of [-3.9,3.9])walk_(FC,93,C2.s1,t,UP,6)
 for(let t of [-3.6,3.6])walk_(FD,D.s0+1,D.s1+3,t,0,11);for(let t of [-3.6,3.6])walk_(FD,D.s0+1,D.s1-2,t,UP,6)
 for(let t of [-1.8,1.6])walk_(FE,E_.s0+1,E_.s1-1,t,UP,9)
 {let f=frame(...FD.at(84.6,0),-FD.dz,FD.dx);walk_(f,-57,28,0,0,12)}
 for(let [x,z,y,r] of SEATS)if(hash(x,z)<(y?.35:.42)){let h={x,z,r,homeX:x,homeZ:z,span:0,dir:1,step:rand()*6,speed:0,run:false,idle:true,rest:'seat',bent:3,scale:.95+rand()*.08,rag:null,up:y,q:Array.from({length:15},()=>new V())};dressWalker(h);shoppers.push(h)}
 for(let i=1;i<stepsOf.length;i+=2)for(let n=0;n<3;n++){let e=stepsOf[i],[x,z]=e.f.at(e.foot,e.t),h=person_([[x,z],[x+1,z]],0,0);h.idle=false;h.ride={e,p:(n+rand()*.6)/3}}
 for(let h of shoppers)h.rank=rand()
 guardsIn()}
// Round and round an escalator pair: up on one side, across the top, down on the other. Both ends reach 1.9 m past the steps.
const PAST=1.9,LANE=.58
function rideOn(h,dt){
 let {e}=h.ride,run=e.l+2*PAST,loop=2*(run+2*LANE),q=h.ride.p*loop,back=q>run+2*LANE,w=back?q-run-2*LANE:q,u=Math.min(w,run)-PAST,on=u>0&&u<e.l
 let across_=Math.max(0,w-run),side=(back?-1:1)*(LANE-across_),along=back?e.l-u:u
 let [x,z]=e.f.at(e.foot+e.dir*along,e.t+(side-LANE)*e.dir)
 let ahead_=people.some(o=>o.ride?.e===e&&o!==h&&((o.ride.p-h.ride.p+1)%1)*loop<.75)||hypot(x-person.x,z-person.z)<1.1&&Math.abs(h.up-onfoot.hero.y)<1.5&&!on
 if(!ahead_)h.ride.p=(h.ride.p+dt*(on?.55:1)/loop)%1
 h.idle=on;h.speed=1;h.up=e.rise(clamp(along,0,e.l))+(on?.02:0)
 if(!ahead_||h.r===undefined)h.r=Math.atan2(x-h.x,z-h.z)||h.r
 h.x=h.homeX=x;h.z=h.homeZ=z}

// The mall is open from nine to nine every day. The share of the shoppers about at an hour:
const MOST_DRAWN=140
const OPENS=9,SHUTS=21,isShut=()=>hour<OPENS||hour>=SHUTS
const busy=()=>isShut()?0:hour<11?.3+.7*(hour-OPENS)/2:hour<18?1:hour<20.5?1-.7*(hour-18)/2.5:.3*(SHUTS-hour)/.5

// ---------------------------------------------------------------- going in and out
// meshes that serve both scenes: the player's own body and the people
function lend(on){
 for(let o of [...lentList()])(on?scene:S).add(o)
 LU.landOn.value=on?0:1}
const lentList=()=>[...onfoot.handMeshes(),onfoot.body.root,contacts,...folk.flatMap(b=>b?b.lods:[])]
function refresh(){let post=LEVELS[quality].post;if(scene&&scene.userData.post!==post){scene.userData.post=post;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}}
function swapPeople(list){for(let h of [...CITY.combat?.brawlers||[]])CITY.combat.release(h);let was=people.splice(0);for(let h of list)people.push(h);return was}
function start(door,spot){
 if(!scene)build()
 mall.on=true;mall.door=door;town=swapPeople(shoppers);lend(true);refresh();onfoot.solids.use(store);onfoot.clearCheckpoint()
 lastTrack=null;stopHorn();walk=true;intro=0;keys={};vx=vz=vy=0
 if(spot){person.set(spot[0],spot[1],spot[2]);yaw=spot[3];pitch=spot[4]}
 else{let [x,z]=door.in;person.set(x,0,z);yaw=Math.atan2(door.nx,door.nz);pitch=0}
 onfoot.hero.x=NaN;onfoot.hero.y=person.y;last='';hold=.6
 shut=isShut()?1:0;wasShut=!!shut;grace=spot?12:4;latched=null;setShutters()
 if(shut)say(spot?'Closed. Guards are on patrol':'Closed until 9:00. Guards are on patrol',5)}
function stop(){ // back to the city's own state, wherever the player goes next
 if(!mall.on)return
 mall.map(false);sendHome(false);mall.on=false;shoppers=swapPeople(town);town=null;lend(false);onfoot.solids.use(null);onfoot.clearCheckpoint();onfoot.hero.x=NaN;onfoot.hero.y=GROUNDED;currentStreet='';hold=1}
function outside(door){let [x,z]=[door.x+door.nx*2.4,door.z+door.nz*2.4];person.set(x,0,z);yaw=Math.atan2(-door.nx,-door.nz);pitch=0}
let hold=0,pending=0,last=''
function curtain(text,then){pending=1;journey.textContent=text;journey.classList.add('on');keys={}
 setTimeout(()=>{try{then()}catch(e){console.error('mall',e);if(mall.on){let d=mall.door;stop();outside(d)}}setTimeout(()=>{pending=0;if(!arriving)journey.classList.remove('on')},120)},90)}
function goIn(door){curtain('Victoria Wharf',()=>start(door))}
function goOut(door){curtain('V&A Waterfront',()=>{stop();outside(door);arriving=.001;CITY.hurry?.()})}
// how far in front of a door someone is, and whether they are between its posts
const beside=(d,x,z,ox,oz)=>{let u=x-ox,w=z-oz;return [u*d.nx+w*d.nz,Math.abs(-u*d.nz+w*d.nx)]}
const doorOut=(x,z,far)=>DOORS.find(d=>{let [a,b]=beside(d,x,z,d.x,d.z);return a>-2.5&&a<far&&b<d.w/2})
const doorIn=(x,z,far)=>DOORS.find(d=>{let [a,b]=beside(d,x,z,...d.in);return a>far&&b<d.w/2+1})
const levelOf=()=>onfoot.hero.y>UP-1.2?1:0
mall={
 on:false,door:null,get scene(){return scene},doors:DOORS,
 inside:(x,z)=>x>3120&&x<3420&&z>-1540&&z<-1230,
 blocked:(x,z,r)=>!onfoot.solids.free(x,z,(levelOf())*UP,r),
 refresh,
 // E: true when it was a door
 use(){
  if(pending)return true
  if(mall.on){let d=!levelOf()&&doorIn(person.x,person.z,-.5);if(d)goOut(d);return true}
  if(!walk||canEnter())return false
  let d=Math.abs(onfoot.hero.y-gnd(person.x,person.z))<2.5&&doorOut(person.x,person.z,3.5);if(!d)return false
  goIn(d);return true},
 leave(){stop()},
 // where the game should pick up after a reload
 note:()=>mall.on?{door:DOORS.indexOf(mall.door),at:[person.x,onfoot.hero.y,person.z,yaw,pitch]}:null,
 street:()=>{let d=mall.door;return [d.x+d.nx*2.4,d.z+d.nz*2.4,Math.atan2(-d.nx,-d.nz),0,GROUNDED]},
 // each frame outside: walking into a door goes in
 watch(dt,x,z){
  hold=Math.max(0,hold-dt);if(!walk||pending||arriving||x<3100||x>3440||z<-1560||z>-1210)return
  let d=Math.abs(onfoot.hero.y-gnd(x,z))<2.5&&doorOut(x,z,3.5);if(!d)return
  if(!canEnter())hint.innerHTML=isShut()?'E　Sneak into Victoria Wharf　 ·　Closed until 9:00':'E　Go into Victoria Wharf'
  if(!hold&&beside(d,x,z,d.x,d.z)[0]<.9)goIn(d)},
 // each frame inside, in place of the whole of the city's
 frame(elapsed,dt){
  if(!paused){
   hold=Math.max(0,hold-dt)
   if(!pending){let n=Math.ceil(dt*180);for(let i=0;i<n;i++)physics(dt/n);ferry(dt)}
   hours(dt);if(!mall.on)return // shown the door
   CITY.combat?.step(dt);moveSteps(dt);guard(dt);crowdBegin()
   let share=busy(),player=person
   // the nearest come first when there are more than can be drawn, with those on the same floor ahead of the rest
   let far=h=>h.brawl||h.rag?-1:hypot(h.x-person.x,h.z-person.z)+(Math.abs((h.up||0)-onfoot.hero.y)>2.5?25:0)
   let about=people.filter(h=>h.guard||h.rank<share||h.rag||h.brawl).map(h=>[far(h),h]).filter(q=>q[0]<100).sort((a,b)=>a[0]-b[0]).slice(0,MOST_DRAWN)
   CITY.bodies.step(about.map(o=>o[1]),dt)
   for(let [,h] of about){
    if(h.brawl){CITY.combat.live(h,dt);drawWalker(h);continue}
    if(h.rag){let n=Math.ceil(dt*100);for(let i=0;i<n;i++)integrateRag(h,dt/n);if(h.rag.age>8&&hypot(h.homeX-person.x,h.homeZ-person.z)>5){h.rag=null;h.x=h.homeX;h.z=h.homeZ;h.leg=h.homeLeg;h.along=0;pose(h)}}
    else{if(h.ride&&!h.hit)rideOn(h,dt);if(h.rest||h.idle||h.hit)h.step+=dt;else if(h.ride){}else if(stroll(h,dt,Math.abs((h.up||0)-onfoot.hero.y)<1.5?player:{x:1e9,z:1e9}))h.step+=dt*6.3;pose(h)}
    drawWalker(h)}
   crowdEnd()
   cam.fov=65;if(cam.near!==.09)cam.near=.09;cam.updateProjectionMatrix()
   as(onfoot.hero.y,()=>onfoot.camera(person.x,person.z));cam.updateMatrixWorld();CITY.combat?.draw(dt,elapsed);onfoot.hands(dt)
   if(cycle9.checked)hour=(hour+elapsed/60)%24
   clockFace();torches();dayInside();monitor9(elapsed);labels();plan()
   let gain=ambient9.value/100;if(motorNode)motorGain.gain.setTargetAtTime(0,motorCtx.currentTime,.1);surf.volume=0;passing9.volume=0;city9.volume=gain*.1
   if(!pending&&!hold&&!levelOf()){let d=doorIn(person.x,person.z,3.4);if(d)goOut(d)}}
  composeFrame();watchSpeed(elapsed)}}
// ---------------------------------------------------------------- closing time and security
// shut runs from 0 to 1 as the lights go down. Someone still inside at closing time has a while to leave (grace);
// after that, and at once for someone who came in later, guards who see the player come after them.
let shut=0,wasShut=false,grace=0,latched=null,nightStore=null,notice=0,thrown=0
const say=(text,t)=>{district.textContent='VICTORIA WHARF';roadName.textContent=text;shown=notice=t;last=''}
const contains=(p,x,z)=>{let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [u,v]=p[i],[a,b]=p[j];if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
function setShutters(){ // they stay up while the player is in a shop, so that nobody is shut in
 let down=isShut()&&(latched||!rooms[levelOf()].some(p=>contains(p,person.x,person.z)));if(down===latched)return
 latched=down;shutterMesh.visible=down
 if(down&&!nightStore){
  nightStore={...store,p:store.p.slice(),up:store.up.slice(),seen:store.seen.slice(),cells:new Map([...store.cells].map(([k,v])=>[k,v.slice()]))}
  onfoot.solids.within(nightStore,()=>{for(let [a,b,c,d] of shutters){onfoot.solids.add(...a,...b,...c);onfoot.solids.add(...a,...c,...d)}})}
 onfoot.solids.use(down?nightStore:store)}
function hours(dt){
 let now=isShut();shut=clamp(shut+(now?dt:-dt)/2,0,1)
 if(now!==wasShut){wasShut=now;if(now){grace=60;say('The mall is closing. Please leave by the nearest exit',7)}else say('Victoria Wharf is open',4)}
 if(now&&grace>0){let was=grace;grace-=dt;if(was>20&&grace<=20)say('Leave now, or security will see to it',5)}
 setShutters();sendHome(now)
 // knocked out by a guard: you wake up on the pavement
 if(CITY.combat?.state().out){if((isShut()||wild)&&(thrown+=dt)>1.25){thrown=0;let d=mall.door;stop();outside(d);coverJump('Security threw you out');arriving=-1.5;hold=2}}else thrown=0}

// nobody but security stays behind: the shoppers are taken off the list of people until morning
let gone=[]
function sendHome(night){
 if(!night){if(gone.length)people.push(...gone);gone=[];return}
 if(people.length===guards.length)return
 let stay=people.filter(h=>h.guard||h.brawl||h.rag||gone.push(h)<0);people.length=0;people.push(...stay)}

const guards=[],SEES=15,HEARS=7,CALLED=45
function guardsIn(){
 let post=(f,s0,s1,t,y,at)=>{let l=s1-s0,path=[];for(let i=0;i<=l;i++)path.push(f.at(s0+i,t));let leg=Math.floor(at*(path.length-2)),[x,z]=path[leg]
  let h={x,z,r:0,homeX:x,homeZ:z,path,leg,homeLeg:leg,along:0,span:0,dir:at<.5?1:-1,step:rand()*6,speed:1.05,run:false,idle:false,scale:1.02+rand()*.05,rag:null,up:y,guard:true,grit:4+Math.floor(rand()*3),rank:0,look3:0,q:Array.from({length:15},()=>new V())}
  folkDeck.push([4,0,3,4][guards.length%4]);dressWalker(h) // the fourth of the cast wears a cap
  let navy=new T.Color(0x18233a),black=new T.Color(0x15171b);h.dye[1]=navy;h.dye[2]=black;h.dye[3]=black;h.dye[6]=navy
  guards.push(h);shoppers.push(h)}
 post(FA,4,A.s1-5,4.3,0,.2);post(FA,4,A.s1-5,-4.3,0,.8);post(FA,4,A.s1-5,5,UP,.6)
 post(FB,B.s0+1,B.s1+5,3.4,0,.5);post(FB,B.s0+1,B.s1+2,-3.7,UP,.3)
 post(FC,4,C2.s1,-3.7,0,.15);post(FC,4,C2.s1,3.7,0,.85);post(FC,4,56,4,UP,.5);post(FC,93,C2.s1,-3.8,UP,.5)
 post(FD,D.s0+1,D.s1+3,3.4,0,.4);post(FD,D.s0+1,D.s1-2,-3.5,UP,.7);post(frame(...FD.at(84.6,0),-FD.dz,FD.dx),-57,28,0,0,.3);post(FE,E_.s0+1,E_.s1-1,1.2,UP,.5)}
// Do they notice the player? In front of them in the light of the torch, or running or fighting close by
// By day they leave everyone be, until somebody has complained about the player attacking people (city/response.js keeps count). Then,
// at any hour, those on the same floor come from further off, and keep at it until the player is knocked out or has
// got away from all of them.
let wild=false
function guard(dt){
 let near=h=>!h.rag&&!(h.brawl&&!h.brawl.fights)&&Math.abs(onfoot.hero.y-h.up)<1.6&&hypot(person.x-h.x,person.z-h.z)<CALLED
 wild=!!CITY.response?.inside(dt,guards.some(near))
 if(!wild&&(!isShut()||grace>0)||CITY.combat?.state().out)return
 let on=guards.filter(h=>h.brawl?.fights&&!h.brawl.out&&h.brawl.act!=='leave').length,floor=onfoot.hero.y
 for(let h of guards){
  if(h.rag||(h.look3-=dt)>0||h.brawl&&(h.brawl.act!=='leave'||!h.brawl.fights))continue
  h.look3=.2
  let dx=person.x-h.x,dz=person.z-h.z,d=hypot(dx,dz);if(d>(wild?CALLED:SEES)||Math.abs(floor-h.up)>1.6||on>3)continue
  let r=h.yaw??h.r,ahead=(dx*sin(r)+dz*cos(r))/(d||1),noise=hypot(vx,vz)>4.2
  if(!wild&&(!(d<1.8||ahead>.55||noise&&d<HEARS)||clearPath(h.x,h.z,person.x,person.z,.3)<1-.7/Math.max(d,.8)))continue
  if(h.brawl){h.brawl.act='square';h.brawl.t=0}else CITY.combat.involve(h,true).wait=.7
  if(!on)say('Security! Stop right there!',3);on++}}
// The beam of each guard's torch, as a cone of light and a pool on the floor
let beams=null,pools_=null
function torches(){
 if(!beams){
  let fade=(g,k)=>{let p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){let v=k(p.getX(i),p.getY(i),p.getZ(i));c.push(v,v*.93,v*.78)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));return g}
  let m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
  let cone=new T.ConeGeometry(1,1,20,6,true);cone.translate(0,-.5,0);cone.rotateX(-PI/2) // from the hand towards +z
  beams=new T.InstancedMesh(fade(cone,(x,y,z)=>.03*(1-Math.min(1,z))**1.5),m,guards.length)
  let disc=new T.CircleGeometry(1,24);disc.rotateX(-PI/2);let ring=fade(disc,(x,y,z)=>.16*(1-Math.min(1,hypot(x,z))))
  pools_=new T.InstancedMesh(ring,m,guards.length);for(let o of [beams,pools_]){o.frustumCulled=false;o.renderOrder=4;scene.add(o)}}
 let n=0
 if(shut>.4)for(let h of guards){if(h.rag||h.brawl)continue // both hands are needed for a fight
  let r=h.yaw??h.r,s=sin(r),c=cos(r),y=h.up
  dummy.position.set(h.x+s*.35,y+1.15,h.z+c*.35);dummy.rotation.set(.165,r,0,'YXZ');dummy.scale.set(1.25,1.25,7);dummy.updateMatrix();beams.setMatrixAt(n,dummy.matrix)
  dummy.position.set(h.x+s*5.2,y+.03,h.z+c*5.2);dummy.rotation.set(0,r,0,'YXZ');dummy.scale.set(1.3,1,2.6);dummy.updateMatrix();pools_.setMatrixAt(n++,dummy.matrix)}
 for(let o of [beams,pools_]){o.count=n;o.visible=n>0;o.instanceMatrix.needsUpdate=true}}

// standing on an escalator carries you along
function ferry(dt){
 if(!onfoot.hero.grounded)return
 for(let e of stepsOf){let [s,t]=e.f.to(person.x,person.z),q=(s-e.foot)*e.dir;if(q<.1||q>e.l||Math.abs(t-e.t)>.52||Math.abs(onfoot.hero.y-e.rise(q))>.4)continue
  let v_=e.way*.55*dt;onfoot.carry(e.f.dx*v_,e.f.dz*v_);return}}
function clockFace(){let m=Math.floor(hour*60+1e-7)%1440;hour9.textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
// daylight comes through the roof; the lamps stay on
const dusk=new T.Color(0x141d33),noon=new T.Color(1.28,1.32,1.36),moonlit=new T.Color(.62,.72,.95),dimmed=new T.Color(.62,.55,.47),full=new T.Color(1,1,1)
function dayInside(){
 let y=sin((hour-6)*PI/12),day=T.MathUtils.smoothstep(y,-.17,.29),warm=Math.exp(-36*y*y);night=1-T.MathUtils.smoothstep(y,-.095,.115)
 mats.day.color.copy(dusk).lerp(noon,day);mats.day.color.g*=1-.25*warm;mats.day.color.b*=1-.45*warm
 let low=1-.82*shut
 for(let k of ['paint','tile','star','border','carpet','shutter'])mats[k].color.copy(dimmed).lerp(full,.35+.65*day).lerp(moonlit,shut).multiplyScalar(low)
 for(let k of ['brick','board'])mats[k].color.copy(dimmed).multiplyScalar(.7).lerp(full,day).lerp(moonlit,shut).multiplyScalar(low)
 mats.glow.color.setScalar(1-.86*shut);mats.sign.color.setScalar(1-.7*shut)
 mats.glass.color.copy(mats.glass.userData.clear??=mats.glass.color.clone()).multiplyScalar(1-.8*shut)
 hemi.intensity=(1.1+.9*day)*(1-.6*shut);lampSun.intensity=(.7+.8*day)*(1-.7*shut)}
function labels(){
 speed.textContent=0;dial.hidden=true;dial.style.display='none';paintControls()
 let {x,z}=person,l=levelOf(),part=inRing(x,z)?'Rotunda':inZone(FOOD,x,z)?'Food court':inZone(HUB,x,z)?'Centre court':inZone(COURT,x,z)?'East court':'Victoria Wharf',text=part+(l?' · upper level':'')
 if(notice>0){notice-=dt_.last||0}
 if(text!==last&&!(notice>0)){last=text;district.textContent='V&A WATERFRONT';street.textContent=text.toUpperCase();street.style.fontSize=text.length>17?'9px':'11px';roadName.textContent=text;shown=3.5}
 shown-=dt_();roadCall.className=shown>0?'show':''
 hint.innerHTML=CITY.combat?.hint||(!l&&doorIn(x,z,-.5)?'E　Go outside　 ·　':'')+'Shift　Run　 ·　Space　Jump　 ·　W + Space　Climb　 ·　 F　Punch　 ·　 M　Map'}
let then=0;const dt_=()=>{let now=performance.now(),d=Math.min(.1,(now-then)/1000);then=now;return dt_.last=d}
// the small round map shows the floor you are on
function plan(){
 let l=levelOf(),k=1.05,path=p=>{m.beginPath();for(let q of p)m.lineTo(...q);m.closePath()}
 m.fillStyle='#214a57';m.fillRect(0,0,180,180);m.save();m.translate(90,90);m.rotate(yaw);m.scale(k,k);m.translate(-person.x,-person.z)
 m.fillStyle='#5a6460';m.strokeStyle='#2b3b37';m.lineWidth=.5;for(let r of rooms[l]){path(r);m.fill();m.stroke()}
 m.fillStyle='#f7ebd5';for(let o of zones)if(o.level.includes(l)){path(shape(o));m.fill()}path(ringShape);m.fill()
 if(l){m.fillStyle='#c9b897';for(let o of zones)for(let h of o.holes||[]){path(corners(o.f,...h));m.fill()}m.beginPath();m.arc(RING[0],RING[1],5.4,0,7);m.fill()}
 m.fillStyle='#ffc845';for(let e of ESCALATORS){path(corners(e.zone.f,Math.min(e.foot,e.top),Math.max(e.foot,e.top),e.t-1.1,e.t+1.1));m.fill()}
 if(!l)for(let d of DOORS){m.fillStyle='#38c878';m.beginPath();m.arc(d.in[0]+d.nx*4,d.in[1]+d.nz*4,3.2,0,7);m.fill()}
 m.restore();m.save();m.translate(90,90);m.beginPath();m.moveTo(0,-14);m.lineTo(10,11);m.lineTo(0,6);m.lineTo(-10,11);m.closePath();m.strokeStyle='#142b33';m.lineWidth=3;m.stroke();m.fillStyle='#60ffcb';m.fill();m.restore()}

// ---------------------------------------------------------------- the map of the mall, on M
document.head.insertAdjacentHTML('beforeend',`<style>
#mallMap{position:absolute;inset:0;z-index:9;background:#9cc8d8}#mallMap[hidden]{display:none}#mallSheet{width:100%;height:100%;cursor:grab;touch-action:none}#mallSheet:active{cursor:grabbing}
#mallFloors,#mallTools{position:absolute;top:20px;display:flex;gap:6px}#mallFloors{left:20px;flex-wrap:wrap;max-width:calc(100% - 100px)}#mallTools{right:20px;flex-direction:column}
#mallMap button{width:auto;height:44px;border:0;border-radius:10px;padding:0 16px;background:#14252aee;color:#fffcf4;font:bold 14px Arial;cursor:pointer}#mallMap button:hover{background:#2c4148}#mallMap button[aria-pressed=true]{background:#007749}
#mallTools button{width:44px;padding:0;display:flex;align-items:center;justify-content:center}#mallTools button:first-child{background:#007749}
#mallNotes{position:absolute;left:20px;bottom:20px;display:flex;flex-wrap:wrap;gap:6px 16px;max-width:calc(100% - 40px);box-sizing:border-box;padding:10px 14px;border-radius:10px;background:#14252aee;color:#fffcf4;font:500 12px Arial}
#mallNotes span{display:flex;align-items:center;gap:7px}#mallNotes u{width:12px;height:12px;border-radius:50%}</style>`)
document.body.insertAdjacentHTML('beforeend',`<div id="mallMap" role="dialog" aria-label="Map of Victoria Wharf" hidden><canvas id="mallSheet"></canvas>
<div id="mallFloors"><button data-floor="0">Ground floor</button><button data-floor="1">Upper floor</button><button id="mallCity">City map and fast travel</button></div>
<div id="mallTools"><button id="mallClose"></button><button id="mallIn"></button><button id="mallOut"></button><button id="mallMe"></button></div>
<div id="mallNotes"><span><u style="background:#1268e8"></u>You</span><span><u style="background:#f2b01e;border-radius:3px"></u>Escalator</span><span><u style="background:#007749"></u>Exit</span><span id="mallHours"></span></div></div>`)
const el=id=>document.getElementById(id),box_=el('mallMap'),sheet=el('mallSheet'),pen=sheet.getContext('2d')
let mapOn=false,toCity=false,mapFloor=0,locked=false,look_={x:0,z:0,k:6},queued=false
const fitAll=()=>Math.min(sheet.clientWidth/270,sheet.clientHeight/310)
const redraw=()=>{if(!queued){queued=true;setTimeout(()=>{queued=false;if(mapOn)drawPlan()},8)}}
function zoom(f,cx=sheet.clientWidth/2,cy=sheet.clientHeight/2){let k=clamp(look_.k*f,fitAll()*.9,26),ox=(cx-sheet.clientWidth/2),oy=(cy-sheet.clientHeight/2);look_.x+=ox/look_.k-ox/k;look_.z+=oy/look_.k-oy/k;look_.k=k;pan(0,0)}
function pan(dx,dy){look_.x=clamp(look_.x-dx/look_.k,3150,3395);look_.z=clamp(look_.z-dy/look_.k,-1535,-1235);redraw()}
const findMe=()=>{mapFloor=levelOf();look_={x:person.x,z:person.z,k:Math.max(look_.k,7)};pan(0,0)}
function drawPlan(){
 let W=sheet.clientWidth,H=sheet.clientHeight,ratio=Math.min(2,devicePixelRatio||1),{k}=look_,l=mapFloor,g=pen
 if(sheet.width!==Math.round(W*ratio)||sheet.height!==Math.round(H*ratio)){sheet.width=Math.round(W*ratio);sheet.height=Math.round(H*ratio)}
 let path=p=>{g.beginPath();for(let q of p)g.lineTo(...q);g.closePath()},base=()=>g.setTransform(ratio*k,0,0,ratio*k,ratio*(W/2-look_.x*k),ratio*(H/2-look_.z*k)),at=(x,z)=>[(x-look_.x)*k+W/2,(z-look_.z)*k+H/2]
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#9cc8d8';g.fillRect(0,0,sheet.width,sheet.height);base()
 // the other parts of the building show faintly under this floor
 g.lineJoin='round';g.strokeStyle='#e6e0cf';g.fillStyle='#e6e0cf';g.lineWidth=7;for(let lv of [0,1]){for(let r of rooms[lv]){path(r);g.fill();g.stroke()}for(let o of zones)if(o.level.includes(lv)){path(shape(o));g.fill();g.stroke()}}path(ringShape);g.fill();g.stroke()
 for(let r of rooms[l]){path(r);g.fillStyle=FOODISH.test(r.shop)?'#f3cfa0':'#cfd8c6';g.fill();g.strokeStyle='#8c9486';g.lineWidth=Math.max(.12,1/k);g.stroke()}
 g.fillStyle='#fffdf6';for(let o of zones)if(o.level.includes(l)){path(shape(o));g.fill()}path(ringShape);g.fill()
 if(l){g.fillStyle='#d3dcdd';for(let o of zones)for(let h of o.holes||[]){path(corners(o.f,...h));g.fill()}g.beginPath();g.arc(RING[0],RING[1],5.4,0,7);g.fill()}
 else{g.fillStyle='#b9c2c6';for(let [o,s] of KIOSKS){path(corners(o.f,s-2,s+2,-1.3,1.3));g.fill()}}
 // escalators, with an arrow each way
 for(let e of ESCALATORS){let f=e.zone.f,a=Math.min(e.foot,e.top),b=Math.max(e.foot,e.top);path(corners(f,a,b,e.t-1.15,e.t+1.15));g.fillStyle='#f2b01e';g.fill()
  g.strokeStyle='#4a3600';g.lineWidth=.22;g.lineCap='round';for(let m of [-1,1]){let mid=(a+b)/2,t=e.t+m*.58;g.beginPath();for(let [s,u] of [[mid-m*2.2,t],[mid+m*2.2,t],[mid+m*1.4,t-.34],[mid+m*2.2,t],[mid+m*1.4,t+.34]])g.lineTo(...f.at(s,u));g.stroke()}}
 // names, as large as their shop allows and only when they can be read
 g.setTransform(ratio,0,0,ratio,0,0);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1c2b2f'
 for(let r of rooms[l]){
  let [x,y]=at(...r.mid);if(x<-60||y<-60||x>W+60||y>H+60)continue
  let deep=r.d>r.w,long=(deep?r.d:r.w)*k-6,high=(deep?r.w:r.d)*k-4;g.font='bold 20px Arial'
  let words=r.shop.split(' '),lines=[r.shop];if(words.length>1&&high>24&&g.measureText(r.shop).width*.55>long){let n=Math.ceil(words.length/2);lines=[words.slice(0,n).join(' '),words.slice(n).join(' ')]}
  let size=Math.min(15,20*long/Math.max(...lines.map(s=>g.measureText(s).width)),high/lines.length/1.15);if(size<6.5)continue
  let turn=r.turn+(deep?PI/2:0);while(turn>PI/2+.01)turn-=PI;while(turn<-PI/2+.01)turn+=PI
  g.save();g.translate(x,y);g.rotate(turn);g.font=`bold ${size}px Arial`;lines.forEach((s,i)=>g.fillText(s,0,(i-(lines.length-1)/2)*size*1.1));g.restore()}
 let tag=(x,z,text,colour)=>{let [u,v]=at(x,z);g.font='bold 13px Arial';let w=g.measureText(text).width+16;g.fillStyle=colour;g.beginPath();g.roundRect(u-w/2,v-12,w,24,12);g.fill();g.fillStyle='#fff';g.fillText(text,u,v+1)}
 if(!l)for(let d of DOORS)tag(d.x+d.nx*1.5,d.z+d.nz*1.5,k>5?'Exit: '+d.name:'Exit','#007749')
 for(let [o,name] of [[HUB,'Centre court'],[COURT,'East court'],[FOOD,'Food court']])if(o.level.includes(l)&&k>3.4){let p=shape(o),x=p.reduce((s,q)=>s+q[0],0)/4,z=p.reduce((s,q)=>s+q[1],0)/4,[u,v]=at(x,z);g.fillStyle='#6b7a7d';g.font='italic bold 14px Arial';g.fillText(name,u,v+(o===COURT||o===HUB?34:0))}
 // the player, pale when on the other floor
 {let [u,v]=at(person.x,person.z);g.save();g.translate(u,v);g.rotate(-yaw);g.globalAlpha=levelOf()===l?1:.4;g.fillStyle='#1268e833';g.beginPath();g.moveTo(0,0);g.arc(0,0,44,-PI/2-.55,-PI/2+.55);g.fill();g.beginPath();g.moveTo(0,-15);g.lineTo(11,12);g.lineTo(0,6);g.lineTo(-11,12);g.closePath();g.fillStyle='#1268e8';g.strokeStyle='#fff';g.lineWidth=3;g.stroke();g.fill();g.restore()}
 for(let b of box_.querySelectorAll('[data-floor]'))b.setAttribute('aria-pressed',+b.dataset.floor===l)}
Object.assign(mall,{
 map(on){
  if(on===mapOn)return;mapOn=paused=on;box_.hidden=!on;keys={}
  if(on){locked=!!document.pointerLockElement;document.exitPointerLock?.();silence();mapFloor=levelOf();look_={x:person.x,z:person.z,k:Math.max(7,fitAll())};el('mallHours').textContent='Open 9:00 to 21:00'+(isShut()?'. Closed now':'');pan(0,0)}
  else if(!toCity){audioStart();if(locked)renderer.domElement.requestPointerLock?.()?.catch(()=>{})}},
 openMap(){if(!mall.on||toCity)return false;if(!pending)mall.map(true);return true},
 mapKey(k,e){
  if(!mapOn)return false
  if(k==='m'||k==='p'||k==='escape')mall.map(false)
  else if(k==='+'||k==='=')zoom(1.3);else if(k==='-')zoom(1/1.3)
  else if(k==='1'||k==='2'){mapFloor=+k-1;redraw()}
  else{let d={w:[0,1],arrowup:[0,1],s:[0,-1],arrowdown:[0,-1],a:[1,0],arrowleft:[1,0],d:[-1,0],arrowright:[-1,0]}[k];if(d)pan(d[0]*70,d[1]*70)}
  return true}})
for(let [id,face,title,fn] of [['mallClose','close','Close map (M)',()=>mall.map(false)],['mallIn','plus','Zoom in',()=>zoom(1.5)],['mallOut','minus','Zoom out',()=>zoom(1/1.5)],['mallMe','locate','Find me',findMe]]){buttonFace(el(id),face,title);el(id).onclick=fn}
for(let b of box_.querySelectorAll('[data-floor]'))b.onclick=()=>{mapFloor=+b.dataset.floor;redraw()}
el('mallCity').onclick=()=>{toCity=true;mall.map(false);showAtlas(true);toCity=false}
{let held=new Map()
 sheet.onpointerdown=e=>{sheet.setPointerCapture(e.pointerId);held.set(e.pointerId,[e.clientX,e.clientY])}
 sheet.onpointermove=e=>{let was=held.get(e.pointerId);if(!was)return;let now=[e.clientX,e.clientY],other=[...held].find(([id])=>id!==e.pointerId)?.[1],n=held.size;held.set(e.pointerId,now);pan((now[0]-was[0])/n,(now[1]-was[1])/n)
  if(other)zoom(hypot(now[0]-other[0],now[1]-other[1])/Math.max(1,hypot(was[0]-other[0],was[1]-other[1])),(now[0]+other[0])/2,(now[1]+other[1])/2)}
 sheet.onlostpointercapture=e=>held.delete(e.pointerId)
 sheet.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?30:1),-240,240)*.0022),e.clientX,e.clientY)},{passive:false})
 addEventListener('resize',()=>{if(mapOn)zoom(1)})}

// People arrive from the pack a moment after the start: those that come while the player is inside join them there
{let ready=()=>folk.ready&&onfoot.body.parts;if(!ready()){let t=setInterval(()=>{if(!ready())return;clearInterval(t);if(mall.on)lend(true)},200)}}
// carry on inside after a reload
if(resumeMall){let d=DOORS[resumeMall.door]||DOORS[0];try{start(d,resumeMall.at)}catch(e){console.error('mall',e);if(mall.on)stop()}}
})()
