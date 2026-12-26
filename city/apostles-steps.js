'use strict'
// The steps from the parking bay on Victoria Road up to the path under the Twelve Apostles. They climb behind a short stone
// wall on a bank of grass. After Street View (September 2026), by eye. The height grid has a point only every 14 m and knows nothing of
// that bank, so the steps stood on brick sides several metres high. Here the bank is laid against both sides of them.
// CITY.flights.banks: by the first point of a flight in city/flights.js, what to do once it is laid (city/public-steps.js).
{
const road=CITY.victoriaRoad,STEEP=1.05,REACH=9,CELL=.6,HALF=1.12 // metres down for each to the side, how far out at most, half the width with the kerbs
const FOOT=9.7,RISE=1.1 // the bank begins this far from the middle of the road, behind the wall and the bay, and climbs no faster
;(CITY.flights.banks??=new Map).set('-1656.6,6858.3',s=>{
 let line=s.line,path=[],x0=1e9,z0=1e9,x1=-1e9,z1=-1e9
 for(let i=1;i<line.length;i++){let [a,b]=line[i-1],[c,d]=line[i],n=Math.ceil(hypot(c-a,d-b)/.3);for(let k=0;k<n;k++){let x=a+(c-a)*k/n,z=b+(d-b)*k/n,y=s.y(x,z);if(y===y)path.push([x,z,y])}}
 for(let [x,z] of path){x0=Math.min(x0,x-REACH);z0=Math.min(z0,z-REACH);x1=Math.max(x1,x+REACH);z1=Math.max(z1,z+REACH)}
 // how high the bank is there, and how far that is from the edge of the steps
 let bank=(x,z)=>{
  let high=-1e9,off=1e9;for(let [a,b,y] of path){let d=hypot(a-x,b-z)-HALF;off=Math.min(off,d);if(d<REACH)high=Math.max(high,y-.12-STEEP*Math.max(0,d-.3))}
  let n=road.near(x,z);if(n)high=Math.min(high,road.level(n[0])+(-n[1]-FOOT)*RISE)
  return [high,off]}
 let W=Math.ceil((x1-x0)/CELL),H=Math.ceil((z1-z0)/CELL),k=GROUND[8].k,top=new Float32Array((W+1)*(H+1)).fill(NaN),p=[],uv=[],at=new Map,index=[]
 let own=new Float32Array(top.length)
 for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){let x=x0+i*CELL,z=z0+j*CELL,q=j*(W+1)+i,[high,off]=bank(x,z),g=own[q]=townGnd(x,z);top[q]=Math.max(g-.25,off<-.1?Math.min(high,lowest(x,z)):high)}
 // under the steps it stays below the treads
 function lowest(x,z){let y=1e9;for(let [a,b,h] of path)if(hypot(a-x,b-z)<HALF+.1)y=Math.min(y,h-.3);return y}
 let corner=q=>{if(!at.has(q)){let x=x0+q%(W+1)*CELL,z=z0+Math.floor(q/(W+1))*CELL;at.set(q,p.length/3);p.push(x,top[q],z);uv.push(x/k,z/k)}return at.get(q)}
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){let q=j*(W+1)+i,c=[q,q+W+1,q+1,q+W+2];if(!c.some(q=>top[q]>own[q]))continue
  let [a,b,d,e]=c.map(corner);index.push(a,b,d,b,e,d)}
 if(!index.length)return
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere()
 let black=new T.DataTexture(new Uint8Array(4),1,1);black.needsUpdate=true
 let o=new T.Mesh(g,groundMaterial(GROUND[8],'top',{townMap:{value:black},townBox:{value:new T.Vector3(0,0,1e6)}}));Object.assign(o.userData,{within:1200,still:true,solid:false});o.receiveShadow=true;o.matrixAutoUpdate=false;S.add(o)
 // for feet and wheels, on the triangles that are drawn
 ;(CITY.shelves??=[]).push([x0,x1,z0,z1,(x,z)=>{
  let u=(x-x0)/CELL,v=(z-z0)/CELL,i=Math.floor(u),j=Math.floor(v);if(i<0||j<0||i>=W||j>=H)return NaN
  let f=u-i,h=v-j,q=j*(W+1)+i,b=top[q+W+1],d=top[q+1],y=f+h<1?top[q]+(d-top[q])*f+(b-top[q])*h:top[q+W+2]+(b-top[q+W+2])*(1-f)+(d-top[q+W+2])*(1-h)
  return y>townGnd(x,z)+.02?y:NaN}])})
}
