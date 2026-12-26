'use strict'
// The M3 through Constantia, from Edinburgh Drive to its end at Firgrove Way: what grows between its halves, the white line
// beside that strip, the guard rail in the south and the barrier behind the turning loop, where the game's freeway ends and
// the real one goes on. What grows where was read by eye off Street View and aerial pictures.
;(()=>{
const {grid,at3,ahead,face,box_,bar,level}=CITY.mason,up=[0,1,0],BUSH=7,LEAFY=0
const HALVES=[[],[]] // the half that goes north and the one that goes south, as pieces from north to south
for(let [n,w,p,way] of CITY.areas.find(a=>a.name==='constantia').R)if(way&&w===10&&(n==='Simon van der Stel Freeway'||n==='Edinburgh Drive')){let south=p[0][1]<p.at(-1)[1];HALVES[+south].push(south?p:[...p].reverse())}
// the middle of a half at z, and the way it runs towards the south
const spot=(south,z)=>{for(let p of HALVES[+south])for(let i=1;i<p.length;i++){let [a,b]=[p[i-1],p[i]];if(z>=a[1]&&z<=b[1]&&b[1]>a[1]){let l=hypot(b[0]-a[0],b[1]-a[1]);return [a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]),z,(b[0]-a[0])/l,(b[1]-a[1])/l]}}return null}
// a place on the strip: t runs from 0 at the tar of the half that goes north to 1 at that of the other
function strip(z,t,edge=5.3){let a=spot(false,z);if(!a)return null;let b=spot(true,z);if(!b)return null
 let nx=a[3],nz=-a[2],gap=(b[0]-a[0])*nx+(b[1]-a[1])*nz;return [a[0]+nx*(edge+(gap-2*edge)*t),z+nz*(edge+(gap-2*edge)*t),a[2],a[3],gap-2*edge]}
const BRIDGES=[[10796,10884],[11716,11744],[12386,12416],[12780,12904],[14048,14136]],under=(z,m=0)=>BRIDGES.some(([a,b])=>z>a-m&&z<b+m)
const mine=(x,z,i,j)=>Math.floor(x/500)===i&&Math.floor(z/500)===j

// ---------------------------------------------------------------- the strip: a thick hedge with trees, stones at the interchange, low scrub in the south
const PLANTS=[]
for(let z=9440;z<14250;z+=1.7){
 let k=hash(z,3.1),q=hash(z*1.7,9),stones=z>11205&&z<11318;if(stones||z>10796&&z<10884)continue
 let low=z>12990||under(z,5),rows=low?[.3,.72]:[.32,.68]
 for(let t of rows){let p=strip(z+(hash(z,t)-.5)*1.2,t+(hash(t,z)-.5)*.14);if(!p||p[4]<3)continue;let h=low?.8+.7*hash(z,t*7):2.3+.9*hash(z,t*7);if(low&&hash(t*3,z)<.3)continue;PLANTS.push([p[0],p[1],BUSH,h,low?1.3+.8*k:Math.min(p[4]*.55,2.4+.8*q)])}
 if(!low&&k<.115&&!under(z,14)){let p=strip(z,.35+.3*q);if(p&&p[4]>4)PLANTS.push([p[0],p[1],LEAFY,4.8+2*q,4.2+1.6*k])}}

// ---------------------------------------------------------------- the white line along the strip
const LINES=[]
for(let south of [false,true])for(let z=9424;z<14264;z+=4){let a=spot(south,z),b=spot(south,z+4);if(!a||!b)continue;let e=south?4.68:-4.68,A=[a[0]+a[3]*-e,a[1]+a[2]*e],B=[b[0]+b[3]*-e,b[1]+b[2]*e];LINES.push([(A[0]+B[0])/2,(A[1]+B[1])/2,Math.atan2(B[0]-A[0],B[1]-A[1]),hypot(B[0]-A[0],B[1]-A[1])+.04,.12,0])}

// ---------------------------------------------------------------- guard rail and barrier
const PIECES=[],STEEL=0xaab0b2
for(let z=13020;z<14240;z+=11.4){
 let P=[0,1,2,3].map(i=>strip(z+i*3.8,.5));if(P.some(p=>!p))continue
 let m=P[1];PIECES.push([m[0],m[1],8,()=>{for(let i=0;i<4;i++){let [x,z,u,v]=P[i],g=gnd(x,z);level(g);box_('trim',grid(x,z,u,v),0,0,-.4,.12,1.12,.14,0x6b6258)
  if(i<3){let q=P[i+1],h=gnd(q[0],q[1]);level(0);for(let s of [-1,1])for(let [y0,y1,o] of [[.44,.56,.13],[.56,.64,.08],[.64,.76,.13]]){let n=[v*s*o,-u*s*o];face('trim',[[x+n[0],g+y0,z+n[1]],[q[0]+n[0],h+y0,q[1]+n[1]],[q[0]+n[0],h+y1,q[1]+n[1]],[x+n[0],g+y1,z+n[1]]],[v*s,.05,-u*s],STEEL,9)}
   furniture.push([x,z,q[0],q[1],.16,false])}}}])}
// red and white blocks right across both halves, and boards with arrows on them
const END=[[5449.6,14310],[5485.4,14302.2]]
{let [a,b]=END,l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(l/2),f=grid(a[0],a[1],b[0]-a[0],b[1]-a[1]);PIECES.push([(a[0]+b[0])/2,(a[1]+b[1])/2,l/2+2,()=>{
 for(let i=0;i<n;i++){let s=(i+.5)*l/n,[x,z]=f.at(s,0);level(gnd(x,z));let c=i%2?0xc23a2c:0xf1ede3;box_('trim',f,s,0,-.2,l/n-.05,.45,.62,c);box_('trim',f,s,0,.25,l/n-.05,.62,.3,c)}
 for(let s of [5,l/2,l-5]){let [x,z]=f.at(s,.9);level(gnd(x,z));for(let e of [-.9,.9])box_('trim',f,s+e,.98,-.3,.1,2.6,.1,0x7d8385);box_('trim',f,s,.9,1.2,2.4,1,.06,0xc23a2c)
  for(let k=0;k<3;k++){let c=s-.8+k*.8,P=(u,y)=>at3(f,c+u,.86,y);for(let e of [-1,1])face('trim',[P(-.26,1.7+e*.42),P(-.02,1.7+e*.42),P(.3,1.7),P(.06,1.7)],ahead(f,-1),0xf4f1ea,9)}}
 furniture.push([...a,...b,.35,false])}])}

CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='constantia'||i<10||i>12||j<18||j>28)return
 let mineOnly=PLANTS.filter(t=>mine(t[0],t[1],i,j)),was=data.trees||=[],near=was.filter(t=>t[3]>3.5||!t[3])
 for(let t of mineOnly)if(!near.some(o=>hypot(o[0]-t[0],o[1]-t[1])<(t[2]===LEAFY?5:1.2)))was.push(t)
 for(let r of LINES)if(mine(r[0],r[1],i,j))(data.marks??=[]).push(r)
 for(let [x,z,r,fn] of PIECES)if(mine(x,z,i,j))(data.local??=[]).push([x,z,r,()=>{try{fn()}finally{level(0)}}])})
})()
