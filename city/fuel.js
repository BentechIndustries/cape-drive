'use strict' // keeps the names of the functions below out of the game's own
// Petrol stations. The map only has a flat canopy at each of them; here every one gets its forecourt, pumps, shop front and
// price board in the colours of the chain that runs it. Which chain stands where comes from the places in Overture Maps.
// The Engen on the corner of Main Road and Protea Road in Claremont, the Shell beside Paradise Park, the BP in Newlands Avenue and the
// Engen in Annandale Street, Gardens (city/annandale.js) are
// matched to the real ones by eye, and so are the few details given per station in the list. Names are plain lettering,
// never the chains' own signs. Loaded after city/fronts.js.
{
const WHITE=0xf4f3ee,DARK=0x2b2e33,STEEL=0xb9bec1
// bands: the edge of the canopy from the bottom up, as height and colour. ink: of the name. post, pump: colours. tag: the box on
// each post above the pumps. board: over the shop, with its name and the colour of that
const BRANDS={
 engen:{name:'ENGEN',tall:1.15,bands:[[.95,0x1d43b4],[.09,WHITE]],ink:'#ffffff',post:0xd9dcdd,pump:0x1d43b4,tag:0x23262c,totem:0x1d43b4,shop:'Quickshop',board:0x1d43b4,floor:'grey',flags:[0x1d43b4,0xe9ebee]},
 shell:{name:'Shell',bands:[[.07,WHITE],[.17,0xd8261c],[.46,0xf5b400],[.34,WHITE]],ink:'#c9281d',post:0xf0eee8,pump:0xf0eee8,tag:0xcf2a22,totem:WHITE,shop:'Select',board:0xf5b400,shopInk:'#c9281d',floor:'red',plate:1},
 total:{name:'TotalEnergies',gap:0x77706a,bands:[[.42,0x77706a],[.17,0xe0281c],[.45,0x77706a]],ink:'#ff2a1a',post:0xe4e2dd,pump:0xe9e7e2,tag:0x77706a,totem:0xeceae5,shop:'Bonjour',board:0x3a3735,shopInk:'#f0a04b',floor:'tar'},
 bp:{name:'bp',bands:[[.12,WHITE],[.4,0x0c8a3e],[.13,0x8fc73e],[.13,WHITE]],ink:'#ffffff',post:0xe8ebe6,pump:0x0c8a3e,tag:0x0c8a3e,totem:0x0c8a3e,shop:'Express',board:0x0c8a3e,floor:'grey'},
 astron:{name:'ASTRON ENERGY',bands:[[1.05,0xf2551f]],ink:'#2c2366',post:0x34373b,pump:0x3a2f7a,tag:0xf2551f,totem:0xf2551f,shop:'FreshStop',board:0x2b2e33,floor:'grey',dark:1},
 sasol:{name:'sasol',bands:[[.75,0x1286c8],[.25,WHITE]],ink:'#ffffff',post:0xe4e6e7,pump:0x1286c8,tag:0x14406f,totem:0x1286c8,shop:'Delight',board:0x14406f,floor:'tar'},
 // the BP in Newlands Avenue: a deep plain white edge, and the chain's green only on the pumps, the flags and the price board
 newlands:{name:'',bands:[[1.2,0xeceeec]],ink:'#0b8a3c',post:0xf1f1ed,pump:0x0b7a37,totem:WHITE,shop:'',board:0x33383d,floor:'red'},
 // canopies that carry no chain's colours in the street pictures
 plain:{name:'',bands:[[.95,WHITE]],ink:'#333333',post:0xeceae4,pump:0xe9e7e2,tag:0x8e2a2a,shop:'',board:0xb9b6ae,floor:'red'},
}
// the Engen in Annandale Street: its shop front is modelled in city/annandale.js. link: the edge of the short roof that joins the canopy to it
BRANDS.gardens={...BRANDS.engen,tall:1,bands:[[.1,WHITE],[.85,0x1b378f],[.06,WHITE]],pump:0x8f9598,post:0xeceded,shop:'',link:[[.95,WHITE],[.06,WHITE]]}
// brand, a point inside its canopy, and what differs from the chain's usual design. canopy: outlines, where the map has none or
// one that is not right. split: the outline in the map holds canopy and shop together. front: a point on the side the name faces
const STATIONS=[
 ['engen',7338,6735,{canopy:[[[7343.6,6757.4],[7341.6,6726.6],[7333.2,6727.1],[7335.4,6758]],[[7334.4,6743],[7324.5,6743.5],[7325.4,6756.2],[7335.2,6755.5]]],front:[7356,6742],isles:4,own:1,nameAt:-.78,shopAt:[7318,6750]}],
 ['shell',6316,7081,{front:[6303,7096],long:1,own:1,isles:3,shopAt:[6328,7065]}],
 ['bp',-408,703],['engen',2427,1526,{split:1,front:[2411,1509]}],['astron',2536,1047],['shell',2688,1285],['gardens',2772,1893,{canopy:[[[2759.4,1877.6],[2779.3,1914.7],[2786.6,1910.8],[2766.6,1873.7]],[[2768.9,1878],[2772.1,1884],[2778.8,1880.4],[2775.6,1874.4]]],front:[2752,1904],isles:4,spine:1,own:1,nameAt:-.86,shopAt:[2785,1890]}],['shell',2918,620,{under:1}],
 ['bp',3098,-85],['astron',3100,60],['plain',3098,2378,{shopWall:0xb07a50,rise:.14}],['shell',3176,1867],['astron',3515,-500],['engen',3691,1788],['astron',4446,1286],['astron',4622,1334,{shop:'Shop'}],
 ['total',5974,1220],['newlands',6460,6153,{canopy:[[[6447.6,6148.4],[6474,6148.4],[6474,6157.4],[6447.6,6157.4]]],front:[6460.8,6120],isles:4,own:1,shopAt:[6463,6173]}],['astron',6674,1799,{split:1,front:[6661,1816]}],['bp',6874,1438],['shell',6984,1416],['astron',7219,2298],
 ['total',7413,2526],['shell',7556,2726],['sasol',7664,2267,{small:1}],['engen',7780,3074,{shop:'Woolworths Food'}],['bp',7891,4805],['shell',8586,5044],['bp',8676,4704,{small:1}],
  ['astron',7798.8,8662,{front:[7778,8664.7],long:1,isles:2,shop:''}],
 ['bp',8671,9573],['engen',8485,9577],['engen',7228,9781],['astron',8104,9880],['engen',8527,10490],['shell',7216,10912],['shell',9123,11722],
 ['bp',8676,12411],['total',7465,12760],['engen',5713,13046],['bp',9415,13286],['astron',7384,13446],['shell',6492,13653],
 ['astron',-2284,14297,{front:[-2262,14284],own:1}],['shell',-2360,13781,{front:[-2380,13783]}],['bp',-2625,13089,{front:[-2642,13089],long:1}],['engen',-3230,13867],
 ['astron',8728,3619],['engen',8742,3590],['astron',-493,5271],
 ['astron',9164,6760,{front:[9173,6773]}],['shell',8711,8016],['total',9148,7927],['engen',9257,7878],['astron',9385,8172],['bp',8367,-150], // along the M5
 ['astron',7360,-149],['shell',7461,-139],['total',7886,-584], // Marine Drive in Paarden Eiland
]
// Sea Point, along Main Road: the canopy as metres from the south end of the road and from its middle, see city/fronts.js.
// The TotalEnergies further along is closed and being rebuilt, so it has only its bare canopy
const SEASIDE=[['shell',254,277,-13,-25],['engen',null,null,0,0,[-33.9136457,18.3915556,-8.1,4.2,10.5,20]],['astron',null,null,0,0,[-33.9120769,18.3928525,-9.6,6.7,8,14.5]]]

const inside=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const middle=p=>[p.reduce((n,q)=>n+q[0],0)/p.length,p.reduce((n,q)=>n+q[1],0)/p.length]

// ---------------------------------------------------------------- lettering, on one small sheet with a clear background
const PRICES='prices',WORDS=[...new Set(Object.values(BRANDS).flatMap(b=>[[b.name,b.ink],[b.name,'#ffffff'],[b.shop,b.shopInk||'#ffffff']]).concat([['1plus','#ffffff'],['Shop','#ffffff'],['Pick n Pay','#c9281d'],['Woolworths Food','#ffffff'],['NO EXIT','#e4e0d4'],['1plus','#2b86cf'],['Quickshop','#4c9a2e'],['Steers','#ffffff'],['ENGEN','#1b378f'],['Work Shop','#c9281d'],['Pick n Pay','#ffffff'],['express','#ff5a4a'],['bp','#0b8a3c'],['Wild Bean Cafe','#ffffff'],['GARDENS PRESBYTERIAN CHURCH','#ffffff'],['Sunday Service at 10:00am','#ffffff']]).filter(w=>w[0]).map(w=>w.join('|')))]
let sheet=null,cells_=new Map()
function letters(){
 if(sheet)return sheet
 let rows=Math.ceil((WORDS.length+1)/2),c=document.createElement('canvas');c.width=1024;c.height=T.MathUtils.ceilPowerOfTwo(rows*64);let g=c.getContext('2d');g.textBaseline='middle';g.textAlign='left'
 WORDS.forEach((w,i)=>{let [text,ink]=w.split('|'),x=i%2*512+6,y=(i>>1)*64;g.font=(text==='bp'||text==='Bonjour'?'bold ':'900 ')+'46px Arial';let wide=Math.min(500,g.measureText(text).width);g.fillStyle=ink;g.fillText(text,x,y+34,500);cells_.set(w,[x/1024,1-(y+60)/c.height,wide/1024,56/c.height,wide/56])})
 let i=WORDS.length,x=i%2*512,y=(i>>1)*64;g.fillStyle='#15171a';g.fillRect(x,y,256,64);g.fillStyle='#f4f1e6';g.font='bold 25px Arial';g.fillText('95    26.05',x+22,y+17);g.fillText('D     31.49',x+22,y+48);cells_.set(PRICES,[x/1024,1-(y+63)/c.height,256/1024,62/c.height,4])
 sheet=new T.CanvasTexture(c);sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=8;return sheet}
let words={p:[],n:[],u:[]}
// a word standing upright at a height above the sea, h high at most and w wide at most, facing (nx,nz)
function word(key,x,y,z,h,w,nx,nz){
 letters();let c=cells_.get(key);if(!c)return
 let [u,v,uw,vh,ratio]=c,H=Math.min(h,w/ratio),W=H*ratio,tx=nz,tz=-nx
 for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){words.p.push(x+a*W/2*tx+nx*.02,y+b*H/2,z+a*W/2*tz+nz*.02);words.n.push(nx,0,nz);words.u.push(u+(a+1)/2*uw,v+(b+1)/2*vh)}}
function hang(){ // everything lettered so far, as one mesh
 if(!words.p.length)return
 let g=new T.BufferGeometry(),map=letters().clone();map.needsUpdate=true
 g.setAttribute('position',new T.Float32BufferAttribute(words.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(words.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(words.u,2));words={p:[],n:[],u:[]}
 let o=new T.Mesh(g,new T.MeshStandardMaterial({map,alphaTest:.45,roughness:.55,envMapIntensity:.4}));o.userData.still=true;o.userData.solid=false;plaques.add(o)}

// ---------------------------------------------------------------- the ground: brick or tarmac over what was there
const FLOORS={grey:['brick_pavement_02',3.2,0xd8d2c8,2.9],red:['brick_pavement_02',3.2,0xd98e76,3.1],tar:['asphalt_02',5,0xa3a7ab,2.7],tan:['brick_pavement_02',3.2,0xc3a184,2.7],rust:['brick_pavement_02',3.2,0xcfa08c,2.6],dark:['asphalt_02',4,0x9a9893,1.6],bed:['asphalt_02',2.2,0xb3917a,3],gravel:['asphalt_02',2.2,0xdcc49a,4.6],slab:['brick_pavement_02',4.6,0xdedcd6,3]}
function pave(polys,kind,y=.055){
 let [tex,k,tint,gain]=FLOORS[kind],pos=[],uv=[]
 for(let p of polys){let v=drapeOnGrid(T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]).flatMap(t=>t.flatMap(i=>p[i])))
  for(let i=0;i<v.length;i+=6)for(let j of (v[i+2]-v[i])*(v[i+5]-v[i+1])-(v[i+4]-v[i])*(v[i+3]-v[i+1])>0?[0,4,2]:[0,2,4]){pos.push(v[i+j],y,v[i+j+1]);uv.push(v[i+j]/k,v[i+j+1]/k)}}
 let g=new T.BufferGeometry(),map=textures[tex].clone();map.needsUpdate=true
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(pos.map((_,i)=>i%3===1?1:0),3))
 let m=new T.MeshStandardMaterial({map,roughness:.95,envMapIntensity:.5,polygonOffset:true,polygonOffsetFactor:-1.5,polygonOffsetUnits:-6});m.color.setHex(tint).multiplyScalar(gain)
 let [x,z]=middle(polys[0]);g.boundingSphere=new T.Sphere(new T.Vector3(x,gnd(x,z),z),60)
 let o=new T.Mesh(g,onLand(m));o.receiveShadow=true;o.renderOrder=1;o.userData.solid=false;plaques.add(o)}

// ---------------------------------------------------------------- the parts
// a canopy lies along a (its long side, or the side facing the road) and b (towards the road): middle, half sizes, directions
function frameOf(p,front,long){
 let r=snug(p),ax=r.dx,az=r.dz,w=r.w,d=r.d,to=front&&[front[0]-r.x,front[1]-r.z]
 if(!to){ // the road that is nearest to one of its four sides
  let best=1e9;for(let [x,z,m] of [[ax,az,w],[-ax,-az,w],[az,-ax,d],[-az,ax,d]]){let e=roadAt(r.x+x*(m/2+5),r.z+z*(m/2+5))[0]+(m===w?1.5:0);if(e<best){best=e;to=[x,z]}}}
 if(Math.abs(to[0]*ax+to[1]*az)>Math.abs(to[0]*az-to[1]*ax)*(long?1:1.2))[ax,az,w,d]=[az,-ax,d,w]
 let bx=az,bz=-ax;if(bx*to[0]+bz*to[1]<0){bx=-bx;bz=-bz}
 ax=bz;az=-bx // seen from the road, a runs to the right... of someone at the shop
 return {x:r.x,z:r.z,ax,az,bx,bz,w:w/2,d:d/2,at:(a,b)=>[r.x+a*ax+b*bx,r.z+a*az+b*bz],turn:Math.atan2(ax,az),turnB:Math.atan2(bx,bz)}}
const under=f=>{let hi=-1e9;for(let a of [-1,0,1])for(let b of [-1,0,1])hi=Math.max(hi,gnd(...f.at(a*f.w,b*f.d)));return hi+4.6} // height of its underside
function canopy(f,B){
 let y=under(f),s=store('shell',f.x,f.z),t=store('trim',f.x,f.z),tall=B.bands.reduce((n,b)=>n+b[0],0),h=y
 for(let [k,c] of B.bands){block(s,f.x,f.z,h,k,f.w*2,f.d*2,f.bx,f.bz,C3(c),13,.3,h===y);h+=k}
 block(s,f.x,f.z,h-.05,.09,f.w*2-.7,f.d*2-.7,f.bx,f.bz,C3(0x9b9c9a),10,.4,false)
 block(t,f.x,f.z,y-.05,.06,f.w*2-.5,f.d*2-.5,f.bx,f.bz,C3(0xd4d5d2),12,.2) // ribbed ceiling
 if(B.dark&&f.w>4){let [x,z]=f.at(-f.w*.4,f.d+.02);block(t,x,z,y+.27,.66,f.w*.75,.05,f.bx,f.bz,C3(0x3b3e41),13)} // the dark panel in the orange
 return y+tall}
function lamps(f,y){let n=Math.max(1,Math.round(f.w/3.4)),m=f.d>4?[-.5,.5]:[0];for(let i=0;i<n;i++)for(let b of m){let [x,z]=f.at(((i+.5)/n*2-1)*f.w,b*f.d);block(store('trim',x,z),x,z,y-.09,.05,.6,.6,f.bx,f.bz,C3(0xfffdf2),13)}}
// the name on the edge of the canopy: towards the road, and on both ends
function names(f,B,y,at=.62){
 if(!B.name)return
 let tall=B.bands.reduce((n,b)=>n+b[0],0),h=B.plate?.62:B.name.length>8?.62:.66,t=store('trim',f.x,f.z)
 for(let [a,b,nx,nz,l] of [[f.w*at,f.d,f.bx,f.bz,f.w],[f.w,f.d*.3,f.ax,f.az,f.d],[-f.w,f.d*.3,-f.ax,-f.az,f.d]]){
  if(l<2.2)continue
  let Y=y+tall*.52,H=h*1.25*(B.tall||1),W=B.plate?1.95:Math.min(l*.95,(letters(),cells_.get(B.name+'|'+B.ink)[4])*H)
  if(Math.abs(a)<f.w)a=clamp(a,-f.w+W/2+.25,f.w-W/2-.25);else b=clamp(b,-f.d+W/2+.2,Math.max(0,f.d-W/2-.2))
  let [x,z]=f.at(a,b)
  if(B.gap)block(t,x+nx*.01,z+nz*.01,y+.3,.42,W+.3,.05,nx,nz,C3(B.gap),13)
  if(B.plate){block(t,x+nx*.06,z+nz*.06,y-.08,tall+.42,1.95,.16,nx,nz,C3(0xf7f6f1),13);Y=y+tall*.6;x+=nx*.14;z+=nz*.14}
  word(B.name+'|'+B.ink,x+nx*.04,Y,z+nz*.04,H,B.plate?1.7:l*.95,nx,nz)}}
function pump(x,z,f,B){
 let r=f.turn;box(0xc9c7c0,x,.75,z,.9,1.35,.5,0,r);box(B.pump,x,1.62,z,.94,.42,.54,0,r)
 let [u,v]=[f.bx,f.bz];for(let s of [-1,1]){box(0x1b1d20,x+u*s*.255+0,1.18,z+v*s*.255,.62,.34,.03,0,Math.atan2(u,v));box(0x26282b,x+u*s*.28+f.ax*.3,.72,z+v*s*.28+f.az*.3,.09,.5,.09,0,r)}}
// Concrete islands with a post at each end that carries the roof, two pumps between them and hoops against careless bumpers.
// They lie across the canopy, or along the middle of a long narrow one
function islands_(f,B,y,o){
 let n=o.isles||(o.long?Math.max(1,Math.round(f.d/4.2)):Math.max(1,Math.round(f.w/3.9))),half=Math.min(o.long?3:f.d*.62,2.9),[ux,uz,vx,vz]=o.long?[f.bx,f.bz,f.ax,f.az]:[f.bx,f.bz,f.ax,f.az],turn=Math.atan2(ux,uz)
 let look={...f,ax:ux,az:uz,bx:vx,bz:vz,turn:Math.atan2(vx,vz)}
 for(let i=0;i<n;i++){
  let t=(i+.5)/n*2-1,[x,z]=o.long?f.at(0,t*f.d*.9):f.at(t*f.w*.9,0),q=k=>[x+ux*k*half,z+uz*k*half]
  box(0xc4c1b8,x,.08,z,1.15,.17,half*2+.5,0,turn);furniture.push([...q(-.95),...q(.95),.5,false])
  for(let k of [-.62,.62]){let [X,Z]=q(k),g=gnd(X,Z),s=store('trim',X,Z);block(s,X,Z,g,y-g+.02,.24,.24,ux,uz,C3(B.post),13,.2,false);if(B.tag)block(s,X,Z,y-1.75,.95,.62,.3,vx,vz,C3(B.tag),13,.2)}
  for(let k of n===1&&half<2?[0]:[-.28,.28])pump(...q(k),look,B)
  for(let k of [-1.12,1.12]){let [X,Z]=q(k);for(let s of [-.35,.35])pole(0xd9dad6,X+vx*s,.42,Z+vz*s,.07,.84,.07);box(0xd9dad6,X,.84,Z,.77,.07,.07,0,turn)}}}
// the board with the prices beside the road
function totem(x,z,nx,nz,B,high=6.2){
 let g=gnd(x,z),s=store('trim',x,z),wide=B.name.length>8?2.3:1.9,pale=B.totem===WHITE||B.totem>0xe00000&&B.totem!==0xf2551f,c=C3(B.totem)
 block(s,x,z,g-.2,high+.2,wide,.38,nx,nz,c,13);block(s,x,z,g+high*.36,high*.27,wide-.25,.46,nx,nz,C3(0x1b1d20),13)
 if(B.plate){block(s,x,z,g+high*.7,1.5,wide-.2,.44,nx,nz,C3(0xf5b400),13);block(s,x,z,g+high*.12,.9,wide-.3,.44,nx,nz,C3(0xd8261c),13)}
 for(let k of [-1,1]){let X=x+nx*k*(B.plate?.22:.2),Z=z+nz*k*(B.plate?.22:.2);word(B.name+'|'+(pale?B.ink:B.dark?B.ink:'#ffffff'),X,g+high*.83,Z,.7,wide-.3,nx*k,nz*k);word(PRICES,x+nx*k*.24,g+high*.5,z+nz*k*.24,1.2,wide-.4,nx*k,nz*k)}
 furniture.push([x-nz*wide/2,z+nx*wide/2,x+nz*wide/2,z-nx*wide/2,.22,false])}
function flag(x,z,colour,k){pole(0xd6d8d8,x,3.3,z,.09,6.6,.09);let g=gnd(x,z),r=k*2.4,s=store('trim',x,z);block(s,x+Math.sin(r)*.42,z+Math.cos(r)*.42,g+4.4,2,.8,.03,Math.cos(r),-Math.sin(r),C3(colour),13);furniture.push([x,z,x,z,.06,false])}
// A glazed front with the shop's name on the wall of p that looks at the canopy
function shopFront(p,f,B,name){
 let turn=area2(p)>0?1:-1,best=null
 each([...p,p[0]],(x,z,l,r)=>{if(l<4)return;let nx=Math.cos(r)*turn,nz=-Math.sin(r)*turn,dx=f.x-x,dz=f.z-z,d=hypot(dx,dz)||1,k=(dx*nx+dz*nz)/d*Math.min(l,16)/(d+8);if((dx*nx+dz*nz)/d>.35&&(!best||k>best.k))best={x,z,l,nx,nz,k}})
 if(!best)return
 let {x,z,l,nx,nz}=best,w=Math.min(l-.6,13),tx=nz,tz=-nx,off=clamp((f.x-x)*tx+(f.z-z)*tz,-(l-w)/2+.3,(l-w)/2-.3);x+=tx*off;z+=tz*off
 let g=Math.max(gnd(x+nx,z+nz),gnd(x+tx*w/2+nx,z+tz*w/2+nz),gnd(x-tx*w/2+nx,z-tz*w/2+nz)),s=store('trim',x,z)
 block(s,x+nx*.07,z+nz*.07,g-.6,.75,w,.16,nx,nz,C3(0x8f8c86),13);block(s,x+nx*.09,z+nz*.09,g+2.75,.85,w+.3,.24,nx,nz,C3(B.board),13)
 panel(s,x+nx*.1,z+nz*.1,g+.1,g+2.8,w,nx,nz,C3(0x20242a),[2.6,.94,.08,2.66],[5,.37,1,.2],2.75)
 block(s,x+nx*.75,z+nz*.75,g+2.72,.1,w+.3,1.4,nx,nz,C3(0xd7d6d0),13)
 word(name+'|'+(name==='Pick n Pay'?'#c9281d':B.shopInk&&name===B.shop?B.shopInk:'#ffffff'),x+nx*.22,g+3.18,z+nz*.22,.62,w*.8,nx,nz)}
const lowWall=(line,h,c,type=8,wide=.3)=>each(line,(x,z,l,r)=>{for(let n=Math.ceil(l/(h<.4?1.6:2.6)),i=0;i<n;i++){let e=((i+.5)/n-.5)*l,X=x+e*Math.sin(r),Z=z+e*Math.cos(r),g=gnd(X,Z);block(store('trim',X,Z),X,Z,g-.3,h+.3,l/n+.02,wide,Math.cos(r),-Math.sin(r),C3(c),type,.3)}
 furniture.push([x-l/2*Math.sin(r),z-l/2*Math.cos(r),x+l/2*Math.sin(r),z+l/2*Math.cos(r),wide/2,false])})
const bollard=(x,z)=>{for(let i=0;i<5;i++)pole(i%2?0x1d1f21:0xf0efea,x,.1+i*.2,z,.24,.2,.24);furniture.push([x,z,x,z,.12,false])}

// ---------------------------------------------------------------- a whole station
// The forecourt of a station that was not matched by eye: as far as the road, and no wider than the plot can be
function plot(f){
 let reach=(ax,az,from,max)=>{let d=from;while(d<from+max){let x=f.x+ax*(d+1),z=f.z+az*(d+1);if(roadAt(x,z)[0]<.2||houseAt(x,z)&&houseAt(x,z).o[5]!=='roof')break;d+=.5}return d}
 let b1=reach(f.bx,f.bz,f.d,14),b0=reach(-f.bx,-f.bz,f.d,7),side=s=>{let a=reach(s*f.ax,s*f.az,f.w,6);while(a>f.w&&[-b0,-f.d,0,f.d].some(b=>roadAt(...f.at(s*a,b))[0]<.2))a-=.5;return a},a1=side(1),a0=side(-1)
 while(b0>f.d&&[-a0,-f.w,0,f.w,a1].some(a=>roadAt(...f.at(a,-b0))[0]<.2))b0-=.5
 return {b0,b1,a0,a1}}
function scene(f,B,o,y,shop){
 lamps(f,y);names(f,B,y,o.nameAt)
 // spine: the islands stand in one row along the canopy, and cars pull up on both sides of it
 o.spine?islands_({...f,ax:f.bx,az:f.bz,bx:f.ax,bz:f.az,w:f.d,d:f.w,at:(a,b)=>f.at(b,a),turn:f.turnB,turnB:f.turn},B,y,{...o,long:1}):islands_(f,B,y,o)
 if(shop&&(o.shop??B.shop))shopFront(shop[2],f,B,o.shop||B.shop)
 if(!o.own&&!o.under){
  let {a0,a1,b0,b1}=plot(f),P=[],n=Math.ceil((a0+a1)/1.5),edge=[]
  // the side by the road follows its kerb
  for(let i=0;i<=n;i++){let a=-a0+(a0+a1)*i/n,b=f.d;while(b<b1+6&&roadAt(...f.at(a,b+.5))[0]>.15&&!houseAt(...f.at(a,b+.5)))b+=.5;edge.push([a,b])}
  P=[...edge.map(([a,b])=>f.at(a,b)),f.at(a1,-b0),f.at(-a0,-b0)];pave([P],o.floor||B.floor,o.rise)
  // a low kerb with room to drive in and out on both sides of it
  let mid=edge.filter(([a])=>Math.abs(a)<Math.max(3,(a0+a1)/2-7));if(mid.length>1&&b1-f.d>3.2)lowWall(mid.map(([a,b])=>f.at(a,Math.max(f.d+.6,b-2.2))),.28,0xd8d5cc)
  if(B.totem&&!o.small){for(let [a,b] of [[-a0+1.4,b1-2.6],[a1-1.4,b1-2.6],[-f.w*.8,f.d+1.6]]){let [x,z]=f.at(a,b);if(roadAt(x,z)[0]>1&&!houseAt(x,z)){totem(x,z,f.ax,f.az,B);break}}}
  if(B.flags&&b1-f.d>4)for(let i=0;i<3;i++){let [x,z]=f.at(f.w*(-.3+i*.3),Math.max(f.d+1,b1-2.7));if(roadAt(x,z)[0]>1)flag(x,z,B.flags[i%2],i+.3)}}
 o.extra?.(f,B,y,shop);hang()}
CITY.forecourt={word,pave,lowWall,arrow}
const EXTRA={
 gardens:(...a)=>CITY.annandale(...a),
 // Main Road and Protea Road, Claremont
 engen(f,B,y){
  pave([[[7313,6778.6],[7319.3,6778.2],[7325.7,6767],[7326,6722],[7349.2,6721],[7349.3,6757.5],[7346,6761.8],[7341,6766],[7328,6776.3],[7328.8,6780],[7322,6785]],[[7349.2,6744],[7349.2,6728],[7351.2,6728],[7351.4,6744]]],'grey')
  pave([[[7325,6784],[7328.6,6777],[7341.2,6766.6],[7346.9,6761.8],[7350.3,6757],[7351.6,6757],[7352.8,6764.2],[7347.9,6767.9],[7333.4,6777.8]]],'red')
  lowWall([[7349.4,6745.6],[7350,6756.8],[7346.6,6761.4],[7341,6766],[7328.4,6776.2]],.34,0x80584a,8,.42);lowWall([[7349.1,6727],[7348.8,6720]],.34,0x80584a,8,.42)
  for(let [x,z] of [[7349.5,6744.8],[7349.2,6728.2],[7328,6777]])bollard(x,z)
  for(let [i,z] of [6755.4,6753.4,6750.6,6748.4].entries())flag(7348.4,z,[0xe9ebee,0x6d5aa8,0x1d43b4,0xe9ebee][i],i+.2)
  // price board, the tall name board and two lamp standards
  let g=gnd(7348.4,6732.6),s=store('trim',7348,6732);block(s,7348.4,6732.6,g,2.3,1.7,.25,1,0,C3(B.totem),13);word(PRICES,7348.55,g+1.15,6732.6,.9,1.4,1,0);word('ENGEN|#ffffff',7348.55,g+1.95,6732.6,.4,1.3,1,0)
  totem(7347.6,6723,0,-1,B,6.6)
  for(let z of [6757,6746.6,6729]){let x=7348.6,h=gnd(x,z);block(store('trim',x,z),x,z,h,5,.13,.13,1,0,C3(0xe6e7e4),13);block(store('trim',x,z),x-.5,z,h+4.95,.09,1.1,.3,0,1,C3(0xe6e7e4),13)}
  // the word on the bricks at the way in, read from the road
  noExit(7346,6737)
  // Protea Road side: the canopy carries the shop's name, and a hanging sign stands at the way in
  word('1plus|#ffffff',7339.8,y+.5,6757.95,.75,3,-.03,1);let h=gnd(7331.5,6772);pole(0xe9e9e6,7331.5,2.4,6772,.1,4.8,.1);block(store('trim',7331,6772),7331,6772,h+2.2,1.9,.7,.1,.8,.6,C3(B.totem),13)
  // the blue entrance in the middle of the long white building, the dark name boards beside it, its red brick foot and roof rail
  shed(B)},
 // beside Paradise Park, Newlands: red brick, a clipped hedge on a white wall along the road, a white price tower
 shell(f,B){
  pave([[[6299.9,7085.7],[6303.6,7089.1],[6312.4,7098.3],[6318.1,7105.6],[6325.6,7098],[6334,7087],[6342,7076],[6322,7052],[6313.5,7061.5],[6300,7078.5]],[[6294.2,7080.6],[6299.9,7085.7],[6300,7078.5],[6298,7076.5]],[[6317.2,7105.2],[6322.2,7111.6],[6327.4,7105.2],[6325.6,7098]]],'red')
  let line=[[6300.6,7086.4],[6303.6,7089.3],[6312.2,7098.2],[6317.6,7105]];lowWall(line,.45,0xf0eee7,8,.35)
  let back=line.map(([x,z])=>[x+.75,z-.65]);lowWall(back,.95,0x4f6a2c,18,.95)
  // a low white planter between the forecourt and Paradise Park, which lies a step lower: down the side, round the way out and on
  // along the pavement to the fence of the park
  let park=[[6342,7076],[6334.3,7087],[6327.4,7096.4],[6328.9,7101.6],[6328,7105.6],[6324.3,7111.4],[6329.4,7117.9]];lowWall(park,.5,0xf0eee7,8,.35)
  lowWall([[6342.5,7076.4],[6334.8,7087.4],[6328.1,7096.6],[6329.6,7101.6],[6328.7,7105.9],[6325.3,7111.3],[6329.4,7116.6]],.72,0x4f6a2c,18,.8)
  let west=[[6299,7076],[6306,7069],[6312.6,7061.4]];lowWall(west,.6,0xf0eee7,8,.3);lowWall(west.map(([x,z])=>[x-.7,z-.6]),1.2,0x4f6a2c,18,.9)
  totem(6317.3,7100.6,.74,.67,B,7)
  let [x,z]=[6301.4,7084.6],g=gnd(x,z);block(store('trim',x,z),x,z,g,1.9,1.15,.3,-.7,.7,C3(0xf0eee7),13);block(store('trim',x,z),x,z,g+.2,1.45,.95,.36,-.7,.7,C3(0xcf2a22),13)},
 // 50 Newlands Avenue: tan brick around a pale slab, a slate roof edge round the shop, and concrete balls along the road
 newlands(f,B,y,shop){
  pave([[[6428.6,6163.4],[6437,6153.2],[6442.6,6159.5],[6436.6,6166]],[[6436.4,6165.4],[6446.6,6145.2],[6457.6,6131.6],[6466.4,6138],[6470,6146],[6490,6157],[6484,6166],[6476.6,6173],[6472,6172],[6457,6162.4],[6450.8,6169.6],[6441,6163]]],'tan')
  pave([[[6446.4,6147],[6475.4,6147],[6475.4,6158.6],[6446.4,6158.6]]],'slab',.066)
  // the low kerb between the two ways in, with a strip of grass and the balls on it
  let kerb=[[6437.6,6153.6],[6443.4,6146.8],[6448.6,6140.7]];lowWall(kerb,.17,0xeceae2,8,.4);lowWall([[6440.2,6155.4],[6445.8,6148.8],[6451,6142.8]],.13,0xeceae2,8,.2)
  each(kerb,(x,z,l,r)=>{for(let i=0;i<4;i++){let e=((i+.5)/4-.5)*l,X=x+e*Math.sin(r)+.95,Z=z+e*Math.cos(r)+.75;shape(ball,new T.Color(0xc9c4b8),X,.24,Z,.31,.31,.31);furniture.push([X,Z,X,Z,.3,false])}})
  arrow(6434.6,6160.6,-2.3);arrow(6456.6,6138.2,.35)
  // price board: white with the name above, green below, seen from both ways along the avenue
  {let [x,z,nx,nz]=[6436.4,6157.6,-.66,.75],g=gnd(x,z),s=store('trim',x,z),part=(y,h,w,d,c)=>block(s,x,z,g+y,h,w,d,nx,nz,C3(c),13)
   part(-.3,.6,1.9,.5,0x9b9a94);part(.3,2.9,1.8,.32,0x0b7a37);part(3.2,2,1.8,.32,0xf6f6f2);part(3.1,.1,1.84,.36,0x8fc73e);part(1.15,1.15,1.55,.36,0x15181a)
   for(let k of [-1,1]){let X=x+nx*.185*k,Z=z+nz*.185*k;word('Wild Bean Cafe|#ffffff',X,g+.72,Z,.34,1.5,nx*k,nz*k);word('Pick n Pay|#ffffff',X,g+2.75,Z,.42,1.4,nx*k,nz*k);word(PRICES,X+nx*.02*k,g+1.72,Z+nz*.02*k,1,1.5,nx*k,nz*k);word('bp|#0b8a3c',X,g+4.2,Z,1.5,1.3,nx*k,nz*k)}
   furniture.push([x-nz*.9,z+nx*.9,x+nz*.9,z-nx*.9,.2,false])}
  for(let [x,z,c,k] of [[6442.6,6153.6,0x0b6a33,.6],[6448.4,6146.6,0x0b6a33,.7]])flag(x,z,c,k)
  // yellow posts and hoops where a car could hit something
  for(let [x,z] of [[6476.4,6148.6],[6476.4,6157.2],[6445.2,6148.6],[6445.2,6157.2],[6451.6,6167.4],[6457.8,6162.1]]){pole(YELLOW,x,.45,z,.16,.9,.16);pole(WHITE,x,.62,z,.17,.16,.17);furniture.push([x,z,x,z,.1,false])}
  store_(shop,f);for(let a of [-.55,.55]){let [x,z]=f.at(a*f.w,0);lights9.push([x,z,y-gnd(x,z)-.4])} // the lamps under the roof light the forecourt
  // the white store beside it: a cash machine in a dark doorway, and parcel lockers
  let n=[.55,-.84],side=[.84,.55],W=(t,o)=>[6446.1+side[0]*t+n[0]*o,6166.2+side[1]*t+n[1]*o],put=(t,y,h,w,d,c)=>{let [x,z]=W(t,d/2);block(store('trim',x,z),x,z,gnd(...W(t,.8))+y,h,w,d,...n,C3(c),13)}
  put(-3,0,2.3,1.3,.14,0x24282a);put(-3,.95,.8,.7,.2,0x0f7c78);put(-3,2.3,.35,1.5,.2,0x0f7c78);put(1.6,0,1.9,2.6,.6,0x2456a6);for(let i=0;i<4;i++)put(.7+i*.62,.15,1.6,.5,.63,0x3a6fc0)
  // beds with aloes against the shop and a hedge towards the houses
  for(let i=0;i<9;i++){let k=(i+.5)/9,x=6472.6+k*9,z=6170.4-k*9;shape(shrub,new T.Color(0x9fb878).multiplyScalar(1.2),x,.4,z,1.5,1.2,1.5,0,i)}
  lowWall([[6473.4,6130],[6467.6,6137.2],[6471,6145.4],[6489.4,6156.2]],1.7,0xf0eee7,8,.24)}}
function arrow(x,z,r){let at=(a,b)=>[x+a*Math.sin(r)+b*Math.cos(r),z+a*Math.cos(r)-b*Math.sin(r)],line=(p,q)=>{let [a,b]=at(...p),[c,d]=at(...q);paintLine((a+c)/2,(b+d)/2,Math.atan2(c-a,d-b),hypot(c-a,d-b),.16,YELLOW,.09)};line([-1.1,0],[1.1,0]);line([1.15,0],[.5,.5]);line([1.15,0],[.5,-.5])}
function store_(shop,f){ // glass towards the pumps under a steep band of slate that goes right round
 if(!shop)return
 let p=shop[2],turn=area2(p)>0?1:-1,g=Math.max(...p.map(q=>gnd(...q)))-.4,m=middle(p),out=(q,k,y)=>[m[0]+(q[0]-m[0])*k,y,m[1]+(q[1]-m[1])*k],best=null
 p.forEach((a,i)=>{let b=p[(i+1)%p.length],l=hypot(b[0]-a[0],b[1]-a[1]),nx=(b[1]-a[1])/l*turn,nz=-(b[0]-a[0])/l*turn,q=[out(a,1.09,g+2.95),out(b,1.09,g+2.95),out(b,.98,g+5),out(a,.98,g+5)]
  CITY.mason.face('trim',q,[nx,.3,nz],0x474c52,11);CITY.mason.face('trim',[out(a,1.09,g+2.95),out(b,1.09,g+2.95),out(b,1,g+2.95),out(a,1,g+2.95)],[0,-1,0],WHITE,8)
  let k=(f.x-(a[0]+b[0])/2)*nx+(f.z-(a[1]+b[1])/2)*nz;if(l>10&&(!best||k>best.k))best={k,nx,nz,l,x:(a[0]+b[0])/2,z:(a[1]+b[1])/2}})
 let {nx,nz,l,x,z}=best,s=store('trim',x,z),P=(t,o)=>[x+nz*t+nx*o,z-nx*t+nz*o],low=Math.min(gnd(...P(-l/2,1)),gnd(...P(l/2,1)))
 block(s,...P(0,.06),low-.4,g-low+.75,l-.3,.14,nx,nz,C3(0x8f7a66),20);panel(s,...P(0,.09),g+.3,g+2.85,l-3,nx,nz,C3(0x2a2e33),[2.4,.92,.1,2.4],[5,.37,1,.2],2.55)
 block(s,...P(1.4,.12),g-.1,2.6,2.6,.1,nx,nz,C3(0xdfe1df),13);panel(s,...P(1.4,.19),g+0,g+2.4,2.3,nx,nz,C3(0x20262b),[1.15,.93,.05,2.3],[5,.2,1,.2],2.4)
 // the name board leans a little out of the slates
 block(s,...P(1.4,.75),g+3.25,1.15,8.4,.16,nx,nz,C3(0x17191c),13);word('Pick n Pay|#ffffff',...(([a,b])=>[a,g+3.86,b])(P(-.2,.85)),.82,4.6,nx,nz);word('express|#ff5a4a',...(([a,b])=>[a,g+3.78,b])(P(4,.85)),.6,2.4,nx,nz)
 for(let t of [-6.5,-3,5.5]){let [a,b]=P(t,1.3);shape(shrub,new T.Color(0xa9c47c).multiplyScalar(1.2),a,.4,b,1.2,1.3,1.2,0,t);box(0xcfc8b8,a,.15,b,1.5,.32,.9,0,Math.atan2(nx,nz))}}
function noExit(x,z){ // painted in strokes, for whoever drives out
 let S={N:[[0,0,0,1],[0,1,.6,0],[.6,0,.6,1]],O:[[0,0,0,1],[0,1,.6,1],[.6,1,.6,0],[.6,0,0,0]],E:[[0,0,0,1],[0,1,.6,1],[0,.5,.5,.5],[0,0,.6,0]],X:[[0,0,.6,1],[0,1,.6,0]],I:[[.3,0,.3,1]],T:[[.3,0,.3,1],[0,1,.6,1]]},at=2.9
 for(let c of 'NO EXIT'){for(let [a,b,u,v] of S[c]||[]){let p=[x+b*1.5-.75,z-at+a],q=[x+v*1.5-.75,z-at+u];paintLine((p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(q[0]-p[0],q[1]-p[1]),hypot(q[0]-p[0],q[1]-p[1])+.1,.12,PAINT,.09)}at-=.9}}
function shed(B){
 let A=[7322.6,6719.2],C=[7325.6,6766.9],l=hypot(C[0]-A[0],C[1]-A[1]),ux=(C[0]-A[0])/l,uz=(C[1]-A[1])/l,nx=uz,nz=-ux,g=gnd(7327,6745),s=store('trim',7325,6745)
 let slab=(t,w,y,h,d,c,type=13)=>block(s,A[0]+ux*t+nx*d/2,A[1]+uz*t+nz*d/2,g+y,h,w,d,nx,nz,c.isColor?c:C3(c),type)
 slab(l/2,l,-.5,1.05,.08,0x80584a);slab(26,10.5,0,3.7,.3,C3(B.board));slab(26,8.6,.1,2.65,.34,0x1a1d22)
 let P=(t,d)=>[A[0]+ux*t+nx*d,A[1]+uz*t+nz*d];word('Quickshop|#ffffff',...(([x,z])=>[x,g+3.2,z])(P(26,.34)),.55,5,nx,nz)
 for(let t of [23.3,26,28.7])slab(t,.09,.1,2.65,.38,0xc9ccce)
 for(let [t,w] of [[37,4.6],[42.6,3.2],[14.5,4.6]]){slab(t,w,2.7,.55,.12,0x1d2024);slab(t,w,1.1,1.35,.1,0x22333a)}
 for(let t of [6,45.5])slab(t,2.6,0,2.4,.06,0x6d7276)
 for(let i=0,n=20;i<=n;i++){let [x,z]=P(l*i/n,-.3);block(s,x,z,g+4.9,.75,.05,.05,nx,nz,C3(0x55595c),13)}
 let [x,z]=P(l/2,-.3);block(s,x,z,g+5.6,.05,l,.05,nx,nz,C3(0x55595c),13)}

// ---------------------------------------------------------------- into the tables
const plainShop={look:'late',floors:1,high:4.2,wall:0xf0efe9,trim:0xf0efe9,kind:0,brick:false,flat:true,rails:false,shops:false,top:.45,bare:true}
// the canopy goes into the row itself, so that it shows from far away; the rest is only made close by
function open(row,make){let twice=false;row[5]='roof';row.open=true;row.draw=make;return row}
function station(kind,o,rows){ // rows: canopies in the table. Returns what has to be made close by, as x, z, reach and function
 let B={...BRANDS[kind],...(o.pump?{pump:o.pump}:{})},f=null
 rows.forEach((r,i)=>open(r,()=>{let g=frameOf(r[2],o.front,o.long);canopy(g,i&&B.link?{...B,bands:B.link}:B)}))
 return shop=>{f=frameOf(rows[0][2],o.front,o.long);return [f.x,f.z,34,()=>scene(f,B,{...o,extra:o.own&&EXTRA[kind]},under(f),shop)]}}
const nearShop=(B,x,z,at)=>{let best=null;for(let b of B){if(b[5]==='roof'||b[0]>2||b[1]<40||b[1]>720||/apart|house|residential|church|school/.test(b[5]))continue
  if(at){if(inside(...at,b[2]))return b;continue}
  let d=Math.min(...b[2].map(q=>hypot(q[0]-x,q[1]-z)));if(d<24&&(!best||d<best[0]))best=[d,b]}return best?.[1]}
CITY.local=CITY.local||[]
CITY.local.push((area,i,j,data)=>{
 if(data.fuelled||area==='signal')return;data.fuelled=true
 for(let [kind,x,z,o={}] of STATIONS){
  if(Math.floor(x/500)!==i||Math.floor(z/500)!==j)continue
  let k=data.B.findIndex(b=>(b[5]==='roof'||o.split)&&inside(x,z,b[2]));if(k<0)continue
  let row=data.B[k],rows=[row],shop
  if(o.canopy){data.B.splice(k,1);rows=o.canopy.map(p=>[1,100,p,'',999,'roof']);data.B.push(...rows)}
  if(o.split){ // the half by the road is canopy, the rest shop
   let g=frameOf(row[2],o.front),m=-g.d*.1,cut=(b0,b1)=>[g.at(-g.w,b0),g.at(g.w,b0),g.at(g.w,b1),g.at(-g.w,b1)]
   data.B.splice(k,1);rows=[[1,100,cut(m+1.2,g.d),'',999,'roof']];shop=[1,120,cut(-g.d,m),'',999,'retail'];data.B.push(...rows,shop)}
  shop??=o.under?null:nearShop(data.B,x,z,o.shopAt)
  if(shop&&!o.under){shop.front={...plainShop,high:o.own?4.8:4.2};shop[0]=1;shop.wall=plainShop.wall;delete shop.roof;if(o.shopWall)Object.assign(shop.front,{wall:shop.wall=o.shopWall,brick:true,kind:1})}
  let [X,Z]=middle(rows[0][2]),clear=(a,b)=>rows.some(r=>inside(a,b,r[2]))||hypot(a-X,b-Z)<(o.own?9:11)
  if(data.trees)data.trees=data.trees.filter(t=>!clear(t[0],t[1]))
  // no garden walls, cars or trees where cars now drive in
  let g=frameOf(rows[0][2],o.front,o.long),drive=(a,b)=>{let u=(a-g.x)*g.ax+(b-g.z)*g.az,v=(a-g.x)*g.bx+(b-g.z)*g.bz;return Math.abs(u)<g.w+(o.under?1:6)&&v>-g.d-3&&v<g.d+(o.under?1:12)&&roadAt(a,b)[0]>-.5}
  for(let k of ['walls','cars','trees'])if(data[k])data[k]=data[k].filter(t=>!drive(t[0],t[1]))
  if(kind==='newlands'){let b=data.B.find(b=>inside(6445,6168,b[2]));if(b){b.front={...plainShop,high:3.4};b[0]=1;b.wall=plainShop.wall;delete b.roof}}
  let make=station(kind,o,rows);(data.local??=[]).push([X,Z,34,()=>make(shop)[3]()])}
 if(area==='waterfront'){let b=data.B.find(b=>b[3]==='FreshStop');if(b){b.front={...plainShop,high:5,wall:0x5a5d5f,trim:0x3c3f42};b.wall=0x5a5d5f}} // grey slats, on South Arm Road
 if(area==='south'&&i===14&&j===13)claremont(data);if(area==='south'&&i===12&&j===14){
  let yard=[[6299,7084],[6318,7106],[6326,7097],[6342,7076],[6322,7052],[6312,7061]];data.trees=data.trees.filter(t=>!inside(t[0],t[1],yard));data.lamps=data.lamps.filter(l=>!inside(l[0],l[1],yard))}})
// the other corners of Main Road and Protea Road, Claremont
function claremont(data){
 let wear=(x,z,front)=>{let b=data.B.find(b=>b[5]!=='roof'&&inside(x,z,b[2]));if(b){b.front=front;b[0]=front.floors;b.wall=front.wall}}
 let brick={look:'late',brick:true,flat:true,wall:0xa8643f,trim:0xb9b4aa,kind:1,bay:3.3,frac:.4,sill:.9,head:2.1,rails:false,dark:1,top:.7,roof:0x8b8c8a}
 wear(7405,6700,{...brick,floors:7});wear(7380,6733,{...brick,floors:7});wear(7440,6700,{...brick,floors:6});wear(7377,6660,{...brick,floors:5});wear(7377,6712,{...brick,floors:2})
 wear(7450,6820,{look:'late',flat:true,floors:6,wall:0xbd6f45,trim:0xe9dfca,kind:1,bay:4.2,frac:.66,sill:.8,head:2.5,rails:false,dark:1,top:1.1,board:0xe9e4d8,slab:0xe9e2d2,shops:['Pharmacy','Coffee','Bank']})
 let pale={look:'late',flat:true,wall:0xe6e8e9,trim:0xcfd3d5,kind:3,bay:4.4,frac:.74,sill:1.05,head:2.3,rails:false,dark:1,top:1}
 wear(7335,6830,{...pale,floors:7,board:0x1c1e21,slab:0x8a5d48,shops:['@home']});wear(7310,6870,{...pale,floors:5});wear(7290,6785,{look:'flats',brick:false,flat:true,floors:8,wall:0xf0efea,kind:2,rails:'solid',whole:true,trim:0xd6dadd,top:.6})
 let yard=[[7322,6720],[7351,6720],[7352,6758],[7340,6771],[7326,6782],[7316,6780]]
 data.trees=data.trees.filter(t=>!inside(t[0],t[1],yard)&&hypot(t[0]-7349,t[1]-6762)>5)
 data.trees.push([7336.6,6769.8,0,9.5,9],[7346.4,6763.6,0,10,10])
 data.lamps=data.lamps.filter(l=>!inside(l[0],l[1],yard))}
// Sea Point is not cut into squares: its canopies and everything under them are made with the buildings
CITY.fuel=rows=>{
 let {spot,along}=CITY.mainRoad
 for(let [kind,s0,s1,d0,d1,seenFrom] of SEASIDE){
  if(seenFrom){let [lat,lon,l,r,n,far]=seenFrom,[s,d]=along((lon-18.385)*92400,-(lat+33.916)*110920);s0=s-r;s1=s-l;d0=d-n;d1=d-far} // looking towards the sea, right is back along the road
  let p=[spot(s0,d0),spot(s1,d0),spot(s1,d1),spot(s0,d1)],[x,z]=middle(p),k=rows.findIndex(r=>r[5]==='roof'&&inside(x,z,r[2])),row=k>=0?rows[k]:[1,150,p,'',250,'roof'];if(k<0)rows.push(row)
  let o={front:spot((s0+s1)/2,0)},shop=nearShop(rows,x,z),make=station(kind,o,[row]),body=row.draw;row.draw=()=>{body();make(shop)[3]()}}}
}
