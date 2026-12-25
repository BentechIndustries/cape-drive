'use strict';
// The coast under the Twelve Apostles, from Bakoven to Llandudno and Suikerbossie: granite along the water and on the slopes
// above Victoria Road, and the timber rail on its sea side. After Street View (September 2026) and aerial pictures, by eye.
// Which stretch has what is real, but each single rock is made up.
{
const SEA=-.42-SHORE,WITHIN=[-4750,5345,-1000,11150],PART=300
const pseudo=k=>{let v=Math.sin(k*127.1)*43758.5453;return v-Math.floor(v)},noise=(x,z,s)=>{x/=s;z/=s;let i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;u*=u*(3-2*u);v*=v*(3-2*v);let h=(a,b)=>hash(i+a+.3,j+b+.7);return (h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v}
const scene=(o,within,cast=true)=>{o.userData.within=within;o.userData.still=true;o.userData.solid=false;o.castShadow=cast;o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o);return o}

// ---------------------------------------------------------------- granite
// Sand instead of rock: Llandudno Beach, Oudekraal and Cozy Beach, boxes round their outlines on the map.
const SAND=[[-4125,10098,-4005,10335],[-3300,7895,-3215,7935],[-2192,7300,-2130,7355]]
const sandy=(x,z)=>SAND.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d)
const {boulder,stone}=CITY.granite,shapes=[boulder(1.3,2),boulder(4.1,2),boulder(2.2,1)],parts=new Map()
let k=0
function put(x,z,l,w,h,turn){
 k++;let foot=Math.max(gnd(x,z),SEA-1.2),n=h>1.6?k%2:2,id=Math.floor(x/PART)+','+Math.floor(z/PART)+','+(n<2?'big':'small')
 dummy.position.set(x,foot-h*.08,z);dummy.rotation.set((pseudo(k+.3)-.5)*.3,turn,(pseudo(k+.6)-.5)*.24,'YXZ');dummy.scale.set(l/2,h*.8,w/2);dummy.updateMatrix()
 if(!parts.has(id))parts.set(id,shapes.map(()=>[]))
 parts.get(id)[n].push([dummy.matrix.clone(),new T.Color(0xc9b99d).lerp(new T.Color(0xb9b3a8),pseudo(k+.2)).multiplyScalar(.86+.3*pseudo(k+.9))])
 if(inside(x,z,perimeter))for(let e of l>w*1.6?[-.28,0,.28]:[0])solid(x+e*l*cos(turn),z-e*l*sin(turn),x+e*l*cos(turn),z-e*l*sin(turn),w*.4)}
const STEP=CITY.small?9:6.5
for(let X=WITHIN[0];X<WITHIN[2];X+=52)for(let Z=WITHIN[1];Z<WITHIN[3];Z+=52){
 let low=1e9,high=-1e9;for(let a=0;a<=52;a+=13)for(let b=0;b<=52;b+=13){let y=gnd(X+a,Z+b);low=Math.min(low,y);high=Math.max(high,y)}
 let shore=low<SEA+4&&high>SEA-1.4,slope=Z>6950&&Z<9150&&low>SEA+6&&low<SEA+130
 if(shore)for(let a=0;a<52;a+=STEP)for(let b=0;b<52;b+=STEP){
  let x=X+a+STEP*(hash(X+a,Z+b)-.5),z=Z+b+STEP*(hash(Z+b,X+a)-.5),y=gnd(x,z)
  if(y<SEA-1.4||y>SEA+4.2||sandy(x,z)||hash(x+3,z)>1.7*noise(x,z,34)-.22)continue
  let big=pseudo(x*.37+z)**2.2,w=2+4.6*big,l=w*(1.1+.7*hash(z,x));if(roadAt(x,z)[0]<l*.6+1.5)continue
  put(x,z,l,w,w*(.42+.3*hash(x,z+4)),hash(x,z)*3.1)}
 if(slope)for(let n=0;n<5;n++){
  let x=X+52*hash(X+n,Z),z=Z+52*hash(Z,X+n+.5);if(hash(x,z+1)>1.9*noise(x,z,75)-.55)continue
  let w=2.4+6*pseudo(x+z*.7)**2,l=w*(1+.5*hash(z,x));if(roadAt(x,z)[0]<l*.6+2)continue
  put(x,z,l,w,w*(.6+.45*hash(x,z)),hash(z,x)*3.1)}}
CITY.atlantic={rocks:k} // how many there are, for a look from the console
for(let [id,lists] of parts)lists.forEach((list,n)=>{if(!list.length)return
 let o=new T.InstancedMesh(shapes[n],stone,list.length);list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)});o.computeBoundingSphere();scene(o,id.endsWith('big')?CITY.small?900:1500:500)})

// ---------------------------------------------------------------- the rail
// One thick beam on short posts, where the ground falls away beside the tar. Turn-offs and car parks leave gaps.
{
 const LONG=3.2,HIGH=.62,BACK=.75,beam=new T.BoxGeometry(1,.2,.12),post=new T.BoxGeometry(.16,1,.16).translate(0,-.5,0)
 const timber=new T.MeshStandardMaterial({color:0x7a6a55,roughness:.95,envMapIntensity:.35}),runs=new Map()
 const free=(x,z)=>roadAt(x,z)[0]>.3&&!houseAt(x,z)
 for(let a of CITY.areas)if(a.name==='victoria')for(let [name,wide,line] of a.R)if(name==='Victoria Road'){
  let left=0,last=null
  each(line,(x,z,l,r,X,Z,U,V)=>{
   let dx=(U-X)/l,dz=(V-Z)/l
   for(let d=left;d<l;d+=LONG){
    let cx=X+dx*d,cz=Z+dz*d,side=[1,-1].map(s=>[-dz*s,dx*s]).map(([nx,nz])=>({nx,nz,drop:gnd(cx,cz)-gnd(cx+nx*(wide/2+9),cz+nz*(wide/2+9))})).sort((p,q)=>q.drop-p.drop)[0]
    let p=[cx+side.nx*(wide/2+BACK),cz+side.nz*(wide/2+BACK)],ok=side.drop>1.5&&free(...p)
    if(ok&&last&&hypot(p[0]-last[0],p[1]-last[1])<LONG*1.6){
     let [u,v]=last,m=[(p[0]+u)/2,(p[1]+v)/2]
     if(free(...m)){let id=Math.floor(u/PART)+','+Math.floor(v/PART);if(!runs.has(id))runs.set(id,[]);runs.get(id).push([u,v,...p]);solid(u,v,...p,.1)}}
    last=ok?p:null;left=d+LONG-l}})}
 for(let list of runs.values()){
  let beams=new T.InstancedMesh(beam,timber,list.length),posts=new T.InstancedMesh(post,timber,list.length)
  list.forEach(([x,z,u,v],i)=>{
   let a=gnd(x,z)+HIGH,b=gnd(u,v)+HIGH,l=Math.hypot(u-x,v-z,b-a),r=Math.atan2(-(v-z),u-x)
   dummy.rotation.set(0,r,Math.asin((b-a)/l),'YXZ');dummy.position.set((x+u)/2,(a+b)/2,(z+v)/2);dummy.scale.set(l+.03,1,1);dummy.updateMatrix();beams.setMatrixAt(i,dummy.matrix)
   dummy.rotation.set(0,r,0);dummy.position.set(x,a+.02,z);dummy.scale.set(1,HIGH+.5,1);dummy.updateMatrix();posts.setMatrixAt(i,dummy.matrix)})
  for(let o of [beams,posts]){o.computeBoundingSphere();scene(o,420)}}
 dummy.scale.set(1,1,1);dummy.rotation.set(0,0,0,'XYZ')
 CITY.atlantic.rail=[...runs.values()].flat().length}
}
