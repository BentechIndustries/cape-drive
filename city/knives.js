'use strict'
// ---------------------------------------------------------------- knives
// The Okapi: a folding knife with a wooden handle and a moon and stars set into it. It is cheap, strong and carried all over South
// Africa, by farm workers and fishermen as well as by street gangs. Some of those who fight the player have one on them. They get it
// out soon after the fight has begun, keep further off than others, and either stab low or cut across. Both can be countered with R
// like any big blow: at the right moment that takes the knife off them, and a little early or late it often drops. Whoever goes down
// drops it, too. Then E picks it up and F cuts with it, across, back again and straight on: see city/weapons.js.
CITY.knives=(()=>{
const {weapons,boxing,combat:fight}=CITY,V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),chance=(a,b)=>a+Math.random()*(b-a)
// Who has one. Of the weapons that victims of street robberies told Stats SA about, 62 % were knives and 37 % guns (Victims of Crime
// 2018/19). For others who hit back it is a guess.
const SHARE={robber:.62,other:.12},SOON=[.5,1.6] // SOON: seconds until it comes out
const BIG=1.3 // so much bigger in the hands of others, or nobody would see it coming
const ASKEW=.72 // it lies across the palm, so it points so much further forward than the thumb does, in radians

// ---------------------------------------------------------------- the knife
// The big one, 907E: a blade of 104 mm, stamped from sheet steel and ground on one side, and a handle of 137 mm, bent like a banana.
// Measures in millimetres from the middle of the fist: across towards the edge, and up along the blade.
const WOOD=0x5e2a17,STEEL=0xb9bec4,EDGE=0xe6eaee,DULL=0x8d9298,INLAY=0xd9cfae
let model=null,looks=null
function build(){
 let {plate,pin}=CITY.pistol,k=kit(),bend=y=>10*((y-14)/70)**2,side=(y,out)=>{let end=Math.min(1,Math.sqrt(Math.max(0,1-(Math.max(0,Math.abs(y)-54)/14.5)**2)));return bend(y)+out*(12-.022*(y+66))*end}
 let ys=[...Array(18)].map((_,i)=>-68.4+i*8.05)
 k.solid('wood',WOOD,plate([...ys.map(y=>[side(y,1),y]),...ys.toReversed().map(y=>[side(y,-1),y])],14.5,3.4,null,3))
 k.solid('steel',STEEL,plate([[-6,58],[10,58],[12.5,72],[13,96],[11,122],[6.5,146],[1.5,161],[-3.4,171.5],[-5.6,160],[-6.8,132],[-7,90]],2.5,.9))
 k.solid('steel',EDGE,plate([[9.4,74],[12.9,73],[13.2,96],[11.2,122],[6.7,146],[1.6,161.5],[-2.6,170.5],[3.2,146],[7.6,121],[9.4,96]],1.1,.4)) // where it was ground
 for(let y of [58,-8])k.solid('steel',DULL,pin(2.6,15.6),0,y/1e3,(bend(y)-(y>0?0:1))/1e3)
 k.solid('steel',DULL,plate([[-8.6,-14],[-6.6,-14],[-5.4,20],[-6.4,60],[-10.4,66],[-11.4,60],[-8.4,20]],6,.6)) // the spring that locks it, along the back
 k.solid('steel',DULL,new T.TorusGeometry(.0075,.0011,6,16).rotateY(PI/2),0,.049,-.0165) // and its ring
 // a moon and three stars, on the left side only
 let flat=(s,y,z,turn=0)=>k.solid('steel',INLAY,new T.ShapeGeometry(s,5).rotateZ(turn).rotateY(PI/2).scale(1,.001,.001),.0074,y/1e3,(bend(y)+z)/1e3)
 let moon=new T.Shape();moon.absarc(0,0,5.6,.6,2*PI-.6);moon.absarc(2.6,0,4.2,2*PI-.86,.86,true);flat(moon,-40,0)
 let star=new T.Shape([...Array(10)].map((_,i)=>new T.Vector2(cos(i*PI/5)*(i%2?1.5:3.6),sin(i*PI/5)*(i%2?1.5:3.6))));for(let y of [-22,2,26])flat(star,y,0,.3)
 looks={wood:new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:0}),steel:new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.75,envMapIntensity:1.5})}
 let g=new T.Group();k.build(g,looks);return g}
function make(){let o=(model??=build()).clone();o.userData.solid=false;o.traverse(m=>{m.frustumCulled=false;m.castShadow=true});return o}

// ---------------------------------------------------------------- sounds
// Its lock runs over four notches as it opens
let opens=null
function clicks(at,loud=1){
 if(muted)return
 opens??=CITY.armed.sound(.3,t=>[0,.05,.094,.15].reduce((v,s,i)=>{let u=t-s;return u<0?v:v+(i>2?.9:.5)*Math.exp(-u*(i>2?130:240))*(.6*sin(2*PI*2600*u)+.5*sin(2*PI*4150*u)+.5*(Math.random()*2-1)*Math.exp(-u*700))},0))
 let d=cam.position.distanceTo(at),a=opens.cloneNode();a.volume=clamp(loud*.8/(1+d*.35),0,1);if(a.volume>.02)a.play().catch(()=>{})}
const sound=(at,loud)=>CITY.gunfire.play('body',at===person?cam.position:at,.5*loud,{rate:1.35})

// ---------------------------------------------------------------- in somebody else's hand
// Where the hands are, in the measures of CLUB in city/combat.js: on guard, drawn back, on the way, as it hits, knocked aside and at the belt
const GUARD={hand:[.19,-.08,.36],elbow:[.9,-.8,-.3],end:[-.5,.62,.6],other:[.12,-.13,.3]},BELT=[.25,-.5,.02],BELT_ELBOW=[.6,.1,-1],BELT_END=[0,-1,-.15]
const STAB={hand:[GUARD.hand,[.26,.03,.1],[.2,.01,.38],[.03,-.05,.63],[.6,-.16,.08],BELT],elbow:[GUARD.elbow,[.7,-.05,-1],[.8,-.5,-.5],[.6,-.8,-.1],[.6,-1,-.3],BELT_ELBOW],end:[GUARD.end,[-.3,.25,.9],[-.15,.12,1],[-.06,.1,1],[.95,.1,.3],BELT_END],
 other:[GUARD.other,[.1,-.02,.5],[.16,-.06,.3],[.2,-.12,.14]]}
const SLASH={hand:[GUARD.hand,[.44,.06,.14],[.34,.02,.54],[-.18,-.06,.5],[.6,-.16,.08],BELT],elbow:[GUARD.elbow,[1,-.3,-.25],[1,-.5,-.1],[.8,-.7,0],[.6,-1,-.3],BELT_ELBOW],end:[GUARD.end,[.62,.5,.6],[.35,.2,.92],[-.85,.08,.52],[.95,.1,.3],BELT_END],
 other:[GUARD.other,[.12,-.04,.46],[.16,-.08,.3],[.2,-.12,.16]]}
const hands=b=>b.kind==='slash'?SLASH:STAB
// Asked when a fight begins: in how many seconds somebody gets a knife out, or 0. Once and for all: h.hides
function hidden(h){
 h.hides??=h.guard||h.tough||h.crew||h.pistol||h.peaceful||fight.isWoman(h)||Math.random()>SHARE[h.jacker||h.robber?'robber':'other']?'':'knife'
 return h.hides&&!h.knife?chance(...SOON):0}
const stock=[];let told=0
function out(h){
 let o=stock.find(o=>!o.userData.by),own=h.manner;if(!o){o=make();o.scale.setScalar(BIG);o.visible=false;S.add(o);handheld.push(o);stock.push(o)}
 o.userData.by=h;h.knife={o,own};h.manner={...own,bones(h,rest){own?.bones?.(h,rest);fight.grip(h)},hold(h){own?.hold?.(h);if(h.knife)fight.held(h,h.knife.o)}}
 let {x,z}=h,rob=!!(h.jacker||h.robber);clicks(V3(x,cam.position.y,z));CITY.tempers?.shout(h,rob?'blade':'keepoff');fight.alarm(x,z,true,1)
 CITY.response.tell(told++<3?'They have a knife! Run, or press R on red to take it':'They have a knife!')}
function away(h){let k=h.knife;if(!k)return;h.knife=null;h.manner=k.own;k.o.userData.by=null;k.o.visible=false}
// Taken off them, or dropped. Without it robbers often run
function lost(h){away(h);h.hides='';let b=h.brawl;if(b&&(h.jacker||h.robber)&&Math.random()<.5)b.fights=false}

// ---------------------------------------------------------------- in the player's hand
const HOLD=[.2,-.25,-.42,-.3,.5,-.85]
const CUTS={
 cut:{T:.42,lands:.15,as:'jab',out:.45,keys:[[0,...HOLD],[.07,.33,-.12,-.3,.35,.8,-.45],[.12,.26,-.1,-.47,.3,.6,-.75],[.15,.1,-.11,-.55,-.2,.5,-.85],[.2,-.12,-.14,-.5,-.75,.4,-.55],[.27,-.22,-.2,-.38,-.9,.3,-.2],[.42,...HOLD]]},
 backcut:{T:.42,lands:.16,as:'jab',out:.3,keys:[[0,...HOLD],[.08,-.17,-.1,-.32,-.8,.45,-.3],[.13,-.08,-.1,-.46,-.5,.7,-.55],[.16,.07,-.11,-.55,.05,.75,-.7],[.21,.26,-.14,-.48,.6,.6,-.55],[.29,.33,-.19,-.36,.6,.55,-.4],[.42,...HOLD]]},
 thrust:{T:.52,lands:.2,as:'body',out:.15,heavy:true,at:.62,keys:[[0,...HOLD],[.11,.27,-.24,-.22,-.2,.3,-.95],[.2,.06,-.21,-.64,-.12,.22,-1],[.26,.06,-.21,-.63,-.12,.24,-1],[.36,.16,-.27,-.36,-.2,.25,-.95],[.52,...HOLD]]}}
// what hips, shoulders and the view do, for city/boxing.js
Object.assign(boxing.BODY,{
 //          side   up    on    lean  look  nod   turn  hips  lift
 cut:{from:.4,
  load:[    .04, -.02, -.01,  .05, -.05,  0,   -.4,  -.3,   .02],
  hit:[    -.03, -.03,  .07, -.1,   .06, -.01,  .5,   .45,  .02],
  past:[   -.06, -.03,  .06, -.12,  .17, -.02,  .85,  .7,   .01]},
 backcut:{from:.42,
  load:[   -.05, -.02, -.01, -.06,  .07,  0,    .8,   .6,   .02],
  hit:[     .02, -.02,  .07,  .09, -.04,  0,    .35,  .25,  .02],
  past:[    .05, -.02,  .05,  .11, -.16,  0,   -.25, -.15,  0]},
 thrust:{from:.44,
  load:[    .05, -.07, -.03,  .06, -.03, -.03, -.35, -.3,  -.04],
  hit:[    -.05, -.08,  .14, -.1,   .04, -.05, 1,     .85,  0],
  past:[   -.055,-.08,  .15, -.095, .08, -.04, 1.08,  .95,  0]}})
const vA=V3(),mA=new T.Matrix4()
weapons.kind('knife',{name:'knife',word:'Knife',use:'Cut',reach:.14,make,flat:V3(1,0,0),
 ...weapons.swings({moves:CUTS,guard:HOLD,order:['cut','backcut','thrust'],long:.13,askew:ASKEW,drop:.9}),
 belt(o,q,k){o.position.copy(q[3]).addScaledVector(k,.09);o.position.y+=.05;mA.makeBasis(vA.set(k.x,0,k.z),V3(0,-1,0),V3(k.z,0,-k.x));o.quaternion.setFromRotationMatrix(mA)}})
// The player's knife has met somebody: from land() in city/combat.js. down: it was the last they could take
function cut(h,down){sound(h.q[1].clone().add(V3(0,h.up??(mall?.on?0:gnd(h.x,h.z)),0)),1);if(down&&!mall?.on)CITY.police?.stabbed?.(h)}
return {ASKEW,make,hidden,out,away,lost,hands,sound,cut}})()
