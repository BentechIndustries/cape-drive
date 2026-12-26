'use strict'
// ---------------------------------------------------------------- feet in water
// Splashes for whoever walks, runs, crouches, slides, lands or rolls in water. CITY.waterDepth says how deep the water is
// where someone stands: the sea, the harbour, the tidal pool, the fountain on the Heerengracht, rivers, ponds and swimming
// pools. impactSound() and parkourSound() in index.html ask `CITY.splash` before they play a step on dry ground. The recordings
// are in city/splash-data.js.
{
const DEEP=.3 // from here on a leg pushes through the water and does not just slap on it
const FILM=.05 // ponds and pools are painted on the ground. This deep, someone stands on them
// what a foot or a body does: how loud, how fast it is played, and which splash whatever the depth
const KINDS={run:[.22,1.04],walk:[.135,.97],crouch:[.035,.88],jump:[.18,1.08],slide:[.2,1.1,'deep'],land:[.38,.94,'big'],roll:[.34,1,'big']}
const clips={},last={}
let ctx,out,slid=9

// ---- how deep?
let sheets // the triangles of the open sea, as [a,b,c,d,e,f]
const within=([a,b,c,d,e,f],x,z)=>{let p=(c-a)*(z-b)-(d-b)*(x-a),q=(e-c)*(z-d)-(f-d)*(x-c),r=(a-e)*(z-f)-(b-f)*(x-e);return p>=0&&q>=0&&r>=0||p<=0&&q<=0&&r<=0}
function openSea(x,z){
 if(!sheets){let p=water.geometry.attributes.position,ix=water.geometry.index;sheets=[];for(let i=0;i<ix.count;i+=3)sheets.push([0,1,2].flatMap(k=>[p.getX(ix.getX(i+k)),p.getZ(ix.getX(i+k))]))}
 return sheets.some(t=>within(t,x,z))}
CITY.openSea=openSea
// metres of water above the feet of someone at height y, or 0 where it is dry
CITY.waterDepth=(x,z,y)=>{
 if(mall?.on)return 0
 let ground=footing(x,z)
 for(let [X,Z,r,top] of CITY.fountains||[])if(hypot(x-X,z-Z)<r)return Math.max(0,top-y)
 if(y>ground+.3)return 0 // on a bridge, a jetty, a boat or a rock
 let stream=CITY.stream?.(x,z);if(stream>-Infinity)return Math.max(0,stream-y)
 let level=water.geometry.attributes.position.getY(0)
 if(y<level+.6){
  for(let [p,top] of CITY.tidalPools||[])if(top>y&&inside(x,z,p))return top-y
  if(level>y&&openSea(x,z))return level-y}
 return CITY.pond?.(x,z)||CITY.inHarbour?.(x,z)&&y<ground+.03?FILM:0}

// ---- playing them
function begin(){
 ctx=motorCtx;out=ctx.createDynamicsCompressor();out.threshold.value=-10;out.knee.value=8;out.ratio.value=6;out.attack.value=.003;out.release.value=.12;out.connect(ctx.destination)
 for(let kind in CITY.splashes){clips[kind]=[];for(let text of CITY.splashes[kind])ctx.decodeAudioData(Uint8Array.from(atob(text),c=>c.charCodeAt(0)).buffer).then(got=>clips[kind].push(got)).catch(()=>console.warn('Could not load a splash'))}}
function play(group,loud,rate,muffle,pan){
 let list=clips[group];if(!list?.length)return false
 let i=Math.floor(Math.random()*(list.length-(group in last&&list.length>1?1:0)));if(list.length>1&&i>=last[group])i++;last[group]=i
 let src=ctx.createBufferSource(),gain=ctx.createGain(),tone=ctx.createBiquadFilter(),side=ctx.createStereoPanner(),b=list[i],d=b.getChannelData(0),from=b.start
 if(from===undefined){from=0;while(from<d.length&&Math.abs(d[from])<.02)from++;from=b.start=Math.max(0,from/b.sampleRate-.003)} // the silence MP3 puts in front
 src.buffer=b;src.playbackRate.value=rate*(.92+.16*Math.random());gain.gain.value=loud*(.85+.3*Math.random());tone.type='lowpass';tone.Q.value=-3;tone.frequency.value=muffle;side.pan.value=pan
 src.connect(tone).connect(gain).connect(side).connect(out);src.onended=()=>side.disconnect();src.start(0,from);return true}
// what: one of KINDS. h: who does it, the player or someone on the street. at: how loud, which side and how dull, for a step that
// city/footsteps.js has placed. True if it was in water and was heard.
CITY.splash=(what,h,power=4,at)=>{
 let kind=KINDS[what];if(!kind||muted||paused||launching||motorCtx?.state!=='running')return false
 if(!ctx)begin()
 let me=h===person,depth=CITY.waterDepth(h.x,h.z,me?onfoot.hero.y:h.up??gnd(h.x,h.z));if(!depth)return false
 let ear=walk?person:pos,far=me?0:hypot(ear.x-h.x,ear.z-h.z);if(far>60)return true
 let wade=clamp((depth-DEEP/2)/DEEP,0,1),[loud,rate,group]=kind
 if(what==='land')loud*=clamp(.45+power/14,.5,1.15)
 return play(group||(wade>.5?'deep':'light'),(at?.loud??loud/(1+.05*far))*(1+.25*wade),rate*(1-.1*wade),Math.min(at?.muffle??2e4,(15000-8000*wade)/(1+far*.03)),at?.pan||0)}
// a slide: one splash every so many metres instead of the scrape
CITY.wade=(h,metres,entering)=>{
 slid=entering?9:slid+metres
 if(!CITY.waterDepth(h.x,h.z,h.y))return false
 if(slid>1.1&&CITY.splash('slide',person))slid=0
 return !!ctx}
}
