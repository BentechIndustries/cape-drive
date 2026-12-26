'use strict'
// The quiet streets of Constantia and Bishopscourt: what the houses are painted and roofed with, and what stands between a
// garden and the lawn beside the road. Read by eye off aerial pictures and Street View, house by house at random and not one
// by one: mostly white and cream walls under charcoal and grey roofs, some tiles and some thatch, behind clipped hedges and
// white garden walls. Which house gets which wall is told by the numbers 20 to 31 that GREEN in tools/city.py writes.
{
const WHITE=0xf1ede3
Object.assign(CITY.wallLooks,{
 20:['hedge',{h:2.1,t:1,col:0x55702f,pillar:WHITE,gates:true}],21:['hedge',{h:1.8,t:.9,col:0x4b6530,pillar:0xe4dcc8,gates:true}],22:['hedge',{h:2.4,t:1.1,col:0x5c7434,pillar:WHITE,gates:true}],
 23:['hedge',{h:2,t:1,col:0x4f6a2c,pillar:0xcfc6b2,gates:true}],24:['hedge',{h:1.6,t:.9,col:0x62773a,pillar:WHITE,gates:true}],
 25:['wall',{h:1.5,col:0xf3f0e8,cap:0xe6e2d6,top:.7,wide:.8}],26:['wall',{h:1.9,col:0xefebe0,cap:0xe2dccd,ivy:true}],27:['wall',{h:1.9,col:0xf3f0e8,cap:0xe6e2d6}],
 28:['wall',{h:1.5,col:0xa79f90,cap:0x9a9284,stone:true}],29:['wall',{h:2,col:0xe6dabf,cap:0xd8caa9}],30:['bars',{h:1.9,foot:.7,piers:3.6,wall:0xf1ede3}],
 31:['bars',{h:1.9,col:0x2f4a38,post:0x2f4a38,piers:2.8,ivy:1.6}]})
const WALLS=[0xf4f1ea,0xefe9dc,0xf5f3ee,0xe9e2d2,0xf1ede3,0xf4f1ea,0xdcd5c6,0xe6dcc6,0xcfcabd,0xf5f3ee,0xd9cbb0,0xc2b8a6]
const ROOFS=[0x4b4e52,0x5d5f62,0x3f4245,0x6e6a63,0x54565a,0x4b4e52,0x64615c,0x8a4a35,0x9a5a42,0x54483b,0x7a6248,0x8f9190,0x5a6a5e]
const HOMES=new Set(['yes','house','residential','detached','guess'])
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='constantia'&&area!=='kirstenbosch')return
 for(let b of data.B){
  if(b.front||b.draw||b.wall!==undefined||b[3]||!HOMES.has(b[5]))continue
  let [x,z]=b.corner||b[2][0],k=hash(x*1.31,z),q=hash(z,x*.73),s=hash(x+z,z*1.7),size=b[1]
  // the measured heights take the trees over a house for storeys
  b[0]=size<90?1:Math.min(2,b[0]||(size>240&&s<.4?2:1))
  b.wall=b.paint=WALLS[Math.floor(k*WALLS.length)]
  if(q<.86)b.roof=ROOFS[Math.floor(q/.86*ROOFS.length)]
  b.front={look:size<45?'shed':'house',brick:false,...q<.86?{}:{flat:true}}}})
}
