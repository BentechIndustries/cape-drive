// Shows a street of the game from the same spots as Street View, and lists every building that faces it with what the game
// makes of it, so that a street can be matched by eye, building by building.
//
//   node tools/match_street.js "Vineyard Road"                          the whole street, a stop every 30 m
//   node tools/match_street.js "Main Road" --at 7400,7100,250           only what lies within 250 m of a point, in game metres
//   add --every 50     metres from stop to stop
//   add --out folder   where the pictures go (default /tmp/match/<street>)
//   add --list         only the list, without starting the game
//
// It writes one picture for each stop and way (a up the street, b back, l and r the two sides), sheet.html with a Street View
// link beside each picture, and notes.md with a line for each building. Fill in what the real one has, then build from that.
// Street View is for looking only: no picture of it goes into the repository or the game. Needs Playwright with Chromium.
const fs=require('fs'),path=require('path'),vm=require('vm')
const args=process.argv.slice(2),take=(f,d)=>{let i=args.indexOf(f);return i<0?d:args.splice(i,2)[1]},flag=f=>{let i=args.indexOf(f);return i>=0&&!!args.splice(i,1)}
const every=+take('--every',30),near=take('--at','').split(',').filter(Boolean).map(Number),listOnly=flag('--list'),out_=take('--out'),name=args[0]
if(!name){console.log('Which street? node tools/match_street.js "Vineyard Road"');process.exit(1)}
const out=out_||'/tmp/match/'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-'),ROOT=path.join(__dirname,'..'),{hypot,round,sin,cos,atan2,PI,min,max,abs}=Math
const lon=x=>18.385+x/92400,lat=z=>-33.916-z/110920

// ---- the street and the buildings along it, from the tables
const areas=[],tiles=new Map,ctx={CITY:{area:a=>areas.push(a),tile:(a,i,j,t)=>tiles.set(a+i+'_'+j,t)}};vm.createContext(ctx)
for(let f of fs.readdirSync(path.join(ROOT,'city')))if(f.endsWith('.js')){let s=fs.readFileSync(path.join(ROOT,'city',f),'utf8');if(s.startsWith('CITY.area('))vm.runInContext(s,ctx)}
const lines=[];for(let a of areas)for(let [n,w,p] of a.R)if(n===name&&(!near.length||p.some(q=>hypot(q[0]-near[0],q[1]-near[1])<(near[2]||200))))lines.push({area:a.name,w,p:p.map(q=>[...q])})
if(!lines.length){console.log('No street of that name'+(near.length?' there':''));process.exit(1)}
// pieces that meet end to end become one line, the longest first
const same=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])<2
for(let joined=true;joined;){joined=false
 for(let i=0;i<lines.length&&!joined;i++)for(let k=i+1;k<lines.length&&!joined;k++){let a=lines[i].p,b=lines[k].p,p=same(a.at(-1),b[0])?[...a,...b.slice(1)]:same(a.at(-1),b.at(-1))?[...a,...b.toReversed().slice(1)]:same(a[0],b.at(-1))?[...b,...a.slice(1)]:same(a[0],b[0])?[...a.toReversed(),...b.slice(1)]:null
  if(p){lines[i].p=p;lines[i].w=max(lines[i].w,lines[k].w);lines.splice(k,1);joined=true}}}
const long=p=>p.reduce((n,q,i)=>i?n+hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0,0)
const spot=(p,s)=>{for(let i=1;;i++){let [x,z]=p[i-1],[u,v]=p[i],l=hypot(u-x,v-z)||1e-6;if(s<=l||i===p.length-1)return [x+s*(u-x)/l,z+s*(v-z)/l,(u-x)/l,(v-z)/l];s-=l}}
const project=(p,x,z)=>{let best=[0,1e9],from=0;for(let i=1;i<p.length;i++){let [a,b]=p[i-1],[u,v]=p[i],l=hypot(u-a,v-b)||1e-6,dx=(u-a)/l,dz=(v-b)/l,t=max(0,min(l,(x-a)*dx+(z-b)*dz)),X=x-a-t*dx,Z=z-b-t*dz,d=hypot(X,Z);if(d<abs(best[1]))best=[from+t,dx*Z-dz*X>0?d:-d];from+=l}return best}
lines.sort((a,b)=>long(b.p)-long(a.p))
const inReach=(x,z)=>!near.length||hypot(x-near[0],z-near[1])<(near[2]||200)
const KIND={yes:''}
const stops=[],houses=[]
lines.forEach((line,n)=>{let L=long(line.p),letter=lines.length>1?String.fromCharCode(65+n):''
 if(L>=12)for(let k=0,m=max(1,round((L-8)/every));k<=m;k++){let s=4+(L-8)*k/m,[x,z,dx,dz]=spot(line.p,s);if(inReach(x,z))stops.push({id:letter+round(s),x,z,dx,dz,w:line.w})}
 let box=line.p.reduce((b,[x,z])=>[min(b[0],x),min(b[1],z),max(b[2],x),max(b[3],z)],[1e9,1e9,-1e9,-1e9]).map((v,i)=>v+(i<2?-60:60))
 for(let a of areas)for(let [i,j] of a.tiles){if((i+1)*500<box[0]||i*500>box[2]||(j+1)*500<box[1]||j*500>box[3])continue
  let id=a.name+i+'_'+j,f=path.join(ROOT,'city',a.name,`${i}_${j}.js`);if(!tiles.has(id)&&fs.existsSync(f))vm.runInContext(fs.readFileSync(f,'utf8'),ctx)
  for(let b of tiles.get(id)?.B||[]){let q=b[2],edge=[],best=1e9
   for(let e=0;e<q.length;e++){let [x,z]=q[e],[u,v]=q[(e+1)%q.length];for(let t=0;t<1;t+=max(.05,1/max(1,hypot(u-x,v-z)))){let r=project(line.p,x+t*(u-x),z+t*(v-z));best=min(best,abs(r[1]));edge.push(r)}}
   if(best>line.w/2+18||best<.5)continue
   let front=edge.filter(r=>abs(r[1])<best+3),s0=min(...front.map(r=>r[0])),s1=max(...front.map(r=>r[0])),side=front[0][1]>0?'right':'left',[x,z]=spot(line.p,(s0+s1)/2);if(s1-s0<2||!inReach(x,z))continue
   let c=q.reduce((n,p)=>[n[0]+p[0]/q.length,n[1]+p[1]/q.length],[0,0]);houses.push({line:letter,s0,s1,side,back:best-line.w/2,floors:b[0],area:b[1],name:b[3],kind:b[5]==='yes'?'':b[5],c})}}})
houses.sort((a,b)=>a.line.localeCompare(b.line)||a.side.localeCompare(b.side)||a.s0-b.s0);houses.forEach((h,i)=>h.id=i+1)
const view=(x,z,h,pitch=0,fov=80)=>`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat(z).toFixed(6)},${lon(x).toFixed(6)}&heading=${round((h+360)%360)}&pitch=${pitch}&fov=${fov}`
const heading=(dx,dz)=>atan2(dx,-dz)*180/PI
fs.mkdirSync(out,{recursive:true})
let md=`# ${name}\n\n${lines.map((l,i)=>`${lines.length>1?String.fromCharCode(65+i)+': ':''}${round(long(l.p))} m, ${l.w} m wide in the game (${l.area}), from ${l.p[0].map(round)} to ${l.p.at(-1).map(round)}`).join('\n')}\n
**The street** (fill in from Street View): lanes ..., width between kerbs ..., middle ..., parking ..., pavements ..., paving ..., kerbs ..., trees ..., lamps and wires ..., stop signs and lights ..., what closes the view ...\n
Places are metres along the street from its first end. Left and right are as seen walking that way.\n
| no | side | from–to | back from kerb | game: storeys, type | real: storeys, roof, walls, windows, shop or gate, awning, wall or fence, trees |\n| --- | --- | --- | --- | --- | --- |\n`
for(let h of houses)md+=`| ${h.line}${h.id} | ${h.side} | ${round(h.s0)}–${round(h.s1)} | ${h.back.toFixed(1)} | ${h.floors}, ${[h.name,h.kind].filter(Boolean).join(', ')||'not known'} |  |\n`
fs.writeFileSync(path.join(out,'notes.md'),md)
const WAYS=[['a','up the street',s=>[s.dx,s.dz]],['b','back',s=>[-s.dx,-s.dz]],['l','left',s=>[s.dz,-s.dx]],['r','right',s=>[-s.dz,s.dx]]]
const card=stops.map(s=>`<h2>${s.id} m <small>${round(s.x)}, ${round(s.z)}</small></h2><div>${WAYS.map(([k,t,f])=>`<figure><img loading="lazy" src="${s.id}${k}.jpg"><figcaption><a target="_blank" href="${view(s.x,s.z,heading(...f(s)),k==='l'||k==='r'?8:2).replaceAll('&','&amp;')}">${t}: open Street View here</a></figcaption></figure>`).join('')}</div>`).join('\n')
fs.writeFileSync(path.join(out,'sheet.html'),`<!doctype html><meta charset="utf-8"><title>${name}</title><style>body{font:15px system-ui;margin:20px}div{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}figure{margin:0}img{width:100%}</style><h1>${name}</h1>\n${card}`)
console.log(`${stops.length} stops, ${houses.length} buildings along it: ${out}/notes.md and sheet.html`)
for(let s of stops)console.log(s.id.padStart(5),`${s.x.toFixed(1)},${s.z.toFixed(1)}`.padEnd(16),view(s.x,s.z,heading(s.dx,s.dz),2))
if(!listOnly)(async()=>{
 const {chromium}=require('playwright'),b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']})
 const p=await b.newPage({viewport:{width:960,height:600}});p.on('pageerror',e=>console.log('error in the page:',e.message.slice(0,200)))
 await p.addInitScript(()=>{localStorage.setItem('cape-drive-graphics','standard');window.requestAnimationFrame=()=>1})
 await p.goto('file://'+path.join(ROOT,'index.html'),{waitUntil:'load',timeout:180000})
 for(let s of stops){
  await p.evaluate(async([x,z])=>{walk=true;person.set(x,gnd(x,z),z);let calm=0,t=performance.now();while(calm<4&&performance.now()-t<180000){CITY.hurry();CITY.step(x,z,.5);await new Promise(r=>setTimeout(r,1));calm=CITY.settled(x,z)?calm+1:0}CITY.mustBeReady(x,z);cullSectors(x,z)},[s.x,s.z])
  for(let [k,,f] of WAYS){let [dx,dz]=f(s),up=k==='l'||k==='r'?8:2 // the camera of Street View stands about 2.5 m above the road; 80 degrees across
   let url=await p.evaluate(([x,z,dx,dz,up])=>{let y=gnd(x,z)+2.5;cam.aspect=1.6;cam.fov=55.4;cam.updateProjectionMatrix();cam.position.set(x,y,z);cam.lookAt(x+dx*20,y+20*Math.tan(up*Math.PI/180),z+dz*20);sky9.position.copy(cam.position);sunFollows(x+dx*15,z+dz*15);crowdStep(.001);showFleet();composeFrame();composeFrame();return renderer.domElement.toDataURL('image/jpeg',.85)},[s.x,s.z,dx,dz,up])
   fs.writeFileSync(path.join(out,s.id+k+'.jpg'),Buffer.from(url.split(',')[1],'base64'))}}
 await b.close();console.log('pictures done')})()
