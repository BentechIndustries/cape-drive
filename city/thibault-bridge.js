'use strict' // keeps the names of the functions below out of the game's own
// The footbridge over the Liesbeek between the end of Thibault Avenue and the corner of Buchan and Bucksburn Road.
// The path and the river are OpenStreetMap's. The length and width of the deck were judged from aerial pictures, and what
// stands at the two ends from Street View (September 2026). Trees hide the railings there, so those are an estimate.
{
const CEMENT=0x5f5d57,EDGE=0x55534d,GREEN=0x2b4a3c,STEEL=0x7f8584,WOOD=0x5e3a22,LOG=0x77705f,TIN=0x5f7363
// s: metres along the path from the end of the street. o: metres to its left, which is downstream
const START=[6596.3,6988.8],WAY=[.7159,.6982],DECK=[9.3,25.3],MID=17.3,HALF_WIDTH=1.14
const at=(s,o)=>[START[0]+WAY[0]*s+WAY[1]*o,START[1]+WAY[1]*s-WAY[0]*o],turn=Math.atan2(...WAY)
const back=(x,z)=>[(x-START[0])*WAY[0]+(z-START[1])*WAY[1],(x-START[0])*WAY[1]-(z-START[1])*WAY[0]]
const block=(c,s,o,y,along,high,wide,rx=0,rz=0)=>{let [x,z]=at(s,o);box(c,x,y,z,wide,high,along,rx,turn,rz)}
const line=(c,s,o,y,s2,o2,y2,w)=>{let [x,z]=at(s,o),[u,v]=at(s2,o2);beam(c,x,y,z,u,y2,v,w)}
const stops=(s,o,s2,o2,r=.08)=>furniture.push([...at(s,o),...at(s2,o2),r,false])
function deck(from,to){ // in pieces, so that it follows the ground
 let mid=(from+to)/2,l=to-from
 block(CEMENT,mid,0,0,l+.01,.2,2*HALF_WIDTH-.2)
 for(let e of [-1,1]){let o=e*(HALF_WIDTH-.06)
  block(EDGE,mid,o,-.02,l+.01,.44,.16)
  for(let s of [from,mid]){let [x,z]=at(s,o);box(GREEN,x,.64,z,.06,1,.06,0,turn)}
  for(let [y,w] of [[1.14,.07],[.82,.04],[.5,.04]])line(GREEN,from,o,y,to,o,y,w)
  if(to>DECK[1]-.1){let [x,z]=at(to,o);box(GREEN,x,.64,z,.06,1,.06,0,turn)}
  stops(from,o,to,o)}}
function barrier(){ // the crash barrier across the end of the street. Walkers pass it on the left
 const FROM=-1.7,TO=-8.4,S=4.6
 for(let [y,out] of [[.49,-.05],[.6,.02],[.71,-.05]])block(STEEL,S+out,(FROM+TO)/2,y,.05,.13,FROM-TO)
 for(let o=FROM-.5;o>TO;o-=1.9)block(LOG,S+.16,o,.36,.16,.78,.16)
 stops(S,FROM,S,TO,.12)
 let [x,z]=at(S+.1,-1.35);pole(0x4c5450,x,1.1,z,.07,2.2,.07);stops(S+.1,-1.35,S+.1,-1.35)}
const HUT=[48.8,3.1]
function hut(){ // the guards' hut and the low wall of logs in front of it
 let [s,o]=HUT
 block(WOOD,s,o,1.05,2.4,2.1,1.7);for(let k=-5;k<=5;k++)for(let e of [-1,1])block(0x4a2c19,s+k*.22,o+e*.855,1.05,.02,2.1,.02)
 for(let e of [-1,1])block(TIN,s,o+e*.5,2.36,2.9,.05,1.22,0,e*.52*-1)
 for(let e of [-1,1])for(let k=0;k<4;k++)block(WOOD,s+e*1.19,o,2.15+k*.12,.04,.13,1.6-k*.42)
 block(0x1c2426,s,o-.86,1.45,.8,.55,.05);block(0x1c2426,s+1.2,o,1.45,.05,.55,.8)
 for(let k of [-.27,0,.27])block(0xb8bab4,s+k,o-.89,1.45,.03,.55,.03)
 stops(s-1.2,o,s+1.2,o,.85)
 for(let k=0;k<2;k++)line(LOG,s+1.75,o-1.1,.18+k*.24,s+1.75,o+1.5,.18+k*.24,.25);stops(s+1.75,o-1.1,s+1.75,o+1.5,.15)
 let [x,z]=at(s+2.4,o-1);pole(0x8d9492,x,1.2,z,.07,2.4,.07);stops(s+2.4,o-1,s+2.4,o-1)}
// The path comes out between two garden walls, which would otherwise be joined up across it (city/walls.js)
{const others=CITY.wayThrough;CITY.wayThrough=(x,z)=>{let [s,o]=back(x,z);return s>28&&s<57&&Math.abs(o-.3)<1.7||!!others?.(x,z)}}
const near=(s,o,S,O,r)=>hypot(s-S,o-O)<r
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i!==13||j!==13&&j!==14)return
 let mine=(s,o)=>Math.floor(at(s,o)[1]/500)===j,add=(s,o,r,fn)=>mine(s,o)&&(data.local??=[]).push([...at(s,o),r,fn])
 for(let s=DECK[0];s<DECK[1]-.1;s+=2)add(s+1,0,2,()=>deck(s,s+2))
 add(4.6,-5,5,barrier);add(...HUT,4,hut)
 // no trunk on the path, in the hut or in front of the barrier
 data.trees=data.trees.filter(([x,z])=>{let [s,o]=back(x,z);return !(s>-1&&s<56&&Math.abs(o)<1.8)&&!near(s,o,...HUT,2.4)&&!(s>-1&&s<5.6&&o<0&&o>-9)})
 data.walls=data.walls?.filter(([x,z])=>{let [s,o]=back(x,z);return !(s>0&&s<57&&Math.abs(o-.3)<2.6)&&!near(s,o,...HUT,2.6)})
 for(let t of [[6.6,-3.9,2,20,16.2],[7.4,-6.6,7,1.7,2.4],[7,-2.6,7,1.4,1.9],[6.6,2.6,7,1.6,2.2],[8.2,4.6,7,2,2.6]])if(mine(t[0],t[1]))data.trees.push([...at(t[0],t[1]),...t.slice(2)])})
// the signs
const board=(w,h,s,o,y,face,draw)=>{let c=document.createElement('canvas');c.width=256;c.height=Math.round(256*h/w);draw(c.getContext('2d'),c.width,c.height)
 let [x,z]=at(s,o),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,alphaTest:.4,roughness:.6,side:T.DoubleSide}));m.position.set(x,gnd(x,z)+y,z);m.rotation.y=face;m.userData.solid=false;S.add(m)}
const noBikes=(g,w)=>{ // R 218: no motorcycles
 let r=w/2;g.fillStyle='#b3201f';g.beginPath();g.arc(r,r,r,0,7);g.fill();g.fillStyle='#f2f1ec';g.beginPath();g.arc(r,r,r*.78,0,7);g.fill()
 g.strokeStyle=g.fillStyle='#17191a';g.lineWidth=9;for(let x of [82,174]){g.beginPath();g.arc(x,152,23,0,7);g.stroke()}
 g.lineWidth=13;g.beginPath();g.moveTo(82,152);g.lineTo(112,122);g.lineTo(152,122);g.lineTo(174,152);g.moveTo(152,122);g.lineTo(162,96);g.moveTo(112,122);g.lineTo(128,86);g.lineTo(156,102);g.stroke();g.beginPath();g.arc(134,70,12,0,7);g.fill()
 g.strokeStyle='#b3201f';g.lineWidth=17;g.beginPath();g.moveTo(r-.56*r,r-.56*r);g.lineTo(r+.56*r,r+.56*r);g.stroke()}
const watched=(g,w,h)=>{g.fillStyle='#ecebe4';g.fillRect(0,0,w,h);g.fillStyle='#23443a';g.textAlign='center';g.font='bold 34px Arial';['THIS AREA IS','MONITORED','AND PATROLLED','24/7'].forEach((s,i)=>g.fillText(s,w/2,h*.24+i*h*.2,w-24))}
const towards=turn+PI
board(.6,.6,4.64,-1.35,1.5,towards,noBikes);board(.55,.62,4.64,-1.35,2.13,towards,watched)
board(.6,.6,HUT[0]+2.45,HUT[1]-1,2.05,turn,noBikes);board(.6,.7,HUT[0]+.75,HUT[1]-.9,1.4,turn-PI/2,watched)
}
