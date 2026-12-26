'use strict'
// Arrows on the road, which show where a lane leads. city/lanes.js knows where they are.
//   CITY.drawArrows(list)   one mesh for all of them. Of each [x, z, r, way, yellow]: its middle, the heading of those who read it, and where the
//                           lane goes, as in tools/lanes.py: 1 left, 2 straight on, 4 right or their sum, 8 and 9 to the left and right because it ends
{
// The shapes are drawn as they look to a driver, and STRETCH times as long on the road. Sizes from pictures from above: 4.5 m, or 3.9 m if none goes
// straight on, with heads .8 m wide. x is to the right, y ahead, 0 at the tail. Those to the right are the ones to the left in a mirror.
const STRETCH=2.3,WIDE=1.6,LONG=5,STEM=.26
const KINDS=[[2,4.5],[1,3.9],[3,4.5],[5,3.9],[7,4.5],[8,4.5]],MIRROR={4:1,6:3,9:8}
const head=(g,x,y,dx,dy,l,w)=>{g.beginPath();g.moveTo(x+l*dx,y+l*dy);g.lineTo(x-w*dy,y+w*dx);g.lineTo(x+w*dy,y-w*dx);g.fill()} // l long and 2 w wide, from the middle of its base
const line=(g,...p)=>{g.beginPath();g.moveTo(...p[0]);for(let q of p.slice(1))q.length>2?g.bezierCurveTo(...q):g.lineTo(...q);g.stroke()}
const ahead=(g,x)=>{line(g,[x,0],[x,1.3]);head(g,x,1.2,0,1,.757,.4)}
const aside=(g,d,x,from,y,l=.5,w=.38)=>{let bend=y-from;line(g,[x,0],[x,from],[x,from+.6*bend,x+d*.12,y,x+d*.3,y],[d*.24,y]);head(g,d*.22,y,d,0,l,w)} // off to one side, at y
const SHAPE={2:g=>ahead(g,0),1:g=>aside(g,-1,.3,.75,1.3),3:g=>{ahead(g,.3);aside(g,-1,.3,.25,.72,.5,.33)},5:g=>{for(let d of [-1,1])aside(g,d,0,.75,1.3)},7:g=>{ahead(g,0);for(let d of [-1,1])aside(g,d,0,.25,.72,.5,.33)},
 8:g=>{line(g,[.42,0],[.42,.4],[.42,.8,-.02,.94,-.17,1.24]);head(g,-.17,1.24,-.447,.894,.72,.4)}}
let mat=null
CITY.drawArrows=list=>{
 if(!mat){
  let cv=document.createElement('canvas'),g=cv.getContext('2d'),w=1024/KINDS.length,kx=w/WIDE,ky=512/LONG;cv.width=1024;cv.height=512;g.fillRect(0,0,1024,512)
  g.fillStyle=g.strokeStyle='#fff';g.lineWidth=STEM
  KINDS.forEach(([way,tall],i)=>{g.setTransform(kx,0,0,-ky*STRETCH,(i+.5)*w,256+ky*tall/2);SHAPE[way](g)})
  let map=new T.CanvasTexture(cv);map.anisotropy=16
  mat=onLand(inGround(new T.MeshStandardMaterial({vertexColors:true,alphaMap:map,opacity:.88,transparent:true,depthWrite:false,roughness:.8,envMapIntensity:.55,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6})))}
 return paintedOn(list.map(([x,z,r,way,yellow])=>{let i=KINDS.findIndex(q=>q[0]===(MIRROR[way]||way)),n=KINDS.length;return [x,z,r,{part:MIRROR[way]?[(i+1)/n,i/n]:[i/n,(i+1)/n],tint:yellow?YELLOW:PAINT}]}),WIDE,LONG,mat)}
}
