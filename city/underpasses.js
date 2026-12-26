'use strict' // keeps the names of the functions below out of the game's own
// Streets that dip under the railway between upright walls: Broad Road beside Wynberg station and Rockley Road further south.
// The height model has steps of 30 m and shows none of it, so each one is a pit that is cut out of the ground of the map
// (CITY.shelves), with its own road, pavements and walls. East of the line the ground lies lower as a whole: SUNK in
// tools/area_land.py. The rails run over on a bridge, which city/trains.js leaves open there. Depths, walls and the striped boards were judged
// from street pictures, which were only looked at.
;(()=>{
const {min,max,hypot,abs,ceil,PI,sin,cos}=Math
// line: the middle of the street from the west. half: half the road from kerb to kerb. walk: the pavements on the left and the
// right. rail: what stands on the walls. deep: [metres along the line, height], the first and the last are left to the ground. deck: where the bridge begins and ends
const DIPS=[
 {name:'Broad Road',line:[[7943,9845],[7947.2,9842],[7949.3,9838.4],[7976,9785.2],[7980.6,9781.4],[7987,9780.2],[8028,9783.4]],end:118,half:3.4,walk:[.6,1.9],
  deep:[[0],[14,43.7],[32,43.1],[50,42.1],[69,40.9],[84,39.9],[93,39.4],[112,39.3],[118]],deck:[91.5,113.4],top:43.5,wall:0xb7b1a4,line_:false,rail:'tube'},
 {name:'Rockley Road',line:[[7812,10634],[7824,10634.2],[7866,10636],[7883,10636.8],[7902,10637.3]],end:80,half:3.5,walk:[1.9,1.9],
  deep:[[0],[8,31.7],[20,30.9],[34,29.3],[46,27.9],[53,27.4],[80]],deck:[52.5,69],top:31.85,wall:0xbba588,line_:true,rail:'pales'}]
const dips=[];CITY.inDip=(x,z)=>dips.some(([b,p])=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]&&inside(x,z,p)) // is it over such a street?
const shade=(c,k=1)=>new T.Color(c).multiplyScalar(k),sheetOf=()=>({p:[],n:[],c:[]})
const face=(o,q,n,c)=>{let [a,b,d]=q,x=(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),y=(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]),z=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0])
 for(let i of x*n[0]+y*n[1]+z*n[2]<0?[0,2,1,0,3,2]:[0,1,2,0,2,3]){o.p.push(...q[i]);o.n.push(...n);if(c)o.c.push(c.r,c.g,c.b)}}
const mesh=(o,mat,k,shadow=false)=>{let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(o.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(o.n,3))
 if(k){let u=[];for(let i=0;i<o.p.length;i+=3)u.push(o.p[i]/k,o.p[i+2]/k);g.setAttribute('uv',new T.Float32BufferAttribute(u,2))}else g.setAttribute('color',new T.Float32BufferAttribute(o.c,3))
 let m=new T.Mesh(g,mat);m.receiveShadow=true;m.castShadow=shadow;m.userData.still=true;m.userData.within=900;S.add(m);return m}
const plain=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,envMapIntensity:.45}),tar=groundMaterial(GROUND[0]),pave=groundMaterial(GROUND[4])
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})

// Cuts a pit out of the ground: its name, its outline and the height of its floor at x, z. Whoever cuts it draws what is in it.
CITY.cutPit=(name,ring,floor)=>{
 let xs=ring.map(q=>q[0]),zs=ring.map(q=>q[1]),box=[min(...xs),max(...xs),min(...zs),max(...zs)]
 dips.push([box,ring]);CITY.shelves.push([...box,(x,z)=>inside(x,z,ring)?floor(x,z):NaN])
 // the squares of the map leave out their own ground there, with all that stands on it
 let tris=T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(...q)),[]).map(t=>t.map(i=>ring[i]))
 ;(CITY.local||=[]).push((area,i,j,data)=>{
  let sq=[i*500,j*500,i*500+500,j*500+500];if(box[1]<sq[0]||box[0]>sq[2]||box[3]<sq[1]||box[2]>sq[3]||(data.dips??=new Set).has(name))return
  data.dips.add(name);CITY.carve(data.ground,sq,tris.map(t=>[null,t]));let dry=([x,z])=>!inside(x,z,ring)
  for(let k of ['lamps','cars','trees','woods','walls','things','marks','signs'])if(data[k])data[k]=data[k].filter(dry)
  // a kerb may go round a whole block, so only the part of it in the pit goes
  if(data.curbs)data.curbs=data.curbs.flatMap(c=>{
   let out=[],run=[],end=()=>{if(run.length>1)out.push(run);run=[]}
   c.forEach((q,k)=>{
    if(k){let p=c[k-1],l=hypot(q[0]-p[0],q[1]-p[1]),m=Math.ceil(l*2),mix=t=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],was=dry(p)
     if(q[0]>=box[0]-l&&q[0]<=box[1]+l&&q[1]>=box[2]-l&&q[1]<=box[3]+l)for(let i=1;i<m;i++){let e=mix(i/m),now=dry(e);if(now===was)continue;if(was){run.push(mix((i-1)/m));end()}else run=[e];was=now}
     if(was&&!dry(q))end()}
    if(dry(q))run.push(q)})
   end();return out})})
}
CITY.pitKit={face,mesh,sheetOf,shade,plain} // for city/steurhof-subway.js
for(let D of DIPS){
 // the line in steps of two metres, its corners rounded, with the direction across each point (to the right of the way east)
 let raw=[],p=D.line;for(let i=1;i<p.length;i++){let [a,b]=p[i-1],[c,d]=p[i],n=ceil(hypot(c-a,d-b)/2);for(let k=0;k<n;k++)raw.push([a+(c-a)*k/n,b+(d-b)*k/n])}raw.push(p.at(-1))
 for(let r=0;r<3;r++)raw=raw.map((q,i)=>i&&i<raw.length-1?[0,1].map(k=>(raw[i-1][k]+2*q[k]+raw[i+1][k])/4):q)
 let S_=[0];for(let i=1;i<raw.length;i++)S_.push(S_[i-1]+hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]))
 let n=S_.findIndex(s=>s>=D.end);if(n<0)n=raw.length-1;raw.length=n+1;let end=S_[n]
 let Q=raw.map(([x,z],i)=>{let a=raw[max(0,i-1)],b=raw[min(n,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);return {x,z,s:S_[i],nx:-(b[1]-a[1])/l,nz:(b[0]-a[0])/l}})
 // the height along it: smooth from one given place to the next, and down from the ground at both ends
 let own=(x,z)=>townGnd(x,z),deep=D.deep.map(([s,y])=>[min(s,end),y]);deep[0][1]=own(Q[0].x,Q[0].z);deep.at(-1)[1]=own(Q[n].x,Q[n].z)
 let floor=s=>{let i=1;while(i<deep.length-1&&deep[i][0]<s)i++;let [a,u]=deep[i-1],[b,v]=deep[i],t=min(1,max(0,(s-a)/(b-a)));return u+(v-u)*t},soft=s=>(floor(max(0,s-4))+2*floor(s)+floor(min(end,s+4)))/4
 let L=D.half+D.walk[0],R=D.half+D.walk[1],spotAt=(q,d)=>[q.x+q.nx*d,q.z+q.nz*d]
 // near both ends it follows the ground across its whole width as well
 let height=(s,x,z)=>{let t=min(1,s/6,(end-s)/6);return t<1?own(x,z)*(1-t)+soft(s)*t:soft(s)}
 let ring=[...Q.map(q=>spotAt(q,-L)),...Q.map(q=>spotAt(q,R)).reverse()]
 let where=(x,z)=>{let best=1e9,s=0,d=0;for(let i=1;i<=n;i++){let a=Q[i-1],b=Q[i],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz,t=min(1,max(0,((x-a.x)*dx+(z-a.z)*dz)/l)),X=x-a.x-t*dx,Z=z-a.z-t*dz,e=X*X+Z*Z;if(e<best){best=e;s=a.s+t*(b.s-a.s);d=X*b.nx+Z*b.nz}}return [s,d]}
 CITY.cutPit(D.name,ring,(x,z)=>height(where(x,z)[0],x,z))
 let road=sheetOf(),walks=sheetOf(),stuff=sheetOf(),lines=sheetOf(),wall=shade(D.wall),stone=shade(D.wall,1.16),kerb=shade(0x98948a)
 let at=(i,d,up=0)=>{let q=Q[i],[x,z]=spotAt(q,d);return [x,height(q.s,x,z)+up,z]},ground=(i,d)=>{let [x,z]=spotAt(Q[i],d);return own(x,z)}
 for(let i=1;i<=n;i++){let u=i-1,strip=(o,a,b,up,c)=>face(o,[at(u,a,up),at(i,a,up),at(i,b,up),at(u,b,up)],[0,1,0],c)
  strip(road,-D.half,D.half,0);strip(walks,-L,-D.half,.1);strip(walks,D.half,R,.1)
  for(let e of [-1,1]){let k=e*D.half;face(stuff,[at(u,k),at(i,k),at(i,k,.1),at(u,k,.1)],[-Q[i].nx*e,0,-Q[i].nz*e],kerb);face(stuff,[at(u,k,.103),at(i,k,.103),at(i,k+e*.15,.103),at(u,k+e*.15,.103)],[0,1,0],kerb)}
  if(D.line_&&i%3)face(lines,[at(u,-.06,.006),at(i,-.06,.006),at(i,.06,.006),at(u,.06,.006)],[0,1,0],shade(0xe6e4de))
  // the walls: up to the ground beside them and a parapet above it, with a coping. Under the bridge they reach up to it and carry it
  for(let [d,o] of [[-L,-1],[R,1]]){let g=[u,i].map(k=>ground(k,d+o*.6)),f=[u,i].map(k=>at(k,d)[1]),up=[0,1].map(k=>g[k]-f[k]),carries=Q[i].s>D.deck[0]&&Q[u].s<D.deck[1];if(max(...up)<.25&&!carries)continue
   let T_=[0,1].map(k=>max(g[k],f[k],carries?D.top-.95:-99)+(carries?0:min(.55,max(0,up[k]-.2)*.8))),A=spotAt(Q[u],d),B=spotAt(Q[i],d),A_=spotAt(Q[u],d+o*.32),B_=spotAt(Q[i],d+o*.32),c=i%4<2?wall:shade(D.wall,.97),nx=-Q[i].nx*o,nz=-Q[i].nz*o
   face(stuff,[[A[0],f[0]-.3,A[1]],[B[0],f[1]-.3,B[1]],[B[0],T_[1],B[1]],[A[0],T_[0],A[1]]],[nx,0,nz],c);face(stuff,[[A_[0],g[0]-.4,A_[1]],[B_[0],g[1]-.4,B_[1]],[B_[0],T_[1],B_[1]],[A_[0],T_[0],A_[1]]],[-nx,0,-nz],c)
   face(stuff,[[A[0],T_[0],A[1]],[B[0],T_[1],B[1]],[B_[0],T_[1],B_[1]],[A_[0],T_[0],A_[1]]],[0,1,0],stone);solid(A[0],A[1],B[0],B[1],.16,false,false,min(...f)-1,max(...T_)+.9)}}
 // on the walls: two steel tubes on posts, or a fence of pales
 {let steel=shade(D.rail==='tube'?0x8e959a:0xa9b0b3),bar=(a,b,w,h)=>{let l=hypot(b[0]-a[0],b[2]-a[2]),tx=(b[2]-a[2])/l*w/2,tz=-(b[0]-a[0])/l*w/2,P=(q,e,v)=>[q[0]+tx*e,q[1]+v,q[2]+tz*e];face(stuff,[P(a,-1,h),P(b,-1,h),P(b,1,h),P(a,1,h)],[0,1,0],steel);for(let e of [-1,1])face(stuff,[P(a,e,0),P(b,e,0),P(b,e,h),P(a,e,h)],[tx*e,0,tz*e],steel)}
  let post=(x,y,z,w,h,i)=>{for(let [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){let q=Q[i],a=q.nx,b=q.nz,N=[a*u-b*v,0,b*u+a*v],T_=[-N[2],N[0]],P=(e,y1)=>[x+N[0]*w/2+T_[0]*e*w/2,y1,z+N[2]*w/2+T_[1]*e*w/2];face(stuff,[P(-1,y),P(1,y),P(1,y+h),P(-1,y+h)],N,steel)}}
  for(let [d,o] of [[-L-.16,-1],[R+.16,1]])for(let i=1;i<=n;i++){let g=[i-1,i].map(k=>ground(k,d+o*.4)),f=[i-1,i].map(k=>at(k,d)[1]),up=g.map((v,k)=>v-f[k]);if(min(...up)<.5||Q[i].s>D.deck[0]-1&&Q[i-1].s<D.deck[1]+1)continue
   let [A,B]=[i-1,i].map((k,j)=>{let [x,z]=spotAt(Q[k],d);return [x,g[j]+min(.55,max(0,up[j]-.2)*.8),z]}),mix=t=>[0,1,2].map(k=>A[k]+(B[k]-A[k])*t)
   if(D.rail==='tube'){post(...A,.07,1,i);for(let v of [.5,.95])bar([A[0],A[1]+v,A[2]],[B[0],B[1]+v,B[2]],.06,.06)}
   else{if(i%2)post(...A,.09,1.7,i);for(let v of [.25,1.25])bar([A[0],A[1]+v,A[2]],[B[0],B[1]+v,B[2]],.04,.06);let m=ceil(hypot(B[0]-A[0],B[2]-A[2])/.21);for(let k=0;k<m;k++){let q=mix((k+.5)/m),e=Q[i];for(let v of [1,-1])face(stuff,[[q[0]-e.nz*.035,q[1]+.08,q[2]+e.nx*.035],[q[0]+e.nz*.035,q[1]+.08,q[2]-e.nx*.035],[q[0]+e.nz*.035,q[1]+1.75,q[2]-e.nx*.035],[q[0]-e.nz*.035,q[1]+1.75,q[2]+e.nx*.035]],[e.nx*v,0,e.nz*v],steel)}}}}
 // the bridge: one slab from wall to wall, and boards in yellow and black on both its edges
 let [b0,b1]=D.deck.map(s=>Q.findIndex(q=>q.s>=s)),y1=D.top,y0=y1-.95,deck=shade(0x8f8a80),under=shade(0x5f5c57)
 for(let i=b0+1;i<=b1;i++){let P=(k,d,y)=>{let [x,z]=spotAt(Q[k],d);return [x,y,z]};face(stuff,[P(i-1,-L-.2,y1-.05),P(i,-L-.2,y1-.05),P(i,R+.2,y1-.05),P(i-1,R+.2,y1-.05)],[0,1,0],shade(0x6f675c));face(stuff,[P(i-1,-L,y0),P(i,-L,y0),P(i,R,y0),P(i-1,R,y0)],[0,-1,0],under)}
 for(let [k,o] of [[b0,-1],[b1,1]]){let q=Q[k],tx=q.nz*o,tz=-q.nx*o,P=(d,y,e)=>{let [x,z]=spotAt(q,d);return [x+tx*e,y,z+tz*e]},N=[tx,0,tz]
  face(stuff,[P(-L-.3,y0,0),P(R+.3,y0,0),P(R+.3,y1+.35,0),P(-L-.3,y1+.35,0)],N,deck);face(stuff,[P(-L-.3,y0,-.35),P(R+.3,y0,-.35),P(R+.3,y1+.35,-.35),P(-L-.3,y1+.35,-.35)],N.map(v=>-v),deck);face(stuff,[P(-L-.3,y1+.35,0),P(R+.3,y1+.35,0),P(R+.3,y1+.35,-.35),P(-L-.3,y1+.35,-.35)],[0,1,0],stone)
  // slanting stripes
  for(let [a,b] of [[-D.half-.2,D.half+.2]]){let w=.34,h=.52,y=y0+.12;face(stuff,[P(a,y,.03),P(b,y,.03),P(b,y+h,.03),P(a,y+h,.03)],N,shade(0x1d1d1b));for(let t=a+.05;t<b-w-.3;t+=w*2)face(stuff,[P(t,y+.02,.04),P(t+w,y+.02,.04),P(t+w+.28,y+h-.02,.04),P(t+.28,y+h-.02,.04)],N,shade(0xe0a21f))}
  for(let d of [-L-.3,R+.3]){let g=P(d,0,0);solid(g[0],g[2],g[0],g[2],.3,false,false,y0-6,y1+.4)}}
 mesh(road,tar,GROUND[0].k);mesh(walks,pave,GROUND[4].k);mesh(stuff,plain,0,true);if(lines.p.length)mesh(lines,paint)}
})()
