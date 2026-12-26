// The buildings round the harbour of the V&A Waterfront: the Victoria & Alfred Hotel, Union Castle, Quay 4, the old Port
// Captain's office, Time Out Market, the Clock Tower side, the Cape Grace, the One&Only and the flats along the marina.
// Outlines come from the map. Storeys, colours, roofs and windows were read by eye off street and aerial pictures from 2015 to
// 2026, which were only looked at. Heights are estimates. Names are plain lettering, never logos.
// Most windows are painted by the wall shader, so a wall is one flat piece. The mouldings, posts and corner stones go into
// 'trim', which is only drawn close by.
(()=>{
const {grid,at3,ahead,face,box_,turned,hip,opening,flat,around,strip,ledge,mass,bays,cornice,gable,words,level}=CITY.mason
const WHITE=0xf1f0ea,SLATE=0x4d555c,SHEET=0xa4a7a6

// a grid through the middle of an outline, with a along its long side; and half its length and width
function frame(p){let r=snug(p),{dx,dz,w,d}=r;if(d>w)[dx,dz,w,d]=[dz,-dx,d,w];if(dx<0){dx=-dx;dz=-dz}return {...grid(r.x,r.z,dx,dz),w:w/2,d:d/2,p}}
const start=p=>{let f=frame(p);level(gnd(...f.at(0,0)));return f}
// walls all round. bands: [from, to, colour, type, window, storey height]; window is [bay, share of it, sill, head]
function walls(p,bands,foot=0x8c867c){around(p,(x,z,l,nx,nz)=>{strip('shell',x,z,l,nx,nz,-3,bands[0][0],foot)
 for(let [y0,y1,colour,type=8,win,fh=y1-y0] of bands){let plain=!win||l<2;strip('shell',x,z,l,nx,nz,y0,y1,colour,plain?type===1||type===3||type===4?8:type:type,plain?undefined:win,.3,fh)}})}
const trims=(p,list)=>around(p,(x,z,l,nx,nz)=>{for(let [y,h,d,colour] of list)ledge(x,z,l,nx,nz,y,h,d,colour)})
// upright strips between the windows, one for each bay
const piers=(p,step,y0,y1,w,d,colour,min=6)=>around(p,(x,z,l,nx,nz)=>{if(l<min)return;let n=Math.round(l/step);for(let i=0;i<=n;i++){let t=(i/n-.5)*(l-w);block(store('trim',x,z),x+t*nz+nx*d/2,z-t*nx+nz*d/2,LEVEL+y0,y1-y0,w,d,nx,nz,C3(colour),8,.3,false)}})
// blocks of stone up the corners, long and short in turn
function quoins(p,y0,y1,colour,h=.55){around(p,(x,z,l,nx,nz)=>{if(l<4)return;for(let s of [-1,1])for(let y=y0,k=0;y<y1-.2;y+=h,k++){let w=k%2?.95:.6,t=s*(l/2-w/2+.06);block(store('trim',x,z),x+t*nz+nx*.05,z-t*nx+nz*.05,LEVEL+y,Math.min(h-.05,y1-y),w,.14,nx,nz,C3(colour),8,.3,false)}})}
let LEVEL=0;const open=p=>{let f=start(p);LEVEL=gnd(...f.at(0,0));return f}
// a sloping roof on posts along one side: from a0 to a1, on the wall at b, d deep, towards s
function veranda(f,a0,a1,b,s,d,y0,y1,colour,post=WHITE,step=4.2,kind='shell'){
 let up=ahead(f,s*(y1-y0));up[1]=d;face(kind,[at3(f,a0,b,y1),at3(f,a1,b,y1),at3(f,a1,b+s*d,y0),at3(f,a0,b+s*d,y0)],up,colour,21);face('trim',[at3(f,a0,b,y1-.08),at3(f,a1,b,y1-.08),at3(f,a1,b+s*d,y0-.08),at3(f,a0,b+s*d,y0-.08)],up.map(v=>-v),WHITE)
 box_('trim',f,(a0+a1)/2,b+s*(d-.08),y0-.28,a1-a0,.24,.14,post);if(step)for(let n=Math.max(1,Math.round((a1-a0)/step)),i=0;i<=n;i++)box_('trim',f,a0+.1+(a1-a0-.2)*i/n,b+s*(d-.12),-.2,.15,y0,.15,post)}
// a square iron bar between two places of a grid, each [a, b, height]
function bar(f,p,q,w,colour){let P=at3(f,...p),Q=at3(f,...q),d=unit(Q.map((v,i)=>v-P[i])),s=unit(cross(d,Math.abs(d[1])>.95?[f.ux,0,f.uz]:[0,1,0])),t=cross(s,d),o=(e,i,j)=>e.map((v,k)=>v+(s[k]*i+t[k]*j)*w/2)
 for(let [i,j,k,l] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])face('trim',[o(P,i,j),o(Q,i,j),o(Q,k,l),o(P,k,l)],s.map((v,m)=>v*(i+k)+t[m]*(j+l)),colour)}
// a gabled roof with its ridge along the longer side, and the wall colour in the gables
const gabled=(f,a0,a1,b0,b1,y,h,colour,wall,type=21)=>hip(f,a0,a1,b0,b1,y,h,colour,type,0,0,wall)
const caption=(text,f,a,b,s,y,w,h,ink,back)=>{let [x,z]=f.at(a,b);words(text,grid(x,z,s<0?f.ux:-f.ux,s<0?f.uz:-f.uz),0,y,w,h,ink,back)}

// ---------------------------------------------------------------- round the harbour square
function alfredHotel(p){ // the 1904 coal store: three storeys, white piers over pale grey, a low sheet roof, verandas on both sides
 let f=open(p),H=11,GREY=0xbcbfbd
 walls(p,[[0,3.7,0xd9d8d0,3,[5.3,.8,.35,2.9],3.7],[3.7,H,GREY,1,[5.3,.5,1.05,2.75],3.65]])
 piers(p,5.3,3.6,H,1.05,.32,WHITE);trims(p,[[H-.35,.5,.45,WHITE],[7.15,.22,.2,WHITE]])
 flat(p,H-.05,SHEET);gabled(f,-44.8,45.2,-12.2,15.4,H,3.5,SHEET,GREY)
 for(let [b,s] of [[-15.7,-1],[15.5,1]])veranda(f,s<0?-9.6:-44.5,44.8,b,s,3.6,3.2,4.3,0x8d9395)
 veranda(f,-44.8,-10,-12.3,-1,3,3.2,4.3,0x8d9395)
 // the segments of an arch over each window
 for(let [b,s] of [[-12.3,-1],[15.4,1]])for(let i=0;i<17;i++)for(let y of [6.55,10.2])box_('trim',f,-42.1+i*5.29,b+s*(i>6&&s<0?3.5:.05),y,2.9,.22,.2,WHITE)
 caption('VICTORIA & ALFRED HOTEL',f,18,-15.75,-1,9.9,17,.9,'#4a5560')}
function alfredMall(p){ // the entrance block at the end of the hotel
 let f=open(p),H=10.4;walls(p,[[0,4.4,0xe5e4dd,3,[4.4,.7,.3,3.2],4.4],[4.4,H,WHITE,8]]);trims(p,[[H-.5,.5,.4,WHITE],[4.6,.3,.25,WHITE]])
 flat(p,H-.05,0x9c9f9e);hip(f,-5.5,11.8,-8.8,8.8,H,2.2,SHEET,21);box_('shell',f,3,0,H+1.2,3,3.4,3,0xdfe7e4,19);hip(f,1.2,4.8,-1.8,1.8,H+4.6,1.1,SHEET,21)
 around(p,(x,z,l,nx,nz)=>{if(l<8)return;opening(x,z,6.3,3.4,2.4,nx,nz,WHITE,{glass:false,dark:0x9aa3a5});let g=grid(x,z,-nz,nx);veranda(g,-l/2-.5,l/2+.5,0,-1,3.6,3.3,4.6,0x8d9395,0x3c5a7a)})}
function unionCastle(p){ // 1919, painted blue: white corner stones and cornice, a base of sandstone, a black canopy, and trellis on the roof terrace
 let f=open(p),H=9.6,BLUE=0x7490aa,IRON=0x2b2f32
 walls(p,[[0,1.15,0xc7aa78,18],[1.15,5,BLUE,4,[5.2,.27,.15,3.1],3.85],[5,H,BLUE,4,[5.2,.27,1,3.6],4.6]])
 trims(p,[[H,.55,.55,WHITE],[H+.55,.95,.1,BLUE],[H+1.5,.2,.3,WHITE],[1.05,.14,.1,0xd8c090]]);quoins(p,1.15,H,WHITE)
 flat(p,H+.5,0xa39b8c)
 around(p,(x,z,l,nx,nz)=>{let g=grid(x,z,-nz,nx)
  veranda(g,-l/2+3,l/2-3,0,-1,2.7,4,4.5,0x33383b,IRON,0,'trim');// iron brackets hold it up: a bar on the wall, one under the sheets, a curved strut between them and a small ring in the corner
  for(let i=0;i<=8;i++){let a=(i/8-.5)*(l-7),arc=t=>[a,-.1-1.75*(1-Math.cos(t*PI/2)),2.75+1.2*Math.sin(t*PI/2)],ring=t=>[a,-.36+.17*Math.cos(t*PI/4),3.72+.17*Math.sin(t*PI/4)]
   bar(g,[a,-.07,2.6],[a,-.07,4.32],.08,IRON);bar(g,[a,-.05,4.24],[a,-2.55,3.98],.07,IRON);for(let k=0;k<5;k++)bar(g,arc(k/5),arc((k+1)/5),.06,IRON);for(let k=0;k<8;k++)bar(g,ring(k),ring(k+1),.03,IRON)}
  // the white centrepiece with its broken pediment
  for(let s of [-1,1])box_('trim',g,s*2.5,-.15,1.15,.9,H-1,.4,WHITE);box_('shell',g,0,.1,H+.5,5.8,1.9,.7,BLUE);box_('trim',g,0,.05,H+2.4,6.4,.35,1,WHITE);for(let s of [-1,1])box_('trim',g,s*1.7,.05,H+2.75,1.5,.6,.8,WHITE)
  let [X,Z]=g.at(0,-.1);opening(X,Z,5.7,1.5,3.1,nx,nz,WHITE,{bar:0x5b2f2a})})
 for(let [a,b,w,d] of [[0,-15.4,34,2.6],[0,15.4,34,2.6],[-17,0,2.6,28.2],[17,0,2.6,28.2]]){box_('shell',f,a,b,H+3.6,w,.16,d,0x5d6a72,21);for(let s of [-1,0,1])box_('trim',f,a+(w>d?s*w*.46:0),b+(w>d?0:s*d*.46),H+.5,.14,3.1,.14,0x5d6a72)}}
function harbourHouse(p){ // red brick with tall shop windows under two dark roofs that stand far out over the square
 let f=open(p),H=6.8,RED=0x8a4338;walls(p,[[0,.5,0x8f8a80,8],[.5,H-1.4,RED,20],[H-1.4,H,0x74342b,8]])
 around(p,(x,z,l,nx,nz)=>bays({x,z,l,nx,nz},Math.round(l/9),(X,Z,i)=>opening(X,Z,.6,i%2?6.6:4.6,4.5,nx,nz,0xb9bcb8,{round:false,nxw:i%2?4:3,nyw:3,bar:0xb9bcb8,rim:.1}),1))
 for(let b of [-7.2,7.2])gabled(f,-17.9,18,b-7.4,b+7.4,H-.02,3.2,0x454c52,0x5c646a)
 veranda(f,-19,19,14.1,1,3.4,5.2,6.7,0x8f8d88,RED,0,'shell');veranda(f,-19,19,-13.4,-1,2.6,5.4,6.7,0x8f8d88,RED,0,'shell')
 for(let i=0;i<=6;i++)box_('trim',f,-18+i*6,14.3,0,.45,H-1.2,.5,0x74342b)
 let e=grid(...f.at(-17.7,0),f.uz,-f.ux);veranda(e,-13.6,14,.9,-1,4.4,5,6.7,0x8f8d88,RED,0,'shell');for(let i=0;i<=4;i++)box_('trim',e,-13+i*6.5,.2,0,.5,H-1,.8,0x74342b)
 caption('CAPE UNION MART',e,0,-.6,-1,5,8,.8,'#d8463a','#23272a')}
function quayFour(p){ // the tavern: red walls and red sheet roofs, with white decks over the water
 let f=open(p),H=5.6,RED=0x8f463a;walls(p,[[0,.6,0x8f8a80,8],[.6,H,RED,3,[4.2,.62,.5,3.4],5]]);trims(p,[[H-.3,.3,.3,WHITE]]);flat(p,H-.05,0x7d3d33)
 for(let b of [-9.6,.2])gabled(f,-19.8,b<0?8:19.8,b-5,b+5,H,3.1,0x9a463a,RED);gabled(f,-19.8,19.8,5.2,18.5,H,3.4,0x9a463a,RED)
 for(let y of [0,3.3]){box_('trim',f,-5.8,-20.4,y+.1,26.8,.2,4.6,0xcfcac0);strip('rail',...f.at(-5.8,-22.6),26.8,f.uz,-f.ux,y+.3,y+1.3,WHITE,17)}for(let i=0;i<=6;i++)box_('trim',f,-19+i*4.4,-22.4,-1.4,.18,7.9,.18,WHITE);veranda(f,-19.3,7.6,-18.1,-1,4.8,6,7,0xe8e6df,WHITE,0)
 caption('QUAY FOUR',f,-5,-18.2,-1,H+2.1,8,1.1,'#f4f2ea','#7d241b')}
function portCaptain(p){ // the old Port Captain's office of 1904, now the African Trading Port: grey-blue with white trim and two curly gables on each side
 let f=open(p),H=11.3,BLUE=0x8d979d,FOOT=0xa9b2b4
 walls(p,[[0,.8,FOOT,18],[.8,H,BLUE,4,[3.65,.33,.95,2.75],3.5]]);trims(p,[[H-.25,.45,.45,WHITE],[4.05,.2,.2,WHITE]]);quoins(p,.8,H-.3,WHITE);flat(p,H,SLATE)
 hip(f,-14.4,14.4,-5.8,5.8,H,4.6,0x707c84,11)
 for(let s of [-1,1])for(let a of [-8.4,8.4]){let [x,z]=f.at(a,s*6.05),g=grid(x,z,s<0?f.ux:-f.ux,s<0?f.uz:-f.uz)
  for(let [w,y0,y1] of [[7,H,H+1.5],[5.2,H+1.5,H+2.8],[3,H+2.8,H+3.8],[1.5,H+3.8,H+4.9]]){box_('shell',g,0,.35,y0,w,y1-y0,.7,BLUE);box_('trim',g,0,.3,y1-.12,w+.35,.2,.9,WHITE)}
  for(let t of [-3.2,3.2])box_('trim',g,t,.3,H,.45,2.3,.8,WHITE);{let [X,Z]=g.at(0,0);opening(X,Z,H+1.1,1.5,1.5,-f.uz*s,f.ux*s,WHITE)}
  hip(g,-3.2,3.2,.5,6.5,H,3.4,0x707c84,11,0,0,BLUE)}
 for(let a of [-3,3])box_('trim',f,a,0,H+3.6,1.1,2.2,.8,BLUE)
 caption('AFRICAN TRADING PORT',f,0,6.02,1,4.6,9,.5,'#f1f0ea')}
function denAnker(p){let f=open(p);walls(p,[[0,.9,WHITE,8],[.9,3.5,0xcfd8d6,19,[3,1,.06,.3]]]);trims(p,[[3.4,.4,.3,WHITE]]);hip(f,-14.6,14.6,-6.1,6.1,3.7,2.1,0x8d999f,21)
 for(let i=0;i<5;i++)for(let s of [-1,1]){let [x,z]=f.at(-12+i*6,s*9.2);if(roadAt(x,z)[0]<1)continue;turned('trim',x,z,[[.05,0],[.05,3.4]],6,0x9a9d9c);turned('trim',x,z,[[2.9,2.5],[.05,3.9]],4,0xe9e4d6,8,PI/4+Math.atan2(f.uz,f.ux))}}
function pier(p){ // the two-storey restaurants on the jetty side: pale green, white decks above
 let f=open(p),H=7,GREEN=0xb9cbc3;walls(p,[[0,3.5,WHITE,3,[3.4,.74,.3,2.9],3.5],[3.5,H,GREEN,4,[3.4,.45,.8,2.7],3.5]]);trims(p,[[H-.2,.35,.35,WHITE],[3.4,.25,1.3,WHITE]]);piers(p,3.4,0,H,.3,.18,WHITE);flat(p,H,SHEET)
 hip(f,-20.6,8,-18,-7.9,H,2.6,SHEET,21);hip(f,7,20.7,-10.5,18.4,H,2.8,SHEET,21);around(p,(x,z,l,nx,nz)=>{if(l>8)strip('rail',x+nx*1.25,z+nz*1.25,l,nx,nz,3.65,4.65,WHITE,17)})}
// The same shed on an outline that gets narrower towards one end: walls, roof and windows follow the outline, because a
// straight roof would stand out over the road
function narrowShed(p){
 open(p);let H=5.2,TOP=8.1,WALL=0xcdcac6,mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],up=(q,y)=>[q[0],LEVEL+y,q[1]],long=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
 let [a,b,c,d]=long(p[0],p[1])<long(p[1],p[2])?p:[p[1],p[2],p[3],p[0]],r0=mid(a,b),r1=mid(c,d),m=mid(r0,r1),off=(q,from)=>[q[0]-from[0],0,q[1]-from[1]] // a to b and c to d are the ends
 walls(p,[[0,H,WALL,8]]);trims(p,[[H-.35,.35,.22,WALL]])
 for(let [u,v,w,x] of [[b,c,r1,r0],[d,a,r0,r1]]){let out=off(mid(u,v),m);out[1]=9;let q=[up(u,H),up(v,H),up(w,TOP),up(x,TOP)];face('shell',q,out,0xd9dbd9,21);face('shell',q,out.map(t=>-t),WALL)}
 for(let [u,v,w] of [[a,b,r0],[c,d,r1]]){let out=off(w,m);face('shell',[up(u,H),up(v,H),up(w,TOP)],out,WALL)}
 around(p,(x,z,l,nx,nz)=>{let end=l<15,n=end?1:Math.floor(l/9);for(let i=0;i<n;i++){let t=((i+.5)/n-.5)*l,X=x+t*nz-nx*.02,Z=z-t*nx-nz*.02;if(end)opening(X,Z,.05,Math.min(4.4,l-1.6),3.9,nx,nz,WHITE,{round:false,nxw:4,nyw:3,bar:WHITE,rim:.14});else opening(X,Z,.4,3,3.2,nx,nz,WHITE,{round:false,nxw:3,nyw:2,bar:WHITE,rim:.1})}})}
function shopShed(p){ // the long pale grey sheds beside Union Castle, with a gable at each end
 let f=open(p),H=5.2,RISE=2.9,WALL=0xcdcac6,ROOF=0xd9dbd9,line=p.map(q=>f.back(...q));walls(p,[[0,H,WALL,8]]);trims(p,[[H-.35,.35,.22,WALL]])
 // none of them is a true rectangle: wherever the outline steps, another stretch of roof begins
 let cuts=[];for(let [a] of [...line].sort((u,v)=>u[0]-v[0]))if(!cuts.length||a-cuts.at(-1)>1.5)cuts.push(a)
 let wide=a=>{let b=[];line.forEach((u,i)=>{let v=line[(i+1)%line.length];if((u[0]>a)!==(v[0]>a))b.push(u[1]+(v[1]-u[1])*(a-u[0])/(v[0]-u[0]))});return [Math.min(...b),Math.max(...b)]}
 for(let i=1;i<cuts.length;i++){let ends=[cuts[i-1],cuts[i]].map((a,k)=>{let [b0,b1]=wide(a+(k?-1.2:1.2));return {a,b0,b1,m:(b0+b1)/2}}),[u,v]=ends
  for(let s of [-1,1]){let e=o=>(s<0?o.b0:o.b1)+s*.2,out=ahead(f,s*RISE);out[1]=(u.b1-u.b0)/2;face('shell',[at3(f,u.a,e(u),H),at3(f,v.a,e(v),H),at3(f,v.a,v.m,H+RISE),at3(f,u.a,u.m,H+RISE)],out,ROOF,21)}
  for(let [o,s] of [[u,-1],[v,1]]){let side=[f.ux*s,0,f.uz*s];face('shell',[at3(f,o.a,o.b0-.2,H-.02),at3(f,o.a,o.b1+.2,H-.02),at3(f,o.a,o.m,H+RISE)],side,WALL);if(o.a===cuts[0]||o.a===cuts.at(-1))opening(...f.at(o.a,o.m),H+.6,1,1,side[0],side[2],WALL,{glass:false,dark:0x6d5e50})}}
 // a stone pier at each outer corner, a tall window in the end walls and a row of them along the sides
 p.forEach((c,i)=>{let to=q=>{let l=hypot(q[0]-c[0],q[1]-c[1]);return [(q[0]-c[0])/l,(q[1]-c[1])/l]},u=to(p.at(i-1)),v=to(p[(i+1)%p.length]),q=[c[0]+.3*(u[0]+v[0]),c[1]+.3*(u[1]+v[1])];if(inside(...q,p))box_('trim',f,...f.back(...q),-.6,1.1,H+1.1,1.1,0xd8d5d1)})
 around(p,(x,z,l,nx,nz)=>{if(l<6.5)return;if(Math.abs(nx*f.ux+nz*f.uz)>.7)opening(x,z,.05,Math.min(4.4,l-3),3.9,nx,nz,WHITE,{round:false,nxw:4,nyw:3,bar:WHITE,rim:.14});else bays({x,z,l,nx,nz},Math.max(1,Math.floor((l-2)/4.2)),(X,Z)=>opening(X,Z,.4,3,3.2,nx,nz,WHITE,{round:false,nxw:3,nyw:2,bar:WHITE,rim:.1}))})}
const stoneShed=(H,roofs,wall=0x8d765f,roof=0x3f454b)=>p=>{let f=open(p);walls(p,[[0,H,wall,18]]);flat(p,H,roof);trims(p,[[H-.2,.25,.3,0x5d5850]])
 for(let [a0,a1,b0,b1,h] of roofs?roofs(f):[[-f.w,f.w,-f.d,0,3],[-f.w,f.w,0,f.d,3]])gabled(f,a0,a1,b0,b1,H,h,roof,wall,11)
 around(p,(x,z,l,nx,nz)=>{if(l>7)bays({x,z,l,nx,nz},Math.round(l/5.2),(X,Z,i)=>opening(X,Z,i%3===1?.1:1.2,i%3===1?2.4:1.6,i%3===1?3.2:2.1,nx,nz,0xc9bda6,{bar:0x3c5a52,nxw:3}))})}
const redShed=p=>{let f=open(p),H=6.6;walls(p,[[0,H,0x8e4036,20,,H]]);gabled(f,-f.w-.2,f.w+.2,-f.d-.2,f.d+.2,H,3.2,0xe4e5e1,0x8e4036);trims(p,[[H-.3,.3,.3,WHITE]]);piers(p,5,0,H-.3,.7,.25,0x92302a)
 around(p,(x,z,l,nx,nz)=>{if(l>9)bays({x,z,l,nx,nz},Math.round(l/5),(X,Z)=>opening(X,Z,1.3,2.4,3.3,nx,nz,0xe4dfd2,{nxw:3,nyw:4}))})}
function pavilion(p){ // white and glass, three floors, rounded towards the mall
 let f=open(p),H=11.4;walls(p,[[0,3.8,0xe9e8e3,3,[6.2,.8,.4,3.2],3.8],[3.8,H-.6,0xe9ebea,3,[6.2,.9,.35,3.3],3.5],[H-.6,H+.5,WHITE,8]]);trims(p,[[3.6,.35,.5,WHITE],[7.2,.3,.3,WHITE],[H+.2,.35,.9,WHITE]]);piers(p,6.2,0,H,.4,.28,WHITE)
 flat(p,H,0xd5d6d2);mass(f,-28,26,-8,14,H,H+2.6,0xcfd6d6,{type:19,win:[14,1,.05,.3],top:0xdcdcd8});for(let i=0;i<8;i++)box_('trim',f,-25+i*6.6,3,H+2.7,5.4,.12,14,0x26303f)}
function lawnGarage(p){let f=open(p),H=5;walls(p,[[0,H,0x8c8478,18]]);trims(p,[[H,.9,.12,0xa59c8e]]);flat(p,H,0x66873f)}
const ridge=(wall=0xefede5,n=2)=>p=>{let f=open(p),H=n*3.4;walls(p,[[0,H,wall,4,[3.3,.4,.85,2.6],3.4]]);trims(p,[[H-.15,.3,.4,WHITE]]);flat(p,H,0x98a2a6);hip(f,-f.w-.3,f.w+.3,-f.d-.3,f.d+.3,H+.1,Math.min(3.2,f.d*.42),0x97a3a8,21)}
const solarShed=p=>{let f=open(p),H=5;walls(p,[[0,H,WHITE,3,[5,.6,.5,3.2],5]]);flat(p,H,0xe6e6e2);for(let i=0;i<4;i++)box_('trim',f,-f.w+3.5+i*(f.w*2-7)/3,0,H+.1,4,.12,f.d*1.4,0x26303f)}

// ---------------------------------------------------------------- the Clock Tower side
function clockCentre(p){ // sand-coloured shops behind white steel verandas, with a glass drum at the way in
 let f=open(p),H=12,SAND=0xccb78e;walls(p,[[0,4,0xc4ae84,3,[5.4,.8,.2,3.2],4],[4,H-.3,SAND,3,[5.4,.7,.3,2.9],4],[H-.3,H+.6,0xd9d6cd,8]]);flat(p,H,0x8f9290)
 around(p,(x,z,l,nx,nz)=>{if(l<12)return;let g=grid(x,z,-nz,nx);for(let y of [3.9,7.9,11.9])box_('trim',g,0,-1.5,y,l-.4,.22,3,WHITE);for(let y of [4.1,8.1])strip('rail',...g.at(0,-2.95),l-.5,nx,nz,y,y+1.05,WHITE,17);for(let n=Math.round(l/5.4),i=0;i<=n;i++)box_('trim',g,(i/n-.5)*(l-.8),-2.8,-.2,.28,12.2,.28,WHITE)})
 {let [x,z]=f.at(-5,3);turned('shell',x,z,[[12.5,H],[12.5,H+1.6],[4,H+2.6],[4,H+3.2],[.1,H+4]],24,[0xd9d6cd,0x9da09f,0xd9d6cd,0x9da09f])}
 {let [x,z]=f.at(-45,-3);turned('shell',x,z,[[6.4,0],[6.4,4.2]],20,0xb8c6c4,19);turned('shell',x,z,[[6.4,4.2],[6.4,12.6]],20,0x86a3ac,19);turned('trim',x,z,[[7,12.6],[7,13],[.1,13.4]],20,WHITE)}
 box_('shell',f,24,2,H,20,2.4,26,0x9ea1a0);for(let i=0;i<4;i++)box_('trim',f,40,-8+i*8,H+.3,8,.12,6.4,0x26303f)}
function nedbank(p){ // honey sandstone, five floors of deep windows under a broad flat eave, and a glass drum above the square
 // It stands on the slope: the square to the south lies R above the quay, so on that side the doors do too.
 let f=open(p),R=3,H=21.4+R,STONE=0xc2b397,B=4.6+R;walls(p,[[0,B,0xb7a37f,18],[B,H-3.4,STONE,1,[4.2,.4,.9,2.75],3.35],[H-3.4,H,0x5d6266,3,[4.2,.9,.3,2.9],3.4]])
 trims(p,[[B-.2,.4,.35,0xddcdab],[H-3.5,.45,.7,0xddcdab],[H,.55,1.7,0xd6c4a0]]);flat(p,H+.45,0xc9a883)
 around(p,(x,z,l,nx,nz)=>{if(l>9)bays({x,z,l,nx,nz},Math.round(l/8.4),(X,Z)=>{let y=Math.max(...[-2.6,0,2.6].map(t=>gnd(X+nx*.6+t*nz,Z+nz*.6-t*nx)));opening(X,Z,y+.1,4.6,B-1-y,nx,nz,STONE,{round:false,glass:y>1,nxw:4,nyw:2,bar:0x3a3d3e,dark:0x25292c})})})
 // the rounded front over the terrace: a tall opening between every two piers
 around(p,(x,z,l,nx,nz)=>{if(nz>.5&&l>1.8&&l<9)opening(x,z,R+.12,l-.75,4,nx,nz,STONE,{round:false,nxw:1,nyw:3,bar:0x3a3d3e,rim:.2})})
 for(let [a,b,w,d] of [[-20,-8,16,12],[14,2,22,14],[44,8,12,8]]){box_('shell',f,a,b,H+.45,w,2.6,d,0xd9d6cc);box_('trim',f,a,b,H+3,w+.8,.25,d+.8,0xc2bfb6)}
 {let [x,z]=f.at(-52,-10);turned('shell',x,z,[[7,H-7],[7,H+3.6]],20,0x7d939b,19);turned('trim',x,z,[[8.4,H+3.6],[8.4,H+4.1],[.1,H+4.4]],20,0xd6c4a0)}}
// the dust house of the grain elevator: a bare concrete tower with tall flat panels let into it, a black door towards the
// square and two cowls on the roof. Its funnel, pipe and bridge are in city/silo.js
function dustHouse(p){
 let f=open(p),H=15,RAW=0x8f8472,DARK=0x7d7262,BLACK=0x1d2022;walls(p,[[0,H,RAW,8]]);flat(p,H,0x6b665c);trims(p,[[H-.1,.18,.22,0xaba08a]])
 around(p,(x,z,l,nx,nz)=>{let g=grid(x,z,-nz,nx),side=l>6
  // the panels are let in between flat piers
  for(let [y0,y1] of [[.3,3.6],[4.3,7.8],[8.6,14.1]])for(let s of side?[-1,1]:[0]){let w=side?l/2-.75:l-1.1;if(side&&nx<0&&y0<1)continue;strip('trim',...g.at(s*(l/4-.05),-.03),w,nx,nz,y0,y1,DARK,8);box_('trim',g,s*(l/4-.05),-.05,y1,w+.1,.14,.12,0xaba08a)}
  if(side&&nx<0){box_('trim',g,2,-.2,0,2.5,3.05,.5,BLACK);opening(...g.at(2,-.47),.03,1.8,2.5,nx,nz,BLACK,{round:false,nxw:2,nyw:1,bar:BLACK,rim:.06});opening(...g.at(-1.6,-.02),1,1.5,1.7,nx,nz,BLACK,{round:false,nxw:3,nyw:3,bar:BLACK,rim:.08})}
  if(side&&nx>0)for(let y of [5,7.6,10.2])opening(...g.at(3,-.02),y,.8,1.5,nx,nz,0x8b7c66,{round:false,nxw:2,nyw:2,bar:BLACK,rim:.06})})
 for(let [a,b] of [[1.4,1],[-1.6,-1]]){let [x,z]=f.at(a,b);turned('trim',x,z,[[.32,H],[.32,H+.7],[.55,H+.8],[.55,H+1.05],[.25,H+1.35],[.02,H+1.4]],12,BLACK)}}
const deckShops=(H,sign)=>p=>{let f=open(p);walls(p,[[0,H,0xdfe5e4,19,[8,2,.05,.3]]]);trims(p,[[H-.1,.35,2.6,WHITE],[H/2-.1,.3,.5,WHITE]]);flat(p,H+.1,0xe4e4df);around(p,(x,z,l,nx,nz)=>{if(l>8){let g=grid(x,z,-nz,nx);for(let i=0;i<=4;i++)box_('trim',g,(i/4-.5)*(l-.6),-2.4,-.2,.22,H+.1,.22,WHITE);if(sign&&l>15)caption(sign,g,0,-.05,-1,H-1.1,9,.7,'#2f6a73')}})}
function gateway(p){ // the Nelson Mandela Gateway: dark grey, with tall glass
 let f=open(p),H=9;walls(p,[[0,H-1.6,0x7f8e93,19,[12,3,.05,.3]],[H-1.6,H+.4,0x565c60,8]]);trims(p,[[H+.2,.3,.6,0x6b7175],[-.2,.5,.3,0x565c60]]);flat(p,H,0x74797b);piers(p,6,0,H-1.6,.5,.35,0x565c60);around(p,(x,z,l,nx,nz)=>{if(l>20)caption('NELSON MANDELA GATEWAY',grid(x,z,-nz,nx),0,-.1,-1,H-.7,13,.75,'#eceae4')})}
function siloOne(p){ // dark glass between pale stone ends, with a garden on the roof
 let f=open(p),H=22;walls(p,[[0,4,0x4d565b,19,[10,1,.05,.3]],[4,H,0x5c7480,19,[12,5,.04,.3]]]);trims(p,[[3.8,.4,.4,0xd8d3c6],[H-.2,.8,.4,0xd8d3c6]]);flat(p,H,0x8a9b6b)
 around(p,(x,z,l,nx,nz)=>{if(l>15&&l<22)strip('shell',x+nx*.12,z+nz*.12,l,nx,nz,4,H,0xc9c8c0,3,[3.1,.62,.5,3.05],.3,3.6)});box_('shell',f,22,-8,H,26,3,30,0x3d454b);for(let i=0;i<5;i++)box_('trim',f,12+i*5,-8,H+2.98,4.4,.26,27,0x26303f)}

// ---------------------------------------------------------------- the marina
function capeGrace(p){ // brick between cream ends and a cream ground floor of arches, under a slate mansard with dormers; a round terrace towards the bridge
 let f=open(p),CREAM=0xe4d9c0,BRICK_=0x935d49,A0=-44,A1=68.8,B=11.3
 walls(p,[[0,4.8,CREAM,8]]);trims(p,[[4.6,.4,.4,0xefe7d3]]);flat(p,4.8,0xcdbb9b)
 around(p,(x,z,l,nx,nz)=>{if(l>20)bays({x,z,l,nx,nz},Math.round(l/4.4),(X,Z)=>opening(X,Z,.15,2.5,3.6,nx,nz,0xefe7d3,{nxw:3,nyw:4,bar:0x54646a}))})
 // three floors, then a cream one under the slates
 for(let [a0,a1,colour,type,win] of [[A0,A0+14,CREAM,2,[4.6,.7,.1,2.5]],[A0+14,A1-14,BRICK_,4,[3.6,.4,.6,2.55]],[A1-14,A1,CREAM,2,[4.6,.7,.1,2.5]]])mass(f,a0,a1,-B,B,4.8,15,colour,{type,win,fh:3.4,top:null,sides:a0===A0?[0,1,2]:a1===A1?[0,1,3]:[0,1]})
 let q=[[A0,-B],[A1,-B],[A1,B],[A0,B]].map(v=>f.at(...v));trims(q,[[14.7,.5,.6,0xefe7d3],[8.1,.2,.18,0xefe7d3],[11.5,.2,.18,0xefe7d3]])
 for(let s of [-1,1])for(let i=0,n=24;i<n;i++)box_('trim',f,A0+15.8+i*(A1-A0-31.6)/(n-1),s*(B+.06),4.9,.7,9.8,.16,0xefe7d3)
 // the slates lean back to a flat top
 let P=(a,b,k,y)=>at3(f,a+(a<0?k:-k),b+(b<0?k:-k),y),S=0x565f69,Y1=18.6,K=1.9
 for(let s of [-1,1])face('shell',[P(A0,s*B,0,15.2),P(A1,s*B,0,15.2),P(A1,s*B,K,Y1),P(A0,s*B,K,Y1)],[-f.uz*s,.5,f.ux*s],S,11)
 for(let [a,s] of [[A0,-1],[A1,1]])face('shell',[P(a,-B,0,15.2),P(a,B,0,15.2),P(a,B,K,Y1),P(a,-B,K,Y1)],[f.ux*s,.5,f.uz*s],S,11)
 flat([[A0+K,-B+K],[A1-K,-B+K],[A1-K,B-K],[A0+K,B-K]].map(v=>f.at(...v)),Y1,0x98a493)
 for(let s of [-1,1])for(let i=0;i<14;i++){let a=A0+5+i*(A1-A0-10)/13,b=s*(B-.75);box_('shell',f,a,b,15.2,2,2.3,1.5,CREAM);let [x,z]=f.at(a,s*(B+.02));opening(x,z,15.5,1.2,1.8,-f.uz*s,f.ux*s,0xefe7d3);hip(f,a-1.2,a+1.2,b-1,b+1,17.5,.7,S,11)}
 for(let s of [-1,1])for(let e of [A0+7,A1-7])for(let y of [4.9,8.3,11.7]){box_('trim',f,e,s*(B+.7),y-.1,11,.2,1.4,0xefe7d3);strip('rail',...f.at(e,s*(B+1.35)),11,-f.uz*s,f.ux*s,y+.1,y+1.1,0x59646a,17)}
 strip('rail',...f.at(-56,-B),14,f.uz,-f.ux,4.9,5.9,WHITE,17);strip('rail',...f.at(-56,B),14,-f.uz,f.ux,4.9,5.9,WHITE,17);box_('shell',f,-50,0,4.8,11,3.2,15,0x7d939b,19);box_('trim',f,-50,0,8,13,.3,17,CREAM)
 caption('CAPE GRACE',f,12,-B-.1,-1,14.1,9,.9,'#6b4a35')}
const wharfShed=(wall,roof,H,type=21)=>p=>{let f=open(p);walls(p,[[0,H,wall,type]]);gabled(f,-f.w-.3,f.w+.3,-f.d-.3,f.d+.3,H,2.7,roof,wall);for(let s of [-1,1])box_('trim',f,s*f.w,0,.1,.12,4.2,4.6,0x5f6b70)}

// Buildings that keep the game's own way of building, with their real storeys and colours: far cheaper than a model
const flats={look:'late',brick:false,flat:true,kind:3,bay:4.4,frac:.82,dark:1,shops:false,top:.6}
const MARINA={...flats,floors:6,wall:0xe3d6ba,trim:0xf0e8d6,rails:'glass',whole:false,reach:1.9}
const DRESS=[
 [2908,-816,{...flats,floors:7,high:3.4,wall:0xccb88c,trim:0xe9dcc0,bay:5,frac:.6,rails:'rail',whole:true,reach:1.7,top:1}], // One&Only
 ...[[2822,-732,6],[2847,-672,5],[2866,-642,6],[2893,-617,6],[2932,-589,6],[2970,-584,6],[3009,-594,6],[3049,-602,7],[3088,-613,5],[3134,-617,6],[3186,-606,6],[3162,-674,6],[3225,-671,6],[3281,-677,7],[3113,-671,7],[3051,-690,7],[3005,-749,7],[3037,-710,6],[3233,-596,5],[3273,-601,6],[3315,-578,6],[3339,-538,6]].map(([x,z,n],i)=>[x,z,{...MARINA,floors:n,wall:[0xcbb78e,0xc4ab82,0xd2c4a2][i%3]}]),
 ...[[2876,-728],[2926,-737],[2944,-731],[2959,-717],[2973,-704],[2989,-686],[2957,-688],[2913,-685],[2930,-669],[2958,-664],[2978,-662]].map(([x,z],i)=>[x,z,{look:'house',floors:2,wall:0xcdb287,roof:0x8d7f6d,brick:false,rails:false,shops:false,bay:3,frac:.5}]), // the hotel's island
 ...[[3388,-570,3],[3367,-660,2],[3399,-629,2],[3381,-674,2],[3387,-655,2],[3410,-602,2],[3420,-580,2],[3324,-710,3]].map(([x,z,n])=>[x,z,{look:'flats',floors:n,wall:0xa3664c,brick:true,trim:0xe9e2d2,roof:0x7f868a,rails:false,shops:false,bay:3.2,frac:.5}]),
 [3585,-799,{...flats,floors:8,wall:0x9d9c96,trim:0xd8d5cc,rails:'glass',whole:true,reach:1.6}],[3550,-768,{...flats,floors:8,wall:0x8f8f8a,trim:0xd8d5cc,rails:'glass',whole:true,reach:1.6}],
 [3015,-1033,{...flats,floors:4,wall:0xe6e2d6,trim:0xf0eee6,rails:'rail',whole:false,reach:1.3}],[2992,-1074,{...flats,floors:4,wall:0xe6e2d6,trim:0xf0eee6,rails:'rail',whole:false,reach:1.3}]]

const MODELS=[ // the middle of the outline as the map has it, storeys and colour from afar, and what draws it
 [3244,-1086,3,0xc9cbc8,alfredHotel],[3307,-1110,3,WHITE,alfredMall],[3243,-1155,3,0x6f91b4,unionCastle],[3269,-1206,2,0x7b3a30,harbourHouse],[3284,-1169,2,0xa8402f,quayFour],
 [3377,-1092,4,0x8d979d,portCaptain],[3350,-1085,1,WHITE,denAnker],[3331,-1138,2,0xb9cbc3,pier],[3213,-1139,2,0xcdcac6,shopShed],[3204,-1175,2,0xcdcac6,shopShed],
 [3149,-1044,2,0x8d765f,stoneShed(7.4,()=>[[-19,-2.7,-14.5,17.5,5],[-2.7,24.4,-17.5,17.5,6]])],[3172,-1216,2,0x8d765f,stoneShed(4.8)],[3149,-1214,1,0xc6b69a,narrowShed],[3148,-1271,2,0xa9382d,redShed],[3134,-1295,2,0xa9382d,redShed],
 [3055,-1271,3,0xe9e8e3,pavilion],[3123,-1188,2,0x8c8478,lawnGarage],[3081,-1063,2,WHITE,solarShed],
 ...[[3066,-1146],[3088,-1183],[3107,-1157],[3055,-1118],[3095,-1117],[3102,-1124],[3140,-1121],[3121,-1093],[3141,-1094],[3157,-1104]].map(([x,z])=>[x,z,2,0xefede5,ridge()]),
 [3468,-992,3,0xd6b673,clockCentre],[3419,-933,6,0xcbb68f,nedbank],[3487,-865,5,0x9d9382,dustHouse],[3463,-1058,3,0x565c60,gateway],[3417,-1021,2,0xe4e4df,deckShops(5)],[3422,-1002,2,0xe4e4df,deckShops(8,'CLOCK TOWER')],[3504,-909,7,0x5c7480,siloOne],
 [3265,-836,5,0xb9603f,capeGrace],[3367,-901,2,0xb4c2c9,wharfShed(0xb4c2c9,0xa9bcc6,6)],[3395,-866,2,0xd8d6ce,wharfShed(0xd8d6ce,0x4a4550,6,8)],[3208,-937,2,0xcfc3ab,ridge(0xcfc3ab)]]

// ---------------------------------------------------------------- the terrace between Nedbank and the Silo District
// The Clock Tower side lies about 3 m above the square of the Silo Hotel. Curved steps in three flights join them, with a
// zigzag ramp between hedges beside them, and the passage beside Nedbank slopes down to the quay at its far end. Lines and
// the number of steps come from aerial pictures: steps and ramp are rings round one centre. city/silo.js draws all of it;
// the heights stand here because the squares near it need them first.
{
 // F is the grid of the Silo Hotel: a runs east along it, b south. The flights beside the wall lie straight on that grid
 const F=grid(3479.1,-856.4,.9949,-.1011),TOP=3.1,RISE=TOP/22,TREAD=.365,LOOP=4,FLIGHTS=[[0,7],[7,7],[14,8]]
 const C=[3509,-851.5],R=43.9,WEST=-28.7,SOUTH=-2.15,NARROW=.95,END=32.7,DEPTH=2*LOOP+7*TREAD,[CA,CB]=F.back(...C)
 // the ramp: where each leg begins, and how many steps high it lies at the stairs and at the turn. What is left between two
 // legs is a wall or a bed. MOUTH: where the landings end, TURN: where the legs turn, WALL: both sides of the wall behind that
 const LEGS=[[-1.05,0,3.5,1.05],[.85,7,3.5,1.4],[2.95,7,10.5,1.3],[4.8,14,10.5,1.45],[7,14,18,1.27],[8.85,22,18,1.1]],BACK=10.75,MOUTH=35,TURN=46,WALL=[48.4,50.1]
 // a spot on the rings: t degrees round from due west, d behind the lowest step
 const spot=(t,d)=>[C[0]-(R+d)*Math.cos(t*Math.PI/180),C[1]-(R+d)*Math.sin(t*Math.PI/180)]
 // the edge that lies d behind the lowest step: straight from the wall, then round the square
 const front=(d,n=14)=>{let b=SOUTH-NARROW*d,[x,z]=F.at(CA-Math.sqrt((R+d)**2-(b-CB)**2),b),t=Math.atan2(C[1]-z,C[0]-x)*180/Math.PI;return [F.at(WEST,b),...Array.from({length:n+1},(_,i)=>spot(t+(END-t)*i/n,d))]}
 const arc=(d,t0,t1,n=5)=>Array.from({length:n+1},(_,i)=>spot(t0+(t1-t0)*i/n,d))
 const outline=[[3427.2,-883.9],[3430.2,-884.1],[3432.2,-882.5],[3434.4,-881.6],[3436.8,-881.5],[3439.4,-882.3],[3441.3,-883.6],[3442.6,-885.3],[3444.9,-885.5],[3441.1,-926],[3440.2,-938],[3454.8,-938],[3455.8,-936],[3463.7,-940.3],[3465.6,-937.9],[3482,-946.5],[3482,-934.5],[3463.6,-924.5],[3463.9,-923.9],[3455.6,-919.5],[3462.2,-906.1],[3458,-906.1],[3459.1,-891.2],[3476.4,-900.7],[3483.3,-888.8],
  spot(WALL[1],-1.2),spot(WALL[1],BACK),...arc(BACK,WALL[0],MOUTH),spot(MOUTH,LEGS[5][0]),spot(END,LEGS[5][0]),...front(DEPTH).reverse(),F.at(WEST,-2.3),F.at(-38.7,-2.3),[3439.7,-856.7],[3427.2,-881.1]]
 const level=(x,z)=>TOP*clamp((z+938)/44,0,1)*(x>3464&&z<-901?clamp((3482-x)/18,0,1):1)
 const height=(x,z)=>{
  let r=hypot(x-C[0],z-C[1])-R,t=Math.atan2(C[1]-z,C[0]-x)*180/Math.PI
  if(t>END&&t<WALL[0]&&r<BACK){ // on the ramp
   let k=5;while(k>=0&&r<LEGS[k][0])k--;if(k<0)return NaN
   return RISE*(LEGS[k][1]+(LEGS[k][2]-LEGS[k][1])*clamp((t-MOUTH)/(TURN-MOUTH),0,1))}
  let [a,b]=F.back(x,z),d=Math.min(r,(SOUTH-b)/NARROW)
  if(a>WEST&&t<=END&&d<DEPTH){if(d<0)return NaN;let k=Math.floor(d/LOOP),e=(d-k*LOOP)/TREAD,[from,n]=FLIGHTS[k];return RISE*(from+(e<n-1?e:n))}
  return inside(x,z,outline)?level(x,z):NaN};
 (CITY.shelves??=[]).push([3427,3483.4,-946.6,-854.5,height]);CITY.siloSteps={F,TOP,RISE,TREAD,LOOP,FLIGHTS,C,R,WEST,SOUTH,NARROW,END,DEPTH,LEGS,BACK,MOUTH,TURN,WALL,spot,front,arc,outline,level}}
// [x, z, kind, height, width] and [x, z, turn, height, length of the arm], from aerial pictures, the lamps where their shadows begin
CITY.siloTrees=[[3508,-887.6,5,5.2],[3515,-887.5,5,5.2],[3521.6,-886.2,5,5],[3527,-883.5,5,5.3],[3532.7,-880,5,5],[3537,-875.5,5,5.2],
 [3548.3,-867,5,5.6],[3553.9,-868.7,5,5],[3549,-861,5,5],[3555.3,-856.2,5,4.8],[3552.9,-826.8,5,4.6],[3512.6,-811.5,5,4.4],[3509,-804.6,5,4],[3519,-805,5,4.6],[3532,-818.4,5,4.6],[3540.5,-818.6,5,4.8],[3450,-784.2,5,6],
 [3411.6,-829.6,5,4],[3414.7,-831.2,5,4],[3414.3,-824.9,5,4.2],[3418,-826,5,4],[3416.7,-820.2,5,4],[3420.4,-821.8,5,4.2],[3419.6,-815.3,5,4],[3423.8,-816.4,5,4.2],[3422.5,-810.7,5,4],[3426,-811.7,5,4]]
CITY.siloPots=[[3445.8,-924.9],[3446.3,-915.9],[3447.1,-907.4],[3447.9,-898.9],[3448.3,-891.4]]
CITY.siloLamps=[[3469.8,-863.9,-2.2],[3473.8,-872.4,-2.2],[3479.5,-879.9,-2.2],[3460.6,-849.1,1.67],[3461.8,-836.5,1.67],[3463.5,-823.3,1.67],[3464.3,-811.3,1.67],[3489.2,-801.1,-2.8],[3531.5,-804.7,-2.8],[3547.6,-813.7,-2.5],[3555.8,-823.4,-2.2]].map(q=>[...q,4.8,1.1,false,true])

CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='waterfront')return
 let near=(x,z)=>{let best=null,far=7;for(let b of data.B){if(b[5]==='roof'||b.draw)continue;let n=b[2].length,d=hypot(b[2].reduce((s,q)=>s+q[0],0)/n-x,b[2].reduce((s,q)=>s+q[1],0)/n-z);if(d<far){far=d;best=b}}return best}
 for(let [x,z,floors,paint,draw] of MODELS){let b=near(x,z);if(b&&!b.front){b[0]=floors;b.paint=paint;b.draw=()=>draw(b[2])}}
 for(let [x,z,front] of DRESS){let b=near(x,z);if(!b)continue;b.front=front;b[0]=front.floors;b.wall=front.wall;b.paint=front.wall;if(front.roof!==undefined)b.roof=front.roof}
 // the row of trees beside Nedbank stands on the terrace, not on the flat ground below. The map knows only some of them
 if(Math.floor(3447/500)===i&&Math.floor(-905/500)===j){data.trees=(data.trees||[]).filter(([x,z])=>!(gnd(x,z)>.3&&x>3435&&x<3485&&z<-855&&z>-945));(data.local??=[]).push([3447,-908,40,()=>{
  for(let [x,z] of CITY.siloPots){let had=new Map([...batches].map(([g,a])=>[g,a.length]));streetTree(x,z,6.5,4.4);for(let [g,a] of batches)for(let k=had.get(g)||0;k<a.length;k++)a[k][0].elements[13]+=gnd(x,z)+.4}}])}
 for(let q of CITY.siloTrees)if(Math.floor(q[0]/500)===i&&Math.floor(q[1]/500)===j)(data.trees??=[]).push(q)
 for(let q of CITY.siloLamps)if(Math.floor(q[0]/500)===i&&Math.floor(q[1]/500)===j)(data.lamps??=[]).push(q)
 // palms in front of the hotel
 let f=grid(3258.3,-1086.7,.883,-.469);for(let k=0;k<6;k++){let [x,z]=f.at(-6+k*9.6,-24);if(Math.floor(x/500)===i&&Math.floor(z/500)===j)(data.trees??=[]).push([Math.round(x*10)/10,Math.round(z*10)/10,1,9])}
 // the red brick tower with the time ball on Portswood Ridge
 if(Math.floor(3172/500)===i&&Math.floor(-1112/500)===j)(data.local??=[]).push([3172,-1112,14,()=>{let g=grid(3172,-1112,.79,-.61);level(gnd(3172,-1112));box_('trim',g,0,0,-3,4.6,12,4.6,0x96604b,20);for(let [a,b,u,v] of [[-2,-2,2,-2],[2,-2,2,2],[2,2,-2,2],[-2,2,-2,-2]])furniture.push([...g.at(a,b),...g.at(u,v),.3,false]);for(let y of [3.4,7.6])box_('trim',g,0,0,y,4.9,.3,4.9,0xc98a68);for(let [a,b,n] of [[0,-2.32,-1],[0,2.32,1]]){let [x,z]=g.at(a,b);opening(x,z,4.6,1.2,2.2,-g.uz*n,g.ux*n,0xc98a68)}turned('trim',3172,-1112,[[3.7,9],[3.7,9.2],[.2,10.8]],4,0x8a5140,8,PI/4+Math.atan2(g.uz,g.ux));turned('trim',3172,-1112,[[.09,10.6],[.09,15]],6,WHITE);turned('trim',3172,-1112,[[.1,12],[.8,12.4],[.8,13],[.1,13.4]],10,0xb3322b)}])})
})()
