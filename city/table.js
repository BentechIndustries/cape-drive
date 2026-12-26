'use strict' // keeps the names of the functions below out of the game's own
// The top of Table Mountain: its paths, with Platteklip Gorge as the way up, the bare rock, the low walls and railings of the
// viewpoints, benches, signs and Maclear's Beacon. Where they are is from the map (city/table-data.js, made by
// tools/table_mountain.py), and so are the brick terraces, the bare rock and where the big boulders lie. The parasols, the pits of
// the ropes and what everything looks like are by eye. Nothing of it exists until the player is on the mountain: it is made square by square, and let go again further away. The shape of the mountain itself is in raiseTable() in
// city/start.js and drawn by city/terrain.js.
{
const M=CITY.table,CELL=140,REACH=CITY.small?260:420,BACK=REACH+120,AREA=[M.x-300,M.z-300,M.x+M.w*3.5+300,M.z+M.n*3.5+300]
const HALF=[.6,1.1,.9] // trodden, paved, steps. A path of kind 3 crosses a terrace and has no surface of its own
const cellKey=(i,j)=>i*4096+j,at=v=>Math.floor(v/CELL)

// ---------------------------------------------------------------- the paths, a row of points every 1.6 m
// Rows are eight numbers each: x, z, the way it runs, the heights of the left edge, the middle and the right edge, and how steep.
const STRIDE=8,NEAR=4
let ways=null,squares=new Map,close=new Map
function layPaths(){
 ways=M.paths.filter(p=>p[0]<3).map(([kind,name,p])=>{
  let from=[0];for(let i=1;i<p.length;i++)from.push(from[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
  let total=from.at(-1),n=Math.max(2,Math.round(total/1.6)+1),q=new Float32Array(n*STRIDE),half=HALF[kind]
  for(let k=0,i=1;k<n;k++){let s=total*k/(n-1);while(i<p.length-1&&from[i]<s)i++
   let t=clamp((s-from[i-1])/(from[i]-from[i-1]||1),0,1);q[k*STRIDE]=p[i-1][0]+(p[i][0]-p[i-1][0])*t;q[k*STRIDE+1]=p[i-1][1]+(p[i][1]-p[i-1][1])*t}
  for(let k=0;k<n;k++){let o=k*STRIDE,a=Math.max(0,k-1)*STRIDE,b=Math.min(n-1,k+1)*STRIDE,dx=q[b]-q[a],dz=q[b+1]-q[a+1],l=hypot(dx,dz)||1;dx/=l;dz/=l
   let x=q[o],z=q[o+1],g=[-half,0,half].map(e=>gnd(x-dz*e,z+dx*e)),hi=Math.max(...g)
   q[o+2]=dx;q[o+3]=dz;q[o+4]=hi-(hi-g[0])*.4+.05;q[o+6]=hi-(hi-g[2])*.4+.05;q[o+5]=Math.max((q[o+4]+q[o+6])/2,g[1]+.05)}
  for(let k=0;k<n;k++){let a=Math.max(0,k-1)*STRIDE,b=Math.min(n-1,k+1)*STRIDE;q[k*STRIDE+7]=Math.abs(q[b+5]-q[a+5])/(hypot(q[b]-q[a],q[b+1]-q[a+1])||1)}
  return {kind,name,n,q,half}})
 ways.forEach((w,e)=>{for(let k=1;k<w.n;k++){
  let o=k*STRIDE,x=(w.q[o]+w.q[o-STRIDE])/2,z=(w.q[o+1]+w.q[o-STRIDE+1])/2,c=cellKey(at(x),at(z)),m=w.half+1
  if(!squares.has(c))squares.set(c,[]);squares.get(c).push(e,k)
  for(let i=Math.floor((x-m-.8)/NEAR);i<=Math.floor((x+m+.8)/NEAR);i++)for(let j=Math.floor((z-m-.8)/NEAR);j<=Math.floor((z+m+.8)/NEAR);j++){let c=cellKey(i,j);if(!close.has(c))close.set(c,[]);close.get(c).push(e,k)}}})}
// where a point lies on a piece of path: [along 0 to 1, across -1 to 1]
const on=(w,k,x,z)=>{let q=w.q,o=(k-1)*STRIDE,p=k*STRIDE,dx=q[p]-q[o],dz=q[p+1]-q[o+1],l=dx*dx+dz*dz||1,X=x-q[o],Z=z-q[o+1];return [(X*dx+Z*dz)/l,(Z*dx-X*dz)/Math.sqrt(l)/w.half]}
const older=trailTop
trailTop=(x,z)=>{
 let best=older?older(x,z):NaN;if(!ways||x<AREA[0]||z<AREA[1])return best
 let list=close.get(cellKey(Math.floor(x/NEAR),Math.floor(z/NEAR)));if(!list)return best
 for(let i=0;i<list.length;i+=2){
  let w=ways[list[i]],k=list[i+1],[s,e]=on(w,k,x,z);if(s<-.02||s>1.02||e<-1||e>1)continue
  let q=w.q,o=(k-1)*STRIDE+(e<0?4:5),t=e<0?e+1:e,a=q[o]+(q[o+1]-q[o])*t,b=q[o+STRIDE]+(q[o+STRIDE+1]-q[o+STRIDE])*t,y=a+(b-a)*s;if(!(y<=best))best=y}
 return best}
// no shrubs or loose stones on a path, on bare rock or among the walls of the viewpoints
const clearing=CITY.clearing,TOP=[1630,4565,1945,4830]
// round the upper station the map tells rock and paving from the patches of heath: 1 where nothing grows, 0 where it may, -1 further away
const bald=(()=>{let [x0,z0,w,n,b]=M.bare,bits=atob(b);return (x,z)=>{let i=Math.floor(x-x0),j=Math.floor(z-z0),k=j*w+i;return i<0||j<0||i>=w||j>=n?-1:bits.charCodeAt(k>>3)>>7-(k&7)&1}})()
CITY.clearing=(x,z)=>{
 if(clearing?.(x,z))return true
 if(!ways||x<AREA[0]||z<AREA[1]||x>AREA[2]||z>AREA[3])return false
 let b=bald(x,z);if(b>=0)return !!b
 if(x>TOP[0]&&z>TOP[1]&&x<TOP[2]&&z<TOP[3]&&hash(x,z)<.55||hypot(x-BEACON[0],z-BEACON[1])<9)return true
 let list=close.get(cellKey(Math.floor(x/NEAR),Math.floor(z/NEAR)))
 if(list)for(let i=0;i<list.length;i+=2){let w=ways[list[i]],[s,e]=on(w,list[i+1],x,z);if(s>-.6&&s<1.6&&Math.abs(e)<1+.9/w.half)return true}
 return false}

// ---------------------------------------------------------------- what it is made of
// the maps are of orange desert rock, and the sandstone up here is grey: `keep` is how much of the colour stays
const stuff=(map,keep,more)=>{let m=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.95,metalness:0,envMapIntensity:.95,...more});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.55,.15))),diffuseColor.rgb,'+keep.toFixed(2)+')*vec3(1.,.985,.94);')};m.customProgramCacheKey=()=>'summit'+keep;return m}
// weathered sandstone: pale grey, worn into shallow basins, with dark lichen, rusty stains and few cracks. Drawn here.
const sandstone=(()=>{
 let n=CITY.small?256:512,cv=document.createElement('canvas');cv.width=cv.height=n;let g=cv.getContext('2d'),k=0,R=()=>hash(k++,17),blot=(x,y,r,c)=>{for(let u of [-n,0,n])for(let v of [-n,0,n])if(x+u>-r&&x+u<n+r&&y+v>-r&&y+v<n+r){let f=g.createRadialGradient(x+u,y+v,0,x+u,y+v,r);f.addColorStop(0,c+')');f.addColorStop(.6,c+')');f.addColorStop(1,c.replace(/[\d.]+$/,'0)'));g.fillStyle=f;g.fillRect(x+u-r,y+v-r,2*r,2*r)}}
 g.fillStyle='#8b8982';g.fillRect(0,0,n,n)
 for(let i=0;i<90;i++)blot(R()*n,R()*n,n*(.05+R()*.13),['rgba(198,193,180,.16','rgba(120,117,108,.16','rgba(170,150,118,.13'][i%3])
 for(let i=0;i<620;i++)blot(R()*n,R()*n,n*(.003+R()*R()*.022),['rgba(38,38,36,.5','rgba(58,57,52,.42','rgba(206,204,194,.34','rgba(150,112,82,.2','rgba(44,44,42,.45'][i%5])
 for(let i=0;i<9000;i++){g.fillStyle=R()<.68?'rgba(30,30,28,.34)':'rgba(235,230,216,.2)';let w=n/512*(1+R()*2);g.fillRect(R()*n,R()*n,w,w)}
 for(let i=0;i<4;i++){let x=R()*n,y=R()*n,a=R()*6.28,p=[[x,y]];for(let j=0;j<14;j++){a+=(R()-.5)*.9;x+=n*.035*cos(a);y+=n*.035*sin(a);p.push([x,y])}
  for(let [w,c] of [[n/130,'rgba(205,200,186,.3)'],[n/300,'rgba(42,40,36,.5)']]){g.lineWidth=w;g.strokeStyle=c;for(let u of [-n,0,n])for(let v of [-n,0,n]){g.beginPath();p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x+u,y+v));g.stroke()}}}
 let t=CITY.drawnOnce(new T.CanvasTexture(cv));t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t})()
// rubble: rough grey and buff stones of all sizes with dark joints, as in the walls of the old tea room and the low walls round it. 2 m of wall across the picture
const courses=(()=>{
 let n=256,cv=document.createElement('canvas');cv.width=cv.height=n;let g=cv.getContext('2d'),k=0,R=()=>hash(k++,41);g.fillStyle='#4a463d';g.fillRect(0,0,n,n)
 for(let y=0,rows=[22,30,18,34,24,28,20,36,16,28],j=0;j<rows.length;y+=rows[j++]){let h=rows[j],first=-R()*40,x=first;while(x<n+first){let w=Math.min(18+R()*R()*70+h*.4,n+first-x);if(n+first-x-w<16)w=n+first-x
   let c=`hsl(${32+R()*14},${6+R()*15}%,${43+R()*25}%)`,e=()=>1+R()*3.2,q=[[e(),e()],[w/2,e()*.7],[w-e(),e()],[w-e()*.7,h/2],[w-e(),h-e()],[w/2,h-e()*.7],[e(),h-e()],[e()*.7,h/2]]
   for(let u of [0,n]){g.fillStyle=c;g.beginPath();q.forEach(([a,b],i)=>g[i?'lineTo':'moveTo'](x+u+a,y+b));g.fill();g.fillStyle='rgba(255,250,235,.13)';g.fillRect(x+u+4,y+3,w-8,3);g.fillStyle='rgba(30,26,18,.2)';g.fillRect(x+u+4,y+h-6,w-8,3)}x+=w}}
 for(let i=0;i<3200;i++){g.fillStyle=R()<.55?'rgba(40,38,30,.16)':'rgba(240,236,220,.14)';g.fillRect(R()*n,R()*n,1+R()*3,1+R()*3)}
 let t=CITY.drawnOnce(new T.CanvasTexture(cv));t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t})()
const masonry=stuff(courses,1)
const earth=stuff(textures.coast_sand_01,.5),bricks=stuff(textures.brick_pavement_02,.7),stone=stuff(textures.rocky_terrain,.16),steel=new T.MeshStandardMaterial({color:0x6f7672,roughness:.5,metalness:.5,envMapIntensity:.6}),timber=new T.MeshStandardMaterial({color:0x8a8172,roughness:.95,envMapIntensity:.5}),plain=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,envMapIntensity:.4})
const SAND=[1.25,1.02,.74],BANK=[.62,.56,.38],SLAB=[1.9,1.86,1.78],PAVING=[2.25,2.1,1.88],WALL=[.94,.92,.88]
// corners in lists, three to a triangle
const sheet=()=>({p:[],u:[],c:[]})
function quad4(s,a,b,c,d,colour,size=.4){ // four corners in order round the piece
 let ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2],ny=uz*vx-ux*vz,nx=uy*vz-uz*vy,nz=ux*vy-uy*vx,l=hypot(nx,ny,nz)||1
 let uv=Math.abs(ny)/l>.5?q=>[q[0]*size,q[2]*size]:Math.abs(nx)>Math.abs(nz)?q=>[q[2]*size,q[1]*size]:q=>[q[0]*size,q[1]*size]
 for(let q of [a,b,c,a,c,d]){s.p.push(q[0],q[1],q[2]);s.u.push(...uv(q));s.c.push(colour[0]*(q[3]??1),colour[1]*(q[3]??1),colour[2]*(q[3]??1))}}
const upward=(s,a,b,c,d,colour,size)=>{let n=(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]);n>0?quad4(s,a,b,c,d,colour,size):quad4(s,a,d,c,b,colour,size)}
// an upright box round a line from one point to the next, its foot and top at the heights given for both ends
function wall(s,a,b,y0,y1,thick,colour,size=.5){
 let dx=b[0]-a[0],dz=b[1]-a[1],l=hypot(dx,dz)||1,nx=-dz/l*thick/2,nz=dx/l*thick/2,P=(q,k,y)=>[q[0]+nx*k,y,q[1]+nz*k]
 for(let k of [1,-1]){let e=k>0?[a,b,0,1]:[b,a,1,0];quad4(s,P(e[0],k,y0[e[2]]),P(e[1],k,y0[e[3]]),P(e[1],k,y1[e[3]]),P(e[0],k,y1[e[2]]),colour,size)}
 upward(s,P(a,1,y1[0]),P(b,1,y1[1]),P(b,-1,y1[1]),P(a,-1,y1[0]),colour.map(v=>v*1.1),size)
 {let q=[P(a,1,y0[0]),P(b,1,y0[1]),P(b,-1,y0[1]),P(a,-1,y0[0])],up=(q[1][2]-q[0][2])*(q[3][0]-q[0][0])-(q[1][0]-q[0][0])*(q[3][2]-q[0][2])>0;quad4(s,...(up?[q[0],q[3],q[2],q[1]]:q),colour.map(v=>v*.7),size)} // seen above doors and windows
 quad4(s,P(a,-1,y0[0]),P(a,1,y0[0]),P(a,1,y1[0]),P(a,-1,y1[0]),colour,size);quad4(s,P(b,1,y0[1]),P(b,-1,y0[1]),P(b,-1,y1[1]),P(b,1,y1[1]),colour,size)}
function crate(s,x,y,z,w,h,d,turn,colour){ // a box on its foot
 let c=cos(turn),n=sin(turn),a=[x-w/2*c,z+w/2*n],b=[x+w/2*c,z-w/2*n];wall(s,a,b,[y,y],[y+h,y+h],d,colour)
 let u=n*d/2,v=c*d/2;quad4(s,[a[0]-u,y,a[1]-v],[b[0]-u,y,b[1]-v],[b[0]+u,y,b[1]+v],[a[0]+u,y,a[1]+v],colour)}
// a piece of rock, in many places
const lump=new T.IcosahedronGeometry(.5,2);{ // worn round by the weather, so it is shaded round too
 let a=lump.attributes.position,n=lump.attributes.normal,sum=new Map,key=i=>[a.getX(i),a.getY(i),a.getZ(i)].map(v=>Math.round(v*999)).join(),keys=[...Array(a.count).keys()].map(key)
 for(let i=0;i<a.count;i++){let x=a.getX(i)*2,y=a.getY(i)*2,z=a.getZ(i)*2,k=.93+.1*sin(x*3.1+y*2.3+1)*cos(z*2.9-x)+.07*sin(y*5.3+z*4.1)+.05*cos(x*7+z*6);a.setXYZ(i,x*k/2,y*k/2,z*k/2)}
 lump.computeVertexNormals();for(let i=0;i<a.count;i++){let v=sum.get(keys[i])||sum.set(keys[i],[0,0,0]).get(keys[i]);v[0]+=n.getX(i);v[1]+=n.getY(i);v[2]+=n.getZ(i)}
 for(let i=0;i<a.count;i++){let v=sum.get(keys[i]),l=hypot(...v)||1;n.setXYZ(i,v[0]/l,v[1]/l,v[2]/l)}}
const boulders=stuff(sandstone,.8,{vertexColors:false}),bare=stuff(sandstone,.8)

// ---------------------------------------------------------------- one square of 140 m
function drawPaths(list,ground,rock){
 for(let e=0;e<list.length;e+=2){
  let w=ways[list[e]],k=list[e+1],q=w.q,A=(k-1)*STRIDE,B=k*STRIDE,h=w.half,steps=w.kind===2||q[B+7]>.3,s=steps||w.kind===1?rock:ground,colour=w.kind===1?PAVING:steps?SLAB:SAND,tone=.88+.2*hash(k,list[e])
  let P=(o,e,y)=>[q[o]-q[o+3]*e,y,q[o+1]+q[o+2]*e]
  let rise=q[B+5]-q[A+5],n=steps?Math.max(1,Math.round(Math.abs(rise)/.19)):1,mix=(t,e,y)=>{let a=P(A,e,0),b=P(B,e,0);return [a[0]+(b[0]-a[0])*t,y,a[2]+(b[2]-a[2])*t]}
  if(!steps)for(let [a,b] of [[0,1],[1,2]])upward(s,P(A,(a-1)*h,q[A+4+a]),P(B,(a-1)*h,q[B+4+a]),P(B,(b-1)*h,q[B+4+b]),P(A,(b-1)*h,q[A+4+b]),colour.map(v=>v*tone),w.kind===1?.45:.3)
  else for(let i=0;i<n;i++){ // a flat, and the riser up to it
   let y=[0,1,2].map(j=>q[A+4+j]+(q[B+4+j]-q[A+4+j])*(i+.5)/n),t=i/n,u=(i+1)/n,shade=.84+.3*hash(k*7+i,list[e])
   for(let [a,b] of [[0,1],[1,2]])upward(s,mix(t,(a-1)*h,y[a]),mix(u,(a-1)*h,y[a]),mix(u,(b-1)*h,y[b]),mix(t,(b-1)*h,y[b]),colour.map(v=>v*shade),.45)
   let r=rise/n;if(Math.abs(r)>.02){let f=rise>0?t:u,lo=j=>y[j]-Math.abs(r)-.03,a=mix(f,-h,lo(0)),b=mix(f,h,lo(2)),c=mix(f,h,y[2]),d=mix(f,-h,y[0]);let out=((b[2]-a[2])*q[A+2]-(b[0]-a[0])*q[A+3])*rise<0?[b,a,d,c]:[a,b,c,d];quad4(s,...out,colour.map(v=>v*.62),.45)}}
  // the edge that stands proud of the slope is held up by earth, or stones
  for(let e of [-1,1]){let i=e<0?4:6,out=o=>{let x=q[o]-q[o+3]*e*h,z=q[o+1]+q[o+2]*e*h,drop=Math.max(.1,q[o+i]-gnd(x-q[o+3]*e*.5,z+q[o+2]*e*.5)),far=h+.15+Math.min(1.4,drop*.8),X=q[o]-q[o+3]*e*far,Z=q[o+1]+q[o+2]*e*far;return [[x,q[o+i],z],[X,Math.min(q[o+i],gnd(X,Z)-.12),Z,.75]]},[a,b]=out(A),[c,d]=out(B);upward(s,a,c,d,b,steps?SLAB.map(v=>v*.8):BANK,.4)}}}
const BEACON=[3747.3,5638.3]
const pieces=new Map // what stands in a square: lists of functions
const later=(x,z,fn)=>{let c=cellKey(at(x),at(z));pieces.has(c)?pieces.get(c).push(fn):pieces.set(c,[fn])}
const stand=(x,z)=>Math.max(gnd(x,z),footing(x,z))
for(let [kind,p,from,to] of M.walls){
 // cut into pieces of 1.4 m, each on the ground at both of its ends
 let line=[];for(let i=1;i<p.length;i++){let [a,b]=p[i-1],[c,d]=p[i],n=Math.max(1,Math.ceil(hypot(c-a,d-b)/1.4));for(let k=i>1?1:0;k<=n;k++)line.push([a+(c-a)*k/n,b+(d-b)*k/n])}
 later(...line[line.length>>1],o=>{
  let y=line.map(q=>stand(...q)),h=kind==='w'?.72:1.08
  for(let i=1;i<line.length;i++){
   if(kind==='w'){wall(o.rock,line[i-1],line[i],[y[i-1]-.5,y[i]-.5],[y[i-1]+h,y[i]+h],.46,WALL.map(v=>v*(.88+.22*hash(i,p[0][0]))));continue}
   for(let r of [.3,.88])o.poles.push([line[i-1][0],y[i-1]+r,line[i-1][1],line[i][0],y[i]+r,line[i][1],.07])
   for(let k=1,m=Math.round(hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1])/.24);k<m;k++){let t=k/m,x=line[i-1][0]+(line[i][0]-line[i-1][0])*t,z=line[i-1][1]+(line[i][1]-line[i-1][1])*t,Y=y[i-1]+(y[i]-y[i-1])*t;o.poles.push([x,Y+.06,z,x,Y+1.02+.1*hash(k,i+x),z,.06])}}
  if(kind==='f')line.forEach((q,i)=>o.poles.push([q[0],y[i]-.3,q[1],q[0],y[i]+1.16,q[1],.11]))
  for(let [is,q] of [[from,line[0]],[to,line.at(-1)]])if(is)o.rocks.push([q[0],stand(...q)+.3,q[1],1.5,1.5,1.3,hash(...q)*6])})}
// low stone seats, a sign on a slanted top, a bin
for(let [kind,x,z] of M.spots)if(kind!=='v')later(x,z,o=>{
 let y=stand(x,z),turn=hash(x,z)*6.28
 {let best=null;for(let a=0;a<16;a++){let X=x+14*sin(a*PI/8),Z=z+14*cos(a*PI/8),g=gnd(X,Z);if(!best||g<best[0])best=[g,a*PI/8]}turn=best[1]} // towards the view
 if(kind==='b'){crate(o.solid,x,y+.4,z,1.7,.07,.44,turn,[.27,.18,.11]);for(let k of [-.62,.62])crate(o.rock,x+k*cos(turn),y-.2,z-k*sin(turn),.3,.6,.4,turn,WALL)}
 else if(kind==='i'){crate(o.solid,x,y-.2,z,.12,1.15,.12,turn,[.10,.11,.10]);let c=cos(turn),s=sin(turn),P=(a,b,h)=>[x+a*c+b*s,y+h,z-a*s+b*c];upward(o.solid,P(-.45,-.28,.92),P(.45,-.28,.92),P(.45,.28,1.12),P(-.45,.28,1.12),[.09,.17,.12]);quad4(o.solid,P(-.45,.28,1.1),P(.45,.28,1.1),P(.45,-.28,.9),P(-.45,-.28,.9),[.1,.1,.1]);upward(o.solid,P(-.38,-.22,.955),P(.38,-.22,.955),P(.38,.22,1.112),P(-.38,.22,1.112),[.62,.58,.44])}
 else crate(o.solid,x,y-.1,z,.5,1,.5,turn,[.11,.14,.11])})
// The bare rock and the paving of the terraces. Their triangles lie on those of the ground, a little higher.
function cover(t,sheet,colour,size){for(let i=0;i<t.length;i+=6){let p=[0,2,4].map(k=>[M.x+t[i+k]/10,M.z+t[i+k+1]/10]);later(...p[0],o=>{
 let [a,b,c]=p.map(([x,z])=>[x,gnd(x,z)+.035,z]),up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0,s=o[sheet]
 {let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2];if(hypot(y*w-z*v,x*v-y*u)>.9*Math.abs(z*u-x*w))return} // a cliff has its own rock
 for(let q of up?[a,b,c]:[a,c,b]){let g=.86+.24*hash(Math.floor(q[0]/4),Math.floor(q[2]/4));s.p.push(...q);s.u.push(q[0]*size,q[2]*size);s.c.push(...colour.map(v=>v*g))}})}}
cover(M.slabs,'flat',[.6,.62,.63],.17)
{let [bricks,concrete,flags,pit]=M.paving;cover(bricks,'brick',[2.7,1.95,1.6],.31);cover(concrete,'ground',[1.35,1.3,1.18],.3);cover(flags,'tread',[1.95,1.9,1.8],.3);cover(pit,'solid',[.05,.05,.045],.4)}
// The big grey boulders that the outcrops beside the terraces are made of, worn round and half sunk. Lower along the edge of the
// cliff, where people look over them.
for(let i=0,t=M.boulders;i<t.length;i+=3){let x=M.x+t[i]/10,z=M.z+t[i+1]/10,w=t[i+2]/10,k=hash(x,z);if(CITY.small&&w<2.4&&k<.6)continue
 later(x,z,o=>{let y=gnd(x,z),fall=y-Math.min(gnd(x+7,z),gnd(x-7,z),gnd(x,z+7),gnd(x,z-7)),h=Math.min(2.6,w*(.5+.3*k))*(fall>3?.6:1),t=hash(z,x);o.rocks.push([x,y+h*.14,z,w*(1.02+.2*t),h,w*(1.12-.2*t),k*6.3,.8+.34*hash(x+z,k),(t-.5)*.5])})}
// and low bushes on the patches of heath between them
for(let i=0,t=M.bushes;i<t.length;i+=3){let x=M.x+t[i]/10,z=M.z+t[i+1]/10;if(!CITY.small||hash(z,x)<.5)later(x,z,o=>o.bushes.push([x,gnd(x,z),z,t[i+2]/10]))}
M.slabs=M.paving=M.boulders=null
// Parasols of white cloth, drawn tight between their corners, each over a table. On sheet s, with its foot at y.
function parasol(s,x,z,y,seats=4,turn=hash(x,z)*1.5){
 let c=cos(turn),n=sin(turn),P=(a,b,h)=>[x+a*c+b*n,y+h,z-a*n+b*c],top=P(0,0,3.15),W=[.93,.93,.9],rim=[[-1.45,-1.45,2.2],[0,-1.12,2.34],[1.45,-1.45,2.2],[1.12,0,2.34],[1.45,1.45,2.2],[0,1.12,2.34],[-1.45,1.45,2.2],[-1.12,0,2.34]].map(q=>P(...q))
 rim.forEach((a,i)=>{let b=rim[(i+1)%8];quad4(s,b,a,top,top,W.map(v=>v*(.92+.08*(i%3))));quad4(s,a,b,top,top,W.map(v=>v*.72))})
 crate(s,x,y,z,.07,3.1,.07,turn,[.5,.51,.5]);crate(s,x,y,z,.7,.12,.7,turn,[.3,.3,.29]);crate(s,x,y+.7,z,1.05,.05,1.05,turn,[.27,.18,.11])
 for(let k=0;k<seats;k++){let a=turn+k*PI/2;crate(s,x+.95*cos(a),y-.2,z+.95*sin(a),.34,.62,.34,a,[.24,.16,.1])}}
for(let [x,z] of [[1664.5,4622],[1663,4628],[1665.5,4633.5],[1652,4638.5],[1652.5,4646],[1657,4645],[1678,4655.5],[1682.5,4663],[1663,4680],[1668.5,4683],[1664.5,4685.5],[1677,4685],[1681,4687.5],[1672.5,4690],[1676,4692],[1678.5,4677.5],[1681,4679]])later(x,z,o=>parasol(o.solid,x,z,gnd(x,z)))
// the pit beside the way out, with the winch, and the one where the ropes are held: beams of steel across them, and a wheel
later(1666,4612.5,o=>{let y=gnd(1666,4612.5),G=[.42,.43,.41];for(let [a,b,h] of [[[1664.4,4611.4],[1667.4,4612.6],.3],[[1664.9,4613.9],[1668,4613.4],.3],[[1665.4,4610.6],[1666.4,4614.4],.52]])wall(o.solid,a,b,[y+h,y+h],[y+h+.2,y+h+.2],.2,G)
 for(let i=0;i<10;i++){let P=(k,r,h)=>[1666.6+r*cos(k*PI/5),y+h,4611.6+r*sin(k*PI/5)];quad4(o.solid,P(i+1,.55,.3),P(i,.55,.3),P(i,.55,.62),P(i+1,.55,.62),[.2,.17,.14]);upward(o.solid,P(i,0,.6),P(i,.75,.66),P(i+1,.75,.66),P(i+1,0,.6),[.25,.21,.17])}})
later(1658.4,4636,o=>{let y=Math.max(gnd(1656,4633),gnd(1661,4633),gnd(1656,4639),gnd(1661,4639)),W=[.3,.27,.23];for(let x of [1656.3,1657.6,1659.2,1660.5])wall(o.solid,[x,4632.9],[x,4638.9],[y+.15,y+.15],[y+.5,y+.5],.32,W);for(let z of [4634.2,4637.6])wall(o.solid,[1655.7,z],[1661.1,z],[y-.2,y-.2],[y+.15,y+.15],.3,W)})
// Maclear's Beacon on the highest point, 1,085 m: stones packed into a cone 5 m high in 1844, for measuring the size of the Earth
later(...BEACON,o=>{
 let [x,z]=BEACON,y=gnd(x,z)-.3
 for(let r=0;r<13;r++){let h=r*.37,R=2.25*(1-r/13)**.85+.28,n=Math.max(4,Math.round(R*6.28/.62));for(let i=0;i<n;i++){let a=(i+.5*(r&1))/n*6.283,k=hash(r,i);o.rocks.push([x+(R-.18)*cos(a),y+h+.25,z+(R-.18)*sin(a),.86+.2*k,.52+.12*k,.7,-a+PI/2,.62+.3*k])}}
 let core=[[2.1,0],[1.45,1.7],[.8,3.3],[.2,4.85]];for(let i=1;i<core.length;i++)for(let a=0;a<10;a++){let P=(k,[r,h])=>[x+r*cos(k*PI/5),y+h,z+r*sin(k*PI/5)];quad4(o.rock,P(a+1,core[i-1]),P(a,core[i-1]),P(a,core[i]),P(a+1,core[i]),SLAB.map(v=>v*.4))}
 crate(o.rock,x+.4,y,z+3.5,1,1.25,.4,.1,WALL);crate(o.solid,x+.42,y+.55,z+3.71,.6,.42,.03,.1,[.32,.22,.09])
 for(let [a,b,w,h,d] of [[4.6,1.2,1.7,.9,1.3],[-4.2,2.4,1.4,.8,1.8],[-3.4,-3.6,1.9,1,1.4],[2.6,-4.4,1.2,.7,1.1]])o.rocks.push([x+a,gnd(x+a,z+b)+h*.2,z+b,w,h,d,a])})

// ---------------------------------------------------------------- made on the way, let go behind
const made=new Map,rod=new T.CylinderGeometry(.5,.5,1,6),axis=new T.Vector3(0,1,0)
function mesh(s,m,solid,cast,within){
 if(!s.p.length)return null
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(s.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(s.u,2));g.setAttribute('color',new T.Float32BufferAttribute(s.c,3));g.computeVertexNormals();g.computeBoundingSphere()
 return add(new T.Mesh(g,m),solid,cast,within)}
function add(o,solid,cast,within){Object.assign(o.userData,{still:true,within});if(!solid)o.userData.solid=false;o.castShadow=cast;o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o);return o}
function make(c){
 let o={ground:sheet(),tread:sheet(),brick:sheet(),rock:sheet(),flat:sheet(),solid:sheet(),bars:[],poles:[],rocks:[],bushes:[]}
 if(squares.has(c))drawPaths(squares.get(c),o.ground,o.tread)
 for(let fn of pieces.get(c)||[])fn(o)
 let out=[mesh(o.ground,earth,false,false,REACH),mesh(o.tread,stone,false,false,REACH),mesh(o.brick,bricks,false,false,REACH),mesh(o.flat,bare,false,false,REACH),mesh(o.rock,masonry,true,true,REACH),mesh(o.solid,plain,true,true,220)]
 for(let [bars,m] of [[o.bars,steel],[o.poles,timber]])if(bars.length){let q=new T.InstancedMesh(rod,m,bars.length),a=new T.Vector3,b=new T.Vector3;bars.forEach(([x,y,z,u,v,w,t],i)=>{a.set(x,y,z);b.set(u,v,w).sub(a);let l=b.length();dummy.position.set(x,y,z).addScaledVector(b,.5);dummy.quaternion.setFromUnitVectors(axis,b.divideScalar(l||1));dummy.scale.set(t,l,t);dummy.updateMatrix();q.setMatrixAt(i,dummy.matrix)});q.computeBoundingSphere();out.push(add(q,true,true,200))}
 if(o.rocks.length){let q=new T.InstancedMesh(lump,boulders,o.rocks.length),k=new T.Color;o.rocks.forEach(([x,y,z,w,h,d,turn,tone=1,tilt=0],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(tilt,turn,tilt*.6);dummy.scale.set(w,h,d);dummy.updateMatrix();q.setMatrixAt(i,dummy.matrix);q.setColorAt(i,k.setRGB(.82*tone,.83*tone,.83*tone))});q.computeBoundingSphere();out.push(add(q,true,true,REACH))}
 if(o.bushes.length){let [{geometry:g,material:m}]=scrub.sets,q=new T.InstancedMesh(g,m,o.bushes.length),k=new T.Color;o.bushes.forEach(([x,y,z,w],i)=>{let a=hash(x,z),b=hash(z,x);dummy.position.set(x,y+.14*w,z);dummy.rotation.set(0,a*6.3,0);dummy.scale.set(w*.8,w*(.42+.25*b),w*.8);dummy.updateMatrix();q.setMatrixAt(i,dummy.matrix);q.setColorAt(i,b<.3?k.setRGB(1.15,1.05,.5):k.setScalar(.62+.45*a))});q.computeBoundingSphere();out.push(add(q,false,true,160))}
 return out.filter(Boolean)}
const drop=list=>{for(let o of list){S.remove(o);if(!o.isInstancedMesh)o.geometry.dispose();o.dispose?.()}}
let stood=[1e9,1e9]
function follow(x,z){
 let jump=hypot(x-stood[0],z-stood[1])>150;stood=[x,z]
 if(x<AREA[0]-REACH||z<AREA[1]-REACH||x>AREA[2]+REACH||z>AREA[3]+REACH){if(made.size){for(let l of made.values())drop(l);made.clear()}return}
 if(!ways){layPaths();if(!jump)return}
 for(let [c,list] of made){let i=Math.floor((c+2048)/4096),j=c-i*4096,d=hypot(Math.max(0,Math.abs(x-(i+.5)*CELL)-CELL/2),Math.max(0,Math.abs(z-(j+.5)*CELL)-CELL/2));if(d>BACK){drop(list);made.delete(c)}}
 for(;;){
 let best=REACH,next=null
 for(let i=at(x-REACH);i<=at(x+REACH);i++)for(let j=at(z-REACH);j<=at(z+REACH);j++){
  let c=cellKey(i,j);if(made.has(c)||!squares.has(c)&&!pieces.has(c))continue
  let d=hypot(Math.max(0,Math.abs(x-(i+.5)*CELL)-CELL/2),Math.max(0,Math.abs(z-(j+.5)*CELL)-CELL/2));if(d<best){best=d;next=c}}
 if(next===null)return
 made.set(next,make(next));if(!jump)return}} // one a frame, or all of them after a jump across the map
let distance=CITY.distance;CITY.distance=(x,z)=>{follow(x,z);distance(x,z)}
// fast travel, on foot: the car waits on Tafelberg Road, at the stop for the place
const STARTS={tablemountain:[1677,4634,.62,[1700,3545]],lowerstation:[1655,3569,PI,[1700,3545]],platteklip:[2843,4352,PI,[2850,4335]]}
M.start=id=>{let s=STARTS[id];return s&&{x:s[0],z:s[1],yaw:s[2],car:s[3]}}
M.kit={lump,sheet,quad4,upward,wall,crate,parasol,mesh,add,stone,steel,plain,bricks,boulders,sandstone,masonry,timber,stuff,rod} // for city/cableway.js
CITY.table.state=()=>({squares:made.size,triangles:[...made.values()].flat().reduce((s,o)=>s+o.geometry.attributes.position.count/3*(o.count||1),0),paths:ways?.length})
}
