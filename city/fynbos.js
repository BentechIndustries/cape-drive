'use strict';
// What grows under the Twelve Apostles between Bakoven and Suikerbossie, on the mountains from Llandudno to Hout Bay and on Constantiaberg, after Street View (September 2026), by eye: low olive
// scrub close together on tan earth, round green bushes in the ravines, below the road and where the survey has them, and
// grass on the verges. How green or bare a place is comes from the satellite picture of the ground (city/ground.js).
// It is grown in squares of 24 m round the player and forgotten again behind. Beyond them, as far as 320 m, one bush stands
// for all within some four metres.
{
const road=CITY.victoriaRoad,{near,cutting}=road,{mass,lit,scrubLeaf,bushLeaf,next}=CITY.leaves,SEA=-.42-SHORE
const SIZE=24,REACH=CITY.small?66:118,CLOSE=CITY.small?22:40,GRASS=CITY.small?20:42,PITCH=CITY.small?2:1.5,FAR=CITY.small?170:320,WIDE=96,APART=CITY.small?5.4:4.1
const mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)}
const noise=(x,z,s)=>{x/=s;z/=s;let i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;u*=u*(3-2*u);v*=v*(3-2*v);let h=(a,b)=>hash(i+a+.3,j+b+.7);return (h(0,0)*(1-u)+h(1,0)*u)*(1-v)+(h(0,1)*(1-u)+h(1,1)*u)*v}

// Bushes by the road, from the survey: metres along from and to, metres across from and to (minus: the side of the
// mountain), how high they are and how close together, 0 to 1.
const BUSHES=[
 [4036,4088,-25,-17,2,.6],[4090,4205,-34,-13,1.3,.3],[4206,4240,-19,-9.6,1.9,.85],[4240,4368,-11,-8.2,1.1,.35],[4372,4402,-17,-10.4,2.9,.8],[4404,4424,-16,-9.5,4.2,.8],[4424,4438,-15,-9,3,.7],
 [4440,4492,-11.5,-8,1.6,.75],[4640,4674,-17,-9,3.8,.6],[4736,4745,-16,-10,2,.6],[4801,4819,-15,-9.5,1.9,.7],
 [3946,4012,18.5,29,2.8,.7],[4018,4066,9.5,17,2.6,.75],[4078,4110,10,18,2.1,.5],[4130,4196,10,20,1.9,.45],[4206,4246,9,16,2.7,.85],[4262,4330,10,20,1.8,.4],[4345,4395,11,20,2,.5],
 // so close together that no ground shows
 [396,470,-40,-9,1.8,.5],[748,776,-30,-9,1.8,.7],[858,1024,-44,-7.4,2.7,.85],[1024,1140,-44,-10.4,2.8,.8],[1226,1250,-40,-12,2.4,.8],[1290,1384,-44,-11.4,3.4,.85],[1384,1766,-44,-11,2.8,.7],[1816,1990,-44,-10,3,.75],
 [1990,2100,-13,-8.4,1.7,.3],[2196,2220,-11.6,-8.8,1.8,.6],[2234,2264,-11.6,-8.8,1.8,.6],[2384,2484,-40,-9,2.9,.85],[2484,2530,-40,-10.6,2.4,.7],[2570,2592,-30,-9.4,2.4,.7],[2664,2790,-44,-9,3.3,.85],[2826,2866,-10.1,-8.6,2,1],[3000,3082,-40,-8,2.2,.8],
 [3296,3380,-40,-9.6,1.7,.55],[3536,3682,-40,-13.4,2.4,.75],[3712,3738,-10.6,-8.6,2.6,.7],[3744,3886,-44,-8.6,2.7,.85],[3886,3912,-40,-13,2,.7],[3910,3936,-12.6,-9,2.9,.95],
 [900,1096,9,18,1.7,.7],[1096,1196,8.8,22,1.8,.9],[1196,1374,8.6,20,1.6,.85],[1431,1760,8.6,15,1.1,.5],[1918,2020,9,17,1.5,.6],[2020,2437,9.4,18,1.4,.35],[2700,2880,9.6,16,1.2,.35],[3020,3182,8.8,24,2.5,.85],[3270,3480,9.4,20,1.5,.5],[3480,3700,9.4,26,2.6,.8],[3850,3940,9.4,22,1.9,.7],
 [5040,5130,-24,-15.4,2.2,.5],[5168,5386,10.6,30,3.3,.85],[5386,5426,9.4,20,2.2,.6],[5426,5630,9.4,22,1.5,.4],[5644,5760,-13.4,-10,1.9,.5],[5724,5990,12.6,30,1.9,.55],[5990,6168,10,30,2.2,.7],
 [6180,6290,-24,-11,1.6,.6],[6290,6386,-30,-12.6,3,.75],[6386,6400,-30,-13,3,.8],[6436,6480,-30,-12.4,3,.8],[6480,6580,-30,-12,3.2,.8],[6594,6640,-30,-17,2.4,.6],[6656,6880,-30,-13.4,3.4,.8],[6276,6440,10,20,1.3,.6],[6490,6600,10.4,18,1.6,.5],[6600,6790,9.4,16,1.2,.65],[6790,6880,10.6,18,2.4,.6],[6880,6986,-40,-9.6,3.4,.85],[7036,7170,-40,-10.6,2.6,.8],[7170,7360,-30,-10.4,1.7,.8],[7062,7290,12.8,40,2.2,.8],
 [4436,4506,10.5,19,2.3,.65],[4520,4600,13,24,1.7,.35],[4612,4628,12,18,4,.6],[4640,4660,12,19,4.4,.75],[4746,4800,11,17,1.5,.45],[4840,4905,11.5,19,2.2,.65],[4915,4968,11,19,1.8,.5]]

// Trees by the road, from the survey: metres along from and to, across from and to, what (2 gum, 4 pine, 8 the bent milkwoods
// and wattles), how high from and to, and how far apart. What the canopy map has in the same place makes way for them.
const TREES=[
 [2891,2891.8,-13.4,-12.6,1,8,8.6,9],[2930.4,2931.2,-13.4,-12.6,1,7.4,8,9],
 [1386,1766,-25,-12.6,8,3.8,5.8,7.5],[1824,1912,-24,-11.4,8,6,9,6.5],[1826,1908,-22,-13,2,8,11,13],[1914,1940,-20,-11,8,4,6,7],[2598,2662,-30,-18.5,2,9,12,9],[2668,2768,-26,-11.4,8,3.6,5.6,9],[3312,3316,-11.5,-11,8,3.5,3.6,9],[3322,3326,-11,-10.5,8,4.4,4.6,9],
 [3806,3882,-36,-17,2,8,11,12],[5108,5168,-34,-22,2,10,14,8],[5170,5262,-31,-18,2,11,14,7.5],[5264,5346,-44,-14.6,2,12,15,7.5],[5346,5480,-31,-17,2,10,14,8],[5480,5640,-34,-21.6,2,10,13,10],[5640,5760,-36,-23.6,2,9,12,10],[5760,5870,-34,-19.6,4,9,12,11],
 [5872,5962,-30,-17,8,5,7.6,7.5],[5704,5708,-13.4,-13,8,2.8,3,9],[6010,6016,-10.6,-10,8,5,5.2,9],[6024,6038,-13.4,-11,8,4,4.6,6],[6386,6440,-14,-10.6,8,5,6,7],[6700,6780,-22,-13,8,6,8,7],[6932,6938,-13,-12,2,11.6,12,9],[7130,7168,-20,-12,2,11,13,9],[7212,7218,-17,-16,8,6,6.2,9],
 [2628,2632,21.4,22.4,8,6.4,7,9],[3190,3266,27,30,8,3.8,4.6,16],[5110,5114,17.6,18.2,8,4,4.2,9],[5133,5137,15.8,16.4,8,4,4.2,9],[5186,5380,16,34,8,4.6,6.4,10],[5388,5426,12.6,20,2,7,9,9],[5518,5522,13,13.6,8,4.6,5,9],[5534,5538,14,14.6,8,4.8,5,9],[5733,5737,16,16.6,8,5.6,6,9],[6006,6010,13.6,14.4,2,8.6,9.2,9],
 [7226,7292,14.6,20,4,9,12,8],[7298,7362,12,18,4,10,14,8]]
const wood=TREES.flatMap(([s0,s1,a,b,kind,low,high,apart],k)=>{
 let list=[],nS=Math.max(1,Math.round((s1-s0)/apart)),nO=Math.max(1,Math.round((b-a)/apart));for(let i=0;i<nS;i++)for(let j=0;j<nO;j++){
  let s=s0+(i+.15+.7*hash(k+i*3.1,j+.4))*(s1-s0)/nS,o=a+(j+.15+.7*hash(j+k*1.7,i+.8))*(b-a)/nO,[x,z]=road.at(s,o),h=low+(high-low)*hash(x,z);if(nS*nO>3&&hash(z,x)>.86)continue
  list.push([x,z,kind,h,h*(kind===2?.42+.12*hash(x+1,z):kind===4?.55+.2*hash(x+1,z):.95+.35*hash(x+1,z))])}
 return list})
CITY.local.push((area,i,j,data)=>{
 let here=road.owns(area,i,j)?wood.filter(([x,z])=>Math.floor(x/500)===i&&Math.floor(z/500)===j):[]
 if(data.trees)data.trees=data.trees.filter(([x,z])=>{let n=near(x,z);return !n||!TREES.some(([a,b,c,d])=>n[0]>a-3&&n[0]<b+3&&n[1]>c-3&&n[1]<d+3)})
 if(here.length)(data.trees??=[]).push(...here)})

// ---------------------------------------------------------------- shapes
// Plants shrink away towards the end of their reach, and those that stand for them further off grow there.
const EDGE=REACH-14,fading=(leaf,inward)=>{
 let m=lit(leafMat(leaf.map)),was=m.onBeforeCompile;m.onBeforeCompile=s=>{was(s);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  {float off=distance((modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xz,cameraPosition.xz);transformed*=${inward?`1.-smoothstep(${EDGE-8}.,${EDGE+6}.,off)`:`smoothstep(${EDGE-14}.,${EDGE}.,off)*(1.-smoothstep(${FAR-40}.,${FAR}.,off))`};}`)}
 m.customProgramCacheKey=()=>'fynbos'+inward;return m}
const scrubNear=fading(scrubLeaf,true),bushNear=fading(bushLeaf,true)
const low=[mass(scrubNear,{sides:7,rings:3,cards:9,size:.55,lump:.2}),mass(scrubNear,{sides:7,rings:3,cards:9,size:.5,lump:.24})],lowFar=mass(scrubNear,{sides:6,rings:2,cards:2,size:.6,lump:.2})
const clump=mass(fading(scrubLeaf,false),{sides:6,rings:2,cards:0,lump:.3})
const round=mass(bushNear,{sides:9,rings:4,cards:22,size:.36,lump:.2}),roundFar=mass(bushNear,{sides:7,rings:3,cards:5,size:.42,lump:.2})
const tall=mass(bushNear,{sides:11,rings:5,cards:30,size:.27,lump:.25,grain:.94}),tallFar=mass(bushNear,{sides:8,rings:3,cards:6,size:.36,lump:.25,grain:.9}) // above 2 m, with leaves no larger
// grass: thin blades, green at the foot and dry at the tip, on three crossed cards
const blades=(()=>{
 let cv=document.createElement('canvas');cv.width=256;cv.height=128;let b=cv.getContext('2d')
 for(let i=0;i<230;i++){let x=26+204*next(),h=(52+72*next())*(1-.55*(x/128-1)**2),lean=(next()-.5)*40+(x-128)*.16,g=b.createLinearGradient(0,128,0,128-h);g.addColorStop(0,'#3f4220');g.addColorStop(.5,['#6c6d3c','#7b7746','#5f6634'][i%3]);g.addColorStop(1,['#a89c6b','#978d5c','#b8ab7d'][i%3]);b.fillStyle=g
  b.beginPath();b.moveTo(x-3.4,128);b.quadraticCurveTo(x+lean*.2,128-h*.6,x+lean,128-h);b.quadraticCurveTo(x+lean*.2+3.6,128-h*.6,x+3.4,128);b.fill()}
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 let p=[],n=[],u=[],c=[];for(let k=0;k<3;k++){let a=k*PI/3,x=.5*cos(a),z=.5*sin(a);for(let [s,y] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){p.push(x*s,y-.04,z*s);n.push(0,1,0);u.push((s+1)/2,y);let q=.6+.4*y;c.push(q,q,q)}}
 let g=new T.BufferGeometry();for(let [k,a,s] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));materials.set(g,lit(leafMat(t)));foliageSet.add(g);return g})()

// ---------------------------------------------------------------- where it grows
// how green the ground is in the satellite picture, 0 for bare earth and brown scrub to 1 for a ravine, and how bright
let photo=null;const PX=-7300,PZ=5200,PW=472,PH=792
function seen(x,z){
 if(!photo){let im=groundPhoto.value.image;if(!im?.width)return [.5,.3]
  let cv=document.createElement('canvas');cv.width=PW;cv.height=PH;let b=cv.getContext('2d',{willReadFrequently:true});b.drawImage(im,-(PX-HX)/HC,-(PZ-HZ)/HC);photo=b.getImageData(0,0,PW,PH).data}
 let i=clamp(Math.round((x-PX)/HC),0,PW-1),j=clamp(Math.round((z-PZ)/HC),0,PH-1),k=4*(j*PW+i),[r,g,b]=[photo[k],photo[k+1],photo[k+2]]
 return [smooth(-12,8,g-r),(r+g+b)/765]}
// from Bakoven to the first homes of Hout Bay, which lie beside the road from Suikerbossie on, first on the mountain's side
const NORTH=5420,SOUTH=10835,mine=(x,z)=>x<-1050&&x>-4800&&z>NORTH&&(z<10150||z<SOUTH&&x<-3215)||south(x,z)
// Karbonkelberg, Suther Peak, the Sentinel and the slopes above Sandy Bay, and Constantiaberg above its woods and farms: all
// inside their outline, except faces of rock. Which squares of 14 m those are is worked out when somebody first comes near.
const WILD=[['karbonkelberg',[-7216,10560,-3530,16150],-9],['constantiaberg',[-2016,10480,3710,17000],190]].map(([name,box,from])=>({name,box,from,w:Math.ceil((box[2]-box[0])/14),h:Math.ceil((box[3]-box[1])/14),ours:null}))
function south(x,z){return WILD.some(m=>within(m,x,z))}
function within(m,x,z){let {box,w,h}=m
 if(x<box[0]||x>=box[2]||z<box[1]||z>=box[3])return false
 if(!m.ours){m.ours=new Uint8Array(w*h);for(let g of CITY.grounds)if(g.name===m.name)for(let p of [g.edge,...g.more||[]])for(let j=0;j<h;j++){ // along each row, from crossing to crossing
  let Z=box[1]+(j+.5)*14,at=[];for(let i=0,k=p.length-1;i<p.length;k=i++){let [a,b]=p[i],[c,d]=p[k];if(b>Z!==d>Z)at.push(a+(Z-b)/(d-b)*(c-a))}
  at.sort((a,b)=>a-b);for(let i=0;i+1<at.length;i+=2)for(let k=Math.max(0,Math.ceil((at[i]-box[0])/14-.5));k<w&&box[0]+(k+.5)*14<at[i+1];k++)m.ours[j*w+k]=1}}
 return m.ours[Math.floor((z-box[1])/14)*w+Math.floor((x-box[0])/14)]===1&&(m.from<0||gnd(x,z)>m.from+25*noise(x,z,60))}
// up on those mountains, in the wind, it stays low. 1 for bush as high as beside the road
const short=(x,z,y)=>south(x,z)?mix(.8,.36,smooth(30,260,y)):1
const face=(x,z)=>hypot(gnd(x+1.5,z)-gnd(x-1.5,z),gnd(x,z+1.5)-gnd(x,z-1.5))/3>1.15+.5*hash(z,x)
const ramp=road.ramp
// what may stand at a place: null for nothing, or [what: 0 grass only, 1 anything, 2 low scrub on a bank of earth; metres
// along the road, across it]
function allowed(x,z,y,n=near(x,z)){
 if(y<SEA+2.2||road.stone(x,z,.35))return null
 if(n){let [s,o]=n,side=o<0?1:2,off=Math.abs(o)-ramp(road.wide,s,side);if(off<.22)return null
  let c=o<0&&cutting(s);if(c&&off>.75){let d=-o;if(c.flat>.5&&d<c.crest+.5||c.wall>.5&&d<c.foot+.4||c.bank>.5&&d<c.edge+1.35)return null;if(d>c.foot-.2&&d<c.crest+.2&&c.high>c.rubble+1.2)return c.rock<.62?[2,s,o]:null}
  if(o>0&&road.laybys.some(([a,b,far])=>s>a&&s<b&&o<far+.5))return null
  if(road.low.some(([a,b,w])=>w*o>0&&Math.abs(o)<Math.abs(w)+.6&&s>a&&s<b))return [0,s,o] // between the road and a parapet
  if(road.mine(s)&&off<ramp(road.verge,s,side))return road.open(s,o<0?-1:1)?null:[0,s,o]}
 if(n&&littered(...n)&&hash(x+7,z)>.12)return [0,...n]
 if(roadAt(x,z)[0]<(n&&road.mine(n[0])?.6:1.6)||houseAt(x,z)||CITY.clearing?.(x,z)||CITY.paved?.(x,z,.6)||!n&&south(x,z)&&face(x,z))return null
 return [1,n?n[0]:null,n?n[1]:0]}

// Under the gums lies only what falls from them: metres along from and to, across from and to
const LITTER=[[5264,5344,-44,-7],[5984,6170,-60,-8]],littered=(s,o)=>LITTER.some(q=>s>q[0]&&s<q[1]&&o>q[2]&&o<q[3])
const bandAt=(s,o)=>BUSHES.find(q=>s>q[0]&&s<q[1]&&o>q[2]&&o<q[3])

const tiles=new Map,up=new T.Vector3(0,1,0),turned=new T.Quaternion,lean=new T.Quaternion,slope=new T.Vector3,M=new T.Matrix4,at_=new T.Vector3,size_=new T.Vector3,C=new T.Color
function plant(list,x,y,z,w,h,turn,tilt,r,g,b){ // tilt: how far it follows the slope of the ground
 slope.set(gnd(x-.7,z)-gnd(x+.7,z),1.4,gnd(x,z-.7)-gnd(x,z+.7)).normalize().lerp(up,1-tilt).normalize()
 lean.setFromUnitVectors(up,slope).multiply(turned.setFromAxisAngle(up,turn));M.compose(at_.set(x,y,z),lean,size_.set(w,h,w));list.m.push(...M.elements);list.c.push(r,g,b)}
const batch=()=>({m:[],c:[]})
function grow(i,j){
 let scrub=[batch(),batch()],bushes=batch(),big_=batch(),X=i*SIZE,Z=j*SIZE,n=Math.round(SIZE/PITCH)
 if(mine(X,Z)||mine(X+SIZE,Z+SIZE)){
  // round bushes first, so that the scrub keeps out of them
  let stood=[]
  for(let a=0;a<8;a++)for(let b=0;b<8;b++){
   let x=X+(a+.1+.8*hash(X+a,Z-b))*3,z=Z+(b+.1+.8*hash(Z+b,X-a))*3,y=gnd(x,z),ok=allowed(x,z,y);if(!ok||ok[0]!==1||!mine(x,z))continue
   let band=ok[1]!==null&&bandAt(ok[1],ok[2]),k=hash(x,z),[green,light]=seen(x,z),high
   if(band){if(k>band[5])continue;high=band[4]*(.75+.5*hash(z,x))}
   else{if(ok[1]!==null&&ok[1]>3900&&ok[1]<4968&&Math.abs(ok[2])<30?k>.02:k>.03+.22*green*smooth(.4,.7,noise(x,z,30)))continue;high=(1+1.5*hash(z,x)*(.5+green))*short(x,z,y)}
   let w=high*(1.25+.4*hash(x+1,z)),t=.8+.45*hash(x,z+2),dry=hash(z+3,x),grey=smooth(.45,.7,noise(x+300,z,16)+.3*(dry-.5));plant(high>2?big_:bushes,x,y-.12*high,z,w,high*1.08,k*40,.25,t*mix(mix(.98,1.3,dry),1.42,grey),t*mix(mix(1,1.05,dry),1.22,grey),t*mix(mix(.85,.95,dry),1.5,grey));stood.push([x,z,w*.42])}
  // the rubble at the foot of a cutting is grown over with it
  let by=near(X+SIZE/2,Z+SIZE/2),D=CITY.small?.42:.24;if(by)for(let q=Math.ceil((by[0]-18)/D);q<(by[0]+18)/D;q++){
   let s=q*D,c=road.mine(s)&&cutting(s);if(!c||c.flat>.2||c.wall>.2||c.bank>.2)continue
   let from=c.edge+ramp(road.verge,s,1)*.9,o=-from-(c.foot+.6-from)*hash(q,7),[x,z]=road.at(s,o);if(x<X||z<Z||x>=X+SIZE||z>=Z+SIZE||hash(q,9)>.35+.8*noise(x,z,5)||stood.some(p=>hypot(p[0]-x,p[1]-z)<p[2]*.8))continue
   let k=hash(q,11),w=.42+.6*k*k,t=.95+.5*hash(q,13),tint=k<.3?[1.22,1.12,.86]:k<.55?[1.12,1.2,1]:[1.02,1.2,.74];plant(scrub[q&1],x,gnd(x,z)-.05,z,w,w*(.5+.3*hash(q,15)),k*50,.6,t*tint[0],t*tint[1],t*tint[2])}
  for(let a=0;a<n;a++)for(let b=0;b<n;b++){
   let x=X+(a+hash(X+a*3,Z+b))*PITCH,z=Z+(b+hash(Z+b*3,X+a))*PITCH,y=gnd(x,z),k=hash(x,z);if(!mine(x,z))continue
   by=near(x,z);let [green,light]=by&&Math.abs(by[1])<24?[.62,.3]:seen(x,z),patch=noise(x,z,11),cover=mix(.70,.97,smooth(.22,.55,patch+.25*green))*mix(1,.55,smooth(.36,.55,light));if(k>cover)continue // the picture has the tar and the cuttings in it
   let ok=allowed(x,z,y,by);if(!ok||!ok[0]||stood.some(q=>hypot(q[0]-x,q[1]-z)<q[2]))continue
   let bank=ok[0]===2;if(bank){if(k>.34*cover)continue;y+=road.face(ok[1],-ok[2])}
   let salt=smooth(SEA+16,SEA+3,y),off=ok[1]===null?9:Math.abs(ok[2])-8,big=hash(z,x)**1.7*mix(1,.4,salt)*mix(.55,1,smooth(0,5,off)),w=PITCH/1.5*(bank?.7:1.22)*(.75+1.15*big)*(1+.25*green),h=w*(bank?.42+.3*hash(x+2,z):.36+.26*hash(x+2,z)),k2=.35+.65*short(x,z,y);w*=k2;h*=k2
   let kind=hash(z+5,x),t=.72+.5*hash(x,z+7),tint=kind<.10+.08*(1-green)?[1.34,1.12,.92]:kind<.34?[1.14,1.24,1.12]:kind<.5+.45*green?[.78,1.12,.62]:[1.04,1.18,.8] // dry, grey, green and olive
   plant(scrub[k*1e4&1],x,y-.05*h,z,w,h,k*60,.8,t*tint[0],t*tint[1],t*tint[2])}}
 let made=[];for(let [list,g,far] of [[scrub[0],low[0],lowFar],[scrub[1],low[1],lowFar],[bushes,round,roundFar],[big_,tall,tallFar]])if(list.m.length){
  let o=new T.InstancedMesh(g,materials.get(g),0);o.count=list.m.length/16;o.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(list.m),16);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(list.c),3)
  o.receiveShadow=true;o.userData.still=true;o.userData.solid=false;o.userData.near=g;o.userData.far=far;o.matrixAutoUpdate=false;o.computeBoundingSphere();S.add(o);made.push(o)}
 return {x:X+SIZE/2,z:Z+SIZE/2,made,grass:null}}
// a square of the slope further off
function growWide(i,j){
 let list=batch(),X=i*WIDE,Z=j*WIDE,n=Math.round(WIDE/APART)
 for(let a=0;a<n;a++)for(let b=0;b<n;b++){
  let x=X+(a+hash(X+a*5,Z+b))*APART,z=Z+(b+hash(Z+b*5,X+a))*APART;if(!mine(x,z))continue
  let [green,light]=seen(x,z),k=hash(x,z+3);if(k>mix(.76,.99,smooth(.2,.55,noise(x,z,14)+.3*green))*mix(1,.5,smooth(.36,.55,light)))continue
  let y=gnd(x,z),ok=allowed(x,z,y);if(!ok||ok[0]!==1)continue
  let band=ok[1]!==null&&k<.95&&bandAt(ok[1],ok[2]),big=hash(z,x)**2,w=(2.9+2.6*big+1.2*green)*(band?1+.12*band[4]:1),t=.66+.42*hash(x,z+7),dry=hash(z+5,x);plant(list,x,y-.15,z,w,band?band[4]*(.7+.4*hash(x+2,z)):w*(.28+.15*hash(x+2,z))*(.3+.7*short(x,z,y)),k*60,.85,t*mix(.86,1.24,dry),t*mix(1.02,1.1,dry),t*mix(.66,.86,dry))}
 let made=[];if(list.m.length){let o=new T.InstancedMesh(clump,materials.get(clump),0);o.count=list.m.length/16;o.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(list.m),16);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(list.c),3);o.receiveShadow=true;Object.assign(o.userData,{still:true,solid:false});o.matrixAutoUpdate=false;o.computeBoundingSphere();S.add(o);made.push(o)}
 return {x:X+WIDE/2,z:Z+WIDE/2,made}}
function turf(t){ // blades of grass, only right beside the player
 let list=batch(),X=t.x-SIZE/2,Z=t.z-SIZE/2,P=CITY.small?1.5:.95,n=Math.round(SIZE/P)
 // longer grass where the mown verge ends
 let by=near(t.x,t.z);if(by)for(let q=Math.ceil((by[0]-19)*2);q<(by[0]+19)*2;q++)for(let side of [-1,1]){
  let s=q/2;if(!road.mine(s))continue
  let k=hash(q,side),o=side*(ramp(road.wide,s,side<0?1:2)+ramp(road.verge,s,side<0?1:2)*(.75+.5*k)),[x,z]=road.at(s,o);if(x<X||z<Z||x>=X+SIZE||z>=Z+SIZE||hash(side+q,3)>.35+.8*noise(x,z,5))continue
  let y=gnd(x,z),ok=allowed(x,z,y,[s,o]);if(!ok)continue
  let h=.14+.26*hash(q,side+5),w=.35+.35*hash(q,side+9),v=.9+.45*hash(q,side+2);plant(list,x,y,z,w,h,k*50,.7,v*.98,v*1.06,v*.78)}
 for(let a=0;a<n;a++)for(let b=0;b<n;b++){
  let x=X+(a+hash(X+a*7,Z+b*2))*P,z=Z+(b+hash(Z+b*7,X+a*2))*P;if(!mine(x,z))continue
  let y=gnd(x,z),ok=allowed(x,z,y);if(!ok||!ok[0])continue
  let k=hash(x,z+11);if(k>(ok[0]===2?.14:.34)*(.5+noise(x,z,7)))continue
  if(ok[0]===2)y+=road.face(ok[1],-ok[2])
  let h=.22+.3*hash(z,x),w=.34+.42*hash(x+4,z),v=.8+.4*hash(z,x+6);plant(list,x,y,z,w,h,k*40,.6,v,v*1.02,v*.88)}
 if(!list.m.length)return []
 let o=new T.InstancedMesh(blades,materials.get(blades),0);o.count=list.m.length/16;o.instanceMatrix=new T.InstancedBufferAttribute(new Float32Array(list.m),16);o.instanceColor=new T.InstancedBufferAttribute(new Float32Array(list.c),3);o.receiveShadow=true;o.userData.still=true;o.userData.solid=false;o.matrixAutoUpdate=false;o.computeBoundingSphere();S.add(o);return [o]}
const drop=list=>{for(let o of list){S.remove(o);o.dispose()}}

let was=null,wanted=[],wider=[];const wides=new Map
// called for each frame. Grows a square or two at a time, or all of them at once for someone who has just been put down here.
CITY.fynbos=(x,z)=>{
 let i=Math.floor(x/SIZE),j=Math.floor(z/SIZE),R=Math.ceil(REACH/SIZE),far=t=>hypot(t.x-x,t.z-z)
 if((x>-1050+FAR||x<-4800-FAR||z<NORTH-FAR||z>SOUTH+FAR)&&WILD.every(({box:b})=>x<b[0]-FAR||x>b[2]+FAR||z<b[1]-FAR||z>b[3]+FAR)){if(tiles.size||wides.size){for(let t of tiles.values()){drop(t.made);drop(t.grass||[])}for(let t of wides.values())drop(t.made);tiles.clear();wides.clear();was=null}return}
 let jump=!was||hypot(was[0]-x,was[1]-z)>60
 if(jump||i!==was[2]||j!==was[3]){
  wanted=[];for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++){let k=(i+a)+','+(j+b),d=hypot((i+a+.5)*SIZE-x,(j+b+.5)*SIZE-z);if(d<REACH+SIZE*.5&&!tiles.has(k))wanted.push([d,k,i+a,j+b])}
  wanted.sort((a,b)=>b[0]-a[0])
  for(let [k,t] of tiles)if(far(t)>REACH+SIZE*1.6){drop(t.made);drop(t.grass||[]);tiles.delete(k)}
  wider=[];let I=Math.floor(x/WIDE),J=Math.floor(z/WIDE),Q=Math.ceil(FAR/WIDE);for(let a=-Q;a<=Q;a++)for(let b=-Q;b<=Q;b++){let k=(I+a)+','+(J+b),d=hypot((I+a+.5)*WIDE-x,(J+b+.5)*WIDE-z);if(d<FAR+WIDE*.6&&!wides.has(k))wider.push([d,k,I+a,J+b])}
  wider.sort((a,b)=>b[0]-a[0]);for(let [k,t] of wides)if(far(t)>FAR+WIDE*1.5){drop(t.made);wides.delete(k)}}
 was=[x,z,i,j]
 let until=performance.now()+(jump?400:2.5);while(wanted.length&&performance.now()<until){let [,k,a,b]=wanted.pop();if(!tiles.has(k))tiles.set(k,grow(a,b))}
 for(let n=0;wider.length&&!wanted.length&&(jump||!n);n++){let [,k,a,b]=wider.pop();if(!wides.has(k))wides.set(k,growWide(a,b))}
 let turfs=jump?99:1
 for(let t of tiles.values()){
  let d=far(t),close=d<CLOSE+SIZE*.6
  for(let o of t.made){o.geometry=close?o.userData.near:o.userData.far;o.castShadow=close}
  if(d<GRASS+SIZE*.5){if(!t.grass&&turfs){turfs--;t.grass=turf(t)}}else if(t.grass&&d>GRASS+SIZE){drop(t.grass);t.grass=null}}}
Object.assign(CITY.fynbos,{mine,tiles,wides})
// the shrubs that stand about on the other mountains, see plantScrub() in index.html
{let g=mass(lit(leafMat(scrubLeaf.map)),{sides:7,rings:3,cards:8,size:.5,lump:.22}),o=scrub.sets[0];o.geometry=g;o.material=materials.get(g)}
}
