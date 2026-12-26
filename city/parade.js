// Round Cape Town Station: the Grand Parade with its market and the statue of Edward VII, the Golden Arrow bus station and the
// car park beside it, the sheds on the north side of the tracks, and the paving of the station forecourt. Laid out like
// city/station.js, on the same grid and with the same parts: places are [u, v], u along the tracks and v away from the Parade.
(()=>{
const K=CITY.gridKit,{E,F,edges,plain,glass,windows,SHOP,lid,rim,slab,ribs,sign,drum,gable}=K
const {walls,g,part,stalls,sheet,screen,taper,stop,bar,goods}=CITY.station,R=(...q)=>K.box4(g,...q)
const hash=(x,z=0)=>{let s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)}
// a bench on two or more legs that stand on something y0 high
function bench(u0,u1,v0,v1,y,y0=0,col=0x8a7355){
 slab(g,u0,u1,v0,v1,y,.08,col,13);let n=Math.max(1,Math.round((u1-u0-.7)/2.5)),m=.05
 for(let i=0;i<=n;i++){let u=u0+.35+(u1-u0-.7)*i/n;slab(g,u-m,u+m,v0+.04,v1-.04,y0-.05,y-y0+.05,0x4a4f50,13)}}
const CREAM=0xeae5cf,GRANITE=0x9d9a93,PALE=0xd8d5cc,STEEL=0x767b7d

// ---------------------------------------------------------------- the bus station
part(R(29.4,125,-179,-139.5),5.8,CREAM,()=>{
 let roof=[[29.4,-165],[53,-165],[53,-179],[125,-179],[125,-139.5],[29.4,-139.5]],p=K.shapeOf(g,roof);lid(p,5.6,CREAM,21);lid(p,5.15,0xc9c5b4,13,'shell',true);walls(p,5.1,5.75,plain(0xd9d3ba,13))
 for(let v of [-150.6,-161.8])for(let u=30;u<124;u+=11.9)slab(g,u,u+11.5,v-.3,v+.3,5.6,.3,0xd6d0b8,13,'shell')
 for(let u=33;u<125;u+=11)for(let v of [-142,-152.5,-163,-176])if(u>53||v>-165){slab(g,u-.18,u+.18,v-.18,v+.18,-.1,5.25,0x3f6f58,13,'shell');stop(u,v,.25)}
 for(let v of [-147.3,-157.8,-170])for(let u=v<-165?56:33;u<118;u+=22){slab(g,u,u+18,v-1.3,v+1.3,0,.18,0xb4aa9b,13);for(let k=1;k<17;k+=4.2)bench(u+k,u+k+3,v-.25,v+.25,.6,.18);slab(g,u+8.9,u+9.1,v-1.2,v+1.2,3.2,.7,0x1f5a44,13);for(let s of [-.9,.9])slab(g,u+8.97,u+9.03,v+s-.03,v+s+.03,3.85,1.35,0x3f6f58,13)}
 let q=R(72,96,-155.4,-149.4);walls(q,-.2,3.4,SHOP(0xdad5c2,3.4));lid(q,3.4,0xb9b5a4);bar([75,-152.4],[93,-152.4],2.9,-1,3)
 sign(g,29.2,-152,5.42,12,.62,[-1,0],'GOLDEN ARROW BUS STATION','#f4e9b0','#1f5a44');sign(g,77,-139.3,5.42,18,.62,[0,1],'GOLDEN ARROW BUS STATION','#f4e9b0','#1f5a44')})
// a bus standing with its long side along u, or across it
function coach(u,v,across,col,stripe){let L=6,W=1.25,B=(l0,l1,w0,w1,y,h,c,type=13,kind='trim')=>across?slab(g,u+w0,u+w1,v+l0,v+l1,y,h,c,type,kind):slab(g,u+l0,u+l1,v+w0,v+w1,y,h,c,type,kind)
 B(-L,L,-W,W,.35,2.65,col,13,'shell');B(-L+.15,L-.15,-W+.1,W-.1,3,.12,0xdedbd0);B(-L-.02,L+.02,-W-.02,W+.02,.95,.22,stripe)
 for(let s of [-1,1]){let a=[-L+.5,s*(W+.03)],b=[L-.5,s*(W+.03)],P=([l,w])=>across?[u+w,v+l]:[u+l,v+w];screen(P(a),P(b),1.45,2.55,glass(0x20282c,0x33393c,{w:1.5,m:.05,l:.03,fh:1.1}),'trim');for(let l of [-3.9,3.4])B(l-.48,l+.48,s*W-.12,s*W+.12,.02,.94,0x1b1c1d)}
 for(let s of [-1,1]){let P=(l,w)=>across?[u+w,v+l]:[u+l,v+w];screen(P(s*(L+.03),-W+.12),P(s*(L+.03),W-.12),1.2,2.8,glass(0x20282c,0x33393c,{w:2.3,m:.04,l:.03,fh:1.6}),'trim')}
 let P=(l,w)=>across?[u+w,v+l]:[u+l,v+w];bar(P(-L+1.2,0),P(L-1.2,0),1.25,-1,3)}
const GOLD=[[0xece7d3,0x1f6a4c],[0xf0efe9,0xd9a62b],[0x2f64a8,0xe8e4d6]]
for(let i=0;i<8;i++)part(R(130,143.4,-143.6-i*3.35,-140.8-i*3.35),3.1,CREAM,()=>coach(136.7,-142.2-i*3.35,false,...GOLD[i%5===3?1:0]))
for(let [u,v,k] of [[61,-183.6,0],[74.5,-182.4,2],[92,-182.4,2],[108.5,-182.6,0],[106.5,-190,2],[122.5,-190.4,1],[136,-190.4,0]])part(R(u-6.2,u+6.2,v-1.4,v+1.4),3.1,CREAM,()=>coach(u,v,false,...GOLD[k]))
part(R(22,112,-199,-193.4),3,CREAM,()=>{for(let u=22;u<110;u+=15.2){slab(g,u,u+13.4,-198.4,-194.4,2.75,.18,CREAM,13,'shell');slab(g,u+.2,u+13.2,-198.2,-198.1,.5,1.7,0x9fb3b8,13);for(let k of [.5,6.7,12.9]){slab(g,u+k-.06,u+k+.06,-198.1,-197.95,0,2.75,0x3f6f58,13);stop(u+k,-198,.08)}bench(u+1,u+12,-197.4,-197,.45);bar([u+.2,-198.1],[u+13.2,-198.1],.06,-1,3)}})
// the car park over the shops: open storeys behind low walls, with a concrete frame on the roof
part(R(-37,27,-173.5,-134),20,0xb9b4a8,p=>{let H=17.6;walls(p,-1,4.8,SHOP(0xb4aea1,4.8));for(let k=0;k<4;k++){let y=4.8+k*3.2;walls(K.inset(p,.8),y,y+3.2,plain(0x24282b));walls(p,y,y+1.25,plain(0xc1bcb0));lid(p,y+1.25,0xa8a49a);lid(p,y,0x8d8a83,13,'shell',true)}lid(p,H,0x8d8a83,13,'shell',true);walls(p,H,H+.9,plain(0xc1bcb0));lid(p,H,0x8d8a83);for(let e of edges(p))for(let s=1;s<e.l;s+=7.7){let x=e.a[0]+e.t[0]*s,z=e.a[1]+e.t[1]*s;block(store('shell',x,z),x,z,4.8,H-4.8,.8,.5,...e.n,C3(0xb5b0a4),8,.3,false)}
 for(let u=-36;u<=26.5;u+=5.2)slab(g,u-.18,u+.18,-172.5,-150,H+2.9,.4,PALE,8,'shell');for(let v=-172;v<=-149.5;v+=5.5)slab(g,-36.5,26.5,v-.18,v+.18,H+2.6,.32,PALE,8,'shell');for(let u=-36;u<=26.5;u+=10.4)for(let v of [-172,-155.5,-150])slab(g,u-.2,u+.2,v-.2,v+.2,H,2.7,PALE,8,'shell')},{open:false})

// ---------------------------------------------------------------- the Grand Parade
const TENTS=[0x2b4f93,0x31455f,0xe7e5de,0x2f6b52,0xb9402f,0x3c6fae]
for(let [u,v,w,d,c] of [[9.5,-211.5,5,4,2],[17,-214,6,7,0],[33.5,-216,6,6,1],[42.5,-218,8,7,0],[55,-219,9,6,0],[12.5,-230,4.6,8,4],[31.5,-227,6,4.6,2],[67.5,-219.5,5,4.5,2],[33,-236,10,7,1],[43.5,-229.5,4,4,3],[17,-248,7,12,0],[44,-247,11,8,1],[27,-255,5,9,2],[55.5,-237,5,4,1],[68,-232,7,6,2],[6,-262,5,8,3],[16,-268,8,6,0],[30,-271,6,6,2],[8,-281,6,6,4],[21,-283,8,6,1],[40,-266,7,5,5],[3,-246,4,7,1],[34,-287,6,5,2]])stalls(u-w/2,u+w/2,v-d/2,v+d/2,{y:0,col:TENTS[c]})
const KING=[75.6,-283.5]
part(R(KING[0]-6,KING[0]+6,KING[1]-6,KING[1]+6),9.6,GRANITE,()=>{ // Edward VII in his robes, white marble on a stepped plinth
 let [u,v]=KING,S=(r,q,y,h,c=GRANITE,type=8)=>slab(g,u-r,u+r,v-q,v+q,y,h,c,type,'shell'),M=0xd6d1c4
 S(5.6,5.6,-.3,.48);S(4.6,4.6,.18,.18);S(3.7,3.7,.36,.18);S(1.9,1.9,.54,.8);taper(u,v,1.34,4.6,[1.45,1.45],[1.25,1.25],0xa9a59c);S(1.6,1.6,4.6,.35);S(1.15,1.15,4.95,.25,M);bar([u,v],[u,v],2,-1,6)
 for(let k of [-1,1])sheet('trim',[[u+k*1.42,v-.8,2.4],[u+k*1.42,v+.8,2.4],[u+k*1.36,v+.8,3.6],[u+k*1.36,v-.8,3.6]],[k,0,0],0x5d564a,13)
 // robe, body, arms, sceptre and head
 let t=(a,b,y0,y1,p,q)=>taper(u+a,v+b,y0,y1,p,q,M);t(0,.12,5.2,6.9,[.62,.7],[.4,.36]);t(0,.55,5.2,7.6,[.5,.45],[.36,.12]);t(0,0,6.9,7.95,[.4,.32],[.5,.3]);t(0,0,7.95,8.15,[.46,.28],[.16,.15])
 for(let k of [-1,1]){t(k*.56,-.04,6.95,7.95,[.12,.15],[.14,.16]);t(k*.5,-.32,6.85,7.05,[.11,.3],[.11,.3])}
 drum(g,u,v,.15,8.1,8.25,plain(M,13),{n:8,roof:M});drum(g,u,v-.02,.2,8.22,8.5,plain(M,13),{n:10,roof:M,rise:.18});slab(g,u+.52,u+.58,v-.66,v-.6,5.3,2.3,M,13)})
for(let [u,v] of [[108,-222],[89,-298],[158,-292],[160,-226],[52,-262]])part(R(u-1.5,u+1.5,v-1.5,v+1.5),20,STEEL,()=>{ // tall masts with a ring of lamps
 slab(g,u-.6,u+.6,v-.6,v+.6,-.2,.7,GRANITE,8);drum(g,u,v,.2,.4,19,plain(0x8f9698,13),{n:8});stop(u,v,.65);for(let i=0;i<6;i++){let a=i*Math.PI/3,c=1.1*Math.cos(a),s=1.1*Math.sin(a);slab(g,u+c-.3,u+c+.3,v+s-.3,v+s+.3,18.6,.3,0x3b4145,13,'shell')}slab(g,u-1.1,u+1.1,v-.05,v+.05,18.9,.1,STEEL,13);slab(g,u-.05,u+.05,v-1.1,v+1.1,18.9,.1,STEEL,13)})
// the row of small shops on its west side, under dark green roofs
for(let [u0,u1,v0,v1] of [[-20.5,-9,-232,-215],[-21,-9,-264,-237],[-22,-10,-286,-268]])part(R(u0,u1,v0,v1),4.6,0x35513f,()=>{let p=R(u0,u1,v0,v1);walls(p,-.3,3.5,SHOP(0xcfc7b2,3.5));let P=(u,v,y)=>{let [x,z]=g.at(u,v);return [x,y,z]},m=(u0+u1)/2,s=store('shell',...g.at(m,(v0+v1)/2))
 for(let u of [u0-.9,u1+1.6])roofSlope(s,[P(u,v0-.5,3.2),P(u,v1+.5,3.2),P(m,v1+.5,5),P(m,v0-.5,5)],C3(0x3c5a48),21,.3,.12);for(let [v,k] of [[v0,-1],[v1,1]])sheet('shell',[[u0,v,3.4],[u1,v,3.4],[m,v,4.9]],[0,k,0],0xcfc7b2,8)},{open:false})
part(R(-19,5,-206,-198),6.6,0xa9a9a5,()=>{let p=R(-19,5,-205,-199.4);walls(p,-.3,3.2,SHOP(0x9fa1a0,3.2));walls(p,3.2,6.2,windows(0xb4b5b2,{w:2.4,share:.7,sill:.9,head:2.4,fh:3}));lid(p,6.2,0x8f9290);rim(p,6.2,.4,0xc9c9c4);for(let u=-18;u<5;u+=4.4){drum(g,u,-206.4,.2,0,3.2,plain(PALE,13),{n:8});stop(u,-206.4,.25)}slab(g,-19,5,-206.8,-205,3.2,.3,PALE,13,'shell');sign(g,-7,-206.95,3.8,9,.8,[0,-1],'CHICKEN LICKEN','#ffffff','#b3231f');bar([-17,-202.2],[3,-202.2],2.8,-1,6)})

// ---------------------------------------------------------------- north of the tracks
part(R(-36,35,163.6,177),5.2,0xb7b6ae,()=>{slab(g,-36,35,163.6,177,4.6,.4,0xb7b6ae,21,'shell');lid(R(-36,35,163.6,177),4.58,0x8f8d86,13,'shell',true);for(let u of [-30,-4])slab(g,u,u+22,175.4,175.9,5,.18,0xd9d8d2,13);for(let u=-34;u<35;u+=8.5)for(let v of [165,175.6]){slab(g,u-.18,u+.18,v-.18,v+.18,-.1,4.8,0x4a7f6a,13,'shell');stop(u,v,.25)}for(let u=-30;u<30;u+=17)bench(u,u+9,169.8,170.4,.45)})
part(R(223.5,385.5,174.5,195.5),8,0x8d8478,p=>{ // the goods shed: a brick wall with wide doors on to the yard
 walls(p,-.5,1.2,plain(0x8b7a68));walls(p,1.2,6,plain(0xa98a70,20));gable(g,223.5,385.5,174.5,195.5,6,2.6,0x968d82,21,0xa98a70);slab(g,223.5,385.5,171,174.5,4.7,.2,0x8f9290,21,'shell')
 for(let i=0;i<18;i++){let u=228+i*9;for(let [v,k] of [[174.42,-1],[195.58,1]]){let [x,z]=g.at(u,v),n=[F[0]*k,F[1]*k];panel(store('trim',x,z),x,z,.05,4,4.4,...n,C3([0x5f7a86,0x6f5a48,0x8d8f8a][i%3]),NOWIN,[6,.3,0,0],4)}slab(g,u+4.4,u+4.6,171.2,174.5,4.3,.4,0x6d7173,13)}
 for(let u=236;u<380;u+=24)slab(g,u-1.6,u+1.6,184,186,8.4,.8,0x7f8486,21,'shell')},{open:false})
part(R(170,205,181,206),11,0xe2dcc9,p=>{walls(p,-1,3.7,glass(0x2f3a3f,0xcfc7b2,{w:2.6,m:.16,fh:3.7}));walls(p,3.7,10.4,windows(0xe2dcc9,{w:3,share:.62,fh:3.35}));lid(p,10.4,0xd9d6cb);rim(p,10.4,.6,0xeee9da);slab(g,182,190,188,196,10.4,2.4,0xd6d0bd,8,'shell')},{open:false})

// ---------------------------------------------------------------- the forecourt
part(R(-178,-95,-34,16),1,0xb9b4a8,()=>{
 let oval=K.round(g,-125,-13.5,1,28).map((q,i)=>{let a=i/28*2*Math.PI,c=Math.cos(a),s=Math.sin(a);return g.at(-125+20.5*Math.sign(c)*Math.abs(c)**.6,-13.5+8.6*Math.sign(s)*Math.abs(s)**.6)});lid(oval,.035,0xc9b299,10,'trim')
 slab(g,-145,-114,1.4,2.6,0,.46,0xeeece5,8,'shell');bar([-145,2],[-114,2],.6,-1,.5);for(let u=-144;u<-114;u+=5)bench(u,u+3,3.4,3.9,.4,0,0x8a5a38)
 slab(g,-141,-116,-28.3,-27.8,0,.5,0xe4e1d8,8,'shell');bar([-141,-28],[-116,-28],.25,-1,.5)
 for(let u=-168;u<-160;u+=3.2){slab(g,u-.05,u+.05,-11.05,-10.95,0,9.5,0xe4e6e6,13,'shell');stop(u,-11,.12)}
 for(let i=0;i<14;i++){let v=-32+i*3.4;slab(g,-177.2,-176.9,v-.15,v+.15,0,.85,0xb4b1a6,8);stop(-177,v,.16)}
 for(let [u,v] of [[-108,-24],[-152,-16],[-100,12],[-168,10]]){slab(g,u-1.1,u+1.1,v-1.1,v+1.1,0,.55,0xc9c5b8,8);stop(u,v,1.2,-1,1)}})
for(let [u,v,c] of [[-160,-28,0],[-155,-28,4],[-171,-22,5],[-171,-14,2]])stalls(u-1.7,u+1.7,v-1.4,v+1.4,{y:0,col:TENTS[c]})

// ---------------------------------------------------------------- ground, trees and cars, when a square loads
const slice=(p,fn)=>{let q=[],f=p.map(r=>fn(...r));p.forEach((r,i)=>{let k=(i+1)%p.length,a=f[i],b=f[k];if(a>=0)q.push(r);if(a*b<0){let t=a/(a-b);q.push([r[0]+t*(p[k][0]-r[0]),r[1]+t*(p[k][1]-r[1])])}});return q}
// Lays what lies in a rectangle on the grid with another surface. The numbers are those of the layers of data.ground.
function relay(data,[u0,u1,v0,v1],from,to){
 let add=[...(data.ground[to]?.[1]||[])],V=[...(data.ground[to]?.[0]||[])],sides=[(x,z)=>g.back(x,z)[0]-u0,(x,z)=>u1-g.back(x,z)[0],(x,z)=>g.back(x,z)[1]-v0,(x,z)=>v1-g.back(x,z)[1]]
 let lay=(v,index,p)=>{if(p.length<3)return;let k=v.length/2,mx=p.reduce((n,q)=>n+q[0],0)/p.length,mz=p.reduce((n,q)=>n+q[1],0)/p.length;for(let [x,z] of p){let l=Math.hypot(x-mx,z-mz)||1;v.push((x+(x-mx)/l*.02)*10,(z+(z-mz)/l*.02)*10)}for(let i=2;i<p.length;i++)index.push(k,k+i-1,k+i)} // a hair larger than cut, or gaps show
 for(let L of from){let layer=data.ground[L];if(!layer?.[1].length)continue
  let v=[...layer[0]],index=layer[1],keep=[]
  for(let i=0;i<index.length;i+=3){let t=[0,1,2].map(n=>[v[2*index[i+n]]/10,v[2*index[i+n]+1]/10]),w=t.map(q=>g.back(...q))
   if(w.every(q=>q[0]<=u0)||w.every(q=>q[0]>=u1)||w.every(q=>q[1]<=v0)||w.every(q=>q[1]>=v1)){keep.push(index[i],index[i+1],index[i+2]);continue}
   for(let f of sides){lay(v,keep,slice(t,(x,z)=>-f(x,z)));t=slice(t,f);if(t.length<3)break}
   lay(V,add,t)}
  data.ground[L]=[v,keep]}
 data.ground[to]=[V,add]}
const TAR=0,BRICK=1,GREY=3,LOT=4
const LAY=[[[-180,232,-34,170],[2,5],GREY],[[-118,232,-90,-34],[2,5,8],GREY],[[-118,190,-101,-90],[2,5,8],BRICK],[[-42,232,-318,-192],[2],BRICK],[[-118,146,-192,-130],[8],LOT],[[27,126,-181,-138],[1,4,5],TAR],[[222,390,163,200],[3,4,8],LOT]]
const closed=CITY.station.PARTS.filter(o=>o.h>1.5).map(o=>{let b=o.p.map(q=>g.back(...q));return [Math.min(...b.map(q=>q[0])),Math.max(...b.map(q=>q[0])),Math.min(...b.map(q=>q[1])),Math.max(...b.map(q=>q[1]))]})
CITY.station.open=(data,own)=>{
 for(let l of LAY)relay(data,...l)
 let under=(x,z,m=0)=>{let [u,v]=g.back(x,z);return closed.some(([a,b,c,d])=>u>a-m&&u<b+m&&v>c-m&&v<d+m)}
 if(data.lamps)data.lamps=data.lamps.filter(([x,z])=>!under(x,z,2.6))
 if(data.things)data.things=data.things.filter(([x,z])=>!under(x,z))
 if(data.trees)data.trees=data.trees.filter(([x,z])=>!under(x,z,1.2)).map(t=>{let [u,v]=g.back(t[0],t[1]);return u>-172&&u<112&&v>-117&&v<-108?[t[0],t[1],1,9+3*hash(u,v)]:t}) // palms down the middle of Strand Street
 let at=(u,v)=>g.at(u,v).map(q=>Math.round(q*10)/10),put=(kind,u,v,...more)=>{let q=at(u,v);if(own(q))(data[kind]??=[]).push([...q,...more])},along=Math.atan2(...E)
 // cars on the Parade, in rows across it
 for(let [u,v0,v1] of [[119,-250,-212],[138,-262,-212],[147,-262,-212],[119,-305,-270],[138,-305,-272],[147,-305,-272],[172,-300,-226],[181,-300,-226],[100,-305,-280]])for(let v=v0;v<=v1;v+=2.7){put('cars',u,v,along+(hash(u,v)<.3?Math.PI:0));put('marks',u,v+1.35,along,4.6,.1,0)}
 for(let u=226;u<384;u+=2.8){put('cars',u,206,Math.atan2(...F));put('marks',u+1.4,206,Math.atan2(...F),4.8,.1,0)}
 for(let [u,v] of [[-172,-24],[-172,4],[-150,-20],[-128,6],[-100,-14],[-110,-30],[-168,30],[60,-208],[90,-208],[-4,-222],[-4,-250],[60,-306],[110,-308],[88,-262],[62,-272]])put('lamps',u,v,along)
 for(let v=-300;v<-212;v+=11.5)put('trees',-29,v,0,7.5+2*hash(v),6)}
})()
