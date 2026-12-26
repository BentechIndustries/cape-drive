'use strict' // keeps the names of the functions below out of the game's own
// How high the buildings of the tables are, and on how many levels they stand.
//  CITY.measured(key, B)  gives the rows of a table their height: b.tall, in metres above the ground they stand on, as the
//                         laser survey has it (city/heights.js, written by tools/building_heights.py), and its towers.
//  CITY.onLevels(B)       turns that into storeys, once every row has its place and its use. raise() in index.html counts the
//                         storeys from the highest corner of the ground, so on a slope the ground takes some of them away.
//                         A house on a steep slope is cut across into two to four parts, and each stands on its own ground:
//                         that is how houses go down a hill, with the roof of one level as the terrace of the next.
// What was modelled or matched to street pictures by hand keeps its own storeys.
{
const {hypot,min,max,round,floor,abs,ceil}=Math
const SIGNS='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_',value=new Map([...SIGNS].map((c,i)=>[c,i]))
const WORKS=/^(industrial|warehouse|manufacture)$/,WORSHIP=/^(church|mosque|cathedral|chapel)$/
const LEAVE=/^(roof|storage_tank|train_station|bunker|grandstand|transportation)$/ // no storeys, or none that a height would tell
const STEPPED=/^(yes|house|detached|residential|apartments|semidetached_house|terrace|hotel|guest_house)$/

// the outline of what stands on a building, a little back from its walls, so that the two don't flicker
const BACK=.35
CITY.setBack=p=>{
 if(p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p=p.slice(0,-1)
 let n=p.length,s=area2(p)>0?1:-1
 return p.map(([x,z],i)=>{
  let [a,b]=p[(i+n-1)%n],[c,d]=p[(i+1)%n],u=hypot(x-a,z-b)||1,v=hypot(c-x,d-z)||1
  let k=s*BACK/Math.max(.5,1+((x-a)*(c-x)+(z-b)*(d-z))/(u*v))
  return [x+k*((b-z)/u+(z-d)/v),z+k*((x-a)/u+(c-x)/v)]})}

CITY.measured=(key,B)=>{
 let row=CITY.roofHeights?.at[key];if(!row||row.length!==2*B.length)return // the table was built again since: tools/building_heights.py has to run too
 B.forEach((b,i)=>{let h=value.get(row[2*i])*64+value.get(row[2*i+1]);if(h)b.tall=h/10})
 for(let [i,h,ring] of CITY.roofHeights.parts[key]||[])(B[i].towers??=[]).push([h,ring])}

// the ground under an outline: its corners, points along its walls and the middle
function ground(p){
 let at=[],n=p.length,x=0,z=0
 for(let i=0;i<n;i++){let [a,b]=p[i],[u,v]=p[(i+1)%n],k=max(1,min(8,round(hypot(u-a,v-b)/4)));x+=a/n;z+=b/n;for(let j=0;j<k;j++){let X=a+(u-a)*j/k,Z=b+(v-b)*j/k;at.push([X,Z,gnd(X,Z)])}}
 at.push([x,z,gnd(x,z)])
 let m=at.length,cx=0,cz=0,cy=0;for(let q of at){cx+=q[0]/m;cz+=q[1]/m;cy+=q[2]/m}
 let xx=0,xz=0,zz=0,xy=0,zy=0;for(let [X,Z,y] of at){X-=cx;Z-=cz;y-=cy;xx+=X*X;xz+=X*Z;zz+=Z*Z;xy+=X*y;zy+=Z*y}
 let det=xx*zz-xz*xz||1
 return {mean:cy,high:max(...p.map(q=>gnd(...q))),slope:[(xy*zz-zy*xz)/det,(zy*xx-xy*xz)/det]}} // slope: how much it rises for each metre east and south

// storeys and the height of one, for walls that reach `up` metres above the highest corner
function storeys(b,up){
 let type=b[5],was=b[0]
 if(b[1]<45||/garage|shed|service|guardhouse/.test(type)&&b[1]<90)return [1,min(4.2,max(2.3,up))]
 if(WORSHIP.test(type))return [2,min(6.5,max(2.6,up/2))]
 let usual=WORKS.test(type)?5:/^(office|commercial|retail|supermarket|hospital|school|university|college|hotel|civic|public|library)$/.test(type)?3.6:3.1
 let low=usual===5?3.2:2.65,most=usual===5?7.5:usual===3.6?4.7:3.9
 let n=was>0&&up/was>=low&&up/was<=min(most,usual*1.22)?was:max(1,round(up/usual)) // a count that fits the height stays
 while(up/n>most)n++
 return [n,max(2.45,up/n)]}
function fit(b,flat){
 let p=b[2],g=ground(p),h=b.tall,rect=snug(p),fall=rect?hypot(...g.slope)*max(rect.w,rect.d):0
 if(!flat&&!b.front&&fall>1.6&&h>5.5&&b[5]!=='church'&&STEPPED.test(b[5])&&b.roof===undefined&&hash(p[0][1],p[0][0])<.65){flat=b.flat=true;b.look='late'} // most homes on the mountain sides are modern, with flat roofs
 // the survey has the mean of the whole roof: under a pitched one the walls end lower
 let thin=rect?min(rect.w,rect.d):0,pitched=!flat&&!b.towers&&rect&&b[1]<330&&h<9.5&&thin>3.6&&thin<17&&abs(area2(p))/max(1,rect.s)>.72&&!WORKS.test(b[5])
 let wall=pitched?max(min(h,2.5),h-.42*min(4,thin*.36)):h
 let up=g.mean+wall-(g.high-.25)
 ;[b[0],b.high]=storeys(b,max(2.3,up))}

// An outline cut by the line where a*x+b*z=c: [the side below it, the side above it], or nothing where the line crosses more than two walls
function halves(p,a,b,c){
 let side=p.map(([x,z])=>a*x+b*z-c),n=p.length,cuts=[]
 if(side.some(s=>abs(s)<.05))return null
 for(let i=0;i<n;i++)if(side[i]*side[(i+1)%n]<0)cuts.push(i)
 if(cuts.length!==2)return null
 let cross=i=>{let j=(i+1)%n,t=side[i]/(side[i]-side[j]);return [p[i][0]+(p[j][0]-p[i][0])*t,p[i][1]+(p[j][1]-p[i][1])*t]}
 let [i,j]=cuts,A=cross(i),E=cross(j),one=[A,...p.slice(i+1,j+1),E],two=[E,...p.slice(j+1),...p.slice(0,i+1),A.slice()]
 return side[i+1]<0?[one,two]:[two,one]}
function steps(b){ // the parts of a house that goes down a slope, the lowest first, or nothing
 if(!STEPPED.test(b[5])||b[1]<110||b[1]>1600||b.tall>16||b.towers||b.podium||b[2].length>36||b.roof!==undefined)return null
 let p=b[2][0][0]===b[2].at(-1)[0]&&b[2][0][1]===b[2].at(-1)[1]?b[2].slice(0,-1):b[2],{slope:[sx,sz]}=ground(p),rect=snug(p);if(!rect)return null
 // cut along the walls of the house, not along the contour
 let {dx,dz}=rect,u=dx*sx+dz*sz,v=dz*sx-dx*sz,[a,c,s]=abs(u)>abs(v)?[dx,dz,u]:[dz,-dx,v];if(s<0){a=-a;c=-c;s=-s}
 let along=p.map(([x,z])=>a*x+c*z),from=min(...along),to=max(...along),long=to-from,drop=s*long
 if(drop<2.6||long<9)return null
 let n=min(4,max(2,round(drop/2.9)),floor(long/4.4));if(n<2)return null
 let out=[],rest=p
 for(let k=1;k<n;k++){
  let two=null;for(let off of [0,.6,-.6,1.2,-1.2]){two=halves(rest,a,c,from+long*k/n+off);if(two&&two.every(q=>{let r=snug(q);return r&&min(r.w,r.d)>3.2&&abs(area2(q))>28}))break;two=null}
  if(two){out.push(two[0]);rest=two[1]}}
 if(!out.length)return null
 return [...out,rest]}

CITY.onLevels=B=>B.flatMap(b=>{
 if(b.front)CITY.surveyed?.(b)
 if(!b.tall||b.draw||LEAVE.test(b[5])||b[2].length<3)return [b]
 if(b.front){if(!b.front.floors&&!b.front.high)fit(b);return [b]}
 if(b.tall<4.2&&b[0]>4&&b[1]>250)return [b] // built since the survey
 let parts=steps(b)
 if(!parts){fit(b)
  // what rises out of the rest: it stands on it, a little back from its walls
  return [b,...(b.towers||[]).map(([h,ring])=>{let q=[b[0],round(abs(area2(ring))),CITY.setBack(ring),'',b[4],b[5],...b.slice(6,7)];q.corner=b[2][0];q.podium=b;q.tall=h;if(b.wall!==undefined)q.wall=b.wall;fit(q,true)
   q.high=max(2.6,(b.high*b[0]+h-b.tall)/q[0]);return q})]} // both counted from the same pavement
 let first=b.corner||b[2][0],look=hash(first[1],first[0])<.6?'late':'flats'
 return parts.map((p,k)=>{let q=[b[0],round(abs(area2(p))),p,k?'':b[3],b[4],b[5],first];q.tall=b.tall;q.step=b;q.look=look;if(b.wall!==undefined)q.wall=b.wall;fit(q,true);return q})})
}
