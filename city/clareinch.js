'use strict' // keeps the names of the functions below out of the game's own
// The south side of Imam Haron Road in Claremont between 1st and 2nd Avenue: Claremont Police Station with its ribbed concrete front,
// guard hut and fence, the telephone exchange with its white stair tower and the mast, and Claremont's post office, Clareinch, with
// its ramp and long canopy at the corner of 2nd Avenue. Drawn with the tools of city/by-hand.js, in the game's own x and z. Read off
// Street View of August 2025 and September 2026 and pictures from above by eye. The pictures were only looked at. The second half of
// the road is still being built in them; here it is finished, so the lawn in front is narrower than it was. Names are plain lettering.
{
const {round,max,min,hypot,PI}=Math
const H=CITY.byHand(),{wall,lying,sheet,box,beam,round:pillar,solid,front,pairs,tone,text,ONE}=H,{inside,size}=CITY.streetKit
const PIECES=[],put=(x,z,r,fn)=>PIECES.push([x,z,r,()=>{H.Y=gnd(x,z);fn()}])
const BRICK=0xb58459,DARKBRICK=0x7d4135,YELLOW=0xb98f55,CONCRETE=0xa9a89f,PALE=0xe6e2d4,WHITE=0xeeeeea,DARK=0x2a2e31,GLASS=0x4a5357,STEEL=0x868d8c,OCHRE=0xc09a4c,TIN=0xd3d6d4,CLAD=0xa9b4ba,PLASTER=0xd9dfe2,TAN=0xa59a86,RED=0xc4252c,BLUE=0x1d3a78,GREEN=0x1f6a45,FLOOR=0x8b8a84
const brick=(f,a,b,y0,y1,c=BRICK,out=0,kind='shell')=>f.pane(a,b,y0,y1,out,tone(c),20,ONE,kind)

// ---------------------------------------------------------------- the post office
const NW=[8216.4,7563.2],NE=[8241.7,7562.3],SE=[8242.3,7576.3],SW=[8216.9,7577.3],PO=[NW,NE,SE,SW]
const EAVE=4.3,ROOF=4.72,DECK=.6
function postOffice(){
 H.Y=21.88
 let f=front(NW,NE),l=f.l,B=l/6,C=tone(CONCRETE)
 // the front has six bays between concrete posts. From the west: a wall of glass, the way in, and four with a window between brick
 for(let i=0;i<6;i++){let a=i*B,b=a+B,m=(a+b)/2
  if(i===0){f.pane(a,b,-.4,.7,0,tone(PALE),8,ONE,'shell');f.window(a+.2,b-.2,.7,EAVE,tone(PALE),[4,3],{bar:.05,lit:.3});for(let k=0;k<9;k++)f.slab(a+.35+k*.13,a+.375+k*.13,.8,3.4,.09,tone(WHITE),13,.05)}
  else if(i===1){brick(f,a,b,-.4,EAVE);f.window(m-1.1,m+1.1,DECK,3.1,tone(0x5a5046),[4,1],{bar:.045,lit:.5});f.slab(m-.03,m+.03,DECK+.95,.2,.12,tone(STEEL),13)}
  else{brick(f,a,b,-.4,3.05);f.pane(a,b,3.45,EAVE,0,C,8,ONE,'shell');f.window(a+.2,b-.2,3.05,3.45,tone(PALE),[5,1],{lit:0,bar:.03})
   f.window(m-.95,m+.95,1.62,3.05,tone(PALE),[2,1],{bar:.045,lit:.35});f.slab(m-.95,m+.95,1.32,.3,.05,tone(PALE),8);f.window(m-.95,m+.95,.72,1.32,tone(PALE),[2,1],{bar:.045,lit:0})
   if(i===2)for(let k=0;k<3;k++)f.awning(a+.3+k*1.2,a+1.42+k*1.2,3.5,.42,.5,tone(WHITE))}}
 for(let i=0;i<=6;i++)f.slab(max(0,i*B-.17),min(l,i*B+.17),-.4,EAVE+.4,.16,C,8,-.05,'shell')
 for(let i of [2,5])f.slab(i*B+.2,i*B+.29,.6,3.7,.27,tone(OCHRE),13,.18)
 ;[['POST OFFICE',2.72],['CLAREINCH',2.4],['POSKANTOOR',2.08]].forEach(([w,at],k)=>f.words(w,B*2+[3.4,2.2,.95][k],3.98,1.08,.2,0x4c4d49,.05))
 // the other three sides: brick with small windows high up. Two boxes for the air on the side of 2nd Avenue
 let e=front(NE,SE);brick(e,0,e.l,-.5,3.45);e.pane(0,e.l,3.45,EAVE,0,C,8,ONE,'shell');for(let s of [0,e.l/3,e.l*2/3,e.l])e.slab(max(0,s-.17),min(e.l,s+.17),-.4,EAVE+.4,.14,C,8,-.05,'shell')
 e.window(.8,3.2,DECK,3,tone(0x5a5046),[3,1],{bar:.05,lit:.5});e.window(5.4,8.6,3,3.45,tone(PALE),[4,1],{lit:0})
 for(let s of [6.3,10.2]){e.slab(s,s+1.05,3.42,.75,.42,tone(WHITE),8);e.disc(s+.52,3.8,.29,.43,tone(0x5d4a40))}
 let w=front(SW,NW);brick(w,0,w.l,-.5,EAVE);for(let [a,b] of [[1.5,3.5],[8.6,11.2]]){w.window(a,b,3,3.7,tone(PALE),[4,1],{lit:0});for(let s=a+.1;s<b;s+=.16)w.slab(s,s+.025,3,.7,.09,tone(DARK),13,.05)}
 let s=front(SE,SW);brick(s,0,s.l,-.5,EAVE);for(let k=0;k<6;k++)if(k!==3)s.window(1+k*4.1,3.2+k*4.1,1.7,3.2,tone(PALE),[3,1],{lit:.3});s.window(13.2,15.2,.35,2.6,tone(0x6d7a80),[2,1],{lit:0,bar:.06});s.slab(12.6,15.8,2.8,.14,1.3,tone(PALE))
 // the flat pitched roof with its white gutter board
 let O=[[NW[0]-.45,NW[1]-.55],[NE[0]+.45,NE[1]-.55],[SE[0]+.45,SE[1]+.45],[SW[0]-.45,SW[1]+.45]],r0=[8223.6,7570.2],r1=[8235.1,7569.7]
 lying('shell',O,EAVE-.02,-1,tone(PALE));pairs(O).forEach(([p,q])=>{let g=front(p,q);g.pane(0,g.l,EAVE-.03,ROOF,0,tone(PALE),8,ONE,'shell');g.slab(0,g.l,ROOF-.06,.1,.1,tone(OCHRE),13)})
 let Y=ROOF,T_=Y+1.05,at=(p,y)=>[...p,y];sheet('shell',[at(O[0],Y),at(O[1],Y),at(r1,T_),at(r0,T_)],[0,-1.05,7.5],tone(TIN),21);sheet('shell',[at(O[2],Y),at(O[3],Y),at(r0,T_),at(r1,T_)],[0,1.05,7.5],tone(TIN),21)
 sheet('shell',[at(O[1],Y),at(O[2],Y),at(r1,T_)],[1.05,0,7],tone(TIN),21);sheet('shell',[at(O[3],Y),at(O[0],Y),at(r0,T_)],[-1.05,0,7],tone(TIN),21)
 stoep(f,B)}
// The floor along the front with the canopy over it, steps at both ends, and the ramp that comes up from 2nd Avenue before it
function stoep(f,B){
 let L=f.l,W=1.85,R=3.15,a=B*1.05,b=L+1.9,ramp=L-4.4,end=L+4.3,c=tone(FLOOR),y=DECK
 let G=(s,o)=>H.ground(...f.P(s,o))
 lying('shell',[f.P(a,0),f.P(b,0),f.P(b,W),f.P(a,W)],y,1,c);lying('shell',[f.P(L,0),f.P(b,0),f.P(b,-3.2),f.P(L,-3.2)],y,1,c)
 let line=front(f.P(a,W),f.P(ramp,W));brick(line,0,line.l,-.6,y,BRICK);line.slab(0,line.l,y-.07,.09,.05,tone(CONCRETE),8)
 // the ramp: flat where it meets the floor, then down to the pavement
 let flat=ramp+1.4,low=G(end,(W+R)/2)+.02,A=[f.P(ramp,R),f.P(flat,R),f.P(end,R)],D=[f.P(ramp,W),f.P(flat,W),f.P(end,W)]
 lying('shell',[A[0],A[1],D[1],D[0]],y,1,c);sheet('shell',[[...A[1],y],[...A[2],low],[...D[2],low],[...D[1],y]],[0,0,1],c,8)
 for(let [p,q,Q,back] of [[A[0],A[1],A[2],0],[D[0],D[1],D[2],1]]){let g=front(p,Q),n=[0,back?1:-1];if(!back)brick(g,0,hypot(q[0]-p[0],q[1]-p[1]),-.6,y);sheet('shell',[[...q,-.6],[...Q,-.6],[...Q,low],[...q,y]],[...n,0],tone(BRICK),20)}
 {let g=front(A[0].map((v,i)=>D[0][i]),A[0]);brick(g,0,g.l,-.6,y)}
 // rails of yellow painted pipe: two bars and posts
 let bar=(p,q,y0,y1)=>{let l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/1.35)),k=tone(OCHRE);for(let i=0;i<=n;i++){let t=i/n;box('trim',p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,y0+(y1-y0)*t,.92,.05,.05,k,13)}
  for(let h of [.45,.9]){let N=[(q[1]-p[1])/l*.025,-(q[0]-p[0])/l*.025];for(let v of [1,-1])sheet('trim',[[p[0]+N[0]*v,p[1]+N[1]*v,y0+h],[q[0]+N[0]*v,q[1]+N[1]*v,y1+h],[q[0]+N[0]*v,q[1]+N[1]*v,y1+h+.055],[p[0]+N[0]*v,p[1]+N[1]*v,y0+h+.055]],[N[0]*v,N[1]*v,0],k);sheet('trim',[[p[0]+N[0],p[1]+N[1],y0+h+.055],[q[0]+N[0],q[1]+N[1],y1+h+.055],[q[0]-N[0],q[1]-N[1],y1+h+.055],[p[0]-N[0],p[1]-N[1],y0+h+.055]],[0,0,1],k)}
  solid(p,q,.1)}
 let steps0=a+.5,steps1=a+3.7;bar(f.P(steps1,W-.08),f.P(ramp,W-.08),y,y);bar(f.P(ramp,R-.08),f.P(flat,R-.08),y,y);bar(f.P(ramp,W),f.P(ramp,R-.08),y,y);bar(f.P(flat,R-.08),f.P(end-.2,R-.08),y,low);bar(f.P(flat,W),f.P(end-.2,W),y,low);solid(f.P(a,W),f.P(steps0,W),.15)
 // the steps up from Imam Haron Road between brick cheeks, and those from 2nd Avenue
 for(let k=0;k<3;k++){let o=W+.33*(3-k);lying('shell',[f.P(steps0,o-.33),f.P(steps1,o-.33),f.P(steps1,o),f.P(steps0,o)],.15*(k+1),1,tone(0x6e4a3e));let g=front(f.P(steps0,o),f.P(steps1,o));g.pane(0,g.l,k?.15*k:-.5,.15*(k+1),0,tone(0x7a5446),8,ONE,'shell')}
 for(let q of [steps0-.3,steps1]){f.slab(q,q+.3,-.5,1.15,W+1.05,tone(BRICK),20,W,'shell');solid(f.P(q+.15,W+.1),f.P(q+.15,W+.95),.15)}
 {let e=front(f.P(b,W),f.P(b,-3.2));brick(e,0,e.l,-.6,y);for(let k=0;k<3;k++){let o=.33*(3-k),P=(s,q)=>e.P(s,q);lying('shell',[P(1.75,o-.33),P(e.l,o-.33),P(e.l,o),P(1.75,o)],.15*(k+1)+.1,1,tone(0x6e4a3e));let g=front(P(1.75,o),P(e.l,o));g.pane(0,g.l,k?.15*k+.1:-.5,.15*(k+1)+.1,0,tone(0x7a5446),8,ONE,'shell');wall('shell',P(1.75,o-.33),P(1.75,o),-.5,.15*(k+1)+.1,tone(0x7a5446))}
  bar(e.P(1.7,-.06),e.P(0,-.06),y,y)}
 // the long canopy on thin posts, and a higher one over each way in
 let roof=(s0,s1,o0,o1,y,h=.2)=>{f.slab(s0,s1,y,h,o1,tone(PALE),8,o0,'shell')}
 roof(B*2.05,end,.16,R+.1,3.12);roof(a-.4,a+4.3,.16,W+1.3,3.78,.24);roof(L-.3,L+3.9,-3.6,-.1,3.66,.24)
 let post=(s,o,top,foot=y)=>f.slab(s-.045,s+.045,foot,top-foot,o+.045,tone(OCHRE),13,o-.045)
 for(let k=2;k<=5;k++)post(k===2?B*2.15:k*B,W-.2,3.12);for(let s of [L+.1,L+1.8])post(s,W-.2,3.12);for(let s of [L+2.9,end-.15])post(s,W+.12,3.12,-.2);for(let s of [ramp+2,L+.6,end-.15])post(s,R-.2,3.12,-.3)
 for(let s of [a-.2,a+4.1])post(s,W+1.12,3.78,-.4);for(let o of [-.4,-3.4])post(L+3.7,o,3.66,-.4)
 // the red board with the name
 f.slab(L-3.9,L-1,3.22,.56,R+.2,tone(RED),13,R+.08);f.words('CLAREINCH',L-1.75,3.42,1.35,.23,0xffffff,R+.22);f.words('Post Office',L-3.15,3.54,.95,.17,0xffffff,R+.22);f.words('Poskantoor',L-3.15,3.36,.95,.17,0xffffff,R+.22)}

// ---------------------------------------------------------------- the telephone exchange: a tall hall in grey sheeting on a brick foot, and the white tower with the stairs
const HALL=[[8166.8,7570.9],[8206.4,7569.6],[8207,7587],[8167.4,7588.4]],TOWER=[[8181.7,7564.9],[8195.4,7564.4],[8195.6,7570.1],[8181.9,7570.6]]
function exchange(){
 H.Y=21.85;let top=13.9,foot=3.5
 pairs(HALL).forEach(([p,q],i)=>{let g=front(p,q);brick(g,0,g.l,-.6,foot);if(i===2){ // the back: brick between white posts and floors
   brick(g,0,g.l,foot,top-.3);for(let k=0;k<=9;k++)g.slab(max(0,k*g.l/9-.2),min(g.l,k*g.l/9+.2),-.5,top+.2,.25,tone(WHITE),8,-.02,'shell');for(let y of [3.4,6.8,10.2,13.3])g.slab(0,g.l,y,.3,.2,tone(WHITE),8,-.02,'shell');for(let k=0;k<9;k++)for(let y of [4.4,7.8,11.2])if((k+y*2|0)%4)g.window((k+.35)*g.l/9,(k+.65)*g.l/9,y,y+1.3,tone(PALE),[2,1],{lit:0});return}
  g.pane(0,g.l,foot,top,.12,tone(CLAD),21,ONE,'shell');lying('shell',[p,q,g.P(g.l,.12),g.P(0,.12)],foot,-1,tone(DARK))
  for(let k=0;k<=8;k++)g.slab(max(0,k*g.l/8-.1),min(g.l,k*g.l/8+.1),-.5,foot+.4,.14,tone(WHITE),8,-.02,'shell')
  if(i%2)for(let k of [.16,.5])for(let y of [6.1,9.4])g.window(g.l*(i===1?k:1-k)-.5,g.l*(i===1?k:1-k)+.5,y,y+1,tone(0x6a5a50),[1,7],{lit:0,out:.16,bar:.05})
  else for(let s of [2.2,g.l*.33-1.7,g.l*.72,g.l-6.2])g.pane(s,s+1.1,foot+.05,top-.05,.14,tone(0x8fa2b2),21)})
 // a low pitched roof with the ridge along the hall
 let [a,b,c,d]=HALL,m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2,top+1.5],e=(p,x,z)=>[p[0]+x,p[1]+z,top-.1],A=e(a,-.4,-.4),B=e(b,.4,-.4),C=e(c,.4,.4),D=e(d,-.4,.4),l=m(a,d),r=m(b,c);l[0]-=.4;r[0]+=.4
 sheet('shell',[A,B,r,l],[0,-1.5,8.8],tone(TIN),21);sheet('shell',[C,D,l,r],[0,1.5,8.8],tone(TIN),21);sheet('shell',[[...b,top],[...c,top],[...m(b,c)]],[1,0,0],tone(CLAD),21);sheet('shell',[[...d,top],[...a,top],[...m(a,d)]],[-1,0,0],tone(CLAD),21)
 pairs([A,B]).slice(0,1).forEach(([p,q])=>{let g=front(p,q);g.slab(0,g.l,top-.35,.3,.03,tone(WHITE),13,-.15)})
 // the tower. Its top slopes down towards the west
 let HI=20.6,LO=17.8,f=front(TOWER[0],TOWER[1]),n=f.l,P=(s,y,o=0)=>[...f.P(s,o),y],w=tone(PLASTER),slope=[[0,LO],[n*.52,HI],[n,HI]]
 f.pane(0,n,-.6,LO,0,w,8,ONE,'shell');sheet('shell',[P(0,LO),P(n,LO),P(n,HI),P(n*.52,HI)],[0,-1,0],w,8)
 sheet('shell',[P(0,LO,-5.7),P(n*.52,HI,-5.7),P(n,HI,-5.7),P(n,LO,-5.7)],[0,1,0],w,8);wall('shell',f.P(n,-5.7),f.P(0,-5.7),top,LO,w)
 let E=front(TOWER[1],TOWER[2]),V=front(TOWER[3],TOWER[0]);E.pane(0,E.l,-.6,HI,0,w,8,ONE,'shell');V.pane(0,V.l,-.6,LO,0,w,8,ONE,'shell')
 sheet('shell',[P(0,LO),P(n*.52,HI),P(n*.52,HI,-5.7),P(0,LO,-5.7)],[-1,0,2],tone(TAN),10);lying('shell',[f.P(n*.52),f.P(n),f.P(n,-5.7),f.P(n*.52,-5.7)],HI,1,tone(TAN),10)
 // the band round the top, and strips of glass blocks up both sides
 for(let [[s0,y0],[s1,y1]] of [[slope[0],slope[1]],[slope[1],slope[2]]])sheet('shell',[P(s0,y0-1.7,.18),P(s1,y1-1.7,.18),P(s1,y1+.12,.18),P(s0,y0+.12,.18)],[0,-1,0],tone(0xcdd3d5),8)
 f.slab(n-2.6,n,HI-1.72,.1,.18,tone(0xb4babc));E.slab(0,E.l,HI-1.7,1.82,.18,tone(0xcdd3d5),8,-.02,'shell')
 for(let g of [[f,n-2.65],[E,1.6],[V,V.l-2.2]])for(let k=0;k<4;k++)g[0].window(g[1],g[1]+.6,1.2+k*4,4.6+k*4,tone(0x9aa0a2),[2,10],{lit:0,bar:.025})
 // the way in, under a blue hood
 let q=n*.46;f.window(q-2.2,q+2.2,.45,3.3,tone(WHITE),[5,2],{bar:.05,lit:.5});f.pane(q-.05,q+1.7,.45,2.5,.05,tone(0x2a5a94),19,[2,1,.09,.3]);f.slab(q-2.4,q+2.4,3.3,.75,1.1,tone(0x6f8496),8);for(let k=0;k<3;k++)f.slab(q-1.9,q+1.9,-.4,.4+.15*(3-k),.45+.32*k,tone(BRICK),20,0,'shell')
 for(let [s,o] of [[n-.6,-.5],[n-2.2,-.7],[n-.7,-4.6]]){let [x,z]=f.P(s,o);pillar('trim',x,z,[[.06,HI],[.06,HI+2.6]],8,tone(STEEL));box('trim',x+.2,z-.15,HI+1,1.5,.28,.14,tone(WHITE),13)}
 f.slab(-.1,.1,0,0,0,w)}
// the mast behind the post office
const mast=()=>{let x=8210.2,z=7580.4;pillar('trim',x,z,[[.5,-.4],[.42,12],[.3,25.5]],12,tone(0x7b6857));pillar('trim',x,z,[[.06,25.5],[.05,28]],8,tone(STEEL));for(let [y,r] of [[24.6,1.15],[21.6,.85],[17.6,.8]]){for(let h of [0,1.1])for(let k=0;k<8;k++){let a=k*PI/4,b=a+PI/4;beam('trim',[x+r*Math.cos(a),z+r*Math.sin(a)],[x+r*Math.cos(b),z+r*Math.sin(b)],y+h,.07,.07,tone(STEEL),13)}
  for(let k=0;k<6;k++){let a=k*PI/3+.3,X=x+(r+.15)*Math.cos(a),Z=z+(r+.15)*Math.sin(a);box('trim',X,Z,y-.4,1.9,.26,.16,tone(k%3?WHITE:STEEL),13);beam('trim',[x,z],[X,Z],y+.5,.06,.06,tone(STEEL),13)}}
 solid([x,z],[x,z],.5);box('trim',x-2.4,z+3,-.2,2,1.8,1,tone(0xb9bdb9),8);solid([x-3.1,z+3],[x-1.7,z+3],.5)}

// ---------------------------------------------------------------- the police station
const POLICE=[[8105.2,7569.8],[8145,7569.9],[8144.8,7582],[8105,7581.6]],WING=[[8098.8,7569],[8105.2,7569.1],[8105,7581.6],[8098.6,7581.3]],BLOCK=[[8128.4,7567.9],[8140,7568],[8140,7570.1],[8128.4,7570]]
function police(){
 H.Y=21.78;let TOP=9.9,f=front(POLICE[0],POLICE[1]),l=f.l,c=tone(0xb7b6ae),a=23.2,b=34.8,DOOR=[19.4,22.4]
 // the front: concrete ribs, with a tall window low and high in every other gap, under a white band
 f.pane(0,l,-.5,8.7,0,c,8,ONE,'shell');f.pane(0,l,8.7,TOP,0,tone(0xd8d8d2),8,ONE,'shell');f.slab(0,l,TOP-.05,.12,.08,tone(0x9a7a66),13,-.2)
 for(let s=.15,k=0;s<l;s+=1.16,k++){if(s>a-.1&&s<b+.1)continue
  let low=s>DOOR[0]-.1&&s<DOOR[1]?3.4:-.4;f.slab(s-.1,s+.1,low,8.95-low,.34,tone(0xaeada5),8,-.02,'shell');if(k%2||s+1>l||s+1>a&&s<b)continue
  for(let [y,Y,t] of [[.9,2.9,PALE],[5.3,7.4,0xcdb7a8]]){if(y<3&&s+1>DOOR[0]&&s<DOOR[1])continue;f.window(s+.22,s+.94,y,Y,tone(t),[1,2],{lit:.6,bar:.04})}}
 f.window(...DOOR,.05,2.7,tone(0x4a4f52),[4,1],{bar:.06,lit:.5});f.slab(DOOR[0]-.3,DOOR[1]+.5,2.85,.3,1.6,tone(CONCRETE),8)
 // the block that stands out over the ground floor, with five windows of glass slats. Below it a painted wall behind a ledge
 let q=front(BLOCK[0],BLOCK[1]),B=10.7;pairs(BLOCK).forEach(([p,r],i)=>{let g=front(p,r);g.pane(0,g.l,i===2?TOP:4.25,B,0,tone(0xa3a29b),29,[g.l/4,2.3,0,0],'shell')});lying('shell',BLOCK,4.25,-1,tone(CONCRETE));lying('shell',BLOCK,B,1,tone(TAN),10);q.slab(0,q.l,B-.05,.12,.07,tone(0x9a7a66),13,-.2)
 for(let k=0;k<5;k++){let s=1+k*2.05;q.window(s,s+1.05,4.85,7.1,tone(PALE),[1,9],{lit:.2,bar:.05,rim:.07})}
 for(let i of [1,3]){let g=front(BLOCK[i],BLOCK[(i+1)%4]);g.window(.5,1.4,4.85,7.1,tone(PALE),[1,9],{lit:.2,bar:.05,rim:.07})}
 f.pane(a+.1,b-.1,-.4,1.5,.05,tone(DARKBRICK),20);f.window(a+.1,b-5,1.5,3.7,tone(0x2f6a5c),[6,1],{lit:.4,bar:.05,out:.05});f.pane(b-5,b-.1,1.5,3.7,.05,tone(0x4e7fb5),8);f.pane(b-5,b-.1,1.5,2.3,.06,tone(0xc9b48a),8);for(let s of [a+.15,b-.45])q.slab(s-a,s-a+.3,-.4,4.7,0,tone(CONCRETE),8,-.3,'shell')
 // the ends and the back: yellow brick, a row of small windows under the roof, and a porch
 for(let i of [1,3]){let g=front(POLICE[i],POLICE[(i+1)%4]),y=i===3?6:-.5;g.pane(0,g.l,y,TOP,0,c,8,ONE,'shell');if(i===1)for(let k=1;k<9;k++)g.slab(k*1.3-.1,k*1.3+.1,-.4,9.35,.3,tone(0xaeada5),8,-.02,'shell')}
 let k_=front(POLICE[2],POLICE[3]);brick(k_,0,l,-.5,8.8,YELLOW);k_.window(.6,l-.6,7.3,8.1,tone(PALE),[24,1],{lit:.3,bar:.05});for(let k=0;k<11;k++)if(k<1||k>4)k_.window(1.2+k*3.5,2.7+k*3.5,k%4===2?.05:1,k%4===2?2.2:2.4,tone(0xd9d4c4),k%4===2?[2,1]:[2,2],{lit:.3});for(let k=0;k<11;k++)k_.window(1.2+k*3.5,2.7+k*3.5,4.5,5.9,tone(0xd9d4c4),[2,2],{lit:.3})
 sheet('shell',[[...f.P(0,-.25),TOP-.35],[...f.P(l,-.25),TOP-.35],[...k_.P(-.1,.55),8.8],[...k_.P(l+.1,.55),8.8]],[0,.9,12],tone(TAN),21);k_.slab(0,l,8.58,.24,.55,tone(0x8d7f6c),13,-.1);for(let i of [1,3]){let g=front(POLICE[i],POLICE[(i+1)%4]);g.slab(0,g.l,TOP-.05,.12,.08,tone(0x9a7a66),13,-.2);g=front(POLICE[(i+1)%4],POLICE[i]);g.pane(0,g.l,8.5,TOP,.2,tone(0xc9c8c0),8)}
 {let p=k_.P(4.8),r=k_.P(19.4),g=front(k_.P(4.8,3),k_.P(19.4,3));sheet('shell',[[...p,3.6],[...r,3.6],[...k_.P(19.5,3.2),2.9],[...k_.P(4.7,3.2),2.9]],[0,.7,3.2],tone(TAN),21,true);for(let s=0;s<=14.6;s+=3.65){g.slab(max(0,s-.12),min(g.l,s+.12),-.4,3.3,0,tone(YELLOW),20,-.24);solid(k_.P(4.8+s,2.9),k_.P(4.8+s,2.9),.2)}}
 // the lower brick wing towards 1st Avenue
 pairs(WING).forEach(([p,r],i)=>{if(i===1)return;let g=front(p,r);brick(g,0,g.l,-.5,6.6,YELLOW);g.slab(0,g.l,6.55,.14,.08,tone(CONCRETE),8,-.25);if(i===3)for(let s of [2.2,4.6,7,9.4])g.window(s,s+.8,1.1,2.7,tone(PALE),[1,2],{lit:.3});if(i===2){g.window(1,1.9,.05,2.2,tone(0x5a4a3c),[1,1]);g.window(3,4.6,1.1,2.4,tone(PALE),[2,1])}})
 lying('shell',WING,6.35,1,tone(TAN),10)
 f.words('POLICE',a-3.2,3.02,1.3,.24,0x1d3a78,1.63)}
// sheds and garages round the yard: a brick box under a sheet roof, with doors on one side
const shed=(p,h,colour,roof,side,doors,{gap=.12,rise=.35}={})=>({plan:p,storeys:1,high:h+.25,draw(){H.Y=Math.min(...p.map(q=>gnd(...q)))
 pairs(p).forEach(([a,b],i)=>{let g=front(a,b);brick(g,0,g.l,-.4,h,colour);g.slab(0,g.l,h-.12,.2,.12,tone(PALE),13,-.1);if(i!==side)return;let n=doors,w=g.l/n;for(let k=0;k<n;k++){let u=g.P((k+gap)*w,0),y=H.ground(...u);g.pane((k+gap)*w,(k+1-gap)*w,y-.05,y+2.4,.04,tone(k%3?0x8a8f8c:0x6d7a70),6)}})
 let [a,b,c,d]=p,high=h+.06+rise;sheet('shell',[[...a,h+.06],[...b,h+.06],[...c,high],[...d,high]],[0,0,1],tone(roof),21);for(let [u,v,y,Y] of [[b,c,h,high],[c,d,high,high],[d,a,high,h]]){let g=front(u,v);sheet('shell',[[...u,h],[...v,h],[...v,Y],[...u,y]],[...g.n,0],tone(roof),13)}}})
// the two storeys in brick and white concrete behind the post office
const ANNEXE={plan:[[8218,7597.9],[8242.2,7598.8],[8241.7,7612.3],[8217.5,7611.4]],storeys:2,high:3.4,draw(){H.Y=22.35;let h=6.7;pairs(ANNEXE.plan).forEach(([p,q],i)=>{let g=front(p,q),n=i%2?3:6,w=g.l/n;brick(g,0,g.l,-.6,h)
  for(let k=0;k<n;k++)for(let y of [1.75,5.05])g.window(k*w+.3,(k+1)*w-.3,y,y+1.25,tone(PALE),[5,1],{lit:.3,bar:.04})
  for(let k=0;k<=n;k++)g.slab(max(0,k*w-.2),min(g.l,k*w+.2),-.5,h+.5,.2,tone(PALE),8,-.02,'shell');for(let y of [3.1,h-.25])g.slab(0,g.l,y,.3,.16,tone(PALE),8,-.02,'shell')})
 let [a,b,c,d]=ANNEXE.plan,m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2,h+.9],o=(p,x,z)=>[p[0]+x,p[1]+z,h],l=m(a,d),r=m(b,c);l[0]-=.4;r[0]+=.4;let A=o(a,-.4,-.5),B=o(b,.4,-.5),C=o(c,.4,.5),D=o(d,-.4,.5);sheet('shell',[A,B,r,l],[0,-.9,7],tone(TIN),21);sheet('shell',[C,D,l,r],[0,.9,7],tone(TIN),21);sheet('shell',[B,C,r],[1,0,0],tone(CLAD),21);sheet('shell',[D,A,l],[-1,0,0],tone(CLAD),21);for(let [p,q] of [[A,B],[C,D]]){let g=front(p,q);g.slab(0,g.l,h-.3,.32,.04,tone(WHITE),13,-.2)}}}

const HOUSES=[
 {plan:PO,storeys:1,high:4.6,draw:postOffice},{plan:HALL,storeys:4,high:3.5,draw:exchange},{plan:TOWER,storeys:5,high:4,draw(){}},ANNEXE,
 {plan:POLICE,storeys:3,high:3.3,draw:police},{plan:WING,storeys:2,high:3.2,draw(){}},{plan:BLOCK,storeys:3,high:3.5,draw(){},carWalls:[]},
 shed([[8097.8,7588.4],[8105.1,7588.7],[8104,7627.7],[8096.7,7627.5]],5.6,YELLOW,TAN,1,11),
 shed([[8131.9,7594.4],[8146.7,7594.8],[8145.6,7639.9],[8130.8,7639.6]],4.4,YELLOW,0x9a5140,3,10,{rise:.8}),
 shed([[8094.8,7628.8],[8110.7,7629.2],[8110.4,7641.9],[8094.4,7641.4]],2.9,YELLOW,TAN,1,3),
 shed([[8152.6,7595.1],[8204,7596.7],[8203.8,7605.2],[8152.4,7603.7]],3.1,BRICK,0x7f7f78,2,14),
 shed([[8152.4,7637],[8197.8,7638.6],[8197.6,7645.2],[8152.2,7643.8]],2.9,BRICK,0x8c8c84,0,13),
 shed([[8203.7,7638.6],[8240.2,7639.8],[8239.9,7647],[8203.5,7645.8]],2.9,BRICK,0x8c8c84,0,10)]

// ---------------------------------------------------------------- walls and fences. Every piece follows the ground
// a brick wall along a line, in pieces of some 4 m
const inPieces=(line,step,fn)=>pairs(line,false).forEach(([p,q])=>{CITY.fenced(p,q);let l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/step));for(let i=0;i<n;i++){let a=H.at(p,q,i/n),b=H.at(p,q,(i+1)/n);put((a[0]+b[0])/2,(a[1]+b[1])/2,l/n/2+.6,()=>fn(a,b,H.ground(...a),H.ground(...b)))}})
const brickWall=(line,h=2.45,c=BRICK)=>inPieces(line,4,(a,b,y,Y)=>{let g=front(a,b),lo=min(y,Y)-.4,hi=max(y,Y)+h;g.slab(-.02,g.l+.02,lo,hi-lo,.11,tone(c),20,-.11,'trim');g.slab(-.02,g.l+.02,hi,.06,.14,tone(0x8f5f45),8,-.14);solid(a,b,.13)})
const post=(p,h=2.9,c=DARKBRICK,w=.46)=>put(p[0],p[1],.7,()=>{box('trim',p[0],p[1],-.4,h+.4,w,w,tone(c),20);box('trim',p[0],p[1],h,.07,w+.08,w+.08,tone(CONCRETE),8);solid(p,p,w/2)})
// upright bars on a low brick wall
const barred=(a,b,{low=.65,h=2.55,c=STEEL,brick:k=DARKBRICK,thick=.028,gap=.14}={})=>inPieces([a,b],5.4,(p,q,y,Y)=>{let g=front(p,q),lo=min(y,Y),foot=max(y,Y)+low;g.slab(0,g.l,lo-.4,foot-lo+.4,.12,tone(k),20,-.12,'trim');for(let s=gap/2;s<g.l;s+=gap)g.slab(s-thick/2,s+thick/2,foot,h-low,thick/2,tone(c),13,-thick/2);for(let v of [foot+.18,foot+h-low-.2])g.slab(0,g.l,v,.05,.035,tone(c),13,-.035);solid(p,q,.13)})
const fence=(line,o)=>line.slice(1).forEach((q,i)=>{let p=line[i],l=hypot(q[0]-p[0],q[1]-p[1]);barred(H.at(p,q,.23/l),H.at(p,q,1-.23/l),o)})
// the police station: along Imam Haron Road up to the guard hut, on from the gate to the corner, and down 1st Avenue
const EAST=[[8151.1,7564.9],[8145.7,7564.8],[8140.3,7564.7],[8134.9,7564.6],[8129.55,7564.5]],WEST=[[8124.1,7564.4],[8118.4,7564.35],[8112.7,7564.3],[8107,7564.25],[8101.3,7564.2],[8095.9,7564.2]],SIDE=[WEST.at(-1),[8095.5,7570.2],[8095,7576.5],[8094.6,7582.7]],REST=[[8094.4,7589.2],[8094,7601],[8093.6,7613],[8093.2,7625],[8092.7,7643]]
for(let l of [EAST,WEST,SIDE])fence(l);for(let p of [...EAST,...WEST,...SIDE.slice(1)])post(p)
post(REST[0]);fence(REST,{c:GREEN,low:.45,h:2.2,brick:DARKBRICK,thick:.06,gap:.17});for(let p of REST.slice(1))post(p,2.3)
brickWall([REST.at(-1),[8120.5,7643.8]],2.2,DARKBRICK);brickWall([[8143.4,7644.4],[8151.4,7644.6]],2.2,DARKBRICK)
// the car gate stands open, slid behind the green fence
put(8095.2,7592.5,3.6,()=>{let g=front([8095,7595.6],[8095.2,7589.4]),y=H.ground(8095.1,7592.5);for(let s=0;s<=g.l;s+=.155)g.slab(s,s+.03,y+.12,2.2,.02,tone(STEEL),13,-.02);for(let v of [.1,1.2,2.3])g.slab(0,g.l,y+v,.06,.03,tone(STEEL),13,-.03);solid(g.P(0),g.P(g.l),.08)})
// the guard hut beside the way in
put(8127.6,7564.8,3,()=>{let p=[[8126.2,7563.5],[8129.4,7563.6],[8129.4,7566.4],[8126.2,7566.3]],h=2.75;pairs(p).forEach(([a,b],i)=>{let g=front(a,b);brick(g,0,g.l,-.4,h,YELLOW,0,'trim');solid(a,b,.1);if(i===0)for(let s of [.35,1.45,2.4])g.window(s,s+.5,1.15,1.85,tone(WHITE),[1,1],{lit:.6,rim:.07,bar:.05});else if(i===3)g.window(.9,1.7,.02,2.1,tone(0x6a5a48),[1,1]);else g.window(1,1.7,1.15,1.85,tone(WHITE),[1,1],{lit:.6,rim:.07})})
 lying('trim',p,h-.03,1,tone(CONCRETE),8);let f=front(p[0],p[1]);for(let [a,b] of pairs(p)){let g=front(a,b);g.slab(-.08,g.l+.08,h-.06,.16,.1,tone(CONCRETE),8,-.15)}
 f.slab(1.25,1.95,2.02,.62,.05,tone(BLUE),13);badge(f,1.6,2.33,.24,.06);f.slab(1,1.5,.45,.45,.03,tone(WHITE),13)})
// a star with eight points in gold round a blue middle, for the signs of the police. Drawn plain, not after the real badge
function badge(f,s,y,r,out){for(let k=0;k<8;k++){let a=k*PI/4+PI/8,b=PI/8,Q=(t,q)=>[...f.P(s+q*Math.cos(t),out),y+q*Math.sin(t)];sheet('trim',[Q(a,r),Q(a+b,r*.62),Q(a+PI,.001),Q(a-b,r*.62)],[...f.n,0],tone(0xd9a62e))}f.disc(s,y,r*.52,out+.012,tone(BLUE))}
// the open gate and the path with white rails to the pavement
const GATE=[8125.1,7564.45]
put(8125.1,7564.6,2,()=>{let g=front([8124.4,7565.9],[8124.4,7564.6]);for(let s=0;s<=g.l;s+=.13)g.slab(s,s+.028,.1,2.3,.02,tone(0x3a4a40),13,-.02);for(let v of [.1,1.2,2.35])g.slab(0,g.l,v,.05,.03,tone(0x3a4a40),13,-.03)
 let f=front([8124.3,7564.45],[8126.2,7564.5]);f.slab(0,f.l,2.62,.16,.12,tone(CONCRETE),8,-.12)})
const whiteRail=line=>{line.forEach(p=>put(p[0],p[1],.5,()=>{let y=H.ground(...p);pillar('trim',...p,[[.075,y-.3],[.075,y+.82],[.01,y+.84]],8,tone(WHITE));solid(p,p,.08)}));inPieces(line,3,(p,q,y,Y)=>{beam('trim',p,q,(y+Y)/2+.58,.1,.07,tone(WHITE),13);solid(p,q,.07)})}
whiteRail([[8127,7563.1],[8127,7561.1],[8127,7559.2],[8130.4,7559.2],[8133.8,7559.2]]);whiteRail([[8123.7,7563.6],[8123.7,7561.4],[8123.7,7559.2],[8121,7559.2]])
// the round sign of the station, the brown one and the board with the hours
put(8132.6,7560.2,1.2,()=>{for(let x of [8132,8133.2]){pillar('trim',x,7560.2,[[.05,-.3],[.05,2.7]],8,tone(STEEL));solid([x,7560.2],[x,7560.2],.06)}let f=front([8131.9,7560.1],[8133.3,7560.1]);f.slab(.05,1.35,1.55,.6,.03,tone(DARK),13);f.words('CLAREMONT',.7,1.95,1.12,.2,0xffffff,.05);f.words('POLICE STATION',.7,1.71,1.12,.15,0xffffff,.05);f.disc(.7,2.72,.55,.02,tone(WHITE));f.disc(.7,2.72,.5,.032,tone(GREEN));badge(f,.7,2.72,.44,.045)
 let b=front([8133.3,7560.17],[8131.9,7560.17]);b.slab(.05,1.35,1.55,.6,.01,tone(DARK),13);b.disc(.7,2.72,.55,.01,tone(0xb9bcba))})
put(8115.6,7559.6,1.2,()=>{for(let x of [8115,8116.2]){pillar('trim',x,7559.6,[[.045,-.3],[.045,2.6]],8,tone(STEEL));solid([x,7559.6],[x,7559.6],.05)}let f=front([8114.6,7559.52],[8116.6,7559.52]);f.slab(0,2,2.05,.62,.03,tone(0x6d3a26),13);f.words('Claremont',.8,2.36,1.15,.3,0xffffff,.05);badge(f,1.66,2.36,.22,.05);let b=front([8116.6,7559.6],[8114.6,7559.6]);b.slab(0,2,2.05,.62,.02,tone(0x9a9d9b),13)})
put(8122.6,7564.35,1,()=>{let f=front([8121.8,7564.28],[8123.4,7564.3]);f.slab(0,1.5,.6,1.6,.03,tone(WHITE),13);for(let k=0;k<7;k++)f.slab(.12,1.2-(k*7%4)*.12,2.02-k*.14,.035,.04,tone(0x4a4d50),13)})
// the national flag and that of the police
put(8142.2,7566.2,1.5,()=>{CITY.mason.level(0);CITY.mason.flag(8142.2,7566.2,gnd(8142.2,7566.2),9.5,.5);solid([8142.2,7566.2],[8142.2,7566.2],.1)})
put(8139.4,7566.2,1.5,()=>{let [x,z]=[8139.4,7566.2];pillar('trim',x,z,[[.06,-.2],[.045,9]],8,tone(WHITE));box('trim',x+.32,z,6.9,1.9,.55,.04,tone(BLUE),13);box('trim',x+.32,z,8.15,.35,.56,.05,tone(0xc8452f),13);box('trim',x+.32,z,8.06,.1,.565,.055,tone(0xe0b52c),13);solid([x,z],[x,z],.1)})
// the brick wall round the yards of the exchange and the post office
brickWall([[8151.6,7564.9],[8176.9,7564.6],[8177.7,7565.4],[8177.8,7570.4]]);brickWall([[8151.6,7564.9],[8151.7,7595]]);brickWall([[8151.7,7604],[8151.6,7637.2]])
brickWall([[8207.1,7569.9],[8213.6,7569.4],[8216.6,7569.3]]);brickWall([[8213.6,7569.4],[8213.5,7596],[8217.9,7598]])
// the yard of the post office with its open gate on 2nd Avenue, and the car park behind
brickWall([[8242,7565.75],[8245.9,7565.6],[8246.8,7566],[8247.2,7566.9],[8246.9,7580],[8246.6,7593.4]]);post([8246.6,7593.6],2.7,BRICK);post([8246.4,7599],2.7,BRICK);brickWall([[8246.3,7599],[8242.3,7599]])
brickWall([[8241.8,7612],[8245.9,7612.2],[8245.6,7626]]);post([8245.6,7626.2],2.7,BRICK);post([8245.4,7634],2.7,BRICK);brickWall([[8245.4,7634],[8245.2,7646.6],[8240,7646.6]]);brickWall([[8197.7,7638.8],[8203.7,7638.8]])
put(8235.8,7625.5,3,()=>{let p=[[8234.2,7624],[8237.6,7624.1],[8237.6,7627],[8234.2,7626.9]];pairs(p).forEach(([a,b])=>{let g=front(a,b);brick(g,0,g.l,-.4,1,BRICK,0,'trim');g.window(0,g.l,1,2.4,tone(PALE),[3,1],{lit:.4,bar:.05});solid(a,b,.1)});box('trim',8235.9,7625.5,2.4,.18,4.2,3.6,tone(TIN),21)})
// the mast, a round letter box at the corner, a green bin, a lamp, tubs along the wall, and the cage round the young tree
put(8210.2,7580.4,2.4,mast)
put(8248.4,7560.6,1,()=>{let [x,z]=[8248.4,7560.6],c=tone(0xc0573f);pillar('trim',x,z,[[.46,-.1],[.46,.15],[.4,.16],[.4,1.35],[.47,1.38],[.47,1.5],[.3,1.58],[.01,1.6]],16,c);box('trim',x+.39,z,1.12,.07,.05,.3,tone(DARK),13);solid([x,z],[x,z],.42)})
put(8232.3,7558.9,.8,()=>{let [x,z]=[8232.3,7558.9];box('trim',x,z,.12,.85,.46,.42,tone(GREEN),8);box('trim',x,z,.97,.1,.52,.48,tone(0x174f36),8);solid([x,z],[x,z],.25)})
for(let z of [7570.5,7577,7588])put(8248.1,z,1,()=>{let g=H.ground(8248.1,z);box('trim',8248.1,z,g-.05,.62,.72,.72,tone(0x8d8f8c),8);box('trim',8248.1,z,g+.55,.09,.8,.8,tone(0x7f817e),8);shape(shrub,new T.Color(0x5d7f46),8248.1,gnd(8248.1,z)+.95-gnd(8248.1,z),z,.75,.6,.75,0,z);solid([8248.1,z],[8248.1,z],.36)})

// ---------------------------------------------------------------- the ground, and what grows there
const TAR=0,WALK=1,LAWN=8,ALL=Array.from({length:30},(_,i)=>i).filter(i=>i!==9)
const OPEN_=ALL.slice(1),YARD=[[8096,7582.2],[8131.7,7582],[8131.4,7643.4],[8110,7643],[8094.2,7642.6]],EXCH=[[8151.8,7565.2],[8213.5,7565.2],[8213.5,7598],[8245.8,7599],[8245.4,7646],[8151.8,7644]],BACK=[[8213.5,7569.6],[8246.8,7567],[8246.5,7599],[8213.5,7597]]
const LAID=[[WALK,[[8213.4,7557],[8249.6,7557],[8249.2,7600],[8247.6,7640],[8245.5,7640],[8246.4,7599],[8247,7566],[8242,7565.6],[8241.6,7562.2],[8216.4,7563.1],[8213.4,7563.1]],[8]],
 [WALK,[[8124.2,7557.2],[8126.4,7557.2],[8126.4,7564.4],[8128.4,7567],[8128.4,7570],[8123.4,7570],[8124.2,7564.4]],[8,4]],[WALK,[[8184,7557.2],[8192,7557.2],[8192,7565],[8184,7565]],[8,4]],
 [TAR,EXCH,OPEN_],[TAR,BACK,OPEN_],[TAR,YARD,OPEN_],[TAR,[[8128,7582],[8145,7582],[8151.4,7582],[8151.4,7594.2],[8128,7594]],OPEN_],[LAWN,[[8090.4,7577],[8096,7577],[8095.6,7596],[8089.8,7596]],OPEN_],[TAR,[[8088.2,7582.9],[8096.2,7582.9],[8096.2,7589],[8088,7589]],OPEN_],[TAR,[[8245.4,7594],[8250.6,7594],[8250.4,7598.8],[8245.4,7598.8]],OPEN_],[TAR,[[8245.2,7626.4],[8249.8,7626.4],[8249.6,7633.6],[8245.2,7633.6]],OPEN_]]
const trees=({LEAFY,FIG,SHEOAK,PLANE})=>[ // the row of planes on the grass, the palm and the evergreens before the station, and those along 1st Avenue.
 // Those before the exchange were felled for the new half of the road
 ...[[8103.6,12.4],[8111.2,14],[8118.6,14.6],[8130.9,14.4],[8137.4,15],[8144,13.4]].map(([x,h])=>[x,7561.4,LEAFY,h,h*.72]),
 [8098.2,7561.6,SHEOAK,11.5,8],[8116.2,7567,FIG,6.4,4.6],[8120.4,7567.2,1,7.4,6],[8101.6,7567,FIG,5.6,3.6],[8148.2,7568.4,FIG,6.6,5],[8148.4,7575.5,FIG,7.4,5],
 ...[[7572.5,9.5],[7579,8.6],[7594,8.4],[7602,9.2],[7610,10],[7618.5,9.4]].map(([z,h],i)=>[8091.9-(z-7572)*.03,z,i%2?FIG:LEAFY,h,h*.68]),[8247.6,7616,LEAFY,11,8]]

const OWN_=[[8089.6,7556.9],[8249.8,7556.9],[8247,7647.2],[8088.4,7643.6]],mid=p=>{let x=p.map(q=>q[0]),z=p.map(q=>q[1]);return [(min(...x)+max(...x))/2,(min(...z)+max(...z))/2]}
// no walls between plots by the rules of city/plot-walls.js: this block has all of its own
{let join=CITY.joinWalls;CITY.joinWalls=function*(...a){let got=yield* join(...a);got.runs=got.runs.filter(w=>!w.plot||!inside((w.a[0]+w.b[0])/2,(w.a[1]+w.b[1])/2,OWN_));return got}}
CITY.local=CITY.local||[]
CITY.local.push((area,i,j,data)=>{
 if(area!=='claremont'||i!==16||j!==15||data.clareinch)return
 data.clareinch=true
 CITY.paving.relay(data,[8086,7555,8252,7648],LAID)
 data.B=data.B.filter(b=>!inside(...mid(b[2]),OWN_))
 for(let h of HOUSES){let b=[h.storeys,round(size(h.plan)),h.plan,'',999,'commercial'];b.front={high:h.high};b.draw=h.draw;b.pipes=false;if(h.carWalls)b.carWalls=h.carWalls;data.B.push(b)} // nothing stands under the block of the police station
 for(let k of ['walls','trees'])if(data[k])data[k]=data[k].filter(r=>!inside(r[0],r[1],OWN_)||k==='walls'&&r[3]>0&&r[0]<8086)
 for(let l of data.lamps||[])if(hypot(l[0]-8089.4,l[1]-7583.8)<1)l[1]=7580.6 // out of the way of the car gate
 ;(data.trees??=[]).push(...trees(CITY.kinds));(data.local??=[]).push(...PIECES)})
}
