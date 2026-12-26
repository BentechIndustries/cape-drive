'use strict'
// ---------------------------------------------------------------- what the Golf sounds like apart from its engine
// Skids, hard braking, nitro, landings and the ground under the wheels. The tyres are recordings, in
// city/skid-data.js: made up from a few steady tones a skid sounds like a train, and made up from noise, grass sounds like rain or
// thunder. Every other sound is worked out here once, after the first key press, a piece at a time. In index.html, advance() tells `feel` what the tyres are doing at
// each step of the physics, rideOn() tells `land` how hard the car comes down, and draw() calls `step` once a frame.
// LOUD holds the volume of each sound.
{
const LOUD={turn:.065,lock:.08,scrub:.08,grit:.2,grass:.3,jet:.2,road:.08,light:.55,release:.26,bump:.8}
const RATE=32000,LOOPS=['scrub','jet','road']
const clips={},loops={}
let ctx,bus,tone,ready=false
// the hardest moment since the last frame, and the levels that follow it
const now={on:false,slip:0,lock:0,loose:false,air:false,burn:false,speed:0},level={slip:0,lock:0}
let burning=0,surface='paving',look=0,settled=0,pitch=1

// ---- making the sounds
const noise=()=>Math.random()*2-1,between=(a,b)=>a+(b-a)*Math.random()
// a filter with two poles, for noise: low, band or high
function filter(kind,hz,q=.7){
 let low=0,band=0,f=2*Math.sin(Math.PI*Math.min(hz,RATE/6.5)/RATE),damp=1/q
 return x=>{low+=f*band;let high=x-low-damp*band;band+=f*high;return kind==='low'?low:kind==='band'?band*damp:high}}
// a value that wanders about nought, `hz` times a second or so
function wander(hz){let k=1-Math.exp(-2*Math.PI*hz/RATE),gain=Math.sqrt((2-k)/k)*.6,at=0;return()=>{at+=k*(noise()-at);return at*gain}}
function even(data,peak){let top=1e-6;for(let x of data)top=Math.max(top,Math.abs(x));for(let i=0;i<data.length;i++)data[i]*=peak/top;return data}
function once(seconds,sample){let d=new Float32Array(Math.round(seconds*RATE)),end=RATE*.012;for(let i=0;i<d.length;i++)d[i]=sample(i/RATE)*Math.min(1,(d.length-i)/end);return d}
// the end is blended into the beginning, so that it goes round without a click
function round(seconds,sample){
 let n=Math.round(seconds*RATE),fade=Math.round(.2*RATE),raw=new Float32Array(n+fade);for(let i=0;i<raw.length;i++)raw[i]=sample(i/RATE)
 let d=raw.slice(fade);for(let i=0;i<fade;i++){let t=i/fade*Math.PI/2;d[n-fade+i]=raw[n+i]*Math.cos(t)+raw[i]*Math.sin(t)}
 return d}
// Tread dragged over tar: a coarse roar with some grain in it
function scrub(){let a=filter('band',480,.8),b=filter('band',1250,.9),c=filter('low',190),rough=wander(38);return round(2.3,()=>{let n=noise();return clamp(.75+.5*rough(),.15,1.5)*(a(n)+.6*b(n)+.9*c(n))})}
function jet(){let a=filter('low',260),b=filter('band',820,.8),c=filter('band',2100,.8),soft=filter('low',3000),flutter=wander(24);return round(2.6,()=>{let n=noise();return soft((1+.32*flutter())*(1.5*a(n)+.8*b(n)+.3*c(n)))})}
function road(){let a=filter('low',170),b=filter('band',620,.6),rough=wander(6);return round(2.5,()=>{let n=noise();return (1+.2*rough())*(1.5*a(n)+.42*b(n))})}
// Nitro catching: a thump and a rush that opens up
function light(){
 let p=0,low=0,band=0
 return once(.62,t=>{
  p+=(48+75*Math.exp(-t*16))/RATE;let hz=260+2700*Math.min(1,t/.16)*Math.exp(-t*2.6),f=2*Math.sin(Math.PI*hz/RATE);low+=f*band;band+=f*(noise()-low-1.1*band)
  return .9*Math.sin(p*2*Math.PI)*Math.exp(-t*11)+.85*band*Math.min(1,t/.045)*Math.exp(-t*5)})}
function release(){let f=filter('high',2300,.8),g=filter('band',3600,1.2);return once(.42,t=>{let n=noise();return (f(n)*.5+g(n))*Math.min(1,t/.006)*Math.exp(-t*11)*(1+.3*Math.sin(t*170))})}
function bump(){let p=0,low=filter('low',750),q=between(.9,1.15);return once(.34,t=>{p+=q*(52+46*Math.exp(-t*30))/RATE;return Math.sin(p*2*Math.PI)*Math.exp(-t*15)+1.3*low(noise())*Math.exp(-t*32)})}

// name, maker, how many different takes
const MAKE=[['bump',bump,3],['scrub',scrub],['light',light],['jet',jet],['release',release],
 ['road',road]]

// A recording as a loop. MP3 adds a little silence at both ends, which is cut off, and the end is blended into the beginning.
function record(name,text){
 ctx.decodeAudioData(Uint8Array.from(atob(text),c=>c.charCodeAt(0)).buffer).then(got=>{
  let R=got.sampleRate,edge=Math.round(.08*R),fade=Math.round(.12*R),raw=got.getChannelData(0).subarray(edge,got.length-edge),n=raw.length-fade,b=ctx.createBuffer(1,n,R),d=b.getChannelData(0)
  d.set(raw.subarray(fade));for(let i=0;i<fade;i++){let t=i/fade*Math.PI/2;d[n-fade+i]=raw[n+i]*Math.cos(t)+raw[i]*Math.sin(t)}
  clips[name]=[b];around(name,b)}).catch(()=>console.warn('Could not load the skid sound',name))}
function around(name,b){let src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=b;src.loop=true;gain.gain.value=0;src.connect(gain).connect(bus);src.start();loops[name]={src,gain}}

function begin(){
 ctx=motorCtx;bus=ctx.createGain();bus.gain.value=0;tone=ctx.createBiquadFilter();tone.type='lowpass';tone.frequency.value=16000;tone.Q.value=-3
 let limit=ctx.createDynamicsCompressor();limit.threshold.value=-9;limit.knee.value=8;limit.ratio.value=8;limit.attack.value=.003;limit.release.value=.14
 bus.connect(tone).connect(limit).connect(CITY.mix('car'))
 for(let name in CITY.skids)record(name,CITY.skids[name])
 CITY.brakes.forEach((text,i)=>ctx.decodeAudioData(Uint8Array.from(atob(text),c=>c.charCodeAt(0)).buffer).then(got=>stops[i]=got).catch(()=>console.warn('Could not load a braking sound')))
 brakes=ctx.createGain();brakes.gain.value=0;brakes.connect(bus)
 let jobs=MAKE.flatMap(([name,maker,takes=1])=>Array(takes).fill([name,maker]))
 ;(function next(){
  if(!jobs.length){ready=true;return}
  let [name,maker]=jobs.shift(),data=even(maker(),.85),b=ctx.createBuffer(1,data.length,RATE);b.copyToChannel(data,0);(clips[name]??=[]).push(b)
  if(LOOPS.includes(name))around(name,b)
  setTimeout(next,15)})()}

// ---- playing them
let last={}
function hitSound(name,loud,rate=1){
 if(!clips[name]||muted||paused||launching||ctx.state!=='running')return
 let list=clips[name],i=Math.floor(Math.random()*list.length);if(list.length>1&&i===last[name])i=(i+1)%list.length;last[name]=i
 let src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=list[i];src.playbackRate.value=rate*between(.94,1.06);gain.gain.value=LOUD[name]*loud
 src.connect(gain).connect(bus);src.onended=()=>gain.disconnect();src.start()}
function loop(name,loud,rate,quick=.05){let o=loops[name];if(!o)return;o.gain.gain.setTargetAtTime(LOUD[name]*loud,ctx.currentTime,quick);o.src.playbackRate.setTargetAtTime(rate,ctx.currentTime,.07)}

// Hard braking. Each stop starts with the bite of another recording. Where a stop outlasts it, the next one takes over from its
// middle, so that no part is heard twice in a row.
const stops=[],bag=[]
let brakes,voice=null,firm=false
function nextStop(){
 if(!bag.length)for(let i in stops)bag.splice(Math.floor(Math.random()*(bag.length+1)),0,+i)
 let i=bag.pop();if(i===voice?.i&&bag.length){let j=bag.pop();bag.push(i);i=j}
 return i}
function bite(rate,fresh){
 let i=nextStop(),b=stops[i];if(!b)return
 let t=ctx.currentTime,fade=fresh?.012:.16,from=fresh?.05:b.duration*between(.25,.4),src=ctx.createBufferSource(),gain=ctx.createGain(),own=between(.93,1.07)
 src.buffer=b;src.playbackRate.value=rate*own;gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(1,t+fade)
 src.connect(gain).connect(brakes);src.onended=()=>gain.disconnect();letGo(fade);src.start(0,from);voice={i,src,gain,own,left:b.duration-from}}
function letGo(fade){if(!voice)return;let t=ctx.currentTime,g=voice.gain.gain;g.cancelScheduledValues(t);g.setTargetAtTime(0,t,fade/2);voice.src.stop(t+fade*4);voice=null}
function braking(dt,level,rate){
 brakes.gain.setTargetAtTime(LOUD.lock*level,ctx.currentTime,.03)
 if(level<.04){if(firm){letGo(.08);firm=false}return}
 if(!firm){if(level>.1){firm=true;bite(rate,true)}return}
 if(voice){voice.left-=dt*rate*voice.own;voice.src.playbackRate.setTargetAtTime(rate*voice.own,ctx.currentTime,.07)}
 if(!voice||voice.left<.3)bite(rate,false)}

// one step of the physics. marks: the tyres leave rubber on the road. pull: how hard the bend is, in m/s²
function feel(marks,brake,stopping,air,pull){
 let speed=measured,lock=0,slip=0;now.on=true;now.speed=speed;now.air=air;now.burn=burn()
 if(air)return
 if(brake)lock=clamp((speed-1.2)/9,0,1)
 else if(stopping)lock=.7*clamp((speed-6)/12,0,1)
 slip=Math.max(.62*clamp((Math.abs(pull)-12.5)/8,0,1),clamp((Math.abs(sideways)-2)/6,0,1))
 if(now.burn&&speed<8)slip=Math.max(slip,.55*(1-speed/8)) // the front wheels spin when nitro starts from a standstill
 if(marks)lock=Math.max(lock,.3)
 now.slip=Math.max(now.slip,slip);now.lock=Math.max(now.lock,lock)}
// coming down on the wheels, at `speed` m/s
function land(speed){
 let t=performance.now();if(!ready||speed<1.5||t<settled)return
 settled=t+140;hitSound('bump',clamp(speed/9,.2,1)*(now.loose?.55:1),1.1-.25*clamp(speed/14,0,1))}

function step(dt,far){
 if(!ctx){if(!motorCtx)return;begin()}
 if(!dt)return
 let {on,speed}=now,ground=on&&!now.air
 if(on&&(look-=dt)<0){look=.09;now.loose=nearest(pos.x,pos.z)[0]>=1.86&&(surface=slideSurface(ride,pos))!=='paving'}
 bus.gain.setTargetAtTime(motor9.value/65/(1+(walk?far:0)*.06),ctx.currentTime,.06)
 tone.frequency.setTargetAtTime(view===3&&!walk?3400:16000,ctx.currentTime,.05) // duller from inside the car
 for(let k of ['slip','lock']){let to=ground?now[k]:0;level[k]+=(to-level[k])*(1-Math.exp(-dt*(to>level[k]?16:9)))}
 let {slip,lock}=level,tar=now.loose?0:1,hard=Math.max(slip,lock),pace=clamp(speed/30,0,1)
 if(hard<.03)pitch=between(.94,1.05) // no two skids quite alike
 loop('turn',tar*slip*(1-.55*lock),pitch*(.86+.1*slip+.12*pace));braking(dt,tar*lock,.86+.06*lock+.14*pace)
 loop('scrub',tar*Math.max(lock,.55*slip),.75+.5*pace)
 // loose ground is heard while just rolling over it too
 let rolling=ground&&now.loose?Math.min(1,.5*Math.sqrt(pace*1.6)+.5*hard*clamp(speed/6,0,1)):0,grass=surface==='grass'
 loop('grit',grass?0:rolling,.8+.4*pace+.05*hard);loop('grass',grass?rolling:0,.75+.6*pace+.05*hard) // the faster the wheels turn, the quicker the brushes
 loop('road',ground&&tar?pace**1.3:0,.7+.7*pace,.1)
 if(on&&now.burn){if(!burning)hitSound('light',1);burning+=dt}
 else if(burning){if(burning>.25)hitSound('release',Math.min(1,.5+burning*.3));burning=0}
 loop('jet',burning?Math.min(1,.45+burning):0,.82+.3*Math.min(1,burning/1.4)+.12*pace,burning?.09:.05)
 now.on=now.burn=false;now.slip=now.lock=0}

CITY.noises={RATE,noise,between,filter,wander,even,once,round} // for whatever else is made out of noise, as in city/airs.js
CITY.carSounds={feel,land,step,state:()=>({ready,level:{...level},burning,surface,loose:now.loose,stop:voice?.i,gains:Object.fromEntries(Object.entries(loops).map(([k,o])=>[k,o.gain.gain.value]))}),clips,LOUD}
}
