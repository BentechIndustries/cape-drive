'use strict' // keeps the names of the functions below out of the game's own
// Tools for buildings that are drawn piece by piece: Sunclare in city/sunclare.js and its neighbours in city/dreyer-houses.js.
// Every building can have a grid of its own: u metres from a corner along one side, and v metres to the right of that as seen from
// above. Without one, u and v are the game's x and z. Heights are counted from Y, which a building sets when it is drawn.
// CITY.paving, at the end, has the tools for streets that get their kerbs and their paving anew, such as city/dreyer-street.js.
{
const {PI,cos,sin,hypot,round,max,min,abs}=Math,ONE=[1,1,1,1] // ONE: a piece without a back
CITY.byHand=([X0,Z0]=[0,0],[A,B]=[1,0])=>{
 const {face,turned,level}=CITY.mason,{lettering}=CITY.streetKit
 const S=(u,v)=>[X0+A*u-B*v,Z0+B*u+A*v],turnTo=(a,b)=>[A*a-B*b,B*a+A*b] // a place and a direction of the grid, in the world
 const at=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
 const H={Y:0,S,turnTo,at,UV:(x,z)=>[(x-X0)*A+(z-Z0)*B,(z-Z0)*A-(x-X0)*B],
  tone:h=>seen(h).getHex(), // a colour as in a picture
  ground:(u,v)=>gnd(...S(u,v))-H.Y,
  pairs:(p,closed=true)=>p.slice(0,closed?p.length:-1).map((q,i)=>[q,p[(i+1)%p.length]]),
  // an upright piece from p to q, the building on the right of whoever walks that way
  wall(kind,[a,b],[c,d],y0,y1,colour,type=8,win=ONE,out=0){let l=hypot(c-a,d-b);if(l<.04||y1-y0<.02)return
   let n=[(d-b)/l,(a-c)/l],N=turnTo(...n),P=(u,v,y)=>{let [x,z]=S(u+n[0]*out,v+n[1]*out);return [x,H.Y+y,z]};face(kind,[P(a,b,y0),P(c,d,y0),P(c,d,y1),P(a,b,y1)],[N[0],0,N[1]],colour,type,win,type===27?abs(a*.37+b*.61+y0)%1:.3)},
  // a flat piece, seen from above (1) or from below (-1). y: its height, or a function of the place
  lying(kind,p,y,way,colour,type=8,win=ONE){let P=p.map(q=>S(...q)),high=typeof y==='function'?y:()=>y;if(p.length===4&&high!==y)return face(kind,P.map(q=>[q[0],H.Y+y,q[1]]),[0,way,0],colour,type,win)
   for(let t of T.ShapeUtils.triangulateShape(P.map(q=>new T.Vector2(...q)),[]))face(kind,t.map(i=>[P[i][0],H.Y+high(p[i]),P[i][1]]),[0,way,0],colour,type,win)},
  // four corners [u,v,height] in any position, seen from the side that [a,b,up] points to, or from both
  sheet(kind,p,[a,b,up],colour,type=13,both=false){let N=turnTo(a,b),P=p.map(([u,v,y])=>{let [x,z]=S(u,v);return [x,H.Y+y,z]});face(kind,P,[N[0],up,N[1]],colour,type,ONE);if(both)face(kind,P,[-N[0],-up,-N[1]],colour,type,ONE)},
  // a box: its middle, foot, height, size along u and along v
  box(kind,u,v,y,h,w,d,colour,type=8){let [x,z]=S(u,v),N=turnTo(0,1);block(store(kind,x,z),x,z,H.Y+y,h,w,d,...N,C3(colour),type,.3)},
  // a bar from p to q, t thick
  beam(kind,p,q,y,h,t,colour,type=8){let [x,z]=S(...p),[X,Z]=S(...q),l=hypot(X-x,Z-z);if(l>.03)block(store(kind,(x+X)/2,(z+Z)/2),(x+X)/2,(z+Z)/2,H.Y+y,h,l,t,(z-Z)/l,(X-x)/l,C3(colour),type,.3)},
  // a round thing: [radius, height] from the foot up
  round(kind,u,v,shape,n,colour,type=8){let [x,z]=S(u,v);level(H.Y);turned(kind,x,z,shape,n,colour,type)},
  // part of a round thing round [u,v], from one angle to another. An angle of 0 points along u, PI/2 along v; `flat` squeezes it along u
  arc(kind,[u,v],shape,n,colour,type=8,from=0,to=2*PI,flat=1){let Q=(r,t,y)=>[u+r*cos(t)*flat,v+r*sin(t),y]
   for(let k=1;k<shape.length;k++){let [r0,y0]=shape[k-1],[r1,y1]=shape[k];for(let i=0;i<n;i++){let a=from+(to-from)*i/n,b=from+(to-from)*(i+1)/n,m=(a+b)/2,h=y1-y0,p=[Q(r0,a,y0),Q(r0,b,y0),Q(r1,b,y1),Q(r1,a,y1)];if(r1<.02)p.pop();if(r0<.02)p.shift()
    H.sheet(kind,p,[cos(m)*h,sin(m)*h*flat,r0-r1],Array.isArray(colour)?colour[k-1]:colour,Array.isArray(type)?type[k-1]:type)}}},
  // bars with a rail on top, from one place to the next
  rails(line,y,h,colour,type=17){H.pairs(line,false).forEach(([p,q])=>{H.wall('rail',p,q,y,y+h,colour,type);H.beam('trim',p,q,y+h,.05,.07,colour,13)})},
  text(words,u,v,y,w,h,[a,b],colour,upright){let [x,z]=S(u,v);lettering(words,x,H.Y+y,z,w,h,...turnTo(a,b),colour,upright)},
  // what a car can't drive through
  solid(p,q=p,r=.12){furniture.push([...S(...p),...S(...q),r,false])},
  // one wall from p to q, the building on the right. Places on it are metres from p; `out` is metres in front of it
  front(p,q){let l=hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l],n=[d[1],-d[0]],P=(s,o=0)=>[p[0]+d[0]*s+n[0]*o,p[1]+d[1]*s+n[1]*o]
   return {l,n,P,
    pane(a,b,y0,y1,out,colour,type=13,win=ONE,kind='trim'){H.wall(kind,P(a),P(b),y0,y1,colour,type,win,out)},
    slab(a,b,y,h,out,colour,type=13,from=0,kind='trim'){let [x,z]=S(...P((a+b)/2,(out+from)/2));block(store(kind,x,z),x,z,H.Y+y,h,b-a,out-from,...turnTo(...n),C3(colour),type,.3)},
    // a window with panes: a frame round it and a sill, as wanted
    window(a,b,y0,y1,frame,panes,{out=.03,rim=0,rimColour=frame,sill=0,sillColour=frame,lit=.2,bar=.022}={}){
     H.wall('trim',P(a),P(b),y0,y1,frame,19,[...panes,bar,lit],out);if(rim)for(let [c,d,y,h] of [[a-rim,a,y0,y1-y0],[b,b+rim,y0,y1-y0],[a-rim,b+rim,y1,rim]])this.slab(c,d,y,h,out+.05,rimColour);if(sill)this.slab(a-rim-.06,b+rim+.06,y0-sill,sill,out+.12,sillColour)},
    // cloth or tin that slopes away from the wall
    awning(a,b,y,fall,out,colour,type=13){let A=[...P(a,.03),y],C=[...P(b,.03),y],D=[...P(b,out),y-fall],E=[...P(a,out),y-fall];H.sheet('trim',[A,C,D,E],[n[0]*fall,n[1]*fall,out],colour,type,true)
     for(let [g,h,s] of [[A,E,-1],[C,D,1]])H.sheet('trim',[g,h,[h[0],h[1],h[2]-.02],[g[0],g[1],y-fall-.02]],[d[0]*s,d[1]*s,0],colour,type,true)},
    // a round pane, and a ring or a part of one: from the angle a to b, r and R metres from its middle
    disc(s,y,r,out,colour,type=13,win=ONE){let N=turnTo(...n);face('trim',Array.from({length:24},(_,i)=>{let a=i*PI/12,[x,z]=S(...P(s+r*cos(a),out));return [x,H.Y+y+r*sin(a),z]}),[N[0],0,N[1]],colour,type,win)},
    hoop(s,y,r,R,out,a,b,colour,type=13){let m=max(3,round((b-a)*5)),Q=(k,q)=>{let t=a+(b-a)*k/m;return [...P(s+q*cos(t),out),y+q*sin(t)]};for(let k=0;k<m;k++)H.sheet('trim',[Q(k,r),Q(k,R),Q(k+1,R),Q(k+1,r)],[...n,0],colour,type)},
    words(text,s,y,w,h,colour,out=.07,upright){H.text(text,...P(s,out),y,w,h,n,colour,upright)}}},
  // A wall along a street that runs north and south, from p in the south to q in the north. Places on it are given by their z, from north to south
  street(p,q){let f=H.front(p,q),s=z=>(p[1]-z)/(p[1]-q[1])*f.l,o={f,s,l:f.l,n:f.n,P:(z,o=0)=>f.P(s(z),o),words:(t,z,...r)=>f.words(t,s(z),...r)}
   for(let k of ['pane','slab','window','awning'])o[k]=(a,b,...r)=>f[k](s(b),s(a),...r);return o},
  // the same for a front that bends: its corners from south to north
  bent(line){let W=H.pairs(line,false).map(([p,q])=>H.street(p,q)),cut=line.slice(1,-1).map(q=>q[1]),at=z=>{let i=cut.findIndex(c=>z>=c);return W[i<0?W.length-1:i]},o={at,P:(z,q)=>at(z).P(z,q),words:(t,z,...r)=>at(z).words(t,z,...r)}
   for(let k of ['pane','slab','window'])o[k]=(a,b,...r)=>W.forEach((w,i)=>{let A=i===W.length-1?a:max(a,cut[i]),B=i?min(b,cut[i-1]):b;if(B-A>.02)w[k](A,B,...r)});return o}}
 return H}

// ---------------------------------------------------------------- streets
// Lines are lists of [x,z]. The right of a line is the right of whoever walks along it.
const {slice}=CITY.streetKit
// the same line d metres further to the right
const beside=(line,d)=>line.map((q,i)=>{let n=(a,b)=>{let l=hypot(b[0]-a[0],b[1]-a[1])||1;return [(a[1]-b[1])/l,(b[0]-a[0])/l]},k=i<line.length-1&&n(q,line[i+1]),m=i?n(line[i-1],q):k,s;k||=m;s=d/max(.5,1+m[0]*k[0]+m[1]*k[1]);return [q[0]+(m[0]+k[0])*s,q[1]+(m[1]+k[1])*s]})
// what lies between a and b metres to the right of a line, as a row of outlines
const strip=(line,a,b)=>{let p=beside(line,a),q=beside(line,b);return p.slice(1).map((r,i)=>[p[i],r,q[i+1],q[i]])}
// The parts of a line that remain where `gone` isn't true. They end where a quarter of a square of the map does, because every quarter draws its own kerbs
const outside=(line,gone)=>{let runs=[[]],was;for(let i=1;i<line.length;i++){let [a,b]=line[i-1],[u,v]=line[i],n=Math.ceil(hypot(u-a,v-b)*4),at=k=>[a+(u-a)*k/n,b+(v-b)*k/n],not=k=>gone(...at(k+.5)),cell=k=>at(k+.5).map(c=>Math.floor(c/250)).join()
  for(let k=0;k<n;k++){let r=runs.at(-1);if(not(k)){if(r.length)runs.push([]);continue}if(r.length&&cell(k)!==was){r.push(at(k));runs.push(r=[])}was=cell(k);if(!r.length)r.push(at(k));if(k===n-1||not(k+1))r.push(at(k+1))}}
 return runs.filter(r=>r.length>1)}
// an outline of any shape as pieces without a dent: triangles, put together again as far as that goes
function pieces(p){
 if(p.length<4)return [p]
 let side=(a,b,c)=>(p[b][0]-p[a][0])*(p[c][1]-p[b][1])-(p[b][1]-p[a][1])*(p[c][0]-p[b][0]),l=T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]).filter(t=>abs(side(...t))>1e-6)
 let sign=l.length&&side(...l[0])<0?-1:1,round_=o=>o.every((b,i)=>side(o.at(i-1),b,o[(i+1)%o.length])*sign>-1e-6)
 for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){let a=l[i],b=l[j],n=a.findIndex((q,k)=>{let m=b.indexOf(q);return m>=0&&b.at(m-1)===a[(k+1)%a.length]});if(n<0)continue
  let turn=(q,k)=>[...q.slice(k),...q.slice(0,k)],o=[...turn(a,n+1),...turn(b,b.indexOf(a[n])).slice(1,-1)];if(round_(o)){l[i]=o;l.splice(j,1);j=i}}
 return l.map(o=>o.map(i=>p[i]))}
// Lays the ground of a square of the map anew. list: [layer, outline or outlines, the layers it is cut out of, or all]. Later ones
// lie on the earlier ones. Only what is in the box is looked at, so that a square loads as quickly as before.
function relay(data,[x0,z0,x1,z1],list){
 while(data.ground.length<=max(...list.map(l=>l[0])))data.ground.push([[],[]])
 let area=p=>{let n=0;for(let i=2;i<p.length;i++)n+=(p[i-1][0]-p[0][0])*(p[i][1]-p[0][1])-(p[i-1][1]-p[0][1])*(p[i][0]-p[0][0]);return abs(n/2)}
 let boxed=p=>{let b=[1e9,1e9,-1e9,-1e9];for(let [x,z] of p){b[0]=min(b[0],x);b[1]=min(b[1],z);b[2]=max(b[2],x);b[3]=max(b[3],z)}p.box=b;return p},far=(p,[a,b,c,d])=>p.box[2]<=a||p.box[0]>=c||p.box[3]<=b||p.box[1]>=d
 let loose=data.ground.map(([v,ix],n)=>{let keep=[],out=[],near=k=>{let X=v[2*k]/10,Z=v[2*k+1]/10;return (X<x0?1:X>x1?2:0)|(Z<z0?4:Z>z1?8:0)}
  for(let i=0;i<ix.length;i+=3)if(near(ix[i])&near(ix[i+1])&near(ix[i+2]))keep.push(ix[i],ix[i+1],ix[i+2]);else out.push(boxed([0,1,2].map(k=>[v[2*ix[i+k]]/10,v[2*ix[i+k]+1]/10])))
  if(out.length)data.ground[n]=[v,keep];return out})
 for(let [to,shapes,from] of list)for(let p of (typeof shapes[0][0]==='number'?[shapes]:shapes).flatMap(pieces)){
  if(p.length<3||area(boxed(p))<.002)continue
  let mid=[0,1].map(k=>p.reduce((n,q)=>n+q[k],0)/p.length),lines=p.map((q,i)=>{let r=p[(i+1)%p.length],l=hypot(r[0]-q[0],r[1]-q[1])||1,f=(x,z)=>((r[0]-q[0])*(z-q[1])-(r[1]-q[1])*(x-q[0]))/l;return f(...mid)>0?f:(x,z)=>-f(x,z)})
  loose.forEach((l,k)=>{if(k===to||from&&!from.includes(k)||!l.length)return
   let rest=[];for(let t of l){let got=far(t,p.box)?[]:lines.reduce((q,f)=>q.length>2?slice(q,f):[],t);if(got.length<3||area(got)<.002){rest.push(t);continue}
    loose[to].push(boxed(got));for(let f of lines){let o=slice(t,(x,z)=>-f(x,z));if(o.length>2&&area(o)>.0005)rest.push(boxed(o));t=slice(t,f);if(t.length<3)break}}
   loose[k]=rest})}
 loose.forEach((l,k)=>{if(!l.length)return;let v=[...data.ground[k][0]],ix=[...data.ground[k][1]]
  // every piece reaches 4 cm under its neighbours: the pieces of the map leave thin gaps between them
  for(let p of l){let n=v.length/2,turn=0;for(let i=2;i<p.length;i++)turn+=(p[i-1][0]-p[0][0])*(p[i][1]-p[0][1])-(p[i-1][1]-p[0][1])*(p[i][0]-p[0][0])
   for(let [x,z] of beside([p.at(-1),...p,p[0]],turn>0?-.04:.04).slice(1,-1))v.push(x*10,z*10);for(let i=2;i<p.length;i++)ix.push(n,n+i-1,n+i)}
  data.ground[k]=[v,ix]})}
CITY.paving={beside,strip,outside,pieces,relay}
}
