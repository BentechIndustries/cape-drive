// Where to begin, picked on a picture of the game's own city from above. The picture is behind the start screen too, a little
// closer, and Start game opens it. A suburb picked there loads while the picture closes in on it, and the camera of the game
// takes over on the way, in one movement down to the car. The pictures are taken in the game by tools/aerial.js, which also writes city/aerial.js: the
// whole island, a sharper one of the part with the suburbs for computers, and a close-up of each suburb, fetched when it is
// about to be picked and only shown while closing in. The suburbs are those of CITY.starts in city/places.js.
CITY.chooser=(()=>{
const {city:[BOX,WIDE],sharp:[SHARP,FINE],near:CLOSEUPS}=CITY.aerial // where the pictures lie, in game metres, and their width in pixels
const CREDIT='© OpenStreetMap contributors. Contains modified Copernicus Sentinel data' // the map the city is built from, and the colours of the ground
const SPEED=4/DOWN,RAMP=.9 // how fast it closes in, as the camera starts down in index.html: the height shrinks by this share of itself a second. And the seconds to get there
const HOLD=1400,SHOWN=[400,170] // metres above the ground: where it waits for the streets if it has to, and between which the picture gives way to the game
document.head.insertAdjacentHTML('beforeend',`<style>
#chooser{position:fixed;inset:0;z-index:21;overflow:hidden;background:#296f80;color:#fffcf4;font-family:Arial;cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;transition:opacity .55s}
#chooser[hidden]{display:none}#chooser.gone{opacity:0;pointer-events:none}
#chooser.behind{z-index:14;cursor:default}#chooser.behind :is(#dots9,.edge9){opacity:0;visibility:hidden}#credit9{display:none}.sky9 #credit9{display:block;position:absolute;left:0;right:0;bottom:0;padding:0 7vw 16px;letter-spacing:0;font:11px Arial;color:#dbe7e4;pointer-events:none}#chooser img{transition:opacity .4s}#chooser.moving img{transition:transform 1.1s cubic-bezier(.3,0,.2,1),opacity .4s}
#fromSky img{position:absolute;left:0;top:0;transform-origin:0 0;will-change:transform;display:block}#fromSky img:not([src]){display:none}
#fromSky img+img{opacity:0}#fromSky img+img.there{opacity:1}
#lit9{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;transition:opacity .3s}#lit9 path{fill:#fff;fill-opacity:.3;stroke:#fff;stroke-width:2;stroke-linejoin:round;opacity:0;transition:opacity .3s}#lit9 .near{opacity:1}#chooser:is(.behind,.going) #lit9{opacity:0}
#chooser.going{cursor:default}#chooser.going img{transition:opacity .4s}#fromSky img+img+img{mask-image:radial-gradient(closest-side,#000 70%,transparent)}
#chooser:after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,#06131fb3,transparent 20%,transparent 84%,#06131fb3);transition:opacity .5s}#chooser.going:after{opacity:0}
#dots9{position:absolute;z-index:1;inset:0;transition:opacity .3s}#chooser.going #dots9,#chooser.going .edge9{opacity:0;pointer-events:none}
#dots9 button{position:absolute;width:26px;height:26px;margin:-13px 0 0 -13px;padding:0;border:0;background:none;box-shadow:none;border-radius:50%;font:bold 13px Arial;color:inherit}
#dots9 i{position:absolute;left:7px;top:7px;width:12px;height:12px;box-sizing:border-box;border-radius:50%;background:#fff;border:3px solid #007749;box-shadow:0 0 0 1px #0008;transition:transform .12s}
#dots9 span{position:absolute;white-space:nowrap;line-height:18px;padding:0 5px;border-radius:5px;background:#07161fb3;pointer-events:none}
#dots9 .bare span{visibility:hidden}#dots9 .small i{transform:scale(.62);opacity:.8}#dots9 .near{z-index:2}#dots9 .near i{transform:scale(1.6);opacity:1}#dots9 .near span{visibility:visible;background:#007749}
#dots9 button:focus-visible{outline:2px solid #fff}
.edge9{position:absolute;z-index:3;left:0;right:0;transition:opacity .3s}#ask9{top:0;padding:22px 70px 0 24px;pointer-events:none}#ask9 h2{margin:0;font-size:24px}#ask9 p{margin:5px 0 0;font-size:14px;color:#dbe7e4}
#go9{bottom:0;pointer-events:none;padding:0 24px 24px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}#go9 button,#back7{width:auto;height:44px;padding:0 20px;border:0;border-radius:9px;font:bold 15px Arial;color:#fff9ea}
#go9 #lucky9{background:#007749}#go9 button{background:#213b42;pointer-events:auto}#go9 small{margin-left:auto;letter-spacing:0;font-size:11px;color:#dbe7e4}
#shut9{position:absolute;z-index:4;right:20px;top:18px}
@media(max-width:680px){#ask9{padding:16px 62px 0 16px}#ask9 h2{font-size:20px}#go9{padding:0 16px 14px}#shut9{right:14px;top:12px}#dots9 button{font-size:12px}#go9 small{margin:0;width:100%}}
</style>`)
document.body.insertAdjacentHTML('beforeend',`<section id="chooser" role="dialog" aria-label="Choose where to start" hidden><div id="fromSky"><img alt="" draggable="false"><img alt="" draggable="false"><img alt="" draggable="false"></div><svg id="lit9" aria-hidden="true"></svg><div id="dots9"></div>
<div id="ask9" class="edge9"><h2>Where do you want to start?</h2><p>Pick a suburb</p></div><button id="shut9" class="edge9" style="left:auto"></button>
<div id="go9" class="edge9"><button id="lucky9">Random suburb</button><button id="there9" hidden></button><small>${CREDIT}</small></div></section>`)
splash.insertAdjacentHTML('beforeend',`<small id="credit9">${CREDIT}</small>`) // the start screen's shade would hide the one below it
const el=id=>document.getElementById(id),box=el('chooser'),sky=el('fromSky'),[photo,sharp,near]=sky.children,dots=el('dots9'),lit=el('lit9'),lucky=el('lucky9'),there=el('there9')
buttonFace(el('shut9'),'close','Back to the main menu')
let on=false,behind=false,going=false,drawn=true,picked=null,left=0,top=0,k=1 // k: pixels a metre
const spots=CITY.starts.flatMap(name=>{let pin=atlasPins.find(p=>p[5]&&p[2]===name);return pin?[{name,x:pin[0],z:pin[1],small:CITY.mapPlain(pin),fame:CITY.fame(pin)}]:[]}).sort((p,q)=>p.fame-q.fame) // the best known get their names first
for(let s of [...spots].sort((p,q)=>p.x-q.x)){ // the Tab key goes from west to east
 let b=s.button=document.createElement('button');b.setAttribute('aria-label','Start in '+s.name);b.innerHTML='<i></i><span></span>';b.lastChild.textContent=s.name;b.classList.toggle('small',s.small)
 b.onfocus=()=>mark(s);b.onclick=e=>{if(!e.detail){e.stopPropagation();go(s)}};dots.append(b)} // a real click counts for the nearest dot, below
const SPOTS=[-1300,-1600,1300,1600].map((d,i)=>(i<2?Math.min:Math.max)(...spots.map(s=>i%2?s.z:s.x))+d) // the part to keep in sight
// what lights up under a suburb that is pointed at: its outline
for(let s of spots){s.land=CITY.suburbs.find(q=>q[0]===s.name)?.[1].map(q=>q.p)||[];s.shape=lit.appendChild(document.createElementNS('http://www.w3.org/2000/svg','path'))}
const load=()=>{if(!photo.src)photo.src='city/aerial/city.webp'}
// the finer pictures fade in where they lie, and not before they are there as a whole
const show_=(img,src)=>{img.src=src;return img.decode().then(()=>{if(img.src.endsWith(src))img.classList.add('there')}).catch(()=>{})}
// phones are short of memory, and their screens are too small to show the difference
const small=matchMedia('(pointer:coarse),(max-width:680px)')
const better=()=>{if(!small.matches&&!sharp.src)show_(sharp,'city/aerial/sharp.webp')}
// Each picture is a layer of its own, as large as its pixels. Laid out any smaller, the browser would keep a small copy and
// blow that up while closing in. They all move by the same steps, and then each takes its place on the big one.
const layers=[[photo,BOX,WIDE],[sharp,SHARP,FINE],[near,null,1]]
const place=([,at,n],steps)=>`${steps} translate(${(at[0]-BOX[0])*k}px,${(at[1]-BOX[1])*k}px) scale(${(at[2]-at[0])*k*devicePixelRatio/n})`
function pose(steps){for(let q of layers)if(q[1]){q[0].style.width=q[2]/devicePixelRatio+'px';q[0].style.transform=place(q,steps)}}
// The close-up of a suburb. It is only fetched when the suburb is pointed at, and laid out when closing in begins.
const fetched=new Map()
function fetch_(name){let at=CLOSEUPS[name];if(!at||fetched.has(name))return;let img=new Image;img.src=`city/aerial/${at[0]}.webp`;fetched.set(name,img);if(fetched.size>4)fetched.delete(fetched.keys().next().value)}
function closeUp(name){
 let at=CLOSEUPS[name];near.classList.remove('there');near.removeAttribute('src');layers[2][1]=null;if(!at)return
 fetch_(name);layers[2][1]=at[1];layers[2][2]=at[2];show_(near,`city/aerial/${at[0]}.webp`)}

// how the picture lies when nothing is picked: closer behind the start screen
function rest(){
 let by=behind?1.3:1,u=innerWidth*.55,v=innerHeight*.5
 pose(`translate(${u-(u-left)*by}px,${v-(v-top)*by}px) scale(${by})`)}
// the picture covers the window if it can, with every suburb in sight between the words at the top and the bottom
function lay(){
 let w=innerWidth,h=innerHeight,wide=w>h*1.5,head=wide?34:w<=680?66:84,foot=wide?26:w<=680?92:78, // on a wide window the words stand beside the suburbs
  [x0,z0,x1,z1]=SPOTS,[X0,Z0,X1,Z1]=BOX
 let fit=Math.min(w/(x1-x0),(h-head-foot)/(z1-z0)),fill=Math.max(w/(X1-X0),h/(Z1-Z0));k=Math.max(fit,Math.min(fill,fit*1.1))
 let W=(X1-X0)*k,H=(Z1-Z0)*k,hold=(at,size,room)=>size<room?(room-size)/2:Math.min(0,Math.max(room-size,at))
 left=hold(w/2-((x0+x1)/2-X0)*k,W,w);top=hold(head+(h-head-foot)/2-((z0+z1)/2-Z0)*k,H,h)
 for(let q of spots)q.shape.setAttribute('d',q.land.map(p=>'M'+p.map(([x,z])=>((x-X0)*k+left).toFixed(1)+' '+((z-Z0)*k+top).toFixed(1)).join('L')+'Z').join(''))
 photo.style.maskImage=W<w-1?'linear-gradient(90deg,transparent,#000 12%,#000 88%,transparent)':'none';rest()
 // names go on whichever side of the dot has room. One without room, or of a small suburb, shows when the dot is pointed at
 let taken=[...document.querySelectorAll('#ask9 h2,#ask9 p,#go9 button:not([hidden]),#go9 small,#shut9')].map(q=>{let c=document.createRange();c.selectNodeContents(q);c=c.getBoundingClientRect();return [c.left,c.top,c.right,c.bottom]})
 for(let s of spots){s.u=left+(s.x-X0)*k;s.v=top+(s.z-Z0)*k;s.button.style.left=s.u+'px';s.button.style.top=s.v+'px';s.button.classList.remove('bare');taken.push([s.u-8,s.v-8,s.u+8,s.v+8,s])}
 for(let s of spots){
  let label=s.button.lastChild,n=label.offsetWidth,m=18,sides=[[10,-m/2],[-n-10,-m/2],[-n/2,11],[-n/2,-m-11],[8,6],[-n-8,6],[8,-m-6],[-n-8,-m-6]],free=null
  for(let [a,b] of sides){let r=[s.u+a,s.v+b,s.u+a+n,s.v+b+m];if(!s.small&&r[0]>4&&r[2]<w-4&&!taken.some(t=>t[4]!==s&&r[0]<t[2]+1&&r[2]>t[0]-1&&r[1]<t[3]+1&&r[3]>t[1]-1)){free=[a,b];taken.push(r);break}}
  s.button.classList.toggle('bare',!free)
  let [a,b]=free||[clamp(-n/2,4-s.u,w-4-s.u-n),-m-14];label.style.left=13+a+'px';label.style.top=13+b+'px'}}
const nearest_=(u,v)=>spots.reduce((p,q)=>hypot(q.u-u,q.v-v)<hypot(p.u-u,p.v-v)?q:p)
let waiting=0
function mark(s){
 for(let q of spots){q.button.classList.toggle('near',q===s);q.shape.classList.toggle('near',q===s)}
 clearTimeout(waiting);if(s)waiting=setTimeout(()=>{if(on&&!going)fetch_(s.name)},120)} // not for every one the mouse passes
// Behind the start screen. The 3D picture is not drawn meanwhile, but the streets around the start go on loading.
function show(){
 if(!isGL||CITY.starts.length<2||going)return
 let was=on;on=false;behind=true;drawn=false;load();better();keys={}
 box.classList.remove('going','gone');box.classList.toggle('moving',was);box.classList.add('behind');box.hidden=false;document.body.classList.add('sky9');mark(null);lay();prepareStart()}
let preparing=false
function prepareStart(){
 if(preparing)return;preparing=true;let last=performance.now(),mine=null
 let more=()=>{
  let {x,z}=stands();if(!behind||!CITY.ready||CITY.ready(x,z)||mine&&CITY.elsewhere(...mine)){preparing=false;return}
  if(!CITY.status().jobs)CITY.hurry()
  let now=performance.now();mine=[x,z];CITY.step(...mine,(now-last)/1e3);last=now;setTimeout(more,16)}
 setTimeout(more,16)}
// the game begins without a suburb being picked here, as when it goes on after a reload
function leave(){if(going)return;on=behind=false;drawn=true;box.hidden=true;document.body.classList.remove('sky9')}
function open(){
 if(on)return;on=true;going=drawn=false;picked=null;load();better();keys={}
 help.hidden=true;paused=false;splash.hidden=true;there.hidden=true;box.classList.remove('going','gone','behind');box.classList.toggle('moving',behind);behind=false;box.hidden=false;mark(null);lay();lucky.focus({focusVisible:false})}
function close(){if(on&&!going){show();splash.hidden=false;startDrive.focus({focusVisible:false})}}
// s: a suburb, or nothing for the random one that is behind the start screen already
function go(s){
 if(going)return
 let at=s?startIn(s.name):home;if(!at)return
 if(goesOn){elsewhere9(s&&at);at=home}
 closeUp(at.name);going=true;if(at!==home)beginAt(at)
 clearTimeout(waiting)
 let still=matchMedia('(prefers-reduced-motion:reduce)').matches,x=(at.x-BOX[0])*k,z=(at.z-BOX[1])*k
 // Closing in on the spot, turned so that the way ahead is up, as the camera will see it. Everything goes by the height from
 // which the camera would see as much as the picture shows. It starts from where the picture is now, also when that is still
 // on its way from behind the start screen. The spot reaches the middle and the turn is done by HOLD.
 let lens=innerHeight/2/Math.tan((view===3?65:58)*PI/360),{a:size,e:u,f:v}=new DOMMatrix(getComputedStyle(photo).transform),by=size/((BOX[2]-BOX[0])*k*devicePixelRatio/WIDE)
 let top_=Math.log(lens/k/by),low=Math.log(HOLD),turn=Math.atan2(sin(at.r),cos(at.r));u+=x*by;v+=z*by
 let steps=y=>{let w=clamp((top_-y)/(top_-low),0,1);w=w*w*w*(w*(6*w-15)+10);return `translate(${u+(innerWidth/2-u)*w}px,${v+(innerHeight/2-v)*w}px) rotate(${turn*w}rad) scale(${lens/k/Math.exp(y)}) translate(${-x}px,${-z}px)`}
 // The browser moves the picture by itself, however busy the game is with building the streets. path: the logarithm of the
 // height after so many seconds, so that a steady speed looks steady
 let moves=[],path
 let along=(way,secs)=>{
  let times=[];for(let t=0;t<secs;t+=t<4?.04:.4)times.push(t);times.push(secs);path=way
  let old=moves,since=document.timeline.currentTime
  moves=layers.filter(q=>q[1]).map(q=>{let m=q[0].animate(times.map(t=>({offset:t/secs,transform:place(q,steps(way(t)))})),{duration:secs*1e3,fill:'forwards'});m.startTime=since;return m})
  for(let m of old)m.cancel()}
 let secs_=()=>Math.min(document.timeline.currentTime-moves[0].startTime,moves[0].effect.getTiming().duration)/1e3
 // from height y at speed v up to full speed, and on until a little below where the game takes over
 let dive=(y,v)=>{let ramp=RAMP*Math.max(0,1-v/SPEED);return [t=>y-(t<ramp?v*t+(SPEED-v)*t*t/2/ramp:SPEED*(t-ramp/2)+v*ramp/2),(y-Math.log(SKY/2)-v*ramp/2)/SPEED+ramp/2]}
 // At first it slows down again by itself at HOLD and only drifts on, for as long as the streets may take
 let [first]=dive(top_,0),full=(top_-low)/SPEED+RAMP/2,float=t=>t<full?first(t):low-SPEED*.35*(1-Math.exp((full-t)/.35))-.015*(t-full)
 box.classList.remove('moving');box.classList.add('going');pose(steps(top_))
 if(!still)along(float,full+24)
 CITY.hurry?.();dots.querySelector(':focus')?.blur()
 let began=performance.now(),last=began
 // The streets first. Then the first pictures from up there are made behind the map, because they take longest.
 let built=()=>{
  let now=performance.now()
  if(CITY.ready&&!CITY.ready(pos.x,pos.z)&&now-began<2e4){if(!CITY.status().jobs)CITY.hurry();CITY.step(pos.x,pos.z,(now-last)/1e3);last=now;return setTimeout(built)}
  intro=still?0:DOWN;drawn=true;requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
   drawn=false;if(still)return setTimeout(down,Math.max(0,300-(performance.now()-began)))
   let t=secs_(),y=path(t);along(...dive(y,(y-path(t+.01))/.01));arrive()})))}
 let arrive=()=>{let y=path(secs_());y<Math.log(SKY)?down(Math.exp(y)):setTimeout(arrive,5)}
 function down(height){
  drawn=true;leave9();box.style.pointerEvents='none'
  if(still)return away()
  intro=DOWN*(height/SKY)**.25;pose(steps(Math.log(height)));for(let m of moves)m.cancel()
  requestAnimationFrame(follow)}
 // the map stays on the ground under the camera while it gives way. A key ends the way down, and the pause menu lies below the map
 function follow(){
  let height=landing(),[from,to]=SHOWN.map(Math.log),left=(Math.log(height)-to)/(from-to)
  if(!intro||paused||launching||left<=0)return away()
  box.style.transition='none';box.style.opacity=Math.min(1,left);pose(steps(Math.log(height)));requestAnimationFrame(follow)}
 function away(){
  box.style.transition='';box.style.opacity='';box.classList.add('gone')
  setTimeout(()=>{on=going=false;box.hidden=true;box.style.pointerEvents='';near.classList.remove('there');document.body.classList.remove('sky9')},600)}
 built()}
box.onpointermove=e=>{if(!going&&e.pointerType==='mouse')mark(e.target.closest('.edge9')?null:nearest_(e.clientX,e.clientY))}
// A mouse shows what it is about to pick. A finger picks first, and then presses the button that names the suburb.
let finger=false;box.onpointerdown=e=>finger=e.pointerType!=='mouse'
box.onclick=e=>{
 if(going||e.target.closest('.edge9'))return
 let s=nearest_(e.clientX,e.clientY);mark(s)
 if(!finger)return go(s)
 picked=s;there.textContent=`Start in ${s.name}　→`;there.hidden=false}
lucky.onclick=()=>go();there.onclick=()=>go(picked);el('shut9').onclick=close
box.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')close()};box.onkeyup=e=>e.stopPropagation()
addEventListener('resize',()=>{if((on||behind)&&!going){box.classList.remove('moving');lay()}})
if(launching){load();CITY.playable.then(()=>{if(launching&&!on)show()})}
return {open,close,go,show,leave,spots,get on(){return on},get behind(){return behind},get covers(){return (on||behind)&&!drawn}}})()
