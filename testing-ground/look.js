'use strict'
// ---------------------------------------------------------------- the effects
// Every effect has a switch in ON, 0 or 1. Those inside a material are uniforms, so a switch works at once and nothing is
// compiled again, and the work behind it is skipped when it is off. Those with a pass of their own leave the pass out.
const SHADOW_DEEP=120,T=THREE,uni=v=>({value:v})
const EFFECTS=['noise','normal','rough','ao','shadow','sss','mirror','caustic','rim','fog','bloom','aces']
const ON=Object.fromEntries(EFFECTS.map(k=>[k,uni(1)]))
// What more than one shader reads. Sizes are metres
const POOL={x:[8.4,15],z:[-6,5],deep:1.55,room:2},WIDE=27 // WIDE: half of what the shadow map covers
const poolSize=new T.Vector2(POOL.x[1]-POOL.x[0]+2*POOL.room,POOL.z[1]-POOL.z[0]+2*POOL.room)
const COMMON={time:uni(0),sunWay:uni(new T.Vector3(0,1,0)),sunLight:uni(new T.Color()),skyTop:uni(new T.Color()),skyLow:uni(new T.Color()),glow:uni(new T.Color()),night:uni(0),
 stains:uni(null),mirror:uni(null),mirrorAt:uni(new T.Matrix4()),caustics:uni(null),
 noiseOn:ON.noise,normalOn:ON.normal,roughOn:ON.rough,softOn:ON.shadow,sssOn:ON.sss,mirrorOn:ON.mirror,causticOn:ON.caustic,rimOn:ON.rim}

const SKY=`uniform vec3 sunWay,skyTop,skyLow,glow;uniform float night;
vec3 sky9(vec3 d){float up=max(d.y,0.),s=max(dot(d,sunWay),0.);
 vec3 c=mix(skyLow,skyTop,1.-exp(-up*3.6));return c+glow*(.55*pow(s,6.)*(1.-.6*up)+.8*pow(s,60.));}
`
// The water: height and the two slopes, a sum of small waves. The surface, the light on the floor and the look through it share it.
const WAVE=`vec3 wave9(vec2 p,float t){p+=.16*sin(p.yx*1.3+vec2(t*.31,t*.23));vec3 w=vec3(0.);
 for(int i=0;i<8;i++){float f=float(i),a=f*2.4+.4,k=2.6+f*1.45,A=.0125/(1.+f*.55),h=dot(vec2(cos(a),sin(a)),p)*k+t*sqrt(k)*1.5+f*1.7;w+=A*vec3(sin(h),k*cos(h)*cos(a),k*cos(h)*sin(a));}
 return w;}
`
const DOTS='float ign9(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}\n'

// ---------------------------------------------------------------- soft directional shadows
// The further a thing is from its shadow, the wider the edge. First a few looks for what stands in the light and how far off it
// is, then as many more over an edge of that width. Nothing in the way, which is most of the picture, stops after the first look.
T.ShaderChunk.shadowmap_pars_fragment=T.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow(',`uniform float softOn;
 ${DOTS}
 float softSun9(sampler2D map,vec2 size,float bias,vec4 at){
  vec3 c=at.xyz/at.w;c.z+=bias;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;
  float turn=ign9(gl_FragCoord.xy)*6.283,seen=0.,deep=0.;const float R=.42/${(2*WIDE).toFixed(1)};
  for(int i=0;i<10;i++){float a=turn+float(i)*2.39996;vec2 o=(float(i)+.2)/10.*R*vec2(cos(a),sin(a));float d=unpackRGBAToDepth(texture2D(map,c.xy+o));if(d<c.z-length(o)*.35){seen++;deep+=d;}}
  if(seen<.5)return 1.;
  float wide=clamp((c.z-deep/seen)*${SHADOW_DEEP}.*.045/${(2*WIDE).toFixed(1)},1.5/size.x,R),lit=0.;
  for(int i=0;i<20;i++){float a=turn+float(i)*2.39996;vec2 o=sqrt((float(i)+.5)/20.)*wide*vec2(cos(a),sin(a));lit+=step(c.z-length(o)*.35,unpackRGBAToDepth(texture2D(map,c.xy+o)));}
  return lit/20.;}
 float getShadow(`).replace(/(float getShadow\([^)]*\) \{)/,'$1\n if(softOn>.5)return softSun9(shadowMap,shadowMapSize,shadowBias,shadowCoord);')

// ---------------------------------------------------------------- pictures drawn by the graphics card, once
const stage=new T.Scene,flat=new T.OrthographicCamera(-1,1,1,-1,0,1),sheet=new T.Mesh(new T.PlaneGeometry(2,2));sheet.frustumCulled=false;stage.add(sheet)
const FULL='varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}'
const filter=(uniforms,fragmentShader,more)=>new T.ShaderMaterial({uniforms,vertexShader:FULL,fragmentShader,depthTest:false,depthWrite:false,...more})
const NOISE=`float h9(vec2 p,float n){p=mod(p,n);vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n9(vec2 u,float n){vec2 p=u*n,i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h9(i,n),h9(i+vec2(1.,0.),n),f.x),mix(h9(i+vec2(0.,1.),n),h9(i+1.,n),f.x),f.y);}
float cloud9(vec2 u,float n){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n9(u+float(i)*.137,n);n*=2.;a*=.5;}return s*1.016;}
// rows of blocks: how far in from the joint, and a number for each block
vec2 blocks9(vec2 u,vec2 n,float joint,vec2 size){vec2 p=u*n;float row=floor(p.y);p.x+=.5*mod(row,2.);vec2 i=vec2(mod(floor(p.x),n.x),row),f=fract(p),d=min(f,1.-f)*size/n;return vec2(smoothstep(joint*.5,joint*1.6,min(d.x,d.y)),h9(i+3.,64.));}
`
// Each kind gives a height in metres, how rough it is and how much of its colour shows (0 the joints, 1 all of it)
const KINDS={
 tar:{size:[2,2],f:'float s=n9(u,170.),b=n9(u+.3,85.);return vec3(.0032*s+.0028*b,.93-.2*s*b,.62+.38*s*b+.1*n9(u,40.));'},
 paving:{size:[2,2],f:'vec2 b=blocks9(u,vec2(10.,20.),.006,S);float s=n9(u,130.);return vec3(.0045*b.x+.0011*s+.002*b.y,mix(.97,.62+.22*b.y+.1*s,b.x),b.x*(.68+.32*b.y));'},
 plaster:{size:[3,3],f:'float c=cloud9(u,9.),s=cloud9(u+.4,60.);return vec3(.011*c+.0045*s,.74+.22*s,.9+.1*c);'},
 brick:{size:[1.84,1.72],f:'vec2 b=blocks9(u,vec2(8.,20.),.009,S);float s=cloud9(u,50.);return vec3(.008*b.x+.0035*s+.002*b.y,mix(.98,.66+.2*b.y+.1*s,b.x),b.x*(.55+.45*b.y));'},
 tiles:{size:[1.5,1.5],f:'vec2 p=fract(u*10.),d=min(p,1.-p)*.15;float b=smoothstep(.002,.007,min(d.x,d.y)),k=h9(floor(u*10.),10.);return vec3(.003*b,mix(.9,.12+.16*k,b),b*(.8+.2*k));'}}
const grains={}
function bake(renderer){
 let draw=(size,f,uniforms={})=>{let t=new T.WebGLRenderTarget(size,size,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:8});sheet.material=filter(uniforms,'varying vec2 at;'+NOISE+f);renderer.setRenderTarget(t);renderer.render(stage,flat);renderer.setRenderTarget(null);sheet.material.dispose();return t.texture}
 // patches and stains in four sizes, for everything that has no picture of its own
 COMMON.stains.value=draw(512,'void main(){gl_FragColor=vec4(cloud9(at,4.),cloud9(at+.31,8.),cloud9(at+.57,16.),n9(at+.2,48.));}')
 for(let k in KINDS){let {size,f}=KINDS[k];grains[k]={map:draw(1024,`const vec2 S=vec2(${size.map(s=>s.toFixed(2))});vec3 look(vec2 u){${f}}
void main(){vec3 c=look(at);float e=1./1024.;vec2 s=vec2(look(at+vec2(e,0.)).x-c.x,look(at+vec2(0.,e)).x-c.x)/(S*e);gl_FragColor=vec4(clamp(.5-.5*s,0.,1.),c.y,min(c.z,1.));}`),size}}}

// ---------------------------------------------------------------- materials
// dress() gives a material the effects that suit it, and no others:
//   grain   one of KINDS: joints and small bumps in the light, and where it is smooth or rough
//   stain   how strongly patches and dirt change its colour, `foot` dirt along the foot of a wall
//   puddles water lies on it. `pool` it is under water. `skin`, `leaf`, `rim` light that comes through, or round the edge
function dress(m,o={}){
 let {grain,stain=0,joint=0x55524c,foot=0,puddles,pool,skin,leaf,rim=0,bump=1}=o,g=grains[grain],mine={grain9:uni(g?.map),size9:uni(new T.Vector2(...(g?.size||[1,1]))),joint9:uni(new T.Color(joint))}
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,COMMON,mine)
  s.vertexShader='varying vec3 vWorld,vWay;\n'+(skin?'attribute vec2 shade;varying vec2 vShade;\n':'')+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 {vec4 w=vec4(transformed,1.);vec3 n=normal;
 #ifdef USE_INSTANCING
  w=instanceMatrix*w;n=mat3(instanceMatrix)*n;
 #endif
 vWorld=(modelMatrix*w).xyz;vWay=mat3(modelMatrix)*n;}${skin?'vShade=shade;':''}`)
  s.fragmentShader=`varying vec3 vWorld,vWay;uniform float time,noiseOn,normalOn,roughOn,sssOn,mirrorOn,causticOn,rimOn;uniform sampler2D grain9,stains,mirror,caustics;uniform vec2 size9;uniform vec3 joint9;uniform mat4 mirrorAt;
${skin?'varying vec2 vShade;':''}${SKY}${pool?WAVE:''}`+s.fragmentShader
  .replace('#include <map_fragment>',`#include <map_fragment>
 vec3 aw9=abs(vWay);bool up9=aw9.y>aw9.x&&aw9.y>aw9.z,side9=!up9&&aw9.x>aw9.z;vec2 at9=up9?vWorld.xz:side9?vWorld.zy:vWorld.xy;float puddle9=0.;vec4 g9=vec4(.5,.5,.8,1.);
 ${pool?`{vec3 e=cameraPosition-vWorld;vec2 p=vWorld.xz+e.xz*max(-vWorld.y,0.)/max(e.y,.05);at9+=wave9(p,time).yz*.33*max(-vWorld.y,0.)*(up9?1.:.5);}`:''}
 ${g?'g9=texture2D(grain9,at9/size9);diffuseColor.rgb=mix(joint9,diffuseColor.rgb,g9.a);':''}
 ${stain||foot?`if(noiseOn>.5){vec4 a=texture2D(stains,at9/9.7),b=texture2D(stains,at9.yx/2.9+.37);float n=a.r*.65+b.g*.35-.5;
  diffuseColor.rgb*=1.+${(stain*2.6).toFixed(3)}*n+${(stain*.7).toFixed(3)}*(b.a-.5);diffuseColor.rgb*=mix(vec3(1.),vec3(1.05,.99,.9),clamp(a.b*2.-.8,0.,1.)*${Math.min(1,stain*2).toFixed(2)});
  ${foot?`float low=smoothstep(.95,0.,vWorld.y-.14+1.5*(b.r-.5)),run=smoothstep(.52,.75,texture2D(stains,vec2(at9.x/2.3,at9.y/31.)).g)*.5;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.5,.43),${foot.toFixed(2)}*max(low,run));`:''}}`:''}
 ${puddles?`{float w=texture2D(stains,vWorld.xz/17.+vec2(.13,.41)).r*.6+texture2D(stains,vWorld.xz/6.1).g*.4,near=smoothstep(2.6,.4,length((vWorld.xz-vec2(-1.7,4.3))/vec2(1.25,1.9)));w+=.16*near+.05*smoothstep(3.,3.9,abs(vWorld.x));
  puddle9=smoothstep(.605,.64,w);float damp=smoothstep(.5,.62,w);diffuseColor.rgb*=1.-.5*damp;g9.b=mix(g9.b,.24,damp*.8);}`:''}`)
  .replace('#include <roughnessmap_fragment>',skin?'float roughnessFactor=roughOn>.5?vShade.y*(abs(vShade.y-.56)<.004?.78:1.):.85;'
   :g?'float roughnessFactor=roughOn>.5?g9.b:roughness;roughnessFactor=mix(roughnessFactor,.03,puddle9);':'#include <roughnessmap_fragment>')
  .replace('#include <normal_fragment_maps>',skin?'if(normalOn>.5){\n#include <normal_fragment_maps>\n}'
   :g?`#include <normal_fragment_maps>
 {vec2 s=normalOn>.5?(g9.xy*2.-1.)*${bump.toFixed(2)}*(1.-puddle9):vec2(0.);${puddles?'s+=puddle9*.004*sin(vWorld.xz*vec2(31.,27.)+time*vec2(2.1,2.7));':''}vec3 w=normalize(vWay)+(up9?vec3(s.x,0.,s.y):side9?vec3(0.,s.y,s.x):vec3(s,0.));normal=normalize((viewMatrix*vec4(w,0.)).xyz);}`:'#include <normal_fragment_maps>')
  .replace('#include <aomap_fragment>',skin?'reflectedLight.indirectDiffuse*=vShade.x;reflectedLight.indirectSpecular*=vShade.x*vShade.x;reflectedLight.directDiffuse*=min(vShade.x*1.6,1.);reflectedLight.directSpecular*=min(vShade.x*1.4,1.);':'')
  .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 ${pool?`{float deep=max(-vWorld.y,0.);vec3 way=-refract(-sunWay,vec3(0.,1.,0.),.75);vec2 p=vWorld.xz+way.xz/way.y*deep;
  // the sun reaches the floor in bright lines where the waves gather it, and water takes the red out of it on the way
  if(causticOn>.5&&deep>.01){vec2 u=(p-vec2(${(POOL.x[0]-POOL.room).toFixed(2)},${(POOL.z[0]-POOL.room).toFixed(2)}))/vec2(${poolSize.x.toFixed(2)},${poolSize.y.toFixed(2)});
   vec3 c=vec3(texture2D(caustics,u+vec2(.0009,0.)).r,texture2D(caustics,u).r,texture2D(caustics,u-vec2(.0009,0.)).r);reflectedLight.directDiffuse*=mix(vec3(1.),.25+1.15*c,smoothstep(0.,.5,deep));}
  float path=deep*(1./way.y+1./max(.35,normalize(cameraPosition-vWorld).y));vec3 left=exp(-path*vec3(.34,.055,.04));reflectedLight.directDiffuse*=left;reflectedLight.indirectDiffuse*=left;reflectedLight.indirectSpecular*=step(deep,.01);reflectedLight.directSpecular*=step(deep,.01);}`:''}
 ${puddles?`if(puddle9>0.&&mirrorOn>.5){vec4 q=mirrorAt*vec4(vWorld,1.);vec2 u=q.xy/q.w+(viewMatrix*vec4(0.,1.,0.,0.)-vec4(normal,0.)).xy*.25;float f=.03+.97*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),5.);
  reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,texture2D(mirror,u).rgb*f,puddle9);}`:''}
 ${skin||leaf?`#if NUM_DIR_LIGHT_SHADOWS>0
 if(sssOn>.5${skin?'&&abs(vShade.y-.56)<.004':''}){vec3 L=directionalLights[0].direction,E=normalize(vViewPosition),sun=directionalLights[0].color/3.1416;float nl=dot(normal,L);vec4 c=vDirectionalShadowCoord[0];
  ${skin?`// Light goes a little way into skin and comes out red: past the edge of the light, and right through ears and fingers. How
  // thick the flesh is there, the shadow map knows.
  float thick=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.7:.7,i==0||i==2?-.7:.7)/directionalLightShadows[0].shadowMapSize;thick+=max(c.z/c.w-unpackRGBAToDepth(texture2D(directionalShadowMap[0],c.xy/c.w+o)),0.)*${SHADOW_DEEP/4}.;}c.z-=.0035;float lit=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,0.,1.,c);
  vec3 w=vec3(.4,.18,.11),wrap=max((nl+w)/((1.+w)*(1.+w)),0.);
  reflectedLight.directDiffuse+=lit*sun*diffuseColor.rgb*(max(wrap-max(nl,0.)*.7,0.)*vec3(1.2,.8,.65)+vec3(1.,.36,.2)*.8*exp(-thick*38.)*max(-nl,0.));`
  :`// a leaf lets light through, yellower than it went in, most of all when you look towards the sun
  c.z-=.004;float lit=getShadow(directionalShadowMap[0],directionalLightShadows[0].shadowMapSize,0.,1.,c);
  reflectedLight.directDiffuse+=lit*sun*diffuseColor.rgb*vec3(1.1,1.12,.5)*(.28*max(.6-nl,0.)+1.5*pow(max(dot(E,-L),0.),3.));`}}
 #endif`:''}`)
  .replace('#include <opaque_fragment>',`${rim?`if(rimOn>.5){vec3 E=normalize(vViewPosition),L=(viewMatrix*vec4(sunWay,0.)).xyz,U=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;float e=pow(1.-clamp(dot(normalize(vNormal)*(gl_FrontFacing?1.:-1.),E),0.,1.),3.2),back=.5-.5*dot(E,L);
  outgoingLight+=e*${skin?'vShade.x*':''}${rim.toFixed(2)}*(skyTop*.5+skyLow*.35+glow*2.2*back*back)*(.35+.65*max(dot(normal,U),0.));}`:''}
 #include <opaque_fragment>`)}
 m.customProgramCacheKey=()=>JSON.stringify(o);return m}

// ---------------------------------------------------------------- the sky, the water and the light on the pool floor
const skyMaterial=(ground)=>new T.ShaderMaterial({uniforms:{...COMMON},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.999999;}',
 fragmentShader:`varying vec3 d;uniform sampler2D stains;uniform float time;${SKY}void main(){vec3 n=normalize(d),c=sky9(n);
 ${ground?'if(n.y<0.)c=mix(c,(sunWay.y*.5+.25)*skyLow*vec3(.42,.39,.34)+glow*.02,smoothstep(0.,-.08,n.y));':`
 if(n.y>.02){vec2 u=n.xz/(n.y+.12);float k=texture2D(stains,u*.045+time*.0006).r*.7+texture2D(stains,u*.17+time*.001).g*.3,m=smoothstep(.5,.78,k)*smoothstep(.02,.2,n.y);c=mix(c,skyLow*1.15+glow*(.35+1.2*pow(max(dot(n,sunWay),0.),8.)),m*.62);}
 float s=dot(n,sunWay);c+=glow*mix(26.,3.,night)*smoothstep(.99985,.99994,s);
 if(night>.5){vec2 q=n.xz/(1.+n.y)*170.,i=floor(q);float h=fract(sin(dot(i,vec2(12.99,78.23)))*43758.5);c+=step(.988,h)*smoothstep(.3,.05,length(fract(q)-.5))*smoothstep(.02,.3,n.y)*(h-.988)*60.;}`}
 gl_FragColor=vec4(c,1.);}`})
const waterMaterial=()=>new T.ShaderMaterial({uniforms:{...COMMON},transparent:true,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
 vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
 fragmentShader:`varying vec3 w;uniform float time,mirrorOn;uniform sampler2D mirror;uniform mat4 mirrorAt;uniform vec3 sunLight;${SKY}${WAVE}void main(){
 vec3 e=cameraPosition-w;float far=length(e);e/=far;vec2 s=wave9(w.xz,time).yz*mix(.6,.25,smoothstep(3.,20.,far));vec3 n=normalize(vec3(-s.x,1.,-s.y)),r=reflect(-e,n);r.y=abs(r.y);
 float f=.02+.98*pow(1.-max(dot(n,e),0.),5.);vec3 c=sky9(r);if(mirrorOn>.5){vec4 q=mirrorAt*vec4(w,1.);c=texture2D(mirror,q.xy/q.w-(viewMatrix*vec4(s.x,0.,s.y,0.)).xy*vec2(.4,.55)).rgb;}
 vec3 g=sunLight*5.*pow(max(dot(r,sunWay),0.),3500.);gl_FragColor=vec4(c*f+g+skyLow*vec3(.0,.012,.016),f);}`})
// A net of small squares, moved the way the waves bend the light. Where squares are squeezed together it gets brighter.
const causticNet=new T.Mesh(new T.PlaneGeometry(1,1,190,274),new T.ShaderMaterial({uniforms:{time:COMMON.time},blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,depthTest:false,depthWrite:false,side:T.DoubleSide,
 vertexShader:`uniform float time;varying vec2 a,b;${WAVE}void main(){vec2 size=vec2(${poolSize.x.toFixed(2)},${poolSize.y.toFixed(2)});a=(position.xy+.5)*size;vec2 p=a+vec2(${(POOL.x[0]-POOL.room).toFixed(2)},${(POOL.z[0]-POOL.room).toFixed(2)});b=a+wave9(p,time).yz*1.35;gl_Position=vec4(b/size*2.-1.,0.,1.);}`,
 fragmentShader:'varying vec2 a,b;void main(){vec2 p=dFdx(a),q=dFdy(a),r=dFdx(b),s=dFdy(b);float k=abs(p.x*q.y-p.y*q.x)/max(abs(r.x*s.y-r.y*s.x),1e-9);gl_FragColor=vec4(min(k,7.));}'}))
causticNet.frustumCulled=false;const causticStage=new T.Scene;causticStage.add(causticNet)

// ---------------------------------------------------------------- the picture, step by step
// mirror and caustics, then the scene in high range with its depth, then contact shade, fog, bloom and the film curve.
function makePicture(renderer,scene,eye,sun){
 const half=(o={})=>new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType,depthBuffer:false,...o})
 const main=half({depthBuffer:true,samples:4});main.depthTexture=new T.DepthTexture(2,2,T.UnsignedIntType)
 const shadeA=half({type:T.UnsignedByteType}),shadeB=half({type:T.UnsignedByteType}),mistA=half(),mistB=half(),glow=Array.from({length:5},()=>half()),mirror=half({depthBuffer:true,samples:4})
 const caustic=new T.WebGLRenderTarget(512,768,{type:T.HalfFloatType,depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});COMMON.mirror.value=mirror.texture;COMMON.caustics.value=caustic.texture
 const U={...COMMON,hdr:uni(main.texture),depth:uni(main.depthTexture),ao:uni(shadeB.texture),mist:uni(mistB.texture),bloom:uni(glow[0].texture),src:uni(null),texel:uni(new T.Vector2),tan:uni(new T.Vector2),near:uni(eye.near),far:uni(eye.far),
  turn:uni(eye.matrixWorld),from:uni(eye.position),shadowMap9:uni(null),shadowAt:uni(sun.shadow.matrix),thick:uni(.03),aoOn:ON.ao,fogOn:ON.fog,bloomOn:ON.bloom,acesOn:ON.aces,wipe:uni(0)}
 const HEAD=`varying vec2 at;uniform sampler2D hdr,ao,mist,bloom,src,stains,shadowMap9;uniform highp sampler2D depth;uniform vec2 texel,tan;uniform float near,far,thick,time,aoOn,fogOn,bloomOn,acesOn;uniform mat4 turn,shadowAt;uniform vec3 from;
${DOTS}// The passes at half size look at the depth exactly where four dots meet, and which of them they get is down to rounding. So the dot
// is picked here, and a place is worked out from the middle of that dot. Otherwise flat ground gets dark bars across the picture.
ivec2 dot9(vec2 u){vec2 s=vec2(textureSize(depth,0));return ivec2(clamp(floor(u*s+.25),vec2(0.),s-1.));}
float away(vec2 u){float d=texelFetch(depth,dot9(u),0).r;return near*far/(far-d*(far-near));}vec3 place(vec2 u){float z=away(u);return vec3(((vec2(dot9(u))+.5)/vec2(textureSize(depth,0))*2.-1.)*tan*z,-z);}
`
 const pass=f=>filter(U,HEAD+f)
 const shade=pass(`void main(){vec3 p=place(at);if(-p.z>90.){gl_FragColor=vec4(1.);return;}
 vec2 e=1./vec2(textureSize(depth,0));vec3 r=place(at+vec2(e.x,0.))-p,l=p-place(at-vec2(e.x,0.)),t=place(at+vec2(0.,e.y))-p,b=p-place(at-vec2(0.,e.y));if(at.x+e.x>=1.-e.x)r.z=1e9;if(at.x<2.*e.x)l.z=1e9;if(at.y+e.y>=1.-e.y)t.z=1e9;if(at.y<2.*e.y)b.z=1e9;vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
 float R=.75,turn9=ign9(gl_FragCoord.xy)*6.283,sum=0.,reach=min(R/(-p.z*tan.y)*.5,.2);
 for(int i=0;i<14;i++){float k=(float(i)+.5)/14.,a=turn9+float(i)*2.39996;vec2 o=vec2(cos(a)*tan.y/tan.x,sin(a))*k*reach;vec3 d=place(at+o)-p;float q=length(d);sum+=max(0.,dot(n,d)/(q+.001)-.12)*smoothstep(R*1.5,R*.2,q);}
 gl_FragColor=vec4(mix(pow(clamp(1.-sum/14.*1.9,.12,1.),1.7),1.,smoothstep(50.,90.,-p.z)));}`)
 // smooths over four by four dots without crossing the edge of anything
 const soft=pass(`void main(){float z=away(at),w=.001;vec4 s=texture2D(src,at)*.001;for(int i=-2;i<2;i++)for(int j=-2;j<2;j++){vec2 u=at+(vec2(float(i),float(j))+.5)*texel;float k=exp(-abs(away(u)-z)/(z*.02+.05));s+=texture2D(src,u)*k;w+=k;}gl_FragColor=s/w;}`)
 // Fog that the sun shines into. From the eye to whatever is there, a look at the shadow map at every step: lit fog glows, fog in
 // the shade of a tree does not, and that makes the shafts.
 const fog=pass(`${SKY}uniform vec3 sunLight;float unpack9(vec4 v){return dot(v,vec4(255./256.)/vec4(16777216.,65536.,256.,1.));}
void main(){vec3 v=vec3((at*2.-1.)*tan,-1.);float len=length(v),end=min(away(at)*len,70.);vec3 d=(turn*vec4(v/len,0.)).xyz,sum=vec3(0.);
 float s=dot(d,sunWay),lobe=.12+.55*pow(max(s,0.),3.)+1.5*pow(max(s,0.),18.),left=1.,step9=end/16.,go=ign9(gl_FragCoord.xy);vec3 dull=mix(skyLow,skyTop,.35)*.36;
 for(int i=0;i<16;i++){vec3 p=from+d*step9*(float(i)+go);float thin=exp(-max(p.y,0.)*.17)*thick*(.35+1.5*texture2D(stains,p.xz/31.+vec2(time*.006,p.y*.03)).r*texture2D(stains,p.zx/13.-vec2(time*.011,0.)).g*2.);
  vec4 q=shadowAt*vec4(p,1.);float lit=q.x<0.||q.x>1.||q.y<0.||q.y>1.?1.:step(q.z-.002,unpack9(texture2D(shadowMap9,q.xy)));
  float k=exp(-thin*step9);sum+=left*(1.-k)*(dull+sunLight*lobe*lit*.62);left*=k;}
 gl_FragColor=vec4(sum,left);}`)
 const bright=pass(`void main(){vec3 c=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-.5:.5,i==0||i==2?-.5:.5)*texel;vec3 q=min(texture2D(hdr,at+o).rgb,vec3(24.));float l=max(q.r,max(q.g,q.b)),k=1./(1.+l*.25);c+=q*smoothstep(1.5,3.5,l)*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`)
 const down=pass('void main(){vec3 c=texture2D(src,at).rgb*.25;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.)*texel*.75;c+=texture2D(src,at+o).rgb*.1875;}gl_FragColor=vec4(c,1.);}')
 const up=pass('void main(){vec3 c=texture2D(src,at).rgb*.25;for(int i=0;i<8;i++){float a=float(i)*.7854;c+=texture2D(src,at+vec2(cos(a),sin(a))*texel*1.4).rgb*.09375;}gl_FragColor=vec4(c,1.);}');Object.assign(up,{transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor})
 // The film curve is ACES as Stephen Hill fitted it, the same as in the game
 const last=pass(`vec3 curve(vec3 x){x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*x;vec3 a=x*(x+.0245786)-.000090537,b=x*(.983729*x+.432951)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
void main(){vec3 c=texture2D(hdr,at).rgb;
 if(aoOn>.5){float l=max(c.r,max(c.g,c.b));c*=mix(texture2D(ao,at).r,1.,.45*smoothstep(.35,1.2,l));}
 if(fogOn>.5){vec4 m=texture2D(mist,at);c=c*m.a+m.rgb;}
 if(bloomOn>.5)c+=texture2D(bloom,at).rgb*.17;
 c=acesOn>.5?curve(c*1.75):clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(max(c,vec3(.0001)),vec3(1./2.4))-.055,step(.0031308,c));
 gl_FragColor=vec4(c+(ign9(gl_FragCoord.xy)-.5)/255.,1.);}`)
 const run=(m,to,w,h,src)=>{sheet.material=m;U.src.value=src||null;U.texel.value.set(1/w,1/h);renderer.setRenderTarget(to);renderer.render(stage,flat)}
 const under=new T.PerspectiveCamera,flip=new T.Vector3,look=new T.Vector3,bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);let W=0,H=0
 return {U,main,draw(part){ // part: [from, to] of the width that goes on the screen, or nothing for all of it
  let {x:w,y:h}=renderer.getDrawingBufferSize(new T.Vector2),hw=Math.ceil(w/2),hh=Math.ceil(h/2)
  if(w!==W||h!==H){W=w;H=h;main.setSize(w,h);for(let t of [shadeA,shadeB,mistA,mistB,mirror])t.setSize(hw,hh);glow.forEach((t,i)=>t.setSize(Math.max(2,w>>i+1),Math.max(2,h>>i+1)))}
  let f=Math.tan(eye.fov*Math.PI/360);U.tan.value.set(f*eye.aspect,f);eye.updateMatrixWorld();renderer.autoClear=true
  if(ON.caustic.value){renderer.setRenderTarget(caustic);renderer.setClearColor(0,1);renderer.render(causticStage,flat)}
  if(ON.mirror.value){ // from under the ground, at half the size, with plain shadows. Layer 1 is what lies in the ground: it isn't drawn
   let soft_=ON.shadow.value;ON.shadow.value=0;under.copy(eye,false);under.position.y*=-1;look.set(0,0,-1).applyQuaternion(eye.quaternion).add(eye.position);look.y*=-1;flip.set(0,1,0).applyQuaternion(eye.quaternion);flip.y*=-1;under.up.copy(flip);under.lookAt(look);under.layers.set(0);under.updateMatrixWorld();under.projectionMatrix.copy(eye.projectionMatrix)
   COMMON.mirrorAt.value.copy(bias).multiply(under.projectionMatrix).multiply(under.matrixWorldInverse);let m=COMMON.mirror.value;COMMON.mirror.value=null;renderer.setRenderTarget(mirror);renderer.render(scene,under);COMMON.mirror.value=m;ON.shadow.value=soft_}
  renderer.setRenderTarget(main);renderer.render(scene,eye);this.info={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}
  U.shadowMap9.value=sun.shadow.map?.texture
  if(ON.ao.value){run(shade,shadeA,hw,hh);run(soft,shadeB,hw,hh,shadeA.texture)}
  if(ON.fog.value){run(fog,mistA,hw,hh);run(soft,mistB,hw,hh,mistA.texture)}
  if(ON.bloom.value){run(bright,glow[0],glow[0].width,glow[0].height);for(let i=1;i<5;i++)run(down,glow[i],glow[i-1].width,glow[i-1].height,glow[i-1].texture)
   renderer.autoClear=false;for(let i=4;i>0;i--)run(up,glow[i-1],glow[i].width,glow[i].height,glow[i].texture);renderer.autoClear=true}
  renderer.setRenderTarget(null);if(part){let s=renderer.getSize(new T.Vector2);renderer.setScissorTest(true);renderer.setScissor(part[0]*s.x,0,(part[1]-part[0])*s.x,s.y)}
  run(last,null,w,h);renderer.setScissorTest(false)}}}
