// Cavendish Square in Claremont from the outside, and Dreyer Street between it and Cavendish Connect.
// Modelled by hand after looking at Street View and aerial pictures; none of the pictures are in the game. The outline is the
// one of the open map. Heights, the ramps and the looks are by eye.
// Loaded after city/cavendish-inside.js, which has the doors and the grid both use: e metres east and s metres south of the
// middle of the round court. It takes the place of the plain block when the square of the map arrives.
;(()=>{
const NAME='Cavendish Square',at=CITY.cavendishAt,DOORS=CITY.cavendishDoors
const PLASTER=0xd9d6c9,LOWER=0xc0bdae,FOOT=0x77786d,WHITE=0xf3f3ef,GREEN=0x3d6b47,ROOF=0x5b7d67,SLATE=0x73787b,BRICK=0x6d4d42,MOSS=0x7c8073,DARK=0x2b2e30,GLASS=0x9db4b4,RED=0xa14b42,STEEL=0x25282b
// Heights above the floor inside the doors on Dreyer Street
const DECK=10.4,EAVE=20,SLOTS=3,STOREY=(EAVE-DECK)/SLOTS,WELL_FLOOR=13.6
// the building, clockwise from the north-west: the first word is what the wall from there to the next corner is called
const SHAPE=[['yard',-83.2,-97.4],['long',-41,-96],['cafe',28.7,-95.5],['cafe',32.8,-95.8],['cafe',37.2,-94.2],['cafe',40.4,-90.7],['dreyer',38.4,-88],['dreyer',38.4,-64.9],['bridge',37.6,-8.1],
 ['tower',35.3,60.2],['tower',36.4,60.2],['tower',36.4,70.2],['wool',34.9,70.2],['woolside',34.4,78.5],['warwick',28.3,82.7],['corner',-45.4,102.6],['redwall',-52.4,97.8],['redwall',-52.4,95.8],['redwall',-58.7,95.8],['redwall',-58.7,84.2],
 ['offices',-60.1,84.2],['parking',-72.2,42.9],['hm',-78.8,20.3],['nedbank',-85.2,-20.8],['drum',-92.9,-66],['drum',-95.3,-84.2],['drum',-94.2,-88.3],['drum',-90.6,-92.6]]
const BODY=SHAPE.map(p=>p.slice(1))
// what is above the first parking deck. The corners by the two round ramps and over the cafe are lower, and two walls stay plain for one floor more
const TOP=[['decks',-83.2,-97.4],['',-41,-96],['bare',29.2,-95.5],['bare',29.2,-87],['decks',38.4,-87],['decks',38.4,-64.9],['decks',37.6,-8.1],['decks',35.3,60.3],['decks',34.4,78.5],['decks',28.3,82.7],['decks',-45.4,102.6],
 ['decks',-52.4,97.6],['decks',-51.2,34],['decks',-74.8,34],['high',-78.8,20.3],['high',-85.2,-20.8],['high',-92.9,-66],['decks',-93.6,-71],['decks',-83.2,-71.5]]
const UPPER=TOP.map(p=>p.slice(1)),STREET=UPPER.findIndex(p=>p[0]===28.3&&p[1]===82.7),DRUM_TOP=14.7,CAFE_TOP=14.2
const WELL=[[-13.6,-13.6],[15.2,-13.6],[15.2,13.6],[-13.6,13.6]],DOME=[.4,0,11],SPIRAL=[-61.9,44.6,10.1]
let Y=0
const P=(e,s,y)=>{let [x,z]=at(e,s);return [x,Y+y,z]},O=at(0,0),[EX,EZ]=[at(1,0)[0]-O[0],at(1,0)[1]-O[1]],way=(e,s,y=0)=>[e*EX-s*EZ,y,e*EZ+s*EX]
const ground=(e,s)=>gnd(...at(e,s))-Y
// a flat piece in any position: its corners in order and a rough direction that it faces, in the grid
function face(kind,p,out,colour,type=8,win=NOWIN,size){
 out=way(...out);let [A,B,D]=[p[0],p[1],p.at(-1)],u=[0,1,2].map(i=>B[i]-A[i]),v=[0,1,2].map(i=>D[i]-A[i]),n=unit(cross(u,v))
 if(n[0]*out[0]+n[1]*out[1]+n[2]*out[2]<0){face_(kind,[B,A,...p.slice(2).reverse()],n.map(t=>-t),colour,type,win,size);return}face_(kind,p,n,colour,type,win,size)}
function face_(kind,p,n,colour,type,win,size){
 let A=p[0],u=[0,1,2].map(i=>p[1][i]-A[i]),v=[0,1,2].map(i=>p.at(-1)[i]-A[i]),l=hypot(...u),U=u.map(t=>t/l),V=unit(cross(n,U)),uv=p.map(q=>{let d=[0,1,2].map(i=>q[i]-A[i]);return [d[0]*U[0]+d[1]*U[1]+d[2]*U[2],d[0]*V[0]+d[1]*V[1]+d[2]*V[2]]})
 let w=size?.[0]??Math.max(...uv.map(q=>q[0])),h=size?.[1]??Math.max(...uv.map(q=>q[1]));quad(store(kind,A[0],A[2]),p,n,C3(colour),uv.map(q=>[...q,w,h]),win,[type,.3,0,0])}
const glazed=(kind,p,out,nx,ny,colour=STEEL,line=.05)=>face(kind,p,out,colour,19,[Math.max(1,Math.round(nx)),Math.max(1,Math.round(ny)),line,.25])
const both=(kind,p,out,...more)=>{face(kind,p,out,...more);face(kind,p,out.map(v=>-v),...more)}
// a square bar between two points
function beam(kind,p,q,w,colour=WHITE,h=w){
 let d=unit(p.map((v,i)=>q[i]-v)),a=unit(cross(d,Math.abs(d[1])>.95?[1,0,0]:[0,1,0])),b=cross(a,d),o=(e,i,j)=>e.map((v,k)=>v+a[k]*i*w/2+b[k]*j*h/2)
 for(let [i,j,k,l] of [[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])face_(kind,[o(p,i,j),o(q,i,j),o(q,k,l),o(p,k,l)],a.map((v,m)=>(v*(i+k)+b[m]*(j+l))/2),colour,8,NOWIN)
 if(w>=.07)for(let [e,k] of [[p,-1],[q,1]]){let c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>o(e,i,j));face_(kind,k<0?c:c.reverse(),d.map(v=>v*k),colour,8,NOWIN)}}
// a box in the grid
function box(kind,e0,e1,s0,s1,y0,y1,colour,type=8){
 for(let [p,o] of [[[[e0,s0],[e1,s0]],[0,-1]],[[[e0,s1],[e1,s1]],[0,1]],[[[e0,s0],[e0,s1]],[-1,0]],[[[e1,s0],[e1,s1]],[1,0]]])face(kind,[P(...p[0],y0),P(...p[1],y0),P(...p[1],y1),P(...p[0],y1)],o,colour,type)
 for(let [y,o] of [[y0,-1],[y1,1]])face(kind,[P(e0,s0,y),P(e1,s0,y),P(e1,s1,y),P(e0,s1,y)],[0,0,o],colour,type)}
const post=(e,s,y0,y1,r,colour)=>{for(let i=0,n=10;i<n;i++){let a=i*2*PI/n,b=a+2*PI/n,m=(a+b)/2;face('trim',[P(e+r*cos(a),s+r*sin(a),y0),P(e+r*cos(b),s+r*sin(b),y0),P(e+r*cos(b),s+r*sin(b),y1),P(e+r*cos(a),s+r*sin(a),y1)],[cos(m),sin(m)],colour)}
 for(let i=1,n=10,q=k=>P(e+r*cos(k*2*PI/n),s+r*sin(k*2*PI/n),y1);i<n-1;i+=2)face('trim',[q(0),q(i),q(i+1),q(i+2)],[0,0,1],colour)}
const block_=(e,s,r)=>{let [x,z]=at(e,s);furniture.push([x,z,x,z,r,false])}
const blockLine=(a,b,r)=>furniture.push([...at(...a),...at(...b),r,false])
function flat(kind,ring,holes,y,colour,up=1,type=10){
 let v=q=>q.map(p=>new T.Vector2(p[0],p[1])),all=[ring,...holes].flat();for(let t of T.ShapeUtils.triangulateShape(v(ring),holes.map(v)))face(kind,t.map(i=>P(...all[i],y)),[0,0,up],colour,type)}
// Hangs something up that nobody can bump into: a board, letters, cloth
const hang=o=>{o.userData.still=true;o.geometry.userData.air=true;plaques.add(o)}
// a picture w by h metres, drawn no finer than anybody gets to see it. clear: the wall shows between the letters. lit: it has a light of its own
function picture(p,out,w,h,clear,draw,lit=0){
 if(store('trim',0,0)===store('rail',0,0))return // only the shapes that are seen from afar are wanted
 let c=document.createElement('canvas');c.width=Math.min(1024,Math.round(w*(CITY.small?100:180)));c.height=Math.round(c.width*h/w);draw(c.getContext('2d'),c.width,c.height)
 let map=CITY.drawnOnce(new T.CanvasTexture(c)),d=way(...out);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,transparent:clear,alphaTest:clear?.3:0,roughness:.6,...lit&&{emissive:0xffffff,emissiveMap:map,emissiveIntensity:lit}}));o.position.set(...p);o.rotation.y=Math.atan2(d[0],d[2]);hang(o)}
// plain letters on a board, or with no board
const sign=(words,p,out,w,h,ink='#ffffff',board=null,font='600 88px Arial')=>picture(p,out,w,h,!board,(g,W,H)=>{
 if(board){g.fillStyle=board;g.fillRect(0,0,W,H)}
 words=[words].flat();g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.font=font.replace(/\d+px/,Math.round(H/words.length*.72)+'px');words.forEach((t,i)=>g.fillText(t,W/2,H*(i+.54)/words.length,W*.94))})
// the name of the mall as it stands on its boards: the first letters break through a square frame. More words can follow
const brand=(p,out,w,h,{ink='#f2f2ee',board='#2c3239',lines=['CAVENDISH','SQUARE'],more=null}={})=>picture(p,out,w,h,false,(g,W,H)=>{
 let one=lines.length===1,q=H*.74,x=one?H*.2:H*.16,size=one?H*.34:H*.25,from=x+q*(one?.3:.16);g.fillStyle=board;g.fillRect(0,0,W,H);g.strokeStyle=ink;g.lineWidth=H*.055;g.strokeRect(x,H*.13,q,q)
 g.font=`600 ${size}px Arial`;g.textBaseline='middle';let room=W*(more?.42:.98)-from,wide=Math.min(room,Math.max(...lines.map(t=>g.measureText(t).width)))
 g.fillStyle=board;g.fillRect(from-size*.12,H*.5-size*lines.length*.6,wide+size*.24,size*lines.length*1.2);g.fillStyle=ink;lines.forEach((t,i)=>g.fillText(t,from,H*.5+(i-(lines.length-1)/2)*size*1.12,room))
 if(more){let big=H/more.length*.62;g.font=`700 ${big}px Arial`;g.textAlign='center';more.forEach((t,i)=>g.fillText(t,W*.72,H*(i+.54)/more.length,W*.5))}})
// a block of any outline
function prism(kind,ring,y0,y1,colour,top=colour){
 let area=ring.reduce((n,p,i)=>{let q=ring[(i+1)%ring.length];return n+p[0]*q[1]-q[0]*p[1]},0),k=Math.sign(area);ring.forEach((p,i)=>{let q=ring[(i+1)%ring.length];face(kind,[P(...p,y0),P(...q,y0),P(...q,y1),P(...p,y1)],[k*(q[1]-p[1]),-k*(q[0]-p[0])],colour)})
 flat(kind,ring,[],y1,top,1,8);flat(kind,ring,[],y0,colour,-1,8)}
// a line of corners moved outwards; the building lies on its right
const beyond=(line,b)=>line.map((p,i)=>{let n=[i&&[line[i-1],p],i<line.length-1&&[p,line[i+1]]].filter(Boolean).map(([a,c])=>{let l=hypot(c[0]-a[0],c[1]-a[1]);return [(c[1]-a[1])/l,-(c[0]-a[0])/l]}),m=n[1]||n[0],k=b/(1+n[0][0]*m[0]+n[0][1]*m[1]);return [p[0]+(n[0][0]+m[0])*k,p[1]+(n[0][1]+m[1])*k]})

// ---------------------------------------------------------------- walls
// Along an edge of the outline, a runs from its first corner, b outwards. Ground heights are followed along the foot.
function edge(p,q){
 let l=hypot(q[0]-p[0],q[1]-p[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[u[1],-u[0]],g0=ground(p[0]+n[0],p[1]+n[1]),g1=ground(q[0]+n[0],q[1]+n[1])
 return {p,q,l,u,n,spot:(a,b=0)=>[p[0]+u[0]*a+n[0]*b,p[1]+u[1]*a+n[1]*b],g:a=>g0+(g1-g0)*a/l,pt(a,b,y){return P(...this.spot(a,b),y)}}}
// a wall between a and c, from height y0 to y1; heights may follow the ground
const wall=(o,a,c,y0,y1,colour,b=0,type=8,kind='shell',win)=>{let f=y=>typeof y==='function'?y:()=>y;face(kind,[o.pt(a,b,f(y0)(a)),o.pt(c,b,f(y0)(c)),o.pt(c,b,f(y1)(c)),o.pt(a,b,f(y1)(a))],o.n,colour,type,win)}
const slab=(o,a,c,b0,b1,y0,y1,colour,kind='trim')=>{let f=y=>typeof y==='function'?y:()=>y;y0=f(y0);y1=f(y1);wall(o,a,c,y0,y1,colour,b1,8,kind)
 face(kind,[o.pt(a,b0,y1(a)),o.pt(c,b0,y1(c)),o.pt(c,b1,y1(c)),o.pt(a,b1,y1(a))],[0,0,1],colour);face(kind,[o.pt(a,b0,y0(a)),o.pt(c,b0,y0(c)),o.pt(c,b1,y0(c)),o.pt(a,b1,y0(a))],[0,0,-1],colour)
 for(let [e,k] of [[a,-1],[c,1]])face(kind,[o.pt(e,b0,y0(e)),o.pt(e,b1,y0(e)),o.pt(e,b1,y1(e)),o.pt(e,b0,y1(e))],o.u.map(v=>v*k),colour)}
const BAY=8.4,HEAD=4.4
// two white pipes on a stone bracket, with a curved white fin at the top
function strut(o,a,top,foot=null){
 let y=foot===null?o.g(a)+HEAD:foot-1.4,pt=(da,b,h)=>o.pt(a+da,b,h)
 if(foot===null)for(let [w0,w1,b,y0,y1] of [[.62,.36,.5,y-.2,y+1.5]]){let c=[[-w1/2,y0-1.6,.16],[w1/2,y0-1.6,.16],[w0/2,y1,b],[-w0/2,y1,b]];face('trim',c.map(([d,h,k])=>pt(d,k,h)),o.n,0xc3c1b4);face('trim',[pt(-w1/2,0,y0-1.6),pt(w1/2,0,y0-1.6),pt(w1/2,.16,y0-1.6),pt(-w1/2,.16,y0-1.6)],[0,0,-1],0xb0aea1);for(let m of [-1,1])face('trim',[pt(m*w1/2,0,y0-1.6),pt(m*w1/2,.16,y0-1.6),pt(m*w0/2,b,y1),pt(m*w0/2,0,y1)],o.u.map(v=>v*m),0xb0aea1);face('trim',[pt(-w0/2,0,y1),pt(w0/2,0,y1),pt(w0/2,b,y1),pt(-w0/2,b,y1)],[0,0,1],0xc3c1b4)}
 for(let m of [-1,1])beam('trim',pt(m*.2,.32,y+1.4),pt(m*.2,.32,top),.17);for(let h=y+3;h<top-.5;h+=2.6)beam('trim',pt(-.2,.32,h),pt(.2,.32,h),.13)
 // the fin: a blade that sweeps out and up
 let arc=k=>[.3+2.3*sin(k*1.35),top-.9+1.7*(1-cos(k*1.5))];for(let i=0;i<5;i++){let [b,h]=arc(i/5),[c,j]=arc((i+1)/5),w=k=>.75*(1-.55*k);both('trim',[pt(-w(i/5),b,h),pt(w(i/5),b,h),pt(w((i+1)/5),c,j),pt(-w((i+1)/5),c,j)],[...o.n.map(v=>-v*.5),1],WHITE)}
 beam('trim',pt(0,.3,top-1.6),pt(0,1.7,top-.5),.09)}
// the plain walls: plaster in big panels over a grooved ground storey, with a white band between them
function plain(o,a,c,top,{struts=true,hoods=true,band=true}={}){
 let g=x=>o.g(x),up=h=>x=>g(x)+h
 wall(o,a,c,up(-1.6),up(.7),FOOT,.05);wall(o,a,c,up(.5),up(HEAD),LOWER);if(band)for(let h of [1.6,2.5,3.4])wall(o,a,c,up(h),up(h+.04),0x99978a,.02,8,'trim')
 wall(o,a,c,up(HEAD),top,PLASTER);if(band)slab(o,a,c,0,.16,up(HEAD),up(HEAD+1.15),WHITE);else{wall(o,a,c,up(HEAD),up(HEAD+.05),0xa3a194,.02,8,'trim');for(let x=a+BAY/4;x<c-.3;x+=BAY/4)wall(o,x-.02,x+.02,up(.7),up(HEAD),0xa3a194,.02,8,'trim')}
 let n=Math.max(1,Math.round((c-a)/BAY)),w=(c-a)/n,joint=up(band?HEAD+1.15:HEAD)
 for(let i=0;i<=n;i++){let x=a+i*w;if(i&&i<n)wall(o,x-.025,x+.025,joint,top,0xa3a194,.02,8,'trim');if(i<n){let m=x+w/2;wall(o,m-.025,m+.025,joint,top,0xa3a194,.02,8,'trim');if(struts)strut(o,m,Math.min(top,DECK+6)-.6)
   if(hoods&&i%2===0&&w>5&&x+w*1.2<c){let N=7,W=Math.min(w-1.4,c-x-w/2-.9),r=k=>.15+1*Math.sin(PI*k/N);for(let k=0;k<N;k++){let s=x+w/2+.6+k/N*W,t=s+W/N;face('trim',[o.pt(s,0,g(s)+HEAD-.1),o.pt(t,0,g(t)+HEAD-.1),o.pt(t,r(k+1),g(t)+HEAD-.1),o.pt(s,r(k),g(s)+HEAD-.1)],[0,0,1],0x8f897b);face('trim',[o.pt(s,0,g(s)+HEAD-.45),o.pt(t,0,g(t)+HEAD-.45),o.pt(t,r(k+1),g(t)+HEAD-.22),o.pt(s,r(k),g(s)+HEAD-.22)],[0,0,-1],0x8f897b);face('trim',[o.pt(s,r(k),g(s)+HEAD-.22),o.pt(t,r(k+1),g(t)+HEAD-.22),o.pt(t,r(k+1),g(t)+HEAD-.1),o.pt(s,r(k),g(s)+HEAD-.1)],o.n,0x9d978a)}}}}
 for(let h=DECK-2.4;h<top-.4;h+=3.2)wall(o,a,c,h,h+.05,0xa3a194,.02,8,'trim')}
// open parking decks one above the other: a low wall, and a dark gap with the pillars set back behind it. Some stand in a
// frame of white pipes. The topmost is open to the sky where no roof follows. join tells for the deck at some height how its two
// ends go on: a number where it turns the corner into the next open deck (see bend), null where a wall shuts it off, or that
// number in a list where a wall shuts it off along the line of the corner
const DEEP=1.9,along=(o,q,k)=>{let c=o.u[0]*q.u[0]+o.u[1]*q.u[1],d=k*(q.u[0]*o.n[0]+q.u[1]*o.n[1]);return c<.5&&d>.3?[-DEEP*c/d+.02]:null},bend=(o,q)=>-DEEP*(q.u[0]*o.n[0]+q.u[1]*o.n[1])/(1+o.u[0]*q.u[0]+o.u[1]*q.u[1])
function decks(o,a,c,{from=DECK,to=EAVE,frame=false,sky=false,join=()=>[null,null]}={}){
 let count=Math.round((to-from)/STOREY),n=Math.max(1,Math.round((c-a)/BAY)),end=from+count*STOREY
 for(let i=0;i<count;i++){let y=from+i*STOREY,h=y+1.1,t=y+STOREY-.2,side=join(y),turn=k=>+(side[k]??0),A=a+turn(0),C=c-turn(1)
  wall(o,a,c,y-(i?.2:0),h,PLASTER);face('shell',[o.pt(a,0,h),o.pt(c,0,h),o.pt(C,-DEEP,h),o.pt(A,-DEEP,h)],[0,0,1],0xb0aea2)
  for(let k of [0,1])if(turn(k)>.3)wall({...o,n:o.n.map(v=>-v)},k?C:a,k?c:A,y,h,0x8f8e84,-.02)
  wall(o,A,C,h,t,DARK,-DEEP);face('shell',[o.pt(a,0,t),o.pt(c,0,t),o.pt(C,-DEEP,t),o.pt(A,-DEEP,t)],[0,0,-1],0x77766e)
  for(let j=0;j<=n;j++){let x=clamp(a+(c-a)*j/n,a+.3,c-.3);wall(o,x-.22,x+.22,h,t,0x8f8e84,-1.2);if(side[j?1:0]>.3&&(!j||j===n))wall({...o,n:o.n.map(v=>-v)},x-.22,x+.22,h,t,0x7f7e75,-DEEP);for(let m of [-1,1])face('shell',[o.pt(x+m*.22,-1.2,h),o.pt(x+m*.22,-DEEP,h),o.pt(x+m*.22,-DEEP,t),o.pt(x+m*.22,-1.2,t)],o.u.map(v=>v*m),0x7f7e75)}
  [[a+.02,A+.02],[c-.02,C-.02]].forEach(([e,E],k)=>{if(typeof side[k]!=='number')both('shell',[o.pt(e,0,h),o.pt(E,-DEEP,h),o.pt(E,-DEEP,t),o.pt(e,0,t)],o.u,0x8f8e84)})
  beam('trim',o.pt(a,-.1,h+.32),o.pt(c,-.1,h+.32),.05,0xc9cccd)}
 if(sky)box_(o,a,c,-.25,0,end-.19,end+1.1,PLASTER,'shell');else wall(o,a,c,to-.2,to,PLASTER)
 if(frame){let top=sky?end+1.4:to-.3,low=typeof frame==='function'?frame:()=>frame,mid=low((a+c)/2);for(let i=0;i<=count;i++)if(from+i*STOREY+1>mid)beam('trim',o.pt(a,.4,from+i*STOREY+1),o.pt(c,.4,from+i*STOREY+1),.14)
  for(let j=0,k=Math.max(1,Math.round((c-a)/2.9));j<=k;j++){let x=a+(c-a)*j/k;beam('trim',o.pt(x,.4,low(x)),o.pt(x,.4,top),.14);for(let i=0;i<=count;i++)if(from+i*STOREY+.6>low(x))beam('trim',o.pt(x,0,from+i*STOREY+.6),o.pt(x,.4,from+i*STOREY+.6),.07)}}}
// shop windows along the pavement, in dark frames under a dark strip
function windows(o,a,c,{h=3.3,fascia=0x2a2c2e,tint=STEEL,sill=.35,rows=2,pane=1.7}={}){
 let up=y=>x=>o.g(x)+y;wall(o,a,c,up(-1.6),up(sill),FOOT,.06);let n=Math.max(1,Math.round((c-a)/pane));wall(o,a,c,up(sill-.15),up(h+.3),tint,.03,19,'shell',[n,rows,.05,.25]);wall(o,a,c,up(h),up(HEAD),fascia,.08)}
// a way in: glass doors between grey piers under a canopy
function entrance(d,{words=null,deep=2.2,pier=0x55595c,canopy=true,back=0}={}){
 let {e,s,ne,ns,w}=d,y=ground(e+ne*1.2,s+ns*1.2),h=w/2,Q=(a,b,t)=>P(e-ns*a+ne*b,s+ne*a+ns*b,y+t)
 glazed('trim',[Q(-h,.3,.02),Q(h,.3,.02),Q(h,.3,2.9),Q(-h,.3,2.9)],[ne,ns],w/1.2,1,STEEL,.06);glazed('trim',[Q(-h,.3,2.9),Q(h,.3,2.9),Q(h,.3,3.7),Q(-h,.3,3.7)],[ne,ns],w/1.2,1,STEEL,.06)
 let cube=(a0,a1,b0,b1,t0,t1,c)=>{let k=[[a0,b0],[a1,b0],[a1,b1],[a0,b1]],m=[(a0+a1)/2,(b0+b1)/2];for(let i=0;i<4;i++){let p=k[i],q=k[(i+1)%4],o=[(p[0]+q[0])/2-m[0],(p[1]+q[1])/2-m[1]];face('trim',[Q(...p,t0),Q(...q,t0),Q(...q,t1),Q(...p,t1)],[-ns*o[0]+ne*o[1],ne*o[0]+ns*o[1]],c)}for(let [t,v] of [[t0,-1],[t1,1]])face('trim',k.map(p=>Q(...p,t)),[0,0,v],c)}
 for(let m of [-1,1]){let a=m*(h+.45);cube(a-.45,a+.45,-back,.75,-1,3.8,pier);block_(e-ns*a+ne*.35,s+ne*a+ns*.35,.45)}
 if(!canopy)return
 cube(-h-1.2,h+1.2,0,deep,3.7,4.05,0xd8d6cf);cube(-h-1.2,h+1.2,deep-.12,deep,4.05,4.75,0x3a3c3f)
 for(let a=-h+.8;a<h;a+=2)face('trim',[Q(a-.12,deep/2-.12,3.69),Q(a+.12,deep/2-.12,3.69),Q(a+.12,deep/2+.12,3.69),Q(a-.12,deep/2+.12,3.69)],[0,0,-1],0xfff2cf)
 if(words)sign(words,Q(0,deep+.03,4.4),[ne,ns],Math.min(w+1.6,7),.62)}
// what lies over a ceiling, filled in layers too close for anyone to fit between them: a jump would take a head through it
const filled=(o,a,c,b,d,y0,y1)=>{for(let y=y0;y<y1;y+=.55)face('trim',[o.pt(a,b,y),o.pt(c,b,y),o.pt(c,d,y),o.pt(a,d,y)],[0,0,1],0x3a3b3b)}
// a way in for cars: a deep opening with lights in its ceiling, under a board with the name of the mall
function garage(o,a,c,more,{h=3.2,deep=6,high=1.7,board=[a-.4,c+.4]}={}){
 let g=o.g((a+c)/2),q=(x,b,y)=>o.pt(x,b,g+y);wall(o,a,c,g-.3,g+h,0x26292b,-deep);face('shell',[q(a,0,h),q(c,0,h),q(c,-deep,h),q(a,-deep,h)],[0,0,-1],0x8d8c84);filled(o,a-.2,c+.2,-.05,-deep-.3,g+h+.35,g+h+2.8);face('shell',[q(a,.1,.03),q(c,.1,.03),q(c,-deep,.03),q(a,-deep,.03)],[0,0,1],0x5b5b59)
 for(let [x,k] of [[a,1],[c,-1]]){face('shell',[q(x,0,-.6),q(x,-deep,-.6),q(x,-deep,h),q(x,0,h)],o.u.map(v=>v*k),0x9a998f);box_(o,x+k*.02,x+k*.3,-.4,.12,g-.6,g+1,0xd9b12f)}
 for(let x=a+1.2;x<c-.6;x+=2.4)face('trim',[q(x,-1,h-.03),q(x+.16,-1,h-.03),q(x+.16,-deep+1,h-.03),q(x,-deep+1,h-.03)],[0,0,-1],0xfffbe8)
 for(let n=Math.round((c-a-.6)/.8),i=0;i<n;i++){let x=i=>a+.3+(c-a-.6)*i/n;beam('trim',q(x(i),.12,h-.35),q(x(i+1),.12,h-.35),.11,i%2?0x26292b:0xe0b72e)};for(let x of [a+.8,c-.8])beam('trim',q(x,.12,h-.32),q(x,.12,h+.05),.04,0x8b8f90)
 let [l,r]=board;slab(o,l,r,0,.28,g+h,g+h+high,0x2c3239,'shell');brand(q((l+r)/2,.31,h+high/2),o.n,r-l-.1,high-.06,{more});return [g+h,g+h+high]}
const box_=(o,a,c,b0,b1,y0,y1,colour,kind='trim')=>{slab(o,Math.min(a,c),Math.max(a,c),b0,b1,y0,y1,colour,kind);wall({...o,n:o.n.map(v=>-v)},Math.min(a,c),Math.max(a,c),y0,y1,colour,b0,8,kind)}
// a gate of upright bars in a dark opening
function gate(o,a,c,h=2.9){let g=o.g((a+c)/2);wall(o,a,c,g-1.2,g+h,0x33362f,-.35);for(let [x,k] of [[a,1],[c,-1]])face('shell',[o.pt(x,0,g-1.2),o.pt(x,-.35,g-1.2),o.pt(x,-.35,g+h),o.pt(x,0,g+h)],o.u.map(v=>v*k),LOWER);face('shell',[o.pt(a,0,g+h),o.pt(c,0,g+h),o.pt(c,-.35,g+h),o.pt(a,-.35,g+h)],[0,0,-1],LOWER)
 for(let x=a+.12;x<c;x+=.17)beam('trim',o.pt(x,-.1,g),o.pt(x,-.1,g+h-.05),.035,0xb9bdbe);for(let y of [.15,1.4,2.7])beam('trim',o.pt(a,-.1,g+y),o.pt(c,-.1,g+y),.06,0xb9bdbe)}
// a tall window of an office in the wall, with its sill
const sash=(o,x,y,w=1,h=1.7)=>{wall(o,x-w/2,x+w/2,y,y+h,0xa9aba6,.04,19,'trim',[1,2,.09,.25]);slab(o,x-w/2-.08,x+w/2+.08,0,.16,y-.12,y,LOWER)}

function walls(){
 let E=SHAPE.map((p,i)=>Object.assign(edge(p.slice(1),BODY[(i+1)%BODY.length]),{name:p[0]})),named=n=>E.filter(o=>o.name===n),[yard]=named('yard'),[long]=named('long')
 // Vineyard Road: offices over the service yard, the way in to the parking, and then the long plain wall
 let o=yard,bare={struts:false,hoods:false,band:false};plain(o,8.6,17.6,DECK,bare);{let [,t]=garage(o,18,30,['EXIT'],{h:4,deep:5,board:[18.6,30]});wall(o,17.6,30.4,t,DECK,PLASTER);wall(o,17.6,18.6,t-1.7,t,PLASTER);wall(o,30,30.4,t-1.7,t,PLASTER);for(let x of [17.6,30])wall(o,x,x+.4,g=>o.g(g)-1.6,t-1.7,LOWER)}
 {let g=o.g(36);wall(o,30.4,o.l,x=>o.g(x)-1.6,DECK,PLASTER);wall(o,31.4,o.l-.6,g+.1,g+3.3,0xa7adb0,.03);for(let x=31.4;x<o.l;x+=1.45)wall(o,x,x+.05,g+.1,g+3.3,0x7f8588,.05,8,'trim');slab(o,30.4,o.l,0,.5,g+3.4,g+3.75,LOWER)}
 for(let x of [20,23.4,26.8,33,36.2,39.4])sash(o,x,7.9);for(let x of [30.7,o.l-.3])strut(o,x,DECK-.4)
 {let o=long,[,t]=garage(o,1.6,8.4,['PARKING','ENTRANCE'],{h:3,high:1.5});wall(o,0,9.4,t,EAVE,PLASTER);for(let [x,q] of [[0,1.6],[8.4,9.4]])wall(o,x,q,g=>o.g(g)-1.6,t,LOWER);plain(o,9.4,o.l,EAVE)}
 cafe(named('cafe'))
 // Dreyer Street: shop windows and the two ways in
 for(let o of named('dreyer')){let cut=DOORS.slice(0,2).map(d=>(d.s-o.p[1])/(o.q[1]-o.p[1])*o.l).filter(a=>a>-1&&a<o.l+6).map(a=>[a-4.9,a+4.9]),from=0
  for(let [a,c] of [...cut,[o.l,o.l]]){a=clamp(a,0,o.l);if(a>from+.2)windows(o,from,a,{h:3.2});if(c>from&&a<o.l)wall(o,a,Math.min(c,o.l),x=>o.g(x)-1.6,x=>Math.min(HEAD,o.g(x)+HEAD-.05),0x8f8c86);from=Math.min(Math.max(from,c),o.l)}
  wall(o,0,o.l,x=>Math.min(HEAD,o.g(x)+HEAD-.05),DECK,PLASTER);slab(o,0,o.l,0,.16,HEAD,HEAD+.5,0x3b3d40);for(let a=4;a<o.l;a+=8.4)wall(o,a-.03,a+.03,HEAD,DECK,0xa3a194,.02,8,'trim')}
 o=named('bridge')[0];windows(o,0,16,{h:3.2});wall(o,0,16,x=>Math.min(HEAD,o.g(x)+HEAD-.05),DECK,PLASTER);slab(o,0,16,0,.16,HEAD,HEAD+.5,0x3b3d40);for(let a=4;a<16;a+=8.4)wall(o,a-.03,a+.03,HEAD,DECK,0xa3a194,.02,8,'trim');plain(o,16,o.l,DECK,{hoods:false,band:false})
 woolworths(named('wool')[0],named('woolside')[0],named('warwick')[0])
 // Warwick Street: panels behind the ramp, and pipes with white fins where it has come down
 o=named('warwick')[0];plain(o,0,34,DECK,bare);plain(o,34,o.l,DECK,{hoods:false,band:false});for(let a=12;a<34;a+=7)strut(o,a,DECK+5.4,DECK+1.1);plain(named('corner')[0],0,named('corner')[0].l,DECK,bare)
 // the short walls on both sides of the red stair tower
 for(let k of [0,3]){let o=named('redwall')[k];plain(o,0,o.l,DECK,bare);if(k)box_(o,0,o.l,-.25,0,DECK,DECK+.9,PLASTER,'shell')}
 cavendishStreet(...['offices','parking','hm','nedbank'].map(n=>named(n)[0]))
 // the round corner by Vineyard Road: a glazed restaurant under open decks in a white frame. It goes on a little way along that road
 let round=[...named('drum'),yard];for(let [i,o,a,c] of round.map((o,i)=>[i,o,i?0:5.2,i<4?o.l:8.6])){let g=x=>o.g(x);windows(o,a,c,{h:3.5,fascia:0x1d1f20,rows:1,pane:1.5,sill:.25});slab(o,a,c,0,.45,x=>g(x)+3.5,x=>g(x)+4.8,WHITE,'shell');wall(o,a,c,x=>g(x)+4.7,7.7,PLASTER);decks(o,a,c,{from:DECK-STOREY+.3,to:i<4?DRUM_TOP-1.1:DECK+.3,frame:x=>g(x)+4.7,sky:true,join:y=>[i?bend(round[i-1],o):null,i<3||i===3&&y<DECK-1?bend(o,round[i+1]):null]});if(!i){plain(o,0,a,DECK,bare);strut(o,2.6,DECK+2)}}
 sign('MYKONOS',named('drum')[1].pt(named('drum')[1].l/2,.5,named('drum')[1].g(2)+4.15),named('drum')[1].n,3.4,.6,'#2b5f95')
 // above the first deck
 let above=TOP.map((p,i)=>edge(UPPER[i],UPPER[(i+1)%TOP.length])),is=(i,y)=>{let k=TOP[(i+TOP.length)%TOP.length][0];return k==='decks'||k==='high'&&y>DECK+1}
 TOP.forEach((p,i)=>{let o=above[i],last=above.at(i-1),next=above[(i+1)%TOP.length],join=y=>[is(i-1,y)?bend(last,o):along(o,last,1),is(i+1,y)?i+1===STREET&&y<DECK+1?[bend(o,next)+.02]:bend(o,next):along(o,next,-1)]
  if(i===STREET){decks(o,0,o.l,{from:DECK+STOREY,join});decks(o,HALL.a1,o.l,{to:DECK+STOREY,join:y=>[null,join(y)[1]]});hall()}else if(p[0]==='decks')decks(o,0,o.l,{join})
  if(p[0]==='high'){wall(o,0,o.l,DECK,DECK+STOREY,PLASTER);for(let x=BAY/2;x<o.l;x+=BAY/2)wall(o,x-.025,x+.025,DECK,DECK+STOREY,0xa3a194,.02,8,'trim');decks(o,0,o.l,{from:DECK+STOREY,join})}
  if(p[0]==='bare'){wall(o,0,o.l,CAFE_TOP-.4,EAVE,PLASTER);wall(o,0,o.l,17,17.05,0xa3a194,.02,8,'trim')}})
 // seen over the lower corner: the wall of the upper decks goes down to its roof
 {let o=edge([-52.4,97.6],[-51.2,34]);wall(o,0,o.l,DECK-.3,DECK,PLASTER)}
 {let o=edge([-93.6,-71],[-83.2,-71.5]);wall(o,0,o.l,DECK-.3,DECK,PLASTER)}
 // and on both sides of the cafe, whose roof is higher than the first deck
 wall(edge([38.4,-88],[38.4,-87]),0,1,DECK,CAFE_TOP,PLASTER);wall(edge([28.7,-95.5],[29.2,-95.5]),0,.5,CAFE_TOP-.4,EAVE,PLASTER)}
// the round bay at the top of Dreyer Street: a cafe with a planted sill, white panels and a band of windows over it, and two
// white sunshades, the upper one like an open fan
function cafe(sides){
 let line=[...sides.map(o=>o.p),sides.at(-1).q],fan=(b0,b1,y0,y1,n,w)=>{ // rings that follow the wall, and ribs across them
  let ring=k=>{let b=b0+(b1-b0)*k,r=beyond(line,b);r[0]=[line[0][0],line[0][1]-b];return r},y=k=>y0+(y1-y0)*k
  for(let i=0;i<=n;i++){let k=i/n,r=ring(k);for(let j=0;j<r.length-1;j++)beam('trim',P(...r[j],y(k)),P(...r[j+1],y(k)),i===n?w*1.6:w)}
  let a=ring(0),c=ring(1);for(let j=0;j<line.length-1;j++){let m=Math.max(2,Math.round(sides[j].l/1.1));for(let i=j?1:0;i<=m;i++){let q=r=>[0,1].map(v=>r[j][v]+(r[j+1][v]-r[j][v])*i/m);beam('trim',P(...q(a),y0),P(...q(c),y1),w)}}}
 for(let o of sides){let up=h=>x=>o.g(x)+h,n=Math.max(1,Math.round(o.l/1.5))
  // the windows stand back between the piers, behind a bed of plants: nothing of it is on the pavement
  let a=.45,c=o.l-.45,d=-.45,panes=Math.max(2,Math.round((c-a)/1.3)),across=(y0,y1,colour,out)=>face('shell',[o.pt(a,0,y0),o.pt(c,0,y1),o.pt(c,d,y1),o.pt(a,d,y0)],[0,0,out],colour)
  wall(o,0,o.l,up(-1.6),up(1.15),MOSS);across(o.g(a)+1.05,o.g(c)+1.05,0x4a3b2c,1);wall({...o,n:o.n.map(v=>-v)},a,c,up(1.05),up(1.15),MOSS,-.02);wall(o,a,c,up(1.05),up(3.35),WHITE,d,19,'shell',[panes,2,.07,.25]);wall(o,a,c,up(1.1),up(1.75),0xd98a4a,d+.02,19,'trim',[panes,1,.07,.25])
  wall(o,a,c,up(3.05),up(HEAD),0x232528,d+.1);wall(o,a,c,up(3.05),up(3.22),0xf0c02e,d+.14,8,'trim');across(o.g(a)+HEAD,o.g(c)+HEAD,LOWER,-1)
  for(let [x0,x1] of [[0,a],[c,o.l]]){wall(o,x0,x1,up(1.15),up(HEAD),PLASTER);let x=x0?c:a;face('shell',[o.pt(x,0,o.g(x)+1.05),o.pt(x,d,o.g(x)+1.05),o.pt(x,d,o.g(x)+HEAD),o.pt(x,0,o.g(x)+HEAD)],o.u.map(v=>x0?-v:v),LOWER)}
  for(let x=a+.2;x<c-.1;x+=.42)leaves(...o.spot(x,-.22),o.g(x)+1.02,.38,Math.round(x*9))
  wall(o,0,o.l,up(HEAD),6.4,LOWER);wall(o,0,o.l,6.4,9.4,0xe9ecea);for(let y of [6.4,7.9,9.4])wall(o,0,o.l,y-.04,y+.04,WHITE,.05,8,'trim');for(let i=0;i<=n;i++)wall(o,clamp(o.l*i/n-.04,0,o.l-.08),clamp(o.l*i/n+.04,.08,o.l),6.4,11.4,WHITE,.05,8,'trim');wall(o,0,o.l,9.3,11.4,WHITE,.02,19,'shell',[n,1,.05,.25]);wall(o,0,o.l,11.4,CAFE_TOP,PLASTER)}
 fan(.1,1.5,HEAD+.35,HEAD+.05,4,.07);fan(.1,2.1,11.9,13.1,5,.09)
 // white pipes up the corners, with their fins above the shade
 for(let [o,x] of [[sides[0],.36],[sides[1],.36],[sides[2],.36],[sides[2],sides[2].l-.36],[sides[3],sides[3].l-.3]])strut(o,x,CAFE_TOP+1.2)
 flat('shell',[[29.2,-95.53],...line.slice(1),[38.4,-87],[29.2,-87]],[],CAFE_TOP,0xc9c7bd)}
// the corner of Dreyer Street and Warwick Street: Woolworths behind yellow windows, under a canopy with an arch over it
function woolworths(east,turn,south){
 for(let o of [east,turn])plain(o,0,o.l,DECK,{struts:false,hoods:false,band:false})
 let g=Math.min(east.g(2),south.g(6)),y=g+3.75,end=south.spot(6.4),line=[east.spot(.2),east.q,turn.q,end],out=beyond(line,2.7);prism('shell',[...line,...out.slice().reverse()],y,y+.5,0xd6d3c6);prism('shell',[...beyond(line,2.5),...beyond(line,2.85).reverse()],y+.35,y+.62,WHITE)
 for(let [o,a,c] of [[east,.5,east.l],[turn,0,turn.l]])for(let n=Math.round((c-a)/1.45),i=0;i<n;i++){let x=a+(c-a)*i/n,z=a+(c-a)*(i+1)/n;wall(o,x+.05,z-.05,g+.12,g+3.3,i%3===1?0xeef0ee:0xf2cf2a,.06);if(i||o===east)wall(o,x-.05,x+.05,g-.5,g+3.5,0x202325,.1,8,'trim');else beam('trim',o.pt(0,.04,g-.5),o.pt(0,.04,g+3.5),.16,0x202325);if(i%3!==1){wall(o,x+.35,z-.35,g+1.9,g+2.5,0x26292b,.08,8,'trim');wall(o,x+.35,z-.35,g+1.2,g+1.35,0x26292b,.08,8,'trim')}}
 for(let q of [beyond(line,2.3)[1],beyond(line,2.3)[2],east.spot(1.2,2.3),south.spot(6,2.3)]){beam('trim',P(...q,g-.6),P(...q,y),.32,0x26292b);block_(...q,.25)}
 // the arch: a round front on the canopy and a round roof back to the wall
 let m=4.2,R=3.3,n=16,c=(i,r,b)=>{let t=PI*i/n;return east.pt(m-r*cos(t),b,y+.5+r*sin(t))};for(let i=0;i<n;i++){let up=[east.n[0]*0-east.u[0]*cos(PI*(i+.5)/n),-east.u[1]*cos(PI*(i+.5)/n),sin(PI*(i+.5)/n)]
  face('shell',[c(i,R,2.75),c(i+1,R,2.75),c(i+1,R-.55,2.75),c(i,R-.55,2.75)],east.n,0xc9c6b8);face('shell',[c(i,R-.55,2.55),c(i+1,R-.55,2.55),east.pt(m,2.55,y+.5)],east.n,PLASTER);face('shell',[c(i,R-.55,2.55),c(i+1,R-.55,2.55),c(i+1,R-.55,2.75),c(i,R-.55,2.75)],up.map(v=>-v),LOWER);face('shell',[c(i,R,0),c(i+1,R,0),c(i+1,R,2.75),c(i,R,2.75)],up,0xc9c6b8)}
 box_(east,m-2.6,m+2.6,2.6,2.95,y-.35,y+.5,0x1c1e20);sign('WOOLWORTHS',east.pt(m,2.98,y+.07),east.n,4.6,.62)
 sign('CAVENDISH SQUARE',south.pt(3.2,2.88,y+.24),south.n,4.4,.42,'#3a3f43')}
// Cavendish Street from Warwick Street up the hill: offices, the round ramp over the way in to the parking, a clothes shop,
// the main entrance with the name and the red sign over it, a restaurant, a bank and the way out of the parking
function cavendishStreet(offices,parking,hm,bank){
 let o=offices,over=30,n=3,w=over/n,bare={struts:false,hoods:false,band:false}
 for(let i=0;i<n;i++){let a=i*w,c=a+w,g=o.g(a+w/2);windows(o,a+.5,c-.5,{h:2.9,fascia:i===1?0xb8322c:0xeeeee9,rows:1});for(let x of [a,c-.5])slab(o,x,x+.5,0,.12,g-2,DECK,PLASTER,'shell');wall(o,a+.5,c-.5,x=>o.g(x)+HEAD,DECK,PLASTER)
  wall(o,a+1.4,c-1.4,g+4.9,g+6.7,STEEL,.05,19,'trim',[4,1,.05,.25]);let N=8,r=k=>.2+1.3*sin(PI*k/N),x=k=>a+.4+(w-.8)*k/N
  for(let k=0;k<N;k++){let q=(k,y,t=1)=>o.pt(x(k),r(k)*t,g+y);face('trim',[q(k,3.6),q(k+1,3.6),q(k+1,4.6),q(k,4.6)],o.n,PLASTER);face('trim',[q(k,3.6,0),q(k+1,3.6,0),q(k+1,3.6),q(k,3.6)],[0,0,-1],LOWER);face('trim',[q(k,4.6,0),q(k+1,4.6,0),q(k+1,4.6),q(k,4.6)],[0,0,1],LOWER);for(let y of [5,5.3,5.6])beam('trim',q(k,y),q(k+1,y),y>5.5?.07:.03,0xc9cccd)}}
 // the foot of the round ramp: a green-grey wall with a gate, a white band, and open decks in a frame of white pipes
 let low=(o,a,c)=>{slab(o,a,c,0,.4,x=>o.g(x)+3.4,x=>o.g(x)+4.7,WHITE,'shell');wall(o,a,c,x=>o.g(x)+4.6,DECK-STOREY+.8,PLASTER);decks(o,a,c,{from:DECK-STOREY+.1,to:DECK+.1,frame:x=>o.g(x)+4.6,sky:true,join:()=>[null,bend(offices,parking)]})}
 for(let [a,c] of [[over,38],[39.6,o.l]])wall(o,a,c,x=>o.g(x)-1.6,x=>o.g(x)+3.45,MOSS);gate(o,38,39.6,3.4);low(o,over,o.l)
 o=parking;{let [,t]=garage(o,2.2,11,['PARKING','ENTRANCE / EXIT'],{h:3,high:2,deep:7,board:[1.6,11.4]});wall(o,0,1.6,x=>o.g(x)-1.6,x=>o.g(x)+3.45,MOSS);slab(o,0,1.6,0,.4,x=>o.g(x)+3.4,x=>o.g(x)+4.7,WHITE,'shell');wall(o,0,1.6,x=>o.g(x)+4.6,t,PLASTER);wall(o,1.6,2.2,x=>o.g(x)-1.6,t-2,MOSS);wall(o,11,12,x=>o.g(x)-1.6,t-2,MOSS);wall(o,11.4,12,t-2,t,PLASTER);wall(o,0,12,t,DECK-STOREY+1.5,PLASTER);decks(o,0,9.2,{from:DECK-STOREY+.1,to:DECK+.1,frame:t+.05,sky:true,join:()=>[bend(offices,parking),null]});wall(o,9.2,12,DECK-STOREY+1.4,DECK,PLASTER)}
 plain(o,12,13.2,DECK,bare);gate(o,13.2,15.2);wall(o,13.2,15.2,x=>o.g(x)+2.85,DECK,PLASTER);plain(o,15.2,o.l,DECK,bare);strut(o,12.6,DECK+2);{let g=o.g(18);wall(o,16.4,18.4,g,g+2.3,0xb4b4ab,.06);wall(o,17.38,17.42,g,g+2.3,0x85857d,.08,8,'trim');wall(o,19.6,21,g+2.5,g+3.4,0x8c7f74,.05)}
 o=hm;{let g=o.g(5);plain(o,0,9,DECK,bare);slab(o,2.6,7.4,0,.3,g+.95,g+3.35,WHITE);wall(o,3,7,g+1.25,g+3.05,0x3b4668,.33);wall(o,3.5,6.5,g+1.5,g+2.8,0xcfd6d8,.35,19,'trim',[1,1,.05,.25])
  box_(o,9,12,0,.55,g-1.6,g+HEAD+.3,LOWER,'shell');wall(o,9,12,g+HEAD,DECK,PLASTER);sign('H&M',o.pt(10.5,.6,g+2.1),o.n,2.1,1.25,'#cf1f2a',null,'italic 700 88px Georgia')
  windows(o,12,28.5,{h:3.1,rows:1,pane:2.7,tint:0x9a9f9f,fascia:LOWER});wall(o,12,28.5,x=>o.g(x)+HEAD,DECK,PLASTER);slab(o,12,28.5,0,1.7,o.g(20)+3.75,o.g(20)+4.15,0xa3a59f)
  wall(o,28.5,o.l,x=>o.g(x)-1.6,DECK,PLASTER);for(let x of [29.2,30.8])wall(o,x,x+1.3,o.g(30)+.4,o.g(30)+3,0xc06a34,.05)}
 o=bank;{let g=o.g(10);wall(o,0,7.2,x=>o.g(x)-1.6,DECK,PLASTER);wall(o,7.2,14.8,x=>o.g(x)-1.6,g+1.15,PLASTER);wall(o,7.2,14.8,g+1.15,g+3,WHITE,.02,19,'shell',[4,2,.06,.25]);wall(o,7.2,14.8,g+3,DECK,PLASTER);slab(o,7,15,0,.4,g+3.05,g+3.25,WHITE)
  plain(o,14.8,26,DECK,bare);let v=o.g(29);wall(o,26,34,x=>o.g(x)-1.6,v+.95,MOSS);wall(o,26,34,v+.95,v+3.3,0x2f8a5f,.03,19,'shell',[5,1,.05,.25]);wall(o,26.2,29,v+1,v+3.25,0x1f7a4d,.06);sign(['Open a','new account'],o.pt(27.6,.1,v+2.3),o.n,2,.9);wall(o,26,34,v+3.3,DECK,PLASTER)
  plain(o,34,35.6,DECK,bare);strut(o,34.8,DECK+2);gate(o,35.6,37.4);wall(o,35.6,37.4,x=>o.g(x)+2.85,DECK,PLASTER)
  let [,t]=garage(o,37.8,45.4,['PARKING','EXIT'],{h:3.1,high:1.8,deep:7,board:[36.9,o.l]});wall(o,37.4,37.8,x=>o.g(x)-1.6,t-1.8,LOWER);wall(o,45.4,o.l,x=>o.g(x)-1.6,t-1.8,LOWER);wall(o,37.4,o.l,t-.02,DECK,PLASTER)}
 entry()}
// the main entrance, at the corner of two of the walls: a deep grey frame round a white board and a strip of green glass
function entry(){
 let d=DOORS[2],g=ground(d.e-1,d.s),W=-88.6,back=-84.4,q=(s,y,b=0)=>P(W-b,s,g+y),out=[-1,0];box('shell',W,back,-27,-13,g+HEAD-.35,g+8.4,SLATE)
 for(let [s0,s1,c] of [[-27,-25.6,SLATE],[-14.2,-13,0x6b625c]]){box('shell',W+.05,back,s0,s1,g-1.6,g+HEAD-.35,c);blockLine([W+.7,(s0+s1)/2],[back,(s0+s1)/2],.65)}
 box('trim',W-.12,W,-25.9,-16.4,g+4.75,g+7.75,WHITE);brand(q(-21.15,6.25,.15),out,9.3,2.8,{ink:'#3b4046',board:'#f4f4f1',lines:['CAVENDISH SQUARE']});face('trim',[q(-16.2,4.75,.05),q(-13.4,4.75,.05),q(-13.4,7.75,.05),q(-16.2,7.75,.05)],out,0x9db8a4)
 for(let s=-25.6;s<-13.3;s+=.55)box('trim',W-.28,W,s,s+.09,g+4.05,g+4.3,0x8a8f91);box('trim',W-.4,W-.28,-25.7,-13.3,g+4,g+4.4,0x8a8f91)
 sign('Welcome to Cavendish Square',P(d.e-.42,d.s,g+3.3),out,5,.42,'#33383c','#e9d9a8')
 // the red sign, a square ring that is open on one side
 let y=g+8.95,s=-18.9,a=2.5,t=.62;for(let [s0,s1,y0,y1] of [[s,s+t,y,y+a],[s,s+a,y,y+t],[s,s+a,y+a-t,y+a],[s+a-t,s+a,y,y+a*.4],[s+a-t,s+a,y+a*.62,y+a]])box('trim',W+.35,W+.75,s0,s1,y0,y1,0xd23a3f);box('trim',W+.75,-83,s+.6,s+a-.6,y+.7,y+1.6,LOWER)
 for(let s of [-28.6,-30]){let e=-88.5+(s+20.8)*.17-.7,h=ground(e,s);post(e,s,h-.1,h+.75,.34,0x2d3336);for(let k=0;k<5;k++)leaves(e,s,h+.6+k*.3,.55-.05*k,k);block_(e,s,.35)}}

// ---------------------------------------------------------------- the roof, green, with a square well over the round court
function roof(){
 let over=.6,grown=UPPER.map((p,i)=>{let a=UPPER[(i+UPPER.length-1)%UPPER.length],b=UPPER[(i+1)%UPPER.length],o=edge(a,p),q=edge(p,b),k=over/Math.max(.5,1+o.n[0]*q.n[0]+o.n[1]*q.n[1]);return [p[0]+(o.n[0]+q.n[0])*k,p[1]+(o.n[1]+q.n[1])*k]})
 flat('shell',grown,[WELL],EAVE+.8,ROOF,1,21);flat('shell',grown,[WELL],EAVE,0xb9b5a9,-1)
 grown.forEach((p,i)=>{let o=edge(p,grown[(i+1)%grown.length]);wall(o,0,o.l,EAVE-.35,EAVE+.8,GREEN);wall({...o,n:o.n.map(v=>-v)},0,o.l,EAVE-.35,EAVE,0x2e4f36)})
 for(let i=0;i<4;i++){let a=WELL[i],b=WELL[(i+1)%4],m=[-(a[0]+b[0])/2+.8,-(a[1]+b[1])/2];both('shell',[P(...a,WELL_FLOOR),P(...b,WELL_FLOOR),P(...b,EAVE+.8),P(...a,EAVE+.8)],m,i===2?RED:PLASTER);let l=hypot(...m),r=([e,s])=>[e+m[0]/l*.04,s+m[1]/l*.04];face('shell',[P(...r(a),EAVE-.4),P(...r(b),EAVE-.4),P(...r(b),EAVE+.8),P(...r(a),EAVE+.8)],m,GREEN)}
 // the dome in the well
 let [e,s,r]=DOME,n=24,ring=Array.from({length:n},(_,i)=>[e+r*cos(i*2*PI/n),s+r*sin(i*2*PI/n)]);flat('shell',WELL,[ring],WELL_FLOOR,0x9a968b)
 for(let i=0;i<n;i++){let p=ring[i],q=ring[(i+1)%n],m=[(p[0]+q[0])/2-e,(p[1]+q[1])/2-s],D=(j,k)=>{let a=j/5*PI/2,w=ring[(i+k)%n];return P(e+(w[0]-e)*cos(a),s+(w[1]-s)*cos(a),17.2+4.4*sin(a))}
  face('shell',[P(...p,WELL_FLOOR),P(...q,WELL_FLOOR),P(...q,14.6),P(...p,14.6)],m,WHITE);glazed('shell',[P(...p,14.6),P(...q,14.6),P(...q,17.2),P(...p,17.2)],m,2,1,WHITE,.08)
  for(let j=0;j<5;j++)glazed('shell',j<4?[D(j,0),D(j,1),D(j+1,1),D(j+1,0)]:[D(4,0),D(4,1),D(5,0)],[m[0]/r,m[1]/r,.4+j],1,1,0x7f8c92,.09)}
 // raised strips along the roof, and rows of solar panels
 for(let [e0,e1,s0,s1,h] of [[-46,-44,-90,34,.7],[-80,-47,-49,-47.6,.6],[-80,-47,-22,-20.6,.6],[-42,33,-52,-50.6,.8],[-42,33,-34,-32.6,.8],[-42,33,29,30.4,.7],[-42,12,63,70,2.2],[-73,-52,-14,-3,2.4]])box('shell',e0,e1,s0,s1,EAVE+.7,EAVE+.8+h,h>2?0x7d8f5c:ROOF)
 for(let [e0,e1,s0,s1] of [[-80,-62,-86,-52],[-59,-48,-86,-52],[-80,-62,-45,-24],[-59,-48,-45,-24],[-40,30,-88,-71],[-40,30,-49,-36],[-40,30,-31,-18],[20,33,-12,24],[-40,-18,17,27],[-14,16,17,27],[-40,-6,34,46],[0,30,34,46],[-40,30,50,60],[14,30,63,76]])
  for(let s=s0;s<s1-1.8;s+=2.6)both('shell',[P(e0,s+1.9,EAVE+.95),P(e1,s+1.9,EAVE+.95),P(e1,s,EAVE+1.4),P(e0,s,EAVE+1.4)],[0,.3,1],0x8a94a4,19,[Math.round((e1-e0)/1.1),1,.05,.25])
 // the lower corners: a green roof with the round ramp in it, and the open deck by Vineyard Road with its white sails
 flat('shell',[[-51.2,34],[-52.4,97.8],[-52.4,95.8],[-58.7,95.8],[-58.7,84.2],[-60.1,84.2],[-72.2,42.9],[-74.8,34]],[],DECK,ROOF)
 {let o=edge([-60.1,84.2],[-72.2,42.9]);box_(o,0,30,-.25,0,DECK,DECK+.9,PLASTER,'shell')}
 {let c=[-87.6,-84.7],ring=Array.from({length:16},(_,i)=>[c[0]+4.6*cos(i*PI/8),c[1]+4.6*sin(i*PI/8)]),y=DRUM_TOP-.98;flat('shell',[[-83.2,-71.5],[-83.2,-97.4],[-90.6,-92.6],[-94.2,-88.3],[-95.3,-84.2],[-93.5,-71]],[],y,0x77766f)
  flat('shell',ring,[],y+.03,0x3c3f3d);ring.forEach((p,i)=>{let q=ring[(i+1)%16],m=[(p[0]+q[0])/2-c[0],(p[1]+q[1])/2-c[1]];both('shell',[P(...p,y),P(...q,y),P(...q,y+1.1),P(...p,y+1.1)],m,WHITE);if(i%2)return
   let a=(i+1)*PI/8,l=[c[0]+7.4*cos(a),c[1]+7.4*sin(a)];if(l[0]>-83.6)return;beam('trim',P(...l,y),P(...l,y+4.4),.12);both('trim',[P(...p,y+2.6),P(...ring[(i+2)%16],y+2.6),P(...l,y+4.3)],[0,0,1],WHITE)})}}
// the round ramp: rings of low wall with dark gaps between them round an open middle
function spiral(){
 let [e,s,r]=SPIRAL,n=28,Q=(i,q,y)=>P(e+q*cos(i*2*PI/n),s+q*sin(i*2*PI/n),y),pitch=3.2
 for(let i=0;i<n;i++){let m=(i+.5)*2*PI/n,out=[cos(m),sin(m)],back=out.map(v=>-v),lift=k=>k/n*pitch
  for(let t=0;t<3;t++){let y=k=>DECK-.6+t*pitch+lift(k),j=i+1
   face('shell',[Q(i,r,y(i)),Q(j,r,y(j)),Q(j,r,y(j)+1.3),Q(i,r,y(i)+1.3)],out,PLASTER);face('shell',[Q(i,r-.2,y(i)),Q(j,r-.2,y(j)),Q(j,r-.2,y(j)+1.3),Q(i,r-.2,y(i)+1.3)],back,LOWER);face('shell',[Q(i,r-.2,y(i)+1.3),Q(j,r-.2,y(j)+1.3),Q(j,r,y(j)+1.3),Q(i,r,y(i)+1.3)],[0,0,1],PLASTER)
   let inner=r-5.4;face('shell',[Q(i,inner,y(i)+.35),Q(j,inner,y(j)+.35),Q(j,r-.2,y(j)+.35),Q(i,r-.2,y(i)+.35)],[0,0,1],0x7b7a76);face('shell',[Q(i,inner,y(i)),Q(j,inner,y(j)),Q(j,r,y(j)),Q(i,r,y(i))],[0,0,-1],0x8f8b81)
   face('shell',[Q(i,inner,y(i)),Q(j,inner,y(j)),Q(j,inner,y(j)+1.3),Q(i,inner,y(i)+1.3)],back,PLASTER);face('shell',[Q(i,inner,y(i)+1.3),Q(j,inner,y(j)+1.3),Q(j,inner+.2,y(j)+1.3),Q(i,inner+.2,y(i)+1.3)],[0,0,1],PLASTER);face('shell',[Q(i,inner+.2,y(i)),Q(j,inner+.2,y(j)),Q(j,inner+.2,y(j)+1.3),Q(i,inner+.2,y(i)+1.3)],out,LOWER)}
  for(let [k,t,m] of [[0,0,-1],[n,2,1]])if(k===i+(k>0)){let y=DECK-.6+t*pitch+lift(k),a=k*2*PI/n,d=[-sin(a)*m,cos(a)*m];for(let [p,q,h] of [[r-5.4,r,.35],[r-5.4,r-5.2,1.3],[r-.2,r,1.3]])face('shell',[Q(k,p,y),Q(k,q,y),Q(k,q,y+h),Q(k,p,y+h)],d,LOWER)}
  if(i%4===0)beam('shell',Q(i,r-.3,DECK-.3),Q(i,r-.3,DECK+8+lift(i)),.5,0xaaa597);if(i%2===0)beam('trim',Q(i,r+.3,DECK-.2),Q(i,r+.3,DECK+7.4+lift(i)),.13)
  for(let t=0;t<3;t++)beam('trim',Q(i,r+.3,DECK+.8+t*pitch+lift(i)),Q(i+1,r+.3,DECK+.8+t*pitch+lift(i+1)),.12)}}
// dark red stair towers with a line of small windows
function tower(e0,e1,s0,s1,top,sides){let low=Math.min(ground(e0-1,s0-1),ground(e1+1,s1+1),ground(e1+1,s0-1))-1.5;box('shell',e0,e1,s0,s1,low,top,RED);box('shell',e0-.12,e1+.12,s0-.12,s1+.12,top,top+.3,0x8b3d36)
 for(let [m,n,ne,ns] of sides)for(let y=3.4;y<top-1.5;y+=3.2){let a=[m+ne*.06,n+ns*.06],w=.6,q=(d,h)=>P(a[0]-ns*d,a[1]+ne*d,y+h);face('trim',[q(-w,0),q(w,0),q(w,1.15),q(-w,1.15)],[ne,ns],0xe6e4de,19,[2,3,.1,0])}}

// ---------------------------------------------------------------- the ramp up from Warwick Street, on slanting columns
const RAMP={a0:.6,flat:10,a1:67.3,b0:.5,b1:4.3},HALL={a0:.3,a1:62.3,back:33,gate:9.4,floor:DECK+.1,top:DECK+STOREY-.2}
const south=()=>edge([28.3,82.7],[-45.4,102.6]),climb=o=>{let {flat,a1}=RAMP,g=o.g(a1);return a=>DECK+.1-(DECK+.1-g)*clamp((a-flat)/(a1-flat),0,1)}
function ramp(){
 let o=south(),{a0,a1,b0,b1}=RAMP,n=16,y=climb(o),x=[a0,3.6,6.6,HALL.gate,RAMP.flat,...Array.from({length:n},(_,i)=>RAMP.flat+(a1-RAMP.flat)*(i+1)/n)]
 x.slice(1).forEach((c,i)=>{let a=x[i],deep=.75,q=(t,b,d)=>o.pt(t,b,Math.max(y(t)+d,o.g(t)-.6)),inner=c<=HALL.gate?0:b0,top=(t,b)=>o.pt(t,b,Math.max(y(t),ground(...o.spot(t,b))+.03))
  face('shell',[top(a,inner),top(c,inner),top(c,b1),top(a,b1)],[0,0,1],0x73736f,13);if(y(c)-o.g(c)>.8)face('shell',[q(a,inner,-deep),q(c,inner,-deep),q(c,b1,-deep),q(a,b1,-deep)],[0,0,-1],0x8f8b81,13)
  if(i===x.length-2)return // the way on stays open
  for(let b of inner?[b0,b1]:[b1]){let k=b===b1?1:-1;face('shell',[q(a,b,-deep),q(c,b,-deep),q(c,b,1),q(a,b,1)],o.n.map(v=>v*k),0xbdb9ae);face('shell',[q(a,b-k*.2,0),q(c,b-k*.2,0),q(c,b-k*.2,1),q(a,b-k*.2,1)],o.n.map(v=>-v*k),0xa8a499);face('shell',[q(a,b,1),q(c,b,1),q(c,b-k*.2,1),q(a,b-k*.2,1)],[0,0,1],0xbdb9ae)}})
 for(let [a,b,k] of [[HALL.gate,b0,-1],[x.at(-2),b0,1],[x.at(-2),b1,1]]){let d=b===b1?-.2:.2,q=(b,h)=>o.pt(a,b,Math.max(y(a)+h,o.g(a)-.6));face('shell',[q(b,-.75),q(b+d,-.75),q(b+d,1),q(b,1)],o.u.map(v=>v*k),0xb4b0a5)}
 for(let a of [7.6,14.5,21.5,28.5,35.5,42.5,49]){let h=y(a)-.75,f=o.g(a);if(h-f<2.2)continue;beam('trim',o.pt(a,3.7,f-.5),o.pt(a,3.7,h),.5,0xb3b1a6,.6);beam('trim',o.pt(a,b0,h-.25),o.pt(a,b1,h-.25),.5,0xaaa69b,.6);block_(...o.spot(a,3.7),.35)}
 for(let k of [0,1])face('shell',[o.pt(a0+k*.2,-k*.3,DECK-.65),o.pt(a0+k*.2,b1,DECK-.65),o.pt(a0+k*.2,b1,DECK+1.1),o.pt(a0+k*.2,-k*.3,DECK+1.1)],o.u.map(v=>k?v:-v),k?0xa8a499:0xbdb9ae);face('shell',[o.pt(a0,0,DECK+1.1),o.pt(a0+.2,0,DECK+1.1),o.pt(a0+.2,b1,DECK+1.1),o.pt(a0,b1,DECK+1.1)],[0,0,1],0xbdb9ae)
 both('shell',[o.pt(HALL.gate,0,DECK-.65),o.pt(HALL.gate,b0,DECK-.65),o.pt(HALL.gate,b0,DECK+1.1),o.pt(HALL.gate,0,DECK+1.1)],o.u.map(v=>-v),0xbdb9ae)
 {let a=a1-5,f=o.g(a);for(let b of [b0+.1,b1-.1])beam('trim',o.pt(a,b,y(a)+.99),o.pt(a,b,f+4.7),.2,0xd0b13a);slab(edge(o.spot(a,b1+.05),o.spot(a,b0-.05)),0,b1-b0+.1,-.12,.12,f+3.9,f+4.9,0x1f2123);wall(edge(o.spot(a,b0-.05),o.spot(a,b1+.05)),0,b1-b0+.1,f+3.9,f+4.9,0x1f2123,.12,8,'trim');sign(['CAVENDISH SQUARE','PARKING ENTRANCE'],o.pt(a+.15,(b0+b1)/2,f+4.4),o.u,3.8,.9)}
 // what stops a car up there. Where the ramp is too low to go under, its sides reach down to the ground
 let fence=(a,b,c,d,lo,hi,r=.1)=>furniture.push([...at(...o.spot(a,b)),...at(...o.spot(c,d)),r,false,false,Y+lo,Y+hi])
 x.slice(1,-1).forEach((c,i)=>{let a=x[i],low=t=>y(t)-o.g(t)<2.4,lo=low(c)?o.g(a)-1:Math.min(y(a),y(c))-.7,hi=Math.max(y(a),y(c))+1
  fence(a,b1-.1,c,b1-.1,lo,hi);if(c>HALL.gate)fence(a,b0+.1,c,b0+.1,lo,hi);if(low(c)&&!low(a))fence(a,b0+.1,a,b1-.1,lo,y(a)-.8)})
 fence(a0+.1,0,a0+.1,b1,DECK-.6,DECK+1.1)}
// The parking deck the ramp leads to: four rows of bays and one across the far end, with aisles all the way round. Its places
// are lists of [along the wall, metres in from it, which way the row faces: 0 across the wall, 1 along it]
const WAY_IN=22.7 // where along the back wall the door to the mall is, in place of two bays
const BAYS=[...[2.7,13.7,18.7,30.1].flatMap(b=>Array.from({length:15},(_,i)=>[11+i*2.6,b,0])).filter(([a,b])=>b<30||Math.abs(a-WAY_IN)>2),...Array.from({length:8},(_,i)=>[59.4,7.3+i*2.6,1])]
const PILLARS=[[5,.2],[16.2,0],[27.8,0]].flatMap(([b])=>Array.from({length:6},(_,i)=>[9.7+i*7.8,b]))
// what shows through the glass of the door up there: a lane between parked cars with the light of the foyer at its end
function lane(g,w,h){
 let to=(x,y,k)=>[w/2+(x-.5)*w*k,h*.48+(y-.48)*h*k],poly=(c,...p)=>{g.fillStyle=c;g.beginPath();for(let q of p)g.lineTo(...q);g.fill()},slab=(c,x0,x1,y0,y1,k)=>poly(c,to(x0,y0,k),to(x1,y0,k),to(x1,y1,k),to(x0,y1,k))
 slab('#cfcbbf',0,1,0,1,1.1);poly('#aeaa9f',to(-.6,1,1),to(-.6,1,.15),to(1.6,1,.15),to(1.6,1,1));poly('#e4e1d6',to(-.6,0,1),to(-.6,0,.15),to(1.6,0,.15),to(1.6,0,1))
 slab('#fff2d6',.02,.98,.05,1,.15);slab('#2c5a86',.02,.98,.05,.24,.15);for(let x of [.02,.26,.5,.74,.98])slab('#8f979b',x-.02,x+.02,.05,1,.15);for(let k=1;k>.17;k*=.86)slab('rgba(246,244,236,.85)',.42,.58,.985,1,k)
 for(let [i,k] of [.18,.22,.27,.34,.44,.6,.86,1.3].entries())for(let m of [0,1]){let x=u=>m?1-u:u,c=['#e8eaeb','#24272b','#8b1f22','#b9bec1','#23406b','#5d6468','#f4f4f2'][(i*3+m*2)%7];if((i+m)%4===3){slab('#bdb9ae',x(.02),x(.1),0,1,k);slab('#e9b52e',x(.02),x(.1),.8,.9,k);continue}
  slab('#4b4944',x(-.6),x(.2),.97,1.01,k);slab(c,x(-.6),x(.2),.68,.94,k);poly('#1a2126',to(x(-.6),.68,k),to(x(-.5),.48,k),to(x(.08),.48,k),to(x(.15),.68,k));slab('#17191b',x(.02),x(.12),.88,1,k)}
 for(let k of [.9,.62,.43,.3,.21])for(let x of [.36,.64])poly('#ffffff',to(x-.02,.01,k),to(x+.02,.01,k),to(x+.02,.01,k*.82),to(x-.02,.01,k*.82))}
function hall(){
 let o=south(),{a0,a1,back,gate,floor,top}=HALL,q=(a,b,y)=>o.pt(a,-b,y),in_=o.n.map(v=>-v),up=(a,c,b,d,y,colour,kind='trim',type=8,k=1)=>face(kind,[q(a,b,y),q(c,b,y),q(c,d,y),q(a,d,y)],[0,0,k],colour,type)
 for(let i=0;i<6;i++)for(let j=0;j<3;j++){let a=a0+(a1-a0)*i/6,c=a0+(a1-a0)*(i+1)/6,b=back*j/3,d=back*(j+1)/3;up(a,c,b,d,floor,0x73736f,'shell',13);up(a,c,b,d,top,0xa5a298,'shell',13,-1)}
 let side=(a,k)=>{for(let j=0;j<3;j++){let b=back*j/3,d=back*(j+1)/3;face('shell',[q(a,b,floor),q(a,d,floor),q(a,d,top),q(a,b,top)],o.u.map(v=>v*k),0xa3a096);face('trim',[q(a+k*.02,b,floor),q(a+k*.02,d,floor),q(a+k*.02,d,floor+.9),q(a+k*.02,b,floor+.9)],o.u.map(v=>v*k),0x4f6b57)}}
 side(a0,1);side(a1,-1);for(let i=0;i<6;i++){let a=a0+(a1-a0)*i/6,c=a0+(a1-a0)*(i+1)/6;face('shell',[q(a,back,floor),q(c,back,floor),q(c,back,top),q(a,back,top)],o.n,0xa3a096);face('trim',[q(a,back-.02,floor),q(c,back-.02,floor),q(c,back-.02,floor+.9),q(a,back-.02,floor+.9)],o.n,0x4f6b57)}
 // the walls go on up behind the floors above, so that nobody can climb over them under the ceiling
 for(let [a,b,c,d,n] of [[a0-.06,1.95,a0-.06,back+.06,o.u],[a1+.06,1.95,a1+.06,back+.06,o.u],[a0-.06,back+.06,a1+.06,back+.06,o.n]])both('shell',[q(a,b,top-.4),q(c,d,top-.4),q(c,d,EAVE-.1),q(a,b,EAVE-.1)],n,0x3a3b3b)
 // and what lies between the ceiling and the roof is filled
 filled(o,a0-.05,a1+.05,-.03,-back-.05,top+.35,top+1);filled(o,a0-.05,a1+.05,-DEEP-.08,-back-.05,top+1.45,EAVE-.2)
 // the low wall along the street, open where the ramp comes in, and the edge of the floor above
 let rail=(a,c)=>{slab(o,a,c,-.2,0,DECK,DECK+1.1,PLASTER,'shell');wall({...o,n:in_},a,c,floor,DECK+1.1,LOWER,-.2);beam('trim',o.pt(a,-.1,DECK+1.42),o.pt(c,-.1,DECK+1.42),.05,0xc9cccd)};rail(gate,a1);wall(o,0,gate,DECK,floor,PLASTER);wall(o,0,a1,top,DECK+STOREY,PLASTER);wall(o,0,a0,floor,top,PLASTER)
 // beams and lamps under the ceiling, and a red pipe along the aisles
 for(let i=0;i<6;i++){let a=9.7+i*7.8;for(let [b,d] of [[.2,16.5],[16.5,back]])for(let k of [-1,1])face('trim',[q(a+k*.2,b,top-.35),q(a+k*.2,d,top-.35),q(a+k*.2,d,top),q(a+k*.2,b,top)],o.u.map(v=>v*k),0x98958b);up(a-.2,a+.2,.2,back,top-.35,0x8f8c83,'trim',8,-1);face('trim',[q(a-.2,.2,top-.35),q(a+.2,.2,top-.35),q(a+.2,.2,top),q(a-.2,.2,top)],o.n,0x98958b)}
 for(let b of [8.2,24.6]){for(let i=0;i<6;i++){let a=5.5+i*8;beam('trim',q(a,b,top-.12),q(a+1.6,b,top-.12),.16,0xfffbe8,.1)}beam('trim',q(a0,b+1.6,top-.45),q(a1,b+1.6,top-.45),.1,0xb23a2e)}
 for(let b of [4,16.5,29])beam('trim',q(5,b-.8,top-.12),q(5,b+.8,top-.12),.16,0xfffbe8,.1)
 for(let [a,b] of PILLARS){let w=.24;for(let [y0,y1,c] of [[floor,floor+.35,0x2a2b2c],[floor+.35,floor+.7,0xd9b32c],[floor+.7,floor+1.05,0x2a2b2c],[floor+1.05,top,0xb4b1a6]])for(let [m,n] of [[1,0],[-1,0],[0,1],[0,-1]]){let c0=[a+m*w-n*w,b+n*w-m*w],c1=[a+m*w+n*w,b+n*w+m*w];face(y1===top?'shell':'trim',[q(...c0,y0),q(...c1,y0),q(...c1,y1),q(...c0,y1)],o.u.map((v,i)=>v*m-o.n[i]*n),c)}}
 // the lines between the bays, arrows in the aisles
 let line=(a,c,b,d)=>up(a,c,b,d,floor+.015,0xe3e1d8),arrow=(a,b,u,v)=>{let r=(l,w)=>q(a+u*l-v*w,b+v*l+u*w,floor+.015);face('trim',[r(-1.3,-.09),r(.3,-.09),r(.3,.09),r(-1.3,.09)],[0,0,1],0xe3e1d8);face('trim',[r(.3,-.38),r(1.3,0),r(.3,.38)],[0,0,1],0xe3e1d8)}
 for(let [b,d] of [[.3,5.2],[11.2,21.2],[27.6,32.6]])for(let i=0;i<=15;i++)if(b<27||i!==5)line(9.65+i*2.6,9.75+i*2.6,b,d);line(9.7,48.7,16.15,16.25);for(let i=0;i<=8;i++)line(56.9,61.9,5.95+i*2.6,6.05+i*2.6)
 for(let a of [16,32,46])arrow(a,8.2,1,0);for(let a of [44,28,14])arrow(a,24.4,-1,0);arrow(52.8,16.4,0,1);arrow(4.6,20,0,-1);arrow(4.6,4.5,0,1)
 // the way into the mall: glass doors with light behind them, in a frame under a board, and a crossing from the aisle
 {let a=WAY_IN,b=back-.3,w=DOORS[5].w/2;picture(q(a,b+.1,floor+1.13),o.n,2*w,2.26,false,lane,.55)
  for(let i=0;i<=4;i++)beam('trim',q(a-w+i*w/2,b+.06,floor),q(a-w+i*w/2,b+.06,floor+2.26),i===2?.12:.07,0x2b2f31);for(let y of [.06,1.05])beam('trim',q(a-w,b+.06,floor+y),q(a+w,b+.06,floor+y),y<1?.12:.05,0x2b2f31)
  for(let m of [-1,1])slab(o,a+m*(w+.12)-.12,a+m*(w+.12)+.12,-back,-b+.1,floor,floor+2.3,0x2b2f31);slab(o,a-w-.24,a+w+.24,-back,-b+.2,floor+2.25,floor+2.86,0x2b2f31)
  sign('CAVENDISH SQUARE',q(a,b-.22,floor+2.56),o.n,3.9,.42);for(let y of [b-1.1,b-2.3])beam('trim',q(a-1.6,y,top-.12),q(a+1.6,y,top-.12),.16,0xfffbe8,.1)
  for(let i=0;i<7;i++)up(a-1.9,a+1.9,25.3+i,25.8+i,floor+.016,0xe3e1d8)}
 for(let i=0;i<8;i++)beam('trim',o.pt(.6+i*1.1,.02,top-.32),o.pt(1.7+i*1.1,.02,top-.32),.12,i%2?0x24262a:0xe0b72e) // how high a car may be
 sign('P1',q(a0+.03,16.5,floor+1.9),o.u,2.2,1.3,'#ffffff','#2c5a86');sign('P1',q(a1-.03,3,floor+1.9),o.u.map(v=>-v),2.2,1.3,'#ffffff','#2c5a86');sign('WAY OUT',q(6.5,back-.03,floor+2.2),o.n,2.8,.6,'#ffffff','#2a6e45')
 let fence=(a,b,c,d,lo=floor-.5,hi=top,r=.1)=>furniture.push([...at(...o.spot(a,-b)),...at(...o.spot(c,-d)),r,false,false,Y+lo,Y+hi])
 fence(gate,.1,a1,.1,floor-.5,DECK+1.1);fence(a0,back,a1,back);fence(a0,0,a0,back);fence(a1,0,a1,back);for(let [a,b] of PILLARS)fence(a,b,a,b,floor-.5,top,.28)}
// The surfaces up there as wheels and feet find them (deckAt in index.html): the ramp, the deck and, for the camera, its ceiling
let carried=false
function carry(){
 if(carried)return;carried=true;DOORS[5].y=Y+HALL.floor;let o=south(),y=climb(o),{flat,a1,b0,b1}=RAMP
 let lay=(a,c,b,d,y0,y1,h0=9,h1=9,deep=0)=>{let [x,z]=at(...o.spot(a,(b+d)/2)),[u,v]=at(...o.spot(c,(b+d)/2)),l=hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,w=Math.abs(d-b),r=w/2+2;deckCells.add(Math.min(x,u)-r,Math.min(z,v)-r,Math.max(x,u)+r,Math.max(z,v)+r,{x,z,u,v,dx,dz,l,w,w0:w,w1:w,y0:Y+y0,y1:Y+y1,h0,h1,n:-1,name:'',fill:false,a:0,b:0,ax:dz,az:-dx,bx:dz,bz:-dx,deep})}
 lay(HALL.a0,HALL.a1,0,-HALL.back,HALL.floor,HALL.floor);lay(HALL.a0,HALL.a1,0,-HALL.back,HALL.top+3,HALL.top+3,9,9,3.35);lay(RAMP.a0,flat,-.1,b1,HALL.floor,HALL.floor)
 for(let n=8,i=0;i<n;i++){let a=flat+(a1-flat)*i/n,c=flat+(a1-flat)*(i+1)/n;lay(a,c,b0,b1,y(a),y(c),Math.max(0,y(a)-o.g(a)),Math.max(0,y(c)-o.g(c)))}}
// the cars that stand there: about two in three places are taken
function parkedCars(){
 let o=south();return BAYS.flatMap(([a,b,k])=>{if(hash(a*3.1,b*7.7)>.66)return [];let [x,z]=at(...o.spot(a+(hash(b,a)-.5)*.25,-b)),d=way(...(k?o.u:o.n)),flip=hash(a,b+5)<.3?PI:0;return [[x,z,Math.atan2(d[0],d[2])+flip,true,Y+HALL.floor]]})}

// ---------------------------------------------------------------- Dreyer Street, the covered market between the mall and its neighbours
// where the walls on the two sides of the street run
const EAST=52.6,westAt=s=>s<-64.9?38.4:s<-8.1?38.4-(s+64.9)*.01408:37.6-(s+8.1)*.0337,eastAt=s=>s<-7.9?54.4-(s+88.2)*.0249:52.4-(s+7.9)*.009
// the shops on the far side, on the plain back wall of Cavendish Connect
function across(){
 let o=edge([52.36,-9.5],[54.303,-88.12]),up=h=>x=>o.g(x)+h
 windows(o,0,o.l,{h:3.2});slab(o,0,o.l,0,.9,up(3.35),up(3.6),STEEL);for(let a=0;a<=o.l;a+=8.77)slab(o,Math.max(0,a-.35),Math.min(o.l,a+.35),0,.35,up(-.4),up(3.35),0x8f8c86)
 for(let [a,name] of [[4.4,'PLANET FITNESS'],[13.1,'TELKOM'],[30.7,'CLICKS'],[39.4,'OLD MUTUAL'],[48.2,'CHECKERS'],[65.8,'VODACOM']]){let g=o.g(a);slab(o,a-3.6,a+3.6,0,.25,g+3.62,g+4.5,0x26282b);sign(name,o.pt(a,.28,g+4.06),o.n,Math.min(6,1+name.length*.42),.6)}
 // further south, the shops under the car park: glass between stout pillars, and a deep beam over them
 for(let [p,q,names] of [[[57.4,67.5],[50.97,31.94],[[6,'TRADERS WAREHOUSE'],[18,'HOMEWARE'],[30.2,'TELKOM']]],[[50.97,31.94],[55.06,27.63],[]],[[55.06,27.63],[60.91,23.05],[[3.7,'TOYS']]]]){
  let o=edge(p,q),up=h=>x=>o.g(x)+h,n=Math.max(1,Math.round(o.l/6));windows(o,0,o.l,{h:3,fascia:0x8d8a7e});slab(o,0,o.l,0,.34,up(3.1),up(4.5),0x8d8a7e);slab(o,0,o.l,0,.42,up(4.5),up(4.72),0xd9d6cc)
  for(let i=0;i<=n;i++){let x=clamp(o.l*i/n,.5,o.l-.5);slab(o,x-.45,x+.45,0,.3,up(.6),up(3.1),0xb3ac9d);slab(o,x-.5,x+.5,0,.42,up(-.4),up(.6),0xc9c4b7)}
  for(let [a,t] of names)sign(t,o.pt(a,.37,o.g(a)+3.8),o.n,1+t.length*.36,.62,'#f4f2ec')}}
const before=s=>DOORS.some(d=>d.ne>.9&&Math.abs(d.s-s)<d.w/2+1) // no post stands in front of a door
// The roof begins and ends at a tall screen of pale ribbed sheets across the street: the mall's name on its left half, the
// market's on the right one. k is -1 where it faces north
function screen(s,k,y0,y1){
 let e0=westAt(s)+.08,e1=eastAt(s)-.08,w=e1-e0,n=Math.round(w/.87),left=f=>k<0?e1-w*f:e0+w*f;box('shell',e0,e1,s-.05,s+.05,y0,y1,0xccd5d7);box('trim',e0,e1,s-.12,s+.12,y1,y1+.16,WHITE)
 for(let i=0;i<=n;i++){let e=e0+.05+(w-.1)*i/n;beam('trim',P(e,s+k*.09,y0),P(e,s+k*.09,y1),.07,0xe4eaeb)}
 for(let y of [y0+.04,y0+(y1-y0)*.5])beam('trim',P(e0,s+k*.09,y),P(e1,s+k*.09,y),.08,0xbcc6c9)
 brand(P(left(.33),s+k*.15,y0+3.1),[0,k],4.6,2.3,{ink:'#ffffff',board:'#bcc7ca'});sign('DREYER STREET',P(left(.74),s+k*.15,y0+2.2),[0,k],3.6,.56);sign('MARKET',P(left(.74)-k*.85,s+k*.15,y0+1.72),[0,k],1.8,.56)}
// Two bridges join the mall to its neighbour at the height of the first floor: glass sides in black steel, a pale flat roof, white panels underneath
function bridge(s0,s1){
 let e0=37.4,e1=EAST+1.9,y=5.2,h=3.7;box('shell',e0,e1,s0,s1,y-.4,y,0x4b4e50);face('trim',[P(e0,s0+.1,y-.42),P(e1,s0+.1,y-.42),P(e1,s1-.1,y-.42),P(e0,s1-.1,y-.42)],[0,0,-1],0xf0f0ea,10)
 box('shell',e0,e1,s0-.2,s1+.2,y+h,y+h+.3,0xd3d7d6)
 for(let [s,k] of [[s0,-1],[s1,1]]){face('rail',[P(e0,s,y),P(e1,s,y),P(e1,s,y+h),P(e0,s,y+h)],[0,k],0x9db4b4,14);for(let i=1;i<9;i++)beam('trim',P(e0+(e1-e0)*i/9,s,y),P(e0+(e1-e0)*i/9,s,y+h),.07,STEEL);beam('trim',P(e0,s,y+1.1),P(e1,s,y+1.1),.07,STEEL);for(let y2 of [y-.2,y+h])beam('trim',P(e0,s,y2),P(e1,s,y2),.3,STEEL)
  for(let i=0;i<6;i++){let a=e0+(e1-e0)*i/6,b=e0+(e1-e0)*(i+1)/6;beam('trim',P(a,s+k*.1,i%2?y+h:y),P(b,s+k*.1,i%2?y:y+h),.1,STEEL)}}
 for(let e of [40.6,EAST-1.2])for(let s of [s0+.4,(s0+s1)/2,s1-.4]){if(e<45&&before(s))continue;beam('trim',P(e,s,ground(e,s)-.5),P(e,s,y-.4),.3,STEEL);block_(e,s,.25)}}
// the glass roof over the street, in folds from wall to wall: black frames on posts, and a lamp under every ridge
function cover(s0,s1){
 let n=Math.round((s1-s0)/6.2),w=(s1-s0)/n,y=9.2,tip=10.5,a=s=>westAt(s)+.6,c=s=>eastAt(s)-.12
 for(let i=0;i<=n;i++){let s=s0+w*i;for(let [e,k] of [[a(s)+.6,1],[c(s)-.6,-1]]){if(!(k>0&&before(s))){beam('trim',P(e,s,ground(e,s)-.5),P(e,s,y),.24,STEEL);block_(e,s,.22)}beam('trim',P(e,s,y-2),P(e+k*1.9,s,y-.05),.12,STEEL)}
  beam('trim',P(a(s),s,y),P(c(s),s,y),.2,STEEL,.32);if(i===n)continue
  let t=s+w,m=s+w/2;beam('trim',P(a(m),m,tip),P(c(m),m,tip),.16,STEEL)
  for(let [u,k] of [[s,-1],[t,1]]){let q=(f,v)=>{let z=u+(m-u)*v;return P(a(z)+(c(z)-a(z))*f,z,y+.1+(tip-y)*v)};face('rail',[q(0,0),q(1,0),q(1,1),q(0,1)],[0,k*.4,1],0x9db4b4,14);for(let f of [0,.2,.4,.6,.8,1])beam('trim',q(f,0),q(f,1),.07,STEEL);beam('trim',q(0,.5),q(1,.5),.07,STEEL)}
  for(let e of [43.4,48.6]){beam('trim',P(e-1.1,m,y-.7),P(e+1.1,m,y-.7),.09,0xfff6df);for(let d of [-.8,.8])beam('trim',P(e+d,m,y-.7),P(e+d,m,tip),.03,STEEL)}}}
// market stalls of dark timber with an open front, goods on the counter and a lean-to roof
function stall(e,s,w,k,c){
 {let a=e+k*.08,b=e+k*2.1;blockLine([a,s-w/2+.08],[a,s+w/2-.08],.1);for(let t of [s-w/2+.06,s+w/2-.06])blockLine([a,t],[b,t],.08);blockLine([b-k*.1,s-w/2],[b-k*.1,s+w/2],.3)}
 let d=2.3,g=ground(e,s),x=k>0?[e,e+d]:[e-d,e],f=k>0?e+d:e-d;box('trim',...x,s-w/2,s+w/2,g-.6,g+.12,0x4a4038);box('trim',...(k>0?[e,e+.12]:[e-.12,e]),s-w/2,s+w/2,g+.12,g+2.5,0x3a2f28)
 for(let t of [s-w/2,s+w/2-.1])box('trim',...x,t,t+.1,g+.12,g+2.5,0x3a2f28);box('trim',Math.min(f,f-k*.6),Math.max(f,f-k*.6),s-w/2+.1,s+w/2-.1,g+.1,g+.95,0x5b4a3b)
 let y=g+2.5;both('trim',[P(e-k*.02,s-w/2-.2,y+.5),P(e-k*.02,s+w/2+.2,y+.5),P(f+k*.7,s+w/2+.2,y-.05),P(f+k*.7,s-w/2-.2,y-.05)],[0,0,1],0x26282a)
 for(let i=0;i<Math.floor(w/.55);i++){let t=s-w/2+.3+i*.55,j=.14+.25*hash(i,s);box('trim',Math.min(f-k*.5,f-k*.12),Math.max(f-k*.5,f-k*.12),t,t+.4,g+.95,g+.95+j,[c,0xd9a94a,0x8d3f33,0xe6ddcb,0x55757a][Math.floor(hash(s,i)*5)])}
 for(let i=0;i<Math.floor(w/.5);i++)box('trim',e+k*.2-.05,e+k*.2+.35,s-w/2+.3+i*.5,s-w/2+.62+i*.5,g+1.2,g+2.1,[0xb5423a,0x2d6f7a,0xe2b04a,0x6a3f73,0xd8c8aa][Math.floor(hash(i,s+e)*5)])}
// The market at its southern end, as it stands since 2025: two black gateways with its name, fronts of timber with creepers on
// them, and a passage between shelves that leads in under the glass roof. Beside it a kiosk against the wall of the mall
const INK=0x2b2f33,PLANK=0x8c5f40,LEAF=[0x3f5a30,0x4d6b36,0x5c7a3c,0x36502b]
function timber(o,a,c,g,h=3.3,creep=0,kind='shell'){
 face(kind,[o.pt(a,0,g-.6),o.pt(a,0,g+h-.55),o.pt(c,0,g+h-.55),o.pt(c,0,g-.6)],o.n,PLANK,21);slab(o,a,c,0,.06,g+h-.58,g+h+.02,INK,kind)
 for(let i=0;i<creep;i++){let r=k=>hash(i*3.7+k,a*5+c),x=a+.3+(c-a-.6)*r(1),y=g+(h-.4)*r(2)*(i%4?1:.3),w=.28+.3*r(3),t=.35+.4*r(4),b=.09+.02*(i%4),q=(m,n)=>o.pt(x+m*w+.16*(r(5+m+3*n)-.5),b,y+n*t+.2*(r(9+m-n)-.5));face('trim',[q(-1,0),q(1,0),q(1,1),q(-1,1)],o.n,LEAF[i%4],18)}}
// goods on three shelves along a wall: from a to c, reaching out from it
function shelves(o,a,c,g){for(let y of [.45,1.05,1.65]){slab(o,a,c,0,.34,g+y-.04,g+y,0x4b3a2e);for(let i=0,n=Math.floor((c-a)/.5);i<n;i++){let x=a+.06+i*(c-a)/n,h=.16+.28*hash(x,y*7);slab(o,x,x+.38,.04,.31,g+y,g+y+h,[0xb5423a,0x2d6f7a,0xe2b04a,0x6a3f73,0xd8c8aa,0x55757a,0xe6ddcb][Math.floor(hash(y*9,x)*7)])}}}
function market(){
 let g=ground(43.7,21.6),k=ground(40,27.4),w=westAt(21.4),n=westAt(5.4),ring=[[n,5.4],[43.7,5.4],[43.7,18.4],[39,18.4],[39,21.4],[w,21.4]]
 for(let [e0,e1,s0,s1,legs] of [[39,43.7,18.4,21.6,[[39.09,21.51],[41,21.51],[43.61,21.51],[43.61,18.49]]],[47.5,52.1,5.5,8.2,[[47.59,8.11],[49.8,8.11],[52.01,8.11],[47.59,5.59],[52.01,5.59]]]]){
  box('shell',e0,e1,s0,s1,g+2.8,g+4.25,INK,21);for(let [e,s] of legs){box('shell',e-.09,e+.09,s-.09,s+.09,ground(e,s)-.4,g+2.8,STEEL);block_(e,s,.1)}
  sign('DREYER STREET',P(e1-2.4,s1+.03,g+3.8),[0,1],4,.62);sign('MARKET',P(e1-1.5,s1+.03,g+3.28),[0,1],2,.62)}
 timber(edge([39,21.4],[w,21.4]),0,39-w,g,3.3,26);timber(edge([46.2,17.8],[43.7,17.8]),0,2.5,g,3.3,34);timber(edge([46.2,5.4],[46.2,17.8]),0,12.4,g);timber(edge([43.7,17.8],[43.7,18.4]),0,.6,g)
 timber(edge([47.5,8],[46.2,8]),0,1.3,g,3.3,10);timber(edge([46.2,7.9],[47.5,7.9]),0,1.3,g);flat('shell',[[46.2,7.84],[47.5,7.84],[47.5,8.06],[46.2,8.06]],[],g+3.32,INK,1,8)
 timber(edge([n,5.4],[40.9,5.4]),0,40.9-n,g);timber(edge([43.5,5.4],[46.2,5.4]),0,2.7,g);box('shell',40.9,43.5,5.34,5.5,g+2.6,g+3.3,INK)
 flat('shell',ring,[],g+3.32,0xb6b9b4);flat('shell',[[43.7,5.4],[46.2,5.4],[46.2,17.8],[43.7,17.8]],[],g+3.32,0x3c4043)
 // the counter under the first gateway, and the passage
 wall(edge([39.1,18.4],[39.1,21.4]),0,3,g-.6,g+2.8,0x3a2f28);wall(edge([40.9,18.42],[39.1,18.42]),0,1.8,g-.6,g+2.8,0x3a2f28);shelves(edge([40.9,18.44],[39.1,18.44]),.1,1.7,g);box('trim',39.2,40.85,20.2,20.8,g-.5,g+1,0x9dbb3c);box('trim',39.15,40.9,20.15,20.85,g+1,g+1.05,0xe9e9e4)
 for(let o of [edge([40.9,5.4],[40.9,18.42]),edge([43.5,18.42],[43.5,5.4])]){wall(o,0,13.02,g-.6,g+3.3,0x4a3b31,0,21);shelves(o,.4,12.5,g)}
 face('shell',[P(40.9,5.4,g+3),P(43.5,5.4,g+3),P(43.5,18.42,g+3),P(40.9,18.42,g+3)],[0,0,-1],0xd6d4cb);for(let s of [7.6,10.8,14,17.2])box('trim',41.9,42.5,s-.6,s+.6,g+2.93,g+3,0xfff6df)
 for(let [a,b,r=.1] of [[[w,21.35],[39.05,21.35]],[[39.05,21.4],[39.05,18.4]],[[39.2,20.5],[40.8,20.5],.3],[[39.05,18.5],[40.9,18.5]],[[41.05,5.5],[41.05,18.4],.2],[[43.35,5.5],[43.35,18.4],.2],[[43.65,17.8],[46.15,17.75]],[[46.15,17.75],[46.15,5.45]],[[46.15,5.45],[43.5,5.45]],[[40.9,5.45],[n,5.45]],[[46.2,7.95],[47.5,7.95]]])blockLine(a,b,r)
 // the kiosk
 {let e0=westAt(27.4),e1=40,s0=26.2,s1=28.7,o=edge([e1,s0],[e1,s1]);timber(edge([e1,s1],[e0,s1]),0,e1-e0,k,3);timber(edge([e0,s0],[e1,s0]),0,e1-e0,k,3);flat('shell',[[e0,s0],[e1,s0],[e1,s1],[e0,s1]],[],k+3.02,INK)
  wall(o,0,2.5,k-.5,k+1.8,STEEL,0,19,'shell',[3,1,.05,.3]);wall(o,0,2.5,k+1.78,k+2.4,0x3b4b5c,.03,6);slab(o,0,2.5,0,.08,k+2.4,k+3.02,INK,'shell');slab(o,.3,2.2,.08,.13,k+2.42,k+2.92,WHITE);sign('C.T.A OFFICE',o.pt(1.25,.15,k+2.67),[1,0],1.8,.4,'#7f868c')
  for(let a of [.06,2.44])slab(o,a-.07,a+.07,0,.1,k-.5,k+2.4,INK);for(let s of [s0+.1,s1-.1])blockLine([e0,s],[e1-.1,s],.1);blockLine([e1-.1,s0],[e1-.1,s1],.1)}
 // doors and a fire hose in the wall of the mall
 {let o=edge([37.6,-8.1],[35.3,60.2]),door=a=>{wall(o,a-.55,a+.55,o.g(a)-.2,o.g(a)+2.15,0x5f6e7c,.09);slab(o,a-.65,a+.65,.05,.13,o.g(a)+2.15,o.g(a)+2.25,LOWER)};door(39.4);door(33.4);let y=o.g(32.4);slab(o,31.7,32.6,0,.3,y+1.15,y+2.1,0xc7241f);slab(o,31.95,32.35,0,.24,y+.55,y+1.15,0xc7241f)}
 for(let [e,s] of BOLLARDS){let y=ground(e,s);post(e,s,y-.3,y+.92,.17,0xcbc4b3);post(e,s,y+.92,y+1.02,.12,0xd6d0c1);block_(e,s,.18)}}
// stone bollards in front of the gateway and the kiosk, and along the kerb
const BOLLARDS=[[37.7,31.3],[39.4,30.2],[41.4,29],[41.5,26.9],[42.3,25],[44.1,23.9],[46,23.6],[47.9,24.2],[50.2,27.3],[48.6,28.4],[47.2,29.5],[46.4,31.4],[46.3,33.5],[46.6,35.5],[52.1,52.5],[52.5,54.3],[53,56.2],[53.5,58.1],[53.9,60.1],[54.5,62.2],[55,64.2],[51.6,62.8],[52.2,65],[53.1,67]]
// The open end towards Warwick Street: tar for deliveries, and a pavement of bricks along the shops. Each row: s, the kerb in the
// west, the one in the east and the walls behind it
const PLAZA=[[24.2,0,51.9,52.2],[25.6,0,50.4,52.2],[27.6,0,47.7,55],[29.2,0,45.9,53.4],[31.9,0,45.2,50.9],[34.4,0,45.2,51.4],[37.5,0,45.6,52],[42,0,47,52.8],[47,0,48.3,53.7],[52,0,49.1,54.6],[56,0,49.7,55.3],[59.7,0,50.4,56],[61.5,39,50.9,56.3],[63,41,51.3,56.6],[66,44,52.2,57.1],[69,45.3,53.3,60],[71.6,45.9,54.8,64],[74,46.3,57,64]]
const MOUTH=[[57,74],[57.15,75],[57.7,76],[58.6,76.7],[59.6,77]] // the kerb in the east goes on in a bend to that of Warwick Street
// The tar here and at the foot of the ramp is that of the roads, laid with CITY.carve: convex pieces, which run out over the pavement
// of Warwick Street and for a bit under the red bricks in the west
const WEST=PLAZA.map(([s,w])=>w?w-.8:westAt(s)+.05),GATE=[[66.8,.5],[76.5,.5],[76.5,8],[66.8,8]]
const tarred=()=>[...PLAZA.slice(1).map(([t,,k],i)=>[[WEST[i],PLAZA[i][0]],[PLAZA[i][2],PLAZA[i][0]],[k,t],[WEST[i+1],t]]),...MOUTH.slice(1).map((q,i)=>[[45.5,MOUTH[i][1]],MOUTH[i],q,[45.5,q[1]]]),[[45.5,77],[59.6,77],[60,80.5],[45.7,80.5]],[[46.4,80.4],[60,80.4],[60,82],[46.3,88]],GATE.map(q=>south().spot(...q))]
function plaza(){
 let lay=(s,t,a,b,c,d,colour,type=8,h=.03)=>{let q=[[a,s],[b,s],[d,t],[c,t]];if(b-a<.01)q=[q[2],q[3],q[0]];else if(d-c<.01)q.pop();if(d-c>.01||b-a>.01)face('trim',q.map(([e,z])=>P(e,z,ground(e,z)+h)),[0,0,1],colour,type)}
 PLAZA.slice(1).forEach(([t,,k1,b1],i)=>{let [s,,k0,b0]=PLAZA[i]
  lay(s,t,k0,k0+.18,k1,k1+.18,0xb9b5aa,8,.05);let m0=Math.max(k0+.18,b0-2.7),m1=Math.max(k1+.18,b1-2.7);lay(s,t,k0+.18,m0,k1+.18,m1,0x88857d,20);lay(s,t,m0,b0,m1,b1,BRICK,20)})
 MOUTH.slice(1).forEach((b,i)=>{let a=MOUTH[i],k=([e,z])=>[e+.14,z-.12];face('trim',[a,b,k(b),k(a)].map(q=>P(...q,ground(...q)+.05)),[0,0,1],0xb9b5aa)})
 // the line where drivers stop, the two arms across, and the box beside them
 lay(73,73.4,51,56,50.9,55.9,0xe3e1d8,8,.05)
 {let A=[47.1,75.7],B=[56.3,73.2],m=[51.7,74.45],y=Math.max(ground(...A),ground(...B));for(let q of [A,B]){beam('trim',P(...q,ground(...q)-.3),P(...q,y+1.2),.3,0xe0b72e);block_(...q,.2)}
  for(let [q,k] of [[A,-1],[B,1]])for(let i=0;i<6;i++){let t=j=>P(q[0]+(m[0]+k*.12-q[0])*j/6,q[1]+(m[1]-q[1])*j/6,y+1.02);beam('trim',t(i),t(i+1),.1,i%2?WHITE:0xb8352c)}
  beam('trim',P(...m,ground(...m)-.3),P(...m,y+.97),.12,0xe0b72e);blockLine(A,B,.12)}
 {let [e,s]=[57.6,71.9],y=ground(e,s);box('trim',e-.8,e+.8,s-.8,s+.8,y-.3,y+2.4,WHITE);box('trim',e-.9,e+.9,s-.9,s+.9,y+2.4,y+2.52,0x9aa0a2);for(let [m,n] of [[-1,0],[0,1],[0,-1]])face('trim',[-1,1,1,-1].map((i,j)=>P(e+m*.82+n*i*.6,s+n*.82+m*i*.6,y+(j<2?1:1.95))),[m,n],0x2b3338);for(let i of [-1,1])blockLine([e-.7,s+i*.7],[e+.7,s+i*.7],.12)}}
// a street lamp with two arms that curve out and down
function lamp2(e,s){let y=ground(e,s);post(e,s,y-.3,y+1,.12,0x7d868a);post(e,s,y+1,y+4.6,.07,0x7d868a)
 for(let k of [-1,1]){let q=i=>P(e+k*.62*(1-Math.cos(i*.45)),s,y+4.5+.75*Math.sin(i*.45));for(let i=0;i<6;i++)beam('trim',q(i),q(i+1),.07,0x7d868a);let a=e+k*.62*(1-Math.cos(2.7));box('trim',Math.min(a,a+k*.5),Math.max(a,a+k*.5),s-.1,s+.1,y+4.72,y+4.82,0x9aa3a6)}block_(e,s,.15)}
function planter(e,s,w=2.4){let g=ground(e,s);box('trim',e-.55,e+.55,s-w/2,s+w/2,g-.4,g+.55,0x7a5b41);for(let i=0;i<w*3;i++)leaves(e-.35+.7*hash(i,e),s-w/2+.2+i*.3,g+.5,.35+.4*hash(s,i),i);block_(e,s,.8)}
// a tuft of long leaves
function leaves(e,s,y,h,k){for(let j=0;j<5;j++){let a=j*1.257+k,u=cos(a),v=sin(a),q=(r,w,t)=>P(e+u*r-v*w,s+v*r+u*w,y+t);both('trim',[q(.02,-.05,0),q(.02,.05,0),q(h*.5,.07,h),q(h*.5,-.07,h)],[-u,-v,.6],[0x4d6b36,0x6a8d49,0x3f5a30][(j+k)%3])}}
// the cloth over the tables, all of it in one piece. It is not solid: whoever jumps onto a table has their head in it
function cloths(list){
 let v=[],k=[];for(let [e,s,c] of list){let g=ground(e,s),q=i=>P(e+1.5*cos(i*PI/4),s+1.5*sin(i*PI/4),g+2.15),{r,g:n,b}=C3(c);for(let i=0;i<8;i++){v.push(...q(i+1),...q(i),...P(e,s,g+2.75));for(let j=0;j<3;j++)k.push(r,n,b)}}
 let g=new T.BufferGeometry(),o=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.9}));g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(k,3));g.computeVertexNormals();o.castShadow=o.receiveShadow=true;hang(o)}
function table(e,s){let g=ground(e,s);beam('trim',P(e,s,g),P(e,s,g+2.7),.07,0xb9bdbf);box('trim',e-.4,e+.4,s-.4,s+.4,g+.7,g+.75,0xeeeeea);beam('trim',P(e,s,g),P(e,s,g+.72),.12,0x55585a);for(let [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){box('trim',e+a*.85-.2,e+a*.85+.2,s+b*.85-.2,s+b*.85+.2,g+.4,g+.46,WHITE);for(let m of [-1,1])for(let n of [-1,1])beam('trim',P(e+a*.85+m*.17,s+b*.85+n*.17,g),P(e+a*.85+m*.17,s+b*.85+n*.17,g+.42),.035,0xb9bdbf);box('trim',e+a*1.05-.2*Math.abs(b)-.03,e+a*1.05+.2*Math.abs(b)+.03,s+b*1.05-.2*Math.abs(a)-.03,s+b*1.05+.2*Math.abs(a)+.03,g+.46,g+.88,WHITE)}}
// red brick round the corners and along Cavendish Street, from the walls to the kerb, and the pavers of Dreyer Street out to the
// strip of brick along Vineyard Road
function paving(){
 for(let [ring,n,colour=BRICK,gap=.35] of [[[[36,-97],[58,-97],[54.3,-88],[37.9,-88]],1.6,0x5d5a56,4.6],[[[35,59.7],[36.4,59.7],[39,61.5],[41,63],[44,66],[45.3,69],[45.9,71.6],[46.3,74],[46.5,80],[46,86],[42,91],[27,88],[27,82]],1.6],[[[-112,-102],[-74,-102],[-76,-97],...BODY.slice(24).reverse(),...BODY.slice(19,24).reverse(),[-58.5,96],[-50,99],[-50,112],[-66,112]],1.6]]){
  let lo=k=>Math.floor(Math.min(...ring.map(p=>p[k]))),hi=k=>Math.max(...ring.map(p=>p[k])),clear=(e,s)=>roadAt(...at(e,s))[0]>gap
  let under=(e,s)=>CITY.in(e,s,[BODY])&&[[.3,0],[-.3,0],[0,.3],[0,-.3]].some(([a,b])=>CITY.in(e+a,s+b,[ring])),ok=q=>(CITY.in(...q,[ring])||under(...q))&&clear(...q),lay=(e,s)=>{ // cut off along the kerb, and under the walls
   let c=[[e,s],[e+n,s],[e+n,s+n],[e,s+n]],cut=[];if(c.every(q=>CITY.in(...q,[BODY])))return
   c.forEach((a,i)=>{let b=c[(i+1)%4],A=ok(a),B=ok(b);if(A)cut.push(a);if(A!==B){let [p,q]=A?[a,b]:[b,a];for(let k=0;k<7;k++){let m=[(p[0]+q[0])/2,(p[1]+q[1])/2];if(ok(m))p=m;else q=m}cut.push(p)}})
   for(let k=1;k<cut.length-1;k+=2)face('trim',[cut[0],...cut.slice(k,k+3)].map(q=>P(...q,ground(...q)+(colour===BRICK?.035:.02))),[0,0,1],colour,20)}
  for(let e=lo(0);e<hi(0);e+=n)for(let s=lo(1);s<hi(1);s+=n)lay(e,s)}}
// the old fig trees along Cavendish Street: thick pale trunks that part low down, with no limb low over the road. Their crowns are among the trees of the map
const FIGS=[[-98,-91],[-96,-72.5],[-93.1,-52],[-91.6,-42],[-90.3,-33],[-85.6,-4],[-82.6,12.5],[-66.5,71]]
function figs(){for(let [e,s] of FIGS){
 // a limb that bends: rings of seven corners round the points of its middle line, each with a thickness
 let y=ground(e,s),limb=list=>{let N=8,at_=t=>{let k=Math.min(list.length-2,Math.floor(t)),f=t-k,q=m=>list[Math.max(0,Math.min(list.length-1,m))],mix=(a,b,c,d)=>.5*(2*b+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f*f*f),[A,B,C,D]=[q(k-1),q(k),q(k+1),q(k+2)]
   return [B[0].map((v,m)=>mix(A[0][m],v,C[0][m],D[0][m])),mix(A[1],B[1],C[1],D[1])]},n=(list.length-1)*3,mid=Array.from({length:n+1},(_,i)=>at_(i/3)),u=null
  let rings=mid.map(([p,r],k)=>{let a=mid[Math.max(0,k-1)][0],b=mid[Math.min(n,k+1)][0],d=unit(b.map((v,i)=>v-a[i]));u=unit(cross(u?cross(d,u):Math.abs(d[0])>.9?[0,1,0]:[1,0,0],d));let v=cross(d,u);return Array.from({length:N},(_,i)=>{let t=i*2*PI/N,o=u.map((w,m)=>w*cos(t)+v[m]*sin(t));return [p.map((w,m)=>w+r*(1+.08*Math.sin(i*2.4+k*.35))*o[m]),o]})})
  for(let k=1;k<rings.length;k++)for(let i=0;i<N;i++){let [a,b,c,d]=[rings[k-1][i],rings[k-1][(i+1)%N],rings[k][(i+1)%N],rings[k][i]];face_('trim',[a[0],b[0],c[0],d[0]],unit(a[1].map((v,m)=>v+b[1][m])),[0x8d877a,0x89836f,0x918b7e][(i*2+(k>>2))%3],8,NOWIN)}}
 let R=.42+.1*hash(e,s),turn=6*hash(s,e),h=1.7+.5*hash(s,e);limb([[P(e,s,y-.4),R*1.9],[P(e,s,y+.25),R*1.25],[P(e+.05,s,y+1),R],[P(e+.1,s,y+h),R*1.05],[P(e+.05,s,y+h+1),R*.8],[P(e,s+.03,y+h+2.2),R*.62],[P(e,s,y+h+3.6),R*.45]])
 for(let i=0;i<4;i++){let a=turn+i*PI/2+.6*hash(i,e),l=1.3+.7*hash(e,i),at_=(r,b,t)=>{let q=()=>[e+.1+r*cos(a+b),s+r*sin(a+b)];while(r>.1&&roadAt(...at(...q()))[0]<(t<4.8?.45:t<6.3?-.3:-9))r*=.85;return P(...q(),y+t)};limb([[at_(.05,0,h-.3),R*.55],[at_(l*.5,0,h+.9),R*.55],[at_(l*1.05,.1,h+2.1),R*.46],[at_(l*1.5,.25,h+3.5),R*.36],[at_(l*2.1,.3,h+5.2),R*.2]])}
 block_(e,s,R)}}
function street(){
 both('trim',[P(westAt(-86.6)+.1,-86.6,3.7),P(eastAt(-86.6)-.1,-86.6,3.7),P(eastAt(-86.6)-.1,-86.6,4.95),P(westAt(-86.6)+.1,-86.6,4.95)],[0,-1],0xb9c3c6)
 for(let y of [3.7,4.95])beam('trim',P(westAt(-86.6)+.1,-86.6,y),P(eastAt(-86.6)-.1,-86.6,y),.14,STEEL);for(let i=0;i<10;i++){let e=i=>39.2+i*1.48;beam('trim',P(e(i),-86.74,i%2?4.9:5.4),P(e(i+1),-86.74,i%2?5.4:4.9),.07,STEEL)}
 cover(-86.6,-67.2);cover(-53.8,-29.2);cover(-16.8,5);box('trim',westAt(5)+.1,eastAt(5)-.1,4.9,5.15,4.2,5.4,STEEL);plaza()
 // small dark pavers over the tar, from the bollards at one end to the gateways at the other
 for(let i=0;i<51;i++)for(let j=0;j<6;j++){let q=(k,m)=>{let s=-88+(i+k)*2.2,e=37.9+(EAST-.4-37.9)*(j+m)/6;return P(e,s,ground(e,s)+.02)};face('trim',[q(0,0),q(1,0),q(1,1),q(0,1)],[0,0,1],0x5d5a56,20)}
 // paler bands across the dark paving, a zigzag from wall to wall
 for(let s=-82;s<-4;s+=9)for(let k of [0,1]){let n=6,a=k?52:39.6,b=k?39.6:52;for(let i=0;i<n;i++){let q=(t,w)=>{let e=a+(b-a)*t,v=s+k*4.5+4.5*t+w;return P(e,v,ground(e,v)+.045)};face('trim',[q(i/n,0),q((i+1)/n,0),q((i+1)/n,.55),q(i/n,.55)],[0,0,1],0xa79f8f)}}
 // stalls back to back down the middle
 for(let [i,s] of [-49.6,-44.8,-40,-35.2,-12.6,.8].entries())for(let k of [-1,1])stall(46.9+k*.03,s,4.2,k,[0x9c4a34,0x2d6f7a,0xb98a3a][(i+(k>0))%3])
 for(let [e,s] of [[49,-84.6],[49,-81.4],[49,-78.2],[46,-71],[45.8,-31.2]])planter(e,s)
 {let list=[[51.2,-83.4,0x2f86b5],[51.2,-79.8,0x2f86b5],[42.2,-70.6,0x2f86b5],[42.4,-57.5,0xd8d3c4],[42.4,-48,0xd8d3c4],[42.2,-38,0x2f86b5],[42.2,-19.5,0xd8d3c4]];for(let [e,s] of list)table(e,s);cloths(list)}
 for(let i=0;i<5;i++){let e=41.4+i*2.6;post(e,-88.6,ground(e,-88.6)-.3,ground(e,-88.6)+.95,.13,0xc9c5ba);block_(e,-88.6,.15)}
 lamp2(50.1,-94.7);lamp2(42.5,-95.1)
 // the bridge for cars to the parking across the street
 {let e0=35.8,e1=54,s0=38.2,s1=46.6,y=6.3;box('trim',e0,e1,s0,s1,y-.9,y,0x6a6c6c);for(let s of [s0,s1-.25])box('trim',e0,e1,s,s+.25,y,y+1.1,0x54585a);for(let s of [s0+.12,s1-.12])for(let e=e0+.6;e<e1;e+=1.6)beam('trim',P(e,s,y+1.1),P(e,s,y+2),.05,WHITE);for(let s of [s0+.12,s1-.12])beam('trim',P(e0,s,y+2),P(e1,s,y+2),.06,WHITE);for(let s of [s0+1,s1-1]){box('trim',39,40.1,s-.4,s+.4,ground(39.5,s)-.6,y-.9,0x9d9a90);block_(39.5,s,.8)}wall(edge([36,s0],[35.8,s1]),.3,8,y,y+3,0x1d1f20,.12)}}

function square(){
 Y=base()
 for(let c of [[-51.2,94.6],[-57.5,83]])block_(...c,1.2) // where two walls meet beside the stair tower, something behind the corner to hold against
 walls();across();screen(-87.5,-1,4.7,11);screen(5.2,1,5.4,10.9);bridge(-67,-54);bridge(-29,-17);market();paving();figs();roof();spiral();ramp()
 tower(31.5,36.4,60.2,70.2,EAVE+2.6,[[36.4,65.2,1,0]]);tower(-58.7,-52.2,84.2,95.8,EAVE-2,[[-58.7,90,-1,0]])
 entrance(DOORS[0],{words:'CAVENDISH SQUARE'});entrance(DOORS[1],{words:'CAVENDISH SQUARE'});entrance(DOORS[2],{canopy:false,pier:0x6b625c,back:1.1});entrance(DOORS[3],{canopy:false,pier:0x26292b});entrance(DOORS[4],{words:'PARKING · CINEMA',deep:.8})}
const ground0=d=>gnd(...at(d.e+d.ne*1.2,d.s+d.ns*1.2)),base=()=>Math.max(ground0(DOORS[0]),ground0(DOORS[1]))+.02

CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 let back=(x,z)=>{let u=x-O[0],v=z-O[1];return [u*EX+v*EZ,v*EX-u*EZ]}
 let beside=r=>{let [e,s]=back(r[0],r[1]);return e>(s<-20?-104:-92+(s+20)*.28)&&e<56&&s>-104&&s<107-.27*(e+45)};if(data.walls)data.walls=data.walls.filter(r=>!beside(r)) // the garden walls the map puts round every plot, those of the square next door as well
 let b=data.B.find(b=>b[3]===NAME&&b[1]>20000);if(!b||b.draw)return
 let mid=p=>back((Math.min(...p.map(q=>q[0]))+Math.max(...p.map(q=>q[0])))/2,(Math.min(...p.map(q=>q[1]))+Math.max(...p.map(q=>q[1])))/2)
 // the map has the bridge for cars as a building on the ground
 data.B=data.B.filter(o=>{let [e,s]=mid(o[2]);return !(o[1]<400&&e>30&&e<56&&s>30&&s<54)})
 b[0]=6;b.paint=0xc4beaf;b[2]=BODY.map(p=>at(...p).map(v=>Math.round(v*10)/10));b.draw=square
 let O_=at(45.5,-20);(data.local??=[]).push([...O_,75,()=>{Y=base();street()}])
 // nothing of the map's own stands in the street, on the ramp or in the entrances
 let mine=r=>{let [e,s]=back(r[0],r[1]);return e>36&&e<(s>45?57:53)&&s>-97&&s<77||CITY.in(e,s,[BODY])||s>84-.27*(e-28)-1&&s<84-.27*(e-28)+4.5&&e>-46&&e<30||DOORS.some(d=>hypot(d.e+d.ne*3-e,d.s+d.ns*3-s)<d.w/2+1.5)}
 for(let k of ['lamps','trees','things','signs','cars'])if(data[k])data[k]=data[k].filter(r=>!mine(r))
 Y=base();carry();(data.cars??=[]).push(...parkedCars())
 CITY.carve(data.ground,[i*500,j*500,i*500+500,j*500+500],tarred().map(p=>[0,p.map(q=>at(...q))]))
 // Where that tar meets Warwick Street the kerb is open, nobody parks, and the lamp steps back onto the pavement. mid: a point between
 // two of the map
 let mouths=[[[46.4,79],[59.5,74],[60,81],[46.4,86]],[[68.2,3],[76.2,3],[76.2,8],[68.2,8]].map(q=>south().spot(...q))],open=q=>{let p=back(...q);return mouths.some(m=>CITY.in(...p,[m]))}
 data.curbs=(data.curbs||[]).flatMap(c=>{let runs=[[]],put=q=>{let r=runs.at(-1);if(open(q)){if(r.length)runs.push([]);return}if(r.length>1&&r.at(-1).mid)r.pop();r.push(q)}
  c.forEach((q,k)=>{if(k){let p=c[k-1],n=Math.ceil(hypot(q[0]-p[0],q[1]-p[1])/.3),some=Array.from({length:n-1},(_,m)=>Object.assign(p.map((v,o)=>v+(q[o]-v)*(m+1)/n),{mid:true}));if(some.some(open))some.forEach(put)}put(q)})
  return runs.filter(r=>r.length>1)})
 {let [x,z]=at(-95.7,-14);if(data.marks)data.marks=data.marks.filter(r=>hypot(r[0]-x,r[1]-z)>.2)} // the map has one stripe of the crossing by the main entrance twice
 for(let r of data.lamps||[])if(open(r))[r[0],r[1]]=at(60.4,75.8)
 data.cars=data.cars.filter(r=>{let [e,s]=back(r[0],r[1]);return !(e>44.2&&e<62&&s>74&&s<86)})
 for(let [e,s,h,w] of [[40.2,-94.8,9,3.6],[43.6,-90.6,8,3.2],[49,-94.7,9.4,3.7],[53,-92.6,9.8,4],[43.2,-81.6,7.2,3.4],[43.2,-74.6,7,3.2],[49.6,-74.8,7.2,3.4]])data.trees?.push([...at(e,s).map(v=>Math.round(v*10)/10),0,h,w])
 // the fig trees along Cavendish Street, where the city's tree map has them
 if(data.trees)data.trees=data.trees.filter(t=>{let [e,s]=back(t[0],t[1]);return !(beside(t)&&e<-60)})
 for(let [e,s] of FIGS){let q=at(e,s).map(v=>Math.round(v*10)/10);if(data.trees)data.trees=data.trees.filter(t=>hypot(t[0]-q[0],t[1]-q[1])>6).concat([[...q,0,14.5+1.5*hash(e,s),10+1.5*hash(s,e)]])}})
})()
