// The inside of Cavendish Square in Claremont, built with the kit in city/interior.js: lower ground, ground and first floor,
// and the parking deck over them with the cinema's lobby. The outside is in city/cavendish.js.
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
// or [door], or one of wall, pier, end, glass, slot.
const FOOD='Debonairs/7/7|Fishaways/7/7|KFC/9/8|Burger King/9/8|Simply Asia/7/7|Gourmet India/7/7|Steers/7/7'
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
const W_BLOCK=(s,e,n,d,w)=>[[-33.5,.6,s],[-15,.6,'pier'],[-13.5,-6.5,'pier'],[-9.7,-11.6,'pier'],[-5,-14.5,'pier'],[1,-15.5,e],[1,-54.5,n],[-27,-54.5,d],[-33.5,-48,w]]
const PLAN=[
{outer:[
 [-21,-50,'Pick n Pay/24/24|Capitec/7|Cellucity/6'],[10,-50,'Xtreme Nutrition|Le Creuset|Poetry'],[10,-72,'Wellness Warehouse/12/12|Wine Tonight|Deluxe'],[33,-72,'Dermalogica'],[33,-56,'PNA/14/10'],[18.5,-56,'pier'],
 [18.5,-50,'Standard Bank/10|@Home Living Space/16/14|Yuppiechef/9|The Cock & Bull/12/12|EyeQ Optometrists|Old School|Casa Boho|Swarovski'],[18.5,26,'Toy Kingdom/10/12'],[29,26,'Toys R Us & Babies R Us/24|Harrington’s Dry Cleaners|Partners Hair for Him & Her|Absolute Pets'],
 [29,81,door(3)],[22,81,'Pick n Pay Clothing/20/18|Limnos Bakers|Travel Experience'],[22,34,'Woolworths/30/24|Woolworths Café/11/12'],
 [-21,34,'Exclusive Books/12/14|Vida e Caffè|Kauai|Oriental Carpet Gallery/10|The Space/8|Freedom of Movement|Gadget Time|Seattle Coffee Co./8|Col’Cacchio/11/11']],
 islands:[[[-14,-14,'Motherland Coffee/9|Bras N Things|Mozambik/8'],[11.5,-14,'Lulu Belle|Smock & Stitch|Nu Pharmacy/9'],[11.5,-43,'Little House Boutique|Wonkiware|Fabulous Flowers'],[-14,-43,'Techno Stop|Traders Warehouse/9|PEP Home/9']],
  [[-14,26,'Telkom Home|The Repair Desk|Nespresso'],[11.5,26,'Sorbet/9'],[11.5,13,'Gorima’s|Chelino Baby'],[-14,13,'Marcel’s Frozen Yoghurt/9']]],wells:[]},
{outer:[
 [-30,-76,'Totalsports/12/14|Spitz/8|Archive/9|Queenspark/14/16|McDonald’s/12/12'],[38,-76,'pier'],[38,-68.2,door(1)],[38,-59.8,'pier'],[38,-54.5,'PRIMI Cavendish/11/11|Nando’s/9|Krispy Kreme/7'],
 [9.8,-54.5,'TIME|Kingsley Heath/7|Audiolens|Browns Jewellers|Steve Madden|Havaianas'],[9.8,-12.4,'pier'],[11.6,-10.8,'Cape Union Mart/12|Clicks/14/14'],[37.6,-10.8,door(0)],[37.6,-2.4,'Checkers/13/14|M.A.C'],
 [15.8,-2.4,'Office London'],[15,5.4,'Pandora'],[11.5,10.9,'HR Boutique'],[6.4,14.3,'L’Occitane'],[.3,15.5,'The Body Shop|Trigg Jewellers|Birkenstock|Frasers|Country Road/9/11'],[.3,47,'Woolworths/8/24'],[-7.7,47,'Trenery/8|G-Star Raw|Kamaldien Jewellers|Kay’s Antiques/8|Spilhaus'],
 [-7.7,13.2,'pier'],[-12.4,8.6,'Truworths/18/14|Inner Secrets/6|EDGE/6'],[-41.5,8.6,'H&M/24/20'],[-41.5,-15.5,'Mugg & Bean/14/12|Vodacom/10|Nedbank/9|Cardies/7'],[-84.6,-15.5,door(2)],[-84.6,-24.5,'Mullers Optometrists|Tourvest Forex|UCOOK|Faithful to Nature/8|Remax'],
 [-41.5,-24.5,'Old Mutual Finance/8|Sneaker Factory/9|Nicci Boutique/8'],[-41.5,-52,'Markham/12|Tashas/12/12']],
 islands:[W_BLOCK('Skins/8|Starbucks/10','Fabiani/7|American Swiss/6|Refinery/7|Old School/6','Old Khaki/11/9|Something Pretty/7|The Donut Center/6','pier','Flight Centre/8|Partners Hair for Men/7|Spec Savers/9|Bootlegger/9|Osumo/6')],
 wells:['court','north']},
{outer:[
 [-30,-76,FOOD,'food'],[12,-76,'Spur/14/14|The Sports Concept Store/10'],[38,-76,'pier'],[38,-70,'glass'],[52.2,-70,'end'],[52.2,-64,'glass'],[38,-64,'pier'],[38,-54.5,'Sportsmans Warehouse/17/14|Adidas/9'],
 [9.8,-54.5,'iStore/10|Levi’s/7|Lovisa/6'],[9.8,-30,'Computer Mania/10|Sunglass Hut/6|Quicksilver/8'],[38,-30,'glass'],[52.2,-30,'end'],[52.2,-23,'glass'],[38,-23,'Timberland/8|Samsung/9'],[9.8,-23,'MTN/8'],[9.8,-12.4,'pier'],
 [14.2,-7.3,'Cell C'],[16,0,'Nextech'],[14.7,6.2,'Lindt Swiss Chocolatier'],[11.5,10.9,'Kirsten Goss'],[6.4,14.3,'pier'],[1.5,15.5,'Cotton On/14/12|Typo/7|Factorie/8'],[1.5,47,'Mr Price/11/24'],[-9.5,47,'Mr Price Sport/11|Mr Price Home/12|Sportscene/9'],
 [-9.5,11.7,'pier'],[-12.4,8.6,'Incredible Connection/18/14|ABSA/10'],[-41.5,8.6,'H&M/24/20|Superdry/9|We Are EGG/9|YDE/9'],[-41.5,-52,'Planet Fitness/18/14|Burnt Studios/7']],
 islands:[W_BLOCK('Truworths/18/8','Truworths Man/8|Uzzi/6|EDGE for Men/7|Granadilla Swim/6|Yokico/7','Cinnabon/7|Milky Lane/7|The Store/9','pier','Sorbet/7|LTD Kids/8|Naartjie/7|Loads of Living/11|ARC/8')],
 wells:['court','north','gallery','south']},
{outer:[
 [-91.5,-86,'slot'],[-82.5,-94.5,'slot'],[-14,-94.5,'wall'],[-14,-76,'wall'],[-3,-76,'Nu Metro Cinemas/41/16'],[37,-76,'slot'],[36.4,-8,'slot'],[34.44,46.86,'wall'],[.1,56.13,door(5)],[-4.54,57.39,'wall'],
 [-16.58,60.64,door(4)],[-21.22,61.89,'wall'],[-61.86,72.86,'slot'],[-70.8,42.4,'slot'],[-77.3,20,'slot'],[-83.7,-21,'slot'],[-91.4,-66,'slot'],[-93.8,-84,'slot']],islands:[],wells:['court','north']}]
// The openings: the round court with straight sides where the escalators land, the one by the food court, and those along two corridors
const WELLS={
 court:[...Array(13)].map((_,i)=>-2.286+i*1.4312/12).concat([...Array(13)].map((_,i)=>.855+i*1.4312/12)).map(a=>[MID[0]+9*cos(a),9*sin(a)]),
 north:[[14,-69.6],[26,-69.6],[26,-61.4],[14,-61.4]],gallery:[[3.7,-52],[7.1,-52],[7.1,-33],[3.7,-33]],south:[[-5.7,19],[-2.1,19],[-2.1,41],[-5.7,41]]}
{let c=WELLS.court,w=Math.max(...c.slice(0,13).map(p=>p[0]))-MID[0];for(let p of c)if(Math.abs(Math.abs(p[0]-MID[0])-w)<1e-6)p[0]=MID[0]+Math.sign(p[0]-MID[0])*w}
const [WEST_LIP,EAST_LIP]=[Math.min(...WELLS.court.map(p=>p[0])),Math.max(...WELLS.court.map(p=>p[0]))]
const ESCALATORS=[ // in the round court one flight over the other side by side, by the food court folded back and forth
 [0,WEST_LIP,EAST_LIP,4.3],[1,WEST_LIP,EAST_LIP,0],[2,WEST_LIP,EAST_LIP,-4.3],[0,14,26,-67.6],[1,26,14,-63.4],[2,14,26,-67.6]].map(([from,foot,top,t])=>({f:F,from,foot,top,t,slung:true}))
// The middle of each corridor and half its width, for what stands and walks along it
const line=(a,b,w,level,o={})=>{let l=hypot(b[0]-a[0],b[1]-a[1]),[x,z]=at(...a),[u,v]=at(...b);return {f:frame(x,z,u-x,v-z),l,w,level,a,b,...o}}
const LANES=[
 line([-17.5,-46],[-17.5,31],3.5,0,{arch:1}),line([15,-46],[15,31],3.5,0,{arch:1}),line([-14,-46.5],[11.5,-46.5],3.5,0,{arch:1}),line([-14,30],[18,30],4,0,{arch:1}),line([25.5,28],[25.5,80],3.5,0,{arch:1}),line([14.2,-55],[14.2,-47],3.5,0),line([-13,-11.6],[11,-11.6],2.4,0),line([-13,11.2],[11,11.2],2.4,0),
 line([5.4,-54],[5.4,-14],4.4,1),line([-26,-58.4],[37,-58.4],3,1),line([-26,-73],[37,-73],3,1),line([-37.5,-50],[-37.5,3],4,1,{posts:1}),line([-83,-20],[-42,-20],4.5,1,{posts:1}),line([-40,4.6],[-14,4.6],4,1),line([15,-6.6],[37,-6.6],4.2,1),line([-3.7,15],[-3.7,46],4,1,{posts:1}),
 line([2.3,-54],[2.3,-14],1.3,2),line([8.4,-54],[8.4,-14],1.3,2),line([-26,-57.6],[37,-57.6],3,2),line([-26,-73.4],[37,-73.4],2.4,2),line([-37.5,-50],[-37.5,3],4,2,{posts:1}),line([-40,4.6],[-14,4.6],4,2),line([10,-26.5],[51,-26.5],3.5,2),line([-7.6,16],[-7.6,46],1.8,2),line([-.3,16],[-.3,46],1.8,2),line([38,-67],[51,-67],3,2)]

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
// 30 cm cream tiles laid on the slant: four to the diagonal, so 1.7 m to the picture. `extra` puts in the coloured ones.
const slant=extra=>()=>art(512,512,(g,w)=>{g.fillStyle='#b8a88e';g.fillRect(0,0,w,w);let r=w/8
 for(let i=0;i<=8;i++)for(let j=0;j<=8;j++)if((i+j)%2===0){let k=.96+.08*((i%8*5+j%8*3)%7)/7,q=r-1.6,x=i*r,y=j*r;poly(g,`rgb(${234*k},${222*k},${196*k})`,[x,y-q],[x+q,y],[x,y+q],[x-q,y])}extra(g,w,r)})
// ground floor: a diamond of tan and terracotta triangles at every corner of the pattern
const groundTiles=slant((g,w,r)=>{for(let x of [0,w])for(let y of [0,w]){let q=r*2-2;poly(g,'#c89b68',[x,y],[x,y-q],[x+q,y]);poly(g,'#b0603e',[x,y],[x+q,y],[x,y+q]);poly(g,'#c89b68',[x,y],[x,y+q],[x-q,y]);poly(g,'#b0603e',[x,y],[x-q,y],[x,y-q])}
 let x=w/2,y=w/2,q=r-2;poly(g,'#d6b48a',[x,y-q],[x+q,y],[x,y+q],[x-q,y])})
// lower ground floor: black strips on the slant, with small squares of terracotta and mint green where they cross
const lowerTiles=slant((g,w,r)=>{g.strokeStyle='#23211f';g.lineWidth=13;for(let o of [-w,0,w]){g.beginPath();g.moveTo(o,0);g.lineTo(o+w,w);g.moveTo(o+w,0);g.lineTo(o,w);g.stroke()}
 let sq=(x,y,q,c)=>poly(g,c,[x,y-q],[x+q,y],[x,y+q],[x-q,y]);for(let x of [0,w])for(let y of [0,w])sq(x,y,34,'#b0603e');sq(w/2,w/2,34,'#9fcdb4')})
// first floor: large pale grey polished slabs
const slabs=()=>art(512,512,(g,w)=>{g.fillStyle='#cfccc6';g.fillRect(0,0,w,w);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let k=202+rnd()*12;g.fillStyle=`rgb(${k+3},${k},${k-5})`;g.fillRect(i*128+1,j*128+1,126,126)}
 g.lineWidth=1.5;for(let i=0;i<24;i++){g.strokeStyle=`rgba(${120+rnd()*60},${125+rnd()*60},${130+rnd()*50},.16)`;g.beginPath();let x=rnd()*w,y=rnd()*w;g.moveTo(x,y);for(let k=0;k<4;k++)g.lineTo(x+=rnd()*90-30,y+=rnd()*70-25);g.stroke()}
 g.fillStyle='rgba(120,124,126,.55)';for(let i=0;i<4;i++){g.fillRect(i*128,0,1.5,w);g.fillRect(0,i*128,w,1.5)}})
const smallTiles=()=>art(256,256,(g,w)=>{g.fillStyle='#c9bda4';g.fillRect(0,0,w,w);for(let i=0;i<8;i++)for(let j=0;j<8;j++){let k=.95+rnd()*.08;g.fillStyle=`rgb(${238*k},${231*k},${213*k})`;g.fillRect(i*32+1,j*32+1,30,30)}})
const stone=()=>art(512,512,(g,w)=>{g.fillStyle='#b9b2a4';g.fillRect(0,0,w,w);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let k=.95+rnd()*.08;g.fillStyle=`rgb(${224*k},${218*k},${203*k})`;g.fillRect(i*128+1,j*128+1,126,126)}speckle(g,w,2600,['rgba(160,150,130,.25)','rgba(255,255,255,.3)'])})
const granite=()=>art(256,256,(g,w)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,w);speckle(g,w,5000,['rgba(0,0,0,.28)','rgba(255,255,255,.4)','rgba(90,60,50,.3)','rgba(0,0,0,.14)'],2)})
const concrete=()=>art(512,512,(g,w)=>{g.fillStyle='#a5a49f';g.fillRect(0,0,w,w);for(let i=0;i<90;i++){let x=rnd()*w,y=rnd()*w,r=15+rnd()*70;for(let u of [-w,0,w])for(let v of [-w,0,w]){let c=g.createRadialGradient(x+u,y+v,0,x+u,y+v,r),k=rnd()<.5?60:210;c.addColorStop(0,`rgba(${k},${k},${k},.07)`);c.addColorStop(1,`rgba(${k},${k},${k},0)`);g.fillStyle=c;g.fillRect(x+u-r,y+v-r,2*r,2*r)}}speckle(g,w,3000,['rgba(50,50,50,.14)','rgba(230,230,225,.14)'])})
// curved bands of terrazzo round the court: from radius a to b in metres, sweeping through an angle
const sweep=(g,m,c,from,to,a,b,wide)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<=30;i++){let k=i/30,t=from+(to-from)*k,r=a+(b-a)*k;g.lineTo(m*(16+r*cos(t)),m*(16+r*sin(t)))}for(let i=30;i>=0;i--){let k=i/30,t=from+(to-from)*k,r=a+(b-a)*k-wide*sin(PI*k)**.6;g.lineTo(m*(16+r*cos(t)),m*(16+r*sin(t)))}g.fill()}
// the floor of the round court, 32 m across. On the ground floor: red-brown granite, harlequin patches and swirls
const courtFloor=()=>art(1536,1536,(g,w)=>{let m=w/32;g.fillStyle='#7b4738';g.fillRect(0,0,w,w);speckle(g,w,26000,['rgba(40,18,14,.35)','rgba(190,130,105,.28)','rgba(20,12,10,.3)'],2.4)
 for(let q=0;q<4;q++){let t=q*PI/2+.35;sweep(g,m,'#8b9aa6',t,t+1.25,9.4,15.4,1.5);sweep(g,m,'#eae6dc',t+.16,t+1.36,9.5,14.6,.75);sweep(g,m,'#2a2726',t+.05,t+1.2,10.2,15.6,.28)}
 for(let q=0;q<4;q++){let t=q*PI/2+PI/4+.55;for(let i=0;i<9;i++)for(let j=0;j<5;j++){let r=c=>10+c*.95,a=c=>t+(c-4.5)*.062,P=(i,j)=>[m*(16+r(j)*cos(a(i))),m*(16+r(j)*sin(a(i)))];poly(g,(i+j)%2?'#1d1b1b':'#efebe1',P(i,j),P(i+1,j),P(i+1,j+1));poly(g,(i+j)%2?'#efebe1':'#1d1b1b',P(i,j),P(i+1,j+1),P(i,j+1))}}
 g.strokeStyle='#241f1e';g.lineWidth=m*.22;for(let r of [9.35,15.35]){g.beginPath();g.arc(w/2,w/2,r*m,0,7);g.stroke()}},false)
// and on the lower ground floor: a black and white flower in the middle, with swirls of white, grey and red round it
const flowerFloor=()=>art(1536,1536,(g,w)=>{let m=w/32,c=w/2;g.fillStyle='#e6dcc6';g.fillRect(0,0,w,w);speckle(g,w,22000,['rgba(150,130,100,.22)','rgba(255,255,255,.35)'],2.4)
 for(let q=0;q<6;q++){let t=q*PI/3;sweep(g,m,'#a34a36',t,t+1.5,5.4,14.6,1.5);sweep(g,m,'#f7f4ec',t+.15,t+1.6,5.5,14.2,1);sweep(g,m,'#8d9398',t+.32,t+1.72,5.6,13.6,.8)}
 let petal=(n,r,wide,fill,o=0)=>{for(let i=0;i<n;i++){let a=(i+o)*2*PI/n;g.fillStyle=fill;g.beginPath();g.moveTo(c,c);let P=(q,t)=>[c+q*m*cos(a+t),c+q*m*sin(a+t)];g.quadraticCurveTo(...P(r*.62,wide),...P(r,0));g.quadraticCurveTo(...P(r*.62,-wide),c,c);g.fill()}}
 g.fillStyle='#f4f0e6';g.beginPath();g.arc(c,c,5.1*m,0,7);g.fill();g.strokeStyle='#1d1b1b';g.lineWidth=m*.24;for(let r of [5.1,14.9]){g.beginPath();g.arc(c,c,r*m,0,7);g.stroke()}
 petal(12,4.8,.34,'#1d1b1b');petal(12,4.2,.2,'#f4f0e6');petal(12,3.2,.3,'#a34a36',.5);g.fillStyle='#1d1b1b';g.beginPath();g.arc(c,c,.8*m,0,7);g.fill();g.fillStyle='#e8c47a';g.beginPath();g.arc(c,c,.45*m,0,7);g.fill()},false)
// the wooden foot of a round column, once round: a plain base with teeth standing up from it into a band of another wood
const foot=(low,high,n)=>()=>art(1024,256,(g,w,h)=>{g.fillStyle=high;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){let x=i*w/n,b=w/n;poly(g,low,[x,h*.62],[x+b*.5,h*.16],[x+b,h*.62]);poly(g,'rgba(60,25,10,.2)',[x+b*.5,h*.16],[x+b*.56,h*.16],[x+b,h*.56],[x+b,h*.62])}
 g.fillStyle=low;g.fillRect(0,h*.62-1,w,h);for(let i=0;i<420;i++){g.strokeStyle=rnd()<.5?'rgba(40,15,5,.12)':'rgba(255,225,180,.1)';let x=rnd()*w;g.beginPath();g.moveTo(x,0);g.lineTo(x+rnd()*8-4,h);g.stroke()}
 g.fillStyle='rgba(40,20,10,.5)';for(let i=0;i<4;i++)g.fillRect(i*w/4,h*.62,2,h);g.fillStyle='#3a2a22';g.fillRect(0,h-14,w,14)})
// square columns upstairs: pale wood, cut across on the slant with a lit line in the cut
const paleWood=()=>art(256,512,(g,w,h)=>{g.fillStyle='#d8bf9a';g.fillRect(0,0,w,h);for(let i=0;i<150;i++){g.strokeStyle=rnd()<.5?'rgba(120,85,45,.16)':'rgba(255,240,210,.2)';let x=rnd()*w;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+9,h*.3,x-9,h*.6,x+4,h);g.stroke()}
 poly(g,'#8a6747',[0,h*.72],[w,h*.52],[w,h],[0,h]);for(let i=0;i<60;i++){g.strokeStyle='rgba(50,30,15,.18)';let x=rnd()*w;g.beginPath();g.moveTo(x,h*.74);g.lineTo(x,h);g.stroke()}g.strokeStyle='#fff3d2';g.lineWidth=9;g.beginPath();g.moveTo(0,h*.72);g.lineTo(w,h*.52);g.stroke();g.fillStyle='#4c3a2c';g.fillRect(0,h-26,w,26)})
// the ceiling upstairs: rounded cells of light like pebbles, set in broad cream ribs; seven metres to the picture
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
const FLOORS=[['lower',1.697],['ground',1.697],['slab',2.4],['concrete',6]]
function floors(l){
 let {outer,islands,wells}=PLAN[l],y=Y[l],holes=[...islands,...wells.map(k=>WELLS[k])],top=l<3?Y[l+1]-SLAB:DECK,k=(e,s)=>bright(l,e,s),over=above(l)
 sheet(FLOORS[l][0],outer,holes,y,0xffffff,k,per(FLOORS[l][1]))
 if(l){firm(outer,holes,y);firm(outer,holes,y-SLAB)}
 let up=(kind,p,c,uv,lift=.012,cut=[])=>sheet(kind,p,cut,y+lift,c,k,uv)
 // a dark granite edge along the shopfronts
 if(l&&l<3)for(let p of loops(l))strip(p,.02,.42,(a,b,c,d)=>quad('granite',[a,b,c,d].map(q=>L(...q,y+.006)),l===1?0x4a4442:0x6f7376,[a,b,c,d].map(q=>k(...q)),[a,b,c,d],false))
 if(l===0)up('flower',ringOf(12.9),0xffffff,round32)
 if(l===1){up('court',ringOf(15.2),0xffffff,round32,.012,[WELLS.court]);up('stone',[[-84.5,-24],[-42,-24],[-42,-16],[-84.5,-16]],0xffffff,per(2.4));up('stone',[[28.5,-75.4],[37.9,-75.4],[37.9,-55],[28.5,-55]],0xffffff,per(2.4))}
 if(l===2){up('small',[[-31,-73.5],[12.6,-73.5],[12.6,-59.6],[-24,-59.6]],0xffffff,per(2.4));for(let [a,b] of [[-70,-64],[-30,-23]])up('small',[[38,a+.05],[52.1,a+.05],[52.1,b-.05],[38,b-.05]],0xffffff,per(2.4))}
 if(l===3)for(let p of [FOYER,LOBBY])up('slab',p,0xffffff,per(2.4),.012,p===FOYER?[WELLS.court]:[WELLS.north])
 // the ceiling
 if(l<3)sheet('paint',outer,[...islands,...over],top,[0xf6e6c4,0xf5e2ba,0xf3e8dc][l],(e,s)=>.88+.10*(bright(l,e,s)-.8)/.18,null)
 else sheet('paint',outer,[ringOf(11)],top,0xd9d8d2,.72,null,9)
 if(l<3)firm(outer,[...islands,...over],top);else for(let h of [0,1])firm(outer,[ringOf(11)],top+h) // nobody climbs through it
 // a lower edge over the shopfronts, with light spilling out from behind it
 if(l<3)for(let p of loops(l)){let low=top-.55,lamp=l===2?0xffeedd:0xffd88c
  strip(p,0,.95,(a,b,c,d)=>{quad('paint',[a,b,c,d].map(q=>L(...q,low)),l===2?0xf4eae0:0xf8e7c6,[.86,.86,.97,.97],null,false);quad('paint',[L(...d,low),L(...c,low),L(...c,low+.16),L(...d,low+.16)],l===2?0xf8f0ea:0xffeccb,.98,null,false)})
  strip(p,.8,.95,(a,b,c,d)=>quad('glow',[a,b,c,d].map(q=>L(...q,low+.17)),lamp,1.35,null,false))}}
// ---------------------------------------------------------------- walls
const BAND=[0xf0e2c4,0xf0e0bd,0xf1e8df,0xd6d5cf]
function wall(l,p,q,spec,food){
 let [x,z]=at(...p),[u,v]=at(...q),f=frame(x,z,u-x,v-z),len=hypot(u-x,v-z),y=Y[l],top=l<3?Y[l+1]-SLAB:DECK,P=(s,t,h)=>{let [a,b]=f.at(s,t);return [a,h,b]}
 let face=(a,b,y0,y1,c,k=.88,kind='paint',t=0,hard=true)=>quad(kind,[P(a,t,y0),P(b,t,y0),P(b,t,y1),P(a,t,y1)],c,k,kind==='paint'?null:[[a/2,y0/2],[b/2,y0/2],[b/2,y1/2],[a/2,y1/2]],hard)
 if(Array.isArray(spec)||!spec.includes('/')||l===3){let up=l<3?Y[l+1]-.02:y+9;solid([P(0,0,top-.6),P(len,0,top-.6),P(len,0,up),P(0,0,up)]);if(spec==='slot')solid([P(0,0,y),P(len,0,y),P(len,0,top),P(0,0,top)])} // nobody gets over the top
 if(Array.isArray(spec)){let d=spec[0],[a,b]=[(p[0]+q[0])/2,(p[1]+q[1])/2],g=frame(...at(a,b),d.nx,d.nz),half=Math.min(d.w,len)/2-.1,h=l===3?2.3:2.9;doorway(g,0,half,-1,h,d.up?'deck':'day',y)
  if(len/2>half)for(let [m,n] of [[0,len/2-half],[len/2+half,len]])face(m,n,y,y+h,l===3?0x4f6b57:0x6e2f2a,.8,l===3?'paint':'granite')
  face(0,len,y+h,top,BAND[l],.86);let [ie,is]=[a-d.ne*4.4,b-d.ns*4.4];d.at=at(a,b);d.in=at(ie,is);return}
 if(spec==='wall'||spec==='pier'){face(0,len,y,top,BAND[l],[.8,.8,.92,.92]);if(l===3)face(0,len,y,y+.9,0x4f6b57,.86,'paint',.02,false);if(l&&l<3)face(0,len,y,y+(spec==='pier'?1.1:.3),l===1?0x7a3b34:0x8a6747,.85,'granite',.02,false);return}
 if(spec==='end'){ // where a bridge meets the building across the street
  face(0,len,y,top,0xf4f4f2,.9);for(let i=0;i<4;i++)quad('glow',[P(.5+i*(len-1)/4+.06,.03,y+.1),P(.5+(i+1)*(len-1)/4-.06,.03,y+.1),P(.5+(i+1)*(len-1)/4-.06,.03,y+2.7),P(.5+i*(len-1)/4+.06,.03,y+2.7)],0xb9c6c8,.55,null,false);face(.4,len-.4,y+2.75,y+3.4,0x24272a,1,'paint',.04,false)
  let m=len/2;lettering('Cavendish Connect',f,m,.09,y+3.07,.5,-1,len-1);return}
 if(spec==='glass'){ // the side of a bridge: glass in black steel
  quad('day',[P(0,0,y),P(len,0,y),P(len,0,top),P(0,0,top)],0xffffff,1,[[0,.1],[len/14,.1],[len/14,.45],[0,.45]]);let n=Math.round(len/1.7);for(let i=0;i<=n;i++)bar(P(len*i/n,.05,y),P(len*i/n,.05,top),.09,0x202326);for(let h of [.07,1.1,2.9])bar(P(0,.06,y+h),P(len,.06,y+h),h===1.1?.06:.1,0x202326);bar(P(0,.2,y+1),P(len,.2,y+1),.06,0xc8cccd);return}
 if(spec==='slot'){ // the open side of the parking deck, with a low wall and a rail of white pipe
  face(0,len,y,y+1.05,0xd2cbbd,.8);face(0,len,top-.55,top,0xcfc9bc,.75);quad('day',[P(0,-.3,y+1.05),P(len,-.3,y+1.05),P(len,-.3,top-.5),P(0,-.3,top-.5)],0xffffff,1,[[0,0],[len/16,0],[len/16,.15],[0,.15]]);bar(P(0,-.05,y+1.35),P(len,-.05,y+1.35),.08,0xeef0ef);return}
 let list=spec.split('|').map(n=>{let [name,w,d]=n.split('/');return {name,w:+w||6.5,d:+d||8.5}}),k=len/list.reduce((t,o)=>t+o.w,0),s=0
 for(let o of list){shop({f,t0:0,t1:0,food,dark:l===1?4:2},-1,l,s,s+o.w*k,o.name,o.d);s+=o.w*k}
 if(l===1)for(let n=Math.round(len/3.4),i=0;i<n;i++){let c=(i+.5)*len/n,h=y+3.86,g=(a,b,y0,y1,m,k)=>quad('glow',[P(c-a,.035,y0),P(c+a,.035,y0),P(c+b,.035,y1),P(c-b,.035,y1)],m,k,null,false)
  box('paint',f,c-.16,c+.16,.03,.2,h-.09,h+.09,0xb9a98c,{hard:false});g(.14,.42,h+.09,h+.34,0xffe6ae,1.15);g(.4,.14,h-.36,h-.09,0xffdf9e,1.05)}}

// ---------------------------------------------------------------- the edge of an opening
function rim(l,k){
 let p=WELLS[k],y=Y[l],wood=l===1
 for(let i=0;i<p.length;i++){
  let a=p[i],b=p[(i+1)%p.length],len=hypot(b[0]-a[0],b[1]-a[1]);if(len<.01)continue
  let [x,z]=at(...a),[u,v]=at(...b),f=frame(x,z,u-x,v-z),P=(s,h,t=0)=>{let [a,b]=f.at(s,t);return [a,h,b]}
  let face=(y0,y1,c,t,m)=>quad('paint',[P(0,y0,t),P(len,y0,t),P(len,y1,t),P(0,y1,t)],c,m,null,true)
  face(y-1,y-.02,0xfaf7f0,0,[.84,.84,.97,.97]);bar(P(0,y-1,0),P(len,y-1,0),.09,wood?0x8d5a38:0xb9bdc0);bar(P(0,y-.04,0),P(len,y-.04,0),.12,wood?0x8d5a38:0xc4c8ca)
  if(wood)quad('glow',[P(0,y-.9,.03),P(len,y-.9,.03),P(len,y-.86,.03),P(0,y-.86,.03)],0xffd98f,1.1,null,false)
  // the heads and feet of the escalators stay open
  let gaps=ESCALATORS.flatMap(e=>[[e.from+1,e.top],[e.from,e.foot]].filter(([n,q])=>n===l&&Math.abs(q-a[0])<.3&&Math.abs(q-b[0])<.3&&(e.t-a[1])*(e.t-b[1])<0).map(()=>{let t=Math.abs(e.t-a[1]);return [t-1.2,t+1.2]})).sort((m,n)=>m[0]-n[0]),s=0
  for(let [m,n] of [...gaps,[len,len]]){if(m-s>.12)rail(P,s,m,y,wood);s=n}}}
// glass with a rail along the top: copper-coloured with a wooden grip on the ground floor, steel upstairs
function rail(P,a,b,y,wood){
 quad('glass',[P(a,y+.1),P(b,y+.1),P(b,y+.98),P(a,y+.98)],0xcfe4e4,1,null,false);solid([P(a,y),P(b,y),P(b,y+1.1),P(a,y+1.1)])
 let n=Math.max(1,Math.round((b-a)/1.5));for(let i=0;i<=n;i++)bar(P(a+(b-a)*i/n,y),P(a+(b-a)*i/n,y+1.05),.05,wood?0xb87a4a:0xc9cdcf)
 bar(P(a,y+1.08),P(b,y+1.08),.085,wood?0x9c5f35:0xd5d8da,1.05);bar(P(a,y+.16),P(b,y+.16),.04,wood?0xb87a4a:0xc9cdcf)}

// ---------------------------------------------------------------- columns
// round ones: a wooden foot with spikes, a steel collar held off the shaft by thin rods, and a white shaft
function column(e,s,y,top,r,kind){
 let n=16,c=(i,R)=>[e+R*cos(i/n*2*PI),s+R*sin(i/n*2*PI)],H=1.6
 let ring=(R,Q,y0,y1,kind,colour,hard=false,k=1)=>{for(let i=0;i<n;i++){let m=(.8+.2*cos((i+.5)/n*2*PI-1))*k;quad(kind,[L(...c(i,R),y0),L(...c(i+1,R),y0),L(...c(i+1,Q),y1),L(...c(i,Q),y1)],colour,m,[[i/n,0],[(i+1)/n,0],[(i+1)/n,1],[i/n,1]],hard)}}
 ring(r+.1,r+.1,y,y+H,kind,0xffffff,true);ring(r+.1,r,y+H,y+H+.06,'paint',0x4a3226);ring(r,r,y+H+.06,top-.3,'paint',0xfaf7f0,true);ring(r,r+.42,top-.3,top,'paint',0xfaf7f0,false,.95)
 ring(r+.03,r+.03,y+2.72,y+2.77,'paint',0xb9a07a);let h=top-.95;ring(r+.34,r+.34,h,h+.07,'paint',0xc9ccca);ring(r+.34,r+.26,h+.07,h+.07,'paint',0xdfe1df);for(let i=0;i<n;i+=2)bar(L(...c(i,r+.02),h-.5),L(...c(i,r+.32),h),.03,0xb9bcba)
 for(let i=1;i<n;i+=4)quad('glow',[L(...c(i,r+.045),y+2.7),L(...c(i+1,r+.045),y+2.7),L(...c(i+1,r+.045),y+2.95),L(...c(i,r+.045),y+2.95)],0xffe0a2,1.3,null,false)}
// square ones upstairs, clad in pale wood
function post(e,s,y,top,w=.42){
 for(let i=0;i<4;i++){let a=[[-w,-w],[w,-w],[w,w],[-w,w]][i],b=[[-w,-w],[w,-w],[w,w],[-w,w]][(i+1)%4];quad('pale',[L(e+a[0],s+a[1],y),L(e+b[0],s+b[1],y),L(e+b[0],s+b[1],top),L(e+a[0],s+a[1],top)],0xffffff,[.86,.95,.98,.8][i],[[0,0],[1,0],[1,1],[0,1]])}}
// on the parking deck: concrete with a yellow and black foot
function pillar(e,s){let f=F,y=Y[3];box('concrete',f,e-.3,e+.3,s-.3,s+.3,y,DECK,0xe6e3da,{k:.86,top:false});for(let i=0;i<3;i++)box('paint',f,e-.32,e+.32,s-.32,s+.32,y+.15+i*.4,y+.35+i*.4,i%2?0x23262a:0xe9b52e,{hard:false,top:false,under:false})}

// ---------------------------------------------------------------- the parking deck
const FOYER=ringOf(15.6,24),LOBBY=[[-3,-76],[37,-76],[37,-55],[-3,-55]],WALK=[[1,-55],[9.8,-55],[9.8,-12],[1,-12]]
const indoors=(e,s,pad=0)=>hypot(e-MID[0],s)<15.6+pad||[LOBBY,WALK].some(p=>e>p[0][0]-pad&&e<p[2][0]+pad&&s>p[0][1]-pad&&s<p[2][1]+pad)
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
 let back=along([34.44,46.86],[-61.86,72.86]),gap_=along([-1.4,15.5],[2.2,15.5]);board(back,33.4,3.4,1.5,'Parking deck P1',1);board(back,59.8,3.4,1.5,'Warwick Street',1);board(gap_,1.8,3.6,2.66,'Parking deck P1',-1);board(gap_,1.8,3.6,2.66,'Cavendish Square',1)
 // the way in and out for people: glass walls round the foyer over the round court, the cinema's lobby and the walk between them
 let pane=(a,b,open,from,to)=>{let [x,z]=at(...a),[u,v]=at(...b),f=frame(x,z,u-x,v-z),len=hypot(u-x,v-z),P=(s,h)=>{let [a,b]=f.at(s,0);return [a,h,b]},n=Math.max(1,Math.round(len/1.6))
  if(!open){quad('glass',[P(0,y+.1),P(len,y+.1),P(len,DECK),P(0,DECK)],0xcfe0e2,1.1,null,true);bar(P(0,y+.08),P(len,y+.08),.12,0x9da3a6);bar(P(0,y+1.05),P(len,y+1.05),.05,0xb8bcbe)}
  bar(P(0,y+2.6),P(len,y+2.6),.1,0x9da3a6);for(let i=0;i<=n;i++)if(!open||i===0&&!from||i===n&&!to)bar(P(len*i/n,y),P(len*i/n,DECK),.09,0x9da3a6)}
 let R=FOYER,gap=i=>{let e=(R[i][0]+R[(i+1)%24][0])/2,s=(R[i][1]+R[(i+1)%24][1])/2;return e>.6&&e<10.2&&s<0?2:Math.abs(s)<4.2&&e<0||Math.abs(e-MID[0])<2.3&&s>0?1:0}
 for(let i=0;i<24;i++)if(gap(i)<2)pane(R[i],R[(i+1)%24],gap(i),gap((i+23)%24)===1,gap((i+1)%24)===1)
 for(let e of [1,9.8])for(let s=-55;s<-14.6;s+=8){let s1=Math.min(s+8,e===1?-15.4:-12.6);if(s1-s>.5)pane([e,s],[e,s1])}
 for(let [a,b,o] of [[-3,1],[9.8,14],[14,18,1],[18,24],[24,30.5],[30.5,37]])pane([a,-55],[b,-55],o);pane([-3,-76],[-3,-69]);pane([-3,-69],[-3,-65],1);pane([-3,-65],[-3,-55]);pane([37,-76],[37,-55])
 for(let [a,b] of [[-3,-55],[37,-55],[-3,-76]])pillar(a,b)}

// ---------------------------------------------------------------- the round court
function court(){
 // the drum over the parking deck, with a band of windows, and the glass dome on it
 let n=32,R=11,p=(i,r,y)=>L(MID[0]+r*cos(i/n*2*PI),MID[1]+r*sin(i/n*2*PI),y),y1=22.4,dome=(j,i)=>{let a=j/6*PI/2;return p(i,R*cos(a),y1+4.6*sin(a))}
 for(let i=0;i<n;i++){let face=(a,b,c,k,kind='paint',r=R)=>quad(kind,[p(i,r,a),p(i+1,r,a),p(i+1,r,b),p(i,r,b)],c,k,[[i/12,a/14],[(i+1)/12,a/14],[(i+1)/12,b/14],[i/12,b/14]],false)
  face(DECK-.02,20,0xfaf7f0,[.86,.86,.95,.95]);face(20,21.6,0xffffff,1,'day');face(21.6,y1,0xfaf7f0,.97);bar(p(i,R-.05,20),p(i,R-.05,21.6),.12,0xffffff);bar(p(i,R-.02,20),p(i+1,R-.02,20),.14,0xffffff);bar(p(i,R-.02,21.6),p(i+1,R-.02,21.6),.14,0xffffff)
  quad('glow',[p(i,R-.35,DECK+.05),p(i+1,R-.35,DECK+.05),p(i+1,R-.2,DECK+.05),p(i,R-.2,DECK+.05)],0xffe3ae,1.2,null,false);bar(p(i,R-.3,DECK),p(i+1,R-.3,DECK),.2,0xfaf7f0)
  for(let j=0;j<6;j++){quad('day',[dome(j,i),dome(j,i+1),dome(j+1,i+1),dome(j+1,i)],0xffffff,1,[[i/16,j/14],[(i+1)/16,j/14],[(i+1)/16,(j+1)/14],[i/16,(j+1)/14]],false);if(i%2===0)bar(dome(j,i),dome(j+1,i),.16,0x8b989e);if(j&&j<6)bar(dome(j,i),dome(j,i+1),.09,0x9aa6ab)}}
 // two glass lifts on the west side
 for(let m of [-1,1]){let s=m*1.45,e0=-11.6,e1=-9.2;for(let e of [e0,e1])for(let t of [s-1.25,s+1.25])bar(L(e,t,0),L(e,t,DECK),.14,0x8f979b)
  for(let l=0;l<4;l++){let y=Y[l],top=l<3?Y[l+1]-SLAB:DECK
   for(let [a,b] of [[[e0,s-1.25],[e1,s-1.25]],[[e0,s+1.25],[e1,s+1.25]],[[e1,s-1.25],[e1,s+1.25]]])quad('glass',[L(...a,y),L(...b,y),L(...b,top),L(...a,top)],0xbcd4d8,1,null,true)
   quad('paint',[L(e0,s-1.2,y),L(e0,s+1.2,y),L(e0,s+1.2,top),L(e0,s-1.2,top)],0xc4c9cb,.86);quad('paint',[L(e0-.02,s-.75,y+.02),L(e0-.02,s+.75,y+.02),L(e0-.02,s+.75,y+2.2),L(e0-.02,s-.75,y+2.2)],0x9aa1a5,.95,null,false);bar(L(e0-.04,s,y),L(e0-.04,s,y+2.2),.03,0x3b4043)}
  let y=[.05,Y[1]+.05][(m+1)/2];box('paint',F,e0+.15,e1-.15,s-1.05,s+1.05,y,y+.1,0x6f777b,{hard:false});box('paint',F,e0+.15,e1-.15,s-1.05,s+1.05,y+2.35,y+2.5,0xd7dbdc,{hard:false});quad('glow',[L(e0+.4,s-.7,y+2.33),L(e1-.4,s-.7,y+2.33),L(e1-.4,s+.7,y+2.33),L(e0+.4,s+.7,y+2.33)],0xfff6e2,1.2,null,false)}
 // round columns stand round it on every floor below the parking
 for(let a of [.42,1.12,2.02,3.72,-.42,-1.05,2.56,-1.75]){let e=MID[0]+13.1*cos(a),s=13.1*sin(a);inPart('f0',()=>column(e*.98,s*.86,0,Y[1]-SLAB,.62,'honey'));inPart('f1',()=>column(e,s,Y[1],Y[2]-SLAB,.6,'honey'));inPart('f2',()=>post(e,s,Y[2],Y[3]-SLAB,.5))}}

// ---------------------------------------------------------------- lamps and what stands about
// a cluster of frosted glass jars on a wooden post
function lamp(e,s,y){let [x,z]=at(e,s),jar=(u,v,b,r,h)=>{let [X,Z]=at(u,v);drum('glow',X,Z,b,b+h,r,0xf4ead2,1.02,12,r);drum('paint',X,Z,b-.04,b,r+.02,0xaeb4b6,1,12)}
 drum('paint',x,z,y,y+.35,.2,0x9aa1a4,1,10,.16,true);drum('paint',x,z,y+.35,y+1.7,.13,0xa9692f,1,10);drum('paint',x,z,y+1.7,y+1.9,.15,0x9aa1a4,1,10);drum('paint',x,z,y+1.9,y+3,.13,0xa9692f,1,10)
 for(let i=0;i<5;i++){let a=i*2*PI/5,u=e+.46*cos(a),v=s+.46*sin(a);bar(L(e,s,y+2.45),L(u,v,y+2.82),.035,0x8d9497);jar(u,v,y+2.86,.17,.42)}jar(e,s,y+3.02,.22,.55)}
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
function foodTable(e,s,r,c){let y=Y[2],[x,z]=at(e,s),f=frame(x,z,sin(r),cos(r));drum('paint',x,z,y+.7,y+.74,.45,0xf6f5f1,1,14,.45,true);drum('paint',x,z,y,y+.7,.04,0x9aa0a3,1,6);drum('paint',x,z,y,y+.03,.25,0x9aa0a3,1,10,.22)
 for(let i=0;i<4;i++){let a=i*PI/2+r,g=frame(x+.82*cos(a),z+.82*sin(a),cos(a),sin(a));box('paint',g,-.2,.2,-.21,.21,y+.42,y+.46,c,{hard:i%2===0});box('paint',g,.18,.22,-.2,.2,y+.46,y+.86,c,{hard:false});for(let u of [-.16,.16])for(let v of [-.16,.16])bar([...g.at(u,v)].toSpliced(1,0,y),[...g.at(u,v)].toSpliced(1,0,y+.42),.025,0xb6bbbd);if(i%2===0)SEATS.push([...g.at(0,0),y,Math.atan2(-cos(a),-sin(a))])}}
function canopy(e,s,r=2.3){let y=Y[2],n=12,p=(i,q,h)=>L(e+q*cos(i/n*2*PI),s+q*sin(i/n*2*PI),y+h),[x,z]=at(e,s);drum('paint',x,z,y,y+3.1,.07,0xdfe2e3,1,8,.05,true)
 for(let i=0;i<n;i++){quad('glass',[p(i,.2,2.75),p(i+1,.2,2.75),p(i+1,r,3.25),p(i,r,3.25)],[0xbfe0c4,0xe9f2e2][i%2],1.5,null,false);bar(p(i,.1,2.7),p(i,r,3.24),.035,0xe8ebec);bar(p(i,r,3.25),p(i+1,r,3.25),.04,0xe8ebec)}}

function furnish(){
 inPart('f0',()=>{
  for(let o of LANES)if(o.level===0&&o.arch)vaults(o)
  for(let o of LANES)if(o.level===0&&o.arch)for(let d=5.6;d<o.l-2;d+=10.4)for(let m of [-1,1]){let [x,z]=o.f.at(d,m*(o.w-.55)),[e,s]=F.to(x,z),[u,v]=F.to(...o.f.at(d,m*(o.w+.6)));if(open_(0,e,s)&&!open_(0,u,v))column(e,s,0,Y[1]-SLAB,.24,'zig')}
  for(let [e,s] of [[-13,-9.5],[-13,10.5],[13,-9],[13,10],[22,-58],[31.4,-70.4]])bamboo(e,s,0)
  for(let [o,d,t] of [[LANES[0],14,0],[LANES[0],62,0],[LANES[1],18,0],[LANES[4],16,0],[LANES[4],34,0],[LANES[2],12,0]])bench(o.f,d,t,0)
  stall(LANES[0],30,'Biltong Bar',1,0);stall(LANES[1],62,'Phone Repairs',1,0)})
 inPart('f1',()=>{
  for(let i of [11,12,13,14,15])vaults(LANES[i])
  for(let s of [-51,-45,-39,-33.6])for(let e of [3.2,7.6])column(e,s,Y[1],Y[2]-SLAB,.26,'zig')
  for(let e of [-20,-10,0,10.6,29.4])for(let s of [-60.3,-70.4])column(e,s,Y[1],Y[2]-SLAB,.36,'zig')
  for(let o of LANES)if(o.level===1&&o.posts)for(let d=4;d<o.l-2;d+=8.6)for(let m of [-1,1]){let [x,z]=o.f.at(d,m*(o.w-.62)),[e,s]=F.to(x,z),[u,v]=F.to(...o.f.at(d,m*(o.w+.6)));if(open_(1,e,s)&&!open_(1,u,v))column(e,s,Y[1],Y[2]-SLAB,.24,'zig')}
  for(let [e,s] of [[-12.5,-3.6],[-12.5,3.6],[8.6,-11],[8.6,11.3],[34.5,-57.5],[34.5,-73],[-80,-17.4],[-80,-22.6],[-26,-65]])bamboo(e,s,Y[1])
  for(let [e,s] of [[13.4,-3.4],[13.4,3.4],[-11.4,8.2],[-3.6,14.2],[4.4,-13.2],[-60,-23],[-60,-17],[-37.5,-30]])lamp(e,s,Y[1])
  let hall=line([-26,-65.4],[37,-65.4],10,1);stall(hall,12,'J&M Biltong',1.3,Y[1]);stall(hall,24,'Vuse',1.1,Y[1]);stall(LANES[11],14,'Fresh Flowers',1.1,Y[1])
  for(let [o,d,t] of [[hall,6,0],[hall,32,0],[hall,33.5,-1.6],[LANES[11],30,0],[LANES[12],20,0],[LANES[15],10,.4],[LANES[15],22,.4]])bench(o.f,d,t,Y[1])})
 inPart('f2',()=>{
  for(let e of [-20,-10,0,10.6,29.4])for(let s of [-60.3,-70.4])post(e,s,Y[2],Y[3]-SLAB)
  for(let o of LANES)if(o.level===2&&o.posts)for(let d=6;d<o.l-2;d+=9)for(let m of [-1,1]){let [x,z]=o.f.at(d,m*(o.w-.6)),[e,s]=F.to(x,z),[u,v]=F.to(...o.f.at(d,m*(o.w+.6)));if(open_(2,e,s)&&!open_(2,u,v))post(e,s,Y[2],Y[3]-SLAB,.32)}
  for(let e=-24;e<11;e+=2.9)for(let s of [-68.6,-65.6,-62.7])if(hash(e,s)<.9)foodTable(e,s,hash(s,e)*3,hash(e*2,s)<.55?0x7fae52:0xd8c7a4)
  for(let [e,s] of [[-22,-65.4],[-13,-65.4],[-4,-65.4],[5,-65.4]])canopy(e+1.45,s)
  for(let [e,s] of [[-12.5,-3.6],[-12.5,3.6],[12.4,4.6],[12.8,-60],[35.6,-57.5],[35.6,-73.4],[11.8,-28.4],[-27.5,-65]])bamboo(e,s,Y[2])
  // panels of lit pebbles under the ceiling, and slots of light
  let up=Y[3]-SLAB-.03,panel=(a,b,c,d)=>{quad('pebble',[L(a,c,up-.12),L(b,c,up-.12),L(b,d,up-.12),L(a,d,up-.12)],0xffffff,1,[[a/7,c/7],[b/7,c/7],[b/7,d/7],[a/7,d/7]],false);for(let [p,q] of [[[a,c],[b,c]],[[b,c],[b,d]],[[b,d],[a,d]],[[a,d],[a,c]]])bar(L(...p,up-.1),L(...q,up-.1),.12,0xf2eee6)}
  panel(-24,-14,-71.5,-59.5);panel(-11,-1,-71.5,-59.5);panel(2,12,-71.5,-59.5);panel(-39.6,-35.4,-46,-30);panel(-39.6,-35.4,-24,-8);panel(-32,-18,3,6.4);panel(14,24,-28.4,-24.6);panel(27,37,-28.4,-24.6);panel(2.2,8.6,-32,-20)
  for(let o of LANES)if(o.level===2)for(let d=1.5;d<o.l;d+=4){let p=[[d,-.05],[d+2.4,-.05],[d+2.4,.05],[d,.05]].map(q=>{let [x,z]=o.f.at(...q);return [x,up,z]});let [e,s]=F.to(p[0][0],p[0][2]),[u,v]=F.to(p[1][0],p[1][2]);if(open_(2,e,s)&&open_(2,u,v))quad('glow',p,0xffffff,1.6,null,false)}})
 // downlights on the two lower floors
 for(let l of [0,1])inPart('f'+l,()=>{for(let o of LANES)if(o.level===l&&!o.arch&&![11,12,13,14,15].includes(LANES.indexOf(o)))for(let d=1.4;d<o.l;d+=2.6)for(let t of [-o.w*.45,o.w*.45]){let [x,z]=o.f.at(d,t),[e,s]=F.to(x,z),y=Y[l+1]-SLAB-.012;if(!open_(l,e,s)||above(l).some(p=>inPoly(p,e,s)||toLine(p,e,s)<.4))continue;quad('glow',[L(e-.11,s-.11,y),L(e+.11,s-.11,y),L(e+.11,s+.11,y),L(e-.11,s+.11,y)],0xffedc8,1.6,null,false)}})
 inPart('f3',()=>{
  // the lobby of the cinema: a counter, posters in lit frames and a rope to queue along
  let y=Y[3];for(let i=0;i<6;i++){let e=-2+i*2.4;box('glow',F,e+.1,e+1.7,-56,-55.85,y+.9,y+3,[0x8a2f2b,0x28506e,0xb98a36,0x3a5a42,0x5b3a68,0x2a2d33][i],{hard:false,glow:true});box('paint',F,e,e+1.8,-55.86,-55.75,y+.8,y+3.1,0x1d1f22,{hard:false})}
  box('paint',F,1,11,-70.4,-69.6,y,y+1.05,0x6e1f1d);box('paint',F,.9,11.1,-70.5,-69.5,y+1.05,y+1.1,0xe6e2d8);for(let i=0;i<4;i++)box('glow',F,1.5+i*2.4,3.4+i*2.4,-70.1,-70,y+2.1,y+2.9,[0xf0c04a,0x24466a,0xf0e6cf,0x8a2f2b][i],{hard:false,glow:true})
  for(let i=0;i<4;i++)lettering(['Tickets','Popcorn','Drinks','Tickets'][i],F,2.45+i*2.4,-69.96,y+2.5,.34,-1,1.7)
  for(let i=0;i<5;i++){let e=1.6+i*2.2;bar(L(e,-67,y),L(e,-67,y+.95),.06,0xc8a24a);if(i<4)bar(L(e,-67,y+.85),L(e+2.2,-67,y+.85),.045,0x8a1f24)}
  stall({f:frame(...at(3,12.6),cos(TURN),-sin(TURN))},0,'Telkom',.9,y);stall({f:frame(...at(12.6,3),sin(TURN),cos(TURN))},0,'Fresh Cuts',.9,y)
  for(let [e,s] of [[33.5,-58.5],[33.5,-73],[-1,-58],[-11.8,6]])bamboo(e,s,y)})}
// a shallow vault over a stretch of corridor, with a rib across the middle of it; on the lower ground floor the ribs are set with bulbs
function arch(o,d,half,bulbs){
 let n=10,top=Y[o.level+1]-SLAB,w=o.w-.95,sag=t=>top-.62*Math.abs(t)**2.2,P=(i,q,s)=>{let u=i/n*2-1,[x,z]=o.f.at(d+s,u*w);return [x,Math.min(top,sag(u)-q),z]},warm=bulbs?0xf8e6c0:0xf8e4bb
 for(let i=0;i<n;i++){let k=q=>.86+.13*(1-Math.abs(q/n*2-1)),c=[k(i),k(i+1),k(i+1),k(i)]
  quad('paint',[P(i,0,-half),P(i+1,0,-half),P(i+1,0,half),P(i,0,half)],warm,c,null,false)
  for(let m of [-1,1])quad('paint',[P(i,0,m*half),P(i+1,0,m*half),P(i+1,-.7,m*half),P(i,-.7,m*half)],warm,.88,null,false)
  for(let m of [-.3,.3])quad('paint',[P(i,.13,m),P(i+1,.13,m),P(i+1,0,m),P(i,0,m)],0xf0dcb4,.8,null,false);quad('paint',[P(i,.13,-.3),P(i+1,.13,-.3),P(i+1,.13,.3),P(i,.13,.3)],bulbs?0xeed39c:0xfbeccb,1,null,false)
  if(bulbs||i%3===1)for(let j of bulbs?[.25,.75]:[.5]){let c=P(i+j,.145,0),r=bulbs?.055:.1;quad('glow',[[c[0]-r,c[1],c[2]-r],[c[0]+r,c[1],c[2]-r],[c[0]+r,c[1],c[2]+r],[c[0]-r,c[1],c[2]+r]],0xffeab8,1.8,null,false)}}}
function vaults(o){let step=o.level?5.8:5.2,n=Math.floor(o.l/step),clear=(d,t)=>{let [e,s]=F.to(...o.f.at(d,t));return open_(o.level,e,s)&&above(o.level).every(p=>!inPoly(p,e,s)&&toLine(p,e,s)>.8)}
 for(let i=0;i<n;i++){let half=o.l/n/2,d=(i*2+1)*half;if([-half,0,half].every(q=>[-1,0,1].every(t=>clear(d+q*.98,t*(o.w-.7)))&&(o.level||[-1,1].every(t=>{let [e,s]=F.to(...o.f.at(d+q,t*(o.w+.5)));return !open_(o.level,e,s)}))))arch(o,d,half,!o.level)}}

// ---------------------------------------------------------------- putting it up
function build(){
 for(let l of [0,1,2,3]){inPart('f'+l,()=>{floors(l);for(let k of PLAN[l].wells)rim(l,k)})
  for(let p of loops(l))p.forEach((a,i)=>inPart('f'+l,()=>wall(l,a,p[(i+1)%p.length],a[2],a[3])))}
 inPart('fc',court);furnish();inPart('f3',parking)}
for(let d of DOORS){[d.x,d.z]=at(d.e,d.s);let [x,z]=at(d.e+d.ne,d.s+d.ns);d.nx=x-d.x;d.nz=z-d.z;d.in=at(d.e-d.ne*4.4,d.s-d.ns*4.4)}
CITY.cavendishDoors=DOORS
const ringPath=(r,n=48)=>[...Array(n+1)].map((_,i)=>at(MID[0]+r*cos(i/n*2*PI),r*sin(i/n*2*PI)))
const crowd=({walk_,person_})=>{
 const MANY=[4,4,3,4,4,2,2,2,7,9,9,7,7,5,5,6,4,4,9,7,6,5,6,4,4,2]
 LANES.forEach((o,i)=>{for(let m of [-1,1])walk_(o.f,.5,o.l-.5,m*Math.min(o.w*.42,o.w-1.1),Y[o.level],Math.ceil(MANY[i]/(o.w<2?2:1)))})
 for(let l of [1,2])for(let r of [10.3,11.4])for(let i=0,p=ringPath(r);i<7;i++)person_(p,Math.floor(rand()*47),Y[l])
 for(let i=0,p=ringPath(10.6);i<6;i++)person_(p,Math.floor(rand()*47),Y[3])
 let f=frame(...at(5.4,-54),...[0,1].map(i=>at(5.4,-14)[i]-at(5.4,-54)[i]));for(let t of [-2,2])walk_(f,1,38,t,Y[3],4);let g=line([-1,-64],[13,-64],3,3);walk_(g.f,0,13,0,Y[3],4)
 for(let [e,a,b] of [[-51.7,20,60],[-68.1,-2,38],[-19,20,56],[-2.2,18,53]])walk_(line([e,a],[e,b],3,3).f,0,b-a,e<-9?.8:-2,Y[3],2)}
const posts=post=>{let g=(i,t,q)=>{let o=LANES[i];post(o.f,1,o.l-1,t,Y[o.level],q)};g(0,1.2,.3);g(1,-1.2,.7);g(3,0,.2);g(8,2.6,.4);g(9,0,.8);g(11,1.5,.3);g(12,-1,.6);g(15,1.6,.5);g(18,.4,.2);g(20,1,.7);g(22,0,.4);let o=line([5.4,-52],[5.4,-16],4,3);post(o.f,0,35,0,Y[3],.5)}
const LEVEL=[' · lower ground',' · ground floor',' · first floor','']
const areaOf=(e,s,l)=>l===3?(hypot(e-MID[0],s)<15.6?'Parking foyer':inPoly(LOBBY,e,s)?'Cinema lobby':indoors(e,s)?'Walk to the cinema':'Parking deck P1'):
 (hypot(e-MID[0],s)<15.5&&(l||Math.abs(s)<14)?'Centre court':l===2&&e>38?'Bridge over Dreyer Street':l===2&&s<-55&&e<12.5&&e>-30?'Food court':l===1&&e<-42?'Cavendish Street entrance':l===0&&s>26&&e>21?'The Place':l===1&&e>20&&s<-54?'Dreyer Street entrance':'Cavendish Square')+LEVEL[l]
// an outline with its islands cut out, as one line for the map
function cut(l){let p=PLAN[l].outer.map(q=>[q[0],q[1]]);for(let isl of PLAN[l].islands){let best=1e9,a,b;p.forEach((q,i)=>isl.forEach((r,j)=>{let d=hypot(q[0]-r[0],q[1]-r[1]);if(d<best){best=d;a=i;b=j}}));let r=[...isl.slice(b),...isl.slice(0,b)].map(q=>[q[0],q[1]]);p=[...p.slice(0,a+1),...r,r[0],p[a],...p.slice(a+1)]}return p.map(q=>at(...q))}
const named=(e,s,name,down)=>[...at(e,s),name,down||0]
const quarter=(x,z)=>{let [e,s]=F.to(x,z);return (e>-10?1:0)+(s>12?2:s>-40?0:4)}
// what is in sight: everything on the player's own floor, and the other floors from near an opening
const HOLES=[...Object.values(WELLS)]
let seen={x:NaN},sight=0
Object.assign(square,{name:'Cavendish Square',lobby:/^Nu Metro/,area:'Claremont',levels:Y,slab:SLAB,floors:['Lower ground','Ground floor','First floor','Parking and cinema'],doors:DOORS,escalators:ESCALATORS,
 bounds:[7135,7042,7325,7272],opens:9,shuts:19,signRows:52,boards:['Parking deck P1','Warwick Street','Cavendish Square'],
 food:/mozambik|mykonos|cock|cacchio|vida|seattle|motherland|burger|debonairs|fishaways|gourmet|milky|lane|coffee|donut|ucook|frozen|café|osumo/i,
 fronts:{Fabiani:[0xb99a56,0x1c1e20],'H&M':[0xf6f6f4,0xc22a2a],Clicks:[0x1f6fae,0xffffff],Checkers:[0x1d8f93,0xffffff],'Pick n Pay':[0xf6f6f4,0x1f4e9c],'Pick n Pay Clothing':[0x1f4e9c,0xffffff],Woolworths:[0x1b1c1e,0xffffff],'Woolworths Café':[0x1b1c1e,0xffffff],Truworths:[0x1b1c1e,0xffffff],'McDonald’s':[0x2b2523,0xf2c13a],Nedbank:[0x0d5a3c,0xffffff],'Standard Bank':[0x1c55a8,0xffffff],ABSA:[0x9b1c2f,0xffffff],Capitec:[0xf6f6f4,0x1f5f8f],Vodacom:[0xd3202a,0xffffff],MTN:[0xf2c22e,0x1c1e20],'Cell C':[0x23262a,0xffffff],'Incredible Connection':[0xe4572a,0xffffff],'Mr Price':[0xc62a2f,0xffffff],'Mr Price Home':[0xc62a2f,0xffffff],'Mr Price Sport':[0xc62a2f,0xffffff],Totalsports:[0xb8242b,0xffffff],'Cape Union Mart':[0x23402f,0xffffff],'Exclusive Books':[0x33251d,0xffffff],Starbucks:[0x1f5a43,0xffffff],'Mugg & Bean':[0x4a2f1f,0xf0e2c4],'Nando’s':[0x1c1c1c,0xffffff],KFC:[0xb3202a,0xffffff],'Burger King':[0x5a2c17,0xffffff],Steers:[0x9c1c20,0xffffff],Spur:[0x6a2018,0xf2d9a6],'Nu Metro Cinemas':[0x15171b,0xffffff],'Toys R Us & Babies R Us':[0x1f63b5,0xffffff]},
 brick:()=>false,counter:o=>!!o.food,top:l=>l<3?Y[l+1]-SLAB:DECK,
 taken:(c,l)=>{let q=c.map(p=>F.to(...p));for(let i=0;i<=4;i++)for(let j=0;j<=4;j++){let u=i/4,v=j/4,e=0,s=0;[(1-u)*(1-v),u*(1-v),u*v,(1-u)*v].forEach((k,n)=>{e+=q[n][0]*k;s+=q[n][1]*k});if(open_(l,e,s)||!inPoly(BUILDING,e,s))return true}return false},
 partOf:(l,x,z)=>'s'+l+quarter(x,z),
 shows(part,x,z,l){
  if(!(Math.abs(x-seen.x)+Math.abs(z-seen.z)<.5)){seen={x,z};let [e,s]=F.to(x,z);sight=Math.min(...HOLES.map(p=>inPoly(p,e,s)?0:toLine(p,e,s)))}
  let k=part[0],n=part[1];if(n==='c')return sight<60;return +n===l||(k==='g'?sight<16&&Math.abs(n-l)<2:sight<45)},
 mats:{ground:[groundTiles],lower:[lowerTiles],slab:[slabs],small:[smallTiles],stone:[stone],granite:[granite],concrete:[concrete],court:[courtFloor],flower:[flowerFloor],zig:[foot('#8a4327','#d9a75a',8)],honey:[foot('#a8482a','#d99a4c',9)],pale:[paleWood],pebble:[pebbles],deck:[deckView]},
 build,crowd,posts,cars:CARS,carsShow:()=>onfoot.hero.y>Y[3]-2,label:(x,z,l)=>areaOf(...F.to(x,z),l),
 areas:l=>[cut(l)],holes:l=>PLAN[l].wells.map(k=>WELLS[k].map(q=>at(...q))),stands:[],
 tags:l=>[[named(-1,-2,'Centre court',30),named(25.5,60,'The Place')],[named(0,-3,'Centre court',30),named(-62,-20,'To Cavendish Street')],[named(0,-3,'Centre court',30),named(-9,-65,'Food court'),named(45,-26,'Bridge')],[named(0,13,'Foyer'),named(17,-58,'Cinema lobby'),named(-50,0,'Parking P1')]][l]})
open()
})()
