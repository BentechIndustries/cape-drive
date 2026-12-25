'use strict';
// The granite at both ends of Camps Bay Beach, the tidal pool with its walls, and the terrace above the sand.
// Traced off aerial pictures by eye. These stand at their own heights, so they do not pass through onLand().
{
const SEA=-.42-SHORE,scene=(o,within,cast=true)=>{o.userData.within=within;o.userData.still=true;o.userData.solid=false;o.castShadow=cast;o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o);return o}
const pseudo=k=>{let v=Math.sin(k*127.1)*43758.5453;return v-Math.floor(v)}

// ---------------------------------------------------------------- granite
// Two smooth boulders, made longer and flatter in each place. The stone is laid on by where it is, so big ones aren't blurred.
const boulder=(seed,detail=3)=>{
 let g=new T.IcosahedronGeometry(1,detail),p=g.attributes.position,v=new T.Vector3(),seen=new Map
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);let k=1+.16*Math.sin(v.x*2.3+seed)*Math.cos(v.z*3.1+seed*2)+.1*Math.sin(v.y*4.1+v.x*2.7+seed*3)-.12*Math.abs(Math.sin(v.x*1.7+v.z*2.9+seed));p.setXYZ(i,v.x*k,v.y*k,v.z*k)}
 g.deleteAttribute('uv');g.computeVertexNormals() // then one normal for each corner, or every facet shows
 let n=g.attributes.normal,key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(q=>q.toFixed(3)).join()
 for(let i=0;i<p.count;i++){let k=key(i),a=seen.get(k)||[0,0,0];a[0]+=n.getX(i);a[1]+=n.getY(i);a[2]+=n.getZ(i);seen.set(k,a)}
 for(let i=0;i<p.count;i++){let a=seen.get(key(i)),l=hypot(...a);n.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}
 return g}
const granite=new T.MeshStandardMaterial({roughness:.92,envMapIntensity:.45})
granite.onBeforeCompile=s=>{
 s.uniforms.stone={value:textures.rocky_terrain}
 s.vertexShader='varying vec3 vAt,vUp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vUp=normalize(mat3(instanceMatrix)*(objectNormal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));')
 s.fragmentShader='varying vec3 vAt,vUp;uniform sampler2D stone;\n'+NOISE+s.fragmentShader.replace('#include <map_fragment>',`
  vec3 k=pow(abs(vUp),vec3(4.));k/=k.x+k.y+k.z;
  vec3 c=texture2D(stone,vAt.zy*.16).rgb*k.x+texture2D(stone,vAt.xz*.16).rgb*k.y+texture2D(stone,vAt.xy*.16).rgb*k.z;
  float grey=dot(c,vec3(.33)),crack=smoothstep(.47,.5,fbm(vec2(dot(vAt.xz,vec2(-.47,.88)),vAt.y)*.33+dot(vAt.xz,vec2(.88,.47))*.03))*smoothstep(.56,.53,fbm(vec2(dot(vAt.xz,vec2(-.47,.88)),vAt.y)*.33+dot(vAt.xz,vec2(.88,.47))*.03));
  diffuseColor.rgb*=(.55+1.9*grey)*(1.-.35*crack);
  diffuseColor.rgb*=mix(vec3(.30,.27,.22),vec3(1.),smoothstep(${(SEA+.15).toFixed(2)},${(SEA+1.1).toFixed(2)},vAt.y+.5*(vn(vAt.xz*.6)-.5)));`)}
CITY.granite={boulder,stone:granite} // city/atlantic.js strews the rest of the coast with it
// outline, metres between rocks, how long and how wide they are, how high they stand, whether in the open
const FIELDS=[
 [[[-906,4070],[-935,4060],[-972,4076],[-998,4110],[-985,4160],[-975,4200],[-970,4240],[-948,4262],[-925,4300],[-905,4283],[-884,4258],[-858,4256],[-866,4225],[-862,4200],[-872,4172],[-884,4153],[-908,4128],[-916,4108]],8.6,[10,11],[5,4.5],[1.9,2.6]],
 [[[-926,4342],[-870,4358],[-868,4376],[-826,4377],[-822,4392],[-850,4402],[-900,4398],[-940,4366]],8,[8,9],[4.4,3.6],[1.7,2.2]],
 [[[-676,3553],[-650,3546],[-648,3532],[-650,3510],[-672,3494],[-712,3498],[-722,3520],[-700,3546]],7.4,[7,9],[4.4,4],[2,3]]]
// single boulders: x, z, length, width, height
const LONE=[[-815,4165,4,3,2.4],[-812,4175,5,3.4,3],[-817,4183,3.6,2.8,2.2],[-821,4190,3,2.4,1.6],[-786,4166,4.4,3.4,2.6],[-790,4178,4,3,2],[-787,4172,3,2.4,1.8],[-846,4165,3,1.8,1],[-843,4150,2.4,1.6,.9],[-870,4274,3.4,2.2,1.6],[-867,4270,2.6,2,1.4],[-857,4287,3,2.4,1.5],
 [-849,4324,3,2.4,2],[-845,4327,3.4,2.6,2.2],[-847,4331,2.8,2.2,1.8],[-843,4323,2.4,2,1.5],[-855,4267,5,2.4,1.7],[-846,4269,5,2.6,1.8],[-837,4272,4.4,2.4,1.6],[-788,4169,2,1.6,1.4]]
const shapes=[boulder(1.3),boulder(4.1)],piles=FIELDS.map(()=>[[],[]]),put=(pile,x,z,l,w,h,turn,k)=>{
 let foot=Math.max(gnd(x,z),SEA-1.2),y=foot-h*.05
 dummy.position.set(x,y,z);dummy.rotation.set((pseudo(k+.3)-.5)*.3,turn,(pseudo(k+.6)-.5)*.24,'YXZ');dummy.scale.set(l/2,h*.8,w/2);dummy.updateMatrix()
 let tone=.86+.3*pseudo(k+.9);pile[k%2].push([dummy.matrix.clone(),new T.Color(0xc9b99d).lerp(new T.Color(0xb9b3a8),pseudo(k+.2)).multiplyScalar(tone)])
 if(inside(x,z,perimeter)||hypot(x+846,z-4326)<9)for(let e of l>w*1.6?[-.28,0,.28]:[0])solid(x+e*l*cos(turn),z-e*l*sin(turn),x+e*l*cos(turn),z-e*l*sin(turn),w*.42)}
let k=0
FIELDS.forEach(([p,step,L_,W_,H_],n)=>{
 let xs=p.map(q=>q[0]),zs=p.map(q=>q[1])
 for(let z=Math.min(...zs),r=0;z<Math.max(...zs);z+=step*.7,r++)for(let x=Math.min(...xs)+(r%2)*step/2;x<Math.max(...xs);x+=step){
  k++;let u=x+(pseudo(k)-.5)*step*.8,v=z+(pseudo(k+.5)-.5)*step*.6;if(!inside(u,v,p))continue
  let big=pseudo(k+.7)**1.6 // the ridges run down towards the south-east, the way the granite is split
  put(piles[n],u,v,L_[0]+L_[1]*big,W_[0]+W_[1]*big,H_[0]+H_[1]*big*pseudo(k+.8),-.44+(pseudo(k+.4)-.5)*.5,k)}})
for(let [x,z,l,w,h] of LONE)put(piles[1],x,z,l,w,h,pseudo(++k)*6,k)
for(let pile of piles)pile.forEach((list,n)=>{if(!list.length)return
 let o=new T.InstancedMesh(shapes[n],granite,list.length);list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)});o.computeBoundingSphere();scene(o,1800)})

// ---------------------------------------------------------------- walls of stone and concrete, all in one mesh
{
 let pos=[],col=[],add=(c,w,h,d,x,y,z,r)=>{let g=new T.BoxGeometry(w,h,d).toNonIndexed().rotateY(r).translate(x,y,z);pos.push(...g.attributes.position.array);for(let i=0;i<g.attributes.position.count;i++)col.push(...c)}
 let run=(line,top,low,thick,colour,cap)=>{let c=C3(colour).toArray(),t=cap&&C3(cap).toArray();each(line,(x,z,l,r,X,Z,u,v)=>{for(let n=Math.ceil(l/7),i=0;i<n;i++){let q=(i+.5)/n,a=X+(u-X)*q,b=Z+(v-Z)*q,y=typeof top==='function'?top(a,b):top;add(c,thick,y-low,l/n+.06+(i===n-1?thick*.7:0),a,(y+low)/2,b,r);if(t)add(t,thick+.16,.14,l/n+.06,a,y+.07,b,r)}
  solid(X,Z,u,v,thick/2)})}
 const PALE=0xa79c8a
 run([[-878,4262],[-893,4282],[-921,4327],[-912,4335]],SEA+.75,-7,1.5,PALE);run([[-912,4335],[-868,4352],[-866,4371],[-826,4371]],SEA+1.05,-7,1.1,PALE)
 run([[-862,4168],[-888,4173.5],[-915,4180]],(x,z)=>Math.max(gnd(x,z),SEA)+1.7,-6,.7,0x8f8573)
 // the terrace over the sand in the north, faced with stone
 run([[-597,3639.5],[-602.5,3640],[-601,3664],[-570,3658.5]],(x,z)=>Math.max(-.2,gnd(x,z)+.5),-5,.6,0x7c7464,0xcfc6b4)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingSphere()
 scene(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,envMapIntensity:.35})),1500)}

// ---------------------------------------------------------------- the water in the tidal pool: still, green and clear at the edges
{
 let p=[[-878,4262],[-893,4282],[-921,4327],[-912,4335],[-868,4352],[-866,4371],[-822,4371],[-816,4330],[-816,4290],[-840,4266]],y=SEA+.28,pos=[]
 ;(CITY.tidalPools??=[]).push([p,y]) // for city/splash.js
 for(let t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])){let v=t.map(i=>p[i]);if((v[1][1]-v[0][1])*(v[2][0]-v[0][0])-(v[1][0]-v[0][0])*(v[2][1]-v[0][1])<=0)v.reverse();for(let [x,z] of v)pos.push(x,y,z)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();g.computeBoundingSphere()
 let m=new T.MeshStandardMaterial({color:0x2f7f78,roughness:.07,metalness:0,envMapIntensity:.8,transparent:true,opacity:.86});wet.push([m,.8])
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,townUniform);s.vertexShader=PIN+s.vertexShader.replace('#include <begin_vertex>',PINV)
  s.fragmentShader=PIN+NOISE+'uniform float clockT;\n'+s.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb*=.75+.6*fbm(vAt.xz*.06);')
   .replace('#include <normal_fragment_maps>','float e=.3;vec2 q=vAt.xz*.9+clockT*vec2(.12,.08);float a0=vn(q);normal=normalize((viewMatrix*vec4(normalize(vec3((a0-vn(q+vec2(e,0.)))*.18,1.,(a0-vn(q+vec2(0.,e)))*.18)),0.)).xyz);')}
 let o=scene(new T.Mesh(g,m),1500,false);o.renderOrder=1}
}
