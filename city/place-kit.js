'use strict' // keeps the names of the functions below out of the game's own
// What the places modelled by hand share: CITY.placeKit() gives lists of what such a place brings along, and the
// functions that fill them. Each place takes a kit of its own and hands its lists to the squares when they load, as
// city/vineyard.js and city/feldhausen.js do. Uses CITY.kit (city/plots.js) and CITY.mason (city/landmarks.js).
{
// a head of long narrow leaves that rise from its middle and curve down, as tree aloes and yuccas have them, measured for leaves of 1 m
let HEAD;const headOfLeaves=()=>HEAD??=(()=>{const p=[],n=[],c=[],N=38,wide=[.036,.042,.034,.022,0]
 for(let i=0;i<N;i++){let a=i*2.39996,t=i/(N-1),l=.28*(.86+.22*hash(i,3)),u=Math.cos(a),v=Math.sin(a),r=.03,y=0,q=[]
  for(let k=0;k<5;k++){let w=wide[k],turn=.25+1.15*t-k*(.62-.22*t);q.push([[u*r+v*w,y,v*r-u*w],[u*r-v*w,y,v*r+u*w]]);r+=l*Math.cos(turn);y+=l*Math.sin(turn)}
  for(let k=0;k<4;k++){let [a0,a1]=q[k],[b0,b1]=q[k+1],s=(.55+.45*t)*(k?1:.75)*(.85+.3*hash(i,9));for(let V of k<3?[a0,b1,b0,a0,a1,b1]:[a0,a1,b0]){let m=new T.Vector3(V[0]*.7,.7,V[2]*.7).normalize();p.push(...V);n.push(m.x,m.y,m.z);c.push(s,s,s)}}}
 let g=new T.BufferGeometry();for(let [k,l] of [['position',p],['normal',n],['color',c]])g.setAttribute(k,new T.Float32BufferAttribute(l,3))
 materials.set(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x0c1008}));foliageSet.add(g);return g})()
CITY.placeKit=()=>{
const M=CITY.mason,WHITE=0xf4f2eb,DARK=0x262a2d,SHUTTER=0x5c2d26,LINE=0xf0f0ea
// a place to measure from: d runs along the direction, o to the right of it
const frame=(x,z,deg)=>{let a=deg*PI/180;return Object.assign(CITY.kit([x,z],[Math.cos(a),Math.sin(a)],{sparse:1}),{deg})}

// ---------------------------------------------------------------- what the squares get
const LAID=[],ROWS=[],PARTS=[],CARS=[],PLANTED=[],BARE=[]
const rect=(d0,d1,o0,o1)=>[[d0,o0],[d1,o0],[d1,o1],[d0,o1]]
const lay=(K,surface,...shapes)=>{for(let p of shapes)LAID.push([surface,p.map(q=>K.at(...q))])} // surfaces as in GROUND, convex shapes, later ones on top
const path=(K,surface,wide,line)=>{for(let i=1;i<line.length;i++){let [a,b]=line[i-1],[c,d]=line[i],l=Math.hypot(c-a,d-b),u=(c-a)/l*wide/2,v=(d-b)/l*wide/2,e=i<line.length-1?.35:0;lay(K,surface,[[a+v,b-u],[c+v+u*e,d-u+v*e],[c-v+u*e,d+u+v*e],[a-v,b+u]])}}
const round=(K,surface,d,o,r,n=12)=>lay(K,surface,Array.from({length:n},(_,i)=>[d+r*Math.cos(i*2*PI/n),o+r*Math.sin(i*2*PI/n)]))
const near=(K,d,o,reach,fn)=>PARTS.push([...K.at(d,o),reach,fn])
const lines_=(K,...list)=>{for(let l of list)for(let [p,r,fn] of K.parts(l))near(K,p[0],p[1],r+3,fn)}
const floorOf=(K,wings)=>{let g=[];for(let {r:[a,b,c,e],y,post} of wings)if(!y&&!post)for(let d of [a,b])for(let o of [c,e])g.push(K.level(d,o));g.sort((a,b)=>a-b);return g[Math.floor(g.length*.7)]+.12} // as CITY.kit does
// a house of the kit. more: what else is drawn with its walls, given the height of its floor. stacks: its chimneys
const build=(K,wings,more,stacks)=>{for(let w of wings)if(!w.y)BARE.push([K,...w.r])
 if(wings.every(w=>w.post)){for(let w of wings)near(K,(w.r[0]+w.r[1])/2,(w.r[2]+w.r[3])/2,6,()=>K.shelter(w));return} // a roof on posts alone is no building
 let rows=K.rows({wings,stacks});if(more){let draw=rows[0].draw;rows[0].draw=()=>{draw();let y=floorOf(K,wings);M.level(y);more(y)}}ROWS.push(...rows)}
const bare=(K,...r)=>BARE.push([K,...r]) // no trees of the map
const plant=(K,kind,h,w,...spots)=>{for(let [d,o] of spots)PLANTED.push([...K.at(d,o),kind,h,w])}
const bays=(K,d0,d1,o,deep,step=2.55)=>{ // a row of parking places along d, some with cars
 let n=Math.floor(Math.abs(d1-d0)/step),k=Math.sign(d1-d0),face=K.toWorld(0,Math.sign(deep)),r=Math.atan2(face[0],face[1])
 near(K,(d0+d1)/2,o+deep/2,Math.abs(d1-d0)/2+3,()=>{for(let i=0;i<=n;i++)stroke(K,[d0+k*i*step,o],[d0+k*i*step,o+deep],.1)})
 for(let i=0;i<n;i++){let [x,z]=K.at(d0+k*(i+.5)*step,o+deep*.48);CARS.push([x,z,hash(z,x)<.7?r:r+PI])}}

// ---------------------------------------------------------------- pieces
const stroke=(K,p,q,w=.08,col=LINE)=>{let [x,z]=K.at(...p),[u,v]=K.at(...q);paintLine((x+u)/2,(z+v)/2,Math.atan2(u-x,v-z),hypot(u-x,v-z)+w,w,col,.016)}
const slab=(K,kind,d,o,y,h,w,l,col,type=8)=>{let [x,z]=K.at(d,o);block(store(kind,x,z),x,z,y,h,w,l,...K.toWorld(0,1),C3(col),type,.3)} // y above the sea, w along d
const stick=(K,d,o,h,w,col)=>{let [x,z]=K.at(d,o);pole(col,x,h/2-.1,z,w,h+.2,w);furniture.push([x,z,x,z,Math.max(.06,w/2),false])}
const post=(K,d,o,y,w,col=WHITE)=>{let g=K.level(d,o)-.2;slab(K,'trim',d,o,g,y-g,w,w,col,13);let p=K.at(d,o);furniture.push([...p,...p,w*.7,false])} // from the ground up to y
const solid=(K,p,q,r=.1)=>furniture.push([...K.at(...p),...K.at(...q),r,false])
// a grid on a wall at p that looks along n: b runs into the building
const wallAt=(K,p,n)=>{let [x,z]=K.at(...p),[u,v]=K.toWorld(...n);return M.grid(x,z,-v,u)}
function sash(K,p,n,y,w,h,{shut,...how}={}){ // shut: shutters on both sides, or their colour
 let g=wallAt(K,p,n);M.opening(...g.at(0,-.01),y,w,h,g.uz,-g.ux,WHITE,{round:false,nxw:4,nyw:4,rim:.13,...how})
 if(shut)for(let s of [-1,1])M.box_('trim',g,s*(w/2+.16+w*.24),-.04,y-.04,w*.48,h+.08,.07,shut>1?shut:SHUTTER,21)
 if(how.glass!==false)M.box_('trim',g,0,-.08,y-.2,w+.4,.1,.22,WHITE,13)}
// panes from p to q, between two heights over the floor
const glaze=(K,p,q,n,y0,y1,nx,ny,col=DARK,off=.06)=>{let [u,v]=[n[0]*off,n[1]*off],P=(p,h)=>M.at3(K.grid??=M.grid(...K.at(0,0),...K.toWorld(1,0)),p[0]+u,p[1]+v,h),N=K.toWorld(...n);M.glazed('trim',[P(p,y0),P(q,y0),P(q,y1),P(p,y1)],[N[0],0,N[1]],nx,ny,col)}
// a railing between two points, both at the same height above the sea
const railing=(K,p,q,y,h=1,col=DARK,type=17)=>{let P=(p,h)=>{let [x,z]=K.at(...p);return [x,y+h,z]},[a,b]=K.toWorld(q[1]-p[1],p[0]-q[0]);M.level(0);for(let s of [-1,1])M.face('rail',[P(p,0),P(q,0),P(q,h),P(p,h)],[a*s,0,b*s],col,type)}
const umbrella=(K,d,o,r=1.6,col=0xf6f3ea,h=2.3)=>near(K,d,o,3,()=>{let [x,z]=K.at(d,o);stick(K,d,o,h+.3,.07,0x8d7a5e);M.level(K.level(d,o));M.turned('trim',x,z,[[r,h],[.06,h+r*.38]],8,col)})
const table=(K,d,o,col=0x6f5b45)=>near(K,d,o,3,()=>{let g=K.level(d,o);slab(K,'trim',d,o,g+.7,.06,.9,.9,col,13);slab(K,'trim',d,o,g-.1,.8,.1,.1,DARK,13);for(let s of [-1,1]){slab(K,'trim',d+s*.85,o,g+.4,.07,.45,.45,col,13);slab(K,'trim',d+s*1.05,o,g-.1,1,.06,.42,col,13)}solid(K,[d-.8,o],[d+.8,o],.4)})
const lounger=(K,d,o,to=1)=>near(K,d,o,2,()=>{let g=K.level(d,o);slab(K,'trim',d,o,g+.12,.2,1.9,.62,0xf2efe6,13);slab(K,'trim',d-to*.75,o,g+.3,.28,.5,.62,0xf2efe6,13);solid(K,[d-.7,o],[d+.7,o],.25)})
const bench=(K,d,o)=>near(K,d,o,2,()=>{let g=K.level(d,o);slab(K,'trim',d,o,g+.42,.07,1.8,.42,0x7a5a3a,13);for(let s of [-.7,.7])slab(K,'trim',d+s,o,g-.1,.52,.1,.38,0x8d8a84,13);solid(K,[d-.7,o],[d+.7,o],.25)})
const ball=(K,d,o,r=.7)=>near(K,d,o,2,()=>{let [x,z]=K.at(d,o);shape(shrub,new T.Color(0xbfd87e).multiplyScalar(1.4),x,r*.8,z,r*2,r*1.9,r*2,0,d);furniture.push([x,z,x,z,r*.6,false])})
const pot=(K,d,o)=>near(K,d,o,2,()=>{let [x,z]=K.at(d,o);M.level(gnd(x,z));M.turned('trim',x,z,[[.24,-.1],[.36,.5],[.3,.52]],8,0x8a5a42);shape(shrub,new T.Color(0xbfd87e).multiplyScalar(1.4),x,.95,z,.9,1,.9,0,d);furniture.push([x,z,x,z,.3,false])})
// a dark board with the name of the hotel on it, in front of the hedge
const board=(K,d,o,turn,text,w=3.4)=>{let P=frame(...K.at(d,o),K.deg+turn);near(P,0,0,5,()=>{let g=Math.max(P.level(-w/2,0),P.level(w/2,0));slab(P,'trim',0,0,g-.4,1.95,w,.16,0x23302c,13);M.level(g);M.words(text,wallAt(P,[0,.08],[0,1]),0,.85,w*.86,.52,'#efe9d8');solid(P,[-w/2,0],[w/2,0],.15)})}
// what feet and wheels stand on: a floor or a flight from p to q, w wide, with the heights at both ends, laid once
const FLOORS=new Set(),carry=(K,p,q,w,y0,y1)=>{let [x,z]=K.at(...p),[u,v]=K.at(...q),key=x.toFixed(1)+z.toFixed(1)+u.toFixed(1);if(FLOORS.has(key))return;FLOORS.add(key);let l=hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,r=w/2+2
 deckCells.add(Math.min(x,u)-r,Math.min(z,v)-r,Math.max(x,u)+r,Math.max(z,v)+r,{x,z,u,v,dx,dz,l,w,y0,y1,h0:9,h1:9,n:-1,name:'',fill:true,a:0,b:0,ax:dz,az:-dx,bx:dz,bz:-dx})}
// steps down from a floor at y, from the wall at p towards n; first: how far the floor goes on before them
const steps=(K,p,n,y,w,deep=.34,col=0xc9c2b2,first=0)=>{let P=k=>[p[0]+n[0]*k,p[1]+n[1]*k],low=K.level(...P(first+2)),m=Math.max(1,Math.ceil((y-low)/.16));for(let i=0;i<m;i++){let k=first+(i+1)*deep,top=y-.02-i*.16,h=i===m-1?Math.max(.3,top-low+.8):.17;slab(K,'trim',p[0]+n[0]*k/2,p[1]+n[1]*k/2,top-h,h,n[0]?k:w,n[0]?w:k,col,8)}if(first)carry(K,P(0),P(first+deep),w,y,y);carry(K,P(first+deep),P(first+m*deep+.3),w,y,low)} // each one reaches back to the wall

// ---------------------------------------------------------------- what grows there
const MAP=frame(0,0,0)
// a big tree with a crown of its own look, at a spot of the map. The bigger ones keep a plain crown for when nobody is near
const WOODS=[],big=(x,z,h,w,how={})=>{WOODS.push([x,z,0,h,w]);bare(MAP,x-2,x+2,z-2,z+2);near(MAP,x,z,w/2,()=>MAP.tree(x,z,{h,w,...how}))}
const EVERGREEN={low:.36,leaf:[0x9db878,0x86a466,0xb2c98a],bark:0x6b6055,round:.85,limbs:7,hang:5},PLANE={low:.4,leaf:[0xe6f59a,0xd4ea86,0xf2fab4],bark:0xb0a792,hang:5},OAK={low:.32,leaf:[0xd2e08c,0xb8cc78,0xe2eea4],bark:0x7d7468,hang:10},OLD={low:.3,leaf:[0xb4c47c,0x9db06a,0xc9cf90],bark:0x4f463d,limbs:6,thick:.75,round:.7,hang:6},LIGHT={low:.4,leaf:[0xe9f7a8,0xd6ec90,0xf4fcc0],bark:0xb8b0a0},GLOSSY={low:.3,leaf:[0xc0d884,0xa8c46c,0xd4ea9c],bark:0x8d7f70,hang:5,thick:.2}
const CAMPHOR={low:.3,leaf:[0xe6d27c,0xcfb864,0xb6c470,0xeedc8e,0xa2b866],bark:0x8d8070,hang:9},LEAFLESS={bare:1,low:.14,limbs:8,bark:0xa0958c} // new leaves of camphor trees are golden in September, and some trees have none yet
const clump=(x,z,y,w,h,col,l=w)=>shape(shrub,new T.Color(col).multiplyScalar(1.4),x,y,z,w,h,l,0,x) // y: its middle, over the ground
const tuft=(x,y,z,l,col=0x9db478)=>shape(headOfLeaves(),new T.Color(col).multiplyScalar(1.35),x,y,z,l,l,l,0,x*7+z) // y: over the ground
// a cabbage tree, with one head on a thin trunk, and a tree aloe, whose stem forks into a few
const cordyline=(x,z,h,l=.95)=>{bare(MAP,x-1,x+1,z-1,z+1);near(MAP,x,z,2,()=>{stick(MAP,x,z,h,.13,0x8d7f6c);tuft(x,h,z,l,0x8fae66);tuft(x,h+.12,z,l*.85,0xa4c07a)})}
const aloe=(x,z,h,heads=3)=>{bare(MAP,x-1,x+1,z-1,z+1);near(MAP,x,z,3,()=>{let g=gnd(x,z),f=h*.5;beam(0xb09a80,x,-.1,z,x,f,z,.24);furniture.push([x,z,x,z,.12,false]);for(let i=0;i<heads;i++){let a=i*2.4+x,o=.6+.45*hash(i,x),u=x+o*Math.cos(a),v=z+o*Math.sin(a),y=g+h*(.82+.18*hash(z,i))-gnd(u,v);beam(0xb09a80,x,f-.1,z,u,y,v,.14);tuft(u,y,v,1.35,i%2?0x93a874:0xa8ba84)}})}
// a yucca: a few stems from one foot, [dx, dz, height, length of the leaves], each with a thick head of stiff leaves over dead ones
const yucca=(x,z,stems)=>{bare(MAP,x-1,x+1,z-1,z+1);near(MAP,x,z,3,()=>{let g=gnd(x,z),last;furniture.push([x,z,x,z,.15,false]);for(let [dx,dz,h,l,fork] of stems){let u=x+dx,v=z+dz,y=g+h-gnd(u,v),k=fork||0,a=fork?last[0]*k:dx*.15,b=fork?last[1]*k:dz*.15;beam(0xa08d74,x+a,fork?last[2]*k:-.1,z+b,u,y,v,fork?.13:.17);if(!fork)last=[dx,dz,h];tuft(u,y-.45,v,l*.8,0x9c875a);tuft(u,y,v,l,0x8fa566);tuft(u,y+.18,v,l*.85,0xa9bb80)}})} // fork: how far up the stem before it this one leaves it
// a young date palm without a trunk
const frond=(x,z,l)=>{for(let i=0;i<13;i++){let k=l*(.8+.3*hash(i,x));shape(palmBlade,new T.Color(0xecf2e2).multiplyScalar(.75+.3*hash(i,z)),x,.12,z,1,1,1);dummy.position.set(x,.12,z);dummy.scale.set(k,k*.8,k*.42);dummy.rotation.set(0,i*2.4,.35+.85*(i%4)/3,'YZX');dummy.updateMatrix();batches.get(palmBlade).at(-1)[0].copy(dummy.matrix)}}
// a tall palm with a thin grey trunk and dead leaves below its crown
const palm=(x,z,h)=>{bare(MAP,x-1,x+1,z-1,z+1);near(MAP,x,z,3,()=>{fanPalm(x,z,h);let brown=batches.get(fanTrunk);brown.pop?.();if(!brown.length)batches.delete(fanTrunk);M.level(gnd(x,z));M.turned('trim',x,z,[[.36,-.2],[.25,.35],[.17,h*.35],[.14,h*.8],[.2,h-.9],[.16,h]],8,0xaaa191)
 for(let i=0;i<10;i++){let y=h-.9-.1*i,l=1.35+.3*hash(i,z);shape(fan,new T.Color(0xb39a6c).multiplyScalar(.75+.35*hash(i,x)),x,y,z,1,1,1);dummy.position.set(x,y,z);dummy.scale.set(l,l,l);dummy.rotation.set(0,i*2.4+1,-1.32+.12*hash(z,i),'YZX');dummy.updateMatrix();batches.get(fan).at(-1)[0].copy(dummy.matrix)}})}
// a date palm with a thick trunk and dead leaves that hang below its crown
const datePalm=(x,z,h,r=.36)=>{bare(MAP,x-1.5,x+1.5,z-1.5,z+1.5);near(MAP,x,z,4,()=>{tree(x,z,h);M.level(gnd(x,z));M.turned('trim',x,z,[[r*1.35,-.2],[r*1.1,.4],[r,h*.5],[r*1.05,h-1],[r*1.5,h-.5],[r*.6,h]],10,0x93806a,21)
 for(let i=0;i<16;i++){let l=1+.3*hash(i,z);shape(palmBlade,new T.Color(i%3?0xc9a877:0xa9b08a).multiplyScalar(.7+.35*hash(i,x)),x,h-.35,z,1,1,1);dummy.position.set(x,h-.35,z);dummy.scale.set(l,l*.8,l*.5);dummy.rotation.set(0,i*2.4+1,-.75-.5*hash(z,i),'YZX');dummy.updateMatrix();batches.get(palmBlade).at(-1)[0].copy(dummy.matrix)}})}
// a small tree with thin stems and so few leaves that one sees through it
const airy=(x,z,h,w,col=0xd8ec94,n=15)=>{bare(MAP,x-1,x+1,z-1,z+1);near(MAP,x,z,w/2,()=>{furniture.push([x,z,x,z,.12,false]);for(let i=0;i<5;i++){let a=i*1.26+x,r=w*.3;beam(0x7d7060,x+.12*Math.cos(a),-.1,z+.12*Math.sin(a),x+r*Math.cos(a),h*(.62+.2*hash(i,z)),z+r*Math.sin(a),.07)}
 for(let i=0;i<n;i++){let a=i*2.4,k=Math.sqrt((i+.5)/n),r=w*.44*k,s=w*(.17+.09*hash(i,1));clump(x+r*Math.cos(a),z+r*Math.sin(a),h*(.93-.36*k*k-.16*hash(i,4)),s*1.5,s*.55,new T.Color(col).multiplyScalar(.85+.3*hash(i,2)).getHex())}})}
// a tall thin cypress
const cypress=(K,d,o,h=7,r=.75)=>near(K,d,o,3,()=>{let [x,z]=K.at(d,o),n=Math.max(3,Math.round(h/2.2)),col=[0x8eaa78,0x98b480,0x86a272][Math.floor(hash(x,z)*3)];stick(K,d,o,h*.5,r*.3,0x6b5a4a)
 for(let i=0;i<n;i++){let k=(i+.5)/n,w=r*2.3*Math.min(1,.62+2.4*k,1.5-1.34*k),l=h/n*1.75;shape(shrub,new T.Color(col).multiplyScalar(1.05+.25*hash(i,x)),x,Math.min(h-l*.42,h*k),z,w,l,w,0,i*1.9+x)}furniture.push([x,z,x,z,r*.6,false])})

// ---------------------------------------------------------------- into the squares
const within=(r,x,z,m=0)=>{let [d,o]=r[0].back(x,z);return d>r[1]-m&&d<r[2]+m&&o>r[3]-m&&o<r[4]+m},inside=(p,x,z)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const middle=p=>p.reduce((s,q)=>[s[0]+q[0]/p.length,s[1]+q[1]/p.length],[0,0]),bounds=p=>[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))]
const free=(x,z,m)=>!BARE.some(r=>within(r,x,z,m)) // room for a tree of the map
// hands everything over to the square that starts at x0, z0
function deliver(data,x0,z0){
 let mine=(x,z)=>x>=x0&&x<x0+500&&z>=z0&&z<z0+500
 for(let b of ROWS)if(mine(...middle(b[2])))data.B.push(Object.assign([...b],{paint:b.paint,draw:b.draw}))
 while(data.ground.length<GROUND.length)data.ground.push([[],[]])
 CITY.carve(data.ground,[x0,z0,x0+500,z0+500],LAID.filter(([,p])=>{let b=bounds(p);return b[0]<x0+500&&b[2]>x0&&b[1]<z0+500&&b[3]>z0}));
 (data.trees??=[]).push(...PLANTED.filter(t=>mine(t[0],t[1])));(data.woods??=[]).push(...WOODS.filter(t=>mine(t[0],t[1])));(data.cars??=[]).push(...CARS.filter(c=>mine(c[0],c[1])))
 data.local=[...(data.local||[]),...PARTS.filter(p=>mine(p[0],p[1]))]}
return {frame,MAP,LAID,ROWS,PARTS,CARS,PLANTED,BARE,WOODS,EVERGREEN,PLANE,OAK,OLD,LIGHT,GLOSSY,CAMPHOR,LEAFLESS,big,clump,tuft,cordyline,aloe,yucca,frond,palm,datePalm,airy,cypress,rect,lay,path,round,near,lines_,floorOf,build,bare,plant,bays,stroke,slab,stick,post,solid,wallAt,sash,glaze,railing,umbrella,table,lounger,bench,ball,pot,board,steps,carry,within,inside,middle,bounds,free,deliver}}
}
