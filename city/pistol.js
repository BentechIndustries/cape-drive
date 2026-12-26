'use strict'
// ---------------------------------------------------------------- the pistol
// The Vektor Z88, the 9 mm of the South African police: a Beretta 92 made in Pretoria. Black, with a slide that is open at the
// top, so that the barrel shows. All measures are in millimetres from the middle of the bore above the grip, forward and up.
CITY.pistol=(()=>{
const BORE=.052,MUZZLE=.146 // the bore above the middle of the hand that holds it, and how far in front of that it ends
const TRAVEL=.03,COCKED=-.95 // how far the slide goes back, and how far the hammer turns
// Corners that lie together get one normal where the faces meet at less than about 35 degrees, so that round things look round
function crease(g){
 let p=g.attributes.position,n=p.count,face=[],at=new Map(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e5)).join()
 for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);let f=b.clone().cross(c),l=f.length();f.multiplyScalar(1/(l||1)).area=l
  for(let k=0;k<3;k++){let w=key(i+k);face.push(f);at.has(w)?at.get(w).push(f):at.set(w,[f])}}
 let out=new Float32Array(n*3)
 for(let i=0;i<n;i++){let f=face[i];a.set(0,0,0);for(let o of at.get(key(i)))if(o.dot(f)>.82)a.addScaledVector(o,o.area+1e-12);a.normalize().toArray(out,i*3)}
 g.setAttribute('normal',new T.BufferAttribute(out,3));return g}
// An outline [forward, up] cut out of a sheet so many millimetres thick, with its edges broken
function plate(outline,thick,edge,hole,steps=2){
 let path=l=>l.map(([z,y])=>new T.Vector2(z,y)),s=new T.Shape(path(outline));if(hole)s.holes.push(new T.Path(path(hole)))
 let g=new T.ExtrudeGeometry(s,{depth:thick-2*edge,bevelEnabled:edge>0,bevelThickness:edge,bevelSize:edge,bevelOffset:-edge,bevelSegments:steps,curveSegments:4})
 return crease(g.translate(0,0,edge-thick/2).rotateY(-PI/2).scale(.001,.001,.001).toNonIndexed?.()||g)}
const rod=(r,a,b,n=20,R=r)=>new T.CylinderGeometry(R/1e3,r/1e3,(b-a)/1e3,n).rotateX(PI/2).translate(0,0,(a+b)/2e3) // along the bore
const pin=(r,l,n=12)=>new T.CylinderGeometry(r/1e3,r/1e3,l/1e3,n).rotateZ(PI/2) // across it
const STEEL=0x23262a,FRAME=0x1a1c1f,PLASTIC=0x121315,DARK=0x060607,BARE=0x5d6166,WHITE=0xe9ebe6
let mats=null
const looks=()=>mats??={
 steel:new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.55,envMapIntensity:1.15}),
 plastic:new T.MeshStandardMaterial({vertexColors:true,roughness:.7,metalness:0,envMapIntensity:.6,bumpMap:chequered(),bumpScale:2.4})}
// The grips are cut into small pyramids. Their outlines are in millimetres, and so are the corners of this picture
function chequered(){
 let c=document.createElement('canvas');c.width=c.height=32;let g=c.getContext('2d'),d=g.createImageData(32,32)
 for(let i=0;i<1024;i++){let x=i%32/32,y=(i>>5)/32,u=Math.abs((x+y)%1-.5),v=Math.abs((x-y+1)%1-.5);d.data.fill(255*Math.min(1,2.6*Math.min(u,v)),i*4,i*4+3);d.data[i*4+3]=255}
 g.putImageData(d,0,0);let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/2.4,1/3.4);t.anisotropy=4;return t}
function slide(){
 let k=kit(),box=(c,w,h,l,x,y,z,rx=0)=>k.solid('steel',c,new T.BoxGeometry(w/1e3,h/1e3,l/1e3),x/1e3,y/1e3,z/1e3,rx)
 k.solid('steel',STEEL,plate([[-43,-9.5],[138,-9.5],[138,8.5],[135,13],[120,13],[111,3.8],[36,3.8],[25,14.2],[-37,15],[-42,12],[-44,4]],27.5,3,null,4))
 for(let s of [-1,1]){
  for(let i=0;i<8;i++)box(DARK,.5,13,1.1,s*13.65,2.4,-40+i*2.5) // to pull it back by
  k.solid('steel',FRAME,plate([[-33,3],[-29,7.4],[-19,6.2],[-17.5,3.4],[-21,1],[-29,-.4]],3.2,.7),s*.0148,0,0)} // the safety, on both sides
 box(DARK,15,4.6,5,0,16.2,-31);box(DARK,3.4,3.2,5.4,0,17.6,-31);box(FRAME,3.2,4.2,8,0,14.4,129,.12) // the sights, and three white dots on them
 for(let [x,y,z] of [[-4.6,16.6,-33.6],[4.6,16.6,-33.6],[0,15,124.7]])k.solid('steel',WHITE,new T.CircleGeometry(.0011,10).rotateY(PI),x/1e3,y/1e3,z/1e3)
 box(DARK,.7,3.2,24,-13.6,3.6,12) // the extractor
 k.solid('steel',DARK,rod(8.2,137.4,138.3,22)) // the mouth round the barrel
 let g=new T.Group();k.build(g,looks());return g}
function frame(){
 let k=kit(),box=(name,c,w,h,l,x,y,z,rx=0)=>k.solid(name,c,new T.BoxGeometry(w/1e3,h/1e3,l/1e3),x/1e3,y/1e3,z/1e3,rx)
 k.solid('steel',BARE,rod(7.3,20,145,24,7.2));k.solid('steel',BARE,rod(7.2,145,146,24,6));k.solid('steel',0x000000,rod(4.6,140,146.15,18)) // the barrel, and the bore in it
 k.solid('steel',STEEL,plate([[-30,4],[34,4],[31,11.6],[-30,11.6]],17,2)) // the chamber, seen from above
 k.solid('steel',FRAME,plate([[-59,-13],[-62,-17],[-53,-23.5],[-50.5,-34],[-52,-50],[-57.5,-76],[-65,-104],[-65.5,-110],[-23,-110],[-21.5,-104],[-15,-82],[-9,-60],[-4.5,-44],[-1,-39],[8,-40.5],[31,-42],[43,-41],[51.5,-36.5],[50,-33.5],[44.5,-31],[45.5,-25],[52,-20.5],[86,-19],[113,-16.5],[117,-13],[117,-9.6],[-43,-9.6],[-50,-10.4]],22,1.6,
  [[2.5,-34],[6,-37],[31,-38],[39,-36.4],[41,-32],[40.5,-25],[37,-21.6],[8,-21],[3,-24]]))
 for(let s of [-1,1]){ // the grips, cut across for a hold, with a screw at each end
  let side=plate([[-49,-29],[-51,-50],[-56,-74],[-63,-103],[-60,-106],[-27,-106],[-24.5,-102],[-18.5,-82],[-12,-60],[-7.5,-43],[-9,-33],[-19,-27.5],[-40,-26.5]],7.5,2.6,null,3)
  k.solid('plastic',PLASTIC,side,s*.0128,0,0)
  for(let [z,y] of [[-31,-37],[-43.5,-94]])k.solid('steel',STEEL,pin(3.2,1.2,14),s*.0166,y/1e3,z/1e3),box('steel',DARK,.4,1,5,s*17.25,y,z,.6)}
 k.solid('steel',FRAME,plate([[-67.5,-110],[-67,-115],[-22,-115],[-20,-112.4],[-21,-110]],27,1.4)) // under the magazine
 k.solid('steel',STEEL,plate([[14.5,-18],[20,-18],[20.5,-25],[24,-31.5],[27,-35],[24.6,-35.6],[19,-31],[15.6,-25.5]],7,1.2)) // the trigger
 k.solid('steel',STEEL,plate([[2,-10.5],[9,-7.6],[30,-7.8],[37,-10],[36,-13],[9,-13.4]],2.6,.6),.0122,0,0) // what holds the slide back, on the left
 k.solid('steel',STEEL,pin(4.2,28.4,16),0,-.0145,.052);box('steel',STEEL,2.6,3.6,13,12.4,-14.4,59,-.1) // to take it apart
 k.solid('steel',STEEL,pin(3.4,3,14),.0125,-.0335,-.0045) // lets the magazine go
 let g=new T.Group();k.build(g,looks());return g}
function hammer(){
 let k=kit();k.solid('steel',STEEL,plate([[-2,-3],[3,-2],[1,6],[-2.5,12],[-8,16.5],[-12.5,14.5],[-12,11.5],[-7.4,9.4],[-5,4]],6,1.1));k.solid('steel',STEEL,pin(3,7.4))
 let g=new T.Group();k.build(g,looks());return g}
let model=null
// One of them: the barrel along +z, up along +y, and the middle of the hand that holds it at 0. `work` moves its parts:
// back is how far the slide is open, 0 to 1
function make(){
 if(!model){model=new T.Group();for(let [name,part] of [['slide',slide()],['frame',frame()],['hammer',hammer()]]){part.name=name;part.position.set(0,BORE,0);model.add(part)}
  model.getObjectByName('hammer').position.set(0,BORE-.009,-.047)}
 let o=model.clone();o.userData.solid=false;let parts=Object.fromEntries(o.children.map(c=>[c.name,c]))
 o.traverse(m=>m.frustumCulled=false)
 o.work=(back,cocked=1)=>{parts.slide.position.z=-TRAVEL*back;parts.hammer.rotation.x=COCKED*Math.max(cocked,Math.min(1,back*2))};o.work(0);return o}
return {make,BORE,MUZZLE,GRIP:[0,0,0]}})()
