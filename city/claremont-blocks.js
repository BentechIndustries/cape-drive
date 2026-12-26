'use strict'
// Buildings on Main Road in Claremont that are drawn piece by piece, each read off Street View of August 2025 to
// October 2026 and off aerial pictures by eye. The pictures were only looked at, and the names are plain lettering.
//
// blocks.<name> has the outline of its walls as [s, d], metres along the road and from its middle as in claremont-main.js,
// and draw(), which builds it. claremont-main.js puts it in the place of the building of the map: {hand:'<name>'}.
{
const {PI,cos,sin,max,min,round,abs,hypot}=Math
const {grid,at3,ahead,aside,up,face,box_,turned,opening,look,mass,gable,bar,level,strip,flat,hip}=CITY.mason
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
 for(let i=0;i<7;i++)W.box(358.9,364,4.93+i*.19,5.04+i*.19,.5,INK,{from:-.9});W.box(358.9,364,4.95,6.2,-.6,tone(0x3a4147),{from:-1});for(let [i,j] of [[0,0],[1,1],[0,2],[2,0],[1,2],[2,2]])W.box(359.05+i*.22,359.23+i*.22,5.25+j*.22,5.43+j*.22,.54,tone(0xbcd8ea),{from:.5,type:13});W.text('ROSCOMMON HOUSE',361.9,5.58,3.7,.56,0xdfe8f2,.55)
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
 W.box(376.72,402.1,26,26.12,0,tone(0x9a8f8b),{from:-33,kind:'shell'});W.body(380.1,401.7,26.05,33,30,HIGH);W.body(384.5,389.4,FOOT,34.4,30,TOWER,{out:.35,type:20});W.box(376.4,402.1,25.75,26.25,.06,PINK,{from:-.2});W.box(380.1,401.7,32.75,33.1,.05,HIGH,{from:-.2})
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
 let boards=(g,a0,a1,y0,y1,o,colour)=>{box_('trim',g,(a0+a1)/2,-o/2,y0,a1-a0,y1-y0,o,colour,13);for(let y=y0+.24;y<y1-.05;y+=.24)box_('trim',g,(a0+a1)/2,-o/2-.009,y,a1-a0-.02,.025,o,tone(0x6d5a44),13)}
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
 W.box(291.3,296.1,0,3.75,.03,INK,{type:13});W.shop(292,295.4,.05,2.7,INK,{bay:1.7,door:0,out:.06});W.box(288.3,296.5,3.75,4.25,1.6,tone(0x54585c))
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
 for(let i=0;i<3;i++){let s=291.9+i*1.35;for(let [y,b,w,h] of [[4.6,.75,1.15,.9],[4.05,.95,1.1,.62],[3.55,.72,1.05,.55]])box_('trim',f,A(s),-b,y-.4,w,h+.02,h+.35,CREAM,8)}
 // the name, with the corner of a square in front of it
 W.sign('CAVENDISH SQUARE',315.2,7.45,16.4,1.4,0x3b3f47,.34);W.sign('CAVENDISH SQUARE',315.2,7.45,16.4,1.4,0x24272c,.2);for(let [a,b,y0,y1] of [[324,325.9,8.05,8.28],[325.65,325.9,6.7,8.28],[325.1,325.65,6.7,6.92],[324,324.22,7.75,8.05]])W.box(a,b,y0,y1,.34,tone(0x33373e),{from:.1})
 // the rounded house for the machines on the roof
 {let [x,z]=f.at(A(302),7);W.body(299.5,307.5,8.8,15.4,11,CREAM,{out:-3});turned('shell',...f.at(A(299.5),7),[[4,8.8],[4,14.9],[3.6,15.4],[.01,15.42]],18,CREAM)}}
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
 for(let y of [5.2,8.4,11.5])W.box(358.6,376.2,y,y+.03,.015,FRAME);for(let i=0;i<6;i++)W.box(359.28+i*2.92-.015,359.28+i*2.92+.015,3.9,TOP-.1,.015,tone(0xa2a5a5))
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
 W.box(450.3,453.4,3.9,TOP-.1,.06,INK,{type:13});for(let y=4;y<TOP-.15;y+=.19)W.box(450.25,453.45,y,y+.055,.26,tone(0x6b6e74),{from:.16});louvre(W,459.2,489.8);louvre(Z,8.9,20.3);louvre(G,2.4,G.l-4)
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
 for(let [Q,a,b,y] of [[Z,8.3,20.9,2.42],[G,0,G.l-9,3.3]]){Q.box(a,b,-2.5,y,.1,tone(0x75695f),{type:13});for(let v=-.1;v<y;v+=.62)Q.box(a,b,v,v+.015,.106,tone(0x5c534b))}
 Z.box(1.9,7.7,6.2,7.3,.14,tone(0x1f2433),{type:13});Z.sign('FUSION',4,6.75,2.9,.5,0xeceef2,.2);Z.shape([[6.1,6.7],[6.75,6.7],[6.75,6.8],[6.1,6.8]],0xeceef2,.16);Z.shape([[6.7,6.45],[7.15,6.75],[6.7,7.05],[6.7,6.92],[6.95,6.75],[6.7,6.58]],0xeceef2,.16)
 Z.box(13.9,18.1,5.2,6.85,.08,INK,{type:13});for(let i=0;i<9;i++)Z.box(13.95,18.05,5.28+i*.175,5.35+i*.175,.12,SLAT);for(let t of [13.9,16,18.1])Z.box(t-.06,t+.06,5.15,6.9,.15,tone(0x7d8086));for(let y of [5.12,6,6.85])Z.box(13.85,18.15,y,y+.09,.15,tone(0x7d8086))
 G.box(0,G.l-9,4.5,5.2,1.6,tone(0x858483));G.box(0,G.l-9,4.44,4.5,1.55,CREAM)
 // the back, on Pearce Street: Fashion Fusion on the ground floor under a long dark canopy, and another cut corner with a bay of glass and a fan of steel
 let N=side([438.2,58.1],[441.7,59.8],IN,Y),E=side([441.7,59.8],[491.7,44.8],IN,Y),c=N.l/2,out=[[434.7,43.9],[438.2,58.1],[441.7,59.8],[491.7,44.8]],LOW=1.6;out[0]=[433.9+(G.l-9)/G.l*4.3,36.3+(G.l-9)/G.l*21.8]
 band(out,IN,1.9,4.2,5.2,CHAR,{type:13});band(out,IN,1.85,4.14,4.2,CREAM);band(out,IN,1.93,5.12,5.24,STEEL,{from:1.8})
 for(let [Q,a,b] of [[G,G.l-8.6,G.l-.3],[N,.3,N.l-.3],[E,.4,40]]){Q.box(a-(Q===G?.2:.42),b+(Q===E?.2:.42),-2.5,4.2,.04,INK,{type:13});let n=max(1,round((b-a)/3.1)),w=(b-a)/n;for(let i=0;i<n;i++)if(Q===E&&i%5===4)Q.box(a+i*w,a+(i+1)*w,-2.5,4.1,.12,STONE,{type:13});else Q.shop(a+i*w+.15,a+(i+1)*w-.15,LOW,3.75,INK,{bay:1.5,out:.09,door:i%4===1||Q===N?.4:0})}
 E.box(40.4,E.l,-2.5,4.2,.05,tone(0x9a9894));for(let [a,b] of [[41.5,44.5],[46,49]]){E.box(a,b,-2.5,3.9,.09,tone(0x6b6e74),{type:13});for(let y=1.2;y<3.8;y+=.28)E.box(a,b,y,y+.03,.11,SLAT)}
 N.box(0,N.l,5.2,TOP+.02,.05,CHAR,{type:13});N.sign('FASHION',c,4.92,2.6,.34,NAME,1.96);N.sign('FUSION',c,4.5,2.6,.4,NAME,1.96);E.sign('FASHION FUSION',6.5,4.7,4.6,.5,NAME,1.96);G.sign('FASHION FUSION',G.l-4,4.7,4.2,.5,NAME,1.96)
 N.pane(c,10.3,N.l-.5,1.5,{nx:4,frame:INK});band([[437.9,56.6],[438.2,58.1],[441.7,59.8],[443.2,59.35]],IN,1.05,9.3,9.46,STEEL);band([[437.9,56.6],[438.2,58.1],[441.7,59.8],[443.2,59.35]],IN,1.07,10.45,10.52,STEEL,{from:1});for(let [Q,l0] of [[G,G.l-1.4],[G,G.l-.1],[N,1.2],[N,c],[N,N.l-1.2],[E,.1],[E,1.4]])Q.box(l0-.03,l0+.03,9.4,10.5,1.06,STEEL,{from:1});for(let y of [9.75,10,10.22])band([[437.9,56.6],[438.2,58.1],[441.7,59.8],[443.2,59.35]],IN,1.03,y,y+.02,SLAT,{from:1.01})
 for(let [a,b] of [[2.2,15.4],[19.4,46.4]]){let n=round((b-a)/.94);E.pane((a+b)/2,10.5,b-a,1.2,{nx:n,rim:.06,frame:LIGHT});}
 louvre(E,5.4,15.4);louvre(E,22,44);G.pane(G.l-7.6,10.5,11.6,1.2,{nx:12,rim:.06,frame:LIGHT})
 {let line=[out[0],...out.slice(1,3),[441.7+50*.94,59.8-15*.94]];for(let i=0;i<9;i++)band(line,IN,.4+i*.21,12.36+i*.065,12.4+i*.065,SLAT,{from:.27+i*.21});band(line,IN,2.22,12.86,13,STEEL,{from:2.12});for(let [Q,a,b] of [[G,G.l-8.6,G.l-.4],[N,.7,N.l-.7],[E,.5,E.l*.93]])for(let t=a;t<=b;t+=1.66)bar(at3(Q.f,Q.A(t),0,12.22),at3(Q.f,Q.A(t),-2.16,12.88),.12,STEEL)}
 {let RIB=tone(0x9c9586),n=10,P=(i,r)=>at3(N.f,r*cos(PI*i/n),-r*sin(PI*i/n),5.7+r*.12);for(let i=0;i<n;i++)for(let r of [1.5,2.35,3.12])bar(P(i,r),P(i+1,r),.09,RIB);for(let i=0;i<=n;i++)bar(P(i,.1),P(i,3.14),.1,RIB);for(let i of [2,5,8])bar(P(i,2.7),at3(N.f,1.7*cos(PI*i/n),-.05,8),.035,STEEL)}
}}}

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
 W.box(494.4,500.6,2.34,3.42,.07,ORANGE,{type:13});for(let s of [499.05,495.95]){W.box(s-1.3,s+1.3,2.66,3.24,.12,tone(0x7a2f22),{type:13});W.sign('ORANGE WEAVE',s,2.95,2.3,.3,0xe8dccc,.13)}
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

// ---------------------------------------------------------------- the railway side, from Harpers to Stanhope Road
// a flat rectangle on a wall, without sides, and rows of upright lines `pitch` apart: ribbed metal, slats, joints
const rect=(W,a,b,y0,y1,out,c,type=8)=>face('trim',[[a,y0],[b,y0],[b,y1],[a,y1]].map(([s,y])=>at3(W.f,W.A(s),-out-.004,y)),W.n,c,type) // 4 mm further out than asked for, or it would flicker with the wall behind it
const lines=(W,a,b,y0,y1,out,c,pitch,share=.5)=>{let n=max(1,round(abs(b-a)/pitch)),w=(b-a)/n;for(let i=0;i<n;i++)rect(W,a+(i+.5-share/2)*w,a+(i+.5+share/2)*w,y0,y1,out,c)}
// a line drawn on a wall through places [s, y], w wide
const stroke=(W,p,w,c,out)=>{for(let i=1;i<p.length;i++){let [a,b]=p[i-1],[u,v]=p[i],l=hypot(u-a,v-b)||1,x=(v-b)/l*w/2,y=(u-a)/l*w/2;W.shape([[a-x,b+y],[u-x,v+y],[u+x,v-y],[a+x,b-y]],c,out+i*.0004)}}
const oval=(s,y,r,h=r,n=16,from=0,to=2*PI)=>Array.from({length:n+1},(_,i)=>{let t=from+(to-from)*i/n;return [s+r*cos(t),y+h*sin(t)]})
// the underside of something over places [s, d]
const soffit=(plan,y,c)=>{for(let t of T.ShapeUtils.triangulateShape(plan.map(q=>new T.Vector2(...q)),[]))face('trim',t.map(i=>{let [x,z]=C.spot(...plan[i]);return [x,here()+y,z]}),[0,-1,0],c)}

// ================================================================ Home Value and Pedros, s 407 to 422: two shops of the seventies in concrete and dark ribbed metal under one canopy, each with its own upper floors, and a panel
// of rough concrete between them
{const PLAN=[[406.85,-13.3],[421.85,-13.3],[420.9,-47.6],[406.2,-47.6]],IN=[414,-30]
// the ring with a cock in it that Pedros has beside its name
const cock=(W,s,y,r,out)=>{let WHITE=tone(0xe9e4e4),RED=tone(0xc8363a);W.disc(s,y,r,WHITE,out);W.disc(s,y,r*.84,RED,out+.006);let p=(q,k)=>W.shape(q.map(([u,v])=>[s+u*r,y+v*r]),WHITE,out+k);p([[-.5,.12],[-.28,-.32],[.1,-.42],[.34,-.18],[.36,.24],[.2,.06],[0,-.04],[-.22,.02],[-.36,.3]],.012);p([[.14,.02],[.36,-.02],[.42,.36],[.3,.52],[.16,.4]],.014);p([[.4,.34],[.56,.28],[.42,.24]],.013);p([[.2,.5],[.26,.66],[.32,.52],[.4,.6],[.38,.44]],.013);p([[-.06,-.4],[.02,-.62],[.08,-.4]],.013)}
blocks.homeValue={plan:PLAN,draw(){
 let W=wall(406.85,421.85,-13.3),{f,A,Y}=W,FIN=tone(0x8f959d),RIB=0x44494a,GROOVE=0x2b2f30,CONC=tone(0xa39d90),RAW=tone(0x8d877c),PALER=tone(0xa9a398),INK=0x1b1e21,RED=tone(0xb8423f),NAVY=tone(0x1f2f66),WHITE=tone(0xe0dee0),BLACK=0x16181b,D=-1.65
 shell([[406.85,-14.95],[421.85,-14.95],[421.2,-36.6],[406.4,-36.6]],-2.5,10.3,FIN,{top:0x85898b});shell([[406.4,-36.6],[421.2,-36.6],[420.9,-47.6],[406.2,-47.6]],-2.5,9.3,tone(0xc9c9c6),{top:0x85898b})
 // the ground floor: glass between piers of concrete, under a wooden board that hangs from the canopy
 for(let [a,b] of [[406.85,407.25],[414.55,415.1]])W.box(a,b,-2,3.7,0,CONC,{from:D})
 W.box(407.25,414.55,-2,3.7,-.4,INK,{from:D,type:13});W.shop(407.25,414.55,.05,3.6,INK,{bay:2.43,out:-.36});W.box(407.25,414.55,-1,.12,-.3,tone(0x5d5a55),{from:-.4})
 W.box(409.75,411.85,3.08,3.66,1.2,tone(0xa06e50),{from:1.14});W.box(409.83,411.77,3.15,3.59,1.21,tone(0xb58463),{from:1.17});W.sign('HOME',410.4,3.37,.75,.2,0x33241c,1.22);W.sign('VALUE',411.25,3.37,.8,.2,0x7a2a26,1.22)
 // the canopy, and the boards along its edge
 W.box(406.85,421.95,3.7,4.05,2.5,CONC,{from:D});W.box(406.85,421.95,3.68,3.7,2.5,tone(0x77746e),{from:0})
 W.box(406.85,414.93,3.73,4.97,2.6,RED,{from:2.5,type:13});rect(W,406.85,414.93,4.07,4.66,2.604,WHITE,13);rect(W,406.85,414.93,4.18,4.55,2.607,BLACK,13)
 {let a=408.87,b=412.97,y0=3.8,y1=4.92,r=.09;W.shape([[a+r,y0],[b-r,y0],[b,y0+r],[b,y1-r],[b-r,y1],[a+r,y1],[a,y1-r],[a,y0+r]],WHITE,2.63,13)}
 W.sign('H',409.55,4.3,.3,.42,BLACK,2.64);W.sign('OME',410.22,4.24,.8,.27,BLACK,2.64);W.sign('V',411.2,4.33,.44,.5,0xc8363a,2.64);W.sign('ALUE',411.95,4.24,.95,.27,BLACK,2.64);W.sign('Store',412.35,3.94,.62,.16,0x6a5c60,2.64)
 W.shape([[409.1,4.5],[409.55,4.87],[410,4.5],[409.9,4.42],[409.55,4.71],[409.2,4.42]],RED,2.642)
 W.box(414.93,417.6,3.73,4.97,2.6,NAVY,{from:2.5,type:13});W.sign('COAT KING',416.26,4.56,2.35,.46,0xe6e6ea,2.62);W.sign('COATS FOR AFRICA',416.26,4,1.95,.19,0xd9dae2,2.62)
 W.box(417.6,421.97,3.73,4.97,2.6,RED,{from:2.5,type:13});W.box(421.86,421.97,3.73,4.97,2.5,RED,{type:13});cock(W,418.3,4.36,.5,2.61);W.sign('Pedros',420.25,4.45,2.5,.66,0xf0ebeb,2.62);W.sign('FLAME GRILLED CHICKEN',420.3,3.93,1.95,.12,0xe9dede,2.62)
 {let E=side([421.95,-10.7],[421.95,-13.3],IN,Y);cock(E,.5,4.36,.33,.02);E.sign('Pedros',1.6,4.42,1.35,.4,0xf0ebeb,.03);E.sign('FLAME GRILLED CHICKEN',1.6,4.08,1.1,.08,0xe9dede,.03)}
 // Home Value's first floor: a shop window with its goods, under a band of worn concrete
 W.box(407.1,414.95,4.05,6.95,-.12,0x24292c,{from:D,type:13});for(let i=0;i<=4;i++){let s=407.15+i*1.92;W.box(s-.05,s+.05,4.05,6.92,-.06,INK,{from:-.12})}W.box(407.1,414.9,6.8,6.92,-.06,INK,{from:-.12});W.box(406.85,407.12,4.05,6.95,0,CONC,{from:D});W.box(407.35,407.5,4.05,6.9,.1,tone(0xc3c1b8),{from:0})
 for(let i=0;i<4;i++)for(let j=0;j<2;j++)W.shape([[407.4+i*1.92,5.9-j*.35],[408.9+i*1.92,6.35-j*.35],[408.9+i*1.92,6.42-j*.35],[407.4+i*1.92,5.97-j*.35]],0x4d575d,-.115)
 for(let [s,w,h,c] of [[408.05,.36,.62,0xc9cfd3],[408.45,.3,.7,0xd9dcdd],[409.1,.5,.4,0xd8b84a],[409.9,.42,.55,0x5c8a94],[410.7,.7,.5,0xc27a6a],[411.6,.5,.34,0x6b7d4a],[412.4,.4,.6,0x3d5f8c],[413.05,.36,.34,0xd8d2c8],[413.75,.75,.72,0xb8505c],[414.5,.3,.5,0xd9c9b0]])W.box(s-w/2,s+w/2,4.9,4.98+h,-.1,tone(c),{from:-.118})
 W.box(406.75,415.65,6.9,7.7,.55,RAW,{from:D});W.box(406.75,415.65,7.62,7.72,.58,PALER,{from:D});for(let s=407.9;s<415.5;s+=1.3){rect(W,s-.02,s+.02,6.92,7.6,.554,tone(0x6b665d));rect(W,s+.3,s+.75,6.92,7.1+.4*hash(s,1),.553,tone(0x7f796e))}W.box(415.5,415.72,6.98,7.62,.6,INK,{from:.3})
 // the top floors: glass that stands back between fins, under a fascia of ribbed metal
 W.box(407.3,414.45,7.7,10.4,-.56,0x23272a,{from:D});W.pane(410.97,8.05,6.85,1.95,{nx:6,out:-.55,frame:INK});W.box(407.5,414.42,9.36,9.45,-.42,INK,{from:-.5})
 for(let [a,b] of [[406.85,407.3],[414.45,415.3],[417.5,418.1]])W.box(a,b,7.7,10.4,0,FIN,{from:D})
 for(let [a,b] of [[406.75,415.4],[417.42,421.97]]){W.box(a,b,10.35,11.1,.08,RIB,{from:D-1.2});lines(W,a,b,10.37,11.05,.084,GROOVE,.17,.4);W.box(a,b,11.05,11.12,.12,0x565b5c,{from:D-1.22})}
 W.box(421.6,421.85,7.7,10.4,0,FIN,{from:-.7});W.box(421.6,421.85,7.7,10.4,-1.35,FIN,{from:D});W.box(421.6,421.85,7.7,8.7,-.7,FIN,{from:-1.35})
 W.box(418.1,421.6,7.7,10.4,-1.6,0x23272a,{from:D});W.pane(419.45,7.8,2.7,2.45,{nx:3,out:-1.58,frame:INK});W.box(418.1,420.8,9.35,9.43,-1.45,INK,{from:-1.55});W.box(418.25,419.65,8.2,8.95,-1.43,WHITE,{from:-1.47,type:13});W.sign('TO LET',418.95,8.7,1.15,.26,0xb8404a,-1.41);W.box(418.45,419.4,8.32,8.44,-1.42,tone(0x9a9ba4),{from:-1.45});W.box(420.8,421.6,7.7,10.4,-1.5,FIN,{from:D})
 // a panel of rough concrete between the two
 W.box(414.95,417.6,4.05,5.5,-.3,0x24292c,{from:D,type:13});W.box(415.3,417.59,5.45,8.95,-.2,RAW,{from:D});W.box(415.3,417.5,8.95,9.06,-.12,PALER,{from:D})
 for(let i=0;i<15;i++){let s=415.38+i*.148,y=5.5;for(let j=0;j<4&&y<8.75;j++){let h=.35+1.25*hash(i*2.3,j*1.7),e=min(8.85,y+h);W.box(s,s+.085,y,e,-.13+.05*hash(j,i),hash(i,j*3)>.5?PALER:tone(0x969086),{from:-.2});y=e+.06+.3*hash(j*2.1,i)}}
 W.disc(417.05,9.8,.42,tone(0xc9cccd),-1);bar(at3(f,A(417.05),1.05,9.8),at3(f,A(417.05),1.65,9.4),.06,INK);bar(at3(f,A(417.05),1,9.45),at3(f,A(416.95),.6,9.75),.03,INK)
 // Pedros' first floor: windows that open in three rows, two tall ones between them, under a ribbed canopy
 W.box(417.6,421.85,4.05,7.12,-.12,0x24292c,{from:D,type:13});W.pane(419.86,4.95,1.8,2.15,{nx:2,out:-.05,frame:INK})
 for(let [a,b] of [[417.72,418.86],[420.86,421.74]]){W.box(a-.05,b+.05,4.9,7.15,-.05,INK,{from:-.12});for(let i=0;i<3;i++){let y=5+i*.72;if(hash(a,i)<=.5){W.box(a,b,y,y+.6,.02,0x8b979f,{from:-.02,type:13});W.box(a+.06,b-.06,y+.07,y+.53,.028,0x55626c,{from:-.01,type:13});continue}let P=(s,v,o)=>at3(W.f,W.A(s),-.02-.3*(1-v)-o,y+.6*v);for(let [m,n,e,c,k] of [[0,0,0,0x8b979f,1],[.06,.12,.008,0x55626c,1],[0,0,0,0x8b979f,-1]])face('trim',[P(a+m,n,e),P(b-m,n,e),P(b-m,1-n,e),P(a+m,1-n,e)],[W.n[0]*k,.5*k,W.n[2]*k],c,13)}}
 W.box(418.62,419.34,6.28,7.05,0,WHITE,{from:-.04,type:13});W.box(419.96,420.7,6.28,7.05,0,WHITE,{from:-.04,type:13});W.box(419.34,419.83,6.28,7.05,0,WHITE,{from:-.04,type:13});W.sign('TO',419.22,6.82,.62,.26,0xb8404a,.02);W.sign('LET',420.33,6.82,.62,.26,0xb8404a,.02);for(let s of [419.22,420.33])for(let y of [6.38,6.5])W.box(s-.28,s+.28,y,y+.06,.006,tone(0xa9a2ac),{from:0})
 W.box(417,421.97,7.1,7.7,.75,RIB,{from:D});lines(W,417,421.97,7.13,7.66,.754,GROOVE,.17,.4);W.box(417.05,421.92,7.06,7.1,.7,tone(0xb9b7ae),{from:0});W.box(417,421.97,7.66,7.72,.78,0x565b5c,{from:D})
 // Coat King's way in, and the counter under Pedros' lower board
 W.box(415.1,421.85,-2,3.7,-1.1,0x2a2624,{from:D,type:13});W.box(415.1,415.5,-1,3.7,-.2,tone(0x7f7b72),{from:-1.1});W.box(415.5,416.35,-.2,2.7,-.5,tone(0x7d8286),{from:-1.1});lines(W,415.52,416.33,0,2.65,-.49,tone(0x5d6266),.1,.35)
 W.box(416.35,417.95,-.3,2.72,-.7,NAVY,{from:-1.1,type:13});W.box(416.62,417.68,2.72,3.7,.1,NAVY,{from:-.1,type:13});W.sign('COAT KING',417.15,3.5,.85,.13,0xe3e4ea,.11);W.sign('COATS FOR',417.15,3.32,.75,.1,0xe3e4ea,.11);W.sign('AFRICA',417.15,3.17,.55,.1,0xe3e4ea,.11);W.shape([[417.05,3.08],[417.25,3.08],[417.25,2.93],[417.36,2.93],[417.15,2.77],[416.94,2.93],[417.05,2.93]],0xe3e4ea,.11)
 for(let [a,b,y0,y1] of [[416.12,416.6,.1,2.5],[417.92,418.3,1.3,3.6]]){W.box(a,b,y0,y1,.3,NAVY,{from:.24,type:13});W.sign('COAT KING',(a+b)/2,(y0+y1)/2,1.7,.24,0xe3e4ea,.31,true)}
 W.box(418.3,421.75,2.9,3.68,.12,RED,{from:-1.1,type:13});cock(W,418.75,3.29,.29,.125);W.sign('Pedros',420.15,3.35,1.75,.44,0xf0ebeb,.14);W.sign('FLAME GRILLED CHICKEN',420.2,3,1.35,.08,0xe9dede,.14)
 W.box(418.35,421.7,-1,2.9,-1.05,tone(0x6e4d37),{from:-1.1});lines(W,418.35,421.7,.05,2.85,-1.045,tone(0x553a29),.3,.12);W.box(418.5,419.5,.95,2.35,-1,tone(0x2f2a28),{from:-1.05,type:13});W.box(418.35,421.7,.95,1.05,-.8,tone(0x8a8278),{from:-1.05});W.disc(420.2,2.52,.3,tone(0xd9d6d2),-.02);W.disc(420.2,2.52,.24,0x201c1a,-.012);W.box(417.62,418.1,-.3,.95,.35,tone(0x9c3a34),{from:.3,type:13});W.box(417.66,418.06,.55,.9,.356,WHITE,{from:.32,type:13})
 // the side that shows over the low roof of the shop next door, and the brick panels of the back part
 {let S=side([421.85,-13.3],[421.2,-36.6],IN,Y);S.box(1.7,S.l,10.18,10.36,.06,tone(0xb3b6b8));for(let t of [9,16])S.pane(t,7.4,1.6,1.2,{nx:2,frame:INK})
  let B=side([421.2,-36.6],[420.9,-47.6],IN,Y);for(let i of [0,1])for(let y of [1,5.1])B.bricks(.55+i*5.3,5.15+i*5.3,y,y+3.5,.02,0x9c5a48)}}}}

// ================================================================ KFC, s 422 to 440, at the corner of Newry Street: a low shop behind upright wooden slats, its corner cut off, with a red canopy round it and a dark hall behind
{const PLAN=[[422,-12.95],[434.9,-12.95],[438.4,-16.5],[438.6,-22],[439.5,-22],[439.7,-42.4],[425.5,-42.4],[425.6,-37.6],[421.1,-37.5]],IN=[430,-25]
// the three letters, leaning and heavy, from s0 to the right, h high
const kfc=(W,s0,y0,h,out)=>{let turn=(q,dx)=>q.map(([u,v])=>[s0+(dx+u+v*.2)*h,y0+v*h])
 let K=[[0,0],[.44,0],[.44,.15],[.37,.15],[.37,.36],[.74,.15],[.66,.15],[.66,0],[1.14,0],[1.14,.15],[1.06,.15],[.63,.55],[.95,.85],[1.06,.85],[1.06,1],[.62,1],[.62,.85],[.7,.85],[.37,.58],[.37,.85],[.44,.85],[.44,1],[0,1],[0,.85],[.07,.85],[.07,.15],[0,.15]],F=[[0,0],[.46,0],[.46,.15],[.37,.15],[.37,.38],[.66,.38],[.66,.55],[.37,.55],[.37,.83],[.68,.83],[.68,.68],[.84,.68],[.84,1],[0,1],[0,.85],[.07,.85],[.07,.15],[0,.15]]
 let Q=[...oval(.48,.5,.5,.52,12,.95,2*PI-.7),...oval(.5,.5,.2,.34,12,2*PI-.95,1.15)]
 for(let [q,dx] of [[K,0],[F,1.12],[Q,1.98]]){W.shape(turn(q,dx).map(([s,y])=>[s+.07,y-.06]),0x2b221a,out-.12);W.shape(turn(q,dx),tone(0xeceae8),out)}}
blocks.kfc={plan:PLAN,draw(){
 let W=wall(422,434.95,-12.8),{Y}=W,K=side([434.95,-12.8],[438.55,-16.45],IN,Y),Z=side([438.55,-16.45],[438.7,-21.8],IN,Y),SLAT=0x9c8260,GAP=0x5a462f,WHITE=tone(0xd9d5d0),BRICK=0x3b3b42,MORTAR=0x55555d,INK=0x1a1c1f,RED=tone(0xc04845),HALL=0x363c3d
 shell([...PLAN.slice(0,4),[421.7,-22]],-2.5,3.7,WHITE,{top:null});shell([[422,-12.8],[434.95,-12.8],[438.55,-16.45],[438.7,-21.8],[421.8,-21.8]],3.65,7.1,SLAT,{top:0x6f7373})
 W.box(427.7,434.95,7.05,7.17,0,SLAT,{from:-.3});for(let [Q,a,b,y] of [[W,422,427.7,7.1],[W,427.7,434.95,7.17],[K,0,K.l,7.17],[Z,0,Z.l,7.17]]){Q.box(a,b,3.6,y,.05,SLAT);lines(Q,a,b,3.62,y,.054,GAP,.13,.42)}for(let Q of [K,Z])Q.box(0,Q.l,7.1,7.17,.05,SLAT,{from:-.3})
 // the shop: white walls, dark brick to the sill, and black doors
 W.box(422.05,434.95,-2,.62,-.06,BRICK,{from:-.15});K.box(-.1,K.l+.1,-2,.62,-.06,BRICK,{from:-.15});Z.box(0,Z.l,-2,.35,-.06,BRICK,{from:-.15});for(let [Q,a,b,h] of [[W,422.05,434.95,.62],[K,-.05,K.l+.05,.62],[Z,0,Z.l,.35]])for(let y=h-.02;y>-.9;y-=.17)rect(Q,a,b,y-.02,y,-.056,MORTAR)
 W.box(422.5,434.55,2.41,2.55,-.08,INK,{from:-.15});for(let [a,b] of [[422.7,425.2],[428,430.65]])W.shop(a,b,.62,2.41,INK,{bay:(b-a)/2,out:-.04});for(let [a,b] of [[425.3,427.1],[431.1,432.45],[433.2,434.5]]){W.box(a,b,-1,2.41,-.05,INK,{from:-.15,type:13});W.shop(a+.05,b-.05,.02,2.35,INK,{bay:(b-a)-.1,door:0,out:-.03})}
 W.box(427.2,428,-1,2.41,-.02,WHITE,{from:-.15});W.box(430.65,431.1,-1,2.41,-.02,WHITE,{from:-.15});W.box(432.45,433.2,-1,2.41,-.01,RED,{from:-.15,type:13});W.sign('ALWAYS',432.82,1.62,.52,.1,0xf0e6e4,0);W.sign('WELCOME',432.82,1.47,.58,.1,0xf0e6e4,0);W.shape([[432.6,1.25],[432.72,1.33],[432.72,1.28],[432.95,1.28],[432.95,1.22],[432.72,1.22],[432.72,1.17]],0xf0e6e4,.002)
 W.box(422.75,425.15,1.96,2.36,-.02,INK,{from:-.04,type:13});W.sign('DELIVERY PICK UP',423.8,2.16,1.7,.16,0xe9e9e6,0);W.shape([[424.75,2.13],[424.92,2.13],[424.92,2.07],[425.06,2.16],[424.92,2.25],[424.92,2.19],[424.75,2.19]],0xe9e9e6,.002)
 for(let [a,b] of [[0,2.3],[2.42,4.9]]){Z.box(a+.1,b+.12,.35,2.62,-.09,INK,{from:-.15,type:13});Z.shop(a+.17,b+.05,.42,2.55,INK,{bay:b-a-.1,out:-.07})}{let g=look(Z.f,Z.A(.25),-.72,2);box_('trim',g,0,0,2.42,.64,.62,.1,INK,13);for(let k of [-1,1]){box_('trim',g,0,k*.055,2.47,.54,.52,.012,0xe9e7e6,13);for(let j of [-1,1])box_('trim',g,j*.2,k*.064,2.53,.07,.4,.008,RED,13);box_('trim',g,0,k*.064,2.6,.17,.28,.008,INK,13)}box_('trim',g,0,0,3.02,.05,.1,.05,INK)}
 // the red canopy
 {let edge=[[422.06,-10.8],[434.4,-10.8],[435.9,-11.05],[437.3,-11.75],[438.5,-12.9],[439.35,-14.4],[439.75,-16],[439.75,-21.9]],P=[...edge,[438.7,-21.9],[438.55,-16.45],[434.95,-12.8],[422.06,-12.8]];shell(P,3.09,3.7,RED,{top:0xb9b6b2,type:13});soffit(P,3.09,tone(0xcbc7c1))
  for(let s of [423.6,426.6,429.8,433]){W.box(s-.6,s+.6,3.04,3.09,1.1,tone(0xe6e4de),{from:1})}}
 // the names
 kfc(W,423.05,5.42,.93,.34);kfc(Z,1.35,5.8,.86,.34)
 {let a=1.45,b=3.94,y0=4.52,y1=6.98,t=.2,P=q=>q.map(([u,v])=>[a+(b-a)*(u+(1-2*u)*.045*(1-v)),y0+(y1-y0)*v]),r=.05,box=k=>P([[r+k,k],[1-r-k,k],[1-k,r+k],[1-k,1-r-k],[1-r-k,1-k],[r+k,1-k],[k,1-r-k],[k,r+k]]);K.shape(box(0),INK,.16,13);K.shape(box(.022),tone(0xe9e7e6),.17,13);for(let [u,v] of [[.07,.21],[.79,.93]])K.shape(P([[u,.3],[v,.3],[v,.94],[u,.94]]),RED,.175,13)
  // a man with glasses and a pointed beard
  let L=(p,w)=>stroke(K,P(p),w,0x1b1b1d,.18);L([[.3,.62],[.3,.8],[.38,.91],[.52,.94],[.64,.88],[.68,.78],[.67,.62]],.05);L([[.33,.66],[.46,.67],[.47,.6],[.35,.58],[.33,.66]],.045);L([[.52,.67],[.65,.66],[.64,.58],[.53,.6],[.52,.67]],.045);L([[.46,.66],[.52,.66]],.04);L([[.47,.56],[.49,.5],[.53,.52]],.04);L([[.36,.46],[.48,.485],[.62,.46]],.06);L([[.3,.62],[.33,.44],[.4,.34],[.48,.27],[.56,.34],[.64,.44],[.67,.62]],.045);L([[.43,.4],[.48,.3],[.54,.4]],.06);L([[.35,.82],[.45,.86],[.56,.82],[.64,.84]],.05);L([[.4,.22],[.48,.18],[.56,.22],[.56,.14],[.48,.18],[.4,.14],[.4,.22]],.045);L([[.47,.17],[.43,.05]],.04);L([[.49,.17],[.53,.05]],.04)}
 {let R=0xc23b3e;K.sign('11 HERBS & SPICES',2.15,2.88,1.3,.12,0x3a3634,-.1);K.sign('OUR',2.12,2.4,.5,.24,R,-.1);K.sign('SECRET',2.12,2.01,2.15,.38,R,-.1);K.sign('RECIPE',2.12,1.62,1.3,.27,R,-.1);K.sign('SINCE 1940',2.12,1.33,.7,.1,0x3a3634,-.1);for(let i=0;i<4;i++)K.disc(1.6+i*.35,.98,.07,R,-.1)}
 // the hall behind it, along Newry Street
 {let H=side([439.5,-22],[439.7,-42.4],IN,Y),E=side([439.7,-42.4],[425.5,-42.4],IN,Y),U=side([439.5,-22],[426,-22],[430,-30],Y),IRON=tone(0x8d9294),l=H.l
  shell([[426,-22],[439.5,-22],[439.7,-42.4],[425.5,-42.4]],-3,4.9,HALL,{top:null});H.box(0,l,4.8,5.55,.01,HALL,{from:-.2});shell([[421.7,-22],[426,-22],[425.6,-37.6],[421.1,-37.5]],-2.5,3.6,HALL,{top:0x7b7f80})
  slope(H.f,H.A(0),H.A(l),-.2,5.52,5.1,7.7,IRON,0x2b2f30);slope(H.f,H.A(0),H.A(l),13.8,4.95,5.1,7.7,IRON,0x2b2f30);E.shape([[0,4.9],[14.2,4.9],[5.1,7.66],[0,5.55]],HALL,.02);U.shape([[0,4.9],[13.5,4.9],[5.1,7.66],[0,5.55]],HALL,.02);H.box(0,l,5.4,5.6,.24,tone(0xb3ada0));for(let t of [.25,9.25,14.25,l-.2])H.box(t-.05,t+.05,-1.5,5.42,.12,0x2a2f30)
  H.sign('FRESHLY MADE',11.75,3.5,4.6,.66,0xb23c40,.03);H.sign('ALL DAY',15,3.72,1.45,.3,0xb23c40,.03);H.sign('EVERY DAY',15.05,3.32,1.6,.3,0xb23c40,.03);H.sign('AND',10.05,2.78,.8,.26,0xd9dad8,.03);H.sign("IT'S",10.05,2.42,.8,.3,0xd9dad8,.03);H.sign("FINGER LICKIN'",14.05,2.58,6.7,.72,0xd9dad8,.03);H.sign('GOOD',11.6,1.5,3.6,.92,0xd9dad8,.03)
  stroke(H,[[15.3,1.02],[14.75,.75],[14.4,1.05],[14.65,1.5],[15.1,1.45]],.05,0xb8484a,.03);stroke(H,[[15.3,.85],[15.15,1.05],[15.35,1.2],[15.5,1],[15.3,.85]],.05,0xb8484a,.032);stroke(H,[[15.6,.82],[15.8,1.75],[15.68,.95],[15.85,.85]],.05,0xb8484a,.034);stroke(H,[[16.15,.75],[16.3,1.85],[16.2,1.3],[16.6,1.45],[16.7,1.95],[16.55,.85]],.05,0xb8484a,.03);stroke(H,[[17,1.35],[16.8,1.1],[16.95,.95],[17.1,1.35],[17.1,1],[17.3,1.35],[17.35,1.02],[17.5,1.3],[17.6,1.85],[17.5,1.05],[17.75,1.15]],.045,0xb8484a,.034);stroke(H,[[18.35,1.95],[18.05,2.05],[17.95,1.75],[18.25,1.55],[18.2,1.2],[17.9,1.2]],.05,0xb8484a,.03);stroke(H,[[18.55,1.65],[18.4,1.4],[18.55,1.25],[18.7,1.65],[18.75,1.3],[18.9,1.65],[18.95,1.35],[19.1,1.6],[19.2,2.25],[19.15,1.4],[19.35,1.6],[19.45,1.45]],.045,0xb8484a,.034)
  H.box(19.55,20.1,1.5,2.05,.05,tone(0xa9adad));for(let i=0;i<5;i++)H.box(19.58,20.07,1.55+i*.1,1.59+i*.1,.08,tone(0x6d7273))}}}}

// ================================================================ the Werdmuller Centre, s 450 to 507: a shopping centre of raw concrete from 1973 that stands empty. A wall cut off at the corner of Newry Street, long
// glass with the open sky behind it, a blank wall that swings out over the pavement, and a box over the shops at the corner of Ralph Street. Corrugated iron closes its covered ways
{const PLAN=[[449.7,-19.1],[456.7,-13.1],[502.6,-13.1],[506.7,-16.8],[506.2,-114.3],[495,-114.4],[495,-117.7],[456.5,-116.5],[449,-112.7]],IN=[480,-60]
blocks.werdmuller={plan:PLAN,draw(){
 let W=wall(456.7,502.2,-12.8),{f,A,Y}=W,OLD=0x5e6060,NEW=0x6c7577,PATCH=0x4f595c,PALE=0x8f9190,CORNER=0x85888a,JOINT=0x5b5c54,BEAM=0x56584f,VOID=0x131517,IRON=0x7b7e80,CREAM=0xcfc9ba,STAIN=0xbdb6a6,INK=0x1b1d1f
 let N=side([449.7,-19.1],[449,-112.7],IN,Y),R=side([506.7,-16.8],[506.2,-114.3],IN,Y),K=side([449.7,-19.1],[456.7,-12.8],IN,Y),X=side([502.6,-13.1],[506.7,-16.8],IN,Y),low=(Q,t,o=.6)=>gnd(...Q.f.at(Q.A(t),-o))-Y
 // corrugated iron along the foot of a wall: it follows the ground, h high
 let iron=(Q,a,b,h,out)=>{let n=round((b-a)/3);for(let i=0;i<n;i++){let t=a+(b-a)*i/n,u=a+(b-a)*(i+1)/n,g=low(Q,(t+u)/2,out+.3);Q.box(t,u,min(low(Q,t,out),low(Q,u,out))-.3,g+h,out,hash(i,a)>.8?0x8d9092:IRON,{from:out-.06});lines(Q,t,u,g+.02,g+h-.02,out+.004,0x606466,.3,.38);Q.box(t,u,g+h-.04,g+h+.02,out+.02,0x9a9d9e,{from:out-.08})}}
 // the masses: dark covered ways below, a wing along Newry Street, the hall that has lost its roof, and what lies behind it
 shell([[457,-14.4],[494,-14.4],[494,-31],[457,-31]],-3,3.7,VOID,{top:null});shell([[459.8,-13.4],[480,-13.4],[480,-31],[459.8,-31]],3.6,5.42,BEAM,{top:0x6a6a64})
 shell([[452.3,-19.6],[457,-15.6],[459.8,-15.6],[459.8,-116.4],[452.3,-114.6]],-4,8.9,CREAM,{top:0x8d8c86});shell([[459.8,-31],[506,-31],[506,-114],[495,-114.2],[495,-117.5],[459.8,-116.4]],-4,8.6,PALE,{top:0x8d8c86})
 shell([[480,-13.6],[494.7,-13.6],[494.7,-31],[480,-31]],3.6,8.5,OLD,{top:0x8d8c86});shell([[478.5,-15.9],[491.4,-15.9],[492.3,-17],[492.3,-40],[478.5,-40]],8.4,10.35,PALE,{top:0x97968e});{let q=side([478.5,-15.9],[491.4,-15.9],IN,Y);q.box(0,q.l,9.42,9.48,.02,0x83827a);q.box(-.03,q.l+.03,10.22,10.36,.06,0xaeada3)}
 for(let [a,b,c,d,h] of [[462,470,-44,-56,2.6],[484,497,-52,-60,2.2],[470,480,-74,-88,2.8],[490,502,-90,-102,1.8]])shell([[a,c],[b,c],[b,d],[a,d]],8.5,8.6+h,PALE,{top:0x97968e})
 // the wall that is cut off at the corner, cast against boards, with the joints of its panels and the holes of their ties
 K.box(0,K.l,-2.5,9.5,0,CORNER,{from:-.5});for(let y=.3;y<9.4;y+=1.5)rect(K,.02,K.l-.02,y,y+.025,.004,JOINT);for(let t=1.6;t<K.l;t+=2.35)rect(K,t,t+.02,-.5,9.48,.004,JOINT);for(let i=0;i<4;i++)for(let j=0;j<7;j++)for(let k of [.35,1.95])K.disc(k+i*2.35,.75+j*1.5,.045,0x4b4c46,.006)
 for(let i=0;i<16;i++){let t=.2+hash(i,3)*(K.l-.5),h=.8+3*hash(i,5);rect(K,t,t+.12+.3*hash(i,7),9.46-h,9.46,.005,i%3?0x7a7d7e:0x92959a)}
 // beside it a dark opening with bits of a balcony
 W.box(456.7,459.8,-2,9.4,-2.6,0x2a2d2c,{from:-2.9});W.box(456.75,459.8,8.95,9.5,-.35,0x5c5f59,{from:-2.8});W.box(456.9,459.5,5.2,6.1,-.3,0x666a65,{from:-1.6});W.box(456.9,459.5,5.12,5.22,-.25,0x4d504b,{from:-2.6});for(let y of [6.55,6.9])W.box(456.8,459.8,y,y+.05,-.32,INK,{from:-.37});W.box(458.7,458.78,6.1,8.95,-.32,INK,{from:-.4});W.box(457.1,458.5,7.1,7.9,-2.55,0x4c5552,{from:-2.6})
 // the hall: tall glass between thin steel bars, most of it clear, and through it the walls and the beams of the roof that is gone
 {let n=10,w=(479.7-459.8)/n,BAR=0x8f918a,back=side([459.8,-30.6],[480,-30.6],IN,Y);back.box(0,20.2,5.4,9.3,.05,0xb4b0a2);for(let t of [2.2,6.8,11.4,16])back.box(t,t+1.6,7.2,8.1,.08,0x2b2e2f,{type:13});for(let [q,c] of [[side([459.95,-13.2],[459.95,-30.6],[455,-20],Y),0xa9a598],[side([479.6,-13.2],[479.6,-30.6],[485,-20],Y),0x8a877c]])q.box(0,q.l,5.4,8.9,0,c)
  // a ramp climbs through it behind a white parapet
  let p=(s,d)=>C.spot(s,d),P=(s,d,y)=>{let [x,z]=p(s,d);return [x,Y+y,z]};for(let [d,k] of [[-20.6,1],[-20.9,-1]])face('trim',[P(461.4,d,7.6),P(474.6,d,5.42),P(474.6,d,6.3),P(461.4,d,8.75)],[W.n[0]*k,0,W.n[2]*k],0xc6c2b4);face('trim',[P(461.4,-20.6,8.75),P(474.6,-20.6,6.3),P(474.6,-20.9,6.3),P(461.4,-20.9,8.75)],[0,1,0],0xd2cec1);for(let i=0;i<5;i++){let s=463+i*2.3,y=7.62-(s-463)*.18;face('trim',[P(s,-20.55,y),P(s+.5,-20.55,y-.08),P(s+.5,-20.55,y+.36),P(s,-20.55,y+.44)],W.n,0x2a2c2c,13)}
  for(let d of [-15.2,-18.4,-22,-26])bar(P(459.9,d,8.35),P(479.6,d,8.35),.2,0x8d7657);for(let i=0;i<7;i++)bar(P(461+i*2.9,-13.4,8.5),P(461+i*2.9,-30.6,8.5),.1,0x77736a);for(let i=0;i<9;i++)bar(P(462+i*2,-15.2,8.35),P(462.7+i*2,-22,8.9),.05,0x5b5a55)
  for(let i=0;i<=n;i++)W.box(459.8+i*w-.04,459.8+i*w+.04,5.45,8.72,.06,BAR,{from:-.06});W.box(459.8,479.7,6.36,6.43,.05,BAR,{from:-.05});W.box(459.8,479.7,5.42,5.52,.08,BAR,{from:-.08});W.box(459.8,479.7,8.62,8.76,.09,0x4d4f4a,{from:-.2})
  for(let [i,y0,y1,c] of [[0,5.5,6.36,0xa9aa9d],[0,6.43,8.62,0xa4a698],[1,5.5,6.36,0x7c8078],[4,5.5,6.36,0x8d9087],[8,5.5,6.36,0xb9bcb0],[8,6.43,8.62,0xa9aea2],[9,5.5,6.36,0xc3c5b8],[9,6.43,8.62,0xafb5a7]])for(let [k,o] of [[1,.01],[-1,-.01]])face('trim',[[i*w+.05,y0],[(i+1)*w-.05,y0],[(i+1)*w-.05,y1],[i*w+.05,y1]].map(([a,y])=>at3(f,A(459.8+a),-o,y)),W.n.map(v=>v*k),c,13)
  // a band of metal that rusts over it, and the dark beam under it with what is left of the name
  W.box(459.8,479.7,8.76,10.3,.14,0xb7b3a4,{from:-.5});W.box(459.75,479.75,10.24,10.34,.2,0x9d9584,{from:-.5});for(let i=0;i<42;i++){let s=459.9+19.6*hash(i,11),h=.25+1.2*hash(i,13);rect(W,s,s+.05+.14*hash(i,17),10.24-h,10.24,.146,i%4?0xa38d6e:0x8d6a48)}for(let i=1;i<7;i++)rect(W,459.8+i*2.85,459.83+i*2.85,8.78,10.22,.148,0x8f8a7b)
  W.box(459.8,480,4.05,5.45,.12,BEAM,{from:-1.2});W.box(472.6,478.7,4.12,5.38,.135,0x4c4f49,{from:.1});W.sign('Werdmuller centre',475.6,4.72,4.9,.42,0x83867d,.145);for(let i=0;i<20;i++){let s=460+19*hash(i,23);rect(W,s,s+.1+.2*hash(i,29),4.1,5.42,.126,i%2?0x4c4f48:0x62645a)}}
 // the old wall swings out over the pavement; above its joint it curls back at the end
 {let foot=[[479.9,-12.68],[483,-12.45],[486,-12.05],[488.5,-11.6],[490,-11.2],[491.5,-10.8],[493,-10.45],[494.7,-10.4]],head=[[479.9,-12.68],[483,-12.45],[486,-12.05],[488.5,-11.62],[490.3,-11.42],[491.8,-11.5],[492.9,-12],[493.55,-12.8],[493.75,-14]]
  band(foot,IN,0,3.88,5.36,OLD,{from:-2.9,under:0x2c2e2b,top:0x5f6059});band(head,IN,0,5.36,8.6,OLD,{from:-.4,top:0x84847b})
  let on=(line,i,fn)=>{let q=side(line[i],line[i+1],IN,Y);fn(q,q.l)};for(let i=0;i<7;i++)on(foot,i,(q,l)=>{rect(q,0,l,5.33,5.37,.006,0x4c4d47);for(let t=.2;t<l;t+=.88){rect(q,t,t+.025,3.9,5.33,.005,JOINT);q.disc(t+.1,5.2,.035,0x3f403b,.007);q.disc(t+.1,4.05,.035,0x3f403b,.007)}for(let j=0;j<4;j++){let t=l*hash(i,j+31);rect(q,t,min(l,t+.2+.3*hash(j,i)),3.92,5.3,.012,j%2?0x67675e:0x7f7e74)}})
  for(let i=0;i<8;i++)on(head,i,(q,l)=>{for(let t=.2;t<l;t+=.88)rect(q,t,t+.025,5.4,8.55,.005,JOINT);for(let j=0;j<4;j++){let t=l*hash(i,j+41),h=.6+1.8*hash(j,i+5);rect(q,t,min(l,t+.12+.3*hash(j,i)),8.58-h,8.58,.012,j%2?0x5d5e55:0x828178)}})
  // where the letters of a shop were, and a hole that was mended
  on(foot,2,(q,l)=>rect(q,1.4,l,4.35,5.05,.008,0x8b897c));on(foot,3,(q,l)=>{rect(q,0,l,4.4,5,.008,0x858377);q.disc(.7,4.7,.42,0x98968a,.01);q.disc(.75,4.68,.26,0x6b6a60,.012)});for(let i of [4,5])on(foot,i,(q,l)=>rect(q,0,l,4.42,4.8,.008,0xa19e90));on(foot,6,(q,l)=>{rect(q,0,.12,4.42,4.8,.008,0xa19e90);q.shape([[.45,3.93],[1.35,3.95],[1.2,4.3],[.95,4.42],[.6,4.2]],0xb9b7ab,.009)})
  for(let i=0;i<26;i++){let s=490.2+3.2*hash(i,51),[x,z]=C.spot(s,-11-.5*hash(i,53)),r=.12+.2*hash(i,57),y=5.4+.55*hash(i,59);turned('trim',x,z,[[.02,y-.2],[r,y],[r*.9,y+r],[.02,y+r*1.5]],6,[0x4d5b33,0x5f6d3f,0x6d7448,0x46532e][i%4])}}
 // the newer panels run on round the corner of Ralph Street
 {let line=[[494.72,-10.4],[501.8,-10.4],[506.75,-15.6],[506.7,-16.8]];band(line,IN,0,3.7,5.35,NEW,{from:-3.2,under:0x3b3f40,top:0x6d7273});W.box(495.9,497.6,3.72,5.34,2.41,PATCH,{from:2.3});W.box(494.66,494.76,3.7,5.4,2.42,0x2f3233,{from:2.2});for(let s of [499.4,500.6])rect(W,s,s+.02,3.72,5.33,2.405,0x6b7476)
  let q=side([501.8,-10.4],[506.75,-15.6],IN,Y);rect(q,2.2,4.2,3.72,5.33,.006,0x6d777a);rect(q,4.2,q.l,3.72,5.33,.006,0x89908f)}
 // the box over the shops: boarded windows that stand back under a heavy parapet
 {let par=[[494.7,-20],[494.7,-12.3],[502.2,-12.3],[505.4,-15.4],[505.4,-17]],glassLine=[[494.9,-13.3],[501.9,-13.3],[504.6,-16],[504.6,-17]];band(par,IN,0,7.2,8.8,NEW,{from:-1.3,under:0x5d6364,top:0x959a98});flat(par.map(q=>C.spot(...q)).concat([C.spot(505.4,-31),C.spot(494.7,-31)]),8.62,0x8b8d89)
  {let e=side([494.7,-31],[494.7,-12.3],[500,-20],Y);e.box(0,e.l,5.3,8.8,.004,PALE,{from:-.3});for(let i=0;i<9;i++){let t=e.l-.3-i*.6;rect(e,t,t+.15,5.4,8.7,.01,i%2?0x8f8f86:0xb1b0a6)}}
  band(glassLine,IN,0,6.8,7.25,0x6e7473,{from:-.3});W.box(494.9,501.9,5.35,6.82,-.55,INK,{from:-.8,type:13});for(let i=0;i<5;i++){let a=495.1+i*1.36;W.box(a-.05,a+.02,5.35,6.8,-.42,0xbfc3c0,{from:-.55});for(let j=0;j<2;j++)if(!(i===3&&j))W.box(a+.05+j*.65,a+.66+j*.65,5.4,6.76,-.48-.02*j,[0xa3835b,0x94704a,0xae8d63,0x9b7a52][(i+j)%4],{from:-.54})}W.box(495.02,501.9,5.33,5.42,-.4,0xbfc3c0,{from:-.55})
  let q=side([501.9,-13.3],[504.6,-16],IN,Y);q.box(0,q.l,5.35,6.82,0,INK,{from:-.2,type:13});for(let i=0;i<5;i++)q.box(i*.93,i*.93+.06,5.35,6.8,.05,0xbfc3c0,{from:0});W.box(497,499.5,7.58,8.45,.506,0x636c6f,{from:.4,type:13});W.box(499.5,501.2,7.58,8.45,.506,0x70797b,{from:.4,type:13});W.box(497,501.2,7.5,7.56,.51,0x9aa09d,{from:.4})}
 // under it all: the fence of corrugated iron with the marks of posters, a dark bay, and the shops
 iron(W,456.75,491,3,-.3);for(let [a,b,y0,y1,c] of [[465.4,466.7,.5,1.5,0x9c9a94],[473.2,474.3,.4,1.9,0x9fa3a5],[478.6,479.4,.3,1.4,0xa4a6a7],[480.6,482.6,1,2.3,0x5a5e60],[483.4,485,.3,1.3,0x8f9395],[487.4,488.8,1.2,2.2,0x585b5d]])rect(W,a,b,y0,y1,-.285,c)
 for(let s of [461.2,467.5,473.8,480.1,486.4])W.box(s-.22,s+.22,-1,4.1,-1.1,0x3f413d,{from:-1.55});for(let [a,b,c] of [[463.3,464.1,0x6f726e],[468.8,469.2,0x5a5d5a],[470.3,472.6,0x3c3f3e],[476,477.2,0x484b49]])W.box(a,b,2.4,3.9,-1.45,c,{from:-1.55});W.box(491,494.5,-1,3.9,-1.5,VOID,{from:-1.6});W.box(490.94,491.06,-1,3.8,-.2,0x4c4e4a,{from:-1.6});W.box(491.9,492.02,1,3.88,-.6,0x6d5a42,{from:-.72});W.box(492.4,493.5,0,1.25,-.5,0x9c3a30,{from:-1.1,type:13});W.box(492.45,493.45,.75,1.2,-.49,0x2a2523,{from:-.6,type:13})
 W.box(494.4,502.6,2.62,3.75,-.35,0x25282a,{from:-1.4,type:13});W.box(494.4,502.6,-1,2.65,-.5,INK,{from:-1.4,type:13});for(let [a,b,c] of [[494.4,494.62,0x4f5252],[495.85,496.05,0xb7babb],[497.1,497.2,0xb7babb],[498,498.14,0xb7babb],[498.6,498.72,0xb7babb],[502.2,502.6,0xa7aaa8]])W.box(a,b,-1,2.64,-.3,c,{from:-.5})
 W.box(496.05,497.1,0,2.4,-.44,0x9da2a4,{from:-.5});W.shop(494.65,495.85,.1,2.6,INK,{bay:1.2,out:-.47});W.shop(497.22,497.98,.02,2.6,INK,{bay:.76,door:0,out:-.47});W.shop(498.74,502.18,.1,2.6,INK,{bay:1.72,out:-.47})
 X.box(0,X.l,2.65,3.75,-.05,0x25282a,{from:-.3,type:13});X.box(0,X.l,-1,2.65,-.05,0xb4b9b6,{from:-.3});for(let t of [1.8,3.6])X.box(t-.03,t+.03,0,2.6,-.02,0x868c8a,{from:-.06})
 // along Ralph Street: the parapet, a ribbon of windows and a broad band over the shops, which step down with the street
 {let l=R.l;R.box(0,l,3.7,5.8,.05,NEW,{from:-.6});R.box(0,l,7.1,8.8,-.05,0x87898a,{from:-1});R.box(0,l,6.62,7.12,-.5,0x72777a,{from:-1});R.box(0,l,5.78,6.62,-.66,0x37475c,{from:-1,type:13});for(let t=1.4;t<l;t+=1.65)R.box(t-.05,t+.05,5.8,6.62,-.6,0xc0c5c6,{from:-.66})
  for(let t=3.4;t<l;t+=3.35){rect(R,t,t+.03,3.72,5.78,.055,0x666e70);rect(R,t,t+.03,7.12,8.78,-.045,0x6f7172)}for(let i=0;i<90;i++){let t=l*hash(i,61),h=.4+1.2*hash(i,67);rect(R,t,t+.05+.14*hash(i,71),5.78-h,5.78,.053,i%2?0x687173:0x788183);rect(R,t+.7,t+.75+.14*hash(i,73),8.78-h,8.78,-.047,i%2?0x7f8182:0x8f9192)}
  R.box(0,l,2.55,3.72,-.1,0x24272a,{from:-.6,type:13});R.box(0,l,-3.5,2.6,-.12,0x4a4e52,{from:-.6})
  let g=low(R,5);R.box(0,8.2,g-.4,2.56,0,0x2c2f33,{from:-.12,type:13});R.box(1.9,7.5,g+.95,2.5,.03,0xaeb6b3,{from:0,type:13});for(let i=1;i<6;i++)R.box(1.9+i*.93,1.94+i*.93,g+.95,2.5,.04,0x8c9492,{from:0})
  // clothes hang in front of the shops, on dolls and on rails
  g=low(R,11);R.box(8.2,14.3,g-.4,2.56,0,0x1f2123,{from:-.12,type:13});R.box(8.2,14.3,2.6,3.5,.06,0x17191c,{from:-.1,type:13});R.sign('ADMIT',10.2,3.12,1.9,.36,0x9aa6c0,.08);R.sign('FASHION',10.2,2.78,1.1,.14,0x9aa6c0,.08);R.sign('CHURCH STREET',13,3.05,1.5,.18,0x8d9296,.08);R.shop(8.5,11.2,g+.1,2.4,INK,{bay:1.35,out:.02});R.shop(11.9,14,g+.02,2.4,INK,{bay:1.05,door:0,out:.02})
  let DRESS=[0xa9a6ab,0x474d58,0xa8965e,0xa88a70,0x6c7890,0xc9c5be,0x86474a,0x5c7461,0x393b46,0x9c6a7c,0x6e5f7a,0xa97a55];for(let i=0;i<11;i++){let t=8.45+i*.52+.1*hash(i,2),c=DRESS[i*5%12],y=g+.28+.3*hash(i,4),o=.32+.14*hash(i,6),q=(p,k=0,e=c)=>R.shape(p.map(([u,v])=>[t+u*1.05,g+v]),e,o+k);q([[-.02,y-g],[.42,y-g],[.34,.75],[.28,1.12],[.12,1.12],[.06,.75]]);q([[.11,1.1],[.29,1.1],[.31,1.42],[.35,1.5],[.26,1.56],[.14,1.56],[.05,1.5],[.09,1.42]]);if(i%3)R.disc(t+.21,g+1.7,.075,0xb99a80,o,.1);R.box(t+.2,t+.22,g-.1,y,o-.02,0x3a3a3c,{from:o-.04})}
  R.box(15,32,2.54,3.7,-.02,0x5b5f64,{from:-.12});g=low(R,17);for(let [a,b,c,t0] of [[14.6,17.8,0x2f4f3c,'IMAGE'],[18,22,0xd9d5d0,'DISCOUNT NEW IMAGE'],[22.2,26,0xcfc8be,'DISCOUNT NEW IMAGE']]){let h=low(R,(a+b)/2);R.box(a,b,h+1.5,h+3.95,.12,c,{from:0,type:13});R.box(a+.1,b-.1,h+3.5,h+3.88,.13,c===0x2f4f3c?0x274232:0xe4dfda,{from:0,type:13});R.sign(t0,(a+b)/2,h+3.7,(b-a)*.72,.22,c===0x2f4f3c?0xe4e4d8:0xb04a48,.14)
   let G=c===0x2f4f3c?[0xa89f5e,0x7f9468,0xa06a54,0x92a298]:[0x7686a0,0xa06c56,0x6d8460,0xa89468,0x7c6a84,0xa29e96];for(let i=0;i<48;i++){let u=a+.3+(b-a-.6)*((i%8+.5+.5*(hash(i,a)-.5))/8),v=h+1.68+1.6*((Math.floor(i/8)+.5+.4*(hash(a,i)-.5))/6),r=.07+.07*hash(i,i+3);(i%3?rect(R,u-r*1.4,u+r*1.4,v-r*.8,v+r*.8,.131+i*.0003,G[i%G.length],13):R.disc(u,v,r*1.1,G[i%G.length],.131+i*.0003,r*.8))}
   R.box(a,b,h-.5,h+1.5,0,0x2a2d31,{from:-.12,type:13});for(let i=0;i<Math.floor((b-a)/.26);i++){let t=a+.05+i*.26,q=.55+.35*hash(i,a+3);R.box(t,t+.22,h+1.42-q,h+1.42,.3,DRESS[(i*5+round(a))%12],{from:.26})}bar(at3(R.f,R.A(a),-.28,h+1.45),at3(R.f,R.A(b),-.28,h+1.45),.04,0x8d9194);for(let i=0;i<9;i++){let [x,z]=R.f.at(R.A(a+.25+i*(b-a-.5)/8),-.55),k=gnd(x,z)-Y;turned('trim',x,z,[[.15,k],[.17,k+.1],[.12,k+.24],[.02,k+.3]],8,DRESS[(i*7+3)%12])}}
  // grey panels behind a white grille, then bare concrete behind more corrugated iron
  g=low(R,29);R.box(26.2,31.4,g-.6,2.6,0,0x63666c,{from:-.12});for(let t of [28,29.7])rect(R,t,t+.03,g,2.6,.006,0x4a4d52);for(let t=26.4;t<31.3;t+=.16)R.box(t,t+.04,g+.05,g+1.85,.12,0xd6d8d8,{from:.09});for(let y of [.12,1.7])R.box(26.3,31.3,g+y,g+y+.06,.14,0xd6d8d8,{from:.08});R.box(27.6,29.7,g+2.05,g+2.75,.1,0xcfccc4,{from:0,type:13});R.sign('NEW CREATIONS',28.4,g+2.4,1.3,.2,0x35383c,.11);R.shape([[29.2,g+2.05],[29.7,g+2.05],[29.7,g+2.75],[29,g+2.75]],0xb8463c,.105)
  R.box(31.4,l+.02,-3.6,3.73,-.05,PALE,{from:-.61});for(let t=34;t<l;t+=3.35)rect(R,t,t+.03,-3,3.7,-.045,0x83827a);iron(R,31.6,l-.2,2.7,.14)}
 // along Newry Street: fins of pale concrete with boarded windows deep between them, a parapet with upper windows behind it, and iron along the foot
 {let l=N.l;N.box(.1,l,5.6,6.95,0,CREAM,{from:-.35});N.box(.1,l,6.93,7.02,.05,0xa9ab97,{from:-.4});N.box(.1,l,8.5,9.5,0,CREAM,{from:-1.1});N.box(.1,l,9.44,9.52,.05,0xaba595,{from:-1.13});N.box(.1,l,6.9,8.55,-1.05,0xb9b3a4,{from:-1.3});N.box(.1,l,8.88,9.0,-1,0x8d8c86,{from:-3.2})
  for(let i=0;i<110;i++){let t=l*hash(i,81),h=.25+.9*hash(i,83);rect(N,t,min(l,t+.05+.16*hash(i,87)),6.92-h,6.92,.004,i%3?STAIN:0xc4bdad);if(t<l-1.1)rect(N,t+.9,t+.95+.14*hash(i,89),9.44-h*.8,9.44,.004,i%2?STAIN:0xc4bdad)}
  for(let i=0;i<12;i++){let a=5.7+(i-1)*8.17,b=a+8.17,q=max(.12,a),e=min(l,b);if(a>0)N.box(a,a+.32,-4,5.65,0,CREAM,{from:-2.6});if(e-q<2)continue
   // the soffit slopes down to the head of the window
   let S=(t,o,y)=>at3(N.f,N.A(t),o,y);face('trim',[S(q,.3,5.6),S(e,.3,5.6),S(e,2.6,4.15),S(q,2.6,4.15)],[-N.n[0]*1.45,-2.3,-N.n[2]*1.45],0x8a7f68)
   let v=a>0?a+.45:q,w=e-.1;N.box(v,w,-4,4.2,-2.5,0xa9a292,{from:-2.6});N.box(v,w,1.9,4.1,-2.42,0x3a2c20,{from:-2.5,type:13});let k=max(1,round((w-v)/1.3));for(let j=0;j<k;j++){let u=v+(w-v)*j/k;N.box(u+.05,u+(w-v)/k-.05,1.98,3.02,-2.37,hash(i,j)>.8?0x59666c:[0x6a4a33,0x5b3e2b,0x765339][(i+j)%3],{from:-2.42});N.box(u+.05,u+(w-v)/k-.05,3.1,4.04,-2.37,[0x6d4d35,0x5e402c,0x4f3626][(i+j*2)%3],{from:-2.42})}
   if(b-.4<l){N.box(a>0?a:q,a+4.3,6.95,8.5,-.12,CREAM,{from:-1.05});for(let j=0;j<2;j++){let u=a+4.6+j*1.55;N.box(u,u+1.45,7.1,8.42,-.98,0x4a3626,{from:-1.05});N.box(u+.08,u+1.37,7.18,8.34,-.96,0x5c6a70,{from:-1.0,type:13});N.box(u+.68,u+.77,7.18,8.34,-.93,0x4a3626,{from:-1})}}}
  iron(N,.35,l-.2,3,.26)}}}}

// ---------------------------------------------------------------- pieces for the old shops from Ralph Street to Station Road
// a parapet whose top follows the places [s, y], `thick` metres deep, with a darker moulding along the top where `edge` is given
const skyline=(W,p,y0,c,{thick=.3,out=0,edge,high=.09,type=8}={})=>{let P=(s,y,o)=>at3(W.f,W.A(s),-o,y),back=W.n.map(v=>-v)
 p.slice(1).forEach(([u,v],i)=>{let [a,b]=p[i];if(abs(u-a)>.001){let q=[[a,y0],[u,y0],[u,v],[a,b]];face('trim',q.map(([s,y])=>P(s,y,out)),W.n,c,type);face('trim',q.map(([s,y])=>P(s,y,out-thick)),back,c,type);face('trim',[P(a,b,out),P(u,v,out),P(u,v,out-thick),P(a,b,out-thick)],up,edge??c,type)
   if(edge!==undefined){let e=[[a,b-high],[u,v-high],[u,v+.02],[a,b+.02]];face('trim',e.map(([s,y])=>P(s,y,out+.05)),W.n,edge,type);face('trim',[e[3],e[2]].map(([s,y])=>P(s,y,out+.05)).concat([e[2],e[3]].map(([s,y])=>P(s,y,out))),up,edge,type);face('trim',[e[0],e[1]].map(([s,y])=>P(s,y,out+.05)).concat([e[1],e[0]].map(([s,y])=>P(s,y,out))),[0,-1,0],edge,type)}}
  else for(let k of [-1,1])face('trim',[P(a,min(b,v),out),P(a,max(b,v),out),P(a,max(b,v),out-thick),P(a,min(b,v),out-thick)],aside(W.f,k),c,type)})
 for(let [[s,y],k] of [[p[0],-1],[p[p.length-1],1]])for(let j of [-1,1])face('trim',[P(s,y0,out),P(s,y,out),P(s,y,out-thick),P(s,y0,out-thick)],aside(W.f,j),c,type)}
// things to eat on a board: chips, pieces of chicken and leaves on a ground
const snack=(W,a,b,y0,y1,out,ground,{n=1,seed=1,colours=[0xb8763a,0xd9a94e,0xc98a3e,0xa8552e,0x7f9a48,0xe0bd6a]}={})=>{if(ground!==undefined)rect(W,a,b,y0,y1,out,ground,13);let w=b-a,h=y1-y0,m=round(w*h*16*n)+4
 for(let i=0;i<m;i++){let r=h*(.07+.09*hash(i,seed)),u=a+r*1.6+(w-3.2*r)*hash(i*1.3,seed+a),v=y0+r+(h-2*r)*hash(seed+b,i*1.7),c=tone(colours[Math.floor(hash(i,seed+9)*colours.length)]),o=out+.004+i*.0004;if(i%3){W.disc(u,v,r*1.35,c,o,r*.85)}else{let t=hash(i,seed+3)*PI;stroke(W,[[u-r*1.5*cos(t),v-r*.9*sin(t)],[u+r*1.5*cos(t),v+r*.9*sin(t)]],r*.42,c,o)}}}
// the red and yellow of Frydays: a yellow board, a red plate with a white rim that holds the name, and a red strip under it
const frydays=(W,a,b,y0,y1,out,{ground=0xdec75a,on=true,seed=1,strip=true,plate=[.3,.72]}={})=>{let w=b-a,h=y1-y0,Y0=tone(ground),RED=tone(0xb53a3c),PALE=tone(0xf0e9e2);rect(W,a,b,y0,y1,out,Y0,13)
 let p=a+w*plate[0],q=a+w*plate[1],y2=strip?y0+h*.32:y0+h*.2,y3=y1-h*.1,r=h*.09,box=(k,c,o)=>W.shape([[p+r-k,y2-k],[q-r+k,y2-k],[q+k,y2+r-k],[q+k,y3-r+k],[q-r+k,y3+k],[p+r-k,y3+k],[p-k,y3-r+k],[p-k,y2+r-k]],c,o)
 box(h*.03,PALE,out+.006);box(0,RED,out+.009);W.sign('FRYDAYS',(p+q)/2,y3-(y3-y2)*(on?.4:.5),(q-p)*.84,(y3-y2)*(on?.56:.66),PALE,out+.02);if(on)W.sign('ON THE GO',(p+q)/2,y2+(y3-y2)*.13,(q-p)*.4,(y3-y2)*.15,PALE,out+.02)
 if(strip){rect(W,p-w*.01,q+w*.01,y0+h*.07,y0+h*.21,out+.006,RED,13);W.sign('FISH & CHIPS  •  CHICKEN & CHIPS',(p+q)/2,y0+h*.14,(q-p)*.92,h*.085,PALE,out+.02)}
 if(plate[0]>.15)snack(W,a+w*.03,p-w*.03,y0+h*.12,y1-h*.12,out+.004,undefined,{seed,n:.7});if(plate[1]<.86)snack(W,q+w*.03,b-w*.03,y0+h*.12,y1-h*.12,out+.004,undefined,{seed:seed+4,n:.7})}
// a folding board on the pavement, `out` metres in front of the wall
const board=(W,s,out,w,c)=>{let [x,z]=W.f.at(W.A(s),-out),g=gnd(x,z)-W.Y,P=(i,b,y)=>at3(W.f,W.A(s)+i*w/2,-out+b,y);for(let k of [-1,1]){let q=[P(-1,k*.3,g),P(1,k*.3,g),P(1,k*.04,g+1.05),P(-1,k*.04,g+1.05)],n=ahead(W.f,k);face('trim',q,n,c,13);face('trim',q,n.map(v=>-v),c,13);face('trim',[P(-.8,k*.24,g+.28),P(.8,k*.24,g+.28),P(.8,k*.08,g+.92),P(-.8,k*.08,g+.92)].map(v=>[v[0]+n[0]*.02,v[1],v[2]+n[2]*.02]),n,0xd9d4cc,13)}furniture.push([x,z,x,z,.3,false])}
const cola=(W,a,b,y0,y1,out,words='Coca-Cola',c=0xb8393b)=>{rect(W,a,b,y0,y1,out,tone(c),13);W.sign(words,(a+b)/2,y0+(y1-y0)*.55,(b-a)*.78,(y1-y0)*.42,tone(0xf0ebe8),out+.012)}

// ================================================================ Hungry Lion and Three Buildings, s 518 to 544, at the corner of Ralph Street: old shops under one stepped parapet, painted white behind a red canopy that goes
// round the corner, and tan with a rising sun in plaster over boards for fish and chips
{const PLAN=[[518,-10.9],[519.6,-9.3],[544.28,-9.3],[544.4,-27.1],[518,-29]],IN=[530,-20]
// the head of a lion with a crown, in a ring
const lion=(W,s,y,r,out)=>{let GOLD=tone(0xe0a83a),DARK=0x5a1f1c,CREAM=tone(0xf0e6d0),d=(u,v,q,c,k,h=q)=>W.disc(s+u*r,y+v*r,q*r,c,out+k,h*r);d(0,0,1,GOLD,0);d(0,0,.86,DARK,.008);for(let i=0;i<12;i++){let t=i*PI/6;d(.5*cos(t),.02+.5*sin(t),.2,GOLD,.012+i*.0004)}d(0,0,.5,GOLD,.02);d(0,-.05,.4,tone(0xf0c86a),.024);for(let k of [-1,1]){d(k*.19,.1,.07,DARK,.03);d(k*.17,.24,.12,DARK,.028,.03)}d(0,-.1,.11,DARK,.03,.07);d(0,-.28,.17,DARK,.03,.05)
 W.shape([[-.42,.98],[-.52,1.4],[-.24,1.22],[0,1.5],[.24,1.22],[.52,1.4],[.42,.98]].map(([u,v])=>[s+u*r,y+v*r]),CREAM,out+.02)}
blocks.threeBuildings={plan:PLAN,draw(){
 let W=wall(519.6,544.28,-9.3),{f,A,Y}=W,S=side([518,-10.9],[518,-29],IN,Y),D=side([518,-10.9],[519.6,-9.3],IN,Y),RED=tone(0xb8423c),WHITE=tone(0xe9e8e4),TAN=0xdcc9ab,GROOVE=0xb49f7f,LEDGE=0xc9b595,INK=0x1b1c1e,BLACK=0x26272a,GREY=tone(0x9b9d9e),PAPER=tone(0xd6cfae),GOLD=tone(0xe0bb45),PIER=tone(0xcdbb9c)
 shell([[518,-10.9],[519.6,-9.3],[528.13,-9.3],[528.2,-28.3],[518,-29]],-1.5,4.7,WHITE,{top:0x9a9c9b});shell([[528.13,-9.3],[544.28,-9.3],[544.4,-27.1],[528.2,-28.3]],-1.5,4.7,TAN,{top:0x9a9c9b})
 // the parapets
 skyline(W,[[520.7,5.48],[523.4,5.48],[523.4,5.74],[524.3,5.74],[526.4,5.86],[528.13,5.96]],4.6,WHITE)
 let top=[[528.13,6],[529.5,6.1],[530.4,6.2],[530.97,6.24],[530.97,6.46],[532,6.46],[532,6.24],[532.6,6.2],[533.5,6.12],[534.8,5.98],[536.7,5.87],[538.9,5.73],[539.85,5.67],[539.85,5.44],[542.87,5.42]],high=s=>{for(let i=1;i<top.length;i++)if(s<=top[i][0]&&s>=top[i-1][0]&&top[i][0]>top[i-1][0])return top[i-1][1]+(top[i][1]-top[i-1][1])*(s-top[i-1][0])/(top[i][0]-top[i-1][0]);return 5.4}
 skyline(W,top,4.6,TAN,{edge:LEDGE,high:.06});W.box(542.87,544.28,3.6,5.73,.06,TAN,{from:-.3});W.box(542.8,544.3,5.66,5.76,.1,LEDGE,{from:-.33});W.box(539.85,542.87,4.55,4.63,.05,LEDGE)
 // the rising sun: rays cut into the plaster from a half round panel
 {let c=[531.5,4.15],arch=oval(c[0],c[1],1.17,.8,16,0,PI);W.shape(arch,0xe2d1b5,.02);stroke(W,arch,.07,GROOVE,.03);stroke(W,oval(c[0],c[1],1.02,.68,14,0,PI),.03,0xc7b290,.026);W.sign('3',531.5,4.62,.26,.34,0xa8926f,.034);W.sign('BUILDINGS',531.5,4.32,1.45,.18,0xa8926f,.034)
  for(let i=0;i<17;i++){let t=PI*(i+.35)/16.7,u=cos(t),v=sin(t)*.62,l=hypot(u,v),x=c[0]+1.22*cos(t),y=c[1]+.85*sin(t),a=x,b=y;while(a>528.2&&a<542.7&&b<high(a)-.09){a+=u/l*.05;b+=v/l*.05}if(hypot(a-x,b-y)>.2)stroke(W,[[x,y],[a,b]],.045,GROOVE,.012)}
  W.box(528.13,542.87,4.05,4.13,.05,LEDGE)}
 {let m=(a,y,b,z,w=.05)=>bar(at3(f,A(a),1.2,y),at3(f,A(b),1.2,z),w,0x8f9598);m(530.9,4.6,530.9,9.3,.07);m(530.3,9.1,531.7,9.35,.03);m(530.5,8.7,531.6,8.9,.03);m(530.2,6.9,531.7,6.6,.04);for(let i=0;i<4;i++)m(530.4+i*.38,9.12+i*.066-.12,530.4+i*.38,9.12+i*.066+.14,.02)}
 for(let i=0;i<3;i++)W.box(543.2+i*.28,543.36+i*.28,5.08,5.28,.34,0x3a3b38,{from:.2});W.box(543.1,543.95,5.02,5.08,.38,0x4a4b46,{from:0})
 // Hungry Lion: the red canopy, the tower at the corner, and the name on both streets
 {let edge=[[528.5,-7.75],[518.8,-7.75],[517.9,-7.98],[517.2,-8.55],[516.85,-9.3],[516.75,-10.2],[516.75,-15.1]],P=[...edge,[518.05,-15.1],[518.05,-10.85],[519.65,-9.25],[528.5,-9.25]];shell(P,2.73,3.75,RED,{top:0xa23330,type:13});soffit(P,2.73,tone(0xd6d4ce))
  let T0=[[517.94,-10.64],[519.51,-9.07],[520.7,-9.07],[520.7,-11.8],[518.9,-12.6]],G=side(T0[0],T0[1],IN,Y);shell(T0,3.74,5.95,RED,{top:0xa23330,type:13});lion(G,G.l/2,4.72,.8,.06)
  W.sign('HUNGRY',522.96,3.24,3.2,.62,0x5e1512,1.565);W.sign('HUNGRY',522.92,3.28,3.2,.62,tone(0xf2efec),1.61);W.sign('LION',525.56,3.24,1.8,.62,0x5e1512,1.565);W.sign('LION',525.52,3.28,1.8,.62,tone(0xe8c348),1.61)
  let Q=side([516.75,-10.2],[516.75,-15.1],IN,Y);Q.sign('LION',1.15,3.26,1.65,.58,tone(0xe8c348),.06);Q.sign('HUNGRY',3.42,3.26,2.7,.58,tone(0xf2efec),.06)}
 W.box(519.6,528.5,2.42,2.73,.02,WHITE);W.box(519.7,528.4,2.1,2.42,.16,RED,{type:13});W.box(528.08,528.42,-1,2.42,.16,RED,{type:13});W.box(519.6,528.1,-1,2.1,.01,INK,{type:13})
 W.shop(520.25,522.75,.12,2.08,INK,{bay:1.25,out:.03});W.shop(523.75,525.3,.02,2.08,INK,{bay:1.55,door:0,out:.03});W.shop(525.42,527.95,.12,2.08,INK,{bay:1.27,out:.03});W.box(522.75,523.7,-1,2.1,.05,INK,{type:13});for(let a of [523.62,525.34])W.box(a,a+.08,0,2.08,.95,GREY,{from:.05});for(let [a,c] of [[523.66,0xc9463c],[525.38,0xb8bcbd]])W.box(a,a+.03,.3,1.9,.88,tone(c),{from:.12,type:13})
 W.box(520.32,520.95,.95,1.75,.05,tone(0xd9692f),{from:.03,type:13});W.sign('FREE WIFI',520.63,1.5,.5,.11,0xf6ece0,.06);for(let i=0;i<3;i++)stroke(W,oval(520.63,1.08,.09+i*.08,.07+i*.07,8,.6,PI-.6),.03,0xf6ece0,.056)
 D.box(0,D.l,2.1,2.42,.16,RED,{type:13});D.box(0,D.l,2.42,2.75,.02,WHITE);D.box(0,D.l,-1,2.1,.01,INK,{type:13});D.shop(.35,D.l-.35,.02,2.06,INK,{bay:D.l-.7,door:0,out:.03})
 // Hungry Lion along Ralph Street: windows, a red panel with the lion, and a grey wall whose top goes up in steps
 S.box(0,12.3,2.1,2.42,.16,RED,{type:13});S.box(0,12.3,2.42,2.75,.02,WHITE);S.box(0,12.3,-1.5,2.1,.01,BLACK,{type:13});S.box(12,12.35,-1.5,2.42,.16,RED,{type:13});S.box(6.95,7.25,-1.5,2.1,.16,RED,{type:13});for(let [a,b] of [[.3,3.6],[4.1,7]])S.shop(a,b,.25,2.06,INK,{bay:(b-a)/2,out:.03});S.box(7.35,10.9,.42,2.02,.05,RED,{type:13});lion(S,9.1,1.16,.56,.055)
 skyline(S,[[1.6,5.45],[4.8,5.45],[4.8,5.2],[8.4,5.2],[8.4,5],[12.35,5]],4.6,WHITE);S.box(12.35,S.l,-1.5,4.7,.01,GREY);skyline(S,[[12.35,5.3],[14.6,5.3],[14.6,5.52],[S.l,5.52]],4.6,GREY);S.box(14.4,14.75,-1.5,5.95,.14,GREY,{from:-.3});S.box(15.6,16.2,1.1,1.75,.03,tone(0xcfcfca),{type:13})
 // the fish and chip shops: a row of boards along the edge of the canopy
 W.box(528.5,544.28,2.66,2.82,1.52,tone(0xb3ab9a));W.box(528.5,544.28,3.55,3.62,1.5,tone(0x8d8a80));let F=1.58;W.box(528.55,544.02,2.7,3.62,F-.004,tone(0x8f2b28),{from:1.5,type:13})
 rect(W,528.55,533.6,2.7,3.62,F,tone(0xcfd2cc),13);for(let i=0;i<7;i++)rect(W,528.55,533.6,2.8+i*.12,2.835+i*.12,F+.003,tone(0x8f9893),13);for(let i=0;i<11;i++){let s=528.95+i*.42;if(i%4<3)rect(W,s,s+.22,2.98,3.38,F+.005,tone(0x8fb498),13)}
 cola(W,533.6,534.95,2.72,3.6,F);W.sign('Real Magic',534.27,2.88,.6,.08,0xf0e4e0,F+.012);snack(W,534.95,536.22,2.72,3.6,F,tone(0x8a4a33),{seed:3});rect(W,536.22,539.1,2.72,3.6,F,tone(0xb8403e),13);W.sign('FISH & CHIPS',537.45,3.38,2.2,.25,0xf4efea,F+.012);W.sign('BASKET',537,3.1,1.35,.25,0xf4efea,F+.012);snack(W,537.9,539,2.76,3.18,F+.003,undefined,{seed:5});cola(W,539.1,541.15,2.72,3.6,F);W.sign('Real Magic',540.12,2.86,.85,.1,0xf0e4e0,F+.012)
 rect(W,541.15,544.02,2.72,3.6,F,tone(0xb8403e),13);W.sign('HAABAY',542.7,3.4,1.95,.32,0xf4efea,F+.012);W.sign('TRADING',542.65,2.96,2.1,.32,0xf4efea,F+.012)
 // what hangs over the windows, and the windows
 W.box(528.42,544.28,-1,2.68,.015,TAN);for(let [a,b,n] of [[528.7,530.1,1],[531.85,533.4,2]]){rect(W,a,b,2.12,2.68,.06,GOLD,13);W.sign('CHICKEN & CHIPS',(a+b)/2,2.52,(b-a)*.86,.16,0xa8322a,.07);W.sign('FISH & CHIPS',(a+b)/2,2.27,(b-a)*.72,.16,0xa8322a,.07)}snack(W,530.15,531.8,2.12,2.68,.06,GOLD,{seed:7})
 for(let i=0;i<4;i++){let a=528.62+i*1.19,b=a+1.13;W.box(a-.03,b+.03,.08,2.08,.03,tone(0xb39a5c),{type:13});rect(W,a+.06,b-.06,.16,2,.034,PAPER,13);rect(W,a+.06,b-.06,.16,.72,.037,tone(0xb4bb42),13);for(let j=0;j<7;j++)W.disc(a+.2+hash(i,j)*.72,.85+hash(j,i)*1,.07,tone([0x8e8a5a,0xa9a070,0x7c8258][j%3]),.038);if(i===0||i===3){W.box(a+.22,b-.22,.38,.62,.045,tone(0xbe2f31),{type:13});W.sign('FRYDAYS',(a+b)/2,.5,.55,.12,0xf2ebe4,.055)}}
 W.box(533.38,533.8,-1,2.68,.07,PIER);snack(W,533.85,535.1,2.1,2.66,.06,tone(0x9a5a35),{seed:11});snack(W,535.15,537.2,2.1,2.66,.06,tone(0xa9683d),{seed:13});snack(W,537.25,538.45,2.1,2.66,.06,tone(0x9a5a35),{seed:17})
 W.shop(533.85,535.1,.35,2.06,INK,{bay:1.25,out:.03});W.box(533.85,535.1,-1,.35,.04,tone(0x9c9484));W.box(535.12,537.28,-1,2.08,.02,INK,{type:13});W.shop(535.2,537.2,.02,2.06,INK,{bay:2,door:0,out:.03});W.shop(537.3,538.45,.35,2.06,INK,{bay:1.15,out:.03});W.box(537.3,538.45,-1,.35,.04,tone(0x9c9484));rect(W,534,534.75,.9,1.7,.06,tone(0xd9d9d2),13);rect(W,534.08,534.67,1.45,1.62,.063,tone(0xb8403e),13)
 W.box(538.5,539,-1,2.68,.07,PIER);W.box(539,543.88,2.14,2.5,.1,tone(0xb03a3a),{type:13});for(let s of [539.8,541.4,543])W.sign('Coca-Cola',s,2.33,.8,.17,0xf0ebe8,.11)
 W.box(539.05,540.6,-.6,2.12,.05,tone(0xe2dfd9),{type:13});W.sign('AVAILABLE IN STORE',539.82,1.95,1.25,.1,0xb23a34,.06);['COFFEE','PIES','SWEETS','COLD DRINKS'].forEach((v,i)=>{W.sign(v,539.95,1.68-i*.25,.32+v.length*.05,.12,0x2a2a2c,.06);W.disc(539.3,1.68-i*.25,.08,tone([0x6a4630,0xb98545,0xc76a7a,0x9c2f2c][i]),.055)});rect(W,539.05,540.6,.05,.6,.055,tone(0xb03a3a),13);W.sign('Coca-Cola',539.82,.36,1,.2,0xf0ebe8,.066)
 W.shop(540.75,542.15,.02,2.1,INK,{bay:1.4,door:0,out:.05});W.box(542.25,543.85,-.6,2.1,.05,tone(0x4b4f8e),{type:13});W.sign('Cell Fix',543.05,1.6,1.15,.26,0xe4e2f0,.06);rect(W,542.4,543.7,.35,1.2,.055,tone(0x767ab4),13);for(let i=0;i<6;i++)rect(W,542.5+i%3*.42,542.8+i%3*.42,.45+(i>2?.38:0),.72+(i>2?.38:0),.058,tone([0xc9c6da,0x2f3266,0x9b9ec8][i%3]),13);W.box(543.9,544.28,-1,2.68,.07,PIER)}}}

// ================================================================ the butchery and its neighbours, s 544 to 560: an old shop front in grey and blue with a stepped parapet, over a canopy full of boards
{const PLAN=[[544.28,-9.3],[560.4,-9.3],[560.4,-22.9],[545.1,-23.2]],IN=[552,-16]
blocks.butchery={plan:PLAN,draw(){
 let W=wall(544.28,560.4,-9.3),{f,A,Y}=W,WALL=tone(0xa4adb9),MOULD=tone(0x6f7c8f),VENT=tone(0x59616c),CONC=tone(0x8d8b84),INK=0x1b1c1e,RED=tone(0xb52a2a),MEAT=[0xa8433a,0xc26a58,0x8c2f2a,0xd9a48e,0x6d8a48,0x74302a],MID=552.35
 shell(PLAN,-1.5,4.1,WALL,{top:0x94979a});
 let p=[[544.28,5.45],[546.4,5.45],[546.4,5.62],[548.3,5.62],[548.3,5.8],[550.95,5.8],[550.95,5.97],[551.92,5.97],[551.92,6.38],[552.78,6.38],[552.78,5.97],[553.75,5.97],[553.75,5.8],[556.4,5.8],[556.4,5.62],[558.3,5.62],[558.3,5.45],[560.4,5.45]]
 skyline(W,p,4,WALL,{edge:MOULD,high:.1});W.box(544.28,560.4,4.02,4.14,.08,MOULD);W.box(544.28,560.4,4.42,4.48,.04,MOULD);for(let [a,b] of [[544.26,544.72],[559.96,560.42]]){W.box(a,b,4,5.55,.07,MOULD);W.box(a-.04,b+.04,5.5,5.62,.12,tone(0x808c9d),{from:-.3})}
 for(let i=0;i<15;i++){let s=544.95+i*1.05;W.box(s-.02,s+.5,4.58,5.17,.03,MOULD);W.box(s+.03,s+.45,4.63,5.12,.036,VENT)}for(let i=0;i<4;i++)W.box(551.98+i*.2,552.08+i*.2,5.42,6.25,.06,MOULD)
 // a white banner with a black end, and a sign that has turned on its pole
 W.box(549.8,553.92,4.83,5.62,.12,tone(0xe6e5e4),{from:.05,type:13});W.box(553.92,554.65,4.83,5.62,.12,INK,{from:.05,type:13});for(let [a,b,y,c] of [[550,551.2,5.42,0x9a9aa2],[550,550.9,5.28,0xb0b0b6],[551.6,552.6,5.4,0xa5a5ad],[550.05,551.5,5.06,0xc07a7a],[551.8,553.4,5.12,0xa9a9b0],[552.9,553.8,5.42,0xb4b4ba]])rect(W,a,b,y,y+.07,.124,tone(c),13)
 {let [x,z]=f.at(A(548),-.75),c=.78,g=grid(x,z,f.ux*c-f.uz*.62,f.uz*c+f.ux*.62);box_('trim',g,0,0,5.02,1.2,.82,.16,INK,13);for(let k of [-1,1])box_('trim',g,0,k*.085,5.09,1.06,.68,.012,tone(0x7a2a26),13);box_('trim',g,.15,-.095,5.2,.5,.3,.01,tone(0xd0a08a),13);box_('trim',g,-.3,-.095,5.35,.35,.25,.01,tone(0xb8503f),13);bar(at3(f,A(548),-.75,5.05),at3(f,A(548),0,4.55),.07,INK);bar(at3(f,A(548),-.75,5.8),at3(f,A(548),0,5.7),.05,INK)}
 // the canopy and the two long boards on its edge
 W.box(544.28,560.42,3.77,3.96,1.6,CONC);W.box(544.28,560.42,3.72,3.77,1.55,tone(0xa5a299));W.box(544.28,560.4,2,3.76,.02,tone(0x4b4d50))
 W.box(544.54,549.7,2.79,3.9,1.7,INK,{from:1.62,type:13});rect(W,544.6,549.64,2.85,3.84,1.704,tone(0x4a2320),13);snack(W,544.65,546.5,2.88,3.81,1.707,undefined,{seed:21,n:1.6,colours:MEAT});snack(W,548.05,549.6,2.88,3.81,1.707,undefined,{seed:23,n:1.6,colours:MEAT});for(let i=0;i<5;i++)rect(W,548.2+i*.28,548.32+i*.28,2.95,3.75,1.73,tone(i%2?0x7f8f48:0xb14a3c),13);W.disc(545.15,3.5,.27,tone(0xd9c99a),1.73);W.disc(545.15,3.5,.21,INK,1.734)
 W.shape([[546.35,2.98],[548.15,2.98],[548.35,3.34],[548.15,3.7],[546.35,3.7],[546.15,3.34]],0x232426,1.74);stroke(W,[[546.4,3.03],[548.1,3.03],[548.28,3.34],[548.1,3.65],[546.4,3.65],[546.22,3.34],[546.4,3.03]],.03,tone(0xa9a9a4),1.745);W.sign('BISMILLAH',547.25,3.5,1,.14,0xe4e2dc,1.75);W.sign('BUTCHERY',547.25,3.2,1.6,.26,0xe4e2dc,1.75)
 W.box(554.89,560.04,2.65,3.78,1.7,tone(0xd9d9d0),{from:1.62,type:13});rect(W,554.93,560,2.69,3.74,1.704,tone(0xe0d25a),13);rect(W,554.93,560,2.69,3.0,1.707,tone(0x59b4b4),13);rect(W,556.2,558.6,3.05,3.55,1.707,tone(0xeee6b4),13);W.sign('OLOLUFO',557.35,3.52,2,.22,0x3a9a94,1.72);W.sign('FISH & CHIPS',557.9,2.9,2.9,.3,0x2a3350,1.73);snack(W,554.98,556.3,2.72,3.72,1.71,undefined,{seed:31,n:1.3,colours:[0xd98a3a,0xe0a850,0xc26a30,0xe8d8b0,0x8fae5a]});snack(W,558.5,559.95,3,3.72,1.71,undefined,{seed:33,n:1.3,colours:[0xd9a03a,0xe6bf60,0xc26a30,0xf0e6c8,0x7fa04a]})
 // four boards for things to drink
 for(let [i,w,c,l] of [[0,'Coca-Cola',0xb8393b,0xf0ebe8],[1,'Sprite',0x3f9a48,0xf2f4e8],[2,'FANTA',0x2f63b8,0xf0a63a],[3,'Sparletta',0x2f7ec4,0xf0ece4]]){let a=549.95+i*1.14;W.box(a,a+1.1,2.2,3.35,.1,tone(c),{type:13});W.sign(w,a+.55,2.95,.92,w==='Sparletta'?.24:.32,tone(l),.115);snack(W,a+.08,a+1.02,2.24,2.62,.104,undefined,{seed:41+i,n:.6,colours:[0xe0a23a,0xf0e8d0,c,0x7fb04a]})}
 // the shops
 W.box(544.28,560.4,-1,2.05,.015,INK,{type:13});W.box(544.3,544.75,-1,3.7,.08,tone(0x6b7078));W.shop(544.8,546.4,.25,2.75,INK,{bay:1.6,out:.04});W.shop(546.45,547.7,.02,2.4,INK,{bay:1.25,door:0,out:.04});W.shop(547.75,549.4,.25,1.9,INK,{bay:1.65,out:.04});W.box(544.75,549.4,-1,.25,.06,tone(0xb0aba2));snack(W,545,546.3,.45,1.25,.06,tone(0x3a2422),{seed:51,colours:MEAT});snack(W,547.9,549.3,.4,1.25,.06,tone(0x3a2422),{seed:53,colours:MEAT})
 W.box(547.75,549.4,1.9,2.8,.06,RED,{type:13});W.sign('BISMILLAH',548.58,2.55,1.35,.24,0xf0e8e4,.07);W.sign('BUTCHERY',548.58,2.2,1.35,.24,0xf0e8e4,.07);W.box(549.42,549.95,-1,3.7,.1,tone(0x5d6067));rect(W,549.5,549.88,.35,1.15,.105,tone(0xd9b83a),13);for(let i=0;i<4;i++)rect(W,549.54,549.84,.5+i*.14,.55+i*.14,.108,0x3a3426,13)
 W.box(549.98,551,.05,2.15,.1,tone(0xa8282a),{type:13});lines(W,550,550.98,.08,2.12,.104,tone(0x6d1a1c),.1,.3);W.sign('Coca-Cola',550.49,.8,.7,.24,0xe9dcd8,.11);W.shop(551.05,553.3,.02,2.15,INK,{bay:2.25,door:0,out:.04});W.box(553.4,554.6,-1,2.15,.07,tone(0xdcdbd8),{type:13});W.sign('SA CELL FIX',554,1.98,.95,.17,0x2f4a94,.08);for(let i=0;i<9;i++)rect(W,553.5+i%3*.36,553.78+i%3*.36,.3+Math.floor(i/3)*.48,.66+Math.floor(i/3)*.48,.075,tone([0x4a64a8,0x9aa6c4,0x35394a,0xc0685a][i%4]),13)
 W.box(554.62,555.05,-1,3.7,.1,tone(0x5d6067));snack(W,555.05,559.95,2.1,2.7,.07,tone(0xa9a077),{seed:61,n:.8});W.shop(555.08,556.45,.3,2.08,INK,{bay:1.37,out:.04});W.shop(556.6,558.65,.02,2.08,INK,{bay:2.05,door:0,out:.04});W.shop(558.75,559.95,.3,2.08,INK,{bay:1.2,out:.04});for(let [a,b] of [[555.05,556.5],[558.7,559.98]])W.box(a,b,-1,.3,.06,tone(0xa9a79f));for(let [s,k] of [[555.75,1],[559.35,2]]){snack(W,s-.5,s+.5,.4,1.25,.055,tone(0xb8c25a),{seed:63+k});W.disc(s,1.6,.24,tone(0x4a9a9a),.055)}
 W.box(559.97,560.4,-1,3.7,.1,tone(0x5d5f62));for(let y=.1;y<3.6;y+=.3)rect(W,559.97,560.4,y,y+.015,.104,0x3f4144)
 // a steel gate shuts the way through to the yard behind
 {let G=side([560.42,-9.45],[563.6,-9.45],[562,-20],Y),g=gnd(...G.f.at(0,-.3))-Y,STEEL=0x3a3d40;for(let t=.06;t<G.l;t+=.13)G.box(t-.012,t+.012,g+.06,g+2.05,.02,STEEL,{from:-.01});for(let y of [.12,1.05,1.98])G.box(0,G.l,g+y,g+y+.05,.03,STEEL,{from:-.02});for(let t of [.03,1.6,G.l-.03])G.box(t-.03,t+.03,g-.2,g+2.12,.04,STEEL,{from:-.03});let [x,z]=C.spot(560.42,-9.45),[u,v]=C.spot(563.6,-9.45);furniture.push([x,z,u,v,.08,false])}}}}

// ================================================================ Frydays, s 563 to 576, at the corner of Station Road: a low shop under a parapet of dark ribbed metal, with yellow and red boards round the corner
{const PLAN=[[563.6,-8.7],[574.1,-8.7],[575.8,-10.4],[576.1,-41],[563.8,-41]],IN=[570,-25]
blocks.frydays={plan:PLAN,draw(){
 let W=wall(563.6,574.1,-8.7),{f,A,Y}=W,N=side([563.6,-8.7],[563.8,-41],IN,Y),D=side([574.1,-8.7],[575.8,-10.4],IN,Y),S=side([575.8,-10.4],[576.1,-41],IN,Y),METAL=0x3d4547,GROOVE=0x262b2d,YEL=tone(0xd9ba4e),RED=tone(0xac3a3a),INK=0x1b1c1e,WALL=tone(0xc9c5bc),CONC=tone(0x9a968d),low=(Q,t)=>gnd(...Q.f.at(Q.A(t),-.7))-Y
 shell(PLAN,-2.5,5.2,WALL,{top:0x808587});for(let Q of [W,N,D,S]){let a=Q===W?563.6:0,b=Q===W?574.1:Q.l;Q.box(a,b,3,5.7,.05,METAL,{from:-.25});lines(Q,a,b,3.02,5.62,.054,GROOVE,.3,.22);Q.box(a-.02,b+.02,5.62,5.74,.1,0x596264,{from:-.28})}
 // the canopy and its boards
 let edge=[[563.3,-8.7],[564.38,-5.95],[573.63,-5.95],[576.43,-8.95],[576.43,-10.6]];{let P=[...edge,[575.8,-10.4],[574.1,-8.7]];shell(P,2.86,4.18,tone(0x8f8a7c),{top:0x6f7476,type:13});soffit(P,2.86,tone(0xb9b3a4))}
 let L=side(edge[0],edge[1],IN,Y),M=side(edge[1],edge[2],IN,Y),R=side(edge[2],edge[3],IN,Y);snack(L,.02,.82,2.9,4.15,.02,tone(0x9a8d80),{seed:71,n:.9,colours:[0x6a4a3a,0xc4a088,0x8a5a4a,0xe0d4c8,0x4a4650]});frydays(L,.82,L.l,2.9,4.15,.02,{ground:0xe9dfdc,on:true,seed:3,plate:[.17,.9]})
 cola(M,0,2.4,2.9,4.15,.02);M.shape([[0,2.98],[.7,3.2],[1.5,3.08],[2.4,3.35],[2.4,3.22],[1.5,2.98],[.7,3.08],[0,2.9]],tone(0xf0ebe8),.03);frydays(M,2.4,M.l,2.9,4.15,.02,{seed:7});frydays(R,0,3.05,2.9,4.15,.02,{seed:11,plate:[.28,.94]});snack(R,3.05,R.l,2.9,4.15,.02,tone(0xb0a59c),{seed:73,n:.9,colours:[0x6a4a3a,0xc4a088,0x8a5a4a,0xe0d4c8,0x4a4650]})
 // the upright board at the other end
 {let y0=3.05,y1=6.1;N.box(.05,1.75,y0,y1,.32,INK,{from:.16,type:13});rect(N,.1,1.7,y0+.05,y1-.05,.325,YEL,13);frydays(N,.12,1.68,4.75,6.03,.328,{seed:13,plate:[.08,.92]});snack(N,.25,1.55,4.12,4.72,.33,undefined,{seed:15});cola(N,.12,1.68,3.1,4.08,.33)}
 // under it: yellow pillars on red feet, windows behind grilles
 W.box(563.6,574.1,2.35,3,.02,tone(0x4a4a48));W.box(563.6,574.1,-1,2.35,.015,INK,{type:13});let pillar=(Q,a,b)=>{Q.box(a,b,-1.5,2.9,.16,YEL,{type:13});Q.box(a-.01,b+.01,-1.5,.95,.17,RED,{type:13})};for(let [a,b] of [[563.6,563.95],[565.85,566.25],[569.2,569.6],[572.1,572.65],[573.85,574.12]])pillar(W,a,b);pillar(D,0,.2);pillar(D,D.l-.2,D.l);pillar(S,0,.3)
 W.box(563.6,574.1,-1.5,.42,.06,RED,{type:13});W.shop(564,565.8,.42,2.3,INK,{bay:1.8,out:.04});W.shop(566.3,569.15,.02,2.3,INK,{bay:1.42,door:.2,out:.065});W.shop(569.65,572.05,.42,2.3,INK,{bay:1.2,out:.04});grille(W,566.35,569.1,.05,2.25,.18);grille(W,569.7,572,.45,2.25,.18)
 frydays(W,566.3,568,2.33,2.88,.05,{seed:17,plate:[.5,.95],strip:false,on:false});frydays(W,570.1,572,2.33,2.88,.05,{seed:19,plate:[.25,.95],strip:false,on:false});rect(W,572.7,573.82,.45,2.25,.05,YEL,13);frydays(W,572.72,573.8,1.45,2.25,.055,{seed:23,plate:[.1,.92]});snack(W,572.75,573.78,.5,1.42,.055,tone(0x6d5a4c),{seed:25,colours:[0x8a5a44,0xc9a58c,0xd9d2c8,0x4a3f3c,0xb8874a]})
 D.box(0,D.l,-1.5,.95,.06,RED,{type:13});D.box(.2,D.l-.2,.95,2.9,.03,YEL,{type:13});frydays(D,.25,D.l-.25,2.2,2.85,.05,{seed:27,plate:[.12,.9],strip:false});snack(D,.25,D.l-.25,.98,2.15,.05,tone(0xc9a03a),{seed:29,colours:[0xb8763a,0x8a5a44,0xe0bd6a,0xc9a58c,0x4a6a3a]})
 // along Station Road: World Cellular under its board, then small shops with grilles in a pale wall
 {let l=S.l,BOARD=tone(0xdcb93a),shopAt=(a,b,y0,y1,grid)=>{let g=low(S,(a+b)/2);S.box(a-.06,b+.06,g+y0-.06,g+y1+.06,.03,tone(0xa9a69c));S.shop(a,b,g+y0,g+y1,INK,{bay:max(1,(b-a)/2),out:.05});if(grid)grille(S,a,b,g+y0,g+y1,.14)},doorAt=(a,b,c)=>{let g=low(S,(a+b)/2);S.box(a-.08,b+.08,g-.3,g+2.2,.05,tone(0x8d8a82));S.box(a,b,g-.1,g+2.1,.07,c,{type:13})}
  S.box(.35,5.6,2.5,4.75,.3,INK,{from:.05,type:13});rect(S,.4,5.55,3.95,4.7,.305,BOARD,13);S.sign('WORLD CELLULAR',3,4.36,4.6,.42,0xb8322c,.32);S.sign('PHONES • REPAIRS • ACCESSORIES',3,4.06,4,.12,0x3a3426,.32);for(let i=0;i<5;i++)for(let j=0;j<2;j++){let a=.45+i*1.03,y=2.56+j*.7;rect(S,a,a+.97,y,y+.62,.305,tone(0x5d6064),13);snack(S,a+.04,a+.93,y+.03,y+.59,.308,undefined,{seed:81+i*2+j,n:1.4,colours:[0xc9c6c0,0x35383f,0x8a4a40,0x6f86a4,0xb8a06a,0x4a4d52]})}
  shopAt(.5,2.1,.5,2.3);shopAt(2.25,3.4,.05,2.3);shopAt(3.6,5.4,.5,2.3);let g=low(S,7.5);shopAt(6.4,9.2,.75,2.3,1);S.box(6.9,8.3,g+1.3,g+2.15,.2,tone(0xe0c04a),{from:.16,type:13});S.disc(7.15,g+1.72,.2,RED,.21);S.sign('FASTER',7.8,g+1.95,.8,.15,0xb8322c,.215);S.sign('MONEY',7.8,g+1.72,.75,.15,0xb8322c,.215);S.sign('LOANS',7.8,g+1.49,.7,.15,0xb8322c,.215)
  doorAt(9.7,10.7,0x2b2d2f);shopAt(11,12.4,.05,2.2,1);g=low(S,14);S.box(13,15.1,g+1.95,g+3.1,.1,tone(0xe2ddd6),{type:13});S.sign('Dose',14.1,g+2.85,.7,.2,0x6a5a52,.11);snack(S,13.05,13.9,g+2,g+2.75,.104,undefined,{seed:91,colours:[0x3a2a24,0x8a5a44,0xc9a58c]});doorAt(13.2,14.05,tone(0x5a3f33));doorAt(14.2,15,0x2b2d2f);S.box(15.6,17,g+.4,g+1.8,.08,tone(0xe0d9d4),{type:13});snack(S,15.7,16.9,g+.5,g+1.6,.084,undefined,{seed:93,colours:[0xb87a84,0x5a4038,0xc9a58c]})
  shopAt(17.8,20,.9,2.3,1);doorAt(20.6,21.5,tone(0x6d7478));for(let t of [22.6,24.2])shopAt(t,t+1.2,1.5,2.4);shopAt(26.3,27.8,.05,2.2,1);doorAt(28.2,29.1,tone(0x5a3a2e));for(let i=0;i<24;i++){let t=l*hash(i,95),h=.3+.6*hash(i,97),g=low(S,t);if(t>6)rect(S,t,t+.3+.8*hash(i,99),g+.02,g+h,.012,i%2?tone(0xb3aea2):tone(0xa9a498))}}}}}

// ================================================================ Bradlows, on Ralph Street opposite the Werdmuller Centre: low dark shop windows full of furniture under a deep pale canopy
{const PLAN=[[529,-69],[528.9,-65.3],[521.4,-65.6],[520.5,-38.2],[518.8,-38.2],[518.7,-31.9],[531.7,-31.5],[532.2,-48.6],[544.4,-48.2],[544.9,-68.5]],IN=[526,-45]
blocks.bradlows={plan:PLAN,draw(){
 let Q=side([520.5,-38.2],[521.4,-65.6],IN,wall(518.7,531.7,-31.7).Y),{Y,l}=Q,R=side([518.8,-38.2],[518.7,-31.9],IN,Y),PALE=tone(0xc9c2b4),INK=tone(0x1d211f),RED=tone(0xb5372c),TOP=4.6
 shell(PLAN,-2.5,TOP,PALE,{top:0x8f8c86});band([[521.4,-65.6],[520.5,-38.2]],IN,1.25,3.45,3.8,PALE,{from:-.2,type:8});Q.box(0,l,TOP-.2,TOP+.12,.1,tone(0xd8d2c6));Q.box(0,l,-2.5,3.45,.04,INK,{type:13})
 let n=5,w=l/n;for(let i=0;i<n;i++){let a=i*w;Q.box(a-.12,a+.12,-2.5,3.45,.12,tone(0x2f3533),{type:13});rect(Q,a+.25,a+w-.25,.35,2.7,.06,0x5b5a52,13);Q.box(a+.2,a+w-.2,.28,.4,.12,INK);for(let k=1;k<3;k++)Q.box(a+k*w/3-.03,a+k*w/3+.03,.35,2.7,.11,INK)
  // sofas, tables and lamps in the window
  let c=[0x8a5a3c,0x5f6f78,0xa08a64,0x6d4a44,0x4f6058][i];rect(Q,a+.6,a+2.4,.45,1,.066,tone(c),13);rect(Q,a+.6,a+2.4,1,1.4,.066,tone(c,1.15),13);rect(Q,a+2.9,a+3.8,.95,1.03,.066,tone(0xa9835a),13);for(let e of [2.95,3.7])rect(Q,a+e,a+e+.06,.45,.95,.066,tone(0xa9835a),13);Q.disc(a+3.35,1.55,.22,tone(0xeedfb4),.068)}
 let name=(s,y,h,o)=>{Q.sign('Bradlows',s-.1,y,h*4.2,h,0xe9eae8,o);Q.box(s+h*2.35,s+h*3.05,y-h*.36,y+h*.36,o,RED,{type:13})};name(w*1.5,3.07,.46,.09);name(w*3.6,3.07,.46,.09)
 for(let s of [w*2+.3]){Q.box(s-.05,s+.05,2.35,2.95,1.95,INK,{from:.35});for(let o of [.6,1.1])Q.box(s-.02,s+.02,2.9,3.5,o+.02,INK,{from:o});for(let e of [-1,1]){let p=at3(Q.f,Q.A(s+e*.05),-.35,0),q=at3(Q.f,Q.A(s+e*.05),-1.95,0),m=at3(Q.f,Q.A(s-e),-1.1,0),V=between([p[0],p[2]],[q[0],q[2]],[m[0],m[2]],Y);V.sign('Bradlows',.8,2.65,1.35,.32,0xe9eae8,.01)}}
 R.box(0,R.l,-2.5,.5,.03,tone(0x8e887c));R.box(R.l-1.6,R.l-.5,-2.5,2.3,.05,tone(0x77736a),{type:21})}}}

// ================================================================ the shops at the south corner of Station Road, s 587 to 604: two storeys with a cut corner, painted over the whole front in greys with a mountain, an aeroplane and the name of the
// city, over a white canopy
{const PLAN=[[587,-16.6],[590.3,-12.5],[602.75,-12.5],[603.4,-38.3],[587.9,-38.3]],IN=[596,-25]
blocks.capeTown={plan:PLAN,draw(){
 let W=wall(590.3,602.75,-12.5),{f,A,Y}=W,K=side([587,-16.6],[590.3,-12.5],IN,Y),S=side([587,-16.6],[587.9,-38.3],IN,Y),TOP=9.3,SKY=0xb9bfc4,PALE=0xd3d7da,HILL=0x8d959c,ROCK=0x747c84,NAVY=0x333c50,WHITE=tone(0xe9e9e7),EDGE=0x55585a,GOLD=0xb99a5a,INK=0x1b1c1e,RED=tone(0xc0302f),low=(Q,t)=>gnd(...Q.f.at(Q.A(t),-.7))-Y,l=K.l
 shell(PLAN,-2,TOP,WHITE,{top:0x8f9394});W.box(590.3,602.75,3.4,TOP,.02,SKY);K.box(0,l,3.4,TOP,.02,SKY);for(let [Q,a,b] of [[W,590.25,602.8],[K,-.05,l+.05],[S,-.05,S.l]])Q.box(a,b,TOP-.02,TOP+.22,.14,EDGE,{from:-.2})
 // the painting: a flat mountain on the corner, the nose of an aeroplane on the front, and wheels
 let cut=p=>p.map(([s,y])=>[s,min(TOP-.05,max(3.42,y))]);K.shape(cut([[.05,6.5],[.9,7],[1.7,7.9],[l,8.15],[l,3.42],[.05,3.42]]),PALE,.03);K.shape(cut([[.05,5.9],[.8,6.2],[1.35,7.1],[2,7.45],[l,7.5],[l,5.2],[.05,4.8]]),HILL,.034);K.shape(cut([[1.4,6.9],[2,7.3],[l,7.35],[l,6.7],[2.6,6.3],[1.9,6.5]]),ROCK,.038);W.shape([[590.3,7.5],[592,7.45],[592.6,6.9],[593.1,6],[590.3,5.6]],HILL,.03);for(let i=0;i<6;i++)K.shape(cut([[1.5+i*.6,7.2],[1.62+i*.6,7.25],[1.85+i*.6,5.7],[1.65+i*.6,5.6]]),0x646c74,.041);W.shape([[590.3,5.6],[593.2,6],[594,3.42],[590.3,3.42]],0x9aa1a7,.031);K.shape([[.05,3.42],[l,3.42],[l,5.2],[.05,4.9]],0x9aa1a7,.036)
 W.shape(oval(593.9,5.95,2.05,2.9,22),0xdfe2e4,.036);W.shape(oval(593.9,5.75,1.75,2.55,22),0xcdd2d5,.039);W.shape([[592.9,7.9],[594.9,7.9],[594.6,8.35],[593.2,8.35]],0x4f5860,.044);W.box(593.86,593.94,7.9,8.35,.05,0xcdd2d5);stroke(W,[[592.1,6.4],[593,6.9],[594.8,6.9],[595.7,6.4]],.06,0x8f979d,.045);W.disc(593.9,4.7,.5,0x8a9299,.045,.4)
 W.shape([[595.7,6.6],[602,7.6],[602,5.4],[595.6,4.6]],0xc3c8cc,.034);W.shape([[595.8,5.6],[602,6.2],[602,5.9],[595.8,5.2]],0xa3aab0,.037);for(let i=0;i<8;i++)W.disc(597+i*.62,6.62+i*.055,.1,0x6f777e,.04,.14);W.shape([[596.4,8.2],[599.5,8.7],[602,8.5],[602,9.2],[596.4,9.2]],0xc9ced2,.032)
 for(let [Q,s,y,r] of [[W,601.2,4.45,.62],[K,1.15,4.25,.7],[K,3.9,4.1,.55]]){Q.disc(s,y,r,0x4b5259,.045);Q.disc(s,y,r*.74,0xc4c9cc,.049);Q.disc(s,y,r*.2,0x4b5259,.055);for(let i=0;i<6;i++){let t=i*PI/6;stroke(Q,[[s-r*.72*cos(t),y-r*.72*sin(t)],[s+r*.72*cos(t),y+r*.72*sin(t)]],.035,0x6d757c,.052)}}W.shape([[598.4,4.6],[600.8,4.9],[600.7,4.1],[598.5,3.9]],0x7f878e,.042)
 // letters laid on with a broad brush
 {let brush=(Q,p,w=.3,o=.062)=>{stroke(Q,p,w,NAVY,o);for(let [s,y] of p)Q.disc(s,y,w*.5,NAVY,o+.003)}
  brush(K,[[l-.62,7.05],[l-.2,7.2],[l-.02,7.15]]);brush(W,[[590.95,7.15],[590.6,7.3],[590.3,7.18]]);brush(K,[[l-.62,7.05],[l-.85,6.5],[l-.6,6.05],[l-.05,5.95]]);brush(W,[[590.3,5.95],[590.8,6.1]])
  brush(W,[[591.1,5.8],[591.45,6.6],[591.75,7.3],[591.95,6.5],[592.1,5.75]]);brush(W,[[591.35,6.35],[592,6.45]],.22);brush(W,[[592.5,5.6],[592.55,6.5],[592.6,7.25],[593.05,7.2],[593.2,6.85],[592.95,6.5],[592.6,6.45]]);brush(W,[[594.35,7.3],[593.6,7.25],[593.55,6.55],[593.55,5.95],[594.3,5.85]]);brush(W,[[593.6,6.6],[594.15,6.65]],.24)
  brush(W,[[595,7.05],[595.7,7.12],[596.5,7.15]]);brush(W,[[595.75,7.1],[595.7,6.4],[595.6,5.75]]);brush(W,[[597.05,6.9],[596.7,6.7],[596.65,6.2],[597,5.85],[597.45,6],[597.55,6.5],[597.35,6.85],[597.05,6.9]],.27);brush(W,[[597.9,6.95],[598.05,5.9],[598.4,6.6],[598.7,5.9],[598.9,6.9]],.27);brush(W,[[599.3,5.85],[599.35,6.85],[600,5.9],[600.15,7.4],[600.35,9.05]],.28)}
 W.sign('#LHCITYSTORIES',600.6,6.4,3.2,.32,0xe9e7dc,.075);W.sign('Lufthansa',600.75,4.95,2.3,.42,GOLD,.075);W.disc(599.15,4.95,.27,GOLD,.07);W.disc(599.15,4.95,.21,SKY,.075);stroke(W,[[599,4.85],[599.17,5.03],[599.3,5.05]],.05,GOLD,.08);K.sign('STORIES',2.3,5.5,1.2,.3,GOLD,.06)
 for(let s of [592.4,594.27,596.13,597.98,599.83]){W.box(s-.8,s+.8,5.16,5.96,.06,0x8e959a);W.pane(s,5.24,1.45,.64,{nx:3,out:.06,frame:INK});W.box(s-.86,s+.86,5.08,5.16,.14,0xaab0b3)}W.box(602,602.8,-1,TOP,.05,WHITE)
 // the canopy goes round the corner, with three boards on its edge
 {let edge=[[586.35,-38],[585.6,-15.6],[589.6,-10.55],[602.75,-10.55]],P=[...edge,[602.75,-12.5],[590.3,-12.5],[587,-16.6],[587.9,-38]];shell(P,2.15,3.45,WHITE,{top:0xa9adad});soffit(P,2.15,tone(0xd2d1cc))}
 {let o=2.0,b=(a,e,c)=>W.box(a,e,2.2,3.42,o,tone(c),{from:1.96,type:13});b(591.43,595.2,0xb03a3a);cola(W,591.45,592.25,2.25,3.38,o+.004);W.sign('BRISTE',593.75,3.08,2.35,.44,0xf0e9e4,o+.015);W.sign('STORES',593.75,2.52,2.35,.44,0xf0e9e4,o+.015);b(595.22,598.8,0xd9762c);rect(W,595.3,598.72,2.95,3.38,o+.005,0x2a2426,13);W.sign('JEDDAH GADGET',597,3.16,3.1,.3,0xf0e6d4,o+.015);for(let i=0;i<9;i++)rect(W,595.4+i*.37,595.67+i*.37,2.32,2.82,o+.006,tone([0x3a3d44,0xc9c4bc,0x8a4a3a,0xe0b85a][i%4]),13);b(598.82,602.72,0xb8464c);rect(W,598.9,602.65,2.22,2.62,o+.005,tone(0xe08a90),13);W.sign('LENDING LOANS',600.9,3.08,3.3,.42,0xf4ece8,o+.015);W.sign('GET CASH TODAY',600.9,2.42,2.4,.2,0xf4ece8,o+.015);W.box(602.74,602.8,2.2,3.42,o,tone(0x23493c),{type:13})}
 // the shops on the front
 W.box(590.3,602,-1,2.2,.02,INK,{type:13});for(let s of [590.4,594.4,598.3,601.8])W.box(s-.18,s+.18,-1,2.2,.1,WHITE);for(let [a,b,d] of [[590.65,592.3,0],[592.4,594.1,1],[594.7,596.3,1],[596.4,598,0],[598.6,600.6,0]])W.shop(a,b,d?.02:.35,2.1,INK,{bay:b-a,door:d?0:99,out:.04});W.box(600.75,601.65,-.5,2.1,.35,tone(0x2f7a58),{type:13});rect(W,600.85,601.55,1.05,1.65,.355,0x20262b,13);W.sign('ATM',601.2,1.85,.55,.2,0xf0f2ee,.365)
 board(W,596.4,2.6,.8,tone(0xb23a34))
 // the pharmacy on the corner and along Station Road, behind white grilles
 {let PINK=tone(0xc23a5c),BLUE=tone(0x3a78c0),cross=(Q,t,y,r)=>{rect(Q,t-r,t+r,y-r*.32,y+r*.32,.07,BLUE,13);rect(Q,t-r*.32,t+r*.32,y-r,y+r,.072,BLUE,13)}
  K.box(0,l,-1.5,2.16,.03,WHITE);K.shop(1.9,3.5,.02,2.05,INK,{bay:1.6,door:0,out:.05});rect(K,.15,1.75,.35,2.05,.05,tone(0xe6e4e2),13);rect(K,.15,1.75,1.55,2.05,.054,PINK,13);cross(K,.95,.95,.28);rect(K,3.65,l-.2,.35,2.05,.05,tone(0xe2dcdc),13);rect(K,3.65,l-.2,1.6,2.05,.054,PINK,13);K.sign('PHARMACY',4.35,1.82,1.1,.18,0xf4ecee,.065)
  let g=low(S,3);S.box(0,S.l,-2.5,2.16,.02,WHITE);cross(S,1.3,g+1.15,.3);rect(S,2.4,5,g+1.35,g+2.2,.05,PINK,13);S.sign('Pharmacy Open',3.7,g+1.95,2,.24,0xf4ecee,.06);S.sign('7 DAYS A WEEK',3.7,g+1.6,2.1,.22,0xf4ecee,.06);cross(S,3.7,g+.8,.3);S.sign('CLAREMONT',7.6,g+1.05,4,.45,BLUE,.06);S.sign('PHARMACY',7.6,g+.5,3.4,.4,PINK,.06);S.shape(oval(7,g+1.75,1.1,.27,14),PINK,.05);S.shape(oval(6.3,g+1.75,.5,.27,12),tone(0xe9e6ea),.054)
  for(let [a,b] of [[2.2,5.2],[5.4,10.2],[11,13.6],[15,17.6]]){let q=low(S,(a+b)/2);grille(S,a,b,q+.2,q+2.3,.14)}for(let [a,b] of [[11,13.6],[15,17.6]]){let q=low(S,(a+b)/2);S.box(a,b,q+.2,q+2.3,.03,INK,{type:13})}S.box(18.6,19.6,low(S,19)-.2,low(S,19)+2.1,.04,tone(0x6a7074),{type:13})
  for(let i=0;i<7;i++){S.box(1.55+i*2.9,2.95+i*2.9,5.18,5.98,.05,tone(0xc4c4c0));S.pane(2.25+i*2.9,5.26,1.24,.64,{nx:3,out:.05,frame:INK})}for(let y=3.6;y<TOP;y+=.32)rect(S,.02,S.l,y,y+.02,.006,tone(0xcfcfcb));{let P=(u,v,w)=>at3(S.f,S.A(.9+u),-.55-w,5.95+v),e=Array.from({length:14},(_,i)=>[.42*cos(i*PI/7),.42*sin(i*PI/7)]);for(let i=0;i<14;i++){let [a,b]=e[i],[u,v]=e[(i+1)%14];for(let k of [1,-1])face('trim',[P(a,b,.12-b*.25),P(u,v,.12-v*.25),P(0,0,0)],S.n.map((q,j)=>j===1?.25*k:q*k),tone(0xbfc2c3),13)}bar(P(0,0,0),at3(S.f,S.A(.9),0,5.5),.06,INK);bar(P(0,-.4,.2),P(0,.02,.5),.03,INK)}}}}}

// ================================================================ Mazda and MG with the flats called Seven Miles South above them, s 604 to 646, at the corner of Old Stanhope Road: car showrooms under a black and a red
// board, a parking floor behind dark openings, and five floors of flats round a court, with brown balconies and pale blue boards on the top floor
{const place=([x,z],[u,v])=>{let l=hypot(u-x,v-z),a=(u-x)/l,b=(v-z)/l;return (m,back)=>[x+a*m+b*back,z+b*m-a*back]} // metres along a front from its first corner, and into the building
const P1=[7446.97,7372.97],P2=[7450.75,7405.6],P3=[7454.8,7411.3],P4=[7499.1,7424.2],M=place(P1,P2),R=place(P3,P4),PLAN=[[603.7,-39.1],[603.82,-15.63],[639.78,-14.75],[646.47,-16.79],[672.7,-54.7],[661.9,-63],[657.8,-57.3],[626.6,-69.1],[613.8,-38.9]]
blocks.mazda={plan:PLAN,draw(){
 let {Y}=wall(603.9,639.6,-14.7),IN=M(20,8),W=between(P1,P2,IN,Y),K=between(P2,P3,IN,Y),S=between(P3,P4,R(20,8),Y),U=between(R(0,7.1),R(37.3,7.1),R(20,12),Y),LONG=W.l,low=(Q,t)=>gnd(...Q.f.at(Q.A(t),-.7))-Y
 const BEIGE=0xa09c98,BROWN=0x615c5a,PALE=0xb9b5b0,INK=0x1a1c1f,FRAME=0x23272c,DEEP=0x2a2c2f,BLUE=0xa0acb6,ROOF=0x66757d,EDGE=0x8d959b,RED=tone(0xb03a37),WHITE=tone(0xe6e4e1),SILVER=0xb9bdc1,JOINT=0x8b8783
 const ROWS=[[15.05,17.1],[12.23,14.18],[9.24,11.23],[6.6,8.3]],GLASS=[[14.8,16.55],[11.93,13.65],[9.13,10.88],[6.33,8.03]],big={kind:'shell'},step=(a,b,d,fn)=>{let n=max(1,round((b-a)/d));for(let i=0;i<=n;i++)fn(a+(b-a)*i/n,i)}
 // ---- the parking floor: a wall below, a band above, and between them dark openings with piers and pieces of raised wall
 let all=PLAN.map(q=>C.spot(...q));shell(shrink(all,.5),-2.5,5.2,DEEP,{top:null,metres:true});flat(all,5.3,0x8f918e)
 let deck=(Q,y0,y1,top,piers,raised,end)=>{let l=Q.l;Q.box(0,l,-2.5,y0,0,BEIGE,{from:-.5,...big});Q.box(0,l,y1,top,.05,BEIGE,{from:-.5,...big});for(let [a,b] of piers)Q.box(a,b,y0,y1,-.08,PALE,{from:-.5});for(let [a,b,h] of raised)Q.box(a,b,y0,h,0,BEIGE,{from:-.3})
  step(0,l,1.18,t=>Q.box(max(0,t-.03),min(l,t+.03),y0,y1,-.14,INK,{from:-.2}));lines(Q,0,l,y0,y1,-.17,0x15171a,.16,.22);for(let y=y0+.3;y<y1;y+=.36)rect(Q,0,l,y,y+.025,-.165,0x15171a)}
 deck(W,4,5.62,6,[[0,.35],[3.85,4.18],[9.4,9.8],[16.5,17],[23.75,24.1],[30.55,30.85]],[[6.13,7.7,4.95],[10.9,12.55,4.72],[25.9,27.54,4.67]]);deck(K,4.1,5.2,5.75,[[0,.12],[K.l-.12,K.l]],[[.05,2.03,4.85],[5.54,K.l,4.62]]);deck(S,3.8,4.8,5.45,[[0,.3],[7.28,7.61],[14.8,15.1],[22.08,22.38],[29.03,29.44],[36.3,36.6],[43.5,43.8]],[[3.95,5.47,4.45],[9.07,10.67,4.45],[16.7,18.2,4.4],[23.98,25.46,4.3],[33.07,34.65,4.3],[40.3,41.8,4.3]])
 for(let [i,j] of [[4,5],[5,6],[6,7],[7,8],[8,0],[0,1]]){let Q=between(all[i],all[j],R(18,14),Y);Q.box(0,Q.l,-2.5,5.45,0,BEIGE,{from:-.5,...big})}
 {let Q=between(M(-.95,.15),M(0,.15),IN,Y);Q.box(0,Q.l,-1,4,0,BEIGE,{from:-.25});Q.box(.1,.9,-.6,2.05,.05,0x9ba0a1,{type:13})}
 // ---- the showrooms on Main Road: black for Mazda, red for MG
 W.box(4.7,20.08,2.8,3.98,.14,INK,{type:13});W.box(20.08,LONG+.03,2.8,3.98,.14,RED,{type:13});K.box(.9,6.55,2.79,3.95,.12,RED,{type:13});W.box(0,4.7,3.92,4,.06,PALE)
 {let ring=(Q,s,y,r,o)=>{Q.disc(s,y,r,SILVER,o,r*.86);Q.disc(s,y,r*.84,INK,o+.006,r*.7)};ring(W,6.4,3.42,.52,.15);for(let k of [-1,1]){W.shape([[6.4,3.3],[6.4+k*.12,3.36],[6.4+k*.44,3.6],[6.4+k*.36,3.62],[6.4,3.44]],SILVER,.165)}W.sign('mazda',8.4,3.42,2.5,.46,SILVER,.17);W.sign('Claremont',18.52,3.42,2.75,.42,0xd4d6d8,.17);W.sign('CLAREMONT',30.45,3.12,2.95,.34,0xe9e6e3,.17)
  for(let [Q,s,y,r,o] of [[W,21.35,3.32,.5,.15],[K,3.9,3.38,.42,.13]]){let eight=k=>Array.from({length:8},(_,i)=>[s+r*k*cos((i+.5)*PI/4),y+r*k*sin((i+.5)*PI/4)]);Q.shape(eight(1.02),SILVER,o);Q.shape(eight(.88),0x3a3c40,o+.005);Q.sign('MG',s,y,r*1.15,r*.8,SILVER,o+.02)}}
 {let car=(Q,s,y,w,c)=>{let h=w*.155,at=p=>p.map(([u,v])=>[s+u*w/2,y+v*h]);Q.shape(at([[-1,.55],[-.98,1.35],[-.62,1.65],[-.38,2.55],[.3,2.6],[.62,1.75],[.95,1.45],[1,.6],[.86,.4],[-.86,.4]]),c,.043);Q.shape(at([[-.5,1.7],[-.33,2.35],[-.06,2.42],[-.06,1.7]]),0x15181b,.049);Q.shape(at([[0,1.7],[0,2.42],[.27,2.4],[.48,1.75]]),0x15181b,.049);for(let u of [-.6,.62])Q.disc(s+u*w/2,y+.42*h,h*.48,0x0e1012,.055,h*.48)},show=(Q,a,b,y0)=>{Q.box(a,b,y0,2.78,.03,0x23282d,{type:13});rect(Q,a,b,y0,y0+.35,.032,0x3b3f42,13);for(let s=a+1.9,i=0;s+1.3<b;s+=3.6,i++)car(Q,s,y0+.06,3.3,[0x4b5157,0x3a4046,0x565c61][(i+round(a))%3]);for(let i=0;i<3;i++){let t=a+(b-a)*(.2+.3*i);Q.shape([[t-.5,2.76],[t+.1,2.76],[t-.5,y0+.3],[t-1,y0+.3]].map(([u,v])=>[min(b,max(a,u)),v]),0x30363c,.0346)}},ledge=(Q,a,b,y)=>Q.box(a,b,y-.14,y,.12,PALE)
  for(let [a,b,y0] of [[.63,4.02,.6],[4.32,9.22,.52],[9.62,16.5,.03],[16.87,23.93,.45],[24.33,30.42,.44],[30.86,32.7,.46]]){show(W,a,b,y0);step(a,b,1.22,t=>W.box(max(a,t-.04),min(b,t+.04),y0,2.78,.08,FRAME));W.box(a,b,2.4,2.47,.075,FRAME);if(y0>.1)ledge(W,a-.05,b+.05,y0)}show(K,1.66,4.95,.46);step(1.66,4.95,1.1,t=>K.box(max(1.66,t-.04),min(4.95,t+.04),.46,2.78,.08,FRAME));K.box(1.66,4.95,2.4,2.47,.075,FRAME);ledge(K,1.6,5,.44)
  for(let s of [11.97,13.77]){W.disc(s-.55,2.28,.14,WHITE,.09,.12);W.disc(s-.55,2.28,.1,0x3c4348,.094,.085);W.sign('MAZDA',s+.2,2.29,.95,.16,WHITE,.1);W.sign('CLAREMONT',s,2.07,1.5,.15,WHITE,.1)}W.sign('Mekor Mazda',20.3,1.43,2.6,.3,WHITE,.1);for(let [t,s,w] of [['Demo',25.3,.95],['Clearance',26.75,1.45],['Sale',28,.6]])W.sign(t,s,2.2,w,.24,WHITE,.1);for(let i=0;i<4;i++)W.sign('We Buy Cars',25+i*1.55,2.62,.95,.11,0xd9dadb,.09)}
 // ---- the same along Old Stanhope Road, where the pavement falls: whatever stands on it goes down with it
 {let drop=t=>min(0,low(S,t)+.04+.01*t),shopAt=(a,b,y0,y1,c,o)=>S.shop(a,b,y0,y1,c,{bay:1.2,out:.03,...o}),bars=(a,b,y0,y1,at)=>{for(let t of at)S.box(t-.045,t+.045,y0,y1,.08,FRAME)},lamp=(t,y)=>{S.disc(t,y,.17,INK,.1);S.disc(t,y,.125,0xd9dcdd,.115)}
  let d=drop(5);shopAt(.7,7.15,.34+d,2.62,INK);step(.7,7.15,1.29,t=>S.box(max(.7,t-.04),min(7.15,t+.04),.34+d,2.62,.08,FRAME));S.box(.7,7.15,2.24,2.32,.075,FRAME);S.box(.65,7.2,.2+d,.34+d,.12,PALE);for(let i=0;i<4;i++)S.sign('We Buy Cars',1.6+i*1.55,2.46,1,.13,0xdfe0e1,.09);S.box(6.9,7.62,1.7,2.25,.1,WHITE);S.sign('MEKOR',7.26,2.12,.5,.1,0x3a4a6a,.115);S.sign('Customer Parking',7.26,1.88,.58,.07,0x5a6472,.115)
  let e=drop(10);S.box(7.52,12.5,-.4+e,2.57,.02,INK,{type:13});shopAt(7.55,9.6,-.02+e,2.5,INK);shopAt(10.72,12.45,-.02+e,2.5,INK);bars(7.52,12.5,-.1+e,2.57,[7.56,8.82,9.66,10.72,11.28,12.46]);S.box(7.52,12.5,2.18,2.28,.085,FRAME);S.box(7.52,12.5,2.5,2.6,.085,FRAME);S.box(12.05,12.3,.05+e,.65+e,.09,tone(0xd9c23a),{type:13})
  S.box(9.18,10.8,2.88,3.28,.1,0x26352f,{type:13});S.sign('ENTRANCE',9.99,3.08,1.35,.19,WHITE,.115);lamp(11.4,3.15)
  let g=drop(14);S.box(13.3,14.43,-.4+g,1.77+g*.4,.04,0x9d9b97);S.box(13.35,14.38,-.35+g,1.72+g*.4,.07,0x8f9294,{type:13})
  // a deep porch with frosted glass, and the way into the garage behind a shutter of white slats
  let h=drop(20);S.box(15.03,21.97,2.36,2.44,.02,0x57544f);S.box(15.03,19.3,-1+h,2.36,.012,0x8a8783);S.box(19.3,21.97,-1+h,2.36,.012,INK,{type:13});shopAt(19.4,21.9,-.05+h,2.2,0x6a6f70,{bay:1.2,out:.03});rect(S,19.45,21.85,-.05+h,1.05,.05,0x83878a,13);bars(19.4,21.9,-.05+h,2.2,[19.45,20.45,21.2,21.88]);S.box(21.97,22.4,-1+h,2.5,.1,BEIGE)
  let j=drop(26);S.box(22.5,28.72,-1+j,2.46,.012,0x202224,{type:13});for(let [a,b] of [[22.75,25.62],[25.78,28.2]]){S.box(a,b,2.02,2.4,.05,0x767a79);for(let y=.28+j;y<2;y+=.21)S.box(a+.05,b-.05,y,y+.115,.045,abs(y-.9-j)<.12?tone(0xb0504a):y<.9+j?0x8b8f8e:0xdcdddb)}S.box(25.62,25.78,-1+j,2.46,.07,0x75797a);S.box(28.72,29.2,-1+j,2.5,.1,BEIGE);S.box(28.3,28.42,.9+j,2.3,.08,tone(0xb03a34));S.box(22.4,28.8,-.42+j,-.28+j,.02,0x6b6c69)
  S.sign('Seven Miles South',25.56,2.87,3.15,.27,0x50504f,.06);for(let t of [24.49,25.58,26.63]){S.box(t-.08,t+.08,3.22,3.3,.22,0x5b5d5f);S.box(t-.04,t+.04,3.22,3.26,.1,INK)}
  let k=drop(32);shopAt(29.83,35,.07+k,2.36,INK,{bay:1.15});bars(29.83,35,.07+k,2.36,[29.87,30.95,34.95]);S.box(31.68,33.84,-.18+k,2.05,.05,INK,{type:13});shopAt(31.76,33.76,-.12+k,2,INK,{bay:1,door:0,out:.055});bars(31.68,33.84,-.18+k,2.36,[31.7,32.7,33.82]);S.box(29.83,35,2.02,2.1,.085,FRAME);S.box(29.75,31.6,-.08+k,.07+k,.14,PALE);S.box(33.9,35.1,-.08+k,.07+k,.14,PALE);rect(S,30.05,30.6,.95+k,1.4+k,.09,tone(0xd2b23c),13);rect(S,30.1,31.3,.12+k,.75+k,.09,INK,13);snack(S,30.12,30.6,.16+k,.7+k,.095,undefined,{seed:5});rect(S,30.7,31.25,.3+k,.36+k,.095,WHITE,13);rect(S,30.7,31.1,.45+k,.5+k,.095,WHITE,13);lamp(31.38,2.95);lamp(34.24,2.95);board(S,31.2,1.6,.75,tone(0xb0403a))}
 // ---- the flats: walls in pieces, because the balconies reach back into the house
 let flats=(Q,a,b,y1=17.85)=>Q.box(a,b,5.5,y1,0,BEIGE,{from:-.3,...big})
 shell([M(9.75,.3),M(30.45,.3),R(-4,7.4),R(-1,15.2),M(31,11.7),M(9.75,11.7)],5.2,17.85,BEIGE,{top:0x90908c,skip:[0],metres:true});shell([R(-4,7.4),R(36.3,7.4),R(36.3,15.2),R(-1,15.2)],5.2,17.85,BEIGE,{top:0x90908c,skip:[0,3],metres:true});shell([R(-1,21.1),R(36.6,21.1),R(36.6,30.3),R(-1,30.3)],5.2,17.85,BEIGE,{top:0x90908c,metres:true})
 flats(W,9.75,12.65);flats(W,20.75,30.45);flats(U,3.7,10.4);flats(U,18.3,25.5);flats(U,34.4,36.3);U.box(36.3,37.3,5.2,15,0,BEIGE,{from:-6,...big});U.box(36.3,37.45,15,15.13,.06,EDGE,{from:-6.05});U.box(36.2,36.45,17.85,17.97,.06,EDGE,{from:-7.9})
 let window_=(Q,s,w,y0,y1)=>{Q.pane(s,y0,w,y1-y0,{nx:2,ny:2,out:0,rim:.05,frame:FRAME});Q.box(s-w/2-.12,s+w/2+.12,y0-.17,y0-.05,.12,PALE)}
 for(let [y0,y1] of GLASS){for(let s of [11.55,22.2,26,29])window_(W,s,1.36,y0,y1);for(let s of [5,8.95,20.18,23.8,35.55])window_(U,s,1.45,y0,y1)}
 for(let [Q,runs,ups] of [[W,[[9.78,12.62],[20.78,30.43]],[24.1,27.5]],[U,[[3.73,10.37],[18.33,25.47]],[7,22]]]){for(let y of [14.42,11.58,8.78])for(let [a,b] of runs)rect(Q,a,b,y,y+.025,.006,JOINT);for(let s of ups)rect(Q,s,s+.025,6,17.8,.006,JOINT)}
 // brown frames in front of the balconies, two to a floor
 let bay=(Q,a,b,out,holes,ends)=>{let top=18.05,foot=5.5,edge=.28;for(let i=0;i<=ROWS.length;i++){let hi=i?ROWS[i-1][0]:top,lo=i<ROWS.length?ROWS[i][1]:foot;Q.box(a,b,lo,hi,out,BROWN,{from:out-edge,...big});for(let [t,u,open] of [[a,a+.22,ends[0]],[b-.22,b,ends[1]]])Q.box(t,u,lo,hi,out-edge,BROWN,{from:-.3})}
  let ups=[a,...holes.flat(),b];for(let i=0;i<ups.length;i+=2)Q.box(ups[i],ups[i+1],foot,top-.5,out-.01,BROWN,{from:out-edge+.01,...big});for(let [t,u,open] of [[a,a+.2,ends[0]],[b-.2,b,ends[1]]]){if(!open)Q.box(t+.01,u-.01,foot,top-.5,out-edge,BROWN,{from:-.3});else Q.box(t+.01,u-.01,foot,top-.5,.35,BROWN,{from:-.3})}
  Q.box(a+.1,b-.1,foot,top-.1,-1.25,0x7d7a76,{from:-1.45});flat([[a+.05,out-.05],[b-.05,out-.05],[b-.05,-1.3],[a+.05,-1.3]].map(([t,o])=>Q.f.at(Q.A(t),-o)),top-.06,0x8b8d8a)
  for(let [y0,y1] of ROWS){let slab=(y,c,h)=>Q.box(a+.2,b-.2,y,y+h,out-edge,c,{from:-1.25});slab(y1,0xb4afa5,.06);slab(y0-.42,0x77736c,.06)
   for(let [t,u] of holes){let w=u-t;Q.shop(t+w*.08,t+w*.72,y0-.36,y1-.28,FRAME,{bay:w*.32,out:-1.22});rect(Q,t+w*.5,t+w*.7,y0-.3,y1-.34,-1.17,0xa9aaa8,13);for(let y of [.12,.32,.52])Q.box(t,u,y0+y,y0+y+.035,out-.12,INK,{from:out-.16});step(t,u,1.1,q=>Q.box(max(t,q-.02),min(u,q+.02),y0-.02,y0+.55,out-.12,INK,{from:out-.16}));Q.box(t+w*.45,t+w*.55,y1-.06,y1,.2,0xd8d8d2,{from:.05})}
   for(let [t,k] of [[a+.1,0],[b-.1,1]])if(ends[k])for(let y of [.12,.32,.52])Q.box(t-.02,t+.02,y0+y,y0+y+.035,out-edge,INK,{from:.35})}}
 bay(W,12.62,20.8,1.3,[[13.25,16.5],[16.68,19.92]],[true,true]);bay(U,-4,3.76,2.3,[[-3.4,-.55],[-.12,2.97]],[true,true]);bay(U,10.38,18.3,1.75,[[11.12,14.3],[14.65,17.6]],[true,true]);bay(U,25.48,34.42,1.3,[[26.4,29.7],[30.06,33.4]],[false,false])
 // ---- the side towards the city: stepped, with a pier and copings
 {let N=between(M(8.8,4.4),M(8.8,9),IN,Y),T=between(M(10.2,0),M(10.2,9),IN,Y),cap=(a,b,y,o0,o1)=>{W.box(a,b,y,y+.1,o1,PALE,{from:o0});W.box(a,b-.02,y+.1,y+.16,o1-.03,ROOF,{from:o0})}
  W.box(8.9,9.75,5.2,14.9,0,BEIGE,{from:-3.75,...big});cap(8.72,9.76,14.9,-3.75,.08);cap(9.6,10,17.85,-3.75,.08);W.box(8.6,9.8,5.2,18.5,-3.75,BEIGE,{from:-4.4,...big});W.box(8.8,9.75,5.2,15.3,-4.4,BEIGE,{from:-9,...big});cap(8.62,9.76,15.3,-9.05,-4.4);W.box(9.5,9.75,15.3,18.2,-4.4,BEIGE,{from:-9,...big});cap(9.35,9.95,18.2,-9.05,-4.4)
  for(let [y0,y1] of [[12.6,14.3],[9.7,11.4],[6.8,8.5]])window_(N,2.6,1.3,y0,y1);{let V=between(M(9.5,4.4),M(9.5,9),IN,Y);window_(V,2.2,1.25,15.85,17.35)}
  // the top floor on this side: pale blue boards with one large window and three small ones
  T.box(.4,8.1,17.9,21.5,0,BLUE,{from:-.2,...big});for(let y=18.1;y<21.4;y+=.21)rect(T,.42,8.08,y,y+.02,.006,0x8d99a4);T.pane(2.55,18.45,2.6,2.4,{nx:2,ny:2,rim:.05,frame:FRAME});for(let [s,y] of [[6.1,20.6],[5.25,18.7],[6.65,18.7]])T.pane(s,y,.55,.36,{nx:1,rim:.04,frame:FRAME})}
 // ---- the top floor: columns under a beam, and behind them boards, windows and a rail
 let above=(Q,a,b,ups,boards,glass)=>{let rail=(p,q)=>{for(let y of [18.05,18.25,18.45])Q.box(p,q,y,y+.035,-.1,INK,{from:-.14});step(p,q,1.15,t=>Q.box(max(p,t-.02),min(q,t+.02),17.85,18.48,-.1,INK,{from:-.14}))}
  Q.box(a,b,21.45,22.3,0,BEIGE,{from:-.45,...big});for(let [p,q] of ups)Q.box(p,q,17.85,21.45,0,BEIGE,{from:-.45,...big});Q.box(a,b,21.4,21.46,-.45,0xb9b6ae,{from:-1.6});ups.slice(1).forEach(([p],i)=>rail(ups[i][1],p))
  for(let [p,q] of boards){Q.box(p,q,17.85,21.42,-1.6,BLUE,{from:-1.8,...big});for(let y=18.05;y<21.4;y+=.21)rect(Q,p+.02,q-.02,y,y+.02,-1.594,0x8d99a4)}for(let [p,q,y0,y1,n] of glass){rect(Q,p-.06,q+.06,y0-.06,y1+.06,-1.585,FRAME,13);Q.shop(p,q,y0,y1,FRAME,{bay:(q-p)/n,out:-1.58})}}
 above(W,10.4,30.5,[[10.4,10.82],[16.35,16.75],[23.95,24.4],[30.05,30.5]],[[10.4,28.9]],[[11.2,16.2,17.95,21.2,4],[17.2,21.2,20,21.2,3],[17.2,18.6,17.95,20,1]]);above(U,-3.6,36.3,[[-3.6,-3.2],[-.2,.2],[6.95,7.35],[14.4,14.8],[21.74,22.16],[29.44,29.8],[35.14,35.6]],[[-2.5,35.5]],[[1.5,5.5,18,21.1,3],[10.8,14.2,19.9,21.2,3],[15.4,18.4,19.9,21.2,3],[25.1,29.3,20,21.25,3],[30.4,34.4,20,21.25,3],[19.1,20.6,18.3,19.1,1],[23.2,24.4,18.3,19.1,1]])
 shell([M(10.4,1.7),M(28.9,1.7),R(-2.5,8.9),R(-1,15.2),M(31,11.7),M(10.4,11.7)],17.85,22.3,BLUE,{top:null,skip:[0],metres:true});shell([R(-2.5,8.9),R(35.5,8.9),R(35.5,15.2),R(-1,15.2)],17.85,22.3,BLUE,{top:null,skip:[0,3],metres:true});shell([R(-1,22.3),R(35.4,22.3),R(35.4,29.1),R(-1,29.1)],17.85,22.3,BLUE,{top:null,metres:true})
 // ---- roofs of grey iron, with a piece at each end that is lifted out of them
 let roof=(Q,a,b,back)=>{let p=Q.A(a),q=Q.A(b);hip(Q.f,min(p,q),max(p,q),-.28,back,22.42,1.25,ROOF,21);Q.box(a,b,22.28,22.44,.28,EDGE,{from:-back})},lift=(Q,a,b,back)=>{let p=min(Q.A(a),Q.A(b)),q=max(Q.A(a),Q.A(b)),at=(u,v,y)=>at3(Q.f,u,v,y);slope(Q.f,p,q,-.62,23.02,back,22.75,ROOF,0xb3b5b2);Q.box(a,b,22.88,23.06,.64,EDGE,{from:.58});face('trim',[at(p,-.6,22.9),at(q,-.6,22.9),at(q,.02,22.3),at(p,.02,22.3)],[-Q.n[0]*0+Q.n[0]*.4,-.9,Q.n[2]*.4],0xb9bab5);for(let s of [p,q])for(let k of [-1,1])face('trim',[at(s,-.6,22.9),at(s,-.6,23.02),at(s,back,22.75),at(s,back,22.3),at(s,.02,22.3)],aside(Q.f,k),0xb9bab5)}
 roof(W,9.6,31,12);roof(U,-5,36.6,8.4);{let V=between(R(0,21.1),R(36.6,21.1),R(18,26),Y);roof(V,-1.3,36.9,9.5)}lift(W,9.3,19.6,7);lift(U,26.5,36.85,7.6)
 // ---- the sides nobody passes: rows of windows towards the lane and the railway
 {let E=between(R(36.3,7.4),R(36.3,15.2),R(20,12),Y),V=between(R(-1,30.3),R(36.6,30.3),R(18,26),Y),G=between(R(36.6,21.1),R(36.6,30.3),R(18,26),Y);for(let [y0,y1] of GLASS){window_(E,7,1.2,y0,y1);for(let s of [2,5.6,10,14,18.5,22.5,27,31,35.4])window_(V,s,1.36,y0,y1);for(let s of [2.4,6.8])window_(G,s,1.36,y0,y1)}}}}}

const step=(a,b,d,fn)=>{let n=max(1,round((b-a)/d));for(let i=0;i<=n;i++)fn(a+(b-a)*i/n)} // something every d metres or so, at both ends too
// ================================================================ Arderne Gardens, s 1036 to 1177 on the mountain side
// The keeper's cottage: coral walls, a slate roof that flattens out towards its eaves with a pale ventilator on top, and a porch towards the road
// whose orange doors are only breast high. It stands 14 degrees askew. Below that: what stands along the fence of the gardens
{const PLAN=[[1054.6,23.55],[1056.27,30.24],[1049.87,31.84],[1048.2,25.15]]
blocks.cottage={plan:PLAN,draw(){
 let [x,z]=C.spot(...PLAN[3]),[u,v]=C.spot(...PLAN[0]),f=grid((x+u)/2,(z+v)/2,u-x,v-z),A=3.3,B=6.9,E=2.58,Y=highest(f,[-A,-.6],[0,-.6],[A,-.6]),CORAL=tone(0xc4705a),DEEP=tone(0x85443a),WHITE=tone(0xd8d6ce),ORANGE=tone(0xcf7a3c),SLATE=tone(0x6c6858),PALE=tone(0xb9bda4)
 level(Y);mass(f,-A,A,1.7,B,-1.5,E,CORAL,{top:null});mass(f,1.12,A,0,1.7,-1.5,E,CORAL,{top:null,sides:[0,2,3]});box_('trim',f,(1.12-A)/2,.85,-1.5,A+1.12,1.54,1.7,0x8c877e);box_('trim',f,(1.12-A)/2,1.68,.04,A+1.1,E-.04,.06,DEEP);box_('trim',f,(1.12-A)/2,.8,E-.08,A+1.12,.06,1.8,WHITE)
 let W=wallOn(f,A*2,a=>a,Y),S=between(C.spot(...PLAN[0]),C.spot(...PLAN[1]),C.spot(1051,28),Y)
 for(let [Q,s,w] of [[W,2.2,.66],[S,2.14,.5],[S,3.24,.5],[S,4.32,.5]]){Q.pane(s,1.72,w,.42,{nx:3,ny:2,rim:.04});Q.box(s-w/2-.1,s+w/2+.1,1.58,1.7,.07,WHITE)}
 // three columns with broad white heads under a beam, rafters on top of it, and the doors between them
 for(let a of [.9,-.94,-2.78]){box_('trim',f,a,.24,-.6,.44,2.22,.44,CORAL);box_('trim',f,a,.24,1.62,.5,.36,.5,WHITE);box_('trim',f,a,.24,1.98,.66,.12,.6,WHITE);let [X,Z]=f.at(a,.24);furniture.push([X,Z,X,Z,.24,false])}
 box_('trim',f,-.98,.24,2.1,4.7,.2,.34,WHITE);step(-3.2,1.25,.34,a=>box_('trim',f,a,0,2.3,.1,.13,1.1,WHITE))
 for(let [a,b] of [[-.72,.68],[-2.56,-1.16]]){let top=Array.from({length:13},(_,i)=>{let t=i/12;return [b+(a-b)*t,1.14+.42*sin(PI*t)]});W.shape([[a,.08],[b,.08],...top],ORANGE,-.16);stroke(W,top,.08,WHITE,-.15);for(let i=1;i<6;i++){let s=a+(b-a)*i/6;W.box(s-.01,s+.01,.08,1.2+.3*sin(PI*i/6),-.15,0x8f431f,{from:-.17})}W.box(a,b,.62,.72,-.14,0xa9521f,{from:-.17})
  let [X,Z]=f.at(a,.2),[U,V]=f.at(b,.2);furniture.push([X,Z,U,V,.08,false])}
 // the roof: rings of its outline, each further in and higher up
 let ring=([t,y])=>[[1,-1],[1,1],[-1,1],[-1,-1]].map(([i,j])=>at3(f,i*(A+.62-t*(A+.62-.86)),B/2+j*(B/2+.62-t*(B/2+.62-.86)),y)),R=[[0,E+.06],[.3,3.16],[.56,3.92],[.79,4.8],[1,5.72]].map(ring),IN=at3(f,0,B/2,0)
 for(let i=0;i<4;i++)for(let k=0;k<4;k++){let m=(k+1)%4,q=[R[i][k],R[i][m],R[i+1][m],R[i+1][k]],o=[(q[0][0]+q[1][0])/2-IN[0],0,(q[0][2]+q[1][2])/2-IN[2]],l=hypot(o[0],o[2]),r=hypot((q[2][0]+q[3][0]-q[0][0]-q[1][0])/2,(q[2][2]+q[3][2]-q[0][2]-q[1][2])/2),h=q[2][1]-q[0][1]
  face('shell',q,[o[0]/l*h,r,o[2]/l*h],SLATE,11);bar(R[i][k],R[i+1][k],.07,PALE)}
 face('trim',R[0].map(q=>[q[0],q[1]-.1,q[2]]),[0,-1,0],WHITE);for(let k=0;k<4;k++)bar(R[0][k],R[0][(k+1)%4],.11,PALE)
 box_('trim',f,0,B/2,5.6,1.7,.56,1.7,PALE);for(let y of [5.78,5.9,6.02])box_('trim',f,0,B/2,y,1.76,.05,1.76,tone(0x7d8676));box_('trim',f,0,B/2,6.16,2.1,.1,2.1,SLATE);hip(f,-1.05,1.05,B/2-1.05,B/2+1.05,6.26,.22,SLATE,11,.05,.05,SLATE)}}}

const seat=(a,b)=>{let [x,z]=C.spot(...a),[u,v]=C.spot(...b),l=hypot(u-x,v-z),f=grid((x+u)/2,(z+v)/2,(u-x)/l,(v-z)/l);level(gnd((x+u)/2,(z+v)/2));box_('trim',f,0,0,-.4,l,.88,.42,tone(0xb0ada3));box_('trim',f,0,0,.48,l+.04,.07,.48,tone(0xbdbab0));furniture.push([x,z,u,v,.22,false])}
const small=C.small={
 // the way in: two posts and a curved board between them with the name of the gardens on both sides
 arch(){
  let w=wall(1081,1085.2,25.2),W=wallOn(w.f,w.l,a=>a,w.Y=max(...[-2.1,2.1].map(a=>gnd(...w.f.at(a,0))))),G=tone(0x24402f),PALE=tone(0xdad8cc),low=a=>2.66+.32*cos(a*.72),H=.46,n=12;level(W.Y)
  for(let a of [-2.1,2.1]){box_('trim',W.f,a,0,-.6,.13,3.86,.13,G);box_('trim',W.f,a,0,3.26,.2,.07,.2,G);let [X,Z]=W.f.at(a,0);furniture.push([X,Z,X,Z,.1,false])}
  for(let i=0;i<n;i++){let a=-2.1+4.2*i/n,b=a+4.2/n;for(let o of [-1,1])face('trim',[[a,low(a)],[b,low(b)],[b,low(b)+H],[a,low(a)+H]].map(([u,y])=>at3(W.f,u,o*.035,y)),ahead(W.f,o),G,13);for(let [k,y] of [[-1,0],[1,H]])face('trim',[[a,-.035],[b,-.035],[b,.035],[a,.035]].map(([u,v])=>at3(W.f,u,v,low(u)+y)),[0,k,0],G,13)}
  let words='ARDERNE GARDENS',wide=(sheet('A',1,1),q=>pen.measureText(q).width),all=wide(words)
  for(let back of [false,true]){let Q=back?wallOn(grid(...W.f.at(0,0),-W.f.ux,-W.f.uz),w.l,a=>a,W.Y):W,x=-1.62
   for(let q of words){let l=wide(q)/all*3.24;if(q!==' ')Q.sign(q,x+l/2,low(x+l/2)+H/2,l,.25,PALE,.05);x+=l}}},
 // the wall of the pre-school beside the church has blue boards behind its bars, and its name above them
 boards(){let W=wall(1035.95,1041.6,17.36),B=tone(0x7f9fb4);W.box(1036.2,1041.6,.66,2.02,-.3,B,{from:-.36});step(1036.2,1041.6,.9,s=>W.box(s-.02,s+.02,.66,2.02,-.27,tone(0x6d8ca1),{from:-.36}))
  W.box(1038,1039.3,1.5,2.5,.2,tone(0x3b78c4),{from:.12});W.sign('PEAK',1038.52,2.24,.62,.2,0xeef2f4,.21);W.sign('CHILD',1038.6,1.99,.74,.2,0xeef2f4,.21);W.sign('ARDERNE',1038.65,1.72,.7,.12,0xeef2f4,.21)
  // a white box on the garden wall next to it
  W.box(1047.3,1047.9,1.15,1.68,.2,0xd6d4cb,{from:.1});for(let s of [1047.45,1047.75])W.box(s-.11,s+.11,1.3,1.54,.215,0x3a3d3f,{from:.2})},
 // a bus shelter of green steel: its roof reaches out over the pavement, there is a poster at the back
 shelter(){let W=wall(1065.3,1068.1,16.2),G=tone(0x3c9a58),D=tone(0x1e4a33),b=1065.3,e=1068.1
  for(let s of [b+.05,e-.05])for(let o of [.05,1.35])W.column(s,o,2.3,.045,G,{square:true})
  W.box(b,e,.55,2.1,.03,D);W.box(b+.3,e-.3,.85,1.85,.05,tone(0x23323a),{from:.02});W.sign('MY CITY',(b+e)/2-.5,1.6,.9,.16,0xdfe9e2,.06);W.disc((b+e)/2+.6,1.25,.24,tone(0x8fc3a0),.06);for(let y of [1.35,1.18,1.02])W.box(b+.5,(b+e)/2,y,y+.05,.06,0xb9c8bf)
  for(let s of [b+.05,e-.05])box_('trim',W.f,W.A(s),-.7,.5,.05,1.65,1.1,G)
  W.box(b-.2,e+.2,2.3,2.4,1.75,G,{from:-.25});W.box(b-.2,e+.2,2.2,2.32,1.78,D,{from:1.72});W.box(b+.35,e-.35,.42,.5,.5,G,{from:.05})
  let [X,Z]=C.spot(1064.2,16.1);level(gnd(X,Z));turned('trim',X,Z,[[.24,-.1],[.27,.85],[.28,.9],[.2,1.02],[.01,1.05]],12,tone(0x24664a));furniture.push([X,Z,X,Z,.27,false])},
 // the hut of the guard inside the gate, and the board with the opening times
 kiosk(){let [x,z]=C.spot(1080,29.5),[u,v]=C.spot(1081,29.5),f=grid(x,z,u-x,v-z),G=tone(0x2f4d3d);level(gnd(x,z));box_('trim',f,0,0,-.3,1.7,2.5,1.7,G);for(let o of [-1,1]){box_('trim',f,0,o*.86,1.05,1.2,.85,.03,tone(0x26343a));box_('trim',f,o*.86,0,1.05,.03,.85,1.2,tone(0x26343a))}
  hip(f,-1.15,1.15,-1.15,1.15,2.2,.75,tone(0x86ab98),21,1.15,1.15,0x6d8f7e,'trim');furniture.push([...at3(f,-.6,0,0).filter((q,i)=>i!==1),...at3(f,.6,0,0).filter((q,i)=>i!==1),.85,false])},
 board(){let W=wall(1086,1087.2,24);for(let s of [1086.1,1087.1])W.column(s,0,1.9,.03,0x4a4c4a);W.box(1086,1087.2,.95,1.85,.05,0xe9e8e2,{from:.02});W.box(1086.15,1087.05,1.05,1.45,.06,0xb9c0ba,{from:.05})},
 // low walls of concrete to sit on
 benches(){seat([926.3,-8.8],[927.5,-12])},
 benches2(){seat([934.5,-15.3],[936.5,-18.8])},
 cabinets(){for(let [s,d,l,t,h,c] of [[948,-7.5,1.15,.5,1.3,0xa3a7a4],[951.1,-9,.75,.5,1.75,0xcfc296],[952,-9.3,2.6,.35,.75,0xa9a69c]]){let [x,z]=C.spot(s,d),[u,v]=C.spot(s+1,d),f=grid(x,z,u-x,v-z);level(gnd(x,z));box_('trim',f,0,0,-.3,l,h+.3,t,tone(c));let e=at3(f,-l/2+t/2,0,0),q=at3(f,l/2-t/2,0,0);furniture.push([e[0],e[2],q[0],q[2],t/2,false])}},
 // brown boards that show the way
 brownSign(){let W=wall(1093.4,1094.7,15.4),c=tone(0x5d3a2e);for(let s of [1093.55,1094.55])W.column(s,0,2.5,.035,0x9a9c9a);W.box(1093.4,1094.7,1.65,2.5,.06,c,{from:.03});W.sign('Arderne',1094,2.24,.95,.17,0xe6e2da,.07);W.sign('Gardens',1094,1.94,.95,.17,0xe6e2da,.07)}}

// ================================================================ what stands in the street between Harpers and Mazda
// Places are s and d, or metres of the game. All of it is drawn by CITY.claremont.small, with what city/claremont-main.js gives in its list
const place=(s,d)=>s>5e3?[s,d]:C.spot(s,d),stop_=(x,z,r,u=x,v=z)=>furniture.push([x,z,u,v,r,false]),between2=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
// a sheet of plastic hung between poles from a to b: folds as wide as a hand is long, each in a shade of its own, seen from both sides
const cloth=(a,b,low,high,col,seed=0)=>{let l=hypot(b[0]-a[0],b[1]-a[1]),n=max(2,round(l/.4)),ux=(b[0]-a[0])/l,uz=(b[1]-a[1])/l,c=new T.Color(col),P=(i,y)=>{let [x,z]=between2(a,b,i/n),o=i%2?.045:-.045;return [x-uz*o,gnd(x,z)+y,z+ux*o]}
 for(let i=0;i<n;i++){let k=i%2?.22:-.22,q=tone(c.clone().multiplyScalar(.84+.3*hash(i,l+seed)).getHex());for(let w of [1,-1])face('trim',[P(i,low),P(i+1,low),P(i+1,high),P(i,high)],[w*(k*ux-uz),0,w*(k*uz+ux)],q,13)}}
Object.assign(small,{
 // a trader's stall: poles, sheets round three sides and over the top, and what is for sale on the side of the shops. s0 to s1 and d0 to d1, where d0 is the side of the road
 stall(s0,s1,d0,d1,h,col,roof=col,seed=0){
  let A=place(s0,d0),B=place(s1,d0),E=place(s1,d1),F=place(s0,d1),up=(p,y)=>[p[0],gnd(...p)+y,p[1]];level(0)
  cloth(A,B,.03,h,col,seed);cloth(F,A,.03,h-.05,col,seed+1);cloth(B,E,.03,h-.05,col,seed+2);cloth(F,E,h*.7,h-.1,roof,seed+3)
  for(let p of [A,B,E,F])bar(up(p,-.1),up(p,h+.05),.05,0x8d8f8c)
  let n=5,c=new T.Color(roof),line=(p,q,y,o)=>Array.from({length:n+1},(_,i)=>{let t=-.05+1.1*i/n;return up(between2(p,q,t),y+(i%2?-.05:.04)*o)}),far=(p,q,t)=>between2(p,q,t),R=[line(far(F,A,1.1),far(E,B,1.1),h-.12,1),line(far(F,A,.5),far(E,B,.5),h+.2,1),line(far(F,A,-.1),far(E,B,-.1),h-.2,1)]
  for(let j=0;j<2;j++)for(let i=0;i<n;i++){let q=[R[j][i],R[j][i+1],R[j+1][i+1],R[j+1][i]],shade=tone(c.clone().multiplyScalar(.9+.22*hash(i+j*7,seed+h)).getHex()),out=j?[F[0]-A[0],3,F[1]-A[1]]:[A[0]-F[0],3,A[1]-F[1]];face('trim',q,out,shade,13);face('trim',q.map(v=>[v[0],v[1]-.02,v[2]]),out.map(v=>-v),shade,13)}
  // a table with crates of fruit and packets of sweets
  let S=far(A,F,.8),V=far(B,E,.8),l=hypot(V[0]-S[0],V[1]-S[1]),f=grid((S[0]+V[0])/2,(S[1]+V[1])/2,V[0]-S[0],V[1]-S[1]);level(gnd(...S));box_('trim',f,0,0,.68,l-.3,.05,.7,0x7a6a55)
  for(let i=0,m=round((l-.4)/.42);i<m;i++)box_('trim',f,-l/2+.4+i*.42,0,.73,.36,.1+.12*hash(i,seed),.5,tone([0xc9772c,0x5f8a3a,0xb8392f,0xd2b04a,0x3f6fa8,0xc9c4b8][(i*5+round(seed))%6]))
  let M=far(A,F,.45),N=far(B,E,.45),r=hypot(F[0]-A[0],F[1]-A[1])*.45,e=min(.45,r/hypot(N[0]-M[0],N[1]-M[1]));stop_(...far(M,N,e),r,...far(M,N,1-e))},
 // bins of the city: green ones with a hood, pale domed ones, and a black one on wheels
 bin(s,d,col=0x2f7d49){let [x,z]=place(s,d);level(gnd(x,z));turned('trim',x,z,[[.2,-.05],[.22,.68],[.26,.7],[.26,.9],[.2,1.02],[.09,1.08],[.01,1.09]],12,tone(col));let f=grid(x,z,1,0);for(let k of [0,1])box_('trim',f,0,0,.76,k?.54:.2,.12,k?.2:.54,0x15181a);stop_(x,z,.25)},
 dome(s,d,col=0xa4aaac){let [x,z]=place(s,d);level(gnd(x,z));turned('trim',x,z,[[.27,-.05],[.27,.56],[.29,.58],[.29,.66],[.23,.82],[.12,.92],[.01,.94]],10,tone(col));stop_(x,z,.28)},
 wheelie(s,d,col=0x2a2d2f){let [x,z]=place(s,d),[u,v]=place(s>5e3?s+1:s+1,d),f=grid(x,z,u-x,v-z);level(gnd(x,z));box_('trim',f,0,0,.12,.56,.86,.6,col);box_('trim',f,0,0,.98,.62,.07,.68,0x33373a);box_('trim',f,0,.3,.02,.5,.18,.12,0x15171a);stop_(x,z,.3)},
 // the steel cabinets of the power and telephone companies: l along the road, t deep
 cabinet(s,d,l,t,h,col){let [x,z]=place(s,d),[u,v]=place(s+1,d),f=grid(x,z,u-x,v-z);level(gnd(x,z));box_('trim',f,0,0,-.3,l,h+.3,t,tone(col));box_('trim',f,0,0,h,l+.06,.05,t+.06,tone(col));for(let k of [-1,1]){box_('trim',f,0,k*(t/2+.004),.1,.015,h-.2,.01,0x4a4a42);box_('trim',f,.12,k*(t/2+.012),h*.55,.05,.12,.02,0x33352f)}
  let e=max(0,l/2-t/2),p=f.at(-e,0),q=f.at(e,0);stop_(...p,t/2,...q)},
 // bollards: 'gravel' ones of washed concrete, thick and round, others of timber or of steel
 bollard(s,d,kind='steel'){let [x,z]=place(s,d),[r,h,c]={gravel:[.17,1.12,0x9d8068],timber:[.14,1.02,0xa98353],steel:[.075,.92,0xb6babb]}[kind];level(gnd(x,z));turned('trim',x,z,[[r,-.1],[r*.96,h-.06],[r*.8,h],[.01,h+.015]],kind==='steel'?8:12,tone(c),kind==='gravel'?25:13);if(kind==='timber')turned('trim',x,z,[[r*1.01,h-.2],[r*1.01,h-.14]],12,0x5a452e);stop_(x,z,r+.03)},
 // round tubs of washed concrete with something growing in them
 pot(s,d,r,h,col=0x9c8562,plant='green'){let [x,z]=place(s,d);level(gnd(x,z));turned('trim',x,z,[[r*.72,-.05],[r,h*.86],[r*1.05,h*.88],[r*1.05,h],[r*.9,h],[.01,h-.05]],16,tone(col),col===0x9c8562?25:13);stop_(x,z,r)
  if(plant==='aloe'){let H=h+1.5;shape(stem,0xffffff,x,h+.7,z,.2,1.5,.2,0,s);for(let i=0;i<16;i++)hang_(x,H,z,i*2.39996,-.35+1.25*i/16,.75,new T.Color(.8,.95,.86).multiplyScalar(.7+.35*i/16))}
  else for(let i=0;i<5;i++){let a=i*2.4+s,q=.8+.5*hash(i,s);shape(shrub,new T.Color([0xa3bd6c,0xb8cc80,0x8fa865][i%3]).multiplyScalar(1.3),x+r*.5*cos(a),h+.22*q,z+r*.5*sin(a),r*1.1*q,.7*q,r*1.1*q,0,a)}},
 // a tree aloe: a pale trunk that forks low down, and a rosette of narrow leaves at the end of every branch
 treeAloe(s,d,h,n){let [x,z]=place(s,d),k=hash(x,z)*6,F=[x,.35,z];bough(gumTrunk,0xf2e6d2,x,-.2,z,...F,.3);treeFoot(x,z,.2,[[x,0,z,.2],[...F,.17]])
  for(let i=0;i<n;i++){let a=k+i*2.39996,r=h*(.1+.24*(i+.5)/n),y=h-.5-h*.22*(i+.5)/n,m=[x+r*.5*cos(a),y*.52,z+r*.5*sin(a)],e=[x+r*cos(a),y,z+r*sin(a)];bough(gumTrunk,0xf2e6d2,...F,...m,.17);bough(gumTrunk,0xe6d8c2,...m,...e,.11)
   // long narrow leaves that rise and then bend down, sharp at the end
   for(let j=0;j<15;j++){let t=j/15,b=j*2.39996,l=.78+.16*hash(i,j),up=.95-1.5*(1-t)**1.4,c=cos(b),q=sin(b),Y=gnd(x,z)+y,P=(f,o,v)=>[e[0]+c*f*l-q*o,Y+v*l,e[2]+q*f*l+c*o],mid=[.5,.5*up+.12],end=[1-.25*max(0,up),.8*up-.12],col=tone([0x71875f,0x5f7750,0x83996c][(i+j)%3])
    for(let w of [1,-1]){face('trim',[P(.03,-.05,0),P(.03,.05,0),P(mid[0],.04,mid[1]),P(mid[0],-.04,mid[1])],[-c*up*w,w,-q*up*w],col,13);face('trim',[P(mid[0],-.04,mid[1]),P(mid[0],.04,mid[1]),P(end[0],.004,end[1]),P(end[0],-.004,end[1])],[c*w*.3,w,q*w*.3],col,13)}}}},
 // a cage of steel round a young tree
 cage(s,d){let [x,z]=place(s,d),g=gnd(x,z);for(let i=0;i<8;i++){let a=i*PI/4,X=x+.32*cos(a),Z=z+.32*sin(a),b=a+PI/4;bar([X,g-.05,Z],[X,g+1.55,Z],.025,0x50565a);for(let y of [.12,.85,1.5])bar([X,g+y,Z],[x+.32*cos(b),g+y,z+.32*sin(b)],.03,0x50565a)}},
 // three stakes round a sapling, tied together
 stakes(s,d){let [x,z]=place(s,d),g=gnd(x,z);for(let i=0;i<4;i++){let a=i*PI/2+.6,b=a+PI/2,X=x+.42*cos(a),Z=z+.42*sin(a);bar([X,g-.1,Z],[x+.36*cos(a),g+1.75,z+.36*sin(a)],.06,0xb99c72);bar([x+.38*cos(a),g+1.55,z+.38*sin(a)],[x+.38*cos(b),g+1.55,z+.38*sin(b)],.05,0xb99c72)}},
 // a grey post with what is on it: [height, width, how high, colour, words, their colour] for a plate, [height, radius, 'no entry', 'no turn' or 'parking'] for a round sign. s1, d1: a point the signs look at
 post(s,d,h,s1,d1,plates=[],col=0x8f9698){let [x,z]=place(s,d),[u,v]=place(s1,d1),l=hypot(u-x,v-z),f=grid(x,z,-(v-z)/l,(u-x)/l),Y=gnd(x,z),W=wallOn(f,2,a=>a,Y);if((u-x)*W.n[0]+(v-z)*W.n[2]<0){f=grid(x,z,(v-z)/l,-(u-x)/l);W=wallOn(f,2,a=>a,Y)}
  level(Y);W.column(0,0,h,.04,tone(col));for(let [y,w,a,c,words,ink] of plates){
   if(typeof a==='string'){W.disc(0,y,w,0x9a9d9e,-.065);W.disc(0,y,w,a==='no entry'?0xb7302a:0xb7302a,.06);if(a==='no entry')W.box(-w*.68,w*.68,y-w*.17,y+w*.17,.075,0xe9e7e2,{from:.065});else if(a==='no turn'){W.disc(0,y,w*.8,0xe9e7e2,.07);W.box(-w*.3,-w*.16,y-w*.45,y+w*.2,.08,0x20262c,{from:.07});W.box(-w*.3,w*.25,y+w*.1,y+w*.24,.08,0x20262c,{from:.07});W.shape([[w*.2,y+w*.4],[w*.2,y-w*.06],[w*.52,y+w*.17]],0x20262c,.08);W.shape([[-w*.62,y+w*.5],[-w*.5,y+w*.62],[w*.62,y-w*.5],[w*.5,y-w*.62]],0xb7302a,.09)}else{W.disc(0,y,w*.8,0xe9e7e2,.07);W.text('P',0,y,w*1.1,w*1.3,0x20262c,.08)};continue}
   W.box(-w/2,w/2,y-a/2,y+a/2,.07,tone(c),{from:.045,type:13});if(words)W.sign(words,0,y,w*.86,a*.6,ink??0xe9e7e2,.08)}},
 // a white board on two posts that shows drivers the way, from one post to the other; it is read from the side of s1, d1
 board2(s0,d0,s1,d1,y0,y1,words,look,col=0xe6e7e3){let a=place(s0,d0),b=place(s1,d1),[X,Z]=place(...look),W=between(a,b,[a[0]+b[0]-X,a[1]+b[1]-Z],max(gnd(...a),gnd(...b))),l=hypot(b[0]-a[0],b[1]-a[1]);level(W.Y)
  for(let t of [l*.12,l*.88])W.column(t,0,y1,.045,0x8f9698);W.box(-.12,l+.12,y0,y1,.07,tone(col),{from:.045,type:13});W.box(-.12,l+.12,y0,y1,.045,0x6e7476,{from:.03,type:13});for(let [q,y,w,h] of words||[])W.sign(q,l/2,y,w,h,0x1d2226,.08)},
 // a folding board in front of a shop
 aframe(s,d,s1,d1,col=0x23272a,rim=0xc9a03a){let [x,z]=place(s,d),[u,v]=place(s1,d1),l=hypot(u-x,v-z),f=grid(x,z,-(v-z)/l,(u-x)/l);level(gnd(x,z));for(let k of [-1,1]){let P=(a,y,o)=>at3(f,a,k*(.27*(1-y/1.05)+.02+o),y);for(let [w,c,o] of [[.34,rim,0],[.28,col,.012]]){let y0=w===.34?.04:.12,y1=w===.34?1.05:.98;for(let j of [1,-1])face('trim',[P(-w,y0,o),P(w,y0,o),P(w,y1,o),P(-w,y1,o)],[...ahead(f,k*j)].map((q,i)=>i===1?.25*j:q),j>0?c:0x6b5a45,13)}}
  stop_(x,z,.3)},
 // the white hut on wheels of a security company
 hut(s,d){let [x,z]=place(s,d),[u,v]=place(s+1,d),f=grid(x,z,u-x,v-z),W=tone(0xdfe1e0);level(gnd(x,z));box_('trim',f,0,0,.42,1.5,2,2.1,W,13);box_('trim',f,0,0,2.42,1.6,.06,2.2,W);for(let k of [-1,1]){box_('trim',f,k*.755,0,.62,.012,.14,2.1,0x27479a);box_('trim',f,k*.755,0,.8,.012,.07,2.1,0xb8392f);box_('trim',f,k*.755,0,1.4,.014,.62,.9,0x2b3136);box_('trim',f,0,k*1.055,.62,1.5,.14,.012,0x27479a);box_('trim',f,0,k*1.055,1.45,.55,.62,.014,0x2b3136);box_('trim',f,k*.72,0,.06,.16,.56,.56,0x1b1d1f)}
  box_('trim',f,0,-1.5,.36,.08,.06,.95,0x3a3d40);stop_(...f.at(0,-.35),.78,...f.at(0,.35))}})

// ---------------------------------------------------------------- what grows in Arderne Gardens and along them
const hang_=(x,y,z,a,up,l,c)=>{shape(fan,c,x,y,z,1,1,1);let m=batches.get(fan).at(-1)[0];dummy.position.set(x,y,z);dummy.scale.set(l,l,l);dummy.rotation.set(0,a,up,'YZX');dummy.updateMatrix();m.copy(dummy.matrix)}
// a bush clipped into a smooth cushion, from [x, z] to [u, v] and `wide` across, as closed as a wall but round at its ends and on top
C.cushion=([x,z],[u,v],wide,high,col=0x587430)=>{
 let l=hypot(u-x,v-z),mx=(x+u)/2,mz=(z+v)/2,f=grid(mx,mz,(u-x)/l,(v-z)/l),A=l/2,B=wide/2,r=min(A,B)*.96,k=hash(x,z)*9,n=4
 let ring=(sink,y)=>[0,1,2,3].flatMap(q=>Array.from({length:n+1},(_,i)=>{let t=(q+i/n)*PI/2,c=cos(t),s=sin(t),a=[1,-1,-1,1][q]*(A-r)+(r-sink*r)*c,b=[1,1,-1,-1][q]*(B-r)+(r-sink*r)*s,w=1+.045*sin(a*1.9+k)+.035*sin(b*2.7+a*.8+k);return [f.at(a,b),y*high*(y>.1?w:1),[c,s]]}))
 let P=q=>[q[0][0],gnd(...q[0])+q[1],q[0][1]],rows=[[.09,-.15],[0,.36],[.05,.64],[.19,.85],[.46,.97],[.82,1]].map(q=>ring(...q))
 for(let j=1;j<rows.length;j++)for(let i=0;i<rows[0].length;i++){let e=(i+1)%rows[0].length,[a,b,c,d]=[rows[j-1][i],rows[j-1][e],rows[j][e],rows[j][i]];if(hypot(a[0][0]-b[0][0],a[0][1]-b[0][1])<.01)continue
  let up=[.05,.12,.45,1.2,3][j-1],[p,q]=[(a[2][0]+b[2][0])/2,(a[2][1]+b[2][1])/2];face('trim',[a,b,c,d].map(P),[f.ux*p-f.uz*q,up,f.uz*p+f.ux*q],col,18)}
 face('trim',rows.at(-1).map(P),[0,1,0],col,18)
 for(let i=0,m=Math.ceil((l+wide)*wide*.75);i<m;i++){let j=1+Math.floor(hash(i,k)*4),q=rows[j][Math.floor(hash(k,i)*rows[0].length)],w=.42+.3*hash(i,j),[X,Z]=q[0];shape(shrub,new T.Color([0xb4ca70,0x9db85e,0xc4d684][i%3]).multiplyScalar(1.25),X-(X-mx)*.05,q[1]-.12,Z-(Z-mz)*.05,w*1.25,w*.85,w*1.25,0,i*2.4)}
 let e=max(0,A-B);furniture.push([...f.at(-e,0),...f.at(e,0),B*.92,false])}
C.grow={
 // a tall fan palm keeps its dead leaves for years: they hang down the trunk like a skirt from under a broad head, down to y0
 skirt(x,z,y0,h){let n=Math.ceil((h-1.6-y0)/.62)
  for(let i=0;i<n;i++)for(let k=0;k<6;k++){let q=hash(i+x,k+z),t=(i+.5*q)/n,l=1.05+.75*t*t+.3*hash(k,i+x);hang_(x,y0+l*.95+(h-1.4-y0-l)*t,z,k*1.05+i*.7+q,-1.42+.42*t*t+.22*q,l,new T.Color(1.62,1.02,2).multiplyScalar(.6+.5*hash(k,i+z)))}
  for(let i=0;i<30;i++){let t=i/29;hang_(x,h-.5+.5*t,z,i*2.39996,-.95+2.15*t+.2*hash(i,x),2.5+.5*hash(i,z),new T.Color(.96,1,.9).multiplyScalar(.66+.4*t))}},
 // wild date palms: a clump of thin stems that lean out from one foot, each with a head of long arching leaves
 dates(x,z){
  let [s]=C.along(x,z),[u,v]=C.spot(s+1,0),[o,e]=C.spot(s,0),D=[u-o,v-e]
  for(let [i,[a,b,h]] of [[1.4,.3,12.6],[-3,.6,10.6],[-4.8,-.7,8.6],[6.2,.5,9.8],[8.4,-.6,7.2],[3.6,1.4,11.2],[-1.2,-1,11.6]].entries()){
   let X=x+D[0]*a-D[1]*b,Z=z+D[1]*a+D[0]*b,f=[x+D[0]*a*.12+.35*cos(i*2.1),z+D[1]*a*.12+.35*sin(i*2.1)],m=[x+D[0]*a*.45,h*.58,z+D[1]*a*.45];bough(gumTrunk,0xb39b7a,f[0],-.2,f[1],...m,.3);bough(gumTrunk,0xa88f6e,...m,X,h,Z,.25);treeFoot(...f,.15,[[f[0],0,f[1],.15],[...m,.13]])
   for(let j=0;j<15;j++){let t=(j+.5)/15,l=2.5+.9*sin(t*PI)+.4*hash(i,j);shape(palmBlade,new T.Color(t<.3?0xe6bf78:0xf6e7a0).multiplyScalar(.74+.34*t),X,h-.1+.3*t,Z,1,1,1);let q=batches.get(palmBlade).at(-1)[0];dummy.position.set(X,h-.1+.3*t,Z);dummy.scale.set(l,l*.8,1.15+.3*hash(j,i));dummy.rotation.set(.3*hash(j+i,3)-.15,j*2.4+i,2*t-1.05,'YZX');dummy.updateMatrix();q.copy(dummy.matrix)}}},
 // Canary date palm: a short thick trunk under a great round head of arching leaves
 phoenix(x,z,h,w){let t=max(1.2,h-w*.42),R=w*.5,k=hash(x,z)*6,slim=w<6;shape(stem,0xffffff,x,t/2,z,slim?.42:.85,t,slim?.42:.85,0,k);treeFoot(x,z,slim?.2:.42,[[x,0,z,slim?.2:.42],[x,t,z,slim?.2:.4]]);for(let j=0;j<3;j++)rock(0x6a5a39,x,t-.5+j*.24,z,slim?.8:1.7,1,slim?.8:1.7,j)
  let n=slim?22:40;for(let j=0;j<n;j++){let q=(j+hash(j,k))/n,l=R*(1.02+.32*sin(q*PI)),a=j*2.39996+k,y=t+.1+.5*q;shape(palmBlade,new T.Color(q<.12?0xb0a068:0xdfe8cc).multiplyScalar(.6+.42*q),x,y,z,1,1,1);let m=batches.get(palmBlade).at(-1)[0];dummy.position.set(x,y,z);dummy.scale.set(l,l*.7,1.1+R*.12);dummy.rotation.set(.35*hash(j,3+k)-.17,a,2*q-.8,'YZX');dummy.updateMatrix();m.copy(dummy.matrix)}},
 // fever trees: smooth limbs of a pale yellow-green that fork low down, lean far out and carry a flat, thin haze of leaves that the sky shows through
 fever(x,z,h,w){
  let k=hash(x,z)*6.28,n=4+(hash(z,x)>.5),low=1+.9*hash(x+1,z),foot=.44,bark=i=>new T.Color(0xc9c68c).multiplyScalar(1.5+.4*hash(i,k)),leaf=(i,j)=>new T.Color(1.9,1.72,.86).multiplyScalar(.8+.4*hash(i,j+k)),ways=[]
  let haze=(X,y,Z,s,i,j)=>shape(gumLeaf,leaf(i,j),X,y,Z,s,s*.3,s,0,i*2.4+j)
  bough(gumTrunk,bark(0),x,-.25,z,x+.12*cos(k),low,z+.12*sin(k),foot)
  for(let i=0;i<n;i++){
   let a=k+i*2*PI/n+.5*(hash(i,k)-.5),r=w*(.36+.1*hash(k,i)),at=(t,o=0)=>[x+(r*t)*cos(a+o),z+(r*t)*sin(a+o)],m=at(.42),e=at(.86,.12),ym=h*(.4+.06*hash(i,x)),ye=h*(.68+.08*hash(x,i))
   bough(gumTrunk,bark(i+1),x+.1*cos(a),low-.25,z+.1*sin(a),m[0],ym,m[1],foot*.62);bough(gumTrunk,bark(i+2),m[0],ym-.08,m[1],e[0],ye,e[1],foot*.42);ways.push([[m[0],ym,m[1],.12],[e[0],ye,e[1],.09]])
   for(let j=0;j<5;j++){let from=j<2?[m[0],ym,m[1]]:[e[0],ye,e[1]],b=a+[-.95,.9,-.7,.05,.75][j]+.3*(hash(i,j)-.5),l=w*(j<2?.24:.17)*(.85+.4*hash(j,i)),tip=[from[0]+l*cos(b),j<2?h*(.7+.1*hash(i+j,z)):h*(.84+.13*hash(j,i+z)),from[2]+l*sin(b)],q=[(from[0]+tip[0])/2,(from[1]+tip[1])/2-.15,(from[2]+tip[2])/2]
    bough(gumTrunk,bark(i+j),...from,...tip,foot*.2);for(let c of [-.8,.8]){let u=[q[0]+l*.5*cos(b+c),q[1]+h*.09,q[2]+l*.5*sin(b+c)];bough(gumTrunk,bark(j),...q,...u,foot*.12);if((i+j+(c>0))%2)haze(u[0],u[1]+.15,u[2],w*.13,i+j,c)}
    haze(tip[0],tip[1],tip[2],w*(.13+.07*hash(i,j)),i,j);haze(tip[0]+.1*w*cos(b+2),tip[1]+.3,tip[2]+.1*w*sin(b+2),w*.1,j,i);for(let c of [-.7,0,.7])bough(gumTrunk,bark(i+c),...tip,tip[0]+.09*w*cos(b+c),tip[1]+h*.045,tip[2]+.09*w*sin(b+c),foot*.07)}}
  treeFoot(x,z,.26,[[x,0,z,.24],[x,low,z,.2]],ways)},
 // giant bamboo: a thicket of thin canes with a haze of small leaves
 cane(x,z,h,w){
  for(let i=0;i<13;i++){let a=i*2.4,r=w*(.1+.17*hash(i,x)),f=w*(.07+.12*hash(x,i)),t=h*(.72+.26*hash(z,i));bough(gumTrunk,new T.Color(0xb3a372).multiplyScalar(.75+.4*hash(i,z)),x+f*cos(a),-.2,z+f*sin(a),x+r*cos(a),t,z+r*sin(a),.13)}
  for(let i=0;i<13;i++){let a=i*2.4+1,t=(i+.5)/13,r=w*(.1+.2*hash(i,z))*(1-.55*t);shape(gumLeaf,new T.Color(1.02,1,.62).multiplyScalar(.7+.35*hash(x,i)),x+r*cos(a),h*(.16+.8*t),z+r*sin(a),w*(.72-.36*t),h*.24,w*(.72-.36*t),0,a)}}}
C.tools={tone,front,highest,text,letters,post,quoins,slope,here,wall,side,between,shell,shrink,band,rect,lines,stroke,oval,soffit,skyline,snack,board,step,place,stop_,between2,cloth} // for city/claremont-south.js
}
