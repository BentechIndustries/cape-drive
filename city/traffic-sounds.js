'use strict'
// ---------------------------------------------------------------- the cars that pass
// Every car near the player is heard from where it is. Its engine sounds like its kind and changes gear, its tyres roar the faster it
// goes, and it sinks in pitch as it comes past. Only the MOST that are easiest to hear are played. The engine is the recording of the
// Golf at another pitch, and the knocking of a diesel is worked out here once.
{
const MOST=CITY.small?5:8,FAR=95,HALF=6.5 // how many at once, how far they carry, and how many metres off they are half as loud
const LOUD={engine:.3,knock:.16,tyres:.5}
// pitch of the engine, how loud it is, how much it knocks like a diesel, and how loud the tyres are
const KIND={hatch:[1.04,.8,0,1],city:[1.16,.75,0,.9],sedan:[.93,.7,0,1],suv:[.88,.8,.25,1.1],bakkie:[.74,1,.8,1.2],halfton:[.97,1,.2,1],taxi:[.7,1.15,.7,1.2],bus:[.44,1.5,1,1.7],sixty60:[1.45,1,0,.35],supercar:[1.3,1.6,0,1.2]}
const GEARS=[0,4.5,9,15,22,60] // metres a second at which it changes up
const voices=[];let ctx,knock=null

function begin(){
 ctx=motorCtx;const {RATE,noise,filter,even,round}=CITY.noises
 let band=filter('band',1300,1.2),low=filter('low',300),data=even(round(1.6,t=>{let u=t*20%1,k=.75+.25*Math.sin(Math.floor(t*20)*2.4);return k*(Math.exp(-u*9)*band(noise())+.8*Math.exp(-u*5)*low(noise()))}),.8)
 knock=ctx.createBuffer(1,data.length,RATE);knock.copyToChannel(data,0)
 for(let i=0;i<MOST;i++){
  let tone=ctx.createBiquadFilter(),out=ctx.createGain(),side=ctx.createStereoPanner(),v={car:null,tone,out,side,gone:0,d:0,parts:{}}
  tone.type='lowpass';tone.Q.value=-3;out.gain.value=0;tone.connect(out).connect(side).connect(CITY.mix('street'))
  for(let [name,b] of [['engine',motorNode.buffer],['knock',knock],['tyres',CITY.carSounds.clips.road[0]]]){let src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=b;src.loop=true;gain.gain.value=0;src.connect(gain).connect(tone);src.start(0,Math.random()*b.duration);v.parts[name]={src,gain}}
  voices.push(v)}}
const heard=new Set()
function step(dt,x,z){
 if(!voices.length){if(!motorCtx||!motorNode?.buffer||!CITY.carSounds?.clips.road)return;begin()}
 if(!dt||muted||paused||launching||ctx.state!=='running')return
 let y=walk?onfoot.hero.y:ride.y,t=ctx.currentTime,set=traffic9.checked?ambient9.value/65:0,off=o=>hypot(o.x-x,o.z-z,(o.matrix?o.matrix[13]:y)-y)
 heard.clear();for(let o of vehicles)if(o.matrix)heard.add(o);for(let o of nearbyCars)if(o.speed>.2)heard.add(o) // the police and the taxis of the rank are not among the traffic
 let list=[]
 for(let o of heard){if(o.stop&&!(o.speed>.2))continue // nobody at the wheel
  let d=off(o);if(d>FAR)continue
  let [,strong]=KIND[o.kind]||KIND.hatch,score=strong*(.35+(o.speed||0)/11)/(1+(d/HALF)**1.5);if(voices.some(v=>v.car===o))score*=1.4;list.push([score,o,d])}
 list.sort((a,b)=>b[0]-a[0]);list.length=Math.min(list.length,MOST)
 for(let v of voices)if(v.car&&!list.some(q=>q[1]===v.car)){v.car=null;v.gone=t+.25;v.out.gain.setTargetAtTime(0,t,.06)}
 for(let [,o,d] of list){
  let v=voices.find(v=>v.car===o),fresh=!v;if(fresh){v=voices.find(v=>!v.car&&v.gone<t);if(!v)continue;v.car=o;v.d=d;v.was=o.speed||0;v.shift=0;v.pull=0;v.closing=0}
  let speed=o.speed||0,[pitch,strong,diesel,roar]=KIND[o.kind]||KIND.hatch,closing=clamp((v.d-d)/dt,-45,45);v.closing+=(closing-v.closing)*(1-Math.exp(-dt*9));v.d=d // from one frame to the next, the player's own speed included
  v.pull+=(clamp((speed-v.was)/dt/2.5,-1,1)-v.pull)*(1-Math.exp(-dt*4));v.was=speed
  let g=1;while(speed>GEARS[g])g++;let turns=speed<.3?.5:.62+.55*(speed-GEARS[g-1])/(GEARS[g]-GEARS[g-1])*(g===5?.5:1),bend=343/(343-v.closing)
  let near=(1/(1+(d/HALF)**1.5))*Math.min(1,(FAR-d)/20)*(o.fade??1),work=strong*(.42+.35*Math.max(0,v.pull)+.23*Math.min(1,speed/14)),quick=fresh?.001:.06
  let part=(name,loud,rate)=>{let q=v.parts[name];q.gain.gain.setTargetAtTime(LOUD[name]*loud,t,quick);q.src.playbackRate.setTargetAtTime(rate*bend,t,quick)}
  part('engine',work,turns*pitch);part('knock',work*diesel,turns*pitch*1.5);part('tyres',roar*Math.min(1.6,(speed/13)**1.4),.6+.55*Math.min(1.5,speed/14))
  v.tone.frequency.setTargetAtTime(500+11000/(1+(d/22)**1.3),t,quick);v.side.pan.setTargetAtTime(CITY.mix.side(o.x,o.z),t,quick);v.out.gain.setTargetAtTime(near*set,t,.06)}}
CITY.trafficSounds={step,LOUD,KIND,state:()=>voices.map(v=>v.car&&{kind:v.car.kind,d:v.d,pan:v.side.pan.value,loud:v.out.gain.value,speed:v.car.speed})}
}
