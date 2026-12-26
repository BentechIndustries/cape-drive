'use strict'
// The South African College of Music, across Baxter Road from the Baxter Theatre: the brick block of 1973 with two glass
// roofs, the round Chisholm hall behind it, and Strubenholm, the white house of the 1890s with its gables and its tower.
// Set out from an aerial picture and Street View, by eye. Heights are estimates. None of the pictures are in the game.
// Loaded after city/baxter.js, whose walkway goes on along this side of the road.
{
const M=CITY.mason,Q=CITY.placeKit(),{lay,near,bare,big,deliver,inside,MAP}=Q
const {face,glazed,at3,ahead,aside,up,opening}=M
// a runs from the back of the brick block to Baxter Road, b along the road to the south
const G=M.grid(7855.5,4452.4,.9716,.2366)
const TOP=27.2,FLOOR=23.7,DRUM=28.6 // the roof of the block, the floor of the house, the edge of the round hall
const BRICK=0x97816c,PALE=0xa48e79,CONCRETE=0xb9b1a6,NIGHT=0x1b1d20,TAR=0x55565a,GLASS=0x9fb4c0
const WALLS=0xe9e4d8,STONE=0xb09a7a,SLATE=0x4d4a49,BARGE=0x2c4a5e,SHUTTER=0x6b3f28,TRIM=0xf4f2ec
const HALL=[7821.7,4499.4],R=11.7

// ---------------------------------------------------------------- the ground
lay(MAP,22,[G.at(25.4,-3),G.at(32.8,-3),G.at(32.8,30),G.at(25.4,45)],[G.at(17,44),G.at(27.4,43),G.at(27.2,46.4),G.at(17,57)])
lay(MAP,4,[[7798.4,4454],[7830,4461.5],[7826,4482.5],[7801,4475.5]])
bare(MAP,7798,7831,4452,4482);bare(MAP,7809.5,7834,4487,4511.5);bare(MAP,7843,7882,4452,4514);bare(MAP,7797,7849,4441,4479)
const ROADSIDE=[[7780,4500],[7780,4516],[7861,4520.5],[7885.6,4500],[7886.6,4452],[7892,4428],[7870,4424],[7872,4452],[7850,4511]]

// ---------------------------------------------------------------- pieces
const way=out=>[out[0]*G.ux-out[1]*G.uz,0,out[0]*G.uz+out[1]*G.ux]
const wall=(p,q,y0,y1,out,colour=BRICK,type=20,kind='shell')=>face(kind,[at3(G,...p,y0),at3(G,...q,y0),at3(G,...q,y1),at3(G,...p,y1)],way(out),colour,type)
const box=(a0,a1,b0,b1,y0,y1,colour,type=8,kind='trim')=>M.box_(kind,G,(a0+a1)/2,(b0+b1)/2,y0,a1-a0,y1-y0,b1-b0,colour,type)
const under=(a,b)=>gnd(...G.at(a,b))
const sides=p=>p.map((q,i)=>{let r=p[(i+1)%p.length],l=Math.hypot(r[0]-q[0],r[1]-q[1]);return {p:q,q:r,l,e:[(r[0]-q[0])/l,(r[1]-q[1])/l],out:[(r[1]-q[1])/l,(q[0]-r[0])/l]}})
const move=(p,e,t,out=[0,0],d=0)=>[p[0]+e[0]*t+out[0]*d,p[1]+e[1]*t+out[1]*d]

// ---------------------------------------------------------------- the brick block
const BLOCK=[[0,0],[25.7,0],[25.7,44.6],[18.2,44.6],[18.2,51.2],[8.7,51.2],[8.7,60.5],[-1,60.5],[-1,51.2],[0,51.2]]
function strips({p,q,l,e,out}){ // two floors of long low windows under hoods of concrete, and small ones by the ground
 if(l<4)return;let n=Math.max(1,Math.round(l/4.9)),w=l/n
 for(let i=0;i<n;i++){let c=(i+.5)*w,half=Math.min(1.9,w*.38);for(let y of [TOP-6.1,TOP-2.7]){let A=move(p,e,c-half,out,.03),B=move(p,e,c+half,out,.03);if(y<Math.max(under(...A),under(...B))+.5)continue
   glazed('trim',[at3(G,...A,y),at3(G,...B,y),at3(G,...B,y+.75),at3(G,...A,y+.75)],way(out),3,1,NIGHT)
   let C=move(p,e,c,out,.12);wall(move(p,e,c-half-.25,out,.3),move(p,e,c+half+.25,out,.3),y+.75,y+1,out,CONCRETE,8,'trim')
   box(C[0]-Math.abs(e[0])*(half+.25)-.18*Math.abs(out[0]),C[0]+Math.abs(e[0])*(half+.25)+.18*Math.abs(out[0]),C[1]-Math.abs(e[1])*(half+.25)-.18*Math.abs(out[1]),C[1]+Math.abs(e[1])*(half+.25)+.18*Math.abs(out[1]),y+.75,y+1,CONCRETE)}
  if(i%2===0&&out[0]>.5&&l>20){let y=Math.max(under(...move(p,e,c-1,out,.6)),under(...move(p,e,c+1,out,.6)))+.95;for(let t of [-.95,.15]){let A=move(p,e,c+t,out,.03),B=move(p,e,c+t+.75,out,.03);glazed('trim',[at3(G,...A,y),at3(G,...B,y),at3(G,...B,y+1.15),at3(G,...A,y+1.15)],way(out),1,1,NIGHT)}}}}
function skylight(a,b){ // eight sides, and a shallow roof of glass over them
 let c=[[-6.4,-3.4],[-3.4,-6.4],[3.4,-6.4],[6.4,-3.4],[6.4,3.4],[3.4,6.4],[-3.4,6.4],[-6.4,3.4]].map(q=>[a+q[0],b+q[1]])
 for(let {p,q,out,l} of sides(c)){wall(p,q,TOP-.1,TOP+.35,out,CONCRETE,8);glazed('shell',[at3(G,...p,TOP+.35),at3(G,...q,TOP+.35),at3(G,...q,TOP+1.7),at3(G,...p,TOP+1.7)],way(out),Math.round(l/1.3),1,0xe6e8e8)
  let g=t=>[a+(t[0]-a)*.22,b+(t[1]-b)*.22];face('shell',[at3(G,...p,TOP+1.7),at3(G,...q,TOP+1.7),at3(G,...g(q),TOP+3),at3(G,...g(p),TOP+3)],[way(out)[0],3,way(out)[2]],GLASS,19,[Math.round(l/1.7),3,.06,.3])}
 M.flat(c.map(t=>G.at(a+(t[0]-a)*.22,b+(t[1]-b)*.22)),TOP+3,0xc9d6dc)}
function block_(){
 for(let s of sides(BLOCK)){let lo=Math.min(under(...move(s.p,s.e,0,s.out,.4)),under(...move(s.q,s.e,0,s.out,.4)))-1.2;wall(s.p,s.q,lo,TOP,s.out);strips(s);let c=move(s.p,s.e,s.l/2,s.out,-.12),u=Math.abs(s.e[0])*s.l/2+Math.abs(s.out[0])*.2,v=Math.abs(s.e[1])*s.l/2+Math.abs(s.out[1])*.2;box(c[0]-u,c[0]+u,c[1]-v,c[1]+v,TOP,TOP+.3,PALE,20,'shell')}
 M.flat(BLOCK.map(q=>G.at(...q)),TOP-.1,TAR)
 skylight(12.6,16.4);skylight(12.4,35.7);box(8.6,16.6,22.7,29.4,TOP-.1,TOP+1.2,0xe4e4e0,8,'shell')
 // the pipes of the air conditioning
 for(let [a0,a1,b0,b1] of [[2.6,4.4,17,21.4],[2.6,6.3,16.4,17.6],[2.2,4,42,45]])box(a0,a1,b0,b1,TOP,TOP+.9,0xd8d8d4)
 // a stair in its shell of upright concrete, which hangs over the slope
 let [x,z]=G.at(13.2,56);M.turned('shell',x,z,[[1.4,18.6],[2.6,20],[2.6,TOP-.6]],8,CONCRETE,8);M.flat(Array.from({length:8},(_,i)=>[x+2.6*Math.cos(i*Math.PI/4),z+2.6*Math.sin(i*Math.PI/4)]),TOP-.6,TAR)
 for(let i=0;i<16;i++){let t=i*Math.PI/8;M.box_('trim',G,13.2+2.5*Math.cos(t),56+2.5*Math.sin(t),20,.16,TOP-20.4,.16,0xcfc8bd)}
 box(12.4,14,51,54,20.2,TOP-1,BRICK,20,'shell')}

// ---------------------------------------------------------------- the round hall
function hall(){
 let [X,Z]=HALL,N=36,P=(r,i)=>[X+r*Math.cos(i*2*Math.PI/N),Z+r*Math.sin(i*2*Math.PI/N)]
 for(let i=0;i<N;i++){let a=P(R,i),b=P(R,i+1),m=(i+.5)*2*Math.PI/N,n=[Math.cos(m),0,Math.sin(m)],lo=Math.min(gnd(...a),gnd(...b))-1,F=(y0,y1,colour,type,r=0)=>face('shell',[[a[0]+n[0]*r,y0,a[1]+n[2]*r],[b[0]+n[0]*r,y0,b[1]+n[2]*r],[b[0]+n[0]*r,y1,b[1]+n[2]*r],[a[0]+n[0]*r,y1,a[1]+n[2]*r]],n,colour,type)
  F(lo,DRUM,BRICK,20);F(DRUM,DRUM+.25,PALE,20)
  if(i%4<2)glazed('trim',[[a[0]+n[0]*.03,DRUM-1.7,a[1]+n[2]*.03],[b[0]+n[0]*.03,DRUM-1.7,b[1]+n[2]*.03],[b[0]+n[0]*.03,DRUM-1,b[1]+n[2]*.03],[a[0]+n[0]*.03,DRUM-1,a[1]+n[2]*.03]],n,2,1,NIGHT)
  let u=P(5.7,i),v=P(5.7,i+1);glazed('shell',[[u[0],DRUM,u[1]],[v[0],DRUM,v[1]],[v[0],DRUM+1.5,v[1]],[u[0],DRUM+1.5,u[1]]],n,1,1,0x8fa39a)}
 let ring=r=>Array.from({length:N},(_,i)=>P(r,i));M.level(0);M.flat(ring(R),DRUM-.05,TAR);M.flat(ring(5.95),DRUM+1.55,0xd9c6b9);M.turned('shell',X,Z,[[5.95,DRUM+1.4],[5.95,DRUM+1.55]],N,0xc9b8ac)
 M.box_('trim',G,-25.5,58.5,DRUM,2.2,1,3.4,0xdededa)}

// ---------------------------------------------------------------- Strubenholm
// a gabled wing over a0..a1, b0..b1. along 'a' or 'b': where the ridge runs. hips: an end that has a slope and no gable, as [first, last]
function wing(a0,a1,b0,b1,eaves,rise,along,hips=[0,0]){
 let A=along==='a',m=A?(b0+b1)/2:(a0+a1)/2,y0=Math.min(...[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>under(...q)))-1,E=FLOOR+eaves,o=.45,w=A?(b1-b0)/2:(a1-a0)/2,l0=A?a0:b0,l1=A?a1:b1
 for(let {p,q,out} of sides([[a0,b0],[a1,b0],[a1,b1],[a0,b1]])){wall(p,q,y0,FLOOR+.9,out,STONE,25);wall(p,q,FLOOR+.9,E,out,WALLS,8)}
 let P=(l,s,t)=>A?at3(G,l,m+s*(w+(1-t)*o),E-o*rise/w*(1-t)+t*rise+(t?0:0)):at3(G,m+s*(w+(1-t)*o),l,E-o*rise/w*(1-t)+t*rise),side=s=>A?way([0,s]):way([s,0]),end=s=>A?way([s,0]):way([0,s])
 let in0=hips[0]?w*.8:0,in1=hips[1]?w*.8:0,L0=l0-o,L1=l1+o
 for(let s of [-1,1]){let n=side(s);face('shell',[P(L0,s,0),P(L1,s,0),P(L1-(in1&&in1+o),0,1),P(L0+(in0&&in0+o),0,1)],[n[0]*rise,w,n[2]*rise],SLATE,11)}
 for(let [k,l,L,s,i] of [[0,l0,L0,-1,in0],[1,l1,L1,1,in1]]){let n=end(s)
  if(i){face('shell',[P(L,-1,0),P(L,1,0),P(L-s*(i+o),0,1)],[n[0]*rise,w,n[2]*rise],SLATE,11);continue}
  let c=(t,h)=>A?at3(G,l,m+t*w,E+h):at3(G,m+t*w,l,E+h);face('shell',[c(-1,0),c(1,0),c(0,rise)],n,WALLS,8)
  for(let t of [-1,1]){let b=P(L,t,0),r=P(L,0,1);face('trim',[b,r,[r[0],r[1]-.38,r[2]],[b[0],b[1]-.38,b[2]]],n,BARGE,8);face('trim',[b,r,[r[0],r[1]-.38,r[2]],[b[0],b[1]-.38,b[2]]],n.map(v=>-v),BARGE,8)}}}
// a tall window with brown shutters. out: the way the wall faces
const sash=(a,b,out,y,w=1,h=2)=>{let [x,z]=G.at(a+out[0]*.01,b+out[1]*.01),n=way(out);opening(x,z,FLOOR+y,w,h,n[0],n[2],TRIM,{round:false,nxw:2,nyw:2,rim:.12});for(let s of [-1,1]){let u=[-out[1]*s,out[0]*s],c=[a+u[0]*(w*.78+.1)+out[0]*.09,b+u[1]*(w*.78+.1)+out[1]*.09];box(c[0]-Math.abs(u[0])*w*.25-.04*Math.abs(out[0]),c[0]+Math.abs(u[0])*w*.25+.04*Math.abs(out[0]),c[1]-Math.abs(u[1])*w*.25-.04*Math.abs(out[1]),c[1]+Math.abs(u[1])*w*.25+.04*Math.abs(out[1]),FLOOR+y,FLOOR+y+h,SHUTTER,21)}}
const chimney=(a,b,y)=>{box(a-.55,a+.55,b-.4,b+.4,FLOOR+6,FLOOR+y,TRIM);box(a-.7,a+.7,b-.55,b+.55,FLOOR+y,FLOOR+y+.25,TRIM);for(let s of [-.28,.28])M.turned('trim',...G.at(a+s,b),[[.2,FLOOR+y+.25],[.17,FLOOR+y+.9]],8,TRIM)}
function house(){
 M.level(0)
 wing(-56.6,-40,4.4,13.4,6.2,4.4,'a');wing(-40.4,-31,-1,16.7,7.2,5.2,'b');wing(-31.6,-10,2.8,13,7.2,5,'a',[0,1]);wing(-19.8,-9.8,6,28.4,7.2,4.8,'b',[0,1])
 wing(-51,-44,12.8,18.5,3.4,3.2,'b');wing(-35.2,-28.4,15.8,22.3,3.4,3.4,'a');wing(-18.4,-10.6,26.6,30,6.6,2.6,'a',[1,1])
 // the tower with its battlements
 {let y=FLOOR+14.6;box(-24,-18.6,13.6,19,FLOOR-3,y,WALLS,8,'shell');for(let v of [FLOOR+7.6,y-.9])box(-24.2,-18.4,13.4,19.2,v,v+.25,TRIM);box(-24.25,-18.35,13.35,19.25,y,y+.5,TRIM,8,'shell');box(-23.6,-19,14,18.6,y+.5,y+.52,TAR)
  for(let i=0;i<5;i++)for(let [a,b] of [[-23.9+i*1.3,13.6],[-23.9+i*1.3,19],[-24,13.7+i*1.3],[-18.6,13.7+i*1.3]])box(a-.35,a+.35,b-.3,b+.3,y+.5,y+1.35,TRIM)
  for(let [a,b,o] of [[-21.3,19,[0,1]],[-24,16.3,[-1,0]],[-18.6,16.3,[1,0]],[-21.3,13.6,[0,-1]]])for(let t of [-.5,.5]){let [x,z]=G.at(a+Math.abs(o[1])*t+o[0]*.01,b+Math.abs(o[0])*t+o[1]*.01),n=way(o);opening(x,z,FLOOR+11.2,.6,1.9,n[0],n[2],TRIM,{round:false,nxw:1,nyw:2,rim:.12})}}
 // a bay window high on the gable to the court, and a low front with battlements beside it
 {let [x,z]=G.at(-34.4,17);M.turned('trim',x,z,[[.2,FLOOR+3.3],[1.35,FLOOR+4.2],[1.35,FLOOR+6.7],[.1,FLOOR+7.5]],8,TRIM);sash(-34.4,18.2,[0,1],4.4,.6,1.9)}
 box(-43.8,-40.6,13,15.4,FLOOR-1.5,FLOOR+3.8,WALLS,8,'shell');for(let i=0;i<4;i++)box(-43.8+i*.95,-43.3+i*.95,15.1,15.4,FLOOR+3.8,FLOOR+4.4,TRIM)
 for(let a of [-54.5,-49.5,-45.5])for(let y of [1.1,4])if(y>3||a<-52)sash(a,13.4,[0,1],y,.9,1.7);for(let a of [-54,-50,-46,-42.5])for(let y of [1,4])sash(a,4.4,[0,-1],y,1,1.9)
 sash(-38.6,16.7,[0,1],1,1,2.2);sash(-38.6,16.7,[0,1],4.5,1,1.9);for(let a of [-37.7,-33.7])for(let y of [1,4.6])sash(a,-1,[0,-1],y,1.1,2)
 for(let a of [-28,-24,-20])for(let y of [.9,4.6])sash(a,2.8,[0,-1],y,1.1,2);for(let b of [8.5,14,19,24.5])for(let y of [.9,4.6])sash(-9.8,b,[1,0],y,1.1,2)
 for(let b of [21.5,25])for(let y of [.9,4.6])sash(-19.8,b,[-1,0],y,1,1.9);for(let a of [-16.5,-12.6])for(let y of [.9,4.4])sash(a,30,[0,1],y,1,1.9)
 for(let [a,b,h] of [[-48.6,9,12],[-38,3,13.6],[-30.4,8,13.6],[-21.4,8,13.6],[-14.8,9.6,13.6],[-14.6,15,13.4],[-14,28.6,11.4],[-47.5,18.2,7.6]])chimney(a,b,h)
 // the veranda on its plinth of stone, round the corner to Baxter Road: round columns under a flat roof
 let foot=(a0,a1,b0,b1)=>Math.min(under(a0,b0),under(a1,b0),under(a1,b1),under(a0,b1))-.8
 box(-31,-6.6,-.1,2.8,foot(-31,-6.6,-.1,2.8),FLOOR+.1,STONE,25,'shell');box(-9.8,-6.6,2.8,20.6,foot(-9.8,-6.6,2.8,20.6),FLOOR+.1,STONE,25,'shell')
 box(-31,-6.3,-.4,2.8,FLOOR+3.5,FLOOR+3.85,0x9aa0a2,8,'shell');box(-9.8,-6.3,2.8,20.9,FLOOR+3.5,FLOOR+3.85,0x9aa0a2,8,'shell')
 for(let a=-30.5;a<-6;a+=4.76/1.02){let q=G.at(Math.min(a,-7),.3);M.turned('trim',...q,[[.38,FLOOR+.1],[.38,FLOOR+.3],[.25,FLOOR+.42],[.2,FLOOR+3.2],[.33,FLOOR+3.4],[.33,FLOOR+3.5]],10,TRIM);furniture.push([...q,...q,.28,false])}
 for(let b of [4.8,9.2,13.6,20.2]){let q=G.at(-7,b);M.turned('trim',...q,[[.38,FLOOR+.1],[.38,FLOOR+.3],[.25,FLOOR+.42],[.2,FLOOR+3.2],[.33,FLOOR+3.4],[.33,FLOOR+3.5]],10,TRIM);furniture.push([...q,...q,.28,false])}
 // the glass way in between the house and the block
 box(-6.4,0,9.6,14.6,Math.min(under(-6,9.6),under(0,9.6))-1,FLOOR-1.6,STONE,25,'shell');box(-7,.2,9,15.2,FLOOR+2.2,FLOOR+2.5,0xe4e4e0,8,'shell');for(let b of [9.6,14.6])glazed('shell',[at3(G,-6.4,b,FLOOR-1.6),at3(G,0,b,FLOOR-1.6),at3(G,0,b,FLOOR+2.2),at3(G,-6.4,b,FLOOR+2.2)],way([0,b<10?-1:1]),5,2,0x33373a)}

// ---------------------------------------------------------------- the walkway under domes on this side of the road
for(let i=0;i<12;i++){let [x,z]=G.at(28.2,8.6+i*3.1),K=Q.frame(x,z,103.7);near(K,0,0,3,()=>CITY.baxterBay(K,x,z,2.9))}
// ---------------------------------------------------------------- trees
for(let [x,z,h,w] of [[7836.6,4491,11,11],[7836,4511.6,12,12],[7860,4511,10,9]])big(x,z,h,w,Q.EVERGREEN)

// ---------------------------------------------------------------- into the squares
const HOUSE=[[[-56.6,4.4],[-40.4,4.4],[-40.4,-1],[-31,-1],[-31,-.1],[-6.6,-.1],[-6.6,20.6],[-9.8,20.6],[-9.8,28.4],[-10.6,28.4],[-10.6,30],[-18.4,30],[-19.8,28.4],[-19.8,19],[-28.4,19],[-28.4,22.3],[-35.2,22.3],[-35.2,16.7],[-40.4,16.7],[-40.6,15.4],[-43.8,15.4],[-44,18.5],[-51,18.5],[-51,13.4],[-56.6,13.4]],[[-6.4,9.6],[0,9.6],[0,14.6],[-6.4,14.6]]]
const line=p=>sides(p).map(({p,q})=>[G.at(...p),G.at(...q)]),round=Array.from({length:16},(_,i)=>[0,1].map(k=>{let t=(i+k)*Math.PI/8;return [HALL[0]+R*Math.cos(t),HALL[1]+R*Math.sin(t)]}))
CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i!==15||j!==8&&j!==9||!data.B||data.music)return;data.music=true
 for(let b of data.B)if(j===8&&b[2].length>60&&Math.hypot(b[2][0][0]-7836.6,b[2][0][1]-4500.5)<2){b[0]=3;b.open=b.route=true;b.draw=()=>{M.level(0);block_();hall();house()};b.carWalls=[...line(BLOCK),...HOUSE.flatMap(line),...round]}
 if(j===8)data.B=data.B.filter(b=>!(b[2].length===4&&Math.hypot(b[2][0][0]-7838.2,b[2][0][1]-4487.2)<1))
 if(data.trees)data.trees=data.trees.filter(([x,z])=>Q.free(x,z,1))
 if(data.walls)data.walls=data.walls.filter(([x,z])=>!inside(ROADSIDE,x,z))
 deliver(data,i*500,j*500)})
}
