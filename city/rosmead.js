'use strict' // keeps the names of the functions below out of the game's own
// Rosmead Avenue between Kenilworth Road and Wetton Road: the row of old plane trees on its west side, the wide verges of
// grass, the sandy track and the white stones along the racecourse, and the roofs of the streets between the avenue and
// the railway, round both schools of Cedar House. Read by eye off aerial pictures and Street View (October 2026), of which
// nothing is in the game. Estimated: the height of the trees, and which house has which roof.
// WEST and EAST are the middles of the roadway next to each verge, 10 m wide, as in the map data.
{
const {frame,MAP,PLANE,lay,near,build,big,inside,middle,deliver}=CITY.placeKit()
const WEST=[[8645.1,8730],[8639.9,8849],[8634.4,8988.5],[8632.7,9056.9],[8631.5,9100],[8633.6,9130],[8631.6,9203.3],[8630.2,9270.2],[8629.1,9342.4],[8623.7,9411],[8621,9427.4],[8618.5,9486.9],[8615.3,9525.2],[8613.1,9589.2]]
const EAST=[[8651.5,8752],[8642.7,8988.7],[8640.1,9077.7],[8638.4,9106],[8634.6,9124],[8632.9,9158.9],[8631.6,9203.3],[8630.2,9270.2],[8629.1,9342.4],[8625.2,9405],[8626.6,9428.2],[8626.5,9487.2],[8625.8,9511.2]]
// streets that come out on the avenue, and the gates: where they lie, and how far to stay away from their middle
const SIDES={w:[[8757,13],[8847.4,11],[8914.5,11],[8987,11],[9113,20],[9203.3,9],[9270.2,10],[9337.2,10],[9411,11],[9590,14]],e:[[8752,24],[9066,17],[9116,5],[9167,5],[9211,5],[9347,8]]}
const at=(line,z,side,k)=>{let i=1;while(i<line.length-1&&line[i][1]<z)i++;let [a,b]=line[i-1],[c,d]=line[i],l=hypot(c-a,d-b),t=(z-b)/(d-b);return [a+(c-a)*t+side*k*(d-b)/l,z-side*k*(c-a)/l]} // k metres from the middle
const clear=(list,z,m=0)=>list.every(([s,r])=>Math.abs(z-s)>r+m),strip=(line,side,list,z0,z1,k0,k1,surface)=>{for(let z=z0;z<z1;z+=8)if(clear(list,z)&&clear(list,z+8))lay(MAP,surface,[at(line,z,side,k0),at(line,z+8,side,k0),at(line,z+8,side,k1),at(line,z,side,k1)])}
strip(WEST,-1,SIDES.w,8770,9576,5.4,11.2,7);strip(WEST,-1,SIDES.w,8770,9576,11.2,12.8,4)
strip(EAST,1,SIDES.e,8776,9480,5.4,10.2,7);strip(EAST,1,SIDES.e,8776,9480,7.6,9,27)
// the planes, about nine metres apart, their crowns touching
for(let z=8772,i=0;z<9576;z+=9.1,i++){if(!clear(SIDES.w,z,-2)||hash(i,7)<(z<9110?.14:.04))continue;let h=12.5+3*hash(i,1),w=10+2.4*hash(i,2),p=at(WEST,z+1.6*(hash(i,4)-.5),-1,9.3+.6*hash(i,5));big(...p,h,w,{...PLANE,low:.34,leaf:[0xb7c878,0xa3b868,0xcbd48a]})}
// small stones, painted white, that keep cars off the grass
for(let z=8782;z<9474;z+=24){let from=z;near(MAP,...at(EAST,z+12,1,6),15,()=>{for(let k=0;k<8;k++){let v=from+k*3;if(!clear(SIDES.e,v,1))continue;let [x,y]=at(EAST,v,1,5.9);box(0xe9e8e1,x,.14,y,.3,.42,.3,0,.4*hash(v,1));furniture.push([x,y,x,y,.16,false])}})}

// ---------------------------------------------------------------- the roofs round the schools: orange and brown tiles, grey slate, tin in green and red
const ROUND=[[8090,9110],[8240,9110],[8240,8770],[8622,8770],[8612,9585],[8120,9575]],WALLS=[0xf2f0ea,0xf2f0ea,0xeae4d6,0xe6dfcf,0xf2f0ea,0xd9d6cc],ROOFS=[[0xb5603f,0],[0xa85a3e,0],[0x9a5a44,0],[0x7f6a5c,0],[0x6d7074,1],[0x7d8388,1],[0x5f8a72,1],[0x8e5044,1],[0x8c8a84,1],[0xb0653f,0]]
// a house of the map as a box with a pitched roof, if its outline is close to a rectangle.
const house=(b,roof,iron)=>{
 let p=b[2],best;for(let i=0;i<p.length;i++){let q=p[(i+1)%p.length],a=Math.atan2(q[1]-p[i][1],q[0]-p[i][0]),c=Math.cos(a),n=Math.sin(a),d=p.map(([x,z])=>x*c+z*n),o=p.map(([x,z])=>z*c-x*n),r=[Math.min(...d),Math.max(...d),Math.min(...o),Math.max(...o)],m=(r[1]-r[0])*(r[3]-r[2]);if(hypot(q[0]-p[i][0],q[1]-p[i][1])>1&&(!best||m<best.m))best={m,a,c,n,r}}
 if(!best||best.m*.72>b[1])return false
 let {a,c,n,r}=best,d=(r[0]+r[1])/2,o=(r[2]+r[3])/2,x=d*c-o*n,z=d*n+o*c;if([x,z].some(v=>Math.abs(v-Math.round(v/500)*500)<3))return false
 let w=(r[1]-r[0])/2,l=(r[3]-r[2])/2,f=b[5]==='apartments'?2:hypot(x-8597,z-8825)<9?3:b[0]>1&&hypot(x-8542,z-8968)>9?2:1,K=frame(x,z,a*180/PI),k=hash(x,z);if(Math.min(w,l)<1.6)return false
 build(K,[{r:[-w,w,-l,l],h:.2+2.9*f,f,roof:Math.min(w,l)<2.4?'flat':k<.6?'hip':'gable',run:w>l?'d':'o',pitch:iron?.42:.58,tile:iron?12:undefined,col:roof,wall:b.wall,barge:k<.6?undefined:0xf2f0ea,win:[2.9,.44,.9,2.2],over:.4}]);return true}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='kenilworth'||i<16||i>17||j<17||j>19||data.avenue)return;data.avenue=true
 if(i===17)for(let k of ['trees','woods'])if(data[k])data[k]=data[k].filter(([x,z])=>!(z>8765&&z<9580&&x<at(WEST,z,-1,4)[0]&&x>at(WEST,z,-1,15)[0]))
 data.B=data.B.filter(b=>{if(b.front||b.draw||b.paint||b[3]||b[0]>2||b[1]>420||b[1]<26)return true
  let [x,z]=middle(b[2]);if(!inside(ROUND,x,z))return true
  let [roof,iron]=ROOFS[hash(x*1.7,z*.9)*97%10|0];b.wall=WALLS[hash(z*2.3,x*1.1)*83%6|0];b.roof=roof
  if(hypot(x-8604,z-9085)>9&&house(b,roof,iron))return false
  if(hypot(x-8466,z-9325)>14)b.front={brick:false,wall:b.wall,trim:0xf6f4ee,kind:4,iron};return true})
 deliver(data,i*500,j*500)})
}
