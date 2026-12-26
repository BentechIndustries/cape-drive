// Which of two surfaces is in front, told apart at any distance.
//
// For every pixel the graphics card keeps how far away it is, as a number from 0 at the near plane to 1 at the far one, in
// steps of one size. The near plane has to be 9 cm from the eye, and so nearly all of the steps are used up within a few
// metres. At 300 m one step is 6 cm: a sign 6 cm in front of its wall gets the same number as the wall, and the two flicker
// as the player moves. That showed on 231 kinds of walls, signs and roofs all over the map.
//
// So the scene is drawn with these numbers the other way round, 1 at the near plane and 0 far away, and kept as floats.
// Floats have their finest steps near 0, which makes up for it: at 1 km one step is a tenth of a millimetre. It takes
// EXT_clip_control, which nearly every browser has, and a depth buffer of floats. The film in index.html makes its own, and
// on Apple's graphics chips the one of the screen is made of floats as well. fine() tries both out at the start. Where that
// fails, everything is drawn as it always was.
//
// Nothing else has to know: three.js and all materials go on as if 0 were near. The commands that compare or shift depths
// are turned round on their way to the card, while CITY.depth.draw() draws the scene, but not for the shadow maps in between.
// A shader that sets gl_Position.z itself does have to look at projectionMatrix[2][2], which is above 0 for a turned
// picture (the hands in index.html do), and so does one that reads the depth of the film (CITY.depth.film).
CITY.depth=isGL?(()=>{
 const gl=renderer.getContext()
 let ext=gl.getExtension('EXT_clip_control'),on=false,eye,into,drawing=false
 const TURNED={[gl.LESS]:gl.GREATER,[gl.LEQUAL]:gl.GEQUAL,[gl.GREATER]:gl.LESS,[gl.GEQUAL]:gl.LEQUAL},turned=new T.Matrix4()
 // three.js remembers what it last asked for and does not ask again, so on every turn that has to be repeated
 const {depthFunc,polygonOffset}=gl;let compare=gl.LESS,shift=[0,0]
 gl.depthFunc=f=>{compare=f;depthFunc.call(gl,on&&TURNED[f]||f)}
 // A shift is counted in steps, and those of floats are far finer. So a step forward, for paint, counts for 1024 of them, which
 // is a tenth of a thousandth of the distance. A step back counts for 4096: the rough ground of the mountains runs through
 // the finer one of the squares and has to stay behind it, seen from a hill 2 km away as well.
 gl.polygonOffset=(slope,steps)=>{shift=[slope,steps];on?polygonOffset.call(gl,-slope,-steps*(steps>0?4096:1024)):polygonOffset.call(gl,slope,steps)}
 function turn(to){
  if(to===on)return
  on=to;ext.clipControlEXT(ext.LOWER_LEFT_EXT,on?ext.ZERO_TO_ONE_EXT:ext.NEGATIVE_ONE_TO_ONE_EXT);gl.clearDepth(on?0:1);gl.depthFunc(compare);gl.polygonOffset(...shift)}
 // Draws one surface far away, a second a millionth of its distance nearer and a third as much farther, and looks for the
 // second. Into the canvas itself, since only the browser knows what its depth buffer is made of, or into one of floats.
 function fine(floats){
  let made=[],make=(kind,...of)=>{let o=gl['create'+kind](...of);made.push(['delete'+kind,o]);return o},pixel=new Uint8Array(4)
  try{
   let program=make('Program');for(let [kind,text] of [[gl.VERTEX_SHADER,'uniform highp float depth;void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,depth,1.);}'],[gl.FRAGMENT_SHADER,'uniform lowp vec4 colour;out lowp vec4 pixel;void main(){pixel=colour;}']]){let s=make('Shader',kind);gl.shaderSource(s,'#version 300 es\n'+text);gl.compileShader(s);gl.attachShader(program,s)}
   gl.linkProgram(program);gl.useProgram(program);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,floats?make('Framebuffer'):null)
   if(floats)for(let [format,at] of [[gl.RGBA8,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT32F,gl.DEPTH_ATTACHMENT]]){let b=make('Renderbuffer');gl.bindRenderbuffer(gl.RENDERBUFFER,b);gl.renderbufferStorage(gl.RENDERBUFFER,format,1,1);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,at,gl.RENDERBUFFER,b)}
   gl.viewport(0,0,1,1);for(let c of [gl.BLEND,gl.CULL_FACE,gl.SCISSOR_TEST,gl.STENCIL_TEST,gl.POLYGON_OFFSET_FILL])gl.disable(c)
   gl.colorMask(true,true,true,true);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);turn(true);gl.depthFunc(gl.LESS);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
   for(let [depth,...colour] of [[1e-4,1,0,0],[1e-4*(1+1e-6),0,1,0],[1e-4*(1-1e-6),0,0,1]]){gl.uniform1f(gl.getUniformLocation(program,'depth'),depth);gl.uniform4f(gl.getUniformLocation(program,'colour'),...colour,1);gl.drawArrays(gl.TRIANGLES,0,3)}
   gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
  }finally{turn(false);for(let [how,o] of made)gl[how](o)}
  return pixel.join()==='0,255,0,255'}
 let film=false,screen=false
 if(ext){try{film=fine(true);screen=film&&fine(false)}catch{film=screen=false}renderer.resetState()}
 if(film){
  renderer.domElement.addEventListener('webglcontextrestored',()=>ext=gl.getExtension('EXT_clip_control'))
  // three.js first picks what is in sight, sorts it by distance and draws the shadow maps, all with the usual numbers, and
  // only then the scene. In between it may still make pictures of the sky for reflections, into another target.
  const {render}=renderer.shadowMap,aim=renderer.setRenderTarget
  renderer.shadowMap.render=function(lights,scene,camera){render.call(this,lights,scene,camera);if(camera===eye){camera.projectionMatrix=turned;drawing=true;turn(true)}}
  renderer.setRenderTarget=function(target,...more){aim.call(this,target,...more);turn(drawing&&target===into)}}
 return {film,screen,
  // a scene into a target, or onto the screen for null
  draw(scene,camera,target){
   if(target?!film||target.depthTexture?.type!==T.FloatType:!screen){renderer.setRenderTarget(target);renderer.render(scene,camera);return}
   let usual=camera.projectionMatrix,e=turned.copy(usual).elements;for(let i=2;i<16;i+=4)e[i]=(e[i+1]-e[i])/2
   eye=camera;into=target
   try{renderer.setRenderTarget(target);renderer.render(scene,camera)}finally{camera.projectionMatrix=usual;eye=null;drawing=false;turn(false)}}}
})():null
