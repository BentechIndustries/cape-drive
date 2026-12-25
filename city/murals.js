// Murals. The two on the Civic Centre show Desmond Tutu, on the left, and Nelson Mandela, on the right. They look towards
// Nelson Mandela Boulevard and greet everyone who comes into town. The real ones, by Linsey Levendall and Dreamfuel
// Media, cover the windows of twelve storeys. These are drawings of our own in their place, made of plain shapes here in
// code: no picture and no part of the real artwork is copied.
(()=>{
// <drawing>
// A portrait is drawn on a sheet 100 wide and 228 high, with its middle at 50.
const ring=(g,p)=>{let n=p.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],s=m(p[n-1],p[0]);g.beginPath();g.moveTo(...s);p.forEach((q,i)=>g.quadraticCurveTo(...q,...m(q,p[(i+1)%n])))}
const blob=(g,col,p)=>{ring(g,p);g.fillStyle=col;g.fill()}
const both=(g,fn)=>{for(let s of [1,-1]){g.save();g.translate(50,0);g.scale(s,1);fn(s);g.restore()}}
const line=(g,col,w,p)=>{g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length-1;i++){let q=i===p.length-2?p[i+1]:[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];g.quadraticCurveTo(...p[i],...q)}if(p.length===2)g.lineTo(...p[1]);g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke()}
const oval=(g,col,x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fillStyle=col;g.fill()}
// a head and shoulders both share: pale sheet with rays behind the head
function sheet(g,pale,ray){
 g.fillStyle=pale;g.fillRect(0,0,100,228);g.fillStyle=ray
 for(let i=0;i<28;i++){let a=i/28*2*Math.PI,b=a+.1;g.beginPath();g.moveTo(50+48*Math.cos(a),62+48*Math.sin(a));g.lineTo(50+190*Math.cos(a-.03),62+190*Math.sin(a-.03));g.lineTo(50+190*Math.cos(b+.03),62+190*Math.sin(b+.03));g.lineTo(50+48*Math.cos(b),62+48*Math.sin(b));g.fill()}}
const closer=g=>{g.translate(50,8);g.scale(1.14,1.14);g.translate(-50,-8)}
const SHOULDERS=[[50,112],[70,114],[84,124],[104,133],[112,160],[112,250],[-12,250],[-12,160],[-4,133],[16,124],[30,114]]
const SKIN={base:'#8a5a3c',dark:'#5b3725',deep:'#38211a',light:'#b57f57',shine:'#d6a67b',lip:'#7a4238'}
// short grey hair: many small dabs inside a shape
function curls(g,shape,tones,n,size){
 g.save();ring(g,shape);g.fillStyle=tones[0];g.fill();g.clip();let xs=shape.map(p=>p[0]),ys=shape.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0
 for(let i=0;i<n;i++)oval(g,tones[1+i%(tones.length-1)],x0+w*(i*.618034%1),y0+h*(i*.754878%1),size,size*.8)
 g.restore()}
function mandela(g){
 let {base,dark,deep,light,shine,lip}=SKIN
 sheet(g,'#e9e4d2','#ddd3b4')
 closer(g)
 // the loose printed shirt, buttoned to the neck
 g.save();ring(g,SHOULDERS);g.fillStyle='#b4452c';g.fill();g.clip()
 let C=['#e0a72e','#1f6f5c','#f0e2bf','#24507a','#7c2430']
 for(let j=0;j<9;j++)for(let i=0;i<8;i++){
  let x=i*15+(j%2?7.5:0)-3,y=122+j*14,k=(i*3+j*2)%5
  g.save();g.translate(x,y);g.rotate((i+j)%2?.785:0);for(let a=0;a<4;a++){g.rotate(Math.PI/2);oval(g,C[k],0,-4.3,1.9,3.9)}oval(g,C[(k+2)%5],0,0,1.9,1.9);g.restore()
  oval(g,C[(k+3)%5],x+7.5,y,1.5,3.2);oval(g,C[(k+1)%5],x,y+7,3.1,1.1)}
 g.fillStyle='#7c2430';g.fillRect(47.6,120,4.8,120);for(let y=136;y<228;y+=17)oval(g,'#f0e2bf',50,y,1.4,1.4)
 g.restore()
 // neck and collar
 blob(g,dark,[[36,88],[64,88],[65,112],[58,124],[50,128],[42,124],[35,112]]);blob(g,deep,[[36,92],[64,92],[60,106],[50,110],[40,106]])
 both(g,()=>{blob(g,'#e0a72e',[[2,127],[13,112],[17,107],[24,114],[20,130],[10,139]]);line(g,'#7c2430',.9,[[2.5,128],[10,137],[20,129],[23,115]])})
 // ears, then the head: broad cheekbones and a long, strong jaw
 both(g,()=>{blob(g,base,[[25,56],[31,52],[33.5,58],[32,68],[28,74],[25,70]]);line(g,dark,1.2,[[28,58],[31,59],[29.5,66],[27.5,69]])})
 curls(g,[[50,14.5],[62,15.6],[73,23],[78.6,36],[79,50],[76,60],[72,56],[28,56],[24,60],[21,50],[21.4,36],[27,23],[38,15.6]],['#8d8880','#c9c5bb','#aaa59b','#e3dfd4','#77726b'],420,1.5)
 blob(g,base,[[50,26],[62,28.6],[71.6,35],[76.5,50],[76.5,64],[74.4,81],[69,93],[59,101.6],[50,103],[41,101.6],[31,93],[25.6,81],[23.5,64],[23.5,50],[28.4,35],[38,28.6]])
 // light from the left, shade on the right
 g.save();ring(g,[[50,26],[62,28.6],[71.6,35],[76.5,50],[76.5,64],[74.4,81],[69,93],[59,101.6],[50,103],[41,101.6],[31,93],[25.6,81],[23.5,64],[23.5,50],[28.4,35],[38,28.6]]);g.clip()
 blob(g,dark,[[80,30],[69,40],[71,54],[68,66],[69,80],[60,92],[54,104],[84,106]])
 blob(g,light,[[34,32],[52,30],[62,36],[60,43],[48,45],[34,45],[28,42]]);blob(g,shine,[[38,33.5],[49,32.5],[54,36],[47,39],[36,39]])
 g.restore()
 line(g,dark,.8,[[36,43],[44,41.6],[50,42.6],[56,41.6],[64,43]]);line(g,dark,.7,[[38,38.6],[46,37.6],[54,37.8],[62,39]])
 both(g,s=>{
  // brow, the narrow smiling eye under a heavy lid, and the folds beside it
  blob(g,deep,[[5,52],[12,48.6],[20,49.6],[24,53.6],[18,52.2],[11,52]])
  blob(g,s>0?deep:dark,[[5.5,54],[13,52.6],[21,54.6],[22,60],[14,62],[7,60]])
  blob(g,s>0?dark:base,[[7,53.6],[14,52.8],[21,55],[21,57.6],[13,56],[7,57.6]])
  line(g,'#1d1210',1.5,[[7.4,59],[13,56.6],[20.6,59]]);oval(g,'#1d1210',13.4,58.9,2.3,1.6);oval(g,'#f3ead9',12.7,58.3,.6,.5)
  line(g,deep,.9,[[7,63],[13,65.4],[20,63.4]]);line(g,deep,.8,[[23,58],[26,56.6]]);line(g,deep,.8,[[23,60],[26,60.6]])
  // cheek, pushed up by the smile
  blob(g,s>0?base:light,[[11,68],[18,65.6],[23,69],[21,76],[14,76]]);if(s<0)oval(g,shine,16.5,69.6,3.4,1.9,-.2)
  line(g,s>0?deep:dark,1,[[8.4,72],[14.4,75],[18,80.6],[18,87]])})
 // broad nose
 blob(g,light,[[47.4,54],[51,54],[51.6,66],[54,71],[50,74],[45,71],[47,65]]);blob(g,dark,[[53,56],[55.4,66],[59.6,71.4],[58,75.4],[53,74],[53.4,68]])
 blob(g,base,[[41,70],[45,68],[46,73],[42,75.4]]);line(g,deep,1.5,[[41.4,74.6],[45,76],[50,77],[55,76],[58.6,74.6]]);oval(g,shine,48.6,70,1.6,1.3)
 // the wide smile
 blob(g,lip,[[33.6,81],[42,80],[50,81.4],[58,80],[66.4,81],[61,90.6],[50,94.6],[39,90.6]])
 blob(g,'#2b1412',[[35.6,82],[50,83],[64.4,82],[59,89],[50,91],[41,89]]);blob(g,'#f5efe0',[[37,82.4],[50,83.2],[63,82.4],[58.6,87.2],[50,88.6],[41.4,87.2]])
 g.fillStyle='#cfc5b2';for(let x of [41.4,45.6,50,54.4,58.6])g.fillRect(x-.18,83,.36,4.6)
 line(g,light,1.1,[[42,94],[50,96.4],[56,95]]);line(g,dark,1.1,[[43,97.8],[50,99],[57,97.6]])}
function tutu(g){
 let {base,dark,deep,light,shine,lip}=SKIN
 sheet(g,'#dfe6e2','#c6d6d2')
 closer(g)
 // the purple shirt of an archbishop under a cope with bright bands
 g.save();ring(g,SHOULDERS);g.fillStyle='#8b1d5c';g.fill();g.clip()
 both(g,()=>{blob(g,'#1f6f5c',[[13,112],[34,118],[66,132],[66,260],[24,260],[20,170]])
  let C=['#e0a72e','#c8452f','#f0e2bf','#2a6ea5'];for(let k=0;k<4;k++)line(g,C[k],3.4,[[16+k*5.4,112+k*1.6],[23+k*5,165],[27+k*5,250]])
  for(let j=0;j<9;j++){let y=132+j*13;g.save();g.translate(47+(j%2)*2,y);g.rotate(.785);g.fillStyle=C[j%4];g.fillRect(-3.4,-3.4,6.8,6.8);g.fillStyle=C[(j+2)%4];g.fillRect(-1.5,-1.5,3,3);g.restore()}})
 // chain and cross on the chest
 line(g,'#e8c04a',1.3,[[33,122],[38,150],[50,168]]);line(g,'#e8c04a',1.3,[[67,122],[62,150],[50,168]])
 g.fillStyle='#e8c04a';g.fillRect(47.7,166,4.6,24);g.fillRect(41.5,172,17,4.6);g.fillStyle='#fff3c4';g.fillRect(48.7,167,1.2,22)
 g.restore()
 blob(g,dark,[[35,88],[65,88],[66,110],[58,120],[42,120],[34,110]]);blob(g,deep,[[36,92],[64,92],[61,107],[50,111],[39,107]])
 blob(g,'#a3246d',[[30,110],[36,105],[50,113],[64,105],[70,110],[67,125],[50,132],[33,125]]);blob(g,'#fbf9f2',[[43.5,110],[50,113],[56.5,110],[56.5,121],[50,123.6],[43.5,121]])
 // a rounder head, bald on top, with white hair at the sides
 both(g,()=>{blob(g,base,[[25,55],[32,51],[35,58],[33,69],[28,75],[25,70]]);line(g,dark,1.2,[[28.4,57],[32,58.6],[30,66],[28,69]])
  curls(g,[[18,30],[25,33],[29,44],[29.6,57],[26,60],[23,50]],['#8f8b85','#dcd9d1','#b9b5ac','#f1eee6'],90,1.3)})
 let face=[[50,19],[63,20.6],[73,30],[76.6,46],[76.6,62],[73.6,78],[66,90],[57,97.6],[50,99],[43,97.6],[34,90],[26.4,78],[23.4,62],[23.4,46],[27,30],[37,20.6]]
 blob(g,base,face);g.save();ring(g,face);g.clip()
 blob(g,dark,[[82,26],[70,36],[72,52],[69,66],[70,78],[61,89],[54,101],[86,104]])
 blob(g,light,[[34,26],[50,21],[63,27],[63,39],[50,43],[34,41],[28,36]]);blob(g,shine,[[38,27],[49,24],[54,29],[48,35],[37,35]])
 g.restore()
 line(g,dark,.9,[[35,44],[43,42],[50,43.4],[57,42],[65,44]]);line(g,dark,.8,[[37,39.4],[45,38],[55,38],[63,39.6]])
 both(g,s=>{
  blob(g,'#77716a',[[5,50.6],[12,47],[20,48],[24,52],[18,50.6],[11,50.4]])
  blob(g,s>0?deep:dark,[[6,54],[13,52.4],[20,54],[21,60],[14,62],[7,60]])
  blob(g,s>0?dark:base,[[7,53],[14,52],[20.6,54],[20.6,56.6],[13,55],[7,57]])
  line(g,'#1d1210',1.5,[[7.6,59.4],[13,56.4],[20,59.4]]);oval(g,'#1d1210',13.4,58.8,2.3,1.8);oval(g,'#f3ead9',12.7,58.1,.7,.6)
  blob(g,s>0?base:light,[[11,70],[18,67.6],[23,70],[21,76.6],[14,77]]);if(s<0)oval(g,shine,16.6,71.6,3.2,1.8,-.2)
  line(g,s>0?deep:dark,1,[[8.6,73],[14.4,75.6],[17.6,80.6],[17.4,86]])
  // his glasses
  g.beginPath();g.roundRect(4,50.4,20.6,16,5.6);g.fillStyle='rgba(236,244,246,.2)';g.fill();g.strokeStyle='#2a2422';g.lineWidth=1.7;g.stroke()
  line(g,'rgba(255,255,255,.55)',1,[[8,64],[14,53.6]]);line(g,'#2a2422',1.6,[[24.4,56],[31,55]])})
 line(g,'#2a2422',1.7,[[46,55.6],[50,53.4],[54,55.6]])
 blob(g,light,[[47.4,57],[51,57],[52,66],[55,71],[50,75],[44,71],[46.6,65]]);blob(g,dark,[[53.4,59],[55.4,66],[60.6,71.4],[59,76],[53,75],[53.6,68]])
 blob(g,base,[[39.6,70.4],[44.6,67.6],[46,73.4],[41.4,76]]);line(g,deep,1.6,[[40.4,75],[45,76.6],[50,78],[55,76.6],[59.6,75]]);oval(g,shine,48.4,70,1.9,1.5)
 blob(g,lip,[[35,81.4],[43,80.4],[50,81.6],[57,80.4],[65,81.4],[59.6,88.8],[50,91.6],[40.4,88.8]])
 blob(g,'#2b1412',[[37,82.2],[50,83],[63,82.2],[58,87.4],[50,89],[42,87.4]]);blob(g,'#f5efe0',[[38.6,82.6],[50,83.2],[61.4,82.6],[57,86],[50,87],[43,86]])
 g.fillStyle='#cfc5b2';for(let x of [42.4,46.2,50,53.8,57.6])g.fillRect(x-.18,83,.36,3.2)
 line(g,light,1.1,[[43,91.6],[50,93.6],[56,92.4]]);line(g,dark,1.1,[[44,94.8],[50,95.8],[56,94.6]])}
// </drawing>
// The flag on the flats at the start of Kloof Street, hung with its pole at the top, w by h metres with its top at 0
function flagArt(g,w,h){
 let box=(c,x,y,a,b)=>{g.fillStyle=c;g.fillRect(x,y,a,b)},shape=(c,p)=>{g.beginPath();p.forEach((q,i)=>i?g.lineTo(...q):g.moveTo(...q));g.closePath();g.fillStyle=c;g.fill()}
 let m=w/2,t=w/5,d=w*.62 // half the width, the width of the green band, and how far down the two arms meet
 box('#c9382b',0,0,m,h);box('#1f2f7c',m,0,m,h)
 shape('#f2f1ec',[[0,0],[0,t*.95+w*.1],[m-t/2-w*.067,d+t*.42+w*.06],[m-t/2-w*.067,h],[m+t/2+w*.067,h],[m+t/2+w*.067,d+t*.42+w*.06],[w,t*.95+w*.1],[w,0]])
 shape('#007749',[[0,0],[0,t*.95],[m-t/2,d+t*.42],[m-t/2,h],[m+t/2,h],[m+t/2,d+t*.42],[w,t*.95],[w,0]])
 shape('#f0b323',[[t*.25,0],[m,d*.86],[w-t*.25,0]]);shape('#1b1b1b',[[t*.85,0],[m,d*.62],[w-t*.85,0]])}

// ---------------------------------------------------------------- on the walls
function printed(w,h,paint){
 let cv=document.createElement('canvas');cv.width=w;cv.height=h;paint(cv.getContext('2d'))
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.onUpdate=()=>{t.onUpdate=null;cv.width=cv.height=1} // the graphics card has it now
 return t}
// Both portraits are one mesh with one picture, so together they cost one draw call and four triangles. The mesh stands on
// its own, not in a square of the city, because the tower can be seen from much further away than its details are drawn.
{let {at,out,left,wide,y0,y1}=CITY.civic,v=[],n=[],u=[],f=gnd(...at(0))
 let map=printed(1024,1024,g=>[tutu,mandela].forEach((who,i)=>{
  g.save();g.translate(i*512,0);g.scale(5.12,1024/228);g.beginPath();g.rect(0,0,100,228);g.clip();g.save();who(g);g.restore()
  // the frames of the windows show through: 14 across and 32 down
  g.fillStyle='rgba(38,38,36,.42)';for(let k=0;k<=14;k++)g.fillRect(k*100/14-.22,0,.44,228);for(let k=0;k<=32;k++)g.fillRect(0,k*228/32-.22,100,.44)
  g.restore()}))
 left.forEach((from,i)=>{
  for(let [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){let [x,z]=at(from+a*wide);v.push(x,f+y0+b*(y1-y0),z);n.push(out[0],0,out[1]);u.push((i+a*.998+.001)/2,b)}})
 let g=new T.BufferGeometry();for(let [k,a,s] of [['position',v,3],['normal',n,3],['uv',u,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,s))
 let o=new T.Mesh(g,new T.MeshStandardMaterial({map,roughness:.42,envMapIntensity:.5}));o.receiveShadow=true;o.userData.still=true;o.userData.solid=false;S.add(o);CITY.portraits=o}

CITY.murals={
 // A flag on a wall. x, z: the middle of the wall, nx, nz: the way it faces, w: its width, y0 and y1: heights above the
 // ground, holes: the windows, as [metres right of the middle for someone who looks at it, bottom, width, height].
 flag({x,z,nx,nz,w,y0,y1,holes=[]}){
  let h=y1-y0,k=20,l=hypot(nx,nz),map=printed(Math.round(w*k),Math.round(h*k),g=>{g.scale(k,k);flagArt(g,w,h);for(let [a,b,c,d] of holes)g.clearRect(w/2+a-c/2,y1-b-d,c,d)})
  let geo=new T.PlaneGeometry(w,h),o=new T.Mesh(geo,onLand(new T.MeshStandardMaterial({map,alphaTest:.5,roughness:.8,envMapIntensity:.4}))) // raised with the ground, as walls are
  geo.computeBoundingSphere();geo.boundingSphere.center.y+=gnd(x,z)
  o.position.set(x+nx/l*.05,(y0+y1)/2,z+nz/l*.05);o.rotation.y=Math.atan2(nx,nz);o.receiveShadow=true;o.userData.still=true;o.userData.solid=false;plaques.add(o);return o}}
})()
