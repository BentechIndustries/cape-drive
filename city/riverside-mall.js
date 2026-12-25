'use strict' // keeps the names of the functions below out of the game's own
// Riverside Mall in Rondebosch, by hand: the corner of folded blue glass at Belmont Road, the white bands of the north block, the
// tower with the names of the shops, the terrace along Main Road with its two flights of steps, the white roof edge on
// columns, and at the back on Rosendale Road the ramp and the car park, which one can drive into.
// The outline is that of the map. Roofs were traced from aerial pictures, fronts, heights and colours read by eye off Street
// View of October 2024 to September 2026. The pictures were only looked at. Names are plain lettering, never the shops' own.
//
// Heights are metres above the sea here, not above the street, because Main Road climbs along the mall and Rosendale Road
// lies two and a half metres below it. Uses CITY.mason (city/landmarks.js). The land is in city/rondebosch-ground.js.
// Applied when the square arrives.
{
const M=CITY.mason,{grid,face,box_,strip,flat,around,turned,hip,bar,words,level}=M,UP=[0,1,0],DOWN=[0,-1,0],{hypot,min,max,round,ceil}=Math
const WHITE=0xf0efeb,SHADE=0xd9d7d0,CREAM=0xe2dccf,CHARCOAL=0x3a3d41,SLATE=0x44494b,TILE=0x4a3a31,GLASS=0x16191c,FRAME=0x24272a,STEP=0x9d9a92,RISER=0x85827b,STEEL=0x9ea3a6,ROOF=0xe4e3df
const TERRACE=8.9,EDGE=13.5,YARD=7.7 // the floor of the terrace, the top of the white edge above it, the deck over the car park

// ---------------------------------------------------------------- a front from p to q: u metres along it, o metres out from it
// side 1: the building is on the left of somebody who walks from p to q, -1: on the right
function front(p,q,side=1){
 let l=hypot(q[0]-p[0],q[1]-p[1]),dx=(q[0]-p[0])/l,dz=(q[1]-p[1])/l,nx=-dz*side,nz=dx*side,f=grid(...p,-dx*side,-dz*side),at=(u,o=0)=>f.at(-side*u,-o)
 return {l,nx,nz,f,at,out:[nx,0,nz],
  P:(u,o,y)=>{let [x,z]=at(u,o);return [x,y,z]},
  wall:(u0,u1,y0,y1,colour,{o=0,kind='shell',type=8,win,seed=.3}={})=>strip(kind,...at((u0+u1)/2,o),u1-u0,nx,nz,y0,y1,colour,type,win,seed),
  glass:(u0,u1,y0,y1,nw,nh,{o=0,kind='shell',colour=FRAME,bar=.05,back=.25}={})=>strip(kind,...at((u0+u1)/2,o),u1-u0,nx,nz,y0,y1,colour,19,[nw,nh,bar,back]),
  rail:(u0,u1,y0,y1,colour,o=0,type=17)=>{for(let s of [1,-1])strip('rail',...at((u0+u1)/2,o),u1-u0,nx*s,nz*s,y0,y1,colour,type)},
  slab:(u0,u1,o0,o1,y0,y1,colour,kind='trim',type=8)=>box_(kind,f,-side*(u0+u1)/2,-(o0+o1)/2,y0,u1-u0,y1-y0,o1-o0,colour,type),
  floor:(u0,u1,o0,o1,y,colour,way=UP,kind='shell')=>face(kind,[[u0,o0],[u1,o0],[u1,o1],[u0,o1]].map(([u,o])=>[at(u,o)[0],y,at(u,o)[1]]),way,colour),
  text:(text,u,y,w,h,colour,back,o=0)=>words(text,{...f,at:(a,b)=>f.at(a,b-o)},-side*u,y,w,h,colour,back)}}
// a level or a slope for feet and wheels between two places, w wide. fill: whoever is there stands on it, whatever is below
function carry([x,z],[u,v],y0,y1,w,fill=true){
 let l=hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,r=w/2+2
 deckCells.add(min(x,u)-r,min(z,v)-r,max(x,u)+r,max(z,v)+r,{x,z,u,v,dx,dz,l,w,y0,y1,h0:9,h1:9,n:-1,name:'',fill,a:0,b:0,ax:dz,az:-dx,bx:dz,bz:-dx})}
// steps up from the line o0 in front of a front to the line o1, from height y0 to y1
function flight(W,u0,u1,o0,o1,y0,y1,n){
 let d=(o1-o0)/n,h=(y1-y0)/n
 for(let i=0;i<n;i++){let o=o0+i*d,y=y0+(i+1)*h;W.floor(u0,u1,o,o+d,y,i%2?STEP:0xa8a59c);W.wall(u0,u1,y-h-(i?0:.5),y,RISER,{o})}}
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
const A=[7866.1,5059.8],B=[7858.7,5066],C=[7858.65,5104.8],D=[7860.5,5106.7],E_=[7900,5108.3],F=[7902.3,5106.8],G=[7904,5064.4],H=[7901.3,5061.2]
const NORTH=[A,H,G,F,E_,D,C,B] // the block of three storeys
const N=front(A,H,-1),W=front(B,C),V=front(A,B),R=front(G,F,-1) // to Belmont Road, to Main Road, the corner cut off between them, to the river
const E=front([7853.4,5110.9],[7829.2,5164.3]) // the edge of the terrace along Main Road
const PORCH=front([7832.5,5164.9],[7830.3,5168.9]) // the steps to the cash machines, where Rosendale Road comes in
const HALL=[[7860,5112],[7903.6,5112],[7903.6,5165.6],[7860,5165.6]]
const BEHIND=5106 // z: where the terrace of the north block meets the first steps
const K=inset(NORTH,1.3)
const DECK=[] // walls that stop a car: [from, to]

// a name on a board, from the sheet with the names of all shops
const names={'Spur':['#1d2a63','#e8452f'],'F45':['#f1f0ec','#27348b'],'Van Schaik':['#1d1f20','#ffffff'],'Tree of Life':['#dcdfd9','#3c4a3a'],'Pick n Pay Clothing':['#f1f0ec','#b3202a'],'Nibbly Nuts':['#e3e0d2','#5a4c3a'],"Ben's Bubble Tea":['#ddd6c4','#2b2a28'],'Petshop Science':['#1b1d1f','#ffffff'],'LiquorShop':['#f1f0ec','#26282b'],'Steers':['#3b2150','#ffffff'],'Debonairs Pizza':['#1b1c1e','#ffffff'],'Clicks':['#24356e','#ffffff'],'Crazy Store':['#f2c21f','#20306e'],'Postnet':['#c4252c','#ffffff'],'FNB':['#1a8a93','#ffffff'],'The Dairy Den':['#26282b','#ffffff'],'Checkers':['#2b2d2f','#4fc1c0']}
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
 for(let [y0,y1] of [[12.9,14.7],[16.2,18.3]]){ring(y0,y1);rim(NORTH,K,y0,DOWN,CREAM);rim(NORTH,K,y1,UP,WHITE)}
 // dark glass between the white bands, with a white pillar here and there
 let light=(S,u0,u1,y0,y1)=>{S.glass(u0,u1,y0,y1,round((u1-u0)/1.45),1,{o:-1.3});for(let n=round((u1-u0)/7),i=1;i<n;i++)S.slab(u0+(u1-u0)*i/n-.28,u0+(u1-u0)*i/n+.28,-1.32,-1.18,y0,y1,WHITE)}
 for(let [S,a,b] of [[N,1.3,34],[R,1.3,41.5]])for(let [y0,y1] of [[10.9,12.9],[14.7,16.2]])light(S,a,b,y0,y1)
 light(W,4.6,38,14.7,16.2);light(W,4.6,8.4,10.9,12.9);let S=front(E_,D);S.glass(1,38.6,14.7,16.2,27,1,{o:-1.3})
 for(let [p,q] of [[C,D],[E_,F],[G,H]]){let S=front(...(p===G?[p,q,1]:p===C?[p,q,1]:[q,p,1]));S.glass(.6,S.l-.6,14.7,16.2,1,1,{o:-1.25})}
 // the lowest white band, over the shops at the corner
 N.slab(0,14.1,-1.3,0,9.7,10.9,WHITE,'shell');W.slab(4.6,11.6,-1.3,0,9.7,10.9,WHITE,'shell')
 // the roof, with the sunken yard for the machines
 let y=18.1,[x0,x1,z0,z1]=[7872,7889,5076.5,5089.5],roof=p=>flat(p,y,0xc9c8c3)
 roof(cut(K,0,x0,-1));roof(cut(K,0,x1,1));{let mid=cut(cut(K,0,x0,1),0,x1,-1);roof(cut(mid,1,z0,-1));roof(cut(mid,1,z1,1))}
 flat([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],16,0x8c8b87);for(let [p,q] of [[[x0,z0],[x1,z0]],[[x1,z0],[x1,z1]],[[x1,z1],[x0,z1]],[[x0,z1],[x0,z0]]])front(p,q,-1).wall(0,hypot(q[0]-p[0],q[1]-p[1]),16,y+.35,SHADE)
 let top=grid(x0,z0,1,0);for(let [a,b,w,d,h] of [[3,3,3,2.4,1.9],[7.4,3,3,2.4,1.9],[12.5,3.4,4,3,2.3],[4,9,4.4,2.6,1.6],[11.5,9.2,5,2.8,2]]){box_('shell',top,a,b,16,w,h,d,0xb7babb);turned('trim',...top.at(a,b),[[.6,16+h],[.6,16.2+h],[.01,16.21+h]],12,0x55595c)}
 for(let [a,b,w,d] of [[-7,18,2.6,1.6],[21,20,3,1.6],[8,-9,2.4,1.4]])box_('trim',top,a,b,y,w,1.1,d,0xc4c6c5)

 // ---- to Belmont Road: shops between white columns, under a screen of pierced metal
 let g=5.7,head=9.7
 N.glass(.2,9.2,g+.9,head,7,2,{o:-.75});N.wall(.2,9.2,g,g+.92,CHARCOAL,{o:-.74});board(N,6.4,9.2,4.6,.62,'Debonairs Pizza',-.7);N.slab(.4,3.3,-.25,0,g,7.65,SLATE,'shell');block_(...N.at(.4,-.12),...N.at(3.3,-.12),.14)
 for(let [a,b] of [[9.2,9.85],[13.5,14.1],[22.2,22.7],[25.4,26],[30,30.6],[34.6,35.2]])N.slab(a,b,-.7,-.02,g,head,WHITE,'shell')
 N.wall(9.85,13.5,g,head,0x55286f,{o:-.2});for(let u of [11.07,12.28])N.slab(u-.03,u+.03,-.2,-.17,g,head,0x3b1a50);N.slab(9.85,13.5,-.2,-.17,8.7,8.76,0x3b1a50);N.text('STEERS',11.7,7.75,2.1,.55,'#f4f2ee',null,-.18)
 N.wall(14.1,18.5,g,head,0x1b1d1f,{o:-.2});board(N,16.2,9.15,3.6,.55,'Petshop Science',-.19);N.slab(16.2,17.9,-.2,-.15,6.7,8.7,0xe9e8e4);N.slab(16.3,17.8,-.15,-.13,6.8,8.6,0x232527)
 N.glass(18.5,22.2,g,head,3,2,{o:-.35});N.glass(22.7,25.4,g,head,3,2,{o:-.9,back:.7});N.wall(26,30,g,head,0x1f58b2,{o:-.2});board(N,28,8.9,3.5,.72,'Crazy Store',-.18);N.slab(26,30,-.2,-.15,g,6.9,0x17448c)
 N.wall(30.6,34.6,g,head,0x83878a,{o:-.3,type:6})
 N.slab(14.1,35.2,-.9,0,9.6,9.95,WHITE,'shell');screen(N,14.1,35.1,9.95,15.2,1);for(let u of [14.4,18.4,22.4,26.4,30.4,34.8])for(let y of [10.6,14.4])N.slab(u-.06,u+.06,-1.2,.95,y,y+.12,0x3b4147)
 N.text('Checkers',22.8,13.4,7.4,1.75,'#35c0bd',null,.95)
 // a corner of the front that the map cuts off, and the wall to the river: plain, with a strip of windows and louvres
 for(let S of [front(H,G,-1),R]){S.wall(0,S.l,4,10.9,SHADE);S.wall(0,S.l,10.9,12.9,FRAME,{o:-1.32})}
 for(let u=3;u<40;u+=6.2)R.wall(u,u+2.6,7.6,9.6,0x6d7174,{o:.03,type:6})
 rim(NORTH,K,10.9,UP,WHITE)
 let S1=front(E_,F,-1);S1.wall(0,S1.l,4,12.9,SHADE)

 // ---- to Main Road: doors under the lowest band, then a wall of black glass up to the next
 W.glass(4.6,8.3,g,head,3,2,{o:-.7,back:.6});W.wall(8.2,21.9,g,6.95,CHARCOAL,{o:-.3});W.glass(8.2,21.9,6.95,12.9,10,3,{o:-.3,colour:0x33373a,back:.05});W.slab(8.15,8.3,-.7,-.3,g,12.9,CHARCOAL,'shell')
}

// ================================================================ the corner: blue glass folded like a fan in a frame of dark concrete
function corner(){
 let tip=[V.at(.35,0),V.at(1,1),V.at(2.11,0),V.at(3.13,1),V.at(4.22,0),V.at(5.23,1),V.at(6.28,0),V.at(7.26,1),W.at(3.8,.15)],y0=9.85,y1=18.5,sill=19.85
 tip.slice(1).forEach((q,i)=>{let S=front(tip[i],q),n=max(1,round(S.l/2.1));S.wall(0,S.l,y0,y1,i%2?0x2f62c8:0x17306f,{type:22,win:[S.l/n,.022,.022,0],seed:.2+i*.09})
  S.wall(0,S.l,y1,sill,0x2b2e32);for(let k=0;k<5;k++)S.slab(.03,S.l-.03,0,.05,y1+.12+k*.26,y1+.24+k*.26,0x15171a)})
 for(let y of [12.75,15.62])tip.slice(1).forEach((q,i)=>{let S=front(tip[i],q);S.slab(0,S.l,0,.03,y-.03,y+.03,0x0c1530)})
 flat([...tip,W.at(3.8,-.3),V.at(9.5,-.4),V.at(.35,-.4)],y0,WHITE,8)
 // the frame: two deep walls and a slab that juts out over the glass
 let top=[V.at(-.35,3.2),[7857.4,5063.7],W.at(4.6,2.15),W.at(4.6,-1.6),V.at(5,-3.2),V.at(-.35,-1.4)]
 flat(top,20.4,0x63676b);face('shell',top.map(([x,z])=>[x,sill,z]),DOWN,0xb5a797);around(top,(x,z,l,nx,nz)=>{let back=nx*V.nx+nz*V.nz<-.3;strip('shell',x,z,l,nx,nz,back?18:sill,20.4,back?SLATE:0x55595d)})
 V.slab(-.35,.1,-.4,3.2,5.6,sill,CHARCOAL,'shell');W.slab(3.8,4.6,-.4,2.12,y0-.4,sill,CHARCOAL,'shell');W.slab(3.85,4.55,.1,1.25,5.8,y0-.3,CHARCOAL,'shell')
 block_(...V.at(-.12,.1),...V.at(-.12,3.1),.24);block_(...W.at(4.2,.3),...W.at(4.2,1.1),.34)
 V.text('RIVERSIDE MALL',4.55,13.3,6,.78,'#f6f6f3',null,1.15);V.slab(1.5,7.6,1.16,1.2,12.86,12.9,0x9aa0a6)
 // under it the glass of the ground floor, and a landing in front of the doors with three steps up to it
 let f=6.9;V.glass(.1,V.l,f,y0,7,2,{o:-.02,back:.5});V.wall(.1,V.l,5.7,f,CHARCOAL,{o:0});W.glass(0,3.85,f,y0,3,2,{o:-.02});W.wall(0,3.85,5.7,f,CHARCOAL)
 V.slab(4.5,7.1,0,.12,9.05,9.2,STEEL);for(let u of [4.5,5.8,7.1])V.slab(u-.05,u+.05,0,.12,f,9.2,STEEL)
 let a=V.at(4.4,2.75),b=V.at(8.7,0),c=V.at(4.4,0),J=front(a,b);face('shell',[a,b,c].map(([x,z])=>[x,f,z]),UP,0x8f8c86);J.slab(0,J.l,-.22,0,5.8,7.35,SLATE,'shell');block_(...J.at(0,-.1),...J.at(J.l,-.1),.12)
 handrail([J.P(.1,-.11,7.35),J.P(J.l-.4,-.11,7.35)],.5,0xe3e4e4,1.5)
 for(let i=0;i<3;i++)V.slab(4.4-(i+1)*.32,4.4-i*.32,0,2.75,5.7,f-.16*(i+1),i%2?STEP:0xa8a59c,'shell')
 handrail([V.P(3.4,2.65,6.42),V.P(4.4,2.65,f)],.95,0xe3e4e4)
}

// ================================================================ the tower with the names
function tower(){
 let u0=21.9,u1=27.6,top=20.3,g=5.8
 for(let [a,b] of [[u0,u0+.9],[u1-.9,u1]])W.slab(a,b,-2.4,1,g,top,CHARCOAL,'shell');W.slab(u0+.9,u1-.9,-2.4,1,top-1,top,CHARCOAL,'shell');W.wall(u0+.9,u1-.9,g,top-1,TILE,{o:.35,type:20});W.slab(u0+.9,u1-.9,-2.4,-2,18,top-1,CHARCOAL,'shell')
 let m=(u0+u1)/2,y=6.6;W.text('Checkers',m,y+12.05,3.5,.85,'#35c0bd',null,.33)
 for(let [name,h,w,t] of [['Spur',10.95,3.6,1.25],['Clicks',9.5,3.6,1],['F45',8.2,3.5,.74],['FNB',6.9,3.5,1.05],['Steers',5.15,3.6,.75],['Debonairs Pizza',4.2,3.6,.66]])board(W,m,y+h,w,t,name,.4)
 for(let [name,s,h] of [['Van Schaik',-1,3.2],['Tree of Life',1,3.2],['Pick n Pay Clothing',-1,2.35],['Postnet',1,2.35],['Nibbly Nuts',1,1.5]])board(W,m+s*.95,y+h,1.75,.6,name,.4)
 block_(...W.at(u0+.2,.6),...W.at(u1-.2,.6),.4)}

// ================================================================ the terrace along Main Road
const WALL=-.45 // the dark wall stands a little behind the edge of the roof
const TREAD0=[7855.4,5104.9],FIRST=front(TREAD0,[7855.4,5109.6]),LAND=7.7 // the first steps, up to a landing from which one goes on to the left and to the right
const LEFT=front([7855.85,5106.9],[7858,5106.9]),RIGHT=front(E.at(-1.2,WALL-.25),E.at(-1.2,-2.7),-1)
function terrace(){
 let low=5.6,par=9.6,dark=(S,u0,u1,y1,o=0)=>{S.wall(u0,u1,low,y1-.95,0x3b3f3c,{o:o-.04});S.slab(u0,u1,o-.22,o,y1-.95,y1,SLATE,'shell')}
 let hand=(S,u0,u1,y,o)=>handrail([S.P(u0,o,y),S.P(u1,o,y)],.3,0x6f7478,2.1,.05)
 // before the north block
 W.floor(27.6,34.4,-4.7,-.1,TERRACE,0x8d8a84);W.floor(34.4,39,-4.7,2.8,TERRACE,0x8d8a84);dark(W,27.6,32,par);{let S=front(W.at(32,0),W.at(32,2.8),-1);dark(S,0,2.8,par)}dark(W,32,38.9,par,2.8);hand(W,27.7,31.9,par,-.11);hand(W,32,38.7,par,2.69)
 W.wall(27.9,30.3,low,8.6,0x121517,{o:.02});for(let u of [28.5,29.7])W.slab(u-.52,u+.52,.02,.05,6.6,8.5,0x22262a)
 W.glass(27.6,38.9,TERRACE,12.9,8,2,{o:-4.7,back:.6});W.floor(27.6,38.9,-4.7,-1.3,12.9,CREAM,DOWN);board(W,33,12.3,4.6,.7,'Checkers',-4.65)
 // the first steps: five, a landing, and from there seven to each side
 flight(FIRST,.3,4.7,1.6,0,6.9,LAND,5);flat([[7855.4,5104.9],[7855.4,5109.9],E.at(-1.2,WALL),E.at(-1.2,-2.7),[7858,5110.4],[7858,5104.9]],LAND,0x9d9a92,8)
 flight(LEFT,0,LEFT.l,0,-2,LAND,TERRACE,7);flight(RIGHT,0,RIGHT.l,0,-3.2,LAND,TERRACE,7)
 {let S=front([7858,5104.9],[7858,5110.6]);S.wall(0,S.l,LAND-.1,par,0x3b3f3c);board(S,2.9,8.55,2.4,.4,'The Dairy Den',.02);hand(S,0,S.l,par,-.1)}
 // the cheeks slope with the steps
 let slope=(S,u0,u1,y0,y1,o,t=.24)=>{let P=(u,o,y)=>S.P(u,o,y);for(let [d,w] of [[0,1],[-t,-1]])face('shell',[P(u0,o+d,low),P(u1,o+d,low),P(u1,o+d,y1),P(u0,o+d,y0)],[S.nx*w,0,S.nz*w],SLATE);face('shell',[P(u0,o,y0),P(u1,o,y1),P(u1,o-t,y1),P(u0,o-t,y0)],UP,0x565b5d);face('shell',[P(u0,o,low),P(u0,o-t,low),P(u0,o-t,y0),P(u0,o,y0)],[S.P(u0,0,0)[0]-S.P(u1,0,0)[0],0,S.P(u0,0,0)[2]-S.P(u1,0,0)[2]],SLATE)
  handrail([P(u0,o-t/2,y0),P(u1,o-t/2,y1)],.3,0x6f7478,1.6)}
 slope(E,-1.6,2,8.35,par,WALL);slope(front([7855.62,5107.2],[7855.62,5104.9],-1),0,2.3,8.35,par,0)
 handrail([FIRST.P(2.5,1.45,7.05),FIRST.P(2.5,.05,LAND)],.95,0xd6d8d8,1.4);{let [x,z]=FIRST.at(.6,-1.6);turned('shell',x,z,[[.16,LAND],[.16,12.9]],8,0x2a2d30)}
 // along the road: a dark wall with a door in it, eight steps, and the wall again
 dark(E,2,32.4,par,WALL);hand(E,2,32.3,par,WALL-.11);E.wall(4.7,7.5,low,8.55,0x111416,{o:WALL+.02});for(let u of [5.4,6.8])E.slab(u-.5,u+.5,WALL+.02,WALL+.05,6.7,8.4,0x24282a);E.slab(9.4,10.9,WALL,WALL+.05,8.05,8.35,0x7a6e6a)
 dark(E,40,45.3,9.2,WALL);hand(E,40,45.2,9.2,WALL-.11);flight(E,32.4,40,WALL+.15,-2.6,7.4,TERRACE,8);for(let u of [32.4,40])E.slab(u-.12,u+.12,-2.8,WALL,low,u<33?par:9.2,SLATE,'shell');for(let u of [33.2,39.2])handrail([E.P(u,WALL,7.45),E.P(u,-2.6,TERRACE)],.95,0x24272a,1.3)
 flat([[7858,5104.9],[7858,5110.4],E.at(-1.2,-2.7),E.at(2,-2.7),E.at(2,WALL),E.at(32.4,WALL),E.at(32.4,-2.6),E.at(40,-2.6),E.at(40,WALL),E.at(45.3,WALL),E.at(45.3,-1.7),E.at(56.9,-1.7),E.at(56.9,-6),E.at(4,-6),[7863.4,5113],[7863.4,5104.9]],TERRACE,0x8d8a84,8)
 // the shops at the back of it
 let back=-4.7,ceil_=12.15,S=front([7863.3,5107.6],E.at(4.2,back))
 S.wall(0,3,TERRACE,ceil_,0x8a5a3c,{type:21});S.glass(3,S.l,TERRACE,11.35,6,1,{back:.7});S.slab(3,S.l,-.05,.14,11.35,ceil_,0xddd6c4);{let [x,z]=S.at((3+S.l)/2,.17);shopSign(x,11.75,z,4.6,.5,S.nx,S.nz,signOf("Ben's Bubble Tea"))}
 E.glass(4.2,8.2,TERRACE,ceil_,3,2,{o:back,back:.5});E.glass(8.2,20.5,TERRACE,11.4,9,1,{o:back,back:.6});E.slab(8.2,20.5,back,back+.1,11.4,ceil_,0x1c1e20);board(E,14,11.8,4.4,.6,'The Dairy Den',back+.1)
 E.glass(20.5,26.6,TERRACE,ceil_,5,2,{o:back,back:.4});E.wall(26.6,31.4,TERRACE,ceil_,0x7d5a41,{o:back+.05,type:21});for(let [u,c] of [[28.1,0xb3262b],[30,0xe9e8e4]]){E.slab(u-.6,u+.6,back+.05,back+.16,TERRACE,11.2,c);E.slab(u-.28,u+.28,back+.16,back+.2,9.8,10.35,0x2a3136)}
 E.glass(31.4,45.4,TERRACE,ceil_,13,1,{o:back,colour:0x3a2a22,back:.6});E.glass(45.4,56.9,TERRACE,11,8,1,{o:back,back:.5});E.wall(45.4,56.9,11,ceil_,0x17858c,{o:back+.02})
 // white columns up to the soffit
 for(let u of [7.7,13.2,18.7,26.5,32,37.3,41,45.3]){let [x,z]=E.at(u,WALL);turned('shell',x,z,[[.27,low],[.27,12.55]],12,WHITE);block_(x,z,x,z,.28)}
}

// ================================================================ the white roof edge, and the bank under it at the corner of Rosendale Road
function edge(){
 let a=-7.6,b=57.97,s=45.3,low=12.75,up_=.5,q=(S,u0,u1,o0,y0,o1,y1,way,colour=WHITE)=>face('shell',[S.P(u0,o0,y0),S.P(u1,o0,y0),S.P(u1,o1,y1),S.P(u0,o1,y1)],way,colour)
 let trim=(S,u0,u1,m0=0,m1=0)=>{face('shell',[S.P(u0,0,EDGE),S.P(u1,0,EDGE),S.P(u1-m1,-.5,EDGE+up_),S.P(u0+m0,-.5,EDGE+up_)],[S.nx,1,S.nz],0xf6f5f1);face('shell',[S.P(u0+m0,-.5,EDGE+up_),S.P(u1-m1,-.5,EDGE+up_),S.P(u1-m1*1.7,-.9,EDGE+up_),S.P(u0+m0*1.7,-.9,EDGE+up_)],UP,0xf6f5f1)}
 E.wall(a,s,low,EDGE,WHITE);trim(E,a,b,0,.25);q(E,a,s,0,low,-1.1,12.15,[E.nx*.4,-1,E.nz*.4],CREAM);q(E,a,45.4,-1.1,12.15,-6,12.15,DOWN,CREAM)
 for(let u=1;u<45;u+=3.1)for(let o of [-2,-3.6]){let [x,z]=E.at(u,o);turned('trim',x,z,[[.09,12.12],[.09,12.14]],8,0xfff6df)}
 {let S=front([7858.65,5105],E.at(a));S.wall(0,S.l,low,EDGE,WHITE);trim(S,0,S.l)}
 // four openings between square piers, a low tiled wall and a rail in them
 let head=11.6,g=6.6;E.wall(s,b,head,EDGE,WHITE);E.floor(s,b,-1,0,head,CREAM,DOWN);E.wall(s,b,head,12.2,WHITE,{o:-1});q(E,s,b,-1,12.15,-4.7,12.15,DOWN,CREAM)
 for(let [u0,u1] of [[s,46.3],[49.3,50.5],[53.1,54.2],[56.95,b]]){E.slab(u0,u1,-1,-.01,g,head,WHITE,'shell');block_(...E.at((u0+u1)/2,-.35),...E.at((u0+u1)/2,-.65),.5)}
 for(let [u0,u1] of [[46.3,49.3],[50.5,53.1],[54.2,56.95]]){E.slab(u0,u1,-.75,-.5,g,8,TILE,'shell',20);for(let y of [8.15,8.35,8.55])E.slab(u0+.1,u1-.1,-.65,-.6,y,y+.07,0x8b9093);E.slab(u0,u1,-.68,-.57,8.72,8.8,0x5d6164);for(let u of [u0+.08,u1-.08])E.slab(u-.06,u+.06,-.7,-.55,8,8.8,0x5d6164);block_(...E.at(u0,-.6),...E.at(u1,-.6),.12)}
 E.floor(s,b,-1.7,-.75,8,0x7f7c76);E.wall(s,b,7.9,TERRACE,0x55544f,{o:-1.7});E.rail(s,b,TERRACE,9.85,0x1f2224,-1.75);board(E,55.4,12.6,2.8,1.15,'FNB',.02)
 // round the corner: a deep porch with steps up to the cash machines
 let c=E.at(b),d=PORCH.at(0),S=front(c,d);S.wall(0,S.l,head,EDGE,WHITE);trim(S,0,S.l,0,-.4);PORCH.wall(0,4.5,head,EDGE,WHITE);trim(PORCH,0,4.5,-.3,0)
 S.slab(0,1,-1,-.01,g,head,WHITE,'shell');S.slab(S.l-.55,S.l,-.6,0,g,head,WHITE,'shell');S.slab(1,S.l-.55,-.5,-.25,g,8.6,WHITE,'shell');S.rail(1,S.l-.5,8.6,9.6,0x1f2224,-.35);S.floor(0,S.l,-1,0,head,CREAM,DOWN)
 PORCH.slab(0,.75,-.7,-.01,g,head,WHITE,'shell');PORCH.slab(3.6,4.5,-.9,-.01,g,head,WHITE,'shell');flight(PORCH,.75,3.6,.5,-1.9,7.45,TERRACE,8);for(let u of [.8,3.55])handrail([PORCH.P(u,.5,7.45),PORCH.P(u,-1.9,TERRACE)],.95,0x1a1c1e,1.2)
 let back=-3.6;PORCH.floor(.4,4.4,back,-1.9,TERRACE,0x8d8a84);PORCH.wall(.3,4.5,TERRACE,head,0x146f75,{o:back});PORCH.wall(.3,4.5,11.1,head,0x1b949b,{o:back+.05});PORCH.floor(0,4.5,back,0,head,CREAM,DOWN);PORCH.slab(4.3,4.5,back,-.8,TERRACE-.5,head,WHITE,'shell')
 for(let u of [1.5,2.8]){PORCH.slab(u-.42,u+.42,back,back+.12,9.55,10.85,0xe9e8e4);PORCH.slab(u-.24,u+.24,back+.12,back+.15,10.1,10.55,0x2a3136);PORCH.slab(u-.3,u+.3,back+.12,back+.3,9.85,9.92,0xb9bcbd)}
 board(PORCH,2.2,12.6,2.7,1.15,'Spur',.02);flight(PORCH,4.55,5.5,1,-1,7.3,8.5,6);handrail([PORCH.P(5.45,1,7.3),PORCH.P(5.45,-1,8.5)],.9,0x1a1c1e,1.1)
 block_(...PORCH.at(.35,-.3),...PORCH.at(.35,-.5),.4);block_(...PORCH.at(4,-.4),...PORCH.at(4,-.6),.45);block_(...S.at(1,-.4),...S.at(S.l-.5,-.4),.14)
 // the roof behind the edge
 flat([E.at(a+1,-.9),E.at(b-.6,-.9),PORCH.at(.3,-.9),PORCH.at(4.5,-.9),[7836,5170],[7841,5173.4],[7848.5,5172.6],[7860,5172],[7860,5106.4],[7858.8,5105.4]],13.4,ROOF)
}

// ================================================================ the back, on Rosendale Road
const DARK=0x3f4446,S1=front([7849.4,5178.2],[7866.6,5179]),S2=front([7868.6,5180.4],[7903.1,5182]),CEILING=7.15
// a wall cut to a shape and seen from both sides: its outline as [u, y], and the part of it that has a pale top
function plate(S,p,o,colour,cap=[],t=.24){
 for(let v of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))for(let [d,w] of [[0,1],[-t,-1]])face('shell',v.map(i=>S.P(p[i][0],o+d,p[i][1])),[S.nx*w,0,S.nz*w],colour)
 cap.slice(1).forEach((b,i)=>{let a=cap[i];face('shell',[S.P(a[0],o+.02,a[1]),S.P(b[0],o+.02,b[1]),S.P(b[0],o-t-.02,b[1]),S.P(a[0],o-t-.02,a[1])],a[0]===b[0]?[S.P(0,0,0)[0]-S.P(1,0,0)[0],0,S.P(0,0,0)[2]-S.P(1,0,0)[2]]:UP,0xa9adad)})}
const ceiling=(p,y,colour)=>{for(let v of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))face('shell',v.map(i=>[p[i][0],y,p[i][1]]),DOWN,colour)}
const louvre=(S,u0,u1,y0,y1,o=.03)=>{S.wall(u0,u1,y0,y1,0x6d7174,{o,type:6});for(let [a,b,c,d] of [[u0-.06,u1+.06,y1,y1+.07],[u0-.06,u1+.06,y0-.07,y0],[u0-.06,u0,y0,y1],[u1,u1+.06,y0,y1]])S.slab(a,b,o-.03,o+.03,c,d,0x9aa0a2)}

// the tower beside the steps: brown tiles between a dark wall and a dark slab that juts out over the steps
function liquor(){
 let w=front([7833.6,5169.6],[7832.7,5173.6]),s=front([7832.7,5173.6],[7841,5173.5]),e=front([7841,5173.5],[7841,5169.6]),n=front([7841,5169.6],[7833.6,5169.6]),low=4.6,top=15.2
 w.wall(0,w.l-.9,low,top,0x40322a,{o:-.1,type:20});w.slab(w.l-.9,w.l,-.4,0,low,top,CHARCOAL,'shell');s.wall(0,s.l,low,top,0x393d3f);e.wall(0,e.l,low,top,0x4d5152);n.wall(0,n.l,12,top,0x6d7070)
 let cap=[[7833.75,5168.6],[7832.6,5173.75],[7841.1,5173.65],[7841.1,5168.6]];flat(cap,15.7,0x63676b);ceiling(cap,top,0x8b8e8f);around(cap,(x,z,l,nx,nz)=>strip('shell',x,z,l,nx,nz,top,15.7,nz<-.5?0x8b8e8f:CHARCOAL))
 upright(w,1.95,12.95,3.6,.68,'Checkers','#35c0bd',-.1);board(w,1.9,10.65,2.1,.72,'LiquorShop',-.1)
 // the recess beside it, with a door on each side
 let b=front([7841,5170.4],[7844.2,5170.4]),r=front([7844.2,5170.4],[7844.2,5172.4]);b.wall(0,b.l,low,11.7,DARK);r.wall(0,r.l,low,11.7,DARK)
 let g=5.95;for(let [S,u,c] of [[e,.95,0x8a5c2e],[b,1.9,0xb8242a]]){S.slab(u-.55,u+.55,0,.06,g-.3,g+2.12,0x2b2f31);S.slab(u-.47,u+.47,.05,.09,g-.3,g+2.05,c);S.slab(u+.3,u+.36,.09,.14,g+.95,g+1.1,0xb9bcbd)}
 louvre(e,.35,1.55,g+2.6,g+3.8);b.slab(0,b.l,.02,.06,g+2.42,g+2.47,0xc9cccd)}

// the wall behind the ramp, dark below and white above, and the white roof edge that comes back out over the recess
function behind(){
 let H=front([7844.2,5172.4],[7861,5172]),mid=11.5,top=13.42,J=front([7841.05,5173.75],[7847.6,5173.2]),K2=front([7847.6,5173.2],[7849.3,5172.3])
 H.wall(0,H.l,4.4,mid,DARK);H.wall(0,H.l,mid,top,WHITE);louvre(H,2.4,3.9,10.55,11.3);louvre(H,13.1,13.7,12.1,12.6);H.slab(8.6,8.75,0,.25,11.15,11.3,0xe9e8e4)
 let y0=12.35,y1=13.1,q=(S,u0,u1,o0,a,o1,b,way,c=WHITE)=>face('shell',[S.P(u0,o0,a),S.P(u1,o0,a),S.P(u1,o1,b),S.P(u0,o1,b)],way,c)
 for(let S of [J,K2]){S.wall(0,S.l,y0,y1,WHITE);q(S,0,S.l,0,y1,-.5,top+.1,[S.nx,1,S.nz],0xf6f5f1);q(S,0,S.l,-.5,top+.1,-1.3,top+.1,UP,0xf6f5f1);q(S,0,S.l,0,y0,-.9,11.7,[S.nx*.4,-1,S.nz*.4],CREAM)}
 ceiling([J.at(0,-.9),J.at(J.l,-.9),K2.at(K2.l,-.9),[7849.3,5170.2],[7841,5170.2]],11.7,CREAM)}

// the ramp for cars, the wall on the street that grows in steps beside it, and the long low front of the car park
function front2(){
 let y=x=>5.3+(x-7846)*2.4/19.5,p=[7846,7852.5,7859,7865.5],zs=x=>[5172.45,x<7849.5?5178.4:S1.at(x-7849.4,-.24)[1]]
 p.slice(1).forEach((b,i)=>{let a=p[i],[z0,z1]=zs(a),[z2,z3]=zs(b);face('shell',[[a,y(a),z0],[a,y(a),z1],[b,y(b),z3],[b,y(b),z2]],UP,0x8e8c87,18)})
 let foot=front([7846,5178.4],[7849.6,5178.4]);face('shell',[[7846,4.6,5178.4],[7849.6,4.6,5178.4],[7849.6,y(7849.6),5178.4],[7846,y(7846),5178.4]],[0,0,1],0x8e8c87);foot.slab(0,.05,-6,0,4.6,5.3,0x8e8c87,'shell')
 // the gate of steel mesh at the top stands open
 for(let [a,b] of [[[7857,5172.6],[7859.8,5172.75]],[[7857,5177.9],[7859.8,5178.05]]]){let G=front(a,b),f=y(7857)+.05;for(let u of [0,G.l/2,G.l])G.slab(u-.03,u+.03,-.03,.03,f,f+2,0x9aa0a2);for(let v of [f+.02,f+.95,f+1.95])G.slab(0,G.l,-.025,.025,v,v+.05,0x9aa0a2);G.rail(0,G.l,f,f+2,0x9aa0a2,0,16)}
 // the wall: from nothing up in two steps, then a dark beam and a white band over openings with pierced bricks
 let step=[[0,5],[1.25,5.95],[2.85,5.95],[3.8,7.2],[5.6,7.2],[6.65,8.9]],end=S1.l
 plate(S1,[[0,4.4],...step,[end,8.9],[end,7.5],[10.7,7.5],[9.1,7.05],[9.1,4.2]],0,DARK,step);plate(S1,[[6.65,8.9],[6.65,11],[end,11],[end,8.9]],.03,WHITE,[[6.65,8.9],[6.65,11],[end,11]],.3)
 let C1=front(S1.at(end),S2.at(0));C1.slab(0,C1.l,-.27,0,7.5,8.9,DARK,'shell');C1.slab(0,C1.l,-.27,.03,8.9,11,WHITE,'shell');S2.slab(0,S2.l,-.3,0,7.5,8.9,DARK,'shell');S2.slab(0,S2.l,-.27,.03,8.9,11,WHITE,'shell')
 let pierced=(S,a,b,o=-.62)=>{S.wall(a,b,4,7.5,0x33383a,{o,type:19,win:[round((b-a)/.24),14,.062,.05]});S.slab(a,b,o-.3,o-.24,4,CEILING,0x5f6466,'shell')}
 let pillar=(S,a,b,d=.5)=>{S.slab(a,b,-d,.01,4,7.5,WHITE,'shell')}
 pierced(S1,9.1,end);S1.slab(9.1,end,-.62,-.24,7.4,7.5,DARK,'shell');pillar(S1,end-.75,end);pierced(S2,0,5)
 for(let [a,b,d] of [[0,.4],[5,5.7],[9.5,10.5,1.4],[10.6,11.3],[15,15.6],[20.6,21.2],[24.7,25.3],[28.4,29],[33.9,S2.l]])pillar(S2,a,b,d)
 for(let [a,b] of [[11.3,15],[15.6,20.6],[21.2,24.7],[25.3,28.4],[29,33.9]]){pierced(S2,a,b);let g=gnd(...S2.at((a+b)/2,.3));S2.slab(a,b,-.6,-.06,3.9,g+.5,SLATE,'shell')}
 // the way in: its height on a bar that hangs from the beam
 S2.slab(5.8,9.4,-.2,-.12,7.02,7.16,0xe4b92a);for(let u=6;u<9.3;u+=.5)S2.slab(u,u+.25,-.21,-.11,7.01,7.17,0x222426);for(let u of [6.1,9.1])S2.slab(u-.02,u+.02,-.18,-.14,7.16,7.5,0x555a5c)
 {let [x,z]=S1.at(16.2,.03);S1.slab(15.7,16.7,.24*0,.05,7.9,8.95,0x2c8a4c)}}

// the deck behind the wall with the doors for deliveries, and the car park under it and under the hall
const YARD_=[[7861,5172],[7867.5,5166.5],[7880.5,5166.5],[7888.5,5176],[7903.5,5176.5]] // the building along the deck
const PARK=[[7861.4,5152],[7903.2,5152],[7903.2,5181.6],[7868.9,5180.1],[7868.9,5172.5],[7861.4,5172.5]]
const PILLARS=[7863.9,7871.4,7878.9,7886.4,7893.9,7901.4].map(x=>[x,5157.5]).concat([[7863.9,5168.4],[7871.4,5168.4],[7881,5168.4],[7888.5,5168.4],[7896,5168.4]])
function yard(){
 flat([[7861,5172.4],...YARD_,[7903.3,5181.8],S2.at(0,-.2),S1.at(S1.l,-.2),[7865.5,5178.7],[7865.5,5172.4]],YARD,0x8f8d88,18)
 YARD_.slice(1).forEach((q,i)=>{let S=front(YARD_[i],q);S.wall(0,S.l,YARD-.1,11.4,DARK);S.wall(0,S.l,11.4,13.42,WHITE)
  if(i===1){for(let u of [2.2,7.2]){S.slab(u-.12,u+3.72,0,.1,YARD,YARD+3.4,0x9aa0a2);S.wall(u,u+3.6,YARD,YARD+3.25,0xb9bcbb,{o:.12,type:6});S.slab(u-.1,u+3.7,.1,.9,YARD+3.5,YARD+3.6,0x5b6064)}}
  if(i===2){S.slab(3,4.1,0,.07,YARD,YARD+2.1,0x55595c);louvre(S,6,8.4,9.6,10.6)}
  if(i===3)for(let u of [1.5,3,4.5])S.slab(u-.6,u+.6,.3,1.3,YARD+.05,YARD+1.25,0x2f6b3f)})
 // below
 ceiling([[7861.4,5152],[7903.2,5152],[7903.2,5181.9],[7868.6,5180.3],[7866.6,5178.9],[7866.6,5172.5],[7861.4,5172.5]],CEILING,0xbab8b1)
 PARK.forEach((p,i)=>{let q=PARK[(i+1)%6];if(i===2)return;let S=front(p,q,-1);S.wall(0,S.l,3.8,5.9,0x8d8f8e);S.wall(0,S.l,5.9,CEILING,0xd6d4cc);S.slab(0,S.l,0,.04,5.86,5.94,0xe0b52c)})
 for(let [x,z] of PILLARS){let f=grid(x,z,1,0),g=gnd(x,z);box_('shell',f,0,0,3.9,.45,CEILING-3.9,.45,0xcfcdc5);box_('trim',f,0,0,g+.3,.47,.9,.47,0xe0b52c);for(let k of [.45,.85])box_('trim',f,0,0,g+k,.48,.16,.48,0x26292b);block_(x,z,x,z,.3)}
 for(let z of [5160.4,5176.6])for(let x=7865;x<7902;x+=6.2)if(z<5170||x>7870)box_('trim',grid(x,z,1,0),0,0,CEILING-.09,1.5,.09,.16,0xfffbea,13)
 for(let z of [5158.2,5174.4]){let a=z<5170?7861.6:7869.1;bar([a,CEILING-.22,z],[7903,CEILING-.22,z],.12,0x8f3b34)}}

// ================================================================ the roofs behind, and the plain side to the river
function roofs(){
 let g=grid(7860,5112,1,0),y=13.4
 flat([[7860,5105.6],[7902.5,5107],[7905.4,5113.9],[7904.4,5134],[7903.6,5134],[7903.6,5112],[7860,5112]],13.9,ROOF);for(let a of [5,12.5,20,27.5,35]){box_('shell',g,a,-2.4,13.9,4.2,.35,2.2,0xd9d7d0);box_('trim',g,a,-2.4,14.25,4,.12,2,0x8fa6b0,13)}
 around(HALL,(x,z,l,nx,nz)=>strip('shell',x,z,l,nx,nz,y-.1,14.6,WHITE));hip(g,-.2,43.8,-.2,53.8,14.6,.8,0xecebe5,10,22,22)
 flat([[7903.6,5134],[7904.4,5134],[7904.1,5139.4],[7905.7,5141.7],[7906,5165.6],[7903.6,5165.6]],y,ROOF)
 flat([[7860,5165.6],[7906,5165.6],[7906.2,5176.4],[7903.6,5176.5],[7888.5,5176],[7880.5,5166.5],[7867.5,5166.5],[7861,5172],[7860,5172]],y,ROOF)
 for(let [a,b,w,d,h] of [[3,57,2.4,1.6,1.3],[24,57,3,1.8,1.5],[34,58,3.4,2.2,1.6],[40,57.5,2,2,1.2]]){box_('shell',g,a,b,y,w,h,d,0xc3c6c5);turned('trim',...g.at(a,b),[[.5,y+h],[.5,y+h+.15],[.01,y+h+.16]],10,0x55595c)}
 for(let [a,b] of [[-14.5,42],[-12,42.8],[-7,20],[-6.8,31]])box_('shell',g,a,b,y,1.9,1.1,.95,0xb5b9ba)
 let side=[F,[7905.5,5114],[7904.1,5139.4],[7905.7,5141.7],[7906.3,5179.3],[7903.1,5182]]
 side.slice(1).forEach((q,i)=>{let S=front(side[i],q,-1),top=i<1?13.95:i>3?11:13.42;S.wall(0,S.l,3.4,8.9,DARK);S.wall(0,S.l,8.9,top,WHITE);if(i===1||i===3)for(let u=4;u<S.l-3;u+=7.4){louvre(S,u,u+2,9.6,10.5);S.slab(u-1.6,u-1.48,0,.12,3.6,top,0xd5d3cb)}})
 {let S=front([7906.2,5176.4],[7903.1,5176.5],-1);S.wall(0,S.l,YARD,13.42,WHITE)}}

// ================================================================ what carries feet and wheels
function carryAll(){
 let on=(S,u0,u1,o0,o1,y0,y1=y0,fill=true)=>carry(S.at((u0+u1)/2,o0),S.at((u0+u1)/2,o1),y0,y1,u1-u0,fill)
 on(W,27.6,34.4,-.1,-4.7,TERRACE);on(W,34.4,39,2.8,-4.7,TERRACE);on(FIRST,.3,4.7,1.6,0,6.9,LAND);carry([7856.7,5104.9],[7856.7,5110.7],LAND,LAND,2.7)
 on(LEFT,0,LEFT.l,0,-2,LAND,TERRACE);on(RIGHT,0,RIGHT.l,0,-3.2,LAND,TERRACE);carry([7860.7,5104.9],[7860.7,5113],TERRACE,TERRACE,5.4)
 on(E,2,32.4,WALL,-4.7,TERRACE);on(E,32.4,40,-2.6,-4.7,TERRACE);on(E,32.4,40,WALL+.15,-2.6,7.4,TERRACE);on(E,40,45.3,WALL,-4.7,TERRACE);on(E,45.3,56.9,-1.7,-4.7,TERRACE)
 on(PORCH,.75,3.6,.5,-1.9,7.45,TERRACE);on(PORCH,.3,4.4,-1.9,-3.6,TERRACE);on(PORCH,4.55,5.5,1,-1,7.3,8.5);on(V,4.4,7.6,2,0,6.9)
 carry([7846,5175.4],[7865.5,5175.4],5.3,7.7,6);carry([7865.5,5174.2],[7903.4,5174.2],YARD,YARD,16,false);carry([7861.3,5169.2],[7865.5,5169.2],YARD,YARD,6.2,false);carry([7861.3,5159],[7903.3,5159],YARD,YARD,14.4,false)}
// what stops a car on the street and in the car park, and what stops one up on the ramp and the deck
const STREET=[[[7901.3,5061.2],[7866.1,5059.8],[7858.9,5066],[7858.4,5104.8],[7855.4,5104.9],[7853.8,5105.2],[7853.8,5109.7],[7853.4,5110.9],[7829.2,5164.3],[7829.8,5168.4],[7832.4,5170],[7832.7,5173.6],[7841,5173.5],[7841,5170.4],[7844.2,5170.4],[7844.2,5172.4],[7861.4,5172]],
 [[7868.9,5172.5],[7861.4,5172.5],[7861.4,5152],[7903.2,5152],[7903.2,5181.6]],[[7868.9,5172.5],[7868.9,5180.2]],[S1.at(1),S1.at(S1.l),S2.at(0),S2.at(5.6)],[S2.at(9.6,-1.4),S2.at(9.6),S2.at(S2.l),[7906.3,5179.3],[7905.7,5141.7],[7904.1,5139.4],[7905.5,5114],F,G,H]]
const ALOFT=[[[[7846,5172.5],[7861,5172.1],[7867.5,5166.6],[7880.5,5166.6],[7888.5,5176.1],[7903.3,5176.6],[7903.3,5181.5],S2.at(0,-.35),S1.at(S1.l,-.35)],7.2,12],[[S1.at(1,-.3),S1.at(S1.l,-.3)],4.8,11],[[[7846,5172.5],[7861,5172.1]],4.8,12]]

function draw(){
 level(0);north();corner();tower();terrace();edge();liquor();behind();front2();yard();roofs()
 for(let [line,lo,hi] of ALOFT)line.slice(1).forEach((q,i)=>furniture.push([...line[i],...q,.12,false,false,lo,hi]))}

// ================================================================ called by city/city.js when a square has loaded
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i!==15||j!==10||data.riverside)return;data.riverside=true
 let b=data.B.find(b=>b[3]==='Riverside Centre');if(!b)return
 b[0]=3;b.paint=WHITE;b.draw=draw;b.carWalls=STREET.flatMap(l=>l.slice(1).map((q,k)=>[l[k],q]));carryAll()
 // the floor of the car park with its bays, and some cars
 CITY.carve(data.ground,[7500,5000,8000,5500],[[4,PARK],[4,[S2.at(5.7,-.4),S2.at(9.5,-.4),S2.at(9.5,.1),S2.at(5.7,.1)]]])
 let luck=(x,z)=>{let v=Math.sin(x*12.9898+z*78.233)*43758.5453;return v-Math.floor(v)},rows=[[5152.2,5157.2,7861.6,7903,Math.PI],[5163.4,5168.3,7861.6,7872,0],[5163.4,5168.3,7881.2,7898,0],[5168.5,5173.4,7881.2,7898,Math.PI]]
 for(let [z0,z1,x0,x1,r] of rows){let n=Math.floor((x1-x0)/2.55);for(let k=0;k<=n;k++)(data.marks??=[]).push([x0+k*2.55,(z0+z1)/2,0,z1-z0,.1,0]);for(let k=0;k<n;k++){let x=x0+(k+.5)*2.55;if(PILLARS.some(p=>hypot(p[0]-x,p[1]-(z0+z1)/2)<1.6))continue;if(luck(x,z0)<.55)(data.cars??=[]).push([x,(z0+z1)/2,r])}}
 for(let k of ['trees','things','lamps','walls','signs'])if(data[k])data[k]=data[k].filter(q=>!inside_(q[0],q[1],SITE))})
// the ground it stands on, with the steps
const SITE=[[7866.1,5059.6],[7857.6,5064],[7858,5104.6],[7853.4,5105],[7853,5111],[7828.8,5164.4],[7829.2,5169],[7832.3,5173.8],[7844,5174],[7849,5178.5],[7868.4,5180.6],[7903.3,5182.2],[7906.6,5179.4],[7905.8,5114],[7904.2,5064.2],[7901.4,5061]]
const inside_=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
}
