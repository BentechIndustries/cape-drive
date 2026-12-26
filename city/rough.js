// The people who live under the two bridges at the station end of Strand Street, and what they have there. They are no
// threat to anybody: they cook, wash, read, sort bottles and card for the recycling depot, and sleep. The tikkop, who hangs
// about on the same ground, is in city/chasers.js, which keeps him a few metres away from their things.
//
// What stands here follows what a court described in 2024 (City of Cape Town v the occupiers of Strand Street and others)
// and what GroundUp and Daily Maverick wrote: small tents, shelters of boards, card and plastic sheets, mattresses, a fire to
// cook on, no water and no light. Who they are follows the City's count of 2018, as in city/chasers.js. The people themselves
// are invented. Their bodies are numbers 30 to 37 of `folk`, made by tools/people/rough.py.
;(()=>{ // nothing in here may take the name of something in the game: index.html has a patch() of its own
const {sin,cos,PI,hypot}=Math,any=a=>a[Math.floor(Math.random()*a.length)],smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
let seed=7;const luck=()=>{seed=(seed*16807)%2147483647;return seed/2147483647},between=(a,b)=>a+luck()*(b-a) // the same every time

// ---------------------------------------------------------------- one picture for everything, sixteen squares of 256
const TILE=['plain','card','sheet','bag','check','grey','warm','mattress','ply','planks','paper','mesh','crate','nylon','leaf','rug']
function speckle(g,n,tones,a,s=2){for(let i=0;i<n;i++){g.globalAlpha=a*luck();g.fillStyle=tones[i%tones.length];g.fillRect(luck()*256,luck()*256,1+luck()*s,1+luck()*s)}g.globalAlpha=1}
function stains(g,n,tone,a){for(let i=0;i<n;i++){let x=luck()*256,y=luck()*256,r=12+luck()*50,f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,tone);f.addColorStop(1,tone+'00');g.globalAlpha=a*(.4+luck()*.6);g.fillStyle=f;g.fillRect(0,0,256,256)}g.globalAlpha=1}
function creases(g,n,a,long=90){for(let i=0;i<n;i++){let x=luck()*256,y=luck()*256,r=luck()*2*PI,l=long*(.3+luck()),w=1+luck()*3
 for(let [o,c] of [[0,'#fff'],[w,'#000']]){g.globalAlpha=a*(.4+luck()*.6);g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x+o,y+o);g.quadraticCurveTo(x+cos(r)*l/2+luck()*16,y+sin(r)*l/2+luck()*16,x+cos(r)*l+o,y+sin(r)*l+o);g.stroke()}}g.globalAlpha=1}
const fill=(g,c)=>{g.fillStyle=c;g.fillRect(0,0,256,256)}
const PAINT={
 plain(g){fill(g,'#e9e6e0');speckle(g,900,['#fff','#8a8376'],.3);stains(g,7,'#7a6e5c',.28)},
 card(g){fill(g,'#a98459');for(let x=0;x<256;x+=5){g.globalAlpha=.1;g.fillStyle='#5b4327';g.fillRect(x,0,2,256)}g.globalAlpha=1;stains(g,8,'#5b4327',.35);g.fillStyle='#c9b48c';g.globalAlpha=.75;g.fillRect(0,118,256,17);g.globalAlpha=.55;g.fillStyle='#4a3620'
  for(let x of [170,206]){g.fillRect(x+8,200,8,34);g.beginPath();g.moveTo(x,204);g.lineTo(x+12,184);g.lineTo(x+24,204);g.fill()}g.globalAlpha=1;creases(g,8,.16)},
 sheet(g){fill(g,'#dcdedf');for(let i=0;i<256;i+=4){g.globalAlpha=.09;g.fillStyle='#000';g.fillRect(i,0,1.5,256);g.fillRect(0,i,256,1.5)}g.globalAlpha=1;creases(g,38,.22,130);stains(g,9,'#5e5546',.4)},
 bag(g){fill(g,'#8f9294');creases(g,130,.42,46);speckle(g,300,['#fff'],.3)},
 check(g){fill(g,'#e4e2da');for(let i=0;i<256;i+=32)for(let [o,w,c] of [[0,12,'#2f4f8f'],[17,5,'#b03a36']]){g.globalAlpha=.6;g.fillStyle=c;g.fillRect(i+o,0,w,256);g.fillRect(0,i+o,256,w)}g.globalAlpha=1;creases(g,24,.18);stains(g,5,'#6a5d4a',.3)},
 grey(g){fill(g,'#77787a');speckle(g,5200,['#9da0a2','#55575a','#6d6358'],.5);for(let [y,h] of [[18,12],[38,5],[210,5],[222,12]]){g.globalAlpha=.6;g.fillStyle='#3e4a63';g.fillRect(0,y,256,h)}g.globalAlpha=1;stains(g,6,'#4a4238',.35);creases(g,14,.12)},
 warm(g){fill(g,'#7c4a42');for(let i=0;i<256;i+=64){g.globalAlpha=.42;g.fillStyle='#c0a070';g.fillRect(i,0,20,256);g.fillRect(0,i,256,20);g.fillStyle='#2f3b46';g.fillRect(i+34,0,12,256);g.fillRect(0,i+34,256,12)}g.globalAlpha=1;speckle(g,4200,['#a4877a','#3b2a26'],.4);stains(g,6,'#2f2620',.35);creases(g,12,.12)},
 mattress(g){fill(g,'#c5bca8');for(let x=0;x<256;x+=21){g.globalAlpha=.34;g.fillStyle='#6f7f95';g.fillRect(x,0,5,256);g.fillRect(x+9,0,1.5,256)}g.globalAlpha=1;stains(g,13,'#6d5636',.5);speckle(g,900,['#5f5340'],.3)},
 ply(g){fill(g,'#a88d68');for(let i=0;i<70;i++){g.globalAlpha=.16;g.strokeStyle=i%2?'#6d5233':'#cdb48c';g.lineWidth=1+luck()*2;let x=luck()*256;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+20*luck(),80,x-20*luck(),170,x+8,256);g.stroke()}g.globalAlpha=1;stains(g,8,'#4d4032',.4);for(let y of [14,242])for(let x=16;x<256;x+=56){g.fillStyle='#4a4038';g.fillRect(x,y,3,3)}},
 planks(g){fill(g,'#8d7a62');for(let y=0;y<256;y+=43){let k=.8+luck()*.4;g.fillStyle=`rgb(${186*k},${162*k},${130*k})`;g.fillRect(0,y+2,256,39);g.fillStyle='#2c241b';g.fillRect(0,y,256,2.5);for(let i=0;i<9;i++){g.globalAlpha=.2;g.fillStyle='#4f3f2c';g.fillRect(0,y+4+luck()*34,256,1)}g.globalAlpha=1}stains(g,6,'#3e3428',.4)},
 paper(g){fill(g,'#d8d3c4');g.fillStyle='#2a2a2a';g.fillRect(12,12,150,15);g.fillStyle='#777';g.fillRect(12,38,104,74);for(let c=0;c<4;c++)for(let y=c<2?122:40;y<246;y+=6){g.globalAlpha=.55;g.fillStyle='#444';g.fillRect(12+c*60,y,46+luck()*7,2.4)}g.globalAlpha=1;creases(g,5,.2)},
 mesh(g){g.strokeStyle='#a9adb0';g.lineWidth=6;for(let i=0;i<=256;i+=32){g.beginPath();g.moveTo(i,0);g.lineTo(i,256);g.moveTo(0,i);g.lineTo(256,i);g.stroke()}},
 crate(g){fill(g,'#e2e2e2');g.globalCompositeOperation='destination-out';for(let y=70;y<220;y+=50)for(let x=26;x<230;x+=42)g.fillRect(x,y,26,32);g.fillRect(84,22,88,26);g.globalCompositeOperation='source-over';stains(g,0,'#000',0);g.globalAlpha=.3;g.fillStyle='#000';g.fillRect(0,60,256,3);g.globalAlpha=1},
 nylon(g){fill(g,'#dfe1e0');for(let x of [0,126,250]){g.globalAlpha=.4;g.fillStyle='#4e5456';g.fillRect(x,0,5,256)}g.globalAlpha=1;creases(g,16,.13,120);stains(g,9,'#6d5f49',.5)},
 leaf(g){fill(g,'#fff')},
 rug(g){fill(g,'#6b3a34');for(let [m,c] of [[10,'#c2a676'],[18,'#2e3a4c'],[34,'#a98d61'],[42,'#5b2f2c']]){g.fillStyle=c;g.fillRect(m,m,256-2*m,256-2*m)}for(let x=64;x<210;x+=32)for(let y=64;y<210;y+=32){g.fillStyle=(x+y)%64?'#c2a676':'#34455a';g.save();g.translate(x,y);g.rotate(PI/4);g.fillRect(-8,-8,16,16);g.restore()}speckle(g,5200,['#38241f','#8d7560'],.5);stains(g,8,'#2d2620',.45)}}
function picture(){
 let c=document.createElement('canvas');c.width=c.height=1024;let g=c.getContext('2d')
 TILE.forEach((k,i)=>{g.save();g.translate(i%4*256,Math.floor(i/4)*256);g.beginPath();g.rect(0,0,256,256);g.clip();PAINT[k](g);g.restore()})
 let t=CITY.drawnOnce(new T.CanvasTexture(CITY.halved(c)));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.flipY=false;if(CITY.small)renderer.initTexture(t);return t}
const cloth=new T.MeshStandardMaterial({map:picture(),vertexColors:true,roughness:.93,envMapIntensity:.45,side:T.DoubleSide,alphaTest:.5})

// ---------------------------------------------------------------- shapes
// Everything is made of patches: a function of u and v from 0 to 1 gives a point [to the side, up, ahead] in the grid of the
// piece being built. Heights count from the ground under each corner, so all of it follows the slope.
let bin,at_
const fresh=()=>({p:[],n:[],u:[],c:[],i:[]})
const piece=(x,z,r,fn)=>{let s=sin(r),c=cos(r);at_=(a,b)=>[x+c*a+s*b,z-s*a+c*b];at_.turn=(a,b)=>[c*a+s*b,c*b-s*a];fn()}
const tone=new T.Color()
function patch(fn,nu,nv,tile,tint=0xffffff,{su=1,sv=1,shade=true}={}){
 let k=TILE.indexOf(tile),U=k%4*.25,V=Math.floor(k/4)*.25,first=bin.p.length/3,Q=[],e1=new T.Vector3(),e2=new T.Vector3()
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)Q.push(new T.Vector3(...fn(i/nu,j/nv)))
 let q=(i,j)=>Q[clamp(j,0,nv)*(nu+1)+clamp(i,0,nu)];tone.set(tint)
 for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
  let p=q(i,j),[x,z]=at_(p.x,p.z);e1.subVectors(q(i+1,j),q(i-1,j));if(e1.lengthSq()<1e-9){let k=j?j-1:1;e1.subVectors(q(i+1,k),q(i-1,k))} // where it comes to a point
  e1.cross(e2.subVectors(q(i,j+1),q(i,j-1))).normalize();let [a,b]=at_.turn(e1.x,e1.z)
  bin.p.push(x,p.y+(bin.raw?0:gnd(x,z)),z);bin.n.push(a,e1.y,b)
  bin.u.push(U+.006+.238*clamp(i/nu*su,0,1),V+.006+.238*clamp(j/nv*sv,0,1))
  let s=shade&&!bin.raw?.62+.38*smooth(p.y/.45):1;bin.c.push(tone.r*s,tone.g*s,tone.b*s)
  if(i<nu&&j<nv){let o=first+j*(nu+1)+i,w=nu+1;bin.i.push(o,o+1,o+w,o+1,o+w+1,o+w)}}}
const lerp3=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t)
const sheet4=(a,b,c,d,tile,tint,o={})=>patch((u,v)=>lerp3(lerp3(a,b,u),lerp3(d,c,u),v),o.nu||1,o.nv||1,tile,tint,o) // four corners, going round
// a box on its foot, w by h by d, turned about the foot by rx, ry and rz
const spun=new T.Euler(),bend=new T.Vector3()
function box9(a,y,b,w,h,d,tile,tint,[rx,ry,rz]=[0,0,0]){
 spun.set(rx,ry,rz);let P=(i,j,k)=>{bend.set(i*w/2,j*h,k*d/2).applyEuler(spun);return [a+bend.x,y+bend.y,b+bend.z]}
 for(let s of [-1,1]){sheet4(P(-1,1,s),P(1,1,s),P(1,0,s),P(-1,0,s),tile,tint);sheet4(P(s,1,-1),P(s,1,1),P(s,0,1),P(s,0,-1),tile,tint)}
 sheet4(P(-1,1,-1),P(1,1,-1),P(1,1,1),P(-1,1,1),tile,tint)}
function rod(p,q,r,tint,n=6,tile='plain'){
 let d=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize(),a=new T.Vector3(Math.abs(d.y)>.9?1:0,Math.abs(d.y)>.9?0:1,0).cross(d).normalize(),b=new T.Vector3().crossVectors(d,a)
 patch((u,v)=>{let s=sin(u*2*PI)*r,c=cos(u*2*PI)*r,m=lerp3(p,q,v);return [m[0]+a.x*c+b.x*s,m[1]+a.y*c+b.y*s,m[2]+a.z*c+b.z*s]},n,1,tile,tint)}
const wire=(points,r,tint,n=4)=>{for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,tint,n)}
// turned on a wheel: [radius, height] from the foot up
const turned_=(a,y,b,line,tile,tint,n=12)=>patch((u,v)=>{let k=v*(line.length-1),i=Math.min(line.length-2,Math.floor(k)),[r,h]=line[i],[R,H]=line[i+1],f=k-i;r+=(R-r)*f;return [a+r*sin(u*2*PI),y+h+(H-h)*f,b+r*cos(u*2*PI)]},n,line.length-1,tile,tint)
// something soft and full, tied or folded at the top: half sizes w, h, d
function lump(a,y,b,w,h,d,tile,tint,dent=.12){
 let o=[1,2,3,4].map(()=>luck()*6);patch((u,v)=>{let t=u*2*PI,f=v*PI,k=1+dent*(sin(t*3+o[0]+f*2)*.5+sin(t*5+o[1])*.3+sin(f*6+o[2]+t)*.35),r=Math.pow(sin(f),.75)*k,Y=-cos(f)*h*(1+dent*.4*sin(t*2+o[3]));return [a+w*r*cos(t),y+Math.max(0,h*.86+Y),b+d*r*sin(t)]},14,9,tile,tint)}
// the checked bag that everybody moves house with: a soft box with a zip and two handles
function holdall(a,y,b,w,h,d,tint=0xffffff){let o=luck()*6;patch((u,v)=>{let t=u*2*PI,f=(v-.5)*PI,e=p=>Math.sign(p)*Math.pow(Math.abs(p),.42),k=1+.035*sin(t*3+o+f*2)+.03*sin(f*5+t*2+o);return [a+w*e(cos(f))*e(cos(t))*k,y+h*(1+e(sin(f))*(.96+.05*sin(t*2+o))),b+d*e(cos(f))*e(sin(t))*k]},20,12,'check',tint)
 for(let s of [-1,1])wire([[a-w*.4,y+h*1.9,b+s*d*.5],[a-w*.3,y+h*2+.07,b+s*d*.75],[a+w*.3,y+h*2+.05,b+s*d*.8],[a+w*.4,y+h*1.9,b+s*d*.5]],.009,0x34507e)}
const refuse=(a,b,s,tint=0x2c2e30)=>{lump(a,0,b,.29*s,.27*s,.27*s,'bag',tint,.34);turned_(a,.5*s,b,[[.05*s,0],[.028*s,.05*s],[.075*s,.12*s]],'bag',tint,7)}
const bottle=(a,y,b,s,tint)=>turned_(a,y,b,[[0,0],[.045*s,0],[.045*s,.2*s],[.016*s,.27*s],[.016*s,.31*s],[0,.31*s]],'plain',tint,7)
const canister=(a,y,b,tint)=>{box9(a,y,b,.19,.27,.13,'plain',tint);turned_(a+.05,y+.27,b,[[.026,0],[.026,.04],[0,.04]],'plain',0x3b6ea5,7)}
const bucket=(a,b,tint,s=1)=>{turned_(a,0,b,[[0,.01],[.11*s,.01],[.145*s,.26*s],[.155*s,.262*s],[.14*s,.255*s],[.12*s,.17*s],[0,.17*s]],'plain',tint,14)}
const shoe=(a,b,r,tint)=>{for(let s of [-1,1]){let A=a+s*.07*cos(r),B=b-s*.07*sin(r);patch((u,v)=>{let t=u*2*PI,k=v*PI/2,l=.14*cos(k),w=.047*cos(k)*(1-.18*sin(t)),e=l*sin(t),f=w*cos(t);return [A+e*sin(r)+f*cos(r),.075*sin(k)*(sin(t)<0?1.25:.85),B+e*cos(r)-f*sin(r)]},9,3,'plain',tint)}}
const tyre=(a,y,b)=>patch((u,v)=>{let t=u*2*PI,f=v*2*PI,r=.215+.075*cos(f);return [a+r*cos(t),y+.08+.075*sin(f),b+r*sin(t)]},16,7,'plain',0x26272a)
function crate(a,b,r,tint,y=0){let h=.29;piece9(a,b,r,(P)=>{for(let s of [-1,1]){sheet4(P(-.2,y+h,s*.15),P(.2,y+h,s*.15),P(.2,y,s*.15),P(-.2,y,s*.15),'crate',tint);sheet4(P(s*.2,y+h,-.15),P(s*.2,y+h,.15),P(s*.2,y,.15),P(s*.2,y,-.15),'crate',tint)}sheet4(P(-.2,y+.02,-.15),P(.2,y+.02,-.15),P(.2,y+.02,.15),P(-.2,y+.02,.15),'plain',tint)})}
const piece9=(a,b,r,fn)=>{let s=sin(r),c=cos(r);fn((i,j,k)=>[a+c*i+s*k,j,b-s*i+c*k])} // a grid within the grid
// the white plastic chair that is everywhere in the country
function chair(a,b,r,tint=0xd9d6cc){piece9(a,b,r,P=>{
 patch((u,v)=>P((u-.5)*.44,.43-.025*sin(u*PI)*sin(v*PI),(v-.5)*.42),4,3,'plain',tint)
 for(let i=0;i<5;i++){let x=-.18+i*.09;patch((u,v)=>P((x+(u-.5)*.058)*(1+.08*v),.46+v*.38,-.2-.11*v-.03*(1-(x/.2)**2)),1,3,'plain',tint)}
 patch((u,v)=>P((u-.5)*.48,.82+v*.06,-.31-.03*(1-(2*u-1)**2)),6,1,'plain',tint)
 for(let s of [-1,1]){rod(P(s*.24,0,.22),P(s*.2,.43,.19),.02,tint,5);rod(P(s*.25,0,-.27),P(s*.2,.43,-.19),.02,tint,5);rod(P(s*.225,.4,.2),P(s*.25,.64,.17),.018,tint,5);patch((u,v)=>P(s*(.225+u*.055),.645,.2-v*.46),1,3,'plain',tint)}})}
function mattress(a,b,r,w,l,y,tint=0xffffff){piece9(a,b,r,P=>{let h=.13,q=(u,v,t)=>P((u-.5)*w,y+t*h-.018*sin(u*PI)*sin(v*PI)*t,(v-.5)*l);patch((u,v)=>q(u,v,1),5,8,'mattress',tint)
 for(let s of [0,1]){patch((u,v)=>q(u,s,1-v),5,1,'mattress',tint,{sv:.15});patch((u,v)=>q(s,u,1-v),8,1,'mattress',tint,{sv:.15})}})}
const flat9=(a,b,r,w,l,y,tile,tint,curl=.02)=>piece9(a,b,r,P=>patch((u,v)=>P((u-.5)*w,y+curl*Math.max(0,Math.abs(2*u-1)*Math.abs(2*v-1)-.4)+.004*sin(u*9+v*7),(v-.5)*l),6,6,tile,tint))
function pallet(a,b,r){piece9(a,b,r,P=>{for(let i=-2;i<=2;i++)sheet4(P(-.6,.14,i*.23-.09),P(.6,.14,i*.23-.09),P(.6,.14,i*.23+.09),P(-.6,.14,i*.23+.09),'planks',0xb9a98f,{sv:.16});for(let s of [-.5,0,.5])for(let e of [-1,1])sheet4(P(s-.05,.14,e*.55),P(s+.05,.14,e*.55),P(s+.05,0,e*.55),P(s-.05,0,e*.55),'planks',0x8d7f69);for(let e of [-1,1])sheet4(P(e*.6,.14,-.55),P(e*.6,.14,.55),P(e*.6,.09,.55),P(e*.6,.09,-.55),'planks',0x9d8e76,{sv:.2})})}
// a small dome tent, with its door ahead and a sheet of plastic tied over it against the rain
function tent(w,h,tint,over){
 let dome=(t,f,out=0)=>{let c=cos(t),s=sin(t),R=w/2/Math.pow(c**4+s**4,.25)*(1-.07*cos(4*t)*cos(4*t)*(cos(4*t)>0?1:0)*sin(f*2)),r=R*Math.pow(sin(f),.8)+out;return [r*s,h*Math.pow(cos(f),.9)+out,r*c]}
 patch((u,v)=>dome(u*2*PI,(1-v)*PI/2*.999+.001),32,8,'nylon',tint)
 // the way in: dark behind the zip, with one half rolled aside
 patch((u,v)=>{let t=(u-.5)*.62*(1-.55*v*v);return dome(t,PI/2-(.05+v*.74),.012)},6,6,'nylon',0x15171a,{shade:false})
 patch((u,v)=>{let t=.30*(1-.5*v*v)-u*.2*(1-v),q=dome(t,PI/2-(.03+v*.76),.03+.02*sin(u*8));return q},4,6,'nylon',tint)
 for(let e of [PI/4,3*PI/4])for(let s of [0,1])wire(Array.from({length:8},(_,i)=>dome(e+s*PI,PI/2*(1-i/7),.008)),.008,0x3a3d40)
 if(!over)return
 patch((u,v)=>{let a=(u-.5)*w*1.12,b=-.12*w+(v-.5)*w*.95,t=Math.atan2(a,b),d=hypot(a,b),lo=0,hi=PI/2;for(let i=0;i<14;i++){let m=(lo+hi)/2,q=dome(m?t:0,m);hypot(q[0],q[2])<d?lo=m:hi=m}
  let y=lo>1.56?0:dome(t,lo)[1];return [a,Math.max(.3-.25*Math.max(0,d/w-.52),y)+.045+.008*sin(a*17)*sin(b*13),b]},20,18,'sheet',over)
 for(let s of [-1,1])for(let e of [-.58,.33]){rod([s*w*.55,.34,e*w],[s*(w*.55+.42),.02,e*w*1.12],.005,0xc9c2ae,3);box9(s*(w*.55+.44),0,e*w*1.14,.21,.09,.1,'plain',0x8c5a48,[0,e*3,0])}}
// boards, card and a plastic sheet on four posts: w wide, d deep, open in front
function shelter(w,d,h,sheet){
 for(let s of [-1,1])for(let e of [-1,1])rod([s*w/2,-.05,e*d/2],[s*w/2+between(-.03,.03),h+(e<0?-.16:.02),e*d/2],.035,0xa08a6c,6,'ply')
 let y=b=>h-.08+b/d*.17
 let wall=(P,l,list)=>{let x=-l/2;for(let [part,tile,tint,top] of list){let m=part*l,a=x-.03,b=x+m+.03,o=between(.004,.03),lean=between(-.02,.03);sheet4(P(a,top,o+lean),P(b,top+between(-.05,.05),o+lean),P(b,.01,o),P(a,.01,o),tile,tint,{nu:2,nv:2});x+=m}}
 wall((a,j,o)=>[a,j,-d/2-o],w,[[.42,'ply',0xc9bda6,h-.2],[.3,'planks',0xd2c4ab,h-.27],[.28,'card',0xffffff,h-.32]])
 wall((a,j,o)=>[-w/2-o,j,a],d,[[.5,'card',0xf0e6d2,h-.2],[.5,'ply',0x7f8f8a,h-.1]])
 wall((a,j,o)=>[w/2+o,j,a],d,[[.55,'ply',0xbfae93,h-.22],[.45,'card',0xe6d8c0,h-.14]])
 let W=w+.5,D=d+.6;patch((u,v)=>{let a=(u-.5)*W,b=(v-.5)*D,over=Math.max(0,Math.abs(a)-w/2-.02)+Math.max(0,-b-d/2-.02),ends=Math.max(0,b-d/2-.02);return [a-Math.sign(a)*Math.max(0,Math.abs(a)-w/2)*.75,y(b)+.03-over*1.25-ends*.35-.075*sin(clamp(a/w+.5,0,1)*PI)*sin(clamp(b/d+.5,0,1)*PI)+.012*sin(a*11+b*3)*sin(b*9),b]},16,12,'sheet',sheet)
 // a blanket for a door, drawn to one side
 patch((u,v)=>[w/2-.06-u*w*.36*(1-.25*v),(h-.02)*(1-v)+.04*v,d/2+.045*sin(u*22+v)*(.4+v)],14,6,'warm',0xe2d6cc)
 tyre(-w*.22,y(-.3)-.02,-.35);for(let [a,b] of [[.7,.4],[.2,-.7],[-.9,.6]])box9(a,y(b)-.02,b,.21,.09,.1,'plain',0x8c5a48,[0,a*2,0])}
function trolley(load){ // from a supermarket, for what the depot pays for
 let S=0x9aa0a4,y0=.42,y1=.96
 for(let s of [-1,1]){sheet4([s*.28,y1,.46],[s*.27,y1,-.42],[s*.22,y0,-.36],[s*.22,y0,.34],'mesh',S);rod([s*.28,y1,.46],[s*.27,y1,-.42],.011,S,5);rod([s*.22,y0,.34],[s*.22,y0,-.36],.011,S,5)
  wire([[s*.27,1.03,-.5],[s*.25,.62,-.42],[s*.24,.2,-.4],[s*.2,.14,.36]],.013,S,5);rod([s*.24,.2,-.38],[s*.22,y0,.2],.012,S,5)
  for(let b of [-.38,.35])patch((u,v)=>{let t=u*2*PI,r=.055*[0,1,1,0][Math.round(v*3)];return [s*.21+(v<.5?-.013:.013),.057+r*sin(t),b+r*cos(t)]},9,3,'plain',0x2a2c2e)}
 for(let [b,w,W] of [[.4,.22,.28],[-.39,.22,.27]]){let e=b>0?1:-1;sheet4([-W,y1,b+e*.05],[W,y1,b+e*.05],[w,y0,b-e*.04],[-w,y0,b-e*.04],'mesh',S);rod([-W,y1,b+e*.05],[W,y1,b+e*.05],.011,S,5)}
 sheet4([-.22,y0,-.36],[.22,y0,-.36],[.22,y0,.34],[-.22,y0,.34],'mesh',S);rod([-.27,1.03,-.5],[.27,1.03,-.5],.017,0x8f2f2c,6);load()}
const clothes={ // on a line from p to q, at t of the way: shirt, trousers or a cloth of so many metres
 hang(p,q,t,w,h,tile,tint,cut){let l=hypot(q[0]-p[0],q[2]-p[2]),a=lerp3(p,q,t),dx=(q[0]-p[0])/l,dz=(q[2]-p[2])/l,top=x=>{let k=clamp(t+x/l,0,1);return p[1]+(q[1]-p[1])*k-.13*4*k*(1-k)}
  let P=(x,y)=>{let f=.035*sin(x*13+t*9)*(.3+-y*.9);return [a[0]+dx*x-dz*f,top(x)+y,a[2]+dz*x+dx*f]};for(let [x0,x1,X0,X1,y0,y1] of cut||[[-w/2,w/2,-w/2,w/2,0,-h]])patch((u,v)=>P((x0+(x1-x0)*u)*(1-v)+(X0+(X1-X0)*u)*v,y0+(y1-y0)*v),7,5,tile,tint,{shade:false})},
 shirt:[[-.23,.23,-.22,.22,0,-.62],[-.23,-.2,-.42,-.27,-.01,-.26],[.2,.23,.27,.42,-.01,-.26]],
 trousers:[[-.19,.19,-.21,.21,0,-.2],[-.21,-.015,-.2,-.05,-.2,-.92],[.015,.21,.05,.2,-.2,-.92]]}

// ---------------------------------------------------------------- the two places
const FIRE=[4460.4,1213.2],POT=.5
const BED={x:4455.1,z:1211.1,r:-.35,w:.95,l:1.95,y:.03}, DAYBED={x:4201.2,z:1126.2,r:1.68,w:.9,l:1.9,y:.14}
const LINE=[[4203.6,1.72,1128.3],[4204.6,1.66,1132.6]]
const edges=[] // what cars, walkers and the tikkops go round: [x, z, x, z, half as wide]
const block=(x,z,r,w,l,m=.06)=>{let s=sin(r),c=cos(r),q=[[-w,-l],[w,-l],[w,l],[-w,l]].map(([a,b])=>[x+(c*a+s*b)/2,z+(c*b-s*a)/2]);q.forEach((p,i)=>edges.push([...p,...q[(i+1)%4],m]))}
const post=(x,z,r)=>edges.push([x,z,x,z,r])
function strand(loose){ // Nelson Mandela Boulevard, between the first pillars south of Strand Street
 piece(4464.7,1209.25,-PI/2,()=>{shelter(2.3,2.7,1.62,0x3f6f9c);mattress(.35,-.35,0,.95,1.9,.02);flat9(-.75,.1,.1,.7,1.9,.012,'card',0xffffff)
  patch((u,v)=>[.35+(u-.5)*1.02,.155+.05*Math.max(0,sin(u*7+v*5))*sin(v*PI)-.1*Math.max(0,Math.abs(2*u-1)-.9)*9,-.1+(v-.5)*1.15],12,10,'grey',0xffffff);lump(.35,.14,-1.1,.27,.07,.17,'plain',0xb9b3a4,.1)
  holdall(-.85,0,-1,.27,.2,.17);holdall(-.82,.4,-1.02,.25,.12,.16,0xffd9d9)});block(4464.7,1209.25,-PI/2,2.3,2.7)
 piece(4456.6,1217.6,.72,()=>{tent(2.05,1.22,0x6d8f86,0xb9c1c4);shoe(.62,1.28,.4,0x5a4a3e);flat9(0,1.32,0,1,.6,.012,'card',0xe8dcc8)});block(4456.6,1217.6,.72,1.95,1.95)
 piece(...FIRE,0,()=>{ // half a drum with holes, a grid and the pot
  turned_(0,0,0,[[.27,.0],[.275,.17],[.268,.18],[.272,.36],[.255,.36],[.25,.26],[0,.25]],'plain',0x4a3a32,18);for(let i=-3;i<=3;i++)rod([i*.07,.372,-Math.sqrt(.08-(i*.07)**2)],[i*.07,.372,Math.sqrt(.08-(i*.07)**2)],.006,0x2b2c2e,4)
  turned_(.02,.38,.01,[[0,0],[.12,.0],[.155,.05],[.15,.15],[.158,.16],[.145,.155],[.142,.11],[0,.11]],'plain',0x34363a,16);patch((u,v)=>[.02+.14*v*sin(u*2*PI),.492,.01+.14*v*cos(u*2*PI)],12,1,'plain',0x8a5a2c,{shade:false});for(let s of [-1,1])wire([[.02+s*.155,.49,-.03],[.02+s*.2,.505,-.02],[.02+s*.2,.505,.04],[.02+s*.155,.49,.05]],.007,0x34363a)
  for(let [a,b,r] of [[.62,-.28,.4],[.7,-.2,.9],[.6,-.12,.1]])rod([a-.24*cos(r),.04,b+.24*sin(r)],[a+.24*cos(r),.05,b-.24*sin(r)],.028,0x7d6a52,6,'planks');rod([.5,.03,-.3],[.86,.1,.02],.024,0x8f7a5e,6,'planks')
  flat9(0,0,0,.95,.95,.008,'plain',0x3a3632,0)});post(...FIRE,.3)
 // seats round it. The table is a cable reel
 let seat=(x,z)=>{let r=Math.atan2(FIRE[0]-x,FIRE[1]-z);return r}
 piece(4461.6,1214.35,seat(4461.6,1214.35),()=>chair(0,0,0));post(4461.6,1214.35,.26)
 piece(4461.2,1212.0,seat(4461.2,1212.0),()=>{crate(0,0,.05,0x9c3b34);box9(0,.29,0,.44,.1,.36,'card',0xffffff,[0,.1,0]);sheet4([-.22,.43,-.18],[.22,.43,-.18],[.22,.43,.18],[-.22,.43,.18],'warm',0xffffff)});post(4461.2,1212,.24)
 piece(4458.9,1213.75,seat(4458.9,1213.75),()=>{turned_(0,0,0,[[.16,0],[.165,.12],[.158,.13],[.165,.27],[.158,.28],[.165,.41],[.15,.42],[0,.42]],'plain',0xd8d4c6,14)});post(4458.9,1213.75,.2)
 piece(4462.9,1212.7,.3,()=>{turned_(0,0,0,[[.24,0],[.24,.035],[.1,.04],[.1,.36],[.24,.365],[.24,.4],[0,.4]],'planks',0xc6b699,16);for(let [a,b] of [[-.1,.05],[.02,-.1]])turned_(a,.4,b,[[0,0],[.032,0],[.04,.09],[.036,.09],[.03,.02],[0,.02]],'plain',a<0?0x3f6da0:0xc8c4b8,8);bottle(.12,.4,.07,.9,0x9fb39a);canister(.02,0,.38,0xd5dde0);canister(-.24,0,.36,0xc9d3d8)});post(4462.9,1212.7,.24)
 // what he sorts for the depot
 piece(4463.9,1217.3,1.15,()=>{trolley(()=>{lump(0,.44,.12,.21,.33,.22,'bag',0xb9c4c8,.2);lump(-.02,.46,-.22,.2,.28,.16,'bag',0x34373a,.2);for(let i=0;i<4;i++)sheet4([-.2+i*.012,1.32-.05*i,.3+i*.022],[.24,1.28-.04*i,.33+i*.022],[.2,.46,.27+i*.02],[-.2,.46,.27+i*.02],'card',i%2?0xe6d6bd:0xffffff)});block9(0,0,.6,1.05)
  refuse(-.95,.1,1.05,0xaebabf);refuse(-1.35,-.3,.95);refuse(-1.05,-.6,.85,0x3a4650);for(let i=0;i<5;i++)flat9(.95+between(-.05,.05),.1+between(-.05,.05),between(-.15,.15),.72,1,.015+i*.022,'card',i%2?0xe8dac4:0xffffff,.03)
  for(let [a,b,t] of [[-.62,.62,0x8fae96],[-.48,.8,0xb7c4c9],[-.78,.86,0x7a5a3a]])bottle(a,0,b,1,t)})
 // a bed of card and foam behind the second pillar, out of the wind
 piece(BED.x,BED.z,BED.r,()=>{flat9(0,0,.03,1.25,2.2,.012,'card',0xf2e6d2);mattress(0,0,0,BED.w,BED.l,BED.y-.01);lump(.04,BED.y+.1,-.74,.27,.075,.17,'plain',0x8d8478,.1);shoe(.8,-.75,.3,0x3e4247);holdall(-.85,0,-.85,.18,.17,.26);bottle(.58,0,-1,1,0xa9bcc4)});block(BED.x,BED.z,BED.r,.95,1.95)
 piece(4454.0,1215.2,.4,()=>{bucket(0,0,0x3b6ea5);bucket(.36,.1,0xb8b4a8,.9);rod([.7,0,-.1],[.78,1.25,-.42],.013,0xa8895c,6,'planks');box9(.69,0,-.09,.32,.09,.05,'plain',0x9a7a45,[-.2,.3,0])});post(4454.15,1215.2,.25)}
const block9=(a,b,w,l)=>{let [x,z]=at_(a,b),[u,v]=at_.turn(0,1);block(x,z,Math.atan2(u,v),w,l)}
function barnard(loose){ // Christiaan Barnard Street, where the bridge comes down behind the Good Hope Centre
 piece(4200.7,1131.7,-.1,()=>{tent(2.15,1.25,0x8f6a55,0x4f7a5a);shoe(-.6,1.36,.2,0x2f3136);flat9(0,1.4,.04,1.1,.7,.012,'rug',0xffffff)});block(4200.7,1131.7,-.1,2.05,2.05)
 piece(DAYBED.x,DAYBED.z,DAYBED.r,()=>{for(let e of [-.5,.5])pallet(0,e*.98,PI/2);mattress(0,0,0,DAYBED.w,DAYBED.l,DAYBED.y,0xe6e0d6);lump(0,DAYBED.y+.11,-.78,.27,.08,.17,'plain',0x7f8c96,.1);crate(.85,-.7,.1,0x3f6d58);turned_(.83,.29,-.72,[[0,0],[.035,0],[.043,.1],[.038,.1],[.03,.02],[0,.02]],'plain',0xc9c2b2,8);flat9(.86,-.6,.3,.2,.27,.3,'paper',0xffffff)});block(DAYBED.x,DAYBED.z,DAYBED.r,1.1,1.95)
 piece(4198.2,1129.9,-2.2,()=>chair(0,0,0,0xcfcabd));post(4198.2,1129.9,.26)
 piece(4197.7,1130.9,.4,()=>{crate(0,0,0,0x4a6d9a);for(let i=0;i<4;i++)flat9(between(-.02,.02),0,between(-.2,.2),.27,.21,.3+i*.018,i%2?'paper':'plain',[0xffffff,0x7b3f3a,0xf0ead8,0x3d566e][i],0)});post(4197.7,1130.9,.24)
 piece(4203.2,1134.6,2.4,()=>{turned_(0,0,.62,[[0,.01],[.23,.01],[.3,.17],[.315,.175],[.295,.165],[.265,.12],[0,.12]],'plain',0xb14a43,18);patch((u,v)=>[.262*v*sin(u*2*PI),.13+.012*sin(u*19)*v*(1-v),.62+.262*v*cos(u*2*PI)],14,2,'sheet',0xc3ccd0,{shade:false});lump(.12,.08,.66,.12,.05,.1,'plain',0x6f7f93,.3);bucket(-.55,.55,0xc9c5b8);canister(-.5,0,.2,0xd5dde0);lump(.62,0,.4,.22,.14,.2,'plain',0x7a6a72,.22)});{let s=sin(2.4),c=cos(2.4);post(4203.2+.62*s,1134.6+.62*c,.3)}
 piece(4198.0,1133.6,2.0,()=>{holdall(0,0,0,.28,.21,.17);holdall(.62,0,.1,.24,.17,.17,0xffdcdc)});post(4198,1133.6,.25)
 // the washing, from the pillar to a pole in a tin of cement
 piece(0,0,0,()=>{let [p,q]=LINE;rod([q[0],0,q[2]],[q[0]+.03,1.86,q[2]],.022,0x8c7658,6,'planks');turned_(q[0],0,q[2],[[0,0],[.13,0],[.13,.24],[0,.24]],'plain',0x9a958a,12)
  bin=loose;wire(Array.from({length:9},(_,i)=>{let t=i/8,a=lerp3(p,q,t);return [a[0],a[1]-.13*4*t*(1-t),a[2]]}),.004,0xd8d2c0,3)
  clothes.hang(p,q,.2,.5,.6,'plain',0x8a4a44,clothes.shirt);clothes.hang(p,q,.42,.5,.9,'plain',0x55677c,clothes.trousers);clothes.hang(p,q,.7,1.05,1.0,'grey',0xffffff)});post(LINE[1][0],LINE[1][2],.13)}

const still=(b,solid_)=>{let g=new T.BufferGeometry();for(let [k,v,n] of [['position',b.p,3],['normal',b.n,3],['uv',b.u,2],['color',b.c,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,n));g.setIndex(b.i);g.computeBoundingSphere()
 let o=new T.Mesh(g,cloth);o.boundingSphere=g.boundingSphere.clone();o.castShadow=o.receiveShadow=true;if(b.raw){o.userData.solid=false;return o}
 o.userData.still=true;if(!solid_)foliageSet.add(g);S.add(o);sectors.push([o,.55]);return o}
for(let place of [strand,barnard]){let hard=fresh(),loose=fresh();bin=hard;place(loose);still(hard,true);if(loose.p.length)still(loose,false)}
for(let e of edges)solid(...e,false)
const held=fn=>{bin=Object.assign(fresh(),{raw:true});piece(0,0,0,fn);let o=still(bin);o.visible=false;S.add(o);handheld.push(o);return o}

// ---------------------------------------------------------------- the fire
{
 let [x,z]=FIRE,y=gnd(x,z),c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d'),f=g.createRadialGradient(32,32,0,32,32,32);for(let i=0;i<=8;i++)f.addColorStop(i/8,`rgba(255,255,255,${(1-i/8)**2})`);g.fillStyle=f;g.fillRect(0,0,64,64)
 let map=new T.CanvasTexture(c),coal=new T.Mesh(new T.CircleGeometry(.24,14).rotateX(-PI/2).translate(x,y+.3,z),new T.MeshBasicMaterial({color:0xff5a1c}))
 coal.userData.still=true;S.add(coal);sectors.push([Object.assign(coal,{boundingSphere:new T.Sphere(new T.Vector3(x,y,z),.3)}),.12])
 let shine=new T.Mesh(new T.CircleGeometry(3.2,28).rotateX(-PI/2).translate(x,y+.035,z),new T.MeshBasicMaterial({map,color:0xffa056,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6})),halo=new T.Sprite(new T.SpriteMaterial({map,color:0xff9a4c,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}))
 {let p=shine.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,gnd(p.getX(i),p.getZ(i))+.035)}
 halo.position.set(x,y+.42,z);halo.scale.setScalar(1.5)
 let puffs=Array.from({length:9},(_,i)=>{let o=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,opacity:0}));o.material.rotation=i*2.4;return o})
 for(let o of [shine,halo,...puffs]){o.userData.solid=false;coal.add(o)}
 // the smoke goes up past the pot and off with the wind, one puff after the other
 coal.onBeforeRender=()=>{let t=performance.now()/1000,flick=.82+.1*sin(t*9.1)+.08*sin(t*23.7);coal.material.color.set(0xff5a1c).multiplyScalar(flick*(1+.5*night));shine.material.opacity=.3*night*flick;halo.material.opacity=(.02+.26*night)*flick
  puffs.forEach((o,i)=>{let k=(t/5.4+i/9)%1,h=k*2.6;o.position.set(x+.13*sin(i*4)+k*k*-.9,y+.5+h,z+.2*cos(i*7)*k-k*k*.7);o.scale.setScalar(.18+k*.95);o.material.opacity=.11*Math.min(1,k*7)*(1-k)**1.3;o.material.color.setScalar(.8-.62*night)})}}

// ---------------------------------------------------------------- the people
// kind: how they sit, stand or lie. does: what their hands are at. says: which greeting. look: the body
REST.squat={hip:.3,back:[0,.82,.56],thigh:[.24,.36,.9],shin:[-.06,-.95,-.3],upper:[.16,-.7,.7],fore:[-.1,-.5,.86],look:.42}
const toFire=(x,z)=>Math.atan2(FIRE[0]-x,FIRE[1]-z)
const WHO=[
 {at:[4461.6,1214.35],r:toFire(4461.6,1214.35),look:33,kind:'seat',does:'warm',says:'hello'},
 {at:[4461.2,1212],r:toFire(4461.2,1212),look:34,kind:'seat',does:'stir',says:'hello'},
 {at:[4458.9,1213.75],r:toFire(4458.9,1213.75),look:37,kind:'seat',does:'hug',says:'molo'},
 {at:[4463.35,1217.95],r:1.95,look:35,kind:'stand',does:'sort',says:'molo'},
 {at:[BED.x,BED.z],r:BED.r,look:31,kind:'side',does:'sleep',bed:BED},
 {at:[4198.2,1129.9],r:-2.2,look:Math.random()<.5?36:33,kind:'seat',does:'read',says:'hello'}, // the City counted one white person in twenty
 {at:[4203.2,1134.6],r:2.4,look:32,kind:'squat',does:'wash',says:'molo'},
 {at:[DAYBED.x,DAYBED.z],r:DAYBED.r,look:30,kind:'lie',does:'doze',lift:DAYBED.y+.12}]
const {reach}=CITY.combat,hand=new T.Vector3(),pole=new T.Vector3(),tilt=new T.Quaternion(),SIDE=new T.Vector3(1,0,0),UP=new T.Vector3(0,1,0)
// Where the hands go, from the middle of the shoulders: [to its own side, up, ahead], the left one, then the right one, and how
// far the head is bent. Nothing leaves an arm as it is.
const DOES={
 warm(t){let rub=smooth(sin(t*.37)*4-1.6),o=[.1-.055*rub,-.3+.012*sin(t*7)*rub,.42+.03*sin(t*7)*rub];return [o,[.1-.055*rub,-.3-.012*sin(t*7)*rub,.42-.03*sin(t*7)*rub],.22]},
 stir(t){let on=smooth(sin(t*.23)*5+2.2);return [null,on>.02?[.02+.05*sin(t*3.2),-.33,.5+.05*cos(t*3.2),on]:null,.3]},
 hug(t){return [[-.09,-.22,.2],[-.07,-.17,.24],.16+.06*sin(t*.3)]},
 sort(t){let k=t%4.6,go=smooth(k/1.1)*(1-smooth((k-2.1)/1.2)),far=[.16,-.34,.5],low=[.3,-.5,.12];return [[.08,-.33,.42+.02*sin(t*2)],low.map((v,i)=>v+(far[i]-v)*go+(i===1?.2*Math.sin(PI*go):0)),.42]},
 read(t){let turn=Math.max(0,sin(clamp((t%19-17)/1.6,0,1)*PI));return [[.17,-.29,.33],[.17-.22*turn,-.29+.03*turn,.33+.05*turn],.36]},
 wash(t){let s=sin(t*6.5)*smooth(sin(t*.6)*4+2.4);return [[.09,-.36,.35+.05*s],[.09,-.34,.35-.05*s],.35]},
 sleep:()=>[null,null,0],doze:()=>[null,null,0]}
const near=h=>hypot(h.x-person.x,h.z-person.z)
let quiet=0 // until then nobody else greets, so that they don't all talk at once
function limbs(h){ // asleep on one side, with the knees drawn up. The head lies behind, the face is to the left
 let {x,z,q,scale:k,body:{q:R}}=h,s=sin(h.r),c=cos(h.r),put=(i,a,y,b)=>q[i].set(x+c*a+s*b,y*k,z-s*a+c*b),len=(a,b)=>R[a].distanceTo(R[b]),walk=(i,[a,y,b],d,l)=>{let m=hypot(...d);let p=[a+d[0]/m*l*k,y+d[1]/m*l,b+d[2]/m*l*k];put(i,...p);return p}
 let B=.1,spine=len(0,1)*k,half=R[6].x,wide=R[12].x,air=.007*sin(performance.now()/1000*1.15);put(0,-.06,.19,B);put(1,.02,.225+air,B-spine);put(2,.06,.215,B-spine-len(1,2)*k)
 let hip=(n,y)=>{let p=[-.06,y,B];put(n?6:3,...p);return p}
 let a=walk(4,hip(0,.19+half),[.86,-.12,.42],len(3,4));walk(5,a,[-.62,-.22,.75],len(4,5));a=walk(7,hip(1,.19-half),[.7,.02,.68],len(6,7));walk(8,a,[-.55,-.02,.83],len(7,8))
 let S0=[.03,.225+wide*.92+air,B-spine+.03],S1=[.05,.1,B-spine+.02];put(9,...S0);put(12,...S1);a=walk(10,S0,[.75,-.62,.35],len(9,10));walk(11,a,[.5,-.5,-.66],len(10,11));a=walk(13,S1,[.9,-.1,-.1],len(12,13));walk(14,a,[.1,.1,-.95],len(13,14));h.flat=true}
// A blanket over somebody who lies still: as high as the body under it, falling off to the bed and to the ground
function cover({x,z,r,w,l,y},h){
 let N=26,M=34,W=1.5,L=1.72,s=sin(r),c=cos(r),A=i=>(i/N-.5)*W+.12,B=j=>-.4+j/M*L,H=[],bones=[[0,1,.17],[3,4,.1],[4,5,.075],[6,7,.1],[7,8,.075],[5,5,.2],[8,8,.2],[9,9,.21],[10,10,.2],[9,10,.135],[10,11,.1],[9,1,.16],[0,3,.13]]
 let own=h.q.map(p=>{let u=p.x-x,v=p.z-z;return [c*u-s*v,p.y+y+.12,s*u+c*v]})
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){let a=A(i),b=B(j),top=Math.abs(a)<w/2+.07&&b<l/2+.07?y+.155:.03
  for(let [m,n,R] of bones){let [ax,ay,az]=own[m],[bx,by,bz]=own[n],dx=bx-ax,dz=bz-az,t=clamp(((a-ax)*dx+(b-az)*dz)/(dx*dx+dz*dz||1),0,1),d=hypot(a-ax-t*dx,b-az-t*dz),o=R+.055;if(d<o)top=Math.max(top,ay+(by-ay)*t+Math.sqrt(o*o-d*d))}H.push(top)}
 let least=H.slice(),I=(i,j)=>H[clamp(j,0,M)*(N+1)+clamp(i,0,N)]
 for(let n=0;n<14;n++)for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){let q=j*(N+1)+i;H[q]=Math.max(H[q],I(i-1,j)-.085,I(i+1,j)-.085,I(i,j-1)-.08,I(i,j+1)-.08)}
 H=H.map((v,q)=>{let i=q%(N+1),j=(q-i)/(N+1);return Math.max(v-.012,least[q],(I(i-1,j)+I(i+1,j)+I(i,j-1)+I(i,j+1)+2*v)/6)})
 bin=fresh();piece(x,z,r,()=>patch((u,v)=>{let i=Math.round(u*N),j=Math.round(v*M);return [A(i)+.02*sin(j*.7),I(i,j)+.006*sin(i*1.3+j*.5)+.005*sin(j*1.9-i*.6),B(j)+.025*sin(i*.8)]},N,M,'grey',0xf2ece4,{shade:false}));bin.raw=true
 let o=still(bin);o.visible=false;S.add(o);handheld.push(o);return o}
const own={
 pose(h,dt){
  if(!h.body||h.hit)return
  let o=h.home9;o.t+=dt;if(o.kind==='side'){limbs(h);return}if(o.kind==='lie')return
  let {q,scale:k,body:B}=h,yaw=h.yaw,u=sin(yaw),w=cos(yaw),[l,r,nod]=DOES[o.does](o.t,h)
  // somebody comes by: they look up, and most of them say hello, once in a while
  let d=near(h),seen=walk&&d<7&&d>.3&&Math.abs(onfoot.hero.y-gnd(h.x,h.z))<2;o.met=clamp((o.met||0)+(seen&&o.t<(o.until??1e9)?dt*2.5:-dt*1.6),0,1);if(!seen&&d>14)o.until=undefined
  if(seen&&o.until===undefined){o.until=o.t+4+Math.random()*4;if(performance.now()>quiet&&(o.said||0)<o.t&&!CITY.combat.fighting().length&&Math.random()<.75){o.said=o.t+90;quiet=performance.now()+5000;setTimeout(()=>{if(!h.brawl&&!h.rag&&near(h)<11)CITY.tempers?.shout(h,o.says)},500)}}
  for(let [n,to] of [[0,l],[1,r]]){if(!to)continue
   let [a,y,f,m=1]=to,j=n?12:9,side=(n?1:-1)*a*k;hand.set(q[1].x+w*side+u*f*k,q[1].y+y*k,q[1].z-u*side+w*f*k);if(m<1)hand.lerp(q[j+2],1-m);let e=n?1:-1;pole.set(w*e*.75-u*.2,-1,-u*e*.75-w*.2);reach(q,j,hand.clone(),pole.clone(),B.upper*k,B.fore*k)}
  let turn=clamp(Math.atan2(sin(Math.atan2(person.x-h.x,person.z-h.z)-yaw),cos(Math.atan2(person.x-h.x,person.z-h.z)-yaw)),-1.15,1.15),m=smooth(o.met),idle=.16*sin(o.t*.4+h.step0)+(o.does==='hug'?.35*sin(o.t*.21):0)
  h.face.setFromAxisAngle(UP,yaw+idle*(1-m)+turn*m).multiply(tilt.setFromAxisAngle(SIDE,nod*(1-m)-(o.kind==='stand'?0:.2)*m))
  // two of them who fight are told to stop
  if((o.look=(o.look||0)-dt)<0){o.look=1.5+Math.random()*2;if(CITY.combat.fighting().length&&near(h)<22&&o.t>(o.told||0)&&Math.random()<.35){o.told=o.t+14;CITY.tempers?.shout(h,'enough')}}},
 bones(h){
  let o=h.home9,up=h.brawl||h.rag||h.tossed;h.lift=up?0:o.lift // on the bed, or on their feet beside it
  if(o.kind==='side'&&!up)fRot[2].premultiply(tilt.setFromAxisAngle(hand.subVectors(h.q[2],h.q[1]).normalize(),.8))}, // the face in the pillow
 hold(h){
  let o=h.home9;if(h.brawl||h.rag||h.hit)return
  if(o.cover)o.cover.visible=true
  if(o.item){let p=h.q[11],q=h.q[14],y=gnd(h.x,h.z);o.item.visible=true;o.item.position.set((p.x+q.x)/2,(p.y+q.y)/2+y,(p.z+q.z)/2);o.item.rotation.set(0,h.yaw,0)}}}
const spoon=held(()=>rod([0,.06,-.04],[0,-.26,.06],.008,0x9a7a50,5,'planks'))
const paper=held(()=>{for(let s of [-1,1])patch((u,v)=>{let a=s*u*.29;return [a,.2-v*.4,.03+.1*(1-u)*1+.055*v+.012*sin(u*9)]},6,3,'paper',0xffffff)})
paper.position.set(0,-50,0);spoon.position.set(0,-50,0)
Object.assign(own,{hold:(hold=>h=>{hold(h);let o=h.home9;if(o.does==='stir'&&!h.brawl&&!h.rag&&!h.hit&&DOES.stir(o.t)[1]){let q=h.q[14];spoon.visible=true;spoon.position.set(q.x,q.y+gnd(h.x,h.z),q.z);spoon.rotation.set(0,h.yaw,0)}})(own.hold)})
folkLoading?.then(async()=>{
 if(!folk.ready)return
 await unpackFolk(CITY.roughPack,30);CITY.roughPack=null
 if(CITY.small)for(let B of folk.slice(30,38))renderer.initTexture(B.lods[0].material.map) // they may not be seen for a long time: off to the graphics card, so that the page need not keep the pictures
 for(let {at:[x,z],r,look,kind,does,says,bed,lift} of WHO){
  let h={x,z,r,homeX:x,homeZ:z,homeLeg:0,span:0,dir:1,step:luck()*6,speed:1.2,run:false,idle:true,rest:kind==='side'?'lie':kind==='stand'?undefined:kind,bent:1,scale:between(.96,1.02),rag:null,q:Array.from({length:15},()=>new T.Vector3()),habits:{always:1},rank:0,peaceful:true,nature:'loud',manner:own}
  folkDeck.push(look);dressWalker(h);CITY.chasers.dress(h);h.girth=1;h.home9={t:luck()*30,kind,does,says,item:does==='read'?paper:null,lift:bed?bed.y+.12:lift||0}
  people.push(h);pose(h);if(bed){limbs(h);h.home9.cover=cover(bed,h)}}
}).catch(e=>console.warn('The people under the bridges could not be loaded',e))
CITY.rough={WHO}
})()
