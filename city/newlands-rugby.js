'use strict' // keeps the names of the functions below out of the game's own
// Newlands Stadium, the old rugby ground, as it stood empty in September 2026: the Railway Stand to the west, the Danie Craven
// Stand to the south, the Grandstand with its roof trusses to the east, the Jan Pickard Stand with the screen to the north,
// and a worn field without posts. The outline is OpenStreetMap's. Decks, suites, roofs, gates and colours were read off aerial
// pictures, Wikimedia Commons and Street View, which were only looked at. The heights of the decks and roofs were worked out
// from several of those pictures at once and are right to about half a metre, the rows between them to a metre or two. No
// sponsor's name is copied in. The streets round it are in city/newlands-rugby-outside.js and city/newlands-rugby-kelvin.js.
// Loaded after city/newlands-cricket.js, whose tools for stands it uses, and city/rails.js, and before the page makes its ground.
{
const {face,own,picture,seatTexture,kind,up,down}=CITY.standKit
const Y=14.2,CREAM=0xece7da,WHITE=0xefeee9,CONCRETE=0xa7a49b,GREY=0x8b8982,SOFFIT=0x8f826d,ROOF=0xd8cbb9,ROOF2=0xd9d4bb,BLUE=0x3568ad,DARK=0x22282c,TAN=0xc6b08c
// u runs north along the field and v east across it, in metres from its southwest corner
const U=[.4347,-.9006],F=[.9022,.4313],P=(u,v)=>[7654.6+u*U[0]+v*F[0],6086.2+u*U[1]+v*F[1]],LONG=131,WIDE=79.35
const dir=(a,b)=>[a*U[0]+b*F[0],0,a*U[1]+b*F[1]]
// a side of the field: t metres along it, d metres back from it. along and out are directions
const side=(at,along,out)=>{ // the drawn outline is not quite square, so out is taken at a right angle to along
 let a=dir(...along),o=dir(...out),l=Math.hypot(a[0],a[2]);a=a.map(v=>v/l);let n=[-a[2],0,a[0]];if(n[0]*o[0]+n[2]*o[2]<0)n=n.map(v=>-v)
 return {at,out:n,front:n.map(v=>-v),along:a,less:a.map(v=>-v)}}
const W=side((t,d)=>P(t,-d),[1,0],[0,-1]),S=side((t,d)=>P(-d,t),[0,1],[-1,0]),E=side((t,d)=>P(t,WIDE+d),[1,0],[0,1]),N=side((t,d)=>P(LONG+d,t),[0,1],[1,0])

// ---------------------------------------------------------------- the ground: level inside the stands
const within=(x,z,p)=>{let u=(x-7654.6)*U[0]+(z-6086.2)*U[1],v=(x-7654.6)*F[0]+(z-6086.2)*F[1];return u>p[0]&&u<p[1]&&v>p[2]&&v<p[3]}
for(let i=0;i<17;i++)for(let j=0;j<18;j++){let x=7610+14*i,z=5928+14*j;if(within(x,z,[-19,LONG+16,-15,WIDE+16]))CITY.heights.push([x,z,Y])}

// ---------------------------------------------------------------- drawing
const place=(R,t,d,y)=>{let [x,z]=R.at(t,d);return [x,Y+y,z]}
const shop=(R,t,d)=>store('shell',...R.at(t,d))
const wall=(s,R,a,b,d,y0,y1,col,out,type=8)=>face(s,[place(R,a,d,y0),place(R,b,d,y0),place(R,b,d,y1),place(R,a,d,y1)],col,out,type)
const flat=(s,R,a,b,d0,d1,y0,y1,col,out=up,type=8)=>face(s,[place(R,a,d0,y0),place(R,b,d0,y0),place(R,b,d1,y1),place(R,a,d1,y1)],col,out,type)
const end=(s,R,t,q,col,out,type=8)=>face(s,q.map(([d,y])=>place(R,t,d,y)),col,out,type) // across the stand
function bar(s,R,a,b,d0,d1,y0,y1,col,type=8){ // a box, y0 to y1 and d0 to d1
 wall(s,R,a,b,d0,y0,y1,col,R.front,type);wall(s,R,a,b,d1,y0,y1,col,R.out,type);flat(s,R,a,b,d0,d1,y1,y1,col,up,type);flat(s,R,a,b,d0,d1,y0,y0,col,down,type)
 for(let [t,o] of [[a,R.less],[b,R.along]])end(s,R,t,[[d0,y0],[d1,y0],[d1,y1],[d0,y1]],col,o,type)}
function glass(s,R,a,b,d,y0,y1,out,pane=1.7,col=0x2c3b46,frame=555){let l=b-a,h=y1-y0;face(s,[place(R,a,d,y0),place(R,b,d,y0),place(R,b,d,y1),place(R,a,d,y1)],col,out,22,[pane,.04,.05,0],[[0,0,l,h],[l,0,l,h],[l,h,l,h],[0,h,l,h]],[22,(Math.abs(a)*.37)%1,frame,0])}
function windows(s,R,a,b,d,y0,y1,col,win,fh,out=R.out,seed=.3){let [x,z]=R.at((a+b)/2,d);panel(s,x,z,Y+y0,Y+y1,b-a+.03,out[0],out[2],C3(col),win,[1,seed,0,.5],fh)}
// thin steel between two places [t,d,y]
function strut(s,R,p,q,w,col=0xd9dad2){let a=place(R,...p),b=place(R,...q),v=b.map((k,i)=>k-a[i]),flatways=Math.hypot(v[0],v[2])||1,n=[-v[2]/flatways*w/2,v[0]/flatways*w/2];if(flatways<.05)n=[w/2,0]
 for(let k of [-1,1])face(s,[[a[0]+k*n[0],a[1],a[2]+k*n[1]],[b[0]+k*n[0],b[1],b[2]+k*n[1]],[b[0]+k*n[0],b[1]+w,b[2]+k*n[1]],[a[0]+k*n[0],a[1]+w,a[2]+k*n[1]]],col,[k*n[0],0,k*n[1]])
 for(let k of [0,1])face(s,[[a[0]-n[0],a[1]+k*w,a[2]-n[1]],[b[0]-n[0],b[1]+k*w,b[2]-n[1]],[b[0]+n[0],b[1]+k*w,b[2]+n[1]],[a[0]+n[0],a[1]+k*w,a[2]+n[1]]],col,k?up:down)}

// ---------------------------------------------------------------- rows of seats: rows [from, to, colour]
const ROW=.85,AISLE=1.2
const blocks=T=>{if(T.aisles){let q=[T.a,...T.aisles,T.b];return q.slice(1).map((v,k)=>[q[k],v])}let n=Math.max(1,Math.round((T.b-T.a)/T.block)),w=(T.b-T.a)/n;return Array.from({length:n},(_,k)=>[T.a+k*w,T.a+(k+1)*w])}
const seatsOf=(T,r)=>(T.colours.find(c=>r<c[0])||T.colours.at(-1))[1]
// T.tread: how deep a row is. T.floor: the height of the floor behind the last row. T.bare: steps to stand on. T.step: half a step up to the first row
function tier(T){
 let {R,a,b,rows,rise,y0,d0,deck}=T,W0=T.tread??ROW,D=d0+rows*W0,top=y0+(rows-1)*rise,floor=T.floor??top,s=shop(R,(a+b)/2,d0+4)
 for(let r=0;r<rows;r++){let d=d0+r*W0,y=y0+r*rise
  flat(s,R,a,b,d,d+W0,y,y,CONCRETE)
  if(r<rows-1)for(let [p,q] of blocks(T)){
   wall(s,R,p+AISLE,q,d+W0,y,y+rise,T.bare?CONCRETE:C3(seatsOf(T,r)).lerp(C3(CONCRETE),.35),R.front);let h=y+rise/2,e=d+W0/2
   wall(s,R,p,p+AISLE,e,y,h,0xc9c7bd,R.front);flat(s,R,p,p+AISLE,e,d+W0,h,h,0xd0cec5);wall(s,R,p,p+AISLE,d+W0,h,y+rise,0xc9c7bd,R.front)
   for(let [t,o] of [[p,R.less],[p+AISLE,R.along]])end(s,R,t,[[e,y],[d+W0,y],[d+W0,h],[e,h]],0xc9c7bd,o)}}
 if(T.step)for(let [p] of blocks(T))bar(s,R,p,p+AISLE,d0-.45,d0,y0-T.step*2,y0-T.step,0xc9c7bd)
 let under=deck?y0-.7:-3,W1=T.rail??WHITE
 wall(s,R,a,b,d0,under,y0+(deck?1:0),deck?W1:CONCRETE,R.front);if(deck){wall(s,R,a,b,d0+.12,y0,y0+1,W1,R.out);flat(s,R,a,b,d0,d0+.12,y0+1,y0+1,W1);flat(s,R,a,b,d0,D,y0-.7,top-.7,SOFFIT,down)}
 for(let [t,o] of [[a,R.less],[b,R.along]]){end(s,R,t,[[d0,under],[D,deck?top-.7:under],[D,top+1],[d0,y0+1]],WHITE,o);end(s,R,t,[[d0,y0-.1],[D,top-.1],[D,top+1],[d0,y0+1]],WHITE,o.map(v=>-v))}
 if(!deck){wall(s,R,a,b,D,under,floor,CONCRETE,R.out);flat(s,R,a,b,d0,D,y0-rise-.05,top-.05,SOFFIT,down)}
 if(floor>top)wall(s,R,a,b,D,top,floor,CONCRETE,R.front)
 // the floor behind the last row goes on to the wall there, or people drop in behind the seats
 flat(s,R,a,b,D,T.back,floor,floor,CONCRETE,null);if(T.back-D>.3)for(let [t,o] of [[a,R.less],[b,R.along]])end(s,R,t,[[D,under],[T.back,under],[T.back,floor+1],[D,floor+1]],WHITE,null)}
function seats(T,from,to){
 let p=[],n=[],u=[],c=[],{R}=T,W0=T.tread??ROW,k0=W0/ROW,add=(q,N,v,col)=>{for(let k of [0,1,2,0,2,3]){p.push(...q[k]);n.push(...N);u.push(...v[k]);c.push(col.r,col.g,col.b)}}
 blocks(T).slice(from,to).forEach(([a,b],m)=>{for(let r=0;r<T.rows;r++){let y=T.y0+r*T.rise,d=T.d0+r*W0,x=a+AISLE+.1,z=b-.1,w=Math.round((z-x)/.5)/8,t=((m*3+r*5)%8)/8,col=C3(seatsOf(T,r)),Q=(k,e,h)=>place(R,k,d+e*k0,y+h)
  add([Q(x,.56,.38),Q(z,.56,.38),Q(z,.7,.82),Q(x,.7,.82)],[R.front[0]*.9,.43,R.front[2]*.9],[[t,.5],[t+w,.5],[t+w,1],[t,1]],col)
  add([Q(x,.16,.42),Q(z,.16,.42),Q(z,.56,.38),Q(x,.56,.38)],[0,1,0],[[t,.02],[t+w,.02],[t+w,.48],[t,.48]],col)}})
 own(p,n,u,c,{map:seatTexture().clone(),alphaTest:.5},{solid:false})}
const RED=0xa8544a,SLATE=0x3d4354,PALE=0xd6cbc6,ORANGE=0xb8553c,WINE=0x8f3f3a,PINK=0xc08a80,FADED=0x8f9aa6,NAVY=0x34456f
const TIERS={
 westLow:{R:W,back:10.7,floor:3.68,a:-5,b:127.5,aisles:[3,21.7,40.3,59.8,78,96,114.6],rows:8,rise:.36,y0:.8,d0:2.4,colours:[[99,WINE]]},
 westBack:{R:W,back:22.6,a:-5,b:127.5,aisles:[3,21.7,40.3,59.8,78,96,114.6],rows:13,rise:.36,y0:4.04,d0:10.7,step:.18,colours:[[99,WINE]]},
 westMid:{R:W,back:23.6,a:-12.6,b:135,block:13.4,rows:9,tread:.72,rise:.51,y0:9.6,d0:17,deck:true,colours:[[99,WINE]]},
 westTop:{R:W,back:30,a:-12.6,b:135,block:13.4,rows:7,tread:.9,rise:.65,y0:15,d0:23.5,deck:true,colours:[[99,WINE]]},
 southLow:{R:S,back:13.2,a:6.5,b:WIDE-1,block:12,rows:8,rise:.3,y0:.5,d0:6,bare:true},
 southMid:{R:S,back:28.3,a:-7,b:WIDE,block:12.3,rows:17,rise:.38,y0:4.7,d0:12.3,deck:true,colours:[[14,PALE],[99,WINE]]},
 southTop:{R:S,back:33.6,a:-7,b:WIDE,block:12.3,rows:5,tread:.8,rise:.5,y0:20.9,d0:29.3,deck:true,colours:[[99,FADED]]},
 eastLow:{R:E,back:12.8,floor:6.4,a:-5,b:127.5,block:11.9,rows:14,tread:.69,rise:.4,y0:.8,d0:1.65,colours:[[99,PINK]]},
 eastBack:{R:E,back:28.2,a:-5,b:127.5,block:11.9,rows:17,tread:.8,rise:.36,y0:6.76,d0:12.8,step:.18,colours:[[99,SLATE]]},
 eastSouth:{R:E,back:24,a:-13,b:36,block:12.2,rows:8,tread:.8,rise:.65,y0:16.2,d0:17.6,deck:true,colours:[[99,RED]]},
 eastTop:{R:E,back:28.2,a:36,b:90,block:13.5,rows:13,tread:.8,rise:.65,y0:16.2,d0:17.6,deck:true,colours:[[99,RED]]},
 eastNorth:{R:E,back:24,a:90,b:139,block:12.2,rows:8,tread:.8,rise:.65,y0:16.2,d0:17.6,deck:true,colours:[[99,RED]]},
 northSteps:{R:N,back:8.1,a:5,b:74,block:11.5,rows:8,tread:1.3,rise:.11,y0:.25,d0:-2.5,bare:true},
 northLow:{R:N,back:18.7,floor:5.9,a:5,b:74,block:11.5,rows:13,tread:.67,rise:.32,y0:1.7,d0:8.3,colours:[[99,ORANGE]]},
 northBack:{R:N,back:28.6,a:5,b:74,block:11.5,rows:11,tread:.9,rise:.48,y0:6.26,d0:18.7,step:.18,colours:[[99,ORANGE]]}}
// floors of suites one above the other: a rail, and glass behind it
function suites(R,a,b,d,y0,floors,fh,back=1.8,rail=0xc9ced6){
 let s=shop(R,(a+b)/2,d)
 for(let k=0;k<floors;k++){let y=y0+k*fh
  wall(s,R,a,b,d,y-.35,y+.95,rail,R.front);wall(s,R,a,b,d+.1,y,y+.95,rail,R.out);flat(s,R,a,b,d,d+.1,y+.95,y+.95,rail);flat(s,R,a,b,d+.1,d+back,y,y,CONCRETE);flat(s,R,a,b,d,d+back,y-.35,y-.35,SOFFIT,down)
  glass(s,R,a,b,d+back,y,y+fh-.35,R.front,1.9,0x26323f,455)
  for(let t=a+6;t<b-2;t+=6.1){end(s,R,t,[[d+.1,y],[d+back,y],[d+back,y+fh-.35],[d+.1,y+fh-.35]],0xb9bcbf,null)}}
 for(let [t,o] of [[a,R.less],[b,R.along]]){let q=[[d,y0-.35],[d+back,y0-.35],[d+back,y0+floors*fh-.35],[d,y0+floors*fh-.35]];end(s,R,t,q,WHITE,null)}}
// a sheet of roof with an edge and a ceiling: [d, y] at the front and at the back
function roof(R,a,b,[d0,y0],[d1,y1],col,thick=.7,edge=WHITE){
 let n=Math.ceil((b-a)/26);for(let k=0;k<n;k++){let p=a+(b-a)*k/n,q=a+(b-a)*(k+1)/n,s=shop(R,(p+q)/2,(d0+d1)/2);flat(s,R,p,q,d0,d1,y0,y1,col,up,12);flat(s,R,p,q,d0,d1,y0-thick,y1-thick,SOFFIT,down);wall(s,R,p,q,d0,y0-thick,y0,edge,R.front);wall(s,R,p,q,d1,y1-thick,y1,edge,R.out)}
 let s=shop(R,(a+b)/2,d0+3);for(let [t,o] of [[a,R.less],[b,R.along]])end(s,R,t,[[d0,y0-thick],[d1,y1-thick],[d1,y1],[d0,y0]],edge,o)}
// a block on any outline [u,v] with rows of windows, seen on the sides that are named (all without)
function prism(q,y0,y1,{col=WHITE,win=[3.3,.36,1.1,2.4],fh=3.4,top=ROOF,glassy=[],plain=[],low=-3}={}){
 let g=q.map(p=>P(...p)),c=[0,1].map(k=>g.reduce((a,p)=>a+p[k],0)/g.length),s=store('shell',...c),area=g.reduce((a,p,i)=>{let r=g[(i+1)%g.length];return a+p[0]*r[1]-r[0]*p[1]},0)
 g.forEach((a,i)=>{let b=g[(i+1)%g.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l];if(area<0)n=n.map(v=>-v);let m=[(a[0]+b[0])/2,(a[1]+b[1])/2],foot=Math.max(y0,gnd(m[0]+n[0]*.6,m[1]+n[1]*.6)-Y+.2),o=[n[0],0,n[1]],Q=(p,y)=>[p[0],Y+y,p[1]]
  let base=y0+fh*Math.ceil((foot-y0)/fh-.02)
  if(plain.includes(i)||l<3){face(s,[Q(a,low),Q(b,low),Q(b,y1),Q(a,y1)],col,o);return}
  face(s,[Q(a,low),Q(b,low),Q(b,base),Q(a,base)],col,o)
  if(glassy.includes(i)){for(let y=base;y<y1-1;y+=fh){let h=Math.min(fh,y1-y);face(s,[Q(a,y),Q(b,y),Q(b,y+1),Q(a,y+1)],0xc9ced6,o);face(s,[Q(a,y+1),Q(b,y+1),Q(b,y+h),Q(a,y+h)],0x26323f,o,22,[1.9,.04,.05,0],[[0,0,l,h-1],[l,0,l,h-1],[l,h-1,l,h-1],[0,h-1,l,h-1]],[22,.3,455,0])}}
  else panel(s,...m,Y+base,Y+y1,l,n[0],n[1],C3(col),win,[1,(i*.21+.1)%1,0,.5],fh)})
 T.ShapeUtils.triangulateShape(g.map(p=>new T.Vector2(...p)),[]).forEach(t=>face(s,t.map(k=>[g[k][0],Y+y1,g[k][1]]),top,up,12))}
// the ends of a stand: one outline [d, y] of the wall that closes it
const close=(R,t,q,out,col=WHITE)=>{let s=shop(R,t,q[0][0]);end(s,R,t,q,col,out);end(s,R,t,q,col,out.map(v=>-v))}

// ---------------------------------------------------------------- the four stands
// the end of a stand, in pieces that are each convex. It stands 3 cm outside the ends of the tiers and the walls of the
// buildings next to it: in one place with them, the two flickered
const gable=(R,t,parts,o,col=WHITE)=>{let k=o[0]*R.along[0]+o[2]*R.along[2]>0?.03:-.03;for(let q of parts)close(R,t+k,q,o,col)}
// a balcony below the roof: a white board, two rows of seats and glass behind them. seen: it only shows from the field
function balcony(R,a,b,d,y,back,fh,rail=WHITE,col=FADED){let n=Math.ceil((b-a)/40);for(let k=0;k<n;k++){let p=a+(b-a)*k/n,q=a+(b-a)*(k+1)/n,s=shop(R,(p+q)/2,d)
 wall(s,R,p,q,d,y-.15,y+.85,rail,R.front);wall(s,R,p,q,d+.1,y,y+.85,rail,R.out);flat(s,R,p,q,d,d+.1,y+.85,y+.85,rail);flat(s,R,p,q,d+.1,back,y,y,CONCRETE);flat(s,R,p,q,d,back,y-.15,y-.15,SOFFIT,down)
 for(let r=0;r<2;r++)if(d+.5+r*.75<back-.5){let e=d+.5+r*.75;wall(s,R,p+.4,q-.4,e+.35,y+r*.3,y+r*.3+.85,col,R.front);flat(s,R,p+.4,q-.4,e,e+.35,y+r*.3+.42,y+r*.3+.42,col)}
 glass(s,R,p,q,back,y,y+fh,R.front,1.9,0x26323f,455)}
 for(let t of [a,b])end(shop(R,t,d),R,t,[[d,y-.15],[back,y-.15],[back,y+fh],[d,y+fh]],WHITE,null)}
// a little house over stairs that come up through the seats: a box with a dark opening towards the field
function hatch(R,t,w,d0,d1,y0,y1,col){let s=shop(R,t,d0);bar(s,R,t,t+w,d0,d1,y0,y1,col);wall(s,R,t+.35,t+w-.35,d0-.02,y0+.05,y1-.35,0x1b2023,R.front)}
function west(){
 const a=-13,b=135.4;for(let k of ['westLow','westBack','westMid','westTop'])tier(TIERS[k]);roof(W,a-.4,b+.4,[13.2,31.7],[35.3,33],ROOF,1.1);roof(W,a-.4,b+.4,[35.3,33],[40.1,29.45],0xe3dccb,.3)
 balcony(W,a,b,25.6,20.9,28.2,3.6);balcony(W,a,b,27.1,24.8,30,5.2)
 for(let t=a;t<b-1;t+=13.49){let q=t+13.49,s=shop(W,t+6.7,24)
  wall(s,W,t,q,22.6,8.3,12.6,0xb9b4a6,W.front);wall(s,W,t,q,23.55,13.6,14.4,0xb9b4a6,W.front);glass(s,W,t,q,30,18.9,20.6,W.front,2.4,DARK,433)
  wall(s,W,t,q,30,-3,8.4,CONCRETE,null);wall(s,W,t,q,31.6,24.6,30.4,WHITE,W.front)
  for(let k of [0,1]){let e=t+k*6.745+.1;for(let [o,at] of [[W.less,e],[W.along,e+.5]]){end(s,W,at,[[23.5,13.2],[17.2,9],[18.5,8.6],[21.3,6.6],[22.6,4.6],[23.5,4.6]],CREAM,o)}flat(s,W,e,e+.5,17.2,18.5,9,8.6,CREAM,down);flat(s,W,e,e+.5,18.5,21.3,8.6,6.6,CREAM,down);flat(s,W,e,e+.5,21.3,22.6,6.6,4.6,CREAM,down)}}
 for(let [t,o] of [[a,W.less],[b,W.along]])gable(W,t,[[[22.6,-3],[34.1,-3],[34.1,21.4],[23.5,21.4],[22.6,12.6]],[[17,8.9],[22.6,8.9],[22.6,12.6],[23.5,16],[17,10.6]],[[23.5,21.4],[38.7,21.4],[38.7,29.2],[25.6,30.6]],[[13.2,30.6],[38.7,29],[40.1,29.15],[40.1,29.45],[35.3,33],[13.2,31.7]]],o,CREAM)
 { // the rail along the cross aisle, blue wells of stairs by the aisles, and the players' tunnel in the middle
  let s=shop(W,60,11);for(let t of TIERS.westBack.aisles)hatch(W,t+1.35,3.4,10.72,12.4,3.68,5.4,0x4a6fa8);bar(s,W,56.4,59.6,2.2,6.4,.4,3.2,0xc9ccc9);wall(s,W,56.7,59.3,2.18,.45,2.8,0x1b2023,W.front)}
 CITY.rugby.outside.street();CITY.rugby.outside.front()
 lights(W,a+8,b-8,10,13.6,29.8)}
function south(){
 const a=-7,b=WIDE;for(let k of ['southLow','southMid','southTop'])tier(TIERS[k]);roof(S,a-3.5,b+4,[8,32.4],[40,34.7],ROOF,.9);roof(S,a,b,[40,34.7],[49.6,32.7],0x8fa08c,.3)
 for(let y of [11.1,14.3,17.4])balcony(S,a,b,28.3,y,30.4,2.9,WHITE,NAVY);balcony(S,a,b,32.4,26.8,37,4.8)
 let s=shop(S,36,24);wall(s,S,6.5,b,13.2,2.4,4.6,0x8d8a80,S.front);wall(s,S,a,b,28.3,10.4,11,WINE,S.front);wall(s,S,a,b,33.6,23,26.7,0xb9b4a6,S.front)
 wall(s,S,a,6.5,20.5,-3,7.55,CONCRETE,S.front) // the back and the side of the way in, which runs below the seats
 end(s,S,6.47,[[6,-3],[20.5,-3],[20.5,7.6],[13.2,4.3],[13.2,3],[6,1.2]],CONCRETE,null)
 for(let k=0;k<3;k++)for(let t=9;t<b-4;t+=5.2){let d=7.7+k*1.7,y=.5+.3*Math.floor((d-6)/ROW);for(let e of [t,t+3.2])bar(s,S,e,e+.06,d,d+.06,y,y+1.05,0x5b7fae);bar(s,S,t,t+3.2,d,d+.06,y+1,y+1.06,0x5b7fae)} // crush rails on the steps
 CITY.rugby.outside.danie();CITY.rugby.corners()
 for(let [t,o] of [[a,S.less],[b,S.along]]){gable(S,t,[[[20.5,-3],[47.1,-3],[47.1,31.6],[28.3,31.6],[20.5,8]],[[12.3,4],[20.5,7.6],[28.3,12],[12.3,5.7]],[[8,31.5],[49.6,31.5],[49.6,32.7],[40,34.7],[8,32.4]]],o);if(t===b)close(S,t,[[6,-3],[20.5,-3],[20.5,8.5],[12.3,4.6],[6,1]],o)}
 lights(S,a+10,b-10,7,8.4,30.7)}
// The line to Simon's Town runs underneath the back of the Grandstand, between two walls and open at both ends.
const RAIL={d0:33.8,d1:45.2,top:8.2}
// the mapped tracks leave out what lies below the building
CITY.rails.tracks.push([0,[[7821.4,6006.8],[7753.2,6149.5]]],[0,[[7823.9,6012.2],[7757.1,6151.4]]])
function east(){
 const a=-14,b=140,L=41,Y1=d=>32.7-.139*(d-5.8);for(let k of ['eastLow','eastBack','eastSouth','eastTop','eastNorth'])tier(TIERS[k]);roof(E,a-.4,b+.4,[5.8,32.7],[L+.6,Y1(L+.6)],ROOF2,.95,0x3f5f94)
 balcony(E,a,b,24.8,25.7,28.2,4.2);balcony(E,a,36,24,21.6,28.2,3.8);balcony(E,90,b,24,21.6,28.2,3.8)
 let n=11;for(let k=0;k<n;k++){let t=a+k*(b-a)/n,q=a+(k+1)*(b-a)/n,s=shop(E,(t+q)/2,30),o=E.out
  wall(s,E,t,q,28.2,12.4,16.8,0xb9b4a6,E.front);wall(s,E,t,q,28.2,-3,12.5,CONCRETE,null);bar(s,E,t+.1,t+.7,26.6,27.4,12.3,21.2,CREAM)
  // towards Kelvin Grove: white floors with long rows of windows, and a low range in front
  wall(s,E,t,q,L,RAIL.top,15,CREAM,o);wall(s,E,t,q,RAIL.d0,-5,RAIL.top,CONCRETE,o);wall(s,E,t,q,RAIL.d1,-5,RAIL.top,CONCRETE,E.front);flat(s,E,t,q,RAIL.d0,RAIL.d1,RAIL.top,RAIL.top,GREY,down);windows(s,E,t,q,L,15,27.2,CREAM,[3.5,.5,1.1,2.5],4.07,o,.7);for(let y of [15,22.3])bar(s,E,t,q,L-.1,L+.5,y-.3,y,CONCRETE)
  bar(s,E,t,t+.5,L-.1,L+.45,10,27.1,CREAM)}
 {let s=shop(E,60,43);windows(s,E,a,b,45.6,-3,9.8,TAN,[4.4,.34,1.1,2.4],4.2667,E.out,.5);wall(s,E,a,b,45.6,-5,-3,TAN,E.out);flat(s,E,a,b,L,46,11.6,9.8,ROOF2,up,12);flat(s,E,a,b,45.6,46,9.6,9.6,ROOF2,down);wall(s,E,a,b,46,9.6,9.8,WHITE,E.out)
  for(let [t,o] of [[a,E.less],[b,E.along]]){end(s,E,t,[[RAIL.d1,-5],[45.6,-5],[45.6,9.8],[RAIL.d1,9.95]],TAN,o);end(s,E,t,[[45.6,9.6],[46,9.6],[46,9.8],[45.6,9.96]],WHITE,o);end(s,E,t,[[L,RAIL.top],[RAIL.d1,RAIL.top],[RAIL.d1,9.95],[L,11.6]],TAN,o)}}
 end(shop(E,a,20),E,a,[[17.9,-3],[28.2,-3],[28.2,3.4],[17.9,3.4]],WHITE,null) // closes the gap to the corner block
 for(let [t,o] of [[a,E.less],[b,E.along]]){gable(E,t,[[[17.6,15.4],[28.2,15.4],[28.2,24],[24,22]],[[28.2,-5],[RAIL.d0,-5],[RAIL.d0,28],[28.2,28.6]],[[RAIL.d0,RAIL.top],[L,RAIL.top],[L,27],[RAIL.d0,28]],[[5.8,31.7],[24.8,29],[L,26.9],[L,27.8],[5.8,32.7]]],o,CREAM)}
 // steps between the pink and the slate seats come up in little concrete houses
 for(let [p] of blocks(TIERS.eastBack).slice(1))hatch(E,p+AISLE+.3,2.4,12.82,14.8,6.4,8.5,0xb5b2a8)
 // steel over the roof: a rib over every bay, and a box girder along the back that carries them
 for(let k=0;k<=28;k++){let t=a+2+k*(b-a-4)/28,s=shop(E,t,24),y=Y1,c=0xf1f1ea
  strut(s,E,[t,6.2,y(6.2)+.5],[t,31,y(31)+3],.34,c);strut(s,E,[t,31,y(31)+3],[t,36,y(36)+5],.34,c);strut(s,E,[t,36,y(36)+5],[t,L,y(L)+.1],.34,c);for(let d of [12,19,26])strut(s,E,[t,d,y(d)],[t,d,y(d)+.5+(d-6.2)*.1],.28,c)
  strut(s,E,[t,31,y(31)],[t,31,y(31)+3],.34,c);strut(s,E,[t,31,y(31)+3],[t,L,y(L)+.1],.26,c)
  if(k<28){let q=t+(b-a-4)/28;strut(s,E,[t,31,y(31)+3],[q,31,y(31)+3],.36,c);strut(s,E,[t,36,y(36)+5],[q,36,y(36)+5],.36,c);strut(s,E,[t,36,y(36)+5],[q,L,y(L)+.1],.26,c)}}
 bar(shop(E,62,38),E,58,66,32,L,26.5,33.4,CREAM);lights(E,a+8,b-8,14,6.2,31)}
function north(){
 const a=-5.5,b=77.3,L=37.6;for(let k of ['northSteps','northLow','northBack'])tier(TIERS[k])
 roof(N,a,b,[15.7,22.9],[29,24],ROOF2,.6,0x44598f);roof(N,a,b,[29,24],[L+.8,23],ROOF2,.5)
 let s=shop(N,36,15);bar(s,N,5,74,15.6,15.75,20.6,22.9,WHITE)
 for(let [k,[p,q]] of blocks(TIERS.northSteps).entries())bar(s,N,k?p+AISLE:p,q,8.1,8.25,.4,2.1,0x4f6f5c);for(let [p] of blocks(TIERS.northSteps).slice(1))bar(s,N,p,p+AISLE,7.7,8.28,.9,1.36,0xb7b5ac) // the green wall behind the standing steps
 for(let [p] of blocks(TIERS.northBack).slice(1))hatch(N,p+AISLE+.3,2.5,18.72,20.6,5.9,8.1,0x3d5a49)
 for(let y of [12.7,16.5])balcony(N,5,74,22.3,y,25.8,3.6,0x44598f,NAVY);wall(s,N,5,74,28.6,11,12.7,DARK,N.front);flat(s,N,5,74,22.3,28.6,12.5,12.5,SOFFIT,down);wall(s,N,5,74,25.8,20.1,23.2,WHITE,N.front)
 for(let [p,q] of [[a,5],[74,b]]){suites(N,p,q,12,3.7,5,3.7,1.8,0x44598f);wall(shop(N,p,12),N,p,q,12,-3,3.4,0x3b456b,N.front);flat(shop(N,p,12),N,p,q,12,16,22.2,22.6,ROOF2,null)}
 for(let [t,o] of [[5,N.along],[74,N.less]])close(N,t,[[12,-3],[28.6,-3],[28.6,22.6],[12,22.2]],o)
 for(let [t,o] of [[a,N.less],[b,N.along]])close(N,t,[[12,-3],[L,-3],[L,22.8],[29,23.6],[12,22.4]],o)
 // the screen, dark now, stands on a steel frame on the edge of the roof
 bar(s,N,26,38.5,17,18.6,23.6,31.8,0x2a2e33);wall(s,N,27,37.5,16.96,24.6,31,0x15181b,N.front);for(let t of [28,36.5]){strut(s,N,[t,18.6,30.5],[t,26,23.8],.25);strut(s,N,[t,17.8,22.9],[t,17.8,24],.3)}
 CITY.rugby.outside.kelvin()
 lights(N,8,22,2,16,21.4);lights(N,44,70,3,16,21.4)}
// corrugated steel, painted blue and scuffed
function gate(s,R,a,b,d,g,h){let n=Math.round((b-a)/.28);for(let k=0;k<n;k++){let p=a+(b-a)*k/n,q=a+(b-a)*(k+1)/n;face(s,[place(R,p,d+(k%2)*.07,g-.6),place(R,q,d+(k%2?0:.07),g-.6),place(R,q,d+(k%2?0:.07),g+h),place(R,p,d+(k%2)*.07,g+h)],k%7===3?0x5583b8:BLUE,null)}}
// floodlights along the edge of a roof
function lights(R,a,b,n,d,y){for(let k=0;k<n;k++){let t=a+(b-a)*k/(n-1),s=shop(R,t,d);bar(s,R,t-1.1,t+1.1,d+.1,d+.5,y,y+.75,0x484d50);wall(s,R,t-1,t+1,d+.07,y+.1,y+.65,0xf0eedd,R.front,13)}}
// the corners, and the blocks that lean against the ends
const CORNERS={
 northwest:[[[135.42,-34],[150.4,-32.4],[164.3,-16],[168.6,-14],[168.6,-5.5],[143,-5.5],[135.42,-9]],18.6,{col:CREAM,glassy:[5,6],top:ROOF2}],
 northeast:[[[143,77.3],[164,77.3],[164.3,87],[158.8,92.5],[143.4,111.6],[140.6,111.6],[140.6,84]],18.6,{col:CREAM,glassy:[5],top:ROOF2}],
 southwest:[[[-20.5,-7],[-20.5,-31],[-24.8,-33.4],[-34.8,-23.4],[-41.9,-23.5],[-41.8,-7]],24,{col:WHITE,plain:[5]}],
 stairs:[[[-41.8,-7],[-41.8,-15.6],[-50.3,-15.6],[-50.3,-7]],32,{col:WHITE,win:[4.2,.14,1.2,2.2]}],
 southeast:[[[-14,84],[-14,97.3],[-24.9,107],[-35,97],[-42,97],[-42,79.6],[-20,79.6]],20.6,{col:WHITE}]}
const corner=k=>()=>{let [q,h,o]=CORNERS[k];if(typeof o==='function')o();else prism(q,0,h,o)}
// ---------------------------------------------------------------- close by: the field, the wall round it and the names
function field(){
 furniture.push([...E.at(-14,17.9),...E.at(-14,23.5),.1,true])
 let map=picture(512,832,g=>{ // bare earth and long grass, 79 by 131 m
  g.fillStyle='rgba(108,101,70,.62)';g.fillRect(0,0,512,832);let s=4271,r=()=>(s=s*16807%2147483647)/2147483647
  for(let i=0;i<520;i++){let x=r()*512,y=r()*832,w=10+r()*46,dry=r()<.62;let c=g.createRadialGradient(x,y,0,x,y,w);c.addColorStop(0,dry?`rgba(128,112,78,${.12+r()*.2})`:`rgba(62,92,38,${.12+r()*.2})`);c.addColorStop(1,'rgba(110,105,70,0)');g.fillStyle=c;g.fillRect(x-w,y-w,2*w,2*w)}
  for(let i=0;i<9000;i++){g.fillStyle=r()<.5?'rgba(74,96,42,.35)':'rgba(160,142,98,.3)';g.fillRect(r()*512,r()*832,2,1+r()*4)}
  for(let i=0;i<110;i++){let y=r()*832,w=18+r()*34,x=r()*26,c=g.createRadialGradient(x,y,0,x,y,w);c.addColorStop(0,'rgba(76,118,50,.3)');c.addColorStop(1,'rgba(66,122,44,0)');g.fillStyle=c;g.fillRect(x-w,y-w,2*w,2*w)}}) // it stays green below the Railway Stand
 let tri=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]].map(([a,b])=>P(b*LONG-5.5,a*WIDE)),v=drapeOnGrid(tri.flat()),p=[],n=[],u=[]
 for(let i=0;i<v.length;i+=2){let x=v[i],z=v[i+1],dx=x-7654.6,dz=z-6086.2;p.push(x,gnd(x,z)+.03,z);n.push(0,1,0);u.push((dx*F[0]+dz*F[1])/WIDE,(dx*U[0]+dz*U[1]+5.5)/LONG)}
 let o=own(p,n,u,null,{map,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8},{solid:false});o.renderOrder=1}
// a low wall in faded blue in front of each stand, open where steps lead up
const UPS={westLow:[1,3,6],eastLow:[2,5,9]}
function edge(name){
 let T=TIERS[name],R=T.R,e=T.d0-.65,h=name==='eastLow'?1.5:1,s=store('trim',...R.at((T.a+T.b)/2,.3)),at=T.a
 for(let k of [...UPS[name],-1]){let t=k<0?T.b:blocks(T)[k][0]
  bar(s,R,at,t,e,e+.15,-.3,h,at%3<1?0x5f7fae:0x466da8);furniture.push([...R.at(at,e+.07),...R.at(t,e+.07),.08,true])
  if(k>=0){bar(s,R,t,t+AISLE,e-.15,e+.65,-.4,.4,0xb7b5ac);at=t+AISLE}}}
const sign=(R,a,b,d,y,h,text,back,ink)=>{let map=picture(1024,128,g=>{g.fillStyle=back;g.fillRect(0,0,1024,128);g.fillStyle=ink;g.font='900 100px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,512,68,980)}),p=[],n=[],u=[],flip=R.along[0]*R.out[2]-R.along[2]*R.out[0]<0
 for(let k of [0,1,2,0,2,3]){let [x,v]=[[0,0],[1,0],[1,1],[0,1]][k];p.push(...place(R,a+(b-a)*x,d,y+v*h));n.push(...R.out);u.push(flip?1-x:x,v)}own(p,n,u,null,{map},{solid:false})}

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
const r1=v=>Math.round(v*10)/10,ringOf=q=>q.map(p=>P(...p).map(r1))
const row=(floors,uv,draw,paint,carWalls)=>{let p=ringOf(uv),a=0;p.forEach((q,i)=>{let r=p[(i+1)%p.length];a+=q[0]*r[1]-r[0]*q[1]});let b=[floors,Math.round(Math.abs(a/2)),p,'Newlands Stadium',999,'local'];b.paint=paint;b.draw=draw;if(carWalls)b.carWalls=carWalls.flatMap(r=>{let w=ringOf(r);return w.map((q,i)=>[q,w[(i+1)%w.length]])});return b}
const OUTLINE={west:[[-13,-35],[135.4,-35],[135.4,-9],[LONG,-2.4],[-5,-2.4],[-5,-17],[-13,-17]],south:[[-6,6.5],[-6,WIDE],[-49.6,WIDE],[-49.6,-7],[-20.5,-7],[-20.5,6.5]],east:[[-5,WIDE+1.6],[LONG-3,WIDE+1.6],[140,WIDE+17],[140,WIDE+45.6],[-14,WIDE+45.6],[-14,WIDE+17],[-5,WIDE+17]],north:[[LONG-2.5,5],[LONG-2.5,74],[LONG+12,77.3],[LONG+37.6,77.3],[LONG+37.6,-5.5],[LONG+12,-5.5]]}
const all=()=>[row(9,OUTLINE.west,west,ROOF),row(9,OUTLINE.south,south,ROOF),row(9,OUTLINE.east,east,ROOF2,[[...OUTLINE.east.slice(0,3),[140,WIDE+RAIL.d0],[-14,WIDE+RAIL.d0],...OUTLINE.east.slice(5)],[[-14,WIDE+RAIL.d1],[140,WIDE+RAIL.d1],[140,WIDE+45.6],[-14,WIDE+45.6]]]),row(5,OUTLINE.north,north,ROOF2),...Object.entries(CORNERS).map(([k,[q,h]])=>row(Math.round(h/3.4),q,corner(k),k[0]==='n'?ROOF2:ROOF)),...CITY.rugby.more.map(([floors,uv,draw,paint])=>row(floors,uv,draw,paint))]
CITY.rugby={more:[],pieces:[],after:[],side,suites,gate,Y,P,TIERS,OUTLINE,CORNERS,W,S,E,N,UPS,blocks,place,shop,wall,flat,end,bar,strut,glass,windows,roof,prism,close,sign} // the rest is for city/newlands-rugby-outside.js
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||data.rugby)return
 data.rugby=true
 let near=(x,z,r)=>x>i*500-r&&x<i*500+500+r&&z>j*500-r&&z<j*500+500+r;if(!near(7721,6049,160))return
 let mine=(x,z)=>x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500,middle=p=>{let a=p.map(q=>q[0]),b=p.map(q=>q[1]);return [(Math.min(...a)+Math.max(...a))/2,(Math.min(...b)+Math.max(...b))/2]}
 let rows=all(),clear=[...rows.map(b=>b[2]),ringOf([[-21,-36],[-12,-36],[-12,8],[LONG+2,-2],[LONG+2,WIDE+2],[-2,WIDE+2],[-21,8]])],inside=(x,z)=>clear.some(r=>CITY.in(x,z,[r]))
 data.B=data.B.filter(b=>{let m=middle(b[2]);return !(b[1]>9000&&Math.hypot(m[0]-7721,m[1]-6049)<6)&&!(b[1]<1000&&inside(...m))})
 // the row of trees behind the Grandstand: far enough out that no crown reaches into the railway passage
 for(let t of data.trees||[])if(within(t[0],t[1],[-16,142,WIDE+30,WIDE+48+t[4]/2])){let v=(t[0]-7654.6)*F[0]+(t[1]-6086.2)*F[1],m=Math.max(0,WIDE+48+t[4]/2-v);t[0]+=m*F[0];t[1]+=m*F[1]}
 for(let k of ['trees','lamps','walls','cars','things'])data[k]=(data[k]||[]).filter(r=>!inside(r[0],r[1]))
 // the paving round the stadium is open to the street: no garden walls there, nor across the railway by the footbridge
 data.walls=data.walls.filter(([x,z])=>!within(x,z,[134,183,-46,121])&&!within(x,z,[-95,-42,-31,88]))
 for(let b of rows)if(mine(...middle(b[2])))data.B.push(b)
 for(let f of CITY.rugby.after)f(data,mine,[i*500,j*500,i*500+500,j*500+500])
 let local=(x,z,r,fn)=>{if(mine(x,z))(data.local??=[]).push([x,z,r,fn])}
 for(let T of Object.values(TIERS))if(!T.bare){let n=blocks(T).length;for(let k=0;k<n;k+=3){let m=blocks(T)[Math.min(n-1,k+1)][0];local(...T.R.at(m,T.d0+5),28,()=>seats(T,k,k+3))}}
 local(...P(LONG/2,WIDE/2),75,field);for(let k in UPS)local(...TIERS[k].R.at((TIERS[k].a+TIERS[k].b)/2,.3),TIERS[k].b/2,()=>edge(k))
 for(let [u,v,r,fn] of CITY.rugby.pieces)local(...P(u,v),r,fn)
 local(...N.at(35.9,38),18,()=>sign(N,30.8,41,38.02,3.2,1.6,'NEWLANDS','#e3cf6a','#b5342c'))})
}
