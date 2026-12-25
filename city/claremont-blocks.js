'use strict'
// Buildings on Main Road in Claremont that are drawn piece by piece, each read off Street View of August 2025 to
// October 2026 and off aerial pictures by eye. The pictures were only looked at, and the names are plain lettering.
//
// blocks.<name> has the outline of its walls as [s, d], metres along the road and from its middle as in claremont-main.js,
// and draw(), which builds it. claremont-main.js puts it in the place of the building of the map: {hand:'<name>'}.
{
const {PI,cos,sin,max,round}=Math
const {grid,at3,ahead,aside,up,face,box_,opening,look,mass,gable,bar,level}=CITY.mason
const tone=h=>seen(h).getHex() // a colour as it is in a picture
const C=CITY.claremont??={},blocks=C.blocks={}
// a grid at a place on the road: a runs along it with the building ahead of whoever looks at it from the road, b into the
// building. On the railway side a runs north, on the mountain side it runs south
const front=(s,d)=>{let way=d<0?-1:1,[x,z]=C.spot(s-2,d),[u,v]=C.spot(s+2,d),[X,Z]=C.spot(s,d);return grid(X,Z,(u-x)*way,(v-z)*way)}
const highest=(f,...q)=>max(...q.map(p=>gnd(...f.at(...p))))
const text=(f,a,b,y,Y,words,w,h,colour)=>{let [x,z]=f.at(a,b);C.lettering(words,x,Y+y,z,w,h,f.uz,-f.ux,colour)}
// a post that stands on the ground and reaches up to y
const post=(f,a,b,Y,y,w,colour)=>{let [x,z]=f.at(a,b),foot=gnd(x,z)-Y-.1;box_('trim',f,a,b,foot,w,y-foot,w,colour);furniture.push([x,z,x,z,w/2,false])}
// white stones up the corner of a wall, long and short by turns
const quoins=(g,a,y0,y1,colour)=>{for(let y=y0,i=0;y<y1-.2;y+=.44,i++)box_('trim',g,a+(a<0?1:-1)*(i%2?.13:.21),-.03,y,i%2?.26:.42,.36,.1,colour)}
// a roof surface from the line b0 at height y0 to the line b1 at height y1, with its underside
const slope=(f,a0,a1,b0,y0,b1,y1,colour,under)=>{let s=b1>b0?1:-1,p=[at3(f,a0,b0,y0),at3(f,a1,b0,y0),at3(f,a1,b1,y1),at3(f,a0,b1,y1)],n=ahead(f,-s).map(v=>v*(y1-y0));n[1]=Math.abs(b1-b0);face('shell',p,n,colour,21);face('trim',p.map(q=>[q[0],q[1]-.08,q[2]]),n.map(v=>-v),under)}

// ================================================================ the Blue Whistle at Vineyard Road's southern neighbour, s 301 to 314: a dark old shop with a veranda over the
// pavement. Fluted columns carry a balcony with a panelled front, and a grey iron roof comes down over it between two gables
blocks.blueWhistle={plan:[[300.7,-9.2],[314.3,-9.2],[314.3,-24.6],[300.7,-24.6]],draw(){
 let f=front(307.5,-9.2),A=6.8,B=15.4,Y=highest(f,[-A,-2],[0,-2],[A,-2],[-A,0],[A,0]),DARK=tone(0x4b4d52),INK=tone(0x26282c),PALE=tone(0xe4e2dc),IRON=tone(0xb4b7b8),EAVE=8.3,FLOOR=4
 level(Y)
 mass(f,-A,A,0,7.8,-2,EAVE,DARK,{top:null,sides:[0,1]})
 for(let [a,side] of [[-A,2],[A,3]]){let g=look(f,a,3.9,side);gable(g,7.8,-2,EAVE,2,.35,DARK,8,PALE);quoins(g,side===2?-3.9:3.9,0,EAVE,PALE);opening(...g.at(0,0),EAVE+.1,.5,1.1,g.uz,-g.ux,PALE,{nxw:1,nyw:4,bar:0xb9bcbd,rim:.1})}
 for(let s of [-1,1])quoins(f,s*A,0,FLOOR-.7,PALE)
 slope(f,-A,A,-3.15,6.85,3.9,EAVE+2,IRON,INK);slope(f,-A,A,8.1,EAVE-.1,3.9,EAVE+2,IRON,INK)
 // the wing behind is lower, and its ridge runs away from the road
 let W=6.7,R=2.4;mass(f,-A,A,7.8,B,-2,W,DARK,{top:null,sides:[2,3]});gable(look(f,0,B,1),A*2,-2,W,R,.3,DARK,8,PALE)
 for(let s of [-1,1]){face('shell',[at3(f,s*(A+.2),7.8,W-.05),at3(f,s*(A+.2),B-.2,W-.05),at3(f,0,B-.2,W+R),at3(f,0,7.8,W+R)],[f.ux*s*R,A,f.uz*s*R],IRON,21);box_('trim',f,s*(A+.12),(7.8+B)/2,W-.2,.16,.16,B-7.8,PALE)}
 // the side towards the lane: a shop window between white stones, three windows upstairs, a door under a black hood
 {let g=look(f,-A,0,2),at=b=>g.at(-b,0),N=[g.uz,-g.ux];opening(...at(1.9),.5,2.2,2.7,...N,INK,{round:false,nxw:2,nyw:2,bar:INK,rim:.12});quoins(g,-3.6,0,3.4,PALE)
  for(let b of [8.6,11.2,13.4])opening(...at(b),4.6,.85,1.75,...N,PALE,{round:false,nxw:1,nyw:2,bar:PALE,rim:.13})
  opening(...at(13.6),0,1,2.2,...N,INK,{round:false,glass:false,dark:0x5a2220,rim:.1});let P=(t,o)=>at3(g,-13.6+t*.75,-.05-.8*sin(o),2.35+.55*cos(o));for(let i=0;i<4;i++){let u=i*PI/8,v=u+PI/8;face('trim',[P(-1,u),P(1,u),P(1,v),P(-1,v)],[g.uz*sin(u+.2),cos(u+.2),-g.ux*sin(u+.2)],0x17181a,13);face('trim',[P(-1,u),P(1,u),P(1,v),P(-1,v)],[-g.uz*sin(u+.2),-cos(u+.2),g.ux*sin(u+.2)],0x17181a,13)}}
 // the side towards the forecourt: the way into the bar
 {let g=look(f,A,0,3),N=[g.uz,-g.ux];opening(...g.at(1.7,0),0,2,2.55,...N,INK,{round:false,nxw:2,nyw:2,bar:INK,rim:.16});box_('trim',g,1.7,-.1,2.72,2.4,.72,.2,0x101114);text(g,1.7,-.22,3.08,Y,'BLUE WHISTLE',2,.36,0xbfe3ff);box_('trim',g,1.5,-.12,3.75,1.3,.95,.2,PALE);text(g,1.5,-.24,4.22,Y,'SLOTS',1,.42,0xc4343a)}
 // the shop under the veranda: dark windows from the floor to the beam, bright posters in the two on the left
 for(let i=0;i<4;i++){let a=5-i*3.3,X=f.at(a,0);opening(...X,.35,2.75,2.75,f.uz,-f.ux,INK,{round:false,nxw:3,nyw:1,bar:INK,rim:.14});box_('trim',f,a,-.11,2.7,2.75,.4,.05,0x17181b);text(f,a,-.15,2.9,Y,i%2?'BLUE WHISTLE':'THE BLUE WHISTLE',2.3,.24,0xe6e2d6)
  if(i<2)for(let j=0;j<3;j++)box_('trim',f,a+.92-j*.92,-.11,.45,.84,1.1,.03,[0xd9b23a,0xc9584a,0xe58a9a,0x4a9a78,0xd8d2c0,0xc24a86][i*3+j])}
 // the veranda: columns that stand on the pavement and carry the balcony
 let E=-2.72,S=[6.5,2.55,-1.4,-5.35],flutes=(a,b,y0,y1,w)=>{for(let [u,v] of [[0,-1],[1,0],[-1,0],[0,1]])for(let j=-1;j<2;j++)box_('trim',f,a+(u?u*w/2:j*w*.29),b+(v?v*w/2:j*w*.29),y0,u?.03:.05,y1-y0,u?.05:.03,PALE)}
 for(let a of S){post(f,a,E,Y,3.35,.42,DARK);flutes(a,E,1.35,3,.42);for(let [y,h,w] of [[1.2,.1,.5],[3.05,.1,.5],[3.2,.14,.58]])box_('trim',f,a,E,y,w,h,w,PALE)
  box_('trim',f,a,E,FLOOR-.7,.42,1.65,.46,DARK);box_('trim',f,a,E,4.95,.34,1.6,.34,DARK);flutes(a,E,5.05,6.2,.34);for(let [y,h,w] of [[4.93,.09,.46],[6.25,.09,.42],[6.4,.12,.5]])box_('trim',f,a,E,y,w,h,w,PALE)}
 // the last bay turns back to the corner of the wall, and the one at the other end meets it squarely
 let line=[[A+.05,-.02],[A+.05,E],[S[3],E],[-A-.05,-.35]],deck=[[A+.05,-.02],[A+.05,E],[S[3],E],[-A-.05,-.35],[-A-.05,-.02]]
 for(let [y,o] of [[FLOOR-.02,1],[FLOOR-.24,-1]])face('trim',deck.map(q=>at3(f,...q,y)),[0,o,0],o>0?0x55585c:0x2f3135)
 let side=([a,b],[u,v])=>{let l=Math.hypot(u-a,v-b),[x,z]=f.at(a,b),[X,Z]=f.at(u,v);return {l,g:grid((x+X)/2,(z+Z)/2,(X-x)/l,(Z-z)/l)}}
 line.slice(1).forEach((q,i)=>{let {l,g}=side(q,line[i]),low=i===1
  box_('trim',g,0,0,FLOOR-.7,l,.72,.24,DARK);box_('trim',g,0,-.03,FLOOR-.02,l+.1,.09,.34,PALE);box_('trim',g,0,0,6.5,l+.1,.32,.3,DARK);box_('trim',g,0,-.1,6.78,l+.3,.1,.5,PALE)
  if(low){box_('trim',g,0,0,FLOOR+.07,l,.8,.16,DARK);box_('trim',g,0,0,FLOOR+.87,l,.07,.26,PALE)
   for(let j=0;j<3;j++){let a=S[j]-1.975-(S[1]+S[2])/2,w=3.1;a=(S[j]+S[j+1])/2;let k=f;for(let y of [.2,.72])box_('trim',k,a,E-.1,FLOOR+y,w,.04,.06,PALE);for(let t of [-1,1])box_('trim',k,a+t*w/2,E-.1,FLOOR+.2,.04,.56,.06,PALE)
    for(let n=0;n<16;n++)box_('trim',k,a-1.6+n*.213,E,FLOOR+.93,.04,.3,.04,INK);box_('trim',k,a,E,FLOOR+1.22,3.5,.05,.06,INK)
    box_('trim',k,a,E+.35,FLOOR+1,3.6,1.5,.04,0x6f7072)}}
  else{for(let y of [.07,.85])box_('trim',g,0,0,FLOOR+y,l,.1,.2,PALE);for(let n=max(2,round(l/.3)),j=0;j<n;j++)box_('trim',g,((j+.5)/n-.5)*l,0,FLOOR+.17,.11,.68,.11,PALE);box_('trim',g,0,.3,FLOOR+1.1,l-.3,1.4,.04,0x55575a)}
  // curved brackets under the beam
  if(low)for(let a of S)for(let t of [-1,1])for(let j=0;j<3;j++)if(a+t*.6<A&&a+t*.6>S[3]-.1)box_('trim',f,a+t*(.3+j*.2),E,FLOOR-.7-.36+j*.13,.2,.37-j*.13,.18,DARK)})}}
}
