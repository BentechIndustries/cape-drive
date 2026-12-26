// Drives the Golf into walls, posts and the corner of a car, and checks that it never ends up inside them, that
// glancing hits go on and square ones stop. Also that the number plates and badges stay on the dented body, that the side gives as well: windows, mirror, wheels and paint, that other cars are dented too, and that shadows lie under what throws them.
// Then it dents one of each kind of car, the Golf and the lettering of the armed response all round, and checks that lamps,
// plates, trim, wheels and so on go along: that nothing stands off the body, sinks into it or comes through what is over it.
// Takes about a minute and a half. Needs Playwright with Chromium.
//   node tools/check_crash.js
const {chromium}=require('playwright'),path=require('path')
;(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']})
 const page=await browser.newPage({viewport:{width:640,height:360}}),errors=[];page.on('pageerror',e=>errors.push(e.message))
 await page.goto('file://'+path.resolve(__dirname,'../index.html'),{timeout:180000})
 await page.waitForFunction(()=>typeof CITY!=='undefined'&&CITY.playable&&CITY.crash,null,{timeout:180000,polling:300})
 await page.evaluate(()=>CITY.playable)
 await page.evaluate(()=>{window.kinds=Object.keys(FLEET).filter(kind=>kind!=='sixty60')}) // a delivery bike is knocked over instead, see city/sixty60-life.js
 const results=await page.evaluate(()=>{
  launching=false;paused=true // the game's own loop stands still, the steps are made here
  // Beach Road in Sea Point, looking along it. Lines are given as across, ahead, across, ahead
  const X=178.2,Z=-60,A=2.904,f=[-sin(A),-cos(A)],r=[cos(A),-sin(A)],at=(s,l)=>[X+f[0]*l+r[0]*s,Z+f[1]*l+r[1]*s],cars=nearbyCars.splice(0),out=[]
  const box=s=>[[s,12,s+1.8,12],[s+1.8,12,s+1.8,16],[s+1.8,16,s,16],[s,16,s,12]]
  function run(name,lines,turn,speed,secs,held,good){
   const items=lines.map(([s,l,q,m])=>solid(...at(s,l),...at(q,m),.01,true));pos.set(X,0,Z);a=A+turn/57.3;v=speed;sideways=steer=steeringVelocity=0;setDown();CITY.crash.repair();CITY.crash.turning(9);keys={}
   let deep=0,end=0;for(let i=0;i<secs*180;i++){for(const [key,from] of held)keys[key]=i>=from*180;physics(1/180);if(i%3===2)CITY.crash.frame(1/60);deep=Math.max(deep,CITY.crash.depth())}
   const ahead=(pos.x-X)*f[0]+(pos.z-Z)*f[1],q={ahead,speed:v*3.6,dented:CITY.crash.dented,deep};items.forEach(offGrid);keys={}
   out.push([name,q,deep<.01&&good(q)])}
  const gas=[['w',0]],wall=[[-6,14,6,14]],side=[[1.6,-3,1.6,40]]
  run('square into a wall',wall,0,16,2,gas,q=>q.ahead<12.2&&q.dented)
  run('into a post with the middle',[[0,12,0,12]],0,14,2,gas,q=>q.ahead<10.2&&q.dented)
  run('dead end',[[-1.2,0,-1.2,14],[1.2,0,1.2,14],[-1.2,14,1.2,14]],0,14,2,gas,q=>q.ahead<12.2)
  for(const d of [8,20,35])run('along a wall at '+d+' degrees',side,-d,16,2,gas,q=>q.ahead>25&&q.speed>40)
  run('along a wall with nitro',side,-15,40,1.5,[...gas,['shift',0]],q=>q.ahead>40)
  for(const o of [.2,.5,.8])run('corner of a car, '+o+' m of it',box(.89-o),0,12,2.5,gas,q=>q.ahead>20)
  run('more than half of a car',box(-.4),0,12,2,gas,q=>q.ahead<10.3)
  run('back away from a wall',wall,0,12,4,[['w',0],['s',1.5]].slice(1),q=>q.ahead<8)
  // the side: thrown against a wall with the handbrake, and scraped along one. Then a repair has to put it all back
  const paint=hull.children.find(o=>o.material===carMats.paint&&o.geometry.attributes.wear).geometry.attributes.wear,scraped=()=>{let n=0;for(let i=0;i<paint.count;i++)n+=paint.array[2*i+1]>.15;return n},gives=()=>{const {windows,mirrors,wheels}=CITY.crash.broken;return `${windows} windows, ${mirrors} mirrors, ${wheels} wheels, ${scraped()} points scraped`}
  run('sideways into a wall',[[5,-60,5,90]],-30,25,3,[[' ',0],['a',0]],q=>{const b=CITY.crash.broken;q.side=gives();return b.windows>0&&b.windows<3&&b.mirrors===1&&b.wheels>0&&scraped()>300})
  run('scraping along a wall',[[1.6,-60,1.6,90]],-8,20,2.5,[...gas,['d',0]],q=>{const b=CITY.crash.broken;q.side=gives();return !b.windows&&b.mirrors===1&&scraped()>200})
  CITY.crash.repair();{const b=CITY.crash.broken,left=b.windows+b.mirrors+b.wheels+scraped()+wheels.filter(w=>w.pivot.rotation.z).length;out.push(['side repaired',{near:left,far:left},!left])}
  // plates and badges: how far they are from the body behind them. One point in ten may be more than 10 cm off, where the bumper is torn away behind it
  const parts=hull.children.filter(o=>o.isMesh),plates=parts.filter(o=>o.geometry.type==='PlaneGeometry'),body=parts.filter(o=>!plates.includes(o)),ray=new T.Raycaster(),from=new T.Vector3(),into=new T.Vector3()
  const sum=()=>parts.reduce((n,o)=>o.geometry.attributes.position.array.reduce((m,k,i)=>m+k*(i%13),n),0)
  CITY.crash.repair();const whole=sum()
  for(const [name,hit] of [['tail',{at:[0,1.94],n:[0,-1],flat:true}],['corner of the tail',{at:[.6,1.94],n:[-.4,-.9]}],['nose',{at:[0,-1.94],n:[0,1],flat:true}],['corner of the nose',{at:[.6,-1.94],n:[-.4,.9]}]]){
   CITY.crash.repair();for(let i=0;i<3;i++)CITY.crash.dent(14,hit);S.updateMatrixWorld(true);for(const o of body){o.geometry.computeBoundingSphere();o.geometry.computeBoundingBox()}
   let gaps=[];for(const o of plates){into.set(0,0,-1).transformDirection(o.matrixWorld);const p=o.geometry.attributes.position
    for(let i=0;i<p.count;i+=5){from.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).addScaledVector(into,-.5);ray.set(from,into);const gap=(ray.intersectObjects(body,false)[0]?.distance??9)-.5;gaps.push(gap)}}
   gaps.sort((p,q)=>p-q);const near=gaps[0],far=gaps[Math.floor(gaps.length*.9)]
   out.push(['plates after hitting the '+name,{near,far},near>-.003&&far<.1])}
  CITY.crash.repair();const left=Math.abs(sum()-whole);out.push(['repaired',{near:left,far:left},left<.001])
  // driving into the tail of another car, one of each kind, dents it there and nowhere else
  for(const kind of kinds){
   const [x,z]=at(0,14+FLEET[kind].half[1]),o={kind,x,z,r:A,paint:[1,1,1],tag:0,edges:[]};standFleet(o);nearbyCars.push(o)
   run('into the back of a '+kind,[],0,14,1.5,gas,q=>{const [hit,other]=o.dents||[[],[]];q.other=o.dents&&`pushed in ${Math.abs(hit[3]*100).toFixed(0)} cm`;return q.dented&&Math.abs(hit[1])>FLEET[kind].half[1]*.8&&Math.abs(hit[3])>.05&&hit[1]*hit[3]<0&&!other[2]&&!other[3]});nearbyCars.length=0}
  for(const kind of kinds)if(kind!=='bus'){
   const [x,z]=at(0,14+FLEET[kind].half[0]),o={kind,x,z,r:A+Math.PI/2,paint:[1,1,1],tag:0,edges:[]};standFleet(o);nearbyCars.push(o)
   run('into the side of a '+kind,[],0,18,1.5,gas,q=>{const [hit]=o.dents||[[]];q.other=o.dents&&`pushed in ${Math.abs(hit[2]*100).toFixed(0)} cm`;return Math.abs(hit[0])>FLEET[kind].half[0]*.8&&Math.abs(hit[2])>SHATTER&&hit[0]*hit[2]<0});nearbyCars.length=0}
  // Some things are lifted onto the hills by the graphics card, others carry their own height. The shadow has to do as its owner does, or it lies metres away
  const lifted=m=>!!m?.userData.onLand&&m.customProgramCacheKey()[0]==='L',loose=[];S.traverse(o=>{if(o.isMesh&&o.castShadow&&lifted([o.material].flat()[0])!==lifted(o.customDepthMaterial))loose.push(o)})
  out.push(['shadows as high as what throws them',{loose:loose.length},!loose.length])
  cars.forEach(c=>nearbyCars.push(c));return out})
 results.push(...await page.evaluate(()=>{
  const out=[],say=(name,ok,text)=>out.push([name,{text},ok]),mm=v=>(v*1000).toFixed(0)+' mm',{crash}=CITY,none=[0,0,0,0]
  const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]],dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],mix=(t,k)=>[0,1,2].map(i=>t[0][i]*k[0]+t[1][i]*k[1]+t[2][i]*k[2]),face=t=>{const n=cross(sub(t[1],t[0]),sub(t[2],t[0])),l=Math.hypot(...n);return l<1e-9?null:n.map(k=>k/l)}
  // The triangles of a car before (p) and after a dent (q). What covered another one by up to 5 cm must go on covering it, and
  // what stood in front of the paint must not end up much further in front of it. Returns how far that goes wrong, and where
  function fit(all){
   const C=.06,cells=new Map(),key=(x,y,z)=>x+','+y+','+z
   for(const t of all){const [a,b]=[Math.min,Math.max].map((f,k)=>[0,1,2].map(i=>Math.floor((f(t.p[0][i],t.p[1][i],t.p[2][i])+(k?.03:-.03))/C)));for(let x=a[0];x<=b[0];x++)for(let y=a[1];y<=b[1];y++)for(let z=a[2];z<=b[2];z++){const k=key(x,y,z),l=cells.get(k);l?l.push(t):cells.set(k,[t])}}
   const over=(p,{p:t,n})=>{const u=sub(t[1],t[0]),v=sub(t[2],t[0]),w=sub(p,t[0]),uu=dot(u,u),vv=dot(v,v),uv=dot(u,v),wu=dot(w,u),wv=dot(w,v),d=uu*vv-uv*uv,s=(vv*wu-uv*wv)/d,r=(uu*wv-uv*wu)/d;return s>=0&&r>=0&&s+r<=1?dot(w,n):null}
   let through=[0],off=[0]
   for(const t of all)for(const k of [[1/3,1/3,1/3],[.98,.01,.01]]){
    const p=mix(t.p,k),q=mix(t.q,k)
    for(const o of cells.get(key(...p.map(v=>Math.floor(v/C))))||[]){
     if(o===t||dot(o.n,t.n)<.5)continue
     const h=over(p,o);if(h===null)continue
     const now=dot(sub(q,o.q[0]),o.m)
     if(h<-.0006&&h>-.05&&now>through[0])through=[now,`${t.name} through ${o.name}`,p]
     if(o.name==='paint'&&t.name!=='paint'&&h>0&&h<.03&&now-h>off[0])off=[now-h,t.name,p]}}
   const tell=([d,what,at])=>`${mm(d)}${what?` (${what} at ${at.map(v=>v.toFixed(2))})`:''}`;return {ok:through[0]<.02&&off[0]<.06,bad:Math.max(through[0]/.02,off[0]/.06),text:`comes through ${tell(through)}, stands off ${tell(off)}, ${all.length} pieces`}}
  const triangle=(name,p,q,s)=>{let n=face(p),m=face(q);if(!n||!m)return null;if(dot(n,s)<0){n=n.map(v=>-v);m=m.map(v=>-v)}return {name,p,q,n,m}}
  // the cars that are drawn many at a time are bent by the graphics card. This is the same sum, see DENTS_V in index.html
  const GIVE=1.03,give=name=>/^(paint|cloth|dash|lining|helm)/.test(name)?GIVE:/^plate/.test(name)?2-GIVE:1
  for(const kind of kinds){
   const {half:[W,L],axles,wheel,wheel2=wheel,crush}=FLEET[kind],sill=crush.sill.value,track=crush.track.value,model=dentedModel(kind,2)
   const push=(dents,x,y,z)=>dents.reduce((s,d)=>{const k=crash.pushedIn(d,sill,x,y,z);return [s[0]+d[2]*k,s[1]+d[3]*k]},[0,0])
   const pieces=(dents,skip)=>{const all=[];for(const {geometry:g} of model.made){const P=g.attributes.position.array,N=g.attributes.normal.array,H=g.attributes.hub.array,ix=g.index.array
    for(const [name,start,count] of g.userData.parts){if(skip.test(name))continue
     for(let i=start;i<start+count;i+=3){const t=[ix[i],ix[i+1],ix[i+2]],p=t.map(j=>[P[3*j],P[3*j+1],P[3*j+2]]);all.push([H[t[0]]<90?'wheel':name,p,t,N])}}}return all}
   const bend=(dents,name,v)=>{
    if(name!=='wheel'){const [u,w]=push(dents,...v),k=give(name);return [v[0]+u*k,v[1],v[2]+w*k]}
    const s=Math.sign(v[0])*track,[u,w]=push(dents,s,.62,axles[v[2]<0?0:1]),R=v[2]<0?wheel:wheel2,lean=-.5*u,x=v[0]-s,y=v[1]-R;return [s+x*Math.cos(lean)-y*Math.sin(lean)+u,R+x*Math.sin(lean)+y*Math.cos(lean),v[2]+w]}
   const places={front:[.45*W,-L,0,.38],nose:[0,-L,0,.38],back:[-.3*W,L,0,-.38],side:[W,-.2,-.2,0],'front wing':[-W,axles[0]-.35,.3,0],'rear wing':[-W,axles[1]+.35,.3,0]}
   let worst=null;for(const [place,hit] of Object.entries(places)){
    const dents=[hit,none],all=[];for(const [name,p,t,N] of pieces(dents,/^(shirt|skin|hair|tyre|helm|dash|glass)/)){
     if(name==='wheel'||Math.min(p[0][1],p[1][1],p[2][1])>sill||!push(dents,...mix(p,[1/3,1/3,1/3])).some(v=>Math.abs(v)>.007))continue
     const o=triangle(name,p,p.map(v=>bend(dents,name,v)),[0,1,2].map(k=>t.reduce((s,j)=>s+N[3*j+k],0)));if(o)all.push(o)}
    const r=fit(all);if(!(worst?.bad>r.bad))worst={...r,text:place+': '+r.text}}
   say(kind+' dented all round',worst.ok,'worst from the '+worst.text)
   // seen from the side, the inside of the car must not come out through a wheel that has been pushed in
   let bare=0;for(const [axle,side,hit] of [[0,1,[W,axles[0],-.3,0]],[0,-1,[-W,axles[0]-.4,.3,0]],[1,-1,[-W,axles[1],.3,0]],[1,1,[W,axles[1]+.4,-.3,0]]]){
    const dents=[hit,none],c=axles[axle],R=axle?wheel2:wheel,near=pieces(dents,/^glass/).filter(([,p])=>p.some(v=>v[0]*side>.3&&v[1]<2*R+.1&&Math.abs(v[2]-c)<R+.5)).map(([name,p])=>[name,p,p.map(v=>bend(dents,name,v))]),shift=push(dents,side*track,.62,c)[1]
    const first=(k,y,z)=>{let far=-9,name='';for(const t of near){const [p,q,r]=t[k],d=(q[1]-p[1])*(r[2]-p[2])-(q[2]-p[2])*(r[1]-p[1]);if(Math.abs(d)<1e-12)continue;const u=((y-p[1])*(r[2]-p[2])-(z-p[2])*(r[1]-p[1]))/d,v=((q[1]-p[1])*(z-p[2])-(q[2]-p[2])*(y-p[1]))/d;if(u<0||v<0||u+v>1)continue;const x=side*(p[0]+(q[0]-p[0])*u+(r[0]-p[0])*v);if(x>far){far=x;name=t[0]}}return name}
    for(let i=-7;i<8;i++)for(let j=-7;j<8;j++){const y=i/7.6*R,z=j/7.6*R;if(Math.hypot(y,z)<R*.95&&first(1,R+y,c+z)==='wheel'&&/cloth|dash|lining/.test(first(2,R+y,c+z+shift)))bare++}}
   say(kind+', its wheels pushed in',!bare,`${bare} places where the inside shows through`)}
  // the graphics card and the sums above must agree on where a point goes, and on which lamps and mirrors are gone
  {const N=512,g=new T.BufferGeometry(),set=(k,n,f)=>g.setAttribute(k,new T.BufferAttribute(Float32Array.from({length:n*N},f),n)),target=new T.WebGLRenderTarget(N,1,{type:T.FloatType}),scene=new T.Scene();let far=0,wrong=0
   const o=new T.Points(g);o.frustumCulled=false;scene.add(o);set('at',1,(_,i)=>i);set('hub',1,()=>99)
   for(const kind of kinds){
    const {half:[W,L],crush}=FLEET[kind],r=(a,b)=>a+Math.random()*(b-a),dents=[[.6*W,-L,.02,.3],[-W,crush.mirror.value.y<9&&crush.mirror.value.x<5?crush.mirror.value.y+.2:0,.18,-.01]],lost=crash.lost(kind,dents).filter(q=>Math.abs(q.from[0])<5) // the bus has no mirrors
    // the first points are the middles of the lamps, and the mirrors. The others keep clear of the mirrors, which fold away
    set('position',3,(_,i)=>{const n=Math.floor(i/3),k=i%3,q=lost[n];return q?q.from[k]:k===0?r(-1,1)*Math.min(W,crush.mirror.value.x):k===1?r(.2,crush.sill.value+.1):r(-L,L)});set('look',4,(_,i)=>{const q=lost[Math.floor(i/4)];return i%4===3&&q&&q.what<2?q.what+1:0})
    for(const [k,d] of [['dentA',dents[0]],['dentB',dents[1]]])set(k,4,(_,i)=>d[i%4])
    o.material=new T.ShaderMaterial({uniforms:{...crush,give:{value:1}},vertexShader:DENTS_V+'attribute float at;varying vec4 where;void main(){vec3 p=position;crush(p);where=vec4(p.x-position.x,p.z-position.z,smashed()?1.:0.,snapped(dentA)||snapped(dentB)?1.:0.);gl_PointSize=1.;gl_Position=vec4((at+.5)/'+N+'.*2.-1.,0.,0.,1.);}',fragmentShader:'varying vec4 where;void main(){gl_FragColor=where;}'})
    renderer.setRenderTarget(target);renderer.render(scene,cam);const px=new Float32Array(4*N);renderer.readRenderTargetPixels(target,0,0,N,1,px);renderer.setRenderTarget(null)
    const P=g.attributes.position.array;for(let i=lost.length;i<N;i++){const [x,y,z]=P.subarray(3*i,3*i+3);let u=0,w=0;for(const d of dents){const k=crash.pushedIn(d,crush.sill.value,x,y,z);u+=d[2]*k;w+=d[3]*k}far=Math.max(far,Math.hypot(px[4*i]-u,px[4*i+1]-w))}
    lost.forEach((q,i)=>{if((px[4*i+(q.what<2?2:3)]>.5)!==q.gone)wrong++})}
   target.dispose();say('graphics card and crash.js agree',far<.002&&!wrong,`${(far*1000).toFixed(2)} mm apart, ${wrong} lamps or mirrors gone in only one of them`)}
  // the Golf is bent here, point by point
  {crash.repair();const parts=hull.children.filter(o=>o.isMesh&&o.material!==carMats.lining&&o.material!==carMats.glass),rest=parts.map(o=>o.geometry.attributes.position.array.slice()),norm=parts.map(o=>o.geometry.attributes.normal.array.slice()),v=new T.Vector3(),nameOf=o=>Object.keys(carMats).find(k=>carMats[k]===o.material)||(o.geometry.type==='PlaneGeometry'?'plate':'lamp')
   for(const [name,hit,times] of [['nose',{at:[0,-1.94],n:[0,1],flat:true},1],['nose, three times',{at:[.3,-1.94],n:[0,1],flat:true},3],['corner of the nose',{at:[-.6,-1.94],n:[.5,.866]},2],['tail',{at:[0,1.94],n:[0,-1],flat:true},2],['corner of the tail',{at:[.6,1.94],n:[-.4,-.9165]},2],['side',{at:[.82,-.1],n:[-1,0],sides:[-1.4,1.3]},2]]){
    for(let i=0;i<times;i++)crash.dent(14,{x:pos.x,z:pos.z,nx:0,nz:1,...hit})
    const all=[];parts.forEach((o,k)=>{o.updateMatrix();const P=rest[k],Q=o.geometry.attributes.position.array,ix=o.geometry.index.array,at=(A,j)=>v.fromArray(A,3*j).applyMatrix4(o.matrix).toArray(),name=nameOf(o)
     for(let i=0;i<ix.length;i+=3){const t=[ix[i],ix[i+1],ix[i+2]];if(t.every(j=>P[3*j]===Q[3*j]&&P[3*j+2]===Q[3*j+2]))continue
      const s=v.fromArray([0,1,2].map(e=>t.reduce((s,j)=>s+norm[k][3*j+e],0))).transformDirection(o.matrix).toArray(),q=triangle(name,t.map(j=>at(P,j)),t.map(j=>at(Q,j)),s);if(q)all.push(q)}})
    const r=fit(all);say('Golf, '+name,r.ok,r.text+`, ${crash.broken.lamps} headlamps broken`);if(name==='nose, three times'&&!crash.broken.lamps)say('its headlamps break',false,'none did');crash.repair()}
   const left=Math.max(...parts.map((o,k)=>o.geometry.attributes.position.array.reduce((m,v,i)=>Math.max(m,Math.abs(v-rest[k][i])),0)));say('Golf mended',left<1e-6&&!crash.broken.lamps,mm(left)+' left')}
  // the lettering of the armed response goes in with the doors, and comes back
  {const kit=CITY.patrol.named('adt').livery(),sheets=[];kit.traverse(o=>{if(o.isMesh&&o.material.map)sheets.push(o)});const was=sheets.map(o=>o.geometry.attributes.position.array.slice()),{half:[W],crush}=FLEET.bakkie,d=[W,-.2,-.2,0];let far=0,moved=0
   crash.follow(kit,'bakkie',[d,none]);sheets.forEach((o,k)=>{const p=o.geometry.attributes.position.array;for(let i=0;i<p.length;i+=3){const [x,y,z]=was[k].subarray(i,i+3),u=d[2]*crash.pushedIn(d,crush.sill.value,x+o.position.x,y+o.position.y,z+o.position.z);far=Math.max(far,Math.abs(p[i]-x-u));moved=Math.max(moved,Math.abs(u))}})
   crash.follow(kit,'bakkie',null);const left=Math.max(...sheets.map((o,k)=>o.geometry.attributes.position.array.reduce((m,v,i)=>Math.max(m,Math.abs(v-was[k][i])),0)));S.remove(kit)
   say('lettering of the armed response',sheets.length>2&&far<.001&&moved>.1&&left<1e-6,`${mm(moved)} in with the doors, ${mm(far)} from them, ${mm(left)} left when mended`)}
  return out}))
 for(const [name,q,ok] of results)console.log(ok?'ok  ':'BAD ',name.padEnd(42),q.text!==undefined?q.text:q.loose!==undefined?`${q.loose} that are not`:q.far!==undefined?`${(q.near*100).toFixed(1)} to ${(q.far*100).toFixed(1)} cm off`:`ahead ${q.ahead.toFixed(1)} m, ${q.speed.toFixed(0)} km/h, dented ${q.dented}, ${(q.deep*100).toFixed(1)} cm inside${q.other?', other car '+q.other:''}${q.side?', '+q.side:''}`)
 for(const e of errors)console.log('BAD  error on the page:',e)
 await browser.close();process.exit(errors.length||results.some(q=>!q[2])?1:0)})()
