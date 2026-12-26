// The finer points of light: small bumps, light that comes through skin and leaves, bright lines under shallow water, soft
// shadows and a mirror. They were tried out in testing-ground/ first.
//
// This file loads before any material is made. It holds the pieces of shader that several materials share, and the mirror.
//
// The cheap ones are in every level: a few sums, and no look into another picture. What costs more is left out on Low:
//
//   #ifndef TONE_MAPPING   is how a shader tells the levels apart. On Low the scene goes straight to the screen and each
//                          material does the film curve itself. From Standard on it goes into the film, which does it at the
//                          end. So Low never even compiles what stands between these lines.
//
// What only High has hangs on a uniform instead: LEVELS in index.html says which, and setQuality() passes it on.
CITY.look=(()=>{
const FINE='\n#ifndef TONE_MAPPING\n',END='\n#endif\n'
const after=(s,chunk,code)=>{s.fragmentShader=s.fragmentShader.replace(`#include <${chunk}>`,`#include <${chunk}>\n`+code+'\n')}

// ---------------------------------------------------------------- soft shadows
// The further a thing is from its shadow, the wider the edge. First a few looks for what stands in the light and how far off it
// is, then as many more over an edge of that width. Nothing in the way, which is most of the picture, stops after the first.
// ACROSS and DEEP: what the shadow map round the player covers, in metres. index.html asks for this where shadowRadius is over 1.5.
const ACROSS='170.',DEEP='419.'
const SOFT=`float softSun9(sampler2D map,vec2 size,float bias,vec3 c){
 const float R=.45/${ACROSS},SLOPE=.5*${ACROSS}/${DEEP};c.z+=bias;
 float turn=6.283*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),seen=0.,deep=0.;
 for(int i=0;i<10;i++){float a=turn+float(i)*2.39996;vec2 o=(float(i)+.2)/10.*R*vec2(cos(a),sin(a));float d=unpackRGBAToDepth(texture2D(map,c.xy+o));if(d<c.z-length(o)*SLOPE){seen++;deep+=d;}}
 if(seen<.5)return 1.;
 float wide=clamp((c.z-deep/seen)*${DEEP}*.035/${ACROSS},1.5/size.x,R),lit=0.;
 for(int i=0;i<20;i++){float a=turn+float(i)*2.39996;vec2 o=sqrt((float(i)+.5)/20.)*wide*vec2(cos(a),sin(a));lit+=step(c.z-length(o)*SLOPE,unpackRGBAToDepth(texture2D(map,c.xy+o)));}
 return lit/20.;}
`

// ---------------------------------------------------------------- pieces for the materials
// Bright lines where small waves gather the sun, about 1 at their brightest. p in metres, t in seconds
const CAUSTIC=`float caustic9(vec2 p,float t){vec3 k=vec3(p,t);const mat3 m=mat3(-2.,-1.,2.,3.,-2.,1.,1.,2.,2.);
 k*=m*.3;float a=length(.5-fract(k));k*=m*.2;float b=length(.5-fract(k));k*=m*.5;float c=length(.5-fract(k));return min(pow(min(min(a,b),c),7.)*25.,1.6);}
`
// Tilts the normal as if the surface had the height h, in metres. slope: how steep it may get, since h jumps at an edge
const BUMP=`vec3 bump9(vec3 n,vec3 at,vec2 dh){vec3 x=dFdx(at),y=dFdy(at),r=cross(y,n),q=cross(n,x);float d=dot(x,r);if(abs(d)<1e-12)return n;
 vec3 g=(dh.x*r+dh.y*q)/d;return normalize(n-g*min(1.,.7/(length(g)+1e-5)));}
`
// Light goes a little way into skin and comes out red, past the edge of the light. Everybody has a thin bright line round them
// where the sky shines past. skin: which parts are skin, as a condition in the shader. Without it there is only the line.
const flesh=(s,skin,rim=.35)=>after(s,'lights_fragment_end',`
 #if NUM_DIR_LIGHTS>0
 {vec3 E=normalize(vViewPosition),L=directionalLights[0].direction,U=(viewMatrix*vec4(0.,1.,0.,0.)).xyz;float nl=dot(normal,L);
  ${skin?`if(${skin}){vec3 w=vec3(.42,.17,.10),wrap=max((nl+w)/((1.+w)*(1.+w)),0.);reflectedLight.directDiffuse+=directionalLights[0].color*sunSeen9*RECIPROCAL_PI*diffuseColor.rgb*max(wrap-max(nl,0.)*.75,0.)*vec3(1.15,.8,.66);}`:''}
  float e=pow(1.-clamp(dot(normal,E),0.,1.),3.4);reflectedLight.indirectSpecular+=${rim.toFixed(2)}*e*irradiance*RECIPROCAL_PI*(.4+.6*max(dot(normal,U),0.))*(.6+.8*max(-dot(E,L),0.));}
 #endif`)
// A leaf lets light through, yellower than it went in, most of all when you look towards the sun
const leaf=s=>after(s,'lights_fragment_end',`
 #if NUM_DIR_LIGHTS>0
 {vec3 L=directionalLights[0].direction,E=normalize(vViewPosition);
  reflectedLight.directDiffuse+=directionalLights[0].color*mix(.12,1.,sunSeen9)*RECIPROCAL_PI*diffuseColor.rgb*vec3(1.1,1.12,.5)*(.18*max(.6-dot(normal,L),0.)+.85*pow(max(-dot(E,L),0.),3.));}
 #endif`)

// ---------------------------------------------------------------- the mirror
// On High the sea, the harbour and the ponds show what stands on their banks. The scene is drawn a second time, from under the
// water and at half the size. That is dear, so it is done only while there is water close in front, and for one height at a time.
const U={mirror9:{value:null},mirrorAt9:{value:null},mirrorY9:{value:-1e9}}
// in a material of water: vAt has the place, `much` says how much of the mirror shows
const mirror=(s,much='1.')=>{
 U.mirrorAt9.value??=new T.Matrix4();Object.assign(s.uniforms,U)
 s.fragmentShader='uniform sampler2D mirror9;uniform mat4 mirrorAt9;uniform float mirrorY9;\n'+s.fragmentShader
 after(s,'lights_fragment_end',FINE+`
 if(abs(vAt.y-mirrorY9)<.2){float away9=length(vViewPosition);vec4 q=mirrorAt9*vec4(vAt,1.);vec2 tilt=(normal-(viewMatrix*vec4(0.,1.,0.,0.)).xyz).xy;
  float f=.02+.98*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),5.);
  reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,texture2D(mirror9,q.xy/q.w+tilt*vec2(.22,.4)).rgb*f,(${much})*(1.-smoothstep(260.,600.,away9)));}`+END)}
// the height of the water in front of the camera, nearest first, or nothing
function waterAhead(){
 let e=cam.matrixWorld.elements,l=hypot(e[8],e[10])||1,dx=-e[8]/l,dz=-e[10]/l,{x,y,z}=cam.position,sea=water.geometry.attributes.position.getY(0)
 for(let d of [3,8,16,30,50,80,120,170])for(let a of [0,-.35,.35,-.7,.7]){
  let X=x+d*(dx*cos(a)-dz*sin(a)),Z=z+d*(dz*cos(a)+dx*sin(a)),top=CITY.stream?.(X,Z)
  if(top>-Infinity){if(top<y&&y-top<40)return top;continue}
  if(y>sea&&y-sea<60&&(CITY.inHarbour?.(X,Z)||CITY.openSea?.(X,Z)))return sea}}
let target,under,plane,level,look=0
function reflect(on){
 if(!on){U.mirrorY9.value=-1e9;if(target){target.dispose();target=null;U.mirror9.value=null}return}
 if(look--<=0){look=12;level=waterAhead()}
 U.mirrorY9.value=level??-1e9;if(level===undefined)return
 target??=new T.WebGLRenderTarget(2,2,{type:T.HalfFloatType});under??=new T.PerspectiveCamera;plane??=new T.Plane
 let s=renderer.getDrawingBufferSize(new T.Vector2),w=Math.ceil(s.x/2),h=Math.ceil(s.y/2);if(target.width!==w||target.height!==h)target.setSize(w,h)
 cam.updateMatrixWorld();let p=cam.position,to=new T.Vector3(0,0,-1).applyQuaternion(cam.quaternion).add(p),up=new T.Vector3(0,1,0).applyQuaternion(cam.quaternion)
 to.y=2*level-to.y;up.y*=-1;under.position.set(p.x,2*level-p.y,p.z);under.up.copy(up);under.lookAt(to);under.updateMatrixWorld();under.layers.mask=cam.layers.mask
 under.near=cam.near;under.far=cam.far;under.projectionMatrix.copy(cam.projectionMatrix)
 U.mirrorAt9.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(under.projectionMatrix).multiply(under.matrixWorldInverse)
 // the near plane lies in the water, so that nothing below it gets into the picture (after Lengyel, as in three.js' Reflector)
 plane.set(new T.Vector3(0,1,0),-level).applyMatrix4(under.matrixWorldInverse)
 let e=under.projectionMatrix.elements,n=plane.normal,q=[(Math.sign(n.x)+e[8])/e[0],(Math.sign(n.y)+e[9])/e[5],-1,(1+e[10])/e[14]],k=2/(n.x*q[0]+n.y*q[1]+n.z*q[2]+plane.constant*q[3])
 e[2]=n.x*k;e[6]=n.y*k;e[10]=n.z*k+1;e[14]=plane.constant*k;under.projectionMatrixInverse.copy(under.projectionMatrix).invert()
 // without any water, and with the shadows as they were a frame ago
 let seen=wet.map(([m])=>m.visible),{autoUpdate}=renderer.shadowMap,was=renderer.getRenderTarget()
 U.mirror9.value=null;renderer.shadowMap.autoUpdate=false;for(let [m] of wet)m.visible=false
 try{renderer.setRenderTarget(target);renderer.render(S,under)}
 finally{wet.forEach(([m],i)=>m.visible=seen[i]);renderer.shadowMap.autoUpdate=autoUpdate;renderer.setRenderTarget(was);U.mirror9.value=target.texture}}

return {FINE,END,SOFT,CAUSTIC,BUMP,flesh,leaf,mirror,reflect,get mirrored(){return target?U.mirrorY9.value:null}}
})()
