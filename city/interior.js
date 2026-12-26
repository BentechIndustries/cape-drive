// The kit for places with an inside of their own: Victoria Wharf (city/mall.js) and Cavendish Square (city/cavendish-inside.js).
// Each is a scene of its own: while the player is in it the city is neither drawn nor moved, and nothing is built
// before the first visit. Plan positions are the real ones (metres, as outside), so the map and the doors need no
// conversion. This file has what such places share: building from simple pieces, shops, escalators, shoppers,
// opening hours and guards, going in and out, and the map on M.
//
// CITY.interior(place) gives the pieces to build with. The place itself is an object with:
//   name, area            what it is called, and what the street outside is called
//   levels, slab          floor heights from the bottom up, starting at 0, and how thick a floor is
//   floors                names of the levels for the map
//   doors                 {name, x, z, nx, nz, w, in, level}: a doorway in the street, the way it faces, its width, where you stand after coming in.
//                         One on a deck above the street has up as well, and y, the height of the deck, once that has been built
//   cars                  parked cars inside, as in standing, and carsShow() for whether any of them can be seen
//   escalators            {f, t, foot, top, from}: a pair along a frame, from one level to the next
//   bounds                [x0, z0, x1, z1] of the building
//   top(level, o)         height of the ceiling over a shop
//   taken(corners, level, o)  is there anything but shops in the way of a room?
//   brick(o), counter(o)  shopfronts between brick piers, or open food counters
//   build(), crowd(), posts(post)  the rooms, the paths of the shoppers and the rounds of the guards
//   mats                  pictures for materials of its own: {tile: [picture, by daylight only]}
//   partOf(level, x, z), shows(part, x, z, level)  for a large place: which part a shop belongs to, and what is in sight
//   fronts, food          colours of a shop's front by name, and what else is somewhere to eat
//   label(x, z, level)    what this part is called
//   areas(level), holes(level), tags(level), kiosks  outlines for the map
//   opens, shuts, guardsNote
// index.html reaches all of them through `mall`, at the end of this file.
CITY.malls=[]
let insideNow=null // the one the player is in
// what counts as somewhere to eat: it gets a counter and tables
const FOODISH=/bean|cafe|caffe|grill|belthazar|karibu|baia|kauai|tang|gibson|spur|starbucks|primi|milk|willoughby|tashas|ladur|basket|wimpy|mcdonald|kfc|nando|steers|pizza|anat|asia|choice|kreme|cinnabon|kleinsky|marcel|now now|gelato|bootlegger/i
CITY.interior=place=>{
const levels=()=>place.levels,heightOf=l=>place.levels[l]
// A straight mall has a frame: s along it, t to its right, both in metres from its start
function frame(x,z,dx,dz){let l=hypot(dx,dz);dx/=l;dz/=l;return {x,z,dx,dz,at:(s,t)=>[x+dx*s-dz*t,z+dz*s+dx*t],to:(X,Z)=>[(X-x)*dx+(Z-z)*dz,-(X-x)*dz+(Z-z)*dx]}}
// ---------------------------------------------------------------- geometry, collected by material
const bins={},fresh=()=>({p:[],c:[],u:[],i:[]}),bin=k=>bins[k+(k==='shutter'?'':part)]??=fresh()
// a large place is drawn in parts, so that what is out of sight can be left out: whatever is built goes to the part named last
let part='';const inPart=(name,fn)=>{let was=part;part=name&&'|'+name;try{return fn()}finally{part=was}}
let solidQuads=[],shutters=[],middle=null // the middle of the box that is being built
const tones=new Map(),tone=c=>{if(!tones.has(c)){let q=new T.Color(c);tones.set(c,[q.r,q.g,q.b])}return tones.get(c)}
// The light in here is worked into the colours: k is how bright a face is, one number or one for each corner
function quad(kind,q,colour,k=1,uv=null,hard=true){
 let b=bin(kind),n=b.p.length/3,[r,g,l]=tone(colour),lamp=kind==='glow'||kind==='exit'||kind==='day'||kind==='sign'
 for(let i=0;i<4;i++){let v=k.length?k[i]:k;if(!lamp)v*=v;b.p.push(...q[i]);b.c.push(r*v,g*v,l*v);uv?b.u.push(...uv[i]):b.u.push(0,0)}
 b.i.push(n,n+1,n+2,n,n+2,n+3);place.traced?.(b,middle);if(hard)solidQuads.push(q)}
const P3=(f,s,t,y)=>{let [x,z]=f.at(s,t);return [x,y,z]}
// a box in a frame. Its sides darken a little towards the floor. Two surfaces in one plane flicker, so a side that lies
// against a wall is left out: name it in bare, as in 't1 s0'. What stands on a floor has no underside.
function box(kind,f,s0,s1,t0,t1,y0,y1,colour,{k=1,hard=true,top=true,under=!levels().some(l=>Math.abs(l-y0)<.002),glow=false,bare=''}={}){
 let P=(s,t,y)=>P3(f,s,t,y),w=glow?[1,1,1,1,1,1]:[.86,.86,.74,.74,1,.55],low=glow?1:y1-y0>.5?.8:1
 let side=(a,b,c,d,m,u)=>quad(kind,[P(a,b,y0),P(c,d,y0),P(c,d,y1),P(a,b,y1)],colour,[k*m*low,k*m*low,k*m,k*m],[[0,y0/2],[u/2,y0/2],[u/2,y1/2],[0,y1/2]],hard)
 middle=P((s0+s1)/2,(t0+t1)/2,(y0+y1)/2)
 if(!bare.includes('t0'))side(s0,t0,s1,t0,w[0],s1-s0);if(!bare.includes('t1'))side(s0,t1,s1,t1,w[1],s1-s0);if(!bare.includes('s0'))side(s0,t0,s0,t1,w[2],t1-t0);if(!bare.includes('s1'))side(s1,t0,s1,t1,w[3],t1-t0)
 let lid=(y,m)=>quad(kind,[P(s0,t0,y),P(s1,t0,y),P(s1,t1,y),P(s0,t1,y)],colour,k*m,[[0,0],[(s1-s0)/2,0],[(s1-s0)/2,(t1-t0)/2],[0,(t1-t0)/2]],hard)
 if(top)lid(y1,w[4]);if(under)lid(y0,w[5]);middle=null}
// a thin steel member between two points
const beamA=new T.Vector3(),beamB=new T.Vector3(),beamU=new T.Vector3(),beamV=new T.Vector3()
function bar(a,b,w,colour,k=1,kind='paint'){
 beamA.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();beamU.set(0,1,0);if(Math.abs(beamA.y)>.9)beamU.set(1,0,0)
 beamV.crossVectors(beamA,beamU).normalize().multiplyScalar(w/2);beamU.crossVectors(beamV,beamA).normalize().multiplyScalar(w/2)
 let R=(p,i)=>{let u=i===0||i===3?-1:1,v=i<2?-1:1;return [p[0]+beamU.x*u+beamV.x*v,p[1]+beamU.y*u+beamV.y*v,p[2]+beamU.z*u+beamV.z*v]}
 for(let i=0;i<4;i++){let j=(i+1)%4;quad(kind,[R(a,i),R(b,i),R(b,j),R(a,j)],colour,k*[.7,.82,1,.82][i],null,false)}}
const drum=(kind,x,z,y0,y1,r,colour,k=1,n=10,r1=r,hard=false)=>{for(let i=0;i<n;i++){let a=i/n*2*PI,b=(i+1)/n*2*PI,m=.78+.2*cos(a-1)
 quad(kind,[[x+r*cos(a),y0,z+r*sin(a)],[x+r*cos(b),y0,z+r*sin(b)],[x+r1*cos(b),y1,z+r1*sin(b)],[x+r1*cos(a),y1,z+r1*sin(a)]],colour,kind==='glow'?k:k*m,null,hard)
 quad(kind,[[x,y1,z],[x,y1,z],[x+r1*cos(a),y1,z+r1*sin(a)],[x+r1*cos(b),y1,z+r1*sin(b)]],colour,k,null,false)}}
const globe=(x,y,z,r)=>{for(let j=0;j<5;j++){let a=PI*j/5,b=PI*(j+1)/5;for(let i=0;i<8;i++){let u=i/8*2*PI,v=(i+1)/8*2*PI,P=(e,w)=>[x+r*sin(e)*cos(w),y+r*cos(e),z+r*sin(e)*sin(w)];quad('glow',[P(a,u),P(a,v),P(b,v),P(b,u)],0xfff0d2,1.25,null,false)}}}

// ---------------------------------------------------------------- pictures, drawn here
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647
function art(w,h,fn,repeat=true){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=CITY.drawnOnce(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const slats=()=>art(64,64,(g,w)=>{g.fillStyle='#9a9fa3';g.fillRect(0,0,w,w);for(let i=0;i<4;i++){g.fillStyle='#6d7276';g.fillRect(0,i*16,w,3);g.fillStyle='#b7bcbf';g.fillRect(0,i*16+3,w,3)}})
const sky=()=>art(512,512,(g,w)=>{let q=g.createLinearGradient(0,0,0,w);q.addColorStop(0,'#bcd9f0');q.addColorStop(1,'#e9f4fb');g.fillStyle=q;g.fillRect(0,0,w,w);for(let i=0;i<60;i++){let x=rnd()*w,y=rnd()*w,r=20+rnd()*60,c=g.createRadialGradient(x,y,0,x,y,r);c.addColorStop(0,'rgba(255,255,255,.35)');c.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=c;for(let u of [-w,0,w])for(let v of [-w,0,w]){g.setTransform(1,0,0,1,u,v);g.fillRect(x-r,y-r,2*r,2*r)}g.setTransform(1,0,0,1,0,0)}})
// shop names: 4 across and 42 down on one sheet
const signs=[],signAt=new Map(),SIGN_W=4;let SIGN_H=42 // a place with more names asks for more rows
function signCell(name){let k=name.toUpperCase();if(!signAt.has(k)){signAt.set(k,signs.length);signs.push(name)}let n=signAt.get(k);if(n>=SIGN_W*SIGN_H)return null;let i=n%SIGN_W,j=Math.floor(n/SIGN_W);return [i/SIGN_W,1-(j+1)/SIGN_H,(i+1)/SIGN_W,1-j/SIGN_H]}
const signSheet=()=>art(2048,SIGN_H*48,(g,w,h)=>{let W=w/SIGN_W,H=h/SIGN_H;g.clearRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff'
 signs.forEach((s,n)=>{let f=['bold 32px Arial','32px Georgia','bold 32px Georgia','32px Arial','bold 30px "Trebuchet MS",Arial'][n*7%5],plain=place.boards?.includes(s);g.font=plain?'bold 32px Arial':f;let t=n%3&&!plain?s.toUpperCase():s,k=Math.min(1,(W-24)/g.measureText(t).width);g.save();g.translate((n%SIGN_W+.5)*W,(Math.floor(n/SIGN_W)+.52)*H);g.scale(k,1);g.fillText(t,0,0);g.restore()})},false)
// letters facing +-t of a frame, centred on s
function lettering(name,f,s,t,y,h,side,w=99,colour=0xffffff,k=1.15){
 let c=signCell(name);if(!c)return;let W=Math.min(w,h*512/48),H=W*48/512,a=s+side*W/2,b=s-side*W/2
 quad('sign',[P3(f,a,t,y-H/2),P3(f,b,t,y-H/2),P3(f,b,t,y+H/2),P3(f,a,t,y+H/2)],colour,k,[[c[0],c[1]],[c[2],c[1]],[c[2],c[3]],[c[0],c[3]]],false)}

// ---------------------------------------------------------------- escalators. foot and top are places along the mall
const stepsOf=[],boxes=[] // each lane, and each pair that is closed in down to the floor
function escalator({f,t,foot,top,from=0,slung=false}){
 let low=heightOf(from),UP=heightOf(from+1)-low
 let run=top-foot,dir=Math.sign(run),l=Math.abs(run),P=(q,u,y)=>P3(f,foot+dir*q,t+u,y),flat=1.3,rise=q=>low+UP*clamp((q-flat)/(l-2*flat),0,1)
 // solid from side to side, also under the glass between the two, or a jump could end in there
 for(let [a,b] of [[0,flat],[flat,l-flat],[l-flat,l+.1]])solidQuads.push([P(a,-1.14,rise(a)+.02),P(b,-1.14,rise(b)+.02),P(b,1.14,rise(b)+.02),P(a,1.14,rise(a)+.02)])
 if(!slung)boxes.push({f,foot,dir,l,flat,rise,t})
 for(let m of [-1,1]){let mid=m*.58
  stepsOf.push({low,f,foot,dir,l,flat,rise,t:t+mid,way:m*dir})}
 // a bar w wide and h high along points [q, height over the floor of either end] in an upright plane, with its corners cut to fit
 let bent=(pts,u,w,h,colour)=>{
  let turn=(a,b)=>{let x=b[0]-a[0],y=b[1]-a[1],r=hypot(x,y);return [-y/r,x/r]}
  let out=pts.map((p,i)=>{let a=turn(pts[i&&i-1],pts[i||1]),b=pts[i+1]?turn(p,pts[i+1]):a,k=2/((a[0]+b[0])**2+(a[1]+b[1])**2);return [(a[0]+b[0])*k,(a[1]+b[1])*k]}),R=(i,s,v)=>P(pts[i][0]+out[i][0]*h*v,u+s*w,pts[i][1]+out[i][1]*h*v)
  for(let i=0;i<pts.length-1;i++)for(let [a,b,c,d,k] of [[-.5,.5,.5,.5,1],[-.5,-.5,.5,-.5,.7],[-.5,-.5,-.5,.5,.82],[.5,-.5,.5,.5,.82]])quad('paint',[R(i,a,b),R(i+1,a,b),R(i+1,c,d),R(i,c,d)],colour,k,null,false)
  for(let i of [0,pts.length-1])quad('paint',[R(i,-.5,-.5),R(i,.5,-.5),R(i,.5,.5),R(i,-.5,.5)],colour,.75,null,false)}
 // at both ends the handrail goes round in half a circle and back into the steel under the glass
 let arc=[...Array(7)].map((_,i)=>{let a=(i/6-.5)*PI;return [.36*cos(a),.62+.36*Math.sin(a)]}),ends=[[-1,0,low],[1,l,low+UP]].map(([k,q,y])=>arc.map(([a,h])=>[q+k*a,y+h]))
 for(let u of [-1.12,0,1.12]){
  for(let [a,b] of [[0,flat],[flat,l-flat],[l-flat,l]])quad('glass',[P(a,u,rise(a)+.1),P(b,u,rise(b)+.1),P(b,u,rise(b)+.95),P(a,u,rise(a)+.95)],0xcfe0e2,1,null,true)
  for(let e of ends)for(let i=0;i<3;i++)quad('glass',[P(e[i][0],u,e[i][1]),P(e[i+1][0],u,e[i+1][1]),P(e[5-i][0],u,e[5-i][1]),P(e[6-i][0],u,e[6-i][1])],0xcfe0e2,1,null,true)
  bent([[.3,low+.16],...ends[0],[flat,low+.98],[l-flat,low+UP+.98],...ends[1].slice().reverse(),[l-.3,low+UP+.16]],u,.09,.09,0x1c1e20)
  bent([[-.3,low+.12],[flat,low+.12],[l-flat,low+UP+.12],[l+.3,low+UP+.12]],u,.25,.16,0xb9bdbf)}
 // a steel plate at each end, where the steps come out of the floor and go back in
 for(let [a,b] of [[-.5,.25],[l-.25,l+.5]])box('paint',f,Math.min(foot+dir*a,foot+dir*b),Math.max(foot+dir*a,foot+dir*b),t-1.09,t+1.09,rise(a),rise(a)+.035,0x8f9497,{hard:false,under:false})
 if(slung){ // hung between two floors over an opening, clad in steel on its sides and underneath
  let deep=.62,lip=[[0,low],[flat,low],[l-flat,low+UP],[l,low+UP]]
  for(let i=0;i<3;i++){let [a,p]=lip[i],[b,q]=lip[i+1];for(let u of [-1.15,1.15])quad('paint',[P(a,u,p-deep),P(b,u,q-deep),P(b,u,q+.1),P(a,u,p+.1)],0xb4b9bc,[.7,.7,.92,.92]);quad('paint',[P(a,-1.15,p-deep),P(b,-1.15,q-deep),P(b,1.15,q-deep),P(a,1.15,p-deep)],0xa9aeb1,.72)}return}
 // closed in down to the floor on both sides and at the back, right up to the steps, so that nobody gets in underneath
 for(let u of [-1.14,1.14])for(let [a,b] of [[flat,l-flat],[l-flat,l]])quad('paint',[P(a,u,low),P(b,u,low),P(b,u,rise(b)+.1),P(a,u,rise(a)+.1)],0xd9d6cf,.72)
 quad('paint',[P(l,-1.14,low),P(l,1.14,low),P(l,1.14,low+UP),P(l,-1.14,low+UP)],0xd9d6cf,.66)
 for(let u of [-1.14,1.14])quad('paint',[P(l,u,low+UP-1.05),P(l,u*1.0964,low+UP-1.05),P(l,u*1.0964,low+UP),P(l,u,low+UP)],0xd9d6cf,.66)}

// ---------------------------------------------------------------- shops
const rooms=[],roomsOn=l=>rooms[l]??=[] // corners of every room so far, so that no two share a place
const overlap=(p,q)=>{for(let [a,b] of [[p,q],[q,p]])for(let i=0;i<a.length;i++){let [x,z]=a[i],[u,v]=a[(i+1)%a.length],nx=v-z,nz=x-u,lo=(r)=>Math.min(...r.map(c=>c[0]*nx+c[1]*nz)),hi=(r)=>Math.max(...r.map(c=>c[0]*nx+c[1]*nz));if(hi(a)<=lo(b)+.02||hi(b)<=lo(a)+.02)return false}return true}
const corners=(f,s0,s1,t0,t1)=>[f.at(s0,t0),f.at(s1,t0),f.at(s1,t1),f.at(s0,t1)]
const LOOKS=[{wall:0xf2eee6,floor:0xb58a5f,goods:[0x2b2d30,0xe9e4da,0x7b8a94,0xa88a5c]},{wall:0x34363a,floor:0x9d978d,goods:[0xe8e6e0,0xb5423a,0x31465e,0xd9a94a]},{wall:0xe6ddcf,floor:0xcfc6b8,goods:[0xc58a7c,0xf4f0e8,0x55757a,0x8a6a4c]},{wall:0xfaf9f6,floor:0xe2ded6,goods:[0x1f2226,0xc9b8a0,0xffffff,0x5a6b7e]},{wall:0x5b4433,floor:0x7a5a40,goods:[0xd8c29a,0x2c3a30,0xefe6d4,0x9c4a34]}]
const foodish=name=>FOODISH.test(name)||!!place.food?.test(name)
const closedTo=l=>l+1<levels().length?heightOf(l+1)-.02:heightOf(l)+9
const shop=(o,side,level,a,b,name,depth)=>inPart(place.partOf?.(level,...o.f.at((a+b)/2,0))||'',()=>shop_(o,side,level,a,b,name,depth))
function shop_(o,side,level,a,b,name,depth){
 let {f}=o,t=side>0?o.t1:o.t0,y=heightOf(level),w=b-a,lobby=!!place.lobby?.test(name),food=lobby||foodish(name),counter=!!place.counter?.(o)
 let d=Math.max(depth,2),hit=()=>{let c=corners(f,a+.05,b-.05,Math.min(t+side*.05,t+side*d),Math.max(t+side*.05,t+side*d));return place.taken(c,level,o)||roomsOn(level).some(r=>overlap(c,r))}
 while(d>2.4&&hit())d-=.6
 // a wide shop that is partly in the way of another keeps a room behind the rest of its front
 if((d<=2.4||hit())&&w>8){shop(o,side,level,a,(a+b)/2,name,depth);shop(o,side,level,(a+b)/2,b,name,depth);return}
 let head=y+3.2,q=signCell(name)===null
 // piers and the wall over the shopfront
 let nave=!!place.brick?.(o),pier=nave?'brick':'paint',pc=nave?0xffffff:0xf3efe7,top=place.top(level,o)
 for(let s of [a,b]){let key=[...P3(f,s,t,y)].map(q=>Math.round(q*20)).join()+side;if(piers.has(key))continue;piers.add(key) // two shops share the one between them
  box(pier,f,s-.28,s+.28,Math.min(t,t-side*.14),Math.max(t,t-side*.14),y,top,pc,{under:false,top:false,k:.92,bare:side>0?'t1':'t0'})}
 let band=(y0,y1,c,k,kind='paint')=>quad(kind,[P3(f,a,t,y0),P3(f,b,t,y0),P3(f,b,t,y1),P3(f,a,t,y1)],c,k,null,true)
 if(top>y+3.5)band(y+3.5,top,nave?0xefe9dc:0xf8f5ee,[.86,.86,.8,.8])
 // the space over the ceiling is filled up to the next floor, and so are the tops of the piers, so that there is nowhere to stand
 let filled=u=>{for(let h=head+.32,up=closedTo(level);h<up;h+=.55)solidQuads.push([P3(f,a-.5,t-side*.2,h),P3(f,b+.5,t-side*.2,h),P3(f,b+.5,t+side*u,h),P3(f,a-.5,t+side*u,h)])}
 let own=[...name].reduce((n,c)=>(n*31+c.charCodeAt(0))%9973,7),look=LOOKS[own%LOOKS.length],dark=nave||own%5<(o.dark||2),fas=dark?[0x1e2023,0x2c3138,0x40291c,0x5b1f1c,0x203a34][(own>>3)%5]:0xfbfaf7,ink=dark?0xffffff:0x1c1e20
 if(place.fronts?.[name])[fas,ink]=place.fronts[name]
 {let up=Math.min(y+3.5,top);band(y+2.8,up,fas,1);lettering(name,f,(a+b)/2,t-side*.06,(y+2.8+up)/2,Math.min(.62,up-y-2.86),side,w-1.3,ink,ink===0x1c1e20?1:1.35)} // under a low ceiling the board is lower
 if(d<=2.4||hit()){filled(.3) // no room behind: a lit window with goods in it
  band(y,y+2.8,0x2b2d30,.95);for(let s=a+.6;s<b-1.3;s+=1.3){quad('glow',[P3(f,s,t-side*.02,y+.35),P3(f,s+1.1,t-side*.02,y+.35),P3(f,s+1.1,t-side*.02,y+2.6),P3(f,s,t-side*.02,y+2.6)],[0xf0e4ca,0xe4d6bd,0xefe9dd][Math.floor(hash(s,a)*3)],.72,null,false);if(hash(s,7)<.6)dummyFigure(P3(f,s+.55,t-side*.03,y+.3),look.goods[Math.floor(hash(s,b)*4)])}return}
 filled(d+.3)
 roomsOn(level).push(Object.assign(corners(f,a,b,Math.min(t,t+side*d),Math.max(t,t+side*d)),{shop:name,mid:f.at((a+b)/2,t+side*d/2),w,d,turn:Math.atan2(f.dz,f.dx)}))
 if(place.partOf)part='|g'+part.slice(2) // what is inside the shop is drawn from less far away
 a+=.12;b-=.12
 let e=t+side*d,X=(s,u,h)=>P3(f,s,t+side*u,h),k0=1.02
 // the room itself, evenly lit
 quad('paint',[X(a,0,y+.01),X(b,0,y+.01),X(b,d,y+.01),X(a,d,y+.01)],look.floor,[.86,.86,.95,.95]);quad('paint',[X(a,.03,head),X(b,.03,head),X(b,d,head),X(a,d,head)],0xf7f4ee,.88)
 for(let s of [a+.035,b-.035])quad('paint',[X(s,.03,y),X(s,d,y),X(s,d,head),X(s,.03,head)],look.wall,[.8,.82,k0,.98]);quad('paint',[X(a,d-.02,y),X(b,d-.02,y),X(b,d-.02,head),X(a,d-.02,head)],look.wall,[.86,.86,1.05,1.05])
 // out of sight the walls go on up to the next floor, so that nobody can pull themselves over their tops
 {let up=closedTo(level);solidQuads.push([X(a,d-.02,head-.1),X(b,d-.02,head-.1),X(b,d-.02,up),X(a,d-.02,up)]);for(let s of [a+.035,b-.035])solidQuads.push([X(s,0,head-.1),X(s,d,head-.1),X(s,d,up),X(s,0,up)])}
 for(let u=1.4;u<d-.6;u+=2.4)for(let s=a+1.2;s<b-.8;s+=2.2)quad('glow',[X(s-.45,u-.09,head-.015),X(s+.45,u-.09,head-.015),X(s+.45,u+.09,head-.015),X(s-.45,u+.09,head-.015)],0xfff3dc,1.6,null,false)
 let stuff=(s0,s1,u0,u1,y0,y1,c,opt)=>box('paint',f,s0,s1,Math.min(t+side*u0,t+side*u1),Math.max(t+side*u0,t+side*u1),y0,y1,c,{under:false,...opt})
 if(counter){shutter(X,a+.2,b-.2,y,y+2.8) // food court: an open counter with the menu lit up over it
  stuff(a+.35,b-.35,.1,.8,y,y+1.08,fas===0xfbfaf7?0x8a3b2c:fas);stuff(a+.3,b-.3,.02,.88,y+1.08,y+1.14,0xe9e6e0);stuff(a+.3,b-.3,d-.6,d-.05,y,y+1,0xb9bdc0)
  for(let s=a+.6;s+1.3<b-.4;s+=1.45){let c=[0xd9a94a,0xb5423a,0xe8ddc4][Math.floor(hash(s,a)*3)];quad('glow',[X(s,1,y+2.05),X(s+1.3,1,y+2.05),X(s+1.3,1,y+2.75),X(s,1,y+2.75)],0x2a2320,1,null,false);for(let r=0;r<4;r++)quad('glow',[X(s+.1,.98,y+2.14+r*.14),X(s+.5+hash(r,s)*.6,.98,y+2.14+r*.14),X(s+.5+hash(r,s)*.6,.98,y+2.2+r*.14),X(s+.1,.98,y+2.2+r*.14)],c,1.1,null,false)}
  for(let s=a+.7;s<b-.6;s+=1.1)stuff(s,s+.5,.25,.6,y+1.14,y+1.42,look.goods[Math.floor(hash(s,9)*4)],{hard:false});return}
 shutter(X,a+.2,b-.2,y,y+2.8)
 // shopfront: glass either side of an open doorway
 let gap=Math.min(2.6,w*.42),m=(a+b)/2+(w>6.5?(hash(b,a)-.5)*(w-gap-3):0),frame_=nave?0x24272a:0xc9ccce
 let left=m-gap/2,right=m+gap/2;if(w>13){left=m-2.4;right=m+2.4}
 for(let [p,r] of [[a+.28,left],[right,b-.28]]){if(r-p<.25)continue
  quad('glass',[X(p,0,y+.15),X(r,0,y+.15),X(r,0,y+2.8),X(p,0,y+2.8)],0xd8e8ea,1,null,true)
  stuff(p,r,0,.09,y,y+.14,frame_);for(let n=Math.max(1,Math.round((r-p)/1.6)),i=0;i<=n;i++){let s=p+(r-p)*i/n;bar(X(s,0,y),X(s,0,y+2.8),.07,frame_)}
  // things on show behind the glass
  if(!food)for(let s=p+.55;s<r-.35;s+=.95){let c=look.goods[Math.floor(hash(s,b)*4)];if(hash(s,a)<.55)dummyFigure(X(s,.55,y),c);else{stuff(s-.24,s+.24,.35,.8,y,y+.55+hash(a,s)*.5,look.wall);stuff(s-.12,s+.12,.45,.7,y+1,y+1.3,c,{hard:false})}}}
 if(food){let [cx,cs]=[d-1.5,look.goods[2]];stuff(a+1,b-1,cx,cx+.7,y,y+1.05,fas===0xfbfaf7?0x5b4433:fas);stuff(a+.95,b-.95,cx-.05,cx+.75,y+1.05,y+1.1,0xe9e6e0)
  for(let s=a+.8;s<b-.8;s+=.6)for(let h of [1.5,1.9,2.3])if(hash(s,h)<.8)stuff(s,s+.34,d-.32,d-.06,y+h,y+h+.24,look.goods[Math.floor(hash(h,s)*4)],{hard:false})
  if(!lobby)for(let u=1.7;u<d-2.6;u+=2.2)for(let s=a+1.4;s<b-1;s+=2.3)if(Math.abs(s-m)>1.1)TABLES.push([...f.at(s,t+side*u),y,hash(s,u)*3]);return}
 // shelves along the walls, rails and tables in the middle, a till at the back
 for(let h of [.45,1.05,1.65,2.2]){if(h>.5){stuff(a+.03,a+.4,1.2,d-.4,y+h-.04,y+h,0xe6e1d8,{hard:false});stuff(b-.4,b-.03,1.2,d-.4,y+h-.04,y+h,0xe6e1d8,{hard:false});stuff(a+.4,b-.4,d-.4,d-.04,y+h-.04,y+h,0xe6e1d8,{hard:false})}
  for(let s of [a+.05,b-.4])for(let u=1.2;u<d-.7;u+=.85){let g=look.goods[Math.floor(hash(u+h,s)*4)];if(h<.5)stuff(s,s+.35,u,u+.8,y,y+.42,look.wall,{k:.9});stuff(s+.03,s+.32,u+.05,u+.7*(.6+.4*hash(u,s+h)),y+h,y+h+.3+.14*hash(h,u),g,{hard:false})}
  for(let s=a+.6;s<b-1;s+=.95){let g=look.goods[Math.floor(hash(s+h,u_(a))*4)];stuff(s,s+.8*(.6+.4*hash(s,h)),d-.36,d-.06,y+h,y+h+.32,g,{hard:false})}}
 stuff(a+.5,b-.5,d-.4,d-.04,y,y+.42,look.wall,{k:.9})
 for(let u=2.1;u<d-2.4;u+=2.1)for(let s=a+1.6;s<b-1.4;s+=2.4){if(Math.abs(s-m)<.95)continue
  if(hash(s,u)<.5){stuff(s-.55,s+.55,u-.35,u+.35,y,y+.78,look.wall===0x34363a?0xb9a58a:0x9a8468);for(let i of [-.35,0,.35])stuff(s+i-.13,s+i+.13,u-.2,u+.2,y+.78,y+.9+.1*hash(i,s),look.goods[Math.floor(hash(s+i,u)*4)],{hard:false})}
  else{bar(X(s-.6,u,y+1.35),X(s+.6,u,y+1.35),.04,0xaeb2b4);for(let i of [-.6,.6])bar(X(s+i,u,y),X(s+i,u,y+1.35),.04,0xaeb2b4);for(let i=-.52;i<.55;i+=.13)stuff(s+i,s+i+.08,u-.22,u+.22,y+.55,y+1.3,look.goods[Math.floor(hash(s+i,u)*4)],{hard:false});solidQuads.push([X(s-.6,u,y),X(s+.6,u,y),X(s+.6,u,y+1.35),X(s-.6,u,y+1.35)])}}
 if(d>4)stuff(m-.9,m+.9,d-1.5,d-.95,y,y+1.02,fas===0xfbfaf7?0x9a8468:fas)}
const u_=v=>v*1.7,piers=new Set()
// what comes down over a shopfront at closing time
function shutter(X,a,b,y0,y1){let q=[X(a,-.05,y0),X(b,-.05,y0),X(b,-.05,y1),X(a,-.05,y1)];quad('shutter',q,0xffffff,.9,[[a,0],[b,0],[b,(y1-y0)*2],[a,(y1-y0)*2]],false);shutters.push(q)}
const TABLES=[],PLANTS=[]
// a dressed figure in a window
function dummyFigure([x,y,z],c){drum('paint',x,z,y+.02,y+.85,.10,0x3a3d42,.95,6,.13);drum('paint',x,z,y+.85,y+1.42,.15,c,1,7,.19);drum('paint',x,z,y+1.42,y+1.52,.05,0xe6ddd0,1,5);drum('paint',x,z,y+1.52,y+1.74,.085,0xe6ddd0,1,7,.07)}

// ---------------------------------------------------------------- what stands about
function kiosk({f},s,name,w=1.15,Y=0){
 let l=2,c=0x7f93a3
 for(let [a,b,p,q] of [[s-l,s+l,-w,-w+.5],[s-l,s+l,w-.5,w],[s-l,s-l+.5,-w,w]])box('paint',f,a,b,p,q,Y,Y+1.02,0xe9e6df)
 for(let i of [-l+.1,l-.1])for(let j of [-w+.1,w-.1])bar(P3(f,s+i,j,Y),P3(f,s+i,j,Y+2.45),.08,0x5d6b76)
 box('paint',f,s-l-.35,s+l+.35,-w-.35,w+.35,Y+2.45,Y+2.72,c)
 for(let m of [-1,1]){quad('glow',[P3(f,s-l+.1,m*(w+.02),Y+.25),P3(f,s+l-.1,m*(w+.02),Y+.25),P3(f,s+l-.1,m*(w+.02),Y+.92),P3(f,s-l+.1,m*(w+.02),Y+.92)],0xfff0d0,.95,null,false);lettering(name,f,s,-m*(w+.37),Y+2.585,.26,m,3.6)}
 for(let i=-l+.6;i<l-.3;i+=.55)for(let m of [-1,1])box('paint',f,s+i,s+i+.3,m*(w-.25)-.12,m*(w-.25)+.12,Y+1.02,Y+1.2+.2*hash(i,s),[0xc58a7c,0x55757a,0xd9a94a,0x2b2d30][Math.floor(hash(s+i,m)*4)],{hard:false,under:false})}
function plant(x,z,y,h=2.3){drum('paint',x,z,y,y+.75,.26,0xf0ede6,1,10,.38,true);drum('paint',x,z,y+.75,y+h*.7,.04,0x6b4f38,1,5)
 for(let i=0;i<120;i++){let a=hash(i,x)*7,b=hash(z,i)*2-1,r=.62*Math.sqrt(1-b*b),c=[x+r*cos(a),y+h*.82+b*.55,z+r*sin(a)],u=hash(i,3)*3,w=.15;quad('paint',[[c[0]-w*cos(u),c[1],c[2]-w*sin(u)],[c[0]+.05*sin(u),c[1]-w*.45,c[2]],[c[0]+w*cos(u),c[1]-.05,c[2]+w*sin(u)],[c[0]-.05*sin(u),c[1]+w*.45,c[2]]],[0x48663a,0x5b7a45,0x3b5631][i%3],.7+.3*(b+1)/2,null,false)}}
function table(x,z,y,r){let f=frame(x,z,sin(r),cos(r));drum('paint',x,z,y+.7,y+.75,.42,0xc9a77a,1,12,.42,true);drum('paint',x,z,y,y+.7,.045,0x3a3d40,1,6)
 for(let m of [-1,1]){box('paint',f,m*.78-.2,m*.78+.2,-.2,.2,y+.42,y+.47,0x40474c);box('paint',f,m*.96-.02,m*.96+.02,-.2,.2,y+.47,y+.88,0x40474c);for(let a of [-.17,.17])for(let b of [-.17,.17])bar(P3(f,m*.78+a,b,y),P3(f,m*.78+a,b,y+.43),.03,0x2c3033)}
 SEATS.push([...f.at(-.78,0),y,Math.atan2(f.dx,f.dz)],[...f.at(.78,0),y,Math.atan2(-f.dx,-f.dz)])}
const SEATS=[]
function bench(f,s,t,y){box('paint',f,s-.9,s+.9,t-.22,t+.22,y+.4,y+.47,0x9a6f45);for(let i of [-.7,.7])box('paint',f,s+i-.05,s+i+.05,t-.2,t+.2,y,y+.4,0x3a3d40);for(let i of [-.45,.4])SEATS.push([...f.at(s+i,t),y,Math.atan2(-f.dz,f.dx)+(t>0?0:PI)])}
// glass doors to the outside, with the light of the day behind them
function doorway(f,s,half,out,y1=2.9,tint='day',Y=0){
 let P=(t,y,d=0)=>P3(f,s+d*out,t,Y+y),n=Math.max(2,Math.round(half*2/1.3))
 quad(tint,[P(-half,0),P(half,0),P(half,y1),P(-half,y1)],0xffffff,1,tint==='day'?[[0,0],[.5,0],[.5,.2],[0,.2]]:[[0,0],[1,0],[1,1],[0,1]])
 for(let i=0;i<=n;i++){let t=-half+2*half*i/n;bar(P(t,0,.05),P(t,y1,.05),.1,0x2f4a50)}for(let y of [.08,1.05,y1])bar(P(-half,y,.05),P(half,y,.05),y===1.05?.05:.12,0x2f4a50)
 // a green exit sign over the middle, square to the mall
 let g=frame(...f.at(s+out*.12,0),-f.dz*out,f.dx*out),q=.75;quad('exit',[P3(g,-q,0,Y+y1+.12),P3(g,q,0,Y+y1+.12),P3(g,q,0,Y+y1+.52),P3(g,-q,0,Y+y1+.52)],0x127a43,.9,null,false);lettering('EXIT',g,0,-.03,Y+y1+.32,.34,1)}

// ---------------------------------------------------------------- putting it up
let shutterMesh=null,scene=null,mats=null,store=null,stepMesh=null,hemi=null,lampSun=null,town=null,shoppers=[]
function build(){
 SIGN_H=place.signRows||42;place.build()
 if(signs.length>SIGN_W*SIGN_H)console.warn(place.name+': room for '+SIGN_W*SIGN_H+' names, and there are '+signs.length)
 for(let e of place.escalators)escalator(e)
 for(let [x,z,y] of PLANTS)plant(x,z,y)
 for(let q of TABLES)table(...q)
 // each picture goes to the graphics card right away, so that no two of them are held in the page at the same time
 let basic=(map=null,o={})=>{if(map)renderer.initTexture(map);return new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map,...o})}
 mats={paint:basic(),shutter:basic(slats()),exit:basic(),day:basic(sky()),glow:basic(),glass:basic(null,{transparent:true,opacity:.16,depthWrite:false}),sign:basic(signSheet(),{transparent:true,alphaTest:.25,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4})}
 for(let k in place.mats)mats[k]=basic(place.mats[k][0]())
 scene=new T.Scene();scene.background=new T.Color(0x9fb4c0);scene.environment=env
 // Shapes are kept relative to the middle of the building. Thousands of metres from the origin of the map a corner is only
 // good to half a millimetre, and on the graphics card to less, so surfaces close together would flicker as the player moves.
 let [x0,z0,x1,z1]=place.bounds,X0=(x0+x1)/2,Z0=(z0+z1)/2
 for(let key in bins){let b=bins[key],[k,name]=key.split('|'),g=new T.BufferGeometry(),p=new Float32Array(b.p.length),put=(q,list,n)=>g.setAttribute(q,CITY.sentOnce(new T.BufferAttribute(list,n)));for(let i=0;i<p.length;i+=3){p[i]=b.p[i]-X0;p[i+1]=b.p[i+1];p[i+2]=b.p[i+2]-Z0}put('position',p,3);put('color',new Float32Array(b.c),3);if(mats[k].map)put('uv',new Float32Array(b.u),2);g.setIndex(CITY.sentOnce(new T.BufferAttribute(new (b.p.length>196605?Uint32Array:Uint16Array)(b.i),1)));let m=new T.Mesh(g,mats[k]);m.renderOrder=k==='glass'?3:k==='sign'?2:0;m.position.set(X0,0,Z0);m.userData.part=name;m.userData.order=scene.children.length;if(k==='shutter'){m.visible=false;shutterMesh=m}scene.add(m);delete bins[key]}
 hemi=new T.HemisphereLight(0xfff6e8,0xc9b79c,2);lampSun=new T.DirectionalLight(0xfff2dc,1.5);lampSun.position.set(30,100,20);scene.add(hemi,lampSun)
 let g=new T.BoxGeometry(1,.2,.4,1,1,10),edge=g.attributes.position,shade=[];for(let i=0;i<edge.count;i++)shade.push(...tone(g.attributes.normal.getY(i)>.9&&Math.abs(edge.getZ(i))>.17?0xf2c230:0x4a4f54)) // yellow edges show the steps moving
 g.setAttribute('color',new T.Float32BufferAttribute(shade,3));{let down=g.groups[3],ix=[...g.index.array];ix.splice(down.start,down.count);g.setIndex(ix)} // nobody sees them from below
 stepMesh=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:true}),stepsOf.length*34);stepMesh.frustumCulled=false;scene.add(stepMesh);moveSteps(0)
 store=onfoot.solids.make();onfoot.solids.within(store,()=>{for(let [a,b,c,d] of solidQuads){onfoot.solids.add(...a,...b,...c);onfoot.solids.add(...a,...c,...d)}});solidQuads=[]
 crowd()}
let phase=0
function moveSteps(dt){
 phase=(phase+dt*.55)%.4;let n=0
 for(let e of stepsOf){let r=Math.atan2(e.f.dx,e.f.dz);for(let q=.2;q<e.l-.1;q+=.4){let u=e.way*e.dir>0?q+phase-.2:q-phase+.2,[x,z]=e.f.at(e.foot+e.dir*u,e.t);dummy.position.set(x,e.rise(u)-.08,z);dummy.rotation.set(0,r,0);dummy.scale.set(1,1,.98);dummy.updateMatrix();stepMesh.setMatrixAt(n++,dummy.matrix)}}
 stepMesh.count=n;stepMesh.instanceMatrix.needsUpdate=true}

// ---------------------------------------------------------------- shoppers: the people of the city, on paths of their own
function crowd(){
 let walk_=(f,s0,s1,t,y,n)=>{let l=Math.abs(s1-s0),path=[];for(let i=0;i<=l;i++)path.push(f.at(s0+(s1-s0)*i/l,t));for(let i=0;i<n;i++)person_(path,Math.floor(rand()*(path.length-1)),y)}
 let person_=(path,leg,y)=>{let [x,z]=path[leg],h={x,z,r:rand()*6,homeX:x,homeZ:z,path,leg,homeLeg:leg,along:0,span:0,dir:rand()<.5?-1:1,step:rand()*6,speed:.7+rand()*.55,run:false,scale:.93+rand()*.14,rag:null,up:y,homeUp:y,q:Array.from({length:15},()=>new V())}
  h.idle=rand()<.12;dressWalker(h);shoppers.push(h);return h}
 place.crowd({walk_,person_})
 for(let [x,z,y,r] of SEATS)if(hash(x,z)<(y?.35:.42)){let h={x,z,r,homeX:x,homeZ:z,span:0,dir:1,step:rand()*6,speed:0,run:false,idle:true,rest:'seat',bent:3,scale:.95+rand()*.08,rag:null,up:y,homeUp:y,q:Array.from({length:15},()=>new V())};dressWalker(h);shoppers.push(h)}
 for(let i=1;i<stepsOf.length;i+=2)for(let n=0;n<3;n++){let e=stepsOf[i],[x,z]=e.f.at(e.foot,e.t),h=person_([[x,z],[x+1,z]],0,e.low);h.idle=false;h.ride={e,p:(n+rand()*.6)/3}}
 for(let h of shoppers){h.rank=rand();CITY.who?.wear(h,CITY.who.person(h.x,h.z,{mall:1}))} // the people of that suburb
 guardsIn();watch=CITY.watch({place,scene,steps:stepsOf,guards,say})}
// Someone who runs, fights or looks on: over the floor at their own height, up and down the steps of an escalator, and never
// out over an opening. CITY.combat.live alone leaves them at the height where they started
const onFeet=(h,dt)=>CITY.climbers.move(h,dt,()=>null)
// Round and round an escalator pair: up on one side, across the top, down on the other. Both ends reach 1.9 m past the steps.
const PAST=1.9,LANE=.58
function rideOn(h,dt){
 let {e}=h.ride,run=e.l+2*PAST,loop=2*(run+2*LANE),q=h.ride.p*loop,back=q>run+2*LANE,w=back?q-run-2*LANE:q,u=Math.min(w,run)-PAST,on=u>0&&u<e.l
 let across_=Math.max(0,w-run),side=(back?-1:1)*(LANE-across_),along=back?e.l-u:u
 let [x,z]=e.f.at(e.foot+e.dir*along,e.t+side-LANE) // the lane going up is on the same side whichever way the pair faces
 let ahead_=people.some(o=>o.ride?.e===e&&o!==h&&((o.ride.p-h.ride.p+1)%1)*loop<.75)||hypot(x-person.x,z-person.z)<1.1&&Math.abs(h.up-onfoot.hero.y)<1.5&&!on
 if(!ahead_)h.ride.p=(h.ride.p+dt*(on?.55:1)/loop)%1
 h.idle=on;h.speed=1;h.up=h.homeUp=e.rise(clamp(along,0,e.l))+(on?.02:0)
 if(!ahead_||h.r===undefined)h.r=Math.atan2(x-h.x,z-h.z)||h.r
 h.x=h.homeX=x;h.z=h.homeZ=z}

// The share of the shoppers about at an hour:
const MOST_DRAWN=140
const isShut=()=>hour<place.opens||hour>=place.shuts
const busy=()=>{let {opens,shuts}=place;return isShut()?0:hour<opens+2?.3+.7*(hour-opens)/2:hour<shuts-3?1:hour<shuts-.5?1-.7*(hour-shuts+3)/2.5:.3*(shuts-hour)/.5}

// ---------------------------------------------------------------- going in and out
// meshes that serve both scenes: the player's own body and the people
function lend(on){
 for(let o of [...lentList()])(on?scene:S).add(o)
 LU.landOn.value=on?0:1}
const lentList=()=>[...onfoot.handMeshes(),onfoot.body.root,contacts,...folk.flatMap(b=>b?b.lods:[]),...handheld,...place.cars?Object.values(fleetModels).flatMap(k=>k.flatMap(l=>l.made)):[]]
function refresh(){let post=LEVELS[quality].post;if(scene&&scene.userData.post!==post){scene.userData.post=post;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}}
function swapPeople(list){for(let h of [...CITY.combat?.brawlers||[]])CITY.combat.release(h);let was=people.splice(0);for(let h of list)people.push(h);return was}
function start(door,spot){
 if(!scene)build()
 site.on=true;insideNow=site;site.door=door;town=swapPeople(shoppers);lend(true);refresh();onfoot.solids.use(store);onfoot.clearCheckpoint()
 lastTrack=null;stopHorn();walk=true;intro=0;keys={};vx=vz=vy=0
 if(spot){person.set(spot[0],spot[1],spot[2]);yaw=spot[3];pitch=spot[4]}
 else{let [x,z]=door.in;person.set(x,heightOf(door.level||0),z);yaw=Math.atan2(door.nx,door.nz);pitch=0}
 onfoot.hero.x=NaN;onfoot.hero.y=person.y;last='';hold=.6;safe=null;astray=0
 shut=isShut()?1:0;wasShut=!!shut;grace=spot?12:4;latched=null;setShutters()
 if(shut)say(spot?'Closed. Guards are on patrol':`Closed until ${place.opens}:00. Guards are on patrol`,5)}
function stop(){ // back to the city's own state, wherever the player goes next
 if(!site.on)return
 mall.map(false);sendHome(false);watch.reset();site.on=false;insideNow=null;shoppers=swapPeople(town);town=null;lend(false);onfoot.solids.use(null);onfoot.clearCheckpoint();onfoot.hero.x=NaN;onfoot.hero.y=GROUNDED;currentStreet='';hold=1}
function outside(door){let [x,z]=[door.x+door.nx*2.4,door.z+door.nz*2.4];person.set(x,0,z);if(door.up&&door.y)onfoot.hero.y=door.y;yaw=Math.atan2(-door.nx,-door.nz);pitch=0}
let hold=0,pending=0,last='',frames_=0
function curtain(text,then){pending=1;journey.textContent=text;journey.classList.add('on');keys={}
 setTimeout(()=>{try{then()}catch(e){console.error('mall',e);if(site.on){let d=site.door;stop();outside(d)}}setTimeout(()=>{pending=0;if(!arriving)journey.classList.remove('on')},120)},90)}
function goIn(door){curtain(place.name,()=>start(door))}
function goOut(door){curtain(place.area,()=>{stop();outside(door);arriving=.001;CITY.hurry?.()})}
// how far in front of a door someone is, and whether they are between its posts
const beside=(d,x,z,ox,oz)=>{let u=x-ox,w=z-oz;return [u*d.nx+w*d.nz,Math.abs(-u*d.nz+w*d.nx)]}
const doorOut=(x,z,far)=>place.doors.find(d=>{let [a,b]=beside(d,x,z,d.x,d.z);return a>-2.5&&a<far&&b<d.w/2&&Math.abs(onfoot.hero.y-(d.up?d.y??1e9:gnd(x,z)))<2.5})
const doorIn=(x,z,far)=>place.doors.find(d=>{let [a,b]=beside(d,x,z,...d.in);return (d.level||0)===levelOf()&&a>far&&b<d.w/2+1})
const levelAt=y=>{let l=levels().length-1;while(l&&y<heightOf(l)-1.2)l--;return l},levelOf=()=>levelAt(onfoot.hero.y)
// Whoever gets out of the building all the same, on a plan or between two floors, is put back where they last stood on one of its floors
let safe=null,astray=0
const within_=(x,z,l)=>[...roomsOn(l),...place.areas(l)].some(p=>contains(p,x,z))
const about=(x,z,l,r)=>within_(x,z,l)||[0,1,2,3,4,5,6,7].some(i=>within_(x+r*cos(i*PI/4),z+r*sin(i*PI/4),l))
const onSteps=(x,y,z)=>stepsOf.some(e=>{let [s,t]=e.f.to(x,z),q=(s-e.foot)*e.dir;return q>-1&&q<e.l+1&&Math.abs(t-e.t)<1.2&&y>e.low-.2&&y<e.rise(clamp(q,0,e.l))+1.6})
function astrayAt(x,y,z){
 if(y<heightOf(0)-2)return true
 if(!onfoot.hero.grounded)return ![...levels().keys()].some(l=>about(x,z,l,2.5))
 let l=levelOf(),up=y-heightOf(l)
 return !onSteps(x,y,z)&&(up<-.15||up>3||!about(x,z,l,.8))} // a kiosk is the tallest thing to stand on, at 2.7 m
function keepIn(dt){
 let {x,z}=person,l=levelOf(),y=onfoot.hero.y
 // nobody belongs inside the box under an escalator: they are stood back on the steps above
 if(onfoot.hero.mode==='foot')for(let e of boxes){let [s,t]=e.f.to(x,z),q=(s-e.foot)*e.dir;if(q<e.flat||q>e.l-.02||Math.abs(t-e.t)>1.12||y>e.rise(q)-.3||y<e.rise(0)-1)continue
  vy=0;Object.assign(onfoot.hero,{y:e.rise(q)+.02,grounded:true,leap:false,air:0,run:0});onfoot.hero.top=onfoot.hero.took=onfoot.hero.y;return}
 if(onfoot.hero.grounded&&Math.abs(y-heightOf(l))<.06&&within_(x,z,l)){safe=[x,z,l];astray=0;return}
 astray=astrayAt(x,y,z)?astray+dt:0
 if(safe&&astray>.7){let [X,Z,k]=safe;astray=0;person.set(X,heightOf(k),Z);vx=vy=vz=0;onfoot.hero.x=NaN;onfoot.hero.y=heightOf(k);onfoot.clearCheckpoint()}}
const site={
 on:false,door:null,struck:h=>watch?.struck(h),get security(){return watch},get scene(){return scene},get doors(){return place.doors},get busy(){return !!pending},place,rooms:l=>roomsOn(l),
 inside:(x,z)=>{let [a,b,c,d]=place.bounds;return x>a&&x<c&&z>b&&z<d},
 blocked:(x,z,r)=>!onfoot.solids.free(x,z,heightOf(levelOf()),r),
 refresh,
 // for tools/check_inside.js
 look(){if(!scene)build()},get materials(){return mats},get steps(){return stepMesh},moveSteps,
 // E: true when it was a door
 use(){
  if(pending)return true
  if(site.on){let d=doorIn(person.x,person.z,-.5);if(d)goOut(d);return true}
  if(!walk||canEnter())return false
  let d=doorOut(person.x,person.z,3.5);if(!d)return false
  goIn(d);return true},
 leave(){stop()},
 // where the game should pick up after a reload
 note:()=>site.on?{mall:CITY.malls.indexOf(site),door:place.doors.indexOf(site.door),at:[person.x,onfoot.hero.y,person.z,yaw,pitch]}:null,
 street:()=>{let d=site.door;return [d.x+d.nx*2.4,d.z+d.nz*2.4,Math.atan2(-d.nx,-d.nz),0,d.up&&d.y||GROUNDED]},
 // each frame outside: walking into a door goes in
 watch(dt,x,z){
  hold=Math.max(0,hold-dt);if(!walk||pending||arriving||x<place.bounds[0]-20||x>place.bounds[2]+20||z<place.bounds[1]-20||z>place.bounds[3]+20)return
  let d=doorOut(x,z,3.5);if(!d)return
  if(!canEnter())hint.innerHTML=isShut()?`E　Sneak into ${place.name}　 ·　Closed until ${place.opens}:00`:'E　Go into '+place.name
  if(!hold&&beside(d,x,z,d.x,d.z)[0]<.9)goIn(d)},
 // each frame inside, in place of the whole of the city's
 frame(elapsed,dt){
  if(!paused){
   hold=Math.max(0,hold-dt)
   if(!pending){let n=Math.ceil(dt*180);for(let i=0;i<n;i++)physics(dt/n);ferry(dt);keepIn(dt)}
   hours(dt);if(!site.on)return // shown the door
   CITY.combat?.step(dt);moveSteps(dt);guard(dt);crowdBegin(dt)
   let share=busy(),player=person,clock_=++frames_
   // the nearest come first when there are more than can be drawn, with those on the same floor ahead of the rest
   let far=h=>h.brawl||h.rag?-1:hypot(h.x-person.x,h.z-person.z)+(Math.abs((h.up||0)-onfoot.hero.y)>2.5?25:0)
   let about=people.filter(h=>h.guard||h.rank<share||h.rag||h.brawl).map(h=>[far(h),h]).filter(q=>q[0]<100).sort((a,b)=>a[0]-b[0]).slice(0,MOST_DRAWN)
   CITY.bodies.step(about.map(o=>o[1]),dt)
   for(let [,h] of about){
    if(h.brawl){(h.move||onFeet)(h,dt);watch.arms(h);drawWalker(h);continue}
    if(h.rag){integrateRag(h,dt);if(h.rag.age>8&&hypot(h.homeX-person.x,h.homeZ-person.z)>5){h.rag=null;h.x=h.homeX;h.z=h.homeZ;h.up=h.homeUp??h.up;h.leg=h.homeLeg;h.along=0;pose(h)}}
    else if(h.guard&&watch.act(h,dt))h.acted=clock_;
    else{if(h.ride&&!h.hit)rideOn(h,dt);if(h.rest||h.idle||h.hit)h.step+=dt;else if(h.ride){}else if(stroll(h,dt,Math.abs((h.up||0)-onfoot.hero.y)<1.5?player:{x:1e9,z:1e9}))h.step+=dt*6.3;pose(h)}
    if(h.guard)watch.arms(h)
    drawWalker(h)}
   crowdEnd()
   for(let h of people)if(h.duty&&!h.brawl&&!h.rag&&h.acted!==clock_)watch.act(h,dt) // on their way from far off, not drawn
   if(place.shows)for(let o of scene.children)if(o.userData.part)o.visible=place.shows(o.userData.part,person.x,person.z,levelOf())
   cam.fov=CITY.flow.look(dt);if(cam.near!==.09)cam.near=.09;cam.updateProjectionMatrix()
   as(onfoot.hero.y,()=>onfoot.camera(person.x,person.z));cam.updateMatrixWorld();CITY.combat?.draw(dt,elapsed);onfoot.hands(dt);CITY.heroLook?.frame(dt)
   if(place.cars)showFleet([place.carsShow()?place.cars:[]])
   if(cycle9.checked)hour=(hour+elapsed/60)%24
   clockFace();watch.gear(shut>.4);dayInside();monitor9(elapsed);labels();plan()
   let gain=ambient9.value/100;if(motorNode)motorGain.gain.setTargetAtTime(0,motorCtx.currentTime,.1);surf.volume=0;passing9.volume=0;city9.volume=gain*.1
   if(!pending&&!hold){let d=doorIn(person.x,person.z,3.4);if(d)goOut(d)}}
  composeFrame();watchSpeed(elapsed)}}
// ---------------------------------------------------------------- closing time and security
// shut runs from 0 to 1 as the lights go down. Someone still inside at closing time has a while to leave (grace);
// after that, and at once for someone who came in later, guards who see the player come after them.
let shut=0,wasShut=false,grace=0,latched=null,nightStore=null,notice=0,thrown=0
const say=(text,t)=>{district.textContent=place.name.toUpperCase();roadName.textContent=text;shown=notice=t;last=''}
const contains=(p,x,z)=>{let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [u,v]=p[i],[a,b]=p[j];if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
function setShutters(){ // they stay up while the player is in a shop, so that nobody is shut in
 let down=isShut()&&(latched||!roomsOn(levelOf()).some(p=>contains(p,person.x,person.z)));if(down===latched)return
 latched=down;shutterMesh.visible=down
 if(down&&!nightStore){
  nightStore={...store,p:store.p.slice(),up:store.up.slice(),seen:store.seen.slice(),cells:new Map([...store.cells].map(([k,v])=>[k,v.slice()]))}
  onfoot.solids.within(nightStore,()=>{for(let [a,b,c,d] of shutters){onfoot.solids.add(...a,...b,...c);onfoot.solids.add(...a,...c,...d)}})}
 onfoot.solids.use(down?nightStore:store)}
function hours(dt){
 let now=isShut();shut=clamp(shut+(now?dt:-dt)/2,0,1)
 if(now!==wasShut){wasShut=now;if(now){grace=60;say('The mall is closing. Please leave by the nearest exit',7)}else say(place.name+' is open',4)}
 if(now&&grace>0){let was=grace;grace-=dt;if(was>20&&grace<=20)say('Leave now, or security will see to it',5)}
 setShutters();sendHome(now)
 // knocked out: you wake up on the pavement, with nobody after you
 if(CITY.combat?.state().out){if((thrown+=dt)>1.25){thrown=0;let d=site.door;stop();outside(d);coverJump('Security threw you out');arriving=-1.5;hold=2}}else thrown=0}

// nobody but security stays behind: the shoppers are taken off the list of people until morning
let gone=[]
function sendHome(night){
 if(!night){if(gone.length)people.push(...gone);gone=[];return}
 if(people.length===guards.length)return
 let stay=people.filter(h=>h.guard||h.brawl||h.rag||gone.push(h)<0);people.length=0;people.push(...stay)}

const guards=[],CALLED=45
function guardsIn(){
 let post=(f,s0,s1,t,y,at)=>{let l=s1-s0,path=[];for(let i=0;i<=l;i++)path.push(f.at(s0+i,t));let leg=Math.floor(at*(path.length-2)),[x,z]=path[leg]
  let h={x,z,r:0,homeX:x,homeZ:z,path,leg,homeLeg:leg,along:0,span:0,dir:at<.5?1:-1,step:rand()*6,speed:1.05,run:false,idle:false,scale:1.02+rand()*.05,rag:null,up:y,guard:true,grit:4+Math.floor(rand()*3),rank:0,look3:0,q:Array.from({length:15},()=>new V())}
  folkDeck.push([4,0,3,4][guards.length%4]);dressWalker(h) // the fourth of the cast wears a cap
  let navy=new T.Color(0x18233a),black=new T.Color(0x15171b);h.dye[1]=navy;h.dye[2]=black;h.dye[3]=black;h.dye[6]=navy
  guards.push(h);shoppers.push(h)}
 place.posts(post)}
// What they notice and do about it is in city/mall-guards.js. At night anyone in here is a burglar. By day they leave
// everyone be, until they see the player attack somebody or somebody has complained about it (city/response.js keeps count).
let wild=false,watch=null
function guard(dt){
 let near=h=>!h.rag&&!(h.brawl&&!h.brawl.fights)&&Math.abs(onfoot.hero.y-h.up)<1.6&&hypot(person.x-h.x,person.z-h.z)<CALLED
 let called=!!CITY.response?.inside(dt,guards.some(near));wild=called&&!isShut()
 watch.step(dt,{shut:isShut()&&grace<=0,wild})}

// standing on an escalator carries you along
function ferry(dt){
 if(!onfoot.hero.grounded)return
 for(let e of stepsOf){let [s,t]=e.f.to(person.x,person.z),q=(s-e.foot)*e.dir;if(q<.1||q>e.l||Math.abs(t-e.t)>.52||Math.abs(onfoot.hero.y-e.rise(q))>.4)continue
  let v_=e.way*.55*dt;onfoot.carry(e.f.dx*v_,e.f.dz*v_);return}}
function clockFace(){let m=Math.floor(hour*60+1e-7)%1440;hour9.textContent=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}
// daylight comes through the roof; the lamps stay on
const dusk=new T.Color(0x141d33),noon=new T.Color(1.28,1.32,1.36),moonlit=new T.Color(.62,.72,.95),dimmed=new T.Color(.62,.55,.47),full=new T.Color(1,1,1)
const own=roof=>Object.keys(place.mats).filter(k=>!!place.mats[k][1]===roof) // those in the light of the roof only darken more at night
function dayInside(){
 let {day,warm,night:dark}=sunAt(hour);night=dark
 mats.day.color.copy(dusk).lerp(noon,day);mats.day.color.g*=1-.25*warm;mats.day.color.b*=1-.45*warm
 let low=1-.82*shut
 for(let k of ['paint','shutter',...own(false)])mats[k].color.copy(dimmed).lerp(full,.35+.65*day).lerp(moonlit,shut).multiplyScalar(low)
 for(let k of own(true))mats[k].color.copy(dimmed).multiplyScalar(.7).lerp(full,day).lerp(moonlit,shut).multiplyScalar(low)
 mats.glow.color.setScalar(1-.86*shut);mats.sign.color.setScalar(1-.7*shut)
 mats.glass.color.copy(mats.glass.userData.clear??=mats.glass.color.clone()).multiplyScalar(1-.8*shut)
 hemi.intensity=(1.1+.9*day)*(1-.6*shut);lampSun.intensity=(.7+.8*day)*(1-.7*shut)}
function labels(){
 speed.textContent=0;dial.hidden=true;dial.style.display='none';paintControls()
 let {x,z}=person,l=levelOf(),text=place.label(x,z,l)
 if(notice>0){notice-=dt_.last||0}
 if(text!==last&&!(notice>0)){last=text;district.textContent=place.area.toUpperCase();street.textContent=text.toUpperCase();street.style.fontSize=text.length>17?'9px':'11px';roadName.textContent=text;shown=3.5}
 shown-=dt_();roadCall.className=shown>0?'show':''
 hint.innerHTML=CITY.combat?.hint||(doorIn(x,z,-.5)?'E　Go outside　 ·　':'')+'Shift　Run　 ·　Space　Jump　 ·　W + Space　Climb　 ·　 F　Punch　 ·　 M　Map'}
let then=0;const dt_=()=>{let now=performance.now(),d=Math.min(.1,(now-then)/1000);then=now;return dt_.last=d}
// the small round map shows the floor you are on
function plan(){
 let l=levelOf(),k=1.05,path=p=>{m.beginPath();for(let q of p)m.lineTo(...q);m.closePath()}
 m.fillStyle='#214a57';m.fillRect(0,0,180,180);m.save();m.translate(90,90);m.rotate(yaw);m.scale(k,k);m.translate(-person.x,-person.z)
 m.fillStyle='#5a6460';m.strokeStyle='#2b3b37';m.lineWidth=.5;for(let r of roomsOn(l)){path(r);m.fill();m.stroke()}
 m.fillStyle='#f7ebd5';for(let p of place.areas(l)){path(p);m.fill()}
 m.fillStyle='#c9b897';for(let p of place.holes(l)){path(p);m.fill()}
 m.fillStyle='#ffc845';for(let e of place.escalators)if([e.from||0,(e.from||0)+1].includes(l)){path(corners(e.f,Math.min(e.foot,e.top),Math.max(e.foot,e.top),e.t-1.1,e.t+1.1));m.fill()}
 for(let d of place.doors)if((d.level||0)===l){m.fillStyle='#38c878';m.beginPath();m.arc(d.in[0]+d.nx*4,d.in[1]+d.nz*4,3.2,0,7);m.fill()}
 m.restore();m.save();m.translate(90,90);m.beginPath();m.moveTo(0,-14);m.lineTo(10,11);m.lineTo(0,6);m.lineTo(-10,11);m.closePath();m.strokeStyle='#142b33';m.lineWidth=3;m.stroke();m.fillStyle='#60ffcb';m.fill();m.restore()}

// The place is complete: put it where index.html finds it, and carry on inside after a reload
function open(){
 let n=CITY.malls.push(site)-1
 // People arrive from the pack a moment after the start: those that come while the player is inside join them there
 let ready=()=>folk.ready&&onfoot.body.parts;if(!ready()){let t=setInterval(()=>{if(!ready())return;clearInterval(t);if(site.on)lend(true)},200)}
 if(resumeMall&&(resumeMall.mall||0)===n){let d=place.doors[resumeMall.door]||place.doors[0];try{start(d,resumeMall.at)}catch(e){console.error('mall',e);if(site.on)stop()}}}
Object.assign(site,{foodish,levelOf,roomsOn,isShut,hush:stop})
return {site,open,frame,quad,P3,box,bar,drum,globe,art,rnd,signCell,lettering,escalator,overlap,corners,shop,rooms:roomsOn,TABLES,PLANTS,SEATS,dummyFigure,kiosk,plant,table,bench,doorway,solid:(...q)=>solidQuads.push(...q),inPart,tone,heightOf}}

// ---------------------------------------------------------------- the map of the mall, on M, one for all of them
;(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
#mallMap{position:absolute;inset:0;z-index:9;background:#9cc8d8}#mallMap[hidden]{display:none}#mallSheet{width:100%;height:100%;cursor:grab;touch-action:none}#mallSheet:active{cursor:grabbing}
#mallFloors,#mallTools{position:absolute;top:20px;display:flex;gap:6px}#mallFloors{left:20px;flex-wrap:wrap;max-width:calc(100% - 100px)}#mallTools{right:20px;flex-direction:column}
#mallMap button{width:auto;height:44px;border:0;border-radius:10px;padding:0 16px;background:#14252aee;color:#fffcf4;font:bold 14px Arial;cursor:pointer}#mallMap button:hover{background:#2c4148}#mallMap button[aria-pressed=true]{background:#007749}
#mallTools button{width:44px;padding:0;display:flex;align-items:center;justify-content:center}#mallTools button:first-child{background:#007749}
#mallNotes{position:absolute;left:20px;bottom:20px;display:flex;flex-wrap:wrap;gap:6px 16px;max-width:calc(100% - 40px);box-sizing:border-box;padding:10px 14px;border-radius:10px;background:#14252aee;color:#fffcf4;font:500 12px Arial}
#mallNotes span{display:flex;align-items:center;gap:7px}#mallNotes u{width:12px;height:12px;border-radius:50%}</style>`)
document.body.insertAdjacentHTML('beforeend',`<div id="mallMap" role="dialog" aria-label="Map of the mall" hidden><canvas id="mallSheet"></canvas>
<div id="mallFloors"><button id="mallCity">City map and fast travel</button></div>
<div id="mallTools"><button id="mallClose"></button><button id="mallIn"></button><button id="mallOut"></button><button id="mallMe"></button></div>
<div id="mallNotes"><span><u style="background:#1268e8"></u>You</span><span><u style="background:#f2b01e;border-radius:3px"></u>Escalator</span><span><u style="background:#007749"></u>Exit</span><span id="mallHours"></span></div></div>`)
const el=id=>document.getElementById(id),box_=el('mallMap'),sheet=el('mallSheet'),pen=sheet.getContext('2d')
let mapOn=false,toCity=false,mapFloor=0,locked=false,look_={x:0,z:0,k:6},queued=false
const fitAll=()=>{let [a,b,c,d]=insideNow.place.bounds;return Math.min(sheet.clientWidth/(c-a),sheet.clientHeight/(d-b))}
const redraw=()=>{if(!queued){queued=true;setTimeout(()=>{queued=false;if(mapOn)drawPlan()},8)}}
function zoom(f,cx=sheet.clientWidth/2,cy=sheet.clientHeight/2){let k=clamp(look_.k*f,fitAll()*.9,26),ox=(cx-sheet.clientWidth/2),oy=(cy-sheet.clientHeight/2);look_.x+=ox/look_.k-ox/k;look_.z+=oy/look_.k-oy/k;look_.k=k;pan(0,0)}
function pan(dx,dy){let [a,b,c,d]=insideNow.place.bounds;look_.x=clamp(look_.x-dx/look_.k,a+10,c-10);look_.z=clamp(look_.z-dy/look_.k,b+5,d-5);redraw()}
const findMe=()=>{mapFloor=insideNow.levelOf();look_={x:person.x,z:person.z,k:Math.max(look_.k,7)};pan(0,0)}
function drawPlan(){
 let W=sheet.clientWidth,H=sheet.clientHeight,ratio=Math.min(2,devicePixelRatio||1),{k}=look_,l=mapFloor,g=pen,{place,roomsOn,levelOf,foodish}=insideNow
 if(sheet.width!==Math.round(W*ratio)||sheet.height!==Math.round(H*ratio)){sheet.width=Math.round(W*ratio);sheet.height=Math.round(H*ratio)}
 let path=p=>{g.beginPath();for(let q of p)g.lineTo(...q);g.closePath()},base=()=>g.setTransform(ratio*k,0,0,ratio*k,ratio*(W/2-look_.x*k),ratio*(H/2-look_.z*k)),at=(x,z)=>[(x-look_.x)*k+W/2,(z-look_.z)*k+H/2]
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#9cc8d8';g.fillRect(0,0,sheet.width,sheet.height);base()
 // the other parts of the building show faintly under this floor
 g.lineJoin='round';g.strokeStyle='#e6e0cf';g.fillStyle='#e6e0cf';g.lineWidth=7;for(let lv of place.levels.keys())for(let r of [...roomsOn(lv),...place.areas(lv)]){path(r);g.fill();g.stroke()}
 for(let r of roomsOn(l)){path(r);g.fillStyle=foodish(r.shop)?'#f3cfa0':'#cfd8c6';g.fill();g.strokeStyle='#8c9486';g.lineWidth=Math.max(.12,1/k);g.stroke()}
 g.fillStyle='#fffdf6';for(let p of place.areas(l)){path(p);g.fill()}
 g.fillStyle='#d3dcdd';for(let p of place.holes(l)){path(p);g.fill()}
 g.fillStyle='#b9c2c6';for(let [p,lv] of place.stands)if(lv===l){path(p);g.fill()}
 // escalators, with an arrow each way
 for(let e of place.escalators){if(![e.from||0,(e.from||0)+1].includes(l))continue;let f=e.f,a=Math.min(e.foot,e.top),b=Math.max(e.foot,e.top);path([f.at(a,e.t-1.15),f.at(b,e.t-1.15),f.at(b,e.t+1.15),f.at(a,e.t+1.15)]);g.fillStyle='#f2b01e';g.fill()
  g.strokeStyle='#4a3600';g.lineWidth=.22;g.lineCap='round';for(let m of [-1,1]){let mid=(a+b)/2,t=e.t+m*.58;g.beginPath();for(let [s,u] of [[mid-m*2.2,t],[mid+m*2.2,t],[mid+m*1.4,t-.34],[mid+m*2.2,t],[mid+m*1.4,t+.34]])g.lineTo(...f.at(s,u));g.stroke()}}
 // names, as large as their shop allows and only when they can be read
 g.setTransform(ratio,0,0,ratio,0,0);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#1c2b2f'
 for(let r of roomsOn(l)){
  let [x,y]=at(...r.mid);if(x<-60||y<-60||x>W+60||y>H+60)continue
  let deep=r.d>r.w,long=(deep?r.d:r.w)*k-6,high=(deep?r.w:r.d)*k-4;g.font='bold 20px Arial'
  let words=r.shop.split(' '),lines=[r.shop];if(words.length>1&&high>24&&g.measureText(r.shop).width*.55>long){let n=Math.ceil(words.length/2);lines=[words.slice(0,n).join(' '),words.slice(n).join(' ')]}
  let size=Math.min(15,20*long/Math.max(...lines.map(s=>g.measureText(s).width)),high/lines.length/1.15);if(size<6.5)continue
  let turn=r.turn+(deep?PI/2:0);while(turn>PI/2+.01)turn-=PI;while(turn<-PI/2+.01)turn+=PI
  g.save();g.translate(x,y);g.rotate(turn);g.font=`bold ${size}px Arial`;lines.forEach((s,i)=>g.fillText(s,0,(i-(lines.length-1)/2)*size*1.1));g.restore()}
 let tag=(x,z,text,colour)=>{let [u,v]=at(x,z);g.font='bold 13px Arial';let w=g.measureText(text).width+16;g.fillStyle=colour;g.beginPath();g.roundRect(u-w/2,v-12,w,24,12);g.fill();g.fillStyle='#fff';g.fillText(text,u,v+1)}
 for(let d of place.doors)if((d.level||0)===l)tag(...(d.at||[d.x,d.z]).map((v,i)=>v+1.5*(i?d.nz:d.nx)),k>5?'Exit: '+d.name:'Exit','#007749')
 if(k>3.4)for(let [x,z,name,down] of place.tags(l)){let [u,v]=at(x,z);g.fillStyle='#6b7a7d';g.font='italic bold 14px Arial';g.fillText(name,u,v+(down||0))}
 // the player, pale when on the other floor
 {let [u,v]=at(person.x,person.z);g.save();g.translate(u,v);g.rotate(-yaw);g.globalAlpha=levelOf()===l?1:.4;g.fillStyle='#1268e833';g.beginPath();g.moveTo(0,0);g.arc(0,0,44,-PI/2-.55,-PI/2+.55);g.fill();g.beginPath();g.moveTo(0,-15);g.lineTo(11,12);g.lineTo(0,6);g.lineTo(-11,12);g.closePath();g.fillStyle='#1268e8';g.strokeStyle='#fff';g.lineWidth=3;g.stroke();g.fill();g.restore()}
 for(let b of box_.querySelectorAll('[data-floor]'))b.setAttribute('aria-pressed',+b.dataset.floor===l)}
// What index.html knows as `mall`: whichever of them the player is in, or, in the street, whichever has a door close by
mall={
 get on(){return !!insideNow},get scene(){return insideNow?.scene},get door(){return insideNow?.door},
 inside:(x,z)=>insideNow.inside(x,z),blocked:(x,z,r)=>insideNow.blocked(x,z,r),frame:(elapsed,dt)=>insideNow.frame(elapsed,dt),
 refresh(){for(let s of CITY.malls)s.refresh()},leave(){insideNow?.leave()},note:()=>insideNow?.note()||null,street:()=>insideNow.street(),
 struck:h=>insideNow?.struck(h),get security(){return insideNow?.security},
 use:()=>insideNow?insideNow.use():CITY.malls.some(s=>s.use()),watch(dt,x,z){for(let s of CITY.malls)if(!insideNow)s.watch(dt,x,z)},
 map(on){
  if(on===mapOn)return;mapOn=paused=on;box_.hidden=!on;keys={}
  if(on){locked=!!document.pointerLockElement;document.exitPointerLock?.();silence();mapFloor=insideNow.levelOf();floorButtons();look_={x:person.x,z:person.z,k:Math.max(7,fitAll())};el('mallHours').textContent=`Open ${insideNow.place.opens}:00 to ${insideNow.place.shuts}:00`+(insideNow.isShut()?'. Closed now':'');pan(0,0)}
  else if(!toCity){audioStart();if(locked)takeMouse()}},
 openMap(){if(!insideNow||toCity)return false;if(!insideNow.busy)mall.map(true);return true},
 mapKey(k,e){
  if(!mapOn)return false
  if(k==='m'||k==='p'||k==='escape')mall.map(false)
  else if(k==='+'||k==='=')zoom(1.3);else if(k==='-')zoom(1/1.3)
  else if(+k>=1&&+k<=insideNow.place.levels.length){mapFloor=+k-1;redraw()}
  else{let d={w:[0,1],arrowup:[0,1],s:[0,-1],arrowdown:[0,-1],a:[1,0],arrowleft:[1,0],d:[-1,0],arrowright:[-1,0]}[k];if(d)pan(d[0]*70,d[1]*70)}
  return true}}
for(let [id,face,title,fn] of [['mallClose','close','Close map (M)',()=>mall.map(false)],['mallIn','plus','Zoom in',()=>zoom(1.5)],['mallOut','minus','Zoom out',()=>zoom(1/1.5)],['mallMe','locate','Find me',findMe]]){buttonFace(el(id),face,title);el(id).onclick=fn}
function floorButtons(){
 for(let b of box_.querySelectorAll('[data-floor]'))b.remove()
 box_.setAttribute('aria-label','Map of '+insideNow.place.name)
 insideNow.place.floors.forEach((name,i)=>{let b=document.createElement('button');b.dataset.floor=i;b.textContent=name;b.onclick=()=>{mapFloor=i;redraw()};el('mallCity').before(b)})}
el('mallCity').onclick=()=>{toCity=true;mall.map(false);showAtlas(true);toCity=false}
{let held=new Map()
 sheet.onpointerdown=e=>{sheet.setPointerCapture(e.pointerId);held.set(e.pointerId,[e.clientX,e.clientY])}
 sheet.onpointermove=e=>{let was=held.get(e.pointerId);if(!was)return;let now=[e.clientX,e.clientY],other=[...held].find(([id])=>id!==e.pointerId)?.[1],n=held.size;held.set(e.pointerId,now);pan((now[0]-was[0])/n,(now[1]-was[1])/n)
  if(other)zoom(hypot(now[0]-other[0],now[1]-other[1])/Math.max(1,hypot(was[0]-other[0],was[1]-other[1])),(now[0]+other[0])/2,(now[1]+other[1])/2)}
 sheet.onlostpointercapture=e=>held.delete(e.pointerId)
 sheet.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?30:1),-240,240)*.0022),e.clientX,e.clientY)},{passive:false})
 addEventListener('resize',()=>{if(mapOn)zoom(1)})}

})()
