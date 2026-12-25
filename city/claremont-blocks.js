'use strict'
// Buildings on Main Road in Claremont that are drawn piece by piece, each read off Street View of August 2025 to
// October 2026 and off aerial pictures by eye. The pictures were only looked at, and the names are plain lettering.
//
// blocks.<name> has the outline of its walls as [s, d], metres along the road and from its middle as in claremont-main.js,
// and draw(), which builds it. claremont-main.js puts it in the place of the building of the map: {hand:'<name>'}.
{
const {PI,cos,sin,max,min,round,abs,hypot}=Math
const {grid,at3,ahead,aside,up,face,box_,turned,opening,look,mass,gable,bar,level,strip,flat}=CITY.mason
const tone=h=>{let c=C3(h);c.r*=.95;c.b*=1.04;return c.getHex()} // a colour as it is in a picture taken under clouds: the sun here is warm
const C=CITY.claremont??={},blocks=C.blocks={}
// a grid at a place on the road: a runs along it with the building ahead of whoever looks at it from the road, b into the
// building. On the railway side a runs north, on the mountain side it runs south
const front=(s,d)=>{let way=d<0?-1:1,[x,z]=C.spot(s-2,d),[u,v]=C.spot(s+2,d),[X,Z]=C.spot(s,d);return grid(X,Z,(u-x)*way,(v-z)*way)}
const highest=(f,...q)=>max(...q.map(p=>gnd(...f.at(...p))))
const text=(f,a,b,y,Y,words,w,h,colour)=>{let [x,z]=f.at(a,b);C.lettering(words,x,Y+y,z,w,h,f.uz,-f.ux,colour)}
// letters measured off a picture: w and h are what can be seen of them. C.lettering() is told the size of the sheet they are written on
let pen;const sheet=(words,w,h)=>{if(!pen){pen=document.createElement('canvas').getContext('2d');pen.font='bold 52px Arial'}let n=words.length*44;return [w*n/min(n-8,pen.measureText(words).width),h*1.72]}
const letters=(f,a,b,y,Y,words,w,h,colour)=>text(f,a,b,y,Y,words,...sheet(words,w,h),colour)
// a post that stands on the ground and reaches up to y
const post=(f,a,b,Y,y,w,colour)=>{let [x,z]=f.at(a,b),foot=gnd(x,z)-Y-.1;box_('trim',f,a,b,foot,w,y-foot,w,colour);furniture.push([x,z,x,z,w/2,false])}
// white stones up the corner of a wall, long and short by turns
const quoins=(g,a,y0,y1,colour)=>{for(let y=y0,i=0;y<y1-.2;y+=.44,i++)box_('trim',g,a+(a<0?1:-1)*(i%2?.13:.21),-.03,y,i%2?.26:.42,.36,.1,colour)}
// a roof surface from the line b0 at height y0 to the line b1 at height y1, with its underside
const slope=(f,a0,a1,b0,y0,b1,y1,colour,under)=>{let s=b1>b0?1:-1,p=[at3(f,a0,b0,y0),at3(f,a1,b0,y0),at3(f,a1,b1,y1),at3(f,a0,b1,y1)],n=ahead(f,-s).map(v=>v*(y1-y0));n[1]=Math.abs(b1-b0);face('shell',p,n,colour,21);face('trim',p.map(q=>[q[0],q[1]-.08,q[2]]),n.map(v=>-v),under)}

// ================================================================ the Blue Whistle at Vineyard Road's southern neighbour, s 301 to 314: a dark old shop with a veranda over the
// pavement. Fluted columns carry a balcony with a panelled front, and a grey iron roof comes down over it between two gables
blocks.blueWhistle={plan:[[300.7,-9.2],[314.3,-9.2],[314.3,-24.6],[300.7,-24.6]],draw(){
 let f=front(307.5,-9.2),A=6.8,B=15.4,Y=highest(f,[-A,-2],[0,-2],[A,-2],[-A,0],[A,0]),DARK=tone(0x413f4b),INK=tone(0x1d1e23),PALE=tone(0xd9d7d0),IRON=tone(0xb9bdbf),STONE=tone(0x9c978c),EAVE=8.3,FLOOR=4
 level(Y)
 mass(f,-A,A,0,7.8,-2,EAVE,DARK,{top:null,sides:[0,1]})
 for(let [a,side] of [[-A,2],[A,3]]){let g=look(f,a,3.9,side);gable(g,7.8,-2,EAVE,2,.35,DARK,8,PALE);quoins(g,side===2?-3.9:3.9,0,EAVE,PALE);opening(...g.at(0,0),EAVE+.1,.5,1.1,g.uz,-g.ux,PALE,{nxw:1,nyw:4,bar:0xb9bcbd,rim:.1})}
 {let y=b=>6.85+(b+3.15)*(EAVE+2-6.85)/7.05,P=[[A,-3.15],[-5.7,-3.15],[-A-.05,-.6],[-A,3.9],[A,3.9]];let n=ahead(f,-1).map(v=>v*3.45);n[1]=7.05;face('shell',P.map(([a,b])=>at3(f,a,b,y(b))),n,IRON,21);face('trim',P.map(([a,b])=>at3(f,a,b,y(b)-.06)),[0,-1,0],INK)}slope(f,-A,A,8.1,EAVE-.1,3.9,EAVE+2,IRON,INK)
 // the wing behind is lower, and its ridge runs away from the road
 let W=6.7,R=2.4;mass(f,-A,A,7.8,B,-2,W,DARK,{top:null,sides:[2,3]});gable(look(f,0,B,1),A*2,-2,W,R,.3,DARK,8,PALE)
 for(let s of [-1,1]){face('shell',[at3(f,s*(A+.2),7.8,W-.05),at3(f,s*(A+.2),B-.2,W-.05),at3(f,0,B-.2,W+R),at3(f,0,7.8,W+R)],[f.ux*s*R,A,f.uz*s*R],IRON,21);box_('trim',f,s*(A+.12),(7.8+B)/2,W-.2,.16,.16,B-7.8,PALE)}
 // the side towards the lane: a shop window between white stones, three windows upstairs, a door under a black hood
 {let g=look(f,-A,0,2),at=b=>g.at(-b,0),N=[g.uz,-g.ux];opening(...at(1.9),.5,2.2,2.7,...N,INK,{round:false,nxw:2,nyw:2,bar:INK,rim:.12});quoins(g,-3.6,0,3.4,PALE)
  for(let b of [8.6,11.2,13.4])opening(...at(b),4.6,.85,1.75,...N,PALE,{round:false,nxw:1,nyw:2,bar:PALE,rim:.13})
  opening(...at(13.6),0,1,2.2,...N,INK,{round:false,glass:false,dark:0x5a2220,rim:.1});let P=(t,o)=>at3(g,-13.6+t*.75,-.05-.8*sin(o),2.35+.55*cos(o));for(let i=0;i<4;i++){let u=i*PI/8,v=u+PI/8;face('trim',[P(-1,u),P(1,u),P(1,v),P(-1,v)],[g.uz*sin(u+.2),cos(u+.2),-g.ux*sin(u+.2)],0x17181a,13);face('trim',[P(-1,u),P(1,u),P(1,v),P(-1,v)],[-g.uz*sin(u+.2),-cos(u+.2),g.ux*sin(u+.2)],0x17181a,13)}}
 // the side towards the forecourt: the way into the bar
 {let g=look(f,A,0,3),N=[g.uz,-g.ux];opening(...g.at(1.7,0),0,2,2.55,...N,INK,{round:false,nxw:2,nyw:2,bar:INK,rim:.16});box_('trim',g,1.7,-.1,2.72,2.4,.72,.2,0x101114);text(g,1.7,-.22,3.08,Y,'BLUE WHISTLE',2,.36,0xbfe3ff);box_('trim',g,1.5,-.12,3.75,1.3,.95,.2,PALE);text(g,1.5,-.24,4.22,Y,'SLOTS',1,.42,0xc4343a)}
 // the shop under the veranda: dark glass from a black plinth to the beam, between three piers of pale stone, with two posters
 for(let [a,w] of [[6.3,1.02],[-.1,.8],[-6.33,.96]])box_('trim',f,a,-.05,-.3,w,4,.1,STONE,13)
 for(let [p,q] of [[5.78,.3],[-.5,-5.85]]){let a=(p+q)/2,w=p-q;box_('trim',f,a,-.03,-.3,w,.7,.06,INK,13);opening(...f.at(a,0),.4,w,3.25,f.uz,-f.ux,INK,{round:false,nxw:4,nyw:1,bar:INK,rim:.1});box_('trim',f,a,-.07,3.05,w-.1,.6,.05,0x15161a,13)
  for(let k of [-1,1]){text(f,a+k*1.32,-.11,3.34,Y,k*p>0?'THE BLUE WHISTLE':'BLUE WHISTLE',1.9,.24,0xe6e2d6);face('trim',[[-.2,0],[0,.17],[.2,0],[0,-.17]].map(([u,v])=>at3(f,a+k*2.5+u,-.1,3.34+v)),[f.uz,0,-f.ux],0xd9a27a)}
  box_('trim',f,a-.9,-.07,2.02,1.5,.34,.05,0x1a2430,13);text(f,a-.9,-.11,2.19,Y,'BLUE WHISTLE',1.3,.22,0xbfe8ff)}
 {let poster=(a,w,ground,spots,n)=>{box_('trim',f,a,-.09,.48,w,.98,.04,tone(ground),13);for(let i=0;i<n;i++){let u=a+(hash(i,a)-.5)*(w-.4),v=.62+hash(a,i)*.68,r=.09+.09*hash(i,i+a);face('trim',Array.from({length:9},(_,j)=>at3(f,u+r*cos(j*PI/4.5),-.115-i*.0006,v+r*sin(j*PI/4.5))),[f.uz,0,-f.ux],tone(spots[i%spots.length]))}}
  poster(4.92,1.72,0xc9cf8a,[0x6b4a36,0x8a3f3a,0xd8cfae,0x54406a,0x7a5a40],14);poster(2.92,1.5,0xd98a94,[0xd9c04a,0x4a8fb8,0xc23c5c,0x5aa06a,0xe8d8d0,0x8a4a90],18)}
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

// ---------------------------------------------------------------- walls along the road
const here=()=>at3(grid(0,0,1,0),0,0,0)[1] // the height that level() has set
// A wall between two places on the road, as whoever stands in the road sees it. Heights are metres above the highest ground at
// its foot; `out` is how far something stands in front of the wall, below zero behind it.
let DARK // the grey of most window frames
const wall=(s0,s1,d,e=d)=>{
 let way=d<0?-1:1,[x,z]=C.spot(s0,d),[u,v]=C.spot(s1,e),l=hypot(u-x,v-z),f=grid((x+u)/2,(z+v)/2,(u-x)*way,(v-z)*way),A=s=>((s-s0)/(s1-s0)-.5)*l*way
 let Y=max(...[0,.2,.4,.6,.8,1].map(t=>gnd(...f.at((t-.5)*l,-1))));level(Y);return wallOn(f,l,A,Y)}
// A wall from one place [s, d] to another, for corners and for the sides of a building, in the building whose ground is at Y.
// Places along it are metres from the first; `inside` lies in the building. between() takes metres of the game
const side=(p,q,inside,Y)=>between(C.spot(...p),C.spot(...q),C.spot(...inside),Y)
const between=([x,z],[u,v],[X,Z],Y)=>{let l=hypot(u-x,v-z),ux=(u-x)/l,uz=(v-z)/l,way=(Z-z)*ux-(X-x)*uz>0?1:-1;return wallOn(grid((x+u)/2,(z+v)/2,ux*way,uz*way),l,t=>(t-l/2)*way,Y)}
// the walls round an outline of places [s, d], and a flat roof inside them. skip: walls that are not drawn, by number
const shell=(plan,y0,y1,c,{top=0x8b8d8c,type=8,skip=[],metres=false}={})=>{let p=metres?plan:plan.map(q=>C.spot(...q));if(top!==null)flat(p,y1,top);let turn=p.reduce((a,q,i)=>{let r=p[(i+1)%p.length];return a+q[0]*r[1]-r[0]*q[1]},0)>0?1:-1
 p.forEach((q,i)=>{let r=p[(i+1)%p.length],l=hypot(r[0]-q[0],r[1]-q[1]);if(l>.05&&!skip.includes(i))strip('shell',(q[0]+r[0])/2,(q[1]+r[1])/2,l,(r[1]-q[1])/l*turn,(q[0]-r[0])/l*turn,y0,y1,c,type)})}
// an outline of places [s, d] moved inwards by r metres, for a floor that stands back
const shrink=(plan,r)=>{let n=plan.length,turn=plan.reduce((a,q,i)=>{let p=plan[(i+1)%n];return a+q[0]*p[1]-p[0]*q[1]},0)>0?1:-1,N=plan.map((q,i)=>{let p=plan[(i+1)%n],l=hypot(p[0]-q[0],p[1]-q[1]);return [-(p[1]-q[1])/l*turn,(p[0]-q[0])/l*turn]})
 return plan.map((q,i)=>{let a=N[(i+n-1)%n],b=N[i],k=1+a[0]*b[0]+a[1]*b[1];return [q[0]+(a[0]+b[0])*r/k,q[1]+(a[1]+b[1])*r/k]})}
// A band that runs along a line of places [s, d] with corners in it: a canopy, a fascia, a slab. It reaches from `from` to `out`
// metres in front of the line, on the side away from `inside`
const band=(line,inside,out,y0,y1,c,{from=0,type=8,top=c,under=c,kind='trim'}={})=>{
 let p=line.map(q=>C.spot(...q)),m=p.length-1,I=C.spot(...inside),N=p.slice(1).map((r,i)=>{let q=p[i],l=hypot(r[0]-q[0],r[1]-q[1]),n=[(r[1]-q[1])/l,(q[0]-r[0])/l],s=n[0]*(q[0]-I[0])+n[1]*(q[1]-I[1])>0?1:-1;return [n[0]*s,n[1]*s]})
 let off=o=>p.map((q,i)=>{let a=N[max(0,i-1)],b=N[min(m-1,i)],k=1+a[0]*b[0]+a[1]*b[1];return [q[0]+(a[0]+b[0])*o/k,q[1]+(a[1]+b[1])*o/k]}),A=off(from),B=off(out),Y=here(),P=([x,z],y)=>[x,Y+y,z]
 for(let i=0;i<m;i++){let [q,r]=[B[i],B[i+1]],l=hypot(r[0]-q[0],r[1]-q[1]);strip(kind,(q[0]+r[0])/2,(q[1]+r[1])/2,l,N[i][0],N[i][1],y0,y1,c,type)
  if(top!==null)face(kind,[P(A[i],y1),P(A[i+1],y1),P(B[i+1],y1),P(B[i],y1)],[0,1,0],top);if(under!==null)face(kind,[P(A[i],y0),P(A[i+1],y0),P(B[i+1],y0),P(B[i],y0)],[0,-1,0],under)}
 for(let [i,j] of [[0,1],[m,m-1]])face(kind,[P(A[i],y0),P(B[i],y0),P(B[i],y1),P(A[i],y1)],[p[i][0]-p[j][0],0,p[i][1]-p[j][1]],c)}
const lum=c=>((c>>16&255)*.3+(c>>8&255)*.59+(c&255)*.11)/255
const wallOn=(f,l,A,Y)=>{
 DARK??=tone(0x2b3036);let n=[f.uz,0,-f.ux]
 return {f,l,A,n,Y,
  box(a,b,y0,y1,out,c,{from=0,type=8,kind='trim'}={}){box_(kind,f,(A(a)+A(b))/2,-(from+out)/2,y0,abs(A(b)-A(a)),y1-y0,out-from,c,type)},
  // four walls and a flat roof, `back` metres deep
  body(a,b,y0,y1,back,c,{out=0,...more}={}){return mass(f,min(A(a),A(b)),max(A(a),A(b)),-out,back,y0,y1,c,more)},
  bricks(a,b,y0,y1,out,c){let [X,Z]=f.at((A(a)+A(b))/2,-out);panel(store('shell',X,Z),X,Z,Y+y0,Y+y1,abs(A(b)-A(a)),n[0],n[2],C3(c),NOWIN,[8,.3,0,1],y1-y0)},
  // a window: its middle, its sill, its size, the panes across and up
  pane(s,y,w,h,{out=0,nx=2,ny=1,rim=.06,frame=DARK,bar=frame}={}){let [X,Z]=f.at(A(s),-out);opening(X,Z,y,w,h,n[0],n[2],frame,{round:false,nxw:nx,nyw:ny,bar,rim})},
  // a shop window with the shop behind it. `door`: where its door is, metres from the middle of a bay; dark: black frames, not white
  shop(a,b,y0,y1,c,{bay=2.6,out=.04,door=99,dark=lum(c)<.2}={}){let [X,Z]=f.at((A(a)+A(b))/2,-out),h=y1-y0;panel(store('trim',X,Z),X,Z,Y+y0,Y+y1,abs(A(b)-A(a)),n[0],n[2],C3(c),[bay,.97,.03,h-.05],[5,hash(a,b),dark?1:0,door],h)},
  // a flat shape: corners as place along the road and height
  shape(p,c,out=.03,type=8){let q=p.map(([s,y])=>[A(s),y]);for(let t of T.ShapeUtils.triangulateShape(q.map(v=>new T.Vector2(...v)),[]))face('trim',t.map(i=>at3(f,q[i][0],-out,q[i][1])),n,c,type)},
  disc(s,y,r,c,out,h=r){this.shape(Array.from({length:10},(_,i)=>[s+r*cos(i*PI/5),y+h*sin(i*PI/5)]),c,out)},
  text(words,s,y,w,h,c,out=.1,turn=false){let [X,Z]=f.at(A(s),-out);C.lettering(words,X,Y+y,Z,w,h,n[0],n[2],c,false,turn)},
  // the same, but w and h are what can be seen of the letters. turn: they read upwards
  sign(words,s,y,w,h,c,out=.1,turn=false){this.text(words,s,y,...sheet(words,w,h),c,out,turn)},
  // a round or square column that stands on the pavement, or behind the wall where out is below zero
  column(s,out,y,r,c,{square=false,foot,footHigh=1.2}={}){let [X,Z]=f.at(A(s),-out),g=gnd(X,Z)-Y-.1;furniture.push([X,Z,X,Z,r,false])
   if(square){box_('trim',f,A(s),-out,g,r*2,y-g,r*2,c);return}
   turned('trim',X,Z,[[r,foot?footHigh:g],[r,y]],12,c);if(foot)turned('trim',X,Z,[[r+.03,g],[r+.03,footHigh]],12,foot)},
  // a square post that leans: how far its foot and its head stand in front of the wall
  lean(s,foot,head,y0,y1,w,c){let a=A(s),P=(i,j,b,y)=>at3(f,a+i*w/2,-b+j*w/2,y),[X,Z]=f.at(a,-foot);furniture.push([X,Z,X,Z,w/2,false])
   for(let j of [-1,1]){face('trim',[P(-1,j,foot,y0),P(1,j,foot,y0),P(1,j,head,y1),P(-1,j,head,y1)],ahead(f,j),c);face('trim',[P(j,-1,foot,y0),P(j,1,foot,y0),P(j,1,head,y1),P(j,-1,head,y1)],aside(f,j),c)}},
  // a picture in a shop window: spots of the given colours on a ground
  picture(a,b,y0,y1,[ground,...spots],out=.06){this.box(a,b,y0,y1,out,ground,{type:13});let w=abs(b-a),h=y1-y0,lo=min(a,b);for(let i=0;i<Math.round(w*h*1.1);i++){let r=.16+.3*hash(i*3.1,a),u=hash(i*1.7+a,b),v=hash(b,i*2.3+a);this.disc(lo+r+u*(w-2*r),y0+r+v*(h-2*r),r,spots[i%spots.length],out+.012+i*.0015)}}}}

// a curved awning of white sheets over a window, with its ends closed: y is its lower edge, h its height, o how far it reaches
const hoodOver=(W,a,b,y,h,o,c)=>{let P=[[0,h],[.5,h],[.84,.92*h],[1,.7*h],[1,0]],q=(s,[u,v])=>at3(W.f,W.A(s),-.02-u*o,y+v),lo=min(W.A(a),W.A(b))
 for(let i=0;i<4;i++){let [p,r]=[P[i],P[i+1]],N=[(p[1]-r[1]),(r[0]-p[0])*o],n=[W.n[0]*N[0],N[1],W.n[2]*N[0]],Q=[q(a,p),q(b,p),q(b,r),q(a,r)];face('trim',Q,n,c);face('trim',Q,n.map(v=>-v),c)}
 for(let s of [a,b])for(let k of [-1,1])face('trim',[...P.map(p=>q(s,p)),at3(W.f,W.A(s),-.02,y+.35*h)],aside(W.f,k),c);for(let i=1;i<3;i++){let s=a+(b-a)*i/3;for(let j=0;j<4;j++)bar(q(s,P[j].map((v,k)=>k?v+.012:v*1.01)),q(s,P[j+1].map((v,k)=>k?v+.012:v*1.01)),.03,0xb4b9bd)}}
// a folding grille of white steel in front of a window
const grille=(W,a,b,y0,y1,o=.2)=>{let WHITE=tone(0xd4d6d2),n=round(abs(b-a)/.17);for(let i=0;i<=n;i++){let s=a+(b-a)*i/n;W.box(s-.013,s+.013,y0,y1,o,WHITE,{from:o-.02})}for(let y=y0+.12;y<y1;y+=.42)W.box(a,b,y,y+.03,o+.006,WHITE,{from:o-.01})}

// ================================================================ Vault, s 323 to 339: a shop in dark tiles between two high side walls, with a white iron roof behind the parapet
blocks.vault={plan:[[322.7,-10],[339.1,-10],[338.8,-56],[323.6,-56]],draw(){
 let W=wall(322.7,339.1,-10),{f,A}=W,TILE=tone(0x5b616a),PLASTER=tone(0x777b80),INK=tone(0x25282c),TOP=8.05,HIGH=11,a0=A(339.1),a1=A(322.7),STEEL=tone(0xc4c8ca)
 mass(f,a0,a1,0,19,-2.5,TOP,TILE,{type:13,top:null,sides:[0]});W.body(323.3,338.8,-2.5,6.6,46,tone(0x8d8f8f),{out:-19,top:0x8b8d8c,sides:[1,2,3]})
 for(let [a,e] of [[a0+.2,-1],[a1-.2,1]]){box_('shell',f,a,1.9,-2.5,.4,HIGH+2.5,3.8,TILE,13);box_('shell',f,a,11.4,-2.5,.4,HIGH+2.3,15.2,PLASTER)}
 mass(f,a0,a1,19,19.3,-2.5,TOP+2,PLASTER,{top:null,sides:[1]})
 slope(f,a0+.4,a1-.4,.35,TOP+.05,9.6,TOP+2.3,STEEL,INK);slope(f,a0+.4,a1-.4,19,TOP+.05,9.6,TOP+2.3,STEEL,INK)
 W.box(322.7,339.1,TOP-.28,TOP,.12,tone(0x6b7178),{type:13});W.box(322.7,339.1,7.25,7.32,.02,INK);for(let y=.62;y<HIGH;y+=.62)for(let [s,t] of [[322.7,323.4],[338.4,339.1]])if(y<TOP)W.box(s,t,y,y+.02,.012,INK)
 for(let [s,t] of [[323.6,328.2],[328.6,333],[333.6,338.3]]){W.pane((s+t)/2,4.86,t-s,2.34,{nx:4,ny:1,rim:.05});for(let i of [0,2]){let u=s+(t-s)*(i+.5)/4+.57;W.box(u-.52,u+.52,6.66,6.72,.4,tone(0x9fa5a9),{type:13})}}
 // the shop, its door in the middle
 W.shop(323.4,328.4,.12,3.42,INK,{bay:2.5});W.shop(328.9,331.9,.02,3.42,INK,{bay:3,door:0});W.shop(333.4,338.4,.12,3.42,INK,{bay:2.5});W.box(323,338.8,-.3,.12,.1,tone(0x3c4046))
 for(let s of [323.05,328.65,332.15,333.15,338.75])W.box(s-.24,s+.24,-.2,3.5,.14,TILE,{type:13})
 // a black fascia pierced with stars, and the name
 W.box(322.7,339.1,3.5,4.72,.5,INK,{type:13});for(let i=0;i<30;i++)for(let j=0;j<2;j++){let s=323+i*.54,y=3.62+j*.55,u=(i+j)%2;W.shape([[s,y+(u?.42:0)],[s+.4,y+(u?.42:0)],[s+.2,y+(u?.06:.36)]],tone(0x60656b),.515)}
 W.box(329.3,332.5,3.62,4.6,.55,INK,{type:13});W.text('VAULT',330.9,4.1,3.1,1.05,0xf4f4f2,.57)
 // the side towards the lane: a narrow canopy with the name at its end, and a few windows
 {let g=look(f,a1,0,3),at=b=>g.at(-b,0).concat([]),N=[g.uz,-g.ux];g=look(f,a1,0,3);let to=b=>g.at(b,0);box_('trim',g,4.4,-.55,3.75,7,.12,1.1,tone(0x9a9d9f));box_('trim',g,1.4,-.62,3.9,1.1,1.15,1.2,INK,13);text(g,1.4,-1.24,4.5,W.Y,'VAULT',.95,.36,0xf0efec);box_('trim',g,7.4,-.6,3.9,.8,.9,1,INK,13);box_('trim',g,4.9,-.3,3.9,2,.95,.3,tone(0xd9dbdb),13)
  for(let [b,y,w,h] of [[2,5.4,1,1.2],[9,4.6,.8,1.5],[11.4,4.6,.8,1.5],[14,1.1,1,1.2]])opening(...to(b),y,w,h,...N,DARK,{round:false,nxw:2,nyw:2,bar:DARK,rim:.06})}
 // the side towards Roscommon House: a tall picture of a man in a red suit, and the name once more
 {let g=look(f,a0,0,2),q=(a,y,w,h,c,o=.05)=>box_('trim',g,-a,-o/2,y,w,h,o,c,13);q(1.15,5.2,2,5.4,tone(0xd8dad8));q(1.15,5.2,1,2,tone(0xb8563c),.07);q(1.15,7.1,1.25,2,tone(0xc4614a),.075);q(1.15,9.1,.4,.62,tone(0x6e4a3a),.07);q(1.15,9.6,.7,.12,tone(0x9a6a44),.08);letters(g,-1.45,-.08,3.75,W.Y,'VAULT',2.3,1.05,0xf4f4f2)}
 let [x,z]=f.at(0,-3.4);for(let i=0;i<9;i++){let [X,Z]=C.spot(323.8+i*1.74,-6.6),g=gnd(X,Z)-W.Y;level(W.Y);turned('trim',X,Z,[[.075,g-.1],[.075,g+1.05],[.02,g+1.1]],8,tone(0x8f9498));furniture.push([X,Z,X,Z,.1,false])}}}

// ================================================================ Roscommon House, s 339 to 376: rooms for students above shops. Grey and green with a white line painted across, a wing of red brick, and
// leaning concrete columns under it
blocks.roscommon={plan:[[339.2,-12.2],[363.9,-12.2],[372.9,-12],[372.9,-13.2],[375.7,-13.2],[375.7,-34],[339.2,-34]],draw(){
 let W=wall(339.2,375.7,-12.2),{f,A}=W,GREY=tone(0x646c71),GREEN=tone(0x566b5f),PALE=tone(0x9ca3a6),LINE=tone(0xd2d5d5),RECESS=tone(0x60686c),STAIR=tone(0x5a6267),BRICK=0x84655a,CONCRETE=tone(0x9a988f),INK=tone(0x24272a),FOOT=5.2,TOP=23.9
 W.body(339.2,358.9,FOOT,TOP,14,GREY);W.body(358.9,364,FOOT-.4,TOP,14,RECESS,{out:-1});W.body(363.9,372.9,4.9,25,14,BRICK,{out:.25,sides:[2,3],type:20});W.bricks(363.9,372.9,4.9,25,.25,BRICK);W.body(372.9,375.7,-2.5,25.3,20,STAIR,{out:-1});W.body(339.2,375.7,-2.5,20,22,GREY,{out:-14})
 for(let [s,t,o,y] of [[339.2,363.9,0,FOOT],[363.9,372.9,.25,4.9]])W.box(s,t,y-.06,y,o,tone(0xb9b7b0),{from:-9})
 // the painting on the wall
 W.shape([[343.4,14.8],[346.6,14.8],[346.6,22.9],[343.4,22.9]],PALE);W.box(339.2,352.2,22.9,TOP,.03,PALE);W.box(353.3,358.9,22.3,TOP,.03,PALE)
 W.shape([[340.3,FOOT],[352.2,FOOT],[352.2,18.2],[350.2,17.1],[347.7,15.2],[344.25,11.3]],GREEN)
 W.shape([[339.2,FOOT],[340.3,FOOT],[344.25,11.3],[339.2,11.3]],LINE,.035)
 W.shape([[346.6,22.9],[352.2,22.9],[352.2,19.4],[351.9,19.9],[351.3,20.15],[350.7,19.95],[350.1,19.4],[348.9,17.9],[347.25,15.3]],LINE,.035)
 W.shape([[352.2,TOP],[353.3,TOP],[353.38,8.5],[353.05,FOOT],[352.2,FOOT]],LINE,.04)
 W.shape([[353.3,11],[355.4,11.9],[358.9,11.1],[358.9,14],[353.3,14.3]],GREEN)
 W.shape([[353.3,21.2],[358.8,21.2],[358.9,13.95],[354.6,14.5],[353.9,14.5],[353.3,14.1]],LINE,.035);W.shape([[353.4,20.2],[358.1,20.2],[358.5,19.95],[358.6,19.6],[358.1,14.75],[357.85,14.45],[357.5,14.4],[353.8,14.85],[353.5,15.1],[353.4,15.4]],RECESS,.045)
 // windows, two casements each and some of them open
 let rows=[6.3,9.2,12.1,15,17.9,20.8],open=(s,y,o,h=1.85)=>{let r=hash(s*3.3,y);W.box(s-.52,s+.52,y-.13,y-.04,o+.12,tone(0xc3c7c8),{from:o});if(r>.6)W.box(s-.4,s+.02,y+.06,y+h-.06,o+.34,tone(0x4a545c),{from:o+.3,type:13})}
 for(let y of rows){for(let s of [340.3,343,345.6,348.65,351.3,354.45,357]){let h=y>20&&s>353?.9:1.85,q=h<1?y+.95:y;W.pane(s,q,.9,h,{out:.03});open(s,q,.03,h)}for(let s of [359.65,362.1]){W.pane(s,y-.05,.85,1.6,{out:-1});open(s,y-.05,-1,1.6)}for(let s of [365.3,368.2,371.1]){W.pane(s,y+.1,.88,1.8,{out:.25});open(s,y+.1,.25,1.8)}}
 for(let i=0;i<7;i++)W.pane(374.3,4.6+i*2.9,.5,1.15,{out:-1,nx:1})
 W.box(358.9,364,7.85,7.9,-.98,INK,{from:-1})
 // the ground floor stands back behind the columns: boards above, shops below
 W.body(339.2,372.9,-2.5,FOOT,12,tone(0x3a4044),{out:-2,sides:[0],top:null});let G=-2,on=(a,b,y0,y1,c,o=.06)=>W.box(a,b,y0,y1,G+o,c,{from:G,type:13}),BLUE=tone(0x2f6cb8)
 W.box(339.4,358.4,2.2,2.5,G+.25,CONCRETE,{from:G})
 on(339.8,341.9,2.5,4.95,BLUE);on(342.4,347.2,2.5,4.95,BLUE);on(347.8,352.4,2.5,4.95,INK);on(352.9,358,2.5,4.95,BLUE)
 let word=(t,s,y,w,h,c)=>W.text(t,s,y,w,h,c,G+.12);word('Life',344,4.05,1.3,.62,0xf4f6f8);word('Upgraded',344.6,3.4,2.6,.62,0xf4f6f8);word('ROSCOMMON HOUSE',344.8,4.72,2.6,.2,0xe9edf0);word('All-Inclusive Student Accommodation',350.1,4.7,3.6,.22,0xeceff1);word('BACKUP POWER',355.9,4,2.9,.45,0xf4f6f8);word('& WATER',355.6,3.45,1.8,.45,0xf4f6f8)
 for(let [s,y,c] of [[348.6,4.1,0xe08a3c],[348.9,3.7,0xd8c24a],[348.5,3.35,0xe0683c],[349.1,3.1,0x4a9fd0]])W.shape([[s-.55,y],[s+.4,y+.22],[s+.5,y+.02],[s-.45,y-.2]],tone(c),G+.1)
 W.disc(346,3.5,.5,tone(0xd9b08c),G+.1,.75);W.disc(351.2,3.55,.85,tone(0xc9b9a6),G+.1,.7);W.disc(353.6,3.7,.42,tone(0x7ec8e8),G+.1,.5)
 W.box(340.4,342,0,2.1,G+.08,tone(0xa9aeb0),{from:G,type:13});W.pane(343.6,.05,1.1,2.05,{out:G});W.shop(344.8,347.2,.05,2.2,INK,{bay:2.4,out:G+.03});W.shop(347.8,352.4,.05,2.2,INK,{bay:2.3,out:G+.03,door:.2});W.pane(355.4,.05,4.9,2.1,{out:G,nx:5})
 on(344.9,345.7,.3,1.9,tone(0x8fc05a),.1);on(345.9,347.1,.1,.8,tone(0x6a4f9a),.1);on(351.5,352.3,.3,2,tone(0xb86aa8),.1);word('CLAREMONT',346,2.35,1.7,.2,0x9fd08a);word('EXPRESS',350.4,2.35,1.5,.2,0x9fd08a)
 let GOLD=tone(0x8a744a);W.pane(360.6,.05,4,2.15,{out:G,nx:5,frame:GOLD});W.pane(360.6,2.4,4,2.4,{out:G,nx:3,frame:GOLD});word('RESPUBLICA',361,3.75,2.7,.42,0xdfe5e8);word('STUDENT LIVING',361,3.35,2.5,.2,0xaab4ba)
 W.pane(364.2,2.4,1.3,2.3,{out:G,nx:1});W.box(365.1,370.6,2.4,4.85,G+.5,tone(0xb9b9b3),{from:G});on(363.4,365.6,.1,2.2,INK);word('CITIES',364.7,1.65,1.1,.32,0xf0f2f2);W.disc(363.9,1.4,.34,tone(0x9ac23a),G+.1,.6);W.box(368.9,370.3,0,2.1,G+.08,tone(0xb4b7b8),{from:G,type:13})
 for(let s of [339.9,342.2,347.5,352.7,358.2,363.4,369])W.lean(s,G+.55,-.3,-.4,s>363.9?4.9:FOOT,.42,CONCRETE)
 // the name over the way in, on dark slats
 for(let i=0;i<7;i++)W.box(358.9,364,4.95+i*.19,5.06+i*.19,.5,INK,{from:-.9});W.box(358.9,364,4.95,6.2,-.6,tone(0x3a4147),{from:-1});for(let [i,j] of [[0,0],[1,1],[0,2],[2,0],[1,2],[2,2]])W.box(359.05+i*.22,359.23+i*.22,5.25+j*.22,5.43+j*.22,.54,tone(0xbcd8ea),{from:.5,type:13});W.text('ROSCOMMON HOUSE',361.9,5.58,3.7,.56,0xdfe8f2,.55)
 // the wall that looks north over Vault
 {let g=look(f,A(339.2),0,3),p=(q,c,o)=>{for(let t of T.ShapeUtils.triangulateShape(q.map(v=>new T.Vector2(...v)),[]))face('trim',t.map(i=>at3(g,q[i][0],-o,q[i][1])),[g.uz,0,-g.ux],c)};p([[.02,FOOT],[4,FOOT],[4,TOP],[.02,TOP]],LINE,.03);p([[4,FOOT],[9,FOOT],[9,13],[7.6,16],[6,16.4],[4.6,14.6],[4,12]],GREEN,.035);for(let y of rows)opening(...g.at(11.6,0),y,.9,1.85,g.uz,-g.ux,DARK,{round:false,nxw:2,nyw:1,bar:DARK,rim:.06})}
 W.body(345,349,TOP,TOP+1.6,10,PALE,{out:-6});W.body(366,371,25,26.4,11,STAIR,{out:-6})
 for(let s=341.5;s<373;s+=2.4){let [X,Z]=f.at(A(s),-1.1),g=gnd(X,Z)-W.Y;turned('trim',X,Z,[[.075,g-.1],[.075,g+1],[.02,g+1.05]],8,tone(0x8f9498));furniture.push([X,Z,X,Z,.1,false])}
 for(let s of [357.8,364.8]){let [X,Z]=f.at(A(s),-.15);turned('trim',X,Z,[[.42,-.1],[.55,.95],[.45,.95],[.45,.8],[.01,.8]],12,INK);furniture.push([X,Z,X,Z,.55,false])}}}

// ================================================================ Harpers, s 376 to 406: pink flats with a round window at one corner and round balconies at the other, a dark stair tower, and tall
// black columns under them
blocks.harpers={plan:[[376.4,-12.9],[406.3,-13.3],[406.3,-46],[376.4,-46]],draw(){
 let W=wall(376.4,406.4,-12.9,-13.3),{f,A}=W,PINK=tone(0xe8b0a9),TOWER=tone(0x555b64),HIGH=tone(0xc6cfcb),SLAB=tone(0xa3a19a),INK=tone(0x2c3036),RIM=tone(0xe6e8e6),PLASTER=tone(0xbab7ae),TILE=tone(0x84503e),FOOT=5.95,S=2.9,R=1.5
 // the pink walls, with a round corner on the left
 W.body(376.7+R,402.1,FOOT,26.05,33,PINK,{sides:[0,1,3],top:null});{let g=look(f,A(376.7),0,3),n=6;for(let i=0;i<n;i++){let P=t=>[A(376.7)-R+R*sin(t),R-R*cos(t)],[a,b]=P(i*PI/2/n),[u,v]=P((i+1)*PI/2/n);face('shell',[at3(f,a,b,FOOT),at3(f,u,v,FOOT),at3(f,u,v,26.05),at3(f,a,b,26.05)],[f.ux*(a-A(376.7)+R)-f.uz*(b-R),0,f.uz*(a-A(376.7)+R)+f.ux*(b-R)],PINK)}
  box_('shell',f,A(376.7)-.1,(R+33)/2,FOOT,.2,26.05-FOOT,33-R,PINK)}
 W.box(376.7,402.1,26,26.12,0,tone(0x9a8f8b),{from:-33,kind:'shell'});W.body(380.1,401.7,26.05,33,30,HIGH);W.body(384.5,389.4,FOOT,34.4,30,TOWER,{out:.35,type:20});W.box(376.4,402.1,25.75,26.25,.06,PINK,{from:-.2});W.box(380.1,401.7,32.75,33.1,.05,HIGH,{from:-.2})
 // windows: grey steel with a pale rim on two sides
 let win=(s,y,w,h,o)=>{W.pane(s,y,w,h,{out:o,rim:.03});W.box(s-w/2-.08,s+w/2+.12,y-.14,y-.03,o+.14,RIM,{from:o});W.box(s+w/2+.02,s+w/2+.12,y-.05,y+h+.05,o+.14,RIM,{from:o})}
 for(let i=0;i<9;i++){let y=6.95+i*S,high=i>6;for(let s of [381.55,383.6])win(s,y,1.05,1.15,0);for(let s of [390.3,392.35,394.4,396.45,398.6,400.55])win(s,y,1.05,1.15,0);for(let s of [385.95,388])win(s,y+.05,1.15,1.25,.35)
  if(!high){let c=y+.57,[X,Z]=f.at(A(378.25),0);W.disc(378.25,c,.6,RIM,.05);W.disc(378.25,c,.5,tone(0x39434c),.07);W.box(378.22,378.28,c-.5,c+.5,.1,DARK);W.box(377.75,378.75,c-.03,c+.03,.1,DARK)
   W.shape([[379.3,c-.3],[379.45,c-.5],[379.95,c-.58],[379.95,c+.58],[379.45,c+.5],[379.3,c+.3]],tone(0x39434c),.06);W.box(379.95,380.03,c-.62,c+.62,.12,RIM)}}
 for(let i=1;i<9;i++)W.box(384.5,389.4,FOOT+i*S-.03,FOOT+i*S+.03,.37,tone(0x43484f))
 // the balconies: a parapet that runs out in a half round, and the wall behind it standing back
 W.body(402.1,405,FOOT,24,31,PINK,{out:-2,sides:[0,1,2],top:null});let edge=(y0,y1)=>{let n=7,a0=A(402.1),r=1.95,P=[[a0,0],[A(404.3),0]],m=A(404.3);for(let i=1;i<=n;i++){let t=i*PI/2/n;P.push([m-r*sin(t),r-r*cos(t)])}P.push([m-r,3.2])
  P.slice(1).forEach((q,i)=>{let p=P[i],o=[-(q[1]-p[1]),0,0],nx=(q[1]-p[1]),nb=-(q[0]-p[0]),k=[f.ux*-nx-f.uz*-nb,0,f.uz*-nx+f.ux*-nb];face('shell',[at3(f,...p,y0),at3(f,...q,y0),at3(f,...q,y1),at3(f,...p,y1)],[f.uz*1+-f.ux*i*.3,0,-f.ux*1-f.uz*i*.3],PINK)})
  for(let [y,o] of [[y0,-1],[y1,1]])face('shell',[...P,[a0,3.2]].map(q=>at3(f,...q,y)),[0,o,0],PINK)}
 for(let i=0;i<7;i++){edge(FOOT+i*S-(i?.45:0),FOOT+i*S+.85);if(i<6)for(let s of [402.95,404.3])W.pane(s,FOOT+i*S+.1,.8,2.1,{out:-2})}edge(FOOT+7*S-.6,FOOT+7*S-.15)
 // the slab, the columns, and the tall dark doors behind them
 W.box(376.2,407,FOOT-.42,FOOT,.55,SLAB,{from:-9});W.body(376.7,405.8,-2.5,FOOT,20,PLASTER,{out:-2.6,top:null})
 for(let [a,b,n] of [[377.1,379.5,2],[380.55,383.3,2],[384.35,387.9,3],[389,393,3],[394.1,397.1,2],[398.2,400.6,2],[401.6,405.2,3]]){W.box(a,b,0,5,-2.5,INK,{from:-2.6,type:13});for(let i=0;i<n;i++)for(let [y,h] of [[2.55,2.3],[.1,2.3]])W.pane(a+(b-a)*(i+.5)/n,y,(b-a)/n-.2,h,{out:-2.5,nx:1,rim:.05,frame:tone(0x3f454b)})}
 for(let s of [380,383.8,388.4,393.5,397.6,401])W.box(s-.24,s+.24,-.2,FOOT-.4,-2.3,TILE,{from:-2.6,type:20})
 for(let s of [380.5,385,389.2,393.4,397.5,401.6,405.6])W.column(s,-.35,FOOT-.4,.23,INK)
 W.text('HARPERS',387,4.95,3.3,.55,0x16181b,-.1);for(let s of [385.8,387,388.2])W.box(s-.02,s+.02,5.2,FOOT-.4,-.1,INK,{from:-.14})
 for(let s of [391.2,395.7,400.3]){let [x,z]=C.spot(s,-6.9),g=grid(x,z,f.ux,f.uz),y=gnd(x,z)-W.Y;box_('trim',g,0,0,y-.1,1.25,1.05,1.25,tone(0x3f5b46),13);furniture.push([x,z,x,z,.7,false])}
 W.body(392,397,33,34.6,14,HIGH,{out:-8})}}

// ================================================================ Stadium on Main, s 272 to 301: boards of pale wood round a long band of glass, over African Bank and a way in under a dark canopy
blocks.stadium={plan:[[276.9,-13],[300.6,-13],[300.6,-36],[272,-36],[272,-17.5]],draw(){
 let W=wall(276.9,300.6,-13),{f,A}=W,PLASTER=tone(0xb9b9b7),WOOD=tone(0xb08d5e),SLATS=tone(0x85796f),GLASS=tone(0x3a4652),INK=tone(0x202326),PALE=tone(0xc3c6c8),BASE=tone(0x7f7b77)
 let [cx,cz]=C.spot(272,-17.5),[dx,dz]=C.spot(276.9,-13),l=hypot(dx-cx,dz-cz),c=grid((cx+dx)/2,(cz+dz)/2,(cx-dx)/l,(cz-dz)/l),end=f.back(cx,cz),back=23
 // boards: long thin shadows between them
 let boards=(g,a0,a1,y0,y1,o,colour)=>{box_('trim',g,(a0+a1)/2,-o/2,y0,a1-a0,y1-y0,o,colour,13);for(let y=y0+.24;y<y1-.05;y+=.24)box_('trim',g,(a0+a1)/2,-o/2-.004,y,a1-a0-.02,.025,o,tone(0x6d5a44),13)}
 let on=(a,b,y0,y1,o,colour)=>{let u=[A(a),A(b)].sort((p,q)=>p-q);boards(f,...u,y0,y1,o,colour)}
 // the walls: a front, a cut corner, and the long side in Hawthorne Road
 let ring=[[A(300.6),0],[A(276.9),0],end,[end[0],back],[A(300.6),back]];for(let [i,j] of [[0,1],[1,2],[2,3],[3,4],[4,0]]){let p=ring[i],q=ring[j],n=[-(q[1]-p[1]),q[0]-p[0]],o=[f.ux*-n[0]-f.uz*-n[1],0,f.uz*-n[0]+f.ux*-n[1]];face('shell',[at3(f,...p,-2.5),at3(f,...q,-2.5),at3(f,...q,12.1),at3(f,...p,12.1)],[-o[0],0,-o[2]],PLASTER)}
 face('shell',ring.map(q=>at3(f,...q,11.7)),up,0x9b9994);on(276.9,297.8,5.35,7.1,.09,WOOD);on(276.9,298.9,10.75,11.7,.09,WOOD);on(297.8,298.9,5.35,10.75,.09,WOOD);on(276.9,278,7.1,10.75,.09,WOOD);W.box(283.5,300.6,11.7,12.15,.12,PALE);on(276.9,283.5,11.7,13.1,.12,SLATS)
 W.pane(287.9,7.15,19.7,3.55,{out:.02,nx:14,ny:3,rim:.05,frame:GLASS})
 W.box(276.9,300.6,-.4,.42,.05,BASE);W.pane(282.6,.45,10.7,2.95,{out:.02,nx:8,ny:1,rim:.06,frame:GLASS});W.pane(279.5,.05,1.75,2.6,{out:.09,nx:2,rim:.09,frame:tone(0xa9adb0)})
 for(let [s,t] of [[277.6,278.4],[281,282.2],[282.6,283.8],[284,285.1]]){W.box(s,t,.9,2.6,.16,tone(0xdfe5ea),{type:13});W.disc((s+t)/2,1.15,.38,tone(0x23345e),.18,.2)}
 for(let i=0;i<9;i++){let s=285.4+i*.29;for(let j=0;j<4;j++)W.shape([[s,.6+j*.7],[s+.145,.78+j*.7],[s+.29,.6+j*.7],[s+.29,.75+j*.7],[s+.145,.93+j*.7],[s,.75+j*.7]],tone(j%2?0x8fa4a8:0xb9c6c6),.13)}
 W.box(278.1,281,3.55,4.1,.14,tone(0x2a3668),{type:13});W.text('African Bank',279.6,3.83,2.5,.42,0xf2f4f8,.16)
 // the way in, dark, under a canopy
 W.box(291.3,296.1,0,3.75,.03,INK,{type:13});W.shop(292,295.4,.05,2.7,INK,{bay:1.7,door:0,out:.05});W.box(288.3,296.5,3.75,4.25,1.6,tone(0x54585c))
 W.box(298.9,300.5,10.6,12.9,.3,INK,{type:13});W.text('S.O.M',299.7,12.2,1.35,.62,0xf2f2f0,.32);W.box(298.95,300.45,10.7,11.5,.33,tone(0xe6e4de),{type:13});W.text('STADIUM ON MAIN',299.7,11.1,1.4,.2,0x8a2f2a,.35)
 // the corner: brown slats over tall glass, with a red board
 {let p=(a,y,w,h,o,colour)=>box_('trim',c,a,-o/2,y,w,h,o,colour,13);boards(c,-l/2,l/2,3.9,13.1,.1,SLATS);opening(...c.at(0,0),.45,l-.3,3.35,c.uz,-c.ux,GLASS,{round:false,nxw:5,nyw:1,bar:GLASS,rim:.06});p(0,-.4,l,.82,.06,BASE);p(-.2,7,4.2,4.6,.2,tone(0xd8433c));p(-.2,8.2,3.2,.5,.23,tone(0xf0e9e4));p(-.6,9.4,2.2,.4,.23,tone(0xf0e9e4));p(-1.2,4.9,1.7,1.5,.2,tone(0xb9342e));p(-1.2,5.2,1.3,.9,.23,tone(0xeee6da));p(1.4,5.6,2,.5,.2,tone(0xe9e7e2));p(1.4,4.6,2,.5,.2,tone(0x3a76b0))}
 {let g=look(f,end[0],0,3),q=(b,y,w,h,o,colour)=>box_('trim',g,b,-o/2,y,w,h,o,colour,13),b0=end[1];boards(g,b0,b0+8,5.4,13,.1,SLATS);for(let i=0;i<4;i++)opening(...g.at(b0+10.5+i*2.4,0),7.1,1.7,3.2,g.uz,-g.ux,GLASS,{round:false,nxw:2,nyw:2,bar:GLASS,rim:.06});opening(...g.at(b0+4,0),.45,7,3.3,g.uz,-g.ux,GLASS,{round:false,nxw:5,nyw:1,bar:GLASS,rim:.06});q(b0+13,.05,7,3,.05,tone(0x8c9094))}
 W.body(285,291,11.7,13.6,9,PALE,{out:-8})}}

// ================================================================ the front of Cavendish Connect, s 275 to 354: blank cream panels over a row of round columns with black feet, shop windows papered with
// pictures, a concrete canopy on the northern half and one of tin over each bay of the rest. claremont-main.js draws the walls
C.cavendishFront=()=>{
 let W=wall(275.2,353.7,12.5),{f,A}=W,CREAM=tone(0xe9e6da),LEDGE=tone(0xd6d2c5),COLUMN=tone(0xc9c6ba),FEET=tone(0x202225),FRAME=tone(0x6f706c),NAVY=tone(0x1e2a5c),GREEN=tone(0x3f8a48),TIN=tone(0xb5b3ab),G=-.35,TALL=4.2,INK=tone(0x1d1f22)
 let grid_=Array.from({length:16},(_,i)=>275.6+i*5.04),bay=(a,b,fn)=>{let s=a+.46,t=b-.46;W.box(s,t,0,TALL,.03,INK,{type:13});fn(s,t);let n=Math.round((t-s)/1.05);for(let i=0;i<=n;i++)W.box(s+(t-s)*i/n-.035,s+(t-s)*i/n+.035,0,TALL,.14,FRAME);for(let y of [.04,3.22,TALL-.05])W.box(s,t,y-.04,y+.04,.13,FRAME);W.box(s,t,-1.2,.12,.12,tone(0x85877f))}
 let glass=(s,t,y0,y1,c)=>W.pane((s+t)/2,y0,t-s,y1-y0,{nx:1,rim:0,bar:c}),navy=(s,t,y=.1)=>W.box(s,t,y,3.2,.06,NAVY,{type:13}),light=(s,t)=>W.box(s,t,3.3,4.1,.05,tone(0x232c4e),{type:13})
 let fruit=[tone(0xd9b48a),tone(0xb8322a),tone(0x6f9a3a),tone(0xd9732c),tone(0x8a2430),tone(0xe3b83c)],turquoise=(s,t)=>W.box(s,t,.1,.85,.075,tone(0x7fd0cf),{type:13})
 let clicks=(s,t,name=true)=>{navy(s,t);light(s,t);if(name){W.text('CLICKS',(s+t)/2+.25,2.95,2.1,.42,0xf4f5f8,.09);W.disc((s+t)/2-1.15,2.95,.2,tone(0x7ab83a),.09)}}
 let CONTENT=[(s,t)=>{W.picture(s,t,.85,3.2,fruit);turquoise(s,t);light(s,t)},(s,t)=>{W.picture(s,t,.85,3.2,[tone(0x7a3426),tone(0xc9803c),tone(0x8f3a26),tone(0xe0b45a),tone(0x5c7a34),tone(0xb84a2c)]);turquoise(s,t);light(s,t)},(s,t)=>{W.picture(s,t,.85,3.2,[tone(0xc9a58a),tone(0xa8392c),tone(0xd98a6a),tone(0x8a2a24),tone(0xe8d2b8)]);turquoise(s,t);light(s,t)},
  null,null, // bare walls under the air ducts, and a door
  (s,t)=>{W.picture(s,t,.1,3.2,[tone(0xeadfbe),tone(0xd8bc82),tone(0xf4efdf),tone(0xc9a566),tone(0xf0e6c8)]);light(s,t)},(s,t)=>{clicks(s,t);W.text('feel good pay less',(s+t)/2,1.7,2.4,.3,0xdfe6f4,.09)},(s,t)=>{W.picture(s,t,.1,3.2,[tone(0xc9d3e4),tone(0xe3c46a),tone(0xd97a9a),tone(0xf0e4b8),tone(0x7f93c0),tone(0xe8a9b8)]);light(s,t)},
  (s,t)=>{clicks(s,t);W.disc((s+t)/2,1.65,.42,tone(0x6fb53a),.09);W.box((s+t)/2-.28,(s+t)/2+.28,1.59,1.71,.11,0xf4f4f0);W.box((s+t)/2-.06,(s+t)/2+.06,1.37,1.93,.112,0xf4f4f0)},(s,t)=>{W.picture(s,t,.1,3.2,[tone(0xe7b9bd),tone(0xd9667a),tone(0xf2dcd8),tone(0xc23c4c),tone(0xe59a72)]);W.box(s-.1,t+.1,3.25,4.15,.2,INK,{type:13});W.text('CLICKS',(s+t)/2+.2,3.7,2.5,.56,0xf4f5f8,.22);W.disc((s+t)/2-1.4,3.7,.27,tone(0x7ab83a),.22)},
  (s,t)=>{clicks(s,t);W.text('feel good pay less',(s+t)/2,1.7,2.4,.3,0xdfe6f4,.09)},(s,t)=>{W.picture(s,t,.1,3.2,[tone(0xe9e2cc),tone(0xf2ecd9),tone(0xe3c44a),tone(0xf6f3ea),tone(0xb9b49a)]);light(s,t)},
  (s,t)=>{W.shop(s,t,.1,3.2,INK,{bay:2.1,door:.4,out:.05});W.box(s,t-1.2,3.35,4,.2,tone(0xe6e8e2),{type:13});W.box(t-1.9,t-1.2,3.35,4,.21,tone(0x6fae3e),{type:13});W.text('OLD MUTUAL',(s+t)/2-1,3.68,2.1,.32,0x2f6b45,.23);W.box(t-.9,t-.1,.4,3,.08,GREEN,{type:13})},(s,t)=>{W.shop(s,t,.1,4.1,INK,{bay:2.1,out:.05});W.box(s,t,1.15,1.95,.08,tone(0x7fb98a),{type:13});W.disc((s+t)/2,1.65,.5,tone(0xd9e4d6),.095)},
  (s,t)=>{W.box(s,t,.05,3.3,.06,GREEN,{type:13});W.box(s+1.5,s+2.5,.05,2.7,.08,INK,{type:13});W.text('ATM',s+.8,2.5,.8,.36,0xf0f6f0,.1);W.text('ATM',t-.7,2.5,.8,.36,0xf0f6f0,.1);W.disc(s+.8,1.5,.36,tone(0xe6efe4),.09)}]
 CONTENT.forEach((c,i)=>{if(c)bay(grid_[i],grid_[i+1],c)});W.box(290.8,300.9,0,1.28,.05,FEET,{type:13});W.box(297.9,299.6,.05,2.35,.09,tone(0x7a7f86),{type:13});W.box(298.72,298.78,.05,2.35,.1,FEET);W.box(296.4,297.4,3,3.7,.08,FRAME)
 // the columns, two together where the building is jointed
 for(let [i,s] of grid_.entries()){for(let q of i>10&&i%2?[s-.42,s+.42]:[s])W.column(q,.12,TALL+.35,.41,COLUMN,{foot:FEET,footHigh:1.28})}W.column(298,.12,TALL+.35,.41,COLUMN,{foot:FEET,footHigh:1.28})
 W.box(275.2,353.7,TALL,5.15,.18,LEDGE)
 // the wall above in upright panels, and its cornice
 for(let s=276.9;s<353;s+=1.68)W.box(s-.02,s+.02,5.15,9.8,.03,tone(0x9c998d));W.box(275.2,353.7,5.1,9.8,.015,CREAM);W.box(275.2,353.7,9.75,9.95,.28,LEDGE);W.box(275.2,353.7,9.95,10.7,.5,CREAM);W.box(275.2,281.8,9.95,11.15,.56,CREAM)
 // a slab of concrete with boards slung under it, then single canopies of tin that slope
 W.box(274.6,331.2,4.42,5,2.55,TIN);W.box(274.6,331.2,4.95,5.1,2.6,LEDGE);let sheet=(s,t,y0,y1,o)=>{for(let [q,k] of [[0,1],[-.07,-1]])face('trim',[[s,.05,y1],[t,.05,y1],[t,o,y0],[s,o,y0]].map(([a,b,y])=>at3(f,A(a),-b,y+q)),[0,k,0],k>0?TIN:tone(0x8d8a80));W.box(s,t,y0-.12,y0+.03,o+.04,FRAME,{from:o-.04})}
 for(let i=0;i<11;i++)if(i!==3)sheet(grid_[i]+.55,grid_[i+1]-.55,4.12,4.3,2.2);for(let i=11;i<15;i++)sheet(grid_[i]+.3,grid_[i+1]-.3,4.75,4.5,2.35)
 // two fat ducts that come out of the wall over the bare bay
 for(let i=0;i<3;i++){let s=291.9+i*1.35;for(let [y,b,w,h] of [[4.6,.75,1.15,.9],[4.05,.95,1.1,.62],[3.55,.72,1.05,.55]])box_('trim',f,A(s),-b,y-.4,w,h,h+.35,CREAM,8)}
 // the name, with the corner of a square in front of it
 W.sign('CAVENDISH SQUARE',315.2,7.45,16.4,1.4,0x3b3f47,.34);W.sign('CAVENDISH SQUARE',315.2,7.45,16.4,1.4,0x24272c,.2);for(let [a,b,y0,y1] of [[324,325.9,8.05,8.28],[325.65,325.9,6.7,8.28],[325.1,325.65,6.7,6.92],[324,324.22,7.75,8.05]])W.box(a,b,y0,y1,.34,tone(0x33373e),{from:.1})
 // the rounded house for the machines on the roof
 {let [x,z]=f.at(A(302),7);W.body(299.5,307.5,10.4,15.4,11,CREAM,{out:-3});turned('shell',...f.at(A(299.5),7),[[4,10.4],[4,14.9],[3.6,15.4],[.01,15.42]],18,CREAM)}}
// and the corner towards Vineyard Road, a big window in a blue frame, on the wall `e` of the building
C.cavendishCorner=e=>{
 let g=grid(e.x,e.z,-e.nz,e.nx),l=e.l,BLUE=tone(0x2f5fd0),INK=tone(0x24272b);level(max(gnd(e.x+e.nx,e.z+e.nz),gnd(e.x,e.z)));let Y=max(gnd(e.x+e.nx,e.z+e.nz),gnd(e.x,e.z)),p=(a,y,w,h,o,c)=>box_('trim',g,a,-o/2,y,w,h,o,c,13),w=l-1.1,q=.15
 p(q,3.65,w,6.1,.12,BLUE);opening(...g.at(q+.18,-.1),4.4,w-.75,3.25,g.uz,-g.ux,INK,{round:false,nxw:4,nyw:2,bar:INK,rim:.05});p(q,2.55,w-.1,1.1,.08,tone(0x5d6267));for(let i=1;i<5;i++)p(q-w/2+i*w/5,2.55,.04,1.1,.09,INK);p(q,.05,w-.1,2.5,.07,tone(0xeadfd9));p(q,.05,w-.1,.6,.085,tone(0x86d0cc))
 for(let i=0;i<9;i++){let a=q-w/2+.6+i*(w-1.2)/8,y=1.1+.5*hash(i,3);face('trim',Array.from({length:10},(_,j)=>at3(g,a+.33*cos(j*PI/5),-.09,y+.26*sin(j*PI/5))),[g.uz,0,-g.ux],tone([0xc25a50,0xe9b7a8,0xf3e9e2,0xa83a34][i%4]))}
 for(let i=0;i<4;i++)p(q,8.05+i*.38,w,.09,.14,tone(0xdfe6f5));C.lettering('planet fitness',...((a,b)=>{let [x,z]=g.at(a,b);return [x,Y+8.65,z]})(q-.35,-.2),w*.72,.8,e.nx,e.nz,0xf4f6fb);face('trim',Array.from({length:12},(_,j)=>at3(g,q+w*.36+.52*cos(j*PI/6),-.19,8.65+.52*sin(j*PI/6))),[g.uz,0,-g.ux],tone(0xeef2fa))
 p(0,9.75,l,.2,.28,tone(0xd6d2c5));p(0,9.95,l+.3,1.2,.52,tone(0xe9e6da));p(-l/2+.2,0,.4,9.8,.06,tone(0xe9e6da));p(l/2-.2,0,.4,1.3,.06,INK)}

// ================================================================ Galleria, s 354 to 376: pale concrete with deep square windows, over Dis-Chem and a heavy grey canopy
blocks.galleria={plan:[[354,9.6],[376.2,9.4],[378.6,101.6],[354.5,101.7]],draw(){
 let W=wall(354,376.2,9.6,9.4),{f,A}=W,WALL=tone(0xb9bbbb),CANOPY=tone(0x7d8184),INK=tone(0x26292c),GREEN=tone(0x2f7d3f),FRAME=tone(0x4e5357),TOP=12.4
 W.body(358.6,376.2,-2.5,TOP,40,WALL,{top:null});W.body(354,358.6,-2.5,4.9,40,WALL,{out:-.4,top:0x9b9994,sides:[0,1,2,3]});W.body(354.4,376.2,-2.5,9.6,92,WALL,{out:-40});W.box(358.6,376.2,TOP-.8,TOP-.75,0,INK,{from:-39.8});for(let [a,b,o,k] of [[358.6,376.2,.06,-.24],[358.6,358.9,.06,-40],[375.9,376.2,.06,-40]])W.box(a,b,TOP-.1,TOP+.12,o,WALL,{from:k})
 // each window lies at the back of a deep square hole
 for(let y of [5.75,8.95])for(let i=0;i<6;i++){let s=360.75+i*2.92;W.box(s-1,s+1,y,y+2,.02,INK,{type:13});W.pane(s-.12,y+.12,1.5,1.35,{out:-.02,nx:2,rim:.04,frame:tone(0xb4bcc0)});for(let [a,b,y0,y1,c] of [[s-1,s-.88,y,y+2,0x8f9293],[s+.88,s+1,y,y+2,0xd3d5d5],[s-1,s+1,y,y+.1,0xd3d5d5],[s-1,s+1,y+1.55,y+2,0x54585b]])W.box(a,b,y0,y1,.12,tone(c),{type:13})}
 for(let y of [5.2,8.4,11.5])W.box(358.6,376.2,y,y+.03,.015,FRAME);for(let i=0;i<7;i++)W.box(359.28+i*2.92-.015,359.28+i*2.92+.015,3.9,TOP-.1,.015,tone(0xa2a5a5))
 // the canopy and the shop under it, papered over with pictures
 W.box(358.3,376,3.15,3.95,2.1,CANOPY);W.box(358.5,375.8,3.1,3.16,2,tone(0xe2e2de));W.box(358.6,376.2,-.2,3.15,.06,FRAME)
 W.box(362.2,374.4,.25,2.85,.1,GREEN,{type:13});let tri=(s,t,c,k)=>W.shape(k?[[s,2.85],[t,2.85],[(s+t)/2,.25]]:[[s,.25],[t,.25],[(s+t)/2,2.85]],c,.12);tri(366.4,369.4,tone(0x4a5a72),1);tri(364.95,367.9,tone(0xd8a860),0);tri(363.5,366.4,tone(0xc98a48),1);W.disc(367.9,1.75,.3,tone(0x7a5240),.13);W.shape([[367.45,1.45],[368.35,1.45],[368.05,.8],[367.75,.8]],INK,.13);for(let s of [366.2,366.65,364.6,365,365.4])W.shape([[s-.13,.6],[s+.13,.6],[s+.1,1.75],[s-.1,1.75]],INK,.135)
 for(let [a,b,c,d] of [[366.4,367.9,369.4,2.85],[364.95,366.4,367.9,.25],[363.5,364.95,366.4,2.85]])for(let [u,v] of [[a,b],[b,c]]){let y0=d,y1=d>1?.25:2.85;W.shape([[u-.05,u===a?y0:y1],[u+.05,u===a?y0:y1],[v+.05,u===a?y1:y0],[v-.05,u===a?y1:y0]],tone(0xeceeea),.14)}
 W.text('Dis-Chem',371.9,2.25,2.9,.72,0xf4f6f2,.13);W.text('PHARMACIES',371.9,1.62,2.6,.42,0xe8c23c,.13);W.box(370.2,373.6,.75,1.2,.12,tone(0xeceee8),{type:13});W.text('BETTER HEALTH STARTS HERE',371.9,.98,3.1,.26,0x2f7d3f,.14)
 W.pane(361.2,.05,.9,2.1,{out:.08,nx:1});W.shop(374.6,376,.05,2.8,INK,{bay:1.4,door:0,out:.08});W.box(374.2,376.15,3,4.1,2.25,GREEN,{from:2.12,type:13});W.text('Dis-Chem',375.2,3.75,1.7,.44,0xf4f6f2,2.27);W.text('PHARMACY',375.2,3.3,1.5,.3,0xe8c23c,2.27)
 W.shop(354.6,358.3,.05,2.8,INK,{bay:1.9,door:.1,out:-.3});W.box(354.2,358.6,3.05,3.2,.9,tone(0xc9cbca),{from:-.4})
 // the side towards Ackermans: a tall green poster
 {let g=look(f,A(376.2),0,3),q=(b,y,w,h,o,c)=>box_('trim',g,b,-o/2,y,w,h,o,c,13);q(6.4,5.6,5.2,6,.16,INK);q(6.4,5.72,4.96,5.76,.19,tone(0x4fc06a));for(let i=0;i<5;i++)q(5.6-(i%2)*.25,10.6-i*.55,2.8-(i%3)*.4,.26,.21,tone(i>2?0xd9efdc:0x2a5a3a));q(7.9,6.1,1.6,.7,.22,INK);q(8,4.75,2.6,.5,.16,INK);text(g,8,-.2,5,W.Y,'TRACTOR',2.2,.32,0xf0f0ec)}}}

// ================================================================ the fronts of the Ackermans building, s 380 to 421: grey-green painted brick between heavy mouldings, one long dark window, and a deep
// canopy. `k` draws on one wall, see kit() in claremont-main.js
C.ackermans=k=>{
 let road=k.road,BRICK=0x6d7570,MOULD=0x87908c,DARKER=0x5b635f,l=k.l;if(l<2)return
 for(let [y,h,o,c,t] of [[3.6,1.95,.03,BRICK,20],[7.35,2.1,.03,BRICK,20],[5.5,.12,.12,MOULD],[6.72,.22,.12,MOULD],[6.98,.2,.2,MOULD],[7.2,.14,.12,DARKER],[9.4,.2,.14,MOULD],[9.62,.62,.2,MOULD],[10.25,.16,.3,MOULD],[10.42,.36,.36,MOULD]])k.all(y,h,o,c,t)
 k.glass(-1e4,1e4,5.62,1.1,0x2c3238,{bay:1.35,frame:0x24282b,out:.04})
 k.all(2.85,.3,2.1,MOULD);k.all(3.15,.22,2.2,DARKER);k.all(3.36,.4,2.3,MOULD);k.all(2.8,.06,2,0xd9d9d2)
 k.all(-.2,3,.02,road?0xa79c90:0x6b706c);if(!road){if(l>8)for(let n=Math.round(l/6),i=0;i<n;i++)k.part(((i+.5)/n-.5)*l,.03,.1,2.6,4.6,.05,i%3?0x33383b:0xd9d6cf);return}
 // white boards at the corner, the shop, and the bare tiled wall with its steel doors
 if(l<12){k.part(0,.32,8.3,1.35,min(l-.6,5.6),.08,0xf0f0ec);C.lettering('CAVENDISH SQUARE',k.e.x+k.e.nx*.44,k.y0+8.97,k.e.z+k.e.nz*.44,min(l-1.2,4.4),.62,k.e.nx,k.e.nz,0x33373d);k.part(0,.16,4,1.2,min(l-.8,5),.12,0x2f7d46);C.lettering('ACKERMANS',k.e.x+k.e.nx*.32,k.y0+4.6,k.e.z+k.e.nz*.32,min(l-1.4,4.4),.72,k.e.nx,k.e.nz,0xf4f6f2);k.part(0,.03,2.2,.55,2.8,.12,0x2f7d46);C.lettering('ACKERMANS',k.e.x+k.e.nx*.18,k.y0+2.48,k.e.z+k.e.nz*.18,2.4,.36,k.e.nx,k.e.nz,0xf4f6f2);k.part(0,.03,0,2.15,2.8,.05,0x20262a);for(let j of [-1,0,1])k.part(j*1.35,.09,0,2.15,.08,.06,0x8b9195);return}
 k.slab(389,411,.02,.24,.05,0x1f2a26);for(let y of [.62,1.24,1.86,2.42])k.slab(389,401.4,y,.02,.035,0x8d8378);for(let s=389.6;s<401.4;s+=1.24)k.slab(s,s+.02,.26,2.5,.034,0x8d8378)
 k.slab(380.2,389,.02,2.76,.04,0x1c2522);k.slab(382.6,388.9,.5,2.2,.07,0xe6e3e0);k.words('ACKERMANS',385.9,1.65,.52,2.7,0x2f7d46,{out:.1});for(let [s,y,r] of [[387.9,1.9,.34],[383.7,2,.32]]){k.slab(s-r,s+r,y-r,r*2,.09,0x6b4636);k.slab(s-.5,s+.5,y-1.35,1,.085,0xf4f2f0)}
 for(let s of [380.9,381.8])k.slab(s-.4,s+.4,.1,2.1,.06,0x2a3330);for(let s of [391.4,399.2]){k.slab(s-.85,s+.85,.05,2.15,.07,0x646b71);k.slab(s-.01,s+.01,.05,2.15,.08,0x33383c)}
 k.slab(401.5,403.8,.02,2.75,.05,0x7a7d84);k.slab(402.1,403.4,.05,2.2,.08,0x5d636a)
 k.slab(403.9,411.4,2.55,.3,.09,0x1f2a26);k.words('ACKERMANS',407.6,2.7,.24,1.7,0xe9ede8,{out:.12});k.glass(404,411.4,.25,2.3,0x3a4248,{bay:1.8,frame:0x4a5054,out:.05});for(let [s,c] of [[404.9,0xc94a3e],[406.2,0xe6e2da],[407.4,0x3f6fae],[408.8,0xd9a23c],[410.2,0xb04a6a]])k.slab(s-.22,s+.22,.5,1.35,.075,c)}

// ================================================================ Buchanan's Chambers, s 434 to 494, at the corner of Warwick Street: white walls with a ribbon of windows under a steel sunscreen, over a long
// dark canopy and shops. The corner is cut off and dark grey, with a fan of glass and steel over its door
{const PLAN=[[437.6,12.8],[494.2,12.8],[494,37.1],[489.6,38.2],[491.7,44.8],[441.7,59.8],[438.2,58.1],[432.9,36.3],[433.9,15.4]],IN=[455,30]
blocks.buchanans={plan:PLAN,draw(){
 let W=wall(437.6,494.2,12.8),{f,A,Y}=W,WHITE=tone(0xd0d1d6),CHAR=tone(0x3a3c41),INK=tone(0x1c1e21),STONE=tone(0x807d79),CREAM=tone(0xc4bbac),STEEL=tone(0x2a2d31),SLAT=tone(0x5f6267),LIGHT=tone(0xaeb1b4),NAME=0xe4e6e9,TOP=12.5
 let K=side([437.6,12.8],[433.9,15.4],IN,Y),Z=side([433.9,15.4],[432.9,36.3],IN,Y),G=side([432.9,36.3],[438.2,58.1],IN,Y),l=K.l
 shell(PLAN,-2.5,TOP,WHITE,{top:0x8f9193,skip:[6,8]});K.box(0,l,-2.5,TOP,.02,CHAR,{type:13});G.box(0,G.l,-2.5,TOP,.02,tone(0xa19f9c))
 // the ribbon of windows, and the sunscreen over it on steel beams
 for(let [a,b] of [[438.3,449.6],[459,489.8]]){let n=round((b-a)/.94),w=(b-a)/n;W.pane((a+b)/2,10.5,b-a,1.2,{nx:n,rim:.06,frame:LIGHT});for(let i=1;i<n;i+=3)W.box(a+i*w,a+(i+1)*w,11.24,11.3,.13,LIGHT)}
 {let line=[[494.2,12.8],[437.6,12.8],[433.9,15.4],[432.9,36.3]];for(let i=0;i<9;i++)band(line,IN,.4+i*.21,12.36+i*.065,12.4+i*.065,SLAT,{from:.27+i*.21});band(line,IN,2.22,12.86,13,STEEL,{from:2.12})
  for(let [Q,a,b] of [[W,438.3,493.8],[K,.8,l-.7],[Z,.6,20.6]])for(let t=a;t<=b;t+=1.66)bar(at3(Q.f,Q.A(t),0,12.22),at3(Q.f,Q.A(t),-2.16,12.88),.12,STEEL)}
 // a gallery of steel round the corner, in front of the windows there
 {let line=[[440.6,12.8],[437.6,12.8],[433.9,15.4],[433.8,17.9]];band(line,IN,1.15,9.42,9.58,STEEL);for(let y of [9.85,10.1,10.35])band(line,IN,1.12,y,y+.02,SLAT,{from:1.1});band(line,IN,1.17,10.6,10.66,STEEL,{from:1.1});K.pane(l/2,10.3,3.5,1.4,{nx:4,frame:INK})
  for(let [Q,t] of [[W,440.5],[W,439.3],[W,438.2],[K,.3],[K,1.55],[K,2.9],[K,l-.35],[Z,.5],[Z,1.5],[Z,2.4]]){Q.box(t-.03,t+.03,9.5,10.66,1.16,STEEL,{from:1.1});Q.box(t-.05,t+.05,9.05,9.45,.95,STEEL)}}
 // the stairs behind upright louvres, and a long band of them
 let louvre=(Q,a,b)=>{Q.box(a,b,7.03,8.1,.1,INK,{type:13});for(let i=0;i<6;i++)Q.box(a,b,7.13+i*.17,7.2+i*.17,.17,SLAT,{from:.1});for(let y of [6.9,8.08])Q.box(a-.5,b+.5,y,y+.13,.25,tone(0x7d8086));for(let t of [a-.1,b+.1])Q.box(t-.22,t+.22,7.03,8.08,.15,LIGHT)}
 W.box(450.3,453.4,3.9,TOP-.1,.06,INK,{type:13});for(let y=4;y<TOP-.15;y+=.19)W.box(450.25,453.45,y,y+.055,.26,tone(0x6b6e74),{from:.16});louvre(W,459.2,489.8);louvre(Z,8.9,20.3);louvre(G,2.4,G.l-2.4)
 for(let s of [463.9,468.8,473.8,478.7,483.7]){W.box(s-.1,s+.1,5.3,10.2,.52,STEEL,{from:.34});W.box(s-.1,s+.1,10,10.2,.52,STEEL);W.box(s-.1,s+.1,7.35,7.8,.52,STEEL);W.box(s-.1,s+.36,5.2,5.36,.52,STEEL)}
 // boards on the wall
 {let shoe=(s,y,k,c,sole)=>{W.shape([[0,.14],[1.62,.18],[1.56,.4],[1.05,.52],[.66,1.08],[.06,1.1],[-.04,.6]].map(([u,v])=>[s-u*k,y+v*k]),c,.235);W.shape([[-.04,0],[1.62,.04],[1.66,.2],[-.04,.16]].map(([u,v])=>[s-u*k,y+v*k]),sole,.24)}
  W.box(442.6,449.1,5.9,9.4,.2,INK);W.box(442.75,448.95,6.05,9.25,.22,tone(0xb5a8a3),{type:13});shoe(446.6,7.1,1.1,tone(0x6d5f86),tone(0x6d5f86));shoe(446.4,8,1.1,tone(0x35363c),tone(0xd8d4d0));shoe(448.4,6.5,1,tone(0x3c3d44),tone(0xd8d4d0));shoe(448,6.3,.8,tone(0x6d5f86),tone(0x6d5f86));W.sign('CREATE',447.7,8.85,2,.3,0x453d42,.24);W.sign('NEXT',444.3,7.45,2.3,.26,0x3a3840,.25)}
 W.box(437.9,442.3,8.2,9.3,.14,INK,{type:13});W.sign('STBB',440.1,8.75,2.5,.62,NAME,.2);W.box(437.75,442.3,5.95,7.1,.14,INK,{type:13});W.sign('sportscene',440,6.5,4,.66,NAME,.2)
 W.box(473.7,477.2,3.55,5.35,1.5,INK,{from:1.42,type:13});W.box(473.8,477.1,3.6,4,1.52,tone(0xc8642c),{from:1.42,type:13});W.sign('PRIME OFFICE SPACE',475.45,5.08,3,.2,0xe9e9e6,1.54);W.sign('TO LET',475.45,4.52,2.9,.6,0xf2f2ee,1.54);W.sign('073 000 0000',475.45,3.8,2.6,.2,0x1c1e21,1.55);for(let s of [474,476.9])W.box(s-.04,s+.04,3.4,5.6,1.42,STEEL,{from:1.36})
 // the canopy, higher by the corner, where steel slats hang from its edge
 for(let [Q,a,b,c,posts] of [[W,438.4,455,449.8,[449.6,445.2,440.8]],[Z,.5,20.9,11.9,[.75,6.2,11.7]]]){Q.box(a,b,3.32,3.92,1.85,CHAR,{type:13});Q.box(a+.1,b,3.26,3.32,1.8,CREAM);for(let i=0;i<6;i++)Q.box(a+.3,c,2.5+i*.15,2.545+i*.15,1.98,STEEL,{from:1.74});for(let t of posts)Q.box(t-.07,t+.07,2.45,4.35,2,STEEL,{from:1.84})}
 W.box(455,494.2,3.05,3.5,1.85,CHAR,{type:13});W.box(455,494.2,2.99,3.05,1.8,CREAM)
 // the shops between piers of grey stone
 W.box(437.6,494.2,-2.5,3.3,.03,CHAR,{type:13});W.box(437.6,494.2,-1.2,0,.07,tone(0x6d6a67),{type:13});let pier=(a,b)=>W.box(a,b,-1.2,2.3,.12,STONE,{type:13}),shop=(a,b,y0,y1,more={})=>W.shop(a,b,y0,y1,INK,{bay:(b-a)/max(1,round((b-a)/1.9)),out:.09,...more})
 for(let q of [[439.9,440.2],[441.85,442.65],[449.2,450.1],[452.4,453.2],[456.6,459.1],[465.35,466.25],[477.75,479.4],[492.75,494.15]])pier(...q)
 shop(438.3,439.85,-.35,1.95);shop(440.25,441.8,-.35,1.95);shop(453.25,454.6,-.2,1.95);shop(455,456.5,-.2,1.95);shop(462.9,465.3,.04,2.15);shop(466.3,471.7,.04,2.15);shop(474.2,477.7,.04,2.15);shop(479.45,484.9,.12,2.15);shop(487.9,492.7,.12,2.15)
 W.box(442.7,449.15,-1.2,3.25,.16,INK,{type:13});W.shop(443.3,448.7,-.48,1.85,INK,{bay:2.7,door:0,out:.18});W.sign('sportscene',446.1,2.55,3.9,.56,NAME,.36)
 W.box(450.15,452.35,-1.2,1.95,.1,tone(0x55534f),{type:13});for(let s of [450.72,451.78])W.box(s-.5,s+.5,-.45,1.85,.13,tone(0x918e89),{type:13});W.box(451.6,451.9,.4,.9,.15,INK,{type:13})
 W.box(459.2,462.4,-.2,2.2,.06,INK,{type:13});W.shop(459.5,462.1,-.12,2,INK,{bay:2.6,door:0,out:.08});for(let s of [455.7,460.7])W.sign('F I X',s,2.45,1.7,.6,0xd9dbdd,.45)
 W.shop(471.9,474.1,.02,2.15,INK,{bay:2.2,door:0,out:.08});W.box(471.8,474.2,2.25,3,.22,INK,{type:13});W.sign('studio',473.3,2.75,.95,.32,0xf2f2f0,.25);W.box(472.9,473.75,2.32,2.52,.24,tone(0xc2302c),{type:13});for(let [s,y] of [[472.7,2.77],[472.35,2.77],[472.7,2.47],[472.35,2.47]])W.disc(s,y,.17,tone(0xc2302c),.24),W.disc(s,y,.1,INK,.245);W.box(468.2,468.42,2.3,2.95,.6,tone(0xb5302c),{from:.5,type:13})
 W.shop(485,487.75,.02,2.2,INK,{bay:2.75,door:0,out:.08});W.sign('EXACT',486.4,2.75,2.2,.42,0xd9dadb,.1);W.box(492.95,494.1,2.35,2.95,.9,INK,{from:.8,type:13});W.sign('EXACT',493.52,2.65,.95,.22,0xd9dadb,.92)
 // the cut corner: the name, the fan and the door
 K.sign('BC',l/2-.1,7.75,1.5,1.25,0xc9ccd0,.12);K.sign("BUCHANAN'S",l/2,6.82,3.15,.42,0xe4e6e9,.12);K.sign('CHAMBERS',l/2,6.26,2.7,.42,0xe4e6e9,.12)
 K.shop(.75,l-.75,-.55,1.9,INK,{bay:(l-1.5)/2,door:.2,out:.08});K.box(.55,l-.55,2,2.85,.16,INK,{type:13});K.sign('sportscene',l/2,2.42,2.8,.46,NAME,.2)
 {let RIB=tone(0x9c9586),PANE=tone(0xc3c8b6),n=10,P=(i,r,y=0)=>at3(K.f,r*cos(PI*i/n),-r*sin(PI*i/n),4.5+r*.12+y);for(let i=0;i<n;i++){for(let [k,o] of [[1,.02],[-1,-.02]])face('trim',[P(i,.6,o),P(i+1,.6,o),P(i+1,3.1,o),P(i,3.1,o)],[0,k,0],PANE);for(let r of [1.5,2.35,3.12])bar(P(i,r),P(i+1,r),.09,RIB)}
  for(let i=0;i<=n;i++)bar(P(i,.4,-.06),P(i,3.14,-.06),.1,RIB);for(let i of [2,5,8])bar(P(i,2.7),at3(K.f,1.7*cos(PI*i/n),-.05,6.9),.035,STEEL);turned('trim',...K.f.at(0,.1),[[.02,3.95],[.62,4.5],[.62,4.62],[.02,4.64]],14,CHAR)}
 // along Warwick Street
 Z.box(0,20.9,-2.5,3.35,.03,CHAR,{type:13});Z.box(2.1,8.3,-1.2,-.22,.1,tone(0x6d6a67),{type:13});Z.shop(2.2,4.35,-.22,2.35,INK,{bay:2.15,out:.09});Z.shop(4.7,8.2,-.22,2.35,INK,{bay:1.75,out:.09});Z.box(4.35,4.7,-1.2,2.4,.14,tone(0x9a948c));Z.sign('KINGS',7,1.35,1.4,.36,0xeceeee,.16);Z.shape([[6.55,1.7],[7.45,1.7],[7.62,2.15],[7.25,1.92],[7,2.25],[6.75,1.92],[6.38,2.15]],tone(0xe6e8e8),.15)
 for(let [Q,a,b,y] of [[Z,8.3,20.9,2.42],[G,0,G.l,3.3]]){Q.box(a,b,-2.5,y,.1,tone(0x75695f),{type:13});for(let v=-.1;v<y;v+=.62)Q.box(a,b,v,v+.015,.106,tone(0x5c534b))}
 Z.box(1.9,7.7,6.2,7.3,.14,tone(0x1f2433),{type:13});Z.sign('FUSION',4,6.75,2.9,.5,0xeceef2,.2);Z.shape([[6.1,6.7],[6.75,6.7],[6.75,6.8],[6.1,6.8]],0xeceef2,.16);Z.shape([[6.7,6.45],[7.15,6.75],[6.7,7.05],[6.7,6.92],[6.95,6.75],[6.7,6.58]],0xeceef2,.16)
 Z.box(13.9,18.1,5.2,6.85,.08,INK,{type:13});for(let i=0;i<9;i++)Z.box(13.95,18.05,5.28+i*.175,5.35+i*.175,.12,SLAT);for(let t of [13.9,16,18.1])Z.box(t-.06,t+.06,5.15,6.9,.15,tone(0x7d8086));for(let y of [5.12,6,6.85])Z.box(13.85,18.15,y,y+.09,.15,tone(0x7d8086))
 G.box(0,G.l,4.5,5.2,1.6,tone(0x858483));G.box(0,G.l,4.44,4.5,1.55,CREAM)}}}

// ================================================================ the long low building between Buchanan's Chambers and Grove Avenue, s 494 to 533: four shops under one canopy, a heavy band of
// weathered concrete over them, and offices that stand back on the roof
{const PLAN=[[494.4,13.07],[524.6,13.07],[528.7,15.5],[533.2,30.5],[493.9,43.9]],IN=[510,28]
// three bears with their arms round each other, on a green oval with a white rim: middle, height, width
const bears=(W,s,y,w,o)=>{let k=w/2,G=tone(0x2c7046),TAN=tone(0xc89a52),MUZZLE=tone(0xe0bd80),INK=tone(0x3a2a20),wide=(x,y0,r,c,p,h=r)=>W.disc(s-x*k,y+y0*k,r*k,c,o+p,h*k);wide(0,0,1,tone(0xe9e9e2),0,.7);wide(0,0,.95,G,.006,.65)
 for(let [x,c] of [[-.44,0x2f8a55],[.44,0x2e4a8c],[0,0xb83a30]]){let up=x?0:.03,p=x?.012:.03;for(let e of [-1,1])wide(x+e*.12,.42+up,.075,TAN,p);wide(x,.27+up,.185,TAN,p+.004);wide(x,.21+up,.09,MUZZLE,p+.008);for(let e of [-1,1])wide(x+e*.07,.31+up,.022,INK,p+.01);wide(x,.235+up,.03,INK,p+.012);wide(x,-.13+up,.21,TAN,p+.002,.25);for(let e of [-1,1])wide(x+e*.13,-.08+up,.1,tone(c),p+.006,.2);for(let e of [-1,1])wide(x+e*.11,-.47+up,.1,TAN,p+.003,.13)}}
// "cash converters" on yellow: the first word dark, the second white, and an arc through both. a: where the words begin, m: metres of s per metre of lettering to the right
const converters=(W,a,m,y,w,o,dark=0x5a4630)=>{let h=w*.105;W.sign('cash',a+m*w*.145,y,w*.27,h,dark,o);W.sign('converters',a+m*w*.65,y+.02,w*.68,h*1.12,0xf3efe6,o+.004)
 let arc=(r,c,from,to,p)=>{for(let i=0;i<8;i++){let q=[i,i+1].map(j=>from+(to-from)*j/8),P=(t,e)=>[a+m*(w*.27+r*cos(t)),y+r*.62*sin(t)+e];W.shape([P(q[0],0),P(q[1],0),P(q[1],w*.014),P(q[0],w*.014)],c,o+p)}};arc(w*.12,tone(dark),.5,3.4,.006);arc(w*.12,tone(0xf3efe6),3.4,5.6,.006)}
blocks.beares={plan:PLAN,draw(){
 let W=wall(494.4,524.6,13.07),{f,A,Y}=W,WHITE=tone(0xd9dad9),YEL=tone(0xe9ab33),CONC=tone(0xa99a86),TILE=tone(0xc3a08a),SLATE=tone(0x8b93a0),CREAM=tone(0xc0b49e),INK=tone(0x1e1f22),ORANGE=tone(0xc4622a),CHAR=tone(0x35373b),PINK=tone(0xa97c62)
 let K=side([524.6,13.07],[528.7,15.5],IN,Y),Z=side([528.7,15.5],[533.2,30.5],IN,Y),front=PLAN.slice(0,4)
 shell(PLAN,-2.5,6.6,tone(0xb8b0a0),{top:0x8a877f});let P2=[[494.4,13.76],[528.9,13.76],[533.1,30.2],[494,43.4]];shell(P2,7.15,9.02,CONC,{top:0x8d8a82});shell(shrink(P2,1),6.4,7.2,tone(0x4a443c),{top:null})
 // the canopy goes round the corner: a fascia, a line of upright tiles and roofing that slopes back to a ribbed wall
 band(front,IN,1.47,3.42,4.38,WHITE,{from:-.2,under:tone(0x8e867a)});band(front,IN,1.5,4.38,4.85,TILE,{from:1.36})
 {let Q=[[W,494.4,524.6],[K,0,K.l],[Z,0,Z.l]],mitre=[[0,.32],[.32,.42],[.42,0]];Q.forEach(([q,a,b],i)=>{let [m,n]=mitre[i],e=a>400?1:1,p=[[a-m*4.4*0-(i?m*1.47:0),1.42,4.84],[b+(i<2?n*1.47:0),1.42,4.84],[b,-.33,5.52],[a,-.33,5.52]];face('trim',p.map(([s,o,y])=>at3(q.f,q.A(s),-o,y)),[q.n[0]*.68,1.75,q.n[2]*.68],SLATE,21)
  let l=abs(q.A(b)-q.A(a)),n0=round(l/.21);for(let j=0;j<n0;j++){let s=a+(b-a)*(j+.5)/n0;q.box(s-.012,s+.012,4.4,4.84,1.505,PINK,{from:1.49})}
  for(let s=a+.4;s<b;s+=.4)q.box(s-.02,s+.02,5.5,6.3,.03,tone(0xa69c88));q.box(a,b,5.5,6.3,.012,CREAM);q.box(a,b,6.3,6.62,.02,INK)})}
 // the band of concrete, leaning in at its foot, with a line of tiles along the top
 {let q=shrink(P2,.95).map(p=>C.spot(...p)),r=P2.map(p=>C.spot(...p));for(let i=0;i<2;i++){let u=[q[i],q[i+1]],v=[r[i],r[i+1]],c=[0,1].map(k=>v[0][k]+v[1][k]-u[0][k]-u[1][k]);face('trim',[[u[0][0],Y+6.62,u[0][1]],[u[1][0],Y+6.62,u[1][1]],[v[1][0],Y+7.16,v[1][1]],[v[0][0],Y+7.16,v[0][1]]],[c[0],-2.4,c[1]],tone(0x6b6256))}
  band(P2.slice(0,3),IN,.08,8.9,9.06,tone(0xb39c82),{from:-.3});for(let s of [502.6,512.4])W.box(s-.035,s+.035,5.6,8.9,-.6,INK,{from:-.7})}
 // offices on the roof: the end towards Grove Avenue is higher and has its corners cut off
 {let T1=[[516.6,18.8],[517.8,17.6],[525.6,17.6],[526.9,18.9],[529.6,28.4],[516.6,33]],T2=[[497.6,19.2],[516.6,19.2],[516.6,34],[497.6,39]],GLASS=tone(0x5d7c9c),FRAME=tone(0xb9b4a6)
  for(let [T,y0,y1,h,ends] of [[T2,12.2,13.9,15,[0]],[T1,12.25,14.3,15.5,[0,1,2,3]]]){shell(T,8.6,y1+.1,CREAM,{top:null});let out=shrink(T,-.42);shell(out,y1,h,CONC,{top:0x8d8a82});flat(out.map(q=>C.spot(...q)),y1,tone(0x5a5349))
   for(let i of ends){let a=T[i],b=T[i+1],q=side(a,b,[520,27],Y),n=max(1,round((q.l-.3)/1.02)),w=(q.l-.3)/n;for(let j=0;j<n;j++){let s=.15+w*(j+.5);q.pane(s,y0,w-.06,y1-y0-.05,{nx:1,ny:2,rim:.05,frame:FRAME});if(hash(j*3.7,i+y0)>.35)q.box(s-w/2+.1,s+w/2-.1,y0+.1,y1-.15,.075,GLASS,{type:13})}q.box(0,q.l,y0-.12,y0,.14,CREAM)}}}
 // boards: Orange Weave, Beares, the bank and Cash Converters
 for(let [q,a,b] of [[W,516.06,524.6],[K,0,K.l],[Z,0,Z.l]]){let e=q===W?[a,b+.47]:q===K?[-.47,b+.62]:[-.62,b];q.box(e[0],e[1],3.44,4.36,1.49,YEL,{from:1.45});q.box(a,b,2.35,3.42,.05,YEL)}
 W.box(494.4,516.06,2.35,3.42,.04,WHITE);converters(W,521.6,-1,3.9,4,1.5,0x4b4a4a);converters(W,524.2,-1,2.88,3.4,.06,0xb88a2c);converters(Z,5.6,-1,3.9,4.4,1.5);converters(Z,14.6,-1,2.85,3.2,.06,0xb88a2c)
 W.box(500.86,510.1,3.66,5.14,2.02,INK,{from:1.52,type:13});W.box(500.95,510,3.75,5.05,2.05,tone(0xdfe0dc),{type:13,from:2});for(let s of [509.2,501.65])W.box(s-.5,s+.5,4.3,4.72,2.09,tone(0x2f7a4b),{from:2.04,type:13})
 bears(W,507.45,4.4,2.1,2.06);W.sign('BEARES',504.24,4.38,3.95,.8,0x6b1f1c,2.065);W.sign('BEARES',504.28,4.42,3.95,.8,0xb5322c,2.075)
 for(let s of [507.8,503.2]){W.box(s-2.25,s+2.25,2.42,3.36,.09,tone(0xcfc6a4),{type:13});bears(W,s+1.05,2.9,1.24,.1);W.sign('BEARES',s-.78,2.89,1.85,.42,0xb5322c,.105);for(let u of [2.02,-2])W.box(s+u-.2,s+u+.2,2.76,3,.1,tone(0x2f7a4b),{type:13})}
 W.box(494.5,500.72,3.62,5.08,2.02,CHAR,{from:1.52,type:13});W.box(494.5,500.72,3.62,3.68,2.04,ORANGE,{type:13,from:2});W.sign('ORANGE WEAVE',497.6,4.68,5.3,.5,0xd9a05c,2.035);W.sign('Hair and beauty in Claremont',497.4,4.18,3.6,.2,0xe9e6e0,2.035);for(let [s,c] of [[500.1,0xc2447a],[499.75,0x3b62a8],[499.4,0xd9d6d0]])W.disc(s,4.18,.11,tone(c),2.035)
 W.box(494.4,500.6,2.35,3.42,.07,ORANGE,{type:13});for(let s of [499.05,495.95]){W.box(s-1.3,s+1.3,2.66,3.24,.12,tone(0x7a2f22),{type:13});W.sign('ORANGE WEAVE',s,2.95,2.3,.3,0xe8dccc,.13)}
 W.box(513.1,515.6,2.7,3.24,.1,tone(0x2a8f9a),{type:13});W.disc(515.2,2.97,.17,tone(0xe08a2e),.105);W.sign('FNB',514.55,2.97,.7,.24,0xf2f4f4,.11)
 // the shops. The bank has an open lobby with white walls
 let PLINTH=tone(0x3c3a38);W.box(494.4,524.6,-1.2,.05,.06,PLINTH,{type:13});W.box(494.4,524.6,.02,2.36,.02,INK,{type:13})
 W.shop(494.5,497.6,.05,2.3,INK,{bay:1.55});W.shop(497.7,499,.05,2.3,INK,{bay:1.3,door:0});W.shop(499.1,500.8,.05,2.3,INK,{bay:1.7});W.box(499.3,500.5,.4,1.5,.07,tone(0xb06a3a),{type:13});W.box(499.4,500.4,.95,1.4,.075,tone(0x2f4f8a),{type:13});W.picture(495,496.6,.2,1.2,[tone(0x4a3226),tone(0xd98f4a),tone(0xe2c39a),tone(0x7a3f5a)])
 W.shop(501.1,503.8,.05,2.3,INK,{bay:2.7});W.shop(503.95,506.1,0,2.3,INK,{bay:2.1,door:0});W.box(504.2,504.55,.1,2.1,.08,tone(0x3a9c4a),{type:13});W.shop(506.25,509.7,.05,2.3,INK,{bay:1.72});W.box(501.2,503.7,.1,.42,.07,tone(0xe6e6e0),{type:13});for(let s of [501.8,502.4,503])W.disc(s,.26,.11,tone(0x2f7a4b),.075)
 W.shop(509.95,512.85,.05,2.3,INK,{bay:1.45});W.box(512.95,515.9,0,2.32,.05,tone(0xd6d9d8),{type:13});W.box(513.5,515.2,.02,2.15,.055,tone(0xb4bbbd),{type:13});for(let s of [513.95,514.75]){W.box(s-.3,s+.3,.75,1.75,.12,tone(0x2a8f9a),{type:13});W.box(s-.2,s+.2,1.2,1.55,.13,INK,{type:13})}
 let strip3=(q,a,b,n,y=.42)=>{for(let i=0;i<n;i++)q.box(a+(b-a)*i/n,a+(b-a)*(i+1)/n,y,y+.17,.075,tone([0x3f6fd0,0x7fb2e0,0x5a3f9c,0x33363c][i%4]),{type:13})}
 W.shop(516.1,522,.05,2.3,INK,{bay:1.47});strip3(W,516.2,521.9,4);grille(W,516.2,521.9,.1,2.28);W.shop(522.1,524.5,0,2.3,INK,{bay:2.4,door:0});W.box(522.05,522.2,0,2.35,.1,YEL,{type:13});W.box(524.42,524.6,0,2.35,.1,YEL,{type:13})
 // two red boards at the corner
 let ask=(q,a,b,one,two)=>{let m=(a+b)/2,w=b-a,GOLD=tone(0xeab53a),INKY=0x2a1a18;q.box(a,b,.05,2.34,.06,tone(0xb52f2a),{type:13});q.box(a,b,.1,.32,.066,tone(0x3b4fa8),{type:13});q.box(m-w*.24,m+w*.24,1.38,1.74,.07,GOLD,{type:13});q.sign(one,m,1.56,w*.4,.24,INKY,.075);q.box(m-w*.32,m+w*.32,.9,1.32,.07,GOLD,{type:13});q.sign(two,m,1.11,w*.55,.29,INKY,.075)
  for(let i=0;i<9;i++){let u=a+.25+i*(w-.5)/8,v=i%2?2.05:.62;q.shape([[u-.1,v],[u+.1,v+.03],[u+.08,v+.08],[u-.12,v+.05]],tone(0xe8c9c2),.07)}}
 K.box(0,K.l,-1.2,2.36,.03,INK,{type:13});ask(K,.2,K.l-.2,'WE DO','LOANS.')
 Z.box(0,Z.l,-1.2,.2,.05,PLINTH,{type:13});Z.box(0,Z.l,.18,2.36,.02,INK,{type:13});ask(Z,.15,2.9,'NEED','CASH?');for(let i=1;i<5;i++){let a=.15+i*3.1,b=a+2.95;Z.shop(a,b,.22,2.3,INK,{bay:1.47});strip3(Z,a+.05,b-.05,2,.55);grille(Z,a+.05,b-.05,.26,2.28)}
 // two sandwich boards on the pavement
 for(let [s,c] of [[520.2,0xd9a02c],[500.9,0x2b2d31]]){let g=gnd(...C.spot(s,11.9))-Y;for(let k of [-1,1])W.lean(s,1.2+k*.3,1.2+k*.05,g,g+1.05,.62,tone(c));W.box(s-.24,s+.24,g+.2,g+.85,1.36,tone(0x1f2023),{from:1.3,type:13})}}}}

// ================================================================ Grove Exchange, s 545 to 563, from Main Road up along Grove Avenue: three grey storeys with white window frames under curved white awnings, an
// arcade along the side street, a round tower of panels at the corner, and a box of blue glass between steel braces on the roof
{const PLAN=[[547.5,12.2],[563.3,12.2],[563.6,36.8],[565.2,42],[575.7,39.6],[576,40.8],[587.1,38.8],[600.9,80.9],[564.5,91.3],[545.4,15.2]],IN=[565,30],STEP=39
blocks.groveExchange={plan:PLAN,draw(){
 let W=wall(547.5,563.3,12.2),{f,A,Y}=W,Z=side([545.4,15.2],[564.5,91.3],IN,Y),GREY=tone(0xb1afaa),PIER=tone(0xc2c0bb),WHITE=tone(0xd9dce0),FRAME=tone(0xe2e4e4),BLACK=tone(0x1d1f22),SLATE=tone(0x7e8994),CROWN=0x74746f,TOWER=tone(0x67625d),RED=tone(0xc6322d),INK=tone(0x1e2023),TOP=9.6
 // the arcade: the shops stand back behind round columns, and the storeys over them reach out to the street
 let on=t=>{let r=t/Z.l;return [545.4+19.1*r,15.2+76.1*r]},back=(t,b)=>{let [s,d]=on(t);return [s+b*.97,d-b*.243]},up2=1.1
 shell([PLAN[0],...PLAN.slice(1,8),back(Z.l,2.6),back(-.4,2.6)],-2.5,3.2,GREY,{top:null,skip:[7]});shell([on(0),PLAN[0],PLAN[1],PLAN[2],PLAN[3],PLAN[4],PLAN[5],PLAN[6],on(STEP)],3.1,TOP,GREY,{top:0x8f9092});shell([on(STEP),PLAN[6],PLAN[7],PLAN[8]],3.1+up2,TOP+up2,GREY,{top:0x8f9092});shell([back(STEP,2.6),PLAN[6],PLAN[7],back(Z.l,2.6)],-2.5,3.2+up2,GREY,{top:null,skip:[0,1,2]})
 for(let [t0,t1,y] of [[0,STEP,3.1],[STEP,Z.l,3.1+up2]])face('trim',[on(t0),on(t1),back(t1,2.6),back(t0,2.6)].map(q=>{let [x,z]=C.spot(...q);return [x,Y+y,z]}),[0,-1,0],tone(0x9d9b96))
 W.box(547.5,563.3,TOP-.35,TOP+.12,.12,PIER);W.box(547.5,563.3,3.62,3.74,.05,PIER)
 // the front: three pairs of windows on two floors
 for(let s of [550.2,554.9,559.55])for(let [y,h] of [[4.05,1.25],[6.8,1.3]]){W.pane(s,y,3.45,h,{nx:4,ny:3,rim:.07,frame:FRAME});hoodOver(W,s-1.95,s+1.95,y+h+.1,.92,.9,WHITE)}
 // over the shops hangs a slope of pierced sheet from a black beam, with the boards above it
 slope(f,A(547.8),A(561.4),-1.55,2.3,-.05,3.05,SLATE,tone(0x6b757f));for(let s=548.4;s<561.3;s+=.62)for(let i=0;i<3;i++){let u=.3+i*.42;W.shape([[s-.03,0],[s+.03,0],[s+.03,.012],[s-.03,.012]].map(([a,b])=>[a,3.02-u*.5+b]),tone(0x59626b),u+.03)}
 W.box(547.9,552.9,3.05,3.62,.14,WHITE,{type:13});for(let s=548.2;s<552.8;s+=.34)for(let y of [3.18,3.34,3.5])W.disc(s,y,.035,tone(0x8d949a),.146);W.box(553,561,3.03,3.66,.18,RED,{type:13});W.sign('atlas finance',558.9,3.35,2.7,.4,0xf3f0ee,.19);W.sign('atlas finance',554.6,3.35,2.7,.4,0xf3f0ee,.19)
 W.box(547.7,561.6,3.88,3.99,.56,BLACK,{from:.45});for(let s of [547.8,552.95,557.2,561.5]){bar(at3(f,A(s),-.5,3.93),at3(f,A(s),0,4.2),.05,BLACK);if(s<548||s>561)bar(at3(f,A(s),-.5,3.93),at3(f,A(s),-1.52,2.34),.05,BLACK)}
 W.disc(548.1,5.6,.36,tone(0xd4d6d7),.4);bar(at3(f,A(548.1),-.38,5.6),at3(f,A(548.1),0,5.3),.05,BLACK)
 // the shops
 W.box(548.5,561.2,-.6,2.6,.02,INK,{type:13});W.shop(548.6,552.4,.05,2.45,INK,{bay:1.9});W.picture(549,550.4,.5,1.5,[RED,tone(0xe8d9c8),tone(0xf0c040)]);W.box(552.4,552.9,-.6,2.5,.12,GREY);W.shop(553,556.6,.05,2.45,INK,{bay:1.8});W.box(553.1,554.7,.3,2,.06,RED,{type:13});W.sign('MOBILE',553.9,1.6,1.1,.2,0xf6ece8,.07);W.sign('MONEY',553.9,1.25,1.1,.2,0xf6ece8,.07);W.box(556.6,557.1,-.6,2.5,.12,GREY)
 W.shop(557.2,558.5,.05,2.45,INK,{bay:1.3});W.shop(558.5,559.6,0,2.45,INK,{bay:1.1,door:0});W.shop(559.6,561.1,.05,2.45,INK,{bay:1.5});for(let [s,w,l] of [[557.85,1.05,['CASH','LOANS']],[560.35,1.25,['CROSS','BORDER','MONEY']]]){W.box(s-w/2,s+w/2,.35,2,.06,RED,{type:13});l.forEach((v,i)=>W.sign(v,s,1.75-i*.28,w*.7,.17,0xf6ece8,.07));W.shape([[s-w*.35,.6],[s+w*.1,.6],[s-w*.12,.95]],tone(0xe8c8c0),.07)}
 W.box(562.35,563.2,-.4,1.92,.04,FRAME,{type:13});W.box(562.42,563.12,-.4,1.86,.05,tone(0x35363a),{type:13})
 // the side street
 let bays=[];for(let i=0;i<12;i++){let t=.95+i*6.5,r=t>STEP-3?up2:0;if(t+3.6<Z.l)bays.push([t,r])}
 for(let [t,r] of bays){
  for(let [y,h] of [[4.05,1.25],[6.8,1.3]]){Z.pane(t+1.75,y+r,3.45,h,{nx:4,ny:3,rim:.07,frame:FRAME});hoodOver(Z,t-.2,t+3.7,y+h+.1+r,.92,.9,WHITE);if(t+5.6<Z.l)Z.pane(t+4.85,y+r-.1,.8,h+.1,{nx:1,ny:3,rim:.07,frame:FRAME})}
  Z.box(t+3.95,t+4.12,3.1+r,TOP+r,.14,PIER);Z.box(t+5.55,t+5.72,3.1+r,TOP+r,.14,PIER)
  slope(Z.f,Z.A(t-.6),Z.A(t+4.1),-1.5,2.62+r,-.05,3.55+r,WHITE,tone(0xb9bdc0));for(let s of [t-.6,t+1.75,t+4.1]){bar(at3(Z.f,Z.A(s),-1.05,4.05+r),at3(Z.f,Z.A(s),0,4.2+r),.05,BLACK);bar(at3(Z.f,Z.A(s),-1.05,4.05+r),at3(Z.f,Z.A(s),-1.5,2.66+r),.05,BLACK)}Z.box(t-.6,t+4.1,4,4.1+r-r,1.1,BLACK,{from:1})
  Z.column(t+4.85,-.5,3.12+r,.34,PIER,{foot:tone(0x35435a),footHigh:gnd(...Z.f.at(Z.A(t+4.85),.5))-Y+.35})}
 {let Q=side(back(-.4,2.6),back(Z.l,2.6),IN,Y);for(let [t,r] of bays){let g=gnd(...Q.f.at(Q.A(t+1.75),-.5))-Y;Q.box(t-.9,t+4.4,g-.3,3+r,.03,INK,{type:13});Q.shop(t-.8,t+1.7,g+.08,g+2.5,INK,{bay:1.25});Q.shop(t+1.7,t+4.2,g+.02,g+2.5,INK,{bay:2.5,door:0});if(hash(t,3.1)>.6)grille(Q,t-.7,t+1.6,g+.1,g+2.4,.2)}}
 // the tower at the corner, between the two streets
 {let [x,z]=C.spot(546.8,14.3),o=C.spot(546,13.2),way=Math.atan2(o[1]-z,o[0]-x),g=gnd(x,z)-Y-.3,PANEL=tone(0xdfe1e6),ring=(r,y0,y1,c,a0=way-PI*.62,a1=way+PI*.62)=>{let n=16;for(let i=0;i<n;i++){let a=a0+(a1-a0)*i/n,b=a0+(a1-a0)*(i+1)/n,m=(a+b)/2;face('trim',[[x+r*cos(a),Y+y0,z+r*sin(a)],[x+r*cos(b),Y+y0,z+r*sin(b)],[x+r*cos(b),Y+y1,z+r*sin(b)],[x+r*cos(a),Y+y1,z+r*sin(a)]],[cos(m),0,sin(m)],c,13)}}
  turned('trim',x,z,[[.84,g],[.84,9.1]],20,TOWER);furniture.push([x,z,x,z,.84,false]);for(let k of [-.5,.5])ring(.86,g,2.2,tone(0x4b4744),way+k-.03,way+k+.03)
  let names={1:'SIMPLY',4:'SLR'};[PANEL,tone(0x2f6fc4),PANEL,PANEL,tone(0x1f4a3f),tone(0xc9d3e6)].forEach((c,i)=>{let y0=2.26+i*1.12,y1=y0+1.02;ring(.88,y0-.05,y1+.05,BLACK);for(let [a0,a1] of [[-1.95,-.55],[-.45,.95],[1.05,1.95]])ring(.9,y0,y1,c,way+a0,way+a1)
   if(names[i])for(let k of [-1.25,.25]){let a=way+k,n=[cos(a),sin(a)];C.lettering(names[i],x+n[0]*.93,Y+(y0+y1)/2,z+n[1]*.93,...sheet(names[i],i===1?.85:.7,.24),n[0],n[1],0xf2f4f6)}})
  // its crown carries the name, letter by letter
  turned('trim',x,z,[[.86,8.95],[1.62,9.02],[1.62,9.95],[0,10]],24,CROWN);W.box(547.2,549.8,9,9.95,.55,CROWN,{from:-.4});let write=(words,a,y,r,h)=>[...words].forEach((c,i)=>{let b=a-i*.255,n=[cos(b),sin(b)];C.lettering(c,x+n[0]*r,Y+y,z+n[1]*r,...sheet(c,h*.62,h),n[0],n[1],0xe3e5e8)});write('EXCHANGE',way+.78,9.48,1.66,.56);write('GROVE',way+.4,10.32,1.45,.6)}
 // the glass box on the roof: steel braces in front of blue glass, under a flat roof that reaches out
 {let N=[7381.2,7330.2],E=[.27,.963],V=[-.924,.382],p=(a,b)=>[N[0]+E[0]*a+V[0]*b,N[1]+E[1]*a+V[1]*b],LEAD=tone(0x646b72),STEEL=tone(0x2f353b),GLASS=tone(0x3f5f9c),PALE=tone(0x86a3b4),IN2=p(6,20),ROOF=26.4
  shell([p(0,0),p(10.8,0),p(10.8,46),p(0,46)],8,18.4,tone(0x8a9096),{metres:true,top:null});shell([p(10.8,2),p(31,2),p(31,40),p(10.8,40)],8,21.5,LEAD,{metres:true,top:0x767b80});shell([p(0,.4),p(10.8,.4),p(10.8,46),p(0,46)],18.4,ROOF,GLASS,{metres:true,top:null,type:13})
  shell([p(-1.5,-1.9),p(14.4,-1.9),p(14.4,47),p(-1.5,47)],ROOF,ROOF+.55,tone(0x7a8187),{metres:true,top:0x8a9095});flat([p(-1.5,-1.9),p(14.4,-1.9),p(14.4,47),p(-1.5,47)],ROOF,tone(0x6b7278))
  for(let [a,b,l,n] of [[p(0,.3),p(10.8,.3),10.8,7],[p(0,.3),p(0,46),45.7,27]]){let q=between(a,b,IN2,Y);q.box(0,l,21.3,22,.05,tone(0xc3ccd4),{type:13});q.box(0,l,22,ROOF,.03,PALE,{type:13});q.box(0,l,18.3,18.75,.12,LEAD);for(let i=0;i<=n;i++)q.box(l*i/n-.04,l*i/n+.04,18.5,ROOF,.09,tone(0xb9c2ca),{type:13})
   let m=l<20?1:5,w=l/m;for(let i=0;i<m;i++){let P=(t,y)=>at3(q.f,q.A(i*w+t*w),-1.1,y);for(let [u,v] of [[[.02,22.2],[.28,ROOF]],[[.28,ROOF],[.62,22]],[[.62,22],[.95,ROOF]],[[.62,22],[.62,18.4]],[[.02,18.4],[.02,ROOF]],[[.98,18.4],[.98,ROOF]]])bar(P(...u),P(...v),.22,STEEL);bar(P(.62,18.5),at3(q.f,q.A(i*w+.62*w),0,18.5),.16,STEEL)}
   if(l>20)for(let i=0;i<5;i++)for(let y of [18.6,22.3])q.box(3+i*8.6,5.6+i*8.6,y,y+1.1,1.2,tone(0xd3d6d8))}}}}}

// ================================================================ Denims, s 565 to 585: an old shop hall with a stepped parapet and a flagpole behind a glossy black fascia, which hangs far out over the
// pavement on concrete beams. Fashion Fusion's name still shows on the navy end of it
{const PLAN=[[564.9,10.35],[585,10.35],[585.3,37.2],[564.8,36.7]],IN=[575,25]
blocks.denims={plan:PLAN,draw(){
 let W=wall(564.9,585,10.35),{f,A,Y}=W,NAVY=tone(0x222a4a),GLOSS=0x2a2a30,PIER=0x454549,OLD=tone(0x9aa2a9),BEAM=tone(0xa49e93),PANEL=tone(0x79858d),IRON=tone(0x8d949a),INK=tone(0x1b1d20)
 shell(PLAN,-2.5,9.2,OLD,{top:0x8f9294});W.box(568.7,585,9.2,10.3,0,OLD,{from:-.35});W.box(566.3,568.7,9.2,9.9,.04,OLD,{from:-.35});W.box(564.9,566.3,9.2,9.45,0,OLD,{from:-.35});W.box(568.7,585,10.24,10.36,.06,tone(0xa9b0b6),{from:-.41})
 for(let [s,y] of [[566.75,10.6],[567.1,11],[567.45,10.6]])W.box(s-.15,s+.15,7,y,.16,tone(0xa9b0b6),{from:-.3});{let [x,z]=f.at(A(567.1),.05);turned('trim',x,z,[[.05,11],[.035,15.4]],6,tone(0xc9cdcf))}
 slope(f,A(564.9),A(585),-1.6,6.72,0,7.35,IRON,tone(0x5c6166));W.box(564.9,585,6.62,6.74,1.62,tone(0x757c82),{from:1.56})
 W.box(564.8,585.05,4.15,5.66,2.6,GLOSS,{from:2.46,type:13});W.box(564.8,571.4,4.16,5.65,2.62,NAVY,{from:2.5,type:13});for(let [s,c] of [[564.86,NAVY],[584.99,GLOSS]])W.box(s-.06,s+.06,4.15,5.66,2.5,c,{type:13});W.box(564.78,585.07,5.63,5.71,2.65,tone(0x44474f),{from:2.42});for(let s of [568,574.7,578.1,581.5])W.box(s-.012,s+.012,4.16,5.64,2.627,tone(0x31333b),{from:2.6})
 W.box(564.9,585,4.86,4.92,2.46,PANEL);for(let s=566;s<584.9;s+=2.15)W.box(s-.16,s+.16,4.45,4.88,2.46,BEAM);W.box(564.9,585,4.28,4.5,2.46,BEAM,{from:2.22});W.box(564.9,585,3.93,4.9,.12,PIER,{type:13})
 // the names
 W.sign('FASHION',567.4,5.18,2.4,.25,0x2b437e,2.63);W.sign('FUSION',567.9,4.67,3.6,.5,0x2b437e,2.63);W.sign('DENIMS',573.95,4.76,4.5,.86,0xe9eaec,2.63);W.sign('SA',571.35,4.66,.78,.46,0xe9eaec,2.63)
 W.box(576.3,577.42,4.27,5.37,2.635,tone(0xe6e7e9),{from:2.6,type:13});W.box(576.37,577.35,4.34,5.3,2.64,INK,{from:2.6,type:13});W.box(576.42,577.3,4.39,5.25,2.645,tone(0xe6e7e9),{from:2.6,type:13});W.sign('d.',576.86,4.84,.5,.62,0x17181b,2.65)
 // tall glass between black piers
 W.box(564.9,585,-2.5,.42,.06,PIER,{type:13});W.box(564.9,585,.3,3.95,.015,INK,{type:13})
 for(let [a,b] of [[564.9,565.5],[571.1,571.8],[577.8,578.5],[584.3,585]]){W.box(a,b,-1,3.95,.2,PIER,{type:13});W.box(a-.1,b+.1,3.62,3.95,.32,PIER,{type:13})}
 for(let [a,b,n] of [[565.5,571.1,3],[571.8,573.2,1],[575,577.8,2],[578.5,584.3,3]]){W.shop(a,b,.43,2.46,INK,{bay:(b-a)/n});W.pane((a+b)/2,2.52,b-a,1.4,{nx:n,rim:.05,frame:INK})}W.shop(573.2,575,.02,2.44,INK,{bay:1.8,door:0,out:.05});W.pane(574.1,2.9,1.8,1.02,{nx:1,rim:.05,frame:INK});W.box(573.1,575.1,2.42,2.88,.34,tone(0xb5b8ba),{type:13})
 W.box(575.1,576.5,.35,2.42,.08,tone(0xd9dad8),{type:13});for(let [s,k,top,skin,hair] of [[575.46,1,0xe8e4de,0x9a6a4a,0x241c18],[576.14,-1,0xf0ece4,0x7e543a,0x1f1815],[575.8,0,0xd9a0a4,0xb9835f,0x3a241a]]){let o=k?.085:.095,p=(q,c,h=0)=>W.shape(q.map(([u,v])=>[s+u*(k||1),v]),tone(c),o+h);p([[-.13,.42],[-.05,.42],[0,1.05],[.06,.42],[.14,.42],[.12,.9],[.13,1.34],[-.1,1.34],[-.12,.9]],k?0x34496e:0x7f97b8);p([[-.1,1.32],[.13,1.32],[.12,1.55],[.17,1.8],[-.14,1.8],[-.1,1.55]],top,.002);p([[.13,1.78],[.17,1.8],[.24,1.5],[.12,1.3],[.09,1.34],[.18,1.5]],skin,.003);p([[-.12,2.04],[0,2.13],[.1,2.05],[.13,1.72],[-.13,1.72]],hair,.001);W.disc(s+.01*k,1.95,.075,tone(skin),o+.004,.095)}
 // a cabinet on the pavement
 {let g=gnd(...f.at(A(578.3),-1.4))-Y;W.box(577.95,578.65,g-.1,g+1.35,1.6,tone(0x3f9a4a),{from:1.1});W.box(577.9,578.7,g-.1,g+.12,1.66,tone(0x8f918f),{from:1.04});let [x,z]=f.at(A(577.95),-1.35),[u,v]=f.at(A(578.65),-1.35);furniture.push([x,z,u,v,.28,false])}
 {let g=gnd(...f.at(A(584),-1))-Y;W.box(583.6,584.4,g-.1,g+.14,1.25,tone(0x9a978f),{from:.6});W.box(583.65,584.35,g+.1,g+1.3,1.2,tone(0x7b6c48),{from:.65});W.box(583.6,584.4,g+1.3,g+1.36,1.25,tone(0x6d6040),{from:.6});W.shape([[584,g+.62],[584.14,g+.62],[584.07,g+.75]],tone(0xe0b93a),1.21);let [x,z]=f.at(A(583.65),-.92),[u,v]=f.at(A(584.35),-.92);furniture.push([x,z,u,v,.28,false])}
 // the way between this building and the next is closed by a white gate and a dark wall with a door of welded steel
 {let Q=side([585.02,10.35],[589,10.35],IN,Y),l=Q.l,P=tone(0xc9cccd),G=tone(0x4d5056),wallAt=(a,b,y0,y1,c)=>Q.box(a,b,y0,y1,.12,c,{from:-.14});wallAt(0,.35,-1.2,3.2,P);wallAt(.98,1.15,-1.2,3.2,P);wallAt(.35,.98,2.55,3.2,P);Q.box(0,1.15,3.2,3.34,.2,tone(0xdcdedd),{from:-.2});for(let i=0;i<7;i++){let a=.38+i*.093;Q.box(a,a+.035,.04,2.5,.02,tone(0xd9dcdc),{from:-.02})}for(let y of [.1,1.25,2.42])Q.box(.35,.98,y,y+.06,.035,tone(0xd9dcdc),{from:-.01})
  wallAt(1.15,2.12,-1.2,3.1,G);wallAt(3,l,-1.2,3.1,G);wallAt(2.12,3,2.2,3.1,G);Q.box(1.15,l,3.1,3.24,.2,tone(0xb9bcbd),{from:-.2});Q.box(2.12,3,-.1,2.2,-.02,INK,{from:-.1,type:13});for(let i=0;i<9;i++)for(let j=0;j<3;j++){let P=(i,j)=>[2.16+(j+(hash(i,j+2)-.5)*.6)*.26,.04+(i+(hash(j,i+5)-.5)*.7)*.235],a=P(i,j),b=P(i+1,min(3,max(0,j+(hash(i,j)>.6?1:0)))),c=P(i+(hash(j,i)>.5?1:0),j+1);for(let q of [b,c])bar(at3(Q.f,Q.A(min(2.96,max(2.14,a[0]))),0,a[1]),at3(Q.f,Q.A(min(2.96,max(2.14,q[0]))),0,min(2.18,q[1])),.028,tone(0xa7acaf))}for(let q of [[2.12,.02],[2.94,.02]])Q.box(q[0],q[0]+.06,0,2.2,.04,tone(0x9aa0a4),{from:-.02});Q.sign('176',3.42,1.92,.42,.2,0xc9ccce,.13);Q.disc(3.42,1.5,.13,tone(0xc4c8ca),.13)
  let [x,z]=C.spot(585,10.35),[u,v]=C.spot(589,10.35);furniture.push([x,z,u,v,.16,false])}}}}

// ================================================================ E-Loans, s 589 to 595: a dark grey house whose upper floor stands on two posts over the way in, with a green board
{const PLAN=[[589,9.4],[595.1,9.4],[594.7,37.2],[589,37.2]],IN=[592,25]
blocks.eloans={plan:PLAN,draw(){
 let W=wall(589,595.1,9.4),{f,A,Y}=W,GREY=0x767679,DEEP=0x4a4a4d,GREEN=tone(0x3d9f4c),INK=tone(0x1d1f22),PAPER=tone(0xdde1dc)
 shell(PLAN,3.77,6.95,DEEP,{top:0x5a5d61});W.box(589,595.1,3.77,5.2,.02,GREY);shell([[589,10.6],[595.1,10.6],[594.7,37.2],[589,37.2]],-2.5,3.9,GREY,{top:null})
 face('trim',[[589,9.4],[595.1,9.4],[595.1,10.6],[589,10.6]].map(q=>{let [x,z]=C.spot(...q);return [x,Y+3.77,z]}),[0,-1,0],DEEP)
 for(let [a,b,k] of [[589,590.05,1],[594.3,595.1,-1]]){W.box(a,b,-1.2,3.85,.05,GREY,{from:-.75});let e=k>0?b:a;W.shape([[e,3.8],[e,3.1],[e+k*.1,3.42],[e+k*.32,3.68],[e+k*.62,3.8]],GREY,.04);let [x,z]=C.spot(a+.2,9.7),[u,v]=C.spot(b-.2,9.7);furniture.push([x,z,u,v,.35,false])}
 W.box(589,595.1,4.86,5.16,.2,GREY);W.box(589,595.1,4.6,4.67,.09,DEEP);W.box(588.96,595.1,5.16,6.84,.28,GREEN,{type:13});W.box(588.94,595.12,6.84,7,.36,DEEP);W.box(588.96,595.1,5.14,5.2,.3,PAPER);W.sign('E-LOAN$',592.05,6,4.7,.98,0xf0f4ec,.3)
 let Q=side([589,10.6],[595.1,10.6],IN,Y);Q.box(1.9,5.35,-.2,3.2,.03,INK,{type:13});Q.pane(3.62,2.3,3.2,.85,{nx:3,rim:.05,frame:INK});Q.box(.45,1.6,-.2,2.2,.03,INK,{type:13});Q.shop(.5,1.55,.02,2.15,INK,{bay:1.05,door:0,out:.05})
 Q.box(2.05,5.2,.26,2.22,.06,PAPER,{type:13});Q.box(2.05,5.2,1.98,2.2,.066,GREEN,{type:13});Q.box(2.05,5.2,.28,.6,.066,GREEN,{type:13});for(let [w,y,l,h,c] of [['INSTANT CASH LOANS',2.09,2.3,.12,0xf2f5ef],['MONTH TOO LONG?',1.8,2.6,.2,0x2c7a3a],['3 MONTHS BANK STATEMENTS',1.58,2.1,.09,0x34383a],['PROOF OF ADDRESS',1.45,1.5,.09,0x34383a],['ID DOCUMENT',1.32,1.1,.09,0x34383a],['LATEST PAYSLIP',1.19,1.3,.09,0x34383a],['NEED MONEY NOW?',.88,2.7,.22,0x2c7a3a],['E-LOAN$',.44,1.7,.22,0xf2f5ef]])Q.sign(w,3.62,y,l,h,c,.075)
 let S=side([589,10.6],[589,37],IN,Y);for(let t of [3,7.5,12,16.5,21])for(let y of [.9,4.4])S.pane(t,y,1.3,1.35,{nx:2,ny:2,rim:.06,frame:INK})}}}

// ================================================================ the storage building at the corner of Stanhope Road, s 596 to 634: louvres and glass between charcoal piers, a red and a white band, and a tall
// box of ribbed metal that stands back over them
{const PLAN=[[595.7,13.3],[629.2,13.3],[629.2,17],[630.6,17],[630.6,17.8],[632.4,17.8],[634.2,20],[634.2,65.1],[626,68.6],[604.9,68.7],[595.6,33.8]],IN=[612,35]
blocks.storAge={plan:PLAN,draw(){
 let W=wall(595.7,629.2,13.3),{f,A,Y}=W,CHAR=0x5b5a5b,DEEP=0x434346,RIB=0x646466,RED=tone(0xcb3032),WHITE=tone(0xd4d6d5),INK=tone(0x1c1f23),LETTER=0xe3e4e4
 shell([[595.7,13.3],[629.2,13.3],[629.2,20],[634.2,20],...PLAN.slice(7)],-2.5,9.4,CHAR,{top:0x7d8082})
 W.box(595.6,629.24,5.9,8.75,.28,RED,{type:13});for(let s=598.6;s<629;s+=2.9)W.box(s-.012,s+.012,5.92,8.74,.286,tone(0xa62a2c));W.box(595.6,629.24,8.75,9.52,.17,WHITE)
 for(let s of [595.95,601,606.4,613.8,621.85,628.6])W.box(s-.22,s+.22,-1.2,5.9,.16,CHAR);W.box(595.7,629.2,-1.2,.74,.07,CHAR);W.box(601.2,621.65,.7,1.18,.05,CHAR);W.box(622.05,628.4,-1.2,.74,.12,CHAR);W.box(626.2,627,.05,.6,.16,INK,{type:13})
 for(let i=0;i<5;i++)W.box(601.4,606,.16+i*.12,.21+i*.12,.12,DEEP)
 for(let [a,b] of [[601.22,606.18],[606.62,613.58],[614.02,621.63]]){W.box(a,b,3.42,5.92,.02,INK,{type:13});for(let y=3.52;y<5.85;y+=.18)W.box(a,b,y,y+.075,.1,DEEP,{from:.02});let n=round((b-a)/1.1),w=(b-a)/n;W.box(a,b,1.18,3.44,.03,0x26282c,{type:13});for(let i=0;i<n;i++)if(a>606&&i%3!==2)W.box(a+(i+.1)*w,a+(i+.9)*w,1.24,2.8,.036,0x7d2b2c,{type:13});for(let i=0;i<=n;i++)W.box(a+i*w-.03,a+i*w+.03,1.18,3.44,.075,DEEP);W.box(a,b,2.98,3.05,.07,DEEP)}
 // tall glass at the corner with a word on every pane
 W.pane(625.22,.76,6.2,5.1,{nx:7,ny:2,rim:.06,frame:INK});[['LOCKS',1.2,.32],['PROTECTORS',1.75,.22],['TAPE',1.1,.32],['SPACE',1.55,.32],['BOXES',1.6,.32],['SELL',1.05,.32],['WE',.72,.32]].forEach(([w,l,h],i)=>{let s=622.56+i*.886,c=i===3?0xd4383c:LETTER;W.sign(w,s,1.52+l/2,l,h,c,.12,true);if(i%2)W.disc(s,1.16,.17,tone(c),.12);else W.box(s-.15,s+.15,1,1.32,.12,tone(c),{type:13,from:.11})})
 // the number at one end, the name and its box at the other
 W.sign('0861 00 00 00',598.75,8.05,5.3,.7,LETTER,.34);W.sign('www.stor-age.co.za',598.75,7.15,5.1,.3,LETTER,.34)
 W.sign('stor-age',624.95,7.82,3.1,.62,LETTER,.34);W.box(623.4,626.5,7.17,7.24,.34,WHITE,{from:.28,type:13});W.sign('self storage',624.95,6.74,3.1,.32,LETTER,.34)
 {let p=(q,c)=>W.shape(q.map(([u,v])=>[627.62-u,6.42+v*1.15]),tone(c),.35);p([[0,1.5],[-.8,1.27],[0,1.03],[.8,1.27]],0xdadcdc);p([[.04,.98],[.8,1.21],[.8,.24],[.04,0]],0xc6c8c9);p([[-.04,.98],[-.8,1.21],[-.8,.98],[-.04,.74]],0xe6e7e7);p([[-.04,.98],[-.27,1.05],[-.27,.08],[-.04,0]],0xe6e7e7);p([[-.8,1.21],[-.58,1.14],[-.58,.17],[-.8,.24]],0xe6e7e7)}
 // the box over it, with a ribbon of dark glass
 shell([[598.8,16.9],[630.6,16.9],[630.6,50],[598.8,50]],9.3,23.7,RIB,{top:0x6f7275});shell([[628,16.9],[630.6,16.9],[630.6,50],[628,50]],7.1,9.4,RIB,{top:null});face('trim',[[629.2,16.9],[630.6,16.9],[630.6,24],[629.2,24]].map(q=>{let [x,z]=C.spot(...q);return [x,Y+7.1,z]}),[0,-1,0],DEEP)
 {let B=side([598.8,16.9],[630.6,16.9],IN,Y);for(let y=9.75;y<23.5;y+=.52)if(y<12||y>15.4)B.box(0,B.l,y,y+.05,.035,tone(0x3a3d43));else{B.box(0,6.9,y,y+.05,.035,tone(0x3a3d43));B.box(29.9,B.l,y,y+.05,.035,tone(0x3a3d43))}B.box(6.95,29.85,12.25,15.55,.14,DEEP);B.pane(18.4,12.45,22.5,2.9,{nx:23,rim:.1,frame:DEEP,out:.13});B.box(-.05,B.l+.05,23.6,23.85,.08,tone(0x3f4247))
  let N=side([598.8,16.9],[598.8,50],IN,Y);N.box(0,N.l,9.4,23.86,.05,WHITE);N.box(.25,2.65,13.8,22.6,.18,RED,{type:13});N.sign('stor-age',1.45,18.2,6.6,1.35,LETTER,.2,true)}
 shell([[630.6,19.6],[632.6,19.6],[632.6,27],[630.6,27]],-2.5,24.2,WHITE,{top:0xb9bbba})
 // the way in at the corner under a thin white roof, behind a bed with a low wall where tree aloes grow
 {let E=side([629.2,13.3],[629.2,20],IN,Y);E.shop(1.6,5.4,.05,2.7,INK,{bay:1.9,door:0});let r=[[629.2,15.6],[633.4,15.6],[633.4,19.6],[629.2,19.6]];shell(r,2.78,3.06,WHITE,{top:0xc9cbca});face('trim',r.map(q=>{let [x,z]=C.spot(...q);return [x,Y+2.78,z]}),[0,-1,0],tone(0xb9bbba));let [x,z]=C.spot(632.4,16.2);turned('trim',x,z,[[.16,gnd(x,z)-Y-.1],[.1,2.8]],8,WHITE);furniture.push([x,z,x,z,.16,false])
  let bed=[[629.22,13],[636.2,13],[636.9,13.8],[636.9,15.2],[629.22,15.2]],line=bed.map(q=>C.spot(...q)),g=max(...line.map(q=>gnd(...q)))-Y;shell(bed,-1.5,g+.62,CHAR,{top:0x4a3d2e});for(let i=0;i<4;i++){let a=bed[i],b=bed[i+1],q=side(a,b,[632,14],Y);q.box(-.02,q.l+.02,g+.62,g+.7,.06,0xa8663f,{from:-.22});let [x,z]=line[i],[u,v]=line[i+1];furniture.push([x,z,u,v,.12,false])}
  for(let i=0;i<34;i++){let [x,z]=C.spot(629.7+i%17*.42+hash(i,1)*.2,13.45+(i>16?.85:.1)+hash(i,2)*.4),r=.3+.16*hash(i,3),h=.42+.34*hash(i,4);turned('trim',x,z,[[r*.5,g+.55],[r,g+.62+h*.35],[r*.95,g+.62+h*.7],[r*.5,g+.62+h*.95],[.02,g+.64+h]],7,[0x33482a,0x3d5531,0x2c3f26,0x456036][i%4])}}}}}
}
