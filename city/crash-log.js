'use strict'
// ---------------------------------------------------------------- the crash log
// Notes every error and every stop of the picture, with where the player was, what they were doing and what the game was busy
// with. It stays in this browser and is never sent anywhere: Copy in the settings puts it on the clipboard, to be pasted to
// whoever is looking for the mistake.
//
// CITY.log
//   add(kind, text, more)   a line of one's own. The same text again only counts up
//   text(), size            all of it to read, and how many lines there are
//   clear()
CITY.log=(()=>{
const KEY='cape-drive-log',BEAT='cape-drive-alive',MOST=60,STOP=.35 // MOST: lines kept. STOP: seconds without a picture that count as one
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
let list=get(KEY);if(!Array.isArray(list))list=[]
let due=0
const save=()=>{due||=setTimeout(()=>{due=0;put(KEY,list)},1000)} // an error in every frame is not written in every frame
const id=Math.random().toString(36).slice(2)
// The names below belong to the page and may not be there yet when something goes wrong early
function scene(){
 let o={};const ask=(k,f)=>{try{let v=f();if(v!==undefined&&v!==''&&v!==false&&v!==null)o[k]=v}catch{}}
 ask('screen',()=>loading()?'loading':launching?'start screen':paused?'paused':'')
 ask('memory',()=>performance.memory&&Math.round(performance.memory.usedJSHeapSize/1e6)+' of '+Math.round(performance.memory.jsHeapSizeLimit/1e6)+' MB') // Chrome and Edge only
 ask('place',()=>mall?.on?mall.note()&&CITY.malls[mall.note().mall].place.name:district.textContent)
 ask('at',()=>{let p=walk?person:pos;return [p.x,walk?onfoot.hero.y:ride.y,p.z].map(v=>+v.toFixed(1)).join(', ')})
 ask('doing',()=>[!walk?'driving':CITY.glide?.flying?'flying':onfoot.hero.mode==='foot'?'on foot':onfoot.hero.mode,Math.round((walk?hypot(vx,vz):measured)*3.6)+' km/h',CITY.combat?.fight&&'in a fight',CITY.combat?.state().out&&'knocked out',CITY.weapons?.held&&'with a '+CITY.weapons.held].filter(Boolean).join(', '))
 ask('time',()=>String(Math.floor(hour)%24).padStart(2,'0')+':'+String(Math.floor(hour%1*60)).padStart(2,'0'))
 ask('after',()=>Math.round(performance.now()/1000)+' s')
 return o}
const loading=()=>{try{return document.body?.classList.contains('loading')}catch{return true}}
function add(kind,text,more){
 text=String(text).slice(0,900);let same=list.find(o=>o.id===id&&o.kind===kind&&o.text===text)
 if(same){same.n=(same.n||1)+1;same.last=new Date().toISOString();save();return}
 list.push({id,kind,when:new Date().toISOString(),text,...scene(),...more});if(list.length>MOST)list.splice(0,list.length-MOST);save()}

// ---- errors, those the game catches itself too
const told=e=>e?.stack?(e.stack.includes(e.message)?'':e.message+'\n')+e.stack.split('\n').slice(0,7).join('\n'):String(e?.message||e)
const short=s=>s.replace(/(?:https?|file):\/\/[^\s)]*\/(?=[^/\s)]+:\d)/g,'') // without the address of the page
addEventListener('error',e=>{if(e.target!==window){if(e.target?.src)add('file missing',e.target.src.split('/').slice(-3).join('/'));return}add('error',short(told(e.error||e.message)))},true)
addEventListener('unhandledrejection',e=>add('error',short(told(e.reason))))
const loud=console.error;console.error=(...a)=>{try{add('error',short(a.map(told).join(' ')))}catch{}loud.apply(console,a)}
addEventListener('webglcontextlost',()=>add('graphics','The graphics card stopped drawing for the page'),true)

// ---- stops of the picture
// What was made between the last picture and this one tells what took so long. Chrome and Edge also say which functions ran
const counts=()=>{try{let {programs,memory}=renderer.info;return {shaders:programs.length,textures:memory.textures,shapes:memory.geometries}}catch{return null}}
let last=0,had=null,shown=false,frames=[]
try{new PerformanceObserver(l=>{for(let e of l.getEntries())if(e.duration>STOP*1000)frames.push(e);if(frames.length>20)frames.splice(0,frames.length-20)}).observe({type:'long-animation-frame',buffered:false})}catch{}
const playing=()=>{try{return !!CITY.playing&&!launching&&!paused&&!document.hidden&&!document.body.classList.contains('loading')}catch{return false}}
function watch(now){
 requestAnimationFrame(watch)
 let on=playing(),gap=(now-last)/1000,made=counts()
 if(on&&shown&&gap>STOP&&gap<120){
  let from=last,was=had,more=scene(),new_=made&&was?Object.keys(made).filter(k=>made[k]>was[k]).map(k=>`${made[k]-was[k]} ${k}`).join(', '):''
  setTimeout(()=>{ // the browser's own account comes a moment later
   let ran=frames.filter(e=>e.startTime<now&&e.startTime+e.duration>from).flatMap(e=>e.scripts).sort((a,b)=>b.duration-a.duration).slice(0,3)
    .map(s=>`${s.sourceFunctionName||s.invoker||'?'} ${(s.sourceURL||'').split('/').slice(-2).join('/')} ${Math.round(s.duration)} ms`).join('; ')
   add('stop',`No picture for ${gap.toFixed(2)} s`,{...more,...new_&&{made:new_},...ran&&{ran}})},300)}
 last=now;had=made;shown=on}
document.addEventListener('visibilitychange',()=>{shown=false})
requestAnimationFrame(watch)

// ---- a page that ended without closing: the browser gave up on it, or it hung for good
// Most often the page took more memory than the browser had. It may happen while the game loads, too, so that counts as well.
{let old=get(BEAT),checked=!old,beat=()=>{if(checked&&(playing()||loading()&&!document.hidden))put(BEAT,{id,at:Date.now(),scene:scene()})}
 // another window may be playing at the same time, and then its beat goes on
 if(old)setTimeout(()=>{checked=true;let now=get(BEAT);if(now?.id===old.id&&now.at===old.at){add('ended','The game before this one ended without being closed',{screen:'playing',...old.scene,when:new Date(old.at).toISOString()});try{localStorage.removeItem(BEAT)}catch{}}},7000)
 setInterval(beat,3000)
 addEventListener('pagehide',()=>{if(get(BEAT)?.id===id)try{localStorage.removeItem(BEAT)}catch{};if(due){clearTimeout(due);due=0;put(KEY,list)}})}

function text(){
 let head=["Table's Edge crash log, copied "+new Date().toISOString(),navigator.userAgent];try{let gl=renderer.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');head.push(`${x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):'graphics card unknown'}, ${innerWidth} x ${innerHeight} at ${devicePixelRatio}, graphics ${quality}`)}catch{}
 return [...head,...list.map(({id,kind,when,text,n,last,...more})=>`\n${when}  ${kind.toUpperCase()}${n?`, ${n} times until ${last}`:''}\n${text}\n${Object.entries(more).map(([k,v])=>k+': '+v).join(' | ')}`)].join('\n')}
return {add,text,clear(){list=[];put(KEY,list)},get size(){return list.length}}})()
