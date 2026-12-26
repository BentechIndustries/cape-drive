'use strict'
// Edinburgh Drive through Bishopscourt, Rhodes Avenue and the two ways in to Kirstenbosch, by hand: the trees and hedges down
// the middle of the road, the footbridge with its round ramp, the green walls of Rhodes Avenue, the lawns and signs at the gates.
// Where things stand and how wide they are was read by eye off aerial pictures, what they look like off Street View; heights
// are estimates. Streets, kerbs, lawns, lines and garden walls come from tools/city.py. Loaded after city/kirstenbosch-garden.js.
;(()=>{
const {grid,at3,ahead,aside,face,box_,bar,words,flag,level,look,mass,hip,opening}=CITY.mason,up=[0,1,0]
const STONE=0x9a9284,CONCRETE=0xb9b5aa,EDGE=0xdedcd3,TAR=0x5d5d5f,RAILS=0x62b3b4,STEEL=0xa9b0b2,BROWN=0x5b4030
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
for(let [a,b,low] of [[[7748,6161],[7784,6150],1]])
 for(let s0=strip(...a),s1=strip(...b),n=Math.ceil((s1-s0)/22),i=0;i<n;i++){let p=mix(s0,s1,i/n),q=mix(s0,s1,(i+1)/n),[x,z]=STRIP.at((p+q)/2);add(x,z,14,()=>bushes(p,q,low))}
// ---------------------------------------------------------------- along the two halves of the road
// a place on one of them, the one that goes south or the other: at which z, how many metres to the left of its middle as one
// drives (the kerbs are at 5 and -5), and then the way one drives there
const lines_=[],halves=south=>lines_[+south]??=CITY.areas.find(a=>a.name==='kirstenbosch').R.filter(r=>r[0]==='Edinburgh Drive'&&r[2][0][1]<r[2].at(-1)[1]===!!south).map(r=>r[2])
const xAt=(south,z)=>{for(let p of halves(south))for(let i=1;i<p.length;i++){let [a,b]=[p[i-1],p[i]];if((a[1]-z)*(b[1]-z)<=0&&a[1]!==b[1])return mix(a[0],b[0],(z-a[1])/(b[1]-a[1]))}return null}
function spot(south,z,o){let x=xAt(south,z);if(x===null)return null
 let a=xAt(south,z-3)??x,b=xAt(south,z+3)??x,k=(xAt(south,z-3)===null?0:3)+(xAt(south,z+3)===null?0:3),l=hypot(b-a,k)*(south?1:-1),u=(b-a)/l,v=k/l;return [x+v*o,z-u*o,u,v]}
// the same with the z of the place itself
const spotAt=(south,z,o)=>{let s=z,p=null;for(let i=0;i<4;i++){p=spot(south,s,o);if(!p)return null;s+=z-p[1]}return p}
const third=z=>z>7734&&z<7895?2.4*Math.min(1,(7895-z)/35):0 // how much further out the kerb is beside the third lane that goes north
const outer=(south,z)=>south?5:5+third(z)
// calls fn for stretches of a line along a half, 36 m at most, so that only what is near gets drawn
const along=(south,z0,z1,o,fn)=>{let n=Math.ceil((z1-z0)/34);for(let i=0;i<n;i++){let a=mix(z0,z1,i/n),b=mix(z0,z1,(i+1)/n);LATER.push(()=>{let p=spot(south,(a+b)/2,o);if(p)add(p[0],p[1],24,()=>fn(a,b,!i,i===n-1))})}}
const LATER=[] // the streets are only known when all files have been read
// a guard rail: a ribbed steel band on posts, brought down to the ground at both ends. o: as in spot, beside the kerb there
const RIB=[[.76,0],[.69,.07],[.62,0],[.55,.07],[.48,0]],TIMBER=0x6b5140
function guardRail(south,z0,z1,o,post=0x8d9496,first=true,last=true){let e=Math.sign(o),n=Math.max(2,Math.round((z1-z0)*1.12/3.8)),P=Array.from({length:n+1},(_,i)=>{let z=mix(z0,z1,i/n),[x,Z,u,v]=spot(south,z,o+(e>0&&!south?third(z):0));return {x,z:Z,u,v,g:gnd(x,Z),k:!i&&first||i===n&&last?-.62:0}})
 for(let i=0;i<n;i++){let a=P[i],b=P[i+1],at=(p,[y,q])=>[p.x-e*p.v*q,p.g+y+p.k,p.z+e*p.u*q];for(let k=1;k<RIB.length;k++)face('rail',[at(a,RIB[k-1]),at(b,RIB[k-1]),at(b,RIB[k]),at(a,RIB[k])],[-e*a.v,0,e*a.u],STEEL,9)
  furniture.push([a.x,a.z,b.x,b.z,.1,false]);if(i||!first)box_('trim',grid(a.x+e*a.v*.1,a.z-e*a.u*.1,a.u,a.v),0,0,a.g-.3,post===TIMBER?.16:.12,1.04,.16,post)}}
for(let [south,z0,z1,o,post] of [[1,7318,7398,-5.45],[0,7318,7398,-5.45],[0,7738,7791,5.7],[1,7812,7885,-5.5,TIMBER],[0,8500,8600,-5.5],[1,8500,8722,6],[1,8782,8898,5.8,TIMBER],[1,8978,9284,5.7],[0,8968,9284,5.7],[1,9230,9284,-5.7],[0,9230,9284,-5.7]])
 along(south,z0,z1,o,(a,b,first,last)=>guardRail(south,a,b,o,post,first,last))
// two white tubes on posts in front of a wall, which they reach at both ends
function tubes(south,z0,z1,o,back,first,last){let n=Math.round((z1-z0)*1.12/2.6),P=Array.from({length:n+1},(_,i)=>{let [x,z,u,v]=spot(south,mix(z0,z1,i/n),o);return [x,gnd(x,z),z,u,v]}),up_=(p,y)=>[p[0],p[1]+y,p[2]],WHITE=0xe6e4dc
 for(let i=0;i<=n;i++){let p=P[i];bar(up_(p,-.2),up_(p,1),.07,WHITE);if(i)for(let y of [.5,.97])bar(up_(P[i-1],y),up_(p,y),.06,WHITE);if(i)furniture.push([P[i-1][0],P[i-1][2],p[0],p[2],.06,false])}
 for(let [p,is] of [[P[0],first],[P[n],last]])if(is)for(let y of [.5,.97])bar(up_(p,y),[p[0]+p[4]*back,p[1]+y,p[2]-p[3]*back],.06,WHITE)}
for(let [z0,z1] of [[7943,7988],[7993,8030],[8338,8402]])along(1,z0,z1,7.15,(a,b,first,last)=>tubes(1,a,b,7.15,.6,first,last))
// posts in the grass: white ones round the park in the north, wooden ones by the lights
for(let [south,z0,z1,o,every,high,wide,colour] of [[0,7320,7372,7.8,2.6,.7,.16,0xe9e6dc],[1,7676,7716,7.9,1.7,.75,.17,0x6a5038]])along(south,z0,z1,o,(a,b)=>{let n=Math.round((b-a)*1.15/every);for(let i=0;i<n;i++){let [x,z,u,v]=spot(south,mix(a,b,(i+.5)/n),o);if(roadAt(x,z)[0]<.5)continue;box_('trim',grid(x,z,u,v),0,0,gnd(x,z)-.3,wide,high+.3,wide,colour);furniture.push([x,z,x,z,wide/2,false])}})
// what the strip looks like where it is no lawn: a low wall along the half that goes south and a planted bank behind it that
// falls to the other half, or a wall on both sides
const across=(z,o)=>{let a=spot(1,z,-o),w=z,b=null;for(let i=0;i<5;i++){b=spot(0,w,-o);if(!b)return null;w-=((b[0]-a[0])*a[2]+(b[1]-a[1])*a[3])*a[3]}return [a,b]}
function bank(z0,z1,h,both,wall,type,first,last){let n=Math.round((z1-z0)*1.12/2.6),X=Array.from({length:n+1},(_,i)=>across(mix(z0,z1,i/n),5.32)).filter(Boolean).map(([a,b])=>{let l=hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/l,v=(b[1]-a[1])/l;return {at:(t,y)=>{let x=a[0]+u*t,z=a[1]+v*t;return [x,gnd(x,z)+y,z]},l,u,v}})
 let side=(k,t0,t1,y,sign)=>{let [a,b]=[X[k-1],X[k]],P=(q,t,y)=>q.at(sign>0?t:q.l-t,y),out=[-a.u*sign,0,-a.v*sign]
  face('trim',[P(a,t0,-.3),P(b,t0,-.3),P(b,t0,y),P(a,t0,y)],out,wall,type);face('trim',[P(a,t0,y),P(b,t0,y),P(b,t1,y),P(a,t1,y)],up,wall,type)
  let [p,q]=[P(a,(t0+t1)/2,0),P(b,(t0+t1)/2,0)];furniture.push([p[0],p[2],q[0],q[2],.12,false])}
 for(let k=1;k<X.length;k++){let [a,b]=[X[k-1],X[k]];side(k,0,.24,h,1);if(both)side(k,0,.24,h,-1)
  let low=both?h-.07:.1,m=6;for(let i=0;i<m;i++){let T_=(q,i)=>q.at(mix(.24,q.l-(both?.24:0),i/m),mix(h-.07,low,i/m));face('trim',[T_(a,i),T_(b,i),T_(b,i+1),T_(a,i+1)],up,hash(i+k,z0)<.5?0x4f5a30:0x5a6338,18,[1,1,1,1])}}
 for(let [q,z,is,s] of [[X[0],z0,first,-1],[X.at(-1),z1,last,1]])if(is){let [,,u,v]=spot(1,z,0),e=both?h:.1;face('trim',[q.at(0,-.3),q.at(q.l,-.3),q.at(q.l,e),q.at(0,h)],[s*u,0,s*v],wall,type)}}
for(let [z0,z1,h,both,wall,type] of [[7815,7884,.4,1,STONE,18],[8432,8582,.62,0,0xaaa79d,8],[8602,8776,.62,0,0xaaa79d,8],[8790,8896,.5,0,0xaaa79d,8]])along(1,z0,z1,-7.5,(a,b,first,last)=>bank(a,b,h,both,wall,type,first,last))
// plants on the bank: bushes of many sizes, aloes and tufts of grass, denser and higher in the south
function plants(z0,z1,thick,high){for(let z=z0;z<z1;z+=1.05)for(let k=0;k<3;k++){let q=hash(z*3.1,k),s=hash(k*7,z);if(q>thick)continue;let ab=across(z,5.32);if(!ab)continue
  let [a,b]=ab,l=hypot(b[0]-a[0],b[1]-a[1]),t=.7+(l-1.5)*((k+.5*s+.2)/3),x=mix(a[0],b[0],t/l),Z=mix(a[1],b[1],t/l),y=.5*(1-t/l)
  if(TREES.some(r=>hypot(r[0]-x,r[1]-Z)<1.3))continue
  if(s<.16){let c=0x7f9168;for(let i=0;i<9;i++){let r=i*.698+s*9,p=[x,gnd(x,Z)+y,Z],w=.09;face('trim',[[p[0]-w*sin(r),p[1]+.1,p[2]+w*cos(r)],[p[0]+w*sin(r),p[1]+.1,p[2]-w*cos(r)],[p[0]+.75*cos(r),p[1]+.75,p[2]+.75*sin(r)]],[-cos(r),1,-sin(r)],c,9)}continue} // an aloe
  let w=Math.min((.8+1.5*s)*(high>1?1.15:1),2*Math.min(t,l-t)+.1),h=(.45+.95*hash(Z,x))*high;shape(shrub,new T.Color([0x86a862,0x9aa868,0x6f9556,0xb0a873][Math.floor(4*hash(x,k))]).multiplyScalar(.62+.35*q),x,y+h*.42,Z,w,h,w,0,q*6)}}
for(let [z0,z1,thick,high] of [[7817,7882,.85,.62],[8434,8516,.5,.8],[8518,8581,.9,1.55],[8603,8775,.92,1.6],[8792,8894,.92,1.9]])along(1,z0,z1,-7.5,(a,b)=>plants(a,b,thick,high))
// arrows on the lanes: a straight one, and one that turns off to the left or the right
const tri=(a,b,c,colour)=>{let k=C3(colour);if((b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])<0)[b,c]=[c,b];for(let p of [a,b,c]){lines.v.push(p[0],.016,p[1]);lines.c.push(k.r,k.g,k.b);lines.m.push(0,0,0,0);lines.r.push(0)}}
function arrow(south,z,o,ways,colour=PAINT){let p=spotAt(south,z,o);if(!p)return;let [x,Z,u,v]=p;add(x,Z,4,()=>{
  let at=(a,b)=>[x+u*a+v*b,Z+v*a-u*b],line=(p,q,w)=>{let [a,b]=at(...p),[c,d]=at(...q);paintLine((a+c)/2,(b+d)/2,Math.atan2(c-a,d-b),hypot(c-a,d-b),w,colour)} // b: to the left
  if(ways.includes('a')){line([-2.2,0],[1.1,0],.16);tri(at(1.1,.42),at(1.1,-.42),at(2.5,0),colour)}
  for(let [w,e] of [['l',1],['r',-1]])if(ways.includes(w)){let s=ways.includes('a')?-1.5:-2.2,k=ways.includes('a')?-.4:.7;if(!ways.includes('a'))line([s,0],[k,0],.16);line([k,0],[k+.55,e*.5],.16);tri(at(k+.1,e*.62),at(k+.98,e*.38),at(k+.95,e*1.35),colour)}})}
LATER.push(()=>{for(let [south,z,o,ways,colour] of [[0,7815,3.1,'al'],[0,7816,-.1,'a'],[0,7776,-3.35,'r'],[0,7901,.55,'a'],[0,7902,-3.15,'ar'],[0,7750,3.1,'al',0xc9a24a],[0,7751,-.1,'a',0xc9a24a],[1,7694,-.05,'a'],[1,7697,3.05,'al'],[1,7718,-3.35,'r',0xc9a24a],[1,8178,-5,'r'],[1,8194,-5,'r',0xc9a24a]])arrow(south,z,o,ways,colour)})
// kerbs in black and white: along the outer side (1) or the strip (-1) of a half, and round a crossing
const STRIPED=[[0,-1,7316,7404],[1,-1,7316,7404],[0,1,7316,7400],[0,-1,7678,7702],[0,1,7738,7838],[0,-1,7768,7872],[1,-1,7768,7872],[1,-1,8160,8206],[0,-1,8160,8206],[1,1,8252,8292]],ROUND=[[6165,7728,34],[6306,8212,17],[6396,8402,25]]
const striped=(x,z)=>ROUND.some(([a,b,r])=>hypot(a-x,b-z)<r)||STRIPED.some(([south,e,z0,z1])=>{if(z<z0||z>z1)return false;let p=spotAt(south,z,e>0?outer(south,z):-5);return p&&Math.abs(p[0]-x)<2.6})
const paintKerbs=paths=>paths.flatMap(path=>{let out=[];for(let i=1;i<path.length;i++){let [a,b]=[path[i-1],path[i]],n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/3)
  for(let k=0;k<n;k++){let P=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)],p=P(k/n),q=P((k+1)/n),is=striped((p[0]+q[0])/2,(p[1]+q[1])/2),l=out.at(-1);if(l&&l.is===is){if(k)l.pop();l.push(q)}else{l=[p,q];l.is=is;out.push(l)}}}
 for(let l of out)if(l.is)l[0]=[...l[0],1];return out})
// the lamps: green posts that bend over the road like the neck of a swan, with a striped board at the foot, and tall plain ones where the road becomes a freeway
const GREEN=0x64836f
CITY.lampKinds={...CITY.lampKinds,tall:(x,z,r)=>lampPost(x,z,r,10,2),swan:(x,z,r)=>toppling('lamp',x,z,()=>{
 let dx=sin(r),dz=cos(r),P=t=>[3.6*(1-cos(t*PI/2)),5.7+3.1*sin(t*PI/2)],n=6;lights9.push([x+3.8*dx,z+3.8*dz,8.7,{x,z,dx,dz,k:2,mast:true}])
 pole(GREEN,x,2.9,z,.15,5.8,.15);pole(GREEN,x,.5,z,.21,1,.21);for(let i=0;i<n;i++){let [a,y]=P(i/n),[b,h]=P((i+1)/n);beam(GREEN,x+a*dx,y,z+a*dz,x+b*dx,h,z+b*dz,.12)}
 box(0x55665c,x+4*dx,8.78,z+4*dz,.3,.16,.8,0,r);box(0xebe4cc,x+4*dx,8.69,z+4*dz,.24,.05,.62,0,r)
 for(let i=0;i<4;i++)box(i%2?0xe8e5da:0x1f2122,x+.12*dx,1.15+i*.22,z+.12*dz,.26,.22,.03,0,r)})}
const onRoad=(x,z,o)=>[0,1].some(s=>{let p=spotAt(s,z,o+(s?0:third(z)));return p&&hypot(p[0]-x,p[1]-z)<2.2})
// what the walls beside the road look like, by the numbers in FRONTS in tools/city.py
Object.assign(CITY.wallLooks,{
 3:['wall',{h:2,col:0xefede6,cap:0xe4e1d7,terrace:1}],4:['wall',{h:2,col:0xe3d6b7,cap:0xd6c9aa}],5:['bars',{h:1.9,col:0xaeb4b5,post:0x9ba2a3,piers:2.8}],6:['wall',{h:2,brick:true,col:0x6d4a3b,cap:0x5b3e32}],
 7:['wall',{h:2,col:0xd3d1c9,cap:0xc2bfb6,plinth:.7}],8:['wall',{h:1.15,col:0xa5a196,cap:0x97938a,top:1.6,wide:1}],9:['wall',{h:2.5,col:0xf1efe9,cap:0xe5e2d9,terrace:1}],10:['wall',{h:2,brick:true,col:0x7a4437,cap:0xa09d95}],
 11:['panel',{h:1.9,col:0xb5b4ae}],12:['wall',{h:1.5,col:0xa9a7a0,cap:0x9c9a93}],13:['wall',{h:2,brick:true,col:0x94705b,cap:0x856250}],14:['wall',{h:2.1,col:0xf2f0ea,cap:0xf2f0ea}],15:['hedge',{h:3,t:1.2,col:0x4d6529,pillar:0xd9d5ca}],
 16:['panel',{h:2.2,col:0xc6c4bd,plinth:.8,rock:0x9f9c94}],17:['panel',{h:2,col:0xecebe5}]})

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
   let r=e*(HALF+.11),c=i*WAY.long/N.length>74?0x2f8f8b:RAILS;face('rail',[off(n,r,.3),off(m,r,.3),off(m,r,1.28),off(n,r,1.28)],out,c,17);for(let y of [.31,1.3])bar(off(n,r,y),off(m,r,y),.06,c);bar(off(n,r,.2),off(n,r,1.3),.06,c)
   if(n.free<2.4){let [a,,b]=off(n,r,0),[c,,d]=off(m,r,0);furniture.push([a,b,c,d,.12,false])}}}}
for(let n=Math.round(WAY.long/1.7),i=0;i<n;i+=10){let [x,z]=WAY.at((i+5)*WAY.long/n);add(x,z,11,()=>footbridge(i,Math.min(n,i+10)))}
const ringed=t=>[RING[0]+RING[2]*cos(t),RING[1]+RING[2]*sin(t)]
for(let [x,z] of [[6501.4,8587.2],[6519.7,8592.4],[6537.6,8597.6],...[1.45,.85,.25,-.35,-.95,-1.55,-2.1].map(ringed)])add(x,z,2,()=>{
 let g=gnd(x,z),n=deck().reduce((b,n)=>hypot(n.x-x,n.z-z)<hypot(b.x-x,b.z-z)?n:b),y=n.y-.42,f=grid(x,z,n.u,n.v);box_('trim',f,0,0,g-.6,.42,y-g+.6,1.7,CONCRETE);furniture.push([...f.at(0,-.65),...f.at(0,.65),.22,false])})

// ---------------------------------------------------------------- the International School beside Edinburgh Drive: low, cream, under red tiles
// a along its front from the south-east end, b into the building. The outline is the map's, the roofs were read off aerial pictures
const SCHOOL=grid(6556.1,8514.6,-.693,-.721)
function school(){let f=SCHOOL;level(Math.max(...[[0,0],[37.6,-3.9],[89.8,-7.1],[71,24.8],[0,18.8]].map(q=>gnd(...f.at(...q))))+.12)
 const CREAM=0xe6ddc8,FOOT=0xb9a98f,TILE=0x7f3e2d,PALE=0xe4e2da,PANES=[3.1,.62,.95,2.3]
 let walls=(a0,a1,b0,b1,h,fh,sides=[0,1,2,3])=>{mass(f,a0,a1,b0,b1,-3,0,FOOT,{top:null,sides});mass(f,a0,a1,b0,b1,0,h,CREAM,{type:4,win:PANES,fh,top:null,sides})}
 // a flat white roof inside a skirt of tiles; sides: 0 front, 1 back, 2 the low end of a, 3 the high end
 let skirt=(a0,a1,b0,b1,y,h,d,sides=[0,1,2,3])=>{let o=.55,A0=sides.includes(2)?a0-o:a0,A1=sides.includes(3)?a1+o:a1,B0=b0-o,B1=b1+o,c0=sides.includes(2)?a0+d:a0,c1=sides.includes(3)?a1-d:a1,d0=b0+d,d1=b1-d,P=(a,b,y)=>at3(f,a,b,y),v=y-.25,t=y+h
  let Q={0:[[A0,B0],[A1,B0],[c1,d0],[c0,d0],ahead(f,-1)],1:[[A0,B1],[A1,B1],[c1,d1],[c0,d1],ahead(f,1)],2:[[A0,B0],[A0,B1],[c0,d1],[c0,d0],aside(f,-1)],3:[[A1,B0],[A1,B1],[c1,d1],[c1,d0],aside(f,1)]}
  for(let i of sides){let [p,q,r,s,n]=Q[i];face('shell',[P(...p,v),P(...q,v),P(...r,t),P(...s,t)],[n[0]*h,d+o,n[2]*h],TILE,11);face('trim',[P(...p,v-.2),P(...q,v-.2),P(...q,v+.02),P(...p,v+.02)],n,PALE)}
  face('shell',[P(c0,d0,t-.3),P(c1,d0,t-.3),P(c1,d1,t-.3),P(c0,d1,t-.3)],up,0xdedfdc,10)}
 walls(0,34.4,0,18.8,6.1,3.05);skirt(0,34.4,0,18.8,6.1,1.5,2.7)
 walls(34.4,51.3,1,12.2,4.9,2.45,[0,1]);walls(37.6,51.3,-3.9,1,4.9,2.45,[0,2]);skirt(34.4,51.3,-3.9,12.2,4.9,1.4,2.5,[0,1])
 walls(51.3,71,-3.9,24.8,3.5,3.5);hip(f,50.7,71.6,-4.5,25.4,3.45,6,TILE)
 walls(71,73.3,-3.9,2.2,3.1,3.1,[0,1]);face('shell',[at3(f,71,-3.9,3.1),at3(f,73.3,-3.9,3.1),at3(f,73.3,2.2,3.1),at3(f,71,2.2,3.1)],up,0x9b9a94,10)
 walls(73.3,89.8,-7.1,2.2,3.6,3.6);hip(f,72.7,90.4,-7.7,2.8,3.55,3.1,TILE)
 // the way in, under a dark canopy on posts
 let g=(a,b)=>gnd(...f.at(a,b));box_('trim',f,64.8,-6.1,2.72,9.4,.2,3.2,0x2b2d2f);for(let a of [60.6,64.8,69])for(let b of [-7.3])bar(at3(f,a,b,-1),at3(f,a,b,2.75),.13,0xd9d6cc)
 {let w=look(f,64.8,-3.9,0),[x,z]=w.at(0,0);opening(x,z,0,2.6,2.3,w.uz,-w.ux,PALE,{round:false,nxw:3,nyw:2,rim:.14});words('INTERNATIONAL SCHOOL OF CAPE TOWN',look(f,26,0,0),0,3.25,11,.5,'#5a3a2c')}
 for(let [a0,a1,b] of [[60.2,69.4,-7.3]]){let [x,z]=f.at(a0,b),[u,v]=f.at(a1,b);for(let t of [0,.5,1])furniture.push([mix(x,u,t),mix(z,v,t),mix(x,u,t),mix(z,v,t),.1,false])}}
// the white tents: the hall behind the building and the one by the playground, on posts between low walls
const TENTS=[[6589.6,8516,.939,.341,19.8,9.6],[6529.9,8437.9,.707,.707,12.5,10.5]]
for(let [x,z,u,v,w,d] of TENTS)add(x,z,14,()=>{let f=grid(x,z,u,v),W=0xecebe6;level(Math.max(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>gnd(...f.at(a*w/2,b*d/2))))+.05)
 mass(f,-w/2,w/2,-d/2,d/2,-1.2,2.5,W,{top:null});hip(f,-w/2-.4,w/2+.4,-d/2-.4,d/2+.4,2.45,2.1,W,9)
 for(let s of [-1,1]){let e=look(f,0,s*d/2,s<0?0:1),[X,Z]=e.at(0,0);opening(X,Z,0,2.6,2.15,e.uz,-e.ux,W,{round:false,nxw:3,nyw:2,rim:.1})}
 let P=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>f.at(a*w/2,b*d/2));for(let i=0;i<4;i++)furniture.push([...P[i],...P[(i+1)%4],.1,false])})
// its car park: bays in white, a crossing, and who parks there
const BAYS=[[51.4,86.8,-12.4,-8.9],[9.4,29,-7.5,-3.2],[-9.5,-1.8,-2.2,2]],PARKED=[],INTO=Math.atan2(-SCHOOL.uz,SCHOOL.ux)
for(let [a0,a1,b0,b1] of BAYS){let n=Math.round((a1-a0)/2.5);for(let i=0;i<n;i++){let a=mix(a0,a1,(i+.5)/n);if(hash(a,b0)<.56)PARKED.push([...SCHOOL.at(a,b1-1.2-.3*hash(b1,a)),INTO])}
 add(...SCHOOL.at((a0+a1)/2,(b0+b1)/2),(a1-a0)/2+3,()=>{for(let i=0;i<=n;i++){let [x,z]=SCHOOL.at(mix(a0,a1,i/n),(b0+b1)/2);paintLine(x,z,INTO,b1-b0,.1,PAINT)}})}
add(...SCHOOL.at(6,-9.7),7,()=>{for(let i=0;i<9;i++){let [x,z]=SCHOOL.at(6.8-i*.24,-14.8+i*1.25);paintLine(x,z,INTO+PI/2+.2,2.4,.55,PAINT)}})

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
for(let [x,z,k] of [[4626.2,7941.5,.2],[4625,7934.5,.5]])add(x,z,4,()=>{flag(x,z,gnd(x,z),8.5,k);furniture.push([x,z,x,z,.12,false])})
// the raised crossing on the way in
add(4631,7929.6,6,()=>{for(let i=-3;i<=3;i++)paintLine(4630.9+i*.9,7929.6,0,1.2,.5,PAINT)})

const mine=(x,z,i,j)=>Math.floor(x/500)===i&&Math.floor(z/500)===j
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='kirstenbosch'||i<8||i>13||j<14||j>18)return
 for(let fn of LATER.splice(0))fn()
 if(i>11){for(let r of data.lamps||[])if(onRoad(r[0],r[1],5.65))r[3]=r[1]<9050?'swan':'tall'
  if(j<17)data.curbs=paintKerbs(data.curbs||[])
  let b=data.B.find(b=>b[5]==='school');if(b){b.draw=()=>school();let p=b[2];b.carWalls=p.map((q,k)=>[q,p[(k+1)%p.length]])}
  data.B=data.B.filter(b=>{let [x,z]=b[2][0];return b[5]==='school'||!(TENTS.some(t=>hypot(x-t[0],z-t[1])<14&&b[1]>100)||x>6475&&x<6512&&z>8455&&z<8480||b[1]<45&&hypot(x-6540,z-8449)<6)}) // sheds and shades that the map makes of the canopy, the bays and a sail
  for(let c of PARKED)if(mine(c[0],c[1],i,j))(data.cars??=[]).push(c)}
 if(i>11)data.trees=(data.trees||[]).filter(t=>{let [d,s]=STRIP.near(t[0],t[1]);return d>2.9||s<1||s>STRIP.long-140}) // the strip has its own
 if(i>12)data.trees=data.trees.filter(t=>{let [d]=WAY.near(t[0],t[1]);return d>1.6+(t[4]||5)*.45})
 data.trees??=[];for(let [x,z,h,w] of TREES)if(mine(x,z,i,j))data.trees.push([x,z,0,h,w])
 if(i<11)for(let t of hedges())if(mine(t[0],t[1],i,j)&&!data.B.some(b=>hypot(b[2][0][0]-t[0],b[2][0][1]-t[1])<60&&(inside(t[0],t[1],b[2])||b[2].some(([x,z])=>hypot(x-t[0],z-t[1])<3))))data.trees.push(t)
 for(let [x,z,r,fn] of PIECES)if(mine(x,z,i,j))(data.local??=[]).push([x,z,r,fn])})
CITY.edinburghBridge=deck // for tools that check it
})()
