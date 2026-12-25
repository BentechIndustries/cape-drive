'use strict'
// ---------------------------------------------------------------- the sound of the supercar's engine
// A V12 worked out from how it runs, instead of a recording. The twelve cylinders fire once in two turns, one bank after the
// other, and every bang runs through the pipes of its bank and out of the back. No two bangs are quite alike and the engine never turns
// quite evenly, which is what keeps it from being a tone. It is worked out at five speeds of the engine, so that the pipes ring
// at the same pitch at all of them, and step() plays the two nearest to the speed it has.
CITY.v12=(()=>{
const {PI,exp,round,max,min,abs,tanh,log,sqrt,random}=Math
const TURNS=[1000,1900,3400,5600,9000],LONG=2 // turns a minute, and seconds of each
const LOUD=[1.05,.93,.99,1.07,.95,1.02,1.06,.92,1.01,.97,1.08,.98] // one cylinder beside the other
const LATE=[0,.9,-.6,.4,-1,.7,-.3,1,-.8,.2,.5,-.5].map(t=>t*.00011) // seconds: the pipe of each is a little longer or shorter
const numbers=seed=>()=>(seed=seed*16807%2147483647)/2147483647

// Filters for a sound that goes round and round: each starts a little before the beginning, with the end of it
const BEFORE=6000
const run=(x,f)=>{let n=x.length,y=new Float32Array(n);for(let i=n-min(n,BEFORE);i<n;i++)f(x[i]);for(let i=0;i<n;i++)y[i]=f(x[i]);return y}
const pair=(x,b0,b1,b2,a1,a2)=>{let p=0,q=0,r=0,s=0;return run(x,u=>{let v=b0*u+b1*p+b2*q-a1*r-a2*s;q=p;p=u;s=r;r=v;return v})}
const bend=(f,Q,rate)=>{let w=2*PI*f/rate;return [cos(w),sin(w)/(2*Q)]}
const low=(x,rate,f,Q)=>{let [c,a]=bend(f,Q,rate),d=1+a;return pair(x,(1-c)/2/d,(1-c)/d,(1-c)/2/d,-2*c/d,(1-a)/d)}
const high=(x,rate,f,Q)=>{let [c,a]=bend(f,Q,rate),d=1+a;return pair(x,(1+c)/2/d,-(1+c)/d,(1+c)/2/d,-2*c/d,(1-a)/d)}
const peak=(x,rate,f,Q,dB)=>{let A=10**(dB/40),[c,a]=bend(f,Q,rate),d=1+a/A;return pair(x,(1+a*A)/d,-2*c/d,(1-a*A)/d,-2*c/d,(1-a/A)/d)}
// a pipe so many metres long: what comes back from its open end is upside down and duller
const pipe=(x,rate,metres,back,dull)=>{let D=round(2*metres/540*rate),line=new Float32Array(D),d=0,l=0,k=1-exp(-2*PI*dull/rate);return run(x,u=>{l+=k*(line[d]-l);let v=u-back*l;line[d]=v;d=(d+1)%D;return v})}
const level=x=>{let s=0;for(let v of x)s+=v*v;return sqrt(s/x.length)}
const scaled=(x,to)=>{let top=0;for(let v of x)top=max(top,abs(v));let k=min(to/level(x),.97/top);for(let i=0;i<x.length;i++)x[i]*=k;return x}

function loop(rate,rpm){
 let rand=numbers(rpm*7+1),vary=a=>1+a*(rand()+rand()+rand()-1.5)/.75,fast=(rpm-1000)/8000
 let cycle=120/rpm,cycles=round(LONG/cycle),n=round(cycles*cycle*rate),step=n/cycles/12,all=cycles*12
 let waver=[2,3,5,7,11,13].map(m=>[m*2*PI/all,rand()*2*PI,(.012-.0085*fast)*all*(rand()+.4)/(4*PI*m)]),even=k=>k+waver.reduce((s,[w,p,a])=>s+a*sin(w*k+p),0)
 // One bang: the valve opens and the pressure goes with a crack and a hiss, and then the piston pushes out what is left.
 // The breath the engine takes comes half a cycle later, and softer
 let open=9/(6*rpm)*rate,fall=(.0011+13/(6*rpm))*rate,stroke=30/rpm*rate,wide=round(.8*stroke)
 let gone=Float32Array.from({length:Math.ceil(max(fall*6,stroke))},(_,t)=>(1-exp(-t/open))*exp(-t/fall)),rest=gone.map((_,t)=>t<stroke?.16*sin(PI*t/stroke)**2:0),soft=Float32Array.from({length:wide},(_,t)=>sin(PI*t/wide)**2)
 let banks=[0,1].map(()=>new Float32Array(n)),breath=new Float32Array(n),spray=.3+.25*fast
 for(let k=0;k<all;k++){
  let c=k%12,to=banks[k%2],e=even(k),at=round((e+(vary(1)-1)*(.06-.03*fast))*step+LATE[c]*rate)+n,loud=LOUD[c]*vary(.26-.18*fast),was=0
  for(let i=0;i<gone.length;i++){let w=rand()*2-1;to[(at+i)%n]+=loud*(gone[i]*(1+(w-was)*spray)+rest[i]);was=w}
  at=round((e+6)*step)+n;loud=LOUD[(k+5)%12]*(k%2?.6:1);for(let i=0;i<wide;i++)breath[(at+i)%n]+=loud*soft[i]}
 // each bank has pipes of its own, and one is heard more than the other
 let [a,b]=banks.map((x,i)=>pipe(pipe(high(x,rate,30,.7),rate,i?.71:.76,.5,2600),rate,i?1.72:1.86,.38,1300)),late=n-round(.0004*rate),out=a.map((v,i)=>v+.62*b[(i+late)%n])
 // loud sound in a narrow pipe gets steeper as it goes, as in a trumpet
 let drive=(.55+.5*fast)/level(out);out=out.map(v=>tanh(v*drive+.18*(v*drive)**2))
 breath=peak(low(high(breath,rate,60,.7),rate,1400,.7),rate,430,1.6,9);let much=(.12+.2*fast)/level(breath);out=out.map((v,i)=>v+much*breath[i])
 out=low(peak(peak(peak(high(out,rate,95-35*fast,.7),rate,300,1,3),rate,1150,1.3,5),rate,2900,1.6,5),rate,8200,.6)
 return {rpm:cycles*120*rate/n,data:scaled(out,.08)}}
// what is left in the pipes goes off when the throttle shuts
function crack(rate,seed){
 let rand=numbers(seed*911+5),n=round(.3*rate),x=Float32Array.from({length:n},(_,i)=>{let t=i/rate-.02;return t<0?0:(1-t/.007)*exp(-t/.007)+(rand()*2-1)*.7*exp(-t/(.005+.012*rand()))})
 let y=pipe(pipe(x,rate,.73,.5,2600),rate,1.8,.42,1300),k=2.2/level(y)*.12;y=y.map(v=>tanh(v*k))
 return scaled(low(peak(high(y,rate,80,.7),rate,700,1,5),rate,5500,.6),.075)}

// ---------------------------------------------------------------- playing it
let loops=[],cracks=[],voice=null,revs=0,gas=false,gear=1,spitting=0,next=0
const buffer=data=>{let b=motorCtx.createBuffer(1,data.length,motorCtx.sampleRate);b.copyToChannel(data,0);return b}
function begin(){
 let c=motorCtx,at=c.currentTime+.03,out=c.createGain(),tone=c.createBiquadFilter();out.gain.value=0;tone.type='lowpass';tone.frequency.value=1700;tone.Q.value=-2;tone.connect(out).connect(motorGain)
 // they all start at once and are always played for the same speed of the engine, so their bangs stay together
 voice={out,tone,all:loops.map(({rpm,sound})=>{let node=c.createBufferSource(),gain=c.createGain();node.buffer=sound;node.loop=true;node.playbackRate.value=revs/rpm;gain.gain.value=0;node.connect(gain).connect(tone);node.start(at);return {rpm,node,gain}})}}
function bang(loud){
 let c=motorCtx,s=c.createBufferSource(),g=c.createGain();s.buffer=cracks[Math.floor(random()*cracks.length)];s.playbackRate.value=.75+.55*random();g.gain.value=loud;s.connect(g).connect(voice.out);s.start();s.onended=()=>g.disconnect()}
// Once a frame. turns: thousands a minute, or 0 while another car is driven. Returns true while this is the engine to hear
function step(dt,turns,open,g){
 if(!turns){if(voice){let {out,all}=voice,t=motorCtx.currentTime;voice=null;out.gain.setTargetAtTime(0,t,.05);for(let {node} of all)node.stop(t+.4);all[0].node.onended=()=>out.disconnect()}return false}
 // to work it out takes a moment, so one part is done in each frame after the player got in
 if(loops.length<TURNS.length){let {rpm,data}=loop(motorCtx.sampleRate,TURNS[loops.length]);loops.push({rpm,sound:buffer(data)});return true}
 if(cracks.length<4){cracks.push(buffer(crack(motorCtx.sampleRate,cracks.length+1)));return true}
 revs=turns*1000*(1+.004*(random()-.5));if(!voice)begin()
 let {out,tone,all}=voice,t=motorCtx.currentTime
 all.forEach(({rpm,node,gain},i)=>{
  let part=(a,b)=>clamp(log(revs/a)/log(b/a),0,1)*PI/2,on=revs<rpm?i?sin(part(all[i-1].rpm,rpm)):1:i<all.length-1?cos(part(rpm,all[i+1].rpm)):1
  node.playbackRate.setTargetAtTime(revs/rpm,t,.025);gain.gain.setTargetAtTime(on,t,.025)})
 out.gain.setTargetAtTime(.45+.55*clamp((turns-1)/5,0,1),t,.05)
 tone.frequency.setTargetAtTime((open?9500:1700+130*turns)*(view===3&&!walk?.6:1),t,open?.03:.09)
 // it spits when the throttle shuts, and bangs once when it changes up
 if(gas&&!open&&turns>4.5)spitting=.3+random()*.8
 if(open)spitting=0;if(open&&g>gear&&turns>6.5)bang(.3+.2*random());gas=open;gear=g
 if(spitting>0){spitting-=dt;if((next-=dt)<=0&&turns>2.6){next=.03+.13*random()**2;bang((.12+.45*random()**2)*clamp(turns/7,.3,1))}}
 return true}
return {step,loop,crack,TURNS}})()
