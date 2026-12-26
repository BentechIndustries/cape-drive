// Headlights at night. The lamps of the other cars glow by themselves (run in index.html). Here is what those lamps throw on the
// road in front of every car that is driven, and the lamps and rear lights of the Golf, which has a model of its own. The car
// the player drives also has a real light, which falls on whatever is ahead of it: walls, people, other cars.
(()=>{if(!isGL)return
const REACH=24,WIDE=9,ROWS=7,COLS=3,FAR=140 // metres: how far a beam goes and how wide it gets, and from how far away it is seen
const MOST=CITY.small?16:48,OVER=.09 // beams at once, and how high over the road they lie
const WARM=[1,.86,.62],BRIGHT=.27
// ---------------------------------------------------------------- the light on the road
const beamed=(()=>{let c=document.createElement('canvas'),w=c.width=64,h=c.height=128,g=c.getContext('2d'),px=g.createImageData(w,h)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  let far=1-(j+.5)/h,x=((i+.5)/w-.5)*WIDE,spread=.42+far*2.1,lobe=s=>Math.exp(-(((x-s*(.6+far*.5))/spread)**2)) // a lamp on each side, and the two run into each other
  let k=(lobe(-1)+lobe(1))*T.MathUtils.smoothstep(far,0,.1)*(1-T.MathUtils.smoothstep(far,.22,1))*T.MathUtils.smoothstep(WIDE/2-Math.abs(x),0,1.2)*.62,o=4*(j*w+i)
  px.data[o]=px.data[o+1]=px.data[o+2]=255*Math.min(1,k);px.data[o+3]=255}
 g.putImageData(px,0,0);return new T.CanvasTexture(c)})()
const points=MOST*ROWS*COLS,at=new Float32Array(points*3),tint=new Float32Array(points*3),uv=[],index=[]
for(let n=0;n<MOST;n++)for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){
 uv.push(i/(COLS-1),j/(ROWS-1));if(!i||!j)continue
 let p=(n*ROWS+j)*COLS+i;index.push(p,p-1,p-COLS,p-1,p-COLS-1,p-COLS)}
const shape=new T.BufferGeometry(),moving=(a,n)=>new T.BufferAttribute(a,n).setUsage(T.DynamicDrawUsage)
shape.setAttribute('position',moving(at,3));shape.setAttribute('color',moving(tint,3));shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));shape.setIndex(index);shape.setDrawRange(0,0)
const onRoad=new T.Mesh(shape,new T.MeshBasicMaterial({map:beamed,vertexColors:true,blending:T.AdditiveBlending,transparent:true,depthWrite:false,side:T.DoubleSide}))
onRoad.frustumCulled=false;Object.assign(onRoad.userData,{moves:true,still:true,solid:false});S.add(onRoad)
// e: where a car is, as a matrix with its nose at -z. half: half its length. high: it is on a raised road, whose slope it has
function lay(n,e,half,high,k){
 let rx=e[0],ry=e[1],rz=e[2],bx=e[8],by=e[9],bz=e[10],l=hypot(bx,bz)||1
 for(let j=0;j<ROWS;j++){let d=half+.1+REACH*j/(ROWS-1)
  for(let i=0;i<COLS;i++){
   let s=(i/(COLS-1)-.5)*WIDE,p=3*((n*ROWS+j)*COLS+i),x=e[12]+rx*s-bx/l*d,z=e[14]+rz*s-bz/l*d
   at[p]=x;at[p+2]=z;at[p+1]=(high?e[13]+ry*s-by/l*d:gnd(x,z))+OVER
   for(let c=0;c<3;c++)tint[p+c]=WARM[c]*k}}}

// ---------------------------------------------------------------- the Golf
// Its four round lamps in the order of city/crash.js, which knows which of them are broken or pushed in
const bulbs=[.082,.067,.067,.082].map(r=>{
 let o=new T.Mesh(new T.CircleGeometry(r,24).rotateY(PI),new T.MeshBasicMaterial({color:new T.Color(1,.9,.7),blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 Object.assign(o.userData,{moves:true,solid:false});o.visible=false;hull.add(o);return o})
const REAR=new T.Color(0xff1805).multiplyScalar(.3)
// ---------------------------------------------------------------- the light ahead of the player's car
const ahead=new T.SpotLight(0xffe6bf,0,55,.5,.85,1.3),golfAt=new T.Matrix4();S.add(ahead,ahead.target)

const found=[]
function frame(x,z){
 let on=T.MathUtils.smoothstep(night,.12,.5),driven=!walk||!!CITY.bail?.rolling,golf=ours===GOLF,mine=golf?null:CITY.garage?.mine,whole=1
 // the Golf
 if(golf&&driven&&on)whole=bulbs.filter((o,i)=>{let to=CITY.crash.lampAt(i);if(!to)return o.visible=false;o.visible=true;o.position.set(to[0],to[1],to[2]-.004);o.material.color.setRGB(5*on,4.4*on,3.3*on);return true}).length/4
 else for(let o of bulbs)o.visible=false
 if(!golf||!ours.braking||walk)for(let o of lamps)o.material.emissive.copy(REAR).multiplyScalar(golf&&driven?on:0)
 // what the player drives
 let e=null
 if(driven&&on){
  if(golf){car.updateMatrix();e=golfAt.multiplyMatrices(rig.matrix,car.matrix).elements}else e=mine?.matrix
  if(e){let d=ours.half[1]+.05;ahead.position.set(e[12]-e[8]*d+e[4]*.75,e[13]-e[9]*d+e[5]*.75,e[14]-e[10]*d+e[6]*.75)
   ahead.target.position.set(ahead.position.x-e[8]*20,ahead.position.y-e[9]*20-.7,ahead.position.z-e[10]*20)}}
 ahead.intensity=e?95*on*whole:0
 // and everybody else who drives: those whose lamps are lit
 found.length=0
 if(on)for(let list of [traffic9.checked?vehicles:[],CITY.patrol?.cars()||[],CITY.garage?.cars||[],CITY.rank?.cars||[]])for(let o of list){
  if(o===mine||!o.matrix||o.active===false||!(o.run?.[2]>1))continue
  let d=hypot(o.x-x,o.z-z);if(d<FAR&&(o.seen!==false||d<45))found.push([d,o])}
 found.sort((a,b)=>a[0]-b[0]);if(found.length>MOST-1)found.length=MOST-1
 let n=0;if(e)lay(n++,e,ours.half[1],!golf&&mine.up>.3||!!deckAt(e[12],e[14],e[13]+.6),BRIGHT*on*whole)
 for(let [d,o] of found)lay(n++,o.matrix,FLEET[o.kind].half[1],o.up>.3,BRIGHT*on*clamp((FAR-d)/50,0,1)*(o.fade??1)*clamp(o.going??1,0,1))
 onRoad.visible=n>0;shape.setDrawRange(0,n*(ROWS-1)*(COLS-1)*6)
 if(n)for(let a of [shape.attributes.position,shape.attributes.color]){a.clearUpdateRanges();a.addUpdateRange(0,n*ROWS*COLS*3);a.needsUpdate=true}}
CITY.headlights={frame,ahead,get beams(){return onRoad.visible?shape.drawRange.count/((ROWS-1)*(COLS-1)*6):0}}
})()
