// What the two maps show under the streets: the island's own coast, and the lie of the land. Both come from the ground of
// the game, so a new area appears on them by itself. The big map is drawn by paintAtlas() in index.html, the small one by draw().
// The big one uses the relief only when it has no pictures of the city from above, which are in city/map-photo.js.
{
const {ring,isles}=CITY.island
CITY.coast=[ring,...isles]
let land
CITY.landPath=()=>{if(!land){land=new Path2D();for(let p of CITY.coast){let q=area2(p)<0?[...p].reverse():p;q.forEach((a,i)=>i?land.lineTo(...a):land.moveTo(...a));land.closePath()}}return land}

// The relief: suburbs stay pale, open ground is green, and slopes are lit from the northwest
const CELL=30,TOWN=[241,236,224],VELD=[222,226,196],ROCK=[205,200,182]
let sheet=null,at=null
CITY.relief=g=>{
 if(!sheet){
  let xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),x0=Math.min(...xs)-CELL,z0=Math.min(...zs)-CELL,w=Math.ceil((Math.max(...xs)-x0)/CELL)+2,n=Math.ceil((Math.max(...zs)-z0)/CELL)+2
  let h=new Float32Array(w*n);for(let j=0;j<n;j++)for(let i=0;i<w;i++)h[j*w+i]=gnd(x0+i*CELL,z0+j*CELL)
  // how open the ground is, blurred, so that a suburb fades into the veld
  let open=new Float32Array(w*n),pass=new Float32Array(w*n);for(let j=0;j<n;j++)for(let i=0;i<w;i++){let x=x0+i*CELL,z=z0+j*CELL;open[j*w+i]=CITY.has(x,z)||z<600&&x<9000&&h[j*w+i]<12||x<1700&&z<1300&&h[j*w+i]<60?0:1}
  for(let round=0;round<2;round++)for(let step of [1,w]){for(let k=0;k<w*n;k++){let sum=0;for(let d=-4;d<=4;d++)sum+=open[Math.max(0,Math.min(w*n-1,k+d*step))];pass[k]=sum/9}[open,pass]=[pass,open]}
  sheet=document.createElement('canvas');sheet.width=w;sheet.height=n;let c=sheet.getContext('2d'),o=c.createImageData(w,n)
  for(let j=0;j<n;j++)for(let i=0;i<w;i++){
   let k=j*w+i,y=h[k],dx=((h[k+(i<w-1?1:0)])-h[k-(i?1:0)])/(2*CELL),dz=(h[k+(j<n-1?w:0)]-h[k-(j?w:0)])/(2*CELL),steep=Math.hypot(dx,dz)
   let up=Math.min(1,Math.max(0,(y-140)/500)),wild=open[k],rock=Math.min(1,up*.7+Math.max(0,steep-.35)*.9)
   let lit=1+Math.max(-.27,Math.min(.03+.05*wild,(dx+dz)*(.16+.18*wild)));for(let e=0;e<3;e++){let base=TOWN[e]+(VELD[e]-TOWN[e])*wild;o.data[k*4+e]=(base+(ROCK[e]-base)*rock*wild)*lit}
   o.data[k*4+3]=255}
  c.putImageData(o,0,0);at=[x0-CELL/2,z0-CELL/2,w*CELL,n*CELL]}
 g.imageSmoothingEnabled=true;g.drawImage(sheet,...at)}
}
