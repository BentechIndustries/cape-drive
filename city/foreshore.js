// The Foreshore and the harbour sheds, modelled by hand from aerial and street pictures. The outlines still come from the
// tables made by tools/city.py; this file says what stands on them, and is applied when their squares arrive.
//
// The Foreshore was laid out on one grid. Places are given as [u, v] in metres from the middle of a building:
// u runs south-east, away from the Waterfront, and v runs north-east, towards the docks. Heights are above the ground there.
(()=>{
const E=[.762,.6476],F=[.6476,-.762]
const grid=(x,z)=>({x,z,at:(u,v)=>[x+u*E[0]+v*F[0],z+u*E[1]+v*F[1]],back:(X,Z)=>[(X-x)*E[0]+(Z-z)*E[1],(X-x)*F[0]+(Z-z)*F[1]]})
const box4=(g,u0,u1,v0,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]].map(q=>g.at(...q)),shapeOf=(g,p)=>p.map(q=>g.at(...q))
const round=(g,u,v,r,n=16,from=0,to=2*Math.PI)=>Array.from({length:n},(_,i)=>{let a=from+(to-from)*i/n;return g.at(u+r*Math.cos(a),v+r*Math.sin(a))})
const size=p=>{let s=0;p.forEach(([a,b],i)=>{let [c,d]=p[(i+1)%p.length];s+=a*d-c*b});return s/2}
const turned=p=>size(p)>0?[...p].reverse():p
const middle=p=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length]
const edges=p=>turned(p).map((a,i,q)=>{let b=q[(i+1)%q.length],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1e-6,t=[(b[0]-a[0])/l,(b[1]-a[1])/l];return {a,b,l,t,n:[-t[1],t[0]],m:[(a[0]+b[0])/2,(a[1]+b[1])/2]}})
// the same outline pulled in by d, corner by corner
const inset=(p,d)=>{let e=edges(p);return e.map((k,i)=>{let q=e[(i+e.length-1)%e.length],c=1+k.n[0]*q.n[0]+k.n[1]*q.n[1],s=d/Math.max(.35,c);return [k.a[0]-(k.n[0]+q.n[0])*s,k.a[1]-(k.n[1]+q.n[1])*s]})}

// ---------------------------------------------------------------- surfaces
let seeds=0;const seed=()=>(seeds=(seeds*7.13+.317)%1)
// A frame's colour as three digits, for the shader. Rounding each by itself turned warm greys pink, so this takes the
// neighbour that keeps the hue best.
const code=h=>{let c=[16,8,0].map(k=>(h>>k&255)/255*9),best=1e9,out=0
 for(let n=0;n<8;n++){let q=c.map((v,i)=>Math.min(9,Math.floor(v)+(n>>i&1))),e=q.map((v,i)=>v-c[i]),off=(e[0]-e[1])**2+(e[1]-e[2])**2+.3*(e[0]+e[1]+e[2])**2;if(off<best){best=off;out=q[0]*100+q[1]*10+q[2]}}
 return out}
// glass in a frame. w: width of a pane, m and l: half the width of the posts and rails, solid: share of each storey without glass
const glass=(tint,frame,{w=1.5,m=.04,l=.05,solid=0,fh=3.6}={})=>({c:tint,win:[w,m,l,solid],type:22,b:code(frame),d:0,fh,frame})
const windows=(col,{type=1,w=3,share=.6,sill=.95,head=2.45,fh=3.3,dark=1,brick=0}={})=>({c:col,win:[w,share,sill,head],type,b:dark,d:brick,fh,frame:col})
const plain=(col,type=8)=>({c:col,win:NOWIN,type,b:0,d:0,fh:3,frame:col})
const SHOP=(col=0xcfcac0,fh=4.4)=>({c:col,win:[5.4,.92,.12,fh-.9],type:5,b:1,d:0,fh,frame:col})
const WHITE=0xeceae4,CONCRETE=0xb9b2a4,GREY=0x8f9496,PLANT=0xa3a5a3

// ---------------------------------------------------------------- building kit
// Upright walls round an outline. curved: the windows carry on round the bends instead of starting again on each side.
function walls(p,y0,y1,look,{curved=false,base=y0,skip,kind='shell'}={}){
 // shops, doors and storeys are counted from the pavement, over a plain foot that reaches down into the ground
 if(y0<0&&y1>0&&base===y0&&look.win!==NOWIN){walls(p,y0,0,plain(look.frame),{skip,kind});y0=base=0}
 let list=edges(p),whole=list.reduce((s,e)=>s+e.l,0),from=0,k=seed()
 for(let e of list){let small=!curved&&e.l<1.5,at=from;from+=e.l;if(e.l<.03||skip?.(e))continue
  let l=small?plain(look.frame):look
  panel(store(kind,...e.m),...e.m,y0,y1,e.l,...e.n,C3(l.c),l.win,[l.type,k,l.b,l.d],l.fh,curved?at:0,curved?whole:e.l,base)}}
function lid(p,y,col,type=10,kind='shell',down=false){
 let s=store(kind,...middle(p)),k=seed()
 for(let t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[])){let q=t.map(i=>p[i]),up=(q[1][1]-q[0][1])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][1]-q[0][1])>0;if(up===down)q.reverse()
  quad(s,q.map(([x,z])=>[x,y,z]),[0,down?-1:1,0],C3(col),q,NOWIN,[type,k,0,0])}}
// the floor and the underside of a band of wall that stands out over the storey below it: walls are drawn from the front only,
// and without these the sky shows between the two when you look up from the pavement
const deck=(p,y0,y1,col)=>{if(y0!==undefined)lid(p,y0,col,13,'shell',true);if(y1!==undefined)lid(p,y1,col,13)}
// a few centimetres up or down, so that the rims of towers that touch don't lie in one plane
function rim(p,y,h,col,accent=col){let q=turned(p),[x,z]=middle(p);parapetRing(store('shell',x,z),store('trim',x,z),q,-1,y,h+.12*hash(x*7,z),C3(col),C3(accent),.4)}
// a storey-high mass: walls, a flat roof and a low wall round it
function mass(p,y0,y1,look,{roof=0xa9a79f,edge=.9,rimCol=look.frame,...more}={}){walls(p,y0,y1,look,more);lid(p,y1,roof);if(edge)rim(p,y1,edge,rimCol)}
const slab=(g,u0,u1,v0,v1,y,h,col,type=13,kind='trim')=>{let [x,z]=g.at((u0+u1)/2,(v0+v1)/2);block(store(kind,x,z),x,z,y,h,u1-u0,v1-v0,...F,C3(col),type,.3)}
// upright ribs on every side longer than `least`
function ribs(p,y0,y1,every,w,d,col,least=6,type=8){for(let e of edges(p)){if(e.l<least)continue
 let n=Math.max(1,Math.round(e.l/every));for(let i=0;i<=n;i++){let s=Math.min(e.l-w/2,Math.max(w/2,e.l*i/n)),x=e.a[0]+e.t[0]*s+e.n[0]*d/2,z=e.a[1]+e.t[1]*s+e.n[1]*d/2;block(store('shell',x,z),x,z,y0,y1-y0,w,d,...e.n,C3(col),type,.3,y0>2)}}}
// level ledges that go round the building, one every `every` metres
function bands(p,y0,y1,every,h,out,col,type=8){for(let y=y0;y<y1+.01;y+=every)for(let e of edges(p))if(e.l>.4)block(store('shell',...e.m),e.m[0]+e.n[0]*out/2,e.m[1]+e.n[1]*out/2,y,h,e.l+out*1.4,out,...e.n,C3(col),type,.3)}
// lift rooms and machines on a roof, sized from the rectangle that fits round it
function plant(p,y,k=.4,h=3.4,col=PLANT){let r=snug(p),n=[r.dz,-r.dx];block(store('shell',r.x,r.z),r.x,r.z,y-.1,h,r.w*k,r.d*Math.min(.62,k*1.25),...n,C3(col),21,.4,false)
 let s=store('trim',r.x,r.z);for(let i=0;i<4;i++){let a=(hash(r.x+i,r.z)-.5)*.76*r.w,b=(i%2?1:-1)*r.d*.33,x=r.x+a*r.dx+b*n[0],z=r.z+a*r.dz+b*n[1];block(s,x,z,y,1.1+hash(i,r.x),2.6,1.8,...n,C3(0xb9bcba),21,.3,false)}}
// ground floor of an office tower: glass set back a little under the storeys, doors, and a canopy on the sides that face a street.
// shops: shop signs on both sides of the entrance, or how far out they hang as a part of the wall, or that by wall
function lobby(p,h,look,col=0x3a3e41,shops=true){
 walls(p,-2,h,look);let n=0
 for(let e of edges(p)){if(e.l<8)continue;let gap=99;for(let d=2;d<18;d+=1.5)if(roadAt(e.m[0]+e.n[0]*d,e.m[1]+e.n[1]*d)[0]<.5){gap=d;break}
  if(gap>17)continue
  let s=store('trim',...e.m),out=Math.min(2.4,gap-1.4),w=Math.min(e.l*.62,16)
  while(out>=1&&[-.5,.5].some(k=>roadAt(e.m[0]+e.n[0]*out+e.t[0]*k*w,e.m[1]+e.n[1]*out+e.t[1]*k*w)[0]<.3))out-=.2 // a street that runs past at a slant
  if(out<1)continue
  block(s,e.m[0]+e.n[0]*out/2,e.m[1]+e.n[1]*out/2,h-.75,.28,w,out,...e.n,C3(col),13)
  if(look.type===5)panel(s,e.m[0]+e.n[0]*.02,e.m[1]+e.n[1]*.02,0,h-.75,Math.min(e.l,5.6),...e.n,C3(look.c),NOWIN,[8,.3,0,0],3) // plain wall round the entrance, so that its doors don't cut through a shop
  for(let i of [-1,0,1])panel(s,e.m[0]+e.n[0]*.04+e.t[0]*i*1.12,e.m[1]+e.n[1]*.04+e.t[1]*i*1.12,.02,2.5,1.06,...e.n,C3(0x39454a),[1.06,.03,.03,0],[22,.2,code(0xb8bcbc),0],2.5)
  let share=typeof shops==='function'?shops(e):shops;if(share)for(let i of [-1,1])if(e.l>22){let wide=Math.min(4.6,(e.l-w)/2-.5),a=i*Math.max(e.l*(share===true?.36:share),(w+wide)/2+.2),x=e.m[0]+e.t[0]*a,z=e.m[1]+e.t[1]*a;shopSign(x+e.n[0]*.12,h-.65,z+e.n[1]*.12,wide,.62*wide/4.6,...e.n,Math.floor(hash(x,z)*SHOPS.length))}}}
// an ordinary tower: lobby, storeys, roof
function tower(p,{h,look,foot=4.6,base=glass(0x2b3438,0x55595a,{w:2.6,m:.06,fh:4.6}),roof=0xa9a79f,edge=1.1,rimCol,plantK=.4,plantH=3.6,plantCol,ledge,rib,curved,shops}){
 if(foot)lobby(p,foot,{...base,fh:foot},undefined,shops);mass(p,foot||-2,h,look,{roof,edge,rimCol,curved,base:foot})
 if(foot)bands(p,foot-.25,foot,9,.35,.16,look.frame)
 if(ledge)bands(p,foot+(ledge.from??look.fh),h-.5,ledge.every??look.fh,ledge.h??.5,ledge.out??.35,ledge.col??look.frame)
 if(rib)ribs(p,foot,h+(rib.over??0),rib.every,rib.w??.4,rib.d??.4,rib.col??look.frame)
 if(plantK)plant(p,h+.1,plantK,plantH,plantCol)}
// a curved roof over a rectangle, arched along u
function vault(g,u0,u1,v0,v1,y,rise,col,ends=col,n=8,over=.6){
 let up=t=>y+rise*4*t*(1-t),s=store('shell',...g.at((u0+u1)/2,(v0+v1)/2)),A=v0-over,B=v1+over,P=(u,v,Y)=>{let [x,z]=g.at(u,v);return [x,Y,z]}
 for(let i=0;i<n;i++){let a=i/n,b=(i+1)/n,p=u0+(u1-u0)*a,q=u0+(u1-u0)*b;roofSlope(s,[P(p,A,up(a)),P(p,B,up(a)),P(q,B,up(b)),P(q,A,up(b))],C3(col),13,.3)
  for(let [v,k] of [[v0,-1],[v1,1]]){let Q=[P(p,v,y),P(q,v,y),P(q,v,up(b)),P(p,v,up(a))];if(k>0){Q=[Q[1],Q[0],Q[3],Q[2]]}quad(s,Q,[F[0]*k,0,F[1]*k],C3(ends),[[p,5],[q,5],[q,8],[p,8]],NOWIN,[13,.3,0,0])}}}
// a pitched roof over a rectangle, with its ridge along u
function gable(g,u0,u1,v0,v1,y,rise,col,type=21,ends=0xcfcdc6){
 let P=(u,v,Y)=>{let [x,z]=g.at(u,v);return [x,Y,z]},m=(v0+v1)/2,o=.4,s=store('shell',...g.at((u0+u1)/2,m)),d=rise*o/((v1-v0)/2)
 for(let v of [v0-o,v1+o])roofSlope(s,[P(u0-o,v,y-d),P(u1+o,v,y-d),P(u1+o,m,y+rise),P(u0-o,m,y+rise)],C3(col),type,.35,.12)
 for(let [u,k] of [[u0,-1],[u1,1]]){let Q=[P(u,v0,y-.05),P(u,v1,y-.05),P(u,m,y+rise-.05)];if(k<0)Q=[Q[1],Q[0],Q[2]];quad(s,Q,[E[0]*k,0,E[1]*k],C3(ends),[[0,3],[v1-v0,3],[(v1-v0)/2,3+rise]],NOWIN,[8,.3,0,0])}}
function hip(g,u0,u1,v0,v1,y,rise,col,type=11){
 let P=(u,v,Y)=>{let [x,z]=g.at(u,v);return [x,Y,z]},w=u1-u0,d=v1-v0,k=Math.min(w,d)/2,A=w>d?[u0+k,(v0+v1)/2]:[(u0+u1)/2,v0+k],B=w>d?[u1-k,(v0+v1)/2]:[(u0+u1)/2,v1-k],o=.4,a=[u0-o,v0-o],b=[u1+o,v0-o],c=[u1+o,v1+o],e=[u0-o,v1+o],s=store('shell',...g.at(...A))
 for(let q of w>d?[[a,b,B,A],[e,c,B,A],[a,e,A],[b,c,B]]:[[a,e,B,A],[b,c,B,A],[a,b,A],[e,c,B]])roofSlope(s,q.map((r,i)=>P(...r,i<2?y:y+rise)),C3(col),type,.3,.1)}
function drum(g,u,v,r,y0,y1,look,{n=18,roof=0xc9cac6,rise=0,rimCol}={}){let p=round(g,u,v,r,n);walls(p,y0,y1,look,{curved:true})
 if(!rise){lid(p,y1,roof);if(rimCol!==undefined)rim(p,y1,.7,rimCol);return}
 let s=store('shell',...g.at(u,v)),[X,Z]=g.at(u,v),steps=rise>r*.4?4:1,ring=k=>{let a=k/steps*Math.PI/2;return steps>1?[r*Math.cos(a),y1+rise*Math.sin(a)]:[r*(1-k),y1+rise*k]}
 for(let k=0;k<steps;k++){let [a,ya]=ring(k),[b,yb]=ring(k+1);for(let i=0;i<n;i++){let P=(R,j,y)=>{let w=j/n*2*Math.PI,[x,z]=g.at(u+R*Math.cos(w),v+R*Math.sin(w));return [x,y,z]};roofSlope(s,b<.05?[P(a,i,ya),P(a,i+1,ya),[X,yb,Z]]:[P(a,i,ya),P(a,i+1,ya),P(b,i+1,yb),P(b,i,yb)],C3(roof),13,.3)}}}
const post=(g,u,v,y,h,w,col)=>{let [x,z]=g.at(u,v);pole(col,x,y+h/2,z,w,h,w)}
function sign(g,u,v,y,w,h,[nu,nv],text,fg,bg,font='bold'){
 let cv=document.createElement('canvas'),k=Math.min(512/Math.max(w,h),128);cv.width=Math.round(w*k);cv.height=Math.round(h*k);let c=cv.getContext('2d');if(bg){c.fillStyle=bg;c.fillRect(0,0,cv.width,cv.height)}
 c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';let lines=[].concat(text);lines.forEach((s,i)=>{c.font=`${font} ${cv.height/lines.length*.74}px Arial`;c.fillText(s,cv.width/2,cv.height*(i+.55)/lines.length,cv.width*.96)})
 let t=CITY.drawnOnce(new T.CanvasTexture(cv));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,alphaTest:.4,roughness:.6,envMapIntensity:.4})),[x,z]=g.at(u,v)
 o.position.set(x,y,z);o.rotation.y=Math.atan2(nu*E[0]+nv*F[0],nu*E[1]+nv*F[1]);o.userData.still=true;plaques.add(o)}

CITY.gridKit={E,F,grid,box4,shapeOf,round,edges,inset,middle,size,code,glass,windows,plain,SHOP,walls,lid,rim,mass,slab,ribs,bands,plant,vault,gable,hip,drum,post,sign} // city/station.js and city/hospital.js build with these too

// ---------------------------------------------------------------- what stands where
// Each entry: the middle of the outline in the tables, the area it is in, and the parts that take its place.
// A part is [outline, height, colour from far away, how to draw it, true when people and cars can pass underneath, true when
// it has a way up of its own and gets no drainpipes].
const SITES=[],LOOKS=[]
const site=(area,x,z,make)=>{let g=grid(x,z);SITES.push({area,x,z,parts:()=>make(g)})}
const style=(x,z,spec)=>LOOKS.push([x,z,typeof spec==='function'?spec:()=>spec])

// For the buildings with a climb that has to be worked out.
// a bar between two points at heights above the sea: beam() counts from the ground below each end
const strut=(c,x,y,z,u,h,v,w)=>beam(c,x,y-gnd(x,z),z,u,h-gnd(u,v),v,w)
const facing=(a,b)=>[a*E[0]+b*F[0],a*E[1]+b*F[1]]
// something to climb on a wall: (u,v) on the wall, (a,b) the way the wall faces
const uprights=g=>(u,v,a,b,y0,y1,more)=>{let [x,z]=g.at(u,v),[nx,nz]=facing(a,b);addHold({pipe:true,x,z,nx,nz,y0,y1,off:.17,col:C3(0x8f9496),...more})}
// a rope that hangs down to the street once somebody has made it to the top
const wayDown=(g,u,v,a,b,y1)=>{let ways=holdSet();holdSets.add(ways);let [x,z]=g.at(u,v),[nx,nz]=facing(a,b);addHold({pipe:true,x,z,nx,nz,y0:4.9,y1,off:0,free:true,rope:true,col:C3(0xc96a2b)},ways)}
// the places to wake up after a deadly fall: [u, v, height, what happens the first time]
const resting=(g,list)=>{for(let [u,v,y,then] of list){let [x,z]=g.at(u,v);(CITY.rests??=[]).push([x,y,z,then])}}

// Convention centre: vaulted white halls on either side of a long glazed gallery, the hotel slab at the Waterfront end and
// the office slab on the Heerengracht.
site('bowl',3866,-29,g=>{
 let R=(...q)=>box4(g,...q),front=glass(0x3c4d55,0xd9dcda,{w:2.4,m:.05,l:.07,fh:4}),stone=plain(0xc9c2b2),blue=glass(0x3f6480,0x5b7383,{w:1.5,m:.035,l:.05,solid:.22,fh:3.9})
 let hotel=glass(0x3d5360,0x4c6370,{w:1.7,m:.05,l:.06,solid:.2,fh:3.45})
 return [
 [shapeOf(g,[[-103,-50],[-103,-6],[-112,-6],[-125,5],[-148,-16],[-161,-28],[-164,-36],[-160,-45],[-152,-50]]),13,0xcfcabd,p=>{ // the auditorium, shaped like a ship's bow
  walls(p,-2,4.2,stone);walls(p,4.2,9.5,glass(0x2f3f47,0xd6d6d0,{w:2,m:.06,fh:5.3}),{curved:true});walls(p,9.5,13,plain(WHITE),{});lid(p,13,0xe6e6e1,13);rim(p,13,.6,WHITE);bands(p,9.3,9.3,9,.4,1,WHITE,13)}],
 [shapeOf(g,[[-101,-52],[-77,-52],[-77,36],[-101,25]]),68,0x4d6472,p=>{ // hotel, its end cut off at a slant along the freeway
  let end=shapeOf(g,[[-101.6,20],[-76.4,31],[-76.4,36.6],[-101.6,25.6]]);mass(p,0,64,hotel,{roof:0xb4b6b4,edge:1.4,rimCol:0xd4d7d6});walls(p,-2,0,plain(0x6e7478));mass(shapeOf(g,[[-98,-44],[-80,-44],[-80,28],[-98,20]]),64,68,plain(0xb9bfc1,21),{edge:0});walls(end,0,70,plain(0x7f949d,13));lid(end,70,0x7f949d,13,'shell')
  for(let v of [-20,8])slab(g,-101.4,-100.9,v-.5,v+.5,0,64,0xc7ced0,13,'shell');slab(g,-77,-70,-12,6,4.2,.4,WHITE)}],
 [R(-77,176,-14.5,-6.5),19,0xe9e8e3,p=>{ // the gallery
  walls(p,-2,18.4,front);lid(p,19,0xf0efeb,13);for(let [a,b] of [[-15.6,-13.9],[-7.1,-5.4]])slab(g,-77,177,a,b,18,1.1,0xeeeeea,13,'shell');lid(R(-77,176,-14.5,-6.5),18.05,0x9aa0a0,13,'shell',true)
  sign(g,176.2,-10.5,13.6,7,1.6,[1,0],'CTICC','#2a5b73')
  // the footbridge over the Heerengracht to the second building
  let way=[[176,-12],[190,-19],[212,-22],[236,-18]];for(let i=1;i<way.length;i++){let [a,b]=[way[i-1],way[i]],[x,z]=g.at((a[0]+b[0])/2,(a[1]+b[1])/2),[X,Z]=g.at(...a),[U,V]=g.at(...b),l=Math.hypot(U-X,V-Z),n=[-(V-Z)/l,(U-X)/l],s=store('shell',x,z)
   block(s,x,z,5.6,.5,l+.6,4.2,...n,C3(0xd7d9d6),13);block(s,x,z,9.2,.35,l+.6,4.8,...n,C3(0xeeeeea),13);for(let k of [-1,1])for(let f of [1,-1])panel(s,x+n[0]*k*2,z+n[1]*k*2,6.1,9.2,l,n[0]*f,n[1]*f,C3(0x6b8790),[1.6,.04,.05,0],[22,.3,code(0xe2e4e2),0],3.1)}
  for(let [u,v] of [[190,-19],[212,-22]])post(g,u,v,0,5.6,.7,0xc9cbc7)}],
 [R(-73,156,-49,-14.5),16.5,0xe9e8e3,p=>{ // the row along Walter Sisulu Avenue: four white roofs with dark glass strips between
  walls(p,-2,15,front);let n=4,w=229/n;for(let i=0;i<n;i++){let a=-73+i*w;for(let [k,b] of [[.02,.3],[.33,.56],[.59,.8]])slab(g,a+k*w,a+b*w,-50.4,-14.6,14.9+(k<.1?.5:0),.7,0xeeeeea,13,'shell');slab(g,a+.8*w,a+1.02*w,-49.06,-15,14.6,.5,0x4b555a,13,'shell');for(let k=0;k<6;k++)slab(g,a+(.815+.034*k)*w,a+(.825+.034*k)*w,-49.6,-15,15,.45,0xe5e6e2,13,'shell')}
  slab(g,-73,147,-54,-49,5.2,.35,0xe2e2dc,13,'shell');for(let u=-70;u<146;u+=9)post(g,u,-53.4,0,5.2,.3,0xd6d7d3);for(let k=0;k<=21;k++)slab(g,-73.25+k*229/21,-72.75+k*229/21,-49.8,-49,0,15.4,0xe6e6e1,13,'shell')
  // doors under the canopy
  for(let u of [-40,15,70,125])slab(g,u-3,u+3,-49.3,-49,0,2.9,0x37454c)}],
 ...[[-15,20,59],[20,52,63],[52,84,67],[84,116,69],[116,148.5,72]].map(([a,b,e],i)=>[R(a,b,-6.5,e),17,0xe9e8e3,p=>{ // exhibition halls
  walls(p,-2,13.4,windows(0xb8b9b4,{type:8}),{});walls(inset(p,-.06),0,4,plain(0x8e8f8a),{skip:k=>k.n[0]*F[0]+k.n[1]*F[1]<.9});vault(g,a,b,-6.5,e,13.4,4.2,0xf0efec,0xd9dad5)
  if(i)for(let k of [.28,.72])slab(g,a+(b-a)*k-2.6,a+(b-a)*k+2.6,e-.1,e+.12,0,4.6,0x5d6264,6)}]),
 [R(148.5,187,-6.5,74),46,0x4d7390,p=>{ // the office slab over a row of columns
  let inner=R(151,184.5,-4,71.5);walls(inner,-2,7.5,glass(0x263138,0x4c5458,{w:2.6,m:.06,fh:7.5}));lid(p,7.45,0xb9bdbd,13,'shell',true);mass(p,7.4,42,blue,{roof:0xdfe0dc,edge:.6});walls(inset(p,.8),42,46,glass(0x7d98a4,0xbfcbd0,{w:3,m:.05,fh:4}));lid(inset(p,.8),46,0xd9dad6)
  slab(g,160,176,8,60,46,2.6,0xc4c8c7,21,'shell');slab(g,147.8,188,-7,-5.8,7.4,39,0x9fb0b8,13,'shell');slab(g,147.8,188,73.4,74.4,7.4,39,0x3f5b56,13,'shell')
  for(let v=-5;v<=74;v+=7.2)for(let u of [150,186])slab(g,u-.4,u+.4,v-.4,v+.4,-1,8.6,0xd5d6d2,8,'shell')}]]})

// The second convention building: glass towards the Heerengracht under a striped sunshade, the white hall behind.
site('bowl',4109,151,g=>{let R=(...q)=>box4(g,...q);return [
 [R(-68,-28,-44,56),23,0xcdd0cd,p=>{
  walls(p,-2,5,glass(0x2f3c42,0xc9ccca,{w:3,m:.07,fh:5}));mass(p,5,20,glass(0x4b626c,0xdadcd9,{w:1.8,m:.06,l:.1,solid:.16,fh:5}),{roof:0xb97f58,edge:1});bands(p,4.8,20,5,.45,.6,0xe3e4e0,13)
  slab(g,-66,-52,-40,-22,20,3.4,0xf0efeb,8,'shell');slab(g,-66,-30,-6,26,20,.25,0x9ba3a5,13,'shell')
  for(let k=0;k<17;k++){let [a,b]=[g.at(-67+k*2.1,28),g.at(-67+k*2.1+5,54)];beam(0xf1f1ed,a[0],23,a[1],b[0],23,b[1],.55)}
  for(let [u,v] of [[-66,28],[-66,54],[-30,28],[-30,54]])post(g,u,v,20,3,.35,0xe2e3df)
  sign(g,-68.2,-18,17.5,16,2.2,[-1,0],'CTICC 2','#2a5b73')}],
 [R(-28,55,-32,55),21,0xecebe6,p=>{walls(p,-2,17,glass(0x5b6d74,0xd3d5d1,{w:4,m:.5,l:.2,solid:.5,fh:5.6}));mass(p,17,21,plain(0xe7e6e1,21),{roof:0xf0efeb,edge:.5});for(let v=-26;v<52;v+=13)slab(g,-24,51,v-.7,v+.7,21,.7,0xdcdcd7,13,'shell')}]]})

// Convention centre parking: an open deck beside the canal
site('bowl',3771,-170,g=>[[null,4,0xb7b2a6,p=>{let q=turned(p);walls(p,-2,1.1,plain(0xb7b2a6));lid(p,1.1,0x9f9b90,13);walls(inset(p,2.5),1.1,2.9,plain(0x23272a));walls(p,2.9,4.1,plain(0xc4bfb2));lid(p,3.4,0x77787a);lid(p,2.9,0x77766f,13,'shell',true);ribs(p,1.1,2.9,7,.5,.4,0xb7b2a6)}]])

// Customs House: a car park deck, a tall grey slab with a lower one beside it, and a hall with an arched roof between them
site('waterfront',4051,-131,g=>{let R=(...q)=>box4(g,...q),face=(solid=.42)=>glass(0x333c42,0x9aa19f,{w:1.7,m:.24,l:.08,solid,fh:3.5});return [
 [R(-90,104,-33,40),7.4,0xa9a69c,p=>{walls(p,-2,1,plain(0x9d998e));walls(inset(p,3),1,6,plain(0x25292b));walls(p,3.2,4.4,plain(0xb0aca0));walls(p,6.2,7.4,plain(0xb0aca0));lid(p,1,0x86837b,13);deck(p,3.2,4.4,0x8b887f);deck(p,6.2,undefined,0x8b887f);lid(p,6.7,0x82827f);ribs(p,1,6.4,8,.7,.7,0xb0aca0)
  for(let u=-80;u<100;u+=9)if(u<-30||u>62)for(let v of [-22,-4,14,30])if(hash(u,v)<.45){let [x,z]=g.at(u,v);box([0xd8d9d6,0x3a3f45,0x7f2d26,0x9fa5a9][Math.floor(hash(v,u)*4)],x,7.45,z,1.75,1.4,4.3,0,Math.atan2(F[0],F[1]))}}],
 [R(-26,-9,-26,34),63,0x9aa09f,p=>{walls(p,6.6,60,face());lid(p,60,0x9c9d98);rim(p,60,1.2,0x9aa19f);for(let v of [-26,33.2])slab(g,-26.6,-8.4,v-.4,v+1.2,6.6,54.4,0xa7a9a4,8,'shell');slab(g,-24,-11,-8,16,60,4,0x9ba19f,21,'shell')}],
 [R(36,54,-6,38),46,0xa3a6a2,p=>{walls(p,6.6,43,face(.38));lid(p,43,0x8d8a80);rim(p,43,1.1,0x9aa19f);slab(g,40,50,8,24,43,3,0xa7a9a4,21,'shell')}],
 [R(-9,36,-20,8),17,0xdedfda,p=>{walls(p,6.6,12.4,glass(0x3e4a50,0xb5b8b3,{w:2.4,m:.1,solid:.3,fh:5.8}));vault(g,-9,36,-20,8,12.4,5,0xe9e9e5,0x59646a,10,2)}]]})

// Civic Centre: the concrete block with its courtyards and round council chamber, and the thin slab that stands across Hertzog Boulevard
site('bowl',4063,586,g=>{let grey=glass(0x2c3234,0xb6ad9d,{w:2.4,m:.34,l:.1,solid:.4,fh:3.7});return [[null,25,0xb6ad9d,p=>{
 let R=(...q)=>box4(g,...q),body=R(-81,30,-56,41),holes=[]
 walls(p,-2,4.2,glass(0x23292b,0xa79f90,{w:4,m:.4,solid:.12,fh:4.2}));for(let e of edges(p))if(e.l>12)block(store('shell',...e.m),e.m[0]+e.n[0]*.5,e.m[1]+e.n[1]*.5,3.9,1.1,e.l+2,1.4,...e.n,C3(0xbdb4a3),8,.3)
 walls(p,4.2,22,grey);lid(p,22,0xc4bcab);bands(p,21,21,9,1.76,.9,0xbdb4a3);rim(p,22,.8,0xbdb4a3)
 // open courtyards, seen as dark wells with planting, and the ribbed cone over the chamber
 for(let [u,v] of [[-67,28],[-41,28],[4,28],[4,-15],[-67,-15],[-67,-39],[-41,-15],[4,-40]]){slab(g,u-7.4,u+7.4,v-7,v+7,22,1,0xbdb4a3,8,'shell');slab(g,u-5.8,u+5.8,v-5.4,v+5.4,22.4,.66,0x33402f,18,'shell')}
 drum(g,-19,4,19,22,24,plain(0xbdb4a3),{n:28,roof:0xaaa193,rise:4.5});drum(g,-19,4,4.2,25,27.5,glass(0x3c4a50,0xc9c2b2,{w:1,m:.1,fh:2.5}),{n:14,rise:1.4,roof:0x59625f})
 for(let i=0;i<28;i+=1){let a=i/28*2*Math.PI,[x,z]=g.at(-19+19*Math.cos(a),4+19*Math.sin(a)),[X,Z]=g.at(-19+4.2*Math.cos(a),4+4.2*Math.sin(a));beam(0xc6bead,x,24.1,z,X,27.6,Z,.35)}
 for(let u=-78;u<28;u+=13)slab(g,u-.6,u+.6,-57.2,-56,0,21,0xbdb4a3,8,'shell')
 // the start of the climb: an air duct that comes down on to the sunshade, with a pipe on it
 let h=grid(4104,603);slab(h,-112.7,-111.3,54.7,55.95,7.05,16.15,0x9a9d9c,21,'shell');for(let y of [10,13.5,17,20.5])slab(h,-112.76,-111.24,54.7,55.9,y,.1,0x7f8583,13);uprights(h)(-112,55.95,0,1,8.5,23.2)},false,true]]})
// where its bays of windows begin along v, and how wide they are, measured on the side that faces the freeway
const CIVIC={bays:[-42.5,-20.3,20.9,43.3,65.8,87.8],wide:17.3}
{let g=grid(4104,603);CITY.civic={at:v=>g.at(10.7,v),out:E,left:[CIVIC.bays[2],CIVIC.bays[4]],wide:CIVIC.wide,y0:48,y1:87.5}}
// The climb, from the street to the top of the lift tower at 102 m. All of it is on the side that faces the city: nothing
// may go in front of the murals.
//  1 the ticket kiosk, the roof of the bus shelter, the striped sunshade, and the pipe on the duct to the low roof
//  2 vents deep in the slot between the first two bays, up to the gallery at the machine floor
//  3 along the gallery through the doorways in the piers, over the missing piece by running along the wall, and a pipe
//  4 the stair tower's balcony, then the cleaners' rail across the next bay: a beam to balance on
//  5 the next slot, higher up, and out of it by a doorway on the left to a second, longer run along the glass
//  6 two pipes up the side of the stair tower. The rope down hangs on the side towards the freeway, clear of the murals
site('bowl',4104,603,g=>[[box4(g,-8.6,10.4,-55,119),99,0x8d8a82,p=>{
 let R=(...q)=>box4(g,...q),dark=glass(0x414d57,0x6e6a62,{w:1.24,m:.05,l:.16,solid:.2,fh:3.3}),PALE=0xc9c2b3
 // Hertzog Boulevard and the bus lanes run underneath between v = 28 and v = 92
 let low=[[-55,28],[92,119]];for(let [a,b] of low)walls(R(-7,8.8,a,b),-2,9,glass(0x2a3033,0xb2ab9c,{w:3,m:.3,solid:.2,fh:4.5}))
 lid(p,9,0x9d978a,8,'shell',true);for(let [a,b] of [[9,42.6],[48,94]])walls(p,a,b,dark);lid(p,94,0xbdb8ac);rim(p,94,1.2,PALE)
 // Each long side has six bays of windows between stone piers, with a dark floor of machines half way up. There is no glass
 // behind that: so close to the dark wall it would flicker from far away. The stair and lift towers fill the wide gaps.
 // Tutu and Mandela (city/murals.js) hang in the third and the fifth bay
 let bays=CIVIC.bays,W=CIVIC.wide,gaps=[-55.5,...bays.flatMap(v=>[v,v+W]),119.5]
 for(let s of [-1,1]){let side=(a,b,from,to,y,h,col,type=8)=>{let u=s<0?-8.6:10.4;slab(g,Math.min(u+s*from,u+s*to),Math.max(u+s*from,u+s*to),a,b,y,h,col,type,'shell')}
  for(let i=0;i<gaps.length;i+=2){let a=gaps[i],b=gaps[i+1],y=low.some(q=>b>q[0]&&a<q[1])?-1:9
   side(a,b,0,1.2,y,95.9-y,PALE);for(let [c,d] of b-a<8?[[a,a+1.3],[b-1.3,b]]:[[a,a+3.6],[b-3.6,b]]){
    // the doorways in the piers on the city side
    let holes=s<0?(c>-26&&c<0?[[42.6,2.4]]:c===38.2?[[60,2.4],[78,2.4]]:[]):[],from=y;for(let [h,k] of holes){side(c,d,1.2,2.2,from,h-from,PALE);from=h+k}side(c,d,1.2,2.2,from,96.6-from,PALE)}
   if(y<0){let u=s<0?-9.7:11.5;furniture.push([...g.at(u,a+1),...g.at(u,b-1),1,false])}}
  for(let v of bays){side(v,v+W,0,1.6,87.5,8.4,PALE);side(v,v+W,-.02,.2,42.6,5.4,0x2b2a27,21)}}
 for(let v of [-55.6,119])slab(g,-8.66,10.46,v-.6,v+.6,8.95,88.05,PALE,8,'shell')
 for(let v=-48;v<115;v+=17.3)slab(g,-6,8,v,v+9,94,2.6,0xc4beb1,21,'shell');slab(g,10.4,16,4,17,-1,103,PALE,8,'shell');slab(g,-13.5,-8.6,3,22,-1,101,PALE,8,'shell');slab(g,-6,12,2,19,94,8,PALE,8,'shell')
 for(let [u,a,b] of [[14,6,15],[-11.5,5,20]])furniture.push([...g.at(u,a),...g.at(u,b),2,false])
 // what the climb needs, all on the side towards the city
 let upright=uprights(g),S_=(...q)=>slab(g,...q,'shell'),W0=-8.6,PIER=-9.8,GALLERY=42.6,BALCONY=60,HIGH=78,STEEL=0x7f8583
 let vent=(v,y)=>{S_(PIER-.26,PIER,v-.7,v+.7,y-.1,.1,0x9d968a,8);S_(PIER-.03,PIER,v-.58,v+.58,y+.12,.95,0x3a3835,13);for(let i=0;i<5;i++)slab(g,PIER-.045,PIER,v-.56,v+.56,y+.2+i*.18,.05,0x6d6a64)}
 let shelf=(a,b,y,out=2.2)=>S_(W0-out,W0,a,b,y-.3,.3,PALE,8)
 let bars=(u0,u1,v0,v1,y)=>{let along=u1-u0>v1-v0,l=along?u1-u0:v1-v0;S_(u0,u1,v0,v1,y+1.05,.05,STEEL,13);for(let k=0;k<=Math.floor(l/2.4);k++){let q=k*l/Math.floor(l/2.4);along?S_(u0+q-.03,u0+q+.03,v0,v1,y,1.05,STEEL,13):S_(u0,u1,v0+q-.03,v0+q+.03,y,1.05,STEEL,13)}}
 // the first slot: vents, a pipe, and a pipe in the bay before it that leads nowhere
 for(let y of [25.2,28.6,32])vent(-23.2,y);upright(PIER,-21.95,-1,0,33.5,42.1);upright(W0,-30,-1,0,42.6,55)
 // the gallery, with a piece missing
 shelf(-42.5,-22.35,GALLERY);S_(PIER-1,PIER,-22.35,-21.6,GALLERY-.3,.3,PALE,8)
 shelf(-21.6,-13.8,GALLERY);shelf(-7.4,3,GALLERY)
 upright(PIER,1.1,-1,0,GALLERY,62.2)
 // the balcony round the stair tower
 S_(-14.9,-13.5,2,23.2,BALCONY-.25,.25,PALE,8);S_(-13.5,-10.9,2,3,BALCONY-.25,.25,PALE,8);S_(-13.5,-10.2,22,23.2,BALCONY-.25,.25,PALE,8)
 bars(-14.9,-14.85,2,23.2,BALCONY);S_(-13.56,-13.5,11.4,12.6,BALCONY,2.1,0x4a5358,13)
 // the cleaners' rail across the third bay
 S_(-10.75,-10.45,23.2,38.2,BALCONY-.3,.3,0xa7a59c,13)
 // the second slot
 S_(PIER-1,PIER,39.5,42,BALCONY-.3,.3,PALE,8);for(let y of [63.3,66.7])vent(40.3,y);upright(PIER,41.4,-1,0,67.6,77.5)
 S_(PIER-1,PIER,39.5,42,HIGH-.3,.3,PALE,8);shelf(33.4,38.2,HIGH);shelf(22,25.4,HIGH)
 // up the side of the stair tower, with a change of pipe
 upright(-10,22,0,1,HIGH,86.8);upright(-11.6,22,0,1,85,100.2)
 if(!site.civic){site.civic=true;let h=grid(4104,603)
  resting(h,[[-112,52,22],[-20,-23,22],[-9.8,-25,GALLERY],[-9.8,-5,GALLERY],[-14.2,12,BALCONY],[-10.3,40.6,BALCONY],[-9.8,36,HIGH],[-9.8,23.6,HIGH],[-11,12,100],[3,10,102,()=>wayDown(h,16.2,10.5,1,0,103.2)]])}
},true,true],
 // the two ends that reach the ground, with the open passage between them
 ...[[-55,28],[92,119]].map(([a,b])=>[box4(g,-7,8.8,a,b),9,0x8d8a82,()=>{},false,true])])

// Artscape: blank stone boxes round two tall fly towers, on a paved square
site('bowl',4190,428,g=>{let stone=0xb39a83,dark=0x8f7c69,W=plain(stone);return [[null,13,stone,p=>{
 let R=(...q)=>box4(g,...q);walls(p,-2,4.6,glass(0x2b3134,0x8f7c69,{w:3.4,m:.24,solid:.1,fh:4.6}));walls(p,4.6,12,W);lid(p,12,0xa9a59b);rim(p,12,1,dark);bands(p,4.3,4.3,9,.9,1.3,dark);ribs(p,4.6,12,7,.35,.2,dark,10)
 for(let [u0,u1,v0,v1,h] of [[-55,-20,20,66,24],[-46,-29,28,50,31],[2,46,-22,30,23],[14,38,-14,18,33],[-14,2,-20,10,16]]){mass(R(u0,u1,v0,v1),12,h,W,{roof:0xb1ada3,edge:.8,rimCol:dark});ribs(R(u0,u1,v0,v1),12,h,8,.4,.25,dark)}
 for(let [u,v] of [[-49,58],[-27,58],[6,-18],[6,24],[42,24]])for(let k=0;k<3;k++)slab(g,u-4,u+4,v-2.8+k*2,v-1.2+k*2,24+.25,.12,0x20283a,15,'shell')
 for(let u of [20,34,48])slab(g,u-5,u+5,36,39.5,12.2,.15,0x20283a,15,'shell')
 sign(g,-21,-4,8.4,15,2.2,[-1,0],'ARTSCAPE','#f0e8da')
 slab(g,-31,-20.7,-20,12,4.4,.4,dark,8);for(let v of [-19,-8,2,11])post(g,-30.4,v,0,4.4,.45,0xa08c78)}]]})
site('bowl',4122,513,()=>[]) // the bus station is open: see below
site('bowl',4127,517,()=>[])
site('bowl',4595,512,()=>[]) // cleared since the map was drawn: a building site now
site('bowl',4254,310,g=>[[null,9,0xe9e7de,p=>{let cloth=0xefeee8;walls(p,-1,3,plain(0xd9d6cb,21));let [u0,u1]=[-15,15];vault(g,-13,13,-29,29,3,8.5,cloth,0xb8433a,12);sign(g,0,-29.8,7,10,1.6,[0,-1],'CIRCUS','#ffffff')}]])

// Heerengracht Towers: two dark slabs with pale bands, the one away from the Heerengracht twice as high, and a lower block between them
site('bowl',3897,431,g=>{let R=(...q)=>box4(g,...q),look=glass(0x20282d,0xcfd2d0,{w:1.5,m:.03,l:.05,solid:.27,fh:3.55});return [
 [R(-60,-32,-26,37),42,0x5b6164,p=>{tower(p,{h:41.5,look,roof:0xe3e3df,edge:1.4,rimCol:0xd6d8d5,plantK:.36});sign(g,-60.3,8,37,14,3,[-1,0],'THE TOWERS','#ffffff')}],
 [R(-32,32,-20,34),36,0x4d5356,p=>{lobby(p,5,glass(0x2a3236,0x585d5f,{w:2.6,m:.06,fh:5}));mass(p,5,35.5,glass(0x262d31,0x7b8183,{w:3,m:.5,l:.3,solid:.35,fh:3.4}),{roof:0xb9895a,edge:1.1,rimCol:0x8d9293});slab(g,-20,-8,-14,-4,35.5,2.6,0xc7c8c4,21,'shell');slab(g,4,14,10,24,35.5,2.2,0xb7b9b5,21,'shell')}],
 [R(32,60,-27,35),85,0x5b6164,p=>{tower(p,{h:84,look,roof:0xe3e3df,edge:1.6,rimCol:0xd6d8d5,plantK:.4});sign(g,31.7,18,79,7,5,[-1,0],['THE','TOWERS'],'#ffffff');sign(g,46,35.3,79,16,3.4,[0,1],'THE TOWERS','#ffffff')}]]})

style(3823,484,()=>({h:55,look:glass(0x32383a,0xb5a88e,{w:1.75,m:.33,l:.08,solid:.36,fh:3.4}),foot:6,rib:{every:7,w:.9,d:.8,col:0xc2b59b},draw(p,g){let R=(...q)=>box4(g,...q);mass(R(-32,32,-15,16),55,60,glass(0x3a3f40,0xb5a88e,{w:3,m:.5,solid:.4,fh:5}),{roof:0xb1a893});for(let u of [-24,-8,8,24])slab(g,u-3,u+3,-10,11,60,3,0xb5a88e,8,'shell')},plantK:0}))
// Media24: a grey tower with white branches climbing over its lower half, and a blank slab beside it
style(4047,226,()=>({h:88,look:glass(0x39434a,0x80878b,{w:1.4,m:.22,l:.06,solid:.18,fh:3.5}),foot:7,plantK:.3,draw(p,g){
 slab(g,-9,7,12,27.5,0,96,0x868c8f,8,'shell');slab(g,-2.4,7.4,-19.4,-10,0,92,0x8b9194,8,'shell')
 for(let [u0,u1,v,k] of [[-37,-9,-7.35,-1],[13,32,-7.35,-1],[-37,-8,13,1],[7,32,12.4,1]]){let n=Math.max(2,Math.round((u1-u0)/5)),w=(u1-u0)/n,at=(u,y)=>[...g.at(u,v),y];for(let i=0;i<n;i++){let u=u0+(i+.5)*w,arm=(a,ya,b,yb,t)=>{let p=at(a,ya),q=at(b,yb);beam(0xeeeeea,p[0],p[2],p[1],q[0],q[2],q[1],t)}
   arm(u,0,u,13,.8);arm(u,13,u-w*.5,25,.6);arm(u,13,u+w*.5,25,.6);arm(u,18,u,34,.5);for(let s of [-1,1]){arm(u+s*w*.5,25,u+s*w*.18,39,.45);arm(u+s*w*.18,39,u+s*w*.4,50,.35)}}}}}))
style(4058,321,()=>({h:39,look:glass(0x333b40,0x9ea2a0,{w:1.6,m:.09,l:.06,solid:.42,fh:3.4}),foot:5,ledge:{every:3.4,h:.35,out:.4,col:0xa9adaa},plantK:.45}))
style(3986,279,()=>({h:37,shape:[[3990,242],[3947,292],[3981,321],[4024,272]],look:glass(0x353a3b,0xcbbf9f,{w:2.2,m:.32,l:.08,solid:.3,fh:3.5}),foot:5.5,roof:0xb9b6ab,plantK:0,draw(p,g){for(let k=0;k<4;k++)slab(g,-9+k*4.2,-5.4+k*4.2,-8,24,37.3,.14,0x20283a,15,'shell');slab(g,-6,8,-24,-13,37,3.4,0xd9d8d1,8,'shell')}}))
// The Absa tower (Foreshore Place): four storeys of shops and parking with a paved terrace on top, and 29 storeys of bronze glass.
// It is a climb that has to be worked out, so it gets no drainpipes of its own accord (route). From the street:
//  1 a short pipe on the Riebeek side to the second parking deck, and along inside it to a pipe that is reached over the wall
//  2 from the terrace a broken pipe, then vent sills to the side of it, up to the open storey with the machines
//  3 round that storey, under a duct or hanging past a cage, to the rope below the window cleaners' cradle on the far side
//  4 vent sills and a cable pipe from the cradle to the platform with the aircons, and a jump to the next pipe
//  5 the walkway under the sign, the sign's own frame, the floodlights, and the upper half of a ladder
// Whoever stands on the roof finds a rope there that then hangs down the Adderley Street end (dropRope), as the way down.
// Sills stand at the floor lines, FH apart, just within the reach of a spring (3.55 m).
site('bowl',3627,493,g=>{
 const FH=3.4,at=k=>14+k*FH,[U0,U1,V0,V1]=[-37,19,0,16],ROOF=115.6,TOP=117,OPEN=at(5),CRADLE=58.9,AC=88.3,WALK=106
 const T_=box4(g,U0,U1,V0,V1),BRONZE=0x37322f,DARK=0x1b1a1b,STEEL=0x8f9496,CABLE=0x2b2d2f
 const upright=uprights(g)
 const S_=(...q)=>slab(g,...q,'shell') // u0,u1,v0,v1,y,h,colour,type
 // a louvred vent with a sill, on the terrace side (-1) or the harbour side (1)
 const vent=(u,k,side)=>{let v=side<0?V0:V1,y=at(k),a=side<0?v-.26:v,b=side<0?v:v+.26
  S_(u-.75,u+.75,a,b,y-.1,.1,0x6f675f,13);S_(u-.62,u+.62,side<0?v-.03:v,side<0?v:v+.03,y+.12,.95,0x45403c,13);for(let i=0;i<5;i++)slab(g,u-.6,u+.6,side<0?v-.045:v,side<0?v:v+.045,y+.2+i*.18,.05,0x7b736b)}
 const inside_=(p,y0,y1,col)=>{for(let e of edges(p))panel(store('shell',...e.m),...e.m,y0,y1,e.l,-e.n[0],-e.n[1],C3(col),NOWIN,[8,.3,0,0],3)}
 const parapet=(p,y0,y1,col)=>{let q=turned(p),i=inset(p,.2);walls(p,y0,y1,plain(col));inside_(i,y0,y1,col)
  q.forEach((a,k)=>{let b=q[(k+1)%q.length],c=i[(k+1)%q.length],d=i[k],Q=[a,b,c,d],s=store('shell',...a);if((b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])<0)Q.reverse();quad(s,Q.map(([x,z])=>[x,y1,z]),[0,1,0],C3(col),Q.map(([x,z])=>[x,z]),NOWIN,[8,.3,0,0])})}
 return [
 [null,14,0x77716a,p=>{
  walls(p,-2,4.5,SHOP(0x6e675f,4.5))
  for(let k=0;k<3;k++){let y=4.5+k*3.1;parapet(p,y,y+1.2,0x7d776f);lid(p,y,0x6a655e,8,'shell',true);lid(p,y+.3,0x77736c,8);walls(inset(p,1.7),y+.3,y+3.1,plain(0x2b2e30))}
  parapet(p,13.8,15,0x7d776f);lid(p,13.8,0x6a655e,8,'shell',true);lid(p,13.9,0x94705a,20)
  let front=edges(p).filter(e=>e.l>30&&e.n[0]*F[0]+e.n[1]*F[1]<-.9)[0],[,va]=g.back(...front.a),[,vb]=g.back(...front.b),[ua]=g.back(...front.a),[ub]=g.back(...front.b),wall=u=>va+(vb-va)*(u-ua)/(ub-ua)
  for(let u=-33;u<17;u+=8)S_(u-.3,u+.3,wall(u)-.25,wall(u),4.5,9.5,0x6f6961,8)
  upright(-30.5,wall(-30.5),0,-1,-.1,7.9);upright(-11,wall(-11),0,-1,7.4,14.7,{free:true})
  // in the second deck: a duct to duck under
  S_(-20.6,-19.4,wall(-20)+.2,wall(-20)+1.75,8.95,1.75,0x9a9d9c,21)
  // the terrace: benches, planters and the curved end of the car ramp
  for(let u of [-22,-4,7]){S_(u-1.6,u+1.6,-14.8,-13.7,13.9,.55,0x6b5c50,8);S_(u-1.45,u+1.45,-14.65,-13.85,14.4,.5,0x48602f,18)}
  for(let u of [-14,2])S_(u-1,u+1,-9.3,-8.8,14.25,.12,0x8a6a4c,15),S_(u-.9,u-.7,-9.25,-8.85,13.9,.36,0x55595a,13),S_(u+.7,u+.9,-9.25,-8.85,13.9,.36,0x55595a,13)
  drum(g,-29,-13.5,4,13.8,16.2,plain(0xb9b2a4),{n:16,roof:0xa9a59b})},false,true],
 [T_,TOP,0x2a2827,p=>{
  let look=glass(0x2a2420,BRONZE,{w:1.4,m:.1,l:.07,solid:.4,fh:FH}),core=inset(p,1.5)
  walls(p,-2,OPEN,look,{base:14-5*FH});walls(p,at(6),at(29),look,{base:at(6)});walls(p,at(29),ROOF-.1,plain(0x24211f,13))
  // the open storey
  lid(p,OPEN,0x8a8883,8);walls(core,OPEN,at(6),{...plain(0x4a4540,21)});lid(p,at(6),0x3a3633,8,'shell',true)
  for(let u=U0+.15;u<=U1;u+=7.96)for(let v of [V0+.15,V1-.15])S_(Math.min(u-.15,U1-.3),Math.min(u+.15,U1),v-.15,v+.15,OPEN,FH,0x37322f,8)
  S_(-31,-29.8,V0+.02,V0+1.5,OPEN+.98,FH-.98,0xa3a5a3,21) // the duct
  S_(6,8.4,V0+.36,V0+1.5,OPEN,FH,0x5b6063,21);for(let i=0;i<9;i++)S_(6.1+i*.27,6.16+i*.27,V0+.32,V0+.36,OPEN+.1,FH-.2,0xb5b8b6,13) // the cage
  for(let [u,v] of [[-24,V1],[-10,V1],[-6,V0]])S_(u-1,u+1,v===V0?V0+.95:V1-1.5,v===V0?V0+1.5:V1-.95,OPEN,1.5,0x9da3a2,21)
  // roof: pale, a grid of raised beams, four cooling fans at the end, a lift room and the mast in the middle
  lid(p,ROOF,0xd0cec6,8);parapet(p,ROOF-.1,TOP,0x2b2826)
  for(let v of [4.2,8,11.8])S_(U0+.6,U1-.6,v-.1,v+.1,ROOF,.22,0xb9b6ad,8);for(let u=-30;u<16;u+=9)S_(u-.1,u+.1,V0+.5,V1-.5,ROOF,.2,0xb9b6ad,8)
  for(let [u,v] of [[-34,3],[-31.4,3],[-34,6],[-31.4,6]]){drum(g,u,v,1.05,ROOF,ROOF+1.1,plain(0xc3c6c4,21),{n:14,roof:0x2c3032})}
  S_(-10.5,-6,5.6,10.4,ROOF,2.7,0xc9c7bf,8);let deck=ROOF+9.4;S_(-8.32,-8.18,7.93,8.07,ROOF+2.7,11,0xd8d9d6,13)
  for(let [u0,u1,v0,v1] of [[-9.1,-8.32,7.3,8.7],[-8.18,-7.4,7.3,8.7]])S_(u0,u1,v0,v1,deck-.12,.12,0x9ea3a4,13)
  upright(-8.25,8.07,0,1,ROOF+2.7,deck+.2,{off:.04,drawn:true})
  for(let h of [3.4,5.2])S_(-9.3,-7.2,7.97,8.03,ROOF+2.7+h,.06,0xb9bcba,13)
  // terrace side: a pipe that has lost its upper half, one that leads nowhere, and vents
  upright(-12,V0,0,-1,13.9,23.7);upright(8,V0,0,-1,13.9,20.8)
  for(let [u,k] of [[-14.4,3],[-17,3],[-17,4],[-9.4,3],[-9.4,4],[10.6,2]])vent(u,k,-1)
  // harbour side: the cradle on its two cables, a machine on the roof that holds it, and a safety rope left hanging
  let c0=2.2,c1=5.2,va=V1+.3,vb=V1+1.15
  S_(c0,c1,va,vb,CRADLE-.1,.1,0xb7bab8,21);S_(c0,c1,vb-.05,vb,CRADLE,1.1,0xd2a13a,13);S_(c0,c1,va,va+.05,CRADLE,.5,0xd2a13a,13);for(let u of [c0,c1-.05])S_(u,u+.05,va,vb,CRADLE,1.1,0xd2a13a,13)
  S_(c0+.15,c0+.45,vb-.4,vb-.1,CRADLE,.32,0x3f6f9a,13)
  for(let u of [c0+.05,c1-.05]){let [x,z]=g.at(u,V1+1.1);S_(u-.08,u+.08,V1-2.6,V1+1.2,TOP+.5,.16,0xd2a13a,13);strut(CABLE,x,CRADLE+1.1,z,x,TOP+.5,z,.03)}
  S_(c0-.2,c1+.2,V1-3.6,V1-2.3,ROOF+.2,1.75,0xd2a13a,21)
  upright(c1+.42,V1+.55,1,0,OPEN-.8,CRADLE+1.25,{off:0,free:true,rope:true,col:C3(0xc96a2b)})
  for(let [u,k] of [[3.7,14],[3.7,15],[3.7,16],[1.1,15],[1.1,16],[-3.9,20],[-3.9,21],[-11.2,27],[7,19],[9.6,19],[9.6,20]])vent(u,k,1)
  upright(-1.5,V1,0,1,67.6,81.5);upright(-8.8,V1,0,1,89,105);upright(12.2,V1,0,1,79,94)
  // the platform with the aircons
  S_(-6.4,-2.2,V1,V1+1.3,AC-.12,.12,0x7f8583,21);for(let u of [-6.2,-2.5])S_(u-.05,u+.05,V1,V1+1.2,AC-.24,.12,0x55595a,13);for(let u of [-3.1,-4.3])S_(u-.45,u+.45,V1+.08,V1+.45,AC,.85,0xdfe0dc,13)
  // the walkway, the sign, two floodlights and half a ladder
  S_(-28.6,-12.9,V1,V1+.95,WALK-.1,.1,0x7f8583,21);for(let u=-28.55;u<-16;u+=2.5)S_(u-.03,u+.03,V1+.88,V1+.94,WALK,1.05,0x9ea3a4,13);S_(-28.6,-16,V1+.88,V1+.94,WALK+1.05,.05,0x9ea3a4,13)
  S_(-26.4,-20,V1,V1+.08,108.9,6.4,0x5a201e,13);S_(-26.5,-19.9,V1,V1+.26,108.8,.1,0x8f9496,13)
  sign(g,-23.2,V1+.1,112.1,6.4,6.4,[0,1],'CBD','#ffffff','#a52a2a')
  for(let y of [109.7,113.1]){S_(-18.95,-18.25,V1,V1+.26,y-.1,.1,0x55595a,13);S_(-18.8,-18.4,V1+.02,V1+.12,y+.25,.3,0xe9e6d8,13)}
  for(let u of [-16.42,-15.98])S_(u-.02,u+.02,V1+.1,V1+.15,113.4,3.6,0xc9ccca,13);for(let y=113.6;y<117;y+=.3)S_(-16.4,-16,V1+.11,V1+.14,y,.03,0xc9ccca,13)
  upright(-16.2,V1,0,1,113.4,117,{drawn:true,off:.13,ladder:{y:113.615,step:.3,n:12,w:.22}})
  // the other sign, towards the Waterfront
  S_(U0-.2,U0,4.8,11.2,108.9,6.4,0x5a201e,13);sign(g,U0-.22,8,112.1,6.4,6.4,[-1,0],'CBD','#ffffff','#a52a2a')
  // the coil of rope and the eye it is tied to
  drum(g,U1-1.1,9.2,.42,ROOF,ROOF+.3,plain(0xc96a2b),{n:12,roof:0xa9551f});S_(U1-.35,U1-.05,7.9,8.1,TOP,.35,0x9ea3a4,13)
  if(!site.absa){site.absa=true;let dropRope=()=>wayDown(g,U1+.2,8,1,0,TOP+1.2)
   resting(g,[[-9,-3,13.9],[-17,V0+.6,OPEN],[-9,V1-.6,OPEN],[c1-1.5,V1+.72,CRADLE],[-5.6,V1+.7,AC],[-15,V1+.5,WALK],[-16,V1-1.5,ROOF,dropRope]])}},false,true]]})
style(3554,326,()=>({h:110,look:glass(0x2a2724,0x7d6a52,{w:1.7,m:.07,l:.06,solid:.42,fh:3.45}),foot:7,curved:true,roof:0xc3c5c4,rimCol:0x8a765c,plantK:0,ledge:{every:3.45,h:.8,out:.7,col:0x8a765c},draw(p,g){
 let q=[[-7,-7],[7,-7],[7,7],[-7,7]].map(([a,b])=>g.at(a*.707-b*.707,a*.707+b*.707));mass(q,110,121,plain(0x9a8768),{roof:0x9a8c74,edge:.8});for(let [a,b] of [[1,1],[-1,1],[1,-1],[-1,-1]])sign(g,a*5.05,b*5.05,115.8,6,6,[a*.707,b*.707],'1','#ffffff','#2b4a8a')}}))
site('bowl',3514,272,g=>[[null,15,0xe2e0d8,p=>{walls(p,-2,4.8,SHOP(0xd9d6cc,4.8));mass(p,4.8,14.5,glass(0x394247,0xdedbd1,{w:3,m:.5,l:.1,solid:.38,fh:3.2}),{roof:0xe0ded6})}],
 [box4(g,-24,14,-28,16),74,0xd5d3cb,p=>{mass(p,14.5,72,glass(0x323a3f,0xdedbd1,{w:2.7,m:.3,l:.1,solid:.36,fh:3.2}),{roof:0xe4e3dd,edge:1.2});ribs(p,14.5,73,5.4,.5,.6,0xdedbd1);slab(g,-12,2,-14,4,72,8,0xbfc6c8,8,'shell');slab(g,-12.2,-11.9,-9,-1,73,6,0x2f8f63,13)}]])
site('bowl',3576,425,g=>[[null,9.5,0xe2e0da,p=>{walls(p,-2,4.4,SHOP(0xe0ddd5,4.4));mass(p,4.4,9.5,glass(0x363d40,0xe0ddd5,{w:4,m:.4,solid:.25,fh:5.1}),{roof:0xc9c7bf});ribs(p,0,9.5,8,.8,.6,0xe6e3db)}],
 [box4(g,-27,27,-22,8),66,0xdad7cf,p=>{let look=glass(0x39393b,0xe4e1d9,{w:2.7,m:.36,l:.1,solid:.38,fh:3.3});mass(p,9.5,64,look,{roof:0xdedcd4,rimCol:0x8d3a3c});ribs(p,60.8,65,5.4,2.4,.2,0x8d3a3c);slab(g,-14,12,-16,2,64,5,0xe4e1d9,8,'shell')}]])
// The Box: 29 storeys of pale concrete, solid at the corners, with deep level ledges over dark strips of window between them
style(3510,475,()=>({h:118,look:plain(0xb9aa8f),foot:0,rimCol:0xb9aa8f,plantK:.5,plantCol:0xb3a489,paint:0x9a8d77,draw(p,g){let STONE=0xbcad92,side=glass(0x1d2021,0x6d6455,{w:1.5,m:.05,l:.04,solid:.3,fh:3.4})
 for(let e of edges(p)){let x=e.m[0]+e.n[0]*.06,z=e.m[1]+e.n[1]*.06,l=e.l-7.6,s=store('shell',x,z)
  panel(s,x,z,17,112.6,l,...e.n,C3(side.c),side.win,[side.type,seed(),side.b,0],side.fh,0,l,17)
  for(let y=17;y<113;y+=3.4)block(s,x+e.n[0]*.4,z+e.n[1]*.4,y,1.25,l,.95,...e.n,C3(STONE),8,.3)
  let q=glass(0x15181a,0x3a3a38,{w:1.6,m:.09,fh:9});panel(s,x,z,.02,9,l,...e.n,C3(q.c),q.win,[q.type,seed(),q.b,0],9,0,l,0)
  block(store('trim',x,z),x+e.n[0]*.8,z+e.n[1]*.8,4.4,.4,l,1.7,...e.n,C3(0x2e2f2f),13)}
 sign(g,-.7,-19.8,13,17,3.2,[0,-1],'THE BOX','#ece6d8');sign(g,.4,20.2,13,17,3.2,[0,1],'THE BOX','#ece6d8')}}))
// 5 Adderley Street fills its block from the Art Deco building to Waterkant Street; the tables have only the back of it. A cream
// frame over pink walls, two pink storeys set back on top, and a pink tower beside the Art Deco block
style(3552,552,()=>{let g=grid(3552,552),CREAM=0xe2d5b9,PINK=0xcf9d90,block=shapeOf(g,[[46.6,27.4],[-11.2,27.2],[-12.1,-16.2],[41,-17],[46.6,-11.5]]);return {h:36.6,shape:block,paint:0xd3b8a2,only(p){
 let step=inset(p,1.3),shops=SHOP(0x4a4642,4.6)
 lobby(p,4.6,shops);bands(p,4.4,4.4,9,.7,1.3,CREAM)
 walls(p,4.6,11,windows(CREAM,{w:3.6,share:.5,sill:.5,head:2.7,fh:3.2}));bands(p,10.8,10.8,9,.6,.7,CREAM)
 walls(p,11,28.4,windows(PINK,{type:2,w:3.6,share:.86,sill:1,head:2.65,fh:2.9}));ribs(p,11,28.4,3.6,1,.4,CREAM);bands(p,28,28,9,.8,.7,CREAM);lid(p,28.5,0xa9a79f)
 mass(step,28.5,34,windows(PINK,{w:3.6,share:.6,sill:.8,head:2.3,fh:2.75}),{rimCol:PINK,roof:0x62806c})
 mass(box4(g,26,47.2,15,27.6),4.6,36.6,windows(PINK,{w:3.7,share:.42,sill:.9,head:2.4,fh:3.2}),{rimCol:PINK});slab(g,45.6,47.9,14.2,15.8,4.6,33,CREAM,8,'shell')
 for(let [a,b] of [[4,14],[20,30]])slab(g,a,b,-2,14,34,3,0xe3e3df,8,'shell');sign(g,45.6,3,36.4,15,3,[1,0],'5 ADDERLEY','#d9d9d4')}}})
// The Art Deco block beside it: cream piers from the canopy to a stepped skyline, narrow windows in the grooves between them
style(3592,533,()=>{let CREAM=0xece6d6;return {h:38,look:windows(CREAM,{w:2.1,share:.46,sill:.55,head:2.75,fh:3.3}),base:SHOP(0x6d6860),rib:{every:4.2,w:.95,d:.55,over:2.1,col:0xf2eddf},rimCol:CREAM,plantK:0,draw(p,g){let R=(...q)=>box4(g,...q)
 for(let e of edges(p)){let n=e.l>40?4:2;for(let i=0;i<=n;i++){let s=Math.min(e.l-2.2,Math.max(2.2,e.l*i/n)),x=e.a[0]+e.t[0]*s,z=e.a[1]+e.t[1]*s;for(let [w,d,y] of [[4.2,.8,39.6],[2.6,1.05,41],[1.1,1.3,42.2]])block(store('shell',x,z),x+e.n[0]*(d/2-.3),z+e.n[1]*(d/2-.3),y>42?28:37,y-(y>42?28:37),w,d+.6,...e.n,C3(0xf2eddf),8,.3,false)}}
 bands(p,4.3,4.3,9,.6,1.8,0xd9d3c4);mass(R(-22,22,-8,8),38,41,plain(CREAM));mass(R(12,20,-5,5),41,44,plain(0xd9d3c4),{edge:.4})}}})
style(3519,376,()=>({h:36,look:glass(0x231f1d,0x6b5747,{w:2.6,m:.5,l:.12,solid:.42,fh:3.4}),roof:0x5e4c40,rimCol:0x6b5747,plantCol:0x6b5747}))
style(3482,438,()=>({h:62,look:glass(0x2f2b2c,0xb58a74,{w:2.1,m:.36,l:.1,solid:.36,fh:3.4}),roof:0xa87f6b,plantCol:0xb58a74}))
style(3634,265,()=>({h:62,look:glass(0x3b2e25,0xbfa47c,{w:1.7,m:.36,l:.08,solid:.34,fh:3.4}),foot:5,roof:0xcfd0cb,rimCol:0xc9a474,rib:{every:6.8,w:.8,d:.5,col:0xcaa576},plantCol:0xd9d9d4,draw(p,g){sign(g,0,19.2,58.6,11,2.6,[.03,1],'REVENUE','#ffffff','#2a3f7a')}}))
style(3657,214,()=>({h:77,look:glass(0x2b333a,0x59636a,{w:1.5,m:.05,l:.08,solid:.14,fh:3.6}),foot:5,roof:0x9da3a5,draw(p,g){slab(g,-9,13,15.9,17.4,8,58,0xdfe1df,13,'shell');slab(g,-9,9,15.9,17.4,66,6,0xdfe1df,13,'shell');for(let k=0;k<17;k++)slab(g,-9.1,13.1,17.4,17.5,9.6+k*3.4,.9,0x4c565c,13,'shell')}}))
style(3678,190,()=>({h:33,look:glass(0x39444b,0xa9b0b2,{w:1.6,m:.05,l:.06,solid:.34,fh:3.4}),foot:4.6,curved:true,roof:0xb57a4c,rimCol:0xb4babb,plantCol:0xc9b79c,ledge:{every:3.4,h:.3,out:.45,col:0xb4babb}}))
style(3576,210,()=>({h:48,look:windows(0xe5e0d0,{type:2,w:3.4,share:.66,sill:.3,head:2.5,fh:3.1}),foot:5,base:SHOP(0xcfcabd,5),curved:true,roof:0xcfd2d2,rimCol:0xe9e5d8,ledge:{every:3.1,h:.28,out:.7,col:0xefebdf},plantCol:0xb8c4ca}))
style(3757,198,()=>({h:52,look:glass(0x353d42,0xd6d5cc,{w:2.4,m:.42,l:.1,solid:.36,fh:3.5}),foot:6,rib:{every:9.7,w:1.1,d:.6,col:0xdfded6},plantK:0,draw(p,g){for(let u of [-9.5,9.5])hip(g,u-8,u+8,-9,9,53,6.5,0xe6e6df,13);slab(g,-3,3,12.6,13.2,2,50,0xdfded6,8,'shell')}}))
style(3767,271,()=>({h:33,look:windows(0xd9cbb0,{w:2.6,share:.62,fh:3.1}),base:SHOP(),ledge:{every:6.2,h:.3,out:.25}}))
style(3714,271,()=>({h:31,look:windows(0xddd4c2,{w:2.4,share:.6,fh:3.1}),base:SHOP()}))
style(3741,330,()=>({h:33,look:glass(0x3a4347,0x9fa3a2,{w:1.8,m:.12,solid:.38,fh:3.3}),base:SHOP()}))
style(3705,336,()=>({h:32,look:windows(0xc79f74,{w:2.2,share:.56,fh:3.1,brick:1}),base:SHOP(0xb9a68c),roof:0xb9b6ad}))
style(3764,305,()=>({h:33,look:windows(0xd8cfbd,{w:2.7,share:.6,fh:3.1}),base:SHOP()}))
style(3667,403,()=>({h:51,look:glass(0x3a3a36,0xc4b494,{w:2.1,m:.34,l:.1,solid:.36,fh:3.3}),foot:5,base:SHOP(0xbcae92,5),rib:{every:6.3,w:.7,d:.35,col:0xcdbe9f},plantCol:0xc4b494}))
// black glass along the sides, and stone ends with upright fins
style(3664,447,()=>{let BLACK=0x2b2d2f,STONE=0xcbbc9f;return {h:39,shops:false,look:glass(0x24292d,0x3a3b3c,{w:2,m:.1,l:.08,solid:.28,fh:3.4}),base:SHOP(0xbdb096),rib:{every:2,w:.28,d:.55,col:BLACK},rimCol:BLACK,draw(p,g){
 for(let q of [box4(g,18,24.9,-12.5,6.1),box4(g,-35.4,-28,-12.5,7.3)]){walls(q,-2,4.6,SHOP(0xbdb096));mass(q,4.6,40,windows(STONE,{w:2.3,share:.5,sill:.35,head:2.8,fh:3.4}),{rimCol:STONE});ribs(q,4.6,36.4,2.3,.55,.5,0xd6c8ac);bands(q,4.4,4.4,9,.5,1.5,0xc2b59a)}}}})
style(3889,166,()=>({h:36,shops:false,look:glass(0x14181b,0x2a2f33,{w:1.5,m:.03,l:.06,solid:.2,fh:3.6}),foot:5,base:glass(0x23292c,0x8f2f2b,{w:3,m:.05,l:.3,fh:5}),roof:0x9c9c98,plantK:.8,plantH:3,plantCol:0x8b8f90,draw(p,g){let P=[[-14.6,30],[14.6,30],[14.6,34],[-14.6,34]].map(q=>g.at(...q));mass(P,0,41,plain(0xe9e9e5),{edge:.4});slab(g,-16.6,-15.6,-46,46,5,.7,0xb83730,13,'shell');slab(g,-15,15,-47.4,-46,5,28,0xe3e3df,8,'shell')}}))
style(3826,127,()=>({h:38,look:glass(0x2c3337,0x8d9395,{w:3.1,m:.3,l:.14,solid:.24,fh:3.6}),foot:5,roof:0xdededa,rimCol:0xe3e3df,plantK:.62,plantH:3,plantCol:0x7b8184}))
style(3776,87,()=>({h:31,look:glass(0x211f1e,0x5f544a,{w:3,m:.62,l:.2,solid:.4,fh:3.5}),foot:5,roof:0x7d838a,rimCol:0x5f544a}))
style(3819,194,()=>({h:33,look:windows(0xdedfdc,{w:2.8,share:.62,fh:3.1}),base:SHOP(),roof:0xe3e3df}))
style(3846,214,()=>({h:32,look:glass(0x3b454a,0xc9ccca,{w:1.8,m:.08,solid:.36,fh:3.4}),base:SHOP(),roof:0xe3e3df}))
style(3857,95,()=>({h:25,look:glass(0x40494d,0xc2c1ba,{w:2.4,m:.2,solid:.36,fh:3.4}),base:SHOP()}))
style(3797,44,()=>({h:86,look:glass(0x3a4349,0xb5bab9,{w:2.2,m:.08,l:.06,solid:.3,fh:3.1}),foot:12,base:glass(0x343c40,0xa9adab,{w:3,m:.3,solid:.3,fh:4}),ledge:{every:3.1,h:.25,out:1.1,col:0xc7cbc9},roof:0xb9bcba,plantK:.5,plantH:7,draw(p,g){post(g,10,0,93,14,.4,0xd9dbd9)}}))
style(3659,90,()=>({h:21,look:windows(0xe6e4dc,{type:3,w:6,share:.95,sill:1,head:2.6,fh:3.5}),foot:4.4,curved:true,roof:0xd8d6cd,rimCol:0xeeece5,plantK:.36,draw(p,g){drum(g,24,45,6,0,29,windows(0xe3e1d9,{w:3,share:.3,fh:3.5}),{n:20,roof:0xc9cac6});let [x,z]=g.at(24,45);for(let r of [3,5.4,7.4])for(let i=0;i<20;i++){let a=i*Math.PI/10,b=a+Math.PI/10;beam(0xe9eae6,x+r*Math.cos(a),30.4+r*.12,z+r*Math.sin(a),x+r*Math.cos(b),30.4+r*.12,z+r*Math.sin(b),.18)}for(let i=0;i<10;i++){let a=i*Math.PI/5;beam(0xe9eae6,x,29.6,z,x+7.4*Math.cos(a),31.3,z+7.4*Math.sin(a),.16)}}}))
style(3541,128,()=>({h:30,look:windows(0xe9e7e0,{type:3,w:6,share:.96,sill:.95,head:2.6,fh:3.5}),foot:4.4,curved:true,roof:0xdddcd5,rimCol:0xf0efe9,ledge:{every:3.5,h:.3,out:.3,col:0xf0efe9},plantK:.3}))
// Portside: car park below, then two joined slabs of blue-green glass. The higher roof, at 139 m, has a wingsuit on it
// (city/wingsuit.js), and the window cleaners' way up leads there. It is made up, and all of it is on the side of (0,1):
//  1 ladders and landings up the car park, in the corner where its wall jumps back from the street
//  2 over the car park's roof to the corner between the slabs, and up the lower one from landing to landing
//  3 halfway the ladders stop: a jump over to the cleaners' cradle, where the next one begins
//  4 the lower roof, and a last ladder from there up the side of the higher slab
// a ladder on a wall that faces (a,b), on the steel sheet it is bolted to; off: metres from the wall,
// side: where along the wall the landing at its top is, -1 or 1, for the climber to step on to
const ladderOn=g=>(u,v,a,b,y0,y1,{side=0,off=.13}={})=>{
 let RAIL=0xd9a514,step=.3,n=Math.floor((y1-y0-.1)/step),p=(s,d,y)=>{let [x,z]=g.at(u+a*d+b*s,v+b*d-a*s);return[x,y,z]},bar=(q,r,w)=>strut(RAIL,...q,...r,w)
 for(let s of [-.23,.23]){bar(p(s,off,y0),p(s,off,y1),.05);for(let y=y0+1;y<y1;y+=4)bar(p(s,0,y),p(s,off,y),.04)}
 for(let i=0;i<n;i++)bar(p(-.23,off,y0+.2+i*step),p(.23,off,y0+.2+i*step),.034)
 if(b)slab(g,u-.6,u+.6,v-.05,v+.03,y0,y1-y0-.05,0x9aa3a5,13)
 let top;if(side){let [x,,z]=p(side*.42,off,0),[X,,Z]=p(side*.85,.6,0),[dx,dz]=facing(b*side,-a*side);top={x,y:y1,z,dx,dz,nx:-dx,nz:-dz,to:[X,y1,Z]}}
 uprights(g)(u,v,a,b,y0,y1,{drawn:true,off,ladder:{y:y0+.2175,step,n,w:.22,top}})}
const cleanersWay=(g,LOW,HIGH)=>{
 let S_=(...q)=>slab(g,...q,'shell'),up=ladderOn(g),STEEL=0x7f8583,YELLOW=0xd9a514,EDGE=2.2
 // a landing with a rail round it, except at the end where the ladder comes up. side: as in ladderOn
 let landing=(u0,u1,v,y,side)=>{S_(u0,u1,v-.1,v+1.35,y-.12,.12,STEEL,21)
  for(let h of [.55,1.05])S_(u0,u1,v+1.3,v+1.35,y+h,.05,YELLOW,13);for(let u of [u0,(u0+u1)/2,u1-.05])S_(u,u+.05,v+1.3,v+1.35,y,1.1,YELLOW,13)
  for(let h of [.55,1.05])S_(side<0?u0:u1-.05,side<0?u0+.05:u1,v,v+1.35,y+h,.05,YELLOW,13)
  for(let u of [u0+.1,u1-.2]){let [x,z]=g.at(u,v),[X,Z]=g.at(u,v+1.2);strut(STEEL,x,y-1.1,z,X,y-.12,Z,.07)}}
 // the car park, with the landings level with the ledges in front of its windows
 let low=u=>31.61-.035*(u+12.69),[x,z]=g.at(-15,32.6),foot=gnd(x,z)
 for(let u of [-15,-19.6])S_(u-.6,u+.6,low(u)-.7,low(u)+.04,foot-.5,29.9-foot+.5,0x9aa3a5,13) // steel all the way up behind them, over the ledges
 up(-15,low(-15),0,1,foot+.7,13.1,{side:-1});landing(-20.2,-15.45,low(-17),13.1,-1)
 up(-19.6,low(-19.6),0,1,13.2,23.3,{side:1});landing(-19.15,-14.4,low(-17),23.3,1)
 up(-15,low(-15),0,1,23.4,30)
 sign(g,-16.6,low(-16.6)+.06,foot+1.9,1.1,.7,[0,1],['ROOF ACCESS','STAFF ONLY'],'#151515','#d9a514')
 // the lower slab
 let v=22,ROOF=29.2
 up(-7.6,v,0,1,ROOF+.1,46,{side:1});landing(-7.15,-2.4,v,46,1)
 up(-3,v,0,1,46.1,63,{side:-1});landing(-8.2,-3.45,v,63,-1)
 up(-7.6,v,0,1,63.1,80,{side:1});landing(-7.15,-2.4,v,80,1)
 // the cradle on its two cables, and the machine on the roof that holds it
 let C=79.5,c0=-12.6,c1=-8.6
 S_(c0,c1,v-.1,v+1.3,C-.12,.12,0xb7bab8,21);S_(c0,c1,v+1.25,v+1.3,C,1.1,0xc9442f,13);S_(c0,c0+.05,v+.1,v+1.3,C,1.1,0xc9442f,13)
 for(let u of [c0+.05,c1-.05]){let [x,z]=g.at(u,v+1.2);S_(u-.08,u+.08,v-2.8,v+1.3,LOW+EDGE+.5,.16,0xc9442f,13);strut(0x2b2d2f,x,C+1.1,z,x,LOW+EDGE+.5,z,.03)}
 S_(c0-.1,c1+.1,v-3.9,v-2.6,LOW,2.5,0xc9442f,21)
 S_(-9.9,-9.55,v+.85,v+1.15,C,.32,0x3f6f9a,13)
 up(-12,v,0,1,C+.1,98,{side:1});landing(-11.55,-6.8,v,98,1)
 up(-7.4,v,0,1,98.1,115,{side:-1});landing(-12.6,-7.85,v,115,-1)
 up(-12,v,0,1,115.1,LOW+EDGE)
 // from the lower roof up the side of the higher slab, clear of the low wall between the two
 let V=10,wall=-2.36+(V+32.74)*.0266;up(wall,V,-1,0,LOW+.1,HIGH+EDGE,{off:1.05})
 S_(wall-.9,wall+.6,V-.6,V+.6,HIGH+EDGE-.1,.1,STEEL,21);S_(wall+.6,wall+1.5,V-.6,V+.6,HIGH,1.1,STEEL,21) // a bridge over the edge, and a step down behind it
 if(!site.portside){site.portside=true
  resting(g,[[-17,low(-17)+.8,13.1],[-17,low(-17)+.8,23.3],[-9,26,ROOF],[-5,v+.7,46],[-5.5,v+.7,63],[-5,v+.7,80],[-11,v+.6,C],[-9,v+.7,98],[-10,v+.7,115],[-12,18.6,LOW],[2.5,V+4,HIGH]])}}
site('bowl',3437,84,g=>[[null,30,0x9aa7a6,p=>{walls(p,-2,5,SHOP(0x8f999a,5));for(let k=0;k<7;k++){walls(p,5+k*3.4,6.3+k*3.4,plain(0xb3bab9));deck(p,k?5+k*3.4:undefined,6.3+k*3.4,0x8f9695);walls(inset(p,.5),6.3+k*3.4,8.4+k*3.4,glass(0x33464a,0x9aa7a6,{w:1,m:.18,fh:2.1}))}walls(p,28.8,30,plain(0xb3bab9));deck(p,28.8,undefined,0x8f9695);lid(p,29.2,0x9da09c)},false,true],
 ...[[-1,132,0],[1,139,1]].map(([s,h,i])=>[(()=>{let q=PORTSIDE,r=snug(q),n=[r.dz,-r.dx],long=r.w>r.d,a=long?[r.dx,r.dz]:n,b=long?n:[r.dx,r.dz],L=Math.max(r.w,r.d)*.36,W=Math.min(r.w,r.d)*.21,c=[r.x+b[0]*W*s*1.02+a[0]*L*.1*s,r.z+b[1]*W*s*1.02+a[1]*L*.1*s];return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([k,m])=>[c[0]+a[0]*L*k+b[0]*W*m,c[1]+a[1]*L*k+b[1]*W*m])})(),h,0x4d7680,p=>{mass(p,29.2,h,glass(i?0x3c6b76:0x46727f,0x86a3a8,{w:1.5,m:.035,l:.05,solid:.16,fh:3.75}),{roof:0xb9c0c0,edge:2.2,rimCol:0x86a3a8});ribs(p,29.2,h+2.2,60,.8,.4,0xcfd8d8);plant(p,h+.1,.6,4);if(!i)cleanersWay(g,132,139)},false,true])])
style(3391,169,()=>({h:117,look:windows(0xd9d9d4,{type:2,w:3.3,share:.7,sill:.3,head:2.5,fh:3.1}),foot:12,base:glass(0x343c40,0xa9adab,{w:3,m:.3,solid:.3,fh:4}),ledge:{every:3.1,h:.26,out:.9,col:0xe6e6e1},roof:0xb9bcba,plantK:.5,plantH:6}))

// The two big hotels by the canal
site('bowl',3663,-34,g=>{let cream=windows(0xefebdd,{type:4,w:3,share:.42,sill:.9,head:2.5,fh:3.15,dark:0});return [[null,9,0xefebdd,p=>{walls(p,-2,5,windows(0xe9e4d4,{type:4,w:3.4,share:.6,sill:.3,head:3.6,fh:5,dark:0}));mass(p,5,9,cream,{roof:0xc9c2b2,rimCol:0xf3f0e5});bands(p,4.8,9,4.2,.4,.4,0xf5f2e8,13)
  for(let v=-22;v<30;v+=6)slab(g,17.9,20.5,v-.3,v+.3,0,5,0xf5f2e8,13)}],
 [box4(g,-20,16,-24,30),56,0xefebdd,p=>{walls(p,9,49,cream);bands(p,12,49,12.4,.45,.35,0xf6f3ea,13);ribs(p,9,49,9,.7,.3,0xf6f3ea,8,13);hip(g,-20,16,-24,-6,49,5,0xb5553a);hip(g,-20,16,12,30,49,5,0xb5553a);mass(box4(g,-14,10,-6,12),49,54,cream,{roof:0xc9c2b2,rimCol:0xf6f3ea})
  drum(g,-2,3,5.2,54,58,windows(0xf3f0e5,{type:4,w:2.2,share:.4,sill:.6,head:3,fh:4,dark:0}),{n:16,roof:0x6d9a86,rise:5});post(g,-2,3,63,4,.18,0x7b8d84)}]]})
site('bowl',3578,-30,g=>{let R=(...q)=>box4(g,...q),look=windows(0xe9e6dc,{type:2,w:3.6,share:.62,sill:.2,head:2.4,fh:3.1});return [[null,22,0xe9e6dc,p=>{walls(p,-2,4.4,SHOP(0xdedbd0));mass(p,4.4,20,look,{curved:true,roof:0xd2d0c7,rimCol:0xf0eee6});bands(p,7.5,20,3.1,.28,.8,0xf2f0e8,13)}],
 [R(4,42,-38,12),32,0xe9e6dc,p=>{mass(p,20,32,look,{roof:0xd2d0c7});bands(p,23,32,3.1,.28,.8,0xf2f0e8,13)
  slab(g,40.5,42.9,-20.5,-5.5,29.4,5,0xe9e6dc,8,'shell');sign(g,42.95,-13,33,12.6,1.6,[1,0],'Southern Sun','#4a4e52')}]]}) // the name is on the plain wall at the top of the middle

// MSC House: round corners and a drum on the roof
style(4395,348,()=>({h:46,look:glass(0x2f3b42,0xbfc4c3,{w:1.7,m:.05,l:.06,solid:.36,fh:3.5}),foot:5,curved:true,roof:0xc4c6c3,plantK:0,ledge:{every:3.5,h:.3,out:.35,col:0xcfd3d1},draw(p,g){drum(g,-1,-14,10,46,50.5,glass(0x3a464c,0xd0d3d1,{w:2,m:.1,solid:.3,fh:4.5}),{n:24,roof:0xd9dad6,rimCol:0xe3e4e0})}}))
style(4430,468,()=>({h:30,look:glass(0x2b2826,0xa08c74,{w:1.7,m:.06,l:.06,solid:.46,fh:3.5}),foot:4.8,base:SHOP(0xa08c74,4.8),roof:0x67686a,rimCol:0xcfcfca,plantK:.2,plantCol:0xe3e3df}))
style(4491,492,()=>({h:62,look:glass(0x24282d,0x5a5f66,{w:2.6,m:.24,l:.12,solid:.26,fh:3.2}),foot:9,ledge:{every:3.2,h:.24,out:.7,col:0x6d727a},roof:0x63666b}))
style(4527,447,()=>({h:88,look:glass(0x343c43,0x7f878c,{w:1.5,m:.06,l:.08,solid:.2,fh:3.6}),foot:14,base:glass(0x2f363b,0x9aa0a2,{w:3,m:.3,solid:.3,fh:3.5}),roof:0xc9ccca,plantCol:0x8b9295,draw(p){for(let e of edges(p))if(e.l>20)for(let k=0;k<3;k++){let y0=16+k*24,y1=y0+24,a=e.a,b=e.b,o=.35,P=q=>[q[0]+e.n[0]*o,q[1]+e.n[1]*o],[A,B]=[P(a),P(b)];beam(0xc7cdd0,A[0],y0,A[1],B[0],y1,B[1],.55);beam(0xc7cdd0,B[0],y0,B[1],A[0],y1,A[1],.55)}}}))
site('bowl',4553,568,g=>{let R=(...q)=>box4(g,...q),look=glass(0x3b4a55,0xd3d5d2,{w:3,m:.34,l:.14,solid:.26,fh:3.2});return [[null,14,0xcfd0cc,p=>{walls(p,-2,5,glass(0x2f3a40,0xbfc2bf,{w:3,m:.08,fh:5}));mass(p,5,14,glass(0x4a6170,0xc9ccc9,{w:2,m:.1,solid:.3,fh:3}),{roof:0x5d7052});slab(g,8,22,-12,12,14.2,.4,0x5b8fa6,13,'shell');lobby(p,5,glass(0x2f3a40,0xbfc2bf,{w:3,m:.08,fh:5}))}],
 ...[[16,40,74],[-40,-16,70]].map(([a,b,h])=>[R(-27,27,a,b),h,0xb9bfc1,p=>{mass(p,14,h,look,{roof:0xdededa,edge:1.5});bands(p,17.2,h,6.4,.3,.5,0xdedfdc,13);for(let u of [-20,-2,15])for(let v of [a-.3,b+.1])slab(g,u-1.8,u+1.8,v-.05,v+.25,14,h-14,0x4f86ad,13,'shell');plant(p,h+.1,.4,4)}])]})
for(let [x,z,h,look] of [
 [4281,482,30,glass(0x39434a,0xb9bcb8,{w:1.8,m:.14,solid:.38,fh:3.4})],[4245,523,24,windows(0xd8d3c6,{type:3,w:6,share:.92,sill:1,head:2.5,fh:3.4})],[4316,523,24,windows(0xe3e0d6,{type:3,w:5,share:.9,sill:1,head:2.5,fh:3.4})],
 [4312,446,28,glass(0x343d42,0xc6c7c2,{w:2.2,m:.2,solid:.36,fh:3.4})],[4380,447,28,glass(0x2d3a45,0xc9cbc7,{w:1.6,m:.05,solid:.4,fh:3.4})],[4425,561,34,glass(0x3a454c,0xd2d1c9,{w:2.4,m:.24,solid:.34,fh:3.4})],[4470,525,25,windows(0xcfc6b2,{type:3,w:5,share:.9,sill:1,head:2.5,fh:3.4})],
 [4407,423,27,windows(0xbfb7a6,{type:3,w:5,share:.92,sill:1,head:2.5,fh:3.4})],[4370,641,31,glass(0x39424a,0xb8bcbc,{w:1.7,m:.08,solid:.36,fh:3.4})],[4347,621,21,windows(0xe0d9c9,{type:3,w:5,share:.9,sill:1,head:2.5,fh:3.4})],[4324,601,18,glass(0x3d464b,0xcfc9ba,{w:2.4,m:.2,solid:.4,fh:3.4})],[4301,581,18,windows(0xd2ccbe,{type:3,w:5,share:.9,sill:1,head:2.5,fh:3.4})],
 [3647,374,44,windows(0xd6cdbb,{w:2.5,share:.6,fh:3.2})],[3660,390,44,windows(0xc9c0ae,{w:2.5,share:.6,fh:3.2})],[3601,60,29,windows(0xe6dfcf,{w:3,share:.55,fh:3.1})],[3344,211,64,glass(0x33434c,0xb9c0c1,{w:1.6,m:.05,solid:.3,fh:3.5})],[3422,403,47,glass(0x37342f,0xb49d80,{w:2,m:.24,solid:.4,fh:3.4})],[3457,416,34,windows(0xd8cfbf,{type:3,w:5,share:.9,sill:1,head:2.5,fh:3.4})],[3442,200,50,glass(0x3b464c,0xcfd2cf,{w:1.8,m:.08,solid:.36,fh:3.4})]
 ])style(x,z,()=>({h,look,base:SHOP()}))
// car parks: open storeys with low walls
const decked=(p,h)=>{let n=Math.max(1,Math.round((h-1)/3));walls(p,-2,1.1,plain(0xb9b4a8));for(let k=0;k<n;k++){walls(inset(p,.9),1.1+k*3,3.1+k*3,plain(0x23272a));walls(p,3+k*3,4.1+k*3,plain(0xc1bcb0));deck(p,3+k*3,k<n-1?4.1+k*3:undefined,0x9b978c)}lid(p,1.1,0x9b978c,13);lid(p,n*3+.3,0x7b7b78);ribs(p,0,n*3,8,.6,.35,0xb5b0a4)}
for(let [x,z,h] of [[4384,555,16],[3778,174,19],[3510,505,13],[3582,187,16]])LOOKS.push([x,z,()=>({h,paint:0xb9b4a8,only:p=>decked(p,h)})])

// ---------------------------------------------------------------- the open spaces
// Things that stand in the street rather than on a plot: [x, z, how far they reach, how to draw them]
const OPEN=[],HERTZOG=grid(4100,480)
const free=(x,z,gap=1)=>roadAt(x,z)[0]>gap&&!houseAt(x,z)
function strip(points,w,col){for(let i=1;i<points.length;i++){let [x,z]=points[i-1],[X,Z]=points[i];paintLine((x+X)/2,(z+Z)/2,Math.atan2(X-x,Z-z),Math.hypot(X-x,Z-z),w,col,.012)}}
const BRICK=0x84493c,LANE=0x6e3a32
// the bus station outside the Civic Centre, with red bus lanes on both sides
OPEN.push([...HERTZOG.at(40,-9),60,()=>{let g=HERTZOG
 strip([g.at(-62,9.5),g.at(80,9.5)],6.4,LANE);strip([g.at(-62,-32),g.at(130,-32)],6.4,LANE)
 for(let v of [2.4,-24.6]){slab(g,11,73,v-3.4,v+3.4,0,.32,0xb4aa9b);slab(g,11,73,v-3.6,v+3.6,3.9,.35,0xe9e8e3);for(let u=14;u<72;u+=4)slab(g,u-.12,u+.12,v-3.4,v+3.4,4.25,.18,0xc9cbc7)
  for(let u=15;u<72;u+=9.2){post(g,u,v,.3,3.7,.28,0x6d7679);furniture.push([...g.at(u,v),...g.at(u,v),.2,false]);let k=v>0?1:-1,[x,z]=g.at(u+4.6,v+k*2.7);panel(store('rail',x,z),x,z,.35,2.9,6.4,...F,C3(0xcfe0e4),NOWIN,[14,.3,0,0],2.55);panel(store('rail',x,z),x,z,.35,2.9,6.4,-F[0],-F[1],C3(0xcfe0e4),NOWIN,[14,.3,0,0],2.55)
   for(let e of [1.4,4.6,7.8])slab(g,u+e-.05,u+e+.05,v+k*2.7-.06,v+k*2.7+.06,.3,2.65,0x6d7679);slab(g,u+1.4,u+7.8,v+k*2.7-.04,v+k*2.7+.04,.36,.08,0x6d7679) // the glass stands in a frame
   slab(g,u+2.6,u+6.6,v-.3,v+.3,.72,.09,0x9a8f7e);for(let e of [3,6.2])slab(g,u+e-.05,u+e+.05,v-.26,v+.26,.3,.42,0x6d7679)}
  for(let u of [18,42,66]){slab(g,u-3,u+3,v-1.6,v+1.6,4.4,1.1,0xd9d9d4)}}}])
// the ticket kiosk between the two shelters
OPEN.push([...HERTZOG.at(17.5,-19.2),30,()=>{let g=HERTZOG;slab(g,16.7,18.3,-19.9,-18.5,0,1.95,0x2f5f8a,21);slab(g,16.6,18.4,-20,-18.4,1.95,.15,0xe9e8e3);slab(g,16.9,18.1,-18.5,-18.46,1,.6,0x22282b);furniture.push([...g.at(17.1,-19.2),...g.at(17.9,-19.2),.7,false])}])
// the striped sunshade that joins the Civic Centre to the square in front of Artscape, high over the street
OPEN.push([...HERTZOG.at(-17,-18),55,()=>{let g=HERTZOG,col=0xd6ccb6
 for(let v=-63;v<27;v+=1.75)slab(g,-42,v<-36?-18:9,v,v+.85,6.3+(Math.floor((v+63)/9)%2)*.25,.5,col,8)
 for(let u of [-41,-29,-19,-6,8])slab(g,u-.35,u+.35,u>-18?-36:-63,27,5.7,.65,0xc6bba4,8)
 for(let u of [-41,-19,8])for(let v=-60;v<=26;v+=8.5){if(u>-18&&v<-36)continue;let [x,z]=g.at(u,v);if(!free(x,z,1.6)||Math.abs(v-9.5)<4.6||Math.abs(v+32)<4.6)continue;block(store('trim',x,z),x,z,-.3,6.1,.9,.9,...F,C3(0xc6bba4),8,.3);furniture.push([x,z,x,z,.6,false])}}])
// brick crossings on the Heerengracht and Hertzog Boulevard, with no lane lines on them
const BRICKED=[]
{let at=([x,z],along,l=12)=>[Math.round(x),Math.round(z),8,()=>{let d=along?F:E;strip([[x-d[0]*l/2,z-d[1]*l/2],[x+d[0]*l/2,z+d[1]*l/2]],4.4,BRICK);for(let k=-l/2+1;k<l/2;k+=1.3){let q=[x+d[0]*k,z+d[1]*k],n=along?E:F;paintLine(...q,Math.atan2(...n),2.6,.55,PAINT,.02)}}]
 let laid=(q,along,l)=>{OPEN.push(at(q,along,l));BRICKED.push([...q,along?F:E,l/2])}
 for(let q of [[3778,358.5],[3864,257],[3928,185],[3812,389.5],[3866,328],[3911,276],[3966,212]])laid(q,false,10)
 for(let q of [[3912,299],[4020,391.5],[3893,347],[3984,426.5]])laid(q,true,7)}
// rings of hedge and brick on the roundabout at the convention centre
OPEN.push([3979,161,30,()=>{let g=grid(3979,161);for(let r of [11,16.5,22])for(let q=0;q<4;q++)for(let i=0;i<7;i++){let a=(q+.13+i*.106)*Math.PI/2,b=a+.106*Math.PI/2,[x,z]=g.at(r*Math.cos((a+b)/2),r*Math.sin((a+b)/2)),n=[Math.cos((a+b)/2),Math.sin((a+b)/2)],N=[n[0]*E[0]+n[1]*F[0],n[0]*E[1]+n[1]*F[1]];block(store('trim',x,z),x,z,-.1,.95,r*(b-a)+.1,1.1,...N,C3(0x476030),18,hash(x,z));furniture.push([x,z,x,z,.8,false])}
 for(let r of [5.5,13.7,19.2])for(let i=0;i<36;i++){let a=i*Math.PI/18,b=a+Math.PI/18;strip([g.at(r*Math.cos(a),r*Math.sin(a)),g.at(r*Math.cos(b),r*Math.sin(b))],1.7,BRICK)}
 drum(g,0,0,2.2,-.1,.9,plain(0xc6bfb0),{n:12,roof:0xb9b2a3});let [x,z]=g.at(0,0);block(store('trim',x,z),x,z,.9,1.7,1,1,...F,C3(0xb0a797),8);furniture.push([x,z,x,z,2.3,false])}])
// cars in the open car parks: [middle, half lengths along u and v, share taken]
const LOTS=[[HERTZOG.at(164,-98),42,48,.62],[HERTZOG.at(-168,38),26,16,.8],[[3664,152],28,20,.6]]
function lots(area,i,j,data){if(area!=='bowl')return
 let blocked=(x,z)=>data.B.some(b=>{let p=b[2],c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c})
 for(let [c,U,V,share] of LOTS){let g=grid(...c);for(let v=-V;v<=V;v+=16)for(let k of [-2.7,2.7])for(let u=-U;u<=U;u+=2.7){let [x,z]=g.at(u,v+k).map(q=>Math.round(q*10)/10);if(Math.floor(x/500)!==i||Math.floor(z/500)!==j||roadAt(x,z)[0]<3.4||[[0,0],[2,2],[2,-2],[-2,2],[-2,-2]].some(([a,b])=>blocked(x+a,z+b)))continue
  data.marks.push([...g.at(u+1.35,v+k).map(q=>Math.round(q*10)/10),Math.atan2(...F),5,.1,0]);if(hash(x,z)<share)data.cars.push([x,z,Math.atan2(...F)+(hash(z,x)<.5?Math.PI:0)])}}
 for(let k of ['trees'])data[k]=(data[k]||[]).filter(([x,z])=>!LOTS.some(([c,U,V])=>{let [u,v]=grid(...c).back(x,z);return Math.abs(u)<U+1&&Math.abs(v)<V+5&&Math.abs(((v+V+8)%16+16)%16-8)<5.4}))}

// ---------------------------------------------------------------- harbour sheds and tanks
const SHEDS=[0xd9d8d0,0xc9ccc8,0xb7bdbd,0xd3c9b2,0x9fb0b4,0xbfa88c,0xe2e0d8,0x8f9ea3],ROOFS=[0x9aa0a0,0xb8bab5,0x7f8a8e,0xa58a74,0x8c5f4b,0xc7c8c3,0x6f8796]
function shed(p,h,area){
 let r=snug(p),k=hash(...p[0]),q=hash(p[0][1],p[0][0]),col=SHEDS[Math.floor(k*SHEDS.length)],top=ROOFS[Math.floor(q*ROOFS.length)],g={at:(u,v)=>[r.x+u*r.dx+v*r.dz,r.z+u*r.dz-v*r.dx]},w=r.w/2,d=r.d/2,neat=area/r.s>.86
 let brick=k*7%1<.35,foot=brick?2.4:1
 walls(p,-2,foot,plain(brick?0xa07a62:0xa5a198,brick?20:8));walls(p,foot,h,plain(col,21))
 if(neat){ // pitched roofs side by side, never wider than 30 m each
  let along=r.w>=r.d,L=along?w:d,W=along?d:w,n=Math.ceil(2*W/30),s=2*W/n,rise=Math.min(4,s*.13),P=(a,b,y)=>{let [x,z]=along?g.at(a,b):g.at(b,a);return [x,y,z]},st=store('shell',r.x,r.z)
  for(let i=0;i<n;i++){let a=-W+i*s,b=a+s,m=(a+b)/2,o=.35;for(let [e,f] of [[a-(i?0:o),1],[b+(i<n-1?0:o),-1]])roofSlope(st,[P(-L-o,e,h-(f*(m-e)>s/2?.1:0)),P(L+o,e,h-(f*(m-e)>s/2?.1:0)),P(L+o,m,h+rise),P(-L-o,m,h+rise)],C3(top),21,.35,.1)
   for(let t of [-L,L]){let A=P(t,a,h-.05),B=P(t,b,h-.05),C=P(t,m,h+rise-.05),c=[r.x,r.z],mid=[(A[0]+B[0])/2,(A[2]+B[2])/2],l=Math.hypot(B[0]-A[0],B[2]-A[2]),N=[(B[2]-A[2])/l,-(B[0]-A[0])/l];if((mid[0]-c[0])*N[0]+(mid[1]-c[1])*N[1]<0)N=[-N[0],-N[1]];let Q=(B[0]-A[0])*-N[1]+(B[2]-A[2])*N[0]>0?[B,A,C]:[A,B,C]
    quad(st,Q,[N[0],0,N[1]],C3(col),[[0,3],[l,3],[l/2,3+rise]],NOWIN,[21,.3,0,0]);quad(st,[Q[1],Q[0],Q[2]],[N[0],0,N[1]],C3(col),[[0,3],[l,3],[l/2,3+rise]],NOWIN,[21,.3,0,0])}
   for(let u=-L+6;u<L-4;u+=12){let A=P(u,a+s*.2,h+rise*.4+.06),B=P(u+1.4,a+s*.2,h+rise*.4+.06),C=P(u+1.4,a+s*.38,h+rise*.76+.06),D=P(u,a+s*.38,h+rise*.76+.06);roofSlope(store('trim',r.x,r.z),[A,B,C,D],C3(0xd9dedb),13,.3)}}}
 else{lid(p,h,top);rim(p,h,.7,col)}
 // roller doors with a light over each, high windows, a door for people
 for(let e of edges(p)){if(e.l<9)continue;let n=Math.max(1,Math.floor(e.l/13)),s=store('trim',...e.m),tall=Math.min(h-1.4,4.8);if(roadAt(e.m[0]+e.n[0]*2,e.m[1]+e.n[1]*2)[0]<-.5)continue
  for(let i=0;i<n;i++){let a=((i+.5)/n-.5)*e.l,x=e.m[0]+e.t[0]*a,z=e.m[1]+e.t[1]*a;if(houseAt(x+e.n[0]*2,z+e.n[1]*2))continue
   if(hash(x,z)<.66){panel(s,x+e.n[0]*.06,z+e.n[1]*.06,.02,tall,4.6,...e.n,C3([0x6f7a80,0x3f5f78,0x8d8f8a,0x7a3f34][Math.floor(hash(z,x)*4)]),NOWIN,[6,.3,0,0],tall);block(s,x+e.n[0]*.5,z+e.n[1]*.5,tall+.15,.14,5.2,1,...e.n,C3(0x8b9092),13);for(let k of [-1,1])block(s,x+e.t[0]*k*2.6+e.n[0]*.25,z+e.t[1]*k*2.6+e.n[1]*.25,-.1,1.1,.25,.25,...e.n,C3(0xe2b13c),13)}
   else if(h>5)panel(s,x+e.n[0]*.06,z+e.n[1]*.06,h-2.6,h-1.2,6,...e.n,C3(0x55626a),[1.2,.04,.05,0],[22,.4,code(0xc9ccca),0],1.4)}
  let a=e.l/2-1.6,x=e.m[0]+e.t[0]*a,z=e.m[1]+e.t[1]*a;panel(s,x+e.n[0]*.07,z+e.n[1]*.07,.02,2.15,.95,...e.n,C3(0x4a5a63),NOWIN,[7,.3,0,0],2.15)}}
function tank(p,h){let r=snug(p),R=Math.max(r.w,r.d)/2,g={at:(u,v)=>[r.x+u,r.z+v]};drum(g,0,0,R,-1,h,plain(0xe6e5de,21),{n:22,roof:0xdedcd4,rise:R*.12});for(let y of [h*.33,h*.66,h-.3])walls(round(g,0,0,R+.08,22),y,y+.16,plain(0xc4c4bd,13),{curved:true})
 for(let i=0;i<14;i++){let a=i*.11,b=a+.11;beam(0x9aa09f,r.x+(R+.7)*Math.cos(a),h*i/14,r.z+(R+.7)*Math.sin(a),r.x+(R+.7)*Math.cos(b),h*(i+1)/14,r.z+(R+.7)*Math.sin(b),.14)}}

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
// the entry for an outline: its middle can move by a few metres when the tables are made again
const match=(list,x,z,xz,others=[])=>{let near=d=>list.find(s=>{let [X,Z]=xz(s);return Math.hypot(X-x,Z-z)<d});return near(4)||(others.some(([X,Z])=>Math.hypot(X-x,Z-z)<4)?null:near(9))}
let PORTSIDE=null
const DOCK=(area,x,z)=>area==='port'||area==='waterfront'&&x>3860&&z>-420
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(data.foreshore||!['bowl','waterfront','port'].includes(area)||i<6)return;data.foreshore=true // the square can be asked for again
 let add=[],gone=new Set()
 for(let b of data.B){
  let [x,z]=middle(b[2]),row=(p,h,paint,draw,open,route)=>{let n=[(h-.6)/3.2,Math.round(Math.abs(size(p))),p,b[3],b[4],'office'];n.paint=paint;n.open=open;n.route=route;n.draw=()=>{let y=gnd(...middle(p));draw(p,y)};return n}
  let s=match(SITES.filter(s=>s.area===area),x,z,s=>[s.x,s.z],LOOKS);if(s){PORTSIDE=b[2];gone.add(b);for(let [p,h,paint,draw,open,route] of s.parts())add.push(row(p||b[2],h,paint,draw,open,route));continue}
  let l=area==='bowl'&&match(LOOKS,x,z,l=>l,SITES.map(s=>[s.x,s.z]));if(l){let spec=l[2](),p=spec.shape||b[2],g=grid(l[0],l[1]);gone.add(b);add.push(row(p,spec.h,spec.paint??mixed(spec.look),()=>{if(spec.only)return spec.only(p);tower(p,spec);spec.draw?.(p,g)}));continue}
  // gatehouses, kiosks and substations, which the tables know only as small outlines
  if(area==='bowl'&&b[1]<170&&b[5]!=='roof'&&b[5]!=='residential'&&x>3560&&z<700&&z>1.18*x-5000&&x+z>3560){let p=b[2],tint=[0xd6d1c4,0xc3beb2,0xb9c0c1][Math.floor(hash(x,z)*3)];gone.add(b)
   if(b[1]>14)add.push(row(p,3.4,tint,()=>{mass(p,-1,3.3,plain(tint),{edge:.25});let e=edges(p).sort((a,b)=>b.l-a.l)[0];if(e.l>3)panel(store('trim',...e.m),e.m[0]+e.n[0]*.05,e.m[1]+e.n[1]*.05,.05,2.3,1,...e.n,C3(0x4b5a60),NOWIN,[7,.3,0,0],2.3)}));continue}
  if(DOCK(area,x,z)&&b[5]!=='roof'&&b[1]>90){let kind=b[5],h=kind==='storage_tank'?Math.max(9,Math.min(15,Math.sqrt(b[1])*.6)):b[1]>4000?10:b[1]>1200?8.5:b[1]>400?7:5
   if(b.tall>2.4){let r=snug(b[2]),n=Math.min(r.w,r.d);h=kind==='storage_tank'?b.tall:Math.max(2.8,b.tall-(b[1]/r.s>.86?Math.min(2,n/Math.ceil(n/30)*.065):0))} // the mean height of the roof, from the survey
   if(kind==='residential'||kind==='hotel'||(b[0]||0)>3)continue
   let p=b[2];gone.add(b);add.push(row(p,h,kind==='storage_tank'?0xdcdbd4:SHEDS[Math.floor(hash(...p[0])*SHEDS.length)],()=>kind==='storage_tank'?tank(p,h):shed(p,h,Math.abs(size(p)))))}}
 lots(area,i,j,data)
 if(area==='bowl'&&data.marks)data.marks=data.marks.filter(([x,z,,l,w])=>w!==.11||!BRICKED.some(([X,Z,d,half])=>Math.abs((x-X)*d[0]+(z-Z)*d[1])<half&&Math.abs((x-X)*d[1]-(z-Z)*d[0])<2.4+l/2))
 if(area==='bowl')for(let o of OPEN)if(Math.floor(o[0]/500)===i&&Math.floor(o[1]/500)===j)(data.local??=[]).push(o)
 if(gone.size)data.B=data.B.filter(b=>!gone.has(b)).concat(add)})
// from far away glass and frame blur into one colour
function mixed(l){if(l.type!==22)return l.frame;let a=C3(l.frame),b=C3(l.c);return b.lerp(a,Math.min(.9,.25+l.win[3]+2*l.win[1]/l.win[0])).getHex()}
})()
