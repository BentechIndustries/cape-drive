'use strict' // keeps the names of the functions below out of the game's own
// Big houses on a slope, modelled one by one from pictures, in streets laid out with the kit in city/plots.js:
// CITY.villas(K) gives the tools for the street of kit K. Places are its [d, o] in metres, heights are above the sea.
// Load this file after city/plots.js, city/landmarks.js and city/stairs.js. City/strathmore-houses.js shows how it is used.
//
// Lines and outlines are lists of [d, o]. What they enclose lies to the left of somebody walking along them with d to the
// right and o away from them, so round a rectangle they go [d1, o0], [d0, o0], [d0, o1], [d1, o1]: outline(rectangle).
//
// Walls: wall(a, b, y0, y1, {col, type, win, holes, lines}) from a to b, walls(line, y0, y1, holes, options) along a whole line,
//  with the holes of every stretch by its number. A hole is {s: [from, to], y: [from, to], is, …}, with s counted along d or o,
//  whichever the wall follows, or in metres from its start on a wall at an angle. is:
//   'pane' glass in a frame: nx, ny panes, frame its colour, bar half the width of a bar, share how many have curtains,
//   'door' | 'garage' | 'boards' | 'blank' a leaf of that kind in colour col, 'open' nothing, so that one looks inside.
//   deep: how far it is set back, sill: false for none. lines: heights of thin grooves round the wall.
// mould(line, y, profile, col): a cornice, a gutter or a kerb with this profile, [[out, up], …] from below to above, mitred at
//  the corners. roof([{r, open}, …], {y, pitch, over, col, cap}): one roof over several rectangles, every side sloping from
//  the same eaves, so that hips, ridges and valleys come by themselves. open: sides that have no slope, such as a gable.
//  It gives back at(d, o), the height of the roof there, for onRoof(roof, rectangle, look): solar panels and roof windows.
// deck(front, back, y, {t, rail}): a balcony whose front may be curved, parapet(line, y0, y1) and railing(line, y, …).
// terraces([{r | p, y, look, edge, pools, water}, …]): level floors cut into the slope or raised over it. Their edges are closed down to
//  the next floor or the ground, whichever is lower, and the ground stands behind them where it is higher. It gives back
//  {cuts, draw}: cuts go to CITY.lay, draw belongs to a house. The ground is as high as the floor there for everybody
//  (CITY.shelves), and everything that is planted or put down on it is lifted with it (CITY.terraces).
{
const FLOORS=[]
// how far a terrace lies above the town's own ground, which is all that the graphics card knows
CITY.terraces=(x,z)=>{for(let s of FLOORS)if(x>s[0]&&x<s[1]&&z>s[2]&&z<s[3]){let h=s[4](x,z);if(h===h)return h-townGnd(x,z)}return 0}
CITY.villas=K=>{
const {at,back,toWorld,span,mix}=K,WHITE=0xf3f0e9,PALE=0xf6f4ee
const P=(d,o,y)=>{let [x,z]=at(d,o);return [x,y,z]},paint=c=>c.isColor?c:C3(c),nat=(d,o)=>townGnd(...at(d,o))
const facing=(nd,no,up=0)=>{let [x,z]=toWorld(nd,no),l=Math.hypot(x,up,z)||1;return [x/l,up/l,z/l]}
const area=p=>p.reduce((s,q,i)=>{let r=p[(i+1)%p.length];return s+q[0]*r[1]-r[0]*q[1]},0)/2,ordered=p=>area(p)<0?p:[...p].reverse()
const outline=([a,b,c,e])=>[[b,c],[a,c],[a,e],[b,e]]
const within=(p,d,o)=>{let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>o!==p[j][1]>o&&d<(p[j][0]-p[i][0])*(o-p[i][1])/(p[j][1]-p[i][1])+p[i][0])hit=!hit;return hit}

// ---------------------------------------------------------------- single faces
// corners in the world, the way it faces, and for the pattern how far along and how far up every corner is.
// extra: the last number of the pattern, or [what a shop sells, where its door is] for a shopfront
function face(kind,p,n,col,type=8,uv=null,win=NOWIN,seed=.3,extra=0){
 let a=[0,1,2].map(i=>p[1][i]-p[0][i]),b=[0,1,2].map(i=>p[2][i]-p[0][i]),c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 uv??=p.map((_,i)=>[i>0&&i<3?1:0,5+(i>1?1:0)])
 if(c[0]*n[0]+c[1]*n[1]+c[2]*n[2]<0){p=[...p].reverse();uv=[...uv].reverse()}
 quad(store(kind,p[0][0],p[0][2]),p,n,paint(col),uv,win,[type,seed,...Array.isArray(extra)?extra:[0,extra]])}
const box=(d,o,y,h,wide,deep,col,{type=8,kind='trim',seed=.3,bottom=true}={})=>{let [x,z]=at(d,o);block(store(kind,x,z),x,z,y,h,wide,deep,...toWorld(0,1),paint(col),type,seed,bottom)}
const bar=(p,q,w,col)=>CITY.stairs.bar(P(...p),P(...q),w,paint(col))
const round=(d,o,y0,y1,r,col,n=10)=>{let M=CITY.mason,[x,z]=at(d,o);M.level(0);M.turned('trim',x,z,[[r*1.25,y0],[r*1.25,y0+r*.7],[r,y0+r],[r,y1-r],[r*1.25,y1-r*.7],[r*1.25,y1]],n,paint(col).getHex())}

// ---------------------------------------------------------------- walls with holes in them
const along=(a,b)=>{let L=span(a,b),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];return {L,u,n:facing(-u[1],u[0]),t:s=>Math.abs(u[0])>.999?(s-a[0])/u[0]:Math.abs(u[1])>.999?(s-a[1])/u[1]:s,p:(t,y,out=0)=>P(a[0]+u[0]*t-u[1]*out,a[1]+u[1]*t+u[0]*out,y)}}
const mm=v=>Math.round(v*1000)/1000,sheet=(w,h,v=0)=>[[0,v,w,h],[w,v,w,h],[w,v+h,w,h],[0,v+h,w,h]]
function wall(a,b,y0,y1,{col=WHITE,type=8,win=NOWIN,holes=[],foot=2,seed=.3,lines=[],groove=.7}={}){
 let w=along(a,b),H=holes.map(h=>{let [s,e]=[w.t(h.s[0]),w.t(h.s[1])].sort((p,q)=>p-q);return {...h,a:Math.max(0,s),b:Math.min(w.L,e),y:h.y.map(mm)}}).filter(h=>h.b>h.a),rows=[],last=null
 y0=mm(y0);y1=mm(y1)
 let free=(l,h)=>{let out=[],s=0;for(let q of H.filter(q=>q.y[0]<h-1e-4&&q.y[1]>l+1e-4).sort((p,q)=>p.a-q.a)){if(q.a>s+.002)out.push([s,q.a]);s=Math.max(s,q.b)}if(s<w.L-.002)out.push([s,w.L]);return out}
 let ys=[...new Set([y0,y1,...H.flatMap(h=>h.y)])].filter(y=>y>=y0&&y<=y1).sort((p,q)=>p-q)
 for(let i=1;i<ys.length;i++){let spans=free(ys[i-1],ys[i]),key=spans.join();if(last?.key===key)last.h=ys[i];else rows.push(last={key,spans,l:ys[i-1],h:ys[i]})}
 for(let {spans,l,h} of rows)for(let [s,e] of spans)face('shell',[w.p(s,l),w.p(e,l),w.p(e,h),w.p(s,h)],w.n,col,type,[[s,l],[e,l],[e,h],[s,h]].map(([u,v])=>[u,v-y0+foot,w.L,y1-y0]),win,seed)
 for(let y of lines)for(let [s,e] of free(y-.02,y+.02))face('trim',[w.p(s,y-.018,.006),w.p(e,y-.018,.006),w.p(e,y+.018,.006),w.p(s,y+.018,.006)],w.n,paint(col).multiplyScalar(groove),13)
 for(let h of H)fill(w,h,paint(col))}
function fill(w,{a,b,y:[l,h],is='pane',nx=2,ny=2,deep=is==='pane'?.14:.2,frame=PALE,bar:thin=.035,share=.25,sill=is==='pane',col=0x6b4a30,type,seed},plaster){
 let L=b-a,H=h-l,m=(a+b)/2,[x,,z]=w.p(m,l,-deep)
 if(is!=='open'){
  let kind=is==='pane'?19:type??{door:7,garage:6,boards:21,blank:13}[is]
  face('shell',[w.p(a,l,-deep),w.p(b,l,-deep),w.p(b,h,-deep),w.p(a,h,-deep)],w.n,is==='pane'?frame:col,kind,sheet(L,H),is==='pane'?[nx,ny,thin,share]:NOWIN,seed??hash(x,z+l))
  if(is!=='pane'&&store('trim',x,z)!==unseen)addHold({x,z,nx:w.n[0],nz:w.n[2],w:L,y0:l,y1:h},ways)}
 let tone=plaster.clone().multiplyScalar(.9),u=facing(...w.u)
 for(let [s,n] of [[a,u],[b,u.map(v=>-v)]])face('trim',[w.p(s,l,0),w.p(s,l,-deep),w.p(s,h,-deep),w.p(s,h,0)],n,tone,8,sheet(deep,H,2))
 for(let [y,n] of [[l,[0,1,0]],[h,[0,-1,0]]])face('trim',[w.p(a,y,0),w.p(b,y,0),w.p(b,y,-deep),w.p(a,y,-deep)],n,tone,8,sheet(L,deep,5))
 if(sill){let [X,,Z]=w.p(m,l,.03);block(store('trim',X,Z),X,Z,l-.07,.07,L+.16,.14,w.n[0],w.n[2],plaster.clone().multiplyScalar(1.04),13)}}
const walls=(line,y0,y1,holes={},opts={})=>line.slice(1).forEach((q,i)=>wall(line[i],q,y0,y1,{...opts,holes:holes[i]||[]})),closed=p=>[...p,p[0]]
// what runs along the corners of a line: [out, up] from below to above
function mould(line,y,profile,col,{ring=false,kind='trim',type=13,seed=.3}={}){
 let n=line.length,E=Array.from({length:ring?n:n-1},(_,i)=>along(line[i],line[(i+1)%n])),out=e=>[-e.u[1],e.u[0]]
 let miter=line.map((_,i)=>{let p=ring?E[(i-1+n)%n]:E[i-1],q=E[i];if(!p||!q)return out(p||q);let a=out(p),b=out(q),k=1+a[0]*b[0]+a[1]*b[1];return k<.15?b:[(a[0]+b[0])/k,(a[1]+b[1])/k]})
 let Q=(i,[o,v])=>{let j=i%n;return P(line[j][0]+miter[j][0]*o,line[j][1]+miter[j][1]*o,y+v)}
 E.forEach((e,i)=>{let s=0,m=out(e);for(let k=1;k<profile.length;k++){let p=profile[k-1],q=profile[k],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<.002)continue
  let f=(q[1]-p[1])/l;face(kind,[Q(i,p),Q(i+1,p),Q(i+1,q),Q(i,q)],facing(m[0]*f,m[1]*f,(p[0]-q[0])/l),col,type,[[0,5+s],[e.L,5+s],[e.L,5+s+l],[0,5+s+l]],NOWIN,seed);s+=l}})}
// a wall with a top of its own, seen from both sides
const parapet=(line,y0,y1,{t=.16,col=WHITE,cap=PALE,lip=.04,type=8,foot=y0,ring=false,kind='shell'}={})=>{
 mould(line,0,[[0,y0],[0,y1]],col,{ring,kind,type});mould(line,0,[[-t,y1],[-t,foot]],col,{ring,kind,type})
 mould(line,y1,[[0,-.01],[lip,0],[lip,.06],[-t-lip,.06],[-t-lip,0],[-t,-.01]],cap,{ring})
 if(!ring)for(let [p,q] of [[line[0],line[1]],[line.at(-1),line.at(-2)]]){let w=along(p,q),s=p===line[0]?-t:t;face('trim',[w.p(0,y0,0),w.p(0,y0,s),w.p(0,y1+.06,s),w.p(0,y1+.06,0)],facing(-w.u[0],-w.u[1]),col,type)}}
// kind of railing: 17 upright bars, 14 glass, 23 cast iron, 30 crossed bars in panels
function railing(line,y,{type=17,h=1,col=0x2b2f33,win=NOWIN,posts=0}={}){
 line.slice(1).forEach((q,i)=>{let w=along(line[i],q);face('rail',[w.p(0,y),w.p(w.L,y),w.p(w.L,y+h),w.p(0,y+h)],w.n,col,type,sheet(w.L,h),win)
  if(posts){let n=Math.max(1,Math.round(w.L/posts));for(let k=0;k<n+(i===line.length-2?1:0);k++){let [x,,z]=w.p(w.L*k/n,y);block(store('trim',x,z),x,z,y,h,.05,.05,w.n[0],w.n[2],paint(col),13)}}})}

// ---------------------------------------------------------------- roofs
// heights are planes [a, b, c]: a d + b o + c
const val=(l,p)=>l[0]*p[0]+l[1]*p[1]+l[2],less=(l,m,e=0)=>[l[0]-m[0],l[1]-m[1],l[2]-m[2]+e],minus=l=>l.map(v=>-v),big=p=>p.length>2&&Math.abs(area(p))>.002
function clip(p,l){let out=[];p.forEach((a,i)=>{let b=p[(i+1)%p.length],s=val(l,a),t=val(l,b);if(s>=0)out.push(a);if(s>0&&t<0||s<0&&t>0)out.push(mix(a,b,s/(s-t)))});return out}
function roof(parts,{y,pitch=.46,over=.42,col=0x8d8a86,type=11,cap,ridge=.11,seed=.3}={}){
 let R=parts.map(({r,open=[],over:v=over,y:h=y,pitch:p=pitch})=>{
  let a=r[0]-v,b=r[1]+v,c=r[2]-v,e=r[3]+v,edge={'d-':[1,0,-a],'d+':[-1,0,b],'o-':[0,1,-c],'o+':[0,-1,e]}
  return {p,box:[[a,c],[b,c],[b,e],[a,e]],slopes:Object.entries(edge).filter(([k])=>!open.includes(k)).map(([k,l])=>({k,in:l,h:[l[0]*p,l[1]*p,l[2]*p+h]})),ends:open.map(k=>edge[k])}})
 const beyond=(i,h)=>R.flatMap((q,j)=>j===i?[]:[[...q.slopes.map(m=>less(m.h,h,j<i?1e-6:-1e-6)),...q.ends]]) // where the others are higher
 R.forEach((q,i)=>{let own=q.slopes.map(s=>q.slopes.reduce((p,m)=>m===s?p:clip(p,less(m.h,s.h)),q.box))
  q.slopes.forEach((s,n)=>{if(!big(own[n]))return
   let pieces=[own[n]];for(let hide of beyond(i,s.h))pieces=pieces.flatMap(p=>{if(!big(hide.reduce(clip,p)))return [p];let out=[];for(let l of hide){let o=clip(p,minus(l));if(big(o))out.push(o);p=clip(p,l)}return out})
   let k=Math.hypot(1,q.p),N=facing(-s.h[0],-s.h[1],1),u=s.k[0]==='d'?1:0;for(let p of pieces)face('shell',p.map(c=>P(...c,val(s.h,c))),N,col,type,p.map(c=>[c[u]+40,val(s.in,c)*k]),NOWIN,seed)})
  // ridges and hips, where they are not under another roof
  if(cap!==null)own.forEach((p,n)=>p.forEach((a,m)=>{let b=p[(m+1)%p.length],s=q.slopes[n].h,t=q.slopes.findIndex((v,j)=>j>n&&Math.abs(val(v.h,a)-val(s,a))<1e-4&&Math.abs(val(v.h,b)-val(s,b))<1e-4);if(t<0||span(a,b)<.05)return
   let bits=[[0,1]];for(let hide of beyond(i,s)){let lo=0,hi=1;for(let l of hide){let f=val(l,a),g=val(l,b);if(f<=0&&g<=0){hi=-1;break}if(f<0)lo=Math.max(lo,f/(f-g));else if(g<0)hi=Math.min(hi,f/(f-g))}if(hi>lo)bits=bits.flatMap(([c,e])=>[[c,Math.min(e,lo)],[Math.max(c,hi),e]].filter(([c,e])=>e-c>.01))}
   for(let [c,e] of bits){let f=mix(a,b,c),g=mix(a,b,e),l=span(f,g),w=[-(g[1]-f[1])/l*ridge,(g[0]-f[0])/l*ridge],top=v=>val(s,v)+ridge*.55
    for(let z of [1,-1]){let low=v=>{let c=[v[0]+w[0]*z,v[1]+w[1]*z];return P(...c,Math.min(...q.slopes.map(m=>val(m.h,c)))+.012)};face('shell',[P(...f,top(f)),P(...g,top(g)),low(g),low(f)],facing(w[0]*z,w[1]*z,ridge*2),cap??paint(col).multiplyScalar(.86),13)}}}))})
 return {at:(d,o)=>Math.max(...R.map(q=>q.ends.every(l=>val(l,[d,o])>=0)?Math.min(...q.slopes.map(s=>val(s.h,[d,o]))):-1e9))}}
const onRoof=(R,[a,b,c,e],{up=.1,thick=.07,col=0x20283a,type=15,kind='shell',seed=.3}={})=>{let q=[[a,c],[b,c],[b,e],[a,e]].map(([d,o])=>P(d,o,R.at(d,o)+up));roofSlope(store(kind,q[0][0],q[0][2]),q,paint(col),type,seed,thick)}
// a window lying in a roof, n panes wide along d
function roofWindow(R,[a,b,c,e],n=1){
 onRoof(R,[a,b,c,e],{up:.13,thick:.14,col:0xdedcd6,type:13})
 let [p,q,r,s]=outline([a+.05,b-.05,c+.05,e-.05]).map(([d,o])=>P(d,o,R.at(d,o)+.145)),v=[0,1,2].map(i=>p[i]-q[i]),w=[0,1,2].map(i=>r[i]-q[i]),N=[v[2]*w[1]-v[1]*w[2],v[0]*w[2]-v[2]*w[0],v[1]*w[0]-v[0]*w[1]],l=Math.hypot(...N)*Math.sign(N[1])
 face('shell',[q,p,s,r],N.map(k=>k/l),0xdedcd6,19,sheet(b-a,Math.hypot(...w)),[n,1,.025,0])}

// ---------------------------------------------------------------- balconies
// an outline cut into triangles, one corner after the other
function spread(p,fn){
 let s=Math.sign(area(p)),left=[...p],turns=(a,b,c)=>area([a,b,c])*s
 while(left.length>3){let n=left.length,k=left.findIndex((b,i)=>{let a=left[(i+n-1)%n],c=left[(i+1)%n];return turns(a,b,c)>1e-9&&!left.some(q=>q!==a&&q!==b&&q!==c&&turns(a,b,q)>-1e-9&&turns(b,c,q)>-1e-9&&turns(c,a,q)>-1e-9)})
  if(k<0)return;fn([left[(k+n-1)%n],left[k],left[(k+1)%n]]);left.splice(k,1)}
 fn(left)}
function deck(front,rear,y,{t=.28,col=WHITE,floor=0xcfc4b0,tiles=[.45,.45,0,.008],rail}={}){
 let p=[...front,...rear]
 spread(p,q=>{face('shell',q.map(c=>P(...c,y)),[0,1,0],floor,32,q.map(c=>[...c]),tiles);face('trim',q.map(c=>P(...c,y-t)),[0,-1,0],paint(col).multiplyScalar(.95),13,q.map(c=>[...c]))})
 if(rail?.solid)mould(front,y,[[0,-t],[0,rail.h-.07],[.05,rail.h-.07],[.05,rail.h],[-rail.solid-.05,rail.h],[-rail.solid-.05,rail.h-.07],[-rail.solid,rail.h-.07],[-rail.solid,0]],rail.col??col,{kind:'shell',type:8})
 else{mould(front,y,[[0,-t],[0,.02],[-.1,.02]],col,{kind:'shell',type:8});if(rail)railing(front.map((q,i)=>{let e=along(front[Math.max(0,i-1)],front[Math.max(1,i)]);return [q[0]+e.u[1]*.06,q[1]-e.u[0]*.06]}),y+.02,rail)}}
// points on a curve from a to b that stands out by `out` in the middle, to the left of the way
const bow=(a,b,out,n=8)=>{let l=span(a,b),m=[-(b[1]-a[1])/l*out,(b[0]-a[0])/l*out];return Array.from({length:n+1},(_,i)=>{let k=i/n,p=mix(a,b,k),s=4*k*(1-k);return [p[0]+m[0]*s,p[1]+m[1]*s]})}

// ---------------------------------------------------------------- terraces and pools
const LOOKS={tile:[0xd8cbb4,32,[.5,.5,0,.01]],slabs:[0xc9c4b8,32,[.9,.9,0,.014]],setts:[0x9a7f74,32,[.2,.1,.5,.014]],brick:[0xa8604c,32,[.22,.11,.5,.012]],lawn:[0x86a04a,26],timber:[0x9a8d7c,32,[2.4,.14,.37,.012]],concrete:[0xbdb7aa,8],setts2:[0x857f7a,32,[.2,.1,.5,.014]]}
function terraces(list){
 let Z=list.map(z=>({...z,p:z.r?outline(z.r):ordered(z.p),wet:(z.pools||[]).map(q=>ordered(typeof q[0]==='number'?outline(q):q))}))
 let floorAt=(d,o)=>{for(let i=Z.length;i--;)if(within(Z[i].p,d,o))return Z[i].y;return NaN}
 let xs=Z.flatMap(z=>z.p.map(q=>at(...q))),entry=[Math.min(...xs.map(q=>q[0])),Math.max(...xs.map(q=>q[0])),Math.min(...xs.map(q=>q[1])),Math.max(...xs.map(q=>q[1])),(x,z)=>floorAt(...back(x,z))]
 CITY.shelves=[...CITY.shelves||[],entry];FLOORS.push(entry);for(let z of Z)for(let q of z.wet)CITY.basins.push(q.map(c=>at(...c)))
 let cuts=Z.flatMap(z=>{let out=[];if(z.p.length===4&&z.r)out.push(z.p);else spread(z.p,q=>out.push(q));return out.map(p=>[p.map(q=>at(...q))])})
 function edges(z,i){
  let {p,y,edge=[0xcfc9bd,8],bare=[]}=z
  p.forEach((a,k)=>{if(bare===true||bare.includes(z.r?['o-','d-','o+','d+'][k]:k))return
   let b=p[(k+1)%p.length],w=along(a,b),ts=new Set([0,w.L]);for(let s=1.6;s<w.L-.4;s+=1.6)ts.add(s)
   for(let q of Z)if(q!==z)for(let c of q.p){let v=[c[0]-a[0],c[1]-a[1]],t=v[0]*w.u[0]+v[1]*w.u[1];if(t>.05&&t<w.L-.05&&Math.abs(v[0]*w.u[1]-v[1]*w.u[0])<.12)ts.add(t)}
   let T_=[...ts].sort((p,q)=>p-q),out=t=>[a[0]+w.u[0]*t-w.u[1]*.06,a[1]+w.u[1]*t+w.u[0]*.06],plate=(s,e,l0,l1,h0,h1,n)=>face('shell',[w.p(s,l0),w.p(e,l1),w.p(e,h1),w.p(s,h0)],n,edge[0],edge[1],[[s,0],[e,0],[e,h1-l1],[s,h0-l0]])
   for(let j=1;j<T_.length;j++){let s=T_[j-1],e=T_[j],next=floorAt(...out((s+e)/2)),g0=next===next?next:nat(...out(s)),g1=next===next?next:nat(...out(e)),deep=next===next?.02:.35
    if(Math.min(g0,g1)<y-.03)plate(s,e,Math.min(g0,y)-deep,Math.min(g1,y)-deep,y,y,w.n)
    if(next!==next&&Math.max(g0,g1)>y+.02)plate(s,e,y,y,Math.max(g0,y)+.05,Math.max(g1,y)+.05,w.n.map(v=>-v))}})}
 function draw(){
  Z.forEach((z,i)=>{let [col,type,win=NOWIN]=typeof z.look==='object'?z.look:LOOKS[z.look||'slabs']
   let ring=z.p.map(q=>new T.Vector2(...q)),holes=z.wet.map(p=>p.map(q=>new T.Vector2(...q))),all=[...z.p,...z.wet.flat()]
   for(let t of T.ShapeUtils.triangulateShape(ring,holes)){let q=t.map(k=>all[k]);face('shell',q.map(c=>P(...c,z.y)),[0,1,0],col,type,q.map(c=>z.across?[c[1],c[0]]:[...c]),win,.3+i*.07)}
   edges(z,i)
   for(let p of z.wet)water(p,z.y,z.coping,{col:z.water})})}
 return {cuts,draw,at:floorAt}}
// water that lies a hand's breadth below the edge, and the coping round it
function water(p,y,coping=0xe9e2d2,{col=0x35b7cf,down=.12,wide=.3}={}){
 mould(p,y,[[wide,-.02],[wide,.035],[0,.035],[0,-.3]],coping,{ring:true,type:8,kind:'shell'})
 spread(p,q=>face('shell',q.map(c=>P(...c,y-down)),[0,1,0],col,31,q.map(c=>[...c]),NOWIN,hash(...p[0])))}

// ---------------------------------------------------------------- what stands about
// the row for the table of buildings. From far away it is a plain block of so many floors over the first corner of its outline.
// solid: the lines that stop a car, if they are others than the outline. All of that has to be in sight for its details to go
const row=(ring,floors,colour,draw,solid)=>{let p=ring.map(q=>at(...q).map(v=>Math.round(v*100)/100)),b=[floors,Math.round(Math.abs(area(ring))),p,'',999,'local'];b.paint=colour;b.draw=draw;
 b.carWalls=(solid||p.map((q,i)=>[ring[i],ring[(i+1)%ring.length]])).map(([a,c])=>[at(...a),at(...c)])
 let all=[...p,...b.carWalls.flat()],[x0,x1]=[Math.min,Math.max].map(f=>f(...all.map(q=>q[0]))),[z0,z1]=[Math.min,Math.max].map(f=>f(...all.map(q=>q[1])));b.reach=[(x0+x1)/2,(z0+z1)/2,Math.hypot(x1-x0,z1-z0)/2+3];return b}
const pipe=(d,o,y0,y1,col=PALE)=>box(d,o,y0,y1-y0,.09,.09,col,{type:13,bottom:false})
function chair(d,o,y,turn=0,col=0xe8e4da){let [x,z]=at(d,o),n=toWorld(Math.cos(turn),Math.sin(turn)),s=store('trim',x,z);block(s,x,z,y+.2,.2,.62,.62,...n,paint(col),13);block(s,x-n[0]*.27,z-n[1]*.27,y+.4,.36,.62,.1,...n,paint(col),13);for(let k of [-1,1])block(s,x+n[1]*.29*k,z-n[0]*.29*k,y,.56,.07,.6,...n,paint(0x6a5a48),13)}
function lounger(d,o,y,turn=0,col=0xf0ede4){let [x,z]=at(d,o),n=toWorld(Math.cos(turn),Math.sin(turn)),s=store('trim',x,z),q=(a,b,h)=>[x+n[0]*a+n[1]*b,y+h,z+n[1]*a-n[0]*b];block(s,x+n[0]*.3,z+n[1]*.3,y+.2,.12,.62,1.3,...n,paint(col),13)
 for(let [n1,f] of [[[-n[0]*.5,.86,-n[1]*.5],0],[[n[0]*.5,-.86,n[1]*.5],-.06]])face('trim',[q(-.34,-.31,.3+f),q(-.34,.31,.3+f),q(-.98,.31,.72+f),q(-.98,-.31,.72+f)],n1,col,13);block(s,x+n[0]*.3,z+n[1]*.3,y,.2,.5,1.2,...n,paint(0x7d6a55),13)}
function table(d,o,y,l=1.8,w=.9,turn=0,col=0x8a6a4c){let [x,z]=at(d,o),n=toWorld(Math.cos(turn),Math.sin(turn)),s=store('trim',x,z);block(s,x,z,y+.7,.06,w,l,...n,paint(col),21);for(let a of [-1,1])for(let b of [-1,1])block(s,x+n[0]*a*(l/2-.1)+n[1]*b*(w/2-.1),z+n[1]*a*(l/2-.1)-n[0]*b*(w/2-.1),y,.7,.07,.07,...n,paint(col),13)}
function parasol(d,o,y,r=1.4,col=0xefe9dc){let M=CITY.mason,[x,z]=at(d,o);M.level(0);M.turned('trim',x,z,[[.03,y],[.03,y+2.3]],6,0x8a8478,13);M.turned('trim',x,z,[[r,y+2.05],[.05,y+2.6]],8,paint(col).getHex(),13);M.turned('trim',x,z,[[.05,y+2.54],[r,y+2.05]],8,paint(col).multiplyScalar(.8).getHex(),13)}
return {P,face,box,bar,round,wall,walls,closed,outline,mould,parapet,railing,roof,onRoof,roofWindow,deck,bow,terraces,water,row,pipe,chair,lounger,table,parasol,facing,nat,paint,spread,WHITE,PALE}}
}
