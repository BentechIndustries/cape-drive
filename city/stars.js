// The wanted level: up to five stars at the top right, only while somebody is after the player. ADT are worth one star. The
// police are worth two to four, one more for each car they send, and all five once an officer was shot or it has become
// very bad. The stars flash while none of them can see the player, who then only has to stay out of sight.
CITY.stars=(()=>{
const MOST=5,WORST=14 // the last star without a shot at an officer: how bad it is then, see MORE in city/police.js
const BLIND=4 // seconds without a sign of the player until they flash. The police say that they have lost sight at the same moment
document.head.insertAdjacentHTML('beforeend',`<style>#stars9{position:absolute;right:3%;top:122px;z-index:4;pointer-events:none;display:flex;gap:3px;filter:drop-shadow(0 1px 3px #000a)}#stars9[hidden]{display:none}body.launching #stars9{display:none}
body:has(#cycle9:not(:checked)) #stars9{transform:translateY(-35px)}body:has(#stars9:not([hidden])) #stats9{top:156px}
@media(max-width:850px) and (min-height:481px){body.guided #stars9{top:182px}body.guided:has(#stars9:not([hidden])) #stats9{top:216px}}
#stars9 svg{width:26px;height:26px;fill:#0b151a80;stroke:#fff9ea99;stroke-width:1.3;stroke-linejoin:round}#stars9 .on{fill:#ffc21c;stroke:#fff3c4}#stars9 .new{animation:star9 .45s ease-out}#stars9.blind .on{animation:blind9 .9s steps(1) infinite}
@keyframes star9{from{transform:scale(2.2);opacity:0}}@keyframes blind9{50%{fill:#0b151a80;stroke:#fff9ea99}}</style>`)
document.body.insertAdjacentHTML('beforeend',`<div id="stars9" role="img" hidden>${'<svg viewBox="0 0 24 24"><path d="M12 2l3 6.6 7.1.8-5.3 4.8 1.5 7L12 17.6l-6.3 3.6 1.5-7L1.9 9.4 9 8.6z"/></svg>'.repeat(MOST)}</div>`)
const box=document.getElementById('stars9'),stars=[...box.children];let shown=0,flashing=false
// how many, and whether they have lost sight of the player
function now(){
 if(mall?.on)return [0,false] // its own guards see to it in there
 let {wanted,level,bad,worst,blind}=CITY.police.state(),adt=CITY.response.after()
 return wanted?[worst>1||bad>=WORST?MOST:1+level,blind>BLIND]:adt?[1,adt==='search']:[0,false]}
function frame(){
 if(!CITY.police||!CITY.response)return
 let [n,blind]=now()
 if(n!==shown){stars.forEach((o,i)=>{o.classList.toggle('on',i<n);o.classList.toggle('new',i<n&&i>=shown)});shown=n;box.hidden=!n;box.setAttribute('aria-label',`Wanted level: ${n} of ${MOST}`)}
 if(blind!==flashing)box.classList.toggle('blind',flashing=blind)}
return {frame,get level(){return shown}}})()
