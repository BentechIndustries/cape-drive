'use strict' // keeps the names of the functions below out of the game's own
// The crossing beside the Engen, where Annandale, Orange, Hatfield and Upper Orange Street meet. The map has four streets of even
// width that touch with square corners. In life both side streets open out to fifteen metres there, the corners are round, narrow
// islands with black and white kerbs stand between the lanes, and cars park in bays beside the road. It is built here from the
// street lines of the map with round numbers judged by eye from street and aerial pictures, none of which are in the game.
// Loaded before index.html sorts the streets: roadAt() asks CITY.tar, and city/traffic.js asks CITY.keepLeft.
{
// s metres along Annandale Street towards the mountain, o to the side the Engen is on, as in city/annandale.js. Orange Street has s below 0
const spot=(s,o)=>[2724+.519*s+.854*o,1844.4+.854*s-.519*o]
const ALONG=Math.atan2(.519,.854)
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
const run=(way,list)=>{let at=way===hat?ends(HATFIELD):way===up?ends(UPPER):[];return list.flatMap(([d,e],i)=>{let next=list[i+1],mid=next?at.filter(a=>a>Math.min(d,next[0])+.5&&a<Math.max(d,next[0])-.5).sort((a,b)=>(a-b)*Math.sign(next[0]-d)):[];return [way(d,e),...mid.map(a=>way(a,e+(next[1]-e)*(a-d)/(next[0]-d)))]})}
// a corner between two kerbs, rounded: from the line a, b that leads to it to the line c, d that leads on
function round([ax,az],[bx,bz],[cx,cz],[dx,dz],r,n=10){
 let l=Math.hypot(bx-ax,bz-az),m=Math.hypot(dx-cx,dz-cz),p=[(bx-ax)/l,(bz-az)/l],q=[(dx-cx)/m,(dz-cz)/m],w=p[0]*q[1]-p[1]*q[0],t=((cx-ax)*q[1]-(cz-az)*q[0])/w,x=ax+p[0]*t,z=az+p[1]*t
 let turn=Math.acos(p[0]*q[0]+p[1]*q[1]),k=r*Math.tan(turn/2),side=Math.sign(w),A=[x-p[0]*k,z-p[1]*k],C=[A[0]-side*p[1]*r,A[1]+side*p[0]*r],B=[x+q[0]*k,z+q[1]*k]
 return Array.from({length:n+1},(_,i)=>{let f=Math.sin(turn*(1-i/n))/Math.sin(turn),g=Math.sin(turn*i/n)/Math.sin(turn);return [0,1].map(j=>C[j]+(A[j]-C[j])*f+(B[j]-C[j])*g)})}
// The four corners, each from the end of one street round to the end of the next. The kerb comes in three parts, and the middle one is
// painted black and white. Then the line of the walls behind the pavement.
const NORTH=[run(spot,[[-62,5.7],[-50,6.7],[-35,7.7],[-23,7.7]]),[...round(spot(-35,7.7),spot(-23,7.7),hat(0,-5.7),hat(13,-5.7),11),...run(hat,[[17,-7],[19.4,-8.5]])],run(hat,[[50,-8.1],[57,-7.8],[75,-7.3],[77.5,-3.7],[88,-3.5],[100,-3.5]])]
const NORTH_WALL=[...run(spot,[[-62,10.5],[-23,10.5],[-21.2,10.5]]),...run(hat,[[8.8,-12.5],[12.3,-12],[39.5,-10.5],[57,-9.9],[73,-9.4],[78,-6],[84,-5.7],[100,-5.7]])]
const EAST=[run(hat,[[100,3.5],[88,4.4],[75,5],[59.5,5.4],[57,7.8],[32,9],[20,10.3],[9,10.9]]),[...run(hat,[[6.2,10.1],[3,8.9]]),...round(hat(20,8.7),hat(5,8.7),spot(8,5.05),spot(17,5.05),11.5)],[spot(17.5,5.05)]]
const EAST_WALL=[...run(hat,[[100,5.7],[70,6.4],[61.5,9],[57,11.6],[17.5,13.4],[16.3,15.9]]),[2738.7,1853.2],spot(17.5,8)]
const SOUTH=[[spot(27,-19.28)],round(spot(40,-19.45),spot(27,-19.28),up(0,-4.9),up(20,-4.9),11.5),run(up,[[28.5,-4.9],[30.5,-7.4],[58,-7.2],[66,-6.4],[69,-4],[80,-3.9],[98,-3.5]])]
const SOUTH_WALL=[spot(27,-21.7),[2717,1879.4],[2711.5,1881.2],[2699,1890.4],[2694.7,1896.6],[2681.4,1912.6],...run(up,[[72,-6.6],[80,-6.2],[98,-5.7]])]
const WEST=[run(up,[[98,3.5],[85,4.5],[70,5.7],[63,6.6],[54,7.5],[42,7.7],[36,8.2],[30,9.7],[20,10.4]]),round(up(20,10.4),up(5,10.4),spot(-8,-17.3),spot(-20,-17.3),11.5),run(spot,[[-28,-17.1],[-45,-16.6],[-62,-17.1]])]
const WEST_WALL=[...run(up,[[98,5.7],[91,6.7],[75,7.4],[68,8.6],[54,10.7],[45,13.1],[32,13.8],[22,15]]),[2692.8,1850.1],[2700.6,1846.2],spot(-12.5,-20.9),spot(-62,-20.9)]
const CORNERS=[NORTH,EAST,SOUTH,WEST].map(c=>c.flat())
// Annandale Street itself keeps its kerbs. Only the strip in its middle gets narrower
const SEAM=[spot(17.5,-3.5),spot(72,-3.5),spot(72,-12),spot(27,-12)]
const TAR=[CORNERS[0],CORNERS[1],SEAM,CORNERS[2],CORNERS[3]].flat(),REGION=[NORTH_WALL,EAST_WALL,SEAM,SOUTH_WALL,WEST_WALL].flat()
// The islands. Both strips in the middle of the big road end in a rounded head. They go on as those of the map, so they are left open there
const STRIPS=[run(spot,[[72,-5],[20.4,-5.1],[17.2,-5.1],[16.5,-5.2],[16,-5.45],[15.7,-5.8],[15.75,-6.15],[16.2,-6.5],[17,-6.7],[20.4,-6.7],[38,-6.8],[45,-7.2],[58,-7.8],[65,-9.2],[72,-10.1]]),
 run(spot,[[-62,-7.1],[-55,-6.4],[-43,-6.4],[-30,-7],[-17,-7.2],[-13,-7.1],[-11.6,-6.9],[-10.8,-6.5],[-11,-6.1],[-12,-5.9],[-17,-5.6],[-30,-5.2],[-43,-4.7],[-52,-4.3],[-62,-4.3]])]
const ISLES=[run(hat,[[-.2,-2.1],[-1,-2.05],[-1.7,-1.8],[-2.25,-1.3],[-2.5,-.6],[-2.35,.05],[-1.9,.5],[-1.2,.8],[-.2,1]]),run(hat,[[2.8,1.2],[8.2,.8],[14.1,-.1],[14.9,-.35],[15.2,-.75],[15.05,-1.1],[14.5,-1.4],[8,-1.9],[2.8,-2.2]]),
 run(up,[[5.55,-.8],[5.6,-.35],[5.85,.1],[6.25,.4],[6.8,.62],[9.3,.9],[17.3,1.2],[29.4,.7],[30,.5],[30.3,.2],[30,-.15],[29.4,-.3],[17.3,-.6],[12,-1],[8,-1.8],[7.1,-1.8],[6.3,-1.6],[5.8,-1.25]])]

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
const BRICKED=[run(spot,[[-62,5],[-22,5],[-22,11],[-62,11]]),run(up,[[13,-9],[17.5,-11],[32,-11],[45,-11.3],[57,-9.4],[57,-4],[13,-4]]),run(up,[[8,10],[16,14.4],[22,15.5],[32,14.4],[45,13.6],[54,11.2],[62,9.8],[62,5],[8,5]])]
const part=(l,s0,s1)=>[...l.filter(q=>{let s=.519*(q[0]-2724)+.854*(q[1]-1844.4);return s>s0-.1&&s<s1+.1})]
// the strip in Orange Street is laid in brick as far as its tip, and both tips are tar (the other strip: city/annandale.js)
const BED=part(STRIPS[1],-62,-17),TIPS=[part(STRIPS[1],-17,0),[...part(STRIPS[0],0,20.4),spot(24.5,-6.73),spot(24.5,-5.08)]]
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
 // a piece of one surface in the middle of another
 for(let [rings,from,to] of [[BRICKED,PAVEMENT,BRICK],[[BED],ROAD,BRICK],[[...ISLES,...TIPS],ROAD,PAVEMENT]])for(let ring of rings){let gone=clear(data,ring,from);data.ground[to]=lay(data.ground[to],gone)}
 // the pavements of Annandale Street go on in the same tar on both sides, whatever the map has there
 for(let ring of [[[17.5,3.9],[88,3.9],[88,8],[17.5,8]],[[27,-18],[27,-21.7],[88,-21.7],[88,-18]]])for(let k=1;k<data.ground.length;k++)if(k!==PAVEMENT){let gone=clear(data,ring.map(q=>spot(...q)),k);if(gone.length)data.ground[PAVEMENT]=lay(data.ground[PAVEMENT],gone)}}
// the parts of a line that lie outside
function outside(path){
 let out=[],now=null
 path.slice(1).forEach((q,i)=>{let p=path[i],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.25)||1;for(let k=0;k<=n;k++){let c=[p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n];if(within(...c,REGION)){if(now?.length>1)out.push(now);now=null;continue}
  if(!now)now=[c];else if(k===n)now.push(c);else if(within(p[0]+(q[0]-p[0])*(k+1)/n,p[1]+(q[1]-p[1])*(k+1)/n,REGION))now.push(c)}})
 if(now?.length>1)out.push(now);return out}

// ---------------------------------------------------------------- what is painted on the road
// Used by city/annandale.js as well. Places are [x, z], colours those of index.html
CITY.brush={
 line([a,b],[u,v],w=.12,c=PAINT){paintLine((a+u)/2,(b+v)/2,Math.atan2(u-a,v-b),Math.hypot(u-a,v-b),w,c)},
 // along a path of several places, broken into dashes of `on` metres with `off` between them
 path(l,w,c,on=0,off=0){let at=ends(l),place=d=>{let i=1;while(i<l.length-1&&d>at[i])i++;let t=(d-at[i-1])/(at[i]-at[i-1]);return [0,1].map(k=>l[i-1][k]+(l[i][k]-l[i-1][k])*t)}
  if(!on)return l.slice(1).forEach((q,i)=>CITY.brush.line(l[i],q,w,c))
  for(let d=0;d<at.at(-1)-.4;d+=on+off)CITY.brush.line(place(d),place(Math.min(d+on,at.at(-1))),w,c)},
 patch(l,c){let k=new T.Color(c);if(size(l)>0)l=[...l].reverse();for(let i=2;i<l.length;i++)for(let [x,z] of [l[0],l[i-1],l[i]]){lines.v.push(x,.014,z);lines.c.push(k.r,k.g,k.b);lines.m.push(0,0,0,0);lines.r.push(0)}},
 // the arrow in a lane, at p and pointing at q. ways: a ahead, l left, r right, or two of them. Stretched, so that a driver sees it well
 arrow(p,q,ways='a',c=PAINT,k=1){
  let l=Math.hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/l*k,dz=(q[1]-p[1])/l*k,put=(...list)=>CITY.brush.patch(list.map(([a,b])=>[p[0]+a*dx-b*dz,p[1]+a*dz+b*dx]),c),ahead=ways.includes('a')
  if(ahead){put([-2.3,-.1],[-2.3,.1],[.6,.12],[.6,-.12]);put([.6,-.45],[.6,.45],[2.3,0])}
  for(let e of ['l','r'])if(ways.includes(e)){let s=e==='l'?-1:1,o=ahead?-1.5:0
   if(!ahead)put([-2.3,-.1],[-2.3,.1],[.7,.1],[.4,-.1])
   put([.4+o,-s*.1],[.7+o,s*.1],[1.5+o,s*.42],[1.2+o,s*.42]);put([.5+o,s*.42],[2.2+o,s*.42],[1.6+o,s*1.05])}}}
const {line,path,arrow,patch}=CITY.brush
// from kerb to kerb: only what lies on the road, so that islands in between stay clean
function across(p,q,w,c){
 let l=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(l/.2),place=i=>[0,1].map(k=>p[k]+(q[k]-p[k])*i/n),from=null
 for(let i=0;i<=n+1;i++){let on=i<=n&&CITY.tar(...place(i),1)<-.25;if(on&&from===null)from=i;if(!on&&from!==null){if(i-from>2)line(place(from),place(i-1),w,c);from=null}}}
// yellow stripes between two white lines: from d0 to d1 along a street, wide(d) to both sides of mid(d)
function hatched(way,d0,d1,mid,wide){
 let rim=e=>Array.from({length:9},(_,i)=>{let d=d0+(d1-d0)*i/8;return way(d,mid(d)+e*wide(d))});for(let e of [-1,1])path(rim(e),.1)
 for(let d=d0+.6;d<d1-1.4;d+=1.35){let w=wide(d)-.08;if(w>.1)line(way(d,mid(d)-w),way(d+w*1.3,mid(d)+w),.38,YELLOW)}}
const LETTERS={S:[[1,1,0,1],[0,1,0,.5],[0,.5,1,.5],[1,.5,1,0],[1,0,0,0]],C:[[1,1,0,1],[0,1,0,0],[0,0,1,0]],H:[[0,0,0,1],[1,0,1,1],[0,.5,1,.5]],O:[[0,0,0,1],[0,1,1,1],[1,1,1,0],[1,0,0,0]],L:[[0,1,0,0],[0,0,1,0]]}
const GUTTER=0x9a968d // the pale concrete between the lane and the bays
const PAINTED=[ // where, how far it reaches, and what
 [spot(-38,1),30,()=>{ // Orange Street on its way to the crossing
  for(let s of [-20,-17])across(spot(s,-6),spot(s,9),.12);across(spot(-22.7,-5.8),spot(-22.7,8),.3)
  for(let o of [-2.5,.9,4.2]){path([spot(-23,o),spot(-38,o)],.12);path([spot(-41,o),spot(-62,o+.3)],.12,PAINT,3,4.3)}
  for(let [s,o,w] of [[-31,-3.8,'r'],[-31.5,-.9,'a'],[-29.4,2.5,'a'],[-29.4,5.9,'a']])arrow(spot(s,o),spot(s+1,o),w,YELLOW,1.15)
  for(let [s,o,w] of [[-57,-3,'r'],[-57,-.6,'a'],[-57,2.7,'a'],[-57,5.6,'a']])arrow(spot(s,o),spot(s+1,o),w)}],
 [spot(-38,-12),30,()=>{ // and away from it
  for(let s of [-16,-18.8])across(spot(s,-6),spot(s,-22),.12);for(let o of [-9.9,-12.8])path([spot(-22,o),spot(-62,o)],.12,PAINT,3,4.3)}],
 [spot(45,-13),30,()=>{ // Annandale Street on its way down from the mountain
  for(let s of [21,24.5])across(spot(s,-6),spot(s,-24),.15);across(spot(26.8,-6),spot(26.8,-21),.3)
  for(let [near,far] of [[[[27,-9.5],[40,-9.6],[45,-9.9]],[[48,-10.1],[53,-10.4],[65,-10.7]]],[[[27,-12.5],[40,-12.6],[45,-12.9]],[[48,-13],[53,-13.2],[60,-13.3],[72,-14.1]]],[[[27,-15.7],[40,-15.7],[45,-15.8]],[[48,-15.9],[60,-16.1],[72,-16.8]]]]){path(run(spot,near),.12);path(run(spot,far),.12,PAINT,3,4.3)}
  for(let [s,o,w] of [[33,-8.2,'r'],[33,-11,'a'],[33,-14,'a']])arrow(spot(s,o),spot(s-1,o),w,YELLOW,1.15)
  for(let [s,o,w] of [[47,-8.6,'r'],[47,-11.4,'a'],[47,-14.4,'a'],[61,-9.4,'r'],[61,-12,'a'],[61,-14.8,'a']])arrow(spot(s,o),spot(s-1,o),w)}],
 [hat(24,0),34,()=>{ // the mouth of Hatfield Street
  across(spot(-14,9.4),spot(10,9.4),.12);across(spot(-14,12.4),spot(8,12.4),.12);across(spot(1.3,13.5),spot(7,13.5),.3)
  path(run(hat,[[3.6,4.8],[19.6,4.2]]),.12);path(run(hat,[[21.5,4.1],[59,2.1]]),.12,PAINT,1.8,2.7)
  hatched(hat,15.2,29,d=>-.35+(d-15)*.01,d=>.9-(d-15)*.055);path(run(hat,[[29,-.2],[60,0]]),.17)
  for(let [h,k,w] of [[34.5,1.8,'ar'],[33,5.4,'al'],[51,1.2,'ar'],[50,4.3,'al']])arrow(hat(h,k),hat(h-1,k),w)
  for(let [i,c] of [...'SCHOOL'].entries())for(let [a,b,u,v] of LETTERS[c]){let at=(x,y)=>hat(28.6+y*2.6,-2.9+(i-2.5)*.78+(x-.5)*.5);line(at(a,b),at(u,v),.17)}
  path(run(hat,[[20.5,-5.6],[50,-5.5],[60,-5.1]]),.36,GUTTER);path(run(hat,[[19,8],[32,6.5],[57,5.5]]),.36,GUTTER)}],
 [hat(80,0),24,()=>{path(run(hat,[[60,0],[100,0]]),.17);path(run(hat,[[60,-5.1],[75.5,-4.3]]),.36,GUTTER)}],
 [up(30,3),34,()=>{ // the mouth of Upper Orange Street
  for(let o of [-24.9])across(spot(-6,o),spot(9,o),.12);across(spot(-6,-27.8),spot(6.4,-27.8),.3);for(let o of [-20.2,-23.3])across(spot(5,o),spot(20,o),.12)
  for(let v of [4.2,7.3])path(run(up,[[13,v],[30,v]]),.12);path(run(up,[[32,4],[50,3.8],[65,3.3]]),.12,PAINT,1.8,2.7)
  for(let [u,v,w] of [[18,2.7,'r'],[18.6,5.7,'a'],[20,8.7,'l']])arrow(up(u,v),up(u-1,v),w,YELLOW)
  for(let [u,v,w] of [[34,1.9,'r'],[48,3.9,'a']])arrow(up(u,v),up(u-1,v),w)
  hatched(up,30.6,58,d=>.2-(d-30)*.007,d=>d<48?.5:.5-(d-48)*.036)
  path(run(up,[[29,-4.9],[56,-4.9]]),.36,GUTTER)
  // the bays beside the church, and the yellow box where nobody may stop
  for(let u of [34,40.6,46.4,53]){line(up(u,-5.2),up(u,-6.9),.1);line(up(u-.5,-5.2),up(u+.5,-5.2),.1)}
  path([up(30.4,-5.3),up(30.4,-7),up(40.2,-7),up(40.2,-5.3),up(30.4,-5.3)],.12,YELLOW)}],
 [up(75,1),26,()=>{for(let e of [-.14,.14])path(run(up,[[58,e],[75,e]]),.1);path(run(up,[[75,0],[97,0]]),.12);for(let [u,v,w] of [[69,1.8,'r'],[69,4.3,'a']])arrow(up(u,v),up(u-1,v),w)}]]

// ---------------------------------------------------------------- kerbs painted black and white, a metre of each
const BLACK=0x26282a,CHALK=0xe9e7df
function banded(l){
 let at=ends(l),n=Math.max(2,Math.round(at.at(-1))),place=d=>{let i=1;while(i<l.length-1&&d>at[i])i++;let t=(d-at[i-1])/(at[i]-at[i-1]);return [0,1].map(k=>l[i-1][k]+(l[i][k]-l[i-1][k])*t)}
 let out=[];for(let i=0;i<n;i++){let [x,z]=place(at.at(-1)*i/n),[u,v]=place(at.at(-1)*(i+1)/n);out.push([(x+u)/2,(z+v)/2,Math.hypot(u-x,v-z),Math.atan2(u-x,v-z),i%2])}
 return out}
const KERBS=[NORTH[1],EAST[1],SOUTH[1],WEST[1],...ISLES.map(p=>[...p,p[0]]),part(STRIPS[0],0,20.4),part(STRIPS[1],-17,0)].flatMap(l=>{let b=banded(l),out=[];while(b.length)out.push(b.splice(0,26));return out})
const plain=(l,s0,s1)=>{let out=[[]];for(let q of l)part([q],s0,s1).length?out.at(-1).push(q):out.at(-1).length&&out.push([]);return out.filter(p=>p.length>1)}
const CURBS=[...[NORTH,EAST,SOUTH,WEST].flatMap(([a,m,b])=>[[...a,m[0]],[m.at(-1),...b]]),...plain(STRIPS[0],20.4,99),...plain(STRIPS[1],-99,-17)]

// ---------------------------------------------------------------- into the tables
// lamps [place, the way the arm points], lights [place, the way the traffic drives that they are for], names on their posts, and parked cars
const NORTHWARD=ALONG+Math.PI,DOWN=-.771,OUT=2.354 // towards town along the big road, down Hatfield Street and away along it
const LAMPS=[[spot(22.7,-6.1),2.117],[spot(-23,-6.2),2.106],[hat(21,-9),.801],[hat(36,-8.9),.801],[hat(78.5,-4.4),.827],[up(21,11.4),.783],[up(55,8.4),1.238],[up(89,5.1),1.541]]
const LIGHTS=[[spot(-21,8.8),ALONG],[spot(23.6,-5.4),ALONG],[spot(23.5,-20.5),NORTHWARD],[spot(-14.5,-6.4),NORTHWARD],[hat(5.5,10.3),DOWN],[up(8,-.4),DOWN],[up(10.5,-6.6),DOWN],[up(15,11.4),OUT],[hat(-1.1,-.6),OUT],[hat(10.5,-7.2),OUT]]
const NAMES=[[spot(10,10.5),.546,'Annandale Street'],[hat(9,-8.5),2.372,'Hatfield Street'],[spot(-9,-19.5),-2.615,'Orange Street'],[spot(14.5,-24),-.787,'Upper Orange Street']]
const heading=(way,d,e,to)=>{let [x,z]=way(d,e),[u,v]=way(d+to,e);return [x,z,Math.atan2(u-x,v-z)]}
const PARKED=[...[27,33.3,39.6,45.9,52.2,58.5,64.8,71.1].map(h=>heading(hat,h,-6.6,1)),...[[17,9],[23.3,8.6],[29.6,8.1],[35.9,7.6],[42.2,7.4],[48.5,7.1]].map(([h,k])=>heading(hat,h,k,-1)),...[43.6,49.9].map(u=>heading(up,u,-6.1,1))]
CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||i!==5||j!==3||data.crossing)return;data.crossing=true
 relay(data)
 data.curbs=(data.curbs||[]).flatMap(outside);data.curbs.push(...CURBS)
 // what the map has on the old corners goes, and the paint of the half road beside the church, which is drawn anew as far as s 72
 let half=[spot(12,-7),spot(73,-7),spot(73,-20),spot(12,-22)],mine=q=>within(q[0],q[1],REGION),clear_=k=>{if(data[k])data[k]=data[k].filter(q=>!mine(q))}
 for(let k of ['signs','signals','cars','things'])clear_(k)
 data.marks=(data.marks||[]).filter(q=>!mine(q)&&!within(q[0],q[1],half)&&!(q[4]>.15&&Math.hypot(q[0]-2736,q[1]-1864)<4))
 data.lamps=data.lamps.filter(q=>!mine(q)||CITY.tar(q[0],q[1],1)>.3||within(q[0],q[1],STRIPS[0])&&q[1]>1870)
 data.trees=data.trees.filter(q=>!mine(q))
 data.lamps.push(...LAMPS.map(([p,r])=>[...p,r]));data.signals.push(...LIGHTS.map(([p,r])=>[...p,r]));data.signs.push(...NAMES.map(([p,...r])=>[...p,...r]));data.cars.push(...PARKED)
 let local=data.local??=[]
 for(let [p,r,fn] of PAINTED)local.push([...p,r,fn])
 for(let l of KERBS){let m=l[l.length>>1];local.push([m[0],m[1],16,()=>{for(let [x,z,len,r,dark] of l)box(dark?BLACK:CHALK,x,.028,z,.2,.13,len+.004,0,r)}])}})
}
