'use strict'
// Streets built plot by plot. A street file gives this kit a line to measure from and lists what stands on every plot:
// the wings of the house with their roofs, and the walls, fences and gates as unbroken lines from corner to corner.
// city/finsbury.js is the first street made with it. Load this file before the streets that use it.
//
// Places are [d, o] in metres: d runs along the street, o is the distance to the right of it. Heights are above the ground.
//
// House: a list of wings, each a rectangle {r:[d0,d1,o0,o1], h: height of the eaves, f: storeys, roof: 'hip' | 'gable' |
//  'flat' | 'lean', col: roof colour, wall: wall colour}. Wings may overlap: that is how L and T shapes and valleys are made.
//  Also: y lifts a wing off the ground (dormers, rooms over a drive), run:'d'|'o' the way the ridge goes, pitch, tile: roof
//  pattern, win:[bay, share, sill, head] or 0, dark: window frames, doors:[[side, place, width, height, colour]] with side
//  'd-','d+','o-','o+', then its pattern and the colour of its frame if need be, front:[[side, place, colour]] the front door, on:[[d0,d1,o0,o1,'solar'|'glass']] things lying on the roof, post:1 for a roof on posts,
//  and base: colour of the rough stone it stands on.
//  For houses on a slope: a house with stand:[d,o] has every floor counted from the ground at that spot, stone: a wing of
//  rubble in its wall colour, wins:{side: win} other windows on one side, skins:[[side, from, to, y0, y1, colour, facade type, window]]
//  things lying against a wall such as louvres and glass fronts, decks:[[side, from, to, y, depth, 'glass'|'bars'|'solid'|0, colour]]
//  balconies, or canopies without a railing, and rail:'glass'|'bars' round a flat roof that is a terrace.
//  stops:[[[d,o],[d,o]]] are lines beside a wing that stop a car, for what more() draws there.
// Line: [[d, o, kind, options], ..., [d, o]]. Each point says what runs from it to the next one, so a line has no holes
//  unless one is asked for with 'open'. Kinds: wall, panel, hedge, bars, mesh, fence, gate, house (a building closes it), open.
//  stone:1 makes a wall of rubble, in its own colour. plinth: a foot of rubble so high, or a plain one in the
//  colour rock. terrace:1 lets a wall go up a slope in steps.
//  leaves: a list of colours for the leaves of a hedge. rail:.3 puts a row of small columns with a beam over them on top of a
//  panel, that much higher.
//  zap:1 puts an electric fence on top, on a house the height it starts at. For whole plots use electrify(line, plots).
// face: 1 or -1 grows leaves on one side only, the side seen from the street.
// slim: 1 gives bars on a low wall thin steel posts instead of pillars. post: the colour of the posts of bars, gates and mesh.
// sparse: 1 makes long bushes longer, gives electric fences fewer wires and posts and leaves out twigs hidden by leaves, where many streets of this kind stand together.
const cones={}
CITY.wired=new Map() // every stretch of electric fence there is: index.html gives a shock to whoever touches one
CITY.basins=[] // the outlines of pools that streets bring along: see CITY.wet in city/city.js
CITY.kit=(O,U,{sparse=0}={})=>{
const at=(d,o)=>[O[0]+d*U[0]-o*U[1],O[1]+d*U[1]+o*U[0]],back=(x,z)=>[(x-O[0])*U[0]+(z-O[1])*U[1],(z-O[1])*U[0]-(x-O[0])*U[1]]
const along=Math.atan2(U[0],U[1]),toWorld=(a,b)=>[a*U[0]-b*U[1],a*U[1]+b*U[0]] // a direction in [d, o] as one in the world
const level=(d,o)=>gnd(...at(d,o)),span=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
const PALE=0xf1eee6

// ---------------------------------------------------------------- houses
const SIDES=[['o-',r=>[[r[1],r[2]],[r[0],r[2]]],[0,-1]],['o+',r=>[[r[0],r[3]],[r[1],r[3]]],[0,1]],['d-',r=>[[r[0],r[2]],[r[0],r[3]]],[-1,0]],['d+',r=>[[r[1],r[3]],[r[1],r[2]]],[1,0]]]
const floorOf=h=>{let g=h.stand?[level(...h.stand)-.06]:[];for(let w of h)if(!w.y)for(let d of [w.r[0],w.r[1]])for(let o of [w.r[2],w.r[3]])g.push(level(d,o));let own=g[0];g.sort((a,b)=>a-b);return [(h.stand?own:g[Math.floor(g.length*.7)])+.12,g[0]-1]}
// how high the roof of a wing is over a point, counted from its eaves
function rise(w,d,o){
 let [a,b,c,e]=w.r,p=w.pitch??.62,x=Math.min(d-a,b-d),y=Math.min(o-c,e-o),ridge=w.run||(b-a>=e-c?'d':'o')
 return w.roof==='hip'?p*Math.min(x,y):w.roof==='gable'?p*(ridge==='d'?y:x):0}
function wing(w,all,base,foot){
 // a garage stands on the drive in front of its doors, whatever the floor of the house is
 if(!w.y&&w.doors&&!all.stand&&w.floor===undefined){let [n]=w.doors[0],q=n[0]==='o'?[0,.5,1].map(k=>[w.r[0]+(w.r[1]-w.r[0])*k,w.r[n==='o+'?3:2]]):[0,.5,1].map(k=>[w.r[n==='d+'?1:0],w.r[2]+(w.r[3]-w.r[2])*k]);base=Math.max(...q.map(p=>level(...p)))+.04}
 let [a,b,c,e]=w.r,y0=base+(w.y||0),top=y0+w.h,f=w.f??Math.max(1,Math.round(w.h/3)),fh=w.h/f,seed=hash(a,c),paint=C3(w.wall??PALE).multiplyScalar(.92),proud=.007*(all.indexOf(w)+1),s=store('shell',...at((a+b)/2,(c+e)/2)),win=w.win===undefined?[3.1,.5,.9,2.2]:w.win,type=w.dark?1:4
 // proud: where two wings are in one line, or a chimney is, each has its own plane
 // a stretch of wall is bare where another wing stands against it
 let buried=(d,o,y)=>all.some(v=>v!==w&&!v.post&&d>v.r[0]-.05&&d<v.r[1]+.05&&o>v.r[2]-.05&&o<v.r[3]+.05&&y<(v.y||0)+v.h-.3&&y>(v.y||0)-.1)
 for(let [name,ends,n] of SIDES){
  let [p,q]=ends(w.r),L=span(p,q),N=toWorld(...n),steps=Math.max(1,Math.round(L/.5)),doors=(w.doors||[]).filter(k=>k[0]===name),front=w.y?[]:(w.front||[]).filter(k=>k[0]===name),look=w.wins?.[name]??win
  // a door of another wing in the same line needs its room in this wall too
  let face={'o-':2,'o+':3,'d-':0,'d+':1}[name],near=all.filter(v=>!v.y&&!w.y&&Math.abs(v.r[face]-w.r[face])<.45),wide=near.flatMap(v=>v.doors||[]).filter(k=>k[0]===name),slim=near.flatMap(v=>v.front||[]).filter(k=>k[0]===name)
  let put=(k0,k1,l,h,open,under)=>{let m=mix(p,q,(k0+k1)/2/steps),[x,z]=at(...m),len=(k1-k0)/steps*L;panel(s,x+N[0]*proud,z+N[1]*proud,l,h,len+2*proud,...N,under?w.base?C3(w.base):paint.clone().multiplyScalar(w.stone?1:.84):paint,open?look:NOWIN,[open?type:under&&w.base?18:w.stone?25:w.brick?20:8,seed,w.dark?1:0,w.brick?1:.2],fh,0,len,open?l:y0-1)}
  if(!w.y)put(0,steps,foot,y0,false,true)
  let bare=(m,k)=>!buried(m[0]+n[0]*.2,m[1]+n[1]*.2,(w.y||0)+k*fh+1.2)&&!(k===0&&(wide.some(t=>Math.abs((name[0]==='o'?m[0]:m[1])-t[1])<t[2]/2+.5)||slim.some(t=>Math.abs((name[0]==='o'?m[0]:m[1])-t[1])<1.1)))
  if(all.fine)all.fine.side({w,name,p,q,n,y0,fh,f,doors,look,paint,free:bare,proud}) // see city/strathmore-finish.js
  else for(let k=0;k<f;k++){let l=y0+k*fh,free=i=>bare(mix(p,q,(i+.5)/steps),k)
   for(let i=0,j;i<steps;i=j){j=i+1;let v=free(i);while(j<steps&&free(j)===v)j++;put(i,j,l,l+fh,!!look&&v&&(j-i)/steps*L>1.5,false)}}
  if(!all.fine)for(let [,m,wide,high,col,kind=6,frame=PALE] of doors){let [x,z]=name[0]==='o'?at(m,p[1]):at(p[0],m),t=store('trim',x,z);block(t,x+N[0]*.02,z+N[1]*.02,y0-.1,high+.24,wide+.24,.1,...N,C3(frame),13);panel(t,x+N[0]*.08,z+N[1]*.08,y0,y0+high,wide,...N,C3(col),NOWIN,[kind,seed,0,0],high)}
  let spot=(m,k)=>{let [x,z]=name[0]==='o'?at(m,p[1]):at(p[0],m);return [x+N[0]*k,z+N[1]*k]}
  for(let [,m0,m1,l,h,col,kind=21,view=NOWIN] of (w.skins||[]).filter(k=>k[0]===name)){let c=spot((m0+m1)/2,.09);panel(store('trim',...c),...c,y0+l,y0+h,m1-m0,...N,C3(col),view,[kind,seed,0,0],h-l)}
  for(let look of (w.decks||[]).filter(k=>k[0]===name)){
   let [,m0,m1,y,out,kind,col]=look
   if(all.fine){all.fine.balcony(w,all,name,(m,k)=>name[0]==='o'?[m,p[1]+n[1]*k]:[p[0]+n[0]*k,m],y0,look);continue}
   let c=spot((m0+m1)/2,out/2),t=store('trim',...c);block(t,...c,y0+y-.2,.2,m1-m0,out,...N,C3(col??w.wall??PALE).multiplyScalar(.95),13)
   if(kind)for(let [a,b,n] of [[spot(m0,out-.06),spot(m1,out-.06),N],[spot(m0,.04),spot(m0,out-.06),0],[spot(m1,.04),spot(m1,out-.06),0]])railing(a,b,y0+y,kind,col??w.wall)}
  for(let [,m,col] of front){let P=name[0]==='o'?[m,p[1]]:[p[0],m];door(P,n,y0,col,seed,all.some(v=>v!==w&&(v.post||Math.abs((v.y||0)+v.h-2.5)<.75)&&v.r[0]<P[0]+n[0]*.5+.96&&v.r[1]>P[0]+n[0]*.5-.96&&v.r[2]<P[1]+n[1]*.5+.96&&v.r[3]>P[1]+n[1]*.5-.96))}}
 let up=(d,o,y)=>{let [x,z]=at(d,o);return [x,y,z]},col=C3(w.col??0x6a6864)
 if(w.roof==='flat'){ // the walls go up past the roof and are capped
  let ring=[[a,c],[b,c],[b,e],[a,e]].map(q=>at(...q)),k=area2(ring)>0?1:-1
  if(w.rim!==0)parapetRing(s,store('trim',...ring[0]),ring,k,top,w.rim??.35,paint,C3(w.cap??PALE),seed);else block(s,...at((a+b)/2,(c+e)/2),top-.06,.16,b-a+.5,e-c+.5,...toWorld(0,1),col,10,seed)
  if(w.rim!==0)block(s,...at((a+b)/2,(c+e)/2),top-.2,.22,b-a-.1,e-c-.1,...toWorld(0,1),col,10,seed,false)
  if(w.rail){let q=[[a+.1,c+.1],[b-.1,c+.1],[b-.1,e-.1],[a+.1,e-.1]].map(k=>at(...k));q.forEach((k,i)=>railing(k,q[(i+1)%4],top+(w.rim===0?.1:w.rim??.35),w.rail,PALE,1.05-(w.rim??.35)))}}
 else{
  let v=w.over??.45,p=w.pitch??.62,tile=w.tile??11,A=[a-v,b+v,c-v,e+v],low=top-p*v,ridge=w.run||(b-a>=e-c?'d':'o'),half=(ridge==='d'?A[3]-A[2]:A[1]-A[0])/2,Y=low+p*half,H=w.roof==='hip'?half:0,quads,caps
  if(w.roof==='lean'){let [n]=w.to||['o+'],hi=low+p*((n[0]==='o'?e-c:b-a)+2*v),t=(d,o)=>up(d,o,(n==='o+'?o>e:n==='o-'?o<c:n==='d+'?d>b:d<a)?hi:low);quads=[[t(A[0],A[2]),t(A[1],A[2]),t(A[1],A[3]),t(A[0],A[3])]];caps=[]}
  else if(ridge==='d'){let m=(c+e)/2,P=[A[0]+H,m],Q=[A[1]-H,m];quads=[[[A[0],A[2]],[A[1],A[2]],Q,P],[[A[0],A[3]],[A[1],A[3]],Q,P]];if(H)quads.push([[A[0],A[2]],[A[0],A[3]],P],[[A[1],A[2]],[A[1],A[3]],Q]);caps=[P,Q]}
  else{let m=(a+b)/2,P=[m,A[2]+H],Q=[m,A[3]-H];quads=[[[A[0],A[2]],[A[0],A[3]],Q,P],[[A[1],A[2]],[A[1],A[3]],Q,P]];if(H)quads.push([[A[0],A[2]],[A[1],A[2]],P],[[A[0],A[3]],[A[1],A[3]],Q]);caps=[P,Q]}
  for(let q of quads)roofSlope(s,w.roof==='lean'?q:q.map((r,i)=>up(...r,i<2?low:Y)),col,tile,seed,.1)
  if(caps.length){let t=col.clone().multiplyScalar(.82),line=(p,y,q,Y)=>{let [x,z]=at(...p),[u,v]=at(...q);beam(t.getHex(),x,y+.03-gnd(x,z),z,u,Y+.03-gnd(u,v),v,.2)},[P,Q]=caps
   if(span(P,Q)>.4)line(P,Y,Q,Y);if(H)for(let [d,o] of [[A[0],A[2]],[A[1],A[2]],[A[0],A[3]],[A[1],A[3]]])line([d,o],low,Math.hypot(P[0]-d,P[1]-o)<Math.hypot(Q[0]-d,Q[1]-o)?P:Q,Y)}
  if(w.roof==='gable')for(let g of [0,1]){let n=toWorld(...(ridge==='d'?[g?1:-1,0]:[0,g?1:-1])),q=ridge==='d'?[[w.r[g],g?e:c],[w.r[g],g?c:e],[w.r[g],(c+e)/2]]:[[g?a:b,w.r[2+g]],[g?b:a,w.r[2+g]],[(a+b)/2,w.r[2+g]]],l=span(q[0],q[1]),r=p*l/2
   let t=w.shingle?C3(w.shingle):paint,fill=(k0,k1,col,type)=>side(s,k1===1?[up(...mix(q[0],q[2],k0),top+r*k0),up(...mix(q[1],q[2],k0),top+r*k0),up(...q[2],top+r)]:[up(...mix(q[0],q[2],k0),top+r*k0),up(...mix(q[1],q[2],k0),top+r*k0),up(...mix(q[1],q[2],k1),top+r*k1),up(...mix(q[0],q[2],k1),top+r*k1)],[n[0],0,n[1]],col,k1===1?[[l*k0/2,3+r*k0],[l-l*k0/2,3+r*k0],[l/2,3+r]]:[[l*k0/2,3+r*k0],[l-l*k0/2,3+r*k0],[l-l*k1/2,3+r*k1],[l*k1/2,3+r*k1]],NOWIN,[type,seed,0,0])
   if(w.shingle){fill(0,.45,paint,8);fill(.45,1,t,11)}else fill(0,1,paint,8)
   if(w.barge!==undefined){let x=ridge==='d'?(g?b+v:a-v):0;for(let i of [0,1]){let P=ridge==='d'?[x,i?A[3]:A[2]]:[i?A[1]:A[0],g?e+v:c-v],Q=ridge==='d'?[x,(c+e)/2]:[(a+b)/2,g?e+v:c-v],[X,Z]=at(...P),[X2,Z2]=at(...Q);beam(w.barge,X,low-.05-gnd(X,Z),Z,X2,Y-.05-gnd(X2,Z2),Z2,.2)}}}
  for(let [d0,d1,o0,o1,what] of w.on||[]){let P=(d,o)=>up(d,o,top+rise(w,d,o)+(what==='solar'?.16:.1));roofSlope(store('trim',...at(d0,o0)),[P(d0,o0),P(d1,o0),P(d1,o1),P(d0,o1)],C3(what==='solar'?0x20283a:0x55646c),what==='solar'?15:13,seed,.05)}}
 if(w.roof==='flat')for(let [d0,d1,o0,o1,what] of w.on||[]){let y=top+.12,q=[[d0,o0],[d1,o0],[d1,o1],[d0,o1]].map(p=>up(...p,y+(what==='solar'&&p[1]===o0?.35:.1)));roofSlope(store('trim',...at(d0,o0)),q,C3(what==='solar'?0x20283a:0x55646c),what==='solar'?15:13,seed,.05)}}
// a railing between two points of the world, y its height above the sea
function railing(a,b,y,kind,col=PALE,h=1){
 let L=span(a,b),n=[(b[1]-a[1])/L,0,-(b[0]-a[0])/L];if(L<.1)return
 if(kind==='solid')return void block(store('trim',...a),(a[0]+b[0])/2,(a[1]+b[1])/2,y,h,L,.12,n[0],n[2],C3(col).multiplyScalar(.95),8)
 side(store('rail',...a),[[a[0],y,a[1]],[b[0],y,b[1]],[b[0],y+h,b[1]],[a[0],y+h,a[1]]],n,C3(kind==='glass'?0xffffff:0x4a5054),[[0,0],[L,0],[L,h],[0,h]].map(q=>[...q,L,h]),NOWIN,[kind==='glass'?14:17,.3,0,0])}
// a front door in its frame, with a lamp, a small roof over it and steps down to the garden
const DOORS=[0x5a3a28,0x2f4a44,0x3a3f45,0x7a2f2a,0x6b4a30,0x2d4560]
function door(p,n,y0,col,seed,sheltered=false){ // sheltered: under a porch or a pergola or beside a low roof, so that it needs none of its own
 let [x,z]=at(...p),N=toWorld(...n),s=store('trim',x,z),out=k=>[x+N[0]*k,z+N[1]*k],low=level(p[0]+n[0]*.9,p[1]+n[1]*.9),y=Math.max(y0,low+.05),slab=(k,y,h,w,d,c,t=13)=>block(s,...out(k),y,h,w,d,...N,C3(c),t)
 let room=2.7;while(room>.2&&roadAt(...out(room))[0]<.1)room-=.1 // of a cottage right on the pavement: roof and steps end at the kerb
 slab(.02,y-.1,2.4,1.34,.12,PALE);panel(s,...out(.1),y,y+2.12,1,...N,C3(col??DOORS[Math.floor(hash(seed,x)*DOORS.length)]),NOWIN,[7,seed,0,0],2.12)
 let side=toWorld(n[1],n[0]);if(!sheltered&&![-.9,0,.9].some(k=>houseAt(x+N[0]*1.05+side[0]*k,z+N[1]*1.05+side[1]*k)))slab(Math.min(1,room)/2,y+2.36,.12,1.5,Math.min(1,room),PALE);let t=toWorld(n[1],n[0]);block(s,x+N[0]*.1+t[0]*.84,z+N[1]*.1+t[1]*.84,y+1.75,.26,.13,.16,...N,C3(0x24282a),13)
 let steps=Math.min(7,Math.max(1,Math.ceil((y-low)/.17)));for(let i=0;i<steps&&(!i||.71+i*.3<room);i++)slab(i?.55+i*.3:Math.min(1.1,room)/2,Math.min(low,y-.17*(i+1))-.4,y-.17*i-.02-Math.min(low,y-.17*(i+1))+.4,1.7,i?.32:Math.min(1.1,room),0xb9b2a5,8)}
function chimney([d,o,h,col=PALE,w=.8,l=.8],base){let [x,z]=at(d,o),s=store('shell',x,z),n=toWorld(0,1);block(s,x,z,base-.5,h+.5,w,l,...n,C3(col).multiplyScalar(.92),8,.4);block(s,x,z,base+h,.14,w+.2,l+.2,...n,C3(col),13);for(let k of [-.18,.18]){let [u,v]=at(d+k,o);block(s,u,v,base+h+.14,.3,.22,.22,...n,C3(0x9a5a42),13)}}
// a roof on posts: carports and pergolas
function posts(w,base){let [a,b,c,e]=w.r,n=toWorld(0,1),s=store('trim',...at((a+b)/2,(c+e)/2)),col=C3(w.col??PALE)
 if(w.slats)for(let d=a;d<=b;d+=.55)block(s,...at(d,(c+e)/2),base+w.h,.16,.1,e-c,...n,col,13);else block(s,...at((a+b)/2,(c+e)/2),base+w.h,.2,b-a,e-c,...n,col,13)
 for(let o of [c+.15,e-.15])block(s,...at((a+b)/2,o),base+w.h-.18,.2,b-a,.12,...n,col,13)
 for(let d of [a+.2,b-.2])for(let o of [c+.2,e-.2]){let [x,z]=at(d,o);block(s,x,z,gnd(x,z)-.2,base+w.h-gnd(x,z)+.2,.22,.22,...n,C3(PALE),13);furniture.push([x,z,x,z,.14,false])}}

// ---------------------------------------------------------------- walls, fences and gates
function side(s,q,n,col,uv,win,kind){ // a face that is turned round when its corners run the wrong way for its normal
 let a=[0,1,2].map(i=>q[1][i]-q[0][i]),b=[0,1,2].map(i=>q[2][i]-q[0][i]),c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 if(c[0]*n[0]+c[1]*n[1]+c[2]*n[2]<0){q=[...q].reverse();uv=[...uv].reverse()}quad(s,q,n,col,uv,win,kind)}
// a wall between two points that follows the ground, so its top is one line and its ends meet the next one exactly
// ends: true, or which of the two get a face. next: for each end the direction in which the next wall leaves it, or null. The two are
// then cut along the same line, so that no slot stays open on the outside of a corner.
function strip(a,b,y0,y1,t,col,type,{u=0,seed=.3,kind='trim',ends=false,top=true,rise=false,pales=0,next=null}={}){ // rise: its top is level, for a wall that goes up in steps
 let L=span(a,b);if(L<.02)return
 let n=[(b[1]-a[1])/L*t/2,-(b[0]-a[0])/L*t/2],g=[level(...a),level(...b)],high=Math.max(...g),way=[(b[0]-a[0])/L,(b[1]-a[1])/L],cut=[-1,1].map((o,e)=>{let q=next?.[e];return q?clamp(-(q[0]*n[0]+q[1]*n[1])/(1+(q[0]*way[0]+q[1]*way[1])*o),-1.25*t,1.25*t)*o:0}),P=(e,s,y)=>{let p=e?b:a,[x,z]=at(p[0]+s*(n[0]+way[0]*cut[e]),p[1]+s*(n[1]+way[1]*cut[e]));return [x,(rise&&y>0?high:g[e])+y,z]},s=store(kind,...at(...mix(a,b,.5))),k=[type,seed,0,type===20||type===23?1:-pales],T9=[L+u,y1-y0]
 let v0=kind==='rail'?0:y0,uv=[[u,v0],[u+L,v0],[u+L,v0+y1-y0],[u,v0+y1-y0]].map(q=>[...q,...T9])
 for(let e of t>.03?[1,-1]:[1]){let N=toWorld(n[0]*e*2/t,n[1]*e*2/t),q=[P(0,e,y0),P(1,e,y0),P(1,e,y1),P(0,e,y1)];side(s,q,[N[0],0,N[1]],col,uv,NOWIN,k)}
 if(t>.03){if(top)side(s,[P(0,1,y1),P(1,1,y1),P(1,-1,y1),P(0,-1,y1)],[0,1,0],col,[[u,5],[u+L,5],[u+L,5+t],[u,5+t]],NOWIN,k)
  if(ends)for(let e of [0,1])if(ends===true||ends[e]){let N=toWorld((b[0]-a[0])/L*(e?1:-1),(b[1]-a[1])/L*(e?1:-1)),q=e?[P(1,1,y0),P(1,-1,y0),P(1,-1,y1),P(1,1,y1)]:[P(0,-1,y0),P(0,1,y0),P(0,1,y1),P(0,-1,y1)];side(s,q,[N[0],0,N[1]],col,[[0,y0],[t,y0],[t,y1],[0,y1]],NOWIN,k)}}}
const pillar=(d,o,h,col=PALE,w=.44,type=8,cap=PALE)=>{let [x,z]=at(d,o),g=gnd(x,z),n=toWorld(0,1),s=store('trim',x,z);block(s,x,z,g-.4,h+.4,w,w,...n,C3(col).multiplyScalar(.92),type,.4,false);if(cap!==null)block(s,x,z,g+h,.08,w+.12,w+.12,...n,C3(cap),13);furniture.push([x,z,x,z,w/2,false])}
const tufts=(a,b,y,size,cols,every=1.1,seed=0,loose=0)=>{let L=span(a,b),n=Math.max(1,Math.round(L/every));for(let i=0;i<n;i++){let p=mix(a,b,(i+.5+(hash(i+seed,L)-.5)*.6)/n),[x,z]=at(...p),k=hash(x+seed,z),w=size*(.75+.6*k);shape(shrub,sunlit(cols[Math.floor(k*cols.length)]),x,y+(hash(z,x+seed)-.5)*loose,z,w*1.2,w*.9,w*1.2,0,k*6)}}
// the same as long bushes, w across: along the ground or the top of a hedge, or over the side of a wall from y0 to y1
const LONG=sparse?4.8:3.3,tint=(cols,k)=>sunlit(cols[Math.floor(k*cols.length)])
function lie(d,o,y,turn,cols,wide,high,len){ // on its back: its x is up, and half of them lie the other way round
 let [x,z]=at(d,o),k=hash(x,z);shape(longBush,tint(cols,k),x,y,z,1,1,1)
 let u=Math.sin(turn+(k>.5?Math.PI:0)),v=Math.cos(turn+(k>.5?Math.PI:0)),W=wide/1.9,H=high*(.9+.2*hash(z,x)),l=len/4;batches.get(longBush).at(-1)[0].set(0,-v*W,u*l,x,H,0,0,y,0,u*W,v*l,z,0,0,0,1)}
function ridge(a,b,y,w,cols,high=w*.9){
 let L=span(a,b),n=Math.round(L/w/LONG);if(!n)return tufts(a,b,y,w/1.2,cols,w*.8)
 let [u,v]=toWorld((b[0]-a[0])/L,(b[1]-a[1])/L),turn=Math.atan2(u,v)
 for(let i=0;i<n;i++)lie(...mix(a,b,(i+.5)/n),y,turn,cols,w,high,L/n)}
function drape(a,b,y0,y1,w,cols,e){
 if(y1-y0>w*2.6){let m=(y0+y1)/2;drape(a,b,y0,m,w,cols,e);return drape(a,b,m,y1,w,cols,e)}
 let L=span(a,b),n=Math.max(1,Math.round(L/w/LONG)),[u,v]=toWorld((b[1]-a[1])/L*e,-(b[0]-a[0])/L*e),turn=Math.atan2(-v,u) // which way it faces
 for(let i=0;i<n;i++){let [x,z]=at(...mix(a,b,(i+.5)/n)),k=hash(x+e,z+y0);shape(longBush,tint(cols,k),x,(y0+y1)/2,z,w,(y1-y0)/1.85,L/n/4,0,turn)}}
const sunlit=(c,k=1.45)=>new T.Color(c).multiplyScalar(k) // leaves let light through, which the game's plain shading does not know
const LEAF=[0xd9ec92,0xbfd87e,0xe6f0a4,0xacc874]
// where the ground runs straight, one long piece looks the same as several short ones
function straight(a,b,n){let g=level(...a),e=level(...b);for(let i=1;i<n*2;i++)if(Math.abs(level(...mix(a,b,i/n/2))-g-(e-g)*i/n/2)>=.02)return false;return true}
// an electric fence: thin wires on black posts along the top of a wall. y is where it starts above the ground
function wires(a,b,y,{rows=sparse?4:5,gap=sparse?.14:.11,every=sparse?3.6:2.8,lean=0}={}){
 let L=span(a,b),n=Math.max(1,Math.round(L/every)),o=[(b[1]-a[1])/L*lean,-(b[0]-a[0])/L*lean]
 {let [x,z]=at(a[0]+o[0]/2,a[1]+o[1]/2),[u,v]=at(b[0]+o[0]/2,b[1]+o[1]/2);CITY.wired.set([x,z,u,v,y].map(k=>k.toFixed(2)).join(),{x,z,u,v,x0:Math.min(x,u),x1:Math.max(x,u),z0:Math.min(z,v),z1:Math.max(z,v),low:y,high:y+rows*gap+.05,wide:Math.abs(lean)/2})}
 // a wire goes on past the posts for as long as the ground under it runs nearly straight
 for(let i=0,j;i<n;i=j){
  let g=level(...mix(a,b,i/n)),fits=m=>{let e=level(...mix(a,b,m/n));for(let t=i+1;t<m;t++)if(Math.abs(level(...mix(a,b,t/n))-g-(e-g)*(t-i)/(m-i))>.07)return false;return true}
  for(j=i+1;j<n&&fits(j+1);)j++
  let p=mix(a,b,i/n),q=mix(a,b,j/n);for(let k=1;k<=rows;k++){let f=k/rows;strip([p[0]+o[0]*f,p[1]+o[1]*f],[q[0]+o[0]*f,q[1]+o[1]*f],y+k*gap-.011,y+k*gap+.011,.01,C3(0x8b9092),13,{kind:'rail'})}}
 for(let i=0;i<=n;i++){let p=mix(a,b,i/n),[x,z]=at(...p),[u,v]=at(p[0]+o[0],p[1]+o[1]);if(lean)beam(0x1d2022,x,y-.1,z,u,y+rows*gap+.04,v,.035);else block(store('trim',x,z),x,z,gnd(x,z)+y-.1,rows*gap+.14,.035,.035,...toWorld(0,1),C3(0x1d2022),13)
  if(i<n){let q=mix(a,b,(i+1)/n)
   if(i%5===2){let m=mix(p,q,.5),[X,Z]=at(...m);block(store('trim',X,Z),X,Z,gnd(X,Z)+y+gap*2,.16,.3,.02,...toWorld((b[1]-a[1])/L,-(b[0]-a[0])/L),C3(0xe8a02c),13)}}}} // the warning plate
const HIGH={wall:1.8,panel:1.8,hedge:1.8,bars:1.8,mesh:1.25,fence:1.8,gate:1.8},THICK={wall:.22,panel:.1,hedge:.8,bars:.06,mesh:.05,fence:.07,gate:.08}
function stretch(a,b,kind,k={}){
 let L=span(a,b),n=Math.max(1,Math.ceil(L/(k.step??(k.terrace?4.8:2.5)))),h=k.h??HIGH[kind],t=k.t??THICK[kind],paint=C3(k.col??(kind==='hedge'?0x55702f:kind==='bars'?0x23282a:kind==='mesh'?0x3f6a52:PALE)).multiplyScalar(kind==='hedge'?1.15:.92),seed=hash(a[0],a[1])
 if(n>1&&straight(a,b,n)&&(!k.terrace||Math.abs(level(...a)-level(...b))<.1))n=1
 for(let i=0;i<n;i++){let p=mix(a,b,i/n),q=mix(a,b,(i+1)/n),u=i*L/n,s={u,seed,...k.ends&&{ends:[!i&&k.ends[0],i===n-1&&k.ends[1]],next:[i?null:k.next[0],i<n-1?null:k.next[1]]},...k.terrace&&{rise:true,ends:true}}
  if(kind==='wall'){strip(p,q,-.35,h,t,paint,k.stone?25:k.brick?20:8,{...s,top:false});strip(p,q,h,h+.07,t+.12,C3(k.cap??PALE),13,s)}
  else if(kind==='panel'){strip(p,q,-.35,h,t,paint,k.type??8,s);if(k.rail){strip(p,q,h,h+k.rail-.05,.01,paint,23,{u,seed,kind:'rail'});strip(p,q,h+k.rail-.07,h+k.rail,t+.04,paint,13,s)}}
  else if(kind==='hedge')strip(p,q,-.2,h-.12,t,paint,18,s)
  else if(kind==='bars'){if(k.foot){strip(p,q,-.35,k.foot,.22,C3(k.wall??PALE).multiplyScalar(.92),k.stone?25:k.brick?20:8,s)}strip(p,q,k.foot||.05,h,.01,paint,17,{u,seed,kind:'rail',pales:k.pales})}
  else if(kind==='mesh')strip(p,q,.03,h,.01,paint,22,{u,seed,kind:'rail'})
  else if(kind==='fence')strip(p,q,.04,h,t,paint,k.type??21,s)
  else if(kind==='gate'){if(k.type===17||k.type===22)strip(p,q,.06,h,.01,paint,k.type,{u,seed,kind:'rail'});else strip(p,q,.06,h,t,paint,k.type??6,s)}
  if(k.plinth)strip(p,q,-.35,k.plinth,t+.14,C3(k.rock??0x8f887b),k.rock?8:25,s)
  if(k.ivy)strip(p,q,-.1,typeof k.ivy==='number'?k.ivy:h-.05,(kind==='bars'&&k.foot?.22:t)+.26,C3(0x5f8336),18,s)
  if(k.top)strip(p,q,h-.25,h+k.top-.12,k.wide??.9,C3(k.leaf??0x55702f).multiplyScalar(1.12),18,s)}
 // leaves that break up the flat faces of anything clipped
 let sides=(y0,y1,off,w)=>{for(let e of k.face?[k.face]:[-1,1]){let m=[(b[1]-a[1])/L*off*e,-(b[0]-a[0])/L*off*e];drape([a[0]+m[0],a[1]+m[1]],[b[0]+m[0],b[1]+m[1]],y0,y1,w,k.leaves??LEAF,e)}}
 if(kind==='hedge'){ridge(a,b,h-.2,t*1.15,k.leaves??LEAF);sides(.05,h-.05,t*.42,.9)}
 if(k.ivy){let y=typeof k.ivy==='number'?k.ivy:h;sides(y*.05,y*1.05,.16,.8)}
 if(k.top){let w=k.wide??.9;ridge(a,b,h+k.top*.4,w*1.3,LEAF,.9);sides(h-.3,h+k.top,w*.42,.7)}
 if(k.zap)wires(a,b,h+(k.zap===1?.06:k.zap))
 // posts along the way
 let every=k.piers??(kind==='panel'?1.6:kind==='bars'?2.4:kind==='mesh'?2.8:kind==='fence'&&!k.plain?2.4:0)
 if(every){let m=Math.max(1,Math.round(L/every));for(let i=1;i<m;i++){let p=mix(a,b,i/m);if(kind==='wall'||k.foot&&!k.slim)pillar(...p,h+.18,kind==='wall'?k.col:k.wall,.42,k.stone?25:k.brick?20:8);else if(kind==='panel'){let [x,z]=at(...p);block(store('trim',x,z),x,z,gnd(x,z)-.3,h+.36+(k.rail||0),.13,.16,...toWorld((b[1]-a[1])/L,-(b[0]-a[0])/L),paint,8,.4)}else{let [x,z]=at(...p);kind==='mesh'?pole(k.post??0x8b7d68,x,h/2+.05,z,k.post?.07:.11,h+.1,k.post?.07:.11):box((k.post??k.col)??0x23282a,x,h/2+.03,z,k.pales?.15:.07,h+.06,k.pales?.15:.07,0,along)}}}
 addWay(at(...a),at(...b),kind==='gate')
 furniture.push([...at(...a),...at(...b),Math.max(t,.1)/2,false])}
// every corner gets a post as thick as what meets there, so no two runs can come apart
function corner([d,o],sides){
 let p=[d,o]
 let list=sides.filter(s=>s&&s[0]!=='open'&&s[0]!=='house');if(!list.length)return
 let high=Math.max(...list.map(([kind,k={}])=>(k.h??HIGH[kind])+(k.rail||0))),gate=list.find(s=>s[0]==='gate'),solid=list.find(s=>s[0]==='wall'||s[0]==='bars'&&s[1]?.foot),k=solid?.[1]||{}
 if(k.slim){let [x,z]=at(...p),t=gate?.12:.08;pillar(...p,k.foot+.02,k.wall,.26,k.brick?20:8,null);box((k.post??k.col)??0x23282a,x,high/2+.04,z,t,high+.08,t,0,along)}
 else if(gate?.[1]?.pier!==undefined||solid){let g=gate?.[1]?.pier,col=typeof g==='number'?g:solid?(solid[0]==='bars'?k.wall:k.col):undefined;pillar(...p,gate?Math.max(high,2)+.12:high+.07,col,gate?.46:.34,k.stone?25:gate?.[1]?.brick||k.brick?20:8,gate||solid[0]==='bars'?PALE:null)}
 else if(gate){let [x,z]=at(...p);box(gate[1]?.post??0x3a3f40,x,high/2+.05,z,.12,high+.1,.12,0,along)}
 else if(list[0][0]==='hedge'){let [x,z]=at(...p),t=Math.max(...list.map(s=>s[1]?.t??.8));block(store('trim',x,z),x,z,gnd(x,z)-.2,high+.05,t,t,...toWorld(0,1),C3(list[0][1]?.col??0x55702f).multiplyScalar(1.15),18,.3)}
 else{let [x,z]=at(...p),mesh=list[0][0]==='mesh';mesh?pole(list[0][1]?.post??0x8b7d68,x,high/2+.1,z,list[0][1]?.post?.09:.14,high+.2,list[0][1]?.post?.09:.14):list[0][0]==='panel'?block(store('trim',x,z),x,z,gnd(x,z)-.3,high+.36,.16,.16,...toWorld(0,1),C3(list[0][1]?.post??PALE).multiplyScalar(.9),8,.4):box(list[0][1]?.post??list[0][1]?.col??0x23282a,x,high/2+.04,z,.1,high+.08,.1,0,along)}}

// ---------------------------------------------------------------- planting and paving
// a tree with limbs, for the ones that make the street: h and w its height and spread, low: where the leaves begin, bare: no
// leaves, lean: how far the trunk leans over the road, thick: the trunk at the ground, leaf: the tints of its leaves, thin: 1 for few leaves with sky between them,
// hang: how many small bunches of leaves hang below its crown
// a round limb from p to q that gets thinner on the way
const cone=k=>cones[k]??=new T.CylinderGeometry(k/20,.5,1,7,1,true)
function branch(col,p,q,t,end){
 let g=cone(Math.max(1,Math.min(10,Math.round(end/t*10)))),v=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]),l=v.length()
 dummy.position.set((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2);dummy.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.divideScalar(l));dummy.scale.set(t,l+t*.12,t);dummy.updateMatrix()
 inBatch(g,new T.Color(col).multiplyScalar(.5))}
function tree(d,o,{h=11,w=9,low=.42,bare=0,lean=0,thick=h*.038,bark=0xa79e90,leaf=LEAF,limbs=5,round=.8,twigs=3,tuft=1,thin=0,hang=0}={}){ // tuft: how large the clumps of leaves are. thin: few leaves, so that the sky shows through the crown. hang: leaves that hang below it
 let [x,z]=at(d,o),k=hash(x,z),[lx,lz]=toWorld(0,lean);if(roadAt(x,z)[0]<.1)[x,z]=CITY.offRoad(x,z,.5,4)||[x,z]
 let fork=Math.max(1.1,h*low*.62),B=C3(bark),tint=i=>B.clone().multiplyScalar(.9+.2*hash(i,k)).getHex(T.SRGBColorSpace),g=gnd(x,z)
 let limb=(p,q,t,i,end=t*.76)=>branch(tint(i),p,q,t,end),top=[x+lx*fork/h,fork,z+lz*fork/h]
 // the trunk spreads at the ground and carries on into its limbs without a step
 let up=k=>[x+(top[0]-x)*k,fork*k,z+(top[2]-z)*k];limb([x,-.3,z],up(.16),thick*1.5,1,thick*1.08);limb(up(.15),up(.62),thick*1.08,1,thick*.94);limb(up(.61),top,thick*.94,1,thick*.9)
 let leaves=(p,s,i)=>{let c=sunlit(leaf[Math.floor(hash(i,x)*leaf.length)],1.6);shape(thin?gumLeaf:canopy,c,p[0],p[1],p[2],s,s*round,s,0,i*2.1)}
 let ways=[] // to climb
 for(let i=0;i<limbs;i++){
  let a=k*7+i*2.4,out=w/2*(i===limbs-1?.15:.42+.2*hash(i,z)),up=h*(i===limbs-1?.72:.58+.12*hash(z,i)),mid=[top[0]+out*.42*Math.cos(a)+lx*.2,fork+(up-fork)*.5,top[2]+out*.42*Math.sin(a)+lz*.2],end=[top[0]+out*Math.cos(a)+lx*.5,up,top[2]+out*Math.sin(a)+lz*.5]
  limb([top[0],fork-.15,top[2]],mid,thick*.68,i+3);limb(mid,end,thick*.46,i+4);if(i<limbs-1)ways.push([[...mid,thick*.26],upLimb([...mid,thick*.26],[...end,thick*.18],.8)])
  for(let j=3-twigs;j<3;j++){let b=a+(j-1)*.85+hash(i,j)*.4,l=w*(.13+.08*hash(j,i)),from=j===1?end:[(mid[0]+end[0])/2,(mid[1]+end[1])/2,(mid[2]+end[2])/2],tip=[from[0]+l*Math.cos(b),from[1]+h*(.09+.09*hash(i+j,k)),from[2]+l*Math.sin(b)]
   if(bare||!sparse)limb(from,tip,thick*.26,j+i)
   if(bare)for(let m=0;m<5;m++){let c=b+(m-2)*.55,e=w*(.07+.06*hash(m,i+j)),s=[from[0]+(tip[0]-from[0])*(.35+.16*m),from[1]+(tip[1]-from[1])*(.35+.16*m),from[2]+(tip[2]-from[2])*(.35+.16*m)];limb(s,[s[0]+e*Math.cos(c),s[1]+h*(.05+.06*hash(i,m+j)),s[2]+e*Math.sin(c)],thick*.12,m)}
   else leaves(tip,w*tuft*(.25+.13*hash(j,i+k))*(1+.22*(3-twigs)),i*3+j)}
  if(!bare&&low<.35)leaves([top[0]+out*1.1*Math.cos(a+.6),h*(low+.1),top[2]+out*1.1*Math.sin(a+.6)],w*.36,i+40)}
 for(let i=0;i<hang;i++){let a=k*5+i*2.4,out=w*(.24+.22*hash(i,z)),s=w*(.15+.09*hash(x,i));leaves([top[0]+lx*.4+out*Math.cos(a),h*(low*.72+.24*hash(i,k)),top[2]+lz*.4+out*Math.sin(a)],s,i+60)}
 treeFoot(x,z,thick*.6,[[x,0,z,thick*.6],[...top,thick*.45]],ways)}
// places that have to stay open: drives, and the ground on both sides of a gate or a door. Nothing planted here stands in them
const open=[],keepOpen=(...rects)=>open.push(...rects),clearOf=(d,o,m=0)=>!open.some(r=>d>r[0]-m&&d<r[1]+m&&o>r[2]-m&&o<r[3]+m)
const gateways=line=>line.flatMap((p,i)=>{let q=line[i+1];if(!q||p[2]!=='gate')return [];let a=Math.abs(q[0]-p[0])>=Math.abs(q[1]-p[1])?[0,2.6]:[2.6,0];return [[Math.min(p[0],q[0])-a[0],Math.max(p[0],q[0])+a[0],Math.min(p[1],q[1])-a[1],Math.max(p[1],q[1])+a[1]]]})
const doorways=house=>house.wings.flatMap(w=>w.y?[]:[...(w.doors||[]).map(k=>[k[0],k[1],k[2]/2,3.5]),...(w.front||[]).map(k=>[k[0],k[1],.7,2])].map(([n,m,h,l])=>n==='o+'?[m-h,m+h,w.r[3],w.r[3]+l]:n==='o-'?[m-h,m+h,w.r[2]-l,w.r[2]]:n==='d+'?[w.r[1],w.r[1]+l,m-h,m+h]:[w.r[0]-l,w.r[0],m-h,m+h]))
// bushes in rows, as long ones two rows wide wherever there is room for them and single ones in the gaps
function bed(d0,d1,o0,o1,size,cols){
 let step=size*.95,wide=Math.abs(o1-o0),all=Math.max(1,Math.round(wide/step)),rows=Math.ceil(all/2),n=Math.max(1,Math.ceil((d1-d0)/step)),across=Math.max(size*1.2,wide/rows+size*.3)
 for(let r=0;r<rows;r++){
  let o=o0+(o1-o0)*(r+.5)/rows,free=i=>{if(i>=n||!clearOf(d0+(i+.5)*step,o,size*.45+across*.4))return false;let p=at(d0+(i+.5)*step,o);return !CITY.wet(...p,size*.5)&&roadAt(...p)[0]>across*.35}
  for(let i=0;i<n;){
   let m=0;while(m<4&&free(i+m))m++
   if(m===4&&n-i===5&&free(i+4))m++
   if(m>2){lie(d0+(i+m/2)*step,o+(hash(r,i)-.5)*step*.3,size*.12,along,cols,across,size*1.05,m*step);i+=m;continue}
   for(let e=0;e<all;e+=rows){let [x,z]=at(d0+(i+.5+(hash(i,r+e)-.5)*.5)*step,o0+(o1-o0)*(r+e+.5)/all),k=hash(x,z),w=size*(.92+.55*k);if(clearOf(...back(x,z),w*.6)&&!CITY.wet(x,z,w*.5)&&roadAt(x,z)[0]>w*.35)shape(shrub,tint(cols,k),x,w*.26,z,w,w*.74,w,0,k*6)}
   i++}}}
// laid in small pieces, so that it follows the ground instead of cutting through it
const pave=(d0,d1,o0,o1,col,y)=>{let n=Math.ceil((d1-d0)/1.6),m=Math.ceil((o1-o0)/1.6),a=(d1-d0)/n,b=(o1-o0)/m;for(let i=0;i<n;i++)for(let j=0;j<m;j++){let [x,z]=at(d0+(i+.5)*a,o0+(j+.5)*b);paintLine(x,z,along,a,b,col,y,n*a<.6||m*b<.6)}}
function oval(d,o,a,b,col,y=.02){let c=C3(col),[x,z]=at(d,o),P=i=>{let k=i/18*Math.PI*2,q=at(d+a*Math.cos(k),o+b*Math.sin(k));return [q[0],y,q[1]]};for(let i=0;i<18;i++)for(let q of [[x,y,z],P(i+1),P(i)]){lines.v.push(...q);lines.c.push(c.r,c.g,c.b);lines.m.push(0,0,0,0);lines.r.push(0)}}
// the outlines of pools, to be handed over before anything is planted or built near them
const basins=list=>{for(let r of list)CITY.basins.push(rect(r).map(q=>at(...q)))}
const pool=([d0,d1,o0,o1,round,water=0x4fa9b4,edge=round?0xb9a689:0xcfc4b0])=>{if(round){oval((d0+d1)/2,(o0+o1)/2,(d1-d0)/2+.5,(o1-o0)/2+.5,edge);oval((d0+d1)/2,(o0+o1)/2,(d1-d0)/2,(o1-o0)/2,water,.03)}else{pave(d0-.5,d1+.5,o0-.5,o1+.5,edge);pave(d0,d1,o0,o1,water,.03)}}

// ---------------------------------------------------------------- putting a street together
const f0=w=>w.f??Math.max(1,Math.round(w.h/3)),rect=(r,m=0)=>[[r[0]-m,r[2]-m],[r[1]+m,r[2]-m],[r[1]+m,r[3]+m],[r[0]-m,r[3]+m]],inRect=(d,o,r,m=0)=>d>r[0]-m&&d<r[1]+m&&o>r[2]-m&&o<r[3]+m
// an electric fence goes right round a plot. plots: [d0, d1, o0, o1]. Lines are cut where they run on past the corner of one,
// and every wall, fence and gate that stands along its edge gets the wires
function electrify(line,plots){
 let out=[],on=(p,q)=>plots.some(r=>inRect(p[0],p[1],r,.6)&&inRect(q[0],q[1],r,.6)),cuts=(a,b)=>[0,1].flatMap(i=>Math.abs(b[i]-a[i])<1||Math.abs(b[1-i]-a[1-i])>1?[]:plots.filter(r=>inRect(...mix(a,b,.5),[...(i?[r[0],r[1]]:[Math.min(a[0],b[0]),Math.max(a[0],b[0])]),...(i?[Math.min(a[1],b[1]),Math.max(a[1],b[1])]:[r[2],r[3]])],.6)).flatMap(r=>[r[i*2],r[i*2+1]]).map(v=>(v-a[i])/(b[i]-a[i]))).filter(k=>k*span(a,b)>1&&(1-k)*span(a,b)>1).sort((x,y)=>x-y)
 line.forEach((p,i)=>{let q=line[i+1];if(!q)return out.push(p)
  let at=[p,...cuts(p,q).filter((k,j,l)=>!j||(k-l[j-1])*span(p,q)>1).map(k=>[...mix(p,q,k),p[2],p[3]])]
  at.forEach((a,j)=>out.push(on(a,at[j+1]||q)&&p[2]!=='house'?[a[0],a[1],a[2],{zap:1,...a[3]}]:a))})
 return out}
// ends of lines that stop in mid-air: every end has to touch another line, or a house, or the line closes on itself
function loose(lines_,houses){
 let segs=lines_.flatMap((l,i)=>l.slice(1).map((q,j)=>[l[j],q,i])),far=(p,[a,b])=>{let L=span(a,b)||1,t=Math.max(0,Math.min(1,((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1]))/L/L));return span(p,mix(a,b,t))},out=[]
 lines_.forEach((l,i)=>{for(let p of l.length>3&&span(l[0],l.at(-1))<.25?[]:[l[0],l.at(-1)])if(!segs.some(s=>s[2]!==i&&far(p,s)<.25)&&!houses.some(h=>h.some(w=>inRect(p[0],p[1],w.r,.3))))out.push([p[0],p[1]]);for(let q of l.slice(0,-1))if(q[2]==='open')out.push([q[0],q[1],'open'])})
 return out}
return {shelter:w=>posts(w,floorOf([w])[0]),wires,keepOpen,clearOf,gateways,doorways,open,tree,LEAF,at,back,along,toWorld,level,span,mix,strip,pillar,stretch,corner,tufts,bed,pave,oval,pool,basins,loose,inRect,rect,
 // rows for the table of buildings, one for every wing that stands on the ground, each drawing itself. A wing with a
 // floor of its own, in metres above the sea, does not stand on the ground: a station on its platform
 rows(house){
  let {wings,stacks=[],stand}=house,main=wings.filter(w=>!w.y&&!w.post),out=[],over=w=>!stand?0:Math.max(0,...wings.filter(v=>v.y&&inRect((v.r[0]+v.r[1])/2,(v.r[2]+v.r[3])/2,w.r)).map(v=>Math.round((v.y+v.h)/3)-f0(w)))
  wings.stand=main.stand=stand;wings.fine=house.fine
  main.forEach((w,i)=>{let ring=rect(w.r).map(q=>at(...q).map(v=>Math.round(v*100)/100)),b=[f0(w)+over(w),Math.round((w.r[1]-w.r[0])*(w.r[3]-w.r[2])),ring,'',999,'local'];b.paint=w.wall??PALE
   if(w.stops){b.carWalls=[...ring.map((q,k)=>[q,ring[(k+1)%4]]),...w.stops.map(l=>l.map(q=>at(...q)))];b.reach=[...at((w.r[0]+w.r[1])/2,(w.r[2]+w.r[3])/2),span([w.r[0],w.r[2]],[w.r[1],w.r[3]])/2+Math.max(...w.stops.flat().map(([d,o])=>Math.max(w.r[0]-d,d-w.r[1],w.r[2]-o,o-w.r[3],0)))+3]}
   b.draw=()=>{let [base,foot]=floorOf(main);if(main[0].floor!==undefined)base=main[0].floor;wing(w,wings,base,foot);if(!i){for(let v of wings)if(v.y&&!v.post)wing(v,wings,base,foot);else if(v.post)posts(v,base);for(let c of stacks)chimney(c,base);house.more?.(base)}};out.push(b)})
  return out},
 // stretches of one line as separate pieces, so only those near the player are drawn: [middle, reach, what to draw]
 parts(line){
  let out=[];line.forEach((p,i)=>{let q=line[i+1],before=line[i-1]
   if(q&&p[2]!=='open'&&p[2]!=='house')CITY.fenced([...at(p[0],p[1])],[...at(q[0],q[1])])
   out.push([p,1,()=>corner(p,[before&&[before[2],before[3]],q&&[p[2],p[3]]])]);if(q&&p[2]!=='open'&&p[2]!=='house')out.push([mix(p,q,.5),span(p,q)/2,()=>stretch(p,q,p[2],p[3])]);if(q&&p[2]==='house'&&p[3]?.zap)out.push([mix(p,q,.5),span(p,q)/2,()=>wires(p,q,p[3].zap)])});return out},
 electrify}
}
