'use strict';
// The coast under the Twelve Apostles, from Bakoven to Llandudno and Suikerbossie, and what stands along Victoria Road there:
// kerbs, the steel barrier on the side of the sea, walls, the cuttings on the side of the mountain, boulders and bush.
// After Street View (September 2026) and aerial pictures, by eye, both only looked at. Which stretch has what is real, but
// each single rock is made up. Lines, lay-bys and the line of the road itself are in city/victoria-road.js.
{
const SEA=-.42-SHORE,WITHIN=[-4750,5345,-1000,11150],PART=300,road=CITY.victoriaRoad,{at,near,ramp,heading}=road
const pseudo=k=>{let v=Math.sin(k*127.1)*43758.5453;return v-Math.floor(v)}
// smooth noise, 0 to 1, with lumps about s metres wide
const noise=(x,z,s)=>{x/=s;z/=s;let i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;u*=u*(3-2*u);v*=v*(3-2*v);let h=(a,b)=>hash(i+a+.3,j+b+.7);return (h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v}
const scene=(o,within,cast=true)=>{o.userData.within=within;o.userData.still=true;o.userData.solid=false;o.castShadow=cast;o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o);return o}
const mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const edgeOf=(s,side)=>ramp(road.wide,s,side<0?1:2) // how far the tar reaches

// ---------------------------------------------------------------- the cuttings
// Where the road was cut into the slope is in the table CUTS of city/victoria-road.js.
const CUTS=road.cuts
const WHITEWASH=[3964,4036] // a low wall in front of a cutting. This one and those in road.walls are built in city/roadside.js
const walled=(s,long,...what)=>road.walls.reduce((t,[a,b,kind])=>what.includes(kind)?Math.max(t,Math.min(smooth(a-long,a-long*.12,s),smooth(b+long,b+long*.12,s))):t,0)
const CAP=34 // as far out the ground above a cutting has come down to the slope that was there
const LEVEL_=[];for(let s=0;s<=road.long;s+=4){let y=0;for(let k=-3;k<4;k++)y+=townGnd(...at(clamp(s+k*4,0,road.long)));LEVEL_.push(y/7)}
const levelAt=s=>{let q=clamp(s/4,0,LEVEL_.length-1.001),i=Math.floor(q);return mix(LEVEL_[i],LEVEL_[i+1],q-i)} // of the road
const cutAt=new Int8Array(Math.ceil(road.long)+2).fill(-1);CUTS.forEach((c,k)=>{for(let s=Math.floor(c[0][0]);s<=c.at(-1)[0];s++)cutAt[s]=k})
// the shape of a cutting at s: how far from the middle of the road its corners lie, and how high above the road. flat: held
// upright by a wall, wall: behind a wall that reaches only up to its foot, bank: behind the whitewashed one
function cutShape(s){
 let c=CUTS[cutAt[clamp(Math.round(s),0,cutAt.length-1)]];if(!c)return null
 let flat=walled(s,4,'stone','crib'),wall=walled(s,.7,'gabion'),even=Math.max(flat,wall),kerb=1-.5*(road.kerbless(s-1.5,-1)+road.kerbless(s+1.5,-1)),bank=Math.min(smooth(WHITEWASH[0],WHITEWASH[0]+1.5,s),smooth(WHITEWASH[1],WHITEWASH[1]-1.5,s))
 let wave=((noise(s,3,17)-.5)+(noise(s,9,7)-.5)*.6)*(1-flat),edge=edgeOf(s,-1)
 let foot=Math.max(edge+1.7,ramp(c,s,1)+wave*.9*(1-wall)),rubble=Math.max(.2+.5*bank,ramp(c,s,2)*mix(.75+.5*noise(s,5,9)*(1-flat),1,wall)),high=ramp(c,s,3),run=ramp(c,s,4)
 high=Math.max(rubble+.1,high*(1+.17*wave));run*=1+.2*(noise(s,21,11)-.5)*(1-flat)
 return {edge,foot,rubble,high,crest:foot+run,rock:ramp(c,s,5),orange:ramp(c,s,6),flat,wall,bank,kerb,ledge:s>road.ledge[0][0]&&s<road.ledge.at(-1)[0]?ramp(road.ledge,s):0,ends:smooth(0,18,Math.min(s-c[0][0],c.at(-1)[0]-s))}}
const shapes_=Array.from(cutAt,(k,s)=>k<0?null:cutShape(s)),shape_={edge:0,foot:0,rubble:0,high:0,crest:0,rock:0,orange:0,flat:0,wall:0,bank:0,kerb:0,ledge:0,ends:0}
function shapeAt(s,c=shape_){ // the same object each time unless one is given
 let i=Math.floor(s),a=shapes_[i],b=shapes_[i+1];if(!a||!b)return null
 let t=s-i,q=1-t;for(let k in shape_)c[k]=a[k]*q+b[k]*t
 return c}
const start=c=>c.edge+.17*c.kerb+.5*c.bank // behind the kerb, or behind the face of the whitewashed wall
// Height above the road at `out` metres from its middle, before rocks and gullies are worked into it. NaN beyond the
// cutting. back: how high the slope is where the ground above the cutting reaches it, own: the slope at that very place, or
// nothing. At both ends of a cutting its upper part runs out into the slope.
function profile(c,out,back,own){
 let a=start(c);if(out<a||out>CAP)return NaN
 let verge=c.edge+1.3,y=.1+.08*c.kerb+.46*c.bank;if(out<verge)return mix(.04+.06*c.kerb+.36*c.bank,y,(out-a)/(verge-a))
 let knee=mix(verge,Math.max(verge,c.foot-.3),c.wall);if(out<knee)return y
 if(out<c.foot)return mix(y,c.rubble,(out-knee)/(c.foot-knee))
 if(out<c.crest)return mix(c.rubble,c.high,(out-c.foot)/(c.crest-c.foot))
 if(out<c.crest+c.ledge)return c.high
 let t=(out-c.crest-c.ledge)/(CAP-c.crest-c.ledge),y1=mix(c.high,back,t)+(1-t)*t*2.2;return own===undefined||c.ends>=1?y1:mix(own,y1,c.ends)}
// The ground there, for wheels, feet and whatever is planted. See onShelf() in index.html
const backAt=s=>townGnd(...at(s,-CAP))-levelAt(s)-.12
CITY.shelves??=[];{
 let box=[1e9,-1e9,1e9,-1e9],G=8,cells=new Set,key=(x,z)=>Math.floor(x/G)*8192+Math.floor(z/G)
 for(let c of CUTS)for(let s=c[0][0];s<=c.at(-1)[0];s+=3)for(let o=5;o<=CAP+2;o+=3){let [x,z]=at(s,-o);box=[Math.min(box[0],x),Math.max(box[1],x),Math.min(box[2],z),Math.max(box[3],z)];cells.add(key(x,z))}
 CITY.shelves.push([...box,(x,z)=>{
  if(!cells.has(key(x,z)))return NaN
  let n=near(x,z);if(!n||n[1]>-5)return NaN
  let c=shapeAt(n[0]);if(!c)return NaN
  let own=townGnd(x,z),level=levelAt(n[0]),y=profile(c,-n[1],backAt(n[0]),own-level)+level;return y>own+.02?y:NaN}])}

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
   float hard=1.-vSpot.z;vec2 q=vSpot.xy;q+=.7*(vec2(vn(q*.8),vn(q*.8+9.))-.5)+.14*(vec2(vn(q*2.9+3.),vn(q*2.9+21.))-.5)+.05*(vec2(vn(q*8.),vn(q*8.+5.))-.5)*close;
   vec4 A=blocks(q*vec2(.52,.80)),B=blocks(q*vec2(1.7,2.3)+A.w*7.);
   float r0=vn(vec2(q.x*1.25+1.2*vn(q*.35),q.y*.16)),r1=vn(vec2((q.x+.16)*1.25+1.2*vn(q*.35),q.y*.16));
   tilt=hard*(A.xy*.95+B.xy*.6*(.25+.75*close)+.55*(vec2(vn(q*2.3+40.),vn(q*2.3+60.))-.5))+(1.-hard)*vec2((r0-r1)*2.6,(vn(q*2.2)-.5)*.3);
   // joints open and close again, and some long ones run through all the blocks
   float sheet=q.y*.42+q.x*.07+.55*vn(q*vec2(.23,.31)+13.),open=smoothstep(.34,.62,vn(q*.55+17.)),long_=(1.-smoothstep(.0,.022,abs(fract(sheet)-.5)))*smoothstep(.45,.6,vn(q*vec2(.3,.8)+27.));
   float joint=hard*max(max(.62*open*(1.-smoothstep(.0,.05,A.z)),.34*close*(1.-smoothstep(0.,.09,B.z))),.6*long_);
   rock*=mix(1.,(.90+.20*A.w)*(.93+.14*B.w)*(.80+.42*fbm(q*vec2(.7,1.1)+2.))*(.80+.40*vn(q*vec2(2.3,3.7)+8.)),hard)*mix(1.,.82+.36*r0,1.-hard);
   rock=mix(rock,rock*vec3(.74,.78,.84),smoothstep(.45,.8,fbm(q*vec2(.3,.42)+4.))*.7*hard); // greyer where it has been open for long
   rock=mix(rock,rock*vec3(1.12,.80,.58),smoothstep(.55,.8,vn(q*vec2(.45,.2)+31.))*.6*hard); // rust along the seams
   rock*=1.-.35*smoothstep(.55,.8,vn(vec2(q.x*.9,q.y*.09+5.)))*hard; // dark streaks where water runs down
   rock*=1.-.55*joint;
   // earth, small stones and dry grass at the foot, on ledges and along the edge above
   float soft=max(1.-hard,.0)*smoothstep(.30,.62,face.y+.25*(vn(q*1.1)-.5)),ledge=hard*smoothstep(.62,.8,face.y+.2*(vn(q*1.3)-.5));
   float stony=smoothstep(.60,.70,vn(vAt.xz*2.3+vAt.y)),turf=smoothstep(.36,.60,fbm(vAt.xz*.55+vAt.y*.2));
   vec3 earth=mix(vec3(.60,.475,.315),vec3(.80,.69,.52),stony*.8)*(.78+.44*vn(vAt.xz*4.1))*(.8+.8*g);
   earth=mix(earth,mix(vec3(.24,.235,.095),vec3(.42,.36,.19),vn(vAt.xz*1.3+5.))*(.75+.5*vn(vAt.xz*6.3)),turf*.85);
   rock=mix(rock,earth,max(soft*.9,ledge*.75));
  #else
   float s0=vn(vAt.xz*.9+vAt.y*.6),wall=1.-smoothstep(.35,.75,face.y);
   rock*=(.72+.5*big)*(.86+.28*vn(vAt.xy*2.6+vAt.z*1.9));
   rock*=1.-.34*wall*smoothstep(.50,.78,vn(vec2((vAt.x+vAt.z)*1.7,vAt.y*.22))); // dark where water runs down
   rock=mix(rock,rock*vec3(1.10,.88,.66),smoothstep(.55,.85,vn(vAt.zy*.5+13.))*.55); // rust
   rock*=1.-.5*smoothstep(.64,.80,fbm(vAt.xz*2.1+vAt.y*1.7+7.))*(.4+.6*close); // black lichen
   // joints: a crack or two runs through the big ones
   float crack=min(abs(vn(vAt.xz*.23+vAt.y*.06)-.5),1.4*abs(vn(vec2(vAt.y*.42,(vAt.x+vAt.z)*.05)+21.)-.5));rock*=1.-.62*smoothstep(.014,.002,crack-.004*s0)*exp(-far*.012);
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
   vec2 d=vec2(dFdx(relief_),dFdy(relief_))*.05*exp(-far*.05);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);
   vec3 grad=sign(det)*(d.x*r1+d.y*r2);if(abs(det)>1e-9)normal=normalize(abs(det)*normal-grad);}`)
  if(cut)s.fragmentShader='#define CUT\n'+s.fragmentShader}
 m.customProgramCacheKey=()=>'atlantic granite'+cut
 return m}
const hewn=granite(true),worn=granite(false)

// ---------------------------------------------------------------- the faces of the cuttings
{
 const DENSE=CITY.small?1.4:.62,PIECE=60,PLAIN=CITY.small?110:210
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
 let pushed=(s,h,t,c)=>out(s,h,c)*(1-c.flat)*smooth(1,4,c.high)*smooth(0,.14,t)*(1-.5*smooth(.8,1,t))
 // how much higher the face is there than its even slope, `d` metres from the middle of the road
 road.face=(s,d)=>{let c=shapeAt(s);if(!c||d<c.foot||d>c.crest)return 0;let t=(d-c.foot)/(c.crest-c.foot),up=c.high-c.rubble,l=c.crest-c.foot;return pushed(s,mix(c.rubble,c.high,t),t,c)*hypot(up,l)/l}
 let TAN=[.50,.355,.205],PALE=[.60,.475,.325],ORANGE=[.56,.265,.12],CREAM=[.735,.64,.485],EARTH=[.44,.31,.17],GRASS=[.30,.25,.12]
 CUTS.forEach(cut=>{
  let s0=cut[0][0],s1=cut.at(-1)[0],n=Math.max(1,Math.round((s1-s0)/PIECE))
  for(let part=0;part<n;part++){
   let from=mix(s0,s1,part/n),to=mix(s0,s1,(part+1)/n),cols=4*Math.ceil((to-from)/(shapeAt((from+to)/2).flat>.5?2:DENSE)/4),ROWS=CITY.small?[2,3,8,2]:[2,4,17,3],rows=ROWS.reduce((a,b)=>a+b)
   let P=new Float32Array((cols+3)*(rows+1)*3),C=new Float32Array(P.length),L=new Float32Array(P.length),N=[],index=[],w=rows+1
   for(let i=-1;i<=cols+1;i++){ // one column more on both sides, so that the light passes over the seam between two pieces
    let s=clamp(from+(to-from)*i/cols,s0,s1-.01),c=shapeAt(s),y0=levelAt(s),[x,z,u,v]=at(s),back=backAt(s),r=0
    let slope=[-(c.high-c.rubble),c.crest-c.foot],l=hypot(...slope);slope=[slope[0]/l,slope[1]/l] // straight out from the face: across and up
    let tall=smooth(1,4,c.high)
    let set=(d,y,push,colour,loose)=>{let o=(i+1)*w+r++;d+=slope[0]*push;y+=slope[1]*push;P[o*3]=x-u*d;P[o*3+1]=y0+y;P[o*3+2]=z-v*d;C.set(colour,o*3);L[o*3]=s;L[o*3+1]=y;L[o*3+2]=loose}
    let blend=(a,b,t)=>a.map((q,k)=>mix(q,b[k],t)),stone=(h,t)=>{let k=noise(s*1.3,h*2.2,7);let q=blend(blend(TAN,PALE,smooth(.35,.8,k)*(.4+.6*c.rock)),ORANGE,clamp(c.orange*(.55+.9*noise(s+90,h,6))+.5*smooth(.72,1,t)*(1+Math.min(0,c.orange))-.15,0,1));if(c.orange<0)q=blend(q,CREAM,clamp(-c.orange*(.55+.8*noise(s+50,h,5)),0,1));return q.map(v=>v*(.86+.28*noise(s,h*3,2.1)))}
    for(let k=0;k<ROWS[0];k++){let d=mix(start(c)+.001,c.edge+1.3,k/ROWS[0]);set(d,profile(c,d,back)-(k?0:.02),0,blend(GRASS,EARTH,.35+.4*noise(s,k,3)),1)}
    for(let k=0;k<ROWS[1];k++){let t=k/ROWS[1],d=mix(c.edge+1.3,c.foot,t);set(d,profile(c,d,back)+(noise(s,d*2,1.7)-.5)*.5*t*tall*(1-Math.max(c.flat,c.wall)),0,blend(GRASS,EARTH,.3+.6*noise(s,d,2.6)),1)}
    for(let k=0;k<ROWS[2];k++){let t=k/ROWS[2],d=mix(c.foot,c.crest,t),h=mix(c.rubble,c.high,t);set(d,h,pushed(s,h,t,c),blend(EARTH,stone(h,t),smooth(-.08,.12,t)).map(v=>v*(1-dark_)),1-c.rock*smooth(1.02,.8,t))}
    let own=d=>townGnd(x-u*d,z-v*d)-y0
    for(let k=0;k<ROWS[3];k++){let d=c.crest+k*.9;set(d,profile(c,d,back,own(d))+(k===ROWS[3]-1?-.12:.04)+(noise(s,d*3,2)-.5)*.3*(k<2),0,blend(EARTH,GRASS,k*.4),1)}
    {let d=c.crest+ROWS[3]*.9+.6;set(d,profile(c,d,back,own(d))-.7,0,GRASS,1)}}
   for(let i=0;i<cols+2;i++)for(let k=0;k<rows;k++){let a=i*w+k,b=a+w;if((k+i)%2)index.push(a,b,a+1,b,b+1,a+1);else index.push(a,b+1,a+1,a,b,b+1)}
   let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(index);g.computeVertexNormals()
   index=index.slice(rows*6,-rows*6) // the columns outside were only there for the light
   // further off a plainer shape, with every fourth column and row
   let near_=index.length,mid=ROWS[0]+ROWS[1],row=[0,ROWS[0]];for(let k=mid;k<mid+ROWS[2]-1;k+=4)row.push(k);row.push(mid+ROWS[2],rows)
   for(let i=1;i<=cols;i+=4)for(let k=1;k<row.length;k++){let a=i*w,b=a+4*w,l=row[k-1],h=row[k];index.push(a+l,b+l,a+h,b+l,b+h,a+h)}
   g.setIndex(index)
   g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('spot',new T.BufferAttribute(L,3));g.computeBoundingSphere()
   let far=index.length-near_,ball=g.boundingSphere,o=scene(new T.Mesh(g,hewn),1400,false) // it throws no shadow: that would only fall on itself, in specks
   o.onBeforeRender=(r,s,eye)=>{let close=eye.position.distanceTo(ball.center)-ball.radius<PLAIN;g.setDrawRange(close?0:near_,close?near_:far)}}})
 // The ground above, up to where the slope of the land is reached again. It is drawn like the land round it.
 let black=new T.DataTexture(new Uint8Array(4),1,1);black.needsUpdate=true
 let veld=groundMaterial(GROUND[8],'top',{townMap:{value:black},townBox:{value:new T.Vector3(0,0,1e6)}}),k8=GROUND[8].k
 CUTS.forEach(cut=>{
  let s0=cut[0][0],s1=cut.at(-1)[0],n=Math.max(1,Math.round((s1-s0)/120))
  for(let part=0;part<n;part++){
   let from=mix(s0,s1,part/n),to=mix(s0,s1,(part+1)/n),cols=Math.round((to-from)/3),rows=8,p=[],uv=[],index=[]
   for(let i=0;i<=cols;i++){let s=clamp(mix(from,to,i/cols),s0,s1-.01),c=shapeAt(s),y0=levelAt(s),back=backAt(s)
    for(let k=0;k<=rows;k++){let d=k?mix(c.crest+Math.max(1.3,c.ledge),CAP,((k-1)/(rows-1))**1.2):c.crest+1.2,[x,z]=at(s,-d);p.push(x,y0+profile(c,d,back,townGnd(x,z)-y0)+.03,z);uv.push(x/k8,z/k8)}}
   for(let i=0;i<cols;i++)for(let k=0;k<rows;k++){let a=i*(rows+1)+k,b=a+rows+1;index.push(a,b,a+1,b,b+1,a+1)}
   let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
   scene(new T.Mesh(g,veld),2500)}})
}
Object.assign(road,{cutting:shapeAt,level:levelAt,stone:(x,z,more=0)=>lain.get(Math.floor(x/8)*8192+Math.floor(z/8))?.some(([a,b,r])=>hypot(a-x,b-z)<r+more)||false})
// ---------------------------------------------------------------- boulders
// Core stones of granite: what the weather leaves of a block between its joints. A few flat faces, every edge worn round.
// The size is 1 from the middle outwards. edge: 4 is almost a ball, 10 a block.
function core(seed,detail,edge){
 let r=k=>pseudo(seed*7.31+k),faces=[],waves=[]
 for(let i=0;i<9;i++){
  let n=i<6?[0,1,2].map(k=>(k===i>>1?1-2*(i&1):0)+(r(i*3+k)-.5)*(i===2?.3:.5)):[r(i*3)-.5,(r(i*3+1)-.3)*.9,r(i*3+2)-.5],l=Math.hypot(...n)
  faces.push([...n.map(v=>v/l),i===2?.78+.1*r(42):i<6?.86+.2*r(40+i):.96+.2*r(40+i)])}
 for(let i=0;i<8;i++)waves.push([...[0,1,2].map(k=>(r(60+i*4+k)-.5)*(i<3?6:15)),r(63+i*4)*6.28,i<3?.05:.013])
 let out=(x,y,z)=>{let l=Math.hypot(x,y,z),q=0,w=1;x/=l;y/=l;z/=l;for(let [a,b,c,d] of faces){let k=(x*a+y*b+z*c)/d;if(k>0)q+=k**edge}for(let [a,b,c,p,h] of waves)w+=h*Math.sin(x*a+y*b+z*c+p);q=q**(-1/edge)*w;return [x*q,y*q,z*q]}
 let from=new T.IcosahedronGeometry(1,detail).attributes.position,seen=new Map,p=[],n=[],index=[]
 for(let i=0;i<from.count;i++){
  let d=[from.getX(i),from.getY(i),from.getZ(i)],key=d.map(v=>Math.round(v*4096)).join()
  if(!seen.has(key)){
   seen.set(key,p.length/3);let e=.02,a=Math.abs(d[1])<.9?[d[2],0,-d[0]]:[1,0,0],b=[d[1]*a[2]-d[2]*a[1],d[2]*a[0]-d[0]*a[2],d[0]*a[1]-d[1]*a[0]]
   let [A,B,C_,D]=[[a,e],[a,-e],[b,e],[b,-e]].map(([t,k])=>out(d[0]+t[0]*k,d[1]+t[1]*k,d[2]+t[2]*k)),u=A.map((v,k)=>v-B[k]),v=C_.map((v,k)=>v-D[k])
   let m=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...m)*(m[0]*d[0]+m[1]*d[1]+m[2]*d[2]<0?-1:1);p.push(...out(...d));n.push(...m.map(v=>v/l))}
  index.push(seen.get(key))}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(index);return g}
// Three sizes: boulders to stand beside, blocks on the slope and at the water, and stones. The first two have a plainer shape
// of the same form for where nobody is near
const STONES={big:[[1.3,5],[4.1,7],[2.2,5],[12.9,7],[9.4,5.5]],mid:[[3.3,6],[5.2,8],[7.9,5]],small:[[8.8,6],[2.9,8]]},FINE=CITY.small?{big:4,mid:2,small:1}:{big:7,mid:3,small:1},PLAIN={big:2,mid:1}
const cut=(size,detail)=>STONES[size].map(([k,e])=>core(k,detail,e)),fine={},plain={};for(let size in FINE)fine[size]=cut(size,FINE[size]);for(let size in PLAIN)plain[size]=cut(size,PLAIN[size])
const heap=new Map,SEEN={big:1500,mid:1100,small:420},NEAR_=70,lain=new Map;let stones=0
// long and wide in metres, high above the ground around it. A third of the stone is in the ground.
function lay(x,z,long,wide,high,turn,{size=high>1.9?'big':high>.8?'mid':'small',tone=1,lean=.22,paint=null}={}){
 if(long>1.6)for(let R=long/2,i=Math.floor((x-R)/8);i<=(x+R)/8;i++)for(let j=Math.floor((z-R)/8);j<=(z+R)/8;j++){let q=i*8192+j;if(!lain.has(q))lain.set(q,[]);lain.get(q).push([x,z,(long+wide)/4])}
 let k=++stones,c=cos(turn),s=sin(turn),foot=1e9,sum=0
 for(let [a,b] of [[.36,0],[-.36,0],[0,.36],[0,-.36]]){let y=Math.max(gnd(x+c*a*long+s*b*wide,z-s*a*long+c*b*wide),SEA-1.4);foot=Math.min(foot,y);sum+=y/4}
 let top=sum+high,low=Math.min(foot-.12*high,sum-.42*high),id=Math.floor(x/PART)+','+Math.floor(z/PART),n=Math.floor(pseudo(k+.77)*STONES[size].length),key=size+n+','+id
 dummy.position.set(x,(top+low)/2,z);dummy.rotation.set((pseudo(k+.3)-.5)*lean,turn,(pseudo(k+.6)-.5)*lean,'YXZ');dummy.scale.set(long/1.9,(top-low)/1.9,wide/1.9);dummy.updateMatrix()
 if(!heap.has(key))heap.set(key,{size,n,list:[]})
 let grey=pseudo(k+.2);heap.get(key).list.push([dummy.matrix.clone(),paint?new T.Color(...paint):new T.Color(mix(.60,.55,grey),mix(.50,.505,grey),mix(.375,.445,grey)).multiplyScalar(tone*(.84+.3*pseudo(k+.9)))])
 dummy.scale.set(1,1,1);dummy.rotation.set(0,0,0,'XYZ')
 if(high>.5&&inside(x,z,perimeter)){let e=Math.max(0,long-wide)*.42;solid(x+e*c,z-e*s,x-e*c,z+e*s,wide*.4,false,high>2.5,foot-1,top)}}
// Those that can be told apart in the aerial picture and from the road: [metres along, across, long, wide, high, turned by
// so many degrees from the line of the road]. What is not given is made up.
const BOULDERS=[
 [3778,-24,5],[3791,-24,6],[3797,-19,2.4],[3789,-38,4],[3784,-54,3.6],[3787,-57,3],[3973,-46,3.6],[4000,-57,4],
 [4129,-39,9,6,4.2],[4138,-38,5,4,2.6],[4129,-48,4],[4124,-17,2.3],[4127,-18.6,1.5],[4131,-17,2],[4155,-13.6,1.7],[4155,-17,2.4],[4110,-49,3],[4130,-55,3.6],[4168,-24,2.2],[4183,-29,2.8],
 [4309,-23,7,5,3.4],[4297,-25,5,4,2.6],[4295,-34,5],[4306,-30,4],[4324,-24,5.5,3.4,1.4],[4327,-20,3.4],[4305,-51,6,5,3.2],[4255,-30,4,3.4,2],[4343,-19,2.8],[4352,-23,3.4],
 [4433,-17,2.6],[4461,-26,3.4],[4464,-29,2.8],[4474,-28,3],[4505,-30,3.6],[4525,-41,10,7,4.6],[4520,-49,8.5,7,5],[4531,-46,4.5],[4538,-22,3],
 [4614,11.3,6.4,3.4,1.15,4],[4622,16,2.6],
 [560,9.2,1.7,1.2,.8],[2730,14.2,6.4,5,3.3],[2590,-35,9,8,6.4],[2573,-44,6.4,5,4],[2583,-53,7,6,4.8],[2604,-46,5.4,4.6,3.6],[2613,-58,6.6,5,4],[2627,-40,4.8,4,3],[2598,-66,7,6,5],[2636,-62,5,4,3.2],
 [2930,36,9,7,5],[2943,43,8,6,4.4],[3603,-13.4,4.6,3.6,2.5],[5418,-9.4,1.9,1.5,1],[5426,11.4,2.2,1.7,1.1]]
// heaps of them: [metres along, across, how far they spread, how many, from this long to that]
const HEAPS=[[4469,-66,9,7,2,6],[4463,-79,8,6,2,5],[4128,-44,11,7,1,3],[4300,-28,9,6,1,2.6],[4318,-38,12,5,1,3],[4522,-45,9,7,1.2,3.4],[4175,-20,16,12,.5,1.4],[4115,-22,14,12,.5,1.3],[4215,-28,14,7,.6,1.6],[4350,-32,16,8,.7,2.2],[3790,-30,14,8,.8,2],[4712,52,10,8,3,9],[4752,49,12,9,2.4,8],[4784,55,9,6,3,8],[4590,34,14,6,.8,2.4],[4500,-38,16,7,.7,2],[4650,-30,12,5,.8,2],
 [1700,25,10,8,2,5.4],[1730,27,12,9,2,5],[1766,28,11,8,2,5],[2306,40,18,12,3,8],[2338,46,14,9,2.6,7],
 // on the slope above the walls of flat stones
 [3560,-90,40,12,1,3.4],[3622,-140,60,18,1,4],[3690,-110,50,16,1,4],[3742,-190,60,14,1,4],[3600,-215,50,12,1.4,4]]
// Little Lion's Head is strewn with big round ones, weathered to grey
const HILL=[[6740,62,40,22,1.6,5],[6800,82,45,26,1.8,6.5],[6862,92,46,28,2,7.5],[6922,104,50,32,2,8],[6984,112,50,32,2,8],[7034,92,40,20,1.8,6.5],[6900,52,30,10,1.4,3.6],[6990,62,30,10,1.4,3.4],[6850,140,60,20,2.2,8],[6960,160,60,20,2.2,8]]
// The rocks off the shore that the map has: x, z, how far they reach, how many blocks, from how long to how long
const ISLETS=[[-3516,7884,15,12,4,12],[-3218,7784,17,14,4,12],[-3626,7743,28,24,5,14],[-3688,7702,9,6,3,9],[-3746,7739,11,7,3,9],[-3728,7736,7,4,3,8],[-4031,8019,7,5,3,8],[-3965,7966,7,5,3,8],[-3618,8107,8,5,3,8]]
const clear=(x,z,r)=>roadAt(x,z)[0]>r+.8&&!houseAt(x,z)
for(let [s,o,long,wide=long*(.68+.24*pseudo(s)),high=Math.min(long,wide)*(.42+.24*pseudo(s+.4)),turn=pseudo(s+.8)*180] of BOULDERS){let [x,z]=at(s,o);lay(x,z,long,wide,high,PI/2+heading(s)+turn*PI/180)}
HEAPS.forEach(([s,o,r,n,a,b],q)=>{for(let k=0;k<n;k++){let i=q*31+k,far=r*pseudo(i+.1)**.7,w=pseudo(i+.2)*6.28,[x,z]=at(s+far*cos(w),o+far*sin(w)),long=a+(b-a)*pseudo(i+.3)**1.8,wide=long*(.62+.3*pseudo(i+.4));if(clear(x,z,long*.5))lay(x,z,long,wide,wide*(.4+.35*pseudo(i+.5)),pseudo(i+.6)*3.1)}})
HILL.forEach(([s,o,r,n,a,b],q)=>{for(let k=0;k<n;k++){let i=2100+q*41+k,far=r*pseudo(i+.1)**.7,w=pseudo(i+.2)*6.28,[x,z]=at(s+far*cos(w),o+far*sin(w)),long=a+(b-a)*pseudo(i+.3)**1.4,wide=long*(.72+.26*pseudo(i+.4)),grey=.40+.12*pseudo(i+.7);if(clear(x,z,long*.5))lay(x,z,long,wide,wide*(.62+.34*pseudo(i+.5)),pseudo(i+.6)*3.1,{lean:.4,paint:[grey,grey*.97,grey*.90]})}})
ISLETS.forEach(([X,Z,r,n,a,b],q)=>{for(let k=0;k<n;k++){let i=900+q*37+k,far=r*pseudo(i+.1)**.6,w=pseudo(i+.2)*6.28,long=a+(b-a)*(1-far/r*.6)*(.5+.5*pseudo(i+.3)),wide=long*(.62+.3*pseudo(i+.4));lay(X+far*cos(w),Z+far*sin(w),long,wide,1.2+wide*(.3+.3*pseudo(i+.5))*(1-.5*far/r),pseudo(i+.6)*3.1,{size:'big'})}})
// a row of stones painted white behind the low kerb at Bakoven
for(let s=602;s<700;s+=4.1){let [x,z]=at(s+.5*pseudo(s),8.7+.3*pseudo(s+1));lay(x,z,.62,.5,.34,pseudo(s+2)*3,{size:'small',paint:[.92,.9,.84]})}
// the row of stones that keeps cars on the lay-by
for(let [s0,s1,far,widen,side,,row] of road.laybys)if(row)for(let s=s0+widen*.55,k=0;s<s1-widen*.45;k++){let edge=edgeOf(s,side),o=side*(mix(edge,far,Math.min(smooth(0,widen,s-s0),smooth(0,widen,s1-s)))+.35+.5*pseudo(k+s0)),l=.95+.75*pseudo(k*3+s0),[x,z]=at(s,o);lay(x,z,l,l*.8,l*(.5+.25*pseudo(k+.4)),pseudo(k+.7)*3.1,{size:'mid',tone:1.04});s+=l+1.1+1.5*pseudo(k*7+s0)}

// ---------------------------------------------------------------- rock at the water
// Sand instead of rock: Llandudno Beach, Oudekraal and Cozy Beach, boxes round their outlines on the map.
const SAND=[[-4125,10098,-4005,10335],[-3300,7895,-3215,7935],[-2192,7300,-2130,7355]]
const sandy=(x,z)=>SAND.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d)
const STEP=CITY.small?9:6.5
for(let X=WITHIN[0];X<WITHIN[2];X+=52)for(let Z=WITHIN[1];Z<WITHIN[3];Z+=52){
 let low=1e9,high=-1e9;for(let a=0;a<=52;a+=13)for(let b=0;b<=52;b+=13){let y=gnd(X+a,Z+b);low=Math.min(low,y);high=Math.max(high,y)}
 if(low>SEA+4||high<SEA-1.4)continue
 for(let a=0;a<52;a+=STEP)for(let b=0;b<52;b+=STEP){
  let x=X+a+STEP*(hash(X+a,Z+b)-.5),z=Z+b+STEP*(hash(Z+b,X+a)-.5),y=gnd(x,z)
  // big blocks lie together, on the points between the coves
  let much=noise(x,z,38);if(y<SEA-1.4||y>SEA+4.2||sandy(x,z)||hash(x+3,z)>1.9*much-.28)continue
  let big=pseudo(x*.37+z)**1.8*smooth(.3,.75,much),wide=1.3+6.4*big,long=wide*(1.1+.6*hash(z,x));if(roadAt(x,z)[0]<long*.6+1.5)continue
  lay(x,z,long,wide,wide*(.32+.34*hash(x,z+4)),hash(x,z)*3.1,{lean:.35})}}
// The plainer shape is also the one that people on foot bump into and climb. They step over the small stones.
// pile() makes the stones that were laid since the last time. city/karbonkelberg.js lays more of them, on the coast further south
function pile(){for(let {size,n,list} of heap.values()){
 let group=(shape,from,to)=>{let o=new T.InstancedMesh(shape,worn,list.length);list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)});o.computeBoundingSphere();o.userData.range=[from,to];return scene(o,to)}
 if(plain[size]){group(fine[size][n],0,NEAR_);group(plain[size][n],NEAR_,SEEN[size]).userData.solid=true}else group(fine[size][n],0,SEEN[size])}
 heap.clear()}
pile()

// Trees and bushes that the map has on the face of a cutting, or right at its edge, are left out, and so are all beside the
// kilometre from Oudekraal: what grows there is in the table BUSHES of city/fynbos.js
CITY.local.push((area,i,j,data)=>{if(['victoria','llandudno','houtbay'].includes(area)&&data.trees)data.trees=data.trees.filter(([x,z,,h=5,w=4])=>{
 let n=near(x,z);if(!n||!road.mine(n[0]))return true
 let [s,o]=n,far=Math.abs(o);if(s>3940&&s<4968&&o>-14&&o<30)return false
 if(far-road.reach(s,o<0?1:2)<(h>10?1.5:1.2+w*.45))return false // it would hang over the kerb
 let c=o<0&&shapeAt(s);return !c||far>c.crest+2.5||far<c.edge})})
CITY.atlantic={get stones(){return stones},lay,pile} // stones: how many there are, for a look from the console
}
