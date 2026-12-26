'use strict' // keeps the names of the functions below out of the game's own
// Protea Road in Claremont, from Quiet Street to Main Road: kerbs, paving, islands, lanes, lights, trees, walls and fences, and what
// stands on the pavements. Read off Street View of September 2025 and 2026 by eye, the kerbs and the lanes also off aerial pictures.
// The pictures were only looked at. Names are plain lettering. The pavement along Sunclare belongs to city/dreyer-street.js, and the
// houses are in city/protea-houses.js.
//
// A place is [s,d] on the grid of Sunclare: s metres along the road towards Main Road, counted from the corner of Corwen Street, and
// d metres to the right of that. The road lies at about d=-15, its far side with the car park below that, the near side above.
{
const {PI,sin,cos,hypot,round,min,max,abs}=Math
const {inside}=CITY.streetKit,{beside,strip,outside,relay}=CITY.paving,{S,UV}=CITY.sunclare
const suv=p=>p.map(q=>S(...q)),EAST_=Math.atan2(.7205,-.6934) // the heading towards Main Road

// ---------------------------------------------------------------- the kerbs, all of them from the south-west to the north-east
const OVAL=[[-224,-29.5],[-205,-28.7],[-196,-28.3],[-186,-28],[-170,-27.6],[-160,-27.5],[-157,-28.2],[-154,-30],[-152.1,-32.6],[-151,-34.9]]
const ROCK=[[-139.6,-46],[-138.7,-41],[-137.3,-36.4],[-135.8,-32.7],[-133.4,-29.6],[-130,-27.4],[-126,-26.4],[-110,-25.8],[-95,-25.2],[-78,-24.6],[-60,-24],[-50,-23.8],[-47.4,-24.5],[-45.4,-26.4],[-44.2,-29.2],[-43.8,-34]]
const SHOPS=[[-36.8,-34],[-36.6,-28.4],[-35.7,-25.8],[-33.6,-24.1],[-30,-23.4],[-20,-23.1],[0,-22.5],[10,-22.1],[18,-21.8],[45,-21],[63,-20.4],[67,-20.4],[69.4,-21],[70.8,-22.4],[71.3,-24.6],[70.9,-28.2],[69.7,-33],[69.1,-36]]
const FLATS=[[76.3,-36],[76.7,-30],[77.3,-26],[78.5,-23],[80.6,-21.3],[84,-20.7],[100,-20.4],[122,-19.9],[135,-19.4],[145,-19],[158,-18.6],[163,-18.8],[166.6,-20.4],[169.4,-22],[173,-22.4],[180,-22.7],[196,-23]]
const FAR=[OVAL,ROCK,SHOPS,FLATS]
const LANE=[[-224,-17],[-212,-16.2],[-206,-15.6],[-203,-14.7],[-200.9,-13.1],[-199.6,-10.8],[-198.9,-8.4]]
const PARK=[[-194.1,-9.4],[-193.4,-12],[-191.8,-14.2],[-189,-15.2],[-175,-14.9],[-165,-14.4],[-158,-14],[-155.2,-13.3],[-153,-11.8],[-151.9,-9.4],[-151.7,-6]]
const OFFICES=[[-138.2,-4.6],[-136.6,-8],[-134.2,-11],[-131.6,-12.5],[-129,-12.7],[-120,-12.4],[-110,-12.1],[-97,-11.7],[-82,-11.2],[-70,-10.8],[-60,-10.5],[-50,-10.2],[-43,-9.8],[-39.6,-9.1],[-36.7,-7.3],[-34,-4.2],[-32.6,-1.2],[-31,2.1]]
const PLACE=[[136.9,-8.1],[145,-8.5],[155,-8.9],[170,-9.2],[178,-8.7],[186,-7.3],[194,-6.2],[204,-5.2]]
const NEAR=[LANE,PARK,OFFICES,PLACE]
// how far the paving goes behind each of them
const BEHIND=[[[-224,-32],[-205,-31.2],[-186,-30.8],[-170,-31.6],[-158,-33.4],[-153.4,-35.4]],
 [[-139.8,-46],[-138.9,-41],[-138.2,-39],[-136.2,-35.4],[-131,-30.6],[-100,-30.2],[-82,-29.6],[-72,-29],[-62,-28.4],[-47.6,-27.6],[-45.4,-29.4],[-45.4,-34]],
 [[-36.4,-34],[-35.9,-28],[-34,-26],[-14.2,-26.4],[-14.2,-34.2],[23.9,-34.2],[23.9,-24.8],[42.9,-24.8],[69,-24.6],[68.8,-36]],
 [[79.4,-36],[80.2,-27.4],[82.6,-24.3],[116.8,-24.3],[118.4,-27.6],[123.6,-29.8],[131,-29.8],[133.4,-27],[134.2,-24.1],[158,-23],[161.6,-23.6],[167.4,-24.4],[178,-26],[190,-27],[196,-27.4]]]
const BESIDE=[[[-224,-11.5],[-214,-11],[-205,-9.4],[-201,-7.6]],[[-192.6,-8],[-190.4,-11.4],[-186,-12],[-160,-10.8],[-156,-9],[-154.6,-6]],
 [[-137,-4],[-133.6,-8.6],[-131.6,-9.4],[-119,-9.4],[-118.8,-10.6],[-82,-9.2],[-77,-8.6],[-44,-8.3],[-40.3,-8.2],[-37.6,-5.4],[-35,-2],[-33.4,2.1]],[[136.9,-1.8],[146.2,-1.8],[146.2,4],[158,4],[158,-1.6],[206,.4]]]
const NEARLINE=[...LANE,...PARK,...OFFICES.slice(0,-3),[-30,-10.4],[-8,-10.6],[75,-10.4],[98,-10.2],[136.8,-9.2],...PLACE.slice(1)]
const block=(a,b)=>[...a,...[...b].reverse()]
// Everything that is laid out here
const ZONE=suv([...OVAL.slice(0,1).map(([s])=>[s,-32]),...BEHIND[0].slice(1),...BEHIND[1],...BEHIND[2],...BEHIND[3],[196,-14],[204,-14],[206,.4],...BESIDE[3].slice(0,-1).reverse(),[136.8,-9.4],[98,-10.3],[75,-10.5],[-8,-10.7],[-26,-9.6],[-28.6,-5],[-26,3],...[...BESIDE[2]].reverse(),[-144.5,-6],...[...BESIDE[1]].reverse(),...[...BESIDE[0]].reverse()])
const DROPS=[[-225,-216.4],[-116,-104.6],[-67,-61.6],[-14.6,-8],[-4,2],[45.4,52],[121.6,130.4],[160.4,168],[177.6,184.4]] // where cars drive over the far pavement
const KERBS=[...FAR,...NEAR].flatMap(l=>outside(suv(l),(x,z)=>{let [s,d]=UV(x,z);return d<-16.5&&d>-29.6&&DROPS.some(([a,b])=>s>a&&s<b)}))

// ---------------------------------------------------------------- the ground
const TAR=0,WALK=4,CONCRETE=14,DARK=24,CLAY=25,BROWN=26,EARTH=27,COBBLE=28 // layers of the ground: GROUND in index.html
const quad=(s0,s1,d0,d1)=>suv([[s0,d0],[s1,d0],[s1,d1],[s0,d1]]),between=(line,s0,s1)=>{let at=s=>{let i=max(1,line.findIndex((q,k)=>k&&q[0]>=s)),[a,b]=line[i-1],[u,v]=line[i];return [s,b+(v-b)*(s-a)/(u-a)]};return [at(s0),...line.filter(q=>q[0]>s0+.05&&q[0]<s1-.05),at(s1)]}
// a strip of paving along a kerb, from a to b metres behind it. The near side has it on the right, the far side on the left
const along=(line,s0,s1,a,b)=>strip(suv(between(line,s0,s1)),a,b)
const LAID=[
 [EARTH,suv([[-14.2,-34.2],[-14.2,-72],[-36.2,-72],[-35.9,-28],[-34,-26],[-14.2,-26.4]])], // the car park, nothing but gravel
 [WALK,[quad(49,70,-52,-24.4),quad(23.8,49.4,-56,-24.4),quad(-100.4,-62,-54,-28),quad(-139,-100,-62,-30),quad(123,168,-46,-24),quad(166,196,-46,-26),quad(80,124,-46,-24)]],
 [EARTH,[quad(80.4,99,-62,-24),quad(99,122.6,-35.6,-24),quad(132.6,161.4,-35.6,-23),quad(146,161.4,-60,-34),quad(-99.6,-82.4,-41.6,-30),suv([[118.4,-27.4],[123.6,-29.8],[121.4,-26.4],[117.4,-24.6]]),suv([[131,-29.8],[133.4,-27],[134.2,-24.3],[131.6,-26.4]])]],
 ...FAR.map((k,i)=>[WALK,suv(block(k,BEHIND[i]))]),...NEAR.map((k,i)=>[WALK,suv(block(k,BESIDE[i]))]),
 [TAR,suv([...OVAL,...ROCK,...SHOPS,...FLATS,[196,-13],[204,-13],...[...PLACE].reverse(),...[...NEARLINE.slice(0,-PLACE.length+1)].reverse()])],
 // the far side: brown brick before the shops, dark brick at number 10, red brick at the corner of Oakdale Road and a planted verge along The Oval
 [BROWN,[quad(-8,23.8,-34.2,-26.4),quad(104,114,-24.6,-22.6)]],[DARK,[...along(SHOPS,24,43,-4.2,0),...along(FLATS,134.4,157,-4.6,-1.9),...along(FLATS,169,196,-4.6,-2)]],
 [CLAY,[...along(OVAL,-178,-157.2,-3,0),suv([[-157.2,-28.1],[-154,-30],[-152.1,-32.6],[-153.6,-35.2],[-158,-32.4],[-160,-30.4]]),quad(-116,-104.6,-46,-30)]],[EARTH,[...along(OVAL,-223,-178,-3.4,-1.9),suv([[-178,-31.4],[-178,-29.9],[-168,-30.6],[-163,-31.4],[-168,-33]])]],
 [CONCRETE,[...along(FLATS,121.6,130.4,-1.4,0),...along(FLATS,160.6,168,-4.4,0),...along(SHOPS,46,51.6,-3.4,0),quad(69.6,70.9,-34,-25)]],[EARTH,[...along(FLATS,155.6,159.6,-2.4,-.3),...along(FLATS,173.6,176.6,-2,-.3)]],
 // the near side: sand under the trees of the park, red brick along its kerb and round the corner of Cavendish Street, and again from Protea Place to Main Road
 [EARTH,suv([[-191,-11.4],[-189.6,-13],[-175,-12.4],[-160,-11.6],[-157,-8],[-157.6,-6],[-168,-6],[-192,-7]])],
 [CLAY,[...along(PARK,-189,-155.4,0,2.6),suv([[-155.6,-13.4],[-153,-11.8],[-151.9,-9.4],[-151.7,-6],[-154.4,-6],[-155,-8.6],[-158,-11]]),suv([...OFFICES.slice(0,6),[-120,-9.4],[-131.6,-9.4],[-133.6,-8.6],[-137,-4]]),suv(block(PLACE,BESIDE[3]))]],
 [COBBLE,along(PLACE,172,204,.15,1.6)],[EARTH,along(PLACE,172,204,1.6,2.3)]]

// ---------------------------------------------------------------- paint: x, z, heading, length, width, colour
const MARKS=[],YELLOW=1,RED=2
const stroke=(a,b,w=.12,c=0)=>{let p=S(...a),q=S(...b);MARKS.push([(p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(q[0]-p[0],q[1]-p[1]),hypot(q[0]-p[0],q[1]-p[1]),w,c,1])},path=(l,w,c)=>l.slice(1).forEach((q,i)=>stroke(l[i],q,w,c))
const level_=(l,s)=>between(l,s,s+.01)[0][1],dashes=(l,gap=4.4,len=2.2,w=.12)=>{for(let s=l[0][0];s+len<l.at(-1)[0];s+=gap)stroke([s,level_(l,s)],[s+len,level_(l,s+len)],w)}
// arrows for those who drive towards Main Road (1) or away from it (-1): straight on, to the left or to the right, or two of them
function arrow(s,d,way,to,c=0){let P=(a,b)=>[s+way*a,d+way*b],L=to.includes('l')?-1:to.includes('r')?1:0
 stroke(P(-2.4,0),P(to.includes('s')?1.9:1.2,0),.17,c)
 if(to.includes('s'))for(let e of [-1,1])stroke(P(2.6,0),P(1.5,e*.42),.22,c)
 if(L){stroke(P(1.1,0),P(1.5,L*.75),.2,c);for(let e of [-1,1])stroke(P(1.62,L*1.05),P(1.5+e*.42,L*.42),.2,c)}}
// west of Kildare Road
dashes([[-222,-22.4],[-198,-22]]);dashes([[-222,-25.6],[-198,-25.2]]);path([[-222,-19.9],[-212,-19.5],[-197,-19]]);for(let [a,b] of [[[-196.4,-28.2],[-196.4,-19]],[[-196.4,-28.2],[-191,-28]],[[-191,-28],[-191,-18.8]],[[-196.4,-19],[-191,-18.8]],[[-196.4,-28.2],[-191,-18.8]],[[-196.4,-19],[-191,-28]]])stroke(a,b,.13,YELLOW)
path([[-190.6,-18.7],[-176,-17.9],[-159.9,-17.4]]);path([[-176,-21],[-159.9,-20.6]]);path([[-176,-24.3],[-159.9,-23.9]]);stroke([-159.9,-27.3],[-159.9,-17.4],.3)
arrow(-215,-21.2,1,'r');for(let [d,k] of [[-25.7,'sl'],[-22.2,'s'],[-19,'r']])arrow(-164.5,d,1,k,YELLOW)
for(let s of [-158.4,-155.9])path([[s,-27.4],[s,-14.2]]) // where people cross
for(let s of [-129.2,-126.7])path([[s,-26.4],[s,-12.7]]);for(let d of [-6.4,-4])path([[-151.6,d],[d<-5?-137.4:-138.4,d]]);path([[-150.6,-33.6],[-136.3,-33.6]]);path([[-149.6,-35.6],[-136.9,-35.8]])
// from there to Corwen Street
stroke([-125.6,-19.4],[-125.6,-12.8],.3);path([[-125.6,-19.4],[-110,-19],[-97,-18.6],[-85,-18.3],[-76,-15],[-60,-14.2],[-43,-13.7]]);path([[-125.6,-16.3],[-101,-15.6]]);dashes([[-100,-15.5],[-76,-14.7]],4.7,2);dashes([[-124,-22.6],[-66,-20.7]],4.7,2);dashes([[-80,-18],[-68,-17.5]],4,1.8)
path([[-66,-17.4],[-40.6,-16.8]]);dashes([[-65,-20.6],[-39,-20.2]],4.7,2);for(let [s,d,k] of [[-122.5,-17.9,'sl'],[-122.5,-14.6,'s']])arrow(s,d,-1,k,YELLOW);for(let [d,k] of [[-16.8,'s'],[-13.3,'sl']])arrow(-86,d,-1,k)
for(let [d,k] of [[-22.7,'sl'],[-19.4,'s'],[-16.4,'r']])arrow(-74,d,1,k);for(let [d,k] of [[-22,'sl'],[-18.6,'s'],[-15.7,'r']])arrow(-45,d,1,k,YELLOW);arrow(-47.4,-12,-1,'s')
// past Sunclare to Dreyer Street
path([[-23.4,-15.2],[-8.8,-15.7]]);path([[-23.4,-13.6],[-8.8,-13.2]]);path([[-23.4,-15.2],[-24.3,-14.8],[-24.3,-14],[-23.4,-13.6]]);for(let s=-22;s<-9;s+=2.6)stroke([s,-13.7],[s+1.7,-15.2],.2,YELLOW)
path([[-8,-15.7],[3,-15.6],[13.6,-14.3],[23,-12.2]]);path([[-8,-13],[13.6,-13.3],[23,-12.2]]);for(let s=14.4;s<20.4;s+=2)stroke([s,-13.4+(s-14.4)*.12],[s+1.1,-14.1+(s-14.4)*.18],.18,YELLOW)
dashes([[24,-12.1],[64,-13]]);dashes([[-26,-19.4],[69,-17]]);path([[66,-13.2],[96,-13.4]]);path([[74,-10.9],[96,-10.7]]);dashes([[80,-17],[96,-16.8]]);arrow(91,-12.2,1,'r',YELLOW);arrow(80,-12.2,1,'r',YELLOW)
// from Dreyer Street to Main Road
path([[124.2,-13.5],[132,-11.8],[160,-12.4],[172,-12.6]]);path([[107.5,-13.8],[124.2,-13.5]]);path([[107.5,-11],[124.2,-11.1],[132,-11.8]]);dashes([[104,-16.8],[168,-15.6]]);dashes([[168,-15.6],[200,-16.7]]);dashes([[168,-18.9],[200,-19.8]])
path([[172,-12.7],[182.6,-13.3]],.12,YELLOW);path([[172,-12.5],[182.6,-12.3]],.12,YELLOW);for(let s=176;s<181;s+=2.2)stroke([s,-12.55],[s+1.4,-12.9],.16,YELLOW);arrow(191,-15.2,1,'r');arrow(191,-18.2,1,'s');arrow(191,-21.3,1,'sl')
// red along the kerbs: no stopping
for(let [l,a,b,o] of [[OVAL,-222,-160,.45],[ROCK,-125,-50,.45],[SHOPS,-29,64,.45],[FLATS,84,157,.45],[PARK,-188,-157,-.45],[OFFICES,-125,-44,-.45],[PLACE,150,203,-.45]]){let p=beside(suv(between(l,a,b)),o).map(q=>UV(...q));path(p,.1,RED)}

// ---------------------------------------------------------------- parked cars: the car park, the yards and the bays before the shops
const CARS=[],car=(s,d,turn)=>CARS.push([...S(s,d),EAST_+turn])
for(let i=0;i<13;i++){if(i%6!==4)car(-31.6,-31-i*2.95,PI/2+(i%3?0:PI));if(i%5!==2&&i>2)car(-26.8,-31-i*2.95,PI/2+PI*(i%2));if(i%7!==5)car(-17,-28.6-i*3,-PI/2)}
for(let [s,d,r] of [[9.6,-29.8,.4],[17,-30.2,0],[2.4,-30.4,0],[47.6,-33,0],[47.4,-40,PI],[54,-29.4,.2],[60,-29.8,.2],[-91,-27.3,PI/2],[-110,-36,.4],[-107,-33.6,.3],[-124,-34,1.2]])car(s,d,r)
for(let i=0;i<9;i++)if(i%4!==2)car(-49.6-i*2.9,-4.7,i%3?0:PI)

// ---------------------------------------------------------------- trees: x, z, kind, height, width, which way the head leans, a tint and whether they grow thick
const TREES=[],LIME=[1.12,1.15,.85]
const grow=(s,d,kind,h,w,...more)=>TREES.push([...S(s,d),kind,h,w,...more]),plane=(s,d,h,w,lean=[0,0])=>grow(s,d,11,h,w,0,lean)
for(let [s,d,h,w] of [[83.6,-27.6,15,12],[92,-27,14,11],[86,-36,15,12],[106.4,-27,14,11.5],[119.4,-27.4,13.5,10],[140.6,-26.6,14,11],[149,-28.4,15,12]])plane(s,d,h,w)
grow(152.6,-37,-1,12,11);grow(99,-32,-1,9,8);grow(144,-32,-1,8,7);plane(175,-24.6,13,11);grow(190.6,-29.6,-1,9.5,9);grow(131.6,-27.2,1,2.4,3);grow(120.6,-27.6,1,2,3)
grow(51.4,-23.6,11,7.4,7,0,[0,0,LIME,1]);grow(58.6,-23.2,11,6.6,6.4,0,[0,0,LIME,1]);grow(65,-23.2,11,5.8,5.4,0,[0,0,LIME,1]);grow(70,-41,-1,8,7) // lime green ones before the car yard
grow(-51.6,-27,-1,15,11.6);grow(-88.4,-27.6,11,7.6,7.4,0,[0,0,LIME,1]);grow(-94,-32,-1,6,6);grow(-85,-37,-1,6,5);grow(-126,-37,-1,7.5,6);grow(-133,-52,-1,8,8)
grow(-186.6,-30.4,-1,18,13);grow(-171,-32.6,-1,8,8);grow(-164.6,-34,-1,7.6,8);grow(-178,-33,-1,8.4,8);grow(-199,-31.6,-1,7,6.6);grow(-210,-31.8,-1,7,6.6) // the oak and what grows round it, along The Oval
for(let i=0;i<7;i++)grow(-116.6+i*4.9,-9.6+(i%2)*.5,-1,5.6+(i*.37)%1,5.2+(i%3)*.5) // over the wall of the terraced offices
grow(-160,-8.8,11,8.4,8.4,0,[.4,0,LIME,1]);grow(-171,-9.6,-1,9.5,9.5);grow(-183,-9.6,2,19,14);grow(-205.6,-10,-1,1,1)
for(let [s,d] of [[177.4,-6.4],[183,-5.7],[188.6,-4.9],[194.2,-4.2],[199.8,-3.6]])grow(s,d,11,8.6,7.6,0,[0,-.6,LIME,1]) // under Paramount Place, with flat heads

// ---------------------------------------------------------------- what stands on the pavements
const PIECES=[],K=CITY.byHand([7196.9,6939],[.7205,-.6934]),{box,beam,round:pillar,lying,sheet,wall,text,solid,front,tone}=K
const put=(s,d,r,fn)=>PIECES.push([...S(s,d),r,()=>{K.Y=gnd(...S(s,d));fn(s,d)}])
const foot=p=>K.ground(...p),BLACK=0x1d1f22,STEEL=0x8d9396,WHITE=0xf0efea
// a kerbed island: stones by turns white and black round a middle of tar
function island(line,fill=0x6f7072){let l=[...line,line[0]],c=line.reduce((a,q)=>[a[0]+q[0]/line.length,a[1]+q[1]/line.length],[0,0]);put(...c,12,()=>{lying('trim',line,q=>foot(q)+.13,1,tone(fill),8);let n=0
 for(let i=1;i<l.length;i++){let [a,b]=l[i-1],[u,v]=l[i],k=max(1,round(hypot(u-a,v-b)/.9));for(let j=0;j<k;j++){let p=[a+(u-a)*j/k,b+(v-b)*j/k],q=[a+(u-a)*(j+1)/k,b+(v-b)*(j+1)/k];beam('trim',p,q,foot([(p[0]+q[0])/2,(p[1]+q[1])/2])-.1,.26,.24,tone(n++%2?0x2b2c2e:0xe4e2dc),8)}}})}
island([[-8.4,-14.4],[-7.6,-15.2],[3,-15.2],[13,-13.9],[3,-13.4],[-7.6,-13.4]]);island([[108.6,-12.6],[109.8,-13.3],[121.6,-13.2],[123.4,-12.4],[121.6,-11.4],[109.8,-11.4]],0x8f8a80)
for(let [a,b] of [[183,194],[194,205]])island(a<190?[[183,-12.9],[194,-13],[194,-12.3],[183,-12.6]]:[[194,-13],[205,-12.2],[205,-11.5],[194,-12.3]])
// posts, signs and the arrows that send you round an island
const pole=(s,d,h,c=STEEL,r=.035)=>{box('trim',s,d,-.1,h+.1,r*2,r*2,tone(c),13);solid([s,d],[s,d],.06)}
const both=(s,d,fn)=>{for(let e of [1,-1])fn(front([s-.02*e,d-.45*e],[s-.02*e,d+.45*e]))}
const round_=(s,d,y,rim,c,bar)=>{pole(s,d,y+.2);both(s,d,f=>{f.disc(.45,y,.3,.05,tone(rim));f.disc(.45,y,.24,.06,tone(c));if(bar)f.pane(.27,.63,y-.05,y+.05,.07,tone(WHITE))})}
for(let [s,d] of [[-7.2,-14.4],[121.4,-12.3],[184.2,-12.7]])put(s,d,.5,(s,d)=>round_(s,d,1.6,WHITE,0x2a5fae))
for(let [s,d] of [[70.2,-26],[78.4,-25.6]])put(s,d,.5,(s,d)=>round_(s,d,2.3,WHITE,0xc22f2b,1)) // nobody drives into Wiener Road from here
put(79,-29,.5,(s,d)=>round_(s,d,2.2,0xb93a2e,0xe9e7e2))
const bin=(s,d,c=0x3f4447)=>put(s,d,.6,(s,d)=>{box('trim',s,d,-.05,1,.56,.56,tone(c),13);box('trim',s,d,.93,.09,.64,.64,tone(0x2c3033),13);solid([s,d],[s,d],.32)})
bin(-4.6,-23.7);bin(79.8,-30.6);bin(79.7,-31.9);bin(-155.6,-32.6,0x2f7a4a)
const cabinet=(s,d,h,w,c)=>put(s,d,.8,(s,d)=>{box('trim',s,d,-.1,h+.1,w,.42,tone(c),13);box('trim',s,d,h,.05,w+.07,.5,tone(0x9a9d9b),13);solid([s-w/3,d],[s+w/3,d],.22)})
cabinet(-1.9,-23.6,1.35,.5,0xa8a79e);cabinet(-124,-10.6,1.1,.5,0x9a9d9b);cabinet(-117.6,-27.6,.9,.45,0x85878a)
// a stump before the car park, with grass growing round it
put(-15.4,-24.6,1,(s,d)=>{pillar('trim',s,d,[[.62,-.1],[.5,.3],[.44,.48],[.02,.5]],9,tone(0x4a4038),18);solid([s,d],[s,d],.4);for(let i=0;i<5;i++)shape(shrub,new T.Color(0x8fa04a),...at3_(s+.8*cos(i*1.26),d+.7*sin(i*1.26),.12),.8,.35,.8,0,i)})
const at3_=(s,d,y)=>{let [x,z]=S(s,d);return [x,y,z]}
// the date palm at the kerb, and the bare old tree at the corner of Wodin Road
put(157.6,-20.2,3,(s,d)=>{tree(...S(s,d),10.5);solid([s,d],[s,d],.4)});put(-228.6,-10,2,(s,d)=>{tree(...S(s,d),3.2);solid([s,d],[s,d],.3)})
function bare(s,d,h,c=0x5a4c40){let [x,z]=S(s,d),C=new T.Color(c),B=(p,q,w)=>bough(gumTrunk,C,x+p[0],p[1],z+p[2],x+q[0],q[1],z+q[2],w);solid([s,d],[s,d],.5);B([0,-.3,0],[.3,h*.38,.2],.62)
 for(let i=0;i<7;i++){let a=i*2.4,r=h*(.2+.05*(i%3)),y=h*(.36+.03*i),p=[.3,h*(.28+.02*i),.2],q=[.3+r*cos(a),y+h*.16,.2+r*sin(a)];B(p,q,.26-.02*i)
  for(let k=0;k<4;k++){let b=a+(k-1.5)*.62,e=[q[0]+h*.14*cos(b),q[1]+h*(.07+.05*(k%2)),q[2]+h*.14*sin(b)];B(q,e,.1);for(let m=0;m<2;m++){let g=b+(m?.6:-.5);B(e,[e[0]+h*.09*cos(g),e[1]+h*.06,e[2]+h*.09*sin(g)],.045)}}}}
put(-32,-26.6,4,(s,d)=>bare(s,d,14));put(-222.4,-13.4,4,(s,d)=>bare(s,d,12.5,0x6a5c4e))
// bushes: s, d, height, width, colour
const leaf=(s,d,h,w,c=0x8fa862,g)=>shape(g||shrub,new T.Color(c),...at3_(s,d,h*.44),w*1.1,h,w*1.1,0,(s*7+d*3)%6)
const bushes=(list,c)=>{for(let [s,d,h,w,k] of list)put(s,d,w,(s,d)=>leaf(s,d,h,w,k??c,k===0xf0a070?bloom:0))}
{let l=[];for(let i=4;i<22;i++)l.push([-222+i*2.05,-31.2-(i%3)*.3,.7+(i*.37)%.5,1.7]);for(let i=0;i<9;i++)l.push([-177+i*1.3,-31.4-(i%2)*.6,.8+(i*.31)%.4,1.5]);bushes(l,0x7f9a5a)} // the verge along The Oval
{let l=[];for(let i=0;i<20;i++)l.push([-76+i*1.68,-7.7+(i%2)*.3,.8+(i*.37)%.35,1.1,i%3===1?0xf0a070:i%3?0x9a9a5a:0x7f9a5a]);bushes(l)} // the bed on the grey wall before the flats, grey and orange
bushes([[-39,-6.4,1.7,2],[-37.4,-3.4,1.5,2],[-38.4,-1.4,1.8,2.2],[-36,-.6,1.3,1.8],[-41.6,-2.4,1.6,1.7],[-34.8,1.4,.9,1.4]],0x7f9a5a)
bushes([[118.6,-26.4,1.4,2],[120.4,-28,1.6,2.2],[122.2,-28.8,1.2,1.7],[132,-28.2,1.4,2.1],[133.2,-26,1.5,2],[132.4,-25,.9,1.5]],0x6f8a4c)
bushes([[-80.6,-27.3,1.3,1.5],[-78.6,-27.1,.7,1.3],[-76.4,-27.1,.6,1.4],[-74.4,-27.2,.7,1.3]],0x6f8a4c);bushes(Array.from({length:15},(_,i)=>[-133.6+i*1.2,-29.5+(i<3?-2+i:0),.6+(i*.3)%.3,1.1]),0x6f8a4c)
// dragon trees: a few bare arms, each with a tuft of long leaves
const dragon=(s,d,h)=>put(s,d,2.4,(s,d)=>{let [x,z]=S(s,d),C=new T.Color(0x9a8f80);solid([s,d],[s,d],.25);for(let i=0;i<7;i++){let a=i*.9,r=h*(.16+.05*(i%3)),q=[x+r*cos(a),h*(.62+.05*(i%4)),z+r*sin(a)];bough(gumTrunk,C,x,-.2,z,x+r*.35*cos(a),h*.36,z+r*.35*sin(a),.2);bough(gumTrunk,C,x+r*.35*cos(a),h*.34,z+r*.35*sin(a),...q,.12);shape(shrub,new T.Color(0x8fa05e),q[0],q[1]+h*.08,q[2],h*.3,h*.2,h*.3,0,i)}})
for(let q of [[-38.4,-3.8,6],[-36.6,-.2,5.4],[-41.6,1.6,4.6],[-52,3.6,3.6],[-64,3.4,3.6],[-76.6,1.4,4.6]])dragon(...q)

// ---------------------------------------------------------------- walls and fences. Every piece stands on the ground under it, and each goes from wall to wall or round a corner to the next, with a gate
function fence(line,draw,reach=2.3){for(let i=1;i<line.length;i++){let [a,b]=line[i-1],[u,v]=line[i],n=max(1,round(hypot(u-a,v-b)/reach));for(let k=0;k<n;k++){let p=[a+(u-a)*k/n,b+(v-b)*k/n],q=[a+(u-a)*(k+1)/n,b+(v-b)*(k+1)/n];put((p[0]+q[0])/2,(p[1]+q[1])/2,2,()=>{draw(p,q,k,n,i);solid(p,q,.08)})}}}
const post=(p,h,r,c,type=13)=>box('trim',...p,foot(p)-.15,h+.15,r,r,tone(c),type)
const rail=(p,q,y,r,c)=>{let A=S(...p),B=S(...q);CITY.mason.bar([A[0],K.Y+foot(p)+y,A[1]],[B[0],K.Y+foot(q)+y,B[1]],r,tone(c))}
// a wall of h metres, straight between two places, t thick, and a rim on it
const solidWall=(h,c,{t=.2,type=8,cap,low=0}={})=>(p,q)=>{let a=foot(p),b=foot(q),lo=min(a,b),hi=max(a,b);beam('trim',p,q,lo-.3,hi-lo+.3+h,t,tone(c),type);if(cap!==undefined)beam('trim',p,q,hi+h,.08,t+.1,tone(cap),13)}
// upright bars over that wall, or from the ground
const bars=(h,c,{from=.1,type=17,wide=.05,panel}={})=>(p,q)=>{panel?.(p,q);let y=panel?max(foot(p),foot(q))+from:0,P=(a,y)=>[...a,y],A=panel?0:foot(p),B=panel?0:foot(q),lo=panel?y:from
 box('trim',...p,(panel?y:A)-.05,h-(panel?from:0)+.1,.06,.06,tone(c),13);K.sheet('rail',[P(p,A+lo),P(q,B+lo),P(q,(panel?y-from:B)+h),P(p,(panel?y-from:A)+h)],[(q[1]-p[1]),(p[0]-q[0]),0],tone(c),type,false)
 for(let t of [lo+.1,(panel?y-from:0)+h-.12]){let P0=S(...p),P1=S(...q);CITY.mason.bar([P0[0],K.Y+A+t,P0[1]],[P1[0],K.Y+B+t,P1[1]],wide,tone(c))}}
// slabs of concrete between posts, the colour of sand
const panels=(p,q)=>{let y=max(foot(p),foot(q)),lo=min(foot(p),foot(q));beam('trim',p,q,lo-.2,y-lo+2,.09,tone(0xb39a72),21);for(let k=1;k<4;k++)beam('trim',p,q,y+k*.47-.08,.025,.11,tone(0x7f6c50),13);for(let e of [p,q])box('trim',...e,foot(e)-.2,y-foot(e)+2.3,.15,.15,tone(0xa9a59a),8)}
fence([[79.8,-31.4],[80.2,-27.6],[81,-25.6],[82.8,-24.4],[100,-24.3],[116.8,-24.2]],panels);fence([[134.4,-23.9],[145,-23.5],[158,-23.1]],panels)
for(let [s,c] of [[111,0xd9552f],[113,0xe0b52c],[115,0x5a8f4a],[136.6,0xd9552f],[138.6,0xe0b52c]])put(s,-24,1.2,(s,d)=>{let y=s<120?-24.23:-23.78;let f=front([s+.9,y],[s-.9,y]);f.slab(0,1.8,.75,1.15,.1,tone(c),13,.05)}) // painted boards
// Stellenberg: a white wall that turns in to the gate, with plants before it
{let W=solidWall(2.05,WHITE,{cap:0xdedcd4});fence([[116.8,-24.2],[118.4,-27.4],[123.7,-29.7]],W);fence([[131,-29.7],[133.4,-27],[134.4,-24]],W);put(127.3,-29.7,4,()=>{for(let [a,b] of [[123.7,129],[129.3,131]]){let f=front([b,-29.7],[a,-29.7]);f.pane(0,f.l,.1,1.95,0,tone(0x26282b),13);for(let k=0;k<=round(f.l/.3);k++)f.slab(k*.3-.02,k*.3+.02,.1,1.9,.05,tone(0x3a3d40));K.wall('trim',[a,-29.72],[b,-29.72],.1,1.95,tone(0x26282b),13)}box('trim',129.15,-29.7,-.1,2.2,.34,.34,tone(WHITE),8);solid([123.7,-29.7],[131,-29.7],.08)})}
// Protea Glen: bars on a foot of old brick, with two gates for cars
{let B=bars(1.95,BLACK,{from:.72,panel:solidWall(.68,0x7a4a3a,{type:20,t:.26})}),G=(a,b)=>fence([a,b],bars(1.9,BLACK));fence([[158,-23.1],[161.6,-23.5]],B);G([161.6,-23.5],[164.6,-23.9]);G([164.6,-23.9],[164.9,-26.8]);G([167.4,-24.3],[167.2,-27]);fence([[167.4,-24.3],[178,-26]],B)
 G([178,-26],[181,-26.3]);G([181,-26.3],[184.2,-26.6]);fence([[184.2,-26.6],[190.6,-27.2],[194.6,-31],[195.4,-34.8]],solidWall(1.75,0x6e4436,{type:20,t:.24}))}
// the yard at the corner of Wiener Road: pointed bars of steel
{let P=bars(1.85,0x59626a,{wide:.06});fence([[42.9,-24.9],[46,-24.7]],P);fence([[46,-24.7],[46.2,-27.6]],P);fence([[52,-24.4],[60,-24.2],[69,-24.5],[68.8,-30],[67.6,-42],[66.4,-51.1],[64.7,-51.1]],P);fence([[42.7,-52.4],[49.8,-51.8]],P)}
// the car park: a wall of grey blocks on one side, posts with a rope along the pavements, and the blue wall of Volpes behind
fence([[-14.2,-26.6],[-14.2,-70.2],[-17.3,-70.2]],solidWall(1.9,0x9a9b98,{type:20}));put(-14.2,-26.5,.6,(s,d)=>{box('trim',s,d,-.1,2.05,.3,.12,tone(0x2a4a86),13)})
fence([[-14,-34],[-8,-33.9]],solidWall(1.95,0x24427c,{t:.16}));put(-11,-33.8,3,()=>{let f=front([-8.2,-33.9],[-13.8,-33.9]);f.words('VOLPES',2.8,1.45,2.4,.5,0xf1f1ee,.12)})
fence([[-14.4,-26.3],[-34,-25.9],[-35.2,-28],[-35.1,-46],[-34.9,-73.6]],(p,q)=>{for(let e of [p,q])pillar('trim',...e,[[.07,foot(e)-.2],[.065,foot(e)+.95],[.01,foot(e)+.97]],7,tone(0x6d5a45),18);let m=[(p[0]+q[0])/2,(p[1]+q[1])/2],P=(a,y)=>{let [x,z]=S(...a);return [x,K.Y+foot(a)+y,z]};CITY.mason.bar(P(p,.5),P(m,.34),.03,tone(0xe4e2dc));CITY.mason.bar(P(m,.34),P(q,.5),.03,tone(0xe4e2dc))},2.8)
// behind the gardens, from house to house
{let W=solidWall(1.8,0xcfc8b8,{t:.18,cap:0xe4e2da});fence([[-46,-56],[-45.7,-58]],W);fence([[-81.6,-37.7],[-82,-63.4],[-100,-64]],W);fence([[-100.6,-50.4],[-102.3,-53],[-112,-60],[-129.8,-60]],W);fence([[-14.2,-52.8],[6.5,-52.8]],W);fence([[-17.3,-70.2],[-34.9,-73.6],[-34.7,-80.5]],W)}
// the brick offices: yellow brick with white caps, bars between the pillars, and a board at the corner
{let brick=solidWall(.62,0xc0a070,{type:20,t:.28,cap:0xeceae4}),low=bars(1.5,BLACK,{from:.7,panel:brick}),W=(p,q,k,n)=>{low(p,q);for(let e of k===n-1?[p,q]:[p]){let y=foot(e);box('trim',...e,y-.2,2.05,.5,.5,tone(0xc0a070),20);box('trim',...e,y+1.85,.12,.6,.6,tone(0xeceae4),13)}}
 fence([[-63.9,-42],[-63.8,-28.7]],W,2.7);fence([[-61,-28.4],[-48,-27.6]],W,3.1);fence([[-48,-27.6],[-45.5,-29.6]],solidWall(1.6,0xc0a070,{type:20,t:.3,cap:0xeceae4}),4);fence([[-45.5,-29.6],[-46,-30.8]],solidWall(1.6,0xc0a070,{type:20,t:.3,cap:0xeceae4}));put(-46.6,-28.6,1.6,()=>{let f=front([-45.7,-29.4],[-47.8,-27.8]);f.slab(.4,f.l-.4,.45,.95,.24,tone(0xeceae4),13,.12);f.pane(.55,f.l-.55,.55,1.3,.26,tone(0x8a8d90))})
 fence([[-61,-28.4],[-60.9,-31]],bars(1.75,BLACK))}
// Ockham: a clipped hedge with a gate beside it
{let H_=(p,q)=>{let m=[(p[0]+q[0])/2,(p[1]+q[1])/2],y=foot(m);beam('trim',p,q,y-.1,1.35,.6,tone(0x46592f),18);for(let k of [0,1,2])for(let e of [.25,.75]){let a=[p[0]+(q[0]-p[0])*e,p[1]+(q[1]-p[1])*e];shape(shrub,new T.Color(0x8fa862),...at3_(...a,.3+k*.5),1.15,.8,1.05,0,k+e)}};fence([[-63.8,-28.7],[-70.9,-28.3]],H_,1.3);fence([[-70.9,-28.3],[-72.2,-28.2]],bars(1.7,BLACK))}
fence([[-81.4,-28.2],[-84,-29]],bars(1.7,0x3f2f26,{type:21}));fence([[-84,-29],[-99.6,-29.9]],solidWall(1.65,0x5a4236,{type:21,t:.14}));for(let s=-84;s>-100;s-=2.6)put(s,-29.05-(-84-s)*.058,.4,(s,d)=>{box('trim',s,d,-.2,2,.16,.2,tone(0x4a372e),13)})
// School of Rock: white walls with caps on the pillars; along the corner bars crossed like a net
{let pier=e=>{let y=foot(e);box('trim',...e,y-.2,2.35,.55,.55,tone(0xe2e0da),8);box('trim',...e,y+2.15,.1,.7,.7,tone(WHITE),8);pillar('trim',...e,[[.42,y+2.25],[.02,y+2.5]],4,tone(WHITE),8)},plain=solidWall(1.75,0xdcdad4,{t:.24,cap:WHITE}),W=(p,q,k,n)=>{plain(p,q);pier(p);if(k===n-1)pier(q)}
 let net=(p,q,k,n,i)=>{W(p,q,k,n);let f=front(q,p),y=foot([(p[0]+q[0])/2,(p[1]+q[1])/2]);f.pane(.45,f.l-.45,y+.35,y+1.55,.13,tone(0x9fa19e));for(let r=0;r<5;r++){let a=.45+(f.l-.9)*r/5,b=a+(f.l-.9)/5;for(let [u,v] of [[.35,1.55],[1.55,.35]]){let A=f.P(a,.16),B=f.P(b,.16);K.sheet('trim',[[...A,y+u-.03],[...B,y+v-.03],[...B,y+v+.03],[...A,y+u+.03]],[...f.n,0],tone(BLACK))}}for(let yy of [.35,1.5])f.slab(.45,f.l-.45,y+yy,.05,.17,tone(BLACK),13,.13)}
 fence([[-104.6,-30.3],[-100.2,-30.1]],W,2.4);fence([[-100.2,-30.1],[-100.2,-42.3]],plain);fence([[-130,-30.5],[-116,-30.5]],net,3.5);fence([[-136.2,-35.4],[-130,-30.5]],net,4);fence([[-136.2,-35.4],[-137.7,-39],[-137.7,-43],[-136,-54.4],[-135.2,-60],[-129.8,-60]],plain,3)
 for(let [a,b] of [[[-116,-30.5],[-115.6,-33.4]],[[-104.6,-30.3],[-104.8,-33.2]]])fence([a,b],bars(1.9,BLACK))
 put(-102.6,-30.2,1.5,()=>{let f=front([-101,-30.2],[-104,-30.2]);f.slab(.5,2.4,1.1,.42,.2,tone(0x2f4448),13,.1);f.words('SCHOOL OF ROCK',1.45,1.31,1.7,.2,0xeceae4,.24);f.slab(.8,2.1,.62,.28,.2,tone(0x24365c),13,.1)})}
// The Oval: its name on a low white wall at the corner
put(-162,-31.6,3,()=>{for(let [a,b] of [[[-157.4,-33.6],[-162.2,-30.9]],[[-162.2,-30.9],[-167.4,-30.7]]]){let lo=min(foot(a),foot(b));beam('trim',a,b,lo-.3,1.35,.3,tone(WHITE),8);beam('trim',a,b,lo+1.05,.08,.4,tone(0xe4e2da),13);solid(a,b,.15)}for(let e of [[-157.4,-33.6],[-167.4,-30.7]]){box('trim',...e,foot(e)-.2,1.6,.55,.55,tone(WHITE),8);box('trim',...e,foot(e)+1.4,.12,.7,.7,tone(0xe4e2da),13)}
 let f=front([-162.4,-30.9],[-167.2,-30.7]);f.words('the Oval',2.6,.62,2.2,.5,0x3a3d40,.2)});bushes([[-164.4,-32.4,1,1.7],[-161.4,-32.6,.9,1.7],[-166.4,-32.2,1,1.6],[-159.4,-34,.9,1.5]],0x7f9a5a)
// the terraced offices: a white wall with a railing and a hedge behind it, from the coffee house to the grey gate
fence([[-88.4,-9.5],[-104,-10.1],[-113.4,-10.6]],bars(1.75,BLACK,{from:.82,panel:solidWall(.8,0xe2e1dc,{t:.26})}));bushes(Array.from({length:19},(_,i)=>[-89.2-i*1.28,-8.9-(i*.04),1.5+(i*.37)%.4,1.5]),0x5f7a42)
fence([[-113.4,-10.6],[-119.4,-10.2]],solidWall(2.5,0x4a4e53,{t:.18}));put(-116.4,-10.4,1.6,()=>{let f=front([-118,-10.3],[-114.8,-10.5]);f.pane(0,f.l,.1,2.35,.12,tone(0x34383c),6)});fence([[-119.4,-10.2],[-119.5,-5]],solidWall(2.5,0x4a4e53,{t:.18}))
// the flats: a grey wall with a bed on it before the cars, up to the white box at the corner
fence([[-77,-8.6],[-44.2,-8.4]],solidWall(1,0x9fa19e,{t:.3}));fence([[-77,-7.2],[-44.2,-7]],solidWall(.95,0x9fa19e,{t:.16}));put(-60.6,-7.8,17,()=>{for(let k=0;k<8;k++){let a=-77+k*4.1,b=a+4.1;lying('trim',[[a,-8.5],[b,-8.5],[b,-7.1],[a,-7.1]],q=>foot(q)+.9,1,tone(0x5a4a3a),18)}});for(let s=-74;s<-45;s+=4.4)put(s,-9.2,.3,(s,d)=>{box('trim',s,d,-.1,.55,.1,.1,tone(0x55585b),13);solid([s,d],[s,d],.06)})
put(-42.2,-6,3,()=>{let c=tone(WHITE);for(let f of [front([-44.2,-8.5],[-40.3,-8.5]),front([-40.3,-8.5],[-40.3,-3.5]),front([-40.3,-3.5],[-44.2,-3.5]),front([-44.2,-3.5],[-44.2,-8.5])])f.pane(0,f.l,-.5,3.3,0,c,8,K.ONE,'shell');lying('shell',[[-44.2,-8.5],[-40.3,-8.5],[-40.3,-3.5],[-44.2,-3.5]],3.3,1,c);let f=front([-44.2,-8.5],[-40.3,-8.5]);f.pane(.3,1.3,1.9,2.7,.03,tone(0x9a9d9b),6);solid([-42.2,-7.4],[-42.2,-4.6],1.4)})
fence([[-40.3,-8.4],[-38.6,-7.2],[-36.2,-4],[-34.4,.4],[-33.6,3.4],[-34.8,11]],solidWall(.62,0x9fa19e,{t:.26}))
// the pink house at the corner of Quiet Street
{let W=solidWall(2.1,0xc2355a,{t:.24,cap:0xa82c4c});fence([[-229.6,-3],[-230.4,-11.6],[-236.4,-13.6]],W);fence([[-236.4,-13.6],[-238,-13.9]],bars(2.1,BLACK));fence([[-238,-13.9],[-244.4,-15]],bars(2,BLACK,{from:.75,panel:solidWall(.72,0xc2355a,{t:.24})}));put(-233.6,-12.8,2,()=>{let f=front([-236.4,-13.6],[-230.6,-11.7]);f.words('43 PROTEA RD',3,1.35,2.4,.3,0x4a2a34,.16)})}

for(let [s,d,r,fn] of CITY.proteaPlants)put(s,d,r,fn)

// ---------------------------------------------------------------- lamps with an arm, traffic lights and the names of the streets
const ACROSS=Math.atan2(.6934,.7205) // the heading from the far side to the near one
const LAMPS=[[-206,-29.4],[-172.4,-28.3],[-107.8,-26.4],[-72.6,-25],[-30.6,-24.1],[10.6,-22.8],[43.4,-21.8],[102,-21.1],[133,-20.2],[171.4,-23.1],[-88,-10.8],[-49.4,-9.6],[-124.4,-11.8],[148,-7.9]].map(([s,d])=>[...S(s,d),d<-15?ACROSS:ACROSS-PI])
const SIGNALS=[[-158.8,-28.4,EAST_],[-127.6,-12,EAST_+PI],[-152.7,-5.2,ACROSS-PI],[-137.7,-37.6,ACROSS]].map(([s,d,r])=>[...S(s,d),r])
const SIGNS=[[-154.8,-31.6,2.334,'Protea Road'],[-49.4,-24.9,2.305,'Protea Road'],[63.4,-21.4,2.31,'Protea Road'],[111,-21,2.316,'Protea Road'],[79.4,-24.6,.87,'Wiener Road'],[-45.4,-27.6,-2.393,'Wodin Road'],[-35,-5.2,-1.848,'Corwen Street'],[-153.6,-8.6,-2.361,'Cavendish Street']].map(([s,d,r,n])=>[...S(s,d),r,n])

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
// Of the made-up homes in Wodin Road and Kildare Road (city/homes.js) go those on the plots that are built here, with their garden walls
const PLOTS=[[-139.5,-44.5,-57.9,-22],[-38,-13.5,-74,-20],[-13.5,5.4,-60,-20]],plotted=(b,d,o)=>{let [s,e]=UV(b.O[0]+d*b.U[0]-o*b.U[1],b.O[1]+d*b.U[1]+o*b.U[0]);return PLOTS.some(([s0,s1,d0,d1])=>s>s0&&s<s1&&e>d0&&e<d1)}
CITY.local=CITY.local||[]
CITY.local.unshift((area,i,j,data)=>{if(area==='south'&&i===14)for(let b of data.homes||[]){
 let on=r=>plotted(b,(r[0]+r[1])/2,(r[2]+r[3])/2);if(b.street!=='Wodin Road'&&b.street!=='Kildare Road')continue
 for(let l of b.lines)for(let k=1;k<l.length;k++)if(plotted(b,(l[k-1][0]+l[k][0])/2,(l[k-1][1]+l[k][1])/2))l[k-1][2]='open'
 b.lines=b.lines.flatMap(l=>{let runs=[[]];l.forEach((q,k)=>{runs.at(-1).push(q[2]==='open'?q.slice(0,2):q);if(q[2]==='open'&&k<l.length-1)runs.push([])});return runs.filter(r=>r.length>1)});for(let k of ['paved','beds','gravel','pools'])b[k]=b[k].filter(r=>!on(r))
 b.houses=b.houses.filter(h=>{let r=h.wings[0].r;return !plotted(h,(r[0]+r[1])/2,(r[2]+r[3])/2)})}})
const BOX=[7000,6776,7354,7092],GARDENS=[[[-139,-30],[-136,-36],[-139,-62],[-46,-62],[-46,-30]],[[-36.4,-26],[-36.4,-74],[66,-74],[69.4,-50],[69.4,-24]],[[79.6,-31.6],[84,-48],[99,-62],[164,-62],[194,-46],[196,-26],[80,-24]],[[-226,-32],[-226,-6],[-201,-6],[-201,-32]],[[-82,-9],[-36,-9],[-32,3],[-36,13],[-82,13]],[[146,-10],[212,-10],[206,.4],[146,0]],[[-193,-15],[-152,-15],[-152,-5.6],[-192,-6]],[[-250,-17],[-226,-17],[-228,0],[-250,0]]].map(suv)
CITY.local=CITY.local||[]
CITY.local.push((area,i,j,data)=>{
 if(area!=='claremont'&&area!=='south'||i!==14||j!==13&&j!==14||data.proteaRoad)return
 data.proteaRoad=true
 let own=area===(j===13?'south':'claremont'),here=r=>Math.floor(r[1]/500)===j,laid=r=>inside(r[0],r[1],ZONE),garden=r=>laid(r)||GARDENS.some(g=>inside(r[0],r[1],g))
 relay(data,BOX,LAID);CITY.proteaHouses(data.B,area,j)
 data.curbs=(data.curbs||[]).flatMap(c=>c.some(q=>q[0]>BOX[0]&&q[0]<BOX[2]&&q[1]>BOX[1]&&q[1]<BOX[3])?outside(c,(x,z)=>inside(x,z,ZONE)):[c])
 for(let kind of ['cars','marks','lamps','signs','signals','things'])if(data[kind])data[kind]=data[kind].filter(r=>!laid(r))
 for(let kind of ['walls','trees'])if(data[kind])data[kind]=data[kind].filter(r=>!garden(r))
 if(!own)return // of the two scenes that share a square, only one brings what is new
 data.curbs.push(...KERBS.filter(l=>here(l[0].map((v,k)=>(v+l[1][k])/2))))
 for(let [kind,list] of [['trees',TREES],['marks',MARKS],['cars',CARS],['lamps',LAMPS],['signals',SIGNALS],['signs',SIGNS],['local',PIECES]])(data[kind]??=[]).push(...list.filter(here))})

// The middle of the road, for traffic: where its two directions really meet. Streets that end in it end there too, and the way out to
// Main Road along the island is as narrow as it is
const MOVED=[[[7037.5,7061.9],[-198.4,-18.9]],[[7075.9,7027.5],[-146.4,-18.2]],[[7160.2,6951.7],[-34.6,-14.2]]],same=(p,q)=>hypot(p[0]-q[0],p[1]-q[1])<.3
const MIDDLE=[[-198.4,-18.9],[-172,-17.8],[-158,-17.5],[-146.4,-18.2],[-125,-19.2],[-97,-18.4],[-85,-17.6],[-74,-15.2],[-60,-14.4],[-34.6,-14.2],[-8,-14.4],[4,-14.3],[22,-12.9],[36,-12.7]],TO_MAIN=[[122,-12.2],[133,-12]]
for(let a of CITY.areas)if(a.name==='south'||a.name==='claremont')for(let r of a.R){
 if(r[0]==='Protea Road'&&!r[3]){let at=p=>r[2].findIndex(q=>same(q,p)),i=at([7037.5,7061.9]),k=at([7241.7,6877.4]),n=at([7274.8,6846.1]),tidy=l=>suv(l).map(q=>q.map(v=>round(v*10)/10));if(i>=0&&k>i&&n>k)r[2]=[...r[2].slice(0,i),...tidy(MIDDLE),...r[2].slice(k,n),...tidy(TO_MAIN),...r[2].slice(n+1)]}
 else if(r[0]==='Protea Road'&&same(r[2].at(-1),[7304,6818.2])){r[1]=6;r[2]=r[2].map(q=>same(q,[7327.9,6800])?S(190.8,-10).map(v=>round(v*10)/10):same(q,[7340.5,6789.4])?S(206,-8.4).map(v=>round(v*10)/10):q)}
 else r[2]=r[2].map(q=>{let m=MOVED.find(([p])=>same(p,q));return m?S(...m[1]).map(v=>round(v*10)/10):q})}
}
