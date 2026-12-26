'use strict' // keeps the names of the functions below out of the game's own
// What stands on Devil's Peak and in Newlands Forest: the King's Blockhouse with its two cannons, the beacons on the summit, the
// ruins of the two fire lookouts, signposts where the big paths meet, and benches, tables and footbridges in the forest. The
// places are from the map (Overture Maps, OpenStreetMap contributors, ODbL), what they look like is by eye.
// The ground and its paths are in city/devils-peak-data.js, the trees in city/newlands-forest.js.
// Nothing of it exists until the player is near, and it is let go again behind.
{
const {sheet,quad4,upward,wall,crate,mesh,add,plain,boulders,masonry,rod}=CITY.table.kit
const REACH=CITY.small?260:420,FAR=1500
const STONE=[.94,.92,.86],WOOD=[.27,.18,.11],DARK=[.08,.085,.09],PALE=[.86,.85,.8],GREEN=[.09,.17,.12]
const places=[] // [x, z, how far it shows, what draws it]
const put=(x,z,far,fn)=>places.push({x,z,far,fn,made:null})
// The names on a sign, drawn once and only when somebody comes near
const lettering=(lines,back='#5a3a22',ink='#f2ead2',w=512,h=128)=>{
 let cv=document.createElement('canvas');cv.width=w;cv.height=h;let g=cv.getContext('2d');g.fillStyle=back;g.fillRect(0,0,w,h);g.fillStyle=ink;g.textAlign='center';g.textBaseline='middle'
 lines.forEach((t,i)=>{let s=Math.floor(h/lines.length*.62);g.font=`700 ${s}px Arial`;while(g.measureText(t).width>w*.92)g.font=`700 ${--s}px Arial`;g.fillText(t,w/2,h*(i+.5)/lines.length)})
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return new T.MeshLambertMaterial({map:t})}
const words=new Map,plate=new T.PlaneGeometry(1,1)
function sign(o,x,y,z,turn,w,h,lines,...look){ // facing +z when turn is 0
 let k=lines.join('|');if(!words.has(k))words.set(k,lettering(lines,...look))
 let m=new T.Mesh(plate,words.get(k));m.position.set(x,y,z);m.rotation.y=turn;m.scale.set(w,h,1);m.updateMatrix();o.extra.push(m)}
// a post with arms, each pointing along its own path: [name, the point it leads to]
function signpost(x,z,arms){put(x,z,160,o=>{
 let y=gnd(x,z);crate(o.solid,x,y-.3,z,.14,2.5,.14,0,WOOD)
 arms.forEach(([name,u,v],i)=>{let l=hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l,a=Math.atan2(-dz,dx),X=x+dx*.55,Z=z+dz*.55,Y=y+1.95-i*.3;crate(o.solid,X,Y-.11,Z,1.1,.22,.05,a,WOOD)
  for(let s of [0,PI])sign(o,X+sin(a+s)*.03,Y,Z+cos(a+s)*.03,a+s,1.04,.18,[name])})})}
function board(x,z,turn,lines,...look){put(x,z,160,o=>{
 let y=gnd(x,z),c=cos(turn),s=sin(turn);for(let k of [-.8,.8])crate(o.solid,x+k*c,y-.3,z-k*s,.12,2.2,.12,turn,WOOD)
 crate(o.solid,x,y+.8,z,1.7,1,.07,turn,WOOD);sign(o,x+.045*s,y+1.3,z+.045*c,turn,1.6,.9,lines,...look)})}
function bench(x,z,turn){put(x,z,130,o=>{let y=gnd(x,z);crate(o.solid,x,y+.4,z,1.7,.07,.44,turn,WOOD);for(let k of [-.62,.62])crate(o.solid,x+k*cos(turn),y-.3,z-k*sin(turn),.1,.72,.4,turn,WOOD)})}
function table(x,z,turn){put(x,z,130,o=>{
 let y=gnd(x,z),c=cos(turn),s=sin(turn),at=(a,b)=>[x+a*c+b*s,z-a*s+b*c];crate(o.solid,x,y+.7,z,1.8,.07,.75,turn,WOOD)
 for(let b of [-.72,.72]){let [X,Z]=at(0,b);crate(o.solid,X,y+.4,Z,1.8,.06,.28,turn,WOOD)}
 for(let a of [-.6,.6]){let [X,Z]=at(a,0);crate(o.solid,X,y-.3,Z,.1,1,.6,turn,WOOD);crate(o.solid,X,y+.3,Z,.08,.1,1.6,turn,WOOD)}})}
// a low bridge of planks between two banks, with a rail on both sides
function bridge(a,b,wide=1.7){let x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;put(x,z,200,o=>{
 let l=hypot(b[0]-a[0],b[1]-a[1]),dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,ya=Math.max(gnd(...a),gnd(x,z)-.2)+.14,yb=Math.max(gnd(...b),gnd(x,z)-.2)+.14,P=(t,e)=>[a[0]+dx*l*t-dz*e,a[1]+dz*l*t+dx*e],Y=t=>ya+(yb-ya)*t,n=Math.round(l/.24)
 for(let i=0;i<n;i++){let t=(i+.5)/n;wall(o.solid,P(t,-wide/2),P(t,wide/2),[Y(t)-.12,Y(t)-.12],[Y(t),Y(t)],.21,WOOD.map(v=>v*(.85+.4*hash(i,x))))}
 for(let e of [-1,1]){let m=Math.max(2,Math.round(l/1.8)+1);for(let i=0;i<m;i++){let t=i/(m-1),[X,Z]=P(t,e*(wide/2-.05));crate(o.solid,X,Y(t)-.6,Z,.1,1.65,.1,0,WOOD)}
  for(let h of [.5,.98])wall(o.solid,P(0,e*(wide/2-.05)),P(1,e*(wide/2-.05)),[Y(0)+h,Y(1)+h],[Y(0)+h+.09,Y(1)+h+.09],.06,WOOD)}})}
// a beacon of the surveyors: a round pillar of white concrete with black vanes on a pole
function beacon(x,z){put(x,z,FAR,o=>{
 let y=gnd(x,z)-.4,ring=(r0,r1,h0,h1,c)=>{for(let i=0;i<12;i++){let P=(k,r,h)=>[x+r*cos(k*PI/6),y+h,z+r*sin(k*PI/6)];quad4(o.solid,P(i+1,r0,h0),P(i,r0,h0),P(i,r1,h1),P(i+1,r1,h1),c)}}
 ring(.75,.75,0,.62,[.62,.61,.57]);ring(.75,0,.62,.62,[.7,.69,.65]);ring(.23,.2,.62,1.75,PALE);ring(.2,0,1.75,1.75,PALE);crate(o.solid,x,y+1.75,z,.05,1.5,.05,0,DARK);for(let t of [0,PI/2])crate(o.solid,x,y+2.35,z,.85,.85,.03,t,DARK)})}
const stones=(x,z,r,n,size=1.6)=>put(x,z,REACH,o=>{for(let i=0;i<n;i++){let a=hash(i,x)*6.283,d=r*Math.sqrt(.12+.88*hash(z,i)),X=x+d*cos(a),Z=z+d*sin(a),k=hash(X,Z),w=size*(.45+.9*k*k);if(CITY.clearing?.(X,Z))continue;o.rocks.push([X,gnd(X,Z)+w*.1,Z,w*1.2,w*.62,w,k*6.3,.5+.2*k])}})

// ---------------------------------------------------------------- the King's Blockhouse of 1796: two floors of rough stone, 11 m
// square, with loopholes for muskets, a door on the side of the slope and an open platform for guns on top
put(6038.5,3845.8,FAR,o=>{
 let C=[[6033,3840.4],[6032.8,3850.7],[6043.9,3851],[6044.2,3840.7]],m=[6038.5,3845.8],low=Math.min(...C.map(c=>gnd(...c)))-1.2,base=Math.max(...C.map(c=>gnd(...c))),deck=base+7.2,top=deck+1.25
 C.forEach((a,i)=>{
  let b=C[(i+1)%4],l=hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],n=[d[1],-d[0]];if((a[0]-m[0])*n[0]+(a[1]-m[1])*n[1]<0)n=[-n[0],-n[1]]
  let P=(s,q)=>[a[0]+d[0]*s-n[0]*q,a[1]+d[1]*s-n[1]*q];wall(o.rock,P(0,.35),P(l,.35),[low,low],[deck,deck],.7,STONE,.5);wall(o.rock,P(0,.25),P(l,.25),[deck,deck],[top,top],.5,STONE,.5)
  wall(o.rock,P(-.12,-.02),P(l+.12,-.02),[deck-.12,deck-.12],[deck+.1,deck+.1],.26,PALE.map(v=>v*.95),.5) // a course of dressed stone at the height of the platform
  for(let [y,k] of [[base+1.5,4],[base+4.7,5]])for(let j=0;j<k;j++){let s=l*(j+.5)/k;if(i===0&&y<base+2&&j>0&&j<3)continue;wall(o.solid,P(s-.14,-.005),P(s+.14,-.005),[y,y],[y+.75,y+.75],.04,DARK)}
  if(i===0){let s=l/2;wall(o.solid,P(s-.6,-.02),P(s+.6,-.02),[base-.1,base-.1],[base+2.15,base+2.15],.08,[.2,.13,.08]);wall(o.rock,P(s-.9,-.05),P(s+.9,-.05),[base+2.15,base+2.15],[base+2.5,base+2.5],.2,PALE,.5)}})
 upward(o.rock,...C.map(c=>[c[0]+(m[0]-c[0])*.05,deck,c[1]+(m[1]-c[1])*.05]),STONE.map(v=>v*.8),.4)})
// the two old cannons on the terrace below it, looking over the city and the bay
for(let [x,z] of [[6049,3829],[6054,3831.5]])put(x,z,300,o=>{
 let y=gnd(x,z),a=.35,dx=sin(a),dz=-cos(a),n=10,tube=[[-1.25,.2],[-1.15,.24],[-.2,.2],[.9,.15],[1.25,.17],[1.3,.13]],P=(k,[s,r])=>{let t=k*2*PI/n;return [x+dx*s-dz*r*cos(t),y+.85+s*.05+r*sin(t),z+dz*s+dx*r*cos(t)]}
 for(let i=1;i<tube.length;i++)for(let k=0;k<n;k++){let q=[P(k,tube[i-1]),P(k+1,tube[i-1]),P(k+1,tube[i]),P(k,tube[i])];let ends=[[tube[0],-1.3],[tube.at(-1),1.3]].map(([e,m])=>{let c=[x+dx*m,y+.85+m*.05,z+dz*m];return [P(k+1,e),P(k,e),c,c]});for(let f of i<2?[q,...ends]:[q]){quad4(o.solid,...f,[.07,.07,.075]);quad4(o.solid,...[...f].reverse(),[.07,.07,.075])}}
 wall(o.rock,[x-dx*.9,z-dz*.9],[x+dx*.7,z+dz*.7],[y-.6,y-.6],[y+.68,y+.68],.8,STONE,.5)})

// the ruins of the two lookouts from which the foresters watched for fires: walls without a roof, broken down on one side
function ruin(C,high){let x=C.reduce((s,c)=>s+c[0],0)/4,z=C.reduce((s,c)=>s+c[1],0)/4;put(x,z,700,o=>{
 let y=C.map(c=>gnd(...c)-.6),up=Math.max(...y)+.6;C.forEach((a,i)=>{let b=C[(i+1)%4],h=high[i],g=high[(i+1)%4];if(i===2){let q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];wall(o.rock,a,q(.36),[y[i],y[i]],[up+h,up+h*.7],.4,STONE,.5);wall(o.rock,q(.64),b,[y[i],y[i]],[up+g*.8,up+g],.4,STONE,.5)}
  else wall(o.rock,a,b,[y[i],y[(i+1)%4]],[up+h,up+g],.4,STONE,.5)})})}
ruin([[5826.5,3989.3],[5822.9,3988.2],[5821.8,3991.6],[5825.5,3992.7]],[2.3,2.1,1.2,1.9]);ruin([[4138.9,3672.2],[4142,3677.7],[4143.7,3677.2],[4141.2,3671.2]],[1.5,.9,.7,1.3])

// ---------------------------------------------------------------- the summit
beacon(5112,4284);beacon(5018,4268)
stones(5112,4284,16,22,2);stones(5060,4276,26,20);stones(5018,4268,14,14,1.8);stones(5128,4030,12,12,1.7)
signpost(4578.7,4757.0,[["DEVIL'S PEAK",4630,4600],['NEWLANDS RAVINE',4540,4870],['TABLE MOUNTAIN',4470,4760]])
signpost(4413.2,4495.3,[["DEVIL'S PEAK",4500,4470],['TAFELBERG ROAD',4300,4380],['THE SADDLE',4470,4600]])
signpost(4935.3,5250.7,[['NEWLANDS RAVINE',4860,5200],['KIRSTENBOSCH',4850,5380],["KING'S BLOCKHOUSE",5070,5140]])
signpost(5510.5,5247.0,[["WOODCUTTERS' TRAIL",5400,5290],['FIRE STATION',5680,5270]])
signpost(6070,3868,[["KING'S BLOCKHOUSE",6050,3850],['RHODES MEMORIAL',6200,3760],['CONTOUR PATH',6060,3960]])

// ---------------------------------------------------------------- the forest
board(5855.0,6014.0,2.4,['NEWLANDS FOREST','CONTOUR PATH 2.5 KM','WOODCUTTERS\' TRAIL 1.5 KM','NO FIRES'],'#24452f','#f1ecd6',512,300)
for(let [x,z,t] of [[5176.9,6599.8,0.6],[5265.9,6495.1,0.2],[5344.0,6456.5,-0.3],[5616.2,5931.7,2.2],[5944.5,5289.1,1.1]])bench(x,z,t)
table(4929,5257,.5);table(5842,6050,.9);table(5832,6062,.9);table(5820,6074,.9)
bridge([5615.8,5973],[5620.8,5968.7],2);bridge([5449.2,5820.2],[5456.4,5799.7],3.4)

// ---------------------------------------------------------------- made on the way, let go behind
function make(p){
 let o={solid:sheet(),rock:sheet(),rocks:[],extra:[]};p.fn(o)
 let out=[mesh(o.rock,masonry,true,true,p.far),mesh(o.solid,plain,true,true,p.far)]
 if(o.rocks.length){let q=new T.InstancedMesh(CITY.table.kit.lump,boulders,o.rocks.length),k=new T.Color;o.rocks.forEach(([x,y,z,w,h,d,turn,tone],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,turn,0);dummy.scale.set(w,h,d);dummy.updateMatrix();q.setMatrixAt(i,dummy.matrix);q.setColorAt(i,k.setRGB(.82*tone,.83*tone,.83*tone))});dummy.rotation.set(0,0,0);q.computeBoundingSphere();out.push(add(q,true,true,p.far))}
 for(let m of o.extra)out.push(add(m,false,false,p.far))
 return out.filter(Boolean)}
const drop=l=>{for(let o of l){S.remove(o);if(!o.isInstancedMesh&&o.geometry!==plate)o.geometry.dispose();o.dispose?.()}}
let distance=CITY.distance;CITY.distance=(x,z)=>{
 for(let p of places){let d=hypot(x-p.x,z-p.z);if(!p.made&&d<p.far)p.made=make(p);else if(p.made&&d>p.far+120){drop(p.made);p.made=null}}
 distance(x,z)}
CITY.devilsPeak={places}
}
