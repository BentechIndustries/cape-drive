// The inside of Cavendish Square in Claremont, built with the kit in city/interior.js: lower ground, ground and first floor,
// and the parking deck over them with the cinema. The outside is in city/cavendish.js.
// Everything is laid out on the building's own grid: e metres east and s metres south of the middle of the round
// court, with the grid turned a little from the map's. Heights count from the lower ground floor.
// The README says where the plan, the shops and the looks come from and what is estimated.
;(()=>{
const square={},{open,frame,quad,P3,box,bar,drum,globe,art,rnd,lettering,shop,SEATS,bench,doorway,solid,inPart}=CITY.interior(square)
const TURN=.131,F=frame(7251.5,7154,cos(TURN),-sin(TURN)),at=(e,s)=>F.at(e,s),L=(e,s,y)=>{let [x,z]=F.at(e,s);return [x,y,z]}
CITY.cavendishAt=at
const Y=[0,5.2,10.4,15.6],SLAB=.45,DECK=18.8 // the floors, their thickness, and the ceiling over the parking deck
const MID=[.4,0] // the middle of the round court
// ---------------------------------------------------------------- the plan
// Each level is one outline of where you can walk, with the blocks that stand in it as islands and the openings down to
// the level below as wells. Outlines run clockwise and islands the other way, so that shops are always on the left.
// The third entry of a corner says what is along the wall from there to the next one: shops as name/share/depth,
// or [door], or one of wall, pier, end, glass, slot. A shop called - is a stretch of plain wall with a service door.
// The round food court: eight counters in a ring, open to the east
const ROUND=[-14,-65.5,11.4],FOOD=['KFC','Olive & Chilli','Fishaways','Steers','Gourmet India','Simply Asia','Debonairs','-'].map((n,i)=>{let a=(60+i*30)*PI/180;return [ROUND[0]+ROUND[2]*cos(a),ROUND[1]+ROUND[2]*sin(a),n+'/1/7','food']})
// The last one is up on the parking deck that cars drive into from Warwick Street (hall in city/cavendish.js), and the wall it is
// in is the back wall of that deck. What lies south of it is out there.
const DOORS=[
 {name:'Dreyer Street',level:1,e:38.6,s:-6.6,ne:1,ns:0,w:8},
 {name:'Dreyer Street, by Vineyard Road',level:1,e:38.8,s:-64,ne:1,ns:0,w:8},
 {name:'Cavendish Street',level:1,e:-85.6,s:-20,ne:-1,ns:0,w:8.6},
 {name:'Warwick Street',level:0,e:25.6,s:83.6,ne:.26,ns:.965,w:6},
 {name:'Parking, Warwick Street',level:3,e:-9.2,s:92.9,ne:.26,ns:.965,w:4.4},
 {name:'Parking deck',level:3,e:-2.22,s:56.76,ne:.2607,ns:.9654,w:4.2,up:true}]
const door=n=>[DOORS[n]]
const PLAN=[
{outer:[
 [-27,-60.5,'Pick n Pay/1/24'],[-27,-71.5,'Capitec/7|-/3|Cellucity/7|PNA/11/11|@Home Living Space/16/13'],[21,-71.5,'wall'],[36,-71.5,'wall'],[36,-60.5,'-/1'],
 [20,-60.5,'Standard Bank/12/12|-/3|Yuppiechef/11/12|Something Pretty/6|-/3|Dermalogica/6|Swarovski/6|Deluxe/7|Wine Tonight/7|Wellness Warehouse/16/12'],[20,35.8,'Wellness Warehouse/6|-/3'],
 [29.4,35.8,'The Good Stuff/6|-/4|Carlton Hair/7|Toys R Us & Babies R Us/16|Pick n Pay Clothing/12'],[29,81,door(3)],[22,81,'Body & Soul/8|PEP Clothing/8|Ackermans/9/12|Amin’s Barber/5'],[22,56,'Woolworths Home/1/9'],
 [24.4,43.5,'Woolworths Café/1/8'],[20,43.5,'Woolworths/1/22'],[12,43.5,'Motherland Coffee/8|-/9|Col’Cacchio/11/11'],[12,13.5,'Col’Cacchio/11/9|-/5|The Space/7'],
 [-11,13.5,'The Space/6|Vida e Caffè/7|Casa Boho/7|Absolute Pets/7|-/4'],[-11,43.5,'Woolworths/1/22'],
 [-19,43.5,'Woolworths/13/14|-/3|Oriental Carpet Gallery/10|Exclusive Books/16/14|Seattle Coffee Co./8|-/9|EyeQ Optometrists/8|Gadget Time/6|The Cock & Bull/10/11|Kauai/10'],[-19,-60.5,'pier']],
 islands:[[[-11,-13.5,'Freedom of Movement/7|Tread+Miller/6|Poetry/8'],[12,-13.5,'Poetry/7|-/3|Harrington’s Dry Cleaners/7|Partners Hair for Him & Her/7|Le Creuset/7|Yemaya/6|Limnos Bakers/9'],
  [12,-60.5,'Xtreme Nutrition/8|-/4|Steep Box/8'],[-11,-60.5,'Montagu Dried Fruit/7|-/7|Old School/7|-/3|Toy Kingdom/13/12|Freedom of Movement/8']]],wells:[]},
{outer:[
 [-20,-73.5,'Old Khaki/11/10|-/4|Spitz/8|Archive/9|Queenspark/14/16|McDonald’s/12/12'],[38,-73.5,'pier'],[38,-68.2,door(1)],[38,-59.8,'pier'],[38,-57,'-/7|Nando’s/9|Krispy Kreme/8|TIME/5'],
 [8.5,-57,'G-Star Raw/9|Kingsley Heath/8|Audiolens/7|Sneaker Factory/9|Browns Jewellers/8'],[8.5,-12.8,'Browns Jewellers/1/6'],[12.4,-11,'Cardies/7|Havaianas/7|Cape Union Mart/12/12'],[37.6,-11,door(0)],[37.6,-2.2,'Truworths/14/14|M.A.C/7'],
 [14.8,-2.2,'Truworths/1/10'],[13.4,5.6,'pier'],[9.8,10.2,'Office London/1/9'],[4.4,13.2,'pier'],[.2,15,'Trigg Jewellers/6|Lulu Belle/8|Country Road/14/11'],[.2,43.5,'Woolworths/1/22'],
 [-7.2,43.5,'Trenery/10/9|-/3|The Body Shop/7|L’Occitane/6'],[-7.2,12.6,'pier'],[-12.6,9.8,'Nespresso/6|Nicci Boutique/7|Bras N Things/7|Starbucks/9/9'],[-41.5,9.8,'H&M/1/20'],[-41.5,-6,'Little House Boutique/1/9'],
 [-41.5,-14.8,'-/20|Mugg & Bean On the Move/7|-/14'],[-84.6,-14.8,door(2)],[-84.6,-25,'-/8|Nedbank/14/10|Vodacom/14/9|-/5'],[-41.5,-25,'Mugg & Bean/10/12|Partners Hair for Men/8|Flight Centre/10'],[-41.5,-53,'-/5|Tourvest Forex/7|-/4|Totalsports/13/12']],
 islands:[[[-35,.2,'Birkenstock/8|Skins/6|Kamaldien Jewellers/7'],[-14.6,.2,'Pandora/1/7'],[-13.4,-6.6,'pier'],[-9.6,-11.6,'HR Boutique/1/7'],[-4.5,-14.7,'pier'],
  [1.5,-15.4,'Markham/10/10|Steve Madden/7|-/4|American Swiss/7|Inner Secrets/6|Fabiani/8/9'],[1.5,-57,'Fabiani/1/9'],[-21,-57,'Nu Pharmacy/11|-/7'],[-35,-46,'Spec Savers/9|-/3|Markham/9/9|-/3|Frasers/8|Birkenstock/8']]],
 wells:['court','north']},
{outer:[
 ...FOOD,[ROUND[0]+ROUND[2]/2,-75.4,'Burger King/1/9','food'],[3,-75.4,'Cotton On Body/10/10|Refinery/9/10|-/3|Bathu/7|-/4'],[27,-75.4,'Incredible Connection/1/14'],[38,-75.4,'pier'],[38,-70,'glass'],[52.2,-70,'end'],[52.2,-64,'glass'],[38,-64,'pier'],[38,-57,'Factorie/8|-/3|Yokico/7|Earthchild/9'],
 [10.7,-57,'Partners Hair for Men/5|YDE/7|-/3|Kirsten Goss/5|Timberland/6'],[10.7,-30,'Sunglass Hut/6|Typo/8|The Store/8|-/5'],[38,-30,'glass'],[52.2,-30,'end'],[52.2,-23,'glass'],[38,-23,'LTD Kids/6|Naartjie/6|Loads of Living/7|Earthaddict/5|Lovisa/6'],
 [10.7,-23,'Levi’s/1/9'],[10.7,-12.4,'pier'],[14.2,-7.3,'Uzzi/1/9'],[16,0,'Truworths Man/1/12'],[14.7,6.2,'pier'],[11.5,10.9,'pier'],[6.4,14.3,'pier'],[1.5,15.5,'Truworths Man/7/9|-/3|Computer Mania/9|-/3|Mr Price Sport/10'],[1.5,45,'Mr Price/11/22'],[-9.5,45,'Mr Price Home/13/12|-/9|H&M/10/10'],
 [-9.5,11.7,'pier'],[-12.4,8.6,'H&M/17/18|-/5'],[-36,8.6,'ABSA/1/9'],[-36,.6,'Samsung/8|-/6|iStore/8'],[-14.8,.6,'iStore/1/7'],[-13.5,-6.5,'pier'],[-9.7,-11.6,'Superdry/1/7'],[-4.6,-14.5,'pier'],
 [.3,-15.4,'ARC/10/10|Lindt Swiss Chocolatier/7|-/4|The Sports Concept Store/8|Cinnabon/6|Milky Lane/6'],[.3,-56,'pier']],
 islands:[],wells:['court','north','gallery','bridge','south']},
{outer:[
 [-91.5,-86,'slot'],[-82.5,-94.5,'slot'],[-14,-94.5,'wall'],[-14,-76,'wall'],[-3,-76,'wall'],[37,-76,'slot'],[36.4,-8,'slot'],[34.44,46.86,'wall'],[.1,56.13,door(5)],[-4.54,57.39,'wall'],
 [-16.58,60.64,door(4)],[-21.22,61.89,'wall'],[-61.86,72.86,'slot'],[-70.8,42.4,'slot'],[-77.3,20,'slot'],[-83.7,-21,'slot'],[-91.4,-66,'slot'],[-93.8,-84,'slot']],islands:[],wells:['court','north']}]
// The openings: the round court with straight sides where the escalators land, the one in the northern hall, and those along two corridors upstairs, with a bridge between the first two
const WELLS={
 court:[...Array(13)].map((_,i)=>-2.286+i*1.4312/12).concat([...Array(13)].map((_,i)=>.855+i*1.4312/12)).map(a=>[MID[0]+9*cos(a),9*sin(a)]),
 north:[[14,-69.6],[26,-69.6],[26,-61.4],[14,-61.4]],gallery:[[3.6,-53],[7.4,-53],[7.4,-42.5],[3.6,-42.5]],bridge:[[3.6,-38.5],[7.4,-38.5],[7.4,-30.5],[3.6,-30.5]],south:[[-5.7,19],[-2.1,19],[-2.1,41],[-5.7,41]]}
{let c=WELLS.court,w=Math.max(...c.slice(0,13).map(p=>p[0]))-MID[0];for(let p of c)if(Math.abs(Math.abs(p[0]-MID[0])-w)<1e-6)p[0]=MID[0]+Math.sign(p[0]-MID[0])*w}
const [WEST_LIP,EAST_LIP]=[Math.min(...WELLS.court.map(p=>p[0])),Math.max(...WELLS.court.map(p=>p[0]))]
const ESCALATORS=[ // in the round court they land on either side of the lifts, and the last one runs back towards the west. In the northern hall the one to the cinema starts at the far end
 [0,WEST_LIP,EAST_LIP,4.3],[1,WEST_LIP,EAST_LIP,-4.3],[2,EAST_LIP,WEST_LIP,4.3],[0,14,26,-67.6],[1,14,26,-63.4],[2,26,14,-67.6]].map(([from,foot,top,t])=>({f:F,from,foot,top,t,slung:true}))
const LIFTS=2.5 // half the width of the two lifts, in the middle of the west side of the round opening
// The middle of each corridor and half its width, for what stands and walks along it
const line=(a,b,w,level,o={})=>{let l=hypot(b[0]-a[0],b[1]-a[1]),[x,z]=at(...a),[u,v]=at(...b);return {f:frame(x,z,u-x,v-z),l,w,level,a,b,...o}}
// many: how many people walk there. posts: columns along the walls. cells: a ceiling of lit cells. guard: how far from the middle one keeps watch
const LANES=[
 line([-15,-59],[-15,42],3.9,0,{many:8,posts:1,cells:1,guard:1.2}),line([16,-59],[16,42],3.9,0,{many:8,posts:1,cells:1,guard:-1.2}),line([-26,-66],[12,-66],4.6,0,{many:6}),line([-10,-12],[11,-12],1.4,0,{many:2}),line([-10,12],[11,12],1.4,0,{many:2}),
 line([20.5,39.6],[28,39.6],3,0,{many:2}),line([25.6,45],[25.4,80],3,0,{many:4,cells:1,guard:0}),
 line([5,-56],[5,-14],3.4,1,{many:8,guard:1.6}),line([-19,-59.3],[37,-59.3],2.1,1,{many:7,guard:0}),line([-17,-71.6],[37,-71.6],1.8,1,{many:6}),line([-22,-66],[-37,-50.5],3.6,1,{many:4,cells:1}),line([-38.2,-48],[-38.2,8],3.1,1,{many:7,posts:1,cells:1,guard:1}),
 line([-83,-20],[-42,-20],4.8,1,{many:5,posts:1,guard:-1}),line([-34.4,5],[-14,5],4.4,1,{many:6,cells:1}),line([15,-6.6],[37,-6.6],4.2,1,{many:6,cells:1}),line([-3.5,15.5],[-3.5,42],3.5,1,{many:6,posts:1}),
 line([2,-55],[2,-15],1.5,2,{many:5}),line([9,-55],[9,-24],1.5,2,{many:4,guard:.3}),line([-4,-59.2],[37,-59.2],2.1,2,{many:7,guard:0}),line([-4,-72.6],[37,-72.6],2.1,2,{many:5}),line([11.5,-26.5],[51,-26.5],3.4,2,{many:6,cells:1,guard:0}),
 line([-35,4.6],[-14,4.6],3.9,2,{many:4,cells:1,guard:1}),line([-7.6,16],[-7.6,44],1.8,2,{many:4}),line([-.3,16],[-.3,44],1.8,2,{many:4}),line([38,-67],[51,-67],3,2,{many:2})]

// ---------------------------------------------------------------- finding out where a spot is
const inPoly=(p,x,z)=>{let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [u,v]=p[i],[a,b]=p[j];if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const open_=(l,e,s)=>inPoly(PLAN[l].outer,e,s)&&!PLAN[l].islands.some(p=>inPoly(p,e,s))
const toLine=(p,x,z)=>{let d=1e9;for(let i=0,j=p.length-1;i<p.length;j=i++){let [u,v]=p[j],[a,b]=p[i],t=clamp(((x-u)*(a-u)+(z-v)*(b-v))/((a-u)**2+(b-v)**2||1),0,1);d=Math.min(d,hypot(x-u-t*(a-u),z-v-t*(b-v)))}return d}
// the outline of the building itself, a little inside its walls
const BUILDING=[[-83.2,-95.6],[-88,-93],[-93.6,-87.8],[-94.7,-84],[-92.3,-66],[-84.6,-20.8],[-78.2,20.3],[-71.6,42.9],[-58.8,86.4],[-52.2,97],[-45.3,101.8],[28,82],[33.8,78],[34.7,60.3],[37,-8.1],[37.8,-64.9],[37.8,-95],[-41,-95.4]]
// wells in the ceiling of a level are those of the level above
const above=l=>l<3?PLAN[l+1].wells.map(k=>WELLS[k]):[WELLS.court]
// how much daylight and lamplight falls on a spot
const bright=(l,e,s)=>{let d=9;for(let p of [...above(l),...PLAN[l].wells.map(k=>WELLS[k])])d=Math.min(d,inPoly(p,e,s)?0:toLine(p,e,s));return l===3?.70+.2*Math.exp(-d/4):[.84,.84,.88][l]+.14*Math.exp(-d/3)}

// ---------------------------------------------------------------- pictures, drawn here
const speckle=(g,w,n,c,s=2)=>{for(let i=0;i<n;i++){g.fillStyle=c[Math.floor(rnd()*c.length)];g.fillRect(rnd()*w,rnd()*w,s,s)}}
const poly=(g,c,...p)=>{g.fillStyle=c;g.beginPath();for(let q of p)g.lineTo(...q);g.closePath();g.fill()}
// polished marble in pale grey and beige, 60 cm slabs, 2.4 m to the picture
const marble=()=>art(512,512,(g,w)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){let k=172+rnd()*22;g.fillStyle=`rgb(${k+9},${k},${k-15})`;g.fillRect(i*128,j*128,128,128)}
 for(let i=0;i<46;i++){let dark=rnd()<.6;g.lineWidth=.8+rnd()*2.4;g.strokeStyle=dark?`rgba(${110+rnd()*40},${104+rnd()*34},${96+rnd()*30},.2)`:'rgba(255,252,244,.4)';g.beginPath();let x=rnd()*w,y=rnd()*w;g.moveTo(x,y);for(let k=0;k<4;k++)g.lineTo(x+=rnd()*110-35,y+=rnd()*70-25);g.stroke()}
 g.fillStyle='rgba(120,112,102,.45)';for(let i=0;i<4;i++){g.fillRect(i*128,0,1.4,w);g.fillRect(0,i*128,w,1.4)}})
// 30 cm cream tiles laid on the slant: four to the diagonal, so 1.7 m to the picture. `extra` puts in the coloured ones.
const slant=extra=>()=>art(512,512,(g,w)=>{g.fillStyle='#b8a88e';g.fillRect(0,0,w,w);let r=w/8
 for(let i=0;i<=8;i++)for(let j=0;j<=8;j++)if((i+j)%2===0){let k=.96+.08*((i%8*5+j%8*3)%7)/7,q=r-1.6,x=i*r,y=j*r;poly(g,`rgb(${234*k},${222*k},${196*k})`,[x,y-q],[x+q,y],[x,y+q],[x-q,y])}extra(g,w,r)})
// ground floor: a diamond of tan and terracotta triangles at every corner of the pattern
const groundTiles=slant((g,w,r)=>{for(let x of [0,w])for(let y of [0,w]){let q=r*2-2;poly(g,'#c89b68',[x,y],[x,y-q],[x+q,y]);poly(g,'#b0603e',[x,y],[x+q,y],[x,y+q]);poly(g,'#c89b68',[x,y],[x,y+q],[x-q,y]);poly(g,'#b0603e',[x,y],[x-q,y],[x,y-q])}
 let x=w/2,y=w/2,q=r-2;poly(g,'#d6b48a',[x,y-q],[x+q,y],[x,y+q],[x-q,y])})
const granite=()=>art(256,256,(g,w)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,w);speckle(g,w,5000,['rgba(0,0,0,.28)','rgba(255,255,255,.4)','rgba(90,60,50,.3)','rgba(0,0,0,.14)'],2)})
const concrete=()=>art(512,512,(g,w)=>{g.fillStyle='#a5a49f';g.fillRect(0,0,w,w);for(let i=0;i<90;i++){let x=rnd()*w,y=rnd()*w,r=15+rnd()*70;for(let u of [-w,0,w])for(let v of [-w,0,w]){let c=g.createRadialGradient(x+u,y+v,0,x+u,y+v,r),k=rnd()<.5?60:210;c.addColorStop(0,`rgba(${k},${k},${k},.07)`);c.addColorStop(1,`rgba(${k},${k},${k},0)`);g.fillStyle=c;g.fillRect(x+u-r,y+v-r,2*r,2*r)}}speckle(g,w,3000,['rgba(50,50,50,.14)','rgba(230,230,225,.14)'])})
// curved bands of terrazzo round the court: from radius a to b in metres, sweeping through an angle
const sweep=(g,m,c,from,to,a,b,wide)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<=30;i++){let k=i/30,t=from+(to-from)*k,r=a+(b-a)*k;g.lineTo(m*(16+r*cos(t)),m*(16+r*sin(t)))}for(let i=30;i>=0;i--){let k=i/30,t=from+(to-from)*k,r=a+(b-a)*k-wide*sin(PI*k)**.6;g.lineTo(m*(16+r*cos(t)),m*(16+r*sin(t)))}g.fill()}
// the floor of the round court, 32 m across. On the ground floor: red-brown granite, harlequin patches and swirls
const courtFloor=()=>art(1536,1536,(g,w)=>{let m=w/32;g.fillStyle='#7b4738';g.fillRect(0,0,w,w);speckle(g,w,26000,['rgba(40,18,14,.35)','rgba(190,130,105,.28)','rgba(20,12,10,.3)'],2.4)
 for(let q=0;q<4;q++){let t=q*PI/2+.35;sweep(g,m,'#8b9aa6',t,t+1.25,9.4,15.4,1.5);sweep(g,m,'#eae6dc',t+.16,t+1.36,9.5,14.6,.75);sweep(g,m,'#2a2726',t+.05,t+1.2,10.2,15.6,.28)}
 for(let q=0;q<4;q++){let t=q*PI/2+PI/4+.55;for(let i=0;i<9;i++)for(let j=0;j<5;j++){let r=c=>10+c*.95,a=c=>t+(c-4.5)*.062,P=(i,j)=>[m*(16+r(j)*cos(a(i))),m*(16+r(j)*sin(a(i)))];poly(g,(i+j)%2?'#1d1b1b':'#efebe1',P(i,j),P(i+1,j),P(i+1,j+1));poly(g,(i+j)%2?'#efebe1':'#1d1b1b',P(i,j),P(i+1,j+1),P(i,j+1))}}
 g.strokeStyle='#241f1e';g.lineWidth=m*.22;for(let r of [9.35,15.35]){g.beginPath();g.arc(w/2,w/2,r*m,0,7);g.stroke()}},false)
// the floor of the round court on the lower ground floor, 32 m across: a black and white flower in the middle, with swirls of white, grey and red round it
const flowerFloor=()=>art(1536,1536,(g,w)=>{let m=w/32,c=w/2;g.fillStyle='#e6dcc6';g.fillRect(0,0,w,w);speckle(g,w,22000,['rgba(150,130,100,.22)','rgba(255,255,255,.35)'],2.4)
 for(let q=0;q<6;q++){let t=q*PI/3;sweep(g,m,'#a34a36',t,t+1.5,5.4,14.6,1.5);sweep(g,m,'#f7f4ec',t+.15,t+1.6,5.5,14.2,1);sweep(g,m,'#8d9398',t+.32,t+1.72,5.6,13.6,.8)}
 let petal=(n,r,wide,fill,o=0)=>{for(let i=0;i<n;i++){let a=(i+o)*2*PI/n;g.fillStyle=fill;g.beginPath();g.moveTo(c,c);let P=(q,t)=>[c+q*m*cos(a+t),c+q*m*sin(a+t)];g.quadraticCurveTo(...P(r*.62,wide),...P(r,0));g.quadraticCurveTo(...P(r*.62,-wide),c,c);g.fill()}}
 g.fillStyle='#f4f0e6';g.beginPath();g.arc(c,c,5.1*m,0,7);g.fill();g.strokeStyle='#1d1b1b';g.lineWidth=m*.24;for(let r of [5.1,14.9]){g.beginPath();g.arc(c,c,r*m,0,7);g.stroke()}
 petal(12,4.8,.34,'#1d1b1b');petal(12,4.2,.2,'#f4f0e6');petal(12,3.2,.3,'#a34a36',.5);g.fillStyle='#1d1b1b';g.beginPath();g.arc(c,c,.8*m,0,7);g.fill();g.fillStyle='#e8c47a';g.beginPath();g.arc(c,c,.45*m,0,7);g.fill()},false)
// square columns: pale wood, cut across on the slant with a lit line in the cut
const paleWood=()=>art(256,512,(g,w,h)=>{g.fillStyle='#d8bf9a';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){g.strokeStyle=rnd()<.5?'rgba(120,85,45,.16)':'rgba(255,240,210,.2)';let x=rnd()*w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+9,h*.3,x-9,h*.6,x+4,h);g.stroke()}
 poly(g,'#8a6747',[0,h*.72],[w,h*.52],[w,h],[0,h]);for(let i=0;i<60;i++){g.strokeStyle='rgba(50,30,15,.18)';let x=rnd()*w;g.beginPath();g.moveTo(x,h*.74);g.lineTo(x,h);g.stroke()}g.strokeStyle='#fff3d2';g.lineWidth=9;g.beginPath();g.moveTo(0,h*.72);g.lineTo(w,h*.52);g.stroke();g.fillStyle='#4c3a2c';g.fillRect(0,h-26,w,26)})
// the ceiling over the corridors: rounded cells of light like pebbles, set in broad cream ribs; seven metres to the picture
const pebbles=()=>art(512,512,(g,w)=>{let n=20,p=[...Array(n)].map((_,i)=>[(i%4+.5+(rnd()-.5)*.8)*w/4,(Math.floor(i/4)+.5+(rnd()-.5)*.8)*w/5]),d=g.createImageData(w,w)
 for(let y=0;y<w;y+=2)for(let x=0;x<w;x+=2){let a=1e9,b=1e9;for(let [u,v] of p){let q=Math.abs(x-u),r=Math.abs(y-v);q=Math.min(q,w-q);r=Math.min(r,w-r);let e=Math.sqrt(q*q+r*r);if(e<a){b=a;a=e}else if(e<b)b=e}
  let t=b-a,c=t<15?[222,206,184]:t<19?[168,150,130]:t<34?[255,247,226]:[246,236,222];for(let i=0;i<4;i++){let o=((y+(i>>1))*w+x+(i&1))*4;d.data[o]=c[0];d.data[o+1]=c[1];d.data[o+2]=c[2];d.data[o+3]=255}}g.putImageData(d,0,0)})

// the deck outside as it looks through the glass of its door: rows of lamps under the ceiling, pillars, and daylight over a low wall
const deckView=()=>art(512,288,(g,w,h)=>{let c=[w*.5,h*.46],to=(x,y,k)=>[c[0]+(x-c[0])*k,c[1]+(y-c[1])*k];g.fillStyle='#75736d';g.fillRect(0,0,w,h);poly(g,'#6a6a69',[0,h],to(0,h,.2),to(w,h,.2),[w,h]);poly(g,'#8d8b84',[0,0],to(0,0,.2),to(w,0,.2),[w,0])
 let [x0,y0]=to(0,0,.2),[x1,y1]=to(w,h,.2);g.fillStyle='#c9dcea';g.fillRect(x0,y0,x1-x0,(y1-y0)*.62);g.fillStyle='#b5b1a6';g.fillRect(x0,y0+(y1-y0)*.62,x1-x0,(y1-y0)*.38)
 for(let k of [.25,.34,.48,.7,1.05])for(let x of [w*.12,w*.88]){let [a,b]=to(x,h*.02,k),d=to(x,h*.98,k)[1],r=w*.034*k;g.fillStyle='#aeaba1';g.fillRect(a-r,b,2*r,d-b);g.fillStyle='#2a2b2c';g.fillRect(a-r,d-(d-b)*.32,2*r,(d-b)*.32);g.fillStyle='#d9b32c';g.fillRect(a-r,d-(d-b)*.22,2*r,(d-b)*.1)}
 for(let k of [.9,.62,.44,.32])for(let x of [w*.3,w*.7]){let p=(u,q)=>to(x+u,h*.04,q);poly(g,'#fffbe8',p(-9,k),p(9,k),p(9,k*.8),p(-9,k*.8))}
 for(let k of [1,.8,.64,.51])poly(g,'rgba(225,223,214,.75)',to(w*.4,h,k),to(w*.6,h,k),to(w*.6,h,k*.92),to(w*.4,h,k*.92))},false)

// ---------------------------------------------------------------- floors and ceilings
// a flat shape with holes, cut into pieces small enough to be lit from corner to corner
function sheet(kind,outer,holes,y,colour,k,uv,size=3.6){
 let v=q=>q.map(p=>new T.Vector2(p[0],p[1])),all=[outer,...holes].flat(),put=(a,b,c)=>{
  let far=(p,q)=>hypot(p[0]-q[0],p[1]-q[1])>size,m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],x=far(a,b),z=far(b,c),w=far(c,a),n=x+z+w
  if(n===3){let p=m(a,b),q=m(b,c),r=m(c,a);put(a,p,r);put(p,b,q);put(r,q,c);put(p,q,r);return}
  if(n){while(!far(a,b)||n===2&&!far(b,c))[a,b,c]=[b,c,a];let p=m(a,b);if(n===1){put(a,p,c);put(p,b,c)}else{let q=m(b,c);put(p,b,q);put(a,p,q);put(a,q,c)}return}
  let t=[a,b,c,c];quad(kind,t.map(p=>L(p[0],p[1],y)),colour,t.map(p=>typeof k==='function'?k(p[0],p[1]):k),uv&&t.map(p=>uv(p[0],p[1])),false)}
 for(let [a,b,c] of T.ShapeUtils.triangulateShape(v(outer),holes.map(v)))put(all[a],all[b],all[c])}
// the same shape as something to stand on
const firm=(outer,holes,y)=>{let v=q=>q.map(p=>new T.Vector2(p[0],p[1])),all=[outer,...holes].flat();for(let t of T.ShapeUtils.triangulateShape(v(outer),holes.map(v))){let [a,b,c]=t.map(i=>L(all[i][0],all[i][1],y));solid([a,b,c,c])}}
// an outline moved in from its walls by d
const inset=(p,d)=>p.map((q,i)=>{let a=p[(i+p.length-1)%p.length],b=p[(i+1)%p.length],u=hypot(q[0]-a[0],q[1]-a[1]),v=hypot(b[0]-q[0],b[1]-q[1]),n=[-(q[1]-a[1])/u,(q[0]-a[0])/u],m=[-(b[1]-q[1])/v,(b[0]-q[0])/v],k=d/Math.max(.35,1+n[0]*m[0]+n[1]*m[1]);return [q[0]+(n[0]+m[0])*k,q[1]+(n[1]+m[1])*k]})
const ringOf=(r,n=32)=>[...Array(n)].map((_,i)=>[MID[0]+r*cos(i/n*2*PI),MID[1]+r*sin(i/n*2*PI)])
const per=(m,o=0)=>(e,s)=>[(e+o)/m,(s+o)/m],round32=(e,s)=>[(e-MID[0]+16)/32,1-(s-MID[1]+16)/32]
const strip=(p,d,q,fn)=>{let a=inset(p,d),b=inset(p,q);for(let i=0;i<p.length;i++){let j=(i+1)%p.length;fn(a[i],a[j],b[j],b[i],i)}}
const loops=l=>[PLAN[l].outer,...PLAN[l].islands]
const FLOORS=[['marble',2.4],['ground',1.697],['marble',2.4],['concrete',6]],BRASS=0xb39250
function floors(l){
 let {outer,islands,wells}=PLAN[l],y=Y[l],holes=[...islands,...wells.map(k=>WELLS[k])],top=l<3?Y[l+1]-SLAB:DECK,k=(e,s)=>bright(l,e,s),over=above(l)
 sheet(FLOORS[l][0],outer,holes,y,0xffffff,k,per(FLOORS[l][1]))
 if(l){firm(outer,holes,y);firm(outer,holes,y-SLAB)}
 let up=(kind,p,c,uv,lift=.012,cut=[])=>sheet(kind,p,cut,y+lift,c,k,uv)
 // a dark granite edge along the shopfronts and a thin line of brass beside it, but not on the tiles of the ground floor
 if(l<3)for(let p of loops(l)){strip(p,.02,.34,(a,b,c,d)=>quad('granite',[a,b,c,d].map(q=>L(...q,y+.006)),0x6f6c68,[a,b,c,d].map(q=>k(...q)),[a,b,c,d],false));if(l!==1)strip(p,1,1.05,(a,b,c,d)=>quad('paint',[a,b,c,d].map(q=>L(...q,y+.006)),BRASS,.95,null,false))}
 if(l===0)up('flower',ringOf(10.8),0xffffff,round32)
 if(l===1)up('court',ringOf(12.2),0xffffff,(e,s)=>round32(MID[0]+(e-MID[0])*1.27,MID[1]+(s-MID[1])*1.27),.012,[WELLS.court])
 // upstairs, rings and rays of brass round the opening of the court
 if(l===2){for(let r of [9.5,11.9]){let a=ringOf(r,48),b=ringOf(r+.06,48);a.forEach((q,i)=>quad('paint',[q,a[(i+1)%48],b[(i+1)%48],b[i]].map(q=>L(...q,y+.006)),BRASS,1,null,false))}
  let a=ringOf(9.5,48),b=ringOf(11.9,48);for(let i=2;i<48;i+=4){let [p,q]=[a[i],b[i]],n=[-(q[1]-p[1])/2.4*.03,(q[0]-p[0])/2.4*.03];quad('paint',[[p[0]-n[0],p[1]-n[1]],[q[0]-n[0],q[1]-n[1]],[q[0]+n[0],q[1]+n[1]],[p[0]+n[0],p[1]+n[1]]].map(q=>L(...q,y+.006)),BRASS,1,null,false)}}
 if(l===3)up('marble',FOYER,0xffffff,per(2.4),.012,[WELLS.court])
 // the ceiling
 if(l<3)sheet('paint',outer,[...islands,...over],top,0xf7f1e6,(e,s)=>.88+.10*(bright(l,e,s)-.8)/.18,null)
 else sheet('paint',outer,[ringOf(11)],top,0xd9d8d2,.72,null,9)
 if(l<3)firm(outer,[...islands,...over],top);else for(let h of [0,1])firm(outer,[ringOf(11)],top+h) // nobody climbs through it
 // a lower edge over the shopfronts, with light spilling out from behind it
 if(l<3)for(let p of loops(l)){let low=top-.55,lamp=0xffeed6
  strip(p,0,.95,(a,b,c,d)=>{quad('paint',[a,b,c,d].map(q=>L(...q,low)),0xf6efe4,[.86,.86,.97,.97],null,false);quad('paint',[L(...d,low),L(...c,low),L(...c,low+.16),L(...d,low+.16)],0xfaf4ea,.98,null,false)})
  strip(p,.8,.95,(a,b,c,d)=>quad('glow',[a,b,c,d].map(q=>L(...q,low+.17)),lamp,1.35,null,false))}}
// ---------------------------------------------------------------- walls
const BAND=[0xf1ebe0,0xf1ebe0,0xf1ebe0,0xd6d5cf]
function wall(l,p,q,spec,food){
 let [x,z]=at(...p),[u,v]=at(...q),f=frame(x,z,u-x,v-z),len=hypot(u-x,v-z),y=Y[l],top=l<3?Y[l+1]-SLAB:DECK,P=(s,t,h)=>{let [a,b]=f.at(s,t);return [a,h,b]}
 let face=(a,b,y0,y1,c,k=.88,kind='paint',t=0,hard=true)=>quad(kind,[P(a,t,y0),P(b,t,y0),P(b,t,y1),P(a,t,y1)],c,k,kind==='paint'?null:[[a/2,y0/2],[b/2,y0/2],[b/2,y1/2],[a/2,y1/2]],hard)
 if(Array.isArray(spec)||!spec.includes('/')||l===3){let up=l<3?Y[l+1]-.02:y+9;solid([P(0,0,top-.6),P(len,0,top-.6),P(len,0,up),P(0,0,up)]);if(spec==='slot')solid([P(0,0,y),P(len,0,y),P(len,0,top),P(0,0,top)])} // nobody gets over the top
 if(Array.isArray(spec)){let d=spec[0],[a,b]=[(p[0]+q[0])/2,(p[1]+q[1])/2],g=frame(...at(a,b),d.nx,d.nz),half=Math.min(d.w,len)/2-.1,h=l===3?2.3:2.9;doorway(g,0,half,-1,h,d.up?'deck':'day',y)
  if(len/2>half)for(let [m,n] of [[0,len/2-half],[len/2+half,len]])face(m,n,y,y+h,l===3?0x4f6b57:0x77706a,.8,l===3?'paint':'granite')
  face(0,len,y+h,top,BAND[l],.86);let [ie,is]=[a-d.ne*4.4,b-d.ns*4.4];d.at=at(a,b);d.in=at(ie,is);return}
 if(spec==='wall'||spec==='pier'){face(0,len,y,top,BAND[l],[.8,.8,.92,.92]);if(l===3)face(0,len,y,y+.9,0x4f6b57,.86,'paint',.02,false);if(l&&l<3)face(0,len,y,y+(spec==='pier'?1.1:.3),0x77706a,.85,'granite',.02,false);return}
 if(spec==='end'){ // where a bridge meets the building across the street
  face(0,len,y,top,0xf4f4f2,.9);for(let i=0;i<4;i++)quad('glow',[P(.5+i*(len-1)/4+.06,.03,y+.1),P(.5+(i+1)*(len-1)/4-.06,.03,y+.1),P(.5+(i+1)*(len-1)/4-.06,.03,y+2.7),P(.5+i*(len-1)/4+.06,.03,y+2.7)],0xb9c6c8,.55,null,false);face(.4,len-.4,y+2.75,y+3.4,0x24272a,1,'paint',.04,false)
  let m=len/2;lettering('Cavendish Connect',f,m,.09,y+3.07,.5,-1,len-1);return}
 if(spec==='glass'){ // the side of a bridge: glass in black steel
  quad('day',[P(0,0,y),P(len,0,y),P(len,0,top),P(0,0,top)],0xffffff,1,[[0,.1],[len/14,.1],[len/14,.45],[0,.45]]);let n=Math.round(len/1.7);for(let i=0;i<=n;i++)bar(P(len*i/n,.05,y),P(len*i/n,.05,top),.09,0x202326);for(let h of [.07,1.1,2.9])bar(P(0,.06,y+h),P(len,.06,y+h),h===1.1?.06:.1,0x202326);bar(P(0,.2,y+1),P(len,.2,y+1),.06,0xc8cccd);return}
 if(spec==='slot'){ // the open side of the parking deck, with a low wall and a rail of white pipe
  face(0,len,y,y+1.05,0xd2cbbd,.8);face(0,len,top-.55,top,0xcfc9bc,.75);quad('day',[P(0,-.3,y+1.05),P(len,-.3,y+1.05),P(len,-.3,top-.5),P(0,-.3,top-.5)],0xffffff,1,[[0,0],[len/16,0],[len/16,.15],[0,.15]]);bar(P(0,-.05,y+1.35),P(len,-.05,y+1.35),.08,0xeef0ef);return}
 let list=spec.split('|').map(n=>{let [name,w,d]=n.split('/');return {name,w:+w||6.5,d:+d||8.5}}),k=len/list.reduce((t,o)=>t+o.w,0),s=0
 for(let o of list){if(o.name==='-'){let a=s,b=s+=o.w*k,m=(a+b)/2;face(a,b,y,top,BAND[l],[.82,.82,.93,.93]);face(a,b,y,y+.3,0x77706a,.85,'granite',.02,false);if(b-a>2)for(let [w,h,c,u] of [[.62,2.36,0x8d8780,.03],[.55,2.29,0xddd5c8,.04]])face(m-w,m+w,y,y+h,c,.88,'paint',u,false);solid([P(a,0,top-.6),P(b,0,top-.6),P(b,0,Y[l+1]-.02),P(a,0,Y[l+1]-.02)]);continue}
  shop({f,t0:0,t1:0,food,dark:l===1?4:2},-1,l,s,s+o.w*k,o.name,o.d);s+=o.w*k}}

// ---------------------------------------------------------------- the edge of an opening
function rim(l,k){
 let p=WELLS[k],y=Y[l],dark=l===3&&k==='north',c=dark?0x2a1a1a:0xfaf7f0,edge=dark?0x3a2c2c:0xc4c8ca // the edge is black in the cinema
 for(let i=0;i<p.length;i++){
  let a=p[i],b=p[(i+1)%p.length],len=hypot(b[0]-a[0],b[1]-a[1]);if(len<.01)continue
  let [x,z]=at(...a),[u,v]=at(...b),f=frame(x,z,u-x,v-z),P=(s,h,t=0)=>{let [a,b]=f.at(s,t);return [a,h,b]}
  let face=(y0,y1,c,t,m)=>quad('paint',[P(0,y0,t),P(len,y0,t),P(len,y1,t),P(0,y1,t)],c,m,null,true)
  face(y-1,y-.02,c,0,[.84,.84,.97,.97]);bar(P(0,y-1,0),P(len,y-1,0),.09,0xb9bdc0);bar(P(0,y-.04,0),P(len,y-.04,0),.12,edge)
  // the heads and feet of the escalators stay open, and the lifts stand in the edge themselves
  let gaps=ESCALATORS.flatMap(e=>[[e.from+1,e.top],[e.from,e.foot]].filter(([n,q])=>n===l&&Math.abs(q-a[0])<.3&&Math.abs(q-b[0])<.3&&(e.t-a[1])*(e.t-b[1])<0).map(()=>{let t=Math.abs(e.t-a[1]);return [t-1.2,t+1.2]})).concat(k==='court'&&a[0]===WEST_LIP&&b[0]===WEST_LIP?[[Math.abs(a[1])-LIFTS,Math.abs(a[1])+LIFTS]]:[]).sort((m,n)=>m[0]-n[0]),s=0
  for(let [m,n] of [...gaps,[len,len]]){if(m-s>.12)rail(P,s,m,y,edge);s=n}}}
// glass with a steel rail along the top
function rail(P,a,b,y,c=0xc9cdcf){
 quad('glass',[P(a,y+.1),P(b,y+.1),P(b,y+.98),P(a,y+.98)],0xcfe4e4,1,null,false);solid([P(a,y),P(b,y),P(b,y+1.1),P(a,y+1.1)])
 let n=Math.max(1,Math.round((b-a)/1.5));for(let i=0;i<=n;i++)bar(P(a+(b-a)*i/n,y),P(a+(b-a)*i/n,y+1.05),.05,c)
 bar(P(a,y+1.08),P(b,y+1.08),.085,c,1.05);bar(P(a,y+.16),P(b,y+.16),.04,c)}

// ---------------------------------------------------------------- columns
// square ones clad in pale wood
function post(e,s,y,top,w=.42){
 for(let i=0;i<4;i++){let a=[[-w,-w],[w,-w],[w,w],[-w,w]][i],b=[[-w,-w],[w,-w],[w,w],[-w,w]][(i+1)%4];quad('pale',[L(e+a[0],s+a[1],y),L(e+b[0],s+b[1],y),L(e+b[0],s+b[1],top),L(e+a[0],s+a[1],top)],0xffffff,[.86,.95,.98,.8][i],[[0,0],[1,0],[1,1],[0,1]])}}
// on the parking deck: concrete with a yellow and black foot
function pillar(e,s){let f=F,y=Y[3];box('concrete',f,e-.3,e+.3,s-.3,s+.3,y,DECK,0xe6e3da,{k:.86,top:false});for(let i=0;i<3;i++)box('paint',f,e-.32,e+.32,s-.32,s+.32,y+.15+i*.4,y+.35+i*.4,i%2?0x23262a:0xe9b52e,{hard:false,top:false,under:false})}

// ---------------------------------------------------------------- the parking deck
const FOYER=ringOf(15.6,24),LOBBY=[[-3,-76],[37,-76],[37,-55],[-3,-55]]
const indoors=(e,s,pad=0)=>hypot(e-MID[0],s)<15.6+pad||e>LOBBY[0][0]-pad&&e<LOBBY[2][0]+pad&&s>LOBBY[0][1]-pad&&s<LOBBY[2][1]+pad
// The cars are those of the streets, drawn by showFleet. Only what can be bumped into or stood on is made here: the body, whose top
// follows the line under the windows, and the cabin on it.
const CARS=[],KINDS=['hatch','hatch','hatch','city','city','sedan','sedan','suv','suv','bakkie','halfton']
function car(e,s,nose){ // across the lane, its nose to the east or, with -1, to the west
 let [x,z]=at(e,s),[u,v]=at(e+nose,s),r=Math.atan2(u-x,v-z),y=Y[3],c=cos(r+PI),n=sin(r+PI),kind=KINDS[Math.floor(hash(x+3,z-7)*KINDS.length)],{half:[w],waist,rail,roofW,belt,cowl,deck,cab}=FLEET[kind]
 CARS.push({kind,x,z,r,paint:paintOf(kind,hash(z,x)),tag:Math.floor(hash(x,z+5)*8),matrix:new Float32Array([c,0,-n,0,0,1,0,0,n,0,c,0,x,y,z,1])})
 let P=(a,b,h)=>[x+a*c+b*n,y+h,z-a*n+b*c],across=(p,q,a,b=a)=>solid([P(-a,...p),P(a,...p),P(b,...q),P(-b,...q)]),[f,b]=[waist[0],waist.at(-1)],end=[deck||cab||b[0]-.1,belt],top=[[cowl,belt],...rail,end]
 w-=.05;across([f[0],.2],f,w);across([b[0],.2],b,w);waist.slice(1).forEach((q,i)=>{across(waist[i],q,w);for(let m of [-w,w])solid([P(m,waist[i][0],.2),P(m,q[0],.2),P(m,...q),P(m,...waist[i])])})
 top.slice(1).forEach((q,i)=>{let g=p=>p===top[0]||p===end?w-.1:roofW;across(top[i],q,g(top[i]),g(q));for(let m of [-1,1])solid([P(m*(w-.1),top[i][0],belt),P(m*(w-.1),q[0],belt),P(m*g(q),...q),P(m*g(top[i]),...top[i])])})
 for(let i=0;i<6;i++){let g=.12-i*.1;quad('glass',[[-w-g,f[0]-g],[w+g,f[0]-g],[w+g,b[0]+g],[-w-g,b[0]+g]].map(([a,b])=>P(a,b,.02+i*.003)),0x000000,1,null,false)}}
function parking(){
 let y=Y[3],line=(e0,e1,s0,s1,c=0xf2f0e6)=>quad('paint',[L(e0,s0,y+.012),L(e1,s0,y+.012),L(e1,s1,y+.012),L(e0,s1,y+.012)],c,.82,null,false),out=PLAN[3].outer
 let fits=(e,s,pad)=>inPoly(out,e,s)&&toLine(out,e,s)>pad&&!indoors(e,s,pad),stood=new Set()
 // lanes run north and south, 6.4 m wide, with bays of 2.5 by 5 m on both sides
 for(let mid=-84.5;mid<36;mid+=16.4){
  for(let m of [-1,1]){let e0=mid+m*3.2,e1=mid+m*8.2
   for(let s=-93;s<100;s+=2.5){let all=[[e0,s],[e1,s],[e0,s+2.5],[e1,s+2.5]].every(p=>fits(...p,.35));if(!all)continue
    line(Math.min(e0,e1),Math.max(e0,e1),s-.05,s+.05);line(Math.min(e0,e1),Math.max(e0,e1),s+2.45,s+2.55)
    if(Math.round((s+93)/2.5)%3===0&&!stood.has(e1.toFixed(1)+s)){stood.add(e1.toFixed(1)+s);pillar(e1,s)} // lanes back to back share theirs
    if(hash(e0,s)<.46-.1*(Math.abs(s)>60))car((e0+e1)/2+m*.1,s+1.25,m*(hash(s,3)<.8?1:-1))}}
  // arrows and lamps along the lane
  for(let s=-88;s<96;s+=5){if(!fits(mid,s,.6))continue;quad('glow',[L(mid-1.9-.08,s-.75,DECK-.12),L(mid-1.9+.08,s-.75,DECK-.12),L(mid-1.9+.08,s+.75,DECK-.12),L(mid-1.9-.08,s+.75,DECK-.12)],0xf4f8ff,1.5,null,false);box('paint',F,mid-2.05,mid-1.75,s-.8,s+.8,DECK-.11,DECK,0xe8eaea,{hard:false,top:false,under:false})
   if(Math.round((s+88)/5)%5===2){line(mid-.07,mid+.07,s-1,s+.7);quad('paint',[L(mid-.4,s+.7,y+.012),L(mid+.4,s+.7,y+.012),L(mid,s+1.6,y+.012),L(mid,s+1.6,y+.012)],0xf2f0e6,.82,null,false)}}
  // beams across under the ceiling
  for(let s=-90;s<98;s+=7.5)if(fits(mid,s,.4)&&fits(mid-5,s,.4)&&fits(mid+5,s,.4))box('paint',F,mid-8.2,mid+8.2,s-.2,s+.2,DECK-.35,DECK,0xd3d1ca,{hard:false,top:false,k:.8})}
 // from the door to the deck a crossing leads along the lane to the foyer, and boards say where the ways lead
 for(let s=16.6;s<54.5;s+=1.1)line(-.95,.55,s,s+.55)
 let along=(a,b)=>{let [x,z]=at(...a),[u,v]=at(...b);return frame(x,z,u-x,v-z)},board=(f,s,w,h,name,side)=>{quad('paint',[[s-w/2,h],[s+w/2,h],[s+w/2,h+.5],[s-w/2,h+.5]].map(([s,h])=>P3(f,s,.04*side,y+h)),0x2c5a86,.95,null,false);lettering(name,f,s,.06*side,y+h+.25,.36,-side,w-.3)}
 let back=along([34.44,46.86],[-61.86,72.86]),[out_,in_]=[15.9,15.1].map(s=>along([-1.4,s],[2.2,s]));board(back,33.4,3.4,1.5,'Parking deck P1',1);board(back,59.8,3.4,1.5,'Warwick Street',1);board(in_,1.8,3.6,2.5,'Parking deck P1',-1);board(out_,1.8,3.6,2.5,'Cavendish Square',1)
 // the way in and out for people: plain walls round the foyer over the round court, open towards the lifts and to the south
 let R=FOYER;for(let i=0;i<24;i++){let a=R[i],b=R[(i+1)%24],e=(a[0]+b[0])/2,s=(a[1]+b[1])/2,open=Math.abs(s)<4.2&&e<0||Math.abs(e-MID[0])<2.3&&s>0,face=(y0,y1,c)=>quad('paint',[L(...a,y0),L(...b,y0),L(...b,y1),L(...a,y1)],c,[.84,.84,.94,.94])
  if(open){face(y+2.7,DECK,0xefeae0);bar(L(...a,y+2.7),L(...b,y+2.7),.12,0x9da3a6)}else{face(y,DECK,0xefeae0);let n=q=>[MID[0]+(q[0]-MID[0])*.998,q[1]*.998];quad('granite',[L(...n(a),y),L(...n(b),y),L(...n(b),y+.3),L(...n(a),y+.3)],0x77706a,.85,null,false)}}}

// ---------------------------------------------------------------- the cinema at the top of the red escalator
// Dark all round, without a window: black stone, tubes of red light, and the doors to the screens leading off the foyer.
function cinema(){
 let y=Y[3],top=DECK-.2,[A,B,C,D]=inset(LOBBY,.12),RED=0xff1c0a,STONE=0x54302f
 let side=(p,q)=>{let [x,z]=at(...p),[u,v]=at(...q),f=frame(x,z,u-x,v-z),len=hypot(u-x,v-z),P=(s,h,t=0)=>{let [a,b]=f.at(s,t);return [a,y+h,b]}
  let flat=(a,b,h0,h1,c,k=1,kind='paint',t=.03)=>quad(kind,[P(a,h0,t),P(b,h0,t),P(b,h1,t),P(a,h1,t)],c,k,kind==='granite'?[[a/2,h0/2],[b/2,h0/2],[b/2,h1/2],[a/2,h1/2]]:null,false)
  quad('granite',[P(0,0),P(len,0),P(len,top-y),P(0,top-y)],STONE,[.75,.75,.95,.95],[[0,0],[len/2,0],[len/2,1.5],[0,1.5]]);if(p!==A)quad('paint',[P(0,0,-.12),P(len,0,-.12),P(len,DECK-y,-.12),P(0,DECK-y,-.12)],0xd6d5cf,.84)
  let tube=(a,h,b,g,c=RED)=>{let l=hypot(b-a,g-h),n=[-(g-h)/l*.03,(b-a)/l*.03];quad('glow',[P(a-n[0],h-n[1],.05),P(b-n[0],g-n[1],.05),P(b+n[0],g+n[1],.05),P(a+n[0],h+n[1],.05)],c,1.15,null,false)}
  // the double door to a screen, with its number over it
  let screen=(s,n)=>{flat(s-1.1,s+1.1,0,2.35,0x15100f);for(let m of [-1,1])flat(s+m*.52-.48,s+m*.52+.48,.05,2.25,0x5a1a16,.9,'paint',.05);tube(s-1.15,2.45,s+1.15,2.45,0xffe2c4);lettering(n,f,s,.07,y+2.78,.55,-1,4.3,RED,1.3)}
  let words=(name,s,h,big,w,c=RED)=>lettering(name,f,s,.07,y+h,big,-1,w,c,1.3)
  return {f,len,P,flat,tube,screen,words}}
 sheet('granite',LOBBY,[WELLS.north],y+.012,0x6a3436,(e,s)=>.62+.5*Math.exp(-(e+3)/7),per(2));sheet('paint',LOBBY,[],top,0x1a1618,.8,null);firm(LOBBY,[],top)
 let north=side(A,B),east=side(B,C),south=side(C,D),west=side(D,A)
 // the wall that people see as they come up, and the doors on both sides of it
 west.words('Nu Metro',10.2,2.3,1.5,10);for(let [a,h,b,g] of [[5.4,0,8,3],[8.2,0,5.8,3],[14.6,0,12.4,3],[12,0,15,3],[6.4,0,6.9,3]])west.tube(a,h,b,g);west.screen(2.6,'1');west.screen(18,'2 & 3')
 ;['4','5','6','7','8'].forEach((n,i)=>north.screen(4+i*4.6,n));for(let i=0;i<4;i++){let s=6.3+i*4.6;north.tube(s-.5,.2,s+.5,2.9);north.tube(s+.5,.2,s-.3,2.9)}
 // tickets and snacks along the south wall, with lit boards above the counter
 let c=south;box('granite',c.f,14,31,1.6,2.3,y,y+1.05,0x2a2324);box('paint',c.f,13.9,31.1,1.55,2.4,y+1.05,y+1.1,0x5a4a44);c.words('Tickets & snacks',22.5,1.84,.75,99,0xffa24a);c.tube(14,.02,31,.02)
 for(let i=0;i<8;i++){let s=14.8+i*2+(i>3?.4:0);c.flat(s,s+1.5,2.2,2.86,[0x28506e,0x8a2f2b,0xb98a36,0x3a5a42,0x5b3a68,0x2f6a78,0xa3512c,0x3d4a8a][i],1,'glow')}for(let s of [17,20,25,28])box('glow',c.f,s-.2,s+.2,1.7,1.75,y+1.15,y+1.7,0x7fa6c8,{hard:false,glow:true})
 for(let [a,b] of [[14,31]])quad('glow',[c.P(a,.95,2.42),c.P(b,.95,2.42),c.P(b,1,2.42),c.P(a,1,2.42)],RED,1.4,null,false)
 c.words('Toilets',36,2.6,.5,99);c.flat(34.9,37.1,0,2.2,0x15100f)
 // orange benches with tables, and the bistro at the far end
 for(let s of [3.2,6.6,10]){box('paint',c.f,s-1.4,s+1.4,.1,.65,y+.1,y+.45,0xa8481c);box('paint',c.f,s-1.4,s+1.4,.08,.22,y+.45,y+1.15,0xb8531f);let [x,z]=c.f.at(s,1.3);drum('paint',x,z,y+.7,y+.74,.45,0x4a3024,1,12,.45,true);drum('paint',x,z,y,y+.7,.05,0x25201e,1,6);for(let m of [-.7,.7])SEATS.push([...c.f.at(s+m,.42),y,Math.atan2(c.f.dx,c.f.dz)+PI/2])}
 east.words('Scene Bistro & Bar',10,2.45,.8,99,0xffb46a);box('granite',east.f,5,15,1.5,2.1,y,y+1.1,0x2a2324);box('paint',east.f,4.9,15.1,1.42,2.2,y+1.1,y+1.15,0x8a5a34);for(let s=5.4;s<14.6;s+=.45)for(let h of [1.2,1.7])if(hash(s,h)<.85)box('glow',east.f,s,s+.14,.1,.24,y+h,y+h+.3,[0x9a5a24,0x4a7a4a,0xb98a36,0x7a2a24][Math.floor(hash(h,s)*4)],{hard:false,glow:true})
 for(let s of [6,8,10,12,14]){let [x,z]=east.f.at(s,2.75);drum('paint',x,z,y+.7,y+.76,.2,0xa8481c,1,10,.2,true);drum('paint',x,z,y,y+.7,.04,0x8b8f92,1,6)}
 // red strips and small spots under the ceiling
 for(let s=-73.5;s<-56;s+=4)for(let e=0;e<36;e+=4){quad('glow',[L(e-.08,s-.08,top-.01),L(e+.08,s-.08,top-.01),L(e+.08,s+.08,top-.01),L(e-.08,s+.08,top-.01)],0xffb48a,1.2,null,false)}
 // the escalator up to it: red light along both sides and the name over its foot
 inPart('f2',()=>{for(let s of [-66.25,-68.95])for(let h of [.02,.5])quad('glow',[L(26,s,Y[2]+h),L(14,s,y+h),L(14,s,y+h+.14),L(26,s,Y[2]+h+.14)],RED,1.1,null,false)
  let [x,z]=at(26.4,-65.2),[u,v]=at(26.4,-70),f=frame(x,z,u-x,v-z);box('paint',f,0,4.8,-.3,.05,Y[2]+3.3,Y[2]+4.55,0x2a0d0c,{hard:false});quad('glow',[[0,3.3],[4.8,3.3],[4.8,3.36],[0,3.36]].map(([s,h])=>P3(f,s,.07,Y[2]+h)),RED,1.2,null,false);lettering('Nu Metro',f,2.4,.09,Y[2]+3.95,1.05,-1,99,0xffc845,1.6)})}

// ---------------------------------------------------------------- the round court
function court(){
 // the drum over the parking deck, with a band of windows, and the glass dome on it
 let n=32,R=11,p=(i,r,y)=>L(MID[0]+r*cos(i/n*2*PI),MID[1]+r*sin(i/n*2*PI),y),y1=22.4,dome=(j,i)=>{let a=j/6*PI/2;return p(i,R*cos(a),y1+4.6*sin(a))}
 for(let i=0;i<n;i++){let face=(a,b,c,k,kind='paint',r=R)=>quad(kind,[p(i,r,a),p(i+1,r,a),p(i+1,r,b),p(i,r,b)],c,k,[[i/12,a/14],[(i+1)/12,a/14],[(i+1)/12,b/14],[i/12,b/14]],false)
  face(DECK-.02,20,0xfaf7f0,[.86,.86,.95,.95]);face(20,21.6,0xffffff,1,'day');face(21.6,y1,0xfaf7f0,.97);bar(p(i,R-.05,20),p(i,R-.05,21.6),.12,0xffffff);bar(p(i,R-.02,20),p(i+1,R-.02,20),.14,0xffffff);bar(p(i,R-.02,21.6),p(i+1,R-.02,21.6),.14,0xffffff)
  quad('glow',[p(i,R-.35,DECK+.05),p(i+1,R-.35,DECK+.05),p(i+1,R-.2,DECK+.05),p(i,R-.2,DECK+.05)],0xffe3ae,1.2,null,false);bar(p(i,R-.3,DECK),p(i+1,R-.3,DECK),.2,0xfaf7f0)
  for(let j=0;j<6;j++){quad('day',[dome(j,i),dome(j,i+1),dome(j+1,i+1),dome(j+1,i)],0xffffff,1,[[i/16,j/14],[(i+1)/16,j/14],[(i+1)/16,(j+1)/14],[i/16,(j+1)/14]],false);if(i%2===0)bar(dome(j,i),dome(j+1,i),.16,0x8b989e);if(j&&j<6)bar(dome(j,i),dome(j,i+1),.09,0x9aa6ab)}}
 // two glass lifts side by side in the west edge of the opening. Their doors face the walkway, between piers of dark granite
 {let front=WEST_LIP-.12,back=WEST_LIP+2.2,W=LIFTS,wall_=(kind,a,b,y0,y1,c,k,hard)=>quad(kind,[L(...a,y0),L(...b,y0),L(...b,y1),L(...a,y1)],c,k,kind==='granite'?[[a[1]/2,y0/2],[b[1]/2,y0/2],[b[1]/2,y1/2],[a[1]/2,y1/2]]:null,hard)
 for(let t of [-W,0,W])for(let e of [front,back])bar(L(e,t,0),L(e,t,DECK),.14,0x8f979b)
 for(let l=0;l<4;l++){let y=Y[l],top=l<3?Y[l+1]-SLAB:DECK,up=l<3?Y[l+1]:DECK
  for(let t of [-W,W])wall_('glass',[front,t],[back,t],y,up,0xbcd4d8,1,true);wall_('glass',[back,-W],[back,W],y,up,0xbcd4d8,1,true)
  for(let t of [-W,0,W])bar(L(back,t-(t?0:W),y),L(back,t+(t?0:W),y),.08,0x9aa1a5)
  wall_('granite',[front,-W],[front,W],y,y+2.75,0x7a5a48,.86,true);wall_('paint',[front,-W],[front,W],y+2.75,top,0xf6efe4,.92,true)
  for(let t of [-W,0,W]){box('granite',F,front-.24,front,t-.24,t+.24,y,y+2.75,0x664a3c,{hard:!!t,bare:'s1'});quad('glow',[L(front-.25,t-.1,y+2.2),L(front-.25,t+.1,y+2.2),L(front-.25,t+.05,y+1.95),L(front-.25,t-.05,y+1.95)],0xffe3ae,1.3,null,false)}
  for(let m of [-1,1]){let t=m*W/2
   wall_('paint',[front-.015,t-.68],[front-.015,t+.68],y+.02,y+2.28,0x7d8488,.9,false);for(let n of [-1,1])wall_('paint',[front-.03,t+n*.02],[front-.03,t+n*.6],y+.04,y+2.2,0xaeb7bb,.95,false)
   wall_('glow',[front-.03,t-.16],[front-.03,t+.16],y+2.4,y+2.52,0xf4b04a,1.1,false)}}
 quad('paint',[L(front,-W,DECK-.02),L(back,-W,DECK-.02),L(back,W,DECK-.02),L(front,W,DECK-.02)],0xd7dbdc,.9)
 // one cabin waits on the ground floor and one on the first floor
 for(let m of [-1,1]){let y=Y[m>0?2:1]+.05,t=m*W/2,e0=front+.15,e1=back-.12;box('paint',F,e0,e1,t-1.05,t+1.05,y,y+.1,0x6f777b,{hard:false});box('paint',F,e0,e1,t-1.05,t+1.05,y+2.35,y+2.5,0xd7dbdc,{hard:false});quad('glow',[L(e0+.3,t-.7,y+2.33),L(e1-.3,t-.7,y+2.33),L(e1-.3,t+.7,y+2.33),L(e0+.3,t+.7,y+2.33)],0xfff6e2,1.2,null,false)
  for(let e of [e0,e1])for(let n of [-1,1])bar(L(e,t+n*1.05,y+.1),L(e,t+n*1.05,y+2.35),.05,0xb4babd);bar(L(e1-.03,t-1.05,y+1),L(e1-.03,t+1.05,y+1),.05,0xc9cdcf)}}
 // columns stand round it on every floor below the parking
 for(let a of [.42,1.12,2.02,3.72,-.42,-1.05,2.56,-1.75]){let e=MID[0]+13.1*cos(a),s=13.1*sin(a);inPart('f0',()=>post(e*.94,s*.86,0,Y[1]-SLAB,.45));inPart('f1',()=>post(e*.94,s*.94,Y[1],Y[2]-SLAB,.45));inPart('f2',()=>post(e,s,Y[2],Y[3]-SLAB,.5))}}

// ---------------------------------------------------------------- lamps and what stands about
// bamboo in a steel bucket
function bamboo(e,s,y,h=2.6){let [x,z]=at(e,s);drum('paint',x,z,y,y+.7,.3,0xb4babd,1,12,.38,true);drum('paint',x,z,y+.69,y+.715,.36,0x4a3a2c,1,12,.36)
 for(let i=0;i<9;i++){let a=i*2.4,r=.05+.2*Math.sqrt(i/9),X=x+r*cos(a),Z=z+r*sin(a),lean=[.12*cos(a),.12*sin(a)],t=h*(.75+.25*hash(i,e));bar([X,y+.6,Z],[X+lean[0],y+t,Z+lean[1]],.03,0x8a9a4e)
  for(let j=0;j<9;j++){let q=.45+.55*j/9,b=hash(i,j+s)*7,c=[X+lean[0]*q,y+t*q,Z+lean[1]*q],l=.34,w=.035;quad('paint',[c,[c[0]+l*.5*cos(b)-w*sin(b),c[1]+.05,c[2]+l*.5*sin(b)+w*cos(b)],[c[0]+l*cos(b),c[1]-.12,c[2]+l*sin(b)],[c[0]+l*.5*cos(b)+w*sin(b),c[1]+.03,c[2]+l*.5*sin(b)-w*cos(b)]],[0x5f8a3c,0x79a24b,0x4d7432][(i+j)%3],.75+.25*q,null,false)}}}
// a stall in the middle of a corridor: a dark counter with wooden panels and glass cases on it
function stall({f},s,name,w,y){
 let l=2.1,P=(a,b,h)=>{let [x,z]=f.at(s+a,b);return [x,y+h,z]}
 for(let [a,b,p,q] of [[-l,l,-w,-w+.55],[-l,l,w-.55,w],[-l,-l+.55,-w,w]])box('paint',f,s+a,s+b,p,q,y+.06,y+1,0x211d1b)
 for(let m of [-1,1]){for(let a of [-l+.12,l-.92])quad('paint',[P(a,m*(w+.012),.16),P(a+.8,m*(w+.012),.16),P(a+.8,m*(w+.012),.9),P(a,m*(w+.012),.9)],0xa8602c,.92,null,false);lettering(name,f,s,-m*(w+.02),y+.55,.34,m,2.2)
  quad('glass',[P(-l+.1,m*(w-.04),1),P(l-.1,m*(w-.04),1),P(l-.1,m*(w-.04),1.42),P(-l+.1,m*(w-.04),1.42)],0xdfeaea,1.2);box('paint',f,s-l+.05,s+l-.05,m*w-m*.27-.27,m*w-m*.27+.27,y+1.42,y+1.46,0x2a2624,{hard:false})
  for(let i=-l+.3;i<l-.3;i+=.42)box('paint',f,s+i,s+i+.3,m*(w-.28)-.13,m*(w-.28)+.13,y+1,y+1.08+.16*hash(i,s),[0x9c4a34,0xc58a4c,0x6b3a24,0xd9b88a][Math.floor(hash(s+i,m)*4)],{hard:false})}
 box('paint',f,s-.35,s+.35,-.3,.3,y,y+1.7,0x35302d)}
// a plastic chair and table of the food court
function foodTable(e,s,r,c,y=Y[2]){let [x,z]=at(e,s),f=frame(x,z,sin(r),cos(r));drum('paint',x,z,y+.7,y+.74,.45,0xf6f5f1,1,14,.45,true);drum('paint',x,z,y,y+.7,.04,0x9aa0a3,1,6);drum('paint',x,z,y,y+.03,.25,0x9aa0a3,1,10,.22)
 for(let i=0;i<4;i++){let a=i*PI/2+r,g=frame(x+.82*cos(a),z+.82*sin(a),cos(a),sin(a));box('paint',g,-.2,.2,-.21,.21,y+.42,y+.46,c,{hard:i%2===0});box('paint',g,.18,.22,-.2,.2,y+.46,y+.86,c,{hard:false});for(let u of [-.16,.16])for(let v of [-.16,.16])bar([...g.at(u,v)].toSpliced(1,0,y),[...g.at(u,v)].toSpliced(1,0,y+.42),.025,0xb6bbbd);if(i%2===0)SEATS.push([...g.at(0,0),y,Math.atan2(-cos(a),-sin(a))])}}
// under the ceilings: panels of lit cells over some corridors, lines of light over the rest
function lights(o){
 let up=Y[o.level+1]-SLAB-.02,clear=(d,t)=>{let [e,s]=F.to(...o.f.at(d,t));return open_(o.level,e,s)&&above(o.level).every(p=>!inPoly(p,e,s)&&toLine(p,e,s)>.3)},P=(d,t,h)=>{let [x,z]=o.f.at(d,t);return [x,h,z]}
 if(o.cells){let w=o.w-1.1,n=Math.max(1,Math.round(o.l/11)),k=o.l/n;for(let i=0;i<n;i++){let a=i*k+1,b=(i+1)*k-1;if(![a,(a+b)/2,b].every(d=>clear(d,-w)&&clear(d,w)))continue
  quad('pebble',[P(a,-w,up-.12),P(b,-w,up-.12),P(b,w,up-.12),P(a,w,up-.12)],0xffffff,1,[[a/7,-w/7],[b/7,-w/7],[b/7,w/7],[a/7,w/7]],false);for(let [p,q] of [[[a,-w],[b,-w]],[[b,-w],[b,w]],[[b,w],[a,w]],[[a,w],[a,-w]]])bar(P(...p,up-.1),P(...q,up-.1),.12,0xf2eee6)}return}
 for(let d=1.5,m=1;d<o.l-2.5;d+=4,m=-m){let t=m*o.w*.3;if(clear(d,t)&&clear(d+2.6,t))quad('glow',[P(d,t-.06,up),P(d+2.6,t-.06,up),P(d+2.6,t+.06,up),P(d,t+.06,up)],0xfff6ea,1.6,null,false)}}
const HALL=[-17,-6,10.6,30.5].flatMap(e=>[[e,-60.4],[e,-70.4]]) // columns of the northern hall
function furnish(){
 let clear=(l,e,s)=>open_(l,e,s)&&toLine(PLAN[l].outer,e,s)>.7&&PLAN[l].islands.every(p=>toLine(p,e,s)>.7)&&PLAN[l].wells.every(k=>!inPoly(WELLS[k],e,s)&&toLine(WELLS[k],e,s)>.5)
 for(let l of [0,1,2])inPart('f'+l,()=>{for(let o of LANES)if(o.level===l){lights(o)
   if(o.posts)for(let d=5;d<o.l-2;d+=9.4)for(let m of [-1,1]){let [x,z]=o.f.at(d,m*(o.w-.5)),[e,s]=F.to(x,z),[u,v]=F.to(...o.f.at(d,m*(o.w+.7)));if(open_(l,e,s)&&!open_(l,u,v)&&toLine(WELLS.court,e,s)>5)post(e,s,Y[l],Y[l+1]-SLAB,.3)}}
  for(let [e,s] of HALL)if(clear(l,e,s)&&!(l===2&&e<0))post(e,s,Y[l],Y[l+1]-SLAB)})
 inPart('f0',()=>{
  for(let [e,s] of [[-13,-9.5],[-13,10.5],[13,-9.5],[13,10.5],[27.6,-61.6],[34.6,-61.6],[-25.5,-61.8]])bamboo(e,s,0)
  for(let [o,d,t] of [[LANES[0],14,0],[LANES[0],80,0],[LANES[1],22,0],[LANES[1],82,0],[LANES[6],14,0],[LANES[2],20,0]])bench(o.f,d,t,0)
  // the tables of the Italian restaurant between the court and the eastern corridor
  for(let s of [-5.5,-2,1.5,5])foodTable(14.6,s,s,0x3a3431,0)})
 inPart('f1',()=>{
  for(let [e,s] of [[-12.6,-3.4],[-12.6,3.4],[34.5,-58.2],[34.5,-72],[-80,-17],[-80,-22.8],[-19,-64],[5,-22],[5,-36],[5,-50]])bamboo(e,s,Y[1])
  stall(LANES[14],5,'Superfine',1.1,Y[1]);stall(LANES[14],12,'J&M Biltong',1.1,Y[1]);stall(line([-6,-65.4],[6,-65.4],4,1),6,'Vuse',1.1,Y[1])
  for(let [o,d,t] of [[LANES[7],13,0],[LANES[7],27,0],[LANES[11],18,0],[LANES[12],20,0],[LANES[13],12,0],[LANES[15],10,.4],[LANES[15],22,.4]])bench(o.f,d,t,Y[1])})
 inPart('f2',()=>{
  let y=Y[2],[ce,cs]=ROUND,up=Y[3]-SLAB
  // beside the openings of the northern corridor
  for(let s of [-54.6,-40.5,-28.8])for(let e of [3.3,7.7])post(e,s,y,up,.36)
  // the food court: a round lit ceiling, a ring of railing with gaps, and tables in and around it
  let disc=(r,n=36)=>[...Array(n)].map((_,i)=>[ce+r*cos(i/n*2*PI),cs+r*sin(i/n*2*PI)]);sheet('glow',disc(6.4),[],up-.05,0xf3f7f8,1.12,null);disc(6.4).forEach((p,i,a)=>{let q=a[(i+1)%36];bar(L(...p,up-.12),L(...q,up-.12),.3,0xfaf7f0);if(i%3===0)bar(L(ce,cs,up-.07),L(...p,up-.07),.05,0xb9c0c2)})
  disc(6.2,24).forEach((p,i,a)=>{if([0,1,6,7,12,13,18,19].includes(i))return;let q=a[(i+1)%24],[x,z]=at(...p),[u,v]=at(...q),f=frame(x,z,u-x,v-z);rail((s,h)=>{let [a,b]=f.at(s,0);return [a,h,b]},0,hypot(u-x,v-z),y)})
  for(let [r,n] of [[1.6,3],[4.4,8],[8,13]])for(let i=0;i<n;i++){let a=(i+.5)/n*2*PI;if(r>7&&cos(a)>.75)continue;foodTable(ce+r*cos(a),cs+r*sin(a),a*2,hash(r,i)<.5?0x7fae52:0xd8c7a4)}
  for(let [e,s] of [[-12.4,-3.4],[-12.4,3.4],[12.4,4.6],[35.6,-58.4],[35.6,-73.4],[12.2,-28.8],[-1.4,-60]])bamboo(e,s,y)
  bench(line([-4,30],[-4,44],1,2).f,13,0,y)})
 inPart('f3',()=>{let y=Y[3];cinema()
  stall({f:frame(...at(3,12.6),cos(TURN),-sin(TURN))},0,'Telkom',.9,y);stall({f:frame(...at(12.6,3),sin(TURN),cos(TURN))},0,'Fresh Cuts',.9,y);bamboo(-11.8,6,y)})}

// ---------------------------------------------------------------- putting it up
function build(){
 for(let l of [0,1,2,3]){inPart('f'+l,()=>{floors(l);for(let k of PLAN[l].wells)rim(l,k)})
  for(let p of loops(l))p.forEach((a,i)=>inPart('f'+l,()=>wall(l,a,p[(i+1)%p.length],a[2],a[3])))}
 inPart('fc',court);furnish();inPart('f3',parking)}
for(let d of DOORS){[d.x,d.z]=at(d.e,d.s);let [x,z]=at(d.e+d.ne,d.s+d.ns);d.nx=x-d.x;d.nz=z-d.z;d.in=at(d.e-d.ne*4.4,d.s-d.ns*4.4)}
CITY.cavendishDoors=DOORS
const ringPath=(r,n=48)=>[...Array(n+1)].map((_,i)=>at(MID[0]+r*cos(i/n*2*PI),r*sin(i/n*2*PI)))
const crowd=({walk_,person_})=>{
 LANES.forEach(o=>{for(let m of [-1,1])walk_(o.f,.5,o.l-.5,m*Math.min(o.w*.42,o.w-1.1),Y[o.level],Math.ceil(o.many/(o.w<2?2:1)))})
 for(let l of [1,2])for(let r of [10.3,11.4])for(let i=0,p=ringPath(r);i<7;i++)person_(p,Math.floor(rand()*47),Y[l])
 for(let i=0,p=ringPath(10.6);i<6;i++)person_(p,Math.floor(rand()*47),Y[3])
 for(let s of [-72.6,-58.8]){let g=line([0,s],[32,s],2,3);walk_(g.f,0,32,0,Y[3],4)}
 for(let [e,a,b] of [[-51.7,20,60],[-68.1,-2,38],[-19,20,56],[-2.2,18,53]])walk_(line([e,a],[e,b],3,3).f,0,b-a,e<-9?.8:-2,Y[3],2)}
const posts=post=>{LANES.forEach((o,i)=>{if(o.guard!==undefined)post(o.f,1,o.l-1,o.guard,Y[o.level],i*.37%1)});let o=line([8,-74],[8,-57.5],3,3);post(o.f,0,16,0,Y[3],.5)}
const LEVEL=[' · lower ground',' · ground floor',' · first floor','']
const areaOf=(e,s,l)=>l===3?(hypot(e-MID[0],s)<15.6?'Parking foyer':inPoly(LOBBY,e,s)?'Nu Metro':'Parking deck P1'):
 (hypot(e-MID[0],s)<15.5&&(l||Math.abs(s)<14)?'Centre court':l===2&&e>38?'Bridge over Dreyer Street':l===2&&s<-50&&e<-1?'Food court':l===1&&e<-42?'Cavendish Street entrance':l===0&&s>35&&e>20.5?'The Place':l===1&&e>20&&s<-54?'Dreyer Street entrance':'Cavendish Square')+LEVEL[l]
// an outline with its islands cut out, as one line for the map
function cut(l){let p=PLAN[l].outer.map(q=>[q[0],q[1]]);for(let isl of PLAN[l].islands){let best=1e9,a,b;p.forEach((q,i)=>isl.forEach((r,j)=>{let d=hypot(q[0]-r[0],q[1]-r[1]);if(d<best){best=d;a=i;b=j}}));let r=[...isl.slice(b),...isl.slice(0,b)].map(q=>[q[0],q[1]]);p=[...p.slice(0,a+1),...r,r[0],p[a],...p.slice(a+1)]}return p.map(q=>at(...q))}
const named=(e,s,name,down)=>[...at(e,s),name,down||0]
const quarter=(x,z)=>{let [e,s]=F.to(x,z);return (e>-10?1:0)+(s>12?2:s>-40?0:4)}
// what is in sight: everything on the player's own floor, and the other floors from near an opening
const HOLES=[...Object.values(WELLS)]
let seen={x:NaN},sight=0
Object.assign(square,{name:'Cavendish Square',area:'Claremont',levels:Y,slab:SLAB,floors:['Lower ground','Ground floor','First floor','Parking and cinema'],doors:DOORS,escalators:ESCALATORS,
 bounds:[7135,7042,7325,7272],opens:9,shuts:19,signRows:56,boards:['Parking deck P1','Warwick Street','Cavendish Square'],
 food:/mozambik|mykonos|cock|cacchio|vida|seattle|motherland|burger|debonairs|fishaways|gourmet|milky|lane|coffee|donut|ucook|frozen|café|osumo|olive|kauai|starbucks|mugg|nando|krispy|mcdonald|steers|kfc|simply/i,
 fronts:{Fabiani:[0xb99a56,0x1c1e20],'H&M':[0xf6f6f4,0xc22a2a],Clicks:[0x1f6fae,0xffffff],Checkers:[0x1d8f93,0xffffff],'Pick n Pay':[0xf6f6f4,0x1f4e9c],'Pick n Pay Clothing':[0x1f4e9c,0xffffff],Woolworths:[0x1b1c1e,0xffffff],'Woolworths Café':[0x1b1c1e,0xffffff],Truworths:[0x1b1c1e,0xffffff],'McDonald’s':[0x2b2523,0xf2c13a],Nedbank:[0x0d5a3c,0xffffff],'Standard Bank':[0x1c55a8,0xffffff],ABSA:[0x9b1c2f,0xffffff],Capitec:[0xf6f6f4,0x1f5f8f],Vodacom:[0xd3202a,0xffffff],MTN:[0xf2c22e,0x1c1e20],'Cell C':[0x23262a,0xffffff],'Incredible Connection':[0xe4572a,0xffffff],'Mr Price':[0xc62a2f,0xffffff],'Mr Price Home':[0xc62a2f,0xffffff],'Mr Price Sport':[0xc62a2f,0xffffff],Totalsports:[0xb8242b,0xffffff],'Cape Union Mart':[0x23402f,0xffffff],'Exclusive Books':[0x33251d,0xffffff],Starbucks:[0x1f5a43,0xffffff],'Mugg & Bean':[0x4a2f1f,0xf0e2c4],'Nando’s':[0x1c1c1c,0xffffff],KFC:[0xb3202a,0xffffff],'Burger King':[0x5a2c17,0xffffff],Steers:[0x9c1c20,0xffffff],Spur:[0x6a2018,0xf2d9a6],'Toys R Us & Babies R Us':[0x1f63b5,0xffffff]},
 brick:()=>false,counter:o=>!!o.food,top:l=>l<3?Y[l+1]-SLAB:DECK,
 taken:(c,l)=>{let q=c.map(p=>F.to(...p));for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){let u=i/4,v=j/4,e=0,s=0;[(1-u)*(1-v),u*(1-v),u*v,(1-u)*v].forEach((k,n)=>{e+=q[n][0]*k;s+=q[n][1]*k});if(open_(l,e,s)||!inPoly(BUILDING,e,s))return true}return false},
 partOf:(l,x,z)=>'s'+l+quarter(x,z),
 shows(part,x,z,l){
  if(!(Math.abs(x-seen.x)+Math.abs(z-seen.z)<.5)){seen={x,z};let [e,s]=F.to(x,z);sight=Math.min(...HOLES.map(p=>inPoly(p,e,s)?0:toLine(p,e,s)))}
  let k=part[0],n=part[1];if(n==='c')return sight<60;return +n===l||(k==='g'?sight<16&&Math.abs(n-l)<2:sight<45)},
 mats:{marble:[marble],ground:[groundTiles],court:[courtFloor],granite:[granite],concrete:[concrete],flower:[flowerFloor],pale:[paleWood],pebble:[pebbles],deck:[deckView]},
 build,crowd,posts,cars:CARS,carsShow:()=>onfoot.hero.y>Y[3]-2,label:(x,z,l)=>areaOf(...F.to(x,z),l),
 areas:l=>[cut(l)],holes:l=>PLAN[l].wells.map(k=>WELLS[k].map(q=>at(...q))),stands:[],
 tags:l=>[[named(-1,-2,'Centre court',30),named(25.5,60,'The Place')],[named(0,-3,'Centre court',30),named(-62,-20,'To Cavendish Street')],[named(0,-3,'Centre court',30),named(-14,-65,'Food court'),named(45,-26,'Bridge')],[named(0,13,'Foyer'),named(8,-65,'Nu Metro'),named(-50,0,'Parking P1')]][l]})
open()
})()
