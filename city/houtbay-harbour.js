'use strict';
// The harbour of Hout Bay: quays, piers and breakwaters, the pontoons of the yacht basin, fishing boats and yachts.
// The edge of every quay and the line of every pontoon come from OpenStreetMap through tools/houtbay_harbour.py. How high
// the quays stand is an estimate. Boats lie where aerial pictures show some, but each single boat is made up.
{
const {edge,apron,pontoons,level}=CITY.houtHarbour,{hull,merged,scatter,picture,boatMat}=CITY.wharf
const SEA=-.42-SHORE,TOP=level+.045,BOTTOM=SEA-3 // the water, the top of the concrete, and how far the walls go down
const list=(v,n)=>new T.Float32BufferAttribute(v,n),still=(o,within=1600)=>{o.userData.still=true;o.userData.within=within;o.receiveShadow=true;S.add(o);return o}
const onQuay=(x,z)=>inside(x,z,apron[0])
const paved=picture(256,256,g=>{g.fillStyle='#8d8b85';g.fillRect(0,0,256,256);for(let i=0;i<2600;i++){let k=120+50*hash(i,1);g.fillStyle=`rgba(${k},${k},${k-6},.35)`;g.fillRect(256*hash(i,2),256*hash(i,3),1+4*hash(i,4),1+4*hash(i,5))}g.strokeStyle='#74726c';g.lineWidth=1.5;g.strokeRect(0,0,256,256)},true) // slabs of concrete

// ---------------------------------------------------------------- the concrete
{
 let [ring,...holes]=apron,all=[...ring,...holes.flat()],p=[],n=[],u=[]
 for(let t of T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(...q)),holes.map(h=>h.map(q=>new T.Vector2(...q))))){
  let q=t.map(i=>all[i]);if((q[1][1]-q[0][1])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][1]-q[0][1])<0)q.reverse()
  for(let [x,z] of q){p.push(x,TOP,z);n.push(0,1,0);u.push(x/4,z/4)}}
 let g=new T.BufferGeometry();g.setAttribute('position',list(p,3));g.setAttribute('normal',list(n,3));g.setAttribute('uv',list(u,2))
 still(new T.Mesh(g,new T.MeshStandardMaterial({map:paved,color:0xb4bac2,roughness:.94,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})),3000)
 // what feet and wheels stand on: a strip behind every stretch of the edge
 for(let [x,z,u,v,a,b,w] of edge){let l=hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,ox=-a/10*w/2,oz=-b/10*w/2,r=w/2+2;x+=ox;z+=oz;u+=ox;v+=oz
  deckCells.add(Math.min(x,u)-r,Math.min(z,v)-r,Math.max(x,u)+r,Math.max(z,v)+r,{x,z,u,v,dx,dz,l,w,y0:TOP,y1:TOP,h0:9,h1:9,n:-1,name:'',fill:true,a:0,b:0,ax:dz,az:-dx,bx:dz,bz:-dx})}}

// ---------------------------------------------------------------- the parking field: tar with two rows of bays, nose to nose
{
 let FIELD=CITY.mason.grid(-3611,14842,.599,-.801),ROWS=[[4,56],[63,96],[100,126]];Object.assign(CITY.houtHarbour,{FIELD,ROWS})
 let lay=(rects,y,material)=>{let p=[],n=[],u=[];for(let [a0,b0,a1,b1] of rects)for(let [a,b] of [[a0,b0],[a1,b0],[a1,b1],[a0,b0],[a1,b1],[a0,b1]].reverse()){let [x,z]=FIELD.at(a,b);p.push(x,y,z);n.push(0,1,0);u.push(x/5,z/5)}
  let g=new T.BufferGeometry();g.setAttribute('position',list(p,3));g.setAttribute('normal',list(n,3));g.setAttribute('uv',list(u,2));still(new T.Mesh(g,material),1200)}
 let tar=picture(256,256,g=>{g.fillStyle='#75767a';g.fillRect(0,0,256,256);for(let i=0;i<5200;i++){let v=88+60*hash(i,1);g.fillStyle=`rgba(${v},${v},${v+3},.45)`;g.fillRect(256*hash(i,2),256*hash(i,3),1.6,1.6)}},true)
 lay(ROWS.map(([a,b])=>[a,-5.2,b,5.2]),TOP+.012,new T.MeshStandardMaterial({map:tar,color:0xb9b9ba,roughness:.95,envMapIntensity:.35,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}))
 lay(ROWS.flatMap(([a,b])=>{let out=[[a,-.05,b,.05]];for(let t=a;t<b+.1;t+=2.6)out.push([t-.05,-5.1,t+.05,5.1]);return out}),TOP+.02,new T.MeshStandardMaterial({color:0xe6e5df,roughness:.9,envMapIntensity:.35,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6}))}

// ---------------------------------------------------------------- walls, their coping, tyres, bollards and rubble
{
 let p=[],n=[],c=[],u=[],rocks=[],tyres=[],bollards=[],run=0
 const DAMP=[.30,.33,.27],WET=[.55,.55,.49],DRY=[.86,.84,.78],PALE=[1,.98,.92]
 let quad_=(q,m,tones,uv)=>{let [A,B,C]=q,s=[(B[1]-A[1])*(C[2]-A[2])-(B[2]-A[2])*(C[1]-A[1]),(B[2]-A[2])*(C[0]-A[0])-(B[0]-A[0])*(C[2]-A[2]),(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])]
  for(let k of s[0]*m[0]+s[1]*m[1]+s[2]*m[2]>0?[0,1,2,0,2,3]:[0,2,1,0,3,2]){p.push(...q[k]);n.push(...m);c.push(...tones[k]);u.push(...uv[k])}}
 for(let [x,z,U,V,a,b,w,rock] of edge){
  let nx=a/10,nz=b/10,l=hypot(U-x,V-z),dx=(U-x)/l,dz=(V-z)/l,m=[nx,0,nz],s0=run/4,s1=(run+=l)/4,P=(q,y,o=0)=>[q?U+nx*o:x+nx*o,y,q?V+nz*o:z+nz*o]
  let band=(y0,y1,t0,t1,o=0)=>quad_([P(0,y0,o),P(1,y0,o),P(1,y1,o),P(0,y1,o)],m,[t0,t0,t1,t1],[[s0,y0/4],[s1,y0/4],[s1,y1/4],[s0,y1/4]])
  band(BOTTOM,SEA+.5,DAMP,DAMP);band(SEA+.5,TOP,WET,DRY)
  quad_([P(0,SEA,0),P(1,SEA,0),P(1,TOP,0),P(0,TOP,0)],[-nx,0,-nz],[WET,WET,DRY,DRY],[[s0,0],[s1,0],[s1,.5],[s0,.5]]) // its back, which shows where the quay meets the sand
  let lip=Math.min(.45,w/3) // a kerb along the edge, a hand high
  band(TOP-.25,TOP+.2,PALE,PALE,.05)
  quad_([P(0,TOP+.2,.05),P(1,TOP+.2,.05),P(1,TOP+.2,-lip),P(0,TOP+.2,-lip)],[0,1,0],[PALE,PALE,PALE,PALE],[[s0,0],[s1,0],[s1,.12],[s0,.12]])
  quad_([P(0,TOP,-lip),P(1,TOP,-lip),P(1,TOP+.2,-lip),P(0,TOP+.2,-lip)],[-nx,0,-nz],[DRY,DRY,PALE,PALE],[[s0,0],[s1,0],[s1,.05],[s0,.05]])
  solid(x,z,U,V,.2,false);onfoot.edge.push([x,z,U,V,.21])
  let turn=Math.atan2(nz,-nx)
  if(rock)for(let t=.5;t<l;t+=CITY.small?2.6:1.8)for(let j=0;j<4;j++){let k=hash(x+t*3,z+j),h=hash(z+t,x+j*5),d=j*1.7-.2+1.2*k,s=1.6+1.7*h,X=x+dx*(t+k)+nx*d,Z=z+dz*(t+k)+nz*d
   if(!onQuay(X,Z))rocks.push([X,TOP-.3-(TOP-SEA+.7)*clamp(d/6,0,1),Z,k*7,s,s*.75,s*.9,C3(0xcfc6b4).multiplyScalar(.75+.45*h),h*.7])}
  else if(l>9){
   for(let i=0,k=Math.round(l/9);i<k;i++){let t=(i+.5)/k*l;tyres.push([x+dx*t+nx*.22,TOP-.85,z+dz*t+nz*.22,Math.atan2(-nz,nx),1])}
   for(let i=0,k=Math.max(1,Math.round(l/16));i<k;i++){let t=(i+.5)/k*l,X=x+dx*t-nx*.9,Z=z+dz*t-nz*.9;if(w<3)continue;bollards.push([X,TOP,Z,0,1]);solid(X,Z,X,Z,.22,false)}}}
 let g=new T.BufferGeometry();for(let [k,v,m] of [['position',p,3],['normal',n,3],['color',c,3],['uv',u,2]])g.setAttribute(k,list(v,m))
 still(new T.Mesh(g,new T.MeshStandardMaterial({map:paved,vertexColors:true,roughness:.93,envMapIntensity:.4})),2400)
 scatter(new T.IcosahedronGeometry(.5,1),new T.MeshStandardMaterial({map:paved,roughness:.95,envMapIntensity:.4}),rocks,1.6)
 {let g=new T.TorusGeometry(.4,.16,7,12);g.rotateY(PI/2);scatter(g,new T.MeshStandardMaterial({color:0x17181a,roughness:.95,envMapIntensity:.3}),tyres,.6)}
 scatter(merged([['c',.2,.17,.5,0,.25,0,0x3a3426],['c',.27,.27,.14,0,.52,0,0x3a3426]]),boatMat,bollards,.7)}

// ---------------------------------------------------------------- pontoons, and yachts and motor boats along them
{
 let lines=pontoons.flatMap(l=>l.slice(1).map((q,i)=>[...l[i],...q])),length=([x,z,u,v])=>hypot(u-x,v-z),planks=[],yachts=[],motor=[],deck=SEA+.5
 let wood=picture(128,128,g=>{for(let i=0;i<8;i++){let k=.85+.3*hash(i,3);g.fillStyle=`rgb(${168*k},${152*k},${128*k})`;g.fillRect(0,i*16,128,15);g.fillStyle='#4d4336';g.fillRect(0,i*16+15,128,1)}},true)
 for(let q of lines){let [x,z,u,v]=q,l=length(q);planks.push([(x+u)/2,deck-.25,(z+v)/2,Math.atan2(u-x,v-z),l>30?2.2:1,.5,l+.3])}
 scatter(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({map:wood,roughness:.9,envMapIntensity:.4}),planks,1.4)
 let off=(X,Z,own)=>lines.every(q=>{if(q===own)return true;let [x,z,u,v]=q,l=length(q),t=clamp(((X-x)*(u-x)+(Z-z)*(v-z))/l/l,0,1);return hypot(X-x-(u-x)*t,Z-z-(v-z)*t)>1.7}),taken=[]
 for(let q of lines){
  let [x,z,u,v]=q,L=length(q);if(L<34)continue
  let dx=(u-x)/L,dz=(v-z)/L
  for(let side of [-1,1])for(let t=3;t<L-1;t+=.9){
   let k=hash(x+t,z+side),l=7.5+4.5*hash(z+t,x-side),nx=-dz*side,nz=dx*side,at=d=>[x+dx*t+nx*d,z+dz*t+nz*d],m=at(1.5+l/2)
   if(![1.6,1.5+l/2,1.5+l].every(d=>{let p=at(d);return off(...p,q)&&!onQuay(...p)})||taken.some(o=>hypot(o[0]-m[0],o[1]-m[1])<4.2))continue
   taken.push(m);if(k<.1)continue
   (k<.5?yachts:motor).push([m[0],SEA,m[1],Math.atan2(nx,nz)+(hash(t,z)<.6?0:PI),l,l,l,[0xffffff,0xffffff,0xf3efe4,0xdfe6ea,0x8fa9c0][Math.floor(hash(z,x+t)*5)],(k-.3)*.02])}}
 let rig=merged([[.13,.045,.3,0,.115,-.03,0xf0efea],[.134,.018,.2,0,.118,0,0x1d272e],['c',.0085,.006,1.18,0,.68,.08,0xc9ced1],[.012,.012,.4,0,.24,-.13,0xc9ced1],[.035,.04,.38,0,.265,-.13,0x2d4a72],[.17,.006,.006,0,.85,.08,0xc9ced1],[.004,1.14,.004,0,.66,.27,0x9aa1a5,-.325],[.004,1.18,.004,0,.66,-.2,0x9aa1a5,.42]])
 let cabin=merged([[.2,.1,.46,0,.15,.0,0xf4f4f0],[.206,.035,.4,0,.165,.02,0x141c22],[.17,.07,.22,0,.235,-.06,0xf4f4f0],[.176,.03,.2,0,.245,-.05,0x141c22],[.15,.012,.2,0,.3,-.08,0xf4f4f0]])
 let top=q=>[...q.slice(0,7),0xffffff,q[8]]
 scatter(hull(.29,.15,.03),boatMat,yachts,1.3);scatter(rig,boatMat,yachts.map(top),1.3)
 scatter(hull(.32,.17,.05,.92),boatMat,motor,1.2);scatter(cabin,boatMat,motor.map(top),1.2)
 CITY.houtHarbour.count=[yachts.length,motor.length]}

// ---------------------------------------------------------------- fishing boats, along the inner sides of the piers and quays
{
 let boats=[],work=merged([[.18,.13,.2,0,.17,.14,0xf1efe8],[.186,.035,.17,0,.205,.15,0x182026],[.14,.05,.12,0,.26,.12,0xf1efe8],['c',.007,.005,.42,0,.42,.1,0xd8d4c6],['c',.02,.024,.1,.03,.31,.08,0x23282b],[.2,.012,.012,0,.3,-.36,0xd9a627],[.012,.2,.012,-.095,.2,-.36,0xd9a627],[.012,.2,.012,.095,.2,-.36,0xd9a627],[.12,.05,.12,0,.12,-.12,0x6b4a35],[.09,.06,.08,.02,.12,-.26,0xc77b2c],['c',.006,.005,.36,0,.24,-.06,0xd9a627,1]])
 const PAINT_=[0xc8472e,0xd9592f,0xb83a2a,0x2f6fa0,0x3f86ad,0xe9e4d8,0xe9e4d8,0x3f7a58,0xe0b040]
 for(let [x,z,u,v,a,b,w,rock] of edge){
  let L=hypot(u-x,v-z),nx=a/10,nz=b/10,dx=(u-x)/L,dz=(v-z)/L;if(rock||L<24||nx>.5&&x>-3300&&z<14900)continue // nobody moors on the side of the open bay
  for(let t=2,i=0;t<L-8;i++){
   let k=hash(x+i*7,z),l=10+8*hash(z+i*5,x),deep=l*.14+.7;if(t+l>L)break
   for(let r=0;r<(k>.72?2:k<.2?0:1);r++){let d=deep+r*(l*.27+.6),m=[x+dx*(t+l/2)+nx*d,z+dz*(t+l/2)+nz*d]
    if([-.5,0,.5].some(e=>onQuay(m[0]+dx*l*e+nx*.5,m[1]+dz*l*e+nz*.5))||boats.some(o=>hypot(o[0]-m[0],o[2]-m[1])<(o[4]+l)*.36)||pontoons.flat().some(o=>hypot(o[0]-m[0],o[1]-m[1])<l*.6))continue
    boats.push([m[0],SEA+l*.012,m[1],Math.atan2(dx,dz)+(hash(i,x)<.35?PI:0),l,l,l,PAINT_[Math.floor(hash(m[0],m[1])*PAINT_.length)]])}
   t+=l+1.5}}
 scatter(hull(.27,.2,.08,.8,0xffffff,0x7c2f26),boatMat,boats,2);scatter(work,boatMat,boats.map(q=>q.slice(0,7)),2)
 CITY.houtHarbour.count.push(boats.length)}

// ---------------------------------------------------------------- what the squares hold there
let dry=null // a spot on the level part of the quays, for buildings whose own corners stand over the edge
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='houtbay'||i<-8||i>-7||j<29||j>30)return
 if(!dry)for(let [x,z,,,a,b,w] of edge)if(w>20){let p=[x-a*1.8,z-b*1.8];if(Math.abs(gnd(...p)-level)<.02){dry=p;break}}
 for(let k of ['trees','lamps','cars','things','walls'])if(data[k])data[k]=data[k].filter(r=>!(onQuay(r[0],r[1])&&(k==='trees'||gnd(r[0],r[1])<level-.3)))
 if(dry)for(let b of data.B)if(b[2].some(q=>onQuay(...q))){b.front={...b.front,foot:[dry]};if(!b[5]||b[5]==='yes'||b[5]==='house')b[5]='industrial'}})
}
