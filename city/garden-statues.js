// The statues of the Company's Garden and Parliament: Rhodes, both statues of Smuts, Queen
// Victoria, Botha on his horse, Grey, Lukin and the group on the war memorial.
// tools/garden_statues.py sculpts them after what photographs show and writes city/garden-statues-data.js. That file
// is only fetched when one comes near the garden. Each statue has a full shape for close by and a plain one for a
// distance, and the plain one is also what people climb on.
(()=>{
const G=CITY.gardenGrid,dir=(a,b)=>{let l=Math.hypot(a,b)*Math.hypot(G.ux,G.uz);return [(a*G.ux-b*G.uz)/l,(a*G.uz+b*G.ux)/l]}
const BRONZE='bronze',GRANITE='granite',SANDSTONE='sandstone',MARBLE='marble'
// name, place on the garden's grid, the way it faces there, height of its foot over the ground, metres to a unit of 100, material
const at=(x,z)=>G.back(x,z)
const pool=CITY.gardenGround.ponds.map(p=>at(...p.reduce(([x,z],q)=>[x+q[0]/p.length,z+q[1]/p.length],[0,0]))).find(([a,b])=>b>20&&b<60&&a<-280) // the long one across the avenue
const PLACES=[
 ['cherub',...pool,[0,-1],1.2,1.05,BRONZE],['lion',-199,42.02,[0,-1],1.3,1,BRONZE],
 ['rhodes_base',-84,-53.5,[1,0],0,1.03,SANDSTONE],['rhodes',-84,-53.5,[1,0],2.29,1.06,BRONZE],
 ['smuts_base',...at(3246,1004),[0,-1],0,1,GRANITE],['smuts',...at(3246,1004),[0,-1],2.03,1.02,BRONZE],
 ['victoria_base',...at(3251,1040),[1,0],0,1,GRANITE],['victoria',...at(3251,1040),[1,0],2.49,1.08,MARBLE],
 ['smuts_gallery',-299,72,[.42,-1],2.3,1.02,BRONZE],
 ['grey_base',70.5,-53.5,[-1,0],0,1,GRANITE],['grey',70.5,-53.5,[-1,0],2.36,1,MARBLE],['lukin_base',-300.5,-88,[0,-1],0,1,GRANITE],['lukin',-300.5,-88,[0,-1],2.4,1.03,BRONZE],
 ['dioscuri',-299,-54,[-1,0],8.05,.8,BRONZE],
 ['botha_base',...at(3176,1304),[-1,0],0,1.02,GRANITE],['botha',...at(3176,1304),[-1,0],3.38,1.05,BRONZE]]
const WORDS=[ // statue, from the middle: to its left, up, to the front; which way the words look, size, lines
 ['rhodes_base',0,1.53,.9,0,.76,.84,['CECIL JOHN','*RHODES','1853-1902','YOVR HINTERLAND','IS THERE'],'#5a4630',-.13],
 ['smuts_base',-.15,1.52,1.04,0,.72,.42,['J.C.SMUTS','1870 - 1950'],'#9fa58c',0,'#25261f'],
 ['victoria_base',0,2.19,.655,0,1.0,.24,['VICTORIA R I','1837 - 1900'],'#e9e6dc',-.17],
 ['botha_base',.86,2.1,-.12,1,1.9,1.3,['*LOVIS BOTHA','FARMER','WARRIOR','STATESMAN'],'#34332e',-.03],['botha_base',-.86,2.1,-.12,-1,1.9,1.3,['*LOVIS BOTHA','FARMER','WARRIOR','STATESMAN'],'#34332e',-.03]]

const NEAR=()=>quality==='low'?26:48
const TONES={bronze:[0x181a13,0x6b5839,0x7f957f],granite:[0x35332e,0xa39e93,0xb3aea2],sandstone:[0x4a3521,0xcda878,0xd9bd92],marble:[0x7d786d,0xd3cec2,0xdedacf]}
// the grain of the stone: crystals in granite, fine sand and rust in sandstone, hardly anything in marble
function grit(k){let c=document.createElement('canvas');c.width=c.height=512;let g=c.getContext('2d'),[n,dark,rust]={granite:[52000,.3,0],sandstone:[30000,.2,.3],marble:[5000,.06,0]}[k];g.fillStyle='#fff';g.fillRect(0,0,512,512)
 let seed=7,rnd=()=>(seed=seed*16807%2147483647)/2147483647
 for(let i=0;i<60;i++){g.globalAlpha=.1;g.fillStyle=rust?(i%2?'#b5763a':'#8d7a5a'):'#777';let x=rnd()*512,y=rnd()*512,q=20+rnd()*70;for(let ox of [-512,0,512])for(let oy of [-512,0,512]){g.beginPath();g.ellipse(x+ox,y+oy,q,q*.45,rnd()*.2,0,7);g.fill()}}
 for(let i=0;i<n;i++){let v=rnd();g.globalAlpha=dark*(.3+.7*rnd());g.fillStyle=v<.45?'#2b2926':v<.8?'#fff':rust?'#a8703a':'#8d8478';let q=1+rnd()*2.4;g.fillRect(rnd()*512,rnd()*512,q,q)}
 let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const mats={},mat=k=>mats[k]??=new T.MeshStandardMaterial(k===BRONZE?{vertexColors:true,metalness:.35,roughness:.52,envMapIntensity:.8}:{vertexColors:true,map:grit(k),metalness:0,roughness:k===MARBLE?.55:.92,envMapIntensity:.45})
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
function* shapeOf([n,P,Q,I,per],size,kind,[nx,nz],key){
 let p=new Int16Array(bytes(P)),q=new Int8Array(bytes(Q)),pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3),c=new T.Color(),[dark,mid,pale]=TONES[kind].map(v=>new T.Color(v)),green=key==='rhodes'||key==='smuts_gallery'?.55:key==='botha'?.1:.42
 for(let i=0;i<n;i++){
  if(i%400===399)yield
  let [s,h,t]=[0,1,2].map(k=>p[3*i+k]/per/100*size),[ns,nh,nt]=[0,1,2].map(k=>q[4*i+k]/127),open=q[4*i+3]/254+.5,j=3*i,k=Math.max(0,Math.min(1,(open-.42)/.5))
  pos.set([s*nz+t*nx,h,-s*nx+t*nz],j);nor.set([ns*nz+nt*nx,nh,-ns*nx+nt*nz],j)
  if(kind===BRONZE){ // brown where it is rubbed, green where rain lies and runs down, nearly black in the folds
   let run=.5+.5*Math.sin((s*1.3+t)*31+Math.sin(h*7+s*9)*1.7),wet=Math.max(0,Math.min(.9,green*(.35+.75*Math.max(0,nh)+.55*run*(nh<.5?1:.4))))
   c.copy(dark).lerp(mid,.18+.7*k*k).lerp(pale,wet*(.3+.7*k));if(key==='botha')c.multiplyScalar(.6)}
  else{let grain=.5+.5*Math.sin(s*47+Math.sin(h*61)*2)*Math.sin(t*53+h*39);c.copy(dark).lerp(mid,.25+.75*k).lerp(pale,.5*k*grain).multiplyScalar(.93+.1*Math.sin(s*3.1+h*2.3+t*2.7))}
  col.set([c.r,c.g,c.b],j)}
 let g=new T.BufferGeometry();for(let [k,v] of [['position',pos],['normal',nor],['color',col]])g.setAttribute(k,new T.BufferAttribute(v,3))
 if(kind!==BRONZE){let uv=new Float32Array(n*2);for(let i=0;i<n;i++){let [x,y,z]=[0,1,2].map(k=>pos[3*i+k]);uv.set([(x*nz-z*nx+(x*nx+z*nz)*.83)/.9,(y+(x*nx+z*nz)*.21)/.9],2*i)}g.setAttribute('uv',new T.BufferAttribute(uv,2))}
 g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(I)),1));g.computeBoundingSphere();return g}

const climbed=[],others=CITY.solidSources
CITY.solidSources=(x,z)=>[...(others?.(x,z)||[]),...climbed.filter(s=>Math.hypot(s[1]-x,s[2]-z)-s[3]<62)]
function* stand([key,a,b,way,up,size,kind]){
 let two=GARDEN_STATUES[key];if(!two)return
 let [x,z]=G.at(a,b),y=gnd(x,z)+up,n=dir(...way),lod=new T.LOD(),m=mat(kind)
 let parts=[];for(let d of two){let o=new T.Mesh(yield* shapeOf(d,size,kind,n,key),m);o.castShadow=o.receiveShadow=true;foliageSet.add(o.geometry);parts.push(o);yield}
 lod.addLevel(parts[0],0);lod.addLevel(parts[1],NEAR(),.06);lod.position.set(x,y,z);lod.userData.solid=false;lod.updateMatrixWorld(true)
 let s=parts[0].geometry.boundingSphere.clone();s.center.add(lod.position);lod.boundingSphere=s;S.add(lod);sectors.push([lod,1])
 let g=parts[1].geometry.clone();g.translate(x,y,z);climbed.push([{geometry:g,material:{},userData:{still:true}},s.center.x,s.center.z,s.radius])}
function inscribe([key,s,h,t,side,w,tall,lines,ink,lean=0,ground]){
 let [,a,b,way]=PLACES.find(p=>p[0]===key),[x,z]=G.at(a,b),[nx,nz]=dir(...way),y=gnd(x,z)+h,W=1024,H=Math.round(W*tall/w),c=document.createElement('canvas');c.width=W;c.height=H;let g=c.getContext('2d')
 if(ground){g.fillStyle=ground;g.fillRect(0,0,W,H);g.strokeStyle='#5b5f4d';g.lineWidth=16;g.strokeRect(8,8,W-16,H-16)}
 g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle';let sizes=lines.map(l=>l[0]==='*'?1.35:1),sum=sizes.reduce((p,q)=>p+q,0),y0=0
 let unitH=H*.92/sum,px=unitH*.84;for(let i=0;i<lines.length;i++){let l=lines[i].replace('*','');g.font=`${px*sizes[i]}px "Gill Sans","Optima",Candara,sans-serif`;px=Math.min(px,px*W*.9/g.measureText(l).width)}
 lines.forEach((l,i)=>{g.font=`${px*sizes[i]}px "Gill Sans","Optima",Candara,sans-serif`;g.fillText(l.replace('*',''),W/2,H*.04+(y0+sizes[i]/2)*unitH);y0+=sizes[i]})
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 let o=new T.Mesh(new T.PlaneGeometry(w,tall),new T.MeshStandardMaterial({map:tex,transparent:!ground,depthWrite:!!ground,roughness:.8,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})),[fx,fz]=side?[nz*side,-nx*side]:[nx,nz]
 o.position.set(x+s*nz+t*nx,y,z-s*nx+t*nz);o.rotation.order='YXZ';o.rotation.set(lean,Math.atan2(fx,fz),0);o.updateMatrixWorld();o.userData.solid=false;o.frustumCulled=false;o.boundingSphere=new T.Sphere(o.position.clone(),w);S.add(o);sectors.push([o,.2])}
let asked=false
CITY.gardenBronzes=()=>{ // a few milliseconds at a time, so the game never waits for them
 if(asked)return;asked=true
 let s=document.createElement('script');s.src='city/garden-statues-data.js'
 s.onload=()=>{let all=function*(){for(let p of PLACES){yield* stand(p);yield}for(let w of WORDS){inscribe(w);yield}}(),next=()=>{let end=performance.now()+4,done;do done=all.next().done;while(!done&&performance.now()<end);if(!done)setTimeout(next,30)};next()}
 s.onerror=()=>{asked=false;s.remove()};document.head.append(s)}
// fetched when a part of the garden is laid out
let laid=CITY.local||[];CITY.local=laid;laid.push((area,i,j)=>{if(area==='bowl'&&i>=5&&i<=6&&j>=1&&j<=3)CITY.gardenBronzes()})
})()
