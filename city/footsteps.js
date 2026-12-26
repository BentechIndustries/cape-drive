'use strict'
// ---------------------------------------------------------------- footsteps
// Everyone on foot has footsteps: on paving, grass or grit, and in water (city/splash.js). drawWalker() in index.html calls
// `CITY.tread` for each person it draws, and crowdEnd() calls `CITY.steps` once they are all drawn. A step sounds when the
// heel comes down in the walking pose, from where that person is: left or right, near or far, and duller behind you. Only
// the few who are easiest to hear are played, so a crowd is no clatter. Someone running counts for more than someone walking.
// The player's own steps come from parkourSound() by way of impactSound(). `CITY.noise` keeps how far off the last of them can be
// heard, for whoever listens out for the player, and CITY.hears(h) says whether h just did.
{
const MOST=4 // how many people can be heard at once
// how loud someone's steps are from close by, how many metres away they are half as loud, and where they can't be heard
const WALK={loud:.2,half:4,far:16},RUN={loud:.62,half:5.5,far:34}
const OWN=.29 // the player's own steps at a run. SOFT_STEPS in index.html has walking and crouching
const FLOOR=3 // up and down counts this many times over, because there is a floor in between
const IN_CAR=.4
// how many metres away the player's moves can be heard. A landing depends on how hard it is, up to twice this
const REACH={run:13,wallrun:12,walk:4.5,crouch:1.2,jump:5,slide:9,roll:8,land:10,climb:2.5,scuff:4,shot:75}
const ON={paving:1,grass:.8,grit:1.25},WET=1.4

// ---- playing them
const clips={},last={}
let ctx,out
function begin(){
 ctx=motorCtx;out=ctx.createDynamicsCompressor();out.threshold.value=-12;out.knee.value=8;out.ratio.value=5;out.attack.value=.003;out.release.value=.1;out.connect(ctx.destination)
 let load=(kind,texts)=>{clips[kind]=[];for(let text of texts)ctx.decodeAudioData(Uint8Array.from(atob(text),c=>c.charCodeAt(0)).buffer).then(got=>clips[kind].push(got)).catch(()=>console.warn('Could not load a footstep'))}
 load('paving',takes.run.map(clip=>clip.src.split(',')[1]));for(let kind in CITY.stepTakes)load(kind,CITY.stepTakes[kind])}
function play(kind,loud,rate,pan,muffle){
 let list=clips[kind];if(!list?.length)return false
 let i=Math.floor(Math.random()*(list.length-(kind in last&&list.length>1?1:0)));if(list.length>1&&i>=last[kind])i++;last[kind]=i
 let src=ctx.createBufferSource(),tone=ctx.createBiquadFilter(),gain=ctx.createGain(),side=ctx.createStereoPanner(),b=list[i]
 if(b.start===undefined){let d=b.getChannelData(0),from=0;while(from<d.length&&Math.abs(d[from])<.01)from++;b.start=Math.max(0,from/b.sampleRate-.003)} // the silence MP3 puts in front
 src.buffer=b;src.playbackRate.value=rate*(.95+.1*Math.random());tone.type='lowpass';tone.Q.value=-3;tone.frequency.value=muffle;gain.gain.value=loud*(.85+.3*Math.random());side.pan.value=pan
 src.connect(tone).connect(gain).connect(side).connect(out);src.onended=()=>side.disconnect();src.start(0,b.start);return true}
const quiet=()=>muted||paused||launching||motorCtx?.state!=='running'
const heightOf=h=>h.up??gnd(h.x,h.z)

// ---- everyone else
const top=[] // the loudest so far, as [how loud, h, metres away, whether a foot came down], loudest first
CITY.tread=h=>{
 if(h.beat===undefined)return
 let foot=Math.floor(h.beat*2),down=h.trod!==undefined&&foot!==h.trod;h.trod=foot
 if(h.rag||h.rest||h.ride||h.climb||h.drop>0||h.tossed||h.go<.15)return
 let ear=walk?person:pos,kind=h.run||h.tread?RUN:WALK,flat=hypot(h.x-ear.x,h.z-ear.z);if(flat>kind.far)return // h.tread: somebody whom the player is meant to hear
 let d=hypot(flat,FLOOR*(heightOf(h)-(walk?onfoot.hero.y:gnd(ear.x,ear.z))));if(d>kind.far)return
 let loud=kind.loud/(1+(d/kind.half)**1.6)*Math.min(1,(kind.far-d)/4)*(walk?1:IN_CAR)*(h.run?1:h.tread||1),i=top.length
 while(i&&top[i-1][0]<loud)i--
 if(i<MOST){top.splice(i,0,[loud,h,d,down]);if(top.length>MOST)top.pop()}}
CITY.steps=()=>{
 if(top.length&&!quiet()){
  if(!ctx)begin()
  let e=cam.matrixWorld.elements
  for(let [loud,h,d,down] of top)if(down){
   let dx=h.x-cam.position.x,dz=h.z-cam.position.z,l=Math.max(1.5,hypot(dx,dz)),pan=.8*(dx*e[0]+dz*e[2])/l,behind=clamp((dx*e[8]+dz*e[10])/l,0,1)
   let muffle=(14000-6000*behind)/(1+d*.06)
   if(CITY.splash?.(h.run?'run':'walk',h,1,{loud:loud*(h.run?.7:.8),pan,muffle}))continue
   h.shoe||=.9+.2*Math.random() // no two people sound quite the same
   play(slideSurface({y:heightOf(h)},h),loud*clamp(h.go,.4,1),h.shoe*(h.run?1.02:.95),pan,muffle)}}
 top.length=0}

// ---- the player
CITY.noise={n:0,what:'',reach:0,x:0,y:0,z:0,at:-9}
// what: a sound of impactSound(). soft and rate are those of SOFT_STEPS, and so tell a walk from a run
const moveOf=(what,power,soft,rate)=>what!=='run'?what:power>1?'scuff':soft===1?'run':rate<.9?'crouch':'walk'
CITY.madeNoise=(what,power=1,soft=1,rate=1)=>{
 let move=moveOf(what,power,soft,rate),reach=REACH[move];if(!reach)return
 let {x,z}=person,y=onfoot.hero.y,q=CITY.noise
 if(move==='land')reach*=clamp(.5+power/12,.8,2)
 if(move!=='climb'&&move!=='wallrun')reach*=CITY.waterDepth?.(x,z,y)?WET:ON[slideSurface(onfoot.hero)]||1
 q.n++;q.what=move;q.reach=reach;q.x=x;q.y=y;q.z=z;q.at=onfoot.hero.clock}
CITY.hears=(h,within=.5)=>{let q=CITY.noise;return onfoot.hero.clock-q.at<within&&hypot(h.x-q.x,h.z-q.z,FLOOR*(heightOf(h)-q.y))<q.reach}
// a step of the player's own on dry ground. False if it can't be played here yet
CITY.ownStep=(soft,rate)=>{
 if(quiet())return false
 if(!ctx)begin()
 return play(slideSurface(onfoot.hero),OWN*soft,rate,0,rate<.9?2200:16000)}
}
