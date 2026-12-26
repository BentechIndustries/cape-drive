// Open car doors. Cars are drawn many at a time from one shape, so a car with a door open gets shapes of its own: the
// nearest model with the door cut out, and the door that came out of it, with its own window, mirror, handle and
// markings, which swings or slides. They are made the first time a door of that kind of car opens and then kept. A car
// with its doors shut costs nothing extra. city/riders.js opens and shuts them: o.open lists [side, how far] for a car,
// where side 1 is the left and -1 the right, and how far runs from 0 to 1.
CITY.doors=(()=>{
const V3=T.Vector3,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const NAMES=['position','normal','color','uv','look','hub'],SIZES=[3,3,3,2,4,1],STRIDE=16
const STAYS=/^(cloth|dash|helm|shirt|skin|hair|tyre|alloy|head|tail|plate|lens)/ // finishes that are never part of a door
const THICK=.075,FRAME=.035 // how deep a door is, and the frame of its window
const plans=new Map(),kept=new Map()
// a car with a model of its own that knows its doors, such as city/supercar.js: plan, moved and build with {open} or {door}
const own=kind=>CITY[kind]?.moved&&CITY[kind]
const line=(a,b,n)=>span(0,1,n).map(t=>mixed(a,b,t))

// ---------------------------------------------------------------- where the door is. Points are [z, y] on the side of the car
function plan(kind,side){
 let key=kind+side;if(plans.has(key))return plans.get(key)
 if(own(kind)){let q=own(kind).plan(side);plans.set(key,q);return q}
 let d=FLEET[kind],{wall,sideAt,flank,ends,H,arch}=fleetCar(d,0),rail=through(d.rail),slide=kind==='taxi'&&side>0,sill=d.side[0][0]+.1,belt=d.belt,r=arch+.02
 let z0=slide?d.posts[0][0]:d.brow?d.cowl-.06:d.cowl+.2,rear=slide?d.posts[1]:d.posts[0],z1=rear?rear[0]:ends(0)[1]-.02
 let foot=z=>Math.max(sill,...d.axles.map(c=>Math.abs(z-c)<r?d.wheel+Math.sqrt(r*r-(z-c)**2):0))
 // the window: from the front post to the one behind, up to just under the gutter
 let lean=slide?[z0,d.posts[0][1]]:[ends(0)[0]+.012,ends(1)[0]+.03],back=rear||[z1,ends(1)[1]-.02],over=d.brow?d.brow[0]-.03:.014
 let topAt=z=>rail(z)-over,share=y=>clamp((y-belt)/(rail((lean[1]+back[1])/2)-belt),0,1)
 let front=y=>lean[0]+(lean[1]-lean[0])*share(y),behind=y=>back[0]+(back[1]-back[0])*share(y),tf=topAt(lean[1]),tb=topAt(back[1])
 // along the bottom, stepping round the wheel arch
 let edges=[z0,z1];for(let c of d.axles)for(let i=0;i<=16;i++){let z=c-r*cos(i/16*PI);if(z>z0+.01&&z<z1-.01)edges.push(z)}
 edges.sort((a,b)=>a-b)
 let low=(a,b)=>[foot(a+1e-5),foot(b-1e-5)],bottom=[];for(let i=1;i<edges.length;i++){let [a,b]=[edges[i-1],edges[i]],[p,q]=low(a,b),n=Math.max(1,Math.round((b-a)/.15));for(let t of span(0,1,n))bottom.push([a+(b-a)*t,p+(q-p)*t])}
 // convex pieces that make up the door, as half planes: a z + b y >= c
 let above=([z,y],[u,v])=>[y-v,u-z,(y-v)*z+(u-z)*y],pieces=[]
 for(let i=1;i<edges.length;i++){let [a,b]=[edges[i-1],edges[i]],[p,q]=low(a,b);pieces.push([[1,0,a],[-1,0,-b],[0,-1,-belt],above([a,p],[b,q])])}
 let A=[front(belt),belt],B=[front(tf),tf],C=[behind(tb),tb],D=[behind(belt),belt];pieces.push([[0,1,belt],above(B,A),above(D,C),above(C,B)])
 // a point of the bodywork
 let on=([z,y])=>{let p;if(y<=belt-.004)p=wall(sideAt(z),y);else{let base=flank(z,0)[1];p=flank(z,clamp((y-base)/(rail(z)-base),0,1)*H)}return [-side*p[0],p[1],p[2]]}
 let up=[belt-.05,belt-.015,belt-.004],f0=foot(z0+1e-5),f1=foot(z1-1e-5)
 let q={d,side,slide,sill,belt,z0,z1,foot,pieces,on,wall,sideAt,arch,W:Math.max(...d.side.map(q=>q[1])),
  box:[Math.min(z0,A[0]),Math.max(z1,C[0],D[0]),sill,Math.max(tf,tb)],
  // round the door: along the bottom, up at the back, over the window and down at the front
  lower:[...line([z0,belt-.004],[z0,belt-.05],2),...line([z0,belt-.05],[z0,f0],6).slice(1),...bottom,...line([z1,f1],[z1,belt-.05],6).slice(1),...up.slice(1).map(y=>[z1,y])],
  upper:[...line(D,C,5),...line(C,B,8).slice(1),...line(B,A,6).slice(1)],
  // the same line, moved in by the width of the frame
  inner:(()=>{let w=.05,e=w*hypot(1,(B[0]-A[0])/(B[1]-A[1]));return [...line([D[0]-w,D[1]],[behind(tb-w)-w,tb-w],5),...line([behind(tb-w)-w,tb-w],[front(tf-w)+e,tf-w],8).slice(1),...line([front(tf-w)+e,tf-w],[A[0]+e,A[1]],6).slice(1)]})()}
 // the hinge lies inside the bodywork, at the front edge
 q.hinge=[on([z0,belt-.25])[0]+side*.05,z0]
 plans.set(key,q);return q}

// ---------------------------------------------------------------- cutting a shape in two
const read=g=>({parts:g.userData.parts,index:g.index.array,data:NAMES.map(k=>g.attributes[k].array)})
function split(from,q){
 let {parts,index,data}=from,[P,,,,,HUB]=data,{side,d,belt,W,pieces,box}=q,n=P.length/3,more=[],keep=[],door=[],left=[],top=box[3]
 let vertex=i=>{let v=[];data.forEach((a,k)=>{for(let j=0;j<SIZES[k];j++)v.push(a[i*SIZES[k]+j])});return v},put=v=>{more.push(v);return n+more.length-1}
 let fan=(list,p)=>{let a=p.map(put);for(let i=2;i<a.length;i++)list.push(a[0],a[i-1],a[i])}
 let inside=y=>(y<belt?W-.2:W-.2+(d.roofW-.09-W+.2)*clamp((y-belt)/(top-belt),0,1)) // seats, wheel and dash are further in than this
 // the mirror goes with the door in one piece: whatever hangs together and lies wholly in a small box by the front post
 let out=q.slide?new Set():hanging(from,q)
 for(let [name,start,count] of parts){
  let was=keep.length,can=!STAYS.test(name)
  for(let i=start;i<start+count;i+=3){
   let t=[index[i],index[i+1],index[i+2]],[X,Y,Z]=[0,1,2].map(k=>t.map(j=>P[j*3+k]))
   if(out.has(t[0])){door.push(...t);continue}
   if(!can||HUB?.[t[0]]<90||Math.max(...Z)<=box[0]||Math.min(...Z)>=box[1]||Math.max(...Y)<=box[2]||Math.min(...Y)>=box[3]||side*(X[0]+X[1]+X[2])/-3<inside((Y[0]+Y[1]+Y[2])/3)){keep.push(...t);continue}
   let whole=t.map(vertex),rest=[whole],cut=false
   for(let piece of pieces){
    let next=[]
    for(let poly of rest){
     let p=poly,off=[]
     for(let [a,b,c] of piece){
      let D=p.map(v=>a*v[2]+b*v[1]-c);if(D.every(v=>v>=-1e-7))continue
      if(D.every(v=>v<=1e-7)){off.push(p);p=null;break}
      let I=[],O=[];p.forEach((v,j)=>{let w=p[(j+1)%p.length],e=D[j],f=D[(j+1)%p.length];if(e>=0)I.push(v);if(e<=0)O.push(v);if(e*f<0){let m=mixed(v,w,e/(e-f));I.push(m);O.push(m)}})
      off.push(O);p=I}
     if(p){if(p===whole)door.push(...t);else fan(door,p);cut=true;next.push(...off)}else next.push(poly)}
    rest=next}
   if(cut)for(let p of rest)fan(keep,p);else keep.push(...t)}
  left.push([name,was,keep.length-was])}
 return {body:{parts:left,index:keep,data:grow(data,more)},door:{parts:[],index:door,data:grow(data,more)}}}
function grow(data,more){
 let at=0;return data.map((was,k)=>{let s=SIZES[k],a=new Float32Array(was.length+more.length*s);a.set(was);let o=was.length;for(let v of more)for(let j=0;j<s;j++)a[o++]=v[at+j];at+=s;return a})}
function hanging({parts,index,data:[P]},{side,d,belt}){
 let up=new Map(),bad=new Set(),find=i=>{while(up.get(i)!==i)i=up.get(i);return i},x0=through(d.side)(belt)-.1,z=d.cowl+.32,ranges=parts.filter(([n])=>/^(trim|paint|chrome)$/.test(n))
 for(let [,start,count] of ranges)for(let i=start;i<start+count;i+=3){let t=[index[i],index[i+1],index[i+2]];if(-side*P[t[0]*3]<x0-.3||Math.abs(P[t[0]*3+2]-z)>.6)continue
  for(let j of t)if(!up.has(j))up.set(j,j);let a=find(t[0]);for(let j of t){let b=find(j);if(b!==a)up.set(b,a)}}
 for(let i of up.keys()){let x=-side*P[i*3],y=P[i*3+1],w=P[i*3+2];if(x<x0||y<belt-.04||y>belt+.27||Math.abs(w-z)>.1)bad.add(find(i))}
 let out=new Set();for(let i of up.keys())if(!bad.has(find(i)))out.add(i);return out}
// Drops the vertices that nothing uses any more, and adds plain new pieces
function geometry({index,data,parts},add){
 let map=new Map(),ix=[],from=[];for(let i of index){let j=map.get(i);if(j===undefined){map.set(i,j=from.length);from.push(i)}ix.push(j)}
 let n=from.length,g=new T.BufferGeometry(),extra=add?.v||[]
 NAMES.forEach((name,k)=>{let s=SIZES[k],a=new Float32Array((n+extra.length)*s),src=data[k],at=SIZES.slice(0,k).reduce((a,b)=>a+b,0)
  from.forEach((i,j)=>{for(let e=0;e<s;e++)a[j*s+e]=src[i*s+e]});extra.forEach((v,j)=>{for(let e=0;e<s;e++)a[(n+j)*s+e]=v[at+e]});g.setAttribute(name,new T.BufferAttribute(a,s))})
 if(add){g.userData.parts=[['old',0,ix.length],['new',ix.length,add.i.length]];for(let i of add.i)ix.push(n+i)}
 g.setIndex(ix);return g}

// ---------------------------------------------------------------- new pieces: edges, linings, a little of the inside
function pieces_(){
 let v=[],index=[],o={v,i:index}
 // rows of points; normals follow the surface and point towards 'to'
 o.net=(rows,color,look,to)=>{
  let base=v.length,m=rows[0].length,c=new T.Color(color),faces=[];for(let i=1;i<rows.length;i++)for(let j=1;j<m;j++){let a=(i-1)*m+j-1;faces.push([a,a+1,a+m],[a+1,a+m+1,a+m])}
  let p=rows.flat(),N=p.map(()=>[0,0,0]);faces=faces.map(([a,b,e])=>{let f=cross(p[b].map((q,k)=>q-p[a][k]),p[e].map((q,k)=>q-p[a][k])),t=to(p[a]);if(f[0]*t[0]+f[1]*t[1]+f[2]*t[2]<0){[b,e]=[e,b];f=f.map(q=>-q)}for(let k of [a,b,e])for(let h=0;h<3;h++)N[k][h]+=f[h];return [a,b,e]})
  p.forEach((q,k)=>v.push([...q,...unit(N[k]),c.r,c.g,c.b,0,0,...look,99]));for(let f of faces)index.push(...f.map(k=>base+k))}
 o.box=(x,y,z,w,h,l,color,r=.03)=>{let g=block3(w,h,l,Math.min(r,w/3,h/3,l/3)),P=g.attributes.position,N=g.attributes.normal,c=new T.Color(color),base=v.length;for(let i=0;i<P.count;i++)v.push([P.getX(i)+x,P.getY(i)+y,P.getZ(i)+z,N.getX(i),N.getY(i),N.getZ(i),c.r,c.g,c.b,0,0,...FINISH.trim,99]);for(let i of g.index.array)index.push(base+i)}
 return o}
const PAINT=[1,.5,0,0],PLAIN=[0,.8,0,0],RUBBER=0x0c0d0e,GREY=0x54565a,DARK=0x26272a
const into=(q,p,by)=>[p[0]+q.side*by,p[1],p[2]] // towards the middle of the car
// The strip round the edge: of the door itself, facing out, or of the hole it leaves, facing in
function edge(k,q,hole){
 let {on,lower,upper,z0,z1,belt,foot}=q,m=[(z0+z1)/2,(foot((z0+z1)/2)+belt)/2],u=[(upper[0][0]+upper.at(-1)[0])/2,belt+.15],flip=hole?-1:1
 let run=(path,mid,deep,color,look)=>k.net(path.map(p=>{let a=on(p);return [0,.5,1].map(t=>into(q,a,deep*t))}),color,look,p=>[0,flip*(p[1]-mid[1]),flip*(p[2]-mid[0])])
 run(lower,m,hole?.1:THICK,0xffffff,PAINT);run(upper,u,hole?.07:FRAME,hole?0xffffff:RUBBER,hole?PAINT:PLAIN)}
function doorTrim(q){
 let k=pieces_(),{on,side,z0,z1,belt,foot,upper,inner,slide}=q,inward=()=>[side,0,0]
 edge(k,q,false)
 let zs=[...new Set(q.lower.map(p=>p[0]))].filter(z=>z>=z0&&z<=z1).sort((a,b)=>a-b);zs=zs.filter((z,i)=>!i||z-zs[i-1]>1e-3)
 let card=(z,t)=>{let y=foot(clamp(z,z0+1e-4,z1-1e-4))*(1-t)+(belt-.004)*t;return into(q,on([z,y]),THICK)}
 k.net(zs.map(z=>span(0,1,7).map(t=>card(z,t))),GREY,PLAIN,inward)
 // along the bottom of the window
 k.net(zs.map(z=>[0,1].map(t=>{let p=on([z,belt-.004]);return into(q,p,-.01+(THICK+.01)*t)})),RUBBER,PLAIN,()=>[0,1,0])
 // the inside of the frame round the window
 k.net(upper.map((p,i)=>[into(q,on(p),FRAME),into(q,on(inner[i]),FRAME)]),RUBBER,PLAIN,inward)
 k.net(inner.map(p=>[into(q,on(p),.004),into(q,on(p),FRAME)]),RUBBER,PLAIN,p=>[0,belt+.2-p[1],(upper[0][0]+upper.at(-1)[0])/2-p[2]])
 let mid=(z0+z1)/2,x=y=>into(q,on([mid,y]),THICK)[0],low=foot(mid),h=belt-low
 if(slide)k.box(x(belt-.25)+side*.02,belt-.25,z0+.12,.05,.2,.04,RUBBER)
 else{k.box(x(belt-.26)+side*.03,belt-.26,mid+.1,.08,.055,(z1-z0)*.5,DARK);k.box(x(belt-.12)+side*.012,belt-.12,z0+.22,.03,.03,.11,0x8d9194,.01);k.box(x(low+.16)+side*.02,low+.15,mid,.05,.16,(z1-z0)*.6,DARK)}
 return k}
function inside(kind,sides){
 let k=pieces_(),d=FLEET[kind],q=plan(kind,sides[0]),{wall,sideAt,W,belt,arch}=q,low=d.side[0][0],end=(d.deck||d.cab||d.zb)-.12,z=d.cowl+.25
 for(let side of sides)edge(k,plan(kind,side),true)
 // the sides of the cabin, except where a door stands open
 for(let side of [1,-1]){
  let o=sides.includes(side)&&plan(kind,side),runs=o?[[z,o.z0-.02],[o.z1+.02,end]]:[[z,end]]
  for(let [a,b] of runs)if(b-a>.06)k.net(span(a,b,Math.ceil((b-a)/.3)).map(z=>span(low+.17,belt-.03,4).map(y=>[-side*(wall(sideAt(z),y)[0]-.07),y,z])),GREY,PLAIN,()=>[side,0,0])}
 // carpet with the wells of the wheels standing up through it, the foot of the dash and what stands between the front seats
 for(let [a,b,w] of floorOf(d,W,arch,z-.05,end)){
  k.net([a,b].map(z=>[-1,1].map(s=>[s*(w-.01),low+.18,z])),0x3a3b3e,PLAIN,()=>[0,1,0])
  if(w<W-.1){let c=d.axles.reduce((p,q)=>Math.abs(q-a)<Math.abs(p-a)?q:p),r=arch+.012,round=span(0,PI,14).map(t=>[d.wheel+r*sin(t),c-r*cos(t)]).filter(([,z])=>z>a-.05&&z<b+.05)
   for(let s of [-1,1]){k.net(round.map(([y,z])=>[w,W-.09].map(x=>[s*x,y,z])),0x3a3b3e,PLAIN,()=>[0,1,0]);k.net(round.map(([y,z])=>[low+.17,y].map(y=>[s*(w-.005),y,z])),0x3a3b3e,PLAIN,()=>[-s,0,0])}}}
 k.box(0,(low+.2+belt)/2,d.cowl+.2,2*W-.24,belt-low-.24,.22,DARK);k.box(0,low+.3,d.cowl+(d.brow?.55:.95),.17,.24,d.brow?.5:.95,DARK)
 return k}

// ---------------------------------------------------------------- the models, drawn by showFleet like the others
function model(kind,main,glass,room){
 let [,,near]=fleetModels[kind],l=fleetLevel([main,glass],near.made.map(o=>o.material),room,near.body.customDepthMaterial);fleetModels[kind].push(l);return l}
const doorOf=(kind,side,dented)=>'door'+kind+side+dented
let started=null // the shape that step() is half way through
function cut(kind,sides,dented=false){
 let key=kind+sides+dented;if(kept.has(key))return kept.get(key)
 let run=started?.key===key?started.run:null;if(started&&!run)finish(started.run);started=null;if(!kept.has(key))finish(run||cutting(kind,sides,dented,key));return kept.get(key)}
const finish=run=>{while(!run.next().done);}
function* cutting(kind,sides,dented,key){ // a dented car has finer shapes, to which the new pieces are fitted
 if(own(kind)){
  let made=how=>model(kind,...[false,true].map(clear=>{let g=fleetMesh(own(kind).build(2,how).bins,2,clear);return dented?bendy(g,kind,2):g}),FLEET[kind].only)
  for(let side of sides){let name=doorOf(kind,side,dented);if(!kept.has(name))kept.set(name,made({door:side}))}
  let body=made({open:sides});kept.set(key,body);return body}
 let near=dented?dentedModel(kind,2):fleetModels[kind][2],q=plan(kind,sides[0]),shapes=near.made.map(o=>read(o.geometry)),doors=null,fit=g=>dented?finer(g,part=>part==='new'?.09:9,q.belt):g
 for(let side of sides){let p=plan(kind,side),name=doorOf(kind,side,dented),left=[];for(let s of shapes){let r=split(s,p);(doors??=[]).push(r.door);left.push(r.body);yield}shapes=left
  if(!kept.has(name)){let body=fit(geometry(doors.at(-2),doorTrim(p)));yield;kept.set(name,model(kind,body,geometry(doors.at(-1)),12));yield}}
 // the seats and the dash are lighter than behind glass, so that they show in the daylight that falls in
 let {parts,index,data}=shapes[0],C=data[2],lit=new Set(),sill=plan(kind,sides[0]).sill,back=FLEET[kind].cab||9
 for(let [name,start,count] of parts)if(name==='cloth'||name==='dash')for(let i=start;i<start+count;i++)lit.add(index[i])
 for(let i of lit)if(C[i*3]>.0055&&data[0][i*3+1]>sill+.05&&data[0][i*3+2]<back)for(let j=0;j<3;j++)C[i*3+j]*=2.6
 let g=fit(geometry(shapes[0],inside(kind,sides)));yield
 let body=model(kind,g,geometry(shapes[1]),12);kept.set(key,body);return body}
const swing=new T.Matrix4(),turn=new T.Matrix4(),back=new T.Matrix4(),base=new T.Matrix4()
// A sliding door comes out before it goes back. A deep dent would leave it stuck in the side of the car behind it, so on the
// way out it springs back to what a window still breaks at
const OUT=.1,BENT=SHATTER+.002,eased=(dents,t)=>dents.map(([x,z,u,w])=>{let k=1-t*(1-Math.min(1,BENT/(hypot(u,w)||1)));return [x,z,u*k,w*k]})
// how far a door has moved in the space of its car, for whatever goes along with it. k runs from 0 to 1
function moved(kind,side,k,to,out=OUT){
 if(own(kind))return own(kind).moved(side,smooth(k),to)
 let {hinge:[x,z],slide}=plan(kind,side);k=smooth(k)
 if(slide)return to.makeTranslation(-side*out*smooth(k*4),0,1.05*k) // out first, then back along the side
 return to.makeTranslation(x,0,z).multiply(turn.makeRotationY(-side*1.2*k)).multiply(back.makeTranslation(-x,0,-z))}
function show(o,put){ // called by showFleet for a car with open doors
 let dented=!!o.dents;put(cut(o.kind,o.open.map(q=>q.side).sort().join()==='-1,1'?[1,-1]:[o.open[0].side],dented),o)
 for(let q of o.open){
  let {slide}=plan(o.kind,q.side);base.fromArray(o.matrix).multiply(moved(o.kind,q.side,q.k,swing,dented?BENT:OUT))
  q.car??={matrix:new Float32Array(16),paint:o.paint,tag:o.tag};base.toArray(q.car.matrix);q.car.dents=slide&&dented?eased(o.dents,smooth(smooth(q.k)*4)):o.dents;put(kept.get(doorOf(o.kind,q.side,dented)),q.car)}}
// Making a shape takes a few hundredths of a second, so it is done ahead, one a frame at most and in parts, when the player stands at a door
const ahead=[]
function ready(o,side){let dented=!!o.dents;ahead.push([o.kind,[side],dented]);if(o.kind==='taxi')ahead.push([o.kind,[1,-1],dented])}
function step(){
 if(!started){let next=ahead.shift();if(!next)return;let [kind,sides,dented]=next,key=kind+sides+dented;if(kept.has(key))return;started={key,run:cutting(kind,sides,dented,key)}}
 if(started.run.next().done)started=null}
// plans, split, grow and pieces are for city/own-doors.js
return {show,cut,ready,step,plan,moved,plans,split,grow,pieces:pieces_}})()
