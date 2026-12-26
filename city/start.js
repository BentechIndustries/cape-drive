// The wider city: what index.html needs to know before it builds the world. Each city/<area>.js then calls
// CITY.area() with its streets, and city/land.js sets the ground heights. All three kinds of file are made
// by tools/city.py. city/city.js loads the buildings near the player once the game is running.
const CITY={areas:[],land:null,
 fine:[], // ground 3.5 m apart where people walk on mountains, see raiseFine
 edits:[], // changes to the tables, made before the page reads them
 levels:[], // (land, width) => ... to level ground once all the measured heights are in
 heights:[[2822,1308,16.6],[2822,1322,16.6],[2822,1336,16.6],[2836,1308,16.6],[2836,1322,16.6],[2836,1336,16.6],[2836,1350,16.6],[2850,1308,16.6],[2850,1322,16.6],[2850,1336,16.6],[2850,1350,16.6],[2864,1322,16.6],[2864,1336,16.6],[2864,1350,16.6],[2864,1364,16.6],[2878,1336,16.6],[2878,1350,16.6],[2878,1364,16.6],[2892,1350,16.6],[2892,1364,16.6],[2906,1378,18.35],[2906,1392,18.35],[2906,1406,18.35],[2920,1238,17.3],[2920,1252,17.3],[2920,1378,18.35],[2920,1392,18.35],[2920,1406,18.35],[2920,1420,18.35],[2934,1224,17.3],[2934,1238,17.3],[2934,1252,17.3],[2934,1266,17.3],[2934,1378,18.35],[2934,1392,18.35],[2934,1406,18.35],[2934,1420,18.35],[2948,1224,17.3],[2948,1238,17.3],[2948,1252,17.3],[2948,1266,17.3],[2948,1392,18.35],[2948,1406,18.35],[2948,1420,18.35],[2962,1238,17.3],[2962,1252,17.3],[2976,1322,18.05],[2976,1336,18.05],[2990,1308,18.05],[2990,1322,18.05],[2990,1336,18.05],[3004,1308,18.05],[3004,1322,18.05],[3004,1336,18.05]], // ground heights set by hand, [x,z,height] on the points of the grid. These lay the ponds of the Company's Garden level
 area(a){this.areas.push(a);a.R.forEach(this.circle);this.number()},streetCount:0,
 // every street has a number of its own. Whoever adds rows to a table has them numbered again
 number(){let n=0;for(let a of this.areas){a.firstStreet=n;n+=a.R.length}this.streetCount=n},
 // A traffic circle that is one closed street in the table goes round clockwise, also where the map data doesn't say that it is one way.
 circle(o){
  let p=o[2],n=p.length-1,area=0,len=0;if(o[3]||n<6||Math.hypot(p[0][0]-p[n][0],p[0][1]-p[n][1])>.5)return
  for(let i=0;i<n;i++){let [x,z]=p[i],[u,v]=p[i+1];area+=(x*v-u*z)/2;len+=Math.hypot(u-x,v-z)}
  if(len<130&&4*Math.PI*area/len**2>.9)o[3]=1},
 // every street with its number, clear of the numbers of the older street table
 streets(fn){for(let a of this.areas)a.R.forEach(([n,w,p,,shop],i)=>fn(n,w,p,1e5+a.firstStreet+i,shop))},
 allStreets(){return this.areas.flatMap(a=>a.R)},
 greens(){return this.areas.flatMap(a=>a.G)},
 in(x,z,list){let c=false;for(let p of list)if(this.ring(x,z,p))c=!c;return c},
 // Is a point inside an outline? The coast and the limits of the map have thousands of corners and are asked about
 // hundreds of thousands of times while the world is built, so a long outline is sorted into strips by z once, and
 // only the sides that pass through the point's strip are looked at.
 rings:new WeakMap,
 ring(x,z,p){
  let hit=false,n=p.length
  if(n<33){for(let i=0,j=n-1;i<n;j=i++){let [u,v]=p[i],[a,b]=p[j];if((v>z)!==(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
  let r=this.rings.get(p)
  if(!r||r.n!==n||r.first!==p[0]||r.last!==p[n-1]){
   let z0=1e9,z1=-1e9;for(let q of p){z0=Math.min(z0,q[1]);z1=Math.max(z1,q[1])}
   let k=Math.min(2048,n),f=k/(z1-z0||1),strips=Array.from({length:k+1},()=>[])
   for(let i=0,j=n-1;i<n;j=i++){let [u,v]=p[i],[a,b]=p[j];if(v===b)continue
    for(let s=Math.floor((Math.min(v,b)-z0)*f),e=Math.floor((Math.max(v,b)-z0)*f);s<=e;s++)strips[s].push(u,v,a,b)}
   this.rings.set(p,r={n,first:p[0],last:p[n-1],z0,z1,f,strips})}
  if(!(z>=r.z0&&z<=r.z1))return false
  let s=r.strips[Math.floor((z-r.z0)*r.f)]
  for(let i=0;i<s.length;i+=4){let v=s[i+1],b=s[i+3];if((v>z)!==(b>z)&&x<(s[i+2]-s[i])*(z-v)/(b-v)+s[i])hit=!hit}
  return hit},
 has(x,z){return this.areas.some(a=>x>a.box[0]&&x<a.box[2]&&z>a.box[1]&&z<a.box[3]&&this.in(x,z,a.scene))},
 // The ground is a grid of heights, 14 m apart, for the whole map. OLD is the first column that city/land.js has.
 grid:{x:-7440,z:-2500,w:1321,n:1415,old:430},
 // blend the measured heights into the game's ground grid
 raiseLand(land,W){
  let {w,n,h,s}=this.land,{x,z,old}=this.grid,bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)),H=new Uint16Array(bytes(h).buffer),A=bytes(s);this.land.h=this.land.s=null
  this.share=new Uint8Array(land.length).fill(255)
  for(let j=0;j<n;j++)for(let i=0;i<w;i++){let k=j*w+i,o=j*W+i+old,t=A[k]/255;if(j>284)t=1;land[o]=land[o]*(1-t)+(H[k]/20-20)*t;this.share[o]=A[k]}
  // The rest of the island, from tools/island.py: a byte for each point, how far it lies off the plane through three
  // neighbours. Where city/land.js has heights of its own these are only a limit, which makes the ground run down to the shore.
  let b=bytes(this.island.h),row=new Int32Array(W+1),k=0,run=0;this.island.h=null
  for(let j=0,o=0;j<this.grid.n;j++){let left=0,over=0
   for(let i=1;i<=W;i++,o++){let d=0,up=row[i]
    if(run)run--;else{d=b[k++];if(d===255){run=b[k++]-1;d=0}else if(d)d-=128;else{d=b[k]+b[k+1]*256-32768;k+=2}}
    left=row[i]=left+up-over+d;over=up
    let y=left/20-30,u=i-1-old
    if(u<0||u>=w||j>=n){land[o]=y;this.share[o]=255}else if(j<740){if(y<land[o]){land[o]=y;this.share[o]=255}}else{let t=(j-740-30*Math.max(0,Math.min(1,(u*14-6420)/600)))/30;if(t>0)land[o]+=(y-land[o])*Math.min(1,t)}}} // the last rows of city/land.js pass into the island's, sooner on the mountain, where these are finer
  // each area of the island levels the ground along its streets, from tools/area_land.py: steps of 5 cm up or down
  for(let a of this.grounds){let b=bytes(a.h),row=new Int32Array(a.w+1),i=0,run=0,left=0,over=0,j=0;a.h=null
   for(let k=0;k<b.length||run;){let d=0,up=row[i+1]
    if(run)run--;else{d=b[k++];if(d===255){run=b[k++]-1;d=0}else if(d)d-=128;else{d=b[k]+b[k+1]*256-32768;k+=2}}
    left=row[i+1]=left+up-over+d;over=up
    if(left){let o=(a.j+j)*W+a.i+i;land[o]+=left/20;this.share[o]=255}
    if(++i===a.w){i=left=over=0;j++}}}
  this.levelPonds(land,W)
  for(let [X,Z,y] of this.heights)land[Math.round((Z-z)/14)*W+Math.round((X-x)/14)]=y
  for(let level of this.levels)level(land,W)
  this.raiseFine(land,W)
  this.width=W},
 // A mountain that people walk on has a grid of its own, 3.5 m apart, because its cliffs fall between two points of the other
 // one: CITY.fine.push({x,z,w,n,h,paths,ledge}), with CITY.table, the top of Table Mountain, as the first of them. The corners
 // x, z and x+3.5*(w-1), z+3.5*(n-1) are points of the 14 m grid, the outer rows have its heights, and two grids may touch but
 // not overlap. h is packed by a tool (tools/table_mountain.py): how far the ground lies above or below the 14 m grid, as in
 // tools/island.py, in steps of 4 cm. The beds of the rock are added here from `ledge` metres up, but not across a path: on
 // steep ground the height is drawn together into ledges, with a face between one and the next.
 raiseFine(land,W){if(this.table)this.fine.unshift(this.table);for(let t of this.fine)this.raiseTable(t,land,W)
  // For each square of 56 m the first of these grids that reaches into it, counted from 1, so that a height elsewhere is found at once
  let {x,z}=this.grid,w=Math.ceil(W/4)+1,n=Math.ceil(land.length/W/4)+1,at=new Uint8Array(w*n)
  for(let k=this.fine.length;k--;){let t=this.fine[k]
   for(let j=Math.max(0,Math.floor((t.z-z)/56));j<=Math.min(n-1,Math.floor((t.Z-z)/56));j++)for(let i=Math.max(0,Math.floor((t.x-x)/56));i<=Math.min(w-1,Math.floor((t.X-x)/56));i++)at[j*w+i]=k+1}
  this.reach9={x,z,w,n,at,all:this.fine.length}},
 // t.h then holds the heights in steps of 2 cm, and t.i, t.j where its first point is in the grid of city/terrain.js. The points
 // that both grids have are the same in both.
 raiseTable(t,land,W){
  let {w,n,x,z}=t,b=Uint8Array.from(atob(t.h),c=>c.charCodeAt(0)),row=new Int32Array(w+1),H=new Float32Array(w*n),k=0,run=0,I=(x-this.grid.x)/14,J=(z-this.grid.z)/14,ledge=t.ledge??330
  t.X=x+(w-1)*3.5;t.Z=z+(n-1)*3.5;t.i=I*4;t.j=J*4
  for(let j=0,o=0;j<n;j++){let left=0,over=0,g=(j&3)/4,q=(J+(j>>2))*W+I,down=j<n-1?W:0
   for(let i=1;i<=w;i++,o++){let d=0,up=row[i]
    if(run)run--;else{d=b[k++];if(d===255){run=b[k++]-1;d=0}else if(d)d-=128;else{d=b[k]+b[k+1]*256-32768;k+=2}}
    left=row[i]=left+up-over+d;over=up
    let c=q+(i-1>>2),f=(i-1&3)/4,r=i<w?1:0
    H[o]=(land[c]*(1-f)+land[c+r]*f)*(1-g)+(land[c+down]*(1-f)+land[c+down+r]*f)*g+left*.04}}
  const soft=v=>v<=0?0:v>=1?1:v*v*(3-2*v),bed=(y,p)=>{let n=Math.floor(y/p),f=y/p-n;return p*(n+soft((f-.22)/.56))}
  t.h=new Uint16Array(w*n)
  // not across a path, which is level from side to side: 0 on one to 9 well away from it
  let clear=new Uint8Array(w*n).fill(9)
  for(let [,,p] of t.paths)for(let e=1;e<p.length;e++){let [a,b]=p[e-1],[c,d]=p[e],l=Math.ceil(Math.hypot(c-a,d-b)/5)
   for(let q=0;q<=l;q++){let u=(a+(c-a)*q/l-x)/3.5,v=(b+(d-b)*q/l-z)/3.5,I0=Math.round(u),J0=Math.round(v)
    for(let j=Math.max(0,J0-5);j<=Math.min(n-1,J0+5);j++)for(let i=Math.max(0,I0-5);i<=Math.min(w-1,I0+5);i++){let g=Math.max(0,Math.round((Math.hypot(i-u,j-v)-2)*3));if(g<clear[j*w+i])clear[j*w+i]=g}}}
  for(let j=0,o=0;j<n;j++)for(let i=0;i<w;i++,o++){
   let y=H[o],rim=Math.min(i,j,w-1-i,n-1-j)
   if(rim>4&&y>ledge){
    let y0=H[o],near=(a,b)=>Math.min(Math.abs(H[o+a]-y0),Math.abs(H[o+b]-y0)),steep=Math.hypot(near(2,-2),near(2*w,-2*w))/7,s=soft((steep-.7)/.6)*Math.min(1,(rim-4)/16)*soft((y-ledge)/120)*clear[o]/9
    if(s>0){ // level ground right behind an edge stays level
     let X=x+i*3.5,Z=z+j*3.5,m=7*Math.sin(X*.011+Z*.006)+5*Math.sin(Z*.017-X*.009+2)+2.5*Math.sin(X*.05+Z*.043),v=y+m
     y+=s*(.75*(bed(v,37)-v)+.7*(bed(v+4,12)-v-4))}}
   t.h[o]=Math.round(Math.max(0,y+20)*50)} // no deeper than 20 m under the zero of the game, in the sea
  // a face runs across the squares in steps: taking the edge off them makes it one face
  for(let r=0;r<2;r++){H.set(t.h);for(let j=2;j<n-2;j++)for(let i=2,o=j*w+2;i<w-2;i++,o++){
   let a=H[o-1],b=H[o+1],c=H[o-w],d=H[o+w],y=H[o],l=y-90,m=y+90;if(a>l&&a<m&&b>l&&b<m&&c>l&&c<m&&d>l&&d<m)continue
   t.h[o]=(4*y+2*(a+b+c+d)+H[o-w-1]+H[o-w+1]+H[o+w-1]+H[o+w+1])/16}}
  for(let j=0;j<n;j+=4)for(let i=0;i<w;i+=4)land[(J+j/4)*W+I+i/4]=t.h[j*w+i]/50-20},
 // the height at a point that lies in one of these grids, on the very triangles that city/terrain.js draws. NaN elsewhere
 tableAt(x,z){
  let t,fine=this.fine,r=this.reach9,k0=0
  if(r?.all===fine.length){let i=Math.floor((x-r.x)/56),j=Math.floor((z-r.z)/56);if(i>=0&&j>=0&&i<r.w&&j<r.n){k0=r.at[j*r.w+i]-1;if(k0<0)return NaN}}
  for(let k=k0;k<fine.length;k++){let q=fine[k];if(x>=q.x&&z>=q.z&&x<=q.X&&z<=q.Z){t=q;break}}
  if(!t)return NaN
  let u=(x-t.x)/3.5,v=(z-t.z)/3.5,i=Math.floor(u),j=Math.floor(v);if(i>t.w-2)i=t.w-2;if(j>t.n-2)j=t.n-2
  let f=u-i,g=v-j,k=j*t.w+i,h=t.h,a=h[k+1],b=h[k+t.w]
  return (f+g<1?h[k]*(1-f-g)+a*f+b*g:h[k+t.w+1]*(f+g-1)+b*(1-f)+a*(1-g))/50-20},
 // The heights know nothing of the ponds, so the ground is brought to one level round each (city/ponds-data.js) and runs out
 // into the land as it was. A street beside a pond keeps its height: its kerb moves by no more than KERB metres.
 levelPonds(land,W,KERB=.15){
  let {x,z}=this.grid,away=(X,Z,a,b,c,d)=>{let t=((X-a)*(c-a)+(Z-b)*(d-b))/((c-a)**2+(d-b)**2||1);t=Math.max(0,Math.min(1,t));return Math.hypot(X-a-t*(c-a),Z-b-t*(d-b))}
  for(let {ground:p,level,fade} of this.ponds||[]){if(!p)continue
   let far=fade+14,x0=Math.min(...p.map(q=>q[0]))-far,x1=Math.max(...p.map(q=>q[0]))+far,z0=Math.min(...p.map(q=>q[1]))-far,z1=Math.max(...p.map(q=>q[1]))+far,near=[]
   for(let [,w,q] of this.allStreets())for(let i=1;i<q.length;i++){let [a,b]=q[i-1],[c,d]=q[i];if(Math.max(a,c)>x0-w&&Math.min(a,c)<x1+w&&Math.max(b,d)>z0-w&&Math.min(b,d)<z1+w)near.push([a,b,c,d,w/2])}
   for(let j=Math.ceil((z0-z)/14);j*14+z<z1;j++)for(let i=Math.ceil((x0-x)/14);i*14+x<x1;i++){
    let X=x+i*14,Z=z+j*14,d=this.ring(X,Z,p)?0:Math.min(...p.map((q,k)=>away(X,Z,...q,...p[(k+1)%p.length])));if(d>=fade)continue
    let t=1-d/fade,o=j*W+i,by=(level-land[o])*t*t*(3-2*t),kerb=Math.max(0,Math.min(99,...near.map(([a,b,c,e,w])=>away(X,Z,a,b,c,e)-w))),most=kerb<14?KERB/(1-kerb/14):99
    land[o]+=Math.max(-most,Math.min(most,by))}}},
 // true where city squares draw the ground, false on measured ground outside them, null elsewhere
 covers(x,z){
  if(this.has(x,z))return true
  let i=Math.round((x-this.grid.x)/14),j=Math.round((z-this.grid.z)/14)
  return i>=0&&j>=0&&i<this.width&&j*this.width+i<this.share.length&&this.share[j*this.width+i]===255?false:null},
 // Every area of the island has a file with its ground, see tools/area_land.py
 grounds:[],
 ground(a){this.grounds.push(a);this.land.decks.push(...a.decks)},
 // The areas of the island join the drivable land: the edge goes round theirs too. Both lines are followed the same way
 // round, and wherever they cross, the edge goes on along the other one.
 growEdge(){
  let e=this.land.edge,left=[...this.grounds.flatMap(a=>[a.edge,...a.more||[]]),...this.past||[]],area=p=>p.reduce((s,q,i)=>{let o=p[(i||p.length)-1];return s+o[0]*q[1]-q[0]*o[1]},0)
  for(let again=true;again;){again=false
   for(let ring of left){
    let p=(area(ring)>0)===(area(e)>0)?ring:[...ring].reverse(),n=e.length,m=p.length,on=new Map,to=new Map,box=[1e9,1e9,-1e9,-1e9]
    p=p.map(([x,z])=>[x+.013,z+.017]);for(let [x,z] of p)box=[Math.min(box[0],x),Math.min(box[1],z),Math.max(box[2],x),Math.max(box[3],z)] // clear of corners that lie on the other line
    for(let i=0;i<n-1;i++){let [a,b]=e[i],[c,d]=e[i+1];if(Math.max(a,c)<box[0]||Math.min(a,c)>box[2]||Math.max(b,d)<box[1]||Math.min(b,d)>box[3])continue
     for(let j=0;j<m;j++){let [u,v]=p[j],[s,t]=p[(j+1)%m],k=(c-a)*(t-v)-(d-b)*(s-u);if(!k)continue
      let f=((u-a)*(t-v)-(v-b)*(s-u))/k,g=((u-a)*(d-b)-(v-b)*(c-a))/k;if(f<0||f>=1||g<0||g>=1)continue
      let q={x:[+(a+f*(c-a)).toFixed(2),+(b+f*(d-b)).toFixed(2)],i,j,f,g};on.has(i)?on.get(i).push(q):on.set(i,[q]);to.has(j)?to.get(j).push(q):to.set(j,[q])}}
    if(!on.size)continue
    for(let l of on.values())l.sort((a,b)=>a.f-b.f);for(let l of to.values())l.sort((a,b)=>a.g-b.g)
    let out=[e[0]],i=0,f=-1,mine=true
    for(let guard=0;guard<4*(n+m)&&!(mine&&i===n-1);guard++){
     let q=((mine?on:to).get(i)||[]).find(q=>(mine?q.f:q.g)>f)
     if(q){out.push(q.x);mine=!mine;i=mine?q.i:q.j;f=mine?q.f:q.g}
     else{i=mine?i+1:(i+1)%m;f=-1;out.push((mine?e:p)[i])}}
    if(!mine||i!==n-1)continue
    e=out;left=left.filter(r=>r!==ring);again=true;break}}
  return this.land.edge=e},
 shareAt(x,z){let i=Math.round((x-this.grid.x)/14),j=Math.round((z-this.grid.z)/14);return (this.share[j*this.width+i]||0)/255},
 // the same answer as has(), kept in a grid of 14 m cells for the ground height, which is asked for all the time
 quick(x,z){
  let W=this.width,at=(i,j)=>{let k=j*W+i,m=this.cells9[k];if(!m)m=this.cells9[k]=this.has(i*14+this.grid.x,j*14+this.grid.z)?2:1;return m}
  this.cells9??=new Uint8Array(this.share.length)
  let i=Math.floor((x-this.grid.x)/14),j=Math.floor((z-this.grid.z)/14);if(i<1||j<1||i>W-3||j>this.share.length/W-3)return this.has(x,z)
  let n=at(i,j)+at(i+1,j)+at(i,j+1)+at(i+1,j+1);return n===8||n!==4&&this.has(x,z)},
 // spots pinned on the map: put on the left of the named street, nearest the point
 places:[],
 place(id,name,street,x,z,turn=0){
  let best=1e9,at=null
  for(let [n,w,p,way] of this.allStreets())if(n===street)for(let i=1;i<p.length;i++){
   let [X,Z]=p[i-1],[u,v]=p[i],l=Math.hypot(u-X,v-Z),t=Math.max(0,Math.min(1,((x-X)*(u-X)+(z-Z)*(v-Z))/(l*l||1))),d=Math.hypot(X+t*(u-X)-x,Z+t*(v-Z)-z)
   if(l>3&&d<best){best=d;let r=Math.atan2(u-X,v-Z)+(way?0:turn),e=way?0:w/4;at={id,name,x:X+t*(u-X)+e*Math.cos(r),z:Z+t*(v-Z)-e*Math.sin(r),r:r+Math.PI}}}
  if(at)this.places.push(at);return at},
 // the one spot in a suburb that fast travel goes to
 suburb(...spot){let at=this.place(...spot);if(at)at.suburb=true}}

// Phones and tablets are played with buttons on the screen.
CITY.touch=matchMedia('(pointer:coarse)').matches
// The browser of an iPhone or iPad closes a page that takes too much memory, and starts it again. There the game keeps
// less of the city at a time. The same goes for any other phone on which the last try to load the game was cut short.
CITY.stopped=(()=>{try{return CITY.touch&&localStorage.getItem('cape-drive-stopped')}catch{return null}})()
CITY.small=CITY.touch&&(/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1||(()=>{
 try{if(CITY.stopped)localStorage.setItem('cape-drive-light','1');return !!localStorage.getItem('cape-drive-light')}catch{return false}})())
// An iPhone with 4 GB of memory or less, where the page has about half as much as on a newer one. The browser does not
// say how much there is, so they are known by the width of their screen, which a few with more memory have too. Any other
// one counts as well after a try that was cut short.
CITY.tight=CITY.small&&(!!CITY.stopped||/iPhone/.test(navigator.userAgent)&&[320,375,390,414].includes(Math.min(screen.width,screen.height)))
// for a texture whose canvas nobody looks at again: the canvas is let go once the graphics card has the picture
CITY.drawnOnce=t=>{t.onUpdate=()=>{t.onUpdate=null;t.image.width=t.image.height=1};return t}
// the same for the numbers of a shape that nothing in the game reads again
CITY.sentOnce=a=>{a.onUpload(function(){this.array=null});return a}
// Flat ground comes as a list of x,z for each corner of each triangle, and most corners are shared by about six
// triangles. Here every corner is kept once: xz has them, and index says which three each triangle uses, turned to face up.
// tones: a whole number for each corner of the list, such as its colour. Corners with another one are kept apart.
CITY.weld=(flat,tones)=>{
 let n=flat.length/2,bits=Math.max(4,Math.ceil(Math.log2(n*1.5))),mask=(1<<bits)-1,table=new Int32Array(mask+1),xz=new Float32Array(n*2),same=new Int32Array(xz.buffer),one=new Float32Array(2),key=new Int32Array(one.buffer),index=new Uint32Array(n),tone=tones&&new Uint32Array(n),count=0
 for(let i=0;i<n;i++){
  one[0]=flat[2*i]+0;one[1]=flat[2*i+1]+0 // adding nothing makes a zero of minus zero
  let c=tones?tones[i]:0,h=Math.imul(key[0],0x9e3779b1)^Math.imul(key[1],0x85ebca77)^c;h=(h^h>>>15)&mask
  for(let k;;h=h+1&mask){
   if(!(k=table[h])){xz[2*count]=one[0];xz[2*count+1]=one[1];if(tone)tone[count]=c;index[i]=count;table[h]=++count;break}
   if(same[2*k-2]===key[0]&&same[2*k-1]===key[1]&&(!tone||tone[k-1]===c)){index[i]=k-1;break}}}
 for(let i=0;i<n;i+=3){let a=2*index[i],b=2*index[i+1],c=2*index[i+2];if((xz[b]-xz[a])*(xz[c+1]-xz[a+1])-(xz[c]-xz[a])*(xz[b+1]-xz[a+1])>0){index[i+1]=c/2;index[i+2]=b/2}}
 return {xz:xz.slice(0,2*count),tone:tone?.slice(0,count),index:count>65535?index:new Uint16Array(index)}}
// the shape for it. grain: metres for one repeat of the ground's picture, or nothing. kept: its numbers are read again
CITY.flatShape=({xz,tone,index},grain,kept)=>{
 let T=THREE,n=xz.length/2,v=new Float32Array(n*3),up=new Int8Array(n*4),g=new T.BufferGeometry(),once=kept?a=>a:CITY.sentOnce,put=(k,a)=>g.setAttribute(k,once(a))
 for(let i=0;i<n;i++){v[3*i]=xz[2*i];v[3*i+2]=xz[2*i+1];up[4*i+1]=127}
 put('position',new T.BufferAttribute(v,3));put('normal',new T.BufferAttribute(up,4,true))
 if(grain)put('uv',new T.BufferAttribute(xz.map(q=>q/grain),2))
 if(tone)put('color',new T.BufferAttribute(new Uint8Array(tone.buffer),4,true))
 g.setIndex(once(new T.BufferAttribute(index,1)));return g}
// a picture at half its size on phones, where it takes a quarter of the memory
CITY.halved=image=>{
 if(!CITY.small)return image
 let c=document.createElement('canvas');c.width=image.width/2;c.height=image.height/2;let g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(image,0,0,c.width,c.height);return c}
// the same on an older iPhone only, for a big canvas that is not drawn on again
CITY.lean=c=>{if(!CITY.tight)return c;let o=CITY.halved(c);c.width=c.height=1;return o}
// ---------------------------------------------------------------- the files of the game
// CITY.load('first') in index.html writes the script tags of that list in city/files.js. The files that run after the page's
// own code are asked for right away as well, to come in while the world is being built.
CITY.load=list=>{
 for(let [files,box] of CITY.listed(list))if(box)CITY.part(files,...box);else document.write(CITY.tags(files))
 if(list==='first')document.write(CITY.listed('then').filter(([,box])=>!box||!CITY.small).flatMap(([files])=>files).map(f=>`<link rel="preload" as="script" fetchpriority="low" href="city/${f}.js">`).join(''))}
CITY.tags=files=>files.map(f=>`<script src="city/${f}.js"><\/script>`).join('')
CITY.listed=list=>{
 let seen=new Set
 return CITY.files[list].split('\n').map(line=>{
  let [,box,names]=/^(?:near ([-\d. ]+):)?([^/]*)/.exec(line.trim())
  return [names.split(' ').filter(f=>f&&!seen.has(f)&&seen.add(f)),box?.trim().split(/ +/).map(Number)]}).filter(([files])=>files.length)}
// ---------------------------------------------------------------- landmarks that can wait
// A line such as "near 3700 480 8460 8190: trains" in city/files.js says that all those files build or change lies between
// these two corners, west and north first. Other devices run them right there. An iPhone or iPad only fetches them when
// somebody comes near, one part at a time, so the other end of town costs it nothing.
// Nothing outside the files may need them: ask with CITY.thing?.() for what they bring.
CITY.parts=[]
CITY.part=(files,...box)=>{if(CITY.small)CITY.parts.push({files,box,state:'none'});else document.write(CITY.tags(files))}
{
 let busy=null
 const away=({box:[a,b,c,d]},x,z)=>Math.hypot(Math.max(0,a-x,x-c),Math.max(0,b-z,z-d))
 const fetch_=part=>{
  busy=part;let late=new Set,add=THREE.Object3D.prototype.add,left=[...part.files],S=CITY.scene()
  S.add=function(...o){if(document.currentScript)for(let q of o)late.add(q);return add.apply(this,o)}
  let done=ok=>{delete S.add;busy=null;part.state=ok?'there':'failed';if(late.size)CITY.partCame(late);if(!ok)setTimeout(()=>part.state='none',5000)}
  let next=()=>{
   if(!left.length)return done(true)
   let s=document.createElement('script');s.src=`city/${left[0]}.js`
   s.onload=()=>{s.remove();part.files=left.slice(1);left.shift();setTimeout(next)};s.onerror=()=>{s.remove();done(false)};document.head.append(s)}
  next()}
 // fetches the nearest part that is within `margin` metres of a place
 CITY.callParts=(x,z,margin)=>{
  if(busy||!CITY.parts.length)return
  let best=margin,near=null;for(let p of CITY.parts)if(p.state==='none'){let d=away(p,x,z);if(d<=best){best=d;near=p}}
  if(near){near.state='asked';fetch_(near)}}
 // is everything there that changes the ground within `reach` metres of a place?
 CITY.partsHere=(x,z,reach)=>CITY.parts.every(p=>p.state==='there'||away(p,x,z)>reach)
}
// ---------------------------------------------------------------- loading
// The world is built in steps, and the page answers in between. Until it is ready keys, clicks and changes of the
// window's size are held back, because what they act on may not exist yet.
{
 // The pictures behind the logo on the loading screen, a different one each time: its number, and the side the figure stands on.
 // Each is two files, loading/1-back.webp and loading/1-front.webp with the figure alone, which drift past each other.
 // Without any it is plain green. 2560 by 1440, with a calm bottom third: the logo, the place and the bar are there.
 CITY.pictures=[[1,'left'],[2,'right'],[3,'left'],[4,'right'],[5,'left'],[6,'right'],[7,'left'],[8,'right'],[9,'left'],[10,'right'],[11,'left'],[12,'right']]
 const held=['keydown','keyup','mousedown','mouseup','mousemove','pointermove','click','wheel','focus','blur','resize'],hold=e=>e.stopImmediatePropagation()
 for(let k of held)addEventListener(k,hold,true)
 const times={}
 CITY.pace=()=>times[41]-times[25] // how long the buildings of Sea Point and Green Point took, in milliseconds
 // The loading screen. Whoever needs it writes the place in #journey and gives that the class "on", and takes the class
 // away when the place is ready. The bar slides by itself, also while the page is busy.
 const fill=load9.firstElementChild
 let turn=Math.floor(Math.random()*CITY.pictures.length)
 function slide(to,seconds,how='ease-out'){fill.style.transition=seconds?`transform ${seconds}s ${how}`:'none';fill.style.transform=`scaleX(${to})`;load9.setAttribute('aria-valuenow',Math.round(to*100))}
 function hang(){ // the next picture
  if(!CITY.pictures.length)return
  let [n,side]=CITY.pictures[turn++%CITY.pictures.length],mine=turn
  waiting.classList.add('art');waiting.classList.toggle('left',side==='left');art9.classList.remove('there')
  Promise.all(['back','front'].map((what,i)=>new Promise((done,no)=>{
   let img=new Image,src=`loading/${n}-${what}.webp`;img.fetchPriority='high'
   img.onload=()=>{if(mine===turn)art9.children[i].style.backgroundImage=`url("${src}")`;done()};img.onerror=no;img.src=src}))).then(()=>{if(mine===turn)art9.classList.add('there')},()=>{})}
 const takeDown=()=>{for(let i of art9.children)i.style.backgroundImage=''} // an iPhone needs the memory while playing
 hang()
 let shown=true,own=0,since=0
 new MutationObserver(()=>{
  let on=journey.classList.contains('on');if(on===shown)return
  shown=on;waiting.classList.toggle('on',on)
  if(on){if(CITY.small&&!waiting.classList.contains('first'))hang();since=0;slide(0,0);fill.getBoundingClientRect();slide(.85,6)}
  else{slide(1,.2);setTimeout(()=>{if(!shown){waiting.classList.remove('first');CITY.small?takeDown():hang()}},500)}
 }).observe(journey,{attributes:true,attributeFilter:['class']})
 // each frame after a jump, with how much is there. It creeps on a little when nothing new has come in.
 CITY.arrived=(part,dt)=>{
  if(!since)own=new DOMMatrix(getComputedStyle(fill).transform).a
  since+=dt;own=Math.max(own,Math.min(.97,part*.85+.12*(1-Math.exp(-since/4))));slide(own,.3,'linear')
  if(part>=1)since=0}
 CITY.loaded=percent=>{if(CITY.gaveUp)return;still=0;times[percent]??=performance.now();slide(percent/100,.2);reached(percent)}
 // When a phone closes the page for taking too much memory, nothing can say so. The next try shows how far the last one got.
 const HALT='cape-drive-stopped',reached=percent=>{if(CITY.touch)try{percent===null?localStorage.removeItem(HALT):localStorage.setItem(HALT,Math.round(percent))}catch{}}
 if(CITY.stopped)load9.insertAdjacentHTML('afterend',`<small id="halt9">The last try stopped at ${+CITY.stopped}%</small>`)
 // Words and a button in place of the bar. Nothing more is loaded.
 const giveUp=(title,text)=>{
  window.stop();turn=-1;art9.classList.remove('there');waiting.classList.remove('art');waiting.classList.add('failed');journey.textContent=title;load9.hidden=true;document.getElementById('halt9')?.remove()
  load9.insertAdjacentHTML('afterend','<div id="fail9" role="alert"><p></p><button>Try again</button></div>')
  fail9.firstChild.textContent=text;fail9.lastChild.onclick=()=>location.reload()
  for(let k of held)removeEventListener(k,hold,true)}
 // After two tries that were cut short in a row the phone's browser would only close the page once more, or show a page of its own.
 const TRIES='cape-drive-tries'
 CITY.gaveUp=false
 if(CITY.touch)try{
  let n=CITY.stopped?+(localStorage.getItem(TRIES)||0)+1:0
  if(n>1){localStorage.removeItem(TRIES);localStorage.setItem('cape-drive-light','1');CITY.gaveUp=true
   giveUp('The game did not finish loading',`It stopped at ${+CITY.stopped}% twice in a row. This phone may be short of memory. Close other tabs and apps, then try again.`)}
  else n?localStorage.setItem(TRIES,n):localStorage.removeItem(TRIES)}catch{}
 // A file that did not arrive, or a browser that cannot run a part. The game may do without, so words only come when
 // loading has not moved for half a minute since.
 let wrong='',still=0
 const note=e=>{let file=e.target.tagName==='SCRIPT';if(file||e.message)wrong||=file?'A part of it did not arrive. Check the connection, then try again.':'Something in it does not work in this browser. Try again, or update the phone or the browser.'}
 addEventListener('error',note,true)
 const watch=setInterval(()=>{
  if(CITY.playing||CITY.gaveUp){clearInterval(watch);removeEventListener('error',note,true)}
  else if(++still>5&&wrong){CITY.gaveUp=true;giveUp('The game did not finish loading',wrong)}},5e3)
 CITY.built=new Promise(done=>CITY.finished=done) // every script has run
 CITY.playable=new Promise(done=>CITY.start=()=>{ // the first picture is there
  for(let k of held)removeEventListener(k,hold,true)
  CITY.playing=true;try{localStorage.removeItem('cape-drive-tries')}catch{};document.body.classList.remove('loading');reached(null);document.getElementById('halt9')?.remove();journey.classList.remove('on');dispatchEvent(new Event('resize'));done()})
}
