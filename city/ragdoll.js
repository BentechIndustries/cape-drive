// Limp bodies. Somebody who is knocked out, thrown or run over falls as fifteen solid parts, one for each bone of the skin.
// Every part has its share of the weight and its own thickness, and hangs from the next one by a joint that bends as far as
// that joint does in a person and no further. So nothing stretches, hips and chest are what is heavy, and a body comes to lie on its skin.
//
// The method is that of Müller and others, "Detailed Rigid Body Simulation with Extended Position Based Dynamics" (2020):
// many short steps, and in each of them every joint and every touch is put right once.
//
// Everything here is measured as h.q is: metres, with y above the ground a person stands on. People with a height of their
// own (h.up, or inside the mall) are measured from that height, and for them the floor is looked up under every part.
CITY.ragdoll=(()=>{
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),RATE=480,G=9.81 // RATE: steps a second
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
// ---------------------------------------------------------------- the parts of a person
// 0 pelvis, 1 chest, 2 head, 3 to 5 right upper arm, forearm and hand, 6 to 8 left, 9 to 11 right thigh, shin and foot, 12 to 14 left
const N=15,UP=[-1,0,1,1,3,4,1,6,7,0,9,10,0,12,13] // the part each one hangs from
const WEIGHT=[15.7,21.4,6.1,2.1,1.25,.45,2.1,1.25,.45,7.5,3.5,1.1,7.5,3.5,1.1] // kg, for 75 in all
const AT=[0,1,2,9,10,11,12,13,14,3,4,5,6,7,8] // the joint of h.q at the top of each part
const HELD=[[0,3,6],[1,9,12],[2],[],[10],[11],[],[13],[14],[],[4],[5],[],[7],[8]] // the joints of h.q that each part carries with it
const MOVES=[[0,3,6,1],[0,1,9,12],[1,2],[9,10],[10,11],[10,11],[12,13],[13,14],[13,14],[3,4],[4,5],[5],[6,7],[7,8],[8]] // the joints whose movement tells how a part goes
const D=PI/180
// How far each joint turns, in degrees from the way the body was made: standing, arms a little out, elbows half bent. x is bending and
// stretching, z to the side and y round its own length. The ranges are those of grown people. knee and elbow count from straight.
const RANGE={spine:{x:[-20,42],z:[-24,24],y:[-28,28]},neck:{x:[-42,46],z:[-34,34],y:[-62,62]},hip:{x:[-112,16],z:[-20,28],y:[-30,45]},
 knee:{x:[0,142],z:[-2,2],y:[-5,5]},ankle:{x:[-18,42],z:[-15,15],y:[-10,10]},elbow:{x:[-146,-2],z:[-2,2],y:[-60,60]},wrist:{x:[-52,62],z:[-20,20],y:[-5,5]}}
const SHOULDER={reach:88*D,round:58*D,way:[.55,-.35,.76],fold:[-.42,.86,.1]} // an upper arm goes anywhere within a wide cone, seen from the chest: outward, up, forward. fold: where the forearm goes from there
// Without any will the joints still hold a little (Nm for each radian), towards lying loosely, and rub (Nm for each radian a second)
const SLACK=[0,24,2.6,2.2,1.2,.25,2.2,1.2,.25,6,3,1.6,6,3,1.6],RUB=[0,6,1.1,1.1,.4,.05,1.1,.4,.05,4,1,.3,4,1,.3]
const HOLD=[0,420,45,40,24,3,40,24,3,420,420,160,420,420,160] // and this much while there is strength in them
const TIGHT=52*D // so much less far does a hip bend forward when the knee is straight
const LOOSE=[null,[6,0,0],[9,0,0],[0,0,0],[24,0,0],[14,0,0],[0,0,0],[24,0,0],[14,0,0],[-9,-7,-30],[9,0,0],[20,0,0],[-9,7,30],[9,0,0],[20,0,0]] // lying loosely, as x, z, y in degrees from how the body was made
// Limbs that must not go through each other or through the trunk: pairs of the rods in rigOf()
const PAIRS=[[4,1],[4,2],[4,0],[7,1],[7,2],[7,0],[5,1],[5,2],[5,0],[5,3],[8,1],[8,2],[8,0],[8,3],[6,0],[6,1],[6,2],[6,3],[9,0],[9,1],[9,2],[9,3],[5,8],[5,10],[8,12],[5,12],[8,10],[6,10],[9,12],[6,12],[9,10],
 [10,12],[11,13],[10,13],[11,12],[13,15],[11,14],[14,15],[10,1],[12,2],[11,0],[13,0]]

// And what somebody tries to do who falls or lies there with their wits about them: degrees from standing as above, for the right side
// (the left is its mirror image), but knees and elbows from straight. near is the side they will push themselves up on.
const POSES={
 tuck:{spine:[15,0,0],neck:[27,0,0],arm:{near:[[-14,-46,-16],58,-20],far:[[-20,-40,-10],66,-20]},leg:{near:[[-38,-10,-8],46,6],far:[[-46,-8,-4],58,6]}},
 back:{spine:[13,5,-7],neck:[24,0,14],arm:{near:[[12,-44,-52],48,0],far:[[-30,-10,56],98,14]},leg:{near:[[-17,-12,-20],34,16],far:[[-58,-7,-4],98,4]}},
 side:{spine:[24,0,0],neck:[24,0,0],arm:{near:[[-62,-6,-20],62,0],far:[[-34,-8,56],98,14]},leg:{near:[[-34,-4,-6],52,14],far:[[-64,-6,0],84,8]}},
 front:{spine:[-4,0,0],neck:[-14,0,46],arm:{near:[[-6,-52,-64],104,-30],far:[[-10,-44,-58],112,-30]},leg:{near:[[-34,-28,-30],64,20],far:[[2,-7,-12],14,26]}}}
// how much of their strength goes into it: spine, neck, near and far arm, near and far leg
const EFFORT={tuck:[.35,.9,.7,.7,.3,.3],back:[.3,.6,.3,.9,.25,.55],side:[.3,.5,.5,.8,.3,.45],front:[.25,.5,.6,.6,.35,.2]}

// ---------------------------------------------------------------- one body, measured once
const qX=new T.Quaternion(),mX=new T.Matrix4()
const frameOf=(X,Y,Z)=>new T.Quaternion().setFromRotationMatrix(mX.makeBasis(X,Y,Z))
const about=(x,y,z,a)=>new T.Quaternion().setFromAxisAngle(V3(x,y,z),a)
// A frame along a limb: Y points up it, X is the axis its hinge turns about
function along(way,hinge){let Y=way.clone().normalize().negate(),X=hinge.clone().addScaledVector(Y,-hinge.dot(Y)).normalize();return frameOf(X,Y,V3().crossVectors(X,Y))}
function bent(rig,out,i,x,z,y){new T.Quaternion().fromArray(rig.zero,i*4).multiply(about(1,0,0,x*D)).multiply(about(0,0,1,z*D)).multiply(about(0,1,0,y*D)).toArray(out,i*4)}
function posed(rig,name,near){ // near: 1 for the left, -1 for the right
 let key=name+near,out=(rig.poses??={})[key];if(out)return out
 out=rig.poses[key]=new Float64Array(60);let {spine,neck,arm,leg}=POSES[name];bent(rig,out,1,spine[0],spine[1]*near,spine[2]*near);bent(rig,out,2,neck[0],neck[1]*near,neck[2]*near)
 for(let [a,l,s] of [[3,9,-1],[6,12,1]]){
  let side=s===near?'near':'far',[u,elbow,hand]=arm[side],[v,knee,foot]=leg[side]
  bent(rig,out,a,u[0],-u[1]*s,-u[2]*s);bent(rig,out,a+1,rig.fold[a+1]/D-elbow,0,0);bent(rig,out,a+2,hand,0,0)
  bent(rig,out,l,v[0],-v[1]*s,-v[2]*s);bent(rig,out,l+1,knee-rig.fold[l+1]/D,0,0);bent(rig,out,l+2,foot,0,0)}
 return out}
function rigOf(body){
 if(body?.rig)return body.rig
 let R=body?.q||FOLK_BASE,at=i=>R[i].clone(),sub=(a,b)=>V3().subVectors(a,b)
 // where the parts meet. The back bends at the waist and the neck in its middle, both nearer to the back
 let waist=at(0).lerp(R[1],.4);waist.z-=.03;let nape=at(1).lerp(R[2],.3);nape.z-=.015
 let hand=side=>V3(0,-.8,.6),top=[at(0),waist,nape],end=[waist,nape,at(2)],frame=[0,1,2].map(()=>new T.Quaternion()),middle=[at(0).add(V3(0,.07,.01)),waist.clone().lerp(R[1],.52).add(V3(0,0,.03)),at(2).add(V3(0,-.03,.01))]
 let fold=[]
 for(let [a,side] of [[9,-1],[12,1]]){
  let d=sub(R[a+1],R[a]).normalize(),f=sub(R[a+2],R[a+1]).normalize(),e=f.clone().addScaledVector(d,-f.dot(d));if(e.length()<.05)e.set(0,0,1).addScaledVector(d,-d.z)
  let X=V3().crossVectors(e.normalize(),d);fold[a===9?4:7]=f.angleTo(d);let H=hand(side),tip=at(a+2).addScaledVector(H,.17)
  top.push(at(a),at(a+1),at(a+2));end.push(at(a+1),at(a+2),tip);middle.push(at(a).lerp(R[a+1],.44),at(a+1).lerp(R[a+2],.44),at(a+2).lerp(tip,.45))
  frame.push(along(d,X),along(f,X),along(H,V3(0,.6,.8).multiplyScalar(-side)))}
 for(let a of [3,6]){
  let d=sub(R[a+1],R[a]).normalize(),f=sub(R[a+2],R[a+1]).normalize(),X=V3(1,0,0);fold[a===3?10:13]=f.angleTo(d)*(f.z<d.z?1:-1)
  let toe=at(a+2).add(V3(0,-.07,.15));top.push(at(a),at(a+1),at(a+2));end.push(at(a+1),at(a+2),toe);middle.push(at(a).lerp(R[a+1],.43),at(a+1).lerp(R[a+2],.43),at(a+2).add(V3(0,-.045,.05)))
  frame.push(along(d,X),along(f,X),new T.Quaternion())}
 let F=n=>new Float64Array(n),rig={middle,frame,fold,top:F(45),hung:F(45),mid:F(60),zero:F(60),loose:F(60),half:F(45),ident:F(45),share:F(15),carry:[],balls:[],rods:[],gaps:[]}
 let own=(i,p)=>sub(p,middle[i]).applyQuaternion(qX.copy(frame[i]).invert()),put=(l,i,v)=>v.toArray(l,i*3)
 for(let i=0;i<N;i++){
  put(rig.top,i,own(i,top[i]));if(i)put(rig.hung,i,own(UP[i],top[i]))
  rig.carry.push(HELD[i].map(j=>[j,own(i,R[j])]))
  // weight, and how hard it is to turn about each axis. Thin parts turn about their length a little more slowly than they would, which keeps them calm
  let m=WEIGHT[i],l=top[i].distanceTo(end[i]),w=i===0?[.27,.32,.25]:i===1?[.37,.34,.24]:i===2?[.24,.17,.2]:null,box=(a,b)=>m*(a*a+b*b)/12
  let I=w?[box(w[0],w[2]),box(w[1],w[2]),box(w[0],w[1])]:i===11||i===14?[box(.24,.08),box(.24,.1),box(.12,.1)]:(t=>[t,Math.max(t*.3,m*.002),t])(m*(l*l/12+.0008)*1.25)
  I.forEach((v,k)=>rig.ident[i*3+k]=v)
  if(!i)continue
  // the middle of what the joint allows, and how far it goes from there
  let rest=frame[UP[i]].clone().invert().multiply(frame[i]),right=i<6||i>8&&i<12,kind=[,'spine','neck','','elbow','wrist','','elbow','wrist','hip','knee','ankle','hip','knee','ankle'][i],q
  if(kind){let {x,z,y}=RANGE[kind],off=kind==='knee'?-fold[i]/D:kind==='elbow'?fold[i]/D:0,flip=kind==='hip'&&right?([a,b])=>[-b,-a]:v=>v
   let [a,b,c]=[x.map(v=>v+off),flip(z),flip(y)],mean=([a,b])=>(a+b)/2*D
   q=rest.clone().multiply(about(1,0,0,mean(a))).multiply(about(0,0,1,mean(b))).multiply(about(0,1,0,mean(c)));[a,c,b].forEach((r,k)=>rig.half[i*3+k]=(r[1]-r[0])/2*D)
  }else{let s=right?-1:1,{way:[a,b,c],fold:[e,f,g],reach,round}=SHOULDER,d=V3(a*s,b,c).normalize(),E=V3(e*s,f,g).addScaledVector(d,-V3(e*s,f,g).dot(d)).normalize()
   q=frame[1].clone().invert().multiply(along(d,V3().crossVectors(E,d)));rig.half[i*3]=reach;rig.half[i*3+1]=round;rig.half[i*3+2]=-1}
  q.toArray(rig.mid,i*4)
  q.clone().invert().multiply(rest).toArray(rig.zero,i*4);bent(rig,rig.loose,i,...LOOSE[i])}
 skinOf(body,rig,own,R,waist)
 return body?body.rig=rig:rig}
// How thick the body is, read from its skin. balls touch the ground and walls: [part, middle, radius]. rods are what limbs meet each other with.
function skinOf(body,rig,own,R,waist){
 let g=body?.lods?.[0]?.geometry.attributes,skin=Array.from({length:N},()=>[]),p=V3()
 if(g?.boneAt)for(let v=0;v<g.position.count;v++){let m=0,b=0;for(let k=0;k<4;k++){let w=g.boneBy.getComponent(v,k);if(w>m){m=w;b=g.boneAt.getComponent(v,k)}}if(m>.5)skin[b].push(new V().fromBufferAttribute(g.position,v))}
 // the value below which this share of the skin lies, among what passes the test
 let edge=(parts,test,get,share,or)=>{let l=parts.flatMap(b=>skin[b]).filter(test).map(get).sort((a,b)=>a-b);return l.length<5?or:l[Math.min(l.length-1,Math.floor(l.length*share))]}
 let ball=(i,x,y,z,r)=>rig.balls.push([i,own(i,V3(x,y,z)),r]),Z=v=>v.z,wide=v=>Math.abs(v.x),level=(y,by)=>v=>Math.abs(v.y-y)<by,beside=(y,by)=>v=>level(y,by)(v)&&wide(v)>.02&&wide(v)<.13
 let hip=R[0],neck=R[1],trunk=[0,1],deep=[]
 for(let [i,y,by,x,r] of [[0,hip.y,.08,.085,.075],[1,waist.y+.075,.065,.08,.06],[1,neck.y-.075,.035,.1,.05]]){
  let b=edge(trunk,beside(y,by),Z,.05,-.09),f=edge(trunk,beside(y,by),Z,.95,.13);deep.push([b,f])
  for(let s of [-1,1]){ball(i,s*x,y,b+r,r);ball(i,s*x*.9,y,f-r,r)}}
 let W=edge([0,9,12],level(hip.y,.07),wide,.96,.165);for(let s of [-1,1]){ball(0,s*(W-.07),hip.y,.01,.07);ball(1,s*(Math.abs(R[9].x)-.005),R[9].y-.01,R[9].z,.055)}
 // hair and hats give way, so the skull lies a little inside them
 let head=R[2],at=(y0,y1)=>v=>v.y>head.y+y0&&v.y<head.y+y1&&wide(v)<.06,skull=Math.max(head.z-.105,edge([2],at(-.07,.06),Z,.01,head.z-.095)+.008),face=edge([2],at(-.13,-.02),Z,.95,head.z+.1)
 ball(2,0,head.y-.015,skull+.088,.088);ball(2,0,head.y-.075,face-.05,.05)
 for(let [a,i] of [[9,3],[12,6]]){
  let e=R[a+1],w=R[a+2],r=clamp(edge([i],v=>v.distanceTo(e)<.075,v=>{let d=p.subVectors(e,R[a]).normalize(),q=v.clone().sub(e);return q.addScaledVector(d,-q.dot(d)).length()},.6,.034),.026,.044);ball(i,e.x,e.y,e.z,r);ball(i+1,w.x,w.y,w.z,r*.76)
  // a hand is flat: both ends of the knuckles, and the fingertips
  let flat=skin[i+2].map(v=>own(i+2,v)),to=rig.top,q=(y0,y1,c,share,or)=>{let l=flat.filter(v=>v.y-to[i*3+7]<y0&&v.y-to[i*3+7]>y1).map(v=>v[c]).sort((a,b)=>a-b);return l.length<5?or:l[Math.floor((l.length-1)*share)]}
  let x0=q(-.05,-.11,'x',.05,-.03),x1=q(-.05,-.11,'x',.95,.05),z0=q(-.05,-.11,'z',.1,-.04),z1=q(-.05,-.11,'z',.9,.01),t0=q(-.1,-.3,'z',.1,-.04),t1=q(-.1,-.3,'z',.9,.0),tip=Math.max(.11,to[i*3+7]-Math.min(...flat.map(v=>v.y),9)),T_=clamp((z1-z0)/2,.014,.024),t=clamp((t1-t0)/2,.012,.02)
  for(let x of [x0+T_,x1-T_])rig.balls.push([i+2,V3(x,to[i*3+7]-.08,(z0+z1)/2),T_]);rig.balls.push([i+2,V3((x0+x1)/2,to[i*3+7]-tip+t,(t0+t1)/2),t])}
 for(let [a,i] of [[3,9],[6,12]]){
  let k=R[a+1],f=R[a+2],near=v=>Math.abs(v.x-k.x)<.09,leg=(y,by)=>v=>level(y,by)(v)&&near(v),k0=edge([i,i+1],leg(k.y,.05),Z,.06,k.z-.055),k1=edge([i,i+1],leg(k.y,.05),Z,.94,k.z+.055),r=clamp((k1-k0)/2,.045,.066)
  let calf=edge([i+1],leg(k.y-.13,.07),Z,.04,k.z-.07),sole=edge([i+2],()=>true,v=>v.y,.02,f.y-.085),low=v=>v.y<f.y-.02&&Math.abs(v.x-f.x)<.09,heel=edge([i+1,i+2],low,Z,.02,f.z-.05),toe=edge([i+2],()=>true,Z,.98,f.z+.19)
  ball(i,k.x,k.y,(k0+k1)/2,r);ball(i+1,k.x+(f.x-k.x)*.3,k.y+(f.y-k.y)*.3,calf+.05,.05)
  ball(i+2,f.x,sole+.036,heel+.036,.036);for(let s of [-1,1])ball(i+2,f.x+s*.034,sole+.022,toe-.095,.022);ball(i+2,f.x,sole+.024,toe-.026,.024)}
 // rods
 let rod=(i,a,b,r)=>rig.rods.push([i,own(i,a),own(i,b),r]),half=deep.map(([b,f])=>[(f+b)/2,(f-b)/2]),lerp=(a,b,t)=>R[a].clone().lerp(R[b],t)
 rod(0,V3(-.07,hip.y+.03,half[0][0]),V3(.07,hip.y+.03,half[0][0]),half[0][1]*.92)
 for(let s of [-1,1])rod(1,V3(s*.075,waist.y+.04,half[1][0]),V3(s*.08,neck.y-.12,half[2][0]),(half[1][1]+half[2][1])/2*.92)
 rod(2,V3(0,head.y-.09,head.z+.02),V3(0,head.y-.01,head.z),.084)
 for(let [a,i] of [[9,3],[12,6]]){let w=R[a+2],H=V3(0,-.8,.6);rod(i,lerp(a,a+1,.4),lerp(a,a+1,1),.042);rod(i+1,lerp(a+1,a+2,0),lerp(a+1,a+2,1),.036);rod(i+2,w.clone().addScaledVector(H,.03),w.clone().addScaledVector(H,.15),.022)}
 for(let [a,i] of [[3,9],[6,12]]){let f=R[a+2];rod(i,lerp(a,a+1,.35),lerp(a,a+1,1),.066);rod(i+1,lerp(a+1,a+2,0),lerp(a+1,a+2,1),.046);rod(i+2,f.clone().add(V3(0,-.05,-.02)),f.clone().add(V3(0,-.055,.13)),.034)}
 // how close they may come: until the skins touch, but no further apart than they are in somebody who just stands there
 let world=([i,a,b])=>[a,b].map(v=>v.clone().applyQuaternion(rig.frame[i]).add(rig.middle[i]))
 rig.gaps=PAIRS.map(([i,j])=>{let [a,b]=world(rig.rods[i]),[c,d]=world(rig.rods[j]);return Math.min(rig.rods[i][3]+rig.rods[j][3],apart(a.x,a.y,a.z,b.x-a.x,b.y-a.y,b.z-a.z,c.x,c.y,c.z,d.x-c.x,d.y-c.y,d.z-c.z)*.96)})}

// ---------------------------------------------------------------- small sums. They hand back what they find in ox, oy and oz
let ox=0,oy=0,oz=0,oS=0,oT=0
function turned(Q,j,x,y,z){let a=Q[j],b=Q[j+1],c=Q[j+2],w=Q[j+3],u=2*(b*z-c*y),v=2*(c*x-a*z),t=2*(a*y-b*x);ox=x+w*u+b*t-c*v;oy=y+w*v+c*u-a*t;oz=z+w*t+a*v-b*u}
function unturned(Q,j,x,y,z){let a=-Q[j],b=-Q[j+1],c=-Q[j+2],w=Q[j+3],u=2*(b*z-c*y),v=2*(c*x-a*z),t=2*(a*y-b*x);ox=x+w*u+b*t-c*v;oy=y+w*v+c*u-a*t;oz=z+w*t+a*v-b*u}
function spin(Q,j,x,y,z){ // by a small turn, an axis times an angle
 let a=Q[j],b=Q[j+1],c=Q[j+2],w=Q[j+3];x*=.5;y*=.5;z*=.5
 let A=a+x*w+y*c-z*b,B=b+y*w+z*a-x*c,C=c+z*w+x*b-y*a,W=w-x*a-y*b-z*c,l=1/Math.sqrt(A*A+B*B+C*C+W*W);Q[j]=A*l;Q[j+1]=B*l;Q[j+2]=C*l;Q[j+3]=W*l}
// how far two lines from a and from c, as long as u and w, are from each other at their closest, and where that is on each: oS and oT
function apart(ax,ay,az,ux,uy,uz,cx,cy,cz,wx,wy,wz){
 let dx=ax-cx,dy=ay-cy,dz=az-cz,A=ux*ux+uy*uy+uz*uz||1e-9,E=wx*wx+wy*wy+wz*wz||1e-9,B=ux*wx+uy*wy+uz*wz,C=ux*dx+uy*dy+uz*dz,F=wx*dx+wy*dy+wz*dz,den=A*E-B*B
 let s=den>1e-9?(B*F-C*E)/den:.5;s=s<0?0:s>1?1:s;let t=(B*s+F)/E;if(t<0)t=0;else if(t>1)t=1;s=(B*t-C)/A;s=s<0?0:s>1?1:s;oS=s;oT=t
 ox=dx+ux*s-wx*t;oy=dy+uy*s-wy*t;oz=dz+uz*s-wz*t;return Math.sqrt(ox*ox+oy*oy+oz*oz)}

// ---------------------------------------------------------------- a body in motion
function make(h){
 h.body||=folk[h.look]||folk.find(Boolean) // somebody who falls before they were ever drawn has none yet
 let rig=rigOf(h.body),k=h.scale||1,F=n=>new Float64Array(n),n=rig.balls.length,fat=(h.girth||1)-1
 let s={rig,k,x:F(45),q:F(60),v:F(45),w:F(45),x0:F(45),q0:F(60),im:F(15),id:F(45),II:F(90),top:rig.top.map(v=>v*k),hung:rig.hung.map(v=>v*k),half:rig.half.slice(),aim:rig.loose.slice(),from:rig.loose.slice(),stiff:F(15),
  strength:F(15),lasts:new Float64Array(15).fill(.15),ball:F(n*4),part:new Uint8Array(n),floor:F(n),over:F(n*2),under:F(15),free:F(n*3),fresh:true,near:new Uint16Array(n*NEAR),nearN:new Uint8Array(n),reach:F(15),rod:F(rig.rods.length*7),gap:F(PAIRS.length),
  skin:Array.from({length:N},()=>new T.Quaternion()),turn:Array.from({length:N},()=>new T.Quaternion()),told:F(45),last:V3(),tri:F(0),tris:0,touching:0,hit:0,calm:0,asleep:false,plain:true,flat:false,age:0,since:0,high:0}
 for(let i=0;i<N;i++){s.im[i]=1/WEIGHT[i];for(let c=0;c<3;c++)s.id[i*3+c]=1/(rig.ident[i*3+c]*k*k)}
 rig.balls.forEach(([i,p,r],b)=>{
  let z=p.z,x=p.x;if(fat&&i<2){z=z>0?z*(1+.45*fat)+.16*fat:z*(1+.4*fat);x*=1+.5*fat} // a rounder trunk, as in folkFat
  s.part[b]=i;s.ball.set([x*k,p.y*k,z*k,r*k],b*4);s.reach[i]=Math.max(s.reach[i],(hypot(x,z,p.y)+r)*k)})
 rig.rods.forEach(([,a,b,r],i)=>s.rod.set([a.x*k,a.y*k,a.z*k,(b.x-a.x)*k,(b.y-a.y)*k,(b.z-a.z)*k,r*k],i*7))
 return s}
const jA=V3(),jB=V3(),jC=V3(),jD=V3(),jX=V3(),jQ=new T.Quaternion()
// Takes over the pose somebody is in. The turn of each limb about its length comes from the way elbows and knees are bent. Where
// that differs from what was drawn, the difference is kept in s.skin and fades away
function adopt(h,s){
 let {q}=h,{rig}=s;folkBones(h,FOLK_MAX-1)
 let put=(i,Q)=>{Q.normalize().toArray(s.q,i*4);s.skin[i].copy(Q).multiply(jQ.copy(rig.frame[i]).invert()).invert().multiply(fRot[i])}
 for(let i=0;i<3;i++)put(i,fRot[i].clone())
 let limb=(i,a,b,c,sign)=>{ // sign: 1 for a knee, -1 for an elbow
  jA.subVectors(q[b],q[a]).normalize();jB.subVectors(q[c],q[b]).normalize();jC.copy(jB).addScaledVector(jA,-jB.dot(jA));let bent=jC.length()
  jX.crossVectors(jA,jC).multiplyScalar(sign/(bent||1))
  // hardly bent: as the foot points, or as the arm would turn by itself
  if(sign>0)jD.set(1,0,0).applyQuaternion(fRot[i+2]);else{fA.copy(jA).negate();let m=jQ.fromArray(s.q,4).multiply(new T.Quaternion().fromArray(rig.mid,i*4)),Y=V3(0,1,0).applyQuaternion(m);jD.set(1,0,0).applyQuaternion(m).applyQuaternion(new T.Quaternion().setFromUnitVectors(Y,fA))}
  jD.addScaledVector(jA,-jD.dot(jA)).normalize();if(jX.dot(jD)<-.3&&bent<.5)jX.negate();jX.lerp(jD,1-smooth((bent-.06)/.22)).normalize()
  put(i,along(jA,jX));put(i+1,along(jB,jX));put(i+2,fRot[i+2].clone().multiply(rig.frame[i+2]))}
 limb(3,9,10,11,-1);limb(6,12,13,14,-1);limb(9,3,4,5,1);limb(12,6,7,8,1)
 // the parts are hung from one another, starting at the hips
 turned(s.q,0,s.top[0],s.top[1],s.top[2]);s.x[0]=q[0].x-ox;s.x[1]=q[0].y-oy;s.x[2]=q[0].z-oz
 hang(s,s.x)
 // whoever was standing goes on standing on the same ground
 let low=9;for(let b=0;b<s.part.length;b++){let i=s.part[b];turned(s.q,i*4,s.ball[b*4],s.ball[b*4+1],s.ball[b*4+2]);low=Math.min(low,s.x[i*3+1]+oy-s.ball[b*4+3])}
 let was=Math.min(...q.map((p,j)=>p.y-(j===5||j===8?.085*s.k:.05)));if(low<0&&was>-.05)for(let i=0;i<N;i++)s.x[i*3+1]-=low
 s.v.fill(0);s.w.fill(0)
 // joints that start out further than they go come back slowly, and so do limbs that start inside each other
 for(let i=1;i<N;i++){look(s,i);for(let c=0;c<3;c++){let v=[lX,lY,lZ][c],{half}=rig;if(half[i*3+2]<0){if(c===0)v=Math.hypot(lX,lZ);if(c===2)continue}s.half[i*3+c]=Math.max(half[i*3+c],Math.abs(v))}}
 PAIRS.forEach((_,n)=>{s.gap[n]=Math.min(rig.gaps[n]*s.k,Math.max(.004,rods(s,n)))})
 s.told.fill(0);s.last.copy(q[0])}
function hang(s,x){for(let i=1;i<N;i++){let a=UP[i],I=i*3,A=a*3;turned(s.q,a*4,s.hung[I],s.hung[I+1],s.hung[I+2]);let u=x[A]+ox,v=x[A+1]+oy,w=x[A+2]+oz;turned(s.q,i*4,s.top[I],s.top[I+1],s.top[I+2]);x[I]=u-ox;x[I+1]=v-oy;x[I+2]=w-oz}}

// ---- weights and pushes
function inertia(s,b){
 let {q,id,II}=s,j=b*4,a=q[j],c=q[j+1],d=q[j+2],w=q[j+3],p=id[b*3],r=id[b*3+1],t=id[b*3+2]
 let A=1-2*(c*c+d*d),B=2*(a*c-d*w),C=2*(a*d+c*w),E=2*(a*c+d*w),F=1-2*(a*a+d*d),H=2*(c*d-a*w),K=2*(a*d-c*w),L=2*(c*d+a*w),M=1-2*(a*a+c*c),o=b*6
 II[o]=A*A*p+B*B*r+C*C*t;II[o+1]=A*E*p+B*F*r+C*H*t;II[o+2]=A*K*p+B*L*r+C*M*t;II[o+3]=E*E*p+F*F*r+H*H*t;II[o+4]=E*K*p+F*L*r+H*M*t;II[o+5]=K*K*p+L*L*r+M*M*t}
function lazy(II,o,x,y,z){return x*(II[o]*x+2*(II[o+1]*y+II[o+2]*z))+y*(II[o+3]*y+2*II[o+4]*z)+z*II[o+5]*z} // how easily it turns about an axis
function yields(s,b,rx,ry,rz,nx,ny,nz){return s.im[b]+lazy(s.II,b*6,ry*nz-rz*ny,rz*nx-rx*nz,rx*ny-ry*nx)}
function twist(s,b,x,y,z){let {II}=s,o=b*6;spin(s.q,b*4,II[o]*x+II[o+1]*y+II[o+2]*z,II[o+1]*x+II[o+3]*y+II[o+4]*z,II[o+2]*x+II[o+4]*y+II[o+5]*z)}
function push(s,b,rx,ry,rz,x,y,z){let m=s.im[b],i=b*3;s.x[i]+=x*m;s.x[i+1]+=y*m;s.x[i+2]+=z*m;twist(s,b,ry*z-rz*y,rz*x-rx*z,rx*y-ry*x)}

// ---- joints
function attach(s,i){
 let a=UP[i],I=i*3,A=a*3,{x,q,top,hung}=s
 turned(q,a*4,hung[I],hung[I+1],hung[I+2]);let ax=ox,ay=oy,az=oz;turned(q,i*4,top[I],top[I+1],top[I+2]);let bx=ox,by=oy,bz=oz
 let dx=x[I]+bx-x[A]-ax,dy=x[I+1]+by-x[A+1]-ay,dz=x[I+2]+bz-x[A+2]-az,l=Math.sqrt(dx*dx+dy*dy+dz*dz);if(l<1e-8)return
 let nx=dx/l,ny=dy/l,nz=dz/l,f=l/(yields(s,a,ax,ay,az,nx,ny,nz)+yields(s,i,bx,by,bz,nx,ny,nz));nx*=f;ny*=f;nz*=f
 push(s,i,bx,by,bz,-nx,-ny,-nz);push(s,a,ax,ay,az,nx,ny,nz)}
// How a part is turned against the one it hangs from, from the middle of what the joint allows: d as a quaternion, and l as
// angles, x and z for the way it points and y for the turn about its own length
let mA=0,mB=0,mC=0,mW=1,dX=0,dY=0,dZ=0,dW=1,lX=0,lY=0,lZ=0
function look(s,i){
 let Q=s.q,M=s.rig.mid,a=UP[i]*4,b=i*4,p=Q[a],q=Q[a+1],r=Q[a+2],w=Q[a+3],u=M[b],v=M[b+1],t=M[b+2],m=M[b+3]
 mA=w*u+m*p+q*t-r*v;mB=w*v+m*q+r*u-p*t;mC=w*t+m*r+p*v-q*u;mW=w*m-p*u-q*v-r*t
 p=Q[b];q=Q[b+1];r=Q[b+2];w=Q[b+3]
 dX=mW*p-w*mA-(mB*r-mC*q);dY=mW*q-w*mB-(mC*p-mA*r);dZ=mW*r-w*mC-(mA*q-mB*p);dW=mW*w+mA*p+mB*q+mC*r
 if(dW<0){dX=-dX;dY=-dY;dZ=-dZ;dW=-dW}
 let n=Math.sqrt(dY*dY+dW*dW);if(n<1e-6){lX=PI;lY=lZ=0;return}
 let ty=dY/n,tw=dW/n,x=tw*dX+ty*dZ,z=tw*dZ-ty*dX,l=Math.sqrt(x*x+z*z),k=l>1e-6?2*Math.atan2(l,n)/l:2
 lX=x*k;lZ=z*k;lY=2*Math.atan2(ty,tw)}
// turns two parts against each other, by the angle that the axis is long. soft: how far it gives way
function untwist(s,i,x,y,z,soft){
 let l=Math.sqrt(x*x+y*y+z*z);if(l<1e-6)return
 let a=UP[i],nx=x/l,ny=y/l,nz=z/l,f=l/(lazy(s.II,a*6,nx,ny,nz)+lazy(s.II,i*6,nx,ny,nz)+soft);nx*=f;ny*=f;nz*=f
 twist(s,i,-nx,-ny,-nz);twist(s,a,nx,ny,nz)}
function bend(s,i,e){
 look(s,i);let I=i*3,{half,rig}=s,hx=half[I],hy=half[I+1],hz=half[I+2],x=0,y=0,z=0,k=s.stiff[i]
 if(hz<0){let l=Math.sqrt(lX*lX+lZ*lZ);if(l>hx){let f=(l-hx)/l;x=lX*f;z=lZ*f}}
 else{let tight=i===9||i===12?s.tight[i]:0;if(i===10||i===13)s.tight[i-1]=TIGHT*clamp(1-(lX+rig.half[I]+3*D)/(65*D),0,1);x=lX>hx?lX-hx:lX<tight-hx?lX+hx-tight:0;z=lZ>hz?lZ-hz:lZ<-hz?lZ+hz:0}
 y=lY>hy?lY-hy:lY<-hy?lY+hy:0
 let ex=dX,ey=dY,ez=dZ,ew=dW
 if(x||y||z){
  let u=2*(mB*z-mC*0),v=2*(mC*x-mA*z),t=2*(mA*0-mB*x),X=x+mW*u+mB*t-mC*v,Y=mW*v+mC*u-mA*t,Z=z+mW*t+mA*v-mB*u // from the frame of the joint to the world
  if(y){turned(s.q,i*4,0,y,0);X+=ox;Y+=oy;Z+=oz}
  untwist(s,i,X,Y,Z,0)}
 if(k>0){ // towards the pose it holds
  let A=s.aim,o=i*4,p=A[o],q=A[o+1],r=A[o+2],w=A[o+3],X=w*ex-ew*p-(q*ez-r*ey),Y=w*ey-ew*q-(r*ex-p*ez),Z=w*ez-ew*r-(p*ey-q*ex),W=w*ew+p*ex+q*ey+r*ez;if(W<0){X=-X;Y=-Y;Z=-Z;W=-W}
  let l=Math.sqrt(X*X+Y*Y+Z*Z);if(l>1e-5){let w=2*Math.atan2(l,W),f=w/l,much=(i===9||i===12)&&w>.7?1+8*Math.min(1,(w-.7)/.9)**2:1;turned(s.q,o,X*f,Y*f,Z*f);untwist(s,i,ox,oy,oz,1/(k*much*e*e))}}} // much: the back of a thigh resists more and more


// ---- what touches what
// deep: how far part b is in something at r from its middle, whose surface points along n and goes at u. rub: how much it holds on
const OUT=.9 // m/s: what starts out inside something comes out of it no faster than this
function moved(s,b,rx,ry,rz){ // how far a point of a part has gone since the step began
 let i=b*3,{x,x0}=s;unturned(s.q,b*4,rx,ry,rz);turned(s.q0,b*4,ox,oy,oz);ox=x[i]+rx-x0[i]-ox;oy=x[i+1]+ry-x0[i+1]-oy;oz=x[i+2]+rz-x0[i+2]-oz}
function touch(s,b,rx,ry,rz,nx,ny,nz,deep,e,rub,ux=0,uy=0,uz=0){
 moved(s,b,rx,ry,rz)
 let mx=ox-ux*e,my=oy-uy*e,mz=oz-uz*e,m=mx*nx+my*ny+mz*nz,was=deep+m
 if(was>0)deep=Math.min(deep,Math.min(was,OUT*e)-m)
 if(deep<=0)return 0
 let f=deep/yields(s,b,rx,ry,rz,nx,ny,nz);push(s,b,rx,ry,rz,nx*f,ny*f,nz*f)
 mx-=m*nx;my-=m*ny;mz-=m*nz;let l=Math.sqrt(mx*mx+my*my+mz*mz)
 if(l>1e-9){mx/=l;my/=l;mz/=l;let g=Math.min(l/yields(s,b,rx,ry,rz,mx,my,mz),rub*f);push(s,b,rx,ry,rz,-mx*g,-my*g,-mz*g)}
 s.touching|=1<<b;return -m/e}
function rods(s,n){ // how far apart the rods of a pair are
 let [i,j]=PAIRS[n],{rod,x,q,rig}=s,a=rig.rods[i][0],b=rig.rods[j][0],I=i*7,J=j*7
 turned(q,a*4,rod[I],rod[I+1],rod[I+2]);let ax=x[a*3]+ox,ay=x[a*3+1]+oy,az=x[a*3+2]+oz;turned(q,a*4,rod[I+3],rod[I+4],rod[I+5]);let ux=ox,uy=oy,uz=oz
 turned(q,b*4,rod[J],rod[J+1],rod[J+2]);let cx=x[b*3]+ox,cy=x[b*3+1]+oy,cz=x[b*3+2]+oz;turned(q,b*4,rod[J+3],rod[J+4],rod[J+5]);let wx=ox,wy=oy,wz=oz
 let l=apart(ax,ay,az,ux,uy,uz,cx,cy,cz,wx,wy,wz);pX=ax+ux*oS;pY=ay+uy*oS;pZ=az+uz*oS;return l}
let pX=0,pY=0,pZ=0
const FLESH=2.5e4 // N/m: limbs that press on each other give way a little
function limbs(s,e){
 let {rig,x,reach}=s,soft=1/(FLESH*e*e)
 for(let n=0;n<PAIRS.length;n++){
  let g=s.gap[n],p=PAIRS[n],a=rig.rods[p[0]][0],b=rig.rods[p[1]][0],A=a*3,B=b*3,u=x[A]-x[B],v=x[A+1]-x[B+1],w=x[A+2]-x[B+2],far=reach[a]+reach[b];if(u*u+v*v+w*w>far*far)continue
  let l=rods(s,n);if(l>=g||l<1e-6)continue
  let nx=ox/l,ny=oy/l,nz=oz/l,rx=pX-x[A],ry=pY-x[A+1],rz=pZ-x[A+2],tx=pX-ox-x[B],ty=pY-oy-x[B+1],tz=pZ-oz-x[B+2]
  moved(s,a,rx,ry,rz);let mx=ox,my=oy,mz=oz;moved(s,b,tx,ty,tz);mx-=ox;my-=oy;mz-=oz
  let f=Math.min(g-l,2.2*e)/(yields(s,a,rx,ry,rz,nx,ny,nz)+yields(s,b,tx,ty,tz,nx,ny,nz)+soft);push(s,a,rx,ry,rz,nx*f,ny*f,nz*f);push(s,b,tx,ty,tz,-nx*f,-ny*f,-nz*f)
  // and they rub on each other
  let m=mx*nx+my*ny+mz*nz;mx-=m*nx;my-=m*ny;mz-=m*nz;m=Math.sqrt(mx*mx+my*my+mz*mz);if(m<1e-9)continue
  mx/=m;my/=m;mz/=m;f=Math.min(m/(yields(s,a,rx,ry,rz,mx,my,mz)+yields(s,b,tx,ty,tz,mx,my,mz)),.6*f);push(s,a,rx,ry,rz,-mx*f,-my*f,-mz*f);push(s,b,tx,ty,tz,mx*f,my*f,mz*f)}}

// ---------------------------------------------------------------- the ground, walls and cars
// Looked up once a frame. Somebody without a height of their own is drawn on the land, and lies on it as if it were level:
// y=0 is then base above the land, wherever that is. For all others y=0 is a height above the sea, base alone.
const MOST=220,TRI=16,NEAR=12 // triangles kept, the most of them that one ball may meet, and numbers for each: three corners and the way it faces
const land9=(x,z)=>gnd(x,z)-shelfAt(x,z),levelled=h=>!!mall?.on||h.up!==undefined,baseOf=h=>levelled(h)?h.up||0:(h.lift||shelfAt(h.x,h.z))-drawnSink(h.x,h.z)
function around(s,h,dt){
 let {x,v}=s,inside_=!!mall?.on,flat=levelled(h),X=h.q[0].x,Z=h.q[0].z,land=flat?0:land9(X,Z),base=baseOf(h)
 // whatever becomes of the place it is measured from, the body stays where it is
 let by=s.flat===flat?s.base-base:s.base+(s.flat?0:land9(X,Z))-base-land;if(Math.abs(by)>1e-6)shift(s,0,by,0)
 s.base=base;s.flat=flat;s.inside=inside_;s.level=base+land
 let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,z0=1e9,z1=-1e9,fast=0
 for(let b=0,i=0;b<N;b++,i+=3){let r=s.reach[b];x0=Math.min(x0,x[i]-r);x1=Math.max(x1,x[i]+r);y0=Math.min(y0,x[i+1]-r);y1=Math.max(y1,x[i+1]+r);z0=Math.min(z0,x[i+2]-r);z1=Math.max(z1,x[i+2]+r);fast=Math.max(fast,Math.abs(v[i])+Math.abs(v[i+1])+Math.abs(v[i+2]))}
 let more=.05+fast*dt;x0-=more;x1+=more;y0-=more;y1+=more;z0-=more;z1+=more
 // the ground itself. Where it counts as level, only a slope pulls sideways
 s.nx=s.nz=s.ax=s.az=s.high=0;s.ny=1;let u=0,w=0
 if(!inside_){u=(gnd(X+.4,Z)-gnd(X-.4,Z))/.8;w=(gnd(X,Z+.4)-gnd(X,Z-.4))/.8;if(Math.abs(u)>1.2||Math.abs(w)>1.2)u=w=0 // an edge, and no slope
  if(flat){let l=Math.sqrt(1+u*u+w*w);s.nx=-u/l;s.ny=1/l;s.nz=-w/l}else if(hypot(u,w)>.03){s.ax=-G*u;s.az=-G*w}}
 let floorAt=(a,b,y)=>inside_?-base:as(flat?base+y:GROUNDED,()=>footing(a,b))-base-(flat?0:land9(a,b))
 if(!flat&&(s.lookedX===undefined||hypot(X-s.lookedX,Z-s.lookedZ)>.4||s.looked!==base)){s.lookedX=X;s.lookedZ=Z;s.looked=base;s.plain=[[x0-.5,z0-.5],[x1+.5,z0-.5],[x0-.5,z1+.5],[x1+.5,z1+.5],[X,Z]].every(([a,b])=>Math.abs(floorAt(a,b,0))<.012)}
 if(flat)s.plain=false
 if(!s.plain){
  let mid=floorAt(X,Z,x[1]);if(!flat&&mid>x[1]+.5)mid=0 // that is over their heads
  s.high=-1e9
  for(let n=0;n<s.part.length;n++){ // under every ball by itself: on steps and over edges it differs from one end of a limb to the other
   let b=n*4,p=s.part[n],i=p*3;turned(s.q,p*4,s.ball[b],s.ball[b+1],s.ball[b+2]);let a=x[i]+ox,c=x[i+1]+oy,d=x[i+2]+oz,f=y0-mid>1.5?mid:floorAt(a,d,c)
   if(f-mid>.5&&c<f-.4)f=mid // hangs over an edge, beside what is higher
   s.over[n*2]=a;s.over[n*2+1]=d;s.floor[n]=s.under[p]=f;s.high=Math.max(s.high,f)}}
 // solid shapes. They are only known near a player on foot; from the car the outlines on the map have to do
 s.tris=0;s.segs.length=0
 let p=walk?person:pos;if(hypot(X-p.x,Z-p.z)>60)return
 if(inside_||walk&&hypot(X-p.x,Z-p.z)<40)onfoot.solids.near(x0,z0,x1,z1,(p,k,up)=>{
  if(s.tris>=MOST||Math.max(p[k],p[k+3],p[k+6])<x0||Math.min(p[k],p[k+3],p[k+6])>x1||Math.max(p[k+2],p[k+5],p[k+8])<z0||Math.min(p[k+2],p[k+5],p[k+8])>z1||Math.max(p[k+1],p[k+4],p[k+7])-s.level<y0-2||Math.min(p[k+1],p[k+4],p[k+7])-s.level>y1+2)return
  if(s.tri.length<(s.tris+1)*TRI){let old=s.tri;s.tri=new Float64Array(Math.max(24*TRI,old.length*2));s.tri.set(old)}
  let t=s.tri,o=s.tris*TRI;for(let i=0;i<9;i++)t[o+i]=p[k+i];for(let i=0;i<9;i+=3)t[o+i+1]-=s.level+(flat?0:u*(t[o+i]-X)+w*(t[o+i+2]-Z))
  let top=Math.max(t[o+1],t[o+4],t[o+7]);if(top<y0||Math.min(t[o+1],t[o+4],t[o+7])>y1||s.plain&&up>.9&&top<.006)return
  let ax=t[o+3]-t[o],ay=t[o+4]-t[o+1],az=t[o+5]-t[o+2],bx=t[o+6]-t[o],by=t[o+7]-t[o+1],bz=t[o+8]-t[o+2],nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=Math.sqrt(nx*nx+ny*ny+nz*nz);if(l<1e-7)return
  t[o+9]=nx/l;t[o+10]=ny/l;t[o+11]=nz/l;s.tris++},true)
 else local((x0+x1)/2,(z0+z1)/2,Math.max(x1-x0,z1-z0)/2,o=>{if(o.wall||o.r<.4)s.segs.push(o);return false})
 if(s.fresh)outside(s)
 let {free}=s
 for(let n=0;n<s.part.length;n++){ // which of them each ball may meet in this frame
  let b=n*4,j=n*3,i=s.part[n]*3;turned(s.q,s.part[n]*4,s.ball[b],s.ball[b+1],s.ball[b+2]);let a=x[i]+ox,c=x[i+1]+oy,d=x[i+2]+oz,far=s.ball[b+3]+more+.1,m=0,t=s.tri,past=false
  for(let k=0,o=0;k<s.tris&&m<NEAR;k++,o+=TRI){
   if(Math.abs((a-t[o])*t[o+9]+(c-t[o+1])*t[o+10]+(d-t[o+2])*t[o+11])>far||Math.max(t[o],t[o+3],t[o+6])<a-far||Math.min(t[o],t[o+3],t[o+6])>a+far||Math.max(t[o+2],t[o+5],t[o+8])<d-far||Math.min(t[o+2],t[o+5],t[o+8])>d+far||Math.max(t[o+1],t[o+4],t[o+7])<c-far||Math.min(t[o+1],t[o+4],t[o+7])>c+far)continue
   nearestOn(t,o,a,c,d);if((a-ox)**2+(c-oy)**2+(d-oz)**2>far*far)continue // the rim round a flat roof has long thin ones that only come near with their corners
   s.near[n*NEAR+m++]=k;past||=through(t,o,free[j],free[j+1],free[j+2],a,c,d)}
  s.nearN[n]=m;if(!past){free[j]=a;free[j+1]=c;free[j+2]=d}}}
function shift(s,u,v,w){for(let i=0;i<45;i+=3){s.x[i]+=u;s.x[i+1]+=v;s.x[i+2]+=w}for(let i=0;i<s.free.length;i+=3){s.free[i]+=u;s.free[i+1]+=v;s.free[i+2]+=w}}
// s.free is where the middle of each ball last was without having gone through anything. A wall, a roof or a rail holds it from that side,
// also if it is thin and the weight of the body has forced a hand or a foot through. At first it is found from the hips outwards, limb by limb
function outside(s){
 let {x,free}=s,from=Array(N),clear=(a,b)=>{for(let k=0;k<s.tris;k++)if(through(s.tri,k*TRI,a[0],a[1],a[2],b[0],b[1],b[2]))return false;return true},at=i=>[x[i*3],x[i*3+1],x[i*3+2]],got=Array(N).fill(true);s.fresh=false;from[0]=at(0)
 for(let i=1;i<N;i++){let p=UP[i];got[i]=got[p]&&clear(at(p),at(i));from[i]=got[i]?at(i):from[p]}
 s.part.forEach((i,n)=>{let b=n*4;turned(s.q,i*4,s.ball[b],s.ball[b+1],s.ball[b+2]);let to=[x[i*3]+ox,x[i*3+1]+oy,x[i*3+2]+oz];free.set(got[i]&&clear(from[i],to)?to:from[i],n*3)})}
// Does the way from a to b go through a triangle?
function through(t,o,ax,ay,az,bx,by,bz){
 let p=t[o],q=t[o+1],r=t[o+2],u=t[o+9],v=t[o+10],w=t[o+11],from=(ax-p)*u+(ay-q)*v+(az-r)*w,to=(bx-p)*u+(by-q)*v+(bz-r)*w;if(from*to>=0)return false
 let g=from/(from-to);return nearestOn(t,o,ax+(bx-ax)*g,ay+(by-ay)*g,az+(bz-az)*g)}
// The nearest place on a triangle, in ox, oy and oz. True if it lies inside and not on an edge
function nearestOn(t,o,x,y,z){
 let ax=t[o],ay=t[o+1],az=t[o+2],ux=t[o+3]-ax,uy=t[o+4]-ay,uz=t[o+5]-az,wx=t[o+6]-ax,wy=t[o+7]-ay,wz=t[o+8]-az,px=x-ax,py=y-ay,pz=z-az,a=0,b=0,inside=false
 let d1=ux*px+uy*py+uz*pz,d2=wx*px+wy*py+wz*pz
 if(d1>0||d2>0){
  let qx=px-ux,qy=py-uy,qz=pz-uz,d3=ux*qx+uy*qy+uz*qz,d4=wx*qx+wy*qy+wz*qz,rx=px-wx,ry=py-wy,rz=pz-wz,d5=ux*rx+uy*ry+uz*rz,d6=wx*rx+wy*ry+wz*rz
  let k=d1*d4-d3*d2,l=d5*d2-d1*d6,m=d3*d6-d5*d4
  if(d3>=0&&d4<=d3)a=1
  else if(k<=0&&d1>=0&&d3<=0)a=d1/(d1-d3)
  else if(d6>=0&&d5<=d6)b=1
  else if(l<=0&&d2>=0&&d6<=0)b=d2/(d2-d6)
  else if(m<=0&&d4-d3>=0&&d5-d6>=0){b=(d4-d3)/(d4-d3+d5-d6);a=1-b}
  else{let f=1/(k+l+m);a=l*f;b=k*f;inside=true}}
 ox=ax+ux*a+wx*b;oy=ay+uy*a+wy*b;oz=az+uz*a+wz*b;return inside}
const CLOTH=.72 // how well clothes hold on to tar
function contacts(s,e,left){
 let {x,q,ball,part}=s,seen=-1,low=false,X=0,Y=0,Z=0,nx=s.nx,ny=s.ny,nz=s.nz
 for(let n=0;n<part.length;n++){
  let b=part[n],i=b*3,k=n*4;if(b!==seen){seen=b;low=x[i+1]-s.reach[b]<s.high+.02}
  let near=s.nearN[n],cars=s.car;if(!low&&!near&&!cars&&!s.segs.length)continue
  turned(q,b*4,ball[k],ball[k+1],ball[k+2]);let rx=ox,ry=oy,rz=oz,r=ball[k+3],rub=b===11||b===14?s.grip:CLOTH;X=x[i]+rx;Y=x[i+1]+ry;Z=x[i+2]+rz
  if(low){let deep=s.plain?r-Y:(s.floor[n]+(s.over[n*2]-X)*nx/ny+(s.over[n*2+1]-Z)*nz/ny+r-Y)*ny;if(deep>0){let hard=touch(s,b,rx-nx*r,ry-ny*r,rz-nz*r,nx,ny,nz,deep,e,rub);thump(s,b,hard)}}
  for(let m=0;m<near;m++){
   let t=s.tri,o=s.near[n*NEAR+m]*TRI,j=n*3,a=t[o+9],c=t[o+10],d=t[o+11],up=(X-t[o])*a+(Y-t[o+1])*c+(Z-t[o+2])*d,u,v,w,l,deep
   if(Math.abs(up)>r+.35)continue
   if(through(t,o,s.free[j],s.free[j+1],s.free[j+2],X,Y,Z)){let f=up>0?-1:1;u=a*f;v=c*f;w=d*f;l=1;deep=r+Math.abs(up)} // back to where it came from
   else{nearestOn(t,o,X,Y,Z);u=X-ox;v=Y-oy;w=Z-oz;l=Math.sqrt(u*u+v*v+w*w);deep=r-l;if(deep<=0||l<1e-6)continue}
   u/=l;v/=l;w/=l;let hard=touch(s,b,rx-u*r,ry-v*r,rz-w*r,u,v,w,deep,e,rub);thump(s,b,hard)
   turned(q,b*4,ball[k],ball[k+1],ball[k+2]);rx=ox;ry=oy;rz=oz;X=x[i]+rx;Y=x[i+1]+ry;Z=x[i+2]+rz}
  for(let g of s.segs){
   if(g.hi!==undefined&&(Y+s.level>g.hi||Y+s.level<g.lo))continue
   let dx=g.u-g.x,dz=g.v-g.z,t=clamp(((X-g.x)*dx+(Z-g.z)*dz)/(dx*dx+dz*dz||1),0,1),u=X-g.x-dx*t,w=Z-g.z-dz*t,l=Math.sqrt(u*u+w*w),deep=r+g.r-l;if(deep<=0||l<1e-6)continue
   u/=l;w/=l;thump(s,b,touch(s,b,rx-u*r,ry,rz-w*r,u,0,w,deep,e,rub))}
  if(cars)carry(s,b,n,rx,ry,rz,r,X,Y,Z,e,left)}}
// What is heard: how hard the trunk and the head come down
function thump(s,b,hard){if(b<2)s.hit=Math.max(s.hit,hard);else if(b===2)s.knock=Math.max(s.knock,hard)}
// The car the player drives, as a box with a sloping bonnet and windscreen. It pushes whatever is in its way at its own speed
function roofOf(H,l){ // height at l metres ahead of its middle, and in oS how steeply it rises towards the front
 let [z0,z1]=H.cab,nose=H.bonnet*.82,run=(a,b,p,q)=>{oS=(q-p)/(b-a);return p+(l-a)*oS}
 if(l>z1)return run(z1,H.long,H.bonnet,nose)
 if(l>z1-.62)return run(z1-.62,z1,H.roof,H.bonnet)
 if(l>z0+.3){oS=0;return H.roof}
 if(l>z0-.1)return run(z0-.1,z0+.3,H.bonnet,H.roof)
 oS=0;return H.bonnet}
function carry(s,b,n,rx,ry,rz,r,X,Y,Z,e,left){
 let H=ours.hull,C=cos(a),S=sin(a),dx=X-(pos.x-carVX*left),dz=Z-(pos.z-carVZ*left),side=dx*C-dz*S,long=dx*S+dz*C,ex=H.side+r-Math.abs(side),ez=H.long+r-Math.abs(long);if(ex<=0||ez<=0)return // the nose is where long is negative
 let speed=hypot(carVX,carVZ)
 if(Y+r*.4<H.floor){ // under the sills: only a rolling tyre gets hold of it, lifts it and drags it a little
  if(speed>.5&&Math.abs(Math.abs(side)-ours.track)<.17&&ours.axles.some(z=>Math.abs(long-z)<.3)){let i=b*3;s.x[i]+=carVX*e*.35;s.x[i+2]+=carVZ*e*.35;s.x[i+1]+=Math.min(1.2,speed*.25)*e;s.struck=Math.max(s.struck,.4)}
  return}
 let top=roofOf(H,clamp(-long,-H.long,H.long)),t=oS,f=1/Math.sqrt(1+t*t),up=(top-Y)*f+r;if(up<=0)return
 let nx,ny=0,nz,deep
 if(up<ex&&up<ez){let g=t*f;nx=S*g;nz=C*g;ny=f;deep=up}
 else if(ex<ez){let g=Math.sign(side);nx=C*g;nz=-S*g;deep=ex}
 else{let g=Math.sign(long);nx=S*g;nz=C*g;deep=ez}
 let hard=touch(s,b,rx-nx*r,ry-ny*r,rz-nz*r,nx,ny,nz,deep,e,.3,carVX,0,carVZ);s.struck=Math.max(s.struck,1);s.thud=Math.max(s.thud,hard)}

// ---------------------------------------------------------------- one short step
function small(s,e,left){
 const {x,q,v,w,x0,q0,ax,az}=s
 for(let b=0,i=0,j=0;b<N;b++,i+=3,j+=4){
  v[i]+=ax*e;v[i+1]-=G*e;v[i+2]+=az*e;x0[i]=x[i];x0[i+1]=x[i+1];x0[i+2]=x[i+2];q0[j]=q[j];q0[j+1]=q[j+1];q0[j+2]=q[j+2];q0[j+3]=q[j+3]
  x[i]+=v[i]*e;x[i+1]+=v[i+1]*e;x[i+2]+=v[i+2]*e;spin(q,j,w[i]*e,w[i+1]*e,w[i+2]*e);inertia(s,b)}
 s.touching=0
 for(let i=1;i<N;i++)attach(s,i)
 for(let i=1;i<N;i++)bend(s,i,e)
 limbs(s,e);contacts(s,e,left)
 for(let i=N-1;i;i--)attach(s,i)
 for(let b=0,i=0,j=0;b<N;b++,i+=3,j+=4){
  v[i]=(x[i]-x0[i])/e;v[i+1]=(x[i+1]-x0[i+1])/e;v[i+2]=(x[i+2]-x0[i+2])/e
  let a=q[j],c=q[j+1],d=q[j+2],m=q[j+3],A=-q0[j],B=-q0[j+1],C=-q0[j+2],M=q0[j+3],f=(m*M-a*A-c*B-d*C<0?-2:2)/e
  w[i]=(m*A+M*a+c*C-d*B)*f;w[i+1]=(m*B+M*c+d*A-a*C)*f;w[i+2]=(m*C+M*d+a*B-c*A)*f
  // on the ground a part does not roll on for ever
  let k=s.touching>>b&1?1-Math.min(.5,s.drag*e):1-.25*e,l=w[i]*w[i]+w[i+1]*w[i+1]+w[i+2]*w[i+2];if(l>900)k*=30/Math.sqrt(l);w[i]*=k;w[i+1]*=k;w[i+2]*=k
  if(s.still>0){let g=1-Math.min(.5,s.still*e);v[i]*=g;v[i+1]*=g;v[i+2]*=g}}
 // joints rub
 let {II}=s
 for(let i=1;i<N;i++){
  let a=UP[i],I=i*3,A=a*3,dx=w[I]-w[A],dy=w[I+1]-w[A+1],dz=w[I+2]-w[A+2],l=dx*dx+dy*dy+dz*dz;if(l<1e-10)continue
  let o=i*6,p=a*6,W=(lazy(II,o,dx,dy,dz)+lazy(II,p,dx,dy,dz))/l,f=Math.min(1,s.rub[i]*e*W)/W
  if(i%3===0){turned(q,i*4,0,1,0);let t=(dx*ox+dy*oy+dz*oz)*.65;dx-=t*ox;dy-=t*oy;dz-=t*oz} // an arm or a leg rolls about its length more easily than it swings
  dx*=f;dy*=f;dz*=f
  w[I]-=II[o]*dx+II[o+1]*dy+II[o+2]*dz;w[I+1]-=II[o+1]*dx+II[o+3]*dy+II[o+4]*dz;w[I+2]-=II[o+2]*dx+II[o+4]*dy+II[o+5]*dz
  w[A]+=II[p]*dx+II[p+1]*dy+II[p+2]*dz;w[A+1]+=II[p+1]*dx+II[p+3]*dy+II[p+4]*dz;w[A+2]+=II[p+2]*dx+II[p+4]*dy+II[p+5]*dz}}

// ---------------------------------------------------------------- one frame
const WRUNG=FOLK_LIMBS.map(([b,i,j,p],n)=>[b,n,i,j,p]).filter(([b])=>b%3===0) // bone, its number in body.dir, its two joints, the bone it hangs from
const xOut=new Float64Array(45),jM=new T.Matrix3()
function step(h,dt){
 let rag=h.rag||h.limp,s=rag?.parts;if(!s)return
 rag.now=frame;if(dt<=0)return
 rag.pushed=false;heed(h,rag,s)
 s.car=(!walk||measured>.3)&&hypot(h.q[0].x-pos.x,h.q[0].z-pos.z)<ours.hull.long+1.6+measured*dt
 if(s.asleep){if(s.car&&measured>.3||s.flat&&Math.abs((h.up||0)-s.base)>.002)s.asleep=false;else{rag.age+=dt;return}}
 around(s,h,dt)
 // strength leaves the body, and what started out of place comes back
 let {rig}=s,ease=dt*5,w=s.awake,lain=rag.landed?s.age-s.down:0,settled=clamp(lain-.4,0,2)*4;if(w)will(s,w,dt)
 for(let i=1;i<N;i++){
  for(let c=0;c<3;c++){let I=i*3+c;if(s.half[I]>rig.half[I]&&rig.half[I]>=0)s.half[I]=Math.max(rig.half[I],s.half[I]-ease)}
  if(w)continue
  let g=s.age/s.lasts[i];g=g<1?s.strength[i]*(1-g*g):0;s.stiff[i]=(HOLD[i]*g+SLACK[i])*s.k*s.k;s.rub[i]=RUB[i]*(1+2.5*g+settled)
  let j=i*4,A=s.aim,p=s.from,l=rig.loose,m=p[j]*l[j]+p[j+1]*l[j+1]+p[j+2]*l[j+2]+p[j+3]*l[j+3]<0?-1:1,t=Math.min(1,g*1.5),n=0;for(let c=0;c<4;c++){A[j+c]=p[j+c]*t*m+l[j+c]*(1-t);n+=A[j+c]**2}n=1/Math.sqrt(n);for(let c=0;c<4;c++)A[j+c]*=n}
 PAIRS.forEach((_,n)=>{let g=rig.gaps[n]*s.k;if(s.gap[n]<g)s.gap[n]=Math.min(g,s.gap[n]+dt*.35)})
 s.grip=rag.age<(rag.grip||0)?1.1:.6;s.drag=rag.landed?5:2;s.still=rag.landed&&!s.car?w?.6:.6+clamp(lain-.8,0,2)*1.6+Math.max(0,lain-3.5)*4:0
 s.hit=s.knock=s.struck=s.thud=0
 let n=Math.max(1,Math.ceil(dt*RATE)),e=dt/n;for(let i=0;i<n;i++)small(s,e,dt-(i+1)*e)
 rag.age+=dt;s.age+=dt;s.since+=dt
 if(s.struck){rag.pushed=true;let speed=hypot(carVX,carVZ);if(speed>2.4){if(rag.age>(rag.quiet||0)&&(s.thud>1.5||s.struck<1)){impactSound('car',Math.max(speed*.5,s.thud)*s.struck,h);rag.quiet=rag.age+.6}if(rag.age>1){rag.age=1;rag.quiet=1.6}}}
 if(!rag.landed&&rag.age>.1&&s.touching&3){rag.landed=true;s.down=s.age;let most=s.age+.1;for(let i=1;i<N;i++)s.lasts[i]=Math.min(s.lasts[i],most);impactSound('land',Math.max(rag.impact*.74,s.hit*1.5),h)}
 else if(s.knock>1.8&&!s.knocked){s.knocked=true;impactSound('land',s.knock*1.2,h,.5)}
 show(h,rag,s)
 // at rest
 let quick=0;for(let i=0;i<45;i++)quick=Math.max(quick,Math.abs(s.v[i])*4,Math.abs(s.w[i]))
 s.calm=quick<.35+clamp(lain-1,0,2.5)*.2&&rag.age>.5&&s.touching&3?s.calm+dt:0;if(s.calm>.5-clamp(lain-1,0,2)*.15&&!s.car&&!w)s.asleep=true}
// Somebody who is awake falls with the chin on the chest and the hands out. Once down they hold what hurts, with a leg drawn up, on
// their back, front or side as they have come to lie
function will(s,w,dt){
 let {q,aim}=s,Q=s.k*s.k;w.t+=dt;turned(q,4,0,0,1);let on=oy;turned(q,4,1,0,0);let left=oy;if(s.touching&3&&w.t>.1)w.down+=dt
 let name=w.down<.1?'tuck':on>(w.name==='back'?.3:.5)?'back':on<(w.name==='front'?-.3:-.5)?'front':'side';if(!w.near||name!==w.name&&name!=='tuck'&&Math.abs(left)>.15)w.near=Math.abs(left)>.15?left<0?1:-1:Math.random()<.5?1:-1
 w.name=name;let goal=posed(s.rig,name,w.near),E=EFFORT[name],f=1-Math.exp(-dt*(name==='tuck'?14:5)),gives=smooth(w.t/w.gives)
 for(let i=1;i<N;i++){
  let near=(i<9?i>5:i>11)===w.near>0,much=E[i<3?i-1:i<9?near?2:3:near?4:5]*(i<3?1:i<9?smooth(w.t/.12):gives);w.level[i]+=(much-w.level[i])*(1-Math.exp(-dt*9))
  let l=w.level[i],j=i*4,m=aim[j]*goal[j]+aim[j+1]*goal[j+1]+aim[j+2]*goal[j+2]+aim[j+3]*goal[j+3]<0?-1:1,n=0
  s.stiff[i]=(HOLD[i]*l+SLACK[i])*Q;s.rub[i]=RUB[i]*(1+8*l);for(let c=0;c<4;c++){aim[j+c]+=(goal[j+c]*m-aim[j+c])*f;n+=aim[j+c]**2}n=1/Math.sqrt(n);for(let c=0;c<4;c++)aim[j+c]*=n}}
// Other parts of the game read and write rag.vel, the speed of every joint, and may move the body as a whole
const lent=Array.from({length:15},()=>V3())
function heed(h,rag,s){
 let {vel}=rag,far=0;for(let j=0;j<15;j++){let o=lent[j].set(vel[j].x-s.told[j*3],vel[j].y-s.told[j*3+1],vel[j].z-s.told[j*3+2]);far=Math.max(far,Math.abs(o.x),Math.abs(o.y),Math.abs(o.z))}
 if(far>1e-5){carried(s,h.q,lent);tell(rag,s);s.asleep=false}
 let {x,y,z}=h.q[0],u=x-s.last.x,v=y-s.last.y,w=z-s.last.z;if(Math.abs(u)+Math.abs(v)+Math.abs(w)>1e-5){shift(s,u,v,w);s.last.copy(h.q[0]);s.asleep=false}}
// Adds the movement of the joints to that of the parts they belong to
function carried(s,q,vel){
 for(let i=0;i<N;i++){
  let l=MOVES[i],n=l.length,I=i*3;jA.set(0,0,0);jB.set(0,0,0);for(let j of l){jA.add(q[j]);jB.add(vel[j])}jA.multiplyScalar(1/n);jB.multiplyScalar(1/n);jC.set(0,0,0)
  if(n>1){let xx=1e-4,yy=1e-4,zz=1e-4,xy=0,xz=0,yz=0
   for(let j of l){let {x,y,z}=jD.subVectors(q[j],jA);jC.add(jX.subVectors(vel[j],jB).cross(jD).negate());xx+=y*y+z*z;yy+=x*x+z*z;zz+=x*x+y*y;xy-=x*y;xz-=x*z;yz-=y*z}
   jC.applyMatrix3(jM.set(xx,xy,xz,xy,yy,yz,xz,yz,zz).invert());let most=jC.length();if(most>25)jC.multiplyScalar(25/most)}
  jD.set(s.x[I],s.x[I+1],s.x[I+2]).sub(jA);jX.crossVectors(jC,jD).add(jB);s.v[I]+=jX.x;s.v[I+1]+=jX.y;s.v[I+2]+=jX.z;s.w[I]+=jC.x;s.w[I+1]+=jC.y;s.w[I+2]+=jC.z}}
function tell({vel},s){ // and the other way round
 for(let i=0;i<N;i++)for(let [j,p] of s.rig.carry[i]){let I=i*3;turned(s.q,i*4,p.x*s.k,p.y*s.k,p.z*s.k);vel[j].set(s.v[I]+s.w[I+1]*oz-s.w[I+2]*oy,s.v[I+1]+s.w[I+2]*ox-s.w[I]*oz,s.v[I+2]+s.w[I]*oy-s.w[I+1]*ox);vel[j].toArray(s.told,j*3)}}
// The joints and the turn of every bone, for all that draws or asks. Hung together anew from the hips, so that no gap can show
function show(h,rag,s){
 let {q}=h,{rig}=s;xOut[0]=s.x[0];xOut[1]=s.x[1];xOut[2]=s.x[2];hang(s,xOut)
 for(let i=0;i<N;i++){
  for(let [j,p] of rig.carry[i]){let I=i*3;turned(s.q,i*4,p.x*s.k,p.y*s.k,p.z*s.k);q[j].set(xOut[I]+ox,xOut[I+1]+oy,xOut[I+2]+oz)}
  s.turn[i].fromArray(s.q,i*4).multiply(jQ.copy(rig.frame[i]).invert());let left=1-smooth(s.since/.3);if(left>0)s.turn[i].multiply(jQ.identity().slerp(s.skin[i],left))}
 // An upper arm or a thigh that is turned about its own length would wring the skin out at the shoulder or the hip. The joints at
 // both of its ends share that turn
 if(h.body)for(let [b,n,i,j,p] of WRUNG){
  jA.subVectors(q[j],q[i]).normalize().applyQuaternion(jQ.copy(s.turn[p]).invert());let to=h.body.dir[n],far=smooth((jA.dot(to)+.9)/.4)
  if(far>0)s.turn[b].slerp(jQ.setFromUnitVectors(to,jA).premultiply(s.turn[p]),.55*far)}
 h.x=q[0].x;h.z=q[0].z
 if(s.flat&&!s.inside){let here=land9(h.x,h.z);for(let p of q)p.y-=land9(p.x,p.z)-here;h.lift=CITY.climbers.lift(h.x,h.z)} // the shader lifts every point by the land under it
 s.last.copy(q[0]);tell(rag,s)}

// ---------------------------------------------------------------- how a fall begins
// How everybody drawn is moving, joint by joint, so that a fall goes on from there. drawWalker() in index.html calls this
let pace_=1/60,frame=0
function note(h){
 let p=h.past;if(!p){p=h.past=new Float32Array(90);for(let j=0;j<15;j++){p[j*3]=h.q[j].x;p[j*3+1]=h.q[j].y;p[j*3+2]=h.q[j].z}return}
 let f=pace_>1e-4?1/pace_:0;for(let j=0,i=0;j<15;j++,i+=3){let {x,y,z}=h.q[j];p[45+i]=(x-p[i])*f;p[46+i]=(y-p[i+1])*f;p[47+i]=(z-p[i+2])*f;p[i]=x;p[i+1]=y;p[i+2]=z}}
const limp=h=>h.rag||(h.limp&&frame-h.limp.now<2?h.limp:null) // h.limp: like h.rag, for those who are down but not out. It only counts while it is kept going
function begin(h,impact,much=1){
 let s=limp(h)?.parts
 if(!s){
  s=make(h);s.segs=[];s.rub=new Float64Array(15);s.tight=new Float64Array(15);s.grip=.6;s.high=0;s.drag=2;s.still=0;s.ax=s.az=0;s.base=baseOf(h);s.flat=levelled(h);adopt(h,s)
  let p=h.past;if(p&&much){let far=0;for(let j=0;j<15;j++){lent[j].fromArray(p,45+j*3);far=Math.max(far,lent[j].length())}if(far<14){for(let o of lent)o.multiplyScalar(much);carried(s,h.q,lent)}}}
 s.asleep=false;s.calm=0;s.knocked=false;s.awake=null;h.limp=null
 return{vel:Array.from({length:15},()=>V3()),age:0,impact,parts:s,links:null,now:frame}}
// Pushes a body at go m/s along dx, dz. What is struck goes first and the rest is pulled along: a kick to the belly folds them
// over it, with the chin down and arms and legs trailing. high: how far above their feet the blow lands. all: how much of the
// speed every part has from the start, less towards the feet. more: what the struck parts get on top of that
function strike(s,dx,dz,go,{high=1.2,all=.5,more=1,wide=.3,lift=0,round=0}={}){
 let {x,v,w}=s,k=s.k,struck=high>1.35?[1,2]:high<.75?[9,10,11,12,13,14]:[0,1]
 for(let b=0,i=0;b<N;b++,i+=3){
  let y=x[i+1]/k,near=struck.includes(b)?Math.exp(-(((y-high)/wide)**2)):0,limb=b===2||b>2&&b<9?.8:1,g=go*(all*limb*clamp(y/.95,0,1.1)+more*near)
  v[i]+=dx*g;v[i+2]+=dz*g;v[i+1]+=lift*clamp(y/.5,0,1);if(round&&b<3)w[i+1]+=round*(.4+near)}}
// Swings a limb about the joint it hangs from, with all that hangs from it. The axis is the chest's or the hips' own: x to
// their left, y up, z forward; about -x a limb that hangs down goes forward, about +z to the left
function swing(s,b,x,y,z){
 turned(s.q,(b<9?1:0)*4,x,y,z);let {top,v,w}=s,wx=ox,wy=oy,wz=oz;turned(s.q,b*4,top[b*3],top[b*3+1],top[b*3+2]);let X=s.x[b*3]+ox,Y=s.x[b*3+1]+oy,Z=s.x[b*3+2]+oz
 for(let c=b;c<b+3-b%3;c++){let i=c*3,dx=s.x[i]-X,dy=s.x[i+1]-Y,dz=s.x[i+2]-Z;w[i]+=wx;w[i+1]+=wy;w[i+2]+=wz;v[i]+=wy*dz-wz*dy;v[i+1]+=wz*dx-wx*dz;v[i+2]+=wx*dy-wy*dx}}
function buckle(s,leg,go){swing(s,leg,-go,0,0);swing(s,leg+1,2*go,0,0);swing(s,leg+2,-go,0,0)}
function strength(s,T,much=1){for(let i=1;i<N;i++){s.strength[i]=much;s.lasts[i]=T(i);look(s,i);let j=i*4;s.from[j]=dX;s.from[j+1]=dY;s.from[j+2]=dZ;s.from[j+3]=dW}s.age=0;s.down=0}
// Knocked out. hit says what did it: {kind, fist, high: how far above their feet, side: -1 or 1 for a blow from the side}
function knockOut(h,dx,dz,soundKind='punch',{kind='punch',fist='',high=1.5,side=0}={}){
 let k=hypot(dx,dz),again=!!h.rag?.parts,falls=!!limp(h),rag=h.rag=begin(h,k||1),s=rag.parts,l=k||1,up=!again&&s.x[1]>.55*s.k,fists=high>1.35&&kind!=='stomp',chance=rand()
 // Most go over the way they were hit. Some sink into a heap where they stand, and a few go over stiff as a board
 let way=chance<(fists?.34:.12)?'heap':chance>(fists?.86:.97)?'board':'over',go=k?clamp(.55+.2*k,.9,2.8)*(way==='heap'?.72:1):0,off=(rand()-.5)*.35
 let ux=(dx*cos(off)-dz*sin(off))/l,uz=(dz*cos(off)+dx*sin(off))/l,lift=clamp((k-5)/6,0,.8)*k*.15
 impactSound(soundKind,k||1,h);rag.grip=lift>.4||high<.75?.06:.5
 if(k&&!(falls&&['toss','pull','sweep','fall'].includes(kind))){ // the fall itself has them going already
  let how={high,lift,round:side*3+(rand()-.5)*1.6}
  if(!up)Object.assign(how,{all:.8,more:0,lift:0})
  else if(kind==='stomp')Object.assign(how,{all:.5,more:.2,lift:-2.4})
  else if(fists)Object.assign(how,{all:.75,more:fist==='upper'?.7:1,wide:.24,lift:fist==='upper'?1.1:lift})
  else if(high<.75)Object.assign(how,{all:.2,more:1.7,wide:.3,lift:.3}) // off their feet
  else Object.assign(how,{all:.62,more:1.15,wide:.3})
  strike(s,ux,uz,go,how)}
 if(!again){
  let first=rand()<.5?9:12,slow=up?.8+.5*rand():.6
  strength(s,i=>slow*(way==='board'?(i>8?.6:i<3?.5:.35):way==='heap'?(i===1?.2:i===2?.12:i<9?.1:i>=first&&i<first+3?.05:.13):i===1?.3:i===2?.12:i<9?.12:i>=first&&i<first+3?.08:.2))
  // one knee gives way before the other, and the arms fly out
  if(up&&way!=='board'){buckle(s,first,way==='heap'?2.2+rand():1+rand());if(way==='heap')buckle(s,21-first,1.2*rand())}
  if(up)for(let [arm,to] of [[3,-1],[6,1]])swing(s,arm,-2.4*rand(),0,to*(.6+2.6*rand()))}
 tell(rag,s);return s}
// Hit by a car, or thrown. at: the joint that was struck, for somebody who sits or lies
function thrown(h,dx,dz,at,soundKind='car'){
 let k=hypot(dx,dz),low=h.rest||h.rag||h.tossed,rag=h.rag=begin(h,k,.6),s=rag.parts;impactSound(soundKind,k,h);rag.grip=0
 let {x,v,w}=s,l=k||1;if(low&&!at)at=h.q[1]
 for(let b=0,i=0;b<N;b++,i+=3){
  let y=x[i+1]
  if(low){let near=Math.exp(-(((x[i]-at.x)**2+(y-at.y)**2+(x[i+2]-at.z)**2)/.25)),g=.42+.4*near;v[i]+=dx*g;v[i+2]+=dz*g;v[i+1]+=Math.min(4,k*(.06+.12*near))}
  else if(soundKind==='car'){let g=.92-.62*smooth((y/s.k-.5)/.55);v[i]+=dx*g;v[i+2]+=dz*g;v[i+1]+=Math.min(3,k*.1)*(1-smooth((y/s.k-.8)/.5))} // the legs are knocked from under them, and the rest goes over the bonnet
  else{let g=.75;v[i]+=dx*g;v[i+2]+=dz*g}}
 strength(s,i=>i===1?.22:i===2?.14:.1);tell(rag,s);return s}
// Down, but not out: thrown, pulled over, swept off their feet or fallen from a wall. speed: how fast each joint is going, if they come
// out of somebody's hands. go and how: a push, see strike(). gives: the seconds until there is strength in the legs again
function down(h,{speed=null,much=1,dx=0,dz=0,go=0,how=null,gives=.3,landed=false}={}){
 let rag=begin(h,Math.max(go,5),speed?0:1),s=rag.parts;h.limp=rag;rag.grip=.05;rag.landed=landed
 if(speed){for(let i=0;i<15;i++)lent[i].copy(speed[i]).multiplyScalar(much);carried(s,h.q,lent)}
 if(how)strike(s,dx,dz,go,how)
 wake(h,gives);tell(rag,s);return rag}
function wake(h,gives=.6){let s=limp(h)?.parts;if(!s||s.awake)return;strength(s,()=>1);s.aim.set(s.from);s.awake={t:0,down:0,near:0,name:'',level:new Float64Array(15),gives};s.asleep=false}
// Back to being posed: the way each part is turned goes over from how it lay, see folkBones() in index.html
function hand(h,s){folkBones(h,FOLK_MAX-1);h.skin={left:1,turn:s.turn.map((t,b)=>fRot[b].clone().invert().multiply(t))}}
return {step,note,rigOf,knockOut,thrown,down,wake,hand,limp,drawn:h=>(h.rag||h.limp?.now===frame&&h.limp)?.parts,pace:dt=>{pace_=dt;frame++},PAIRS,UP}})()
// Used all over the game
function topple(h,dx,dz,soundKind,hit){CITY.ragdoll.knockOut(h,dx,dz,soundKind,hit)}
function fling(h,dx,dz,at,soundKind){CITY.ragdoll.thrown(h,dx,dz,at,soundKind)}
function integrateRag(h,dt){CITY.ragdoll.step(h,dt)}
