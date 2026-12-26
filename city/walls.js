'use strict'
// Garden walls along ordinary streets. The map tables only say where a stretch of 2.4 m stands and to which house it
// belongs. Here the stretches become boundaries: neighbours meet, walls turn the corner of a block, a wall that stops
// goes back to the house, and an opening is closed by a gate. Streets built plot by plot use city/plots.js alone.
//
// CITY.joinWalls takes stretches [x, z, heading, side, house, leafy] and gives runs {a, b, k, leafy, gate, posts}: from
// point a to point b, posts: 1 at a, 2 at b. It is asked for one square of the map at a time, with the stretches of the
// neighbouring squares near its edge, and keeps the runs whose middle is "mine". The two sides of an edge agree. It also
// gives all the gates it found, those just over the edge as well.
{
// the fences, walls and gates of places that are built one by one (every line that goes through parts() in city/plots.js).
// Garden walls made up by rule keep out of their way
const fences=new Map()
CITY.fenced=(a,b)=>{let l=[a,b],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8)),seen=new Set();for(let i=0;i<=n;i++){let c=cellOf(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n,16);if(!seen.has(c)){seen.add(c);if(!fences.has(c))fences.set(c,[]);fences.get(c).push(l)}}}
const fencesBy=(x,z)=>{let out=new Set();for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let l of fences.get(cellOf(x+i*16,z+j*16,16))||[])out.add(l);return out}
// where the line from a to b runs through the one from c to d, as a share of the way
const meets=(a,b,c,d,end=.02)=>{let p=[b[0]-a[0],b[1]-a[1]],q=[d[0]-c[0],d[1]-c[1]],D=p[0]*q[1]-p[1]*q[0];if(Math.abs(D)<.01)return null
 let t=((c[0]-a[0])*q[1]-(c[1]-a[1])*q[0])/D,u=((c[0]-a[0])*p[1]-(c[1]-a[1])*p[0])/D;return t>.02&&t<.98&&u>end&&u<1-end?t:null}
CITY.fencesBy=fencesBy
const YARD=8 // a wall as near as this in front of such a fence would be the second one round the same place
const HALF_=1.2,OPENING=8,CORNER=9,RUN=14.4
// one number for a cell of a grid, quicker to look up than a text
const cellOf=(x,z,s)=>Math.floor(x/s)*65536+Math.floor(z/s)
const add=(p,d,t)=>[p[0]+d[0]*t,p[1]+d[1]*t],gap=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]
const samples=(a,b,test)=>{let n=Math.max(1,Math.ceil(gap(a,b)/.6));for(let i=0;i<=n;i++)if(test(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return i/n;return -1}
// a wall may not stand in a road, in a house, on another level, in a park or across a path that is kept open (CITY.wayThrough)
const free=(a,b)=>samples(a,b,(x,z)=>!!houseAt(x,z)||roadAt(x,z)[0]<.5||CITY.wayThrough?.(x,z)||CITY.park?.(x,z)||CITY.wet?.(x,z,.2)||!fitsUnder(x,z,2.2,.4))<0
// the way from the end p of a wall to a house, so that it closes the plot: straight back, or back beside the house and
// then in towards it. d is the way the wall was going
const barred=(x,z)=>!!houseAt(x,z)||roadAt(x,z)[0]<.6||CITY.wayThrough?.(x,z)||CITY.park?.(x,z)||CITY.wet?.(x,z,.3)||!fitsUnder(x,z,2.2,.4)
// Beside a street the way back runs along that street, as far from the kerb all the way, and not square to the wall's own
const beside=(p,dir)=>{let best=9.5,to=null
 for(let s of roadCells.at(...p)){let u=s.u-s.X,w=s.v-s.Z,l=u*u+w*w;if(!l)continue
  let t=((p[0]-s.X)*u+(p[1]-s.Z)*w)/l,c=(u*dir[0]+w*dir[1])/Math.sqrt(l);if(Math.abs(c)<.8||t<-.02||t>1.02)continue
  let x=p[0]-s.X-t*u,z=p[1]-s.Z-t*w,g=Math.hypot(x,z)-s.w/2;if(g<best&&g>0){best=g;let k=Math.sign(c)/Math.sqrt(l);to={way:[u*k,w*k],gap:g,off:[x/(g+s.w/2),z/(g+s.w/2)]}}}
 return to}
const LEG=2.4
function home(p,out,d,FAR=26,BACK=12){
 let line=[p],ways=[out],gap0=null
 for(let l=0;l<FAR;l+=LEG){let q=line.at(-1),b=beside(q,ways.at(-1)),way=ways.at(-1);if(b){gap0??=b.gap;let k=clamp((gap0-b.gap)/LEG,-.15,.15);way=add(b.way,b.off,k);let n=Math.hypot(...way);way=[way[0]/n,way[1]/n]}else if(gap0===null)break;ways.push(way);line.push(add(q,way,LEG))}
 let bent=line.length>1&&ways.some(w=>dot(w,out)<.9994),turned=(q,way)=>bent?[way[1],-way[0]].map(v=>v*Math.sign(way[1]*q[0]-way[0]*q[1])):q
 let reach=(a,way,L)=>{let b=add(a,way,L),t=samples(add(a,way,.3),b,barred);if(t<0)return null;let l=.3+t*(L-.3);return [l,!!houseAt(...add(a,way,l))]}
 // how far along the way back, and the corners on the way there
 let where=l=>{if(!bent)return add(p,out,l);let i=Math.min(line.length-2,Math.floor(l/LEG));return add(line[i],ways[i+1],l-i*LEG)}
 let upTo=l=>{let list=[];if(bent)for(let i=1;i<line.length-1&&i*LEG<l-.5;i++){let a=list.at(-1)||p,to=where(l),s=ways[i],t=ways[i+1];if(Math.abs(s[0]*t[1]-s[1]*t[0])>.03)list.push(line[i])}return [...list,where(l)]}
 let along=()=>{for(let l=.3;l<=FAR;l+=.6){let q=where(l);if(barred(...q))return [l,!!houseAt(...q)]}return null}
 let back=bent?along():reach(p,out,FAR);if(back?.[1])return upTo(back[0]+.05)
 let deep=back?back[0]-.7:FAR,inward=[-d[0],-d[1]],at=l=>{let c=where(l),i=turned(inward,ways[Math.min(ways.length-1,Math.floor(l/LEG)+1)]),side=reach(c,i,BACK);return side?.[1]?[...upTo(l),add(c,i,side[0]+.05)]:null}
 // past the front corner of the house, so that the wall meets its side
 for(let l=1.5;l<=deep;l+=.75){let way=at(l);if(way)return at(Math.min(deep,l+.5))||way}
 return null}
// `yield` every few milliseconds: a square has hundreds of stretches, and the game goes on in between
const GO=3
function* join(list,mine=()=>true){
 let began=performance.now(),due=()=>performance.now()-began>GO,again=()=>{began=performance.now()}
 let runs=[],ends=new Map(),cell=(x,z)=>cellOf(x,z,OPENING)
 let set=new Map(),tight=(x,z,out)=>{ // inside a sharp bend the stretches would lie across each other
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let q of set.get(cellOf(x+i*2,z+j*2,2))||[])if(Math.hypot(q[0]-x,q[1]-z)<1.75&&dot(q[2],out)>.3)return true
  let c=cellOf(x,z,2);if(!set.has(c))set.set(c,[]);set.get(c).push([x,z,out]);return false}
 for(let [x,z,r,side,k,leafy] of [...list].sort((a,b)=>a[0]-b[0]||a[1]-b[1])){if(due()){yield;again()}
  let d=[Math.sin(r),Math.cos(r)],out=[side*d[1],-side*d[0]],w={k,leafy:+(leafy||0),out,posts:0} // out: away from the road
  let there=false;for(let [c,e] of fencesBy(x,z)){let L=gap(c,e);if(L>.3&&Math.abs((e[0]-c[0])*out[0]+(e[1]-c[1])*out[1])/L<.5){let a=add([x,z],out,-1),b=add([x,z],out,YARD),t=meets(a,b,c,e,-.001);if(t!==null&&samples([x,z],add(a,out,t*(YARD+1)),(x,z)=>!!houseAt(x,z))<0){there=true;break}}}
  if(there||tight(x,z,out))continue
  w.a=add([x,z],d,-HALF_);w.b=add([x,z],d,HALF_);w.ends=[{w,at:'a',d:[-d[0],-d[1]]},{w,at:'b',d}];runs.push(w)
  for(let e of w.ends){let p=w[e.at],c=cell(...p);if(!ends.has(c))ends.set(c,[]);ends.get(c).push(e)}}
 yield;again()
 // what each end would like to meet: the next stretch along the street, or the one round the corner
 for(let w of runs){if(due()){yield;again()}
  for(let e of w.ends){let p=w[e.at],best=1e9
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(let f of ends.get(cell(p[0]+i*OPENING,p[1]+j*OPENING))||[]){
   if(f.w===w)continue
   let q=f.w[f.at],v=[q[0]-p[0],q[1]-p[1]],g=Math.hypot(...v),same=dot(w.out,f.w.out),turn=dot(e.d,f.d)
   if(same>.4&&turn<-.4){ // straight on, or round a bend
    if(g>OPENING||g>.3&&(dot(v,e.d)<-2.2||Math.abs(v[0]*e.d[1]-v[1]*e.d[0])>1+g*.45))continue
    if(g<best){best=g;e.to=f;e.meet=null}
   }else if(Math.abs(same)<.8){ // the corner of a block: both walls carried on until they cross
    let D=e.d[0]*f.d[1]-e.d[1]*f.d[0];if(Math.abs(D)<.5)continue
    let s=(v[0]*f.d[1]-v[1]*f.d[0])/D,t=(v[0]*e.d[1]-v[1]*e.d[0])/D
    if(s<-1.4||t<-1.4||s>CORNER||t>CORNER)continue
    // only where the garden lies inside the corner
    if(dot(w.out,f.d)>-.3||dot(f.w.out,e.d)>-.3)continue
    let size=Math.max(0,s)+Math.max(0,t)+1;if(size<best){best=size;e.to=f;e.meet=add(p,e.d,s)}}}}}
 yield;again()
 // by: the stretches a piece belongs to. It goes when one of them does
 let lost=[],more=[],ways=[],piece=(a,b,w,posts=0,gate=false,by=[w])=>{if(gap(a,b)>.05)more.push({a,b,k:w.k,leafy:w.leafy,posts,gate,out:w.out,by})}
 // the end of a wall that meets no other
 let finish=e=>{let w=e.w,p=w[e.at],bit=e.at==='a'?1:2
  // carry on to the house if it is just ahead, or else go back along the side of the plot
  let ahead=add(p,e.d,2.2),hit=samples(p,ahead,(x,z)=>!!houseAt(x,z))
  if(hit>=0){piece(p,add(p,e.d,2.2*hit+.15),w);return true}
  let reach=w.leafy>2?[44,24]:[] // the side of a big garden, where the wall is known to go on
  let way=home(p,w.out,e.d,...reach)
  // a stretch only stands where a house is behind it, so from its middle there is a way when there is none from its end
  if(!way){let m=add(p,e.d,-HALF_),other=w[e.at==='a'?'b':'a'];if(gap(m,other)>.3&&dot([m[0]-other[0],m[1]-other[1]],e.d)>0&&(way=home(m,w.out,e.d,...reach)))w[e.at]=m}
  if(!way)return false
  w.posts|=bit;let from=w[e.at],first=more.length;for(let q of way){piece(from,q,w);if(gap(from,q)>.05)more.at(-1).back=true;from=q}
  if(way.length>1)more.push({a:way.at(-2),b:way.at(-2),k:w.k,leafy:w.leafy,posts:1,out:w.out,by:[w]})
  ways.push({w,line:[w[e.at],...way],pieces:more.slice(first)})
  return true}
 for(let w of runs){if(due()){yield;again()}
  for(let e of w.ends){
  if(e.done)continue
  let f=e.to,p=w[e.at],bit=e.at==='a'?1:2
  if(f&&f.to===e&&!f.done){
   let q=f.w[f.at],other=f.at==='a'?1:2,both=[w,f.w]
   if(e.meet){let m=e.meet
    if(free(add(p,e.d,Math.min(.3,gap(p,m))),m)&&free(add(q,f.d,Math.min(.3,gap(q,m))),m)){
     // a wall that overshoots the corner is cut back to it
     if(dot([m[0]-p[0],m[1]-p[1]],e.d)<0)w[e.at]=m;else piece(p,m,w,0,false,both)
     if(dot([m[0]-q[0],m[1]-q[1]],f.d)<0)f.w[f.at]=m;else piece(q,m,f.w,0,false,both)
     more.push({a:m,b:m,k:w.k,leafy:w.leafy,posts:1,by:both});e.done=f.done=true;e.mate=f;f.mate=e;continue}
   }else{let g=gap(p,q)
    if(g<1.7||dot([q[0]-p[0],q[1]-p[1]],e.d)<0){let m=[(p[0]+q[0])/2,(p[1]+q[1])/2];w[e.at]=f.w[f.at]=m;if(w.k!==f.w.k)w.posts|=bit;e.done=f.done=true;e.mate=f;f.mate=e;continue}
    if(free(p,q)){ // an opening: the entrance, as wide as a car needs, with the wall made up on both sides of it
     let w1=w,w2=f.w;if(p[0]>q[0]||p[0]===q[0]&&p[1]>q[1]){[p,q]=[q,p];[w1,w2]=[w2,w1]} // from either side the same
     let wide=g<4.4?g:3.4,d=[(q[0]-p[0])/g,(q[1]-p[1])/g],s=hash(Math.round(p[0]+q[0]),Math.round(p[1]+q[1])),from=(g-wide)*(.3+.4*s),A=add(p,d,from),B=add(A,d,wide)
     piece(p,A,w1,0,false,both);piece(A,B,w1,3,true,both);piece(B,q,w2,0,false,both);e.done=f.done=true;e.mate=f;f.mate=e;continue}}}
  e.done=true
  if(!finish(e))lost.push(e)}}
 // with no way to a house the stretch goes, and the next one along finds its own end
 for(let e of lost){if(due()){yield;again()}if(e.w.gone)continue;e.w.gone=true
  for(let {mate} of e.w.ends)if(mate&&!mate.w.gone&&!finish(mate))lost.push(mate)}
 // where the ways back of two walls cross, one of them ends at the other
 let cut=(y,legs,k,t)=>{y.cut=true;let m=legs[k];m.b=[m.a[0]+(m.b[0]-m.a[0])*t,m.a[1]+(m.b[1]-m.a[1])*t];for(let r of y.pieces)if(legs.indexOf(r)>k||gap(r.a,r.b)<=.05&&legs.length>1&&k<1)r.gone=true}
 // one that comes to a fence, or to the wall of another street, ends there
 let fronts=new Map();for(let w of runs)if(!w.gone){let c=cellOf(...w.a,16);if(!fronts.has(c))fronts.set(c,[]);fronts.get(c).push(w)}
 for(let y of ways){if(y.w.gone)continue;if(due()){yield;again()}
  let legs=y.pieces.filter(m=>gap(m.a,m.b)>.05)
  for(let k=0;k<legs.length;k++){let {a,b}=legs[k],t=null,by=(c,d)=>{let s=meets(a,b,c,d);if(s!==null&&(t===null||s<t))t=s}
   for(let q of [a,b]){for(let [c,d] of fencesBy(...q))by(c,d);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let w of fronts.get(cellOf(q[0]+i*16,q[1]+j*16,16))||[])if(w!==y.w&&!w.gone)by(w.a,w.b)}
   if(t!==null){cut(y,legs,k,t);break}}}
 let near=new Map();ways=ways.filter(y=>!y.w.gone);for(let y of ways){let c=cellOf(...y.line[0],32);if(!near.has(c))near.set(c,[]);near.get(c).push(y)}
 for(let y of ways){if(due()){yield;again()}for(let i=-1;i<=1&&!y.cut;i++)for(let j=-1;j<=1&&!y.cut;j++)for(let o of near.get(cellOf(y.line[0][0]+i*32,y.line[0][1]+j*32,32))||[]){
  let [a,b]=[y,o].map(v=>v.line[0]);if(o===y||o.cut||a[0]<b[0]||a[0]===b[0]&&a[1]<=b[1])continue // from either side the same one gives way
  let legs=y.pieces.filter(m=>gap(m.a,m.b)>.05),k=-1,t=null;for(let m of legs){k++;for(let v=1;v<o.line.length;v++){let c=meets(m.a,m.b,o.line[v-1],o.line[v]);if(c!==null&&(t===null||c<t))t=c}if(t!==null)break}
  if(t===null)continue
  cut(y,legs,k,t);break}}
 yield;again()
 // one long run instead of many short ones, as far as they lie in a line
 let whole=[...runs,...more].filter(w=>!w.gone&&!w.by?.some(o=>o.gone)&&(w.posts||gap(w.a,w.b)>.05)),gates=whole.filter(w=>w.gate)
 let all=whole.filter(w=>mine((w.a[0]+w.b[0])/2,(w.a[1]+w.b[1])/2)),starts=new Map(),name=p=>Math.round(p[0]*20)*4194304+Math.round(p[1]*20)
 for(let w of all)if(!w.gate&&gap(w.a,w.b)>.05)for(let q of [w.a,w.b]){let n=name(q);if(!starts.has(n))starts.set(n,[]);starts.get(n).push(w)}
 for(let w of all){if(due()){yield;again()}if(w.gone||w.gate||gap(w.a,w.b)<.05)continue
  for(let e of ['a','b'])for(;;){let p=w[e],l=starts.get(name(p));if(!l||l.length!==2||w.posts&(e==='a'?1:2))break
   let o=l[0]===w?l[1]:l[0];if(o===w||o.gone||o.k!==w.k||o.leafy!==w.leafy)break
   let near=gap(o.a,p)<.08?'a':'b',end=near==='a'?'b':'a',L=gap(w.a,w.b),M=gap(o.a,o.b);if(o.posts&(near==='a'?1:2)||L+M>RUN+.1)break
   let from=w[e==='a'?'b':'a'],q=o[end];if(gap(from,q)<L+M-.004)break
   o.gone=true;w[e]=q;if(o.posts&(end==='a'?1:2))w.posts|=e==='a'?1:2
   let m=starts.get(name(q));if(m)m[m.indexOf(o)]=w}}
 return {runs:all.filter(w=>!w.gone),gates,whole}} // whole: all pieces, those over the edge as well, for city/plot-walls.js
CITY.joinWalls=join
// is a place on the way through a gate, on the pavement in front of it or on the drive behind it? Nothing grows there
CITY.gateways=(runs,walls=[])=>{let cells=new Map(),name=(x,z)=>cellOf(x,z,16)
 for(let w of runs)if(w.gate){let n=name((w.a[0]+w.b[0])/2,(w.a[1]+w.b[1])/2);if(!cells.has(n))cells.set(n,[]);cells.get(n).push(w)}
 // for a shrub: does it stand in a wall?
 let lines=new Map(),key=(x,z)=>cellOf(x,z,16)
 for(let w of walls){let n=key((w.a[0]+w.b[0])/2,(w.a[1]+w.b[1])/2);if(!lines.has(n))lines.set(n,[]);lines.get(n).push(w)}
 let inWall=(x,z,r)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let {a,b} of lines.get(key(x+i*16,z+j*16))||[]){
  let p=b[0]-a[0],q=b[1]-a[1],l=p*p+q*q,t=l?clamp(((x-a[0])*p+(z-a[1])*q)/l,0,1):0;if(Math.hypot(x-a[0]-t*p,z-a[1]-t*q)<r)return true}return false}
 return (x,z,r=.5)=>{if(CITY.wayThrough?.(x,z)||walls.length&&inWall(x,z,r))return true
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let {a,b,out} of cells.get(name(x+i*16,z+j*16))||[]){
  let L=gap(a,b),v=[x-(a[0]+b[0])/2,z-(a[1]+b[1])/2],s=v[0]*out[0]+v[1]*out[1]
  if(Math.abs(v[0]*(b[0]-a[0])+v[1]*(b[1]-a[1]))/L<L/2+r&&s>-7&&s<8)return true}return false}}

// what a plot is walled in with, by its house: [kind, options]. A hedge on its own is rare here, so there is none
const LEAFY=[['wall',{h:1.9}],['wall',{h:2.1}],['bars',{h:1.9,foot:.9,piers:3.6}],['bars',{h:1.8,foot:.35,piers:3.6}],['panel',{h:1.8}]]
const TOWN=[['wall',{h:1.15}],['wall',{h:1.75}],['bars',{h:1.6,foot:.75,piers:3.6}],['bars',{h:1.7,foot:.4,piers:3.6}],['panel',{h:1.7}]]
// high ones beside a wide road, some of face brick
const ROAD=[['wall',{h:2.3}],['wall',{h:2.2,brick:true,col:0x9a6b52,cap:0x8a5f4a}],['panel',{h:2}],['wall',{h:2.4,brick:true,col:0xa98660,cap:0x9a7a58}],['wall',{h:2.1}]]
// from 3 on: looks for single walls that a file in the city folder knows from pictures and puts into their rows. With
// `gates` a hedge has pillars only at its gates
CITY.wallLooks={}
const GATES=[{type:17,col:0x26302f},{type:6,col:0x6d5a48},{type:17,col:0x3b4346},{type:21,col:0x5a4a3c},{type:6,col:0x9a9f9f}]
const DRIVES=[0x9a948a,0x8d6f60,0x77736c,0xa79d8e]
// the drive through a gate, from the edge of the road to the house or a car's length into the garden
function drive(a,b,out,col){
 let L=gap(a,b),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],r=Math.atan2(b[0]-a[0],b[1]-a[1]),wide=L>2.6?L-.5:1
 for(let s=-6;s<6.5;s+=1){let [x,z]=add(m,out,s+.5);if(s<0?roadAt(x,z)[0]<.35:houseAt(x,z)){if(s>=0)break;continue}
  if(s<0&&samples(m,[x,z],(x,z)=>roadAt(x,z)[0]<.35)>=0)continue
  paintLine(x,z,r,wide,1.02,col,.016,false)}}
let kit=null
CITY.drawWall=({a,b,k,leafy,gate,posts,out,ends,next})=>{
 kit??=CITY.kit([0,0],[1,0])
 let m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(!fitsUnder(...m,2.2,Math.min(1.2,gap(a,b)/2)))return
 let [kind,look]=leafy>2?CITY.wallLooks[leafy]:[TOWN,LEAFY,ROAD][+leafy][Math.min(4,Math.floor(k*5))],col=COTTAGE[Math.floor(k*97)%COTTAGE.length]
 if(gap(a,b)>.05){
  if(gate){kit.stretch(a,b,'gate',{h:Math.max(1.5,look.h-.05),...GATES[Math.floor(k*61)%5]});drive(a,b,out,DRIVES[Math.floor(k*37)%4])}
  else kit.stretch(a,b,kind,kind==='bars'?{wall:col,col:0x26302f,...look}:{col,cap:0xe9e3d6,...look,ends,next})}
 for(let [bit,p] of [[1,a],[2,b]])if(posts&bit&&(gate||!look.gates))kit.pillar(...p,(gate?Math.max(1.6,look.h):look.h)+.12,look.pillar??(look.brick||leafy>2?look.col:col),.4,look.brick?20:8)}
}
