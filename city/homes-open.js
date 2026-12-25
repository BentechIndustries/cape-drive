'use strict'
// Plots that tools/homes.py laid out over ground that is open to everybody: their walls stood in the middle of a park, a
// school's cricket field and a hotel's garden. Found by where the block starts, in the block's own metres [along, across].
{
const FIX=[
 // the trees between Alster Avenue and the garage beside Paradise Park belong to the park: only the garden with the pool is closed off
 [6311.9,7015.9,b=>{let garden=b.lines.find(l=>l[0][1]===6.3&&l[0][2]==='fence'),k=garden?.[0][3]
  b.lines=b.lines.filter(l=>l[0][1]<0||l[0][0]===6.65&&l[1][1]===27.04);if(k)b.lines.push([...garden.slice(0,3),[24.6,6.3,'fence',k],[24.6,26.6]])
  b.houses=b.houses.filter(h=>!(h.O[0]===b.O[0]&&h.wings[0].r[2]>0));b.paved=b.paved.filter(p=>p[2]<0||p[1]<24);b.pools=[]
  b.beds=b.beds.filter(r=>r[2]<0||r[1]<24).concat(b.beds.filter(r=>r[2]>0&&r[1]>24).map(r=>[r[0],23.6,...r.slice(2)]))}],
]
const OPEN=[[6586,6690],[6600,6708],[6849,6918],[6862,6943]] // a wall within a metre and a half of one of these goes
const near=(p,a,b)=>{let u=b[0]-a[0],w=b[1]-a[1],t=clamp(((p[0]-a[0])*u+(p[1]-a[1])*w)/(u*u+w*w||1),0,1);return hypot(a[0]+u*t-p[0],a[1]+w*t-p[1])<1.5}
CITY.local=CITY.local||[];CITY.local.unshift((area,i,j,data)=>{for(let b of data.homes||[]){
 if(b.open)continue
 b.open=1;for(let [x,z,fix] of FIX)if(b.O[0]===x&&b.O[1]===z)fix(b)
 let at=([d,o])=>[b.O[0]+d*b.U[0]-o*b.U[1],b.O[1]+d*b.U[1]+o*b.U[0]]
 b.lines=b.lines.filter(l=>!OPEN.some(p=>l.some((q,n)=>n&&near(p,at(l[n-1]),at(q)))))}})
}
