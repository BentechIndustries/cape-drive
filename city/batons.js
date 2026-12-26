'use strict'
// ---------------------------------------------------------------- the baton
// A guard who goes down has dropped his, and E picks it up: see city/weapons.js. F swings it instead of the fists: across from the
// right, back again from the left, then down from above. It reaches further than a fist and does more.
{
const {weapons,boxing,combat}=CITY,UP=new T.Vector3(0,1,0),out=new T.Vector3()
// The three swings. keys: when, where the hand is, seen from the eye (right, up, back), and which way the baton points.
// as: whose blow it feels like to whoever takes it, in ROCK of city/combat.js. out: how far the elbow goes out
const GUARD=[.27,-.2,-.38,.12,.9,-.35]
const SWINGS={
 fore:{T:.5,lands:.18,as:'right',to:-1,out:.55,keys:[[0,...GUARD],[.08,.4,.0,-.2,.5,.62,.6],[.14,.32,.01,-.42,.86,.32,-.35],[.18,.1,-.05,-.52,.1,.16,-1],[.23,-.14,-.13,-.48,-.8,-.02,-.6],[.31,-.27,-.2,-.36,-.95,.12,.05],[.5,...GUARD]]},
 back:{T:.5,lands:.19,as:'left',to:1,out:.35,keys:[[0,...GUARD],[.09,-.2,-.06,-.3,-.72,.6,.35],[.14,-.1,-.03,-.45,-.78,.2,-.6],[.19,.12,-.06,-.54,-.02,.14,-1],[.25,.34,-.1,-.46,.85,-.02,-.5],[.33,.42,-.16,-.32,.9,.16,.2],[.5,...GUARD]]},
 over:{T:.64,lands:.28,as:'cross',out:.3,heavy:true,keys:[[0,...GUARD],[.14,.2,.13,-.2,-.05,.5,.85],[.22,.13,.16,-.38,-.05,.96,.1],[.28,.05,.0,-.55,0,.25,-.97],[.35,.0,-.24,-.53,0,-.5,-.87],[.45,-.02,-.36,-.42,-.05,-.7,-.7],[.64,...GUARD]]}}
// what hips, shoulders and the view do, for city/boxing.js. The backhand opens up to the right, so its shoulder goes back.
Object.assign(boxing.BODY,{
 //          side   up    on    lean  look  nod   turn  hips  lift
 fore:{from:.42,
  load:[    .05, -.02, -.02,  .07, -.08,  .01, -.5,  -.36,  .02],
  hit:[    -.04, -.04,  .08, -.14,  .09, -.02,  .66,  .58,  .03],
  past:[   -.08, -.05,  .08, -.16,  .26, -.03, 1.1,   .92,  .02]},
 back:{from:.45,
  load:[   -.06, -.03, -.01, -.08,  .1,   0,    .95,  .7,   .03],
  hit:[     .03, -.03,  .08,  .13, -.06, -.01,  .4,   .3,   .02],
  past:[    .07, -.03,  .06,  .16, -.24, -.01, -.3,  -.2,   0]},
 over:{from:.5,
  load:[    .03,  .03, -.03,  .05, -.03,  .1,  -.4,  -.3,   .09],
  hit:[    -.03, -.05,  .1,  -.08,  .03, -.1,   .8,   .7,   .02],
  past:[   -.05, -.13,  .12, -.1,   .05, -.22, 1.05,  .9,  -.03]}})

weapons.kind('baton',{name:'baton',word:'Baton',use:'Swing',reach:.35,make:combat.baton,bin(o){o.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})},
 ...weapons.swings({moves:SWINGS,guard:GUARD,order:['fore','back','over'],answers:['back','fore'],long:.4,askew:.44}), // it lies in the fist the way a stick does
 belt(o,q,k){o.position.copy(q[3]).addScaledVector(k,.1);o.position.y+=.06;o.quaternion.setFromUnitVectors(UP,out.set(k.z*.18,-1,-k.x*.18).normalize())}})}
