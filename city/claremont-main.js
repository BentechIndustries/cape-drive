'use strict' // keeps the names of the functions below out of the game's own
// Main Road through Claremont, from Protea Road to Kenilworth, read off Street View of August 2025 to October 2026 by eye:
// storeys, colours, windows, shops, canopies, columns, walls and trees. Roofs follow aerial pictures. The pictures were only
// looked at. Heights are estimates. Names are plain lettering, never the shops' own signs.
//
// A place is given as s, metres along the road from Protea Road southwards, and d, metres from the middle of the road: above
// zero on the side of the mountain and Cavendish Square, below it on the side of the railway. The fields of a front are those
// of city/fronts.js. Shops are named from north to south on the railway side and from south to north on the other, as one
// sees them from the road. `more` draws what a front has besides, with the tools of kit() below, on the walls that face the
// road. Heights there are metres above the pavement.
{
const {PI,cos,sin,atan2,hypot,round,min,max,abs}=Math
const {grid,at3,ahead,aside,up,face,glazed,box_,turned,opening,look,mass,gable,bar,stones,cross,level,hip}=CITY.mason
const P=[[7369,6775],[7366,6787],[7367,6797],[7371,6836],[7377,6897],[7387,6986],[7393,7035],[7399,7091],[7406,7149],[7411,7199],[7414,7221],[7421,7286],[7429,7354],[7435,7405],[7449,7447],[7463,7539],[7467,7586],[7476,7659],[7489,7724],[7507,7810],[7520,7875],[7534,7974],[7540,8032],[7545,8080],[7556,8140]]
const spot=(s,d)=>{for(let i=1;;i++){let [x,z]=P[i-1],[u,v]=P[i],l=hypot(u-x,v-z);if(s<=l||i===P.length-1)return [x+(s*(u-x)-d*(v-z))/l,z+(s*(v-z)+d*(u-x))/l];s-=l}}
const along=(x,z)=>{let best=[0,1e9],from=0;for(let i=1;i<P.length;i++){let [a,b]=P[i-1],[u,v]=P[i],l=hypot(u-a,v-b),dx=(u-a)/l,dz=(v-b)/l,t=max(0,min(l,(x-a)*dx+(z-b)*dz)),X=x-a-t*dx,Z=z-b-t*dz,d=hypot(X,Z);if(d<abs(best[1]))best=[from+t,dx*Z-dz*X>0?d:-d];from+=l}return best}

// ---------------------------------------------------------------- the tools for `more`: one wall e of a building, m its heights as raise() in index.html has them
const ink=c=>'#'+c.toString(16).padStart(6,'0')
const MAIN={spot,along}
function kit(e,m,{spot,along}=MAIN){ // the last one: another street, with places along it counted in its own way
 let {x,z,l,nx,nz}=e,tx=nz,tz=-nx,trim=store('trim',x,z),rail=store('rail',x,z),y0=max(...[-.45,0,.45].map(k=>gnd(x+k*l*tx+nx*.4,z+k*l*tz+nz*.4)))
 // metres along the wall from its middle, of a place s along the road
 let [here,off]=along(x,z),[RX,RZ]=spot(here,0),road=((RX-x)*nx+(RZ-z)*nz)/(hypot(RX-x,RZ-z)||1)>.5
 let a=s=>{let [,d]=[0,off],[X,Z]=spot(s,d);return (X-x)*tx+(Z-z)*tz}
 let run=(s0,s1)=>{if(s1-s0>=2e4)return [0,l];if(!road)return null;let p=a(s0),q=a(s1);if(p>q)[p,q]=[q,p];p=max(p,-l/2);q=min(q,l/2);return q-p>.15?[(p+q)/2,q-p]:null}
 // Nothing reaches further than the pavement does: what would hang over the road, or stand in it, moves back to just inside the kerb
 let kerb=1e9;for(let i=0;i<=8;i++){let k=(i/8-.5)*(l-.4);for(let d=.2;d<min(kerb,6);d+=.1)if(roadAt(x+k*tx+nx*d,z+k*tz+nz*d)[0]<.05){kerb=d;break}}
 let edge=max(.5,kerb-.3),within=(from,to)=>to<=edge||to<.6?[from,to]:from>.6?[max(.02,edge-to+from),edge]:[from,edge]
 let shafts=[] // columns wait until everything else is there, and then reach up to what they carry
 // Two pieces that cross never end in quite the same plane, or they would flicker there: the later one is made a few millimetres larger until it doesn't. The first is the band between the storeys that index.html draws
 let made=[[-l/2,l/2,-1e9,1e9,.09,-.01]],shift=abs(round(x*7+z*3))%3*.006,near=(p,q)=>abs(p-q)<.005
 let part=(k,out,y,h,w,deep,c,type=13)=>{let j=shift,q,to;[out,to]=within(out,out+deep);deep=to-out
  do{q=[k-w/2+j,k+w/2-j,y-j,y+h+j,out+deep+j];j+=.006}while(j<.09&&made.some(p=>p[0]<q[1]+.01&&q[0]<p[1]+.01&&p[2]<q[3]+.01&&q[2]<p[3]+.01&&q.some((v,i)=>near(v,p[i]))))
  let [a,b,lo,hi,front]=q,over=made.filter(p=>p[0]<b&&a<p[1]&&p[2]<hi&&lo<p[3]).map(p=>p[5])
  out=[0,1,-1,2,-2,3,-3,4,-4,5,6,7,8,9].map(i=>out+i*.0055).find(v=>v<front-.008&&!over.some(p=>near(p,v)))??out;made.push([...q,out]);block(trim,x+k*tx+nx*(out+front)/2,z+k*tz+nz*(out+front)/2,y0+lo,hi-lo,b-a,front-out,nx,nz,seen(c),type,.3)}
 let k={l,m,e,a,y0,part,top:m.top-y0,first:m.ground-y0,road,on:s=>road&&abs(a(s))<l/2-.2,
  // a flat piece on the wall between two places, from height y, h high and standing out
  slab(s0,s1,y,h,out,c,type){let r=run(s0,s1);if(r)part(r[0],.02,y,h,r[1],out,c,type)},
  all(y,h,out,c,type){part(0,.02,y,h,l-.02,out,c,type)},
  // upright pieces, a certain distance apart
  posts(s0,s1,gap,y,h,w,out,c,type,from=.02){let r=run(s0,s1);if(!r)return;let n=max(1,round((r[1]-w)/gap));for(let i=0;i<=n;i++)part(r[0]+(i/n-.5)*(r[1]-w),from,y,h,w,out,c,type)},
  // columns on the pavement, round (r) or square, each with a foot of another colour
  columns(...o){shafts.push(o)},
  finish(){for(let o of shafts)k.shafts(...o)},
  shafts(s0,s1,gap,out,y1,r,c,{foot,footHigh=1.1,square=false}={}){let q=run(s0,s1);out=min(out,kerb-r-.3);if(!q||out<r+.75)return;let n=max(1,round((q[1]-r*2-.2)/gap));for(let i=0;i<=n;i++){
   let k=q[0]+(i/n-.5)*(q[1]-r*2-.2),X=x+k*tx+nx*out,Z=z+k*tz+nz*out,g=gnd(X,Z)-.15,over=made.filter(p=>p[2]>2&&p[2]<9&&p[0]<=k+.05&&p[1]>=k-.05&&p[5]<out+r&&p[4]>out-r).map(p=>p[2]).sort((a,b)=>abs(a-y1)-abs(b-y1))[0];if(over!==undefined)y1=over+.02;furniture.push([X,Z,X,Z,r,false])
   if(square)block(trim,X,Z,g,y0+y1-g,r*2,r*2,nx,nz,seen(c),8,.3,false);else{level(0);turned('trim',X,Z,[[r,g],[r,y0+y1]],12,seen(c).getHex())}
   if(foot!==undefined){if(square)block(trim,X,Z,g,footHigh+.15,r*2+.06,r*2+.06,nx,nz,seen(foot),13,.3,false);else turned('trim',X,Z,[[r+.03,g],[r+.03,g+footHigh+.15],[r-.02,g+footHigh+.16]],12,seen(foot).getHex())}}},
  // glass in a coloured frame: the strip windows of an office, or a whole wall of glass
  glass(s0,s1,y,h,c,{bay=1.5,rows=1,frame=0x33383d,out=.05}={}){let r=run(s0,s1);if(!r)return;part(r[0],.02,y,h,r[1],out,c,13)
   for(let n=max(1,round(r[1]/bay)),i=0;i<=n;i++)part(r[0]+(i/n-.5)*(r[1]-.07),.02+out,y,h,.07,.05,frame);for(let i=0;i<=rows;i++)part(r[0],.02+out,y+i*(h-.07)/rows,.07,r[1],.04,frame)},
  // single windows with a frame round them, at the places S along the road
  windows(S,y,w,h,{glass=0x2a333b,frame=0xf0eee8,rim=.14,sill=false,cross:bars=true,arch=false,from=0}={}){if(road)for(let s of S){let q=a(s);if(abs(q)>l/2-w/2)continue
   if(arch){let [X,Z]=[x+q*tx,z+q*tz];level(y0);opening(X,Z,y,w,h,nx,nz,seen(frame).getHex(),{round:true,nxw:4,nyw:3,bar:0x4a4d50,rim});continue}
   part(q,from+.02,y-rim,h+rim*2,w+rim*2,.05,frame);part(q,from+.07,y,h,w,.02,glass);if(bars){part(q,from+.09,y,h,.05,.03,frame);part(q,from+.09,y+h*.62,.05,w,.03,frame)}if(sill)part(q,from+.02,y-rim-.12,.13,w+.5,.2,frame)}},
  // a flat shape on the wall or above it: corners as s and height
  shape(p,c,out=.1,type=13){if(!road||!p.every(q=>abs(a(q[0]))<l/2+1.7))return;out=within(out,out)[0];let q=p.map(([s,y])=>[a(s),y]),V=([k,y],o)=>[x+k*tx+nx*(out+o),y0+y,z+k*tz+nz*(out+o)]
   for(let t of T.ShapeUtils.triangulateShape(q.map(v=>new T.Vector2(...v)),[]))for(let [o,v] of [[0,1],[-.24,-1]])face('trim',t.map(i=>V(q[i],o)),[nx*v,0,nz*v],seen(c).getHex(),type)},
  // cloth or tin that slopes away from the wall
  awning(s0,s1,y,fall,out,c,type=13){let r=run(s0,s1);if(!r)return;out=min(out,edge);let [q,w]=r,V=(k,o,h)=>[x+k*tx+nx*o,y0+h,z+k*tz+nz*o],A=V(q-w/2,.03,y),B=V(q+w/2,.03,y),C=V(q+w/2,out,y-fall),D=V(q-w/2,out,y-fall),h=seen(c).getHex()
   face('trim',[A,B,C,D],[nx*fall,out,nz*fall],h,type);face('trim',[A,B,C,D].map(v=>[v[0],v[1]-.03,v[2]]),[-nx*fall,-out,-nz*fall],h,type);for(let [u,v,o] of [[A,D,-1],[B,C,1],[A,D,1],[B,C,-1]])face('trim',[u,v,[v[0],v[1]-.2,v[2]],[u[0],v[1]-.2,u[2]]],[tx*o,0,tz*o],h,type)},
  words(text,s,y,h,w,c,{upright=false,back,out=.14}={}){let q=a(s);if(!road||abs(q)>l/2-.4)return;if(out>edge)out=edge+.12;if(back!==undefined)part(q,.02,y-h*.7,h*1.4,w+.5,out-.03,back);lettering(text,x+q*tx+nx*out,y0+y,z+q*tz+nz*out,w,h,nx,nz,c,upright)}}
 return k}
// Letters on a wall, w wide and h high in all, across or one below the other. turn: they lie on their side and read upwards.
// gather() keeps everything lettered until hang(), which puts it on the walls as one mesh with one texture
let waiting=null
function lettering(text,x,y,z,w,h,nx,nz,c,upright=false,turn=false){let q={text,x,y,z,w,h,nx,nz,c,upright,turn};if(waiting)waiting.push(q);else hang([q])}
const gather=()=>{waiting??=[]}
function hang(list=waiting||[]){
 if(list===waiting)waiting=null
 let W=2048,H=0,x=0,y=0,row=0;for(let q of list){q.k=q.h<.45?.6:1;let n=q.text.length;[q.cw,q.ch]=(q.upright?[64,n*52]:[n*44,64]).map(v=>Math.ceil(v*q.k))}
 list.sort((a,b)=>b.ch-a.ch);let rest=[],page=[];for(let q of list){if(x+q.cw>W){x=0;y+=row+2;row=0}if(y+q.ch>2048){rest.push(q);continue}q.u=x;q.v=y;x+=q.cw+2;row=max(row,q.ch);H=y+row;page.push(q)}
 if(!page.length)return
 let wide=max(...page.map(q=>q.u+q.cw)),cv=document.createElement('canvas'),g=cv.getContext('2d'),P=[],N=[],U=[],I=[];cv.width=wide;cv.height=H;g.textAlign='center';g.textBaseline='middle'
 for(let {text,x,y,z,w,h,nx,nz,c,upright,turn,k,cw,ch,u,v} of page){
  g.setTransform(k,0,0,k,u,v);g.fillStyle=ink(c);g.font='bold 52px Arial';if(upright)[...text].forEach((c,i)=>g.fillText(c,32,i*52+28));else g.fillText(text,text.length*22,34,text.length*44-8)
  let m=hypot(nx,nz)||1,a=nx/m,b=nz/m,n=P.length/3;for(let [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]]){let r=i*w/2,t=j*h/2;if(turn)[r,t]=[-t,r];P.push(x+r*b,y+t,z-r*a);N.push(a,0,b);U.push((u+(i>0?cw:0))/wide,1-(v+(j>0?0:ch))/H)}I.push(n,n+1,n+2,n,n+2,n+3)}
 let map=CITY.drawnOnce(new T.CanvasTexture(cv));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 let geo=new T.BufferGeometry();for(let [k,a,n] of [['position',P,3],['normal',N,3],['uv',U,2]])geo.setAttribute(k,new T.Float32BufferAttribute(a,n));geo.setIndex(I);geo.computeBoundingSphere()
 let o=new T.Mesh(geo,new T.MeshStandardMaterial({map,alphaTest:.4,roughness:.5}));o.userData.still=o.userData.own=true;o.userData.solid=false;plaques.add(o);if(rest.length)hang(rest)}

Object.assign(CITY.claremont??={},{spot,along,kit,lettering})

// ---------------------------------------------------------------- the fronts
const base={brick:false,flat:true,rails:false,cover:1},old={...base,look:'main',dark:0},late={...base,look:'late',dark:1},flats={...base,look:'flats',dark:0},cottage={...base,look:'house',flat:false,shops:false,bare:true,dark:0}
const WHITE=0xf1f0ec,CREAM=0xe8dcbc,CONCRETE=0xa7a59e,CHARCOAL=0x3d4145,BLACK=0x202225,NAVY=0x2d3a56,PINK=0xe3a9a3,TAUPE=0xa89f90,GREEN_GREY=0x59645f,RED=0xc22f2b,ROOF_GREEN=0x3f6b52
const seq=(a,b,gap)=>Array.from({length:Math.floor((b-a)/gap+.001)+1},(_,i)=>a+i*gap)

// a point in the building and its front. outline: a better one than the map's. cut: parts of it, from s to s. over: blocks that
// stand back above it, as their outline, storeys and front
const ROWS=[
 // ================================================ the railway side
 [50,-30,{cut:[ // Montclare Place: glass at the corner, the way into the parking under a grey tower of names, then a long front of pale panels
  [-1e4,24,{...late,floors:6,high:4,wall:0xb4b6b4,trim:0x8d9294,kind:3,bay:2.8,frac:.94,sill:.7,head:3.2,top:.9,board:0x2b5a86,slab:0x2b5a86,shops:['Clicks','Clicks','Montclare Place'],
   more(k){k.slab(-20,24,k.first,1.5,.5,0x2b5a86);k.words('MONTCLARE PLACE',17,k.first+.75,.8,7,WHITE,{out:.58});k.slab(-20,24,k.first+13,2.6,.12,0x9a4a32,6);k.windows(seq(6,24,3.4),k.first+13.5,1.3,1.6,{rim:.06,from:.13})}}],
  [24,34,{...late,floors:6,high:4,wall:0x9d9f9e,trim:0x8d9294,kind:0,top:2.4,shops:false,
   more(k){k.slab(25,33.4,.3,2.9,.05,0x15171a);k.slab(24,34,3.4,.5,.6,0x6e7376);k.slab(25,33.4,3.9,.35,.4,0xd8b02c);k.words('VIRGIN ACTIVE',29,k.first+4.4,1.1,6.6,RED,{back:0xe9e7e2});k.words('PICK N PAY',29,k.first+8,.9,5.6,0x2b4f9a);k.words('PARKING',29,k.first+1.4,.7,4,WHITE,{back:BLACK});k.words('CORPORATION',29,k.first+10.6,.7,6,CHARCOAL)}}],
  [34,1e4,{...late,floors:6,high:4,wall:0xd3d2cd,trim:0xb9b8b3,kind:0,top:.8,board:0xd9d8d4,slab:0xd3d2cd,cover:0,shops:['Clothing','Sorbet','Mellins','Absolute Pets','Clothing','Virgin Active'],
   more(k){k.slab(34,57,k.first+.2,6.4,.16,0xa7a6a0);k.slab(35,55.8,k.first+1.4,4.2,.2,0x9a4a32,6);k.windows(seq(36.6,55,3.1),k.first+2,.9,3,{frame:CHARCOAL,rim:.05,from:.21});k.words('PICK N PAY CLOTHING',45,k.first+.85,.8,11,RED,{out:.24})
    k.glass(57,90,k.first+3.8,1,0x2d4f86,{bay:3});k.glass(34,90,k.first+9.2,1.1,0x2d4f86,{bay:3});for(let y=k.first+2.6;y<k.top-3;y+=2.6)k.slab(57,90,y,.05,.1,0xaaa9a4);k.posts(57,90,3.9,k.first,12,.05,.09,0xaaa9a4)
    k.slab(34,90,k.top-3.4,2.7,.1,0x9a4a32,6);k.windows(seq(37,88,3.8),k.top-3,1.4,1.8,{frame:WHITE,rim:.06,from:.11});k.columns(35,89,7.6,2.6,k.first,.3,0xb5b2aa,{square:true});k.slab(34,90,k.first-.05,.55,2.9,0xc9c7c1)}}]]}],
 [103,-30,{outline:[[7387.3,6866],[7389.4,6886.6],[7429,6881.2],[7426.8,6860.5]],fresh:true, // Draper on Main: a blue glass tower over the front of an old house, which was kept
  ...late,floors:2,high:4.6,wall:0x54575d,trim:WHITE,kind:0,top:.15,shops:false,
  more(k){
   k.glass(88,96.5,.1,8.9,0x1d2a3e,{bay:1.7,rows:4});k.words('DRAPER ON MAIN',92.2,6.2,.8,5,WHITE,{back:BLACK});k.slab(95.6,97.2,0,9.4,.5,WHITE)
   k.posts(97,112.6,3.7,0,9.2,.5,.28,WHITE);k.slab(96.8,112.6,4.75,.3,.75,WHITE);k.slab(96.8,112.6,8.9,.4,.5,WHITE)
   let S=[99.1,102.8,106.5,110.2];k.windows(S,1.2,1.4,2.7,{sill:true});k.windows(S,5.9,1.2,2,{sill:true,arch:false});for(let s of S)k.shape([[s-.95,8.05],[s+.95,8.05],[s+.6,8.5],[s,8.65],[s-.6,8.5]],WHITE,.16)
   k.shape([[101.6,9.3],[107.6,9.3],[104.6,10.6]],WHITE,.3);k.shape([[102.5,9.4],[106.7,9.4],[104.6,10.3]],0x54575d,.34)},
  over:[[[[7389,6866.6],[7391,6885.3],[7428,6880.2],[7426,6861.5]],11,{...late,high:3.5,wall:0x3f6fae,trim:0x2a4a78,kind:3,bay:1.6,frac:.98,sill:.15,head:3.3,top:.6,shops:false,more(k){k.all(.1,.5,.1,BLACK);for(let i=3;i<11;i++)for(let n=round(k.l/4.8),j=0;j<n;j++)if((i+j)%3)k.part(((j+.5)/n-.5)*k.l,.03,i*3.5+.3,2.9,k.l/n-.4,.03,(i+j)%2?0x3a63a8:0x5b86c0)},sides:true}]]}],
 [173,-45,{...late,pipes:false,floors:1,high:5,wall:0x4a4d50,trim:0x6a6d70,kind:0,top:1,board:0x3a3d40,slab:0x8f9498,cover:0,shops:["I Love NY Pizza",'Bistro','Bistro','Coffee Bar','Restaurant','Kauai','Convenience','Cellular'], // white flats on a podium of dark slate
  more(k){k.slab(126,150,4.7,.4,2.4,0x8f9498);k.slab(158.8,216,4.7,.4,2.4,0x8f9498);k.awning(127,134,3.6,.5,2.2,0xb8443c)
   k.posts(126,216,6.2,0,4.6,.5,.3,0x3d4043,20);k.columns(150.6,158,7,3,5.7,.32,0x4a4d50,{square:true});k.slab(150,158.6,5.6,.6,3.6,0xb7bbbd);for(let i=0;i<4;i++)k.slab(151.5,157.5,-.1,.16+i*.17,2.2-i*.5,0x5a5d60);k.words('THE CLAREMONT',154.3,5.9,.4,4.5,CHARCOAL,{out:3.7})
   for(let [s0,s1] of [[126,150],[159,214]]){k.posts(s0,s1,2.4,k.top+1,1,.05,.05,0x55595c,13,-.2);k.slab(s0,s1,k.top+1.95,.06,.08,0x55595c)}},
  over:[[[-18,-37,139,158],10,0],[[-39,-57,134,152],9,1],[[-64,-82,129,147],10,0],[[-84,-100,135,152],9,1],[[-18,-36,183,201],10,1],[[-38,-56,180,198],9,0],[[-62,-80,178,196],9,1],[[-82,-99,173,191],10,0]].map(([[d0,d1,s0,s1],n,turn])=>[[spot(s0,d0),spot(s1,d0),spot(s1,d1),spot(s0,d1)],n,{...flats,high:3,wall:0xecebe6,trim:0xdfe0de,bay:3.6,frac:.6,rails:'glass',whole:!turn,reach:1.3,top:.4,shops:false,sides:true,
   more(k){if(k.l<8)return;let q=turn?k.l/2-1.6:-k.l/2+1.6;k.part(q,.02,.4,k.top-.6,2.3,.1,0xa9b7c4);for(let i=0;i<n;i++)roundWindow(k,q,i*3+1.7,.62);k.part(0,-.6,k.top+.35,.22,k.l+.8,1.6,0xc3c6c6)}}])}],
 [240,-30,{cut:[ // Stones, black with a magenta ground floor, and the grey block at Hawthorne Road
  [-1e4,243,{...late,floors:3,high:3.7,wall:0x3a3b42,trim:0x2a2b31,kind:1,bay:3.4,frac:.7,sill:.9,head:2.6,top:1.1,board:0x2b2c31,slab:0x2b2c31,mute:true,shops:['Stones','The Tin Roof'],
   more(k){k.slab(226,243,.1,2.7,.07,0xa8489b);k.slab(226,243,-.2,1,.1,0x2b2c31);k.windows([229,232,238],1.5,.9,1,{frame:BLACK,rim:.08});k.slab(239.5,242.5,.1,2.6,.12,BLACK)
    let y=k.first-.42;for(let i=0;i<9;i++)k.slab(226+i*2,227+i*2,y,.8,2.72,i%2?0x2b2c31:0xe6e4de);k.slab(230.5,238,k.first+.7,2.6,.12,0xdfe6e6);k.words('THE TIN ROOF',234.2,k.first+2,1.5,6.6,NAVY,{out:.18});k.shape([[230,k.top+1],[239,k.top+1],[238,k.top+2.2],[231,k.top+2.2]],0x3a3b42,-.1);k.words('STONES',234.5,k.top+1.5,.8,4,WHITE,{out:.06})}}],
  [243,1e4,{...late,floors:4,high:3.5,wall:0x8f9396,trim:0x55595d,kind:3,bay:2.4,frac:.96,sill:.9,head:2.6,rails:'rail',whole:true,reach:1.1,top:.7,board:BLACK,slab:0xd99b80,shops:['Esports Arena','Liquor','My Diner'],
   more(k){k.slab(243,262,k.first-.1,1.3,2.5,0xd99b80);k.posts(243,262,3.2,k.first+1.2,10,.18,1.3,0x55595d)}}]]}],
 [294,-30,{cut:[ // Stadium on Main, then a black old house with columns on the pavement
  [-1e4,300.7,{hand:'stadium',floors:4,wall:0xb9b9b7}],
  [300.7,1e4,{floors:2,wall:0x3a3c40,hand:'blueWhistle'}]],
  over:[[[[7443,7049],[7500,7041.5],[7502.5,7068],[7447.5,7076]],7,{...late,high:3.6,wall:0xe6e6e2,trim:0xc9cbca,kind:3,bay:3,frac:.92,sill:.9,head:2.5,top:.8,shops:false}]]}],
 [330,-20,{hand:'vault',floors:3,wall:0x5b616a}],[356,-26,{hand:'roscommon',floors:8,wall:0x737c81}],[391,-28,{hand:'harpers',floors:11,wall:0xe0b6b1}], // drawn piece by piece in claremont-blocks.js
 [414,-25,{hand:'homeValue',floors:3,wall:0x8f959d}],[430,-24,{hand:'kfc',floors:1,wall:0x9b7c55}],
 [478,-40,{hand:'werdmuller',floors:3,wall:0x9a9a90}],
 [531,-20,{hand:'threeBuildings',floors:1,wall:0xdcc9ab}],[553,-15,{hand:'butchery',floors:1,wall:0xa4adb9}],[570,-20,{hand:'frydays',floors:1,wall:0xc9c5bc}],[596,-18,{hand:'capeTown',floors:2,wall:0xb9bfc4}],
 [640,-35,{hand:'mazda',floors:7,wall:0xb9b3a9}],
 [718,-30,{cut:[ // three white showrooms, and the round glass corner at Stanhope Road
  [-1e4,703,{...late,floors:4,high:3.6,wall:WHITE,trim:0xe4e3de,kind:1,bay:3.6,frac:.62,sill:.7,head:2.9,top:.8,shops:false,cover:0,
   more(k){k.words('CHERY',690,k.first+4.2,1.3,4.4,WHITE,{back:BLACK});k.all(-.2,1.5,.2,0xe2e1dc);k.words('PARKING',690,k.first+2.3,.6,3,WHITE,{back:BLACK})},sides:true}],
  [703,724,{...late,floors:4,high:3.6,wall:WHITE,trim:0xe4e3de,kind:3,bay:4.6,frac:.72,sill:.7,head:2.9,top:.8,board:0x3aa53f,slab:WHITE,cover:0,mute:['To Let'],shops:['Medical','Europcar','To Let','BMW'],
   more(k){k.glass(717,722,.2,12.6,0x4b5860,{bay:1.7,rows:4,frame:0xc9cccd});k.posts(716.4,722.6,6,0,14.4,.5,.6,WHITE);k.slab(716.4,722.6,13.6,1.4,.6,WHITE);k.words('TO LET',719.5,14.2,.7,3,BLACK,{out:.7})}}],
  [724,744,{...late,floors:3,high:3.7,wall:WHITE,trim:0xe4e3de,kind:3,bay:3.2,frac:.7,sill:1.3,head:2.6,top:.8,board:WHITE,slab:WHITE,cover:0,shops:['BMW','BMW Constantia','BMW Constantia']}],
  [744,1e4,{...late,floors:2,high:5,wall:0xe9e9e6,trim:0xc9cbcb,kind:3,bay:1.6,frac:.96,sill:.1,head:4.8,top:1.4,shops:false,cover:0,more(k){k.all(9.6,.35,1.8,0xb9bdc0);for(let n=round(k.l/1.2),i=0;i<n;i++)k.part(((i+.5)/n-.5)*k.l,.1,10,.1,.1,2.1,0x8d9296);if(k.on(752))k.words('TEST DRIVE',752,3.2,1,4.6,WHITE)},sides:true}]]}],
 [800,-25,{...late,floors:1,high:5.4,wall:0x43484c,trim:0x8d9296,kind:3,bay:2.6,frac:.98,sill:.35,head:4.5,top:.5,shops:false,cover:0, // Velocity: a glass showroom under a roof that leans out
  more(k){k.all(5.2,.3,1.9,0xaeb3b5);k.all(5.5,.1,2,0x777c80);k.posts(-1e4,1e4,5.2,0,5.2,.12,.12,0xc9cccd,13,1.4);if(k.l>9&&k.on(808))k.words('VELOCITY',808,4.7,.8,6,0xb9d648);else if(k.l>7)k.part(0,.03,4.3,.75,k.l*.6,.06,0x2b2f2b)},sides:true}],
 [850,-30,{...late,floors:5,high:3.4,wall:0xefeee9,trim:0xe2e1dc,kind:3,bay:1.5,frac:.97,sill:1.2,head:2.9,top:.1,shops:false,cover:0, // 227 Main Road: white bands and strips of windows over a red-brown fascia
  more(k){k.all(-.2,3.4,.05,0x3a3835);k.glass(850,858,.1,2.9,0x3a4248,{bay:2,frame:0xd8d8d4});k.all(3,1.2,3.4,0x8a4738);k.columns(-1e4,1e4,7.8,2.8,3.1,.25,0x5b5651,{square:true});k.all(k.top-3.2,.12,1.5,0xefeee9);k.slab(-1e4,1e4,k.top-3,2.6,.06,0x4b5156);k.all(k.top-.1,.3,1.8,0x8f9294);k.words('227',866,k.first+3.6,.8,1.8,CHARCOAL)},sides:true}],
 [1012,-24,{cut:[
  [-1e4,1003,{...late,floors:1,high:4.2,wall:0xe8e7e2,trim:0xd0d2d2,kind:0,top:.2,board:0x23468f,slab:0xe8e7e2,shops:['Supa Quick','Tyres','Supa Quick'], // a roof in zigzag over the workshop
   more(k){let n=5;for(let i=0;i<n;i++){let s=980+i*4.6;k.shape([[s,4.1],[s+2.3,5.3],[s+4.6,4.1],[s+4.6,3.8],[s+2.3,4.9],[s,3.8]],0xe4e5e2,2.5)}}}],
  [1003,1e4,{...late,floors:1,high:4.4,wall:0x33363a,trim:0x33363a,kind:0,top:.6,board:BLACK,slab:0x33363a,cover:0,mute:true,shops:['Auto 1','Auto 1','Car Parts','Auto 1','Car Parts','Auto 1'],
   more(k){k.slab(1003,1046,3.2,1.6,.35,BLACK);k.slab(1003,1046,3.05,.14,.4,RED);k.words('AUTO 1',1024,4.1,1.2,6,WHITE,{out:.42});for(let i=0;i<12;i++)if(i<4||i>7)k.slab(1004.5+i*3.4,1007+i*3.4,3.75,.7,.4,[0xe9e7e2,0x3a7a3f,RED,0x2a55a4,0xe2b22d][i%5])}}]]}],
 [1075,-25,{...late,floors:2,high:4.1,wall:0xb9b7b0,trim:0xa5a39c,kind:0,top:.5,board:0x2f3436,slab:0xaeaca5,cover:0,mute:true,shops:['Cape Eye Hospital','Cape Eye Hospital','Cape Eye Hospital','Pharmacy','Pharmacy','Essential Health','Medical','Kingsbury Hospital','Kingsbury Hospital'], // the hospital: a tower on a long base
  more(k){k.slab(1046,1106,3.3,1.9,.5,0xb0aea7);k.slab(1050,1066,3.6,1.1,.56,WHITE);k.words('CAPE EYE HOSPITAL',1058,4.15,.75,13,NAVY,{out:.64});k.slab(1068,1092,3.6,1.1,.56,0x2f3436);k.words('ESSENTIAL HEALTH PHARMACY',1080,4.15,.65,17,0xe8e2d0,{out:.64});k.posts(1047,1105,6.6,-.2,3.6,.6,.35,0xb9b7b0,8);k.posts(1046,1106,2.4,k.top+.5,1,.05,.05,0x8f9294);k.slab(1046,1106,k.top+1.5,.06,.06,0x8f9294)},
  over:[[[spot(1052,-13),spot(1091,-13),spot(1091,-31),spot(1052,-31)],7,{...late,high:3.5,wall:0xc3c1ba,trim:0xaeaca5,kind:1,bay:3.6,frac:.8,sill:.8,head:2.5,top:.8,fins:0xc3c1ba,shops:false}]]}],
 [1118,-15,{...cottage,floors:1,high:3.4,wall:WHITE,trim:0x3d4145,roof:0x9a5a3c}],[1127,-16,{...cottage,floors:1,high:3.4,wall:0xe9e7e0,trim:WHITE,roof:0x8f5238}],[1141,-15,{...cottage,floors:1,high:3.4,wall:WHITE,trim:0x3d4145,roof:0x9a5a3c}],
 [1171,-28,{...flats,floors:3,high:3.1,wall:0x8b9097,trim:0xa6abb1,bay:3.4,frac:.6,kind:1,rails:'solid',whole:false,reach:1.4,top:.6,shops:false}],
 [1246,-19,{...flats,floors:3,high:3.1,flat:false,wall:0xe9e3cf,trim:WHITE,bay:3.2,frac:.55,kind:1,rails:'solid',whole:false,reach:1.3,roof:0x6d6760,shops:false}],
 [1296,-20,{outline:[[1284,-13.5],[1310,-13.5],[1312,-33],[1286,-33]],...flats,floors:7,high:3.1,wall:0xf1f1ee,trim:0xf1f1ee,bay:3.4,frac:.6,kind:1,rails:'solid',whole:true,reach:1.5,top:1.1,shops:false,dark:1}],
 // ================================================ the mountain side
 [50,28,{...late,floors:2,high:4.3,wall:0xe9eae8,trim:0xd6d8d7,kind:0,top:.7,board:0x2f3437,slab:0xc9cccb,shops:['Grannygoose','Grannygoose','Furniture','@home','@home','@home','@home'], // Concentrix, white, its round corner towards Protea Road
  more(k){k.all(k.first-.02,.4,2.8,0xb5b9b9);for(let y=k.first+1.2;y<k.top;y+=1.3)k.all(y,.04,.06,0xc3c6c5)},sides:true,
  over:[[[[7352,6798.5],[7355.6,6801.5],[7359,6833],[7361,6853.5],[7359.5,6855.6],[7343,6857],[7330,6848],[7326,6832],[7328.5,6821.5],[7345,6804],[7348.4,6799.4]],8,{...late,high:3.5,wall:0xf0f1ef,trim:0xe2e4e2,kind:3,bay:2.4,frac:.8,sill:1,head:2.35,top:1,shops:false,
   more(k){for(let i=3;i<8;i++)k.slab(28,64,i*3.5+2.2,.35,.09,0x7f9b92);k.posts(28,64,2.4,10,17,.12,.1,0xf0f1ef);k.slab(43,45.4,9,k.top-9,.4,0xf0f1ef);if(k.l>12)k.words('CONCENTRIX',56,k.top+.2,1.1,8,NAVY)}}]]}],
 [100,48,{...late,floors:6,high:3.5,wall:0xeceded,trim:0xd6d9d9,kind:3,bay:2.8,frac:.84,sill:.95,head:2.4,top:.9,shops:false}],
 [112,20,{...late,floors:2,high:3.9,wall:0xb7babb,trim:0x9da1a3,kind:0,top:.9,board:0x3a4a78,slab:0x9da1a3,shops:['Claremont Man','Phone Fix','Laptop Repairs'],
  more(k){k.slab(104,120,k.first,1,1.6,0xc6c9c9);k.slab(104,120,k.first+1,3.6,.9,0xaeb1b2);k.posts(104,120,2.6,k.first+1,3.6,.06,.95,0x94989a);k.words('44 ON MAIN',107.2,k.first+3,1.2,4.6,0x4f6f9c,{out:1})}}],
 [127,30,{...old,floors:3,high:3.5,wall:NAVY,trim:WHITE,bay:3,frac:.44,kind:4,top:.5,shops:false,cover:0,
  more(k){if(k.l>16)return;k.shape([[121.4,k.top+.4],[132.9,k.top+.4],[127.2,k.top+4]],NAVY,-.05);k.shape([[121,k.top+.3],[127.2,k.top+4.1],[133.3,k.top+.3],[133.3,k.top+.7],[127.2,k.top+4.6],[121,k.top+.7]],WHITE,.02);k.windows([127.2],k.top+1,1,1.3,{from:.1});k.words('PRIVATE CLIENT HOLDINGS',127.2,k.first+.35,.5,8,WHITE,{out:.2})}}],
 [144,18,{...old,look:'deco',floors:2,high:3.9,wall:WHITE,trim:0xe4e2da,bay:2.7,frac:.52,kind:4,top:.7,board:0x2a62a8,slab:0xd8d6ce,shops:['Convenience',"Ocean's 2 Fisheries"], // Van Ryn House
  more(k){k.shape([[138,k.top+.6],[150.4,k.top+.6],[150.4,k.top+1],[147.6,k.top+1],[147.6,k.top+1.6],[145.6,k.top+1.6],[145.6,k.top+2.1],[142.8,k.top+2.1],[142.8,k.top+1.6],[140.8,k.top+1.6],[140.8,k.top+1],[138,k.top+1]],WHITE,-.02);k.words('VAN RYN HOUSE',144.2,k.top+1,.6,5.4,CHARCOAL,{out:.03})}}],
 [165,20,{...late,floors:3,high:3.7,wall:CONCRETE,trim:0x8f8d87,kind:3,bay:3,frac:.96,sill:1,head:2.7,top:1,board:0x34373a,slab:0x8f8d87,shops:['Vodacom','Launderette','Bistro','To Let','Hair Studio'],
  more(k){for(let i=0;i<3;i++)k.all(k.first+i*3.7-(i?.45:.02),i?1.35:.92,.75,0xb3b1aa);k.posts(150,181,6,k.first,k.top-k.first,.35,.6,0x9d9b95)}}],
 [198,40,{cut:[
  [-1e4,208,{...late,floors:2,high:4.6,wall:0xecebe6,trim:0xd8d7d1,kind:3,bay:4.4,frac:.9,sill:.6,head:3.7,top:.9,board:0x2b2d30,slab:0xd8d7d1,shops:['Design Studio','Furniture','Furniture','Gallery']}],
  [208,1e4,{...late,floors:2,high:4.4,wall:0xecebe6,trim:0xdcdbd5,kind:0,top:1.1,shops:false,cover:0,more(k){k.words('GALLERY',211,4.6,.6,2.6,CHARCOAL)}}]]}],
 [222,40,{cut:[
  [-1e4,217,{...late,floors:2,high:4.4,wall:0xf0efeb,trim:0xe2e1dc,kind:0,top:1.2,shops:false,cover:0}],
  [217,1e4,{...late,floors:2,high:4.6,wall:0xf0efeb,trim:0xe2e1dc,kind:0,top:1.4,shops:false,cover:0,more(k){k.glass(217.4,230,.4,3.4,0x3d444a,{bay:1.7});k.slab(217,231,3.8,.4,.9,0x55595c);k.windows([222,223.6,228.4,230],k.first+3,1.2,.7,{frame:CHARCOAL,rim:.05,cross:false})}}]]}],
 [241,20,{cut:[ // an old balcony of cast iron before white offices, then the steel frame of Claremont Central
  [-1e4,244.4,{...late,floors:8,high:3.3,wall:0xf0efea,trim:0xe2e1dc,kind:1,bay:2.9,frac:.38,sill:.8,head:1.9,top:.9,shops:false,cover:0,more:ironBalcony}],
  [244.4,1e4,{...late,floors:6,high:3.3,wall:0x4b5157,trim:0x3a3f44,kind:3,bay:2.2,frac:.92,sill:.2,head:3,top:.4,board:0x2f6d4a,slab:0x2f6d4a,shops:['Claremont Central'],
   more(k){for(let o of [1.4,2.8])k.posts(244.6,253,4,0,21,.22,.22,0x4c5359,13,o);for(let y of [5,9,13,17,20.8]){k.slab(244.4,253.4,y,.2,3,0x4c5359);k.posts(244.6,253,2.8,y-.02,.16,.16,2.9,0x4c5359)}
    if(k.on(247)){let q=k.a(247),{x,z,nx,nz}=k.e;k.part(q,3,4.6,16.4,1.7,.12,0x34393e);lettering('CLAREMONT',x+q*nz+nx*3.16,k.y0+16,z-q*nx+nz*3.16,1.4,8.8,nx,nz,0xdfe4e8,true);lettering('CENTRAL',x+q*nz+nx*3.16,k.y0+8.1,z-q*nx+nz*3.16,1.4,6.4,nx,nz,0xd8392f,true)}}}]]}],
 [312,50,{outline:[[353.7,12.5],[275.2,12.5],[270.3,15.4],[269.8,95.4],[275.6,101.1],[354.5,101.7]],...late,floors:2,high:4.8,wall:CREAM,trim:0xcfcabb,kind:0,top:1.3,board:0x24356e,slab:0xd6d1c3,cover:0,plan:ROOF_GREEN,shops:false,bare:true,more:connect,sides:true, // Cavendish Connect. Behind its front it is a storey higher, all the way to Dreyer Street
  over:[[[[7295.5,7070.1],[7302.2,7138.7],[7381.5,7128.6],[7373.9,7053.2],[7342.2,7057.2],[7342.8,7062.6]],3,{...late,bare:true,high:4.55,wall:CREAM,trim:0xcfcabb,kind:0,top:.5,shops:false,cover:0,plan:ROOF_GREEN}]]}],
 [366,40,{hand:'galleria',floors:4,wall:0xb9bbbb}],
 [406,40,{outline:[[415.2,12.2],[380.2,12.2],[381.6,70.7],[386.7,70.5],[387.3,92.6],[392.1,98.3],[396.5,102.3],[428.4,94.9],[431.9,88.5],[420,40.7],[419.3,16.6]],...late,floors:3,high:3.5,wall:0x6d7570,trim:0x5b635f,kind:0,top:.3,shops:false,cover:0,plan:0x7a685a,bare:true,more:k=>CITY.claremont.ackermans(k),sides:true}], // Ackermans, with parking on its roof
 [464,30,{hand:'buchanans',floors:4,wall:0xd0d1d6}],
 [513,25,{hand:'beares',floors:3,wall:0xd9dad9}],
 [556,18,{hand:'groveExchange',floors:3,wall:0xb1afaa}],
 [577,20,{hand:'denims',floors:3,wall:0x9aa2a9}],[591.5,16,{hand:'eloans',floors:2,wall:0x5c5f65}],[615,40,{hand:'storAge',floors:3,wall:0x474a50}],
 [1052,27,{hand:'cottage',floors:1,wall:0xb9444a,fresh:true,outline:[[1054.6,23.55],[1056.27,30.24],[1049.87,31.84],[1048.2,25.15]]}], // the keeper's cottage in Arderne Gardens, which the map leaves out
 [828,30,{...late,floors:4,high:3.8,wall:0x9d9384,trim:0x8a8072,kind:0,top:.2,shops:false,cover:0,more:twenty,sides:true}], // 20 on Main: arches below, a white pergola round the roof
 [867,30,{...late,floors:2,high:3.7,wall:0x43474b,trim:0x34373b,kind:0,top:.5,shops:false,cover:0,more(k){k.glass(856,878,k.first+.9,2,0x5d686f,{bay:1.4,frame:0xc3c6c8});k.slab(856,878,k.first-.2,.35,1.5,0x2b2e32);k.posts(856,878,1.6,k.first+.15,.95,.06,.06,0x2b2e32,13,1.4);k.slab(856,878,k.first+1.05,.06,1.5,0x2b2e32);for(let s of [861,867,873])k.slab(s-1.9,s+1.9,.1,2.6,.05,0x34373b)}}],
 [885,30,{cut:[
  [-1e4,884.5,{...late,floors:1,high:4.6,wall:0x2e2b29,trim:0x2e2b29,kind:0,top:.6,board:0x231f1d,slab:0x2e2b29,shops:['Restaurant'],more(k){k.columns(877,884,3,2.4,3.4,.09,0x6b4a30,{square:true})}}],
  [884.5,1e4,{...late,floors:1,high:4.9,wall:0x24272a,trim:0x24272a,kind:0,top:1.1,board:0x1d5a3c,slab:0x24272a,cover:0,mute:true,shops:['Beds','The Bed Centre'],more(k){k.slab(884,896,4.1,1.5,.4,0x1d5a3c);k.words('THE BED CENTRE',889.5,4.85,.9,8,WHITE,{out:.5})}}]]}],
 [910,43,{...flats,floors:3,high:3.4,wall:0x959aa2,trim:WHITE,bay:2.8,frac:.42,kind:4,sill:.8,head:2.4,top:.9,shops:false}],
 [980,28,{...flats,floors:3,high:3,wall:0xe3d8c4,trim:0xefe9da,bay:3.4,frac:.6,kind:1,rails:'solid',whole:false,reach:1.3,top:.3,shops:false}],
 [1192,26,{...cottage,cover:0,floors:2,high:3,wall:WHITE,trim:CHARCOAL,roof:0x8f8473}],
 [1231,20,{...cottage,cover:0,floors:2,high:3,wall:WHITE,trim:WHITE,roof:0x4c4b4c}]]
// buildings of the map that the fronts above take the place of
const GONE=[[1315,-23],[723.3,27.9],[707.3,67.2],[705.9,73],[716.2,85.6]]

// ---------------------------------------------------------------- fronts that need more than a few pieces
function roundWindow(k,q,y,r){let {x,z,nx,nz}=k.e,cx=x+q*nz,cz=z-q*nx;for(let [g,o,c] of [[r+.1,.14,0xf0eee8],[r,.16,0x2b343c]])face('trim',Array.from({length:14},(_,i)=>{let t=i*2*PI/14;return [cx+g*cos(t)*nz+nx*o,k.y0+y+g*sin(t),cz-g*cos(t)*nx+nz*o]}),[nx,0,nz],seen(c).getHex(),13)}
function curvedBalcony(k,q,y,w,out,c){ // half an ellipse, with a wall round it
 let {x,z,nx,nz}=k.e,n=8,h=seen(c).getHex(),V=(i,Y,s=1)=>{let t=PI*i/n,u=q+w*cos(t)*s,o=.02+out*sin(t)*s;return [x+u*nz+nx*o,k.y0+Y,z-u*nx+nz*o]}
 for(let i=0;i<n;i++){let t=PI*(i+.5)/n,N=[cos(t)*nz*out+sin(t)*nx*w,0,-cos(t)*nx*out+sin(t)*nz*w];face('trim',[V(i,y-.1),V(i+1,y-.1),V(i+1,y+.95),V(i,y+.95)],N,h,8);face('trim',[V(i,y+.1,.94),V(i+1,y+.1,.94),V(i+1,y+.95,.94),V(i,y+.95,.94)],N.map(v=>-v),h,8);face('trim',[V(i,y+.95),V(i+1,y+.95),V(i+1,y+.95,.94),V(i,y+.95,.94)],up,h,8)}
 for(let [Y,o] of [[y-.1,-1],[y+.1,1]])face('trim',Array.from({length:n+1},(_,i)=>V(i,Y)),[0,o,0],h,8);k.part(q,.03,y+.15,2.2,w*1.3,.04,0x2b343c)}
function ribs(k,y0,y1){let n=max(2,round((y1-y0)/.24));k.all(y0,y1-y0,.05,GREEN_GREY);for(let i=0;i<n;i++)k.all(y0+(i+.2)*(y1-y0)/n,.09,.12,0x6d7a74)}
// Stanlib's old front: shop windows between slim iron posts, a balcony with a railing, tall doors and a curved gable
function ironBalcony(k){
 let y=4.5,s0=229.6,s1=244.2;if(k.l<9)return
 k.slab(s0,s1,0,3.9,.05,0x23262a);for(let s of [231.6,235,238.4,241.8])k.glass(s-1.3,s+1.3,.4,3,0x4a5258,{bay:2.6,frame:0xe9e7e0});k.posts(s0,s1,3.4,0,3.9,.5,.2,0xeceae4)
 k.columns(s0+.3,s1-.3,3.5,2.5,y,.06,0x1f2225);k.slab(s0,s1,y-.1,.22,2.7,0x2a2d31);k.slab(s0,s1,y-.5,.4,.1,0x1f2225);for(let s of seq(s0+.5,s1-.4,3.5))for(let i of [-1,1])k.shape([[s+i*.08,y-.1],[s+i*.8,y-.1],[s+i*.08,y-.9]],0x1f2225,2.5)
 k.posts(s0,s1,.24,y+.12,.95,.035,.035,0x1f2225,13,2.6);k.slab(s0,s1,y+1.05,.06,2.66,0x1f2225)
 k.slab(s0,s1,y+.15,5.2,.12,0xf0efea);k.windows([231.8,234.9,238.4,241.6],y+.2,1.2,2.8,{frame:0xe2e0d9,from:.13});k.slab(s0,s1,y+3.7,.3,.6,0xe6e4dd)
 k.shape([[233.4,y+5.3],[240.4,y+5.3],[239.6,y+6.1],[238.2,y+6.5],[236.9,y+6.65],[235.6,y+6.5],[234.2,y+6.1]],0xf0efea,.14);k.slab(s0,s1,y+5.3,.14,.4,0xe6e4dd);k.words('BRIDAL',236.9,3.35,.45,2.4,0xe7d9b0,{out:.3})
 for(let [s,f] of [[233.5,2],[237,4]])k.windows([s],k.first+f*3.3+.85,1.5,1.3,{frame:0x8d2f2a,glass:0x8d2f2a,rim:.05,cross:false});k.words('STANLIB',233.6,k.top-.6,.9,4.4,BLACK);k.slab(243.2,244.4,8,k.top-7,.5,0x4b5157)}
// cream panels over a covered way on round columns with black feet, and a corner of blue glass at Vineyard Road
function connect(k){
 let {nx,nz}=k.e,road=nx>.7&&k.l>25
 if(road)return CITY.claremont.cavendishFront()
 if(k.l<16&&nx>.2&&nz<-.3)return CITY.claremont.cavendishCorner(k.e)
 if(k.l>25&&nz>-.7)return // the sides that look at Dreyer Street and the neighbour stay plain
 for(let y of [k.first+1.3,k.first+3.2])k.all(y,.04,.05,0xcfc3a2);for(let n=round(k.l/2.9),i=0;i<=n;i++)k.part((i/n-.5)*(k.l-.05),.02,k.first+.4,k.top-k.first+.6,.05,.05,0xcfc3a2)
 k.all(k.top+.9,.45,.45,0xefe7d2);k.all(k.top-.05,.12,.12,0xd3cebf);k.all(3.55,.5,2.2,0xd6d1c3);k.all(.1,2.6,.05,0x3f4a4f)}
function twenty(k){
 let S=k.l,WALL=0x9d9384,n=max(1,round(S/7.4)),w=S/n,main=k.on(828)&&S>30
 k.all(k.first-.35,.35,.3,0xb3a999);k.all(k.first+.1,.1,.18,0x8a8072);for(let i=1;i<9;i++)k.all(i*.42-.1,.03,.036,0x8a8072)
 k.all(k.first+7.5,.45,.55,0xb3a999)
 let mid=(n-1)/2;for(let i=0;i<n;i++){let q=((i+.5)/n-.5)*S,{x,z,nx,nz}=k.e,X=x+q*nz,Z=z-q*nx,door=main&&i===Math.ceil(mid)
  if(door){k.part(q,.03,.2,11,5,.05,0x2f3840);for(let j=-2;j<=2;j++)k.part(q+j*1.15,.08,.2,11,.09,.06,0x6d6960);for(let j=1;j<5;j++)k.part(q,.08,j*2.2,.09,5,.06,0x6d6960);k.part(q,.03,4,.6,5.4,.7,0xb3a999);lettering('20 ON MAIN',X+nx*.8,k.y0+8.4,Z+nz*.8,4.4,.8,nx,nz,WHITE);continue}
  level(k.y0);opening(X,Z,.35,4.6,2.7,nx,nz,seen(0xb3a999).getHex(),{round:false,nxw:4,nyw:2,bar:0x55524c,rim:.2});face('trim',Array.from({length:11},(_,j)=>{let t=PI*j/10;return [X+2.3*cos(t)*nz+nx*.11,k.y0+3.03+.75*sin(t),Z-2.3*cos(t)*nx+nz*.11]}),[nx,0,nz],0x3d474e,13)
  for(let f of [0,1])for(let j of [-1,1]){let p=q+j*w*.24;k.part(p,.02,k.first+.75+f*3.6,2.2,1.75,.07,0xb3a999);k.part(p,.09,k.first+.95+f*3.6,1.8,1.35,.02,0x37434b);k.part(p,.02,k.first+.6+f*3.6,.16,2,.2,0xb3a999)}}
 // the top floor stands back behind white posts that carry a flat white roof
 k.part(0,.02,k.first+7.95,3.4,S,.03,0x5d6a72);k.part(0,.05,k.first+7.95,1,S,.3,WALL);k.part(0,.02,k.top-.15,.4,S+1.2,1.3,0xeceae4);for(let m=max(1,round(S/3.7)),i=0;i<=m;i++)k.part((i/m-.5)*(S-.3),.9,k.first+8.9,k.top-k.first-9,.22,.22,0xeceae4)}

// ---------------------------------------------------------------- by hand: the mosque, two churches and a lychgate
const DOWN=[0,-1,0]
// two slopes over [a0,a1] and [b0,b1] with the ridge along b, boarded underneath
function ridge(f,a0,a1,b0,b1,y,rise,colour,{type=11,over=.35,under=0x5a4a3a}={}){
 let m=(a0+a1)/2,drop=over*rise/(m-a0)
 for(let s of [-1,1]){let e=s<0?a0-over:a1+over;face('shell',[at3(f,e,b0,y-drop),at3(f,e,b1,y-drop),at3(f,m,b1,y+rise),at3(f,m,b0,y+rise)],[f.ux*s*rise,m-a0,f.uz*s*rise],colour,type)
  face('trim',[at3(f,e,b0,y-drop-.06),at3(f,e,b1,y-drop-.06),at3(f,m,b1,y+rise-.06),at3(f,m,b0,y+rise-.06)],[-f.ux*s*rise,a0-m,-f.uz*s*rise],under)}}
const lancet=(g,a,y,w,h,stone,o={})=>opening(...g.at(a,0),y,w,h,g.uz,-g.ux,stone,{round:'point',nxw:2,nyw:5,bar:0xdedfdd,rim:.16,...o})

// The mosque of 1854 on Main Road: dark walls between white buttresses, pointed windows, a slate roof that comes down low, and a gate with curved white piers
const MOSQUE=grid(7366.9,6872.4,.09,.996) // a runs south along the road, b away from it
function mosque(){
 let f=MOSQUE,W=0x6f7275,PALE=0xeceae5,H=3.9;level(gnd(...f.at(0,-1)))
 mass(f,-7.6,7.6,0,11.4,-3,H,W,{top:null,sides:[0,1]})
 // the ridge lies along the road
 {let r=grid(...f.at(0,0),f.ux,f.uz);for(let s of [-1,1]){let e=s<0?-.45:11.85,z=s<0?0:11.4;face('shell',[at3(r,-7.9,e,H-.3),at3(r,7.9,e,H-.3),at3(r,7.9,5.7,H+4.2),at3(r,-7.9,5.7,H+4.2)],[-r.uz*s*4.5,6.1,r.ux*s*4.5],0x5a5e64,21);face('trim',[at3(r,-7.9,e,H-.36),at3(r,7.9,e,H-.36),at3(r,7.9,z,H-.1),at3(r,-7.9,z,H-.1)],DOWN,PALE)}
  for(let s of [-1,1])face('shell',[at3(r,s*7.6,0,-3),at3(r,s*7.6,11.4,-3),at3(r,s*7.6,11.4,H),at3(r,s*7.6,5.7,H+4.1),at3(r,s*7.6,0,H)],aside(r,s),W,8)
  // skylights and solar panels
  let S=(a,b,c)=>{let y=b=>H-.3+(b+.45)*4.5/6.15+.06;face('trim',[at3(r,a-.55,b,y(b)),at3(r,a+.55,b,y(b)),at3(r,a+.55,b+1.1,y(b+1.1)),at3(r,a-.55,b+1.1,y(b+1.1))],[r.uz*4.5,6.1,-r.ux*4.5],c)};S(-3.4,1.4,0xaec3cf);S(1.6,1.4,0xaec3cf);for(let i=0;i<7;i++)S(4-i*1.15,3.9,0x20304a)}
 for(let a of [-7.35,-.1,7.35]){box_('trim',f,a,-.45,-1,.55,3.3,.9,PALE);face('trim',[at3(f,a-.27,-.9,2.3),at3(f,a+.27,-.9,2.3),at3(f,a+.27,0,3.6),at3(f,a-.27,0,3.6)],[f.uz,.7,-f.ux],PALE);for(let s of [-1,1])face('trim',[at3(f,a+s*.27,-.9,2.3),at3(f,a+s*.27,0,2.3),at3(f,a+s*.27,0,3.6)],aside(f,s),PALE)}
 let g=look(f,0,0,0);for(let a of [-3.8,3.6])lancet(g,a,1,1.25,2.5,PALE)
 // the gate at the south end
 for(let a of [8.3,10.6]){box_('trim',f,a,-.3,-1,.5,3.1,.5,PALE);turned('trim',...f.at(a,-.3),[[.36,2.1],[.36,2.2],[.05,2.5]],8,PALE);furniture.push([...f.at(a,-.3),...f.at(a,-.3),.3,false])}
 for(let i=0;i<9;i++)box_('trim',f,8.75+i*.18,-.3,0,.04,1.7,.04,0x2b2e32);furniture.push([...f.at(8.4,-.3),...f.at(10.5,-.3),.12,false])
 for(let [a0,a1] of [[10.8,13]]){box_('trim',f,(a0+a1)/2,-.3,-1,2.2,1.8,.3,PALE);furniture.push([...f.at(a0,-.3),...f.at(a1,-.3),.2,false])}}

// Claremont Congregational Church: white walls, steep thatch-brown roofs, two gables to the road and a slim slated spire
const CHURCH=(([x,z],[u,v])=>grid(x,z,u-x,v-z))(spot(1012.7,28.8),spot(1022.7,28.8)) // a runs south along the road, b away from it towards the west
function church(){
 let f=CHURCH,W=0xf1f0ec,R=0x6b5f52,EAVE=3.6,TRIM=0xe4e2dc;level(gnd(...f.at(0,-2)))
 // the long nave lies along the road
 mass(f,-13.5,12.5,1.5,11,-3,EAVE,W,{top:null,sides:[0,1,2,3]})
 for(let s of [-1,1]){let e=s<0?1:11.5;face('shell',[at3(f,-13.7,e,EAVE-.3),at3(f,12.7,e,EAVE-.3),at3(f,12.7,6.25,EAVE+5.3),at3(f,-13.7,6.25,EAVE+5.3)],[-f.uz*s*5.6,5.2,f.ux*s*5.6],R,11);face('trim',[at3(f,-13.7,e,EAVE-.34),at3(f,12.7,e,EAVE-.34),at3(f,12.7,s<0?1.5:11,EAVE-.05),at3(f,-13.7,s<0?1.5:11,EAVE-.05)],DOWN,0x4a4038)}
 for(let [a,side] of [[-13.5,2],[12.5,3]]){let g=look(f,a,6.25,side);gable(g,9.5,EAVE,EAVE,5.4,.4,W,8,TRIM);lancet(g,0,1.4,1.7,3.6,TRIM,{nxw:3,bar:0x6a3f2c})
  cross(g,0,.2,EAVE+5.6,.9,TRIM)}
 // two gabled wings: a broad one to the south, the porch to the north
 for(let [a,w,b,rise,y] of [[8,7.6,-2.6,4.8,EAVE],[-3,5,-.8,3.3,EAVE-.1]]){
  mass(f,a-w/2,a+w/2,b,4,-3,y,W,{top:null,sides:[2,3]});let g=look(f,a,b,0);gable(g,w,-3,y,rise,.4,W,8,TRIM)
  ridge(f,a-w/2,a+w/2,b+.15,rise>4?6.2:5,y,rise,R);for(let s of [-1,1])box_('trim',g,s*(w/2-.2),-.2,-1,.6,3.4,.5,W)
  cross(g,0,.2,y+rise+.25,.75,TRIM);let [x,z]=g.at(0,0);turned('trim',x+g.uz*.05,z-g.ux*.05,[[.01,y+rise*.45],[.01,y+rise*.45]],6,TRIM)
  if(rise>4){for(let e of [-.95,0,.95])opening(...g.at(e,0),1.5,.72,e?1.9:2.3,g.uz,-g.ux,TRIM,{round:false,nxw:2,nyw:4,bar:0x6a3f2c,rim:.12})}
  else{opening(...g.at(0,0),.1,1.7,2.4,g.uz,-g.ux,TRIM,{round:false,glass:false,dark:0x6a3f2c,rim:.22});box_('trim',g,0,-.12,2.6,2.6,.18,.3,TRIM)}}
 {let g=look(f,0,1.5,0);for(let a of [-11,-7.4,1.8])opening(...g.at(a,0),1.3,1.5,1.8,g.uz,-g.ux,TRIM,{round:false,nxw:4,nyw:3,bar:0x6a3f2c,rim:.16})}
 {let g=look(f,0,11,1);for(let a of [-9,-4.5,0,4.5,9])opening(...g.at(a,0),1.3,1.5,1.8,g.uz,-g.ux,TRIM,{round:false,nxw:4,nyw:3,bar:0x6a3f2c,rim:.16})}
 // the bell turret where the south wing meets the nave
 {let [x,z]=f.at(3.4,6.2),y=EAVE+4.6;turned('trim',x,z,[[.95,y-.6],[.95,y+.9],[1.15,y+.95]],8,W,8,PI/8);turned('trim',x,z,[[.75,y+.95],[.75,y+1.9]],8,0x4b4d50,8,PI/8);for(let i=0;i<8;i++){let t=i*PI/4+PI/8;bar([x+.82*cos(t),gnd(...f.at(0,-2))+y+.95,z+.82*sin(t)],[x+.82*cos(t),gnd(...f.at(0,-2))+y+1.95,z+.82*sin(t)],.12,W)}
  turned('trim',x,z,[[1.3,y+1.9],[.75,y+2.5],[.32,y+4.6],[.03,y+6.8]],8,0x7b7f82,11,PI/8);bar([x,gnd(...f.at(0,-2))+y+6.7,z],[x,gnd(...f.at(0,-2))+y+7.7,z],.05,0x3a3d40)}}

// St Saviour's: sandstone under steep slates, begun in 1850. The nave between low aisles, a narrower choir to the east, and a bell gable on the roof
const SAVIOUR=grid(7360.6,7539.8,-.46,-.888) // a runs across the church, b from the west end towards the choir
function stSaviour(){
 let f=SAVIOUR,ST=0xa98f68,TN=[0xb89d74,0x937a57,0xc4ab82,0x86704f],DR=0xc9b996,SL=0x62666b;level(gnd(...f.at(0,-2)))
 let N=8.2,E=7,RISE=6.2,L=29,C=41
 mass(f,-N/2,N/2,0,L,-3,E,ST,{type:20,top:null,sides:[2,3]});mass(f,-3.4,3.4,L,C,-3,5.8,ST,{type:20,top:null,sides:[2,3]})
 ridge(f,-N/2,N/2,.2,L-.2,E,RISE,SL);ridge(f,-3.4,3.4,L-.4,C-.2,5.8,5,SL)
 for(let [b,side,w,y,r] of [[0,0,N,E,RISE],[L,1,N,E,RISE],[C,1,6.8,5.8,5]]){let g=look(f,0,b,side);gable(g,w,-3,y,r,.6,ST,20,DR);stones({x:g.at(0,0)[0],z:g.at(0,0)[1],nx:g.uz,nz:-g.ux,l:w},.2,y,.7,TN);cross(g,0,.3,y+r+.4,.9,DR)
  if(b!==L){for(let e of b?[-1.5,0,1.5]:[-1.3,1.3])lancet(g,e,2.4,.9,e?3.4:4.2,DR,{bar:0x3b3a38});for(let s of [-1,1])box_('trim',g,s*(w/2-.3),-.35,-1,.8,5.4,.7,ST,20)}}
 for(let s of [-1,1]){let a0=s*N/2,a1=s*(N/2+3.6);mass(f,min(a0,a1),max(a0,a1),1,L-1.5,-3,3,ST,{type:20,top:null,sides:[0,1,s<0?2:3]})
  face('shell',[at3(f,a1+s*.35,.8,2.85),at3(f,a1+s*.35,L-1.3,2.85),at3(f,a0,L-1.3,5.4),at3(f,a0,.8,5.4)],[f.ux*s*2.4,3.8,f.uz*s*2.4],SL,11);face('trim',[at3(f,a1+s*.35,.8,2.8),at3(f,a1+s*.35,L-1.3,2.8),at3(f,a0,L-1.3,2.9),at3(f,a0,.8,2.9)],DOWN,0x54402f)
  for(let [b,o] of [[1,-1],[L-1.5,1]])face('shell',[at3(f,a0,b,3),at3(f,a1,b,3),at3(f,a0,b,5.35)],ahead(f,o),ST,20)
  let g=look(f,a1,L/2,s<0?2:3);for(let i=0;i<7;i++){lancet(g,(i-3)*3.7,.9,.6,1.7,DR,{bar:0x3b3a38});if(i<6)box_('trim',g,(i-2.5)*3.7,-.3,-1,.55,3.6,.6,ST,20)}
  let c=look(f,s*3.4,(L+C)/2,s<0?2:3);for(let e of [-3,0,3])lancet(c,e,2,.7,2.6,DR,{bar:0x3b3a38})}
 // the porch on the side of Main Road
 mass(f,N/2+3.4,N/2+6.4,5.4,8.8,-3,2.6,ST,{type:20,top:null,sides:[0,1]});{let q=grid(...f.at(N/2+6.4,7.1),-f.uz,f.ux);let g=look(f,N/2+6.4,7.1,3);gable(g,3.4,-3,2.6,2,.4,ST,20,DR);opening(...g.at(0,0),.1,1.3,2.3,g.uz,-g.ux,DR,{round:'point',glass:false,dark:0x4a2f20,rim:.2});for(let s of [-1,1])face('shell',[at3(f,N/2+3,7.1+s*2,2.4),at3(f,N/2+6.2,7.1+s*2,2.4),at3(f,N/2+6.2,7.1,4.6),at3(f,N/2+3,7.1,4.6)],[-f.uz*s*2.2,2,f.ux*s*2.2],SL,11)}}

const LYCH=grid(7429.4,7494.9,.428,.904) // it faces the corner of the two streets
function lychgate(){ // a hipped roof of slates on timber posts, with stone walls beside the gate
 let f=LYCH,WOOD=0x5e4c39;level(max(gnd(...f.at(-2,0)),gnd(...f.at(2,0)),gnd(...f.at(0,2.5))))
 for(let s of [-1,1])for(let b of [-.1,2.9]){box_('trim',f,s*2.1,b,-.6,.24,3.1,.24,WOOD);bar(at3(f,s*2.1,b,1.8),at3(f,s*1.3,b,2.45),.12,WOOD);furniture.push([...f.at(s*2.1,b),...f.at(s*2.1,b),.2,false])}
 for(let s of [-1,1]){box_('trim',f,s*2.1,1.4,-.6,.45,1.5,2.7,0x9a8460,20);box_('trim',f,s*2.1,1.4,2.4,.2,.2,3.6,WOOD);furniture.push([...f.at(s*2.1,0),...f.at(s*2.1,2.8),.25,false])}
 for(let b of [-.1,2.9])box_('trim',f,0,b,2.4,4.8,.22,.2,WOOD);hip(f,-3.4,3.4,-.6,3.4,2.55,1.9,0x6c6858,11,2,2,WOOD,'trim');face('trim',[at3(f,-3.4,-.6,2.54),at3(f,3.4,-.6,2.54),at3(f,3.4,3.4,2.54),at3(f,-3.4,3.4,2.54)],DOWN,WOOD)
 for(let i=0;i<16;i++)box_('trim',f,-1.85+i*.247,1.4,.05,.04,1.7,.04,0x24402f);for(let y of [.3,1.55])box_('trim',f,0,1.4,y,3.75,.06,.05,0x24402f)}
const PYRAMID=[7327,7114]
// the glass pyramid on the roof of Cavendish Connect, on a green upstand
function pyramid(){
 let f=grid(...PYRAMID,.993,-.12),Y0=CONNECT_TOP();level(Y0);box_('trim',f,0,0,-.2,14.4,1.3,14.4,ROOF_GREEN)
 let P=(i,k,y)=>at3(f,[-1,1,1,-1][i%4]*k,[-1,-1,1,1][i%4]*k,y);for(let i=0;i<4;i++){let n=[[0,1,-1],[1,1,0],[0,1,1],[-1,1,0]][i],o=[f.ux*n[0]-f.uz*n[2],1,f.uz*n[0]+f.ux*n[2]];glazed('trim',[P(i,6.6,1.1),P(i+1,6.6,1.1),P(i+1,.05,6.4),P(i,.05,6.4)],o,6,5,0xe6ebe8,.06);bar(P(i,6.6,1.1),at3(f,0,0,6.45),.16,0xe6ebe8)}
 // the raised roof beside it, with the plant
 let g=grid(7350,7073,.993,-.12);mass(g,-17,17,-10.8,14,-.2,3,0xcfcabb,{top:ROOF_GREEN});for(let [a,b] of [[-8,-6],[-8,5],[8,-6],[8,5]])box_('trim',g,a,b,3.02,13,.12,8,0x1d2b42)
 for(let [x,z] of [[7312,7085],[7336,7124],[7372,7110],[7352,7128]]){let q=grid(x,z,.993,-.12);turned('trim',...q.at(0,0),[[.9,0],[.9,.7],[.5,1.2],[.01,1.25]],10,0xb9bdba)}}
// the roof of its higher part, counted from the pavement of Main Road as raise() does
const CONNECT_TOP=()=>max(...pavement([[7293.9,7059.5],[7302.4,7139.3],[7393,7127.5],[7384.2,7049],[7378.6,7045],[7299,7053.1]]).map(q=>gnd(...q)))-.25+3*4.55

// ---------------------------------------------------------------- walls, fences, beds and small things: s from, s to, d, height of the wall, its colour, and above it 'bars', 'green' bars or nothing
const FENCES=[[822,846,-15.4,2,0x2a3242],[854,884,-15.4,2,0x2a3242],
 [966,985,17.8,.5,0xc9c2b4,'bars'],[1224,1229,-10.6,1.7,0xeceae4],[1232,1268,-9.6,1.9,0xeceae4],[1286,1296,-9.8,1,0xf0efeb],[1152,1186,-9.6,1.6,0x9a9fa6],[1114.2,1149,-9.4,1,0xeceae4,'bars']]
// where a wall turns away from the road, corner by corner until it meets a house: the corners as s and d, or in game metres, then as above.
const TURNS=[[[[985,17.8],[985,21.6]],.5,0xc9c2b4,'bars'],[[[1224,-10.6],[1224,-17.6],[1231.8,-17.6]],1.7,0xeceae4],
 [[[1268,-9.6],[1268,-17.6],[1259.2,-17.6]],1.9,0xeceae4],[[[1286,-9.8],[1286,-14.4]],1,0xf0efeb],[[[1296,-9.8],[1296,-14.4]],1,0xf0efeb]]
// Walls, railings, hedges and gates that run on without a break, read off Street View and aerial pictures: each corner as s and d, then what goes
// from there to the next one, as in city/plots.js. post:0 leaves out the posts at both ends of a stretch, where a pier or a trunk stands
const CHURCH_WALL={h:1.38,foot:.66,wall:0xefeee9,col:0x15181b,piers:0,post:0},RAILS={h:1.85,col:0x40604d,piers:2.5},SLATE={h:1.95,t:.24,col:0x474f56,cap:0xd2d0c9,brick:1},PLAIN={h:1.9,t:.24,col:0xe9e7e0,cap:0xdcdad3},LOW={h:1.25,t:.24,col:0xd9d5ca,cap:0xc9c5ba},YARD_WALL={h:2.5,foot:1.15,wall:0x9a8272,stone:1,col:0x17191b,piers:0,post:0},YARD_POST={...YARD_WALL,post:1}
const RUNS=[
 // St Saviour's churchyard: a wall of rough stone with railings on it, from the lychgate along Main Road and Brooke Street as far as the car park, the hedge beside that, the gate across the drive, and the garden of the rectory
 [[7428.4,7492.8,'bars',YARD_POST],[714.7,18.9,'bars',YARD_POST],[710.6,18.7,'bars',YARD_WALL],[687,18.1,'bars',YARD_WALL],[675,17.9,'bars',YARD_WALL],[669.3,17.5,'bars',YARD_POST],[651.7,20.8,'bars',YARD_POST],[646.9,22.6,'bars',YARD_POST],[646.75,25,'bars',YARD_WALL],[645.75,29.5,'bars',YARD_WALL],[644.3,37,'bars',YARD_WALL],[644,42,'bars',YARD_WALL],[644.2,53.25,'bars',YARD_WALL],[645.3,63,'bars',YARD_WALL],
  [645.8,72,'bars',YARD_WALL],[646.6,82,'bars',YARD_WALL],[647.8,92.5,'bars',YARD_WALL],[649.2,105,'bars',YARD_WALL],[649.9,117.5,'bars',YARD_WALL],[651,130,'bars',YARD_WALL],[651.8,142.5,'bars',YARD_POST],[652,148,'hedge',{h:1.3,t:1}],[7301.5,7480,'hedge',{h:1.3,t:1}],[7309,7493,'hedge',{h:1.3,t:1}],[7313,7506,'hedge',{h:1.3,t:1}],[7318.6,7517.2,'gate',{h:1.6,type:17,col:0x17191b}],[7321,7524,'hedge',{h:1.3,t:1}],[7326,7527,'hedge',{h:1.3,t:1}],[7331.6,7541,'hedge',{h:1.3,t:1}],[7327.2,7548]],
 // from the lychgate along Bowwood Road to the way in for cars, and on to the rectory
 [[7430.4,7497.1,'bars',YARD_WALL],[7430.4,7503.1,'bars',YARD_WALL],[7424,7516.2,'bars',YARD_WALL],[7418.3,7528.2,'bars',YARD_WALL],[7412.6,7540.5,'bars',YARD_WALL],[7409,7548.9,'bars',YARD_WALL],[7406.2,7554.6,'bars',YARD_WALL],[7401.4,7558.1,'bars',YARD_WALL],[7392.5,7559,'bars',YARD_WALL],[7382.2,7559.6,'bars',YARD_WALL],[7372.2,7560,'bars',YARD_WALL],[7352.5,7560.8,'bars',YARD_POST],[7341,7561.3,'gate',{h:1.6,type:17,col:0x17191b}],[7334.4,7561.6,'bars',YARD_POST],[7304.3,7562.5,'bars',YARD_WALL],[7303.6,7556.6]],
 // the church, the pre-school next to it, the garden wall of Arderne Gardens with a gate for people, and the railings, which go back from the road there and lead to the arch
 [[999.4,36,'bars',CHURCH_WALL],[997.4,36,'bars',CHURCH_WALL],[996.9,24,'bars',CHURCH_WALL],[997.4,20.6,'bars',CHURCH_WALL],[998.9,18.4,'bars',CHURCH_WALL],[1001.45,17.55,'bars',CHURCH_WALL],[1031.65,17.4,'gate',{h:1.7,type:17,col:0x15181b,post:0}],[1035.95,17.38,'bars',CHURCH_WALL],
  [1041.6,17.35,'bars',{h:1.8,foot:1.06,wall:0xc0b08c,col:0x2f463a,piers:0,post:0}],[1049.9,17.3,'gate',{h:1.8,type:17,col:0x2f463a,post:0}],[1051,17.3,'wall',{h:1.04,t:.26,col:0xc0b08c,cap:0xbfb494,post:0}],[1054.4,17.2,'bars',RAILS],[1058.4,17.7,'bars',RAILS],[1062.9,19.8,'bars',RAILS],[1064.4,24.8,'bars',RAILS],[1081,25.2]],
 // on the other side of the arch they follow the road as far as the drive of the gardeners, and turn back to its gate
 [[1085.2,25.2,'bars',RAILS],[1110,23.8,'bars',RAILS],[1135,23.4,'bars',RAILS],[1161,23.8,'bars',RAILS],[1164.6,31,'bars',RAILS],[1168,31.2,'gate',{h:1.85,type:17,col:0x40604d}],[1172.4,31.4,'bars',RAILS],[1176.6,31.6]],
 // the garden next door: a dark wall with an old tree in the middle of it, and a low one round the flower bed by the garage
 [[1184.2,31.6,'wall',SLATE],[1176.6,31.6,'wall',SLATE],[1175,13.7,'wall',SLATE],[1182.2,13.6]],[[1186.3,13.5,'wall',SLATE],[1193.3,13.4,'wall',SLATE],[1193.6,22.6]],
 [[1198.9,15.2,'wall',{...SLATE,h:.5}],[1204.6,20,'wall',{...SLATE,h:.5}],[1198.9,21.4,'wall',{...SLATE,h:.5}],[1198.9,15.2]],
 // from Firs Avenue to Scott Road: a white wall behind bougainvillea, a drive, concrete slabs, a gate, and a low wall far back behind trees
 [[1226,27.8,'wall',PLAIN],[1226,30.4,'wall',PLAIN],[1217.6,30.4,'wall',PLAIN],[1216.4,20.2,'bars',{h:1.9,foot:1.1,wall:0xe9e7e0,col:0x24282b,piers:0}],[1218.6,15.8,'bars',{h:1.9,foot:1.1,wall:0xe9e7e0,col:0x24282b,piers:0}],[1223.2,13.4,'wall',PLAIN],[1240.4,12.5,'wall',PLAIN],[1240.8,18,'gate',{h:1.8,type:17,col:0x24282b}],
  [1245.2,17.6,'wall',PLAIN],[1245.6,11.5,'panel',{h:1.9,col:0xe4e1d8}],[1257.6,9.6,'wall',PLAIN],[1258.2,10.9,'gate',{h:1.9,col:0x6d4a33,type:6}],[1261.6,10.5,'wall',PLAIN],[1262.2,8.8,'wall',PLAIN],[1264.2,8.6,'wall',PLAIN],[1264.8,12.6,'wall',LOW],[1278,12.2,'wall',LOW],[1293,12,'wall',LOW],[1300.6,14.9]]]
const PIERS=[[1001.45,17.55],[1005.7,17.53],[1009.95,17.51],[1014.25,17.49],[1018.55,17.47],[1022.95,17.44],[1027.35,17.42],[1031.65,17.4],[1035.95,17.38],[1040.4,17.36]] // white ones with little roofs, in the wall of the church and of the pre-school
const BOLLARDS=[[22,33,-7,3.6,0xd9a92c],[747,760,-9,2.6,0xb5b2aa]] // s from, s to, d, metres apart, colour
// trees: s, d, height, width, kind (0 what grows round about, 1 fan palm, 2 bluegum, 10 Norfolk Island pine, or one of GROWN)
const GROWN={gum:{low:.345,limbs:6,twigs:3,round:.86,bark:0x8d8274,leaf:[0xf2f7a4,0xe2ef8e,0xfaf8b8,0xd2e47e]},plane:{low:.34,limbs:8,twigs:3,round:.9,tuft:1.15,thin:1,thick:.24,bark:0x9a8e7c,leaf:[0xbdd295,0xaec386,0xcbdfa4,0xa2b47a]},autumn:{low:.3,limbs:6,twigs:3,round:.62,thick:.2,bark:0x6f6252,leaf:[0xc09a5a,0xa88a4e,0xb87f48,0x9a9a58]},giant:{low:.2,limbs:8,twigs:3,round:.8,thick:2.1,bark:0x9c9284,leaf:[0x8fae62,0x7f9e58,0x9fbc6e,0x759452]},fig:{low:.3,limbs:9,twigs:3,round:.82,thick:1.8,bark:0x8d8578,leaf:[0x7c9a5a,0x6d8c50,0x8aa866,0x657f48]},olive:{low:.46,limbs:7,twigs:3,round:.72,thick:.34,bark:0xa2968a,leaf:[0xa9b56c,0x9aa862,0xb7c179,0x8c9a58]},bare:{low:.36,limbs:6,twigs:3,thick:.17,bark:0x8b8074,bare:1},dark:{low:.3,limbs:7,twigs:3,round:.86,tuft:.9,thick:.36,bark:0x7d7264,leaf:[0xbaa691,0xa69682,0xccb2a3,0x938871]},oak:{low:.28,limbs:10,twigs:3,round:.8,tuft:1.05,thin:1,thick:.95,bark:0x85796b,leaf:[0xb4c68c,0xa4b47c,0xc2d29a]},phoenix:{draw:'phoenix'},verge:{low:.26,limbs:7,twigs:3,round:.8,thin:1,thick:.42,bark:0x8d8070,leaf:[0xa2b47e,0x94a670,0xb2c48c]},cane:{draw:'cane'},dates:{draw:'dates'},sapling:{low:.32,limbs:6,twigs:2,round:1.15,tuft:.7,thin:1,thick:.09,bark:0x9d9282,leaf:[0xdaeab0,0xc8dc9c,0xe6f4bc]},twig:{low:.3,limbs:7,twigs:3,thick:.075,bark:0xa39a8c,bare:1},bright:{low:.3,limbs:8,twigs:3,round:.72,tuft:1.05,thin:1,thick:.2,bark:0x6b5c4e,leaf:[0xd2ea92,0xc0da80,0xdef0a4]},tub:{low:.52,limbs:4,twigs:2,thick:.09,round:.9,bark:0x8d8274,leaf:[0xf0f6a8,0xdcec90]}} // sweet gums in the pavement, and saplings in tubs
// street lamps, tall and bent over the road: s and d
const LAMPS=[[278,6.9],[318.6,6.8],[355,6.8],[392,6.6],[299,-6.6],[339,-6.5],[380,-8.9],[411.8,-7.3],[438.4,-10.6],[467,-8.9],[505,-6.9],[546.1,-6.8],[587.4,-7.3],[637.6,-7.5],[437.5,7.6],[485.7,10.2],[525.1,6.6],[565.4,7],[610.2,6.9]]
// traffic lights: s, d, and which way the traffic goes that they are for: 1 south, -1 north, 2 up to Main Road from the station, -2 down to it from the mall
const SIGNALS=[[273.4,7.1,-1],[426.2,-6.8,1],[438,-8.3,2],[449.4,-9.4,2],[451.6,-7.9,1],[413,7.1,-1],[419.2,10.4,-1],[433.7,10.4,-2],[442.5,7.7,-1],[526.7,7.7,-1],[543.4,8.3,-1],[519.6,-6.8,1],[529.8,-6.7,1]]
// where cars stand along the kerb: s from, to, d. Then those for sale in front of Mazda, with their noses to the road
const PARKING=[[347,385,-7.1],[462,493,-7.1],[457,521,8.6],[552,560,7.9]]
const FORECOURT=[614.4,620.8,623.9,627.1,633.2,637.2]
const PLANE=[7.2,5.4]
// St Saviour's churchyard from the aerial picture, in game metres: x, z, height, width, kind
const YARD=[[7431.5,7436.5,12.4,14,'dark'],[7422.6,7429.6,8.5,7.4,'dark'],[7416.9,7440,9,8.6,'dark'],[7421.9,7441.3,8.2,7,'phoenix'],[7410.2,7451.2,8.6,9,'phoenix'],[7408.4,7458.4,7.6,7.6,'phoenix'],[7406,7446.2,5,5,'dark'],[7401,7455,12,11,'dark'],[7393,7454.6,13,11.5,'dark'],[7385,7463.7,11,10,'dark'],[7391.4,7470.4,12,11,'dark'],[7381,7470,8,7.6,'dark'],[7406,7463.2,6.5,5.6,'dark'],[7387.5,7478.2,7,6.8,0],
 [7403.7,7488,17.5,25,'oak'],[7433.4,7472.4,17.5,17,'oak'],[7417.7,7480.8,6.2,6,0],[7424,7492.6,7.6,8.4,'dark'],[7424.4,7501,8.6,4.6,'phoenix'],[7428,7503,9.4,4.6,'phoenix'],[7423,7505,8,4.6,'phoenix'],[7426.8,7507.4,8.8,4.6,'phoenix'],[7418.4,7519,8.6,8,'phoenix'],[7403.7,7519.4,6.4,6.8,'dark'],[7393,7508,13,15.6,'dark'],[7402,7543.6,10.5,11.6,'dark'],[7391,7543.8,7,7,'dark'],[7377,7555.4,8,8.2,'phoenix'],[7391.6,7554.6,7,7,'phoenix'],[7361,7555.6,12,15,'dark'],
 [7344,7552,8.6,8,'dark'],[7331,7459.6,10,11,'dark'],[7340.2,7460.6,5.6,5.6,0],[7342.6,7466,5.2,5,0],[7350,7449.4,4.6,4.4,0],[7307,7482,10,12,'dark'],[7313.8,7496,12,13,'dark'],[7314.6,7509,12.5,15,'dark'],[7302.4,7472,6.4,6.4,'dark'],[7310.4,7470.6,6,6.2,0],[7338,7482,8.6,9.4,'phoenix'],[7329.2,7487,8,9.6,0],[7352.4,7480.6,7,6.4,'dark'],[7363,7484.4,13,14.6,'dark'],[7331,7505.6,14,17,'dark'],[7357.4,7518.4,12,13.6,'dark'],[7358,7506.8,11,12,'dark'],[7371.4,7511,10,11.6,'dark'],[7344.6,7515,12,13,'dark'],
 [7376.6,7458.6,6.4,6,'dark'],[7375,7439.4,7,6.6,'dark'],[7366,7438,5.6,5.2,0],[7384.4,7431,6,5.8,'dark'],[7401.4,7428.8,5,5.6,0],[7377,7493.2,4.8,5,0],[7349.6,7498.4,5.4,5,0],[7347.4,7502.6,5,4.8,0],[7340.6,7526.8,8.4,8,'dark'],[7331.4,7530,7.6,7.4,'dark'],[7306.4,7533,8.6,9.6,'dark']]
const TREES=[...[153,164,176,188,199,210].map(s=>[s,7.9,...PLANE,0]),...[139,150,161,172,184,196,207].map(s=>[s,-8.3,...PLANE,0]),[10,-9.5,7.5,8,0],[17,-9.2,7.5,8.5,0],
 [295.8,7.6,13.5,9.5,'gum'],[306,7.6,14.5,10,'gum'],[321,7.6,15.5,9.5,'gum'],[331.5,7.6,14.5,11,'gum'],[351,7.6,14,10.5,'gum'],...[391.2,395.7,400.3].map((s,i)=>[s,-6.9,3.9+i%2*.4,2,'tub']),...[357.8,364.8].map(s=>[s,-12,3.4,1.7,'tub']),[463.5,-8.8,12.4,7.6,'plane'],[473,-8.8,12.2,8.6,'plane'],[481.6,-8.9,7.5,3.8,'plane'],[489.4,-8.9,12.4,7.8,'plane'],
 // Newry Street, Ralph Street, Station Road and Old Stanhope Road, in metres of the game
 [7430.1,7217.7,11.4,7.4,'plane'],[7442,7215.3,9.6,6.8,'plane'],[7454.3,7213,10.4,8,'plane'],[7437,7280.6,12.4,11,'plane'],[7449,7278.3,7,4.4,'plane'],[7461,7277.6,9.6,7.6,'plane'],[7474,7275.4,8.4,5.6,'plane'],
 ...[[7442.7,7347.4,4.8],[7448,7347,3.2],[7451.6,7346.4,4],[7455.7,7346,5],[7465,7344.9,4.6],[7468.8,7344.5,5.4],[7475.4,7343.7,4.6],[7478.8,7343.3,4]].map(([x,z,w],i)=>[x,z,8.2+i%3*.7,w+.6,'plane']),
 [7468.2,7419.9,7,3.8,'plane'],[7471.4,7420.7,7.6,4.8,'plane'],[7470.2,7424,6.8,5.2,'verge'],[7487.6,7425.2,5.4,3.6,'plane'],[7493.4,7427.2,6.4,5,'dark'],[7463.3,7438.6,5,3.4,'dark'],[7466,7439.9,4.6,3.2,'dark'],[7467.8,7435.8,6.2,5,'dark'],[7481.8,7444.4,5.6,4.2,'dark'],[7487.4,7441.4,6.6,4.6,'dark'],
 [543.6,19.8,7.4,7,'bright'],[546.3,28.6,7.8,7.4,'bright'],[549,37.4,7.2,6.8,'bright'],
 ...[601.6,607.1,612.7,618.2,623.8].map((s,i)=>[s,9.3,5.5+i%2*.4,3.3,'sapling']),[628.6,9.3,5.2,2.8,'twig'],[611.3,-9.9,7.2,7.4,'dark'],[617.6,-9.7,7.6,7.8,'dark'],[630.1,-9.2,7,5,'dark'],...[[731,19],[737,22],[743,19.5],[749,24],[754,20],[757,27],[745,28]].map(([s,d],i)=>[s,d,7.4+i%3*.5,8.4,0]),[968,-12.5,13,13,2],[975,-12,14,13,2],[905.5,-22.5,9.6,7.4,'plane'],[911,-21.5,9.2,6.6,'plane'],[917,-19.5,10.2,7.6,'plane'],[923,-16.5,10.8,7.4,'plane'],[928,-14.5,10.2,7.8,'plane'],[937.6,-10.7,8,4,'bare'],[941.6,-9.9,10,6.6,'plane'],[943.8,-10.9,7.4,4.4,'bare'],[949.5,-19,10.2,8.6,'olive'],[956.5,-22.5,8.6,7.6,'plane'],[920.5,-28,9,8,'plane'],[948.5,-31,9.4,8.6,'plane'],
 [1036.6,22,9,8,0],[1044.4,23,16,17,0],[1055.3,18.3,17,5,1],[1064.2,16.4,38,9.4,10],[1067.8,30.6,39,8.6,10],[1053.6,33,35,8.4,10],[1091,76,43,9,10],[1114.4,51.4,16.5,25,'fig'],[1075.6,28.8,16.5,6,'cane'],[1071.4,28.4,14.5,5.6,'cane'],[1067.3,26.8,10,4.6,'cane'],[1076,15.9,8.6,7,'plane'],[1087.8,15.4,10.5,9,'plane'],[1096.6,17.6,7.5,4,0],[1104,18,6.5,5.6,'autumn'],[1112.5,18.4,6.5,5.8,'autumn'],[1127,29,12,10,0],[1142,31,17,22,0],[1161.7,19.5,13.5,15,'dates'],[1184.2,13.7,21,23,'giant'],[1210.6,30.5,8,9,'dark'],[1219.4,20.4,5.2,5.4,'dark'],[1222.6,26.4,8.4,6.4,'dark'],[1240.6,10.4,7.4,8,'verge'],[1246.6,15.6,10.6,10,'dark'],[1250.5,18.4,13,14,'dark'],[1256.4,14.4,12,11,'dark'],[1267.4,13.6,18.5,10,2],[1270,17.4,8.6,9,'dark'],[1276.6,16.6,8,9,'dark'],[1283.6,15.8,8.6,9.6,'dark'],[1291.6,16.8,9,10,'dark'],
 [1287.2,9.5,10.4,11.5,'verge'],[1297.6,7.6,9.6,10.5,'verge'],[1299.4,9,8.6,7,'verge'],[1262,35,8,8,'phoenix'],[1257.6,24.6,6.4,7,'dark'],[1282,37,9,11,'dark'],[1246,46,8,10,'dark'],[1216,-10.8,11,6,1],[1240,-8.6,9,6,0],[1252,-8.4,9.5,6.4,0]]
// Arderne Gardens: old trees from all over the world stand close together round a few lawns. The outline and the lawns
// (each a middle, half its length, half its width) are rough, and each tree is an estimate.
const CHURCHYARD=[[7419,7424],[7299,7466],[7304,7562],[7384,7561],[7407,7549],[7431,7503],[7436,7486]] // round St Saviour's, where nobody has a garden wall
const GARDEN=[[7349,7793],[7414,7812],[7451,7817],[7480,7809],[7502,7878],[7512,7930],[7446,7955],[7424,7963],[7414,7997],[7379,8012],[7339,8005],[7265,7960],[7241,7938],[7245,7918],[7297,7849],[7327,7817]]
const LAWNS=[[7342,7911,23,23],[7384,7928,12,20],[7459,7861,15,12],[7409,7856,14,10],[7391,7997,11,9],[7323,7961,10,7]]
const corners=([V,I])=>{let out=[];for(let i=0;i<I.length;i+=3)out.push([0,1,2].map(k=>[V[2*I[i+k]]/10,V[2*I[i+k]+1]/10]));return out} // the triangles of the ground, in metres
function grove(data,mine){
 let hard=Object.entries(data.ground).flatMap(([k,g])=>k==7||k==8||!g?.[1]?[]:corners(g)),free=(x,z)=>[[0,0],[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]].every(([u,v])=>!hard.some(p=>(p[0][0]>x+u||p[1][0]>x+u||p[2][0]>x+u)&&(p[0][0]<x+u||p[1][0]<x+u||p[2][0]<x+u)&&inside(x+u,z+v,p)))
 let box=[7230,7520,7780,8020];hard=hard.filter(p=>p.some(([x,z])=>x>box[0]&&x<box[1]&&z>box[2]&&z<box[3]))
 for(let i=0;i<24;i++)for(let j=0;j<20;j++){let r=n=>{let v=sin(i*127.1+j*311.7+n*74.7)*43758.5;return v-Math.floor(v)},x=7236+i*12+r(1)*8,z=7786+j*12+r(2)*8
  if(!mine(x,z)||!inside(x,z,GARDEN)||LAWNS.some(([a,b,c,d])=>((x-a)/c)**2+((z-b)/d)**2<1)||along(x,z)[1]<30||TREES.some(([s,d,,w])=>{let [u,v]=point(s,d);return hypot(u-x,v-z)<w*.5+2.5})||!free(x,z)||data.B.some(b=>inside(x,z,b[2])))continue
  let k=r(3),kind=k<.7?0:k<.82?2:k<.92?4:k<.96?1:10,h=({0:11,1:10,2:17,4:14,10:26})[kind]+r(4)*6;(data.trees??=[]).push([round(x*10)/10,round(z*10)/10,kind,h,({0:12,1:5,2:11,4:11,10:7.5})[kind]+r(5)*(kind?1:3)])}}
const inside=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const size=p=>abs(p.reduce((n,[x,z],i)=>{let [u,v]=p[(i+1)%p.length];return n+x*v-u*z},0)/2)
// the part of an outline on one side of the straight line across the road at s
const slice=(p,s,way)=>{let out=[],[x,z]=spot(s,0),[u,v]=spot(s,-10),side=p.map(q=>way*((q[0]-x)*(z-v)+(q[1]-z)*(u-x))/10);p.forEach((q,i)=>{let k=(i+1)%p.length,a=side[i],b=side[k];if(a>=0)out.push(q);if(a*b<0){let t=a/(a-b);out.push([q[0]+t*(p[k][0]-q[0]),q[1]+t*(p[k][1]-q[1])])}});return out}

const point=(s,d)=>d>2e3?[s,d]:spot(s,d) // a place given along the road or in game metres
function fence([s0,s1,d,h,colour,top,to=d]){return [s0,s1,d,()=>{ // `to`: how far to the side it ends
 let [x,z]=point(s0,d),[u,v]=point(s1,to),l=hypot(u-x,v-z),nx=-(v-z)/l,nz=(u-x)/l,mx=(x+u)/2,mz=(z+v)/2,lo=min(gnd(x,z),gnd(u,v)),hi=max(gnd(x,z),gnd(u,v)),t=store('trim',mx,mz)
 block(t,mx,mz,lo-.4,hi-lo+.4+h,l+.02,top==='green'&&h>.3?.4:.26,nx,nz,seen(colour),h===.65?20:8,.3,false);if(h<2)block(t,mx,mz,hi+h,.06,l+.03,.36,nx,nz,seen(0xcfccc2),13)
 if(top){let c=top==='green'?0x25392f:0x1f2225;panel(store('rail',mx,mz),mx,mz,hi+h+.06,hi+h+1.35,l,nx,nz,seen(c),NOWIN,[17,.3,0,0],1.28);block(t,x,z,lo-.2,hi-lo+h+1.65,.08,.08,nx,nz,seen(c),13)}
 furniture.push([x,z,u,v,.16,false])}]}
// Between the shops the ground is paved, where the map knows nothing and lets grass grow (tools/main_road.py has done the same up to s 640): s from, s to, d from, d to
const PAVED=[[640,1110,-19,-4],[800,960,14,32]]
function pave(ground){
 let grass=ground[8],stone=ground[1];if(!grass?.[1].length||!stone)return
 let quads=PAVED.flatMap(([s0,s1,d0,d1])=>{let out=[];for(let s=s0;s<s1;s+=80){let e=min(s+80,s1);out.push([spot(s,d0),spot(e,d0),spot(e,d1),spot(s,d1)].map(q=>[q[0]*10,q[1]*10]))}return out})
 let [V,I]=grass,tris=[];for(let i=0;i<I.length;i+=3)tris.push([0,1,2].map(k=>[V[2*I[i+k]],V[2*I[i+k]+1]]))
 let add=([v,ix],p)=>{let n=v.length/2;for(let q of p)v.push(round(q[0]*100)/100,round(q[1]*100)/100);for(let i=2;i<p.length;i++)ix.push(n,n+i-1,n+i)},left=[[],[]]
 for(let q of quads){let turn=0;q.forEach(([x,z],i)=>{let [u,v]=q[(i+1)%4];turn+=x*v-u*z});if(turn<0)q.reverse()
  tris=tris.flatMap(t=>{let rest=[],p=t;for(let i=0;i<4&&p.length>2;i++){let [a,b]=q[i],[u,v]=q[(i+1)%4],side=p.map(([x,z])=>(u-a)*(z-b)-(v-b)*(x-a)),into=[],out=[]
    p.forEach((o,k)=>{let n=(k+1)%p.length,f=side[k],g=side[n];(f>=0?into:out).push(o);if(f*g<0){let m=f/(f-g),w=[o[0]+(p[n][0]-o[0])*m,o[1]+(p[n][1]-o[1])*m];into.push(w);out.push(w)}})
    if(out.length>2)rest.push(out);p=into}
   if(p.length>2){if(p===t)add(stone,t);else add(stone,p);return rest}return [t]})}
 for(let p of tris)add(left,p);ground[8]=left}
function bollard(x,z,c){let g=gnd(x,z),t=store('trim',x,z);block(t,x,z,g-.1,1,.17,.17,1,0,seen(c),13,.3);furniture.push([x,z,x,z,.12,false])}
function pillar(x,z){let g=gnd(x,z);level(g);let [s]=along(x,z),[u,v]=spot(s+1,0),[a,b]=spot(s,0),f=grid(x,z,u-a,v-b);box_('trim',f,0,0,-.4,.62,2.1,.62,0xf1f0ec);for(let e of [-1,1])face('trim',[at3(f,-.45,e*.45,1.65),at3(f,.45,e*.45,1.65),at3(f,.45,0,2.05),at3(f,-.45,0,2.05)],[-f.uz*e*.4,.45,f.ux*e*.4],0xe2e0da);for(let e of [-1,1])face('trim',[at3(f,e*.45,-.45,1.65),at3(f,e*.45,.45,1.65),at3(f,e*.45,0,2.05)],aside(f,e),0xe2e0da);furniture.push([x,z,x,z,.4,false])}

const PLOTS=CITY.kit([0,0],[1,0]) // the tools of city/plots.js, in metres of the game
const SMALL=[[1083.1,25.2,4,'arch'],[1040,17.4,8,'boards'],[1066.7,15.5,4,'shelter'],[1094,15.4,2,'brownSign'],[1080,29.5,3,'kiosk'],[1086.6,24,1,'board'],[927,-10.4,3,'benches'],[935.5,-17,3,'benches2'],[949.5,-8.4,3,'cabinets']] // single things from city/claremont-blocks.js: s, d, how far they reach
// what stands in the street: where, how far it reaches, and what CITY.claremont.small has to know to draw it
const GREEN=0x37594a,OLIVE=0x7d7350,STREET=[...[[408,411.3,-7.6,-9.8,2.2,GREEN,GREEN,1],[411.7,415.4,-8,-9.8,2.05,0x858b8e,0x2c5c9c,2],[427.5,431,-7.7,-10.1,2,GREEN,0x4a7ac0,3],[499.6,503.6,-7.3,-9.7,2.1,GREEN,GREEN,4],[445.9,447.9,-24.4,-20.2,2.05,GREEN,GREEN,5],[507.6,509.4,-25.6,-21.8,2.1,GREEN,0x2c5c9c,6],[508,509.6,-32.6,-30.2,2,GREEN,GREEN,7]].map(q=>[(q[0]+q[1])/2,(q[2]+q[3])/2,4,'stall',...q]),
 // boxes of the power and telephone companies
 ...[[427.4,-7,1.1,.45,1.25,0x9aa3a4],[416.7,9.2,1.2,.5,1.42,OLIVE],[585.8,8.3,1.15,.5,1.5,OLIVE],[639.6,-8.2,.9,.45,1.05,0x767c80]].map(q=>[q[0],q[1],1,'cabinet',...q]),
 // bins
 ...[[505.8,-8.4],[565.9,7.8],[577.3,7.3],[517.4,-41.7]].map(q=>[...q,1,'bin',...q]),[504.5,-8.3,1,'bin',504.5,-8.3,0xb03a2c],...[[424.9,-7.6],[453.2,-9],[454.6,-8.1],[527.7,-8.2],[436.6,8.5]].map(q=>[...q,1,'dome',...q]),[563.9,8.4,1,'wheelie',563.9,8.4],
 // bollards, tubs, and the steel round the young trees
 ...[[447.2,-26.4],[447.3,-31.1],[447.1,-19],[7465.2,7420.4],[7466.2,7422],[7467.4,7421.4]].map(q=>[...q,1,'bollard',...q,'gravel']),...[[528.7,8.4],[529.8,10.2]].map(q=>[...q,1,'bollard',...q,'timber']),...[[7462.2,7415.8],[7464.6,7417.4],[7468.6,7422.6],[7467.4,7423.2]].map(q=>[...q,1,'bollard',...q,'steel']),
 ...[[447,-33.4],[447,-37.5],[447.1,-42.4],[447.2,-46.6]].map(q=>[...q,1,'pot',...q,.46,.72]),...[[7473.3,7420.3,.5,.72],[7473.8,7422.3,.5,.72],[7472.7,7425,.72,.9]].map(([x,z,r,h],i)=>[x,z,2,'pot',x,z,r,h,0xaaa295,i===1?'aloe':'green']),
 [7468.2,7419.9,1,'cage',7468.2,7419.9],[7471.4,7420.7,1,'cage',7471.4,7420.7],...[601.6,607.1,612.7,618.2,623.8,628.6].map(s=>[s,9.3,1,'stakes',s,9.3]),
 // signs: a way that is closed, boards that show the way to the station, signs for parking, and boards on the pavement
 [436.4,-7,1,'post',436.4,-7,2.5,436.4,20,[[2.2,.3,'no entry']]],[437.1,-7.5,1,'post',437.1,-7.5,2.5,480,-7,[[2.2,.5,.6,0x8e9496]]],[542.8,9.6,1,'post',542.8,9.6,2.5,530,0,[[2.2,.3,'no turn']]],[541.9,16.6,1,'post',541.9,16.6,2.7,530,10],[565.4,6.62,1,'post',565.4,6.62,3.2,565.4,0,[[2.9,.24,'parking'],[2.4,.4,.45,0xe6e7e3]]],
 [456.2,-8.5,2,'board2',455.5,-8.5,456.9,-8.5,2.2,2.95,[['Claremont',2.6,1.15,.24],['<  Station',2.36,.9,.17]],[456.2,10]],[524.7,9.3,2,'board2',524.7,8.6,524.7,9.9,2.15,2.95,[['Claremont',2.66,1.05,.22],['Station  >',2.4,.85,.17]],[560,9]],[520.8,-7.7,2,'board2',520.8,-7,520.8,-8.4,2.15,2.95,[['Claremont',2.66,1.1,.22],['<  Station',2.4,.9,.17]],[500,-7.7]],[580.9,7.4,2,'board2',581.7,7.5,580.1,7.3,2.1,3.1,0,[580.9,-10]],
 [524.6,12.4,1,'aframe',524.6,12.4,526,0],[552,-8,1,'aframe',552,-8,552,0,0xb23a2e,0xe6e4dc],[599,-7.9,1,'aframe',599,-7.9,597,10,0xd8d5cc,0xb23a2e],[538.6,-8,1,'aframe',538.6,-8,538.6,10,0xb23a2e,0xe6e4dc],
 [607,-12,2,'hut',607,-12],[633.4,17.6,3,'treeAloe',633.4,17.6,4.7,5],[637,18.6,3,'treeAloe',637,18.6,4.9,6],[630.6,16.4,2,'treeAloe',630.6,16.4,4.4,3]]
// bushes that nobody clips: from s, d to s, d, how high, and their colours
const DARK=[0x8fa865,0x7f9a5a,0x9db670,0x748c50],WHITISH=[0xdfe3cf,0xeceade,0xc9d2b4],MIXED=[0xb6cc7c,0xa3bd6c,0xc6d68c,0x93ab60]
const BUSHES=[[1065.4,26.6,1076.6,27,2.1,DARK],[1064.4,29.4,1079,30.4,3.2,DARK],[1057.4,24.5,1057.2,36,1.8,MIXED],[1063.6,31,1063.9,44,2.6,DARK],[1087.4,27.2,1108,26,1.7,DARK],[1110,26.6,1134,25.6,1.4,MIXED],[1137,26,1157,26.2,1.7,DARK],[1096,29.6,1101,30.4,3.4,DARK],[1121,30.6,1129,31.6,3,DARK],[1146,31,1152,32.4,3.2,DARK],
 ...[1000.6,1003.6,1007.6,1012,1016.6,1020.6,1024.8,1029.6].map((s,i)=>[s,19,s+1.5,19.3,[1.5,1.2,1.7,1.35][i%4],i%3===1?DARK:MIXED])]
BUSHES.push([1267,16,1277.6,15.8,2.8,DARK],[1278.4,15.8,1291.6,15.6,3,MIXED],[1292.6,16.4,1298,18.4,2.6,DARK],[1247.6,14.8,1256,13.2,2.2,DARK],[929.6,-13.6,936.6,-13.2,3.4,MIXED],[930.4,-15.6,934.6,-16.4,2.4,DARK])
// Clipped bushes with round tops round the square of the library: from s, d to s, d, how wide and how high. They stand at a slant, like the paving they frame
const CLIPPED=[[906.9,-12.5,909.4,-18.6,2.5,1.85],[911.5,-10,915.65,-16.9,3,1.95],[911,-11,912.9,-17.3,1.6,1.6],[917.6,-9.1,919.1,-13,1.6,1.35],[920.7,-6.9,922.1,-9,2.5,1.4],[918.75,-10.9,923.75,-11.6,1.8,1.5],[924.6,-6,925.6,-11.1,2.6,2.05],
 [932,-12,935.5,-10.3,1.7,1.5],[935.5,-10.3,939.8,-8.5,1.7,1.45],[939.8,-8.5,946.5,-10.7,1.7,1.4],[946.5,-10.7,950,-12.7,1.7,1.4]]
const clipped=([s0,d0,s1,d1,wide,high])=>CITY.claremont.cushion(spot(s0,d0),spot(s1,d1),wide,high)
// bougainvillea that has grown over a garden wall: from s, d to s, d, and how high
const FLOWERING=[[1223.6,12.7,1240,11.8,3.3],[1263,11.6,1266.6,14.6,3]]
function flowering([s0,d0,s1,d1,h],i){let n=Math.ceil((s1-s0)/.95);for(let k=0;k<n;k++){let q=hash(k+i,s0),[x,z]=spot(s0+(s1-s0)*(k+.5)/n,d0+(d1-d0)*(k+.5)/n+(q-.5)*.7),high=h*(.72+.42*hash(k,d0));shape(shrub,new T.Color(DARK[k%4]).multiplyScalar(1.5),x,high*.36,z,1.7,high*.86,1.7,0,k*2.4);shape(shrub,new T.Color(MIXED[k%4]).multiplyScalar(1.4),x,high*.7,z,1.45,high*.55,1.45,0,k*1.7);for(let j=0;j<2;j++){let w=.55+.4*hash(j,k),a=k*2+j*3;shape(bloom,new T.Color(1.05,.8,.62),x+.55*cos(a),high*(.45+.5*hash(k,j)),z+.55*sin(a),w,w*.8,w,0,a)}}}
const WILDFLOWERS=[[1095,1108,19.6,23],[1110,1134,19.4,22.6],[1137,1156,19.4,22.6]] // green with white flowers between the pavement and the railings of the gardens
const PIECES=[[...MOSQUE.at(0,4),12,mosque],[...LYCH.at(0,1.4),5,lychgate],[...PYRAMID,30,pyramid]]
{let cut=(list,make,step)=>{for(let r of list){let n=max(1,Math.ceil((r[1]-r[0])/step));for(let i=0;i<n;i++){let q=[...r];q[0]=r[0]+(r[1]-r[0])*i/n;q[1]=r[0]+(r[1]-r[0])*(i+1)/n;let [s0,s1,d,fn]=make(q);PIECES.push([...spot((s0+s1)/2,d),(s1-s0)/2+1,fn])}}}
 cut(FENCES,fence,3.6);for(let [c,...f] of TURNS)for(let i=1;i<c.length;i++){let [s,d]=c[i-1],[u,v]=c[i],n=Math.ceil(hypot(u-s,v-d)/3.6);for(let k=0;k<n;k++){let a=s+(u-s)*k/n,b=s+(u-s)*(k+1)/n,o=d+(v-d)*k/n,e=d+(v-d)*(k+1)/n;PIECES.push([...point((a+b)/2,(o+e)/2),2,fence([a,b,o,...f,...f.length<3?[undefined]:[],e])[3]])}}
 for(let l of RUNS)l.forEach(([s,d,kind,how],i)=>{let a=point(s,d),q=l[i+1],b=l[i-1];if(how?.post!==0&&b?.[3]?.post!==0)PIECES.push([...a,1,()=>PLOTS.corner(a,[b&&[b[2],b[3]],q&&[kind,how]])]);if(!q)return
  let e=point(q[0],q[1]);PIECES.push([(a[0]+e[0])/2,(a[1]+e[1])/2,hypot(e[0]-a[0],e[1]-a[1])/2+1,()=>PLOTS.stretch(a,e,kind,how)])})
 PIECES.splice(PIECES.findIndex(p=>p[3]===mosque),1) // the mosque is drawn in the place of its building
 for(let [s0,s1,d,gap,c] of BOLLARDS)for(let s=s0;s<=s1;s+=gap){let [x,z]=spot(s,d);PIECES.push([x,z,1,()=>bollard(x,z,c)])}
 for(let [s,d] of PIERS){let [x,z]=spot(s,d);PIECES.push([x,z,1,()=>pillar(x,z)])}
 for(let [s,d,u,v,h,cols] of BUSHES){let n=Math.ceil(hypot(u-s,v-d)/6);for(let i=0;i<n;i++){let a=spot(s+(u-s)*i/n,d+(v-d)*i/n),b=spot(s+(u-s)*(i+1)/n,d+(v-d)*(i+1)/n);PIECES.push([(a[0]+b[0])/2,(a[1]+b[1])/2,5,()=>PLOTS.tufts(a,b,h*.42,h/.95,cols,h*.62,i+s,h*.16)])}}
 for(let c of CLIPPED){let [x,z]=spot((c[0]+c[2])/2,(c[1]+c[3])/2);PIECES.push([x,z,hypot(c[2]-c[0],c[3]-c[1])/2+2,()=>clipped(c)])}
 for(let [i,f] of FLOWERING.entries())PIECES.push([...spot((f[0]+f[2])/2,(f[1]+f[3])/2),(f[2]-f[0])/2+2,()=>flowering(f,i)])
 for(let [s0,s1,d0,d1] of WILDFLOWERS)for(let s=s0;s<s1;s+=8){let e=min(s+8,s1),a=spot(s,0),b=spot(e,0),K=CITY.kit(a,[(b[0]-a[0])/(e-s),(b[1]-a[1])/(e-s)]);PIECES.push([...spot((s+e)/2,(d0+d1)/2),6,()=>{K.bed(0,e-s,d0,d1,.95,MIXED);for(let o of [d0+.5,(d0+d1)/2,d1-.4])K.tufts([0,o],[e-s,o],.78,.42,WHITISH,1.1,o,.25)}])}
 PIECES.push([...spot(1055.3,18.3),3,()=>{let [x,z]=spot(1055.3,18.3);CITY.claremont.grow.skirt(x,z,4,17)}])
 for(let [s,d,r,name,...how] of [...SMALL,...STREET])PIECES.push([...point(s,d),r,()=>{gather();try{CITY.claremont.small[name](...how)}finally{hang()}}])
 }

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
// an outline without its small kinks, so that a front is one wall
const straight=p=>{p=p.slice();for(let again=true;again&&p.length>4;){again=false;let best=[.9,-1];p.forEach(([x,z],i)=>{let [a,b]=p.at(i-1),[u,v]=p[(i+1)%p.length],l=hypot(u-a,v-b)||1,d=abs((x-a)*(v-b)-(z-b)*(u-a))/l;if(d<best[0])best=[d,i]});if(best[1]>=0){p.splice(best[1],1);again=true}}return p}
// the pavement in front of an outline, every few metres
const pavement=p=>{let all=[];p.forEach(([x,z],i)=>{let [u,v]=p[(i+1)%p.length],n=Math.ceil(hypot(u-x,v-z)/4);for(let k=0;k<n;k++)all.push([x+(u-x)*k/n,z+(v-z)*k/n])});let far=all.map(q=>abs(along(...q)[1])),near=min(...far);return all.filter((_,i)=>far[i]<near+1.6)}
// a building that city/claremont-blocks.js draws piece by piece, with its own outline
const byHand=(b,f)=>{let {draw,plan}=CITY.claremont.blocks[f.hand],q=b.slice(0,6);q.length=6;if(q[5]==='roof')q[5]='yes';q[2]=plan.map(([s,d])=>spot(s,d));if(size2(q[2])*size2(b[2])<0)q[2].reverse();q[0]=f.floors;q[1]=round(size(q[2]));q[3]='';q.wall=q.paint=f.wall;q.draw=(...v)=>{gather();try{return draw(...v)}finally{hang()}};return q}
const size2=p=>p.reduce((n,[x,z],i)=>{let [u,v]=p[(i+1)%p.length];return n+x*v-u*z},0)
function dress(rows,mine){
 let wear=(b,p,f,floors,foot=pavement(p))=>{let q=[...b];q.length=min(q.length,6);q[0]=floors||f.floors;q[1]=round(size(p));q[2]=p;if(q[5]==='roof')q[5]='yes'
  let {more,sides,plan,cut,over,outline,fresh,hand,...front}=f,own=q.front={on:['Main Road'],foot,...front};if(front.roof===undefined)delete own.roof
  own.porch=more&&((e,m)=>{if(e.joined||e.l<2.4)return;let [s,d]=along(e.x,e.z),[X,Z]=spot(s,0),l=hypot(X-e.x,Z-e.z)||1;if(!sides&&((X-e.x)*e.nx+(Z-e.z)*e.nz)/l<.55)return;let k=kit(e,m);gather();more(k);k.finish();hang()})
  q.wall=q.paint=f.wall;q.length=max(q.length,6);if(f.roof!==undefined)q.roof=f.roof;if(plan!==undefined)q.plan=plan;return q}
 for(let [s,d] of GONE){let [x,z]=spot(s,d),i=rows.findIndex(b=>inside(x,z,b[2]));if(i>=0)rows.splice(i,1)}
 for(let [s,d,front] of ROWS){
  let [x,z]=spot(s,d),i=rows.findIndex(b=>!b.draw&&b[5]!=='roof'&&inside(x,z,b[2])),b=rows[i]
  if(front.fresh){if(!mine(x,z))continue;b=[1,500,[],'',999,'yes'];i=rows.length}else if(i<0)continue
  let p=(front.outline?front.outline.map(q=>q[1]>1e3?q:spot(...q)):b[2]).slice();if(p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop();if(!front.outline)p=straight(p)
  let out=[]
  for(let [s0,s1,f] of front.cut||[[-1e4,1e4,front]]){let q=f===front?p:f.outline?f.outline.map(o=>spot(...o)):p;if(s0>-1e4)q=slice(q,s0,1);if(s1<1e4)q=slice(q,s1,-1);if(f.hand)out.push(byHand(b,f));else if(q.length>2&&size(q)>12)out.push(wear(b,q,f))}
  rows.splice(i,1,...out)
  for(let [q,n,f] of front.over||[]){ // a block that stands back above the shops
   let t=wear(b,q,f,n,pavement(p)),mx=q.reduce((a,v)=>a+v[0],0)/q.length,mz=q.reduce((a,v)=>a+v[1],0)/q.length;t[3]='';t.podium=out.find(o=>inside(mx,mz,o[2]));rows.push(t)}}}

CITY.streetKit={kit,lettering,straight} // for city/vineyard-road.js
CITY.local=CITY.local||[]
// The last garden of Heatherton Road was laid out when the map ended there, and its corner lies in Leslie Road. It comes
// back to the pavement. This has to happen before city/homes.js draws the garden
CITY.local.unshift((area,i,j,data)=>{if(area==='south')for(let b of data.homes||[])if(b.street==='Heatherton Road')for(let l of b.lines||[]){let k=l.findIndex(p=>p[0]===67.93&&p[1]===8.4);if(k<0)continue;if(k)l.splice(k-1,2,[57,5.8]);else l[0]=[57,5.8,...l[0].slice(2)]}})
CITY.local.push((area,i,j,data)=>{
 if(area!=='claremont'&&area!=='south'||data.claremontMain)return
 data.claremontMain=true
 if(area==='south'&&j>=13)for(let b of data.B)if(b[6]===1&&b[2].some(q=>q[1]>6760&&q[1]<7400))b.length=6 // these stood at the edge of the map; now the streets go on
 if(i<14||i>15||j<13||j>16)return
 pave(data.ground)
 let mine=(x,z)=>Math.floor(x/500)===i&&Math.floor(z/500)===j
 dress(data.B,(x,z)=>(area==='south'||j>14)&&mine(x,z))
 // what is built by hand gets the outline of its own walls, so that nobody can walk or drive through them
 let by=(x,z,draw,floors,paint,f,plan)=>{let b=data.B.find(b=>!b.draw&&inside(x,z,b[2]));if(b){b.length=6;b[0]=floors;b.paint=paint;b.draw=draw
  let turn=p=>p.reduce((n,[x,z],i)=>{let [u,v]=p[(i+1)%p.length];return n+x*v-u*z},0),q=plan.map(([a,c])=>f.at(a,c).map(v=>round(v*100)/100));if(turn(q)*turn(b[2])<0)q.reverse();b[2]=q;b[1]=round(size(q))}}
 by(7359.5,6872.5,mosque,2,0x565b66,MOSQUE,[[-7.6,0],[7.6,0],[7.6,11.4],[-7.6,11.4]])
 by(7465,7790,church,2,0xf1f0ec,CHURCH,[[-13.5,1.5],[-5.5,1.5],[-5.5,-.8],[-.5,-.8],[-.5,1.5],[4.2,1.5],[4.2,-2.6],[11.8,-2.6],[11.8,1.5],[12.5,1.5],[12.5,11],[-13.5,11]])
 by(7383,7530,stSaviour,3,0xa98f68,SAVIOUR,[[-7.7,1],[-4.1,1],[-4.1,0],[4.1,0],[4.1,1],[7.7,1],[7.7,5.4],[10.5,5.4],[10.5,8.8],[7.7,8.8],[7.7,27.5],[4.1,27.5],[4.1,29],[3.4,29],[3.4,41],[-3.4,41],[-3.4,29],[-4.1,29],[-4.1,27.5],[-7.7,27.5]])
 let first=area==='claremont'||j===13 // of the two scenes that share a square, only one brings the small things
 if(first&&!(area==='claremont'&&j===13))for(let [x,z,r,fn] of PIECES)if(mine(x,z))(data.local??=[]).push([x,z,r,fn])
 let near=(x,z)=>{let [s,d]=along(x,z);return [s,d,abs(d)<(d>0&&s>650&&s<1060?28:24)&&s>1&&s<1330]}
 // the walls that the map makes up for gardens give way along the road
 if(data.walls)data.walls=data.walls.filter(w=>{if(inside(w[0],w[1],CHURCHYARD))return false;let [s,d,on]=near(w[0],w[1]);return !(on||s>1&&s<640&&abs(d)<95)||s>1186&&d>14})
 let clear=(x,z)=>data.B.some(b=>b.front&&inside(x,z,b[2]))
 if(data.trees)data.trees=data.trees.filter(([x,z])=>{let [s,d,on]=near(x,z);if(clear(x,z)||inside(x,z,CHURCHYARD))return false;if(!on)return true;return s>640&&d>18&&s<722||s>1045&&d>27&&s<1185||s>1186&&(d>45||d<-12)})
 if(first&&!(area==='claremont'&&j===13)){
  for(let [s,d,h,w,kind] of [...TREES,...YARD]){let [x,z]=point(s,d).map(v=>round(v*10)/10),own=GROWN[kind];if(!mine(x,z))continue
   if(own)CITY.limbTree(x,z,(X,Z)=>own.draw?CITY.claremont.grow[own.draw](X,Z,h,w):CITY.kit([X,Z],[1,0]).tree(0,0,{...own,h,w}));(data.trees??=[]).push([x,z,own?9:kind,h,w])}
  for(let [s,d] of LAMPS){let [x,z]=spot(s,d),[u,v]=spot(s,0);if(mine(x,z))(data.lamps??=[]).push([x,z,Math.atan2(u-x,v-z),'tall'])}
  if(data.signals)data.signals=data.signals.filter(([x,z])=>{let [s,d]=along(x,z);return !(s>262&&s<285&&d>0&&d<12)&&(s<405||s>640||abs(d)>15)})
  for(let [s,d,way] of SIGNALS){let [x,z]=spot(s,d),[u,v]=abs(way)>1?spot(s,d+way):spot(s+way,d);if(mine(x,z))(data.signals??=[]).push([x,z,Math.atan2(u-x,v-z)])}
  for(let s of FORECOURT){let [x,z]=spot(s,-11.4),[u,v]=spot(s-.25,0);if(mine(x,z))(data.cars??=[]).push([x,z,Math.atan2(u-x,v-z),'sale'])}
  for(let [a,b,d] of PARKING)for(let s=a+3;s<b-2;s+=6){let [x,z]=spot(s,d),[u,v]=spot(s+(d<0?1:-1),d);if(mine(x,z))(data.cars??=[]).push([x,z,Math.atan2(u-x,v-z)])}}
 if(first&&i===14&&(j===15||j===16))grove(data,mine)
})

let named=ROWS.flatMap(([,,f])=>[f,...(f.cut||[]).map(q=>q[2])]).flatMap(f=>f.shops||[])
CITY.shopNames=[...new Set([...(CITY.shopNames||[]),...named])]
Object.assign(CITY.signColours??={},{'Clicks':['#24356e','#ffffff'],'Montclare Place':['#2b5a86','#ffffff'],'Virgin Active':['#e9e7e2','#c22f2b'],'Absolute Pets':['#24304a','#ffffff'],'Sorbet':['#eceae4','#3d4145'],'Mellins':['#eceae4','#3d4145'],"I Love NY Pizza":['#c22f2b','#ffffff'],'Kauai':['#e9e7e2','#3a7a3f'],
 'Stones':['#1f2023','#d85a9a'],'The Tin Roof':['#d9d6cc','#26282b'],'Esports Arena':['#1b1c1f','#d8392f'],'African Bank':['#ffffff','#2a62a8'],'Vault':['#26282b','#ffffff'],'Life Upgraded':['#2b6ea8','#ffffff'],'Vodacom':['#c9252c','#ffffff'],'Backup Power & Water':['#2b6ea8','#ffffff'],'Respublica':['#202225','#ffffff'],
 'KFC':['#c22f2b','#ffffff'],'Pedros':['#d8752a','#ffffff'],'Hungry Lion':['#c22f2b','#f2c23a'],'Fish & Chips':['#b93a2e','#ffffff'],'Alabay Trading':['#c22f2b','#ffffff'],'Bristle Stores':['#b5452c','#ffffff'],'Mazda':['#202225','#ffffff'],'MG':['#c22f2b','#ffffff'],'Europcar':['#3aa53f','#ffffff'],'BMW':['#f1f0ec','#26282b'],
 'BMW Constantia':['#f1f0ec','#26282b'],'Supa Quick':['#23468f','#f2d23a'],'Auto 1':['#202225','#ffffff'],'Cape Eye Hospital':['#f1f0ec','#2d3a56'],'Kingsbury Hospital':['#f1f0ec','#2a62a8'],'Essential Health':['#2f3436','#e8e2d0'],'@home':['#34383b','#ffffff'],'Grannygoose':['#34383b','#ffffff'],"Ocean's 2 Fisheries":['#2a62a8','#ffffff'],
 'Old Mutual':['#eef0ea','#2f8a4a'],'Planet Fitness':['#2350a8','#ffffff'],'Checkers':['#1f9aa0','#ffffff'],'Dis-Chem Pharmacy':['#2f8a4a','#ffffff'],"Roman's Pizza":['#2b2523','#e0452f'],'Ackermans':['#26356e','#ffffff'],'Exact':['#24272a','#ffffff'],'Studio 88':['#24272a','#ffffff'],'STBB':['#24272a','#ffffff'],'Sportscene':['#24272a','#ffffff'],
 'Cash Converters':['#e0a52e','#ffffff'],'Beares':['#ece8dc','#c22f2b'],'Orange Weave':['#4a3a30','#e88a3a'],'Atlas Finance':['#c22f2b','#ffffff'],'Fashion Fusion':['#24262e','#6f86cc'],'The Bed Centre':['#1d5a3c','#ffffff'],'Claremont Central':['#2f6d4a','#ffffff'],'To Let':['#e4e2dc','#26282b']})
}
