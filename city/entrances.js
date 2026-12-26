// "You can go in here": a green sign with a doorway and an arrow, on the small round map and on the big one, at every
// door of a building with an inside. The doors come from CITY.malls (city/interior.js), so a new place needs nothing here.
// Only doors that open belong on it. They aren't for fast travel, and can't be picked.
CITY.entrances=(()=>{
const doors=()=>CITY.malls.map(s=>s.doors)
// the sign, r from its middle to its edge, upright
function sign(g,x,y,r){
 g.save();g.translate(x,y);g.scale(r/8,r/8);g.lineJoin='round';g.lineCap='round'
 g.beginPath();g.roundRect(-8,-8,16,16,4);g.lineWidth=3.5;g.strokeStyle='#fff';g.stroke();g.fillStyle='#007749';g.fill()
 g.strokeStyle='#fff';g.lineWidth=1.8;g.beginPath();g.moveTo(.5,-5);g.lineTo(5,-5);g.lineTo(5,5);g.lineTo(.5,5);g.moveTo(-5.5,0);g.lineTo(1.6,0);g.moveTo(-1,-2.7);g.lineTo(1.7,0);g.lineTo(-1,2.7);g.stroke()
 g.restore()}
// on the small map, which has its middle at x, z and is turned by heading
function mini(m,x,z,heading){
 for(let list of doors())for(let d of list)if(hypot(d.x-x,d.z-z)<140){m.save();m.translate(d.x,d.z);m.rotate(-heading);sign(m,0,0,13);m.restore()}}
// on the big map: where the signs go at this scale, none closer to another than there is room for. They stand inside
// the wall, clear of the names in the street
function places(sx,sy,k){
 let out=[],room=k<.7?70:24;if(k<.25)return out
 for(let list of doors())for(let d of list){let a=sx(d.x)-d.nx*13,b=sy(d.z)-d.nz*13;if(!out.some(([u,v])=>hypot(u-a,v-b)<room))out.push([a,b])}
 return out}
const paint=(g,spots)=>{for(let [a,b] of spots)sign(g,a,b,8)}
return {mini,places,paint}
})()
