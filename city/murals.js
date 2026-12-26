// Murals. The two on the Civic Centre show Desmond Tutu, on the left, and Nelson Mandela, on the right. They look towards
// Nelson Mandela Boulevard and greet everyone who comes into town. The real ones, by Linsey Levendall and Dreamfuel
// Media, cover the windows of twelve storeys. These are drawings of our own in their place, made of plain shapes here in
// code: no picture and no part of the real artwork is copied.
(()=>{
// <drawing>
// A portrait is drawn on a sheet 100 wide and 228 high. As in the real pair, both men are seen from the side of the face,
// turned to the left of whoever looks at them, in brown ink on pale paper, and only their clothes have colour.
const ring=(g,p)=>{let n=p.length,m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],s=m(p[n-1],p[0]);g.beginPath();g.moveTo(...s);p.forEach((q,i)=>g.quadraticCurveTo(...q,...m(q,p[(i+1)%n])))}
const blob=(g,col,p)=>{ring(g,p);g.fillStyle=col;g.fill()}
const line=(g,col,w,p)=>{g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length-1;i++){let q=i===p.length-2?p[i+1]:[(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2];g.quadraticCurveTo(...p[i],...q)}if(p.length===2)g.lineTo(...p[1]);g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke()}
const oval=(g,col,x,y,a,b,r=0)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fillStyle=col;g.fill()}
const inside=(g,p,fn)=>{g.save();ring(g,p);g.clip();fn();g.restore()}
const INK='#33241a',SOFT='#573c28',PAPER='#ece8dc',TONE={base:'#ab8460',shade:'#85603f',deep:'#5a3d28',light:'#d0ae86'}
// shade laid on with a pen: a tone and fine strokes over it
function shade(g,p,col,ink=SOFT,gap=1.7,turn=.6){inside(g,p,()=>{g.fillStyle=col;g.fillRect(-20,-20,160,270);g.strokeStyle=ink;g.lineWidth=.32;g.beginPath()
 for(let k=-260;k<330;k+=gap){g.moveTo(k,0);g.lineTo(k+130*turn,130)}g.stroke()})}
function sheet(g){ // rings of leaves round the head
 g.fillStyle=PAPER;g.fillRect(0,0,100,228)
 for(let [r,n,a] of [[50,40,1.5],[58,44,2.2]])for(let i=0;i<n;i++){let t=i/n*2*Math.PI;oval(g,'#d3cbb6',52+r*Math.cos(t),60+r*Math.sin(t),a,a*.5,t+.7)}}
// close, short hair: many small dabs
function curls(g,shape,tones,n,size){
 let xs=shape.map(p=>p[0]),ys=shape.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0
 inside(g,shape,()=>{g.fillStyle=tones[0];g.fillRect(x0,y0,w,h);for(let i=0;i<n;i++)oval(g,tones[1+i%(tones.length-1)],x0+w*(i*.618034%1),y0+h*(i*.754878%1),size,size*.6,i*2.4)})}
// cloth full of rosettes, leaves and beads, each with a dark edge
function cloth(g,shape,ground,colours){
 inside(g,shape,()=>{g.fillStyle=ground;g.fillRect(-20,90,150,150)
  let edge=()=>{g.strokeStyle='#2a1c18';g.lineWidth=.6;g.stroke()},pick=k=>colours[k%colours.length]
  for(let i=0;i<150;i++){let x=-6+114*(i*.618034%1),y=100+134*(i*.754878%1),a=i*2.4;oval(g,pick(i),x,y,5.6,2.1,a);edge()}
  for(let i=0;i<26;i++){let x=-2+106*((i+.4)*.754878%1),y=112+116*(i/26),r=5+3.4*((i*.37)%1),n=8+i%3
   oval(g,'#2a1c18',x,y,r+.5,r+.5);for(let k=0;k<n;k++){let t=k/n*2*Math.PI;oval(g,pick(i+k%2),x+r*.62*Math.cos(t),y+r*.62*Math.sin(t),r*.36,r*.2,t)}
   oval(g,pick(i+3),x,y,r*.32,r*.32);oval(g,'#2a1c18',x,y,r*.12,r*.12)}})}
const SHOULDERS=[[42,112],[72,103],[90,113],[106,126],[112,160],[112,250],[-12,250],[-12,164],[-4,138],[14,126],[30,118]]
function mandela(g){
 sheet(g);cloth(g,SHOULDERS,'#a8431f',['#dd9a2b','#2c7a68','#c93a2c','#3e7fa6','#ecd9a4','#7c2430','#6f8f3a'])
 line(g,INK,1.1,[[-6,140],[14,126],[32,117]]);line(g,INK,1.1,[[82,108],[94,117],[106,128]])
 // the front of the shirt, a little to the left because the chest turns too
 line(g,'#2a1c18',5.4,[[43,136],[41,180],[41,232]]);line(g,'#dd9a2b',4,[[43,136],[41,180],[41,232]]);for(let y=146;y<228;y+=18)oval(g,'#2a1c18',41.6,y,1.3,1.3)
 // neck
 let neck=[[44,92],[60,96],[76,76],[80,90],[81,108],[62,124],[46,134],[41,122],[43,108]];blob(g,TONE.base,neck);shade(g,[[44,94],[60,100],[77,80],[80,92],[72,106],[56,116],[45,112]],TONE.shade,INK);line(g,INK,.9,[[45,102],[43.6,112],[43,124]]);line(g,SOFT,.8,[[70,96],[62,110],[52,124]])
 // the open yellow collar
 for(let p of [[[42,118],[34,121],[27,134],[33,148],[43,137]],[[81,98],[88,110],[80,128],[58,150],[45,136],[66,122]]]){blob(g,'#e0a22e',p);inside(g,p,()=>{for(let k=0;k<9;k++)line(g,'#b9761d',.7,[[24+k*8,150],[34+k*8,96]])});ring(g,p);g.strokeStyle=INK;g.lineWidth=1.1;g.stroke()}
 line(g,INK,1,[[77,78],[78.8,87],[80.4,99]])
 // the head tips back, chin up
 g.save();g.translate(66,84);g.rotate(.1);g.translate(-66,-84)
 // head: the brow, far cheek and chin make the edge on the left, the back of the skull is on the right
 let head=[[34,30],[50,18],[70,18],[82,32],[84,52],[79,70],[74,84],[63,95],[51,103],[41,104.5],[35.5,99],[33.4,91],[30,82],[28.4,73],[27.6,65],[29.4,58],[26.8,51],[28.6,40]]
 blob(g,TONE.base,head)
 inside(g,head,()=>{
  shade(g,[[86,44],[73,48],[66,60],[69,76],[60,88],[48,97],[42,106],[70,110],[92,80]],TONE.shade,SOFT)
  shade(g,[[88,60],[76,66],[73,82],[62,93],[50,101],[60,112],[92,90]],TONE.deep,INK,1.5)
  blob(g,TONE.light,[[32,36],[44,30],[56,33],[54,43],[42,47],[31,47]]);blob(g,TONE.light,[[50,66],[58,64],[63,69],[58,76],[50,75]])
  shade(g,[[40,53],[50,50],[60,54],[59,61],[49,64],[41,62]],TONE.shade,SOFT,1.4);shade(g,[[28,53],[34,52],[37,57],[34,62],[28,61]],TONE.shade,SOFT,1.4)
  shade(g,[[55,78],[61,82],[56,92],[48,96],[52,88]],TONE.shade,SOFT)})
 line(g,INK,1.3,[[29.6,38],[27.6,46],[27.4,51],[29.6,57],[28,64],[28.6,72],[30.4,82],[33.8,92],[36,100],[42,104],[52,102.4],[63,95],[73,84.6],[76,76]])
 // hair, close and grey, high on the forehead
 let hair=[[31,40],[31,26],[43,14],[58,9.5],[74,14],[85,28],[88,46],[85,62],[80,68],[76,58],[73,48],[70,40],[62,32],[48,28],[37,31]]
 curls(g,hair,['#a39b8d','#e9e4d8','#c2bbad','#8a8174','#f4f0e6'],520,1.25);line(g,INK,1,[[30.6,38],[31,26],[43,14],[58,9.8],[74,14],[85,28],[87.4,46],[84.6,60],[81,67]])
 // ear
 blob(g,TONE.base,[[71,55],[76,51],[82,55],[81,66],[76,74],[71,70]]);line(g,INK,1.2,[[71.6,58],[76,51.6],[82,56],[80.6,66],[75.6,73.6],[72,70]]);shade(g,[[74,57],[78,56],[79,62],[76,68],[73.6,66]],TONE.deep,INK,1.2)
 // forehead lines, brows, and eyes narrowed by the smile
 line(g,SOFT,.8,[[33,42],[42,38.6],[54,41]]);line(g,SOFT,.8,[[33,37.6],[42,34.6],[53,36.6]])
 line(g,INK,2.1,[[40.6,52],[48,47.6],[59,51.6]]);line(g,INK,1.9,[[28.6,50.6],[32,48.6],[36,51.4]])
 line(g,INK,1.9,[[42,59.4],[49,55.6],[57.4,59.8]]);line(g,INK,1,[[43,61],[49,61.8],[56,60.6]]);oval(g,INK,48,59,2.2,1.5)
 line(g,INK,1.7,[[29.6,59],[32,56.6],[35.6,59.2]]);oval(g,INK,32,58.8,1.4,1.3)
 line(g,SOFT,1,[[42,65],[49,67],[57,64]]);for(let y of [56,59.6,63])line(g,SOFT,.8,[[59.6,59+(y-59.6)*.4],[62,y-.4],[65,y-1]])
 // broad nose, its tip in front of the far cheek
 let nose=[[37.6,54],[40,60],[42,67],[44.4,72],[41.4,76],[35,76.4],[29.4,76],[26.6,72.4],[29.6,68],[34,61],[35,55]]
 blob(g,TONE.base,nose);blob(g,TONE.light,[[36,57],[37.4,63],[35.6,70],[31.6,71.6],[31.4,69],[34.6,63]]);shade(g,[[38.6,58],[41.6,67],[44,72],[41,75.6],[37,74.6],[39,69]],TONE.shade,SOFT,1.3)
 line(g,INK,1.2,[[34.4,56],[33.4,62],[28.6,69],[27,72.6],[29.6,75.8]]);line(g,INK,1.3,[[41.6,68.6],[44.6,72],[42.4,75.8],[39,75]]);line(g,INK,1.5,[[29.8,75.8],[33.6,77.4],[38.6,76.4]])
 // the wide smile
 line(g,INK,1.4,[[44.6,73],[51,77],[55.4,83],[54.4,91]])
 blob(g,'#8a5a44',[[30.4,81.4],[35,80],[42,80.4],[52.6,79],[50,88],[42,94],[35.6,93.4],[32,88]]);blob(g,'#2a1712',[[31.4,82.4],[42,82.2],[51.4,80.6],[48,87.6],[41,91],[35.6,90.6]])
 blob(g,'#f7f1e2',[[31.8,82.6],[42,82.4],[50.6,81.2],[47.4,86.4],[41,89],[35.4,88.6]]);for(let x of [34.6,37.8,41.4,45])line(g,'#a8977c',.35,[[x,83],[x+.2,88]])
 line(g,INK,1,[[30.6,81.6],[36,80.4],[44,80.6],[52.8,78.8]]);line(g,SOFT,1.1,[[37,97.4],[41.6,98.6],[46,96.8]])
 g.restore()}
function tutu(g){
 sheet(g);cloth(g,SHOULDERS,'#5d2a1f',['#c8912c','#2f7a5a','#b3322c','#e0c27a','#a3246d','#3d6f94','#7d8f35'])
 line(g,INK,1.1,[[-6,140],[14,126],[32,117]]);line(g,INK,1.1,[[82,108],[94,117],[106,128]])
 // the two bands of the stole, and a cross on its chain
 for(let p of [[[18,126],[12,170],[13,234]],[[80,118],[72,170],[71,234]]]){line(g,'#2a1c18',11,p);line(g,'#c8912c',9.4,p);line(g,'#2f7a5a',5.6,p);for(let k=0;k<9;k++){let t=k/8,x=p[0][0]*(1-t)**2+2*p[1][0]*t*(1-t)+p[2][0]*t*t,y=p[0][1]*(1-t)**2+2*p[1][1]*t*(1-t)+p[2][1]*t*t;oval(g,'#e0c27a',x,y,2,3.2);oval(g,'#b3322c',x,y,1,1.7)}}
 line(g,'#2a1c18',1.8,[[33,136],[37,158],[43,176],[56,156],[62,132]]);line(g,'#e8c04a',1,[[33,136],[37,158],[43,176],[56,156],[62,132]])
 for(let [c,o] of [['#2a1c18',.8],['#e8c04a',0]]){g.fillStyle=c;g.fillRect(40.6-o,173-o,4.8+2*o,25+2*o);g.fillRect(34.6-o,179.6-o,16.8+2*o,4.8+2*o)}
 let neck=[[40,94],[60,96],[80,74],[84,92],[82,110],[60,122],[42,124],[38,110]];blob(g,TONE.shade,neck);shade(g,neck,TONE.shade,INK,1.6)
 line(g,INK,1,[[80.6,76],[82.6,84],[83,95]]);line(g,INK,1,[[39.4,103],[39,108],[39.4,114]])
 // the magenta collar with the white tab in front
 let band=[[35,111],[42,117],[58,115],[80,95],[88,103],[82,122],[62,138],[44,142],[33,131]];blob(g,'#b0286a',band);inside(g,band,()=>{for(let k=0;k<12;k++)line(g,'#7d1a4c',.6,[[34+k*5,144],[40+k*5,94]])});ring(g,band);g.strokeStyle=INK;g.lineWidth=1.1;g.stroke()
 let tab=[[37.4,113.4],[42,117.4],[49,116.6],[49.6,134],[43,139],[37,133]];blob(g,'#fbf9f2',tab);ring(g,tab);g.strokeStyle=INK;g.lineWidth=.9;g.stroke()
 // a big round head, almost bald
 let head=[[30,34],[40,18],[56,11],[74,15],[86,30],[88,50],[84,68],[78,84],[65,95],[50,103.5],[37,104],[31.4,99],[30,91],[27.4,83],[26.4,74],[25.4,66],[27.6,58],[25.4,50],[26,41]]
 blob(g,TONE.base,head)
 inside(g,head,()=>{
  shade(g,[[92,30],[79,38],[71,56],[73,74],[60,90],[46,98],[40,108],[70,114],[96,84]],TONE.shade,SOFT)
  shade(g,[[94,62],[82,68],[77,84],[62,95],[48,102],[60,114],[96,96]],TONE.deep,INK,1.5)
  blob(g,TONE.light,[[31,33],[42,21],[58,18],[64,28],[54,39],[38,44],[28,46]]);blob(g,TONE.light,[[50,69],[59,67],[64,72],[59,80],[50,79]])
  shade(g,[[38,53],[49,50],[60,54],[59,63],[48,67],[39,64]],TONE.shade,SOFT,1.4);shade(g,[[26,53],[32,52],[35,57],[32,63],[26,62]],TONE.shade,SOFT,1.4)
  shade(g,[[54,82],[61,86],[56,95],[46,99],[50,91]],TONE.shade,SOFT)
  curls(g,[[70,24],[82,24],[92,42],[90,62],[84,72],[79,64],[77,52],[72,42]],['#b0a595','#e9e4d8','#c9c0b0','#8f8576','#f4f0e6'],260,1.2)
  for(let i=0;i<46;i++)oval(g,'#a08a70',42+34*(i*.618%1),14+14*(i*.755%1),.9,.45,i)})
 line(g,INK,1.3,[[34,29],[28.4,37],[26,46],[26.2,51.6],[28,57.6],[26,65],[26.8,74],[28,83],[30.6,91],[32,99],[38,103.6],[50,103],[65,95],[77,84.6],[81,76]])
 line(g,INK,1.1,[[33.4,29.6],[41,18],[56,11.6],[74,15],[86,30],[88,50],[84.6,66]])
 blob(g,TONE.base,[[73,58],[78,54],[85,58],[84,70],[79,79],[73,74]]);line(g,INK,1.2,[[73.6,61],[78,54.6],[85,59],[83.6,70],[78.6,78.6],[74,75]]);shade(g,[[76,60],[81,59],[82,65],[78,72],[75.6,70]],TONE.deep,INK,1.2)
 line(g,SOFT,.9,[[30,44],[40,40],[54,43]]);line(g,SOFT,.9,[[31,39],[41,35],[55,38]]);line(g,SOFT,.8,[[34,33.6],[43,30.6],[55,33]])
 line(g,INK,1.2,[[34.6,50],[35.4,53.6]]);line(g,INK,1.2,[[37.6,49.6],[37.4,53]])
 // grey brows, calm eyes that look ahead
 line(g,'#8a8174',2.4,[[39.4,51.6],[47,47],[59,51]]);line(g,'#8a8174',2.1,[[26.8,50.4],[30,48.2],[34,51]])
 line(g,INK,1.7,[[40.6,58.6],[47,55.4],[56,59]]);line(g,INK,.9,[[41.6,62],[48,63.4],[55,61]]);oval(g,INK,46,59.2,2.4,2.1);oval(g,'#f7f1e2',45.3,58.5,.6,.5)
 line(g,INK,1.6,[[27.6,58.4],[30,56],[33.8,58.8]]);oval(g,INK,29.8,59,1.4,1.7);line(g,SOFT,1,[[41,68.6],[49,71],[57,67.6]])
 // broad nose
 let nose=[[36,55],[38,61],[40.6,69],[43.6,74],[41,78.6],[34,79],[28,78.4],[24.4,74.6],[27.6,69.6],[32,62],[33.4,56]]
 blob(g,TONE.base,nose);blob(g,TONE.light,[[34.4,59],[36,65],[34,72],[29.6,74],[29.4,71],[33,65]]);shade(g,[[37,60],[40.4,69],[43,74],[40,78],[36,77],[38,71]],TONE.shade,SOFT,1.3)
 line(g,INK,1.2,[[32.6,58],[31.6,64],[26.4,71],[24.8,75],[27.8,78.2]]);line(g,INK,1.3,[[40.2,70.6],[43.8,74.4],[41.4,78.4],[38,77.4]]);line(g,INK,1.5,[[28,78.2],[32,79.8],[37,78.8]])
 // closed mouth, firm and a little amused
 line(g,INK,1.3,[[43.6,75.6],[50,80],[53,86],[51.6,92]])
 blob(g,'#94664e',[[29,87],[33.6,85],[38,86],[49,86],[45,91.4],[37,93.4],[31.4,91.6]]);line(g,INK,1.7,[[28.8,87.4],[34,88.2],[41,88.4],[49.8,85.8]]);line(g,SOFT,1.2,[[33.6,95.4],[38,96.4],[43,94.8]])
 // thin glasses: the near lens, the far one cut off by the turn of the head, and the arm to the ear
 g.strokeStyle=INK;g.lineWidth=1.3;for(let [x,w] of [[37.6,21],[23.4,11]]){g.beginPath();g.roundRect(x,52.8,w,14,3.4);g.fillStyle='rgba(255,255,255,.2)';g.fill();g.stroke()}
 line(g,INK,1.4,[[34.4,57.4],[36,56],[37.6,57.4]]);line(g,INK,1.5,[[58.6,57],[68,58],[76,60]])}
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
// From a kilometre away 30 cm in front of the glass is less than the depth of the picture can tell apart. The offset sees
// to it that the portraits win there, or they flicker.
{let {at,out,left,wide,y0,y1}=CITY.civic,v=[],n=[],u=[],f=gnd(...at(0))
 let map=printed(1024,1024,g=>[tutu,mandela].forEach((who,i)=>{
  g.save();g.translate(i*512,0);g.scale(5.12,1024/228);g.beginPath();g.rect(0,0,100,228);g.clip();g.save();who(g);g.restore()
  // the frames of the windows show through: 14 across and 32 down
  g.fillStyle='rgba(38,38,36,.42)';for(let k=0;k<=14;k++)g.fillRect(k*100/14-.22,0,.44,228);for(let k=0;k<=32;k++)g.fillRect(0,k*228/32-.22,100,.44)
  g.restore()}))
 left.forEach((from,i)=>{
  for(let [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){let [x,z]=at(from+a*wide);v.push(x,f+y0+b*(y1-y0),z);n.push(out[0],0,out[1]);u.push((i+a*.998+.001)/2,b)}})
 let g=new T.BufferGeometry();for(let [k,a,s] of [['position',v,3],['normal',n,3],['uv',u,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,s))
 let o=new T.Mesh(g,new T.MeshStandardMaterial({map,roughness:.42,envMapIntensity:.5,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-4}));o.receiveShadow=true;o.userData.still=true;o.userData.solid=false;S.add(o);CITY.portraits=o}

CITY.murals={
 // A flag on a wall. x, z: the middle of the wall, nx, nz: the way it faces, w: its width, y0 and y1: heights above the
 // ground, holes: the windows, as [metres right of the middle for someone who looks at it, bottom, width, height].
 flag({x,z,nx,nz,w,y0,y1,holes=[]}){
  let h=y1-y0,k=20,l=hypot(nx,nz),map=printed(Math.round(w*k),Math.round(h*k),g=>{g.scale(k,k);flagArt(g,w,h);for(let [a,b,c,d] of holes)g.clearRect(w/2+a-c/2,y1-b-d,c,d)})
  let geo=new T.PlaneGeometry(w,h),o=new T.Mesh(geo,onLand(new T.MeshStandardMaterial({map,alphaTest:.5,roughness:.8,envMapIntensity:.4}))) // raised with the ground, as walls are
  geo.computeBoundingSphere();geo.boundingSphere.center.y+=gnd(x,z)
  o.position.set(x+nx/l*.05,(y0+y1)/2,z+nz/l*.05);o.rotation.y=Math.atan2(nx,nz);o.receiveShadow=true;o.userData.still=true;o.userData.solid=false;plaques.add(o);return o}}
})()
