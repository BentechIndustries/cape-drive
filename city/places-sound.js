'use strict'
// ---------------------------------------------------------------- every place sounds like itself
// What is heard all the time where the player is: waves on every shore, water against the quays, wind on the mountain, leaves in
// the woods, the hum of the town, distant traffic, voices where people are, crickets at night. And now and then, from one side: gulls,
// doves, sparrows, hadedas, starlings on the rocks, guineafowl, a ship's horn. No place is named here. It all follows from the
// coast, the heights, the woods, the streets and the people, so a new area has its sounds by itself.
// Waves, hum and distant traffic are recordings from index.html. The rest is worked out here once, after the first key press, a
// piece at a time. LOUD holds the volume of each. The slider for the surroundings sets them all.
{
const LOUD={waves:.92,surf:.2,lap:.22,wind:.34,leaves:.16,hum:.7,cars:.3,voices:.2,crickets:.07}
const CALLS={ // how loud, how many seconds between two of them on average where there are most, and how far off they are
 gull:{loud:.2,every:7,far:[18,70]},dove:{loud:.13,every:13,far:[12,45]},chirp:{loud:.09,every:4,far:[6,30]},hadeda:{loud:.24,every:55,far:[25,80]},
 starling:{loud:.12,every:9,far:[12,60]},guinea:{loud:.12,every:40,far:[20,60]},ship:{loud:.2,every:110,far:[200,400]},clink:{loud:.05,every:3,far:[10,40]}}
const LOOK=.35 // seconds between two looks at the place
let ctx,ready=false,loops={},calls={},place=null,look=0,echo,wait={}

// ---- making the sounds
let noise,between,filter,wander,even,once,round,RATE
const wave=(p,rich)=>{let x=0;for(let k=1;k<=rich;k++)x+=Math.sin(2*PI*p*k)/k;return x}
// a tune of short glides, as [from second, to second, Hz at the start, Hz in the middle, Hz at the end, loudness]
function sung(notes,rich,rough=()=>1,air=0){
 let p=0,end=Math.max(...notes.map(n=>n[1]));return once(end+.05,t=>{
  let n=notes.find(n=>t>=n[0]&&t<n[1]);if(!n)return 0
  let k=(t-n[0])/(n[1]-n[0]),f=(1-k)**2*n[2]+2*k*(1-k)*n[3]+k*k*n[4];p+=f/RATE
  return n[5]*Math.min(1,k/.12,(1-k)/.22)*rough(t)*(wave(p,rich)+air*noise())})}
const MAKE={
 gull(){let q=between(.92,1.08),n=2+Math.floor(Math.random()*4),notes=[],at=0;for(let i=0;i<n;i++){let long=i?between(.2,.27):between(.42,.6);notes.push([at,at+long,820*q,1500*q,900*q,1-.08*i]);at+=long+between(.06,.1)}
  let band=filter('band',2300,1.1),tune=sung(notes,7,()=>1+.1*noise(),.05);return tune.map(x=>.5*x+band(x))},
 // the ring-necked dove: work HARDer, work HARDer
 dove(){let q=between(.95,1.06),notes=[];for(let i=0;i<4;i++){let t=i*.98;notes.push([t,t+.13,560*q,590*q,570*q,.55],[t+.19,t+.55,640*q,720*q,600*q,1],[t+.62,t+.8,540*q,560*q,530*q,.5])}
  return sung(notes,2,t=>.72+.28*Math.sin(2*PI*27*t))},
 chirp(){let q=between(.85,1.2),notes=[],at=0,n=2+Math.floor(Math.random()*6);for(let i=0;i<n;i++){let long=between(.045,.1),f=between(3000,4300)*q;notes.push([at,at+long,f,f*between(1.05,1.35),f*between(.75,.95),between(.5,1)]);at+=long+between(.05,.17)}return sung(notes,1)},
 // haa, haa, haa-de-dah: loud, nasal and grating
 hadeda(){let q=between(.94,1.05),notes=[[0,.3,430*q,640*q,470*q,.8],[.42,.75,440*q,680*q,480*q,1],[.86,1.16,470*q,720*q,520*q,1],[1.19,1.33,560*q,600*q,520*q,.8],[1.37,1.75,520*q,560*q,380*q,.9]]
  let a=filter('band',1250,2.2),b=filter('band',2500,2.6),rough=wander(70);return sung(notes,12,()=>1+.55*rough(),.12).map(x=>.35*x+a(x)+.7*b(x))},
 starling(){let q=between(.92,1.1);return sung([[0,.34,2150*q,2700*q,1900*q,1],[.4,.62,2400*q,2500*q,1750*q,.6]].slice(0,1+Math.round(Math.random())),1)},
 guinea(){let a=filter('band',1900,1.6),notes=[],at=0;for(let i=0;i<9;i++){let long=between(.05,.07);notes.push([at,at+long,900,1150,850,between(.6,1)]);at+=long+between(.09,.13)}for(let i=0;i<3;i++){notes.push([at,at+.09,800,850,900,.7],[at+.12,at+.34,1000,1500,1600,.9]);at+=.5}
  return sung(notes,9,()=>1+.3*noise(),.15).map(x=>.3*x+a(x))},
 ship(){let low=filter('low',420,.7),p=0;return once(3.6,t=>{p+=92/RATE;return low(wave(p,9)+.7*wave(p*1.26,7))*Math.min(1,t/.35,(3.6-t)/.9)})},
 clink(){let f=between(1900,3100),n=1+Math.floor(Math.random()*3),at=[0,between(.12,.3),between(.35,.7)].slice(0,n);return once(1.1,t=>{let x=0;for(let a of at)if(t>a){let u=t-a;x+=Math.exp(-u*22)*(Math.sin(2*PI*f*u)+.5*Math.sin(2*PI*f*2.76*u))}return x})},
 lap(){let low=filter('low',520,.8),slap=filter('band',1100,.8),a=wander(.9),b=wander(2.6);return round(7,()=>{let n=noise();return low(n)*(.35+Math.max(0,a()))+.8*slap(n)*Math.max(0,b()-.25)})},
 wind(){let deep=filter('low',210,.8),mid=filter('band',430,1.3),thin=filter('band',900,2.4),a=wander(.35),b=wander(1.1);return round(9,()=>{let n=noise(),g=Math.max(.2,.8+.4*a()+.2*b());return g*deep(n)+.7*g*g*mid(n)+.22*g*g*g*thin(n)})},
 leaves(){let a=filter('band',2600,.6),b=filter('band',5200,.7),gust=wander(.5),stir=wander(7);return round(8,()=>{let n=noise(),g=Math.max(.12,.6+.45*gust());return g*(1+.3*stir())*(a(n)+.6*g*b(n))})},
 // field crickets: each trills on a note of its own, three pulses at a time
 crickets(){let them=Array.from({length:7},()=>({f:between(3900,4700),each:between(.42,.75),from:Math.random(),k:between(.3,1)}));return round(6,t=>{let x=0;for(let {f,each,from,k} of them){let u=((t+from)%each)/.042;if(u<3)x+=k*Math.sin(PI*(u%1))**2*Math.sin(2*PI*f*t)}return x})}}
// Many people talking, too far off to follow: one more voice in each piece of work, laid over the others. The vowels come from three
// bands over a buzzing throat
const CROWD=9,TALK=7
function* voices(){
 let sum=new Float32Array(Math.round(TALK*RATE))
 for(let n=0;n<CROWD;n++){
  let high=n%2?between(180,240):between(95,140),p=0,vowel=[500,1500,2500],bands,left=0,tone=high,loud=0,want=0,hush=between(.5,2)
  let one=round(TALK,()=>{
   if((left-=1/RATE)<0){left=between(.09,.24);hush-=left;let off=hush<0;if(hush<-between(.3,1.2))hush=between(.8,2.6);want=off?0:between(.4,1);tone=high*between(.86,1.22);let k=Math.random();vowel=[300+450*Math.random(),900+1300*k,2300+400*k];bands=vowel.map((f,i)=>filter('band',f,[5,8,9][i]))}
   loud+=(want-loud)*.0012;p+=tone/RATE;let x=loud*(wave(p,8)*.5+.12*noise());return bands[0](x)+.6*bands[1](x)+.25*bands[2](x)})
  let k=between(.35,1)/CROWD;for(let i=0;i<sum.length;i++)sum[i]+=k*one[i]
  yield null}
 yield sum}
const LOOPED=['lap','wind','leaves','crickets']
// ---- starting it all
const buffer=data=>{let b=ctx.createBuffer(1,data.length,RATE);b.copyToChannel(even(data,.8),0);return b}
// A loop is played twice at once, from other points and hardly faster, one more to the left and one more to the right: that is wide
// where one alone comes out of the middle of the head. to: the groups of the mix it goes to
function loop(name,b,to=['street']){
 let tone=ctx.createBiquadFilter();tone.type='lowpass';tone.Q.value=-3;tone.frequency.value=18000
 let sides=[-1,1].map(s=>{let src=ctx.createBufferSource(),pan=ctx.createStereoPanner();src.buffer=b;src.loop=true;src.playbackRate.value=s<0?.985:1.02;pan.pan.value=.7*s;src.connect(pan).connect(tone);src.start(0,(s<0?0:.47)*b.duration);return pan})
 let outs=to.map(group=>{let g=ctx.createGain();g.gain.value=0;tone.connect(g).connect(CITY.mix(group));return g})
 loops[name]={tone,sides,outs}}
function begin(){
 ctx=motorCtx;({noise,between,filter,wander,even,once,round,RATE}=CITY.noises)
 // open air: a little of every call comes back late and dull, which puts it at a distance
 let n=Math.round(1.6*ctx.sampleRate),b=ctx.createBuffer(2,n,ctx.sampleRate);for(let c of [0,1]){let d=b.getChannelData(c),l=0;for(let i=0;i<n;i++){l+=(noise()-l)*.3;d[i]=l*Math.exp(-4.5*i/n)}}
 echo=ctx.createConvolver();echo.buffer=b;echo.connect(CITY.mix('street'))
 for(let [name,clip,to] of [['waves',surf],['hum',city9,['street','room']],['cars',passing9]])
  ctx.decodeAudioData(Uint8Array.from(atob(clip.src.split(',')[1]),c=>c.charCodeAt(0)).buffer).then(got=>{ // without the silence that MP3 puts at both ends
   let edge=Math.round(.06*got.sampleRate),d=got.getChannelData(0).slice(edge,got.length-edge),fade=Math.round(.5*got.sampleRate),m=d.length-fade,b=ctx.createBuffer(1,m,got.sampleRate),out=b.getChannelData(0);out.set(d.subarray(fade))
   for(let i=0;i<fade;i++){let t=i/fade*PI/2;out[m-fade+i]=d[m+i]*Math.cos(t)+d[i]*Math.sin(t)}
   loop(name,b,to)}).catch(()=>console.warn('Could not load a sound of the surroundings',name))
 let jobs=[...LOOPED,...Object.keys(CALLS).flatMap(name=>Array(name==='ship'?1:4).fill(name))],crowd=voices()
 ;(function next(){
  let name=jobs.shift()
  if(name){let b=buffer(MAKE[name]());if(CALLS[name])(calls[name]??=[]).push(b);else loop(name,b)}
  else{let {value,done}=crowd.next();if(value)loop('voices',buffer(value),['street','room']);if(done){ready=true;return}}
  setTimeout(next,25)})()}

// ---- where is the sea? All stretches of shore, [x, z, u, v, whether it is the harbour], looked for a few at a time
const shores=[],finding=(function*(){
 let n=0
 for(let [lines,dock] of [[[CITY.land.coast,...CITY.coast],false],[HARBOUR.sea.flat(),true]])for(let p of lines)for(let i=0;i<p.length;i++){
  let [x,z]=p[i],[u,v]=p[(i+1)%p.length],l=hypot(u-x,v-z);if(l<.5)continue
  let a=(v-z)/l*7,b=(x-u)/l*7,mx=(x+u)/2,mz=(z+v)/2
  if(dock||CITY.openSea(mx+a,mz+b)||CITY.openSea(mx-a,mz-b))shores.push([x,z,u,v,dock]) // the rest is the edge of the map on land
  if(!(++n%12))yield}})()
let found=false
function shoreFrom(x,z,dock){
 let best=1e6,X=x,Z=z
 for(let s of shores)if(s[4]===dock){let dx=s[2]-s[0],dz=s[3]-s[1],t=clamp(((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1),0,1),u=s[0]+t*dx,v=s[1]+t*dz,d=hypot(x-u,z-v);if(d<best){best=d;X=u;Z=v}}
 return {d:best,x:X,z:Z}}
let parks=null
const inPark=(x,z)=>(parks??=[...G,...CITY.greens()].map(p=>({p,x0:Math.min(...p.map(q=>q[0])),x1:Math.max(...p.map(q=>q[0])),z0:Math.min(...p.map(q=>q[1])),z1:Math.max(...p.map(q=>q[1]))}))).some(o=>x>o.x0&&x<o.x1&&z>o.z0&&z<o.z1&&inside(x,z,o.p))
const smooth=(x,a,b)=>{let k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)}

// ---- what is here, 0 to 1 each
function survey(x,z){
 let y=walk?onfoot.hero.y:ride.y,sea=shoreFrom(x,z,false),dock=shoreFrom(x,z,true),{shops,homes}=around(x,z),built=0,street=1-smooth(roadAt(x,z)[0],12,130),high=smooth(y,110,420)
 // what stands about: the tables of around() only know the first part of the map, so the houses themselves count too
 for(let [r,k] of [[14,.1],[30,.08]])for(let i=0;i<8;i++)if(houseAt(x+r*cos(i*PI/4),z+r*sin(i*PI/4)))built+=k
 homes=Math.max(homes,Math.min(1,1.6*built))
 let trees=0;for(let [a,b] of [[0,0],[20,0],[-20,0],[0,20],[0,-20]])if(CITY.canopy?.(x+a,z+b))trees+=.2
 let green=Math.max(trees,inPark(x,z)?.7:0),town=clamp(.25+.55*shops+.4*homes,0,1)*(.12+.88*street)*(1-.8*high)
 let near=0;for(let h of people)if(!h.rag){let d=hypot(h.x-x,h.z-z);if(d<32)near+=1-d/32}
 let moving=0;for(let o of vehicles)if(o.speed>2){let d=hypot(o.x-x,o.z-z);if(d<260)moving+=1-d/260}
 return {sea:hypot(sea.d,Math.max(0,y-4)),dock:hypot(dock.d,Math.max(0,y-4)),seaAt:sea,dockAt:dock,shops,homes,street,high,trees,green,town,crowd:clamp(near/7,0,1),moving:clamp(moving/9,0,1)}}

// ---- playing it
function level(name,value,slow=.4,dull){
 let o=loops[name];if(!o)return
 let t=ctx.currentTime;o.outs[0].gain.setTargetAtTime(value*LOUD[name]*ambient9.value/100,t,slow);if(dull)o.tone.frequency.setTargetAtTime(dull,t,slow)}
// a shore lies to one side when it is some way off, and all round when somebody stands in it
function turn(name,at,d){let o=loops[name];if(!o)return;let side=CITY.mix.side(at.x,at.z,12)*smooth(d,6,45),wide=.7-.45*smooth(d,40,250);o.sides.forEach((p,i)=>p.pan.setTargetAtTime(clamp(side*.75+(i?wide:-wide),-1,1),ctx.currentTime,.12))}
function call(name){
 let {loud,far}=CALLS[name],list=calls[name];if(!list)return
 let r=Math.random()*2*PI,d=between(...far),x=cam.position.x+d*sin(r),z=cam.position.z+d*cos(r)
 if(name==='ship'){x=place.dockAt.x;z=place.dockAt.z}
 let src=ctx.createBufferSource(),tone=ctx.createBiquadFilter(),gain=ctx.createGain(),side=ctx.createStereoPanner(),back=ctx.createGain(),k=1-.6*(d-far[0])/(far[1]-far[0]),from=CITY.mix.side(x,z)
 src.buffer=list[Math.floor(Math.random()*list.length)];src.playbackRate.value=between(.95,1.06);tone.type='lowpass';tone.Q.value=-3;tone.frequency.value=12000/(1+d/40)
 gain.gain.value=loud*k*ambient9.value/65;back.gain.value=.5*(1-.5*k);side.pan.value=from
 if(name==='hadeda'||name==='gull')side.pan.linearRampToValueAtTime(clamp(from+between(-.7,.7),-.9,.9),ctx.currentTime+src.buffer.duration) // on the wing
 src.connect(tone).connect(gain).connect(side).connect(CITY.mix('street'));gain.connect(back).connect(echo);src.onended=()=>{side.disconnect();back.disconnect()};src.start()}
// how much of each there is here at this hour, 0 to 1
function wanted(p){
 let day=1-night,low=sunAt(hour).y,edge=1-smooth(Math.abs(low-.12),.05,.4),shore=1-smooth(Math.min(p.sea,p.dock),40,260),garden=clamp(p.homes*.7+p.green,0,1)*(1-p.high)
 return {gull:day*shore,dove:day*garden*(1-.6*shore),chirp:day*clamp(garden+.15*p.shops,0,1)*(1+.6*edge),hadeda:day*garden*(1-.8*shore)*(.35+edge),
  starling:day*smooth(p.high,.05,.6)*(1-.7*p.trees),guinea:day*p.green*(1-p.high)*(1-shore)*(1-p.trees*.6),ship:1-smooth(p.dock,150,900),clink:1-smooth(p.dock,25,110)}}
function step(dt,x,z){
 if(!ctx){if(!motorCtx||!CITY.noises)return;begin()}
 if(!found)for(let end=performance.now()+1.2;performance.now()<end;)if(finding.next().done){found=true;break}
 if(!dt||muted||paused||launching||ctx.state!=='running')return
 if((look-=dt)<0||!place){
  look=LOOK;let p=place=survey(x,z),hush=CITY.danger?.hush??1,busy=.4+.6*busyAt('homes',hour),siren=CITY.police?.siren?.()??1e9,under=1-.35/(1+(siren/60)**2)
  level('waves',under/(1+(p.sea/26)**1.7)+LOUD.surf*(1-smooth(p.sea,60,900)),.4,300+15000/(1+(p.sea/45)**1.4))
  level('lap',1-smooth(p.dock,3,60),.4,9000/(1+p.dock/30))
  level('hum',p.town*busy*hush*under*(1-.35*smooth(45-p.sea,0,45)),.6)
  level('cars',p.moving*(.35+.65*p.street)*under,.8,900+1700*p.street)
  level('voices',Math.max(p.crowd,.5*p.shops*busyAt('shops',hour)*p.crowd**.5)*(1-p.high),.6,3600)
  level('wind',clamp(.06+.94*p.high+.25*(1-smooth(p.sea,20,200)),0,1)*(1-.45*p.trees),.9)
  level('leaves',clamp(.85*p.trees+.3*p.green,0,1),.9)
  level('crickets',smooth(night,.5,1)*clamp(p.green+.5*p.homes+.5*(1-p.street),0,1)*(1-smooth(p.high,.5,1)),1.5)}
 turn('waves',place.seaAt,place.sea);turn('lap',place.dockAt,place.dock)
 if(!calls.clink)return
 let much=wanted(place)
 for(let name in CALLS){ // the wait runs faster where there is more of it
  wait[name]??=CALLS[name].every*Math.random();if(!(much[name]>.04))continue
  if((wait[name]-=dt*much[name])<0){wait[name]=CALLS[name].every*between(.4,1.6);call(name)}}}
// inside a building, where this is all there is: how loud its hum is, and how many people are about, 0 to 1
function indoors(hum,crowd=0){
 if(!ctx)return
 CITY.mix.indoors(true);place=null
 for(let [name,value] of [['hum',hum],['voices',crowd*LOUD.voices*1.3]])loops[name]?.outs[1].gain.setTargetAtTime(value*ambient9.value/100,ctx.currentTime,.3)}
CITY.placeSounds={step,indoors,survey,call,LOUD,CALLS,wanted,state:()=>({ready,found,shores:shores.length,place,levels:Object.fromEntries(Object.entries(loops).map(([k,o])=>[k,o.outs[0].gain.value]))})}
}
