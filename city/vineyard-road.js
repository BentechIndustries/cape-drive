'use strict' // keeps the names of the functions below out of the game's own
// Vineyard Road in Claremont, from Protea Road past Cavendish Square to Main Road, read off Street View of August 2025 to
// September 2026 by eye: storeys, colours, windows, shops, verandas, trees, parking bays and road markings. Widths of the road
// and roofs follow aerial pictures. The pictures were only looked at. Heights are estimates. Names are plain lettering, never
// the shops' own signs.
//
// A place on the road is x, as in the rest of the game, and d, metres from the middle of the road: above zero on the south
// side, where Cavendish Square is, below it on the north side. Heights in `more` are metres above the pavement, and its tools
// are those of kit() in city/claremont-main.js. q is metres along a wall from its middle, for walls that face another street.
{
const {PI,sin,cos,hypot,round,min,max,abs}=Math
const {at3,grid,face,box_,turned,bar,level}=CITY.mason,{kit,lettering,straight}=CITY.streetKit
const P=[[7037.5,7061.9],[7043.7,7067.1],[7049.7,7069.4],[7057.7,7070.8],[7065,7070.7],[7096.4,7067.3],[7122.9,7064.9],[7130.6,7064.3],[7152.7,7061.7],[7197.2,7056.3],[7271.3,7048.2],[7295.2,7046],[7393.4,7035.2]]
const spot=(x,d)=>{let i=1;while(i<P.length-1&&P[i][0]<x)i++;let [a,b]=P[i-1],[u,v]=P[i],l=hypot(u-a,v-b),t=(x-a)/(u-a);return [x-d*(v-b)/l,b+t*(v-b)+d*(u-a)/l]}
const along=(x,z)=>{let best=[0,1e9];for(let i=1;i<P.length;i++){let [a,b]=P[i-1],[u,v]=P[i],l=hypot(u-a,v-b),dx=(u-a)/l,dz=(v-b)/l,t=max(0,min(l,(x-a)*dx+(z-b)*dz)),X=x-a-t*dx,Z=z-b-t*dz,d=hypot(X,Z);if(d<abs(best[1]))best=[a+t*dx,dx*Z-dz*X>0?d:-d]}return best}
const heading=x=>{let [a,b]=spot(x-.5,0),[u,v]=spot(x+.5,0);return Math.atan2(u-a,v-b)}
const WAY={spot,along}
const inside=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const size=p=>abs(p.reduce((n,[x,z],i)=>{let [u,v]=p[(i+1)%p.length];return n+x*v-u*z},0)/2)
// the part of an outline where fn is above zero
const slice=(p,fn)=>{let out=[],f=p.map(q=>fn(...q));p.forEach((q,i)=>{let k=(i+1)%p.length,a=f[i],b=f[k];if(a>=0)out.push(q);if(a*b<0){let t=a/(a-b);out.push([q[0]+t*(p[k][0]-q[0]),q[1]+t*(p[k][1]-q[1])])}});return out}
const smooth=t=>{t=max(0,min(1,t));return t*t*(3-2*t)}
const seq=(a,b,gap)=>Array.from({length:Math.floor((b-a)/gap+.001)+1},(_,i)=>a+i*gap)

// ---------------------------------------------------------------- the road at its real width
// The map has it 7 m wide from end to end. Past the shops there are parking bays on both sides, and the one-way part along the
// island in the west is narrower, with a broad brick pavement in front of the verandas. x, then metres from the middle to the
// kerb in the south and in the north; between the rows it changes evenly.
const KERBS=[[7058,3.5,3.5],[7070,1.4,3.5],[7106,1.4,3.5],[7114,3.5,3.5],[7131,3.5,3.5],[7139,5.4,5.4],[7345,5.4,5.4],[7352,4.9,5.4],[7378,4.6,5],[7388,3.5,3.5]],MAPPED=3.5,FADE=8.2
const kerb=(x,d)=>{let k=d>0?1:2,i=KERBS.findIndex(q=>q[0]>x);if(i<1)return MAPPED;let a=KERBS[i-1],b=KERBS[i],t=(x-a[0])/(b[0]-a[0]);return a[k]+(b[k]-a[k])*t}
const moved=(x,z)=>{if(x<7050||x>7394||z<7020||z>7086)return null;let [X,d]=along(x,z),a=abs(d),k=kerb(X,d);if(a<=1||a>=FADE||k===MAPPED)return null;return spot(X,Math.sign(d)*(a<MAPPED?1+(a-1)*(k-1)/(MAPPED-1):k+(a-MAPPED)*(FADE-k)/(FADE-MAPPED)))}
const TAR=0,BRICK=2,WALK=4,SOFT=[1,3,4,5,6,7,8,12]
const fan=(layer,list)=>{for(let p of list){if(p.length<3)continue;let [v,ix]=layer,k=v.length/2,mx=p.reduce((n,q)=>n+q[0],0)/p.length,mz=p.reduce((n,q)=>n+q[1],0)/p.length
 for(let [x,z] of p){let l=hypot(x-mx,z-mz)||1;v.push((x+(x-mx)/l*.02)*10,(z+(z-mz)/l*.02)*10)}for(let i=2;i<p.length;i++)ix.push(k,k+i-1,k+i)}}
// lays what is inside a convex outline with another surface, cut out of the given layers of the ground
function lay(data,p,to,from=SOFT){
 let m=[0,1].map(k=>p.reduce((n,q)=>n+q[k],0)/p.length),lines=p.map((q,i)=>{let r=p[(i+1)%p.length],f=(x,z)=>(r[0]-q[0])*(z-q[1])-(r[1]-q[1])*(x-q[0]);return f(...m)>0?f:(x,z)=>-f(x,z)})
 let x0=min(...p.map(q=>q[0])),x1=max(...p.map(q=>q[0])),z0=min(...p.map(q=>q[1])),z1=max(...p.map(q=>q[1])),got=[]
 for(let k of from){let g=data.ground[k];if(k===to||!g?.[1]?.length)continue
  let [v,ix]=g,keep=[],rest=[]
  for(let i=0;i<ix.length;i+=3){let t=[0,1,2].map(n=>[v[2*ix[i+n]]/10,v[2*ix[i+n]+1]/10])
   if(max(...t.map(q=>q[0]))<=x0||min(...t.map(q=>q[0]))>=x1||max(...t.map(q=>q[1]))<=z0||min(...t.map(q=>q[1]))>=z1||lines.some(f=>t.every(q=>f(...q)<=1e-3))){keep.push(ix[i],ix[i+1],ix[i+2]);continue}
   for(let f of lines){rest.push(slice(t,(x,z)=>-f(x,z)));t=slice(t,f);if(t.length<3)break}
   if(t.length>2)got.push(t)}
  if(keep.length<ix.length){g=[[...v],keep];fan(g,rest);data.ground[k]=g}}
 if(got.length){let g=data.ground[to];g=g?.[0]?[[...g[0]],[...g[1]]]:[[],[]];fan(g,got);data.ground[to]=g}}
// the slot of slanted parking bays under the trees of the island, and the pavements
const SLOT=[[7060.6,7067.1],[7063,7061.6],[7086.6,7059.4],[7088.4,7064.8]]
const evenly=(x0,x1,d0,d1)=>{let out=[];for(let x=x0;x<x1;x+=4){let e=min(x+4,x1);out.push([spot(x,d0(x)),spot(e,d0(e)),spot(e,d1(e)),spot(x,d1(x))])}return out}
const south=x=>kerb(x,1),north=x=>-kerb(x,-1),far=d=>()=>d
const LAID=[...evenly(7134,7388,far(-17),north).map(p=>[p,BRICK]),...evenly(7134,7278,south,far(9.5)).map(p=>[p,WALK]),...evenly(7278,7388,south,far(11)).map(p=>[p,BRICK]),
 [[[7062,7073],[7112,7068],[7123,7079],[7127,7092],[7069,7100]],BRICK],[[[7084,7021],[7097,7021],[7126,7050],[7122,7060],[7116,7055]],BRICK],[[[7072,7037],[7077.3,7033],[7107,7063.2],[7058,7068],[7043,7064]],BRICK,[1,3,4,5]],[[[7064,7058],[7063,7050],[7073,7040],[7075,7058]],BRICK],[[[7086,7058],[7089,7051],[7101,7062],[7088,7064]],BRICK],
 ...evenly(7066,7110,south,far(8)).map(p=>[p,BRICK,[TAR,...SOFT]]),[[spot(7110,2.45),spot(7112.6,3.05),spot(7112.6,3.7),spot(7110,3.9)],BRICK,[TAR,...SOFT]],...evenly(7131,7388,north,south).map(p=>[p,TAR]),[SLOT,TAR]]
function reshape(data){
 for(let [p,to,from] of LAID)lay(data,p,to,from)
 let step=c=>c.flatMap((q,i)=>{if(!i)return [q];let a=c[i-1],n=Math.ceil(hypot(q[0]-a[0],q[1]-a[1])/4);return Array.from({length:n},(_,k)=>[a[0]+(q[0]-a[0])*(k+1)/n,a[1]+(q[1]-a[1])*(k+1)/n])})
 data.curbs=(data.curbs||[]).flatMap(c=>{
  if(!c.some(([x,z])=>x>7050&&x<7400&&z>7015&&z<7090))return [c]
  let runs=[[]];for(let q of step(c)){q=moved(...q)||q;if(inside(...q,[[7060,7070],[7062.5,7061],[7087,7059],[7089.5,7068]]))runs.at(-1).length&&runs.push([]);else runs.at(-1).push(q)}return runs.filter(r=>r.length>1)})
 for(let kind of ['lamps','signs','signals'])for(let r of data[kind]||[]){let q=moved(r[0],r[1]);if(q&&abs(along(r[0],r[1])[1])>2.9){[r[0],r[1]]=q}}}

// city/stops.js puts lines and signs at the width of the map: here they go out to the real kerb, on the side of those who stop
const stops=()=>{for(let q of CITY.stops())if(q.stop&&q.name==='Vineyard Road'&&q.x>7131&&q.x<7378){q.w=2*kerb(...along(q.x+cos(q.r),q.z-sin(q.r)));q.post=null}}

// ---------------------------------------------------------------- the fronts
const base={bare:true,doorless:true,pipes:false,brick:false,flat:true,rails:false,cover:0,kind:0,shops:false,on:['Vineyard Road']},late={...base,look:'late',dark:1},old={...base,look:'main',dark:0},flats={...base,look:'flats',dark:0}
const WHITE=0xf1f0ec,BLACK=0x202225,IRON=0x17191b,CHARCOAL=0x3d4145,STONE=0xa39b8c,GREEN=0x5c7a55,LEAF=[0x4c6b34,0x5a7a3d,0x3f5c2e]
// letters at q metres along any wall
const say=(k,text,q,y,h,w,c,out=.14)=>{let {x,z,nx,nz}=k.e;lettering(text,x+q*nz+nx*out,k.y0+y,z-q*nx+nz*out,w,h,nx,nz,c)}
// see-through ironwork: type 17 is a railing of bars, 23 cast iron
function iron(k,q,y,w,h,out,c=IRON,type=17){let {x,z,nx,nz}=k.e,X=x+q*nz+nx*out,Z=z-q*nx+nz*out;panel(store('rail',X,Z),X,Z,k.y0+y,k.y0+y+h,w,nx,nz,seen(c),NOWIN,[type,.3,0,0],h)}
const green=(k,y,out,w=k.l-.4,q=0)=>{let n=max(1,round(w/2.2));for(let i=0;i<n;i++)k.part(q+((i+.5)/n-.5)*w,out,y,.45+.25*abs(sin(i*2.3+k.l)),w/n*.9,.55,LEAF[i%3],18)}
// how far the pavement lies below the height that `more` counts from, which is its highest place along the wall. The road falls
// towards Main Road, so what stands on the ground goes down with it, a piece at a time
const drop=(k,x)=>{let q=k.a(x),{x:X,z:Z,nx,nz}=k.e;return gnd(X+q*nz+nx*.5,Z-q*nx+nz*.5)-k.y0}
const parts=(k,list,fn)=>{for(let [a,b,...more] of list){let u=drop(k,a),v=drop(k,b);fn(a,b,max(u,v),min(u,v)-.3,...more)}}
const faces=(k,nx,nz,least=.8)=>k.e.nx*nx+k.e.nz*nz>least

// Glass in narrow strips behind the pavement of Cavendish Street, almost black, two storeys high, every other one leaning
function mirrors(k){
 if(!faces(k,-.7,.7)){k.all(k.top-.3,.3,.08,0x2b2d33);return}
 let {x,z,nx,nz}=k.e,n=round(k.l/1.3),w=k.l/n,V=(q,y,o)=>[x+q*nz+nx*o,k.y0+y,z-q*nx+nz*o],Y0=.95,Y1=k.top-.1
 k.all(-.9,1.85,.3,0x24262b);k.all(Y0,Y1-Y0,.03,0x12151a)
 for(let i=0;i<n;i++){let q=(i/n-.5)*k.l,m=Y0+(Y1-Y0)*(.42+.07*(i%3));for(let [a,b,l,r,c] of [[Y0,m,.04,.3,[0x2c3733,0x26303a,0x39453f][i%3]],[m+.06,Y1,.3,.04,[0x6f8296,0x55677d,0x46566c,0x7d8fa1][(i*3)%4]]]){
  let p=[V(q+l,a,.08),V(q+w-.05,a,.26),V(q+w-.05-(r-.04),b,.26),V(q+r,b,.08)];face('trim',p,[nx,.05,nz],seen(c).getHex(),13);face('trim',[V(q+w-.05,a,.26),V(q+w-.05,a,.03),V(q+w-.05-(r-.04),b,.03),V(q+w-.05-(r-.04),b,.26)],[nz,0,-nx],0x14171b,13)}}
 let wide=min(k.l-1,8);k.part(0,-.2,k.top+.1,1.1,wide,.18,0x2b2d33);say(k,k.l>15?'27FOUR':'VUNANI',0,k.top+.65,.7,wide-1.6,WHITE,.02)}
// The offices on the corner: a round front of clear glass under a white arch, then dark glass with a balcony in front from end to end
function corner(k){
 let G=0x2d383e
 if(k.l<4){k.all(.1,k.first-.5,.06,0x51656a);k.all(k.first+.1,k.top-k.first-.5,.06,0x5b7075);for(let q of [-.5,.5])k.part(q*(k.l-.05),.06,.1,k.top-.4,.05,.05,0x8fa5a6);k.all(k.first-.4,.45,.16,0xe9e8e4);k.all(k.top-.35,.75,.32,0xe9e8e4);return}
 if(!k.road){if(faces(k,1,0,.6))return;k.windows([],0,1,1);return}
 k.slab(7125.6,7146.8,.3,3,.06,G);k.posts(7125.6,7146.8,2.1,.3,3,.06,.05,0x14171a,13,.06);k.slab(7125.6,7146.8,-1,1.3,.1,0x26282b);k.slab(7147.4,7149.4,-.6,2.9,.07,0x2b2d30)
 k.slab(7125,7149.6,k.first-.5,.5,1.35,0xe4e3df)
 for(let [a,b] of [[7126,7129.4],[7130.4,7134.4],[7135.6,7139.9],[7140.8,7145],[7145.8,7149]]){k.slab(a,b,k.first+.15,2.65,.06,G);k.slab(a-.1,b+.1,k.first+2.8,.1,.14,0x1c1f22);for(let i=0;i<=3;i++)k.slab(a+(b-a)*i/3-.04,a+(b-a)*i/3+.04,k.first+.15,2.65,.1,0x14171a)}
 {let q=(k.a(7125.2)+k.a(7149.4))/2,w=abs(k.a(7149.4)-k.a(7125.2));iron(k,q,k.first,w,1.02,1.28,0x2a2d30);k.part(q,1.24,k.first+1,.05,w,.07,0x2a2d30)}
}
// The white offices behind: bands of blue glass, and small blue windows on the narrow side
const BLUE=0x2d62a8
function ribbons(k){
 let F=k.m.fh,n=round((k.top)/F),long=k.l>24
 for(let i=1;i<n;i++){let y=i*F+.95
  if(long){for(let [a,b] of [[-.47,-.16],[-.12,.3]]){let q=(a+b)/2*k.l,w=(b-a)*k.l;k.part(q,.02,y,1.35,w,.04,BLUE);for(let j=1;j<round(w/1.9);j++)k.part(q+(j/round(w/1.9)-.5)*w,.06,y,1.35,.06,.03,0x24303c)}k.part(.4*k.l,.02,y,1.35,2.2,.05,BLUE)}
  else if(k.l>8)for(let q of [-.36,.02,.3])k.part(q*k.l,.02,y,1.35,q>.2?k.l*.24:2.3,.05,q>.2?0x2a3036:BLUE)}
 k.all(k.top+.1,.35,.06,0xdedfdd)}
const terrace=k=>{let F=k.m.fh;for(let y=F*1.1;y<k.top-1;y+=F)k.all(y,1.3,.05,0x35506f);green(k,k.top+.5,-.7)}

// The long block with the row of shops: a deep fascia of painted brick hangs over the pavement, and louvres run above it
const BAND=[[7151.8,7163.6,0x8f887b,1.75],[7163.6,7195.2,0x9b9486,1.95],[7195.2,7250.9,0xa8a294,1.5]]
function podium(k){
 let F=k.first
 if(!k.road){k.all(F+.6,.35,.12,0x8d877a);for(let i=0;i<5;i++)k.all(F+1.35+i*.4,.2,.1,0x8a8478);return}
 for(let [a,b,c,out] of BAND){k.slab(a,b,F-.03,1.93,out,c,20);k.slab(a,b,F+1.9,.12,out+.05,0x7f796d)
  if(a<7190)for(let i=1;i<6;i++)k.slab(a,b,F-.03+i*.32,.04,out+.03,0x7a7468)}
 k.slab(7151.8,7250.9,F+2,.6,.75,0xb3ad9f);k.slab(7151.8,7250.9,F+2.62,1.3,.12,0x57534b)
 for(let i=0;i<6;i++)k.slab(7151.8,7250.9,F+2.68+i*.21,.09,.3,0x9c9688);k.posts(7151.8,7250.9,3.05,F+2.6,1.35,.12,.36,0x8d877a);k.slab(7151.8,7250.9,F+3.95,.22,.5,0xb3ad9f)
 // some of the shops have a front of their own
 k.slab(7208.5,7233,2.85,1,.3,0x2a5fae);k.slab(7214,7223,2.95,.8,.36,0xf0c22e);k.words('THE CRAZY STORE',7218.5,3.36,.55,7.6,0x2a5fae,{out:.4})
 for(let x of [7208.6,7214.6,7220.6,7226.6,7232.9])k.slab(x-.18,x+.18,-1.6,4.45,.26,0x2a5fae)
 for(let x of [7152.2,7157.8,7163.6,7176.2,7182.4,7189,7195.2,7201.6,7239.4,7245.4])k.slab(x-.2,x+.2,-1.8,5.6,.24,x>7180&&x<7200?0x2b2d30:0x8b8478)
 }

// Eight storeys of flats on that block, round three sides of a court: balconies towards the court, small windows in the ends
function court(k){
 let F=k.m.fh,n=round(k.top/F),end=k.l<17.5&&faces(k,-.9,.35,.85)||faces(k,.66,.75,.97)&&k.l<27&&k.e.x>7225
 if(end){for(let f=2;f<n;f++)for(let i=0,c=round(k.l/3.6);i<c;i++)if((i+f*2)%5)k.part(((i+.5)/c-.5)*k.l+(f%2?.5:-.5),.02,f*F+.95,1.05,1.05,.05,0x2f4256);green(k,k.top+.85,-.9);return}
 if(k.l<6)return
 let bays=max(1,round(k.l/5.6)),w=k.l/bays
 for(let f=2;f<n;f++){k.all(f*F-.12,.24,1.45,0xecebe7);k.all(f*F+.14,2.2,.05,0x2b3339);iron(k,0,f*F+.1,k.l-.3,1.02,1.4,0x26292c);k.part(0,1.36,f*F+1.08,.05,k.l-.3,.07,0x26292c)}
 for(let i=0;i<=bays;i++)k.part((i/bays-.5)*(k.l-.24),.02,2*F,k.top-2*F,.24,1.42,WHITE);for(let i=0;i<bays;i++)k.part(((i+.5)/bays-.5)*k.l+w*.3,.04,2*F,k.top-2*F,w*.22,.06,WHITE)
 k.all(k.top-.12,.3,1.5,0xecebe7);green(k,k.top+.5,-.8)}

// Number 18 to 20: seven storeys with many corners, pale edges of concrete between bands of glass, and a back of pierced red brick
const PANE=[0x4a5a62,0x8b9ca1,0x596a72,0x3f7674,0x6f8288,0x4d5d66,0xa9b4b4]
function octagon(k){
 let F=k.m.fh,n=round(k.top/F),W=faces(k,-1,0,.55)
 if(W){let red=k.l<5||k.e.z>7035
  if(k.l>8){k.part(0,.02,-.4,k.top+.5,k.l,.1,0xcfc8bf,20);let s=k.a(0),q=k.l/2-2.6;k.part(q,.12,-.4,k.top+.6,5.1,.2,0x99604d,20);k.part(q-3.4,.12,F*2.2,k.top-F*2.6,1.4,.06,0x2a2c2f)
   for(let i=0;i<46;i++){let a=(i*7.13)%1*0+((i*.618)%1-.5)*(k.l-1),y=2+((i*.377)%1)*(k.top-3);k.part(a,.12,y,.16,.16,abs(a-q)<2.6?.22:.04,0x3a3431)}}
  else{k.all(-.4,k.top+.7,.14,0x99604d,20);for(let i=0;i<9;i++)k.part(((i*.618)%1-.5)*(k.l-.5),.14,2+i*2.6,.16,.16,.04,0x3a3431)}
  return}
 let c=max(1,round(k.l/1.55)),w=k.l/c
 k.all(-1,1.4,.22,0x8a5a4a,20);k.all(.4,F-1,.06,0x2a2f33);k.posts(-1e4,1e4,2.4,.4,F-1,.1,.14,BLACK);if(k.l>5)k.part(0,.1,.05,2.6,2,.12,0x6b4a33)
 for(let f=1;f<n;f++){k.all(f*F-.42,.4,.62,0xd3cec3)
  for(let i=0;i<c;i++){let t=(i*3+f*5+round(k.l))%11,q=((i+.5)/c-.5)*k.l;k.part(q,.02,f*F,F-.45,t===3?w*.5:w-.06,.05,PANE[t===3?3:[0,1,2,0,4,5,0,1,5,2,6][t]])}
  k.posts(-1e4,1e4,1.55,f*F,F-.45,.06,.1,0x35404a)}
 k.all(k.top-.42,.5,.62,0xd3cec3)}

// Vineyard Centre: a grey frame with sloping piers round two floors of steel windows, and a canopy over the shops
const TEAL=0x1a8f93,KING=0x2b3f86
function centre(k){
 let F=k.first,top=k.top,GREY=0x8d9499,bays=k.l>40?7:max(1,round(k.l/7)),w=k.l/bays
 if(!k.road&&!faces(k,-1,0,.8))return
 k.all(F-.2,.45,.12,GREY);k.all(top-.35,.7,.4,0x9aa1a6)
 for(let i=0;i<bays;i++){let q=((i+.5)/bays-.5)*k.l,W=w-1.1
  for(let [y,h] of [[F+.55,1.35],[F+1.95,.95],[F+3.55,.55],[F+4.3,2.6]])k.part(q,.02,y,h,W,.05,h<.7?0x7a838a:(i+round(y))%3?0x46565f:0x5c7180)
  let m=max(2,round(W/1.15));for(let j=0;j<=m;j++)k.part(q+(j/m-.5)*W,.07,F+.5,top-F-1.1,.07,.05,0xb9c0c4);for(let y of [F+.5,F+1.88,F+2.95,F+3.45,F+4.2,F+5.5,F+6.9])if(y<top-.5)k.part(q,.07,y,.07,W,.05,0xb9c0c4)
  if(k.l>40)for(let j=0;j<(i%2?3:2);j++)k.part(q-W/2+.9+j*1.5,.12,F+.5,.62,.86,.42,0xe6e6e2)}
 for(let i=0;i<=bays;i++){let q=(i/bays-.5)*(k.l-.6);k.part(q,.02,F+.2,top-F-.2,.5,.3,GREY);k.part(q,.3,F+.2,(top-F)*.62,.42,.2,0x838a90);k.part(q,.48,F+.2,(top-F)*.3,.36,.18,0x7b8288)}
 if(k.l<9||!k.road){ // the espresso bar on the corner of Dreyer Street, under dark bricks
  k.all(.1,2.7,.05,0x23282b);k.posts(-1e4,1e4,1.7,.1,2.7,.09,.12,0x101214);k.all(2.95,1,1.7,0x26282b,20);if(k.l<9)say(k,'SHIFT ESPRESSO BAR',0,3.5,.42,5.4,WHITE,1.76);return}
 // the shops, each a step lower than the one before
 parts(k,[[7296,7301.8,0],[7301.8,7313.2,1],[7313.2,7327.3,2],[7327.3,7335.2,3],[7335.2,7343.1,4]],(a,b,h,l,n)=>{
  let base=(c,H=3.1,out=.05,from=a,to=b)=>k.slab(from,to,l,h+H-l,out,c),pillar=(x,w,c,out=.42)=>k.slab(x-w,x+w,l,h+3.15-l,out,c)
  if(n!==1)k.slab(a,b,h+3.35,.75,n>2?1.2:1.7,n>2?0x34417f:0x8a8f92)
  if(h+4.1<F-.2)k.slab(a,b,h+4,F-h-4.1,.1,GREY)
  if(n===0){base(0x1d2022);k.words('COFFEE  BREAKFAST',7298.9,h+2.75,.34,4.4,WHITE,{out:.2});k.slab(a+.4,b-.4,h+.6,1.7,.1,0x3a4348)}
  if(n===1){base(0x31494e);k.posts(a,b,2.3,l,h+3-l,.09,.12,0x15191b);k.slab(a,b,h+3.15,1.2,1.8,TEAL);k.words('FNB',7308.6,h+3.76,.85,3.2,WHITE,{out:1.96});k.slab(a+.5,a+3,h+3.05,1.35,1.86,0xe08a35);k.slab(7305,7309.5,h+.5,2.1,.1,0x2b8f91);pillar(b-.4,.35,0xeceae5)}
  if(n===2){base(0x596365);k.slab(a,b,h+3.05,.3,1.62,0x1f6f70);for(let x of [7316.6,7320.2,7323.8,7327])pillar(x,.38,0xeceae5);k.slab(7321,7323,h+.5,1.8,.1,TEAL);k.slab(7324.5,7326,h+.5,1.8,.1,TEAL);k.words('VINEYARD CENTRE',7320.2,h+3.74,.55,9.6,0x5a6064,{out:1.76})}
  if(n>2){base(0x35414f);k.slab(a,b,h+2.45,.85,.9,KING);k.words(n===3?'GOOD SLEEP STARTS HERE':'BED KING',(a+b)/2,h+2.9,n===3?.36:.62,n===3?6.4:4.6,WHITE,{out:.98});for(let x of [a+.25,b-.25])pillar(x,.24,KING,.2);k.slab(a+.8,b-.8,h+.35,.5,.12,0xe9e7e2);k.words(n===3?'BEDS':'BED KING',(a+b)/2,h+3.74,.5,3.6,WHITE,{out:1.28})}})
 for(let x of [7330.4,7336.4,7341.2])for(let i=0;i<9;i++)k.slab(x-.42+i*.11,x+.2+i*.11,F+.5+i*.3,.33,.9,0x2c4aa0)}

// Number 8, behind Main Road: three floors of cars behind black mesh over the way in, and white flats above inside a cage of black steel
function cage(k){
 let F=k.first,Y=F*4.1
 if(!k.road){if(faces(k,-1,0,.7)){k.all(-.4,k.top+.6,.06,0xd9dbdb);for(let n=round(k.l/.6),i=0;i<n;i++)k.part(((i+.5)/n-.5)*k.l,.06,Y-3,k.top-Y+3,.3,.06,0xeceded)}return}
 let W=7343.4,E=7374.6
 k.slab(W-.2,W+1.6,-.6,k.top-2.7,.25,0x4a5058);k.slab(W+1.6,W+2.6,-.6,k.top-5.7,.08,0x3a4650)
 k.slab(W+2.6,E,-2,F+2,.08,0x1c1e21);k.slab(W+3,W+6.2,-.5,3.5,.14,0x5c686c);k.slab(W+6.4,W+8.6,-1,4.2,.5,0x26282b);k.words('8',W+7.5,2.3,.6,.4,WHITE,{out:.6});k.slab(W+3,W+8.6,3.3,.8,.62,0x9a2438)
 k.slab(W+9,W+15,-1.2,4.3,.1,0x0f1012);k.slab(W+9,W+14.6,.55,.1,.6,0xe9e7e2);k.slab(W+9,W+9.4,-1.2,1.9,.62,0xd8b02c);k.slab(W+9,W+15,3.1,.5,.4,0x9a2438);k.slab(W+15.6,E-.4,-2,5.2,.16,0x34424a);k.posts(W+15.6,E-.4,2.2,-2,5.2,.12,.24,BLACK);k.posts(W+15.6,E-.2,4.2,-2,F+1.9,.22,.85,BLACK)
 // the decks: slabs, columns and cars seen dimly through the mesh
 k.slab(W+2.6,E,F-.1,Y-F+.4,.9,0x25272a);for(let i=1;i<4;i++){k.slab(W+7.6,E,F*i+.35,1.5,.96,0x3a3d40);k.slab(W+7.6,E,F*i+.35,.5,1,0x55585b);for(let j=0;j<4;j++){let x=W+9.4+j*4.7+(i%2)*1.2;k.slab(x,x+3,F*i+.86,.75,.99,[0xb9bcbe,0x6b2f35,0x8d9296,0x44566b][(i+j)%4])}}
 k.posts(W+7.6,E,2.9,F-.1,Y-F+.4,.07,1.1,0x101113);for(let y of [F-.1,Y+.2])k.slab(W+7.6,E,y,.12,1.12,0x101113)
 {let a=k.a(W+7.6),b=k.a(E);iron(k,(a+b)/2,F-.1,abs(b-a),Y-F+.4,1.14,0x4c4844,22)}
 for(let i=0;i<4;i++)k.slab(W+9+i*5.8,W+9.5+i*5.8,F,Y-F,1.02,i%2?0xc9c4bd:0x8e2a30)
 k.slab(W+2.7,W+7.4,F+.5,1.5,1.05,0xb02840);k.slab(W+15,W+18,F*2+1.6,.8,1.1,0xa06ab8);k.slab(W+10,W+12,F*4-1,.8,1.1,0xb0407a);k.slab(W+21,W+25,F*4-1.4,.8,1.1,0x8a78c4);k.words('STANLIB',W+5,Y-.9,.8,4.2,0xc9ccd0,{out:1.08})
 // the flats
 let floors=round((k.top-Y)/F);k.slab(W+1.6,E,Y+.3,k.top-Y-.2,.2,WHITE)
 for(let f=0;f<floors;f++)for(let i=0;i<7;i++){let x=W+4+i*3.7;if((i+f)%4!==3)k.slab(x,x+.9,Y+1.2+f*F,1,.25,0x34506c)}
 for(let x of seq(W+11,E-.2,4.3))for(let o of [.5,2])k.slab(x-.09,x+.09,Y,k.top-Y+(o>1?.2:.8),o+.18,0x1d1f22)
 for(let f=0;f<=floors;f++){let y=Y+.1+f*F;k.slab(W+11,E,y,.16,2.2,0x1d1f22);if(f<floors)for(let i=0;i<3;i++){let x=W+11.4+((i*2+f)%4)*4.3;if(x+3<E)k.slab(x,x+3,y+.2,1,2.24,(i+f)%2?0x2c2f33:0x4a4d50)}}}

// The north side of Cavendish Connect: blank cream panels and roller doors, a covered way on columns near Main Road, and at the
// corner of Dreyer Street plum-coloured glass over a restaurant
const PLUM=[0x7f2350,0x8e2f5c,0xb06a90,0x74204a],CREAM=0xd2cab6
function plum(k,q,w,h){ // around q, w wide; h is the pavement
 k.part(q,.02,h+3.6,1.05,w,.36,0xe9e7e4);let n=max(1,round(w/1.35)),c=w/n
 for(let i=0;i<n;i++)for(let [y,H,r] of [[4.65,.8,0],[5.45,1.75,1],[7.2,.85,2]])k.part(q+((i+.5)/n-.5)*w,.02,h+y,H-.05,c-.06,.1,r===2?0xa9bfae:PLUM[(i*3+r*2+(i*i)%3)%4])
 k.part(q,.02,h+4.6,3.5,w,.07,0x2a2628);k.part(q,.02,h+8.05,.45,w,.12,CREAM)}
const connects=k=>{
 let T=k.top,h=drop(k,k.road?7299.5:7296),west=faces(k,-1,0,.85)
 k.all(T-.5,.35,.9,0xeae5d8);k.all(T-.05,.5,.5,0xe2dccd)
 if(!k.road&&!west&&k.e.nx>-.2)return
 if(!k.road||k.l<15){let w=west?min(9,k.l):k.l,q=west?-(k.l-w)/2:0
  plum(k,q,w,h);k.part(q,.02,h+.1,3.6,w,.08,0x2f3a3a);for(let n=max(2,round(w/2.4)),i=0;i<=n;i++)k.part(q+(i/n-.5)*(w-.16),.1,h-.5,4.2,.16,.1,0x5c564a)
  for(let i=0;i<5;i++)k.part(q,.02,h-.55+i*.32,.29,w-.5,1.15,0xb58f62,21);k.part(q,.2,h+1.05,.3,w-.8,.75,LEAF[1],18);if(!west)say(k,'MOZAMBIK',0,h+4.12,.75,min(6,k.l-1),0xe0562c,.42);return}
 for(let n=round(k.l/4.4),i=0;i<=n;i++)k.part((i/n-.5)*(k.l-.05),.02,-3,T+2.6,.05,.03,0xa79f8c);k.all(T-3.6,.05,.03,0xa79f8c)
 {let q=k.a(7304.6),w=11;plum(k,q,w,h);k.slab(7301,7307.4,h-.4,3.9,.1,0x2f4a4b);k.posts(7301,7307.4,1.6,h-.4,3.9,.09,.16,0x1d2224);k.slab(7302,7303.4,h+.2,2.2,.13,0xb98a56)}
 k.words('CAVENDISH SQUARE',7305,h+6.3,.75,6.4,0xe9d9dd,{out:.2})
 for(let [a,b,c] of [[7311.4,7315.2,0x2350a8],[7315.8,7319.6,0x46566c],[7320.2,7324,0x2350a8],[7327,7330.6,0x46566c]])k.slab(a,b,T-3,1.7,.12,c);k.words('GYM',7313.3,T-2.1,.9,2.6,WHITE,{out:.2});k.words('GYM',7322.1,T-2.1,.9,2.6,WHITE,{out:.2})
 parts(k,[[7313,7314.2,0],[7316,7319.8,1],[7322.2,7325.8,1],[7329.5,7330.8,0],[7333,7335.4,2]],(a,b,h,l,n)=>{k.slab(a,b,l,h-l+(n?3:2.2),.07,[0xc4bba6,0x8d9194,0x34383a][n],n===1?6:13);if(n===1){k.slab(a-.15,b+.15,h+3,.22,.3,0xb7ae99);for(let x of [a-.1,b+.1])k.slab(x-.1,x+.1,l,h-l+3,.2,0xb7ae99)}})}
function connect(k){ // the part nearer Main Road, as high as the front there
 let T=k.top;if(!k.road)return
 if(k.l<30)return
 for(let x of seq(7343,7377,4.6))k.slab(x-.03,x+.03,-4.5,T+5.2,.06,0xa79f8c);k.slab(7341,7379,T+.9,.45,.45,0xefe7d2);k.slab(7341,7379,T-2.2,.05,.06,0xa79f8c)
 parts(k,[[7343.4,7344.8]],(a,b,h,l)=>k.slab(a,b,l,h-l+2.2,.08,0xc4bba6))
 parts(k,[[7352,7360.6],[7360.6,7369.4],[7369.4,7378.2]],(a,b,h,l)=>{k.slab(a,b,l,h-l+3.1,.09,0x23292d);k.posts(a,b,2.2,l,h-l+3.1,.08,.15,0x101214);k.slab(a,b,h+3.35,.6,2.4,0xd6d1c3);k.slab(a,b,h+3.27,.08,2.3,0x3a3d41);k.columns(a+.3,b-(b>7378?.3:3.5),4.2,2,h+3.4,.28,0xe2ded2,{foot:0x1c1e21,footHigh:.8})})}

// ---- the old end of the road
// Two Victorian houses with verandas of cast iron. Upstairs the first one is closed with glass, and carpets hang in it.
function brackets(k,q,out,y,s=.62){let {x,z,nx,nz}=k.e,V=(a,h)=>[x+(q+a)*nz+nx*out,k.y0+y+h,z-(q+a)*nx+nz*out],c=seen(IRON).getHex()
 for(let d of [-1,1])for(let o of [-1,1]){face('trim',[V(d*.05,0),V(d*s,0),V(d*s*.45,-s*.3),V(d*.05,-s*.95)],[nx*o,0,nz*o],c,13)}}
function veranda(k,D,{glass,posts=4,L=k.l-.2,sides=true}){ // D: how deep it is
 let {x,z,nx,nz}=k.e,F=k.first,T=k.top,at=i=>(i/(posts-1)-.5)*(L-.2),put=(q,y0,y1,r=.055)=>{let X=x+q*nz+nx*(D-.1),Z=z-q*nx+nz*(D-.1),g=y0===null?gnd(X,Z)-.1-k.y0:y0;level(k.y0);turned('trim',X,Z,[[r*2,g],[r*1.9,g+.35],[r,g+.42],[r*.9,y1-.2],[r*1.7,y1]],8,IRON);if(y0===null)furniture.push([X,Z,X,Z,.1,false])}
 k.part(0,.02,F-.12,.24,L+.3,D+.12,WHITE);k.part(0,D+.02,F-.2,.36,L+.4,.14,WHITE)
 for(let i=0;i<posts;i++){let q=at(i);put(q,null,F-.12);brackets(k,q,D-.12,F-.45);put(q,F+.12,T-.2);brackets(k,q,D-.12,T-.42,.5)}
 iron(k,0,F-.46,L-.2,.3,D-.1,IRON,23);if(sides)for(let s of [-1,1])k.part(s*(L/2-.1),.1,F-.46,.24,.05,D-.2,IRON)
 if(glass){k.part(0,.05,F+.14,T-F-.36,L-.35,D-.28,0x93a3a6);let W=(L-.2)/(posts-1),C=glass;for(let i=0;i<posts-1;i++){let q=(at(i)+at(i+1))/2;k.part(q+(i%2?.1:-.05),D-.26,F+.3,2.25,W*.72,.05,C[i%C.length]);for(let j=0;j<(i===1?7:0);j++)k.part(q-W*.3+((j*.37)%1)*W*.55,D-.2,F+.4+((j*.618)%1)*1.6,.45,.5,.04,[0x2e5a94,0xd98a68,0xe8ded0,0x7fa8c4][j%4]);k.part(q,D-.18,F+.14,T-F-.4,.05,.05,0xd9dedd)}k.part(0,D-.2,F+.12,.1,L-.3,.12,WHITE)}
 else{iron(k,0,F+.14,L-.2,1,D-.1,IRON,23);k.part(0,D-.14,F+1.12,.06,L-.2,.09,IRON);iron(k,0,T-.62,L-.2,.36,D-.1,IRON,23)}
 k.part(0,.02,T-.2,.18,L+.3,D+.12,0xdfddd6);k.part(0,D+.02,T-.12,.2,L+.4,.2,WHITE)}
const CARPET=[0xd98a62,0x5b86b4,0xa82a34]
function carpets(k){
 if(!k.road||k.l<8)return
 let q=k.a(7096.2),s=k.l/12
 veranda(k,2.3,{glass:CARPET})
 for(let [o,w] of [[-4,3.1],[4,3.1]]){k.part(o*s,.02,.55,2.1,w,.05,0x3a4347);k.part(o*s,.02,.4,.12,w+.3,.12,WHITE);for(let j=0;j<4;j++)k.part(o*s-w*.35+j*w*.23,.08,1,1.4,w*.16,.03,[0x8a4a3a,0xb58a5a,0x5a3a34,0x9c6a4a][j])}
 k.part(0,.02,.05,2.5,2.5,.05,0x2e2a27);iron(k,0,.05,2.4,2.5,.1,0x5a463a,22);say(k,'PERSIAN RUGS',0,2.78,.34,2.7,0x2d3a56,.12)}
function lacework(k){ // its veranda goes round the corner of Cavendish Street
 let N=k.road&&k.l>8,E=faces(k,1,0,.8)&&k.l>8;if(!N&&!E&&!(k.l<7&&k.e.nx>.3&&k.e.nz<0))return
 veranda(k,N?2:1.5,{posts:N||E?4:3})
 k.all(.1,.45,.05,0xd9cfb8);if(N)for(let [q,w,c] of [[-3.1,1.5,0x2b2d30],[-.9,1.1,0xe9e6de],[1.5,2.2,0x2b2d30],[3.6,1.2,0xb93a2e]])k.part(q,.02,.7,1.9,w,.06,c)
 else for(let q of E?[-3,0,3]:[-1.4,1.4]){k.part(q,.02,.75,1.7,1.5,.06,0x3a4347);k.part(q,.02,.62,.12,1.8,.14,WHITE)}
 k.part(0,.02,k.first+.5,1.9,k.l*.55,.06,0xd6d9d6);if(N){k.part(3.4,.02,2.72,.4,1.7,.12,0xb93a2e);say(k,'FACTORY OUTLET',-1.4,k.first-.02,.26,3.4,CHARCOAL,2.19)}}
// Number 39: raw concrete and brick, with a rounded balcony over the glass at the corner and a roof held out on rust-red steel
function bow(k,q,w,out,y0,y1,c){let {x,z,nx,nz}=k.e,n=8,h=seen(c).getHex(),V=(i,y,s=1)=>{let t=PI*i/n,u=q+w*cos(t)*s,o=.03+out*sin(t)*s;return [x+u*nz+nx*o,k.y0+y,z-u*nx+nz*o]}
 for(let i=0;i<n;i++){let t=PI*(i+.5)/n,N=[cos(t)*nz*out+sin(t)*nx*w,0,-cos(t)*nx*out+sin(t)*nz*w];face('trim',[V(i,y0),V(i+1,y0),V(i+1,y1),V(i,y1)],N,h,8);face('trim',[V(i,y1),V(i+1,y1),V(i+1,y1,.9),V(i,y1,.9)],[0,1,0],h,8)}
 for(let [Y,o] of [[y0,-1],[y1-.6,1]])face('trim',Array.from({length:n+1},(_,i)=>V(i,Y,.99)),[0,o,0],h,8)}
const RAW=0x96928a,BRICKS=0x875240
function concrete(k){
 let F=k.first,T=k.top,{x,z,nx,nz}=k.e
 if(k.road&&k.l>12){
  k.all(-.3,.8,.12,0x5b5954);k.all(.5,F-1,.05,0x39434a);k.posts(-1e4,1e4,2.6,-.2,F,.32,.3,RAW,8);k.all(F-.5,1.25,.32,RAW,8)
  k.slab(7070.6,7085.6,F+.75,T-F-.5,.12,BRICKS,20);for(let s of seq(7070.8,7085.6,3.6))k.slab(s-.2,s+.2,F+.6,T-F-.3,.22,RAW,8);k.slab(7070.6,7086,T,.3,.25,RAW,8)
  k.shape([[7070.7,T+.3],[7079,T+.3],[7079,T+.7],[7070.7,T+2]],BRICKS,.1,20)
  bow(k,k.a(7081.6),3,1.5,F-.2,F+.95,0x8d7c70);bow(k,k.a(7081.6),2.4,1.2,.1,F-.3,0x3d474c)
  for(let s of [7079.4,7081.8,7084.2]){let q=k.a(s),A=(o,y)=>[x+q*nz+nx*o,k.y0+y,z-q*nx+nz*o];bar(A(.1,F+1.6),A(2.2,T+1.6),.13,0x8a3f30);bar(A(.1,F+3.1),A(1.5,T+1.3),.1,0x8a3f30);bar(A(.1,T+.5),A(2.5,T+1.8),.16,0x8a3f30)}
  k.awning(7078.2,7086,T+.75,-1.15,2.7,0x9aa0a2,21);bow(k,-k.a(7067.8)>0?-k.l/2+1.9:k.l/2-1.9,2.1,1.5,F-.2,F+1.3,RAW)
  return}
 if(faces(k,-1,0,.5)){k.all(.4,F-1,.05,0x39434a);k.all(F-.5,1.7,.4,RAW,8);k.all(-.3,.7,.12,0x5b5954);if(k.l>6)k.posts(-1e4,1e4,3,.4,F-1,.3,.25,RAW,8);k.all(F+1.3,T-F-1.3,.06,BRICKS,20)}
 else if(k.l>12){k.all(F-.4,.6,.1,RAW,8);k.all(F+.3,T-F-.3,.06,BRICKS,20);k.all(.3,F-.8,.05,BRICKS,20)}}

// A point in the building, then its front. outline: a better one than the map's. on: the point of another row that it stands
// on. more: what the front has besides, called for every wall that isn't against a neighbour, with `joined` for those too.
const OFFICES=[[7108.6,7010],[7130.4,6989.4],[7149.9,7009.8],[7146.3,7013.1],[7161.4,7029.5],[7150.8,7046.3],[7107.6,7017.4]]
const inset=s=>slice(slice(OFFICES,(x,z)=>(x-7108.6)*.687+(z-7010)*.727-s),(x,z)=>(7130.4-x)*.723+(z-6989.4)*.691-s)
const foot=(...xs)=>xs.map(x=>spot(x,-7)),NORTH=foot(7155,7180,7205,7230)
const ROWS=[
 [7104,7028,{...late,floors:2,high:3.7,wall:0x34373d,trim:0x2b2d33,top:.4,plan:GREEN,more:mirrors,on:['Cavendish Street']}],
 [7121,7041,{...late,floors:2,high:3.7,wall:0x34373d,trim:0x2b2d33,top:.4,plan:GREEN,more:mirrors,on:['Cavendish Street'],outline:[[7131.6,7034.8],[7121.7,7028.5],[7117.5,7034.9],[7116.1,7034.1],[7110.4,7042.9],[7119.6,7052],[7120.6,7052]]}],
 [7138,7048,{...late,floors:2,high:3.7,wall:0xdddcd8,trim:0xd3d2ce,top:.7,plan:0xb6b9ba,more:corner,foot:foot(7128,7145),outline:[[7130.6,7037.2],[7120.4,7052.1],[7121.1,7054.2],[7122.8,7055.6],[7125,7056],[7150.4,7053.6],[7149.7,7046.9],[7138.1,7039.2],[7132.5,7039.4]]}],
 [7135,7020,{...late,floors:7,high:3.5,wall:0xe9eaea,trim:0xdfe0df,top:.8,plan:0xe6e7e6,outline:inset(9.6),more:ribbons,joined:true,foot:NORTH}],
 [7210,7044,{...late,floors:2,high:4,wall:0xaaa496,trim:0xb3ad9f,top:.15,plan:0xa9b1b4,board:0x26282b,foot:NORTH,more:podium,mute:['The Crazy Store'],
  shops:['The Paint Counter','Waltons','Waltons','Boutique','Copy Express','Dispensary','Queen of Steel','Queen of Steel','Barber','The Crazy Store','The Crazy Store','The Crazy Store','The Crazy Store','Dressmaker','Kauai','Entrance 20']}],
 [7180,7000,{...flats,floors:8,high:3.1,wall:0xf0efec,trim:0xe6e5e1,top:.8,plan:0xb3bcc0,rides:[7210,7044],more:court,joined:true,foot:NORTH}],
 [7263,7032,{...late,floors:7,high:3.75,wall:0x7b858a,trim:0xd3cec3,top:.5,plan:0xb5b3ad,more:octagon,joined:true,foot:foot(7255,7266),outline:[[7254.1,7023.7],[7250.9,7040.4],[7251.6,7042],[7253.4,7042.6],[7268.6,7041.2],[7272.6,7038.8],[7275.4,7034.6],[7275.4,7028.4],[7273.3,7024.6],[7269.4,7022.3]]}],
 [7315,7022,{...late,floors:3,high:3.9,wall:0x8d9499,trim:0x9aa1a6,top:.5,plan:0xdcdcd8,more:centre,foot:foot(7300,7320,7338)}],
 [7345,7078,{keep:true,more:connect}],
 [0,0,{...late,floors:2,high:4.55,wall:CREAM,trim:0xeae5d8,top:.3,plan:0xe2e1dc,more:connects,rides:[7345,7078],foot:foot(7299).map(()=>spot(7299.5,6.6)),outline:[[7293.6,7059.4],[7298.8,7052.8],[7340.6,7048.6],[7342,7062],[7295,7069.5]],fresh:true}],
 [7079,7085,{...late,floors:2,high:3.5,wall:0x9a7566,trim:RAW,top:.6,plan:0xc6cac9,more:concrete}],
 [7097,7080,{...old,floors:2,high:3.35,wall:0xf0eee8,trim:WHITE,top:.5,plan:0x77828c,more:carpets}],
 [7110,7080,{...old,floors:2,high:3.35,wall:0xe6dcc6,trim:WHITE,top:.5,plan:0x55585b,more:lacework,outline:[[7102.4,7074.1],[7111.3,7072.95],[7115.9,7076.8],[7117.2,7085.8],[7104.1,7087.4]]}],
 [7081,7052,{...late,floors:1,high:2.7,wall:0xb9b2a0,trim:0xa9a292,flat:false,roof:GREEN,dark:0}], // the substation on the island
 [7050,7083,{...base,look:'house',floors:1,high:3.3,wall:0xf3f1ea,trim:WHITE,flat:false,roof:0x54483b,dark:0,kind:4,outline:[[7055.8,7079.9],[7036.6,7081.1],[7037,7087.3],[7056.2,7086.1]]}], // the thatched cottage
 [7048,7098,{...base,look:'house',floors:1,high:2.9,wall:0xf3f1ea,trim:WHITE,flat:false,roof:0x54483b,dark:0,kind:4}]]
const EIGHT=[[7340.8,7009.9],[7343.2,7031.8],[7373.35,7028.5],[7370.8,7005.35]]
const STEPS=[0,2.4,4.8,7.2] // the terraces behind the offices, one storey higher at a time

// ---------------------------------------------------------------- small things: x, z, how far they reach, and what draws them
const PIECES=[],put=(x,z,r,fn)=>PIECES.push([x,z,r,()=>fn(x,z)])
function tub(x,z,c=0xf0efea,r=.5){let g=gnd(x,z);level(g);turned('trim',x,z,[[r*.62,-.1],[r*.7,.1],[r*.95,.62],[r*1.06,.66],[r*1.06,.78],[r*.86,.78],[r*.86,.7]],12,seen(c).getHex());turned('trim',x,z,[[r*.86,.7],[r*1.05,.95],[r*.8,1.25],[.05,1.45]],7,seen(LEAF[round(x)%3]).getHex(),18);furniture.push([x,z,x,z,r,false])}
function bollard(x,z,c=0x26282b,h=.95){let g=gnd(x,z);block(store('trim',x,z),x,z,g-.1,h+.1,.13,.13,1,0,seen(c),13,.3,false);block(store('trim',x,z),x,z,g+h-.18,.1,.14,.14,1,0,seen(WHITE),13,.3,false);furniture.push([x,z,x,z,.1,false])}
function stump(x,z){let g=gnd(x,z);level(g);turned('trim',x,z,[[.2,-.1],[.2,.62],[.14,.7],[.01,.71]],9,seen(0xb3aa98).getHex(),18);furniture.push([x,z,x,z,.2,false])}
function bin(x,z){let g=gnd(x,z);block(store('trim',x,z),x,z,g-.05,1.05,.62,.62,1,.1,seen(0x2f7a4a),13,.3,false);block(store('trim',x,z),x,z,g+1,.08,.7,.7,1,.1,seen(0x24603a),13,.3,false);furniture.push([x,z,x,z,.4,false])}
function pillbox(x,z){let g=gnd(x,z),t=store('trim',x,z);block(t,x,z,g-.1,1.15,.8,.8,.7,.7,seen(0xb1a78f),20,.3,false);block(t,x,z,g+1.05,.12,.95,.95,.7,.7,seen(0xc9c0aa),13);furniture.push([x,z,x,z,.55,false])}
function plate(x,z,r,c,rim){let g=gnd(x,z),nx=-sin(r),nz=-cos(r),t=store('trim',x,z);block(t,x,z,g-.1,2.75,.06,.06,1,0,seen(0x8d9396),13,.3,false);level(g);for(let [w,o,k] of [[.32,.04,rim],[.25,.05,c]])for(let e of [1,-1])face('trim',Array.from({length:14},(_,i)=>{let a=i*2*PI/14;return [x+w*cos(a)*nz+nx*o*e,g+2.35+w*sin(a),z-w*cos(a)*nx+nz*o*e]}),[nx*e,0,nz*e],k,13);furniture.push([x,z,x,z,.06,false])}
for(let x of [7075.5,7089,7096.4,7103]){let q=spot(x,2.15);put(...q,1.2,tub)}
for(let x of [7072.5,7078.5,7081.5,7084.5]){let q=spot(x,2);put(...q,.5,(x,z)=>bollard(x,z))}
for(let x of [7297,7300,7303,7309,7314,7320,7324,7328.6,7340,7344]){let q=spot(x,6);put(...q,.5,stump)}
for(let [x,d] of [[7276.5,6.1],[7349.6,-6.2],[7196,-6.1]]){let q=spot(x,d);put(...q,1,bin)}
for(let [x,z] of [[7071.5,7055.5],[7090.8,7056.6],[7096.2,7062]])put(x,z,1,pillbox)
for(let [x,d,r] of [[7142,-6,0],[7205,-6,0],[7300,-6,0],[7174,6,1],[7336,5.9,1]]){let q=spot(x,d);put(...q,1,(X,Z)=>plate(X,Z,heading(x)+(r?PI:0),d>0?0x2a5fae:0xe9e7e2,0xb93a2e))}
// the white wall round the cottage's garden, from corner to corner of the two houses, with a gate to the lane
const WALLS=[[[7055.6,7079.9],[7055.2,7077.2],[7048,7075.6],[7041.4,7073.4],[7038,7077],[7036.8,7081.1]],[[7056.1,7086.1],[7057.5,7090.6],[7055.8,7095.4]]]
const GATE=[7056.5,7087.5]
for(let w of WALLS)for(let i=1;i<w.length;i++){let [a,b]=w[i-1],[u,v]=w[i],n=max(1,Math.ceil(hypot(u-a,v-b)/2.4));for(let k=0;k<n;k++){let x=a+(u-a)*k/n,z=b+(v-b)*k/n,X=a+(u-a)*(k+1)/n,Z=b+(v-b)*(k+1)/n;PIECES.push([(x+X)/2,(z+Z)/2,2,()=>{
 let l=hypot(X-x,Z-z),nx=-(Z-z)/l,nz=(X-x)/l,mx=(x+X)/2,mz=(z+Z)/2,lo=min(gnd(x,z),gnd(X,Z)),hi=max(gnd(x,z),gnd(X,Z)),t=store('trim',mx,mz),gate=hypot(mx-GATE[0],mz-GATE[1])<1.4,c=gate?0x5a4634:0xf0eee7
 block(t,mx,mz,lo-.4,hi-lo+.4+(gate?1.75:1.85),l+(gate?-.1:.03),gate?.08:.26,nx,nz,seen(c),gate?21:8,.3,false);if(!gate)block(t,mx,mz,hi+1.85,.09,l+.05,.36,nx,nz,seen(0xe4e1d8),13);furniture.push([x,z,X,Z,.15,false])}])}}

// Trees: x, z, height, width, kind. -1 is a broad street tree that city/trees.js leaves as it is, 0 what grows round about
const TREES=[[7055,7055,12.5,14],[7078,7063.3,12,12.5],[7067.5,7050.5,9,8],[7079,7042.5,9.5,10],[7098.5,7056.5,10,10],[7071,7041.4,6,5],[7310,6.1,5.8,3.4],[7327.6,6.1,6.6,3.9],[7337,6.1,6.2,3.6],[7347.5,6,6.6,3.8],[7042.5,7078,4.4,4.2],[7049.5,7078.2,4,4],[7059.8,7093,0,0]].filter(t=>t[2]).map(([x,z,h,w])=>[...(z<20?spot(x,z):[x,z]),-1,h,w])

// ---------------------------------------------------------------- paint and parked cars
const MARKS=[],CARS=[]
{let line=(x,d,l,w,c=0,turn=0)=>MARKS.push([...spot(x,d),heading(x)+turn,l,w,c]),across=PI/2
 for(let x=7137;x<7342;x+=9)if(abs(x-7251)>5&&abs(x-7285)>11)line(x,0,3,.12)
 // parking bays, x from and to, and which side; then the cars in most of them
 for(let [a,b,k] of [[7134,7152,-1],[7154.6,7194.6,-1],[7203,7245.6,-1],[7256.4,7269,-1],[7297,7343,-1],[7205,7246,1],[7256.4,7269,1]]){let n=Math.floor((b-a)/5.7),L=(b-a)/n
  for(let i=0;i<=n;i++)line(a+i*L,k*4.4,1.9,.1,0,across)
  for(let i=0;i<n;i++)if((i*5+round(a))%6){let x=a+(i+.5)*L;CARS.push([...spot(x,k*4.35),heading(x)+(k>0?PI:0)])}}
 for(let d=-4.9;d<5;d+=1)line(7251,d,2.8,.55) // the crossing in front of number 20
 // a loading bay in yellow at the corner of Cavendish Connect
 for(let d of [3.5,5.2])line(7300,d,8,.12,1);for(let i=0;i<=4;i++)line(7296+i*2,4.35,1.7,.12,1,across)
 // the way into the parking of the mall and that of number 8 are kept clear
 let box=(a,b,d0,d1)=>{let A=spot(a,d0),B=spot(b,d1),C=spot(a,d1),D=spot(b,d0);for(let [p,q] of [[A,B],[C,D],[A,D],[C,B],[A,C],[D,B]])MARKS.push([(p[0]+q[0])/2,(p[1]+q[1])/2,Math.atan2(q[0]-p[0],q[1]-p[1]),hypot(q[0]-p[0],q[1]-p[1]),.13,1])}
 box(7194.6,7201.6,.4,5);box(7352,7359.4,-5,-.3)
 // two lanes towards Main Road
 line(7362,0,33,.12);for(let x=7347;x<7377;x+=5.4)if(x<7351||x>7360)line(x,-2.7,2.4,.12)
 for(let [x,d,s] of [[7349,-3.9,-1],[7349,-1.4,1],[7369,-3.9,-1],[7369,-1.4,1]]){line(x,d,2.4,.16);line(x+1.2,d+s*.35,.8,.16,0,across);line(x+1.05,d+s*.7,.5,.14,0,s*.7+across);line(x+1.4,d+s*.7,.5,.14,0,-s*.7+across)}
 // the slanted bays on the island
 for(let i=0;i<=8;i++){let x=7064.2+i*2.75,z=7064.6-i*.27;MARKS.push([x,z,-.42,5,.1,0]);if(i<8&&i!==3&&i!==6)CARS.push([x+1.4,z-.1,-.42])}}

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
const near=(x,z)=>{if(x<7050||x>7394||z<7000||z>7100)return null;let [X,d]=along(x,z);return [X,d]}
// places without garden walls: the road and its fronts, the corner of Cavendish Street, the verandas and the island
const OPEN=[[[7126,7048],[7396,7020],[7396,7056],[7285,7064],[7126,7082]],[[7078,7018],[7100,7000],[7160,7040],[7160,7062],[7122,7066]],[[7056,7066],[7122,7060],[7122,7092],[7092,7106],[7062,7090]],[[7036,7062],[7080,7026],[7112,7062],[7060,7070]],[[7030,7070],[7058,7070],[7064,7106],[7038,7108],[7030,7084]],[[7146,6980],[7200,6966],[7256,7018],[7282,7012],[7282,7050],[7146,7060]]]
function dress(rows){
 let find=(x,z)=>rows.findIndex(b=>!b.draw&&b[5]!=='roof'&&inside(x,z,b[2])),wear=(b,f)=>{
  let {more,plan,outline,joined,rides,keep,fresh,foot,...front}=f,q=[...b];q.length=6;q[2]=outline||straight(b[2][0].join()===b[2].at(-1).join()?b[2].slice(0,-1):b[2]);q[1]=round(size(q[2]));q[0]=f.floors;q[3]=''
  q.front={...front,...(foot?{foot}:{})};if(more)q.front.porch=(e,m)=>{if(e.joined&&!joined||e.l<1.1)return;more(kit(e,m,WAY))}
  q.wall=q.paint=f.wall;if(plan!==undefined)q.plan=plan;if(f.roof!==undefined)q.roof=f.roof;return q}
 // number 8 is the back of the building whose front on Main Road is in city/claremont-main.js: that keeps the ten metres along Main Road
 let cut=(x,z)=>x-7372.4-(z-7020)*.11,some=false
 for(let q of [[7355,7012],[7355,7026]]){let b=rows[find(...q)];if(b&&/Claremont Central/.test(b[3])){some=true;b[2]=slice(b[2],cut);b[1]=round(size(b[2]))}}
 if(some)rows.push(wear([8,1,EIGHT,'',999,'yes'],{...late,floors:9,high:3.1,wall:0xe4e5e4,trim:0x3a3d40,top:.6,plan:0x3f4245,more:cage,joined:true,foot:foot(7348,7365)}))
 for(let [x,z,f] of ROWS){let i=find(x,z);if(f.fresh){let o=rows[find(...f.rides)];if(o){let q=wear([2,1,f.outline,'',999,'yes'],f);q.podium=o;rows.push(q)}continue}if(i<0)continue
  if(f.keep){let b=rows[i],was=b.front?.porch;if(b.front)b.front.porch=(e,m)=>e.nz<-.5&&(e.l>30||e.x<7300)?!e.joined&&f.more(kit(e,m,WAY)):was?.(e,m);continue}
  let q=wear(rows[i],f);rows[i]=q
  if(f.rides){let o=rows[find(...f.rides)];if(o)q.podium=o}
  if(f.more===ribbons)STEPS.forEach((s,n)=>{let p=n<3?ring(s,s+2.4):ring(s,9.6);rows.push(wear([3,1,p,'',999,'yes'],{...late,floors:3+n,high:3.5,wall:0xd9dad8,trim:0xcfd0ce,top:.3,plan:0xa9aaa4,more:k=>{if(k.e.nx<-.5&&k.e.nz<-.5||k.e.nx>.5&&k.e.nz<-.5)terrace(k)},foot:NORTH}))})}}
// the strip between two of the outlines that inset() gives
function ring(a,b){let O=inset(a),I=inset(b),u=[.687,.727],v=[-.723,.691],A=[7108.6,7010],B=[7130.4,6989.4],D=(q,n,o)=>(q[0]-o[0])*n[0]+(q[1]-o[1])*n[1]
 let on=(p,s)=>{let L=p.filter(q=>abs(D(q,u,A)-s)<.05).sort((m,n)=>m[0]-n[0]),R=p.filter(q=>abs(D(q,v,B)-s)<.05).sort((m,n)=>m[0]-n[0]);return [L[0],L.at(-1),R.at(-1)]}
 let [a0,a1,a2]=on(O,a),[b0,b1,b2]=on(I,b);return [a0,a1,a2,b2,b1,b0]}

CITY.local=CITY.local||[]
CITY.local.push((area,i,j,data)=>{
 if(area!=='claremont'&&area!=='south'||i!==14||j!==14||data.vineyardRoad)return
 data.vineyardRoad=true
 reshape(data);stops();dress(data.B)
 let open=(x,z)=>OPEN.some(p=>inside(x,z,p))
 if(data.walls)data.walls=data.walls.filter(w=>!open(w[0],w[1]))
 if(data.trees)data.trees=data.trees.filter(([x,z])=>{let q=near(x,z);return !open(x,z)||q&&q[0]<7152&&q[1]>5&&q[0]>7128}) // the fig trees at the corner of the mall stay
 let road=(x,z)=>{let q=near(x,z);return q&&q[0]>7128.5&&q[0]<7379&&abs(q[1])<6.2||inside(x,z,SLOT)}
 for(let kind of ['cars','marks'])if(data[kind])data[kind]=data[kind].filter(r=>!road(r[0],r[1])||kind==='marks'&&r[0]<7134.5)
 if(area!=='claremont')return // of the two scenes that share this square, only one brings the small things
 for(let [kind,list] of [['trees',TREES],['marks',MARKS],['cars',CARS],['local',PIECES]])(data[kind]??=[]).push(...list)})

// the one-way part, as narrow as it is, a metre further from the houses: drivers and the pavements go by this
for(let a of CITY.areas)if(a.name==='south')for(let r of a.R)if(r[0]==='Vineyard Road'&&r[2].at(-1)[0]<7040){r[1]=5;r[2]=r[2].map(([x,z])=>x>7060&&x<7110?[x,round((z-1.05)*10)/10]:[x,z])}
let named=ROWS.flatMap(([,,f])=>f.shops||[])
CITY.shopNames=[...new Set([...(CITY.shopNames||[]),...named])]
Object.assign(CITY.signColours??={},{'The Paint Counter':['#1f2023','#dfe6ea'],'Waltons':['#e9e7e2','#c22f2b'],'Boutique':['#c98f86','#ffffff'],'Copy Express':['#e9e7e2','#c22f2b'],'Dispensary':['#e9ece6','#2f7a4a'],'Queen of Steel':['#1f2023','#d9b45a'],'Barber':['#2a4f9a','#ffffff'],'The Crazy Store':['#2a5fae','#f0c22e'],'Dressmaker':['#d9cfb8','#3d4145'],'Entrance 20':['#8b8478','#ffffff']})
}
