'use strict' // keeps the names of the functions below out of the game's own
// What people built on the back of Table Mountain: the five reservoirs with their walls of dressed sandstone, the huts, the tented camp
// of Orange Kloof, the kramat on Oudekraal's ridge, signs and benches, what is left of the old cableway above Kasteelspoort, and the
// pipe along the Pipe Track. Where they are is from the map (city/back-table-data.js, made by tools/back_table.py). How they look is by
// eye. The ground and its paths are in city/start.js and city/paths.js, the trees in city/forest.js.
{
const B=CITY.backTable,{sheet,quad4,upward,wall,crate,mesh,masonry,timber,plain,rod}=CITY.table.kit,basin=CITY.basin
const WADE=1.15,STONE=[1.02,.98,.88],COPING=[1.3,1.27,1.18],CONCRETE=[.52,.51,.47],GREEN=[.07,.12,.08],RUST=[.2,.09,.045],WOOD=[.27,.18,.11]
// ---------------------------------------------------------------- the reservoirs
for(let d of B.dams)d.box=basin.box(d.water)
const damAt=(x,z)=>B.dams.find(({box:b,water})=>x>b[0]&&x<b[2]&&z>b[1]&&z<b[3]&&inside(x,z,water))
const river=CITY.river,stream=CITY.stream,clearing=CITY.clearing
CITY.river=(x,z,g)=>{let d=damAt(x,z);return d?Math.max(g,d.level-WADE):river(x,z,g)} // people wade, and keep their heads above water
CITY.stream=(x,z)=>damAt(x,z)?.level??stream(x,z)
CITY.clearing=(x,z)=>!!damAt(x,z)||clearing?.(x,z)||huts.some(h=>hypot(h.x-x,h.z-z)<h.r+2)||false
for(let d of B.dams){
 d.water.forEach((q,i)=>basin.shore(q,d.water[(i+1)%d.water.length]))
 // the water of these is brown from the fynbos, as strong tea. It is clear only at the very edge
 let w=basin.sheet(.95),rim=basin.finer(d.water,6),mid=rim.reduce((a,q)=>[a[0]+q[0]/rim.length,a[1]+q[1]/rim.length],[0,0]);w.band(w.ring(rim,d.level,basin.tinted(0x1d2a26,2),.93));w.done(basin.still,{far:3300})
 // the wall: thick at the foot on the low side, straight up from the water on the other, with a walk along the top
 let l=[];d.wall.slice(1).forEach((b,i)=>{let a=d.wall[i],n=Math.max(1,Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/5));for(let k=i?1:0;k<=n;k++)l.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])})
 {let e=(a,b)=>{let L=hypot(a[0]-b[0],a[1]-b[1]);return [a[0]+(a[0]-b[0])/L*5,a[1]+(a[1]-b[1])/L*5]};l=[e(l[0],l[1]),...l,e(l.at(-1),l.at(-2))]} // both ends reach into the hill
 let s=sheet(),HALF=1.7,rows=l.map((q,i)=>{
  let a=l[Math.max(0,i-1)],b=l[Math.min(l.length-1,i+1)],L=hypot(b[0]-a[0],b[1]-a[1]),n=[-(b[1]-a[1])/L,(b[0]-a[0])/L],P=(o,y)=>[q[0]+n[0]*o,y,q[1]+n[1]*o] // n: to the low side
  let top=i&&i<l.length-1?d.top:Math.min(d.top,gnd(...q)+.08) // down to the path at both ends
  let foot=o=>Math.min(top-.4,gnd(q[0]+n[0]*o,q[1]+n[1]*o)),low=foot(HALF+2.5)-1.5,batter=Math.max(0,top-low)*.16
  return {up:P(-HALF,top),toe:P(HALF+batter,low),wet:P(-HALF,d.level-7),lip:P(HALF+.25,top),lap:P(HALF+.25,top-.5),under:P(HALF,top-.5)}})
 rows.slice(1).forEach((b,i)=>{let a=rows[i],k=.92+.14*hash(i,d.level)
  upward(s,a.up,b.up,b.lip,a.lip,COPING.map(v=>v*k),.45);quad4(s,a.lip,b.lip,b.lap,a.lap,COPING.map(v=>v*.9),.45);quad4(s,a.lap,b.lap,b.under,a.under,STONE.map(v=>v*.5));quad4(s,a.under,b.under,b.toe,a.toe,STONE.map(v=>v*k),.45);quad4(s,b.up,a.up,a.wet,b.wet,STONE.map(v=>v*k*.9),.45)})
 mesh(s,masonry,true,true,3300)}
// ---------------------------------------------------------------- things made when someone comes near: [x, z, how far across, what draws it]
const things=[],near=(x,z,r,fn)=>things.push({x,z,r,fn,made:null})
const downhill=(x,z,r=12)=>{let best=null;for(let a=0;a<16;a++){let g=gnd(x+r*sin(a*PI/8),z+r*cos(a*PI/8));if(!best||g<best[0])best=[g,a*PI/8]}return best[1]}
// a hut on four corners: rubble or plaster, a door and windows in the long sides, and a pitched roof
const huts=B.huts.map(([a,b,c,d,name])=>({p:[a,b,c,d],name,x:(a[0]+c[0])/2,z:(a[1]+c[1])/2,r:hypot(a[0]-c[0],a[1]-c[1])/2})).filter(h=>!CITY.quick(h.x,h.z)&&!houseAt(h.x,h.z))
const TENT=h=>h.x>590&&h.x<700&&h.z>9780&&h.z<9880
function hut(o,h){
 let {p}=h;if(hypot(p[1][0]-p[0][0],p[1][1]-p[0][1])<hypot(p[2][0]-p[1][0],p[2][1]-p[1][1]))p=[...p.slice(1),p[0]]
 let [a,b,c,d]=p,L=hypot(b[0]-a[0],b[1]-a[1]),W=hypot(c[0]-b[0],c[1]-b[1]),y=[a,b,c,d].map(q=>gnd(...q)).sort((s,t)=>s-t)[2]+.15,low=Math.min(...p.map(q=>gnd(...q)))-.6,tent=TENT(h),kramat=/Kramat/.test(h.name),tall=y+(tent?2.1:kramat?3.4:2.7),k=hash(h.x,h.z)
 let s=kramat||!tent&&k<.35&&L<20?o.plain:tent?o.plain:o.rock,c1=kramat?[.86,.86,.82]:tent?[.42,.38,.27]:s===o.plain?[.62,.6,.53]:STONE,at=(q,r,t)=>[q[0]+(r[0]-q[0])*t,q[1]+(r[1]-q[1])*t]
 p.forEach((q,i)=>wall(s,q,p[(i+1)%4],[low,low],[tall,tall],.36,c1,.5))
 for(let [q,r,door] of [[a,b,1],[c,d,0]]){let n=Math.max(1,Math.floor(L/3.2)),out=[(q[1]-r[1])/L,(r[0]-q[0])/L];if((q[0]+r[0])/2+out[0]>0){let m=at(q,r,.5);if(hypot(m[0]+out[0]-h.x,m[1]+out[1]-h.z)<hypot(m[0]-h.x,m[1]-h.z)){out[0]*=-1;out[1]*=-1}}
  for(let i=0;i<n;i++){let t=(i+.5)/n,e=(door&&i===n>>1?.5:.6)/L,isDoor=door&&i===n>>1,u=at(q,r,t-e),v=at(q,r,t+e),S_=w=>[w[0]+out[0]*.17,w[1]+out[1]*.17];if(tent&&!isDoor)continue
   wall(o.plain,S_(u),S_(v),isDoor?[y-.05,y-.05]:[y+.95,y+.95],isDoor?[y+2.02,y+2.02]:[y+2,y+2],.1,isDoor?(kramat?[.05,.2,.1]:WOOD.map(v=>v*.7)):[.05,.06,.065])}}
 if(kramat){ // a flat roof with a green dome on it
  upward(o.plain,[a[0],tall,a[1]],[b[0],tall,b[1]],[c[0],tall,c[1]],[d[0],tall,d[1]],[.8,.8,.76]);let R=W*.33,P=(i,j)=>[h.x+R*cos(i*PI/8)*cos(j*PI/10),tall+R*sin(j*PI/10),h.z+R*sin(i*PI/8)*cos(j*PI/10)];for(let i=0;i<16;i++)for(let j=0;j<5;j++)quad4(o.plain,P(i+1,j),P(i,j),P(i,j+1),P(i+1,j+1),[.04,.26,.12]);crate(o.plain,h.x,tall+R-.05,h.z,.06,.9,.06,0,[.7,.6,.2]);return}
 let rise=Math.min(W*.3,3),e=at(a,d,.5),f=at(b,c,.5),u=[(b[0]-a[0])/L*.45,(b[1]-a[1])/L*.45],roof=tent?[.5,.46,.34]:k>.6?[.2,.24,.22]:[.33,.31,.28]
 for(let [q,r] of [[a,b],[d,c]]){let m=.5/(W/2),x=[q[0]+(q[0]-e[0])*m-u[0],tall-rise*m,q[1]+(q[1]-e[1])*m-u[1]],z=[r[0]+(r[0]-f[0])*m+u[0],tall-rise*m,r[1]+(r[1]-f[1])*m+u[1]],g=[f[0]+u[0],tall+rise,f[1]+u[1]],t=[e[0]-u[0],tall+rise,e[1]-u[1]];quad4(o.plain,x,z,g,t,roof);quad4(o.plain,x,t,g,z,roof.map(v=>v*.5))}
 for(let [q,r,m] of [[a,d,e],[b,c,f]]){let Q=[[q[0],tall-.02,q[1]],[r[0],tall-.02,r[1]],[m[0],tall+rise-.03,m[1]],[m[0],tall+rise-.03,m[1]]];quad4(s,...Q,c1);quad4(s,Q[1],Q[0],Q[2],Q[3],c1)}
 if(!tent&&L>8)crate(o.rock,e[0]*.8+f[0]*.2,tall+rise*.4,e[1]*.8+f[1]*.2,.8,rise*.6+1.1,.8,Math.atan2(b[0]-a[0],b[1]-a[1]),STONE)}
for(let h of huts)near(h.x,h.z,h.r,o=>hut(o,h))
// ---- signs of dark wood with yellow letters, low lecterns where the map gives no name, and benches
const letters=name=>{let cv=document.createElement('canvas');cv.width=512;cv.height=96;let g=cv.getContext('2d');g.fillStyle='#3b2a1a';g.fillRect(0,0,512,96);g.fillStyle='#e8c63f';g.textAlign='center';g.textBaseline='middle';let n=56;do g.font=`bold ${n}px Arial,sans-serif`;while(g.measureText(name).width>470&&(n-=2)>18);g.fillText(name,256,51);let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const TITLE={'You are now entering Kirstenbosch':'Kirstenbosch','Diagonal Turn-off':'The Diagonal','Diagonal':'The Diagonal'}
for(let [kind,x,z,name] of B.spots){if(kind==='v'||CITY.quick(x,z)||name==='No Entry')continue
 near(x,z,2,(o,own)=>{
  let onPath=trailTop(x,z)>-1e3,turn=downhill(x,z),c=cos(turn),s=sin(turn),X=x+(onPath?1.7*c:0),Z=z-(onPath?1.7*s:0),y=gnd(X,Z)
  if(kind==='b'){crate(o.plain,X,y+.4,Z,1.7,.07,.44,turn,WOOD);for(let k of [-.62,.62])crate(o.rock,X+k*c,y-.2,Z-k*s,.3,.6,.4,turn,STONE);return}
  if(!name){crate(o.plain,X,y-.2,Z,.12,1.15,.12,turn,GREEN);upward(o.plain,...[[-.45,-.28,.92],[.45,-.28,.92],[.45,.28,1.12],[-.45,.28,1.12]].map(([a,b,h])=>[X+a*c+b*s,y+h,Z-a*s+b*c]),[.62,.58,.44]);return}
  for(let k of [-.7,.7])crate(o.plain,X+k*c,y-.3,Z-k*s,.12,1.75,.12,turn,WOOD)
  crate(o.plain,X,y+1,Z,1.7,.36,.06,turn,WOOD);let t=letters(TITLE[name]||name),m=new T.MeshLambertMaterial({map:t})
  for(let e of [0,PI]){let b=new T.Mesh(new T.PlaneGeometry(1.66,.32),m);b.position.set(X+sin(turn+e)*.036,y+1.18,Z+cos(turn+e)*.036);b.rotation.y=turn+e;b.updateMatrix();own(b)}})}
// ---- the old cableway of the 1890s, which carried the stones for the dams up beside Kasteelspoort: footings, a rusted winch, and
// the platform that sticks out over the edge
near(707,6325.5,8,o=>{let [x,z]=[707,6325.5],y=Math.max(gnd(x,z),gnd(x+2,z),gnd(x,z+2)),t=downhill(x,z),c=cos(t),s=sin(t),P=(a,b)=>[x+a*c+b*s,z-a*s+b*c]
 for(let a of [-1.6,1.6]){let q=P(a,0);wall(o.rock,P(a,-2.6),P(a,2.6),[y-1.5,y-1.5],[y+.9,y+.9],.8,STONE);crate(o.plain,q[0],y+.9,q[1],.4,.5,.6,t,RUST)}
 for(let i=0;i<14;i++){let R=(k,r,a)=>{let q=P(a,r*cos(k*PI/7));return [q[0],y+1.55+r*sin(k*PI/7),q[1]]};quad4(o.plain,R(i,.62,-1.4),R(i+1,.62,-1.4),R(i+1,.62,1.4),R(i,.62,1.4),RUST);for(let a of [-1.4,-1.3,1.3,1.4]){quad4(o.plain,R(i,.62,a),R(i+1,.62,a),R(i+1,.95,a),R(i,.95,a),RUST);quad4(o.plain,R(i+1,.62,a),R(i,.62,a),R(i,.95,a),R(i+1,.95,a),RUST)}}
 for(let b of [3.6,5,6.6]){let q=P(.3*b,b);crate(o.rock,q[0],gnd(...q)-.5,q[1],1.3,1.1,1.1,t+.2*b,STONE)}})
near(673.6,6323.5,8,o=>{let [x,z]=[673.6,6323.5],t=downhill(x,z,14),y=gnd(x-3*sin(t),z-3*cos(t))+.12,P=b=>[x+b*sin(t),z+b*cos(t)];for(let e of [-.42,0,.42]){let a=P(-3),b=P(3.4),n=[cos(t)*e,-sin(t)*e];wall(o.plain,[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[y-.02,y-.02],[y+.14,y+.14],.38,CONCRETE)}for(let e of [-.5,.5]){let a=P(-3),b=P(3.2),n=[cos(t)*e,-sin(t)*e];wall(o.plain,[a[0]+n[0],a[1]+n[1]],[b[0]+n[0],b[1]+n[1]],[y-.24,y-.24],[y-.02,y-.02],.12,RUST)}})
// ---- the pipe that gave the Pipe Track its name. It runs beside the path, on the side of the mountain, now in the open and now under ground
const PIPE=.46,iron=new T.MeshStandardMaterial({color:0x2f3a36,roughness:.7,metalness:.3,envMapIntensity:.5})
for(let g of CITY.fine)for(let [,name,p] of g.paths||[])if(/^Pipe Track/.test(name)){
 let from=[0];for(let i=1;i<p.length;i++)from.push(from[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
 let spot=s=>{let i=1;while(i<p.length-1&&from[i]<s)i++;let t=(s-from[i-1])/(from[i]-from[i-1]||1),dx=p[i][0]-p[i-1][0],dz=p[i][1]-p[i-1][1],l=hypot(dx,dz)||1;return [p[i-1][0]+dx*t,p[i-1][1]+dz*t,dz/l,-dx/l]}
 for(let s=20;s+70<from.at(-1);s+=110){let [x,z]=spot(s+30);if(CITY.quick(x,z))continue
  near(x,z,32,(o,own)=>{let l=[];for(let k=0;k<=10;k++){let [a,b,u,v]=spot(s+k*6),e=gnd(a+4*u,b+4*v)>gnd(a-4*u,b-4*v)?1.75:-1.75,X=a+u*e,Z=b+v*e;l.push([X,gnd(X,Z)+(trailTop(X,Z)>-1e3?-.9:.18),Z])}
   for(let i=1;i<l.length;i++)if([.2,.4,.6,.8].some(t=>trailTop(l[i-1][0]+(l[i][0]-l[i-1][0])*t,l[i-1][2]+(l[i][2]-l[i-1][2])*t)>-1e3))for(let q of [l[i-1],l[i]])q[1]=Math.min(q[1],gnd(q[0],q[2])-.6)
   l[0][1]-=.9;l.at(-1)[1]-=.9;let q=new T.InstancedMesh(rod,iron,l.length-1),A=new T.Vector3,D=new T.Vector3;for(let i=1;i<l.length;i++){A.set(...l[i-1]);D.set(...l[i]).sub(A);let n=D.length();dummy.position.copy(A).addScaledVector(D,.5);dummy.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),D.divideScalar(n));dummy.scale.set(PIPE,n+.1,PIPE);dummy.updateMatrix();q.setMatrixAt(i-1,dummy.matrix);if(i<l.length-1&&i%2&&l[i][1]>gnd(l[i][0],l[i][2]))crate(o.plain,l[i][0],l[i][1]-.7,l[i][2],.7,.62,.5,Math.atan2(l[i][0]-l[i-1][0],l[i][2]-l[i-1][2]),CONCRETE)}
   q.computeBoundingSphere();own(q)})}}
// ---------------------------------------------------------------- made on the way, let go behind
const REACH=CITY.small?260:520
function make(t){let o={rock:sheet(),plain:sheet()},l=[];t.fn(o,q=>{Object.assign(q.userData,{still:true,solid:false});q.castShadow=q.receiveShadow=true;q.matrixAutoUpdate=false;S.add(q);l.push(q)});t.made=[...l,mesh(o.rock,masonry,true,true,REACH),mesh(o.plain,plain,true,true,REACH)].filter(Boolean)}
const drop=t=>{for(let o of t.made){S.remove(o);if(o.material.map&&o.geometry.type==='PlaneGeometry')o.material.map.dispose();if(o.isInstancedMesh)o.dispose();else o.geometry.dispose()}t.made=null}
let was=[1e9,1e9],distance=CITY.distance
CITY.distance=(x,z)=>{distance(x,z)
 let jump=hypot(x-was[0],z-was[1])>150;was=[x,z];for(let t of things){let d=hypot(t.x-x,t.z-z)-t.r;if(t.made?d<REACH+80:d>REACH)continue;if(t.made)drop(t);else{make(t);if(!jump)return}}}
// fast travel, on foot: x, z, the way to look, and where the car waits
const STARTS={kasteelspoort:[402,5421,-.9,[-250,5150]],woodhead:[1612,6936,-1.2,[1700,3545]],orangekloof:[655,9905,.4,[300,10500]]},start=CITY.table.start
CITY.table.start=id=>{let s=STARTS[id];return s?{x:s[0],z:s[1],yaw:s[2],car:s[3]}:start(id)}
atlasPins.push([402,5421,'Pipe Track and Kasteelspoort','kasteelspoort',false,true],[1612,6936,'Woodhead Reservoir','woodhead',false,true],[655,9905,'Orange Kloof','orangekloof',false,true])
Object.assign(B,{things,hutsDrawn:huts})
}
