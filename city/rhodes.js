'use strict' // keeps the names of the functions below out of the game's own
// Rhodes Memorial on the slope of Devil's Peak: the way up from the M3, the parking, the temple with its 49 steps, the
// eight lions, the horseman and the bust. The bronzes are sculpted by tools/rhodes.py into city/rhodes-data.js, which is
// only fetched when they come into view.
// Loaded right after city/south.js, because it adds streets to that area. It changes the squares as they load and moves
// the edge of the map when the page starts, so tools/city.py can make its tables again without losing anything here.
{
// ---------------------------------------------------------------- the way up
// Pieces of road that the street table leaves out, because the map has no name for them: the turn-off under the M3, from
// where the road to the memorial can be reached and left again, and the lane through the car park. [width, points, one way]
const LINKS=[
 [6,[[6852.5,5284.3],[6846.5,5301.5],[6842.8,5308.1],[6837.5,5315.4],[6831.4,5322]],0],
 [5,[[6831.4,5322],[6828.6,5327],[6826,5331],[6824.2,5334.6],[6822.7,5338.7],[6821.5,5342.5]],1],
 [5,[[6821.5,5342.5],[6821.2,5346.8],[6822,5351.6],[6823.7,5359.3],[6825.1,5364.2],[6823.6,5372.1]],1],
 [5,[[6823.6,5372.1],[6819.5,5367.4],[6816.7,5361.7],[6815.2,5357.2],[6814.7,5353.5],[6814.8,5348.7],[6815.6,5344],[6817.2,5339.3],[6818.9,5336.1],[6821.1,5332.4],[6825.1,5327.6],[6831.4,5322]],1],
 [5,[[6810.4,4076.1],[6806.9,4086.5],[6805.8,4087.9],[6804,4088.6],[6802.1,4088.5],[6787.7,4083.8],[6762.5,4075.8],[6761.1,4075.2],[6760.2,4074],[6760,4072.5],[6762.3,4062.2],[6763.4,4058.8]],0]]
for(let [w,p,way] of LINKS){CITY.areas.at(-1).R.push(['Rhodes Memorial',w,p,way,0]);CITY.streetCount++}
// The edge of the map cut through the hairpin and ran along the back of the terrace. Each line here takes the place of
// the edge between the corners nearest its two ends.
CITY.edits.push(()=>{let edge=CITY.land.edge
 for(let line of [[[6454.5,5176.3],[6440,5179],[6395,5162],[6362,5140],[6352,5112],[6353.8,5081.4]],[[6827.2,4005.4],[6836,4001],[6845,3972],[6880,3967],[6925,3998],[6930,4050],[6902,4085],[6885.5,4090.4]]]){
  let near=q=>{let best=0,d=1e9;edge.forEach((e,i)=>{let l=Math.hypot(e[0]-q[0],e[1]-q[1]);if(l<d){d=l;best=i}});return d<25?best:-1},i=near(line[0]),j=near(line.at(-1))
  if(i>=0&&j>i&&j-i<20)edge.splice(i,j-i+1,...line)}})
// The measured ground there is that of the slope under the stonework, 14 m to a point. These points, [x,z,height], follow
// the lawns beside the steps and the car park instead.
const GROUND=[[4080,6812,157,153.8,151,148.2,145.8,140.8,135.6],[4066,6812,157.5,154,151.6,147.6,143.4,142.6,137],[4052,6812,157,153,151.3,148,143.2,142.9,138.8,132.5,127],[4038,6812,155.5,152.3,150.9,147.8,144.4,142.2,139,132.5,126.8],[4024,6812,155,152.3,150.9,147.6,144,142,138.5,132,126],[4010,6826,150.5,148,145.4,142,138.5,133.5,127.5],[3996,6826,145.5,142.5,139.5,136.6,132.2,127.5,122],[3982,6840,136,133,130,126,121.5]]
CITY.heights.push(...GROUND.flatMap(([z,x,...h])=>h.map((y,i)=>[x+14*i,z,y])))

// ---------------------------------------------------------------- the lie of the memorial
// a runs out from the front of the temple and down the steps, b across them to the south
const AT=[6836,4032.7],OUT=[.9945,.1045],at=(a,b)=>[AT[0]+a*OUT[0]-b*OUT[1],AT[1]+a*OUT[1]+b*OUT[0]],back=(x,z)=>[(x-AT[0])*OUT[0]+(z-AT[1])*OUT[1],(z-AT[1])*OUT[0]-(x-AT[0])*OUT[1]]
const TOP=152.6,RISE=.192,FLIGHTS=[[4.4,7.4,9],[13.5,16.7,9],[22.7,25.8,9],[31.9,35,9],[40.8,45,13]]
const FOOT=TOP-RISE*49,LIONS=[15,24.2,33.4,43.3],landing=a=>TOP-RISE*FLIGHTS.reduce((s,f)=>s+(a>f[1]-.01?f[2]:0),0) // the level at a, on top of a flight
const TERRACE=[[6872.1,4014.9],[6875.4,4012.7],[6876.6,4014.1],[6878.5,4015.3],[6880.8,4016.3],[6883.2,4017.1],[6885.8,4017.4],[6888.5,4017.7],[6890.1,4020.5],[6892.3,4022.2],[6894.2,4024.4],[6896.1,4027],[6897.2,4029.7],[6898.2,4032.5],[6898.6,4035.9],[6898.4,4039.3],[6897.8,4042.7],[6896.8,4046],[6895.2,4049.1],[6892.8,4051.9],[6889.9,4054.1],[6887.1,4055.7],[6884.4,4056.8],[6884.4,4058.8],[6878,4058.1],[6871.5,4060.2],[6873.2,4049.9],[6876.2,4044.2],[6877.6,4030]]
const GARDEN=[[6829,4046.8],[6829.3,4050.7],[6832.4,4058.4],[6838,4067],[6841.9,4072.4],[6845.5,4074.2],[6852.7,4075.5]]
const PATH=[[6873.8,4013.8],[6869.2,4009],[6863.7,3999],[6860.4,3989.9],[6854.3,3979.3],[6848.2,3970.3],[6841,3960]]
const COLUMNS=[...[-1,1].flatMap(k=>[...[6.1,8.57,11.03,13.5].map(b=>[6.7,k*b]),...[4.27,1.83,-.6].flatMap(a=>[[a,k*6.1],[a,k*13.5]]),[-3,k*13.5],[-5.5,k*13.5]]),...[-3.7,-1.23,1.23,3.7].map(b=>[-.6,b])]

// ---------------------------------------------------------------- stonework
// Everything is one mesh at its own height. The picture on it is 2.4 m wide with five courses of blocks.
const TILE=2.4,GREY=[1,1,1],PALE=[1.07,1.06,1.04],WARM=[.96,.72,.58],SHADE=[.86,.85,.83]
function stones(){
 let p=[],n=[],u=[],c=[],I=[]
 let quad=(q,m,uv,col=GREY)=>{let k=p.length/3;q.forEach(([a,y,b],i)=>{let [x,z]=at(a,b);p.push(x,y,z);n.push(m[0]*OUT[0]-m[2]*OUT[1],m[1],m[0]*OUT[1]+m[2]*OUT[0]);u.push(uv[i][0]/TILE,uv[i][1]/TILE);c.push(...col)})
  let [A,B,C]=q,e=[0,1,2].map(i=>B[i]-A[i]),f=[0,1,2].map(i=>C[i]-A[i]),out=(e[1]*f[2]-e[2]*f[1])*m[0]+(e[2]*f[0]-e[0]*f[2])*m[1]+(e[0]*f[1]-e[1]*f[0])*m[2]
  for(let i=2;i<q.length;i++)out>0?I.push(k,k+i-1,k+i):I.push(k,k+i,k+i-1)}
 // upright faces towards a or b, and level ones
 let front=(a,b0,b1,y0,y1,s=1,col)=>quad([[a,y0,b0],[a,y0,b1],[a,y1,b1],[a,y1,b0]],[s,0,0],[[b0,y0],[b1,y0],[b1,y1],[b0,y1]],col)
 let flank=(b,a0,a1,y0,y1,s=1,col)=>quad([[a0,y0,b],[a1,y0,b],[a1,y1,b],[a0,y1,b]],[0,0,s],[[a0,y0],[a1,y0],[a1,y1],[a0,y1]],col)
 let level=(y,a0,a1,b0,b1,s=1,col)=>quad([[a0,y,b0],[a1,y,b0],[a1,y,b1],[a0,y,b1]],[0,s,0],[[b0,a0],[b0,a1],[b1,a1],[b1,a0]],col)
 let slab=(a0,a1,b0,b1,y0,y1,col,under)=>{front(a1,b0,b1,y0,y1,1,col);front(a0,b0,b1,y0,y1,-1,col);flank(b1,a0,a1,y0,y1,1,col);flank(b0,a0,a1,y0,y1,-1,col);level(y1,a0,a1,b0,b1,1,col);if(under)level(y0,a0,a1,b0,b1,-1,SHADE)}
 // a block with leaning sides
 let batter=(a0,a1,b0,b1,y0,y1,l,col)=>{let P=(i,j,y,d)=>[i?a1-d:a0+d,y,j?b1-d:b0+d],h=y1-y0
  for(let [q,m,w] of [[[[1,0],[1,1]],[1,l/h,0],b1-b0],[[[0,0],[0,1]],[-1,l/h,0],b1-b0],[[[0,1],[1,1]],[0,l/h,1],a1-a0],[[[0,0],[1,0]],[0,l/h,-1],a1-a0]])quad([P(...q[0],y0,0),P(...q[1],y0,0),P(...q[1],y1,l),P(...q[0],y1,l)],m,[[0,y0],[w,y0],[w-l,y1],[l,y1]],col)
  level(y1,a0+l,a1-l,b0+l,b1-l,1,col)}
 let column=(a,b)=>{let N=12,y=TOP+.3,rows=[[y,.44],[y+1.5,.435],[TOP+4.05,.375],[TOP+4.2,.5]] // round, with a square foot and head
  slab(a-.56,a+.56,b-.56,b+.56,TOP,y,PALE);slab(a-.55,a+.55,b-.55,b+.55,TOP+4.2,TOP+4.5,PALE,true)
  for(let r=1;r<rows.length;r++)for(let i=0;i<N;i++){let [y0,r0]=rows[r-1],[y1,r1]=rows[r],[s,t]=[i,i+1].map(k=>k/N*2*Math.PI),k=p.length/3
   for(let [w,y,q,m] of [[s,y0,r0,i%2],[t,y0,r0,1-i%2],[t,y1,r1,1-i%2],[s,y1,r1,i%2]]){let C=Math.cos(w),S=Math.sin(w),[x,z]=at(a+q*C,b+q*S);p.push(x,y,z);n.push(C*OUT[0]-S*OUT[1],0,C*OUT[1]+S*OUT[0]);u.push(.25+.09*m,y/TILE);c.push(...PALE)}
   I.push(k,k+2,k+1,k,k+3,k+2)}}
 // ---- the temple: a floor on a high wall, three sides of columns under one flat roof, open to the east
 slab(-8.2,4.4,-5.5,5.5,147,TOP);for(let k of [-1,1])slab(-8.2,7.3,k<0?-14.1:5.5,k<0?-5.5:14.1,146,TOP)
 for(let q of COLUMNS)column(...q)
 let Y=TOP+4.5;for(let [a0,a1,b0,b1] of [[-8.2,7.3,-14.1,-5.5],[-8.2,7.3,5.5,14.1],[-8.2,-.02,-5.5,5.5]]){let e=.14
  slab(a0,a1,b0,b1,Y,Y+.62,PALE,true);slab(a0-e,a1+e,b0-(b0===5.5?0:e),b1+(b1===-5.5?0:e),Y+.62,Y+.9,PALE,true);slab(a0+.1,a1-.1,b0+.1,b1-.1,Y+.9,Y+1.45,GREY)}
 // the back wall, with the arched niche of the bust
 let H=Y,W=1.25,S=TOP+3.05,F=-7.1;front(-8.2,-14.1,14.1,TOP,H,-1);for(let k of [-1,1]){front(F,k<0?-14.1:W,k<0?-W:14.1,TOP,H,1);flank(k*14.1,-8.2,F,TOP,H,k);flank(k*W,-8.1,F,TOP,S,-k,SHADE)}
 front(-8.1,-W,W,TOP,S+W,1,SHADE);front(F,-W,W,TOP,TOP+1.3,1)
 for(let i=0;i<10;i++){let [s,t]=[i,i+1].map(k=>k/10*Math.PI),A=[-W*Math.cos(s),S+W*Math.sin(s)],B=[-W*Math.cos(t),S+W*Math.sin(t)],top=Math.min(H,S+W+.2),m=(s+t)/2
  quad([[F,A[1],A[0]],[F,B[1],B[0]],[F,top,B[0]],[F,top,A[0]]],[1,0,0],[[A[0],A[1]],[B[0],B[1]],[B[0],top],[A[0],top]])
  quad([[F,A[1],A[0]],[F,B[1],B[0]],[-8.1,B[1],B[0]],[-8.1,A[1],A[0]]],[0,-Math.sin(m),Math.cos(m)],[[i*.4,0],[i*.4+.4,0],[i*.4+.4,1],[i*.4,1]],SHADE)}
 batter(-8.1,-6.1,-1.2,1.2,TOP,TOP+1.55,.06,PALE)
 // ---- 49 steps in five flights. Between them the wide blocks for sitting are two steps high
 let steps=(a0,a1,n,y,b0,b1,big)=>{let t=(a1-a0)/n;for(let i=0;i<n;i+=big){let m=Math.min(big,n-i),A=a0+i*t,top=y-i*RISE
   // a course of the picture is laid along each step, so no joint runs across it
   let v=.05+(i%5)*.48,shade=i%2?GREY:PALE,E=A+m*t
   quad([[A,top-m*RISE,b0],[A,top-m*RISE,b1],[A,top,b1],[A,top,b0]],[1,0,0],[[b0,v],[b1,v],[b1,v+.38],[b0,v+.38]],SHADE)
   if(i+m<n)quad([[A,top-m*RISE,b0],[E,top-m*RISE,b0],[E,top-m*RISE,b1],[A,top-m*RISE,b1]],[0,1,0],[[b0,v],[b0,v+.38],[b1,v+.38],[b1,v]],shade)
   if(big<2&&i%2<1&&i+1<n)for(let [b,s] of [[b0,-1],[b1,1]])flank(b,A,E,top-2*RISE,top-RISE,s,GREY)}}
 let deck=(a0,a1,y)=>level(y,a0,a1,-6.6,6.6,1,PALE)
 FLIGHTS.forEach(([a0,a1,n],i)=>{let y=landing(a0),w=i?6.6:5.5;if(i<4){for(let k of [-1,1])steps(a0,a1,n,y,k<0?-w:3.6,k<0?-3.6:w,2);steps(a0,a1,n,y,-3.6,3.6,1)}
  else{for(let k of [-1,1]){steps(a0,a1,n,y,k<0?-6.6:4.7,k<0?-4.7:6.6,2);steps(a0,a1,n,y,k<0?-4.7:2.9,k<0?-2.9:4.7,1);steps(a0,a1,n,y,k<0?-2.9:1.3,k<0?-1.3:2.9,2)}}
  let t=(a1-a0)/n;if(i<4)deck(a1-t,FLIGHTS[i+1][0],y-n*RISE)})
 for(let k of [-1,1]){let [b0,b1]=k<0?[-7.05,-6.6]:[6.6,7.05]
  FLIGHTS.slice(0,4).forEach(([,a1],i)=>{let y=landing(a1);slab(i?LIONS[i-1]+2:7.3,LIONS[i]-2,b0,b1,y-5,y+.42,PALE)})
  LIONS.forEach((a,i)=>{let y=landing(FLIGHTS[i+1][0]);slab(a-2.05,a+2.05,k*6.35-.8,k*6.35+.8,y-6,y+.72,GREY);slab(a-2.15,a+2.15,k*6.35-.9,k*6.35+.9,y+.72,y+.9,PALE)})}
 // the horseman's plinth
 batter(41.0,46.3,-1.6,1.6,FOOT-1,FOOT+.45,.05,GREY);batter(41.2,46.1,-1.42,1.42,FOOT+.45,FOOT+4.25,.14,PALE);slab(41.2,46.1,-1.42,1.42,FOOT+4.25,FOOT+4.6,PALE,true)
 // ---- walls along a line: the outer wall of the terrace is high on the outside and low on the inside
 let wall=(line,h,t,foot,col,cope)=>{let U=0;line.slice(1).forEach((r,i)=>{let [a0,b0]=back(...line[i]),[a1,b1]=back(...r),l=Math.hypot(a1-a0,b1-b0),x=(a1-a0)/l,z=(b1-b0)/l,s=t/2,y0=h(...line[i]),y1=h(...r),d=Math.min(foot(...line[i]),foot(...r)),e=s*.3
   let P=(k,o,y)=>[k?a1+x*e-z*o:a0-x*e-z*o,y,k?b1+z*e+x*o:b0-z*e+x*o]
   for(let k of [-1,1])quad([P(0,k*s,d),P(1,k*s,d),P(1,k*s,y1),P(0,k*s,y0)],[-z*k,0,x*k],[[U,d],[U+l,d],[U+l,y1],[U,y0]],col)
   quad([P(0,-s,y0),P(1,-s,y1),P(1,s,y1),P(0,s,y0)],[0,1,0],[[U,.05],[U+l,.05],[U+l,.4],[U,.4]],cope||col)
   for(let k of [0,1])quad([P(k,-s,d),P(k,s,d),P(k,s,k?y1:y0),P(k,-s,k?y1:y0)],[k?x:-x,0,k?z:-z],[[0,d],[t,d],[t,y1],[0,y1]],col)
   U+=l})}
 let low=(x,z)=>gnd(x,z)-1.2
 wall(TERRACE.slice(1,24),()=>FOOT+.55,.5,low,WARM,PALE);wall([...TERRACE.slice(25),TERRACE[0]],()=>FOOT-.02,.3,low,WARM);wall(GARDEN,(x,z)=>gnd(x,z)+.75,.45,low,WARM,PALE)
 for(let i=0;i<4;i++){let [a,b]=back(6872.4+i*1.6,4060-i*.6),y=gnd(...at(a,b));slab(a-.15,a+.15,b-.15,b+.15,y-.5,y+.8,PALE)} // posts keep cars off the terrace
 return {p,n,u,c,I}}
const picture=(w,h,fn)=>{let v=document.createElement('canvas');v.width=w;v.height=h;fn(v.getContext('2d'),w,h);let t=new T.CanvasTexture(v);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
let seed=11;const next=()=>(seed=seed*16807%2147483647)/2147483647
const speckle=(g,w,n,tones,a)=>{for(let i=0;i<n;i++){g.fillStyle=tones[i%tones.length];g.globalAlpha=a*next();g.fillRect(next()*w,next()*w,1+next()*2.5,1+next()*2.5)}g.globalAlpha=1}
const shape=(p,n,u,I,c)=>{let g=new T.BufferGeometry(),f=(v,s)=>new T.Float32BufferAttribute(v,s);g.setAttribute('position',f(p,3));g.setAttribute('normal',f(n,3));g.setAttribute('uv',f(u,2));if(c)g.setAttribute('color',f(c,3));g.setIndex(I);return g}
function still(g,m,far,shadow=true){let o=new T.Mesh(g,m);g.computeBoundingSphere();o.boundingSphere=g.boundingSphere.clone();o.userData.still=true;o.castShadow=shadow;o.receiveShadow=true;S.add(o);sectors.push([o,far]);return o}

function build(){
 let {p,n,u,c,I}=stones()
 let granite=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,envMapIntensity:.45,map:picture(1024,1024,(g,w)=>{let ch=w/5;g.fillStyle='#8f8674';g.fillRect(0,0,w,w)
  for(let r=0;r<5;r++){let cuts=[0,.36,.71].map(v=>(v+(r%2)*.19+next()*.04)*w);cuts.forEach((x,i)=>{let l=(cuts[i+1]??cuts[0]+w)-x,k=.95+next()*.1;g.fillStyle=`rgb(${197*k},${183*k},${158*k})`;for(let o of [0,-w])g.fillRect(x+o+2,r*ch+2,l-4,ch-4)})}
  speckle(g,w,30000,['#efe6d2','#6d6555','#c9a678','#a39a86'],.45)})})
 still(shape(p,n,u,I,c),granite,1).onBeforeRender=wake
 // the terrace, laid in broken red stone
 let q=TERRACE.map(v=>new T.Vector2(...v)),tri=T.ShapeUtils.triangulateShape(q,[]).flatMap(([a,b,c])=>{let [A,B,C]=[a,b,c].map(i=>TERRACE[i]);return (B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0])>0?[a,c,b]:[a,b,c]})
 let red=new T.MeshStandardMaterial({roughness:.95,envMapIntensity:.4,map:picture(512,512,(g,w)=>{g.fillStyle='#6f5b4a';g.fillRect(0,0,w,w);let s=[];for(let i=0;i<64;i++)s.push([(i%8+.15+.7*next())*w/8,((i>>3)+.15+.7*next())*w/8])
  for(let i=0;i<64;i++){let [x,y]=s[i],cell=[[-w/6,-w/6],[w/6,-w/6],[w/6,w/6],[-w/6,w/6]] // each stone is what lies nearest its own middle
   for(let [X,Y] of s)for(let ox of [-w,0,w])for(let oy of [-w,0,w]){let dx=X+ox-x,dy=Y+oy-y,l=Math.hypot(dx,dy);if(l<1||l>w/2)continue
    let side=v=>(v[0]*dx+v[1]*dy)/l-l/2+2.2,out=[];cell.forEach((v,k)=>{let o=cell[(k+1)%cell.length],a=side(v),b=side(o);if(a<=0)out.push(v);if(a*b<0){let t=a/(a-b);out.push([v[0]+(o[0]-v[0])*t,v[1]+(o[1]-v[1])*t])}});cell=out;if(!cell.length)break}
   let k=.85+.3*next(),tone=[[172,112,84],[184,128,98],[158,104,84],[176,140,112]][i%4];g.fillStyle=`rgb(${tone.map(v=>v*k)})`
   for(let ox of [-w,0,w])for(let oy of [-w,0,w]){g.beginPath();cell.forEach((v,j)=>g[j?'lineTo':'moveTo'](x+v[0]+ox,y+v[1]+oy));g.fill()}}
  speckle(g,w,9000,['#d9b79c','#5a4436','#a58670'],.35)})})
 still(shape(TERRACE.flatMap(([x,z])=>[x,FOOT,z]),TERRACE.flatMap(()=>[0,1,0]),TERRACE.flatMap(([x,z])=>[x/5.2,z/5.2]),tri),red,1,false)
 // ---- words cut in the stone, all on one picture: [a, middle b, foot, width, height, lines, share of the height per line]
 const WORDS=[[46.05,0,FOOT+1.7,2.3,1.75,['ENERGY','THE WORK OF','G F WATTS R A','AND BY HIM GIVEN','TO THE GENIUS OF','CECIL RHODES']],
  [-7.09,2.55,TOP+2.2,2.3,1.2,['TO THE SPIRIT','AND LIFE WORK OF','CECIL JOHN RHODES','1853']],[-7.09,-2.55,TOP+2.2,2.3,1.2,['WHO LOVED','AND SERVED','SOUTH AFRICA','1902']],
  [-6.08,0,TOP+.3,2.1,1.05,['THE IMMENSE AND BROODING SPIRIT','STILL SHALL QUICKEN AND CONTROL','LIVING HE WAS THE LAND AND DEAD','HIS SOUL SHALL BE HER SOUL']]]
 let cut={p:[],n:[],u:[],I:[]},words=picture(1024,1024,(g,w)=>{g.clearRect(0,0,w,w);g.textAlign='center';g.textBaseline='middle'
  WORDS.forEach(([a,b,y,W,H,lines],i)=>{let x=(i%2)*512,t=(i>>1)*512,s=512/W*H/lines.length;lines.forEach((l,j)=>{g.font=`600 ${s*.72}px Georgia, serif`;let Y=t+s*(j+.5);g.fillStyle='#ded3bd';g.fillText(l,x+256,Y+1.6,490);g.fillStyle='#4b4437';g.fillText(l,x+256,Y,490)})
   let k=cut.p.length/3;for(let [m,h] of [[-1,0],[1,0],[1,1],[-1,1]]){let [X,Z]=at(a+(i?0:.09-(y+h*H-FOOT-.45)*.0368),b-m*W/2);cut.p.push(X,y+h*H,Z);cut.n.push(OUT[0],0,OUT[1]);cut.u.push((x+256+m*256)/w,1-(t+(1-h)*512*H/W)/w)}cut.I.push(k,k+1,k+2,k,k+2,k+3)})})
 words.wrapS=words.wrapT=T.ClampToEdgeWrapping
 still(shape(cut.p,cut.n,cut.u,cut.I),new T.MeshStandardMaterial({map:words,transparent:true,depthWrite:false,roughness:.95,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),.12,false)
 // ---- what the car runs into
 let line=(...q)=>q.slice(1).forEach((r,i)=>solid(...q[i],...r,0))
 line(at(7.3,-7.05),at(7.3,-14.1),at(-8.2,-14.1),at(-8.2,14.1),at(7.3,14.1),at(7.3,7.05));for(let k of [-1,1])line(at(7.3,k*7.05),at(45.3,k*7.15))
 line(...TERRACE,TERRACE[0]);line(...GARDEN)
 figures()}

// ---------------------------------------------------------------- bronzes
// Walking and climbing collide with the triangles that are drawn. The bronzes are far too fine for that, so they are
// left out, as leaves are, and plain boxes stand in for them.
const FIGURES=[...LIONS.flatMap((a,i)=>[-1,1].map(k=>['lion',a,k*6.35,landing(FLIGHTS[i+1][0])+.9])),['horseman',43.6,0,FOOT+4.6],['bust',-7.2,0,TOP+1.55]]
function figures(){
 let boxes={lion:[[1.1,1.2,3],[.9,1.9,1,.75]],horseman:[[1,2.7,3],[.8,3.9,.6,-.2]],bust:[[1.8,.8,.8],[.7,1.6,.6]]},p=[],I=[]
 for(let [name,a,b,y] of FIGURES)for(let [w,h,d,o=0] of boxes[name]){let k=p.length/3;for(let H of [0,h])for(let [s,t] of [[1,-1],[1,1],[-1,1],[-1,-1]]){let [x,z]=at(a+o+s*d/2,b+t*w/2);p.push(x,y+H,z)}
  for(let i=0;i<4;i++){let j=(i+1)%4;I.push(k+i,k+4+i,k+4+j,k+i,k+4+j,k+j)}I.push(k+4,k+7,k+6,k+4,k+6,k+5)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(I)
 let others=CITY.solidSources,[x,z]=at(20,0),it=[{geometry:g,material:{},matrixWorld:null,userData:{still:true}},x,z,30];CITY.solidSources=(x,z)=>[...(others?.(x,z)||[]),...Math.hypot(x-it[1],z-it[2])<92?[it]:[]]}
function cast(){
 let read=Object.fromEntries(Object.entries(RHODES).map(([k,[n,P,Q,I]])=>{let b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;return [k,[n,new Int16Array(b(P)),new Int8Array(b(Q)),new Uint16Array(b(I))]]}))
 let N=FIGURES.reduce((s,[k])=>s+read[k][0],0),pos=new Float32Array(N*3),nor=new Float32Array(N*3),col=new Float32Array(N*3),ix=[],o=0,c=new T.Color(),dark=C3(0x20261c),green=C3(0x93a487),brown=C3(0x6b4c33),light=C3(0x9a7650)
 for(let [name,a,b,y] of FIGURES){let [n,P,Q,I]=read[name]
  for(let i=0;i<n;i++){let [s,h,t]=[0,1,2].map(k=>P[3*i+k]/8000),[ns,nh,nt]=[0,1,2].map(k=>Q[4*i+k]/127),open=Q[4*i+3]/254+.5,[x,z]=at(a+t,b-s),k=clamp((open-.45)/.5,0,1),j=3*(o+i)
   pos.set([x,y+h,z],j);nor.set([nt*OUT[0]+ns*OUT[1],nh,nt*OUT[1]-ns*OUT[0]],j)
   let run=.5+.5*sin((s+a)*19+sin(h*7+a)*2);if(name==='bust')c.copy(brown).lerp(light,k*(.4+.4*Math.max(0,nh))).multiplyScalar(.35+.65*k);else c.copy(dark).lerp(green,clamp(.12+.62*k+.2*nh+.16*run*(nh<.4?1:0),0,1))
   col.set([c.r,c.g,c.b],j)}
  for(let i of I)ix.push(o+i);o+=n}
 let g=new T.BufferGeometry();for(let [k,v] of [['position',pos],['normal',nor],['color',col]])g.setAttribute(k,new T.BufferAttribute(v,3));g.setIndex(ix);foliageSet.add(g)
 still(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.15,roughness:.6,envMapIntensity:.55}),.5)}
let asked=false
function wake(){if(asked)return;asked=true;let s=document.createElement('script');s.src='city/rhodes-data.js';s.onload=()=>setTimeout(cast,0);s.onerror=()=>{asked=false;s.remove()};document.head.append(s)}

// ---------------------------------------------------------------- the ground, the trees and the parked cars
// a road as pieces that share their corners, so that no gap opens between them where the ground bends
const strip=(line,w,k)=>{let side=line.map((q,i)=>{let a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/l*w/2,z=(b[1]-a[1])/l*w/2;return [[q[0]-z,q[1]+x],[q[0]+z,q[1]-x]]});return side.slice(1).map((q,i)=>[k,[side[i][0],q[0],q[1],side[i][1]]])}
const LOTS=[[[6765,4050],[6801,4061],[6811,4076],[6806,4096],[6796,4095],[6752,4075]],[[6835,4079],[6858,4082],[6861,4096],[6857,4120],[6843,4124],[6829,4088]],[[6852,4080],[6852.7,4076.4],[6861.5,4067],[6869.5,4059],[6879,4057.6],[6873.5,4072],[6865,4086]]]
const LAID=[[4,LOTS[2]], // the map has the car parks already, but not the way from there to the terrace
 ...strip(PATH,2.2,5),...LINKS.slice(0,4).flatMap(([w,p])=>strip(p,w+.6,0))]
const row=(a,b,n,r)=>Array.from({length:n},(_,i)=>[a[0]+(b[0]-a[0])*i/(n-1),a[1]+(b[1]-a[1])*i/(n-1),r])
const BAYS=[...row([6771,4073.4],[6797,4081.6],10,.29),...row([6774.5,4066.2],[6799,4074],9,.29+Math.PI),...row([6861,4082],[6862.6,4096],6,-1.45),...row([6838.5,4088],[6847,4090.5],4,.25)]
const PLANTS=[[6833,4052,3],[6836.5,4058,3.6],[6843,4060,2.6],[6848,4066,3.2],[6857,4068,3],[6849,4054,2.6],[6859,4056,3],[6866,4052,2.6],[6843,4009,3.4],[6851,4012,2.8],[6859,4014,3],[6866,4017,2.6],[6833,4010,4]]
const inside_=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>z)!==(p[j][1]>z)&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
const reach=(x,z,line)=>Math.min(...line.slice(1).map((q,i)=>{let [a,b]=line[i],u=q[0]-a,v=q[1]-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));return Math.hypot(x-a-t*u,z-b-t*v)}))
const taken=(x,z,m)=>{let [a,b]=back(x,z);return a>-10-m&&a<47&&Math.abs(b)<(a<8.5?15.5:8.5)+m||inside_(x,z,TERRACE)||reach(x,z,TERRACE)<1.5+m||reach(x,z,PATH)<1.5+m*.5||LOTS.some(p=>inside_(x,z,p))||reach(x,z,GARDEN)<.8||LINKS.some(([w,p])=>reach(x,z,p)<w/2+.8+m*.4)}
let built=false
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='south'||i!==13||j!==8&&j!==7&&j!==10||data.rhodes)return
 data.rhodes=true
 let box=[i*500,j*500,i*500+500,j*500+500],mine=([x,z])=>x>=box[0]&&x<box[2]&&z>=box[1]&&z<box[3]
 CITY.carve(data.ground,box,LAID)
 data.trees=data.trees.filter(([x,z,,h])=>!taken(x,z,2)&&!(x>6896&&x<7010&&Math.abs(z-4038)<20+(x-6896)*.5&&h>9)) // the view east is open
 data.lamps=data.lamps.filter(([x,z])=>!taken(x,z,0))
 for(let k of ['walls','things'])data[k]=(data[k]||[]).filter(r=>typeof r[0]!=='number'||!taken(r[0],r[1],0))
 let runs=[];for(let c of data.curbs){let run=[];for(let q of c){if(LOTS.some(p=>inside_(...q,p))||LINKS.some(([w,p])=>reach(...q,p)<w/2+.2)){if(run.length>1)runs.push(run);run=[]}else run.push(q)}if(run.length>1)runs.push(run)}
 data.curbs=runs
 if(j!==8)return
 data.B=data.B.filter(b=>{let x=b[2].reduce((s,q)=>s+q[0],0)/b[2].length,z=b[2].reduce((s,q)=>s+q[1],0)/b[2].length;return !taken(x,z,0)})
 data.trees.push(...PLANTS.filter(mine).map(([x,z,w])=>[x,z,7,w*.8,w]))
 data.cars=[...data.cars||[],...BAYS.map(([x,z,r],i)=>[x,z,r+(i%3?0:Math.PI),true])]
 if(!built){built=true;build()}})
}
