'use strict' // keeps the names of the functions below out of the game's own
// The crossing beside the Engen, where Annandale, Orange, Hatfield and Upper Orange Street meet. The map has four streets of even
// width that touch with square corners. In life both side streets open out to fifteen metres there, the corners are round, narrow
// islands with black and white kerbs stand between the lanes, and cars park in bays beside the road. It is built here from the
// street lines of the map with round numbers judged by eye from street and aerial pictures, none of which are in the game.
// Loaded before index.html sorts the streets: roadAt() asks CITY.tar, and city/traffic.js asks CITY.keepLeft.
{
// s metres along Annandale Street towards the mountain, o to the side the Engen is on, as in city/annandale.js. Orange Street has s below 0
const spot=(s,o)=>[2724+.519*s+.854*o,1844.4+.854*s-.519*o]
const ALONG=Math.atan2(.519,.854),ACROSS=Math.atan2(.854,-.519)
// the same along a street that bends: d metres from the crossing and e to the right of whoever walks away from it
const ends=p=>p.reduce((l,q,i)=>[...l,i?l[i-1]+Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0],[])
function beside(p){
 let at=ends(p),way=p.slice(1).map((q,i)=>[0,1].map(k=>(q[k]-p[i][k])/(at[i+1]-at[i]))),turn=p.map((_,i)=>{let a=way[i-1]||way[0],b=way[i]||way.at(-1),l=Math.hypot(a[0]+b[0],a[1]+b[1]);return [(a[0]+b[0])/l,(a[1]+b[1])/l]})
 return (d,e)=>{let i=0;while(i<way.length-1&&d>at[i+1])i++;let t=d-at[i],k=Math.max(0,Math.min(1,t/(at[i+1]-at[i]))),n=[0,1].map(j=>turn[i][j]*(1-k)+turn[i+1][j]*k);return [p[i][0]+way[i][0]*t-n[1]*e,p[i][1]+way[i][1]*t+n[0]*e]}}
const HATFIELD=[[2731.5,1837.1],[2771.4,1795.9],[2810.3,1753.6]],UPPER=[[2713.9,1855.1],[2698.3,1870.64],[2689.5,1879.4],[2682.8,1888.2],[2678.2,1895.6],[2675.5,1903.4],[2673.1,1915.4],[2672.6,1932],[2676.1,1986.8]]
const hat=beside(HATFIELD),up=beside(UPPER) // hat: e to the side of the Engen. up: e to the side of the white flats, below 0 the church
const within=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}

// ---------------------------------------------------------------- kerbs, pavements and islands
// [place, place, ...] in one of the three ways of measuring above; a street that bends gets a point at each of its corners as well
const run=(way,p,list)=>{let at=way===hat?ends(HATFIELD):way===up?ends(UPPER):[];return list.flatMap(([d,e],i)=>{let next=list[i+1],mid=next?at.filter(a=>a>Math.min(d,next[0])+.5&&a<Math.max(d,next[0])-.5).sort((a,b)=>(a-b)*Math.sign(next[0]-d)):[];return [way(d,e),...mid.map(a=>way(a,e+(next[1]-e)*(a-d)/(next[0]-d)))]})}
// a corner between two kerbs, rounded: from the line a, b that leads to it to the line c, d that leads on
function round([ax,az],[bx,bz],[cx,cz],[dx,dz],r,n=10){
 let l=Math.hypot(bx-ax,bz-az),m=Math.hypot(dx-cx,dz-cz),p=[(bx-ax)/l,(bz-az)/l],q=[(dx-cx)/m,(dz-cz)/m],w=p[0]*q[1]-p[1]*q[0],t=((cx-ax)*q[1]-(cz-az)*q[0])/w,x=ax+p[0]*t,z=az+p[1]*t
 let turn=Math.acos(p[0]*q[0]+p[1]*q[1]),k=r*Math.tan(turn/2),side=Math.sign(w),A=[x-p[0]*k,z-p[1]*k],C=[A[0]-side*p[1]*r,A[1]+side*p[0]*r],B=[x+q[0]*k,z+q[1]*k]
 return Array.from({length:n+1},(_,i)=>{let f=Math.sin(turn*(1-i/n))/Math.sin(turn),g=Math.sin(turn*i/n)/Math.sin(turn);return [0,1].map(j=>C[j]+(A[j]-C[j])*f+(B[j]-C[j])*g)})}
// The four corners, each from the end of one street round to the end of the next. The kerb comes in three parts, and the middle one is
// painted black and white. Then the line of the walls behind the pavement.
const NORTH=[run(spot,0,[[-62,5.7],[-50,6.7],[-35,7.7],[-23,7.7]]),[...round(spot(-35,7.7),spot(-23,7.7),hat(0,-5.7),hat(13,-5.7),11),...run(hat,0,[[17,-7],[19.4,-8.5]])],run(hat,0,[[50,-8.1],[57,-7.8],[75,-7.3],[77.5,-3.7],[88,-3.5],[100,-3.5]])]
const NORTH_WALL=[...run(spot,0,[[-62,10.5],[-23,10.5],[-21.2,10.5]]),...run(hat,0,[[8.8,-12.5],[12.3,-12],[39.5,-10.5],[57,-9.9],[73,-9.4],[78,-6],[84,-5.7],[100,-5.7]])]
const EAST=[run(hat,0,[[100,3.5],[88,4.4],[75,5],[59.5,5.4],[57,7.8],[32,9],[20,10.3],[9,10.9]]),[...run(hat,0,[[6.2,10.1],[3,8.9]]),...round(hat(20,8.7),hat(5,8.7),spot(8,5.05),spot(17,5.05),11.5)],[spot(17.5,5.05)]]
const EAST_WALL=[...run(hat,0,[[100,5.7],[70,6.4],[61.5,9],[57,11.6],[17.5,13.4],[16.3,15.9]]),[2738.7,1853.2],spot(17.5,8)]
const SOUTH=[[spot(27,-19.28)],round(spot(40,-19.45),spot(27,-19.28),up(0,-4.9),up(20,-4.9),11.5),run(up,0,[[28.5,-4.9],[30.5,-7.4],[58,-7.2],[66,-6.4],[69,-4],[80,-3.9],[98,-3.5]])]
const SOUTH_WALL=[spot(27,-21.7),[2717,1879.4],[2711.5,1881.2],[2699,1890.4],[2694.7,1896.6],[2681.4,1912.6],...run(up,0,[[72,-6.6],[80,-6.2],[98,-5.7]])]
const WEST=[run(up,0,[[98,3.5],[85,4.5],[70,5.7],[63,6.6],[54,7.5],[42,7.7],[36,8.2],[30,9.7],[20,10.4]]),round(up(20,10.4),up(5,10.4),spot(-8,-17.3),spot(-20,-17.3),11.5),run(spot,0,[[-28,-17.1],[-45,-16.6],[-62,-17.1]])]
const WEST_WALL=[...run(up,0,[[98,5.7],[91,6.7],[75,7.4],[68,8.6],[54,10.7],[45,13.1],[32,13.8],[22,15]]),[2692.8,1850.1],[2700.6,1846.2],spot(-12.5,-20.9),spot(-62,-20.9)]
const CORNERS=[NORTH,EAST,SOUTH,WEST].map(c=>c.flat())
// Annandale Street itself keeps its kerbs. Only the strip in its middle gets narrower
const SEAM=[spot(17.5,-3.5),spot(72,-3.5),spot(72,-12),spot(27,-12)]
const TAR=[CORNERS[0],CORNERS[1],SEAM,CORNERS[2],CORNERS[3]].flat(),REGION=[NORTH_WALL,EAST_WALL,SEAM,SOUTH_WALL,WEST_WALL].flat()
// The islands. Both strips in the middle of the big road end in one that people cross in front of; the strips go on as those of the map,
// so they are left open where those begin. Painted kerbs again, but not where a strip is laid in brick
const HEADS=[run(spot,0,[[20.4,-5.1],[17.2,-5.1],[16.2,-5.3],[15.7,-5.8],[16,-6.4],[17,-6.7],[20.4,-6.7]]),[...run(spot,0,[[-17,-7.2],[-13,-7.1],[-11.6,-6.9],[-10.8,-6.5]]),...run(spot,0,[[-11,-6.1],[-12,-5.9],[-17,-5.6]])]]
const STRIPS=[run(spot,0,[[72,-5],[22.2,-5.1],[22.2,-6.7],[38,-6.8],[45,-7.2],[58,-7.8],[65,-9.2],[72,-10.1]]),run(spot,0,[[-62,-7.1],[-55,-6.4],[-43,-6.4],[-30,-7],[-17,-7.2],[-17,-5.6],[-30,-5.2],[-43,-4.7],[-52,-4.3],[-62,-4.3]])]
const ISLES=[run(hat,0,[[-.2,-2.1],[-1.4,-2],[-2.3,-1.3],[-2.5,-.5],[-2.1,.4],[-1.2,.8],[-.2,1]]),run(hat,0,[[2.8,1.2],[8.2,.8],[14.1,-.1],[15.2,-.7],[14.7,-1.4],[8,-1.9],[2.8,-2.2]]),
 run(up,0,[[5.6,-.9],[5.8,0],[6.6,.6],[9.3,.9],[17.3,1.2],[29.4,.7],[30.3,.2],[29.4,-.3],[17.3,-.6],[12,-1],[8,-1.8],[6.4,-1.6]]),...HEADS]

// ---------------------------------------------------------------- where the road is
// distance to the edge of the tar, below 0 on it. d is what the map's own streets give
const EDGES=[...CORNERS,...STRIPS,...ISLES.map(p=>[...p,p[0]])].flatMap(p=>p.slice(1).map((q,i)=>[...p[i],...q]))
const bounds=(p,m=0)=>[0,1].map(k=>Math.min(...p.map(q=>q[k]))-m).concat([0,1].map(k=>Math.max(...p.map(q=>q[k]))+m)),BOX=bounds(REGION,12)
CITY.tar=(x,z,d)=>{
 if(x<BOX[0]||z<BOX[1]||x>BOX[2]||z>BOX[3])return d
 let near=1e9;for(let [a,b,u,v] of EDGES){let dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));near=Math.min(near,Math.hypot(a+t*dx-x,b+t*dz-z))}
 if(!within(x,z,REGION))return d<0?d:Math.min(d,near)
 return within(x,z,TAR)&&![...STRIPS,...ISLES].some(p=>within(x,z,p))?-near:near}
// How far to the left of the middle of its street a car drives. off: what the width of the street gives. Both side streets lead round their
// islands, and further out the lanes come back to where they are elsewhere: [towards the crossing, away from it], each [metres, as far as here, back at]
const LEFT=[[HATFIELD,[3.2,40,75],[3.6,50,78]],[UPPER,[2.9,32,70],[3.1,52,85]]]
CITY.keepLeft=(x,z,r,off)=>{
 if(x<BOX[0]||z<BOX[1]||x>BOX[2]||z>BOX[3])return off
 for(let [p,to,from] of LEFT)for(let i=1,far=0;i<p.length;i++){
  let [a,b]=p[i-1],l=Math.hypot(p[i][0]-a,p[i][1]-b),dx=(p[i][0]-a)/l,dz=(p[i][1]-b)/l,t=(x-a)*dx+(z-b)*dz,c=Math.sin(r)*dx+Math.cos(r)*dz
  if(Math.abs((x-a)*dz-(z-b)*dx)<1.3&&Math.abs(c)>.85&&t<l+1&&(t>-1||i===1&&t>-14)){let [m,d0,d1]=c<0?to:from,k=Math.max(0,Math.min(1,(d1-far-t)/(d1-d0)));return off+(m-off)*k*k*(3-2*k)}
  far+=l}
 return off}

// ---------------------------------------------------------------- the ground
const ROAD=0,BRICK=2,PAVEMENT=4 // layers of the ground: tar, red brick, and the paler tar of a pavement
// where the pavement is laid in red brick: before the long white wall, before the church and across from it. The path along the church stays tar
const BRICKED=[run(spot,0,[[-62,5],[-22,5],[-22,11],[-62,11]]),run(up,0,[[13,-9],[17.5,-11],[32,-11],[45,-11.3],[57,-9.4],[57,-4],[13,-4]]),run(up,0,[[8,10],[16,14.4],[22,15.5],[32,14.4],[45,13.6],[54,11.2],[62,9.8],[62,5],[8,5]])]
const slice=(p,fn)=>{let out=[],f=p.map(q=>fn(...q));p.forEach((q,i)=>{let k=(i+1)%p.length,a=f[i],b=f[k];if(a>=0)out.push(q);if(a*b<0){let t=a/(a-b);out.push([q[0]+t*(p[k][0]-q[0]),q[1]+t*(p[k][1]-q[1])])}});return out}
const size=p=>p.reduce((n,[x,z],i)=>{let [u,v]=p[(i+1)%p.length];return n+x*v-u*z},0)/2
const cuts=p=>T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]).map(t=>t.map(i=>p[i])).map(t=>size(t)<0?t.reverse():t)
// puts pieces into a layer, each two centimetres larger than cut, or hair-thin gaps show between them
function lay(layer,list){
 let [v,index]=layer||[[],[]];v=[...v];index=[...index]
 for(let p of list){if(p.length<3||Math.abs(size(p))<.004)continue
  let k=v.length/2,m=[0,1].map(j=>p.reduce((n,q)=>n+q[j],0)/p.length);for(let q of p){let l=Math.hypot(q[0]-m[0],q[1]-m[1])||1;for(let j of [0,1])v.push((q[j]+(q[j]-m[j])/l*.02)*10)}
  for(let i=2;i<p.length;i++)index.push(k,k+i-1,k+i)}
 return [v,index]}
// takes outlines out of the layers of a square of the map. what: only this layer. Gives back what was cut out
function clear(data,ring,what){
 let gone=[],tools=cuts(ring).map(p=>({box:bounds(p),sides:p.map((q,i)=>{let r=p[(i+1)%3];return (x,z)=>(r[0]-q[0])*(z-q[1])-(r[1]-q[1])*(x-q[0])})})),all=bounds(ring)
 let apart=(a,b)=>a[2]<=b[0]||a[0]>=b[2]||a[3]<=b[1]||a[1]>=b[3]
 data.ground=data.ground.map((layer,n)=>{
  if(what!==undefined&&n!==what||!layer?.[1].length)return layer
  let [v,index]=layer,keep=[],more=[]
  for(let i=0;i<index.length;i+=3){
   let t=[0,1,2].map(j=>[v[2*index[i+j]]/10,v[2*index[i+j]+1]/10]),box=bounds(t),parts=[t],hit=false
   if(!apart(box,all))for(let tool of tools){if(apart(box,tool.box))continue
    parts=parts.flatMap(q=>{let rest=[],p=q;for(let f of tool.sides){rest.push(slice(p,(x,z)=>-f(x,z)));p=slice(p,f);if(p.length<3||Math.abs(size(p))<.004)return [q]}hit=true;gone.push(p);return rest.filter(p=>p.length>2)})}
   if(hit)more.push(...parts);else keep.push(index[i],index[i+1],index[i+2])}
  return more.length?lay([v,keep],more):keep.length<index.length?[v,keep]:layer})
 return gone}
function relay(data){
 clear(data,REGION)
 let put=(k,...rings)=>{data.ground[k]=lay(data.ground[k],rings.flatMap(cuts))}
 put(ROAD,TAR);put(PAVEMENT,...[NORTH_WALL,EAST_WALL,SOUTH_WALL,WEST_WALL].map((wall,i)=>[...CORNERS[i],...[...wall].reverse()]))
 for(let ring of BRICKED){let gone=clear(data,ring,PAVEMENT);data.ground[BRICK]=lay(data.ground[BRICK],gone)}}
// the parts of a line that lie outside
function outside(path){
 let out=[],now=null
 path.slice(1).forEach((q,i)=>{let p=path[i],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.25)||1;for(let k=0;k<=n;k++){let c=[p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n];if(within(...c,REGION)){if(now?.length>1)out.push(now);now=null;continue}
  if(!now)now=[c];else if(k===n)now.push(c);else if(within(p[0]+(q[0]-p[0])*(k+1)/n,p[1]+(q[1]-p[1])*(k+1)/n,REGION))now.push(c)}})
 if(now?.length>1)out.push(now);return out}

// ---------------------------------------------------------------- into the tables
CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||i!==5||j!==3||data.crossing)return;data.crossing=true
 relay(data)
 data.curbs=(data.curbs||[]).flatMap(outside);data.curbs.push(...CORNERS,...STRIPS,...ISLES.map(p=>[...p,p[0]]))})
}
