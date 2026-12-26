'use strict'
// Constantia Nek, where Rhodes Drive, Constantia Main Road and the road down to Hout Bay meet: the circle with its aloes and
// orange flowers, black and white kerbs, the thatched restaurant with its two black gables, its car park, palms and road signs.
// Looked at on Street View of October 2026 and on aerial pictures, of which nothing is in the game; sizes are estimates. The
// ground comes from tools/nek_ground.py. Loaded with city/landmarks.js in place, whose tools it uses.
;(()=>{
const {grid,at3,ahead,aside,face,box_,turned,column,look,level,opening,mass,hip,words}=CITY.mason,up=[0,1,0]
const WHITE=0xf2efe6,BLACK=0x232426,THATCH=0x7d7365,THATCH2=0x8c8273,SAND=0xb79a6d,MID=[1888.9,10641.2]
const PIECES=[],add=(x,z,r,fn)=>PIECES.push([x,z,r,()=>{try{fn()}finally{level(0)}}])
const near=(x,z,X,Z,r)=>hypot(x-X,z-Z)<r,tint=(c,k)=>new T.Color(c).multiplyScalar(k)

// ---------------------------------------------------------------- what grows on the circle
// an aloe: a trunk of dead leaves under a rosette of stiff, pointed ones
function aloe(x,z,h,s=1){
 let g=gnd(x,z);bough(gumTrunk,0x8d7f68,x,-.2,z,x+.04*h,h,z,.2*s);let y=g+h
 for(let i=0;i<20;i++){let a=i*2.39996+x,e=1.25-1.5*(i/20),l=(.85+.3*hash(i,x))*s,w=.075*s,c=cos(a),d=sin(a),r=cos(e),q=sin(e),P=[x+.04*h,y,z],tip=[P[0]+c*l*r,y+l*q-.12*s,z+d*l*r],m=[P[0]+c*l*r*.45,y+l*q*.62,z+d*l*r*.45]
  let A=[m[0]-d*w,m[1],m[2]+c*w],B=[m[0]+d*w,m[1],m[2]-c*w],col=[0x7f9670,0x8aa078,0x6f8762][i%3];for(let n of [1,-1])face('trim',[P,A,tip,B],[c*.3*n,n,d*.3*n],col)}}
// a round bush, with flowers standing on it
function bush(x,z,r,h,leaf,flower=0){if(roadAt(x,z)[0]<r*.5)return;let k=hash(x,z);shape(shrub,tint(leaf,.9+.25*k),x,h*.5,z,r*2,h*1.15,r*2,0,k*6)
 if(flower)for(let i=0;i<9;i++){let a=i*2.4+k*6,q=r*.85*Math.sqrt((i+.5)/9);shape(ball,tint(flower,.9+.3*hash(i,k)),x+q*cos(a),h*(1.05-.3*q/r),z+q*sin(a),.17,.15,.17)}}
const ORANGE=0xf08a3a,GOLD=0xe8b72e
add(...MID,9.5,()=>{let [x,z]=MID,at=(r,a)=>[x+r*cos(a),z+r*sin(a)]
 // bricks that slope up to the bed, and the stones round it
 let y=gnd(x,z);for(let i=0;i<32;i++){let a=i*PI/16,b=a+PI/16,p=(r,t,d)=>{let [X,Z]=at(r,t);return [X,gnd(X,Z)+d,Z]};face('trim',[p(8.2,a,.03),p(8.2,b,.03),p(5.5,b,.3),p(5.5,a,.3)],[cos(a)*.1,1,sin(a)*.1],0xc9ab7c,20,[a*8.2/3,0,.6,2.7/3]);face('trim',[p(5.5,a,.3),p(5.5,b,.3),[x,y+.55,z]],up,0x7f9a4c)}
 for(let i=0;i<13;i++){let a=i*.4833+.1,s=.32+.3*hash(i,4),[X,Z]=at(5.7,a);rock(tint(0x8d8478,.8+.4*hash(4,i)),X,.32,Z,s*1.7,s,s*1.1,0,a)}
 for(let [r,a,s] of [[6.9,.35,.5],[7.2,2.2,.42],[6.8,3.7,.6]]){let [X,Z]=at(r,a);rock(0x6f6a63,X,.2,Z,s*2.4,s*1.1,s*1.2,0,a);furniture.push([X,Z,X,Z,.5,false])}
 for(let [r,a,h,s] of [[4.9,1.45,1.2,1],[4.6,2.5,.7,1.2],[4.7,.2,.6,1.1],[1.4,5.2,3.1,1.35],[2.1,4.1,2.4,1.2],[4.8,5.5,1.5,1],[4.4,3.4,.4,1.2]]){let [X,Z]=at(r,a);aloe(X,Z,h,s);if(h>2)furniture.push([X,Z,X,Z,.25,false])}
 for(let [r,a,w,h,f] of [[2.6,1.1,1.1,1.25,ORANGE],[3.4,.45,1,1.1,ORANGE],[2.9,5.9,1.15,1.3,ORANGE],[3.6,1.9,.95,1,0],[2.4,2.9,1.2,1.35,0],[3.5,4.6,.9,.9,ORANGE],[.6,1.6,1.1,1.2,0],[4.2,4,.7,.7,0],[4.5,.9,.6,.55,GOLD]]){let [X,Z]=at(r,a);bush(X,Z,w,h,f?0x7c9a4a:0x6d8f45,f)}
 {let [X,Z]=at(4.4,3.05);turned('trim',X,Z,[[.62,-.1],[.5,.5],[.46,1.05],[.05,1.12]],9,0x8a7258,18,.4);furniture.push([X,Z,X,Z,.55,false])}}) // the stump of a big tree

// ---------------------------------------------------------------- the beds between the roads: [x, z, radius of the plants, colour of leaves, of flowers]
const BEDS=[];for(let [a,b,n] of [[[1903.6,10650.2],[1914,10653.4],9],[[1866,10635.4],[1873.6,10637.6],5]])for(let i=0;i<n;i++){let t=(i+.5)/n;BEDS.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+(hash(i,n)-.5)*1.2,.55+.2*hash(n,i),i%3?0x7f9466:0xc9b944,i%3?0x7b6bb0:GOLD])}
for(let i=0;i<5;i++)BEDS.push([1917.6-i*.4,10667+i*1.05,.6,0x86a04e,GOLD]) // yellow flowers at the end of the lawn
for(let [x,z,r,c,f] of BEDS)add(x,z,1.2,()=>bush(x,z,r,.62,c,f))
// the hedge between the lawn and the car park
{let P=[[1892.6,10669.7],[1899,10670.3],[1905.5,10671.4],[1911.5,10673.4]],kit=null;P.slice(1).forEach((b,i)=>{let a=P[i];add((a[0]+b[0])/2,(a[1]+b[1])/2,4,()=>{kit??=CITY.kit([0,0],[1,0]);kit.stretch(a,b,'hedge',{h:.95,t:1.1});furniture.push([...a,...b,.45,false])})})}

// ---------------------------------------------------------------- signs on two posts: [x, z, where who reads it comes from, height of the board, its lines, its colours]
const SIGNS=[[1905.8,10649.2,[1893,10655],1.7,['CONSTANTIA'],['#f3f3ee','#1c1d1f'],1.7,.42],
 [1911.5,10637.5,[1935,10650],1.55,['KIRSTENBOSCH  >','NEWLANDS  >'],['#1f6b46','#f4f4ee'],2.5,.95],[1880.6,10622.6,[1893,10633],1.5,['<  HOUT BAY'],['#1f6b46','#f4f4ee'],2.1,.6],
 [1920.4,10626.6,[1935,10612],1.55,['CONSTANTIA','HOUT BAY  >'],['#1f6b46','#f4f4ee'],2.4,.95]]
for(let [x,z,[X,Z],y,lines,[back,ink],w,h] of SIGNS)add(x,z,1.6,()=>{let l=hypot(X-x,Z-z),u=(X-x)/l,v=(Z-z)/l,f=grid(x,z,-v,u) // its face towards the reader
 level(gnd(x,z));toppling('sign',x,z,()=>{for(let s of [-1,1])pole(0x9ba1a3,x-v*s*w*.36,(y+h)/2,z+u*s*w*.36,.07,y+h+.1,.07)});box_('trim',f,0,0,y,w,h,.05,parseInt(back.slice(1),16))
 let g=[f.uz,-f.ux],s=g[0]*u+g[1]*v>0?0:1,q=look(f,0,s?.03:-.03,s);lines.forEach((t,i)=>words(t,q,0,y+h*(1-(i+.5)/lines.length),w*.9,h/lines.length*.62,ink))})

// ---------------------------------------------------------------- the restaurant
// a along its front from the west, b into it, from the outline on the map
const F=grid(1865.2,10688.2,.9941,.1088),PLAN=[[0,0],[36,0],[36,2.7],[42.6,2.7],[42.6,-1.2],[54.5,-1.2],[54.4,33.1],[14.8,33.1]]
let floor=null
const base=()=>floor??=(q=>q.sort((a,b)=>a-b)[3])([[33,1],[36,4],[41,5],[47,-1],[52,0],[36,16]].map(([a,b])=>townGnd(...F.at(a,b))))+.75
const GABLE=[[3.45,2.75],[2.95,3.75],[2.35,4.75],[1.65,5.6],[.85,6.15],[0,6.3]]
// a thatched wing whose gable at b0 looks at the road: `wide` stretches it, `low` takes the eaves further down on a side
function wing(a0,b0,b1,wide,colour,low=[0,0]){
 let g=GABLE.map(([w,y])=>[w*wide,y])
 for(let s of [-1,1]){let L=[...g];if(low[s<0?0:1])L.unshift([g[0][0]+low[s<0?0:1],g[0][1]-.75*low[s<0?0:1]*.8])
  for(let i=1;i<L.length;i++){let [w0,y0]=L[i-1],[w1,y1]=L[i],l=hypot(w0-w1,y1-y0),n=[(y1-y0)/l,(w0-w1)/l],T9=.36,P=(w,y,o,b)=>at3(F,a0+s*(w+n[0]*o),b,y+n[1]*o),N=[F.ux*s*n[0],n[1],F.uz*s*n[0]]
   face('shell',[P(w0,y0,T9,b0-.6),P(w0,y0,T9,b1),P(w1,y1,T9,b1),P(w1,y1,T9,b0-.6)],N,colour,18,[0,0,.8,.3]);face('trim',[P(w0,y0,0,b0-.6),P(w0,y0,T9,b0-.6),P(w1,y1,T9,b0-.6),P(w1,y1,0,b0-.6)],ahead(F,-1),0x5f574c,18,[0,0,.2,.2])
   face('trim',[P(w0,y0,0,b0-.6),P(w0,y0,0,b0+.1),P(w1,y1,0,b0+.1),P(w1,y1,0,b0-.6)],N.map(v=>-v),0x4a443b)
   if(i===1)face('trim',[P(w0,y0,0,b0-.6),P(w0,y0,0,b1),P(w0,y0,T9,b1),P(w0,y0,T9,b0-.6)],[F.ux*s,-.4,F.uz*s],0x5f574c,18,[0,0,.2,.2])}}
 // the walls under it, black boards in front and white plaster behind
 let W=g[0][0]-.35;mass(F,a0-W,a0+W,b0+.12,b1-.2,-2.5,2.9,WHITE,{top:null});for(let i=1;i<g.length;i++){let [w0,y0]=g[i-1],[w1,y1]=g[i];face('shell',w1?[at3(F,a0-w0,b0,y0),at3(F,a0+w0,b0,y0),at3(F,a0+w1,b0,y1),at3(F,a0-w1,b0,y1)]:[at3(F,a0-w0,b0,y0),at3(F,a0+w0,b0,y0),at3(F,a0,b0,y1)],ahead(F,-1),BLACK)
  face('shell',w1?[at3(F,a0-w0,b1-.2,y0),at3(F,a0+w0,b1-.2,y0),at3(F,a0+w1,b1-.2,y1),at3(F,a0-w1,b1-.2,y1)]:[at3(F,a0-w0,b1-.2,y0),at3(F,a0+w0,b1-.2,y0),at3(F,a0,b1-.2,y1)],ahead(F,1),WHITE)}
 face('shell',[at3(F,a0-W,b0,-2.5),at3(F,a0+W,b0,-2.5),at3(F,a0+W,b0,2.9),at3(F,a0-W,b0,2.9)],ahead(F,-1),BLACK);for(let s of [-1,1])box_('trim',F,a0+s*W,b0+.1,-2.5,.35,5.3,.5,WHITE)
 box_('trim',F,a0,(b0+b1)/2-.3,6.5,.7,.24,b1-b0+.5,0xe6e2d6) // the ridge
 let q=look(F,a0,b0,0),[x,z]=q.at(0,0),n=[q.uz,-q.ux];words('CONSTANTIA NEK',q,0,4.15,3.5*wide,.5,'#efede4')
 opening(x,z,2.35,1.15,.75,...n,WHITE,{round:true,nxw:4,nyw:2,rim:.1,bar:WHITE});opening(x,z,.35,1.5,1.8,...n,WHITE,{round:false,nxw:6,nyw:4,rim:.09,bar:WHITE});for(let s of [-1,1]){let [X,Z]=q.at(s*2.1*wide,0);opening(X,Z,.75,.85,1.35,...n,WHITE,{round:false,nxw:3,nyw:3,rim:.09,bar:WHITE})}}
function restaurant(){level(base())
 wing(36,5,22,1,THATCH,[1.7,0]);wing(47.6,6.3,23.4,1.16,THATCH)
 // the low range between the two, with doors on to the forecourt
 let b=6.9;mass(F,39,44.2,b,20,-2.5,2.5,0x2a2b2c,{top:null,sides:[0,1]})
 face('shell',[at3(F,38.6,b-.7,2.15),at3(F,44.8,b-.7,2.15),at3(F,44.8,b+3.6,4.35),at3(F,38.6,b+3.6,4.35)],[0,1,-.5],THATCH2,18,[0,0,.8,.3]);face('trim',[at3(F,38.6,b-.7,1.85),at3(F,44.8,b-.7,1.85),at3(F,44.8,b-.7,2.15),at3(F,38.6,b-.7,2.15)],ahead(F,-1),0x5f574c,18,[0,0,.2,.2])
 face('shell',[at3(F,38.6,b+3.6,4.35),at3(F,44.8,b+3.6,4.35),at3(F,44.8,20,3.2),at3(F,38.6,20,3.2)],up,THATCH2,18,[0,0,.8,.3])
 for(let [a,w,y,h] of [[40.2,.9,.6,1.4],[41.9,1.7,0,2.02],[43.6,.9,.6,1.4]]){let q=look(F,a,b,0),[x,z]=q.at(0,0);opening(x,z,y,w,h,q.uz,-q.ux,WHITE,{round:false,nxw:Math.round(w/.3),nyw:Math.round(h/.34),rim:.09,bar:WHITE})}
 // the range that runs off to the west behind the terrace, and the kitchens at the back under flat roofs
 mass(F,16,33,12.5,21,-2.5,2.9,WHITE,{top:null});for(let s of [-1,1]){let m=16.75,e=5.1;face('shell',[at3(F,15.4,m+s*e,2.65),at3(F,33.2,m+s*e,2.65),at3(F,33.2,m,5.7),at3(F,15.4,m,5.7)],[-F.uz*s*.6,1,F.ux*s*.6],THATCH2,18,[0,0,.8,.3]);face('trim',[at3(F,15.4,m+s*e,2.3),at3(F,33.2,m+s*e,2.3),at3(F,33.2,m+s*e,2.65),at3(F,15.4,m+s*e,2.65)],ahead(F,s),0x5f574c,18,[0,0,.2,.2])}
 face('shell',[at3(F,16,12.5,2.8),at3(F,16,21,2.8),at3(F,16,16.75,5.6)],aside(F,-1),WHITE);box_('trim',F,24.3,16.75,5.6,17.8,.22,.6,0xe6e2d6);for(let a of [18.5,22,25.5,29]){let q=look(F,a,12.5,0),[x,z]=q.at(0,0);opening(x,z,.1,2.4,2.3,q.uz,-q.ux,0x2a2b2c,{round:false,nxw:4,nyw:1,rim:.12,bar:0x2a2b2c})}
 mass(F,15.5,54,21,32.8,-3,3.3,0xe4e0d6,{top:0x55575a});box_('trim',F,34.8,26.9,3.3,38.4,.35,11.6,0x4b4d50)
 box_('trim',F,32.4,10.4,-.2,1.05,6.6,.9,0xa8714f,20);box_('trim',F,32.4,10.4,6.4,1.25,.22,1.1,0x9a6647)} // the brick chimney
function forecourt(){level(base());let K=CITY.kit([0,0],[1,0]),w=(...p)=>F.at(...p)
 // the floor of the terrace and of the space before the doors, held by a wall of yellow stone and by low white ones
 let Q=(a,b,y)=>at3(F,a,b,y),deck=(a0,a1,b0,b1,c)=>face('trim',[Q(a0,b0,0),Q(a1,b0,0),Q(a1,b1,0),Q(a0,b1,0)],up,c,20,[1,1,1,1]);deck(3,33.4,.4,12.5,0xa98c78);deck(33.4,53.4,-1,6.95,0xb09a86)
 for(let [a0,a1,b,c,y] of [[3,32.2,.4,SAND,.55],[42.8,53.4,-1.2,WHITE,.85]]){box_('trim',F,(a0+a1)/2,b,-2.2,a1-a0,2.2+y,.42,c,c===SAND?25:8);if(c===WHITE)box_('trim',F,(a0+a1)/2,b,y,a1-a0+.1,.1,.55,WHITE);furniture.push([...w(a0,b),...w(a1,b),.3,false])}
 box_('trim',F,53.3,2.6,-2.2,.42,3.05,7.4,WHITE);furniture.push([...w(53.3,-1),...w(53.3,6.2),.3,false]);box_('trim',F,3.1,6.5,-2.2,.42,2.8,12,SAND,25);furniture.push([...w(3.1,.4),...w(3.1,12.4),.3,false])
 box_('trim',F,38,-1.2,-2.2,2.4,3.05,.42,WHITE);furniture.push([...w(36.9,-1.2),...w(39.1,-1.2),.3,false])
 for(let a=44;a<53;a+=1.5){let [x,z]=w(a,-.5);shape(shrub,tint(0x7f9a4c,.95+.2*hash(a,3)),x,base()-gnd(x,z)+1,z,1.7,1.1,1.1,0,a)}
 for(let i=0;i<5;i++)box_('trim',F,34.6,.15-i*.36,-2,3.2,2-.15*(i+1),.38,0x9c5a45,20) // the steps
 for(let a=4;a<32;a+=1.6){let [x,z]=w(a,-.35);shape(shrub,tint(a%3<1.5?0x8fa05c:0x74904a,.95),x,.5,z,1.3,1.1,1,0,a)}
 // dark sunshades over tables
 for(let [a,b] of [[7,3.6],[12,3.8],[17,3.6],[22,3.8],[27,3.6],[9.5,8.3],[14.5,8.4]]){hip(F,a-2.1,a+2.1,b-2.1,b+2.1,2.35,.75,0x3b3d40,21,0,0,0x2e3033);let [x,z]=w(a,b);column(F,a,b,0,3.02,.05,0x6d5842,6);box_('trim',F,a,b,.72,1.5,.06,.9,0x9b7a56);box_('trim',F,a,b,0,.1,.72,.1,0x2e3033);furniture.push([x,z,x,z,.6,false])}}
// where people can stand: the terrace, the space before the doors, and the steps
{let q=[[2.8,-2],[54,-2],[54,12.6],[2.8,12.6]].map(v=>F.at(...v)),X=q.map(v=>v[0]),Z=q.map(v=>v[1])
 ;(CITY.shelves??=[]).push([Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z),(x,z)=>{let [a,b]=F.back(x,z);if(a<3||a>53.4||b>12.5||b<-1.65)return NaN;if(a>33&&a<36.2&&b<.33)return base()-.15*(1+Math.floor((.33-b)/.36));return b>(a>33.4?-1:.4)?base():NaN}])}

// ---------------------------------------------------------------- the palms, and tall trees that the picture of the crowns misses
const PALMS=[[1906.5,10672.6,15.5,3.4],[1898.6,10675.4,9.6],[1921.5,10667,9]]

const mine=(x,z,i,j)=>Math.floor(x/500)===i&&Math.floor(z/500)===j
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='kirstenbosch'||i!==3||j!==21)return
 for(let b of data.B){let m=b[2].reduce(([x,z],q)=>[x+q[0]/b[2].length,z+q[1]/b[2].length],[0,0]);if(!near(...m,1892,10706,16)||b[1]<800)continue
  b[0]=1;b[3]='';b[5]='yes';b[2]=PLAN.map(q=>F.at(...q));b.paint=WHITE;b.route=true;b.draw=()=>{try{restaurant()}finally{level(0)}}
  let R=[[32.6,5,39.4,22],[43.7,6.3,51.5,23.4],[39,6.9,44.2,21],[16,12.5,33,21],[15.5,21,54,32.8]];b.carWalls=R.flatMap(([a,b,c,d])=>[[a,b],[c,b],[c,d],[a,d]].map((q,k,l)=>[F.at(...q),F.at(...l[(k+1)%4])]))}
 (data.local??=[]).push([...F.at(27,4),29,()=>{try{forecourt()}finally{level(0)}}])
 for(let [x,z,r,fn] of PIECES)data.local.push([x,z,r,fn])
 // kerbs in black and white round the circle and along the beds
 data.curbs=(data.curbs||[]).flatMap(p=>{let out=[],now=null,was=null;for(let k=1;k<p.length;k++){let [a,b]=[p[k-1],p[k]],l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/3));for(let e=0;e<n;e++){let q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],u=q(e/n),v=q((e+1)/n),two=near((u[0]+v[0])/2,(u[1]+v[1])/2,...MID,31);if(two!==was||!now){now=two?[[...u,1]]:[u];out.push(now);was=two}now.push(v)}}return out})
 let bare=(x,z)=>near(x,z,...MID,9.4)||BEDS.some(b=>near(x,z,b[0],b[1],1.6))||(([a,b])=>a>1&&a<56&&b>-3&&b<35)(F.back(x,z))
 data.trees=(data.trees||[]).filter(([x,z])=>!bare(x,z)&&!PALMS.some(p=>near(x,z,p[0],p[1],3)));for(let [x,z,h,w] of PALMS)if(mine(x,z,i,j))data.trees.push(w?[x,z,1,h,w]:[x,z,1,h])
 if(data.lamps)data.lamps=data.lamps.filter(([x,z])=>!near(x,z,...MID,10))})
})()
