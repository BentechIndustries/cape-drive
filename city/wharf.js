'use strict';
// What the harbours share: things that stand in many places, solids merged into one shape, drawn pictures, and hulls.
// It comes before both harbours, because an iPhone may fetch only one of them, see CITY.part in city/start.js.
{
const list=(v,n)=>new T.Float32BufferAttribute(v,n)
const still=o=>{o.userData.still=true;o.castShadow=o.receiveShadow=true;S.add(o);return o}
// ---- repeated things: one instanced mesh per 260 m square, dropped when far away
function scatter(g,m,items,far=1){ // items: [x,y,z,turn,sx,sy,sz,colour,tilt]
 let by=new Map();for(let q of items){let k=Math.floor(q[0]/260)+','+Math.floor(q[2]/260);by.has(k)?by.get(k).push(q):by.set(k,[q])}
 for(let a of by.values()){let o=new T.InstancedMesh(g,m,a.length)
  a.forEach(([x,y,z,r,sx,sy=sx,sz=sx,c=0xffffff,tilt=0],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(tilt,r,tilt*.7,'YXZ');dummy.scale.set(sx,sy,sz);dummy.updateMatrix();o.setMatrixAt(i,dummy.matrix);o.setColorAt(i,C3(c))})
  o.computeBoundingSphere();sectors.push([still(o),far])}}
const painted=(o={})=>new T.MeshStandardMaterial({vertexColors:true,roughness:.6,envMapIntensity:.6,...o})
// small solids merged into one geometry: parts are [w,h,d,x,y,z,colour,rx,ry,rz] boxes or ['c',r,r2,h,x,y,z,colour,rx,ry,rz] cylinders
function merged(items){
 let p=[],n=[],c=[]
 for(let q of items){let g,k=0;if(q[0]==='c'){g=new T.CylinderGeometry(q[2],q[1],q[3],10).toNonIndexed();k=1}else g=new T.BoxGeometry(q[0],q[1],q[2]).toNonIndexed()
  let [x,y,z,colour,rx=0,ry=0,rz=0]=q.slice(3+k),m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z);g.applyMatrix4(m)
  let t=C3(colour);p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);for(let i=0;i<g.attributes.position.count;i++)c.push(t.r,t.g,t.b)}
 let g=new T.BufferGeometry();g.setAttribute('position',list(p,3));g.setAttribute('normal',list(n,3));g.setAttribute('color',list(c,3));return g}
function picture(w,h,fn,repeat){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=CITY.drawnOnce(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
// a hull of length 1 along z, bow at +z; beam and depth as shares of the length
function hull(beam,depth,sheer,stern=.72,colour=0xffffff,band=0x22303c){
 let p=[],c=[],n=14,m=5,W=C3(colour),B=C3(band),at=(i,j)=>{let t=i/n,f=t<.55?stern+(1-stern)*ease(t/.55):1-((t-.55)/.45)**2.3,h=j/m,y=-depth*.45+h*(depth*.45+depth*.55+sheer*Math.max(0,(t-.35)/.65)**2)
  return [beam/2*f*(.45+.55*Math.sqrt(h)),y,t-.5+(t>.9?(h-.5)*.05:0)]}
 let tri=(a,b,d,k)=>{for(let q of [a,b,d]){p.push(...q);c.push(k.r,k.g,k.b)}}
 for(let s of [-1,1])for(let i=0;i<n;i++)for(let j=0;j<m;j++){let q=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)].map(v=>[v[0]*s,v[1],v[2]]),k=j<2?B:W;if(s>0){tri(q[0],q[2],q[1],k);tri(q[0],q[3],q[2],k)}else{tri(q[0],q[1],q[2],k);tri(q[0],q[2],q[3],k)}}
 let deck=C3(0xc9b79a);for(let i=0;i<n;i++){let a=at(i,m),b=at(i+1,m),d=.006,A=v=>[v[0]*.97,v[1]-d,v[2]],E=v=>[-v[0]*.97,v[1]-d,v[2]];tri(A(a),A(b),E(b),deck);tri(A(a),E(b),E(a),deck)}
 for(let j=0;j<m;j++){let a=at(0,j),b=at(0,j+1);tri([-a[0],a[1],a[2]],[b[0],b[1],b[2]],[a[0],a[1],a[2]],W);tri([-a[0],a[1],a[2]],[-b[0],b[1],b[2]],[b[0],b[1],b[2]],W)}
 let g=new T.BufferGeometry();g.setAttribute('position',list(p,3));g.setAttribute('color',list(c,3));g.computeVertexNormals();return g}
const boatMat=painted({roughness:.32,side:T.DoubleSide,envMapIntensity:.8})
CITY.wharf={scatter,painted,merged,picture,hull,boatMat}
}
