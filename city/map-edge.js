'use strict'
// The edge of the map, where it can be seen. It stops everybody, so something has to stand there. Where a street leaves
// the map, index.html puts a barrier across it. Everywhere else on land this puts a wire fence on posts. It is read from
// the finished edge, so whoever moves the edge has nothing to do here.
{
const HIGH=1.5,BAY=3,CHUNK=250,FAR=260,COAST=60
// no fence through a house or in water, across a street that has a barrier, or on slopes that are too steep to get to
const steep=(x,z)=>hypot(gnd(x+1.5,z)-gnd(x-1.5,z),gnd(x,z+1.5)-gnd(x,z-1.5))>3
const inSea=(x,z)=>HARBOUR.sea.some(p=>inside(x,z,p[0])&&!p.slice(1).some(h=>inside(x,z,h)))
const here=(x,z)=>roadAt(x,z)[0]>1.9&&!CITY.inChannel?.(x,z)&&!houseAt(x,z)&&!CITY.wet(x,z)&&!inSea(x,z)&&!steep(x,z)
// Along the sea the water is the edge, and a fence in the surf looks wrong. Only one that comes down to the shore goes on to it.
const shore=new Map(),coast=CITY.island.ring
for(let line of [CITY.land.coast,[...coast,coast[0]]])each(line,(x,z,l,r)=>{let dx=sin(r),dz=cos(r);for(let t=-l/2;t<=l/2;t+=5){let X=x+dx*t,Z=z+dz*t,k=Math.floor(X/COAST)+','+Math.floor(Z/COAST);if(!shore.has(k))shore.set(k,[]);shore.get(k).push([X,Z,dx,dz])}})
const seaside=(x,z,dx,dz)=>{let i=Math.floor(x/COAST),j=Math.floor(z/COAST),best=COAST,found=[0] // how: 0 inland, 1 near the sea, 2 close along it, and the nearest point of the shore
 for(let a=i-1;a<i+2;a++)for(let b=j-1;b<j+2;b++)for(let q of shore.get(a+','+b)||[]){let d=hypot(q[0]-x,q[1]-z);if(d<best){best=d;found=[d<COAST/2&&Math.abs(q[2]*dx+q[3]*dz)>.7?2:1,q]}}
 return found}
const bays=[]
for(let i=0;i<borderFlags.length;i++){
 let [x,z]=perimeter[i],[u,v]=perimeter[i+1],l=hypot(u-x,v-z),n=Math.max(1,Math.round(l/BAY)),at=t=>[x+(u-x)*t,z+(v-z)*t]
 if(!borderFlags[i]){bays.push(null);continue} // the shore
 for(let k=0;k<n;k++){let a=at(k/n),b=at((k+1)/n),m=at((k+.5)/n);bays.push([a,b,m].every(q=>here(...q))?{a,b,m,...(([sea,q])=>({sea,q}))(seaside(...m,(u-x)/l,(v-z)/l))}:null)}}
for(let i=0;i<bays.length;){ // what stands near the sea stays if it hangs together with a fence inland
 if(bays[i]?.sea!==1){i++;continue}
 let j=i;while(bays[j]?.sea===1)j++
 if(bays[i-1]?.sea!==0&&bays[j]?.sea!==0)bays.fill(null,i,j);i=j}
// where it stops because the edge goes on along the sea, it runs straight down into the water
const down=[],drop=([x,z],q)=>{let l=hypot(q[0]-x,q[1]-z),n=Math.round(l/BAY)+2,at=k=>[x+(q[0]-x)/l*BAY*k,z+(q[1]-z)/l*BAY*k]
 for(let k=0;k<n&&l>1;k++){let a=at(k),b=at(k+1),m=at(k+.5);if(gnd(...a)<-SHORE-1.2||houseAt(...m))break;down.push({a,b,m})}}
bays.forEach((bay,i)=>{if(bay?.sea!==2)return;let [p,n]=[bays[i-1],bays[i+1]];if(p&&p.sea<2)drop(bay.a,bay.q);if(n&&n.sea<2)drop(bay.b,bay.q)})
const chunks=new Map()
for(let bay of [...bays,...down]){
 if(!bay||bay.sea===2)continue
 let {a,b,m}=bay,id=Math.floor(m[0]/CHUNK)+','+Math.floor(m[1]/CHUNK),c=chunks.get(id);if(!c)chunks.set(id,c={p:[],uv:[],i:[]})
 let s=c.p.length/3,A=gnd(...a),B=gnd(...b);c.p.push(a[0],A,a[1],b[0],B,b[1],b[0],B+HIGH,b[1],a[0],A+HIGH,a[1]);c.uv.push(0,0,1,0,1,1,0,1);c.i.push(s,s+1,s+2,s,s+2,s+3)}
// one bay: a post at its beginning, a rail along the top and the wire
const cv=document.createElement('canvas');cv.width=256;cv.height=128
{let g=cv.getContext('2d');g.strokeStyle='#7d8a84';g.lineWidth=2.5
 for(let i=-128;i<=256;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+128,128);g.moveTo(i+128,0);g.lineTo(i,128);g.stroke()}
 g.fillStyle='#4d5853';g.fillRect(0,0,7,128);g.fillRect(0,0,256,5)}
const map=new T.CanvasTexture(cv);map.wrapS=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;CITY.drawnOnce?.(map)
const wire=new T.MeshLambertMaterial({map,transparent:true,alphaTest:.12,depthWrite:false,side:T.DoubleSide}),meshes=[]
for(let c of chunks.values()){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(c.p,3));g.setAttribute('uv',new T.Float32BufferAttribute(c.uv,2));g.setIndex(c.i);g.computeVertexNormals();g.computeBoundingSphere()
 let o=new T.Mesh(g,wire);o.receiveShadow=true;o.userData.still=true;o.userData.solid=false;o.matrixAutoUpdate=false;o.visible=false;S.add(o);meshes.push(o)}
let last=0;const step=CITY.step
CITY.step=(x,z,dt)=>{step(x,z,dt);if((last-=dt)>0)return;last=.5
 for(let o of meshes){let {center:c,radius}=o.geometry.boundingSphere;o.visible=hypot(c.x-x,c.z-z)-radius<FAR}}
CITY.edgeFence=meshes
}
