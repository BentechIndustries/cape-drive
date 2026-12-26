'use strict'
// The shops of High Constantia by hand: a white building of two floors with a cornice, red-brown sash windows upstairs and
// awnings over the shops, and the brick terrace before it with tubs, tables and umbrellas. The outline is from OpenStreetMap;
// heights, windows and colours were judged by eye off Street View, and none of the pictures are in the game. The order of the
// shops is made up, and there are no real names on them. The bricks and the car park come from LAID in tools/city.py.
// Loaded with city/landmarks.js in place, whose tools it uses.
;(()=>{
const {grid,at3,face,box_,turned,bar,level,opening,flat,ledge,strip,words}=CITY.mason
const WHITE=0xf4f2ec,TRIM=0xfaf9f5,WOOD=0x8a3f28,DARK=0x23272a,ROOF=0xb9b299,TUB=0xc9c3b4,RED=0xc8222f,LEAF=0x5c7a3c
const CREAM=0xe9e4d3,BLUE=0xa9d0da,BLACK=0x26282a,TOP=7.15,FLOOR2=4.3
const OUT=[[4121.2,12074.1],[4123.8,12075.6],[4138.8,12072.7],[4204.6,12055.5],[4206.8,12046.3],[4200.3,12044.6],[4199.3,12047.5],[4180.5,12042.4],[4173.4,12044.5],[4172.9,12042.3],[4138.6,12051],[4138.8,12054]]
// the sides with shops, from west to east, with the awning over each bay: null for none, two colours for stripes
const FRONTS=[{a:[4138.6,12051],b:[4172.9,12042.3],cloth:[CREAM,CREAM,null,[BLACK,WHITE],[BLACK,WHITE],[BLACK,WHITE],CREAM,CREAM,null,CREAM,CREAM,CREAM,CREAM],doors:[2,4,8,11]},
 {a:[4173.4,12044.5],b:[4180.5,12042.4],cloth:[CREAM,CREAM],doors:[]},{a:[4180.5,12042.4],b:[4199.3,12047.5],cloth:[CREAM,CREAM,CREAM,BLUE,BLUE,BLUE,CREAM,CREAM],doors:[2,4,7],text:[4,'BOUTIQUE']}]
for(let e of FRONTS){e.l=hypot(e.b[0]-e.a[0],e.b[1]-e.a[1]);e.f=grid(...e.a,e.b[0]-e.a[0],e.b[1]-e.a[1])}
let floor=null
const base=()=>floor??=Math.max(...FRONTS.flatMap(e=>[e.a,e.b]).map(q=>townGnd(...q)))+.04
const wallNormal=f=>[f.uz,-f.ux]

// cloth on two arms, open below
function awning(f,a,w,colour){let n=wallNormal(f),P=(s,b,y)=>at3(f,a+s*w/2,b,y)
 for(let [s,o] of [[1,0],[-1,-.04]])face('shell',[P(-1,-.05,3.5+o),P(1,-.05,3.5+o),P(1,-1.35,2.72+o),P(-1,-1.35,2.72+o)],[n[0]*.5*s,s,n[1]*.5*s],colour)
 box_('trim',f,a,-1.35,2.54,w,.2,.03,colour)}
function shops({f,l,cloth,doors,text}){let n=cloth.length,w=l/n,[u,v]=wallNormal(f)
 for(let i=0;i<n;i++){let a=(i+.5)*w,[x,z]=f.at(a,0),c=cloth[i],door=doors.includes(i),frame=c===BLUE?0x8fbfca:Array.isArray(c)?DARK:TRIM
  opening(x,z,door?.02:.5,door?1.5:Math.min(1.7,w-.6),door?2.6:2.15,u,v,frame,{round:false,nxw:2,nyw:door?1:2,rim:.09,bar:frame})
  if(!door)box_('trim',f,a,-.1,.38,Math.min(1.7,w-.6)+.24,.09,.2,0x3a3c3e)
  opening(x,z,FLOOR2,1.05,1.9,u,v,WOOD,{round:false,nxw:4,nyw:6,rim:.09,bar:WOOD});box_('trim',f,a,-.09,FLOOR2-.16,1.35,.08,.18,0x5b4a40)
  if(!c)continue
  if(Array.isArray(c))for(let k=0;k<6;k++)awning(f,a+((k+.5)/6-.5)*w*.94,w*.94/6,c[k%2]);else awning(f,a,w*.94,c)
  for(let s of [-1,1])bar(at3(f,a+s*w*.45,-.03,2.5),at3(f,a+s*w*.45,-1.33,2.62),.035,c===BLACK?DARK:0xd8d8d4)}
 if(text)words(text[1],f,(text[0]+.5)*w,3.84,4.6,.46,'#2b2b2b')}
function building(){level(base())
 let n=OUT.length
 OUT.forEach((a,i)=>{let b=OUT[(i+1)%n],l=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,nx=v,nz=-u
  if(inside(x+nx*.3,z+nz*.3,OUT)){nx=-nx;nz=-nz}
  strip('shell',x,z,l,nx,nz,-4,TOP,WHITE);ledge(x,z,l,nx,nz,TOP-.12,.16,.26,TRIM);ledge(x,z,l,nx,nz,TOP-.5,.12,.14,TRIM)
  // plain sash windows on the sides without shops
  if(l<5||FRONTS.some(e=>hypot((e.a[0]+e.b[0])/2-x,(e.a[1]+e.b[1])/2-z)<1))return
  for(let k=0,m=Math.max(1,Math.round(l/3.4));k<m;k++){let t=((k+.5)/m-.5)*l,X=x+t*u,Z=z+t*v;for(let y of [.9,FLOOR2])opening(X,Z,y,1.05,y>2?1.9:1.6,nx,nz,WOOD,{round:false,nxw:4,nyw:y>2?6:5,rim:.09,bar:WOOD})}})
 flat(OUT,TOP-.55,ROOF)
 for(let e of FRONTS)shops(e)}

// ---------------------------------------------------------------- the terrace: tubs, long planters, tables and umbrellas
const PIECES=[],put=(f,a,b,r,fn)=>{let [x,z]=f.at(a,b);PIECES.push([x,z,r+.5,()=>{try{level(gnd(x,z));fn(grid(x,z,f.ux,f.uz));furniture.push([x,z,x,z,r,false])}finally{level(0)}}])}
const ball=(f,a,b,y,r,colour)=>turned('trim',...f.at(a,b),[[r*.35,y],[r*.95,y+r*.5],[r,y+r],[r*.7,y+r*1.6],[.01,y+r*1.9]],7,colour)
const tub=(f,a,b,tall)=>put(f,a,b,.32,g=>{box_('trim',g,0,0,-.1,.5,(tall?.95:.6)+.1,.5,tall?0xc8a878:TUB);ball(g,0,0,tall?.85:.5,.36,LEAF)})
const box=(f,a,b)=>put(f,a,b,.6,g=>{box_('trim',g,0,0,-.1,1.7,.6,.55,0xefece4);for(let t of [-.55,0,.55])ball(g,t,0,.4,.3,t?0x6f8d3e:LEAF)})
const closed=(f,a,b)=>put(f,a,b,.2,()=>{let [x,z]=f.at(a,b);turned('trim',x,z,[[.26,-.03],[.26,.07],[.03,.09],[.03,.95]],6,0x55585a);turned('trim',x,z,[[.17,.95],[.2,1.3],[.13,2.1],[.02,2.65]],7,RED)})
const shade=(f,a,b)=>put(f,a,b,.55,g=>{let [x,z]=g.at(0,0);turned('trim',x,z,[[.035,-.03],[.035,2.75]],6,0x9a9c9c);turned('trim',x,z,[[1.65,2.2],[.05,2.8]],8,0xf3f1ea);turned('trim',x,z,[[.05,2.76],[1.62,2.17]],8,0xd9d6cc)
 turned('trim',x,z,[[.45,.7],[.45,.75],[.01,.76]],9,0xeceae4);for(let [p,q] of [[-.85,0],[.85,0],[0,.85],[0,-.85]]){box_('trim',g,p,q,.4,.42,.05,.42,0xf1efe9);box_('trim',g,p*1.22,q*1.22,.4,p?.05:.42,.45,p?.42:.05,0xf1efe9);for(let s of [-.17,.17])for(let t of [-.17,.17])box_('trim',g,p+s,q+t,-.05,.04,.46,.04,0xe4e2dc)}})
{const [A,,C]=FRONTS
 for(let a of [1.4,6.6,12,19.6,27.4,32.6])tub(A.f,a,-.55,a%4<1);for(let a of [2.6,7.2,9.3,12.2,16.9])tub(C.f,a,-.55,a>8&&a<13)
 for(let a of [4,9.5,15,25,30.5])box(A.f,a,-5.3);for(let a of [6.5,11.5,16.5])box(C.f,a,-5.3)
 for(let a of [7,12.3,28])shade(A.f,a,-3.6);shade(C.f,15,-3.6);for(let a of [16.8,17.7,22.4,23.3])closed(A.f,a,-4.7);for(let a of [8.6,9.4])closed(C.f,a,-4.6)}

const mine=(x,z,i,j)=>Math.floor(x/500)===i&&Math.floor(z/500)===j,mid=b=>b[2].reduce(([x,z],q)=>[x+q[0]/b[2].length,z+q[1]/b[2].length],[0,0])
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='constantia'||i!==8||j!==24)return
 for(let b of data.B){let [x,z]=mid(b);if(b[1]<1000||hypot(x-4167,z-12054)>12)continue
  b[0]=2;b[2]=OUT.map(q=>[...q]);b[3]='';b[5]='yes';b.paint=WHITE;b.route=true;b.draw=()=>{try{building()}finally{level(0)}};b.carWalls=OUT.map((q,k)=>[q,OUT[(k+1)%OUT.length]])}
 // no trunk in the building or against the shops
 let close=(x,z)=>FRONTS.some(({f,l})=>{let [a,b]=f.back(x,z);return a>-1&&a<l+1&&b>-2.4&&b<3})
 // and no bay on the bricks
 let bricks=([x,z])=>FRONTS.some(({f,l})=>{let [a,b]=f.back(x,z);return a>-4&&a<l+4&&b>-8.4&&b<4})
 data.cars=(data.cars||[]).filter(c=>!bricks(c));data.marks=(data.marks||[]).filter(m=>!bricks(m))
 let taken=(x,z)=>PIECES.some(p=>hypot(p[0]-x,p[1]-z)<1.3)
 data.trees=(data.trees||[]).filter(([x,z])=>!inside(x,z,OUT)&&!close(x,z)&&!taken(x,z))
 for(let [x,z,r,fn] of PIECES)if(mine(x,z,i,j))(data.local??=[]).push([x,z,r,fn])})
})()
