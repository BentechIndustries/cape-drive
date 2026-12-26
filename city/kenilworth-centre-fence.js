'use strict'
// The dark mesh fence round Kenilworth Centre, with its gates, for city/site-fences.js to draw. It runs along Doncaster Road and
// Loch Road between the plane trees and the parking, round the east corner, and in front of the deck along Chichester Road.
// Along Garfield Road the wall of the ramp closes the site. The place itself is in city/kenilworth-centre.js.
{
const {hypot,cos,sin,PI}=Math
// a line `d` metres to the left of a street, from its middle
const beside=(p,d)=>{let n=p.slice(1).map((q,i)=>{let l=hypot(q[0]-p[i][0],q[1]-p[i][1]);return [(q[1]-p[i][1])/l,-(q[0]-p[i][0])/l]})
 return p.map((q,i)=>{let a=n[Math.max(0,i-1)],b=n[Math.min(n.length-1,i)],k=1+a[0]*b[0]+a[1]*b[1];return [q[0]+(a[0]+b[0])/k*d,q[1]+(a[1]+b[1])/k*d]})}
const arc=[];for(let a=-65;a<=35;a+=12.5)arc.push([9377.7+44*cos(a*PI/180),8064.2+44*sin(a*PI/180)])
const DONCASTER=beside([[9207.5,8292.3],[9241.6,8262.6],[9322.7,8192.2],[9389.5,8132.1],[9422.4,8101.8],[9433,8089.7]],11).reverse()
const LOCH=beside([[9057,7994.3],[9084,8054],[9099.5,8088.6],[9111.1,8117.8],[9116.4,8130],[9124.7,8149.2],[9140.5,8182.3],[9160.1,8227.3],[9191.9,8297.2]],9.5)
const dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
// cut a line open at a gate: the point of the line nearest to a spot, half the width to each side
function split(line,gates){
 let at=[0];line.forEach((p,i)=>i&&at.push(at[i-1]+dist(p,line[i-1])));let L=at.at(-1)
 let spot=s=>{let i=1;while(i<line.length-1&&at[i]<s)i++;let t=(s-at[i-1])/(at[i]-at[i-1]);return line[i-1].map((v,k)=>v+(line[i][k]-v)*t)}
 let cuts=gates.map(([x,z,w])=>{let best=[1e9,0];for(let s=0;s<=L;s+=.25){let d=dist(spot(s),[x,z]);if(d<best[0])best=[d,s]}return [best[1]-w/2,best[1]+w/2]}).sort((a,b)=>a[0]-b[0])
 let piece=(a,b)=>[spot(a),...line.filter((_,i)=>at[i]>a+.3&&at[i]<b-.3),spot(b)].map(p=>p.map(v=>Math.round(v*100)/100)),lines=[],from=0
 for(let [a,b] of cuts){lines.push(piece(from,a));from=b}lines.push(piece(from,L))
 return [lines,cuts.map(([a,b])=>{let p=spot(a),q=spot(b),l=dist(p,q);return [...p,...q,(q[1]-p[1])/l,-(q[0]-p[0])/l]})]}
const EAST=[[9321.7,7985.6],[9340.6,7995.9],[9393.6,8024.2],...arc.slice(1),...DONCASTER.slice(1,-1),[9209,8276.6],[9196,8276.6],...LOCH.slice(1,-1).reverse(),[9083.9,8030.6],[9088.4,8031.9]]
const NORTH=[[9208.6,7923.7],[9209.7,7921.9],[9278.7,7959.1],[9278.9,7961.7]]
const [a,ga]=split(EAST,[[9366,8008,4],[9325.5,8175,9],[9279.5,8217.5,7],[9169,8229,8],[9149,8179,6]]),[b,gb]=split(NORTH,[[9246,7941,3]])
const inward=(g,x,z)=>g.map(([p,q,u,v,n,m])=>((p+u)/2-x)*n+((q+v)/2-z)*m>0?[p,q,u,v,-n,-m]:[p,q,u,v,n,m])
CITY.sites.push(['blackmesh','Kenilworth Centre',[...a,...b],[...inward(ga,9260,8080),...inward(gb,9260,8080)],
 [[9208,7922],[9279,7960],[9322,7984],[9394,8024],[9421,8056],[9421,8074],[9413,8091],[9370,8135],[9310,8188],[9209,8276],[9196,8276],[9165,8215],[9132,8143],[9108,8090],[9084,8031],[9104,8012],[9159,7963]],[]])
}
