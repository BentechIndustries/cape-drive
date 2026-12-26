// Playing on a touch screen: the driving buttons in #touch, and a stick and buttons in their place for whoever is on foot.
// Everything needed together has to work with two thumbs, so a finger can slide from one button to another.
// They press the same keys as on a computer, so what a key does is decided in one place only. Settings > Touch controls
// turns them on, and they are on by default on phones.
CITY.thumbs=(()=>{
const TURN=1.7,RIM=.86,DEAD=.24 // how fast a finger turns the view; and of the stick's reach: from here on they run, and up to here nothing happens
document.head.insertAdjacentHTML('beforeend',`<style>
#touch{justify-content:space-between;align-items:flex-end;pointer-events:none}
#touch .pads{display:grid;grid-template-columns:repeat(2,74px);gap:8px;pointer-events:auto;touch-action:none}#touch .pads+.pads{grid-template-columns:repeat(3,58px)}
#touch .pads button{width:auto;padding:0;flex-direction:column;gap:1px;font:bold 10px Arial;max-width:none;height:58px;touch-action:none}#touch .pads button.active{background:#007749}
#touch .pads [data-key=shift].active{background:#ffb81c;color:#101d22;box-shadow:0 0 14px #ffb81c}
#touch #getout9{position:absolute;right:0;bottom:calc(100% + 14px);width:auto;max-width:none;height:44px;padding:0 16px;border:1px solid #ffffff50;border-radius:22px;font:bold 14px Arial;white-space:nowrap;pointer-events:auto;touch-action:none}#getout9 svg{width:24px;height:24px}
#tip9{position:absolute;left:50%;transform:translateX(-50%);top:30%;z-index:4;display:none;width:auto;max-width:none;height:48px;padding:0 20px;border:1px solid #ffffff50;border-radius:24px;background:#007749;color:#fffcf4;font:bold 15px Arial;white-space:nowrap;align-items:center;touch-action:none}body:has(#showTouch:checked) #tip9.on{display:flex}
#touch #mycar9{position:absolute;right:0;bottom:calc(100% + 66px);display:none;width:auto;max-width:none;height:44px;padding:0 16px;border:1px solid #ffffff50;border-radius:22px;font:bold 14px Arial;white-space:nowrap;pointer-events:auto;touch-action:none}#touch #mycar9.on{display:flex}body.afoot #touch #mycar9{bottom:calc(100% + 14px)}#mycar9 svg{width:24px;height:24px}
#touch #hurl9{position:absolute;right:0;bottom:calc(100% + 14px);display:none;width:auto;max-width:none;height:44px;padding:0 16px;border:1px solid #ffffff50;border-radius:22px;font:bold 14px Arial;white-space:nowrap;pointer-events:auto;touch-action:none}body.afoot #touch #hurl9.on{display:flex}#touch #hurl9.active{background:#007749}#hurl9 svg{width:24px;height:24px}body.afoot #touch #hurl9.on~#mycar9{bottom:calc(100% + 66px)}
#touch #shoot9{position:absolute;right:122px;bottom:calc(100% + 14px);display:none;width:auto;max-width:none;height:44px;padding:0 16px;border:1px solid #ffffff50;border-radius:22px;font:bold 14px Arial;white-space:nowrap;pointer-events:auto;touch-action:none}body.afoot #touch #shoot9.on{display:flex}#touch #shoot9.active{background:#007749}#shoot9 svg{width:24px;height:24px}
body.afoot #getout9{display:none}body:has(#showTouch:checked):not(.afoot) #exitCar{display:none}
@media(pointer:coarse) and (max-width:680px){body:has(#showTouch:checked):not(.afoot) #dial{bottom:146px}}
.hint9{position:absolute;z-index:1;padding:9px 14px;border-radius:18px;background:#101d22df;color:#fffcf4;font:bold 14px Arial;pointer-events:none;transition:opacity .5s;opacity:0}body.afoot:not(.launching,.working9):has(#showTouch:checked) .hint9.on{opacity:1}
#lookhint9{left:50%;top:38%;transform:translateX(-50%);white-space:nowrap}#walkhint9{left:3%;bottom:290px}#edgehint9{left:50%;top:30%;transform:translateX(-50%);white-space:nowrap}@media(max-height:480px){#walkhint9{left:calc(3% + 126px);bottom:30px}}
@media(pointer:coarse){html,body{position:fixed;inset:0;overflow:hidden;overscroll-behavior:none}body *{-webkit-touch-callout:none}body :not(input,select,textarea){-webkit-user-select:none;user-select:none}}
body.afoot #touch>.pads,body:not(.afoot) #afoot9{display:none}
#afoot9{position:relative;width:100%;display:flex;justify-content:space-between;align-items:flex-end;pointer-events:none}
#afoot9>*{pointer-events:auto;touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none}
#stick9{position:relative;width:124px;height:124px;border-radius:50%;background:#101d2280;border:2px solid #ffffff50;box-sizing:border-box}
#stick9 i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:#fffcf4c0;pointer-events:none}#stick9.run{border-color:#ffb81c}#stick9.run i{background:#ffb81c}
#moves9{display:grid;grid-template-columns:repeat(3,58px);gap:8px}
#touch #moves9 button{width:58px;max-width:none;height:54px;padding:0;flex-direction:column;gap:1px;font:bold 11px Arial;touch-action:none;-webkit-touch-callout:none}#moves9 svg{width:22px;height:22px}#moves9 button.active{background:#007749}#moves9 button.hot{box-shadow:0 0 0 2px #ffb81c}
@media(pointer:coarse){body.afoot:has(#showTouch:checked) aside{bottom:148px}}
@media(max-width:374px){#touch .pads{grid-template-columns:repeat(2,58px)}}
@media(max-height:480px){#touch .pads button{height:52px}#touch #moves9 button{height:48px}#stick9{width:112px;height:112px}}
</style>`)
Object.assign(glyphs,{
 hand2:'M9 11V5a1.5 1.5 0 0 1 3 0v6l5 1q2 .5 1.5 3l-1 5H10l-4-5q0-2 3-1',
 shoot:'M12 3v5M12 16v5M3 12h5M16 12h5M12 5.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0 0-13',
 hurl:'M4 20L14 10M12 8l4 4M15 3h6v6M21 3l-5 5',
 horn:'M3 10v4h3l9 5V5l-9 5zM18 9q2 3 0 6M21 6q4 6 0 12',
 fist:'M6 11V7a2 2 0 0 1 4 0V6a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v6q0 7-6 7-4 0-6-4l-2-3q1-3 4 0M10 7v4M14 7v4',
 hand:'M7 12V6a1.5 1.5 0 0 1 3 0V4a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v2a1.5 1.5 0 0 1 3 0v7q0 7-6 7-4 0-6-4l-3-5q2-2 3 0M10 6v5M13 5v6M16 7v4',
 stamp:'M8 3h6v9q1 2 5 3 2 .6 2 3v2H7q-1-5 1-9z',
 dodge:'M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4',crouch:'M12 3v9M8 8l4 4 4-4M5 17h14M5 21h14'})
touch.insertAdjacentHTML('beforeend','<div id="afoot9"><div id="stick9" aria-label="Move. Push it to the edge to run"><i></i></div><div id="moves9"></div></div>')
const stick=document.getElementById('stick9'),knob=stick.firstElementChild,moves=document.getElementById('moves9')
const press=key=>onkeydown({key,repeat:false,preventDefault(){}}),release=key=>onkeyup({key})

// ---------------------------------------------------------------- the browser's own gestures
// Safari selects text, shows its magnifier or zooms while a finger is held down, whatever the styles say. Only taking the
// touch away from it stops that, and then no click follows, so a tap is passed on by hand. Menus, links and fields are left alone.
const FIELDS='a,input,select,textarea,label,option',playing=()=>CITY.touch&&!launching&&!paused&&!atlasOpen
const taps=new Map()
document.addEventListener('touchstart',e=>{
 if(!playing()||!e.cancelable||e.target.closest?.(FIELDS))return
 e.preventDefault();for(let t of e.changedTouches)taps.set(t.identifier,[t.target,t.clientX,t.clientY])},{passive:false})
document.addEventListener('touchmove',e=>{if(playing()&&e.cancelable&&!e.target.closest?.(FIELDS))e.preventDefault()},{passive:false})
for(let k of ['touchend','touchcancel'])document.addEventListener(k,e=>{for(let t of e.changedTouches){
 let tap=taps.get(t.identifier);if(!tap)continue
 taps.delete(t.identifier);audioStart();let [el,X,Y]=tap
 if(k==='touchend'&&el!==renderer.domElement&&!touch.contains(el)&&el.isConnected&&hypot(t.clientX-X,t.clientY-Y)<14)el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:t.clientX,clientY:t.clientY}))}})
for(let k of ['gesturestart','gesturechange','contextmenu','selectstart','dblclick'])document.addEventListener(k,e=>{if(playing()&&!e.target.closest?.(FIELDS))e.preventDefault()},{passive:false})

// f.move and f.end for one finger that began on element el, until it lifts, wherever it goes
function follow(el,start){
 el.addEventListener('pointerdown',e=>{
  let f=start(e);if(!f)return
  e.preventDefault();el.setPointerCapture(e.pointerId);let id=e.pointerId
  let move=e=>{if(e.pointerId===id)f.move?.(e)},end=e=>{if(e.pointerId!==id)return;for(let t of ENDS)el.removeEventListener(t,end);el.removeEventListener('pointermove',move);f.end(e)}
  el.addEventListener('pointermove',move);for(let t of ENDS)el.addEventListener(t,end)})}
const ENDS=['pointerup','pointercancel','lostpointercapture']

// ---------------------------------------------------------------- driving
// The finger presses whichever button of its side is nearest, until it lifts. Holding Nitro accelerates too, so one thumb is
// enough for both, and it can slide between Go and Nitro while the other one steers.
const FACES={a:['left','Left'],d:['right','Right'],b:['behind','Look behind','Behind'],g:['horn','Horn','Horn'],shift:['bolt','Nitro','Nitro'],' ':['brake','Handbrake','Handbrake'],s:['down','Brake and reverse','Brake'],w:['up','Accelerate','Go']}
const fingers=new Map(),driven=new Set(),MEANS={shift:['shift','w']}
for(let b of touch.querySelectorAll('[data-key]'))buttonFace(b,...FACES[b.dataset.key])
for(let side of touch.querySelectorAll('.pads')){
 let pads=[...side.children],gap=(b,e)=>{let r=b.getBoundingClientRect();return hypot(Math.max(r.left-e.clientX,0,e.clientX-r.right),Math.max(r.top-e.clientY,0,e.clientY-r.bottom))}
 follow(side,e=>{
  audioStart();intro=0;let id=e.pointerId,pick=e=>{fingers.set(id,pads.reduce((a,b)=>gap(b,e)<gap(a,e)?b:a,fingers.get(id)||pads[0]));pedals()};pick(e)
  return {move(e){if(fingers.has(id))pick(e)},end(){fingers.delete(id);pedals()}}})}
function pedals(){
 let down=new Set(paused||launching?[]:fingers.values()),want=new Set([...down].flatMap(b=>MEANS[b.dataset.key]||b.dataset.key))
 for(let k of driven)if(!want.has(k)){driven.delete(k);if(k==='g')release(k);else keys[k]=false}
 for(let k of want){if(k==='g'){if(!driven.has(k))press(k)}else keys[k]=true;driven.add(k)}
 for(let b of touch.querySelectorAll('.pads button'))b.classList.toggle('active',down.has(b))}
// Like the E key: at speed it is a jump. It counts where the finger lifts, and a finger that slides off a pedal never gets here.
const out=document.createElement('button');out.id='getout9';touch.append(out);buttonFace(out,'door','Get out of the car','Get out')
follow(out,()=>{audioStart();out.classList.add('active');return {end(e){out.classList.remove('active');let r=out.getBoundingClientRect()
 if(e.type==='pointerup'&&e.clientX>r.left-12&&e.clientX<r.right+12&&e.clientY>r.top-12&&e.clientY<r.bottom+12){press('e');release('e')}}}})

// Like the V key, only while the player has a weapon: a tap drops it, and held down it aims until the finger lifts. That finger looks round too
const hurl=document.createElement('button');hurl.id='hurl9';touch.append(hurl);buttonFace(hurl,'hurl','Tap to drop your weapon, hold to throw it','Throw')
follow(hurl,e=>{audioStart();let {clientX:X,clientY:Y}=e;hurl.classList.add('active');press('v');return {move(e){look((e.clientX-X)*TURN,(e.clientY-Y)*TURN);X=e.clientX;Y=e.clientY},end(){hurl.classList.remove('active');release('v')}}})

// Like a click, only with a pistol in the hand, because Punch hits with it. That finger looks round too
const fire=document.createElement('button');fire.id='shoot9';touch.append(fire);buttonFace(fire,'shoot','Shoot','Shoot')
follow(fire,e=>{audioStart();let {clientX:X,clientY:Y}=e;fire.classList.add('active');if(!paused&&!launching)onfoot.punch(true);return {move(e){look((e.clientX-X)*TURN,(e.clientY-Y)*TURN);X=e.clientX;Y=e.clientY},end(){fire.classList.remove('active')}}})

// Like the H key, only while the player has another car or their own is far off
const mine=document.createElement('button');mine.id='mycar9';touch.append(mine);buttonFace(mine,'car','Bring your own car','My car');follow(mine,()=>{audioStart();mine.classList.add('active');press('h');return {end(){mine.classList.remove('active');release('h')}}})

// Only while there is a car guard to tip, city/car-guards.js. On foot and in the car.
const tip=document.createElement('button');tip.id='tip9';document.body.append(tip);follow(tip,()=>{audioStart();press('t');return {end(){release('t')}}})
let tipped=''

// ---------------------------------------------------------------- the buttons on foot
let use,hit,leap // use says Get in beside the car, hit says Kick for a climber, leap says To pipe beside one and Climb at a ladder
for(let [k,face,name,title] of [['e','hand2','Use','Get in or out, or use a door'],['r','hand','Grab','Counter a blow when this turns red, or pull someone down from behind'],['q','dodge','Dodge','Dodge'],
 ['c','crouch','Crouch','Crouch, slide while running, kick in a jump, or let go'],['f','fist','Punch','Punch or kick'],[' ','up','Jump','Jump, climb or pull up']]){
 let b=document.createElement('button');buttonFace(b,face,title,name);b.dataset.does=k;moves.append(b);if(k==='e')use=b;if(k==='f')hit=b;if(k===' ')leap=b
 follow(b,e=>{
  let {clientX:X,clientY:Y}=e;b.classList.add('active');press(k)
  return {move(e){look((e.clientX-X)*TURN,(e.clientY-Y)*TURN);X=e.clientX;Y=e.clientY},end(){b.classList.remove('active');release(k)}}})} // the thumb that jumps can look round too

// ---------------------------------------------------------------- the stick
let frames=0,finger=null,x=0,y=0,held=false
function lean(e){
 let r=stick.getBoundingClientRect(),reach=r.width/2-14;x=(e.clientX-r.x-r.width/2)/reach;y=(e.clientY-r.y-r.height/2)/reach
 let l=hypot(x,y);if(l>1){x/=l;y/=l}
 knob.style.transform=`translate(${x*reach}px,${y*reach}px)`}
const rest=()=>{finger=null;x=y=0;knob.style.transform=''}
follow(stick,e=>{if(finger!==null)return;audioStart();intro=0;let id=finger=e.pointerId;lean(e);return {move(e){if(finger===id)lean(e)},end(){if(finger===id)rest()}}})

// ---------------------------------------------------------------- looking round, with any finger that is on neither
let eye=null,ex=0,ey=0
const sight=renderer.domElement
sight.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&eye===null){eye=e.pointerId;ex=e.clientX;ey=e.clientY}})
sight.onpointermove=e=>{if(e.pointerId!==eye)return;if(walk&&hypot(e.clientX-ex,e.clientY-ey)>3)hints.look();look((e.clientX-ex)*TURN,(e.clientY-ey)*TURN);ex=e.clientX;ey=e.clientY} // Safari has no movementX for a finger
for(let t of ['pointerup','pointercancel'])sight.addEventListener(t,e=>{if(e.pointerId===eye)eye=null})

// ---------------------------------------------------------------- what to do, said once
const hints={};for(let [k,text] of [['look','Drag anywhere to look around'],['walk','Push the stick to walk, all the way to run'],['edge','Crouch and walk over the edge to hang from it']]){
 let o=document.createElement('div');o.id=k+'hint9';o.className='hint9';o.textContent=text;document.body.append(o);let key='cape-drive-hint-'+k,done=false;try{done=!!localStorage.getItem(key)}catch{}
 if(k==='edge')hints.near=on=>o.classList.toggle('on',on&&!done);else o.classList.toggle('on',!done);hints[k]=()=>{if(done)return;done=true;setTimeout(()=>o.classList.remove('on'),900);try{localStorage.setItem(key,'1')}catch{}}}

return {
 // How far to the right and forwards the stick is, for walking in any direction. Null when it is not in use.
 get tilt(){return held?[x,-y]:null},
 frame(){
  let afoot=!!walk;if(document.body.classList.contains('afoot')!==afoot){document.body.classList.toggle('afoot',afoot);rest();fingers.clear();pedals()}
  if(fingers.size||driven.size)pedals()
  let who=!paused&&!launching&&CITY.guards?.near||'';if(who!==tipped){tipped=who;tip.classList.toggle('on',!!who);if(who)tip.textContent='Tip '+who}
  let armed=CITY.weapons?.inHand==='pistol';hurl.classList.toggle('on',!!CITY.weapons?.held);fire.classList.toggle('on',armed);mine.classList.toggle('on',!paused&&!launching&&!!CITY.garage?.missed);document.body.classList.toggle('working9',!!CITY.breakin?.on) // the hints would cover their hands
  if(afoot&&!(frames%12)){if(onfoot.hero.lowered)hints.edge();else hints.near(onfoot.atEdge())}
  if(afoot&&!(++frames%12)){let [word,title]=CITY.buses.button||CITY.weapons?.button||CITY.garage?.button()||[];if(word===undefined&&canEnter())[word,title]=['Get in','Get in the car'];buttonFace(use,word?'door':'hand2',title||'Get in or out, or use a door',word||'Use')
   let kick=CITY.climbers.holding();buttonFace(hit,kick?'stamp':'fist',kick?'Kick down':armed?'Hit with the pistol, or kick':'Punch or kick',kick?'Kick':armed?'Hit':'Punch')
   let pipe=!!CITY.climbing.near(),ladder=!pipe&&/Up|High/.test(CITY.ladders.ahead());buttonFace(leap,pipe||ladder?'hand2':'up',pipe?'Reach across to the pipe':ladder?'Climb the ladder':'Jump, climb or pull up',pipe?'To pipe':ladder?'Climb':'Jump');leap.classList.toggle('hot',pipe||ladder)}
  let l=hypot(x,y),on=afoot&&finger!==null&&l>DEAD&&!paused&&!launching
  if(!on&&!held)return
  // the keys that come closest, for climbing, hanging and flying
  keys.w=on&&-y>l*.383;keys.s=on&&y>l*.383;keys.a=on&&-x>l*.383;keys.d=on&&x>l*.383
  if(on)hints.walk()
  let run=keys.shift=on&&l>RIM
  stick.classList.toggle('run',run);held=on}}
})()
