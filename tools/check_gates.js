// Can people get into the places that are fenced in real life? For each place in city/site-fences-data.js this goes on foot from the
// streets around it, wherever nothing is in the way, and names the places where neither the grounds nor a building in them can be
// reached without climbing.
//
//   node tools/check_gates.js                  all of them, about two minutes
//   node tools/check_gates.js "High School"    only the places with this in their name
//   node tools/check_gates.js --at 8440,2840   only the ones within 200 m of a spot, in game metres
//
// Run it after adding or changing a fence round a school, a sports ground and the like. Needs Playwright with Chromium. It ends with
// exit code 1 if there is a place nobody can get into.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{watch,prepare}=require('./check_fences.js')
const args=process.argv.slice(2),at=args[0]==='--at'?args[1].split(',').map(Number):null,only=at?null:args[0]
const WORKERS=+process.env.WORKERS||3,ROUND=45 // metres of the streets around it
const LEAST=.25 // of the open ground of a place has to be reached

// ---- runs in the page: how much of a place can be walked to, and how much open ground it has
function walkIn(edge,ROUND){
 const S=.6,WIDE=.3,CELL=6,xs=edge.map(p=>p[0]),zs=edge.map(p=>p[1]),x0=Math.min(...xs)-ROUND,z0=Math.min(...zs)-ROUND,n=Math.ceil((Math.max(...xs)+ROUND-x0)/S),m=Math.ceil((Math.max(...zs)+ROUND-z0)/S)
 // what stands on the ground there
 const cells=new Map(),name=(i,j)=>i*1e5+j;for(const [x,z,u,v,r,,,lo=0] of fenceWatch.solids){if(lo-gnd(x,z)>1.6)continue
  for(let i=Math.floor((Math.min(x,u)-r-WIDE)/CELL);i<=Math.floor((Math.max(x,u)+r+WIDE)/CELL);i++)for(let j=Math.floor((Math.min(z,v)-r-WIDE)/CELL);j<=Math.floor((Math.max(z,v)+r+WIDE)/CELL);j++){const k=name(i,j);if(!cells.has(k))cells.set(k,[]);cells.get(k).push([x,z,u-x,v-z,(r+WIDE)**2])}}
 const free=(x,z)=>!houseAt(x,z)&&!(cells.get(name(Math.floor(x/CELL),Math.floor(z/CELL)))||[]).some(([X,Z,p,q,r])=>{const t=Math.max(0,Math.min(1,((x-X)*p+(z-Z)*q)/(p*p+q*q||1)));return (x-X-t*p)**2+(z-Z-t*q)**2<r})
 const state=new Uint8Array(n*m),todo=[],look=(i,j)=>{if(i<0||j<0||i>=n||j>=m||state[i*m+j])return;const ok=free(x0+i*S,z0+j*S);state[i*m+j]=ok?1:2;if(ok)todo.push(i*m+j)}
 for(let i=0;i<n;i+=4)for(let j=0;j<m;j+=4){const x=x0+i*S,z=z0+j*S;if(roadAt(x,z)[0]<-.5&&!inside(x,z,edge))look(i,j)}
 if(!todo.length)for(let i=0;i<n;i++)for(let j=0;j<m;j++)if(!i||!j||i===n-1||j===m-1)look(i,j) // no street near it: from the open ground around
 while(todo.length){const k=todo.pop(),i=Math.floor(k/m),j=k%m;look(i+1,j);look(i-1,j);look(i,j+1);look(i,j-1)}
 let got=0,all=0,door=0;for(let i=0;i<n;i+=2)for(let j=0;j<m;j+=2){const x=x0+i*S,z=z0+j*S,on=state[i*m+j]===1
  if(on&&[[1.2,0],[-1.2,0],[0,1.2],[0,-1.2]].some(([u,v])=>houseAt(x+u,z+v)&&inside(x+u*1.6,z+v*1.6,edge)))door++ // a building of its own that people walk up to
  if(!inside(x,z,edge))continue;if(on){got++;all++}else if(!state[i*m+j]&&free(x,z))all++}
 return [got,all,door]}

;(async()=>{
 const index=path.resolve(__dirname,'../index.html'),browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']}),errors=[]
 const open_=async()=>{const page=await browser.newPage({viewport:{width:64,height:48}});page.setDefaultTimeout(0);page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(`window.watchFences=${watch}`);await page.addInitScript(()=>{localStorage.setItem('cape-drive-graphics','low');window.requestAnimationFrame=()=>1;window.looking=true})
  await page.route('**/index.html',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(index,'utf8').replace('\nfunction panel(','\nwatchFences();function panel(')}))
  await page.goto('file://'+index,{waitUntil:'load',timeout:180000});await page.evaluate(prepare);await page.evaluate(`window.walkIn=${walkIn}`);return page}
 const CITY={};new Function('CITY',fs.readFileSync(path.join(__dirname,'../city/site-fences-data.js'),'utf8'))(CITY)
 const middle=p=>[0,1].map(k=>p.reduce((a,q)=>a+q[k],0)/p.length),todo=CITY.sites.filter(s=>at?Math.hypot(...middle(s[4]).map((v,i)=>v-at[i]))<200:!only||s[1].toLowerCase().includes(only.toLowerCase())).sort((a,b)=>middle(a[4])[0]-middle(b[4])[0]),count=todo.length,shut=[]
 await Promise.all(Array.from({length:Math.min(WORKERS,count)},async()=>{const page=await open_()
  for(let s;s=todo.shift();){const [,name,,gates,edge]=s,xs=edge.map(p=>p[0]),zs=edge.map(p=>p[1]),x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2,box=[x,z,(Math.max(...xs)-Math.min(...xs))/2+ROUND,(Math.max(...zs)-Math.min(...zs))/2+ROUND,0]
   await page.evaluate(at=>load(at),box);await page.evaluate(at=>build(at),box)
   const [got,all,door]=await page.evaluate(([e,r])=>walkIn(e,r),[edge,ROUND]);if(process.env.TIMES)console.error(name||s[0],Math.round(100*got/(all||1))+'%',door)
   if(all>30&&got<all*LEAST&&door<4)shut.push([name||s[0]+' without a name',Math.round(x),Math.round(z),Math.round(100*got/all),gates.length])}}))
 for(const [name,x,z,part,gates] of shut.sort((a,b)=>a[1]-b[1]))console.log(`nobody gets into ${name}, at x ${x}, z ${z}: ${part}% of its grounds can be reached on foot, it has ${gates||'no'} gate${gates===1?'':'s'}`)
 for(const e of errors)console.log('page error:',e)
 console.log(`${count} fenced places, ${shut.length?shut.length+' of them closed':'people can get into all of them'}`)
 await browser.close();process.exit(shut.length||errors.length?1:0)})()
