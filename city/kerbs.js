'use strict'
// Rounds off the corners in the kerbs where a road gets wider or narrower or bends. The map has them as straight lines from
// point to point, so the kerb of a road that splits in two turned off at a sharp angle. Street corners stay as they are.
//   CITY.roundKerbs(area, i, j, data)   changes data.curbs and data.ground of a square, before streets modelled by hand do
{
const {min,max,abs,sin,cos,tan,hypot,ceil,floor,atan2,PI}=Math
const LEAST=15*PI/180,MOST=60*PI/180 // how sharp a bend is, from hardly any to nearly a street corner
const OUT=.4,IN=.3 // metres the kerb may move at most: onto the pavement, where posts stand .65 m from it, and into the road, where edge lines are
const TAR=0,PAVING=1
const within=([a,b,c],x,z)=>{let s=(p,q)=>(q[0]-p[0])*(z-p[1])-(q[1]-p[1])*(x-p[0]),u=s(a,b),v=s(b,c),w=s(c,a);return u>=0&&v>=0&&w>=0||u<=0&&v<=0&&w<=0}
CITY.roundKerbs=(area,i,j,data)=>{
 if(data.kerbsRounded||!data.curbs||!data.ground?.[TAR]||!data.ground[PAVING])return
 data.kerbsRounded=true
 let spots=[]
 for(let line of data.curbs){
  let ring=line.length>3&&hypot(line[0][0]-line.at(-1)[0],line[0][1]-line.at(-1)[1])<.01
  for(let k=ring?0:1;k<line.length-1;k++){
   let a=line[k?k-1:line.length-2],b=line[k],c=line[k+1],l=hypot(b[0]-a[0],b[1]-a[1]),m=hypot(c[0]-b[0],c[1]-b[1]);if(min(l,m)<1.5)continue
   let u=[(b[0]-a[0])/l,(b[1]-a[1])/l],v=[(c[0]-b[0])/m,(c[1]-b[1])/m],bend=abs(atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1]));if(bend<LEAST||bend>MOST)continue
   let x=v[0]-u[0],z=v[1]-u[1],n=hypot(x,z);spots.push({line,k,ring,b,u,v,bend,room:min(l,m)*.45,x:x/n,z:z/n})}} // x, z points to the inside of the bend
 if(!spots.length)return
 // only the triangles near a corner are looked at, and cut
 let cells=new Set(),key=(x,z)=>floor(x/8)*1e4+floor(z/8);for(let s of spots)for(let a of [-6,0,6])for(let b of [-6,0,6])cells.add(key(s.b[0]+a,s.b[1]+b))
 let close=[],far=[]
 data.ground.forEach(([v,index],n)=>{let c=[],f=[];for(let i=0;i<index.length;i+=3){
  let [p,q,r]=[0,1,2].map(k=>2*index[i+k]),x0=floor(min(v[p],v[q],v[r])/80),x1=floor(max(v[p],v[q],v[r])/80),z0=floor(min(v[p+1],v[q+1],v[r+1])/80),z1=floor(max(v[p+1],v[q+1],v[r+1])/80),hit=false
  for(let x=x0;x<=x1&&!hit;x++)for(let z=z0;z<=z1&&!hit;z++)hit=cells.has(x*1e4+z)
  ;(hit?c:f).push(index[i],index[i+1],index[i+2])}
  close[n]=[v,c];far[n]=[v,f]})
 let tar=[],index=close[TAR][1],v=close[TAR][0];for(let i=0;i<index.length;i+=3)tar.push([0,1,2].map(k=>[v[2*index[i+k]]/10,v[2*index[i+k]+1]/10]))
 let paved=[];{let [v,index]=close[PAVING];for(let i=0;i<index.length;i+=3)paved.push([0,1,2].map(k=>[v[2*index[i+k]]/10,v[2*index[i+k]+1]/10]))}
 let on=(list,x,z)=>list.some(t=>within(t,x,z)),laid=[],turned=new Map()
 for(let s of spots){let {b,u,v,bend}=s,[X,Z]=b
  // tar on one side and paving on the other, or it is no plain kerb
  let inside=on(tar,X+s.x*.3,Z+s.z*.3),paving=on(tar,X-s.x*.3,Z-s.z*.3);if(inside===paving||!on(paved,X+(inside?-.3:.3)*s.x,Z+(inside?-.3:.3)*s.z))continue
  // cutting the corner takes a bit of what lies outside the bend's inside, or adds to it
  let r=min((inside?IN:OUT)/(1/cos(bend/2)-1),s.room/tan(bend/2)),t=r*tan(bend/2);if(t<.6)continue
  let mid=[X+s.x*r/cos(bend/2),Z+s.z*r/cos(bend/2)],from=[X-u[0]*t,Z-u[1]*t],to=[X+v[0]*t,Z+v[1]*t],n=max(3,ceil(bend*180/PI/7)),A=atan2(from[0]-mid[0],from[1]-mid[1]),B=atan2(to[0]-mid[0],to[1]-mid[1]),D=atan2(sin(B-A),cos(B-A))
  let arc=[];for(let i=0;i<=n;i++)arc.push(i===0?from:i===n?to:[mid[0]+r*sin(A+D*i/n),mid[1]+r*cos(A+D*i/n)])
  for(let i=1;i<=n;i++)laid.push([inside?PAVING:TAR,[b,arc[i-1],arc[i]]])
  let l=turned.get(s.line);l||turned.set(s.line,l=new Map());l.set(s.k,arc)}
 if(!laid.length)return
 CITY.carve(close,[i*500,j*500,i*500+500,j*500+500],laid)
 data.ground=data.ground.map((_,n)=>{let [v,index]=far[n],[w,more]=close[n];if(!more.length)return [v,index];let at=v.length/2;return [[...v,...w],[...index,...more.map(k=>k+at)]]})
 data.curbs=data.curbs.map(line=>{let l=turned.get(line);if(!l)return line;let out=line.flatMap((q,k)=>l.get(k)||[q]);if(l.has(0)){out.pop();out.push(out[0])}return out})}
}
