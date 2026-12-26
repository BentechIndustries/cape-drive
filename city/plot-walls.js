'use strict'
// The walls between neighbouring homes. city/walls.js closes the gardens towards the street; here the lines between the plots are
// walled in as well, so that no two houses stand side by side on one lawn.
//
// Where the plots meet is known: CITY.plotLines (tools/plot_lines.py). For each square of 500 m a string: for a line the number of its
// points in one sign, then x and z in two signs each, the first halved and from the corner of the square, the others from the point
// before, in decimetres. What the walls look like is made up.
//
// A line is only a wish. It keeps out of houses, streets, paths, parks, pools and of any fence built by hand that already runs there,
// and what is left of it has to end somewhere: at a house, a fence, the garden wall on the street or another of these walls. An end in
// the open goes on to what is near, or else the wall stops beside the house and closes the way to it. A piece that can't is left out.
//
// CITY.joinWalls gets a third argument for it, the box [x, z, x, z] to do. All of it is worked out from what lies within REACH of
// the box, so that two squares agree on what they share.
{
const REACH=80,STEP=.6,LONGEST=12
const FENCE=5 // as near as this a fence built by hand is the one that the line stands for
const LEAST=6 // metres of wall in one go: less is a stray piece
const KERB=2.7 // metres from the tar to where the pavement ends
const SIGNS='0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ-_',sign=new Map([...SIGNS].map((c,i)=>[c,i]))
const add=(p,d,t)=>[p[0]+d[0]*t,p[1]+d[1]*t],gap=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1],mix=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]
const foot=(p,a,b)=>{let u=b[0]-a[0],v=b[1]-a[1],l=u*u+v*v;return mix(a,b,l?clamp(((p[0]-a[0])*u+(p[1]-a[1])*v)/l,0,1):0)}
function* linesAt(i,j){
 let s=CITY.plotLines[i+'_'+j]||'',at=0,two=()=>sign.get(s[at++])*64+sign.get(s[at++])
 while(at<s.length){let n=sign.get(s[at++]),x=i*5000+two()*2,z=j*5000+two()*2,line=[[x/10,z/10]];while(--n)line.push([(x+=two()-2048)/10,(z+=two()-2048)/10]);yield line}}
// what stands in the way of a wall: 1 a house, 2 anything else
const inWay=(x,z)=>houseAt(x,z)?1:roadAt(x,z)[0]<KERB||CITY.wayThrough?.(x,z)||CITY.park?.(x,z)||CITY.wet?.(x,z,.3)||lotAt(x,z)||!fitsUnder(x,z,2.2,.4)?2:0
const clear=(a,b)=>{let n=Math.ceil(gap(a,b)/.4);for(let i=0;i<=n;i++)if(inWay(...mix(a,b,i/n)))return false;return true}
// from a on along d: how far to the wall of a house, or null if something else comes first or none within `most`
const toHouse=(a,d,most)=>{for(let l=.3;l<=most;l+=.3){let k=inWay(...add(a,d,l));if(k===1)return l;if(k)return null}return null}

function* between([x0,z0,x1,z1],whole,mine){
 let began=performance.now(),due=()=>performance.now()-began>3,again=()=>{began=performance.now()}
 // the garden walls along the streets, and the ways back from them to a house, by where they are
 let cells=new Map(),name=(x,z)=>Math.floor(x/16)*65536+Math.floor(z/16)
 for(let w of whole)if(gap(w.a,w.b)>.05)for(let i=0,n=Math.ceil(gap(w.a,w.b)/8);i<=n;i++){let c=name(...mix(w.a,w.b,i/n));if(!cells.has(c))cells.set(c,new Set());cells.get(c).add(w)}
 let by=(a,b)=>{let walls=new Set(),fences=new Set();for(let k=0,n=Math.ceil(gap(a,b)/16)||1;k<=n;k++){let [x,z]=mix(a,b,k/n);for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let w of cells.get(name(x+i*16,z+j*16))||[])walls.add(w);for(let f of CITY.fencesBy(x,z))fences.add(f)}
  return [...[...fences].map(([a,b])=>({a,b,fence:true})),...walls]}
 let all=[],key=p=>Math.round(p[0]*10)*4194304+Math.round(p[1]*10)
 // ---- what is left of each line
 for(let i=Math.floor((x0-REACH)/500)-1;i<=Math.floor((x1+REACH)/500)+1;i++)for(let j=Math.floor((z0-REACH)/500)-1;j<=Math.floor((z1+REACH)/500)+1;j++)for(let line of linesAt(i,j)){
  let k=hash(...line[0])
  for(let n=1;n<line.length;n++){
   let a=line[n-1],b=line[n],L=gap(a,b)
   if(Math.max(a[0],b[0])<x0-REACH||Math.min(a[0],b[0])>x1+REACH||Math.max(a[1],b[1])<z0-REACH||Math.min(a[1],b[1])>z1+REACH)continue
   if(![0,.5,1].some(k=>{let [x,z]=mix(a,b,k);return [[0,0],[-1,-1],[1,-1],[-1,1],[1,1]].some(([i,j])=>mine(x+i*REACH,z+j*REACH))}))continue // the old part has no straight edges
   if(due()){yield;again()}
   let d=[(b[0]-a[0])/L,(b[1]-a[1])/L],near=by(a,b),beside=near.filter(w=>{let l=gap(w.a,w.b);return l>.3&&Math.abs(dot([w.b[0]-w.a[0],w.b[1]-w.a[1]],d))/l>.85})
   let way=t=>{let p=add(a,d,t),v=inWay(...p);return v||(beside.some(w=>gap(p,foot(p,w.a,w.b))<(w.fence?FENCE:2))?2:0)}
   let steps=Math.max(1,Math.ceil(L/STEP)),at=Array.from({length:steps+1},(_,i)=>way(i*L/steps))
   for(let i=0,j;i<=steps;i=j+1){j=i;if(at[i])continue;while(j<steps&&!at[j+1])j++
    let edge=(t,o)=>{for(let n=0;n<4;n++){let m=(t+o)/2;if(way(m))o=m;else t=m}return at[Math.round(o0*steps/L)]===1?o:t},o0
    let s=0,e=L,ends=[key(a),key(b)];if(i){o0=(i-1)*L/steps;s=edge(i*L/steps,o0);ends[0]=at[i-1]===1?true:null}if(j<steps){o0=(j+1)*L/steps;e=edge(j*L/steps,o0);ends[1]=at[j+1]===1?true:null}
    // cut where it runs through a garden wall or a fence. Of the garden wall on the street only the inner side stays
    let cuts=[]
    for(let w of near){if(beside.includes(w))continue
     let q=[w.b[0]-w.a[0],w.b[1]-w.a[1]],D=d[0]*q[1]-d[1]*q[0];if(Math.abs(D)<.05)continue
     let v=[w.a[0]-a[0],w.a[1]-a[1]],t=(v[0]*q[1]-v[1]*q[0])/D,u=(v[0]*d[1]-v[1]*d[0])/D
     if(u>-.02&&u<1.02&&t>s-.3&&t<e+.3)cuts.push([clamp(t,s,e),w])}
    cuts.sort((p,q)=>p[0]-q[0]);let from=s,first=null
    for(let [t,w] of [...cuts,[e,null]]){
     let m=add(a,d,(from+t)/2),outside=[first,w].some(w=>w?.out&&!w.back&&dot([m[0]-w.a[0],m[1]-w.a[1]],w.out)<0)&&(t-from<7||roadAt(...m)[0]<6)
     // nor the bit between a fence built by hand and the street, which would stand on the pavement
     let bit=t-from<7&&[[first,from,t],[w,t,from]].some(([f,p,q])=>{if(!f?.fence)return false;let far=roadAt(...add(a,d,q))[0];return far<4&&far<roadAt(...add(a,d,p))[0]-.3})
     if(t-from>.4&&!outside&&!bit)all.push({a:add(a,d,from),b:add(a,d,t),k,ends:[first?first.gate?first:true:ends[0],w?w.gate?w:true:ends[1]]})
     from=t;first=w}}}}
 yield;again()
 // ---- every end needs something to end at
 let more=[],count=()=>{let n=new Map();for(let w of all)if(!w.gone)for(let e of w.ends)if(typeof e==='number')n.set(e,(n.get(e)||0)+1);return n}
 for(let turn=0;turn<20;turn++){
  let live=count(),lost=[]
  for(let w of all){if(w.gone)continue;if(due()){yield;again()}
   for(let i of [0,1]){let e=w.ends[i];if(e===true||typeof e==='number'&&live.get(e)>1)continue
    let p=i?w.b:w.a,o=i?w.a:w.b,L=gap(p,o),back=[(o[0]-p[0])/L,(o[1]-p[1])/L],set=q=>{if(i)w.b=q;else w.a=q;w.ends[i]=true},leg=(a,b)=>{if(gap(a,b)>.08)more.push({a,b,k:w.k,of:w})}
    // to the post of a gate: straight in from there, so that the way through it stays free, and then over to the line
    let straight=(g,post)=>{let G=gap(g.a,g.b),n=[(g.b[1]-g.a[1])/G,(g.a[0]-g.b[0])/G];if(dot(n,back)<0)n=n.map(v=>-v)
     for(let l of [4.5,3,2]){let q=add(post,n,l),t=(l-dot([p[0]-post[0],p[1]-post[1]],n))/dot(back,n),from=add(p,back,t);if(t>0&&t<Math.min(L-.4,12)&&clear(add(post,n,.3),q)&&clear(q,from)){set(from);leg(from,q);leg(q,post);return true}}}
    if(e?.gate){ // not in the middle of a gate, but at the post beside it
     if(L<.8){lost.push(w);break}
     let post=gap(p,e.a)<gap(p,e.b)?e.a:e.b;if(straight(e,post))continue
     let from=add(p,back,Math.min(2.5,L*.6));if(clear(from,add(post,back,.3))){set(from);leg(from,post);continue}
    }else{
     let best=2.6,to=null,gate=null;for(let v of by(p,p)){if(v.gate)for(let q of [v.a,v.b]){let g=gap(p,q);if(g<best+.02){best=g;to=q;gate=v}}else{let q=foot(p,v.a,v.b),g=gap(p,q);if(g<best-.02){best=g;to=q;gate=null}}}
     for(let a=0;a<8;a++){let u=[Math.cos(a*Math.PI/4),Math.sin(a*Math.PI/4)],l=toHouse(p,u,best);if(l!==null&&l<best){best=l;to=add(p,u,l+.05);gate=null}}
     if(gate&&best>.3&&straight(gate,to))continue
     if(to&&(best<.4||clear(p,mix(p,to,1-.3/best)))){w.ends[i]=true;leg(p,to);continue}}
    // back to where a house stands beside it, and across to that
    let done=false;for(let t=0;t<Math.min(L-.4,30)&&!done;t+=.75){let q=add(p,back,t),l=null,to=null
     for(let s of [1,-1]){let u=[back[1]*s,-back[0]*s],h=toHouse(q,u,9);if(h!==null&&(l===null||h<l)){l=h;to=u}}
     if(l!==null){t=Math.min(t+.5,L-.4);let q2=add(p,back,t),l2=toHouse(q2,to,l+1);if(l2===null){q2=q;l2=l}set(q2);leg(q2,add(q2,to,l2+.05));done=true}}
    if(!done){lost.push(w);break}}}
  if(!lost.length)break
  for(let w of lost)w.gone=true}
 // ---- what hangs together, and no stray bits
 let left=[...all.filter(w=>!w.gone),...more.filter(w=>!w.of.gone)],root=left.map((_,i)=>i),top=i=>{while(root[i]!==i)i=root[i]=root[root[i]];return i},spots=new Map()
 left.forEach((w,i)=>{for(let q of [w.a,w.b]){let n=key(q),o=spots.get(n);if(o===undefined)spots.set(n,i);else root[top(i)]=top(o)}})
 // nor what turns back on itself at a fence: a long way round, and still only a stub
 let long=new Map();left.forEach((w,i)=>{let r=top(i),o=long.get(r)||[0,1e9,1e9,-1e9,-1e9];o[0]+=gap(w.a,w.b);for(let [x,z] of [w.a,w.b]){o[1]=Math.min(o[1],x);o[2]=Math.min(o[2],z);o[3]=Math.max(o[3],x);o[4]=Math.max(o[4],z)}long.set(r,o)})
 left=left.filter((w,i)=>{let [l,x0,z0,x1,z1]=long.get(top(i));return l>LEAST&&Math.hypot(x1-x0,z1-z0)>LEAST*.7})
 yield;again()
 // ---- one look from one corner where several walls meet to the next
 let meet=new Map(),put=(w,e,p,o)=>{let n=key(p),L=gap(p,o);if(!meet.has(n))meet.set(n,[]);meet.get(n).push({w,e,way:[(o[0]-p[0])/L,(o[1]-p[1])/L]})}
 for(let w of [...whole,...left])if(!w.gone&&gap(w.a,w.b)>.05){put(w,0,w.a,w.b);put(w,1,w.b,w.a)}
 left.forEach((w,i)=>{w.i=i;root[i]=i});
 // a wall that runs straight on where others come in from the side stays the same as well
 for(let l of meet.values())for(let p of l)for(let q of l)if(p!==q&&p.w.i>=0&&q.w.i>=0&&(l.length===2||dot(p.way,q.way)<-.96))root[top(p.w.i)]=top(q.w.i)
 let first=new Map();for(let w of left){let r=top(w.i),f=first.get(r);for(let p of [w.a,w.b])if(!f||p[0]<f[0]||p[0]===f[0]&&p[1]<f[1])f=p;first.set(r,f)}
 for(let w of left)w.k=hash(...first.get(top(w.i)))
 // ---- how each end is made: cut to fit the next wall where two of a kind meet, a post where they differ, and closed anywhere else
 let look=w=>w.i>=0?LOOKS[Math.floor(w.k*LOOKS.length)]+' '+w.k:w.gate?'gate':w.leafy+' '+w.k
 for(let w of [...whole,...left]){w.ends=[true,true];w.next=[null,null]}
 for(let l of meet.values())if(l.length===2){let [p,q]=l,post=l.some(o=>o.w.posts&(o.e?2:1))
  if(post||p.w.gate||q.w.gate)continue
  if(look(p.w)!==look(q.w)){let o=p.w.i>=0?p:q;if(o.w.i>=0)o.w.posts=(o.w.posts||0)|(o.e?2:1);continue}
  if(dot(p.way,q.way)>.75)continue // back almost the way it came
  p.w.ends[p.e]=q.w.ends[q.e]=false;p.w.next[p.e]=q.way;q.w.next[q.e]=p.way}
 // ---- in pieces short enough for the squares, as city/walls.js has them
 let out=[];for(let {a,b,k,ends,next,posts=0} of left){let n=Math.ceil(gap(a,b)/LONGEST)
  for(let i=0;i<n;i++){let p=mix(a,b,i/n),q=mix(a,b,(i+1)/n);if(mine((p[0]+q[0])/2,(p[1]+q[1])/2))out.push({a:p,b:q,k:k*7%1,leafy:LOOKS[Math.floor(k*LOOKS.length)],posts:(i?0:posts&1)|(i<n-1?0:posts&2),out:[0,0],plot:true,ends:[!i&&ends[0],i===n-1&&ends[1]],next:[i?null:next[0],i<n-1?null:next[1]]})}}
 return out}

const join=CITY.joinWalls
CITY.joinWalls=function*(list,mine=()=>true,box){let got=yield* join(list,mine);if(box)for(let w of yield* between(box,got.whole,mine))got.runs.push(w);return got}

// plastered and painted, face brick, or slabs of concrete between posts, as they stand between gardens all over Cape Town. No colour
// of their own means that of a house
const LOOKS=[50,50,51,51,52,53,54]
Object.assign(CITY.wallLooks,{50:['wall',{h:1.8}],51:['wall',{h:1.65}],52:['wall',{h:1.8,brick:true,col:0x9a6b52,cap:0x8a5f4a}],53:['panel',{h:1.8,col:0xb5b0a4,piers:3}],54:['panel',{h:1.7,piers:3}]})
}
