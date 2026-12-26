'use strict'
// The top of Buitengracht Street, read by eye off street pictures and pictures from above, which were only looked at.
// On the side of the Bo-Kaap the houses stand on a terrace: a street of its own runs in front of them behind a wall of rough
// stone, up to three metres above the main road, with a railing on it, three flights of steps, and old fig trees and parked
// cars at its foot. UP counts along that upper street from its first point in the map, near Carisbrook Street, down towards
// Wale Street: [s, d], metres along it and metres to its right, where the wall is. The houses stand below zero.
// CITY counts along the carriageway that leads up from the Foreshore, for the last stretch of the other side, from Buiten
// Street to Buitensingel: a car park, a crèche, a yard of used cars. Loaded before city/buitengracht.js, which cuts the rows.
{
const {old,late,plain,glassy,deck,WHITE,IRON,survey,on,all}=CITY.fronts,M=CITY.mason,TAR=0,SLABS=1,EARTH=27,GRAVEL=13
const each_=(e,bay,fn)=>{let n=Math.max(1,Math.floor(e.l/bay+.5)),w=e.l/n;for(let i=0;i<n;i++)fn(((i+.5)/n-.5)*e.l,w,i)}
const glass=(e,m,a,w,[y0,y1],across,up,col=0x3a464e,o=.06,bar=.05)=>{M.level(m.y0);M.strip('trim',e.x+a*e.nz+o*e.nx,e.z-a*e.nx+o*e.nz,w,e.nx,e.nz,y0,y1,col,19,[across,up,bar,.3])}
const cot={...old,floors:1,high:4.1,kind:4,bay:3.2,frac:.36,sill:.8,head:2.7,top:1,shops:false} // a Bo-Kaap cottage with a parapet
const heads=(bay,h=2.75,col=WHITE)=>on(3,(e,m,put)=>each_(e,bay,a=>{put(a,.01,h,.34,1.5,.12,col);for(let k of [-1,1])put(a+k*.68,.01,.75,2.1,.2,.08,col)}))
const garage=(at,w,h,col)=>(e,m,put)=>{put(at*e.l,.02,-.3,h,w,.08,col);for(let k=1;k<4;k++)put(at*e.l,.08,-.3+k*h/4,.05,w-.1,.03,0x5a5d5f)}

const HOUSES=[
 [35,-9.4,{...old,floors:2,high:3.4,wall:0xf0ede6,trim:WHITE,kind:4,bay:3.4,frac:.36,top:0,flat:false,roof:0x8c4a38,shops:false}],
 [48,-11.2,{...cot,wall:0xe9dcc2,trim:WHITE,flat:false,top:0,roof:0x9aa09f}],
 [74,-10.6,{...old,look:'manor',floors:2,high:3.5,wall:0xa9b7c0,trim:0xe9edee,kind:4,bay:3.6,frac:.36,sill:.6,head:2.8,top:0,flat:false,roof:0x6f7478,shops:false,stoep:deck(0xe9edee,{column:'slim',rail:'balusters',slab:0xc9d2d6,deep:2.2})}],
 // the block of beige concrete with its garages, slots of windows and a storey set back on top
 [97,-6,{...late,floors:4,high:3.3,wall:0xcdbfa6,trim:0xb7aa93,kind:0,top:.5,shops:false,more:on(7,(e,m,put)=>{for(let [a,y,w,h] of [[-.34,3.7,1.1,2.4],[-.05,3.9,.9,2],[-.05,7,.9,2.1],[-.34,7.1,1.1,2.1]])glass(e,m,a*e.l,w,[y,y+h],1,2,0x33393d)
   glass(e,m,.27*e.l,e.l*.36,[3.6,9.4],3,4,0x3c464c);glass(e,m,.1*e.l,e.l*.6,[10.3,12.6],5,1,0x3c464c);put(.27*e.l,.01,9.4,.4,e.l*.42,1,0xb7aa93);garage(.24,3.6,2.8,0xb9a98d)(e,m,put);garage(-.3,3,2.8,0x33363a)(e,m,put)})}],
 [124.5,-6,{...cot,wall:0x1f8f9c,trim:0xe4f0ee,crown:[[.5,3.4,1.1,'round']],belt:[[4.1,4.4,.2,0x1a7f8b]],more:heads(3.2,2.75,0xd9ecea)}],
 [131.5,-6,{...cot,wall:0xd9d2c2,trim:WHITE,belt:[[4.1,4.4,.2,0xc9c1ae]],more:heads(3.2)}],
 [140,-6,{...cot,wall:0x93a58c,trim:0xe6eadf,high:4.3,crown:[[.5,4,1.7,'round']],belt:[[4.3,4.6,.2,0x84967d]],more:heads(3.2,2.75,0xe6eadf)}],
 [147,-7.6,{...cot,wall:0x5f7683,trim:0xdfe5e7,more:heads(3.2)}],
 [154,-10.4,{...cot,wall:0xd3bfc9,trim:WHITE,more:heads(3.4)}],
 [162.5,-5.6,{...cot,floors:2,high:3.5,wall:0xeceae4,trim:WHITE,bay:3}],
 [169.5,-5.8,{...cot,wall:0xe3d3a6,trim:WHITE,more:heads(3.2)}],
 // three storeys of glass between white walls, the red brick factory with its stepped top, a long white store
 [181.5,-6,{...glassy,floors:3,high:3.5,wall:0xeeeeeb,trim:0x4c5356,bay:1.6,frac:.94,sill:.2,head:3.2,top:1.1,shops:false,more:on(9,(e,m,put)=>{for(let k of [-1,1])put(k*(e.l/2-.9),.01,-1,12.6,1.8,.3,0xf0efec);put(-e.l*.2,.03,-.4,3,3.2,.2,0xe6e6e2);for(let k=0;k<6;k++)put(-e.l*.2,.24,k*.45,.08,3.1,.06,0x9aa0a2)})}],
 [196,-6,{...plain,floors:3,high:3.7,wall:0x8e4633,brick:true,trim:0xb0553f,kind:3,bay:2.9,frac:.66,sill:1.1,head:2.9,top:.6,shops:false,belt:[[3.2,3.9,.05,0xa24a36],[7,7.6,.05,0xa24a36],[10.7,11.1,.05,0xa24a36]],
  more:on(9,(e,m,put)=>{[[.98,1],[.72,1.1],[.46,1.1],[.2,1]].reduce((y,[w,h])=>{put(0,-.34,y,h,e.l*w,.36,0x8e4633,2);return y+h},11.6);garage(-.3,3.6,2.9,0x2f3236)(e,m,put);put(.36*e.l,.02,-.3,2.5,1.2,.1,0x23272a)}),signs:[[.62,2.9,2.4,.6,'Rest Factory',.05,0xf0efeb]]}],
 [215,-5.8,{...cot,high:4.6,wall:0xe9e7e0,trim:0x7a5f48,bay:4.6,frac:.34,sill:.7,head:3.1,top:1.1,belt:[[4.5,4.75,.25,0xd6d2c6]]}],
 // number 212: grey offices with strips of windows round the corner of Orphan Street
 [234,-6,{...late,corner:'Orphan Street',floors:3,high:3.6,wall:0x55595e,trim:0x6d7277,kind:3,bay:2.6,frac:.94,sill:1,head:2.7,top:1.3,shops:false,belt:[[-1.5,.5,.1,0x474b50]],signs:[[.3,11.2,1.8,.7,'212',.06,0x55595e]]}],
 [263,-5.5,{...cot,corner:'Orphan Street',wall:0xefeeea,trim:WHITE,top:.6,bay:3.6,frac:.6}],
 // a pale blue house on its own two garages, and cottages in white, terracotta and orange
 [272,-6,{...old,floors:2,high:3,wall:0x9fc0d9,trim:0x9fc0d9,kind:0,top:0,flat:false,roof:0xb9b7b0,shops:false,more:on(6,(e,m,put)=>{garage(-.27,2.6,2.3,0xb7d0e2)(e,m,put);garage(.27,2.6,2.3,0xe3e3ea)(e,m,put);put(0,.02,-.2,2.3,1.1,.08,0x3b4146);for(let a of [-.3,0,.3])put(a*e.l,.02,3.3,2.2,a?2.2:1.1,.08,0xa0622e);for(let a of [-.48,-.16,.16,.48])put(a*e.l*.97,.35,-.4,4.2,.4,.7,0x9fc0d9);put(0,.55,2.7,.9,e.l,.2,0x9fc0d9)})}],
 [280,-6,{...cot,wall:0xe9e6dd,trim:WHITE,flat:false,top:0,roof:0xb9b7b0,high:3.4}],
 [288.5,-6,{...cot,wall:0xf2f0ea,trim:WHITE,flat:false,top:0,roof:0xc5c4be,high:3.4}],
 [297.5,-8,{...cot,wall:0xb8573a,trim:0xe6cfa8,flat:false,top:0,roof:0xb7b5ae,high:3.6}],
 [306.5,-5.6,{...cot,wall:0xe08a2c,trim:WHITE,flat:false,top:0,roof:0xc5c4be,high:3.6}],
 [316.5,-5.4,{...late,corner:'Buiten Street',floors:2,high:3.5,wall:0xeeeeea,trim:0x5a7f9c,kind:3,bay:3.2,frac:.7,sill:1,head:2.6,top:.8,shops:false}],
 // below Buiten Street: two lime green cottages, a pair with a veranda, a white gable and the lamp shop at Bloem Street
 [341.5,-5.4,{...cot,corner:'Buiten Street',wall:0xa9b53a,trim:0xe8ecc4,crown:[[.5,3,.7,'step']],more:heads(3.2,2.75,0xe8ecc4)}],
 [349,-5.3,{...cot,wall:0xb7bd4f,trim:0xe8ecc4,more:heads(3.2,2.75,0xe8ecc4)}],
 [361,-5.3,{...cot,wall:0x55595d,trim:WHITE,flat:false,top:0,roof:0x9b9fa0,stoep:deck(WHITE,{column:'slim',rail:'balusters',lean:0x8d9294,deep:1.5}),signs:[[.3,4.3,2.6,1,'AM Studio',.3,0x3b3e42]]}],
 [384,-5.4,{...cot,corner:'Bloem Street',high:4.3,wall:0xefeeea,trim:0x4b4f52,bay:3,frac:.6,sill:1,head:2.7,crown:[[.18,6,1.9,'point']],signs:[[.8,3.4,3.6,.7,'Glow Lighting',.06,0xf4f3ef]]}]
]
const UP=survey({name:'Buitengracht Street',nth:2,from:3,to:470,front:6,outward:40,within:5,rows:HOUSES.map(([s,d,front])=>[s,Math.sign(d),front,Math.abs(d)])})
const LOW=survey({name:'Buitengracht Street',nth:1}) // the carriageway below the wall
// how far the terrace lies above the slope of the town
const LIFT=[[0,0],[14,.7],[73,1.7],[133,2.5],[213,2.5],[253,2.4],[293,2.9],[318,3],[333,2.6],[373,1.6],[396,.6],[408,0]],WALL=3.8,DEEP=-42,END=407
const lift=s=>{for(let i=1;i<LIFT.length;i++){let [a,u]=LIFT[i-1],[b,v]=LIFT[i];if(s<=b)return s<=a?u:u+(v-u)*(s-a)/(b-a)}return 0}
if(UP&&LOW&&UP.row[2].length<20){
 const [P0,P1]=[UP.spot(0,0),UP.spot(END,0)],len=Math.hypot(P1[0]-P0[0],P1[1]-P0[1]),dx=(P1[0]-P0[0])/len,dz=(P1[1]-P0[1])/len
 const high=(x,z)=>{let [s,d]=UP.along(x,z);return townGnd(x,z)+lift(s)*Math.max(0,Math.min(1,(d-DEEP)/(-8-DEEP)))}
 const above=(x,z)=>{let u=x-P0[0],v=z-P0[1],a=u*dx+v*dz,b=dx*v-dz*u;if(a<-4||a>len+4||b>14||b<DEEP-10)return NaN;let [s,d]=UP.along(x,z);return s>.5&&s<END&&d<WALL&&d>DEEP?high(x,z):NaN}
 const ends=[UP.spot(0,DEEP),UP.spot(0,WALL),UP.spot(END,DEEP),UP.spot(END,WALL)],X=ends.map(q=>q[0]),Z=ends.map(q=>q[1]),box=[Math.min(...X)-6,Math.max(...X)+6,Math.min(...Z)-6,Math.max(...Z)+6]
 ;(CITY.shelves??=[]).push([...box,above,high])
 {let was=CITY.terraces;CITY.terraces=(x,z)=>{let y=was?.(x,z);if(y)return y;if(x<box[0]||x>box[1]||z<box[2]||z>box[3])return 0;let h=above(x,z);return h===h?h-townGnd(x,z):0}}

 // the ground from the wall to the kerb of the road below: beds of bare earth round the trees, and bays between them
 const far=s=>{let [,d]=LOW.along(...UP.spot(s,0));return Math.abs(d)-4.9} // where that kerb is
 const FIGS=[[9,10,9],[20,11,10],[30,12,11],[44,11,10],[57,12,11],[70,12.5,12],[84,11,10],[99,12,11],[150,8,6.5],[208,9,8],[224,8,6],[291,11.5,11],[318,13,13],[366,16,17],[389,16,17]]
 const STAIRS=[[156,166],[236,249],[320.5,334]],TOP=1.5,step=(s,m=0)=>STAIRS.some(([a,b])=>s>a-1.2-m&&s<b+TOP+1+m)
 const yards=[];for(let s=0;s<END;s+=5.6){let e=Math.min(END,s+5.6),m=(s+e)/2,tree=FIGS.some(f=>Math.abs(f[0]-m)<3.4);yards.push([s,e,WALL,Math.min(far(s),far(e)),tree||m>150&&step(m,1)===false&&m%3<.4?EARTH:TAR])}
 yards.push(...[0,1,2,3].flatMap(k=>[[168+k*8,176+k*8,29,54,GRAVEL],[294+k*8,302+k*8,29,64,TAR]])) // the car yard and the car park across the road
 Object.assign(UP,{kerbs:[[0,4,3.55]],lanes:[[0,5.6,-1.1]],walks:[[-1,3,470,5.3,SLABS],[1,3,END,WALL,SLABS]],bays:[[1,24,150,.86],[1,168,232,.86],[1,252,316,.86],[1,338,400,.86]],yards})
 CITY.road(UP);CITY.fronts.name(UP.rows)
 Object.assign(CITY.signColours??={},{'Rest Factory':['#f0efeb','#8e4633'],'212':['#55595e','#e8eaeb'],'AM Studio':['#3b3e42','#e3c94a'],'Glow Lighting':['#f4f3ef','#4b4f52'],'Bo-Kaap Crèche':['#5d8fd0','#ffffff'],'Car Sales':['#ffffff','#b5302a']})

 // the wall itself in pieces of four metres, its coping and the green railing on it, open at the head of every flight of steps
 const STONE=[0x847868,0x7a7064,0x8d8070],COPE=0xb3aea2,GREEN=0x22332d
 function wall(a,b){
  let [x0,z0]=UP.spot(a,WALL),[x1,z1]=UP.spot(b,WALL),l=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l,nx=-uz,nz=ux,top=s=>{let q=UP.spot(s,WALL-.3);return high(...q)},t0=top(a),t1=top(b),gap=STAIRS.some(([,e])=>a>=e-.05&&b<=e+TOP+.05)
  let P=(t,o,y)=>[x0+ux*l*t+nx*o,y,z0+uz*l*t+nz*o],foot=t=>townGnd(...[0,2].map(k=>P(t,.3,0)[k])),f0=foot(0)-.5,f1=foot(1)-.5,up=gap?.02:.32
  M.face('trim',[P(0,.25,f0),P(1,.25,f1),P(1,.25,t1+up),P(0,.25,t0+up)],[nx,0,nz],STONE[Math.floor(hash(a,3)*3)],25)
  M.face('trim',[P(0,-.2,t0-.2),P(1,-.2,t1-.2),P(1,-.2,t1+up),P(0,-.2,t0+up)],[-nx,0,-nz],STONE[1],25)
  M.face('trim',[P(0,-.27,t0+up+.02),P(1,-.27,t1+up+.02),P(1,.32,t1+up+.02),P(0,.32,t0+up+.02)],[0,1,0],COPE)
  if(gap)return
  for(let o of [-.27,.32])M.face('trim',[P(0,o,t0+up-.12),P(1,o,t1+up-.12),P(1,o,t1+up+.02),P(0,o,t0+up+.02)],[nx*o,0,nz*o],COPE)
  for(let h of [.18,1.12])M.bar(P(0,0,t0+up+h),P(1,0,t1+up+h),.05,GREEN)
  let n=Math.max(1,Math.round(l/.17));for(let i=0;i<n;i++){let t=(i+.5)/n,y=t0+(t1-t0)*t+up;M.face('rail',[P(t-.055/l,0,y+.02),P(t+.055/l,0,y+.02),P(t+.02/l,0,y+1.4),P(t-.02/l,0,y+1.4)],[nx,0,nz],GREEN,13);M.face('rail',[P(t-.055/l,-.01,y+.02),P(t+.055/l,-.01,y+.02),P(t+.02/l,-.01,y+1.4),P(t-.02/l,-.01,y+1.4)],[-nx,0,-nz],GREEN,13)}
  M.bar(P(0,0,t0+up-.05),P(0,0,t0+up+1.48),.09,GREEN)
  furniture.push([x0,z0,x1,z1,.22,false])}
 const cuts=[1,END-.5,...STAIRS.flatMap(([,b])=>[b,b+TOP])];for(let s=4;s<END-2;s+=4)if(!cuts.some(c=>Math.abs(c-s)<1.2)&&!STAIRS.some(([,b])=>s>b&&s<b+TOP))cuts.push(s);cuts.sort((a,b)=>a-b)
 let flights;const climb=()=>flights??=STAIRS.map(([a,b])=>{let D=WALL+1.2,t=high(...UP.spot(b+.7,WALL-.3))+.02;return CITY.stairs([[...UP.spot(a,D),townGnd(...UP.spot(a,D))],[...UP.spot(b,D),t],[...UP.spot(b+TOP,D),t]],1.6,{look:'stone',rail:'both',kerb:.12,open:(x,z)=>{let [s,d]=UP.along(x,z);return s>b&&d<D}})})
 // the flight that the map has here goes along the wall in the open
 for(let k in CITY.flights?.at||{})CITY.flights.at[k]=CITY.flights.at[k].filter(n=>{let r=CITY.flights.rows[n];return !(Math.hypot(r[3]-2470.4,r[4]-1078.4)<1&&Math.hypot(r[5]-2479.5,r[6]-1068.3)<1)})

 // ---- the other side, from Buiten Street up to Buitensingel
 const ONE=[0,1].map(nth=>survey({name:'Buitengracht Street',nth,from:1515,to:1690,front:6,outward:50,within:6,rows:[]})).find(st=>st?.row[2][0][1]<0)
 ONE.turn=(s,d=0)=>{let [a,b]=ONE.spot(s-1.5,d),[u,v]=ONE.spot(s+1.5,d);return Math.atan2(u-a,v-b)}
 ONE.rows=[
  [1557,-7,{...old,look:'manor',floors:1,high:4.2,wall:0xecebe6,trim:0xb9553a,kind:4,bay:3.3,frac:.4,sill:1.2,head:2.5,top:0,flat:false,roof:0x9b968a,shops:false,more:on(9,(e,m,put)=>{put(e.l*.1,.02,3.3,.14,e.l*.7,1.1,0x9c2f2a);each_(e,3.3,a=>{for(let k=-2;k<3;k++)put(a+k*.26,.06,1.15,1.4,.03,.03,0xb9764a)})}),signs:[[.25,2.6,3.6,.9,'Bo-Kaap Crèche',.08,0x5d8fd0]]}],
  [1576,-19,{...late,corner:'Orphan Street',floors:4,high:3.3,wall:0x55585c,trim:0x7b7f83,kind:3,bay:3,frac:.8,sill:.7,head:2.7,top:.8,shops:false}],
  [1580,-7,{...late,corner:'Orphan Street',floors:4,high:3.3,wall:0x5d6065,trim:0x8b9094,kind:3,bay:3,frac:.86,sill:.5,head:2.8,top:.8,shops:false,rails:'bars',belt:[[-1.5,3.1,.05,0x474a4e]]}]
 ].map(([s,d,f])=>[s,Math.sign(d),f,Math.abs(d)]);CITY.fronts.name(ONE.rows)
 const PALE=0x8d9396,spears=(l,h=1.9)=>{let out=[];for(let i=1;i<l.length;i++){let [a,b]=[l[i-1],l[i]].map(q=>ONE.spot(...q)),n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3);for(let k=0;k<n;k++){let Q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];out.push([Q(k/n),Q((k+1)/n),h])}}return out}
 const fence=([[x,z],[u,v],h])=>{let l=Math.hypot(u-x,v-z),nx=-(v-z)/l,nz=(u-x)/l,P=(t,o,y)=>[x+(u-x)*t+nx*o,gnd(x+(u-x)*t,z+(v-z)*t)+y,z+(v-z)*t+nz*o];for(let y of [.3,h-.4])M.bar(P(0,0,y),P(1,0,y),.05,PALE);M.bar(P(0,0,-.3),P(0,0,h+.05),.09,PALE)
  for(let i=0,n=Math.round(l/.19);i<n;i++){let t=(i+.5)/n;for(let s of [-1,1])M.face('rail',[P(t-.06/l,s*.03,.12),P(t+.06/l,s*.03,.12),P(t+.03/l,s*.03,h),P(t-.03/l,s*.03,h)],[nx*s,0,nz*s],PALE,13)}furniture.push([x,z,u,v,.1,false])}
 const PARK=[...spears([[1547.6,-14],[1547.6,-36],[1519.5,-36],[1519.5,-7.4],[1527,-7.4]]),...spears([[1531.4,-7.4],[1547.6,-7.4]])] // open where the cars come in
 // shade sails over the first row of the used cars
 const sail=(s,d)=>{let c=[[-4,-3.4],[4,-3.4],[4,3.4],[-4,3.4]].map(([a,b])=>ONE.spot(s+a,d+b)),g=gnd(...ONE.spot(s,d)),mid=ONE.spot(s,d),peak=[mid[0],g+4,mid[1]];c.forEach((a,i)=>{let b=c[(i+1)%4];for(let k of [1,-1])M.face('trim',[[a[0],g+2.9,a[1]],[b[0],g+2.9,b[1]],peak],[0,k,0],0xb7b4aa,13);M.bar([a[0],gnd(...a)-.2,a[1]],[a[0],g+2.95,a[1]],.1,PALE);furniture.push([...a,...a,.1,false])})}

 CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
  if(area!=='bowl'||data.upper||box[0]>i*500+650||box[1]<i*500-150||box[2]>j*500+650||box[3]<j*500-150)return;data.upper=true
  let mine=(x,z)=>x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500,piece=(x,z,r,fn)=>{if(mine(x,z))(data.local??=[]).push([x,z,r,fn])},tree=(q,...t)=>{if(mine(...q))(data.trees??=[]).push([...q,...t])}
  let strip=(x,z)=>{let [s,d]=UP.along(x,z);return s>1&&s<END&&d>-5.2&&d<far(s)+.4},yard=(x,z)=>{if(!ONE.near(x,z))return false;let [s,d]=ONE.along(x,z);return d<-5.5&&d>-42&&(s>1517&&s<1549||s>1641&&s<1682)}
  data.trees=(data.trees||[]).filter(([x,z])=>!strip(x,z)&&!yard(x,z));if(data.walls)data.walls=data.walls.filter(([x,z])=>!strip(x,z)&&!yard(x,z))
  UP.lay(data,i,j)
  for(let k of ['lamps','signs','things'])data[k]=(data[k]||[]).filter(([x,z])=>{let [s,d]=UP.along(x,z);return !(s>1&&s<END&&d>2.6&&d<far(s)-.2)})
  data.B=data.B.filter(b=>{let [x,z]=b[2][0];if(b[1]>60||!ONE.near(x,z))return true;let [s,d]=ONE.along(x,z);return !(s>1640&&s<1660&&d<-8&&d>-20)}) // a shed in the middle of the yard
  let part=[i*500-150,j*500-150,i*500+650,j*500+650];CITY.fronts.dress(UP,data.B,part);CITY.fronts.dress(ONE,data.B,part)
  cuts.forEach((a,k)=>{let b=cuts[k+1];if(b)piece(...UP.spot((a+b)/2,WALL),3,()=>wall(a,b))})
  for(let f of climb())for(let p of f.local)piece(...p)
  // the figs stand below the wall with half their crown over it, and must not be lifted with the terrace
  for(let [s,h,w] of FIGS){let q=UP.spot(s,WALL+1.7);piece(...q,w/2+2,()=>{let up=CITY.terraces;CITY.terraces=null;try{streetTree(...q,h,w)}finally{CITY.terraces=up}})}
  let car=(q,r)=>{if(mine(...q))(data.cars??=[]).push([...q,r])}
  for(let s=9;s<396;s+=5.8)if(!FIGS.some(f=>Math.abs(f[0]-s)<4.4)&&!step(s,2)&&hash(s,8)<.8)car(UP.spot(s,(WALL+far(s))/2+.35),UP.turn(s))
  for(let s of [40,82,118,152,190,226,268,300,336,372]){let q=UP.spot(s,-4.35);if(mine(...q))(data.lamps??=[]).push([...q,UP.turn(s)+PI/2])}
  // the car park with its date palm, and the used cars in their rows
  for(let e of PARK)piece((e[0][0]+e[1][0])/2,(e[0][1]+e[1][1])/2,2,()=>fence(e))
  tree(ONE.spot(1536,-9.6),1,8.5,8);for(let [s,d,h] of [[1522,-11,10],[1523,-20,9],[1545,-34,8],[1531,-34,8]])tree(ONE.spot(s,d),-1,h,h*.8)
  for(let d of [-17,-30])for(let s=1525;s<1546;s+=2.8)if(hash(s,d)<.45)car(ONE.spot(s,d),ONE.turn(s)+PI/2)
  for(let [d,p] of [[-10.4,.95],[-17,.9],[-25.5,.8]])for(let s=1645;s<1674;s+=2.9)if(hash(s,d)<p)car(ONE.spot(s,d),ONE.turn(s)+PI/2+(d<-20?PI:0))
  for(let s of [1649,1658])piece(...ONE.spot(s,-17),7,()=>sail(s,-17));for(let [s,d,h] of [[1669,-33,11],[1676,-30,12],[1680,-24,11],[1647,-34,9]])tree(ONE.spot(s,d),-1,h,h*.6)})
}
}
