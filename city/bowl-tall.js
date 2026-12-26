'use strict'
// Four tall buildings of the City Bowl at the heights they really have: the Golden Acre (110 m), Cartwright's Corner (92 m),
// the slab of the Provincial Legislature on Dorp Street (about 88 m) and The Rubik (91 m). Heights and floors come from
// published building pages, that of the Legislature from counting its floors; the shapes follow street pictures and
// pictures from above, which were only looked at. The shops below the first two are in city/bowl-fronts.js and
// city/darling.js. Loaded after city/wale.js, applied when the square of a building arrives.
{
const {grid,at3,face,box_,flat,around,strip,ledge,bar,words,level}=CITY.mason
const HOLE=0x24282b,BLACK=0x17191b,rest=[1,1,1,1]
// the wall of the grid f that faces 'f' front (-b), 'k' back (+b), 'r' (+a) or 'l' (-a), at c, from m0 to m1 along it
const side=(f,d,c,m0,m1)=>{let m=(m0+m1)/2,along='fk'.includes(d),[x,z]=along?f.at(m,c):f.at(c,m),s='fl'.includes(d)?-1:1;return {f,d,c,m,x,z,l:m1-m0,nx:s*(along?-f.uz:f.ux),nz:s*(along?f.ux:f.uz)}}
// a piece against a wall: t along it, `out` its middle in front of the wall
const on=(kind,w,t,out,y,l,h,deep,colour,type)=>{let along='fk'.includes(w.d),c=w.c+('fl'.includes(w.d)?-1:1)*out;along?box_(kind,w.f,t,c,y,l,h,deep,colour,type):box_(kind,w.f,c,t,y,deep,h,l,colour,type)}
const up=(w,y0,y1,colour,type=8,win=rest,seed=.4,fh)=>strip('shell',w.x,w.z,w.l,w.nx,w.nz,y0,y1,colour,type,win,seed,fh)
const pane=(w,y0,y1,colour,n,m,bar=.05)=>strip('shell',w.x,w.z,w.l,w.nx,w.nz,y0,y1,colour,19,[n,m,bar,.3])
const four=(f,A,B)=>[side(f,'f',-B,-A,A),side(f,'k',B,-A,A),side(f,'l',-A,-B,B),side(f,'r',A,-B,B)]
const rect=(f,A,B)=>[[-A,-B],[A,-B],[A,B],[-A,B]].map(q=>f.at(...q))
const each_=(w,n,fn)=>{for(let i=0;i<n;i++)fn(w.m+((i+.5)/n-.5)*w.l,i)}

// ================================================================ the Golden Acre: a square tower that stands to the north, not to its streets
const ACRE=grid(3560.6,762,1,0),SAND=0xb9a68c,SHADE=0xa8967d
function goldenAcre(){
 const f=ACRE,R=16.4,FOOT=11,TOP=110,BAND=99.5,HIGH=3.4;level(gnd(3500,742))
 for(let w of four(f,R,R)){
  up(w,FOOT,20.5,SHADE);up(w,20.5,BAND,0x6f665a,3,[1.25,.86,.55,2.75],.4,HIGH);up(w,BAND,TOP-1.2,SAND)
  // eleven upright ribs on every side with dark slots between them, and a solid pier at each corner
  let s=w.l-5.6;for(let i=0;i<11;i++)on('shell',w,((i+.5)/11-.5)*s,.35,18,1.25,BAND-17.6,1.3,SAND)
  for(let k of [-1,1])on('shell',w,k*(w.l/2-1.4),.35,FOOT,2.8,TOP-FOOT-1.2,1.3,SAND)
  on('shell',w,0,.4,BAND-.4,w.l,1.1,1.45,SHADE);on('trim',w,0,.25,BAND+4.6,w.l,.16,.7,SHADE)
  // the edge of the roof has teeth
  for(let i=0,n=22;i<n;i++)on('trim',w,((i+.5)/n-.5)*(w.l+1),.1,TOP-1.2,(w.l+1)/n*.62,1.2,.9,SAND)}
 flat(rect(f,R,R),TOP-1.2,0x6f9474)
 box_('shell',f,-1,1,TOP-1.2,15,4.4,11,0xe6e4de);box_('trim',f,-1,1,TOP+3.2,15.4,.25,11.4,0xc9c7c0);box_('shell',f,3,-1,TOP+3.4,5,2.4,4.4,0xd8d6cf)
 for(let k=0;k<5;k++)box_('trim',f,-10+k*4.6,-11.5,TOP-1.2,2,1.3,1.6,0xb9bcbb);bar(at3(f,5,2,TOP+5.8),at3(f,5,2,TOP+14),.09,0x8a8f92)
 // the glass pyramid over the hall, on the low roof towards Adderley Street
 let g=grid(3527,752,.7547,.6561),y=17,h=5.4,r=6.5,c=at3(g,0,0,y+h),q=[[-r,-r],[r,-r],[r,r],[-r,r]];box_('shell',g,0,0,y-1.4,2*r+1,1.4,2*r+1,0xe9eaea)
 q.forEach((a,i)=>{let b=q[(i+1)%4],m=g.at((a[0]+b[0])/2,(a[1]+b[1])/2),o=g.at(0,0);face('shell',[at3(g,...a,y),at3(g,...b,y),c],[m[0]-o[0],3,m[1]-o[1]],0x7f9aa2,8);bar(at3(g,...a,y),c,.09,0xeceeee)
  for(let t of [.25,.5,.75])bar(at3(g,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,y),c,.05,0xdfe3e3)})}

// ================================================================ Cartwright's Corner: a runs along Adderley Street, the front looks over it
const CART=grid(3400.5,873,.7547,.6561),CLAY=0xaa9d8d,CLAY2=0x968a7c
function cartwrights(){
 const f=CART,A=15,B=12,FOOT=9,TOP=85.6,HIGH=3.3;level(gnd(3418,862))
 for(let w of four(f,A,B)){let n=w.l>25?4:3,bay=w.l/n
  up(w,FOOT,17.5,CLAY2);up(w,17.5,TOP,0x857a6d,3,[bay/4,.72,.8,2.55],.4,HIGH)
  for(let i=0;i<=n;i++){let t=(i/n-.5)*w.l,e=i===0?.8:i===n?-.8:0;on('shell',w,t+e,.4,FOOT,1.7,TOP-FOOT+1,1.2,CLAY)}
  each_(w,n,t=>{on('shell',w,t,.12,17.5,.7,TOP-17.5,.5,CLAY)
   for(let k=0;17.5+k*HIGH<TOP-1;k++)on('trim',w,t,.05,17.4+k*HIGH,bay-1.6,.75,.3,CLAY2)})
  on('shell',w,0,.45,TOP-.2,w.l+1.7,1.3,1.4,CLAY)}
 // the crown: a pale screen that leans in on all four sides, with the machines behind it
 let y0=TOP+1.1,y1=92.4,s=1.9,P=(A_,B_,y)=>[[-A_,-B_],[A_,-B_],[A_,B_],[-A_,B_]].map(q=>at3(f,...q,y)),lo=P(A+.6,B+.6,y0),hi=P(A+.6-s,B+.6-s,y1),m=f.at(0,0)
 for(let i=0;i<4;i++){let j=(i+1)%4,x=(lo[i][0]+lo[j][0])/2-m[0],z=(lo[i][2]+lo[j][2])/2-m[1];face('shell',[lo[i],lo[j],hi[j],hi[i]],[x,2,z],0xc4bcb0)
  for(let k=1;k<12;k++){let t=k/12,mix=(p,q)=>p.map((v,n)=>v+(q[n]-v)*t);bar(mix(lo[i],lo[j]),mix(hi[i],hi[j]),.1,0x9d9489)}}
 flat(rect(f,A+.6-s,B+.6-s),y1-.5,0x9a958c);box_('shell',f,2,0,y1-.5,8,2.6,6,0xa49a8e);bar(at3(f,-5,2,y1-.5),at3(f,-5,2,y1+7),.08,0x8a8f92)}

// ================================================================ the slab of the Legislature: a runs along it, the back looks over Dorp Street
const CHALK=0xecebe6,CHALK2=0xdedcd5,LIFTS=[-36,34],LIFT=[4.6,3.4] // where its two lift towers stand, half their width, and how far they come out
const slabOf=p=>{let m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],c=m(p[0],p[2]);return {f:grid(...c,p[1][0]-p[0][0],p[1][1]-p[0][1]),A:Math.hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])/2,B:Math.hypot(p[2][0]-p[1][0],p[2][1]-p[1][1])/2}}
function legislature({f,A,B}){
 const FOOT=6.4,HIGH=3.2,N=24,EDGE=FOOT+N*HIGH,TOP=88;level(Math.max(gnd(...f.at(-A*.6,B)),gnd(...f.at(A*.6,B)))) // the higher end of its foot
 for(let w of four(f,A,B)){let long='fk'.includes(w.d)
  up(w,-9,FOOT,0xb9b6ac);up(w,EDGE,TOP,CHALK)
  if(!long){up(w,FOOT,EDGE,CHALK2);each_(w,17,t=>on('trim',w,t,.14,FOOT,.42,TOP-FOOT,.4,CHALK));continue}
  up(w,FOOT,EDGE,CHALK2,3,[1.02,.56,.85,2.35],.4,HIGH)
  let n=Math.round(w.l/2.04);for(let i=0;i<=n;i++)on('trim',w,(i/n-.5)*(w.l-.4),.22,FOOT,.42,TOP-FOOT,.56,CHALK)
  on('trim',w,0,.1,FOOT-.5,w.l,.6,.7,CHALK)
  // an open foot: dark glass behind piers
  pane({...w,x:w.x+w.nx*.05,z:w.z+w.nz*.05},.4,FOOT-.7,0x3a444a,Math.round(w.l/2),2);let k=Math.round(w.l/8.2);for(let i=0;i<=k;i++)on('shell',w,(i/k-.5)*(w.l-.9),.3,-9,.9,FOOT+9,.9,CHALK)}
 flat(rect(f,A,B),TOP-1,0xb9b8b2)
 for(let a of LIFTS){let g=grid(...f.at(a,B+LIFT[1]/2-1.4),f.ux,f.uz),W=LIFT[0],D=LIFT[1]/2+1.4
  for(let w of four(g,W,D)){up(w,w.d==='f'?TOP-1:-9,94,CHALK2);each_(w,Math.round(w.l/.95),t=>on('trim',w,t,.12,w.d==='f'?TOP:-3,.4,w.d==='f'?6:97,.34,CHALK))}
  flat(rect(g,W,D),94,0xb9b8b2)}
 box_('shell',f,0,-1,TOP-1,44,3.6,7,CHALK2);for(let k=-3;k<4;k++)box_('trim',f,k*5.6,-6,TOP-1,2.4,1.6,1.6,0xc3c5c4)
 // the lattice of the stairs between them, over the way in
 let w=side(f,'k',B,-13,13);for(let i=0;i<=13;i++)on('trim',w,-13+i*2,1.7,-1,.28,11.4,.28,CHALK);for(let y of [2.7,6.4,10.2])on('trim',w,0,1.7,y,26.3,.26,.4,CHALK);on('shell',w,0,.95,10.3,26.4,.24,1.8,CHALK2)}
// its outline with the lift towers
const slabLine=({f,A,B})=>[[-A,-B],[A,-B],[A,B],...[...LIFTS].reverse().flatMap(a=>[[a+LIFT[0],B],[a+LIFT[0],B+LIFT[1]],[a-LIFT[0],B+LIFT[1]],[a-LIFT[0],B]]),[-A,B]].map(q=>f.at(...q).map(v=>Math.round(v*100)/100))

// ================================================================ The Rubik: a runs along Loop Street and ends in Riebeek Street, the back stands on Sea Street
const RUBIK=grid(3401.25,363.95,.678,-.735),CHALKY=0xe9e9e6,STEEL=0x8d9498,PANEL=0xb4b8ba,GLASS=0x3f6f96
function rubik(){
 const f=RUBIK,H=13.55,DECK=8.4,HIGH=3.1,ROWS=5,POD=DECK+ROWS*2*HIGH;level(Math.max(...rect(f,H,H).map(q=>gnd(...q))))
 for(let w of four(f,H,H)){let street='fr'.includes(w.d),n=5,bay=w.l/n
  // shops on two floors behind white columns
  pane(w,.1,DECK-.9,0x36424a,14,4);up(w,-5,.12,0x6d7174);up(w,DECK-.9,DECK+.5,CHALKY)
  for(let i=0;i<=n;i++)on('shell',w,(i/n-.5)*(w.l-.8),.1,-5,.8,DECK+4.4,.8,CHALKY)
  if(w.d==='l'){ // the side to its neighbour: a dark strip with a white zigzag between two of blue glass
   up(w,DECK+.5,POD,0x3a3f44);for(let k of [-1,1]){let g=side(f,'l',w.c-.08,k>0?6.6:-H+.5,k>0?H-.5:-6.6);pane(g,DECK+1,POD-.8,GLASS,4,10)}
   for(let j=0;j<8;j++){let y=DECK+1.6+j*3.6,q=t=>at3(f,w.c-.14,j%2?t:-t,0);let a=q(-5),b=q(5);a[1]+=y;b[1]+=y+3.6;bar(a,b,.16,CHALKY)}continue}
  up(w,DECK+.5,POD,0x565c60)
  // the podium: a white frame with openings two floors high, filled with panels, louvres and screens
  for(let r=0;r<ROWS;r++){let y=DECK+r*2*HIGH;on('shell',w,0,.2,y-.1,w.l+.7,.85,.95,CHALKY)
   each_(w,n,(t,i)=>{let kind=(r*3+i*2+(w.d==='r'?1:0))%4,W=bay-.8,y0=y+.75,h=2*HIGH-.85
    if(kind===0){on('trim',w,t-W/4,.06,y0,W/2,h,.12,PANEL);strip('trim',...(([x,z])=>[x,z])('fk'.includes(w.d)?f.at(t+W/4,w.c+(w.d==='f'?-.05:.05)):f.at(w.c+.05,t+W/4)),W/2,w.nx,w.nz,y0,y0+h,GLASS,19,[2,3,.05,.3])}
    else if(kind===3)on('trim',w,t,.06,y0,W,h,.12,0xc7cacb)
    else if(r<2)for(let k=0;k<9;k++)on('trim',w,t+((k+.5)/9-.5)*W,.12,y0,.12,h,.42,STEEL);else for(let k=0;k<8;k++)on('trim',w,t,.12,y0+(k+.3)*h/8,W,.3,.3,k%2?STEEL:0x9ba2a6)})}
  on('shell',w,0,.2,POD-.4,w.l+.7,.9,.95,CHALKY);for(let i=0;i<=n;i++)on('shell',w,(i/n-.5)*(w.l-.2),.22,DECK,.8,POD-DECK,.95,CHALKY)
  if(street)on('shell',w,0,1.35,4.3,w.l+(w.d==='r'?0:.6),.3,2.7,0xf2f2f0)}
 // the way into the garage, a timber wall and the door in Loop Street; the name over the glass in Riebeek Street
 let w=side(f,'f',-H,-H,H);on('trim',w,-9.8,.14,-2,5,5.9,.12,BLACK);on('trim',w,-9.8,.24,3.5,5.2,.5,.16,0xd8b13a);on('trim',w,-4.4,.14,-1,4,5.2,.12,0x8a6546);for(let k=0;k<9;k++)on('trim',w,-6.2+k*.45,.22,0,.12,4.1,.08,0x744f34)
 on('trim',w,-.4,.12,0,2.6,3.2,.1,0x20262a);words('THE RUBIK',grid(...f.at(H+.62,0),-f.uz,f.ux),0,DECK-.75,9,.95,'#4c5256')
 flat(rect(f,H+.3,H+.3),POD+.3,0xb8b6ae)
 // three cubes of blue glass, each turned a little against the one below, with a black gap under it and a cut corner
 const CUBE=16.1,GAP=1.15;[[4.5,12.7,.2,-.3],[-5,12.9,-.4,.3],[3,12.5,.3,.2]].forEach(([deg,h,da,db],k)=>{
  let r=deg*Math.PI/180,g=grid(...f.at(da,db),f.ux*Math.cos(r)-f.uz*Math.sin(r),f.uz*Math.cos(r)+f.ux*Math.sin(r)),y=POD+.3+k*(CUBE+GAP),y0=y+GAP,y1=y0+CUBE
  for(let w of four(g,h-1.5,h-1.5))up(w,y,y0+.1,BLACK)
  face('shell',rect(g,h,h).map(([x,z])=>[x,at3(g,0,0,y0)[1],z]),[0,-1,0],BLACK)
  for(let w of four(g,h,h)){pane(w,y0,y1,[GLASS,0x47799f,0x3b6a92][k],16,10,.035)
   for(let i=0;i<=5;i++)on('trim',w,0,.05,y0+i*CUBE/5-(i===5?.3:0),w.l+.2,i%5?.14:.34,.14,i%5?0x6f8fa6:0x2b3136)
   // small balconies set into one corner of every side
   let e=(k%2?1:-1)*(h-2);for(let i=0;i<5;i++){let u=y0+i*CUBE/5+.15;on('trim',w,e,.05,u,3.4,CUBE/5-.4,.12,0x1f252a);on('trim',w,e,.14,u,3.4,1,.06,0x9db7c4)}}
  flat(rect(g,h,h),y1,0xbdbbb3)})
 let y=POD+.3+3*(CUBE+GAP);for(let w of four(f,11.6,11.6))on('trim',w,0,0,y,w.l,1.1,.08,0xa9c0cb)
 box_('shell',f,3,2,y,9,2.8,7,0xdfe0de);flat([[-9,-7],[-3,-7],[-3,6],[-9,6]].map(q=>f.at(...q)),y+.25,0x4d9ab5,8);box_('trim',f,-6,-.5,y,6.8,.2,13.8,0xe9e6dd)}

// ================================================================
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||data.tall)return;data.tall=true
 let mine=(x,z)=>x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500,round=p=>p.map(q=>q.map(v=>Math.round(v*100)/100)),size=p=>Math.round(Math.abs(p.reduce((n,[x,z],k)=>{let [u,v]=p[(k+1)%p.length];return n+x*v-u*z},0)/2))
 let add=(f,A,B,floors,paint,draw)=>{if(!mine(...f.at(0,0)))return;let p=round(rect(f,A,B)),b=[floors,size(p),p,'',999,'yes'];b.paint=paint;b.draw=draw;data.B.push(b)}
 add(ACRE,17.3,17.3,36,SAND,goldenAcre);add(CART,15.9,12.9,31,CLAY,cartwrights)
 // the slab stands in the list as city/wale.js left it
 for(let b of data.B)if(b.front?.also==='Dorp Street'&&b.front.floors===20&&b[2].length===4){let s=slabOf(b[2]);b[0]=29;b.paint=CHALK;delete b.front;b[2]=slabLine(s);b.draw=()=>legislature(s)}
 // The Rubik stands where the map still has two small offices
 let gone=[[3406,359],[3396,368.6]],was=data.B.length;data.B=data.B.filter(b=>{let x=b[2].map(q=>q[0]),z=b[2].map(q=>q[1]),m=[(Math.min(...x)+Math.max(...x))/2,(Math.min(...z)+Math.max(...z))/2];return b.draw||!gone.some(q=>Math.hypot(q[0]-m[0],q[1]-m[1])<3)})
 if(data.B.length<was||mine(...RUBIK.at(0,0)))add(RUBIK,13.9,13.9,31,CHALKY,rubik)})
}
