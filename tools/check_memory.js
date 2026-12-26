// How much memory the game takes on an iPhone. Safari closes a page that takes too much and gives no number for it, so what
// counts is that this stays about where it is: run it on the game as it is and with a change, next to each other. It
// loads the version for an iPhone 11 Pro Max, which has 4 GB of memory, and looks at every step of loading, because the
// most is needed then. Then it travels round the map and back to where it began. Takes about five minutes for each.
// It ends with an error when anything is over the limit: then the change may not go in as it is.
// Needs Playwright with Chromium.
//   node tools/check_memory.js [folder with an index.html ...]     without a folder: this one
// page: what the page itself holds, lists, arrays and canvases, after everything unused is thrown away. Safari counts this.
// graphics: pictures and shapes on the graphics card, added up from what the game sends there.
const {chromium,devices}=require('playwright'),path=require('path'),http=require('http'),fs=require('fs')
const TOUR=['Sea Point','Camps Bay','Gardens','Woodstock','Observatory','Rondebosch','Claremont','Green Point','Sea Point']
const PAGE=560,GRAPHICS=600 // MB. More than this at any stop is a fault. At the end of December 2026 the most was 444 and 461
const LOADING=420 // MB for the page at any step of loading, where the most was 272
const MB=n=>Math.round(n/1048576)

function count(){ // runs in the page before the game: adds up what goes to the graphics card, and the canvases
 const held=new Map(),bound={},sum={graphics:0},P=WebGL2RenderingContext.prototype,canvases=new Set()
 const BYTES={0x881A:8,0x8814:16,0x8229:1,0x822B:2,0x81A5:2,0x8D62:2,0x822D:2}
 const set=(o,n)=>{if(!o)return;sum.graphics+=n-(held.get(o)||0);n?held.set(o,n):held.delete(o)}
 const before=(k,f)=>{const was=P[k];P[k]=function(...a){f(a);return was.apply(this,a)}}
 for(const k of ['bindTexture','bindBuffer','bindRenderbuffer'])before(k,a=>{bound[a[0]]=a[1]})
 before('texStorage2D',a=>set(bound[a[0]],a[3]*a[4]*(BYTES[a[2]]||4)*(a[1]>1?4/3:1)*(a[0]===0x8513?6:1)))
 before('texStorage3D',a=>set(bound[a[0]],a[3]*a[4]*a[5]*(BYTES[a[2]]||4)*(a[1]>1?4/3:1)))
 before('texImage2D',a=>{if(a[1]||a[0]>=0x8515&&a[0]<=0x851A)return;const [w,h]=a.length>6?[a[3],a[4]]:[a[5]?.width,a[5]?.height];set(bound[a[0]],w*h*(BYTES[a[2]]||4)||0)})
 before('bufferData',a=>set(bound[a[0]],typeof a[1]==='number'?a[1]:a[1]?.byteLength||0))
 before('renderbufferStorage',a=>set(bound[a[0]],a[2]*a[3]*4));before('renderbufferStorageMultisample',a=>set(bound[a[0]],a[1]*a[3]*a[4]*4))
 for(const k of ['deleteTexture','deleteBuffer','deleteRenderbuffer'])before(k,a=>set(a[0],0))
 const make=Document.prototype.createElement;Document.prototype.createElement=function(t,...r){const e=make.call(this,t,...r);if(t==='canvas')canvases.add(new WeakRef(e));return e}
 // the page at each step of loading, once everything unused is thrown away
 window.steps9=[];let last=-1;window.step9=p=>{if(p===last)return;last=p;gc();steps9.push([p,performance.memory.usedJSHeapSize+memory9().canvases])}
 window.memory9=()=>{let c=0;for(const r of canvases){const e=r.deref();if(e)c+=e.width*e.height*4}return {graphics:sum.graphics,canvases:c}}}

async function measure(folder){
 // over http, as on a phone: the pictures may not be read from a file
 const server=http.createServer((q,s)=>fs.readFile(path.join(folder,decodeURIComponent(q.url.split('?')[0])),(e,b)=>{
  if(q.url.endsWith('/start.js'))b+='\n;{const say=CITY.loaded;CITY.loaded=percent=>{say(percent);step9(Math.floor(percent))}}'
  s.writeHead(e?404:200,{'content-type':q.url.endsWith('.js')?'text/javascript':'text/html'});s.end(b)}))
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--js-flags=--expose-gc','--enable-precise-memory-info']})
 const {userAgent,viewport,isMobile,hasTouch}=devices['iPhone 11 Pro Max'],page=await (await browser.newContext({userAgent,viewport,isMobile,hasTouch,deviceScaleFactor:1})).newPage(),rows=[],errors=[]
 page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(180000)
 const cdp=await page.context().newCDPSession(page)
 const look=async name=>{
  await cdp.send('HeapProfiler.collectGarbage');const h=await cdp.send('Runtime.getHeapUsage'),m=await page.evaluate(()=>memory9())
  rows.push([name,MB(h.usedSize),MB(h.backingStorageSize||0),MB(m.canvases),MB(h.usedSize+(h.backingStorageSize||0)+m.canvases),MB(m.graphics)])}
 await page.addInitScript(count);await page.addInitScript(()=>{let s=7;Math.random=()=>(s=s*16807%2147483647)/2147483647}) // the same people and cars every time
 await page.goto(`http://127.0.0.1:${server.address().port}/index.html`,{waitUntil:'commit'})
 await page.waitForFunction(()=>typeof CITY!=='undefined'&&CITY.playable&&!document.body.classList.contains('loading'),null,{polling:300})
 if(!await page.evaluate(()=>CITY.small))throw Error('This is not the iPhone version')
 const [at,most]=(await page.evaluate(()=>steps9)).reduce((a,b)=>b[1]>a[1]?b:a);rows.push(['loading, '+at+'%','','','',MB(most),''])
 await look('start screen')
 for(const name of TOUR){
  await page.evaluate(async name=>{
   if(launching){beginAt(startIn(name));start9()}else beginAt(startIn(name)) // as Reset does, only elsewhere
   const {x,z}=pos,wait=()=>new Promise(r=>setTimeout(r)),end=performance.now()+4e4
   while((!CITY.ready(x,z)||CITY.status().jobs)&&performance.now()<end){CITY.hurry();CITY.step(x,z,.1);await wait()}
   for(let i=0;i<3;i++)await new Promise(r=>requestAnimationFrame(r))},name)
  await look(name)}
 await browser.close();server.close();return {rows,errors}}

(async()=>{
 const folders=process.argv.slice(2).map(f=>path.resolve(f)),all=await Promise.all((folders.length?folders:[path.resolve(__dirname,'..')]).map(async f=>[f,await measure(f)]))
 let bad=false
 for(const [folder,{rows,errors}] of all){
  console.log('\n'+folder+'\n'+['place','lists','arrays','canvases','page','graphics'].map((s,i)=>i?s.padStart(10):s.padEnd(14)).join('')+'   (MB)')
  for(const r of rows){const over=r[4]>(r[0].startsWith('loading')?LOADING:PAGE)||r[5]>GRAPHICS;bad||=over;console.log(r.map((s,i)=>i?String(s).padStart(10):s.padEnd(14)).join('')+(over?'   TOO MUCH':''))}
  for(const e of new Set(errors)){bad=true;console.log('error in the page: '+e)}}
 process.exit(bad?1:0)})()
