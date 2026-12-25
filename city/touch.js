// Playing on a touch screen: a stick and buttons for whoever is on foot, in place of the driving buttons in #touch.
// They press the same keys as on a computer, so what a key does is decided in one place only. Settings > Touch controls
// turns them on, and they are on by default on phones.
CITY.thumbs=(()=>{
const RIM=.86,DEAD=.24 // of the stick's reach: from here on they run, and up to here nothing happens
document.head.insertAdjacentHTML('beforeend',`<style>
body.afoot #touch>button,body.afoot #touch>span,body:not(.afoot) #afoot9{display:none}
#afoot9{position:relative;width:100%;display:flex;justify-content:space-between;align-items:flex-end;pointer-events:none}
#afoot9>*{pointer-events:auto;touch-action:none;-webkit-touch-callout:none;-webkit-user-select:none}
#stick9{position:relative;width:124px;height:124px;border-radius:50%;background:#101d2280;border:2px solid #ffffff50;box-sizing:border-box}
#stick9 i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:#fffcf4c0;pointer-events:none}#stick9.run{border-color:#ffb81c}#stick9.run i{background:#ffb81c}
#moves9{display:grid;grid-template-columns:repeat(3,58px);gap:8px}
#touch #moves9 button{width:58px;max-width:none;height:54px;padding:0;flex-direction:column;gap:1px;font:bold 11px Arial;touch-action:none;-webkit-touch-callout:none}#moves9 svg{width:22px;height:22px}#moves9 button.active{background:#007749}
@media(pointer:coarse){body.afoot:has(#showTouch:checked) aside{bottom:148px}}
@media(max-height:480px){#touch #moves9 button{height:48px}#stick9{width:112px;height:112px}}
</style>`)
Object.assign(glyphs,{
 fist:'M6 11V7a2 2 0 0 1 4 0V6a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v6q0 7-6 7-4 0-6-4l-2-3q1-3 4 0M10 7v4M14 7v4',
 hand:'M7 12V6a1.5 1.5 0 0 1 3 0V4a1.5 1.5 0 0 1 3 0v1a1.5 1.5 0 0 1 3 0v2a1.5 1.5 0 0 1 3 0v7q0 7-6 7-4 0-6-4l-3-5q2-2 3 0M10 6v5M13 5v6M16 7v4',
 dodge:'M4 8h13M13 4l4 4-4 4M20 16H7M11 12l-4 4 4 4',crouch:'M12 3v9M8 8l4 4 4-4M5 17h14M5 21h14'})
touch.insertAdjacentHTML('beforeend','<div id="afoot9"><div id="stick9" aria-label="Move. Push it to the edge to run"><i></i></div><div id="moves9"></div></div>')
const stick=document.getElementById('stick9'),knob=stick.firstElementChild,moves=document.getElementById('moves9')
const press=key=>onkeydown({key,repeat:false,preventDefault(){}}),release=key=>onkeyup({key})

// ---------------------------------------------------------------- the buttons
for(let [k,face,name,title] of [['e','exit','Use','Get in or out, or use a door'],['r','hand','Grab','Catch a punch and throw, or pull someone down'],['q','dodge','Dodge','Dodge'],
 ['c','crouch','Crouch','Crouch, slide while running, or let go'],['f','fist','Punch','Punch or kick'],[' ','up','Jump','Jump, climb or pull up']]){
 let b=document.createElement('button');buttonFace(b,face,title,name);b.dataset.key=k;moves.append(b)
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('active');press(k)
  if(k==='c'&&!onfoot.hero.grounded&&keys.shift)again=2} // in the air this is the slide kick, for which Shift is pressed anew
 b.onlostpointercapture=()=>{b.classList.remove('active');release(k)}}

// ---------------------------------------------------------------- the stick
let finger=null,x=0,y=0,held=false,again=0
function lean(e){
 let r=stick.getBoundingClientRect(),reach=r.width/2-14;x=(e.clientX-r.x-r.width/2)/reach;y=(e.clientY-r.y-r.height/2)/reach
 let l=hypot(x,y);if(l>1){x/=l;y/=l}
 knob.style.transform=`translate(${x*reach}px,${y*reach}px)`}
stick.onpointerdown=e=>{if(finger!==null)return;e.preventDefault();audioStart();intro=0;finger=e.pointerId;stick.setPointerCapture(finger);lean(e)}
stick.onpointermove=e=>{if(e.pointerId===finger)lean(e)}
stick.onlostpointercapture=e=>{if(e.pointerId!==finger)return;finger=null;x=y=0;knob.style.transform=''}

// ---------------------------------------------------------------- looking round, with any finger that is on neither
let eye=null,ex=0,ey=0
const sight=renderer.domElement
sight.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&eye===null){eye=e.pointerId;ex=e.clientX;ey=e.clientY}})
sight.onpointermove=e=>{if(e.pointerId!==eye)return;look((e.clientX-ex)*1.7,(e.clientY-ey)*1.7);ex=e.clientX;ey=e.clientY} // Safari has no movementX for a finger
for(let t of ['pointerup','pointercancel'])sight.addEventListener(t,e=>{if(e.pointerId===eye)eye=null})

return {
 // How far to the right and forwards the stick is, for walking in any direction. Null when it is not in use.
 get tilt(){return held?[x,-y]:null},
 frame(){
  // whoever drives a stolen car is on foot as far as the game knows
  let afoot=!!walk&&!CITY.carjack?.driving;if(document.body.classList.contains('afoot')!==afoot){document.body.classList.toggle('afoot',afoot);if(!afoot){finger=null;x=y=0;knob.style.transform=''}}
  let l=hypot(x,y),on=afoot&&finger!==null&&l>DEAD&&!paused&&!launching
  if(!on&&!held)return
  // the keys that come closest, for climbing, hanging and flying
  keys.w=on&&-y>l*.383;keys.s=on&&y>l*.383;keys.a=on&&-x>l*.383;keys.d=on&&x>l*.383
  let run=on&&l>RIM;keys.shift=run&&!again;if(again)again--
  stick.classList.toggle('run',run);held=on}}
})()
