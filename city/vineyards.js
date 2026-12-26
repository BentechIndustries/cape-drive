'use strict'
// Plants the vineyards of Constantia: long rows of vines on wires between posts, over the blocks in
// city/vineyards-data.js. They are drawn near the player only and give way to whoever drives through them. How far apart the
// rows are and how high the vines stand was judged by eye off Street View and aerial pictures.
{
const {sin,cos,min,max,hypot,round,ceil,floor}=Math,ROW=2.4,ROWS=16,CELL=ROW*ROWS,PIECE=CITY.small?12.8:7.68,STEP=CITY.small?2:1
const GREENS=[0x7d9742,0x718c3c,0x88a04c,0x688235].map(c=>C3(c)),POST=C3(0x9a8f7c)
const BLOCKS=CITY.vineyards.map(([t,flat])=>{ // s runs along the rows and o across them
 let u=cos(t),v=sin(t),q=[];for(let i=0;i<flat.length;i+=2){let x=flat[i]/2,z=flat[i+1]/2;q.push([x*u+z*v,z*u-x*v])}
 let S=q.map(e=>e[0]),O=q.map(e=>e[1]);return {u,v,q,s0:min(...S),s1:max(...S),o0:min(...O),o1:max(...O)}})
const place=(b,s,o)=>[s*b.u-o*b.v,s*b.v+o*b.u]
// from where to where the row at o lies inside the block
const spans=(b,o)=>{let at=[],{q}=b;for(let i=0,j=q.length-1;i<q.length;j=i++){let [s,a]=q[i],[t,c]=q[j];if((a>o)!==(c>o))at.push(s+(t-s)*(o-a)/(c-a))}at.sort((a,b)=>a-b);let out=[];for(let i=1;i<at.length;i+=2)out.push([at[i-1],at[i]]);return out}
const open=(x,z)=>roadAt(x,z)[0]>2.4&&!houseAt(x,z)
function row(b,s0,o){
 for(let [a,e] of spans(b,o)){
  let from=max(a+1,s0),to=min(e-1,s0+CELL);if(to-from<1.5)continue
  let n=max(1,round((to-from)/PIECE)),P=Array.from({length:n+1},(_,i)=>{let [x,z]=place(b,from+(to-from)*i/n,o);return [x,z,gnd(x,z),open(x,z)]}),L=(to-from)/n
  for(let i=0;i<n;i++){let p=P[i],q=P[i+1];if(!p[3]||!q[3])continue
   let k=hash(p[0],q[1]),col=GREENS[floor(k*4)],s=store('trim',p[0],p[1]),h=1.42+.16*hash(q[0],p[1]),at=(e,w,y)=>[e[0]-b.v*w,e[2]+y,e[1]+b.u*w],kind=[18,k,0,0],uv=[[k*9,0,L,1],[k*9+L,0,L,1],[k*9+L,1,L,1],[k*9,1,L,1]]
   // a side that leans out a little, so that there is shade under the leaves
   quad(s,[at(p,.12,.32),at(q,.12,.32),at(q,.27,h),at(p,.27,h)].reverse(),[-b.v,.08,b.u],col,[...uv].reverse(),NOWIN,kind)
   quad(s,[at(p,-.12,.32),at(q,-.12,.32),at(q,-.27,h),at(p,-.27,h)],[b.v,.08,-b.u],col,uv,NOWIN,kind)
   quad(s,[at(p,-.27,h),at(q,-.27,h),at(q,.27,h),at(p,.27,h)],[0,1,0],col,uv,NOWIN,kind)}
  // a post now and then, which stands out above the leaves
  for(let i=1;i<n;i+=2)if(P[i][3])block(store('trim',P[i][0],P[i][1]),P[i][0],P[i][1],P[i][2]-.3,2.1,.07,.07,b.v,-b.u,POST,13,.3,false)
  for(let [i,s] of [[0,a+1],[n,e-1]])if(P[i][3]&&s>=s0&&s<=s0+CELL)block(store('trim',P[i][0],P[i][1]),P[i][0],P[i][1],P[i][2]-.3,2,.09,.09,b.v,-b.u,POST,13,.3,false)}}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='constantia')return
 for(let b of BLOCKS)for(let o=b.o0;o<b.o1;o+=CELL)for(let s=b.s0;s<b.s1;s+=CELL){
  let [x,z]=place(b,s+CELL/2,o+CELL/2);if(floor(x/500)!==i||floor(z/500)!==j)continue
  if(![.1,.5,.9].some(t=>spans(b,o+CELL*t).some(([a,e])=>a<s+CELL&&e>s)))continue
  for(let part=0;part<ROWS;part+=8)(data.local??=[]).push([x,z,CELL*.72,()=>{for(let k=part;k<part+8;k+=STEP)row(b,s,o+(k+.5)*ROW)}])}})
}
