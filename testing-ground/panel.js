'use strict'
// ---------------------------------------------------------------- switches, camera and stopwatch
{
const $=id=>document.getElementById(id),view=$('view')
// name, where it is used, and the spot that shows it best: camera, what it looks at, and the hour
const LIST={
 noise:['Procedural noise','Stains and patches on walls, road and paving',[-2.6,1.9,-3],[-7,1.7,-7.6]],
 normal:['Normal mapping','Bumps in tar, brick, plaster and paving',[1.2,.95,10.2],[4.6,0,5.2],'sunset'],
 rough:['Roughness maps','Dry, damp and smooth parts of a surface',[-1.6,1.15,11],[2.6,0,5.6],'sunset'],
 ao:['Ambient occlusion','Shade in corners, under sills and the car',[-4.7,1.2,-7.9],[-7,.62,-5.6]],
 shadow:['Soft directional shadows','Sharp close by, softer further from what casts them',[1.4,2.7,-1.6],[4.2,.1,-9]],
 sss:['Subsurface scattering','Skin and leaves, where light shines through',[7.42,1.8,2.36],[6.96,1.69,1.76]],
 mirror:['Planar reflection','Pool and puddles only',[8.7,1.55,7.2],[12.4,.3,-5]],
 caustic:['Water caustics','Floor and sides of the pool',[8.1,2.5,3.6],[12,-1.4,-1.2]],
 rim:['Fresnel rim light','Edges of the figure and the car',[5.9,1.5,2.75],[6.9,1.45,1.7],'sunset'],
 fog:['Volumetric fog','Mist with shafts of light through the trees',[-1.6,1.5,8.5],[5.2,2.9,-12],'sunset'],
 bloom:['Emissive bloom','Nitro flame, tail lights and street lamp',[-.2,1.15,6.6],[-1.9,.55,1.2],'night'],
 aces:['ACES filmic tone mapping','The whole picture: bright parts keep their colour',[1.9,1.75,8.6],[-1.2,1.3,-3]]}
const PRESETS={none:[],game:['ao','bloom','aces']} // `game` is roughly what Standard does today
// The levels of the pause menu, with the same sharpness and shadow maps as LEVELS in the game's index.html, and the new effects
// spread over them: Low gets none, Standard those inside a material and the caustics, High also
// soft shadows and reflections. Fog is in none of them: it costs too much. Its switch is only for looking at it.
const LEVELS={low:{ratio:1,shadow:1024,samples:4,on:['aces']},standard:{ratio:1.1,shadow:1536,samples:0,on:EFFECTS.filter(k=>!['shadow','mirror','fog'].includes(k))},high:{ratio:2,shadow:4096,samples:4,on:EFFECTS.filter(k=>k!=='fog')}}
const ABOUT={low:'Low: the look it has now, for phones and slow computers.',standard:'Standard: nine effects, without soft shadows and reflections.',high:'High: eleven effects, all but fog, with sharper shadows and full resolution.'}
const WHERE=k=>LEVELS.low.on.includes(k)?'All levels':LEVELS.standard.on.includes(k)?'Standard and High':LEVELS.high.on.includes(k)?'High only':'In no level, too expensive'
let level='low',auto=true,mixed=false
const HOME=[[2.7,1.9,8.6],[.4,1.15,-3]]

let renderer;try{renderer=new T.WebGLRenderer({canvas:$('canvas'),antialias:false,powerPreference:'high-performance'})}catch{$('wait').textContent='This browser could not start 3D graphics.';throw Error('No WebGL')}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.info.autoReset=true
let picture,shown=null,split=null,busy=false,hour='afternoon',ready=false

// ---- camera: round a point, by drag, wheel and pinch
const at=new T.Vector3,goal=new T.Vector3,turn={a:0,b:0,r:1},want={a:0,b:0,r:1},calm=matchMedia('(prefers-reduced-motion:reduce)').matches
function goTo([from,to],now){let d=new T.Vector3(...from).sub(goal.set(...to));want.r=d.length();want.b=Math.asin(d.y/want.r);let a=Math.atan2(d.x,d.z);want.a=turn.a+Math.atan2(Math.sin(a-turn.a),Math.cos(a-turn.a));if(now||calm){Object.assign(turn,want);at.copy(goal)}}
function aim(dt){let k=1-Math.exp(-dt*5);for(let q in turn)turn[q]+=(want[q]-turn[q])*k;at.lerp(goal,k);let c=Math.cos(turn.b);eye.position.set(at.x+turn.r*c*Math.sin(turn.a),Math.max(.25,at.y+turn.r*Math.sin(turn.b)),at.z+turn.r*c*Math.cos(turn.a));eye.lookAt(at)}
const fingers=new Map;let apart=0
const zoom=k=>want.r=Math.min(45,Math.max(.5,want.r*k))
view.addEventListener('pointerdown',e=>{if(e.target===$('split'))return;view.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);apart=0})
view.addEventListener('pointermove',e=>{let p=fingers.get(e.pointerId);if(!p)return;let dx=e.clientX-p[0],dy=e.clientY-p[1];fingers.set(e.pointerId,[e.clientX,e.clientY])
 if(fingers.size===1){want.a-=dx*.005;want.b=Math.min(1.45,Math.max(-.25,want.b+dy*.004))}
 else{let [a,b]=[...fingers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(apart)zoom(apart/d);apart=d}})
for(let k of ['pointerup','pointercancel'])view.addEventListener(k,e=>{fingers.delete(e.pointerId);apart=0})
view.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))},{passive:false})

// ---- the list
$('list').innerHTML=EFFECTS.map(k=>`<li id="row-${k}"><button class="name" data-look="${k}">${LIST[k][0]}<small>${LIST[k][1]}. ${WHERE(k)}</small></button><span class="cost" id="cost-${k}"></span><button class="switch" role="switch" data-switch="${k}" aria-label="${LIST[k][0]}"></button></li>`).join('')
function tell(){
 let on=EFFECTS.filter(k=>ON[k].value)
 for(let k of EFFECTS){document.querySelector(`[data-switch=${k}]`).setAttribute('aria-checked',!!ON[k].value);$('row-'+k).classList.toggle('on-show',shown===k)}
 for(let b of document.querySelectorAll('[data-preset]')){let p=PRESETS[b.dataset.preset];b.setAttribute('aria-pressed',p.length===on.length&&p.every(k=>ON[k].value))}
 for(let b of document.querySelectorAll('[data-level]'))b.setAttribute('aria-pressed',!mixed&&b.dataset.level===(auto?'auto':level))
 $('about').textContent=mixed?`Your own mix of effects, at the sharpness of ${level[0].toUpperCase()+level.slice(1)}.`:(auto?'Auto picked ':'')+ABOUT[level]
 for(let b of document.querySelectorAll('[data-hour]'))b.setAttribute('aria-pressed',b.dataset.hour===hour)
 $('compare').setAttribute('aria-pressed',split!==null);for(let k of ['split','left','right'])$(k).hidden=split===null
 if(split!==null){let name=shown?LIST[shown][0]:'Everything';$('left').textContent=shown?'Without it':'All off';$('right').textContent=name;$('split').style.left=split*100+'%';$('split').setAttribute('aria-valuenow',Math.round(split*100))}}
function sharpness(name){level=name;let l=LEVELS[name];if(sun.shadow.mapSize.x!==l.shadow){sun.shadow.mapSize.set(l.shadow,l.shadow);sun.shadow.map?.dispose();sun.shadow.map=null}renderer.shadowMap.needsUpdate=true;if(picture.main.samples!==l.samples){picture.main.samples=l.samples;picture.main.dispose()}fit()}
function setLevel(name){sharpness(name);mixed=false;for(let k of EFFECTS)ON[k].value=+LEVELS[name].on.includes(k)}
// Auto as in the game, only quicker to make up its mind: from Low to Standard when nearly every frame is on time, back when
// Standard runs slowly, and then not up again. Never to High.
let paces=[],spent=0,good=0,slow=0,tooMuch=false
function watch(dt){
 if(!auto||mixed)return;if(dt>.5){paces=[];spent=0;return}
 paces.push(dt);spent+=dt;if(spent<2)return;paces.sort((a,b)=>a-b);let half=paces[paces.length>>1],late=paces[Math.floor(paces.length*.95)];paces=[];spent=0
 if(level==='low'){good=half<.021&&late<.027?good+1:0;if(good>1&&!tooMuch){setLevel('standard');good=slow=0;tell()}}
 else{slow=half>.03||late>.055?slow+1:0;if(slow>1){tooMuch=true;setLevel('low');tell()}}}
function light(name){hour=name;let h=setHour(renderer,name);picture.U.thick.value=h.mist}
function pick(k){shown=k;let [,,from,to,when]=LIST[k];if(!ON[k].value){ON[k].value=1;mixed=true}goTo([from,to]);light(when||'afternoon');tell()}
document.querySelector('aside').addEventListener('click',e=>{let b=e.target.closest('button');if(!b||!ready||busy)return;let d=b.dataset
 if(d.look)pick(d.look);else if(d.switch){ON[d.switch].value=1-ON[d.switch].value;mixed=true;tell()}
 else if(d.level){auto=d.level==='auto';tooMuch=false;paces=[];spent=good=slow=0;setLevel(auto?'low':d.level);shown=null;tell()}
 else if(d.preset){for(let k of EFFECTS)ON[k].value=+PRESETS[d.preset].includes(k);shown=null;mixed=true;tell()}
 else if(d.hour){light(d.hour);tell()}
 else if(b.id==='compare'){split=split===null?.5:null;tell()}
 else if(b.id==='nitro'){nitro.on=!nitro.on;b.setAttribute('aria-pressed',nitro.on)}
 else if(b.id==='measure')measure()})
const slide=x=>{split=Math.min(.97,Math.max(.03,x));tell()}
$('split').addEventListener('pointerdown',e=>{e.stopPropagation();$('split').setPointerCapture(e.pointerId)})
$('split').addEventListener('pointermove',e=>{if($('split').hasPointerCapture(e.pointerId)){let r=view.getBoundingClientRect();slide((e.clientX-r.left)/r.width)}})
$('split').addEventListener('keydown',e=>{let s={ArrowLeft:-.03,ArrowRight:.03}[e.key];if(s){e.preventDefault();slide(split+s)}})

// ---- one picture, or two beside each other: without the effect on the left, with it on the right
function draw(){
 for(let o of nitro.parts)o.visible=nitro.on
 flame.intensity=nitro.on?(hour==='afternoon'?3:9)*(.9+.1*Math.sin(COMMON.time.value*50)):0
 if(split===null)return picture.draw()
 let was=EFFECTS.map(k=>ON[k].value);if(shown)ON[shown].value=0;else for(let k of EFFECTS)ON[k].value=0
 picture.draw([0,split]);EFFECTS.forEach((k,i)=>ON[k].value=shown?was[i]:1);if(shown)ON[shown].value=1
 renderer.autoClear=true;picture.draw([split,1]);EFFECTS.forEach((k,i)=>ON[k].value=was[i])}

// ---- what an effect costs: the time for a run of pictures with everything on, less the same without it. Reading one dot back
// makes the browser wait until the graphics card is done. Taking turns, and the middle of five tries, evens out other work.
const dot=new Uint8Array(4),gl=renderer.getContext(),breath=()=>new Promise(r=>setTimeout(r,0))
function time(n){let t=performance.now();for(let i=0;i<n;i++){COMMON.time.value+=.016;picture.draw()}gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,dot);return (performance.now()-t)/n}
async function measure(tries=5){
 busy=true;$('measure').disabled=true;let kept=EFFECTS.map(k=>ON[k].value),mix=mixed,middle=a=>a.sort((p,q)=>p-q)[a.length>>1],set=(k,v)=>{if(k)ON[k].value=v},all=v=>EFFECTS.forEach(k=>ON[k].value=v),out={}
 try{all(1);time(3);let n=Math.min(30,Math.max(1,Math.round(90/time(2))))
  for(let [i,k] of EFFECTS.entries()){$('measure').textContent=`Measuring ${i+1} of ${EFFECTS.length}`;let d=[];for(let j=0;j<tries;j++){set(k,0);let a=time(n);set(k,1);d.push(time(n)-a);await breath()}out[k]=Math.max(0,middle(d));$('cost-'+k).textContent=out[k]<.05?'under 0.1 ms':out[k].toFixed(1)+' ms'}
  let was=level;for(let name in LEVELS){$('measure').textContent='Measuring '+name;setLevel(name);time(2);let d=[];for(let j=0;j<tries;j++){d.push(time(n));await breath()}out[name]=middle(d)}sharpness(was)
  $('told').textContent=`Here a frame takes ${out.low.toFixed(1)} ms on Low, ${out.standard.toFixed(1)} ms on Standard and ${out.high.toFixed(1)} ms on High. At 60 frames a second there is 16.7 ms, and the real game needs a good part of that for the city. A difference under about 0.2 ms may be chance.`
 }finally{EFFECTS.forEach((k,i)=>ON[k].value=kept[i]);mixed=mix;tell();busy=false;$('measure').disabled=false;$('measure').textContent='Measure again'}
 return out}

function fit(){let r=view.getBoundingClientRect();renderer.setPixelRatio(Math.min(devicePixelRatio,LEVELS[level].ratio));renderer.setSize(r.width,r.height,false);eye.aspect=r.width/r.height;eye.fov=eye.aspect<1?62:50;eye.updateProjectionMatrix()}
let last=0,frames=0,since=0
function step(now){
 requestAnimationFrame(step);let gap=(now-last)/1000,dt=Math.min(.1,gap);last=now;if(busy||document.hidden)return
 COMMON.time.value+=calm?dt*.25:dt;aim(dt);draw();watch(gap);frames++;if(now-since>600){$('speed').textContent=Math.round(frames*1000/(now-since))+' frames a second';since=now;frames=0}}
;(async()=>{try{
 await new Promise(r=>setTimeout(r,30));bake(renderer);await buildStreet();picture=makePicture(renderer,scene,eye,sun);setLevel('low');light(hour);new ResizeObserver(fit).observe(view);goTo(HOME,true);aim(0);draw();ready=true;tell();$('wait').hidden=true
 window.trial={setLevel,pick,light,measure,draw,aim,goTo,tell,split:v=>{split=v;tell()},picture} // for tests
 if(!window.looking)requestAnimationFrame(t=>{last=since=t;step(t)})
}catch(e){console.error(e);$('wait').textContent='The street could not be built: '+e.message}})()
}
