// Takes the things that the testing ground shows out of the game: the Golf, the player's figure and a plane tree, and Three.js.
//
//   node tools/testing_ground.js
//
// It writes testing-ground/things.js and testing-ground/three.js. Run it again when one of them has changed in the game and the
// testing ground should show the new one. Needs Playwright with Chromium.
const {open_,chromium,LAUNCH}=require('./check_solid.js'),fs=require('fs'),path=require('path'),zlib=require('zlib')
const ROOT=path.join(__dirname,'..'),OUT=path.join(ROOT,'testing-ground')

// ---- runs in the page
async function take(){
 const pictures=[],seen=new Map,raw=[];let size=0
 const picture=t=>{if(!t?.image)return -1;if(!seen.has(t)){let i=t.image,c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0);seen.set(t,pictures.push(c.toDataURL('image/webp',.88))-1)}return seen.get(t)}
 // the game gives up its own copy of a picture once the graphics card has it, so the lamps are drawn again
 const drawn=(w,h,f)=>{let c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return pictures.push(c.toDataURL('image/webp',.92))-1}
 const keep=a=>{let b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength),at=size;raw.push(b);size+=b.length;return at}
 // numbers of one kind lie together, low bytes before high ones, each as the step from the one before: that packs best
 const pack=(list,k,n,wide)=>{let out=new Uint8Array(k*n*wide),o=0;for(let c=0;c<k;c++){let from=0;for(let i=0;i<n;i++){let v=list[i*k+c],d=v-from;from=v;for(let b=0;b<wide;b++)out[o+i+b*n]=d>>8*b&255}o+=n*wide}return keep(out)}
 const shapeOf=(parts,extra)=>{ // parts: [geometry, matrix]
  let n=parts.reduce((s,[g])=>s+g.attributes.position.count,0),box=new T.Box3,v=new T.Vector3,places=new Float32Array(n*3),ways=new Int8Array(n*3),tints=new Uint8Array(n*3).fill(255),spots=new Float32Array(n*2),index=[],o=0
  for(let [g,m] of parts){let {position:P,normal:N,color:C,uv:U}=g.attributes,turn=new T.Matrix3().getNormalMatrix(m)
   let from=index.length;if(g.index)for(let i of g.index.array)index.push(i+o);else for(let i=0;i<P.count;i++)index.push(i+o)
   if(m.determinant()<0)for(let i=from;i<index.length;i+=3)[index[i],index[i+1]]=[index[i+1],index[i]] // one half of a pair, turned inside out
   for(let i=0;i<P.count;i++,o++){
    v.fromBufferAttribute(P,i).applyMatrix4(m).toArray(places,o*3);box.expandByPoint(v)
    v.fromBufferAttribute(N,i).applyMatrix3(turn).normalize().multiplyScalar(127).round().toArray(ways,o*3)
    if(C)tints.set([C.getX(i),C.getY(i),C.getZ(i)].map(c=>Math.round(255*Math.sqrt(Math.max(0,Math.min(1,c))))),o*3)
    if(U)spots.set([U.getX(i),U.getY(i)],o*2)}}
  let low=box.min.toArray(),far=box.getSize(v).toArray(),us=[1e9,1e9,-1e9,-1e9];for(let i=0;i<n*2;i++){us[i%2]=Math.min(us[i%2],spots[i]);us[2+i%2]=Math.max(us[2+i%2],spots[i])}
  return {n,count:index.length,low,far,us,index:pack(index,1,index.length,4),place:pack(places.map((q,i)=>Math.round((q-low[i%3])/(far[i%3]||1)*65535)),3,n,2),way:pack(ways,3,n,1),tint:pack(tints,3,n,1),
   spot:pack(spots.map((q,i)=>Math.round((q-us[i%2])/((us[2+i%2]-us[i%2])||1)*65535)),2,n,2),...extra?.(n)}}
 const looks=(m,name)=>({name,color:m.color.getHex(),rough:m.roughness??1,metal:m.metalness??0,see:m.transparent?m.opacity:1,cut:m.alphaTest||0,both:m.side===T.DoubleSide,map:m===tailSkin?drawn(256,96,g=>tailArea(g,false)):picture(m.map),...(m===tailSkin&&{lit:drawn(256,96,g=>tailArea(g,true))})})
 // ---- the Golf, whatever of it shows from outside, put together by material
 car.updateMatrixWorld(true);let home=car.matrixWorld.clone().invert(),by=new Map
 car.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.material===carMats.lining||o.material.isMeshBasicMaterial)return
  for(let p=o;p&&p!==car;p=p.parent)if(!p.visible)return
  if(!by.has(o.material))by.set(o.material,[]);by.get(o.material).push([o.geometry,home.clone().multiply(o.matrixWorld)])})
 const golf_=[...by].map(([m,parts])=>({...shapeOf(parts),look:looks(m,Object.keys(carMats).find(k=>carMats[k]===m)||'')}))
 // ---- the player, standing with the arms let down
 let mesh;CITY.heroLook.root.traverse(o=>{if(o.isSkinnedMesh)mesh=o})
 let g=mesh.geometry.clone(),P=g.attributes.position,N=g.attributes.normal,names=HERO_PACK.bones,B=g.attributes.skinIndex,W=g.attributes.skinWeight,J=HERO_PACK.joints
 const hang=s=>names.map((b,i)=>b.endsWith(s)&&/^(upper|elbow|fore|hand|f\d)/.test(b)?1:b==='shoulder'+s?.5:0),arms_=[['R',hang('R')],['L',hang('L')]],p=new T.Vector3,q=new T.Vector3,z=new T.Vector3(0,0,1)
 for(let [s,on] of arms_){let c=new T.Vector3(...J['shoulder'+s]),e=J['elbow'+s]||J['wrist'+s],out=Math.atan2(Math.abs(e[0]-c.x),c.y-e[1])-.16
  for(let i=0;i<P.count;i++){let w=0;for(let k=0;k<4;k++)w+=on[B.getComponent(i,k)]*W.getComponent(i,k);if(!w)continue
   let a=(c.x<0?1:-1)*out*w;P.setXYZ(i,...p.fromBufferAttribute(P,i).sub(c).applyAxisAngle(z,a).add(c));N.setXYZ(i,...q.fromBufferAttribute(N,i).applyAxisAngle(z,a))}}
 const shade=g.attributes.shade,surface=mesh.material
 const hero_={...shapeOf([[g,new T.Matrix4]],n=>({shade:pack(Array.from({length:n*2},(_,i)=>Math.round(shade.array[i]*255)),2,n,1)})),look:looks(surface,'hero'),relief:HERO_RELIEF}
 // ---- the plane tree, one metre high and as wide
 // trees.js keeps it to itself, but its bark is the only picture 128 wide, and its leaves are the next shape made
 let shapes=[...materials],bark=shapes.findIndex(([,m])=>m.map?.image?.width===128)
 const tree=['trunk','leaves'].map((k,i)=>{let [g,m]=shapes[bark+i];return {...shapeOf([[g,new T.Matrix4]]),look:looks(m,k)}})
 let all=new Uint8Array(size),o=0;for(let b of raw){all.set(b,o);o+=b.length}
 let text='';for(let i=0;i<all.length;i+=32768)text+=String.fromCharCode(...all.subarray(i,i+32768))
 return {things:{golf:golf_,hero:hero_,tree,pictures},bytes:btoa(text)}}

module.exports={take}
if(require.main===module)(async()=>{
 let b=await chromium.launch(LAUNCH),p=await open_(b)
 // the game gives up the picture of the figure's folds once it is read, so it is read here from its file
 let relief=/tex:(\[[^\]]*\])/.exec(fs.readFileSync(path.join(ROOT,'city/hero-look-data.js'),'utf8'))
 await p.evaluate(r=>window.HERO_RELIEF=r,JSON.parse(relief[1])[1])
 let {things,bytes}=await p.evaluate(take);await b.close()
 fs.mkdirSync(OUT,{recursive:true})
 fs.writeFileSync(path.join(OUT,'things.js'),`// The Golf, the player and a plane tree, taken from the game by tools/testing_ground.js\nconst THINGS=${JSON.stringify(things)}\nTHINGS.bytes='${zlib.gzipSync(Buffer.from(bytes,'base64'),{level:9}).toString('base64')}'\n`)
 let page=fs.readFileSync(path.join(ROOT,'index.html'),'utf8'),end=page.indexOf('</script>',page.indexOf('Copyright 2010-2023 Three.js Authors')),start=page.lastIndexOf('<script>',end)+8
 fs.writeFileSync(path.join(OUT,'three.js'),'/** @license Copyright 2010-2023 Three.js Authors, SPDX-License-Identifier: MIT. Release 160, as in the game */\n'+page.slice(start,end).trim()+'\n')
 for(let f of ['things.js','three.js'])console.log(f,Math.round(fs.statSync(path.join(OUT,f)).size/1024)+' KB')})()
