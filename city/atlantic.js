'use strict';
// The coast under the Twelve Apostles, from Bakoven to Llandudno and Suikerbossie, and what stands along Victoria Road there:
// kerbs, the steel barrier on the side of the sea, walls, the cuttings on the side of the mountain, boulders and bush.
// After Street View (September 2026) and aerial pictures, by eye, both only looked at. Which stretch has what is real, but
// each single rock is made up. Lines, lay-bys and the line of the road itself are in city/victoria-road.js.
{
const SEA=-.42-SHORE,WITHIN=[-4750,5345,-1000,11150],PART=300,road=CITY.victoriaRoad,{at,near,ramp}=road
const pseudo=k=>{let v=Math.sin(k*127.1)*43758.5453;return v-Math.floor(v)}
// smooth noise, 0 to 1, with lumps about s metres wide
const noise=(x,z,s)=>{x/=s;z/=s;let i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;u*=u*(3-2*u);v*=v*(3-2*v);let h=(a,b)=>hash(i+a+.3,j+b+.7);return (h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v}
const scene=(o,within,cast=true)=>{o.userData.within=within;o.userData.still=true;o.userData.solid=false;o.castShadow=cast;o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o);return o}
const mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const edgeOf=(s,side)=>ramp(road.wide,s,side<0?1:2) // how far the tar reaches

// ---------------------------------------------------------------- the cuttings
// Where the road was cut into the slope: [metres along, foot of the rock, height of the rubble before it, height of the edge
// above, how far that lies behind the foot, how much is firm rock and how much is loose earth, 1 to 0, how orange it is].
// Distances are from the middle of the road. Between two rows it changes evenly.
const CUTS=[
 [[3962,9,.4,.6,2,0,.6],[3966,8.6,.8,1.6,3,0,.7],[3974,8.4,.9,3.6,5,.1,.8],[3992,8,.9,6.8,7.5,.1,1],[4010,7.9,.8,8.8,9.5,.15,1],[4024,8.2,.9,7.6,9,.1,1],[4034,10,.8,2.6,5,0,.9],[4042,13,.4,.5,3,0,.8]],
 [[4104,9,.4,.6,2,.2,.6],[4116,9.5,1,3,4,.3,.6],[4128,9.5,1,3.2,4.5,.4,.5],[4146,9.4,.9,4.2,5,.4,.4],[4160,9,1,3.4,5,.3,.5],[4176,9,.9,4.8,5.5,.4,.4],[4192,8.9,.6,4.2,4.5,.4,.4],[4200,8.8,.4,3.4,2.2,.3,.4],[4204,8.7,.25,2.7,.3,.2,.4],[4222,8.7,.25,3,.3,.2,.4],[4240,8.7,.25,2.7,.3,.2,.4],[4244,8.9,.5,3,2.4,.3,.4],[4246,9.4,.9,3.6,4.5,.4,.4],[4262,9.6,1.2,4.4,5,.5,.4],[4284,9.4,1.2,5.4,5.5,.6,.4],[4302,9.6,1.4,4.4,5,.6,.3],[4320,9.6,1,5,4.5,.9,.1],[4334,9,.8,5.6,4,1,0],[4350,9.4,1.2,4.2,5,.5,.4],[4366,9.4,1.2,4.6,5,.4,.5],[4388,10,1,3,5,.2,.6],[4400,11,.5,.8,3,.1,.5]],
 [[4462,10,.4,.8,2,.5,.3],[4478,10,1.2,3.6,4,.7,.3],[4494,10,1.8,5.6,5,.7,.4],[4512,10.4,2.1,6.4,5,.8,.3],[4530,10.2,2,8,5,.9,.2],[4548,9.8,1.8,8.8,5.5,.9,.2],[4570,9.6,1.9,9.4,5.5,1,.1],[4600,9.8,2.2,10.4,6,1,.1],[4622,9.8,2,10,6,1,.15],[4638,10.4,1.6,6,5,.7,.3],[4650,11.5,1.4,3.4,4,.4,.4],[4664,11.5,1.4,3.6,4,.4,.4],[4676,10.4,1.8,7.4,5,.8,.2],[4692,9.8,2.4,11,6,1,.15],[4712,10.6,2.6,11.6,6.4,1,.3],[4728,11.4,2.4,10.8,6.6,1,.3],[4738,12.6,1.6,6.4,6,.6,.6],[4748,12,2,9,6.4,.9,.4],[4766,11.6,2,9.4,6.4,.9,.3],[4784,11.4,2,9.8,6.6,1,.2],[4802,11.4,1.8,8.4,6,.9,.2],[4814,12,1.6,5.4,5,.6,.4],[4826,11.2,1.8,7.6,5.4,.8,.3],[4850,10.8,1.7,8.6,5.6,.9,.3],[4880,10.8,1.7,9.4,6,.9,.3],[4908,11,1.8,8.8,6,.8,.4],[4930,11.6,1.8,7.4,6,.6,.5],[4950,12,1.6,6.4,6,.5,.6],[4968,12,1,1,3,.4,.6]]]
const RETAIN=[4204,4240],WHITEWASH=[3964,4036] // walls in front of a cutting, built in city/roadside.js
const CAP=34 // as far out the ground above a cutting has come down to the slope that was there
const LEVEL_=[];for(let s=0;s<=road.long;s+=4){let y=0;for(let k=-3;k<4;k++)y+=townGnd(...at(clamp(s+k*4,0,road.long)));LEVEL_.push(y/7)}
const levelAt=s=>{let q=clamp(s/4,0,LEVEL_.length-1.001),i=Math.floor(q);return mix(LEVEL_[i],LEVEL_[i+1],q-i)} // of the road
const cutAt=new Int8Array(Math.ceil(road.long)+2).fill(-1);CUTS.forEach((c,k)=>{for(let s=Math.floor(c[0][0]);s<=c.at(-1)[0];s++)cutAt[s]=k})
// the shape of a cutting at s: how far from the middle of the road its corners lie, and how high above the road
function cutShape(s){
 let c=CUTS[cutAt[clamp(Math.round(s),0,cutAt.length-1)]];if(!c)return null
 let flat=Math.min(smooth(RETAIN[0]-4,RETAIN[0]-.5,s),smooth(RETAIN[1]+4,RETAIN[1]+.5,s)),bank=Math.min(smooth(WHITEWASH[0],WHITEWASH[0]+1.5,s),smooth(WHITEWASH[1],WHITEWASH[1]-1.5,s))
 let wave=((noise(s,3,17)-.5)+(noise(s,9,7)-.5)*.6)*(1-flat),edge=edgeOf(s,-1)
 let foot=Math.max(edge+1.7,ramp(c,s,1)+wave*.9),rubble=Math.max(.2+.5*bank,ramp(c,s,2)*(.75+.5*noise(s,5,9)*(1-flat))),high=ramp(c,s,3),run=ramp(c,s,4)
 high=Math.max(rubble+.1,high*(1+.17*wave));run*=1+.2*(noise(s,21,11)-.5)*(1-flat)
 return {edge,foot,rubble,high,crest:foot+run,rock:ramp(c,s,5),orange:ramp(c,s,6),flat,bank}}
const shapes_=Array.from(cutAt,(k,s)=>k<0?null:cutShape(s)),shape_={edge:0,foot:0,rubble:0,high:0,crest:0,rock:0,orange:0,flat:0,bank:0}
function shapeAt(s,c=shape_){ // the same object each time unless one is given
 let i=Math.floor(s),a=shapes_[i],b=shapes_[i+1];if(!a||!b)return null
 let t=s-i,q=1-t;c.edge=a.edge*q+b.edge*t;c.foot=a.foot*q+b.foot*t;c.rubble=a.rubble*q+b.rubble*t;c.high=a.high*q+b.high*t;c.crest=a.crest*q+b.crest*t;c.rock=a.rock*q+b.rock*t;c.orange=a.orange*q+b.orange*t;c.flat=a.flat*q+b.flat*t;c.bank=a.bank*q+b.bank*t
 return c}
const start=c=>c.edge+.17+.5*c.bank // behind the kerb, or behind the face of the whitewashed wall
// height above the road at `out` metres from its middle, before rocks and gullies are worked into it. NaN beyond the cutting
function profile(c,out,back){
 let a=start(c);if(out<a||out>CAP)return NaN
 let verge=c.edge+1.3,y=.18+.46*c.bank;if(out<verge)return mix(.1+.36*c.bank,y,(out-a)/(verge-a))
 if(out<c.foot)return mix(y,c.rubble,(out-verge)/(c.foot-verge))
 if(out<c.crest)return mix(c.rubble,c.high,(out-c.foot)/(c.crest-c.foot))
 let t=(out-c.crest)/(CAP-c.crest);return mix(c.high,back,t)+(1-t)*t*2.2}
// The ground there, for wheels, feet and whatever is planted. See onShelf() in index.html
const backAt=s=>townGnd(...at(s,-CAP))-levelAt(s)-.12
CITY.shelves??=[];{
 let box=[1e9,-1e9,1e9,-1e9],G=8,cells=new Set,key=(x,z)=>Math.floor(x/G)*8192+Math.floor(z/G)
 for(let c of CUTS)for(let s=c[0][0];s<=c.at(-1)[0];s+=3)for(let o=5;o<=CAP+2;o+=3){let [x,z]=at(s,-o);box=[Math.min(box[0],x),Math.max(box[1],x),Math.min(box[2],z),Math.max(box[3],z)];cells.add(key(x,z))}
 CITY.shelves.push([...box,(x,z)=>{
  if(!cells.has(key(x,z)))return NaN
  let n=near(x,z);if(!n||n[1]>-5)return NaN
  let c=shapeAt(n[0]);if(!c)return NaN
  let y=profile(c,-n[1],backAt(n[0]));if(y!==y)return NaN
  y+=levelAt(n[0]);return y>townGnd(x,z)+.02?y:NaN}])}

// ---------------------------------------------------------------- stone
// One material for the cuttings, the boulders and the rocks at the water: weathered granite, laid on by where it is. A corner
// of a cutting has `spot`: metres along the road, height above it, and how much of it is loose earth.
function granite(cut){
 let m=new T.MeshStandardMaterial({roughness:.94,envMapIntensity:.4,vertexColors:cut})
 m.onBeforeCompile=s=>{
  s.uniforms.stoneTex={value:textures.rocky_terrain}
  s.vertexShader='varying vec3 vAt,vUp;varying float vLow;\n'+(cut?'attribute vec3 spot;varying vec3 vSpot;\n':'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(cut?'vAt=transformed;vUp=objectNormal;vLow=1.;vSpot=spot;'
   :'vAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vUp=normalize(mat3(instanceMatrix)*(objectNormal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));vLow=transformed.y;'))
  s.fragmentShader='varying vec3 vAt,vUp;varying float vLow;uniform sampler2D stoneTex;\n'+(cut?'varying vec3 vSpot;\n':'')+NOISE+`
float grain(vec3 p,vec3 k,float s){return dot(texture2D(stoneTex,p.zy*s).rgb*k.x+texture2D(stoneTex,p.xz*s).rgb*k.y+texture2D(stoneTex,p.xy*s).rgb*k.z,vec3(.333));}
// Granite breaks into blocks. xy: which way the face of this one is turned, z: how far off the joint is, w: a number of its own
vec4 blocks(vec2 p){
 vec2 i=floor(p),f=p-i,id=vec2(0.);float a=9.,b=9.;
 for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),d=g+.12+.76*vec2(h21(i+g),h21(i+g+17.3))-f;float l=max(abs(d.x),abs(d.y))+.25*length(d);if(l<a){b=a;a=l;id=i+g;}else if(l<b)b=l;}
 return vec4(h21(id+3.1)-.5,h21(id+7.7)-.5,b-a,h21(id+1.3));}
`+s.fragmentShader.replace('#include <map_fragment>',`
  vec3 face=normalize(vUp),k=pow(abs(face),vec3(4.));k/=k.x+k.y+k.z;
  float far=length(cameraPosition-vAt),close=exp(-far*.014),big=fbm(vAt.xz*.17+vAt.y*.23);
  float g=grain(vAt,k,.37),fineG=grain(vAt,k,1.3),relief_=g*.7+fineG*.5*close;vec2 tilt=vec2(0.);
  vec3 rock=diffuseColor.rgb*(.62+1.55*mix(.25,g,.9))*(1.+(fineG-.25)*1.3*close);
  #ifdef CUT
   float hard=1.-vSpot.z;vec2 q=vSpot.xy;q+=.5*(vec2(vn(q*.8),vn(q*.8+9.))-.5);
   vec4 A=blocks(q*vec2(.52,.80)),B=blocks(q*vec2(1.7,2.3)+A.w*7.);
   float r0=vn(vec2(q.x*1.25+1.2*vn(q*.35),q.y*.16)),r1=vn(vec2((q.x+.16)*1.25+1.2*vn(q*.35),q.y*.16));
   tilt=hard*(A.xy*1.25+B.xy*.85*(.25+.75*close))+(1.-hard)*vec2((r0-r1)*2.6,(vn(q*2.2)-.5)*.3);
   float joint=hard*max(.75*(1.-smoothstep(.0,.055,A.z)),.45*close*(1.-smoothstep(0.,.09,B.z)));
   rock*=mix(1.,(.74+.5*A.w)*(.84+.32*B.w),hard)*mix(1.,.82+.36*r0,1.-hard);
   rock=mix(rock,rock*vec3(.74,.78,.84),smoothstep(.52,.78,vn(q*vec2(.3,.42)+4.))*.7*hard); // greyer where it has been open for long
   rock=mix(rock,rock*vec3(1.12,.80,.58),smoothstep(.55,.8,vn(q*vec2(.45,.2)+31.))*.6*hard); // rust along the seams
   rock*=1.-.35*smoothstep(.55,.8,vn(vec2(q.x*.9,q.y*.09+5.)))*hard; // dark streaks where water runs down
   rock*=1.-.55*joint;
   // earth, small stones and dry grass at the foot, on ledges and along the edge above
   float soft=max(1.-hard,.0)*smoothstep(.30,.62,face.y+.25*(vn(q*1.1)-.5)),ledge=hard*smoothstep(.62,.8,face.y+.2*(vn(q*1.3)-.5));
   float stony=smoothstep(.60,.70,vn(vAt.xz*2.3+vAt.y)),turf=smoothstep(.36,.60,fbm(vAt.xz*.55+vAt.y*.2));
   vec3 earth=mix(vec3(.47,.35,.215),vec3(.66,.54,.38),stony*.8)*(.78+.44*vn(vAt.xz*4.1))*(.8+.8*g);
   earth=mix(earth,mix(vec3(.19,.185,.075),vec3(.33,.28,.14),vn(vAt.xz*1.3+5.))*(.75+.5*vn(vAt.xz*6.3)),turf*.85);
   rock=mix(rock,earth,max(soft*.9,ledge*.75));
  #else
   rock*=(.80+.42*big);
   rock*=mix(vec3(.62,.55,.46),vec3(1.),smoothstep(-.5,.05,vLow+.2*(big-.5))); // earth and damp at the foot
   rock=mix(rock,rock*vec3(1.16,1.12,1.02)+.02,smoothstep(.62,.8,fbm(vAt.xz*1.3+vAt.y))*.6*smoothstep(-.2,.5,face.y)); // pale lichen on top
   rock*=mix(vec3(.30,.27,.22),vec3(1.),smoothstep(${(SEA+.15).toFixed(2)},${(SEA+1.1).toFixed(2)},vAt.y+.5*(vn(vAt.xz*.6)-.5)));
  #endif
  diffuseColor.rgb=rock;`)
  .replace('#include <normal_fragment_maps>',`{
   #ifdef CUT
    vec3 t3=normalize(vec3(face.z,0.,-face.x)+1e-5),b3=cross(face,t3);normal=normalize((viewMatrix*vec4(face+t3*tilt.x+b3*tilt.y,0.)).xyz);
   #endif
   // small bumps from the grain, as in three.js' bumpmap
   vec2 d=vec2(dFdx(relief_),dFdy(relief_))*.16*exp(-far*.03);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
   vec3 grad=sign(det)*(d.x*r1+d.y*r2);if(abs(det)>1e-9)normal=normalize(abs(det)*normal-grad);}`)
  if(cut)s.fragmentShader='#define CUT\n'+s.fragmentShader}
 m.customProgramCacheKey=()=>'atlantic granite'+cut
 return m}
const hewn=granite(true),worn=granite(false)

// ---------------------------------------------------------------- the faces of the cuttings
{
 const DENSE=CITY.small?1.4:.62,PIECE=60
 // Blocks between joints: which one a spot on the face lies in, how far it stands out and how near its edge the spot is
 let cell=(p,q)=>{let i=Math.floor(p),j=Math.floor(q),best=9,next=9,id=0,cx=0,cy=0
  for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){let x=i+a+.5+.72*(hash(i+a,j+b+.31)-.5),y=j+b+.5+.6*(hash(i+a+.7,j+b)-.5),d=Math.max(Math.abs(p-x),Math.abs(q-y)*1.1)+.25*hypot(p-x,q-y);if(d<best){next=best;best=d;id=hash(i+a+.11,j+b+.57);cx=p-x;cy=q-y}else if(d<next)next=d}
  return {id,edge:next-best,cx,cy}}
 // how far the face stands out from its even slope, in metres. dark_: how much less light falls into the joint there
 let dark_=0
 let out=(s,h,c)=>{
  let far=(noise(s,h*.35,11)-.5)*2.3+(noise(s+40,h*.5,4.5)-.5)*1.1
  let k=cell(s/3.1+.4*noise(s,h,5),h/2.3+.5*noise(s,40,6)),m=cell(s/1.25+7,h/1.0+3),block=(k.id-.45)*1.7+(k.cx*(pseudo(k.id*91)-.5)+k.cy*(pseudo(k.id*57)-.35))*1.5-.3*smooth(.14,0,k.edge)+(m.id-.5)*.42+(m.cx*(pseudo(m.id*31)-.5)+m.cy*(pseudo(m.id*77)-.5))*.5
  dark_=c.rock*(.42*smooth(.2,0,k.edge)+.16*smooth(.16,0,m.edge)+.25*clamp(.35-k.id,0,1))
  let rill=-Math.abs(noise(s*1.0+1.1*noise(s,h,3),h*.12+9,1.25)-.5)*1.5+.38
  return far*(.45+.35*c.rock)+mix(rill,block,c.rock)}
 let TAN=[.50,.355,.205],PALE=[.60,.475,.325],ORANGE=[.56,.265,.12],EARTH=[.44,.31,.17],GRASS=[.30,.25,.12]
 CUTS.forEach(cut=>{
  let s0=cut[0][0],s1=cut.at(-1)[0],n=Math.max(1,Math.round((s1-s0)/PIECE))
  for(let part=0;part<n;part++){
   let from=mix(s0,s1,part/n),to=mix(s0,s1,(part+1)/n),cols=Math.round((to-from)/DENSE),ROWS=CITY.small?[2,3,8,2]:[2,4,17,3],rows=ROWS.reduce((a,b)=>a+b)
   let P=new Float32Array((cols+3)*(rows+1)*3),C=new Float32Array(P.length),L=new Float32Array(P.length),N=[],index=[],w=rows+1
   for(let i=-1;i<=cols+1;i++){ // one column more on both sides, so that the light passes over the seam between two pieces
    let s=clamp(from+(to-from)*i/cols,s0,s1-.01),c=shapeAt(s),y0=levelAt(s),[x,z,u,v]=at(s),back=backAt(s),r=0
    let slope=[-(c.high-c.rubble),c.crest-c.foot],l=hypot(...slope);slope=[slope[0]/l,slope[1]/l] // straight out from the face: across and up
    let tall=smooth(1,4,c.high)
    let set=(d,y,push,colour,loose)=>{let o=(i+1)*w+r++;d+=slope[0]*push;y+=slope[1]*push;P[o*3]=x-u*d;P[o*3+1]=y0+y;P[o*3+2]=z-v*d;C.set(colour,o*3);L[o*3]=s;L[o*3+1]=y;L[o*3+2]=loose}
    let blend=(a,b,t)=>a.map((q,k)=>mix(q,b[k],t)),stone=(h,t)=>{let k=noise(s*1.3,h*2.2,7);let q=blend(blend(TAN,PALE,smooth(.35,.8,k)*(.4+.6*c.rock)),ORANGE,clamp(c.orange*(.55+.9*noise(s+90,h,6))+.5*smooth(.72,1,t)-.15,0,1));return q.map(v=>v*(.86+.28*noise(s,h*3,2.1)))}
    for(let k=0;k<ROWS[0];k++){let d=mix(start(c)+.001,c.edge+1.3,k/ROWS[0]);set(d,profile(c,d,back)-(k?0:.02),0,blend(GRASS,EARTH,.35+.4*noise(s,k,3)),1)}
    for(let k=0;k<ROWS[1];k++){let t=k/ROWS[1],d=mix(c.edge+1.3,c.foot,t);set(d,profile(c,d,back)+(noise(s,d*2,1.7)-.5)*.5*t*tall,0,blend(GRASS,EARTH,.3+.6*noise(s,d,2.6)),1)}
    for(let k=0;k<ROWS[2];k++){let t=k/ROWS[2],d=mix(c.foot,c.crest,t),h=mix(c.rubble,c.high,t);let push=out(s,h,c)*(1-c.flat)*tall*smooth(0,.14,t)*(1-.5*smooth(.8,1,t));set(d,h,push,blend(EARTH,stone(h,t),smooth(-.08,.12,t)).map(v=>v*(1-dark_)),1-c.rock*smooth(1.02,.8,t))}
    for(let k=0;k<ROWS[3];k++){let d=c.crest+k*.9;set(d,profile(c,d,back)+(k===ROWS[3]-1?-.12:.04)+(noise(s,d*3,2)-.5)*.3*(k<2),0,blend(EARTH,GRASS,k*.4),1)}
    set(c.crest+ROWS[3]*.9+.6,profile(c,c.crest+ROWS[3]*.9+.6,back)-.7,0,GRASS,1)}
   for(let i=0;i<cols+2;i++)for(let k=0;k<rows;k++){let a=i*w+k,b=a+w;if((k+i)%2)index.push(a,b,a+1,b,b+1,a+1);else index.push(a,b+1,a+1,a,b,b+1)}
   let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(index);g.computeVertexNormals()
   g.setIndex(index.slice(rows*6,-rows*6)) // the columns outside were only there for the light
   g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('spot',new T.BufferAttribute(L,3));g.computeBoundingSphere()
   scene(new T.Mesh(g,hewn),1400)}})
 // The ground above, up to where the slope of the land is reached again. It is drawn like the land round it.
 let black=new T.DataTexture(new Uint8Array(4),1,1);black.needsUpdate=true
 let veld=groundMaterial(GROUND[8],'top',{townMap:{value:black},townBox:{value:new T.Vector3(0,0,1e6)}}),k8=GROUND[8].k
 CUTS.forEach(cut=>{
  let s0=cut[0][0],s1=cut.at(-1)[0],n=Math.max(1,Math.round((s1-s0)/120))
  for(let part=0;part<n;part++){
   let from=mix(s0,s1,part/n),to=mix(s0,s1,(part+1)/n),cols=Math.round((to-from)/3),rows=7,p=[],uv=[],index=[]
   for(let i=0;i<=cols;i++){let s=clamp(mix(from,to,i/cols),s0,s1-.01),c=shapeAt(s),y0=levelAt(s),back=backAt(s)
    for(let k=0;k<=rows;k++){let d=mix(c.crest+1.2,CAP,(k/rows)**1.2),[x,z]=at(s,-d);p.push(x,y0+profile(c,d,back),z);uv.push(x/k8,z/k8)}}
   for(let i=0;i<cols;i++)for(let k=0;k<rows;k++){let a=i*(rows+1)+k,b=a+rows+1;index.push(a,b,a+1,b,b+1,a+1)}
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
   scene(new T.Mesh(g,veld),2500)}})
}
Object.assign(road,{cutting:shapeAt,level:levelAt})
// Trees and bushes that the map has on the face of a cutting, or right at its edge, are left out
CITY.local.push((area,i,j,data)=>{if(area==='victoria'&&data.trees)data.trees=data.trees.filter(([x,z])=>{let n=near(x,z),c=n&&n[1]<0&&shapeAt(n[0]);return !c||-n[1]>c.crest+2.5||-n[1]<c.edge})})
CITY.atlantic={}
}
