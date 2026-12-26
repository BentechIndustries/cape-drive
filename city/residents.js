// Two people with a place of their own: a man having a smoke outside 6 Spencer Road, and one who walks up and down
// Rugby Road. Both are invented. They are there at any hour, and like everybody else are only drawn when the player
// is within 126 m. The bodies come from PEOPLE_PACK.
//
// h.tough: leave him alone and he minds his own business. Start on him, or run him over, and he fights until the player
// has run well away. Nothing knocks him out but a shot in the head; he only goes down for a moment. The rules are in city/combat.js.
//
// h.manner changes what one person does: `pose` moves joints after pose() has set them, `bones` turns single bones,
// `hold` places what is in the hands once the bones are known, and `away` runs instead of these while the player is too
// far off to see them.
{
const col=(v,k=1)=>new T.Color(v).multiplyScalar(k)
// dye: skin, top, trousers, shoes, hair, eyes, cap or scarf
const person_=(x,z,r,more)=>{let h={x,z,r,homeX:x,homeZ:z,span:0,dir:1,step:2,step0:2,speed:1,run:false,idle:false,scale:1,rag:null,q:Array.from({length:15},()=>new T.Vector3()),gait:1,arms:1,stoop:.02,
 face:new T.Quaternion(),feet2:[new T.Quaternion(),new T.Quaternion()],body:null,habits:{always:1},rank:0,tough:true,grit:Infinity,...more}
 h.dye=h.dye.map(c=>c.isColor?c:col(c));people.push(h);pose(h);return h}

// ---------------------------------------------------------------- the smoker
// `pose` lifts the right arm for each drag, `hold` puts the cigarette between the fingers.
const ROUND=12.5 // seconds from one drag to the next
const ease=(t,a,b)=>{t=clamp((t-a)/(b-a),0,1);return t*t*(3-2*t)}
let smoke=null
function smokeKit(){
 let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d'),f=g.createRadialGradient(32,32,0,32,32,32);f.addColorStop(0,'#fff');f.addColorStop(.45,'#fff7');f.addColorStop(1,'#fff0');g.fillStyle=f;g.fillRect(0,0,64,64)
 let map=new T.CanvasTexture(c),cigarette=new T.Group(),cloud=new T.Group(),part=(r,from,to,m)=>{let o=new T.Mesh(new T.CylinderGeometry(r,r,to-from,8).translate(0,(from+to)/2,0),m);cigarette.add(o);return o}
 part(.0044,0,.024,new T.MeshStandardMaterial({color:0xc98a4b,roughness:.9}));part(.0042,.024,.076,new T.MeshStandardMaterial({color:0xf4f1ea,roughness:.9}))
 let ember=part(.0043,.076,.081,new T.MeshBasicMaterial({color:0xff5a1c})).material
 let puffs=Array.from({length:26},()=>{let o=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,opacity:0}));o.visible=false;o.userData={age:1,life:1,go:new T.Vector3()};cloud.add(o);return o})
 cigarette.visible=cloud.visible=cigarette.userData.solid=false;S.add(cigarette,cloud);handheld.push(cigarette,cloud)
 return {cigarette,cloud,ember,puffs,tip:new T.Vector3(),mouth:new T.Vector3(),ahead:new T.Vector3(),wisp:0,breath:0}}
function puff(from,go,life,size,grow,thick){let o=smoke.puffs.find(o=>!o.visible);if(!o)return;o.position.copy(from);o.userData={age:0,life,size,grow,thick,go:go.clone()};o.material.rotation=Math.random()*6;o.visible=true}
function drift(dt){
 let shade_=.86-.7*night
 for(let o of smoke.puffs)if(o.visible){let d=o.userData;d.age+=dt;if(d.age>d.life){o.visible=false;continue}
  let k=d.age/d.life,slow=Math.exp(-dt*1.9);d.go.x=d.go.x*slow+.05*dt;d.go.z*=slow;d.go.y+=(.2-d.go.y)*(1-slow)
  o.position.addScaledVector(d.go,dt);o.scale.setScalar(d.size+d.grow*Math.sqrt(k));o.material.opacity=d.thick*Math.min(1,k*8)*(1-k)**1.4;o.material.color.setScalar(shade_)}}
const MOUTH=[0,-.134,.114],GRIP=[.036,-.068,.12] // from the head joint, and from the right wrist, in the resting body
const smoking={
 pose(h,dt){
  if(!h.body||h.hit){if(h.wrist)h.wrist.w=0;return}
  h.wrist||={turn:new T.Quaternion(),w:0}
  h.puffing=((h.puffing||0)+dt)%ROUND
  let {q,scale:k,body:B,yaw,wrist}=h,t=h.puffing,up=ease(t,.4,1.7)*(1-ease(t,3.3,4.4)),drag=ease(t,1.7,2)*(1-ease(t,2.9,3.2))
  let s=sin(yaw),c=cos(yaw),turned=(a,y,f)=>new T.Vector3(c*a+s*f,y,c*f-s*a) // to his left, up, forward
  let mouth=new T.Vector3(...MOUTH).multiplyScalar(k).applyQuaternion(h.face).add(q[2]),look=new T.Vector3(0,0,1).applyQuaternion(h.face)
  // at the lips: fingers up and across, the palm towards the face
  let N=look.clone().negate(),H=new T.Vector3(0,.72,0).add(new T.Vector3(.7,0,0).applyQuaternion(h.face));H.addScaledVector(N,-H.dot(N)).normalize()
  let U=new T.Vector3().crossVectors(look,H),rest=new T.Matrix4().makeBasis(new T.Vector3(0,-.8,.6),new T.Vector3(0,.6,.8),new T.Vector3(-1,0,0))
  wrist.turn.setFromRotationMatrix(new T.Matrix4().makeBasis(H,U,look).multiply(rest.transpose()));wrist.w=up
  let atLips=mouth.clone().addScaledVector(look,.022).sub(new T.Vector3(...GRIP).multiplyScalar(k).applyQuaternion(wrist.turn))
  let low=q[9].clone().add(turned(-.11*k,-.4*k,.2*k)),hand=low.lerp(atLips,up).addScaledVector(turned(-.05,0,.1),4*up*(1-up)*.6)
  // shoulder, elbow, hand
  let A=B.upper*k,E=B.fore*k,to=hand.sub(q[9]),d=clamp(to.length(),.1,A+E-.006);to.normalize()
  let along=(A*A-E*E+d*d)/(2*d),pole=turned(-.55,-1,-.35+.3*up);pole.addScaledVector(to,-pole.dot(to)).normalize()
  q[10].copy(q[9]).addScaledVector(to,along).addScaledVector(pole,Math.sqrt(Math.max(0,A*A-along*along)));q[11].copy(q[9]).addScaledVector(to,d)
  // smoke: a thread from the tip, and a breath out after each drag
  let far=hypot(cam.position.x-h.x,cam.position.z-h.z)>45,lift=gnd(h.x,h.z)
  smoke.ember.color.set(0xff5a1c).multiplyScalar(.7+1.5*drag)
  if(far){for(let o of smoke.puffs)o.visible=false;return}
  drift(dt)
  if(smoke.placed&&(smoke.wisp-=dt)<0){smoke.wisp=.26;puff(smoke.tip,new T.Vector3((Math.random()-.5)*.04,.2,(Math.random()-.5)*.04),2.3,.012,.1,.3)}
  if(t>4.3&&t<5.7&&(smoke.breath-=dt)<0){smoke.breath=.1;mouth.y+=lift;puff(mouth.addScaledVector(look,.03),look.multiplyScalar(.75).add(new T.Vector3((Math.random()-.5)*.12,-.04,(Math.random()-.5)*.12)),1.9,.03,.27,.26)}},
 bones(h,rest){ // the wrist turns to the lips, and the forearm turns with it so that the cuff does not twist
  if(!h.wrist?.w||h.brawl||h.rag)return
  let {turn,w}=h.wrist,along=rest.dir[1].clone().applyQuaternion(turn),arm=new T.Vector3().subVectors(h.q[11],h.q[10]).normalize()
  fRot[4].slerp(new T.Quaternion().setFromUnitVectors(along,arm).multiply(turn),w*.8);fRot[5].slerp(turn,w)},
 hold(h){
  if(!smoke||!h.wrist||h.brawl||h.rag||h.hit)return
  let k=h.scale,o=smoke.cigarette,turn=fRot[5],way=new T.Vector3(-1,-.12,.2).normalize()
  o.position.set(...GRIP).multiplyScalar(k).applyQuaternion(turn).add(h.q[11]);o.position.y+=gnd(h.x,h.z)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),way).premultiply(turn);way.applyQuaternion(turn);o.position.addScaledVector(way,-.022)
  smoke.tip.copy(o.position).addScaledVector(way,.082);smoke.placed=o.visible=smoke.cloud.visible=true}}

// ---------------------------------------------------------------- the walker
// A heavier build than any of the twelve bodies, made from one of them: the trunk is let out round the middle, the
// limbs and neck a little, and the arms move out to make room.
const hump=(y,at,wide)=>Math.exp(-(((y-at)/wide)**2))
function heavier(from){
 let arm=.045,b={...from,q:from.q.map((p,i)=>p.clone().setX(p.x+(i>8?Math.sign(p.x)*arm:0)))}
 let shape=(p,arms,side,out)=>{ // arms: how far this point belongs to an arm
  let {x,y,z}=p,belly=hump(y,1.11,.19),chest=hump(y,1.34,.13),hips=hump(y,.9,.13),t=(1-arms)*(y<1.55?1:0)
  let X=x*(1+t*(.30*belly+.13*chest+.15*hips)),Z=z+t*((z>0?.42:.18)*belly+.16*chest+.2*hips)*(z+.02)+t*.05*belly*smoothUp(z)
  if(y<.86){let mid=side*.125,k=.15*smoothUp((y-.12)*.35)*(1-smoothUp(y-.74));X+=(x-mid)*k;Z+=z*k} // legs
  if(y>1.44){let k=.11*hump(y,1.52,.07)*(1-arms);X+=x*k;Z+=(z-.02)*k} // neck and jaw
  return out.set(X+Math.sign(x)*arm*arms,y,Z)}
 b.lods=from.lods.map(m=>{
  let g=new T.InstancedBufferGeometry(),old=m.geometry;for(let k in old.attributes)g.setAttribute(k,old.attributes[k]);g.setIndex(old.index);g.groups=old.groups
  let P=old.attributes.position.clone(),N=old.attributes.normal.clone(),{boneAt,boneBy}=old.attributes
  let p=new T.Vector3(),n=new T.Vector3(),o=new T.Vector3(),d=[0,1,2].map(()=>new T.Vector3()),J=new T.Matrix3(),e=.002
  for(let i=0;i<P.count;i++){
   let arms=0;for(let j=0;j<4;j++){let k=boneAt.getComponent(i,j);if(k>2&&k<9)arms+=boneBy.getComponent(i,j)}
   p.fromBufferAttribute(P,i);let side=Math.sign(p.x)||1;shape(p,arms,side,o)
   for(let a of [0,1,2]){let q=p.clone();q.setComponent(a,q.getComponent(a)+e);shape(q,arms,side,d[a]).sub(o).divideScalar(e)}
   J.set(d[0].x,d[1].x,d[2].x,d[0].y,d[1].y,d[2].y,d[0].z,d[1].z,d[2].z).invert().transpose()
   n.fromBufferAttribute(N,i).applyMatrix3(J).normalize();P.setXYZ(i,o.x,o.y,o.z);N.setXYZ(i,n.x,n.y,n.z)}
  g.setAttribute('position',P);g.setAttribute('normal',N)
  let rows=new T.InstancedBufferAttribute(new Float32Array(FOLK_MAX),1);rows.setUsage(T.DynamicDrawUsage);g.setAttribute('row',rows)
  let mesh=new T.InstancedMesh(g,m.material,FOLK_MAX);mesh.customDepthMaterial=m.customDepthMaterial;mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.count=0;mesh.visible=mesh.userData.solid=false;S.add(mesh);return mesh})
 return b}
// The top half of one body on the trousers and shoes of another. Only the triangles that are worn are kept. Each half
// keeps its own picture, so the mesh has two materials.
const BONE_AT=[0,1,2,9,10,11,12,13,14,3,4,5,6,7,8] // the joint each bone starts from
function trousersFrom(top,legs){
 let shift=BONE_AT.map(j=>top.q[j].clone().sub(legs.q[j])),shade=folkDepth(null)
 return {...top,lods:top.lods.map((m,level)=>{
  let halves=[m,legs.lods[level]],index=[],groups=[],picked=[],total=0
  halves.forEach(({geometry:{attributes:a,index:ix}},n)=>{
   let wears=i=>{let part=a.part.getX(i),low=part===2||part===3,leg=0,arm=0;for(let j=0;j<4;j++){let k=a.boneAt.getComponent(i,j),w=a.boneBy.getComponent(i,j);if(k>8)leg+=w;else if(k>2)arm+=w}
    return n?low&&arm<.5:!low&&(part>0||leg<.5)}
   let to=new Map(),start=index.length;for(let t=0;t<ix.count;t+=3){let v=[0,1,2].map(k=>ix.getX(t+k));if(v.every(wears))for(let i of v){if(!to.has(i))to.set(i,total++);index.push(to.get(i))}}
   groups.push([start,index.length-start,n]);picked.push([...to.keys()])})
  let g=new T.InstancedBufferGeometry()
  for(let k of ['position','normal','part','uv','boneAt','boneBy','fist']){
   let size=m.geometry.attributes[k].itemSize,out=new Float32Array(total*size),o=0
   halves.forEach((h,n)=>{let {boneAt,boneBy,[k]:a}=h.geometry.attributes
    for(let i of picked[n]){let at=o;for(let c=0;c<size;c++)out[o++]=a.getComponent(i,c)
     if(n&&k==='position'){ // the hips, knees and ankles of the two do not sit in quite the same place
      for(let j=0;j<4;j++){let d=shift[boneAt.getComponent(i,j)],w=boneBy.getComponent(i,j);out[at]+=d.x*w;out[at+1]+=d.y*w;out[at+2]+=d.z*w}
      let tuck=1-.07*smoothUp((out[at+1]-.93)*2);out[at]*=tuck;out[at+2]*=tuck}}}) // under the shirt
   g.setAttribute(k,new T.BufferAttribute(out,size))}
  g.setIndex(index);for(let q of groups)g.addGroup(...q)
  return {geometry:g,material:halves.map(h=>h.material),customDepthMaterial:shade}})}}
const smoothUp=v=>{v=clamp(v/.12,0,1);return v*v*(3-2*v)}
const strolling={
 away(h,dt,player){if(!h.rag&&!h.brawl)stroll(h,dt,player)}, // he keeps going, so he can be met anywhere on the road
 pose(h){ // the arms hang clear of the body
  let s=sin(h.yaw),c=cos(h.yaw);for(let [j,o] of [[10,-.05],[11,-.075],[13,.05],[14,.075]]){h.q[j].x+=c*o;h.q[j].z-=s*o}}}
// The pavement on the south side of Rugby Road in Oranjezicht, end to end. The line was searched for metre by metre with
// circleHit so that it stays clear of trees, lamps and walls. Search again if those move.
const RUGBY=[[2075.8,3152.1],[2141.7,3181.2],[2142.6,3181.6],[2145.5,3182.4],[2148.1,3184.0],[2194.2,3204.4],[2215.3,3217.1],[2216.2,3217.5],[2218.8,3219.0],[2219.6,3219.6],[2237.5,3230.6],[2239.4,3231.4],[2240.2,3232.0],[2242.7,3233.6],[2245.1,3235.6],[2273.1,3252.7],[2274.1,3253.2],[2275.9,3254.3],[2276.9,3254.6],[2287.7,3259.5],[2292.0,3260.8],[2298.0,3262.0],[2303.3,3262.2],[2311.4,3262.3],[2312.4,3262.4],[2313.4,3262.3],[2320.4,3262.3],[2321.4,3262.2],[2325.4,3262.2],[2339.4,3263.4],[2357.5,3268.6],[2379.9,3273.3],[2405.2,3276.5],[2406.5,3276.8],[2408.1,3277.5],[2412.7,3281.7],[2414.7,3284.1],[2415.5,3284.6],[2425.9,3294.0],[2426.8,3294.5],[2428.3,3295.9],[2429.1,3296.4],[2441.0,3307.0],[2446.8,3310.4],[2450.8,3312.3],[2455.1,3313.4],[2457.9,3314.7],[2460.9,3315.0],[2473.5,3318.3],[2476.3,3319.5],[2479.3,3319.8],[2517,3329.8],[2521.0,3330.3],[2524.7,3331.9],[2546,3337.5]]

folkLoading?.then(()=>{
 if(!folk.ready)return
 folk[12]=heavier(trousersFrom(folk[5],folk[2]));smoke=smokeKit() // now, so that prepare() makes their materials ready too
 person_(7413.42,1437.6,-1.909,{look:2,idle:true,scale:1.02,manner:smoking,dye:[0xffffff,0x36404f,0x5a6b7e,0x6a5a50,col(0xe6ca8c,1.45),0xffffff,0x23262c]})
 let n=Math.floor(RUGBY.length/2),[a,b]=[RUGBY[n],RUGBY[n+1]]
 person_(...a,Math.atan2(b[0]-a[0],b[1]-a[1]),{look:12,speed:1.15,gait:.92,manner:strolling,path:RUGBY,leg:n,homeLeg:n,along:0,dye:[0xffffff,0x4a7393,0x434f60,0x4a4542,0x4b433d,0xffffff,0x23262c]})
})
}
