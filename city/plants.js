'use strict' // keeps the names of the functions below out of the game's own
// Plants with a shape of their own, for streets that are modelled by hand: pepper trees, whose leaves hang down like curtains,
// and wild bananas, tall stems with a fan of paddle leaves on top. Both can stand on a slope: heights are above the sea.
// Load this file before the streets that use it. The geometries are made when the first plant is drawn.
//
// CITY.pepperTree(x, z, limbs, {crown, tone, clear}): limbs are lists of [x, y, z, thickness] from the foot of the trunk outwards, and
//  leaves hang wherever a limb is thin. crown: [x, y, z, across, high] for the rounded mass of leaves on top, any number of them.
//  clear(x, z): how high above the sea the leaves have to end there, for ways that lead through under the tree.
// CITY.wildBanana(x, z, h, {stems, turn}): h: height of the tallest stem without its leaves.
{
let made=null
const card=(w,h,draw)=>{let cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'));let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const geometry=(p,n,u,c)=>{let g=new T.BufferGeometry();for(let [k,a,s] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));return g}
function make(){
 let seed=11;const next=()=>(seed=seed*16807%2147483647)/2147483647
 // ---- strands with narrow leaflets on both sides
 let strands=card(256,256,b=>{for(let i=0;i<17;i++){
  let x=12+232*(i+.5)/17+(next()-.5)*12,y=next()*42,end=170+next()*84,sway=(next()-.5)*26,at=q=>x+sway*q*q
  b.strokeStyle='#8a8a4c';b.lineWidth=1.6;b.beginPath();b.moveTo(at(0),y);for(let q=.1;q<=1;q+=.1)b.lineTo(at(q),y+(end-y)*q);b.stroke()
  for(let k=y+4;k<end;k+=6.2)for(let e of [-1,1]){let a=Math.PI/2-e*(.55+.35*next()),l=9+6*next(),X=at((k-y)/(end-y));b.strokeStyle=['#6d883d','#84a04a','#9cb65c','#5b7633','#aec273'][Math.floor(next()*5)];b.lineWidth=3;b.lineCap='round';b.beginPath();b.moveTo(X,k);b.lineTo(X+l*Math.cos(a),k+l*Math.sin(a));b.stroke()}}})
 // a clump hangs from y=0 to y=-1 and is 1 across: a shell of cards that lean outwards at the top, and curtains below it
 let p=[],n=[],u=[],c=[],o=new T.Object3D(),v=new T.Vector3()
 let hang=(r,a,y,len,wide,lean)=>{ // a card whose upper edge is at y, r from the middle
  o.position.set(r*Math.cos(a),y,r*Math.sin(a));o.rotation.set(-lean,Math.PI/2-a,0,'YXZ');o.updateMatrix()
  for(let [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){v.set((s-.5)*wide,(t-1)*len,0).applyMatrix4(o.matrix);p.push(v.x,v.y,v.z);u.push(s,t);let m=new T.Vector3(v.x*1.5,.55,v.z*1.5).normalize();n.push(m.x,m.y,m.z);let k=.5+.5*clamp(Math.hypot(v.x,v.z)*1.5-(1-t)*.12+.1,0,1);c.push(k,k,k)}}
 for(let i=0;i<5;i++)hang(.05,i*Math.PI*2/5,.02-.03*next(),.56,.62,1.05)
 for(let i=0;i<11;i++){let r=.13+.33*Math.sqrt((i+.5)/11);hang(r,i*2.39996,-.05-.5*r*r-.08*next(),.6+.26*next(),.4,.1+.2*next())}
 let curtain=geometry(p,n,u,c);materials.set(curtain,leafMat(strands));foliageSet.add(curtain)
 // ---- a paddle leaf: 1 long from x=0 and .32 wide, torn along its side veins, bent over at the tip
 let blade=card(256,96,b=>{let mid=48,half=q=>43*Math.pow(Math.sin(Math.PI*Math.min(1,.06+q*.94)),.55)
  for(let e of [-1,1])for(let q=0;q<1;q+=.034){let w=half(q+.017);if(next()<.1)continue;b.fillStyle=['#5f8440','#6b9148','#557a39','#77994f'][Math.floor(next()*4)];let x=q*250+3;b.beginPath();b.moveTo(x,mid);b.lineTo(x+9.4,mid);b.lineTo(x+15,mid+e*w*(.9+.1*next()));b.lineTo(x+6,mid+e*w*(.86+.14*next()));b.fill()}
  b.strokeStyle='#c9cf8c';b.lineWidth=4;b.beginPath();b.moveTo(0,mid);b.lineTo(250,mid);b.stroke()})
 let paddle=new T.PlaneGeometry(1,.34,5,2),q=paddle.attributes.position;for(let i=0;i<q.count;i++){let t=q.getX(i)+.5,w=q.getY(i);q.setXYZ(i,t-.09*t*t,-.34*t*t*t+Math.abs(w)*.34,w)}
 paddle.computeVertexNormals();materials.set(paddle,partLeaves(new T.MeshLambertMaterial({map:blade,emissive:0x0c1206,alphaTest:.4,side:T.DoubleSide,alphaToCoverage:true})));foliageSet.add(paddle)
 // ---- old furrowed bark
 let bark=card(128,256,b=>{b.fillStyle='#877766';b.fillRect(0,0,128,256);for(let i=0;i<900;i++){let x=next()*128,y=next()*256,l=8+next()*26;b.globalAlpha=.25+.45*next();b.strokeStyle=['#4c4137','#5d5044','#a59582','#b5a691','#6d5f50'][Math.floor(next()*5)];b.lineWidth=1+next()*3;for(let q of [0,-128,128]){b.beginPath();b.moveTo(x+q,y);b.lineTo(x+q+(next()-.5)*7,y+l);b.stroke()}}})
 bark.wrapS=bark.wrapT=T.RepeatWrapping;let limb=new T.CylinderGeometry(.33,.5,1,9,3);{let q=limb.attributes.uv;for(let i=0;i<q.count;i++)q.setXY(i,q.getX(i)*2,q.getY(i))}materials.set(limb,new T.MeshLambertMaterial({map:bark}))
 return made={curtain,paddle,limb}}

CITY.pepperTree=(x,z,limbs,{crown=[],tone=[.2,.16,.86],clear}={})=>{
 let {curtain,limb}=made||make(),k=hash(x,z),foot=limbs[0][0],bark=new T.Color().setScalar(.95+.25*k),leaf=(a,by=1)=>new T.Color().setHSL(tone[0]+.03*(hash(a,k)-.5),tone[1],tone[2]*(.86+.24*hash(k,a))*by)
 let low=(a,b)=>Math.max(gnd(a,b)+.5,clear?.(a,b)??-1e9),drop=(X,Y,Z,w,h,i,by)=>{let end=Math.max(Y-h,low(X,Z),low(X+w*.35,Z),low(X-w*.35,Z),low(X,Z+w*.35),low(X,Z-w*.35));if(Y-end>.45)shape(curtain,leaf(i,by),X,Y-gnd(X,Z),Z,w,Y-end,w,0,i*2.1+k*6)}
 bough(limb,bark,foot[0],foot[1]-gnd(foot[0],foot[2])-.4,foot[2],...((q,p)=>[p[0]+(q[0]-p[0])*.3,p[1]+(q[1]-p[1])*.3-gnd(p[0],p[2]),p[2]+(q[2]-p[2])*.3])(limbs[0][1],foot),foot[3]*1.35) // it spreads at the ground
 let n=0,ways=[];for(let l of limbs){
  for(let i=1;i<l.length;i++){let [a,y,b,t]=l[i-1],[u,h,v,w]=l[i];bough(limb,bark,a,y-gnd(a,b)-(i>1?t*.2:0),b,u,h-gnd(u,v),v,t)
   if(t<foot[3]*.62||i===l.length-1){let L=Math.hypot(u-a,h-y,v-b),m=Math.max(1,Math.round(L/.8));for(let j=1;j<=m;j++){let q=j/m,e=n++*2.39996,r=.3+.55*hash(n,k);drop(a+(u-a)*q+r*Math.cos(e),y+(h-y)*q+.2,b+(v-b)*q+r*Math.sin(e),1.5+.7*hash(k,n),1.3+1.3*hash(n,x),n,.94)}}}
  ways.push([[l[1][0],l[1][1]-gnd(l[1][0],l[1][2]),l[1][2],l[1][3]*.4],upLimb([l[1][0],l[1][1]-gnd(l[1][0],l[1][2]),l[1][2],l[1][3]*.4],[l.at(-1)[0],l.at(-1)[1]-gnd(l.at(-1)[0],l.at(-1)[2]),l.at(-1)[2],.06],.7)])}
 // the crown: curtains all over a dome, longest round its edge
 for(let [X,Y,Z,wide,high] of crown){let m=Math.max(5,Math.round(wide*wide*.42));for(let i=0;i<m;i++){let q=Math.sqrt((i+.4)/m),a=i*2.39996+k*6,r=q*wide/2,w=(1.6+.8*hash(i,X))*Math.min(1.25,wide/5+.3);drop(X+r*Math.cos(a),Y+high*Math.sqrt(Math.max(0,1-q*q*.86)),Z+r*Math.sin(a),w,(.9+1.5*q*q)*(.8+.5*hash(X,i)),n++,.92+.14*(1-q))}}
 treeFoot(foot[0],foot[2],foot[3]*.62,[[foot[0],0,foot[2],foot[3]*.6],[limbs[0][1][0],limbs[0][1][1]-gnd(limbs[0][1][0],limbs[0][1][2]),limbs[0][1][2],limbs[0][1][3]*.5]],ways)}

CITY.wildBanana=(x,z,h=4,{stems=4,turn=0}={})=>{
 let {paddle}=made||make(),k=hash(x,z)
 for(let i=0;i<stems;i++){
  let a=i*2.4+k*6,r=i?.35+.35*hash(i,x):0,X=x+r*Math.cos(a),Z=z+r*Math.sin(a),H=h*(i?.45+.5*hash(z,i):1),g=gnd(X,Z),fan=turn+(hash(i,z)-.5)*1.6,lean=.12*(hash(x,i)-.5)
  bough(gumTrunk,0x8b8468,X,-.2,Z,X+lean*H,H,Z,.24+.02*H);let m=6+Math.floor(3*hash(i+3,k)),top=X+lean*H
  for(let j=0;j<m;j++){let q=m>1?j/(m-1)*2-1:0,up=(1-Math.abs(q)*1.05)*1.2+.16,dir=fan+(q<0?Math.PI:0)+(hash(j,i+x)-.5)*.5,s=.75+.35*hash(i,j+z),stalk=(.7+.35*(1-Math.abs(q)))*s
   let u=top+Math.cos(dir)*Math.cos(up)*stalk,y=H+Math.sin(up)*stalk,v=Z-Math.sin(dir)*Math.cos(up)*stalk;bough(gumTrunk,0x8fa05c,top,H-.25,Z,u,y-(gnd(u,v)-g),v,.075)
   let old=Math.abs(q)>.93&&hash(i,j)>.45,len=(1.35+.5*hash(j,k))*s
   shape(paddle,old?new T.Color(0xb59a62):new T.Color().setScalar(.95+.3*hash(j,x+i)),u,y-(gnd(u,v)-g),v,1,1,1);let e=batches.get(paddle).at(-1)[0];dummy.position.set(u,y-(gnd(u,v)-g),v);dummy.scale.set(len,len,len*1.15);dummy.rotation.set((hash(j,i)-.5)*.7,dir,old?-1:up*.86,'YZX');dummy.updateMatrix();e.copy(dummy.matrix)}}
 furniture.push([x,z,x,z,.3,false])}
}
