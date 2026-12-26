// The city from above, under the map on M: what paintAtlas() in index.html draws on.
// The pictures are taken in the game by tools/aerial.js. The whole island is the one that the start screen has too, and two
// finer kinds are cut into squares that are fetched as they come into sight. What was built after they were taken is drawn
// over them, so that a new area is on the map even before the pictures are taken again.
CITY.photoMap=(()=>{
const {city:[BOX],levels,built}=CITY.aerial,SEA='#296f80',SIDE=500
const FROM={mid:7,fine:CITY.small?1.7:3} // metres to a pixel of the screen from which each kind is wanted
const ROOM=CITY.small?16:70 // squares kept in memory, 2.4 MB each
const FADE=250,GLOW=300 // milliseconds for a picture to appear, and for a suburb to light up
const there=Object.fromEntries(Object.entries(levels).map(([n,q])=>[n,new Set(q[2].split(' '))])),stood=new Set(built.split(' '))
let whole=null,broken=false,frame=0
const squares=new Map()
function fetch_(file){
 let o={img:new Image,at:0,seen:0};o.img.src=`city/aerial/${file}.webp`
 o.img.decode().then(()=>{o.at=performance.now();queueAtlas()},()=>{
  if(o===whole){broken=true;queueAtlas()} // the plain map, until the map is opened again
  else setTimeout(()=>{if(squares.get(file)===o){squares.delete(file);queueAtlas()}},4000)});return o}
const open=()=>{if(broken)whole=null,broken=false;whole??=fetch_('city')}
const forget=(file,o)=>{o.img.src='';squares.delete(file)}
// an iPhone needs its memory for the game
const close=()=>{if(!CITY.small)return;for(let q of [...squares])forget(...q);if(streets)streets.width=streets.height=0}
const grown=(at,over)=>clamp((performance.now()-at)/over,0,1)

// streets and rivers that are not on the pictures yet
let late=null,rivers=null,streets=null
const isLate=(x,z)=>{let i=Math.floor(x/SIDE),j=Math.floor(z/SIDE);return !stood.has(i+'_'+j)&&added.has(i+'_'+j)}
const added=new Set(CITY.areas.flatMap(a=>a.tiles.map(([i,j])=>i+'_'+j)))
function lateLines(lines){
 let path=new Path2D(),on=false
 if([...added].some(q=>!stood.has(q)))for(let p of lines)p.forEach((q,i)=>{let now=i>0&&(isLate(...q)||isLate(...p[i-1]));if(now)on?path.lineTo(...q):(path.moveTo(...p[i-1]),path.lineTo(...q));on=now})
 return path}

const lights=new Map(),shapes=new Map() // suburbs that are lit, from 0 to 1, and their outlines
let last=0
function glow(g,k){
 let now=performance.now(),step=Math.min(50,now-last)/GLOW;last=now
 let lit=new Set([atlasPick,atlasOver].filter(p=>p?.[5]&&!/^fly/.test(p[3])).map(p=>p[2]));for(let n of lit)if(!lights.has(n))lights.set(n,0)
 for(let [name,was] of lights){
  let is=clamp(was+(lit.has(name)?step:-step),0,1);is||lit.has(name)?lights.set(name,is):lights.delete(name);if(is!==(lit.has(name)?1:0))queueAtlas()
  let shape=shapes.get(name);if(!shape){shape=new Path2D();for(let {p} of CITY.suburbs.find(q=>q[0]===name)?.[1]||[]){p.forEach((q,i)=>i?shape.lineTo(...q):shape.moveTo(...q));shape.closePath()}shapes.set(name,shape)}
  // close to, only the outline stays, so that the streets can be seen
  g.globalAlpha=is*.28*clamp(1.4-k*2,.12,1);g.fillStyle='#fff';g.fill(shape);g.globalAlpha=is;g.strokeStyle='#fff';g.lineWidth=2/k;g.stroke(shape);g.globalAlpha=1}}

function paint(g,W,H,ratio,shape){
 let {x,z,k}=atlasView,now=performance.now(),scale=k*ratio;frame++
 // whole pixels, so that no seam shows between two squares
 let u=v=>Math.round((v-x)*scale+W*ratio/2),v=q=>Math.round((q-z)*scale+H*ratio/2)
 // a square has a rim that lies under the ones next to it, or else a line would show where two of them meet, close to
 let put=(o,[a,b,c,d],rim=0)=>{
  let t=o.at?grown(o.at,FADE):0;if(t<1&&o.at)queueAtlas();if(!t)return
  let U=u(a),V=v(b),w=u(c)-U,h=v(d)-V,e=rim*scale
  g.save();g.globalAlpha=t;if(rim){g.beginPath();g.rect(U,V,w,h);g.clip()}
  g.drawImage(o.img,U-e,V-e,w+2*e,h+2*e);g.restore()}
 g.setTransform(1,0,0,1,0,0);g.fillStyle=SEA;g.fillRect(0,0,W*ratio,H*ratio);g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 // until the picture is there
 if(!whole.at||grown(whole.at,FADE)<1){g.save();g.setTransform(scale,0,0,scale,W*ratio/2-x*scale,H*ratio/2-z*scale);g.fillStyle='#565d3a';g.fill(CITY.landPath());g.restore()}
 put(whole,BOX)
 for(let [name,[rim,side]] of Object.entries(levels)){
  if(1/scale>FROM[name])continue
  for(let i=Math.floor((x-W/2/k)/side);i*side<x+W/2/k;i++)for(let j=Math.floor((z-H/2/k)/side);j*side<z+H/2/k;j++){
   let id=i+'_'+j;if(!there[name].has(id))continue
   let file=name+'/'+id,o=squares.get(file);if(!o)squares.set(file,o=fetch_(file));o.seen=frame
   put(o,[i*side,j*side,(i+1)*side,(j+1)*side],rim)}}
 // they end in the open sea, without an edge
 let [X0,Z0,X1,Z1]=BOX.map((q,i)=>i%2?v(q):u(q))
 for(let [ax,az,bx,bz,...area] of [[X0,0,X0+1500*scale,0,X0-1,Z0-1,1500*scale,Z1-Z0+2],[X1,0,X1-1500*scale,0,X1-1500*scale+1,Z0-1,1500*scale,Z1-Z0+2],[0,Z0,0,Z0+1500*scale,X0-1,Z0-1,X1-X0+2,1500*scale],[0,Z1,0,Z1-60*scale,X0-1,Z1-60*scale+1,X1-X0+2,60*scale]]){
  let f=g.createLinearGradient(ax,az,bx,bz);f.addColorStop(0,SEA);f.addColorStop(1,SEA+'00');g.fillStyle=f;g.fillRect(...area)}
 // the ones out of sight longest go first
 if(squares.size>ROOM)for(let [file,o] of [...squares].filter(q=>q[1].seen<frame).sort((p,q)=>p[1].seen-q[1].seen).slice(0,squares.size-ROOM))forget(file,o)
 g.setTransform(scale,0,0,scale,W*ratio/2-x*scale,H*ratio/2-z*scale)
 rivers??=(CITY.streams||[]).map(([w,p])=>[w,lateLines([p])]);for(let [w,p] of rivers){g.strokeStyle=SEA;g.lineWidth=Math.max(w,1.6/k);g.stroke(p)}
 late??=lateLines(CITY.allStreets().map(r=>r[2]));g.strokeStyle='#9c9186';g.lineWidth=Math.max(6,.8/k);g.stroke(late)
 for(let p of CITY.houses(s=>isLate(s.x,s.z))){g.fillStyle='#a99a8b';g.fill(p)}
 // close to, the pictures are out of focus: the streets are drawn over them, more and more clearly. They come from a
 // sheet of their own, so that a crossing is no brighter than the streets that meet there
 let clear=clamp((k-.35)/1.6,0,1)
 if(clear>0){
  let c=streets??=document.createElement('canvas'),q=c.getContext('2d')
  if(c.width!==g.canvas.width||c.height!==g.canvas.height){c.width=g.canvas.width;c.height=g.canvas.height}
  q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,c.width,c.height);q.setTransform(g.getTransform());q.lineCap=q.lineJoin='round';q.strokeStyle='#fffdf6'
  for(let [w,p] of shape.roads){q.lineWidth=w;q.stroke(p)}
  g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=.36*clear;g.drawImage(c,0,0);g.restore()}
 glow(g,k)}
return {open,close,paint,ready:()=>!!whole&&!broken}})()
