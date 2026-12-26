'use strict' // keeps the names of the functions below out of the game's own
// Where Woolsack Drive passes under the M3 and reaches the University of Cape Town: the crossing with Cross Campus Road and the
// slip road from the M3, and the fork of North Entrance Road. The map has every half of a road there as a line of its own, so the
// brick islands between them, the painted one on North Entrance Road, the wide mouths and the lines of the lanes were missing.
// Places are [x, z] in metres, read by eye off aerial pictures, which were only looked at. The ground under it, with the banks of
// the M3, is in city/uct-junction-ground.js. Loaded before index.html sorts the streets, because roadAt() asks CITY.tar.
{
const {hypot,atan2,sin,cos,min,max,abs,ceil}=Math,ROAD=0,PAVEMENT=1,BRICK=2,GRASS=8,WHITE=0,YELLOW=1
const inside=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
// the outline of a strip so wide along a line, with round ends
const strip=(l,wide)=>{
 let side=e=>l.map((q,i)=>{let a=l[max(0,i-1)],b=l[min(l.length-1,i+1)],n=hypot(b[0]-a[0],b[1]-a[1]);return [q[0]-(b[1]-a[1])/n*e*wide/2,q[1]+(b[0]-a[0])/n*e*wide/2]}),tip=(q,p)=>{let n=hypot(q[0]-p[0],q[1]-p[1]);return [q[0]+(q[0]-p[0])/n*wide*.4,q[1]+(q[1]-p[1])/n*wide*.4]}
 return [...side(1),tip(l.at(-1),l.at(-2)),...side(-1).reverse(),tip(l[0],l[1])]}

// ---------------------------------------------------------------- the ground
// No pavement runs beside the M3, its slip roads or the roads at this crossing: grass begins at the kerb
const VERGE=[[7302,4085],[7330,4085],[7352,4140],[7385,4135],[7428,4062],[7462,4072],[7452,4140],[7456,4210],[7440,4262],[7470,4295],[7470,4322],[7436,4318],[7404,4304],[7390,4334],[7376,4334],[7380,4290],[7364,4276],[7318,4364],[7296,4364],[7336,4262],[7305,4205]]
// the kerb where the mouths of the roads are wider and rounder than in the map, and then back over its tar
const MOUTHS=[ // [the new kerb, the way back]
 [[[7442.3,4216],[7440.6,4226],[7436.3,4237],[7430.6,4247.5],[7425,4257],[7421.6,4264.5],[7420.8,4269],[7421.6,4274],[7424.4,4278]],[[7425,4280.5],[7411,4274],[7413,4268],[7434,4232],[7439,4216]]],
 [[[7400.4,4297.6],[7402,4295.7],[7404.6,4294.4],[7409,4293.7],[7414.5,4294.7],[7419,4297.1],[7423.6,4299.1]],[[7424.4,4297.6],[7405,4287],[7398,4297]]],
 [[[7383.4,4275.4],[7387,4277.7],[7389.2,4280.4],[7390.2,4283.6],[7389.2,4287]],[[7392,4285],[7392,4279.5],[7384.6,4274.4]]]]
const ISLES=[strip([[7377.4,4261.4],[7384.5,4265.6],[7391.4,4269.4]],1.3),strip([[7415,4280.9],[7424,4286.3],[7432,4291.4]],1.4),
 [[7396,4261.3],[7399.8,4260],[7403.2,4258.3],[7401.9,4261.6],[7400,4265]],strip([[7325.8,4173],[7327.4,4170.1],[7330.6,4166.7],[7335,4163.7],[7340,4161.7],[7346,4160.8],[7353.5,4161.1]],1.1)]
// where the islands between two roads of the map are brick and too narrow for grass
const PAVED=[[[7403,4270],[7403,4262],[7430,4208],[7440,4208],[7434,4228],[7411,4272]],[[7387,4304],[7395,4280],[7403,4284],[7393,4305]]]
const TAR=MOUTHS.map(([kerb,back])=>[...kerb,...back]),PIECES=[...ISLES,...TAR],BOX=[7300,4060,7475,4365]
const segments=p=>p.slice(1).map((q,i)=>[...p[i],...q]),off=(x,z,[a,b,u,v])=>{let dx=u-a,dz=v-b,t=max(0,min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));return hypot(a+t*dx-x,b+t*dz-z)}
const RIMS=ISLES.map(p=>segments([...p,p[0]])),NEW=MOUTHS.map(([kerb])=>segments(kerb)),gap=(x,z,rim)=>min(...rim.map(s=>off(x,z,s)))
// how far the edge of the tar is, below 0 on it: the wider mouths are road, and the islands are not
const before=CITY.tar
CITY.tar=(x,z,d)=>{
 if(before)d=before(x,z,d);if(x<BOX[0]||z<BOX[1]||x>BOX[2]||z>BOX[3])return d
 TAR.forEach((p,i)=>{if(inside(x,z,p))d=min(d,-gap(x,z,NEW[i]));else if(d>0)d=min(d,max(.01,gap(x,z,NEW[i])))})
 ISLES.forEach((p,i)=>{let near=gap(x,z,RIMS[i]);d=inside(x,z,p)?near:d<0?max(d,-near):d})
 return d}

// ---------------------------------------------------------------- the paint
const MARKS=[],line=(l,c=WHITE,w=.11)=>{for(let i=1;i<l.length;i++){let [a,b]=l[i-1],[u,v]=l[i];MARKS.push([(a+u)/2,(b+v)/2,atan2(u-a,v-b),hypot(u-a,v-b),w,c,1])}} // the 1 says that it was drawn by hand, see city/lanes.js
const dashes=(p,q,on=1.6,gap=2.9)=>{let l=hypot(q[0]-p[0],q[1]-p[1]),at=d=>[p[0]+(q[0]-p[0])*d/l,p[1]+(q[1]-p[1])*d/l];for(let d=0;d+on<=l;d+=on+gap)line([at(d),at(d+on)])}
// North Entrance Road: the way up to the university, the yellow island that grows out of the middle line, and the way down in two lanes
{let left=z=>7315.1+(z-4117)*.0457,right=z=>7315.1+(z-4117)*.1022
line([[7310.4,4093],[7312.4,4100],[7313.9,4108],[7315.1,4117]]);line([[left(4117),4117],[left(4163.2),4163.2],[right(4163.2),4163.2],[right(4117),4117]],YELLOW,.14)
for(let z=4124;z<4161;z+=2.9)line([[left(z),z],[right(z+1),z+1]],YELLOW,.14)}
dashes([7315.3,4099],[7318.4,4123]);line([[7318.7,4126],[7319,4134],[7320.2,4140],[7321.6,4144.2],[7323.3,4147.4]])
{let at=(k,x,y)=>[7313.1+k*.95+x*.6,4162.6-y*2.2];for(let [k,...l] of [[0,[0,1],[0,.15],[.25,0],[.75,0],[1,.15],[1,1]],[1,[1,.85],[.75,1],[.25,1],[0,.85],[0,.15],[.25,0],[.75,0],[1,.15]],[2,[0,1],[1,1]],[2,[.5,1],[.5,0]]])line(l.map(q=>at(k,...q)),WHITE,.13)} // UCT, for those who drive up
// Woolsack Drive from the bridge to the lights, and from Main Road
dashes([7371,4250.6],[7389,4259]);line([[7389.6,4259.6],[7393,4260.4],[7395.4,4260.5]]);dashes([7371.4,4255.6],[7384,4261.4]);line([[7385,4261.9],[7392.6,4266]]);line([[7395.3,4263.1],[7391.9,4268.6]],WHITE,.3)
dashes([7372,4263.6],[7386,4271.4])
line([[7418.1,4283.9],[7411.6,4293.7]],WHITE,.3);line([[7416.2,4287],[7431,4296]]);line([[7414.3,4289.8],[7429.2,4299]]);dashes([7432.6,4297],[7446,4305]);dashes([7430.8,4300],[7444,4307.6]);line([[7432.8,4292],[7440,4296.6],[7445.4,4300]])
// Cross Campus Road, and the slip road from the M3 in three lanes
line([[7390.7,4284.6],[7396,4287.6]],WHITE,.3);line([[7393.3,4286.3],[7390.9,4291.4]]);dashes([7390.3,4292.8],[7386,4302.4])
line([[7409.8,4262.7],[7415.4,4265.9],[7420.6,4267]],WHITE,.3);line([[7412.9,4264.2],[7422.6,4247]]);line([[7417.4,4265.8],[7426,4249]]);dashes([7423.2,4245.6],[7431.5,4231]);dashes([7426.6,4247.6],[7434.6,4232])
// arrows as in city/arrows.js: 1 left, 2 straight on, 4 right or their sum
const EASTWARD=1.06,WESTWARD=-2.12,NORTHWARD=2.66,SOUTHWARD=-.51
const ARROWS=[[7317.7,4104,.24,1,0],[7320,4124,.2,1,0],[7392.6,4257.6,1.45,1,1],[7390.4,4262.5,EASTWARD,2,1],[7388.4,4265,EASTWARD,4,1],[7375.4,4254.4,EASTWARD,3,0],[7373.6,4258,EASTWARD,2,0],
 [7420.6,4287.4,WESTWARD,4,1],[7418.8,4290.6,WESTWARD,2,1],[7417,4293.4,WESTWARD,3,1],[7390.5,4288.8,NORTHWARD,3,1],[7393.1,4290.8,NORTHWARD,4,1],[7413.4,4259.7,SOUTHWARD,4,1],[7417,4261.4,SOUTHWARD,6,1],[7420.6,4262.8,SOUTHWARD,1,1]]
const PAINTED=[[7306,4088],[7324.2,4088],[7324.2,4166],[7311,4166]],CROSSING=[[7364,4248],[7400,4248],[7424,4222],[7446,4222],[7434,4268],[7447.5,4292],[7445.5,4311],[7404,4302],[7393,4306],[7382,4303],[7388,4279],[7362,4263]] // where the map's own paint gives way
// The stop line is where the yellow island ends, 26 m before the two halves of the road meet (city/stops.js)
;(CITY.laterStops??=[]).push([7320.8,4188.9,0,25.8])

// ---------------------------------------------------------------- into the table of the square
const size=p=>p.reduce((n,[x,z],i)=>{let [u,v]=p[(i+1)%p.length];return n+x*v-u*z},0)/2
const cuts=p=>T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]).map(t=>t.map(i=>p[i]))
// the parts of a kerb that lie outside the new tar and the islands. It keeps the paint it has
function outside(path){
 let out=[],now=null,flag=path[0][2]
 for(let i=1;i<path.length;i++){let p=path[i-1],q=path[i],n=ceil(hypot(q[0]-p[0],q[1]-p[1])/.25)||1,hit=k=>PIECES.some(r=>inside(p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n,r))
  for(let k=0;k<=n;k++){if(hit(k)){if(now?.length>1)out.push(now);now=null;continue}
   let c=[p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n];if(!now)now=[c];else if(k===n||hit(k+1))now.push(c)}}
 if(now?.length>1)out.push(now);if(flag)for(let l of out)l[0][2]=flag;return out}
const HEADS=[[7335.2,4157],[7422.9,4138.7],[7375.4,4181.8],[7390.1,4302],[7400.7,4263.8]] // a corner of each island of the map whose kerb is black and white
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i!==14||j!==8||data.uctJunction)return;data.uctJunction=true
 let [v,index]=data.ground[PAVEMENT],keep=[],brick=[[...data.ground[BRICK][0]],[...data.ground[BRICK][1]]],grass=[[...data.ground[GRASS][0]],[...data.ground[GRASS][1]]]
 for(let k=0;k<index.length;k+=3){let t=[0,1,2].map(e=>[v[2*index[k+e]]/10,v[2*index[k+e]+1]/10]);let mid=[(t[0][0]+t[1][0]+t[2][0])/3,(t[0][1]+t[1][1]+t[2][1])/3];if(!inside(...mid,VERGE)){keep.push(index[k],index[k+1],index[k+2]);continue}
  let to=PAVED.some(p=>inside(...mid,p))?brick:grass,n=to[0].length/2;for(let q of t)to[0].push(q[0]*10,q[1]*10);to[1].push(n,n+1,n+2)}
 data.ground[PAVEMENT]=[v,keep];data.ground[GRASS]=grass;data.ground[BRICK]=brick
 CITY.carve(data.ground,[7000,4000,7500,4500],[...TAR.flatMap(p=>cuts(p).map(t=>[ROAD,t])),...ISLES.flatMap(p=>cuts(p).map(t=>[BRICK,t]))])
 data.curbs=(data.curbs||[]).flatMap(c=>{if(HEADS.some(h=>c.some(q=>hypot(q[0]-h[0],q[1]-h[1])<3)))c=[[c[0][0],c[0][1],1],...c.slice(1)];return outside(c)})
 data.curbs.push(...MOUTHS.map(([kerb])=>kerb.map(q=>[...q])),...ISLES.map(p=>{let l=[...p,p[0]].map(q=>[...q]);l[0].push(1);return l}))
 let gone=([x,z])=>inside(x,z,PAINTED)||inside(x,z,CROSSING)
 data.marks=[...(data.marks||[]).filter(m=>!gone(m)),...MARKS];data.arrows=[...(data.arrows||[]).filter(m=>!gone(m)),...ARROWS.map(a=>[...a,[]])]
 // posts on the new tar step back behind the kerb
 for(let k of ['signs','signals','lamps'])for(let r of data[k]||[])for(let [n,p] of TAR.entries())if(inside(r[0],r[1],p)||gap(r[0],r[1],NEW[n])<.4){
  let [a,b,u,w]=NEW[n].reduce((m,s)=>off(r[0],r[1],s)<off(r[0],r[1],m)?s:m),l=hypot(u-a,w-b),t=max(0,min(1,((r[0]-a)*(u-a)+(r[1]-b)*(w-b))/l/l)),x=a+(u-a)*t,z=b+(w-b)*t,side=inside(x-(w-b)/l*.2,z+(u-a)/l*.2,p)?1:-1;r[0]=x+(w-b)/l*.8*side;r[1]=z-(u-a)/l*.8*side}
 if(data.trees)data.trees=data.trees.filter(t=>!PIECES.some((p,n)=>inside(t[0],t[1],p)))
})
}
