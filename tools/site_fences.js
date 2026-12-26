// Works out the fences round places that have one in real life although the map leaves it out: schools, hospitals, military
// sites, depots and substations. Writes city/site-fences-data.js, which city/site-fences.js draws. The outlines come from
// Overture Maps (OpenStreetMap, ODbL); the ground, the roads and the houses are the game's own, so a fence keeps clear of
// the road, ends at the houses it meets and has a gate wherever a road or a path goes in.
//   node tools/site_fences.js folder            the folder holds land_use.json, infrastructure.json and segment.json: lists of
//                                               {g: geometry, class, names, subtype} for the city, exported from Overture
//   node tools/site_fences.js folder part/parts file    one part of the work, written to a file as JSON, to run several at once
//   node tools/site_fences.js folder join file...       puts such files together
// Look at the result with tools/check_fences.js, which also reports a place on this list that has no fence.
const fs=require('fs'),path=require('path'),{watch,prepare}=require('./check_fences.js')
const [folder,part,...more]=process.argv.slice(2),OUT=path.join(__dirname,'../city/site-fences-data.js')
// the kinds of place, and how big one has to be. Below that the outline is the building itself
const KINDS={school:400,kindergarten:400,military:400,substation:120,hospital:3000,college:3000,works:400,plant:300}
// single places of other kinds that are fenced too
const NAMED=['Ebenezer Road Depot','MyCiTi Bus Depot','University of Cape Town (Breakwater Campus)','University of Cape Town Hiddingh Campus','Cape Peninsula University of Technology (District Six Campus)']
// and places that are not, or that are modelled by hand in a file of their own
const SKIP={'Cape Town Highlanders':'inside the Castle','Groote Schuur Hospital':'open to the street',"South African College Schools":'city/newlands-avenue.js','Graaff Electric Lighting Works':'city/molteno.js'}
// places set out by eye where the outline on the map is not where the fence stands: corners, and gates as [x, z, half the width]
const OWN={'Westerford High School':{p:[[7469.4,5861.3],[7430.5,5971.4],[7261,5913],[7107,5849],[7103,5844],[7103,5839],[7139,5739],[7143,5737],[7374,5823],[7431,5845.6]],ways:[[7443,5935.5,3.2],[7434,5847.4,2.7]]},
 // its front on Main Road, by the big house, is in city/rondebosch-main.js
 "Rustenburg Girls' Junior School":{p:[[7931.6,4659],[7807,4643],[7802,4685],[7790,4709],[7786,4757],[7909,4768],[7920.6,4765]]}}
const KX=Math.cos(33.916*Math.PI/180)*111320,KZ=110900,to=c=>[(c[0]-18.385)*KX,(-33.916-c[1])*KZ]
const read=f=>JSON.parse(fs.readFileSync(path.join(folder,f+'.json')))
const middle=p=>[0,1].map(k=>p.reduce((a,q)=>a+q[k],0)/p.length)

function write(sites){
 sites.sort((a,b)=>a[2][0][0][0]-b[2][0][0][0]||0)
 fs.writeFileSync(OUT,'// Made by tools/site_fences.js, not by hand. Outlines: Overture Maps, OpenStreetMap contributors (ODbL).\n// [kind, name, lines, gates: x, z, x, z and the way in, outline]\nCITY.sites=[\n'+sites.map(s=>JSON.stringify(s)).join(',\n')+']\n')
 console.log(sites.length+' places, '+Math.round(sites.reduce((a,s)=>a+s[2].reduce((b,l)=>b+l.slice(1).reduce((c,q,i)=>c+Math.hypot(q[0]-l[i][0],q[1]-l[i][1]),0),0),0)/1000)+' km of fence')}

// ---- in the page
function lay([sites,seg]){
 const hyp=Math.hypot,clear=(x,z)=>roadAt(x,z)[0],out=[],lost=[]
 const near=(x,z,r,test)=>{for(let i=0;i<8;i++)if(test(x+r*Math.cos(i*Math.PI/4),z+r*Math.sin(i*Math.PI/4)))return true;return !!test(x,z)}
 const cross=(a,b,c,d)=>{const p=[b[0]-a[0],b[1]-a[1]],q=[d[0]-c[0],d[1]-c[1]],D=p[0]*q[1]-p[1]*q[0];if(Math.abs(D)<1e-6)return null;const t=((c[0]-a[0])*q[1]-(c[1]-a[1])*q[0])/D,u=((c[0]-a[0])*p[1]-(c[1]-a[1])*p[0])/D;return t>=0&&t<=1&&u>=0&&u<=1?t:null}
 const simple=(p,e)=>{if(p.length<3)return p;const a=p[0],b=p.at(-1),l=hyp(b[0]-a[0],b[1]-a[1]);let m=0,k=0;for(let i=1;i<p.length-1;i++){const d=l<.01?hyp(p[i][0]-a[0],p[i][1]-a[1]):Math.abs((b[0]-a[0])*(p[i][1]-a[1])-(b[1]-a[1])*(p[i][0]-a[0]))/l;if(d>m){m=d;k=i}}return m<e?[a,b]:[...simple(p.slice(0,k+1),e).slice(0,-1),...simple(p.slice(k),e)]}
 // a point where the line doubles back on itself is a slip at a corner
 const tidy=p=>{for(let i=1;i<p.length-1;i++){const a=[p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]],b=[p[i+1][0]-p[i][0],p[i+1][1]-p[i][1]],l=hyp(...a),m=hyp(...b);if(l<.05||m<.05||(a[0]*b[0]+a[1]*b[1])/l/m<-.85&&Math.min(l,m)<8){p.splice(i,1);i=Math.max(0,i-2)}}return p}
 // fences and walls that are there already, drawn by hand or part of a plot
 const cells=new Map(),cell=(i,j)=>i+','+j;for(const s of fenceWatch.sheets)if(!/walls\.js/.test(s.from)&&!s.house&&!s.leaf){const l=hyp(s.u-s.x,s.v-s.z),low=s.low??s.a0-gnd(s.x,s.z),high=s.high??s.a1-gnd(s.x,s.z);if(l<2||low>1||high<.8)continue;for(let k=0;k<=l;k++){const x=s.x+(s.u-s.x)*k/l,z=s.z+(s.v-s.z)*k/l,n=cell(Math.floor(x/2),Math.floor(z/2));if(!cells.has(n))cells.set(n,[]);cells.get(n).push([x,z])}}
 const fenced=(x,z)=>{let best=4,hit=null;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(const q of cells.get(cell(Math.floor(x/2)+i,Math.floor(z/2)+j))||[]){const d=hyp(q[0]-x,q[1]-z);if(d<best){best=d;hit=q}}return hit}
 for(const {kind,name,p:P,ways:own} of sites){
  const A=P.reduce((s,[x,z],i)=>{const [u,v]=P[(i+1)%P.length];return s+x*v-u*z},0),turn=A>0?1:-1,pts=[]
  // the outline, a point a metre, each moved in until it is clear of the road
  P.forEach((a,i)=>{const b=P[(i+1)%P.length],l=hyp(b[0]-a[0],b[1]-a[1]);if(l<.05)return
   const n=[-(b[1]-a[1])/l*turn,(b[0]-a[0])/l*turn],N=Math.max(1,Math.round(l))
   for(let k=0;k<N;k++){const x=a[0]+(b[0]-a[0])*k/N,z=a[1]+(b[1]-a[1])*k/N;let got=null
    for(let t=0;t<=8;t+=.5){const X=x+n[0]*t,Z=z+n[1]*t;if(t>.1&&!inside(X,Z,P))break;if(clear(X,Z)<1.9)continue
     got={x:X,z:Z,n};const f=fenced(X,Z);if(near(X,Z,.35,houseAt))got.shut=1;else if(f){got.shut=1;got.x=f[0];got.z=f[1]}else if(!fitsUnder(X,Z,2.4,.3)||CITY.wet?.(X,Z,.3)||CITY.wayThrough?.(X,Z))got.open=1;break}
    pts.push(got||{x,z,n,open:1})}})
  const n=pts.length;let car=false
  // a gate where the map has a road or a path going in
  const ways=[...own||[]];if(!own)for(const [wide,l] of seg)for(let i=1;i<l.length;i++)for(let k=0;k<P.length;k++){const t=cross(l[i-1],l[i],P[k],P[(k+1)%P.length]);if(t!==null)ways.push([l[i-1][0]+(l[i][0]-l[i-1][0])*t,l[i-1][1]+(l[i][1]-l[i-1][1])*t,wide])}
  const kept=[];for(const g of ways.sort((a,b)=>b[2]-a[2]))if(!kept.some(k=>hyp(k[0]-g[0],k[1]-g[1])<25))kept.push(g)
  const cut=(x,z,r)=>{for(const q of pts)if(!q.shut&&hyp(q.x-x,q.z-z)<r)q.open=1}
  for(const [x,z,wide] of kept){let best=null;for(const q of pts){const d=hyp(q.x-x,q.z-z);if(!q.shut&&d<(best?.d??9))best={d,q}}if(!best||!fitsUnder(best.q.x,best.q.z,2.4,.3))continue;cut(best.q.x,best.q.z,wide);if(wide>2)car=true}
  // none for a car: one in the straight stretch closest to a road
  if(!car&&pts.filter(q=>!q.open&&!q.shut).length>20){let best=null
   pts.forEach((q,i)=>{const a=pts[(i+6)%n],b=pts[(i-6+n)%n];if([q,a,b].some(e=>e.open||e.shut))return;if(-((a.x-q.x)*(b.x-q.x)+(a.z-q.z)*(b.z-q.z))/(hyp(a.x-q.x,a.z-q.z)*hyp(b.x-q.x,b.z-q.z)||1)<.98)return;const c=clear(q.x,q.z);if(!best||c<best.c-.05)best={c,q}})
   if(best)cut(best.q.x,best.q.z,2.4)}
  // from here to there without a break
  const from=pts.findIndex(q=>q.open||q.shut),runs=[];let cur=null
  for(let i=0;i<=n;i++){const q=pts[((from<0?0:from)+i)%n]
   if(i<n&&!q.open&&!q.shut){if(!cur){const b=pts[((from<0?0:from)+i-1+n)%n];cur={p:[],n:[],a:b.shut?'shut':'open'};if(b.shut)cur.p.push([b.x,b.z])}cur.p.push([q.x,q.z]);cur.n.push(q.n)}
   else if(cur){cur.b=i<n&&q.shut?'shut':'open';if(cur.b==='shut')cur.p.push([q.x,q.z]);if(from<0)cur.p.push([...cur.p[0]]);runs.push(cur);cur=null}}
  // a break without a road in it is no gate
  const ok=(a,b)=>{const l=hyp(b[0]-a[0],b[1]-a[1]);for(let t=0;t<=l;t+=.4){const x=a[0]+(b[0]-a[0])*t/l,z=a[1]+(b[1]-a[1])*t/l;if(clear(x,z)<1.2||houseAt(x,z)||!fitsUnder(x,z,2.4,.3))return false}return true}
  const gap=(r,s)=>hyp(s.p[0][0]-r.p.at(-1)[0],s.p[0][1]-r.p.at(-1)[1])
  for(let i=0;i<runs.length&&runs.length>1;i++){const r=runs[i],s=runs[(i+1)%runs.length],a=r.p.at(-1),b=s.p[0],m=[(a[0]+b[0])/2,(a[1]+b[1])/2]
   if(r===s||r.b!=='open'||s.a!=='open'||gap(r,s)>14||kept.some(k=>hyp(k[0]-m[0],k[1]-m[1])<9)||!ok(a,b))continue
   if(pts.some(q=>q.open&&hyp(q.x-m[0],q.z-m[1])<2&&gap(r,s)>3.6&&gap(r,s)<5.6))continue // the gate made above
   s.p=[...r.p,...s.p];s.a=r.a;s.n=[...r.n,...s.n];runs.splice(i,1);i--}
  const long=r=>r.p.slice(1).reduce((a,q,i)=>a+hyp(q[0]-r.p[i][0],q[1]-r.p[i][1]),0),keep=runs.filter(r=>long(r)>(r.a==='shut'&&r.b==='shut'?1.5:5)),gates=[]
  // what is left open: a gate where it is as wide as one, else the line carried on, or taken back to a house or a fence
  const walk=(a,b)=>{const l=hyp(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l];for(let t=.3;t<=l;t+=.3){const x=a[0]+d[0]*t,z=a[1]+d[1]*t;if(houseAt(x,z))return [t+.1,true];const f=t>2&&fenced(x,z);if(f&&hyp(f[0]-x,f[1]-z)<.35)return [t+.2,true];if(clear(x,z)<1.2||!fitsUnder(x,z,2.4,.3)||CITY.wet?.(x,z,.3)||CITY.wayThrough?.(x,z))return [t,false]}return [l,null]}
  const go=(a,d,t)=>[a[0]+d[0]*t,a[1]+d[1]*t],put=(r,end,q)=>{if(end)r.p.push(q);else r.p.unshift(q)}
  // and where there is no way back from the very end, from the first point before it that has one
  const back=(r,end)=>{for(let cut=0;cut<60&&r.p.length>6;cut++){
    const a=end?r.p.at(-1):r.p[0],n=(end?r.n.at(-1):r.n[0])||[1,0],from=Math.atan2(n[1],n[0]),o=end?r.p.at(-6):r.p[5],w=hyp(o[0]-a[0],o[1]-a[1])||1;let best=null
    for(let k=-16;k<=16;k++){const d=[Math.cos(from+k*.1),Math.sin(from+k*.1)],[t,hit]=(d[0]*(o[0]-a[0])+d[1]*(o[1]-a[1]))/w>.8?[0,false]:walk(a,go(a,d,40));if(hit&&(!best||t<best[0]))best=[t,d]}
    if(best)return put(r,end,go(a,best[1],best[0]))
    if(end){r.p.pop();r.n.pop()}else{r.p.shift();r.n.shift()}}
   r.lost=1;lost.push([name,...(end?r.p.at(-1):r.p[0]).map(Math.round)])}
  const gate=(a,b,n)=>gates.push([...a,...b,...n].map(v=>+v.toFixed(2)))
  keep.forEach((r,i)=>{const s=keep[(i+1)%keep.length];if(r.b!=='open'&&s.a!=='open')return;const a=r.p.at(-1),b=s.p[0],l=hyp(b[0]-a[0],b[1]-a[1])
   if(r.b==='open'&&s.a==='open'){if(l<1.6)return put(r,1,[...b]);if(l<8.8)return gate(a,b,r.n.at(-1))}
   if(l>.3&&l<45){const d=[(b[0]-a[0])/l,(b[1]-a[1])/l],[t,hit]=walk(a,b);if(hit===null){
     if(l<8.8||r.b!==s.a){if(r.b==='open')put(r,1,[...b]);else put(s,0,[...a]);return}
     const u=go(a,d,l/2-2.3),v=go(a,d,l/2+2.3);put(r,1,u);put(s,0,v);return gate(u,v,r.n.at(-1))}
    const [u,met]=walk(b,a)
    // a road going in: up to it from both sides, with the gate across it
    if(!hit&&!met&&r.b===s.a&&t+u<l&&l-t-u<8){const p=go(a,d,Math.max(0,t-.6)),q=go(b,d,-Math.max(0,u-.6));put(r,1,p);put(s,0,q);return gate(p,q,r.n.at(-1))}
    if(r.b==='open'&&hit){put(r,1,go(a,d,t));r.b='shut'}
    if(s.a==='open'&&met){put(s,0,go(b,d,-u));s.a='shut'}}
   if(r.b==='open')back(r,1);if(s.a==='open')back(s,0)})
  for(let i=keep.length;i--;)if(keep[i].lost&&long(keep[i])<40)keep.splice(i,1)
  if(keep.reduce((a,r)=>a+long(r),0)<45)continue // a box of a few metres is fence enough itself
  out.push([kind,name,keep.map(r=>tidy(simple(r.p,.5)).map(q=>q.map(v=>+v.toFixed(1)))),gates,simple([...P,P[0]],1.5).slice(0,-1).map(q=>q.map(Math.round))])}
 return [out,lost]}

async function work(k,parts){
 const {chromium}=require('playwright'),ring=g=>g.type==='Polygon'?[g.coordinates[0]]:g.type==='MultiPolygon'?g.coordinates.map(p=>p[0]):[]
 const size=p=>Math.abs(p.reduce((s,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-u*z},0)/2),all=[]
 for(const e of [...read('land_use'),...read('infrastructure')]){const name=e.names?.primary||'';if(!(e.class in KINDS)&&!NAMED.includes(name)||name in SKIP)continue
  for(const r of ring(e.g)){const p=r.map(to);if(Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<.1)p.pop();if(size(p)>=(KINDS[e.class]||300))all.push({kind:e.class,name,p,size:size(p),...OWN[name]})}}
 // the same place twice, or one inside another
 const sites=all.filter((s,i)=>!all.some((o,j)=>o!==s&&(o.size>s.size||o.size===s.size&&j<i)&&within(middle(s.p),o.p)&&(s.kind===o.kind||s.kind==='substation'||s.name===o.name))).sort((a,b)=>middle(a.p)[0]-middle(b.p)[0])
 const mine=sites.filter((_,i)=>Math.floor(i*parts/sites.length)===k-1)
 const WIDE={service:2.9,track:2.9,living_street:2.9,footway:1,path:1,pedestrian:1,steps:1},seg=read('segment').filter(e=>e.class in WIDE&&e.g.type==='LineString').map(e=>[WIDE[e.class],e.g.coordinates.map(to)])
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']}),page=await browser.newPage({viewport:{width:64,height:48}});page.setDefaultTimeout(0);page.on('pageerror',e=>console.error(e.message))
 await page.addInitScript(`window.watchFences=${watch}`);await page.addInitScript(()=>{localStorage.setItem('cape-drive-graphics','low');window.requestAnimationFrame=()=>1;window.looking=true;window.noSites=true})
 const index=path.resolve(__dirname,'../index.html');await page.route('**/index.html',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(index,'utf8').replace('\nfunction panel(','\nwatchFences();function panel(')}))
 await page.goto('file://'+index);await page.evaluate(prepare);await page.evaluate(`window.lay=${lay}`)
 const has=new Set(await page.evaluate(()=>CITY.areas.flatMap(a=>a.tiles.map(t=>t.join()))));const out=[]
 for(const s of mine){const [x,z]=middle(s.p);if([[x,z],...s.p].some(q=>!has.has(q.map(v=>Math.floor(v/500)).join())))continue // over the edge of the map
  const r=Math.max(...s.p.map(q=>Math.max(Math.abs(q[0]-x),Math.abs(q[1]-z))))+5,at=[x,z,r,r,0];await page.evaluate(at=>load(at),at);await page.evaluate(at=>build(at),at)
  const [o,lost]=await page.evaluate(v=>lay(v),[[s],seg.filter(([,l])=>l.some(q=>Math.abs(q[0]-x)<r+200&&Math.abs(q[1]-z)<r+200))]);out.push(...o);for(const l of lost)console.error('an end with nowhere to go:',...l)}
 await browser.close();return out}
const within=([x,z],p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){const [u,v]=p[i],[a,b]=p[k];if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}

if(part==='join')write(more.flatMap(f=>JSON.parse(fs.readFileSync(f))))
else if(part){const [k,n]=part.split('/').map(Number);work(k,n).then(o=>fs.writeFileSync(more[0],JSON.stringify(o)))}
else if(folder)work(1,1).then(write)
else console.log('node tools/site_fences.js folder')
