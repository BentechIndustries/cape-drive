'use strict'
// ---------------------------------------------------------------- the testing ground itself
// A made-up piece of street, not a real place: a shopfront, a wet road with the game's Golf, plane trees, the player's figure and
// a pool. Metres, x to the right of the road, z towards the camera, the road and the pool water both at height 0, so that one
// mirror does for both. Layer 1 is what the mirror leaves out: whatever lies in the ground.
const scene=new T.Scene,eye=new T.PerspectiveCamera(50,1,.12,4200);eye.layers.enable(1)
const sun=new T.DirectionalLight(0xffffff,1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00035;sun.shadow.normalBias=.02
Object.assign(sun.shadow.camera,{left:-WIDE,right:WIDE,top:WIDE,bottom:-WIDE,near:0,far:SHADOW_DEEP});sun.target.position.set(4,0,-3);scene.add(sun,sun.target)
const flame=new T.PointLight(0x4aa8ff,0,9,1.6),lamp=new T.PointLight(0xffb469,0,24,1.5);scene.add(flame,lamp)

const add=(g,m,{x=0,y=0,z=0,turn=0,ground,cast=true,take=true}={})=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.y=turn;o.castShadow=cast&&!ground;o.receiveShadow=take;if(ground)o.layers.set(1);scene.add(o);return o}
const std=(color,roughness=.85,o={})=>new T.MeshStandardMaterial({color,roughness,...o})
// a flat piece of ground, or a wall that looks one way only
const floor=(x0,x1,z0,z1,y,m,o)=>add(new T.PlaneGeometry(x1-x0,z1-z0).rotateX(-Math.PI/2),m,{x:(x0+x1)/2,y,z:(z0+z1)/2,cast:false,...o})
const box=(x0,x1,y0,y1,z0,z1,m,o)=>add(new T.BoxGeometry(x1-x0,y1-y0,z1-z0),m,{x:(x0+x1)/2,y:(y0+y1)/2,z:(z0+z1)/2,...o})

// What tools/testing_ground.js took out of the game
async function unpackThings(){
 let raw=new Uint8Array(await new Response(new Blob([Uint8Array.from(atob(THINGS.bytes),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 let read=(at,k,n,wide)=>{let out=new Uint32Array(k*n),most=wide===4?0xffffffff:2**(8*wide)-1;for(let c=0;c<k;c++){let v=0;for(let i=0;i<n;i++){let d=0;for(let b=0;b<wide;b++)d|=raw[at+c*n*wide+i+b*n]<<8*b;v=(v+d&most)>>>0;out[i*k+c]=v}}return out}
 let pictures=await Promise.all(THINGS.pictures.concat(THINGS.hero.relief).map(async s=>{let i=new Image;i.src=s;await i.decode();return i}))
 let shapeOf=q=>{let g=new T.BufferGeometry,set=(k,a,s,norm)=>g.setAttribute(k,new T.BufferAttribute(a,s,norm))
  set('position',Float32Array.from(read(q.place,3,q.n,2),(v,i)=>q.low[i%3]+v/65535*q.far[i%3]),3);set('normal',Int8Array.from(read(q.way,3,q.n,1)),3,true);set('color',Float32Array.from(read(q.tint,3,q.n,1),v=>(v/255)**2),3)
  set('uv',Float32Array.from(read(q.spot,2,q.n,2),(v,i)=>q.us[i%2]+v/65535*(q.us[2+i%2]-q.us[i%2])),2);if(q.shade!==undefined)set('shade',Uint8Array.from(read(q.shade,2,q.n,1)),2,true);g.setIndex(new T.BufferAttribute(read(q.index,1,q.count,4),1));return g}
 let texture=(i,flip,colour=true)=>{let t=new T.Texture(pictures[i]);t.flipY=flip;t.anisotropy=8;if(colour)t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t}
 return {shapeOf,texture,pictures}}

// The normal map of the figure is kept as two slopes side by side in grey
function slopesOf(i){
 let h=i.height,c=document.createElement('canvas');c.width=2*h;c.height=h;let g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);let from=g.getImageData(0,0,2*h,h).data,to=new Uint8Array(h*h*4)
 for(let y=0;y<h;y++)for(let x=0;x<h;x++){let k=(y*h+x)*4,j=(y*2*h+x)*4,a=from[j]/127.5-1,b=from[j+h*4]/127.5-1;to[k]=from[j];to[k+1]=from[j+h*4];to[k+2]=127.5+127.5*Math.sqrt(Math.max(0,1-a*a-b*b));to[k+3]=255}
 let t=new T.DataTexture(to,h,h);Object.assign(t,{minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,generateMipmaps:true,anisotropy:4,needsUpdate:true});return t}

function plate(text){let c=document.createElement('canvas');c.width=512;c.height=112;let g=c.getContext('2d');g.fillStyle='#f4f4ee';g.fillRect(0,0,512,112);g.fillStyle='#1b57a8';g.font='700 82px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,60);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

const nitro={on:true,parts:[]},lights={tail:null,head:[],bulb:null}
async function buildStreet(){
 const {shapeOf,texture,pictures}=await unpackThings()
 // ---- the ground
 const tar=dress(std(0x5b5c5e),{grain:'tar',joint:0x2b2b2d,stain:.34,puddles:true,bump:1.1}),paving=dress(std(0xa9968a),{grain:'paving',joint:0x5f5a52,stain:.2}),kerb=dress(std(0xb4b0a6),{grain:'plaster',joint:0x8a867c,stain:.22,foot:.3})
 const lawn=dress(std(0x66733f,1),{stain:.35})
 floor(-4,4,-70,40,0,tar,{ground:true});floor(-160,-13,-170,60,-.02,lawn,{ground:true});floor(19,160,-170,60,-.02,lawn,{ground:true});floor(-13,19,-170,-70,-.02,lawn,{ground:true});floor(-13,19,40,60,-.02,lawn,{ground:true})
 for(let s of [-1,1])box(s<0?-4.18:4,s<0?-4:4.18,-.1,.14,-70,40,kerb)
 let [px,pX]=POOL.x,[pz,pZ]=POOL.z
 floor(-7,-4.18,-70,40,.14,paving);floor(-13,-7,-70,-15,.14,paving);floor(4.18,px,-70,40,.14,paving);floor(pX,19,-70,40,.14,paving);floor(px,pX,-70,pz,.14,paving);floor(px,pX,pZ,40,.14,paving)
 let line=dress(std(0xe6e2d6,.7),{stain:.5});for(let z=-66;z<38;z+=6)floor(-.06,.06,z,z+3,.004,line,{ground:true})
 // ---- the pool: sides that look inwards, a floor and a white edge
 let tiles=dress(std(0x9fd4d8,.25),{grain:'tiles',joint:0xd9e2df,stain:.08,pool:true}),deep=POOL.deep,side=(w,x,z,turn)=>add(new T.PlaneGeometry(w,deep+.14),tiles,{x,y:(.14-deep)/2,z,turn,ground:true})
 floor(px,pX,pz,pZ,-deep,tiles,{ground:true});side(pZ-pz,px,(pz+pZ)/2,Math.PI/2);side(pZ-pz,pX,(pz+pZ)/2,-Math.PI/2);side(pX-px,(px+pX)/2,pz,0);side(pX-px,(px+pX)/2,pZ,Math.PI)
 let edge=dress(std(0xe9e4d8,.6),{grain:'plaster',joint:0xc9c3b5,stain:.1});for(let [a,b,c,d] of [[px-.3,px+.02,pz-.3,pZ+.3],[pX-.02,pX+.3,pz-.3,pZ+.3],[px,pX,pz-.3,pz+.02],[px,pX,pZ-.02,pZ+.3]])box(a,b,.1,.2,c,d,edge)
 let water=floor(px,pX,pz,pZ,0,waterMaterial(),{ground:true,take:false});water.renderOrder=5
 for(let i=0;i<3;i++)box(pX-1.6+i*.4,pX,-deep,-.35-i*.4+(0),pz,pz+.42*(3-i)+.0,tiles,{ground:true}).castShadow=false
 // ---- the shop: a wall with real openings, so that corners, sills and the awning have shade to hold
 let cream=dress(std(0xe8d9b8),{grain:'plaster',joint:0xc9b88f,stain:.17,foot:.6}),white=dress(std(0xf1ede2,.7),{grain:'plaster',joint:0xd8d2c2,stain:.08,foot:.25}),wood=dress(std(0x1f4a3d,.45),{stain:.12}),glass=std(0x0d1418,.06,{metalness:.1}),dark=std(0x17191a,.7)
 let u0=-9,u1=15,top=6.4,face=new T.Shape([[u0,.14],[u1,.14],[u1,top],[u0,top]].map(p=>new T.Vector2(...p))),holes=[]
 for(let u of [-7.6,-3,1.6,6.2,10.8])holes.push([u,.6,2.9,2.05],[u+.35,3.95,.95,1.5],[u+1.7,3.95,.95,1.5]);holes.push([4.75,.14,1.1,2.5])
 for(let [a,b,w,h] of holes)face.holes.push(new T.Path([[a,b],[a,b+h],[a+w,b+h],[a+w,b]].map(p=>new T.Vector2(...p))))
 add(new T.ExtrudeGeometry(face,{depth:.32,bevelEnabled:false,steps:1}).rotateY(Math.PI/2),cream,{x:-7.32})
 box(-13,-7.3,.14,top,-u1,-u1+.02,cream);box(-13,-7.3,.14,top,-u0-.02,-u0,cream);box(-7.25,-7.2,.14,top,-u1,-u0,dark);box(-13,-6.72,top,top+.22,-u1-.15,-u0+.15,white);box(-7.1,-6.8,top+.22,top+.85,-u1,-u0,cream);box(-7.15,-6.72,top+.85,top+.97,-u1-.1,-u0+.1,white);box(-13,-7.1,top+.2,top+.3,-u1,-u0,dark)
 for(let [a,b,w,h] of holes){let shop=w>2,door=b<.2;box(-7.2,-7.17,b,b+h,-a-w,-a,glass);let f=door||shop?wood:white,t=.07,bar=(p,q,r,s)=>box(-7.18,-7.09,q,s,-r,-p,f)
  bar(a,b,a+t,b+h);bar(a+w-t,b,a+w,b+h);bar(a,b+h-t,a+w,b+h);bar(a,b,a+w,b+t*(door?5:1));if(shop)bar(a+w/2-.03,b,a+w/2+.03,b+h);else bar(a,b+h*.55-.03,a+w,b+h*.55+.03);if(!door)box(-7.05,-6.86,b-.1,b,-a-w-.1,-a+.1,white)}
 // the awning, in stripes, on two arms at each end
 let cloth=[0x14694c,0xece6d4].map(c=>std(c,.9,{side:T.DoubleSide}));for(let i=0;i<26;i++){let w=.5,z=-10.2+i*w,g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute([-7,3.5,z,-5.35,2.78,z,-7,3.5,z+w,-5.35,2.78,z+w,-5.35,2.52,z,-5.35,2.52,z+w],3));g.setIndex([0,2,1,2,3,1,1,3,4,3,5,4]);g.computeVertexNormals();add(g,cloth[i%2])}
 for(let z of [-10.15,-3.7,2.75])box(-7,-5.4,2.74,2.78,z,z+.04,dark)
 let pipe=new T.CylinderGeometry(.05,.05,top-.2,12);add(pipe,std(0xd9d5c9,.5),{x:-6.9,y:top/2+.1,z:3.4});for(let y of [.9,2.7,4.5])box(-7,-6.83,y,y+.05,3.33,3.47,dark)
 // pots by the door
 let clay=dress(std(0xa85c3a),{grain:'plaster',joint:0x7c4027,stain:.3}),pot=new T.LatheGeometry([[0,0],[.2,0],[.25,.1],[.33,.5],[.37,.52],[.37,.6],[.3,.6],[.28,.5],[0,.48]].map(p=>new T.Vector2(...p)),28);for(let z of [-4.35,-6.25])add(pot,clay,{x:-6.55,y:.14,z})
 // ---- the brick wall behind the pool, and bollards along the kerb
 let brick=dress(std(0x9c4f37),{grain:'brick',joint:0x9c9384,stain:.3,foot:.45});box(18,18.25,.14,2.3,-34,18,brick);box(17.94,18.31,2.3,2.4,-34,18,white);box(7,18,.14,1.3,-15.25,-15,brick);box(6.94,18,1.3,1.4,-15.31,-14.94,white)
 let post=new T.LatheGeometry([[0,0],[.11,0],[.09,.08],[.075,.1],[.07,.82],[.1,.86],[.1,.94],[.05,1],[0,1.01]].map(p=>new T.Vector2(...p)),20);for(let z=-12;z<=9;z+=3)add(post,std(0x20262a,.4,{metalness:.5}),{x:4.6,y:.14,z:z+1.4})
 // a street lamp, lit at night
 add(new T.CylinderGeometry(.05,.09,5.2,14),dark,{x:-4.6,y:2.74,z:-3.4});box(-4.64,-3.2,5.28,5.34,-3.43,-3.37,dark);lights.bulb=std(0xffffff,.4,{emissive:0xffc987,emissiveIntensity:0});box(-3.62,-3.12,5.2,5.27,-3.5,-3.3,lights.bulb,{cast:false});lamp.position.set(-3.4,5,-3.4)

 // ---- plane trees out of the game. A leaf lets light through
 let [trunk,leaves]=THINGS.tree,bark=dress(new T.MeshStandardMaterial({map:texture(trunk.look.map,true),roughness:.95}),{stain:.2}),tint=texture(leaves.look.map,true)
 bark.map.wrapS=bark.map.wrapT=T.RepeatWrapping
 let leaf=dress(new T.MeshStandardMaterial({map:tint,vertexColors:true,roughness:.75,alphaTest:.42,side:T.DoubleSide,envMapIntensity:.8}),{leaf:true,stain:.18})
 // light falls on the crown as on one mass, whichever side of a leaf is seen
 {let was=leaf.onBeforeCompile;leaf.onBeforeCompile=s=>{was(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;')}}
 let spots=[[6.3,-8.6,8.4,7,.4],[6.2,8.6,7.6,6.4,2.1],[6.4,-19,9,7.5,4],[-5.4,-20,8.6,7,1],[-5.5,-31,9.4,7.6,3],[6.3,-31,9,7.4,5],[23,-15.5,10,8.5,2.6],[27,-3,8.8,8,.9],[26,6,9.5,8.8,4.4],[24,-24,11,9,1.7]]
 for(let i=0;i<34;i++){let a=(i*.618)%1,b=(i*.381+.2)%1;spots.push([(i%2?-1:1)*(13+a*46),-44-b*70,8+5*a,8+3*b,a*6])}
 let m4=new T.Matrix4,q4=new T.Quaternion,up=new T.Vector3(0,1,0);for(let [g,m] of [[shapeOf(trunk),bark],[shapeOf(leaves),leaf]]){let o=new T.InstancedMesh(g,m,spots.length);spots.forEach(([x,z,h,w,r],i)=>o.setMatrixAt(i,m4.compose(new T.Vector3(x,.14,z),q4.setFromAxisAngle(up,r),new T.Vector3(w,h,w))));o.castShadow=o.receiveShadow=true;o.frustumCulled=false;scene.add(o)}

 // ---- the Golf
 const car=new T.Group;car.position.set(-1.7,0,0);scene.add(car)
 for(let q of THINGS.golf){let {name,color,rough,metal,see,cut,map,lit}=q.look;if(cut)continue // the badges have no picture
  let o={color,vertexColors:true,roughness:rough,metalness:metal},m
  if(name==='paint')m=dress(new T.MeshPhysicalMaterial({...o,envMapIntensity:1.15,specularIntensity:.3,clearcoat:1,clearcoatRoughness:.045}),{rim:1.5})
  else if(name==='glass'||name==='lens')m=new T.MeshStandardMaterial({...o,envMapIntensity:name==='glass'?2.4:2,transparent:true,opacity:see,depthWrite:false})
  else if(lit)m=lights.tail=new T.MeshStandardMaterial({...o,map:texture(map,true),emissiveMap:texture(lit,true)})
  else if(map>=0)m=new T.MeshStandardMaterial({...o,map:plate('CA 1984')})
  else m=dress(new T.MeshStandardMaterial(o),name==='trim'||name==='alloy'||name==='metal'?{rim:name==='trim'?.5:.7}:{})
  let g=shapeOf(q),clear=name==='glass'||name==='lens',mesh=new T.Mesh(g,m);mesh.castShadow=!clear;mesh.receiveShadow=true;car.add(mesh);if(clear)mesh.renderOrder=6
  if(name==='paint'){let inside=new T.Mesh(g,std(0x17181a,.95,{side:T.BackSide,envMapIntensity:.25}));car.add(inside)}}
 // nitro: two cones, one in the other, far brighter than white
 let burn=(len,wide,hot,k)=>{let g=new T.CylinderGeometry(.018,wide,len,20,24,true).rotateX(Math.PI/2).translate(0,0,len/2),m=new T.ShaderMaterial({uniforms:{...COMMON,k:uni(k),power:uni(1)},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
   vertexShader:`varying float s;varying vec3 n,e;uniform float time;void main(){s=position.z/${len.toFixed(2)};vec3 p=position;float w=.16*s*sin(time*47.+s*9.);p.xy*=1.+.12*sin(s*26.-time*60.)*(1.-s);p.x+=w*.05;p.z*=.93+.1*sin(time*71.)*sin(time*43.);vec4 v=modelViewMatrix*vec4(p,1.);n=normalMatrix*normal;e=-v.xyz;gl_Position=projectionMatrix*v;}`,
   fragmentShader:`varying float s;varying vec3 n,e;uniform float time,k,power;void main(){float f=pow(abs(dot(normalize(n),normalize(e))),1.3),d=.72+.5*sin(s*31.-time*38.);vec3 c=${hot?'mix(vec3(1.,1.,1.),vec3(.25,.62,1.),smoothstep(0.,.8,s))':'mix(mix(vec3(.45,.85,1.),vec3(.08,.3,1.),smoothstep(0.,.35,s)),vec3(1.,.32,.06),smoothstep(.4,.85,s))'};gl_FragColor=vec4(c*k*f*d*power*pow(1.-s,1.4),1.);}`})
  let o=new T.Mesh(g,m);o.position.set(-.5,.215,1.87);o.renderOrder=7;car.add(o);nitro.parts.push(o)}
 {let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.25,'#9fd8ff');r.addColorStop(.6,'#1c4f9a');r.addColorStop(1,'#000');g.fillStyle=r;g.fillRect(0,0,64,64)
  let s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),color:new T.Color(5,5,5),blending:T.AdditiveBlending,transparent:true,depthWrite:false}));s.position.set(-.5,.215,2);s.scale.setScalar(.42);car.add(s);nitro.parts.push(s)}
 burn(1.5,.155,false,7);burn(.74,.09,true,16);flame.position.set(-2.2,.4,2.7)

 // ---- the player's figure at the pool
 let hero=THINGS.hero,skin=dress(new T.MeshStandardMaterial({map:texture(hero.look.map,false),normalMap:slopesOf(pictures.at(-1)),normalScale:new T.Vector2(1,-1),side:T.DoubleSide,envMapIntensity:.8}),{skin:true,rim:.95})
 let man=add(shapeOf(hero),skin,{x:6.9,y:.14+.836,z:1.7,turn:.45});man.material.shadowSide=T.FrontSide

 // ---- Devil's Peak, Table Mountain and Lion's Head, far off and drawn by hand
 {let P=[],I=[],ridge=[[-75,60],[-58,120],[-44,260],[-36,430],[-31,395],[-26,330],[-20,470],[-17,492],[12,500],[15,480],[19,330],[27,190],[33,215],[38,345],[40,350],[43,250],[52,120],[75,40]],R=1900,N=300,M=14
  let height=a=>{let i=1;while(i<ridge.length-1&&ridge[i][0]<a)i++;let [p,h]=ridge[i-1],[q,k]=ridge[i],t=(a-p)/(q-p);return h+(k-h)*t+2*Math.sin(a*1.1)+2*Math.sin(a*2.3+1)},rock=(a,t)=>1+(1-t)*(.05*Math.sin(a*.9+t*3)+.03*Math.sin(a*2.1-t*4))
  for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){let a=-75+150*i/N,t=j/M,h=height(a)*t,r=(R-(1-t)**1.5*420)*rock(a,t),b=a*Math.PI/180;P.push(r*Math.sin(b),h-12,-r*Math.cos(b));if(i&&j){let k=i*(M+1)+j,w=M+1;I.push(k-w-1,k-1,k-w,k-1,k,k-w)}}
  let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals()
  add(g,new T.ShaderMaterial({uniforms:{...COMMON},side:T.DoubleSide,vertexShader:'varying vec3 n,w;void main(){n=normal;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 n,w;uniform vec3 sunLight;uniform sampler2D stains;${SKY}void main(){float s=.35+.65*max(dot(normalize(n)*sign(dot(n,-w)),sunWay),0.),k=texture2D(stains,vec2(w.x/500.,w.y/900.)).r,green=smoothstep(280.,120.,w.y+90.*k);vec3 c=mix(vec3(.34,.33,.33),vec3(.16,.2,.11),green)*(.65+.7*k)*(sunLight*.3*s+skyTop*.4);
   gl_FragColor=vec4(mix(c,sky9(normalize(vec3(w.x,40.,w.z))),.46-.1*w.y/500.),1.);}`}),{cast:false,take:false}).frustumCulled=false}
 {let dome=add(new T.SphereGeometry(3500,48,24),skyMaterial(false),{cast:false,take:false});dome.frustumCulled=false;dome.renderOrder=-1}
 scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh){o.updateMatrix();o.matrixAutoUpdate=false}})
}

// ---------------------------------------------------------------- the light
const HOURS={
 afternoon:{way:[.6,.62,-.5],sun:[0xffe6c4,4.1],top:0x2f6fc0,low:0xb4cfe4,glow:[0xffdca8,.32],night:0,mist:.0075,sky:1},
 sunset:{way:[.78,.2,-.6],sun:[0xff9a4e,4.2],top:0x3a5a96,low:0xe8a987,glow:[0xff8a3c,.9],night:0,mist:.021,sky:.8},
 night:{way:[.5,.6,-.62],sun:[0x8fb0ff,.42],top:0x060c1c,low:0x17243c,glow:[0x6d86b8,.06],night:1,mist:.02,sky:1}}
let envs={}
function setHour(renderer,name){
 let h=HOURS[name],C=COMMON;C.sunWay.value.set(...h.way).normalize();sun.color.set(h.sun[0]);sun.intensity=h.sun[1];C.sunLight.value.copy(sun.color).multiplyScalar(h.sun[1]/3.1416);C.skyTop.value.set(h.top).multiplyScalar(h.sky);C.skyLow.value.set(h.low).multiplyScalar(h.sky);C.glow.value.set(h.glow[0]).multiplyScalar(h.glow[1]);C.night.value=h.night
 sun.position.copy(sun.target.position).addScaledVector(C.sunWay.value,60);renderer.shadowMap.needsUpdate=true
 lamp.intensity=h.night*46;lights.bulb.emissiveIntensity=h.night*14;if(lights.tail){lights.tail.emissive.set(0xff1408);lights.tail.emissiveIntensity=[0,3,6][['afternoon','sunset','night'].indexOf(name)]}
 if(!envs[name]){let s=new T.Scene;s.add(new T.Mesh(new T.SphereGeometry(10,32,16),skyMaterial(true)));let p=new T.PMREMGenerator(renderer);envs[name]=p.fromScene(s,0,.1,100).texture;p.dispose()}
 scene.environment=envs[name];return h}
