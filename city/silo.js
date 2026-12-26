// The Silo District of the V&A Waterfront: the terrace with its curved steps and its ramp, the Silo Hotel and Zeitz MOCAA in
// the grain elevator of 1924, the track shed in front of them, and what stands on the squares round them. No 1 Silo, Nedbank
// and the dust house are in city/quays.js, No 5 Silo and the Radisson Red in city/landmarks.js, the dry dock and the repair
// yard in city/harbour.js.
// Places were read off aerial pictures, allowing for the lean of tall things in them, and levels, fronts and materials off
// street pictures of 2017 to 2026. The pictures were only looked at; none is in the game. Heights are estimates, made by
// counting steps and comparing with people. Names are plain lettering, never logos.
(()=>{
const {grid,at3,ahead,aside,face,box_,turned,opening,strip,words,bar,level}=CITY.mason
const {F,TOP,RISE,TREAD,LOOP,FLIGHTS,WEST,SOUTH,NARROW,END,DEPTH,LEGS,BACK,MOUTH,TURN,WALL,spot,front,arc,outline,level:slope}=CITY.siloSteps
const IRON=0x1b1e20,STONE=0x77706a,PALE=0xc9c5ba,WOOD=0x9a7248,STEEL=0xb4babc,STAIR=0xb5afa2,HEDGE=0x4d6332,up=[0,1,0]
const still=o=>{o.userData.still=true;o.receiveShadow=true;S.add(o);return o}
// parts drawn with the tools of city/landmarks.js, there for good
const build=fn=>{level(0);let g=CITY.apart(fn);g.traverse(o=>{if(o.isMesh)o.userData.still=true});S.add(g);return g}
const wallLine=(points,r=.2)=>{for(let i=1;i<points.length;i++)solid(...points[i-1],...points[i],r,false)}
const post=(x,z,r=.1)=>solid(x,z,x,z,r,false)

// ---------------------------------------------------------------- paving
function picture(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const speckle=(g,w,h,n,tones,a=.35)=>{for(let i=0;i<n;i++){g.fillStyle=tones[Math.floor(rand()*tones.length)];g.globalAlpha=a*(.4+rand()*.6);let s=1+rand()*2.4;g.fillRect(rand()*w,rand()*h,s,s)}g.globalAlpha=1}
const paint=(map,lift=1)=>new T.MeshStandardMaterial({map,roughness:.93,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-lift,polygonOffsetUnits:-lift*2})
// small stones in rows, each a little different: r, g and b of the stone, how much they differ, and the joint between them
const setts=(tone,vary,joint,lift,cols=12,rows=12,size=256)=>paint(picture(size,size,(g,w)=>{g.fillStyle=joint;g.fillRect(0,0,w,w);let a=w/cols,b=w/rows;for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){let k=1-vary+2*vary*rand();g.fillStyle=`rgb(${tone.map(v=>Math.round(v*k)).join()})`;g.fillRect((i+(j%2)*.5)*a+.8,j*b+.8,a-1.6,b-1.6)}}),lift)
const terraceMat=paint(picture(256,256,(g,w)=>{g.fillStyle='#96836f';g.fillRect(0,0,w,w);speckle(g,w,w,3600,['#665746','#b8a68e','#7c6a57','#cdbea6'])}))
const slabMat=paint(picture(512,512,(g,w)=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){let k=150+rand()*12;g.fillStyle=`rgb(${k},${k-5},${k-15})`;g.fillRect(i*w/2,j*w/2,w/2,w/2)}
 speckle(g,w,w,9000,['#7f7b70','#b5b0a2','#726f66','#c4bfb1'],.25);g.strokeStyle='rgba(84,80,72,.7)';g.lineWidth=2;g.strokeRect(0,0,w/2,w/2);g.strokeRect(w/2,w/2,w/2,w/2)}))
const bandMat=setts([186,181,168],.1,'#8d887c',3),discMat=setts([104,104,102],.16,'#5b5a56',3),greyMat=setts([128,128,127],.13,'#6f6e6a',2),paleMat=setts([176,169,154],.12,'#8b8578',1),brickMat=setts([116,88,78],.14,'#5f4a42',3,8,16)
// a flat or sloping surface: triangles of an outline, cut into cells where it slopes so that it follows y
function sheet(p,y,mat,size,cell=0){
 let P=[],N=[],U=[],put=q=>T.ShapeUtils.triangulateShape(q.map(v=>new T.Vector2(...v)),[]).forEach(t=>{let v=t.map(j=>q[j]),a=(v[1][1]-v[0][1])*(v[2][0]-v[0][0])-(v[1][0]-v[0][0])*(v[2][1]-v[0][1]);if(Math.abs(a)<1e-4)return;if(a<0)v.reverse()
  for(let [x,z] of v){let [a,b]=F.back(x,z);P.push(x,typeof y==='function'?y(x,z):y,z);N.push(0,1,0);U.push(a/size,b/size)}})
 if(!cell)put(p);else{
  let clip=(q,k,at,s)=>q.flatMap((a,i)=>{let b=q[(i+1)%q.length],u=(a[k]-at)*s,v=(b[k]-at)*s,t=u/(u-v);return [...u>=0?[a]:[],...u>=0!==v>=0?[[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]]:[]]})
  let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),z0=Math.min(...zs),x0=Math.min(...xs)
  for(let z=z0;z<Math.max(...zs);z+=cell){let row=clip(clip(p,1,z,1),1,z+cell,-1);if(row.length<3)continue;for(let x=x0;x<Math.max(...xs);x+=cell){let q=clip(clip(row,0,x,1),0,x+cell,-1);if(q.length>2)put(q)}}}
 let g=new T.BufferGeometry();for(let [k,v,n] of [['position',P,3],['normal',N,3],['uv',U,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
 if(typeof y==='function')g.computeVertexNormals();return still(new T.Mesh(g,mat))}
const round=(x,z,r,n=20,turn=0)=>Array.from({length:n},(_,i)=>[x+r*sin(turn+i*2*PI/n),z+r*cos(turn+i*2*PI/n)])
const quadOf=(a0,b0,a1,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>F.at(...q))

// ---------------------------------------------------------------- the terrace, its steps and its ramp
sheet(outline,(x,z)=>slope(x,z)+.05,terraceMat,3,4)
{ // bands of pale setts run across it from the wall, on the lines of the steps, and the first two follow the bend as well
 let west=b=>-39.2+(b+4.3)*.39,line=(d,w)=>[...front(d),...front(d+w).reverse()]
 for(let b of [-6.2,-8.9,-11.6,-14.3,-17,-19.7,-22.4,-25.1,-27.8])sheet(quadOf(west(b-.45)+.4,b-.45,b>-13?-30.2:-28.2,b+.45),TOP+.06,bandMat,1.6)
 sheet(line(DEPTH+.4,.5),TOP+.06,bandMat,1.6);sheet(line(DEPTH+2.5,.9),TOP+.06,bandMat,1.6)
 sheet(quadOf(-38.2,-5.6,-30.2,-2.5),TOP+.065,slabMat,3)
 for(let w of [0,.8])sheet([[3451.2+w,-918],[3451.35+w,-918],[3454.2+w,-882.2],[3454.05+w,-882.2]],(x,z)=>slope(x,z)+.065,bandMat,1.6,4)
 sheet(round(3454.7,-878.6,3.3,32),TOP+.07,bandMat,1.6);sheet(round(3454.7,-878.6,3,32),TOP+.08,discMat,1.6)}
build(()=>{
 const at=(t,d,y)=>{let [x,z]=spot(t,d);return [x,y,z]},of=(y,u)=>typeof y==='function'?y(u):y
 // parts that run round with the steps, from t0 to t1 degrees: an upright face that looks down to the square (1) or up to the
 // terrace (-1), a top between two lines, and an end that looks on round the circle (1) or back to the stairs (-1)
 const bend=(d,t0,t1,y0,y1,colour,type=8,s=1,kind='trim',n=5)=>{for(let i=0;i<n;i++){let u=i/n,v=u+1/n,a=t0+(t1-t0)*u,b=t0+(t1-t0)*v,m=(a+b)/360*PI;face(kind,[at(a,d,of(y0,u)),at(b,d,of(y0,v)),at(b,d,of(y1,v)),at(a,d,of(y1,u))],[cos(m)*s,0,sin(m)*s],colour,type)}}
 const deck=(d0,d1,t0,t1,y,colour,type=13,n=5)=>{for(let i=0;i<n;i++){let u=i/n,v=u+1/n,a=t0+(t1-t0)*u,b=t0+(t1-t0)*v;face('trim',[at(a,d0,of(y,u)),at(b,d0,of(y,v)),at(b,d1,of(y,v)),at(a,d1,of(y,u))],up,colour,type)}}
 const end=(t,d0,d1,y0,y1,s,colour,type=8)=>face('trim',[at(t,d0,y0),at(t,d1,y0),at(t,d1,y1),at(t,d0,y1)],[sin(t*PI/180)*s,0,-cos(t*PI/180)*s],colour,type)
 // steel posts with a handrail and thin wires between them, along points [x, y, z]
 const wires=(p,h=1,n=5)=>{for(let i=0;i<p.length;i++){let q=p[i],r=p[i+1],on=(v,k)=>[v[0],v[1]+k,v[2]];bar(q,on(q,h),.05,STEEL);if(!r)continue;bar(on(q,h),on(r,h),.055,STEEL);for(let k=1;k<=n;k++)bar(on(q,h*k/(n+1)),on(r,h*k/(n+1)),.016,STEEL)}}
 // the steps: a riser and a tread at a time, along their front edges
 let edges=FLIGHTS.flatMap(([,n],k)=>Array.from({length:n},(_,i)=>k*LOOP+i*TREAD)),landing=k=>k===6||k===13
 edges.forEach(function flight(d,k){let y0=k*RISE,y1=y0+RISE+(k===21?.05:0),A=front(d),B=front(edges[k+1]??d+.42)
  for(let i=1;i<A.length;i++){let [x,z]=A[i-1],[u,v]=A[i],[m,o]=B[i],[q,r]=B[i-1],l=hypot(u-x,v-z);if(l<.05)continue
   face('trim',[[x,y0-.02,z],[u,y0-.02,v],[u,y1,v],[x,y1,z]],[z-v,0,u-x].map(t=>t*Math.sign((z-v)*(3480-x)+(u-x)*(-855-z)||1)),0x8f8a80);face('trim',[[x,y1,z],[u,y1,v],[m,y1,o],[q,y1,r]],up,landing(k)?0xbdb7aa:STAIR,13)}
  // where the flights end, a landing or the terrace runs on past them, higher or lower
  let e=edges[k+1]??d+.42;for(let [a,b,h] of [[-2,LEGS[1][0],0],[LEGS[1][0],LEGS[3][0],7*RISE],[LEGS[3][0],LEGS[5][0],14*RISE],[LEGS[5][0],99,TOP]]){let p=Math.max(a,d),q=Math.min(b,e);if(q-p<.02||Math.abs(h-y1)<.06)continue;end(END,p,q,Math.min(h,y1),Math.max(h,y1),h<y1?1:-1,STAIR)}})
 // ---- the ramp. Six legs climb between hedges, two for each flight, and turn before the wall at the end
 let legs=LEGS.map(([d,y0,y1,w])=>({d,w,h:u=>RISE*(y0+(y1-y0)*u)+.02})),turns=[3.5,10.5,18].map(n=>n*RISE+.02)
 legs.forEach(({d,w,h},i)=>{deck(d,d+w,MOUTH,TURN,h,0xaaa498);if(i>0&&i%2===0)return;if(!i)bend(d,MOUTH,WALL[0],-.1,u=>h(Math.min(1,u*(WALL[0]-MOUTH)/(TURN-MOUTH))),STONE,25,1,'trim',6)})
 for(let j of [0,1,2]){let a=legs[2*j].d,b=legs[2*j+1].d+legs[2*j+1].w+.05,y=turns[j],next=turns[j+1];deck(a,j<2?legs[2*j+2].d:BACK,TURN,WALL[0]+.1,y,0xaaa498,13,2)
  if(next){let d=legs[2*j+2].d;bend(d,TURN,WALL[0],y-.1,next,STONE,25,1,'trim',2);wires([at(TURN,d,next),at(WALL[0],d,next)])}}
 // the landings and the terrace run on to the mouths of the legs, each with a low stone front and a railing on it
 for(let [i,y] of [[1,7],[3,14],[5,22]]){let d0=legs[i].d,d1=legs[i+2]?.d??BACK,h=y*RISE+.03;deck(d0,d1,END,MOUTH,h,0xbdb7aa,13,2);bend(d0,END,MOUTH,h-RISE*(y===22?8:7)-.1,h,STONE,25,1,'trim',2)
  wires([at(END+.25,d0+.05,h),at(MOUTH-.1,d0+.05,h)]);let e=y===22?DEPTH:Math.floor(y/7)*LOOP-LOOP+6*TREAD,from=(y-(y===22?8:7))*RISE;const handrail=()=>{bar(at(END+.12,e-(y===22?7:6)*TREAD-.25,from+.92),at(END+.12,e,h+.92),.05,STEEL);for(let [d,k] of [[e-(y===22?7:6)*TREAD-.2,from],[e,h]])bar(at(END+.12,d,k),at(END+.12,d,k+.92),.05,STEEL)};handrail()}
 // the thick low wall beside the first leg
 {let y=1.8,[a,b]=[0,LEGS[1][0]];bend(a,MOUTH,TURN,-.1,y,STONE,25);bend(b,MOUTH,TURN,0,y,STONE,25,-1);deck(a-.05,b+.05,MOUTH-.1,TURN+.1,y+.1,PALE);bend(a-.05,MOUTH-.1,TURN+.1,y,y+.1,PALE);bend(b+.05,MOUTH-.1,TURN+.1,y,y+.1,PALE,8,-1);end(MOUTH-.05,a,b,-.1,y+.1,-1,STONE,25);end(TURN+.05,a,b,0,y+.1,1,STONE,25);wallLine(arc((a+b)/2,MOUTH+.4,TURN-.4),.4)}
 // a handrail along the open side of the first leg
 {let n=7,p=Array.from({length:n+1},(_,i)=>{let t=MOUTH+1+(WALL[0]-MOUTH-1.2)*i/n;return at(t,LEGS[0][0]+.05,legs[0].h(clamp((t-MOUTH)/(TURN-MOUTH),0,1)))});wires(p,.95,1);wallLine(p.map(q=>[q[0],q[2]]),.06)}
 // hedges between the legs, behind a railing with panels of dark mesh
 for(let i of [1,2,3,4,5]){let a=legs[i].d+legs[i].w,b=legs[i+1]?.d??BACK,low=legs[i].h,high=legs[i+1]?.h??(()=>TOP),foot=u=>Math.min(low(u),high(u))-.1,top=u=>Math.max(low(u),high(u))+1
  bend(a,MOUTH,TURN,foot,u=>Math.max(low(u),high(u))+.12,STONE,25);bend(b,MOUTH,TURN,foot,u=>Math.max(low(u),high(u))+.12,STONE,25,-1)
  bend(a+.08,MOUTH+.1,TURN-.1,foot,top,HEDGE,18);bend(b-.06,MOUTH+.1,TURN-.1,foot,top,HEDGE,18,-1);deck(a+.08,b-.06,MOUTH+.1,TURN-.1,top,0x587039,18);for(let [t,s,u] of [[MOUTH+.1,-1,0],[TURN-.1,1,1]])end(t,a+.02,b-.02,low(u)-.1,top(u),s,HEDGE,18)
  if(i<5){bend(a+.02,MOUTH+.1,TURN-.1,low,u=>top(u)-.12,0x3a4042,22,1,'rail');let n=5;for(let k=0;k<=n;k++){let u=k/n,t=MOUTH+.1+(TURN-MOUTH-.2)*u;bar(at(t,a-.01,low(u)),at(t,a-.01,top(u)-.1),.05,STEEL);if(k<n){let v=u+1/n;bar(at(t,a-.01,top(u)-.1),at(t+(TURN-MOUTH-.2)/n,a-.01,top(v)-.1),.05,STEEL)}}}
  wallLine(arc((a+b)/2,MOUTH+.4,TURN-.4),.3)}
 // walls of dark stone with a pale coping, between two points: thickness, bottom and top
 const stone=(p,q,w,y0,y1,colour=STONE,type=25)=>{let l=hypot(q[0]-p[0],q[1]-p[1]),g=grid(...p,q[0]-p[0],q[1]-p[1]);box_('trim',g,l/2,0,y0,l,y1-y0,w,colour,type);box_('trim',g,l/2,0,y1,l+.1,.1,w+.1,PALE);wallLine([p,q],w/2)}
 stone(spot((WALL[0]+WALL[1])/2,-1.2),spot((WALL[0]+WALL[1])/2,BACK),1.35,-.1,TOP+.75);stone(spot(WALL[1]-.4,-1),[3483.3,-888.8],.5,-.1,TOP+.75)
 // the wall between the terrace and the steps runs on past them as one side of the way into the parking garage below
 stone(F.at(-29.4,-13.2),F.at(-29.4,-2.3),1.4,-.1,TOP+.55);stone(F.at(-29.9,-2.3),F.at(-29.9,1.5),2,-.1,TOP+.55);stone(F.at(-38.1,-2.3),F.at(-38.1,1.6),1.4,-.1,TOP+.6)
 {let a=WEST+.12,n=[[SOUTH+.1,0],...FLIGHTS.flatMap(([from,k],i)=>[[SOUTH-NARROW*i*LOOP,from*RISE],[SOUTH-NARROW*(i*LOOP+(k-1)*TREAD),(from+k)*RISE]])].map(([b,y])=>at3(F,a,b,y+.92));for(let i=1;i<n.length;i++){bar(n[i-1],n[i],.05,STEEL);bar([n[i][0],n[i][1]-.92,n[i][2]],n[i],.045,STEEL)}}
 // the way in: a face of brown plaster, an opening with a dark door, a painted hump and a red sign
 {let PLASTER=0x8b8378,f=grid(...F.at(0,-2.3),F.ux,F.uz),s=(a0,a1,y0,y1,c,type,o=0)=>{let [x,z]=f.at((a0+a1)/2,o);strip('shell',x,z,a1-a0,-f.uz,f.ux,y0,y1,c,type)}
  s(-37.4,-36,-.1,TOP+.2,PLASTER,8);s(-36,-30.9,2.25,TOP+.2,PLASTER,8);s(-36,-30.9,-.1,2.25,0x1b1d1e,21,-.35);box_('trim',f,-33.45,-.18,2.2,5.1,.05,.36,PLASTER);box_('trim',f,-35.98,-.18,0,.05,2.25,.36,PLASTER)
  box_('trim',f,-33.4,.05,TOP+.2,8.2,.1,.5,PALE);for(let [a,w] of [[-37.3,1.7],[-33.9,.7]]){box_('trim',f,a,-.15,TOP+.1,w,.95,.6,PLASTER);box_('trim',f,a,-.15,TOP+1.05,w+.1,.1,.7,PALE)}
  for(let [a0,a1] of [[-36.4,-34.3],[-33.5,-30.9]])for(let h of [.5,.75,1])bar(at3(f,a0,-.1,TOP+h),at3(f,a1,-.1,TOP+h),.05,PALE)
  for(let i=0;i<14;i++)box_('trim',f,-37.2+i*.46,1.4,0,.46,.07,.35,i%2?0x1d1f20:0xd9a51f);let [x,z]=f.at(-36.7,.04),D=(r,c,o)=>face('trim',Array.from({length:16},(_,i)=>{let [X,Z]=f.at(-36.7+r*cos(i*PI/8),.04+o);return [X,1.55+r*sin(i*PI/8),Z]}),ahead(f,1),c);D(.3,0xb3261e,0);box_('trim',f,-36.7,.06,1.5,.4,.1,.02,0xeeeeea);wallLine([f.at(-37.4,0),f.at(-30.9,0)],.3)
  // the white booth beside it
  let g=grid(3439,-851.7,F.ux,F.uz);box_('trim',g,0,0,0,1.6,1,2,0xe9e9e4);box_('trim',g,0,0,1,1.5,1.05,1.9,0x23292c,19);for(let u of [-.77,.77])for(let v of [-.97,.97])box_('trim',g,u,v,1,.08,1.1,.08,0xe9e9e4);box_('trim',g,0,0,2.05,1.8,.22,2.2,0xf1f1ec);solid(...g.at(0,-.5),...g.at(0,.5),.8,false)}
 // the wall towards the brown road, with posts of dark grey stone and pale rails between them
 {let line=[[3427.2,-883.9],[3427.2,-881.1],[3439.7,-856.7],F.at(-38.7,-2.3)];for(let i=1;i<4;i++)stone(line[i-1],line[i],.5,-.1,TOP+.2,0x8b8378,8)
  let [p,q]=[line[1],line[2]],l=hypot(q[0]-p[0],q[1]-p[1]),g=grid(...p,q[0]-p[0],q[1]-p[1]),n=7;for(let i=0;i<=n;i++){let a=.4+(l-.8)*i/n;box_('trim',g,a,0,TOP+.3,.62,.85,.62,0x6b6a66);box_('trim',g,a,0,TOP+1.15,.7,.08,.7,PALE);if(i<n)for(let h of [.5,.74,.98])bar(at3(g,a+.3,0,TOP+h),at3(g,a+(l-.8)/n-.3,0,TOP+h),.05,PALE)}
  // three flags and two old lamps with a pair of lanterns stand along it. The flags are plain
  for(let [a,c] of [[7.6,0x1f5f8b],[15.3,0xe9e6dc],[23,0xc8452f]]){let [x,z]=g.at(a,-1);turned('trim',x,z,[[.07,TOP],[.04,TOP+7.6]],6,0xd9dcdc);box_('trim',grid(x,z,.9,-.43),.75,0,TOP+6.3,1.4,.95,.03,c);post(x,z)}
  for(let a of [3.8,19.2]){let [x,z]=g.at(a,-1.1);turned('trim',x,z,[[.16,TOP],[.16,TOP+.5],[.07,TOP+.7],[.05,TOP+4.1]],8,IRON);bar(at3(g,a-.6,-1.1,TOP+3.9),at3(g,a+.6,-1.1,TOP+3.9),.05,IRON);for(let s of [-.6,.6]){let [u,v]=g.at(a+s,-1.1);turned('trim',u,v,[[.1,TOP+3.5],[.2,TOP+3.85],[.24,TOP+3.88],[.03,TOP+4.1]],8,[0xe8e2cf,IRON,IRON])}post(x,z,.14)}}
 for(let b of [-13.6,-8.9]){let [x,z]=F.at(-30.4,b);box_('trim',F,-30.4,b,TOP,.8,1.15,.8,0x85888a);box_('trim',F,-30.4,b,TOP+1.15,.9,.08,.9,PALE);post(x,z,.4)}
 // the yellow frame that holds Table Mountain, on two dark legs
 {let g=grid(3444.4,-860.4,F.ux,F.uz),Y=0xf0b81c;for(let y of [.75,3.45])box_('trim',g,0,0,TOP+y,4.1,.34,.34,Y);for(let s of [-1,1]){box_('trim',g,s*1.88,0,TOP+1.09,.34,2.4,.34,Y);box_('trim',g,s*1.2,0,TOP,.16,.75,.2,IRON)}solid(...g.at(-1.9,0),...g.at(1.9,0),.2,false)}
 // two stone benches, and in the ring of dark setts a band of golden metal that twists on dark posts
 for(let [x,z,turn,l] of [[3447.7,-877.4,1,1.9],[3444.3,-857.9,0,2]]){let g=turn?grid(x,z,-F.uz,F.ux):grid(x,z,F.ux,F.uz);for(let s of [-1,1])box_('trim',g,s*(l/2-.25),0,TOP+.04,.16,.4,.7,0xaaa69b);box_('trim',g,0,0,TOP+.44,l,.12,turn?1.05:.6,PALE);solid(...g.at(-l/2+.3,0),...g.at(l/2-.3,0),.3,false)}
 {let [x,z]=[3454.7,-878.6],n=36,G=0xc39a3c,P=i=>{let u=i/n*2*PI,r=1.55+.35*cos(3*u),y=TOP+1.5+.62*sin(2*u+.6),k=u*1.5,w=.36;return [-1,1].map(s=>[x+(r+s*w*cos(k))*cos(u),y+s*w*sin(k),z+(r+s*w*cos(k))*sin(u)*.8])}
  for(let i=0;i<n;i++){let [a,b]=P(i),[c,d]=i===n-1?P(0).reverse():P(i+1);for(let s of [1,-1])face('trim',s>0?[a,b,d,c]:[a,b,d,c].map(q=>q.map((v,j)=>v-(j===1?.03:0))),[0,s,.01],s>0?G:0x9c7a2c)}
  for(let i of [3,14,26]){let [a,b]=P(i),m=a.map((v,j)=>(v+b[j])/2);bar([m[0],TOP+.05,m[2]],m,.12,IRON);post(m[0],m[2],.12)}}
 // round planters for the row of trees beside Nedbank
 for(let [x,z] of CITY.siloPots){let y=slope(x,z);turned('trim',x,z,[[1.5,y-.2],[1.5,y+.45],[1.22,y+.45],[1.22,y+.36]],16,0xa8a296);turned('trim',x,z,[[1.24,y+.36],[.02,y+.42]],16,0x57452f);post(x,z,1.4)}
 // slatted wooden seats on the edges of the landings, where people sit and look down, most of them in pairs
 {let seat=(x,z,turn,y)=>{let g=grid(x,z,Math.cos(turn),Math.sin(turn));for(let i=0;i<5;i++)box_('trim',g,0,.28-i*.13,y+.3-i*.02,.56,.035,.1,0xb07f4a);for(let i=0;i<5;i++)box_('trim',g,0,-.36-i*.035,y+.34+i*.11,.56,.09,.035,0xb07f4a);for(let s of [-.22,.22]){box_('trim',g,s,0,y,.05,.27,.7,0x4a4a48)}post(x,z,.3)}
  for(let [t,d] of [[13.5,3.1],[14.6,3.1],[20,3],[27.5,2.9],[28.6,2.9],[17.5,7.1],[18.5,7.1],[24,7],[25,7],[30.6,7]]){let [x,z]=spot(t,d);seat(x,z,(t-90)*PI/180,(d<4?7:14)*RISE)}
  for(let [a,b,y] of [[-20.6,-4.9,7],[-19.8,-4.9,7],[-24.4,-8.6,14],[-23.6,-8.6,14]])seat(...F.at(a,b),Math.atan2(F.uz,F.ux),y*RISE)}
 // bollards keep cars on the quay at the far end of the passage
 for(let i=0;i<6;i++){let x=3442+i*2.35,z=-940;turned('trim',x,z,[[.11,0],[.11,.95],[.02,1.02]],8,0x3b4144);post(x,z,.12)}})

// ---------------------------------------------------------------- the Silo Hotel and Zeitz MOCAA
// a runs along the building from the tower to the harbour, b from the square at the back to the lawn. [from a, to a, from b,
// to b] of the tower and of the 42 round silos beside it, 7 by 6, with a slot of glass between the two
const TOWER=[.4,18,-.1,35.2],SILOS=[21.2,61.2,-.35,33.45],TALL=57,BARE=26.5,DECK=26,ROOF=32.6,PA=(SILOS[1]-SILOS[0])/7,PB=(SILOS[3]-SILOS[2])/6
// the rows of windows of the hotel, bottom and top, and which columns are open balconies
const ROWS=[[26.5,31.9],[33,37.8],[38.5,43.2],[44,48],[49,53]]
{
 let P=(a,b,y)=>{let [x,z]=F.at(a,b);return [x,y,z]}
 // two sorts of old concrete: the tower's, with its seams under the posts and the scars of the boards, and the silos', with
 // the fine rings they were poured in
 let concrete=(more)=>new T.MeshStandardMaterial({roughness:.93,envMapIntensity:.45,side:T.DoubleSide,map:picture(1024,1024,(g,w)=>{g.fillStyle='#b3a791';g.fillRect(0,0,w,w)
  for(let i=0;i<7000;i++){let k=120+rand()*90;g.fillStyle=`rgba(${k},${k*.95},${k*.84},.13)`;g.fillRect(rand()*w,rand()*w,4+rand()*22,2+rand()*12)}
  for(let i=0;i<60;i++){g.fillStyle='rgba(66,58,48,.06)';g.fillRect(rand()*w,rand()*w,5+rand()*14,150+rand()*420)}more(g,w)})})
 let raw=concrete((g,w)=>{for(let i=0;i<12;i++){g.fillStyle=i%2?'rgba(64,56,46,.2)':'rgba(232,224,206,.16)';g.fillRect((i>>1)*w/6+(i%2?17:-15),0,i%2?2.5:30,w)}
  for(let i=0;i<150;i++){g.fillStyle=`rgba(58,50,40,${.2+rand()*.4})`;g.fillRect(rand()*w,rand()*w,8+rand()*46,1.5+rand()*2.5)}})
 let ringed=concrete((g,w)=>{for(let i=0;i<44;i++){g.fillStyle=`rgba(62,54,44,${.12+rand()*.16})`;g.fillRect(0,i*w/44,w,2)}for(let i=0;i<60;i++){g.fillStyle='rgba(58,50,40,.3)';g.fillRect(rand()*w,rand()*w,6+rand()*22,2)}})
 let s={p:[],n:[],u:[]},s2={p:[],n:[],u:[]},put=(st,q,n,uv)=>{for(let k of [0,1,2,0,2,3]){st.p.push(...q[k]);st.n.push(...n);st.u.push(...uv[k])}}
 // an upright piece from (a,b) to (c,d) that faces the side on its left, a flat one, and a whole box without its underside
 let wall=(a,b,c,d,y0,y1,stop=false)=>{let l=hypot(c-a,d-b),na=(d-b)/l,nb=-(c-a)/l;if(stop)solid(...F.at(a,b),...F.at(c,d));put(s,[P(a,b,y0),P(c,d,y0),P(c,d,y1),P(a,b,y1)],[na*F.ux-nb*F.uz,0,na*F.uz+nb*F.ux],[[0,y0/13.2],[l/13.2,y0/13.2],[l/13.2,y1/13.2],[0,y1/13.2]])}
 let lid=(a,b,c,d,y,n=1)=>put(s,[P(a,b,y),P(c,b,y),P(c,d,y),P(a,d,y)],[0,n,0],[[.06,.3],[.1,.3],[.1,.34],[.06,.34]])
 let block_=(a0,b0,a1,b1,y0,y1,under=false)=>{wall(a0,b0,a1,b0,y0,y1);wall(a1,b0,a1,b1,y0,y1);wall(a1,b1,a0,b1,y0,y1);wall(a0,b1,a0,b0,y0,y1);lid(a0,b0,a1,b1,y1);if(under)lid(a0,b0,a1,b1,y0,-1)}
 // the round silos show as half cylinders. The three behind the first ones on the north side stand up over the roof terrace
 let tube=(a,b,ra,rb,from,to,y0,y1,m=12)=>{let q=t=>[a+ra*cos(t),b+rb*sin(t)];for(let i=0;i<m;i++){let u=from+(to-from)*i/m,v=from+(to-from)*(i+1)/m,k=(u+v)/2,[a0,b0]=q(u),[a1,b1]=q(v),N=t=>[cos(t)*F.ux-sin(t)*F.uz,0,cos(t)*F.uz+sin(t)*F.ux]
   put(s2,[P(a0,b0,y0),P(a1,b1,y0),P(a1,b1,y1),P(a0,b0,y1)],N(k),[[i*.09,y0/12],[i*.09+.09,y0/12],[i*.09+.09,y1/12],[i*.09,y1/12]]);if(y0<=0&&m===12&&i%3===0)solid(...F.at(a0,b0),...F.at(...q(from+(to-from)*(i+3)/m)))}}
 let [a0,a1,b0,b1]=SILOS
 for(let i=0;i<7;i++)for(let e of [0,1]){let a=a0+(i+.5)*PA,b=e?b1-PB/2:b0+PB/2;tube(a,b,PA/2,PB/2,e?0:PI,e?PI:2*PI,-.5,DECK+.9);tube(a,b,PA/2+.3,PB/2+.3,e?0:PI,e?PI:2*PI,-.5,.36,4)}
 for(let j=0;j<6;j++){tube(a1-PA/2,b0+(j+.5)*PB,PA/2,PB/2,-PI/2,PI/2,-.5,DECK+.9);tube(a1-PA/2,b0+(j+.5)*PB,PA/2+.3,PB/2+.3,-PI/2,PI/2,-.5,.36,4)}
 for(let i of [0,1,2])tube(a0+(i+.5)*PA,b0+1.5*PB,PA/2-.05,PB/2-.05,0,2*PI,DECK,ROOF,18)
 lid(a0-.4,b0+.6,a1-.4,b1-.6,DECK);wall(a0,b1-1,a0,b0+1,-.5,DECK+.9)
 // the top floor: glass between piers along the south side and round the harbour end, under a thick roof
 {let A=a0+3*PA,B=b0+5*PB;for(let [p,q,r,t] of [[a0,B,a1-.2,b1-.3],[A,b0+.3,a1-.2,B+.2]])block_(p-.1,q-.1,r+.3,t+.3,ROOF-1,ROOF,true)
  for(let i=0;i<=7;i++){let a=a0+i*PA;for(let b of [b0+.55,b1-.55])if(b>9||i>2)block_(a-.35+(i===0?.35:i===7?-.35:0),b-.3,a+.35+(i===0?.35:i===7?-.35:0),b+.3,DECK,ROOF-1)}
  for(let j=1;j<6;j++)block_(a1-.85,b0+j*PB-.35,a1-.25,b0+j*PB+.35,DECK,ROOF-1)
  for(let i=1;i<3;i++)block_(a0+i*PA-.3,B,a0+i*PA+.3,B+.5,DECK,ROOF-1);for(let j=0;j<5;j++)block_(A,b0+j*PB-.3+(j?0:.6),A+.5,b0+j*PB+.3+(j?0:.6),DECK,ROOF-1)}
 // ---- the tower: rough bare walls with shallow ribs up to the old workings, where the frame was opened and glazed
 let glassP=[],glassN=[],glassU=[],[c0,c1,d0,d1]=TOWER
 let side=(a,b,c,d,m,open)=>{let l=hypot(c-a,d-b),ta=(c-a)/l,tb=(d-b)/l,na=tb,nb=-ta,w=l/m,W=3.6,g=(w-W)/2,at=(t,o)=>[a+ta*t+na*o,b+tb*t+nb*o],flat=(t0,t1,y0,y1,o=0)=>wall(...at(t0,o),...at(t1,o),y0,y1)
  wall(a,b,c,d,-1,BARE,true);ROWS.forEach(([y0,y1],j)=>{flat(0,l,y1,ROWS[j+1]?.[0]??54.3)
   for(let i=0;i<m;i++){let t0=i*w+g,t1=t0+W;flat(i*w,t0,y0,y1);flat(t1,(i+1)*w,y0,y1)
    if(open.includes(i)){ // a balcony let into the wall, dark behind
     let D=-1.5,q=(t,o,y)=>P(...at(t,o),y),N=[na*F.ux-nb*F.uz,0,na*F.uz+nb*F.ux];wall(...at(t0,0),...at(t0,D),y0,y1);wall(...at(t1,D),...at(t1,0),y0,y1);put(s,[q(t0,0,y0),q(t1,0,y0),q(t1,D,y0),q(t0,D,y0)],[0,1,0],[[0,0],[.3,0],[.3,.1],[0,.1]]);put(s,[q(t0,0,y1),q(t1,0,y1),q(t1,D,y1),q(t0,D,y1)],[0,-1,0],[[0,0],[.3,0],[.3,.1],[0,.1]])
     balconies.push([q(t0,D,y0),q(t1,D,y0),q(t1,D,y1),q(t0,D,y1),N],[q(t0,-.12,y0),q(t1,-.12,y0),q(t1,-.12,y0+1.1),q(t0,-.12,y0+1.1),N]);continue}
    // a window: flat panes between steel bars, blown out like a cushion. Its middle stands furthest out
    let k=5,H=y1-y0-.36,N0=[na*F.ux-nb*F.uz,0,na*F.uz+nb*F.ux];frames.push([P(...at(t0,-.12),y0),P(...at(t1,-.12),y0),P(...at(t1,-.12),y1),P(...at(t0,-.12),y1),N0]);let lift=t=>Math.min(1,1.55*Math.sin(PI*t)),pt=(f,e)=>{let u=f/k,v=e/k;return P(...at(t0+.18+u*(W-.36),.7*lift(u)*lift(v)*((f+e)%2?1:.78)-.05),y0+.18+v*H)}
    for(let f=0;f<k;f++)for(let e=0;e<k;e++){let q=[pt(f,e),pt(f+1,e),pt(f+1,e+1),pt(f,e+1)];for(let t of (f+e)%2?[[q[0],q[1],q[3]],[q[1],q[2],q[3]]]:[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]){
     let N=new T.Vector3(...t[1]).sub(new T.Vector3(...t[0])).cross(new T.Vector3(...t[2]).sub(new T.Vector3(...t[0]))).normalize();if(N.x*(na*F.ux-nb*F.uz)+N.z*(na*F.uz+nb*F.ux)<0){t.reverse();N.negate()}t.forEach((v,i)=>{glassP.push(...v);glassN.push(N.x,N.y,N.z);glassU.push([0,1,.5][i],[0,0,.87][i])})}}}})
  // the open frame round the roof
  for(let i=0;i<=m;i++){let t=clamp(i*w,.3,l-.3);for(let [r,h0,h1,out] of [[.28,54.3,56.3,0]]){let [p,q]=at(t-r,out),[u,v]=at(t+r,out),[x,z]=at(t+r,-.55),[f,e]=at(t-r,-.55);wall(p,q,u,v,h0,h1);wall(u,v,x,z,h0,h1);wall(f,e,p,q,h0,h1);if(!out)wall(x,z,f,e,h0,h1)}}}
 let balconies=[],frames=[];side(c0,d0,c1,d0,4,[1,2]);side(c1,d0,c1,d1,8,[3,4]);side(c1,d1,c0,d1,4,[1,2]);side(c0,d1,c0,d0,8,[3,4])
 for(let [p,q,r,t] of [[c0,d0,c1,d0+.6],[c0,d1-.6,c1,d1],[c0,d0+.6,c0+.6,d1-.6],[c1-.6,d0+.6,c1,d1-.6]])block_(p,q,r,t,56.3,TALL,true)
 lid(c0,d0,c1,d1,53.6)
 // a thicker foot, and on the north side two flat niches under a ledge
 for(let [p,q,r,t] of [[c0-.05,d0-.35,c1+.05,d0],[c0-.05,d1,c1+.05,d1+.35]])block_(p,q,r,t,-.5,2.4)
 for(let a of [4.6,11.2]){block_(a,d0-.3,a+2.6,d0,6.1,6.35);block_(a-.12,d0-.1,a+.1,d0,2.4,6.1);block_(a+2.5,d0-.1,a+2.72,d0,2.4,6.1)}
 for(let [q,m] of [[s,raw],[s2,ringed]]){let g=new T.BufferGeometry();for(let [k,v,n] of [['position',q.p,3],['normal',q.n,3],['uv',q.u,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
  still(new T.Mesh(g,m)).castShadow=true}
 // each pane has its dark steel edge in the picture
 let bars=picture(128,128,(g,w)=>{g.fillStyle='#6d8496';g.fillRect(0,0,w,w);g.strokeStyle='#0d1113';g.lineWidth=13;g.beginPath();g.moveTo(0,w);g.lineTo(w,w);g.lineTo(w/2,w*.13);g.closePath();g.stroke()})
 let G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(glassP,3));G.setAttribute('normal',new T.Float32BufferAttribute(glassN,3));G.setAttribute('uv',new T.Float32BufferAttribute(glassU,2))
 still(new T.Mesh(G,new T.MeshStandardMaterial({map:bars,metalness:.55,roughness:.14,envMap:env,envMapIntensity:.95,side:T.DoubleSide})))
 build(()=>{
  balconies.forEach(([p,q,r,t,n],i)=>face(...i%2?['rail',[p,q,r,t],n,IRON,17]:['trim',[p,q,r,t],n,0x23282b,13]));for(let [p,q,r,t,n] of frames)face('trim',[p,q,r,t],n,0x1b1f21,13)
  let {glazed}=CITY.mason,N=(a,b)=>[a*F.ux-b*F.uz,0,a*F.uz+b*F.ux],pane=(a,b,c,d,y0,y1,nx,ny,n,bar=.05)=>glazed('trim',[P(a,b,y0),P(c,d,y0),P(c,d,y1),P(a,b,y1)],n,nx,ny,IRON,bar)
  // the slot between the tower and the silos: glass from the square to the roof, with doors at its foot on both sides
  for(let [b,s] of [[b0+1.4,-1],[b1-1.4,1]]){pane(c1,b,a0,b,0,ROOF,2,11,N(0,s),.07);box_('trim',F,(c1+a0)/2,b+s*.12,2.5,3.2,.14,.2,IRON);for(let t of [-1,0,1])box_('trim',F,(c1+a0)/2+t*.8,b+s*.1,0,.09,2.5,.12,IRON);solid(...F.at(c1,b),...F.at(a0,b),.1)}
  box_('trim',F,(c1+a0)/2,(b0+b1)/2,ROOF-.1,a0-c1,.1,b1-b0-2.8,0x55585a)
  // a shop window round the foot of the second silo on the lawn side, and a tall one on the square
  for(let [s,y0,y1,rows] of [[1,.36,4.3,3],[-1,.36,7.6,6]]){let a=a0+1.5*PA,b=s>0?b1-PB/2:b0+PB/2,q=(t,o)=>[a+(PA/2+o)*Math.sin(t),b+s*(PB/2+o)*Math.cos(t)],top=t=>y1-(rows>3?1.1*Math.abs(t)**3:0),n=6,m=1.12
   for(let i=0;i<n;i++){let u=-m+2*m*i/n,v=u+2*m/n,k=(u+v)/2,[p,r]=q(u,.07),[f,e]=q(v,.07),out=N(Math.sin(k),s*Math.cos(k));glazed('trim',[P(p,r,y0),P(f,e,y0),P(f,e,top(v)),P(p,r,top(u))],out,1,rows,IRON,.06)
    let [w,x]=q(u,.16),[y,z]=q(v,.16);bar(P(w,x,top(u)+.08),P(y,z,top(v)+.08),.2,IRON);if(rows>3)bar(P(w,x,2.6),P(y,z,2.6),.14,IRON)}
   for(let t of [-m,m]){let [p,r]=q(t,.14);bar(P(p,r,y0),P(p,r,top(t)+.1),.16,IRON)}}
  // the top floor's glass, held by a web of thin bars
  {let A=a0+3*PA,B=b0+5*PB,web=(a,b,c,d,n)=>{pane(a,b,c,d,DECK+.05,ROOF-1,3,3,n,.04);let l=[a,b],r=[c,d],m=[(a+c)/2,(b+d)/2],Y=[DECK+.1,(DECK+ROOF-1)/2,ROOF-1.05],o=[n[0]*.06,n[2]*.06],R=(p,y)=>{let [x,z]=F.at(...p);return [x+o[0],y,z+o[1]]};for(let [p,y] of [[l,0],[r,0],[l,2],[r,2]])bar(R(p,Y[y]),R(m,Y[1]),.06,IRON)}
   for(let i=0;i<7;i++){let a=a0+i*PA+.35,c=a+PA-.7;web(a,b1-.55,c,b1-.55,N(0,1));if(i>2)web(a,b0+.55,c,b0+.55,N(0,-1));else web(a,B+.2,c,B+.2,N(0,-1))}
   for(let j=0;j<6;j++)web(a1-.55,b0+j*PB+.35,a1-.55,b0+(j+1)*PB-.35,N(1,0));for(let j=0;j<5;j++)web(A+.2,b0+j*PB+.4,A+.2,b0+(j+1)*PB-.4,N(-1,0))
   // the roof terrace: round lights of thick glass in pale rings over the old silos, and planting along the edge of the roof
   for(let i=0;i<3;i++)for(let j=2;j<5;j++){let [x,z]=F.at(a0+(i+.5)*PA,b0+(j+.5)*PB);turned('trim',x,z,[[2.75,DECK+.05],[2.35,DECK+.07]],20,0xb9ab98,13);turned('trim',x,z,[[2.35,DECK+.07],[.02,DECK+.09]],20,0x86a0a4,13)}
   box_('trim',F,(a0+A)/2,B+.5,ROOF,A-a0,.5,1,HEDGE,18);box_('trim',F,A+.6,(b0+B)/2+.3,ROOF,1.1,.5,B-b0,HEDGE,18);box_('trim',F,(A+a1)/2+2,b0+6,ROOF,11,1.4,6,0x4a4d4e);box_('trim',F,a1-7,b0+12,ROOF,5,1.4,7,0x4a4d4e)
   for(let i=0;i<3;i++){let [x,z]=F.at(a0+(i+.5)*PA,b0+1.5*PB);turned('trim',x,z,[[PA/2,ROOF],[PA/2-.3,ROOF+.05],[.02,ROOF-.25]],18,0x5d5f5e)}
   strip('rail',...F.at((a0+A)/2,b0+.7),A-a0,...[F.uz,-F.ux],DECK,DECK+1.15,IRON,17)}
  // ---- the roof of the hotel: a long pool with a bay, a white canopy, a sunken lounge and umbrellas
  box_('trim',F,9,5.1,56.2,8.4,.25,5.8,0xf0efea);for(let a of [5,13])for(let b of [2.4,7.8])box_('trim',F,a,b,53.6,.18,2.6,.18,0xe9e6dc)
  box_('trim',F,9.1,11.1,53.6,7.8,2.2,6,0x8f8d87);for(let [a,b,w,d,y,c] of [[2.65,17.2,3,17,.5,PALE],[5.9,16,4.6,5.4,.5,PALE],[2.65,17.2,2.5,16.4,.53,0x3fa9c8],[5.8,16,4.2,4.8,.53,0x3fa9c8]])box_('trim',F,a,b,53.6,w,y,d,c)
  for(let [a,b,w,d] of [[9.1,21.6,8,.25],[9.1,28.7,8,.25],[5.2,25.1,.25,7],[13,25.1,.25,7]])box_('trim',F,a,b,53.6,w,1,d,0xe4e2da);for(let [a,b,w,d] of [[7,23,2.6,.8],[7,27.2,2.6,.8],[11.4,23,2.2,.8],[11.4,27.2,2.2,.8]])box_('trim',F,a,b,53.6,w,.45,d,0xc9b08a)
  for(let [a,b] of [[2.2,2],[5.6,1.4],[14.6,1.6],[15.6,4.4],[15.8,8],[16,14.6],[15.8,19.2],[8.6,18.9],[2,30.5]]){let [x,z]=F.at(a,b);turned('trim',x,z,[[.05,53.6],[.05,55.9]],5,0xd9d9d4);turned('trim',x,z,[[1.4,55.8],[.04,56.5]],4,0xdccdb2,13,PI/4)}
  for(let [b,s] of [[d0+.75,-1],[d1-.75,1]])strip('rail',...F.at((c0+c1)/2,b),c1-c0-1.4,-F.uz*s,F.ux*s,53.6,54.7,0x9db0b4,17)
  for(let [a,s] of [[c0+.75,-1],[c1-.75,1]])strip('rail',...F.at(a,(d0+d1)/2),d1-d0-1.4,F.ux*s,F.uz*s,53.6,54.7,0x9db0b4,17)
  // ---- the foot of the tower under the track shed: tall steel windows with their corners cut off, doors in three of them,
  // and a pair of old steel hatches
  let W=-1,out=N(-1,0),q=(b,y,o)=>P(c0-o,b,y),cut=(b,w,h,o)=>[q(b-w/2,0,o),q(b+w/2,0,o),q(b+w/2,h-.9,o),q(b+w/2-.6,h,o),q(b-w/2+.6,h,o),q(b-w/2,h-.9,o)]
  for(let [b,doors] of [[6.5,1],[10.9,0],[15.4,1],[19.8,1],[32.5,0]]){face('trim',cut(b,3.3,6.95,.05),out,IRON);glazed('trim',cut(b,2.95,6.7,.09),out,4,5,IRON,.045)
   if(doors){box_('trim',F,c0-.14,b,2.45,.14,.16,2.9,IRON);for(let s of [-1,1]){box_('trim',F,c0-.13,b+s*1.02,0,.1,2.45,.09,IRON);bar(q(b+s*.12,.9,.22),q(b+s*.12,1.5,.22),.04,0xb9bcbc)}box_('trim',F,c0-.13,b,0,.1,2.45,.1,IRON)}}
  for(let s of [-1,1])box_('trim',F,c0-.06,24.05+s*.53,0,.1,2.85,1.03,0x83878a);for(let s of [-1,1])for(let [y0,y1] of [[.1,2.75],[2.75,.1]])bar(q(24.05+s*.1,y0,.13),q(24.05+s*1,y1,.13),.06,0x6b6f72)
  words('THE SILO HOTEL',grid(...F.at(c0-.17,6.5),F.uz,-F.ux),0,2.75,2.5,.3,'#e8e2cf')
  // ropes in front of the museum's door
  for(let b of [18.6,21])for(let i=0;i<3;i++){let [x,z]=F.at(c0-1-i*1.3,b);turned('trim',x,z,[[.17,0],[.17,.03],[.03,.05],[.03,.95]],8,IRON);if(i)bar(q(b,.88,1+i*1.3-1.3),q(b,.88,1+i*1.3),.03,0x2c2f30);post(x,z,.08)}
  // on the lawn side a low door with a ledge over it
  for(let [x,z] of [F.at(5,d1+.37)]){face('trim',[-.6,.6].flatMap((t,i)=>(i?[2.1,0]:[0,2.1]).map(y=>P(5+t,d1+.38,y))),N(0,1),0x2a2d2f);box_('trim',F,5,d1+.45,2.15,1.7,.12,.3,0x8f8778)}})
}

// ---------------------------------------------------------------- the old track shed in front of the tower
// Seven roofs like the teeth of a saw, each low at its north side with a glazed upright face to the south. It is open to the
// square; the last two bays go on round the corner of the tower.
{
 const [A0,A1]=[-10.9,.35],B0=2,BAY=6.47,LOW=8.3,HIGH=10.55,DEEP=9.3,BLACK=0x262b2e,ROOFING=0x4a5a66,N=(a,b)=>[a*F.ux-b*F.uz,0,a*F.uz+b*F.ux]
 const far=i=>i>4?DEEP:A1,line=i=>B0+i*BAY,END1=line(7)
 // where the walls at both ends and at the back stand on the ground, and where one goes in: [from, to] along each
 const SOLID={north:[[-10.7,-8.5],[-4.9,-3.2],[-.6,.35]],south:[[-10.9,-9.6],[-4.6,-3.4],[1.6,2.8],[8,9.3]],east:[[35.4,37],[40.6,42],[45.6,47.3]]}
 build(()=>{
  const p=(a,b,y)=>at3(F,a,b,y),beam=(q,r,w=.12,c=BLACK)=>bar(p(...q),p(...r),w,c)
  for(let i=0;i<7;i++){let b0=line(i),b1=b0+BAY,a1=far(i),slope=[-F.uz*-(HIGH-LOW),BAY,F.ux*-(HIGH-LOW)],q=(o,k)=>[p(A0-.45,b0-.1,LOW+k),p(a1,b0-.1,LOW+k),p(a1,b1+.3,HIGH+.1+k),p(A0-.45,b1+.3,HIGH+.1+k)]
   face('shell',q(0,.1),slope,ROOFING,21);face('trim',q(0,-.04),slope.map(v=>-v),0x1d2123,21)
   {let e=[p(A0-.45,b0-.1,LOW-.12),p(A0-.45,b1+.3,HIGH-.02),p(A0-.45,b1+.3,HIGH+.2),p(A0-.45,b0-.1,LOW+.1)];face('trim',e,N(-1,0),BLACK)}
   // the upright face under the high end: panes in steel, with a truss before them
   CITY.mason.glazed('trim',[p(A0,b1,LOW+.1),p(a1,b1,LOW+.1),p(a1,b1,HIGH),p(A0,b1,HIGH)],N(0,1),Math.round((a1-A0)/.9),1,BLACK,.05)
   {let n=Math.round((a1-A0)/2.3),w=(a1-A0)/n;for(let k=0;k<n;k++){let a=A0+k*w;beam([a,b1+.12,LOW],[a+w/2,b1+.12,HIGH],.08);beam([a+w/2,b1+.12,HIGH],[a+w,b1+.12,LOW],.08)}beam([A0,b1,LOW-.05],[a1,b1,LOW-.05],.2);beam([A0,b1,HIGH],[a1,b1,HIGH],.14)}
   // the front: a deep band of mesh between two beams, a lattice in the triangle over it, and thin steel posts in pairs
   for(let a of [A0]){for(let y of [6,7.6])beam([a,b0,y],[a,b1,y],.2,0x3b4347);beam([a,b0,LOW],[a,b1,HIGH],.16);beam([a,b1,7.6],[a,b1,HIGH],.14)
    let top=b=>LOW+(HIGH-LOW)*(b-b0)/BAY;face('rail',[p(a+.02,b0,7.7),p(a+.02,b1,7.7),p(a+.02,b1,HIGH),p(a+.02,b0,LOW)],N(-1,0),0x15191b,22);box_('trim',F,a+.03,b0+BAY/2,6,.04,1.6,BAY,0x1a1e20,13)
    for(let k=0;k<4;k++){let b=b0+k*BAY/4,m=b+BAY/8,e=b+BAY/4;beam([a,b,7.6],[a,m,top(m)],.07);beam([a,m,top(m)],[a,e,7.6],.07);if(k)beam([a,b,6],[a,b,7.6],.07,0x3b4347)}
    for(let [k,l] of [[1,3]]){let b=b0+BAY*.25,e=b0+BAY*.75,m=b0+BAY/2;for(let [c,s] of [[b0,1],[e,-1]]){beam([a,s>0?b0:b1,6.05],[a,m,6.8],.05,0x3b4347);beam([a,s>0?b0:b1,7.5],[a,m,6.8],.05,0x3b4347)}beam([a,m-.35,6.8],[a,m+.35,6.8],.22,0x3b4347)}}
   for(let a of i>4?[-5.3,A1,4.8]:[-5.3]){beam([a,b0,LOW-.1],[a,b1,LOW-.1],.14);beam([a,b0,LOW],[a,b1,HIGH-.15],.12);for(let k of [1,2,3]){let b=b0+k*BAY/4;beam([a,b,LOW-.1],[a,b,LOW+(HIGH-LOW)*k/4-.1],.07)}}}
  // the letters of the museum's name hang in the band, one in each bay
  let sign=grid(...F.at(A0-.14,0),F.uz,-F.ux);[...'MOCAA'].forEach((c,i)=>words(c,sign,-(line(i)+BAY-.95),6.15,1.25,1.3,'#a9afb1'))
  {let [x,z]=F.at(A0-.14,line(0)+BAY-2);[...'ZEITZ'].forEach((c,i)=>words(c,sign,-(line(0)+BAY-2),7.12-i*.24,.26,.24,'#a9afb1'))}
  for(let i=0;i<=7;i++)for(let a of i>5?[A0,-5.3,A1,4.8,DEEP]:i===5?[A0,A1-.25,DEEP]:[A0]){let b=line(i);if(i===5&&a>0&&a<9)continue;for(let s of [-1,1])box_('trim',F,a,b+s*.13,0,.12,LOW,.09,0x4a5358);box_('trim',F,a,b,0,.34,.06,.5,BLACK);post(...F.at(a,b),.16)}
  // the closed end towards the steps, with the numbers of the old tracks over the two ways in
  let wall=(a0,b0,a1,b1,y0,y1,n,c=0x47545e)=>{let l=hypot(a1-a0,b1-b0),[x,z]=F.at((a0+a1)/2,(b0+b1)/2);for(let s of [-1,1])strip('shell',x+n[0]*.05*s,z+n[2]*.05*s,l,n[0]*s,n[2]*s,y0,y1,s>0?c:0x1f2427,21)}
  let north=N(0,-1),south=N(0,1),east=N(1,0),b=B0
  for(let [u,v] of SOLID.north)wall(u,b,v,b,0,7.7,north);wall(-8.5,b,-4.9,b,3.1,7.7,north);wall(-3.2,b,-.6,b,3.1,7.7,north);wall(A0,b,A1,b,7.8,LOW+.1,north)
  for(let y of [3.1,7.72,LOW])beam([A0,b-.08,y],[A1,b-.08,y],.13);for(let a of [-10.8,-8.5,-4.9,-3.2,-.6,.25])beam([a,b-.09,0],[a,b-.09,LOW],.15)
  let front_=grid(...F.at(0,b-.13),F.ux,F.uz);words('1',front_,-1.9,5.05,1.2,1.3,'#eceae2');words('2',front_,-6.7,5.05,1.2,1.3,'#eceae2')
  // the end towards the repair yard and the back of the deep part: black sheeting with high ways through
  let e=END1;wall(A0,e,DEEP,e,4.6,LOW,south,BLACK);for(let [u,v] of SOLID.south)wall(u,e,v,e,0,4.6,south,BLACK);wall(DEEP,35.4,DEEP,e,4.6,LOW,east,BLACK);for(let [u,v] of SOLID.east)wall(DEEP,u,DEEP,v,0,4.6,east,BLACK)
  wall(A1,35.35,DEEP,35.35,0,LOW,south,BLACK)
  for(let i of [5,6]){let c=line(i),d=c+BAY;for(let s of [-1,1])face('shell',[p(DEEP+.02*s,Math.max(c,35.3),LOW),p(DEEP+.02*s,d,LOW),p(DEEP+.02*s,d,HIGH),p(DEEP+.02*s,Math.max(c,35.3),LOW+(i===5?.33:0))],N(s,0),BLACK,21)}
  // ---- what stands in it: the rails the wagons came in on, rusty lattice masts, and two of the old winches
  const RUST=0x6e4430,mast=(a,b)=>{let H=6.9,w=y=>.52-.3*y/H,c=[[-1,-1],[1,-1],[1,1],[-1,1]],P=(i,y)=>p(a+c[i%4][0]*w(y),b+c[i%4][1]*w(y),y);for(let i=0;i<4;i++){bar(P(i,0),P(i,H),.09,RUST);for(let k=0;k<6;k++){let y=k*H/6;bar(P(i+k%2,y),P(i+1-k%2,y+H/6),.045,RUST)}}post(...F.at(a,b),.5)}
  for(let [a,b] of [[-7.2,30.6],[-7.2,35.8],[-3.4,30.6],[-3.4,35.8]])mast(a,b);for(let a of [-7.2,-3.4])beam([a,30.2,6.95],[a,36.2,6.95],.2,RUST);for(let b of [30.6,35.8])beam([-7.4,b,6.8],[-3.2,b,6.8],.16,RUST)
  const winch=(a,b)=>{let G=0x4f7a4a,disc=(s,r,y,c,n=18)=>{let q=k=>p(a+r*cos(k*2*PI/n),b+s,y+r*sin(k*2*PI/n)),h=k=>p(a+r*.82*cos(k*2*PI/n),b+s,y+r*.82*sin(k*2*PI/n));for(let k=0;k<n;k++)bar(q(k),q(k+1),.1,c);for(let k=0;k<n;k+=3)bar(h(k),p(a,b+s,y),.07,c)}
   box_('trim',F,a,b,0,2.4,.3,1.7,0x2c3032);for(let s of [-.62,.62]){beam([a-.8,b+s,.3],[a-.05,b+s,1.35],.14,G);beam([a+.8,b+s,.3],[a+.05,b+s,1.35],.14,G)}beam([a,b-.95,1.3],[a,b+.95,1.3],.16,0x3a3d3e);disc(.8,.95,1.3,G);disc(-.8,.6,1.3,0x3a3d3e,14);beam([a,b-.5,1.3],[a,b+.5,1.3],.55,0x5b4a3c);solid(...F.at(a-1,b),...F.at(a+1,b),.75,false)}
  winch(-2.5,26.3);winch(-2.2,31.6)
  for(let [a,b] of [[-9.6,15.3],[-9.6,21.6],[-9.6,28.2]]){let [x,z]=F.at(a,b);turned('trim',x,z,[[.42,0],[.42,.08],[.2,.14],[.2,.66],[.42,.72],[.42,.8],[.02,.8]],14,0x8c4a34);post(x,z,.4)}
  for(let [a,b,w] of [[-9.7,5,.7]]){box_('trim',F,a,b,0,w,.62,3.6,0x24282a);box_('trim',F,a,b,.6,w-.16,.42,3.4,HEDGE,18);solid(...F.at(a,b-1.5),...F.at(a,b+1.5),.35,false)}})
 sheet(quadOf(A0-.3,B0-.1,A1+.05,35.3),.07,greyMat,2.4);sheet(quadOf(A0-.3,35.3,DEEP,END1),.07,greyMat,2.4)
 let railMat=new T.MeshStandardMaterial({color:0x4a4744,metalness:.5,roughness:.5,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8})
 for(let a of [-7.75,-6.68,-2.35,-1.28])sheet(quadOf(a-.05,-6,a+.05,END1+3),.095,railMat,1)
 for(let [u,v] of SOLID.north)solid(...F.at(u,B0),...F.at(v,B0),.1,false);for(let [u,v] of SOLID.south)solid(...F.at(u,END1),...F.at(v,END1),.1,false);for(let [u,v] of SOLID.east)solid(...F.at(DEEP,u),...F.at(DEEP,v),.1,false);solid(...F.at(18,35.35),...F.at(A1,35.35),.1,false)
}

// ---------------------------------------------------------------- the dust house's funnel, pipe and bridge, and the shed over the old platform
build(()=>{
 {let x=3490.1,z=-874.9,g=grid(x,z,.9949,-.1011),P=(a,b,y)=>at3(g,a,b,y),R=1.45,W=1.25,BLACK=0x26282b
  box_('trim',g,0,0,0,3.7,.32,3.7,0xa39d8f);for(let i of [-1,1])for(let j of [-1,1])bar(P(i*R,j*R,.3),P(i*W,j*W,7.2),.22,BLACK)
  for(let s of [-1,1])for(let [y0,y1] of [[.3,2.6],[2.6,4.9],[4.9,7.1]]){let r=y=>R-(R-W)*y/7.2;for(let k of [-1,1]){bar(P(k*r(y0),s*r(y0),y0),P(-k*r(y1),s*r(y1),y1),.09,BLACK);bar(P(s*r(y0),k*r(y0),y0),P(s*r(y1),-k*r(y1),y1),.09,BLACK)}bar(P(-r(y1),s*r(y1),y1),P(r(y1),s*r(y1),y1),.14,BLACK);bar(P(s*r(y1),-r(y1),y1),P(s*r(y1),r(y1),y1),.14,BLACK)}
  turned('shell',x,z,[[.22,3.9],[.28,4.3],[1.32,7.1],[1.42,7.2],[1.42,8.9],[.62,9.5],[.62,10.1]],16,BLACK);turned('trim',x,z,[[.95,10.1],[.95,10.35],[.3,10.9],[.02,10.95]],14,BLACK);solid(x-1.3,z,x+1.3,z,1.6,false)
  // the pipe leaves the drum, comes down along the dust house and ends in the corner of the tower
  let pipe=[[3490.9,8.2,-873.8],[3491.5,8,-871.6],[3491.3,6.9,-869.6],[3491,6.2,-867.8],[3490.7,6,-861],[3491.2,5.9,-858.8],[3492.6,5.8,-858]];for(let i=1;i<pipe.length;i++){let [p,q]=[pipe[i-1],pipe[i]],d=p.map((v,k)=>q[k]-v),l=hypot(...d);bar(p.map((v,k)=>v-d[k]/l*.12),q.map((v,k)=>v+d[k]/l*.12),.46,BLACK)}
  for(let z of [-867,-863])bar([3489.4,5.6,z],[3490.8,5.7,z],.12,BLACK)}
 // the bridge high up between the dust house and the tower, and the black doors and steel under it
 {let g=grid(3486.7,-858.9,.9949,-.1011),P=(a,b,y)=>at3(g,a,b,y),BLACK=0x1f2325;box_('trim',g,0,0,8.4,2,.18,3.6,BLACK);box_('trim',g,.2,1.88,8.55,1,2.2,.12,0x15181a);box_('trim',g,.2,-1.7,8.55,1,2.2,.12,0x15181a)
  for(let s of [-1,1]){let [x,z]=g.at(s*.95,0);strip('rail',x,z,3.6,g.ux*s,g.uz*s,8.55,9.6,BLACK,17);bar(P(s*.95,-1.75,9.6),P(s*.95,1.75,9.6),.06,BLACK)}
  box_('trim',g,0,-.1,0,3.4,3.1,.14,BLACK,19);box_('trim',g,0,-.1,3.1,3.7,.18,1.2,BLACK);solid(...g.at(-1.7,-.1),...g.at(1.7,-.1),.1,false)}
 // a long low roof with rolled edges on braced steel legs. Its near half is closed with black panels
 {const RIDGE=[[3498.4,-879],[3497.3,-874.2],[3493.95,-861.6],[3493.5,-858.5]],WESTERN=[[3496.3,-879.5],[3495.15,-874.6],[3492.1,-861.9],[3491.9,-858.3]],EASTERN=[[3500.5,-878.5],[3499.4,-873.7],[3496.1,-861.2],[3496.2,-858.5]],E=3.6,H=4.4,BLACK=0x23272a,up3=(q,y)=>[q[0],y,q[1]],mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
  for(let [side,s] of [[WESTERN,-1],[EASTERN,1]])for(let i=0;i<3;i++){let [p,q,r,t]=[side[i],side[i+1],RIDGE[i+1],RIDGE[i]],roll=k=>[[0,0],[.13,-.08],[.16,-.24],[.06,-.36]].map(([o,y])=>[k[0]+s*o,E+y,k[1]]);face('shell',[up3(p,E),up3(q,E),up3(r,H),up3(t,H)],[s*.4,1,0],BLACK,21);face('trim',[up3(p,E-.06),up3(q,E-.06),up3(r,H-.06),up3(t,H-.06)],[-s*.4,-1,0],0x191c1e,21)
   let A=roll(p),B=roll(q);for(let k=1;k<4;k++)face('trim',[A[k-1],B[k-1],B[k],A[k]],[s,1.5-k,0],BLACK)}
  for(let [i,s] of [[0,-1],[3,1]])face('trim',[up3(WESTERN[i],E-.02),up3(EASTERN[i],E-.02),up3(RIDGE[i],H)],[0,0,s],0x191c1e,21);bar(up3(RIDGE[0],H-.15),up3(RIDGE[1],H-.15),.14,BLACK)
  // the closed part, on its plinth
  let CUT=.72,a0=mix(WESTERN[1],WESTERN[2],1-CUT),b0=mix(EASTERN[1],EASTERN[2],1-CUT),ring=[a0,b0,EASTERN[2],EASTERN[3],WESTERN[3],WESTERN[2]].map(([x,z],i)=>[x+(i>0&&i<4?-.35:.35),z]),n=ring.length
  for(let i=0;i<n;i++){let [p,q]=[ring[i],ring[(i+1)%n]],l=hypot(q[0]-p[0],q[1]-p[1]),o=[(q[1]-p[1])/l,-(q[0]-p[0])/l],m=mix(p,q,.5);strip('shell',m[0],m[1],l,o[0],o[1],.45,E+.05,0x1d2124,21);let g=grid(...m,(q[0]-p[0])/l,(q[1]-p[1])/l);box_('trim',g,0,0,0,l+.1,.45,.16,0xa39d8f);solid(...p,...q,.08,false)}
  // the open part, on legs that stand on blocks and lean on each other
  let legs=[0,.33,.66].flatMap(t=>{let w=t<.5?mix(WESTERN[0],WESTERN[1],t*2):mix(WESTERN[1],a0,(t-.5)*2),e=t<.5?mix(EASTERN[0],EASTERN[1],t*2):mix(EASTERN[1],b0,(t-.5)*2);return [[w[0]+.35,w[1]+.25],[e[0]-.35,e[1]+.25]]})
  legs.forEach(([x,z],i)=>{box_('trim',grid(x,z,.9949,-.1011),0,0,0,.42,.25,.42,0xa38f78);bar([x,.2,z],[x,E-.05,z],.16,BLACK);post(x,z,.16);let j=[1,3,-1,5][i%4];for(let k of i%2?[i-1]:[i+1,i+2])if(legs[k]&&i<4)bar([x,.35,z],[legs[k][0],E-.25,legs[k][1]],.08,BLACK)
   if(i<4&&legs[i+2])bar([legs[i+2][0],.35,legs[i+2][1]],[x,E-.25,z],.08,BLACK)})}
 // a stone bench at the corner of the dust house
 {let g=grid(3486.8,-873.3,.9949,-.1011);box_('trim',g,0,0,0,2.2,.46,.55,0xb9b4a8);solid(...g.at(-.9,0),...g.at(.9,0),.25,false)}
})

// ---------------------------------------------------------------- the squares
const flag=[[3466,-861],...front(0).slice(1),[3483.3,-888.8],[3490.1,-892.4],[3498.7,-895.2],[3508.8,-896.3],[3519.2,-895.1],[3527.9,-892.2],[3535.6,-887.9],[3542.1,-882.5],[3547.3,-876.2],[3557,-875],[3560,-866],[3561.5,-860],[3562.3,-855],[3562.3,-846.8],[3557,-836],[3556,-825],[3552,-818.5],[3548,-814],[3543,-809],[3537,-804.5],[3530,-801],[3524,-799.3],[3518,-798.3],[3507.8,-797.8],[3489,-798.5],[3466.8,-801],[3463.4,-825],[3460.6,-849],[3461,-857.8]]
// slabs of pale stone chips, with joints that run every way: a pattern of cells round scattered points
const chipMat=paint(picture(1024,1024,(g,w)=>{let n=7,seed=Array.from({length:n*n},(_,i)=>[(i%n+.15+rand()*.7)*w/n,(Math.floor(i/n)+.15+rand()*.7)*w/n,rand()]),I=g.createImageData(w,w)
 for(let y=0;y<w;y++)for(let x=0;x<w;x++){let a=1e9,b=1e9,tone=0,cx=Math.floor(x*n/w),cy=Math.floor(y*n/w);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){let u=cx+i,v=cy+j,q=seed[(v+n)%n*n+(u+n)%n],e=q[0]+Math.floor(u/n)*w-x,f=q[1]+Math.floor(v/n)*w-y,d=Math.sqrt(e*e+f*f);if(d<a){b=a;a=d;tone=q[2]}else if(d<b)b=d}
  let v=(146+tone*15+rand()*26-13)*(.8+.2*Math.min(1,(b-a)/3.2)),o=4*(y*w+x);I.data[o]=v;I.data[o+1]=v*.975;I.data[o+2]=v*.925;I.data[o+3]=255}g.putImageData(I,0,0)}))
const roadMat=setts([126,127,129],.12,'#6c6d6e',2,16,16),darkMat=setts([92,93,95],.16,'#77756f',3,10,10),islandMat=setts([188,182,170],.07,'#9d978a',2,16,16),lineMat=setts([196,186,160],.08,'#8f897b',4,6,6)
sheet(flag,.055,chipMat,15)
sheet([...front(0),...front(-3.2).reverse()],.07,brickMat,3)
// a band along a line of points, w wide
const along=(p,w,y,mat,size)=>{let side=s=>p.map((q,i)=>{let a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);return [q[0]-(b[1]-a[1])/l*s*w/2,q[1]+(b[0]-a[0])/l*s*w/2]});sheet([...side(1),...side(-1).reverse()],y,mat,size)}
// eight-sided patches of dark setts lie between the slabs, and small ones stand on a point
{let turn=PI/8+Math.atan2(F.uz,F.ux),patch=(x,z)=>sheet(round(x,z,2.25,8,turn),.075,darkMat,1.5)
 for(let q of [[35.5,-20],[29.8,-8.7],[35.3,-8.7],[35.5,-3.3],[41.2,-3.3],[46.9,-3.3],[52.4,-3.3],[58.6,-3.3],[35.7,37.3],[53,37.3],[64.3,37],[41.4,42.8],[18.7,54.3]])patch(...F.at(...q))
 for(let q of [[3556.4,-844.8],[3557.1,-839.2],[3551.6,-838.6]])patch(...q)
 for(let [a,b] of [[49.6,-11.6],[55.4,-11.6],[44,-5.9],[49.6,-5.9],[55.4,-5.9],[27.3,40.2],[32.9,40.1],[44.4,39.9],[50,39.7],[21.8,51.4]])sheet([[a-1.1,b],[a,b-1.1],[a+1.1,b],[a,b+1.1]].map(q=>F.at(...q)),.075,darkMat,1.5)
 // a pale band goes across the square to the glass front
 sheet([[3483,-887.5],[3485.2,-884.6],[3496,-872.5],[3499.4,-873.7],[3489,-885.9],[3486.6,-889.6]],.07,paleMat,2.4)}

// brown paving under the canopy of No 1 Silo
const GLASS=[[3483.3,-888.8],[3490.1,-892.4],[3498.7,-895.2],[3508.8,-896.3],[3519.2,-895.1],[3527.9,-892.2],[3535.6,-887.9],[3542.1,-882.5],[3547.3,-876.2]]
sheet([...GLASS,...GLASS.map(([x,z])=>{let l=hypot(x-3512,z+836);return [x-(x-3512)/l*4,z-(z+836)/l*4]}).reverse()],.07,terraceMat,3)

// ---------------------------------------------------------------- the forecourt: a loop road of setts round the pavilion
sheet([[3424.2,-846.4],[3449.5,-849.5],[3449.7,-854.2],[3461,-855.4],[3460.6,-849],[3463.4,-825],[3466.8,-801],[3466,-795],[3456.5,-795],[3456.5,-803.2],[3440.2,-801.8],[3440,-795],[3431.2,-795],[3430.6,-814],[3427.4,-830]],.085,roadMat,3.2)
sheet([[3437.3,-815],[3436.4,-835],[3437.6,-838.6],[3441,-840],[3451,-840.3],[3454,-838.6],[3455.2,-835],[3457.4,-815]],.1,islandMat,3.2)
along([[3434.3,-812],[3433.4,-835],[3434.6,-840],[3437.4,-842.7],[3441,-843.4],[3452,-843.6],[3455.4,-842],[3457.5,-838.5],[3458.2,-834],[3460.2,-818],[3461.7,-815.7],[3464.8,-814.8]],.42,.105,lineMat,1)
// the crossing in front of the garage, and two at the end of the loop
for(let a=-45;a<-29.9;a+=.9)sheet(quadOf(a,2.1,a+.55,4.5),.11,lineMat,1)
for(let i=0;i<5;i++)sheet([[3457+i*.85,-806.5],[3457.45+i*.85,-806.5],[3457.45+i*.85,-804],[3457+i*.85,-804]],.11,lineMat,1);for(let i=0;i<8;i++)sheet([[3433+i*.85,-804],[3433.45+i*.85,-804],[3433.45+i*.85,-801.6],[3433+i*.85,-801.6]],.11,lineMat,1)

// ---------------------------------------------------------------- the beds and the lawn: low pale walls in scallops, one can sit on them
const soil=paint(picture(256,256,(g,w)=>{g.fillStyle='#6d5a41';g.fillRect(0,0,w,w);speckle(g,w,w,4200,['#4d3f2c','#8a7452','#5b6a38','#7b8748'],.7)})),lawnMat=paint(picture(256,256,(g,w)=>{g.fillStyle='#7c7d45';g.fillRect(0,0,w,w);speckle(g,w,w,9000,['#5f6d30','#96924f','#a08d55','#66752f'],.6)}),2),timber=paint(picture(128,128,(g,w)=>{g.fillStyle='#5a4a39';g.fillRect(0,0,w,w);for(let i=0;i<4;i++){g.fillStyle=['#8b7458','#7d684e','#92795b','#806b52'][i];g.fillRect(0,i*32+4,w,25)}}),4)
{
 const NORTH=[[3506.8,-803.4],[3506.9,-805.8],[3508.3,-807.3],[3510.2,-807.5],[3512,-805.7],[3513.5,-808]],EAST=[[3514.9,-808.5],[3513.4,-808.7],[3511.9,-810.2],[3512,-812.3],[3513.2,-813.5],[3515.2,-813.7],[3517,-811.7],[3518.7,-814.1],[3520.5,-814.3],[3522.2,-812.7],[3522.3,-811.4],[3523.2,-813.2],[3524.4,-814.4],[3526.3,-814.6],[3528.2,-812.9],[3530.6,-815.4],[3529.9,-816.4],[3528.4,-817.9],[3528,-819.9],[3529.3,-821.2],[3531.3,-821.2],[3533.3,-819.5],[3535,-821.8],[3536.8,-822],[3538.5,-820.7],[3538.6,-819],[3540,-821.2],[3541,-822],[3542.8,-822.2],[3544.8,-820.4],[3546.9,-822.6]]
 const LAST=[[3548.8,-822.8],[3551,-821],[3550.4,-825.5],[3550.3,-827.8],[3551.6,-829.2],[3553.9,-829.5],[3555.6,-827.6],[3555.5,-825]],CURVE=[[3552,-819],[3548,-814.5],[3543,-809.5],[3537,-805],[3530,-801.5],[3524,-799.8],[3518,-798.8]],WESTERN=[[3515.8,-798.6],[3507.8,-798.3]]
 // each bed: its ground, and the wall round it, which leaves the two ways of old sleepers open
 const beds=[[[...NORTH,...WESTERN],soil,[...NORTH,...WESTERN,NORTH[0]]],[[...EAST,...CURVE],lawnMat,null],[[[3551,-821],...LAST.slice(2),[3552,-819]],soil,null]]
 sheet(beds[0][0],.12,soil,3);sheet([...EAST,[3546.9,-817],[3548,-814.5],...CURVE.slice(2)],.12,lawnMat,3);sheet([[3551,-821],...LAST.slice(2),[3552,-819]],.12,soil,3)
 sheet([[3512.4,-808.3],[3514.6,-808.8],[3518,-798.8],[3515.8,-798.6]],.125,timber,1.1);sheet([[3547.1,-822.4],[3550.6,-820.7],[3551.6,-818.6],[3548.2,-814.7],[3546.7,-817]],.125,timber,1.1)
 const seats=[[...NORTH,[3515.6,-798.6],[3507.8,-798.3],NORTH[0]],[...EAST,[3546.7,-817],[3548,-814.5],...CURVE.slice(2),EAST[0]],[[3550.6,-820.7],...LAST.slice(2),[3551.7,-818.6],[3550.6,-820.7]]]
 // the beds under the trees in the north-east
 const O1=[[3548.4,-864],[3546,-866.2],[3546,-868],[3547.4,-869.5],[3549.2,-869.6],[3551,-868.4],[3552.3,-870.4],[3554.6,-870.6],[3556,-869],[3556,-867.2],[3551.7,-863.3]],O2=[[3546.6,-862],[3546.6,-860],[3548.2,-858.6],[3550.3,-858.6],[3551.5,-860],[3551.4,-861.7],[3550,-863]],O3=[[3555.4,-858.5],[3553.9,-858.5],[3552.8,-857],[3552.8,-855],[3554.6,-853.6],[3556.6,-853.7],[3557.9,-855.3],[3557.6,-856.7]]
 for(let o of [O1,O2,O3]){sheet(o,.12,soil,3);seats.push([...o,o[0]])}
 // and the strip of bare earth with thorn trees beside the quay
 const STRIP=[[3405.4,-832.6],[3411.8,-837.3],[3430.6,-812.4],[3420.4,-806.6]]
 sheet(STRIP,.12,paint(picture(256,256,(g,w)=>{g.fillStyle='#a07a55';g.fillRect(0,0,w,w);speckle(g,w,w,5200,['#8a6644','#b8926a','#77593c','#c3a27c'],.5)})),4);seats.push([...STRIP,STRIP[0]])
 build(()=>{
  for(let p of seats)for(let i=1;i<p.length;i++){let [a,b]=[p[i-1],p[i]],l=hypot(b[0]-a[0],b[1]-a[1]);if(l<.2)continue;box_('trim',grid((a[0]+b[0])/2,(a[1]+b[1])/2,(b[0]-a[0])/l,(b[1]-a[1])/l),0,0,0,l+.2,.46,.45,0xc4bfb2);solid(...a,...b,.22,false)}
  // planting: low rounded shrubs and tufts, thick in the beds and sparse on the lawn
  let green=[0x5f7a45,0x6d8650,0x7d8f5c,0x52693c,0x8d9a63],inside_=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>z!==p[j][1]>z&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
  let grow=(p,step,keep)=>{let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),n=0;for(let x=Math.min(...xs)+.6;x<Math.max(...xs);x+=step)for(let z=Math.min(...zs)+.6;z<Math.max(...zs);z+=step){let X=x+(rand()-.5)*step*.7,Z=z+(rand()-.5)*step*.7;if(rand()>keep||p.some((q,i)=>{let r=p[(i+1)%p.length],l=hypot(r[0]-q[0],r[1]-q[1])||1,t=clamp(((X-q[0])*(r[0]-q[0])+(Z-q[1])*(r[1]-q[1]))/l/l,0,1);return hypot(q[0]+(r[0]-q[0])*t-X,q[1]+(r[1]-q[1])*t-Z)<.75})||!inside_(X,Z,p))continue;let r=.35+rand()*.35,h=.4+rand()*.5;turned('trim',X,Z,[[r*.8,.1],[r,h*.6],[r*.55,h],[.04,h*1.1]],6,green[n++%5],18)}}
  grow(beds[0][0],1.5,.75);grow([[3551,-821],...LAST.slice(2),[3552,-819]],1.5,.75);grow([[3528.4,-817.9],[3528,-819.9],[3529.3,-821.2],[3538.5,-820.7],[3541,-822],[3546.9,-822.6],[3546.7,-817],[3540,-815.5]],1.7,.6);grow([[3514.9,-808.5],[3513.4,-808.7],[3511.9,-810.2],[3512,-812.3],[3513.2,-813.5],[3515.2,-813.7],[3517,-811.7],[3523,-807],[3521.5,-800],[3518.2,-799.3]],1.6,.6);for(let o of [O1,O2,O3])grow(o,1.3,.7)
  // the kerb along the ramp of the car park, with a strip of planting behind it
  let kerb=[[3557,-875],[3560,-866],[3561.5,-860],[3562.3,-855],[3562.3,-846.8]];for(let i=1;i<kerb.length;i++){let [a,b]=[kerb[i-1],kerb[i]],l=hypot(b[0]-a[0],b[1]-a[1]);box_('trim',grid((a[0]+b[0])/2,(a[1]+b[1])/2,(b[0]-a[0])/l,(b[1]-a[1])/l),0,0,0,l+.1,.3,.3,0xc4bfb2)}})
}

// ---------------------------------------------------------------- what stands on the squares
build(()=>{
 // round planters of dark stone with a warm coping one can sit on
 let planter=(x,z,r,h=.8)=>{turned('trim',x,z,[[r-.06,0],[r-.06,h-.1]],20,0x4a4648,25);turned('trim',x,z,[[r-.06,h-.1],[r,h-.1],[r,h],[r-.38,h],[r-.38,h-.12]],20,0xa58d74);turned('trim',x,z,[[r-.38,h-.1],[.02,h-.04]],14,0x57452f);for(let i=0;i<14;i++){let a=i*2.4,k=(r-.75)*Math.sqrt((i+.5)/14);turned('trim',x+k*sin(a),z+k*cos(a),[[.24,h-.1],[.36,h+.14],[.04,h+.38]],6,[0x5f7a45,0x52693c,0x6d8650][i%3],18)}
  wallLine(Array.from({length:9},(_,i)=>[x+(r-.2)*sin(i*PI/4),z+(r-.2)*cos(i*PI/4)]),.18)}
 for(let [x,z] of CITY.siloTrees)if(x>3490&&z<-870)planter(x,z,2)
 planter(3450,-784.2,3.1)
 // benches of pale concrete and lights in low posts, in a row before the shed
 let bench=(x,z,across)=>{let g=across?F:grid(0,0,-F.uz,F.ux),G=grid(x,z,g.ux,g.uz);box_('trim',G,0,0,.33,2.05,.13,.46,0xd3cfc4);for(let s of [-1,1])box_('trim',G,s*.82,0,0,.22,.34,.42,0xd3cfc4);solid(...G.at(-.9,0),...G.at(.9,0),.22,false)}
 for(let [x,z] of [[3460.4,-851.55],[3460.9,-847.6],[3461.65,-841.4],[3462,-838.3],[3462.35,-835],[3462.75,-831.7],[3463.1,-828.7],[3463.4,-825.5],[3464.9,-813.2],[3465.25,-809.8],[3465.45,-806.9],[3466.25,-800.5]])bench(x,z);bench(3464.3,-823.3,true)
 for(let [x,z] of [[3460.95,-846.05],[3461.35,-842.9],[3461.6,-839.8],[3462.35,-833.4],[3462.7,-830.25],[3463.05,-827.05],[3463.75,-820.55]]){box_('trim',grid(x,z,F.ux,F.uz),0,0,0,.2,.95,.2,0xc9c6bd);box_('trim',grid(x,z,F.ux,F.uz),0,0,.7,.21,.1,.21,0xf4ecd2);post(x,z,.12)}
 // chairs like spinning tops, which lean to one side
 let top=(x,z,turn,colour)=>{let tip=.5,n=14,shape=[[.05,.02],[.3,.24],[.34,.34],[.16,.42],[.14,.55],[.42,.78],[.46,.84],[.4,.82],[.12,.66],[.02,.64]],P=(r,y,t)=>{let u=r*sin(t),v=r*cos(t),w=v*Math.cos(tip)+y*Math.sin(tip),h=y*Math.cos(tip)-v*Math.sin(tip);return [x+u*cos(turn)+w*sin(turn),h+.17,z-u*sin(turn)+w*cos(turn)]}
  for(let k=1;k<shape.length;k++)for(let i=0;i<n;i++){let t=i*2*PI/n,v=(i+1)*2*PI/n,m=(t+v)/2,[r0,y0]=shape[k-1],[r1,y1]=shape[k],c=P(0,(y0+y1)/2,0),q=P((r0+r1)/2+.01,(y0+y1)/2,m),s=y1<y0&&k>6?-1:1,N=q.map((e,j)=>(e-c[j])*s);face('trim',[P(r0,y0,t),P(r0,y0,v),P(r1,y1,v),P(r1,y1,t)],N,colour,13)}post(x,z,.4)}
 ;[[3464.6,-848.4,1.2],[3466,-846.2,3.4],[3464.2,-843.7,5],[3466.3,-840.4,.4],[3465,-837.2,2.2],[3467,-834.6,4.1],[3465.8,-831,5.8],[3467.4,-828.2,1.7]].forEach(([x,z,t],i)=>top(x,z,t,[0x6d6f70,0xd8d6cf,0x2c2e30][i%3]))
 // a signpost with short arms
 {let x=3459.6,z=-850.9;turned('trim',x,z,[[.07,0],[.07,3.3],[.02,3.4]],8,IRON);[[2.9,.4,0xe0a526],[2.65,2.4,0x2c6a9c],[2.4,4.2,0xe0a526],[2.15,1.3,0x2c6a9c]].forEach(([y,t,c])=>box_('trim',grid(x,z,Math.cos(t),Math.sin(t)),.55,0,y,.95,.2,.04,c));post(x,z,.1)}
 // the coffee kiosk at the foot of the wall, two umbrellas and a red table
 {let g=grid(3451.7,-853.5,.9949,-.1011);box_('trim',g,0,0,.1,1.9,2.3,2.5,IRON);box_('trim',g,0,0,2.4,2.3,.1,2.9,0x2c3032);box_('trim',g,.97,0,1,.06,1,1.8,0xd9b98a);box_('trim',g,1.2,0,.98,.5,.06,2,WOOD);words('COFFEE',grid(...g.at(1,0),-g.uz,g.ux),0,2.05,1.5,.26,'#f2ead8');solid(...g.at(0,-.6),...g.at(0,.6),.95,false)
  for(let [x,z,c,r] of [[3456.8,-853.5,0xe4ddcb,1.5],[3460.2,-854.2,0x35393b,1.3]]){turned('trim',x,z,[[.35,0],[.35,.08],[.04,.1],[.04,2.6]],8,0xb9b9b4);turned('trim',x,z,[[r,2.25],[.03,2.85]],8,c,13);turned('trim',x,z,[[.03,2.83],[r,2.23]],8,c,13);post(x,z,.2)}
  turned('trim',3458.6,-852.2,[[.28,0],[.05,.05],[.05,.7],[.42,.71],[.42,.76],[.02,.76]],12,0xb8372c);post(3458.6,-852.2,.35)}
 // the round pavilion in the loop: a ribbed white wall under a broad dark ring, and a roof of solar panels
 {let x=3446.8,z=-824.7,R=6.5,N=48,P=(k,r,y)=>[x+(R+r)*sin(k*2*PI/N),y,z+(R+r)*cos(k*2*PI/N)],ring=(r0,y0,r1,y1,c,o)=>{for(let k=0;k<N;k++){let m=(k+.5)*2*PI/N;face('shell',[P(k,r0,y0),P(k+1,r0,y0),P(k+1,r1,y1),P(k,r1,y1)],[sin(m)*(o?0:1),o,cos(m)*(o?0:1)],c)}}
  ring(0,0,0,.35,0x55585a,0);for(let k=0;k<N;k++){let q=[P(k,0,.35),P(k+.5,.22,.35),P(k+1,0,.35)],m=(k+.5)*2*PI/N;for(let i of [0,1])face('shell',[q[i],q[i+1],[q[i+1][0],3.7,q[i+1][2]],[q[i][0],3.7,q[i][2]]],[sin(m),0,cos(m)],i?0xe3e4e0:0xf2f2ee)}
  ring(0,3.7,.9,3.7,0x2a2d2f,-1);ring(.9,3.7,.9,4.6,0x34383a,0);ring(.9,4.6,-.2,4.75,0x2a2d2f,1);ring(-.2,4.75,-.2,4.35,0x34383a,0)
  face('shell',Array.from({length:N},(_,k)=>P(k,-.18,4.4)),[0,1,0],0x3a3e40);let g=grid(x,z,F.ux,F.uz);for(let i=-4;i<=4;i++){let w=Math.sqrt(Math.max(0,1-(i*1.32/R)**2))*R*.93;box_('trim',g,i*1.32,0,4.42,1.2,.14,w*2,0x26303f,15)}
  wallLine(Array.from({length:17},(_,k)=>{let q=P(k*3,0,0);return [q[0],q[2]]}),.2)}
 // No 1 Silo has a thin pale canopy on steel posts along its curved glass, with pieces of dark stone wall behind it
 {let L=GLASS
  for(let i=1;i<L.length;i++){let [a,b]=[L[i-1],L[i]],l=hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[-u[1],u[0]],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],g=grid(...m,...u)
   box_('trim',g,0,2.1,3,l+1.1,.1,3.2,0xc9cec4);box_('trim',g,0,3.65,2.86,l+1.2,.2,.1,0xb9beb6);for(let s of [-.27,.27]){for(let o of [-.09,.09])box_('trim',g,s*l+o,3.2,0,.09,2.92,.12,0xb9beb6);bar(at3(g,s*l,.3,2.9),at3(g,s*l,3.6,2.9),.1,0xb9beb6);post(...g.at(s*l,3.2),.14)}
   if(i%2)box_('trim',g,l*.1,.18,0,l*.55,2.9,.3,0x4a4648,25);if(i===5)words('1',grid(...g.at(l*.1,.36),...u),0,.9,1.1,1.5,'#d9d6cc')}}
 {let x=3511.5,z=-884.6,g=grid(x,z,1,0);box_('trim',g,0,0,.08,1.6,1.05,.75,0x6b4c36);for(let s of [-1,1])box_('trim',g,s*.8,0,0,.07,1.2,.8,0x1d2c4a);box_('trim',g,0,0,1.14,1.7,.07,.85,0x1d2c4a);post(x,z,.6)}
 // the pergola beside No 1 Silo, with tables under it
 {let g=grid(3552.6,-872.6,.64,.77),POLE=0xaeb2b0;for(let a of [-4.4,-1.5,1.5,4.4])for(let b of [-1.7,1.7]){box_('trim',g,a,b,0,.14,2.75,.14,POLE);post(...g.at(a,b),.09)}for(let b of [-1.7,1.7])box_('trim',g,0,b,2.7,10.2,.18,.12,POLE);for(let i=0;i<21;i++)box_('trim',g,-5+i*.5,0,2.88,.3,.05,4.3,0xc9ccc8)
  for(let a of [-2.9,0,2.9]){box_('trim',g,a,0,.72,1.9,.07,.8,WOOD);for(let s of [-1,1]){box_('trim',g,a,s*.75,.42,1.9,.07,.32,WOOD);box_('trim',g,a+s*.65,0,0,.1,.72,1.6,0x6f5236)}solid(...g.at(a-.6,0),...g.at(a+.6,0),.75,false)}}
})
})()
