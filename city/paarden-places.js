'use strict'
// Paarden Eiland: the factories and sheds between the N1 and the harbour, with rows of gables, saw-tooth and barrel roofs, steel
// windows and roller doors; the road and the three stations of the MyCiTi buses through the middle; and the yards with their
// stacks of containers, the wagons on the tracks and the buffers where these end at the Salt River.
// Outlines come from the map. Which way the roofs run, the colours and the names follow street and satellite pictures, which
// are not in the game; heights are estimates, and which box stands where is made up. Loaded after city/m5-places.js; applied
// when the square of a building arrives.
{
const {grid,at3,face,box_,flat,around,strip,ledge,words,level,bar,ahead,aside}=CITY.mason
const inside=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let [a,b]=p[i],[u,v]=p[j];if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)c=!c}return c}
const dice=(x,z,n=0)=>Math.abs(Math.sin(x*12.9898+z*78.233+n*37.719)*43758.5453)%1
const pick=(list,k)=>list[Math.min(list.length-1,k*list.length|0)]

// ================================================================ factories
// the ways they are built: walls, what stands along the foot of the wall, roofs, how the roof is shaped, how much of the wall is window
const WAYS={
 plaster:{wall:[0xe9e6dc,0xdcd6c6,0xf0eeea,0xcfcabb,0xc2c4c0],foot:[0x7a4a3c,0x84564a,0x6f7678,0],roof:[0x8b887c,0x7b7a72,0x98948a],shape:['gable','gable','saw'],doors:.32},
 brick:{wall:[0x7a4a3c,0x84564a,0x6f4438,0x8a6656],foot:[0],brick:1,roof:[0x86837a,0x74736c],shape:['gable','saw'],doors:.28},
 steel:{wall:[0xe6e7e4,0xc4c9ca,0x8d9aa0,0x5d6a72,0xb7bdb6],foot:[0xa8a49a,0x8d8a82],ribs:1,roof:[0xe4e5e2,0xb9bcb9,0x6f7f86],shape:['gable','barrel'],doors:.42},
 dark:{wall:[0x3f4448,0x55595c,0x2f3336,0x6a6d6e],foot:[0],roof:[0x6c6e6d,0x4e565b],shape:['flat','gable'],doors:.25,show:1}}
// by a point inside: the name on the front, its colours, and what the pictures show of the building
const KNOWN=[
 [7116,300,'BIDVEST SACD',{way:'steel',wall:0xf1f1ee,roof:0xf2f2ee,shape:'gable',high:13,bay:62,ink:'#1d3f73'}],
 [7730,-190,'',{way:'steel',wall:0xeceeec,roof:0xf2f2f0,shape:'gable',high:11,bay:14}],[7635,-2,'',{way:'steel',wall:0xeceeec,roof:0xf4f4f2,high:11,bay:40}],
 [7236,-87,'TWO OCEANS MARINE',{way:'steel',wall:0x27405f,foot:0xb8bbb9,high:9}],[7241,82,'DORMAC',{way:'steel',wall:0xf0f0ee,high:11,ink:'#1b3f7c'}],
 [7618,-273,'ROBERTSON & CAINE',{way:'steel',wall:0xeef0ef,ink:'#1c3d66'}],[7520,175,'ISLAND CENTRE',{way:'dark',wall:0x4b5054,shape:'gable',high:10.5,roof:0x6d6c64}],
 [7600,255,'BD FOOD CORNER',{way:'plaster',wall:0xd9d2c0,foot:0,rim:0xb5232b,high:8}],[7772,-255,'COLD STORAGE',{way:'plaster',wall:0xb8303a,foot:0xb8303a,shape:'gable',high:7.5}],
 [7886,-340,'TABLE BAY COLD STORAGE',{way:'steel',wall:0xd9dcda}],[8190,-279,'SEVEN LANDIES',{way:'dark',wall:0x55585a,high:8.4}],[7878,-470,'METALHEADS',{way:'steel',wall:0x8f959a,high:12,rim:0xb02a6a}],
 [8314,-198,'SOUTHERN ROPES',{way:'plaster'}],[8196,-409,'BOSTON BREWERIES',{way:'brick',wall:0x6f4438}],[8339,223,'TILE AFRICA',{way:'dark',wall:0x4c4f52}],[8422,202,'HYUNDAI',{way:'dark',wall:0x4a4f54,high:7.5}],
 [8102,299,'UNION TILES',{way:'plaster'}],[7983,-642,'KTM',{way:'dark',wall:0x2c2f31,ink:'#f07818'}],[7940,-655,'BIKE KINGS',{way:'dark',wall:0x3a3e41}],[8383,-65,'SHACKLETON BREWING',{way:'brick'}],
 [8154,-686,'CAMP & CLIMB',{way:'steel'}],[8006,-538,'TABLE BAY RUBBER',{way:'plaster'}],[7970,234,'EDWARD SNELL & CO',{way:'steel',wall:0xefefec}],[7696,-322,'MAZISTA',{way:'dark'}],
 [8145,202,'PADEL ARENA',{way:'dark',wall:0x2f3438}],[8066,-596,'NATIONAL SHIP CHANDLERS',{way:'plaster'}],[7735,374,'GRANDI MANUFACTURING',{way:'steel'}],[8310,-235,'JEDELECT',{way:'plaster'}],[8087,-620,'BLOC 11',{way:'dark'}],
 [7850,-290,'ESCAPE GEAR',{way:'plaster',wall:0xcfd1d0,foot:0,rim:0x3a3f42}]]
// how far a roof of width 1 has risen, step by step across it
const SHAPES={gable:[[0,0],[.5,1],[1,0]],saw:[[0,0],[.04,1],[1,0]],barrel:[[0,0],[.12,.5],[.3,.88],[.5,1],[.7,.88],[.88,.5],[1,0]]}

const area2_=p=>p.reduce((s,[x,z],i)=>{let [u,v]=p[(i+1)%p.length];return s+x*v-u*z},0)/2
// the outline laid along its longest wall: a grid, and how far it reaches both ways
function laid(p){
 let best=[0];p.forEach(([x,z],i)=>{let [u,v]=p[(i+1)%p.length],l=Math.hypot(u-x,v-z);if(l>best[0])best=[l,x,z,(u-x)/l,(v-z)/l]})
 let [,x,z,ux,uz]=best,f=grid(x,z,ux,uz),q=p.map(c=>f.back(...c)),A=q.map(c=>c[0]),B=q.map(c=>c[1])
 return {f,q,a0:Math.min(...A),a1:Math.max(...A),b0:Math.min(...B),b1:Math.max(...B)}}
// where a line across the outline lies inside it, if that is one stretch
const across=(q,a,i)=>{let at=[],j=1-i;q.forEach((c,k)=>{let d=q[(k+1)%q.length];if(c[i]>a!==d[i]>a)at.push(c[j]+(d[j]-c[j])*(a-c[i])/(d[i]-c[i]))});return at.length===2?at.sort((m,n)=>m-n):null}
function roofs(p,H,{shape,roof,bay,wall}){
 let {f,q,a0,a1,b0,b1}=laid(p),i=0 // the ridges run along b, side by side along a. A narrow building has a single one along its length
 if(b1-b0<15&&!bay)i=1
 let [m0,m1]=i?[b0,b1]:[a0,a1],n=Math.max(1,Math.round((m1-m0)/(bay||11.5))),w=(m1-m0)/n,rise=Math.min(shape==='saw'?3.2:3.4,w*(shape==='barrel'?.2:.24)),way=SHAPES[shape],end=i?aside:ahead,side=i?ahead:aside
 let P=(m,l,y)=>i?at3(f,l,m,y):at3(f,m,l,y)
 for(let k=0;k<n;k++){
  let m=m0+k*w,runs=[.08,.5,.92].map(t=>across(q,m+t*w,i));if(runs.some(r=>!r))continue
  let l0=Math.max(...runs.map(r=>r[0])),l1=Math.min(...runs.map(r=>r[1]));if(l1-l0<5||Math.max(...runs.map(r=>r[1]-r[0]))>(l1-l0)*1.6)continue
  for(let j=1;j<way.length;j++){let [t,y]=way[j-1],[u,v]=way[j],s=(y-v)*rise,glass=shape==='saw'&&j===1
   face('shell',[P(m+t*w,l0,H+y*rise),P(m+t*w,l1,H+y*rise),P(m+u*w,l1,H+v*rise),P(m+u*w,l0,H+v*rise)],side(f,s).map((c,e)=>e===1?(u-t)*w:c),glass?0x8fa0a6:roof,glass?8:21)}
  for(let [l,s] of [[l0+.02,-1],[l1-.02,1]])face('shell',way.map(([t,y])=>P(m+t*w,l,H+y*rise)),end(f,s),wall)}
 return rise}

const clearOf=(x,z,nx,nz)=>!houseAt(x+nx*1.2,z+nz*1.2)
function factory(p,floors,known){
 let [x0,z0]=p[0],k=n=>dice(x0,z0,n),size=Math.abs(area2_(p)),o=known?.[3]||{},big=size>2600
 let way=WAYS[o.way||(big?pick(['steel','plaster','steel'],k(1)):pick(['plaster','plaster','brick','steel','dark','plaster'],k(1)))]
 let H=o.high||Math.min(13,Math.max(4.8,size>400?6.2:4.8,floors*3.5+(k(2)-.5))),wall=o.wall??pick(way.wall,k(3)),foot=o.foot??pick(way.foot,k(4)),shape=o.shape||(size<140?'flat':pick(way.shape,k(5))),roof=o.roof??pick(way.roof,k(6)),type=way.brick?16:way.ribs?21:8
 level(Math.min(...p.map(c=>gnd(...c)))+.05);let Y=Math.min(...p.map(c=>gnd(...c)))+.05,best=[0]
 around(p,(x,z,l,nx,nz)=>{
  strip('shell',x,z,l,nx,nz,-1.5,H,wall,type)
  if(foot)strip('trim',x+nx*.05,z+nz*.05,l,nx,nz,-1,Math.min(2.4,H*.35),foot,way.ribs?8:16)
  if(o.rim||shape==='flat'||way.show)ledge(x,z,l,nx,nz,H-.3,.5,.14,o.rim??(way.show?0x26292b:0xc9c7bf))
  if(l<3.4||!clearOf(x,z,nx,nz))return
  let road=roadAt(x+nx*4,z+nz*4)[0],score=l*(road<14?1:.3);if(score>best[0])best=[score,x,z,l,nx,nz]
  let n=Math.max(1,Math.round(l/6)),w=l/n
  for(let i=0;i<n;i++){
   let t=((i+.5)/n-.5)*l,X=x+t*nz,Z=z-t*nx,d=dice(X,Z);if(!clearOf(X,Z,nx,nz))continue
   if(d<way.doors*(road<30?1:.6)&&w>4){let W=Math.min(4.2,w-.8),h=Math.min(4.4,H-1.2);strip('trim',X+nx*.08,Z+nz*.08,W+.4,nx,nz,-.6,h+.2,0x6d7172);strip('trim',X+nx*.12,Z+nz*.12,W,nx,nz,-.6,h,pick([0xb9bcba,0x9aa0a2,0x5f6a70,0xd6d6d0],dice(Z,X)),20)}
   else if(way.show&&road<30)strip('trim',X+nx*.1,Z+nz*.1,w-.5,nx,nz,.3,Math.min(3.6,H-1.4),0x2a3136,19,[3,2,.06,.3])
   else if(d<.86)strip('trim',X+nx*.1,Z+nz*.1,Math.min(w-.8,4.6),nx,nz,Math.min(2.5,H-2.2),Math.min(4.2,H-.6),0x565c5e,19,[6,3,.05,.3])
   if(H>7.4)strip('trim',X+nx*.1,Z+nz*.1,Math.min(w-.8,4.6),nx,nz,5.6,Math.min(7.3,H-.5),0x565c5e,19,[6,3,.05,.3])}})
 flat(p,H-.06,shape==='flat'?0x86867f:roof)
 if(shape!=='flat')roofs(p,H,{shape,roof,bay:o.bay,wall})
 if(known?.[2]&&best[0]){let [,x,z,l,nx,nz]=best,W=Math.min(l*.8,known[2].length*.95,18),h=Math.min(1.7,W/known[2].length*1.55);if(W>2)words(known[2],grid(x+nx*.05,z+nz*.05,-nz,nx),0,H-.35-h/2,W,h,o.ink||(way.show||wall===0xb8303a||wall===0x27405f?'#f4f4f0':'#26313a'))}}

// ================================================================ the stations of the MyCiTi buses: two halves each, end to end between the lanes. Named halves [from, to]
const HALVES=[['Paarden Eiland',7564.6,235.4,7582.2,216.5],['Paarden Eiland',7600.1,194.9,7614.8,180],['Neptune',7811.8,-79.5,7824.9,-97.3],['Neptune',7839.4,-120.4,7852.3,-138],['Section',8068.6,-430.7,8082.4,-448.6],['Section',8096.6,-469.4,8111.1,-487.8]]
function station([name,x,z,u,v]){
 let L=Math.hypot(u-x,v-z),f=grid(x,z,u-x,v-z),W=1.75,F=.35,STEEL=0x5b6266;level(gnd(...f.at(L/2,0)))
 box_('shell',f,L/2,0,-1,L,1+F,W*2,0xb5b2aa);furniture.push([x,z,u,v,W,false])
 for(let s of [-1,1]){for(let i=0;i<6;i++){let w=L/6,[a,b]=f.at((i+.5)*w,s*1.5);for(let e of [-1,1])strip('trim',a-f.uz*.02*e,b+f.ux*.02*e,w-.12,-f.uz*e,f.ux*e,F,2.9,STEEL,19,[2,2,.05,.3])}
  for(let i=0;i<=6;i++)bar(at3(f,i*L/6,s*1.55,F),at3(f,i*L/6+.5,s*1.8,3.2),.16,0xe9e9e4)}
 box_('shell',f,L/2,0,3.15,L+2,.3,4.6,0xe9e9e4);box_('trim',f,L/2,0,3.45,L-1,.12,3,0xb9bab4)
 for(let [a,h] of [[-1.2,5.6],[-2,4.6],[L+1.2,5.6],[L+2,4.6]])box_('trim',f,a,0,-.2,.22,h,.5,0xd8402f)
 for(let s of [-1,1]){let [a,b]=f.at(L/2,s*2.32);words(name,grid(a,b,f.ux*-s,f.uz*-s),0,3.3,3.6,.3,'#ffffff','#1d3f73')}}

// ================================================================ containers in the yards. Blocks: the middle, the way the boxes lie, how many side by side, end to end and high
const PAINT=[0x9c3b2e,0xb5452f,0x2f5488,0xd8d6cf,0x3f7a5a,0xc27a35,0x7d2f2b,0x5d6b73,0xc9b13f,0xb8472f],BOX=[6.06,2.44,2.59]
const STACKS=[[7160,186,.5,.866,5,4,4],[7196,216,.5,.866,4,6,3],[7150,240,.5,.866,3,4,2],[7186,284,.5,.866,3,5,3],[7233,322,.9,-.43,9,5,4],[7262,284,.47,.88,5,4,4],[7292,268,.47,.88,6,3,4],[7321,258,.47,.88,5,3,5],[7352,272,.5,.87,6,4,4],[7380,250,.5,.87,5,4,3],[7304,326,.5,.87,7,2,3],[7345,305,.5,.87,5,3,4],[7378,292,.5,.87,6,4,4],
 [7064,194,.89,-.45,2,5,2],[7004,238,.89,-.45,2,4,2],[7000,318,.89,-.45,2,4,2],[7012,335,.89,-.45,2,4,2],[7000,350,.4,.9,2,2,2],[7150,-180,.5,.866,20,2,4],[7024,-120,.5,.866,14,2,2],[7012,-102,.5,.866,7,2,3],[7286,-292,.5,.866,10,2,3],[7220,-250,.87,-.5,2,8,1]]
const crate=(f,a,b,y,colour)=>{box_('shell',f,a,b,y,BOX[0],BOX[2],BOX[1],colour,21)}
function stack([x,z,ux,uz,wide,long,high]){
 let f=grid(x,z,ux,uz);level(gnd(x,z));let L=long*6.25,W=wide*2.56
 for(let i=0;i<wide;i++)for(let j=0;j<long;j++){let a=(j-(long-1)/2)*6.25,b=(i-(wide-1)/2)*2.56,[X,Z]=f.at(a,b),n=Math.max(1,Math.round(high-dice(X,Z)*1.7));if(roadAt(X,Z)[0]<3.6||houseAt(X,Z))continue
  for(let h=0;h<n;h++)crate(f,a,b,h*2.6+.02,pick(PAINT,dice(X+h*3.1,Z)))}
 for(let i=0;i<=(wide>1?1:0);i++){let b=(i-.5)*(W-2.5);furniture.push([...f.at(1.2-L/2,b),...f.at(L/2-1.2,b),1.24,false])}
 if(W>6)for(let a=0;a<L;a+=2.4){let q=a+1.2-L/2;furniture.push([...f.at(q,1.2-W/2),...f.at(q,W/2-1.2),1.24,false])}}

// ================================================================ wagons on some of the tracks of the yard, one in three with a container, and the buffers
const WAGONS=[];for(let [n,[,p]] of CITY.paarden.tracks.entries()){let l=0,at=0;for(let i=1;i<p.length;i++)l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);if(l<240||dice(n,3)<.45)continue
 let from=l*(.12+.2*dice(n,5)),to=l*(.45+.3*dice(n,7)),s=from;for(let i=1;i<p.length;i++){let [x,z]=p[i-1],[u,v]=p[i],d=Math.hypot(u-x,v-z)||1;for(;s<=at+d&&s<to;s+=14.6){let t=(s-at)/d;if(s-at>5&&at+d-s>5&&p.length)WAGONS.push([x+(u-x)*t,z+(v-z)*t,(u-x)/d,(v-z)/d,n])}at+=d}}
function wagon([x,z,ux,uz,n]){
 let f=grid(x,z,ux,uz),k=dice(x,z,1),row=dice(n,11);level(gnd(x,z)+.25);furniture.push([...f.at(-5.6,0),...f.at(5.6,0),1.3,false])
 for(let a of [-4.4,4.4])box_('trim',f,a,0,0,2.4,.9,2,0x1c1d1e);box_('shell',f,0,0,.85,13.4,.35,2.5,0x35302d)
 if(row<.5){if(k<.85)for(let a of [-3.3,3.3])if(dice(x+a,z)<.8)crate(f,a,0,1.2,pick(PAINT,dice(x,z+a)))}
 else box_('shell',f,0,0,1.2,12.6,row<.75?1.5:2.3,2.7,row<.75?0x4c4a46:pick([0x6e4537,0x7d5141,0x5e5a55],k),21)}
function buffer([x,z,ux,uz]){let f=grid(x,z,ux,uz);level(gnd(x,z)+.2);for(let b of [-.75,.75]){box_('trim',f,.3,b,0,.3,1.3,.3,0x8d2a22);bar(at3(f,.3,b,1.1),at3(f,-1.4,b,0),.18,0x8d2a22)}box_('trim',f,.5,0,.85,.35,.45,2.5,0xd9d3c4);furniture.push([...f.at(.4,-1.1),...f.at(.4,1.1),.3,false])}

// ================================================================
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='paarden')return
 const add=(x,z,r,fn)=>{if(x>=i*500&&x<i*500+500&&z>=j*500&&z<j*500+500)(data.local??=[]).push([x,z,r,fn])}
 for(let b of data.B){if(b.draw||b.front||b[5]==='roof'||b[1]<30)continue;let known=KNOWN.find(q=>inside(q[0],q[1],b[2]));b[0]=Math.max(1,b[0]);b.draw=()=>factory(b[2],b[0],known);b.wall=b.paint=known?.[3].wall??0xb9b9b2}
 for(let h of HALVES)add((h[1]+h[3])/2,(h[2]+h[4])/2,16,()=>station(h))
 for(let s of STACKS)add(s[0],s[1],24,()=>stack(s));for(let w of WAGONS)add(w[0],w[1],9,()=>wagon(w));for(let q of CITY.paarden.buffers)add(q[0],q[1],4,()=>buffer(q))})
}
