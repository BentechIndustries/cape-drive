'use strict' // keeps the names of the functions below out of the game's own
// What gives the houses of a street kit (city/plots.js) depth: windows and garage doors that lie back in the wall, thin
// balconies with an edge, a floor and columns. CITY.finish(K) gives {fine, green, vault, …}: a house with `fine` set to it
// is drawn this way, and its wings may say more:
//   holes: {side: [{s: [from, to], y: [from, to], …}]} windows of their own instead of a row of equal ones, y from the floor
//   posts: [number, thickness, colour] columns under the front edge of every balcony, down to the next one, a roof or the floor
//   a garage door of the kind 'open' is a carport one can look into
//   more(floor): whatever else the house has, on the house and not on a wing
// Load this file after city/villas.js.
{
CITY.finish=K=>{
const V=CITY.villas(K),{wall,deck,box,face,P,facing}=V,DARK=0x2c3033,PALE=0xf1eee6
const holeIn=(name,m)=>name[0]==='o'?m[0]:m[1]
// one side of a wing. at(m) tells whether a window may be there, on floor k
function side({w,name,p,q,n,y0,fh,f,doors,look,paint,free,proud}){
 let shift=v=>[v[0]+n[0]*proud,v[1]+n[1]*proud],A=shift(p),B=shift(q),L=K.span(p,q),u=[(q[0]-p[0])/L,(q[1]-p[1])/L],holes=[],own=w.holes?.[name],skins=(w.skins||[]).filter(k=>k[0]===name)
 for(let [,m,wide,high,col,kind=6] of doors)holes.push({s:[m-wide/2,m+wide/2],y:[y0,y0+high],col:kind==='open'?0x6d6a66:col,is:kind==='open'?'blank':'garage',type:kind==='open'?8:kind,deep:kind==='open'?5:.32,sill:false})
 if(own)for(let h of own)holes.push({is:'pane',frame:w.dark?DARK:PALE,nx:Math.max(1,Math.round(Math.abs(h.s[1]-h.s[0])/1.1)),ny:1,sill:h.y[0]%fh>.4,...h,y:h.y.map(v=>v+y0)})
 else if(look)for(let k=0;k<f;k++){
  let count=Math.max(1,Math.round(L/look[0])),wide=Math.min(L-.5,L/count*look[1]),l=k*fh+look[2],h=k*fh+Math.min(fh-.25,look[3])
  for(let i=0;i<count;i++){
   let t=L*(i+.5)/count,spot=v=>[p[0]+u[0]*v,p[1]+u[1]*v],a=holeIn(name,spot(t-wide/2)),b=holeIn(name,spot(t+wide/2)),[lo,hi]=a<b?[a,b]:[b,a]
   if(wide<.5||![-.5,-.25,0,.25,.5].every(e=>free(spot(t+wide*e),k)))continue
   for(let [,m0,m1,y1,y2] of skins)if(m1>lo&&m0<hi&&y2>l+.1&&y1<h-.1){if(m0>lo&&m1>hi)hi=m0;else if(m1<hi&&m0<lo)lo=m1;else if(m0-lo>hi-m1)hi=m0;else lo=m1} // up to a shutter or a screen beside it
   if(hi-lo<Math.min(.5,wide*.4))continue
   holes.push({s:[lo,hi],y:[y0+l,y0+h],is:'pane',nx:Math.max(1,Math.round((hi-lo)/1.15)),ny:wide<1.6&&h-l>2?2:1,frame:w.dark?DARK:PALE,bar:.03,share:.3,deep:.2,sill:look[2]>.4})}}
 // where the drive is higher than the floor it runs on up to the garage door, in place of the lawn that lies under the house
 for(let [,m,wide] of doors){let c=v=>name[0]==='o'?[v,p[1]]:[p[0],v],N=Math.ceil(wide);for(let i=0;i<N;i++){let q=[i,i+1].map(k=>c(m-wide/2+wide*k/N)),r=q.map(v=>[v[0]-n[0]*.32,v[1]-n[1]*.32]),up=v=>P(...v,Math.max(y0,K.level(...v))+.035)
  face('trim',[up(q[0]),up(q[1]),up(r[1]),up(r[0])],[0,1,0],0x8a857e,8,[[0,5],[1,5],[1,5.3],[0,5.3]])}}
 wall(A,B,y0,y0+w.h,{col:paint,type:w.stone?25:w.brick?20:8,holes})}
// how high the column under a balcony stands: on the balcony, the roof or the floor below it
function stands(w,all,name,d,o,y){
 let low=0,e=.05
 for(let v of all)if(!v.post&&d>v.r[0]-e&&d<v.r[1]+e&&o>v.r[2]-e&&o<v.r[3]+e&&(v.y||0)+v.h<y-1)low=Math.max(low,(v.y||0)+v.h)
 for(let v of all)for(let [s,m0,m1,h,out] of v.decks||[])if(s===name&&h<y-1){let edge=v.r[name==='o+'?3:2],t=name==='o+'?o-edge:edge-o;if(d>m0-e&&d<m1+e&&t>0&&t<out+e)low=Math.max(low,h+(v.y||0))}
 return low}
function balcony(w,all,name,spot,y0,[,m0,m1,y,out,kind,col=w.wall??PALE,t=kind?.22:.3]){
 let turn=name==='o+'||name==='d-',[a,b]=turn?[m0,m1]:[m1,m0],front=[spot(a,0),spot(a,out),spot(b,out),spot(b,0)]
 deck(front,[],y0+y,{t,col,floor:kind?0xcbbfab:0xaaa79f,rail:kind==='glass'?{type:14,col:0xffffff,h:1.02,posts:1.6}:kind==='bars'?{type:17,h:1}:kind==='solid'?{solid:.14,h:.95}:undefined})
 if(kind==='glass'){let [p,q]=[spot(a,out-.06),spot(b,out-.06)];if(name[0]==='o')box((p[0]+q[0])/2,p[1],y0+y+1.02,.045,Math.abs(m1-m0),.06,0xa9adae,{type:13})}
 if(w.posts&&name[0]==='o'){let [n,s=.3,c=col]=w.posts;for(let i=0;i<n;i++){let [d,o]=spot(m0+s/2+.02+(m1-m0-s-.04)*i/(n-1),out-s/2-.02),l=stands(w,all,name,d,o,(w.y||0)+y)-(w.y||0);box(d,o,y0+l,y-t-l,s,s,c,{kind:'shell',bottom:false})}}}
// plants in a trough along the edge of a roof at height y of the map. shape() adds the ground under them, so it is taken off here
function green(d0,d1,o,y,h=.55,wide=.7){
 box((d0+d1)/2,o,y,.3,d1-d0,wide,0xd8d3c8);let n=Math.max(2,Math.round((d1-d0)/.7))
 for(let i=0;i<n;i++){let d=d0+(d1-d0)*(i+.5)/n,[x,z]=K.at(d,o),k=hash(x,z);shape(shrub,new T.Color([0xb8d674,0x9cc070,0xa6c668][i%3]).multiplyScalar(1.3),x,y+.25+h*.4-gnd(x,z),z,1.05*(.85+.3*k),h*(.9+.5*k),wide*1.35,0,k*6)}}
// a roof bent like a bow, its ends at y and its middle `rise` higher
function vault(d0,d1,o0,o1,y,rise,col,{t=.22,n=12,under,wall:fill}={}){
 let C=Array.from({length:n+1},(_,i)=>{let k=i/n;return [d0+(d1-d0)*k,y+rise*4*k*(1-k)]})
 for(let i=0;i<n;i++){let [a,h]=C[i],[b,g]=C[i+1],s=(g-h)/(b-a)
  face('shell',[P(a,o0,h+t),P(b,o0,g+t),P(b,o1,g+t),P(a,o1,h+t)],facing(-s,0,1),col,10);face('shell',[P(a,o0,h),P(b,o0,g),P(b,o1,g),P(a,o1,h)],facing(s,0,-1),col,13)
  if(under!==undefined)face('shell',[P(a,under,y),P(b,under,y),P(b,under,g),P(a,under,h)],facing(0,1),fill,8)
  for(let [o,m] of [[o0,-1],[o1,1]])face('shell',[P(a,o,h),P(b,o,g),P(b,o,g+t),P(a,o,h+t)],facing(0,m),col,13)}
 for(let [[d,h],m] of [[C[0],-1],[C[n],1]])face('shell',[P(d,o0,h),P(d,o1,h),P(d,o1,h+t),P(d,o0,h+t)],facing(m,0),col,13)}
return {...V,fine:{side,balcony},green,vault}}
}
