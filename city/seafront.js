'use strict';
// The beach road: the low sea wall, the palms and lamps of the promenade, and everything that stands on the sand beside the
// roads that end the map. tools/seafront.py works out where, for as many roads as its FRONTS has, and writes city/seafront-data.js.
// Nothing here knows which road it is, so another one gets all of this by being added there. The ground itself is in the squares.
// CITY.seafront.kit has the pieces one by one, for a beach that is set out by hand: each stands at x, z, and r is the way to the sea.
(()=>{
const {grid,at3,face,box_,turned,hip,strip,bar,words,level}=CITY.mason,D=CITY.seafront
const CREAM=0xe9e1cd,CAP=0xcfc4ab,WHITE=0xf4f3ee,WOOD=0xa07c55,STEEL=0x5b6266,CONCRETE=0xbdb8ab,FLAT=[1,1,1,1]
const CLOTHS=[0xd8453a,0x2f77b5,0xf1c232,0xf4f1e8,0x2f9e8f,0xe8833a]
// a runs along the beach, b below zero is towards the sea
const facing=(x,z,r)=>grid(x,z,-cos(r),sin(r)),hex=c=>'#'+c.toString(16).padStart(6,'0')
const solid=(f,a,b,u=a,v=b,r=.08)=>furniture.push([...f.at(a,b),...f.at(u,v),r,false]) // nobody walks or drives through this
const round=(f,a,b,w,d)=>{for(let s of [-1,1]){solid(f,a-w/2,b+s*d/2,a+w/2,b+s*d/2);solid(f,a+s*w/2,b-d/2,a+s*w/2,b+d/2)}}
let cone=null
const parasol=(x,z,c,h=2.2,r=1.3)=>toppling('umbrella',x,z,()=>{pole(WHITE,x,h/2-.05,z,.06,h+.1,.06);shape(cone??=new T.ConeGeometry(.5,1,8),c,x,h-.225,z,r*2,.45,r*2);furniture.push([x,z,x,z,.06,false])})

// ---------------------------------------------------------------- the wall
// Knee-high, plastered, with a coping, and a pier at each side of an opening. It follows the ground along its whole length.
const HIGH=.52,THICK=.2
function wall(p,from,to){
 level(0)
 let n=p.length,out=p.map((q,i)=>{let a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return [-(b[1]-a[1])/l,(b[0]-a[0])/l]}),foot=p.map(q=>gnd(...q))
 let P=(i,k,y)=>[p[i][0]+out[i][0]*k,foot[i]+y,p[i][1]+out[i][1]*k]
 for(let i=1;i<n;i++){
  let [u,v]=[(out[i-1][0]+out[i][0])/2,(out[i-1][1]+out[i][1])/2]
  for(let s of [1,-1]){
   face('trim',[P(i-1,s*THICK,-.9),P(i,s*THICK,-.9),P(i,s*THICK,HIGH-.09),P(i-1,s*THICK,HIGH-.09)],[u*s,0,v*s],CREAM,8,FLAT)
   face('trim',[P(i-1,s*(THICK+.05),HIGH-.09),P(i,s*(THICK+.05),HIGH-.09),P(i,s*(THICK+.05),HIGH),P(i-1,s*(THICK+.05),HIGH)],[u*s,0,v*s],CAP,8,FLAT)}
  face('trim',[P(i-1,-THICK-.05,HIGH),P(i,-THICK-.05,HIGH),P(i,THICK+.05,HIGH),P(i-1,THICK+.05,HIGH)],[0,1,0],CAP,8,FLAT)
  furniture.push([p[i-1][0],p[i-1][1],p[i][0],p[i][1],THICK,false])}
 for(let [end,i,j] of [[from,0,1],[to,n-1,n-2]])if(end){let f=grid(...p[i],p[j][0]-p[i][0],p[j][1]-p[i][1]);level(foot[i]);box_('trim',f,.05,0,-.9,.6,1.62,.6,CREAM);box_('trim',f,.05,0,.72,.7,.1,.7,CAP)}}
// each wall in stretches of 25 m or so, which are drawn when somebody is near: [middle x, z, reach, draw]
function stretches(line){
 let parts=[],now=[line[0].slice(0,2)],run=0,first=true
 for(let i=1;i<line.length;i++){
  let [x,z]=line[i-1],[u,v]=line[i],l=hypot(u-x,v-z),k=Math.max(1,Math.ceil(l/7)) // no piece so long that the ground could leave it
  for(let j=1;j<=k;j++){now.push([x+(u-x)*j/k,z+(v-z)*j/k]);run+=l/k;if(run>25&&(i<line.length-1||j<k)){parts.push([now,first,false]);now=[now.at(-1)];run=0;first=false}}}
 parts.push([now,first,true])
 return parts.map(([p,a,b])=>{let [x,z]=p[p.length>>1];return [x,z,18,()=>wall(p,a,b)]})}

// ---------------------------------------------------------------- on the promenade
// a small shop with a hatch towards the sea
const SOLD=[['ICE CREAM',0xf3dfe3,0xd9607a,0xffffff],['COFFEE',0x6d4b35,0xe9dcc3,0x4a2f20],['COLD DRINKS',0xe6eef0,0x2f77b5,0xffffff],['FISH & CHIPS',0xf4efdf,0xd8453a,0xffffff],['SURF SCHOOL',0x2f9e8f,0xf1c232,0x20434a]]
function kiosk(x,z,r,n=0){
 let f=facing(x,z,r),[name,body,cloth,ink]=SOLD[n%SOLD.length],W=4.4,DEEP=2.8,H=2.6
 level(Math.max(...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>gnd(...f.at(a*W/2,b*DEEP/2)))))
 box_('trim',f,0,-.25,-.9,W+.8,1,DEEP+1.1,CONCRETE)
 for(let s of [-1,1])box_('shell',f,s*(W/2-.06),0,.1,.12,H-.1,DEEP,body);box_('shell',f,0,DEEP/2-.06,.1,W,H-.1,.12,body)
 box_('shell',f,0,-DEEP/2+.06,.1,W,.95,.12,body);box_('shell',f,0,-DEEP/2+.06,2.2,W,H-2.2,.12,body);box_('trim',f,0,-DEEP/2-.14,1.05,W-.2,.07,.5,WOOD)
 for(let s of [-1,1])box_('shell',f,s*(W/2-.35),-DEEP/2+.06,1.05,.7,1.15,.12,body)
 box_('trim',f,0,DEEP/2-.4,1.15,W-.6,.05,.4,WOOD);for(let k=0;k<7;k++)box_('trim',f,-1.6+k*.52,DEEP/2-.4,1.2,.16,.26+.05*(k%3),.16,CLOTHS[(k+n)%6]) // what stands on the shelf
 box_('shell',f,0,-.1,H,W+.5,.16,DEEP+.7,WHITE)
 for(let k=0;k<8;k++){let a=-W/2+(k+.5)*W/8,P=(q,b,y)=>at3(f,a+q*W/16,b,y),c=k%2?WHITE:cloth;for(let s of [1,-1])face('trim',[P(-1,-DEEP/2,2.35),P(1,-DEEP/2,2.35),P(1,-DEEP/2-1.15,1.98),P(-1,-DEEP/2-1.15,1.98)],[0,s,0],c,8,FLAT);box_('trim',f,a,-DEEP/2-1.16,1.8,W/8,.18,.03,c)}
 box_('trim',f,0,-DEEP/2-.12,H+.16,W-.4,.62,.1,cloth);words(name,grid(...f.at(0,-DEEP/2-.06),f.ux,f.uz),0,H+.47,W-.6,.54,hex(ink),hex(cloth))
 let g=facing(x,z,r+PI);box_('trim',g,0,-DEEP/2-.05,1.6,W-.8,.6,.06,cloth);words(name,grid(...g.at(0,-DEEP/2+.04),g.ux,g.uz),0,1.9,W-1,.52,hex(ink),hex(cloth))
 round(f,0,0,W,DEEP)
 for(let s of [-1,1]){let a=s*(W/2+1.5);toppling('table',...f.at(a,-1.5),()=>{let [u,v]=f.at(a,-1.5);pole(WOOD,u,.73,v,.8,.05,.8);pole(STEEL,u,.36,v,.07,.72,.07);pole(STEEL,u,.02,v,.5,.04,.5);furniture.push([u,v,u,v,.4,false])})}}
// a footbridge over the mouth of a river, from one end of the promenade to the other
function footbridge([ax,az,ay],[bx,bz,by],W=6.5){
 level(0);let l=hypot(bx-ax,bz-az),f=grid((ax+bx)/2,(az+bz)/2,bx-ax,bz-az),y=a=>ay+(by-ay)*(a/l+.5),deck=(s,b,h)=>at3(f,s*l/2,b,y(s*l/2)+h)
 face('trim',[deck(-1,-W/2,0),deck(1,-W/2,0),deck(1,W/2,0),deck(-1,W/2,0)],[0,1,0],0xcabfac,3);face('trim',[deck(-1,-W/2,-.45),deck(1,-W/2,-.45),deck(1,W/2,-.45),deck(-1,W/2,-.45)],[0,-1,0],CONCRETE,8,FLAT)
 let n=Math.round(l/2.4)
 for(let s of [-1,1]){
  let out=[-f.uz*s,0,f.ux*s],b=s*(W/2),rail=(h,w)=>bar(deck(-1,b-s*.12,h),deck(1,b-s*.12,h),w,WHITE)
  face('trim',[deck(-1,b,-.45),deck(1,b,-.45),deck(1,b,.14),deck(-1,b,.14)],out,CREAM,8,FLAT);face('trim',[deck(-1,b-s*.24,0),deck(1,b-s*.24,0),deck(1,b-s*.24,.14),deck(-1,b-s*.24,.14)],out.map(v=>-v),CREAM,8,FLAT);face('trim',[deck(-1,b,.14),deck(1,b,.14),deck(1,b-s*.24,.14),deck(-1,b-s*.24,.14)],[0,1,0],CAP,8,FLAT)
  rail(1.12,.09);rail(.8,.04);rail(.48,.04);for(let i=0;i<=n;i++){let a=(i/n-.5)*l;box_('trim',f,a,b-s*.12,y(a)+.1,.08,1.02,.08,WHITE)}
  solid(f,-l/2,b-s*.12,l/2,b-s*.12,.12)}
 for(let a of [-l/4,0,l/4])for(let b of [-W/3,W/3]){let [x,z]=f.at(a,b);turned('trim',x,z,[[.34,-9],[.34,y(a)-.45]],10,CONCRETE)}}

// ---------------------------------------------------------------- on the sand
// a sunshade with two towels
function shade(x,z,r,n=0){level(gnd(x,z));let f=facing(x,z,r);parasol(x,z,CLOTHS[n%6],2.1,1.25);for(let s of [-1,1])box_('trim',f,s*.8,-.3,.01,.8,.03,1.8,CLOTHS[(n*5+s+1+(n>>2))%6])}
// a row of loungers to hire
function loungers(x,z,r,n=6){
 let f=facing(x,z,r),turn=Math.atan2(-f.uz,f.ux)
 for(let i=0;i<n;i++){let a=(i-(n-1)/2)*2.7
  for(let s of [-.585,.585]){let [X,Z]=f.at(a+s,0);toppling('lounger',X,Z,()=>{let put=(y,b,w,h,d)=>{let [u,v]=f.at(a+s,b);box(WHITE,u,y,v,w,h,d,0,turn,0)};put(.315,0,.62,.07,1.35);put(.55,.95,.62,.5,.1);for(let e of [-.55,.55])put(.14,e,.56,.28,.06);furniture.push([...f.at(a+s,-.5),...f.at(a+s,.5),.31,false])})}
  parasol(...f.at(a,.3),0xf4f1e8,2.3,1.4)}}
function net(x,z,r){
 let f=facing(x,z,r);level(gnd(x,z));for(let s of [-1,1]){box_('trim',f,s*4.7,0,-.3,.1,2.8,.1,0xd9b13a);solid(f,s*4.7,0)}
 strip('rail',x,z,9.2,-f.uz,f.ux,1.45,2.43,0x30353a,17);for(let y of [1.45,2.4])box_('trim',f,0,0,y,9.4,.06,.04,WHITE)
 for(let s of [-1,1]){box_('trim',f,s*4,0,.01,.05,.02,16,0x2f77b5);box_('trim',f,0,s*8,.01,8,.02,.05,0x2f77b5)}}
const shower=(x,z,r)=>{level(gnd(x,z));let f=facing(x,z,r);box_('trim',f,0,0,-.05,1.8,.1,1.8,0xb9b4a8);box_('trim',f,0,0,0,.12,2.3,.12,STEEL);box_('trim',f,.25,0,2.2,.5,.06,.06,STEEL);solid(f,0,0)}
// boards laid over the sand from an opening in the wall towards the water
function planks(x,z,r,l){let f=facing(x,z,r);for(let b=.4;b<l;b+=.8){let [u,v]=f.at(0,-b);level(gnd(u,v));box_('trim',f,0,-b,-.03,1.7,.07,.74,b%1.6<.8?WOOD:0x957249)}}
// the lifeguards' look-out on its legs, with a ramp behind it and their flag
function tower(x,z,r,n=0){
 let f=facing(x,z,r),paint=[0xd8453a,0xf1c232,0x2f77b5,0xf4f1e8][n%4],roof=[0xf4f1e8,0xd8453a,0xf4f1e8,0xd8453a][n%4],F=1.7
 level(gnd(x,z))
 for(let a of [-1.2,1.2])for(let b of [-1.2,1.2])box_('trim',f,a,b,-1,.16,1+F,.16,WOOD);for(let b of [-1.2,1.2])box_('trim',f,0,b,F-.55,2.5,.12,.1,WOOD)
 box_('trim',f,0,-.3,F,3.4,.14,3.9,WOOD);box_('shell',f,0,.35,F+.14,2.3,.95,2.1,paint);box_('trim',f,0,.35,F+1.09,2.34,.07,2.14,WHITE)
 for(let a of [-1.08,1.08])for(let b of [-.62,1.32])box_('trim',f,a,b,F+1.1,.13,1.1,.13,WHITE);box_('shell',f,0,1.34,F+1.1,2.2,1.1,.08,paint)
 for(let [a,b,w,d] of [[0,-.64,2.1,.03],[-1.1,.35,.03,1.9],[1.1,.35,.03,1.9]])box_('trim',f,a,b,F+1.16,w,1,d,0x51707a)
 hip(f,-1.6,1.6,-1.25,1.75,F+2.2,.6,roof,21,1.2,1.2,WHITE,'trim')
 for(let [a0,b0,a1,b1] of [[-1.65,-2.2,1.65,-2.2],[-1.65,-2.2,-1.65,1.6],[1.65,-2.2,1.65,1.6]]){bar(at3(f,a0,b0,F+1.05),at3(f,a1,b1,F+1.05),.07,WHITE);bar(at3(f,a0,b0,F+.6),at3(f,a1,b1,F+.6),.05,WHITE);for(let t of [0,.5,1])box_('trim',f,a0+(a1-a0)*t,b0+(b1-b0)*t,F+.1,.08,.98,.08,WHITE)}
 {let low=gnd(...f.at(0,5.6))-gnd(x,z);face('trim',[at3(f,-.6,1.6,F+.12),at3(f,.6,1.6,F+.12),at3(f,.6,5.6,low+.04),at3(f,-.6,5.6,low+.04)],[0,1,0],WOOD,8,FLAT);face('trim',[at3(f,-.6,1.6,F),at3(f,.6,1.6,F),at3(f,.6,5.6,low-.08),at3(f,-.6,5.6,low-.08)],[0,-1,0],WOOD,8,FLAT);for(let s of [-.6,.6])bar(at3(f,s,1.6,F+1),at3(f,s,5.6,low+.9),.06,WHITE)}
 box_('trim',f,1.9,-2,-1,.07,6.4,.07,WHITE);for(let [y,c] of [[4.85,0xd8453a],[4.45,0xf1c232]])box_('trim',f,2.5,-2,y,1.15,.4,.02,c)
 box_('trim',f,-1.4,-2.28,F+.25,.72,.72,.07,0xd8453a);for(let [w,h] of [[.5,.14],[.14,.5]])box_('trim',f,-1.4,-2.33,F+.61-h/2,w,h,.03,WHITE)
 round(f,0,-.1,3.3,3.6);solid(f,0,1.7,0,5.4,.5);solid(f,1.9,-2)}
// surfboards leaning in a rack
function boards(x,z,r){
 let f=facing(x,z,r);level(gnd(x,z));for(let s of [-1,1]){box_('trim',f,s*2,0,-.2,.1,1.5,.1,WOOD);solid(f,s*2,0)}box_('trim',f,0,0,1.15,4.2,.09,.09,WOOD);box_('trim',f,0,.5,-.02,4.2,.09,.09,WOOD);solid(f,-2,.25,2,.25,.3)
 for(let i=0;i<7;i++){let a=-1.7+i*.565,h=2+.12*(i*3%5),w=.27,c=CLOTHS[(i*5+2)%6],lean=y=>.55-y*.42,edge=[[0,0],[.62,.05],[.92,.25],[1,.5],[.86,.75],[.5,.93],[0,1]]
  let P=([s,t],e)=>at3(f,a+s*w*e,lean(t*h),.05+t*h)
  for(let s of [1,-1])face('trim',[...edge.map(q=>P(q,1)),...edge.slice(1,-1).reverse().map(q=>P(q,-1))],[-f.uz*s,.35*s,f.ux*s],s>0?0xeee9dc:c,8,FLAT)}}
// a small boat drawn up on the sand, its bow towards the water
function boat(x,z,r,n=0){
 let f=facing(x,z,r),paint=[0x2f77b5,0xf4f1e8,0xd8453a,0x2f9e8f][n%4],R=[[0,-2.1],[.42,-1.5],[.68,-.6],[.72,.4],[.6,1.7]],K=[[0,-1.75],[.2,-1.4],[.4,-.6],[.45,.4],[.38,1.6]],H=.62
 level(gnd(x,z));let P=(q,s,y)=>at3(f,q[0]*s,q[1],y)
 for(let s of [1,-1])for(let i=1;i<R.length;i++){
  let o=[f.ux*s-f.uz*(i===1?-.8:0),0,f.uz*s+f.ux*(i===1?-.8:0)]
  face('trim',[P(K[i-1],s,.02),P(K[i],s,.02),P(R[i],s,H),P(R[i-1],s,H+(i===1?.1:0))],o,paint,8,FLAT);face('trim',[P(K[i-1],s*.9,.06),P(K[i],s*.9,.06),P(R[i],s*.92,H),P(R[i-1],s*.92,H+(i===1?.1:0))],o.map(v=>-v),WOOD,8,FLAT)
  bar(P(R[i-1],s*.97,H+(i===1?.12:.02)),P(R[i],s*.97,H+.02),.07,WHITE)}
 face('trim',[P(K[4],-1,.02),P(K[4],1,.02),P(R[4],1,H),P(R[4],-1,H)],[-f.uz,0,f.ux],paint,8,FLAT);face('trim',[P(K[4],-.9,.06),P(K[4],.9,.06),P(R[4],.9,H),P(R[4],-.9,H)],[f.uz,0,-f.ux],WOOD,8,FLAT)
 face('trim',[...K.map(q=>P(q,1,.12)),...[...K].slice(1).reverse().map(q=>P(q,-1,.12))],[0,1,0],WOOD,8,FLAT);for(let b of [-.5,.7])box_('trim',f,0,b,H-.2,1.2,.05,.26,WOOD);bar(at3(f,-.45,-.9,H+.03),at3(f,-.35,1.5,H+.03),.05,0xc9a874)
 solid(f,0,-1.6,0,1.3,.6)}

// ---------------------------------------------------------------- putting it into the squares of the map
D.kit={wall,stretches,parasol,kiosk,footbridge,shade,loungers,net,shower,planks,tower,boards,boat}
const NEAR={kiosks:[7,kiosk],towers:[7,tower],shades:[2,shade],loungers:[10,loungers],showers:[2,shower],nets:[10,net],planks:[15,planks],boards:[3,boards],boats:[3,boat]}
const squares=new Map(),put=(x,z,kind,row)=>{let k=Math.floor(x/500)+','+Math.floor(z/500),s=squares.get(k);if(!s)squares.set(k,s={});(s[kind]??=[]).push(row)}
for(let line of D.wall)for(let part of stretches(line))put(part[0],part[1],'local',part)
for(let list of Object.values(D.bridges))for(let [a,b] of list)put(a[0],a[1],'local',[(a[0]+b[0])/2,(a[1]+b[1])/2,hypot(b[0]-a[0],b[1]-a[1])/2+4,()=>footbridge(a,b)])
for(let kind in NEAR)for(let [x,z,...more] of D[kind]){let [reach,draw]=NEAR[kind];put(x,z,'local',[x,z,reach,()=>draw(x,z,...more)])}
for(let [x,z,r,h] of D.palms)put(x,z,'trees',[x,z,1,h])
for(let [x,z,r] of D.lamps)put(x,z,'lamps',[x,z,r,5.4,1.2,false,true])
for(let q of D.walks)put(q[0],q[1],'walks',q)
for(let [x,z,r] of D.benches)put(x,z,'things',[x,z,r,'bench'])
for(let [x,z,r] of D.bins)put(x,z,'things',[x,z,r,'waste_basket'])
for(let [x,z,r,k] of D.rest){let s=k%2?.8:-.8;put(x,z,'rest',[x-s*cos(r),z+s*sin(r),r,['lie','lean','sit'][k%3]])} // on one of the towels
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 let own=D.areas[area]&&squares.get(i+','+j);if(!own)return
 for(let kind in own)(data[kind]??=[]).push(...own[kind])})
})()
