'use strict' // keeps the names of the functions below out of the game's own
// Flights of steps on public footpaths: CITY.stairs(line, width, options).
// line: [x, z] points in metres, from either end. All heights come from the ground when the function is called. A point can
// have a third number, how high the way is built up there: between two such points it runs straight from one height to the
// other wherever the ground is lower, and where it is too flat for steps it is a floor between its kerbs. Going up, the
// steps come in flights with level landings between them, each flight as late as it can start without any tread lying below
// the highest ground across the way. So they hug the slope, and where it is flatter than 1 in 12 there are none at all, only
// the path. Whatever stands proud of the ground is closed down into it by a kerb along either side.
// It only builds: it plants, clears and moves nothing. What comes back:
//  local: pieces for data.local of a square, each [x, z, reach, draw], on(x, z, m): whether a point is on the way, or within m
//  of it, steps: how many there are, climb: how far up they go, foot and head: the ends of the line, y(x, z): the height of
//  the way there, NaN beside it, tread: how deep the steps are, lift: how far over the ground the way begins.
// Options, with left and right as seen going up:
//  look: 'concrete' | 'brick' | 'stone', or [colour of the treads, of the risers, of the kerbs, facade type of the kerbs]
//  rail: a pipe handrail, 'left' | 'right' | 'middle' | 'both'
//  kerb: how high the kerbs stand over the edges of the treads, 0 for none, kerbs: 'left' | 'right' for one side only
//  flights: how many steps go up between two landings, as one number or as a list from the bottom up
//  path: the colour of the path where there are no steps. Left out, the ground stays as it is
//  tread: how deep a step is. Left out it is .3 m, or down to .22 where the hill is so steep that the way would otherwise begin in
//  the air. With .25 a flight climbs two metres in three
//  deck: false leaves out the floor that carries wheels and people who are not the player
//  open: (x, z) => true where another way joins this one from the side: neither kerb nor handrail stands there
//  least: how far it has to climb, in metres. Where the ground gives it less, nothing is built and the ground stays as it is
// CITY.stairs.face(corners, normal, colour, facade type, uv) and CITY.stairs.bar(from, to, thickness, colour) draw a single face or bar.
CITY.stairs=(()=>{
const RISE=.165,FLAT=1/12,PROUD=.03,STEP=.15,PIECE=12 // STEP: how closely the ground is read, PIECE: length of what is drawn at once
const LOOKS={concrete:[0xb3ada0,0x918b80,0xa39d92,8],brick:[0xa4705a,0x8a5a47,0x9a6650,20],stone:[0xaca394,0x8d8578,0x9d9484,25]}
const STEEL=0x8c9091
// a flat face, turned to the side its normal points to
function face(p,n,colour,type,uv){
 let a=[0,1,2].map(i=>p[1][i]-p[0][i]),b=[0,1,2].map(i=>p[2][i]-p[0][i]),c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
 if(c[0]*n[0]+c[1]*n[1]+c[2]*n[2]<0){p=[...p].reverse();uv=[...uv].reverse()}
 quad(store('trim',p[0][0],p[0][2]),p,n,colour,uv,NOWIN,[type,.37,0,type===20?1:0])}
// a square bar between two points, w thick
function bar(p,q,w,colour){
 let d=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]),l=d.length();if(l<.01)return
 d.divideScalar(l);let u=new T.Vector3(d.z,0,-d.x);if(u.lengthSq()<1e-4)u.set(1,0,0);u.normalize();let v=new T.Vector3().crossVectors(d,u),h=w/2
 for(let [a,b] of [[u,v],[v,u],[u.clone().negate(),v],[v.clone().negate(),u]]){let P=(o,s)=>[o[0]+a.x*h+b.x*h*s,o[1]+a.y*h+b.y*h*s,o[2]+a.z*h+b.z*h*s];face([P(p,-1),P(q,-1),P(q,1),P(p,1)],[a.x,a.y,a.z],colour,13,[[0,5],[l,5],[l,5+w],[0,5+w]])}}

return Object.assign((points,width,{look='concrete',rail,kerb=.1,kerbs,flights,path,tread,deck=true,open,least=0}={})=>{
 // ---- the line, from the bottom up, without points that lie on top of each other
 let line=points.filter((p,i)=>!i||hypot(p[0]-points[i-1][0],p[1]-points[i-1][1])>.05).map(p=>[p[0],p[1],p[2]]),foot=([x,z,y])=>y??gnd(x,z)
 if(foot(line[0])>foot(line.at(-1)))line.reverse()
 let n=line.length-1,heads=[],at=[0],turns=[]
 for(let i=0;i<n;i++){heads.push(Math.atan2(line[i+1][0]-line[i][0],line[i+1][1]-line[i][1]));at.push(at[i]+hypot(line[i+1][0]-line[i][0],line[i+1][1]-line[i][1]))}
 let L=at[n],half=width/2
 // a bend is spread over a few steps, so that these are narrower on the inside but never cross
 for(let i=1;i<n;i++){let by=Math.atan2(sin(heads[i]-heads[i-1]),cos(heads[i]-heads[i-1]));if(Math.abs(by)<.02)continue
  turns.push({s:at[i],by,over:Math.min(Math.max(Math.abs(by)*half*.62,.2),(at[i]-at[i-1])*.5,(at[i+1]-at[i])*.5)})}
 let part=s=>{let i=1;while(i<n&&at[i]<s)i++;return i-1}
 let heading=s=>{let i=part(s),a=heads[i];for(let t of turns)if(Math.abs(s-t.s)<t.over){let k=(s-t.s+t.over)/(2*t.over);a+=s>t.s?t.by*(k-1):t.by*k}return a}
 // the point o to the right of the line, s along it
 let P=(s,o)=>{let i=part(s),k=(s-at[i])/(at[i+1]-at[i]),a=heading(s);return [line[i][0]+(line[i+1][0]-line[i][0])*k-o*cos(a),line[i][1]+(line[i+1][1]-line[i][1])*k+o*sin(a)]}
 let P3=(s,o,y)=>{let [x,z]=P(s,o);return [x,y,z]}
 // where a long face has to be cut to follow a bend
 let bends=turns.flatMap(t=>{let m=2*Math.ceil(Math.abs(t.by)/.6);return Array.from({length:m+1},(_,i)=>t.s-t.over+2*t.over*i/m)}).sort((a,b)=>a-b)
 let spans=(a,b,most=1e9)=>{let cuts=[a,...bends.filter(s=>s>a+.02&&s<b-.02),b],out=[];for(let i=1;i<cuts.length;i++){let m=Math.max(1,Math.ceil((cuts[i]-cuts[i-1])/most));for(let j=0;j<m;j++)out.push([cuts[i-1]+(cuts[i]-cuts[i-1])*j/m,cuts[i-1]+(cuts[i]-cuts[i-1])*(j+1)/m])}return out}

 // ---- the ground: the highest across the way, then nowhere steeper than steps can be
 let N=Math.max(2,Math.ceil(L/STEP)),ds=L/N,built=s=>{let i=part(s),y=line[i][2],to=line[i+1][2];return y===undefined||to===undefined?-1e9:y+(to-y)*(s-at[i])/(at[i+1]-at[i])}
 let G=Array.from({length:N+1},(_,i)=>Math.max(built(i*ds),...[-half,0,half].map(o=>gnd(...P(i*ds,o))))),E
 let settle=()=>{E=[...G]
  for(let i=1;i<=N;i++)E[i]=Math.max(E[i],E[i-1]-ds*RISE/tread)
  for(let i=N-1;i>=0;i--)E[i]=Math.max(E[i],E[i+1]-ds*RISE/tread)}
 if(tread)settle();else for(tread of [.3,.27,.25,.22]){settle();if(E[0]-G[0]<.3)break}
 let high=s=>{let k=clamp(s/ds,0,N),i=Math.min(N-1,Math.floor(k));return E[i]+(E[i+1]-E[i])*(k-i)}
 // stretches that climb, that go down again and that are flat: 1, -1 and 0
 let w=Math.max(1,Math.round(1.5/ds)),kind=E.map((_,i)=>{let a=Math.max(0,i-w),b=Math.min(N,i+w),k=(E[b]-E[a])/((b-a)*ds);return k>FLAT?1:k<-FLAT?-1:0}),runs=[]
 for(let i=0;i<=N;i++)if(runs.length&&runs.at(-1).kind===kind[i])runs.at(-1).b=i;else runs.push({kind:kind[i],a:runs.length?runs.at(-1).b:0,b:i})
 let settled=list=>{let out=[];for(let r of list)if(out.length&&out.at(-1).kind===r.kind)out.at(-1).b=r.b;else out.push(r);return out}
 for(let r of runs)if(r.kind&&Math.abs(E[r.b]-E[r.a])<RISE*.7)r.kind=0 // not enough for a step
 runs=settled(runs)
 runs.forEach((r,i)=>{let p=runs[i-1],q=runs[i+1];if(!r.kind&&p&&q&&p.kind===q.kind&&(r.b-r.a)*ds<4)r.kind=p.kind}) // a landing
 runs=settled(runs)
 if(runs.reduce((h,r)=>r.kind?h+Math.abs(E[r.b]-E[r.a]):h,0)<least)return {local:[],steps:0,climb:0,foot:line[0],head:line[n],on:()=>false,y:()=>NaN}

 // ---- the flights. up(t) counts along the line from the low end of a stretch, whichever way that is
 let tops=[],rows=[],steps=0,climb=0 // tops: treads and floors {from a to b, heights y and y1}; rows: for every stretch, the line over the edges of its treads
 let raised=({kind,a,b})=>!kind&&(b-a)*ds>.3&&E.slice(a,b+1).some((y,i)=>y>.08+gnd(...P((a+i)*ds,0)))
 runs.forEach(run=>{
  let {kind,a,b}=run
  if(raised(run)){ // too flat for steps and built up: a floor
   let s0=a*ds,l=(b-a)*ds,m=Math.ceil(l/1.5),edge=Array.from({length:m+1},(_,i)=>[l*i/m,high(s0+l*i/m)+PROUD])
   for(let i=0;i<m;i++)tops.push({a:s0+edge[i][0],b:s0+edge[i+1][0],y:edge[i][1],y1:edge[i+1][1]})
   rows.push({kind:1,l,up:t=>s0+t,g:0,edge,end:l,slope:between(edge)});run.floor=true;return}
  if(!kind)return
  let s0=(kind>0?a:b)*ds,l=(b-a)*ds,up=t=>s0+kind*t,over=t=>high(up(t))+PROUD,H=over(l)-over(0),m=Math.max(1,Math.round(H/RISE)),r=H/m,g=Math.min(tread,r*tread/RISE),y=over(0),t=0,left=m,k=0
  let edge=[],end=0,lay=(from,to,h)=>{if(to-from>.005)tops.push({a:Math.min(up(from),up(to)),b:Math.max(up(from),up(to)),y:h})}
  while(left>0){
   // on a gentle slope the flights are short, on a steep one long
   let wish=Array.isArray(flights)?flights[k]??flights.at(-1):flights??clamp(Math.round((over(Math.min(l,t+6))-over(t))/Math.min(6,l-t||1)*24),2,12),c=Math.min(left,wish);if(left-c===1)c=left
   let fits=(from,rest)=>{if(over(from)>y+.004)return false;for(let j=1;j<=c;j++){let to=j<c?from+j*g:from+(c-1)*g+rest;if(over(Math.min(l,to))>y+j*r+.004)return false}return true}
   let last=l-(left-1)*g,from=k?Math.min(t+g,last):0,rest=[1.2,.9,g].find(q=>fits(from,q))??g
   while(from+ds<=last&&fits(from+ds,rest))from+=ds
   lay(t,from,y);if(!k&&from>g)edge.push([0,y]);edge.push([from-g,y],[end=from+(c-1)*g,y+c*r])
   for(let j=1;j<=c;j++){risers(up(from+(j-1)*g),kind,y+(j-1)*r,y+j*r,j===1&&!k);if(j<c)lay(from+(j-1)*g,from+j*g,y+j*r)}
   y+=c*r;t=from+(c-1)*g;left-=c;k++;steps+=c}
  lay(t,l,y);edge.push([l,y]);climb+=H
  edge=edge.filter((q,i)=>!i||q[0]>edge[i-1][0]+.001)
  rows.push({kind,l,up,g,edge,end,slope:between(edge)})})
 function between(edge){return q=>{let i=1;while(i<edge.length-1&&edge[i][0]<q)i++;let [a0,h0]=edge[i-1],[a1,h1]=edge[i];return h0+(h1-h0)*(q-a0)/(a1-a0)}}
 function risers(s,kind,y0,y1,foot){tops.push({riser:true,a:s,b:s,kind,y0:foot?Math.min(y0-.4,...[-half,0,half].map(o=>gnd(...P(s,o))-.3)):y0,y:y1})}

 // a stretch o to the right of the line, cut where another way joins: [from, to, open]
 let openings=(a,b,o)=>{
  if(!open)return [[a,b,false]]
  let n=Math.max(1,Math.ceil((b-a)/.15)),out=[];for(let i=0;i<n;i++){let s=a+(b-a)*i/n,e=a+(b-a)*(i+1)/n,free=!!open(...P((s+e)/2,o));if(out.length&&out.at(-1)[2]===free)out.at(-1)[1]=e;else out.push([s,e,free])}
  return out}
 // ---- drawing it, in pieces that are near the player together
 let [TREAD,RISER,KERB,type]=LOOKS[look]||look,made=[],put=(s,fn)=>made.push([s,fn])
 let lie=(q,s)=>q.y1===undefined?q.y:q.y+(q.y1-q.y)*(s-q.a)/(q.b-q.a),tone=(c,s,by=.06)=>C3(c).multiplyScalar(1-by+2*by*hash(Math.round(s*20),line[0][0]))
 for(let q of tops){
  if(q.riser)put(q.a,()=>{let a=heading(q.a);face([P3(q.a,-half,q.y0),P3(q.a,half,q.y0),P3(q.a,half,q.y),P3(q.a,-half,q.y)],[-sin(a)*q.kind,0,-cos(a)*q.kind],tone(RISER,q.a),type===25?13:type,[[0,5],[width,5],[width,5+q.y-q.y0],[0,5+q.y-q.y0]])})
  else for(let [a,b] of spans(q.a,q.b,PIECE))put((a+b)/2,()=>face([P3(a,-half,lie(q,a)),P3(b,-half,lie(q,b)),P3(b,half,lie(q,b)),P3(a,half,lie(q,a))],[0,1,0],tone(TREAD,a),type===25?13:type,[[a,5],[b,5],[b,5+width],[a,5+width]]))}
 let sides=kerbs==='left'?[-1]:kerbs==='right'?[1]:[-1,1],wide=kerb?.16:.02
 for(let {kind,l,up,edge,end,slope} of rows){
  // the kerb: its top follows the edges of the treads, its outer side goes down into the ground
  let cuts=[...new Set([-.1,...edge.map(q=>q[0]).filter(q=>q>-.1),l])].sort((a,b)=>a-b)
  for(let e of [-1,1]){
   let kerbed=kerb&&sides.includes(e)?kerb:0,o0=e*half,low=(s,o)=>gnd(...P(clamp(s,0,L),o))-.3
   for(let i=1;i<cuts.length;i++)for(let [a,b,free] of spans(Math.max(0,Math.min(up(cuts[i-1]),up(cuts[i]))),Math.min(L,Math.max(up(cuts[i-1]),up(cuts[i]))),3).flatMap(([a,b])=>kerbed?openings(a,b,e*(half+wide/2)):[[a,b,false]])){
    if(b-a<.01)continue
    let own=free?0:kerbed,o1=e*(half+(own?wide:0))
    let Y=s=>slope(kind*(s-up(0)))+own,ya=Y(a),yb=Y(b),la=Math.min(low(a,o1),ya-.02),lb=Math.min(low(b,o1),yb-.02),h=heading((a+b)/2),out=[-cos(h)*e,0,sin(h)*e]
    if(!own){if(ya-la<.34&&yb-lb<.34)continue // no side to be seen
     put((a+b)/2,()=>{for(let q of tops)if(!q.riser&&q.b>a+.001&&q.a<b-.001){let c=Math.max(a,q.a),d=Math.min(b,q.b);face([P3(c,o1,low(c,o1)),P3(d,o1,low(d,o1)),P3(d,o1,lie(q,d)),P3(c,o1,lie(q,c))],out,tone(KERB,a,.03),type,[[c,5],[d,5],[d,6],[c,6]])}});continue}
    put((a+b)/2,()=>{
     let col=tone(KERB,a,.03),u=[[a,5],[b,5],[b,5+yb-lb],[a,5+ya-la]]
     face([P3(a,o1,la),P3(b,o1,lb),P3(b,o1,yb),P3(a,o1,ya)],out,col,type,u)
     face([P3(a,o0,ya-own-RISE*1.2),P3(b,o0,yb-own-RISE*1.2),P3(b,o0,yb),P3(a,o0,ya)],out.map(v=>-v),col,type,[[a,5],[b,5],[b,5.3],[a,5.3]])
     face([P3(a,o0,ya),P3(b,o0,yb),P3(b,o1,yb),P3(a,o1,ya)],[0,1,0],col,type===25?13:type,[[a,5],[b,5],[b,5+wide],[a,5+wide]])
     // where it stops for a way that joins, its end is closed
     if(open)for(let [s,y,d] of [[a,ya,-1],[b,yb,1]])if(open(...P(s+d*.12,o1))){let h=heading(s);face([P3(s,o0,low(s,o0)),P3(s,o1,low(s,o1)),P3(s,o1,y),P3(s,o0,y)],[sin(h)*d,0,cos(h)*d],col,type,[[0,5],[wide,5],[wide,5.6],[0,5.6]])}})}
   if(kerbed)for(let [t,d] of [[-.1,-1],[l,1]]){let o1=e*(half+wide),s=clamp(up(t),0,L),h=heading(s),y=slope(kind*(s-up(0)))+kerbed;if(open?.(...P(s,e*(half+wide/2))))continue;put(s,()=>face([P3(s,o0,low(s,o0)),P3(s,o1,low(s,o1)),P3(s,o1,y),P3(s,o0,y)],[sin(h)*d*kind,0,cos(h)*d*kind],tone(KERB,s,.03),type,[[0,5],[wide,5],[wide,5.6],[0,5.6]]))}}
  // handrails: a bar at the height of the hand and one half way, on posts where the slope or the line changes and every two metres
  for(let o of rail==='middle'?[0]:rail==='left'?[-1]:rail==='right'?[1]:rail==='both'?[-1,1]:[]){
   let off=o*(half+(kerb?wide/2:-.1)),gap=t=>!!open?.(...P(clamp(up(t),0,L),off)),brinks=[];if(open)for(let t=.15,was=gap(0);t<end;t+=.15){let now=gap(t);if(now!==was)brinks.push(now?t-.15:t);was=now}
   let stops=[...new Set([0,...[...edge.map(q=>q[0]),...turns.map(t=>kind*(t.s-up(0))),...brinks].filter(q=>q>.3&&q<end),Math.min(l,end+.25)])].sort((a,b)=>a-b).filter((q,i,a)=>!i||q-a[i-1]>.2)
   stops=stops.flatMap((q,i)=>{if(!i)return [q];let p=stops[i-1],m=Math.ceil((q-p)/2.1);return Array.from({length:m},(_,j)=>p+(q-p)*(j+1)/m)})
   let foot=stops.map(q=>P3(clamp(up(q),0,L),off,slope(q))),lift=(p,h)=>[p[0],p[1]+h,p[2]]
   foot.forEach((p,i)=>{if(gap(stops[i]))return;let q=foot[i+1],s=clamp(up(stops[i]),0,L);if(q&&(gap(stops[i+1])||gap((stops[i]+stops[i+1])/2)))q=undefined;put(s,()=>{
    bar(lift(p,-.2),lift(p,.95),.05,C3(STEEL));if(q)for(let h of [.5,.95])bar(lift(p,h),lift(q,h),.05,C3(STEEL))
    furniture.push([p[0],p[2],...(q?[q[0],q[2]]:[p[0],p[2]]),.03,false])})})}}
 let laid=runs.filter(r=>!r.kind&&!r.floor).map(r=>[r.a*ds,r.b*ds]).filter(([a,b])=>b-a>.3)
 if(path!==undefined)for(let [a,b] of laid)for(let [c,d] of spans(a,b,1.6))put((c+d)/2,()=>{let [x,z]=P((c+d)/2,0);paintLine(x,z,heading((c+d)/2),d-c+(d-c<1.5?.06:0),width,path,.02,false)})
 made.sort((a,b)=>a[0]-b[0])
 let local=[];for(let i=0,j;i<made.length;i=j){for(j=i+1;j<made.length&&made[j][0]-made[i][0]<PIECE;)j++;let own=made.slice(i,j).map(q=>q[1]),[x,z]=P((made[i][0]+made[j-1][0])/2,0);local.push([x,z,(made[j-1][0]-made[i][0])/2+half+1.5,()=>{for(let fn of own)fn()}])}

 // ---- the floor for wheels and for people who are not the player: straight from the middle of one tread to the next
 let floors=[]
 for(let {kind,up,g,edge,l} of rows){
  // where a flight begins and ends the treads are level, half a tread further on than the kerb's line has it
  let q=edge.map(([t,y])=>[clamp(t+g/2,0,l),y]);q[0][0]=0;q.at(-1)[0]=l;q=q.filter((v,i)=>!i||v[0]>q[i-1][0]+.001)
  for(let i=1;i<q.length;i++){let [t0,y0]=q[i-1],[t1,y1]=q[i];for(let [a,b] of spans(Math.min(up(t0),up(t1)),Math.max(up(t0),up(t1)))){let Y=s=>y0+(y1-y0)*(kind*(s-up(0))-t0)/(t1-t0);floors.push([a,b,Y(a),Y(b)])}}}
 if(deck)for(let [a,b,y0,y1] of floors){
  let [x,z]=P(a,0),[u,v]=P(b,0),l=hypot(u-x,v-z);if(l<.02)continue
  let dx=(u-x)/l,dz=(v-z)/l,m=half+2;deckCells.add(Math.min(x,u)-m,Math.min(z,v)-m,Math.max(x,u)+m,Math.max(z,v)+m,{x,z,u,v,dx,dz,l,w:width,y0:y0-.02,y1:y1-.02,h0:9,h1:9,n:-1,name:'',fill:true,a:.1,b:.1,ax:dz,az:-dx,bx:dz,bz:-dx})}
 // how far along the line a point is and how far to its right
 let nearest=(x,z)=>{let best=[1e9,0];for(let i=0;i<n;i++){let [a,b]=line[i],[c,d]=line[i+1],l=at[i+1]-at[i],t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/l/l,0,1),e=hypot(x-a-(c-a)*t,z-b-(d-b)*t);if(e<best[0])best=[e,at[i]+l*t]}return best}
 return {local,steps,climb,tread,lift:E[0]-G[0],foot:line[0],head:line[n],on:(x,z,m=0)=>nearest(x,z)[0]<=half+m,y(x,z){let [o,s]=nearest(x,z);if(o>half)return NaN;let f=floors.find(q=>s>=q[0]-.001&&s<=q[1]+.001);return f?f[2]+(f[3]-f[2])*(s-f[0])/(f[1]-f[0]):gnd(x,z)}}},{face,bar})
})()
