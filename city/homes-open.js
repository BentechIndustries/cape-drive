'use strict'
// Puts right what tools/homes.py laid out wrong, when the plots of a square load: walls through a park, a school's cricket
// field or a hotel's garden, and walls that go along the garden on a street corner and come back. A block is found by its
// street and where it starts; its lines are in the block's own metres [along, across, kind, look].
{
const line=(b,d,o)=>b.lines.find(l=>l[0][0]===d&&l[0][1]===o)
const wire=l=>{for(let q of l||[])if(q[3])q[3]={...q[3],zap:1}}
const FIX=[
 // the plots on both corners of Newlands Avenue end at its own walls
 ['Kildare Road',6354.1,6251.8,b=>CITY.newlandsRoad.meet(b)],
 // the trees between Alster Avenue and the garage beside Paradise Park belong to the park: only the garden with the pool is closed off
 ['Alster Avenue',6311.9,7015.9,b=>{let garden=b.lines.find(l=>l[0][1]===6.3&&l[0][2]==='fence'),k=garden?.[0][3]
  b.lines=b.lines.filter(l=>l[0][1]<0||l[0][0]===6.65&&l[1][1]===27.04);if(k)b.lines.push([...garden.slice(0,3),[24.6,6.3,'fence',k],[24.6,26.6]])
  b.houses=b.houses.filter(h=>!(h.O[0]===b.O[0]&&h.wings[0].r[2]>0));b.paved=b.paved.filter(p=>p[2]<0||p[1]<24);b.pools=[]
  b.beds=b.beds.filter(r=>r[2]<0||r[1]<24).concat(b.beds.filter(r=>r[2]>0&&r[1]>24).map(r=>[r[0],23.6,...r.slice(2)]))}],
 // the gardens on both sides of the school's sports field end at its fence, or at the lane beside it
 ['Lady Anne Avenue',6480.7,6649.7,b=>{let l=line(b,31.29,-37.24);if(!l)return;l[1]=[53.33,-37.2];b.lines=b.lines.filter(l=>l[0][0]!==107.11)
  for(let l of b.lines)if(l[0][0]===31.29)for(let q of l)if(q[3])q[3]={...q[3],zap:0}}],
 ['Lady Anne Avenue',6562.4,6718.9,b=>{let l=line(b,0,-32.38),f=line(b,0,-6.3);if(!l||f?.length!==6)return;let look=l[0].slice(2)
  l.splice(0,1,[41.7,-27,...look],[41.7,-32.38,...look]);b.lines.push([[35.8,-15.6,...look],[36,-6.3,...f[2].slice(2)],...f.splice(3)])
  f[2].length=2;for(let q of f)if(q[3])q[3]={...q[3],zap:0}}],
 // trees and a drive in front of the hotel, no garden wall
 ['Melba Road',6901.5,6931.9,b=>{b.lines=b.lines.filter(l=>l[0][0]!==3.55&&!(l[0][1]===-40.44&&l[0][0]<40)&&l[0][1]!==-5.55&&l[0][0]!==74.93&&!(l[0][0]===76.7&&l[0][1]===-5.4))}],
 // beside the bend of the road, not in it
 ['Wodin Road',7150.2,6949.1,b=>{let l=line(b,82.91,5.4),m=line(b,72.95,35.27);if(l&&m){l.splice(1,9,[82.91,24,...l[0].slice(2)],[79.9,35.2]);m[1]=[79.9,35.2]}}],
 // off the pavement at the crossing
 ['Kildare Road',6810.2,6664.9,b=>{for(let l of b.lines)for(let q of l)if(q[0]===37.25&&q[1]===4.9)q[0]=33}],
 // back to where the wall between the next two gardens begins
 ['Evergreen Avenue',6444.1,6859.2,b=>{for(let l of b.lines)if(l.length===3&&l[1][1]===-37.74)l.splice(1,1)}],
 // gardens on a corner with an electric fence in front and behind: along the other street as well
 ['Thibault Avenue',6443.5,6858.7,b=>{wire(line(b,96.1,-8.9));wire(line(b,54.3,-35.15))}],
 ['Avenue Grande',6431.3,6708,b=>wire(line(b,101.31,8.9))],
 // round the corner without a hole
 ['Wodin Road',7093.7,6876.9,b=>{let l=b.lines.find(l=>l.length===3&&l[1][0]===97.09);if(l)l[2]=[98.94,14.3]}],
]
// A line along the front that starts beyond the garden on the corner, goes to the corner at a slant and comes back along the
// kerb. It goes, up to where the block's own plots start, because the garden on the corner has walls of its own on both
// sides. On these corners they come from the block of the next street, and the wall between the two reaches this far:
// [x, z] of the corner and how far from the middle of the road.
const CORNERS=[[6521.7,6915.6,-6.87],[6445.2,6848.9,-6.07],[6504.3,6778.8,-5.91]]
const turned=l=>l.map((q,i)=>{let a=l.at(-1-i),b=l.at(-2-i)||[];return [a[0],a[1],...b.slice(2)]}) // what a point carries belongs to the piece after it
function unfold(l,own,cut){
 if(l.length<3)return l
 let s=Math.sign(l[1][0]-l[0][0]),far=l[0][0],k=1;while(k<l.length-1&&(l[k+1][0]-l[k][0])*s>0)k++
 if(k>l.length-2||Math.abs(l[k][0]-far)<10||(l[k+1][0]-l[k][0])*s>=0||Math.abs(l[k][1]-l[0][1])>4)return l
 let m=l.findIndex((q,i)=>i>k&&(far-q[0])*s>.01);if(m<0)return l
 let p=l[m-1],q=l[m],look=p[2]==='gate'?l[0].slice(2):p.slice(2)
 cut(l[k][0],far,l[0][1])
 return [[far,own(l[k])??l[0][1],...look],[far,p[1]+(q[1]-p[1])*(far-p[0])/(q[0]-p[0]),...look],...l.slice(m)]}
// An electric fence goes all the way round. Where a piece of one went, the rest of that round goes as well, up to where
// another one joins it.
const live=q=>q[2]==='house'||q[3]?.zap,off=(p,a,b)=>{let u=b[0]-a[0],w=b[1]-a[1],t=clamp(((p[0]-a[0])*u+(p[1]-a[1])*w)/(u*u+w*w||1),0,1);return hypot(a[0]+u*t-p[0],a[1]+w*t-p[1])}
function unplug(b,lost){
 for(let p;p=lost.pop();){let all=b.lines.flatMap(l=>l.slice(1).map((q,i)=>[l,i]).filter(([l,i])=>live(l[i])))
  for(let [l,i] of all)for(let [end,other] of [[l[i],l[i+1]],[l[i+1],l[i]]]){
   if(hypot(end[0]-p[0],end[1]-p[1])>1.2||all.some(([m,j])=>(m!==l||j!==i)&&live(m[j])&&off(end,m[j],m[j+1])<.35))continue
   if(l[i][2]==='house')l[i][2]='open';else l[i][3]={...l[i][3],zap:0};lost.push(other);break}}
 b.lines=b.lines.filter(l=>l.some((q,i)=>i<l.length-1&&q[2]!=='open')||l[0][2]!=='open')}
CITY.local=CITY.local||[];CITY.local.unshift((area,i,j,data)=>{for(let b of data.homes||[]){
 if(b.open)continue
 let own=([d,o])=>CORNERS.find(([x,z])=>hypot(b.O[0]+d*b.U[0]-o*b.U[1]-x,b.O[1]+d*b.U[1]+o*b.U[0]-z)<.3)?.[2]
 b.open=1;let was=b.lines.map(l=>JSON.stringify(l)),wires=l=>l.filter((q,i)=>live(q)||i&&live(l[i-1]))
 for(let [street,x,z,fix] of FIX)if(b.street===street&&hypot(b.O[0]-x,b.O[1]-z)<.1)fix(b)
 // the drive to a gate that went goes too, and the plants along the wall
 let cut=(corner,far,o)=>{let lo=Math.min(corner,far),hi=Math.max(corner,far),there=r=>r[1]>lo&&r[0]<hi&&(o<0?r[2]<0:r[3]>0)
  b.paved=b.paved.filter(p=>!(there(p)&&p[0]>lo&&p[1]<hi))
  b.beds=b.beds.flatMap(r=>!there(r)||Math.abs(r[2]+r[3])>18?[r]:corner<far?r[1]-far>1?[[far+.4,...r.slice(1)]]:[]:far-r[0]>1?[[r[0],far-.4,...r.slice(2)]]:[])}
 b.lines=b.lines.map(l=>turned(unfold(turned(unfold(l,own,cut)),own,cut)))
 let now=b.lines.map(l=>JSON.stringify(l)),kept=b.lines.filter((l,i)=>!was.includes(now[i])).flatMap(wires)
 let lost=was.filter(s=>!now.includes(s)).flatMap(s=>wires(JSON.parse(s))).filter(p=>!kept.some(q=>hypot(q[0]-p[0],q[1]-p[1])<.05));if(lost.length)unplug(b,lost)}})
}
