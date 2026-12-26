'use strict' // keeps the names of the functions below out of the game's own
// Paradise Road in Newlands, from Union Avenue down to Edinburgh Drive: the trees and kerbs of the grass strip in the middle,
// and the walls, hedges, fences and gates on both sides, stretch by stretch. Set out by eye from Street View (October 2026) and
// from aerial pictures; heights are estimates. None of the pictures are in the game.
// The strip itself, the lanes and the paint are in the tables of the squares, laid by tools/medians.py.
// Places are given as s, metres from Union Avenue, and d, metres from the middle to the south-west (north-east is negative).
{
// every ten metres: x and z of the middle, and how far it is to the outer kerb
const MID=[[5874.8,6761.9,11.6],[5879.1,6770.8,11.6],[5883,6780,11.5],[5886.7,6789.3,11.6],[5890.5,6798.6,11.6],[5894.2,6807.9,11.7],[5898.2,6817.1,11.8],[5902.4,6826.1,11.8],[5906.9,6835,11.5],[5912.1,6843.6,11.1],[5917.8,6851.8,10.9],[5924.1,6859.5,11],[5930.7,6867.1,10.8],[5937.7,6874.2,10.7],[5945.2,6880.8,10.4],[5953,6887,10.1],[5961.4,6892.5,10.5],[5970,6897.6,10.4],[5978.6,6902.7,10.2],[5987.4,6907.4,10.1],[5996.3,6911.9,10.1],[6005.3,6916.5,10.1],[6014.2,6920.9,10],[6023.2,6925.3,10.1],[6032.2,6929.7,10.2],[6041.1,6934.2,10.2],[6050.1,6938.6,10.3],[6059.1,6943,10.4],[6068,6947.4,10.5],[6077,6951.8,10.6],[6086,6956.3,10.6],[6094.9,6960.9,10.5],[6103.7,6965.5,10.4],[6112.6,6970,10.3],[6121.5,6974.7,10.2],[6130.2,6979.6,10.2],[6139,6984.4,10.2],[6147.6,6989.4,10.3],[6156.2,6994.5,10.3],[6164.6,6999.9,10.2],[6173,7005.4,10.2],[6181.4,7010.8,10.2],[6189.7,7016.3,10.1],[6197.9,7022.1,10.1],[6206,7028,10.1],[6214.1,7033.8,10.1],[6222.3,7039.6,10.1],[6230.1,7045.8,10.2],[6237.8,7052.2,10.4],[6245.4,7058.7,10.4],[6253.1,7065.1,10.5],[6260.6,7071.7,10.5],[6268,7078.4,10.3],[6275.4,7085.1,10.2],[6282.8,7091.9,10.1],[6289.9,7098.9,10.1],[6296.6,7106.3,10.3],[6302.6,7114.3,10.5],[6307.9,7122.8,10.9],[6312.4,7131.7,11.2],[6316.2,7141,11.4],[6319.1,7150.5,11.5],[6321.1,7160.3,11.5],[6322.3,7170.3,11.4],[6322.4,7180.2,11.4]]
const near=s=>{let i=clamp(Math.floor(s/10),0,MID.length-2);return [i,s/10-i]},mix=(a,b,t)=>a+(b-a)*t
const ahead=i=>{let a=MID[Math.max(0,i-1)],b=MID[Math.min(MID.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/l,(b[1]-a[1])/l]}
const frame=s=>{let [i,t]=near(s),a=ahead(i),b=ahead(i+1),u=mix(a[0],b[0],t),v=mix(a[1],b[1],t),l=hypot(u,v);return [mix(MID[i][0],MID[i+1][0],t),mix(MID[i][1],MID[i+1][1],t),u/l,v/l]}
const spot=(s,d)=>{let [x,z,u,v]=frame(s);return [x-v*d,z+u*d]},kerb=s=>{let [i,t]=near(s);return mix(MID[i][2],MID[i+1][2],t)}
const back=(x,z)=>{let best=[1e9];for(let i=1;i<MID.length;i++){let [a,b]=MID[i-1],[c,e]=MID[i],t=clamp(((x-a)*(c-a)+(z-b)*(e-b))/((c-a)**2+(e-b)**2),0,1),l=hypot(x-a-t*(c-a),z-b-t*(e-b));if(l<best[0])best=[l,(i-1+t)*10,(x-a)*-(e-b)+(z-b)*(c-a)>0?l:-l]}return best.slice(1)}
const K=CITY.kit([0,0],[1,0],{sparse:1}),PIECES=[]

// ---------------------------------------------------------------- the strip
// the same edges as in tools/medians.py
const GRASS=[[[21,-1,.4],[23,-2,1],[28,-2.6,1.2],[60,-2.9,1.5],[120,-2.6,1.5],[175,-2.8,1.3],[240,-2.2,1.4],[300,-2,1.5],[360,-2,1.9],[430,-2,1.6],[466,-1.9,1.5],[471,-1.5,1.1],[473,-.8,.4]],
 [[497,-1.2,-.4],[499,-1.7,.1],[504,-2.1,.6],[520,-2.6,1.2],[560,-3.3,1.5],[590,-3.8,2.8],[620,-4,3.4],[625,-3.4,2.8],[627,-2,1.4]]]
const painted=s=>s<78||s>466&&s<512||s>596 // black and white by the junctions, bare concrete between them
const BLACK=0x26282a,CHALK=0xe9e7df,STONE=0x9b978d
function edging(points,paint){ // kerbstones along a line
 for(let i=1;i<points.length;i++){let [x,z]=points[i-1],[u,v]=points[i],l=hypot(u-x,v-z);box(paint?i%2?BLACK:CHALK:STONE,(x+u)/2,.05,(z+v)/2,.17,.24,l+.02,0,Math.atan2(u-x,v-z))}}
for(let strip of GRASS){
 let ring=[],side=k=>{for(let i=1;i<strip.length;i++){let a=strip[i-1],b=strip[i],n=Math.max(1,Math.round((b[0]-a[0])/(painted((a[0]+b[0])/2)?1:3)));for(let j=0;j<n;j++)ring.push([mix(a[0],b[0],j/n),mix(a[k],b[k],j/n)])}ring.push([strip.at(-1)[0],strip.at(-1)[k]])}
 side(1);let there=ring;ring=[];side(2);ring=[...there,...ring.reverse()];ring.push(ring[0])
 for(let i=0;i<ring.length-1;i+=12){let part=ring.slice(i,i+13),m=part[part.length>>1];PIECES.push([...spot(...m),22,()=>edging(part.map(q=>spot(...q)),painted(m[0]))])}}
// [s, d, height, width] of the trees on it. Most are oaks and planes that have been cut back many times
const ROW=[[32,-.6,10.5,9],[53,-.7,9,8],[74,-.6,11,10],[84,-.4,10,9],[108,-.5,11.5,10],[131,-.3,9.5,9],[155,-.7,9,8],[183,-.6,8.5,7],[209,-.4,11,10],[241,-.3,13,13],[256,-.4,8.5,7],[270,-.2,7.5,5.5],[278,-.3,7.5,5.5],[287,-.2,8.5,6.5],[296,-.3,7.5,5.5],[304,-.2,7,5],[311,-.2,8,6],[332,0,9,8],[353,.1,8,6.5],[374,0,10.5,10],[401,-.1,10,9],[441,-.2,12,11],[466,-.2,6.5,4.5],
 [519,-.7,9.5,9],[526,-.7,8.5,7],[543,-.9,8,6.5],[551,-1,7.5,5.5],[559,-1,9.5,8.5],[567,-1,9,7.5],[575,-.9,9.5,8],[583,-.8,9,7.5],[595,-.6,8.5,6.5],[612,-.5,10.5,10]]
// and of the larger ones beside the road
const BESIDE=[[14,-17,14,13],[27,-18,16,15],[44,-17.5,13,12],[60,-15.5,11,9],[78,-15.2,15,14],[90,-17.5,12,12],[113,-16.5,13,12],[123,-16,11,10],[151,-15.2,15,16],[168,-15.6,14,14],[197,-15.4,14,14],[209,-15.2,14,13],[241,-16.5,12,11],[283,-16.2,11,9],[322,-16.4,11,10],[482,-16.5,13,11],[491,-17,14,12],[500,-17.5,13,11],[509,-18,12,11],[518,-18.6,13,12],[528,-19,14,12],[538,-20,12,11],
 [36,15.6,9,8],[48,15.4,8,7],[58,16,9,8],[72,14.6,8,7],[140,16.6,10,9],[153,12,14,12],[164,12,14,12],[169,16.4,12,10],[204,15.6,15,15],[232,15.6,13,13],[262,16,12,11],[286,16.4,11,10],[300,16.2,9,8],[352,16,9,8],[383,12,15,15],[404,15.8,13,12],[417,16,15,15],[429,16,13,12],[446,15.8,13,12],[461,16,14,13],[514,17,10,9],[632,16.4,13,13],[640,18,12,12]]
const PALMS=[[357,15.4,9],[455,14.8,9.5],[509,16.6,8.5],[420,-19,8]],GUMS=[[507.5,24,19,9],[508,30,21,10],[508.5,36,20,9],[509,42,19,9]]

// ---------------------------------------------------------------- the sides
// runs along the pavement as [s, how far behind the kerb, kind, how it is built], the kinds of CITY.kit. A pair of numbers in
// brackets is a place given as [s, d] instead
const WHITE=0xeceae3,PRECAST=0xb5b2a8,CHARCOAL=0x54585c,BRICKS=0xe6e3da,LEAVES=0x4f6d2f
const ivy=(h=1.9,col=PRECAST)=>['wall',{h,col,cap:col,ivy:h+.05}],hedge=(h=2,t=.8)=>['hedge',{h,t,col:LEAVES}],white=(h=1.8)=>['wall',{h,col:WHITE,cap:WHITE}],precast=(h=1.9,col=PRECAST)=>['wall',{h,t:.1,col,cap:col,piers:2.6}]
const pale=['fence',{h:1.9,t:.03,col:0x8f9693,type:17,plain:1}],bars=(h=1.7,col=0x23282a)=>['bars',{h,col}],gate=(h=1.8,col=0x3b2c22,more={})=>['gate',{h,col,...more}],door=(col=0x2f4a44)=>['gate',{h:1.9,col}],open=['open']
const SIDES=[
 // north-east, from the corner of Newlands Avenue to the gardens of Barmbeck Avenue
 [[[6,-24.5],...ivy(1.7)],[[30,-23],...ivy(1.7)],[[60,-20.5],...ivy(1.7)],[[78,-18.4],...ivy(1.8)],[[93,-14],...ivy(1.8)],[95.5,3,...gate(1.8,0x4b3529,{pier:WHITE})],[99.5,3,...white()],[116,3,...white(1.6)],[133,3.1,...ivy(2.1)],[162,3.1,...ivy(2)],[190,3.1,...precast()],[214,3.1,...precast(1.8)],[237,3.1,...gate(1.6,0x23282a,{type:17,pier:WHITE})],
  [243,3.1,...hedge(1.2)],[262,3.1,...white(1.7)],[287,3.1,...door(0x3f4447)],[288.4,3.1,...white(1.7)],[301,3.1,...precast(1.8,WHITE)],[326,3.1,...gate(2.1,0x2c211b,{pier:0xa58a72})],[334,3.1,...['wall',{h:1.8,col:0xdccfc2}]],[350.4,3.1,...white(1.7)],[[369.6,-14]]],
 // the hedge between Barmbeck Avenue's gardens and the filling station
 [[[448.4,-13.7],...ivy(2.3)],[[455,-13.8],...gate(1.9,0x3b2c22,{pier:PRECAST})],[[459,-13.8],...ivy(2.3)],[[476,-14],...ivy(2.3)],[[494,-14],...ivy(2.4)],[[512,-15.5],...ivy(2.4)],[[528,-17.6],...ivy(2.3)],[[543,-18.6]]],
 // south-west: a small sports club behind palisades, the railing above Upper Paradise Road, and the houses down to the Boshof gates
 [[[60,20.5],...pale],[[30,25],...pale],[[23,14.8],...pale],[42,3.2,...pale],[[62,14.6],...pale],[[60,20.5]]],
 [[[62,14.6],...['bars',{h:1,col:0x8c9392}]],[[80,13.6],...['bars',{h:1,col:0x8c9392}]],[[104,12.2],...['bars',{h:1,col:0x8c9392}]],[[124,12],...white(1.2)],[134,2.4,...white(1.7)],[143,2.6,...ivy(1.9,BRICKS)],[156,2.6,...['wall',{h:1.9,col:BRICKS,brick:1}]],[166,2.6,...gate(2,0x33302c)],[169.4,2.6,...['mesh',{h:2.1,col:0x22262a}]],[174,2.6,...hedge(2.1)],[196,3,...bars(1.8)],[204,3,...bars(1.8)],[212,3,...white(2.2)],[[211.8,15.2],...white(2.2)],[[208.8,28.6]]],
 [[[222.4,27.4],...white(2.2)],[[223.6,14.6],...white(2.2)],[227,3,...precast(1.7,0x7d6a55)],[244,3,...precast()],[262,3,...precast(1.9,CHARCOAL)],[287,3,...hedge(2.2)],[306,2.8,...hedge(1.9)],[[326,13],...hedge(1.9)],[[327.6,19]]],
 [[[342.4,19],...white(1.6)],[[341.6,13.3],...white(1.6)],[350,3.1,...white(1.6)],[363,3.1,...gate(1.7,0x24282b,{type:17})],[367.6,3.1,...['wall',{h:1.9,col:BRICKS,brick:1}]],[374,3.1,...ivy(1.9,BRICKS)],[383,3.1,...door()],[384.4,3.1,...precast(1.9,WHITE)],[397,3.1,...hedge(1.9)],[414,3.1,...hedge(1.7)],[431,3.1,...['wall',{h:1.7,col:0x8b9aa6}]],[452,3.1,...['wall',{h:1.8,col:CHARCOAL}]],[[475,14],...['wall',{h:1.8,col:CHARCOAL}]],[[477,24]]],
 [[[506,26],...white(1.8)],[[509,13.8],...white(1.8)],[528,3.1,...gate(1.8,WHITE)],[533,3.1,...['wall',{h:1.9,col:0x8c8d8b}]],[543,3.1,...['gate',{h:1.9,col:WHITE}]],[544.4,3.1,...['wall',{h:1.9,col:0x8c8d8b}]],[[557,13.6],...['wall',{h:1.9,col:0x8c8d8b}]],[[561,17.5]]],
]
const place=q=>Array.isArray(q[0])?[spot(...q[0]),q.slice(1)]:null
const LINES=SIDES.map((run,k)=>{let e=k<2?-1:1;return run.flatMap((q,i)=>{
 let [p,how]=place(q)||[spot(q[0],e*(kerb(q[0])+q[1])),q.slice(2)],next=run[i+1],out=[[...p,...how]]
 // the road bends, so a long run is bent with it
 if(next&&!Array.isArray(q[0])&&!Array.isArray(next[0])&&how[0]!=='gate'){let n=Math.ceil((next[0]-q[0])/9);for(let j=1;j<n;j++){let s=mix(q[0],next[0],j/n);out.push([...spot(s,e*(kerb(s)+mix(q[1],next[1],j/n))),...how])}}
 return out})})
for(let l of LINES)for(let [p,r,fn] of K.parts(l))PIECES.push([p[0],p[1],r+2,fn])
const LONG=LINES.flatMap(l=>l.slice(1).map((q,i)=>[l[i][0],l[i][1],q[0],q[1],l[i][2]])),off=(x,z)=>Math.min(...LONG.map(([a,b,c,d])=>{let t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2||1),0,1);return hypot(x-a-t*(c-a),z-b-t*(d-b))}))

// ---------------------------------------------------------------- small things
// round blue "keep left" signs on the noses, and wooden posts round the lawns of the junction with Edinburgh Drive
function keepLeft(s,d,way){let [x,z,u,v]=frame(s),[a,b]=spot(s,d);pole(0x9aa09f,a,1.1,b,.07,2.2,.07);let r=Math.atan2(u*way,v*way);disc(a+u*way*.06,2.05,b+v*way*.06,r);furniture.push([a,b,a,b,.08,false])}
const disc=(x,y,z,r)=>{let q=(w,h)=>{let l=[];for(let i=0;i<8;i++){let a=(i+.5)*PI/4;l.push([w*cos(a),h*sin(a)])}return l},g=gnd(x,z),s=store('trim',x,z),n=[sin(r),0,cos(r)],face=(R,c,o)=>{let p=q(R,R).map(([a,b])=>[x+cos(r)*a+n[0]*o,g+y+b,z-sin(r)*a+n[2]*o]);for(let i=1;i<7;i+=2)quad(s,[p[0],p[i],p[i+1],p[(i+2)%8]],n,C3(c),[[0,0],[1,0],[1,1],[0,1]],NOWIN,[13,.3,0,0])};face(.33,CHALK,0);face(.29,0x1f4f9a,.012)
 let arrow=[[-.13,-.13],[.13,.13]];for(let [w,h,a] of [[.05,.32,PI/4]]){let c=cos(a),e=sin(a),p=[[-w,-h/2],[w,-h/2],[w,h/2],[-w,h/2]].map(([i,j])=>{let X=i*c-j*e,Y=i*e+j*c;return [x+cos(r)*X+n[0]*.02,g+y+Y,z-sin(r)*X+n[2]*.02]});quad(s,p,n,C3(CHALK),[[0,0],[1,0],[1,1],[0,1]],NOWIN,[13,.3,0,0])}}
for(let [s,d,way] of [[24,-.6,-1],[470.5,-.3,1],[500.5,-.8,-1],[624,-.6,1]])PIECES.push([...spot(s,d),2,()=>keepLeft(s,d,way)])
const post=(x,z)=>{pole(0x6f5a45,x,.4,z,.17,.9,.17);furniture.push([x,z,x,z,.1,false])}
const POSTS=[[[6334.2,7169.2],[6340.5,7167.4],[6349,7166.2],[6357,7166.4],[6362,7167.2]],[[6337.4,7179.8],[6339,7179.2],[6349,7178.3],[6357,7179.2],[6366,7181.8],[6377,7189]],[[6335,7184],[6350,7185.2],[6362,7187.4],[6374,7190.8]]]
for(let l of POSTS)for(let i=1;i<l.length;i++){let [x,z]=l[i-1],[u,v]=l[i],n=Math.round(hypot(u-x,v-z)/2.3);for(let j=0;j<n;j++){let a=mix(x,u,j/n),b=mix(z,v,j/n);PIECES.push([a,b,1,()=>post(a,b)])}}
const LAWNS=[[6346.5,7159,8,9],[6338,7152,6,5],[6354.5,7163.4,6.5,6],[6343,7181.6,6,5.5],[6350,7181.6,6.5,6.5],[6357,7182.8,7,7],[6364.5,7185,6.5,6.5],[6340,7216,6,6.5],[6349,7211,5.5,5.5],[6356,7201.5,6.5,6.5]]

const LEAFY=-1 // a street tree that city/trees.js leaves as it is
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i<11||i>12||j<13||j>14||data.paradise)return;data.paradise=true
 let mine=(x,z)=>x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500,by=(x,z,m)=>{let [s,d]=back(x,z);return s>0&&s<645&&Math.abs(d)<30&&off(x,z)<m}
 let planted=[...[...ROW,...BESIDE].map(([s,d,h,w])=>[...spot(s,d),LEAFY,h,w]),...PALMS.map(([s,d,h])=>[...spot(s,d),1,h]),...GUMS.map(([s,d,h,w])=>[...spot(s,d),2,h,w]),...LAWNS.map(([x,z,h,w])=>[x,z,LEAFY,h,w])]
 data.trees=(data.trees||[]).filter(([x,z])=>{let [s,d]=back(x,z);return Math.abs(d)>30||!(s>0&&s<645)||off(x,z)>1.1&&!(Math.abs(d)<kerb(s)+2)&&!planted.some(p=>hypot(p[0]-x,p[1]-z)<4)})
 data.trees.push(...planted.filter(p=>mine(p[0],p[1])))
 if(data.walls)data.walls=data.walls.filter(([x,z])=>!by(x,z,2.5))
 ;(data.local??=[]).push(...PIECES.filter(p=>mine(p[0],p[1])))})
}
