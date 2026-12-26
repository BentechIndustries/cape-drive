'use strict'
// Observatory Swimming Pool on Willow Road, 33 by 20 metres, with the small one for children beside it. The map has the basin as a
// building without a name, and the rules made a block of flats of that. The fence round it is in city/site-fences.js, the low house
// with the changing rooms is on the map.
{
const K=CITY.kit([8434.9,2855.9],[-.333,.943]),BIG=[0,34.2,-19.9,0],SMALL=[4.5,13,-33,-25],[X,Z]=K.at(17,-13)
K.basins([BIG,SMALL])
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(i!==16||j!==5||!data.B)return
 data.B=data.B.filter(b=>Math.hypot(b[2][0][0]-8434.9,b[2][0][1]-2855.9)>.5)
 let clear=t=>{let [d,o]=K.back(t[0],t[1]);return !K.inRect(d,o,BIG,4.5)&&!K.inRect(d,o,SMALL,2.5)}
 for(let k of ['trees','walls','cars'])if(data[k])data[k]=data[k].filter(clear)
 data.local=[...(data.local||[]),[X,Z,30,()=>{
  K.pave(-4,38.2,-23.4,4,0xc9bfae);K.pave(2.5,15,-35,-23.4,0xc9bfae) // the terrace
  for(let r of [BIG,SMALL]){K.pave(r[0]-.45,r[1]+.45,r[2]-.45,r[3]+.45,0xe9e4d8,.024);K.pave(...r,0x4fa9b4,.034)}
  // eight lanes, with a block to start from at the end of each
  for(let n=0;n<8;n++){let o=-1.25-n*2.485,[x,z]=K.at(-.7,o);paintLine(...K.at(17.1,o),K.along,30.6,.24,0x28505f,.042);box(0xf1efe8,x,.24,z,.6,.48,.55,0,K.along)}}]]})
}
