// Nobel Square, the statues of Jan van Riebeeck and Maria de la Quellerie, and the fountain on the Heerengracht.
// The figures are sculpted by tools/statues.py from what pictures of the real bronzes show. That file is two
// megabytes, so city/statues-data.js is only fetched when one of the places comes into view.
(()=>{
// Walking and climbing collide with triangles. The game lists its own when it starts, before this file, so what stands
// here is offered separately. The bronzes are far too fine for that and water is no floor: both are left out, as
// leaves are, and a plain turned shape stands in for each figure.
const loose=g=>{foliageSet.add(g);return g},standIns=[],others=CITY.solidSources
CITY.solidSources=(x,z)=>[...(others?.(x,z)||[]),...standIns.filter(s=>Math.hypot(s[1]-x,s[2]-z)-s[3]<62)]
const list=(v,n)=>new T.Float32BufferAttribute(v,n)
// everything stands at its own height, in world coordinates
function still(g,m,shadow=true,far=1){let o=new T.Mesh(g,m);g.computeBoundingSphere();o.boundingSphere=g.boundingSphere.clone();o.userData.still=true;o.castShadow=shadow;o.receiveShadow=true;S.add(o);sectors.push([o,far]);if(!foliageSet.has(g)){let {center:c,radius}=o.boundingSphere;standIns.push([o,c.x,c.z,radius])}return o}
function picture(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const speckle=(g,w,h,n,tones,a)=>{for(let i=0;i<n;i++){g.fillStyle=tones[i%tones.length];g.globalAlpha=a*rand();g.fillRect(rand()*w,rand()*h,1+rand()*3,1+rand()*3)}g.globalAlpha=1}

// ---------------------------------------------------------------- where they stand
const NOBEL={x:3208,z:-1047,nx:.09,nz:-.996},LAUREATES=[['luthuli','ALBERT LUTHULI'],['tutu','DESMOND TUTU'],['deklerk','F W DE KLERK'],['mandela','NELSON MANDELA']]
const FOUNDERS=[['riebeeck','JAN VAN RIEBEECK',3782,372,1.13],['maria','MARIA DE LA QUELLERIE',3798.3,386.4,1.11]],LOOK=[-.66,.751],PEDESTAL=4.25
// local grid: a to the left of someone looking the way n points, y up, b along n
const frame=(x,z,nx,nz)=>{let l=hypot(nx,nz);nx/=l;nz/=l;return {x,z,nx,nz,at:(a,b)=>[x+a*nz+b*nx,z-a*nx+b*nz]}}
const places=[]
{let f=frame(NOBEL.x,NOBEL.z,NOBEL.nx,NOBEL.nz);LAUREATES.forEach(([key],i)=>places.push([key,frame(...f.at((1.5-i)*-2.4,0),f.nx,f.nz),.05,1]))
 for(let [key,,x,z,size] of FOUNDERS)places.push([key,frame(x,z,...LOOK),PEDESTAL,size])}

for(let [,f,y0,size] of places){let g=new T.LatheGeometry([[0,0],[.44,0],[.4,.95],[.34,1.2],[.37,1.62],[.16,1.8],[.2,2],[.18,2.25],[0,2.32]].map(q=>new T.Vector2(q[0]*size,q[1]*size)),9)
 g.translate(f.x,gnd(f.x,f.z)+y0,f.z);standIns.push([{geometry:g,material:{},userData:{still:true}},f.x,f.z,1])}

// ---------------------------------------------------------------- bronze
const bronze=o=>new T.MeshStandardMaterial({vertexColors:true,metalness:.55,roughness:.46,envMapIntensity:.95,...o})
// Madiba's shirt: leaves and tendrils engraved in the metal
const vines=()=>{let t=picture(512,512,(g,w)=>{g.fillStyle='#fff';g.fillRect(0,0,w,w);g.strokeStyle=g.fillStyle='#555';g.lineCap='round'
 for(let ox of [-w,0,w])for(let oy of [-w,0,w])for(let [x,y,r] of [[90,110,.3],[340,60,2.1],[230,290,4],[450,330,5.4],[80,420,1.2],[330,460,3.1]]){
  g.save();g.translate(x+ox,y+oy);g.rotate(r);g.lineWidth=7;g.beginPath();g.moveTo(-110,20);g.bezierCurveTo(-50,-70,40,80,115,-20);g.stroke()
  for(let [a,b,q] of [[-66,-22,-1.2],[-28,6,1.1],[14,26,-.8],[56,22,.9],[96,-4,-.5]]){g.save();g.translate(a,b);g.rotate(q);g.lineWidth=5;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(26,-20,54,0);g.quadraticCurveTo(26,20,0,0);g.stroke();g.beginPath();g.moveTo(6,0);g.lineTo(44,0);g.stroke();g.restore()}
  g.restore()}});t.colorSpace=T.NoColorSpace;return t}
function cast([key,f,y0,size]){
 let [n,P,Q,I,runs]=STATUES[key],bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,p=new Int16Array(bytes(P)),q=new Int8Array(bytes(Q)),ix=new Uint16Array(bytes(I))
 let pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3),uv=new Float32Array(n*2),y=gnd(f.x,f.z)+y0,green=key==='riebeeck'?.5:key==='maria'?.22:.15
 let brown=C3(0x7d5a3a),dark=C3(0x2b2118),patina=C3(0x5f8a78),c=new T.Color()
 for(let i=0;i<n;i++){
  let [a,h,b]=[0,1,2].map(k=>p[3*i+k]/8000*size),[na,nh,nb]=[0,1,2].map(k=>q[4*i+k]/127),open=q[4*i+3]/254+.5,[x,z]=f.at(a,b)
  pos.set([x,y+h,z],3*i);nor.set([na*f.nz+nb*f.nx,nh,-na*f.nx+nb*f.nz],3*i);uv.set([a/.52,h/.52],2*i)
  // rubbed brown where it stands proud, dark in the folds, green where rain lies and runs
  let k=clamp((open-.45)/.5,0,1),wet=clamp(green*(.45+.9*Math.max(0,nh)+.5*(1-k)+.35*sin(a*23+sin(h*9)*2)),0,.8)
  c.copy(dark).lerp(brown,.12+.88*k*k).lerp(patina,wet*(.35+.65*k));col.set([c.r,c.g,c.b],3*i)}
 let g=new T.BufferGeometry();for(let [k,v,s] of [['position',pos,3],['normal',nor,3],['color',col,3],['uv',uv,2]])g.setAttribute(k,new T.BufferAttribute(v,s));g.setIndex(new T.BufferAttribute(ix,1))
 let plain=cast.plain??=bronze(),mat=plain
 if(runs?.length){let [,from,count]=runs[0],end=from+count;g.addGroup(0,from,0);g.addGroup(from,count,1);g.addGroup(end,ix.length-end,0);mat=[plain,bronze({bumpMap:vines(),bumpScale:3})]}
 still(loose(g),mat)}
let asked=false
function wake(){ // one figure at a time, so the game never waits for them
 if(asked)return;asked=true
 let s=document.createElement('script');s.src='city/statues-data.js'
 s.onload=()=>{let left=places.slice(),next=()=>{cast(left.shift());if(left.length)setTimeout(next,40)};next()}
 s.onerror=()=>{asked=false;s.remove()};document.head.append(s)}
CITY.statues=wake

// ---------------------------------------------------------------- stone
const made=()=>({p:[],n:[],u:[],i:[]})
const geometry=m=>{let g=new T.BufferGeometry();g.setAttribute('position',list(m.p,3));g.setAttribute('normal',list(m.n,3));g.setAttribute('uv',list(m.u,2));g.setIndex(m.i);return g}
function face4(m,q,n,uv){let k=m.p.length/3;for(let i=0;i<4;i++){m.p.push(...q[i]);m.n.push(...n);m.u.push(...uv[i])}m.i.push(k,k+1,k+2,k,k+2,k+3)}
// a slab or a tapered block: half sizes at the foot and at the top, metres of stone per picture
function tier(m,f,b0,y0,y1,[a0,d0],[a1,d1],per=2.1){
 let g=gnd(f.x,f.z),P=(a,y,b)=>{let [x,z]=f.at(a,b0+b);return [x,g+y,z]},D=(a,h,b)=>[a*f.nz+b*f.nx,h,-a*f.nx+b*f.nz]
 for(let [sa,sb] of [[0,1],[1,0],[0,-1],[-1,0]]){
  let w0=sb?a0:d0,w1=sb?a1:d1,o0=sb?d0:a0,o1=sb?d1:a1,q=(t,y,o)=>P(sa*o+sb*t,y,sb*o-sa*t),l=(o0-o1)/(y1-y0),k=1/hypot(1,l),s=(sa*1.7+sb*.6)
  face4(m,[q(-w0,y0,o0),q(w0,y0,o0),q(w1,y1,o1),q(-w1,y1,o1)],D(sa*k,l*k,sb*k),[[s-w0/per,y0/per],[s+w0/per,y0/per],[s+w1/per,y1/per],[s-w1/per,y1/per]])}
 face4(m,[P(-a1,y1,d1),P(a1,y1,d1),P(a1,y1,-d1),P(-a1,y1,-d1)],[0,1,0],[[-a1/per,-d1/per],[a1/per,-d1/per],[a1/per,d1/per],[-a1/per,d1/per]])}
function engraved(f,b,y,w,h,text,flat,style){ // a plate with a name on it, standing or lying
 let tex=picture(1024,Math.round(1024*h/w/8)*8,(g,W,H)=>{g.fillStyle=style.ground;g.fillRect(0,0,W,H);speckle(g,W,H,5000,style.specks,.35);g.fillStyle=style.ink;g.textAlign='center';g.textBaseline='middle'
  let s=H*.34;do{g.font=`600 ${s}px Georgia, serif`;s*=.94}while(g.measureText(text).width>W*.88);g.fillText(text,W/2,H/2)}),m=made(),k=gnd(f.x,f.z)+y
 let P=(a,t)=>{let [x,z]=f.at(a,b+(flat?-t:0));return [x,k+(flat?0:t),z]}
 face4(m,[P(-w/2,-h/2),P(w/2,-h/2),P(w/2,h/2),P(-w/2,h/2)],flat?[0,1,0]:[f.nx,0,f.nz],[[0,0],[1,0],[1,1],[0,1]])
 return still(geometry(m),new T.MeshStandardMaterial({map:tex,roughness:flat?.8:.45,metalness:flat?0:.35,envMapIntensity:.6}),false,.35)}

const solids=(f,b,a,d)=>{let c=[[-a,b-d],[a,b-d],[a,b+d],[-a,b+d]].map(q=>f.at(...q));c.forEach((q,i)=>solid(...q,...c[(i+1)%4],0))}
{ // Nobel Square: pale flagstones, a low step behind the four, and each name in the stone at their feet
 let f=frame(NOBEL.x,NOBEL.z,NOBEL.nx,NOBEL.nz)
 let flags=new T.MeshStandardMaterial({roughness:.88,envMapIntensity:.45,map:picture(512,512,(g,w)=>{g.fillStyle='#8f897c';g.fillRect(0,0,w,w)
  for(let r=0;r<4;r++)for(let i=0;i<3;i++){let k=.94+.12*rand(),x=(i*w/3+(r%2)*w/6)%w;g.fillStyle=`rgb(${198*k},${190*k},${172*k})`;for(let o of [0,-w])g.fillRect(x+o+1.5,r*w/4+1.5,w/3-3,w/4-3)}speckle(g,w,w,9000,['#fff','#7d776a','#a59c86'],.22)})})
 let m=made();tier(m,f,.9,-.3,.05,[6.4,3.3],[6.4,3.3],2.4);tier(m,f,-1.75,-.3,.42,[6.4,.55],[6.4,.55],2.4);still(geometry(m),flags).onBeforeRender=wake
 solids(f,-1.75,6.4,.55)
 LAUREATES.forEach(([,name],i)=>{let g=frame(...f.at((1.5-i)*-2.4,0),f.nx,f.nz);engraved(g,1.15,.062,1.7,.42,name,true,{ground:'#a9a291',specks:['#fff','#6e685c'],ink:'#1d1a15'});solid(g.x,g.z,g.x,g.z,.42,false)})
 atlasPins.push([NOBEL.x,NOBEL.z,'Nobel Square'])}
{ // the two pedestals of Cape granite
 let granite=new T.MeshStandardMaterial({roughness:.82,envMapIntensity:.5,map:picture(1024,1024,(g,w)=>{let ch=w/5 // courses of .42 m
  g.fillStyle='#6d675c';g.fillRect(0,0,w,w)
  for(let r=0;r<5;r++){let cuts=[0,.36,.71].map(v=>(v+(r%2)*.19+rand()*.04)*w);cuts.forEach((x,i)=>{let l=(cuts[i+1]??cuts[0]+w)-x,k=.86+rand()*.26;g.fillStyle=`rgb(${168*k},${159*k},${142*k})`;for(let o of [0,-w])g.fillRect(x+o+3,r*ch+3,l-6,ch-6)})}
  speckle(g,w,w,26000,['#efe9dc','#4b463d','#b79f7e','#8b857a'],.5)})})
 let brick=new T.MeshStandardMaterial({roughness:.92,envMapIntensity:.4,map:picture(256,256,bricks)}),m=made(),base=made()
 for(let [,name,x,z] of FOUNDERS){let f=frame(x,z,...LOOK)
  tier(base,f,0,-.3,.055,[3.9,3.9],[3.9,3.9],1.6)
  tier(m,f,0,0,.3,[1.8,1.8],[1.78,1.78]);tier(m,f,0,.3,.58,[1.52,1.52],[1.5,1.5]);tier(m,f,0,.58,3.72,[1.27,1.27],[.98,.98]);tier(m,f,0,3.72,3.96,[1.1,1.1],[1.12,1.12]);tier(m,f,0,3.96,PEDESTAL,[1,1],[.94,.94])
  let lean=y=>1.27-(y-.58)/3.14*.29;tier(m,f,lean(2)-.04,1.62,2.38,[.66,.09],[.66,.06],9);engraved(f,lean(2)+.052,2,1.2,.62,name,false,{ground:'#2f2a24',specks:['#5a5043','#1a1714'],ink:'#cbb98f'})
  solids(f,0,1.8,1.8);atlasPins.push([x,z,name.replace(/\b(\w)(\w*)/g,(_,a,b)=>/^(VAN|DE|LA)$/.test(a+b)?(a+b).toLowerCase():a+b.toLowerCase())])}
 still(geometry(m),granite).onBeforeRender=wake;still(geometry(base),brick,false)}
function bricks(g,w){g.fillStyle='#5c4a3e';g.fillRect(0,0,w,w);for(let r=0;r<16;r++)for(let i=-1;i<8;i++){let k=.85+rand()*.3;g.fillStyle=`rgb(${138*k},${116*k},${96*k})`;g.fillRect(i*w/8+(r%2)*w/16+1,r*w/16+1,w/8-2,w/16-2)}}

// ---------------------------------------------------------------- the fountain in the circle
// The outline of the pools is the one on the map: a wide round pool, a lower one joined to its west side, and a small basin.
const POOL=[3759.7,420.2,15,.62],LOWER=[3741.4,418,8.6,.36],BASIN=[3735,423.6,3.3,.5],BOWL=[3742.6,415.6,2.1,.72],CIRCLE=[3756.3,420.6,27.4]
const flow={value:0};let last=null
const tick=()=>{let t=townUniform.clockT.value;if(t===last)return;if(last!==null&&!paused)flow.value+=clamp(t-last,0,.1);last=t}
{
 let ground=Math.max(...[[3735,424],[3745,418],[3760,420]].map(q=>gnd(...q)))
 let near=(x,z,[X,Z,r])=>hypot(x-X,z-Z)<r
 // stone rims, turned on a lathe and left open where another pool cuts in
 let stone=new T.MeshStandardMaterial({color:0xc9c3b4,roughness:.8,envMapIntensity:.5}),rim=([X,Z,r,h],cuts,w=.5)=>{
  let m=made(),n=Math.max(56,Math.round(r*7)),top=h+.16,shape=[[r+w,-.5,1,0],[r+w,top-.06,1,0],[r+w-.06,top,0,1],[r+.05,top,0,1],[r,top-.05,-1,0],[r,h-.5,-1,0]]
  for(let i=0;i<n;i++){let [a,b]=[i,i+1].map(k=>k/n*2*PI),mid=(a+b)/2;if(cuts.some(c=>near(X+(r+w/2)*sin(mid),Z+(r+w/2)*cos(mid),c)))continue
   for(let k=0;k<5;k++){let [p,q]=[shape[k],shape[k+1]],V=(s,t)=>[X+s[0]*sin(t),ground+s[1],Z+s[0]*cos(t)],nx=k===2||k===1||k===3?0:k===4?-1:1,ny=nx?0:1
    face4(m,[V(p,a),V(p,b),V(q,b),V(q,a)],[nx*sin(mid),ny,nx*cos(mid)],[[0,0],[1,0],[1,1],[0,1]])}}
  return still(geometry(m),stone)}
 rim(POOL,[]);rim(LOWER,[[POOL[0],POOL[1],POOL[2]+.5],[BASIN[0],BASIN[1],BASIN[2]+.4]]);rim(BASIN,[],.42);rim(BOWL,[],.3);rim([POOL[0],POOL[1],1.5,.7],[],.32).material=new T.MeshStandardMaterial({color:0xe9e7e0,roughness:.6})
 // the paved walk around, over the outline that the map paints
 let walk=new T.MeshStandardMaterial({roughness:.92,envMapIntensity:.4,map:picture(256,256,bricks)})
 for(let [i,[X,Z,r]] of [[POOL[0],POOL[1],18],[LOWER[0],LOWER[1],11.3],[BASIN[0],BASIN[1],5.9]].entries()){let g=new T.CircleGeometry(r,64);g.rotateX(-PI/2);g.translate(X,ground+.05+i*.004,Z);let p=g.attributes.position,u=g.attributes.uv;for(let k=0;k<p.count;k++)u.setXY(k,p.getX(k)/1.6,p.getZ(k)/1.6);still(g,walk,false)}
 // water: rings run out from every jet, and it turns white where the spray lands
 const JETS=[[POOL[0],POOL[1],5.2],[BOWL[0],BOWL[1],1.1],[BASIN[0],BASIN[1],2.3]]
 let sheet=new T.MeshStandardMaterial({color:0x17413f,roughness:.16,metalness:.05,envMapIntensity:.7})
 sheet.onBeforeCompile=s=>{s.uniforms.flow=flow;s.uniforms.jets={value:JETS.map(q=>new T.Vector3(...q))}
  s.vertexShader='varying vec2 vPool;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vPool=position.xz;')
  s.fragmentShader='varying vec2 vPool;uniform float flow;uniform vec3 jets[3];\nfloat hashP(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}\nfloat noiseP(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hashP(i),hashP(i+vec2(1,0)),f.x),mix(hashP(i+vec2(0,1)),hashP(i+1.),f.x),f.y);}\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
 vec2 slope=vec2(0.);float foam=0.;
 for(int i=0;i<3;i++){vec2 d=vPool-jets[i].xy;float r=length(d)+.001,R=jets[i].z,k=exp(-r/(R*1.7));slope+=d/r*k*(sin(r*5.2-flow*7.)*.10+sin(r*9.1-flow*10.3+noiseP(vPool*.8)*5.)*.07);foam+=smoothstep(R*1.15,R*.25,r+R*.7*(noiseP(vPool*2.6+vec2(flow*.9,-flow*.7))-.5));}
 slope+=.05*vec2(noiseP(vPool*1.7+flow*.8)-.5,noiseP(vPool*1.7-flow*.7+9.)-.5);foam=clamp(foam,0.,1.)*(.35+.65*noiseP(vPool*6.+vec2(-flow*1.7,flow*2.1)));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.92,.93),foam*.75);`)
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize((viewMatrix*vec4(normalize(vec3(-slope.x,1.,-slope.y)),0.)).xyz);')}
 for(let [X,Z,r,h] of [POOL,LOWER,BASIN,BOWL]){let g=new T.CircleGeometry(r+.02,64);g.rotateX(-PI/2);g.translate(X,ground+h,Z);still(loose(g),sheet,false).onBeforeRender=tick}
 // the jets are thousands of drops, each on its own throw
 let P=[],V=[],K=[],drop=(x,y,z,vx,vy,vz,size,fall)=>{P.push(x,y,z);V.push(vx,vy,vz);K.push(rand(),size,(vy+Math.sqrt(vy*vy+2*9.81*fall))/9.81)}
 let round=()=>{let a=rand()*2*PI;return [sin(a),cos(a),Math.sqrt(rand())]}
 for(let i=0;i<3000;i++){let [s,c,r]=round(),v=12.6*(1-.16*rand()*rand()),w=.12+.95*r*r;drop(POOL[0]+s*.1,ground+.7,POOL[1]+c*.1,s*w,v,c*w,.2+.2*rand(),.1)}
 for(let i=0;i<900;i++){let a=(i%30)/30*2*PI,w=1.5+.1*rand();drop(BASIN[0]+sin(a)*.8,ground+.5,BASIN[1]+cos(a)*.8,sin(a)*w,5.1+.2*rand(),cos(a)*w,.09+.07*rand(),0)}
 for(let i=0;i<350;i++){let [s,c,r]=round();drop(BOWL[0],ground+.75,BOWL[1],s*.45*r,5.4-.6*rand(),c*.45*r,.1+.08*rand(),0)}
 let g=new T.BufferGeometry();g.setAttribute('position',list(P,3));g.setAttribute('throwV',list(V,3));g.setAttribute('drop',list(K,3));g.boundingSphere=new T.Sphere(new T.Vector3(3749,ground+4,420),24)
 let mist=picture(64,64,(q,w)=>{let r=q.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.6)');r.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=r;q.fillRect(0,0,w,w)})
 let spray=new T.PointsMaterial({map:mist,color:0xffffff,transparent:true,opacity:.5,depthWrite:false,size:1})
 spray.onBeforeCompile=s=>{s.uniforms.flow=flow
  s.vertexShader='attribute vec3 throwV;attribute vec3 drop;uniform float flow;varying float thin;\n'+s.vertexShader
   .replace('#include <begin_vertex>','float age=fract(flow/drop.z+drop.x)*drop.z;vec3 transformed=position+throwV*age-vec3(0.,4.905*age*age,0.);thin=1.-.55*age/drop.z;')
   .replace('gl_PointSize = size;','gl_PointSize = drop.y*(1.+.9*age/drop.z);')
  s.fragmentShader='varying float thin;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.a*=thin;')}
 let o=new T.Points(g,spray);o.boundingSphere=g.boundingSphere;o.userData.still=true;o.renderOrder=3
 o.onBeforeRender=()=>{tick();spray.color.setScalar(clamp(S.backgroundIntensity,.05,1)*.95)};S.add(o)
 for(let [X,Z,r] of [POOL,LOWER,BASIN]){let n=Math.ceil(r*1.6);for(let i=0;i<n;i++){let [a,b]=[i,i+1].map(k=>k/n*2*PI),e=r+.25;solid(X+e*sin(a),Z+e*cos(a),X+e*sin(b),Z+e*cos(b),.25)}}
 atlasPins.push([POOL[0],POOL[1],'Adderley Street Fountain'])}

// ---------------------------------------------------------------- what the map has around them
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 let far=(x,z,X,Z,r)=>hypot(x-X,z-Z)>r
 if(area==='waterfront'&&data.trees)data.trees=data.trees.filter(([x,z])=>{let b=(x-NOBEL.x)*NOBEL.nx+(z-NOBEL.z)*NOBEL.nz,a=(x-NOBEL.x)*NOBEL.nz-(z-NOBEL.z)*NOBEL.nx;return Math.abs(a)>7.6||b<-3||b>13})
 if(area!=='bowl'||i!==7||j!==0||data.fountain)return;data.fountain=true
 for(let k of ['trees','lamps','things'])if(data[k])data[k]=data[k].filter(([x,z])=>FOUNDERS.every(q=>far(x,z,q[2],q[3],5))&&(k!=='trees'||far(x,z,...CIRCLE)))
 // lawn instead of bare ground inside the circle
 let [v,ix]=data.ground[8],[V,IX]=data.ground[7],keep=[],green=[],nv=Array.from(V),ni=Array.from(IX)
 for(let k=0;k<ix.length;k+=3){let t=[ix[k],ix[k+1],ix[k+2]];(t.every(q=>!far(v[2*q]/10,v[2*q+1]/10,CIRCLE[0],CIRCLE[1],CIRCLE[2]+7))?green:keep).push(...t)}
 for(let q of green){ni.push(nv.length/2);nv.push(v[2*q],v[2*q+1])}
 data.ground[8]=[v,keep];data.ground[7]=[nv,ni]
 // tall palms in groups, and flower beds beside the walk
 let palms=[[3763.4,398.6,17],[3759.2,399.8,15],[3767,400.2,14],[3755.6,401,16],[3761.2,396.4,13],[3750.4,441.2,16],[3754.6,442.6,14],[3747.4,438.6,15],[3758.4,441.4,17],[3777.6,432.4,15],[3779,428.2,17],[3780.2,412,16],[3778.4,408.2,14],[3733.6,410.2,15],[3736.8,406.6,17]]
 let bed=(X,Z,r,a0,a1)=>{for(let a=a0;a<a1;a+=.62/r)for(let e of [0,.7]){let q=a+hash(a,e)*.02,k=hash(a*9,e),x=X+(r+e)*sin(q),z=Z+(r+e)*cos(q);shape(k>.66?bloom:shrub,new T.Color().setScalar(.85+.3*k),x,.24,z,.75+.3*k,.55+.2*k,.75+.3*k,0,k*6)}}
 ;(data.local??=[]).push([3757,421,28,()=>{for(let p of palms)fanPalm(...p)}],[3760,420,20,()=>{bed(POOL[0],POOL[1],18.5,-.75,.75);bed(POOL[0],POOL[1],18.5,2.2,3.9);bed(POOL[0],POOL[1],18.5,1.1,1.7)}])})
})()
