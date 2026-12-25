// Paradise Park in Newlands, where the Liesbeek comes out from under Paradise Road. Set out from Street View (August 2025),
// a panorama taken on the footbridge (2019) and aerial pictures. The river itself is in city/water.js.
{
const GREEN=0x1f4a3d,WOOD=0x8a6a48,FENCE=[[6330,7097],[6329.8,7119.5],[6341.8,7134.2],[6351.4,7145.4],[6365.5,7159.5],[6376.6,7166.8]],GATE=[6340.4,7132.5]
const dir=Math.atan2(6341.8-6329.8,7134.2-7119.5),across=[sin(dir),cos(dir)],out=[-cos(dir),sin(dir)] // along the fence, and out to the road
const at=(a,o)=>[GATE[0]+across[0]*a+out[0]*o,GATE[1]+across[1]*a+out[1]*o]
const rail=(x,z,u,v,hs,c,w)=>{for(let h of hs)beam(c,x,h,z,u,h,v,w)}
function fence(x,z,u,v){ // spiked uprights between posts
 let l=hypot(u-x,v-z),r=Math.atan2(u-x,v-z),P=t=>[x+(u-x)*t/l,z+(v-z)*t/l]
 for(let from=0;from<l;from+=2.6){let to=Math.min(l,from+2.6),[a,b]=P(from),[c,d]=P(to),[mx,mz]=P((from+to)/2);if(hypot(mx-GATE[0],mz-GATE[1])<1.2)continue
  rail(a,b,c,d,[.2,1.3],GREEN,.05);box(GREEN,a,.78,b,.07,1.6,.07,0,r);for(let t=from+.17;t<to;t+=.17){let [X,Z]=P(t);box(GREEN,X,.8,Z,.025,1.45,.025,0,r)}
  furniture.push([a,b,c,d,.08,false])}}
function gate(){
 for(let s of [-1,1]){let [x,z]=at(s*1.25,0);box(GREEN,x,1.55,z,.12,3.1,.12,0,dir);furniture.push([x,z,x,z,.1,false])}
 for(let a of [-.55,.25]){let [x,z]=at(a,-1.6);pole(0x6d5238,x,.42,z,.2,.85,.2);furniture.push([x,z,x,z,.12,false])}
 let [x,z]=at(-3.2,-1);for(let s of [-.45,.45])pole(0x9aa09c,x+across[0]*s,.9,z+across[1]*s,.05,1.8,.05);box(0xb9d3a0,x,1.45,z,.04,.75,1,0,dir) // the notice board
 let [u,v]=[6351.9,7147.1];pole(0x8d9492,u,1.35,v,.07,2.7,.07)}
function playground(){ // timber climbing frame with a slide, and swings, under the big trees
 let [x,z]=[6345,7109]
 for(let a of [-1.1,1.1])for(let b of [-1.1,1.1]){pole(WOOD,x+a,1.5,z+b,.16,3,.16);furniture.push([x+a,z+b,x+a,z+b,.1,false])}
 box(WOOD,x,1.35,z,2.4,.1,2.4);box(0x2f6f86,x,3.05,z,2.7,.08,2.7);rail(x-1.1,z-1.1,x+1.1,z-1.1,[1.8,2.2],WOOD,.07);rail(x-1.1,z-1.1,x-1.1,z+1.1,[1.8,2.2],WOOD,.07)
 beam(0xd9a22c,x+1.2,1.35,z,x+4,.25,z,.45);for(let i=1;i<5;i++)rail(x-.45,z+1.3,x+.45,z+1.3,[i*.28],WOOD,.05);for(let s of [-.45,.45])beam(WOOD,x+s,0,z+1.5,x+s,1.4,z+1.15,.07)
 let [u,v]=[6352,7101];for(let s of [-2.1,2.1])for(let e of [-.9,.9])beam(GREEN,u+s,0,v+e,u+s,2.4,v,.09);beam(GREEN,u-2.1,2.4,v,u+2.1,2.4,v,.09)
 for(let s of [-1,1]){for(let e of [-.22,.22])beam(0x55585a,u+s+e,2.4,v,u+s+e,.55,v,.02);box(0x22262a,u+s,.53,v,.5,.05,.2)}}
const bench=(x,z,r)=>toppling('bench',x,z,()=>{box(WOOD,x,.45,z,1.7,.08,.5,0,r);box(WOOD,x-.22*sin(r),.8,z-.22*cos(r),1.7,.4,.06,0,r);for(let s of [-.7,.7])box(0x4b4f50,x+s*cos(r),.22,z-s*sin(r),.08,.44,.45,0,r);furniture.push([x,z,x,z,.4,false])})
function riverRail(){ // the green handrail on the wall beside the path
 let c=CITY.courses.find(c=>c.kind===2),last=null
 for(let q of c.list){let e=q.nz<0?1:-1,d=(e>0?q.l:q.r)+.1,x=q.x+e*q.nx*d,z=q.z+e*q.nz*d;if(x<6353||x>6430||CITY.onBridge(q.x,q.z)){last=null;continue}
  if(last&&hypot(last[0]-x,last[1]-z)<1.9)continue
  box(GREEN,x,.5,z,.07,1,.07);if(last){rail(...last,x,z,[.5,.95],GREEN,.055);furniture.push([...last,x,z,.08,false])}last=[x,z]}}
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i!==12||j!==14)return
 let add=(x,z,r,fn)=>(data.local??=[]).push([x,z,r,fn])
 for(let k=1;k<FENCE.length;k++){let [x,z]=FENCE[k-1],[u,v]=FENCE[k];add((x+u)/2,(z+v)/2,hypot(u-x,v-z)/2+1,()=>fence(x,z,u,v))}
 add(...GATE,14,gate);add(6349,7105,9,playground);add(6390,7110,42,riverRail);add(6425,7099,6,()=>{fence(6423.9,7094.6,6426.9,7104);rail(6428.1,7108.1,6427.8,7106.9,[.5,.95],GREEN,.055)});add(6368,7110,2,()=>bench(6368,7110.5,.6));add(6414,7110,2,()=>bench(6414,7110,2.9))
 data.trees=data.trees.filter(([x,z])=>hypot(x-GATE[0],z-GATE[1])>3&&hypot(x-6346,z-7109)>4.5&&hypot(x-6352,z-7101)>3.5)})
// the two signs with lettering
let board=(w,h,x,z,y,r,draw)=>{let c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);draw(c.getContext('2d'),c.width,c.height)
 let t=CITY.drawnOnce(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,alphaTest:.4,roughness:.6,side:T.DoubleSide}));o.position.set(x,gnd(x,z)+y,z);o.rotation.y=r;o.userData.solid=false;S.add(o)}
board(2.62,.95,...GATE,2.95,Math.atan2(...out),(g,w,h)=>{ // an arched band with the name cut out of it
 g.strokeStyle='#1f4a3d';g.lineWidth=92;g.beginPath();g.arc(w/2,440,365,-2.36,-.78);g.stroke();g.globalCompositeOperation='destination-out';g.font='bold 58px Arial';g.textAlign='center';g.textBaseline='middle'
 let s='PARADISE PARK';[...s].forEach((c,i)=>{let a=(i-(s.length-1)/2)*.103;g.save();g.translate(w/2+365*Math.sin(a),440-365*Math.cos(a));g.rotate(a);g.fillText(c,0,0);g.restore()})})
board(.95,.72,6351.9,7147.1,2.35,Math.atan2(...out),(g,w,h)=>{
 g.fillStyle='#22282a';g.fillRect(0,0,w,h);g.fillStyle='#f4f4ee';g.fillRect(10,10,w-20,h-20);g.fillStyle='#22282a';g.font='bold 96px Arial';g.textAlign='center';g.fillText('LIESBEEK',w/2,140,w-60)
 g.strokeStyle='#2467b0';g.lineWidth=20;for(let y of [205,255,305]){g.beginPath();for(let x=110;x<=w-110;x+=6)g.lineTo(x,y+11*Math.sin(x*.07));g.stroke()}})
}
