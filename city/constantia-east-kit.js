'use strict'
// What the hand-made places in the eastern half of Constantia are put together from: white houses with a straight roof between
// two raised gables, roofs on posts along a wall, windows with small panes, flat-roofed parts and low walls beside a road.
// Used by city/constantia-village.js and the other city/constantia-east files, which are loaded after this one.
;(()=>{
const {at3,ahead,aside,face,glazed,box_,look,level,words}=CITY.mason,up=[0,1,0],FLAT=[1,1,1,1]
const WHITE=0xf1eee6,TRIM=0xfbf9f3,GREEN=0x5d8b70,FRAMES=0x34393b,POST=0x3a4140,PLINTH=0x8f918e,PAVING=0x9c7a66
// `f` is a grid with a along the building and b into it, `g` the height of its ground floor. Heights are counted from there
CITY.houseKit=(f,g,style={})=>{
 const {wall:WALL=WHITE,roof:ROOF=GREEN,frame:FRAME=FRAMES,eave:EAVE=4.6,rise:RISE=4,type:TYPE=21}=style
 const P=(a,b,y)=>{let [x,z]=f.at(a,b);return [x,g+y,z]},at=(kind,p,out,c,t=8,win)=>face(kind,p.map(q=>P(...q)),out,c,t,win),A=s=>ahead(f,s),B=s=>aside(f,s)
 const box=(a,b,y,w,h,d,c,t=8,kind='trim')=>{level(g);box_(kind,f,a,b,y,w,h,d,c,t);level(0)} // w along a, d along b
 const wallA=(b,a0,a1,y0,y1,s,c=WALL,t=8,kind='shell')=>at(kind,[[a0,b,y0],[a1,b,y0],[a1,b,y1],[a0,b,y1]],A(s),c,t)
 const wallB=(a,b0,b1,y0,y1,s,c=WALL,t=8,kind='shell')=>at(kind,[[a,b0,y0],[a,b1,y0],[a,b1,y1],[a,b0,y1]],B(s),c,t)
 const slab=(a0,a1,b0,b1,y,c,t=8,kind='trim')=>at(kind,[[a0,b0,y],[a1,b0,y],[a1,b1,y],[a0,b1,y]],up,c,t,kind==='trim'?FLAT:undefined)
 // A house whose roof runs along a, from a0 to a1. `ends` tells which of its two ends has a raised gable
 function barn(a0,a1,b0,b1,{eave=EAVE,rise=RISE,roof=ROOF,wall=WALL,over=.4,ends=[1,1],foot=-3.6,type=TYPE,apex=1,gutter=TRIM,skin=8}={}){
  let m=(b0+b1)/2,w=(b1-b0)/2,k=rise/w,T=.38
  for(let [b,s] of [[b0,-1],[b1,1]]){let n=A(s),e=m+s*(w+over),y=eave-over*k;wallA(b,a0,a1,foot,eave,s,wall,skin)
   at('shell',[[a0,e,y],[a1,e,y],[a1,m,eave+rise],[a0,m,eave+rise]],[n[0]*rise,w,n[2]*rise],roof,type);at('trim',[[a0,e,y-.17],[a1,e,y-.17],[a1,e,y+.03],[a0,e,y+.03]],n,gutter)}
  for(let [a,s,on] of [[a0,-1,ends[0]],[a1,1,ends[1]]]){let q=on?.5:0,e=eave+q,t=eave+rise+q,i=a-s*T
   at('shell',[[a,b0,foot],[a,b1,foot],[a,b1,e],[a,m,t],[a,b0,e]],B(s),wall,skin);if(!on)continue
   for(let r of [-1,1]){let b=m+r*w,n=A(r)
    at('shell',[[i,b,eave-.2],[i,m,eave+rise-.2],[i,m,t],[i,b,e]],B(-s),wall,skin)
    at('shell',[[a+s*.1,b+r*.12,e-.06],[i-s*.05,b+r*.12,e-.06],[i-s*.05,m,t],[a+s*.1,m,t]],[n[0]*rise,w,n[2]*rise],TRIM)
    at('trim',[[a+s*.1,b+r*.12,e-.32],[a+s*.1,m,t-.26],[a+s*.1,m,t],[a+s*.1,b+r*.12,e-.06]],B(s),TRIM)
    box(a-s*.14,b-r*.3,e-.4,.66,.66,1.1,TRIM,8,'shell')} // the step at its foot
   if(apex){box(a-s*.14,m,t-.42,.66,.85,1.7,TRIM,8,'shell');box(a-s*.14,m,t+.43,.5,.26,.6,TRIM)}}}
 // the same with the roof along b
 const turn=()=>CITY.houseKit(look(f,0,0,3),g,style),barnB=(a0,a1,b0,b1,o)=>turn().barn(b0,b1,-a1,-a0,o)
 // walls round a flat roof
 function block(a0,a1,b0,b1,h,{wall=WALL,top=0xc9c8c2,rim=.35,foot=-3.6,cap=TRIM}={}){
  for(let [b,s] of [[b0,-1],[b1,1]])wallA(b,a0,a1,foot,h+rim,s,wall);for(let [a,s] of [[a0,-1],[a1,1]])wallB(a,b0,b1,foot,h+rim,s,wall)
  slab(a0,a1,b0,b1,h,top,10,'shell');if(cap){for(let b of [b0,b1])box((a0+a1)/2,b,h+rim,a1-a0+.2,.1,.32,cap);for(let a of [a0,a1])box(a,(b0+b1)/2,h+rim,.32,.1,b1-b0+.2,cap)}}
 // A wall of the house as seen from outside. Side 0 looks against b, 1 along b, 2 against a and 3 along a; u is counted along it
 // from the point a, b, and o is how far a thing stands out from it
 function on(a,b,side){
  let w=look(f,a,b,side),Q=(u,o,y)=>{let [x,z]=w.at(u,-o);return [x,g+y,z]},n=ahead(w,-1),part=(kind,p,out,c,t=8,win)=>face(kind,p.map(q=>Q(...q)),out,c,t,win)
  let W={Q,n,part,
   pane(u,l,y0,y1,nx=2,ny=3,c=FRAME,o=.06){glazed('trim',[Q(u-l/2,o,y0),Q(u+l/2,o,y0),Q(u+l/2,o,y1),Q(u-l/2,o,y1)],n,nx,ny,c,.05)},
   box(u,y,l,h,d,c=TRIM,t=8,o=0,kind='trim'){level(g);box_(kind,w,u,-o-d/2,y,l,h,d,c,t);level(0)},
   sash(u,l,y0,y1,nx=3,ny=4,c){W.box(u,y0-.14,l+.3,.14,.14);W.pane(u,l,y0,y1,nx,ny,c)},
   text(t,u,y,l,h,c){level(g);words(t,w,u,y,l,h,c);level(0)},
   // a roof on posts in front of it, from u0 to u1 and d deep: `hi` at the wall, `lo` over the posts
   stoep(u0,u1,d,hi,lo,{every=4.2,roof=ROOF,post=POST,plinth=PLINTH,floor=PAVING,thick=.16,first=.3,last=.3}={}){
    part('shell',[[u0,d,lo],[u1,d,lo],[u1,0,hi],[u0,0,hi]],[n[0]*.4,1,n[2]*.4],roof,21);part('trim',[[u0,d,lo-.17],[u1,d,lo-.17],[u1,d,lo+.03],[u0,d,lo+.03]],n,TRIM)
    W.box((u0+u1)/2,lo-.36,u1-u0-.2,.2,.14,post,8,d-.4);if(floor!==null)part('trim',[[u0,d,.03],[u1,d,.03],[u1,0,.03],[u0,0,.03]],up,floor,20,FLAT)
    let l=u1-u0-first-last,m=Math.max(1,Math.round(l/every));for(let i=0;i<=m;i++){let u=u0+first+l*i/m,[x,z]=w.at(u,-d+.33)
     W.box(u,-.3,thick,lo+.1,thick,post,8,d-.33-thick/2);if(plinth!==null)W.box(u,-.5,.46,1.2,.46,plinth,8,d-.56);furniture.push([x,z,x,z,plinth===null?.12:.24,false])}}}
  return W}
 return {f,g,P,at,A,B,box,wallA,wallB,slab,barn,barnB,block,on,turn}}
// the four walls of a rectangle on a grid, for what stops a car
CITY.houseKit.rect=(f,a0,a1,b0,b1)=>{let p=[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>f.at(...q));return p.map((q,i)=>[q,p[(i+1)%4]])}
// the highest ground under a rectangle, where its floor lies
CITY.houseKit.floor=(f,a0,a1,b0,b1)=>{let h=-1e9;for(let a of [a0,(a0+a1)/2,a1])for(let b of [b0,(b0+b1)/2,b1])h=Math.max(h,townGnd(...f.at(a,b)));return h+.06}
// A line cut into stretches no longer than `step`, each with its middle and reach, for things that are only drawn close by
CITY.stretches=(line,step=24)=>{
 let out=[];for(let i=1;i<line.length;i++){let [a,b]=[line[i-1],line[i]],l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(l/step));for(let k=0;k<n;k++){let P=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],p=P(k/n),q=P((k+1)/n);out.push({p,q,l:l/n,x:(p[0]+q[0])/2,z:(p[1]+q[1])/2,r:l/n/2+1})}}
 return out}
// A low plastered wall along a line on the ground, with a coping, and railings on top of it if `rail` says how high. It follows the ground
CITY.lowWall=({p,q,l},{h=.9,c=0xefece4,cap=0xf8f6ef,wide=.26,rail=0,bars=0x23282a}={})=>{
 let f=CITY.mason.grid(p[0],p[1],q[0]-p[0],q[1]-p[1]),n=Math.max(1,Math.round(l/3)),G=Array.from({length:n+1},(_,i)=>townGnd(...f.at(l*i/n,0)))
 for(let i=0;i<n;i++){let a=l*i/n,b=l*(i+1)/n,Q=(u,o,y)=>{let [x,z]=f.at(u,o);return [x,(u===a?G[i]:G[i+1])+y,z]},w=wide/2
  for(let s of [-1,1]){face('trim',[Q(a,s*w,-.4),Q(b,s*w,-.4),Q(b,s*w,h),Q(a,s*w,h)],ahead(f,s),c);face('trim',[Q(a,s*(w+.04),h),Q(b,s*(w+.04),h),Q(b,s*(w+.04),h+.08),Q(a,s*(w+.04),h+.08)],ahead(f,s),cap)}
  face('trim',[Q(a,-w-.04,h+.08),Q(b,-w-.04,h+.08),Q(b,w+.04,h+.08),Q(a,w+.04,h+.08)],up,cap)
  if(rail){face('rail',[Q(a,0,h+.08),Q(b,0,h+.08),Q(b,0,h+rail),Q(a,0,h+rail)],ahead(f,1),bars,17);level(G[i]);box_('trim',f,a+.04,0,h,.08,rail+.06,.08,bars);level(0)}}
 for(let [u,s,k] of [[0,-1,0],[l,1,n]]){let Q=(o,y)=>{let [x,z]=f.at(u,o);return [x,G[k]+y,z]};face('trim',[Q(-wide/2,-.4),Q(wide/2,-.4),Q(wide/2,h+.08),Q(-wide/2,h+.08)],aside(f,s),c)}
 furniture.push([...p,...q,wide/2,false])}
})()
