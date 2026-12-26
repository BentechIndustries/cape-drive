'use strict';
// Chapman's Peak Drive from Hout Bay up to where the map ends: the stone walls on its sea side, the toll plaza with its four
// lanes, booths and boom gates, and the turning circle just past it. In reality the road goes on round the mountain to Noordhoek.
// Lanes, booths, gates and the control building stand where the map has them. The canopy, the islands and the walls were set
// out from aerial pictures, and their heights are estimates. Every stone is made up.
{
const {grid,at3,face,up,ahead,aside,box_,mass,level}=CITY.mason
const pseudo=k=>{let v=Math.sin(k*127.1)*43758.5453;return v-Math.floor(v)}
const CONCRETE=0xb3ab99,SAND=0xa79c84,DARK=0x3d4143

// ---------------------------------------------------------------- the toll plaza
// a runs along the lanes towards Noordhoek, b across them towards the sea
const PLAZA=grid(-1234,16317,.504,.864),ISLANDS=[-5.6,-.45,4.9],GATES=[-8.06,-3.1,2.2,7.56]
const square=(f,a0,a1,b0,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>f.at(...q))
const own=(p,draw,open)=>{let r=[1,20,p,'',999,'local'];r.paint=SAND;r.draw=draw;r.open=open;return r}
const floorAt=(a,b)=>gnd(...PLAZA.at(a,b))
function booth(b){
 let y=floorAt(0,b)-.02,f=PLAZA,w=.5
 level(0)
 mass(f,-1.3,1.3,b-w,b+w,y-.2,y+1.05,SAND,{type:20,top:null});mass(f,-1.26,1.26,b-w+.03,b+w-.03,y+1.05,y+2.1,0x2c3a40,{type:9,top:null});mass(f,-1.36,1.36,b-w-.04,b+w+.04,y+2.1,y+2.42,CONCRETE)
 for(let a of [-1.24,0,1.24])for(let s of [-1,1])box_('trim',f,a,b+s*(w-.02),y+1.05,.07,1.05,.07,DARK)}
function canopy(){
 let f=PLAZA,top=Math.max(...[-4.4,4.4].flatMap(a=>ISLANDS.map(b=>floorAt(a,b))))+4.7
 level(0)
 mass(f,-4.8,4.8,-7.2,6.5,top,top+.55,SAND,{top:0x9a917d,kind:'shell'})
 face('shell',[[-4.8,-7.2],[-4.8,6.5],[4.8,6.5],[4.8,-7.2]].map(([a,b])=>at3(f,a,b,top)),up.map(v=>-v),0xcfc8b8)
 for(let b of ISLANDS)for(let a of [-3.6,3.6]){let y=floorAt(a,b)-.3;box_('trim',f,a,b,y,.34,top-y,.34,CONCRETE)}}
function island(b){ // a kerbed strip between two lanes, which bends with the ground
 let f=PLAZA,A=[-13,-9,-5,0,5,9,13],w=.42;level(0)
 A.slice(1).forEach((a1,i)=>{let a0=A[i],P=(a,s,h)=>at3(f,a,b+s*w,floorAt(a,b)+h)
  face('trim',[P(a0,-1,.17),P(a1,-1,.17),P(a1,1,.17),P(a0,1,.17)],up,CONCRETE)
  for(let s of [-1,1])face('trim',[P(a0,s,.17),P(a1,s,.17),P(a1,s,-.3),P(a0,s,-.3)],ahead(f,s),0x9d9686)})
 for(let e of [-1,1]){let P=(s,h)=>at3(f,e*13,b+s*w,floorAt(e*13,b)+h);face('trim',[P(-1,.17),P(1,.17),P(1,-.3),P(-1,-.3)],aside(f,e),0xd8b63a)
  box_('trim',f,e*12.6,b,floorAt(e*12.6,b)+.1,.16,1,.16,0xe0b62f)}
 furniture.push([...f.at(-1.3,b),...f.at(1.3,b),.5,false]);for(let e of [-1,1]){furniture.push([...f.at(e*12.6,b),...f.at(e*12.6,b),.1,false]);furniture.push([...f.at(e*3.6,b),...f.at(e*3.6,b),.2,false])}}
function gate(b,i){ // the boom stands open, so that everyone can pass
 let f=PLAZA,way=i<2?1:-1,a=way*2.6,post=ISLANDS[i<2?i:i-1],y=floorAt(a,post);level(0)
 box_('trim',f,a,post,y+.1,.3,1,.3,0xd8d5cc);for(let k=0;k<6;k++)box_('trim',f,a,post+(b>post?1:-1)*(.04+k*.05),y+1.05+k*.5,.07,.5,.1,k%2?0xc23a2c:0xefefea)}
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='houtbay')return
 if(i===-3&&j===32){ // the control building, faced with stone, dug into the hill
  let b=data.B.find(b=>inside(-1232,16287,b[2]));if(b){b[0]=1;b.wall=b.paint=SAND;b.plan=0x9a917d;b.front={look:'late',flat:true,high:3.6,kind:1,bay:3.4,frac:.6,brick:false,rails:0,top:.5,bare:1}}
  data.B.push(own(square(PLAZA,-4.8,4.8,-7.2,6.5),canopy,true));for(let b of ISLANDS)data.B.push(own(square(PLAZA,-1.3,1.3,b-.5,b+.5),()=>booth(b)))
  ;(data.local??=[]).push([-1234,16317,20,()=>{ISLANDS.forEach(island);GATES.forEach(gate)}])
  let clear=(x,z)=>{let [a,b]=PLAZA.back(x,z);return Math.abs(a)<30&&Math.abs(b)<13}
  for(let k of ['walls','trees','lamps','cars'])if(data[k])data[k]=data[k].filter(r=>!clear(r[0],r[1]))
  data.marks=(data.marks||[]).filter(r=>hypot(r[0]+1185.5,r[1]-16424)>15) // nothing is painted on the turning circle
  data.things=(data.things||[]).filter(r=>hypot(r[0]+1264.8,r[1]-16315.3)>2)}}) // a bench that would hang over the slope

// ---------------------------------------------------------------- the stone walls
// Dry-laid stone with a flat top, knee-high, where the ground falls away beside the tar. Openings stay open.
const LONG=3,HIGH=.72,THICK=.5,BACK=.95,PART=300,runs=new Map(),pieces=[]
const free=(x,z)=>roadAt(x,z)[0]>.55
function wall(points){ // points with null where there is none; short gaps close, short runs go
 let run=[],flush=()=>{if(run.length>9)for(let i=1;i<run.length;i++)pieces.push([...run[i-1],...run[i],i===1,i===run.length-1]);run=[]}
 for(let p of points){if(p&&run.length){let q=run.at(-1),l=hypot(p[0]-q[0],p[1]-q[1]);if(l<.4)continue;if(l>LONG*2.2||!free((p[0]+q[0])/2,(p[1]+q[1])/2))flush()}if(p)run.push(p);else flush()}
 flush()}
const FROM=CITY.chapmans={from:15010} // north of here the road runs between houses
for(let a of CITY.areas)if(a.name==='houtbay')for(let [name,wide,line,way] of a.R)if(name==="Chapman's Peak Drive"&&!way){
 let sides=[[],[]],left=0
 each(line,(x,z,l,r,X,Z,U,V)=>{let dx=(U-X)/l,dz=(V-Z)/l
  for(let d=left;d<l;d+=LONG){let cx=X+dx*d,cz=Z+dz*d
   ;[1,-1].forEach((s,k)=>{let nx=-dz*s,nz=dx*s,p=[cx+nx*(wide/2+BACK),cz+nz*(wide/2+BACK)],drop=gnd(cx,cz)-gnd(cx+nx*(wide/2+10),cz+nz*(wide/2+10))
    sides[k].push(cz>FROM.from&&drop>1.4&&free(...p)?p:null)})}
  left=(left-l)%LONG;if(left<0)left+=LONG})
 for(let s of sides){for(let i=1;i<s.length-1;i++)if(!s[i]&&s[i-1]&&s[i+1]){let p=[(s[i-1][0]+s[i+1][0])/2,(s[i-1][1]+s[i+1][1])/2];if(free(...p))s[i]=p};wall(s)}}
const stone=new T.MeshStandardMaterial({color:0xffffff,roughness:.96,envMapIntensity:.3})
stone.onBeforeCompile=s=>{ // courses of uneven stones, laid on by where the wall is
 s.vertexShader='varying vec3 vStone;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec4 w=instanceMatrix*vec4(transformed,1.);vec2 d=normalize(instanceMatrix[0].xz);vStone=vec3(dot(w.xz,d)+dot(w.xz,vec2(-d.y,d.x))*.7,transformed.y,normal.y);}')
 s.fragmentShader='varying vec3 vStone;\nfloat hs(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}\n'+s.fragmentShader.replace('#include <map_fragment>',`
  float top=step(.5,vStone.z),row=floor(vStone.y*${(HIGH+.5).toFixed(2)}/.17),wide=.3+.22*hs(vec2(row,3.));vec2 q=vec2(vStone.x/wide+hs(vec2(row,7.))*9.,vStone.y*${(HIGH+.5).toFixed(2)}/.17);if(top>.5)q=vec2(vStone.x/.55,.5);
  vec2 f=fract(q);float id=hs(floor(q)+row),joint=smoothstep(.0,.09,min(f.x,1.-f.x)*wide/.17*.6)*smoothstep(.0,.12,top>.5?1.:min(f.y,1.-f.y));
  vec3 tone=mix(vec3(.42,.36,.28),vec3(.56,.51,.43),id);tone=mix(tone,vec3(.45,.33,.23),step(.82,fract(id*7.3)));
  diffuseColor.rgb*=tone*mix(.38,1.,joint);`)}
const block_=new T.BoxGeometry(1,1,1).translate(0,-.5,0),e=new T.Matrix4
for(let p of pieces){let id=Math.floor(p[0]/PART)+','+Math.floor(p[1]/PART);if(!runs.has(id))runs.set(id,[]);runs.get(id).push(p);solid(p[0],p[1],p[2],p[3],THICK/2)}
for(let list of runs.values()){
 let o=new T.InstancedMesh(block_,stone,list.length)
 list.forEach(([x,z,u,v],i)=>{let a=gnd(x,z),b=gnd(u,v),l=hypot(u-x,v-z),c=(u-x)/l,s=(v-z)/l,k=(l+.12)/l // leaned over rather than turned, so that its ends stay upright
  e.set((u-x)*k,0,-s*THICK,(x+u)/2,(b-a)*k,HIGH+.5,0,(a+b)/2+HIGH,(v-z)*k,0,c*THICK,(z+v)/2,0,0,0,1);o.setMatrixAt(i,e)})
 o.computeBoundingSphere();o.userData.within=600;o.userData.still=true;o.userData.solid=false;o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o)}
FROM.wall=pieces.length*LONG
}
