// The wider city: what index.html needs to know before it builds the world. Each city/<area>.js then calls
// CITY.area() with its streets, and city/land.js sets the ground heights. All three kinds of file are made
// by tools/city.py. city/city.js loads the buildings near the player once the game is running.
const CITY={areas:[],land:null,
 area(a){this.areas.push(a);a.firstStreet=this.streetCount;this.streetCount+=a.R.length},streetCount:0,
 // every street with a number of its own, clear of the numbers of the older street table
 streets(fn){for(let a of this.areas)a.R.forEach(([n,w,p,,shop],i)=>fn(n,w,p,1e5+a.firstStreet+i,shop))},
 allStreets(){return this.areas.flatMap(a=>a.R)},
 greens(){return this.areas.flatMap(a=>a.G)},
 in(x,z,list){let c=false;for(let p of list)if(this.ring(x,z,p))c=!c;return c},
 // Is a point inside an outline? The coast and the limits of the map have thousands of corners and are asked about
 // hundreds of thousands of times while the world is built, so a long outline is sorted into strips by z once, and
 // only the sides that pass through the point's strip are looked at.
 rings:new WeakMap,
 ring(x,z,p){
  let hit=false,n=p.length
  if(n<33){for(let i=0,j=n-1;i<n;j=i++){let [u,v]=p[i],[a,b]=p[j];if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
  let r=this.rings.get(p)
  if(!r||r.n!==n||r.first!==p[0]||r.last!==p[n-1]){
   let z0=1e9,z1=-1e9;for(let q of p){z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}
   let k=Math.min(2048,n),f=k/(z1-z0||1),strips=Array.from({length:k+1},()=>[])
   for(let i=0,j=n-1;i<n;j=i++){let [u,v]=p[i],[a,b]=p[j];if(v===b)continue
    for(let s=Math.floor((Math.min(v,b)-z0)*f),e=Math.floor((Math.max(v,b)-z0)*f);s<=e;s++)strips[s].push(u,v,a,b)}
   this.rings.set(p,r={n,first:p[0],last:p[n-1],z0,z1,f,strips})}
  if(!(z>=r.z0&&z<=r.z1))return false
  let s=r.strips[Math.floor((z-r.z0)*r.f)]
  for(let i=0;i<s.length;i+=4){let v=s[i+1],b=s[i+3];if((v>z)!==(b>z)&&x<(s[i+2]-s[i])*(z-v)/(b-v)+s[i])hit=!hit}
  return hit},
 has(x,z){return this.areas.some(a=>x>a.box[0]&&x<a.box[2]&&z>a.box[1]&&z<a.box[3]&&this.in(x,z,a.scene))},
 // blend the measured heights into the game's ground grid
 raiseLand(land,W){
  let {i0,w,n,h,s}=this.land,bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)),H=new Uint16Array(bytes(h).buffer),A=bytes(s);this.land.h=this.land.s=null
  this.share=new Uint8Array(land.length)
  for(let j=0;j<n;j++)for(let i=0;i<w;i++){let k=j*w+i,o=j*W+i+i0,t=A[k]/255;if(j>284)t=1;land[o]=land[o]*(1-t)+(H[k]/20-20)*t;this.share[o]=A[k]}
  this.width=W},
 // true where city squares draw the ground, false on measured ground outside them, null elsewhere
 covers(x,z){
  if(this.has(x,z))return true
  let i=Math.round((x+1420)/14),j=Math.round((z+2500)/14)
  return i>=0&&j>=0&&i<this.width&&j*this.width+i<this.share.length&&this.share[j*this.width+i]===255?false:null},
 shareAt(x,z){let i=Math.round((x+1420)/14),j=Math.round((z+2500)/14);return (this.share[j*this.width+i]||0)/255},
 // the same answer as has(), kept in a grid of 14 m cells for the ground height, which is asked for all the time
 quick(x,z){
  let W=this.width,at=(i,j)=>{let k=j*W+i,m=this.cells9[k];if(!m)m=this.cells9[k]=this.has(i*14-1420,j*14-2500)?2:1;return m}
  this.cells9??=new Uint8Array(this.share.length)
  let i=Math.floor((x+1420)/14),j=Math.floor((z+2500)/14);if(i<1||j<1||i>W-3||j>this.share.length/W-3)return this.has(x,z)
  let n=at(i,j)+at(i+1,j)+at(i,j+1)+at(i+1,j+1);return n===8||n!==4&&this.has(x,z)},
 // spots pinned on the map: put on the left of the named street, nearest the point
 places:[],
 place(id,name,street,x,z,turn=0){
  let best=1e9,at=null
  for(let [n,w,p,way] of this.allStreets())if(n===street)for(let i=1;i<p.length;i++){
   let [X,Z]=p[i-1],[u,v]=p[i],l=Math.hypot(u-X,v-Z),t=Math.max(0,Math.min(1,((x-X)*(u-X)+(z-Z)*(v-Z))/(l*l||1))),d=Math.hypot(X+t*(u-X)-x,Z+t*(v-Z)-z)
   if(l>3&&d<best){best=d;let r=Math.atan2(u-X,v-Z)+(way?0:turn),e=way?0:w/4;at={id,name,x:X+t*(u-X)+e*Math.cos(r),z:Z+t*(v-Z)-e*Math.sin(r),r:r+Math.PI}}}
  if(at)this.places.push(at);return at},
 // the one spot in a suburb that fast travel goes to
 suburb(...spot){let at=this.place(...spot);if(at)at.suburb=true}}

// ---------------------------------------------------------------- loading
// The world is built in steps, and the page answers in between. Until it is ready keys, clicks and changes of the
// window's size are held back, because what they act on may not exist yet.
{
 const held=['keydown','keyup','mousedown','mouseup','mousemove','pointermove','click','wheel','focus','blur','resize'],hold=e=>e.stopImmediatePropagation()
 for(let k of held)addEventListener(k,hold,true)
 const times={}
 CITY.pace=()=>times[41]-times[25] // how long the buildings of Sea Point and Green Point took, in milliseconds
 CITY.loaded=percent=>{times[percent]??=performance.now();load9.setAttribute('aria-valuenow',Math.round(percent));load9.firstElementChild.style.width=percent+'%'}
 CITY.built=new Promise(done=>CITY.finished=done) // every script has run
 CITY.playable=new Promise(done=>CITY.start=()=>{ // the first picture is there
  for(let k of held)removeEventListener(k,hold,true)
  document.body.classList.remove('loading');dispatchEvent(new Event('resize'));done()})
}
