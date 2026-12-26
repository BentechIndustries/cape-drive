'use strict'
// The front doors of the car that the player drives. city/doors.js opens the doors of the many cars that are drawn from one
// shape. The Golf is a model by itself, so here its doors are cut out of its bodywork, with their windows, mirrors, handles and
// seals. The inside of the doors as the driver sees it, in the Golf and in every other car, comes with its triangles sorted
// already (`door` of kit().build in index.html).
//
// The triangles of a door lie at one end of the mesh they belong to: the left one first, the right one last. A shut door is
// drawn with the rest and costs nothing. An open one is left out there and drawn by itself, turned on its hinge, from the same
// points. So city/crash.js dents a door the same, open or shut.
CITY.ownDoors=(()=>{
const {plans,moved,split,grow,pieces}=CITY.doors
const LOW=.27,FRONT=-.79,BACK=.33,TOP=1.321 // of the door, along its shut lines
const CARD=.745,FRAME=.034 // how far from the middle of the car its inner side is, and how deep the frame of the window
const JAMB=.1 // how far in the edge of the opening goes
const A=[-.738,BELT],B=[-.11,TOP],C=[.325,TOP],D=[BACK,BELT],UNDER=BELT-.004 // round the window
// how far out the bodywork is at z, y, below the windows and beside them. The same sum as wall() and cabinSide() in index.html: some of
// the functions that those need have names that other files have taken by now
const slim=z=>1-(z<0?.045:.03)*Math.abs(z/1.85)**3
function flank(z,y){
 if(y<=UNDER){let c=clamp((y-BELT+EDGE)/EDGE,0,1);return (wide(y)-EDGE*(1-Math.sqrt(1-c*c)))*slim(z)}
 let v=(y-BELT)/(RAIL-BELT),low=[COWL+.09,TAIL-.02],high=[-.14,1.29],[a,b]=mixed(low,high,v),t=clamp((z-a)/(b-a),0,1),at=([p,q])=>slim(p+(q-p)*t)
 return (wide(BELT)-EDGE)*at(low)*(1-v)+.622*at(high)*v}
const row=(a,b,n)=>span(0,1,n).map(t=>mixed(a,b,t)),over=([z,y],[u,v])=>[y-v,u-z,(y-v)*z+(u-z)*y]
for(let side of [1,-1]){
 let on=([z,y])=>[-side*flank(z,y),y,z]
 plans.set('golf'+side,{side,slide:false,on,belt:BELT,sill:LOW,z0:FRONT,z1:BACK,foot:()=>LOW,W:.814,box:[FRONT,BACK,LOW,TOP],
  hinge:[on([FRONT,BELT-.25])[0]+side*.05,FRONT],
  d:{side:[[.18,.76],[.3,.783],[.5,.804],[.69,.814],[.8,.803],[.9,.785]],cowl:-.87,roofW:.622}, // to find the mirror, and what is too far in to be part of the door
  pieces:[[[1,0,FRONT],[-1,0,-BACK],[0,1,LOW],[0,-1,-BELT]],[[0,1,BELT],over(B,A),over(D,C),over(C,B)]],
  lower:[...row([FRONT,UNDER],[FRONT,LOW],7),...row([FRONT,LOW],[BACK,LOW],8).slice(1),...row([BACK,LOW],[BACK,UNDER],7).slice(1)],
  upper:[...row(D,C,5),...row(C,B,8).slice(1),...row(B,A,6).slice(1)],
  inner:[...row([.285,.91],[.285,1.303],5),...row([.285,1.303],[-.108,1.303],8).slice(1),...row([-.108,1.303],[-.6,.91],6).slice(1)]})}

// ---------------------------------------------------------------- what comes into sight with a door open: its edges, its back, and the edge of the opening
const LOOK=[0,0,0,0] // means something in the other cars only
function shown(side){
 let {on,lower,upper,inner}=plans.get('golf'+side),paint=pieces(),trim=pieces(),cloth=pieces(),jamb=pieces()
 let middle=[(FRONT+BACK)/2,(LOW+BELT)/2],window_=[.02,BELT+.2],out=(m,way)=>p=>[0,way*(p[1]-m[1]),way*(p[2]-m[0])],deep=(p,by)=>{let a=on(p);return [a[0]+side*by,a[1],a[2]]}
 paint.net(lower.map(p=>{let a=on(p);return [0,.5,1].map(t=>[a[0]+(-side*CARD-a[0])*t,a[1],a[2]])}),RED,LOOK,out(middle,1))
 trim.net(upper.map(p=>[0,.5,1].map(t=>deep(p,FRAME*t))),SEAL,LOOK,out(window_,1))
 trim.net(upper.map((p,i)=>[deep(p,FRAME),deep(inner[i],FRAME)]),SEAL,LOOK,()=>[side,0,0])
 trim.net(inner.map(p=>[deep(p,.004),deep(p,FRAME)]),SEAL,LOOK,out(window_,-1))
 cloth.net(span(FRONT,BACK,17).map(z=>span(LOW,UNDER,10).map(y=>[-side*CARD,y,z])),0x3a3b3e,LOOK,()=>[side,0,0])
 jamb.net(lower.map(p=>[0,.5,1].map(t=>deep(p,JAMB*t))),RED,LOOK,out(middle,-1));jamb.net(upper.map(p=>[0,.5,1].map(t=>deep(p,JAMB*.6*t))),RED,LOOK,out(window_,-1))
 return {door:{paint,trim,cloth},hole:{paint:jamb}}}

// ---------------------------------------------------------------- the bodywork of the Golf, sorted: [both edges of the left door, the left door, the car, the right door, its edges, the openings]
const NAME=new Map([[carMats.paint,'paint'],[carMats.trim,'trim'],[carMats.metal,'chrome'],[carMats.glass,'glass'],[carMats.cloth,'cloth']]),ATTRIBUTES=['position','normal','color','uv']
{
 let extra={1:shown(1),'-1':shown(-1)},done=new Map()
 for(let o of hull.children){
  if(!o.isMesh||!NAME.has(o.material)||o.geometry.type==='PlaneGeometry')continue
  let g=o.geometry,name=NAME.get(o.material),from={parts:[[name,0,g.index.count]],index:g.index.array,data:ATTRIBUTES.map(k=>g.attributes[k].array)},door={},rows=[]
  for(let side of [1,-1]){if(name==='cloth'){door[side]=[];continue}let q=split(from,plans.get('golf'+side));door[side]=q.door.index;from=q.body}
  let n=from.data[0].length/3,list=k=>{if(!k)return [];let at=n+rows.length;for(let v of k.v)rows.push(v.slice(0,11));return k.i.map(i=>at+i)}
  let f=new T.BufferGeometry(),index=[],parts=[],add=(name,l)=>{parts.push([name,index.length,l.length]);for(let i of l)index.push(i)}
  add('left edge',list(extra[1].door[name]));add('left',door[1]);add('body',from.index);add('right',door[-1]);add('right edge',list(extra[-1].door[name]));add('left hole',list(extra[1].hole[name]));add('right hole',list(extra[-1].hole[name]))
  grow(from.data,rows).forEach((a,k)=>f.setAttribute(ATTRIBUTES[k],new T.BufferAttribute(a,k===3?2:3)));f.setIndex(index);f.userData.parts=parts;done.set(g,f)}
 for(let o of hull.children)if(done.has(o.geometry))o.geometry=done.get(o.geometry) // the paint and its dark inner side share one
 for(let [g] of done)g.dispose()}

// ---------------------------------------------------------------- opening them
const sets=new Map() // group: its meshes with doors, and for each side what is drawn when that door is open
const range=(parts,name)=>parts.find(q=>q[0]===name)||[name,0,0]
// the whole mesh, without the doors that stand open
function rest(o,left,right){
 let {parts}=o.geometry.userData,[,from,n]=range(parts,'body'),l=range(parts,'left'),r=range(parts,'right');if(!left)from-=l[2],n+=l[2];if(!right)n+=r[2]
 o.geometry.setDrawRange(from,n)}
function leaf(group,side){
 let {list}=sets.get(group),name=side>0?'left':'right',door=new T.Group(),hole=new T.Group(),q={door,hole};door.matrixAutoUpdate=false
 for(let g of [door,hole]){g.visible=g.userData.solid=false;group.add(g)}
 for(let o of list){
  let {parts}=o.geometry.userData,a=range(parts,name),b=range(parts,name+' edge'),c=range(parts,name+' hole')
  for(let [to,from,n] of [[door,Math.min(a[1],b[2]?b[1]:1e9),a[2]+b[2]],[hole,c[1],c[2]]]){if(!n)continue
   let g=new T.BufferGeometry();for(let k in o.geometry.attributes)g.setAttribute(k,o.geometry.attributes[k]);g.setIndex(o.geometry.index);g.setDrawRange(from,n)
   let m=new T.Mesh(g,o.material);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.frustumCulled=false;to.add(m)}}
 return q}
// open: [{side, k}] as in city/doors.js, or nothing
function turn(group,kind,open){
 let s=sets.get(group),on=open?.some(q=>q.k>0);if(!on&&!s?.on)return
 if(!s)sets.set(group,s={list:group.children.filter(o=>o.isMesh&&o.geometry.userData.parts?.some(q=>q[0]==='left'))})
 s.on=on;let at=side=>open?.find(q=>q.side===side)?.k||0
 for(let side of [1,-1]){let k=at(side);if(!k&&!s[side])continue
  let q=s[side]??=leaf(group,side);q.door.visible=q.hole.visible=k>0;if(k){moved(kind,side,k,q.door.matrix);q.door.matrixWorldNeedsUpdate=true}}
 for(let o of s.list)rest(o,at(1),at(-1))}
const {room}=CITY.camera
// fine enough to give with the bodywork in a crash. Otherwise it would come through a dented door
for(let o of room.children)if(o.isMesh)o.geometry=finer(o.geometry,name=>name==='body'?.3:.14)
const it={golf:{kind:'golf',open:null},
 // once a frame, after the doors have moved
 frame(){let {open}=it.golf,mine=CITY.garage?.mine;turn(hull,'golf',open);turn(room,'golf',open);if(mine)turn(ours.trim,mine.kind,mine.open)},
 // is a door of the Golf open?
 get ajar(){return !!it.golf.open?.some(q=>q.k>0)}}
return it})()
