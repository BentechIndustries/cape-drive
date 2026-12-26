'use strict' // keeps the names of the functions below out of the game's own
// The buildings on the east side of Dreyer Street in Claremont, from Protea Road to Vineyard Road, drawn piece by piece with the tools
// of city/by-hand.js: Protea Place with its round glass corner, the red brick house, 22 Dreyer Street with its gable, Renewal House
// whose sharp corner hangs over the pavement, the Movement Lab, the showrooms and the coffee shops at the corner. Read off Street
// View of August 2025 and September 2026 by eye, every wall from at least two places. The pictures were only looked at. Names are
// plain lettering. city/dreyer-street.js puts the buildings in their places.
{
const {PI,sin,cos,hypot,round,min,max,abs}=Math
const H=CITY.byHand(),{wall,lying,sheet,box,beam,round:pillar,arc,rails,text,solid,front,street,bent,at,pairs,ground,ONE}=H
// Colours as in the pictures. The game's own are there only when it runs
const HUES={white:0xf1f1ee,pale:0xdedfda,shade:0xb9bab5,stone:0xae8963,ledge:0x86664e,granite:0x3a4340,band:0x5d6662,tile:0x3a4664,pane:0x33424c,dark:0x24282b,black:0x1c1d20,frame:0xe9eae6,post:0xcdbfb4,plate:0xcdbf9f,nose:0xe4e0d2,blue:0x2453a8,red:0xc3282e,green:0x1f6a56,roof:0xa9a8a2,
 brick:0xbb5334,sill:0x8f4434,cloth:0x6e7071,iron:0x26282a,tan:0x6a5a4c,
 ribs:0xa9a9a4,wing:0xeceae6,slate:0x7c7e83,fascia:0xa9a79f,seam:0x8b8982,steel:0x3a4046,concrete:0xdcdcd6,joint:0xb4b4ae,orange:0xd9552f,cream:0xf0ead2,
 pink:0xe0b6ae,grey:0x83898e,cap:0x6c7276,wood:0xc4a587,glazed:0x6d7270,yellow:0xe0b52c}
const C={},paint=()=>{if(!C.white)for(let k in HUES)C[k]=H.tone(HUES[k])}
const HOUSES=CITY.dreyerHouses=[] // {plan: the ground it covers, storeys, high: a storey, draw, pipes: where drainpipes go up, [x,z] and the way the wall looks}
const house=(plan,storeys,high,draw,pipes)=>HOUSES.push({plan,storeys,high,pipes,draw(){paint();draw()}})
const zigzag=(p,fn)=>pairs(p,false).forEach(([a,b],i)=>fn(front(a,b),i,a,b))

// ---------------------------------------------------------------- Protea Place, at the corner of Protea Road
// Both sides are alike. A place there is a, metres from the corner along the street, and i, metres into the building. s is 1 on Dreyer
// Street and -1 on Protea Road. The door is where both sides meet.
{
const MID=6860.3,P=s=>(a,i=0)=>[7280.1+.7071*(a+i),MID+s*(7.4+.7071*(a-i))]
const side=(s,i)=>{let p=P(s),two=(a,b,o)=>s>0?[p(b,i-o),p(a,i-o)]:[p(a,i-o),p(b,i-o)]
 return {pane:(a,b,y0,y1,out,c,type=13,win=ONE,kind='trim')=>wall(kind,...two(a,b,out),y0,y1,c,type,win),
  slab(a,b,y,h,out,c,type=13,from=0,kind='trim'){let [x,z]=p((a+b)/2,i-(out+from)/2);block(store(kind,x,z),x,z,H.Y+y,h,b-a,out-from,-.7071,s*.7071,C3(c),type,.3)},
  words:(t,a,y,w,h,c,out=.07)=>text(t,...p(a,i-out),y,w,h,[-.7071,s*.7071],c)}}
const STONE=[1.45,1.2,0,0],BEND=[[7292.05,6879.65],[7296.1,6885.2],[7299,6891.4],[7299.9,6894.1],[7300.7,6898.1]]
const PLAN=[P(-1)(29),P(-1)(0),[7281.1,6855.4],[7281.3,6857.4],[7282.8,6858.1],[7282.8,6862.5],[7281.3,6863.2],[7281.1,6865.2],P(1)(0),...BEND,[7318.1,6897.8],[7321,6899.3],[7342.5,6896.4],[7341.3,6882.2],[7344.5,6881.9],[7342.9,6864.3],[7312.9,6866.6],[7311.5,6846.9],[7300.6,6835.9]]
// a shop window between two pillars, under a coloured board
function shop(w,a,b,colour,panes=3,cards){w.pane(a,b,.42,2.62,-.22,C.white,27,[panes,1,.035,3]);w.pane(a,b,2.62,3.1,-.22,C.white,19,[panes,1,.035,.3]);if(cards)for(let k=0;k<panes*2;k++)for(let y of [1,1.5,2]){let d=(b-a)/panes/2,q=a+(k+.5)*d;if((k*5+y*2+round(a))%4)w.pane(q-d*.34,q+d*.34,y,y+.36,-.205,k%3===1?C.white:C.pale)}w.pane(a,b,-.5,.42,-.2,C.post,13);w.slab(a-.02,b+.02,3.08,.98,.08,colour,13,-.22)}
function podium(){
 for(let s of [1,-1]){
  let w=side(s,0),far=s>0?16.9:29,shops=s>0?[[1.4,4.8],[5.7,9.3],[10.3,13.7],[14.6,16.6]]:[[1.7,5.2],[6,9.6],[10.4,14.4],[15.2,19.2],[20,24.2],[25,28.4]]
  w.pane(0,far,4.4,6.8,0,C.stone,26,STONE,'shell');w.slab(0,far,6.5,.09,.06,C.ledge);w.slab(0,far,6.76,.1,.1,C.ledge)
  w.pane(0,far,4.02,4.4,0,C.granite,8,ONE,'shell');w.pane(0,far,-.6,4.4,-.24,C.dark,13,ONE,'shell')
  let edges=[.55,...shops.flat(),far];for(let k=0;k<edges.length;k+=2)w.slab(edges[k],edges[k+1],-.6,4.62,0,C.granite,8,-.26,'shell')
  shops.forEach(([a,b],k)=>shop(w,a,b,s>0?C.blue:k<2?C.red:C.white,k===2&&s>0?4:3,s>0||k>1))
  // the front of the wing, towards the corner, with a window that turns into the side street
  let A=[7280.1,MID+s*7.4],B=[7281.1,MID+s*4.9],[p,q]=s>0?[A,B]:[B,A],f=front(p,q),e=front(...(s>0?[B,[7281.3,MID+2.9]]:[[7281.3,MID-2.9],B]))
  f.pane(0,f.l,4.4,6.8,0,C.stone,26,STONE,'shell');f.slab(0,f.l,6.5,.09,.06,C.ledge);f.slab(0,f.l,6.76,.1,.1,C.ledge);f.pane(0,f.l,-.6,4.4,-.2,C.granite,8,ONE,'shell');f.pane(0,f.l,4.02,4.4,0,C.granite,8)
  {let [a,b]=s>0?[.02,f.l-.45]:[.45,f.l-.02];f.pane(a,b,.42,2.62,-.05,C.white,27,[2,1,.045,3]);if(s>0)for(let k=0;k<4;k++)for(let y of [1.1,1.55,2])f.pane(a+(k+.18)*(b-a)/4,a+(k+.82)*(b-a)/4,y,y+.34,-.035,(k+y*2)%3>1?C.white:C.pale);f.pane(a,b,2.62,3.1,-.05,C.frame,19,[2,1,.045,.3]);f.pane(a,b,-.4,.42,-.04,C.frame,19,[2,1,.05,.2]);f.slab(a,b,3.08,.98,.14,s>0?C.blue:C.red,13,-.1);if(s>0){f.words('JUST',(a+b)/2+.75,3.58,.83,.3,0xf2c233,.17);f.words('PROPERTY',(a+b)/2-.41,3.58,1.65,.3,0xf4f1e4,.17)}else f.words('POSTNET',(a+b)/2,3.58,2.4,.5,0xf4f1e4,.17)
   w.pane(.02,.55,.42,3.1,-.05,C.frame,19,[1,1,.045,.75]);w.pane(.02,.55,-.4,.42,-.04,C.frame);w.slab(.02,.6,3.08,.98,.14,s>0?C.blue:C.red,13,-.1)}
  e.pane(0,e.l,4.4,6.8,0,C.stone,26,STONE,'shell');e.slab(0,e.l,6.76,.1,.1,C.ledge);e.pane(0,e.l,-.6,4.4,0,C.granite,8,ONE,'shell');e.words('PROTEA',e.l/2,1.72,1.4,.34,0xd9dcd6);e.words('PLACE',e.l/2,1.42,1.17,.34,0xd9dcd6);for(let k=-2;k<3;k++)e.slab(e.l/2+k*.12-.045,e.l/2+k*.12+.045,2.06+abs(k)*.05,.46-abs(k)*.07,.03,C.shade,13)
  // the side of the way in
  let [g,h]=[[7281.3,MID+s*2.9],[7282.8,MID+s*2.2]],r=front(...(s>0?[g,h]:[h,g]));r.pane(0,r.l,-.6,4.9,0,C.granite,8,ONE,'shell')
  // The roof lies back from the edge on a dark gap and ends in a round nose
  let n=.75,line=[[7281.9,MID+s*3.6],[7281.55,MID+s*(6.7)],P(s)(far,n),...(s>0?[[7296.7-.1,6884.75],[7299.7,6890.9],[7300.9,6896.4]]:[])],wayIn=[[7284.4,MID+s*3.6],[7284.4,MID+s*6.7],P(s)(far,4.1),...(s>0?[[7299.4,6882.9],[7302.4,6890],[7303.2,6896.2]]:[])]
  pairs(line,false).forEach(([p,q],k)=>{let [a,b]=[wayIn[k],wayIn[k+1]];beam('shell',p,q,7.22,.3,.3,C.nose,13);sheet('trim',[[...p,7.22],[...q,7.22],[...b,7.75],[...a,7.75]],[0,0,-1],C.plate);sheet('shell',[[...p,7.5],[...q,7.5],[...b,8],[...a,8]],[0,0,1],C.nose);let [u,v]=s>0?[q,p]:[p,q];wall('trim',u,v,6.7,7.3,C.dark,13,ONE,-.5)})
  // boards with the names on the stone
  w.slab(.35,s>0?6.4:6,4.72,1.38,.26,C.white);w.slab(.6,1.15,5.05,.6,.3,H.tone(0x5fa83a));w.words('M&G Investments',3.75,5.4,7.4,.72,0x1f6a56,.3)}
 let w=side(1,0);for(let a of [3.1,7.5]){w.words('JUST',a-.95,3.58,1.06,.4,0xf2c233,.1);w.words('PROPERTY',a+.58,3.58,2,.4,0xf4f1e4,.1)};for(let a of [3.4,7.8])side(-1,0).words('POSTNET',a,3.58,2.4,.5,0xf4f1e4,.1)
 // the wing curves back towards the brick house: one more shop, then granite with the way in to the parking
 zigzag([...BEND].reverse(),(f,k)=>{f.pane(0,f.l,4.4,k?6.8:6.6,0,C.stone,26,STONE,'shell');f.slab(0,f.l,6.5,.09,.06,C.ledge);f.pane(0,f.l,k&&k<3?2.5:-.6,4.4,0,C.granite,8,ONE,'shell');if(k===3){f.pane(.5,f.l-.5,-.4,3.1,.02,C.post,19,[4,2,.03,.6]);f.slab(.5,f.l-.5,3.08,.9,.1,H.tone(0x7a5a86))}
  if(k===2){f.pane(f.l-3,f.l,-.6,2.5,0,C.granite,8);f.words('PROTEA PLACE',2.4,3.5,2.9,.42,0xd9dcd6);f.words('PARKING',2.4,3.1,1.65,.34,0xd9dcd6)}})
 {let a=[7297.7,6888.6],b=[7299.9,6894.1],A=[7302.4,6886.6],B=[7304.6,6892.1],g=ground(...a)-.2;wall('trim',B,A,g,2.6,C.dark,13);wall('trim',b,B,g,2.6,C.granite,8);wall('trim',A,a,g,2.6,C.granite,8);lying('trim',[a,b,B,A],2.5,-1,C.shade);beam('trim',a,b,2.38,.2,.12,C.yellow,13);{let f=front(b,a);f.words('CLEARANCE 2.0 METRES',f.l/2,2.48,2.6,.19,0x26282b,.075)}}
 lying('shell',PLAN,6.66,1,C.roof,10);for(let [p,q] of pairs(PLAN).slice(14))wall('shell',q,p,-.8,6.9,C.shade,8)}
// The offices: white piers and bands in front of dark blue panels with windows
const LOW=9.1,TOP=26,ROWS=[12.65,16,19.35]
function offices(){
 for(let s of [1,-1]){
  let part=(i,from,to,bays)=>{let w=side(s,i);w.pane(from,to,4.2,LOW,-.02,C.stone,26,STONE,'shell');w.pane(from,to,LOW,TOP,-.3,C.tile,26,[1.35,1.12,0,0],'shell')
   let edges=[from,...bays.flat(),to];for(let k=0;k<edges.length;k+=2)w.slab(edges[k],edges[k+1],LOW,TOP-LOW,0,C.white,8,-.32,'shell')
   for(let [a,b] of bays){for(let [y,h] of [[11.25,1.15],[21.75,1.7],[24.6,TOP-24.6]])w.slab(a-.01,b+.01,y,h,0,C.white,8,-.32,'shell');w.pane(a,b,23.45,24.6,-.22,C.dark,6)
    let W=(b-a-1.4)/2;for(let y of [9.35,...ROWS])for(let q of [a+.4,b-.4-W]){w.pane(q,q+W,y,y+1.45,-.2,C.frame,19,[2,1,.028,.14]);w.slab(q-.05,q+W+.05,y-.08,.08,-.12,C.frame,13,-.3)}}
   w.slab(from,to,25.35,.32,.03,C.dark,6)}
  if(s>0){part(4.15,-2.4,21.9,[[-.3,5.1],[7.1,12.2],[14.3,19.3]]);part(3.28,21.9,36,[[23,27.9],[30,34.8]])
   let w=side(1,4.15);w.pane(20,21.5,9.4,22.1,.02,C.frame,19,[1,8,.035,.15]);w.slab(21.6,21.95,LOW,14.6,1.15,C.white,8,0,'shell');wall('shell',P(1)(21.9,3.28),P(1)(21.9,4.2),LOW,TOP,C.white)
   w.words('spoor & fisher',2.4,11.8,5.8,.6,0x2c3036,.05);w.words('C&A FRIEDLANDER',9.65,11.8,5.2,.5,0x55595e,.05)}
  else part(4.15,-2.2,23.5,[[.6,6],[8.4,13.4],[15.8,20.8]])
  side(s,4.15).words('M&G INVESTMENTS',1.6,24.98,6,.6,0x1f6a56,.05)
  // the end of the wall beside the round corner
  let c=P(s)(s>0?-2.4:-2.2,4.15),d=[7283,c[1]];wall('shell',...(s>0?[c,d]:[d,c]),LOW,TOP,C.white);wall('shell',...(s>0?[c,d]:[d,c]),4.4,LOW,C.stone,26,STONE)}
 // the sides that turn away from the streets
 let R=[P(1)(36,3.28),[7331,6891.5],[7337,6889],[7336,6870],[7314.4,6868.4],[7313.4,6851],P(-1)(23.5,4.15)]
 zigzag([...R].reverse(),f=>{f.pane(0,f.l,6,TOP,0,C.white,8,ONE,'shell');if(f.l>8)for(let y of [9.35,...ROWS,22.7])f.pane(1.4,f.l-1.4,y,y+1.35,.03,C.pane,19,[round(f.l/1.5),1,.03,.15],'shell')})
 let top=[P(1)(-2.4,4.15),P(1)(21.9,4.15),P(1)(21.9,3.28),...R,P(-1)(-2.2,4.15)];lying('shell',top,TOP-.1,1,C.roof,10)
 // The roof stands out over both streets as a thin plate that rises towards its edge
 for(let s of [1,-1]){let p=P(s),far=s>0?36.4:23.9,a=[p(-2.4,4.3),p(far,s>0?3.4:4.3)],b=[p(-3.9,2),p(far,s>0?1.4:2)],q=(k,y)=>[...k,y];sheet('shell',[q(a[0],26.05),q(a[1],26.05),q(b[1],26.65),q(b[0],26.65)],[0,0,-1],C.plate);sheet('shell',[q(a[0],26.3),q(a[1],26.3),q(b[1],26.8),q(b[0],26.8)],[0,0,1],C.nose)
  for(let [u,v,n] of [[b[0],b[1],[-1,s]],[a[0],b[0],[-1,-s]],[a[1],b[1],[1,s]]])sheet('shell',[q(u,u===b[0]?26.65:26.05),q(v,26.65),q(v,26.8),q(u,u===b[0]?26.8:26.3)],[...n,0],C.shade)}
 box('shell',7319,6880,TOP,2.6,9,7,C.white);box('trim',7319,6880,TOP+2.6,.14,9.6,7.6,C.shade)}
// The round corner: bands of polished granite between bands of glass, a white drum on top, and a ring of steel round that
function bay(){
 let O=[7281.5,MID],F=.56,ring=(r,n=12)=>Array.from({length:n+1},(_,i)=>{let t=PI*1.5-PI*i/n;return [O[0]+r*cos(t)*F,O[1]+r*sin(t)]}).reverse(),out=ring(3.02),inn=ring(2.84),ys=[4.9,5.8,7.1,9.05,10.3,12.35,13.75,15.7,17.1,19.05,20.4,22.2,23.3,25.5],SKY=[0x35505f,0x3f6672,0x2f4552].map(H.tone)
 // the walls face away from the middle: from the south end to the north end
 for(let k=0;k<ys.length-1;k++)for(let i=0;i<12;i++){let glass=k%2,[p,q]=glass?[inn[i],inn[i+1]]:[out[i],out[i+1]];wall('shell',p,q,ys[k],ys[k+1],glass?i%11?SKY[(i*2+k)%3]:C.frame:C.band,glass?13:26,glass?ONE:[.8,0,0,0]);if(glass){if(i%2===0&&i)wall('trim',at(p,q,-.05),at(p,q,.05),ys[k],ys[k+1],C.granite,13,ONE,.03);continue}
  for(let [y,h] of [[ys[k],.07],[ys[k+1]-.07,.07]])wall('trim',p,q,y,y+h,C.granite,13,ONE,.03);sheet('trim',[[...out[i],ys[k]],[...out[i+1],ys[k]],[...inn[i+1],ys[k]],[...inn[i],ys[k]]],[0,0,-1],C.granite);sheet('trim',[[...out[i],ys[k+1]],[...out[i+1],ys[k+1]],[...inn[i+1],ys[k+1]],[...inn[i],ys[k+1]]],[0,0,1],C.granite)}
 lying('shell',out,4.9,-1,C.granite);lying('shell',out,25.5,1,C.white,10)
 let D=[7284.3,MID];pillar('shell',...D,[[3.3,25.4],[3.3,26.6],[2.9,26.6],[2.9,29],[2.5,29.5],[.01,29.7]],22,[C.white,C.shade,C.white,C.white,C.roof])
 let N=28,at_=(r,i)=>[D[0]+r*cos(i*2*PI/N),D[1]+r*sin(i*2*PI/N)];for(let i=0;i<N;i++){beam('shell',at_(5.1,i),at_(5.1,i+1),29.8,.34,.14,C.white,13);if(i%2)continue;let p=at_(5.05,i),q=at_(2.85,i),t=i*2*PI/N;for(let k of [-.05,.05])sheet('trim',[[p[0]-k*sin(t),p[1]+k*cos(t),29.8],[p[0]-k*sin(t),p[1]+k*cos(t),30.1],[q[0]-k*sin(t),q[1]+k*cos(t),28.4],[q[0]-k*sin(t),q[1]+k*cos(t),28.1]],[-sin(t)*k,cos(t)*k,0],C.white)}
 box('shell',7279.35,MID,24.2,10.4,.5,.32,C.white,13)}
// The way in, under a fan of pale glass that rises towards the street
function door(){
 let NIGHT=H.tone(0x2a2d2e),f=front([7282.8,MID+2.2],[7282.8,MID-2.2]),g=ground(7282,MID);f.pane(0,4.4,g-.2,4.2,0,NIGHT);f.slab(0,4.4,2.75,.2,.05,C.frame);for(let k=0;k<=4;k++)f.slab(k*1.075,k*1.075+.09,g-.2,(k%2?2.95:4.2)-g+.2,.05,C.frame);for(let y of [g,4.1])f.slab(0,4.4,y,.09,.05,C.frame);f.pane(0,4.4,4.2,4.95,0,C.granite,8)
 for(let i=0;i<7;i++){let a=PI/2+PI*i/7,b=PI/2+PI*(i+1)/7,p=[7282.8+1.15*cos(b),MID+1.15*sin(b)],q=[7282.8+1.15*cos(a),MID+1.15*sin(a)];wall('trim',q,p,g,2.75,NIGHT);wall('trim',q,p,2.55,2.95,C.frame,13,ONE,.03);wall('trim',q,p,g,g+.14,C.frame,13,ONE,.02);if(i%2){let f=front(q,p);f.slab(-.04,.04,g,2.6,.04,C.frame)}}lying('trim',Array.from({length:8},(_,i)=>[7282.8+1.17*cos(PI/2+PI*i/7),MID+1.17*sin(PI/2+PI*i/7)]),2.95,1,C.frame,13)
 lying('trim',[[7281.3,MID-2.9],[7281.3,MID+2.9],[7282.8,MID+2.2],[7282.8,MID-2.2]],4.88,-1,C.shade);box('trim',7281.33,MID,3.86,1.05,.5,5.9,C.granite,13)
 let n=8,In=t=>[7281.24-.2*(1-t*t),MID+3.1*t,4.12],Out=t=>[7279.4-1.9*(1-t*t),MID+4.35*t,4.68];for(let i=0;i<=n;i++){let t=i/n*2-1,p=In(t),q=Out(t),a=q[0]-p[0],b=q[1]-p[1],l=hypot(a,b),m=[-b/l*.045,a/l*.045];for(let s of [1,-1])sheet('trim',[[p[0]+m[0]*s,p[1]+m[1]*s,p[2]-.16],[q[0]+m[0]*s,q[1]+m[1]*s,q[2]-.12],[q[0]+m[0]*s,q[1]+m[1]*s,q[2]+.03],[p[0]+m[0]*s,p[1]+m[1]*s,p[2]+.03]],[m[0]*s,m[1]*s,0],C.white);if(i===n)continue
  let T=(i+1)/n*2-1,p2=In(T),q2=Out(T);for(let way of [1,-1])sheet('trim',[p,p2,q2,q],[0,0,way],H.tone(way>0?0xc9d6d2:0xdbe4e0));beam('trim',q,q2,4.62,.1,.07,C.white,13);beam('trim',p,p2,4,.18,.1,C.white,13)}}
house(PLAN,8,3.3,()=>{H.Y=gnd(7263.7,6861.9);podium();offices();bay();door()})
}

// ---------------------------------------------------------------- the red brick house: white sash windows, and small-paned shop windows under grey awnings
{
const A=[7299.3,6915.8],B=[7299.6,6898.2],PLAN=[A,B,[7314.3,6897.9],[7314.3,6913.9]],ROWS=[[4.1,6],[7.55,9.5]]
house(PLAN,3,3.7,()=>{H.Y=gnd(7289.3,6915)
 let w=street(A,B);w.pane(6898.2,6904.5,-.8,11,0,C.brick,20,ONE,'shell');w.pane(6908.1,6915.8,-.8,11,0,C.brick,20,ONE,'shell');w.pane(6904.5,6908.1,2.6,11,0,C.brick,20,ONE,'shell')
 for(let z of [6900,6903.3,6906.45,6909.65,6912.85])for(let [a,b] of ROWS){w.window(z-.55,z+.55,a,b,C.white,[4,6],{out:.02,bar:.017,lit:.35});w.slab(z-.68,z+.68,b,.13,.14,C.white);w.slab(z-.7,z+.7,a-.12,.12,.12,C.sill,20)}
 w.slab(6898.1,6915.9,10.95,.22,.22,H.tone(0x8f8f8c),13,0,'shell')
 for(let [a,b] of [[6898.25,6904],[6909.1,6915.3]]){w.awning(a,b,3.75,1.3,1.35,C.cloth);w.words('SPENCER - PITMAN',(a+b)/2,3.02,3.2,.32,0xf4f4f0,.97)}
 for(let [a,b] of [[6898.4,6900.7],[6901.7,6903.5]]){w.window(a,b,.4,2.35,C.white,[8,5],{bar:.02,lit:.5,sill:.12});let m=(a+b)/2;w.slab(m-.06,m+.06,.4,1.95,.08,C.white)}
 // the bow window, on a foot of brick
 {let line=[6913.8,6913.2,6911,6910.4].map((z,i)=>w.P(z,i%3?.55:0));zigzag(line,(f,i)=>{f.pane(0,f.l,-.6,.4,0,C.brick,20);f.pane(0,f.l,.4,2.4,0,C.white,19,[i===1?7:2,5,.02,.5]);f.slab(0,f.l,.34,.1,.06,C.white);f.slab(0,f.l,2.32,.14,.06,C.white)});lying('trim',line,2.44,1,C.shade);solid(line[1],line[2],.1)}
 // the way in: white glass doors behind an iron gate
 {let p=w.P(6908.1,-1.3),q=w.P(6904.5,-1.3),d=front(p,q),g=ground(...w.P(6906.3,-.6));wall('trim',p,q,g-.3,2.6,C.white,19,[6,4,.03,.5]);wall('trim',w.P(6908.1),p,g-.3,2.6,C.brick,20);wall('trim',q,w.P(6904.5),g-.3,2.6,C.brick,20);lying('trim',[w.P(6908.1),w.P(6904.5),q,p],2.6,-1,C.white);lying('trim',[w.P(6908.1),w.P(6904.5),q,p],g+.02,1,C.shade)
  w.slab(6904.3,6908.3,2.5,.16,.16,C.white);w.pane(6904.5,6908.1,g,2.3,.02,C.iron,17,ONE,'rail');for(let [y,h] of [[.95,.07],[2.25,.08]])w.slab(6904.5,6908.1,y,h,.05,C.iron,13,-.01);for(let k=0;k<7;k++)w.slab(6905.3+k*.33,6905.36+k*.33,1.45+.3*cos((k-3)*.55),.5,.06,C.iron,13,.02)}
 zigzag([B,PLAN[2],PLAN[3],A],(f,i)=>{f.pane(0,f.l,-.8,11,0,C.brick,20,ONE,'shell');f.slab(-.1,f.l+.1,10.95,.22,.22,H.tone(0x8f8f8c),13,0,'shell');if(i===2)for(let q of [2.2,6,9.8])for(let [a,b] of ROWS)f.window(q-.5,q+.5,a+.2,b,C.white,[4,6],{out:.02,bar:.017})})
 lying('shell',PLAN,10.98,1,H.tone(0xb09a86),10)})
}

// ---------------------------------------------------------------- 22 Dreyer Street: a white gable to the street, red tiles behind it
{
const A=[7298.25,6928.9],B=[7297.07,6920.7],PLAN=[A,B,[7336.7,6914.7],[7337.9,6922.9]],EAVES=9,RIDGE=11.15
house(PLAN,3,3,()=>{H.Y=gnd(7284.6,6945.7)
 let f=front(A,B),l=f.l,n=f.n,q=s=>l-s,V=(s,y,o=0)=>[...f.P(q(s),o),y] // s: metres from the north corner
 let edge=[[0,9.4],[.4,9.4],[l/2,11.45],[l-.4,9.4],[l,9.4]];sheet('shell',[V(l,-.7),V(0,-.7),...edge.map(([s,y])=>V(s,y))],[...n,0],C.white,8)
 pairs(edge,false).forEach(([[a,y],[b,Y]])=>{let k=(Y-y)/(b-a);sheet('shell',[V(a,y),V(b,Y),V(b,Y,-.3),V(a,y,-.3)],[0,0,1],C.white,8);sheet('shell',[V(a,EAVES,-.3),V(b,EAVES,-.3),V(b,Y,-.3),V(a,y,-.3)],[-n[0],-n[1],0],C.white,8)})
 let w=(a,b,y0,y1,panes,more)=>f.window(q(b),q(a),y0,y1,C.white,panes,more),s=(a,b,...r)=>f.slab(q(b),q(a),...r),p=(a,b,...r)=>f.pane(q(b),q(a),...r)
 for(let a of [2.5,4.25]){w(a,a+1.05,5.65,7.9,[1,2],{lit:.7,bar:.03,sill:.08});w(a,a+1.05,3.35,5.05,[1,2],{lit:.7,bar:.03,sill:.08})}
 for(let a of [.35,7.65])for(let [y,Y] of [[2.95,5.05],[5.65,7.9]])p(a,a+.28,y,Y,.02,C.shade,13)
 s(.4,l-.35,8.28,.07,.05,H.tone(0x4b4e52));f.words('22 Dreyer',q(6.75),7.94,2.15,.35,0x2c2f32);f.words('street',q(6.95),7.62,1.44,.35,0x2c2f32)
 // dark shops at the foot of it, an awning over the hairdresser's
 p(0,l,-.7,2.85,.03,H.tone(0x4a403d),8);s(0,l,2.75,.16,.1,C.dark)
 for(let [a,b,c] of [[.25,1.15,0xe3c9c0],[1.45,2.35,0xd9d6cf]])p(a,b,.35,2.4,.06,H.tone(c));w(2.9,4,.3,2.4,[1,2],{out:.07,lit:.7,bar:.05});w(4.15,5.25,-.1,2.4,[2,1],{out:.07,lit:.7,bar:.05});s(5.3,5.75,-.4,3.1,.12,H.tone(0x8d8c88),8)
 w(5.95,7.15,-.1,2.45,[2,1],{out:.07,lit:.5,bar:.06});s(7.3,l,-.6,3.3,.1,C.granite,8)
 f.awning(q(6.1),q(2.6),3.15,.95,1.25,C.black);f.words('SNIPPETS HAIR SALON',q(4.35),2.62,3.2,.26,0xf1f0ec,.92)
 // the long sides: the lane in the north, the parking in the south
 let N=front(B,PLAN[2]),S=front(PLAN[3],A),t=d=>S.l-d;for(let g of [N,S])g.pane(0,g.l,-.8,EAVES,0,C.white,8,ONE,'shell')
 N.pane(0,N.l,-.8,3,.03,H.tone(0x4f4340),8);for(let k=0;k<10;k++){let a=1.4+k*3.75;N.window(a,a+1.05,3.5,5.3,C.white,[1,2],{lit:.6,bar:.03,sill:.08});N.window(a,a+1.05,6.3,8.1,C.white,[1,2],{lit:.6,bar:.03,sill:.08});if(k<9)N.window(a+.2,a+2.6,.2,2.4,C.dark,[2,1],{out:.06,lit:.6,bar:.06})}
 for(let [a,b,y,Y] of [[1.9,3.1,7.3,8.1],[1.7,2.9,4.3,5.1],[12.6,13.6,7.2,8],[16.5,17.5,7.2,8],[12.4,13.6,4.2,5.1],[20,21.2,4.2,5.1],[20,21.2,7.2,8],[27,28.2,4.2,5.1],[27,28.2,7.2,8]])S.window(t(b),t(a),y,Y,C.white,[2,1],{lit:.4,bar:.03,sill:.07})
 S.slab(t(4.6),t(1.4),5.8,1.5,.05,C.dark);S.slab(t(4.52),t(1.48),5.88,1.34,.07,C.white);S.pane(t(2.4),t(1.7),6,7.1,.08,C.dark);for(let [y,w] of [[6.8,1.6],[6.55,1.2],[6.3,1.5]])S.pane(t(2.7+w),t(2.7),y,y+.09,.08,C.shade);
 S.pane(t(9),t(0),2.6,3.25,.03,H.tone(0x2f3234),13);S.pane(t(9),t(.6),-.8,2.6,.03,H.tone(0x17191b),13);for(let d of [.3,3.4,6.2,8.9])S.slab(t(d+.25),t(d-.25),-.8,3.4,.08,C.shade,8);for(let d of [9.6,12.1])S.slab(t(d+.05),t(d-.05),-.3,EAVES,.12,C.shade);for(let d of [4.4,10.6,14.6,18])S.slab(t(d+.8),t(d),d<5?7.4:2.6,.6,.35,C.shade)
 front(PLAN[2],PLAN[3]).pane(0,8.28,-.8,EAVES,0,C.white,8,ONE,'shell')
 let r=[f.P(l/2,-.3),at(PLAN[2],PLAN[3],.5)],tiles=H.tone(0xb8683f),o=.35;for(let [g,k] of [[N,1],[S,-1]]){let a=k>0?g.P(.3,o):g.P(g.l-.3,o),b=k>0?g.P(g.l,o):g.P(0,o);sheet('shell',[[...a,EAVES-.12],[...b,EAVES-.12],[...r[1],RIDGE],[...r[0],RIDGE]],[g.n[0],g.n[1],1.9],tiles,11);g.slab(0,g.l,EAVES-.22,.14,o,C.white)}
 sheet('shell',[[...PLAN[2],EAVES],[...PLAN[3],EAVES],[...r[1],RIDGE]],[1,-.15,0],C.white,8)},[[7312.1,6926.8,.15,.989]])
}

// ---------------------------------------------------------------- Renewal House: three storeys end in a corner as sharp as a ship's bow, high over the pavement on one column
{
const T=[7291.2,6963],E=[7319.1,6930.7],K=[7298.3,6948.8],BACK=[[7338.7,6928.2],[7339.8,6935.5],[7333.7,6936.5],[7319.3,6952.9],[7321.6,6954.4],[7323.1,6954.3],[7323.7,6958.4],[7327.2,6958.7],[7327.4,6960.4],[7317.4,6961.6],[7315.4,6959.7]],
 PLAN=[[7297.6,6962.3],[7297.1,6955],[7296.6,6941.4],[7306.2,6939.8],[7312.7,6932.7],...BACK],TOP=15.1,SEAMS=[1.9,0,0,0]
const band=(f,a,b,y,h,out)=>{f.slab(a,b,y,h,out,C.fascia,8,0,'shell');f.pane(a,b,y,y+h,out+.02,C.fascia,26,SEAMS);f.slab(a,b,y+h-.04,.1,out-.18,C.shade);lying('trim',[f.P(a,out),f.P(b,out),f.P(b),f.P(a)],y-.006,-1,H.tone(0x66645f),6)}
function bow(){
 let n=front(T,E),s=front(BACK.at(-1),T),q=d=>s.l-d // s and q: metres from the tip
 n.pane(0,n.l,6.3,TOP,0,C.wing,8,ONE,'shell');for(let [y,h] of [[6.55,1.5],[10.2,1.25],[13.5,2.1]])band(n,1.2,n.l+.1,y,h,.7)
 // the bands run into a smooth piece at the tip, and the south wall goes on to its corner
 n.slab(0,1.22,6.3,TOP+.5-6.3,.7,C.fascia,8,0,'shell');wall('shell',n.P(-.02),n.P(-.02,.72),6.3,TOP+.5,C.slate)
 for(let k=0;k<10;k++){let a=3.75+k*3.83;for(let [y,Y] of [[8.6,10.05],[12.25,13.5]])n.window(a,a+2.35-.05*k,y,Y,H.tone(0xc9cbc9),[2,1],{lit:.55,bar:.03,sill:.06})}
 n.slab(12,21,13.95,1.35,.8,H.tone(0xc6c6c2),13,.7);n.words('SKIN RENEWAL',16.5,14.6,7,.85,0xf6f6f3,.84);n.slab(1.2,6.3,14.1,1.35,.8,C.blue,13,.7);n.slab(6.3,8,14.1,1.35,.8,H.tone(0xd9604f),13,.7);n.words('RENEWAL HOUSE',3.75,14.75,5.4,.6,0xf6f6f3,.84);n.words('IPIC',7.15,14.75,1.5,.55,0xf6f6f3,.84)
 s.pane(0,s.l,6.3,TOP+.5,0,C.slate,8,ONE,'shell');s.pane(0,q(6.4),-.8,6.3,0,C.slate,8,ONE,'shell')
 s.window(q(1.72),q(1.35),10.6,12.95,C.white,[1,2],{lit:.8,bar:.03});s.window(q(4.8),q(2.9),11.35,12.75,C.white,[2,1],{lit:.8,bar:.03});for(let a of [13.5,16.2,18.9])for(let y of [4.9,7.7])s.window(q(a+1.1),q(a),y,y+1.25,C.white,[2,1],{lit:.4,bar:.03})
 s.slab(q(1.05),q(.1),6.62,1.1,.08,C.blue);s.slab(q(1),q(.15),6.98,.7,.1,H.tone(0xd9534a));s.words('IPIC',q(.58),7.32,.7,.34,0xf6f6f3,.12);s.slab(q(6.5),q(1.7),6.28,.85,.2,H.tone(0xc6c4bb));s.words('SKIN RENEWAL',q(4.4),6.7,3,.42,0xf9f9f6,.23)
 // over the pavement: a pale underside with ribs across it, and the column
 let far=n.P(11.6),soffit=H.tone(0xc9c3b6),rib=H.tone(0xaaa498);lying('shell',[T,far,[7299,6962.3]],6.3,-1,soffit,8);lying('shell',[n.P(0,.7),n.P(1.22,.7),n.P(1.22),n.P(0)],6.29,-1,soffit,8)
 for(let s=.5;s<11.4;s+=.38)beam('trim',n.P(s,.66),n.P(s,-(s<5.64?s*.961:(11.6-s)*.909)),6.2,.1,.16,rib)
 {let [x,z]=[7292,6962.05],g=ground(x,z)-.3;pillar('shell',x,z,[[.48,g],[.48,6.3]],16,C.pale);solid([x,z],[x,z],.5)}
 zigzag([E,...BACK],(f,i)=>{if(f.l<1)return;f.pane(0,f.l,-.8,TOP+.4,0,i<2?C.wing:C.slate,8,ONE,'shell');if(f.l>5)for(let y of [2,5,8.6,12.2])f.pane(1,f.l-1,y,y+1.4,.03,C.frame,19,[round(f.l/1.6),1,.03,.3])})
 lying('shell',[T,E,...BACK],TOP+.1,1,H.tone(0x6b6b69),10);for(let [x,z,w,d,h] of [[7314,6950,5,6,2.4],[7325,6937,6,5,2]])box('shell',x,z,TOP,h,w,d,C.shade)}
function wing(){ // two storeys towards the plaza, with a grey sloping front over the shops
 let w=street([7297.6,6962.3],K),d=front(K,[7312.7,6932.7]);w.pane(6948.8,6962.3,2.8,6.8,0,C.wing,8,ONE,'shell');d.pane(0,d.l,2.8,6.8,0,C.wing,8,ONE,'shell')
 for(let [a,b] of [[6949.7,6951.9],[6953.4,6955.3],[6956.5,6958.3],[6959.3,6960.8]])w.window(a,b,4.85,6.35,C.frame,[2,1],{lit:.5,bar:.035,sill:.07});for(let a of [.8,7,12.4,16.6])d.window(a,a+2,4.85,6.35,C.frame,[2,1],{lit:.5,bar:.035,sill:.07});for(let a of [4.4,5.6,10])d.slab(a,a+.8,5.5,.62,.4,C.pale)
 band(w,6948.4,6955.6,6.75,1.65,.6);band(d,-.35,d.l,6.75,1.65,.6);lying('shell',[K,d.P(d.l),E,front(T,E).P(10)],8.05,1,C.roof,10);rails([w.P(6955.2,.3),w.P(6948.9,.3)],8.4,.35,C.black)
 let f=street([7297.1,6955],[7296.6,6941.4]),n=front([7296.6,6941.4],[7306.2,6939.8]),m=front([7306.2,6939.8],[7312.7,6932.7]),cream=H.tone(0xe9e4c8),soot=C.dark
 f.pane(6941.4,6955,-.6,3.1,0,cream,8,ONE,'shell');for(let g of [n,m])g.pane(0,g.l,-.6,5,0,C.shade,8,ONE,'shell')
 f.pane(6941.8,6942.5,.6,2.4,.02,C.red,27,[1,1,.09,1]);f.pane(6942.9,6944.2,-.3,2.6,.02,soot,27,[1,1,.05,1]);f.pane(6944.6,6946,.95,2.45,.02,H.tone(0xe6d23a));f.pane(6944.68,6945.92,1.03,2.37,.03,soot);f.words('TASTE',6945.3,1.9,.8,.34,0xe6d23a,.05);f.words('REIMAGINED',6945.3,1.55,1.1,.3,0xe6d23a,.05);f.pane(6946.2,6947.4,-.3,2.6,.02,soot,27,[1,1,.05,1]);f.pane(6947.7,6949,.95,2.45,.02,H.tone(0xe6d23a),27,[1,1,.05,1]);f.pane(6949.3,6954.9,-.3,2.9,.03,soot,27,[4,1,.05,1])
 // the sloping front: its foot stands out over the tables
 {let o=1.15,a=f.P(6940.1,o),b=f.P(6954.6,o),A=f.P(6941,.1),B=f.P(6952.6,.1),G=H.tone(0x74726b);sheet('shell',[[...b,3],[...a,3],[...A,4.95],[...B,4.95]],[f.n[0],f.n[1],.5],G,8);sheet('shell',[[...b,2.78],[...a,2.78],[...a,3],[...b,3]],[f.n[0],f.n[1],0],H.tone(0x6f6e6a));sheet('trim',[[...a,2.78],[...b,2.78],f.P(6955,0).concat(2.78),f.P(6941.4,0).concat(2.78)],[0,0,-1],soot)
  let c=n.P(n.l,o),D=n.P(n.l,.1);sheet('shell',[[...a,3],[...c,3],[...D,4.95],[...A,4.95]],[n.n[0],n.n[1],.5],H.tone(0x605e58),8);sheet('shell',[[...a,2.78],[...c,2.78],[...c,3],[...a,3]],[n.n[0],n.n[1],0],H.tone(0x6f6e6a));sheet('shell',[[...b,2.78],[...f.P(6955,0),2.78],[...f.P(6955,0),3.4],[...b,3]],[0,1,.2],G,13,true);sheet('shell',[[...b,3],[...B,4.95],[...w.P(6955,.02),4.95],[...f.P(6955,0),3.2]],[f.n[0]*.4,.8,.4],G,13,true)
  for(let k=0;k<11;k++){let z=6941.6+k*1.3,p=f.P(z,o+.01),q=f.P(min(6952.6,max(6941,z)),.11);sheet('trim',[[p[0],p[1]-.02,3],[p[0],p[1]+.02,3],[q[0],q[1]+.02,4.95],[q[0],q[1]-.02,4.95]],[f.n[0],f.n[1],.5],C.seam)}
  lying('shell',[f.P(6954,0),f.P(6941,0),n.P(n.l),m.P(m.l),d.P(d.l),K],4.96,1,C.shade,10)
  f.words('STEREO',6941.9,3.6,2.1,.72,0xd6b400,1.06);f.words('EATS',6943.35,3.52,1,.46,0xd6b400,1.06);f.words("JACK'S",6951,4.05,2,.66,0xf6f6f3,.9);f.words('BAGELS',6951.7,3.6,1.9,.6,0xf6f6f3,1.02);n.words('PLATO',2.3,3.66,2.3,.72,0xf6f6f3,1.26)}
 // the corner restaurant, further back
 let r=street([7298.2,6961.7],[7298.1,6955.3]);r.pane(6955.3,6961.7,-.6,2.9,.02,C.frame,27,[5,1,.05,1]);w.pane(6955,6962.3,2.8,4.7,.03,H.tone(0x6b6965),8);w.slab(6956.5,6959.5,2.84,.6,.16,C.black);w.words('NURI',6958,3.12,1.65,.6,0xf6f6f3,.19);for(let z of [6956.85,6959.15])w.f.disc(w.s(z),3.13,.21,.185,H.tone(0xd24a46));w.words('NR',6958.1,3.86,.95,.66,0xc9302c,.12);w.slab(6956.7,6957.7,3.86,.07,.12,H.tone(0xc9302c),13,.1)}
// a low roof over the tables in the lane, with slats of orange wood
function lean(){let f=front(BACK.at(-1),T),q=d=>f.l-d,a=q(17.5),b=q(7.4),o=2.3,g=ground(...f.P((a+b)/2,1));sheet('trim',[[...f.P(a,0),g+3.75],[...f.P(b,0),g+3.75],[...f.P(b,o),g+3.2],[...f.P(a,o),g+3.2]],[f.n[0]*.2,f.n[1]*.2,1],C.dark,12,true);f.slab(a,b,g+3,.2,o+.04,C.shade,13,o-.04);{let e=front(f.P(b-.02,o),f.P(b-.02,.1)),y=g+2.55;for(let [i,j,c] of [[0,e.l-.55,H.tone(0x23294a)],[e.l-.55,e.l,H.tone(0xd24a46)]])e.slab(i,j,y,.46,.06,c,13);e.words('RENEWAL HOUSE',(e.l-.55)/2,y+.23,1.8,.2,0xf6f6f3,.075)}
 for(let k=0;k<=5;k++){let [x,z]=f.P(a+(b-a)*k/5,o-.06),h=ground(x,z);box('trim',x,z,h,3.05+g-h,.09,.09,C.dark,13);solid([x,z],[x,z],.08)}for(let k=0;k<20;k++)if(k%5)f.slab(a+k*.5,a+k*.5+.34,g+.1,2.3,o-.02,H.tone(0xa8653a),21,o-.07)
 for(let k=0;k<7;k++){let [x,z]=f.P(a+.8+k*1.4,o+.45);pillar('trim',x,z,[[.3,ground(x,z)-.1],[.42,ground(x,z)+.5],[.36,ground(x,z)+.95],[.03,ground(x,z)+1.25]],7,H.tone([0x4f7038,0x5d7f43,0x446231][k%3]),18)}}
house(PLAN,4,3.4,()=>{H.Y=gnd(7284.6,6945.7);bow();wing();lean()},[[7313,6960.03,.135,.99]])
}

// ---------------------------------------------------------------- the Movement Lab: pale concrete, its upper floor out over the lane
{
const A=[7287.62,6985.7],B=[7289.35,6972.3],N=[7289.72,6969.3],PLAN=[A,B,[7318,6967.9],[7318,6982.5]],JOINTS=[1.5,1.45,0,0]
house(PLAN,2,5.4,()=>{H.Y=gnd(7280.2,6975.5)
 let u=street(A,N),w=street(A,B),T=10.8,ST=C.steel
 u.pane(6969.3,6985.7,5.05,T,0,C.concrete,26,JOINTS,'shell');w.pane(6972.3,6985.7,-.8,5.05,0,C.concrete,8,ONE,'shell')
 // the windows, between fins of dark steel; white blinds with green letters in all but the last
 for(let [a,b,n,z0,z1,blind] of [[6969.95,6972.35,2,6970.35,6972,1],[6973.05,6982.05,10,6973.05,6982.05,1],[6982.75,6985.4,2,6983.1,6985,0]]){
  u.pane(a,b,6.1,9.1,.015,ST);u.pane(z0,z1,6.15,9.05,.03,blind?H.tone(0xeceee9):C.steel,blind?13:19,blind?ONE:[n,1,.05,.3]);for(let k=0;k<=n;k++){let z=z0+(z1-z0)*k/n;u.slab(z-.065,z+.065,6,3.15,.2,ST)}
  u.slab(z0,z1,7.15,.34,.1,ST);u.slab(z0,z1,8.95,.14,.12,ST);u.slab(z0,z1,8.5,.05,.07,ST);u.slab(a+.05,b-.05,9.7,.06,.03,C.joint);u.slab(a+.05,b-.05,5.55,.06,.03,C.joint)
  if(!blind)for(let [c,d] of [[a,z0-.07],[z1+.07,b]])u.slab(c,d,6.05,3.05,.07,ST,6)}
 'MOVEMENT'.split('').forEach((c,k)=>u.words(c,6974.4+k*.9,7.95,.5,.66,0x7f9f68,.05));'LAB'.split('').forEach((c,k)=>u.words(c,6979.8+k*.9,6.57,.42,.52,0x7f9f68,.05))
 // the shop below: amber glass over white boards, in a dark frame of five by three
 w.pane(6972.95,6982.12,2.8,5,.02,H.tone(0x7d6d3c),13);w.pane(6972.95,6982.12,.1,2.75,.02,H.tone(0xeceae4));for(let k=0;k<=5;k++){let z=6972.95+k*1.834;w.slab(z-.05,z+.05,-.1,5.1,.12,C.dark)}for(let y of [.02,2.7,3.78,4.92])w.slab(6972.95,6982.12,y,.08,.12,C.dark)
 for(let [z,y,a] of [[6975.2,1.55],[6976.6,2.05],[6978.4,1.35],[6980.6,1.5]])w.slab(z-.8,z+.8,y,.2,.035,H.tone(0xc98f45))
 // the door, set back beside a louvre
 {let g=ground(...w.P(6984.2,.3));w.pane(6982.65,6985.68,g-.1,4.98,.005,C.shade,13);w.pane(6982.7,6985.6,3.8,4.95,.05,C.dark,6);w.pane(6982.75,6985.5,g-.05,3.7,.012,H.tone(0x5d5f5e),8);w.pane(6982.9,6984.45,g,2.7,.03,C.black,19,[2,1,.05,.35]);w.slab(6982.9,6984.45,2.7,.42,.1,C.black);w.words('MOVEMENT LAB',6983.68,2.92,1.4,.2,0xe0a08a,.12);w.slab(6982.2,6982.7,2.65,.6,.45,H.tone(0x1f6a4a),13,.1)}
 // the lane: the floor above on a square pier, ribs underneath
 {let n=front(B,PLAN[2]),o=front(N,[7318,6964.9]),far=[7318,6964.9];n.pane(0,n.l,-.8,5.05,0,C.concrete,8,ONE,'shell');o.pane(0,o.l,5.05,T,0,C.concrete,26,JOINTS,'shell');lying('shell',[N,far,PLAN[2],B],5.05,-1,C.shade,8);for(let k=0;k<26;k++){let a=o.P(.4+k*1.1),b=n.P(.4+k*1.1);beam('trim',a,b,4.8,.27,.1,C.shade,13)}
  for(let k=0;k<6;k++){let a=1.4+k*4.5;o.pane(a,a+3.4,6.2,9.2,.02,ST,19,[4,3,.05,.2]);n.pane(a,a+3.6,1.5,4.4,.02,H.tone(0x7d6d3c));n.pane(a,a+3.6,.1,1.5,.02,H.tone(0xeceae4));for(let y of [.04,1.46,2.95,4.36])n.slab(a,a+3.6,y,.08,.08,C.dark);for(let d of [0,1.2,2.4,3.6])n.slab(a+d-.04,a+d+.04,.04,4.4,.08,C.dark)}box('shell',7289.6,6972.6,ground(7289.6,6972.6)-.3,5.4,.62,.62,C.pale);solid([7289.6,6972.6],[7289.6,6972.6],.4);wall('shell',[7318,6982.5],A,-.8,T,C.concrete,8)}
 lying('shell',[A,N,[7318,6964.9],[7318,6982.5]],T-.12,1,C.roof,10)})
}

// ---------------------------------------------------------------- the showrooms: glass under a black band, an orange frame round the floor above, and a tall white wall over that. The way in to
// the cars on the roof is at the north end, the goods entrance in a deep recess at the south end. The front is slightly round
{
const F=[[7288.9,7017.05],[7288.1,7010.4],[7287.72,7004.4],[7287.5,6998],[7287.45,6992.6],[7287.6,6985.72]],[SW,,,,NW,NN]=F,E1=[7319,7012.5],E0=[7317.2,6988.6],TOP=14.2,DECK=8
const PLAN=[SW,[7288.55,7016.15],[7294.4,7015.2],[7293.4,7009.9],...F.slice(1,4),[7287.45,6992.85],[7292.6,6992.2],[7291.8,6986.3],[7287.6,6986.7],NN,[7330.5,6980.7],[7332.6,7011.1],E1]
function face_(f){
 let W=C.white,BL=C.black,O=C.orange,CR=C.cream,LINE=H.tone(0xa5a6a4)
 // white walls, and the orange boards in front of them
 f.pane(6992.6,7017.05,9.9,TOP,0,W,8,ONE,'shell');f.pane(7010.3,7017.05,5.22,9.9,0,W,8,ONE,'shell');f.pane(6985.72,7010.3,5.3,6.2,0,W,8,ONE,'shell');for(let [y,a] of [[10.9,7010.9],[9.92,7010.9],[5.66,7011.2]])f.slab(a,7017,y,.04,.012,LINE)
 for(let [a,b,y,Y] of [[6985.72,7010.75,5.32,6.2],[6985.72,6986.15,6.2,10.1],[6992.6,6993.3,6.2,9.95],[7010.2,7010.75,6.2,9.95],[6985.72,6992.6,10.05,10.27],[6992.6,7010.75,9.9,11.72]])f.slab(a,b,y,Y-y,.18,O,13,0,'shell')
 for(let [a,b,y,Y] of [[6986.05,6992.7,6.14,10.12],[6993.2,7010.3,6.08,9.98]]){f.slab(a,b,y,.13,.44,H.tone(0xe6e58e),13,-.1);f.slab(a,b,Y-.13,.13,.44,CR,13,-.1);f.slab(a,a+.13,y,Y-y,.44,CR,13,-.1);f.slab(b-.13,b,y,Y-y,.44,CR,13,-.1)}
 f.words('ICAUR',6998.6,10.85,6.2,1.15,0xf6f6f3,.3)
 // behind the first frame, a covered end of the deck
 {let w=f.at(6990),i=(z,o)=>w.P(z,-o);w.pane(6986.1,6992.6,6.2,9.2,-2.2,H.tone(0x5c5a60),8);wall('trim',i(6992.55,0),i(6992.55,2.2),6.2,10,H.tone(0xd9d6d0));wall('trim',i(6986.15,2.2),i(6986.15,0),6.2,10,H.tone(0xc9c5bf));lying('trim',[i(6986.1,0),i(6992.6,0),i(6992.6,2.2),i(6986.1,2.2)],6.22,1,C.shade)
  sheet('trim',[[...i(6986.1,.05),10],[...i(6992.6,.05),10],[...i(6992.6,2.2),9],[...i(6986.1,2.2),9]],[w.n[0],w.n[1],-2.2],W,21,true);for(let k=0;k<22;k++){let z=6986.3+k*.29;beam('trim',i(z,.1),i(z,2.1),9.35,.08,.07,W)}
  w.slab(6987.5,6990.6,7.35,1.35,-2.1,BL);w.words('SMG',6989.05,8.02,2.6,1,0xf4f4f2,-2.04);w.slab(6986.2,6992.5,7.12,.05,-.35,C.steel,13,-.4);w.pane(6986.2,6992.5,6.27,7.12,-.38,C.steel,17,ONE,'rail')
  sheet('trim',[[...i(6986.2,.1),6.3],[...i(6987.9,.1),6.3],[...i(6987.3,.1),6.85],[...i(6986.2,.1),7.9]],[w.n[0],w.n[1],0],C.blue)}
 // behind the second, a balcony in front of the upper showroom
 f.pane(6993.3,7010.2,6.2,10.4,-1.35,BL,27,[3,1,.03,4]);for(let z of [6995.7,7004.15,7009.75])f.slab(z-.19,z+.19,6.2,4.2,-.95,W,13,-1.33);for(let k=0;k<=8;k++)f.slab(6993.4+k*2.08-.03,6993.4+k*2.08+.03,6.2,4.2,-1.28,C.steel,13,-1.35);for(let y of [9.25,9.8])f.slab(6993.3,7010.2,y,.07,-1.28,C.steel,13,-1.35)
 f.slab(6993.3,7010.2,7.72,.06,-.4,W,13,-.46);f.slab(6993.3,7010.2,6.42,.05,-.4,W,13,-.45);for(let k=0;k<=16;k++)f.slab(6993.4+k*1.045-.03,6993.4+k*1.045+.03,6.2,1.55,k%2?-.42:-.38,W,13,-.47)
 for(let [z,d] of [[6993.32,1],[7010.18,-1]]){let a=f.P(z,0),b=f.P(z,-1.35);wall('trim',...(d>0?[b,a]:[a,b]),6.2,10.4,H.tone(0xe2dcd4))}
 {let edge=[...[7010.2,7004.4,6998,6993.3].map(z=>f.P(z,0)),...[6993.3,6998,7004.4,7010.2].map(z=>f.P(z,-1.35))];lying('trim',edge,6.21,1,C.shade);lying('trim',edge,10.38,-1,W)}
 // the beam over the way in, and the black band over the glass
 f.slab(6985.72,6993.55,3.95,1.38,.1,W,13,0,'shell');f.words('SERVICE',6989.1,4.34,1.25,.24,0x2c2e30,.13);f.words('LAMBORGHINI',6989.1,4.85,2,.26,0xb99a4a,.13)
 f.slab(6993.55,7010.42,3.93,1.4,.14,BL,13,0,'shell');for(let z=6994.7;z<7010;z+=1.2)f.slab(z-.008,z+.008,3.95,1.37,.15,H.tone(0x54585c));f.words('LAMBORGHINI',7002.5,4.62,3.4,.4,0xc9a94e,.18)
 // the showroom, between white posts
 for(let [a,b] of [[6992.85,6998],[6998,7004.4],[7004.4,7010.35]])f.pane(a,b,.28,3.95,0,C.pale,27,[1,1,.01,4]);for(let z of [6993.3,6995.95,7003,7008.35])f.slab(z-.2,z+.2,.28,3.67,.03,C.pale)
 for(let z of [6992.9,6993.72,6995.4,6997.2,6999,7000.8,7001.62,7003.4,7004.02,7005.8,7007.55,7009,7010.3])f.slab(z-.055,z+.055,.1,3.85,.17,H.tone(0xc9c6bd));f.slab(7002.46,7002.54,.28,2.8,.08,H.tone(0xc9c6bd));f.slab(6992.85,7010.35,3.05,.1,.12,H.tone(0xc9c6bd));f.slab(6992.85,7010.35,-.7,.98,.13,C.shade,8)}
function mouths(f){
 let D=H.tone(0x2c2b2d),PLASTER=H.tone(0xb9b5ac),COLD=H.tone(0xc6c3bb)
 // up to the deck
 {let a=PLAN[7],b=PLAN[8],c=PLAN[9],d=PLAN[10];wall('trim',a,b,-.8,4,COLD);wall('trim',c,d,-.8,4,COLD,26,[1.6,0,0,0]);wall('trim',b,c,-.8,3.55,D);wall('trim',b,c,3.55,4,C.shade,6,ONE,.05);lying('trim',[a,b,c,d],3.96,-1,C.pale)
  f.pane(6985.72,6986.7,-.8,3.95,0,C.pale,8,ONE,'shell');let e=(t,o)=>{let m=at(c,b,t);return [m[0]-o,m[1]+o*.1]},g=ground(...e(.5,.6));beam('trim',e(.1,.6),e(.55,.6),g+1,.07,.06,C.white,13);beam('trim',e(.62,.6),e(.95,.6),g+1,.07,.06,C.white,13);box('trim',...e(.94,.6),g-.1,1.17,.12,.12,C.white,13);box('trim',...e(.07,.6),g-.1,1.15,.3,.3,C.yellow,13);solid(e(.05,.6),e(.95,.6))
  let p=[7289.6,6989],y=ground(...p);pillar('trim',...p,[[.11,y-.1],[.11,y+.45],[.115,y+.45],[.115,y+.6],[.11,y+.6],[.11,y+1.1],[.01,y+1.12]],8,[C.white,C.orange,C.white,C.white,C.white,C.white]);solid(p)}
 // the goods entrance: a glass door and grey plaster on the left, a roller door at the back
 {let a=SW,b=PLAN[1],c=PLAN[2],d=PLAN[3],e=F[1],m=at(e,d,.62),top=5.22;f.pane(7016.15,7017.05,-.8,top,0,C.white,8,ONE,'shell');wall('trim',b,c,-.8,top,COLD);for(let [q,w] of [[.25,1.1],[.52,1.3]]){let i=at(b,c,q),j=at(b,c,q+w/6);wall('trim',i,j,.1,2.2,H.tone(0x6b6d6c),26,[.5,.5,0,0],.02)}
  wall('trim',c,d,-.8,top,H.tone(0x8a8c88),8);{let w=front(c,d),g=ground(...w.P(w.l/2,.4));w.pane(.15,w.l-.1,g-.1,4.2,.04,H.tone(0xa2a5a3),6);w.pane(.15,w.l-.1,4.2,5.15,.04,H.tone(0x6e716f),6);w.slab(.05,.2,g-.1,5.2,.12,C.shade);w.slab(w.l-.15,w.l,g-.1,5.2,.12,C.shade)}
  let g=front(d,e);g.pane(0,g.l,3.95,top,.02,PLASTER,8);g.pane(0,g.l*.38,-.8,3.95,.02,PLASTER,8);g.pane(g.l*.38,g.l,.12,3.95,.02,C.white,27,[4,1,.05,4]);g.pane(g.l*.38,g.l,-.8,.12,.03,C.shade);for(let q of [.4,.7,.985])g.slab(g.l*q-.05,g.l*q+.05,0,3.95,.1,C.white);g.slab(g.l*.38,g.l,3.05,.09,.08,C.white)
  lying('trim',[b,c,d,e],top,-1,C.shade,8);for(let t of [.3,.75])beam('trim',at(at(e,d,.3),at(b,c,.3),t),at(at(e,d,.52),at(b,c,.52),t),top-.09,.07,.22,H.tone(0xf4f2ea),13)
  for(let p of [[7289.7,7013.15],[7292,7012.75]]){let y=ground(...p);box('trim',...p,y-.05,.24,.34,.34,C.yellow,13);for(let [k,c] of [[.2,C.black],[.42,C.yellow],[.64,C.black],[.86,C.yellow]])box('trim',...p,y+k-.02,.22,.12,.12,c,13);solid(p)}}}
house(PLAN,3,4.6,()=>{H.Y=gnd(7277.66,6995.27)
 let f=bent(F);face_(f);mouths(f)
 // the other sides, the roofs, and the stair and plant rooms over the front
 let s=front(E1,SW);s.pane(0,s.l,-1,TOP,0,C.white,8,ONE,'shell');for(let y of [9.92,11.2])s.slab(s.l-16,s.l,y,.04,.012,H.tone(0xa5a6a4));wall('shell',E0,E1,DECK,TOP,C.white,8);wall('shell',NW,E0,DECK,TOP,C.white,8);lying('shell',[...F.slice(0,5),E0,E1],TOP-.25,1,H.tone(0xd9dbda),10)
 let R=[PLAN[12],PLAN[13],E1,E0,[7297.6,6991.4],[7297,6984.3]];lying('shell',R,DECK,1,C.roof,10);wall('shell',[7297,6984.3],PLAN[12],-1,DECK+1.1,C.pale,8);wall('shell',PLAN[12],PLAN[13],-1,DECK+1.1,C.pale,8);wall('shell',PLAN[13],E1,-1,DECK+1.1,C.pale,8);wall('trim',PLAN[12],[7297,6984.3],DECK,DECK+1.1,C.shade,8);wall('trim',PLAN[13],PLAN[12],DECK,DECK+1.1,C.shade,8);wall('trim',E1,PLAN[13],DECK,DECK+1.1,C.shade,8)
 let P=[[7290.95,6992.6],[7289.65,6981.9],[7296.8,6981],[7297.8,6991.7]],w=street(P[0],P[1]);pairs(P).forEach(([p,q])=>wall('shell',p,q,DECK,13.95,C.white,8));lying('shell',P,13.9,1,C.roof,10);w.pane(6982.2,6985.2,10.9,13.7,.02,C.dark,13);for(let k=0;k<12;k++)w.slab(6982.35+k*.25,6982.41+k*.25,10.9,2.8,.09,C.white);w.slab(6981.95,6985.3,13.7,.12,.1,C.white)
 lying('shell',[P[0],NW,NN,[7289.9,6985.4]],10.24,1,C.shade,10)})
}

// ---------------------------------------------------------------- the corner of Vineyard Road: coffee shops under a pink edge and one of dark glazed bricks, a way through under a glass barrel, and
// grey offices with a tall window and a big board behind them
{
const N0=[7288.55,7017.1],N1=[7289.44,7023.82],W0=[7290.26,7024.5],W1=[7292.33,7024.05],W2=[7292.33,7025.77],P0=[7289.96,7026.63],P1=[7290.3,7029.1],B1=[7290.5,7032.23],B2=[7292.4,7034.05],B3=[7295.42,7036.46],B4=[7297.5,7036.9]
const PLAN=[B4,B3,B2,B1,P1,P0,W2,W1,W0,N1,N0,[7304.2,7014.8],[7305.4,7034.3],[7297.5,7035.4]],EDGE=2.92,RIM=3.65
function poke(){
 let w=street(N1,N0),PK=C.pink,BL=C.black,i=(z,o)=>w.P(z,-o);w.pane(7017.1,7017.5,-.6,EDGE,0,PK,8);wall('trim',i(7017.5,.5),i(7017.5,0),-.6,EDGE,H.tone(0xc79d94),8);wall('trim',i(7018.65,0),i(7018.65,.5),-.6,EDGE,C.shade,8);w.pane(7017.5,7018.65,-.6,EDGE,-.5,H.tone(0x9a958f),21)
 w.pane(7018.65,7019.52,-.6,EDGE,0,H.tone(0xd3cdc4),8);w.slab(7018.77,7019.41,1.3,.84,.06,BL);w.pane(7018.83,7019.35,1.36,2.08,.07,H.tone(0xd79ac6))
 {let m=7020.46,f=w.f,s=w.s(m);w.pane(7019.52,7021.41,-.4,EDGE,-.06,BL,27,[2,1,.04,1]);f.hoop(s,1.72,.84,.97,.03,0,PI,BL);for(let d of [-1,1])f.slab(s+d*.905-.065,s+d*.905+.065,-.2,1.94,.03,BL,13,-.06);f.slab(s-.04,s+.04,-.2,2.85,.03,BL,13,-.06);w.slab(7019.52,7021.41,2.66,.05,.02,BL,13,-.06)}
 w.pane(7021.41,7023.82,-.6,EDGE,0,C.wood,21);{let f=w.f,s=w.s(7022.55);f.disc(s,1.58,.87,.03,BL,27,[1,1,.01,1]);f.hoop(s,1.58,.85,.96,.07,0,2*PI,BL);w.slab(7021.75,7023.4,1.02,.05,.42,BL);for(let z of [7021.9,7023.25])w.slab(z-.02,z+.02,0,1.02,.36,BL,13,.32)}
 let t=front(W0,N1),TILE=C.glazed,SQ=[.13,.13,0,0];t.pane(0,t.l,-.6,EDGE,0,TILE,26,SQ);wall('trim',W1,W0,-.6,EDGE,TILE,26,SQ)
 {let d=street(W2,W1);d.pane(W1[1],W2[1],2.32,EDGE,0,BL);d.words('12  VINEYARD CENTRE',(W1[1]+W2[1])/2,2.64,1.5,.24,0xd6d8d8,.04);d.pane(W1[1],W2[1],-.4,2.32,0,BL,19,[2,1,.07,.3]);for(let k of [-.07,.07])d.slab(7024.91+k-.015,7024.91+k+.015,.8,.75,.06,C.shade)}
 {let e=front(P0,W2);e.pane(0,e.l,-.6,EDGE,0,TILE,26,SQ);e.slab(.08,.72,.2,.95,.02,BL);e.slab(.14,.66,.26,.83,.03,H.tone(0x101113))}street(P1,P0).pane(P0[1],P1[1],-.6,EDGE,0,TILE,26,SQ)}
function espresso(){
 let CR=H.tone(0xe3dfd0);for(let [p,q,n] of [[B1,P1,5],[B2,B1,3]]){let f=front(p,q),l=f.l;f.pane(0,l,-.6,.34,.02,CR,8);f.pane(0,l,.34,1,0,CR,27,[2,1,.03,1]);f.slab(-.12,l+.05,.97,.06,.42,CR);f.pane(0,l,1.03,2.36,0,CR,27,[n,1,.055,1]);for(let k=0;k<=n;k++)f.slab(l*k/n-.03,l*k/n+.03,1.03,1.35,.05,CR);f.slab(0,l,2.34,.12,.06,CR);f.pane(0,l,2.44,EDGE,0,CR,27,[2,1,.05,1]);f.slab(l-.06,l+.06,-.4,3.35,.06,CR);f.slab(-.06,.06,-.4,3.35,.06,CR)
  for(let k=0;k<n+1;k++){let [x,z]=f.P(l*(k+.5)/(n+1),.62+.05*(k%2)),g=ground(x,z);pillar('trim',x,z,[[.17,g+.68],[.17,g+.74],[.01,g+.75]],8,C.black);for(let [i,j] of [[-.13,-.13],[.13,-.13],[.13,.13],[-.13,.13]])box('trim',x+i,z+j,g,.7,.03,.03,C.black,13);for(let s of [-1,1]){box('trim',x+s*.13,z,g+.26,.025,.025,.26,C.black,13);box('trim',x,z+s*.13,g+.26,.025,.26,.025,C.black,13)}}}
 {let f=front(B3,B2),l=f.l;f.pane(0,l,-.5,2.4,0,CR,27,[5,1,.05,1]);f.pane(0,l,2.44,EDGE,0,CR,27,[4,1,.05,1]);f.slab(0,l,2.34,.12,.06,CR);f.pane(1.25,2.55,-.4,2.34,.02,C.black,27,[1,1,.01,1]);for(let s of [1.22,2.58,l-.05,.05])f.slab(s-.05,s+.05,-.4,2.8,.07,CR);let a=f.P(2.55,.05),b=f.P(3,.95);wall('trim',a,b,-.2,2.3,CR,19,[1,1,.1,.6]);wall('trim',b,a,-.2,2.3,CR,19,[1,1,.1,.6])}
 front(B4,B3).pane(0,2.13,-.6,EDGE,0,C.grey,8)}
// the edge of the roof over the pavement
function edges(){
 let A=[7287.1,7017.1],B=[7287.35,7022.25],B_=[7287.62,7022.35],D=[7287.8,7024.35],E=[7288.2,7026.5],G=[7288.28,7028.9],G_=[7288.2,7029.02],K=[7288.62,7033.2],M=[7294.9,7038.5],Q=[7296.4,7036.8],BR=H.tone(0x26292b),GL=[2,1,1,1]
 lying('shell',[A,B,B_,D,E,G,G_,K,M,Q,B3,B2,B1,P1,P0,W2,W1,W0,N1,N0],EDGE,-1,C.shade,8);lying('shell',[A,B,B_,D,[7290.6,7024],[7288.9,7017.1]],RIM-.02,1,C.cap,10);lying('shell',[E,G,G_,K,M,Q,[7295.6,7036.6],[7290.8,7032.2],[7290.7,7026.2]],RIM-.02,1,C.cap,10)
 for(let [p,q] of [[B,A],[B_,B],[D,B_],[G,E]])wall('shell',p,q,EDGE,RIM,C.pink,8);wall('shell',A,N0,EDGE,RIM,C.pink,8);wall('trim',G_,G,EDGE,RIM,C.dark);for(let [p,q] of [[K,G_],[M,K],[Q,M]])wall('shell',p,q,EDGE,RIM,BR,20,GL)
 street(B,A).words('THE POKE CO',7019.9,3.29,2.5,.42,0x2e2320,.05);{let f=front(M,K);f.slab(1.6,4.95,2.9,.76,.1,C.black);f.words('SHIFT ESPRESSO BAR',3.27,3.27,2.9,.32,0xf4f4f2,.13)}
 // the glass barrel
 {let f=street(E,D).f,c=f.l/2,r=1.08,y0=3,y1=3.58,n=9,line=[[c+r,y0],...Array.from({length:n+1},(_,i)=>[c+r*cos(PI*i/n),y1+r*sin(PI*i/n)]),[c-r,y0]],Z=(s,y,o)=>{let [x,z]=f.P(s,o),N=[x,H.Y+y,z];return N}
  CITY.mason.face('trim',line.map(([s,y])=>Z(s,y,.02)),[f.n[0],0,f.n[1]],H.tone(0x2c2723),13);for(let d of [-.54,0,.54])f.slab(c+d-.035,c+d+.035,y0,y1-y0+Math.sqrt(r*r-d*d),.06,C.white,13,.01);f.slab(c-r-.05,c+r+.05,y0-.06,.09,.08,C.white,13,-.1)
  pairs(line,false).forEach(([[a,y],[b,Y]],i)=>{let n_=[f.n[1]*0,0],m=[(a+b)/2-c,(y+Y)/2-y1],up=max(0,m[1]),d=[-f.n[1],f.n[0]];for(let k=0;k<3;k++)sheet('trim',[[...f.P(a,-k),y],[...f.P(b,-k),Y],[...f.P(b,-k-1),Y],[...f.P(a,-k-1),y]],[d[0]*m[0]*-1,d[1]*m[0]*-1,up+.01],H.tone(0x2f4a70),13);for(let k of [0,1,2,3])sheet('trim',[[...f.P(a+(a-c)*.02,-k),y+.02],[...f.P(b+(b-c)*.02,-k),Y+.02],[...f.P(b+(b-c)*.02,-k-.06),Y+.02],[...f.P(a+(a-c)*.02,-k-.06),y+.02]],[d[0]*m[0]*-1,d[1]*m[0]*-1,up+.01],C.shade)})}
 // the dark band above it, leaning back a little
 let low=[[7288.8,7017.1],[7290.45,7025.5],[7290.72,7032.3],[7295.7,7036.75],[7297.5,7037]],top=[[7288.95,7017.1],[7290.65,7025.5],[7290.95,7032.15],[7295.85,7036.5],[7297.5,7036.75]],V=(p,y)=>[...p,y];for(let k=0;k<4;k++){let [p,q]=[low[k],low[k+1]],n=[p[1]-q[1],q[0]-p[0]];sheet('shell',[V(p,RIM-.1),V(q,RIM-.1),V(top[k+1],4.92),V(top[k],4.92)],[n[0],n[1],.2],C.cap,8)}
 lying('shell',[...top,[7297.5,7035.4],[7305.4,7034.3],[7304.2,7014.8]],4.9,1,C.cap,10)}
function offices(){
 let G=C.grey,X=7304.4,pane=H.tone(0xaeb3b2)
 // the low part with the board of an estate agent
 {let w=street([7296.3,7020.8],[7296.3,7016]);w.pane(7016,7020.8,4.8,11.9,0,H.tone(0x6d757b),8,ONE,'shell');lying('shell',[[7296.3,7016],[7296.3,7020.8],[X,7019.8],[X,7014.8]],11.85,1,C.cap,10);wall('shell',[7296.3,7016],[X,7014.8],4.8,11.9,G,8);w.slab(7017.85,7020.5,8.95,2.25,.08,H.tone(0x1d2740));w.words('SPIRE',7019.3,10.5,1.6,.55,0xf4f4f2,.11);w.slab(7018,7020.3,9.85,.04,.1,H.tone(0xd9c84a))}
 // the tower: its head stands out over the window
 {let w=street([7297.1,7026.05],[7296.6,7020.55]),a=7021.2,b=7025.4,T=17.5,sides=(p,q)=>wall('shell',p,q,4.8,T,G,8);w.pane(7020.55,a,4.8,T,0,G,8,ONE,'shell');w.pane(b,7026.05,4.8,T,0,G,8,ONE,'shell');w.pane(a,b,15.6,T,0,G,8,ONE,'shell');w.pane(a,b,4.8,15.6,-.2,C.dark,19,[5,1,.02,.25]);for(let y of [12.5,9.5,6.5])w.slab(a,b,y,.4,-.14,H.tone(0x8f979b),13,-.2)
  for(let k=0;k<=5;k++)w.slab(a+k*.84-.035,a+k*.84+.035,4.8,10.8,.02,pane,13,-.2);for(let y of [15.5,12.9,12.45,11.45,9.9,9.45,8.2,6.9,6.45,5.3])w.slab(a,b,y,.05,-.08,pane,13,-.2)
  for(let [p,q,y] of [[7020.4,7021.12,13.15],[7025.42,7026.12,13],[7020.4,7026.12,15.75]])w.slab(p,q,y,T-y,.42,G,8,-.05,'shell');sides(w.P(7020.55),[X,7019.6]);sides([X,7025],w.P(7026.05));wall('shell',[X,7019.6],[X,7025],4.8,T,G,8);lying('shell',[w.P(7020.4,.42),w.P(7026.12,.42),[X,7025],[X,7019.6]],T-.02,1,C.cap,10)}
 // beside it three slots of windows and grey panels
 {let w=street([7297.66,7031.5],[7297.05,7026.05]),T=14,slots=[[7026.5,7027.55],[7027.9,7028.98],[7029.37,7030.45]],piers=[7026.05,...slots.flat(),7031.5];for(let k=0;k<8;k+=2)w.slab(piers[k],piers[k+1],4.8,T-4.8,0,G,8,-.25,'shell');w.slab(7026.05,7031.5,13.1,T-13.1,0,G,8,-.25,'shell');w.pane(7026.3,7031,4.8,13.1,-.2,H.tone(0x737a80),8)
  for(let [a,b] of slots){w.pane(a,b,12.86,13.1,-.17,C.dark,6);for(let y of [11.15,7.95,4.85])w.pane(a,b,y,y+1.66,-.16,C.steel,19,[1,1,.04,.25]);for(let y of [12.42,9.2,6.1])w.slab(a,b,y,.05,-.12,C.steel,13,-.17);for(let y of [11.05,9.6,7.85,6.5])w.slab(a,b,y,.06,-.1,pane,13,-.2)}
  wall('shell',[7305.3,7030.4],w.P(7031.5),4.8,T,G,8);wall('shell',[X,7025],[7305.3,7030.4],4.8,T,G,8);lying('shell',[w.P(7026.05),w.P(7031.5),[7305.3,7030.4],[X,7025]],T-.02,1,C.cap,10)
  // the board, on a dark frame that shows at its side
  let v=street([7297.06,7032.2],[7296.94,7031.12]),m=street([7297.5,7036.1],[7297.06,7032.2]);v.pane(7031.12,7032.2,4.9,10.95,-.1,C.black);for(let k=0;k<11;k++)v.slab(7031.12,7032.2,5.05+k*.54,.2,.14,C.steel,13,-.1);m.slab(7032.2,7036.1,4.9,6.05,.1,C.black,13,-.3,'shell')
  m.pane(7032.28,7036.02,7.6,10.87,.11,H.tone(0x8fb4cf));m.pane(7032.28,7036.02,5,7.6,.11,H.tone(0x6f7a4a),18);let q=(z,y)=>[...m.P(z,.12),y];for(let [p,c] of [[[[7032.28,7.6],[7036.02,7.6],[7036.02,8.5],[7032.28,8.2]],0x4f5f6d],[[[7033,8.1],[7035.4,8.1],[7035.1,9.35],[7033.4,9.35]],0x5d6f7e]])sheet('trim',p.map(e=>q(...e)),[m.n[0],m.n[1],0],H.tone(c));m.words('SEE THE CAPE',7034.15,10.15,3,.5,0xf6f6f3,.14);m.words('FROM THE TOP',7034.15,5.6,2.8,.4,0xf6f6f3,.14)}}
house(PLAN,1,5,()=>{H.Y=gnd(7281.78,7027.87);poke();espresso();edges();offices()})
}
}
