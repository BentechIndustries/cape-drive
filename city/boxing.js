'use strict'
// ---------------------------------------------------------------- how a body punches
// A punch starts in the feet. The weight goes on to one leg, the hips turn, the shoulders after them, and the arm comes last.
// The head goes along with all that, while the eyes stay on the other person. BODY says how far, for the player and for the
// people alike. city/combat.js decides who punches and when it lands, and it has the way the fist takes.
//
// How far the body goes is measured on boxers. In a cross the trunk turns by some 50°, and the middle of the body goes 9 cm forward and
// 4 cm down. In an uppercut it goes 9 cm to the side, 9 cm forward and 6 cm down and up again
// (https://doi.org/10.3389/fspor.2024.1441470). The head goes further than the middle, because the trunk leans with it.
// The order and the timing follow film of boxers in training, picture by picture.
CITY.boxing=(()=>{
const {hero}=onfoot,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
// How much of it the view does. Less for those who have asked their device for less movement
const SHARE=matchMedia('(prefers-reduced-motion:reduce)').matches?.3:1
// Every punch, for whichever hand throws it: drawn back (load), as it lands (hit), and at its furthest (past).
//   side: the head goes towards the hand that punches · up · on: forward, all in metres
//   lean: the view tips to that side · look: it turns with the fist · nod: up · in radians
//   turn, hips: this shoulder and this hip come forward, in radians · lift: this shoulder goes up, in metres
//   from: when the body is drawn back, as a share of the time until it lands
// Lean, look and nod go much further than a boxer's eyes do. That is how Mirror's Edge has it, where the view throws the punch:
// it tips away from the arm by up to 14°, most of all as the fist lands, and turns with the fist by up to 24°, a tenth of a
// second later. Here it is about two thirds of that.
const SIDE=0,UP=1,ON=2,LEAN=3,LOOK=4,NOD=5,TURN=6,HIPS=7,LIFT=8
const BODY={
 //          side   up    on    lean  look  nod   turn  hips  lift
 jab:{from:.25,
  load:[     0,  -.008,-.012,  .02, -.02,  0,   -.08, -.04,  0],
  hit:[    -.016,-.022, .06,  -.085, .04, -.02,  .42,  .24,  .03],
  past:[   -.018,-.022, .066, -.075, .09, -.015, .46,  .28,  .03]},
 cross:{from:.27,
  load:[    .02, -.014,-.018,  .035,-.035, 0,   -.18, -.14,  0],
  hit:[    -.062,-.05,  .1,   -.125, .07, -.03,  .92,  .8,   .03],
  past:[   -.074,-.054, .112, -.115, .18, -.025,1.08,  .98,  .03]},
 hook:{from:.42,
  load:[    .075,-.055, .02,   .1,  -.08, -.02, -.52, -.38, -.03],
  hit:[    -.04, -.02,  .055, -.17,  .1,   0,    .56,  .52,  .05],
  past:[   -.07, -.012, .045, -.18,  .26,  .005, .86,  .78,  .05]},
 upper:{from:.46,
  load:[    .095,-.14,  .02,   .13, -.05, -.14, -.46, -.34, -.075],
  hit:[     .0,   .01,  .075, -.05,  .03,  .08,  .42,  .5,   .05],
  past:[   -.035, .05,  .058, -.11,  .075, .19,  .62,  .66,  .08]},
 low:{from:.36,
  load:[    .04, -.05,  .0,    .05, -.02, -.02, -.24, -.2,  -.03],
  hit:[    -.055,-.1,   .12,  -.14,  .05, -.05,  .9,   .74,  0],
  past:[   -.065,-.1,   .13,  -.135, .12, -.045,1.02,  .88,  0]}}
BODY.left=BODY.right=BODY.hook;BODY.heavy=BODY.cross
// On guard: the left foot, hip and shoulder are in front, the knees give, and so the eye is a little lower
const GUARD=[0,-.035,.015,0,0,0,-.28,-.42,0,0]

// ---------------------------------------------------------------- the player
// right, up and forward · leaning left, turning left, up · shoulders and hips to the left · left and right shoulder up
const seen=(p,s)=>[s*p[SIDE],p[UP],p[ON],-s*p[LEAN],s*p[LOOK],p[NOD],s*p[TURN],s*p[HIPS],s<0?p[LIFT]:0,s>0?p[LIFT]:0]
const REST=GUARD.map(()=>0)
// A way from pose to pose, without a jerk: [when, what] for each. It starts from wherever it is.
function trackOf(rest){
 let now=rest,speed=rest,keys=null,t=0
 return{go(...list){
  keys=[[0,now,speed],...list.map(([at,p])=>[at,p,rest])];t=0
  for(let i=1;i<keys.length-1;i++){let [a,u]=keys[i-1],[b,v]=keys[i+1];keys[i][2]=u.map((q,j)=>(v[j]-q)/(b-a))}},
 step(dt){
  if(!keys)return rest
  t+=dt;if(t>=keys[keys.length-1][0]){keys=null;return now=speed=rest}
  let i=0;while(t>keys[i+1][0])i++
  let [a,p,v]=keys[i],[b,q,w]=keys[i+1],l=b-a,u=(t-a)/l,k=1-u
  speed=p.map((o,j)=>6*u*k*(q[j]-o)/l+k*(1-3*u)*v[j]+u*(3*u-2)*w[j])
  return now=p.map((o,j)=>k*k*(1+2*u)*o+u*u*(3-2*u)*q[j]+u*k*l*(k*v[j]-u*w[j]))}}}
const own=trackOf(REST),thrown=trackOf([0,0,0])
let on=0,body=REST,tip=[0,0,0],shaken=[0,0,0]
// The body goes into a punch of the given hand (0 left, 1 right), from wherever the one before has left it
function punch(kind,hand,lands,T){
 let p=BODY[kind],s=hand?1:-1;if(!p)return
 own.go([lands*p.from,seen(p.load,s)],[lands,seen(p.hit,s)],[lands+(T-lands)*.35,seen(p.past,s)],[T,REST])}
// Kicks: how the view leans to the left, turns to the left and goes up or down, until the foot has met somebody. The last
// number is for how long at most. The front kick looks down at the belly it goes to.
const KICK={front:[.07,0,-.2,.3],fly:[.2,-.03,-.03,9],wall:[.22,-.03,-.03,9],drop:[.2,-.03,0,9]}
// A blow throws the player's head the way the fist was going, at once, and lets it back slowly.
// way: to the right, up, and towards the player, as they see it. much: 1 for a hook or a cross
function struck([x,y,z],much){
 let to=[-.21*x,-.17*x,.12*z+.17*y].map(v=>clamp(v*much,-.35,.35))
 thrown.go([.05,to],[.2,to.map(v=>v*.62)],[.42,to.map(v=>v*.16)],[.62,[0,0,0]])}
function step(dt,guard,kick){
 let now=own.step(dt),may=walk&&hero.mode==='foot'&&!hero.slide&&!hero.tuck&&!hero.held;on+=((may?1:0)-on)*(1-Math.exp(-dt*(may?20:12)))
 body=now.map((v,i)=>(v+GUARD[i]*guard)*on);shaken=thrown.step(dt)
 let k=kick&&KICK[kick.kind];if(k&&kick.hit?.size)kick.since=(kick.since||0)+dt
 let held=k&&kick.t<k[3]&&!(kick.since>.1);tip=tip.map((v,i)=>v+((held?k[i]:0)-v)*(1-Math.exp(-dt*(held?24:9))))
 hero.head=[body[0]*SHARE,body[1]*SHARE,body[2]*SHARE];hero.hips=body[7];hero.stance=guard*on}
// The view leans and turns with the head. The aim stays where it was, so the fist goes where the player looked
function view(){
 if(!walk)return;let [a,b,c]=[3,4,5].map((n,i)=>(body[n]+tip[i]+shaken[i])*SHARE)
 cam.rotation.z+=a;cam.rotation.y+=b;let {spin}=onfoot.hero;cam.rotation.x=clamp(cam.rotation.x+spin+c,-1.5,1.5)-spin} // spin: in a roll the view goes all the way round
// The shoulders of the player's body, turned about the neck (q[1]) by as much again as more says
function shoulders(q,more=0){
 let a=body[6]+more,c=cos(a),s=sin(a)
 for(let j of [9,12]){let x=q[j].x-q[1].x,z=q[j].z-q[1].z;q[j].x=q[1].x+x*c+z*s;q[j].z=q[1].z-x*s+z*c;q[j].y+=body[j===9?9:8]}}

// ---------------------------------------------------------------- everybody else
// Where the body of somebody is in their punch. arm goes from -1, drawn back, to 1, stretched out
const between=(p,arm,over)=>(arm<0?p.load:over?p.past:p.hit).map(v=>v*Math.abs(arm))
return {BODY,SIDE,UP,ON,LEAN,TURN,HIPS,LIFT,punch,struck,step,view,shoulders,between,get body(){return body},get tip(){return tip.map((v,i)=>v+shaken[i])}}})()
