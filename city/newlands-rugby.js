'use strict' // keeps the names of the functions below out of the game's own
// Newlands Stadium, the old rugby ground, as it stood empty in September 2026: the Railway Stand to the west, the Danie Craven
// Stand to the south, the Grandstand with its roof trusses to the east, the Jan Pickard Stand with the screen to the north,
// and a worn field without posts. The outline is OpenStreetMap's. Decks, suites, roofs, gates and colours were read by eye off
// aerial pictures, Wikimedia Commons and Street View, which were only looked at. Heights are estimates: from how far the roofs
// lean in the aerial picture. No sponsor's name is copied in.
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
const blocks=T=>{let n=Math.max(1,Math.round((T.b-T.a)/T.block)),w=(T.b-T.a)/n;return Array.from({length:n},(_,k)=>[T.a+k*w,T.a+(k+1)*w])}
const seatsOf=(T,r)=>(T.colours.find(c=>r<c[0])||T.colours.at(-1))[1]
function tier(T){
 let {R,a,b,rows,rise,y0,d0,deck}=T,D=d0+rows*ROW,top=y0+(rows-1)*rise,s=shop(R,(a+b)/2,d0+4)
 for(let r=0;r<rows;r++){let d=d0+r*ROW,y=y0+r*rise
  flat(s,R,a,b,d,d+ROW,y,y,CONCRETE)
  if(r<rows-1)for(let [p,q] of blocks(T)){
   wall(s,R,p+AISLE,q,d+ROW,y,y+rise,C3(seatsOf(T,r)).lerp(C3(CONCRETE),.35),R.front);let h=y+rise/2,e=d+ROW/2
   wall(s,R,p,p+AISLE,e,y,h,0xc9c7bd,R.front);flat(s,R,p,p+AISLE,e,d+ROW,h,h,0xd0cec5);wall(s,R,p,p+AISLE,d+ROW,h,y+rise,0xc9c7bd,R.front)
   for(let [t,o] of [[p,R.less],[p+AISLE,R.along]])end(s,R,t,[[e,y],[d+ROW,y],[d+ROW,h],[e,h]],0xc9c7bd,o)}}
 let under=deck?y0-.7:-3
 wall(s,R,a,b,d0,under,y0+(deck?1:0),deck?T.rail??WHITE:CONCRETE,R.front);if(deck){wall(s,R,a,b,d0+.12,y0,y0+1,T.rail??WHITE,R.out);flat(s,R,a,b,d0,d0+.12,y0+1,y0+1,T.rail??WHITE);flat(s,R,a,b,d0,D,y0-.7,top-.7,SOFFIT,down)}
 for(let [t,o] of [[a,R.less],[b,R.along]]){end(s,R,t,[[d0,under],[D,deck?top-.7:under],[D,top+1],[d0,y0+1]],WHITE,o);end(s,R,t,[[d0,y0-.1],[D,top-.1],[D,top+1],[d0,y0+1]],WHITE,o.map(v=>-v))}
 if(!deck){wall(s,R,a,b,D,under,top,CONCRETE,R.out);flat(s,R,a,b,d0,D,y0-rise-.05,top-.05,SOFFIT,down)}
 // the floor behind the last row goes on to the wall there, or people drop in behind the seats
 flat(s,R,a,b,D,T.back,top,top,CONCRETE,null);if(T.back-D>.3)for(let [t,o] of [[a,R.less],[b,R.along]])end(s,R,t,[[D,under],[T.back,under],[T.back,top+1],[D,top+1]],WHITE,null)}
function seats(T,from,to){
 let p=[],n=[],u=[],c=[],{R}=T,add=(q,N,v,col)=>{for(let k of [0,1,2,0,2,3]){p.push(...q[k]);n.push(...N);u.push(...v[k]);c.push(col.r,col.g,col.b)}}
 blocks(T).slice(from,to).forEach(([a,b],m)=>{for(let r=0;r<T.rows;r++){let y=T.y0+r*T.rise,d=T.d0+r*ROW,x=a+AISLE+.1,z=b-.1,w=Math.round((z-x)/.5)/8,t=((m*3+r*5)%8)/8,col=C3(seatsOf(T,r)),Q=(k,e,h)=>place(R,k,d+e,y+h)
  add([Q(x,.56,.38),Q(z,.56,.38),Q(z,.7,.82),Q(x,.7,.82)],[R.front[0]*.9,.43,R.front[2]*.9],[[t,.5],[t+w,.5],[t+w,1],[t,1]],col)
  add([Q(x,.16,.42),Q(z,.16,.42),Q(z,.56,.38),Q(x,.56,.38)],[0,1,0],[[t,.02],[t+w,.02],[t+w,.48],[t,.48]],col)}})
 own(p,n,u,c,{map:seatTexture().clone(),alphaTest:.5},{solid:false})}
const RED=0xa8544a,SLATE=0x3d4354,VIOLET=0x4d4a78,PALE=0xd6cbc6,ORANGE=0xb8553c
const TIERS={
 westLow:{R:W,back:12.6,a:0,b:LONG,block:13,rows:13,rise:.32,y0:.8,d0:.9,colours:[[99,0x9a4b45]]},
 westMid:{R:W,back:21,a:-12.6,b:135,block:13.4,rows:14,rise:.45,y0:7.6,d0:9,deck:true,colours:[[99,VIOLET]]},
 westTop:{R:W,back:23.6,a:-12.6,b:135,block:13.4,rows:8,rise:.5,y0:17.2,d0:16.6,deck:true,colours:[[99,RED]]},
 southLow:{R:S,back:7.75,a:6.5,b:WIDE,block:12,rows:8,rise:.28,y0:.8,d0:.9,colours:[[99,PALE]]},
 southMid:{R:S,back:19.6,a:-7,b:WIDE,block:12.3,rows:17,rise:.42,y0:5.9,d0:5,deck:true,colours:[[99,PALE]]},
 eastLow:{R:E,back:23.4,a:0,b:LONG,block:11.9,rows:26,rise:.36,y0:.8,d0:.9,colours:[[11,0xbd7a70],[99,SLATE]]},
 eastTop:{R:E,back:33.3,a:-13,b:139,block:15.2,rows:19,rise:.52,y0:13.6,d0:17,deck:true,colours:[[99,RED]]},
 northLow:{R:N,back:15.45,a:5,b:74,block:11.5,rows:17,rise:.33,y0:.8,d0:.9,colours:[[99,ORANGE]]}}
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
function west(){
 const a=-13,b=135.4,L=34.4;tier(TIERS.westLow);tier(TIERS.westMid);tier(TIERS.westTop);roof(W,a-.4,b+.4,[10.5,28.4],[36,31.6],ROOF)
 for(let t=a;t<b-1;t+=13.49){let q=t+13.49,s=shop(W,t+6.7,24)
  glass(s,W,t,q,12.6,4.4,9.0,W.front,2.4,DARK,433);glass(s,W,t,q,21,13.4,19.2,W.front,2.4,DARK,433);wall(s,W,t,q,12.6,-3,4.4,CONCRETE,null)
  // back rows of the top: suites under the roof
  glass(s,W,t,q,23.6,20.7,26.4,W.front,1.9,0x26323f,455);wall(s,W,t,q,23.6,26.4,29.4,WHITE,W.front)
  bar(s,W,t+.05,t+.5,20.6,21,13.4,17.4,CREAM);bar(s,W,t+.05,t+.45,23.1,23.55,20.7,29.2,CREAM)}
 // Boundary Road: plain rooms at street level, a band of glass, panels between tall piers, and two white floors on top
 for(let k=0;k<22;k++){let t=a+k*(b-a)/22,q=a+(k+1)*(b-a)/22,s=shop(W,(t+q)/2,L),g=1.3,low=gnd(...W.at((t+q)/2,36.4))-Y,m=(t+q)/2,o=W.out
  wall(s,W,t,q,L+.6,-4,g+3.7,TAN,o);bar(s,W,t,q,L-.1,L+1.5,g+3.7,g+4.1,WHITE)
  glass(s,W,t,q,L-.2,g+4.1,g+7,o,.95,0x55656c,999);wall(s,W,t,q,L-.2,g+7,20.4,CREAM,o)
  for(let y of [11.6,14.8,18])if(y>g+7.6)wall(s,W,t+.5,q,L-.17,y,y+.55,0x3b4042,o)
  // the pier leans out towards the bottom
  let u=t+.25;for(let [p,w] of [[u-.25,W.less],[u+.25,W.along]])end(s,W,p,[[L-.2,g+4.1],[L+1,g+4.1],[L+.5,20.4],[L-.2,20.4]],CREAM,w)
  face(s,[place(W,u-.25,L+1,g+4.1),place(W,u+.25,L+1,g+4.1),place(W,u+.25,L+.5,20.4),place(W,u-.25,L+.5,20.4)],CREAM,o)
  bar(s,W,t,q,L-.2,L+1.6,20.4,20.9,WHITE);windows(s,W,t,q,L-.6,20.9,24.4,0x9b9c98,[3.37,.32,1,2.3],3.5,o,.6);flat(s,W,t,q,L-.6,L+1.1,24.4,24.4,GREY,down);windows(s,W,t,q,L+1.1,24.4,31.2,WHITE,[3.37,.3,1.4,2.9],6.8,o,.2)
  if(k%4===1){let d=L+.64;wall(s,W,m-.9,m+.9,d,low-.2,low+2.2,0x6d3f28,o)}
  if(k===8){wall(s,W,m-1.9,m+1.9,L+.63,low-.2,low+3.4,0xb23a34,o);glass(s,W,m-1.5,m+1.5,L+.68,low-.1,low+2.6,o,1.5,DARK,333)}}
 // stair towers
 for(let [p,q] of [[56,61.5],[-13.15,-9.5]]){let s=shop(W,p,L),d=L+1.18;bar(s,W,p,q,L-1,d,-4,32.2,CREAM);for(let y=5;y<29;y+=3.4)wall(s,W,(p+q)/2-.5,(p+q)/2+.5,d+.03,y,y+1.2,0x39424a,W.out)}
 for(let [t,o] of [[a,W.less],[b,W.along]]){close(W,t,[[12.6,-3],[L,-3],[L,30.7],[23,29.3],[21,16],[21,13],[12.6,8.5]],o,CREAM);let s=shop(W,t,30);end(s,W,t,[[L-.2,-4],[L+.6,-4],[L+.6,5.1],[L-.2,5.1]],TAN,o);end(s,W,t,[[L,20.4],[L+1.1,20.4],[L+1.1,31.2],[L,31.2]],WHITE,o)}
 lights(W,a+8,b-8,10,10.4,28.6)}
function south(){
 const lip=shop(S,36,19);wall(lip,S,-7,WIDE,19.6,12.2,12.86,WHITE,S.front)
 const a=-7,b=WIDE,L=49.6;tier(TIERS.southLow);tier(TIERS.southMid);suites(S,a,b,19.6,13.2,4,3.4);roof(S,a-.3,b+.3,[8,29],[40,33.4],ROOF)
 let s=shop(S,36,24);glass(s,S,6.5,b,7.75,2.6,6.65,S.front,2.4,DARK,433);wall(s,S,a,b,21.4,26.45,31,WHITE,S.front)
 wall(s,S,a,6.5,20.5,-3,12.2,CONCRETE,S.front) // the back and the side of the way in, which runs below the seats
 end(s,S,6.5,[[.9,-3],[20.5,-3],[20.5,12.2],[7.7,6.5],[7.7,2.7],[.9,.8]],CONCRETE,S.less)
 flat(s,S,a,b,39.9,L,30,30,GREY);wall(s,S,a,b,39.9,30,32.65,0x9c988c,S.out);wall(s,S,a,b,L-.3,30,31.6,WHITE,S.front);flat(s,S,a,b,L-.3,L,31.6,31.6,WHITE)
 // the back: open galleries in a concrete frame, and white floors above them
 let n=14;for(let k=0;k<n;k++){let t=a+k*(b-a)/n,q=a+(k+1)*(b-a)/n,s=shop(S,(t+q)/2,L),o=S.out
  for(let f=0;f<5;f++){let y=f*3.4;windows(s,S,t,q,L-1.8,f?y:-3,y+3.4,0x8f8d85,[2.9,.5,.9,2.5],3.4,o,f*.17);if(f){bar(s,S,t,q,L-1.8,L,y-.3,y,CONCRETE);wall(s,S,t,q,L,y,y+1,0xb5b2a8,null)}}
  bar(s,S,t,t+.6,L-1.8,L+.15,-3,17,0xb5b2a8)
  let low=k<4||k>10?17:19.6;if(low>17){glass(s,S,t,q,L-1.8,17,low,o,2.2,DARK,333);flat(s,S,t,q,L-1.8,L,17,17,CONCRETE,null);for(let [i,e] of [[4,t],[10,q]])if(k===i)end(s,S,e,[[L-1.8,17],[L,17],[L,low],[L-1.8,low]],WHITE,null)}
  flat(s,S,t,q,L-1.8,L,low,low,GREY,down);wall(s,S,t,q,L,low,20.8,WHITE,o);windows(s,S,t,q,L,20.8,31.6,WHITE,[2.95,.36,1.1,2.5],3.6,o,.4)}
 for(let [p,q] of [[-7,-2],[33,38.5],[66,71]]){let s=shop(S,p,L),d=L+1.3;bar(s,S,p,q,L-1.8,d,-3,32.6,WHITE);for(let y=3;y<30;y+=3.6)wall(s,S,(p+q)/2-.6,(p+q)/2+.6,d+.03,y,y+1.3,0x39424a,S.out)}
 for(let [t,o] of [[a,S.less],[b,S.along]]){close(S,t,[[20.5,-3],[L,-3],[L,31.6],[40,32.8],[21.4,30.2]],o);if(t===b)close(S,t,[[7.7,-3],[20.5,-3],[20.5,12.5],[7.7,6]],o)}
 // the big boards in the corners below the roof, which nobody has filled since the last match
 for(let [t,c] of [[4,0x3a4f92],[b-5,0xa93b38]]){let s=shop(S,t,15),y=20;bar(s,S,t-5,t+5,14.5,15,y,y+6.4,c);bar(s,S,t-3.6,t+3.6,14.4,14.55,y+.8,y+5.6,0xc4c8cf);for(let k of [-3,3])strut(s,S,[t+k,15,y+5.8],[t+k,18,29.4],.18)}
 lights(S,a+10,b-10,7,8,29.2)}
// The line to Simon's Town runs underneath the back of the Grandstand, between two walls and open at both ends.
const RAIL={d0:33.8,d1:45.2,top:8.2}
// the mapped tracks leave out what lies below the building
CITY.rails.tracks.push([0,[[7821.4,6006.8],[7753.2,6149.5]]],[0,[[7823.9,6012.2],[7757.1,6151.4]]])
function east(){
 const a=-14,b=140,L=41;tier(TIERS.eastLow);tier(TIERS.eastTop);roof(E,a-.4,b+.4,[5,27.2],[L+.6,30.6],ROOF2,.6,0x3f5f94)
 let n=11;for(let k=0;k<n;k++){let t=a+k*(b-a)/n,q=a+(k+1)*(b-a)/n,s=shop(E,(t+q)/2,30),o=E.out
  glass(s,E,t,q,23.4,9.6,16.9,E.front,2.4,DARK,433);wall(s,E,t,q,23.4,-3,9.6,CONCRETE,null);glass(s,E,t,q,33.3,22.8,26.8,E.front,1.9,0x26323f,455);wall(s,E,t,q,33.3,26.8,29.5,WHITE,E.front);bar(s,E,t+.1,t+.7,32.6,33.2,22.8,29,CREAM)
  // towards Kelvin Grove: white floors with long rows of windows, and a low range in front
  wall(s,E,t,q,L,RAIL.top,15,CREAM,o);wall(s,E,t,q,RAIL.d0,-5,RAIL.top,CONCRETE,o);wall(s,E,t,q,RAIL.d1,-5,RAIL.top,CONCRETE,E.front);flat(s,E,t,q,RAIL.d0,RAIL.d1,RAIL.top,RAIL.top,GREY,down);windows(s,E,t,q,L,15,30,CREAM,[3.5,.5,1.1,2.5],5,o,.7);for(let y of [15,22.3])bar(s,E,t,q,L-.1,L+.5,y-.3,y,CONCRETE)
  bar(s,E,t,t+.5,L-.1,L+.45,10,29.9,CREAM)}
 {let s=shop(E,60,43);windows(s,E,a,b,45.6,-3,9.8,TAN,[4.4,.34,1.1,2.4],4.2667,E.out,.5);wall(s,E,a,b,45.6,-5,-3,TAN,E.out);flat(s,E,a,b,L,46,11.6,9.8,ROOF2,up,12);flat(s,E,a,b,45.6,46,9.6,9.6,ROOF2,down);wall(s,E,a,b,46,9.6,9.8,WHITE,E.out)
  for(let [t,o] of [[a,E.less],[b,E.along]]){end(s,E,t,[[RAIL.d1,-5],[45.6,-5],[45.6,9.8],[RAIL.d1,9.95]],TAN,o);end(s,E,t,[[45.6,9.6],[46,9.6],[46,9.8],[45.6,9.96]],WHITE,o);end(s,E,t,[[L,RAIL.top],[RAIL.d1,RAIL.top],[RAIL.d1,9.95],[L,11.6]],TAN,o)}}
 end(shop(E,a,20),E,a,[[17.9,-3],[23.5,-3],[23.5,3.4],[17.9,3.4]],WHITE,null) // closes the gap to the corner block
 for(let [t,o] of [[a,E.less],[b,E.along]]){close(E,t,[[23.4,-5],[RAIL.d0,-5],[RAIL.d0,RAIL.top],[RAIL.d0,22.2],[33.3,22],[23.4,16.4]],o,CREAM);close(E,t,[[RAIL.d0,RAIL.top],[L,RAIL.top],[L,30],[33.3,29.3],[33.3,22],[RAIL.d0,22.2]],o,CREAM);let s=shop(E,t,34);bar(s,E,t<0?a:b-7,t<0?a+7:b,34,L-.5,29.5,34,CREAM)}
 // steel over the roof: a rib over every bay, and a box girder along the back that carries them
 for(let k=0;k<=28;k++){let t=a+2+k*(b-a-4)/28,s=shop(E,t,24),y=d=>27.2+(d-5)*.0929,c=0xf1f1ea
  strut(s,E,[t,5.4,y(5.4)+.5],[t,31,y(31)+2.4],.34,c);strut(s,E,[t,31,y(31)+2.4],[t,36,y(36)+4.6],.34,c);strut(s,E,[t,36,y(36)+4.6],[t,L,y(L)+.1],.34,c);for(let d of [12,19,26])strut(s,E,[t,d,y(d)],[t,d,y(d)+.5+(d-5.4)*.0745],.28,c)
  strut(s,E,[t,31,y(31)],[t,31,y(31)+2.4],.34,c);strut(s,E,[t,31,y(31)+2.4],[t,L,y(L)+.1],.26,c)
  if(k<28){let q=t+(b-a-4)/28;strut(s,E,[t,31,y(31)+2.4],[q,31,y(31)+2.4],.36,c);strut(s,E,[t,36,y(36)+4.6],[q,36,y(36)+4.6],.36,c);strut(s,E,[t,36,y(36)+4.6],[q,L,y(L)+.1],.26,c)}}
 bar(shop(E,62,38),E,58,66,32,L,29.9,34.6,CREAM);lights(E,a+8,b-8,14,5.2,27.8)}
function north(){
 const a=-5.5,b=77.3,L=37.6;tier(TIERS.northLow);suites(N,5,74,16,7.2,3,3.5,1.8,0x44598f)
 roof(N,a,b,[13,18.6],[30,21],ROOF2,.6,0x44598f);roof(N,a,b,[30,21],[L+.5,19.2],ROOF2,.5)
 let s=shop(N,36,15);glass(s,N,5,74,15.45,5.6,6.9,N.front,2.4,DARK,433);flat(s,N,5,74,15.45,16,6.9,6.9,GREY,null);wall(s,N,5,74,17.8,17.35,19,WHITE,N.front)
 for(let [p,q] of [[a,5],[74,b]]){suites(N,p,q,12,3.7,4,3.5,1.8,0x44598f);wall(shop(N,p,12),N,p,q,12,-3,3.4,0x3b456b,N.front)}
 for(let [t,o] of [[5,N.along],[74,N.less]])close(N,t,[[12,-3],[16.5,-3],[16.5,17.7],[12,17.7]],o)
 for(let [t,o] of [[a,N.less],[b,N.along]])close(N,t,[[12,-3],[L,-3],[L,18.7],[30,20.5],[13,18]],o)
 // the screen, dark now, stands above the roof
 bar(s,N,26,38.5,17,18.6,18.4,26.6,0x2a2e33);wall(s,N,27,37.5,16.96,19.8,25.8,0x15181b,N.front);for(let t of [28,36.5])strut(s,N,[t,18.6,25.5],[t,25,20.4],.25)
 // the street: open bays behind blue steel gates, a floor of windows, a long dark opening and two more floors
 let n=12;for(let k=0;k<n;k++){let t=a+k*(b-a)/n,q=a+(k+1)*(b-a)/n,s=shop(N,(t+q)/2,L),o=N.out,g=-1.8,brick=k===7||k===8
  wall(s,N,t,q,L-4,-5,g+5.4,0x4c4b47,o);flat(s,N,t,q,L-4,L,g+5.4,g+5.4,0x77746b,down);for(let p of [t,q-.45])bar(s,N,p,p+.45,L-.6,L-.1,-5,g+5.4,0xb1aea3)
  if(brick)wall(s,N,t+.45,q-.45,L-.3,-5,g+2.9,0xa88a72,null);else if(k===3||k===0||k===11)wall(s,N,t,q,L-.25,-5,g+5.4,CREAM,o);else gate(s,N,t+.45,q-.45,L-.3,g,2.7)
  let y=g+5.4;windows(s,N,t,q,L,y,y+3.7,CREAM,[3.45,.33,1.3,2.5],3.7,o,.4);wall(s,N,t,q,L-.9,y+3.7,y+5.2,0x3b3f41,o);flat(s,N,t,q,L-.9,L,y+3.7,y+3.7,CONCRETE);flat(s,N,t,q,L-.9,L,y+5.2,y+5.2,GREY,down);windows(s,N,t,q,L,y+5.2,18.9,CREAM,[3.45,.33,1.2,2.4],3.5,o,.2)}
 lights(N,8,22,2,13.2,18.8);lights(N,44,70,3,13.2,18.8)}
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
const corner=k=>()=>{let [q,h,o]=CORNERS[k];prism(q,0,h,o);if(k==='southwest')entrance()}
// the main way in from Boundary Road, between the Railway Stand and the corner block. Its gate stands open.
const IN=[-20.5,-13]
function entrance(){
 let s=store('shell',...P(-17,-33)),t0=-20.5,t1=-13,g=gnd(...P(-17,-35))-Y,R=W
 bar(s,R,t0,t1,33.6,34.4,g+4.3,g+6,WHITE);for(let t of [t0,t1-.4])bar(s,R,t,t+.4,33.6,34.4,-3,g+4.3,WHITE)
 let q=(t,d,y)=>place(R,t,d,y);for(let [t,k] of [[t0+.45,1],[t1-.45,-1]])face(s,[q(t,33.4,g-.5),q(t+k*.25,30.3,g-.5),q(t+k*.25,30.3,g+2.6),q(t,33.4,g+2.6)],BLUE,null)
 flat(s,R,t0,t1,-7+14,12.6,8.2,8.6,0xb9c2c4,null)} // a pane of roofing where the way opens to the field

// ---------------------------------------------------------------- close by: the field, the wall round it and the names
function field(){
 furniture.push([...E.at(-14,17.9),...E.at(-14,23.5),.1,true])
 let map=picture(512,832,g=>{ // bare earth and long grass, 79 by 131 m
  g.fillStyle='rgba(108,101,70,.62)';g.fillRect(0,0,512,832);let s=4271,r=()=>(s=s*16807%2147483647)/2147483647
  for(let i=0;i<520;i++){let x=r()*512,y=r()*832,w=10+r()*46,dry=r()<.62;let c=g.createRadialGradient(x,y,0,x,y,w);c.addColorStop(0,dry?`rgba(128,112,78,${.12+r()*.2})`:`rgba(62,92,38,${.12+r()*.2})`);c.addColorStop(1,'rgba(110,105,70,0)');g.fillStyle=c;g.fillRect(x-w,y-w,2*w,2*w)}
  for(let i=0;i<9000;i++){g.fillStyle=r()<.5?'rgba(74,96,42,.35)':'rgba(160,142,98,.3)';g.fillRect(r()*512,r()*832,2,1+r()*4)}
  for(let i=0;i<110;i++){let y=r()*832,w=18+r()*34,x=r()*26,c=g.createRadialGradient(x,y,0,x,y,w);c.addColorStop(0,'rgba(76,118,50,.3)');c.addColorStop(1,'rgba(66,122,44,0)');g.fillStyle=c;g.fillRect(x-w,y-w,2*w,2*w)}}) // it stays green below the Railway Stand
 let tri=[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]].map(([a,b])=>P(b*LONG,a*WIDE)),v=drapeOnGrid(tri.flat()),p=[],n=[],u=[]
 for(let i=0;i<v.length;i+=2){let x=v[i],z=v[i+1],dx=x-7654.6,dz=z-6086.2;p.push(x,gnd(x,z)+.03,z);n.push(0,1,0);u.push((dx*F[0]+dz*F[1])/WIDE,(dx*U[0]+dz*U[1])/LONG)}
 let o=own(p,n,u,null,{map,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-8},{solid:false});o.renderOrder=1}
// a low wall in faded blue in front of each stand, open where steps lead up
const UPS={westLow:[3,7],southLow:[2,4],eastLow:[2,5,9],northLow:[1,4]}
function edge(name){
 let T=TIERS[name],R=T.R,s=store('trim',...R.at((T.a+T.b)/2,.3)),at=T.a
 for(let k of [...UPS[name],-1]){let t=k<0?T.b:blocks(T)[k][0]
  bar(s,R,at,t,.25,.4,-.3,.95,at%3<1?0x5f7fae:0x466da8);furniture.push([...R.at(at,.32),...R.at(t,.32),.08,true])
  if(k>=0){bar(s,R,t,t+AISLE,.1,.9,-.4,.4,0xb7b5ac);at=t+AISLE}}}
const sign=(R,a,b,d,y,h,text,back,ink)=>{let map=picture(1024,128,g=>{g.fillStyle=back;g.fillRect(0,0,1024,128);g.fillStyle=ink;g.font='900 100px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,512,68,980)}),p=[],n=[],u=[],flip=R.along[0]*R.out[2]-R.along[2]*R.out[0]<0
 for(let k of [0,1,2,0,2,3]){let [x,v]=[[0,0],[1,0],[1,1],[0,1]][k];p.push(...place(R,a+(b-a)*x,d,y+v*h));n.push(...R.out);u.push(flip?1-x:x,v)}own(p,n,u,null,{map},{solid:false})}

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
const r1=v=>Math.round(v*10)/10,ringOf=q=>q.map(p=>P(...p).map(r1))
const row=(floors,uv,draw,paint,carWalls)=>{let p=ringOf(uv),a=0;p.forEach((q,i)=>{let r=p[(i+1)%p.length];a+=q[0]*r[1]-r[0]*q[1]});let b=[floors,Math.round(Math.abs(a/2)),p,'Newlands Stadium',999,'local'];b.paint=paint;b.draw=draw;if(carWalls)b.carWalls=carWalls.flatMap(r=>{let w=ringOf(r);return w.map((q,i)=>[q,w[(i+1)%w.length]])});return b}
const OUTLINE={west:[[-13,-35],[135.4,-35],[135.4,-9],[LONG,-.9],[0,-.9],[0,-12.6],[-13,-12.6]],south:[[-.9,6.5],[-.9,WIDE],[-49.6,WIDE],[-49.6,-7],[-20.5,-7],[-20.5,6.5]],east:[[0,WIDE+.9],[LONG,WIDE+.9],[140,WIDE+17],[140,WIDE+45.6],[-14,WIDE+45.6],[-14,WIDE+23.4],[0,WIDE+23.4]],north:[[LONG+.9,5],[LONG+.9,74],[LONG+12,77.3],[LONG+37.6,77.3],[LONG+37.6,-5.5],[LONG+12,-5.5]]}
const all=()=>[row(9,OUTLINE.west,west,ROOF),row(9,OUTLINE.south,south,ROOF),row(9,OUTLINE.east,east,ROOF2,[[...OUTLINE.east.slice(0,3),[140,WIDE+RAIL.d0],[-14,WIDE+RAIL.d0],...OUTLINE.east.slice(5)],[[-14,WIDE+RAIL.d1],[140,WIDE+RAIL.d1],[140,WIDE+45.6],[-14,WIDE+45.6]]]),row(5,OUTLINE.north,north,ROOF2),...Object.entries(CORNERS).map(([k,[q,h]])=>row(Math.round(h/3.4),q,corner(k),k[0]==='n'?ROOF2:ROOF))]
CITY.rugby={Y,P,TIERS,OUTLINE,CORNERS,W,S,E,N,UPS,blocks}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||data.rugby)return
 data.rugby=true
 let near=(x,z,r)=>x>i*500-r&&x<i*500+500+r&&z>j*500-r&&z<j*500+500+r;if(!near(7721,6049,160))return
 let mine=(x,z)=>x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500,middle=p=>{let a=p.map(q=>q[0]),b=p.map(q=>q[1]);return [(Math.min(...a)+Math.max(...a))/2,(Math.min(...b)+Math.max(...b))/2]}
 let rows=all(),clear=[...rows.map(b=>b[2]),ringOf([[-21,-36],[-12,-36],[-12,8],[LONG+2,-2],[LONG+2,WIDE+2],[-2,WIDE+2],[-21,8]])],inside=(x,z)=>clear.some(r=>CITY.in(x,z,[r]))
 data.B=data.B.filter(b=>{let m=middle(b[2]);return !(b[1]>9000&&Math.hypot(m[0]-7721,m[1]-6049)<6)&&!(b[1]<1000&&inside(...m))})
 // the row of trees behind the Grandstand: far enough out that no crown reaches into the railway passage
 for(let t of data.trees||[])if(within(t[0],t[1],[-16,142,WIDE+30,WIDE+45.6+t[4]/2])){let v=(t[0]-7654.6)*F[0]+(t[1]-6086.2)*F[1],m=Math.max(0,WIDE+45.8+t[4]/2-v);t[0]+=m*F[0];t[1]+=m*F[1]}
 for(let k of ['trees','lamps','walls','cars','things'])data[k]=(data[k]||[]).filter(r=>!inside(r[0],r[1]))
 // no garden wall round the corner by the footbridge: it would cross the railway
 data.walls=data.walls.filter(([x,z])=>!within(x,z,[140,184.5,70,121]))
 for(let b of rows)if(mine(...middle(b[2])))data.B.push(b)
 let local=(x,z,r,fn)=>{if(mine(x,z))(data.local??=[]).push([x,z,r,fn])}
 for(let T of Object.values(TIERS)){let n=blocks(T).length;for(let k=0;k<n;k+=3){let m=blocks(T)[Math.min(n-1,k+1)][0];local(...T.R.at(m,T.d0+5),28,()=>seats(T,k,k+3))}}
 local(...P(LONG/2,WIDE/2),75,field);for(let k in UPS)local(...TIERS[k].R.at((TIERS[k].a+TIERS[k].b)/2,.3),TIERS[k].b/2,()=>edge(k))
 local(...N.at(47,38),8,()=>sign(N,43,56.5,37.75,-1.8+3.4,1.7,'NEWLANDS','#e3cf6a','#b5342c'))})
}
