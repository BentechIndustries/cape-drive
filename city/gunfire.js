'use strict'
// ---------------------------------------------------------------- a shot
// Everything that happens when a pistol goes off, whoever holds it: the bang and what the houses send back of it, the flash, the
// smoke, the cartridge case that jumps out, and where the bullet goes. It flies straight until it meets a wall, the ground, a car
// or somebody, and leaves a hole and some dust, or sparks. One that only just misses the player whips past their ear.
//
// CITY.gunfire
//   fire(from, to, by, gun)   a bullet leaves `from` in the direction `to`. by: the person who fired, or null for the player, whose
//                             bullets go from the eye, so gun.at is where the barrel ends. Tells what it met:
//                             {kind: 'player' | 'person' | 'car' | 'wall' | 'ground' | '', d, at, h, part}
//   inLine(from, at, by)      whether somebody else stands in the way of a bullet
//   play(name, at, loud)      'click', 'load', 'cock', 'shell' ... without a shot
//   learn(name, seconds, make) a sound of another file's, for play()
//   step(dt)                  once a frame
CITY.gunfire=(()=>{
const {hero,arms,solids}=onfoot,V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),chance=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.floor(Math.random()*a.length)]
const FAR=95,WHIP=2.6 // how far a bullet goes, and how near it has to pass to be heard, in metres
const home=()=>arms[1].hand.parent,inside=()=>!!mall?.on,ear=()=>cam.position

// ---------------------------------------------------------------- how it sounds
// The bang and the cases are recordings, see city/gunfire-data.js. The rest is worked out here once, when the first pistol is near
const LAG=.024 // an MP3 begins with so many seconds of nothing
const bank={};let ctx=null,out=null,rooms=null
const noise=()=>Math.random()*2-1
function make(seconds,f){let d=ctx.createBuffer(1,Math.round(seconds*32000),32000),a=d.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=f(i/32000)*Math.min(1,(a.length-i)/200);let top=.001;for(let v of a)top=Math.max(top,Math.abs(v));for(let i=0;i<a.length;i++)a[i]*=.95/top;return d}
// Sounds of other files: learn(name, seconds, make) keeps make(noise, soft), which gives the wave as a function of time
const lessons=[],learn=(name,seconds,f)=>{lessons.push([name,seconds,f]);if(ctx)taught()},taught=()=>{for(let [name,seconds,f] of lessons.splice(0))bank[name]=[make(seconds,f(noise,soft))]}
const soft=()=>{let l=0;return(x,k)=>l+=(x-l)*k} // takes the high notes away
// The street, and the inside of a mall: what comes back from the walls
function room(long,first,dull){
 let n=Math.round(long*ctx.sampleRate),b=ctx.createBuffer(2,n,ctx.sampleRate)
 for(let c of [0,1]){let a=b.getChannelData(c),s=soft();for(let i=0;i<n;i++){let t=i/ctx.sampleRate;a[i]=s(t<first?0:noise()*Math.exp(-5.5*(t-first)/long),dull)}
  for(let k=0;k<6;k++){let at=Math.round((first+chance(.01,.22))*ctx.sampleRate);for(let i=0;i<90;i++)a[at+i]+=noise()*.8*(1-i/90)}}
 let v=ctx.createConvolver();v.buffer=b;v.connect(out);return v}
function load(){
 if(ctx||!motorCtx)return;ctx=motorCtx
 out=ctx.createDynamicsCompressor();out.threshold.value=-10;out.knee.value=6;out.ratio.value=6;out.attack.value=.001;out.release.value=.18;out.connect(CITY.mix('loud'))
 rooms=[room(1.5,.05,.22),room(2.4,.012,.4)]
 for(let [name,list] of Object.entries(CITY.gunSounds||{})){bank[name]=[];for(let data of list)ctx.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer).then(b=>bank[name].push(b)).catch(()=>console.warn('Could not load the sound of a pistol',name))}
 CITY.gunSounds=null;taught()
 // past the ear: a snap, and the air that closes behind it
 bank.whip=[0,1,2].map(n=>{let s=soft(),h=soft();return make(.2,t=>{let k=.55*Math.exp(-t*(16+3*n))+.05,x=s(noise(),k);return (x-h(x,.1))*2.4*Math.exp(-t*(20+4*n))+(t<.0011?(1-t/.00055)*1.5:0)+.16*sin(2*PI*(3100-7000*t+260*n)*t)*Math.exp(-t*30)})})
 // into a wall: a smack, a thud, and crumbs that fall
 bank.wall=[0,1,2,3].map(n=>{let s=soft(),q=soft(),bits=Array.from({length:11},()=>[chance(.04,.42),chance(.06,.3),chance(60,320)]);return make(.5,t=>s(noise(),.62)*1.5*Math.exp(-t*95)+q(noise(),.08)*2.6*Math.exp(-t*38)+sin(2*PI*(150-240*t+14*n)*t)*.8*Math.exp(-t*42)+bits.reduce((a,[at,l,f])=>t<at?a:a+l*noise()*Math.exp(-(t-at)*f),0))})
 // into a car: tin that rings for a moment
 bank.metal=[0,1,2].map(n=>{let tones=[830,1490,2210,3370,4730].map((f,i)=>[f*chance(.94,1.06),.42-.06*i,26+13*i]);return make(.4,t=>noise()*1.1*Math.exp(-t*170)+sin(2*PI*190*t)*.6*Math.exp(-t*46)+tones.reduce((a,[f,l,d])=>a+l*sin(2*PI*f*t)*Math.exp(-t*d),0))})
 // into somebody
 bank.body=[0,1].map(n=>{let s=soft();return make(.22,t=>s(noise(),.13)*3*Math.exp(-t*46)+sin(2*PI*(118-150*t+10*n)*t)*Math.exp(-t*34))})
 // the trigger of an empty one, the hammer, and the three sounds of a new magazine
 let tick=(at,l,f,d)=>[at,l,f,d],ticks=(long,...list)=>[0,1].map(()=>{let s=soft();return make(long,t=>list.reduce((a,[at,l,f,d])=>{let u=t-at;return u<0?a:a+l*(s(noise(),.75)*.8+sin(2*PI*f*u)*.6)*Math.exp(-u*d)},0))})
 bank.click=ticks(.1,tick(0,.5,2100,330),tick(.018,1,3300,260));bank.cock=ticks(.16,tick(0,.6,1700,260),tick(.055,1,2600,220))
 bank.out=ticks(.2,tick(0,1,1500,200),tick(.05,.5,700,60));bank.in=ticks(.2,tick(0,.5,900,120),tick(.045,1,1250,110));bank.rack=ticks(.3,tick(0,.7,1400,90),tick(.11,1,1900,120),tick(.13,.6,3100,160))}
// loud: 1 is the bang itself. room: how much the walls send back. The further off, the duller and later
function play(name,at,loud=1,{room=.12,rate=1,after=0,dull=1}={}){
 if(muted||paused||launching)return;load();let list=bank[name];if(!list?.length||ctx.state!=='running')return
 let b=any(list),p=ear(),dx=at.x-p.x,dz=at.z-p.z,d=Math.sqrt(dx*dx+(at.y-p.y)**2+dz*dz),t=ctx.currentTime+after+d/343,m=cam.matrixWorld.elements
 let s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),side=ctx.createStereoPanner(),back=ctx.createGain()
 s.buffer=b;s.playbackRate.value=rate*chance(.97,1.03);f.type='lowpass';f.frequency.value=Math.min(16000,dull*16000/(1+d/22))
 let v=loud*ambient9.value/65*(walk?1:.6)/(1+(d/(name==='shot'?20:4.5))**1.25);g.gain.value=v;back.gain.value=v*room*(1+Math.min(2.5,d/18));side.pan.value=clamp((dx*m[0]+dz*m[2])/(d+1.5),-.85,.85)
 s.connect(f);f.connect(g).connect(side).connect(out);f.connect(back).connect(rooms[inside()?1:0])
 if(name==='shot')CITY.mix.duck(.75*Math.min(1,v),.3)
 s.start(t,name==='shot'||name==='shell'?LAG:0);s.onended=()=>{side.disconnect();setTimeout(()=>back.disconnect(),2500)}}

// ---------------------------------------------------------------- how it looks
const canvas=(n,draw)=>{let c=document.createElement('canvas');c.width=c.height=n;draw(c.getContext('2d'),n);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const blob=(g,x,y,r,...stops)=>{let q=g.createRadialGradient(x,y,0,x,y,r);stops.forEach(([at,c])=>q.addColorStop(at,c));g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2)}
let art=null
const pictures=()=>art??={
 // tongues of fire round a white middle, a different one each time
 flash:[0,1,2].map(()=>canvas(128,(g,n)=>{g.globalCompositeOperation='lighter';g.translate(n/2,n/2)
  let k=5+Math.floor(Math.random()*3),turn=Math.random()*7;for(let i=0;i<k;i++){let a=turn+i/k*2*PI+chance(-.25,.25),l=chance(.5,.98)*n/2;g.save();g.rotate(a);let q=g.createLinearGradient(0,0,l,0);q.addColorStop(0,'rgba(255,236,190,.95)');q.addColorStop(.35,'rgba(255,186,84,.7)');q.addColorStop(1,'rgba(255,96,20,0)');g.fillStyle=q;g.beginPath();g.moveTo(0,-n*.055);g.quadraticCurveTo(l*.45,-n*.075,l,0);g.quadraticCurveTo(l*.45,n*.075,0,n*.055);g.fill();g.restore()}
  blob(g,0,0,n*.3,[0,'rgba(255,255,250,1)'],[.4,'rgba(255,226,160,.75)'],[1,'rgba(255,150,60,0)'])})),
 glow:[canvas(64,(g,n)=>blob(g,n/2,n/2,n/2,[0,'rgba(255,214,150,1)'],[.3,'rgba(255,170,90,.45)'],[1,'rgba(255,130,50,0)']))],
 smoke:[0,1].map(()=>canvas(64,(g,n)=>{for(let i=0;i<16;i++){let a=Math.random()*7,r=Math.random()*n*.2;blob(g,n/2+r*Math.cos(a),n/2+r*Math.sin(a),n*chance(.14,.28),[0,'rgba(255,255,255,.16)'],[1,'rgba(255,255,255,0)'])}})),
 // a small crater: broken plaster round a black middle
 hole:[canvas(64,(g,n)=>{g.translate(n/2,n/2);for(let [r,c] of [[.47,'rgba(226,220,208,.5)'],[.4,'rgba(178,170,158,.95)'],[.3,'rgba(104,98,91,1)']]){g.fillStyle=c;g.beginPath();for(let i=0;i<=22;i++){let a=i/22*2*PI,q=n*r*(.78+.22*Math.sin(i*2.7+r*31)*Math.cos(i*1.3));g[i?'lineTo':'moveTo'](q*Math.cos(a),q*Math.sin(a))}g.fill()}blob(g,0,0,n*.2,[0,'rgba(5,5,6,1)'],[.7,'rgba(9,9,10,1)'],[1,'rgba(30,28,26,0)'])})]}
// Puffs of light and dust. life in seconds, size from and to in metres, v: where it drifts. mouth: keeps it at the end of a barrel that moves
const puffs=[]
function puff(look,at,{size=[.1,.3],life=.5,alpha=1,colour=0xffffff,v=null,drag=2,lift=0,glow=false,after=0,mouth=null}){
 let s=puffs.find(s=>!s.on);if(!s){if(puffs.length>=36)return;s={o:new T.Sprite(new T.SpriteMaterial({transparent:true,depthWrite:false})),v:V3()};s.o.userData.solid=false;s.o.renderOrder=5;puffs.push(s)}
 let m=s.o.material,mode=glow?T.AdditiveBlending:T.NormalBlending;m.map=any(pictures()[look]);if(m.blending!==mode)m.blending=mode;m.color.setHex(colour);m.rotation=Math.random()*7
 Object.assign(s,{on:true,t:-after,life,size,alpha,drag,lift,mouth});s.v.set(...(v||[0,0,0]));s.o.position.copy(at);s.o.visible=false;home().add(s.o)}
// Small things that fly and drop: crumbs of plaster, sparks, and the cases of the cartridges
const nil=new T.Matrix4().makeScale(0,0,0),mA=new T.Matrix4(),qA=new T.Quaternion(),qB=new T.Quaternion(),vA=V3(),vB=V3(),vC=V3(),UP=V3(0,1,0),ONE=V3(1,1,1),OUT=V3(0,0,1)
function flock(n,shape,look){let o=new T.InstancedMesh(shape,look,n);o.frustumCulled=false;o.userData.solid=false;o.userData.moves=true;for(let i=0;i<n;i++)o.setMatrixAt(i,nil);return {o,next:0,list:Array.from({length:n},()=>({on:false,p:V3(),v:V3(),q:new T.Quaternion(),axis:V3(1,0,0)}))}}
let crumbs=null,sparks=null,cases=null,holes=null,streaks=null
function ready(){
 if(crumbs){let h=home();for(let k of [crumbs,sparks,cases,holes])k.o.visible=true;if(holes.o.parent!==h){for(let i=0;i<holes.list.length;i++)holes.o.setMatrixAt(i,nil);holes.o.instanceMatrix.needsUpdate=true;for(let c of cases.list)c.on=false;for(let k of [crumbs,sparks,cases,holes])h.add(k.o)}return} // into the mall, or out of it
 crumbs=flock(36,new T.TetrahedronGeometry(1,0),new T.MeshLambertMaterial());sparks=flock(30,new T.BoxGeometry(1,1,1).translate(0,0,-.5),new T.MeshBasicMaterial({color:0xffc36a,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
 let shell=new T.LatheGeometry([[0,-.0095],[.0049,-.0095],[.0049,-.0082],[.0042,-.0078],[.0048,-.007],[.0048,.0095],[.0041,.0095],[.0038,-.004],[0,-.004]].map(([x,y])=>new T.Vector2(x,y)),12)
 cases=flock(18,shell,new T.MeshStandardMaterial({color:0xc79a45,metalness:.85,roughness:.3,side:T.DoubleSide}));cases.o.castShadow=true
 holes=flock(48,new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:pictures().hole[0],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}))
 streaks=Array.from({length:5},()=>{let o=new T.Mesh(new T.BoxGeometry(1,1,1).translate(0,0,-.5),new T.MeshBasicMaterial({color:0xffe0a0,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}));o.userData.solid=false;o.frustumCulled=false;o.visible=false;return {o,from:V3(),to:V3(),d:0,s:9e9}})
 for(let k of [crumbs,sparks,cases,holes])home().add(k.o)}
ready();for(let k of [crumbs,sparks,cases,holes])k.o.visible=false // there from the start, so that the first shot doesn't wait for the graphics card
function toss(k,at,v,more){let c=k.list[k.next];k.next=(k.next+1)%k.list.length;c.p.copy(at);c.v.copy(v);Object.assign(c,{on:true,still:false,t:0},more);return c}
function hole(at,n,size){
 let c=holes.next;holes.next=(c+1)%holes.list.length;qA.setFromUnitVectors(OUT,vA.set(...n)).multiply(qB.setFromAxisAngle(OUT,Math.random()*7))
 holes.o.setMatrixAt(c,mA.compose(vB.copy(at).addScaledVector(vA,.004),qA,vC.set(size,size,size)));holes.o.instanceMatrix.needsUpdate=true}
// The crumbs that a bullet knocks out of something, back the way it faces
const spray=(k,n,at,face,fast,wide,more)=>{for(let i=0;i<n;i++){vC.set(...face).multiplyScalar(chance(.4,1)*fast);vC.x+=chance(-wide,wide);vC.y+=chance(-.2,1)*wide;vC.z+=chance(-wide,wide);toss(k,at,vC,more())}}
const HARD=[0xcfc8bb,0xb9b2a6,0xe0dace,0x8f8a82]
const effects={
 wall(at,n){hole(at,n,chance(.055,.085));play('wall',at,.75,{room:.2});let [x,y,z]=n;for(let i=0;i<3;i++)puff('smoke',at,{size:[.07,chance(.35,.6)],life:chance(.6,1.1),alpha:.75,colour:0xcfc8bc,v:[x*chance(.5,1.8),y+chance(.1,.5),z*chance(.5,1.8)],drag:3.4,lift:-.15})
  spray(crumbs,7,at,n,3.4,1.2,()=>({size:chance(.004,.013),life:chance(.5,.9),spin:chance(5,20),colour:any(HARD)}))},
 ground(at,n){hole(at,n,chance(.06,.09));play('wall',at,.7,{room:.1,rate:.9});for(let i=0;i<3;i++)puff('smoke',at,{size:[.08,chance(.4,.75)],life:chance(.6,1.1),alpha:.7,colour:0xbfb5a4,v:[n[0]+chance(-.3,.3),chance(.9,2.2),n[2]+chance(-.3,.3)],drag:3.2,lift:-.3})
  spray(crumbs,6,at,n,3,1.1,()=>({size:chance(.005,.012),life:chance(.5,.9),spin:chance(5,20),colour:0x6f6a62}))},
 car(at,n){play('metal',at,.8,{room:.12});puff('glow',at,{size:[.22,.1],life:.07,glow:true});puff('smoke',at,{size:[.05,.25],life:.45,alpha:.4,colour:0xb8b8b8,v:[n[0]*.6,.4,n[2]*.6]});spray(sparks,9,at,n,5.5,2.6,()=>({size:chance(.0025,.005),life:chance(.12,.3)}))},
 person(at,n){play('body',at,.9,{room:.05});for(let i=0;i<2;i++)puff('smoke',at,{size:[.05,chance(.2,.32)],life:chance(.28,.45),alpha:.85,colour:0x6d0d0d,v:[n[0]*.7+chance(-.3,.3),chance(-.2,.3),n[2]*.7+chance(-.3,.3)],drag:4,lift:-.8})}}

// ---------------------------------------------------------------- where the bullet goes
// Between two lines, a bullet and a bone: how far along the bullet's they are nearest, and how far apart they are there
function closest(p,u,a,b){
 let v=vA.subVectors(b,a),w=vB.subVectors(p,a),l=v.lengthSq()||1e-9,uv=u.dot(v),uw=u.dot(w),vw=v.dot(w),den=l-uv*uv,t=clamp(den<1e-9?vw/l:(uw*-uv+vw)/den,0,1),s=Math.max(0,vC.copy(a).addScaledVector(v,t).sub(p).dot(u))
 return [s,vB.copy(p).addScaledVector(u,s).distanceTo(vC.copy(a).addScaledVector(v,t))]}
// Joints of a person, how thick it is between them, and what is hit there. The trunk is one bone from the hips to the neck: CHEST is the
// part of it that is the chest. Joint 2 is in the head, a little above its middle, so the head reaches from below that joint to just over
// it, along the neck. It comes first: a bullet through the head has hit the head, whatever else it went through
const CHEST=[.5,.85],BODY=[[9,10,.07,'arm'],[10,11,.06,'arm'],[12,13,.07,'arm'],[13,14,.06,'arm'],[3,4,.1,'leg'],[4,5,.08,'leg'],[6,7,.1,'leg'],[7,8,.08,'leg']]
const jA=V3(),jB=V3(),HEAD=[-.1,-.03,.12] // from where to where, seen from joint 2, and how thick
function meetsPerson(h,p,u,far){
 let up=h.up??(inside()?0:gnd(h.x,h.z)),dx=h.x-p.x,dz=h.z-p.z,s=dx*u.x+dz*u.z,flat=u.x*u.x+u.z*u.z;if(!h.q||flat>.01&&(s<-1||Math.abs(dx*u.z-dz*u.x)>1.6*Math.sqrt(flat)))return null
 let best=null,k=h.scale||1,test=(a,b,r,part)=>{let [d,off]=closest(p,u,a,b);if(d>.05&&d<far&&off<r*k&&(!best||d<best.d))best={d,part}}
 let [hip,neck,mid]=h.q,l=neck.distanceTo(mid)||1,on=(o,a,b,t)=>{o.copy(a).lerp(b,t);o.y+=up;return o}
 test(on(jA,neck,mid,1+HEAD[0]*k/l),on(jB,neck,mid,1+HEAD[1]*k/l),HEAD[2],'head');if(best)return best
 test(on(jA,hip,neck,0),on(jB,hip,neck,CHEST[0]),.17,'belly');test(on(jA,hip,neck,CHEST[0]),on(jB,hip,neck,CHEST[1]),.17,'chest')
 for(let [i,j,r,part] of BODY){jA.copy(h.q[i]);jB.copy(h.q[j]);jA.y+=up;jB.y+=up;test(jA,jB,r,part)}
 return best}
// The ground: down along the way of the bullet until it is under it
function meetsGround(p,u,far){
 if(inside())return u.y<-1e-3&&p.y/-u.y<far?p.y/-u.y:null
 let was=0;for(let s=.5;s<=far;s+=Math.max(.5,s*.06)){if(p.y+u.y*s<footing(p.x+u.x*s,p.z+u.z*s)){for(let i=0;i<9;i++){let m=(was+s)/2;p.y+u.y*m<footing(p.x+u.x*m,p.z+u.z*m)?s=m:was=m}return s}was=s}
 return null}
const slopeAt=(x,z)=>{if(inside())return [0,1,0];let y=footing(x,z),a=footing(x+.3,z)-y,b=footing(x,z+.3)-y;return vA.set(-a/.3,1,-b/.3).normalize().toArray()}
// The player's own car, which stands in the way of most of what is meant for its driver
const THROUGH=.45 // how often one goes in by a window
function meetsRide(p,u){
 let s=sin(a),c=cos(a),dx=p.x-pos.x,dz=p.z-pos.z,o=[dx*c-dz*s,p.y-ride.y-.8,dx*s+dz*c],v=[u.x*c-u.z*s,u.y,u.x*s+u.z*c],size=[ours.half[0],.62,ours.half[1]],near=0,far=1e9,side=0
 for(let i=0;i<3;i++){if(Math.abs(v[i])<1e-6){if(Math.abs(o[i])>size[i])return null;continue}let t=(-Math.sign(v[i])*size[i]-o[i])/v[i],e=(Math.sign(v[i])*size[i]-o[i])/v[i];if(t>near){near=t;side=i}far=Math.min(far,e)}
 if(near>far||!near)return null
 let n=-Math.sign(v[side]);return {d:near,n:side===1?[0,n,0]:side?[s*n,0,c*n]:[c*n,0,-s*n]}}
function inLine(from,at,by){
 let dx=at.x-from.x,dz=at.z-from.z,l=hypot(dx,dz)||1;dx/=l;dz/=l
 return people.some(h=>{if(h===by||h.rag||h.seated)return false;let x=h.x-from.x,z=h.z-from.z,s=x*dx+z*dz;return s>.4&&s<l-.5&&Math.abs(x*dz-z*dx)<.42&&Math.abs((h.up??(inside()?0:gnd(h.x,h.z)))-(by?.up??(inside()?0:gnd(by.x,by.z))))<1.6})}
const from_=V3(),u_=V3()
function fire(from,to,by=null,gun=null){
 ready();from_.copy(from);u_.copy(to).normalize();let p=from_,u=u_,best={kind:'',d:FAR,n:null}
 let w=solids.meets(p.x,p.y,p.z,u.x,u.y,u.z,FAR);if(w)best={kind:w.on||parkedAt(w.k)?'car':'wall',d:w.d,n:w.n,on:w.on||parkedAt(w.k)}
 let g=meetsGround(p,u,best.d);if(g!==null)best={kind:'ground',d:g,n:null}
 if(!by)for(let h of people){if(h.seated)continue;let m=meetsPerson(h,p,u,best.d);if(m)best={kind:'person',d:m.d,part:m.part,h}} // those of the others are only meant for the player
 if(!by&&CITY.baboons){let m=CITY.baboons.shot(p,u,best.d);if(m)best={kind:'baboon',d:m.d}}
 CITY.bystanders?.shots(p.x,p.z,by);if(!inside())CITY.tempers?.scare(p.x,p.z);let past=null
 if(by){ // at the player: whoever is on foot is as tall as they stand just now, and a driver sits behind steel
  if(walk){jA.set(person.x,hero.y+.12,person.z);jB.set(person.x,hero.y+Math.max(.5,(hero.slide?.9:hero.tall)-.2),person.z)}
  else{let s=ours.bike?0:.36;jA.set(pos.x+s*cos(a),ride.y+.75,pos.z-s*sin(a));jB.copy(jA);jB.y+=.5;let c=!ours.bike&&meetsRide(p,u);if(c&&c.d<best.d&&Math.random()>THROUGH)best={kind:'car',...c}}
  let [d,off]=closest(p,u,jA,jB);if(d<best.d&&off<(walk?.24:.42))best={kind:'player',d};else if(d<best.d+1&&off<WHIP)past={d,off}}
 let at=best.at=p.clone().addScaledVector(u,best.d)
 let end=gun?.at||p;bang(end,u,by,gun?.mouth);streak(end,at)
 if(best.kind==='ground')best.n=slopeAt(at.x,at.z)
 if(best.kind==='person')best.n=[-u.x,-u.y,-u.z]
 if(past){vC.copy(p).addScaledVector(u,past.d);play('whip',vC,1.1/(1+past.off*.5),{room:.03});best.past=past.off}
 effects[best.kind]?.(at,best.n)
 if(!by&&best.kind==='car'&&best.on){let {rules}=CITY.patrol?.of(best.on)||{};(rules?.shot||rules?.provoke)?.()} // those it belongs to mind
 return best}
// a car that stands parked is part of the solid town: which one it is
const parkedAt=k=>inside()||k===undefined?null:standing.find(o=>o.hard&&k>=o.hard[0]&&k<o.hard[1])||null
function streak(a,b){let d=a.distanceTo(b);if(d<3)return;let k=streaks.reduce((x,y)=>y.s>x.s?y:x);k.from.copy(a);k.to.copy(b);k.d=d;k.s=.4;k.o.quaternion.setFromUnitVectors(OUT,vA.subVectors(b,a).normalize());home().add(k.o)}
function bang(p,u,by,mouth){
 let own=!by;play('shot',p,own?1:1.15,{room:inside()?.5:.22,dull:by&&!inside()&&clearPath(p.x,p.z,ear().x,ear().z,.2,true)<1?.16:1})
 vB.copy(p).addScaledVector(u,.05)
 puff('flash',vB,{size:own?[.2,.26]:[.3,.42],life:.045,glow:true,mouth});puff('glow',vB,{size:own?[.5,.6]:[1.1,1.3],life:.06,alpha:own?.35:.6,glow:true,mouth})
 for(let i=0;i<2;i++)puff('smoke',vB,{size:[.05,chance(.22,.4)],life:chance(.5,.9),alpha:own?.2:.4,colour:0xd8d8d8,v:[u.x*chance(.6,1.6),u.y+chance(.1,.4),u.z*chance(.6,1.6)],drag:4,lift:.35})
 // the case jumps out to the right, up and a little back
 let rx=-u.z,rz=u.x,l=hypot(rx,rz)||1;rx/=l;rz/=l;vA.copy(p).addScaledVector(u,-.12);vA.y+=.015
 toss(cases,vA,vC.set(rx*chance(1.6,2.6)-u.x*.5,chance(1.5,2.4),rz*chance(1.6,2.6)-u.z*.5),{life:26,spin:chance(18,40),rang:0}).axis.set(chance(-1,1),chance(-1,1),chance(-1,1)).normalize()}

// ---------------------------------------------------------------- once a frame
const tint=new T.Color()
function step(dt){
 if(!crumbs)return
 for(let s of puffs)if(s.on){let u=(s.t+=dt)/s.life;if(u>=1){s.on=s.o.visible=false;continue}if(u<0)continue
  s.v.multiplyScalar(Math.exp(-s.drag*dt));s.v.y+=s.lift*dt;s.o.position.addScaledVector(s.v,dt);if(s.mouth)s.mouth(s.o.position);let k=1-(1-u)**2;s.o.scale.setScalar(s.size[0]+(s.size[1]-s.size[0])*k);s.o.material.opacity=s.alpha*(1-u)**1.4;s.o.visible=true}
 for(let k of [crumbs,sparks]){let any=false;k.list.forEach((c,i)=>{if(!c.on)return;any=true;c.t+=dt;if(c.t>c.life){c.on=false;k.o.setMatrixAt(i,nil);return}
   c.v.y-=9.81*dt;c.p.addScaledVector(c.v,dt)
   if(k===sparks){let l=c.v.length();qA.setFromUnitVectors(OUT,vA.copy(c.v).multiplyScalar(1/(l||1)));k.o.setMatrixAt(i,mA.compose(c.p,qA,vC.set(c.size,c.size,l*.022*(1-c.t/c.life))))}
   else{if(c.first!==c.colour){c.first=c.colour;k.o.setColorAt(i,tint.setHex(c.colour));k.o.instanceColor.needsUpdate=true}c.q.multiply(qA.setFromAxisAngle(vA.set(.6,.64,.48),c.spin*dt));k.o.setMatrixAt(i,mA.compose(c.p,c.q,vC.setScalar(c.size*(1-.5*c.t/c.life))))}});if(any||k.was)k.o.instanceMatrix.needsUpdate=true;k.was=any}
 let moved=false;cases.list.forEach((c,i)=>{if(!c.on)return;c.t+=dt;if(c.t>c.life){c.on=false;cases.o.setMatrixAt(i,nil);moved=true;return}
  if(c.still)return;moved=true;c.v.y-=9.81*dt;c.p.addScaledVector(c.v,dt);c.q.premultiply(qA.setFromAxisAngle(c.axis,c.spin*dt))
  let low=onfoot.floor(c.p.x,c.p.z,c.p.y+.2)+.006
  if(c.p.y<low){c.p.y=low;if(!c.rang++)play('shell',c.p,.42,{room:.06});if(c.v.length()<1.1||c.rang>4){c.still=true;vA.set(0,1,0).applyQuaternion(c.q).setY(0);c.q.setFromUnitVectors(UP,vA.lengthSq()<.01?vA.set(1,0,0):vA.normalize())}else{c.v.set(c.v.x*.5,-c.v.y*.38,c.v.z*.5);c.spin*=.7}}
  cases.o.setMatrixAt(i,mA.compose(c.p,c.q,ONE))});if(moved)cases.o.instanceMatrix.needsUpdate=true
 for(let k of streaks){k.o.visible=k.s<k.d;if(!k.o.visible)continue;let l=Math.min(2.6,k.d-k.s);k.o.position.copy(k.from).lerp(k.to,Math.min(1,(k.s+l)/k.d));k.o.scale.set(.007,.007,l);k.s+=Math.max(2.2,260*dt)}}
return {fire,inLine,play,learn,step,load,puff,ready,get cases(){return cases},get holes(){return holes}}})()
