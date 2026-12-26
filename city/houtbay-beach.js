'use strict';
// Main Road in Hout Bay from the filling station to the Chapmans Peak Hotel: the yellow row, the flats over the beach shops, the
// restaurants, the building sites, and the trees and walls between them. Outlines come from the map. Fronts, heights, colours and
// trees follow Street View of October 2026 and aerial pictures, looked at only. Names are plain lettering, never logos.
// Everything is put into the tables of city/houtbay-village.js, which has to load first.
{
const {grid,at3,face,ahead,aside,box_,mass,flat,opening,level,around,strip,hip,turned,bar}=CITY.mason
const {front,ground,sheet,stands,rail,sash,ridged,door,umbrella,LILY}=CITY.houtKit
const {near,middle,shell,pane,dark,label,plate,SHOPS,rosette,bush,rock,put,pairs,big,green,SEEN,DRAWN,GONE,BARE,LAWN,K,WHITE,SHEETS,DARK,LEAF,DEEP,OLIVE}=CITY.houtVillage
const CUTS=[] // [middle of the outline, what is solid of it]: where an arcade or a terrace lies inside the outline of the map
const wallAt=(a,b,r=.12)=>furniture.push([...a,...b,r,false])
// rows of windows on every side of an outline that is long enough; no: sides to leave out, by the way they face
const rows=(p,ys,{w=1.4,h=1.3,every=3.6,frame=0xf1eee6,colour=0xf1eee6,nx=2,ny=1,no}={})=>around(p,(x,z,l,u,v)=>{
 if(l<2.6||no?.(u,v,x,z))return;let n=Math.max(1,Math.round(l/every));for(let i=0;i<n;i++){let t=((i+.5)/n-.5)*l;for(let y of ys)opening(x+t*v+u*.03,z-t*u+v*.03,y,w,h,u,v,colour,{round:false,nxw:nx,nyw:ny,bar:frame,rim:.09})}})
// a roof with its ridge along b, and the walls under its ends
function ridgeB(f,a0,a1,b0,b1,y,rise,colour,wall,type=11){let P=(a,b,h)=>at3(f,a,b,h),m=(a0+a1)/2;for(let s of [-1,1]){let e=m+s*(a1-a0)/2;sheet([P(e,b0,y),P(e,b1,y),P(m,b1,y+rise),P(m,b0,y+rise)],[f.ux*s*rise,(a1-a0)/2,f.uz*s*rise],colour,type)}
 if(wall!==undefined)for(let [b,s] of [[b0,-1],[b1,1]])face('shell',[P(a0,b,y),P(a1,b,y),P(m,b,y+rise)],ahead(f,s),wall)}
// white or dark balusters under a rail, along a at the depth b
const balusters=(f,a0,a1,b,y,colour,high=1,gap=.22,w=.05)=>{let n=Math.max(2,Math.round((a1-a0)/gap));for(let i=0;i<=n;i++)box_('trim',f,a0+(a1-a0)*i/n,b,y,w,high,w,colour);box_('trim',f,(a0+a1)/2,b,y+high-.04,a1-a0+.05,.08,.1,colour)}

// ---------------------------------------------------------------- the filling station: the slim board with the prices, and its corner
put(-2265.8,14310.4,6,()=>{let f=grid(-2265.8,14310.4,.757,.653);level(gnd(-2265.8,14310.4));box_('trim',f,0,0,-.3,1.7,4.2,.36,0x4b5056);box_('trim',f,0,0,3.9,1.7,1.5,.38,0xf2551f);box_('trim',f,0,0,5.4,1.7,3.4,.36,0x3a2f7a);for(let s of [-1,1]){label('ASTRON',f,0,s*.2,0,s,7.6,1.5,.42,'#f4f4f0');label('ENERGY',f,0,s*.2,0,s,7.1,1.3,.32,'#f4f4f0');for(let [i,t] of ['95   24.92','D50  22.70','SHOP  24 H'].entries())label(t,f,0,s*.19,0,s,3.2-.6*i,1.45,.4,'#f2f2ea')}stands(f,-.7,0,.2,.7,0)})
big(-2257.4,14307.9,9.6,10.5,.42,{thin:1,lean:2.4,thick:.42,bark:0x6e6258,limbs:6,clump:.7,leaf:green([.62,.95,.5],[.5,.8,.42],[.72,1.05,.55])});big(-2263.6,14315.4,8,7,.4,{bare:1,thick:.3,bark:0x74685e})
put(-2261.4,14309.6,4,()=>{let f=grid(-2261.4,14309.6,.757,.653);level(gnd(-2261.4,14309.6));for(let a of [-1.6,1.6]){box_('trim',f,a,0,-.3,.07,1.9,.07,0x8c9194);stands(f,a,0,.06)}plate('BEACH CAFE   OPEN DAILY',f,0,0,0,-1,1.1,3.2,.85,'#f4f1ea',0xe0662a,true)})

// ---------------------------------------------------------------- the yellow row with six dormers, its corner block and the round pavilion
const CREAM=0xead2a0,BEIGE=0xe6bd88,ROW=grid(-2233.2,14337,.6805,.7327),SHOP=1.9,LONG=30.6
const yellow=p=>()=>{
 let f=ROW,L=LONG,P=(a,b,y)=>at3(f,a,b,y),n=6,w=L/n,ROOF=0xb9bfc0;level(gnd(...f.at(L/2,-1.5))+.06)
 let q=p.map(v=>near(v[0],v[1],-2212.4,14359.4,.4)?f.at(L,SHOP):near(v[0],v[1],-2233.2,14337,.4)?f.at(0,SHOP):v)
 shell(q,-3,6.9,CREAM,8,0x9ea3a3);rows(q,[.95,4.35],{h:1.35,frame:0x4d3a30,colour:0xf2ead6,no:(u,v)=>u*.7327-v*.6805>.9})
 // the arcade: piers, a deep plain band over it, and low openings under the eaves
 box_('shell',f,L/2,SHOP/2,4.4,L,1.75,SHOP,BEIGE);box_('trim',f,L/2,-.05,6.12,L+.1,.12,.16,0xf3ead2);box_('trim',f,L/2,-.05,4.36,L+.1,.12,.16,0xf3ead2)
 for(let i=0;i<=n;i++){let a=Math.min(L-.3,Math.max(.3,i*w));box_('shell',f,a,.3,-1.5,.62,5.95,.6,CREAM);stands(f,a,.3,.31);box_('shell',f,a,.3,6.1,.62,.85,.6,CREAM)}
 for(let i=0;i<n;i++){let a=(i+.5)*w,c=[0x2c3f66,0x2c3f66,0xeceae2,0xb63a2e,0x35505c,0x2f4f86][i];pane(f,a,SHOP,-1,.12,w-1,3.1,4,CREAM);plate(SHOPS[(i*5+2)%12],f,a,-.02,0,-1,4.02,w-1,.62,i===2?'#2c3a4a':'#f4f1e6',c);dark(f,a,SHOP,-1,6.16,w-.9,.7,0x3b3a38)}
 box_('shell',f,L/2,.75,6.88,L+.5,.16,2.6,0xf1efe8)
 sheet([P(-.25,-.5,7.02),P(L+.25,-.5,7.02),P(L+.25,8.5,8.5),P(-.25,8.5,8.5)],[f.uz*.17,1,-f.ux*.17],ROOF,SHEETS);sheet([P(-.25,8.5,8.5),P(L+.25,8.5,8.5),P(L+.25,11,7),P(-.25,11,7)],[-f.uz*.6,1,f.ux*.6],ROOF,SHEETS)
 for(let [a,s] of [[-.2,-1],[L+.2,1]])face('shell',[P(a,-.5,6.9),P(a,11,6.9),P(a,8.5,8.45),P(a,-.5,7)],aside(f,s),CREAM)
 for(let i=0;i<n;i++){let a=(i+.5)*w,D=1.2;mass(f,a-.85,a+.85,D,D+4,7,7.75,0xf2efe4,{top:null});face('shell',[P(a-.85,D,7.75),P(a+.85,D,7.75),P(a,D,8.75)],ahead(f,-1),0xc4573c);sash(f,a,D-.02,0,-1,7.2,1.1,.6,2,1,0x4f7a66,0xf2efe4)
  for(let s of [-1,1]){sheet([P(a+s*1.15,D-.35,7.5),P(a+s*1.15,D+4.4,7.5),P(a,D+4.4,8.95),P(a,D-.35,8.95)],[f.ux*s,.8,f.uz*s],ROOF,SHEETS);bar(P(a+s*1.15,D-.37,7.48),P(a,D-.37,8.94),.13,0x4f7a66);bar(P(a+s*.95,D-.38,7.5),P(a,D-.38,8.72),.08,0xf4f2ea)}}
 for(let i=0;i<3;i++)for(let [b,h] of [[3.2,7.72],[5.6,8.12]])sheet([P(4+i*9,b,h),P(8.4+i*9,b,h),P(8.4+i*9,b+2,h+.33),P(4+i*9,b+2,h+.33)],[f.uz*.17,1,-f.ux*.17],0x1f2a3c,8,0x8b8f92)
 for(let i=0;i<5;i++)ridgeB(f,1+i*5.4,6+i*5.4,12,23,6.9,1.7,0x8f999b,CREAM,SHEETS) // the halls behind
 // the pavilion: eight sides under a grey roof of sheets with a lantern
 let [x,z]=[-2255.8,14348.9],t=PI/8;turned('shell',x,z,[[7.6,-3],[7.6,6.4]],8,CREAM,8,t);turned('shell',x,z,[[8.7,6.3],[8.7,6.5],[1.9,10.4],[0,10.4]],8,0x8d9596,SHEETS,t);turned('shell',x,z,[[8.6,6.3],[0,6.3]],8,0xcfc6b2,8,t);turned('shell',x,z,[[1.6,10.2],[1.6,11.5]],8,0x3b4144,21,t);turned('shell',x,z,[[2.3,11.45],[2.3,11.55],[.12,12.9],[0,12.9]],8,0x8d9596,SHEETS,t)
 for(let i=0;i<8;i++){let r=i*PI/4,nx=cos(r),nz=sin(r),q=7.6*cos(PI/8)+.03;for(let k of [-1.4,1.4])for(let y of [.5,3.7])opening(x+nx*q-nz*k,z+nz*q+nx*k,y,1.7,1.9,nx,nz,0xf2ead6,{round:false,nxw:2,nyw:2,bar:0x4d3a30,rim:.12})}}
CUTS.push([-2238.7,14363.4,p=>p.map(v=>near(...v,-2212.4,14359.4,.4)?ROW.at(LONG,SHOP):near(...v,-2233.2,14337,.4)?ROW.at(0,SHOP):v)])
// three olive trees in a planted bed before its north half, with steps between, and the flags of the shops
for(let [a,b,h,w] of [[5,-3.4,6.6,6.4],[10.6,-3.6,7,7],[16,-3.4,6,5.6]])big(...ROW.at(a,b),h,w,.4,{leaf:OLIVE,limbs:7,thick:.32,bark:0x6f665b})
for(let [a0,a1] of [[1.4,7.4],[9.4,17.6]]){let q=[[a0,-4.6],[a1,-4.6],[a1,-2.6],[a0,-2.6],[a0,-4.6]].map(v=>ROW.at(...v));pairs(q,(a,b)=>{K.strip(a,b,-.4,.32,.22,C3(0x9c8068),25,{ends:true});wallAt(a,b,.1)});put(...ROW.at((a0+a1)/2,-3.6),6,()=>{for(let i=0;i<a1-a0;i++){let [x,z]=ROW.at(a0+.6+i,-3.6+.5*(hash(i,a0)-.5));bush(x,z,1,.75,i%2?LEAF:OLIVE)}})}
for(let [a,c] of [[21.5,0xf2f0ea],[23.6,0xf2f0ea],[27.8,0x2f5d93]])put(...ROW.at(a,-3.2),4,()=>{let [x,z]=ROW.at(a,-3.2),f=grid(x,z,.6805,.7327);level(gnd(x,z));box_('trim',f,0,0,-.2,.05,3.9,.05,0x33383b);stands(f,0,0,.08);for(let s of [-1,1])face('trim',[at3(f,.03,s*.012,.7),at3(f,.75,s*.012,.95),at3(f,.85,s*.012,2.8),at3(f,.03,s*.012,3.6)],ahead(f,s),c)})
// the garden on the corner before the pavilion: low plants round white lamps
put(-2252.6,14335.6,11,()=>{for(let i=0;i<26;i++){let x=-2261.5+18*hash(i,3),z=14332.4+(hash(3,i))*4.6-(x+2262)*.02;if(Math.abs(x+2252)<1)continue;bush(x,z,.8+.6*hash(i,8),.5+.5*hash(8,i),i%3?LEAF:OLIVE)}for(let x of [-2259.4,-2248,-2244.6]){level(gnd(x,14334.6));let f=grid(x,14334.6,1,0);box_('trim',f,0,0,-.2,.12,2.6,.12,0xf1efe8);box_('trim',f,0,0,2.4,.34,.4,.34,0xf6f4ec);stands(f,0,0,.08)}})

// ---------------------------------------------------------------- the beach shops: red brick flats with white balconies over a deep white canopy
const BRICK=0x946352,WHITE9=0xefede6
const beachShops=p=>()=>{
 let {f,long:L}=front(p,.75,-.66),R=1.6,F=3.9,H=2.95,TOP=9.85;level(gnd(...f.at(L/2,-2))+.06)
 let up=p.map(v=>{let [a,b]=f.back(...v);return b<.5?f.at(a,R):v});shell(p,-3,F,BRICK,20,WHITE9);shell(up,F,TOP,BRICK,20,0xc9cbc8);rows(up,[F+.95,F+H+.95],{colour:WHITE9,frame:WHITE9,no:(u,v)=>u*.75-v*.66>.9})
 // from the north: balcony, brick, balcony, brick, and a last small balcony at the end
 let at=0;for(let [w,brick] of [[L-41,0],[13.5,1],[11,0],[13.5,1],[3,0]]){let a0=at,a1=at+=w,m=(a0+a1)/2
  if(brick){mass(f,a0,a1,0,R,F,TOP,BRICK,{type:20,top:0xc9cbc8});for(let y of [F,F+H]){for(let k of [-1,1])sash(f,m+k*4.4,-.02,0,-1,y+.75,2.7,1.75,2,2,WHITE9,WHITE9)
    for(let i=0;i<7;i++)for(let j=0;j<5;j++)box_('trim',f,m-1.5+.5*i+(j%2?.25:0),-.03,y+.5+.42*j,.26,.2,.1,i+j&1?0x7a4c3f:0xa8766a)}}
  else for(let y of [F,F+H]){let n=Math.max(1,Math.round(w/5.4));box_('shell',f,m,R/2,y-.16,w,.2,R,WHITE9);balusters(f,a0+.1,a1-.1,.08,y+.05,WHITE9,.98,.24,.07);box_('trim',f,m,.08,y+.02,w,.14,.16,WHITE9)
   for(let i=0;i<n;i++){let a=a0+w*(i+.5)/n;sash(f,a,R-.02,0,-1,y+.12,Math.min(3.8,w/n-.7),2.25,3,1,0x3a3f42,WHITE9)}for(let i=1;i<n;i++)box_('shell',f,a0+w*i/n,R/2,y,.2,H,R,WHITE9)}
  if(!brick)for(let a of [a0+.12,a1-.12])box_('shell',f,a,R/2,F,.24,TOP-F,R-.02,WHITE9)}
 box_('shell',f,L/2,R/2-.1,TOP-.45,L+.3,.62,R+.3,WHITE9)
 box_('shell',f,L/2,-1.25,3.2,L+.4,.62,2.9,WHITE9);label('BEACH',f,L*.42,-2.7,0,-1,3.52,3.4,.42,'#3b4a55')
 let n=10,w=L/n;for(let i=0;i<n;i++){let a=(i+.5)*w;pane(f,a,0,-1,.12,w-.7,2.6,3,WHITE9);plate(['LAUNDRY','GRILL','SWIMWEAR','BEACH STORE','PIZZA','BIKES','ICE CREAM','PHARMACY','DELI','RESTAURANT'][i],f,a,-.12,0,-1,2.92,w-1.2,.42,i%3?'#f4f3ee':'#33506b',[0x2f5d93,0xe9e5d8,0xa33a2c,0x3f7f86][i%4])}
 let P=(a,b,y)=>at3(f,a,b,y);sheet([P(L-13,-2.72,2.6),P(L,-2.72,2.6),P(L,-2.66,3.2),P(L-13,-2.66,3.2)],ahead(f,-1),0x22355c,8,0x22355c)
 for(let i=0;i<4;i++){let a=L-12+i*3.4,[x,z]=f.at(a,-3.3);turned('trim',x,z,[[.28,-.4],[.36,.6]],8,0x3b3f42);bush(x,z,1,1.6,LEAF);stands(f,a,-3.3,.35)}}
const backFlats=p=>()=>{let {f,long:L,deep:D}=front(p,.75,-.66);level(gnd(...f.at(L/2,-2))+.05);shell(p,-3,9.6,BRICK,20,0xc9cbc8);rows(p,[.9,3.95,6.95],{w:1.6,h:1.45,every:3.8,colour:WHITE9,frame:WHITE9});around(p,(x,z,l,u,v)=>l>2&&[3.05,6.05,9.2].forEach(y=>strip('trim',x+u*.05,z+v*.05,l+.1,u,v,y,y+.4,WHITE9)))}
// the brick island in the lane before them: two round trees and a bin
for(let [x,z,h] of [[-2199.9,14359.6,4.8],[-2188.4,14372,4.6]])big(x,z,h,4.8,.3,{leaf:DEEP,limbs:6,thick:.26,clump:.85})
const bin=(x,z,c)=>put(x,z,1.2,()=>{level(gnd(x,z));let f=grid(x,z,1,0);box_('trim',f,0,0,0,.55,.95,.55,c);box_('trim',f,0,0,.95,.6,.08,.62,C3(c).multiplyScalar(.7).getHex(T.SRGBColorSpace));stands(f,0,0,.3)})
bin(-2186.2,14374.6,0x2f7d5a);bin(-2147.2,14468.3,0x2f7d5a)

// ---------------------------------------------------------------- the corner restaurant: golden-brown rough brick over a verandah with red tiles
const REST=grid(-2171.6,14413.6,.6685,.7437),TAN=0x9c7d58
const restaurant=p=>()=>{
 let f=REST,L=12,D=16,TILE=0xa9483a,P=(a,b,y)=>at3(f,a,b,y);level(gnd(...f.at(6,-7))+.9)
 shell(p,-4,3.6,TAN,25,0x8d4a3c);mass(f,0,L,0,D,3.4,8.3,TAN,{type:25,top:0x8d4a3c})
 box_('trim',f,L/2,-.05,6.5,L+.12,.24,.12,0xe9e3d3);for(let i=0;i<5;i++)sash(f,1.3+i*2.35,-.02,0,-1,5.2,1.35,1.1,2,1,0xe9e3d3,0xe9e3d3)
 for(let [a,s] of [[0,-1],[L,1]]){for(let b of [3,7,11])sash(f,a+s*.02,b,s,0,5.2,1.35,1.1,2,1,0xe9e3d3,0xe9e3d3);box_('trim',f,a+s*.05,D/2,6.5,.12,.24,D,0xe9e3d3)}
 // the low gable of the parapet, and posts with creepers behind it
 for(let [b,s] of [[-.06,-1],[.34,1]])face('shell',[P(1.2,b,8.28),P(L-1.2,b,8.28),P(L/2+.9,b,10),P(L/2-.9,b,10)],ahead(f,s),TAN,25);for(let [a0,a1,y0,y1] of [[1.2,L/2-.9,8.3,10],[L/2+.9,L-1.2,10,8.3],[L/2-.9,L/2+.9,10,10]])face('shell',[P(a0,-.1,y0),P(a1,-.1,y1),P(a1,.38,y1),P(a0,.38,y0)],[0,1,0],0xc9a883)
 for(let b of [.5,D-.4])for(let i=0;i<=6;i++)box_('trim',f,.3+(L-.6)*i/6,b,8.3,.24,1.7,.24,TAN,25);for(let i=0;i<=9;i++)box_('trim',f,.3+(L-.6)*i/9,D/2,9.94,.1,.16,D,0x6b4c34)
 for(let i=0;i<8;i++){let [x,z]=f.at(.6+i*1.55,.8);shape(shrub,new T.Color(DEEP[i%4]).multiplyScalar(1.5),x,9.2+gnd(...f.at(6,-7))+.9-gnd(x,z),z,1.4,1,1.4,0,i)}
 // the verandah, round three sides, and the terrace with its rail
 let o=3.6,E=3,W0=4.35,ring=[[[-o-5,-o],[L+o,-o],[0,-1],[-5,0],[L,0]],[[L+o,-o],[L+o,10],[1,0],[L,0],[L,10]]]
 for(let [q0,q1,n,i0,i1] of ring)sheet([P(...q0,E),P(...q1,E),P(...i1,W0),P(...i0,W0)],[(n[0]*f.ux-n[1]*f.uz)*.38,1,(n[0]*f.uz+n[1]*f.ux)*.38],TILE,11,0x6d4a34)
 face('shell',[P(-o-5,-o,E),P(-5,0,W0),P(-5,0,E)],aside(f,-1),TAN);face('shell',[P(L+o,10,E),P(L,10,W0),P(L,10,E)],ahead(f,1),TAN)
 for(let i=0;i<=6;i++){let a=-o-4.7+(L+2*o+4.4)*i/6;box_('trim',f,a,-o+.25,-2,.34,5,.34,0xc4a273);stands(f,a,-o+.25,.2)}for(let b of [1,5,9.6]){box_('trim',f,L+o-.25,b,-2,.34,5,.34,0xc4a273);stands(f,L+o-.25,b,.2)}
 for(let i=0;i<4;i++)pane(f,1.5+3*i,0,-1,.1,2.4,2.4,3,0xe9e3d3)
 mass(f,-o-5,L+o,-o-2.6,0,-3,0,0xa08562,{type:25,top:0xa9866a});for(let i=0;i<4;i++)box_('trim',f,L/2,-o-2.75-.32*i,-2.4,3,2.4-.22*(i+1),.32,0xb39a78)
 for(let [a0,a1] of [[-o-4.9,L/2-1.6],[L/2+1.6,L+o-.1]]){for(let y of [.35,.65,.98])box_('trim',f,(a0+a1)/2,-o-2.5,y,a1-a0,.045,.045,0xb4babd);let n=Math.round((a1-a0)/1.6);for(let i=0;i<=n;i++)box_('trim',f,a0+(a1-a0)*i/n,-o-2.5,0,.06,1,.06,0xb4babd);stands(f,a0,-o-2.5,.08,a1,-o-2.5)}
 for(let a of [-6,-2.6]){let [x,z]=f.at(a,-o-1);turned('trim',x,z,[[.07,0],[.07,2.3]],6,0x5a4030);turned('shell',x,z,[[1.5,2],[1.45,2.12],[0,3.1]],12,0x9b8a68,18)}}
CUTS.push([-2178.3,14428.7,p=>p.map(v=>near(...v,-2163.6,14422.5,.5)?REST.at(12,0):v)])
// its lawn: white stones, a clipped ball and the flat coral tree
for(let [x,z] of [[-2160.4,14411.4],[-2158.2,14414.2],[-2156.4,14417.4]])put(x,z,1,()=>{level(gnd(x,z));turned('trim',x,z,[[.13,-.2],[.13,.42],[0,.5]],8,0xf0eee6);wallAt([x,z],[x,z],.12)})
put(-2157,14424.6,3,()=>{bush(-2157,14424.6,2.2,2.3,DEEP);wallAt([-2157,14424.6],[-2157,14424.6],.6)})
big(-2163,14402.5,9.4,17,.42,{thick:.75,limbs:11,round:.5,bark:0x7a6c5e})

// ---------------------------------------------------------------- the coffee shop: blue-grey brick under a sloping white fascia
const coffee=p=>()=>{
 let {f,long:L,deep:D}=front(p,-.78,.62),COAL=0x6b7177,FASCIA=0xe9e8e2,m=L*.5,P=(a,b,y)=>at3(f,a,b,y);level(gnd(...f.at(L/2,-3))+.75);mass(f,0,L,0,D,-3.5,6.2,COAL,{type:20,top:null})
 sheet([P(-.7,-1.5,5.95),P(L+.7,-1.5,5.95),P(L+.7,D+.6,6.75),P(-.7,D+.6,6.75)],[f.uz*.1,1,-f.ux*.1],0x4a4f54,SHEETS);face('trim',[P(-.7,-1.52,5.6),P(L+.7,-1.52,5.6),P(L+.7,-1.62,6),P(-.7,-1.62,6)],ahead(f,-1),FASCIA)
 for(let [a,s] of [[-.7,-1],[L+.7,1]])face('trim',[P(a,-1.55,5.6),P(a,D+.6,6.4),P(a,D+.6,6.8),P(a,-1.55,6)],aside(f,s),FASCIA)
 dark(f,m+(L-m)/2,0,-1,3.35,L-m-.6,2.3,0x34383c);for(let i=0;i<3;i++)sash(f,m+(L-m)*(i+.5)/3,-.05,0,-1,3.4,2.4,2,2,1,0x25292c,COAL);box_('shell',f,m+(L-m)/2,-.8,3.05,L-m,.24,1.6,COAL)
 for(let i=0;i<4;i++)box_('trim',f,m+(L-m)/2,-1.52,3.36+.27*i,L-m-.1,.22,.06,0x5c423b);for(let a of [m+.1,L-.1]){box_('shell',f,a,-1.45,-1.5,.26,7.2,.26,COAL,20);stands(f,a,-1.45,.15)}
 box_('shell',f,m/2,-.7,2.72,m,.2,1.5,FASCIA);for(let [t,w] of [[.18,1.1],[.42,1],[.55,1],[.82,2.6]])sash(f,m*t,-.02,0,-1,4,w,1.35,w>2?3:1,1,0xe6e6e0,COAL)
 for(let a of [L*.6,L*.76,L*.92])pane(f,a,0,-1,.05,2.6,2.4,3,COAL);for(let a of [L*.1,L*.26,L*.41])pane(f,a,0,-1,.05,2.1,2.3,2,COAL)
 plate('COFFEE COMPANY',f,L*.76,-1.6,0,-1,2.85,5,.42,'#f2f1ec',0x2f3a48);plate('THAI & NOODLE BAR',f,L*.25,-1.5,0,-1,3.15,5.4,.9,'#b4312a',0xf4f3ee)
 mass(f,0,L,-3.4,0,-3.5,0,0x8f918f,{top:0x9b9c99});for(let i=1;i<=4;i++)box_('trim',f,L*.52,-3.4-.32*i+.16,-1.5,2.6,1.5-.17*i,.32,0xa3a4a1)
 for(let [a,b] of [[.1,L*.52-1.4],[L*.52+1.4,L-.1]]){for(let h of [.45,.95])box_('trim',f,(a+b)/2,-3.3,h,b-a,.05,.05,0xaeb4b8);for(let i=0;i<=3;i++)box_('trim',f,a+(b-a)*i/3,-3.3,0,.06,1,.06,0xaeb4b8);stands(f,a,-3.3,.08,b,-3.3)}
 for(let [a,s] of [[0,-1],[L,1]])for(let y of [.8,3.9])sash(f,a+s*.02,D*.5,s,0,y,1.5,1.2,2,1,0x25292c,COAL);for(let i=0;i<4;i++)sash(f,L*(i+.5)/4,D+.02,0,1,3.9,1.4,1.1,2,1,0x25292c,COAL)}

// ---------------------------------------------------------------- the grey and white block behind the plane trees
const modern=p=>()=>{
 let {f,long:L,deep:D}=front(p,-.735,.678),S=2.4,G=3.5,H=3.05,TOP=G+2*H,GREY=0xa9adae,W=0xf1f0ec;level(gnd(...f.at(L/2,-2))+.12)
 mass(f,0,L,S,D,-3,G,0x5d6265,{top:null});mass(f,0,L,0,D,G,TOP,GREY,{top:0x8b8f90});face('shell',[[0,0],[L,0],[L,S],[0,S]].map(([a,b])=>at3(f,a,b,G)),[0,-1,0],0xe2e2dd);box_('shell',f,L/2,-.7,G-.3,L+.4,.5,1.6,W)
 let n=12,w=L/n;for(let i=0;i<=n;i++){let a=Math.min(L-.3,Math.max(.3,i*w));box_('shell',f,a,.3,-2,.55,G+2,.55,W);stands(f,a,.3,.28);if(i%2===0)box_('shell',f,a,-.2,G,.5,TOP-G+.3,.6,W)}
 for(let i=0;i<n;i++){let a=(i+.5)*w;sash(f,a,S-.03,0,-1,.08,w-.5,2.8,4,1,0x202427,0x5d6265);if(i%2)plate(['CAFE','ESTATE AGENT','DELI','HAIRDRESSER','DESIGN','GALLERY'][i>>1],f,a,-1.55,0,-1,3.48,3.6,.4,'#f3f2ec',[0x2b3338,0x7a2f28,0x2f4f5a][(i>>1)%3])
  for(let k of [0,1]){let y=G+k*H;if(i%4<2){box_('shell',f,a,-.65,y-.05,w-.1,.2,1.3,W);for(let h of [.3,.6,.9])box_('trim',f,a,-1.26,y+.1+h,w-.1,.045,.045,0x202427);for(let j=0;j<=3;j++)box_('trim',f,a+(j/3-.5)*(w-.2),-1.26,y+.1,.05,.95,.05,0x202427);sash(f,a,-.02,0,-1,y+.18,w-1.1,2.2,3,1,0x202427,W)}else sash(f,a,-.02,0,-1,y+.85,w-1.6,1.35,3,1,0x202427,W)}}
 for(let i=0;i<3;i++){let a0=L*i/3+.4,a1=L*(i+1)/3-.4;hip(f,a0,a1,-.2,D+.2,TOP,2.3,0x5b6670,SHEETS)}box_('shell',f,L/2,-.1,TOP-.12,L+.5,.34,.5,W)
 for(let [a,s] of [[0,-1],[L,1]]){for(let k of [0,1])for(let b of [3.4,8,13])sash(f,a+s*.02,b,s,0,G+k*H+.85,1.7,1.35,2,1,0x202427,W);box_('shell',f,a+s*.03,D/2,TOP-.12,.4,.34,D+.4,W)}for(let i=0;i<16;i++)for(let y of [.9,G+.85,G+H+.85])sash(f,L*(i+.5)/16,D+.02,0,1,y,1.6,1.3,2,1,0x202427,W)}
CUTS.push([-2149.9,14356.7,p=>{let {f,long:L,deep:D}=front(p,-.735,.678);return [[0,2.4],[L,2.4],[L,D],[0,D]].map(q=>f.at(...q))}])

// ---------------------------------------------------------------- the garden restaurant under the planes
const TEALROOF=0x5f8286
const bistro=(p,tall)=>()=>{
 let {f,long:L,deep:D}=front(p,-.65,.76),P=(a,b,y)=>at3(f,a,b,y);level(ground(f,L,D)+.2);shell(p,-2.5,2.9,0xeceae0,8,TEALROOF);rows(p,[.7],{w:1.9,h:1.7,every:3,frame:0x23282b,colour:0x23282b,nx:2})
 hip(f,-.5,L+.5,-.5,Math.min(D,9)+.5,2.85,tall,TEALROOF,SHEETS)}
// its terrace: a low stone wall with a white rail, river stones before it, and a black pergola with white curtains
const TERRACE=[[-2226,14296],[-2222.6,14308.5],[-2218.5,14312.5],[-2211.7,14316.3]]
pairs(TERRACE,(a,b)=>{K.strip(a,b,-.4,.42,.35,C3(0x8f7a62),25,{ends:true});for(let y of [.75,1.08])K.strip(a,b,y,y+.07,.06,C3(0xf1f0ea),8);let n=Math.max(1,Math.round(K.span(a,b)/1.7));for(let i=0;i<=n;i++){let [x,z]=K.mix(a,b,i/n);level(gnd(x,z));box_('trim',grid(x,z,1,0),0,0,.3,.1,.88,.1,0xf1f0ea)}solid(...a,...b,.18,true)
 for(let i=0,m=Math.ceil(K.span(a,b)*1.3);i<m;i++){let [x,z]=K.mix(a,b,(i+.5)/m),l=K.span(a,b),u=(b[1]-a[1])/l,v=(b[0]-a[0])/l,o=.5+.5*hash(i,x);level(gnd(x-u*o,z+v*o));rock(x-u*o,z+v*o,.14+.13*hash(x,i),.2,[0xc9c4b8,0xaaa598,0xd9d4c8][i%3])}})
pairs([[-2211.7,14316.3],[-2208.2,14319.2]],(a,b)=>K.stretch(a,b,'gate',{h:1.1,type:17,col:0xf1f0ea}));pairs([[-2222.3,14297.9],[-2226,14296]],(a,b)=>K.stretch(a,b,'gate',{h:1.1,type:17,col:0xf1f0ea}))
put(-2219.6,14305.6,7,()=>{let f=grid(-2221.6,14302.4,.6,.8),L=8.4;level(gnd(-2219.6,14306)+.06);for(let a of [0,L/2,L])for(let b of [0,-3]){box_('trim',f,a,b,-.4,.2,3,.2,0x23282b);stands(f,a,b,.12)}for(let b of [0,-3])box_('trim',f,L/2,b,2.5,L+.4,.24,.18,0x23282b);for(let i=0;i<=9;i++)box_('trim',f,L*i/9,-1.5,2.72,.1,.14,3.6,0x23282b);for(let a of [.35,L/2-.35,L/2+.35,L-.35])box_('trim',f,a,0,.1,.5,2.35,.1,0xf4f3ee)
 for(let a of [2,6.2]){let [x,z]=f.at(a,-1.5);turned('trim',x,z,[[.5,.7],[.5,.76],[0,.76]],10,0x6a4a34);turned('trim',x,z,[[.06,0],[.06,.7]],6,0x33383b);for(let s of [-.85,.85])box_('trim',f,a+s,-1.5,0,.42,.46,.42,0x5a4030);stands(f,a,-1.5,.5)}})
for(let [x,z,t] of [[-2227.6,14298.6,'GARDEN BISTRO'],[-2209.4,14320.4,'OPEN AIR KITCHEN']])put(x,z,3,()=>{let f=grid(x,z,.66,.75);level(gnd(x,z));for(let a of [-.65,.65]){box_('trim',f,a,0,-.3,.12,3.9,.12,0x33383b);stands(f,a,0,.08)}for(let [i,q] of [t,'BREAKFAST','LUNCH','DINNER'].entries())plate(q,f,0,0,0,1,3.3-.55*i,1.25,.5,i?'#33403c':'#f1efe6',i?0xeeece4:0x2f5a55,true)})
// planes: they lift their crowns over the road. The low hedges stand between them
const PLANE={bark:0xb0a48f,limbs:9,round:.72,clump:.8}
for(let [x,z,h,w,low] of [[-2239.7,14295.4,11,15,.34],[-2224,14303,11.5,12,.46],[-2217.7,14310.3,11.5,11.5,.46],[-2208,14320.3,11.5,12,.46],[-2205,14326,8.6,8,.46],[-2198,14334.3,9.4,9,.45],[-2185.9,14347.6,12,13,.42],[-2179.4,14354.9,8,7,.44],[-2171.5,14363,12,13,.42]])big(x,z,h,w,low,{...PLANE,thick:h*.062})
for(let [a,b] of [[[-2204,14327.4],[-2199.6,14332.4]],[[-2196.6,14336],[-2194,14339]],[[-2184.6,14349.2],[-2180.8,14353.4]],[[-2178.2,14356.4],[-2173,14361.6]],[[-2170,14364.8],[-2166.6,14368.6]]])put((a[0]+b[0])/2,(a[1]+b[1])/2,5,()=>{let n=Math.ceil(K.span(a,b)/1.1);for(let i=0;i<n;i++){let [x,z]=K.mix(a,b,(i+.5)/n);bush(x,z,1.35,.85,LEAF)}wallAt(a,b,.3)})
// from the stone wall to the garden restaurant: planted rocks and agaves, wooden posts, bins
put(-2255,14276.6,11,()=>{for(let i=0;i<22;i++){let t=hash(i,1),x=-2262+15.5*t+1.6*hash(i,4),z=14270.6+13*t-1.4*hash(4,i);level(gnd(x,z));if(i%3===0)rosette(x,z,.12,.75,0x8fa777,{n:12,lift:.85,wide:.1});else if(i%3===1)rock(x,z,.3+.35*hash(i,6),.35+.3*hash(6,i),0xbdb5a5);else bush(x,z,1.1,.9,i%2?OLIVE:DEEP)}})
pairs([[-2263.2,14269.2],[-2254.6,14273.6],[-2246.4,14281],[-2245.3,14260.2]],(a,b)=>K.stretch(a,b,'bars',{h:2,foot:.6,wall:0xe9e7e0,col:0x1d2022,slim:1}))
for(let [x,z,h,w] of [[-2256.4,14269.8,6.4,7],[-2249.2,14274.4,7,8],[-2241.6,14281,7.4,8]])big(x,z,h,w,.2,{leaf:DEEP,limbs:7})
for(let [x,z] of [[-2244.6,14288],[-2242.4,14290.4],[-2235.4,14299.4],[-2233,14302]])put(x,z,1,()=>{level(gnd(x,z));box_('trim',grid(x,z,1,0),0,0,-.3,.16,1.25,.16,0x6f5a44);wallAt([x,z],[x,z],.1)})
bin(-2245.4,14284.6,0x2b2e31);bin(-2244.6,14285.3,0x2b2e31)

// ---------------------------------------------------------------- the milkwoods round the beach car park
const MILK={leaf:DEEP,limbs:8,clump:.92,bark:0x6e645a,round:.85}
for(let [x,z,h,w] of [[-2163.8,14483.3,9.4,11.5],[-2157.4,14471.7,6.6,6.6],[-2149,14469.2,6.7,6.2],[-2148.5,14464.7,6.7,7.6],[-2146.9,14460.4,8.2,8.2],[-2145.4,14452.8,7.4,8],[-2144.2,14446,7,7.6],[-2145.6,14436.4,7.2,8],[-2147.4,14428.6,7.4,8.4],[-2150.6,14421.4,6.8,7.4]])big(x,z,h,w,.22,{...MILK,thick:.4})
put(-2149.8,14473.9,3,()=>{bush(-2149.8,14473.9,2.8,3,LEAF.concat(DEEP));wallAt([-2149.8,14473.9],[-2149.8,14473.9],.5)})
for(let [x,z] of [[-2154.5,14469],[-2149.5,14465.9],[-2147.3,14463.2]])put(x,z,1,()=>{level(gnd(x,z));box_('trim',grid(x,z,.8,.6),0,0,-.2,.6,.62,.45,0x9a8a78);wallAt([x,z],[x,z],.3)})

// ---------------------------------------------------------------- the building sites east of the bend, behind hoardings and green net
GONE.push([-2115.4,14449.8],[-2176,14413.7],[-2127.4,14506.8],[-2123.7,14523],[-2109.6,14497.2],[-2110.1,14461.8],[-2106.4,14460])
const HOARD=0xb3b7b8,NET=0x1f6a50,hoard=(a,b)=>K.stretch(a,b,'fence',{h:2,col:HOARD}),net=(a,b)=>{K.stretch(a,b,'fence',{h:1.8,col:NET,type:18,plain:1});let n=Math.max(1,Math.round(K.span(a,b)/2.6));for(let i=0;i<=n;i++){let [x,z]=K.mix(a,b,i/n);level(gnd(x,z));box_('trim',grid(x,z,1,0),0,0,-.3,.06,2.3,.06,0x8c9194)}}
pairs([[-2104,14436.6],[-2125.2,14441.5]],hoard);pairs([[-2124.3,14451.4],[-2123.5,14459.4],[-2119.7,14462.7],[-2119,14473],[-2122,14476],[-2126.9,14479]],hoard);pairs([[-2125.2,14441.5],[-2124.7,14449.4]],hoard)
pairs([[-2104,14436.6],[-2099,14460],[-2099,14482],[-2103,14498],[-2112,14521],[-2124,14532.3]],(a,b)=>K.stretch(a,b,'mesh',{h:1.8,col:0x8c9194,post:0x8c9194}))
pairs([[-2124.7,14449.4],[-2124.3,14451.4]],(a,b)=>K.stretch(a,b,'gate',{h:2,type:17,col:0x8c9194}))
for(let q of [[-2125.2,14441.5],[-2124.7,14449.4],[-2124.3,14451.4],[-2123.5,14459.4]])put(...q,1.5,()=>K.pillar(...q,2.2,WHITE,.42))
pairs([[-2126.9,14479],[-2126.8,14486.6],[-2126,14494.5],[-2137.5,14504.7],[-2144.5,14510]],net)
put(-2117,14494,11,()=>{for(let [x,z,r,h] of [[-2118.4,14491.6,4.2,2],[-2115,14495.8,3.4,1.5]]){level(gnd(x,z));turned('shell',x,z,[[r,-.8],[r*.7,h*.6],[r*.25,h],[0,h]],11,0xa88f68,18)}})
pairs([[-2121,14500],[-2110,14511]],(a,b)=>{K.strip(a,b,-.5,1.6,.25,C3(0xa7a59f),8,{ends:true});wallAt(a,b,.15)})
const low=p=>()=>{let {f,long:L,deep:D}=front(p,-.98,.17);level(gnd(...f.at(L/2,-1))+.05);shell(p,-2.5,2.9,0xe4e1d6,8,0xc9c7be);sash(f,L*.25,-.02,0,-1,1,1.3,1.1,2,1,0x4a4f52,0xe4e1d6);door(f,L*.55,0,0,-1,1,2.1);box_('shell',f,L*.6,-1.6,-.4,6,2.9,2.3,0x35506b,21)}
big(-2125,14499,17,6.5,.3,{thin:1,limbs:8,thick:.62,bark:0x7a6c5e,leaf:green([.75,.62,.42],[.6,.5,.35],[.8,.6,.4])})
put(-2130,14475,3,()=>{level(gnd(-2130,14475));turned('trim',-2130,14475,[[1,0],[1.05,1.3],[.9,1.6],[0,1.75]],14,0x1f3fa0);wallAt([-2130,14475],[-2130,14475],1)});bin(-2132.5,14472.4,0x1f4fd0)
put(-2116,14431,5,()=>{let x=-2118.4,z=14431,f=grid(x,z,.1,-.995);level(gnd(x,z));for(let a of [-2.4,-.8,.8,2.4]){box_('trim',f,a,.08,-.5,.12,3.9,.12,0x8c9194);stands(f,a,.08,.08)}plate("CHAPMAN'S PEAK DRIVE",f,0,0,0,-1,2.9,5.4,.7,'#f2f2ec',0x1f5a45);plate('ROAD OPEN',f,0,0,0,-1,2,5.4,.8,'#1f5a45',0xf2f2ec)})

// ---------------------------------------------------------------- Chapmans Peak Hotel
// a runs north-east along the front from the tall gable, b into the building. The gable has three storeys of windows, then
// comes a gallery of two storeys, a chimney, a second gable, and a plain parapet. Below, a teal wall holds the terrace, and a
// flat roof on brown posts covers its north half beside the road
const FRONT=grid(-2164.3,14543.5,.732,-.681),TEAL=0x6c8d98,PERGOLA=[[-2157.6,14530.5],[-2144.6,14509.3]]
const hotel=p=>()=>{
 let f=FRONT,W=0xf3f2ec,DARKWOOD=0x4a2f24,ROOF=0x4a4f55,D=11.5,FLOOR=1.1,P=(a,b,y)=>at3(f,a,b,y);level(gnd(...f.at(9,-6)))
 let gabled=(a0,a1,par,top,wall=TEAL)=>{let m=(a0+a1)/2,e=.45;mass(f,a0,a1,0,D,-4,par,wall,{top:null});ridgeB(f,a0+.1,a1-.1,.35,D-.1,par-.05,top-par-.35,ROOF)
  for(let [b,s] of [[0,-1],[.36,1],[D,1]])face('shell',[P(a0+e,b,par),P(a1-e,b,par),P(m,b,top-.25)],ahead(f,s),wall)
  for(let s of [-1,1]){let x=m+s*((a1-a0)/2-e+.25);sheet([P(x,-.12,par+.02),P(m,-.12,top),P(m,.42,top),P(x,.42,par+.02)],[f.ux*s*(top-par),(a1-a0)/2,f.uz*s*(top-par)],W,8,W);face('trim',[P(x,-.12,par-.26),P(m,-.12,top-.3),P(m,-.12,top+.02),P(x,-.12,par+.04)],ahead(f,-1),W)}}
 let win=(a,y,w,h,b=-.02)=>{sash(f,a,b,0,-1,y,w,h,2,2,DARKWOOD,W);box_('trim',f,a,b-.06,y-.2,w+.5,.12,.18,W)}
 gabled(0,6.4,10,12.4);for(let [y,h,w] of [[1.95,2,1.9],[5.35,2,1.35],[9.1,1.5,1.15]])win(3.2,y,w,h);box_('trim',f,3.2,-.03,5,6.45,.14,.12,0x88a9a7);for(let a of [.35,6.05])box_('shell',f,a,.45,9.8,.72,a<1?.7:1.5,.8,TEAL)
 // the gallery
 let g0=6.4,g1=20.1,B=2.5;mass(f,g0,g1,B,D,-4,7.6,TEAL,{top:null});sheet([P(g0,-.35,7.45),P(g1,-.35,7.45),P(g1,5.6,10.7),P(g0,5.6,10.7)],[f.uz*.53,1,-f.ux*.53],ROOF,11);sheet([P(g0,5.6,10.7),P(g1,5.6,10.7),P(g1,D+.2,7.5),P(g0,D+.2,7.5)],[-f.uz*.53,1,f.ux*.53],ROOF,11)
 box_('trim',f,(g0+g1)/2,-.32,7.28,g1-g0,.24,.14,W);box_('shell',f,(g0+g1)/2,B/2-.05,4.66,g1-g0,.26,B+.1,W);balusters(f,g0+.05,g1-.05,.06,4.92,W,1,.2,.045);face('shell',[P(g0,-.3,7.44),P(g1,-.3,7.44),P(g1,B,7.44),P(g0,B,7.44)],[0,-1,0],0xe2ded4)
 for(let i=0;i<=5;i++){let a=g0+.25+(g1-g0-.5)*i/5;box_('trim',f,a,.1,0,.2,4.7,.2,W);stands(f,a,.1,.13);box_('trim',f,a,.1,4.9,.13,2.5,.13,W);if(i<5){let m=a+(g1-g0-.5)/10;i===2?(sash(f,m,B-.02,0,-1,5,2,2.1,2,1,DARKWOOD,W),box_('trim',f,m,B-.03,FLOOR,1.8,2.7,.1,0x2b2320)):(win(m,5.05,.95,2,B-.02),win(m,FLOOR+.2,1.7,2.2,B-.02))}}
 box_('shell',f,20.7,.6,-4,1.2,15.3,1.2,TEAL);box_('trim',f,20.7,.6,11.3,1.36,.16,1.36,W)
 gabled(21.2,26.3,9.4,12.4);win(23.7,5.35,1.3,1.8);turned('trim',...f.at(23.7,-.06),[[0,0]],3,W);{let q=[];for(let i=0;i<12;i++)q.push(P(23.7+.42*cos(i*PI/6),-.04,9.9+.42*sin(i*PI/6)));face('trim',q,ahead(f,-1),W)}
 mass(f,26.3,30,0,D,-4,10,TEAL,{top:0x9b9d9a});win(28.2,5.35,1.2,1.7);for(let i=0;i<4;i++)box_('trim',f,26.8+.95*i,.1,10,.6,.3,.3,W);box_('trim',f,28.15,-.04,9.86,3.8,.16,.16,W);for(let a of [23.2,25.6,28.6])pane(f,a,0,-1,FLOOR+.1,1.8,2.2,2,W)
 // what lies behind: the white roof of the kitchen, the older wings, and the concrete wing with its balconies
 shell([[-2142.3,14523.1],[-2137.3,14518.5],[-2124,14532.3],[-2129.5,14537],[-2133.5,14532.6]],-4,4.2,0xe2e1da,8,0xe9e9e4);shell([[-2133.5,14532.6],[-2127.8,14541.1],[-2139.1,14553.2],[-2155.4,14553]],-4,6.2,0xb9c6c4,8,0x7d8a8c)
 let wing=[[-2157,14552.9],[-2165.5,14551.9],[-2166.5,14581.7],[-2154.4,14582],[-2142.5,14574],[-2139.1,14553.2]];shell(wing,-4,6,0xd9dcda,8,0x6b7073);rows(wing,[.6,3.6],{w:1.6,h:1.5,every:4.4,frame:0x4a4f55,colour:0xd9dcda,no:u=>u<-.9})
 {let g=grid(-2165.6,14552,-.033,.9995);for(let i=0;i<5;i++)for(let y of [.2,3.1]){let [x,z]=g.at(3+i*5.9,0),q=grid(x,z,g.ux,g.uz);opening(...q.at(0,.04),y,4,2.2,-1,-.03,0xd9dcda,{round:false,nxw:3,nyw:1,bar:0x4a4f55,rim:.06});box_('trim',q,0,.95,y-.16,5.2,.16,1.9,0xc9ccca);if(y>1){for(let h of [.45,.95])box_('trim',q,0,1.85,y+h,5.2,.05,.05,0x6d7376);for(let k=-2;k<=2;k++)box_('trim',q,k*1.25,1.85,y,.05,.98,.05,0x6d7376)}}}
 // the terrace: floor, wall with a white top, steps between its halves
 mass(f,.4,12.7,-3.2,B,-3,FLOOR,0xa7a298,{top:0xb1a898});mass(f,12.7,15.9,-3,B,-3,FLOOR,0xa7a298,{top:0xb58d6c});for(let i=1;i<=5;i++)box_('trim',f,14.3,-3-.34*i+.17,-2,3.1,2+FLOOR-.2*i,.34,0xb9896a)
 let wall=(a0,b0,a1,b1,h=2)=>{let l=hypot(a1-a0,b1-b0),g=grid(...f.at((a0+a1)/2,(b0+b1)/2),...(([x,z],[u,v])=>[u-x,v-z])(f.at(a0,b0),f.at(a1,b1)));box_('shell',g,0,0,-3,l+.24,h+3,.26,TEAL);let n=Math.max(1,Math.round(l/2.4));for(let i=0;i<n;i++)box_('trim',g,(i+.5)*l/n-l/2,0,h,l/n*.8,.2,.3,W);wallAt(f.at(a0,b0),f.at(a1,b1),.15)}
 wall(.5,0,.5,-3.2);wall(.5,-3.2,12.6,-3.2);wall(12.6,-3.2,12.6,-4.7,1.2);for(let i=0;i<4;i++)closed(f,2.2+2.9*i,-1.5,FLOOR)
 let [A,Z]=PERGOLA,a=f.back(...A),z=f.back(...Z),Q=[A,Z,[-2137.3,14518.5],f.at(30,0),f.at(16,0)];flat(Q,FLOOR,0xa7a298);flat(Q,3.95,0xe2dccb,SHEETS);{let r=(p,y,s,c)=>{for(let t of T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(...v)),[]))face('shell',t.map(i=>[p[i][0],gnd(...f.at(9,-6))+y,p[i][1]]),[0,s,0],c)};r(Q,3.7,-1,0x8a7355)}
 around(Q,(x,z,l,u,v)=>{strip('trim',x+u*.02,z+v*.02,l,u,v,3.62,4.02,0xcbb995)})
 let g=grid(...A,Z[0]-A[0],Z[1]-A[1]),L=hypot(Z[0]-A[0],Z[1]-A[1]);box_('shell',g,L/2,0,-3,L,5,.26,TEAL);box_('trim',g,L/2,0,2,L,.14,.34,W);wallAt(A,Z,.15);for(let i=0;i<5;i++){box_('trim',g,.3+(L-.6)*i/4,-.1,-1,.3,4.7,.3,0x5f4030)}
 let e=f.at(15.9,-4.7);{let [x0,z0]=A,h=grid(...A,e[0]-x0,e[1]-z0),l=hypot(e[0]-x0,e[1]-z0);if(l>.5){box_('shell',h,l/2,0,-3,l,4.2,.24,TEAL);wallAt(A,e,.13)}}
 wall(15.95,-4.7,15.95,-2.6,1.6);plate('CHAPMANS PEAK HOTEL',f,9.4,-3.36,0,-1,1.35,4.6,.5,'#f3f2ec',0x2f5552)}
// a sunshade that is folded up
const closed=(f,a,b,y)=>{let [x,z]=f.at(a,b);turned('trim',x,z,[[.05,y],[.05,y+1.1],[.17,y+1.25],[.1,y+2.4],[0,y+2.7]],7,0x202427);turned('trim',x,z,[[.3,y],[.3,y+.08],[0,y+.08]],8,0x4a4f52)}
CUTS.push([-2145.1,14545.6,()=>[FRONT.at(0,0),FRONT.at(6.4,0),FRONT.at(6.4,2.5),FRONT.at(20.1,2.5),FRONT.at(20.1,0),FRONT.at(30,0),[-2137.3,14518.5],[-2124,14532.3],[-2129.5,14537],[-2127.8,14541.1],[-2139.1,14553.2],[-2142.5,14574],[-2154.4,14582],[-2166.5,14581.7],[-2165.5,14551.9],[-2157,14552.9]]])

// ---------------------------------------------------------------- into the tables
const house={look:'house',flat:false,shops:false}
// the station's shop: low and charcoal, glass towards the pumps
const kiosk=p=>()=>{let {f,long:L,deep:D}=front(p,.74,.67);level(gnd(...f.at(L/2,-1))+.08);shell(p,-2,3.7,0x3d4144,8,0x7e8284);rows(p,[1.2],{every:5,frame:DARK,colour:0x3d4144,no:(u,v)=>u*.74+v*.67>.8})}
DRAWN.push([-2306.4,14287,kiosk],[-2238.7,14363.4,yellow],[-2201.2,14387.2,beachShops],[-2216.2,14406.4,backFlats],[-2178.3,14428.7,restaurant],[-2126.9,14397.3,coffee],[-2149.9,14356.7,modern],[-2209.7,14308.9,p=>bistro(p,1.9)],[-2212.4,14291.9,p=>bistro(p,1.4)],[-2145.1,14545.6,hotel],[-2113.3,14471.4,low])
SEEN.push([-2293.3,14310.5,1,0xe4e1d6,0x3f5f62,null,house],[-2246.4,14457.5,2,0xe9e6dc,null,0xc9cbc8,{look:'late',flat:true,rails:0,high:3.6,kind:1,frac:.4,shops:false}],[-2217.7,14480.5,1,0xe9e6dc,null,0xc9cbc8,{look:'late',flat:true,rails:0,high:4,kind:1,frac:.4,shops:false}])
// no trees, walls or scrub of the rules in these places: beside the road on the east side, round the shops, the car park and the sites
LAWN.push([[-2264,14267],[-2252,14268],[-2234,14284],[-2224,14292],[-2206,14320],[-2190,14322],[-2166,14327],[-2121,14376],[-2110,14385],[-2114,14404],[-2104,14436],[-2098,14460],[-2098,14506],[-2124,14532],[-2146,14512],[-2166,14544],[-2168,14584],[-2184,14578],[-2162,14520],[-2154,14494],[-2170,14492],[-2172,14480],[-2148,14474],[-2143,14414],[-2156,14430],[-2166,14424],[-2180,14406],[-2212,14364],[-2236,14336],[-2262,14340],[-2264,14330],[-2242,14328],[-2262,14320],[-2272,14320],[-2264,14308],[-2250,14304],[-2246,14290]])
// parked cars that do not stand beside the road: at Dorman Place, and nose-in on the gravel by the garden restaurant
const CARS=[...[[-2380,14190],[-2382,14192.4]].map(q=>[...q,.94,-.35]),...[[-2396,14238.5],[-2391.4,14235],[-2388,14232.4],[-2384,14229.4],[-2378,14225.5]].map(q=>[...q,.59,.81]),...[[-2418,14213.6],[-2417,14219.7],[-2415,14224.5],[-2413,14229.5],[-2411.5,14232.5],[-2409.5,14237]].map(q=>[...q,.93,-.36]),...[0,1,2,4].map(k=>[-2238.6+1.75*k,14283.6+2*k,.75,-.66])]
CITY.local.push((area,i,j,data)=>{if(area!=='houtbay'||i!==-5||j<28||j>29)return;for(let [x,z,a,b] of CARS)if(Math.floor(z/500)===j)(data.cars??=[]).push([x,z,Math.atan2(a,b),true])
 for(let b of data.B){let [x,z]=middle(b[2]),cut=CUTS.find(q=>near(x,z,q[0],q[1],2.6));if(cut)b[2]=cut[2](b[2]).map(q=>q.map(v=>Math.round(v*100)/100))}})
}
