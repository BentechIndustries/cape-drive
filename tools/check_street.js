// Finds what looks wrong along a street: awnings and balconies that aren't joined to a wall, posts and columns that stand in
// the road or stop short of what they carry, anything else that reaches over the kerb, and signs that are cut off, covered,
// drawn over each other or have a post through them. Also buildings that leave no room to walk between them and the kerb. Also
// leaves that hang in the air with no wall, branch or ground near them.
//
//   node tools/check_street.js                      the whole map, some minutes
//   node tools/check_street.js claremont            the squares of one district, as the folders in city/ are named
//   node tools/check_street.js --at 7430,7060,150   within 150 m of a spot, in game metres; the radius may be left out
//   add --known                                     also prints what street_known.json lists
//
// Every new or changed place has to pass before it is merged. Look at its streets yourself as well, from both pavements and
// from the driver's seat: a check only finds the mistakes it knows.
//
// Places that were there before this check still have faults. street_known.json lists them, so that they don't hide a new
// one. Take a line out when you have fixed it, and never add a new place. --learn writes the list again, from the whole map.
//
// Needs Playwright with Chromium. It draws every building again, close-up parts included, and looks at the pieces that
// were drawn, not at the code that drew them. Each line has the place and the code it came from. It ends with exit code 1
// if it finds a fault. A place where the real street does the same goes into SPOTS below, with the reason.
const {chromium}=require('playwright'),path=require('path'),fs=require('fs')
const args=process.argv.slice(2),take=k=>{const i=args.indexOf(k);return i<0?null:args.splice(i,2)[1]}
const has=k=>args.includes(k),near=take('--at')?.split(',').map(Number),json=take('--json'),only=args.filter(a=>!a.startsWith('--'))
const WORKERS=+process.env.WORKERS||3

// where the real street has it too: [x, z, radius, why]
const SPOTS=[
 [2624,1675,5,"the gates of the Company's Garden, on the paving at the end of Orange Street"],
 [3162,-1422,5,'the footbridge of Victoria Wharf, more than 4 m above Breakwater Boulevard'],
 [3306,-1555,10,'the platforms of the bus station at the Waterfront'],
 [3636,425,14,"glass roofs over Saint George's Mall, where nobody drives"],
 [3690,903,6,'buses parked in Castle Street'],[3704.5,914,6,'the same'],[3720,927.6,3,'the same'],[3745.5,956,5,'the same'],
 [3282,-1532,14,'the MyCiTi station in the middle of Breakwater Boulevard'],
 [3724,934,22,'the bus shelters of the Parade, along Castle Street'],
 [3639.6,804.5,14,'Lower Plein Street runs under the building'],
 [4014,129,4,'a pier of the footbridge'],
 [5950.4,784.1,2,'the fence of the railway ends under the road bridge'],
 [6412,6567,5,'the gate across the closed end of Finsbury Avenue'],
 [7418.9,7345.6,11,'the canopy of Denims in Main Road, Claremont, hangs from the wall over the whole pavement'],
 [7448.1,7387.5,6,'the roof of Mazda in Main Road, Claremont, reaches 10 m past its glass front'],
 [7238,6991,7,'delivery bikes in their bays at the kerb of Corwen Street'],
 [7261.6,6989.4,2,'the offices of Sunclare reach out over the pavement, on columns two storeys high'],
 [7294.9,6961.1,2,'the bow of Renewal House, over the pavement on a single column'],
 [7290.1,7021.9,2,'the round offices at Corwen Street are wider than the shops below them']]
const LIST=path.join(__dirname,'street_known.json')

// ---- runs in the page before anything else: how wide every line of letters is, and the canvas it has to fit on
function letters(){
 const real=CanvasRenderingContext2D.prototype.fillText,list=window.lettersDrawn=[]
 CanvasRenderingContext2D.prototype.fillText=function(text,x,y,most){
  const w=Math.min(this.measureText(text).width,most??1e9),a=this.textAlign,m=this.getTransform(),from=x-(a==='center'?w/2:a==='right'||a==='end'?w:0)
  list.push({text:String(text),x,y,w,canvas:this.canvas,wide:this.canvas.width,over:m.b||m.c?0:Math.max(-(from*m.a+m.e),(from+w)*m.a+m.e-this.canvas.width),squeeze:w/this.measureText(text).width,at:list.length<4000&&this.canvas.width>40?new Error().stack.split('\n')[2]:''})
  return real.apply(this,arguments)}}

// ---- runs in the page, right after quad(), shape() and shopSign() are defined
function watch(){
 Error.stackTraceLimit=14
 const helpers=/^(quad|panel|block|slab|strip|side|face|box|box_|shape|pole|beam|part|run|posts|columns|all|shape_|lined|turned|column|ledge|awning|words|glass|windows|lettering|raise|capture|work|piece|each|at3|bar|fn|roofSlope|shopSign)$/
 const where=()=>{const l=new Error().stack.split('\n').slice(3).map(l=>[/at (?:[\w.]+\.)?([\w$]+) \(/.exec(l)?.[1]||'',/([\w.-]+:\d+):\d+\)?$/.exec(l)?.[1]||'']).filter(q=>q[1]&&!q[1].startsWith('check_')),own=l.find(q=>!helpers.test(q[0])&&!q[1].startsWith('index.html'))||l.find(q=>!helpers.test(q[0]))||l[0]||['','?'];return [...new Set([own.join(' ').trim(),l[0]?.join(' ').trim()])].filter(Boolean).join(', by ')}
 const W=window.streetWatch={on:false,quads:[],signs:[],names:new Map}
 const real=quad;window.quad=function(s,q,n,col,uv,win,kind){if(W.on&&s!==unseen)W.quads.push({q:q.map(v=>[...v]),n:[...n],kind:s.kind==='rail'?'rail':'part',type:kind[0],from:W.name||where()});return real(s,q,n,col,uv,win,kind)}
 // poles, beams and boxes that are drawn many times: gather() reads them back from the lists of the game, this only notes the code
 for(const [k,n] of [['shape',0],['beam',8]]){const form=window[k];window[k]=function(...a){const r=form.apply(this,a),g=a[n]||tube;if(W.on)(W.names.get(g)||W.names.set(g,[]).get(g))[batches.get(g).length-1]=where();return r}}
 const sign=shopSign;window.shopSign=function(x,y,z,w,h,nx,nz,k){const r=sign(x,y,z,w,h,nx,nz,k)
  if(W.on){const {u,e,p}=signQuads,U=u.slice(-12).filter((_,i)=>i%2===0),Y=p.slice(-18).filter((_,i)=>i%3===1),wide=e?2*e.at(-2):w // the letters come last. `e` holds half the size of a board, `u` then the scale of its letters
   W.signs.push({x,y,z,w:wide,h:Math.max(...Y)-Math.min(...Y),nx,nz,k,shown:(e?wide*u.at(-2):Math.max(...U)-Math.min(...U))*2048,from:where()})}
  return r}
 const add=T.Object3D.prototype.add;T.Object3D.prototype.add=function(...list){if(W.on&&this===plaques)for(const o of list)o.userData.from??=where();return add.apply(this,list)}}

// ---- runs in the page once it has loaded
function prepare(){
 const W=streetWatch,floor=Math.floor,min=Math.min,max=Math.max,abs=Math.abs,hyp=Math.hypot,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
 const tables=[],tile=CITY.tile;CITY.step=()=>{}
 CITY.tile=(area,i,j,data)=>{if(tables.some(t=>t[0]===area&&t[1]===i&&t[2]===j))return;tile(area,i,j,data);tables.push([area,i,j,data])}
 window.fetchTables=async(at,only)=>{
  const asked=name=>!only.length||only.includes(name),near=([i,j])=>!at||hyp(max(0,abs((i+.5)*500-at[0])-250),max(0,abs((j+.5)*500-at[1])-250))<at[2]+30
  // the squares round an area come along: what stands there may hold something up here
  const own=new Set(CITY.areas.filter(a=>asked(a.name)).flatMap(a=>a.tiles.map(String))),beside=([i,j])=>[-1,0,1].some(u=>[-1,0,1].some(v=>own.has(i+u+','+(j+v))))
  for(const a of CITY.areas)await Promise.all(a.tiles.filter(q=>near(q)&&(asked(a.name)||beside(q))).map(([i,j])=>new Promise(ok=>{const s=document.createElement('script');s.src=`city/${a.name}/${i}_${j}.js`;s.onload=s.onerror=()=>{s.remove();ok()};document.head.append(s)})))
  const sea=new Map();for(const b of B){const [x,z]=b[2][0],k=floor(x/500)+','+floor(z/500);sea.has(k)?sea.get(k).push(b):sea.set(k,[b])}for(const [k,B] of sea)tables.push(['sea-point',...k.split(',').map(Number),{B}])
  tables.sort((a,b)=>asked(b[0])-asked(a[0])||(a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]||a[2]-b[2]))
  return tables.filter(t=>asked(t[0])).map(t=>t.slice(0,3))}
 // how many dots wide the letters of each shop's name are on the sheet of signs
 const ink=new Map();for(const l of lettersDrawn)if(l.canvas===signAtlas)ink.set(floor(l.x/512)+floor(l.y/40)*4,[l.w,l.text])

 // the platforms of the railway are a mesh of their own
 // the deck of a footbridge over the line holds up its own roof
 const onFootbridge=([x,y,z])=>(CITY.rails?.foot||[]).some(([w,pts])=>pts.some(([a,b,h],i)=>{const e=pts[i+1];if(!e)return false;const u=e[0]-a,v=e[1]-b,t=max(0,min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));return hyp(x-a-t*u,z-b-t*v)<w/2+.3&&abs(y-h-t*(e[2]-h))<.6}))
 const onPlatform=(x,z)=>(CITY.rails?.platforms||[]).some(p=>{let c=false;p.forEach(([a,b],i)=>{const [u,v]=p[(i+1)%p.length];if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))c=!c});return c})
 const CELL=3,KERB=.4 // metres over the kerb that nobody notices
 window.streetFaults=(n,at)=>{
  const data=tables[n][3],was=[bins,plaques,holds],faults=[],inReach=(x,z,r=0)=>!at||hyp(x-at[0],z-at[1])<at[2]+r
  const empty=()=>{blocks.length=furniture.length=lights9.length=yardPlants.length=shopfronts.length=knockables.length=0;batches.clear();for(const k in signQuads)signQuads[k].length=0;for(const k in lines)lines[k].length=0}
  const pieces=[],signs=[],boards=[] // boards: everything with letters or a picture on it, whichever way it hangs
  // pieces: what shares corners belongs together
  const box=[[[0,1,0],[[-1,1,-1],[-1,1,1],[1,1,1],[1,1,-1]]],[[0,-1,0],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]],[[1,0,0],[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],[[-1,0,0],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]]],[[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],[[0,0,-1],[[-1,-1,-1],[-1,1,-1],[1,1,-1],[1,-1,-1]]]],V=new T.Vector3
  // the ground lifts every corner of these when they are drawn, so their height is above it. A terrace with upright sides
  // (CITY.shelves) doesn't lift them. The limbs of trees come without a name
  // Leaves reach round every branch, so they are kept apart: they only have to hang near something
  const leaves=[],leafBox=(g,m,from,guest)=>{const {min:lo,max:hi}=g.boundingBox,l={from,guest,x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9};for(const x of [lo.x,hi.x])for(const y of [lo.y,hi.y])for(const z of [lo.z,hi.z]){V.set(x,y,z).applyMatrix4(m);l.x0=min(l.x0,V.x);l.x1=max(l.x1,V.x);l.y0=min(l.y0,V.y);l.y1=max(l.y1,V.y);l.z0=min(l.z0,V.z);l.z1=max(l.z1,V.z)}l.held=l.y0<.6;const up=gnd(m.elements[12],m.elements[14]);l.y0+=up;l.y1+=up;leaves.push(l)}
  const shapes=guest=>{for(const [g,list] of batches){if(!g.boundingBox)g.computeBoundingBox();if(foliageSet.has(g)||g===palmBlade){let i=0;for(const [m] of list)leafBox(g,m,W.names.get(g)?.[i++]||'a tree',guest);continue}const {min:lo,max:hi}=g.boundingBox,k=g===cube||g===airCube?1:.85
   list.forEach(([m],i)=>{const from=W.names.get(g)?.[i]||'a tree';for(const [n,l] of box){V.set(...n).transformDirection(m);W.quads.push({n:[V.x,V.y,V.z],kind:'shape',type:-1,from,q:l.map(([a,b,c])=>{V.set((lo.x+hi.x)/2+a*k*(hi.x-lo.x)/2,b<0?lo.y:hi.y,(lo.z+hi.z)/2+c*k*(hi.z-lo.z)/2).applyMatrix4(m);return [V.x,V.y+gnd(V.x,V.z)-shelfAt(V.x,V.z),V.z]})})}})}W.names.clear()}
  const gather=(label,guest)=>{shapes(guest)
   const up=[],top=i=>{while(up[i]!==i)i=up[i]=up[up[i]];return i},spot=new Map,list=W.quads
   list.forEach((e,i)=>{up.push(i);for(const p of e.q){const k=Math.round(p[0]*200)+','+Math.round(p[1]*200)+','+Math.round(p[2]*200),j=spot.get(k);if(j===undefined)spot.set(k,i);else up[top(i)]=top(j)}})
   const made=new Map;list.forEach((e,i)=>{const k=top(i);let o=made.get(k);if(!o)made.set(k,o={quads:[],from:e.from,kind:e.kind,label,x0:1e9,x1:-1e9,y0:1e9,y1:-1e9,z0:1e9,z1:-1e9});o.quads.push(e);e.o=o;for(const [x,y,z] of e.q){o.x0=min(o.x0,x);o.x1=max(o.x1,x);o.y0=min(o.y0,y);o.y1=max(o.y1,y);o.z0=min(o.z0,z);o.z1=max(o.z1,z)}})
   for(const o of made.values()){o.guest=guest;pieces.push(o)}W.quads=[]
   if(guest)W.signs=[]
   for(const s of W.signs){const i=ink.get(s.k);signs.push({...s,text:i?.[1]||'?',ink:i?.[0]||0,sheet:true})}W.signs=[]
   if(!guest)for(const o of plaques.children)if(o.geometry?.type==='PlaneGeometry'&&!o.rotation.x&&!o.rotation.z){const {width:w,height:h}=o.geometry.parameters,c=o.material.map?.image,l=c&&lettersDrawn.filter(l=>l.canvas===c);if(l?.length)signs.push({x:o.position.x,y:o.position.y,z:o.position.z,w:o.userData.label?.[0]??w,h:o.userData.label?.[1]??h,nx:sin(o.rotation.y),nz:cos(o.rotation.y),text:l.map(q=>q.text).join(l[0].text.length>1?' ':''),over:max(...l.map(q=>q.over/q.wide)),from:o.userData.from||'a board'})}
   if(!guest)for(const o of plaques.children)if((o.geometry?.type==='PlaneGeometry'||o.geometry?.type==='CircleGeometry')&&o.material.map){o.updateMatrixWorld();const {width,height,radius}=o.geometry.parameters,e=o.matrixWorld.elements,[X,Y,N]=[0,4,8].map(k=>[e[k],e[k+1],e[k+2]]),[u,v,t]=[X,Y,N].map(k=>hyp(...k)),c=o.material.map.image
    boards.push({x:e[12],y:e[13],z:e[14],w:o.userData.label?.[0]??(width??radius*2)*u,h:o.userData.label?.[1]??(height??radius*2)*v,X:X.map(k=>k/u),Y:Y.map(k=>k/v),N:N.map(k=>k/t),text:lettersDrawn.filter(l=>l.canvas===c).slice(0,3).map(l=>l.text).join(' / ')||'a picture',from:o.userData.from||'a board'})}
   // what a landmark adds as a mesh of its own is only there to hold other things
   for(const o of plaques.children)if(o.isMesh&&o.geometry?.type!=='PlaneGeometry'&&o.geometry?.attributes.position?.array){o.updateMatrixWorld();const P=o.geometry.attributes.position,I=o.geometry.index?.array,N=min(I?I.length:P.count,60000),v=new T.Vector3,at=i=>{v.fromBufferAttribute(P,I?I[i]:i).applyMatrix4(o.matrixWorld);return [v.x,v.y,v.z]},p={quads:[],from:'a mesh',kind:'mesh',label,guest,held:true,x0:0,x1:0,y0:0,y1:0,z0:0,z1:0}
    for(let i=0;i+2<N;i+=3){const q=[at(i),at(i+1),at(i+2)],a=q[1].map((v,k)=>v-q[0][k]),b=q[2].map((v,k)=>v-q[0][k]),n=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=hyp(...n);if(l>1e-6)p.quads.push({q,n:n.map(v=>v/l),kind:'mesh',from:'a mesh',o:p})}pieces.push(p)}
   plaques.clear?.();empty()}
  const grid=new Map,cellsOf=(x0,z0,x1,z1,fn)=>{for(let i=floor(x0/CELL);i<=floor(x1/CELL);i++)for(let j=floor(z0/CELL);j<=floor(z1/CELL);j++)fn(i*65536+j)}
  const draw=({B,local},touches)=>{const guest=!!touches
   for(const b of B)if(b[2].some(p=>inReach(...p,40))&&(!guest||touches(b[2]))){bins=new Map;plaques=new T.Group;holds=null;W.quads=[];W.signs=[];try{raise(b)}catch(e){if(!guest)faults.push({kind:'error',x:b[2][0][0],z:b[2][0][1],from:e.message})}gather(b[3]||'',guest)}
   for(const [x,z,r,fn] of local||[])if(inReach(x,z,r+30)&&(!guest||touches([[x-r,z-r],[x+r,z+r]]))){bins=new Map;plaques=new T.Group;W.quads=[];W.signs=[];try{fn()}catch(e){if(!guest)faults.push({kind:'error',x,z,from:e.message})}gather('',guest)}}
  W.on=true
  try{
   draw(data)
   // what is drawn with a square next door and stands against something here is a guest: it holds things up, but is looked at in its own square
   const mine=new Set;for(const o of pieces)for(const {q} of o.quads)cellsOf(min(...q.map(p=>p[0]))-1,min(...q.map(p=>p[2]))-1,max(...q.map(p=>p[0]))+1,max(...q.map(p=>p[2]))+1,k=>mine.add(k))
   const touches=l=>{let hit=false;cellsOf(min(...l.map(p=>p[0])),min(...l.map(p=>p[1])),max(...l.map(p=>p[0])),max(...l.map(p=>p[1])),k=>hit||=mine.has(k));return hit}
   for(const t of tables)if(t!==tables[n]&&abs(t[1]-tables[n][1])<2&&abs(t[2]-tables[n][2])<2)draw(t[3],touches)
  }finally{W.on=false;[bins,plaques,holds]=was}
  const quads=[];for(const o of pieces)for(const e of o.quads){e.x0=min(...e.q.map(p=>p[0]));e.x1=max(...e.q.map(p=>p[0]));e.z0=min(...e.q.map(p=>p[2]));e.z1=max(...e.q.map(p=>p[2]));e.y0=min(...e.q.map(p=>p[1]));e.y1=max(...e.q.map(p=>p[1]));e.d=dot(e.n,e.q[0]);quads.push(e);cellsOf(e.x0-.2,e.z0-.2,e.x1+.2,e.z1+.2,k=>grid.has(k)?grid.get(k).push(e):grid.set(k,[e]))}
  const at_=(x,z)=>grid.get(floor(x/CELL)*65536+floor(z/CELL))||[]
  // is the point over or under this flat piece, and how high is that piece there?
  const over=(e,x,z,r=0)=>{let s=0;for(let i=0,l=e.q.length;i<l;i++){const a=e.q[i],b=e.q[(i+1)%l],w=hyp(b[0]-a[0],b[2]-a[2]);if(w<.001)continue;const c=((b[0]-a[0])*(z-a[2])-(b[2]-a[2])*(x-a[0]))/w;if(c>r){if(s<0)return NaN;s=1}else if(c<-r){if(s>0)return NaN;s=-1}}return (e.d-e.n[0]*x-e.n[2]*z)/e.n[1]}
  // is there an upright piece within r of the point, at its height?
  const wallBy=(x,y,z,r,not)=>at_(x,z).some(e=>{if(e.o===not||abs(e.n[1])>.5||e.y0>y+.12||e.y1<y-.12||x<e.x0-r||x>e.x1+r||z<e.z0-r||z>e.z1+r)return false
   const l=hyp(e.n[0],e.n[2]),off=(e.n[0]*x+e.n[1]*y+e.n[2]*z-e.d)/l;if(abs(off)>r)return false;const tx=e.n[2]/l,tz=-e.n[0]/l,s=x*tx+z*tz,k=e.q.map(p=>p[0]*tx+p[2]*tz);return s>min(...k)-.12&&s<max(...k)+.12})
  const tell=(kind,o,x,y,z,more)=>{if(!inReach(x,z))return;const same=faults.find(f=>f.kind===kind&&f.from===o.from&&hyp(f.x-x,f.z-z)<14&&f.label===o.label);if(same){same.times++;return}faults.push({kind,x:+x.toFixed(1),y:+y.toFixed(1),z:+z.toFixed(1),label:o.label,from:o.from,times:1,more,eye:eyeFor(x,z,o)})}
  // where a player would stand to see it: in front of a sign, or out in the nearest road
  const eyeFor=(x,z,o)=>{let n=o.nx===undefined?null:[o.nx,o.nz],far=9;if(!n){const s=roadAt(x,z)[1];if(!s)return [x+8,z+6];const p=s.u-s.X,q=s.v-s.Z,t=max(0,min(1,((x-s.X)*p+(z-s.Z)*q)/(p*p+q*q||1))),a=s.X+t*p-x,b=s.Z+t*q-z,l=hyp(a,b);n=l>2?[a/l,b/l]:[1,0];const w=hyp(p,q)||1;return [x+n[0]*max(6,l)+p/w*7,z+n[1]*max(6,l)+q/w*7].map(v=>+v.toFixed(1))}return [x+n[0]*far+n[1]*3,z+n[1]*far-n[0]*3].map(v=>+v.toFixed(1))}
  const r2=v=>+v.toFixed(2)

  // ---- everything hangs together: each piece rests on the ground, or touches one that does
  const NEAR=.2, // metres that nobody sees
   within=(e,p)=>{let s=0;const n=e.n,a=abs(n[1])>.6?[0,2]:abs(n[0])>abs(n[2])?[1,2]:[0,1];for(let i=0,l=e.q.length;i<l;i++){const u=e.q[i],v=e.q[(i+1)%l],p0=v[a[0]]-u[a[0]],p1=v[a[1]]-u[a[1]],w=hyp(p0,p1);if(w<.002)continue;const c=(p0*(p[a[1]]-u[a[1]])-p1*(p[a[0]]-u[a[0]]))/w;if(c>NEAR){if(s<0)return false;s=1}else if(c<-NEAR){if(s>0)return false;s=-1}}return true}
  const edgesOn=(e,f)=>{for(let i=0,l=e.q.length;i<l;i++){const a=e.q[i],b=e.q[(i+1)%l],p=dot(a,f.n)-f.d,q=dot(b,f.n)-f.d;if(p>NEAR&&q>NEAR||p<-NEAR&&q<-NEAR)continue
   let t0=0,t1=1;if(abs(p-q)>1e-6){const u=(p-NEAR)/(p-q),v=(p+NEAR)/(p-q);t0=max(0,min(u,v));t1=min(1,max(u,v))}
   const n=max(1,min(40,Math.ceil(hyp(b[0]-a[0],b[1]-a[1],b[2]-a[2])*(t1-t0)/.5)));for(let k=0;k<=n;k++){const t=t0+(t1-t0)*k/n;if(within(f,[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]))return true}}return false}
  const touching=o=>{const out=new Set;for(const e of o.quads)cellsOf(e.x0,e.z0,e.x1,e.z1,k=>{for(const f of grid.get(k)||[])if(f.o!==o&&!out.has(f.o)&&e.x0<f.x1+NEAR&&f.x0<e.x1+NEAR&&e.y0<f.y1+NEAR&&f.y0<e.y1+NEAR&&e.z0<f.z1+NEAR&&f.z0<e.z1+NEAR&&(edgesOn(e,f)||edgesOn(f,e)))out.add(f.o)});return out}
  for(const o of pieces)o.held||=o.quads.some(e=>e.q.some(p=>p[1]-gnd(p[0],p[2])<.15||deckAt(p[0],p[2])||p[1]-gnd(p[0],p[2])<1.5&&onPlatform(p[0],p[2])||onFootbridge(p)));
  {const holds_=new Map,todo=pieces.filter(o=>o.held);for(const o of pieces)if(!o.held)for(const k of touching(o)){(holds_.get(k)||holds_.set(k,[]).get(k)).push(o);if(!k.held)(holds_.get(o)||holds_.set(o,[]).get(o)).push(k)}
   while(todo.length)for(const o of holds_.get(todo.pop())||[])if(!o.held){o.held=true;todo.push(o)}
   // a spire is wider than the tower that stands up into it, and the two faces of a thin board have no edges to join them
   for(const o of pieces)if(!o.held){const flat_=o.quads.every(e=>abs(dot(e.n,o.quads[0].n))>.999&&abs(e.q.reduce((s,p)=>max(s,abs(dot(p,o.quads[0].n)-o.quads[0].d)),0))<.02),tall=o.y1-o.y0>.5,by=new Set;cellsOf(o.x0-.3,o.z0-.3,o.x1+.3,o.z1+.3,k=>{for(const f of grid.get(k)||[])if(f.o.held)by.add(f)})
    if([...by].some(f=>flat_&&f.from===o.from&&abs(dot(f.n,o.quads[0].n))>.999&&abs(dot(f.q[0],o.quads[0].n)-o.quads[0].d)<.35&&f.x0<o.x1+.3&&f.x1>o.x0-.3&&f.z0<o.z1+.3&&f.z1>o.z0-.3&&f.y0<o.y1&&f.y1>o.y0||tall&&f.q.some(p=>p[0]>o.x0&&p[0]<o.x1&&p[2]>o.z0&&p[2]<o.z1&&p[1]>o.y0-.12&&p[1]<o.y1)))for(const l=[o];l.length;){const c=l.pop();if(c.held)continue;c.held=true;l.push(...holds_.get(c)||[])}}
   for(const o of pieces)if(!o.held&&!o.guest&&max(o.x1-o.x0,o.y1-o.y0,o.z1-o.z0)>.25){const x=(o.x0+o.x1)/2,z=(o.z0+o.z1)/2;tell('floats',o,x,o.y0,z,`${r2(o.y0-gnd(x,z))} m up, ${[o.x1-o.x0,o.y1-o.y0,o.z1-o.z0].map(r2).join(' x ')} m, touches nothing that stands on the ground`)}}

  // ---- leaves far from any wall, branch or ground. A height with gnd() in it, given to shape(), counts the ground twice
  {const AIR=.8,near_=(a,b)=>a.x0<b.x1+AIR&&b.x0<a.x1+AIR&&a.y0<b.y1+AIR&&b.y0<a.y1+AIR&&a.z0<b.z1+AIR&&b.z0<a.z1+AIR,plants=new Map,each=(l,fn)=>cellsOf(l.x0-AIR,l.z0-AIR,l.x1+AIR,l.z1+AIR,fn),todo=[]
   for(const l of leaves){each(l,k=>{(plants.get(k)||plants.set(k,[]).get(k)).push(l);l.held||=(grid.get(k)||[]).some(e=>near_(l,e))});if(l.held)todo.push(l)}
   while(todo.length){const l=todo.pop();each(l,k=>{for(const o of plants.get(k)||[])if(!o.held&&near_(l,o)){o.held=true;todo.push(o)}})}
   for(const l of leaves)if(!l.held&&!l.guest){const x=(l.x0+l.x1)/2,z=(l.z0+l.z1)/2;tell('leaves in the air',l,x,l.y0,z,`${r2(l.y0-gnd(x,z))} m up, with nothing near`)}}

  // ---- in the road. A deck or a bridge at the same height belongs there
  // from where to where an upright piece reaches at one place: a wire that comes down to a house is high up over the street
  const column=(e,x,z)=>{const l=hyp(e.n[0],e.n[2]),tx=e.n[2]/l,tz=-e.n[0]/l,s=x*tx+z*tz;let lo=e.y1,hi=e.y0;e.q.forEach((p,i)=>{const q=e.q[(i+1)%e.q.length],u=p[0]*tx+p[2]*tz,v=q[0]*tx+q[2]*tz;if(s<min(u,v)-.01||s>max(u,v)+.01)return;for(const y of abs(u-v)<.02?[p[1],q[1]]:[p[1]+(q[1]-p[1])*max(0,min(1,(s-u)/(v-u)))]){lo=min(lo,y);hi=max(hi,y)}});return [lo,hi]}
  for(const o of pieces){
   if(o.kind==='mesh'||o.guest)continue
   const cx=(o.x0+o.x1)/2,cz=(o.z0+o.z1)/2,R_=hyp(o.x1-o.x0,o.z1-o.z0)/2;if(roadAt(cx,cz)[0]>R_-.2)continue
   let worst=null
   for(const e of o.quads){const L=e.q.length;for(let i=0;i<L;i++){const a=e.q[i],b=e.q[(i+1)%L],k=max(1,Math.ceil(hyp(b[0]-a[0],b[2]-a[2])))
    for(let t=0;t<k;t++){const x=a[0]+(b[0]-a[0])*t/k,z=a[2]+(b[2]-a[2])*t/k,y=a[1]+(b[1]-a[1])*t/k,[d,s]=roadAt(x,z);if(d>-KERB)continue
     const g=gnd(x,z),[lo,hi]=(abs(e.n[1])<.5?column(e,x,z):[y,y]).map(v=>v-g);if(hi<.3||lo>4.4||deckAt(x,z))continue
     const h=max(0,lo);if(!worst||h<worst.h-.3||h<worst.h+.3&&d<worst.d)worst={x,y:g+h,z,h,d,road:s?.n||''}}}}
   if(worst&&(worst.h<2.2||o.from!=='a tree'))tell(worst.h<2.2?'stands in the road':'hangs over the road',o,worst.x,worst.y,worst.z,`${r2(-worst.d)} m inside the kerb${worst.h<2.2?'':`, ${r2(worst.h)} m up`}${worst.road?' of '+worst.road:''}`)}

  // ---- posts and columns that stop short of what is above them
  const posts=pieces.filter(o=>o.kind!=='mesh'&&!o.guest&&o.x1-o.x0<1.5&&o.z1-o.z0<1.5&&o.y1-o.y0>1.9)
  for(const o of posts){
   const x=(o.x0+o.x1)/2,z=(o.z0+o.z1)/2,g=gnd(x,z),up=o.quads.filter(e=>abs(e.n[1])<.5);if(o.y0-g>.8||!up.length)continue
   const wide=(a,b)=>{const k=up.flatMap(e=>e.q.map(p=>p[0]*a+p[2]*b));return max(...k)-min(...k)},n=up[0].n,l=hyp(n[0],n[2]),A=wide(n[0]/l,n[2]/l),D=wide(n[2]/l,-n[0]/l);if(min(A,D)<max(A,D)*.3)continue // a door or a flat board is no post
   if([[1,0],[-1,0],[0,1],[0,-1]].some(([a,b])=>wallBy(x+a*((o.x1-o.x0)/2+.05),(o.y0+o.y1)/2,z+b*((o.z1-o.z0)/2+.05),.2,o)))continue // a pilaster on a wall
   let lid=1e9,of=null;for(const e of at_(x,z)){if(e.o===o||abs(e.n[1])<.4)continue;const y=over(e,x,z);if(!(y>o.y0+1.5))continue;if(y<o.y1+.12){lid=0;break}if(y-o.y1<lid){lid=y-o.y1;of=e.o}}
   // the padding round a goal post, or the foot of a taller post, goes on in the piece that stands in it
   if(lid>0&&at_(x,z).some(e=>e.o!==o&&abs(e.n[1])<.5&&e.y0<o.y1+.12&&e.y1>o.y1+lid-.2&&x>e.x0-.3&&x<e.x1+.3&&z>e.z0-.3&&z<e.z1+.3))continue
   if(lid>0&&lid<2.4)tell('stops short',o,x,o.y1,z,`the post ends ${r2(lid)} m below what it should carry (${of.from})`)}

  // ---- awnings, canopies and balconies: joined to a wall, or carried by posts, all along
  for(const o of pieces){
   if(o.kind==='shape'||o.kind==='mesh'||o.guest||o.y1-o.y0>1.6||hyp(o.x1-o.x0,o.z1-o.z0)<1.3)continue
   const lids=o.quads.filter(e=>abs(e.n[1])>.35);if(!lids.length)continue
   let big=null,area=0;for(const e of lids){let s=0;for(let i=0;i<e.q.length;i++){const a=e.q[i],b=e.q[(i+1)%e.q.length];s+=a[0]*b[2]-b[0]*a[2]}if(abs(s)/2>area){area=abs(s)/2;big=e}}
   if(area<.6)continue
   const cx=big.q.reduce((s,p)=>s+p[0],0)/big.q.length,cz=big.q.reduce((s,p)=>s+p[2],0)/big.q.length,g=gnd(cx,cz);if(o.y0-g<1.9||o.y0-g>60||houseAt(cx,cz)||deckAt(cx,cz))continue
   const sides=big.q.map((a,i)=>[a,big.q[(i+1)%big.q.length]]).map(([a,b])=>({a,b,l:hyp(b[0]-a[0],b[2]-a[2])})).filter(s=>s.l>.4),deep=min(...sides.map(s=>s.l));if(deep<.4)continue
   // along every side: where a wall is right beside it, and where something stands under it
   const under=(x,z)=>at_(x,z).some(e=>e.o!==o&&abs(e.n[1])<.5&&e.y0<o.y0-.8&&e.y1>o.y0-.1&&e.y1<o.y1+4&&x>e.x0-.35&&x<e.x1+.35&&z>e.z0-.35&&z<e.z1+.35)
   let best=null;for(const s of sides){const n=max(2,Math.ceil(s.l/.25)),on=[];for(let i=0;i<=n;i++){const t=min(.99,max(.01,i/n)),x=s.a[0]+(s.b[0]-s.a[0])*t,y=s.a[1]+(s.b[1]-s.a[1])*t,z=s.a[2]+(s.b[2]-s.a[2])*t,w=wallBy(x,y,z,.22,o)||wallBy(x,o.y0,z,.22,o)||wallBy(x,o.y1,z,.22,o),u=!w&&under(x,z);on.push(w?2:u?1:0)}
    const wall=on.filter(v=>v===2).length/(n+1)*s.l;if(!best||wall>best.wall)best={...s,wall,on,n}}
   // the longest stretch of its best side that nothing holds. Two sides that meet at a corner of the building do well enough
   let gap=0,run=0,end=0;best.on.forEach((v,i)=>{if(v)run=0;else if(++run>gap){gap=run;end=i}});gap*=best.l/(best.n+1)
   if(best.wall>.3&&best.l>=1.2&&gap>max(1.2,best.l*.3)&&[...touching(o)].filter(k=>k.y1<o.y0+.3&&k.y1-k.y0>.5).length<2){const t=(end-gap/best.l*(best.n+1)/2)/best.n;tell('sticks out',o,best.a[0]+(best.b[0]-best.a[0])*t,o.y0,best.a[2]+(best.b[2]-best.a[2])*t,`${r2(gap)} of its ${r2(best.l)} m have no wall behind them and no post under them, ${r2(o.y0-g)} m up`)}}

  // ---- signs
  const slim=o=>min(o.x1-o.x0,o.z1-o.z0)<.4&&max(o.x1-o.x0,o.z1-o.z0)<.6&&o.y1-o.y0>.8 // a post
  const cast=(x,y,z,dx,dz,far,not)=>{let best=null;const done=new Set;for(let t=0;t<=far+CELL;t+=CELL/2)for(const e of at_(x+dx*min(t,far),z+dz*min(t,far))){if(done.has(e))continue;done.add(e);const c=e.n[0]*dx+e.n[2]*dz;if(abs(c)<.05||e.y0>y||e.y1<y||e.kind==='rail')continue;const k=(e.d-e.n[0]*x-e.n[1]*y-e.n[2]*z)/c;if(k<0||k>far||best&&k>best[0])continue
    const l=hyp(e.n[0],e.n[2]),tx=e.n[2]/l,tz=-e.n[0]/l,s=(x+dx*k)*tx+(z+dz*k)*tz,q=e.q.map(p=>[p[0]*tx+p[2]*tz,p[1]]);let side=0,out=false;for(let i=0;i<q.length;i++){const a=q[i],b=q[(i+1)%q.length],v=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(s-a[0]);if(abs(v)<1e-9)continue;if(side&&Math.sign(v)!==side){out=true;break}side=Math.sign(v)}if(!out)best=[k,e]}return best}
  for(const s of signs){s.tx=s.nz;s.tz=-s.nx;if(!inReach(s.x,s.z)||s.w<.3)continue;s.label=s.text;const spot=[s.x,s.y,s.z]
   let wide=s.w*.92
   if(s.sheet){wide=min(1,s.ink/s.shown)*s.w;if(s.shown<s.ink+6)tell('cut off',s,...spot,`"${s.text}" needs ${Math.round((s.ink+12)/s.shown*100)}% of its board's width`)}
   else if(s.over>.004)tell('cut off',s,...spot,`"${s.text}" runs over the edge of its board`)
   s.half=wide/2;let hidden=0,by=null,all=0;for(let i=-4;i<=4;i++)for(const j of s.sheet?[-.3,0,.3]:[-.2,0,.2]){all++;const h=cast(s.x+s.tx*wide*i/9+s.nx*.004,s.y+s.h*j,s.z+s.tz*wide*i/9+s.nz*.004,s.nx,s.nz,1.6);if(h&&!(h[0]>.5&&slim(h[1].o))){hidden++;by=h[1].o}} // you look past the posts of a canopy
   s.hidden=hidden/all;s.by=by
   const back=k=>[-.3,.3].some(j=>cast(s.x+s.tx*k+s.nx*.01,s.y+s.h*j,s.z+s.tz*k+s.nz*.01,-s.nx,-s.nz,1.5));
   // or a board stands on a roof or a canopy, hangs from one, or is on a post
   const held=k=>{const x=s.x+s.tx*k,z=s.z+s.tz*k,low=s.y-s.h/2,high=s.y+s.h/2;return at_(x,z).some(e=>{if(x<e.x0-.35||x>e.x1+.35||z<e.z0-.35||z>e.z1+.35)return false
    if(abs(e.n[1])>.5){const y=over(e,x,z,.35);return abs(y-low)<.3||abs(y-high)<.3}return slim(e.o)&&e.y0<high+.3&&e.y1>low-.3})}
   const ends=[-1,1].filter(k=>!back(k*wide*.48)&&!back(k*wide*.36)&&!held(k*wide*.4));if(ends.length&&!held(0))tell('hangs in the air',s,...spot,`"${s.text}", ${r2(s.w)} m wide, has no wall behind ${ends.length>1?'it':'one end'}`)}
  // a sign that nobody can see at all does no harm where a newer one hangs in front of it
  for(const s of signs)if(s.hidden>.2&&!(s.hidden>.99&&signs.some(o=>o.hidden<.2&&o.nx*s.nx+o.nz*s.nz>.9&&hyp(o.x-s.x,o.z-s.z)<9)))tell('covered',s,s.x,s.y,s.z,`${Math.round(s.hidden*100)}% of "${s.text}" is behind something (${s.by.from})`)
  signs.forEach((a,i)=>{if(a.half&&a.hidden<.99)for(const b of signs.slice(i+1)){if(!b.half||b.hidden>.99||a.nx*b.nx+a.nz*b.nz<.95||abs(a.y-b.y)>5||hyp(a.x-b.x,a.z-b.z)>14)continue
   const off=abs((b.x-a.x)*a.nx+(b.z-a.z)*a.nz),side=abs((b.x-a.x)*a.tx+(b.z-a.z)*a.tz);if(off<.6&&a.half+b.half-side>.12&&(a.h+b.h)*.42-abs(a.y-b.y)>.08)tell('on top of another',a,a.x,a.y,a.z,`"${a.text}" and "${b.text}"`)}})

  // ---- walls that leave no room to walk between them and the kerb of a named street
  {const rows=new Map;for(const o of pieces){if(o.guest||o.kind==='shape'||o.kind==='mesh')continue
   for(const e of o.quads){if(e.kind==='rail'||abs(e.n[1])>.3||e.y1-e.y0<1.6)continue
    const base=[...e.q].sort((a,b)=>a[1]-b[1]).slice(0,2),[a,b]=base,l=hyp(b[0]-a[0],b[2]-a[2]);if(l<.4)continue
    for(let k=0,m=max(1,Math.ceil(l));k<m;k++){const x=a[0]+(b[0]-a[0])*(k+.5)/m,z=a[2]+(b[2]-a[2])*(k+.5)/m;if(min(a[1],b[1])-gnd(x,z)>.9)continue
     const [d,s]=roadAt(x,z);if(!s?.n||d>.8||d<-6||LANE.test(s.n)||/\bMall\b/.test(s.n)||deckAt(x,z))continue
     const key=s.n+Math.round(x/20)+','+Math.round(z/20),r=rows.get(key)||rows.set(key,{spots:new Set,low:9}).get(key);r.spots.add(Math.round(x)+','+Math.round(z));if(d<r.low)Object.assign(r,{low:d,x,z,o,n:s.n})}}}
   for(const r of rows.values())if(r.spots.size>=5)tell('no pavement',r.o,r.x,gnd(r.x,r.z)+1,r.z,`${r2(r.low)} m from the kerb of ${r.n}, over about ${r.spots.size} m`)}

  // ---- posts that come through a board: in front of its letters, or out of both faces of a plate
  const cutOff=(P,v,k)=>{const out=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],u=k-dot(a,v),w=k-dot(b,v);if(u>=0)out.push(a);if(u*w<0)out.push(a.map((q,j)=>q+(b[j]-q)*u/(u-w)))}return out}
  // the pieces that are right in front of a face, each with the part of it that is there. The outer 3 cm don't count: a frame may lie there
  const before=(B,far,not)=>{const c=[B.x,B.y,B.z],{X,Y,N}=B,back=v=>v.map(q=>-q),r=hyp(B.w,B.h)/2+far,found=new Map
   cellsOf(B.x-r,B.z-r,B.x+r,B.z+r,k=>{for(const e of grid.get(k)||[]){if(e.o===not||found.has(e.o)||e.y1<B.y-r||e.y0>B.y+r)continue
    let P=e.q;for(const [v,s] of [[X,B.w/2-.03],[back(X),B.w/2-.03],[Y,B.h/2-.03],[back(Y),B.h/2-.03],[N,far],[back(N),-.004]]){P=cutOff(P,v,dot(c,v)+s);if(P.length<2)break}
    if(P.length>1)found.set(e.o,P)}});return found}
  const size=o=>[o.x1-o.x0,o.y1-o.y0,o.z1-o.z0].map(r2).join(' x ')
  for(const s of signs)if(s.sheet&&s.half)boards.push({...s,w:2*s.half,X:[s.nz,0,-s.nx],Y:[0,1,0],N:[s.nx,0,s.nz]}) // a pillar between two shops may cover the end of a board, not its letters
  for(const b of boards)if(abs(b.N[1])<.5&&b.w>.12&&b.h>.1)for(const [o] of before(b,.12))if(slim(o)){tell('through a sign',{label:b.text,from:b.from,nx:b.N[0],nz:b.N[2]},b.x,b.y,b.z,`a post of ${size(o)} m (${o.from}) comes through the front of "${b.text}"`);break}
  for(const o of pieces){if(o.guest||o.kind!=='shape'||o.quads.length!==6)continue
   const f=o.quads.map(({n,q:[a,b,c]})=>{const u=hyp(...b.map((v,i)=>v-a[i])),v=hyp(...c.map((v,i)=>v-b[i]));return {N:n,w:u,h:v,X:b.map((k,i)=>(k-a[i])/u),Y:c.map((k,i)=>(k-b[i])/v),x:(a[0]+c[0])/2,y:(a[1]+c[1])/2,z:(a[2]+c[2])/2}}).sort((a,b)=>b.w*b.h-a.w*a.h),[p,q]=f
   const thin=abs((p.x-q.x)*p.N[0]+(p.y-q.y)*p.N[1]+(p.z-q.z)*p.N[2]),least=min(p.w,p.h);if(abs(p.N[1])>.3||thin>.16||least<.18||least<thin*2||max(p.w,p.h)>9||o.y0-gnd(p.x,p.z)<.5)continue
   const far=before(q,.3,o);for(const [k] of before(p,.3,o))if(slim(k)&&far.has(k)){tell('through a sign',{label:'',from:o.from},p.x,p.y,p.z,`a post of ${size(k)} m (${k.from}) comes out of both faces of a plate of ${[p.w,p.h].map(r2).join(' x ')} m`);break}}

  // ---- trees and street furniture that the tables put in the road
  for(const [name,list] of [['tree',data.trees],['traffic light',data.signals]])for(const [x,z] of list||[]){const [d,s]=roadAt(x,z);if(d<-.5&&!deckAt(x,z))tell('stands in the road',{label:'',from:`${name} in city/${tables[n][0]}/${tables[n][1]}_${tables[n][2]}.js`},x,gnd(x,z),z,`${r2(-d)} m inside the kerb${s?.n?' of '+s.n:''}`)}
  // ---- buildings that were put down far from the streets they belong to, as when a place mixes up its own metres and those of the map
  const [area,I,J]=tables[n];if(area!=='sea-point')for(const b of data.B){const off=min(...b[2].map(([x,z])=>hyp(max(0,abs(x-(I+.5)*500)-250),max(0,abs(z-(J+.5)*500)-250))));if(off>100)faults.push({kind:'in the wrong place',x:r2(b[2][0][0]),z:r2(b[2][0][1]),from:b.front?.on?.[0]||b[3]||'a building',more:`${Math.round(off)} m away from city/${area}/${I}_${J}.js, which it comes with`})}
  return {faults,pieces:pieces.filter(o=>!o.guest).length,signs:signs.length}}}

const KINDS=['through a sign','stands in the road','hangs over the road','stops short','floats','leaves in the air','sticks out','cut off','covered','on top of another','hangs in the air','in the wrong place','no pavement','error']
module.exports={letters,watch,prepare,KINDS}
if(require.main===module)(async()=>{
 const at=near&&[near[0],near[1],near[2]||80],index=path.resolve(__dirname,'../index.html'),MARK='const shopfronts=['
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']})
 const text=fs.readFileSync(index,'utf8');if(!text.includes('\n'+MARK))throw Error('index.html no longer has "'+MARK+'"')
 const errors=[],faults=[];let next=0,pieces=0,signs=0,squares=0
 await Promise.all(Array.from({length:at?1:WORKERS},async()=>{
  const p=await b.newPage({viewport:{width:64,height:48}});p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(0)
  await p.addInitScript(`(${letters})();window.watchStreet=${watch}`)
  await p.addInitScript(()=>{localStorage.setItem('cape-drive-graphics','low');window.requestAnimationFrame=()=>1}) // nothing is drawn
  await p.route('**/index.html',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:text.replace('\n'+MARK,'\nwatchStreet();'+MARK)}))
  await p.goto('file://'+index,{waitUntil:'load',timeout:180000});await p.evaluate(prepare)
  const list=await p.evaluate(([at,only])=>fetchTables(at,only),[at,only]);squares=list.length
  for(let n;(n=next++)<list.length;){const t=Date.now(),o=await p.evaluate(([n,at])=>streetFaults(n,at),[n,at]);pieces+=o.pieces;signs+=o.signs;faults.push(...o.faults);if(process.env.TIMES)console.error(list[n].join(' '),Date.now()-t,'ms',o.pieces,o.faults.length)}
  await p.close()}))
 if(!squares){console.log('no such place');process.exit(2)}
 const all=faults.filter(f=>!SPOTS.some(q=>Math.hypot(f.x-q[0],f.z-q[1])<q[2])).sort((a,b)=>KINDS.indexOf(a.kind)-KINDS.indexOf(b.kind)||(a.from<b.from?-1:a.from>b.from?1:a.z-b.z))
 if(has('--learn')&&!at&&!only.length)fs.writeFileSync(LIST,'[\n'+all.filter(f=>f.kind!=='error').map(f=>JSON.stringify([f.kind,f.x,f.z,f.from])).join(',\n')+'\n]\n')
 const list=fs.existsSync(LIST)?JSON.parse(fs.readFileSync(LIST,'utf8')):[],old=f=>list.some(([kind,x,z])=>kind===f.kind&&Math.hypot(f.x-x,f.z-z)<3),left=has('--known')?all:all.filter(f=>!old(f)),known=all.length-left.length
 if(json)fs.writeFileSync(json,JSON.stringify(left))
 for(const f of left)console.log(`${f.kind}: x ${f.x}, z ${f.z}${f.label&&!f.more?.includes(f.label)?` (${f.label})`:''}, ${f.more||''}${f.times>1?`, ${f.times} pieces`:''}: ${f.from}`)
 const kinds={};for(const f of left)kinds[f.kind]=(kinds[f.kind]||0)+1
 for(const e of errors)console.log('page error:',e)
 console.log(`${squares} squares, ${pieces} pieces and ${signs} signs looked at, ${left.length?Object.entries(kinds).map(([k,n])=>`${n} ${k}`).join(', '):'nothing wrong'}${known?` (and ${known} old ones, see --known)`:''}`)
 await b.close();process.exit(left.length||errors.length?1:0)})()
