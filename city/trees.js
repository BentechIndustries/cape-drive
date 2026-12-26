'use strict' // keeps the names of the functions below out of the game's own
// Which trees stand in the streets and gardens, and the stone pine and wild olive among them. index.html plants the ones of
// Sea Point and Green Point (area 'coast') with it, city/mountain.js those of the city squares, where it adds the kinds
// of the open slopes. Loaded in the middle of index.html, after the leaves and before the trees.
{
const PINE=4,OPEN=5,SLIM=6,BUSH=7,BENT=8,NORFOLK=10,PLANE=11 // 9 is a tree that a street draws itself: CITY.growing
// kinds that no rule plants, for places whose trees are known one by one: a casuarina, a dense dark evergreen such as a fig, a leafy
// tree like the planes of index.html, and the same with every limb of its own, for the few that make a street corner
const SHEOAK=12,FIG=13,LEAFY=14,LIMBS=15
CITY.kinds={PINE,OPEN,SLIM,BUSH,BENT,NORFOLK,PLANE,SHEOAK,FIG,LEAFY,LIMBS}
// ---------------------------------------------------------------- what grows where
// The canopy map gives a place, a height and a width, never a kind, and all of those came out as the same round leafy
// tree. In most of the city that is not what is common, so a share of them, larger or smaller by area, becomes a stone
// pine or a bluegum if it is tall, and otherwise a wild olive or milkwood that the south-easter has pushed over.
// Which one is an estimate. Palms stay where the map has them. The leafy southern suburbs really have oaks and planes.
const SHARE={coast:.8,south:.55,claremont:.55,kenilworth:.55,wynberg:.55,plumstead:.6,beach:.6,peak:.8,kirstenbosch:.4,newlandsforest:.5,constantia:.4,bowl:.8,woodstock:.8,camps:.85,bantry:.85,bakoven:.85,llandudno:.85,east:.6,houtbay:.8,railway:.8,port:.8,waterfront:.7}
// streets with trees of their own, and how far round them nothing changes
const OWN={'Paradise Road':30,'Barmbeck Avenue':45,'Finsbury Avenue':55,'Government Avenue':110,'Newlands Avenue':25,'Edinburgh Drive':24,'Rhodes Avenue':18}
const roads=new Map() // the pieces of a street, and of them those near the square that is loading
function near(list){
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
 if(h>=8.5)return pick<(slope||area==='south'||area==='claremont'?.62:.45)?[x,z,PINE,h,clamp(w*1.1,h*.55,h*.85)]:[x,z,2,h,w]
 return [x,z,BENT,h,clamp(w,h*.75,h*1.25)]}
// The bushes along house fronts and garden walls are made up, and equally many everywhere. Of those, leafy places keep more:
// `cover` is the share of the ground round about that is under trees. Most of the Bowl has .02 to .06, Newlands .17.
CITY.bushStays=(x,z,cover)=>hash(x+2,z+7)<clamp(.35+2*cover,.35,.7)
// What stands at the places in `list`, rows of [x, z, kind, height, width]: of two crowns that grow into each other only
// the larger one stays, and some of the rest become another kind. Rows of a kind the map knows are left alone.
CITY.common=(area,list)=>{
 near(list)
 let grown=new Map(),spot=(x,z)=>Math.floor(x/16)*1e5+Math.floor(z/16),all=[]
 for(let t of list.sort((a,b)=>(b[3]||6)*(b[4]||5)-(a[3]||6)*(a[4]||5))){
  let [x,z,k,,w=5,street]=t;if(k!==0&&k!==3||own_(x,z)&&!street){all.push(t);continue}
  if(street&&own_(x,z))continue // a street with trees of its own has them all already
  let crowded=false;for(let a=-16;a<17&&!crowded;a+=16)for(let b=-16;b<17&&!crowded;b+=16)crowded=!!grown.get(spot(x+a,z+b))?.some(q=>hypot(q[0]-x,q[1]-z)<APART*(q[2]+w))
  if(crowded)continue
  let at=spot(x,z);if(!grown.has(at))grown.set(at,[]);grown.get(at).push([x,z,w]);all.push(street?t:commonKind(area,t))}
 return all}

// The map can have the same tree twice, a step apart. One of them goes
CITY.oneByOne=trees=>{
 let cells=new Map(),name=(i,j)=>i*65536+j
 return trees.filter(([x,z,kind])=>{if(kind===BUSH)return true
  let i=Math.floor(x),j=Math.floor(z);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if((cells.get(name(i+a,j+b))||[]).some(q=>hypot(q[0]-x,q[1]-z)<.8))return false
  let k=name(i,j);cells.has(k)?cells.get(k).push([x,z]):cells.set(k,[[x,z]]);return true})}

// The map puts a tree here and there right in the line of a garden wall, or so close to a block of flats that it would grow up
// through the balconies. Those step aside to the nearest free spot. walled, gateway: as CITY.gateways gives them
CITY.offWalls=(trees,walled,gateway)=>{
 let flats=(x,z)=>{for(let a=0;a<8;a++){let b=houseAt(x+1.7*cos(a*PI/4),z+1.7*sin(a*PI/4))?.o;if(b&&b[0]>2)return true}return false}
 for(let t of trees)if(t[2]!==BUSH){let [x,z]=t,wall=walled(x,z,.35),flat=!t[5]&&flats(x,z);if(!wall&&!flat)continue
  search:for(let far of [.6,.9,1.3,1.8])for(let a=0;a<12;a++){let X=x+far*cos(a*PI/6),Z=z+far*sin(a*PI/6)
   if(roadAt(X,Z)[0]>.6&&!houseAt(X,Z)&&!walled(X,Z,.5)&&!gateway(X,Z,.3)&&!flats(X,Z)){t[0]=X;t[1]=Z;break search}}}}

// ---------------------------------------------------------------- trees and the signs, lights and stops beside them
// how far from the trunk leaves hang lower than the top of a signpost, about 3 m. Read off the drawn trees.
function lowLeaves(x,z,kind=0,h=6.5,w=h*.9){
 if(kind===BUSH)return w*.5
 if(kind===SLIM)return h<8.5?w*.5:0
 if(kind===OPEN)return h<5?w*.45:0
 if(kind===BENT)return h<6.3?w*.75:0
 if(kind===2)return h<5?1.2:0
 if(kind===3)return h*(h<8?.24:.28)<2.8?clamp(w,h*.5,h*1.1)*.45:0
 if(kind===FIG)return h<9?w*.45:0
 if(kind!==0)return 0
 return z<0&&x<3000&&h<7?w*.5+.4:clamp((2.9-.19*h)/1.2,0,1)*(w*.35+1.2)}
// No tree swallows a sign. A tree whose trunk or lower leaves are in the way of one of the posts, rows of
// [x, z, room round it], moves up to 3 m aside, or is left out if there is no room. The post stays: signs and lights
// stand at real corners. `free` tells whether a tree may stand at a place.
CITY.clearPosts=(trees,posts,free)=>{
 let cells=new Map(),S=8,key=(i,j)=>i*65536+j
 for(let p of posts){let k=key(Math.floor(p[0]/S),Math.floor(p[1]/S));cells.has(k)?cells.get(k).push(p):cells.set(k,[p])}
 let hit=(x,z,need)=>{let best=null,far=0;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let p of cells.get(key(Math.floor(x/S)+i,Math.floor(z/S)+j))||[]){let d=Math.max(need,.5)+p[2]-hypot(p[0]-x,p[1]-z);if(d>far){far=d;best=p}}return best}
 return trees.flatMap(t=>{
  let [x,z,kind,h,w]=t,need=lowLeaves(x,z,kind,h||undefined,w||undefined),p=hit(x,z,need);if(!p)return [t]
  let a=Math.atan2(z-p[1],x-p[0])
  for(let far=.5;far<=3;far+=.5)for(let n=0;n<9;n++){let b=a+(n%2?-1:1)*Math.ceil(n/2)*PI/5,X=x+far*cos(b),Z=z+far*sin(b);if(!hit(X,Z,need)&&free(X,Z))return [[X,Z,...t.slice(2)]]}
  return []})}
CITY.lowLeaves=lowLeaves
CITY.besideRoad=(x,z)=>roadAt(x,z)[0]>.5&&!houseAt(x,z)&&!CITY.wet?.(x,z,.3)

// ---------------------------------------------------------------- shapes, all measured for a tree 1 high and 1 wide
let seed=7;const next=()=>(seed=seed*16807%2147483647)/2147483647
// a leaf card: small strokes in tufts, with sky between the tufts
function tufts(colors,n,each_,long,thin,spread){
 let cv=document.createElement('canvas');cv.width=cv.height=256;let b=cv.getContext('2d');b.lineCap='round'
 for(let i=0;i<n;i++){let a=next()*2*PI,d=Math.sqrt(next())*(122-spread),x=128+d*cos(a),y=128+d*sin(a)
  for(let j=0;j<each_;j++){let q=next()*2*PI,s=spread*(.3+.7*next());b.strokeStyle=colors[Math.floor(next()*colors.length)];b.lineWidth=thin;b.beginPath();b.moveTo(x+s*.25*cos(q),y+s*.25*sin(q));b.lineTo(x+s*.25*cos(q)+long*cos(q),y+s*.25*sin(q)+long*sin(q));b.stroke()}}
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// cards: [x,y,z,size,tilt] with y from the ground up. They lie nearly flat, and light falls on them as on one mass.
// `below`: every card turns its front to those who look up at the tree from outside, because its back gets the light of the other side.
function foliage(cards,middle,map,below){
 let p=[],n=[],u=[],c=[],o=new T.Object3D(),v=new T.Vector3(),low=Math.min(...cards.map(q=>q[1])),high=Math.max(...cards.map(q=>q[1]))
 for(let [x,y,z,size,tilt,sy=1] of cards){
  o.position.set(x,y,z);o.rotation.set(-PI/2+(next()-.5)*tilt,(next()-.5)*tilt,next()*6);o.scale.setScalar(size);o.updateMatrix()
  let back=below&&v.set(0,0,1).applyEuler(o.rotation).dot({x,y:y>.85?.3:-.25,z})<0
  for(let [s,t] of back?[[0,0],[1,1],[1,0],[0,0],[0,1],[1,1]]:[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   v.set(s-.5,t-.5,0).applyMatrix4(o.matrix);v.y=y+(v.y-y)*sy;p.push(v.x,v.y,v.z);u.push(s,t)
   let m=new T.Vector3(v.x,(v.y-middle)*2+.35,v.z).normalize();n.push(m.x,m.y,m.z);let k=(below?.7:.55)+(below?.28:.45)*clamp((v.y-low)/(high-low||1),0,1);c.push(k,k,k)}}
 let g=new T.BufferGeometry();for(let [k,a,s] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s))
 materials.set(g,leafMat(map));foliageSet.add(g);return g}
const needles=tufts(['#465c30','#566e39','#688246','#7a9350','#8b9f5e'],92,17,12,2.9,18)
const ring=(n,r,y,size,tilt,turn=0)=>Array.from({length:n},(_,i)=>{let a=turn+i*2*PI/n+(next()-.5)*.5,q=r*(.85+.3*next());return [q*cos(a),y+(next()-.5)*.03,q*sin(a),size*(.85+.3*next()),tilt,.55]})
// stone pine: an umbrella. The crown is the top quarter of the tree.
const umbrella=foliage([...ring(9,.34,.84,.46,.9),...ring(6,.2,.91,.48,.8,.4),...ring(2,.07,.95,.46,.5)],.8,needles)

// tubes along [x,y,z,radius] points. up: how often the bark repeats from the foot to the top
function wood(lines,map,up=5){
 let p=[],n=[],u=[]
 for(let [sides,path] of lines)for(let i=1;i<path.length;i++){let a=path[i-1],b=path[i],ring=(q,k)=>{let t=k/sides*2*PI;return [[q[0]+q[3]*cos(t),q[1],q[2]+q[3]*sin(t)],[cos(t),0,sin(t)],[k/sides*2,q[1]*up]]}
  for(let k=0;k<sides;k++)for(let q of [ring(a,k),ring(b,k),ring(b,k+1),ring(a,k),ring(b,k+1),ring(a,k+1)]){p.push(...q[0]);n.push(...q[1]);u.push(...q[2])}}
 let g=new T.BufferGeometry();for(let [k,a,s] of [['position',p,3],['normal',n,3],['uv',u,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,s))
 materials.set(g,new T.MeshLambertMaterial({map}));return g}
// London plane, the tree of Claremont's streets: a pale trunk with patches of grey and olive bark that runs on to the top, steep limbs
// one above the other, and a tall crown of fresh green that begins well over the street, with sky and limbs showing through it.
const plane=(()=>{
 let kept=seed;seed=23
 let cv=document.createElement('canvas');cv.width=cv.height=128;let b=cv.getContext('2d');b.fillStyle='#c9c2ae';b.fillRect(0,0,128,128)
 for(let i=0;i<190;i++){let x=next()*128,y=next()*128,r=2+next()*6,l=1.1+next()*1.3;b.globalAlpha=.3+.35*next();b.fillStyle=['#ddd6c5','#aea692','#a29b86','#bcb39d','#d6cfbd','#a99f8a'][i%6];for(let u of [-128,0,128])for(let v of [-128,0,128]){b.beginPath();b.ellipse(x+u,y+v,r,r*l,0,0,7);b.fill()}}
 let bark=new T.CanvasTexture(cv);bark.colorSpace=T.SRGBColorSpace;bark.wrapS=bark.wrapT=T.RepeatWrapping;bark.anisotropy=4
 // leaves with five points, as wide as a hand
 let green=['#7b9a55','#8ba964','#6b8a47','#98b375','#5c7a40','#82a05c'];cv=document.createElement('canvas');cv.width=cv.height=256;b=cv.getContext('2d')
 for(let i=0;i<84;i++){let a=next()*2*PI,d=Math.sqrt(next())*110,x=128+d*cos(a),y=128+d*sin(a)
  for(let j=0;j<7;j++){let q=next()*2*PI,s=3+next()*10,X=x+s*cos(q),Y=y+s*sin(q),t=next()*7,r=4.4+next()*2.8;b.fillStyle=green[Math.floor(next()*6)];b.beginPath();for(let k=0;k<10;k++){let e=t+k*PI/5,l=k%2?r*.55:k?r:r*1.25;b.lineTo(X+l*cos(e),Y+l*sin(e))}b.fill()}}
 let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 // [x, height, z, radius]: the trunk, its limbs, and the branches that leave them
 let stem=[[0,-.03,0,.036],[0,.02,0,.029],[.006,.12,.004,.0245],[.004,.24,-.004,.0215],[.014,.36,.006,.017],[0,.5,.026,.0128],[.024,.64,.028,.0095],[.01,.78,.044,.006],[.02,.93,.05,.002]],limbs=[
  [[.004,.21,0,.015],[-.07,.31,-.02,.0135],[-.12,.44,-.045,.0105],[-.2,.57,-.06,.0075],[-.28,.7,-.08,.002]],
  [[.006,.28,0,.013],[.09,.37,-.045,.011],[.17,.47,-.085,.0085],[.25,.58,-.1,.0058],[.34,.68,-.13,.002]],
  [[.012,.35,.006,.0115],[-.01,.44,.1,.0095],[-.03,.54,.18,.0075],[-.01,.64,.26,.005],[-.03,.73,.34,.002]],
  [[.006,.43,.015,.0102],[.05,.52,-.07,.0085],[.04,.62,-.17,.0066],[.07,.73,-.24,.0045],[.06,.81,-.3,.002]],
  [[.01,.56,.028,.0088],[-.07,.65,.06,.007],[-.13,.74,.05,.005],[-.17,.84,.08,.002]]],twigs=[],tips=[]
 for(let l of limbs)l.forEach((p,k)=>{if(!k||k===l.length-1)return;let q=l[k+1],a=Math.atan2(q[2]-p[2],q[0]-p[0])+(k%2?1:-1)*(.8+.5*next()),r=.1+.07*next(),e=[p[0]+r*cos(a),p[1]+.05+.07*next(),p[2]+r*sin(a),.002];twigs.push([[p[0],p[1],p[2],p[3]*.5],e]);tips.push(e)})
 let trunk=wood([[8,stem],...limbs.map(l=>[5,l]),...twigs.map(t=>[3,t])],bark,16)
 // leaves at the ends of the branches, round the top, and all over an egg-shaped crown with gaps in it
 let cards=[...tips,...limbs.map(l=>l.at(-1)),...limbs.map(l=>l.at(-2)),stem.at(-1),stem.at(-2)].map(([x,y,z])=>[x,y+.02,z,.24+.08*next()])
 for(let i=0;cards.length<150;i++){let y=.27+.71*((i*.618+.2)%1)**.75,a=i*2.39996,r=.47*Math.sqrt(Math.max(.05,1-((y-.58)/.45)**2))*(.55+.47*next());if(Math.sin(a*2+y*9)+Math.sin(a*3-y*14)>1.1)continue;cards.push([r*cos(a),y,r*sin(a),.21+.09*next()])}
 let leaves=foliage(cards.map(([x,y,z,k])=>[x,y,z,k,3,.6]),.34,map,true)
 seed=kept;return {trunk,leaves,stem:[[0,0,0,.03],...stem.slice(2,6)],limbs:limbs.map(l=>l.slice(0,4))}})()
// Leaves of low bushes, in small clumps that are light on top and dark below. The left half of the picture is leaves from
// edge to edge, for the body of a bush, and the right half one spray of them with sky round it, for what sticks out of it.
function leafage(tones,{long=5,thin=2.2,clump=22,n=260}={}){ // tones: from the shade to the light
 let W=256,cv=document.createElement('canvas');cv.width=2*W;cv.height=W;let b=cv.getContext('2d');b.lineCap='round'
 let tuft=(x,y,r,light)=>{for(let i=0;i<r*r*.26;i++){
  let a=next()*2*PI,d=Math.sqrt(next())*r,u=d*cos(a),v=d*sin(a),k=clamp(light-.46*v/r+(next()-.5)*.5,0,.999),q=-PI/2+(next()-.5)*2.6+.5*u/r
  b.strokeStyle=tones[Math.floor(k*tones.length)];b.lineWidth=thin*(.7+.6*next());b.beginPath();b.moveTo(x+u,y+v);b.lineTo(x+u+long*cos(q),y+v+long*sin(q));b.stroke()}}
 b.fillStyle=tones[0];b.fillRect(0,0,W,W);b.save();b.beginPath();b.rect(0,0,W,W);b.clip()
 for(let i=0;i<n;i++){let x=next()*W,y=next()*W,r=clump*(.55+.7*next()),l=.2+.5*next();for(let u of [0,W,-W])for(let v of [0,W,-W])if(x+u>-r-9&&x+u<W+r+9&&y+v>-r-9&&y+v<W+r+9)tuft(x+u,y+v,r,l)}
 b.restore()
 for(let i=0;i<n*.34;i++){let a=next()*2*PI,d=Math.sqrt(next())*(84+20*sin(a*3+1)*sin(a*5)),r=clump*(.4+.55*next());tuft(W*1.5+d*cos(a),W/2+d*sin(a),Math.min(r,122-d),.28+.5*next())}
 let t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
// Light falls on the bush as a whole, whichever side of a leaf is seen
const lit=m=>{let was=m.onBeforeCompile;m.onBeforeCompile=s=>{was(s);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;')};m.customProgramCacheKey=()=>'lit leaves';return m}
// A bush as one mass: a lumpy dome 1 high and 1 across, and sprays that stand out of it. Light falls on it as on a round body.
const DOME=[[0,.42],[.22,.5],[.5,.46],[.74,.35],[.91,.2],[1,0]]
function mass(leaves,{sides=8,rings=4,cards=12,size=.46,lump=.17,shade=.34,grain=.5}={}){
 let p=[],n=[],u=[],c=[],o=new T.Object3D(),v=new T.Vector3(),shift=[next()*9,next()*9]
 let out=(a,y)=>{let k=y*(DOME.length-1)*.999,i=0;while(DOME[i+1][0]<y&&i<DOME.length-2)i++;let [h,r]=DOME[i],[H,R]=DOME[i+1];return (r+(R-r)*(y-h)/(H-h))*(1+lump*(sin(a*2+shift[0])*.6+sin(a*3+shift[1]+y*4)*.6+.5*sin(a*5+shift[0]*3-y*5)))}
 let add=(x,y,z,s,t,k)=>{p.push(x,y,z);v.set(x,(y-.3)*.9+.12,z).normalize();n.push(v.x,v.y,v.z);u.push(s,t);let q=(shade+(1-shade)*clamp(y*1.35,0,1))*k;c.push(q,q,q)}
 let heights=Array.from({length:rings+1},(_,i)=>sin(i/rings*PI/2)**1.15),at=(i,j)=>{let a=(i+(j%2)*.5)/sides*2*PI,r=out(a,heights[j]);return [r*cos(a),heights[j]*(1+.1*lump*sin(a*3+j)),r*sin(a)]}
 for(let j=0;j<rings;j++)for(let i=0;i<sides;i++){
  let q=[at(i,j),at(i+1,j),at(i,j+1),at(i+1,j+1)],w=.5*grain,h=grain,s=.01+(.48-w)*next(),t=.01+(.98-h)*next(),m=[[s,t],[s+w,t],[s,t+h],[s+w,t+h]],faces=j===rings-1?[[0,2,1]]:j%2?[[0,2,1],[1,2,3]]:[[0,2,1],[1,2,3]]
  for(let f of faces)for(let k of f)add(...q[k],...m[k],.86)}
 for(let i=0;i<cards;i++){
  let y=.06+.82*((i*.618+.3)%1),a=i*2.39996+shift[0],r=out(a,y)*(.86+.2*next());v.set(cos(a),(y-.25)*1.5,sin(a)).normalize()
  o.position.set(r*cos(a),y*(.94+.1*next()),r*sin(a));o.lookAt(o.position.x+v.x+(next()-.5)*.9,o.position.y+v.y+(next()-.5)*.9,o.position.z+v.z+(next()-.5)*.9);o.rotateZ((next()-.5)*1.4);o.scale.setScalar(size*(.75+.5*next())*(1.08-.42*y*y));o.updateMatrix()
  let q=[[0,0],[1,0],[1,1],[0,1]].map(([s,t])=>[new T.Vector3(s-.5,t-.5,0).applyMatrix4(o.matrix),.5+.5*s,t]);for(let k of [0,1,2,0,2,3])add(q[k][0].x,Math.max(q[k][0].y,-.05),q[k][0].z,q[k][1],q[k][2],1.08)}
 let g=new T.BufferGeometry();for(let [k,a,s] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s))
 materials.set(g,leaves);foliageSet.add(g);return g}

const tone=(x,z,dull=.14)=>new T.Color().setHSL(.2+.06*hash(x,z),dull,.82+.2*hash(z,x))
CITY.plants={
 [PINE](x,z,h,w){ // its trunk and limbs are the gum's in brown, so that a street with both is not drawn in more goes
  let a=hash(x,z)*6.28,t=.12+h*.03,c=new T.Color(0x86705f).multiplyScalar(.85+.3*hash(z,x)),u=x+w*.03*cos(a),v=z+w*.03*sin(a)
  bough(gumTrunk,c,x,-.3,z,u,h*.86,v,t)
  for(let [k,r,y] of [[0,.3,.58],[2.2,.3,.64],[4.2,.27,.69]])bough(gumTrunk,c,x+(u-x)*y,h*y,z+(v-z)*y,x+w*r*cos(a+k),h*.86,z+w*r*sin(a+k),t*.42)
  shape(umbrella,tone(x,z),x,0,z,w,h,w,0,a);treeFoot(x,z,w*.026,[[x,0,z,t*.5],upLimb([x,0,z,t*.5],[u,h*.86,v,t*.3],.9)])},
 [BENT](x,z,h,w){ // wild olive or milkwood: crooked stems and a flat crown, leaning away from the south-easter
  let k=hash(x,z),a=k*6.28,lean=x>5800&&z>3300?.08:.2+.14*hash(z,x),b=.78+.5*(k-.5),u=x-h*lean*cos(b),v=z-h*lean*sin(b) // less of it in the shelter of the mountain
  let t=.14+.022*h,limbs=[]
  for(let i=0;i<(h>5?2:1);i++){let X=u+w*.16*cos(a+i*3),Z=v+w*.16*sin(a+i*3);bough(gumTrunk,0x85786a,x,-.2,z,X,h*.62,Z,t);limbs.push([upLimb([x,0,z,t*.5],[X,h*.62,Z,t*.3],.95)])}
  treeFoot(x,z,.2,[[x,0,z,t*.5]],limbs)
  let c=new T.Color().setHSL(.21+.05*k,.09,.86+.16*hash(z,x))
  shape(domeLeaf,c,u,h*.76,v,w*1.05,h*.46,w*.9,0,a)
  shape(domeLeaf,c,u-w*.26*cos(b),h*.84,v-w*.26*sin(b),w*.66,h*.34,w*.62,0,a*2)},
 9:(x,z)=>CITY.limbed(x,z), // the trees of the streets in city/homes.js
 [PLANE](x,z,h,w,lean=[0,0]){ // its head can stand to one side, `lean` in metres; lean[2] is a tint of its leaves, and with lean[3] they grow twice as thick
  let c=tone(x,z,.1);if(lean[2]){c.r*=lean[2][0];c.g*=lean[2][1];c.b*=lean[2][2]}
  let a=hash(x,z)*6.28,C=w*cos(a),D=w*sin(a),k=.94+.14*hash(z,x),put=(g,c,C,D)=>{dummy.matrix.set(C,lean[0],D,x,0,h,0,0,-D,lean[1],C,z,0,0,0,1);inBatch(g,c)}
  put(plane.trunk,new T.Color(k,k,k),C,D);put(plane.leaves,c,C,D);if(lean[3])put(plane.leaves,c,-D,C)
  let to=([u,y,v,r])=>[x+C*u+D*v+lean[0]*y,h*y,z+C*v-D*u+lean[1]*y,w*r]
  treeFoot(x,z,w*.031,plane.stem.map(to),plane.limbs.map(l=>l.map(to)))},
 [SHEOAK](x,z,h,w){ // dark stems that part low down and go up steeply, with soft tufts of needles along them and sky in between
  if(!fitsUnder(x,z,h,w*.4))return
  tuft??=foliage(Array.from({length:11},(_,i)=>{let y=1-2*(i+.5)/11,r=Math.sqrt(1-y*y)*.3,a=i*2.39996;return [r*cos(a),.5+y*.32,r*sin(a),.62+.2*next(),2.6]}),.45,tufts(['#33422b','#40502f','#4d5f39','#5b6d42','#3a4a33'],64,20,17,2.6,24))
  let k=hash(x,z),q=hash(z,x),a=k*6.28,t=.14+h*.021,bark=new T.Color(0x6e6058).multiplyScalar(.8+.3*q),fork=h*(.24+.08*q),fx=x+h*.025*cos(a),fz=z+h*.025*sin(a),foot=[fx,fork,fz,t*.3],limbs=[]
  bough(gumTrunk,bark,x,-.3,z,fx,fork,fz,t)
  for(let i=0,n=h>9?4:3;i<n;i++){
   let b=a+i*6.28/(n-1)+q,out=w*(i?.2+.1*hash(i,x):.03),top=h*(i?.7+.16*hash(z,i):.93),u=fx+out*cos(b),v=fz+out*sin(b),shade=new T.Color().setHSL(.2+.06*hash(i,z),.1,.78+.2*hash(x,i))
   bough(gumTrunk,bark,fx,fork-.25,fz,u,top,v,t*(i?.5:.66));limbs.push([upLimb(foot,[u,top,v,t*.16],.85)])
   for(let [f,size,e] of [[.34,.36,-1.1],[.6,.44,1.2],[.84,.42,-.4],[1.02,.32,0]]){let r=w*(1.02-f)*.3,s=w*size*(.9+.25*hash(i,f)),y=fork+(top-fork)*f;shape(tuft,shade,fx+(u-fx)*f+r*cos(b+e),y-h*.07,fz+(v-fz)*f+r*sin(b+e),s,h*.19,s,0,b*3+f*9)}}
  treeFoot(x,z,t*.5,[[x,0,z,t*.5],foot],limbs)},
 [FIG](x,z,h,w){if(fitsUnder(x,z,h,w*.45))coastTree(x,z,h,w)},
 [LEAFY](x,z,h,w){if(fitsUnder(x,z,h,w*.45))broadleaf(x,z,h,w)},
 [LIMBS](x,z,h,w){if(fitsUnder(x,z,h,w*.45))(kit??=CITY.kit([0,0],[1,0],{sparse:1})).tree(x,z,{h,w,low:.3,round:1,limbs:6,thick:h*.034,bark:0x93887a,leaf:BROAD})}}
const BROAD=[0xcbd08c,0xb4bb74,0xdadda0,0xa3ab66]
let tuft=null,kit=null
// olive scrub of the slopes, and the greener bush of ravines and roadsides
const scrubLeaf=lit(leafMat(leafage(['#25250f','#3a3a1d','#50502b','#68673b','#807d4d','#99946a'],{long:5,thin:1.9,clump:20})))
const bushLeaf=lit(leafMat(leafage(['#141b0a','#25300f','#38461a','#4d5d27','#647437','#7f8d4f'],{long:6,thin:2.8,clump:26,n:220})))
CITY.leaves={tufts,needles,foliage,leafage,lit,mass,scrubLeaf,bushLeaf,umbrella,ring,tone,next,beside,near,wood,plane:plane.leaves}
}
