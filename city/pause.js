// The pause menu: a list on the left, and one page at a time beside it. Its markup is #help in index.html.
// On a narrow screen a page takes the place of the list, with Back above it.
CITY.menu=(()=>{
// What the keys do. A new key needs a line here. Each word is drawn as a key, with _ for a space in its name. Words in
// lower case and + are plain text. The third entry is what does it with Touch controls on: the same text with another
// button, or [button, text]. Lines without one are left out there.
const KEYS={
 Driving:[
  ['W A S D','Drive and steer, like the arrow keys',['Left Right Go Brake','Steer and drive']],
  ['Shift','Nitro','Nitro'],
  ['Space','Handbrake','Handbrake'],
  ['E','Get out. At speed, jump out','Get_out'],
  ['Mouse','Look around',['drag','Look around']],
  ['C','Change the view','Camera'],
  ['hold B','Look behind','hold Behind'],
  ['hold G','Horn','hold Horn'],
  ['M','Map and fast travel',['tap the round map','Map and fast travel']],
  ['P','Pause','Pause']],
 'On foot':[
  ['W A S D','Walk','Stick'],
  ['Shift','Run',['Stick to its edge','Run']],
  ['Space','Jump','Jump'],
  ['Mouse','Look around',['drag','Look around']],
  ['C','Crouch, and stand up again','Crouch'],
  ['Shift + C','Slide',['run + Crouch','Slide']],
  ['Space then C','Jump with the legs up: further, over low walls and into a slide',['Jump then Crouch','Jump with the legs up: further, over low walls and into a slide']],
  ['E','Get in a car, or pull someone out of theirs. Get on a bus, ride in a minibus taxi, or pick up a weapon','Use'],
  ['hold E','Hijack a minibus taxi','hold Use'],
  ['H','Call your own car to the nearest road','My_car'],
  ['T','Tip a car guard','Tip'],
  ['M','Map and fast travel',['tap the round map','Map and fast travel']]],
 Climbing:[
  ['W + Space','Vault, pull up, or climb a pipe, pole or tree',['Stick + Jump','Vault, pull up, or climb a pipe, pole or tree']],
  ['Space','In the air, grab an edge or a pole','Jump'],
  ['A or D + Space','Leap to the next pipe or sill',['Stick + Jump','Leap to the next pipe or sill']],
  ['Shift + S','Slide down a pipe or pole',['Stick to its edge','Pulled down, slide down a pipe or pole']],
  ['C','Let go. At the edge of a roof, hang from it','Crouch'],
  ['Shift + Space','Beside a tall wall, run along it',['run + Jump','Beside a tall wall, run along it']],
  ['Space','Just before landing, roll out of a big drop','Jump']],
 Fighting:[
  ['F or Click','Jab, cross, hook','Punch'],
  ['C then F','Crouched, a low punch that folds them over',['Crouch then Punch','Crouched, a low punch that folds them over']],
  ['Shift + W + F','Running, or off a wall or a vault, kick. A or D: to that side',['run + Punch','Kick, also off a wall or a vault']],
  ['F','Falling on somebody, land on them','Punch'],
  ['R or Right_click','Counter a blow, when the fist or weapon flashes red. An officer loses his pistol that way','Grab'],
  ['F or Click','With a baton, a knife or pepper spray in your hand, use it','Punch'],
  ['Click','With a pistol in your hand, shoot','Shoot'],
  ['F','With a pistol in your hand, hit with it. That uses no bullets','Hit'],
  ['G','Put your weapon on the belt, or take it out'],
  ['V','Drop your weapon','tap Throw'],
  ['hold V','Aim, and throw your weapon when you let go','hold Throw'],
  ['A S D + R','Throw them that way. With none held, at whatever hurts most',['Stick + Grab','Throw them that way. Without it, at whatever hurts most']],
  ['R or Right_click','From behind, pull someone down. At a sprint, push off them in passing','Grab'],
  ['Q','Dodge','Dodge'],
  ['X','Slow motion, once its ring is full. Keep moving to fill it',['tap the X','Slow motion, once its ring is full. Keep moving to fill it']],
  ['C','In mid-air, slide kick',['Jump then Crouch','Slide kick']]],
 Flying:[
  ['E','At a launch, take out a paraglider. In the air, exit it','Use'],
  ['Shift + W','Run down the slope to take off',['Stick to its edge','Run down the slope to take off']],
  ['A D','Steer',['Stick left or right','Steer']],
  ['W','Faster',['Stick up','Faster']],
  ['S','Brake, and slow down to land',['Stick down','Brake, and slow down to land']],
  ['C','Change the view','Crouch']]}

document.head.insertAdjacentHTML('beforeend',`<style>
#help{position:fixed;inset:0;z-index:20;display:grid;grid-template-rows:minmax(100%,auto);grid-template-columns:minmax(230px,320px) minmax(0,820px);gap:4vw;box-sizing:border-box;padding:0 5vw;overflow:auto;overscroll-behavior:contain;color:#fff9ea;background:linear-gradient(90deg,#071922f2,#071922c4 32%,#07192233 75%);font:400 14px/1.5 Arial}#help[hidden],#help [hidden]{display:none!important}
#help.open{background:linear-gradient(90deg,#071922f2,#071922d9 45%,#07192299)}
body:has(#help:not([hidden])) :is(header,footer,aside,nav,#dial,#touch,#roadCall,#gps,#tally,#shout,#hour9,#stars9,#stats9,#credit,#back9,#catch9,#ring9,#pull9,#take9,#called9,#shout9,.hint9){visibility:hidden!important}
#choices9{align-self:center;display:flex;flex-direction:column;align-items:flex-start;gap:4px;padding:24px 0;min-width:0}
#where9{color:#5fd3a0;font:bold 12px Arial;letter-spacing:2px;text-transform:uppercase}
#help h2{margin:6px 0 24px;font:italic 900 clamp(30px,3.6vw,44px)/1.05 Arial;letter-spacing:-1px}
#help button{box-shadow:none;color:inherit}#help button:focus-visible{outline:2px solid #5fd3a0;outline-offset:2px}
#choices9 button{width:100%;height:48px;padding:0 18px;border:0;border-radius:9px;background:none;text-align:left;font:italic 800 23px Arial;letter-spacing:-.3px;transition:background .12s,padding .12s}
#choices9 button:is(:hover,:focus,[aria-current=true]){padding-left:24px;outline:0}
#choices9 button:hover,#choices9 button[aria-current=true]{background:#ffffff1f}#choices9 button:focus{background:#007749}
#toMenu{margin-top:18px}
body.launching :is(#where9,#resume,#openMap9,#bring9),body.mission :is(#openMap9,#bring9){display:none}
#pages9{align-self:center;min-width:0;margin:24px 0;padding:26px 30px 30px;max-height:calc(100% - 48px);overflow:auto;overscroll-behavior:contain;box-sizing:border-box;border:1px solid #ffffff1f;border-radius:18px;background:#0d2029f2}
#help h3{margin:0 0 18px;font:italic 900 26px/1.1 Arial;letter-spacing:-.4px}#up9{display:none}
#pages9 p{margin:0 0 12px;max-width:68ch;font-size:13px;color:#c5d4d8}#pages9 p:last-child{margin:0}
#prefs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 36px}
#prefs fieldset{min-width:0;margin:0;padding:0;border:0}
#prefs legend{display:flex;justify-content:space-between;box-sizing:border-box;width:100%;margin:0 0 8px;padding:0;color:#5fd3a0;font:bold 13px Arial}#clock9{color:#c5d4d8;font-weight:400}
#prefs label{display:flex;justify-content:space-between;align-items:center;gap:16px;min-height:44px;font-size:15px;cursor:pointer}#prefs label+label{border-top:1px solid #ffffff17}
#levels,#hours9,#ways9{display:flex;gap:3px;padding:3px;border-radius:10px;background:#ffffff14}
:is(#levels,#hours9,#ways9) button{flex:1 1 auto;width:auto;height:36px;padding:0 6px;border:0;border-radius:7px;background:none;font:bold 13px Arial;white-space:nowrap}
:is(#levels,#hours9,#ways9) button:hover{background:#ffffff1f}#levels button[aria-current=true]{box-shadow:inset 0 0 0 1px #5fd3a0}:is(#levels,#hours9,#ways9) button[aria-pressed=true]{background:#007749}
#prefs input[type=checkbox]{appearance:none;-webkit-appearance:none;flex:none;width:44px;height:26px;margin:0;border-radius:13px;background:#ffffff33;cursor:pointer;transition:background .15s}
#prefs input[type=checkbox]:before{content:"";display:block;width:20px;height:20px;margin:3px;border-radius:50%;background:#fff9ea;transition:transform .15s}
#prefs input[type=checkbox]:checked{background:#008a56}#prefs input[type=checkbox]:checked:before{transform:translateX(18px)}
#prefs label small{display:block;letter-spacing:0;font-size:12px;color:#c5d4d8;font-weight:400}:is(#afresh9,#log9){flex:none;width:auto;height:36px;padding:0 14px;border:0;border-radius:9px;background:#ffffff14;font:bold 13px Arial}:is(#afresh9,#log9):hover{background:#ffffff1f}#afresh9.sure{background:#a3262a}
#prefs input[type=range]{flex:0 1 170px;min-width:0;height:26px;margin:0;accent-color:#2cb67d;cursor:pointer}#prefs input:focus-visible{outline:2px solid #5fd3a0;outline-offset:2px}
#keys9{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 36px;align-content:start;min-height:265px;margin:14px 0 0}
#keys9 div{display:grid;grid-template-columns:142px minmax(0,1fr);gap:14px;align-items:center;min-height:52px;border-bottom:1px solid #ffffff17}
#keys9 dt{display:flex;flex-wrap:wrap;align-items:center;gap:4px;color:#c5d4d8;font-size:13px}#keys9 dd{margin:0;padding:6px 0;line-height:1.35}
#keys9 kbd{box-sizing:border-box;min-width:27px;padding:4px 7px;border:1px solid #ffffff59;border-bottom-width:3px;border-radius:6px;background:#ffffff12;color:#fff9ea;text-align:center;font:bold 12px/1.25 Arial}
@media(max-width:1080px){#prefs,#keys9{grid-template-columns:minmax(0,1fr)}#prefs{gap:20px}#keys9{min-height:530px}}
@media(max-height:560px){#help h2{margin-bottom:10px;font-size:26px}#choices9{padding:10px 0;gap:1px}#choices9 button{height:38px;font-size:19px}#toMenu{margin-top:4px}#pages9{margin:12px 0;padding:18px 22px;max-height:calc(100% - 24px)}#keys9{min-height:0}}
@media(max-width:700px){#help{grid-template-columns:minmax(0,1fr);padding:0 22px;background:linear-gradient(0deg,#071922f2,#071922b3)}#help.open{background:#071922f7}#help.open #choices9{display:none}
 #choices9 button{height:54px;font-size:25px}#pages9{align-self:start;margin:0;padding:18px 0 32px;border:0;background:none;max-height:none;overflow:visible}#keys9{min-height:0}#prefs{gap:24px}
 #up9{display:flex;align-items:center;gap:6px;width:auto;height:44px;margin:0 0 12px -8px;padding:0 14px 0 6px;border:0;border-radius:9px;background:none;font:bold 15px Arial}
 #ways9{flex-wrap:wrap}}
@media(prefers-reduced-motion:reduce){#help *{transition:none!important}}
</style>`)

const all=(q,o=help)=>[...o.querySelectorAll(q)],el=id=>document.getElementById(id),pages=el('pages9'),list=el('choices9')
const make=(tag,text,into)=>{let o=document.createElement(tag);o.textContent=text;into?.append(o);return o}
const press=(o,on)=>o.setAttribute('aria-pressed',on)

// ---------------------------------------------------------------- the list and its pages
function turn(page){
 help.classList.toggle('open',!!page);pages.hidden=!page;help.scrollTop=pages.scrollTop=0
 for(let s of all('section'))s.hidden=s.dataset.page!==page
 for(let b of all('button[data-page]',list))b.setAttribute('aria-current',b.dataset.page===page)
 if(page==='settings')paint();if(page==='controls')keysOf(walk&&!launching?CITY.glide?.flying?'Flying':mall?.mission||CITY.combat.hint?'Fighting':'On foot':'Driving')}
const narrow=matchMedia('(max-width:700px)')
function back(){let from=list.querySelector('[aria-current=true]');turn();from?.focus({focusVisible:false})}
for(let b of all('button[data-page]',list))b.onclick=()=>{
 if(help.classList.contains('open')&&b.getAttribute('aria-current')==='true')return back()
 turn(b.dataset.page);(narrow.matches?up9:b).focus({focusVisible:false})} // Safari does not focus a button by itself
const up9=el('up9');up9.innerHTML=icon('left')+'Back';up9.onclick=back
el('openMap9').onclick=()=>{toggle();showAtlas(true)}
el('bring9').onclick=()=>{toggle();CITY.garage.call()}
// The mouse moves the same highlight as the arrow keys, so that there is only ever one
list.onpointermove=e=>{let b=e.pointerType==='mouse'&&e.target.closest('button');if(b&&b!==document.activeElement)b.focus({preventScroll:true,focusVisible:false})}
help.addEventListener('keydown',e=>{
 // Enter and Space press what is highlighted. The game would take them for its own keys.
 if(e.key==='Enter'||e.key===' '){e.stopPropagation();return}
 if(!['ArrowUp','ArrowDown'].includes(e.key)||e.target.type==='range')return
 let inside=pages.contains(e.target)?pages:list,row=all('button,input,a',inside).filter(o=>o.offsetParent),i=row.indexOf(e.target)
 e.preventDefault();row[i<0?0:(i+(e.key==='ArrowDown'?1:row.length-1))%row.length]?.focus()})

// ---------------------------------------------------------------- settings
const hours=el('hours9'),loud=el('loud9')
for(let o of time9.options){let b=make('button',o.textContent,hours);b.dataset.hour=o.value;b.onclick=()=>{time9.value=o.value;time9.dispatchEvent(new Event('change'));paint()}}
function paint(){
 let m=Math.floor(hour*60+1e-7)%1440;el('clock9').textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
 for(let b of hours.children)press(b,b.dataset.hour===time9.value)
 loud.checked=!muted;sure(false);logged()}
loud.onchange=()=>sound.click()
// The crash log (city/crash-log.js), for the clipboard
const copyLog=el('log9'),logged=()=>{let n=CITY.log.size;copyLog.textContent='Copy';copyLog.disabled=!n;el('logged9').textContent=n?`${n} ${n>1?'notes':'note'} on errors and stops, kept in this browser`:'Nothing has gone wrong yet'}
copyLog.onclick=async e=>{
 e.preventDefault();let text=CITY.log.text(),ok=true
 try{await navigator.clipboard.writeText(text)}catch{ // not allowed for this page: the old way
  let o=make('textarea',text,help);o.select();ok=document.execCommand('copy');o.remove();copyLog.focus({focusVisible:false})}
 copyLog.textContent=ok?'Copied':'Not allowed'}
// Two presses, because nothing brings it back
const afresh=el('afresh9')
function sure(on){
 afresh.classList.toggle('sure',on);afresh.textContent=on?'Yes, erase it':'Start afresh'
 el('saved9').textContent=on?'Your cars, weapon, wingsuit and best score go':save9.works?'Saved by itself while you play':'This browser is not keeping it'}
afresh.onclick=e=>{e.preventDefault();if(!afresh.classList.contains('sure'))return sure(true);sure(false);save9.forget()}

// ---------------------------------------------------------------- controls
const ways=el('ways9'),keyList=el('keys9')
for(let name in KEYS)make('button',name,ways).onclick=()=>keysOf(name)
function keysOf(name){
 for(let b of ways.children)press(b,b.textContent===name)
 keyList.replaceChildren()
 for(let [keys,text,finger] of name==='Flying'?[...KEYS.Flying,...CITY.suit?.keys||[]]:KEYS[name]){
  if(showTouch.checked&&CITY.touch){if(!finger)continue;[keys,text]=Array.isArray(finger)?finger:[finger,text]}
  let row=make('div','',keyList),dt=make('dt','',row);make('dd',text,row)
  for(let k of keys.split(' '))make(/^[a-z+]/.test(k)?'span':'kbd',k.replace('_',' '),dt)}}

return {
 // when the game is paused, or with a page from the start screen
 show(page){
  toMenu.textContent=launching?'Back':'Main menu';el('bring9').hidden=!CITY.garage?.missed||!CITY.touch&&!showTouch.checked // with keys it is H
  let m=Math.floor(hour*60+1e-7)%1440
  el('where9').textContent=mall?.mission?'6 Spencer Road':district.textContent+'　'+String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
  help.querySelector('h2').hidden=launching
  turn(page);(page?list.querySelector(`[data-page=${page}]`):resume).focus({focusVisible:false})}}
})()
