'use strict' // keeps the names of the functions below out of the game's own
// Cavendish Street in Claremont, the side across from the mall, from the Sweat Shop past Osborne Road: the old row at number 4 under one
// tin roof, the restaurant behind its red railing, numbers 8 and 10, Cavendish Place with its gables and white balconies, Prospur House,
// the low shops and cottages by the car park, 2 Osborne Road with its red tiles, and number 15 behind its wooden slats. And the brick strip down the middle of the street.
// Heights and widths were measured by eye in Street View of February 2024 and September 2026 and in an aerial picture, which were only
// looked at. Roofs and walls that can't be seen from the street are guesses. Names are plain lettering. Loaded after city/cavendish.js.
{
const {PI,sin,cos,hypot,round,min,max,abs}=Math
const {inside,size}=CITY.streetKit,{beside,outside,relay}=CITY.paving,{bar}=CITY.mason
const H=CITY.byHand(),{wall,lying,sheet,box,beam,round:pillar,solid,front,at,pairs,tone,ONE}=H
const HOUSES=[],PIECES=[],put=(x,z,r,fn)=>PIECES.push([x,z,r,()=>{H.Y=gnd(x,z);fn(x,z)}])
const LEAF=[0x5f8a42,0x476f35],WHITE=0xf0efea,DARK=0x26282b,GLASS=0x39444a,LOW=-1 // LOW: how far walls go below the pavement
// high: a storey; draw gets the front, whose metres run from the north corner to the south. deep: how far the house goes back
const house=(storeys,high,plan,draw)=>HOUSES.push({storeys,high,plan,draw(){let f=front(plan[0],plan[1]);H.Y=gnd(...f.P(f.l/2,1));draw(f,plan)}})
const block=(a,b,deep)=>{let f=front(a,b);return [a,b,f.P(f.l,-deep),f.P(0,-deep)]}
const walls=(plan,top,c,skip=[],type=8,low=LOW)=>pairs(plan).forEach(([p,q],i)=>{if(!skip.includes(i))wall('shell',p,q,low,top,tone(c),type)})
// a roof with a ridge along the front. hip: how far the ridge ends before each side, or 0 for a gable
function pitched(f,[a,b],deep,eave,ridge,c,{type=21,hip=[0,0],over=.3,gable,mid=deep/2,back=eave}={}){
 let P=(s,d,y)=>[...f.P(s,-d),y],R=P(a+hip[0],mid,ridge),S=P(b-hip[1],mid,ridge),A=P(a-over,-over,eave-.1),B=P(b+over,-over,eave-.1),C=P(b+over,deep+over,back-.1),D=P(a-over,deep+over,back-.1),k=mid/(ridge-eave),n=f.n,d=[n[1]*-1,n[0]],K=tone(c)
 if(!hip[0])R=P(a-over,mid,ridge);if(!hip[1])S=P(b+over,mid,ridge)
 sheet('shell',[A,B,S,R],[n[0],n[1],k],K,type);sheet('shell',[C,D,R,S],[-n[0],-n[1],k],K,type)
 if(hip[0])sheet('shell',[D,A,R],[-d[0],-d[1],hip[0]/(ridge-eave)],K,type);else if(gable!==undefined)sheet('shell',[P(a,0,eave-.1),P(a,mid,ridge),P(a,deep,back-.1)],[-d[0],-d[1],0],tone(gable),8)
 if(hip[1])sheet('shell',[B,C,S],[d[0],d[1],hip[1]/(ridge-eave)],K,type);else if(gable!==undefined)sheet('shell',[P(b,0,eave-.1),P(b,mid,ridge),P(b,deep,back-.1)],[d[0],d[1],0],tone(gable),8)
 lying('shell',[f.P(a-over,over),f.P(b+over,over),f.P(b,0),f.P(a,0)],eave-.11,-1,tone(0xd9d6cd),8);f.slab(a-over,b+over,eave-.2,.13,over+.06,tone(0xe4e2dc),13,over-.04)}
// a shop front of dark glass, and a board with a name on it
const shop=(f,a,b,y0,y1,c=DARK,n=max(1,round((b-a)/1.4)),out=.04)=>f.pane(a,b,y0,y1,out,tone(c),27,[n,1,.05,1])
const board=(f,a,b,y,h,c,text,ink=WHITE,out=.12)=>{f.slab(a,b,y,h,out,tone(c),13);if(text)f.words(text,(a+b)/2,y+h*.5,min((b-a)*.86,text.length*h*.5),h*.56,ink,out+.02)}
const post=(p,y0,y1,c,t=.1)=>{let g=y0===null?H.ground(...p)-.1:y0;box('trim',...p,g,y1-g,t,t,tone(c),13);if(y0===null)solid(p,p,.1)}
const W=(p,y)=>[p[0],H.Y+y,p[1]]
// a railing from p to q: upright bars, or crosses between posts
function railing(p,q,y,h,c,cross){let l=hypot(q[0]-p[0],q[1]-p[1]);if(l<.2)return
 beam('trim',p,q,y+h-.06,.07,.08,tone(c),13);beam('trim',p,q,y+.06,.05,.05,tone(c),13)
 if(!cross)return H.wall('rail',p,q,y+.08,y+h,tone(c),17),H.wall('rail',q,p,y+.08,y+h,tone(c),17)
 let n=max(1,round(l/1.35));for(let k=0;k<=n;k++)box('trim',...at(p,q,k/n),y,h,.07,.07,tone(c),13);for(let k=0;k<n;k++){let a=at(p,q,k/n),b=at(p,q,(k+1)/n);bar(W(a,y+.1),W(b,y+h-.1),.045,tone(c));bar(W(a,y+h-.1),W(b,y+.1),.045,tone(c))}}
// the floor of a balcony, from a to b along the front
const deck=(f,a,b,y,h,out,c)=>{f.slab(a,b,y,h,out,tone(c),8,0,'shell')}

// ---------------------------------------------------------------- number 4: a wine shop and two more under one long tin roof
const N4=[7119.9,7086.1],S4=[7125.9,7109.7],P4=block(N4,S4,8)
house(1,4,P4,(f,p)=>{let l=f.l,R=12.3,PINK=0xd63f86
 walls(p,3.95,0xeae7df);pitched(f,[0,l],8,4,6.5,0xb9b5a8,{gable:0xeae7df,mid:4.2,back:3.8})
 // the wine shop: a slatted door between two windows, each with a striped awning
 for(let [a,b] of [[1.6,5],[8.3,11.6]]){f.window(a+.1,b-.1,.55,2.75,tone(0x5e5226),[3,1],{rim:.09,sill:.1,lit:.6,bar:.03});for(let k=0,n=13;k<n;k++){let w=(b-a+.3)/n,x=a-.15+k*w;f.awning(x,x+w,3.7,1.05,1.05,tone(k%2?0xf0efe9:0x24314e))}}
 f.pane(5.9,7.5,-.1,3.3,.03,tone(0xa8552c));for(let k=0;k<7;k++)f.slab(5.95+k*.24,6.02+k*.24,0,3.2,.09,tone(0x7d3a1c));for(let y of [.9,2.1])f.slab(5.9,7.5,y,.08,.1,tone(0x7d3a1c));f.words('f e r m e n t',6.7,3.55,1.7,.26,0x4a4a48,.05)
 for(let s of [5.45,7.9]){f.slab(s-.07,s+.07,2.1,.3,.16,tone(DARK))}
 // the two shops under the veranda, one of them pink
 let g=(a,b,y,Y,c,o=.045)=>f.pane(a,b,y,Y,o,tone(c),8)
 g(R,18.25,-.4,3.4,PINK,.025);g(18.25,l,-.4,3.4,0xefece4,.025);f.window(12.8,15.1,.8,2.9,tone(DARK),[2,1],{lit:.5,rim:.05});for(let k=0;k<5;k++)f.pane(12.95+k*.42,13.25+k*.42,1+(k*.37)%.5,2.1+(k*.29)%.6,.06,tone([0xb9333f,0x22242a,0xd98a3a][k%3]))
 f.pane(16.05,16.95,-.1,2.6,.05,tone(0xe9e6de));for(let k=0;k<4;k++)f.slab(16.12+k*.22,16.16+k*.22,0,2.5,.1,tone(DARK));f.pane(17.4,18.1,.2,2.6,.05,tone(0xcf3b7d))
 g(19.2,20.4,.2,2.9,0x1f4a35);f.pane(19.45,20.15,1.1,2.4,.05,tone(0x54705c));f.pane(20.6,21.4,-.1,2.7,.05,tone(0xf4f3ee));f.pane(20.7,21.3,1,2.5,.06,tone(GLASS));g(21.5,22.3,.2,2.9,0x1f6a3d);f.window(22.5,24.1,.7,3,tone(WHITE),[1,1],{lit:.5,rim:.08})
 let D=2.5;sheet('shell',[[...f.P(R,0),4],[...f.P(l+.3,0),4],[...f.P(l+.3,D),3.3],[...f.P(R,D),3.3]],[f.n[0]*.27,f.n[1]*.27,1],tone(0xb9b5a8),21);sheet('shell',[[...f.P(R,0),3.95],[...f.P(l+.3,0),3.95],[...f.P(l+.3,D),3.25],[...f.P(R,D),3.25]],[-f.n[0]*.27,-f.n[1]*.27,-1],tone(0xe5e2da),8);f.slab(R,l+.3,3.12,.18,D+.04,tone(WHITE),13,D-.06)
 for(let s of [12.45,15.4,18.4,21.4,24.3]){let q=f.P(s,D-.12);post(q,null,3.15,WHITE,.11);for(let k of [-1,1])if(s+k*.6>R&&s+k*.6<l+.3)f.pane(min(s,s+k*.6),max(s,s+k*.6),2.65,3.12,D-.12,tone(WHITE),23,ONE,'rail'),bar(W(f.P(s,D-.12),2.5),W(f.P(s+k*.62,D-.12),3.1),.05,tone(WHITE))}
 f.slab(13.6,16.8,3.35,1.35,D+.1,tone(0xf3f1ec),13,D);f.slab(13.6,16.8,3.35,.42,D+.12,tone(0xd2326f),13,D);f.words('Olivia Grey',14.9,4.27,2.2,.46,0x77757a,D+.13);f.disc(16.35,4.27,.22,D+.12,tone(0xd2326f))
 f.slab(20.4,21.9,3.3,1,D+.1,tone(0xf3f1ec),13,D);f.words('MARLEY & MAX',21.15,3.55,1.2,.2,0x2a2c2e,D+.12);f.disc(21.15,3.95,.2,D+.12,tone(0x3f8a45))
 // the white wall with the wooden door that closes the gap to the Sweat Shop
 let w=front([7121.35,7085.6],[7119.95,7086.35]);w.pane(0,w.l,LOW,2.55,0,tone(0xe6e3da),8,ONE,'shell');w.pane(.35,1.2,-.1,2.2,.03,tone(0xa35a2a))})

// ---------------------------------------------------------------- the restaurant in a dark cottage, behind a hedge and a red railing
const P6=[[7128.8,7113.1],[7131.7,7123.7],[7120.4,7126.8],[7117.5,7116.2]]
house(1,3.3,P6,(f,p)=>{walls(p,3.3,0x4d4f50);pitched(f,[0,f.l],11.7,3.35,5.6,0x85898c,{hip:[4.6,4.6]})
 for(let s of [1,8.2])f.window(s,s+1.6,.8,2.4,tone(WHITE),[2,2],{rim:.1,sill:.1,lit:.7});f.pane(4.9,6.1,-.1,2.4,.03,tone(DARK),27,[2,1,.05,1]);board(f,.6,3.1,2.62,.5,DARK,'SALUSHI');board(f,7.9,10.4,2.62,.5,DARK,'SALUSHI')})

// ---------------------------------------------------------------- the long front from number 8 to Cavendish Place. s: metres from its north corner
const A=[7138.2,7124.9],Z=[7154.5,7180.6],F=front(A,Z),along=(a,b,d0,d1)=>[F.P(a,-d0),F.P(b,-d0),F.P(b,-d1),F.P(a,-d1)],CUT=15.8,SPLIT=32.1,BACK=19.4
// Number 8: three storeys of beige plaster under a roof that juts out, a strip of glass for the stairs, a poster on its side
house(3,3.5,along(0,CUT,0,BACK),()=>{let f=F,C=0xc6b799,front8=along(0,CUT,0,9.5),rear=along(0,CUT,9.5,BACK)
 walls(front8,10.5,C);walls(rear,8.3,0xe3e1dc,[0]);lying('shell',rear,8,1,tone(0xb7b5ae),10)
 let P=(s,d,y)=>[...f.P(s,-d),y];sheet('shell',[P(-.25,-1.1,10.55),P(CUT,-1.1,10.55),P(CUT,9.8,11.5),P(-.25,9.8,11.5)],[f.n[0]*.09,f.n[1]*.09,1],tone(0xc6ccd0),21);sheet('shell',[P(-.25,-1.1,10.42),P(CUT,-1.1,10.42),P(CUT,.02,10.42),P(-.25,.02,10.42)],[0,0,-1],tone(0x5b5f61),21);f.slab(-.25,CUT,10.4,.17,1.14,tone(0x6a6e70),13,1.06)
 {let N=front(P(0,9.5).slice(0,2),A),q=N.l;sheet('shell',[[...N.P(0),10.4],[...N.P(q),10.4],[...N.P(q),11],[...N.P(0),11.5]],[...N.n,0],tone(0xf0efeb),8);N.pane(0,q,LOW,10.45,.02,tone(0xf0efeb),8,ONE,'shell')
  let a=q-8,b=q-.8;N.slab(a-.12,b+.12,4.3,7.1,.14,tone(0x55585b),13);N.pane(a,b,4.42,11.28,.16,tone(0x2b1c18));N.words('PARTNERS HAIR',(a+b)/2,10.5,5.8,.8,0xc99a6a,.19);for(let [y,w] of [[9.3,4.2],[8.6,4],[7.9,3.4]])N.pane((a+b)/2-w/2+.4,(a+b)/2+w/2+.4,y,y+.42,.18,tone(0xd9a878))
  N.disc(a+1.8,6.6,1.25,.18,tone(0xb5673a));N.disc(a+1.7,6.7,.75,.2,tone(0xd9a07c));N.pane(b-3.6,b-.5,5.6,6.9,.18,tone(0xf0ece4))}
 for(let s of [1.6,4.6,7.4,10.4]){f.slab(s-1,s+1,4.1,3.2,.07,tone(0xcfc9bc),8);f.window(s-.68,s+.68,4.5,6.85,tone(0x3a3f42),[2,3],{out:.09,bar:.05,lit:.3});f.slab(s-.75,s+.75,7.75,1.5,.07,tone(0xcfc9bc),8);f.window(s-.42,s+.42,8.08,8.92,tone(0x3a3f42),[2,2],{out:.09,bar:.05})}
 f.pane(12.75,14.15,3.6,10.3,.03,tone(0x6d7a7e),19,[1,6,.05,.4]);f.slab(12.4,12.75,LOW,11.3,.1,tone(0xa8a296),8);f.pane(14.4,CUT,LOW,10.3,.02,tone(0x9b968b),8)
 for(let [a,b] of [[.3,2.9],[3.3,6],[6.4,9.7],[10,12.3]])shop(f,a,b,-.2,2.6)
 board(f,.2,2.9,2.7,.62,0xb8323a,'WENDY’S');board(f,3.2,6,2.7,.62,0xefeee9,'THE STOCKED CO.',DARK);board(f,6.3,9.8,2.7,.62,0xf2f1ec,'mulberry.',DARK);board(f,10,14.2,2.65,.75,0x1f2c4e,'GBS MUTUAL BANK');f.pane(12.8,14.1,-.2,2.5,.05,tone(0x1f2c4e));f.words('8',15.1,2.9,.3,.4,DARK,.04)
 for(let s of [.25,3.1,6.2,9.9]){bar(W(f.P(s+1.3,.05),4.05),W(f.P(s+1.3,1.35),3.5),.04,tone(0x8d9396))}f.slab(.2,12.3,3.45,.06,1.4,tone(0xa9b4b8),13)})
// Number 10: a tall frame of pale pillars before two storeys, a third with a strip of windows on top of it
house(3,3.6,along(CUT,SPLIT,0,BACK),()=>{let f=F,C=0xc9c8c3,TOP=11,PIL=[[31.15,SPLIT],[28.4,29.3],[25.05,25.75],[21.65,22.4],[18.25,18.95]],D=1.5
 let shell=along(CUT,SPLIT,0,BACK);wall('shell',shell[1],shell[2],LOW,TOP,tone(C));wall('shell',shell[2],shell[3],LOW,TOP,tone(C));wall('shell',shell[3],shell[0],LOW,TOP,tone(C));lying('shell',along(CUT,SPLIT,.2,BACK),TOP-.3,1,tone(0xd8d8d4),10)
 let inner=front(f.P(18.25,-D),f.P(SPLIT,-D)),o=18.25;inner.pane(0,inner.l,LOW,7.1,0,tone(0xbdbbb5),8,ONE,'shell');lying('shell',along(18.25,SPLIT,0,D),7.05,-1,tone(0xb3b1ab),8)
 f.pane(CUT,18.25,LOW,TOP,0,tone(C),8,ONE,'shell');wall('shell',f.P(18.25),f.P(18.25,-D),LOW,7.1,tone(0xb3b1ab)) // the wing beside the frame goes all the way up
 f.pane(18.25,SPLIT,7.05,8.35,0,tone(0xd2d1cc),8,ONE,'shell');lying('shell',along(18.25,SPLIT,0,1),8.35,1,tone(0xb3b1ab));front(f.P(18.25,-1),f.P(SPLIT,-1)).pane(0,SPLIT-18.25,8.3,TOP,0,tone(C),8,ONE,'shell');wall('shell',f.P(18.25),f.P(18.25,-1),8.3,TOP,tone(0xb3b1ab))
 for(let [a,b] of [[18.7,21.8],[22.4,25.2],[25.9,28.4],[29.1,31.4]])front(f.P(a,-1),f.P(b,-1)).window(0,b-a,8.75,9.3,tone(DARK),[2,1],{out:.03})
 for(let [a,b] of PIL){f.slab(a,b,LOW,7.05-LOW,0,tone(0xd2d1cc),8,-.75,'shell');solid(f.P(a+.3,-.35),f.P(b-.3,-.35),.35)}
 let N=['BOA','BOA','SCARAB','DENTISTRY'],BG=[0xb87a4a,0xb87a4a,0x5b605f,0xf0efea];[[18.95,21.65],[22.4,25.05],[25.75,28.4],[29.3,31.15]].forEach(([a,b],i)=>{let q=(s)=>s-o,m=(a+b)/2
  inner.window(q(a+.25),q(b-.25),4.75,5.95,tone(0x3a3f42),[2,1],{lit:.5,sill:.08});shop(inner,q(a+.1),q(b-.1),-.1,2.5,i<2?0x8f4a34:DARK,2);board(inner,q(a+.15),q(b-.15),2.62,.68,BG[i],N[i],i===3?DARK:i<2?0xe9c77a:WHITE);inner.slab(q(a),q(b),3.6,.07,1.2,tone(0x9aa5a9),13);for(let s of [a+.4,b-.4])bar(W(inner.P(q(s),.04),4.35),W(inner.P(q(s),1.1),3.66),.035,tone(0x6d7376))})
 f.pane(16,17.9,-.2,2.5,.03,tone(0x4a4f52),13);f.pane(16.9,17.8,-.2,2.35,.05,tone(DARK),27,[1,1,.05,1]);board(f,16.1,17.8,2.55,.4,0xf0efea,'DENTISTRY',DARK);f.words('10',17,3.75,.75,.6,0x77736a,.05);f.words('Cavendish',17,3.25,1.5,.36,0x77736a,.05)})
// Cavendish Place: three gables with a white balcony each, and one more balcony along the whole front over the shops
house(3,3.2,along(SPLIT,F.l,0,BACK),()=>{let f=F,C=0xecd6a4,TRIM=0xf1efe8,GREEN=0x7f9f88,DEEP=12,a=SPLIT,b=F.l,EAVE=9.5,OUT=1.55,GAB=[53.55,45.45,37.4],HALF=2.75
 let main=along(a,b,0,DEEP);wall('shell',main[0],main[1],LOW,EAVE,tone(C));wall('shell',main[1],main[2],LOW,EAVE,tone(C));wall('shell',main[2],main[3],LOW,EAVE,tone(C));wall('shell',main[3],main[0],LOW,EAVE,tone(C))
 pitched(f,[a,b],DEEP,EAVE,11.9,GREEN,{hip:[0,4.5],gable:C,over:.35})
 // behind it a terrace over the ground floor, and a lower house at its far end
 {let t=along(a,b,DEEP,BACK);walls(t,3.5,C,[0]);lying('shell',t,3.3,1,tone(0xb06a4e),2);let q=along(a+.2,48,BACK-4.6,BACK);walls(q,6.4,C);let r=front(q[0],q[1]);pitched(r,[0,r.l],4.6,6.4,7.8,GREEN,{gable:C})}
 let P=(s,o,y)=>[...f.P(s,o),y]
 // floors, posts and railings
 deck(f,a+.2,b,3.15,.42,OUT,C);lying('trim',[f.P(a+.2,OUT-.05),f.P(b,OUT-.05),f.P(b),f.P(a+.2)],3.575,1,tone(0xb5a58a));railing(f.P(a+.25,OUT-.08),f.P(b-.05,OUT-.08),3.57,1.03,TRIM,true);railing(f.P(b-.05,OUT-.08),f.P(b-.05,0),3.57,1.03,TRIM,true);railing(f.P(a+.25,0),f.P(a+.25,OUT-.08),3.57,1.03,TRIM,true)
 for(let m of GAB){let L=m-HALF,R=m+HALF
  sheet('shell',[P(L,.12,EAVE-.3),P(R,.12,EAVE-.3),P(R,.12,9.75),P(m,.12,10.95),P(L,.12,9.75)],[...f.n,0],tone(C),8);for(let s of [L,R])f.slab(s-.06,s+.06,3.6,6.1,.14,tone(C),8,0,'shell');f.pane(L,R,3.6,EAVE-.28,.12,tone(C),8,ONE,'shell')
  for(let [s,k] of [[L,-1],[R,1]]){sheet('shell',[P(m,.32,11.05),P(s+k*.25,.32,9.75),P(s+k*.25,-1.2,9.75),P(m,-4,11.05)],[k*f.n[1]*-1*.4,k*f.n[0]*.4,1],tone(GREEN),21,true);bar(W(f.P(m,.2),11),W(f.P(s+k*.2,.2),9.72),.12,tone(TRIM))}
  deck(f,m-1.95,m+1.95,6.22,.3,OUT,C);let q=[f.P(m-1.9,.1),f.P(m-1.9,OUT-.08),f.P(m+1.9,OUT-.08),f.P(m+1.9,.1)];for(let i=0;i<3;i++)railing(q[i],q[i+1],6.52,1,TRIM,true)
  f.slab(m-2.1,m+2.1,8.85,.22,OUT+.12,tone(TRIM),13);for(let s of [m-1.85,m+1.85]){post(f.P(s,OUT-.1),3.57,8.85,TRIM,.11);post(f.P(s,OUT-.1),null,3.15,TRIM,.12)}
  for(let s of [m-1.05,m+1.05]){f.window(s-.52,s+.52,3.7,5.95,tone(TRIM),[2,1],{out:.16,rim:.12,lit:.3});f.window(s-.52,s+.52,6.6,8.55,tone(TRIM),[2,1],{out:.16,rim:.12,lit:.3})}
  f.slab(m-.09,m+.09,7.7,.26,.24,tone(DARK),13)}
 for(let s of [57.2,49.5,41.4,33.4]){f.window(s-.5,s+.5,3.75,6.15,tone(TRIM),[2,1],{out:.04,rim:.13,lit:.3});f.window(s-.48,s+.48,7.15,8.7,tone(TRIM),[2,1],{out:.04,rim:.13,sill:.1})}
 for(let s of [50.6,48.4,42.5,40.3])f.slab(s-.05,s+.05,3.6,EAVE-3.7,.1,tone(TRIM),13)
 // the shops. The way up to the rooms is between two of them
 let NAMES=[['VIVOBAREFOOT',55.2,57.7,0xf0efea,DARK],['VICTOR K',51.4,54.8,DARK],['THERAPY JUNCTION',46.9,49.6,0xf0efea,0x8a5a4a],['KOMNINOS',44.7,46.6,0xe4e1d8,DARK],['CAVENDISH DENTAL',41.8,44.3,0xf0efea,0x3a5a8a],['TIARA',38.6,41.4,DARK],['MOOD EYEWEAR',35.9,38.2,0xe4e1d8,DARK],['SIMPLY CASHMERE',32.7,35.5,0xc9417f]]
 for(let [t,p,q,c,ink] of NAMES){shop(f,p,q,-.2,2.45,t==='KOMNINOS'?0x3a3f42:DARK);board(f,p,q,2.5,.55,c,t,ink)}
 f.pane(49.75,51.2,-.2,2.9,.03,tone(0x2a2420));for(let k=0;k<7;k++)f.slab(49.8,51.15,k*.17,.17,.06+.03*(7-k),tone(0x7a5a44));f.slab(47.0,47.05,0,.01,.05,tone(DARK));f.words('CAVENDISH PLACE',45.4,3.42,4.6,.26,0x4a4036,OUT+.03)
 // the side towards Obelisk Walk
 let S=front(main[1],main[2]);for(let s of [2.6,5.8,9])for(let y of [4.3,7.2])S.window(s-.45,s+.45,y,y+1.4,tone(TRIM),[2,2],{rim:.12,sill:.1});S.slab(.5,1.7,4.3,2.2,.08,tone(DARK),13)})

// ---------------------------------------------------------------- Prospur House: white, with balconies of dark wood
const PR=[7154.7,7187.8],PS=[7159.9,7199.1]
house(3,3,block(PR,PS,11.4),(f,p)=>{let l=f.l,C=0xeceae5,WOOD=0x573a31,D=1.5
 walls(p,9.2,C);pitched(f,[0,l],11.4,9.2,10.9,0xaab4ba,{gable:C});let P=(s,o,y)=>[...f.P(s,o),y]
 sheet('shell',[P(3.6,.1,LOW),P(9.1,.1,LOW),P(9.1,.1,9.25),P(6.35,.1,10.3),P(3.6,.1,9.25)],[...f.n,0],tone(C),8);for(let s of [3.6,9.1]){sheet('shell',[P(s,0,3),P(s,.1,3),P(s,.1,9.25),P(s,0,9.25)],[(s>6?1:-1)*-f.n[1],(s>6?1:-1)*f.n[0],0],tone(C),8);bar(W(f.P(6.35,.2),10.4),W(f.P(s+(s>6?.3:-.3),.2),9.25),.16,tone(WOOD))}
 for(let k of [-1,1])sheet('shell',[P(6.35,.3,10.42),P(6.35+k*3,.3,9.27),P(6.35+k*3,-.6,9.27),P(6.35,-4.2,10.42)],[k*-f.n[1]*.38,k*f.n[0]*.38,1],tone(0xaab4ba),21,true);f.slab(6.3,6.4,10.3,1,.2,tone(WOOD),13,.12)
 deck(f,-.3,l+.3,2.85,.36,D,WHITE);let r=[f.P(-.25,0),f.P(-.25,D-.07),f.P(l+.25,D-.07),f.P(l+.25,0)];for(let i=0;i<3;i++)railing(r[i],r[i+1],3.21,1.05,WOOD)
 for(let k=0;k<=9;k++)post(f.P(-.25+k*(l+.5)/9,D-.07),3.2,4.32,WOOD,.09)
 for(let [a,b] of [[.05,3.4],[9.2,l+.1]]){deck(f,a,b,5.85,.24,1.2,WHITE);let q=[f.P(a+.05,0),f.P(a+.05,1.13),f.P(b-.05,1.13),f.P(b-.05,0)];for(let i=0;i<3;i++)railing(q[i],q[i+1],6.09,1.05,WOOD);let m=(a+b)/2;for(let [y,Y] of [[3.3,5.5],[6.15,8.3]])f.window(m-.8,m+.8,y,Y,tone(WOOD),[3,1],{out:.03,rim:.08,lit:.3});for(let s of [a+.3,b-.3])f.slab(s-.07,s+.07,7.7,.24,.2,tone(DARK))}
 for(let s of [4.8,6.4,8])f.window(s-.4,s+.4,4.35,5.35,tone(WOOD),[2,1],{out:.12,rim:.1,rimColour:0xddd6c6,sill:.08});for(let s of [4.8,8])f.window(s-.42,s+.42,7,8.2,tone(WOOD),[2,2],{out:.12,rim:.1,rimColour:0xddd6c6,sill:.08})
 for(let s of [.1,3.2,6.4,9.4,l-.1]){post(f.P(s,D-.12),null,2.86,0x3d2b26,.15);for(let k of [-1,1])bar(W(f.P(s,D-.12),2.2),W(f.P(s+k*.6,D-.12),2.82),.08,tone(0x3d2b26))}
 for(let [a,b,c] of [[.4,1.6,0x4b3a78],[1.9,3.2,DARK],[3.9,5.6,0x8a9a2a],[6,8.4,DARK],[8.7,9.5,0x8f4030],[9.9,l-.4,DARK]])shop(f,a,b,-.2,2.3,c,undefined,.13);f.words('PROSPUR HOUSE',6.4,3.02,3,.24,0x55504a,D+.03);board(f,9.8,l-.4,2.35,.4,0xf0efea,'COSABELLA CLASSIC',DARK);board(f,.5,3.2,2.35,.4,0xe3d6e6,'CORE PILATES',0x6a4a8a)
 for(let [p0,q0] of [[p[1],p[2]],[p[3],p[0]]]){let S=front(p0,q0);for(let s of [2,5.2,8.6])for(let y of [1.2,4.2,7])S.window(s-.5,s+.5,y,y+1.2,tone(WOOD),[2,2],{rim:.1,rimColour:0xddd6c6,sill:.08})}})

// ---------------------------------------------------------------- one storey each: a clothes shop, an estate agent on the corner of the car park, and a grey house behind it
const LS=[7158.6,7204.9],LE=[7162.6,7214.3]
house(1,3.8,block(LS,LE,17),(f,p)=>{let l=f.l,M=4.9;walls(p,3.7,0xe9e7e1);let two=(a,b,c,h)=>pitched(f,[a,b],17,3.75,5.3,c,{hip:h,over:.4});two(0,M-.4,0x8494a2,[4,0]);two(M+.4,l,0xb4b8b8,[0,4])
 f.pane(0,M,LOW,3.65,.02,tone(0x3b3d40),8);shop(f,.7,4.1,.1,2.55,DARK,3,.05);f.words('Shimmy',2.6,3.05,1.9,.55,WHITE,.06)
 f.window(5.5,8.5,.75,2.75,tone(WHITE),[3,1],{rim:.08,lit:.8});for(let k=0;k<2;k++){f.pane(5.75+k*1.3,6.75+k*1.3,1,2.45,.06,tone(0xf0efea));f.pane(5.75+k*1.3,6.75+k*1.3,1,1.4,.07,tone(0x1f2f63));f.disc(6.25+k*1.3,2.02,.17,.07,tone(0x9a6a50));f.pane(5.98+k*1.3,6.52+k*1.3,1.4,1.86,.07,tone([0x22242a,0x8a3a4a][k]))}
 f.pane(8.9,9.8,-.1,2.4,.03,tone(DARK),27,[1,1,.05,1]);f.slab(5.2,l+.5,3.05,1,.52,tone(0x1f2f63),13);f.words('Seeff',8.2,3.55,1.7,.62,WHITE,.55);f.words('PROPERTIES',6.3,3.5,1.6,.24,0xc9d2ea,.55)
 let S=front(p[1],p[2]);S.slab(-.5,3.2,3.05,1,.52,tone(0x1f2f63),13);S.words('Seeff',1.6,3.55,1.7,.62,WHITE,.55);for(let s of [1.2,5,8.6,12.4])S.window(s-.6,s+.6,.9,2.4,tone(WHITE),[2,1],{rim:.08})})
const GS=[7158.9,7219.7],GE=[7163.9,7231.9]
house(1,3.6,block(GS,GE,11),(f,p)=>{walls(p,3.6,0x6b6c6b);pitched(f,[0,f.l],11,3.65,5.7,0x7d8184,{hip:[4.4,4.4]});let q=f.P(8.5,-3.6);box('shell',...q,4.4,2.1,.8,.8,tone(0x55575a),8)
 f.pane(6,7.1,-.1,2.3,.03,tone(0xe6e3da));f.slab(5.6,7.5,2.5,.6,.1,tone(0xf0efea),13);f.words('HEALTHWARE',6.55,2.8,1.6,.24,0x3a4a5a,.12);f.slab(1.2,2.7,.7,1.9,.09,tone(0xf0efea),13);f.pane(1.4,2.5,1,1.2,.1,tone(0x8a9298));for(let s of [9.6,12])f.window(s-.5,s+.5,.9,2.4,tone(WHITE),[2,2],{rim:.08})})

// ---------------------------------------------------------------- the cottage at Cavendish Place: a glazed veranda and a plain wall, and a second storey at the back
const CS=[7177.5,7240.8],CE=[7182.8,7253.9]
house(1,3.7,block(CS,CE,5.8),(f,p)=>{let l=f.l,C=0xcbbaa6,M=6.8;walls(p,3.65,C,[0]);f.pane(M,l,LOW,3.65,0,tone(C),8,ONE,'shell');f.pane(0,M,LOW,3.1,-1.4,tone(C),8,ONE,'shell');wall('shell',f.P(M),f.P(M,-1.4),LOW,3.65,tone(C));wall('shell',f.P(0,-1.4),f.P(0),3.05,3.65,tone(C))
 pitched(f,[0,l],5.8,3.7,5.6,0x8b9399,{hip:[2.9,2.9]});f.pane(M,l,LOW,.35,.05,tone(0x9a7a56),8);f.slab(M,M+.25,.3,3.3,.06,tone(WHITE),8)
 // the veranda, full of dresses behind glass
 f.pane(0,M,2.95,3.65,-.02,tone(WHITE),8);lying('trim',[f.P(0,0),f.P(M,0),f.P(M,-1.4),f.P(0,-1.4)],.16,1,tone(0x8d8a84));f.window(.1,M-.1,.3,2.95,tone(WHITE),[4,1],{out:-.05,bar:.03,lit:.3});for(let k=0;k<8;k++){f.pane(.55+k*.75,.95+k*.75,1.1,2.3,-.02,tone([0x5a7a8a,0x8a4a5a,0xd9c9b0,0x3a4a5a][k%4]))}
 for(let s of [.05,1.75,3.45,5.1,6.7]){post(f.P(s,.05),null,3,WHITE,.1);f.pane(max(0,s-.45),min(M,s+.45),2.55,2.95,.06,tone(WHITE),23,ONE,'rail')}
 for(let [a,b] of [[8.2,9.4],[11.6,12.8]]){f.window(a,b,1.1,3.05,tone(WHITE),[2,2],{rim:.1,sill:.1});for(let k=0;k<6;k++)f.slab(a+.1+k*.2,a+.13+k*.2,1.1,1.95,.1,tone(DARK))}
 board(f,9.7,11.3,1.95,.6,0xf0efea,'STORM IN A G CUP',0x4a6a9a);board(f,12.95,14,1.7,1.1,0x2a2422,'MC NAIL',0xd98a7a)
 {let q=f.P(4,-2.9);box('shell',...q,4.6,2.6,.7,.7,tone(0xb5a592),8);pillar('trim',...q,[[.18,7.2],[.14,7.7]],8,tone(0x8a5a44))}})
const CB=[front(CS,CE).P(8,-5.8),front(CS,CE).P(14.1,-5.8),[7174.9,7260.2],[7171,7251.1]]
house(2,3.3,CB,(f,p)=>{walls(p,6.5,0xd6c8b0);lying('shell',p,6.45,1,tone(0x8d9296),21);pairs(p).forEach(([a,b])=>front(a,b).slab(0,front(a,b).l,6.4,.18,.12,tone(0x6a6e70),13));f.window(3.6,4.7,4.9,6,tone(DARK),[2,2],{rim:.08});f.window(1.4,2.5,4.9,6,tone(DARK),[2,2],{rim:.08})})

// ---------------------------------------------------------------- 2 Osborne Road: three white storeys, a strip of red tiles over each, a glass gable over the door
const ON=[7186.7,7257.4],OS=[7194.1,7275.1]
house(3,3.2,block(ON,OS,8.4),(f,p)=>{let l=f.l,C=0xf0efec,TILE=0xb5694c,FR=0x55595c,D=8.4,P=(s,o,y)=>[...f.P(s,o),y]
 walls(p,9.4,C);pitched(f,[0,l],D,9.4,11.6,TILE,{type:11,gable:C,over:.25})
 // the bay with the door, and its gable
 let a=6.7,b=10.8,m=(a+b)/2,O=.7;for(let [p0,q0] of [[f.P(b,O),f.P(b)],[f.P(a),f.P(a,O)]])wall('shell',p0,q0,3.3,9.6,tone(C));sheet('shell',[P(a,O,3.3),P(b,O,3.3),P(b,O,9.55),P(m,O,10.95),P(a,O,9.55)],[...f.n,0],tone(C),8);lying('shell',[f.P(a,O),f.P(b,O),f.P(b),f.P(a)],3.3,-1,tone(0xd0cec8))
 for(let k of [-1,1]){sheet('shell',[P(m,O+.25,11.08),P(m+k*2.3,O+.25,9.52),P(m+k*2.3,-.3,9.52),P(m,-3.2,11.08)],[k*-f.n[1]*.6,k*f.n[0]*.6,1],tone(TILE),11);bar(W(f.P(m,O+.2),11),W(f.P(m+k*2.25,O+.2),9.47),.2,tone(WHITE))}
 f.pane(a+.55,b-.55,6.6,9.4,O+.02,tone(FR),19,[2,2,.03,.2]);sheet('trim',[P(a+.55,O+.03,9.42),P(b-.55,O+.03,9.42),P(m,O+.03,10.4)],[...f.n,0],tone(0x46525a),13);f.slab(m-.04,m+.04,6.6,3.8,O+.06,tone(WHITE),13,O);f.pane(a+.6,b-.6,4.1,6,O+.02,tone(FR),19,[2,1,.03,.3])
 f.slab(a-.2,b+.2,3.15,.62,1.3,tone(WHITE),13);f.words('2 OSBORNE ROAD',m,3.52,2.9,.28,0x4a4d50,1.33);f.pane(a+.5,b-.5,-.2,2.75,.04,tone(FR),19,[4,1,.03,.4]);for(let s of [a+.2,b-.2])f.slab(s-.2,s+.2,LOW,4.2,.75,tone(C),8,0,'shell')
 let STRIP=(q,r,y)=>{sheet('shell',[P(q,0,y+.5),P(r,0,y+.5),P(r,.62,y),P(q,.62,y)],[f.n[0]*.5,f.n[1]*.5,.62],tone(TILE),11);f.slab(q,r,y-.12,.12,.64,tone(WHITE),13);for(let s of [q,r])sheet('shell',[P(s,0,y+.5),P(s,.62,y),P(s,0,y)],[-f.n[1],f.n[0],0],tone(WHITE),13,true)}
 for(let [q,r] of [[.2,6.5],[11,18.9]]){STRIP(q,r,3.35);STRIP(q,r,6.55);f.pane(q+.35,r-.35,4.25,6,.03,tone(FR),19,[4,2,.03,.3]);let c=(q+r)/2;f.window(c-.85,c+.85,7.35,8.75,tone(WHITE),[4,4],{rim:.1,sill:.1,bar:.05,lit:.4});shop(f,q+.3,r-.3,-.2,2.75,0x4a4f52)}
 f.words('ZANZIBELL',3.2,5.1,1.9,.4,0xf2efe6,.06);board(f,14.6,18.4,2.78,.42,0xf0efea,'RE/MAX',0xb8323a);f.pane(11.5,14,1.2,2.5,.07,tone(0xc9c6bd),8);f.words('studio 8',2.6,1.2,1.7,.4,0xf2efe6,.07)
 // the side towards Osborne Road
 let S=front(p[1],p[2]);S.window(1,5.6,4.2,6,tone(WHITE),[4,1],{rim:.1,sill:.1,bar:.03});S.window(1.8,3.9,7.2,9,tone(WHITE),[2,2],{rim:.1,sill:.1,bar:.03});S.slab(-.1,8.4,3.2,.5,.6,tone(WHITE),13);shop(S,.5,2.8,.1,2.6,0x4a4f52);shop(S,3.2,5.5,.1,2.6,0x4a4f52);S.words('ENGEL & VÖLKERS',3,3.45,3.2,.24,0x3a3d40,.63);S.pane(6.4,7.4,-.1,2.3,.03,tone(0x2f5a7a))
 let N=front(p[3],p[0]);for(let [y,Y,s,w] of [[1,2.7,6,1.2],[4.2,6,5.6,1.6],[7.3,8.9,5.2,1.6]])N.window(s-w,s+w,y,Y,tone(FR),[2,1],{rim:.08,sill:.08})
 for(let s of [0,l])f.slab(max(0,s-.25),min(l,s+.25),9.2,.6,.3,tone(C),8,0,'shell')})

// ---------------------------------------------------------------- 15 Cavendish Street: six storeys behind slats of brown wood with round corners, over a ground floor of glass
const SQUARE=[[7194,7292.2],[7207.6,7322.9],[7179.5,7335.3],[7165.9,7304.6]]
const ROUNDED=SQUARE.flatMap((q,i)=>{let a=SQUARE[(i+3)%4],b=SQUARE[(i+1)%4],to=(p,d)=>at(q,p,d/hypot(p[0]-q[0],p[1]-q[1]));return [to(a,2.8),to(a,.9),to(b,.9),to(b,2.8)]})
const INNER=(()=>{let c=[0,1].map(k=>SQUARE.reduce((n,q)=>n+q[k],0)/4);return SQUARE.map(q=>at(q,c,.09))})()
HOUSES.push({storeys:7,high:3.8,plan:ROUNDED,draw(){
 H.Y=gnd(7204,7306);let UP=4.4,S=3.73,TOP=UP+6*S,WOOD=[0xab7c59,0x946a4b],INK=tone(0x24272a)
 pairs(INNER).forEach(([p,q],i)=>{let f=front(p,q);f.pane(0,f.l,LOW,UP,0,tone(0x3a3d3f),8,ONE,'shell');for(let s=.8;s<f.l-3;s+=3.4)shop(f,s,s+3,0,3.7,DARK,2);f.slab(0,f.l,3.75,.5,.12,tone(0xb08a62),13);if(!i){let m=f.l/2;f.slab(m-3,m-1.6,LOW,5.4,.4,tone(0x76827e),8);f.slab(m+1.7,m+3.6,LOW,5.4,.4,tone(0x76827e),8);f.pane(m-1.5,m+1.6,-.1,3.1,.1,tone(DARK),27,[3,1,.05,1]);f.words('15 CAVENDISH',m,3.98,2.2,.26,WHITE,.14)}})
 lying('shell',ROUNDED,UP,-1,tone(0x4a4a48),8);lying('shell',ROUNDED,TOP+.5,1,tone(0x5f6466),10);{let c=[7186.7,7313.7];box('shell',...c,TOP+.4,2.2,5,9,tone(0xaeb3b5));for(let k=-3;k<4;k++)if(k)lying('trim',[[-4,-1],[4,-1],[4,1],[-4,1]].map(([a,b])=>[c[0]+(k*3.2)*.405+a*.915*1.1,c[1]+(k*3.2)*.915-a*.405*1.1+b*1.1]),TOP+.62,1,tone(0x1f2a3a))}
 let n=0;pairs(ROUNDED).forEach(([p,q])=>{let f=front(p,q),long=f.l>5;f.pane(0,f.l,UP,TOP,0,tone(0x4a565c),19,[max(1,round(f.l/1.7)),6,.03,.25],'shell')
  for(let k=0;k<=6;k++)f.slab(-.12,f.l+.12,UP+k*S-.18,k<6?.36:.7,k<6?.5:.62,INK,13,0,k<6?'trim':'shell')
  let m=f.l/2,gaps=long?[[m-2.1,m+1.5]]:[]
  for(let k=0;k<3;k++){let own=long?[...gaps,[f.l*(.14+.17*((k*2+n)%4)),f.l*(.14+.17*((k*2+n)%4))+1.3]]:[];for(let s=.12;s<f.l;s+=.42)if(!own.some(([a,b])=>s>a&&s<b))f.slab(s,s+.08,UP+k*2*S+.15,2*S-.2,.5,tone(WOOD[(round(s/.42)*7+k)%5<2?1:0]),13,.34)
   if(long)for(let g of own){let y=UP+k*2*S+S*(k%2)+.18;f.slab(g[0]+.2,g[0]+1.1,y,.42,.46,tone(0xd9d6cc),8,.06);let w=f.P(g[0]+.65,.3);for(let j=0;j<2;j++)shape(shrub,new T.Color(LEAF[j]),w[0],H.Y+y+.8+j*.4-gnd(...w),w[1],.8,1,.6,0,j)}
   if(long)for(let y of [0,1])f.pane(gaps[0][0],gaps[0][1],UP+(k*2+y)*S+.2,UP+(k*2+y)*S+1.2,.46,tone(0x8fa9b4),13)}
  n++})}})

// ---------------------------------------------------------------- the ground. KERB: the edge of the pavement as the map has it, from north to south
const TAR=0,BRICK=2,CONCRETE=14,EARTH=27,PAVED=Array.from({length:30},(_,i)=>i+1).filter(i=>i!==9)
const KERB=[[7127.6,7089],[7133.8,7105],[7140,7125],[7143.3,7135],[7148.3,7150],[7151,7160],[7153.6,7170],[7156.6,7180],[7160.8,7190],[7165,7200],[7169,7210],[7173,7220],[7177.2,7230],[7181.2,7240],[7185,7250],[7188.2,7260],[7191.5,7270],[7194.4,7277.4]]
const MID=[[7132.8,7085.7],[7136.8,7092.5],[7142.4,7107.5],[7146.2,7119.2],[7150.8,7134],[7153.9,7146],[7156.4,7156.6],[7160.4,7172],[7164.9,7184],[7170.9,7199.8],[7175.7,7211.5],[7180.8,7222.8],[7188.6,7241.2]],MID2=[[7190.5,7246.2],[7193.4,7253],[7196.4,7261],[7199.2,7267.6],[7200.6,7270]]
const ribbon=(l,w)=>[...beside(l,-w),...beside(l,w).reverse()],STRIPS=[ribbon(MID,.6),ribbon(MID2,.65)],NEAR=ribbon(MID,1),WIDE=[ribbon(MID,1.7),ribbon([MID2[0],MID2[1],MID2[2],MID2[3],[7203,7277.5]],2)]
const BUMP=[[7185.2,7251],[7187.6,7254.6],[7190.3,7259.2],[7192.8,7264.8],[7194.7,7270.2],[7195.6,7274.8],[7195.4,7277.2]] // the pavement widens before Osborne Road
const LOT=[[7125.4,7097.4],[7130.9,7097],[7135.6,7110.9],[7128.9,7110.6]],PARK=[[7162.8,7215.2],[7171.2,7215],[7178.7,7233.6],[7166.4,7237.8],[7158.6,7219.6]],YARD=[[7132.8,7109],[7137.9,7124.3],[7131.9,7124.6],[7128.6,7112.4]]
const LANE=[[7178.8,7234],[7181,7239.4],[7177.4,7240.6],[7171.6,7243],[7166.8,7237.8]]
const LAID=[[BRICK,[...KERB,...beside(KERB,7.5).reverse()],PAVED],[BRICK,[...BUMP,[7192.6,7272.4],[7187.4,7258]]],[CONCRETE,LOT],[TAR,PARK],[EARTH,YARD],[BRICK,[[7131.6,7115.7],[7136.4,7114.6],[7137,7116.9],[7132.3,7118]]],[BRICK,LANE],[TAR,WIDE[1]],...STRIPS.map(p=>[BRICK,p]),[CONCRETE,[[7201.5,7299.6],[7207.2,7298],[7210,7307],[7204.6,7307.4]],PAVED]]
const KERBS=[STRIPS[0],[...STRIPS[1],STRIPS[1][0]],BUMP] // the first strip goes on from the one in city/cavendish-corner.js
const HERE=[[7119,7086],[7127.6,7088],...KERB.slice(1).map(([x,z])=>[x+.2,z]),[7186,7281],[7172,7262],[7166,7243],[7150,7237],[7140,7212],[7134,7187],[7116,7128],[7111,7088]]

// ---------------------------------------------------------------- what stands on it
// the red railing on a low wall before the restaurant, with a gate and a hedge behind it
const RED=0xa8323a,R0=[7127.2,7110.2],R1=[7133.7,7108.75],R2=[7135.6,7115.1],R3=[7136.2,7116.9],R4=[7138.3,7124.3],R5=[7131.9,7124.2]
const low=(p,q,hedge)=>{let l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/2.4));for(let k=0;k<n;k++){let a=at(p,q,k/n),b=at(p,q,(k+1)/n);put((a[0]+b[0])/2,(a[1]+b[1])/2,1.6,()=>{let g=min(H.ground(...a),H.ground(...b));beam('trim',a,b,g-.3,.85,.22,tone(0x55585a),8);railing(a,b,g+.55,1,RED);post(a,g,g+1.7,RED,.08);post(b,g,g+1.7,RED,.08);solid(a,b,.14)
 if(hedge)for(let i=0;i<3;i++){let q=at(a,b,(i+.5)/3),x=q[0]-.75,z=q[1]+.2;shape(shrub,new T.Color([0x4f7a3a,0x6b8f4a,0x456f35][i]),x,.75,z,1.15,1.5,1.15,0,x)}})}}
low(R0,R1);low(R1,R2,true);low(R3,R4,true);low(R4,R5)
for(let q of [R2,R3])put(...q,.4,(x,z)=>{box('trim',x,z,-.2,1.95,.32,.32,tone(0x55585a),8);solid([x,z],[x,z],.2)})
put(7132.8,7108.95,1,(x,z)=>{let f=front([x-.7,z+.16],[x+.7,z-.16]);for(let g of [f,front([x+.7,z-.16],[x-.7,z+.16])]){g.words('SALUSHI',g.l/2,1.75,1.1,.28,DARK,.18)}f.slab(0,f.l,-.2,2.7,.16,tone(0xf0efea),8,-.16);solid([x-.5,z+.1],[x+.5,z-.1],.16)})
// planters, a postbox
const F4=front(N4,S4);for(let s of [4.9,8.4,10.8])put(...F4.P(s,1.9),1,(x,z)=>{let [a,b]=[at([x,z],[x+F4.P(1)[0]-F4.P(0)[0],z+F4.P(1)[1]-F4.P(0)[1]],-.5),at([x,z],[x+F4.P(1)[0]-F4.P(0)[0],z+F4.P(1)[1]-F4.P(0)[1]],.5)];beam('trim',a,b,-.1,.6,.45,tone(0x3a3d40),13);for(let k=0;k<3;k++){let q=at(a,b,.2+k*.3);shape(shrub,new T.Color(0x6a9048),q[0],.85,q[1],.55,.9+.25*(k%2),.55,0,k)}solid(a,b,.24)})
put(...F4.P(1.2,1.2),.4,(x,z)=>{pillar('trim',x,z,[[.27,-.05],[.27,1.25],[.32,1.28],[.3,1.4],[.02,1.5]],12,tone(0xc22a2f));solid([x,z],[x,z],.28)})
// the green shade over part of the car park
put(7166.9,7228.9,4,(x,z)=>{let u=[.379,.925],v=[.925,-.379],q=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[x+(u[0]*a+v[0]*b)*2.3,z+(u[1]*a+v[1]*b)*2.3]);q.forEach((p,i)=>{let r=q[(i+1)%4],n=[(p[0]+r[0])/2-x,(p[1]+r[1])/2-z];post(p,null,2.4,0xd9dce0,.08);sheet('trim',[[...p,2.4],[...r,2.4],[x,z,3.4]],[...n,3],tone(0x86b5b0),13,true);sheet('trim',[[...p,2.15],[...r,2.15],[...r,2.4],[...p,2.4]],[...n,0],tone(0x6f9f9a),13,true)})})
// two pairs of white pillars at Cavendish Place, with a hedge between them and the cottage
for(let q of [[7177.9,7234.2],[7180.2,7239.7]])put(...q,.8,(x,z)=>{box('trim',x,z,-.2,2.1,.85,.85,tone(0xf0efea),8);box('trim',x,z,1.85,.16,1.05,1.05,tone(0xe0ded8),8);pillar('trim',x,z,[[.42,2],[.3,2.15],[.02,2.3]],4,tone(0xe0ded8));let f=front([x-.2,z+.4],[x+.2,z-.4]);solid([x,z],[x,z],.5)})

// beds along both streets in front of number 15, with paving to its door, and young trees
const SITE=[[7196.5,7286.3],[7199.6,7285.6],[7203.2,7288.6],[7206.5,7296],[7213,7318],[7213.4,7324],[7208.5,7325],[7194.5,7291.4],[7166.2,7303.9],[7163.8,7301.4]]
for(let [p,q,n] of [[[7197.3,7290.6],[7201.4,7300],5],[[7204.8,7307.8],[7210,7319.6],6],[[7168.5,7301.6],[7192.5,7291],11]])for(let k=0;k<n;k++){let c=at(p,q,(k+.5)/n);put(...c,1.6,(x,z)=>{for(let j=0;j<2;j++)shape(shrub,new T.Color(LEAF[(k+j)%2]),x+j*.5,.38,z+j*.6,2.1,.95,1.7,0,k+j)})}

const MARKS=[],stroke=(p,q,w=.1,c=0)=>MARKS.push([(p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(q[0]-p[0],q[1]-p[1]),hypot(q[0]-p[0],q[1]-p[1]),w,c,1])
for(let k=0;k<=4;k++){let s=11.9+k*2.55,p=F4.P(s,3.1),q=F4.P(s,7);stroke(p,q)} // the bays at number 4 and in the car park
{let f=front(GS,GE);for(let k=0;k<=4;k++)stroke(f.P(.9+k*2.6,5.2),f.P(.9+k*2.6,10),.1,1)}
// across both halves before Osborne Road, for people, and the line where cars stop
for(let [p,q,w] of [[[7193.6,7264.9],[7197.4,7263.6],.12],[[7194.7,7267.8],[7198.4,7266.5],.12],[[7198.5,7263.1],[7204.4,7261],.12],[[7199.7,7266.1],[7205.6,7264],.12],[[7197.6,7260.8],[7203.5,7258.7],.3]])stroke(p,q,w)
// two lanes on the half beside the mall, one on the other
{let l=[[7141.9,7097],[7146.5,7111],[7163.4,7170.7],[7167.4,7183.2],[7187.2,7229.8],[7195.4,7249]];for(let i=1;i<l.length;i++){let [p,q]=[l[i-1],l[i]],n=round(hypot(q[0]-p[0],q[1]-p[1])/6);for(let k=0;k<n;k++){let u=at(p,q,(k+.2)/n),v=at(p,q,(k+.45)/n);if(u[1]>7158||v[1]<7146)stroke(u,v,.12)}}}
const CARS=[[...F4.P(13.2,5.4),1.32],[...F4.P(20.8,5.4),1.32],[...front(GS,GE).P(2.2,7.6),-1.95],[...front(GS,GE).P(4.8,7.6),1.19]]
const TREES=[[7127.6,7111.8,-1,13,13],[7199.6,7296.5,-1,5.5,3.2],[7208,7315.4,-1,5.5,3.4],[7193.2,7289.6,-1,5,3.4]]

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
const GONE=[[7120,7105],[7117.5,7092],[7125,7120],[7138,7155],[7152,7197],[7150,7212],[7157,7230],[7177,7250],[7186,7268],[7182,7279],[7186,7313]] // the map's own houses here
CITY.local=CITY.local||[]
CITY.local.push((area,i,j,data)=>{
 if(area!=='claremont'&&area!=='south'||i!==14||j!==14||data.cavendishWest)return
 data.cavendishWest=true
 let middle=r=>WIDE.some(p=>inside(r[0],r[1],p)),laid=r=>inside(r[0],r[1],HERE)||inside(r[0],r[1],SITE)||hypot(r[0]-7196,r[1]-7290)<6&&r.length>3
 relay(data,[7108,7082,7212,7310],LAID)
 data.curbs=(data.curbs||[]).flatMap(c=>c.some(q=>q[0]>7130&&q[0]<7206&&q[1]>7086&&q[1]<7280)?outside(c,(x,z)=>WIDE.some(p=>inside(x,z,p))||inside(x,z,[[7184.6,7250],[7187.4,7250],[7196.6,7277.2],[7193.6,7277.2]])):[c])
 for(let k of ['walls','trees','things','cars'])if(data[k])data[k]=data[k].filter(r=>!laid(r))
 for(let k of ['walls','things','marks','signals'])if(data[k])data[k]=data[k].filter(r=>r[6]&&k==='marks'||!middle(r)||k==='marks'&&r[4]>.5&&!inside(r[0],r[1],NEAR))
 if(data.marks)data.marks=data.marks.filter(r=>r[6]||!(r[4]>.28&&r[4]<.35&&hypot(r[0]-7201,r[1]-7262)<8))
 for(let k=data.B.length;k--;){let b=data.B[k];if(!b.draw&&b[5]!=='roof'&&GONE.some(q=>inside(...q,b[2])))data.B.splice(k,1)}
 if(area!=='claremont')return
 {let s=CITY.stops().find(s=>s.name==='Cavendish Street'&&hypot(s.x-7201,s.z-7262)<18&&cos(s.r-.41)>.8);if(s)Object.assign(s,{x:7200.55,z:7259.75,fixed:true})}
 for(let h of HOUSES){let q=[h.storeys,round(size(h.plan)),h.plan,'',999,'commercial'];q.front={high:h.high};q.draw=h.draw;data.B.push(q)}
 data.curbs.push(...KERBS)
 for(let [k,list] of [['trees',TREES],['marks',MARKS],['cars',CARS],['signals',[[7197.9,7263.2,.41]]],['local',PIECES]])(data[k]??=[]).push(...list)})
}
