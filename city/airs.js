'use strict'
// ---------------------------------------------------------------- wind, breath and clothes
// What the player hears of their own movement besides the feet. The wind in the ears grows with speed, most of all in a
// fall or on the roof of a car. The breath quickens in a long sprint or a climb and calms down again within seconds. Clothes
// and air rush past in a vault, a jump and a landing. `look` in city/flow.js calls `CITY.airs(dt)` once a frame on foot.
// The sounds are worked out here once, after the first key press, a piece at a time. LOUD holds the volume of each.
{
const LOUD={wind:.42,breath:.08,cloth:.12,swing:.1}
const TIRES=30,RESTS=14 // seconds of sprinting until the breath is nearly at its heaviest, and of standing still until it is nearly calm
const HEARD=.3 // how tired somebody has to be before their breath can be heard, 0 to 1
const {hero}=onfoot,clips={}
let ctx,out,ears=null,ready=false

// ---- making the sounds, out of noise
function begin(){
 ctx=motorCtx;out=ctx.createGain();out.connect(ctx.destination)
 const {RATE,noise,between,filter,wander,even,once,round}=CITY.noises
 // wind past an ear: soft and low, and never quite steady
 const wind=()=>{let low=filter('band',300,.5),mid=filter('band',780,.6),top=filter('low',2600,.8),gust=wander(1.7),flap=wander(9);return round(5,()=>{let n=noise();return top((1+.26*gust()+.2*flap())*(low(n)+.6*mid(n)))})}
 // breath through an open mouth: noise from the throat, coloured by the mouth. Out is darker and dies away, in is brighter and breaks off
 const breath=away=>()=>{
  let own=between(.94,1.06),long=away?between(.5,.6):between(.36,.43),throat=filter('low',away?2500:3600,.8),rough=wander(21)
  let mouth=(away?[[740,3.2,1],[1330,4.5,.6],[2600,6,.28],[3650,7,.14]]:[[640,2.4,.34],[1720,4,1],[2850,5.5,.55],[4200,6,.3]]).map(([hz,q,a])=>[filter('band',hz*own,q),a])
  return once(long,t=>{let k=t/long,n=throat(noise()),x=0;for(let [part,a] of mouth)x+=a*part(n)
   return x*(1+.15*rough())*(away?Math.min(1,k/.13)*(1-k)**1.5:Math.sin(Math.min(1,k/.72)*Math.PI/2)**1.6*Math.min(1,(1-k)/.15))})}
 // cloth that is jerked: a few brushes close together
 const cloth=()=>{let a=filter('band',between(850,1250),.8),b=filter('band',2700,.6),top=filter('low',3600,.8),at=[0,between(.04,.08),between(.1,.17)];return once(.36,t=>{let n=noise(),e=0;at.forEach((from,i)=>{if(t>from)e+=(1-.3*i)*Math.min(1,(t-from)/.008)*Math.exp((from-t)*24)});return top(a(n)+.5*b(n))*e})}
 // legs or arms swung past
 const swing=()=>{let low=0,band=0,long=between(.32,.42);return once(long,t=>{let k=t/long,f=2*Math.sin(Math.PI*(300+560*Math.sin(Math.PI*k)**1.4)/RATE);low+=f*band;band+=f*(noise()-low-.9*band);return band*Math.sin(Math.PI*k)**2})}
 const jobs=[['wind',wind,2],['in',breath(false),4],['away',breath(true),4],['cloth',cloth,4],['swing',swing,3]].flatMap(([name,make,takes])=>Array(takes).fill([name,make]))
 ;(function next(){
  if(!jobs.length){
   ears=clips.wind.map((buffer,i)=>{let src=ctx.createBufferSource(),tone=ctx.createBiquadFilter(),gain=ctx.createGain(),side=ctx.createStereoPanner();src.buffer=buffer;src.loop=true;tone.type='lowpass';tone.Q.value=-3;gain.gain.value=0;side.pan.value=i?.75:-.75;src.connect(tone).connect(gain).connect(side).connect(out);src.start();return{tone,gain}})
   ready=true;return}
  let [name,make]=jobs.shift(),data=even(make(),.85),b=ctx.createBuffer(1,data.length,RATE);b.copyToChannel(data,0);(clips[name]??=[]).push(b);setTimeout(next,15)})()}

const last={}
function play(name,loud,rate=1,wait=0){
 let list=clips[name],i=Math.floor(Math.random()*list.length);if(i===last[name])i=(i+1)%list.length;last[name]=i
 let src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=list[i];src.playbackRate.value=rate*(.95+.1*Math.random());gain.gain.value=loud*(.85+.3*Math.random())*ambient9.value/65
 src.connect(gain).connect(out);src.onended=()=>gain.disconnect();src.start(ctx.currentTime+wait)}

// ---- once a frame
let tired=0,turn=0,inward=true,seen=0 // how out of breath, 0 to 1, how far to the next breath, and when this last ran
let before={mode:'foot',grounded:true,tuck:null,vy:0,slide:0}
function breathe(kind,loud,quick=1){
 let k=clamp((tired-HEARD)/(1-HEARD),0,1);if(k)play(kind,LOUD.breath*loud*k**.8,quick)}
CITY.airs=dt=>{
 if(!ctx){if(!motorCtx||!CITY.noises)return;begin()}
 if(!ready||!dt||muted||paused||launching||ctx.state!=='running')return
 let h=hero,m=h.mode==='move'?h.move:null,at=ctx.currentTime,go=hypot(vx,vz),away=CITY.glide?.flying||CITY.glide?.falling||h.mode==='sit' // flying has a wind of its own
 // ---- the wind, by how fast the air comes past. Whoever stands on a car or a train has its speed too, but not
 // inside a bus. It counts for less, because a ride goes on for minutes
 let ride=CITY.buses.aboard()?null:onfoot.carrier,X=vx,Z=vz,Y=h.grounded||m?0:vy;if(ride){X+=.7*ride.speed*sin(ride.r);Z+=.7*ride.speed*cos(ride.r)}
 let speed=away?0:hypot(X,Y,Z),loud=LOUD.wind*clamp((speed-3.5)/22,0,1)**1.25*ambient9.value/65,ear=speed>1?(X*cos(yaw)-Z*sin(yaw))/speed:0
 // set again in every frame, so that it dies away by itself when the frames stop, as in a pause
 ears?.forEach(({tone,gain},i)=>{let g=gain.gain;tone.frequency.setTargetAtTime(420+62*speed,at,.12);g.cancelScheduledValues(at);g.setTargetAtTime(loud*(1+(i?.4:-.4)*ear),at,.14);g.setTargetAtTime(0,at+.35,.1)})
 // ---- the breath
 let work=away?0:m||h.mode==='climb'||h.mode==='hang'?.8:h.grounded||h.run?clamp((go-3)/4,0,1):tired
 if(at-seen>1)tired*=Math.exp((seen-at)*2.3/RESTS) // rested in the car meanwhile
 seen=at;tired+=(work-tired)*(1-Math.exp(-dt*2.3/(work>tired?TIRES:RESTS)))
 let air=!h.grounded&&!h.run&&h.mode==='foot'
 if(!air){turn+=dt*(.47+.3*tired);if(turn>=(inward?.45:.55)){turn=0;breathe(inward?'in':'away',inward?.7:1);inward=!inward}} // nobody breathes in the middle of a jump
 // ---- clothes, and the air past arms and legs
 if(m&&before.mode!=='move'){tired=Math.min(1,tired+.04);play('cloth',LOUD.cloth*.7);if(m.kind==='vault')play('swing',LOUD.swing*clamp(go/7,.4,1),1.05,.07)}
 else if(air&&before.grounded&&vy>3)play('cloth',LOUD.cloth*.55,1.1)
 else if(h.grounded&&!before.grounded&&before.mode==='foot'&&before.vy<-3){let k=clamp((-before.vy-3)/9,0,1);play('cloth',LOUD.cloth*(.5+.6*k),.95);if(before.vy<-5){turn=0;inward=true;tired=Math.min(1,tired+.05*k);play('away',LOUD.breath*(.5+.9*k),1.25)}} // the air is knocked out of them
 else if(h.tuck&&!before.tuck||h.slide&&!before.slide)play('cloth',LOUD.cloth,.9)
 before={mode:h.mode,grounded:h.grounded,tuck:h.tuck,vy,slide:h.slide}}
Object.assign(CITY.airs,{LOUD,state:()=>({ready,tired})})
}
