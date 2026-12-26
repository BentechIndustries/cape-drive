// Takes the hard bumps out of the streets. The ground has a height only every 14 m, so on a slope a street bends up or down
// where it passes from one cell to the next, and some of those bends throw a car into the air. This looks along both lanes of every
// street for such places, moves the points of the ground round them a little until they are gone, and writes how far each point
// moves to city/eased.js. Everything else follows by itself: the tar, the kerbs, the walls and the houses stand on the ground.
//
//   node tools/ease_streets.js           the whole map, two or three minutes
//   node tools/ease_streets.js --list    only names the places, as the game is now, and writes nothing
//
// Run it after changing the ground or adding streets on a slope. It starts from the ground without city/eased.js, so it can be
// run as often as you like. Needs Playwright with Chromium.
const fs=require('fs'),path=require('path'),{open_,chromium,LAUNCH}=require('./check_solid.js'),{hypot,abs,min,max,floor}=Math
const OUT=path.join(__dirname,'../city/eased.js'),list=process.argv.includes('--list')
const HARD=10,SOFT=4.5 // m/s2 up or down: from here on a bend is a bump, and what is left of it afterwards
const STEP=3,FREE=42,ROUND=110 // metres: between two looks, how far from a bump the ground may move, and how far along the streets that is watched
const HOLD=[[1580,3480,1790,3660]] // ground that something was built to by hand, x and z from and to: the lower cable station
const STIFF=.5 // metres that a point moves as gladly as a bend stays at SOFT

// ---- runs in the page
const look=()=>{
 const lanes=[]
 CITY.streets((n,w,p)=>{
  let q=[],left=0;for(let i=1;i<p.length;i++){let [x,z]=p[i-1],[u,v]=p[i],l=hypot(u-x,v-z);if(!l)continue;let s=left;for(;s<l;s+=3)q.push([x+(u-x)*s/l,z+(v-z)*s/l]);left=s-l}
  if(q.length<4)return
  let way=q.map((_,i)=>{let a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return [(b[0]-a[0])/l,(b[1]-a[1])/l]})
  lanes.push({n,w,sides:[-1,1].map(s=>q.map(([x,z],i)=>{let X=x-s*w/4*way[i][1],Z=z+s*w/4*way[i][0],off=!!deckAt(X,Z,1e4)||onShelf(X,Z)===onShelf(X,Z);return [X,Z,off?null:gnd(X,Z)]}))})})
 return {lanes,grid:{x:HX,z:HZ,w:HW},decks:CITY.land.decks.map(d=>d[1].map(q=>[q[0],q[1]]))}}

const speed=w=>(w<5?35:w<12?50:70)/3.6
function bumps(lanes){
 let bad=[];for(let {n,w,sides} of lanes)for(let q of sides)for(let i=1;i<q.length-1;i++){let [a,b,c]=[q[i-1][2],q[i][2],q[i+1][2]];if(a===null||b===null||c===null)continue
  let pull=(a-2*b+c)/STEP**2*speed(w)**2;if(abs(pull)>HARD)bad.push([q[i][0],q[i][1],pull,n])}
 return bad}
function ease({lanes,grid:{x:HX,z:HZ,w:W},decks},bad){
 const cells=new Set(bad.map(([x,z])=>floor(x/50)+','+floor(z/50))),near=(x,z,r)=>{let i=floor(x/50),j=floor(z/50),k=Math.ceil(r/50);for(let a=-k;a<=k;a++)for(let b=-k;b<=k;b++)if(cells.has((i+a)+','+(j+b)))return bad.some(q=>hypot(q[0]-x,q[1]-z)<r);return false}
 const corners=(x,z)=>{let u=(x-HX)/14,v=(z-HZ)/14,i=floor(u),j=floor(v),f=u-i,g=v-j,k=j*W+i;return [[k,(1-f)*(1-g)],[k+1,f*(1-g)],[k+W,(1-f)*g],[k+W+1,f*g]]}
 const held=(x,z)=>HOLD.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d)||decks.some(p=>p.some((q,i)=>i&&(()=>{let [a,b]=p[i-1],dx=q[0]-a,dz=q[1]-b,t=max(0,min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));return hypot(x-a-t*dx,z-b-t*dz)<22})()))
 const id=new Map,at=[],rows=[],slot=k=>{if(id.has(k))return id.get(k);let x=HX+k%W*14,z=HZ+floor(k/W)*14,s=near(x,z,FREE)&&!held(x,z)?at.push(k)-1:-1;id.set(k,s);return s}
 const row=(list,rest,scale)=>{let sum=new Map;for(let [x,z,m] of list)for(let [k,c] of corners(x,z)){let s=slot(k);if(s>=0)sum.set(s,(sum.get(s)||0)+m*c/scale)}if(sum.size)rows.push({c:[...sum],rest:rest/scale})}
 for(let {w,sides} of lanes){let soft=SOFT/speed(w)**2*STEP**2
  for(let q of sides)for(let i=1;i<q.length-1;i++){let [a,b,c]=[q[i-1],q[i],q[i+1]];if([a,b,c].some(p=>p[2]===null)||!near(b[0],b[1],ROUND))continue
   row([[a[0],a[1],1],[b[0],b[1],-2],[c[0],c[1],1]],-(a[2]-2*b[2]+c[2]),soft)}
  let [p,q]=sides;for(let i=0;i<p.length;i++)if(p[i][2]!==null&&q[i][2]!==null&&near(p[i][0],p[i][1],ROUND))row([[p[i][0],p[i][1],1],[q[i][0],q[i][1],-1]],0,.3)} // not more of a slope across
 let n=at.length,x=new Float64Array(n)
 for(let go=0;go<4;go++){ // a bend that is still a bump counts for more in the next go
  for(let r of rows){let left=r.c.reduce((s,[k,c])=>s+c*x[k],0)-r.rest;r.m=(r.m||1)*(go?max(1,min(3,abs(left))):1)}
  const A=v=>{let o=new Float64Array(n);for(let i=0;i<n;i++)o[i]=v[i]/STIFF**2;for(let {c,m} of rows){let s=0;for(let [k,a] of c)s+=a*v[k];s*=m;for(let [k,a] of c)o[k]+=a*s}return o}
  let b=new Float64Array(n);for(let {c,rest,m} of rows)for(let [k,a] of c)b[k]+=a*rest*m
  let r=A(x).map((v,i)=>b[i]-v),p=r.slice(),e=r.reduce((s,v)=>s+v*v,0),end=e*1e-12
  for(let i=0;i<4000&&e>end&&e>1e-12;i++){let q=A(p),t=e/p.reduce((s,v,i)=>s+v*q[i],0),f=0;for(let k=0;k<n;k++){x[k]+=t*p[k];r[k]-=t*q[k];f+=r[k]*r[k]}for(let k=0;k<n;k++)p[k]=r[k]+f/e*p[k];e=f}}
 return at.map((k,i)=>[k,Math.round(x[i]*100)/100]).filter(q=>abs(q[1])>=.02)}

;(async()=>{
 const was=fs.existsSync(OUT)?fs.readFileSync(OUT,'utf8'):null
 if(!list)fs.writeFileSync(OUT,'')
 try{
  const b=await chromium.launch(LAUNCH);let p=await open_(b),o=await p.evaluate(look),bad=bumps(o.lanes)
  const places=[];for(let q of [...bad].sort((a,b)=>abs(b[2])-abs(a[2])))if(!places.some(r=>hypot(r[0]-q[0],r[1]-q[1])<40))places.push(q)
  if(list){for(let [x,z,m,n] of places)console.log(`${abs(m).toFixed(0).padStart(4)} m/s2 at x ${x.toFixed(0)}, z ${z.toFixed(0)}  ${n}`);console.log(places.length+' hard bumps');await b.close();process.exit(places.length?1:0)}
  const moves=ease(o,bad),{x,z,w}=o.grid,rows=new Map;for(let [k,m] of moves){let j=floor(k/w);(rows.get(j)||rows.set(j,[]).get(j)).push([k%w,m])}
  const text=[...rows].sort((a,b)=>a[0]-b[0]).flatMap(([j,l])=>{let runs=[];for(let [i,m] of l.sort((a,b)=>a[0]-b[0])){let r=runs.at(-1);if(r&&r.i+r.m.length===i)r.m.push(m);else runs.push({i,m:[m]})}return runs.map(r=>JSON.stringify([z+j*14,x+r.i*14,...r.m]))})
  fs.writeFileSync(OUT,`'use strict'
// Made by tools/ease_streets.js, don't change it by hand: how far the ground round ${places.length} hard bumps in the streets moves up or down, so that
// a car drives over them evenly. Loaded after everything else that changes the ground. z, the first x, and metres every 14 m from there on
CITY.levels.push((land,W)=>{const {x,z}=CITY.grid;for(let [Z,X,...row] of [
${text.join(',\n')}])row.forEach((m,i)=>land[(Z-z)/14*W+(X-x)/14+i]+=m)})
`)
  p=await open_(b);let left=bumps((await p.evaluate(look)).lanes),most=max(...moves.map(q=>abs(q[1])));for(let e of p.errors)console.log('page error:',e)
  console.log(`${places.length} bumps, ${moves.length} points of the ground moved, by ${most.toFixed(1)} m at most. Left: ${left.length?left.sort((a,b)=>abs(b[2])-abs(a[2])).slice(0,12).map(q=>`${abs(q[2]).toFixed(0)} at ${q[0].toFixed(0)},${q[1].toFixed(0)} ${q[3]}`).join('; '):'none'}`)
  await b.close()
 }catch(e){if(!list)was===null?fs.rmSync(OUT,{force:true}):fs.writeFileSync(OUT,was);throw e}})()
