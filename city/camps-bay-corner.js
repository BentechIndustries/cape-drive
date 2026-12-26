'use strict' // keeps the names of the functions below out of the game's own
// Where Camps Bay Drive meets the beach road of Camps Bay, and on to the police station: the corner shops under a round
// terrace, a restaurant with flats over it, the cream flats of the thirties round their forecourt, the theatre and the
// green in front of it, and across the street the parking area behind the shopping centre with the steps up to it.
// Fronts, storeys and colours were read by eye from Street View of September 2026 and outlines from aerial pictures,
// which were looked at only. Names are plain lettering, never logos. Backs are an estimate.
//
// Places are [s, o] as in city/camps-bay-road.js: metres along the beach road, and from its line, below zero towards the mountain.
// Load this file after city/camps-bay.js, city/camps-bay-road.js and city/plots.js.
{
const {grid,at3,face,box_,hip,flat,around,strip,ledge,mass,look,bar,level}=CITY.mason,{front,caption,stands,tables}=CITY.campsBay.kit
const {sin,cos,hypot,min,max,PI,round,sign,atan2}=Math,{spot,trim}=CITY.beachRoad
const WHITE=0xf1f0ea,CREAM=0xe3d8c1,PLASTER=0xece4d2,SHEET=0xaab0b2,STEEL=0x24282a,SASH=0x5b3127,BAND=0xa7b1bb
const map=l=>l.map(q=>spot(...q))
const street=(left,right)=>front(spot(...left),spot(...right)) // a front as seen from the street: a runs to the left from its middle, b into the building

// ---------------------------------------------------------------- lines that go round corners
// what to draw for every piece of a line: its middle, length and the way it faces. inner: a point behind it
function along(line,inner,fn){for(let i=1;i<line.length;i++){let [a,b]=line[i-1],[c,d]=line[i],l=hypot(c-a,d-b);if(l<.02)continue;let x=(a+c)/2,z=(b+d)/2,n=[(b-d)/l,(c-a)/l];if(n[0]*(inner[0]-x)+n[1]*(inner[1]-z)>0)n=n.map(v=>-v);fn(x,z,l,n[0],n[1],i)}}
// the same line d further out
function out(line,inner,d){let n=[];along(line,inner,(x,z,l,u,v)=>n.push([u,v]));return line.map((q,i)=>{let a=n[max(0,i-1)],b=n[min(n.length-1,i)],k=d/(1+a[0]*b[0]+a[1]*b[1]);return [q[0]+(a[0]+b[0])*k,q[1]+(a[1]+b[1])*k]})}
const upto=(kind,line,inner,y0,y1,colour,type=8,win,fh)=>along(line,inner,(x,z,l,u,v)=>strip(kind,x,z,l+.01,u,v,y0,y1,colour,type,win&&win(l),.3,fh))
// a slab along a line, from there to a second line behind it
function slab(line,behind,inner,y0,y1,colour,under=colour){
 upto('trim',line,inner,y0,y1,colour);for(let i=1;i<line.length;i++){let p=[line[i-1],line[i],behind[i],behind[i-1]].filter((q,k,l)=>{let b=l[(k+3)%4];return hypot(q[0]-b[0],q[1]-b[1])>.02});if(p.length>2)for(let [y,n,c] of [[y1,1,colour],[y0,-1,under]])face('trim',p.map(([x,z])=>[x,y+here,z]),[0,n,0],c)}}
let here=0;const stand=y=>{here=y;level(y)} // the height everything is counted from
const panes=w=>l=>[max(1,round(l/w)),1,.05,.3]
const pane=(g,a,b,y,w,h,nx,ny,bars)=>{let [x,z]=g.at(a,b);strip('trim',x,z,w,g.uz,-g.ux,y,y+h,bars,19,[nx,ny,.05,.3])}

// ---------------------------------------------------------------- the corner shops: glass under a flat canopy, and a round terrace over the point of the corner
const SHOPS=[[781.6,-9.4],[750.3,-9.1],[748.3,-13.4],[766,-26.7],[772,-21]]
function shops(p){
 let inner=spot(765,-15),[A,B,C,D]=p,f=front(B,A),nose=front(C,B),back=front(D,C);stand(3.2)
 around(p,(x,z,l,nx,nz)=>strip('shell',x,z,l,nx,nz,-3,0,0xd9d6cb))
 for(let q of [[D,p[4]],[p[4],A]])upto('shell',q,inner,0,7,WHITE)
 // the front to the beach: folding doors, a brick pier with a round board, more doors, and the estate agent's dark front
 upto('shell',[A,B],inner,3.5,4.9,WHITE);box_('shell',f,0,.25,0,f.l,3.6,.3,WHITE)
 let doors=(g,a,w,bars=0xf2f1ec,n=round(w/.8))=>{pane(g,a,-.04,.05,w,2.75,n,1,bars);pane(g,a,-.04,2.86,w,.66,round(w/1.9),1,bars)},from=s=>f.l/2-(s-750.3) // metres along the road to metres from the middle
 doors(f,from(751.6),2.1);pane(f,from(753.9),-.04,.95,1.5,2.55,1,2,0xf2f1ec);doors(f,from(757.5),5.3);doors(f,from(764.8),5.7)
 {let a=from(761),[x,z]=f.at(a,-.13);box_('trim',f,a,-.02,-.2,1.5,3.8,.22,0x9a5a42,20);let q=Array.from({length:18},(_,i)=>at3(f,a+.52*cos(i*PI/9),-.2,2.75+.52*sin(i*PI/9)));face('trim',q,[f.uz,0,-f.ux],0xe9e8e2);caption('STEPBROTHERS',f,a,-.08,2.75,.92,.2,'#2b2d2f')}
 box_('trim',f,from(772.6),-.03,0,6.4,3.55,.1,0x2b2f31);pane(f,from(772.9),-.1,.7,4.6,2,4,2,0x1f2325);pane(f,from(778.6),-.05,.75,4.1,2.7,3,1,0xd9dad5);box_('trim',f,from(770.3),-.1,0,1,2.5,.06,0x2b2f31,24)
 // the canopy, the green board on its edge, and slim struts that carry the roof
 {let a0=-f.l/2,a1=from(752.4);slab([[a0,0],[a0,-2.2],[a1,-2.2],[a1,0]].map(q=>f.at(...q)),[[a0,0],[a0,0],[a1,0],[a1,0]].map(q=>f.at(...q)),inner,3.56,3.93,WHITE,0xd9d5cc)}
 {let a=from(775),b=-2.3;face('trim',[at3(f,a-4.3,b-.35,3.3),at3(f,a+4.3,b-.35,3.3),at3(f,a+4.3,b,4.4),at3(f,a-4.3,b,4.4)],[f.uz,.3,-f.ux],0x1f7a48);for(let s of [-1,1])face('trim',[at3(f,a+s*4.3,b-.35,3.3),at3(f,a+s*4.3,b,4.4),at3(f,a+s*4.3,b+.1,3.3)],[s*f.ux,0,s*f.uz],0x1f7a48);caption('PAM GOLDING PROPERTIES',grid(...f.at(a,b-.2),f.ux,f.uz),0,-.08,3.86,6.6,.5,'#ffffff')}
 // the wall over the point of the corner carries the name, and the terrace juts out over it
 upto('shell',[B,C,D],inner,0,4.9,WHITE);doors(nose,-1.35,1.8,0xf2f1ec,2);pane(nose,.95,-.04,.95,2.6,1.95,3,1,0xf2f1ec);pane(nose,.95,-.04,3,2.6,.6,1,1,0xf2f1ec);caption('STEPBROTHERS',nose,0,-.04,4.24,4,.62,'#2a2c2e')
 for(let i=0;i<5;i++){let a=(2-i)*4.1-.3,g=at3(back,a,0,0),up=max(0,gnd(g[0],g[2])-here);pane(back,a,-.04,max(.8,up+.45),2.9,4.25-max(.8,up+.45),2,1,0xdedfda);box_('trim',back,a+2.05,-.06,-.5,.4,5.4,.2,WHITE)}
 box_('trim',back,6.2,-.1,3.95,8.4,.8,.12,0x1e2b45);caption('PROPERTY SALES & RENTALS',back,6.2,-.17,4.35,7.6,.44,'#ffffff','#1e2b45')
 let up=map([[781.6,-9.4],[757,-9.2],[754.2,-9.9],[752,-11.6],[751,-13.6],[751.4,-15.8],[766,-26.7]]) // the walls upstairs, which stand back from the point
 let rim=[...map([[757,-9.08],[752.4,-9],[752.4,-7],[749.6,-7.6],[747.5,-9.2],[746.5,-11.4],[746.6,-13.7],[747.8,-15.6],[749.6,-17],[764.7,-28.5]]),D],foot=[1,2,2,2,3,4,4,5,5,6,6].map(i=>up[i])
 slab(rim,foot,inner,4.85,5.32,WHITE,0xd9d5cc);{let g=front(rim[1],rim[2]);box_('shell',g,0,.1,3.9,g.l,.97,.2,WHITE)}
 let bed=[-.5,-.95].map(d=>out(rim,inner,d).slice(3,9));upto('trim',bed[0],inner,5.3,5.8,0x7a9a4a,18);upto('trim',bed[1],spot(735,-9),5.3,5.8,0x7a9a4a,18);for(let i=1;i<6;i++)face('trim',[bed[0][i-1],bed[0][i],bed[1][i],bed[1][i-1]].map(([x,z])=>[x,here+5.79,z]),[0,1,0],0x86a653,18)
 // upstairs: dark frames all the way round, under the overhang of a low grey roof
 let eave=out(up,inner,1.9),ridge=map([[778.4,-13.4],[759.5,-13.4],[758.2,-13.6],[757.4,-14.1],[757.1,-14.8],[757.3,-15.6],[769,-23.8]]),P=(q,y)=>[q[0],here+y,q[1]]
 upto('shell',up,inner,4.9,6.75,WHITE);along(up,inner,(x,z,l,u,v,i)=>{let low=i<2?5:5.32;strip('trim',x+u*.03,z+v*.03,l-.1,u,v,low,6.45,0x23282b,19,[max(1,round(l/1.5)),1,.07,.3])})
 upto('trim',eave,inner,6.32,6.5,0xe4e5e2)
 for(let i=1;i<up.length;i++){face('shell',[P(eave[i-1],6.5),P(eave[i],6.5),P(ridge[i],7.25),P(ridge[i-1],7.25)],[0,1,0],SHEET,21);face('trim',[P(eave[i-1],6.33),P(eave[i],6.33),P(up[i],6.7),P(up[i-1],6.7)],[0,-1,0],0xe4e5e2);face('trim',[P(ridge[i-1],7.25),P(ridge[i],7.25),P(ridge[i],6.95),P(ridge[i-1],6.95)],[inner[0]-ridge[i][0],0,inner[1]-ridge[i][1]],0xe4e5e2)}
 flat([...ridge,p[4]],7,0xe6e6e2)
 for(let i=0;i<8;i++){let a=f.l/2-7-i*3.3;bar(at3(f,a,-1.1,3.93),at3(f,a+.25,-1.8,6.36),.07,0xe4e5e2)}
 let lean=(q,e)=>bar(P(q,5.3),P(e,6.36),.07,0xe4e5e2),inward=out(rim,inner,-.3);for(let i=2;i<6;i++)lean(inward[i+2],eave[i]);for(let k of [.2,.45,.7,.95])lean(mid(inward[8],inward[9],k),mid(eave[5],eave[6],k))
 // tables under the canopy
 for(let [a,w] of [[from(757.4),6.5],[from(764.9),5]])tables(grid(...f.at(a,0),f.ux,f.uz),w,-1.05)}
const mid=(a,b,k=.5)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]

// ---------------------------------------------------------------- the restaurant with its sail, and three storeys of flats behind
const GRILL=[[782.9,-13],[800.8,-11],[800.8,-15.6],[798.6,-21.5],[790.6,-38.4],[786,-40],[771.6,-30.6]]
function grill(p){
 let f=front(p[0],p[1]),w=f.l;stand(3.2)
 around(p,(x,z,l,nx,nz)=>{strip('shell',x,z,l,nx,nz,-3,2.95,0xe6e4dc);strip('shell',x,z,l,nx,nz,2.95,3.75,0x2a2d2f)});flat(p,3.6,0x55575a)
 // dark steel frames over a foot of rubble and a red rail
 box_('trim',f,0,-.06,-1,w,1.42,.16,0x9c8466,25);box_('trim',f,0,-.1,.42,w,.16,.26,0xc0452f);box_('trim',f,0,-.01,.5,w,2.5,.1,0x1f2325)
 for(let [a,l] of [[w/2-3.1,5.6],[-1.6,8.4],[-w/2+1.7,3]]){pane(f,a,-.08,.6,l,.95,round(l/1.4),1,0x1f2325);pane(f,a,-.08,1.62,l,1.2,round(l/.95),1,0x1f2325)}
 box_('trim',f,w/2-7,-.1,.05,1.8,2.7,.06,0x15181a);for(let i=0;i<2;i++)box_('trim',f,w/2-7,-.3-i*.3,-.6,2,.62-i*.2,.34,0xb6aa98)
 let n=7,reach=i=>3.7-1.1*i/n;for(let i=0;i<n;i++){let a=w/2-1-(w-1.6)*i/n,b=w/2-1-(w-1.6)*(i+1)/n,m=(a+b)/2,P=(a,b,y)=>at3(f,a,b,y),q=[P(a,-.05,3.72),P(b,-.05,3.72),P(b,-reach(i+1),2.62),P(m,-reach(i+.5)+.35,2.95),P(a,-reach(i),2.62)]
  for(let [t,s] of [[[q[0],q[1],q[3]],1],[[q[0],q[3],q[4]],1],[[q[1],q[2],q[3]],1]])for(let k of [1,-1])face('trim',t,[f.uz*.3*k,k,-f.ux*.3*k],k>0?0xd9d2c2:0xb9b1a0)}
 for(let i=0;i<=n;i+=1){let a=w/2-1-(w-1.6)*i/n;bar(at3(f,a,-.05,3.3),at3(f,a,-reach(i)+.03,2.64),.06,0x2a2d2f)}
 tables(f,w-9,-1.5)
 // the flats
 let h=street([788.3,-13.6],[798.3,-18.4]),W=h.l/2,Y=3.6,F=2.95,top=Y+3*F
 mass(h,-W,W,0,21,Y-.4,top,WHITE,{top:null});mass(h,-W-1.2,-W+.1,4,15,Y-.4,top-.5,WHITE,{top:0x3a4a45})
 for(let i=0;i<3;i++){let y=Y+i*F;pane(h,2.7,-.05,y+.12,2.5,2.1,2,1,0xdfe3e2);for(let a of [-1.9,-4.3]){box_('trim',h,a,-.02,y+.95,1.02,1.12,.06,0xe9e8e2);pane(h,a,-.07,y+1,.9,1,2,1,0xcfd4d4)}
  if(i<2)box_('trim',h,-W/2,-.03,y+F-.08,W,.08,.06,0xdcdad2)
  let g=look(h,-W-1.2,7,2);box_('trim',g,1.6,-.04,y+.7,1.6,1.5,.1,0x3c4449);let n=look(h,W,10.5,3);for(let k of [-7.6,-3.8,0,3.8,7.6])pane(n,k,-.05,y+.12,2.4,2.1,2,1,0xdfe3e2)
  let e=look(h,0,21,1);for(let k of [-3.2,.4])pane(e,k,-.05,y+.95,1.1,1.1,2,1,0xcfd4d4);box_('trim',e,W-.8,-.05,y,1.6,F-.1,.08,0x4a3a30,21)}
 for(let i=1;i<3;i++){let y=Y+i*F,o=1.7,s=2;box_('trim',h,W-2.4+s/2,-o/2,y-.26,4.8+s,.2,o,0x3a4043);box_('trim',h,W+s/2,10,y-.26,s,.2,20,0x3a4043)
  let q=[h.at(W-4.8,-.05),h.at(W-4.8,-o),h.at(W+s,-o),h.at(W+s,20),h.at(W+.05,20)];along(q,h.at(W,8),(x,z,l,u,v)=>strip('rail',x,z,l,u,v,y-.06,y+.98,0xdfe9e8,14))}
 {let q=[h.at(W-5.2,-.05),h.at(W-5.2,-1.3),h.at(W+1.8,-1.3),h.at(W+1.8,12)];along(q,h.at(W,8),(x,z,l,u,v)=>strip('rail',x,z,l,u,v,Y,Y+1,0x2c3134,17))}
 box_('trim',h,.6,10,top-.02,2*W+3.6,.2,23.6,0xd3c08d);hip(h,-W-1.2,W+2.4,-1.8,21.8,top+.18,1.7,0x35504a,21)}

// ---------------------------------------------------------------- the cream flats of the thirties: two wings that step forward either side of a forecourt
const HEART=[831.2,-28.4],TURN=[-.906,.423],DECO=(()=>{let [x,z]=spot(...HEART),[u,v]=spot(HEART[0]+20*TURN[0],HEART[1]+20*TURN[1]);return grid(x,z,u-x,v-z)})() // a to the left and b inland from the middle of the forecourt
const plan=(m,...r)=>r.map(([a,b])=>DECO.at(m*a,b)) // m: 1 for the wing towards the shops, -1 for the one by the theatre
const WINGS=[1,-1].map(m=>({m,y:m>0?4.3:5.3,p:plan(m,[31,0],[22,0],[22,8.7],[16.5,8.7],[16.5,18.3],[25.5,18.3],[25.5,8.7],[31,8.7])})),RANGE={y:6.1,p:plan(1,[19.5,18.3],[-19.5,18.3],[-19.5,26.6],[19.5,26.6])}
const win=(g,a,y,w,h,nx=2)=>{box_('trim',g,a,-.02,y-.07,w+.14,h+.14,.08,SASH);pane(g,a,-.07,y,w,h,nx,h>1.2?2:1,SASH);box_('trim',g,a,-.06,y-.2,w+.3,.12,.16,PLASTER)}
const banded=(x,z,l,nx,nz,top)=>{for(let [y,h,d,c] of [[3.3,.2,.1,BAND],[6.4,.2,.1,BAND],[top-.14,.16,.1,PLASTER]])if(y<top)ledge(x,z,l,nx,nz,y,h,d,c)}
const part=(a0,a1,b0,b1,top,sides)=>{let w=mass(DECO,min(a0,a1),max(a0,a1),b0,b1,-3,top,CREAM,{top:0xd6d9d8});for(let i of sides)banded(w[i].x,w[i].z,w[i].l,w[i].nx,w[i].nz,top)}
// a bay with round corners, w wide and d deep, on the wall g; its windows go round with it
function bow(g,a,w,d,top,doorway){
 let r=min(d*.85,w/2-.35,1.5),q=[[a-w/2,0],[a-w/2,r-d]];for(let i=1;i<=4;i++)q.push([a-w/2+r-r*cos(i*PI/8),r-d-r*sin(i*PI/8)]);for(let i=0;i<=4;i++)q.push([a+w/2-r+r*sin(i*PI/8),r-d-r*cos(i*PI/8)]);q.push([a+w/2,0])
 let line=q.map(e=>g.at(...e)),inner=g.at(a,0);upto('shell',line,inner,-3,top,CREAM);flat(line,top,0xe9e8e3);for(let i=1;i<line.length;i++)furniture.push([...line[i-1],...line[i],.05,false])
 along(line,inner,(x,z,l,u,v,i)=>{banded(x,z,l,u,v,top);if(i<3||i>line.length-3)return;let flatpart=i===6,k=flatpart?min(l-.2,2.6):l+.01
  if(flatpart&&l>4)for(let s of [-1,1]){let b=[x-s*(l/2-1.3)*v,z+s*(l/2-1.3)*u];for(let [y,h] of [[.95,1.45],[4.15,1.4]])strip('trim',b[0]+u*.05,b[1]+v*.05,2.6,u,v,y,y+h,SASH,19,[3,2,.05,.3])}
  else for(let [y,h] of [[.95,1.45],[4.15,1.4]]){strip('trim',x+u*.05,z+v*.05,k,u,v,y,y+h,SASH,19,[max(1,round(k/.8)),2,.05,.3]);ledge(x,z,k,u,v,y-.12,.12,.12,PLASTER);ledge(x,z,k,u,v,y+h,.09,.09,SASH)}
  if(flatpart&&l>4){let y=.05;strip('trim',x+u*.05,z+v*.05,1,u,v,y,2.3,0x3a2019,24);ledge(x,z,1.2,u,v,2.3,.1,.1,SASH);strip('trim',x+u*.05,z+v*.05,1.3,u,v,4.7,5.3,SASH,19,[3,1,.05,.3])}})}
// a stepped top with ribs up its middle: [width, height, how far it stands out]
function pylon(g,a,steps,rib){for(let [w,top,o] of steps){box_('shell',g,a,(1.1-o)/2,-3,w,top+3,1.1+o,CREAM);box_('trim',g,a,-o+.02,top-.1,w+.1,.12,.16,PLASTER)}
 let o=steps.at(-1)[2],w=steps.at(-1)[0];for(let y of [3.3,6.4])box_('trim',g,a,-o-.02,y,w+.04,.2,.16,BAND);for(let i=-1;i<2;i++)box_('trim',g,a+i*.3,-o-.1,6.9,.2,rib-6.9-(i?.3:0),.26,BAND)}
function decoWing({m,y}){
 stand(y);let inside=m>0?2:3,outside=5-inside,F=DECO
 part(22*m,31*m,0,8.7,8.4,[0,1,inside,outside]);part(16.5*m,25.5*m,8.7,18.4,8.2,[0,inside,outside])
 pylon(F,28.4*m,[[5.2,9.4,.25],[3.8,9.8,.4],[2.5,10.1,.55]],10.9)
 {let g=grid(...F.at(28.4*m,-.55),F.ux,F.uz);win(g,0,.95,1.9,1.5);win(g,0,4.15,1.8,1.6)}
 win(F,24*m,.95,1.9,1.75);win(F,24*m,4.15,1.8,1.5)
 let side=look(F,22*m,4.35,inside),k=b=>(b-4.35)*(m>0?-1:1),room=look(F,31*m,4.35,outside)
 win(side,k(1.6),.95,.9,1.35,1);win(side,k(1.6),4.15,.9,1.35,1);for(let b of [2.2,6.4])for(let y of [.95,4.15])win(room,m>0?b-4.35:4.35-b,y,1.3,1.4)
 bow(side,k(4.5),3.4,3,7.2);bow(grid(...F.at(0,8.7),F.ux,F.uz),19.2*m,5.2,2.3,7.2)
 let deep=look(F,16.5*m,13.5,inside);for(let b of [-2.6,2.2])for(let y of [.95,4.15])win(deep,b,y,1.6,1.4)}
function decoRange(){
 stand(RANGE.y);let F=DECO,W=grid(...F.at(0,18.3),F.ux,F.uz);part(-19.5,19.5,18.3,26.6,7.4,[0,1])
 for(let s of [-1,1])bow(W,s*10.3,9.2,2.4,6.8)
 pylon(W,0,[[11,8,.15],[9,8.6,.3],[7,9.2,.45],[4,9.8,.6]],10.7)
 let o=grid(...W.at(0,-.3),W.ux,W.uz),c=grid(...W.at(0,-.6),W.ux,W.uz);for(let s of [-1,1])for(let y of [.95,4.15])win(o,s*3.95,y,.9,1.35,1)
 win(c,0,4.15,1.6,1.35,3);box_('trim',c,0,-.06,-.2,2.7,3.1,.2,BAND);box_('trim',c,0,-.14,-.1,1.6,2.45,.1,0x3a2019,24);box_('trim',c,0,-.7,2.75,3.2,.2,1.5,PLASTER);for(let s of [-1,1]){box_('trim',c,s*1.35,-.7,-.4,.24,3.2,.24,PLASTER);stands(c,s*1.35,-.7,s*1.35,-.7,.12)}
 let back=look(F,0,26.6,1);for(let i=0;i<8;i++)for(let y of [.95,4.15])win(back,(i-3.5)*4.6,y,1.6,1.35)}

// ---------------------------------------------------------------- the flats with the round corner on Camps Bay Drive, and the theatre
const ROUND=[[796.8,-41.3],[794.7,-42.9],[790.8,-42.9],[789.3,-44.3],[789.4,-46.8],[792,-50.8],[796.8,-54.5],[798.4,-58.2],[803.2,-67.6],[807,-75],[817.4,-70.3],[810,-55],[800.9,-47.4],[803.6,-39.4],[799.4,-37.3]]
function roundFlats(p){stand(6.6)
 around(p,(x,z,l,nx,nz)=>{strip('shell',x,z,l,nx,nz,-4,6.6,CREAM);ledge(x,z,l,nx,nz,3.25,.2,.12,PLASTER);ledge(x,z,l,nx,nz,6.45,.24,.45,PLASTER);let w=l>3?l-1.2:l+.01;for(let y of [.95,4.2])strip('trim',x+nx*.04,z+nz*.04,w,nx,nz,y,y+1.35,0x6e6a62,19,[max(1,round(w/1.1)),1,.06,.3])})
 flat(p,6.62,0x71817f,21)}
const THEATRE=[[864.9,-36.9],[880.3,-44],[877.6,-53.6],[869.7,-77.4],[850,-69.3],[861.9,-43.4]],GOLD=0xb98f35
function theatre(p){
 let f=front(p[0],p[1]),w=f.l;stand(5.4);around(p,(x,z,l,nx,nz)=>strip('shell',x,z,l,nx,nz,-4,8.8,WHITE));flat(p,8.8,0xe4e4e0)
 let m=w/2-6.7 // the main front with the arched top is thirteen metres wide, and a lower side stands to the right of it
 box_('shell',f,m,.55,-2,13.4,11.6,1.3,WHITE);for(let a of [-4.4,0,4.4]){let q=Array.from({length:9},(_,i)=>at3(f,m+a+2.15*cos(i*PI/8),-.12,9.55+.75*sin(i*PI/8)));face('trim',q,[f.uz,0,-f.ux],WHITE);pane(f,m+a,-.14,6.95,3.2,1.9,4,1,0x1c2022)}
 for(let a of [-6.35,-2.25,2.25,6.35])box_('trim',f,m+a,-.2,-.5,.7,7.1,.4,WHITE);box_('trim',f,m,-.24,6.45,13.6,.3,.5,WHITE)
 for(let a of [-4.3,4.3]){pane(f,m+a,-.14,.35,3.3,5.6,3,4,0x1c2022);box_('trim',f,m+a,-.2,2.9,3.3,.1,.1,0xd9dad5)}
 pane(f,m,-.14,.05,3.4,2.5,4,1,0xd9dad5);pane(f,m,-.14,3.6,3.4,2.4,4,2,0x1c2022)
 for(let i=0;i<8;i++){let a=PI*i/8,b=PI*(i+1)/8,P=(t,d,y)=>at3(f,m+2.1*cos(t),-d,2.75+y*sin(t));face('trim',[P(a,.1,.75),P(b,.1,.75),P(b,2,.45),P(a,2,.45)],[0,1,0],WHITE);face('trim',[P(a,.1,.75),P(b,.1,.75),P(b,2,.45),P(a,2,.45)],[0,-1,0],0xd9d5cc);face('trim',[P(a,2,.45),P(b,2,.45),P(b,2,.3),P(a,2,.3)],[f.uz,0,-f.ux],WHITE)}
 // the golden curtain hung across the front
 let drape=(a,b,sag)=>{let n=10;for(let i=0;i<n;i++){let Q=(t,y)=>{let k=t/n;return at3(f,m+a+(b-a)*k,-.55-.1*sin(k*PI),6.2-sag*sin(k*PI)-y*(.5+.5*sin(k*PI)))};face('trim',[Q(i,0),Q(i+1,0),Q(i+1,.95),Q(i,.95)],[f.uz,.3,-f.ux],i%2?GOLD:0xcaa24a)}}
 for(let [a,b,s] of [[6.35,2.25,.7],[2.25,-2.25,.9],[-2.25,-6.35,.7]])drape(a,b,s);for(let a of [-6.35,-2.25,2.25,6.35])for(let i=0;i<3;i++)box_('trim',f,m+a+(i-1)*.17,-.5,3.6-i%2*.25,.15,2.8,.16,i%2?GOLD:0xcaa24a)
 box_('trim',f,m,-.2,10.1,4.6,1.15,.14,0xf4f3ee);for(let [t,y] of [['THEATRE',10.95],['ON THE BAY',10.42]])caption(t,f,m,-.24,y,4.3,.52,'#2b2d2f','#f4f3ee')
 for(let y of [3.4,6.2])pane(f,-w/2+1.75,-.05,y,2.2,2.1,2,1,0x1c2022);box_('trim',f,-w/2+1.75,-.05,1.1,2.5,1.4,.08,0xb9c0c2)
 for(let [s,n,l] of [[front(p[1],p[2]),2,4.4],[front(p[2],p[3]),4,5.4]])for(let k=0;k<n;k++)for(let y of [3.4,6.4])pane(s,(k-(n-1)/2)*l,-.05,y,1.8,1.6,2,1,0x3a4043)}

// ---------------------------------------------------------------- the police station: one floor under pink tiles
function police(p){
 let f=street([950.2,-6.9],[982.6,-6.3]),W=f.l/2,WALL=0xdccfb9;stand(5)
 around(p,(x,z,l,nx,nz)=>{strip('shell',x,z,l,nx,nz,-3,.1,0xc09a63,25);strip('shell',x,z,l,nx,nz,.1,3.15,WALL)})
 hip(f,-W-.5,W+.5,-.5,7.5,3.1,2.1,0xb87662,11);hip(f,W-5.9,W+.5,5,11.4,3.1,1.7,0xb87662,11);box_('trim',f,0,-.58,3,2*W+1,.16,.14,0xe9e8e3)
 for(let a of [13.6,10.9,7.9,4.3,-6.6,-11.6]){pane(f,a,-.05,.85,1.15,1.5,3,3,0xeeeeea);box_('trim',f,a,-.08,.7,1.4,.12,.16,0xe6dcc8)}
 for(let [a,c] of [[1.2,0x8f979b],[-3.1,0xe3e3de],[-9,0xd9dbd8],[-14,0xe3e3de]])box_('trim',f,a,-.05,.1,1.05,2.2,.08,c,24)
 for(let a of [-3.1,-9,-14]){let g=at3(f,a,-.7,0),low=min(-.05,gnd(g[0],g[2])-here);for(let i=0;i<3;i++)box_('trim',f,a,-.22-i*.3,low-.4,1.7,.4+(-low)*(1-i/3)+.06-.02*i,.36,0xb9b4aa)}
 // a ramp of concrete on a sandstone wall, with a steel rail, from the pavement to the landing at the door
 {let foot=9.6,top=3.4,end=-.2,b=-1.3,P=(a,b,y)=>at3(f,a,b,y),low=a=>{let q=P(a,b,0);return gnd(q[0],q[2])-here},y0=min(.02,low(foot)+.03),grey=0xb9b4aa,sand=0xc9a86c
  face('trim',[P(end,0,.08),P(top,0,.08),P(top,b,.08),P(end,b,.08)],[0,1,0],grey);face('trim',[P(top,0,.08),P(foot,0,y0),P(foot,b,y0),P(top,b,.08)],[0,1,0],grey)
  face('trim',[P(end,b,-2),P(top,b,-2),P(top,b,.08),P(end,b,.08)],[f.uz,0,-f.ux],sand,25);face('trim',[P(top,b,-2.6),P(foot,b,-2.6),P(foot,b,y0),P(top,b,.08)],[f.uz,0,-f.ux],sand,25)
  for(let i=0;i<3;i++)box_('trim',f,end-.2-i*.3,b/2,-2,.34,2.08-.17*(i+1),1.3,grey);stands(f,end,b+.06,foot,b+.06)
  let H=[end+.05,1.6,top,6.4,foot],high=a=>a<=top?.08:.08+(y0-.08)*(a-top)/(foot-top);H.forEach((a,i)=>{bar(P(a,b+.06,high(a)-.1),P(a,b+.06,high(a)+.95),.05,0x3a4043);if(i)for(let h of [.5,.95])bar(P(H[i-1],b+.06,high(H[i-1])+h),P(a,b+.06,high(a)+h),.045,0x3a4043)})}
 for(let a of [-2.1,-4.1])for(let i=0;i<5;i++)box_('trim',f,a,-.07,.15+i*.44,.34+i%2*.2,.38,.08,0xc9a067)
 for(let a of [9.4,-5.3,-10.4]){box_('trim',f,a,-.25,2,.85,.6,.4,0xe4e4df)}
 box_('trim',f,7,-.06,2.35,2.3,.62,.08,0xf0efe9);caption('SOUTH AFRICAN POLICE SERVICE',f,7,-.02,2.76,2.2,.17,'#1d2a5c');caption('Community Service Centre',f,7,-.02,2.52,1.9,.15,'#1d2a5c')
 box_('trim',f,5.6,-.62,3.02,2,.46,.1,0x23348c);caption('SA POLICE SERVICES',f,5.6,-.6,3.25,1.8,.2,'#ffffff')
 {let a=-4.75;box_('trim',f,a,-.35,2.7,.06,.06,.6,0x3a4043);box_('trim',f,a,-.62,2.35,.34,.42,.34,0x2b3f9c)}}
// a flag that hangs out in the wind: the colours in strips, and the triangle at the pole
function flagpole(x,z,strips,hoist){
 let g=gnd(x,z);stands(grid(x,z,1,0),0,0,0,0,.06);pole(0xb9bdbf,x,4.2,z,.1,8.4,.1);let f=grid(x,z,-.25,.97),W=1.7,P=(k,y)=>{let [X,Z]=f.at(.06+k*W,.12*sin(k*7));return [X,g+8.2-y-.3*k*k,Z]},n=6
 for(let i=0;i<n;i++)for(let [y0,y1,c] of strips)for(let s of [1,-1])face('trim',[P(i/n,y0),P((i+1)/n,y0),P((i+1)/n,y1),P(i/n,y1)],[f.uz*s,0,-f.ux*s],c)
 for(let [c,t,o] of hoist)for(let s of [1,-1]){let q=[P(0,.55-t),P(0,.55+t),P(t/.55*.36,.55)].map(([x,y,z])=>[x+f.uz*s*o,y,z-f.ux*s*o]);face('trim',q,[f.uz*s,0,-f.ux*s],c)}}
const NATION=[[0,.34,0xd8392f],[.34,.4,0xf4f4f0],[.4,.7,0x1f7a4a],[.7,.76,0xf4f4f0],[.76,1.1,0x23318c]],HOIST=[[0x1f7a4a,.55,.012],[0xe2b13c,.44,.024],[0x1a1c1e,.36,.036]]
const SERVICE=[[0,.24,0x23318c],[.24,.4,0xe2b13c],[.4,.7,0x23318c],[.7,.86,0xe2b13c],[.86,1.1,0x23318c]]

// ---------------------------------------------------------------- walls, fences and gates: each runs from one building to another or all the way round
const AXIS=(()=>{let [x,z]=spot(800,0),[u,v]=spot(840,0),l=hypot(u-x,v-z);return CITY.kit([x,z],[(u-x)/l,(v-z)/l])})()
const BLACK=0x24282a,PALISADE=0xd2c8a6,rails={foot:.8,h:1.95,wall:PLASTER,col:PALISADE,slim:1},brick={foot:.8,h:1.95,wall:0x9a5a42,brick:1,col:PALISADE,slim:1},mesh={h:1.25,col:BLACK,post:BLACK},rubble={stone:1,h:.55,t:.4,col:0xc9ac7a,cap:0xcdb58c}
const line=(kind,k,...l)=>l.map(([s,o,other,how])=>[...AXIS.back(...spot(s,o)),other||kind,how||k])
const gate=(col,h=1.95)=>['gate',{type:17,col,post:col,h}]
const LINES=[
 line('bars',rails,[800.8,-12.6,...gate(BLACK,2.1)],[803.6,-9.2],[808.4,-9.5],[812.4,-11.3],[815.2,-12.8],[816.4,-14.6,...gate(PALISADE)],[820.4,-16.8],[822,-16.1],[829.8,-20],[836,-23],[842.2,-26.3],[850.2,-30.4],[859.2,-34.7,...gate(PALISADE)],[864.9,-37.2]),
 line('gate',{type:17,col:BLACK,h:2.1},[781.6,-9.9],[782.9,-13.2]),
 line('bars',brick,[766.1,-26.5],[769.4,-29.6],[773,-34],[776.8,-39.8],[779.6,-45,...gate(PALISADE)],[783.2,-50.2],[784.4,-53],[803,-78.6],[807.1,-74.9]),
 line('wall',{h:1.8},[817.2,-70.4],[820,-76],[846.3,-77.6],[850.2,-69.4]),
 line('mesh',mesh,[950.2,-7.6],[922.2,-6.8,'gate',{type:22,col:BLACK,post:BLACK,h:1.25}],[919.6,-6.8],[896.8,-6.8],[896.8,-37.5],[916.5,-42.3],[931,-44.4],[939.5,-44.1],[944.3,-42.1],[949,-39.4],[949.9,-17.2]),
 ...[[846.5,863.5],[870.5,879.4]].map(([a,b])=>line('wall',rubble,[a,-7.1],[b,-7.1],[b,-11.5],[a,-11.5],[a,-7.1]))]

// ---------------------------------------------------------------- the parking area between the shopping centre and The Drive
// Brick steps lead up to it from the corner between white walls. Shrubs, a palm and three bare flagpoles stand in a bed above
// the pavement, and old trees along The Drive with a knee-high wall between them, open where people and cars go in.
const LOW={h:.45,t:.3},EDGE=[[748.3,-36.9],[723.7,-57.2]],TREE=[0x9fb47e,0x8da270,0xb0c18e],YELLOW=[0xf4ea9c,0xe6dd8c,0xeef0a8]
LINES.push(
 line('wall',{h:1.1},[728.1,-29.6,'open'],[729.8,-31.6],[736.7,-26.2,'wall',{h:.9}],[744.6,-32.4,'bars',{foot:.35,h:1.1,wall:WHITE,col:0x2c5a48,slim:1}],[747.8,-35,'wall',LOW],[...EDGE[0],'wall',LOW],[740.4,-43.4,'open'],[738.7,-44.8,'wall',LOW],[731.6,-50.7,'open'],[729.9,-52.1,'wall',LOW],[...EDGE[1],'open'],[717.8,-62.2,'wall',LOW],[708.4,-67.7]),
 line('wall',{h:1.25},[735.05,-27.5],[743.3,-34],[744.6,-32.4]),line('wall',{h:1.1},[732.95,-24.7],[728.1,-29.5]))
let climb=null
const parkSteps=()=>climb??=CITY.stairs([[...spot(735.8,-25.04),0],[...spot(733.75,-26.64),.75],[...spot(729.9,-29.66),0]],2.4,{look:[0xa4705a,0x8a5a47,WHITE,8],kerb:.35,tread:.42,path:0xa4705a})
const LOT=[[744.6,-32.4],[736.7,-26.2],[729.8,-31.6],[720.2,-35],[713.6,-39.6],[704,-42],[695,-44]],FAR=[EDGE[0],[742,-42.1],[736,-47],[730,-52],EDGE[1],[717.8,-62.2],[708.4,-67.7]]
const KERB=[[735.31,-19.96],[745.45,-27.7],[755.59,-35.45],[746,-43.4],[736,-51.7],[726.46,-59.64],[719.87,-64.99],[711.5,-71.2]] // the map's own line of The Drive
const AISLE=2.65,cars=[...Array.from({length:12},(_,i)=>[735.9-2*i,-30.4-1.71*i,1]),...Array.from({length:10},(_,i)=>[745-2.07*i,-35.9-1.73*i,-1]),...Array.from({length:4},(_,i)=>[712.2-1.85*i,-61.8+2*i,0])] // all of them stand at a slant: [s, o, which way the aisle lies, 0 for those by the library]
const TREES=[[745.6,-40.5],[741.6,-43.8],[736.7,-47.8],[732.6,-51.2],[727.6,-55.3]]

// ---------------------------------------------------------------- what has to stay open
AXIS.keepOpen(...LINES.flatMap(l=>AXIS.gateways(l)))

// ---------------------------------------------------------------- the ground, what grows on it and what stands about
const PAVERS=2,TAR=4,COBBLES=5,LAWN=7
const over=(a,b,surface)=>CITY.lay.strip(map(a),map(b),surface),piece=(l,surface)=>[map(l),surface]
const GROUNDS=()=>[
 // the pavements round the parking area, its brick, and the way in for cars
 piece([[728.1,-15],[735.31,-19.96],[733.2,-23.5],[728.1,-20]],PAVERS),...over(KERB.slice(0,3),[[733.2,-23.5],[740.6,-29.2],[747.8,-35]],PAVERS),...over(KERB.slice(2,6),[[747.8,-35],[740.4,-43.4],[731.6,-50.7],EDGE[1]],PAVERS),piece([[747.8,-35],EDGE[0],[740.4,-43.4]],PAVERS),
 piece([[728.1,-20],[733.2,-23.5],[737,-26.4],[729.8,-31.6],[728.1,-29.6]],PAVERS),...over(LOT,FAR,COBBLES),piece([[729.8,-31.6],[728.1,-29.6],[720.1,-29.6],[720.1,-35]],COBBLES),piece([[720.1,-35],[713.6,-34.8],[713.6,-39.6]],COBBLES),
 piece([EDGE[1],[726.46,-59.64],[719.87,-64.99],[717.8,-62.2]],COBBLES),piece([[717.8,-62.2],[719.87,-64.99],[711.5,-71.2],[708.4,-67.7]],PAVERS),
 ...over([[766.1,-26.5],[769.4,-29.6],[773,-34],[776.8,-39.8],[779.6,-45],[783.2,-50.2],[784.4,-53],[803,-78.6]],[[781.6,-9.3],[784,-14],[790,-30],[797,-36],[801,-40],[801,-47],[803,-52],[812,-73]],PAVERS),
 ...over([[817.4,-70.3],[820,-76],[846.3,-77.6],[850,-69.3]],[[806,-49],[812,-52],[836,-62],[850,-60]],LAWN),
 ...over([[800.9,-12.6],[803.6,-9.2],[808.4,-9.5],[812.4,-11.3],[815.2,-12.8],[820.4,-16.8],[829.8,-20],[836,-23],[842.2,-26.3],[850.2,-30.4],[859.2,-34.7],[864.9,-37.2]],[[797,-30],[799,-36],[802,-44],[806,-49],[812,-52],[820,-55],[828,-59],[836,-62],[842,-62],[850,-60],[854,-58],[858,-52]],PAVERS),
 ...over([[804.4,-9.7],[808.4,-9.9],[812.2,-11.7],[814.8,-13.2]],[[803.6,-14.6],[806.6,-16.4],[809.6,-17.9],[812,-18.6]],LAWN),
 ...over([[803.6,-7.1],[808.4,-7.5],[812.9,-9],[816.4,-10.7],[821.4,-13.3],[830.6,-18],[836.9,-21.2],[843.1,-24.3],[851.2,-28.4],[860.1,-32.9],[863.6,-34.6]],[[803.6,-9.2],[808.4,-9.5],[812.4,-11.3],[815.2,-12.8],[820.4,-16.8],[829.8,-20],[836,-23],[842.2,-26.3],[850.2,-30.4],[859.2,-34.7],[864.9,-37.2]],TAR),
 ...over([[863.6,-34.6],[882.6,-42.7]],[[864.9,-37.2],[881,-44.4]],COBBLES),
 // the green in front of the theatre, the brick way to its steps, and the parking area
 ...over([[843,-6.2],[862,-6.2],[872,-6.2],[896.8,-6.2]],[[843,-15.4],[862,-24.8],[872,-29.6],[896.8,-37.6]],LAWN),...over([[896.8,-6.4],[910,-6.4],[930,-6.4],[950.2,-6.9]],[[896.8,-37.6],[916.5,-42.4],[931,-44.5],[944.3,-42.2]],LAWN),
 ...over([[948,-6],[985.5,-5.8]],[[948,-7.5],[985.5,-7]],PAVERS),piece([[861,-6.2],[881,-6.2],[881,-12.5],[861,-12.5]],PAVERS),piece([[865,-12.4],[881,-12.4],[885.5,-18.6],[875.5,-20]],PAVERS),piece([[881,-6.2],[896.4,-6.2],[896.4,-22],[885.5,-18.6],[881,-12.4]],TAR)]
const PALMS=[[822.8,-41.9,8.5],[829.4,-44.4,10],[831.6,-42.2,8.8],[806.6,-12.6,4.5],[865.8,-14.6,9.5],[866,-22,7.5]]
let flight=null
const steps=()=>flight??=CITY.stairs([[...spot(881.2,-18.9),0],[...spot(880.2,-21.1),.8],[...spot(877,-30.4),0]],9,{look:'brick',kerb:.12,path:0xa4705a})
const bushes=(size,every,...l)=>shrubs(AXIS.LEAF,size,every,...l),shrubs=(leaf,size,every,...l)=>l.slice(1).map((q,i)=>[l[i],q]).map(([a,b])=>{let [p,q]=[a,b].map(e=>AXIS.back(...spot(...e)));return [spot((a[0]+b[0])/2,(a[1]+b[1])/2),hypot(a[0]-b[0],a[1]-b[1])/2+2,()=>AXIS.tufts(p,q,size*.3,size,leaf,every)]})
const PARTS=()=>[
 ...LINES.flatMap(l=>AXIS.parts(l)).map(([p,r,fn])=>[AXIS.at(...p),r+3,fn]),
 // hedges and beds behind the wall and in front of the flats
 ...bushes(1.5,1,[804.9,-11.2],[808.1,-11.4],[811.3,-13],[813.4,-14.3]),...bushes(1.3,1,[804,-13.8],[807,-15.4],[810.5,-17]),...bushes(1.2,1,[823.1,-19.3],[829.2,-21.6],[835.3,-24.6],[841.5,-27.9],[849.5,-32],[857.5,-35.8]),
 ...bushes(1.6,1.2,[815.4,-32],[821.6,-36.4],[823.6,-40.6]),...bushes(1.5,1.2,[827.5,-41.8],[832,-43],[836.6,-41.4]),...bushes(1.1,.9,[848,-9.3],[862,-9.3]),...bushes(1,.9,[872,-9.3],[878,-9.3]),
 ...shrubs(YELLOW,1.1,.7,[736.4,-27.8],[743.5,-33.3]),
 // old trees with bare forked trunks along The Drive, flagpoles, the board that says where the shops are, and a cabinet
 ...TREES.map(([s,o],i)=>[spot(s,o),7,()=>AXIS.tree(...AXIS.back(...spot(s,o)),{h:8.6+i%3*.7,w:7,low:.42,lean:i%2?.6:-.5,thick:.46,bark:0x7d7468,round:.55,leaf:TREE})]),
 ...[[738.4,-28.7],[741,-30.8],[743.4,-32.6]].map(([s,o])=>[spot(s,o),3,()=>{let [x,z]=spot(s,o);pole(0x9aa1a4,x,4.3,z,.13,8.6,.13)}]),
 [spot(750.2,-38.2),4,()=>{let f=front(spot(750.8,-37.7),spot(749.6,-38.7));level(gnd(...f.at(0,0)));for(let s of [-1,1]){box_('trim',f,s*.62,0,-.3,.09,3.1,.09,0x23282b);stands(f,s*.62,0,s*.62,0,.08)}for(let i=0;i<8;i++)box_('trim',f,0,0,.7+i*.25,1.1,.17,.05,i?0xeeece4:0x23282b)}],
 [spot(745.8,-39.1),3,()=>{let f=front(spot(746.3,-38.7),spot(745.3,-39.5));level(gnd(...f.at(0,0)));box_('shell',f,0,0,-.2,1,1.5,.5,0x8d948d);box_('shell',f,0,0,1.3,1.1,.08,.6,0x7a817a)}],
 // concrete bollards along the parking area, the flags at the police station
 ...Array.from({length:9},(_,i)=>[spot(882.2+i*1.72,-6.6),2,()=>{let [x,z]=spot(882.2+i*1.72,-6.6);pole(0xb7b2a7,x,.42,z,.24,.98,.24);furniture.push([x,z,x,z,.13,false])}]),
 [spot(958.5,-5.1),4,()=>flagpole(...spot(958.5,-5.1),NATION,HOIST)],[spot(964.4,-5),4,()=>flagpole(...spot(964.4,-5),SERVICE,[])],
 // the old cypress that leans over the parking area
 [spot(898.6,-24.5),8,()=>AXIS.tree(...AXIS.back(...spot(898.6,-24.5)),{h:12.5,w:13,low:.55,lean:2,thick:.62,bark:0x8b7a68,round:.55,leaf:[0x7f9a5a,0x6c8a4c,0x8fa864]})]]

// ---------------------------------------------------------------- putting it into the square of the map
const modern={look:'late',brick:false,flat:true,kind:3,bay:4.2,frac:.86,dark:1,shops:false,top:.7,wall:0xf4f3ee,trim:0xf4f3ee,rails:'glass',whole:true,reach:1.8}
const VILLAS=[[[[884.6,-47.6],[904,-54.4],[899.6,-74],[881,-71.4]],3],[[[907.2,-56.1],[930.6,-60.3],[927.4,-72],[905.1,-67.9]],2],[[[932.9,-59.4],[943.4,-57.4],[944.7,-71.4],[933.2,-73.5]],3],[[[970,-47.6],[980.9,-41.2],[987.7,-53.5],[974.5,-63.5],[969,-56.2]],3]] // further along Link Street
const HOMES=[[SHOPS,2,WHITE,shops],[GRILL,4,WHITE,grill],[ROUND,2,CREAM,roundFlats],[THEATRE,3,WHITE,theatre]].map(([l,...more])=>[map(l),...more]).concat(WINGS.map(w=>[w.p,2,CREAM,()=>decoWing(w)]),[[RANGE.p,2,CREAM,decoRange]])
CITY.local.push((area,i,j,data)=>{
 if(area!=='camps'||i!==-2||j!==8||data.corner)return
 data.corner=true
 let add=(p,floors,wall,draw,name='')=>{let b=[floors,round(Math.abs(area2(p))),p,name,90,'yes'];b.paint=wall;if(draw)b.draw=()=>draw(p);else{b.front={...modern,floors};b.wall=wall}data.B.push(b)}
 for(let h of HOMES)add(...h);for(let [l,floors] of VILLAS)add(map(l),floors,modern.wall)
 let station=data.B.find(b=>b[3]==='Camps Bay Police Station');if(station){station[0]=1;station.paint=0xdccfb9;station.draw=()=>police(station[2])}
 let x0=i*500,z0=j*500
 CITY.lay(data,GROUNDS(),[x0,z0,x0+500,z0+500])
 let block=map([[781.6,-9.4],[803.6,-9.2],[815.2,-12.8],[836,-23],[859.2,-34.7],[881,-44],[877.6,-56],[846.3,-77.6],[820,-76],[803,-78.6],[784.4,-53],[766,-26.7],[748.3,-13.4],[750.3,-9.1]])
 let park=map([[728,-14],...KERB,[708.4,-67.7],[695,-44],[713.6,-39.6],[720.2,-29.6]]),turn=(s,o)=>{let [x,z]=spot(s,o),[u,v]=spot(s+.866,o-.5);return atan2(u-x,v-z)}
 data.curbs=trim(data.curbs,q=>inside(...q,map([[725.6,-57],[716.8,-64.2],[719.6,-68],[728.4,-60.8]]))) // cars go in here
 for(let [s,o,way] of cars){let r=turn(s,o)-(way?0:1.24),q=spot(s,o),k=hash(...q);if(k<.86)data.cars.push([...q,r+(k<.43?PI:0)]);if(way){let [x,z]=spot(s-1+way*AISLE*.866,o-.86-way*AISLE*.5);data.marks.push([x,z,r,.8,.1,0,1])}}
 data.walls=(data.walls||[]).filter(([x,z])=>!inside(x,z,block)&&!inside(x,z,park))
 data.trees=(data.trees||[]).filter(([x,z])=>!inside(x,z,block)&&!inside(x,z,park)&&!data.B.some(b=>b.front&&inside(x,z,b[2]))&&!steps().on(x,z,1.5)&&!inside(x,z,map([[880.5,-6],[896.6,-6],[896.6,-22],[880.5,-19]])))
 for(let [s,o,h] of PALMS)data.trees.push([...spot(s,o),1,h])
 for(let [s,o,h,w] of [[898.6,-24.5,12.5,13],...TREES.map((q,i)=>[...q,8.6+i%3*.7,7])])(data.woods??=[]).push([...spot(s,o),0,h,w]) // how the old trees look from further off
 for(let [s,o,h] of [[725.2,-32.4,6.2],[719.4,-40.2,6]])data.trees.push([...spot(s,o),0,h,h]);data.trees.push([...spot(740,-30.2),1,3.2,2.4])
 data.local=[...(data.local||[]),...steps().local,...parkSteps().local,...PARTS().map(([p,r,fn])=>[...p,r,fn])]})
}
