'use strict'
// What stands on Karbonkelberg, Suther Peak and the coast from Llandudno over Sandy Bay to Hout Bay: the granite of the shore, the
// wreck of the crane barge BOS 400, the bunkers of the radar station, the Rocket House, the boom on the radar road and a few
// small things on the paths. Where they are and how big comes from Overture Maps and, by eye, from Esri World Imagery, which was
// only looked at. Heights, doors and windows are estimates, and each single stone is made up. The ground and the paths
// themselves are in city/karbonkelberg-data.js, the bush is in city/fynbos.js.
{
const {sheet,quad4,upward,wall,crate,mesh,add,plain,stone,rod}=CITY.table.kit,{lay,pile}=CITY.atlantic,SEA=-.42-SHORE
const pseudo=k=>{let v=Math.sin(k*127.1)*43758.5453;return v-Math.floor(v)}
const noise=(x,z,s)=>{x/=s;z/=s;let i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;u*=u*(3-2*u);v*=v*(3-2*v);let h=(a,b)=>hash(i+a+.3,j+b+.7);return (h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v}

// ---------------------------------------------------------------- what stays clear
const BEACH=[[-4914,11780],[-5071,12034],[-5063,12046],[-5032,12044],[-4985,12008],[-4868,11868],[-4865,11828]]
// blown sand behind the bay and over the saddle to Hout Bay. Bush grows on it in islands
const DUNES=[[[-4454,12144],[-4332,12185],[-4246,12256],[-4189,12332],[-4101,12534],[-4144,12568],[-4124,12643],[-4083,12714],[-4031,12729],[-4016,12807],[-3941,12913],[-3937,13100],[-3924,13171],[-3872,13170],[-3797,13080],[-3787,12990],[-3886,12858],[-3928,12751],[-3885,12712],[-3897,12652],[-3850,12596],[-3858,12527],[-3938,12457],[-4021,12371],[-4123,12311],[-4230,12221],[-4321,12166],[-4395,12096],[-4465,12075],[-4489,12100]]]
const HELIPAD=[[-5837,13502.5],[-5819.5,13502],[-5819,13510],[-5836.5,13510.5]]
// the corners of the buildings, from the map
const RADAR=[[-5943.3,13472.8],[-5955.8,13469.1],[-5957.7,13475.3],[-5945.2,13479]],RUIN=[[-5805.2,13518.4],[-5808.1,13523.9],[-5790.5,13533.2],[-5787.6,13527.7]]
const BUNKER=[[-6020.4,13512.2],[-6023.4,13517.4],[-6014.8,13522],[-6012,13516.4]],POWER=[[-6028.2,13518.2],[-6031.8,13516.1],[-6034,13519.4],[-6030.3,13521.9]],ROCKET=[[-6060.9,12671.5],[-6062.6,12666.4],[-6067.5,12668],[-6065.8,12673.1]]
const PLACES=[HELIPAD,RADAR,RUIN,BUNKER,POWER,ROCKET].map(p=>{let x=p.reduce((s,q)=>s+q[0],0)/4,z=p.reduce((s,q)=>s+q[1],0)/4;return [x,z,Math.max(...p.map(q=>hypot(q[0]-x,q[1]-z)))+1.5]})
{let was=CITY.clearing;CITY.clearing=(x,z)=>{
 if(was?.(x,z))return true
 if(x<-7300||x>-3700||z<11700||z>13700)return false
 return inside(x,z,BEACH)||PLACES.some(([a,b,r])=>hypot(a-x,b-z)<r)||DUNES.some(p=>inside(x,z,p))&&noise(x,z,17)<.62}}

// ---------------------------------------------------------------- granite
// no stone lies on a path, or right beside it
const CELL=16,near_=new Map
for(let [kind,,p] of [...CITY.fine.filter(t=>t!==CITY.table).flatMap(t=>t.paths),...CITY.trails||[]])for(let i=1;i<p.length;i++){
 let [a,b]=p[i-1],[c,d]=p[i];for(let I=Math.floor((Math.min(a,c)-9)/CELL);I<=(Math.max(a,c)+9)/CELL;I++)for(let J=Math.floor((Math.min(b,d)-9)/CELL);J<=(Math.max(b,d)+9)/CELL;J++){let k=I*4096+J;if(!near_.has(k))near_.set(k,[]);near_.get(k).push([a,b,c,d])}}
const toPath=(x,z)=>{let best=9;for(let [a,b,c,d] of near_.get(Math.floor(x/CELL)*4096+Math.floor(z/CELL))||[]){let u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);best=Math.min(best,hypot(a+u*t-x,b+v*t-z))}return best}
const free=(x,z,long)=>toPath(x,z)>long*.5+.9&&!inside(x,z,BEACH)&&roadAt(x,z)[0]>long*.5+1.5&&!houseAt(x,z)&&!PLACES.some(([a,b,r])=>hypot(a-x,b-z)<r+long*.5)
// Bare rock as it can be seen from above, in bands: half as wide as, stones from this long to that, how much of it they cover, how
// high for their width, and the middle of the band
const BANDS=[
 // slabs, split from west to east, from the last homes of Llandudno to Sandy Bay
 [36,7,22,.85,.26,[[-4662,10905],[-4660,11010],[-4672,11110],[-4720,11190],[-4765,11235],[-4775,11330],[-4835,11410],[-4850,11480],[-4895,11560],[-4900,11660],[-4905,11745]]],
 [12,7,20,.9,.3,[[-5010,11497],[-4900,11510]]],
 // round boulders below the slope of Suther Peak
 [11,1.2,4.6,.8,.5,[[-5085,12058],[-5200,12102],[-5400,12178],[-5600,12232],[-5800,12308],[-5950,12336]]],
 [20,4,13,.8,.4,[[-5960,12342],[-6100,12358],[-6300,12380],[-6450,12395],[-6530,12425]]],
 // Oudeschip, all the way round
 [26,5,17,.85,.4,[[-6560,12460],[-6590,12395],[-6680,12345],[-6800,12368],[-6865,12405],[-6850,12450],[-6780,12485],[-6650,12482],[-6560,12495]]],[9,2,7,.7,.5,[[-6540,12505],[-6420,12530]]],
 // below Karbonkelberg to Duiker Point
 [22,3,14,.8,.45,[[-6318,12725],[-6370,12840],[-6425,12920],[-6455,13010],[-6495,13110],[-6545,13180],[-6555,13270],[-6600,13335],[-6640,13385]]],
 [18,4,15,.8,.35,[[-6640,13385],[-6800,13432],[-6920,13462]]],[26,8,24,.85,.24,[[-6910,13468],[-7000,13470],[-7085,13468]]],
 [27,4,14,.8,.45,[[-7105,13500],[-7150,13600],[-7170,13690],[-7160,13760]]],
 [24,4,13,.8,.4,[[-5210,15740],[-5150,15770],[-5150,15715],[-5190,15690]]]]
// steps through a band and lays stones close together, the big ones first
BANDS.forEach(([half,from,to,full,flat,line],b)=>{
 let split=b<2
 for(let round=0;round<2;round++)for(let i=1;i<line.length;i++){
  let [x0,z0]=line[i-1],[x1,z1]=line[i],l=hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l,mean=round?from*1.15:from+(to-from)*.36,step=mean*(CITY.small?1.15:.86)
  for(let s=step/2;s<l;s+=step)for(let o=-half+step/2;o<half;o+=step){
   let k=b*7.7+i*3.1+round*.37+s*1.3+o*.77,a=s+(pseudo(k)-.5)*step*.8,e=o+(pseudo(k+.1)-.5)*step*.8,x=x0+ux*a-uz*e,z=z0+uz*a+ux*e,y=gnd(x,z)
   if(pseudo(k+.2)>full*(round?.55:1)*(1-.45*(Math.abs(e)/half)**3)||y<SEA-3||y>SEA+26)continue
   let long=round?from*(.5+.7*pseudo(k+.3)):from+(to-from)*pseudo(k+.3)**2.1,wide=long*(split?.46+.2*pseudo(k+.4):.62+.3*pseudo(k+.4));if(!free(x,z,long))continue
   lay(x,z,long,wide,Math.min(5.5,wide*flat*(.7+.7*pseudo(k+.5))),split?.12+.5*(pseudo(k+.6)-.5):pseudo(k+.6)*3.1,{lean:split?.12:.3,tone:1.12})}}})
// single rocks off the shore: x, z, how far they reach, how many blocks, how long
for(let [X,Z,r,n,a,b] of [[-4958,10676,38,16,7,20],[-4814,10680,20,9,8,22],[-4872,10660,12,5,5,12],[-4925,10737,14,5,4,10],[-6890,12325,9,4,4,9],[-5392,15790,48,30,6,18]])for(let k=0;k<n;k++){
 let i=X+k,far=r*pseudo(i+.1)**.6,w=pseudo(i+.2)*6.28,long=(a+(b-a)*pseudo(i+.3))*(1-.4*far/r),wide=long*(.6+.3*pseudo(i+.4));lay(X+far*cos(w),Z+far*sin(w)*.6,long,wide,1.4+wide*.3*(1-.5*far/r),pseudo(i+.6)*.8,{size:'big',tone:1.1})}
// everywhere else boulders and stones lie at the water, except on sand and where Llandudno and Hout Bay lay their own
const WITHIN=[-7220,10900,-3960,16150],STEP=CITY.small?9:6.5
for(let X=WITHIN[0];X<WITHIN[2];X+=52)for(let Z=WITHIN[1];Z<WITHIN[3];Z+=52){
 let low=1e9,high=-1e9;for(let a=0;a<=52;a+=13)for(let b=0;b<=52;b+=13){let y=gnd(X+a,Z+b);low=Math.min(low,y);high=Math.max(high,y)}
 if(low>SEA+5||high<SEA-1.4)continue
 for(let a=0;a<52;a+=STEP)for(let b=0;b<52;b+=STEP){
  let x=X+a+STEP*(hash(X+a,Z+b)-.5),z=Z+b+STEP*(hash(Z+b,X+a)-.5);if(z<11150&&x>-4750)continue
  let y=gnd(x,z),much=noise(x,z,38);if(y<SEA-1.4||y>SEA+5||hash(x+3,z)>1.9*much-.1)continue
  let big=pseudo(x*.37+z)**1.8*clamp((much-.25)*2,0,1),wide=1.3+5.4*big,long=wide*(1.1+.5*hash(z,x));if(!free(x,z,long)||CITY.victoriaRoad.stone(x,z,0))continue
  lay(x,z,long,wide,wide*(.34+.34*hash(x,z+4)),hash(x,z)*3.1,{lean:.35,tone:z>13900?.8:1})}}
// pink boulders by the Rocket House
for(let [x,z,long,wide,high,turn] of [[-6054,12633,11,8,5.2,.4],[-6079,12652,6,4.6,2.8,1.7],[-6046,12652,4.4,3.4,2,.9]])lay(x,z,long,wide,high,turn,{size:'big',paint:[.60,.47,.385]})
pile()

// ---------------------------------------------------------------- concrete
const GREY=[.27,.26,.23],PALE=[.36,.34,.30],DARK=[.035,.035,.032],WHITE=[.66,.65,.61]
let solids=sheet()
const done=()=>{mesh(solids,plain,true,true,1500);solids=sheet()} // what was built since the last time, as one piece that people can't walk through
// Walls round four corners. gaps: [which side, from, to along it, 0 to 1, how high its sill and its top are], open for a door
// or dark for a window or door that is closed off. worn: how many metres the top of a wall without a roof has crumbled.
function house(p,high,colour,{roof=true,gaps=[],thick=.35,worn=0}={}){
 let y=p.map(q=>gnd(...q)),low=Math.min(...y)-.6,floor=Math.max(...y),top=floor+high
 p.forEach((a,i)=>{
  let b=p[(i+1)%4],l=hypot(b[0]-a[0],b[1]-a[1]),at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],doors=gaps.filter(g=>g[0]===i&&g[5]).sort((a,b)=>a[1]-b[1]),from=0
  let piece=(s,e,y0,y1)=>{let n=worn?Math.max(1,Math.round((e-s)*l/1.6)):1;for(let k=0;k<n;k++){let u=s+(e-s)*k/n,v=s+(e-s)*(k+1)/n,cut=t=>worn*noise(p[0][0]+i*9+t*l,i,3.2);wall(solids,at(u),at(v),[y0,y0],[y1-cut(u),y1-cut(v)],thick,colour.map(c=>c*(.93+.12*pseudo(i*5+k))))}}
  for(let [,s,e,,h] of [...doors,[0,1,1,0,0]]){if(s>from){piece(from,s,low,top);let [x,z]=at(from),[u,v]=at(s);solid(x,z,u,v,thick/2,false)}
   if(h&&h<high){let was=worn;worn=0;piece(s,e,floor+h,top);worn=was}from=e}
  for(let [side,s,e,sill,h,open] of gaps)if(side===i&&!open){ // a dark board just in front of the wall, on both its faces when there is no roof
   wall(solids,at(s),at(e),[floor+sill,floor+sill],[floor+h,floor+h],thick+.05,DARK);wall(solids,at(s-.02),at(e+.02),[floor+sill-.12,floor+sill-.12],[floor+sill,floor+sill],thick+.18,colour)}})
 if(!roof)return
 let X=p.reduce((s,q)=>s+q[0],0)/4,Z=p.reduce((s,q)=>s+q[1],0)/4,out=p.map(([x,z])=>{let l=hypot(x-X,z-Z);return [x+(x-X)/l*.4,z+(z-Z)/l*.4]}),P=(q,y)=>[q[0],y,q[1]]
 upward(solids,...out.map(q=>P(q,top+.24)),colour.map(c=>c*1.08));for(let i=0;i<4;i++)wall(solids,out[i],out[(i+1)%4],[top,top],[top+.239,top+.239],.06,colour)
 let q=out.map(v=>P(v,top)),up=(q[1][2]-q[0][2])*(q[3][0]-q[0][0])-(q[1][0]-q[0][0])*(q[3][2]-q[0][2])>0;quad4(solids,...(up?[q[0],q[3],q[2],q[1]]:q),colour.map(c=>c*.6))}
house(RADAR,3.1,PALE,{gaps:[[0,.1,.2,1,2.2],[0,.3,.4,1,2.2],[0,.62,.70,0,2.1],[0,.8,.9,1,2.2],[2,.12,.24,1,2.2],[2,.4,.52,1,2.2],[2,.7,.82,1,2.2],[1,.4,.6,1,2.2]]})
house(RUIN,2.7,PALE,{roof:false,worn:.55,gaps:[[1,.18,.26,0,2.1,true],[1,.5,.6,1,2.1],[1,.74,.84,1,2.1],[3,.3,.4,1,2.1],[3,.6,.68,0,2.1,true],[0,.35,.6,1,2.1]]})
done()
house(BUNKER,2.2,GREY,{thick:.6,gaps:[[0,.1,.9,1.1,1.6],[2,.42,.58,0,1.95]]})
house(POWER,2.3,GREY,{thick:.45,gaps:[[2,.35,.65,0,1.95],[0,.3,.7,1.4,1.8]]})
done()
house(ROCKET,2.5,[.33,.315,.28],{gaps:[[0,.38,.58,0,2],[1,.3,.7,1.1,1.9],[3,.3,.7,1.1,1.9]]})
done()
{ // the helipad follows the ground
 let [a,b,c,d]=HELIPAD,mix=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],at=(s,t)=>{let q=mix(mix(a,b,s),mix(d,c,s),t);return [q[0],gnd(...q)+.07,q[1]]};for(let i=0;i<9;i++)for(let j=0;j<4;j++)upward(solids,at(i/9,j/4),at((i+1)/9,j/4),at((i+1)/9,(j+1)/4),at(i/9,(j+1)/4),PALE.map(v=>v*(1+.08*hash(i,j))));done()}

// ---------------------------------------------------------------- small things
const rods=[],bar=(a,b,thick,colour)=>rods.push([a,b,thick,colour])
// benches, towards where the ground falls away
for(let [x,z] of [[-6991.8,13601.3],[-6798.6,12390.3]]){
 let turn=0,best=1e9;for(let a=0;a<16;a++){let g=gnd(x+14*sin(a*PI/8),z+14*cos(a*PI/8));if(g<best){best=g;turn=a*PI/8}}
 let y=gnd(x,z);crate(solids,x,y+.4,z,1.7,.07,.44,turn,[.27,.18,.11]);for(let k of [-.62,.62])crate(solids,x+k*cos(turn),y-.25,z-k*sin(turn),.26,.65,.38,turn,GREY)
 solid(x-.8*cos(turn),z+.8*sin(turn),x+.8*cos(turn),z-.8*sin(turn),.22,false);done()}
{ // the beacon of the land survey on Suther Peak: a white pillar with black vanes
 let x=-5303,z=13009.5,y=gnd(x,z);crate(solids,x,y-.5,z,1.1,.75,1.1,.4,WHITE);bar([x,y,z],[x,y+1.55,z],.42,WHITE);crate(solids,x,y+1.5,z,.62,.55,.03,.4,DARK);crate(solids,x,y+1.5,z,.62,.55,.03,.4+PI/2,DARK);solid(x,z,x,z,.5,false);done()}
{ // the boom over the radar road where the tar of Bayview Road ends. People walk round its end
 let X=-4562.7,Z=15099.4,best=[1e9,1,0];for(let list of near_.values())for(let [a,b,c,d] of list){let l=hypot((a+c)/2-X,(b+d)/2-Z);if(l<best[0])best=[l,(c-a)/(hypot(c-a,d-b)||1),(d-b)/(hypot(c-a,d-b)||1)]}
 let [,ux,uz]=best,P=o=>[X-uz*o,Z+ux*o],[a,b]=[P(-2.5),P(1.5)],y=gnd(...a),Y=gnd(...b);crate(solids,a[0],y-.4,a[1],.3,1.5,.3,0,WHITE)
 for(let i=0;i<8;i++){let t=i/8,u=(i+1)/8,at=t=>[a[0]+(b[0]-a[0])*t,y+.98+(Y-y)*t,a[1]+(b[1]-a[1])*t];bar(at(t),at(u),.1,i&1?WHITE:[.55,.05,.04])}
 bar([b[0],Y-.3,b[1]],[b[0],Y+1,b[1]],.09,WHITE);solid(...a,...b,.12,false);done()}

// ---------------------------------------------------------------- the wreck of BOS 400
// A crane barge a hundred metres long that broke from its tow in a storm in June 1994. What the sea has left is the platform with the
// foot of the crane, and its long jib that lies out over the water.
const RUST=[.30,.145,.085],BROWN=[.22,.125,.085],PINK=[.42,.25,.18],hull=sheet()
{
 let D=SEA-2.5,deck=(p,y,colour,skirt=RUST)=>{upward(hull,...p.map((q,i)=>[q[0],y[i],q[1]]),colour,.3);p.forEach((a,i)=>{let j=(i+1)%4,b=p[j],n=Math.max(1,Math.round(hypot(b[0]-a[0],b[1]-a[1])/3));for(let k=0;k<n;k++){let at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],h=t=>y[i]+(y[j]-y[i])*t;wall(hull,at(k/n),at((k+1)/n),[D,D],[h(k/n)-.02,h((k+1)/n)-.02],.12,skirt.map(c=>c*(.75+.5*pseudo(a[0]+k+i))))}});each([...p,p[0]],(_,__,l,r,x,z,u,v)=>solid(x,z,u,v,.2,false))}
 deck([[-7100,13424],[-7062,13418],[-7059,13436],[-7096,13445]],[SEA+4.6,SEA+3.2,SEA+1.6,SEA+2.4],PINK) // the platform, heeling to the south
 deck([[-7093,13427],[-7080,13425],[-7078,13434],[-7091,13436.5]],[SEA+8.6,SEA+8,SEA+7.2,SEA+7.8],RUST,BROWN) // the machine house
 deck([[-7066,13406],[-7055,13405],[-7054,13412],[-7064,13415]],[SEA+1.4,SEA+.4,SEA+.2,SEA+1],BROWN) // a piece of the hull in the water
 // the foot of the crane: a drum with a turntable
 for(let i=0;i<14;i++){let a=i/14*6.283,b=(i+1)/14*6.283,P=(t,r,y)=>[-7074+r*cos(t),y,13424+r*sin(t)];quad4(hull,P(b,4.2,SEA),P(a,4.2,SEA),P(a,4.2,SEA+8.4),P(b,4.2,SEA+8.4),RUST.map(c=>c*(.8+.4*pseudo(i))));upward(hull,P(a,4.8,SEA+8.5),P(b,4.8,SEA+8.5),[-7074,SEA+8.5,13424],[-7074,SEA+8.5,13424],BROWN)}
 // a jib of four chords with braces between them, from a to b, wide and high at each end
 let jib=(a,b,[w0,h0],[w1,h1],n,thick,colour)=>{
  let dx=b[0]-a[0],dz=b[2]-a[2],l=hypot(dx,dz),nx=-dz/l,nz=dx/l,P=(t,u,v)=>{let w=w0+(w1-w0)*t,h=h0+(h1-h0)*t;return [a[0]+dx*t+nx*w*u,a[1]+(b[1]-a[1])*t+h*v,a[2]+dz*t+nz*w*u]},C=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]],tone=k=>colour.map(c=>c*(.75+.5*pseudo(k)))
  for(let i=0;i<n;i++)C.forEach((c,k)=>{let e=C[(k+1)%4],s=i/n,t=(i+1)/n;bar(P(s,...c),P(t,...c),thick,tone(i+k));bar(P(s,...(i&1?c:e)),P(t,...(i&1?e:c)),thick*.6,tone(i*3+k));bar(P(t,...c),P(t,...e),thick*.6,tone(i*5+k))})}
 jib([-7072,SEA+9.5,13422],[-6990,SEA+6,13418],[8,3.6],[2.5,1.8],16,.42,RUST)
 jib([-7109,SEA+3.2,13438],[-7092,SEA+7.4,13435],[1.6,1.6],[1.6,1.6],8,.16,WHITE)
 for(let x of [-7001.5,-6989.5]){let P=(t,z)=>[x+1.9*cos(t),SEA+6.4+1.9*sin(t),z];for(let i=0;i<12;i++)bar(P(i/12*6.283,13417.8),P((i+1)/12*6.283,13417.8),.3,BROWN)} // the wheels at its tip
}
mesh(hull,plain,true,true,3000)
for(let [from,to,within] of [[1e9,-6980,3000],[-6980,1e9,900]]){
 let list=rods.filter(([a])=>from>to?a[0]<to:a[0]>=from);if(!list.length)continue
 let o=new T.InstancedMesh(rod,new T.MeshStandardMaterial({roughness:.85,envMapIntensity:.4}),list.length),axis=new T.Vector3(0,1,0),d=new T.Vector3,q=new T.Quaternion,m=new T.Matrix4,k=new T.Color
 list.forEach(([a,b,thick,colour],i)=>{d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);let l=d.length();q.setFromUnitVectors(axis,d.divideScalar(l||1));o.setMatrixAt(i,m.compose(new T.Vector3((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),q,new T.Vector3(thick,l+thick*.4,thick)));o.setColorAt(i,k.setRGB(...colour))})
 o.computeBoundingSphere();add(o,false,true,within)}
near_.clear() // every path of the map in small lists: only asked while the stones are laid
}
