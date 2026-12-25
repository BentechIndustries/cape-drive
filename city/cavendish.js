// Cavendish Square in Claremont from the outside, and Dreyer Street between it and Cavendish Connect.
// Modelled by hand after looking at Street View and aerial pictures; none of the pictures are in the game. The outline is the
// one of the open map. Heights, the ramps and the looks are by eye.
// Loaded after city/cavendish-inside.js, which has the doors and the grid both use: e metres east and s metres south of the
// middle of the round court. It takes the place of the plain block when the square of the map arrives.
;(()=>{
const NAME='Cavendish Square',at=CITY.cavendishAt,DOORS=CITY.cavendishDoors
const PLASTER=0xe0d5bd,LOWER=0xbdb4a0,FOOT=0x6d695f,WHITE=0xf1f0eb,GREEN=0x2d6a4d,ROOF=0x55806f,DARK=0x2b2e30,GLASS=0x9db4b4,RED=0x84302b,STEEL=0x25282b
// Heights above the floor inside the doors on Dreyer Street
const DECK=10.4,EAVE=20,SLOTS=3,STOREY=(EAVE-DECK)/SLOTS,WELL_FLOOR=13.6
// the building, clockwise from the north-west, and what is above the first parking deck: the corner by the round ramp is lower
const BODY=[[-83.2,-97.4],[-41,-96],[28.7,-95.5],[31.4,-97.3],[35.8,-95.3],[40.4,-90.7],[38.4,-88],[38.4,-64.9],[37.6,-8.1],[35.3,60.3],[34.4,78.5],[28.3,82.7],[-45.4,102.6],[-52.6,97.6],[-59.4,86.6],[-72.2,42.9],[-78.8,20.3],[-85.2,-20.8],[-92.9,-66],[-95.3,-84.2],[-94.2,-88.3],[-90.6,-92.6]]
const UPPER=[...BODY.slice(0,13),[-47,101.5],[-47,36],[-74.2,36],...BODY.slice(16)]
const WELL=[[-13.6,-13.6],[15.2,-13.6],[15.2,13.6],[-13.6,13.6]],DOME=[.4,0,11],SPIRAL=[-59,46.5,10.4]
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
 if(w>=.3)for(let [e,k] of [[p,-1],[q,1]]){let c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>o(e,i,j));face_(kind,k<0?c:c.reverse(),d.map(v=>v*k),colour,8,NOWIN)}}
// a box in the grid
function box(kind,e0,e1,s0,s1,y0,y1,colour,type=8){
 for(let [p,o] of [[[[e0,s0],[e1,s0]],[0,-1]],[[[e0,s1],[e1,s1]],[0,1]],[[[e0,s0],[e0,s1]],[-1,0]],[[[e1,s0],[e1,s1]],[1,0]]])face(kind,[P(...p[0],y0),P(...p[1],y0),P(...p[1],y1),P(...p[0],y1)],o,colour,type)
 for(let [y,o] of [[y0,-1],[y1,1]])face(kind,[P(e0,s0,y),P(e1,s0,y),P(e1,s1,y),P(e0,s1,y)],[0,0,o],colour,type)}
const post=(e,s,y0,y1,r,colour)=>{for(let i=0,n=10;i<n;i++){let a=i*2*PI/n,b=a+2*PI/n,m=(a+b)/2;face('trim',[P(e+r*cos(a),s+r*sin(a),y0),P(e+r*cos(b),s+r*sin(b),y0),P(e+r*cos(b),s+r*sin(b),y1),P(e+r*cos(a),s+r*sin(a),y1)],[cos(m),sin(m)],colour)}}
const block_=(e,s,r)=>{let [x,z]=at(e,s);furniture.push([x,z,x,z,r,false])}
const blockLine=(a,b,r)=>furniture.push([...at(...a),...at(...b),r,false])
function flat(kind,ring,holes,y,colour,up=1,type=10){
 let v=q=>q.map(p=>new T.Vector2(p[0],p[1])),all=[ring,...holes].flat();for(let t of T.ShapeUtils.triangulateShape(v(ring),holes.map(v)))face(kind,t.map(i=>P(...all[i],y)),[0,0,up],colour,type)}
// plain letters on a board, or with no board
function sign(words,p,out,w,h,ink='#ffffff',board=null,font='600 88px Arial'){
 let c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);let g=c.getContext('2d');if(board){g.fillStyle=board;g.fillRect(0,0,c.width,c.height)}
 words=[words].flat();let size=c.height/words.length*.72;g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';g.font=font.replace(/\d+px/,Math.round(size)+'px');words.forEach((t,i)=>g.fillText(t,512,c.height*(i+.54)/words.length,960))
 let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8
 let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:tx,transparent:!board,alphaTest:board?0:.3,roughness:.6})),d=way(...out);o.position.set(...p);o.rotation.y=Math.atan2(d[0],d[2]);plaques.add(o)}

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
function strut(o,a,top){
 let y=o.g(a)+HEAD,pt=(da,b,h)=>o.pt(a+da,b,h)
 for(let [w0,w1,b,y0,y1] of [[.62,.36,.5,y-.2,y+1.5]]){let c=[[-w1/2,y0-1.6,.16],[w1/2,y0-1.6,.16],[w0/2,y1,b],[-w0/2,y1,b]];face('trim',c.map(([d,h,k])=>pt(d,k,h)),o.n,0xbab4a5);face('trim',[pt(-w1/2,0,y0-1.6),pt(w1/2,0,y0-1.6),pt(w1/2,.16,y0-1.6),pt(-w1/2,.16,y0-1.6)],[0,0,-1],0xa8a294);for(let m of [-1,1])face('trim',[pt(m*w1/2,0,y0-1.6),pt(m*w1/2,.16,y0-1.6),pt(m*w0/2,b,y1),pt(m*w0/2,0,y1)],o.u.map(v=>v*m),0xa8a294);face('trim',[pt(-w0/2,0,y1),pt(w0/2,0,y1),pt(w0/2,b,y1),pt(-w0/2,b,y1)],[0,0,1],0xbab4a5)}
 for(let m of [-1,1])beam('trim',pt(m*.2,.32,y+1.4),pt(m*.2,.32,top),.17);for(let h=y+3;h<top-.5;h+=2.6)beam('trim',pt(-.2,.32,h),pt(.2,.32,h),.13)
 // the fin: a blade that sweeps out and up
 let arc=k=>[.3+2.3*sin(k*1.35),top-.9+1.7*(1-cos(k*1.5))];for(let i=0;i<5;i++){let [b,h]=arc(i/5),[c,j]=arc((i+1)/5),w=k=>.75*(1-.55*k);both('trim',[pt(-w(i/5),b,h),pt(w(i/5),b,h),pt(w((i+1)/5),c,j),pt(-w((i+1)/5),c,j)],[...o.n.map(v=>-v*.5),1],WHITE)}
 beam('trim',pt(0,.3,top-1.6),pt(0,1.7,top-.5),.09)}
// the plain walls: plaster in big panels over a grooved ground storey, with a white band between them
function plain(o,a,c,top,{struts=true,hoods=true}={}){
 let g=x=>o.g(x),up=h=>x=>g(x)+h
 wall(o,a,c,up(-1.6),up(.7),FOOT,.05);wall(o,a,c,up(.7),up(HEAD),LOWER);for(let h of [1.6,2.5,3.4])wall(o,a,c,up(h),up(h+.05),0x8f897b,.02,8,'trim')
 wall(o,a,c,up(HEAD),top,PLASTER);slab(o,a,c,0,.16,up(HEAD),up(HEAD+1.15),WHITE)
 let n=Math.max(1,Math.round((c-a)/BAY)),w=(c-a)/n
 for(let i=0;i<=n;i++){let x=a+i*w;if(i&&i<n)wall(o,x-.025,x+.025,up(HEAD+1.15),top,0x918b7d,.02,8,'trim');if(i<n){let m=x+w/2;wall(o,m-.025,m+.025,up(HEAD+1.15),top,0x918b7d,.02,8,'trim');if(struts)strut(o,m,Math.min(top,DECK+6)-.6)
   if(hoods&&i%2===0&&w>5){let N=7,r=k=>.15+1*Math.sin(PI*k/N);for(let k=0;k<N;k++){let s=x+w/2+.6+(k/N)*(w-1.4),t=s+(w-1.4)/N;if(t>c)break;face('trim',[o.pt(s,0,g(s)+HEAD-.1),o.pt(t,0,g(t)+HEAD-.1),o.pt(t,r(k+1),g(t)+HEAD-.1),o.pt(s,r(k),g(s)+HEAD-.1)],[0,0,1],0x8f897b);face('trim',[o.pt(s,0,g(s)+HEAD-.45),o.pt(t,0,g(t)+HEAD-.45),o.pt(t,r(k+1),g(t)+HEAD-.22),o.pt(s,r(k),g(s)+HEAD-.22)],[0,0,-1],0x8f897b);face('trim',[o.pt(s,r(k),g(s)+HEAD-.22),o.pt(t,r(k+1),g(t)+HEAD-.22),o.pt(t,r(k+1),g(t)+HEAD-.1),o.pt(s,r(k),g(s)+HEAD-.1)],o.n,0x9d978a)}}}}
 for(let h=DECK-2.4;h<top-.4;h+=3.2)wall(o,a,c,h,h+.05,0x918b7d,.02,8,'trim')}
// open parking decks one above the other: a low wall, and a dark gap set back behind it
function decks(o,a,c,from=DECK,frame=0){
 let count=Math.round((EAVE-from)/STOREY),n=Math.max(1,Math.round((c-a)/BAY))
 for(let i=0;i<count;i++){let y=from+i*STOREY,h=y+1.1,t=y+STOREY-.2
  wall(o,a,c,y-(i?.2:0),h,PLASTER);face('shell',[o.pt(a,0,h),o.pt(c,0,h),o.pt(c,-1.6,h),o.pt(a,-1.6,h)],[0,0,1],0xaaa597)
  wall(o,a,c,h,t,DARK,-1.6);face('shell',[o.pt(a,0,t),o.pt(c,0,t),o.pt(c,-1.6,t),o.pt(a,-1.6,t)],[0,0,-1],0x77736a)
  for(let j=0;j<=n;j++){let x=clamp(a+(c-a)*j/n,a+.25,c-.25);wall(o,x-.25,x+.25,h,t,PLASTER,-.05);for(let m of [-1,1])face('shell',[o.pt(x+m*.25,-.05,h),o.pt(x+m*.25,-1.6,h),o.pt(x+m*.25,-1.6,t),o.pt(x+m*.25,-.05,t)],o.u.map(v=>v*m),0x9d978a)}
  if(frame)beam('trim',o.pt(a,.35,h+.1),o.pt(c,.35,h+.1),.16)}
 wall(o,a,c,EAVE-.25,EAVE,PLASTER)
 if(frame)for(let j=0,k=Math.max(1,Math.round((c-a)/3));j<=k;j++)beam('trim',o.pt(a+(c-a)*j/k,.35,from-.4),o.pt(a+(c-a)*j/k,.35,EAVE-.3),.16)}
// shop windows along the pavement, in dark frames under a dark strip
function windows(o,a,c,{h=3.3,fascia=0x2a2c2e,tint=STEEL,sill=.35}={}){
 let up=y=>x=>o.g(x)+y;wall(o,a,c,up(-1.6),up(sill),FOOT,.06);let n=Math.max(1,Math.round((c-a)/1.7));wall(o,a,c,up(sill),up(h),tint,.03,19,'shell',[n,2,.05,.25]);wall(o,a,c,up(h),up(HEAD),fascia,.08)}
// a way in: glass doors between grey piers under a canopy
function entrance(d,{words=null,deep=2.2,pier=0x55555a}={}){
 let {e,s,ne,ns,w}=d,y=ground(e+ne*1.2,s+ns*1.2),h=w/2,Q=(a,b,t)=>P(e-ns*a+ne*b,s+ne*a+ns*b,y+t)
 glazed('trim',[Q(-h,.3,.02),Q(h,.3,.02),Q(h,.3,2.9),Q(-h,.3,2.9)],[ne,ns],w/1.2,1,STEEL,.06);glazed('trim',[Q(-h,.3,2.9),Q(h,.3,2.9),Q(h,.3,3.7),Q(-h,.3,3.7)],[ne,ns],w/1.2,1,STEEL,.06)
 let cube=(a0,a1,b0,b1,t0,t1,c)=>{let k=[[a0,b0],[a1,b0],[a1,b1],[a0,b1]],m=[(a0+a1)/2,(b0+b1)/2];for(let i=0;i<4;i++){let p=k[i],q=k[(i+1)%4],o=[(p[0]+q[0])/2-m[0],(p[1]+q[1])/2-m[1]];face('trim',[Q(...p,t0),Q(...q,t0),Q(...q,t1),Q(...p,t1)],[-ns*o[0]+ne*o[1],ne*o[0]+ns*o[1]],c)}for(let [t,v] of [[t0,-1],[t1,1]])face('trim',k.map(p=>Q(...p,t)),[0,0,v],c)}
 for(let m of [-1,1])cube(m*(h+.45)-.45,m*(h+.45)+.45,0,.75,-1,3.8,pier)
 cube(-h-1.2,h+1.2,0,deep,3.7,4.05,0xd8d6cf);cube(-h-1.2,h+1.2,deep-.12,deep,4.05,4.75,0x3a3c3f)
 for(let a=-h+.8;a<h;a+=2)face('trim',[Q(a-.12,deep/2-.12,3.69),Q(a+.12,deep/2-.12,3.69),Q(a+.12,deep/2+.12,3.69),Q(a-.12,deep/2+.12,3.69)],[0,0,-1],0xfff2cf)
 if(words)sign(words,Q(0,deep+.03,4.4),[ne,ns],Math.min(w+1.6,7),.62)}
// a wide way in for cars: a dark opening with a board over it
function garage(o,a,c,words,h=3.6){
 let g=o.g((a+c)/2);wall(o,a,c,g-1.5,g+h,0x1d1f20,.06);wall(o,a,c,g-1.5,g+.1,0x3a3b3a,.08);for(let x of [a,c])slab(o,x-.3,x+.3,0,.3,g-1.5,g+h,0xc9b23a);slab(o,a-.5,c+.5,0,.9,g+h,g+h+1.3,0x1f2123);sign(words,o.pt((a+c)/2,.94,g+h+.65),o.n,Math.min(c-a,8),1)}

function walls(){
 let E=BODY.map((p,i)=>edge(p,BODY[(i+1)%BODY.length])),U=UPPER.map((p,i)=>edge(p,UPPER[(i+1)%UPPER.length]))
 // Vineyard Road: the service yard under small office windows, then the long plain wall
 let o=E[0];plain(o,0,17,DECK,{struts:false,hoods:false});plain(o,31,o.l,DECK);wall(o,17,31,x=>o.g(x)-1.6,DECK,PLASTER);garage(o,18,30,['SERVICE ENTRANCE / EXIT'],4);for(let x=18.6;x<30;x+=3.1)wall(o,x,x+1.5,8.3,DECK-.3,WHITE,.06,19,'trim',[2,2,.12,0])
 plain(E[1],0,E[1].l,EAVE-1)
 // the glazed corner bay at the top of Dreyer Street, with its white sunshades
 for(let i of [2,3,4,5]){let o=E[i],up=h=>x=>o.g(x)+h;windows(o,0,o.l,{h:3.1,fascia:0x1c1d1f});wall(o,0,o.l,up(3.15),up(3.3),0xf0b82e,.1,8,'trim');wall(o,0,o.l,up(HEAD),6.4,PLASTER);wall(o,0,o.l,6.4,12,0xe8ebe9,0,19,'shell',[Math.max(1,Math.round(o.l/1.4)),4,.07,.25]);wall(o,0,o.l,12,EAVE,PLASTER)
  for(let y of [HEAD+.4,12.4])for(let k=0;k<5;k++){let b=.3+k*.42;beam('trim',o.pt(-.1,b,y+k*.08),o.pt(o.l+.1,b,y+k*.08),.26,WHITE,.06)}for(let y of [HEAD+.4,12.4])for(let a of [.1,o.l-.1]){beam('trim',o.pt(a,0,y-.1),o.pt(a,2.2,y+.3),.1);beam('trim',o.pt(a,0,y+1.5),o.pt(a,2,y+.35),.06)}}
 // Dreyer Street: shop windows and the two ways in
 for(let i of [6,7]){let o=E[i],cut=DOORS.slice(0,2).map(d=>(d.s-o.p[1])/(o.q[1]-o.p[1])*o.l).filter(a=>a>-1&&a<o.l+6).map(a=>[a-4.9,a+4.9]),from=0
  for(let [a,c] of [...cut,[o.l,o.l]]){a=clamp(a,0,o.l);if(a>from+.2)windows(o,from,a,{h:3.2});if(c>from&&a<o.l)wall(o,a,Math.min(c,o.l),x=>o.g(x)-1.6,HEAD,0x8f8c86);from=Math.min(Math.max(from,c),o.l)}
  wall(o,0,o.l,x=>Math.min(HEAD,o.g(x)+HEAD-.05),DECK,PLASTER);slab(o,0,o.l,0,.16,HEAD,HEAD+.5,0x3b3d40);for(let a=4;a<o.l;a+=8.4)wall(o,a-.03,a+.03,HEAD,DECK,0x918b7d,.02,8,'trim')}
 o=E[8];windows(o,0,16,{h:3.2});wall(o,0,16,x=>Math.min(HEAD,o.g(x)+HEAD-.05),DECK,PLASTER);slab(o,0,16,0,.16,HEAD,HEAD+.5,0x3b3d40);for(let a=4;a<16;a+=8.4)wall(o,a-.03,a+.03,HEAD,DECK,0x918b7d,.02,8,'trim');plain(o,16,o.l,DECK,{hoods:false})
 // the arched shopfront at the corner of Warwick Street
 for(let i of [9,10]){let o=E[i];windows(o,0,o.l,{h:3.6,fascia:0x1b1c1e,tint:0xd9b233});wall(o,0,o.l,x=>Math.min(HEAD,o.g(x)+HEAD-.05),DECK,PLASTER)}
 {let o=E[9],m=o.l/2,R=5.2,g=o.g(m);for(let i=0;i<14;i++){let a=PI*i/14,b=PI*(i+1)/14,q=(t,r,k)=>o.pt(m-r*cos(t),k,g+HEAD-.4+r*.62*sin(t));face('trim',[q(a,R,.9),q(b,R,.9),q(b,R-.7,.9),q(a,R-.7,.9)],o.n,0xd2ccbd);face('trim',[q(a,R,0),q(b,R,0),q(b,R,.9),q(a,R,.9)],[0,0,1],0xc2bcad);face('trim',[q(a,R-.7,.5),q(b,R-.7,.5),o.pt(m,.5,g+HEAD-.4),o.pt(m,.5,g+HEAD-.4)],o.n,0xb9b3a4)}slab(o,m-R-.3,m+R+.3,0,1,g+HEAD-1,g+HEAD-.35,0x1b1c1e);sign('WOOLWORTHS',o.pt(m,1.04,g+HEAD-.68),o.n,6,.5);for(let k of [-1,1])slab(o,m+k*R-.4,m+k*R+.4,0,.9,g-1.5,g+HEAD-1,0xd2ccbd)}
 // Warwick Street, behind the ramp
 plain(E[11],0,E[11].l,DECK,{hoods:false})
 // Cavendish Street: offices with curved balconies, the round ramp, a way in for cars, and the main entrance under the fig trees
 for(let i of [12,13])plain(E[i],0,E[i].l,DECK,{struts:false,hoods:false})
 o=E[14];{let n=4,w=o.l/n;for(let i=0;i<n;i++){let a=i*w,c=a+w,g=o.g(a+w/2);windows(o,a+.5,c-.5,{h:2.9,fascia:PLASTER});wall(o,a,a+.5,g-2,DECK,PLASTER,.02);wall(o,c-.5,c,g-2,DECK,PLASTER,.02);wall(o,a+.5,c-.5,x=>o.g(x)+HEAD,DECK,PLASTER)
   wall(o,a+1.4,c-1.4,g+4.9,g+6.7,STEEL,.05,19,'trim',[4,1,.05,.25]);let N=8,r=k=>.2+1.3*sin(PI*k/N),x=k=>a+.4+(w-.8)*k/N
   for(let k=0;k<N;k++){let q=(k,y,t=1)=>o.pt(x(k),r(k)*t,g+y);face('trim',[q(k,3.6),q(k+1,3.6),q(k+1,4.6),q(k,4.6)],o.n,PLASTER);face('trim',[q(k,3.6,0),q(k+1,3.6,0),q(k+1,3.6),q(k,3.6)],[0,0,-1],LOWER);face('trim',[q(k,4.6,0),q(k+1,4.6,0),q(k+1,4.6),q(k,4.6)],[0,0,1],LOWER);for(let y of [5,5.3,5.6])beam('trim',q(k,y),q(k+1,y),y>5.5?.07:.03,0xc9cccd)}}}
 plain(E[15],0,E[15].l,DECK,{hoods:false});
 o=E[16];plain(o,0,o.l,DECK);garage(o,9,17,['PARKING'],3.2)
 o=E[17];{let m=DOORS[2].w/2+1.4,k=(DOORS[2].s-o.p[1])/(o.q[1]-o.p[1])*o.l;windows(o,1,14,{tint:0x3f7d5c});wall(o,0,1,x=>o.g(x)-1.6,HEAD+3,LOWER)
  wall(o,1,14,x=>o.g(x)+HEAD,DECK,PLASTER);plain(o,14,o.l,DECK)}
 // the entrance stands at the corner of two of the walls
 {let d=DOORS[2],g=ground(d.e-1,d.s);box('shell',-88.4,-84.6,-26.2,-13.8,g+HEAD+.2,g+HEAD+4.4,0x55555a);let q=(s,y)=>P(-88.46,s,g+y);glazed('trim',[q(-25.4,5.1),q(-14.6,5.1),q(-14.6,8.1),q(-25.4,8.1)],[-1,0],7,2,0x35604c,.07);for(let s of [-26,-14])box('trim',-88.4,-87.5,s-.45,s+.45,g-1.5,g+HEAD+.2,0x55555a)}
 // the round corner by Vineyard Road: a glazed restaurant under open decks in a white frame
 for(let i of [18,19,20,21]){let o=E[i];windows(o,0,o.l,{h:3.4,fascia:WHITE});slab(o,0,o.l,0,.3,x=>o.g(x)+3.5,x=>o.g(x)+HEAD+.4,WHITE);wall(o,0,o.l,x=>o.g(x)+HEAD,DECK,PLASTER)}
 sign('MYKONOS',E[19].pt(E[19].l/2,.36,E[19].g(2)+4.1),E[19].n,3.4,.55,'#2b5f95')
 // above the first deck
 U.forEach((o,i)=>{if(i===1||i>=2&&i<=5)return;decks(o,0,o.l,DECK,i>=U.length-4)})
 // seen over the lower corner: the wall of the upper decks goes down to its roof
 {let o=edge([-47,101.5],[-47,36]);wall(o,0,o.l,DECK-.3,DECK,PLASTER)}}

// ---------------------------------------------------------------- the roof, green, with a square well over the round court
function roof(){
 let over=1.5,grown=UPPER.map((p,i)=>{let a=UPPER[(i+UPPER.length-1)%UPPER.length],b=UPPER[(i+1)%UPPER.length],o=edge(a,p),q=edge(p,b),k=over/Math.max(.5,1+o.n[0]*q.n[0]+o.n[1]*q.n[1]);return [p[0]+(o.n[0]+q.n[0])*k,p[1]+(o.n[1]+q.n[1])*k]})
 flat('shell',grown,[WELL],EAVE+.8,ROOF,1,21);flat('shell',grown,[WELL],EAVE,0xb9b5a9,-1)
 grown.forEach((p,i)=>{let o=edge(p,grown[(i+1)%grown.length]);wall(o,0,o.l,EAVE,EAVE+.85,GREEN)})
 for(let i=0;i<4;i++){let a=WELL[i],b=WELL[(i+1)%4],m=[-(a[0]+b[0])/2+.8,-(a[1]+b[1])/2];both('shell',[P(...a,WELL_FLOOR),P(...b,WELL_FLOOR),P(...b,EAVE+.8),P(...a,EAVE+.8)],m,i===2?RED:PLASTER);let l=hypot(...m),r=([e,s])=>[e+m[0]/l*.04,s+m[1]/l*.04];face('shell',[P(...r(a),EAVE-.4),P(...r(b),EAVE-.4),P(...r(b),EAVE+.86),P(...r(a),EAVE+.86)],m,GREEN)}
 // the dome in the well
 let [e,s,r]=DOME,n=24,ring=Array.from({length:n},(_,i)=>[e+r*cos(i*2*PI/n),s+r*sin(i*2*PI/n)]);flat('shell',WELL,[ring],WELL_FLOOR,0x9a968b)
 for(let i=0;i<n;i++){let p=ring[i],q=ring[(i+1)%n],m=[(p[0]+q[0])/2-e,(p[1]+q[1])/2-s],D=(j,k)=>{let a=j/5*PI/2,w=ring[(i+k)%n];return P(e+(w[0]-e)*cos(a),s+(w[1]-s)*cos(a),17.2+4.4*sin(a))}
  face('shell',[P(...p,WELL_FLOOR),P(...q,WELL_FLOOR),P(...q,14.6),P(...p,14.6)],m,WHITE);glazed('shell',[P(...p,14.6),P(...q,14.6),P(...q,17.2),P(...p,17.2)],m,2,1,WHITE,.08)
  for(let j=0;j<5;j++)glazed('shell',j<4?[D(j,0),D(j,1),D(j+1,1),D(j+1,0)]:[D(4,0),D(4,1),D(5,0)],[m[0]/r,m[1]/r,.4+j],1,1,0x7f8c92,.09)}
 // raised strips along the roof, and rows of solar panels
 for(let [e0,e1,s0,s1,h] of [[-46,-44,-90,34,.7],[-80,-47,-49,-47.6,.6],[-80,-47,-22,-20.6,.6],[-42,33,-52,-50.6,.8],[-42,33,-34,-32.6,.8],[-42,33,29,30.4,.7],[-42,12,63,70,2.2],[-73,-52,-14,-3,2.4]])box('shell',e0,e1,s0,s1,EAVE+.7,EAVE+.8+h,h>2?0x7d8f5c:ROOF)
 for(let [e0,e1,s0,s1] of [[-80,-62,-86,-52],[-59,-48,-86,-52],[-80,-62,-45,-24],[-59,-48,-45,-24],[-40,30,-88,-71],[-40,30,-49,-36],[-40,30,-31,-18],[20,33,-12,24],[-40,-18,17,27],[-14,16,17,27],[-40,-6,34,46],[0,30,34,46],[-40,30,50,60],[14,30,63,76]])
  for(let s=s0;s<s1-1.8;s+=2.6)face('shell',[P(e0,s+1.9,EAVE+.95),P(e1,s+1.9,EAVE+.95),P(e1,s,EAVE+1.4),P(e0,s,EAVE+1.4)],[0,.3,1],0x8a94a4,19,[Math.round((e1-e0)/1.1),1,.05,.25])
 // the lower corner: a planted roof and the round ramp down to the street
 flat('shell',[[-47,36],[-47,101.5],[-45.4,102.6],[-52.6,97.6],[-59.4,86.6],[-72.2,42.9],[-74.2,36]],[],DECK,0x7d8c58)
 for(let [i,p] of [[-45.4,102.6],[-52.6,97.6],[-59.4,86.6],[-72.2,42.9],[-74.2,36]].entries()){let q=[[-45.4,102.6],[-52.6,97.6],[-59.4,86.6],[-72.2,42.9],[-74.2,36]][i+1];if(q){let o=edge(p,q);slab(o,0,o.l,-.25,0,DECK,DECK+.9,PLASTER,'shell')}}}
// the round ramp: rings of low wall with dark gaps between them round an open middle
function spiral(){
 let [e,s,r]=SPIRAL,n=28,Q=(i,q,y)=>P(e+q*cos(i*2*PI/n),s+q*sin(i*2*PI/n),y),pitch=3.2
 for(let i=0;i<n;i++){let m=(i+.5)*2*PI/n,out=[cos(m),sin(m)],back=out.map(v=>-v),lift=k=>k/n*pitch
  for(let t=0;t<3;t++){let y=k=>DECK-.6+t*pitch+lift(k),j=i+1
   face('shell',[Q(i,r,y(i)),Q(j,r,y(j)),Q(j,r,y(j)+1.3),Q(i,r,y(i)+1.3)],out,PLASTER);face('shell',[Q(i,r-.2,y(i)),Q(j,r-.2,y(j)),Q(j,r-.2,y(j)+1.3),Q(i,r-.2,y(i)+1.3)],back,LOWER);face('shell',[Q(i,r-.2,y(i)+1.3),Q(j,r-.2,y(j)+1.3),Q(j,r,y(j)+1.3),Q(i,r,y(i)+1.3)],[0,0,1],PLASTER)
   let inner=r-5.4;face('shell',[Q(i,inner,y(i)+.35),Q(j,inner,y(j)+.35),Q(j,r-.2,y(j)+.35),Q(i,r-.2,y(i)+.35)],[0,0,1],0x7b7a76);face('shell',[Q(i,inner,y(i)),Q(j,inner,y(j)),Q(j,r,y(j)),Q(i,r,y(i))],[0,0,-1],0x8f8b81)
   face('shell',[Q(i,inner,y(i)),Q(j,inner,y(j)),Q(j,inner,y(j)+1.3),Q(i,inner,y(i)+1.3)],back,PLASTER);face('shell',[Q(i,inner+.2,y(i)),Q(j,inner+.2,y(j)),Q(j,inner+.2,y(j)+1.3),Q(i,inner+.2,y(i)+1.3)],out,LOWER)}
  if(i%4===0)beam('shell',Q(i,r-.3,DECK-.3),Q(i,r-.3,DECK+8+lift(i)),.5,0xaaa597)}}
// dark red stair towers with a line of small windows
function tower(e0,e1,s0,s1,top,sides){let low=Math.min(ground(e0-1,s0-1),ground(e1+1,s1+1),ground(e1+1,s0-1))-1.5;box('shell',e0,e1,s0,s1,low,top,RED);box('shell',e0-.15,e1+.15,s0-.15,s1+.15,top,top+.5,0x6d2622)
 for(let [m,n,ne,ns] of sides)for(let y=3.4;y<top-1.5;y+=3.2)for(let k of [-.55,.55]){let a=[m-ns*k+ne*.06,n+ne*k+ns*.06],w=.4,q=(d,h)=>P(a[0]-ns*d,a[1]+ne*d,y+h);face('trim',[q(-w,0),q(w,0),q(w,.9),q(-w,.9)],[ne,ns],0xe6e4de,19,[1,3,.1,0])}}

// ---------------------------------------------------------------- the ramp up from Warwick Street, on slanting columns
function ramp(){
 let o=edge([28.3,82.7],[-45.4,102.6]),L=o.l,a0=12,a1=L-9,b0=.5,b1=4.3,g=o.g(a1),n=16,y=a=>DECK+.1-(DECK+.1-g)*(clamp((a-a0-4)/(a1-a0-4),0,1)),x=i=>a0+(a1-a0)*i/n
 for(let i=0;i<n;i++){let a=x(i),c=x(i+1),deep=.75,q=(t,b,d)=>o.pt(t,b,Math.max(y(t)+d,o.g(t)-.6))
  face('shell',[q(a,b0,0),q(c,b0,0),q(c,b1,0),q(a,b1,0)],[0,0,1],0x77756f);if(y(c)-o.g(c)>.8)face('shell',[q(a,b0,-deep),q(c,b0,-deep),q(c,b1,-deep),q(a,b1,-deep)],[0,0,-1],0x8f8b81)
  if(i===n-1)continue // the way on stays open
  for(let b of [b0,b1]){let k=b===b1?1:-1;face('shell',[q(a,b,-deep),q(c,b,-deep),q(c,b,1),q(a,b,1)],o.n.map(v=>v*k),0xbdb9ae);face('shell',[q(a,b-k*.2,0),q(c,b-k*.2,0),q(c,b-k*.2,1),q(a,b-k*.2,1)],o.n.map(v=>-v*k),0xa8a499);face('shell',[q(a,b,1),q(c,b,1),q(c,b-k*.2,1),q(a,b-k*.2,1)],[0,0,1],0xbdb9ae)}}
 for(let a of [16,26,36,46]){let h=y(a)-.75,f=o.g(a);if(h-f<2.2)continue;beam('trim',o.pt(a,3.7,f-.5),o.pt(a,2.9,h),.65,0xaaa69b,.65);beam('trim',o.pt(a,b0,h-.25),o.pt(a,b1,h-.25),.5,0xaaa69b,.6);block_(...o.spot(a,3.6),.5)}
 face('shell',[o.pt(a0,b0,DECK-.65),o.pt(a0,b1,DECK-.65),o.pt(a0,b1,DECK+1.1),o.pt(a0,b0,DECK+1.1)],o.u.map(v=>-v),0xbdb9ae)
 wall(o,a0,a0+7,DECK+.1,DECK+2.9,0x1d1f20,.03) // where it goes in
 {let a=a1-5,f=o.g(a);for(let b of [.2,4.9])beam('trim',o.pt(a,b,f-.4),o.pt(a,b,f+4.7),.25,0xd0b13a);slab(edge(o.spot(a,5.3),o.spot(a,-.1)),0,5.4,-.15,.15,f+3.9,f+4.9,0x1f2123);wall(edge(o.spot(a,-.1),o.spot(a,5.3)),0,5.4,f+3.9,f+4.9,0x1f2123,.15,8,'trim');sign(['CAVENDISH SQUARE','PARKING ENTRANCE'],o.pt(a+.18,2.6,f+4.4),o.u,5,.9)}}

// ---------------------------------------------------------------- Dreyer Street
// the shops on the far side, on the plain back wall of Cavendish Connect
function across(){
 let o=edge([52.36,-9.5],[54.31,-88.5]),up=h=>x=>o.g(x)+h
 windows(o,0,o.l,{h:3.2});slab(o,0,o.l,0,.9,up(3.35),up(3.6),STEEL);for(let a=0;a<=o.l;a+=8.77)slab(o,Math.max(0,a-.35),Math.min(o.l,a+.35),0,.35,up(-.4),up(3.35),0x8f8c86)
 for(let y of [5.4,7.4])wall(o,0,o.l,y-.02,y+.02,0xb7ae9a,.02,8,'trim')
 for(let [a,name] of [[4.4,'PLANET FITNESS'],[13.1,'TELKOM'],[30.7,'CLICKS'],[39.4,'OLD MUTUAL'],[48.2,'CHECKERS'],[65.8,'VODACOM'],[74.5,'COFFEE']]){let g=o.g(a);slab(o,a-3.6,a+3.6,0,.25,g+3.62,g+4.5,0x26282b);sign(name,o.pt(a,.28,g+4.06),o.n,Math.min(6,1+name.length*.42),.6)}}
const EAST=52.6 // just short of the wall of Cavendish Connect
const before=s=>DOORS.some(d=>d.ne>.9&&Math.abs(d.s-s)<d.w/2+1) // no post stands in front of a door
// a glazed bridge at the height of the first floor, in black steel
function bridge(s0,s1){
 let e0=37.4,e1=EAST+1,y=5.2,h=3.7;box('trim',e0,e1,s0,s1,y-.55,y,0x4b4e50);box('trim',e0,e1,s0-.2,s1+.2,y+h,y+h+.3,STEEL)
 for(let [s,k] of [[s0,-1],[s1,1]]){face('rail',[P(e0,s,y),P(e1,s,y),P(e1,s,y+h),P(e0,s,y+h)],[0,k],0x9db4b4,14);for(let i=1;i<9;i++)beam('trim',P(e0+(e1-e0)*i/9,s,y),P(e0+(e1-e0)*i/9,s,y+h),.07,STEEL);beam('trim',P(e0,s,y+1.1),P(e1,s,y+1.1),.07,STEEL);for(let y2 of [y-.3,y+h])beam('trim',P(e0,s,y2),P(e1,s,y2),.3,STEEL)
  for(let i=0;i<6;i++){let a=e0+(e1-e0)*i/6,b=e0+(e1-e0)*(i+1)/6;beam('trim',P(a,s+k*.1,i%2?y+h:y),P(b,s+k*.1,i%2?y:y+h),.1,STEEL)}}
 for(let e of [40.6,EAST-1.2])for(let s of [s0+.4,s1-.4]){if(e<45&&before(s))continue;beam('trim',P(e,s,ground(e,s)-.5),P(e,s,y-.5),.3,STEEL);block_(e,s,.25)}}
// the glass roof over the street: black frames with a low pitch
function cover(s0,s1){
 let e0=39.4,e1=EAST-.2,m=(e0+e1)/2,y=9.7,tip=11.2,n=Math.round((s1-s0)/7.5)
 for(let i=0;i<=n;i++){let s=s0+(s1-s0)*i/n;for(let e of [e0+.5,e1-.5]){if(!(e<m&&before(s))){beam('trim',P(e,s,ground(e,s)-.5),P(e,s,y),.24,STEEL);block_(e,s,.22)}beam('trim',P(e,s,y-2),P(e+(e<m?1.7:-1.7),s,y+.25),.12,STEEL)}
  beam('trim',P(e0,s,y),P(m,s,tip),.2,STEEL,.32);beam('trim',P(e1,s,y),P(m,s,tip),.2,STEEL,.32);beam('trim',P(e0+.5,s,y),P(e1-.5,s,y),.12,STEEL)
  if(i===n)continue;let t=s0+(s1-s0)*(i+1)/n
  for(let [a,k] of [[e0-.3,-1],[e1+.3,1]]){let q=(u,v)=>P(a+(m-a)*v,s+(t-s)*u,y+.06+(tip-y)*v);face('rail',[q(0,0),q(1,0),q(1,1),q(0,1)],[k*.2,0,1],0x9db4b4,14)
   for(let j of [.25,.5,.75])beam('trim',q(j,0),q(j,1),.07,STEEL);for(let j of [0,.34,.67])beam('trim',q(0,j),q(1,j),.07,STEEL)}
  for(let e of [m-2.6,m+2.6]){let z=(s+t)/2;beam('trim',P(e,z-1.1,y-.9),P(e,z+1.1,y-.9),.09,0xfff6df);for(let d of [-.8,.8])beam('trim',P(e,z+d,y-.9),P(e,z+d,y+.5),.03,STEEL)}}
 for(let [e,y2] of [[e0,y],[e1,y],[m,tip]])beam('trim',P(e,s0,y2),P(e,s1,y2),.22,STEEL)}
// market stalls of dark timber with an open front, goods on the counter and a lean-to roof
function stall(e,s,w,k,c){
 {let a=e+k*.08,b=e+k*2.1;blockLine([a,s-w/2+.08],[a,s+w/2-.08],.1);for(let t of [s-w/2+.06,s+w/2-.06])blockLine([a,t],[b,t],.08);blockLine([b-k*.1,s-w/2],[b-k*.1,s+w/2],.3)}
 let d=2.3,g=ground(e,s),x=k>0?[e,e+d]:[e-d,e],f=k>0?e+d:e-d;box('trim',...x,s-w/2,s+w/2,g-.6,g+.12,0x4a4038);box('trim',...(k>0?[e,e+.12]:[e-.12,e]),s-w/2,s+w/2,g,g+2.5,0x3a2f28)
 for(let t of [s-w/2,s+w/2-.1])box('trim',...x,t,t+.1,g,g+2.5,0x3a2f28);box('trim',Math.min(f,f-k*.6),Math.max(f,f-k*.6),s-w/2+.1,s+w/2-.1,g+.1,g+.95,0x5b4a3b)
 let y=g+2.5;both('trim',[P(e-k*.2,s-w/2-.2,y+.5),P(e-k*.2,s+w/2+.2,y+.5),P(f+k*.7,s+w/2+.2,y-.05),P(f+k*.7,s-w/2-.2,y-.05)],[0,0,1],0x26282a)
 for(let i=0;i<Math.floor(w/.55);i++){let t=s-w/2+.3+i*.55,j=.14+.25*hash(i,s);box('trim',Math.min(f-k*.5,f-k*.12),Math.max(f-k*.5,f-k*.12),t,t+.4,g+.95,g+.95+j,[c,0xd9a94a,0x8d3f33,0xe6ddcb,0x55757a][Math.floor(hash(s,i)*5)])}
 for(let i=0;i<Math.floor(w/.5);i++)box('trim',e+k*.2-.05,e+k*.2+.35,s-w/2+.3+i*.5,s-w/2+.62+i*.5,g+1.2,g+2.1,[0xb5423a,0x2d6f7a,0xe2b04a,0x6a3f73,0xd8c8aa][Math.floor(hash(i,s+e)*5)])}
function planter(e,s,w=2.4){let g=ground(e,s);box('trim',e-.55,e+.55,s-w/2,s+w/2,g-.4,g+.55,0x7a5b41);for(let i=0;i<w*3;i++)leaves(e-.35+.7*hash(i,e),s-w/2+.2+i*.3,g+.5,.35+.4*hash(s,i),i);block_(e,s,.8)}
// a tuft of long leaves
function leaves(e,s,y,h,k){for(let j=0;j<5;j++){let a=j*1.257+k,u=cos(a),v=sin(a),q=(r,w,t)=>P(e+u*r-v*w,s+v*r+u*w,y+t);both('trim',[q(.02,-.05,0),q(.02,.05,0),q(h*.5,.07,h),q(h*.5,-.07,h)],[-u,-v,.6],[0x4d6b36,0x6a8d49,0x3f5a30][(j+k)%3])}}
function umbrella(e,s,c){let g=ground(e,s),n=8;beam('trim',P(e,s,g),P(e,s,g+2.7),.07,0xb9bdbf);for(let i=0;i<n;i++){let q=k=>P(e+1.5*cos(k*PI/4),s+1.5*sin(k*PI/4),g+2.15);both('trim',[q(i),q(i+1),P(e,s,g+2.75)],[0,0,1],c)}box('trim',e-.4,e+.4,s-.4,s+.4,g+.7,g+.75,0xeeeeea);beam('trim',P(e,s,g),P(e,s,g+.72),.12,0x55585a);for(let [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){box('trim',e+a*.85-.2,e+a*.85+.2,s+b*.85-.2,s+b*.85+.2,g+.4,g+.46,WHITE);box('trim',e+a*1.05-.2*Math.abs(b)-.03,e+a*1.05+.2*Math.abs(b)+.03,s+b*1.05-.2*Math.abs(a)-.03,s+b*1.05+.2*Math.abs(a)+.03,g+.46,g+.88,WHITE)}}
function street(){
 bridge(-30,-23);bridge(-70,-64);cover(-62,-32);cover(-21,1)
 // the way in from Vineyard Road: a white lattice across the street on black posts
 {let s=-85,y=6,e0=40.6,e1=EAST;for(let e of [e0+.3,e1-.3]){beam('trim',P(e,s,ground(e,s)-.5),P(e,s,y+2.2),.35,STEEL);block_(e,s,.3)}both('trim',[P(e0,s,y),P(e1,s,y),P(e1,s,y+1.9),P(e0,s,y+1.9)],[0,-1],0xe4e6e3);for(let h of [y,y+1.9])beam('trim',P(e0,s,h),P(e1,s,h),.24,STEEL);for(let i=0;i<8;i++){let a=e0+(e1-e0)*i/8,b=e0+(e1-e0)*(i+1)/8;for(let d of [-.14,.14])beam('trim',P(a,s+d,i%2?y+1.9:y),P(b,s+d,i%2?y:y+1.9),.1,0x98a1a3)}}
 // small dark pavers over the tar, from the bollards at one end to those at the other
 for(let i=0;i<58;i++)for(let j=0;j<6;j++){let q=(k,m)=>{let s=-88+(i+k)*2.2,e=37.9+(EAST-.4-37.9)*(j+m)/6;return P(e,s,ground(e,s)+.02)};face('trim',[q(0,0),q(1,0),q(1,1),q(0,1)],[0,0,1],0x5d5a56,20)}
 // paler bands across the dark paving, a zigzag from wall to wall
 for(let s=-82;s<36;s+=9)for(let k of [0,1]){let n=6,a=k?52:39.6,b=k?39.6:52;for(let i=0;i<n;i++){let q=(t,w)=>{let e=a+(b-a)*t,v=s+k*4.5+4.5*t+w;return P(e,v,ground(e,v)+.045)};face('trim',[q(i/n,0),q((i+1)/n,0),q((i+1)/n,.55),q(i/n,.55)],[0,0,1],0xa79f8f)}}
 // the boom where deliveries come in from Warwick Street
 {let s=64,g=ground(41,s);beam('trim',P(40.6,s,g-.3),P(40.6,s,g+1.15),.28,0xe0b72e);for(let i=0;i<8;i++)beam('trim',P(40.6+i*.8,s,g+1),P(41.4+i*.8,s,g+1),.1,i%2?WHITE:0xb8352c);beam('trim',P(47,s,ground(47,s)-.3),P(47,s,g+.95),.12,0xe0b72e);blockLine([40.6,s],[47,s],.12)}
 // the market at the southern end
 {let s=6.4,e0=40.4,e1=EAST-1.6;for(let e of [e0,e1]){beam('trim',P(e,s,ground(e,s)-.5),P(e,s,4.9),.28,0x2b2724);block_(e,s,.25)}box('trim',e0-.3,e1+.3,s-.25,s+.25,3.7,4.9,0x2b2724);for(let k of [-1,1])sign('DREYER STREET MARKET',P((e0+e1)/2,s+k*.27,4.3),[0,k],7,.8)}
 for(let i=0;i<5;i++){let s=11+i*5.2;if(Math.abs(s-42)>4)stall(39.4,s,4.2,1,0x9c4a34)}for(let i=0;i<3;i++)stall(EAST-.6,10.5+i*5.4,4.2,-1,0x2d6f7a)
 for(let [e,s] of [[46,-78],[45.8,-46],[46,-12],[45.8,13],[45.8,25],[45.8,34]])planter(e,s)
 for(let [e,s,c] of [[50.2,-74,0x2f86b5],[50,-57.5,0x2f86b5],[42.4,-50.5,0xd8d3c4],[42.2,-38,0x2f86b5],[50.2,-40,0xd8d3c4],[50,-9,0x2f86b5],[42.2,-17,0xd8d3c4]])umbrella(e,s,c)
 for(let [s,n] of [[-88.5,5],[39,5]])for(let i=0;i<n;i++){let e=41.4+i*2.6;post(e,s,ground(e,s)-.3,ground(e,s)+.95,.13,0xc9c5ba);block_(e,s,.15)}
 // the bridge for cars to the parking across the street
 {let e0=35.8,e1=54,s0=38.2,s1=46.6,y=6.3;box('trim',e0,e1,s0,s1,y-.9,y,0x6a6c6c);for(let s of [s0,s1-.25])box('trim',e0,e1,s,s+.25,y,y+1.1,0x54585a);for(let s of [s0+.12,s1-.12])for(let e=e0+.6;e<e1;e+=1.6)beam('trim',P(e,s,y+1.1),P(e,s,y+2),.05,WHITE);for(let s of [s0+.12,s1-.12])beam('trim',P(e0,s,y+2),P(e1,s,y+2),.06,WHITE);for(let s of [s0+1,s1-1]){box('trim',39,40.1,s-.4,s+.4,ground(39.5,s)-.6,y-.9,0x9d9a90);block_(39.5,s,.8)}wall(edge([36,s0],[35.8,s1]),.3,8,y,y+3,0x1d1f20,.12)}}

function square(){
 Y=Math.max(ground0(DOORS[0]),ground0(DOORS[1]))+.02
 walls();across();roof();spiral();ramp()
 tower(31,38.4,47,60.5,EAVE+2.2,[[38.4,53.5,1,0]]);tower(-50.5,-43.5,92,103.6,14.5,[[-47,103.6,0,1]])
 entrance(DOORS[0],{words:'CAVENDISH SQUARE'});entrance(DOORS[1],{words:'CAVENDISH SQUARE'});entrance(DOORS[2],{words:'CAVENDISH',deep:3.6});entrance(DOORS[3],{words:'CAVENDISH SQUARE',deep:1.6});entrance(DOORS[4],{words:'PARKING · CINEMA',deep:.8})}
const ground0=d=>gnd(...at(d.e+d.ne*1.2,d.s+d.ns*1.2))

CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 let back=(x,z)=>{let u=x-O[0],v=z-O[1];return [u*EX+v*EZ,v*EX-u*EZ]}
 let beside=r=>{let [e,s]=back(r[0],r[1]);return e>(s<-20?-104:-92+(s+20)*.28)&&e<56&&s>-104&&s<107-.27*(e+45)};if(data.walls)data.walls=data.walls.filter(r=>!beside(r)) // the garden walls the map puts round every plot, those of the square next door as well
 let b=data.B.find(b=>b[3]===NAME&&b[1]>20000);if(!b||b.draw)return
 let mid=p=>back((Math.min(...p.map(q=>q[0]))+Math.max(...p.map(q=>q[0])))/2,(Math.min(...p.map(q=>q[1]))+Math.max(...p.map(q=>q[1])))/2)
 // the map has the bridge for cars as a building on the ground
 data.B=data.B.filter(o=>{let [e,s]=mid(o[2]);return !(o[1]<400&&e>30&&e<56&&s>30&&s<54)})
 b[0]=6;b.paint=0xc4beaf;b[2]=BODY.map(p=>at(...p).map(v=>Math.round(v*10)/10));b.draw=square
 let O_=at(45.5,-20);(data.local??=[]).push([...O_,75,()=>{Y=Math.max(ground0(DOORS[0]),ground0(DOORS[1]))+.02;street()}])
 // nothing of the map's own stands in the street, on the ramp or in the entrances
 let mine=r=>{let [e,s]=back(r[0],r[1]);return e>37&&e<53&&s>-89&&s<61||CITY.in(e,s,[BODY])||s>84-.27*(e-28)-1&&s<84-.27*(e-28)+4.5&&e>-46&&e<30||DOORS.some(d=>hypot(d.e+d.ne*3-e,d.s+d.ns*3-s)<d.w/2+1.5)}
 for(let k of ['lamps','trees','things','signs','cars'])if(data[k])data[k]=data[k].filter(r=>!mine(r))
 for(let [e,s,h,w] of [[46,-80.5,9.5,6.5],[46,13,8,5.5],[46,25,8.5,6],[46,34.6,7.5,5]])data.trees?.push([...at(e,s).map(v=>Math.round(v*10)/10),0,h,w])
 // the fig trees along Cavendish Street, where the city's tree map has them, unless they are there already
 for(let [e,s] of [[-98,-91],[-96,-69],[-93.5,-56],[-92,-45],[-90.6,-33],[-86.6,-6],[-83.4,9],[-81.6,21]]){let q=at(e,s).map(v=>Math.round(v*10)/10)
  if(data.trees&&!data.trees.some(t=>hypot(t[0]-q[0],t[1]-q[1])<5))data.trees.push([...q,0,11.5+2*hash(e,s),9.5+2*hash(s,e)])}})
})()
