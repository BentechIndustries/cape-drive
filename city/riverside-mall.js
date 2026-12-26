'use strict' // keeps the names of the functions below out of the game's own
// Riverside Mall in Rondebosch, by hand: the corner of folded blue glass at Belmont Road, the white bands of the north block, the
// tower with the names of the shops, the terrace along Main Road with its two flights of steps, the white roof edge on
// columns, and at the back on Rosendale Road the ramp and the car park, which one can drive into.
// The outline is that of the map. Roofs were traced from aerial pictures, fronts, heights and colours read by eye off Street
// View of October 2024 to September 2026. The pictures were only looked at. Names are plain lettering, never the shops' own.
//
// Heights are metres above the sea here, not above the street, because Main Road climbs two metres along the mall and
// Rosendale Road falls away behind it. Corners seen in two pictures were measured from both, so most of them are right to
// a few centimetres. Uses CITY.mason (city/landmarks.js). The land is in city/rondebosch-ground.js.
// Applied when the square arrives.
{
const M=CITY.mason,{grid,face,box_,strip,flat,around,turned,hip,bar,words,level}=M,UP=[0,1,0],DOWN=[0,-1,0],{hypot,min,max,round,ceil}=Math
const WHITE=0xf0efeb,SHADE=0xd9d7d0,CREAM=0xe2dccf,CHARCOAL=0x3a3d41,SLATE=0x44494b,TILE=0x4a3a31,PANE=0x0b0e10,FRAME=0x24272a,STEP=0x96989a,RISER=0x7c8083,STEEL=0x9ea3a6,ROOF=0xe4e3df
const TERRACE=9.8,EDGE=14.2,YARD=9.3 // the floor of the terrace, the crease of the white edge above it, the deck over the car park

// ---------------------------------------------------------------- a front from p to q: u metres along it, o metres out from it
// side 1: the building is on the left of somebody who walks from p to q, -1: on the right
function front(p,q,side=1){
 let l=hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/l,dz=(q[1]-p[1])/l,nx=-dz*side,nz=dx*side,f=grid(...p,-dx*side,-dz*side),at=(u,o=0)=>f.at(-side*u,-o)
 return {l,nx,nz,f,at,out:[nx,0,nz],
  P:(u,o,y)=>{let [x,z]=at(u,o);return [x,y,z]},
  wall:(u0,u1,y0,y1,colour,{o=0,kind='shell',type=8,win,seed=.3}={})=>strip(kind,...at((u0+u1)/2,o),u1-u0,nx,nz,y0,y1,colour,type,win,seed),
  // dark panes between bars. inside: the share of them with something lit behind it. The quarter at the end makes them mirror the trees across the road, not the sky
  glass:(u0,u1,y0,y1,nw,nh,{o=0,kind='shell',colour=PANE,frame=222,bar=.03,inside}={})=>{
   let [x,z]=at((u0+u1)/2,o),w=u1-u0,seed=(Math.abs(u0)*.37+y0*.13)%1,s=store(kind,x,z)
   if(inside)panel(s,x,z,y0,y1,w,nx,nz,C3(FRAME),[nw,nh,bar,inside],[19,seed,0,.25],y1-y0);else panel(s,x,z,y0,y1,w,nx,nz,C3(colour),[w/nw,bar,bar*.8,0],[22,seed,frame,.25],(y1-y0)/nh)},
  rail:(u0,u1,y0,y1,colour,o=0,type=17)=>{for(let s of [1,-1])strip('rail',...at((u0+u1)/2,o),u1-u0,nx*s,nz*s,y0,y1,colour,type)},
  slab:(u0,u1,o0,o1,y0,y1,colour,kind='trim',type=8)=>box_(kind,f,-side*(u0+u1)/2,-(o0+o1)/2,y0,u1-u0,y1-y0,o1-o0,colour,type),
  floor:(u0,u1,o0,o1,y,colour,way=UP,kind='shell')=>face(kind,[[u0,o0],[u1,o0],[u1,o1],[u0,o1]].map(([u,o])=>[at(u,o)[0],y,at(u,o)[1]]),way,colour),
  text:(text,u,y,w,h,colour,back,o=0)=>words(text,{...f,at:(a,b)=>f.at(a,b-o)},-side*u,y,w,h,colour,back)}}
// a level or a slope for feet and wheels between two places, w wide. fill: whoever is there stands on it, whatever is below
function carry([x,z],[u,v],y0,y1,w,fill=true){
 let l=hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,r=w/2+2
 deckCells.add(min(x,u)-r,min(z,v)-r,max(x,u)+r,max(z,v)+r,{x,z,u,v,dx,dz,l,w,y0,y1,h0:9,h1:9,n:-1,name:'',fill,a:0,b:0,ax:dz,az:-dx,bx:dz,bz:-dx})}
// steps up from the line o0 in front of a front to the line o1, from height y0 to y1
function flight(W,u0,u1,o0,o1,y0,y1,n,open=false){
 let d=(o1-o0)/n,h=(y1-y0)/n
 for(let i=0;i<n;i++){let o=o0+i*d,y=y0+(i+1)*h;W.floor(u0,u1,o,o+d,y,i%2?STEP:0xa2a4a5);W.wall(u0,u1,y-h-(i?0:.5),y,RISER,{o})
  if(open)for(let [u,k] of [[u0,-1],[u1,1]])face('shell',[W.P(u,o,y0-.5),W.P(u,o+d,y0-.5),W.P(u,o+d,y),W.P(u,o,y)],[W.nz*k,0,-W.nx*k],RISER)}}
const block_=(x,z,u,v,r=.15)=>furniture.push([x,z,u,v,r,false])
// a polygon made d smaller all round
function inset(p,d){
 let n=p.length,s=p.reduce((a,[x,z],i)=>{let [u,v]=p[(i+1)%n];return a+x*v-u*z},0)>0?1:-1
 let line=p.map(([x,z],i)=>{let [u,v]=p[(i+1)%n],l=hypot(u-x,v-z),nx=-(v-z)/l*s,nz=(u-x)/l*s;return [x+nx*d,z+nz*d,(u-x)/l,(v-z)/l]})
 return p.map((_,i)=>{let [x,z,a,b]=line[(i+n-1)%n],[u,v,c,e]=line[i],t=((u-x)*e-(v-z)*c)/(a*e-b*c);return [x+a*t,z+b*t]})}
// what lies between an outline and a smaller one, at one height
const rim=(p,q,y,way,colour)=>p.forEach((a,i)=>{let j=(i+1)%p.length;face('shell',[a,p[j],q[j],q[i]].map(([x,z])=>[x,y,z]),way,colour)})
// the part of a polygon on one side of a line of constant x (k 0) or z (k 1)
const cut=(p,k,at,way)=>{let out=[];p.forEach((a,i)=>{let b=p[(i+1)%p.length],s=(a[k]-at)*way,t=(b[k]-at)*way;if(s>=0)out.push(a);if(s*t<0)out.push(a.map((v,j)=>v+(b[j]-v)*s/(s-t)))});return out}

// ---------------------------------------------------------------- where things are
const A=[7866.1,5059.8],B=[7858.7,5066],C=[7858.5,5103.5],D=[7860.6,5106.4],E_=[7900,5108.3],F=[7902.3,5106.8],G=[7904,5064.4],H=[7901.3,5061.2]
const NORTH=[[7866.8,5059.83],H,G,F,E_,D,C,[7858.67,5070.74],[7861.6,5070.74],[7866.8,5062.2]] // the block of three storeys, but for its corner of blue glass
const N=front(A,H,-1),W=front(B,C),V=front(A,B),R=front(G,F,-1) // to Belmont Road, to Main Road, the corner cut off between them, to the river
const E=front([7853.4,5110.9],[7829.2,5164.3]) // the edge of the roof over the terrace, along Main Road
const PORCH=front([7832.1,5164.75],[7830.62,5168.45]),SIDE=front([7830.62,5168.45],[7833.6,5169.64]) // the porch with the cash machines, with steps from Main Road and from Rosendale Road
const HALL=[[7860,5112],[7903.6,5112],[7903.6,5165.6],[7860,5165.6]]
const K=inset(NORTH,1.3)

// a name on a board, from the sheet with the names of all shops
const names={'Spur':['#1d2a63','#e8452f'],'F45':['#f1f0ec','#27348b'],'Van Schaik':['#1d1f20','#ffffff'],'Tree of Life':['#dcdfd9','#3c4a3a'],'Pick n Pay Clothing':['#f1f0ec','#b3202a'],'Nibbly Nuts':['#e3e0d2','#5a4c3a'],"Ben's Bubble Tea":['#ddd6c4','#2b2a28'],'Petshop Science':['#1b1d1f','#ffffff'],'LiquorShop':['#f1f0ec','#26282b'],'Steers':['#3b2150','#ffffff'],'Debonairs Pizza':['#1b1c1e','#ffffff'],'Clicks':['#24356e','#ffffff'],'Crazy Store':['#f2c21f','#20306e'],'Postnet':['#c4252c','#ffffff'],'FNB':['#1a8a93','#ffffff'],'The Dairy Den':['#26282b','#ffffff'],'Checkers':['#2b2d2f','#4fc1c0'],'Starbucks':['#17191a','#e6dcc0']}
CITY.shopNames=[...new Set([...(CITY.shopNames||[]),...Object.keys(names)])]
CITY.signColours??={};for(let k in names)CITY.signColours[k]??=names[k]
function board(W,u,y,w,h,name,o=0){
 let back=parseInt(CITY.signColours[name][0].slice(1),16),[x,z]=W.at(u,o+.09);W.slab(u-w/2,u+w/2,o,o+.07,y-h/2,y+h/2,back)
 shopSign(x,y,z,w*.98,min(h*.92,w*.98*38/(name.length*20+16)),W.nx,W.nz,signOf(name))}
// letters that run up a wall
function upright(W,u,y,w,h,text,colour,o){
 let had=plaques.children.length;words(text,{...W.f,at:()=>W.at(u,o+.14)},0,y,w,h,colour);let t=plaques.children[had];if(t){t.rotation.order='YXZ';t.rotation.z=Math.PI/2}}
// a metal screen with rows of slots
function screen(W,u0,u1,y0,y1,o){
 let c=document.createElement('canvas'),g=c.getContext('2d');c.width=128;c.height=64;g.fillStyle='#66727c';g.fillRect(0,0,128,64);g.fillStyle='#15191d'
 for(let [x,y,w] of [[4,6,52],[68,6,40],[116,6,12],[0,6,1],[20,38,30],[60,38,52],[120,38,8],[0,38,10]])g.fillRect(x,y,w,17)
 let t=CITY.drawnOnce(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set((u1-u0)/1.5,(y1-y0)/.7);t.anisotropy=8
 let q=new T.Mesh(new T.PlaneGeometry(u1-u0,y1-y0),new T.MeshStandardMaterial({map:t,roughness:.6})),[x,z]=W.at((u0+u1)/2,o+.03);q.position.set(x,(y0+y1)/2,z);q.rotation.y=Math.atan2(W.nx,W.nz);q.userData.still=true;plaques.add(q)
 W.slab(u0,u1,o-.08,o,y0,y1,0x5a656e,'shell')}
// a handrail: a bar on posts along a line of places at height
function handrail(line,h=.95,colour=0x1f2224,gap=1.6,w=.05){
 line.slice(1).forEach((b,i)=>{let a=line[i],l=hypot(b[0]-a[0],b[2]-a[2]),n=max(1,round(l/gap)),Q=t=>a.map((v,j)=>v+(b[j]-v)*t);bar([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],w,colour);bar([a[0],a[1]+h*.52,a[2]],[b[0],b[1]+h*.52,b[2]],w*.6,colour)
  for(let k=i?1:0;k<=n;k++){let [x,y,z]=Q(k/n);bar([x,y,z],[x,y+h,z],w*.9,colour)}})}

// ================================================================ the north block
function north(){
 let ring=(y0,y1)=>around(NORTH,(x,z,l,nx,nz)=>strip('shell',x,z,l,nx,nz,y0,y1,WHITE))
 for(let [y0,y1] of [[12.9,14.5],[16.55,18.3]]){ring(y0,y1);rim(NORTH,K,y0,DOWN,CREAM);rim(NORTH,K,y1,UP,WHITE)}
 // dark glass between the white bands, with a white pillar here and there
 let light=(S,u0,u1,y0,y1)=>{S.glass(u0,u1,y0,y1,round((u1-u0)/1.45),1,{o:-1.3,colour:0x121c27});for(let n=round((u1-u0)/7),i=1;i<n;i++)S.slab(u0+(u1-u0)*i/n-.25,u0+(u1-u0)*i/n+.25,-1.32,-1.18,y0,y1,WHITE)}
 for(let [S,a,b] of [[N,1.3,34],[R,1.3,41.5]])for(let [y0,y1] of [[10.9,12.9],[14.5,16.55]])light(S,a,b,y0,y1)
 light(W,4.75,36.8,14.5,16.55);{let S=front(E_,D);S.glass(1,38,14.5,16.55,26,1,{o:-1.3})}
 for(let [p,q] of [[C,D],[E_,F],[G,H]]){let S=front(...(p===G?[p,q,1]:p===C?[p,q,1]:[q,p,1]));S.glass(.6,S.l-.6,14.5,16.55,p===C?2:1,1,{o:-1.25,colour:0x121c27})}
 // the roof, with the sunken yard for the machines
 let y=18.1,[x0,x1,z0,z1]=[7872,7889,5076.5,5089.5],roof=p=>flat(p,y,0xc9c8c3)
 roof(cut(K,0,x0,-1));roof(cut(K,0,x1,1));{let mid=cut(cut(K,0,x0,1),0,x1,-1);roof(cut(mid,1,z0,-1));roof(cut(mid,1,z1,1))}
 flat([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],16,0x8c8b87);for(let [p,q] of [[[x0,z0],[x1,z0]],[[x1,z0],[x1,z1]],[[x1,z1],[x0,z1]],[[x0,z1],[x0,z0]]])front(p,q,-1).wall(0,hypot(q[0]-p[0],q[1]-p[1]),16,y+.35,SHADE)
 let top=grid(x0,z0,1,0);for(let [a,b,w,d,h] of [[3,3,3,2.4,1.9],[7.4,3,3,2.4,1.9],[12.5,3.4,4,3,2.3],[4,9,4.4,2.6,1.6],[11.5,9.2,5,2.8,2]]){box_('shell',top,a,b,16,w,h,d,0xb7babb);turned('trim',...top.at(a,b),[[.6,16+h],[.6,16.2+h],[.01,16.21+h]],12,0x55595c)}
 for(let [a,b,w,d] of [[-7,18,2.6,1.6],[21,20,3,1.6],[8,-9,2.4,1.4]])box_('trim',top,a,b,y,w,1.1,d,0xc4c6c5)

 // ---- to Belmont Road: shops between white columns, under a screen of pierced metal
 let g=5.7,head=9.7
 N.slab(1.2,14.1,-1.3,0,9.7,10.9,WHITE,'shell')
 N.glass(1.4,9.2,g+.9,head,6,2,{o:-.75});N.wall(1.4,9.2,g,g+.92,CHARCOAL,{o:-.74});board(N,6.4,9.2,4.6,.62,'Debonairs Pizza',-.7);N.slab(1.4,3.3,-.25,0,g,7.65,SLATE,'shell');block_(...N.at(1.4,-.12),...N.at(3.3,-.12),.14)
 for(let [a,b] of [[9.2,9.85],[13.5,14.1],[22.2,22.7],[25.4,26],[30,30.6],[34.6,35.2]])N.slab(a,b,-.7,-.02,g,head,WHITE,'shell')
 N.wall(9.85,13.5,g,head,0x55286f,{o:-.2});for(let u of [11.07,12.28])N.slab(u-.03,u+.03,-.2,-.17,g,head,0x3b1a50);N.slab(9.85,13.5,-.2,-.17,8.7,8.76,0x3b1a50);N.text('STEERS',11.7,7.75,2.1,.55,'#f4f2ee',null,-.18)
 N.wall(14.1,18.5,g,head,0x1b1d1f,{o:-.2});board(N,16.2,9.15,3.6,.55,'Petshop Science',-.19);N.slab(16.2,17.9,-.2,-.15,6.7,8.7,0xe9e8e4);N.slab(16.3,17.8,-.15,-.13,6.8,8.6,0x232527)
 N.glass(18.5,22.2,g,head,3,2,{o:-.35});N.glass(22.7,25.4,g,head,3,2,{o:-.9,inside:.7});N.wall(26,30,g,head,0x1f58b2,{o:-.2});board(N,28,8.9,3.5,.72,'Crazy Store',-.18);N.slab(26,30,-.2,-.15,g,6.9,0x17448c)
 N.wall(30.6,34.6,g,head,0x83878a,{o:-.3,type:6})
 N.slab(14.1,35.2,-.9,0,9.6,9.95,WHITE,'shell');screen(N,14.1,35.1,9.95,15.2,1);for(let u of [14.4,18.4,22.4,26.4,30.4,34.8])for(let y of [10.6,14.4])N.slab(u-.06,u+.06,-1.2,.95,y,y+.12,0x3b4147)
 N.text('Checkers',22.8,13.4,7.4,1.75,'#35c0bd',null,.95)
 // a corner of the front that the map cuts off, and the wall to the river: plain, with a strip of windows and louvres
 for(let S of [front(H,G,-1),R]){S.wall(0,S.l,4,10.9,SHADE);S.wall(0,S.l,10.9,12.9,FRAME,{o:-1.32})}
 for(let u=3;u<40;u+=6.2)R.wall(u,u+2.6,7.6,9.6,0x6d7174,{o:.03,type:6})
 rim(NORTH,K,10.9,UP,WHITE)
 {let S=front(E_,F,-1);S.wall(0,S.l,4,12.9,SHADE)}

 // ---- to Main Road: a wall of black glass two metres back under the white bands, and one short band of its own at the corner
 let o=-1.93;W.wall(4.7,21.95,5.8,7.1,CHARCOAL,{o:o+.03});for(let [y0,y1] of [[7.1,9.48],[9.48,10.88],[10.88,12.9]])W.glass(4.7,21.95,y0,y1,13,1,{o,frame:333,bar:.028,colour:0x080a0b})
 W.floor(4.7,22,o-.05,-1.2,12.9,CREAM,DOWN);W.slab(4.75,8.5,o,-1.25,9.45,10.75,WHITE,'shell')
}

// ================================================================ the corner: blue glass folded like stairs in a frame of dark concrete
const FOLDS=[[7866.4,5059.95],[7864.5,5060.56],[7864.19,5061.7],[7863.27,5061.75],[7862.88,5062.81],[7862,5062.9],[7861.72,5064.01],[7860.75,5064.08],[7860.45,5070]]
const SHOP=front([7861.42,5064.55],[7861.4,5070.7]),DOORS=front([7867,5060.6],[7861.42,5064.55]),STAIR=front([7865.8,5059.95],[7861.1,5061.4]) // under it
function corner(){
 let y0=9.55,y1=18.45,sill=19.62,top=20.22
 FOLDS.slice(1).forEach((q,i)=>{let S=front(FOLDS[i],q);S.glass(0,S.l,y0,y1,max(1,round(S.l/1.7)),3,{colour:i%2?0x0d2550:0x07122e,frame:112,bar:.022})
  S.wall(0,S.l,y1,sill,0x2b2e32);for(let k=0;k<5;k++)S.slab(.03,S.l-.03,0,.05,y1+.1+k*.23,y1+.21+k*.23,0x15171a)})
 ceiling([...FOLDS,[7861.5,5070.7],[7861.42,5064.55],[7867,5060.6]],y0,WHITE)
 // the frame: a leg at each end and a slab that juts out over the glass
 let slab=[[7866.1,5058.8],[7859.4,5065],[7859.1,5070.72],[7861.7,5070.72],[7867.5,5060.5]]
 flat(slab,top,0x63676b);ceiling(slab,sill,0xb5a797);around(slab,(x,z,l,nx,nz)=>{let back=nx>.3||nz>.6;strip('shell',x,z,l,nx,nz,back?18:sill,top,back?SLATE:0x55595d)})
 V.slab(-.68,-.16,-1.3,.74,5.6,sill,CHARCOAL,'shell');W.slab(3.95,4.7,-3,-.42,9.45,sill,CHARCOAL,'shell');W.slab(4.12,4.76,-3,-1.42,5.8,9.5,CHARCOAL,'shell')
 let L=front([7864.43,5059.46],[7860.02,5063.6]);L.text('RIVERSIDE MALL',2.75,13,6,.78,'#f6f6f3');L.slab(-.3,5.8,-.04,0,12.58,12.62,0x9aa0a6)
 // under it a shop to Main Road, and the doors behind a landing with a low wall
 let f=7.05;SHOP.wall(0,SHOP.l,5.6,7.3,CHARCOAL);SHOP.glass(0,SHOP.l,7.3,y0,4,1);DOORS.wall(0,DOORS.l,5.6,f,CHARCOAL);DOORS.glass(0,DOORS.l,f,y0,5,1,{inside:.4})
 DOORS.slab(0,DOORS.l,0,.09,9,9.13,STEEL);for(let u of [1.37,2.74,4.1,5.47])DOORS.slab(u-.04,u+.04,0,.09,f,9.13,STEEL);for(let u of [3.3,3.54])DOORS.slab(u-.02,u+.02,.09,.15,f+.8,f+1.5,0xd5d7d8)
 face('shell',[STAIR.at(-.3,-.62),STAIR.at(STAIR.l,-.62),[7860.8,5061.9],[7861.1,5065.3],[7861.42,5064.6],[7867,5060.6]].map(([x,z])=>[x,f,z]),UP,0x8f8c86)
 flight(STAIR,-.3,STAIR.l,0,-.62,6.6,f,3)
 let low=[[7861.1,5061.4],[7860.72,5061.82],[7861.12,5065.3]];low.slice(1).forEach((q,i)=>{let S=front(low[i],q);S.slab(-.05,S.l+.05,-.2,0,5.7,7.3,SLATE,'shell');block_(...S.at(0,-.1),...S.at(S.l,-.1),.12)})
 handrail([[7861.2,7.3,5061.55],[7860.85,7.3,5061.9],[7861.2,7.3,5065.2]],.4,0xcfd1d1,1.6);handrail([STAIR.P(1.9,.05,6.6),STAIR.P(1.9,-.65,f)],.92,0xcfd1d1,1.2)
 block_(...V.at(-.42,.6),...V.at(-.42,-.9),.26);block_(...W.at(4.44,-1.6),...W.at(4.44,-2.8),.32)
}

// ================================================================ the tower with the names
function tower(){
 let u0=21.93,u1=27.3,top=20.15,g=5.9,o=.12
 W.slab(u0,22.64,-2.4,.3,g,top,0x5c5b56,'shell');W.slab(22.64,27.68,-2.4,.3,19.42,top,0x5c5b56,'shell');W.wall(22.64,u1,g,19.42,TILE,{o,type:20});W.slab(u1,u1+.05,-.1,o+.02,g,19.42,0xc9cac8)
 {let S=front(W.at(u1+.03,o),W.at(u1+.03,-2.4));S.wall(0,S.l,g,19.42,0x514a44)}
 W.text('Checkers',24.93,18.72,4.3,.98,'#35c0bd',null,o+.06)
 for(let [name,u,y,w,h] of [['Spur',25.02,17.69,4.08,1],['Clicks',24.97,16.1,4.29,.95],['F45',24.96,14.76,3.22,.7],['FNB',24.98,13.35,3.86,1.06],['Steers',24.95,11.68,3.9,.6],['Debonairs Pizza',24.97,10.58,4,.62],['Van Schaik',23.88,9.67,1.72,.56],['Tree of Life',26.08,9.67,1.73,.54],['Pick n Pay Clothing',23.85,8.87,1.75,.62],['Postnet',26.11,8.85,1.77,.62],['Nibbly Nuts',26.11,8.05,1.78,.58]])board(W,u,y,w,h,name,o)
 block_(...W.at(u0+.3,-.2),...W.at(u1-.2,-.2),.46)}

// ================================================================ the terrace along Main Road
const WALL=-.75,LAND=8.3 // the dark wall stands a little behind the edge of the roof. The landing on the first steps
const T1=front([7858.3,5093.4],[7855.65,5104.15]),CHEEK=front([7855.4,5109.6],E.at(1.4,WALL)) // the wall of the terrace before the north block, and the one that slopes with the steps to the right
const LEFT=front([7855.85,5106.98],[7858,5106.98]),RIGHT=front(CHEEK.at(.05,-.2),CHEEK.at(.05,-2.5),-1) // the feet of the flights that go on from the landing
const PAR=u=>10.55-.5*max(0,min(1,(u-4)/20)) // the top of the wall falls towards the second steps
function terrace(){
 let low=5.9,band=1.02,FLOOR=0x8d8a84,HAND=0x6f7478
 // a wall with a thicker upper part, along a line of [u, height of its top]
 let wall=(S,line,o)=>{let back=[...line].reverse();plate(S,[...line,...back.map(([u,y])=>[u,y-band])],o,SLATE,line,.24);plate(S,[...line.map(([u,y])=>[u,y-band+.05]),[line.at(-1)[0],low],[line[0][0],low]],o-.05,0x3b3f3c)}
 let hand=(S,line,o,h=.28)=>handrail(line.map(([u,y])=>S.P(u,o,y)),h,HAND,2.1,.05)
 // before the north block, with an opening for bins under it
 {let l=T1.l,line=[[0,10.55],[l,10.55]];plate(T1,[[0,9.5],...line,[l,9.5]],0,SLATE,line);T1.slab(0,.45,-.3,-.04,low,9.55,0x3b3f3c,'shell');T1.wall(4.6,l,low,9.55,0x3b3f3c,{o:-.05})
  T1.wall(.4,4.6,low,9.5,0x2a2e2b,{o:-1.6});T1.floor(.4,4.6,-1.6,-.05,9.5,0x55584f,DOWN);{let S=front(T1.at(4.6,-.05),T1.at(4.6,-1.6));S.wall(0,S.l,low,9.5,0x343835)}for(let u of [1.4,3.4])T1.slab(u-.8,u+.8,-1.6,-1.54,7,9.1,0x363b38)
  hand(T1,[[.1,10.55],[l,10.55]],-.12)}
 W.glass(27.4,38.2,TERRACE,12.95,8,1,{o:-4.7,inside:.25});board(W,35.2,12.6,2.4,.42,'Starbucks',-4.65);W.floor(27.3,38.2,-4.75,-1.2,12.95,CREAM,DOWN)
 // the first steps: six, a landing, and from there nine to each side
 for(let i=0,left=[5105.29,5105.71,5106.11,5106.51,5106.74,5106.98];i<6;i++){
  let x=7853.94+i*.322,z=5106.53+i*.09,y=7.36+(i+1)*.157,c=i%2?STEP:0xa2a4a5,S=front([x,z],[x,5109.65]),Q=front([7855.62,left[i]],[x,z])
  face('shell',[[x,y,z],[x,y,5109.65],[7855.62,y,5109.65],[7855.62,y,left[i]]],UP,c);S.wall(0,S.l,y-.157-(i?0:.5),y,RISER);Q.wall(0,Q.l,y-.157-(i?0:.5),y,RISER)}
 flat([[7855.55,5106.98],[7855.55,5109.6],RIGHT.at(0,.02),RIGHT.at(RIGHT.l,.02),[7858,5109.9],[7858,5106.98]],LAND,0x9d9a92,8)
 flight(LEFT,0,LEFT.l,0,-2.7,LAND,TERRACE,9);flight(RIGHT,0,RIGHT.l,0,-2.7,LAND,TERRACE,9)
 // the walls that slope with the steps, the bench of dark granite beside the right one, and the wall behind the landing
 {let S=front([7855.65,5104.15],[7855.52,5106.98]),line=[[0,10.55],[S.l,9.06]];plate(S,[[0,9.5],...line,[S.l,8.05]],0,SLATE,line);plate(S,[[0,low],[0,9.55],[S.l,8.1],[S.l,low]],-.05,0x3b3f3c,[[S.l,9.06],[S.l,low]]);hand(S,line,-.12,.3)
  let Q=CHEEK,l=Q.l,m=l-.4,run=[[0,9.06],[m,10.55],[l,10.55]];plate(Q,[...run,[l,9.5],[m,9.5],[0,8.02]],0,SLATE,run);plate(Q,[[0,low],[0,8.08],[m,9.55],[l,9.55],[l,low]],-.05,0x3b3f3c,[[0,low],[0,9.06]]);hand(Q,run,-.12,.3)}
 {let p=[[7853.94,5109.62],[7853.94,5110.73],[7854.72,5110.73],[7855.42,5109.62]];flat(p,8.28,0x3c4043,8);around(p,(x,z,l,nx,nz)=>strip('shell',x,z,l,nx,nz,low,8.28,0x2c3033))}
 {let S=front([7858,5104.2],[7858,5110.1]),line=[[0,10.58],[S.l,10.58]];plate(S,[[0,LAND-.2],...line,[S.l,LAND-.2]],0,0x3b3f3c,line);board(S,4.55,10.3,2.03,.56,'The Dairy Den',.01);hand(S,line,-.12);handrail([S.P(1,.12,9.3),S.P(S.l-.2,.12,9.3)],0,0x24272a,3,.045)
  let Q=front(RIGHT.at(RIGHT.l,.05),RIGHT.at(RIGHT.l,-2.75)),q=[[0,10.58],[Q.l,10.58]];plate(Q,[[0,LAND-.2],...q,[Q.l,LAND-.2]],0,0x3b3f3c,q);hand(Q,q,-.12)}
 handrail([[7854.34,7.52,5108.28],[7855.6,8.3,5108.28]],.92,0xb9bcbd,1.4);turned('shell',7861.05,5106.05,[[.27,TERRACE],[.27,13.4]],10,0x39454c);block_(7861.05,5106.05,7861.05,5106.05,.27)
 // along the road: the wall with a door in it, eight steps, and the wall again
 wall(E,[[1.4,10.55],[4,10.55],[24,10.05],[32.4,10]],WALL);hand(E,[[1.6,10.55],[4,10.55],[24,10.05],[32.3,10]],WALL-.12)
 E.wall(4.86,6.42,low,9.4,0x111416,{o:WALL+.01});E.slab(4.95,5.62,WALL+.01,WALL+.05,low,9.3,0x24282a);E.slab(6.6,7.65,WALL-.02,WALL+.05,8.93,9.27,0x7a6e6a);E.slab(6.66,7.59,WALL+.05,WALL+.06,8.98,9.22,0x8c4a40);E.slab(5.05,5.32,WALL,WALL+.03,9.78,10,0xe9e8e4);E.slab(7.05,7.25,WALL,WALL+.03,9.72,9.95,0xe3d3c2)
 wall(E,[[40,10],[45.3,9.92]],WALL);hand(E,[[40.1,10],[45.2,9.92]],WALL-.12)
 flight(E,32.4,40,WALL+.35,-2.35,8.25,TERRACE,9)
 for(let [u,y] of [[32.4,10],[40,10]]){let S=front(E.at(u,WALL+.3),E.at(u,-2.6),u<33?1:-1);for(let o of [.1,-.1])plate(S,[[0,low],[0,9.05],[2,y],[S.l,y],[S.l,low]],o,SLATE,[[0,9.05],[2,y],[S.l,y]],.02);S.slab(-.02,.02,-.12,.1,low,9.05,SLATE,'shell')}
 flat([T1.at(0,-.1),T1.at(T1.l,-.2),[7858,5104.25],[7858,5110.1],RIGHT.at(RIGHT.l,-2.7),RIGHT.at(0,-2.7),E.at(1.4,WALL-.1),E.at(32.4,WALL-.1),E.at(32.4,-2.35),E.at(40,-2.35),E.at(40,WALL-.1),E.at(45.3,WALL-.1),E.at(45.3,-1.7),E.at(56.9,-1.7),E.at(56.9,-6),E.at(4,-6),[7863.6,5113],[7863.6,5093.4]],TERRACE,FLOOR,8)
 // the shops at the back of it
 let back=-4.7,ceil_=12.95,S=front([7863.3,5107.4],E.at(4.2,back)),WOOD=0x8a5a3c
 S.glass(0,4.6,TERRACE,12.2,3,1,{inside:.3});S.wall(0,6.3,12.2,ceil_,WOOD,{type:21});S.wall(4.6,6.3,TERRACE,12.2,WOOD,{type:21});S.text('Checkers',2.4,12.24,3.9,.72,'#2fb3b0',null,.12);S.glass(6.3,S.l,TERRACE,12.25,5,1,{inside:.25});S.slab(6.3,S.l,-.05,.14,12.25,ceil_,0xddd6c4);{let [x,z]=S.at((6.3+S.l)/2,.17);shopSign(x,12.6,z,4.3,.5,S.nx,S.nz,signOf("Ben's Bubble Tea"))}
 E.glass(4.2,8.2,TERRACE,ceil_,3,2,{o:back,inside:.2});E.glass(8.2,20.5,TERRACE,12.2,9,1,{o:back,inside:.15});E.slab(8.2,20.5,back,back+.1,12.2,ceil_,0x1c1e20);board(E,14,12.58,4.4,.6,'The Dairy Den',back+.1)
 E.glass(20.5,26.6,TERRACE,ceil_,5,2,{o:back,inside:.15});E.wall(26.6,31.4,TERRACE,ceil_,0x6f4d36,{o:back+.05,type:21});for(let [u,c] of [[28.1,0xb3262b],[30.2,0xdfe0dd]]){E.slab(u-.6,u+.6,back+.05,back+.16,TERRACE,12,c);E.slab(u-.28,u+.28,back+.16,back+.2,10.75,11.3,0x2a3136)}
 E.glass(31.4,45.4,TERRACE,ceil_,16,1,{o:back,frame:211,bar:.05,colour:0x120e0c});E.glass(45.4,56.9,TERRACE,12.1,8,1,{o:back,inside:.35});E.wall(45.4,56.9,12.1,ceil_,0x17858c,{o:back+.02})
 // white columns up to the ceiling
 for(let u of [7.7,13.2,18.7,26.6,32,37.4]){let [x,z]=E.at(u,-.32);turned('shell',x,z,[[.28,low],[.28,13.4]],12,WHITE);block_(x,z,x,z,.28)}
}

// ================================================================ the white roof edge, and the higher bank at the corner of Rosendale Road
function edge(){
 let a=-7.6,b=57.97,s=45.3,low=13.5,q=(S,u0,u1,o0,y0,o1,y1,way,colour=WHITE)=>face('shell',[S.P(u0,o0,y0),S.P(u1,o0,y0),S.P(u1,o1,y1),S.P(u0,o1,y1)],way,colour)
 let trim=(S,u0,u1,m0=0,m1=0,y=EDGE,h=.35)=>{face('shell',[S.P(u0,0,y),S.P(u1,0,y),S.P(u1-m1,-.5,y+h),S.P(u0+m0,-.5,y+h)],[S.nx,1,S.nz],0xf6f5f1);face('shell',[S.P(u0+m0,-.5,y+h),S.P(u1-m1,-.5,y+h),S.P(u1-m1*1.7,-.9,y+h),S.P(u0+m0*1.7,-.9,y+h)],UP,0xf6f5f1)}
 E.wall(a,s,low,EDGE,WHITE);trim(E,a,s,0,0);q(E,a,s,0,low,-1.1,12.95,[E.nx*.4,-1,E.nz*.4],CREAM);q(E,a,45.4,-1.1,12.95,-6,12.95,DOWN,CREAM)
 for(let u=1;u<45;u+=3.1)for(let o of [-2,-3.6]){let [x,z]=E.at(u,o);turned('trim',x,z,[[.09,12.92],[.09,12.94]],8,0xfff6df)}
 {let S=front([7858.52,5103.3],E.at(a));S.wall(0,S.l,low,EDGE,WHITE);trim(S,0,S.l);face('shell',[S.P(0,0,12.9),S.P(0,0,low),S.P(S.l,0,low)],S.out,WHITE);ceiling([S.at(0),S.at(S.l),E.at(a,-1.1),[7863.6,5107.4],[7863.6,5103.3]],12.94,CREAM)}
 // floodlights and two flags on the edge
 for(let u of [7.65,20.9]){E.slab(u-.12,u+.12,0,.3,13.75,13.86,0x4a4d50);E.slab(u-.16,u+.16,.12,.34,13.86,14.05,0x5b5f62)}
 for(let [u,h] of [[3.2,2.6],[-.8,2.2]]){let [x,,z]=E.P(u,-.2,0);turned('trim',x,z,[[.03,13.8],[.03,14.2+h]],6,0xc9cccd);if(u>0)E.slab(u+.04,u+.42,-.21,-.19,14.75,14.2+h,0x4a4d52)}
 E.text('RocoMamas',34.4,13.95,3.4,.62,'#c8432f',null,.06)
 // four openings between square piers under a higher bank, a low tiled wall and rails in them
 let head=12.6,g=6.5,rise=14.6;E.wall(s,b,head,rise,WHITE);trim(E,s,b,0,.25,rise,.45);E.floor(s,b,-1,0,head,CREAM,DOWN);E.wall(s,b,head,12.95,WHITE,{o:-1});q(E,s,b,-1,12.95,-4.7,12.95,DOWN,CREAM)
 {let S=front(E.at(s,-6),E.at(s,0));S.wall(0,S.l,EDGE-.2,rise,WHITE);trim(S,0,S.l,0,0,rise,.45)}
 for(let [u0,u1] of [[s,46.3],[49.3,50.3],[53.1,54.1],[56.95,b]]){E.slab(u0,u1,-1,-.01,g,head,WHITE,'shell');block_(...E.at((u0+u1)/2,-.35),...E.at((u0+u1)/2,-.65),.5)}
 for(let [u0,u1] of [[46.3,49.3],[50.3,53.1],[54.1,56.95]]){E.slab(u0,u1,-.75,-.5,g,9.45,TILE,'shell',20);for(let y of [9.58,9.73,9.88])E.slab(u0+.1,u1-.1,-.65,-.6,y,y+.07,0xb7bcbe);E.slab(u0,u1,-.68,-.57,10.1,10.18,0x5d6164);for(let u of [u0+.08,(u0+u1)/2,u1-.08])E.slab(u-.05,u+.05,-.7,-.55,9.45,10.18,0x5d6164);block_(...E.at(u0,-.6),...E.at(u1,-.6),.12)}
 E.floor(s,b,-1.7,-.75,9.4,0x7f7c76);E.wall(s,b,9.3,TERRACE,0x55544f,{o:-1.7});E.rail(s,b,TERRACE,10.75,0x1f2224,-1.75);board(E,55.4,13.79,2.5,1.1,'FNB',.02)
 // round the corner: a porch with cash machines in it, and steps up to them from two sides
 let S=front(E.at(b),PORCH.at(0)),f=9.92,back=-3.1,l=PORCH.l,pier=(Q,u0,u1,d=.5)=>Q.slab(u0,u1,-d,-.01,g,head,WHITE,'shell')
 for(let [Q,end,m0,m1] of [[S,S.l,.5,-.5],[PORCH,l,-.5,.5],[SIDE,2.75,.5,0]]){Q.wall(0,end,head,rise,WHITE);trim(Q,0,end,m0,m1,rise,.45)}
 pier(S,0,1,1);pier(S,S.l-.7,S.l,.4);S.slab(1,S.l-.7,-.5,-.25,g,9.75,WHITE,'shell');S.rail(1,S.l-.7,9.75,10.7,0x1f2224,-.35)
 pier(PORCH,0,.35);pier(PORCH,2.97,l,.45);pier(SIDE,.01,.42);pier(SIDE,2.1,2.75);SIDE.slab(2.75,3.2,-.6,-.03,g,16.3,TILE,'shell');SIDE.slab(2.7,3.3,-.35,-.05,14.1,14.62,WHITE,'shell')
 PORCH.floor(-.9,l-.05,back,-.05,head,CREAM,DOWN);PORCH.floor(-.9,l-.3,back,-1.9,f,0x8d8f90);flight(PORCH,.35,2.97,0,-1.9,8.65,f,8)
 SIDE.floor(.4,3,-1.02,-.45,f,0x8d8f90);flight(SIDE,.36,2.7,1.1,-.45,8.55,f,8,true);PORCH.slab(2.9,3.02,-1.9,-.45,g,f+.02,WHITE,'shell')
 for(let u of [.45,2.87])handrail([PORCH.P(u,.05,8.65),PORCH.P(u,-1.9,f)],.95,0x1a1c1e,1.1);handrail([SIDE.P(2.62,1.1,8.55),SIDE.P(2.62,-.45,f)],.95,0x1a1c1e,1.1);handrail([PORCH.P(2.96,-.5,f),PORCH.P(2.96,-1.85,f)],.95,0x1a1c1e,1.3)
 PORCH.wall(-.9,l-.3,f-.1,head,0x0f5f66,{o:back});PORCH.wall(-.9,l-.3,12.5,head,0x178891,{o:back+.05});SIDE.wall(.4,3.1,f,head,WHITE,{o:-.02-l-.9});{let Q=front(SIDE.at(3.05,-.1),SIDE.at(3.05,-l),-1);Q.wall(0,Q.l,f,head,0x0f5f66)}
 for(let u of [.15,1.55]){PORCH.slab(u-.43,u+.43,back,back+.12,10.48,11.65,0xe9e8e4);PORCH.slab(u-.24,u+.24,back+.12,back+.15,11,11.45,0x232a2f);PORCH.slab(u-.3,u+.3,back+.12,back+.3,10.75,10.82,0xb9bcbd)}
 board(PORCH,1.66,13.8,2.72,1.13,'Spur',.02);for(let r of [[.02,.05,.3,0xb3262b],[.05,.06,.2,0xe9e8e4]]){let [o0,o1,h,c]=r;SIDE.slab(1.2-h,1.2+h,o0,o1,13.95-h,13.95+h,c)}
 for(let u of [.4,2.15]){PORCH.slab(u-.52,u+.52,-4.4,-4,14.95,16.3,0xb4b8b0);PORCH.slab(u-.44,u+.44,-4,-3.98,15.1,16.2,0x4c534e)}
 block_(...PORCH.at(3.2,-.22),...PORCH.at(3.76,-.22),.22);block_(...S.at(1,-.4),...S.at(S.l-.3,-.3),.14);block_(...SIDE.at(2.3,-.3),...SIDE.at(3,-.3),.28)
 // the roof behind the edge, and behind the higher bank
 flat([E.at(a+1,-.9),E.at(s,-.9),E.at(s,-12),[7860,5137],[7860,5106.4],[7859.4,5105.6]],EDGE+.1,ROOF);flat([E.at(s,-.9),E.at(b-.9,-.9),PORCH.at(-.9,-.9),PORCH.at(l-.9,-.9),SIDE.at(3.2,-.9),[7836,5170.3],[7841.4,5171.9],[7851,5172.1],[7861,5171.95],[7861,5165],[7860,5165],[7860,5137],E.at(s,-12)],EDGE+.2,ROOF)
}

// ================================================================ the back, on Rosendale Road
const DARK=0x596164,S1=front([7849.4,5178.2],[7867.4,5179.04]),S2=front([7868.6,5180.4],[7903.1,5182]),CEILING=8.64,BEAM=8.65,BAND=10.1,HIGH=12.3 // the deck behind the wall on the street: its underside, the dark beam, the white band
// a wall cut to a shape and seen from both sides: its outline as [u, y], and the part of it that has a pale top
function plate(S,p,o,colour,cap=[],t=.24){
 for(let v of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))for(let [d,w] of [[0,1],[-t,-1]])face('shell',v.map(i=>S.P(p[i][0],o+d,p[i][1])),[S.nx*w,0,S.nz*w],colour)
 cap.slice(1).forEach((b,i)=>{let a=cap[i];face('shell',[S.P(a[0],o+.02,a[1]),S.P(b[0],o+.02,b[1]),S.P(b[0],o-t-.02,b[1]),S.P(a[0],o-t-.02,a[1])],a[0]===b[0]?[S.P(0,0,0)[0]-S.P(1,0,0)[0],0,S.P(0,0,0)[2]-S.P(1,0,0)[2]]:UP,0xa9adad)})}
const ceiling=(p,y,colour)=>{for(let v of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))face('shell',v.map(i=>[p[i][0],y,p[i][1]]),DOWN,colour)}
const louvre=(S,u0,u1,y0,y1,o=.03)=>{S.wall(u0,u1,y0,y1,0x6d7174,{o,type:6});for(let [a,b,c,d] of [[u0-.06,u1+.06,y1,y1+.07],[u0-.06,u1+.06,y0-.07,y0],[u0-.06,u0,y0,y1],[u1,u1+.06,y0,y1]])S.slab(a,b,o-.03,o+.03,c,d,0x9aa0a2)}

// the tower beside the steps: brown tiles between a dark wall and a dark slab that juts out over the steps
function liquor(){
 let nw=[7832.95,5169.55],sw=[7832.9,5172.8],se=[7841.4,5173.2],ne=[7841.4,5169.9],w=front(nw,sw),s=front(sw,se),e=front([7840.95,5173.2],[7840.95,5168.9]),n=front(ne,nw),low=5.8,top=16.4,head=16.87
 w.wall(-.3,w.l-.64,low,top,0x33271f,{o:-.42,type:20});w.slab(w.l-.64,w.l,-.6,0,low,top,CHARCOAL,'shell');s.wall(0,s.l,low,head,DARK);s.slab(s.l-.5,s.l,-.5,-.01,low,top,DARK,'shell');e.wall(0,e.l,low,top,DARK);n.wall(0,n.l,12,top,TILE,{o:-.3})
 let cap=[nw,sw,se,ne];flat(cap,head,0x63676b);ceiling(cap,top,0x8b8e8f);w.wall(0,w.l,top,head,CHARCOAL);n.wall(0,n.l,top,head,0x8b8e8f);front(se,ne).wall(0,3.3,top,head,DARK)
 bar([7836.6,head,5169.75],[7836.6,20.1,5169.75],.035,0x8b9093);{let [x,,z]=s.P(4.1,.1,0);box_('trim',grid(x,z,1,0),0,0,head-.1,.34,.16,.3,0x2a2d2f)}
 upright(w,1.52,14.42,4.7,.98,'Checkers','#35c0bd',-.42);board(w,1.45,12.08,1.75,.7,'LiquorShop',-.42)
 // the recess beside it: a brown door in the side of the tower, a red one in the slanting wall across from it
 let f=7.7,b=front([7840.95,5170.3],[7842.4,5170.5]),r=front([7842.4,5170.5],[7844.95,5172.4]);b.wall(0,b.l,low,12.9,DARK);r.wall(0,r.l,low,12.9,DARK)
 for(let [S,u,c] of [[e,2.4,0x8a5c2e],[r,1.3,0xb8242a]]){S.slab(u-.55,u+.55,0,.06,low,f+2.05,0x2b2f31);S.slab(u-.47,u+.47,.05,.09,f-.4,f+1.98,c);S.slab(u+.3,u+.36,.09,.14,f+.95,f+1.1,0xb9bcbd)}
 e.slab(2.6,2.85,.09,.1,f+1.45,f+1.68,0xe9e8e4);louvre(e,1.75,3,10.1,11.15);for(let S of [b,r])S.slab(0,S.l,.02,.06,f+2.22,f+2.27,0xc9cccd);r.slab(1.6,1.72,.02,.16,11.4,11.62,0xe9e8e4)
 face('shell',[[7841.4,f,5173.3],[7840.95,f,5170.3],[7842.4,f,5170.5],[7845,f-.25,5172.45],[7845.6,f-.35,5173.2]],UP,0x5c4038)}

// the wall behind the ramp, dark below and white above, and the white roof edge that comes back out over the recess
function behind(){
 let H=front([7844.95,5172.4],[7861,5172]),mid=12.9,top=14.6,J=front([7841.45,5173.2],[7847.9,5172.95]),K2=front([7847.9,5172.95],[7851,5172.33])
 H.wall(0,H.l,5.8,mid,DARK);H.wall(0,H.l,mid,top,WHITE);louvre(H,2.24,3.53,11.94,12.68);louvre(H,12.4,13,13.6,14.1);H.slab(7.6,7.8,0,.22,12.72,12.9,0xe9e8e4)
 let y0=13.6,y1=14.25,q=(S,u0,u1,o0,a,o1,b,way,c=WHITE)=>face('shell',[S.P(u0,o0,a),S.P(u1,o0,a),S.P(u1,o1,b),S.P(u0,o1,b)],way,c)
 for(let S of [J,K2]){S.wall(0,S.l,y0,y1,WHITE);q(S,0,S.l,0,y1,-.5,top,[S.nx,1,S.nz],0xf6f5f1);q(S,0,S.l,-.5,top,-1.4,top,UP,0xf6f5f1);q(S,0,S.l,0,y0,-.7,12.75,[S.nx,-1,S.nz],CREAM)}
 ceiling([J.at(0,-.7),J.at(J.l,-.7),K2.at(K2.l,-.1),[7850.9,5172.2],[7844.95,5172.5],[7842.4,5170.3],[7840.9,5170.3]],12.76,CREAM)}

// the ramp for cars: how high it lies along the wall of the mall and along the street
const RAMP=[[7847.4,7.1,6.7],[7849.4,7.37,6.8],[7851,7.54,7.3],[7853,7.76,7.65],[7855.6,8.05,8.05],[7860.5,8.67,8.67],[7865.5,YARD,YARD]],rampAt=(x,t)=>{let i=RAMP.findIndex(r=>r[0]>=x),[a,b]=[RAMP[max(0,i-1)],RAMP[i<0?RAMP.length-1:i]],k=a===b?0:(x-a[0])/(b[0]-a[0]),y=j=>a[j]+(b[j]-a[j])*k;return y(1)+(y(2)-y(1))*t}
// bricks laid with gaps between them, one drawing for all the openings along the street: [front, u from and to, o, y from and to]
function pierced(list){
 let c=document.createElement('canvas'),g=c.getContext('2d');c.width=64;c.height=32;g.fillStyle='#454b4f';g.fillRect(0,0,64,32);g.fillStyle='#363b3e';for(let y of [0,16])g.fillRect(0,y,64,2);g.fillStyle='#0b0d0e';g.fillRect(4,2,20,14);g.fillRect(36,18,20,14)
 let t=CITY.drawnOnce(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8
 let P=[],U=[],Q=[],I=[];for(let [S,u0,u1,o,y0,y1] of list){let k=P.length/3;for(let [u,y] of [[u0,y0],[u1,y0],[u1,y1],[u0,y1]]){P.push(...S.P(u,o,y));U.push(u/.34,y/.17);Q.push(S.nx,0,S.nz)}I.push(k,k+1,k+2,k,k+2,k+3)}
 let G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(P,3));G.setAttribute('normal',new T.Float32BufferAttribute(Q,3));G.setAttribute('uv',new T.Float32BufferAttribute(U,2));G.setIndex(I)
 let m=new T.Mesh(G,new T.MeshStandardMaterial({map:t,roughness:.9,side:T.DoubleSide}));m.userData.still=true;plaques.add(m)}

// the wall on the street that grows in steps beside the ramp, and the long low front of the car park
function front2(){
 let line=RAMP.map(([x,a,b])=>[[x,a,5172.45],[x,b,x<7849.3?5178.35:S1.at(x-7849.4,-.24)[1]]]),TAR=0x5f5d59
 line.slice(1).forEach(([a,b],i)=>{let [p,q]=line[i],m=(u,v)=>u.map((k,j)=>(k+v[j])/2);for(let [k,l,n,o] of [[p,m(p,q),m(a,b),a],[m(p,q),q,b,m(a,b)]])face('shell',[k,l,n,o],UP,TAR)})
 // the gate of steel mesh at the top stands open
 for(let [a,b] of [[[7857,5172.6],[7859.8,5172.75]],[[7857,5177.9],[7859.8,5178.05]]]){let G=front(a,b),f=rampAt(7857,.5)+.1;for(let u of [0,G.l/2,G.l])G.slab(u-.03,u+.03,-.03,.03,f,f+2,0x9aa0a2);for(let v of [f+.3,f+.95,f+1.95])G.slab(0,G.l,-.025,.025,v,v+.05,0x9aa0a2);G.rail(0,G.l,f+.3,f+2,0x9aa0a2,0,16)}
 // the wall: from nothing up in two steps, then a dark beam and a white band over openings with pierced bricks
 let step=[[0,6.9],[1.3,7.88],[3.2,7.88],[4.3,8.9],[6.1,8.9],[7.1,BAND]],end=S1.l,low=5.4
 plate(S1,[[0,low],...step,[end,BAND],[end,8.67],[15.6,8.65],[13.2,8.45],[11.1,8.15],[11.1,low]],0,DARK,step);plate(S1,[[7.1,BAND],[7.1,HIGH],[end,HIGH],[end,BAND]],.03,WHITE,[[7.1,BAND],[7.1,HIGH],[end,HIGH]],.3)
 let C1=front(S1.at(end),S2.at(0));for(let S of [C1,S2]){S.slab(0,S.l,-.3,0,BEAM,BAND,DARK,'shell');S.slab(0,S.l,-.27,.03,BAND,HIGH,WHITE,'shell')}
 let holes=[[S1,11.1,end+.3,-.9,low,8.7],[S2,-.3,5,-.62,low,BEAM]],pillar=(S,a,b,d=.5)=>S.slab(a,b,-d,.01,low,BEAM,WHITE,'shell');S1.slab(11.1,end+.3,-1.2,-.93,low,CEILING,0x2b3032,'shell');S1.slab(11.02,11.1,-1.2,-.02,low,8.65,DARK,'shell')
 pillar(S1,end-.35,end+.05);S2.slab(-.3,5,-.95,-.68,low,CEILING,0x2b3032,'shell')
 for(let [a,b,d] of [[5,5.7],[9.5,10.5,1.4],[10.6,11.3],[15,15.6],[20.6,21.2],[24.7,25.3],[28.4,29],[33.9,S2.l]])pillar(S2,a,b,d)
 for(let [a,b] of [[11.3,15],[15.6,20.6],[21.2,24.7],[25.3,28.4]]){let g=gnd(...S2.at((a+b)/2,.3));holes.push([S2,a,b,-1.1,low,BEAM]);S2.slab(a,b,-1.4,-1.13,low,CEILING,0x2b3032,'shell');S2.slab(a,b,-.3,-.06,low,g+.85,SLATE,'shell');S2.floor(a,b,-1.1,-.3,g+.7,0x4a3b2e)}
 pierced(holes)
 // the way in: its height on a bar that hangs from the beam
 S2.slab(5.8,9.4,-.2,-.12,8.05,8.19,0xe4b92a);for(let u=6;u<9.3;u+=.5)S2.slab(u,u+.25,-.21,-.11,8.04,8.2,0x222426);for(let u of [6.1,9.1])S2.slab(u-.02,u+.02,-.18,-.14,8.19,BEAM,0x555a5c)
 // where to gather when the alarm goes
 S1.slab(16.8,17.75,.03,.07,8.84,9.99,0xeef0ec);S1.slab(16.85,17.7,.07,.08,8.89,9.94,0x2b7d45);for(let [a,b,c,d] of [[17.13,17.42,9.38,9.6],[17.2,17.35,9.62,9.74],[16.93,17.06,9.72,9.85],[17.49,17.62,9.72,9.85],[16.93,17.06,9.2,9.33],[17.49,17.62,9.2,9.33],[16.95,17.6,8.95,9.07]])S1.slab(a,b,.08,.085,c,d,0xeef0ec)}

// the deck behind the wall with the doors for deliveries, and the car park under it and under the hall
const YARD_=[[7861,5172],[7867.5,5166.5],[7880.5,5166.5],[7888.5,5176],[7903.5,5176.5]] // the building along the deck
const PARK=[[7861.4,5152],[7903.2,5152],[7903.2,5181.6],[7868.9,5180.1],[7868.9,5172.5],[7861.4,5172.5]]
const PILLARS=[7863.9,7871.4,7878.9,7886.4,7893.9,7901.4].map(x=>[x,5157.5]).concat([[7863.9,5168.4],[7871.4,5168.4],[7881,5168.4],[7888.5,5168.4],[7896,5168.4]])
function yard(){
 flat([[7861,5172.4],...YARD_,[7903.3,5181.8],S2.at(0,-.2),S1.at(S1.l,-.2),[7865.5,5178.8],[7865.5,5172.4]],YARD,0x8a8984)
 YARD_.slice(1).forEach((q,i)=>{let S=front(YARD_[i],q);S.wall(0,S.l,YARD-.1,12.9,DARK);S.wall(0,S.l,12.9,14.6,WHITE)
  if(i===1){for(let u of [2.2,7.2]){S.slab(u-.12,u+3.72,0,.1,YARD,YARD+3.4,0x9aa0a2);S.wall(u,u+3.6,YARD,YARD+3.25,0xb9bcbb,{o:.12,type:6});S.slab(u-.1,u+3.7,.1,.9,YARD+3.5,YARD+3.6,0x5b6064)}}
  if(i===2){S.slab(3,4.1,0,.07,YARD,YARD+2.1,0x55595c);louvre(S,6,8.4,YARD+1.9,YARD+2.9)}
  if(i===3)for(let u of [1.5,3,4.5])S.slab(u-.6,u+.6,.3,1.3,YARD+.05,YARD+1.25,0x2f6b3f)})
 // below
 ceiling([[7861.4,5152],[7903.2,5152],[7903.2,5181.9],[7868.6,5180.3],[7867.3,5178.9],[7867.3,5172.5],[7861.4,5172.5]],CEILING,0xbab8b1)
 let low=5.2,mark=7.2
 PARK.forEach((p,i)=>{let q=PARK[(i+1)%6];if(i===2)return;let S=front(p,q,-1);S.wall(0,S.l,low,mark,0x8d8f8e);S.wall(0,S.l,mark,CEILING,0xd6d4cc);S.slab(0,S.l,0,.04,mark-.04,mark+.04,0xe0b52c)})
 for(let [x,z] of PILLARS){let f=grid(x,z,1,0),g=gnd(x,z);box_('shell',f,0,0,low,.45,CEILING-low,.45,0xcfcdc5);box_('trim',f,0,0,g+.3,.47,.9,.47,0xe0b52c);for(let k of [.45,.85])box_('trim',f,0,0,g+k,.48,.16,.48,0x26292b);block_(x,z,x,z,.3)}
 for(let z of [5160.4,5176.6])for(let x=7865;x<7902;x+=6.2)if(z<5170||x>7870)box_('trim',grid(x,z,1,0),0,0,CEILING-.09,1.5,.09,.16,0xfffbea,13)
 for(let z of [5158.2,5174.4]){let a=z<5170?7861.6:7869.1;bar([a,CEILING-.22,z],[7903,CEILING-.22,z],.12,0x8f3b34)}}

// ================================================================ the roofs behind, and the plain side to the river
function roofs(){
 let g=grid(7860,5112,1,0),y=14.5
 flat([[7860,5105.6],[7902.5,5107],[7905.4,5113.9],[7904.4,5134],[7903.6,5134],[7903.6,5112],[7860,5112]],14.42,ROOF);for(let a of [5,12.5,20,27.5,35]){box_('shell',g,a,-2.4,14.42,4.2,.35,2.2,0xd9d7d0);box_('trim',g,a,-2.4,14.77,4,.12,2,0x8fa6b0,13)}
 around(HALL,(x,z,l,nx,nz)=>strip('shell',x,z,l,nx,nz,y-.1,15.7,WHITE));hip(g,-.2,43.8,-.2,53.8,15.7,.8,0xecebe5,10,22,22)
 flat([[7903.6,5134],[7904.4,5134],[7904.1,5139.4],[7905.7,5141.7],[7906,5165.6],[7903.6,5165.6]],y,ROOF)
 flat([[7860,5165.6],[7906,5165.6],[7906.2,5176.4],[7903.6,5176.5],[7888.5,5176],[7880.5,5166.5],[7867.5,5166.5],[7861,5172],[7860,5172]],y,ROOF)
 for(let [a,b,w,d,h] of [[3,57,2.4,1.6,1.3],[24,57,3,1.8,1.5],[34,58,3.4,2.2,1.6],[40,57.5,2,2,1.2]]){box_('shell',g,a,b,y,w,h,d,0xc3c6c5);turned('trim',...g.at(a,b),[[.5,y+h],[.5,y+h+.15],[.01,y+h+.16]],10,0x55595c)}
 for(let [a,b] of [[-14.5,42],[-12,42.8],[-7,20],[-6.8,31]])box_('shell',g,a,b,y,1.9,1.1,.95,0xb5b9ba)
 let side=[F,[7905.5,5114],[7904.1,5139.4],[7905.7,5141.7],[7906.3,5179.3],[7903.1,5182]]
 side.slice(1).forEach((q,i)=>{let S=front(side[i],q,-1),top=i<1?14.45:i>3?HIGH:14.55;S.wall(0,S.l,3.4,BAND,DARK);S.wall(0,S.l,BAND,top,WHITE);if(i===1||i===3)for(let u=4;u<S.l-3;u+=7.4){louvre(S,u,u+2,10.9,11.8);S.slab(u-1.6,u-1.48,0,.12,3.6,top,0xd5d3cb)}})
 {let S=front([7906.2,5176.4],[7903.1,5176.5],-1);S.wall(0,S.l,YARD,14.55,WHITE)}}

// ================================================================ what carries wheels, and feet where nothing is drawn yet
function carryAll(){
 let on=(S,u0,u1,o0,o1,y0,y1=y0,fill=true)=>carry(S.at((u0+u1)/2,o0),S.at((u0+u1)/2,o1),y0,y1,u1-u0,fill)
 on(T1,0,T1.l,-.05,-5,TERRACE);carry([7860.8,5104.3],[7860.8,5113],TERRACE,TERRACE,5.6);carry([7853.7,5107.9],[7855.6,5107.9],7.36,LAND,3.4);carry([7856.8,5106.9],[7856.8,5109.8],LAND,LAND,2.4)
 on(LEFT,0,LEFT.l,0,-2.7,LAND,TERRACE);on(RIGHT,0,RIGHT.l,0,-2.7,LAND,TERRACE)
 on(E,1,32.4,WALL,-4.7,TERRACE);on(E,32.4,40,-2.35,-4.7,TERRACE);on(E,32.4,40,WALL+.5,-2.35,8.2,TERRACE);on(E,40,45.3,WALL,-4.7,TERRACE);on(E,45.3,56.9,-1.7,-4.7,TERRACE)
 on(PORCH,.35,2.97,.05,-1.9,8.6,9.92);on(PORCH,-.8,3.7,-1.9,-3.1,9.92);on(SIDE,.36,2.7,1.15,-.45,8.5,9.92);on(SIDE,.4,3,-.45,-1.02,9.92);on(STAIR,-.3,STAIR.l,.1,-.62,6.55,7.05);for(let [a,b,o] of [[.6,2.2,.35],[2.2,3.8,.85],[3.8,5.3,1.35],[5.3,6.8,1.8]])on(DOORS,a,b,0,o,7.05)
 for(let [k,z] of [[.25,5173.9],[.75,5176.9]])RAMP.slice(1).forEach(([x],i)=>{let a=RAMP[i][0];carry([a,z],[x,z],rampAt(a,k),rampAt(x,k),3.05)})
 carry([7865.5,5174.2],[7903.4,5174.2],YARD,YARD,16,false);carry([7861.3,5169.2],[7865.5,5169.2],YARD,YARD,6.2,false);carry([7861.3,5159],[7903.3,5159],YARD,YARD,14.4,false)}
// what stops a car on the street and in the car park, and what stops one up on the ramp and the deck
const STREET=[[[7901.3,5061.2],[7866.1,5059.8],[7861,5061.3],[7860.7,5061.8],[7861,5065.4],[7858.7,5070.8],[7858.5,5093.4],[7855.6,5104.2],[7853.9,5106.4],[7853.9,5110.8],E.at(1.4,-.05),E.at(57.97,-.05),PORCH.at(0,-.05),PORCH.at(PORCH.l,-.05),SIDE.at(3.1,-.05),[7832.9,5169.7],[7832.9,5172.9],[7841.4,5173.25],[7841.4,5170.3],[7842.4,5170.5],[7844.95,5172.4],[7861.4,5172]],
 [[7868.9,5172.5],[7861.4,5172.5],[7861.4,5152],[7903.2,5152],[7903.2,5181.6]],[[7868.9,5172.5],[7868.9,5180.2]],[S1.at(0),S1.at(S1.l),S2.at(0),S2.at(5.6)],[S2.at(9.6,-1.4),S2.at(9.6),S2.at(28.9),S2.at(28.9,-1.4)],[S2.at(34,-1.4),S2.at(34),S2.at(S2.l),[7906.3,5179.3],[7905.7,5141.7],[7904.1,5139.4],[7905.5,5114],F,G,H]]
const ALOFT=[[[[7846,5172.5],[7861,5172.1],[7867.5,5166.6],[7880.5,5166.6],[7888.5,5176.1],[7903.3,5176.6],[7903.3,5181.5],S2.at(0,-.35),S1.at(S1.l,-.35)],YARD-.5,14],[[S1.at(1,-.3),S1.at(S1.l,-.3)],6.4,13],[[[7846,5172.5],[7861,5172.1]],6.4,14]]

function draw(){
 level(0);north();corner();tower();terrace();edge();liquor();behind();front2();yard();roofs()
 if(holds)addHold({pipe:true,x:7893.4,z:5176.15,nx:0,nz:1,y0:YARD,y1:14.6,off:.2,col:C3(0x8d8f8c)}) // the one rainwater pipe, up from the deck
 for(let [line,lo,hi] of ALOFT)line.slice(1).forEach((q,i)=>furniture.push([...line[i],...q,.12,false,false,lo,hi]))}

// ================================================================ called by city/city.js when a square has loaded
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i!==15||j!==10||data.riverside)return;data.riverside=true
 let b=data.B.find(b=>b[3]==='Riverside Centre');if(!b)return
 b[0]=3;b.paint=WHITE;b.draw=draw;b.route=true;b.carWalls=STREET.flatMap(l=>l.slice(1).map((q,k)=>[l[k],q]));carryAll()
 // the floor of the car park with its bays, and some cars
 CITY.carve(data.ground,[7500,5000,8000,5500],[[4,PARK],...[[5.7,9.5],[29,33.9]].map(([a,b])=>[4,[S2.at(a,-.4),S2.at(b,-.4),S2.at(b,.1),S2.at(a,.1)]])])
 let luck=(x,z)=>{let v=Math.sin(x*12.9898+z*78.233)*43758.5453;return v-Math.floor(v)},rows=[[5152.2,5157.2,7861.6,7903,Math.PI],[5163.4,5168.3,7861.6,7872,0],[5163.4,5168.3,7881.2,7898,0],[5168.5,5173.4,7881.2,7898,Math.PI]]
 for(let [z0,z1,x0,x1,r] of rows){let n=Math.floor((x1-x0)/2.55);for(let k=0;k<=n;k++)(data.marks??=[]).push([x0+k*2.55,(z0+z1)/2,0,z1-z0,.1,0]);for(let k=0;k<n;k++){let x=x0+(k+.5)*2.55;if(PILLARS.some(p=>hypot(p[0]-x,p[1]-(z0+z1)/2)<1.6))continue;if(luck(x,z0)<.55)(data.cars??=[]).push([x,(z0+z1)/2,r])}}
 for(let k of ['trees','things','lamps','walls','signs'])if(data[k])data[k]=data[k].filter(q=>!inside_(q[0],q[1],SITE))})
// the ground it stands on, with the steps
const SITE=[[7866.1,5059.6],[7857.6,5064],[7858,5104.6],[7853.4,5105],[7853,5111],[7828.8,5164.4],[7829.2,5169],[7832.3,5173.8],[7844,5174],[7849,5178.5],[7868.4,5180.6],[7903.3,5182.2],[7906.6,5179.4],[7905.8,5114],[7904.2,5064.2],[7901.4,5061]]
const inside_=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
}
