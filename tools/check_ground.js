// Looks at the ground from straight above for the faults that show on grass and along pavements.
//
//   node tools/check_ground.js                    every square of the map, about 20 minutes; 1/3 to 3/3 does a third of it
//   node tools/check_ground.js --at 7500,4000     only the ground round this spot, in game metres; a third number is the distance.
//                                                 More spots can follow
//   node tools/check_ground.js --pictures folder  saves a picture of each fault as well
//
// Needs Playwright with Chromium. It finds
//   cracks:  a gap of a few centimetres between two surfaces with the sky showing through, seen as a dotted line
//   films:   paving that is half see-through, seen as a pale patch on the grass
//   borders: paving that stops in a straight line where two squares of the map meet
//   kerbs:   a kerb that is drawn with a part of the map it doesn't lie in, so that it is missing beside the player
// Real holes, such as docks and stairwells, have half a metre of room somewhere and don't count. It ends with exit code 1 if it finds any.
const {open_,chromium,LAUNCH}=require('./check_solid.js'),fs=require('fs'),path=require('path')
const args=process.argv.slice(2),flag=args.indexOf('--pictures'),folder=flag<0?null:args.splice(flag,2)[1]
const at=args[0]==='--at'?args.slice(1).map(q=>q.split(',').map(Number)):null,share=/^(\d+)\/(\d+)$/.exec(args[0]||'')
const WORKERS=+process.env.WORKERS||2

// ---- runs in the page
function prepareGround(){
 quality='low' // the ground is the same, and only what is near the spot has to be built
 const VIEW=140,PX=1120,M=PX/VIEW,RIM=10*M // metres and pixels of one picture; 12.5 cm a pixel. The rim only shows how holes go on
 const eye=new T.OrthographicCamera(-VIEW/2,VIEW/2,VIEW/2,-VIEW/2,1,6000),sheet=new T.WebGLRenderTarget(PX,PX,{samples:4}),dots=new Uint8Array(PX*PX*4),done=new WeakSet
 // each surface in plain colours: green for ground, in red how much of it is the paving of a yard, and in blue from a half up how
 // close the map of the town says the nearest building is
 const plain=m=>{if(done.has(m))return;done.add(m)
  let before=m.onBeforeCompile,yard=m.userData.kind===4
  // written as soon as it is known, which leaves out the work for the real colours, or at the end if the shader has other words by now
  let out=`gl_FragColor=vec4(${yard?'paved,1.,.5+.5*tm.r':'0.,1.,0.'},1.);`,mark=yard?'diffuseColor.rgb*=1.-.42*':'vec2 w=vAt.xz,p=vMapUv;'
  m.onBeforeCompile=(s,r)=>{before.call(m,s,r);s.fragmentShader=s.fragmentShader.replace(mark,out+'return;'+mark).replace('#include <dithering_fragment>',out)}
  let key=m.customProgramCacheKey();m.customProgramCacheKey=()=>key+'check';m.needsUpdate=true}
 window.groundPicture=(x,z)=>{
  let hidden=[],kept=0,look=o=>{if(!o.visible)return;let k=o.material?.userData?.kind;if(o.isMesh||o.isPoints||o.isLine||o.isSprite){if(typeof k!=='number'||!o.material.userData.shore){hidden.push(o);o.visible=false;return}plain(o.material);kept++}for(let c of [...o.children])look(c)}
  for(let o of [...S.children])look(o)
  let sky=S.background,fog=S.fog,tone=renderer.toneMapping,auto=renderer.shadowMap.autoUpdate;S.background=null;S.fog=null;renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.autoUpdate=false
  eye.position.set(x,3000,z);eye.up.set(0,0,-1);eye.lookAt(x,0,z);eye.updateMatrixWorld()
  let clear=new T.Color;renderer.getClearColor(clear);let alpha=renderer.getClearAlpha();renderer.setClearColor(0,0)
  renderer.setRenderTarget(sheet);renderer.clear();renderer.render(S,eye);renderer.readRenderTargetPixels(sheet,0,0,PX,PX,dots);renderer.setRenderTarget(null)
  renderer.setClearColor(clear,alpha);S.background=sky;S.fog=fog;renderer.toneMapping=tone;renderer.shadowMap.autoUpdate=auto;for(let o of hidden)o.visible=true
  return kept}
 const place=(i,x,z)=>[+(x-VIEW/2+(i%PX+.5)/M).toFixed(1),+(z+VIEW/2-(Math.floor(i/PX)+.5)/M).toFixed(1)]
 // the faults in the picture round x, z: [kind, metres or square metres, where the first one is]
 window.groundFaults=(x,z)=>{
  if(!groundPicture(x,z))return []
  let out=[],crack=0,where=0,film=0,spot=0
  const bare=i=>dots[4*i+1]<200,half=i=>dots[4*i+2]>100&&dots[4*i]>50&&dots[4*i]<205
  // bare spots that hang together, or nearly, are a real hole if there is half a metre of room anywhere in them: `size` is the
  // largest square that ends at a pixel, and the holes grow from there
  let size=new Uint8Array(PX*PX),hole=new Uint8Array(PX*PX),grow=[]
  for(let i=0;i<PX*PX;i++)if(bare(i)){size[i]=i<PX||!(i%PX)?1:Math.min(7,1+Math.min(size[i-1],size[i-PX],size[i-PX-1]));if(size[i]>3)for(let y=0;y<4;y++)for(let x=0;x<4;x++)hole[i-y*PX-x]=1}
  for(let i=0;i<PX*PX;i++)if(hole[i]&&!(i%PX+3<PX&&size[i+3*PX+3]===7))grow.push(i) // not from the middle of a hole
  for(let n=0;n<grow.length;n++){let c=grow[n]%PX,r=Math.floor(grow[n]/PX)
   for(let y=Math.max(0,r-3);y<=Math.min(PX-1,r+3);y++)for(let x=Math.max(0,c-3);x<=Math.min(PX-1,c+3);x++){let i=y*PX+x;if(!hole[i]&&bare(i)){hole[i]=1;grow.push(i)}}}
  for(let r=RIM;r<PX-RIM;r++)for(let c=RIM;c<PX-RIM;c++){let i=r*PX+c
   if(bare(i)){if(!hole[i]&&!crack++)where=i}
   else if(half(i)&&[4,-4,4*PX,-4*PX].every(d=>half(i+d))&&[8,-8].every(d=>half(i+d)||half(i+d*PX))){if(!film++)spot=i}}
  if(crack>8)out.push(['crack',+(crack/M).toFixed(1),place(where,x,z)])
  if(film>.5*M*M)out.push(['film',+(film/M/M).toFixed(1),place(spot,x,z)])
  // the two sides of a line between two squares
  for(let k of [0,1]){let line=Math.round([x,z][k]/500)*500,p=Math.round(k?(z+VIEW/2-line)*M:(line-x+VIEW/2)*M);if(p<8||p>PX-8)continue
   // paving can end along the line by chance: it is a fault only if the map jumps there more than it climbs on either side
   let run=0,most=0,first=0;for(let q=0;q<PX;q++){let i=k?p*PX+q:q*PX+p,d=k?PX:1,[a,b,c,e]=[-3,-1,1,3].map(n=>4*(i+n*d)),B=n=>dots[n+2]
    let odd=B(b)>100&&B(c)>100&&Math.abs(dots[b]-dots[c])>128&&Math.abs(B(b)-B(c))>2+2*Math.max(Math.abs(B(a)-B(b)),Math.abs(B(c)-B(e)));run=odd?run+1:0;if(run>most){most=run;first=b/4}}
   if(most>6*M)out.push(['border',+(most/M).toFixed(1),place(first,x,z)])}
  return out}
 window.groundShot=(x,z)=>{groundPicture(x,z);let c=document.createElement('canvas');c.width=c.height=PX;let g=c.getContext('2d'),d=g.createImageData(PX,PX);for(let r=0;r<PX;r++)for(let q=0;q<PX;q++){let a=4*(r*PX+q),b=4*((PX-1-r)*PX+q);if(dots[a+1]<200){d.data[b]=d.data[b+2]=255}else{d.data[b]=dots[a];d.data[b+1]=dots[a+2]?90:40;d.data[b+2]=60}d.data[b+3]=255}g.putImageData(d,0,0);return c.toDataURL('image/png').split(',')[1]}
 window.strayKerbs=()=>CITY.kerbs().flatMap(q=>q.paths.filter(p=>p.some(([x,z])=>Math.abs(x-q.x)>q.reach+16||Math.abs(z-q.z)>q.reach+16)).map(p=>p[0]))
 window.groundPlaces=()=>[...new Set(CITY.areas.flatMap(a=>a.tiles.map(q=>q.join())))].map(q=>q.split(',').map(v=>v*500+250)).concat([[150,250],[500,100],[900,-300],[1500,-900],[2100,-700]]) // areas share squares
 window.walkOver=async(x,z)=>{walk=true;person.set(x,0,z);let t=performance.now();do{CITY.hurry();CITY.step(x,z,.5);await new Promise(r=>setTimeout(r,2))}while((!CITY.settled(x,z)||CITY.status().jobs>0||CITY.status().waiting>0)&&performance.now()-t<120000);CITY.mustBeReady(x,z);S.updateMatrixWorld(true)}
 window.VIEW_=VIEW}

if(require.main===module)(async()=>{
 let b=await chromium.launch(LAUNCH),pages=await Promise.all(Array.from({length:at?.length===1?1:WORKERS},()=>open_(b)));for(let p of pages)await p.evaluate(prepareGround)
 let list=at||await pages[0].evaluate(()=>groundPlaces()),faults=new Map,next=0,seen=0;if(share)list=list.filter((_,i)=>i%share[2]===share[1]-1)
 let step=120,around=reach=>{let out=[];for(let d=-reach+Math.min(reach,step/2);d<reach||!out.length;d+=step)out.push(d);return out}
 await Promise.all(pages.map(async p=>{for(let q;q=list[next++];){let spots=around(at?q[2]||60:250);if(!at&&next%20===0)console.error(`${next} of ${list.length} squares, ${faults.size} faults`)
  await p.evaluate(q=>walkOver(...q),q.slice(0,2))
  for(let k of await p.evaluate(()=>strayKerbs()))faults.set('kerb '+k,['kerb',1,k])
  for(let dx of spots)for(let dz of spots){let x=q[0]+dx,z=q[1]+dz;seen++
   for(let f of await p.evaluate(q=>groundFaults(...q),[x,z])){let id=f[0]+' '+f[2].map(v=>Math.round(v/20));if(faults.has(id))continue;faults.set(id,f)
    if(folder){fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(path.join(folder,`${f[0]}_${f[2].join('_')}.png`),Buffer.from(await p.evaluate(q=>groundShot(...q),[x,z]),'base64'))}}}}}))
 const SAYS={crack:n=>`${n} m of cracks between two surfaces`,film:n=>`${n} m2 of paving is half see-through`,border:n=>`paving stops in a straight line of ${n} m at the edge of a square`,kerb:()=>'a kerb is drawn with a part of the map it does not lie in'}
 for(let [kind,n,[x,z]] of [...faults.values()].sort((a,b)=>b[1]-a[1]))console.log(`${kind} at x ${x}, z ${z}: ${SAYS[kind](n)}`)
 let errors=pages.flatMap(p=>p.errors);for(let e of errors)console.log('page error:',e)
 console.log(`${seen} pictures of the ground, ${faults.size?faults.size+' faults':'nothing found'}`)
 await b.close();process.exit(faults.size||errors.length?1:0)})()
