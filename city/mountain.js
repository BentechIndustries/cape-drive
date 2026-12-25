'use strict' // keeps the names of the functions below out of the game's own
// Trees and bushes of the open slopes: Signal Hill, the woods along Kloof Road, the belts round Lion's Head and the
// slope above the university. Matched to Street View (Signal Hill Road, September 2026, and Kloof Road, August 2022)
// and aerial pictures: tall pines with bare trunks and flat tops, some bluegums, and low bushes everywhere else.
// Loaded before city/city.js. It changes the squares as they load, so tools/city.py can make them again without losing it.
// Gardens, streets and parks get fewer trees and more of the kinds that are common here: see commonKind().
{
const PINE=4,OPEN=5,SLIM=6,BUSH=7,BENT=8
// Outlines in metres. `kind` is what stands there, `gum` says where bluegums stand instead.
const never=()=>false
const WOODS=[
 {kind:PINE,p:[[-560,3010],[-250,2920],[300,2890],[600,2840],[870,2730],[960,2820],[860,2960],[720,3080],[560,3230],[300,3270],[-20,3250],[-330,3250],[-450,3340],[-560,3260]]}, // Kloof Road and the Glen
 {kind:PINE,p:[[860,2380],[1010,2380],[1010,2760],[860,2760]]}, // Kloof Nek
 {kind:PINE,p:[[1200,2430],[1200,2190],[1440,2090],[1480,2150],[1290,2330],[1240,2430]]}, // above Kloof Nek Road
 {kind:PINE,p:[[2170,-130],[2440,-110],[2440,130],[2370,300],[2390,460],[2330,560],[2200,560],[2170,130]]}, // the quarry above Bo-Kaap
 {kind:PINE,p:[[2860,3110],[3010,3090],[3010,3500],[2860,3500]]}, // Van Riebeeck Park
 {kind:PINE,gum:(x,z,h)=>h>22&&hash(x,z)<.4,p:[[6690,3950],[6910,3950],[6910,4240],[6880,4500],[6780,4720],[6690,4850],[6880,5060],[6860,5260],[6320,5120],[6320,4840],[6500,4700],[6700,4400]]}] // Rhodes Memorial
const SIGNAL={kind:OPEN,gum:(x,z,h)=>z>1980&&z<2700&&h>13} // the gums stand round the start of the Lion's Head path
const within=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
// Along Philip Kgosana Drive the canopy map finds two or three trees in every real crown. What stands there are tall
// pines and bluegums, going by aerial pictures.
const GROVE=[[3870,1945],[4065,1945],[4065,2165],[3930,2165],[3870,2075]] // between the drive and Crassula Avenue
const DRIVE={kind:PINE,room:.5,gum:(x,z,h)=>h>12&&hash(x,z)<.4},BESIDE=75
// ---------------------------------------------------------------- what grows where
// The canopy map gives a place, a height and a width, never a kind, and all of those came out as the same round leafy
// tree. In most of the city that is not what is common, so a share of them, larger or smaller by area, becomes a stone
// pine or a bluegum if it is tall, and otherwise a wild olive or milkwood that the south-easter has pushed over.
// Which one is an estimate. Palms stay where the map has them. The leafy southern suburbs really have oaks and planes.
const SHARE={south:.55,bowl:.8,woodstock:.8,camps:.85,bantry:.85,railway:.8,port:.8,waterfront:.7}
// streets with trees of their own, and how far round them nothing changes
const OWN={'Barmbeck Avenue':45,'Finsbury Avenue':55,'Government Avenue':110,'Newlands Avenue':25}
const roads=new Map() // the pieces of a street, and of them those near the square that is loading
function close_(list){
 let b=[1e9,1e9,-1e9,-1e9];for(let [x,z] of list){b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],z);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],z)}
 for(let name of ['Philip Kgosana Drive',...Object.keys(OWN)]){
  if(!roads.has(name))roads.set(name,{all:CITY.allStreets().filter(s=>s[0]===name).flatMap(([,,p])=>p.slice(1).map((q,i)=>[...p[i],...q]))})
  let o=roads.get(name);o.here=o.all.filter(([x,z,u,v])=>Math.max(x,u)>b[0]-120&&Math.min(x,u)<b[2]+120&&Math.max(z,v)>b[1]-120&&Math.min(z,v)<b[3]+120)}}
const beside=(x,z,name,r)=>roads.get(name).here.some(([a,b,u,v])=>{let t=clamp(((x-a)*(u-a)+(z-b)*(v-b))/((u-a)**2+(v-b)**2||1),0,1);return hypot(a+t*(u-a)-x,b+t*(v-b)-z)<r})
const OWNERS=Object.entries(OWN),own_=(x,z)=>OWNERS.some(([n,r])=>beside(x,z,n,r))
const APART=.5 // of the two widths together
function commonKind(area,t){
 let [x,z,k,high,wide]=t,own=hash(x+5,z)
 if(!(own<(SHARE[area]||0)))return t
 let h=high||4.6+3.4*hash(z,x),w=wide||h*(.75+.3*hash(x,z)),slope=gnd(x,z)>70
 // neighbours are mostly of one kind, as planted rows and old groves are
 let pick=hash(z,x+9)<.7?hash(Math.floor(x/70)+.5,Math.floor(z/70)):hash(x,z+7)
 if(h>=8.5)return pick<(slope||area==='south'?.62:.45)?[x,z,PINE,h,clamp(w*1.1,h*.55,h*.85)]:[x,z,2,h,w]
 return [x,z,BENT,h,clamp(w,h*.75,h*1.25)]}
const LOW=6.5 // what the canopy map measures below this on the slopes is tall bush, not a tree
const GARDEN=14 // metres round a building where trees stay as they are

CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(!data.trees?.length)return
 close_(data.trees)
 let walls=new Map(),cell=(x,z)=>Math.floor(x/GARDEN)*1e5+Math.floor(z/GARDEN)
 for(let b of data.B)each([...b[2],b[2][0]],(x,z,l,r,X,Z)=>{for(let t=0;t<=l;t+=4){let q=[X+t*sin(r),Z+t*cos(r)],k=cell(...q);if(!walls.has(k))walls.set(k,[]);walls.get(k).push(q)}})
 let garden=(x,z)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if(walls.get(cell(x+a*GARDEN,z+b*GARDEN))?.some(q=>hypot(q[0]-x,q[1]-z)<GARDEN))return true;return false}
 // trees without a measured height were spread over what the map calls a wood. On Lion's Head that is a dense belt of
 // bluegums. On the town side of Signal Hill it is open ground in the aerial pictures.
 let belt=area==='bantry'||area==='camps'?data.trees.filter(t=>t[2]===0&&t.length<4&&(area==='bantry'||t[0]<-300)):[]
 let keep=[],wild=[]
 for(let t of data.trees){
  let [x,z,k,h,w]=t
  if(belt.includes(t)){keep.push([x,z,SLIM,11+6*hash(x,z),7+2.5*hash(z,x)]);continue}
  if(k===1){keep.push(t);continue}
  if(area==='signal'){if(h)wild.push([t,SIGNAL]);continue}
  if(h>LOW&&belt.some(b=>hypot(b[0]-x,b[1]-z)<30)){wild.push([t,{kind:SLIM}]);continue}
  let wood=WOODS.find(o=>within(x,z,o.p))||(beside(x,z,'Philip Kgosana Drive',BESIDE)||within(x,z,GROVE))&&DRIVE
  if(!wood||garden(x,z))keep.push(t);else wild.push([[x,z,k,h||9+5*hash(x,z),w||7+3*hash(z,x)],wood])}
 // The canopy map splits one wide crown into several. The biggest stay, each with room for its own crown.
 let stood=[]
 wild.sort((a,b)=>b[0][3]*b[0][4]-a[0][3]*a[0][4])
 for(let [[x,z,,h,w],{kind,gum=never,room:apart=.46}] of wild){
  let k=h<LOW?BUSH:gum(x,z,h)?2:kind,wide=k===BUSH?clamp(w,2.4,4.5):k===2||k===SLIM?clamp(w,5,h*.55):clamp(w*1.2,Math.min(7,h*.8),Math.min(14,h*.85)),room=k===BUSH?.62:apart
  if(k===BUSH&&hash(x+3,z)>.4)continue // the slopes looked crowded with all of them
  if(stood.some(s=>hypot(s[0]-x,s[1]-z)<room*(s[2]+wide)))continue
  stood.push([x,z,wide]);keep.push([x,z,k,h,Math.round(wide*10)/10])}
 // It does the same in the streets, so of two crowns that grow into each other there only the larger one stays.
 let grown=new Map(),spot=(x,z)=>Math.floor(x/16)*1e5+Math.floor(z/16),all=[]
 for(let t of keep.sort((a,b)=>(b[3]||6)*(b[4]||5)-(a[3]||6)*(a[4]||5))){
  let [x,z,k,,w=5]=t;if(k!==0&&k!==3||own_(x,z)){all.push(t);continue}
  let crowded=false;for(let a=-16;a<17&&!crowded;a+=16)for(let b=-16;b<17&&!crowded;b+=16)crowded=!!grown.get(spot(x+a,z+b))?.some(q=>hypot(q[0]-x,q[1]-z)<APART*(q[2]+w))
  if(crowded)continue
  let at=spot(x,z);if(!grown.has(at))grown.set(at,[]);grown.get(at).push([x,z,w]);all.push(commonKind(area,t))}
 data.trees=all})

// ---------------------------------------------------------------- shapes, all measured for a tree 1 high and 1 wide
let seed=7;const next=()=>(seed=seed*16807%2147483647)/2147483647
// a leaf card: small strokes in tufts, with sky between the tufts
function tufts(colors,n,each_,long,thin,spread){
 let cv=document.createElement('canvas');cv.width=cv.height=256;let b=cv.getContext('2d');b.lineCap='round'
 for(let i=0;i<n;i++){let a=next()*2*PI,d=Math.sqrt(next())*(122-spread),x=128+d*cos(a),y=128+d*sin(a)
  for(let j=0;j<each_;j++){let q=next()*2*PI,s=spread*(.3+.7*next());b.strokeStyle=colors[Math.floor(next()*colors.length)];b.lineWidth=thin;b.beginPath();b.moveTo(x+s*.25*cos(q),y+s*.25*sin(q));b.lineTo(x+s*.25*cos(q)+long*cos(q),y+s*.25*sin(q)+long*sin(q));b.stroke()}}
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// cards: [x,y,z,size,tilt] with y from the ground up. They lie nearly flat, and light falls on them as on one mass.
function foliage(cards,middle,map){
 let p=[],n=[],u=[],c=[],o=new T.Object3D(),v=new T.Vector3(),low=Math.min(...cards.map(q=>q[1])),high=Math.max(...cards.map(q=>q[1]))
 for(let [x,y,z,size,tilt,sy=1] of cards){
  o.position.set(x,y,z);o.rotation.set(-PI/2+(next()-.5)*tilt,(next()-.5)*tilt,next()*6);o.scale.setScalar(size);o.updateMatrix()
  for(let [s,t] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   v.set(s-.5,t-.5,0).applyMatrix4(o.matrix);v.y=y+(v.y-y)*sy;p.push(v.x,v.y,v.z);u.push(s,t)
   let m=new T.Vector3(v.x,(v.y-middle)*2+.35,v.z).normalize();n.push(m.x,m.y,m.z);let k=.55+.45*clamp((v.y-low)/(high-low||1),0,1);c.push(k,k,k)}}
 let g=new T.BufferGeometry();for(let [k,a,s] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s))
 materials.set(g,leafMat(map));foliageSet.add(g);return g}
// tubes along [x,y,z,radius] points
function wood(lines,map){
 let p=[],n=[],u=[]
 for(let [sides,path] of lines)for(let i=1;i<path.length;i++){let a=path[i-1],b=path[i],ring=(q,k)=>{let t=k/sides*2*PI;return [[q[0]+q[3]*cos(t),q[1],q[2]+q[3]*sin(t)],[cos(t),0,sin(t)],[k/sides*2,q[1]*5]]}
  for(let k=0;k<sides;k++)for(let q of [ring(a,k),ring(b,k),ring(b,k+1),ring(a,k),ring(b,k+1),ring(a,k+1)]){p.push(...q[0]);n.push(...q[1]);u.push(...q[2])}}
 let g=new T.BufferGeometry();for(let [k,a,s] of [['position',p,3],['normal',n,3],['uv',u,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,s))
 materials.set(g,new T.MeshLambertMaterial({map}));return g}
const barkMap=(()=>{ // plates of grey-brown bark with dark cracks
 let cv=document.createElement('canvas');cv.width=64;cv.height=128;let b=cv.getContext('2d');b.fillStyle='#5a4a40';b.fillRect(0,0,64,128)
 for(let i=0;i<260;i++){b.fillStyle=['#75655a','#806f63','#6b5a4f','#8a7b70','#776153'][i%5];b.fillRect(next()*64,next()*128,2+next()*4,5+next()*14)}
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t})()
const needles=tufts(['#465c30','#566e39','#688246','#7a9350','#8b9f5e'],92,17,12,2.9,18)
const ring=(n,r,y,size,tilt,turn=0)=>Array.from({length:n},(_,i)=>{let a=turn+i*2*PI/n+(next()-.5)*.5,q=r*(.85+.3*next());return [q*cos(a),y+(next()-.5)*.03,q*sin(a),size*(.85+.3*next()),tilt,.55]})
// stone pine: an umbrella. The crown is the top quarter of the tree.
const umbrella=foliage([...ring(9,.34,.84,.46,.9),...ring(6,.2,.91,.48,.8,.4),...ring(2,.07,.95,.46,.5)],.8,needles)
// the older pines of Signal Hill: ragged plates of needles at different heights on one side or the other
const ragged=foliage([...ring(4,.33,.7,.4,1,.3),...ring(6,.29,.81,.46,1),...ring(4,.17,.9,.48,.9,.8),[0,.95,0,.44,.6,.55]],.72,needles)
const openTrunk=wood([[6,[[0,-.03,0,.033],[-.04,.4,.02,.025],[.03,.72,0,.018],[0,.94,0,.006]]],...[[.3,.13,.56],[-.29,.16,.6],[-.1,-.31,.55],[.17,-.2,.7]].map(([x,z,y])=>[3,[[0,y,.01,.01],[x,y+.15,z,.005]]])],barkMap)
// low mountain bush, for the slopes and for what the canopy map measures as tall bush
const bush=foliage([...ring(5,.24,.34,.62,1.9).map(q=>[...q.slice(0,5),1.1]),...ring(3,.12,.6,.6,1.5,.5).map(q=>[...q.slice(0,5),.9])],.1,tufts(['#4f6231','#5f7439','#6f8343','#7f8a52','#475a30','#8d8a5c'],190,10,8,3.8,11))

CITY.plantLeaves={[PINE]:umbrella,[OPEN]:ragged,[BUSH]:bush}
const tone=(x,z,dull=.14)=>new T.Color().setHSL(.2+.06*hash(x,z),dull,.82+.2*hash(z,x))
CITY.plants={
 [PINE](x,z,h,w){ // its trunk and limbs are the gum's in brown, so that a street with both is not drawn in more goes
  let a=hash(x,z)*6.28,t=.12+h*.03,c=new T.Color(0x86705f).multiplyScalar(.85+.3*hash(z,x)),u=x+w*.03*cos(a),v=z+w*.03*sin(a)
  bough(gumTrunk,c,x,-.3,z,u,h*.86,v,t)
  for(let [k,r,y] of [[0,.3,.58],[2.2,.3,.64],[4.2,.27,.69]])bough(gumTrunk,c,x+(u-x)*y,h*y,z+(v-z)*y,x+w*r*cos(a+k),h*.86,z+w*r*sin(a+k),t*.42)
  shape(umbrella,tone(x,z),x,0,z,w,h,w,0,a);furniture.push([x,z,x,z,w*.026,false])},
 [OPEN](x,z,h,w){let a=hash(x,z)*6.28;shape(openTrunk,new T.Color().setScalar(.85+.3*hash(z,x)),x,0,z,w,h,w,0,a);shape(ragged,tone(x,z),x,0,z,w,h,w,0,a);furniture.push([x,z,x,z,w*.029,false])},
 [SLIM](x,z,h,w){ // a gum in a close row: one stem and two clumps
  let k=hash(x,z),c=tone(x,z);shape(gumTrunk,new T.Color().setScalar(.72+.36*k),x,h*.4,z,.42,h*.8,.42,0,k*6);furniture.push([x,z,x,z,.2,false])
  shape(gumLeaf,c,x,h*.82,z,w*.85,h*.36,w*.85,0,k*6);shape(gumLeaf,c,x+w*.12*cos(k*9),h*.56,z+w*.12*sin(k*9),w,h*.36,w,0,k*12)},
 [BENT](x,z,h,w){ // wild olive or milkwood: crooked stems and a flat crown, leaning away from the south-easter
  let k=hash(x,z),a=k*6.28,lean=x>5800&&z>3300?.08:.2+.14*hash(z,x),b=.78+.5*(k-.5),u=x-h*lean*cos(b),v=z-h*lean*sin(b) // less of it in the shelter of the mountain
  for(let i=0;i<(h>5?2:1);i++)bough(gumTrunk,0x85786a,x,-.2,z,u+w*.16*cos(a+i*3),h*.62,v+w*.16*sin(a+i*3),.14+.022*h)
  furniture.push([x,z,x,z,.2,false])
  let c=new T.Color().setHSL(.21+.05*k,.09,.86+.16*hash(z,x))
  shape(domeLeaf,c,u,h*.76,v,w*1.05,h*.46,w*.9,0,a)
  shape(domeLeaf,c,u-w*.26*cos(b),h*.84,v-w*.26*sin(b),w*.66,h*.34,w*.62,0,a*2)},
 [BUSH](x,z,h,w){shape(bush,tone(x,z,.2),x,0,z,w*1.15,h*.62,w*1.15,0,hash(x,z)*6.28)}}
// the bushes that move along with the player use the same shape, sunk a little because their middle is what gets placed
{let low=bush.clone();low.translate(0,-.36,0);low.scale(1.45,1.3,1.45);let o=scrub.sets[0];o.geometry=low;o.material=leafMat(materials.get(bush).map)}
}
