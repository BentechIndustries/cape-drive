'use strict'
// ---------------------------------------------------------------- one mix for all sounds
// Whatever makes a sound goes out through one of these groups instead of straight to the speakers: `node.connect(CITY.mix('hit'))`.
//   me       the player's own steps, breath, clothes and splashes
//   car      the car the player drives
//   hit      punches, falls and what is knocked over
//   street   everything out there: places, traffic, trains, animals, other people. It goes quiet inside a building
//   loud     shots and sirens
//   room     what is heard inside a building
// From the driver's seat, in a bus and in somebody else's car, `street` and `loud` are dull and softer. `CITY.mix.duck` pushes
// `street` and `car` back for a moment, so that a shot or a crash stands out. A limiter at the end keeps loud moments clean.
{
const CABIN={dull:1500,loud:.62},INSIDE=['street','loud'] // through the glass of a car: the highest notes left, and how loud
let groups=null,cabin,closed=false,within=false
function begin(){
 let c=motorCtx,end=c.createDynamicsCompressor(),even=c.createGain(),glass=c.createGain()
 end.threshold.value=-8;end.knee.value=6;end.ratio.value=5;end.attack.value=.003;end.release.value=.2
 even.gain.value=.64 // a compressor makes everything louder by itself. This takes that back
 end.connect(even).connect(c.destination)
 cabin=c.createBiquadFilter();cabin.type='lowpass';cabin.Q.value=-3;cabin.frequency.value=20000;cabin.connect(glass).connect(end);cabin.glass=glass
 groups={};for(let name of ['me','car','hit','street','loud','room']){let level=c.createGain(),duck=c.createGain();level.connect(duck).connect(INSIDE.includes(name)?cabin:end);groups[name]={level,duck}}}
const mix=CITY.mix=name=>{if(!groups)begin();return groups[name].level}
// strength: 0 to 1, how far the rest goes down. seconds: how long until it comes back
mix.duck=(strength,seconds=.25)=>{
 if(!groups||strength<.03)return
 let t=motorCtx.currentTime;for(let name of ['street','car']){let g=groups[name].duck.gain;g.cancelScheduledValues(t);g.setTargetAtTime(1-Math.min(.8,strength),t,.012);g.setTargetAtTime(1,t+seconds,.35)}}
// from which side the player hears something at x, z: -1 left to 1 right. Closer than `near` metres it moves to the middle
mix.side=(x,z,near=3)=>{let e=cam.matrixWorld.elements,dx=x-cam.position.x,dz=z-cam.position.z;return clamp((dx*e[0]+dz*e[2])/(hypot(dx,dz)+near),-.85,.85)}
// inside a building or out on the street, where the frames of the game are not the same
mix.indoors=on=>{
 if(!groups||on===within)return
 within=on;let t=motorCtx.currentTime;groups.street.level.gain.setTargetAtTime(on?0:1,t,.15);groups.room.level.gain.setTargetAtTime(on?1:0,t,.15)}
mix.step=()=>{
 if(!groups)return
 mix.indoors(false)
 let on=!walk&&view===3&&ours.kind!=='sixty60'||!!CITY.buses.aboard()||!!CITY.passenger?.on
 if(on!==closed){closed=on;let t=motorCtx.currentTime;cabin.frequency.setTargetAtTime(on?CABIN.dull:20000,t,.08);cabin.glass.gain.setTargetAtTime(on?CABIN.loud:1,t,.08)}}
mix.state=()=>({groups:groups&&Object.keys(groups),closed,within,groupsOf:groups})
}
