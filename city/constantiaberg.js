'use strict' // keeps the names of the functions below out of the game's own
// The top of Constantiaberg and the Elephant's Eye. Where the mast, the buildings, the weather radar and the fences stand is from
// the map (Overture Maps, OpenStreetMap contributors, ODbL), and so is the height of the mast, 146 m. Colours and the heights of the
// rest were judged by eye from aerial pictures and are estimates. The cave is made up: tools/constantiaberg.py cuts its floor into
// the slope where the map has it, and here it gets its rock. The mountain, its paths and its trees come from the same tool.
{
const {sheet,quad4,upward,wall,crate,mesh,add,stone,steel,plain,boulders,rod,stuff}=CITY.table.kit,earth=stuff(textures.coast_sand_01,.5)
const FAR=9000,NEARBY=700
const both=(s,a,b,c,d,colour,size)=>{quad4(s,a,b,c,d,colour,size);quad4(s,a,d,c,b,colour,size)}
const each_=(p,fn)=>p.forEach((a,i)=>fn(a,p[(i+1)%p.length],i))
const lowest=p=>Math.min(...p.map(q=>gnd(...q))),highest=p=>Math.max(...p.map(q=>gnd(...q)))
// a building with a flat roof on the outline p, given clockwise as the map has it. bands: rows of windows, [from, to] above its floor
function block(s,p,high,colour,roof,bands=[],open=null){
 let y0=lowest(p)-1,y=highest(p)+.15,area=p.reduce((t,a,i)=>{let b=p[(i+1)%p.length];return t+a[0]*b[1]-b[0]*a[1]},0);if(area<0)p=[...p].reverse()
 each_(p,(a,b,i)=>{let l=hypot(b[0]-a[0],b[1]-a[1]),n=[(b[1]-a[1])/l,-(b[0]-a[0])/l],P=(t,Y,o=0)=>[a[0]+(b[0]-a[0])*t/l+n[0]*o,Y,a[1]+(b[1]-a[1])*t/l+n[1]*o]
  both(s,P(0,y0),P(l,y0),P(l,y+high),P(0,y+high),colour,.3);solid(...a,...b,.1)
  for(let [lo,hi] of bands){let m=Math.max(1,Math.floor(l/2.4));for(let k=0;k<m;k++){let u=(k+.18)*l/m,v=(k+.82)*l/m;both(s,P(u,y+lo,.04),P(v,y+lo,.04),P(v,y+hi,.04),P(u,y+hi,.04),[.1,.14,.17],.3)}}
  if(open===i)both(s,P(l/2-.6,y-.1,.06),P(l/2+.6,y-.1,.06),P(l/2+.6,y+2.2,.06),P(l/2-.6,y+2.2,.06),[.2,.27,.25],.3)
  wall(s,a,b,[y+high,y+high],[y+high+.5,y+high+.5],.3,colour.map(v=>v*1.12))})
 upward(s,...p.slice(0,4).map(q=>[q[0],y+high+.05,q[1]]),roof,.3);return y+high}
const bars=(list,m,within)=>{if(!list.length)return;let q=new T.InstancedMesh(rod,m,list.length),a=new T.Vector3,b=new T.Vector3,axis=new T.Vector3(0,1,0);list.forEach(([x,y,z,u,v,w,t],i)=>{a.set(x,y,z);b.set(u,v,w).sub(a);let l=b.length();dummy.position.set(x,y,z).addScaledVector(b,.5);dummy.quaternion.setFromUnitVectors(axis,b.divideScalar(l||1));dummy.scale.set(t,l,t);dummy.updateMatrix();q.setMatrixAt(i,dummy.matrix)});q.computeBoundingSphere();return add(q,true,true,within)}

// ---------------------------------------------------------------- the mast: a square tower of lattice, red and white by turns
const MAST=[167.3,15362.5],HIGH=146,RED=[.62,.09,.05],WHITE=[.95,.95,.92]
{let s=sheet(),[x,z]=MAST,y=gnd(x,z)-.5,wide=h=>h<96?3.6-1.5*h/96:h<126?1.5:.5,turn=.58,corner=(h,k)=>{let r=wide(h)*.707,t=turn+k*PI/2;return [x+r*cos(t),y+h,z+r*sin(t)]}
 let beam=(a,b,w,c)=>{let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=hypot(dx,dy,dz),flat=hypot(dx,dz)<l*.1,u=flat?[w/2,0,0]:[-dz/hypot(dx,dz)*w/2,0,dx/hypot(dx,dz)*w/2],v=flat?[0,0,w/2]:[0,w/2,0]
  for(let o of [u,v])both(s,a.map((q,i)=>q-o[i]),b.map((q,i)=>q-o[i]),b.map((q,i)=>q+o[i]),a.map((q,i)=>q+o[i]),c,.3)}
 for(let h=0;h<HIGH;){let step=h<126?3:5,t=Math.min(HIGH,h+step),c=Math.floor(h/18.25)%2?WHITE:RED
  for(let k=0;k<4;k++){let a=corner(h,k),b=corner(h,k+1),d=corner(t,k),e=corner(t,k+1);beam(a,d,h<126?.3:.24,c);if(h<126){beam(a,e,.16,c);beam(b,d,.16,c);beam(d,e,.16,c)}}
  h=t}
 // the ladder shaft in the middle and the aerials make it look solid from far away
 for(let h=0;h<126;h+=18.25){let c=Math.floor(h/18.25+.01)%2?WHITE:RED,t=Math.min(126,h+18.25);beam([x,y+h,z],[x,y+t,z],.9,c)}
 for(let [h,r] of [[60,1.5],[74,1.4],[101,1.2],[108,1.2],[115,1.2]])for(let k=0;k<4;k++){let t=turn+PI/4+k*PI/2,X=x+(wide(h)/2+r*.5)*cos(t),Z=z+(wide(h)/2+r*.5)*sin(t);crate(s,X,y+h,Z,1.1,4.2,.3,-t+PI/2,WHITE)}
 crate(s,x,y-1,z,6,1.9,6,-turn+PI/4,[1.1,1.08,1]);mesh(s,plain,false,true,FAR);solid(x,z,x,z,2.2,false,true)}

// ---------------------------------------------------------------- the station below it
{let s=sheet(),SLATE=[.15,.19,.24],GREY=[.72,.72,.68],PALE=[.95,.93,.88]
 block(s,[[161.8,15336.4],[150.2,15328.7],[135.1,15351],[146.6,15358.7]],8.6,SLATE,[.34,.33,.32],[[1.2,2.6],[5.2,6.6]],0)
 block(s,[[161.9,15353],[153.2,15366.1],[159.5,15370.2],[168.1,15357.1]].map(([x,z])=>[x-2.4,z-1.6]),3.6,GREY,[.6,.6,.57],[[1.3,2.3]],2)
 block(s,[[176,15351.6],[173.1,15356.3],[177,15358.7],[179.9,15354.1]],3,PALE,[.5,.5,.47],[],1)
 for(let p of [[[144.3,15379.4],[142.2,15382.7],[145.5,15384.8],[147.6,15381.4]],[[155.3,15386.4],[151.9,15384.3],[150,15387.4],[153.4,15389.5]],[[222.8,15405.6],[221,15408],[223.8,15410],[225.5,15407.7]],[[216.6,15413.7],[213.9,15411.8],[212.2,15414.3],[214.7,15416]]])block(s,p,2.7,GREY,[.55,.55,.52],[],1)
 // the dish beside it, and two short masts with drums
 let list=[],post=(x,z,h)=>{let y=gnd(x,z)-.4;for(let k=0;k<3;k++){let a=k*2.094,b=a+2.094,P=(t,u)=>[x+.5*cos(t),y+u,z+.5*sin(t)];list.push([...P(a,0),...P(a,h),.09]);for(let u=0;u<h-1;u+=1.8)list.push([...P(a,u),...P(b,u+1.8),.05])}solid(x,z,x,z,.7,false,true)
  for(let [u,t] of [[h*.6,.4],[h*.8,2.3]])crate(s,x+.9*cos(t),y+u,z+.9*sin(t),1.3,1.3,.45,-t+PI/2,PALE)}
 post(162.8,15373.2,15);post(218.6,15409,12);bars(list,steel,NEARBY);mesh(s,plain,true,true,2500)}

// ---------------------------------------------------------------- the weather radar: a white ball on a round tower
{let x=41.6,z=15304.1,y=gnd(x,z),s=sheet(),n=16,P=(k,r,Y)=>[x+r*cos(k*2*PI/n),Y,z+r*sin(k*2*PI/n)]
 for(let k=0;k<n;k++){both(s,P(k,2.7,y-1.5),P(k+1,2.7,y-1.5),P(k+1,2.4,y+8),P(k,2.4,y+8),[.86,.85,.8],.3);both(s,P(k,3.5,y+7.7),P(k+1,3.5,y+7.7),P(k+1,3.5,y+8.05),P(k,3.5,y+8.05),[.7,.7,.66],.3);upward(s,P(k,3.5,y+8.05),P(k+1,3.5,y+8.05),[x,y+8.05,z],[x,y+8.05,z],[.7,.7,.66],.3)}
 crate(s,x+2.5,y-.2,z+.6,.25,2.2,1.1,0,[.25,.32,.3]);mesh(s,plain,true,true,4000);solid(x,z,x,z,2.7,false,true)
 let ball=new T.Mesh(new T.SphereGeometry(3.7,22,16),new T.MeshStandardMaterial({color:0xf3f4f2,roughness:.6,envMapIntensity:.7}));ball.position.set(x,y+11.2,z);ball.updateMatrix();add(ball,true,true,FAR)}

// ---------------------------------------------------------------- the fences, 2.2 m of wire on steel posts, all the way round with one gateway
{const RINGS=[[[[150.5,15311.5],[119.5,15358.6],[142.2,15372.4],[136.9,15380.7],[153.7,15391],[158.9,15382.7],[165.2,15386.5],[184.1,15357.3],[169.7,15331.5],[168,15325],[169.3,15321.1]],[168.6,15323],3.2],
  [[[219.7,15402.1],[210.7,15415.2],[220.5,15421.9],[229.5,15408.9]],[222.3,15403.9],1.2]]
 let list=[]
 for(let [p,gate,half] of RINGS)each_(p,(a,b)=>{
  let l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/2.8)),away=t=>hypot(a[0]+(b[0]-a[0])*t-gate[0],a[1]+(b[1]-a[1])*t-gate[1]),cuts=[0]
  for(let k=1;k<=200;k++)if((away(k/200)<half)!==(away((k-1)/200)<half))cuts.push(k/200);cuts.push(1)
  for(let c=1;c<cuts.length;c++){let t0=cuts[c-1],t1=cuts[c];if(t1-t0<1e-3||away((t0+t1)/2)<half)continue
   let m=Math.max(1,Math.round(n*(t1-t0))),at=k=>{let t=t0+(t1-t0)*k/m;return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
   for(let k=0;k<=m;k++){let [x,z]=at(k),y=gnd(x,z);list.push([x,y-.4,z,x,y+2.3,z,.08]);if(k){let [u,w]=at(k-1),v=gnd(u,w);for(let h=.2;h<2.4;h+=.42)list.push([u,v+h,w,x,y+h,z,.045]);solid(u,w,x,z,.06)}}}})
 bars(list,steel,NEARBY)}

// ---------------------------------------------------------------- the Elephant's Eye. a runs across the mouth, b into the mountain
const E=CITY.elephantsEye
if(E){
 const MOUTH=12,TALL=7.6,END=E.deep-1.5,P=(a,b,y)=>[E.x-a*E.v+b*E.u,y,E.z+a*E.u+b*E.v]
 const slope=(a,b)=>{let i=clamp((a+20)/4,0,9.999),j=clamp((b+8)/4,0,E.over.length-1.001),I=Math.floor(i),J=Math.floor(j),f=i-I,g=j-J,o=E.over;return (o[J][I]*(1-f)+o[J][I+1]*f)*(1-g)+(o[J+1][I]*(1-f)+o[J+1][I+1]*f)*g}
 const rough=(a,b)=>.9*sin(a*.7+b*.5)*cos(b*.9-a*.3)+.5*sin(a*1.9-b*1.3+2)
 const floorAt=b=>E.y+.05*Math.max(0,b)
 const top=(a,b)=>{let rim=Math.min(1,(16-Math.abs(a))/5,(E.deep+6-b)/5);return Math.max(slope(a,b)-1.2+rim*(1.8+.8*rough(a*.45,b*.45)),Math.abs(a)<10&&b<E.deep?floorAt(b)+roofAt(0,b)+1.3:-99)}
 // the ceiling over the floor: half a wide oval, lower towards the back
 const half=b=>9.4-2.6*Math.max(0,(b-MOUTH)/(END-MOUTH))**2,roofAt=(a,b)=>{let t=(b-MOUTH)/(END-MOUTH);return (TALL-4.9*Math.max(0,t)**1.4)*Math.sqrt(Math.max(0,1-(a/half(b))**2))+.25*rough(a*1.3,b)*(Math.abs(a)<half(b)*.95)}
 let s=sheet(),SAND=[1.05,.93,.76],tone=(a,b)=>1.55+.35*rough(b*.8,a*.6),shade=b=>Math.max(.1,1.15-1.05*(b-MOUTH)/(END-MOUTH-4)),grey=k=>[k,k*.97,k*.9]
 for(let b=MOUTH;b<E.deep+6;b+=2)for(let a=-16;a<16;a+=2)upward(s,P(a,b,top(a,b)),P(a+2,b,top(a+2,b)),P(a+2,b+2,top(a+2,b+2)),P(a,b+2,top(a,b+2)),grey(tone(a,b)),.18)
 // the face round the mouth
 for(let a=-16;a<16;a++){let foot=q=>Math.abs(q)<half(MOUTH)?floorAt(MOUTH)+roofAt(q,MOUTH):floorAt(MOUTH)-1.5;both(s,P(a,MOUTH,foot(a)),P(a+1,MOUTH,foot(a+1)),P(a+1,MOUTH,top(a+1,MOUTH)),P(a,MOUTH,top(a,MOUTH)),grey(tone(a,3)*.9),.18)}
 // inside: the vault, the back and the sandy floor
 for(let b=MOUTH;b<END;b+=1.5){let c=Math.min(END,b+1.5),n=18,q=(k,b)=>{let a=-half(b)*cos(k/n*PI);return P(a,b,floorAt(b)-.3+(k%n?roofAt(a,b)+.3:0))};for(let k=0;k<n;k++)both(s,q(k,b),q(k+1,b),q(k+1,c),q(k,c),grey(1.3*shade(b)*(.9+.15*rough(k,b))),.2)}
 // the sand on the floor, out of the mouth to where the path arrives
 {let g=sheet(),w=b=>b<MOUTH?3+6*clamp((b+5)/14,0,1)+.5*sin(b*1.7):half(b)-.2,p=(t,b)=>{let [x,,z]=P(t*w(b),b);return [x,gnd(x,z)+.08+.35*Math.abs(t)*(b>MOUTH-3),z]};for(let b=-5;b<END;b+=1.3){let c=Math.min(END,b+1.3);for(let k=0;k<14;k++){let t=k/7-1,u=t+1/7;upward(g,p(t,b),p(u,b),p(u,c),p(t,c),SAND.map(v=>v*(b<MOUTH?1:Math.max(.22,shade(b)))),.3)}}mesh(g,earth,false,true,NEARBY)}
 for(let k=0,w=half(END),n=10;k<n;k++){let a=-w+2*w*k/n,c=a+2*w/n;both(s,P(a,END,floorAt(END)-.3),P(c,END,floorAt(END)-.3),P(c,END,floorAt(END)+roofAt(c,END)+.1),P(a,END,floorAt(END)+roofAt(a,END)+.1),grey(.14),.2)}
 mesh(s,stone,true,true,3500)
 for(let k of [-1,1])for(let b=MOUTH;b<END;b+=3){let c=Math.min(END,b+3),p=P(k*(half(b)-.7),b),q=P(k*(half(c)-.7),c);solid(p[0],p[2],q[0],q[2],.2)}
 {let p=P(-half(END),END-.4),q=P(half(END),END-.4);solid(p[0],p[2],q[0],q[2],.2)}
 // blocks that have come down from the roof, at the sides of the mouth
 let lump=new T.IcosahedronGeometry(.5,1),rocks=[[-7.4,13,2.6],[-6.6,10.4,1.7],[7.2,12.4,2.9],[6.9,16.5,2.2],[-6.4,19,1.8],[4.4,25,1.5],[8.2,8.6,1.8],[-3,29,1.6]],q=new T.InstancedMesh(lump,boulders,rocks.length)
 rocks.forEach(([a,b,w],i)=>{let [x,y,z]=P(a,b,floorAt(b)+w*.2);dummy.position.set(x,y,z);dummy.rotation.set(i*.4,i*1.7,i*.3);dummy.scale.set(w*1.2,w*.85,w);dummy.updateMatrix();q.setMatrixAt(i,dummy.matrix);q.setColorAt(i,new T.Color().setScalar(b>18?.4:.95));solid(x,z,x,z,w*.5,false)});q.computeBoundingSphere();add(q,true,true,NEARBY)}

// nothing grows in the cave, inside the fence or on the station
const clearing=CITY.clearing
CITY.clearing=(x,z)=>{
 if(clearing?.(x,z))return true
 if(x>112&&x<236&&z>15306&&z<15426)return true
 if(!E||hypot(x-E.x,z-E.z)>48)return false
 let b=(x-E.x)*E.u+(z-E.z)*E.v,a=-(x-E.x)*E.v+(z-E.z)*E.u;return Math.abs(a)<17&&b>-7&&b<42}
}
