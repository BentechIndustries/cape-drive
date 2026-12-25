'use strict' // keeps the names of the functions below out of the game's own
// Finsbury Avenue in Newlands, matched by hand to Street View (August 2025 and September 2026) and an aerial picture.
// Loaded after city/south.js. It replaces what the south tables hold along this one street and is applied when their
// squares arrive, so the tables can be made again by tools/city.py without losing it.
//
// Places are given as [d, o] in metres: d runs up the street from its south-west end to Lady Anne Avenue, o is the
// distance to the right of the mapped line, so the kerbs are at o = -5 and 1. Heights are above the ground there.
{
const O=[6152,6877],U=[.64672,-.76273],at=(d,o)=>[O[0]+d*U[0]-o*U[1],O[1]+d*U[1]+o*U[0]]
const back=(x,z)=>[(x-O[0])*U[0]+(z-O[1])*U[1],(z-O[1])*U[0]-(x-O[0])*U[1]]
const ALONG=Math.atan2(U[0],U[1]),MID=-2
const WHITE=0xf1eee7,CREAM=0xe6dcc4,GREY=0x8b928c,PINK=0xd9bdae,BRICK=0x8a5141,GREEN=0x4c6631,DARK=0x3c5327,RUSSET=0x63692f,GATE=0x41474d,TIMBER=0x857868

// A run of wall or hedge from d0 to d1, standing at o. y lifts it, for a hedge that grows over a wall.
function run(d0,d1,o,h,col,type=8,{y=0,thick=type===18?.8:.22,cap=type===8,stop=!y}={}){
 let n=Math.max(1,Math.round((d1-d0)/(type===18?1.3:2.4))),l=(d1-d0)/n
 for(let i=0;i<n;i++){
  let d=d0+(i+.5)*l,[x,z]=at(d,o),e=[at(d-l/2,o),at(d+l/2,o)].map(q=>gnd(...q)),g=Math.min(...e),hi=Math.max(...e),s=store('trim',x,z),nx=-U[1],nz=U[0],k=hash(x,z)
  let base=y?hi+y:g-.3,tall=y?h:hi-g+h+.3,wob=type===18?(k-.5)*.14:0
  block(s,x,z,base,tall+wob,l+.02,thick+wob,nx,nz,C3(col).multiplyScalar(type===18?1.12+.2*k:1),type,k)
  if(cap&&!y)block(s,x,z,hi+h,.07,l+.02,thick+.1,nx,nz,C3(0xf4f1ea),13)}
 if(stop)furniture.push([...at(d0,o),...at(d1,o),thick/2,false])}
const pillar=(d,o,h,col=WHITE,w=.45)=>{let [x,z]=at(d,o),g=gnd(x,z);block(store('trim',x,z),x,z,g-.3,h+.3,w,w,-U[1],U[0],C3(col),col===BRICK?20:8,.4);block(store('trim',x,z),x,z,g+h,.08,w+.12,w+.12,-U[1],U[0],C3(0xf4f1ea),13);furniture.push([x,z,x,z,w/2,false])}
// planting between the kerb and the wall
function bed(d0,d1,o0,o1,size,cols){
 let step=size*.95,rows=Math.max(1,Math.round(Math.abs(o1-o0)/step))
 for(let r=0;r<rows;r++)for(let d=d0;d<d1;d+=step){let o=o0+(o1-o0)*(r+.5)/rows,[x,z]=at(d+hash(d,r)*step*.6,o+(hash(r,d)-.5)*step*.5),k=hash(x,z),w=size*(.8+.5*k);shape(shrub,new T.Color(cols[Math.floor(k*cols.length)]),x,w*.3,z,w*1.15,w*.85,w*1.15,0,k*6)}}
const LUSH=[0x9fb56a,0x8aa85a,0xb2c47c,0x7f9a54],IVY=[0x7c9850,0x6a8745]
function garage(d0,d1,o0,o1,h,col,doors,door,type=8){ // a flat roofed garage with its doors to the street
 let [x,z]=at((d0+d1)/2,(o0+o1)/2),g=gnd(...at((d0+d1)/2,o0)),s=store('trim',x,z),side=Math.sign(MID-o0),f=[-U[1]*side,U[0]*side]
 block(s,x,z,g-1,h+1,d1-d0,Math.abs(o1-o0),...f,C3(col),type,.4);block(s,x,z,g+h,.14,d1-d0+.3,Math.abs(o1-o0)+.3,...f,C3(0xd9d6cf),13)
 for(let [d,w] of doors){let [a,b]=at(d,o0);block(s,a+f[0]*.03,b+f[1]*.03,g+.03,2.15,w,.08,...f,C3(door),6,.2)}
 furniture.push([...at(d0+.4,(o0+o1)/2),...at(d1-.4,(o0+o1)/2),Math.abs(o1-o0)/2,false])
 let [X,Z]=at((d0+d1)/2,(o0+(side>0?-5:1))/2);paintLine(X,Z,ALONG,d1-d0,Math.abs(o0+(side>0?5:-1)),0x77716b)}
const drive=(d,o0,o1,w,col=0x8d6f60)=>{let [x,z]=at(d,(o0+o1)/2);paintLine(x,z,ALONG+Math.PI/2,Math.abs(o1-o0),w,col)}

// lettering drawn on a canvas, upright or laid on the road along the slope
function board(d,o,y,w,h,turn,paint,flat){
 let cv=document.createElement('canvas');cv.width=256;cv.height=Math.round(256*h/w);paint(cv.getContext('2d'),cv.width,cv.height)
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;let [x,z]=at(d,o),g=gnd(x,z)
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,alphaTest:.4,roughness:.7,envMapIntensity:.4,side:flat?T.FrontSide:T.DoubleSide,polygonOffset:!!flat,polygonOffsetFactor:-3,polygonOffsetUnits:-6}))
 m.position.set(x,g+y,z)
 if(flat){ // turn: the way the driver who reads it is heading
  let f=new T.Vector3(Math.sin(turn),0,Math.cos(turn));f.y=(gnd(x+f.x,z+f.z)-gnd(x-f.x,z-f.z))/2;f.normalize()
  let r=new T.Vector3(-Math.cos(turn),0,Math.sin(turn));r.y=(gnd(x+r.x,z+r.z)-gnd(x-r.x,z-r.z))/2;r.normalize()
  m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(r,f,new T.Vector3().crossVectors(r,f)))
 }else m.rotation.y=turn+Math.PI // faces the driver
 m.userData.still=true;plaques.add(m)}
const word=(g,w,h)=>{g.save();g.scale(1,h/60);g.fillStyle='#dedbd0';g.font='bold 62px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('STOP',w/2,33,w*.94);g.restore()}
const octagon=(g,w)=>{let ring=(r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++)g.lineTo(w/2+r*Math.cos((i+.5)*Math.PI/4),w/2+r*Math.sin((i+.5)*Math.PI/4));g.fill()};ring(w*.53,'#f2f0ea');ring(w*.49,'#b8251f');g.fillStyle='#f4f2ec';g.font=`bold ${w*.3}px Arial`;g.textAlign='center';g.textBaseline='middle';g.fillText('STOP',w/2,w*.52,w*.8)}
// line and lettering on the left half of the road, and the sign on the left kerb. way 1 is up the street, -1 down it
function halt(d,way){
 let turn=ALONG+(way>0?0:Math.PI),left=way>0?-1:1,o=MID+left*1.45,[x,z]=at(d,o)
 paintLine(x,z,ALONG+Math.PI/2,2.8,.3,PAINT);board(d-way*2.1,MID+left*1.55,.03,1.8,2.3,turn,word,1)
 let [a,b]=at(d-way*.6,MID+left*3.75);pole(0x9a9d9b,a,1.2,b,.07,2.4,.07);furniture.push([a,b,a,b,.05,false]);board(d-way*.66,MID+left*3.75,2.3,.72,.72,turn,octagon)}

// The street, in stretches of some 50 m: [d in the middle, reach, what stands there]
const NW=-1,PARTS=[
 [14,16,()=>{run(2,13,-8.6,1.7,WHITE);run(16.5,28,-8.6,1.7,WHITE);pillar(13,-8.6,2);pillar(16.5,-8.6,2);run(13.2,16.3,-8.6,1.5,GATE,13,{thick:.08,cap:false});bed(3,27,-7,-8,.8,LUSH)
  run(4,20,2.6,1,GREEN,18);run(20,40,2.6,1.5,GREEN,18);bed(5,39,1.7,2,.5,IVY);halt(3,-1)}],
 [44,24,()=>{garage(29,36.5,-8.2,-14,2.7,GREY,[[32.7,4.6]],0x59605f);run(37,49,-7.6,2,GREY);run(43,44.2,-7.45,1.9,0x23282a,13,{thick:.06,cap:false,stop:false});run(49,55.5,-7.2,1.9,WHITE);bed(37,57,-6,-7,.65,LUSH);run(56,75,-7.4,1.8,GREEN,18)
  run(40.4,44.4,2.6,2,TIMBER,13,{thick:.1,cap:false});drive(42.4,1,2.6,3.6,0x8f8a80);run(44.6,66,2.8,3.1,RUSSET,18,{thick:1.1});run(66,84,2.7,2.1,DARK,18,{thick:1})}],
 [96,24,()=>{run(75.5,97,-7.4,1.9,WHITE);bed(76,96,-6.2,-7,.55,LUSH);drive(99.2,-5,-9,3.4,0x6f6d6a);run(102,119,-7.6,1.3,GREEN,18);bed(102,119,-6,-7,.6,IVY)
  run(84.5,97.5,2.4,1.9,WHITE);run(97.7,103.7,2.4,2.2,0xd2d3d1,13,{thick:.12,cap:false});run(104,117.5,2.4,1.8,WHITE);bed(85,97,1.5,1.9,.45,LUSH);halt(121,1)}],
 [152,20,()=>{halt(139,-1);run(142.5,152,2.6,1.9,WHITE);for(let d of [142.5,147.2,152])pillar(d,2.6,2.15);run(143,146.8,2.42,1.3,DARK,18,{thick:.2,stop:false});bed(142,152,1.5,2.2,.6,[...LUSH,0xf3f1ea]);run(152.4,170,2.7,1.9,WHITE);run(152.4,170,2.7,.7,GREEN,18,{y:1.95,stop:false})
  run(143,146,-7.8,1.9,GATE,13,{thick:.08,cap:false});run(146,166,-7.6,1.6,GREEN,18);bed(146,170,-6,-7,.75,LUSH)}],
 [190,24,()=>{drive(174,-5,-9,4);pillar(171.6,-8,1.9);pillar(176.4,-8,1.9);run(177,221,-8.2,1.5,DARK,18);bed(177,221,-5.7,-7.6,.8,LUSH)
  run(170,196,2.8,1.8,WHITE);run(170,196,2.8,.8,GREEN,18,{y:1.85,stop:false});bed(171,195,1.6,2.3,.6,IVY)}],
 [232,24,()=>{pillar(222.4,-7.4,1.7,BRICK,.7);run(223,229,-7.6,1.9,0x1f2425,17,{thick:.05,cap:false,stop:false});furniture.push([...at(223,-7.6),...at(229,-7.6),.1,false]);{let [x,z]=at(226,-7.6),g=gnd(x,z);panel(store('rail',x,z),x,z,g+.05,g+1.9,6,-U[1],U[0],C3(0x1f2425),NOWIN,[17,.3,0,0],1.85)}drive(226,-5,-7.6,5.6,0x7d6a62)
  run(229.5,262,-7.4,2.2,DARK,18,{thick:1.1});bed(230,262,-5.8,-6.7,.7,IVY)
  run(209,214,3,1.5,GREEN,18);pillar(214.3,2.8,2);pillar(217.7,2.8,2);run(214.6,217.4,2.8,1.8,0x9da1a0,13,{thick:.08,cap:false});run(218,262,3.1,1.7,WHITE);run(218,262,2.6,1.5,GREEN,18,{stop:false});bed(209,262,1.5,2.2,.7,LUSH)}],
 [280,24,()=>{garage(265,287.5,-9.8,-15,2.9,WHITE,[[268.7,4.6],[275.4,4.4],[282.6,4.6]],0x70777a);pillar(289,-8,2.1);run(289.2,292.8,-8,1.9,GATE,13,{thick:.08,cap:false});pillar(293,-8,2.1);run(293.2,297.4,-8,1.9,GATE,13,{thick:.08,cap:false});pillar(297.6,-8,2.1);run(289,296,-6.2,.9,0x6f8c3a,18,{thick:1.2})
  garage(298.2,305.6,-7.8,-13,2.5,BRICK,[[300,2.7],[303.6,2.7]],0x5a3b33,20)
  run(262,296,2.8,1.75,WHITE);run(262,296,3,1.5,GREEN,18,{y:1.6,thick:1.3,stop:false});bed(262,296,1.6,2.3,.6,LUSH)}],
 [326,24,()=>{run(306,315.5,-8,1.6,DARK,18,{thick:1});run(316,341,-8.7,1.5,WHITE);bed(306,341,-6,-8,.7,LUSH)
  run(296,304,2.8,1.9,CREAM);run(318.5,345,2.8,1.9,CREAM);run(296,304,2.8,1.1,GREEN,18,{y:1.9,thick:1.2,stop:false});run(318.5,345,2.8,.7,DARK,18,{y:1.9,stop:false});bed(297,304,1.5,2.3,.55,IVY);bed(319,344,1.5,2.3,.55,IVY) // Avenue Grande opens between them
  {let [x,z]=at(346.2,-8.6);paintLine(x,z,ALONG,3,.3,PAINT);board(346.2+1.5,-10.8,.03,2,2.3,ALONG-Math.PI/2,word,1)}}],
 [368,22,()=>{run(353,383,-8.2,1.9,PINK);run(353,383,-8,1.5,DARK,18,{y:.6,thick:.5,stop:false});bed(353,383,-5.9,-7.6,.95,LUSH)
  run(345.5,358,3,.8,WHITE);{let n=5;for(let i=0;i<n;i++){let d=345.5+(i+.5)*2.5,[x,z]=at(d,3),g=gnd(x,z);panel(store('rail',x,z),x,z,g+.8,g+1.8,2.5,-U[1],U[0],C3(0x2b3233),NOWIN,[17,.3,0,0],1)}}
  run(358,380,3,1.75,WHITE);run(358,380,3.3,1,DARK,18,{y:1.6,thick:1,stop:false});run(346,379,2.2,.55,0x6d8a3c,18,{thick:.5,stop:false})}],
]
// concrete poles on the mountain side carry the street lamps and four wires, two timber ones stand across the road
const POLES=[[20,-5.9],[60,-5.9],[118,-6.2],[157,-5.9],[195,-5.9],[240,-5.9],[281,-5.9],[325,-5.9],[383,-6.3]],TIMBERS=[[42,1.9],[262,1.9]]
function wires(a,b,side=0){
 let [x,z]=at(...a),[u,v]=at(...b),m=[(x+u)/2,(z+v)/2],mid=(gnd(x,z)+gnd(u,v))/2-gnd(...m)
 for(let i=0;i<4;i++){let y=7+i*.28;beam(0x23282a,x,y,z,m[0],y-.35+mid,m[1],.022);beam(0x23282a,m[0],y-.35+mid,m[1],u,y,v,.022)}}
for(let [i,p] of POLES.entries())PARTS.push([p[0],3,()=>{let [x,z]=at(...p);lampPost(x,z,Math.atan2(-U[1],U[0]),6.6,1.6);pole(0xb4b5b0,x,4.05,z,.2,8.1,.2);box(0x6f6a60,x,7.5,z,.1,1.1,.1);if(i)wires(POLES[i-1],p);if(i===2||i===7)wires(p,TIMBERS[i===2?0:1])},p[1]])
for(let p of TIMBERS)PARTS.push([p[0],2,()=>{let [x,z]=at(...p);pole(0x6b5844,x,4,z,.21,8,.21);furniture.push([x,z,x,z,.12,false])},p[1]])

// houses along the street: a point inside, roof colour, wall colour, storeys when the picture shows them
const HOMES=[[15,-26,0x77727a,WHITE],[38,-36,0x4e4a48,WHITE],[60,-40,0x9d4f39,CREAM],[78,-32,0x6a6765,WHITE],[92,-29,0x55565a,WHITE],[110,-52,0x6b5a50,CREAM],[153,-25,0x4b4a4c,WHITE],[175,-28,0x646b74,WHITE],[196,-34,0x6d675e,CREAM],
 [217,-39,0x474648,WHITE],[242,-32,0x5a5450,WHITE],[260,-36,0x5d8f6c,WHITE],[283,-33,0x4f4843,WHITE],[305,-34,0x625d5a,WHITE],[328,-45,0x94533f,WHITE],[328,-18,0x3f3f46,WHITE,2],[366,-40,0x7c7d80,PINK],[370,-24,0x4d4845,PINK],[397,-28,0x4d4a4a,WHITE],
 [13,14,0xaeb1ad,WHITE],[40,16,0x50494a,WHITE],[57,22,0x47474a,WHITE],[77,18,0x84858a,WHITE],[95,20,0xa89e93,WHITE],[112,22,0x4d4443,WHITE],[157,17,0x55575c,WHITE,2],[179,16,0x424247,WHITE],
 [221,20,0x8a4444,WHITE],[243,20,0x4a4a50,WHITE],[289,20,0x554c48,WHITE],[332,18,0x66686c,WHITE],[364,13,0x6f675e,WHITE,1],[403,15,0x808184,WHITE]]
const TREES9=[[222,-7.6,0,21,15],[236,-9,1,7.5],[246,-8.5,1,8.5],[322,-9.5,1,6],[330,2.4,0,11,10],[362,-9.5,0,17,14]] // d, o, kind, height, width: 1 is a palm

CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||data.finsbury)return
 let x0=i*500,z0=j*500,mine=(x,z)=>x>=x0&&x<x0+500&&z>=z0&&z<z0+500
 if(!mine(...at(100,0))&&!mine(...at(300,0))&&!mine(...at(5,0))&&!mine(...at(395,0)))return
 data.finsbury=true
 let strip=(r,a,b,c,d)=>{let [u,v]=back(r[0],r[1]);return u>a&&u<b&&v>c&&v<d}
 for(let h of HOMES){let q=at(h[0],h[1]),b=data.B.find(b=>CITY.in(...q,[b[2]]));if(b){b.roof=h[2];b.paint=b.wall=h[3];if(h[4])b[0]=h[4]}}
 // side streets keep their own walls, so only the runs beside this street go
 data.walls=(data.walls||[]).filter(r=>!(strip(r,-1,386,-11,5)&&Math.abs(Math.sin(r[2]-ALONG))<.35))
 data.lamps=(data.lamps||[]).filter(r=>!strip(r,0,390,-7.5,3.5))
 data.trees=(data.trees||[]).filter(r=>!TREES9.some(([d,o])=>{let [x,z]=at(d,o);return Math.hypot(r[0]-x,r[1]-z)<4})&&!strip(r,263,307,-16,-5)&&!strip(r,28,37,-15,-5))
 // the canopy map puts trunks on the verge that stand behind the garden walls
 data.trees=data.trees.map(r=>{let [u,v]=back(r[0],r[1]);return u<4||u>384||v<-9.4||v>4?r:v<MID?[...at(u,v-3.4-(v+9.4)*.4),...r.slice(2)]:[...at(u,v+3.2),...r.slice(2)]})
 for(let [d,o,...more] of TREES9){let q=at(d,o);if(mine(...q))data.trees.push([...q,...more])}
 data.local=[...(data.local||[]),...PARTS.map(([d,r,fn,o=MID])=>[...at(d,o),r+8,fn]).filter(r=>mine(r[0],r[1]))]})
}
