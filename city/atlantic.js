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
// One material for the cuttings, the boulders and the rocks at the water: weathered granite, laid on by where it is.
// `loose`: how much of it is earth. Instances bring their colour, the cuttings one for each corner.
function granite(cut){
 let m=new T.MeshStandardMaterial({roughness:.94,envMapIntensity:.4,vertexColors:cut})
 m.onBeforeCompile=s=>{
  s.uniforms.stoneTex={value:textures.rocky_terrain};s.uniforms.sandTex={value:textures.coast_sand_01}
  s.vertexShader='varying vec3 vAt,vUp;varying float vLow;\n'+(cut?'attribute float loose;varying float vLoose;\n':'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(cut?'vAt=transformed;vUp=objectNormal;vLow=1.;vLoose=loose;'
   :'vAt=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;vUp=normalize(mat3(instanceMatrix)*(objectNormal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));vLow=transformed.y;'))
  s.fragmentShader='varying vec3 vAt,vUp;varying float vLow;uniform sampler2D stoneTex,sandTex;\n'+(cut?'varying float vLoose;\n':'')+NOISE+`
float grain(vec3 p,vec3 k,float s){return dot(texture2D(stoneTex,p.zy*s).rgb*k.x+texture2D(stoneTex,p.xz*s).rgb*k.y+texture2D(stoneTex,p.xy*s).rgb*k.z,vec3(.333));}
`+s.fragmentShader.replace('#include <map_fragment>',`
  vec3 face=normalize(vUp),k=pow(abs(face),vec3(4.));k/=k.x+k.y+k.z;
  float a=dot(vAt.xz,vec2(.8,.6)),b=dot(vAt.xz,vec2(-.6,.8)),far=length(cameraPosition-vAt),close=exp(-far*.012);
  float g=grain(vAt,k,.21),fineG=grain(vAt,k,.83),big=fbm(vec2(a*.13+vAt.y*.05,b*.13+vAt.y*.31));
  float hard=1.;
  #ifdef CUT
   hard=1.-vLoose;
  #endif
  // open joints, thin and broken, only in firm rock and only near enough to see them
  float jag=.8*fbm(vec2(a*.35+vAt.y*.2,b*.35-vAt.y*.25)),j1=abs(vn(vec2(vAt.y*.55+jag,a*.09))-.5),j2=abs(vn(vec2((a*.34+b*.3)+jag,vAt.y*.13+7.))-.5);
  float crack=max(1.-smoothstep(.0,.028,j1),1.-smoothstep(.0,.024,j2))*smoothstep(.42,.62,vn(vec2(a*.23+3.,vAt.y*.31)))*hard*close;
  float relief_=g*.8+fineG*.3*close;
  vec3 rock=diffuseColor.rgb*(.40+2.5*mix(.25,g,.9))*(.74+.52*big)*(1.+(fineG-.25)*1.2*close);
  rock=mix(rock,rock*vec3(.80,.85,.92),smoothstep(.5,.75,vn(vec2(a*.31+9.,vAt.y*.4)))*.55*hard); // greyer where it has been open for long
  rock*=1.-.45*smoothstep(.55,.8,vn(vec2(a*.8,vAt.y*.07+5.)))*smoothstep(.75,.35,abs(face.y))*.7; // dark streaks where water runs down
  rock*=1.-.5*crack;
  #ifdef CUT
   // dry grass and low scrub on the rubble at the foot, on ledges, and along the edge above
   float green=smoothstep(.42,.72,face.y+.4*(fbm(vAt.xz*.9+vAt.y*.4)-.5))*smoothstep(.22,.46,fbm(vAt.xz*.6+3.)+.30*vLoose);
   float tuft=vn(vAt.xz*2.1+vAt.y);
   vec3 scrub=mix(vec3(.235,.215,.075),vec3(.095,.108,.036),smoothstep(.42,.60,tuft+.4*(vn(vAt.xz*.45)-.5)))*(.62+.75*vn(vAt.xz*6.3+vAt.y*3.)*close+.2*(1.-close));
   rock=mix(rock,scrub,green*.92);
  #else
   rock*=mix(vec3(.62,.55,.46),vec3(1.),smoothstep(-.5,.05,vLow+.2*(big-.5))); // earth and damp at the foot
   rock=mix(rock,rock*vec3(1.16,1.12,1.02)+.02,smoothstep(.62,.8,fbm(vAt.xz*1.3+vAt.y))*.6*smoothstep(-.2,.5,face.y)); // pale lichen on top
   rock*=mix(vec3(.30,.27,.22),vec3(1.),smoothstep(${(SEA+.15).toFixed(2)},${(SEA+1.1).toFixed(2)},vAt.y+.5*(vn(vAt.xz*.6)-.5)));
  #endif
  diffuseColor.rgb=rock;`)
  .replace('#include <normal_fragment_maps>',`{
   #ifdef CUT
    // rock breaks in flat faces with sharp edges, earth is rounded
    vec3 broken=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));normal=normalize(mix(normal,broken*sign(dot(broken,normal)),.72*hard));
   #endif
   // small bumps from the grain, as in three.js' bumpmap
   vec2 d=vec2(dFdx(relief_),dFdy(relief_))*.22*exp(-far*.03);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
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
 let TAN=[.50,.355,.205],PALE=[.60,.475,.325],ORANGE=[.56,.265,.12],EARTH=[.30,.20,.10],GRASS=[.20,.185,.065]
 CUTS.forEach(cut=>{
  let s0=cut[0][0],s1=cut.at(-1)[0],n=Math.max(1,Math.round((s1-s0)/PIECE))
  for(let part=0;part<n;part++){
   let from=mix(s0,s1,part/n),to=mix(s0,s1,(part+1)/n),cols=Math.round((to-from)/DENSE),ROWS=CITY.small?[2,3,8,2]:[2,4,17,3],rows=ROWS.reduce((a,b)=>a+b)
   let P=new Float32Array((cols+3)*(rows+1)*3),C=new Float32Array(P.length),L=new Float32Array(P.length/3),N=[],index=[],w=rows+1
   for(let i=-1;i<=cols+1;i++){ // one column more on both sides, so that the light passes over the seam between two pieces
    let s=clamp(from+(to-from)*i/cols,s0,s1-.01),c=shapeAt(s),y0=levelAt(s),[x,z,u,v]=at(s),back=backAt(s),r=0
    let slope=[-(c.high-c.rubble),c.crest-c.foot],l=hypot(...slope);slope=[slope[0]/l,slope[1]/l] // straight out from the face: across and up
    let tall=smooth(1,4,c.high)
    let set=(d,y,push,colour,loose)=>{let o=(i+1)*w+r++;d+=slope[0]*push;y+=slope[1]*push;P[o*3]=x-u*d;P[o*3+1]=y0+y;P[o*3+2]=z-v*d;C.set(colour,o*3);L[o]=loose}
    let blend=(a,b,t)=>a.map((q,k)=>mix(q,b[k],t)),stone=(h,t)=>{let k=noise(s*1.3,h*2.2,7);let q=blend(blend(TAN,PALE,smooth(.35,.8,k)*(.4+.6*c.rock)),ORANGE,clamp(c.orange*(.55+.9*noise(s+90,h,6))+.5*smooth(.72,1,t)-.15,0,1));return q.map(v=>v*(.86+.28*noise(s,h*3,2.1)))}
    for(let k=0;k<ROWS[0];k++){let d=mix(start(c)+.001,c.edge+1.3,k/ROWS[0]);set(d,profile(c,d,back)-(k?0:.02),0,blend(GRASS,EARTH,.35+.4*noise(s,k,3)),1)}
    for(let k=0;k<ROWS[1];k++){let t=k/ROWS[1],d=mix(c.edge+1.3,c.foot,t);set(d,profile(c,d,back)+(noise(s,d*2,1.7)-.5)*.5*t*tall,0,blend(GRASS,EARTH,.3+.6*noise(s,d,2.6)),1)}
    for(let k=0;k<ROWS[2];k++){let t=k/ROWS[2],d=mix(c.foot,c.crest,t),h=mix(c.rubble,c.high,t);let push=out(s,h,c)*(1-c.flat)*tall*smooth(0,.14,t)*(1-.5*smooth(.8,1,t));set(d,h,push,blend(EARTH,stone(h,t),smooth(-.08,.12,t)).map(v=>v*(1-dark_)),1-c.rock*smooth(1.02,.8,t))}
    for(let k=0;k<ROWS[3];k++){let d=c.crest+k*.9;set(d,profile(c,d,back)+(k===ROWS[3]-1?-.12:.04)+(noise(s,d*3,2)-.5)*.3*(k<2),0,blend(EARTH,GRASS,k*.4),1)}
    set(c.crest+ROWS[3]*.9+.6,profile(c,c.crest+ROWS[3]*.9+.6,back)-.7,0,GRASS,1)}
   for(let i=0;i<cols+2;i++)for(let k=0;k<rows;k++){let a=i*w+k,b=a+w;if((k+i)%2)index.push(a,b,a+1,b,b+1,a+1);else index.push(a,b+1,a+1,a,b,b+1)}
   let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(index);g.computeVertexNormals()
   g.setIndex(index.slice(rows*6,-rows*6)) // the columns outside were only there for the light
   g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('loose',new T.BufferAttribute(L,1));g.computeBoundingSphere()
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
CITY.atlantic={}
}
