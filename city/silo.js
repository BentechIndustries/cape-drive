// The Silo District of the V&A Waterfront: the terrace with its curved steps, the Silo Hotel and Zeitz MOCAA in the grain
// elevator of 1924, and what stands on the squares round them. No 1 Silo, Nedbank and the dust house are in city/quays.js,
// No 5 Silo and the Radisson Red in city/landmarks.js, the dry dock and the repair yard in city/harbour.js.
// Places were read off aerial pictures, and levels, fronts and materials off street pictures of 2017 to 2022. The pictures
// were only looked at; none is in the game. Heights are estimates. Names are plain lettering, never logos.
(()=>{
const {grid,at3,ahead,face,box_,turned,opening,flat,around,strip,words,bar,level}=CITY.mason
const {TOP,C,R,WEST,SOUTH,FLIGHT,REST,DEPTH,END,outline,front,level:slope}=CITY.siloSteps
const IRON=0x1b1e20,STONE=0x8d8a82,PALE=0xc9c5ba,WOOD=0x9a7248
const RISE=TOP/18,TREAD=FLIGHT/5
const still=o=>{o.userData.still=true;o.receiveShadow=true;S.add(o);return o}
// parts drawn with the tools of city/landmarks.js, there for good. far: drop the group beyond this many metres
const build=fn=>{level(0);let g=CITY.apart(fn);g.traverse(o=>{if(o.isMesh)o.userData.still=true});S.add(g);return g}
const wallLine=(points,r=.2)=>{for(let i=1;i<points.length;i++)solid(...points[i-1],...points[i],r,false)}

// ---------------------------------------------------------------- paving
function picture(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const speckle=(g,w,h,n,tones,a=.35)=>{for(let i=0;i<n;i++){g.fillStyle=tones[Math.floor(rand()*tones.length)];g.globalAlpha=a*(.4+rand()*.6);let s=1+rand()*2.4;g.fillRect(rand()*w,rand()*h,s,s)}g.globalAlpha=1}
const paint=(map,lift=1)=>new T.MeshStandardMaterial({map,roughness:.93,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-lift,polygonOffsetUnits:-lift*2})
// the terrace: brown exposed stone with bands of pale setts every four metres. The picture is 8 m square
const terraceMat=paint(picture(512,512,(g,w)=>{g.fillStyle='#a58a6b';g.fillRect(0,0,w,w);speckle(g,w,w,9000,['#6f5a45','#c9b190','#8a6f55','#dccaa9'])
 for(let y of [0,w/2]){g.fillStyle='#bdb7aa';g.fillRect(0,y,w,34);g.strokeStyle='rgba(80,76,68,.55)';g.lineWidth=1.5;for(let j=0;j<4;j++)for(let x=(j%2)*5;x<w;x+=10)g.strokeRect(x,y+j*8.5,10,8.5)}}))
// the silo square: large slabs of pale concrete, each cast a little different
const squareMat=paint(picture(512,512,(g,w)=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){let k=132+rand()*12;g.fillStyle=`rgb(${k},${k-4},${k-13})`;g.fillRect(i*w/2,j*w/2,w/2,w/2)}
 speckle(g,w,w,9000,['#6f6b61','#a5a094','#625f57','#b4afa2'],.25);g.strokeStyle='rgba(84,80,72,.7)';g.lineWidth=2;g.strokeRect(0,0,w/2,w/2);g.strokeRect(w/2,w/2,w/2,w/2)}))
const discMat=paint(picture(128,128,(g,w)=>{g.fillStyle='#69665e';g.fillRect(0,0,w,w);speckle(g,w,w,1400,['#504e47','#8a867b'],.3)}),3)
const brickMat=paint(picture(256,256,(g,w)=>{g.fillStyle='#6d4a40';g.fillRect(0,0,w,w);for(let j=0;j<16;j++)for(let i=-1;i<8;i++){let k=.85+rand()*.3;g.fillStyle=`rgb(${132*k},${84*k},${72*k})`;g.fillRect(i*32+(j%2)*16+1,j*16+1,30,14)}}),3)
// a flat or sloping surface: triangles of an outline, cut into cells where it slopes so that it follows y
function sheet(p,y,mat,size,cell=0){
 let P=[],N=[],U=[],put=q=>T.ShapeUtils.triangulateShape(q.map(v=>new T.Vector2(...v)),[]).forEach(t=>{let v=t.map(j=>q[j]),a=(v[1][1]-v[0][1])*(v[2][0]-v[0][0])-(v[1][0]-v[0][0])*(v[2][1]-v[0][1]);if(Math.abs(a)<1e-4)return;if(a<0)v.reverse()
  for(let [x,z] of v){P.push(x,typeof y==='function'?y(x,z):y,z);N.push(0,1,0);U.push(x/size,z/size)}})
 if(!cell)put(p);else{
  let clip=(q,k,at,s)=>q.flatMap((a,i)=>{let b=q[(i+1)%q.length],u=(a[k]-at)*s,v=(b[k]-at)*s,t=u/(u-v);return [...u>=0?[a]:[],...u>=0!==v>=0?[[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]]:[]]})
  let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),z0=Math.min(...zs),x0=Math.min(...xs)
  for(let z=z0;z<Math.max(...zs);z+=cell){let row=clip(clip(p,1,z,1),1,z+cell,-1);if(row.length<3)continue;for(let x=x0;x<Math.max(...xs);x+=cell){let q=clip(clip(row,0,x,1),0,x+cell,-1);if(q.length>2)put(q)}}}
 let g=new T.BufferGeometry();for(let [k,v,n] of [['position',P,3],['normal',N,3],['uv',U,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
 if(typeof y==='function')g.computeVertexNormals();return still(new T.Mesh(g,mat))}
const disc=(x,z,r,y,mat,size=3)=>sheet(Array.from({length:20},(_,i)=>[x+r*sin(i*PI/10),z+r*cos(i*PI/10)]),y,mat,size)

// ---------------------------------------------------------------- the terrace
sheet(outline,(x,z)=>slope(x,z)+.05,terraceMat,8,4)
{let {x,z}={x:3454.3,z:-879};disc(x,z,3.1,TOP+.075,discMat)}
build(()=>{
 // the steps: a tread and a riser at a time, along the front edges
 let up=[0,1,0],edges=[];for(let k=0;k<3;k++)for(let i=0;i<6;i++)edges.push(k*(FLIGHT+REST)+i*TREAD)
 edges.forEach((d,n)=>{let y0=n*RISE,y1=y0+RISE,A=front(d),B=front(edges[n+1]??DEPTH+.02),c=n%6===5?0xaaa79e:0xa09d94
  for(let i=1;i<A.length;i++){let [x,z]=A[i-1],[u,v]=A[i],[m,o]=B[i],[q,r]=B[i-1],l=hypot(u-x,v-z);if(l<.05)continue
   let nx=-(v-z)/l,nz=(u-x)/l;if(nx*(3480-x)+nz*(-855-z)<0){nx=-nx;nz=-nz}
   face('trim',[[x,y0-.02,z],[u,y0-.02,v],[u,y1+.05*(n===17),v],[x,y1+.05*(n===17),z]],[nx,0,nz],0x8d8a82);if(n<17)face('trim',[[x,y1,z],[u,y1,v],[m,y1,o],[q,y1,r]],up,c)}})
 // timber seats on the two wide landings
 for(let k of [0,1])for(let i of [3,6,9,12]){let d=k*(FLIGHT+REST)+FLIGHT+1.5,p=front(d)[i],q=front(d)[i+1],g=grid((p[0]+q[0])/2,(p[1]+q[1])/2,q[0]-p[0],q[1]-p[1]),y=(k+1)*TOP/3
  box_('trim',g,0,0,y,2.1,.42,.7,WOOD);for(let s of [-1,1])box_('trim',g,s*.55,-.3,y+.42,.9,.45,.12,WOOD)}
 // retaining walls of dark stone with a pale coping, and rails between stone posts on top
 let wall=(p,rail=true)=>{for(let i=1;i<p.length;i++){let [x,z]=p[i-1],[u,v]=p[i],l=hypot(u-x,v-z),g=grid(x,z,u-x,v-z)
  box_('trim',g,l/2,0,-.3,l+.45,TOP+.42,.5,STONE,18);box_('trim',g,l/2,0,TOP+.12,l+.6,.13,.66,PALE)
  if(!rail)continue;let n=Math.max(1,Math.round(l/4.2));for(let k=0;k<=n;k++)box_('trim',g,l*k/n,0,TOP+.25,.42,1,.42,PALE);for(let h of [.45,.68,.9])box_('trim',g,l/2,0,TOP+.1+h,l,.045,.045,0x8d9497)}wallLine(p,.25)}
 wall([[3427.6,-883.3],[3440.2,-861],[WEST-.1,-861],[WEST-.1,SOUTH-DEPTH+.2]]);wall([[3474.7,-892.4],[3480.35,-884],[3483.3,-888.9]])
 wall([[3463.7,-924.3],[3463.8,-924.1]],false)
 // the handrail beside the wall
 {let x=WEST+.95,P=(d,h)=>[x,h+d,SOUTH-0];for(let k=0;k<3;k++){let d0=k*(FLIGHT+REST),a=[x,k*TOP/3+.95,SOUTH-d0],b=[x,(k+1)*TOP/3+.95,SOUTH-d0-FLIGHT],c=[x,(k+1)*TOP/3+.95,SOUTH-d0-FLIGHT-(k<2?REST:0)];bar(a,b,.05,0xa9afb1);if(k<2)bar(b,c,.05,0xa9afb1);for(let q of [a,b])bar([q[0],q[1]-.95,q[2]],q,.05,0xa9afb1)}}
 // flagpoles along the edge, with plain pennants
 for(let i=0;i<8;i++){let t=(i+.5)/8,x=3428.6+(3440.2-3428.6)*t+1.2,z=-883+22*t+.2;turned('trim',x,z,[[.07,TOP],[.04,TOP+8.5]],6,0xd9dcdc);box_('trim',grid(x,z,.9,-.43),.5,0,TOP+6.2,.9,2.1,.03,[0x1f5f8b,0xe9e6dc,0xc8452f,0xd9a627][i%4]);solid(x,z,x,z,.08,false)}
 // the yellow frame that holds Table Mountain
 {let g=grid(3443.6,-864.4,1,0),Y=0xf5c518;box_('trim',g,0,0,TOP,4.6,.8,.6,Y);box_('trim',g,0,0,TOP+3.6,4.6,.5,.5,Y);for(let s of [-1,1])box_('trim',g,s*2.05,0,TOP,.5,4,.5,Y);solid(3441.3,-864.4,3445.9,-864.4,.3,false)}
 // a small black quay crane, kept as a monument
 {let x=3454.3,z=-879,P=(a,b,y)=>[x+a,TOP+y,z+b];turned('trim',x,z,[[1.1,TOP],[1.1,TOP+.7],[.5,TOP+.9],[.45,TOP+2.2]],10,IRON);box_('trim',grid(x,z,.8,-.6),-.6,0,TOP+2.1,2.6,1.5,1.5,IRON)
  for(let s of [-.45,.45]){bar(P(s,-.2,2.6),P(4.6+s*.3,-3.2,8.6),.13,IRON);bar(P(-1,s,3.6),P(4.6,-3.2,8.6),.05,IRON)}for(let i=1;i<7;i++){let t=i/7,w=.45*(1-t*.7);bar(P(-w+4.6*t,-.2-3*t,2.6+6*t),P(w+4.6*(t+.1),-.2-3*(t+.1),2.6+6*(t+.1)),.06,IRON)}bar(P(4.6,-3.2,8.6),P(4.6,-3.2,3.8),.04,IRON);solid(x,z,x,z,1.1,false)}
 // bollards keep cars on the quay
 for(let i=0;i<6;i++){let x=3442+i*2.35,z=-940;turned('trim',x,z,[[.11,0],[.11,.95],[.02,1.02]],8,0x3b4144);solid(x,z,x,z,.12,false)}})

// ---------------------------------------------------------------- the Silo Hotel and Zeitz MOCAA
// a runs along the building from the tower to the harbour, b from the square at the back to the lawn
const F=grid(3479.1,-856.4,.9949,-.1011),L=61.3,D=30.6,TW=19.8,TH=57,SH=33,BASE=27
CITY.footprints??=[];CITY.footprints.push([[-11.6,-.6],[0,-.6],[0,-.8],[TW,-.8],[TW,0],[L,0],[L,D],[TW,D],[TW,D+.8],[14,D+.8],[14,37.6],[-11.6,37.6]].map(q=>F.at(...q)), // with the track shed
 Array.from({length:24},(_,i)=>[3446.5+7.8*sin(i*PI/12),-832.8+7.1*cos(i*PI/12)])) // the round pavilion
{
 let at=F.at,[ux,uz]=[F.ux,F.uz]
 let raw=new T.MeshStandardMaterial({roughness:.93,envMapIntensity:.45,side:T.DoubleSide,map:picture(512,512,(g,w)=>{g.fillStyle='#a89d8a';g.fillRect(0,0,w,w)
  for(let i=0;i<5200;i++){let k=110+rand()*95;g.fillStyle=`rgba(${k},${k*.95},${k*.84},.16)`;g.fillRect(rand()*w,rand()*w,2+rand()*9,1+rand()*6)}for(let i=0;i<8;i++){g.fillStyle='rgba(70,62,50,.2)';g.fillRect(0,i*64,w,2)}
  for(let i=0;i<46;i++){g.fillStyle='rgba(58,52,44,.08)';g.fillRect(rand()*w,rand()*w,3+rand()*8,90+rand()*260)}})})
 let s={p:[],n:[],u:[]},add=(q,n)=>{for(let k of [0,1,2,0,2,3]){s.p.push(...q[k]);s.n.push(...n)}},uv=(...v)=>{for(let k of [0,1,2,0,2,3])s.u.push(...v[k])}
 let wall=(a,b,c,d,y0,y1,stop=false)=>{let [x,z]=at(a,b),[u,v]=at(c,d),l=hypot(u-x,v-z),nx=-(v-z)/l,nz=(u-x)/l;if(stop)solid(x,z,u,v);add([[x,y0,z],[u,y0,v],[u,y1,v],[x,y1,z]],[nx,0,nz]);uv([0,y0/12],[l/12,y0/12],[l/12,y1/12],[0,y1/12])}
 let lid=(a,b,c,d,h)=>{let q=[at(a,b),at(c,b),at(c,d),at(a,d)];add(q.map(([x,z])=>[x,h,z]),[0,1,0]);uv([0,0],[(c-a)/12,0],[(c-a)/12,(d-b)/12],[0,(d-b)/12])}
 let post=(a0,b0,a1,b1,y0,y1)=>{wall(a0,b0,a1,b0,y0,y1);wall(a1,b0,a1,b1,y0,y1);wall(a1,b1,a0,b1,y0,y1);wall(a0,b1,a0,b0,y0,y1);lid(a0,b0,a1,b1,y1)}
 // 42 round silos, 7 by 6. The outer ones show as half cylinders, from the ground up. Glass fills the foot of the four in
 // the middle of the far end, where the museum opens to the square
 let n=[7,6],pa=(L-TW)/n[0],pb=D/n[1],DOOR=6
 let tube=(c0,d0,rx,rz,from,to,y0,y1)=>{let m=12;for(let i=0;i<m;i++){let a=from+(to-from)*i/m,b=from+(to-from)*(i+1)/m,q=t=>at(c0+rx*cos(t),d0+rz*sin(t)),[x,z]=q(a),[u,v]=q(b),nm=(a+b)/2,N=[cos(nm)*ux-sin(nm)*uz,0,cos(nm)*uz+sin(nm)*ux]
  add([[x,y0,z],[u,y0,v],[u,y1,v],[x,y1,z]],N);uv([i*.09,y0/12],[i*.09+.09,y0/12],[i*.09+.09,y1/12],[i*.09,y1/12]);if(y0<=0&&i%3===0)solid(x,z,...q(from+(to-from)*(i+3)/m))}}
 for(let i=0;i<n[0];i++)for(let e of [0,1])tube(TW+(i+.5)*pa,e?D-pb/2:pb/2,pa/2,pb/2,e?0:PI,e?PI:2*PI,-.5,SH)
 for(let j=0;j<n[1];j++)tube(L-pa/2,(j+.5)*pb,pa/2,pb/2,-PI/2,PI/2,j>0&&j<5?DOOR:-.5,SH)
 // behind the glass, and the slab that carries the cut silos
 wall(L-pa/2-.4,pb,L-pa/2-.4,D-pb,-.5,DOOR);lid(L-pa,pb*.6,L+.1,D-pb*.6,DOOR+.02);post(L-.75,pb-.35,L+.15,pb+.35,-.5,DOOR);post(L-.75,D-pb-.35,L+.15,D-pb+.35,-.5,DOOR)
 {let [x,z]=at(L-.3,pb),[u,v]=at(L-.3,D-pb);solid(x,z,u,v)}
 // the slab over the silos
 for(let [a,b,c,d] of [[TW,-.2,L+.2,-.2],[L+.2,-.2,L+.2,D+.2],[L+.2,D+.2,TW,D+.2]])wall(a,b,c,d,SH-.1,SH+4.4)
 lid(TW,-.2,L+.2,D+.2,SH+3.6)
 // the tower: concrete frame, bare walls with shallow piers up to the museum's top floor, then the glass that bulges out
 let glassP=[],glassN=[],glassU=[],frameW=.9
 let side=(a,b,c,d,m)=>{let [x,z]=at(a,b),[u,v]=at(c,d),l=hypot(u-x,v-z),tx=(u-x)/l,tz=(v-z)/l,nx=-(v-z)/l,nz=(u-x)/l,rows=5,rh=(TH-BASE)/rows,w=l/m
  wall(a,b,c,d,-1,BASE,true)
  for(let j=0;j<rows;j++)for(let i=0;i<m;i++){let x0=x+tx*i*w,z0=z+tz*i*w,y0=BASE+j*rh
   for(let [p0,p1,q0,q1] of [[0,frameW/2,0,rh],[w-frameW/2,w,0,rh],[frameW/2,w-frameW/2,0,frameW/2],[frameW/2,w-frameW/2,rh-frameW/2,rh]]){add([[x0+tx*p0,y0+q0,z0+tz*p0],[x0+tx*p1,y0+q0,z0+tz*p1],[x0+tx*p1,y0+q1,z0+tz*p1],[x0+tx*p0,y0+q1,z0+tz*p0]],[nx,0,nz]);uv([0,0],[.1,0],[.1,.1],[0,.1])}
   // the window: flat panes between steel bars, blown out like a cushion. Its middle stands furthest out
   let k=5,W=w-frameW,HH=rh-frameW,lift=t=>Math.min(1,1.55*Math.sin(PI*t)),pt=(f,e)=>{let s_=f/k,t=e/k,o=frameW/2+s_*W,q=.95*lift(s_)*lift(t)*((f+e)%2?1:.82);return [x0+tx*o+nx*q,y0+frameW/2+t*HH,z0+tz*o+nz*q]}
   for(let f=0;f<k;f++)for(let e=0;e<k;e++){let q=[pt(f,e),pt(f+1,e),pt(f+1,e+1),pt(f,e+1)]
    for(let t of (f+e)%2?[[q[0],q[1],q[3]],[q[1],q[2],q[3]]]:[[q[0],q[1],q[2]],[q[0],q[2],q[3]]]){let N=new T.Vector3(...t[1]).sub(new T.Vector3(...t[0])).cross(new T.Vector3(...t[2]).sub(new T.Vector3(...t[0]))).normalize();if(N.x*nx+N.z*nz<0){t.reverse();N.negate()}t.forEach((v,i)=>{glassP.push(...v);glassN.push(N.x,N.y,N.z);glassU.push([0,1,.5][i],[0,0,.87][i])})}}}}
 side(TW,-.8,0,-.8,3);side(0,-.8,0,D+.8,5);side(0,D+.8,TW,D+.8,3);side(TW,D+.8,TW,-.8,5)
 lid(0,-.8,TW,D+.8,TH);for(let [a,b,c,d] of [[TW,-.8,0,-.8],[0,-.8,0,D+.8],[0,D+.8,TW,D+.8],[TW,D+.8,TW,-.8]])wall(a,b,c,d,TH-.02,TH+1)
 // corner piers, and lighter ones between, that stop under the glass
 for(let b of [-1.15,D+.45])for(let a of [-.05,TW-2.15])post(a,b,a+2.2,b+.7,-.5,BASE-.6)
 for(let b of [-1.02,D+.7])for(let a of [6.2,12.4])post(a,b,a+1.2,b+.34,-.5,BASE-.6)
 for(let b of [-.8,6.1,12.4,18.7,25,D-.4])post(-.35,b,.05,b+1.2,-.5,BASE-.6)
 let g=new T.BufferGeometry();for(let [k,v,m] of [['position',s.p,3],['normal',s.n,3],['uv',s.u,2]])g.setAttribute(k,new T.Float32BufferAttribute(v,m))
 // walls are laid in either direction: turn the normals that look inwards
 {let P=g.attributes.position,N=g.attributes.normal,[tx,tz]=at(TW/2,D/2),[sx,sz]=at((TW+L)/2,D/2);for(let i=0;i<P.count;i++){if(N.getY(i)>.5)continue;let a=(P.getX(i)-3479.1)*ux+(P.getZ(i)+856.4)*uz,[cx,cz]=a<TW+.1?[tx,tz]:[sx,sz];if((P.getX(i)-cx)*N.getX(i)+(P.getZ(i)-cz)*N.getZ(i)<0)N.setXYZ(i,-N.getX(i),0,-N.getZ(i))}}
 still(new T.Mesh(g,raw)).castShadow=true
 // each pane has its dark steel edge in the picture
 let bars=picture(128,128,(g,w)=>{g.fillStyle='#8fa3ad';g.fillRect(0,0,w,w);g.strokeStyle='#14181a';g.lineWidth=5;g.beginPath();g.moveTo(0,w);g.lineTo(w,w);g.lineTo(w/2,w*.13);g.closePath();g.stroke()})
 let G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(glassP,3));G.setAttribute('normal',new T.Float32BufferAttribute(glassN,3));G.setAttribute('uv',new T.Float32BufferAttribute(glassU,2))
 still(new T.Mesh(G,new T.MeshStandardMaterial({map:bars,metalness:.5,roughness:.12,envMap:env,envMapIntensity:1.05,side:T.DoubleSide})))
}
build(()=>{
 // the glazed top floor over the silos, and the roof terrace of the hotel
 box_('shell',F,(TW+L)/2,D/2,SH+3.6,30,3.4,20,0x2c3a40,19);box_('trim',F,(TW+L)/2,D/2,SH+7,32,.35,22,0xd6d2c8)
 box_('trim',F,9.9,7,TH,9,3,8,0xdcd8cc);box_('trim',F,5,18,TH,4,.5,13,0xcfcabc);box_('trim',F,5,18,TH+.42,3.2,.1,12,0x3fa9c8)
 for(let [a,b] of [[14,5],[14.5,14],[13.5,21],[11,27]]){let [x,z]=F.at(a,b);turned('trim',x,z,[[.05,TH],[.05,TH+2.6]],5,0xd9d9d4);turned('trim',x,z,[[1.5,TH+2.4],[.04,TH+3.1]],8,0xe9e2d0)}
 // the museum's glass front at the harbour end, with its doors in the middle
 let e=grid(...F.at(L-.3,D/2),-F.uz,F.ux),w=D-D/3
 {let [x,z]=F.at(L-.3,D/2);strip('trim',x,z,w-.7,F.ux,F.uz,0,6,0x23282b,19,[12,3,.05,.1]);opening(x,z,.03,4.6,3.3,F.ux,F.uz,IRON,{round:false,nxw:4,nyw:1,bar:IRON,rim:.12})
  box_('trim',F,L+.75,D/2,3.5,2.6,.22,6.4,IRON);words('ZEITZ MOCAA',grid(...F.at(L-.12,D/2),-F.uz,F.ux),0,4.75,9,1,'#efece2')}
 // ---- the old track shed in front of the tower, where the wagons were unloaded: black steel, five roofs in a row and open to
 // the west. The hotel's doors are at the back of it
 let A0=-11.6,H=6,PK=2.5,BAY=D/4,out=[-F.ux,0,-F.uz],ends=[0,1,2,3,4,5].map(i=>i*BAY-.6),deep=i=>i===4?14:-.4
 for(let i=0;i<5;i++){let b0=ends[i],b1=ends[i+1],m=(b0+b1)/2,a1=deep(i)
  for(let [b,s] of [[b0,-1],[b1,1]])face('shell',[at3(F,A0-.5,b,H),at3(F,a1,b,H),at3(F,a1,m,H+PK),at3(F,A0-.5,m,H+PK)],[-F.uz*s*PK,BAY/2,F.ux*s*PK],0x24282a,21)
  // a truss at the open front and two inside
  for(let a of i===4?[A0,-6,-1,6,13.8]:[A0,-6,-1]){let P=(b,y)=>at3(F,a,b,y);bar(P(b0,H),P(b1,H),.16,IRON);bar(P(b0,H),P(m,H+PK-.05),.14,IRON);bar(P(m,H+PK-.05),P(b1,H),.14,IRON)
   bar(P(m,H),P(m,H+PK-.1),.09,IRON);for(let s of [-1,1]){bar(P(m,H),P(m+s*BAY/4,H+PK/2),.09,IRON);bar(P(m+s*BAY/4,H),P(m+s*BAY/4,H+PK/2),.09,IRON)}}}
 for(let i=0;i<6;i++){bar(at3(F,A0,ends[i],H),at3(F,i>3&&i<6?deep(4):-.4,ends[i],H),.18,IRON);for(let a of i>3?[A0,-6,.5,7,13.8]:[A0,-6]){if(i===4&&a>-1&&a<TW)continue;box_('trim',F,a,ends[i],0,.3,H,.3,IRON);box_('trim',F,a,ends[i],0,.55,.5,.55,0x2c3032);solid(...F.at(a,ends[i]),...F.at(a,ends[i]),.22,false)}}
 // the clad end towards the steps, with the numbers of the old tracks
 {let [x,z]=F.at((A0-.4)/2,ends[0]),l=-.4-A0,nx=F.uz,nz=-F.ux;strip('shell',x,z,l,nx,nz,0,H,IRON,21);solid(...F.at(A0,ends[0]),...F.at(-.4,ends[0]),.15,false)
  for(let [a,t] of [[-3.4,'1'],[-8.6,'2']]){let [X,Z]=F.at(a,ends[0]);opening(X,Z,.05,2.2,3.2,nx,nz,0x2c3032,{round:false,nxw:3,nyw:5,bar:0x2c3032,rim:.1});words(t,grid(X+nx*.02,Z+nz*.02,F.ux,F.uz),0,4.75,1.3,1.5,'#e9e7de')}}
 // the back wall of the shed is the tower: four tall openings in steel, the second with the hotel's bronze doors
 let W=(a,b)=>F.at(a-.36,b);for(let i=0;i<4;i++){let [x,z]=W(0,[4.2,10,16.2,22.5][i]),hotel=i===1;opening(x,z,.04,4.2,4.6,-F.ux,-F.uz,hotel?0xa8763c:IRON,{round:false,nxw:hotel?2:4,nyw:hotel?2:5,bar:hotel?0xc08a48:0x2c3032,rim:.22})
  if(hotel){box_('trim',F,-1.3,10,4.75,2,.18,5.4,0xa8763c);words('THE SILO HOTEL',grid(...W(-1.98,10),F.uz,-F.ux),0,5.25,4.6,.55,'#f2d9a8');for(let t of [-1,1]){turned('trim',...F.at(-1.6,10+t*3.1),[[.45,0],[.6,.75],[.5,.75]],10,0x3a3d3e);turned('trim',...F.at(-1.6,10+t*3.1),[[.55,.7],[.6,1.3],[.05,1.75]],8,0x55743f);solid(...F.at(-1.6,10+t*3.1),...F.at(-1.6,10+t*3.1),.55,false)}box_('trim',F,-2.2,10,.03,2.8,.03,3.6,0x7a2f2a)}}
 // the bridges from the dust house, and the funnel that spun the dust out of the air, on its frame
 for(let y of [6.2,9.4]){let p=F.at(8.2,-1),q=[3488.4,-860.9];bar([p[0],y,p[1]],[q[0],y,q[1]],.7,IRON)}
 {let x=3490.6,z=-876.6;turned('shell',x,z,[[.28,3.2],[1.5,6.3],[1.5,7.7],[.45,8.3],[.45,9]],14,IRON);turned('trim',x,z,[[.02,2.2],[.9,2.2],[.28,3.2]],10,IRON);for(let i of [-1,1])for(let j of [-1,1]){bar([x+i*1.45,0,z+j*1.45],[x+i*1.25,6.6,z+j*1.25],.18,IRON);solid(x+i*1.43,z+j*1.43,x+i*1.43,z+j*1.43,.16,false);bar([x+i*1.4,1.6,z+j*1.4],[x+(i*j>0?-i:i)*1.4,4.6,z+(i*j>0?j:-j)*1.4],.08,IRON)}
  bar([x,8.8,z],[x-.6,9.6,z+3],.5,IRON);bar([x-.6,9.6,z+3],[3487.6,11.5,-868.2],.5,IRON)}})

// ---------------------------------------------------------------- the squares
sheet([[3466,-861],...front(0).slice(1),[3483.3,-888.8],[3490.1,-892.4],[3498.7,-895.2],[3508.8,-896.3],[3519.2,-895.1],[3527.9,-892.2],[3535.6,-887.9],[3542.1,-882.5],[3547.3,-876.2],[3559,-867],[3560.5,-850],[3557,-836],[3549,-822],[3536,-812.5],[3520,-810],[3500,-813],[3463,-817],[3461.5,-840],[3462,-861]],.05,squareMat,9)
sheet([...front(0),...front(-1.6).reverse().map(([x,z])=>[x,z])],.065,brickMat,3)
for(let [x,z,r] of [[3484,-876,2.4],[3511.5,-878.5,2.2],[3524,-870,3],[3535,-866,2.1],[3543,-858,2.6],[3556,-850,2],[3555,-844,2],[3547,-836,1.8],[3533,-826.5,2.3],[3525,-824,2.6],[3517,-827,2],[3503,-822,2.4],[3502,-815.5,1.8]])disc(x,z,r,.075,discMat)
// the rails that led to the track shed
for(let a of [-13.2,-14.7,-17.4,-18.9]){let [x,z]=F.at(a,-1),[u,v]=F.at(a,38),q=[-.05*F.ux,-.05*F.uz];sheet([[x-q[0],z-q[1]],[u-q[0],v-q[1]],[u+q[0],v+q[1]],[x+q[0],z+q[1]]],.085,new T.MeshStandardMaterial({color:0x4a4744,metalness:.5,roughness:.5,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8}),1)}
build(()=>{
 // planters round the trees, wide enough to sit on
 let planter=(x,z,r,n=16,h=.48)=>{turned('trim',x,z,[[r,0],[r,h],[r-.32,h],[r-.32,h-.12]],n,0xb9b4a8);turned('trim',x,z,[[r-.3,h-.1],[.02,h-.02]],n,0x57452f);wallLine(Array.from({length:7},(_,i)=>[x+(r-.15)*sin(i*PI/3),z+(r-.15)*cos(i*PI/3)]),.15)}
 for(let [x,z] of CITY.siloTrees)if(x>3490&&z<-870)planter(x,z,1.7);else if(x>3490)planter(x,z,2.1,8,.5);else if(z>-790)planter(x,z,3.4,20,.6)
 for(let [x,z] of CITY.siloTrees)if(x>3490||z>-790)for(let i=0;i<7;i++){let a=i*2.4,r=x>3490?1.05:2.3;turned('trim',x+r*sin(a),z+r*cos(a),[[.34,.4],[.42,.7],[.05,.95]],6,[0x5f7a45,0x6d8650,0x7d8f5c][i%3])}
 // the round pavilion in the middle of the turning loop: a ribbed white wall under a broad dark ring, solar panels on top
 {let x=3446.5,z=-832.8,N=48,P=(k,r,y)=>[x+(7+r)*sin(k*2*PI/N),y,z+(6.3+r)*cos(k*2*PI/N)],ring=(r0,y0,r1,y1,c,o,t=8)=>{for(let k=0;k<N;k++){let m=(k+.5)*2*PI/N;face('shell',[P(k,r0,y0),P(k+1,r0,y0),P(k+1,r1,y1),P(k,r1,y1)],[sin(m)*(o?0:1),o,cos(m)*(o?0:1)],typeof c==='function'?c(k):c,t)}}
  ring(0,0,0,.35,0x55585a,0);for(let k=0;k<N;k++){let q=[P(k,0,.35),P(k+.5,.22,.35),P(k+1,0,.35)],m=(k+.5)*2*PI/N;for(let i of [0,1])face('shell',[q[i],q[i+1],[q[i+1][0],3.7,q[i+1][2]],[q[i][0],3.7,q[i][2]]],[sin(m),0,cos(m)],i?0xe3e4e0:0xf2f2ee)}
  ring(0,3.7,.8,3.7,0x2a2d2f,-1);ring(.8,3.7,.8,4.75,0x34383a,0);ring(.8,4.75,-.2,4.75,0x2a2d2f,1);ring(-.2,4.75,-.2,4.35,0x34383a,0)
  let roof=Array.from({length:N},(_,k)=>P(k,-.18,4.4));face('shell',roof,[0,1,0],0x3a3e40);for(let i=-4;i<=4;i++){let w=Math.sqrt(Math.max(0,1-(i*1.35/6.4)**2))*5.4;box_('trim',grid(x,z,1,0),i*1.35,0,4.42,1.22,.14,w*2,0x26303f,15)}
  wallLine(Array.from({length:17},(_,k)=>{let q=P(k*3,0,0);return [q[0],q[2]]}),.2)}
 // the pergola beside No 1 Silo, with tables under it
 {let g=grid(3552.6,-872.6,.64,.77),STEEL=0xaeb2b0;for(let a of [-4.4,-1.5,1.5,4.4])for(let b of [-1.7,1.7]){box_('trim',g,a,b,0,.14,2.75,.14,STEEL);solid(...g.at(a,b),...g.at(a,b),.09,false)}for(let b of [-1.7,1.7])box_('trim',g,0,b,2.7,10.2,.18,.12,STEEL);for(let i=0;i<21;i++)box_('trim',g,-5+i*.5,0,2.88,.3,.05,4.3,0xc9ccc8)
  for(let a of [-2.9,0,2.9]){box_('trim',g,a,0,.72,1.9,.07,.8,WOOD);for(let s of [-1,1]){box_('trim',g,a,s*.75,.42,1.9,.07,.32,WOOD);box_('trim',g,a+s*.65,0,0,.1,.72,1.6,0x6f5236)}solid(...g.at(a-.6,0),...g.at(a+.6,0),.75,false)}}
 // a coffee trailer at the foot of the wall, and its chairs
 {let g=grid(3454.6,-858.9,1,0);box_('trim',g,0,0,.45,3.4,2.1,1.9,IRON);box_('trim',g,0,0,2.55,3.6,.12,2.1,0x2c3032);box_('trim',g,-.2,.97,1.35,2,.95,.05,0xe8c98a);box_('trim',g,-.2,1.35,1.28,2.2,.06,.75,WOOD);face('trim',[at3(g,-1.4,.95,2.5),at3(g,1,.95,2.5),at3(g,1,1.9,2.75),at3(g,-1.4,1.9,2.75)],[0,1,0],0x2c3032);face('trim',[at3(g,-1.4,.95,2.48),at3(g,1,.95,2.48),at3(g,1,1.9,2.73),at3(g,-1.4,1.9,2.73)],[0,-1,0],0x2c3032)
  words('COFFEE',grid(3454.4,-858.07,-1,0),0,.86,2.2,.4,'#f2ead8');for(let a of [-.9,.9])for(let b of [-.85,.85]){let [X,Z]=g.at(a,b),s=Math.sign(b),rim=(k,z)=>[X+.27*cos(k*PI/6),.28+.27*sin(k*PI/6),z],K=[...Array(12).keys()];for(let t of [-1,1])face('trim',K.map(k=>rim(k,Z+t*.1)),[0,0,t],t===s?0x24282a:0x17191a);for(let k of K)face('trim',[rim(k,Z-.1),rim(k,Z+.1),rim(k+1,Z+.1),rim(k+1,Z-.1)],[cos((k+.5)*PI/6),sin((k+.5)*PI/6),0],0x17191a);box_('trim',grid(X,Z+s*.1,1,0),0,0,.19,.18,.18,.04,0xaeb4b6)};solid(...g.at(-1,0),...g.at(1,0),.9,false)
  for(let [x,z,c] of [[3459.4,-858.6,0xc8452f],[3461.6,-856.6,0x86a83c],[3458.2,-856.4,0x3a9bb0]]){turned('trim',x,z,[[.05,0],[.05,.7],[.38,.7],[.38,.74],[.02,.74]],10,c);for(let i=0;i<3;i++){let a=i*2.1+x,q=grid(x+.85*sin(a),z+.85*cos(a),cos(a),-sin(a));box_('trim',q,0,0,.42,.42,.05,.42,c);box_('trim',q,0,.2,.44,.42,.42,.04,c);for(let s of [-1,1])for(let t of [-1,1])box_('trim',q,s*.18,t*.18,0,.03,.42,.03,c)}}
  turned('trim',3459.9,-857.3,[[.05,0],[.05,2.5]],6,0xd9d9d4);turned('trim',3459.9,-857.3,[[1.7,2.25],[.03,2.95]],8,0x7a3a34)}
 // blocks of dark stone to sit on, in a row beside the tracks, where aerial pictures show them
 for(let [x,z] of [[3460.8,-854.8],[3461.3,-851.4],[3461.9,-846.3],[3462.4,-843.6],[3462.8,-840.8],[3463.3,-838],[3463.5,-835.5],[3463.9,-832.8],[3465.2,-822.6],[3465.5,-819.4],[3465.8,-816.9],[3466.5,-812]]){let g=grid(x,z,-F.uz,F.ux);box_('trim',g,0,0,0,1.5,.46,.6,0x3a3d3e);solid(...g.at(-.55,0),...g.at(.55,0),.3,false)}})
})()
