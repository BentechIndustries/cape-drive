'use strict';
// Imizamo Yethu and Hangberg, the two crowded quarters of Hout Bay. The outline of every home is real (Overture Maps and
// Google Open Buildings). How high it is comes from the survey in city/heights.js. What it is made of goes by its size and place, after aerial pictures: low homes of corrugated iron
// with nearly flat roofs, brick houses with a tiled or iron roof in the older streets of Imizamo Yethu,
// and the long council flats of Hangberg with their red roofs. Which home has which colour is made up.
{
const YETHU=[[-2590,12440],[-2480,12330],[-2340,12375],[-2225,12290],[-2205,12130],[-2010,12070],[-1680,12360],[-1680,12470],[-2000,12810],[-2060,12650],[-2270,12650],[-2280,12790],[-2510,12800],[-2620,12640]]
const HANGBERG=[[-4640,15260],[-4270,15290],[-4000,15300],[-3980,15390],[-3800,15410],[-3700,15400],[-3625,15440],[-3600,15740],[-3720,15860],[-3900,15860],[-4420,15530],[-4640,15420]]
const OLDER=[[[-2440,12500],[-2010,12530],[-2010,12640],[-2270,12640],[-2290,12710],[-2450,12700]],[[-2190,12250],[-2070,12130],[-1960,12250],[-2110,12520],[-2170,12500]]] // the streets of brick houses in Imizamo Yethu
const IRON=[0x9aa09f,0xa9aeac,0x8b908e,0xb7b9b4,0x9c8f80,0x7f8a90],BOARDS=[0xa8aba6,0x9aa19f,0xb9b3a3,0x8f9a9c,0xc9c1ae,0x6f8b98,0x8aa08c,0xb98e6c,0xcfc9ba,0x7d6f62,0xc7a874,0x9a5a4a]
const PLASTERED=[0xd9cfb8,0xc9b08c,0xb98f6a,0xe3dccb,0xa9b7a4,0xc58a6e,0x9fb3bd,0xe2c98f],pick=(list,k)=>list[Math.floor(k*list.length)%list.length]
const {face,box_,grid,level}=CITY.mason,DOORS=[0x6e4a34,0x35586b,0x4e6b4c,0x8a3a2e,0xb9b2a2]
// A home of corrugated sheets: walls that follow the ground, a sheet roof with a slight fall, a door and a window or two
function shack(p,floors,wall,iron,k){
 let turn=area2(p)>0?1:-1,xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2
 let hi=Math.max(...p.map(q=>gnd(...q))),floor=hi+.05,fall=k*6.28,u=Math.cos(fall)*.07,v=Math.sin(fall)*.07,top=floor+2.25+(floors-1)*2.3+.25*(k*13%1),roof=(x,z)=>top+(x-cx)*u+(z-cz)*v,type=k*31%1<.72?12:21,best=null
 level(0)
 each([...p,p[0]],(x,z,l,r,X,Z,U,V)=>{let nx=cos(r)*turn,nz=-sin(r)*turn
  face('shell',[[X,gnd(X,Z)-.4,Z],[U,gnd(U,V)-.4,V],[U,roof(U,V),V],[X,roof(X,Z),Z]],[nx,0,nz],wall,type)
  if(l<1.9||houseAt(x+nx*.8,z+nz*.8))return
  let w={x,z,l,nx,nz};if(!best||l>best.l)best=w
  let f=grid(x,z,-nz,nx),s=l>3.4?l*.25:0;for(let j=0;j<floors;j++)if(s||hash(x,z)<.5)box_('trim',f,s,0,floor+1+j*2.3,.85,.75,.1,0x2c3438,13)})
 if(best){let {x,z,l,nx,nz}=best,f=grid(x,z,-nz,nx),s=l>3.4?-l*.2:0,low=gnd(x,z);box_('trim',f,s,0,Math.max(low-.1,floor-.6),.85,Math.max(2,floor+1.95-Math.max(low-.1,floor-.6)),.12,DOORS[Math.floor(k*97)%5],7)}
 let out=p.map(([x,z])=>{let l=hypot(x-cx,z-cz)||1,e=1+Math.min(.16,.9*l)/l;return [cx+(x-cx)*e,cz+(z-cz)*e]})
 for(let t of T.ShapeUtils.triangulateShape(out.map(q=>new T.Vector2(...q)),[])){let q=t.map(i=>out[i]);face('shell',q.map(([x,z])=>[x,roof(x,z)+.05,z]),[-u,1,-v],iron,12)}
 each([...out,out[0]],(x,z,l,r,X,Z,U,V)=>face('trim',[[X,roof(X,Z)-.06,Z],[U,roof(U,V)-.06,V],[U,roof(U,V)+.05,V],[X,roof(X,Z)+.05,Z]],[cos(r)*turn,0,-sin(r)*turn],iron,13))}
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='houtbay')return
 for(let b of data.B){
  let p=b[2],[x,z]=p[0],yethu=inside(x,z,YETHU);if(!yethu&&!inside(x,z,HANGBERG)||b[3])continue
  let k=hash(x,z),m=hash(z,x),long=0,size=b[1];each([...p,p[0]],(_,__,l)=>{long=Math.max(long,l)})
  if(!yethu&&size>170&&size<420&&long>19){b[0]=3;b.wall=b.paint=pick([0xd8cdb4,0xcfc3aa,0xdad3c4,0xc9b79a],k);b.roof=0x9c4638;b.front={look:'flats',bare:1,rails:0,frac:.42};continue}
  if(size>170)continue
  let brick=yethu?size>24&&k<.8&&OLDER.some(q=>inside(x,z,q)):size>55&&k<.55
  b[0]=b.tall>8.2?3:b.tall>4.9?2:b.tall?1:size>45&&m>.86?2:1 // the survey knows most of them (city/heights.js)
  if(brick){b.wall=b.paint=pick(PLASTERED,m);if(k<.5)b.roof=pick([0x7d5140,0x8a5a46,0x8f8b84],m*7%1);else b.plan=pick(IRON,m);b.front={look:'house',high:2.7,bare:1,top:.12,frac:.34,flat:k>=.5};continue}
  b.wall=b.paint=pick(BOARDS,m);let iron=pick(IRON,k*7%1);b.draw=()=>shack(p,b[0],b.wall,iron,k)}})
}
