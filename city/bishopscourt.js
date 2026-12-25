'use strict'
// Edinburgh Drive through Bishopscourt, Rhodes Avenue and the two ways in to Kirstenbosch, by hand: the trees and hedges down
// the middle of the road, the footbridge with its round ramp, the green walls of Rhodes Avenue, the lawns and signs at the gates.
// Where things stand and how wide they are was read by eye off aerial pictures, what they look like off Street View; heights
// are estimates. Streets, kerbs, lawns, lines and garden walls come from tools/city.py. Loaded after city/kirstenbosch-garden.js.
;(()=>{
const {grid,at3,ahead,face,box_,turned,bar,words,level}=CITY.mason,up=[0,1,0]
const STONE=0x9a9284,CONCRETE=0xb9b5aa,EDGE=0xdedcd3,TAR=0x5d5d5f,RAILS=0x9fb4bd,STEEL=0xa9b0b2,BROWN=0x5b4030
const PIECES=[],add=(x,z,r,fn)=>PIECES.push([x,z,r,()=>{level(0);fn()}])
const mix=(a,b,t)=>a+(b-a)*t
// a line by its length: how long it is, and the place and the way it runs after s metres
function measured(p){let at=[0];for(let i=1;i<p.length;i++)at.push(at[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
 return {long:at.at(-1),at:s=>{let i=1;while(i<at.length-1&&at[i]<s)i++;let [a,b]=[p[i-1],p[i]],l=at[i]-at[i-1],t=(s-at[i-1])/l;return [mix(a[0],b[0],t),mix(a[1],b[1],t),(b[0]-a[0])/l,(b[1]-a[1])/l]},
  near:(x,z)=>{let best=[1e9,0];for(let i=1;i<p.length;i++){let [a,b]=[p[i-1],p[i]],l=at[i]-at[i-1],u=(b[0]-a[0])/l,v=(b[1]-a[1])/l,t=clamp((x-a[0])*u+(z-a[1])*v,0,l),d=hypot(a[0]+u*t-x,a[1]+v*t-z);if(d<best[0])best=[d,at[i-1]+t]}return best}}}

// ---------------------------------------------------------------- the grass strip between the two halves of Edinburgh Drive
const STRIP=measured([[6248.6,7310.6],[6243,7319],[6237.3,7332.7],[6235.2,7340.4],[6232.9,7353.6],[6232.4,7370.2],[6233.1,7380.2],[6234.4,7390.8],[6237.2,7404.5],[6263.2,7509.7],[6267.4,7530.9],[6270,7552.3],[6270.4,7567.8],[6268.2,7584.4],
 [6263.5,7602.8],[6258.7,7615.7],[6250.2,7633.1],[6245.4,7640.9],[6225.7,7667.4],[6190.3,7707.6],[6180.7,7719.2],[6172.3,7730.8],[6162.7,7745.6],[6155.9,7760],[6151.4,7776.6],[6149.1,7796.3],[6149.7,7810.2],[6151,7820.8],[6155,7835.5],[6173.9,7879.7],
 [6257.6,8068.2],[6318.6,8207.2],[6407.1,8402.4],[6411.3,8410.1],[6420.2,8424],[6431.1,8438.3],[6459.9,8469.8],[6479.3,8492.2],[6498.7,8520.5],[6508.2,8542],[6512.8,8554.5],[6514.8,8561.6],[6519.3,8584.8],[6520.9,8609.1],[6519.1,8632.3],[6513.5,8658.8],[6504,8684.3],[6490.1,8708.4],[6475.6,8727.5],[6446.4,8759.5],[6294.6,8916.6]])
// every tree on it: its place, height and width
const TREES=[
 [6235.8,7338.1,9.2,9],[6233,7352.8,6.5,5],[6233.7,7384.9,15.2,16],[6236.6,7401.5,16.1,17],[6245.7,7438.7,13.3,14],[6250.6,7458.7,9.5,10],
 [6254.2,7473.4,15.2,16],[6261.8,7504.1,13.8,14.5],[6264,7513.6,5.5,4],[6266,7523.6,9.5,10],[6267.6,7532.5,5.5,4],[6268.8,7542.1,9.5,10],
 [6270.2,7560,15.2,16],[6268.9,7579.1,16,16],[6265.2,7596.1,14,14],[6258.9,7615,17.1,18],[6250.3,7632.9,10.4,11],[6245.2,7641.2,11,11],
 [6236.7,7652.5,15,13],[6228.4,7663.8,15,12],[6220.8,7673,12,11],[6212.8,7682,11,11],[6206.7,7689,10,9],[6199.7,7696.9,10,10],[6194.7,7702.6,9.2,8],
 [6188.2,7710.1,11.4,12],[6149.5,7792.9,9.5,10],[6149.3,7801.1,9.5,10],[6149.7,7810,9.2,9],[6178.8,7890.8,10.4,11],[6186.3,7907.6,9.2,8.5],
 [6189.8,7915.6,5.5,4.5],[6193.9,7924.7,9.2,7.5],[6197.3,7932.3,6.5,6.5],[6200.5,7939.6,9.2,8],[6203.9,7947.3,9.2,9],[6208,7956.5,9.2,8.5],
 [6212,7965.5,9.2,8.5],[6216,7974.5,9.2,8],[6219.5,7982.3,9.2,8],[6222.6,7989.4,9.2,7.5],[6225.8,7996.6,9.2,7],[6228.9,8003.5,9.2,7.5],
 [6232,8010.6,9.2,8],[6235.4,8018.2,9.2,8],[6238.7,8025.7,9.2,8],[6242,8033.1,9.2,8],[6245.4,8040.6,9.2,8],[6248.3,8047.3,9.2,8.5],
 [6252.3,8056.3,9.2,7.5],[6260.5,8074.9,5.5,4],[6330,8232.4,14,12],[6333.9,8241,12.2,9],[6337.8,8249.6,12.2,9],[6342.1,8259,10,10],
 [6344.8,8264.9,10,9],[6348.4,8272.8,12,10],[6351.9,8280.6,5.5,4],[6355.6,8288.7,11,9],[6358.9,8296.1,12.2,9],[6362.8,8304.6,14.9,11],
 [6368,8316.1,17.6,13],[6376.1,8333.9,9.5,7],[6380,8342.6,17.6,13],[6383.7,8350.7,14.9,11],[6387.4,8358.9,8.1,6],[6401.3,8389.6,9.2,8],
 [6420.6,8424.5,17,13],[6427.5,8433.6,17,14],[6437.4,8445.2,15,13],[6450.3,8459.3,18,17],[6463.8,8474.3,18,18],[6472.6,8484.5,19,16],
 [6494.2,8513.9,8.1,6],[6513.6,8557.2,9.2,7],[6516.2,8646.2,9.2,7],[6510.4,8667.1,9.2,7],[6499.3,8692.4,6.5,6]]
const strip=(z,x)=>STRIP.near(x,z)[1]
// clipped bushes that fill the strip where the road becomes a freeway, and low plants by the traffic lights
function bushes(s0,s1,low){for(let s=s0;s<s1;s+=low?1.5:1.15)for(let e of [-1,1]){let [x,z,u,v]=STRIP.at(s+e*.3),q=hash(x*3,z),o=e*(low?.8:.95+.3*q);if(low&&q<.35)continue
 let w=low?.7+.5*q:2.3+.7*q,h=low?.5+.4*q:1.7+.7*hash(z,x);shape(shrub,new T.Color(low?0xa8a878:0x86a862).multiplyScalar(.62+.3*q),x-v*o,h*.46,z+u*o,w,h,w,0,q*6)}}
for(let [a,b,low] of [[[7748,6161],[7784,6150],1],[[8518,6497],[8551,6511.5]],[[8564,6515],[8590.5,6519.5]],[[8594.5,6520],[8662,6512]],[[8671,6509],[8734,6470]],[[8742,6463],[8756,6450]],[[8764,6442],[8777,6430]]])
 for(let s0=strip(...a),s1=strip(...b),n=Math.ceil((s1-s0)/22),i=0;i<n;i++){let p=mix(s0,s1,i/n),q=mix(s0,s1,(i+1)/n),[x,z]=STRIP.at((p+q)/2);add(x,z,14,()=>bushes(p,q,low))}
// a guard rail: a ribbed steel band on posts, brought down to the ground at both ends
function guardRail(s0,s1){let n=Math.round((s1-s0)/3.8),rib=[[.76,0],[.69,.07],[.62,0],[.55,.07],[.48,0]],P=Array.from({length:n+1},(_,i)=>{let [x,z,u,v]=STRIP.at(mix(s0,s1,i/n));return {x,z,u,v,g:gnd(x,z),k:i===0||i===n?-.62:0}})
 for(let i=0;i<n;i++){let a=P[i],b=P[i+1],at=(p,[y,o])=>[p.x-p.v*o,p.g+y+p.k,p.z+p.u*o];for(let k=1;k<rib.length;k++)face('rail',[at(a,rib[k-1]),at(b,rib[k-1]),at(b,rib[k]),at(a,rib[k])],[-a.v,0,a.u],STEEL,9)
  furniture.push([a.x,a.z,b.x,b.z,.1,false]);if(i)box_('trim',grid(a.x,a.z,a.u,a.v),0,-.09,a.g-.3,.12,1.02,.16,0x8d9496)}}
{let s0=strip(7814,6150),s1=strip(7882,6175),[x,z]=STRIP.at((s0+s1)/2);add(x,z,38,()=>guardRail(s0,s1))}

// ---------------------------------------------------------------- the footbridge from Upper Primrose Avenue to Primrose Avenue
// a concrete deck straight across both halves, then once round on a ramp that comes down to the grass
const RING=[6557.8,8588.7,14.1],FROM=1.85,TO=-3.255 // middle and radius, and from where to where it turns
const WAY=measured([[6489.6,8583.8],[6494.2,8585.1],[6553.9,8602.27],...Array.from({length:49},(_,i)=>{let t=mix(FROM,TO,(i+1)/49);return [RING[0]+RING[2]*cos(t),RING[1]+RING[2]*sin(t)]})])
let nodes=null
function deck(){ // the ground is only known once the page has loaded
 if(nodes)return nodes
 let L=WAY.long,n=Math.round(L/1.7),P=Array.from({length:n+1},(_,i)=>WAY.at(L*i/n)),top=gnd(6512,8590.2)+5.45,first=gnd(P[0][0],P[0][1])+.06,last=gnd(P[n][0],P[n][1])+.06
 // up a little from the bank, nearly level over the road, and evenly down from there
 let Y=P.map((_,i)=>{let s=L*i/n;return s<17?mix(first,top,s/17):s<44?mix(top,top-.5,(s-17)/27):mix(top-.5,last,(s-44)/(L-44))})
 for(let k=0;k<4;k++)Y=Y.map((y,i)=>i&&i<n?(Y[i-1]+2*y+Y[i+1])/4:y)
 return nodes=P.map(([x,z],i)=>{let a=P[Math.max(0,i-1)],b=P[Math.min(n,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);return {x,z,y:Y[i],u:(b[0]-a[0])/l,v:(b[1]-a[1])/l,free:Y[i]-gnd(x,z)}})}
const HALF=1.08,OUT=1.3
function footbridge(i0,i1){let N=deck()
 for(let i=i0;i<i1;i++){let n=N[i],m=N[i+1],off=(k,e,y)=>[k.x-k.v*e,k.y+y,k.z+k.u*e]
  face('trim',[off(n,-HALF,0),off(m,-HALF,0),off(m,HALF,0),off(n,HALF,0)],up,TAR,9)
  face('trim',[off(n,-HALF,-.42),off(m,-HALF,-.42),off(m,HALF,-.42),off(n,HALF,-.42)],[0,-1,0],CONCRETE)
  for(let e of [-1,1]){let foot=k=>k.free<1.4?-k.free-.3:-.42,out=[-n.v*e,0,n.u*e],in_=out.map(t=>-t) // where it is low its sides go down to the ground
   face('trim',[off(n,e*OUT,foot(n)),off(m,e*OUT,foot(m)),off(m,e*OUT,.24),off(n,e*OUT,.24)],out,EDGE)
   face('trim',[off(n,e*HALF,0),off(m,e*HALF,0),off(m,e*HALF,.24),off(n,e*HALF,.24)],in_,EDGE)
   face('trim',[off(n,e*HALF,.24),off(m,e*HALF,.24),off(m,e*OUT,.24),off(n,e*OUT,.24)],up,EDGE)
   if(n.free<.35||m.free<.35)continue
   let r=e*(HALF+.11);face('rail',[off(n,r,.24),off(m,r,.24),off(m,r,1.2),off(n,r,1.2)],out,RAILS,22);bar(off(n,r,1.22),off(m,r,1.22),.06,RAILS);bar(off(n,r,.2),off(n,r,1.22),.05,RAILS)
   if(n.free<2.4){let [a,,b]=off(n,r,0),[c,,d]=off(m,r,0);furniture.push([a,b,c,d,.12,false])}}}}
for(let n=Math.round(WAY.long/1.7),i=0;i<n;i+=10){let [x,z]=WAY.at((i+5)*WAY.long/n);add(x,z,11,()=>footbridge(i,Math.min(n,i+10)))}
const ringed=t=>[RING[0]+RING[2]*cos(t),RING[1]+RING[2]*sin(t)]
for(let [x,z] of [[6501.4,8587.2],[6519.7,8592.4],[6537.6,8597.6],...[1.45,.85,.25,-.35,-.95,-1.55,-2.1].map(ringed)])add(x,z,2,()=>{
 let g=gnd(x,z),N=deck(),y=N.reduce((b,n)=>hypot(n.x-x,n.z-z)<hypot(b.x-x,b.z-z)?n:b).y-.42;turned('trim',x,z,[[.34,g-.6],[.34,y-.9],[.85,y]],10,CONCRETE);furniture.push([x,z,x,z,.4,false])})

// ---------------------------------------------------------------- Rhodes Avenue: green on both sides, close to the tar
const LAWNS=[[[4612,7950],[4640,7914],[4722,7893],[4684,7966],[4660,8012],[4622,8008],[4606,7985]],[[4528,8332],[4548,8330],[4566,8408],[4540,8396]]] // nothing grows here
let green=null
function hedges(){if(green)return green
 let A=CITY.areas.find(a=>a.name==='kirstenbosch'),mine=A.R.filter(r=>r[0]==='Rhodes Avenue'&&r[2].length>9),other=[...A.R.filter(r=>r[0]!=='Rhodes Avenue'),...A.P].filter(r=>r[2].some(([x,z])=>x>4480&&x<5120&&z>7380&&z<8640)).map(r=>[measured(r[2]),r[1]])
 green=[];for(let [,w,p] of mine){let l=measured(p);for(let s=0;s<l.long;s+=2.2)for(let e of [-1,1]){let [x,z,u,v]=l.at(s);if(z<7505||z>8590)continue
  let q=hash(x*5+e,z),east=(-v*e)>0,far=east&&z>8285&&z<8425?8.6:east||z<8440?3:5.5;if(!east&&z>8440&&q<.5)continue // a wide verge in front of the hedge, and shrubs on open grass
  for(let row of [0,1]){let o=w/2+far+row*2.6+.8*hash(z,x+row),X=x-v*e*o,Z=z+u*e*o,k=hash(X,Z);if(row&&k<.35||LAWNS.some(a=>inside(X,Z,a))||other.some(([m,w])=>m.near(X,Z)[0]<w/2+3))continue
   green.push([X,Z,7,(row?3.2:2.1)+1.5*k,3.1+k])}}}
 return green}

// ---------------------------------------------------------------- Gate 1 and Gate 2
// a low edge of stone along the front of each lawn
const EDGES=[[[4687.1,7943.6],[4674.4,7972]],[[4668.6,7983.6],[4656.2,8010.4]]]
for(let [a,b] of EDGES)add((a[0]+b[0])/2,(a[1]+b[1])/2,18,()=>{let l=measured([a,b]),n=Math.ceil(l.long/2.4);for(let i=0;i<n;i++){let [x,z,u,v]=l.at((i+.5)*l.long/n),f=grid(x,z,u,v);box_('trim',f,0,0,gnd(x,z)-.35,l.long/n+.06,.72,.5,STONE,18)}})
// a sign on two posts; u, v runs along it from left to right, as one reads it
const sign=(x,z,u,v,text,w,h,y)=>add(x,z,3,()=>{let f=grid(x,z,u,v),g=gnd(x,z);level(g);for(let a of [-w/2+.12,w/2-.12]){box_('trim',f,a,.06,-.4,.1,y+h+.4,.1,0x3d3027);let [X,Z]=f.at(a,.06);furniture.push([X,Z,X,Z,.08,false])}
 box_('trim',f,0,0,y,w,h,.06,BROWN);words(text,f,0,y+h/2,w*.86,h*.62,'#f1ead8')})
sign(4677.6,7968.6,-.57,-.82,'Kirstenbosch',2.4,.62,1.05);sign(4555.3,8386.5,-.79,.62,'Kirstenbosch  Gate 2',1.9,.42,.8)
for(let [x,z,k] of [[4626.2,7941.5,.2],[4625,7934.5,.5]])add(x,z,4,()=>{CITY.flagAt(x,z,gnd(x,z),8.5,k);furniture.push([x,z,x,z,.12,false])})
// the raised crossing on the way in
add(4631,7929.6,6,()=>{for(let i=-3;i<=3;i++)paintLine(4630.9+i*.9,7929.6,0,1.2,.5,PAINT)})

const mine=(x,z,i,j)=>Math.floor(x/500)===i&&Math.floor(z/500)===j
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='kirstenbosch'||i<8||i>13||j<14||j>17)return
 if(i>11)data.trees=(data.trees||[]).filter(t=>{let [d,s]=STRIP.near(t[0],t[1]);return d>2.9||s<1||s>STRIP.long-140}) // the strip has its own
 if(i>12)data.trees=data.trees.filter(t=>{let [d]=WAY.near(t[0],t[1]);return d>1.6+(t[4]||5)*.45})
 data.trees??=[];for(let [x,z,h,w] of TREES)if(mine(x,z,i,j))data.trees.push([x,z,0,h,w])
 if(i<11)for(let t of hedges())if(mine(t[0],t[1],i,j)&&!data.B.some(b=>hypot(b[2][0][0]-t[0],b[2][0][1]-t[1])<60&&(inside(t[0],t[1],b[2])||b[2].some(([x,z])=>hypot(x-t[0],z-t[1])<3))))data.trees.push(t)
 for(let [x,z,r,fn] of PIECES)if(mine(x,z,i,j))(data.local??=[]).push([x,z,r,fn])})
atlasPins.push([6530,8595,'Edinburgh Drive footbridge'])
CITY.edinburghBridge=deck // for tools that check it
})()
