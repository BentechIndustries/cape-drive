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
// Letters on a wall, w wide and h high in all, across or one below the other
function lettering(text,x,y,z,w,h,nx,nz,c,upright){
 let cv=document.createElement('canvas'),n=text.length;[cv.width,cv.height]=upright?[64,n*52]:[n*44,64]
 let g=cv.getContext('2d');g.fillStyle=ink(c);g.font='bold 52px Arial';g.textAlign='center';g.textBaseline='middle'
 if(upright)[...text].forEach((c,i)=>g.fillText(c,32,i*52+28));else g.fillText(text,cv.width/2,34,cv.width-8)
 let map=CITY.drawnOnce(new T.CanvasTexture(cv));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,alphaTest:.4,roughness:.5}));o.position.set(x,y,z);o.rotation.y=Math.atan2(nx,nz);o.userData.still=o.userData.own=true;o.userData.solid=false;plaques.add(o)}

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
   k.posts(126,216,6.2,0,4.6,.8,.3,0x3d4043,20);k.columns(150.6,158,7,3,5.7,.32,0x4a4d50,{square:true});k.slab(150,158.6,5.6,.6,3.6,0xb7bbbd);for(let i=0;i<4;i++)k.slab(151.5,157.5,-.1,.16+i*.17,2.2-i*.5,0x5a5d60);k.words('THE CLAREMONT',154.3,5.9,.4,4.5,CHARCOAL,{out:3.7})
   for(let [s0,s1] of [[126,150],[159,214]]){k.posts(s0,s1,2.4,k.top+1,1,.05,.05,0x55595c,13,-.2);k.slab(s0,s1,k.top+1.95,.06,.08,0x55595c)}},
  over:[[[-18,-37,139,158],10,0],[[-39,-57,134,152],9,1],[[-64,-82,129,147],10,0],[[-84,-100,135,152],9,1],[[-18,-36,183,201],10,1],[[-38,-56,180,198],9,0],[[-62,-80,178,196],9,1],[[-82,-99,173,191],10,0]].map(([[d0,d1,s0,s1],n,turn])=>[[spot(s0,d0),spot(s1,d0),spot(s1,d1),spot(s0,d1)],n,{...flats,high:3,wall:0xecebe6,trim:0xdfe0de,bay:3.6,frac:.6,rails:'glass',whole:!turn,reach:1.3,top:.4,shops:false,sides:true,
   more(k){if(k.l<8)return;let q=turn?k.l/2-1.6:-k.l/2+1.6;k.part(q,.02,.4,k.top-.6,2.3,.1,0xa9b7c4);for(let i=0;i<n;i++)roundWindow(k,q,i*3+1.7,.62);k.part(0,-.6,k.top+.35,.22,k.l+.8,1.6,0xc3c6c6)}}])}],
 [240,-30,{cut:[ // Stones, black with a magenta ground floor, and the grey block at Hawthorne Road
  [-1e4,243,{...late,floors:3,high:3.7,wall:0x3a3b42,trim:0x2a2b31,kind:1,bay:3.4,frac:.7,sill:.9,head:2.6,top:1.1,board:0x2b2c31,slab:0x2b2c31,shops:['Stones','The Tin Roof'],
   more(k){k.slab(226,243,.1,2.7,.07,0xa8489b);k.slab(226,243,-.2,1,.1,0x2b2c31);k.windows([229,232,238],1.5,.9,1,{frame:BLACK,rim:.08});k.slab(239.5,242.5,.1,2.6,.12,BLACK)
    let y=k.first-.42;for(let i=0;i<9;i++)k.slab(226+i*2,227+i*2,y,.8,2.72,i%2?0x2b2c31:0xe6e4de);k.slab(230.5,238,k.first+.7,2.6,.12,0xdfe6e6);k.words('THE TIN ROOF',234.2,k.first+2,1.5,6.6,NAVY,{out:.18});k.shape([[230,k.top+1],[239,k.top+1],[238,k.top+2.2],[231,k.top+2.2]],0x3a3b42,-.1);k.words('STONES',234.5,k.top+1.5,.8,4,WHITE,{out:.06})}}],
  [243,1e4,{...late,floors:4,high:3.5,wall:0x8f9396,trim:0x55595d,kind:3,bay:2.4,frac:.96,sill:.9,head:2.6,rails:'rail',whole:true,reach:1.1,top:.7,board:BLACK,slab:0xd99b80,shops:['Esports Arena','Liquor','My Diner'],
   more(k){k.slab(243,262,k.first-.1,1.3,2.5,0xd99b80);k.posts(243,262,3.2,k.first+1.2,10,.18,1.3,0x55595d)}}]]}],
 [294,-30,{cut:[ // Stadium on Main, then a black old house with columns on the pavement
  [-1e4,300.7,{outline:[[277,-13],[300.7,-13],[300.7,-36],[272,-36],[272,-17.5]],...late,floors:2,high:4.6,wall:0x9a9fa2,trim:0x7b6248,kind:0,top:.7,board:0x2b2d30,slab:0x4c4f52,shops:['African Bank','African Bank','Ignite','Fitness','To Let'],
   more(k){k.glass(272,302,k.first+1.1,1.9,0x3d5f86,{bay:1.9});k.slab(272,303,k.first+3.1,1.5,.14,0x8a6a4a,21);k.slab(272,303,k.first+.2,.8,.14,0x8a6a4a,21);k.slab(264,272,k.first+.2,5.1,.12,0xaeb2b4,21);k.words('S.O.M',268.3,k.first+3.4,1.6,4.6,WHITE,{back:0x2a5f9e});k.words('STADIUM ON MAIN',287,k.first+3.9,.8,11,WHITE,{out:.2})}}],
  [300.7,1e4,{floors:2,wall:0x3a3c40,hand:'blueWhistle'}]],
  over:[[[[7443,7049],[7500,7041.5],[7502.5,7068],[7447.5,7076]],7,{...late,high:3.6,wall:0xe6e6e2,trim:0xc9cbca,kind:3,bay:3,frac:.92,sill:.9,head:2.5,top:.8,shops:false}]]}],
 [330,-20,{...late,floors:2,high:4.4,wall:0x34373b,trim:0x26282b,kind:3,bay:4.4,frac:.92,sill:.5,head:3.6,top:1,board:0x26282b,slab:0x34373b,cover:0,shops:['Vault','Vault'],
   more(k){k.slab(320,336.5,k.first-.05,1.05,1.1,0x26282b);for(let i=0;i<12;i++){let s=323+i*1.1;k.shape([[s,k.first+.1],[s+.55,k.first+.8],[s+1.1,k.first+.1]],0x8f9296,1.16)}k.slab(335.4,339.4,k.first+.6,5.8,.25,0xc9b09a);k.words('VAULT',329,k.top+.5,.7,3.4,WHITE)}}],
 [356,-26,{outline:[[338,-13.4],[376.6,-13.6],[376.6,-32],[339,-34]],cut:[ // student rooms: grey-green with a white pattern, then a wing of red brick
  [-1e4,364,{...flats,floors:8,high:3,wall:0x5d6b66,trim:0x4c5955,bay:2.5,frac:.42,kind:1,sill:.75,head:2.4,dark:1,top:.8,board:0x2b6ea8,slab:0x4d5653,cover:0,shops:['Life Upgraded','Vodacom','Backup Power & Water','Cellular'],
   more(k){let y=k.first+.4;k.shape([[339,y],[343.5,y],[340.5,y+9],[339,y+9]],0xe4e6e2,.05);k.shape([[355,y],[356.6,y],[354.8,k.top-1.5],[350.5,k.top-1.5],[350.5,k.top-2.9],[353.4,k.top-2.9]],0xe4e6e2,.05);k.shape([[356.6,k.top-1.5],[363.6,k.top-1.5],[363.6,k.top-2.4],[356.6,k.top-2.4]],0xe4e6e2,.05);k.shape([[363,k.top-2.4],[363.6,k.top-2.4],[363.6,k.top-8.4],[355.8,k.top-8.4],[355.8,k.top-7.6],[363,k.top-7.6]],0xe4e6e2,.05);k.shape([[346,k.top+.7],[348.4,k.top+.7],[346.6,k.top-6],[344,k.top-9]],0xe4e6e2,.05)
    k.columns(338.6,363.8,5.1,1.9,k.first+.1,.24,0x9b9a94,{square:true});k.slab(338,364,k.first-.1,.35,2.4,0x9b9a94)}}],
  [364,1e4,{...flats,floors:8,high:3,wall:0xa4593f,brick:true,trim:0x4c5955,bay:3.1,frac:.38,kind:1,sill:.75,head:2.4,dark:1,top:.4,board:BLACK,slab:0x4d5653,cover:0,shops:['Respublica','Pharmacy'],
   more(k){k.columns(364.4,376,5.6,1.9,k.first+.1,.24,0x9b9a94,{square:true});k.slab(364,377,k.first-.1,.35,2.4,0x9b9a94);k.slab(364,370,k.first+.35,.9,.5,BLACK)}}]]}],
 [391,-28,{outline:[[7418.6,7148.2],[7452,7143],[7456,7173.7],[7421.5,7178.5]],cut:[ // the pink block with its round windows and stacked balconies, over tall columns
  [-1e4,1e4,{...flats,floors:11,high:3,wall:PINK,trim:0xd7dedd,bay:2.4,frac:.44,kind:1,sill:.75,head:2.3,dark:1,top:.7,board:BLACK,slab:0xb9b6b0,cover:0,shops:['The Hoppers','Tutors','Fitness','Bistro'],
   more(k){let y=k.first+3;k.slab(386.5,391.5,k.first,k.top+.7-k.first,.12,0x53575f);k.windows([387.9,390.1],y+.2,1.1,1.3,{frame:0x7d828a,rim:.04,from:.13});for(let i=1;i<9;i++)k.windows([387.9,390.1],y+.2+i*3,1.1,1.3,{frame:0x7d828a,rim:.04,from:.13})
    k.slab(376,386.5,k.top-5.6,6.3,.08,0xd4dcda);k.slab(391.5,408,k.top-5.6,6.3,.08,0xd4dcda);k.windows([...seq(377.6,386,2.6),...seq(393,406,2.5)],k.top-5,1.1,1.3,{rim:.05,frame:0x3d4145,from:.09});k.windows([...seq(377.6,386,2.6),...seq(393,406,2.5)],k.top-2,1.1,1.3,{rim:.05,frame:0x3d4145,from:.09})
    k.slab(376,380.6,k.first+.2,k.top-6.2-k.first,.08,PINK);for(let i=0;i<8;i++)for(let s of [377.4,379.6])if(k.on(s))roundWindow(k,k.a(s),k.first+1.5+i*3,.55)
    for(let i=0;i<8;i++){let s=k.a(404.6);if(abs(s)<k.l/2)curvedBalcony(k,s,k.first+i*3,3.1,1.7,PINK)}
    k.columns(377,407,5.6,1.9,k.first+.2,.24,0x34373b,{square:true});k.slab(376,408,k.first-.05,.4,2.4,0xa9a7a2);for(let s of [379.8,385.4,391,396.6,402.2])k.slab(s-.35,s+.35,0,3,.35,0x9a4a32,6)}}]]}],
 [414,-25,{...old,floors:2,high:3.9,wall:0x43474b,trim:0x5c6165,bay:2.8,frac:.8,kind:3,sill:.7,head:2.9,top:.6,board:0x8e2f2a,slab:0x34373a,shops:['Tammy','Pedros','Superette']}],
 [430,-24,{...late,floors:1,high:4.6,wall:0xf0ece4,trim:0x6b4a32,kind:0,top:2.6,board:RED,slab:RED,shops:['KFC','KFC','KFC'],
  more(k){k.all(3.95,.35,.5,RED);k.all(4.4,2.7,.16,0x7a5a3e);k.posts(-1e4,1e4,.34,4.45,2.65,.1,.14,0x4d3626,13,.18);k.words('KFC',427,5.8,1.7,3.4,RED,{back:WHITE,out:.4});k.words('KFC',439,5.6,1.2,2.4,RED,{back:WHITE,out:.4})},sides:true}],
 [478,-40,{...late,floors:3,high:3.9,wall:0x8f8d86,trim:0x807e77,kind:0,top:.5,shops:false,cover:0, // the Werdmuller Centre of 1973, raw concrete on columns, empty and boarded up
  more:werdmuller,sides:true,over:[[[[7447,7240],[7472,7237],[7474,7252],[7449,7255]],4,{...late,high:3.4,wall:0x8a8881,trim:0x7c7a73,kind:0,top:.3,shops:false}],[[[7484,7226],[7502,7224],[7504,7238],[7486,7240]],4,{...late,high:4.4,wall:0x94928b,trim:0x7c7a73,kind:0,top:.3,shops:false}]]}],
 [531,-20,{cut:[
  [-1e4,526.5,{...old,floors:1,high:4.4,wall:0xe9e5dc,trim:RED,top:.9,board:RED,slab:RED,shops:['Hungry Lion'],more(k){k.all(4.9,.12,.2,0xe8b23a)},sides:true}],
  [526.5,1e4,{...old,floors:1,high:4.4,wall:0xd6c19c,trim:0xc7b18c,top:1,board:0xb93a2e,slab:0x5c6b52,shops:['Fish & Chips','Fish & Chips','Superette'],
   more(k){k.shape([[527,5.3],[543,5.3],[543,5.9],[539.5,6.3],[535,6.65],[530.5,6.3],[527,5.9]],0xd6c19c,-.02);for(let i=0;i<13;i++){let t=PI*(i+.5)/13;k.shape([[535+.8*cos(t),5.35+.3*sin(t)],[535+7*cos(t)-.05,5.35+.95*sin(t)],[535+7*cos(t)+.12,5.35+.95*sin(t)+.04]],0xb59d78,.02)}}}]]}],
 [553,-15,{...old,floors:1,high:4.4,wall:0xdad8d2,trim:0xeae8e2,top:1.1,board:0x9c2f28,slab:0xb8b5ad,shops:['Butchery','Cellular','Alabay Trading']}],
 [570,-20,{...old,floors:1,high:4.4,wall:0xcfcabf,trim:0xe3dfd4,top:1,board:0x26476f,slab:0xb8b5ad,shops:['Bakery','Barber Shop']}],
 [596,-18,{...late,floors:2,high:3.9,wall:0xe9e8e3,trim:0xd6d4cd,kind:1,bay:2.1,frac:.4,sill:1.1,head:2,top:1.4,board:0xb5452c,slab:0xc9c6bd,shops:['Bristle Stores','Barber Shop','Lending'],
  more(k){k.slab(587,605,k.first+.1,k.top+1.2-k.first,.03,0xdedcd6);k.slab(587,605,k.first+2.9,1.7,.05,0x8c939a);k.words('CAPE TOWN',596,k.top+.1,1.9,10,NAVY,{out:.12});k.windows(seq(589,604,2.3),k.first+.9,1,1,{frame:CHARCOAL,rim:.06,from:.06});k.shape([[588.5,k.top-1.4],[597,k.top-1.9],[603,k.top-1.2],[599,k.top-2.4],[590,k.top-2.5]],0x3a5f8f,.09)}}],
 [640,-35,{...late,floors:6,high:3.4,wall:TAUPE,trim:0x8d8476,kind:1,bay:3.4,frac:.5,sill:.7,head:2.5,rails:'solid',whole:false,reach:1.5,top:.9,roof:undefined,board:0x202225,slab:0x202225,cover:0,shops:['Mazda','Mazda','Mazda','MG','MG','MG'], // flats over the car showrooms
  more(k){k.slab(604,640,k.first+.1,.5,.4,BLACK);k.slab(640,676,k.first+.1,.5,.4,RED);k.all(k.top+.6,.3,1.4,0x7e7c78)},sides:true}],
 [718,-30,{cut:[ // three white showrooms, and the round glass corner at Stanhope Road
  [-1e4,703,{...late,floors:4,high:3.6,wall:WHITE,trim:0xe4e3de,kind:1,bay:3.6,frac:.62,sill:.7,head:2.9,top:.8,shops:false,cover:0,
   more(k){k.words('CHERY',690,k.first+4.2,1.3,4.4,WHITE,{back:BLACK});k.all(-.2,1.5,.2,0xe2e1dc);k.words('PARKING',690,k.first+2.3,.6,3,WHITE,{back:BLACK})},sides:true}],
  [703,724,{...late,floors:4,high:3.6,wall:WHITE,trim:0xe4e3de,kind:3,bay:4.6,frac:.72,sill:.7,head:2.9,top:.8,board:0x3aa53f,slab:WHITE,cover:0,shops:['Medical','Europcar','To Let','BMW'],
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
  [1003,1e4,{...late,floors:1,high:4.4,wall:0x33363a,trim:0x33363a,kind:0,top:.6,board:BLACK,slab:0x33363a,cover:0,shops:['Auto 1','Auto 1','Car Parts','Auto 1','Car Parts','Auto 1'],
   more(k){k.slab(1003,1046,3.2,1.6,.35,BLACK);k.slab(1003,1046,3.05,.14,.4,RED);k.words('AUTO 1',1024,4.1,1.2,6,WHITE,{out:.42});for(let i=0;i<12;i++)if(i<4||i>7)k.slab(1004.5+i*3.4,1007+i*3.4,3.75,.7,.4,[0xe9e7e2,0x3a7a3f,RED,0x2a55a4,0xe2b22d][i%5])}}]]}],
 [1075,-25,{...late,floors:2,high:4.1,wall:0xb9b7b0,trim:0xa5a39c,kind:0,top:.5,board:0x2f3436,slab:0xaeaca5,cover:0,shops:['Cape Eye Hospital','Cape Eye Hospital','Cape Eye Hospital','Pharmacy','Pharmacy','Essential Health','Medical','Kingsbury Hospital','Kingsbury Hospital'], // the hospital: a tower on a long base
  more(k){k.slab(1046,1106,3.3,1.9,.5,0xb0aea7);k.slab(1050,1066,3.6,1.1,.56,WHITE);k.words('CAPE EYE HOSPITAL',1058,4.15,.75,13,NAVY,{out:.64});k.slab(1068,1092,3.6,1.1,.56,0x2f3436);k.words('ESSENTIAL HEALTH PHARMACY',1080,4.15,.65,17,0xe8e2d0,{out:.64});k.posts(1047,1105,6.6,-.2,3.6,.6,.35,0xb9b7b0,8);k.posts(1046,1106,2.4,k.top+.5,1,.05,.05,0x8f9294);k.slab(1046,1106,k.top+1.5,.06,.06,0x8f9294)},
  over:[[[spot(1052,-13),spot(1091,-13),spot(1091,-31),spot(1052,-31)],7,{...late,high:3.5,wall:0xc3c1ba,trim:0xaeaca5,kind:1,bay:3.6,frac:.8,sill:.8,head:2.5,top:.8,fins:0xc3c1ba,shops:false}]]}],
 [1118,-15,{...cottage,floors:1,high:3.4,wall:WHITE,trim:0x3d4145,roof:0x9a5a3c}],[1127,-16,{...cottage,floors:1,high:3.4,wall:0xe9e7e0,trim:WHITE,roof:0x8f5238}],[1141,-15,{...cottage,floors:1,high:3.4,wall:WHITE,trim:0x3d4145,roof:0x9a5a3c}],
 [1171,-28,{...flats,floors:3,high:3.1,wall:0x8b9097,trim:0xa6abb1,bay:3.4,frac:.6,kind:1,rails:'solid',whole:false,reach:1.4,top:.6,shops:false}],
 [1246,-19,{...flats,floors:3,high:3.1,flat:false,wall:0xe9e3cf,trim:WHITE,bay:3.2,frac:.55,kind:1,rails:'solid',whole:false,reach:1.3,roof:0x6d6760,shops:false}],
 [1296,-20,{outline:[[1284,-13.5],[1310,-13.5],[1312,-33],[1286,-33]],...flats,floors:7,high:3.1,wall:0xf1f1ee,trim:0xf1f1ee,bay:3.4,frac:.6,kind:1,rails:'solid',whole:true,reach:1.5,top:1.1,shops:false,dark:1}],
 // ================================================ the mountain side
 [50,28,{...late,floors:2,high:4.3,wall:0xe9eae8,trim:0xd6d8d7,kind:0,top:.7,board:0x2f3437,slab:0xc9cccb,shops:['Grannygoose','Grannygoose','Furniture','@home','@home','@home','@home'], // Concentrix, white, its round corner towards Protea Road
  more(k){k.all(k.first-.35,.4,2.8,0xb5b9b9);for(let y=k.first+1.2;y<k.top;y+=1.3)k.all(y,.04,.06,0xc3c6c5)},sides:true,
  over:[[[[7352,6798.5],[7355.6,6801.5],[7359,6833],[7361,6853.5],[7359.5,6855.6],[7343,6857],[7330,6848],[7326,6832],[7328.5,6821.5],[7345,6804],[7348.4,6799.4]],8,{...late,high:3.5,wall:0xf0f1ef,trim:0xe2e4e2,kind:3,bay:2.4,frac:.8,sill:1,head:2.35,top:1,shops:false,
   more(k){for(let i=3;i<8;i++)k.slab(28,64,i*3.5+2.2,.35,.09,0x7f9b92);k.posts(28,64,2.4,10,17,.12,.1,0xf0f1ef);k.slab(43,45.4,9,k.top-9,.4,0xf0f1ef);if(k.l>12)k.words('CONCENTRIX',56,k.top+.2,1.1,8,NAVY)}}]]}],
 [100,48,{...late,floors:6,high:3.5,wall:0xeceded,trim:0xd6d9d9,kind:3,bay:2.8,frac:.84,sill:.95,head:2.4,top:.9,shops:false}],
 [112,20,{...late,floors:2,high:3.9,wall:0xb7babb,trim:0x9da1a3,kind:0,top:.9,board:0x3a4a78,slab:0x9da1a3,shops:['Claremont Man','Phone Fix','Laptop Repairs'],
  more(k){k.slab(104,120,k.first-.1,1.1,1.6,0xc6c9c9);k.slab(104,120,k.first+1,3.6,.9,0xaeb1b2);k.posts(104,120,2.6,k.first+1,3.6,.06,.95,0x94989a);k.words('44 ON MAIN',107.2,k.first+3,1.2,4.6,0x4f6f9c,{out:1})}}],
 [127,30,{...old,floors:3,high:3.5,wall:NAVY,trim:WHITE,bay:3,frac:.44,kind:4,top:.5,shops:false,cover:0,
  more(k){if(k.l>16)return;k.shape([[121.4,k.top+.4],[132.9,k.top+.4],[127.2,k.top+4]],NAVY,-.05);k.shape([[121,k.top+.3],[127.2,k.top+4.1],[133.3,k.top+.3],[133.3,k.top+.7],[127.2,k.top+4.6],[121,k.top+.7]],WHITE,.02);k.windows([127.2],k.top+1,1,1.3,{from:.1});k.words('PRIVATE CLIENT HOLDINGS',127.2,k.first+.35,.5,8,WHITE,{out:.2})}}],
 [144,18,{...old,look:'deco',floors:2,high:3.9,wall:WHITE,trim:0xe4e2da,bay:2.7,frac:.52,kind:4,top:.7,board:0x2a62a8,slab:0xd8d6ce,shops:['Convenience',"Ocean's 2 Fisheries"], // Van Ryn House
  more(k){k.shape([[138,k.top+.6],[150.4,k.top+.6],[150.4,k.top+1],[147.6,k.top+1],[147.6,k.top+1.6],[145.6,k.top+1.6],[145.6,k.top+2.1],[142.8,k.top+2.1],[142.8,k.top+1.6],[140.8,k.top+1.6],[140.8,k.top+1],[138,k.top+1]],WHITE,-.02);k.words('VAN RYN HOUSE',144.2,k.top+1,.6,5.4,CHARCOAL,{out:.03})}}],
 [165,20,{...late,floors:3,high:3.7,wall:CONCRETE,trim:0x8f8d87,kind:3,bay:3,frac:.96,sill:1,head:2.7,top:1,board:0x34373a,slab:0x8f8d87,shops:['Vodacom','Launderette','Bistro','To Let','Hair Studio'],
  more(k){for(let i=0;i<3;i++)k.all(k.first+i*3.7-.45,1.35,.75,0xb3b1aa);k.posts(150,181,6,k.first,k.top-k.first,.35,.6,0x9d9b95)}}],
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
 [312,50,{...late,bare:true,floors:2,high:4.8,wall:CREAM,trim:0xcfcabb,kind:0,top:1.3,board:0x24356e,slab:0xd6d1c3,cover:0,plan:ROOF_GREEN, // Cavendish Connect
  shops:['Clothing','Old Mutual','Old Mutual','Clicks','Clicks','Clicks','Beauty','Clothing','Planet Fitness','Checkers','Checkers','Checkers'],more:connect,sides:true, // behind its front it is a storey higher, all the way to Dreyer Street
  over:[[[[7295.5,7070.1],[7302.2,7138.7],[7381.5,7128.6],[7373.9,7053.2],[7342.2,7057.2],[7342.8,7062.6]],3,{...late,bare:true,high:4.55,wall:CREAM,trim:0xcfcabb,kind:0,top:.5,shops:false,cover:0,plan:ROOF_GREEN}]]}],
 [366,40,{...late,bare:true,floors:4,high:3.5,wall:0xa3a6aa,trim:0x7d8186,kind:1,bay:3.3,frac:.66,sill:.95,head:2.55,top:.9,board:0x2f8a4a,slab:0x55595e,shops:['Dis-Chem Pharmacy','Dis-Chem Pharmacy','Dis-Chem Pharmacy','Medical'],
  more(k){k.slab(354,380,k.first-.2,1,2.6,0x55595e);for(let y=k.first+.8;y<k.top;y+=1.17)k.all(y,.03,.03,0x8b8f94);k.words('GALLERIA',359,k.top-1,.9,4.6,CHARCOAL)}}],
 [406,40,{...late,bare:true,floors:3,high:4.1,wall:GREEN_GREY,trim:0x4a5450,kind:3,bay:1.9,frac:.97,sill:1.7,head:3.3,top:1.3,board:0x2b2f2e,slab:0x6d7774,plan:0x7a685a,shops:["Roman's Pizza",'Ackermans','Ackermans','Ackermans','Ackermans','Fruit & Vegetables','Superette','To Let','Clothing'], // dark tiles in ribs, with the parking on the roof
  more(k){if(k.first<2)return;ribs(k,k.first+.7,k.first+1.6);ribs(k,k.first+3.4,k.first+5.7);ribs(k,k.first+7.5,k.top+1.2);k.all(k.first-.45,1.05,2.75,0x66706d);k.all(k.first+3.3,.16,.2,0x4a5450);k.all(k.first+7.4,.16,.2,0x4a5450);k.words("ROMAN'S",428,k.first+2.4,1.1,5,WHITE,{back:0x2f7d46,out:.3});k.words('ACKERMANS',414,k.top,1,7,WHITE,{out:.24})},sides:true}],
 [464,30,{...late,floors:4,high:3.8,wall:0xd9dadb,trim:0xc6c8c9,kind:0,top:.5,board:0x24272a,slab:0x24272a,shops:['Exact','Exact','Exact','Studio 88','Studio 88','STBB','Sportscene','Sportscene','Sportscene'],
  more(k){k.all(k.first-.3,.75,2.6,BLACK);k.glass(-1e4,1e4,k.top-2.7,1.5,0x3d4a54,{bay:1.6});if(k.l>25){k.slab(441,470,k.first+3.4,1.1,.1,0x3a3d40);for(let i=0;i<4;i++)k.slab(441,470,k.first+3.5+i*.26,.05,.16,0x6a6e72);k.posts(442,492,6.4,k.first+2,4.2,.18,.4,BLACK);k.words('TO LET',456,k.first+5.6,1.3,5,0xd9642b,{back:BLACK});k.words('SPORTSCENE',444,k.first+1.4,1,6,WHITE,{back:BLACK})}
   for(let n=round(k.l/1.9),i=0;i<=n;i++){let q=(i/n-.5)*(k.l-.2);k.part(q,-1.6,k.top+.7,.18,.14,3.4,0x3a3d40)}k.part(0,1.6,k.top+.7,.2,k.l,.14,0x3a3d40);k.part(0,-1.4,k.top+.9,.06,k.l,2.4,0xc9cdcf);k.posts(-1e4,1e4,3.8,k.top+.4,.4,.14,.14,0x3a3d40,13,1.4)},sides:true}],
 [513,25,{...late,floors:3,high:4.1,wall:0xb5a78f,trim:0x9d907a,kind:0,top:.3,board:0xd8a02c,slab:0xc4b69d,shops:['Cash Converters','Cash Converters','Cash Converters','Beares','Beares','Orange Weave'], // broad fascias of brown concrete, one behind the other
  more(k){k.all(k.first-.6,.5,2.7,0xcfc6b2);k.all(k.first+.1,1.5,.9,0xc9bda6);k.slab(515,540,k.first-.1,1.75,1,0xe0a52e);k.words('CASH CONVERTERS',522,k.first+.8,.9,9,WHITE,{out:1.1});k.slab(499,510,k.first-.1,1.75,1,0xece8dc);k.words('BEARES',504.5,k.first+.8,1.1,6,RED,{out:1.1});k.slab(494,498.6,k.first-.1,1.5,1,0x4a3a30);k.words('ORANGE WEAVE',496.3,k.first+.6,.5,3.8,0xe88a3a,{out:1.1})
   k.all(k.first+1.7,.7,.5,0x8d5f4a,6);k.all(k.first+2.9,1.9,1.5,0xab9c84);k.glass(-1e4,1e4,k.first+5.2,1.6,0x4a545c,{bay:1.5,frame:0xb5a78f});k.all(k.first+6.9,1.4,1,0xb5a78f)},sides:true}],
 [556,18,{...late,floors:3,high:3.8,wall:0xc3c1ba,trim:0xd6d4cd,bay:3,frac:.62,kind:4,sill:.8,head:2.4,top:.8,board:RED,slab:0x8c8f91,shops:['Atlas Finance','Atlas Finance','Kempis'],on:['Main Road','Pearce Road'], // Grove Exchange
  more(k){for(let i of [0,1])for(let s of [548.5,553.5,558.5])k.awning(s-1.9,s+1.9,k.first+3.3+i*3.8,.95,1.1,0xeceae4);k.awning(544,563,3.3,.7,1.9,0x6d7a80);k.all(k.top+.9,.12,.5,BLACK)},
  over:[[[[7341,7348.4],[7383,7331],[7391.4,7361],[7352.5,7378.6]],6,{...late,high:3.6,wall:0xe6e5e0,trim:0xd3d2cc,kind:3,bay:2.6,frac:.9,sill:.9,head:2.6,top:.8,shops:false}]]}],
 [577,20,{...late,floors:2,high:3.9,wall:0xdcdad3,trim:0xc9c7c0,kind:0,top:.7,board:0x24262b,slab:0x24262b,shops:['Fashion Fusion','Fashion Fusion','Fashion Fusion','Sports SA'],
  more(k){k.slab(564,589,k.first-.35,2.5,.7,0x24262e);k.words('FASHION FUSION',573,k.first+1,1.4,9,0x4b62a8,{out:.8});k.words('SPORTS SA',585,k.first+1,1.2,5,WHITE,{out:.8});for(let n=9,i=0;i<n;i++)k.part(((i+.5)/n-.5)*k.l,.1,k.first-.75,.35,.22,2.2,0xc9c7c0)}}],
 [591.5,16,{...late,floors:2,high:3.9,wall:0x8b8e91,trim:0x4b4e52,kind:1,bay:3,frac:.6,sill:.8,head:2.3,top:.5,board:0x24262b,slab:0x34373b,shops:['To Let'],more(k){k.slab(588,592,.2,8.2,.14,0x26282c)}}],
 [615,40,{...late,floors:3,high:4.3,wall:0x3f444a,trim:0x33373c,kind:3,bay:2,frac:.96,sill:2,head:3.4,top:.8,shops:false,cover:0, // the storage building in red, white and charcoal
  more(k){k.glass(-1e4,1e4,.5,3.6,0x2b3238,{bay:1.7,frame:0x55595e});k.all(-.3,.8,.12,0x2b2e32);k.all(k.first,2.5,.6,RED);k.all(k.first+2.5,1.3,.45,0xebeae6);k.posts(-1e4,1e4,.8,k.first+3.8,1.6,.5,.3,0x50555b);for(let s of [627,606])if(k.on(s)&&k.l>8){k.words('STOR-AGE',s,k.first+1.5,1.1,6.4,WHITE,{out:.7});k.words('SELF STORAGE',s,k.first+.5,.55,5,WHITE,{out:.7})}for(let s of seq(600,634,4))k.words(['WE','SELL','BOXES'][round((s-600)/4)%3],s,1.6,.6,1.6,WHITE,{out:.2});k.slab(622,637,k.top-3.5,4.3,.35,0xebeae6);k.slab(636.2,639,k.top-4,4.8,.4,RED)},sides:true}],
 [828,30,{...late,floors:4,high:3.8,wall:0x9d9384,trim:0x8a8072,kind:0,top:.2,shops:false,cover:0,more:twenty,sides:true}], // 20 on Main: arches below, a white pergola round the roof
 [867,30,{...late,floors:2,high:3.7,wall:0x43474b,trim:0x34373b,kind:0,top:.5,shops:false,cover:0,more(k){k.glass(856,878,k.first+.9,2,0x5d686f,{bay:1.4,frame:0xc3c6c8});k.slab(856,878,k.first-.2,.35,1.5,0x2b2e32);k.posts(856,878,1.6,k.first+.15,.95,.06,.06,0x2b2e32,13,1.4);k.slab(856,878,k.first+1.05,.06,1.5,0x2b2e32);for(let s of [861,867,873])k.slab(s-1.9,s+1.9,.1,2.6,.05,0x34373b)}}],
 [885,30,{cut:[
  [-1e4,884.5,{...late,floors:1,high:4.6,wall:0x2e2b29,trim:0x2e2b29,kind:0,top:.6,board:0x231f1d,slab:0x2e2b29,shops:['Restaurant'],more(k){k.columns(877,884,3,2.4,3.4,.09,0x6b4a30,{square:true})}}],
  [884.5,1e4,{...late,floors:1,high:4.9,wall:0x24272a,trim:0x24272a,kind:0,top:1.1,board:0x1d5a3c,slab:0x24272a,cover:0,shops:['Beds','The Bed Centre'],more(k){k.slab(884,896,4.1,1.5,.4,0x1d5a3c);k.words('THE BED CENTRE',889.5,4.85,.9,8,WHITE,{out:.5})}}]]}],
 [910,43,{...flats,floors:3,high:3.4,wall:0x959aa2,trim:WHITE,bay:2.8,frac:.42,kind:4,sill:.8,head:2.4,top:.9,shops:false}],
 [980,28,{...flats,floors:3,high:3,wall:0xe3d8c4,trim:0xefe9da,bay:3.4,frac:.6,kind:1,rails:'solid',whole:false,reach:1.3,top:.3,shops:false}],
 [1192,26,{...cottage,floors:2,high:3,wall:WHITE,trim:CHARCOAL,roof:0x8f8473}],
 [1231,20,{...cottage,floors:2,high:3,wall:WHITE,trim:WHITE,roof:0x5f5a55}]]
// buildings of the map that the fronts above take the place of
const GONE=[[1315,-23],[336,-37]]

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
 let {nx}=k.e,road=nx>.7
 if(!road&&k.l>25&&k.e.nz>-.7)return // the sides that look at Dreyer Street and the neighbour stay plain
 for(let y of [k.first+1.3,k.first+3.2])k.all(y,.04,.05,0xcfc3a2);for(let n=round(k.l/2.9),i=0;i<=n;i++)k.part((i/n-.5)*(k.l-.05),.02,k.first+.4,k.top-k.first+.6,.05,.05,0xcfc3a2)
 k.all(k.top+.9,.45,.45,0xefe7d2);k.all(k.top-.05,.12,.12,0xd3cebf)
 if(!road&&k.l<16&&k.e.nz<-.3){k.all(k.first+.3,k.top-k.first-.1,.1,0x2350a8);for(let i=0;i<3;i++)k.part(0,.12,k.first+.6+i*1.5,.08,k.l,.06,0xe9ebee);for(let n=round(k.l/1.4),i=0;i<=n;i++)k.part((i/n-.5)*(k.l-.1),.12,k.first+.3,k.top-k.first-.1,.07,.06,0xe9ebee);k.all(.1,3.4,.06,0x35506f);let {x,z,nz}=k.e;if(k.l>5)lettering('planet fitness',x+nx*.22,k.y0+k.top-.2,z+nz*.22,min(k.l-.8,6),.9,nx,nz,WHITE);return}
 if(!road){k.all(3.55,.5,2.2,0xd6d1c3);k.all(.1,2.6,.05,0x3f4a4f);return}
 k.all(3.55,.62,3,0xd6d1c3);k.columns(272,354,5.4,2.5,3.6,.36,0xb9b3a4,{foot:0x1c1e21,footHigh:1.15});if(k.l>40){for(let s of seq(300,350,5.4))k.columns(s,s+1.1,1,2.5,3.6,.36,0xb9b3a4,{foot:0x1c1e21,footHigh:1.15})
  for(let s of seq(294,350,5.4))k.awning(s+.5,s+4.9,3.95,.45,3.7,0x9a978e)
  k.words('CAVENDISH SQUARE',322,k.first+2.1,1.9,17.5,0x3f444c,{out:.34})}
 k.slab(271,284,.1,3,.07,0x8fa9b5)}
function werdmuller(k){
 let {nx,nz}=k.e,road=nx<-.7,ends=k.a,DARK=0x2e2d2b,RAW=0x9a9891,wide=k.l
 // the way in below stands open and dark, behind the columns; the floors above hang over the pavement
 k.all(-.3,3.7,.06,DARK);k.all(3.3,.9,1.5,RAW,8);k.columns(-1e4,1e4,6.4,1.1,3.4,.36,0x8b8982)
 for(let y of [4.2,8.1])k.all(y,1.1,.55,RAW,8)
 if(!road){for(let n=round(wide/1.1),i=0;i<n;i++)k.part(((i+.5)/n-.5)*wide,.03,4.4,k.top-4,.9,.12+.1*(i%2),0x96948d,8);for(let n=max(1,round(wide/9)),i=0;i<n;i++)k.part(((i+.5)/n-.5)*wide,.03,5.6,2,4.6,.3,DARK);return}
 // boards of concrete at both ends, and long windows between, half of them blind
 for(let [s0,s1] of [[448,460],[482,510]])for(let s=s0;s<s1;s+=1.05)k.slab(s,s+.92,4.5,k.top-4+(s>500?.6:0),.62+.12*(round(s)%2),0x96948d,8)
 k.glass(460,482,5.4,2.5,0x55606a,{bay:1.8,rows:2,frame:0x77756e,out:.12});k.glass(460,482,9.3,1.7,0x3b444c,{bay:1.8,frame:0x77756e,out:.12});k.slab(460,482,k.top-.6,1,.9,RAW,8)
 k.slab(482,500,5.8,1,.8,DARK);k.words('WERDMULLER CENTRE',471,3.75,.55,9,0x4a4946,{out:1.58})}
function twenty(k){
 let S=k.l,WALL=0x9d9384,n=max(1,round(S/7.4)),w=S/n,main=k.on(828)&&S>30
 k.all(k.first-.35,.35,.3,0xb3a999);k.all(k.first+.1,.1,.18,0x8a8072);for(let i=1;i<9;i++)k.all(i*.42-.1,.03,.05,0x8a8072)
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
const CHURCH=grid(7476.5,7787,.21,.978) // a runs south along the road, b away from it towards the west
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

const LYCH=grid(...spot(706,18),...(([a,b],[c,d])=>[c-a,d-b])(spot(700,18),spot(712,18)))
function lychgate(){ // a hipped roof of slates on timber posts, with stone walls beside the gate
 let f=LYCH,WOOD=0x55392a;level(max(gnd(...f.at(-2,0)),gnd(...f.at(2,0)),gnd(...f.at(0,2.5))))
 for(let s of [-1,1])for(let b of [-.1,2.9]){box_('trim',f,s*2.1,b,-.6,.24,3.1,.24,WOOD);bar(at3(f,s*2.1,b,1.8),at3(f,s*1.3,b,2.45),.12,WOOD);furniture.push([...f.at(s*2.1,b),...f.at(s*2.1,b),.2,false])}
 for(let s of [-1,1]){box_('trim',f,s*2.1,1.4,-.6,.45,1.5,2.7,0x9a8460,20);box_('trim',f,s*2.1,1.4,2.4,.2,.2,3.6,WOOD);furniture.push([...f.at(s*2.1,0),...f.at(s*2.1,2.8),.25,false])}
 for(let b of [-.1,2.9])box_('trim',f,0,b,2.4,4.8,.22,.2,WOOD);hip(f,-3,3,-1,3.8,2.55,1.9,0x74777a,11,2.4,2.4,WOOD);face('trim',[at3(f,-3,-1,2.54),at3(f,3,-1,2.54),at3(f,3,3.8,2.54),at3(f,-3,3.8,2.54)],DOWN,WOOD)
 for(let i=0;i<16;i++)box_('trim',f,-1.85+i*.247,1.4,.05,.04,1.7,.04,0x24402f)}
const ARDERNE=grid(...spot(1064,16.8),...(([a,b],[c,d])=>[c-a,d-b])(spot(1058,16.8),spot(1070,16.8)))
function arderne(){ // the way into the gardens, under a green arch that carries their name
 let f=ARDERNE,G=0x2c4a37;level(gnd(...f.at(0,0)));for(let s of [-1,1]){box_('trim',f,s*2.6,0,-.5,.3,3.6,.3,G);furniture.push([...f.at(s*2.6,0),...f.at(s*2.6,0),.22,false])}
 for(let i=0;i<10;i++){let P=j=>at3(f,2.6*cos(PI*j/10),0,3.1+.9*sin(PI*j/10)),Q=j=>at3(f,2.6*cos(PI*j/10),0,3.7+.9*sin(PI*j/10));bar(P(i),P(i+1),.07,G);bar(Q(i),Q(i+1),.07,G)}
 for(let s of [-1,1]){let [x,z]=f.at(0,s*.04);lettering('ARDERNE GARDENS',x,gnd(...f.at(0,0))+4.3,z,3.6,.5,-f.uz*s,f.ux*s,0xe9e6d8)}}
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
const FENCES=[[655,703,17.4,.65,0x8d7a5e,'green'],[709,718,17.4,.65,0x8d7a5e,'green'],[449,509,-11.6,2.4,0x34373c],[822,846,-15.4,2,0x2a3242],[854,884,-15.4,2,0x2a3242],
 [966,985,17.8,.5,0xc9c2b4,'bars'],[1003,1041,17.8,.75,0xefeee9,'bars'],[1045,1060.6,17.4,.9,0xb7cbd6,'bars'],[1067.4,1180,15.6,.12,0x8f8c84,'green'],[1224,1229,-10.6,1.7,0xeceae4],[1232,1268,-9.6,1.9,0xeceae4],[1286,1296,-9.8,1,0xf0efeb],[1152,1186,-9.6,1.6,0x9a9fa6],[1114.2,1149,-9.4,1,0xeceae4,'bars']]
// where a wall turns away from the road, corner by corner until it meets a house: the corners as s and d, or in game metres, then as above. The churchyard's is an estimate past the bend of the side street
const TURNS=[[[[7424.9,7430.3],[7354,7455.5],[7304,7481.5],[7311,7543],[7354.5,7540.5]],.65,0x8d7a5e,'green'],[[[985,17.8],[985,21.6]],.5,0xc9c2b4,'bars'],[[[449,-11.6],[449,-16.6],[454.8,-16.6]],2.4,0x34373c],[[[718,17.4],[718,26.4],[723.8,26.4]],.65,0x8d7a5e,'green'],[[[1003,17.8],[1003,26.8],[1005.8,26.8]],.75,0xefeee9,'bars'],[[[1224,-10.6],[1224,-17.6],[1231.8,-17.6]],1.7,0xeceae4],
 [[[1268,-9.6],[1268,-17.6],[1259.2,-17.6]],1.9,0xeceae4],[[[1286,-9.8],[1286,-14.4]],1,0xf0efeb],[[[1296,-9.8],[1296,-14.4]],1,0xf0efeb],[[[1180,15.6],[1180,24.6],[1184.8,24.6]],.12,0x8f8c84,'green']]
const HEDGES=[[902,918,-12.5,1],[930,952,-13,1.1],[679,702,18.8,1.9],[1184,1206,12.2,1.8],[1222,1300,11.2,2]] // s from, s to, d, height
const BOLLARDS=[[321,337,-7.4,2.6,0x34373b],[22,33,-7,3.6,0xd9a92c],[747,760,-9,2.6,0xb5b2aa],[437,447,7.2,2.6,0x55585c]] // s from, s to, d, metres apart, colour
const PILLARS=[[1003,1041,17.8,6.3]] // white piers with little roofs, in the wall of the church
// trees: s, d, height, width, kind (0 what grows round about, 1 fan palm, 2 bluegum, 6 slim, for the Norfolk pines)
const PLANE=[7.2,5.4]
const TREES=[...[153,164,176,188,199,210].map(s=>[s,7.9,...PLANE,0]),...[139,150,161,172,184,196,207].map(s=>[s,-8.3,...PLANE,0]),[10,-9.5,7.5,8,0],[17,-9.2,7.5,8.5,0],
 ...[292,303,314,326,339,350].map((s,i)=>[s,7.8,6.6+i%3*.5,5+i%2*.6,0]),...[383,389.5,396,402.5].map(s=>[s,-7.9,3.4,1.8,0]),...[452,461,470,479,488,497].map((s,i)=>[s,-8.1,7.4+i%2,6+i%3*.4,0]),
 ...[600,608,616,624,632].map(s=>[s,8.3,4.4,2.6,0]),[611,-10.2,7.5,7,0],[619,-10.4,8,7.6,0],[628,-10.2,7.4,6.8,0],[668,20,9,8,0],[690,21,11,9,0],[676,23,12,5,1],[697,24,11.5,5,1],[714,23,12.5,5,1],[701,28,11,5,1],[660,22,9,7,0],
 ...[[731,19],[737,22],[743,19.5],[749,24],[754,20],[757,27],[745,28]].map(([s,d],i)=>[s,d,7.4+i%3*.5,8.4,0]),[968,-12.5,13,13,2],[975,-12,14,13,2],[908,-17,8.5,6,0],[934,-17,8,6,0],[945,-18,9,7,0],
 [1048,26,17,7,0],[1057,21,8,6.5,0],[1072,20,8,6.4,0],[1076,24,24,6.5,6],[1084,28,27,7,6],[1052,30,25,6.5,6],[1097,20,12,5,1],[1110,23,9,7,0],[1128,21,11,9,0],[1143,20,12,5,1],[1150,20,11,5,1],[1165,21,10,8,0],[1216,-10.8,11,6,1],[1240,-8.6,9,6,0],[1252,-8.4,9.5,6.4,0]]
// Arderne Gardens: old trees from all over the world stand close together round a few lawns. The outline and the lawns
// (each a middle, half its length, half its width) are rough, and each tree is an estimate.
const CHURCHYARD=[[7426,7428],[7300,7476],[7306,7560],[7404,7552],[7425,7545],[7452,7480]] // round St Saviour's, where nobody has a garden wall
const GARDEN=[[7349,7793],[7414,7812],[7451,7817],[7480,7809],[7502,7878],[7512,7930],[7446,7955],[7424,7963],[7414,7997],[7379,8012],[7339,8005],[7265,7960],[7241,7938],[7245,7918],[7297,7849],[7327,7817]]
const LAWNS=[[7342,7911,23,23],[7384,7928,12,20],[7459,7861,15,12],[7409,7856,14,10],[7391,7997,11,9],[7323,7961,10,7]]
const corners=([V,I])=>{let out=[];for(let i=0;i<I.length;i+=3)out.push([0,1,2].map(k=>[V[2*I[i+k]]/10,V[2*I[i+k]+1]/10]));return out} // the triangles of the ground, in metres
function grove(data,mine){
 let hard=Object.entries(data.ground).flatMap(([k,g])=>k==7||k==8||!g?.[1]?[]:corners(g)),free=(x,z)=>[[0,0],[1.6,0],[-1.6,0],[0,1.6],[0,-1.6]].every(([u,v])=>!hard.some(p=>(p[0][0]>x+u||p[1][0]>x+u||p[2][0]>x+u)&&(p[0][0]<x+u||p[1][0]<x+u||p[2][0]<x+u)&&inside(x+u,z+v,p)))
 let box=[7230,7520,7780,8020];hard=hard.filter(p=>p.some(([x,z])=>x>box[0]&&x<box[1]&&z>box[2]&&z<box[3]))
 for(let i=0;i<24;i++)for(let j=0;j<20;j++){let r=n=>{let v=sin(i*127.1+j*311.7+n*74.7)*43758.5;return v-Math.floor(v)},x=7236+i*12+r(1)*8,z=7786+j*12+r(2)*8
  if(!mine(x,z)||!inside(x,z,GARDEN)||LAWNS.some(([a,b,c,d])=>((x-a)/c)**2+((z-b)/d)**2<1)||along(x,z)[1]<30||!free(x,z)||data.B.some(b=>inside(x,z,b[2])))continue
  let k=r(3),kind=k<.7?0:k<.82?2:k<.92?4:k<.96?1:6,h=[11,10,17,0,14,0,21][kind]+r(4)*6;(data.trees??=[]).push([round(x*10)/10,round(z*10)/10,kind,h,[12,5,11,0,11,0,6.5][kind]+r(5)*(kind?1:3)])}}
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
// Between the shops the ground is paved, where the map knows nothing and lets grass grow: s from, s to, d from, d to
const PAVED=[[0,640,-75,95],[640,1110,-19,-4],[800,960,14,32]]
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
const LEAVES=[0x4c6b34,0x5a7a3d,0x3f5c2e]
function hedge([s0,s1,d,h]){return [s0,s1,d,()=>{
 let [x,z]=spot(s0,d),[u,v]=spot(s1,d),l=hypot(u-x,v-z),nx=-(v-z)/l,nz=(u-x)/l,n=Math.ceil(l/1.1),t=store('trim',(x+u)/2,(z+v)/2)
 for(let i=0;i<n;i++){let k=(i+.5)/n,X=x+(u-x)*k,Z=z+(v-z)*k,g=gnd(X,Z);block(t,X,Z,g-.3,h+.2+.22*sin(i*2.1)+.12*sin(i*5.3),l/n+.05,1.1+.14*sin(i*3.7),nx,nz,seen(LEAVES[i%3]),18,.2+.1*(i%4),false)}
 furniture.push([x,z,u,v,.55,false])}]}
function bollard(x,z,c){let g=gnd(x,z),t=store('trim',x,z);block(t,x,z,g-.1,1,.17,.17,1,0,seen(c),13,.3);furniture.push([x,z,x,z,.12,false])}
function pillar(x,z){let g=gnd(x,z);level(g);let [s]=along(x,z),[u,v]=spot(s+1,0),[a,b]=spot(s,0),f=grid(x,z,u-a,v-b);box_('trim',f,0,0,-.4,.62,2.1,.62,0xf1f0ec);for(let e of [-1,1])face('trim',[at3(f,-.45,e*.45,1.65),at3(f,.45,e*.45,1.65),at3(f,.45,0,2.05),at3(f,-.45,0,2.05)],[-f.uz*e*.4,.45,f.ux*e*.4],0xe2e0da);for(let e of [-1,1])face('trim',[at3(f,e*.45,-.45,1.65),at3(f,e*.45,.45,1.65),at3(f,e*.45,0,2.05)],aside(f,e),0xe2e0da);furniture.push([x,z,x,z,.4,false])}
function tub(x,z){let g=gnd(x,z),t=store('trim',x,z);block(t,x,z,g-.05,1.05,1.3,1.3,1,.1,seen(0x35563d),13,.3,false);furniture.push([x,z,x,z,.75,false])}

const PIECES=[[...MOSQUE.at(0,4),12,mosque],[...LYCH.at(0,1.4),5,lychgate],[...ARDERNE.at(0,0),4,arderne],[...PYRAMID,30,pyramid]]
{let cut=(list,make,step)=>{for(let r of list){let n=max(1,Math.ceil((r[1]-r[0])/step));for(let i=0;i<n;i++){let q=[...r];q[0]=r[0]+(r[1]-r[0])*i/n;q[1]=r[0]+(r[1]-r[0])*(i+1)/n;let [s0,s1,d,fn]=make(q);PIECES.push([...spot((s0+s1)/2,d),(s1-s0)/2+1,fn])}}}
 cut(FENCES,fence,3.6);for(let [c,...f] of TURNS)for(let i=1;i<c.length;i++){let [s,d]=c[i-1],[u,v]=c[i],n=Math.ceil(hypot(u-s,v-d)/3.6);for(let k=0;k<n;k++){let a=s+(u-s)*k/n,b=s+(u-s)*(k+1)/n,o=d+(v-d)*k/n,e=d+(v-d)*(k+1)/n;PIECES.push([...point((a+b)/2,(o+e)/2),2,fence([a,b,o,...f,...f.length<3?[undefined]:[],e])[3]])}}
 cut(HEDGES,hedge,8);PIECES.splice(PIECES.findIndex(p=>p[3]===mosque),1) // the mosque is drawn in the place of its building
 for(let [s0,s1,d,gap,c] of BOLLARDS)for(let s=s0;s<=s1;s+=gap){let [x,z]=spot(s,d);PIECES.push([x,z,1,()=>bollard(x,z,c)])}
 for(let [s0,s1,d,gap] of PILLARS)for(let s=s0;s<=s1+.1;s+=gap){let [x,z]=spot(s,d);PIECES.push([x,z,1,()=>pillar(x,z)])}
 for(let s of [383,389.5,396,402.5]){let [x,z]=spot(s,-7.9);PIECES.push([x,z,1,()=>tub(x,z)])}}

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
// an outline without its small kinks, so that a front is one wall
const straight=p=>{p=p.slice();for(let again=true;again&&p.length>4;){again=false;let best=[.9,-1];p.forEach(([x,z],i)=>{let [a,b]=p.at(i-1),[u,v]=p[(i+1)%p.length],l=hypot(u-a,v-b)||1,d=abs((x-a)*(v-b)-(z-b)*(u-a))/l;if(d<best[0])best=[d,i]});if(best[1]>=0){p.splice(best[1],1);again=true}}return p}
// the pavement in front of an outline, every few metres
const pavement=p=>{let all=[];p.forEach(([x,z],i)=>{let [u,v]=p[(i+1)%p.length],n=Math.ceil(hypot(u-x,v-z)/4);for(let k=0;k<n;k++)all.push([x+(u-x)*k/n,z+(v-z)*k/n])});let far=all.map(q=>abs(along(...q)[1])),near=min(...far);return all.filter((_,i)=>far[i]<near+1.6)}
// a building that city/claremont-blocks.js draws piece by piece, with its own outline
const byHand=(b,f)=>{let {draw,plan}=CITY.claremont.blocks[f.hand],q=b.slice(0,6);q.length=6;if(q[5]==='roof')q[5]='yes';q[2]=plan.map(([s,d])=>spot(s,d));if(size2(q[2])*size2(b[2])<0)q[2].reverse();q[0]=f.floors;q[1]=round(size(q[2]));q[3]='';q.wall=q.paint=f.wall;q.draw=draw;return q}
const size2=p=>p.reduce((n,[x,z],i)=>{let [u,v]=p[(i+1)%p.length];return n+x*v-u*z},0)
function dress(rows,mine){
 let wear=(b,p,f,floors,foot=pavement(p))=>{let q=[...b];q.length=min(q.length,6);q[0]=floors||f.floors;q[1]=round(size(p));q[2]=p;if(q[5]==='roof')q[5]='yes'
  let {more,sides,plan,cut,over,outline,fresh,hand,...front}=f,own=q.front={on:['Main Road'],foot,...front};if(front.roof===undefined)delete own.roof
  own.porch=more&&((e,m)=>{if(e.joined||e.l<2.4)return;let [s,d]=along(e.x,e.z),[X,Z]=spot(s,0),l=hypot(X-e.x,Z-e.z)||1;if(!sides&&((X-e.x)*e.nx+(Z-e.z)*e.nz)/l<.55)return;let k=kit(e,m);more(k);k.finish()})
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
 dress(data.B,(x,z)=>area==='south'&&mine(x,z))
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
 if(data.trees)data.trees=data.trees.filter(([x,z])=>{let [s,d,on]=near(x,z);if(clear(x,z))return false;if(!on)return true;return s>640&&d>18&&s<722||s>1045&&d>17&&s<1185||s>1186&&abs(d)>12})
 if(first&&!(area==='claremont'&&j===13))for(let [s,d,h,w,kind] of TREES){let [x,z]=spot(s,d);if(mine(x,z))(data.trees??=[]).push([round(x*10)/10,round(z*10)/10,kind,h,w])}
 if(first&&i===14&&(j===15||j===16))grove(data,mine)
 // the table rounds places to 10 cm, as much as the middle line is wide, which made it jump from side to side
 if(data.marks)data.marks=data.marks.map(m=>{let [s,d]=along(m[0],m[1]);if(m[3]<4||abs(d)>.9||s<2||s>640)return m;let [x,z]=spot(s,0),[u,v]=spot(s+.5,0),[a,b]=spot(s-.5,0);return [x,z,atan2(u-a,v-b),4.12,...m.slice(4)]})})

let named=ROWS.flatMap(([,,f])=>[f,...(f.cut||[]).map(q=>q[2])]).flatMap(f=>f.shops||[])
CITY.shopNames=[...new Set([...(CITY.shopNames||[]),...named])]
Object.assign(CITY.signColours??={},{'Clicks':['#24356e','#ffffff'],'Montclare Place':['#2b5a86','#ffffff'],'Virgin Active':['#e9e7e2','#c22f2b'],'Absolute Pets':['#24304a','#ffffff'],'Sorbet':['#eceae4','#3d4145'],'Mellins':['#eceae4','#3d4145'],"I Love NY Pizza":['#c22f2b','#ffffff'],'Kauai':['#e9e7e2','#3a7a3f'],
 'Stones':['#1f2023','#d85a9a'],'The Tin Roof':['#d9d6cc','#26282b'],'Esports Arena':['#1b1c1f','#d8392f'],'African Bank':['#ffffff','#2a62a8'],'Vault':['#26282b','#ffffff'],'Life Upgraded':['#2b6ea8','#ffffff'],'Vodacom':['#c9252c','#ffffff'],'Backup Power & Water':['#2b6ea8','#ffffff'],'Respublica':['#202225','#ffffff'],
 'KFC':['#c22f2b','#ffffff'],'Pedros':['#d8752a','#ffffff'],'Hungry Lion':['#c22f2b','#f2c23a'],'Fish & Chips':['#b93a2e','#ffffff'],'Alabay Trading':['#c22f2b','#ffffff'],'Bristle Stores':['#b5452c','#ffffff'],'Mazda':['#202225','#ffffff'],'MG':['#c22f2b','#ffffff'],'Europcar':['#3aa53f','#ffffff'],'BMW':['#f1f0ec','#26282b'],
 'BMW Constantia':['#f1f0ec','#26282b'],'Supa Quick':['#23468f','#f2d23a'],'Auto 1':['#202225','#ffffff'],'Cape Eye Hospital':['#f1f0ec','#2d3a56'],'Kingsbury Hospital':['#f1f0ec','#2a62a8'],'Essential Health':['#2f3436','#e8e2d0'],'@home':['#34383b','#ffffff'],'Grannygoose':['#34383b','#ffffff'],"Ocean's 2 Fisheries":['#2a62a8','#ffffff'],
 'Old Mutual':['#eef0ea','#2f8a4a'],'Planet Fitness':['#2350a8','#ffffff'],'Checkers':['#1f9aa0','#ffffff'],'Dis-Chem Pharmacy':['#2f8a4a','#ffffff'],"Roman's Pizza":['#2b2523','#e0452f'],'Ackermans':['#26356e','#ffffff'],'Exact':['#24272a','#ffffff'],'Studio 88':['#24272a','#ffffff'],'STBB':['#24272a','#ffffff'],'Sportscene':['#24272a','#ffffff'],
 'Cash Converters':['#e0a52e','#ffffff'],'Beares':['#ece8dc','#c22f2b'],'Orange Weave':['#4a3a30','#e88a3a'],'Atlas Finance':['#c22f2b','#ffffff'],'Fashion Fusion':['#24262e','#6f86cc'],'The Bed Centre':['#1d5a3c','#ffffff'],'Claremont Central':['#2f6d4a','#ffffff'],'To Let':['#e4e2dc','#26282b']})
}
