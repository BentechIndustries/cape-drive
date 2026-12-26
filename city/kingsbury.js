// Kingsbury Hospital in Claremont: the hospital, the old houses in its grounds, the medical suites, the parking garage, the
// car parks between the trees, Wilderness Road in front of it, and the two office blocks across that road.
// Outlines are those of the open map. Roofs, bays, lanes and trees were placed by eye after looking at aerial pictures, and
// the fronts after looking at them from the street. None of those pictures are in the game, and names are plain lettering
// without the hospital group's logo. Heights are estimates.
// Loaded after city/claremont-main.js, and applied when the square of the map arrives, so the tables can be made again by
// tools/city.py without losing anything here.
;(()=>{
const {grid,at3,ahead,aside,up,face,glazed,box_,turned,hip,look,mass,strip,flat,around,bar,wallsOf,level}=CITY.mason
const {PI,sin,cos,sqrt,hypot,round,min,max,abs,atan2,floor,ceil}=Math
// a runs east along Wilderness Road and b south into the grounds, from the north-west corner of the hospital
const G=grid(7725.3,7778.6,.9792,.2028),at=G.at,back=G.back
const BASE=23.7 // the pavement in front of the hospital
const inside_=(x,z,p)=>{let hit=false;for(let i=0,k=p.length-1;i<p.length;k=i++){let [u,v]=p[i],[a,b]=p[k];if((v>z)!=(b>z)&&x<(a-u)*(z-v)/(b-v)+u)hit=!hit}return hit}
const cm=q=>q.map(v=>round(v*100)/100),rect=(f,a0,a1,b0,b1)=>[f.at(a0,b0),f.at(a1,b0),f.at(a1,b1),f.at(a0,b1)].map(cm)
const size=p=>abs(p.reduce((n,[x,z],i)=>{let [u,v]=p[(i+1)%p.length];return n+x*v-u*z},0)/2)
const along=(p,step)=>p.flatMap(([x,z],i)=>{let [u,v]=p[(i+1)%p.length],n=max(1,ceil(hypot(u-x,v-z)/step));return Array.from({length:n},(_,k)=>[x+(u-x)*k/n,z+(v-z)*k/n])})
const highest=p=>max(...along(p,4).map(q=>gnd(...q)))

// ---------------------------------------------------------------- the lie of the land
// The grounds fall evenly from Harfield Road to Wilderness Road. The open height data has a mound here, which is the tops of
// the buildings and trees; at the two gates it climbs from the kerb. One row for each step of 14 m from west to east: the ground at Wilderness Road and at Harfield Road
const LAND=[[7624,26,27],[7638,26,27],[7652,25.5,27.6],[7666,25,28.1],[7680,24.5,28.3],[7694,24.27,28.2],[7708,24.25,27.9],[7722,24.26,27.6],[7736,24,27.1],[7750,24,26.8],[7764,23.85,26.5],[7778,23.85,26.3],[7792,23.7,26.2],[7806,23.4,26.3]]
for(let [x,low,high] of LAND)for(let z=x>7690&&x<7725?7776:7790;z<7860;z+=14)CITY.heights.push([x,z,low+(high-low)*((z-7776)/(7867-7776))**1.15])
// the street itself is nearly level in front of the hospital, and the way in lies a little higher than the drive round it
for(let [x,z,h] of [[7652,7762,24.8],[7666,7762,24.25],[7680,7762,23.87],[7694,7762,23.6],[7708,7762,23.4],[7722,7762,23.35],[7736,7762,23.6],[7750,7762,23.45],[7680,7776,24.4],[7736,7776,23.9],[7750,7776,23.72],[7764,7776,23.68],[7778,7776,23.7],[7792,7776,23.5],[7764,7762,23.35],[7778,7762,23.3],[7792,7762,23.2],[7722,7804,25.5],[7778,7804,25]])CITY.heights.push([x,z,h])

// ---------------------------------------------------------------- what lies on the ground
const ROAD=0,TAN=1,BRICK=2,PALE=3,TAR=4,EARTH=13,LAWN=7
// The open map has the middle of Wilderness Road a step too far north for its kerbs, which are six metres apart here. Cars
// stand along the southern one, so that is where the traffic leaves them room
{let road=CITY.areas.find(a=>a.name==='claremont')?.R.find(r=>r[0]==='Wilderness Road');if(road)road[2]=road[2].map(([x,z])=>x>7700?[x,z+.35]:[x,z])}
// The kerbs of Wilderness Road, from Wilderness Lane to the gate by the railway. The northern one stops for a side lane, for the
// cars in front of Library Square, and for the way into the parking of the Quadrant
const NORTH=[[[7593,7738.6],[7623,7744.7],[7637,7748.4],[7653.5,7752.4],[7656.4,7751.2],[7657.2,7748]],[[7661.5,7748],[7661.7,7752.3],[7673,7756.2],[7684,7757.7]],[[7717,7765.3],[7728,7767.6],[7740,7769.9],[7752.5,7772.3]],[[7766.3,7774.9],[7790,7780],[7800,7780.5],[7805,7782.5],[7809,7787],[7812.6,7791.8]]]
const SOUTH=[[7593,7746.9],[7617,7751.5],[7634,7755],[7663,7760.6],[7693,7767],[7712,7770.7],[7728,7773.9],[7745,7777],[7762,7780.2],[7772,7782.3],[7784,7785.2],[7796,7787.4],[7797.8,7788.4],[7804.5,7789],[7806.5,7790],[7806.6,7792],[7812.5,7793.2]]
// the piece of a line between two places on it, by x, and the southern kerb without the two gates, where it lies flush with the road
const between=(l,x0,x1)=>{let mid=(p,q,x)=>[x,p[1]+(q[1]-p[1])*(x-p[0])/(q[0]-p[0])],out=[];l.forEach((q,i)=>{let p=l[i-1];if(p)for(let x of [x0,x1])if((p[0]-x)*(q[0]-x)<0)out.push(mid(p,q,x));if(q[0]>=x0&&q[0]<=x1)out.push(q)});return out}
const RAISED=[[-1e9,7694],[7700.2,7709.6],[7718,7774.2],[7783.5,1e9]].map(q=>between(SOUTH,...q)),FLUSH=[[7694,7700.2],[7709.6,7718],[7774.2,7783.5]].map(q=>between(SOUTH,...q))
// the railing behind the pavement of Harfield Road, and the grounds behind it: whatever the tables put there goes
const HARFIELD=[[7557,7861.3],[7560,7861.5],[7623.6,7863.1],[7692,7865.7],[7765,7868],[7828,7869.9]]
const SITE=[[7588,7746.4],...SOUTH,[7825.5,7794.5],[7852,7838.5],[7830,7839],[7828,7869.9],...[...HARFIELD].reverse().slice(1),[7556.5,7857.5],[7556,7846],[7553.5,7846],[7556,7803],[7559,7790],[7581.5,7790]]
const STREET=[[7593,7735],[7637,7744.5],[7639,7741],[7656.8,7744.6],[7657.4,7748.8],[7661.4,7749.6],[7672,7747],[7676.9,7747.6],[7676.2,7751.3],[7724.2,7760.5],[7771.4,7764.4],[7771.3,7766.4],[7778.7,7767.9],[7779.4,7762.6],[7781.7,7762.3],[7786,7741],[7800,7752],[7813.5,7773],[7825.5,7794.5],...[...SOUTH].reverse()]
const LAID=[
 [TAN,[[7643,7797],[7653,7757.8],[7728,7773],[7716,7836],[7722,7836],[7756,7843],[7753,7857],[7752,7867.6],[7692,7865.7],[7641,7863.8],[7641,7852]]],
 [TAR,[[7557,7790],[7581.5,7790],[7643,7801],[7640,7809],[7620,7806],[7604,7803],[7561,7799],[7556,7846],[7553.5,7846]]],
 [TAR,[[7612,7852],[7640,7852],[7641,7863.8],[7612,7862.8]]],
 [BRICK,[[7748,7843],[7829,7839],[7828,7869.9],[7748,7867.5]]],[BRICK,[[7764,7832],[7812,7832],[7812,7850],[7760,7850]]],
 [BRICK,[[7618,7753],[7651,7759.5],[7642,7800],[7624,7796],[7612,7789]]], // the yard between numbers 14 and 16
 [BRICK,[[7593,7749.3],[7618.4,7754.6],[7612,7789],[7603,7790],[7603.7,7777.7],[7604.3,7774.6],[7598.9,7773.5],[7601.7,7759.8],[7593.8,7758]]],
 // the car park by the railway, with red brick along the building and in its corner, and the gravel outside its gate
 [EARTH,[[7806.3,7781.3],[7816.6,7782.2],[7825,7794.4],[7812.5,7793.2],[7809,7787]]],[6,[[7807,7783],[7816.4,7784],[7821,7792],[7812.8,7792.4],[7809.6,7787]]],[PALE,[[7806.6,7792],[7812.5,7793.2],[7815,7794],[7825,7795],[7852,7838.5],[7829,7838.8],[7808,7834]]],[BRICK,[[7806,7792.4],[7807.4,7794.6],[7817,7804.5],[7811.5,7805],[7807,7832],[7805,7832]]],[BRICK,[[7815,7794],[7824,7796.3],[7820.3,7798.8]]],
 [BRICK,[[7820.6,7832],[7822.6,7833.6],[7822.4,7839],[7820.2,7839]]],[BRICK,[[7831.3,7833.5],[7831.3,7838.8],[7827.6,7838.9],[7828.4,7835]]],
 // the delivery yard, the brick round the generators, and the bay for three cars
 [PALE,[[7770.5,7784],[7774.3,7784.8],[7775.2,7786],[7783.6,7787.7],at(60.6,8),at(48.2,8),at(48.2,-3.9)]],[BRICK,[[7783.6,7785.1],[7785.5,7785.6],[7796,7787.4],[7797.8,7788.4],[7797.4,7794],[7783.2,7791.6]]],[PALE,[[7797.8,7788.4],[7804.5,7789],[7806.5,7790],[7806.6,7797],[7797.2,7794.4]]],
 [PALE,[at(49,47.5),at(56.5,47.5),at(56,58.5),at(49.4,58.5)]],
 // lawns and beds under the trees
 [LAWN,[[7639.4,7813.8],[7645.6,7813.8],[7645.6,7826.4],[7639.4,7826.4]]],[LAWN,[[7664.6,7809],[7683,7809],[7683,7849],[7669,7849],[7654.5,7836],[7653.5,7828],[7657,7823.5]]],[EARTH,[[7643.4,7788],[7648.8,7789],[7647.6,7797.6],[7657.6,7800],[7662,7794],[7672,7796],[7670,7808],[7654,7806],[7653,7813.4],[7642.6,7812]]],[EARTH,[[7684.2,7768.8],[7688.4,7771.8],[7687.4,7779],[7684,7792.6],[7682.6,7794.2]]],
 // the trees between the two drives, with a few cars under them
 [EARTH,[[7695.6,7773],[7699.2,7772.6],[7709.4,7774.4],[7708.8,7777.4],[7697.6,7777.4],[7697.4,7784],[7698,7796],[7703.4,7797],[7702.4,7815],[7682,7817],[7682,7799.4],[7692.9,7799],[7692.9,7796.2],[7694.7,7793.7],[7695.9,7788.4],[7695,7782]]],
 [EARTH,[[7652,7850],[7663,7850],[7672.8,7854],[7672.8,7864.4],[7655,7864]]],[LAWN,[[7681,7852],[7699,7849],[7699,7865.4],[7681,7865]]],[LAWN,[[7723,7857],[7747,7860],[7747,7867],[7723,7866.4]]],[EARTH,[[7718,7782.2],[7721.2,7782.7],[7724.6,7783],[7721.7,7797.6],[7717.4,7796.6],[7715.8,7793.4],[7716.4,7789.7]]],[EARTH,[[7717.4,7806.4],[7720,7807],[7716.4,7826],[7712.2,7826.6]]],
 [LAWN,[[7757,7839],[7763,7840],[7762,7847],[7756,7846]]],[LAWN,[[7770.6,7840.6],[7775,7841],[7775,7847.5],[7769.8,7847]]],[EARTH,[at(-4.4,-4),at(48.2,-4),at(48.2,.8),at(.6,.8),at(.6,-1.8),at(-4.4,-1.8)]],
 [LAWN,[at(15.7,49),at(47,49),at(42.5,55.4),at(15.7,55.4)]],[BRICK,[at(-3,49.4),at(15.6,49.4),at(15.6,55.4),at(-3,55.4)]],
 [PALE,[[7716.4,7776.4],[7719.2,7776.6],[7718,7782.3],[7716.4,7789.7],[7715.7,7793.4],[7713.8,7793.2],[7714.8,7786]]], // the way for walkers beside the drive
 // the pavement on the hospital's side, with a path through the bed, and brick in front of number 20 and the houses west of it
 [TAR,[...SOUTH.slice(0,11),[7783.6,7787.7],[7775.2,7786],[7774.3,7784.8],[7770.5,7784],at(-4.6,-4),[7718.6,7775],[7709.4,7773.6],at(-16.6,-3.7),at(-26.2,-3.7),at(-26.8,-1.5),at(-31.6,-1.5),at(-32,-3.4),at(-39.8,-3.4),[7660,7762.9],[7593,7749.3]]],
 [BRICK,[at(-5.55,-4.4),at(-7,-4.4),at(-6.55,-3.75),at(-6.3,-3.05),at(-6.1,-2.35),at(-5.9,-1.45),at(-8.9,-1.45),at(-9.1,-.35),at(-4.2,-.3),at(-4.4,-1.6),at(-5.4,-2.4),at(-5.35,-3.1),at(-5.4,-3.7)]],[EARTH,[at(-39.6,-3.4),at(-32,-3.4),at(-31.8,-1.4),at(-39.2,-1.4)]],
 [PALE,[at(-61,-3.4),at(-57,-3.4),at(-57,-1.9),at(-61,-1.9)]],[BRICK,[at(-57,-5.5),at(-43.9,-5.5),at(-43.6,-1.9),[7670,7765.4],at(-57,-1.9)]],
 [EARTH,[at(-15.5,-2.5),at(-15.6,-3),at(-16.3,-3.4),at(-17.3,-4.25),at(-19.3,-4.35),at(-24.9,-4.35),at(-26.3,-3.6),at(-27,-2.4),at(-26.8,-1.5),at(-16.4,-1.5)]],[EARTH,[at(-31.8,-2.4),at(-33.1,-3.85),at(-34.8,-3.9),at(-43.9,-3.85),at(-43.7,-1.9),at(-39.7,-1.7),at(-32,-1.4)]],
 [EARTH,[at(-7,-4.35),at(-8.05,-4.45),at(-7.85,-2.1),at(-6.1,-2.1),at(-6.3,-3.05),at(-6.55,-3.75)]],[EARTH,[at(-2.6,-4.05),at(-5.55,-4.4),at(-5.4,-3.7),at(-5.35,-3.1),at(-5.4,-2.4),at(-2.6,-2.3)]],
 // across the road, from the west: a forecourt, the side lane, the cars and the drive of Library Square, and the Quadrant
 [PALE,[[7623,7742.6],[7637,7744.5],[7639,7741],[7656.8,7744.6],[7657.2,7748],[7656.4,7751.2],[7653.5,7752.4],[7637,7748.4],[7623,7744.7]]],[EARTH,[[7661.5,7748],[7672,7747],[7674,7751.4],[7670,7755.4],[7661.7,7752.3]]],
 [TAR,[[7674,7751],[7724.2,7760.5],[7722.6,7766.4],[7717,7765.3],[7684,7757.7],[7670,7755.4]]],[PALE,[[7706.6,7757.1],[7717,7759.1],[7716,7765.1],[7706.4,7762.9]]],[EARTH,[[7702.7,7756.4],[7706.6,7757.1],[7706.4,7762.9],[7702.5,7762]]],
 [TAR,[[7722.6,7766.4],[7724.2,7760.5],[7771.4,7764.4],[7771.3,7766.4],[7778.7,7767.9],[7780.6,7763.4],[7780.4,7777.9],[7766.3,7774.9],[7752.5,7772.3]]],[EARTH,[[7738.2,7767.8],[7746.4,7769.1],[7746.2,7770],[7738,7768.7]]],[EARTH,[[7747.4,7768.7],[7754.6,7770.4],[7754.4,7771.3],[7747.3,7770.1]]],
 [TAR,[[7780.6,7763.4],[7788.1,7761],[7799.4,7777.4],[7800,7780.5],[7790,7780],[7780.4,7777.9]]],[TAR,[[7799.4,7777.4],[7808.5,7771.2],[7816.6,7782.2],[7806.3,7781.3],[7800,7780.5]]],
 [ROAD,[...NORTH.flat(),...[...SOUTH].reverse()]]]
// CITY.carve lays convex pieces, so everything goes to it in triangles
const pieces=p=>T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]).map(t=>t.map(i=>p[i]))

// ---------------------------------------------------------------- parts of buildings
const WHITE=0xe9e5d9,SHADE=0xc9c4b7,CREAM=0xe9e2d0,METAL=0xb3bfbc,PALEROOF=0xe3e6e4,GREY=0x9fa3a4,SLATE=0x84908a,SLATES=0xb4b8aa,CONCRETE=0xa9a59b,FRAMES=0x5f6a73,DARK=0x33383b,BLACK=0x232627,GREEN=0x4f7f68,STEEL=0x9aa4a6,LOUVRE=0xb0b2ac,NAVY='#1f3462'
const FLAT=[1,1,1,1],SLAB=[.5,.3,0,0],SITEWORK=[] // [x, z, reach, draw]: things that are only there close by
let close=false // things drawn for close by go into 'trim', the only kind that is drawn there
const bin=kind=>close?'trim':kind,near=(x,z,r,draw)=>SITEWORK.push([x,z,r,()=>{close=true;try{draw()}finally{close=false}}])
// on a wall seen from outside, whose grid g has a along it and b into the building: a flat patch, a window, and a block from
// b0 to b1, which is in front of the wall where b is below 0
const patch=(g,a0,a1,y0,y1,colour,{out=.02,type=8,kind='trim',win}={})=>face(bin(kind),[[a0,y0],[a1,y0],[a1,y1],[a0,y1]].map(([a,y])=>at3(g,a,-out,y)),ahead(g,-1),colour,type,win??(kind==='trim'&&type===8?FLAT:NOWIN))
const pane=(g,a0,a1,y0,y1,nx=1,ny=1,{out=.04,frame=DARK,bar=.05,kind='trim'}={})=>glazed(kind,[[a0,y0],[a1,y0],[a1,y1],[a0,y1]].map(([a,y])=>at3(g,a,-out,y)),ahead(g,-1),nx,ny,frame,bar)
const slab=(g,a0,a1,b0,b1,y0,y1,colour,kind='trim',type=8)=>box_(bin(kind),g,(a0+a1)/2,(b0+b1)/2,y0,abs(a1-a0),y1-y0,abs(b1-b0),colour,type)
const poly=(g,b,pts,out,colour,{type=8,kind='trim'}={})=>face(kind,pts.map(([a,y])=>at3(g,a,b,y)),out,colour,type,kind==='trim'&&type===8?FLAT:NOWIN)
const rod=(f,p,q,w,colour)=>bar(at3(f,...p),at3(f,...q),w,colour)
const post=(f,a,b,y0,y1,r,colour,n=8,kind='trim')=>{let [x,z]=f.at(a,b);turned(bin(kind),x,z,[[r,y0],[r,y1]],n,colour)}
// a sash or casement in a frame that stands a little out of the wall, with a sill
function sash(g,a,y,w,h,{nx=2,ny=2,frame=WHITE,trim=frame,sill=true,kind='trim'}={}){
 slab(g,a-w/2-.1,a+w/2+.1,-.06,0,y-.08,y+h+.1,trim);pane(g,a-w/2,a+w/2,y,y+h,nx,ny,{out:.075,frame,kind});if(sill)slab(g,a-w/2-.2,a+w/2+.2,-.16,0,y-.2,y-.08,trim)}
// a floor, a flight or the wall beside it, t thick, that goes from [a, y] to [a, y] between b0 and b1
function sloped(f,[a0,y0],[a1,y1],b0,b1,t,colour,kind='trim'){let P=(a,b,y)=>at3(f,a,b,y),plain=kind==='trim'?FLAT:NOWIN,s=a1>a0?1:-1
 face(kind,[P(a0,b0,y0),P(a1,b0,y1),P(a1,b1,y1),P(a0,b1,y0)],up,colour,8,plain);face(kind,[P(a0,b0,y0-t),P(a1,b0,y1-t),P(a1,b1,y1-t),P(a0,b1,y0-t)],[0,-1,0],colour,8,plain)
 for(let [b,o] of [[b0,-1],[b1,1]])face(kind,[P(a0,b,y0-t),P(a1,b,y1-t),P(a1,b,y1),P(a0,b,y0)],ahead(f,o),colour,8,plain);for(let [a,y,o] of [[a0,y0,-s],[a1,y1,s]])face(kind,[P(a,b0,y-t),P(a,b1,y-t),P(a,b1,y),P(a,b0,y)],aside(f,o),colour,8,plain)}
// a wall from the ground up to y, and a moulding or parapet round a rectangle
const upright=(g,h,y0,y1,colour,type=8)=>patch(g,-h,h,y0,y1,colour,{kind:'shell',out:0,type})
const band=(f,a0,a1,b0,b1,y0,y1,out,colour,sides=[0,1,2,3],kind='trim')=>wallsOf(f,a0,a1,b0,b1).forEach(({g,l},i)=>sides.includes(i)&&slab(g,-l/2-out,l/2+out,-out,.05,y0,y1,colour,kind))
const parapet=(f,a0,a1,b0,b1,y0,y1,colour,t=.25)=>{for(let {g,l} of wallsOf(f,a0,a1,b0,b1))slab(g,-l/2,l/2,0,t,y0,y1,colour,'shell')}
// the rail of a stair or a deck: a top bar, a lower one and posts, from p to q as [a, b, y] at the floor
function rail(f,p,q,{h=1,colour=STEEL,every=1.6,w=.06,rows=2}={}){
 let l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/every)),o=(k,y)=>[0,1,2].map(i=>p[i]+(q[i]-p[i])*k+(i===2?y:0))
 for(let i=0;i<rows;i++)rod(f,o(0,h*(1-i/rows)),o(1,h*(1-i/rows)),i?w*.7:w,colour);for(let i=0;i<=n;i++)rod(f,o(i/n,-.1),o(i/n,h),w,colour)}
const pickets=(f,p,q,h,colour,step=.16)=>{let l=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(l/step)),o=(k,y)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k,p[2]+(q[2]-p[2])*k+y];rod(f,o(0,h),o(1,h),.09,colour);rod(f,o(0,.1),o(1,.1),.07,colour);for(let i=0;i<n;i++)rod(f,o((i+.5)/n,.1),o((i+.5)/n,h),.045,colour)}
function board(text,g,a,y,w,h,ink,ground=null,out=.06,fill=.7,turn=0){ // plain letters on a board, or straight on the wall without one
 let c=document.createElement('canvas');c.width=1024;c.height=max(48,round(1024*h/w));let k=c.getContext('2d')
 let rows=[text].flat().map(t=>typeof t==='string'?{t}:t),s=c.height/rows.length;if(ground){k.fillStyle=ground;k.fillRect(0,0,c.width,c.height)}
 rows.forEach(({t,on,left,own},i)=>{if(on){k.fillStyle=on;k.fillRect(0,s*i,c.width,s)}k.fillStyle=own||ink;k.textAlign=left?'left':'center';k.textBaseline='middle';k.font=`600 ${round(s*fill)}px Arial`;k.fillText(t,left?44:512,s*(i+.54),940)})
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 let o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,transparent:!ground,alphaTest:ground?0:.3,roughness:.6})),n=ahead(g,-1);o.position.set(...at3(g,a,-out,y));o.rotation.set(0,atan2(n[0],n[2]),turn,'YXZ');o.userData.solid=false;plaques.add(o)}
const solid=(f,a0,a1,b0,b1,r=.1)=>rect(f,a0,a1,b0,b1).forEach((p,i,q)=>furniture.push([...p,...q[(i+1)%4],r,false]))
// a long stone from p to q, w wide and h high, that follows the ground at both ends, and a row of them about l long along a line
const kerbstone=(p,q,w,h,c)=>{let l=hypot(q[0]-p[0],q[1]-p[1]),n=[-(q[1]-p[1])/l,(q[0]-p[0])/l],t=[n[1],-n[0]],P=(o,s,y)=>{let x=o[0]+s*w/2*n[0],z=o[1]+s*w/2*n[1];return [x,gnd(x,z)+y,z]}
 face('trim',[P(p,-1,h),P(q,-1,h),P(q,1,h),P(p,1,h)],up,c,8,FLAT);for(let s of [-1,1])face('trim',[P(p,s,-.25),P(q,s,-.25),P(q,s,h),P(p,s,h)],[n[0]*s,0,n[1]*s],c,8,FLAT);for(let [o,s] of [[p,-1],[q,1]])face('trim',[P(o,-1,-.25),P(o,1,-.25),P(o,1,h),P(o,-1,h)],[t[0]*s,0,t[1]*s],c,8,FLAT)}
const stones=(line,l,w,h,tints)=>line.slice(1).forEach((q,i)=>{let p=line[i],d=hypot(q[0]-p[0],q[1]-p[1]),n=max(1,round(d/l)),o=k=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k];for(let k=0;k<n;k++)kerbstone(o(k/n+.012/d),o((k+1)/n-.012/d),w,h,tints[floor(hash(k+q[0],i)*tints.length)])})
const turnedTo=(x,z,n)=>grid(x,z,-n[1],n[0]) // a grid at x, z whose front faces the way of n

// ---------------------------------------------------------------- the main building
// Three storeys of off-white plaster over a half basement, the third in a mansard of pale slates, with white gables and flat
// dormers in it. The four sides are alike, in bays of 6.6 m counted from the middle of each
const [A0,A1,B0,B1]=[-.1,48,.6,48.7],FLOOR1=1.7,FLOOR2=5.35,EAVES=9.68,BREAK=11,TOP=13.75,BAY=6.6
// how far out in front of the wall the slates are at the height y, on the long sides (0) and at the two ends (1)
const LEAN=[[.4,.25,-.9],[.65,.5,-1.28]],lean=(t,y)=>{let [p,q,r]=LEAN[t];return y<BREAK?p+(q-p)*(y-EAVES)/(BREAK-EAVES):q+(r-q)*(y-BREAK)/(TOP-BREAK)}
// two windows on both sides of a white pier. Their slatted shutters slide in front of the wall: slid says how far in the left and
// the right one have been pushed, deep how much farther down the glass goes
function bayWindows(g,c,y,{slid=[0,0],deep=0}={}){
 for(let s of [-1,1]){let a=c+s*(2.475-slid[s<0?0:1]);pane(g,c+s*.12,c+s*1.86,y+1-deep,y+2.48,2,1,{kind:'shell'});patch(g,a-.52,a+.52,y+.98,y+2.5,LOUVRE,{type:6,out:.09});for(let t of [-1,1])slab(g,a+t*.52-.03,a+t*.52+.03,-.11,0,y+.95,y+2.53,WHITE)}
 slab(g,c-.12,c+.12,-.06,0,y+.9-deep,y+2.5,WHITE);slab(g,c-2,c+2,-.08,0,y+.9-deep,y+1-deep,WHITE)}
// under the string course: a field in shade with two pale ones in it, whose upper corners go up in steps, and a ledge
function fields(g,c){patch(g,c-3.06,c+3.06,4.42,5.21,SHADE,{out:.015});for(let s of [-1,1])for(let [i,y0,y1] of [[0,4.42,4.56],[.12,4.56,4.7],[.27,4.7,4.86]])patch(g,c+s*(.17+i),c+s*(2.95-i),y0,y1,WHITE,{out:.03});slab(g,c-3.08,c+3.08,-.07,0,4.21,4.42,SHADE)}
const GABLE=[10.43,13.96],HALF=BAY/2,wide_=y=>HALF*(GABLE[1]-y)/(GABLE[1]-GABLE[0]) // a gable: its lower corners, its tip, and half its width at y
function gable(g,c,t){ // deep boards in front of a white wall that stands back, under a little roof of slates
 let P=(a,b,y)=>at3(g,c+a,b,y),[y0,y1]=GABLE,F=t?-1:-.8,R=.28,D=.5,cut=y1-D-.2*(y1-y0)/HALF
 face('shell',[P(-HALF,R,EAVES),P(HALF,R,EAVES),P(HALF,R,y0-D),P(.2,R,cut),P(-.2,R,cut),P(-HALF,R,y0-D)],ahead(g,-1),WHITE);face('trim',[P(-.2,F,cut),P(.2,F,cut),P(.2,R,cut),P(-.2,R,cut)],[0,-1,0],0xf6f4ee,8,FLAT);face('trim',[P(-.22,F,cut),P(.22,F,cut),P(0,F,y1-.02)],ahead(g,-1),WHITE,8,FLAT)
 for(let s of [-1,1]){
  glazed('shell',[P(s*.13,R-.04,10.35),P(s*1.93,R-.04,10.35),P(s*1.93,R-.04,11.17),P(s*1,R-.04,12.02),P(s*.13,R-.04,12.02)],ahead(g,-1),2,2,FRAMES,.06)
  face('shell',[P(s*HALF,F,y0),P(0,F,y1),P(s*.2,F,cut),P(s*HALF,F,y0-D)],ahead(g,-1),WHITE) // the board
  face('shell',[P(s*HALF,F,y0-D),P(s*.2,F,cut),P(s*.2,R,cut),P(s*HALF,R,y0-D)],[-g.ux*s,-1,-g.uz*s],WHITE) // and what is behind it
  face('shell',[P(s*HALF,F-.03,y0+.02),P(0,F-.03,y1+.02),P(0,2.1-LEAN[t][2]*.5,y1-.26),P(s*HALF,.7,y0+.02)],[g.ux*s*(y1-y0),HALF,g.uz*s*(y1-y0)],SLATES,11,SLAB)
  slab(g,c+s*HALF-.26,c+s*HALF+.26,F+.04,R,EAVES+.17,y0-.03,WHITE)}}
function dormer(g,c,t){ // the flat ones towards the corners: dark glass level with the foot of the slates, which come forward over it and beside it
 let P=(a,b,y)=>at3(g,c+a,b,y),F=-LEAN[t][0]-.02,S=y=>-lean(t,y),w=2.15,y0=EAVES,y1=11.74,y2=12.55
 for(let s of [-1,1]){pane(g,c+s*.12,c+s*1.8,10.08,y1-.04,2,1,{out:.03-F,kind:'shell'});face('shell',[P(s*1.8,F,y0),P(s*w,F,y0),P(s*w,F,y1),P(s*1.8,F,y1)],ahead(g,-1),SLATES,11,SLAB);face('shell',[P(s*w,F,y0),P(s*w,F,y1),P(s*w,S(y2),y2),P(s*w,S(BREAK)+.1,BREAK)],aside(g,s),SLATES,11,SLAB)}
 patch(g,c-1.85,c+1.85,y0,y1,0x4d5552,{out:.01-F});slab(g,c-.12,c+.12,F-.05,F+.1,y0,y1,WHITE);face('shell',[P(-w,F-.06,y1-.03),P(w,F-.06,y1-.03),P(w,S(y2),y2),P(-w,S(y2),y2)],[ahead(g,-1)[0],1,ahead(g,-1)[2]],SLATES,11,SLAB)}
// The open white stairs at the corners. k counts from the middle of the front: from each landing a flight goes out to the corner
// between a solid parapet and a grey wall, and comes back in behind that wall. s says on which side this is
const STAIR={inner:16.55,bend:19.15,foot:22,end:22.65,corner:23.62,pier:23.49,deep:1.2,levels:[9.5,5.45,FLOOR1]}
function cornerStair(g,h,s){
 let {inner,bend,foot,end,corner,pier,deep,levels}=STAIR,O=-1.75,I=-1.6,W=-1.02,V=-.87,q=k=>s*k,BEHIND=0xbdb8ac,DOOR=0x8f887c
 let para=(k,y,j,v,lo=.25,hi=.68,c=WHITE)=>sloped(g,[q(k),y+hi],[q(j),v+hi],O,I,lo+hi,c,'shell'),bars=(p,r,h_=.33)=>rail(g,[q(p[0]),p[1],p[2]],[q(r[0]),r[1],r[2]],{h:h_,rows:2,every:1.3,w:.05,colour:PALEROOF})
 let run=(p,r,y)=>{let A=g.at(q(p[0]),p[1]),B=g.at(q(r[0]),r[1]);slab(grid(...A,B[0]-A[0],B[1]-A[1]),0,hypot(B[0]-A[0],B[1]-A[1]),-.07,.07,y-.25,y+.68,WHITE,'shell')}
 // the hollow behind them, the pier at the corner of the building, and the grey wall between the flights
 patch(g,q(inner),q(pier),-6,8.76,BEHIND,{kind:'shell',out:-deep});face('shell',[at3(g,q(inner),0,-6),at3(g,q(inner),deep,-6),at3(g,q(inner),deep,8.76),at3(g,q(inner),0,8.76)],aside(g,s),BEHIND);face('shell',[at3(g,q(inner),0,8.76),at3(g,q(pier),0,8.76),at3(g,q(pier),deep,8.76),at3(g,q(inner),deep,8.76)],[0,-1,0],BEHIND)
 slab(g,q(pier),q(h-.01),0,deep,-6,8.8,WHITE,'shell');slab(g,q(pier-.08),q(h+.2),-.2,deep,5.2,5.4,WHITE)
 for(let [b,o] of [[W,-1],[V,1]])poly(g,b,[[q(18.9),-1],[q(21.95),-1],[q(21.95),7.42],[q(bend),9.4],[q(18.9),9.4]],ahead(g,o),0xa3a097,{kind:'shell'});for(let [k,y] of [[18.87,9.4],[21.98,7.4]])slab(g,q(k)-.04,q(k)+.04,W-.01,V+.01,-1,y,0xcac6bc)
 for(let i=0;i<2;i++){let y=levels[i],e=levels[i+1],m=(y+e)/2
  sloped(g,[q(inner),y],[q(bend),y],I,i?deep:-.6,.25,GREY,'shell');sloped(g,[q(bend),y],[q(foot),m],I,W,.25,GREY,'shell');sloped(g,[q(foot),m],[q(bend),e],V,.25,.25,GREY,'shell')
  let floor_=[[foot,deep],[foot,I],[end,I],[corner,-.8],[corner,deep]];for(let [v,n,c] of [[m,up,GREY],[m-.24,[0,-1,0],WHITE]])face('shell',floor_.map(([k,b])=>at3(g,q(k),b,v)),n,c)
  para(inner,y,bend,y);para(bend,y,foot,m);para(foot,m,end,m);run([end,(O+I)/2],[corner,-.8],m);run([corner,-.8],[corner,0],m);run([inner+.07,O],[inner+.07,0],y)
  let b=(O+I)/2,t=.68;bars([inner,b,y+t],[bend,b,y+t]);bars([bend,b,y+t],[foot,b,m+t]);bars([foot,b,m+t],[end,b,m+t]);bars([end,b,m+t],[corner,-.8,m+t])
  slab(g,q(22.9)-.13,q(22.9)+.13,-.5,-.24,m-.3,m-.23,0xfff3cf);slab(g,q(18)-.13,q(18)+.13,-.5,-.24,y-.3,y-.23,0xfff3cf)
  let d=levels[i+1];patch(g,q(inner+.4),q(inner+1.45),d,d+2.05,DOOR,{out:.03-deep});patch(g,q(inner+.7),q(inner+1.1),d+1.35,d+1.55,WHITE,{out:.045-deep})}
 // the door out of the roof storey, cut into the slates
 slab(g,q(inner+.25),q(inner+1.6),-.5,1.2,9.5,11.7,SLATES,'shell');patch(g,q(inner+.4),q(inner+1.45),9.6,11.5,DOOR,{out:.52})
 // the lowest landing over a dark hollow, and the steps down to the corner
 let c=0xd2cdc0,f=levels[2],n=7,k0=bend+.04,run_=(21.95-k0)/n,b=(O+I)/2;para(inner,f,k0,f,.5,.61,c);para(k0,f,21.95,.43,.5,.61,c);sloped(g,[q(inner),f],[q(k0),f],I,deep,.3,GREY,'shell');slab(g,q(inner)-.07,q(inner)+.07,O,0,f-.5,f+.61,c,'shell')
 for(let i=0;i<n;i++)slab(g,q(k0+i*run_),q(k0+(i+1)*run_),I,W,-.6,f-(i+1)*(f-.43)/n,CONCRETE);patch(g,q(inner+.12),q(21.2),-1,1.2,BLACK,{out:1.03})
 bars([inner,b,f+.61],[k0,b,f+.61],.45);bars([k0,b,f+.61],[21.95,b,1.04],.45);bars([21.95,b,1.04],[22.6,b,1.04],.45);for(let u of [.02,.09])rod(g,[q(inner),O-.03,f-.17-u],[q(k0),O-.03,f-.17-u],.035,0x55595a),rod(g,[q(k0),O-.03,f-.17-u],[q(21.95),O-.03,.26-u],.035,0x55595a)
 patch(g,q(21.99),q(22.9),0,3.2,0x3c3e3e,{out:.03-deep})}
// the shutters of the ground floor as they stood, bay by bay from the west
const SLID=[[0,0],[0,.35],[.6,1.05],[1,0],[1.15,1.5]]
function main(){
 level(BASE)
 for(let {g,l,i} of wallsOf(G,A0,A1,B0,B1).map((w,i)=>({...w,i}))){let h=l/2,ends=i<2,t=ends?0:1,o=t?.2:0,oo=t?0:.2,q=ends?STAIR.inner:h,seen=c=>i!==3||c<-17
  upright(g,q,-6,FLOOR1,WHITE);upright(g,q,FLOOR1,EAVES,WHITE)
  slab(g,-q,q,-.1,0,FLOOR1,FLOOR1+.15,WHITE);slab(g,-q,q,-.14,0,5.21,5.36,WHITE)
  for(let [y0,y1,d] of [[8.75,8.95,.22],[8.98,9.2,.38]])slab(g,-h-d-oo,h+d+oo,-d-o,0,y0,y1,WHITE);slab(g,-h-.65-oo,h+.65+oo,-.65-o,.35,9.22,EAVES,WHITE,'shell')
  for(let c of [.5,1.5,2.5].flatMap(k=>[-k*BAY,k*BAY]))if(seen(c)){slab(g,c-.22,c+.22,-.1,0,FLOOR1,8.8,WHITE,'shell');slab(g,c-.22,c+.22,-.22,0,5.1,5.37,WHITE);{let [x,z]=g.at(c,-.22),y=(5.1+5.37)/2;for(let e of [[[-.17,-.11],[.17,-.11]],[[.17,-.11],[.17,.11]],[[.17,.11],[-.17,.11]],[[-.17,.11],[-.17,-.11]]])face('trim',[at3(g,c+e[0][0],-.225,y+e[0][1]),at3(g,c+e[1][0],-.225,y+e[1][1]),at3(g,c,-.32,y)],ahead(g,-1),SHADE,8,FLAT)}}
  for(let k=-2;k<=2;k++){let c=k*BAY;if(!seen(c))continue;if(i!==2||k){bayWindows(g,c,FLOOR1,i?{}:{slid:SLID[k+2]});fields(g,c)}bayWindows(g,c,FLOOR2,{deep:k*k>3&&ends?.35:0});patch(g,c-3.05,c+3.05,7.92,8.28,SHADE,{out:.03});patch(g,c-.95,c+.95,.5,1.2,DARK,{type:6})}
  if(!i){for(let [a0,a1] of [[.35,1.98],[-1.55,0],[-8.65,-7.95]])patch(g,a0,a1,4.5,4.84,0xb9b8b0,{type:6,out:.05}) // vents, two hoods and the boxes of air conditioners
   for(let c of [9.15,-2.55]){slab(g,c-.38,c+.38,-.2,0,3.55,4.15,WHITE);face('trim',[at3(g,c-.38,-.2,4.15),at3(g,c+.38,-.2,4.15),at3(g,c+.38,-.55,3.6),at3(g,c-.38,-.55,3.6)],[ahead(g,-1)[0],.6,ahead(g,-1)[2]],WHITE,8,FLAT);for(let s of [-1,1])face('trim',[at3(g,c+s*.38,-.2,4.15),at3(g,c+s*.38,-.55,3.6),at3(g,c+s*.38,-.2,3.55)],aside(g,s),WHITE,8,FLAT)}
   for(let [c,y] of [[-4.05,2.1],[16.1,2.15]])slab(g,c-.4,c+.4,-.42,-.06,y,y+.6,PALEROOF),slab(g,c-.22,c+.22,-.44,-.42,y+.1,y+.5,GREY);slab(g,-13.9,-13.3,-.62,-.44,EAVES,EAVES+.5,PALEROOF);slab(g,11.4,12,-.62,-.44,EAVES,EAVES+.5,PALEROOF)}
  if(!ends)for(let s of [-1,1])if(seen(s*20.2)){let c=s*20.2;for(let y of [FLOOR1,FLOOR2]){if(i===3)for(let u of [-1,1])sash(g,c+u*1,y+1,1.6,1.48,{nx:2,ny:1,frame:DARK,trim:WHITE});else{sash(g,c,y+1,1.7,1.48,{nx:2,ny:1,frame:DARK,trim:WHITE});for(let u of [-1,1])patch(g,c+u*1.05,c+u*1.95,y+.95,y+2.52,LOUVRE,{type:6,out:.07})}}}
  for(let k=-1;k<=1;k++)gable(g,k*BAY,t);for(let s of [-1,1]){dormer(g,s*2*BAY,t);if(!ends)dormer(g,s*20.1,t)}
  // the slates: steep at the foot, then a little less, in the pieces that the gables leave
  let S=(k,y)=>at3(g,k,-lean(t,y),y),n=ahead(g,-1),low=[n[0],.12,n[2]],high=[n[0],.42,n[2]],edge=y=>h+lean(1-t,y)
  for(let s of [-1,1]){let a=y=>s*(BAY+wide_(y)),j=s*HALF,e=HALF-wide_(BREAK),u=HALF-wide_(TOP)
   face('shell',[S(s*edge(EAVES),EAVES),S(s*1.5*BAY,EAVES),S(a(BREAK),BREAK),S(s*edge(BREAK),BREAK)],low,SLATES,11,SLAB);face('shell',[S(s*edge(BREAK),BREAK),S(a(BREAK),BREAK),S(a(TOP),TOP),S(s*edge(TOP),TOP)],high,SLATES,11,SLAB)
   face('shell',[S(j,GABLE[0]),S(j+e,BREAK),S(j-e,BREAK)],low,SLATES,11,SLAB);face('shell',[S(j-e,BREAK),S(j+e,BREAK),S(j+u,TOP),S(j-u,TOP)],high,SLATES,11,SLAB)}
  slab(g,-edge(TOP),edge(TOP),-lean(t,TOP)-.06,-lean(t,TOP)+.12,TOP-.05,TOP+.06,0x59645f)
  if(ends)for(let s of [-1,1])cornerStair(g,h,s)}
 // the low roof of pale sheets, up to the plant in the middle
 let [p,r]=[1.28,.9],R=[[A0+p,B0+r,TOP],[A1-p,B0+r,TOP],[A1-p,B1-r,TOP],[A0+p,B1-r,TOP]],Q=[[13,14.5,15.55],[34.5,14.5,15.55],[34.5,35.5,15.55],[13,35.5,15.55]]
 for(let i=0;i<4;i++){let j=(i+1)%4;face('shell',[R[i],R[j],Q[j],Q[i]].map(p=>at3(G,...p)),up,0xc3cecb,21);rod(G,[...R[i].slice(0,2),TOP+.06],[...Q[i].slice(0,2),15.62],.34,PALEROOF)}
 mass(G,13,19.5,14.5,35.5,15,16.6,PALEROOF,{top:null});for(let s of [-1,1])face('shell',[[16.25+s*3.4,14.3,16.5],[16.25+s*3.4,35.7,16.5],[16.25,35.7,17.3],[16.25,14.3,17.3]].map(p=>at3(G,...p)),[s*G.ux,4,s*G.uz],0xf2f3f1,21)
 for(let [b,s] of [[14.3,-1],[35.7,1]])poly(G,b,[[12.85,16.5],[19.65,16.5],[16.25,17.3]],ahead(G,s),PALEROOF)
 mass(G,19.5,27.5,14.5,35.5,15,15.6,GREY,{top:0xb4bfbd});mass(G,27.5,34.5,14.5,35.5,15,16.4,GREY,{top:0xa9b3b2})
 for(let [a,b,w,d,y,h,c] of [[16,13.2,6,1.3,14.6,1.6,STEEL],[16,36.9,6,1.3,14.6,1.6,STEEL],[22,17,1.6,1.6,15.6,1.3,PALEROOF],[24.6,16.6,1.4,1.4,15.6,1.6,GREY],[23.4,34,5,1,15.6,1.1,PALEROOF],[27.5,20,.7,9,15.6,1.2,PALEROOF],[27.5,31,.7,7,15.6,1.2,PALEROOF],[35.4,17,1.1,9,14.8,1.5,DARK]])slab(G,a-w/2,a+w/2,b-d/2,b+d/2,y,y+h,c,'shell')
 entrance()}
// the way in, on the west side: glass doors between grey columns under a flat roof that runs out to the drive
function entrance(){
 let g=look(G,A0,24.65,2),y=gnd(...at(-1,24.65))-BASE
 slab(g,-3.1,3.1,-.12,0,y+3.45,5.4,WHITE,'shell');patch(g,-3.1,3.1,y-1,y+3.45,DARK,{kind:'shell',out:.05});pane(g,-3,3,y+.05,y+2.5,6,1,{out:.1,frame:STEEL,kind:'shell'});pane(g,-3,3,y+2.5,y+3.4,6,1,{out:.1,frame:STEEL,kind:'shell'})
 for(let s of [-1,1]){post(g,s*2.4,-1.1,y-.5,y+3.4,.24,GREY);let [x,z]=g.at(s*2.4,-1.1);furniture.push([x,z,x,z,.24,false])}
 slab(g,-3.4,3.4,-2.6,.05,y+3.35,y+3.75,PALEROOF,'shell');patch(g,-1.4,1.4,y+3.76,y+4.3,WHITE,{out:2.5});board('MAIN ENTRANCE',g,0,y+3.55,3.2,.3,NAVY,null,2.63)}

// ---------------------------------------------------------------- the delivery yard, and the newer block of grey plaster
const DOCK=0xc6c0b3,PANEL=0x6d7178
function dock(){ // a ledge under the first floor, two bands of plaster with a wall set back between them, and a dark box of metal sheets on top
 level(BASE);let g=look(G,53.8,6.5,0),w=5.9,L=1.55,B=0xb3ada1,under=(b0,b1,y,c)=>face('shell',[at3(g,-w,b0,y),at3(g,w,b0,y),at3(g,w,b1,y),at3(g,-w,b1,y)],[0,-1,0],c)
 mass(G,47.9,59.7,9.3,38.5,-5,8.7,DOCK,{top:0x77746c,sides:[1,2,3]})
 // the ledge with its black edge, the wall behind it, and the passage beside it
 patch(g,-3.8,w,-5,L,CONCRETE,{kind:'shell',out:0});slab(g,-3.8,w,0,1.7,L-.2,L,CONCRETE,'shell');slab(g,-3.8,4.2,-.07,0,L-.3,L-.05,BLACK);patch(g,-3.8,w,L-.1,4.5,B,{kind:'shell',out:-1.6});patch(g,-w,-3.8,-5,4.5,0x4a4843,{kind:'shell',out:-2.8});face('shell',[at3(g,-3.8,0,-5),at3(g,-3.8,2.8,-5),at3(g,-3.8,2.8,L),at3(g,-3.8,0,L)],aside(g,-1),CONCRETE);face('shell',[at3(g,-3.8,1.6,L),at3(g,-3.8,2.8,L),at3(g,-3.8,2.8,4.5),at3(g,-3.8,1.6,4.5)],aside(g,-1),B)
 for(let a of [2.08,-.73])slab(g,a-.95,a+.95,1.54,1.6,2.32,3.6,WHITE),pane(g,a-.87,a+.87,2.4,3.52,2,1,{out:-1.52});slab(g,3.85,5.35,1.53,1.6,L,3.5,WHITE);patch(g,3.95,5.25,L,3.42,0xdedbd2,{out:-1.51});slab(g,2.42,2.78,.05,.42,L,4.46,DOCK,'shell');under(0,2.8,4.46,SHADE)
 // the two bands, and between them the wall with its window, a glass door and a few plants
 slab(g,-w,w,0,.2,4.45,5.55,DOCK,'shell');slab(g,-w,w,.2,1.05,4.47,5.35,DOCK,'shell');patch(g,-w,w,5.3,7.97,B,{kind:'shell',out:-1.05});slab(g,-2.3,-.05,1,1.05,6.1,7.65,WHITE);pane(g,-2.2,-.15,6.2,7.55,1,1,{out:-.98});patch(g,4.5,5.8,5.35,7.6,0x4c5250,{out:-1.02});under(0,1.05,7.96,SHADE);slab(g,-4.2,w,0,.3,7.95,8.72,DOCK,'shell');slab(g,-4.2,w,.3,2.8,8.4,8.6,0x77746c,'shell')
 board('← DELIVERIES',g,1.2,5.12,2.6,.42,'#ffffff',NAVY,.03);rail(g,[4.2,.06,L],[2.6,.06,L],{h:.85,every:.8,rows:4,w:.045})
 for(let [b0,b1,a1] of [[7.4,23.5,59.45],[23.5,38.5,57]]){slab(G,49.6,a1,b0,b1,8.6,12.25,0x4b525a,'shell',21);face('shell',[[49.4,b0-.2,12.3],[a1+.1,b0-.2,12.3],[a1+.1,b1,12.3],[49.4,b1,12.3]].map(p=>at3(G,...p)),up,0xf0f1ef,21)}
 // the raised way along the newer block, with its rail
 slab(G,58,59.7,2.3,6.5,-3,1.5,CONCRETE,'shell');rail(G,[58.05,2.35,1.5],[58.05,6.5,1.5],{h:.88,every:1.05,rows:4,w:.045});rail(G,[58.05,2.35,1.5],[59.6,2.35,1.5],{h:.88,every:.8,rows:4,w:.045})
 // the deep slab along the hospital's side, which goes on into the upper band, on two round columns, and the pipes that come down beside it
 slab(G,47.9,49.95,-.15,9.3,7.95,8.85,DOCK,'shell');for(let [b,r] of [[.8,.185],[5.65,.17]]){post(G,49.7,b,-1,7.96,r,0xd8d5cc,12,'shell');let [x,z]=at(49.7,b);furniture.push([x,z,x,z,.2,false])}
 for(let i=0;i<4;i++){let a=48.08+i*.19,b=-.02+(i%2)*.17,y=7.55-i*.13;post(G,a,b,-.5,y,.075,0xe6e3da,8);rod(G,[a-.05,b,y-.03],[49.35-i*.1,b,y-.03],.14,0xe6e3da);rod(G,[49.35-i*.1,b,y-.1],[49.35-i*.1,b,7.97],.14,0xe6e3da);for(let v of [2,4.4,6])slab(G,a-.1,a+.1,b-.1,b+.1,v,v+.07,0xc9c5ba)}
 slab(G,47.95,48.85,-.42,.4,-.6,.8,CONCRETE,'shell');solid(G,47.95,48.85,-.42,.4)}
function tower(){ // plain grey plaster, with a slab along the front that is higher than the rest, two strips of glass in it and a glazed box at each end
 level(BASE)
 let P=(a,b,y)=>at3(G,a,b,y),F=1.9,W=59.7,E=88.7,R=18,H=16.2,S0=61.55,S1=80.6,front=look(G,71,F,0),A=a=>a-71,SILL=5.1,PITCH=3.2,HEAD=SILL+2*PITCH+2.15,HOLES=[[65.65,69.2],[73.7,77.25]]
 // three storeys of glass from a0 to a1, cut at the places in cuts, with dark panels between the storeys. The narrow panes have a bar halfway up
 let storeys=(g,a0,a1,cuts,out)=>{let w=a1-a0;for(let k=0;k<3;k++){let y=SILL+k*PITCH;for(let i=1;i<cuts.length;i++){let u=a0+w*cuts[i-1],v=a0+w*cuts[i],slim=cuts[i]-cuts[i-1]<.2;pane(g,u,v,y,y+2.15,1,slim&&(i===1||i===cuts.length-1)?2:1,{out,kind:'shell',bar:.045,frame:FRAMES});if(k<2)patch(g,u+.03,v-.03,y+2.18,y+PITCH-.03,PANEL,{out,kind:'shell'})}if(k<2)patch(g,a0,a1,y+2.12,y+PITCH+.03,FRAMES,{out:out-.015,kind:'shell'})}patch(g,a0,a1,SILL-.18,SILL,FRAMES,{out,kind:'shell'})}
 // the slab, with a deep opening down to the ground at each strip
 for(let [a0,a1] of [[S0,HOLES[0][0]],[HOLES[0][1],HOLES[1][0]],[HOLES[1][1],S1]])patch(front,A(a0),A(a1),-6,R,CONCRETE,{kind:'shell',out:0});for(let [a0,a1] of HOLES){
  patch(front,A(a0),A(a1),HEAD,R,CONCRETE,{kind:'shell',out:0});storeys(front,A(a0),A(a1),[0,.13,.44,.56,.87,1],-.28);patch(front,A(a0),A(a1),-6,4.75,0x55524c,{kind:'shell',out:-1.2});patch(front,A(a0)+.25,A(a0)+1.3,0,4.4,BLACK,{out:-1.17});patch(front,A(a1)-2,A(a1)-1,0,4.4,BLACK,{out:-1.17})
  slab(front,A(a0),A(a1),.12,1.2,4.6,4.93,CONCRETE,'shell');let m=(a0+a1)/2-.15;slab(G,m-.28,m+.28,F+.25,F+.85,-4,4.65,CONCRETE,'shell');for(let [a,o] of [[a0,1],[a1,-1]]){face('shell',[P(a,F,-6),P(a,F+1.2,-6),P(a,F+1.2,4.75),P(a,F,4.75)],aside(G,o),0x94907f);face('shell',[P(a,F,4.75),P(a,F+.3,4.75),P(a,F+.3,HEAD),P(a,F,HEAD)],aside(G,o),0x94907f)}
  face('shell',[P(a0,F,HEAD),P(a1,F,HEAD),P(a1,F+.3,HEAD),P(a0,F+.3,HEAD)],[0,-1,0],0x94907f)}
 for(let a of [62.5,70.4,78]){patch(front,A(a)-.06,A(a)+2.16,-1,4.74,0x5d5b56,{out:.012});for(let i of [0,1])patch(front,A(a)+i*1.06,A(a)+1.02+i*1.06,.2,4.68,STEEL,{type:6,out:.03})}
 for(let [a,o] of [[S0,-1],[S1,1]])face('shell',[P(a,F,-6),P(a,4.3,-6),P(a,4.3,H),P(a,F+.55,H),P(a,F,H)],aside(G,o),CONCRETE),face('shell',[P(a,F,H),P(a,F+.55,H),P(a,F+.55,R),P(a,F,R)],aside(G,o),CONCRETE)
 face('shell',[P(S0,F+.55,H),P(S1,F+.55,H),P(S1,F+.55,R),P(S0,F+.55,R)],ahead(G,1),CONCRETE);face('shell',[P(S0,F,R),P(S1,F,R),P(S1,F+.55,R),P(S0,F+.55,R)],up,PALEROOF);for(let i=0;i<8;i++)slab(G,S0+1.4+i*2.3,S0+1.95+i*2.3,F+.03,F+.5,R,R+.05,WHITE)
 // the glazed boxes at the corners stand out over a hollow with one square column. From the street a runs away from the yard
 for(let [a0,a1,o] of [[59.17,S0,-1],[S1,82.98,1]]){let g=look(G,(a0+a1)/2,F,0),w=(a1-a0)/2,b1=4.05,c=[0,.24,.8,1],e=o<0?a0:a1,k=look(G,e,(F+b1)/2,o<0?2:3),d=(b1-F)/2,turn=l=>l.map(v=>1-v).reverse()
  storeys(g,-w,w,o<0?[0,.2,.75,1]:[0,.25,.8,1],0);storeys(k,-d,d,o<0?[0,.28,.76,1]:turn([0,.28,.76,1]),0);for(let t of [-1,1])slab(g,t*w-.05,t*w+.05,-.05,.05,4.9,HEAD,FRAMES)
  slab(G,a0-.03,a1,F-.03,b1+.3,4.55,4.93,CONCRETE,'shell');slab(G,a0-.03,a1,F-.03,4.35,HEAD,14.1,CONCRETE,'shell');slab(G,e-o*.45-.2,e-o*.45+.2,3.5,3.95,-4,4.6,CONCRETE,'shell');solid(G,e-o*.45-.2,e-o*.45+.2,3.5,3.95)
  let m=o<0?[W,S0]:[S1,82.98];patch(look(G,(m[0]+m[1])/2,4.3,0),-(m[1]-m[0])/2,(m[1]-m[0])/2,-6,H,CONCRETE,{kind:'shell',out:0});patch(look(G,(m[0]+m[1])/2,4.3,0),-.9,.9,0,2.6,DARK,{out:.02})}
 // the walls round it, the flat roofs in front and behind, and between them a court with the plant
 let C=12.6,wall_=(a0,b0,a1,b1,y0,y1,n,c=CONCRETE)=>face('shell',[P(a0,b0,y0),P(a1,b1,y0),P(a1,b1,y1),P(a0,b0,y1)],n,c),w_=aside(G,-1),e_=aside(G,1),n_=ahead(G,-1),s_=ahead(G,1),K_=15.9
 wall_(W,4.3,W,14.5,-6,H,w_);wall_(W,14.5,W,27,-6,C+.5,w_);wall_(W,27,W,38.7,-6,K_,w_);wall_(82.98,4.3,E,4.3,-6,H,n_);wall_(E,4.3,E,14.5,-6,H,e_);wall_(E,14.5,E,27,-6,C+.5,e_);wall_(E,27,E,36.3,-6,K_,e_);wall_(81.2,36.3,E,36.3,-6,K_,s_);wall_(81.2,36.3,81.2,38.7,-6,K_,e_);wall_(W,38.7,81.2,38.7,-6,K_,s_)
 for(let [a0,a1,b0,b1,y,c,t] of [[S0,S1,F+.55,4.3,H,GREY,21],[W,E,4.3,14.5,H,GREY,21],[W,E,14.5,27,C,0xb9b6ac,20],[W,E,27,36.3,K_,GREY,21],[W,81.2,36.3,38.7,K_-.02,GREY,21]])face('shell',[P(a0,b0,y),P(a1,b0,y),P(a1,b1,y),P(a0,b1,y)],up,c,t);wall_(W,14.5,E,14.5,C,H,s_);wall_(W,27,E,27,C,K_,n_);for(let [a,o] of [[W,1],[E,-1]])wall_(a,14.5,a,27,C,C+.5,aside(G,o))
 for(let a of [73,85.4])rod(G,[a,a>80?4.4:2.6,H+.05],[a,14.4,H+.05],.2,PALEROOF);rod(G,[73,27.1,K_+.05],[73,38.5,K_+.05],.2,PALEROOF);rod(G,[W-.06,6.9,H],[W-.06,6.9,8.8],.12,0xd8d5cc);rod(G,[S0-.08,F+.1,H-.2],[S0-.08,F+.1,.6],.13,0xd8d5cc)
 for(let [a,b] of [[67.3,19.1],[67.1,21.9]]){let [x,z]=at(a,b);turned('shell',x,z,[[1.32,C],[1.32,C+2.5],[.3,C+3],[.02,C+3]],16,0x3f8f78)}
 for(let [a0,a1,b0,b1,h,c] of [[60.1,62.4,15.3,18.4,2.4,0xf0f0ec],[60,62,18.9,23,1.9,CREAM],[63,66,17,24,.9,STEEL],[71.4,75.4,17.6,23.2,2.6,PALEROOF],[82.9,88.3,20.4,25.6,3.6,0xf0f0ec],[71,83.4,14.7,15.6,1.1,PALEROOF],[69,79.6,26,26.7,.9,PALEROOF]])slab(G,a0,a1,b0,b1,C,C+h,c,'shell');for(let i=0;i<8;i++)slab(G,71.6+i*.47,71.8+i*.47,17.7,23.1,C+2.6,C+2.65,DARK)
 // windows on the car park's side, and two small ones to the south
 for(let [g,n] of [[look(G,85.85,4.3,0),[0]],[look(G,E,20.3,3),[-12,-7.4,-2.8,2.8,7.4,12]],[look(G,85,36.3,1),[0]]])for(let c of n)for(let k=0;k<3;k++)slab(g,c-1.6,c+1.6,-.05,0,SILL+k*PITCH-.1,SILL+k*PITCH+2.1,PALEROOF),pane(g,c-1.45,c+1.45,SILL+k*PITCH,SILL+k*PITCH+2,3,1,{out:.07})
 {let g=look(G,E,20.3,3);for(let c of [-11,-4,3,10])patch(g,c-1.1,c+1.1,1.9,4.2,STEEL,{type:6})}{let g=look(G,70.45,38.7,1);for(let y of [4.9,8.1,11.3,14.5])patch(g,-10.7,10.7,y,y+.07,0x8f8b82);for(let [c,y] of [[-8,11.9],[-4.5,11.9],[-8,5.5],[1.5,5.5]])sash(g,c,y,1.8,1.4,{nx:2,ny:1,frame:DARK,trim:CONCRETE})}
 slab(G,83.05,85.7,3.1,4.3,2.6,2.85,PALEROOF,'shell');for(let a of [83.2,85.55])post(G,a,3.25,-2,2.62,.06,STEEL,6);patch(look(G,84.4,4.3,0),-1,1,0,2.4,DARK,{out:.02})}
// what joins the two blocks and Harfield House behind them
function links(){
 level(BASE);let g0=gnd(...at(54,44))-BASE
 mass(G,47.9,59.7,38.5,41,-4,12,WHITE,{top:0xd9dbd8});band(G,47.9,59.7,38.5,41,11.7,12.1,.12,WHITE,[1]);{let g=look(G,54.75,41,1);for(let k=0;k<2;k++)for(let c of [-4.2,-2.6,3,4.4])sash(g,c,6.2+k*3,.8,.9,{nx:1,ny:1,frame:DARK,trim:WHITE});sash(g,.2,6.1,2.6,1.1,{nx:3,ny:1,frame:DARK,trim:WHITE})}
 mass(G,49,60,41,47.5,-4,g0+4,WHITE,{top:0x9fa8a8});band(G,49,60,41,47.5,g0+3.7,g0+4.2,.15,WHITE,[1,2,3]);{let g=look(G,54.5,47.5,1);patch(g,-3.4,-1.4,g0,g0+2.4,STEEL,{type:6});sash(g,1.4,g0+1.1,1.6,1.3);patch(g,3.4,4.4,g0,g0+2.1,DARK)}
 // the walled yard beside it
 for(let {g,l} of wallsOf(G,60,68,38.7,47))slab(g,-l/2,l/2,0,.25,-4,g0+2.8,WHITE,'shell'),slab(g,-l/2-.05,l/2+.05,-.06,.31,g0+2.8,g0+2.92,CONCRETE)
 // the green roof between the hospital and Harfield House
 let h=gnd(...at(0,52))-BASE;slab(G,-3,15.5,49.4,55,h+3.3,h+3.6,WHITE,'shell');face('shell',[[-3,49.4,h+3.62],[15.5,49.4,h+3.62],[15.5,55,h+3.62],[-3,55,h+3.62]].map(p=>at3(G,...p)),up,GREEN,21);for(let [a,b] of [[-2.6,49.9],[-2.6,54.6],[3.5,49.9],[3.5,54.6],[9,54.6]])post(G,a,b,-2,h+3.3,.07,WHITE)
 let w=look(G,-3,52.2,2);slab(w,-2.9,2.9,-.12,.1,h+3.1,h+3.75,WHITE,'shell');board('HARFIELD HOUSE',w,0,h+3.43,4.6,.42,'#2b2f33',null,.15);{let g=look(G,7.8,52.2,2);patch(g,-2.7,2.7,h,h+3.3,WHITE,{kind:'shell',out:0});pane(g,-1.3,1.3,h+.05,h+2.4,3,1,{out:.05,frame:DARK})}}

// ---------------------------------------------------------------- the old houses
function harfieldHouse(){ // two storeys under a pale hipped roof, with two timber balconies to the south
 let f=G,[a0,a1,b0,b1]=[7.8,42.2,55.5,69.6];level(highest(rect(f,a0,a1,b0,b1))-.1);let H=7.4
 mass(f,a0,a1,b0,b1,-5,H,WHITE,{top:null});band(f,a0,a1,b0,b1,-1,.35,.06,SHADE);band(f,a0,a1,b0,b1,H-.75,H-.55,.12,WHITE);band(f,a0,a1,b0,b1,H-.3,H,.35,WHITE);band(f,a0,a1,b0,b1,H,H+.22,.55,WHITE)
 hip(f,a0-.6,a1+.6,b0-.6,b1+.6,H+.2,3,0xb4b9ba,11);for(let [a,b] of [[14,60],[35,60.5],[25,65.5]]){slab(f,a-.4,a+.4,b-.5,b+.5,H+.8,H+3.9,WHITE);slab(f,a-.5,a+.5,b-.6,b+.6,H+3.9,H+4.1,CONCRETE)}
 for(let {g,l,i} of wallsOf(f,a0,a1,b0,b1).map((w,i)=>({...w,i}))){for(let s of [-1,1])slab(g,s*(l/2-.65),s*l/2,-.08,0,0,H-.75,WHITE)
  let n=round(l/3.4),d=(l-2.4)/n;for(let k=0;k<n;k++){let c=-l/2+1.2+(k+.5)*d;for(let y of [.95,4.5])sash(g,c,y,1.1,1.9)}}
 // the balconies: four posts on plinths, a floor halfway, white pickets, and a gablet over them
 let g=look(f,25,b1,1);for(let c of [8.7,-8]){let w=9.6/2,d=2.2
  slab(g,c-w-.1,c+w+.1,-d-.1,0,3.45,3.7,WHITE,'shell');slab(g,c-w-.15,c+w+.15,-d-.15,0,H-.35,H,WHITE,'shell');slab(g,c-w,c+w,-d,0,-4,.15,0x9c5a45,'shell')
  for(let k=0;k<4;k++){let a=c-w+.15+k*(2*w-.3)/3;slab(g,a-.24,a+.24,-d,-d+.48,.1,1,WHITE);slab(g,a-.08,a+.08,-d+.16,-d+.32,1,H-.3,PALEROOF);for(let y of [3.45,H-.35])for(let s of [-1,1])rod(g,[a+s*.7,-d+.24,y],[a,-d+.24,y-.7],.07,PALEROOF)}
  pickets(g,[c-w+.1,-d+.2,3.7],[c+w-.1,-d+.2,3.7],.95,WHITE,.2);for(let s of [-1,1])pickets(g,[c+s*(w-.1),-d+.2,3.7],[c+s*(w-.1),0,3.7],.95,WHITE,.2);pickets(g,[c-w+.4,-d+.2,2.95],[c+w-.4,-d+.2,2.95],.42,PALEROOF,.3)
  // the gablet
  let y=H+.15,t=2.3;for(let s of [-1,1])face('shell',[[c+s*t,-d-.3,y],[c+s*t,5,y],[c,5,y+1.5],[c,-d-.3,y+1.5]].map(p=>at3(g,...p)),[g.ux*s*1.5,t,g.uz*s*1.5],0xb4b9ba,11);poly(g,-d-.2,[[c-t,y],[c+t,y],[c,y+1.45]],ahead(g,-1),WHITE);poly(g,-d-.23,[[c-.3,y+.55],[c,y+.25],[c+.3,y+.55],[c,y+.85]],ahead(g,-1),DARK)
  for(let s of [-1,1])face('shell',[[c+s*(w+.4),-d-.35,H],[c+s*(w+.4),.6,H+.55],[c,.6,H+.55],[c,-d-.35,H]].map(p=>at3(g,...p)),[0,1,0],0xb4b9ba,11)}
 // the way in from the drive
 let w=look(f,a0,62.5,2);slab(w,-1.5,1.5,-1.3,0,3,3.25,WHITE);pane(w,-.9,.9,.05,2.4,2,1,{out:.09,frame:DARK})}
function turretHouse(){ // a cottage with a round corner under a cone, and a veranda round that
 let ring=TURRET,f=grid(7776.8,7840.1,.9916,.1291);level(highest(ring));let H=3.3
 around(ring.map(([x,z])=>[x,z]),(x,z,l,nx,nz)=>{let round_=x<7781&&z>7851.4;if(round_)return;strip('shell',x,z,l,nx,nz,-4,H,WHITE);let g=turnedTo(x,z,[nx,nz]);slab(g,-l/2,l/2,-.05,0,-1,.3,SHADE);let n=floor(l/3.2);for(let k=0;k<n;k++)sash(g,-l/2+(k+.5)*l/n,.9,1.1,1.7);slab(g,-l/2-.3,l/2+.3,-.4,0,H-.12,H+.08,WHITE)})
 hip(f,-.5,10.8,-.5,19.6,H,2.9,SLATE);hip(f,8.5,17.5,-.5,9,H,2.1,METAL,21,3,.05,WHITE);hip(f,8.5,17.7,9,18.8,H,2.6,METAL,21,3,.05,WHITE)
 slab(f,-3.6,0,8.7,11.4,-3,3,WHITE,'shell');slab(f,-3.8,.2,8.5,11.6,3,3.2,SLATE,'shell')
 let [cx,cz]=[7777.6,7855];turned('shell',cx,cz,[[2.9,-4],[2.9,3.4]],20,WHITE);turned('shell',cx,cz,[[5,2.75],[2.9,3.6]],20,SLATE,11);turned('trim',cx,cz,[[5,2.6],[5,2.78]],20,WHITE)
 turned('shell',cx,cz,[[1.9,3.4],[1.9,4.9]],12,WHITE);turned('shell',cx,cz,[[2.35,4.85],[.02,7.9]],12,SLATE,11);turned('trim',cx,cz,[[.1,7.7],[.1,8.3],[.02,8.6]],6,WHITE);turned('shell',cx,cz,[[4.9,-3],[4.9,.12]],20,0x9c5a45);flat(Array.from({length:20},(_,i)=>[cx+4.9*cos(i*PI/10),cz+4.9*sin(i*PI/10)]),.12,0x9c5a45,20)
 for(let i=0;i<13;i++){let u=PI*.38+i*PI*1.05/12,g=turnedTo(cx+4.6*cos(u),cz+4.6*sin(u),[cos(u),sin(u)]);slab(g,-.07,.07,-.07,.07,0,2.7,WHITE);if(i<12){let v=u+PI*1.05/12;rod(grid(0,0,1,0),[cx+4.6*cos(u),cz+4.6*sin(u),2.45],[cx+4.6*cos(v),cz+4.6*sin(v),2.45],.08,WHITE)}}
 for(let i=0;i<5;i++){let u=PI*(.5+i*.22);sash(turnedTo(cx+2.9*cos(u),cz+2.9*sin(u),[cos(u),sin(u)]),0,.8,.95,1.8)}
 for(let [a,b] of [[6,3],[10.4,10],[4.5,14]]){slab(f,a-.4,a+.4,b-.35,b+.35,H+1,H+4,0x9c5a45,'shell',20);slab(f,a-.48,a+.48,b-.43,b+.43,H+4,H+4.2,0x8a4c3a)}}
function longHouse(f,l,d,{veranda=true}={}){ // one storey under a pale metal roof
 level(highest(rect(f,0,l,0,d)));mass(f,0,l,0,d,-4,3,WHITE,{top:null});hip(f,-.5,l+.5,-.5,d+.5,3,2.1,PALEROOF,21);band(f,0,l,0,d,2.85,3.05,.45,WHITE)
 for(let {g,l:w,i} of wallsOf(f,0,l,0,d).map((w,i)=>({...w,i}))){slab(g,-w/2,w/2,-.05,0,-1,.3,SHADE);let n=max(1,round(w/3.6));for(let k=0;k<n;k++){let c=-w/2+(k+.5)*w/n;if(i===1&&k===floor(n/2))patch(g,c-.55,c+.55,.05,2.2,0x4a5a63,{out:.05});else sash(g,c,.9,1.3,1.4)}
  if(veranda&&i===1){face('shell',[[-w/2-.4,-2.4,2.55],[w/2+.4,-2.4,2.55],[w/2+.4,0,3],[-w/2-.4,0,3]].map(p=>at3(g,...p)),[g.uz*.2,1,-g.ux*.2],PALEROOF,21);n=round(w/2.8);for(let k=0;k<=n;k++)post(g,-w/2+k*w/n,-2.2,-1,2.56,.06,WHITE,6);slab(g,-w/2,w/2,-2.4,0,-3,.06,0x9c5a45,'shell')}}}
function kingsburyHouse(){ // an Edwardian villa: the gable over its bay looks south, with the door and a balcony beside it
 let f=VILLA;level(highest(rect(f,0,15,0,21.4)));let H=7.2,[s0,s1]=[8.3,15]
 mass(f,0,15,0,19.2,-4,H,WHITE,{top:null});mass(f,s0,s1,19.2,21.4,-4,H,WHITE,{top:null,sides:[1,2,3]});band(f,0,15,0,19.2,-1,.45,.08,SHADE,[0,2,3]);band(f,0,15,0,19.2,3.55,3.75,.1,WHITE,[0,2,3]);band(f,0,15,0,19.2,H-.1,H+.1,.55,WHITE)
 hip(f,-.6,15.6,-.6,19.8,H,4.3,SLATE);{let m=(s0+s1)/2,w=(s1-s0)/2+.5;for(let s of [-1,1])face('shell',[[m+s*w,22.4,H-.2],[m+s*w,12,H-.2],[m,12,H+3.7],[m,22.4,H+3.7]].map(p=>at3(f,...p)),[f.ux*s*3.9,w,f.uz*s*3.9],SLATE,11)
  // the gable: dark timbers on white, over the bay
  let g=look(f,m,22.1,1);poly(g,0,[[-w+.2,H-.2],[w-.2,H-.2],[0,H+3.5]],ahead(g,-1),WHITE,{kind:'shell'});slab(g,-w+.1,w-.1,-.1,.7,H-.5,H-.2,0x4d4a47,'shell')
  for(let a of [-2.4,-1.6,-.8,.8,1.6,2.4]){let h=3.5*(1-abs(a)/(w-.2));if(h>.3)slab(g,a-.07,a+.07,-.05,0,H-.2,H-.2+h,0x4d4a47)}slab(g,-2,2,-.06,0,H+1,H+1.14,0x4d4a47);sash(g,0,H+.1,.9,.8,{nx:2,ny:1});for(let s of [-1,1])rod(g,[s*(w+.05),-.2,H-.3],[0,-.2,H+3.7],.22,WHITE)
  // the bay with three faces, two storeys high
  let q=look(f,m,21.4,1),c=[[-2.6,0],[-1.6,-1.2],[1.6,-1.2],[2.6,0]];for(let i=0;i<3;i++){let [a,b]=c[i],[a1,b1]=c[i+1],l=hypot(a1-a,b1-b),[x,z]=q.at((a+a1)/2,(b+b1)/2),n=[(b1-b)/l,-(a1-a)/l],o=q.at((a+a1)/2+n[0],(b+b1)/2+n[1]),k=turnedTo(x,z,[o[0]-x,o[1]-z]);patch(k,-l/2,l/2,-4,H-.4,WHITE,{kind:'shell',out:0});slab(k,-l/2,l/2,-.06,0,-1,.45,SHADE);slab(k,-l/2-.05,l/2+.05,-.1,0,3.5,3.75,WHITE);for(let y of [1,4.4])for(let t of i===1?[-.75,.75]:[0])sash(k,t,y,i===1?1.1:.85,2)}}
 for(let [a,b] of [[3,2.6],[11.4,2.6],[4.6,11.5],[14.2,16]]){slab(f,a-.45,a+.45,b-.4,b+.4,H+.6,H+4.6,WHITE,'shell');slab(f,a-.55,a+.55,b-.5,b+.5,H+4.6,H+4.8,CONCRETE)}
 for(let {g,l,i} of wallsOf(f,0,15,0,19.2).map((w,i)=>({...w,i})))if(i!==1){let n=round(l/3.3);for(let k=0;k<n;k++){let c=-l/2+(k+.5)*l/n;for(let y of [1,4.4])if(!(i===3&&k===2&&y<4))sash(g,c,y,1.1,1.9)}if(i===3)patch(g,-l/2+2.5*l/n-.6,-l/2+2.5*l/n+.6,.1,2.5,0x4a3526,{out:.05}),slab(g,-l/2+2.5*l/n-1.6,-l/2+2.5*l/n+1.6,-1.5,0,-3,.1,0x9c5a45,'shell')}
 // the porch
 let g=look(f,4.15,19.2,1),d=2;patch(g,-1.2,1.2,.1,2.9,WHITE,{out:.04});{let P=(a,y)=>at3(g,a,-.08,y),p=[P(-.75,.1),P(.75,.1)];for(let i=0;i<=8;i++)p.push(P(.75*cos(i*PI/8),2.1+.75*sin(i*PI/8)));face('trim',p,ahead(g,-1),0x4a3526,8,FLAT)}
 for(let c of [-2.9,2.9])sash(g,c,1,.95,1.9);for(let c of [-2.5,0,2.5])sash(g,c,4,1.1,2.2);slab(g,-3.9,4.1,-d,0,-3,.1,0x9c5a45,'shell');slab(g,-3.95,4.1,-d-.05,0,3.4,3.7,WHITE,'shell');slab(g,-3.95,4.1,-d-.05,0,H-.25,H-.05,WHITE,'shell')
 for(let a of [-3.8,-1.3,1.3]){post(g,a,-d+.15,.1,3.4,.15,WHITE,10);slab(g,a-.07,a+.07,-d+.08,-d+.22,3.7,H-.2,WHITE)}pickets(g,[-3.8,-d+.15,3.7],[4,-d+.15,3.7],.95,WHITE,.2);pickets(g,[-3.8,-d+.15,3.7],[-3.8,0,3.7],.95,WHITE,.2);face('shell',[[-4.2,-d-.3,H-.05],[4.1,-d-.3,H-.05],[4.1,.2,H+.5],[-4.2,.2,H+.5]].map(p=>at3(g,...p)),up,SLATE,11)}

// ---------------------------------------------------------------- Fairfield Suites and the parking garage
function fairfield(){ // three storeys, wide steel windows with slats under them, dark tiles
 let f=grid(7619.2,7808.8,1,0);level(gnd(7634,7830)-.1);let H=9.3,TILES=0x6b6f70,parts=[[9.2,20.1,0,43.2],[9.2,24.2,35.2,43.2]]
 for(let [a0,a1,b0,b1] of parts)mass(f,a0,a1,b0,b1,-4,H,WHITE,{top:null});hip(f,8.4,20.9,-.8,44,H,2.8,TILES);hip(f,8.4,25,34.4,44,H,2.6,TILES)
 for(let [a0,a1,b0,b1,s] of [[9.2,20.1,0,43.2,[0,1,2,3]],[14,24.2,35.2,43.2,[0,1,3]]])band(f,a0,a1,b0,b1,H-.1,H+.1,.8,WHITE,s)
 let row=(g,l0,l1,n,skip=()=>false)=>{for(let k=0;k<n;k++){let c=l0+(k+.5)*(l1-l0)/n;for(let j=0;j<3;j++)if(!skip(k,j)){let y=.8+j*3.1;slab(g,c-1.35,c+1.35,-.05,0,y-.8,y+1.55,SHADE);pane(g,c-1.25,c+1.25,y+.05,y+1.45,3,1,{out:.07,frame:STEEL,bar:.06,kind:'shell'});patch(g,c-1.25,c+1.25,y-.48,y-.02,STEEL,{type:6,out:.07})}}}
 row(look(f,20.1,17.5,3),-17,17.4,10,(k,j)=>k===4&&!j);row(look(f,9.2,21.6,2),-1.5,21,6);row(look(f,14.6,0,0),-5.2,5.2,3);row(look(f,18.4,43.2,1),-5.6,5.4,3);{let g=look(f,11,43.2,1);slab(g,-1.7,1.7,-.5,.1,.2,H-.2,WHITE,'shell');for(let j=0;j<3;j++)pane(g,-1.6,1.6,.4+j*3,3.2+j*3,4,3,{out:.54,frame:0xb9beb9,bar:.05,kind:'shell'})}
 // the glazed way in on the car park's side, with a long pale roof out to the cars
 {let g=look(f,20.1,18.8,3);patch(g,-1.6,1.6,-.5,2.7,DARK,{kind:'shell',out:.05});pane(g,-1.5,1.5,.1,2.6,3,1,{out:.09,frame:STEEL});slab(g,-1.5,1.5,-9.8,0,2.75,2.95,PALEROOF,'shell');for(let b of [-9.4,-6.3,-3.2])for(let s of [-1.3,1.3])post(g,s,b,-1.5,2.75,.07,STEEL,6);board('FAIRFIELD SUITES',g,0,3.3,3.4,.42,NAVY)}
 // balconies at the corner by Harfield Road
 {let g=look(f,24.2,39.2,3);for(let j=0;j<3;j++){let y=j*3.1;pane(g,.6,3.4,y+.1,y+2.3,2,1,{out:.05,frame:STEEL});sash(g,-2.2,y+.9,1.5,1.3,{ny:1,frame:STEEL,trim:WHITE});if(j){slab(g,.2,3.9,-1.4,0,y-.25,y,WHITE,'shell');slab(g,.2,3.9,-1.4,-1.26,y,y+1,WHITE,'shell');for(let s of [.27,3.83])slab(g,s-.07,s+.07,-1.4,0,y,y+1,WHITE)}}for(let s of [.4,3.7])slab(g,s-.15,s+.15,-1.4,-1.1,-3,H-.1,WHITE)}
 {let g=look(f,24.2,39.2,3);board(['FAIRFIELD','SUITES','Consulting Rooms'],g,-.6,2.6,1.5,1.3,'#ffffff',NAVY)}
 // the lift tower and the low part to the west
 mass(f,3,9.2,14.8,20.6,-4,11.2,WHITE,{top:0xc9cbc9});band(f,3,9.2,14.8,20.6,10.9,11.3,.12,WHITE);{let g=look(f,3,17.7,2);for(let j=0;j<3;j++)pane(g,-.5,.5,1+j*3.1,2.9+j*3.1,1,2,{out:.05})}
 mass(f,0,9.2,25.7,43.2,-4,3.4,WHITE,{top:0xe9ebe9});band(f,0,9.2,25.7,43.2,3.2,3.7,.1,WHITE);{let g=look(f,0,34.4,2);for(let c of [-6,-2,2,6])sash(g,c,1.2,1.4,1.2,{nx:2,ny:1,frame:STEEL,trim:WHITE})}{let g=look(f,4.6,43.2,1);patch(g,-3,-.5,-.5,2.6,STEEL,{type:6});patch(g,1.5,2.5,-.5,2.1,DARK)}}
function garage(){ // two open decks over open ground: concrete bands with steel tubes over them, square columns, darkness behind
 level(24.7);let D=0xbfbbb1,U=0xa9a59b,y1=3.2,y2=6.2
 for(let y of [y1,y2]){flat(GARAGE,y,y===y2?0xc9c6bd:U);triangles_(GARAGE,q=>face('shell',q.map(([x,z])=>[x,BASEY()+y-.35,z]),[0,-1,0],0x7f7c74))}
 around(GARAGE,(x,z,l,nx,nz)=>{let g=turnedTo(x,z,[nx,nz]),h=l/2,small=l<4
  slab(g,-h,h,0,.22,-6,x>7612&&nx>.5?1.1:.15,D,'shell');patch(g,-h,h,-1,y1-.3,0x1f2123,{kind:'shell',out:-3.2});patch(g,-h,h,y1,y2-.3,0x26292b,{kind:'shell',out:-3.2})
  for(let [y,t] of [[y1,.75],[y2,1.05]]){slab(g,-h,h,0,.2,y-.5,y+t,D,'shell');patch(g,-h,h,y-.06,y,0x8d897f,{out:.01})}
  if(small)return;for(let y of [y1+.75])rail(g,[-h,.1,y],[h,.1,y],{h:.4,rows:1,every:2.5,w:.07})
  let n=max(1,round(l/7.4));for(let i=0;i<=n;i++){let a=-h+.35+i*(l-.7)/n;slab(g,a-.24,a+.24,.05,.5,-5,y2-.3,D,'shell')}})
 // paint, lamps and shade on the roof
 let f=grid(0,0,1,0),line=(x0,x1,z0,z1)=>face('shell',[[x0,z0],[x1,z0],[x1,z1],[x0,z1]].map(([x,z])=>[x,BASEY()+y2+.02,z]),up,0xf2f2ee,8,FLAT)
 for(let x=7569.8;x<7613;x+=2.5)line(x,x+.1,7851.6,7856.4);for(let z=7814.6;z<7851;z+=2.5){line(7570.3,7575,z,z+.1);line(7612.2,7617,z,z+.1)}for(let x=7580;x<7606;x+=2.5){line(x,x+.1,7821,7826);line(x,x+.1,7833.6,7843.6)}line(7580,7605,7820.9,7821);line(7580,7605,7838.6,7838.7)
 for(let [x,z] of [[7577,7829.6],[7590.6,7829.6],[7605,7829.6],[7577,7848],[7605,7848],[7590.6,7809]]){slab(f,x-.3,x+.3,z-.3,z+.3,y2,y2+.5,CONCRETE);post(f,x,z,y2,y2+4.4,.06,DARK,6);turned('trim',x,z,[[.05,y2+4.3],[.32,y2+4.5],[.3,y2+4.75],[.02,y2+4.95]],8,PALEROOF)}
 for(let [x0,x1,z0,z1] of [[7580,7592,7833.4,7843.8],[7593,7605.4,7833.4,7843.8],[7570,7612,7851.6,7856.6]]){let m=(z0+z1)/2,c=0x3c4144;for(let [p,q,h0,h1] of [[z0,m,2.5,3.1],[m,z1,3.1,2.5]])for(let s of [1,-1])face('shell',[[x0,p,h0],[x1,p,h0],[x1,q,h1],[x0,q,h1]].map(([x,z,h])=>[x,BASEY()+y2+h,z]),[0,s,0],c,8,FLAT);for(let x of [x0+.1,(x0+x1)/2,x1-.1])for(let z of [z0,z1])post(f,x,z,y2,y2+2.55,.06,STEEL,6)}
 // the name over the south side, and the way in from the lane with its height bar
 {let g=turnedTo(7592.7,7856.8,[0,1]);board('KINGSBURY HOSPITAL MEDICAL SUITES',g,0,6.65,17,.9,NAVY,'#f4f3ee',.1)}
 {let g=turnedTo(7570.5,7799.1,[0,-1]);slab(g,-3.1,3.1,0,.3,-5,8.2,D,'shell');patch(g,-1.6,1.6,-2,2.4,DARK);board('PARKING',g,0,7.2,3.2,.7,'#ffffff',NAVY)}
 {let g=turnedTo(7589,7803.2,[0,-1]);slab(g,-3.4,3.4,-.5,-.35,2.45,2.65,0xf0c52a);for(let a of [-2.6,-1.2,.2,1.6])slab(g,a,a+.6,-.52,-.33,2.45,2.65,BLACK);for(let s of [-3.3,3.3])rod(g,[s,-.42,2.6],[s,-.05,3],.04,DARK)}}
const triangles_=(p,fn)=>{for(let q of pieces(p))fn(q)}
const BASEY=()=>at3(G,0,0,0)[1] // the level the pieces are being drawn at

// ---------------------------------------------------------------- the row along Wilderness Road, from the lane to the hospital
function number12(){ // a pale green box with a round corner, dark glass below
 let ring=TWELVE;level(highest(ring)-.1);let C=0xc5cec2,H=6.8
 around(ring,(x,z,l,nx,nz)=>{let g=turnedTo(x,z,[nx,nz]),h=l/2,street=z<7762;upright(g,h,-3,H,C);slab(g,-h-.06,h+.06,-.1,.1,H-.35,H+.3,WHITE,'shell');slab(g,-h,h,-.08,0,3.2,3.6,WHITE);if(l<2)return
  let n=max(1,round(l/3));for(let k=0;k<n;k++){let c=-h+(k+.5)*l/n,w=l/n/2-.25;if(street){pane(g,c-w,c+w,.2,3,2,1,{out:.04,kind:'shell'})}else sash(g,c,1,1.6,1.4,{frame:DARK,trim:C});pane(g,c-w,c+w,4.3,5.9,3,1,{out:.04,frame:DARK})}})
 flat(ring,H,0xb7b3aa);{let [x,z]=[7600.6,7755.7],g=turnedTo(x,z,[.198,-.98]);slab(g,-1.7,1.7,-1.6,0,2.9,3.15,WHITE,'shell');board('12 WILDERNESS ROAD',g,0,3.4,3.6,.34,'#3a4246',null,.12)}
 slab(grid(0,0,1,0),7601.6,7606.4,7762,7774,3,3.15,0x3f7d80,'shell')} // the shade over the yard
function number14(){ // white cottages under brown-grey tiles, the end gable on the street
 let ring=FOURTEEN,f=grid(7619.3,7756.4,.9806,.196),T_=0x645e58;level(highest(ring)-.1);let H=3.3 // a across, b away from the street
 mass(f,0,6.4,0,21,-3,H,WHITE,{top:null});mass(f,0,14.6,21,29.5,-3,H,WHITE,{top:null});for(let s of [-1,1])face('shell',[[3.2+s*3.8,-.1,H-.25],[3.2+s*3.8,25,H-.25],[3.2,25,H+2.9],[3.2,-.1,H+2.9]].map(p=>at3(f,...p)),[f.ux*s*3,3.8,f.uz*s*3],T_,11);hip(f,-.5,15.1,20.4,30,H,2.9,T_)
 let g=look(f,3.2,0,0);poly(g,0,[[-3.2,H-.1],[3.2,H-.1],[0,H+2.75]],ahead(g,-1),WHITE,{kind:'shell'});for(let s of [-1,1])rod(g,[s*3.75,-.1,H-.15],[0,-.1,H+3.05],.3,WHITE);sash(g,0,.9,1.5,1.7,{nx:4,ny:3});for(let s of [-1,1])patch(g,s*1,s*1.5,.85,2.65,WHITE,{type:6,out:.08});pane(g,-.35,.35,H+.5,H+1.2,2,2);board('RENAL DIALYSIS',g,0,3.35,3.4,.4,NAVY,'#f4f3ee',.05)
 {let e=look(f,6.4,10.5,3);for(let c of [-8,-4.6,-1.2,2.2,5.6]){sash(e,c,.9,1.2,1.5,{nx:3,ny:2});for(let s of [-1,1])patch(e,c+s*.72,c+s*1.16,.85,2.45,WHITE,{type:6,out:.08})}patch(e,8,9.1,0,2.3,DARK,{out:.05})}{let w=look(f,0,14.7,2);for(let c of [-11,-6,-1,4,9])sash(w,c,.9,1.2,1.5)}
 slab(f,1.4,2.2,8,8.8,H+1.5,H+4,WHITE,'shell')}
function number16(){ // a grey cottage with a steep gable to the street
 let f=grid(7641.9,7762.1,.9806,.196),C=0xa7a9a7,T_=0x8d8780;level(highest(rect(f,0,8,0,25))-.1);let H=3.4
 mass(f,0,6.4,0,17.5,-3,H,C,{top:null});mass(f,-5,8.1,17.5,28.4,-3,H,C,{top:null});mass(f,6.4,8.1,4,17.5,-3,H,C,{top:null})
 for(let s of [-1,1])face('shell',[[3.2+s*3.9,-.5,H-.55],[3.2+s*3.9,22,H-.55],[3.2,22,H+4],[3.2,-.5,H+4]].map(p=>at3(f,...p)),[f.ux*s*4.5,3.9,f.uz*s*4.5],T_,11);hip(f,-5.6,8.7,16.9,29,H,3.4,0x9c8a82);hip(f,2,8.7,3.6,18,H,1.6,0xb09a92,21)
 let g=look(f,3.2,0,0);poly(g,0,[[-3.2,H-.1],[3.2,H-.1],[0,H+3.65]],ahead(g,-1),C,{kind:'shell'});for(let s of [-1,1])rod(g,[s*3.9,-.45,H-.5],[0,-.45,H+4.05],.2,C);sash(g,.6,1,2.6,1.6,{nx:2,ny:1});{let w=look(f,0,8.7,2);for(let c of [-5,-1,3])sash(w,c,1,1.2,1.5)}
 slab(f,5,5.8,9,9.7,H+1,H+4.8,0x8d5a47,'shell',20)}
const TILES18=0xc9cdca
function number18(){ // pale blue, two storeys, a gable in the middle with the name on it
 let f=grid(7653.8,7766.8,.984,.179),C=0xc8d2d6;level(highest(rect(f,0,12.3,0,15))-.1);let H=6.4,g=look(f,6.2,0,0)
 mass(f,0,12.3,0,10.5,-3,H,C,{top:null});mass(f,1,10.6,10.5,32,-3,H,C,{top:null});hip(f,-.4,12.7,-.4,11,H,1.5,0xdfe2df,21);hip(f,.5,11.1,9,32.5,H,1.3,0xdfe2df,21);band(f,0,12.3,0,10.5,H-.1,H+.1,.45,WHITE);for(let a of [1.6,3.3,7,8.7])for(let b=17;b<27;b+=1.7)face('trim',[[a,b],[a+1.2,b],[a+1.2,b+1.55],[a,b+1.55]].map(([a,b])=>at3(f,a,b,H+.14+1.3*(a<5.8?a+.1:11.5-a)/5.3)),[a<5.8?-.24*f.ux:.24*f.ux,1,a<5.8?-.24*f.uz:.24*f.uz],0x2a3444,15)
 slab(g,-2.7,2.7,-1.2,.1,-3,H+.4,C,'shell');poly(g,-1.21,[[-2.7,H+.4],[2.7,H+.4],[0,H+2.6]],ahead(g,-1),C,{kind:'shell'});for(let s of [-1,1]){rod(g,[s*3.05,-1.3,H+.25],[0,-1.3,H+2.85],.24,WHITE);face('shell',[[s*3.05,-1.4,H+.2],[s*3.05,4,H+.2],[0,4,H+2.8],[0,-1.4,H+2.8]].map(p=>at3(g,...p)),[g.ux*s*2.6,3.05,g.uz*s*2.6],TILES18,11)}
 let k=look(f,6.2,-1.2,0);board('18 WILDERNESS ROAD',k,0,H+.55,4.2,.42,'#3a4246');patch(k,-1.1,1.1,0,2.5,DARK,{out:.04});pane(k,-1,1,.05,2.4,2,1,{out:.07,frame:DARK});slab(k,-2,2,-1.7,0,2.9,3.1,WHITE,'shell');for(let s of [-1.8,1.8])post(k,s,-1.55,-1,2.9,.07,WHITE,6);sash(k,0,3.9,1.8,1.6,{nx:3,frame:DARK,trim:WHITE})
 for(let s of [-1,1]){sash(g,s*4.4,.9,1.7,1.6,{frame:DARK,trim:WHITE});sash(g,s*4.4,3.9,1.7,1.6,{frame:DARK,trim:WHITE})}{let e=look(f,10.6,21,3);for(let c of [-8.4,-4.2,0,4.2,8.4])for(let y of [.9,3.9])sash(e,c,y,1.6,1.4,{frame:DARK,trim:WHITE})}{let w=look(f,1,21,2);for(let c of [-8.4,-4.2,0,4.2,8.4])for(let y of [.9,3.9])sash(w,c,y,1.6,1.4,{frame:DARK,trim:WHITE})}
 for(let [a,t] of [[-4.3,'CONSULTING ROOMS'],[4.3,'RECEPTION']])board(t,g,a,3.2,2.4,.4,'#ffffff','#5d6f7a')}
function number20(){ // a pale slab with a grey roller door, and two storeys of dark glass in blue-grey steel on both sides, on a step of dark brick
 let f=grid(7670,7765.4,.981,.193),C=0xb9c0c6,S=0x5a5b78,Q=0x5c3a34;level(gnd(...f.at(16,-.2)));let H=7.6,g=look(f,8.55,0,0),D=2.6
 for(let {g:w,l,i} of wallsOf(f,.1,17,.6,26.6).map((w,i)=>({...w,i}))){if(!i){patch(w,-l/2,l/2,-3,7,C,{kind:'shell',out:-1.2});continue}patch(w,i===3?D-.6-l/2:-l/2,l/2,-3,7,C,{kind:'shell',out:0})}
 hip(f,.1,17,.6,26.6,7,1.6,0xd9dcda,21);for(let i=0;i<3;i++)for(let j=0;j<8-i;j++){let a=5.2+i*.5+j*1.02,b=5.4+i*1.65;face('trim',[[a,b],[a+.96,b],[a+.96,b+1.5],[a,b+1.5]].map(([a,b])=>at3(f,a,b,7.16+1.6*(b-.6)/8.45)),[0,1,-.19],0x2a3444,15)}slab(f,5.4,8.8,11.4,23,7.4,8.75,0xe6e8e6);for(let b of [12,14.4])slab(f,3.1,5,b,b+1.9,7.7,8.12,0x3e6f94);parapet(f,.1,17,.6,26.6,7,7.5,C)
 // the slab: the door is nearer to its eastern edge
 slab(g,-3.8,3.2,-.25,2,-3,H,C,'shell');patch(g,-3,2.4,-.5,2.9,0x6b7176,{type:6,out:.28,kind:'shell'});slab(g,-3.1,2.5,-.32,-.2,2.9,3.06,0x46535c);for(let a of [1.4,-2])pane(g,a-.4,a+.4,4.6,6.5,1,2,{out:.3});board('20',g,-.3,5.75,1.7,.95,'#262b2f',null,.29);board('WILDERNESS ROAD',g,-.4,4.45,3.8,.42,'#262b2f',null,.29,.95)
 // a storey of glass from a0 to a1 in panes of the widths given by cuts, with a row of small panes on top
 let steel=(w,a0,a1,b,cuts,y0,y1)=>{let n=cuts.length-1,at_=k=>a0+(a1-a0)*cuts[k];for(let i=0;i<n;i++){pane(w,at_(i),at_(i+1),y0,y1-.52,1,1,{out:-b,frame:S,bar:.07,kind:'shell'});pane(w,at_(i),at_(i+1),y1-.52,y1,1,1,{out:-b,frame:S,bar:.07,kind:'shell'})}for(let i=0;i<=n;i++)slab(w,at_(i)-.05,at_(i)+.05,b-.07,b+.04,y0,y1,S)}
 let screen=(w,a0,a1,b,y0,y1)=>{let m=(a0+a1)/2;patch(w,a0,a1,y0,y1,0x33344a,{kind:'shell',out:-b});for(let [u,v] of [[a0+.06,m-.05],[m+.05,a1-.06]]){for(let a of [u,v])slab(w,a-.03,a+.03,b-.12,b-.06,y0,y1,S);for(let y=y0+.1;y<y1-.05;y+=.27)slab(w,u,v,b-.1,b-.075,y,y+.03,S);slab(w,u,v,b-.12,b-.06,y0+1,y0+1.06,S)}}
 for(let [a0,a1,low,cuts,door] of [[3.2,8.45,.28,[0,.34,.67,1],[3.2,5.05]],[-8.45,-3.8,.62,[0,.25,.5,.75,1]]]){let b=.12,u=door?door[1]:a0
  slab(g,a0,a1,.02,1.1,-3,low,Q,'shell',20);steel(g,u,a1,b,cuts,low,3.3);if(door)screen(g,...door,b,low,3.3),slab(g,u-.09,u+.09,b-.1,b+.1,low,3.3,S)
  slab(g,a0,a1,.02,.5,3.3,3.62,S,'shell');steel(g,a0,a1,b,[0,.2,.4,.6,.8,1],3.62,6.75);slab(g,a0,a1,.02,.6,6.75,7.1,S,'shell');for(let a of [a0,a1])slab(g,a-.09,a+.09,0,.22,low,7,S)}
 {let e=look(f,17,D/2,3);slab(e,-D/2,D/2,.02,1,-3,.28,Q,'shell',20);steel(e,-D/2,D/2,.12,[0,.5,1],.28,3.3);slab(e,-D/2,D/2,.02,.5,3.3,3.62,S,'shell');steel(e,-D/2,D/2,.12,[0,.5,1],3.62,6.75);slab(e,-D/2,D/2,.02,.6,6.75,7.1,S,'shell');for(let a of [-D/2,D/2])slab(e,a-.09,a+.09,0,.22,.28,7,S)}
 for(let [w,s] of [[look(f,17,13.6,3),1],[look(f,.1,13.6,2),-1]])for(let c of [-9,-4,1,6])for(let y of [1.2,4.6])if(hash(c+s,y)>.35)sash(w,c,y,1.1,1.1,{nx:2,ny:1,frame:DARK,trim:C})}

// ---------------------------------------------------------------- the two office blocks across Wilderness Road
const FRAME=0xeeece5,SPANDREL=0xcdc2ab,PIERS=0xc2b7a4
// a grid of white columns and bands with glass set deep in it, along the wall g from a0 to a1
function officeGrid(g,a0,a1,y0,n,fh,bay,{deep=.55,spandrel=SPANDREL,kind='shell',panes=4,t=.22,col=.2,sill=.95}={}){
 let m=max(1,round((a1-a0)/bay)),w=(a1-a0)/m;patch(g,a0,a1,y0,y0+n*fh,spandrel,{kind:'shell',out:-deep})
 for(let j=0;j<=n;j++)slab(g,a0,a1,0,deep,y0+j*fh-t,y0+j*fh+t,FRAME,'shell');for(let i=0;i<=m;i++){let a=min(a1-col,max(a0+col,a0+i*w));slab(g,a-col,a+col,-.04,deep,y0,y0+n*fh,FRAME,'shell')}
 for(let j=0;j<n;j++)for(let i=0;i<m;i++)pane(g,a0+i*w+col,a0+(i+1)*w-col,y0+j*fh+sill,y0+(j+1)*fh-t,panes,1,{out:-deep+.04,kind,frame:DARK,bar:.05})}
const penthouse=(f,a0,a1,b0,b1,y)=>{mass(f,a0+1.2,a1-1.2,b0+1.2,b1-1.2,y,y+3,0x55595a,{top:null,type:3,win:[2.4,.8,.3,2.7],fh:3});hip(f,a0,a1,b0,b1,y+3,1.1,0xc3cbcc,21);band(f,a0,a1,b0,b1,y+2.7,y+3.05,0,PALEROOF);face('shell',[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(([a,b])=>at3(f,a,b,y+2.7)),[0,-1,0],PALEROOF)}
const OFFICE={type:3,win:[3.4,.7,.8,2.6],fh:3},ROOFTOP=0xc9c5bb
// a wall seen from the street has its a from right to left, so on this side of the road a runs west
const LIBRARY=grid(7724.2,7760.5,-.9822,-.1882),LANE=grid(7672,7746.6,.1887,-.982),QUAD=grid(7771.4,7764.4,-.9965,-.0823),RAILS=grid(7776.2,7745.8,-.5467,-.837)
function librarySquare(){
 level(24.4);let g=look(LIBRARY,24.4,0,0),shop=3.6,fh=3,n=4,H=shop+n*fh
 // the arcade: beige columns, shop windows behind them, white panels over them
 patch(g,-24.4,24.4,-3,shop,0x3b3f40,{kind:'shell',out:-2.6});for(let k=0;k<13;k++){let a=-24.4+k*48.25/12;slab(g,a,a+.55,0,.55,-3,shop-.6,PIERS,'shell');if(k<12)pane(g,a+.7,a+3.85,.2,2.7,2,1,{out:-2.55,frame:0xe8e6df,kind:'shell'})}
 slab(g,-24.4,24.4,-.15,.7,shop-.65,shop,FRAME,'shell');face('shell',[[-24.4,0,shop-.6],[24.4,0,shop-.6],[24.4,2.6,shop-.6],[-24.4,2.6,shop-.6]].map(p=>at3(g,...p)),[0,-1,0],SHADE)
 for(let [k,t,ink,on] of [[10,'LIBRARY SQUARE','#ffffff','#26364f'],[7,'PHARMACY','#ffffff','#a83a5b'],[4,'COFFEE','#3a3f42','#f4f3ee'],[2,'PHYSIOTHERAPY','#ffffff','#4f7f68']])board(t,g,-24.4+k*4.02+2.3,2.8,3,.42,ink,on,.17)
 mass(LIBRARY,0,48.9,.6,17.8,shop,H,SPANDREL,{...OFFICE,sides:[1,2,3],top:null});officeGrid(g,-19.2,24.4,shop,n,fh,3.8)
 // the white stair wall at the east end, with four slots, one above the other
 slab(g,-24.4,-19.2,-.25,7,shop,H+3,FRAME,'shell');for(let k=0;k<4;k++)pane(g,-22.3,-21.4,shop+.7+k*3.3,shop+2.7+k*3.3,1,2,{out:.29})
 slab(g,-19.2,24.4,0,.35,H,H+.9,FRAME,'shell');flat(LIB_SOUTH,H,ROOFTOP);for(let [x,z] of [[7695.5,7744.8],[7710.2,7746.6]])penthouse(grid(x,z,.9822,.1882),-5.4,5.4,-7.4,7.4,H+.2)}
function laneWing(){ // the long side of the same block, down the lane to the north, and its short northern end
 level(24.4);let shop=3.6,n=5,H=shop+n*3,l=114.4,w=look(LANE,l/2,0,0) // b runs into the building
 patch(w,-l/2,l/2,-4,shop,0x4a4e4f,{kind:'shell',out:-1});slab(w,-l/2,l/2,0,1.1,shop-.6,shop,FRAME,'shell');for(let k=0;k<=18;k++)slab(w,-l/2+k*(l-.6)/18,-l/2+k*(l-.6)/18+.6,0,.6,-4,shop-.5,PIERS,'shell');officeGrid(w,-l/2,l/2,shop,n,3,6.4)
 mass(LANE,0,l,0,17,-4,H,SPANDREL,{...OFFICE,sides:[1,2,3],top:null});flat(rect(LANE,0,l,0,17),H,ROOFTOP);parapet(LANE,0,l,0,17,H,H+.9,FRAME)
 let f=grid(7710.3,7637.4,.982,.1887);mass(f,0,17,0,17,-4,H,SPANDREL,{...OFFICE,sides:[0,1,3],top:ROOFTOP})
 for(let [x,z,d] of [[7682,7738,7],[7685,7721.8,5.6],[7687.7,7707,5.6],[7691,7690,6],[7694,7673,6],[7697.5,7655,6]])penthouse(grid(x,z,.982,.1887),-6.8,6.8,-d,d,H+.2)}
// In front of it a ramp turns back on itself, steps go up to a terrace, and the cars drive in under that. Two grids: RAMP along
// the wall between the two halves of the ramp, KERBSIDE along the front of the terrace, both with b towards the street
const RAMP=grid(7739.8,7764.15,.9942,.1076),KERBSIDE=grid(7755.25,7770.33,.982,.189),PLASTER=0xa9a7a0,EASTEND=grid(7775.45,7767.3,-.983,-.186),LOADING=grid(7779.1,7773.55,-.9956,-.0932)
function quadrant(){
 level(BASE-.5);let f=QUAD,p=3.15,g=look(f,22.7,0,0),fh=3.1,n=5,y0=6.2,H=y0+n*fh,A=x=>f.back(x,7764)[0]-22.7
 // the wall under the first floor, with slatted double doors behind the parked cars and shrubs along the top, and the blank wall west of it
 patch(g,A(7768),A(7729),-3,4.3,PLASTER,{kind:'shell',out:0});slab(g,A(7768),A(7729),0,.25,4.2,4.3,PLASTER,'shell');slab(g,A(7729.45),A(7724.1),-.7,1.5,-3,H+.6,PIERS,'shell')
 slab(g,A(7740.5),A(7730.5),-.5,0,-1,.95,CONCRETE);for(let [x0,x1] of [[7730.6,7733.1],[7733.85,7736.35],[7737.35,7740.4]]){let m=(x0+x1)/2;slab(g,A(x1)-.06,A(x0)+.06,-.03,0,1,3.18,0x8b857a);for(let [u,v] of [[x0,m-.02],[m+.02,x1]])patch(g,A(v),A(u),1.05,3.12,0x7d776c,{type:6,out:.05})}
 for(let x of [7730,7736.85])board([{t:'NO PARKING'},{t:'Tenants only'}],g,A(x),2.35,.6,.34,'#b5322b','#f4f3ee',.04)
 // the ramp: from the landing by the steps up to the west, round, and up again behind the wall
 {let R=RAMP,low=1.1,mid=2.55,top=p-.05,floor=0x77766f,o={rows:5,every:1.35,w:.05};slab(R,-.2,16.7,-.15,.15,-1,3.97,PLASTER,'shell');slab(R,-.2,16.7,.15,.32,3.3,3.45,0x7e868a)
  sloped(R,[8.55,low],[0,mid],.15,1.4,.18,floor);sloped(R,[0,mid],[-1.25,mid],-1.45,1.4,.18,floor);sloped(R,[0,mid],[16,top],-1.45,-.15,.18,floor)
  rail(R,[8.55,1.36,low],[0,1.36,mid],o);rail(R,[0,1.36,mid],[-1.2,1.36,mid],o);rail(R,[-1.2,1.36,mid],[-1.2,-1.4,mid],o);for(let a of [-1.1,1.6,4.3])post(R,a,1.2,-1,a<0?mid:mid-.17*a-.1,.05,STEEL,6)
  // stacked stone, and the name in plain letters on a panel that leans back a little
  slab(R,8.82,11.03,.15,.22,-1,3.87,0xc9c0a8,'shell',20);slab(R,11,16.7,.13,.24,3.5,4.42,0xcfc7b7);board('THE QUADRANT',look(R,13.05,.24,1),0,3.86,3.6,.5,'#5c6b7c',null,.03,.86);for(let i=0;i<7;i++)slab(R,11.25+i*.17,11.35+i*.17,.24,.26,4.12,4.21,i===4?0xb7c84a:0x5c6b7c)
  solid(R,-1.25,16.7,-1.4,1.4)}
 // the steps in two flights, and the terrace over the way into the parking
 {let S=KERBSIDE,W=[[-7.4,1.13],[-6.12,1.13],[-3.04,2.21],[-2.13,2.22],[.6,3.2]];sloped(S,[-9.4,.4],[-7.4,1.05],-4.3,-.9,.5,0x8f8a80);slab(S,-7.4,-6.12,-4.3,-.9,-1,1.05,0x8f8a80)
  for(let [a0,a1,h0,h1,k] of [[-6.12,-3.04,1.05,2.14,7],[-2.13,.6,2.14,p,6]])for(let i=0;i<k;i++)slab(S,a0+(a1-a0)*i/k,i===k-1?(a1<0?-2.13:1.3):a0+(a1-a0)*(i+1)/k,-4.3,-.9,-1,h0+(h1-h0)*(i+1)/k,i%2?0x8a867d:0x7d7a73)
  for(let i=1;i<5;i++){sloped(S,W[i-1],W[i],-.9,-.65,3,PLASTER);for(let b of [-.78,-4.2])rail(S,[W[i-1][0],b,W[i-1][1]],[W[i][0],b,W[i][1]],{rows:4,every:1.45,w:.05,h:.87})}
  let ring=[[1.2,-7.3],[13.9,-8.4],[14.1,-1.2],[11.9,0],[0,0],[0,-.65],[1.2,-.65]].map(q=>S.at(...q));flat(ring,p,0x8f8a7f,20);face('shell',[[1.2,-7.3],[13.8,-8.5],[13.8,-.3],[1.2,-.3]].map(([a,b])=>at3(S,a,b,2.75)),[0,-1,0],0x6f6b63)
  slab(S,-.35,1.9,-.3,0,-1,3.75,PLASTER,'shell');slab(S,1.9,11.9,-.3,0,2.76,3.75,PLASTER,'shell');slab(S,1.2,1.45,-7.3,-.3,-1,p-.02,PLASTER,'shell');slab(S,10.1,10.35,-7.6,-.3,-1,p-.02,PLASTER,'shell');patch(look(S,5.7,-7.3,1),-4.5,4.5,-1,2.76,0x26282a,{kind:'shell',out:0});rail(S,[.83,-.15,3.75],[11.9,-.15,3.75],{h:.31,rows:1,every:1.28,w:.05});slab(S,-.34,11.9,-.01,.012,3.11,3.13,0x8f8d86);slab(S,2,10,-.45,-.15,-.5,.03,0x4a4b49)
  slab(S,4.4,7,-1.5,-1.4,2.67,2.74,0xffffff);slab(S,5.8,6.15,-2.1,-1.8,-.4,1.5,0xe9e8e2);slab(S,5.78,6.17,-2.12,-1.78,1.2,1.3,0x2f5f8f);for(let i=0;i<4;i++)rod(S,[6.3,-2,1+i*.27],[6.32,-2,1+(i+1)*.27],.08,i%2?0xc23a30:0xf3f3ef)
  {let k=look(S,.42,0,1);patch(k,-.3,.12,2,2.75,0xf0f0ea,{out:.03});patch(k,-.2,.02,2.32,2.62,0x2c3f74,{out:.035});patch(k,-.3,.12,2,2.12,0x24314f,{out:.035})}
  // the block with the roller shutter, half a metre farther out
  slab(S,11.88,15,-3,.62,-1,3.9,PLASTER,'shell');{let k=look(S,13.4,.62,1);slab(k,-1,1,-.03,0,.75,2.62,0x8b857a);patch(k,-.92,.92,.85,2.55,0xb3aea4,{type:6,out:.05});patch(k,-.13,.13,1.6,1.95,0xf4f3ee,{out:.08})}
  solid(S,-7.4,1.4,-4.3,-.65);solid(S,-.35,1.9,-.3,0);solid(S,1.2,1.45,-7.3,-.3);solid(S,10.1,10.35,-7.6,-.3);solid(S,11.88,15,-3,.62);furniture.push([...S.at(1.3,-7.2),...S.at(10.2,-7.5),.2,false])}
 // farther east the loading bays: a wall with two wide gates of wire mesh, and grass on top
 {let q=LOADING,k=look(q,4.35,0,0),X=a=>4.35-a;patch(k,-4.35,4.35,-3,3.65,PLASTER,{kind:'shell',out:0});slab(k,-4.35,4.35,0,.3,3.65,3.87,PLASTER,'shell');for(let [a0,a1] of [[.6,3.25],[4.48,7.15]]){slab(k,X(a1)-.06,X(a0)+.06,-.04,0,.85,2.64,0x8b887f);patch(k,X(a1),X(a0),.98,2.58,0x25282a,{out:.05});patch(k,X(a1),X(a0),.98,2.58,0xa9adaf,{type:22,out:.075,kind:'rail'});slab(k,X((a0+a1)/2)-.05,X((a0+a1)/2)+.05,-.09,-.05,.98,2.58,STEEL);board([{t:'LOADING BAY'},{t:'ONLY'}],k,X((a0+a1)/2),2.38,.5,.36,'#33383b','#f4f3ee',.1)}board([{t:'LOADING ZONE'},{t:'THE QUADRANT ONLY'}],k,X(3.87),2.4,1,.42,'#a83232','#f4f3ee',.04)
  for(let a=.3;a<5.2;a+=.42){let [x,z]=q.at(a,.55);shape(clump(),a%1<.5?0x8fae4e:0x7a9a44,x,BASE+3.3-gnd(x,z),z,.7,.75,.7,0,a*5)}}
 flat([[7724.2,7760.5],[7768,7764.2],[7769.9,7772.3],[7778.9,7773.1],[7780.9,7762.3],[7786,7739.5],[7729.6,7735]],p,0xa89f92)
 for(let x=7730;x<7766;x+=1.05)if(hash(x,3)>.2){let [X,Z]=f.at(A(x)+22.7,.35),k=hash(3,x);shape(shrub,k>.6?0x9dbf74:0x7fa05a,X,BASE-.5+4.35+.35*k-gnd(X,Z),Z,1.2+.5*k,.7+1.1*k,.7,0,x)}
 // glass in thin frames behind them, and five storeys of white columns and bands over that
 let c=(A(7728.95)+A(7766.7))/2+22.7,h=(A(7728.95)-A(7766.7))/2,m=look(f,c,.4,0),fr=0x8d9294;pane(m,-h,h,p,y0-.65,20,1,{out:-.6,frame:fr,kind:'shell'});pane(m,-h,h,y0-.65,y0-.14,20,1,{out:-.6,frame:fr,kind:'shell'});for(let k=0;k<=5;k++){let a=min(h-.2,max(.2-h,-h+k*2*h/5));slab(m,a-.2,a+.2,-.04,.5,p,y0,FRAME,'shell')}
 face('shell',[[-h,0,y0-.14],[h,0,y0-.14],[h,.6,y0-.14],[-h,.6,y0-.14]].map(q=>at3(m,...q)),[0,-1,0],SHADE);officeGrid(m,-h,h,y0,n,fh,7.55,{deep:.4,t:.14,sill:.98});slab(m,-h,h,-.05,.4,H-.2,H+.8,FRAME,'shell')
 // the east end: a strip of glass with pale green panels, the lift in its frame of white steel, and a blank pier that turns the corner to the balconies
 for(let k=0;k<=n;k++){let y=y0+(k-1)*fh;patch(g,A(7772),A(7766.8),y,y+1.1,0xb9c9b8,{kind:'shell',out:-.95});pane(g,A(7772),A(7766.8),y+1.1,y+fh,2,1,{out:-.95,kind:'shell'})}
 {let E=EASTEND,top=H+3,s=0xdfe5e6;slab(E,0,3.3,0,2,p,top,PIERS,'shell');slab(E,3.3,9,1.6,2,H,top,PIERS,'shell');for(let k=1;k<6;k++)slab(E,.02,3.28,-.012,0,p+k*fh,p+.03+k*fh,0x9d978a);let r=(b0,b1,a,side)=>glazed('shell',[[a,b0,p],[a,b1,p],[a,b1,top],[a,b0,top]].map(q=>at3(E,...q)),aside(E,side),1,6,s,.1);pane(look(E,4.4,-2.05,0),-1.12,1.12,p,top,1,6,{out:0,frame:s,bar:.1,kind:'shell'});r(-2.05,1.5,3.28,-1);r(-2.05,1.5,5.52,1)
  for(let a of [3.28,5.52])slab(E,a-.09,a+.09,-2.13,-1.95,p,top,WHITE,'shell');slab(E,3.2,5.6,-2.15,1.6,top,top+.3,WHITE,'shell');let l=(top-p)/6;for(let k=0;k<6;k++){let y=p+k*l;rod(E,[k%2?3.3:5.5,-1.9,y],[k%2?5.5:3.3,-1.9,y+l],.09,WHITE);slab(E,3.28,5.52,-2.1,-2,y-.08,y+.08,WHITE)}
  let w=turnedTo(7779.2,7753,[.983,.186]);patch(w,-13.6,9.2,-3,top,SPANDREL,{kind:'shell',out:0});for(let k=0;k<n;k++){let y=y0+k*fh;pane(w,-13.2,8.6,y+.1,y+2.5,14,1,{out:.04,kind:'shell'});slab(w,-13.4,8.8,-1.5,0,y-.2,y,FRAME,'shell');slab(w,-13.4,8.8,-1.5,-1.35,y,y+1,FRAME,'shell');for(let a of [-13.3,-8.9,-4.5,-.1,4.3,8.7])slab(w,a-.1,a+.1,-1.5,0,y,y+2.9,FRAME)}
  face('shell',[[0,0,-3],[0,5.6,-3],[0,5.6,top],[0,0,top]].map(q=>at3(E,...q)),aside(E,-1),PIERS)
  // round the corner a narrow front with a window and a white balcony on every floor
  let u=look(E,-1.9,5.4,0);patch(u,-2,1.9,-3,top,SPANDREL,{kind:'shell',out:0});for(let k=0;k<=n;k++){let y=y0+(k-1)*fh+.3;if(k<n||1)pane(u,-.4,1.6,y+.1,y+2.5,2,1,{out:.03,frame:0x55595a,kind:'shell'});slab(u,-2.1,.2,-1.5,0,y-.2,y,FRAME,'shell');slab(u,-2.1,.2,-1.55,-1.45,y-.2,y+1,WHITE,'shell');slab(u,-2.1,-2,-1.5,0,y,y+1,WHITE,'shell');slab(u,.1,.2,-1.5,0,y,y+1,WHITE,'shell');slab(u,.2,1.75,-.25,0,y-.25,y,FRAME,'shell')}
  // the entrance: a dark flat roof with a grey edge, and a screen of dark boards beside it
  let q=grid(7766.6,7768.2,.996,.082);slab(q,0,2.9,-4,0,5.8,6.2,0x9ea2a6,'shell');slab(q,.12,2.78,-3.9,-.12,6.18,6.22,0x2f3940);for(let a of [.3,2.6])post(q,a,-.3,p,5.8,.08,STEEL,8);let v=grid(7767.7,7768.9,.98,.198);for(let i=0;i<8;i++)slab(v,0,2.2,-.05,.02,p+.05+i*.24,p+.25+i*.24,0x4a2a24);for(let a of [0,1.1,2.2])slab(v,a-.05,a+.05,-.02,.08,p,p+2,STEEL)}
 flat([...rect(QUAD,4.8,42.4,.6,26.5)],H,ROOFTOP);flat([[7775.45,7767.3],[7766.8,7765.6],[7766.5,7740],[7781.8,7740],[7777.6,7761.5]],H+3,ROOFTOP);{let r=grid(7755,7736.4,.996,.085);upright(look(r,0,0,0),27,p-1,H,SPANDREL,1)}{let w=turnedTo(7726,7750.5,[-1,0]);patch(w,-12,12,p,H,SPANDREL,{kind:'shell',out:0});patch(w,-9,-2,y0,H,FRAME,{kind:'shell',type:3,win:[3.4,.7,.9,2.6]})}
 for(let [x,z] of [[7729.8,7752.6],[7744.6,7753.8],[7759.7,7755]])penthouse(grid(x,z,.996,.082),-5.3,5.3,-7.6,7.6,H+.3);penthouse(grid(7772.9,7757.4,.983,.186),-5.3,4,-4,4,H+3.2)}
// the wing beside the railway, and the court in the middle of the blocks
function railWing(){
 level(BASE);let f=RAILS,[a0,a1,d]=[6,119,14.6],H=25.3;mass(f,a0,a1,0,d,-4,H,SPANDREL,{...OFFICE,fh:3.1,sides:[1,2,3],top:ROOFTOP});parapet(f,a0,a1,0,d,H,H+.9,FRAME)
 let w=look(f,(a0+a1)/2,0,0),h=(a1-a0)/2;patch(w,-h,h,-3,3.6,SPANDREL,{kind:'shell',out:0});officeGrid(w,-h,h,3.6,7,3.1,6.3)
 for(let k=0;k<6;k++)penthouse(grid(...f.at(15+k*18.6,d/2),.837,-.5467),-6.4,6.4,-6,6,H+.2)}
function court(){
 level(BASE);let y=3.2;flat(COURT,y,0xa99a86,20);around(COURT,(x,z,l,nx,nz)=>strip('shell',x,z,l,nx,nz,-4,y+1,PIERS))
 let f=grid(7702,7693.6,.978,.208);mass(f,0,28,-1,12.4,y,y+6.4,FRAME,{...OFFICE,fh:3.2,top:null});hip(f,-.6,28.6,-1.6,13,y+6.4,.9,0xc3cbcc,21);let k=grid(7726,7712.6,.982,.19);mass(k,0,10.4,0,18.6,y,y+3.6,FRAME,{...OFFICE,fh:3.6,top:null});hip(k,-.6,11,-.6,19.2,y+3.6,.8,0xc3cbcc,21)}
function creamHouse(){ // at the end of the road: one long storey of cream under a dark sheet roof
 let f=grid(7797.1,7754.6,.566,.8244),C=0xe6dfc6,R=0x5b6670;level(highest(rect(f,0,20,0,11))-.1);mass(f,0,20.1,0,10.9,-3,3.1,C,{top:null}) // b goes to the south-west
 hip(f,-.7,20.8,-.7,11.6,3.1,2.9,R,21,1.6,1.6);band(f,0,20.1,0,10.9,2.9,3.12,.65,0x39434b);let g=look(f,10.05,10.9,1)
 for(let c of [-8,-5.4,-1.2,1.6,6.6])sash(g,c,.9,1.1,1.3,{trim:WHITE});for(let c of [-3.4,4.2]){patch(g,c-.55,c+.55,0,2.2,0x4a3426,{out:.05});slab(g,c-.9,c+.9,-1,0,-1,.04,SHADE)}for(let c of [-6,0,6])sash(look(f,10.05,0,0),c,.9,1.3,1.2);sash(look(f,20.1,5.4,3),0,.9,1.4,1.3);sash(look(f,0,5.4,2),0,.9,1.4,1.3)
 for(let [a,b] of [[4,3.4],[9.5,3.4],[15,3.4]])face('trim',[[a-2,b-1,.42],[a+2,b-1,.42],[a+2,b+.8,.42],[a-2,b+.8,.42]].map(([a,b])=>at3(f,a,b,3.1+2.9*(b+.7)/6.15+.12)),[0,1,0],0x26303f)}

// ---------------------------------------------------------------- outlines of the open map, and where each building stands
const TURRET=[[7793.7,7842.3],[7776.8,7840.1],[7775.7,7848.9],[7772.9,7848.5],[7772.6,7851.3],[7774.8,7851.5],[7774.7,7852.7],[7774.1,7853.1],[7773.5,7854.4],[7773.3,7855.8],[7773.6,7857.3],[7774.7,7858.8],[7775.9,7859.6],[7777.3,7859.8],[7780.3,7858.7],[7781.5,7860.3],[7783.5,7860.5],[7784.9,7859.4],[7791.4,7860.2]]
const GARAGE=[[7573.5,7799],[7567.4,7799.3],[7567.3,7803.1],[7563.8,7803.3],[7563.6,7808.3],[7561.8,7810.4],[7561.6,7845.9],[7557,7846.8],[7557.6,7851.8],[7563.4,7850.8],[7564.1,7852.2],[7572.1,7852.2],[7572.2,7856.9],[7613.2,7856.6],[7613,7851.9],[7617.5,7851.9],[7617.1,7812.6],[7620.5,7812.3],[7620.5,7807.5],[7604.9,7807.8],[7604.7,7803.1],[7573.5,7803.3]]
const TWELVE=[[7593.8,7754.5],[7591.9,7763.7],[7593.6,7764],[7590.9,7776.9],[7593.4,7777.4],[7591.3,7787.5],[7604.2,7790.2],[7604.9,7786.7],[7607.6,7787.3],[7609.4,7778.8],[7603.7,7777.7],[7604.3,7774.6],[7598.9,7773.5],[7601.7,7759.8],[7605.8,7760.6],[7606.5,7757.1]]
const FOURTEEN=[[7625.6,7757.7],[7619.3,7756.4],[7613.5,7785.8],[7627.9,7788.6],[7629.6,7780.4],[7621.5,7778.6]]
const LIB_SOUTH=rect(LIBRARY,0,48.9,.05,17.8),VILLA=grid(7684.4,7822.2,1,0),COURT=[[7690.5,7746],[7699.5,7700],[7710.5,7655.5],[7716,7655],[7772.5,7740],[7729,7735.8],[7726.5,7742.8],[7690.6,7735.9]]
const [SY1,SY2]=[grid(7797.3,7833.6,.9941,.108),grid(7794.9,7846.1,.9948,.1016)]
const cottage=()=>{longHouse(SY1,13.9,10.4,{veranda:false});mass(SY1,13.9,19,5.2,10.4,-4,2.8,WHITE,{top:0xb9bebd});sash(look(SY1,19,7.8,3),0,1,1.2,1.2)}
// ---------------------------------------------------------------- gates, tanks, signs and everything else outside
const K=CITY.kit([0,0],[1,0],{sparse:1}),KG=CITY.kit([7725.3,7778.6],[.9792,.2028],{sparse:1})
const ACROSS=atan2(.9792,.2028),DOWN=atan2(-.2028,.9792) // headings along a and along b
const facing=(x,z,r)=>grid(x,z,cos(r),-sin(r)) // a grid on the ground at x, z: its front, b below 0, looks along (-sin r, -cos r)
const ground=(x,z)=>level(gnd(x,z))
// the white pillars of the gates: square, with a stepped collar and a pointed cap
const pillar=(x,z,h=2.1,w=.4,tip=.36)=>near(x,z,1,()=>{ground(x,z);let f=G,[a,b]=back(x,z),part=(o,y0,y1)=>slab(f,a-w-o,a+w+o,b-w-o,b+w+o,y0,y1,WHITE);part(.06,-.5,.3);part(0,.3,h-.3);part(.07,h-.3,h-.15);part(.14,h-.15,h);turned('trim',x,z,[[(w+.14)*1.4,h],[.02,h+tip]],4,WHITE,8,PI/4+atan2(.2028,.9792));solid(f,a-w,a+w,b-w,b+w,.05)})
// a boom: a box with a cap, and its arm standing open. n is the way the arm would lie across the lane
const boom=(x,z,n,l,box_1=0xf0efe9,cap=0xb5322b)=>near(x,z,l,()=>{ground(x,z);let f=grid(x,z,...n);slab(f,-.18,.18,-.18,.18,0,1.05,box_1);slab(f,-.2,.2,-.2,.2,1.05,1.2,cap);let k=.97,s=.243;for(let i=0;i<6;i++)rod(f,[.1+l*i/6*s,-.25,1+l*i/6*k],[.1+l*(i+1)/6*s,-.25,1+l*(i+1)/6*k],.09,i%2?0xc23a30:0xf3f3ef);furniture.push([x,z,x,z,.22,false])})
const bollard=(x,z,c=0xf0c52a,top=0xc0392b)=>{pole(c,x,.42,z,.13,.85,.13);pole(top,x,.8,z,.14,.16,.14);furniture.push([x,z,x,z,.08,false])}
const sign=(x,z,r,w,y0,y1,rows,ink,on,{posts=0x3a5f9a,reach=2,back=rows}={})=>near(x,z,reach,()=>{ground(x,z);let f=facing(x,z,r),[X,Z]=f.at(0,.04);box(WHITE,X,(y0+y1)/2,Z,w,y1-y0,.08,0,r);for(let s of [-1,1])slab(f,s*(w/2-.12)-.04,s*(w/2-.12)+.04,.08,.16,-.3,y1+.06,posts);for(let [g,t] of [[f,rows],[look(f,0,.08,1),back]])board(t,g,0,(y0+y1)/2,w-.04,y1-y0-.04,ink,on,.02);furniture.push([...f.at(-w/2,.04),...f.at(w/2,.04),.06,false])})
const red=t=>({t,on:'#b5322b',left:1}),line=t=>({t,left:1}),aimed=(l,d)=>l.map(q=>q.left?{...q,t:d+' '+q.t}:q)
// leaves that come from one point and bend over, as one shape. Each is [direction, how far it reaches, how high it rises, how
// far it falls, half its width]
const spray=list=>{let p=[];for(let [a,o,h,d,w] of list){let c=cos(a),s=sin(a),P=(k,i)=>{let r=.02+o*k**1.2,y=h*k-d*k*k,e=[-w,w,0][i]*(1-k**3),low=i===2?.4*w:0;return [r*c-e*s,y-low,r*s+e*c]}
 for(let k=0;k<4;k++)for(let i=0;i<3;i++){let j=(i+1)%3,q=[P(k/4,i),P(k/4,j),P((k+1)/4,j),P((k+1)/4,i)];for(let v of [0,1,2,0,2,3])p.push(...q[v])}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.computeVertexNormals();return g}
let straps,crown,spike,bough,sprig,flowers
const clump=()=>straps??=spray(Array.from({length:17},(_,i)=>[i*2.4,.3+.4*i/17,1.1-.5*i/17+.16*sin(i*5),.62+.12*sin(i*3),.022])) // agapanthus and the like
const head=()=>crown??=spray(Array.from({length:42},(_,i)=>{let k=i/42;return [i*2.4,.16+.56*k**.7,.84-.5*k,.24+.92*k,.036-.008*k]})) // the head of a tree aloe: long leaves that arch over and hang
const tuft=()=>sprig??=spray(Array.from({length:7},(_,i)=>[i*2.4,.42,.42-.03*i,.2,.11])) // a few broad leaves at the end of a twig
const blade=()=>spike??=new T.ConeGeometry(.5,1,4,1,true).translate(0,.5,0),BARE=0x8f7d66
// a round limb through points [x, y, z], y above the ground, that gets thinner from t to end
const limb=(c,p,t,end=t*.6)=>{for(let i=1;i<p.length;i++){let [a,b]=[p[i-1],p[i]],w=t+(end-t)*(i-.5)/(p.length-1),e=.22*w/hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),m=(u,v)=>u.map((q,k)=>q+(q-v[k])*e);beam(c,...m(a,b),...m(b,a),w,bough??=new T.CylinderGeometry(.46,.53,1,7,1,true))}}
// a tree aloe, limb by limb: [along, height, along, height ..., the limbs it forks into], in the hospital's grid. A limb without
// any ends in a head of leaves, s across. b: how far from the front it stands, own: every point has its own b as a third number,
// poor: how few leaves are left
function aloe(b,t,s,tree,{poor=0,col=0x66794c,own=false}={}){
 let N=own?3:2,[x0,z0]=at(tree[0],own?tree[2]:b),g=gnd(x0,z0)-BASE,P=(a,y,b)=>{let [x,z]=at(a,b);return [x,y-g,z]};s*=1.15
 let grow=(l,from,b,t,deep)=>{let n=l.findIndex(q=>typeof q!=='number'),way=n<0?l:l.slice(0,n),forks=n<0?[]:l.slice(n),p=from?[from]:[],w=t*(deep?.8:.82)
  for(let i=0;i<way.length;i+=N)p.push(P(way[i],i||deep?way[i+1]:g-.2,own?way[i+2]:b+=deep?.3*(hash(way[i],way[i+1]+i)-.5):0));limb(BARE,p,t,w)
  forks.forEach(q=>grow(q,p.at(-1),b,w*(forks.length>1?.8:1),deep+1));if(forks.length)return
  let [x,y,z]=p.at(-1),k=hash(x,z)*6,r=s*(.88+.24*hash(z,y));if(poor)shape(head(),0x8a7048,x,y+.06,z,r*.5,-.01+r*.4,r*.5,PI,k);else shape(head(),col,x,y-.04,z,r,r,r,0,k)
  shape(head(),0x8f7650,x,y+.02,z,r*.36,r*.5,r*.36,PI,k+1);if(poor)shape(head(),col,x,y,z,r*.55,r*.6,r*.55,0,k)}
 grow(tree,null,b,t,0);furniture.push([x0,z0,x0,z0,t*.5,false])}
// a frangipani without most of its leaves: a short knotted trunk at x, z, and limbs that fork again and again until their ends
// lie on a low dome round u, v. Every limb has its share of that dome, [from, to] round it and [from, to] up it
const frangipani=(x,z,u=x,v=z,{h=5.1,low=2.7,w=5.3}={})=>{let C=0x7d7262,fork=1.45,end=(a,e)=>{let k=.9+.14*hash(a,e),r=w/2*cos(e*PI/2)**.8*k;return [u+r*cos(a),low+(h-low)*sin(e*PI/2)*k,v+r*sin(a)]}
 let grow=(p,[a0,a1,e0,e1],t,n)=>{let to=end((a0+a1)/2+.16*(hash(p[0],a1)-.5)*(a1-a0),(e0+e1)/2),k=[1,.55,.44,.36,.42][n],q=p.map((c,i)=>c+(to[i]-c)*k),l=hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),m=p.map((c,i)=>(c+q[i])/2+(i===1?-.09*l*n**.5:.14*l*(hash(c,q[i])-.5)))
  limb(C,n?[p,m,q]:[p,q],t,t*.76);if(!n){if(hash(q[0],q[2])<.7)shape(tuft(),hash(q[2],p[0])<.4?0xb9c06a:0x8fa355,q[0],q[1]-.02,q[2],.17,.34,.17,0,a0*7);return}
  let round_=(a1-a0)*cos((e0+e1)*PI/4)*w/2>(e1-e0)*PI/2*(h-low),m_=[,2,3,3,3][n];for(let i=0;i<m_;i++){let [c,d]=[i/m_,(i+1)/m_];grow(q,round_?[a0+(a1-a0)*c,a0+(a1-a0)*d,e0,e1]:[a0,a1,e0+(e1-e0)*c,e0+(e1-e0)*d],t*.7,n-1)}}
 limb(C,[[x,-.1,z],[x+.07,fork*.5,z-.05],[x-.02,fork,z]],.42,.3);rock(C,x+.13,fork*.62,z,.28,.24,.28);rock(C,x-.08,fork*.92,z+.06,.36,.28,.34);rock(C,x,.05,z,.62,.3,.6)
 for(let i=0;i<4;i++)grow([x,fork*.95,z],[i*PI/2+.5,(i+1)*PI/2+.5,0,.62],.17,4);grow([x,fork*.95,z],[0,2*PI,.62,1],.15,4);furniture.push([x,z,x,z,.24,false])}
// the crown of a bottlebrush in flower: cards with narrow grey-green leaves and coral-red brushes on them
function flowering(){if(flowers)return flowers
 let c=document.createElement('canvas');c.width=c.height=256;let k=c.getContext('2d'),spot=(i,far)=>{let a=hash(i,1)*7,r=sqrt(hash(2,i))*far;return [128+r*cos(a),128+r*sin(a),hash(i,3)*7]},dab=(x,y,r,l,w,tint)=>{k.save();k.translate(x,y);k.rotate(r);k.fillStyle=tint;k.beginPath();k.ellipse(0,0,l,w,0,0,7);k.fill();k.restore()}
 for(let i=0;i<620;i++){let [x,y,r]=spot(i,114);dab(x,y,r,11,1.9,['#5f7250','#7c8f62','#4d5f3d','#93a57c'][i%4])}
 for(let i=0;i<120;i++){let [x,y,r]=spot(i+.5,106);dab(x,y,r,9,4.6,['#a92a37','#b93344','#96222f'][i%3]);for(let j=-3;j<4;j++)dab(x+j*2.5*cos(r),y+j*2.5*sin(r),r+PI/2+.12*j,4.4,.75,j%2?'#f0717c':'#dc4457')}
 let map=new T.CanvasTexture(c),p=[],n=[],u=[],s=[],o=new T.Object3D(),v=new T.Vector3();map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 for(let i=0;i<16;i++){let y=1-2*(i+.5)/16,a=i*2.39996,r=sqrt(1-y*y),q=.6+.4*hash(i,5);o.position.set(r*cos(a)*.5*q,y*.38*q,r*sin(a)*.5*q);o.rotation.set(hash(i,6)*6,hash(i,7)*6,hash(i,8)*6);o.scale.setScalar(.55+.3*hash(i,9));o.updateMatrix()
  for(let [e,f] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){v.set(e-.5,f-.5,0).applyMatrix4(o.matrix);p.push(v.x,v.y,v.z);u.push(e,f);let m=v.clone(),b=.7+.3*max(0,min(1,v.y*.9+v.length()*.9));m.y+=.25;m.normalize();n.push(m.x,m.y,m.z);s.push(b,b,b)}}
 flowers=new T.BufferGeometry();for(let [k,l,d] of [['position',p,3],['normal',n,3],['uv',u,2],['color',s,3]])flowers.setAttribute(k,new T.Float32BufferAttribute(l,d));materials.set(flowers,leafMat(map));foliageSet.add(flowers);return flowers}
// a bottlebrush: thin dark stems that lean apart, and a loose crown that hangs at its edge. [x, z] is the middle of the crown,
// foot where the stems come out of the ground, low the share of the height below the crown, faded: past its best
function bottlebrush(x,z,{h,w,low=.36,foot=[x,z],stems=4,faded=0}){
 let [u,v]=foot,C=0x51463d,y0=h*low,mid=(h+y0)/2,half=(h-y0)/2,size=i=>1.15+.05*w+.45*hash(z,i),t=.07+.0115*h
 for(let i=0;i<stems;i++){let a=i*2*PI/stems+2*hash(x,i),r=w*(.1+.14*hash(i,z)),e=[x+r*cos(a),y0+half*.25,z+r*sin(a)],k=[u+(e[0]-u)*.3+.25*cos(a+1),y0*.5,v+(e[2]-v)*.3+.25*sin(a+1)];limb(C,[[u+.18*cos(a),-.2,v+.18*sin(a)],k,e],t*(.75+.5*hash(i,x)),t*.5)
  for(let j=-1;j<2;j++){let b=a+j*.85,q=w*(.28+.1*hash(j,i)),m=[x+q*.6*cos(b),mid-half*.15,z+q*.6*sin(b)];limb(C,[j<0?k:e,m,[x+q*cos(b),mid+half*(.2+.4*hash(i,j)),z+q*sin(b)]],t*(j<0?.6:.45),t*.14)}}
 let fresh=new T.Color(1.75,1.6,1.62),pale=new T.Color(1.4,1.32,1.3),deep=new T.Color(.62,.6,.56),old=new T.Color(1,.86,.66),dry=new T.Color(.72,.72,.52),put=(c,p,s,a)=>shape(flowering(),c,...p,s,s*.92,s,0,a)
 for(let i=0;i<14;i++){let a=i*2.4,r=w*.25*sqrt(i/14);put(deep,[x+r*cos(a),mid+half*(.45-.9*hash(i,x)),z+r*sin(a)],w*.3+.4,a)}
 for(let i=0,n=round(10+w*(h-y0)*1.35);i<n;i++){let k=1-1.8*(i+.5)/n,a=i*2.39996+x,q=.8+.24*hash(i,z),s=size(i),r=sqrt(max(0,1-k*k))*(w/2-.4*s)*q,y=mid+(half-.36*s)*k*q-(k<-.3?.5*hash(i,3):0);if(hash(i,w)<.1)continue
  put(faded?hash(i,x)<faded?dry:old:hash(x,i)<.55?fresh:pale,[x+r*cos(a),y,z+r*sin(a)],s,a)}
 treeFoot(u,v,.2,[[u,0,v,.2],[u,y0*.5,v,.16]])}
const strelitzia=(x,z,h=5)=>{for(let i=0;i<5;i++){let X=x+1.1*cos(i*1.3)*hash(i,x),Z=z+1.1*sin(i*1.3)*hash(z,i),l=h*(.6+.4*hash(i,z));pole(0x7a7355,X,l*.3,Z,.16,l*.6,.16);for(let j=0;j<8;j++)shape(blade(),j%2?0x4f7a3f:0x68904c,X,l*.55,Z,.5,1.5+.6*hash(j,i),.06,0,i+j*.42*(j%2?1:-1),(j-3.5)*.28)}}
// a ribbed water tank, r and h its radius and height
const waterTank=(x,z,r=1.125,h=2.95,c=0x525d5a)=>{let k=h/2.95,p=[[r,.05]];for(let i=1;i<9;i++)p.push([r,i*.28*k-.1],[r*.965,i*.28*k-.05],[r,i*.28*k]);turned('trim',x,z,[...p,[r,2.45*k],[r*.55,2.78*k],[r*.5,h-.02],[.02,h]],16,c);furniture.push([x,z,x,z,r,false])}
const FENCE=0x5b6672,PILLARED=['bars',{h:2,foot:.12,wall:0xb4b5b2,col:0x7f8a88,piers:4.4}],WHITES=['bars',{h:2.1,foot:.12,wall:0xefeee8,col:0x8a9492,piers:4.6}],PALISADE=['bars',{h:2.05,col:FENCE,piers:2.9}],TALL=['bars',{h:2.25,col:FENCE,piers:2.9}],RAILING=['bars',{h:1.95,col:0x5b7f73,piers:3}],LINE=(a,b=-2.05)=>at(a,b)
const south=x=>{let i=HARFIELD.findIndex((p,k)=>k&&p[0]>=x),[a,b]=HARFIELD[i-1],[c,d]=HARFIELD[i];return [x,b+(d-b)*(x-a)/(c-a)]}
const on=(p,look_)=>[...p,...look_],OPEN=['open'],GATE=at(-8.42,-1.75) // the pillar between the drive and the way in for walkers
// Every fence of the grounds, from building to building. open: where a gate stands open or a boom takes its place
const FENCES=[
 // from the corner of number 20 along the pavement, past the two gates and the walkers' way in, to the delivery yard
 [on([7686.4,7768.9],PALISADE),on(at(-34.5,-1.62),['bars',{h:2.05,foot:.42,wall:WHITE,col:FENCE,piers:12}]),on([7694.7,7770.7],OPEN),on([7699.2,7771.6],['bars',{h:2.05,foot:.35,wall:WHITE,col:FENCE,piers:12}]),on([7709.9,7773.7],OPEN),on(GATE,PALISADE),on(at(-6.35,-2),OPEN),on(at(-5.4,-2.4),TALL),on(at(.7,-2.95),TALL),on(at(19,-2.95),TALL),on(at(34.25,-2.94),TALL),on(at(46.45,-2.93),['gate',{h:2,type:17,col:FENCE}]),on(at(47.6,-2.93),TALL),at(47.63,-.2)],
 // round the generators: a white wall towards the yard, with wire on it, and the railing
 [on(at(67.6,1.9),PALISADE),on(at(67.6,.8),PALISADE),on(at(64.2,.8),['wall',{h:2.05,col:CREAM,piers:9,zap:1}]),on(at(59.95,.78),['wall',{h:2.05,col:CREAM,piers:9,zap:1}]),on(at(60.25,-2.85),['bars',{h:2.2,col:FENCE,piers:3,zap:1}]),on(at(72.4,-2.9),PALISADE),on(at(72.4,-1.4),['gate',{h:2,type:17,col:FENCE}]),on(at(72.4,-.2),PALISADE),at(72.4,1.9)],
 // the way out by the railway, along the tracks, and back between the neighbours to Harfield Road
 [on(at(83.9,3.9),PALISADE),on([7807.3,7792.2],PALISADE),on([7808.7,7792.5],OPEN),on([7815.2,7793.9],PALISADE),on([7825.5,7794.5],PALISADE),on([7852,7838.5],['wall',{h:1.9,col:CREAM,piers:4}]),on([7830.4,7839],['wall',{h:1.9,col:CREAM,piers:4}]),on([7828.4,7869.9],RAILING),
  on(south(7765),RAILING),on(south(7692),RAILING),on(south(7679.5),['gate',{h:1.9,type:17,col:0x5b7f73}]),on(south(7672.8),RAILING),on(south(7633),['wall',{h:2.2,col:CREAM,piers:4.6}]),on(south(7618.6),OPEN),on(south(7608),RAILING),on(south(7560),RAILING),on([7557,7861.3],RAILING),[7556.6,7858.4]],
 // the row on Wilderness Road
 [on([7625.6,7757.7],PILLARED),on(LINE(-98),OPEN),on(LINE(-91.5),PILLARED),on(LINE(-78.4),PILLARED),on(LINE(-75),PILLARED),on(LINE(-64.5),OPEN),on(LINE(-58),PALISADE),[7670,7765.4]],
 // number 14 behind its white pillars, with the drive to number 12 beside it
 [on([7606.5,7757.1],WHITES),on(LINE(-121),WHITES),on(LINE(-119.6),OPEN),on(LINE(-114.6),WHITES),on(LINE(-104.6),WHITES),on(LINE(-100.4),WHITES),[7625.6,7757.7]],
 // the end of the road: the court beside the Quadrant, and the one behind the cream house, which has a gate of its own
 [on([7779.15,7773.5],['bars',{h:1.9,col:BLACK}]),on([7780.4,7774.4],['bars',{h:1.9,col:BLACK}]),on([7781.7,7774.7],OPEN),on([7786,7775.6],['bars',{h:1.9,col:BLACK}]),on([7798.6,7778.3],['bars',{h:1.9,col:BLACK}]),[7799.4,7777.4]],
 [on([7799.5,7777.3],['fence',{h:1.8,col:0x6b7073,plain:1,type:8}]),on([7800.3,7780.1],['gate',{h:1.7,type:17,col:0x8d9294}]),on([7806.3,7781.2],['fence',{h:1.8,col:0x6b7073,plain:1,type:8}]),on([7816.6,7782.1],['fence',{h:1.8,col:0x6b7073,plain:1,type:8}]),[7808.5,7771.2]],[on([7816.6,7782.1],PALISADE),[7825.5,7794.5]],
 // the oxygen tank in its white walls
 [on([7672.8,7864.6],['wall',{h:2.2,col:WHITE,piers:4}]),on([7672.8,7855],['wall',{h:2.2,col:WHITE,piers:4}]),on([7679.5,7855],['wall',{h:2.2,col:WHITE,piers:4}]),[7679.5,7864.8]]]
for(let l of FENCES){let way=[];l.forEach((p,i)=>{let q=l[i+1];if(!q)return way.push(p);let n=p[2]==='open'||p[2]==='gate'?1:ceil(hypot(q[0]-p[0],q[1]-p[1])/24);for(let k=0;k<n;k++)way.push([p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n,p[2],p[3]])})
 for(let [p,r,fn] of K.parts(way))near(p[0],p[1],r,fn)}
// a gate that has slid open behind its fence
const leaf=(p,q,col,h,words)=>near((p[0]+q[0])/2,(p[1]+q[1])/2,hypot(p[0]-q[0],p[1]-q[1])/2,()=>{K.stretch(p,q,'gate',{type:17,col,h});if(words){let [x,z]=[(p[0]+q[0])/2,(p[1]+q[1])/2];ground(x,z);board(words,facing(x,z,atan2(-(q[1]-p[1]),q[0]-p[0])),0,1.35,2,.5,'#ffffff','#b5322b',.06)}})
leaf(at(57.2,1.2),at(62.3,1.2),FENCE,2.3);leaf(at(62.3,1.2),at(67.4,1.2),FENCE,2.3);leaf([7815.4,7794.3],[7823.3,7794.9],0x3a5f9a,1.95,'EXIT ONLY');leaf([south(7607.6)[0],south(7607.6)[1]-.4],[south(7598)[0],south(7598)[1]-.4],0x5b7f73,1.8)
leaf(LINE(-98.2,-1.65),LINE(-103.6,-1.6),0x7f8a88,1.85)

// the two gates on Wilderness Road
for(let p of [GATE,[7709.9,7773.7]])pillar(...p,2.05,.4,.26);for(let p of [[7699.2,7771.6],[7694.7,7770.7]])pillar(...p,2.12,.38,.38);pillar(...at(59.62,.78),2.15,.34)
near(...at(-34.25,-1.65),1,()=>{ground(...at(-34.25,-1.65));slab(G,-34.53,-33.97,-1.93,-1.37,-.5,1.72,WHITE);slab(G,-34.6,-33.9,-2,-1.3,1.6,1.8,CONCRETE);solid(G,-34.53,-33.97,-1.93,-1.37)}) // a low pier in the railing beside the way out
boom(7709.8,7774.75,[.979,.203],2.6,0xd8622b,0xd8622b);boom(7698.8,7772.55,[-.979,-.203],3.2,0xd8622b,0xd8622b);boom(7709.2,7794.6,[-.979,-.203],3.2,0xd8622b,0xd8622b);boom(7711.2,7794.9,[.979,.203],3.2,0xd8622b,0xd8622b);boom(...at(-61.5,2),[.979,.203],4);boom(7567,7798,[.05,-1],4.6)
// what hangs on the pillars: round lamps towards the road, and notices
near(7713.6,7774.2,6,()=>{for(let [x,z,w] of [[...GATE,.4],[7709.9,7773.7,.4]]){ground(x,z);let [a,b]=back(x,z),[X,Z]=at(a,b-w);turned('trim',X,Z,[[.02,1.27],[.09,1.29],[.135,1.36],[.14,1.42],[.02,1.42]],12,0xaeb3b3)}
 // a notice from a0 to a1: a sheet of one colour with lines on it, and a title in darker letters
 let sheet=(g,a0,a1,y0,y1,c,ink,n)=>{slab(g,a0,a1,-.02,0,y0,y1,c);let s=(y1-y0-.06)/n;for(let k=0;k<n;k++)patch(g,a0+.04,a1-.04-(k?.16*hash(k,a0):0),y0+.03+k*s+s*.25,y0+.03+k*s+s*.75,ink,{out:.026})}
 {let [x,z]=GATE,[a,b]=back(x,z);ground(x,z);let n=look(G,a,b-.4,0),w=look(G,a-.4,b,2);sheet(n,-.2,.16,.86,1.2,0xe9e7dd,0xa9b2c0,5);sheet(n,-.06,.12,1.48,1.72,0xc9c9d6,0x7a83a4,3);sheet(w,-.28,.28,1.06,1.64,0xe0512f,0x8f2a16,6);sheet(w,-.28,.28,.6,1.03,0xf2f1ea,0x55628a,6)}
 {let [x,z]=[7709.9,7773.7],[a,b]=back(x,z);ground(x,z);sheet(look(G,a,b-.4,0),-.27,.27,.52,1.05,0x2b4fa6,0xdfe4f2,8)}
 {let [x,z]=[7699.2,7771.6],[a,b]=back(x,z);ground(x,z);let n=look(G,a,b-.38,0),g=look(G,a-.38,b,2);sheet(n,-.17,.17,1.12,1.55,0x26406f,0xe8c23a,3);sheet(n,-.17,.17,1.02,1.11,0xe8c23a,0x9a6a1a,1);board('OUT',g,0,1.32,.5,.24,'#ffffff','#24364f',.03);sheet(g,-.17,.17,1.5,1.93,0xe9dfbd,0x9a8a5a,4)}})
near(7711.6,7785,11,()=>{ // between the lanes: an island with yellow paint and a frame of steel tube, and a row of posts to the roof at the entrance
 let p=[7713.3,7776.2],q=[7712.6,7779.4],r=atan2(q[0]-p[0],q[1]-p[1]),o=(a,b,k)=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k],[x,z]=o(p,q,.5)
 box(0xd9d5ca,x,.07,z,.42,.22,3.3,0,r);box(0xd9bb62,x,.185,z,.4,.02,3.2,0,r);for(let k of [.55,.75,.95]){let [x,z]=o(p,q,k);pole(STEEL,x,.7,z,.05,1.1,.05)}for(let y of [.8,1.22]){let [x,z]=o(p,q,.75);box(STEEL,x,y,z,.05,.05,1.3,0,r)}
 box(0xe8e6de,7712.55,.4,7779.75,.4,.9,.4,0,r);box(0xe8e6de,7710.2,.4,7794.4,.45,.9,.45,0,r);for(let i=0;i<17;i++)bollard(...o([7712.55,7780.3],[7710.3,7793.4],i/16),0xf0c52a,0xd8622b);furniture.push([...p,7710.2,7794.4,.2,false])})
// yellow posts with a chain between the way for walkers and the drive
near(7715.6,7784,9,()=>{let o=k=>[7716.7-2.7*k,7777.2+15.6*k];for(let i=0;i<8;i++){let [x,z]=o(i/7);pole(0xe9bd2b,x,.5,z,.06,1,.06);pole(0xe9bd2b,x,.02,z,.2,.06,.2);furniture.push([x,z,x,z,.05,false]);if(i<7)for(let j=0;j<6;j++){let y=u=>.92-.28*4*u*(1-u),[a,b]=o((i+j/6)/7),[c,d]=o((i+(j+1)/6)/7);beam(0xd9b23a,a,y(j/6),b,c,y((j+1)/6),d,.025)}}})
// the white board between the gates on its two piers, the flags, and the pots with clipped shrubs
near(...at(-21.55,-1.9),5,()=>{let f=look(G,-21.55,-1.95,0);ground(...at(-21.55,-1.9));slab(f,-3.02,3.02,-.02,.08,.54,1.47,WHITE);for(let s of [-1,1])slab(f,s*3-.33,s*3+.33,.09,.55,-.3,1.68,WHITE),slab(f,s*3-.41,s*3+.41,.02,.62,1.68,1.8,0xd8d3c6);slab(f,-3.4,3.4,.15,.4,-.4,.42,WHITE);board('Life Kingsbury Hospital',f,0,1.005,5.9,.88,NAVY,'#f7f6f1',.04,.8);solid(f,-3.4,3.4,-.02,.55)})
for(let [a,b] of [[-17.4,-2.6],[-6.6,-2.9]]){let [x,z]=at(a,b);near(x,z,2,()=>{ground(x,z);turned('trim',x,z,[[.06,-.2],[.055,3.5],[.04,7.5],[.075,7.55],[.075,7.62],[.02,7.7]],8,PALEROOF);furniture.push([x,z,x,z,.06,false])})}
for(let [a,b] of [[-18.2,-4.85],[-34.17,-4.7]]){let [x,z]=at(a,b);near(x,z,1.5,()=>{ground(x,z);turned('trim',x,z,[[.27,0],[.35,.4],[.34,.44],[.39,.7],[.42,.72],[.44,.88],[.4,.88],[.38,.8],[.02,.8]],20,[0xd09a78,0xd09a78,0xd8a583,0xd8a583,0xcf9977,0xc4b49e,0xb3a38f,0x4a3a2c]);shape(shrub,0xc2dc82,x,1,z,.74,.5,.74);shape(shrub,0xd6ec98,x,1.08,z,.6,.42,.6,0,2);shape(shrub,0xb0cc72,x,.95,z,.72,.36,.72,0,4);furniture.push([x,z,x,z,.42,false])})}
{let rows=[{t:'Life Kingsbury Hospital',on:'#f4f3ee',own:NAVY},red('Accident & Emergency'),line('Consulting Rooms'),line("Visitors' Parking"),line('Peninsula Eye Hospital'),line('Hospital Deliveries')];sign(...at(-7.8,-3.5),1.45,1.8,1.23,2.04,aimed(rows,'→'),'#ffffff',NAVY,{posts:0x27407a,back:aimed(rows,'←')})}
sign(...at(-4.6,57.4),1.3,2,.7,2.3,[red('Ambulance Entrance'),line('Harfield House'),line('Consulting Rooms'),line('Main Entrance')],'#ffffff',NAVY);sign(7700.9,7846.6,-.2,1.5,.7,1.9,[line('Kingsbury House'),line('Fairfield Suites'),line('Turret House')],'#ffffff',NAVY)
sign(7577.6,7801.2,.1,2.6,.6,2,[{t:'Medical Suites'},{t:'Parking'}],NAVY,'#f4f3ee',{posts:0xe9e8e3})
near(...at(-27.95,1.7),2,()=>{let [a,b]=[-27.95,1.7],f=G,w=.52,d=1;ground(...at(a,b));slab(f,a-w,a+w,b-d,b+d,-.4,1.85,WHITE);for(let s of [-1,1])face('trim',[[a+s*(w+.13),b-d-.13,1.8],[a+s*(w+.13),b+d+.13,1.8],[a,b+d+.13,2.32],[a,b-d-.13,2.32]].map(p=>at3(f,...p)),[s*f.ux*.52,.65,s*f.uz*.52],WHITE,8,FLAT);for(let [q,s] of [[b-d,-1],[b+d,1]])face('trim',[[a-w,q,1.85],[a+w,q,1.85],[a,q,2.27]].map(p=>at3(f,...p)),ahead(f,s),WHITE,8,FLAT)
 let g=look(f,a-w,b,2);slab(g,-.36,.32,-.04,0,.86,1.68,0xc9c5bb);patch(g,-.28,.24,.94,1.6,DARK,{out:.05});for(let i=0;i<5;i++)slab(g,-.28,.24,-.07,-.05,1+i*.12,1.05+i*.12,PALEROOF);patch(look(f,a,b+d,1),-.35,.35,0,1.7,0xc9c5bb,{out:.03});solid(f,a-w,a+w,b-d,b+d)}) // the guard's hut by the way out
// beside the drive: two pale tanks behind a low white wall, a container, and the white block at the corner of the hospital
near(7719.6,7780,3,()=>{ground(7719.6,7780);for(let [p,q] of [[[7718.8,7777.5],[7721.6,7778]],[[7721.6,7778],[7720.6,7782.6]],[[7720.6,7782.6],[7718,7782.1]],[[7718,7782.1],[7718.8,7777.5]]]){let l=hypot(q[0]-p[0],q[1]-p[1]),f=grid(...p,(q[0]-p[0])/l,(q[1]-p[1])/l);slab(f,-.1,l+.1,-.1,.1,-.4,.24,0xb7b1a2);furniture.push([...p,...q,.1,false])}waterTank(7719.8,7779.1,.95,2.25,0xb0a795);waterTank(7719.3,7781.1,.98,2.25,0xb0a795)})
near(...at(-1.25,-.6),2,()=>{level(BASE);slab(G,-2.35,-.2,-1.8,.6,-.5,3.4,0xdedad0);slab(G,-2.36,-.19,-1.81,.61,3.32,3.41,0xb9b5a8);solid(G,-2.35,-.2,-1.8,.6);for(let k=0;k<3;k++)rod(G,[-.12,-1.55+k*.14,.9],[-.12,-1.55+k*.14,2.4],.05,0x4c7fb0)})
const CONTAINER=grid(7718.1,7786.7,.979,.203)
function container(){ground(7718.1,7786.7);let f=CONTAINER,g=look(f,-1.2,0,2);slab(f,-1.4,1.4,-3.3,3.3,-.6,.35,CONCRETE,'shell');slab(f,-1.2,1.2,-3.05,3.05,.35,2.9,0xa4abae,'shell',21);let n=look(f,0,-3.05,0);slab(n,.1,.95,-.34,0,2.12,2.68,0xd4d6d2);patch(n,.42,.88,2.18,2.62,0x8d9294,{out:.35});patch(g,-2.9,-1.2,.45,2.8,0x8f979a,{type:6,out:.03})}
// the roof at the main entrance: a low hipped sheet roof with deep edges on four fat columns, and the covered way to the door
const CANOPY=grid(7705.63,7796.32,.985,.166)
function canopyRoof(){let f=CANOPY,m=f.at(4,4.1),d=gnd(...at(-1,24.65))-gnd(...m);ground(...m)
 hip(f,0,8.1,0,8.2,4.3,1.3,0xc4cfcc,21);band(f,0,8.1,0,8.2,3.45,4.35,.04,PALEROOF,undefined,'shell');face('shell',[[0,0],[8.1,0],[8.1,8.2],[0,8.2]].map(q=>at3(f,...q,3.46)),[0,-1,0],WHITE);slab(f,3.1,5,3.1,5.1,5,5.75,0xf5f5f2)
 for(let [a,b] of [[.75,1.1],[7.35,1.1],[.75,7.1],[7.35,7.1]]){post(f,a,b,-1,3.5,.38,GREY,14,'shell');let [x,z]=f.at(a,b);furniture.push([x,z,x,z,.4,false])}
 slab(G,-7.4,-2.4,23.4,27.3,d+3.1,d+3.42,PALEROOF,'shell');for(let [a,b] of [[-6,23.8],[-6,26.9],[-3.2,23.8],[-3.2,26.9]]){post(G,a,b,-1,d+3.11,.08,STEEL,8);let [x,z]=at(a,b);furniture.push([x,z,x,z,.1,false])}}
// a white shade in the car park by the railway with a grey cabinet beside it, and a dark one behind the cream house
const SHADE_=grid(7820,7799,.86,-.51)
function shadeRoof(){let f=SHADE_;ground(7823.3,7799.4);hip(f,0,5.1,0,4.6,2.6,1,0xf6f6f3,8);for(let [a,b] of [[.1,.1],[5,.1],[.1,4.5],[5,4.5]]){post(f,a,b,-1,2.62,.06,STEEL,6);let [x,z]=f.at(a,b);furniture.push([x,z,x,z,.08,false])}}
near(7819.6,7795.8,1.5,()=>{ground(7819.6,7795.8);let f=grid(7819.6,7795.8,.97,.24);slab(f,-1,1,-.6,.6,-.3,1.6,GREY);for(let a of [-.98,.02])patch(f,a,a+.96,.15,1.5,0xa9adae,{out:.62});solid(f,-1,1,-.6,.6)})
near(7809.4,7775.4,6,()=>{ground(7809.4,7775.4);let p=[[7808.7,7771.8],[7813,7777],[7809.4,7780.2],[7805.4,7774.9]],m=[7809.2,3.9,7775.9];for(let [x,z] of p){let y=gnd(x,z);turned('trim',x,z,[[.05,-.4],[.05,2.7]],6,STEEL);furniture.push([x,z,x,z,.07,false])}let g0=gnd(7809.4,7775.4),P=([x,z])=>[x,g0+2.65,z];p.forEach((q,i)=>{let u=p[(i+1)%4],tri=[P(q),P(u),[m[0],g0+m[1],m[2]]];face('trim',tri,up,0x3c474d,8,FLAT);face('trim',tri,[0,-1,0],0x3c474d,8,FLAT)})})
// the oxygen tank
function oxygen(){let [x,z]=[7676,7858.6];ground(x,z);slab(grid(0,0,1,0),x-1.8,x+1.8,z-1.8,z+1.8,-.5,.3,CONCRETE,'shell');turned('shell',x,z,[[.6,.9],[1,1.4],[1,8.4],[.6,9],[.02,9.15]],16,0xf4f5f3);for(let i=0;i<3;i++)post(grid(0,0,1,0),x+.8*cos(i*2.1),z+.8*sin(i*2.1),.2,1.5,.08,STEEL,6);slab(grid(0,0,1,0),x-2.6,x-1.7,z-1,z+1,.2,2,STEEL);for(let i=0;i<8;i++)slab(grid(0,0,1,0),x-2.6,x-1.7,z-.95+i*.26,z-.83+i*.26,.3,2.3,PALEROOF);furniture.push([x,z,x,z,1.2,false],[x-2.1,z-1,x-2.1,z+1,.4,false])}
// the green tanks along the front of the hospital, and what stands between them
near(...at(22,-1.5),15,()=>{for(let a of [9,11.4,13.75,16.1,18.5,23.8,26.45,29.5,32.55,35.4]){let [x,z]=at(a,-1.5);ground(x,z);slab(G,a-1.17,a+1.17,-2.65,-.35,-.6,.05,CONCRETE);waterTank(x,z)}ground(...at(21.1,-1.4));slab(G,20.4,21.8,-1.9,-.9,-.2,1.05,0x5f4634);slab(G,20.35,21.85,-1.95,-.85,1.05,1.12,0x4b382b);solid(G,20.4,21.8,-1.9,-.9)})
const PALEST=[0xc0ae7e,0xb7a673,0xb9aa86,0xc6b58a]
// the bed before the railing behind a pale edge: strap leaves under the tree aloes, bare earth by the stairs, and loose shrubs at the other end
for(let a=-2.8;a<48;a+=2.55)near(...at(a+1.28,-3.3),1.6,()=>{let [x,z]=at(a+1.28,-3.5);ground(x,z);stones([at(a,-4.03),at(a+2.55,-4.03)],a<0?.42:.85,a<0?.17:.13,a<0?.16:.1,a<0?PALEST:[0xb4ab9b,0xaaa191,0xb9b0a0])
 for(let i=0;i<12;i++){let q=a+.12+(i>>1)*.425+.18*hash(i,a),b=-3.74+.62*(i%2)+.16*hash(a,i),[x,z]=at(q,b),k=.8+.4*hash(q,b);if(q>.5&&q<9.2&&i%7)continue;if(q>35.9){if(q<46.6)shape(shrub,new T.Color(k>1?0xc4dc82:0xa9c566).multiplyScalar(1.25),x,.02+.3*k*hash(i,q),z,.72*k,.75*k,.62*k,.2,q*3)}else shape(clump(),k>1?0x7b9a4c:k>.9?0x5f7f3c:0x6d8c46,x,0,z,k,k*.92,k,0,q*3)}
 for(let i=0;i<5;i++){let [x,z]=at(a+2.5*hash(i,a+3),-2.6-1.2*hash(a,i+7));rock(i%2?0x8f7358:0x7d6a55,x,.02,z,.16,.05,.12,0,i)}})
near(...at(-4.2,-3.4),2,()=>{stones([at(-2.8,-4.04),at(-4.2,-4.15),at(-5.5,-4.32),at(-5.42,-3.95)],.42,.17,.16,PALEST)
 for(let i=0;i<26;i++){let [x,z]=at(-2.9-2.35*hash(i,1),-2.6-1.4*hash(2,i)),k=.8+.4*hash(i,3);shape(clump(),k>1?0x7b9a4c:0x5f7f3c,x,0,z,k,k*.92,k,0,i)}})
near(...at(-7.2,-3.4),1.6,()=>{stones([at(-6.95,-4.28),at(-7.98,-4.42),at(-7.8,-2.5)],.42,.17,.16,PALEST)
 for(let i=0;i<16;i++){let u=hash(i,4),v=hash(5,i),[x,z]=at(-6.6-1.1*u,-4.05+1.7*v);if(i%3)shape(shrub,0x8aa85a,x,.08,z,.6,.3,.6,0,i);else shape(clump(),0x6d8c46,x,0,z,.6,.45,.6,0,i)}}) // the bed of the direction board
// the tree aloes in it, and beside the gates
near(...at(45.7,-3.4),2,()=>aloe(-3.4,.24,.6,[45.6,0,45.72,1,45.71,1.95,[46,2.5,46.25,2.95,[46.5,3.35],[46.05,3.5]],[45.55,2.45,45.3,3,[45.5,3.55],[45,3.5]]]))
near(...at(39.6,-3.4),2.8,()=>aloe(-3.4,.32,.95,[39.6,0,39.75,1.2,39.95,2.15,[40.3,2.7,40.65,3.15,[41.2,3.75],[40.2,3.35,39.8,3.65]],[39.3,2.75,38.7,3.35,[38.2,3.9],[37.6,3.6,36.9,3.9]]]))
near(...at(35.3,-3.4),2.2,()=>aloe(-3.4,.3,1.3,[35.4,0,35.3,1.3,35.34,1.85,35,2.4,34.55,2.95,[34.75,3.7,35,4.4,35,4.8],[34,3.4,33.55,4]]))
near(...at(22,-3.4),2.4,()=>aloe(-3.4,.29,1.15,[22.15,0,21.8,1.2,21.73,1.85,[22.3,2.5,[22.75,3.3,23.15,4.05],[22.4,3.2,22.4,3.8]],[21.45,2.55,[21.7,3.55,21.92,4.6],[20.95,3.6,20.7,3.9]]]))
near(...at(16.4,-3.4),2.8,()=>aloe(-3.4,.3,1.4,[16.1,0,16.3,1.4,16.35,2.45,[16.95,3.15,17.7,3.85,[18.7,4.5],[17.4,4,17.05,4.45]],[15.75,3.2,[16.15,4.1,16.1,4.8],[15.2,4.1,14.7,4.6]]]))
near(...at(9.7,-3.4),2.4,()=>aloe(-3.4,.33,1.3,[9.95,0,9.75,1.3,9.75,2.2,[9.8,2.85,10.15,3.5,10.5,4.15,10.6,5.2,[10.9,6.5],[10.35,6.5]],[9.35,3.2,[9.4,4.4,[9.6,5,9.85,5.9],[9.15,5.85]],[8.85,4.15,[8.9,5.2,8.75,5.95],[8.25,5.05]]]]))
near(...at(4,-3.4),1.6,()=>aloe(-3.4,.16,.78,[3.7,0,3.75,1.4,3.95,1.95,4.2,2.45,4.33,3.3,4.35,3.9,[4.45,4.25],[4.2,4.5]],{poor:1}))
near(...at(-5.1,-3.4),3.4,()=>aloe(0,.29,1.55,[-5.14,0,-3.07,-5.2,1.6,-3.15,-5.22,2.45,-3.27,
 [-4.6,3.2,-3.35,-4.05,4.25,-3.45,[-3.8,5,-3.5,-3.6,6.05,-3.52],[-4.05,5.2,-3.85,-4.3,6.15,-4.2],[-3.3,4.9,-3.8,-2.65,5.3,-4.05]],[-5.65,3.35,-3.35,-5.75,4.3,-3.5,[-5.4,5.3,-3.6,-5.2,6.2,-3.6],[-6,5.2,-3.85,-6.05,6,-4.15]]],{own:true,col:0x56693f}))
near(...at(-17.9,-3.4),2.4,()=>aloe(-3.4,.25,1.45,[-17.65,0,-17.88,1.6,-18.05,2.8,[-17.6,3.9,-17.3,4.9],[-18.2,3.85,-18.2,5.05],[-18.75,3.95,-19.1,5]]))
near(...at(-25.8,-2.8),2.6,()=>aloe(-2.8,.25,1.6,[-25.5,0,-25.6,1.4,-25.75,2.35,[-25.4,3.2,-25,3.9,[-24.6,5.2],[-25.4,5.6]],[-26.2,3.2,-26.35,4.7],[-26.6,3.3,-27.1,4.1]],{col:0x5a6d43}))
near(...at(-32.5,-3),2.6,()=>aloe(-3,.25,1.25,[-33.05,0,-33,1.3,-32.85,2.65,[-32.25,3.8,-31.8,5.1,[-31.4,6.7],[-32.2,6.5]],[-33,3.3,-33.1,3.95]]))
{let p=at(-4,-3.46),q=at(-3.1,-4.05);near(...p,3.4,()=>frangipani(...p,...q))}
near(...at(-.8,-3.6),1.8,()=>{ground(...at(.16,-3.72));let f=G;slab(f,-.04,.36,-3.95,-3.49,-.2,1.52,0x8a4a30);slab(f,-.1,.42,-4.01,-3.43,1.52,1.6,0x95553a);let k=look(f,.36,-3.72,3);patch(k,-.13,.1,1.2,1.37,0xe0902f,{out:.02});patch(k,-.13,.1,1.2,1.24,0x3f63a8,{out:.025});for(let y of [1.28,.88])patch(look(f,.16,-3.95,0),-.13,.11,y,y+.07,0x4e261a,{out:.02});solid(f,-.04,.36,-3.95,-3.49)
 let [x,z]=at(-2.1,-3.4);ground(x,z);pole(STEEL,x,1.25,z,.06,2.5,.06);let g=facing(x,z,PI-.2);slab(g,-.27,.27,-.06,-.03,1.87,2.46,0xb9bdbf);furniture.push([x,z,x,z,.05,false])}) // the post box of red-brown steel, and the back of a sign
// stones, strap leaves and stiff rosettes in the beds beside the gates
const border=(a0,a1,front,behind,n,seed)=>near(...at((a0+a1)/2,(front(a0)+behind)/2),abs(a1-a0)/2,()=>{for(let i=0;i<n;i++){let a=a0+(a1-a0)*(i+.8*hash(i,seed))/n,f=front(a),v=hash(seed,i),b=f+.3+(behind-f-.4)*v,k=hash(i,seed+7),q=hash(seed+3,i),[x,z]=at(a,b)
  if(k<.42)shape(clump(),k<.14?0x7f9d5c:k<.28?0x6b8a4d:0x93ad78,x,-.03,z,.75+.5*q,.6+.6*q,.75+.5*q,0,i);else if(k<.56)for(let j=0;j<13;j++)shape(blade(),j%3?0x93b08c:0x7c9c74,x,.04,z,.1,.36+.25*q,.045,0,j*2.4,.3+.09*j);else shape(shrub,k<.72?0xb4cf84:k<.84?0xc9d49a:k<.93?0xa3b994:0xc9a58c,x,.06+.16*(1-v)*q,z,.42+.3*q,.24+.32*(1-v)*q,.42+.3*q,0,i)}
 for(let i=0,m=round(abs(a1-a0)/1.15);i<m;i++){let a=a0+(a1-a0)*(i+hash(i,3))/m,[x,z]=at(a,front(a)+.1+.25*hash(3,i)),k=.6+.8*hash(i,a0);rock(i%3?0xb3a88f:0x97897a,x,.03,z,.24*k,.17*k,.18*k,0,i)}
 for(let i=0,m=round(abs(a1-a0)*9);i<m;i++){let a=a0+(a1-a0)*hash(i,seed+1),[x,z]=at(a,front(a)-.2+.55*hash(seed+2,i)**1.4),k=hash(i,seed+5);paintLine(x,z,i,.1+.12*k,.05+.05*k,[0xa86a40,0xbf8250,0x8a5a3a,0xc79a63][i%4])}})
border(-26.9,-15.6,a=>a>-17.3?-2.95-.76*(-15.6-a):a<-25?-4.3+.95*(-25-a):-4.32,-2.15,60,3);border(-43.9,-31.9,a=>a>-33.1?-2.35-1.25*(-31.9-a):-3.85,-1.8,52,5)
// the generators behind their fence
near(...at(66,-.9),8,()=>{ground(...at(66,-.9));for(let [a,b,w,d,h] of [[61.9,-1.3,1.5,2.2,1.9],[64.2,-1.6,1.3,1.5,1.5],[66.2,-.8,1.4,1.6,1.6],[69.2,-1.7,2.1,1.5,1.4],[68.4,.5,1.5,1.1,1.2],[70.6,.4,1.4,1.1,1.2]]){let g=look(G,a,b-d/2,0);slab(G,a-w/2-.15,a+w/2+.15,b-d/2-.15,b+d/2+.15,-.4,.15,CONCRETE);slab(G,a-w/2,a+w/2,b-d/2,b+d/2,.15,h,0x6b6a4a,'shell');patch(g,-w/2+.15,w/2-.15,.35,h-.3,0x5c5b3f,{type:6,out:.03});slab(G,a-w/2-.05,a+w/2+.05,b-d/2-.05,b+d/2+.05,h,h+.07,0x54533a);solid(G,a-w/2,a+w/2,b-d/2,b+d/2)}})
// square posts along the bricks in front of the Quadrant, long grass in its two beds, the pots of Library Square, and the pots by Kingsbury House
near(7730,7766,8,()=>{for(let [x,z] of [[7722.8,7764.6],[7726.4,7765.2],[7730.1,7765.9],[7733.7,7766.6],[7736.8,7767.3]]){box(0x3c4144,x,.5,z,.15,1.02,.15,0,ACROSS);box(0x33383b,x,1.04,z,.19,.05,.19,0,ACROSS);furniture.push([x,z,x,z,.1,false])}})
near(7746,7769.4,9,()=>{for(let [x0,x1,z0] of [[7738.3,7746.2,7768.3],[7747.5,7754.3,7769.4]])for(let i=0,n=(x1-x0)*3;i<n;i++){let x=x0+(x1-x0)*(i+.5)/n,k=hash(i,x0);shape(clump(),k<.5?0xa9c66a:0x86a84c,x,0,z0+.2+.19*(x-x0)+.6*(hash(x0,i)-.5),1,1.25+.5*k,1,0,i)}for(let [p,q] of [[[7738.1,7767.7],[7746.4,7769.1]],[[7738,7768.8],[7746.3,7770.1]],[[7747.3,7768.6],[7754.6,7770.4]],[[7747.3,7770.2],[7754.4,7771.4]]])box(0x5e5c57,(p[0]+q[0])/2,.05,(p[1]+q[1])/2,.12,.2,hypot(q[0]-p[0],q[1]-p[1]),0,atan2(q[0]-p[0],q[1]-p[1]))})
near(7718,7762,7,()=>{for(let [x,z] of [[7717.8,7761.6],[7719.8,7761.9],[7722.3,7762.5]]){ground(x,z);turned('trim',x,z,[[.3,0],[.42,.6],[.42,.7],[.34,.7],[.32,.6],[.02,.6]],14,0x3a3d3f);shape(shrub,0x9dbf74,x,.95,z,.8,.75,.8);furniture.push([x,z,x,z,.4,false])}box(0xe4e1d8,7715.1,.3,7764.6,.8,.62,.8,0,ACROSS);furniture.push([7715.1,7764.6,7715.1,7764.6,.4,false])
 ground(7705.1,7761);turned('trim',7705.1,7761,[[.4,0],[.62,.55],[.62,.65],[.5,.65],[.48,.55],[.02,.55]],16,0xb9b2a4);shape(shrub,0xb4cc86,7705.1,.95,7761,1,.8,1);furniture.push([7705.1,7761,7705.1,7761,.6,false])})
near(7696,7846.5,5,()=>{for(let [x,z] of [[7696.4,7845.8],[7691.6,7844.6]]){ground(x,z);turned('trim',x,z,[[.4,0],[.6,.4],[.5,.85],[.56,.9],[.4,.9]],12,0xb9b2a4);shape(shrub,0xffffff,x,1.2,z,1,.8,1)}for(let [x,z] of [[7697.6,7847.4],[7698.9,7846.3]])shape(shrub,new T.Color(1.6,1.35,.5),x,.5,z,1.3,1.1,1.3)})
near(7594,7749.6,8,()=>{for(let i=0;i<7;i++)bollard(7594.2+i*1.9,7748.3+i*.4,0x2c3236,0xa8322b)})
near(7618,7747.4,16,()=>{ // the painted island where the road widens towards the lane
 let far=[7631.5,7750.9],a=[7605,7745.7],b=[7605,7743.2],mix=(p,q,k)=>[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k],stroke=(p,q,w,c)=>paintLine((p[0]+q[0])/2,(p[1]+q[1])/2,atan2(q[0]-p[0],q[1]-p[1]),hypot(q[0]-p[0],q[1]-p[1]),w,c)
 stroke(a,far,.13,0xe9e8e2);stroke(b,far,.13,0xe9e8e2);stroke(a,b,.13,0xe9e8e2);for(let i=1;i<17;i++)stroke(mix(a,far,(i-.35)/18),mix(b,far,(i+.65)/18),.36,0xd8ae52)})
near(...at(-117,.6),2,()=>{let [x,z]=at(-117,.9);ground(x,z);waterTank(x,z,1.1,2.95,0x2f6b57)})
near(7704.5,7759.6,4,()=>{let f=grid(7704.6,7759.7,.983,.186);for(let [a0,a1,b0,b1] of [[-2,2,2.45,2.6],[-2,2,-2.9,-2.75],[-2,-1.85,-2.9,2.6],[1.85,2,-2.9,2.6]]){let [x,z]=f.at((a0+a1)/2,(b0+b1)/2);box(0xb7ad99,x,.06,z,a1-a0,.24,b1-b0,0,-atan2(.186,.983))}for(let i=0;i<16;i++){let [x,z]=f.at(-1.5+3*hash(i,1),-2.3+4*hash(1,i));if(hypot(x-7705.1,z-7761)>1)shape(i%3?shrub:clump(),i%2?0x8fb060:0x7a9c50,x,i%3?.25:0,z,.9,.7,.9,0,i)}})
const stripes=(x,z,r,n,step,l)=>near(x,z,n*step,()=>{for(let i=0;i<n;i++){let o=(i-(n-1)/2)*step;paintLine(x+o*cos(r),z-o*sin(r),r,l,step*.5,0xe9e8e2)}})
stripes(7704,7830.7,0,5,.95,1.7);stripes(7690.2,7797.4,-.2,6,1.02,1.4)
// a line of paint along a list of points, in pieces short enough to follow the ground
const kerbLine=(list,c,w=.13)=>list.slice(1).forEach((q,i)=>{let p=list[i],l=hypot(q[0]-p[0],q[1]-p[1]),n=ceil(l/2),r=atan2(q[0]-p[0],q[1]-p[1]);near((p[0]+q[0])/2,(p[1]+q[1])/2,l/2,()=>{for(let k=0;k<n;k++)paintLine(p[0]+(q[0]-p[0])*(k+.5)/n,p[1]+(q[1]-p[1])*(k+.5)/n,r,l/n,w,c)})})
const RED=0xa8453a,off=(list,d)=>list.map(([x,z])=>[x-.2*d,z+.98*d]) // no stopping
kerbLine(off(NORTH[2],.2),RED);kerbLine(off(NORTH[3].slice(0,2),.2),RED);kerbLine(off([[7785.5,7785.6],[7796,7787.4]],-.2),RED);kerbLine([[7774.3,7784.8],[7775.2,7786],[7783.6,7787.7]],0xa2584a);kerbLine([[7770.5,7784],[7774.3,7784.8]],0xa2584a)
// the concrete channel beside the southern kerb, the flat stones that take its place at the gates, and the red ends beside them
kerbLine(off(SOUTH.slice(3,-4),-.27),0x77746d,.3);for(let l of FLUSH)kerbLine(off(l,.02),0x8a867d,.24),kerbLine(off(l,.17),0x55534f,.05)
for(let [x,d] of [[7709.6,-1],[7718,1]]){let [p]=between(SOUTH,x-.01,x+.01),q=[p[0]+d*.3,p[1]+d*.06];near(...p,1,()=>kerbstone(p,q,.215,.11,0xa04a3c))}
near(7757.2,7777.9,2,()=>{let c=[7757.6,7777.7],q=i=>[c[0]+.6*cos(i*PI/9),c[1]+.6*sin(i*PI/9)],put=(a,b,u,v)=>{let P=(a,b)=>[c[0]+.71*(.979*a-.203*b),c[1]+.71*(.203*a+.979*b)],p=P(a,b),q=P(u,v);paintLine((p[0]+q[0])/2,(p[1]+q[1])/2,atan2(q[0]-p[0],q[1]-p[1]),hypot(q[0]-p[0],q[1]-p[1])+.06,.085,0xd8a93a)}
 for(let i=0;i<18;i++){let a=q(i),b=q(i+1);paintLine((a[0]+b[0])/2,(a[1]+b[1])/2,atan2(b[0]-a[0],b[1]-a[1]),.24,.11,0xd8a93a)}put(.45,-.4,.45,.4);put(.45,.36,.1,.36);put(.45,0,.18,0);put(-.1,-.4,-.1,.4);put(-.45,-.4,-.45,.4);put(-.1,0,-.45,0);box(0xd8a93a,...(([x,z])=>[x,.075,z])(at(31.6,-5.62)),.95,.16,.24,0,-atan2(.2028,.9792))})
near(...at(-25.35,-3.85),1,()=>{let [x,z]=at(-25.35,-3.85),f=facing(x,z,-.2);ground(x,z);let disc=(r,out,c)=>face('trim',Array.from({length:20},(_,i)=>at3(f,r*cos(i*PI/10),-out,2.6+r*sin(i*PI/10))),ahead(f,-1),c,8,FLAT);slab(f,-.05,.05,-.13,-.08,2.35,2.85,STEEL);disc(.31,.14,0x9aa0a2);disc(.3,.145,0xb5322b);disc(.24,.15,0xf4f3ee)
 board('S',f,0,2.6,.3,.44,'#1c1f22',null,.155,.95);rod(f,[-.2,-.16,2.8],[.2,-.16,2.4],.045,0xb5322b)})
near(...at(30,-4.4),5,()=>{let [x,z]=at(32.4,-4.7),f=facing(x,z,.62);ground(x,z);slab(f,-.5,.5,-.13,-.11,3.15,3.33,WHITE);board('WILDERNESS RD',f,0,3.24,.94,.15,'#2b2f33','#f4f3ee',.14);board('WILDERNESS RD',look(f,0,-.11,1),0,3.24,.94,.15,'#2b2f33','#f4f3ee',.01)
 {let [x,z]=at(32.2,-4.12),g=facing(x,z,.1);ground(x,z);pole(STEEL,x,1.4,z,.06,2.8,.06);slab(g,-.2,.2,-.06,-.035,2.1,2.75,0x1f6b4f);slab(g,-.035,.035,-.07,-.06,2.18,2.6,0xf4f3ee);slab(g,-.13,.13,-.07,-.06,2.56,2.66,0xc2402f);furniture.push([x,z,x,z,.05,false])}{let [x,z]=at(25.6,-3.9);pole(STEEL,x,1.6,z,.06,3.2,.06);furniture.push([x,z,x,z,.05,false])}}) // the name of the street on the lamp, and a dead end
for(let [x,z,r] of [[7704,7848.6,0],[7708,7852.6,PI],[7697.8,7850.6,-PI/2]])near(x,z,3,()=>{paintLine(x,z,r+PI/2,2.8,.3,0xe9e8e2)})
// yellow arrows in the two lanes of the gate and along the drive
for(let [x,z,r] of [[7715,7776.6,DOWN],[7711.4,7777.6,DOWN+PI],[7712.9,7790.4,DOWN],[7704.8,7813.6,.12],[7706.6,7813.6,PI+.12],[7705.6,7824,.12]])near(x,z,2,()=>{let s=sin(r),c=cos(r);paintLine(x-.55*s,z-.55*c,r,1.5,.26,0xbf9440);for(let i=0;i<5;i++)paintLine(x+(.24+.13*i)*s,z+(.24+.13*i)*c,r+PI/2,.86-.18*i,.14,0xbf9440)})
// a planter with stones at the end of the bays, and the marked places beyond it
near(7710,7828.3,3,()=>{let f=grid(7710,7828.3,.99,.14);ground(7710,7828.3);for(let [a0,a1,b0,b1] of [[-2,2,-.75,-.6],[-2,2,.6,.75],[-2,-1.85,-.75,.75],[1.85,2,-.75,.75]])slab(f,a0,a1,b0,b1,-.3,.4,0xb7ad99);slab(f,-1.9,1.9,-.65,.65,-.3,.28,0x6d5a47);for(let i=0;i<9;i++){let [x,z]=f.at(-1.6+i*.4,.4*(hash(i,5)-.5));i%3?rock(0xc9c2b4,x,.33,z,.4,.24,.34):shape(clump(),0x7a9c50,x,.25,z,.9,.8,.9,0,i)}solid(f,-2,2,-.75,.75)})
near(7806.2,7868.8,1.5,()=>{let [x,z]=south(7806);ground(x,z);let f=grid(x,z,.9994,.03);slab(f,-.4,.4,-.3,.4,-.5,1.7,WHITE);slab(f,-.48,.48,-.38,.48,1.7,1.85,WHITE);patch(look(f,0,.4,1),-.2,.2,1.1,1.2,BLACK)})

// ---------------------------------------------------------------- the list of buildings
// storeys as seen from far away, outline, colour, and what draws it
const ROWS=[
 [4,[at(A0,B0),at(.33,-.2),at(1.3,-1.15),at(7.1,-1.15),at(7.1,B0),at(40.8,B0),at(40.8,-1.15),at(46.6,-1.15),at(47.57,-.2),at(A1,B0),at(A1,B1),at(47.57,49.5),at(46.6,50.45),at(40.8,50.45),at(40.8,B1),at(7.1,B1),at(7.1,50.45),at(1.3,50.45),at(.33,49.5),at(A0,B1)],WHITE,main],
 [4,[at(A1,9.3),at(50,9.3),at(50,6.5),at(58,6.5),at(58,2.3),at(59.7,2.3),at(59.7,38.5),at(A1,38.5)],WHITE,dock],[6,[at(59.7,4.3),at(61.55,4.3),at(61.55,1.9),at(80.6,1.9),at(80.6,4.3),at(88.7,4.3),at(88.7,36.3),at(81.2,36.3),at(81.2,38.7),at(59.7,38.7)],CONCRETE,tower],
 [2,[at(A1,38.5),at(59.7,38.5),at(59.7,41),at(60,41),at(60,47.5),at(49,47.5),at(49,41),at(A1,41)],WHITE,links],[2,rect(G,7.8,42.2,55.5,69.6),WHITE,harfieldHouse],[1,TURRET,WHITE,turretHouse],
 [1,[SY1.at(0,0),SY1.at(13.9,0),SY1.at(13.9,5.2),SY1.at(19,5.2),SY1.at(19,10.4),SY1.at(0,10.4)],WHITE,cottage],[1,rect(SY2,0,23.6,0,12.5),WHITE,()=>longHouse(SY2,23.6,12.5)],
 [2,[VILLA.at(0,0),VILLA.at(15,0),VILLA.at(15,21.4),VILLA.at(8.3,21.4),VILLA.at(8.3,19.2),VILLA.at(0,19.2)],WHITE,kingsburyHouse],
 [3,[[7628.4,7808.8],[7639.3,7808.8],[7639.3,7844],[7643.4,7844],[7643.4,7852],[7619.2,7852],[7619.2,7834.5],[7628.4,7834.5],[7628.4,7829.4],[7622.2,7829.4],[7622.2,7823.6],[7628.4,7823.6]],WHITE,fairfield],
 [2,GARAGE,0xbfbbb1,garage],[2,TWELVE,0xc5cec2,number12],[1,FOURTEEN,WHITE,number14],[1,[[7641.9,7762.1],[7648.2,7763.3],[7649.8,7766.2],[7644.9,7791.6],[7632,7789.1],[7634.1,7778.4],[7638.7,7779.3]],0xa7a9a7,number16],
 [2,[[7653.8,7766.8],[7665.9,7769],[7664,7779.3],[7662.5,7779.1],[7658.6,7800.3],[7649.2,7798.6],[7652.9,7777.4],[7651.9,7777.1]],0xc8d2d6,number18],[2,[[7670,7765.4],[7686.8,7768.7],[7681.8,7794.7],[7664.8,7791.6]],0xc8d2d6,number20],
 [5,LIB_SOUTH,SPANDREL,librarySquare],[6,[...rect(LANE,-.02,114.4,0,17).slice(0,2),[7721.7,7639.6],[7718.4,7656.3],...rect(LANE,0,97.4,0,17).slice(2)],SPANDREL,laneWing],
 [8,[[7724.2,7760.5],[7769.2,7764.3],[7769.9,7772.7],[7779.1,7773.5],[7781,7762.3],[7786,7739.5],[7728,7735.5]],SPANDREL,quadrant],[8,rect(RAILS,6,119,0,14.6),SPANDREL,railWing],[1,COURT,PIERS,court],
 [1,rect(grid(7797.1,7754.6,.566,.8244),0,20.1,0,10.9),0xe6dfc6,creamHouse],
 [1,rect(CANOPY,-.6,7.3,-.3,9),METAL,canopyRoof,true],[1,rect(CONTAINER,-1.4,1.4,-3.3,3.3),GREY,container],[1,rect(SHADE_,0,5.4,0,5.4),WHITE,shadeRoof,true],[3,rect(grid(7676,7858.6,1,0),-1.2,1.2,-1.2,1.2),WHITE,oxygen]].map(([floors,p,paint,draw,open])=>{let q=p.map(cm),b=[floors,round(size(q)),q,'',999,'local'];b.paint=paint;b.draw=draw;if(open)b.open=true;return b})

// ---------------------------------------------------------------- trees
const PLANE={h:17,w:14,low:.4,bark:0xb5ab96,thick:.7,leaf:[0xbfd68a,0xafc878,0xcfe29a]},FIG={h:10.5,w:10,low:.34,leaf:[0x9cba6c,0x88a85c,0xb0c880]},BUSHY={h:7.5,w:4.6,low:.16,limbs:4,leaf:[0x86a862,0x7b9c58,0x93b46e]}
const BRUSH={h:5.4,w:5.2,low:.32,stems:4},CRAPE={h:6,w:4.8,low:.3,thick:.15,limbs:4,leaf:[0xd9ec92,0xe6f0a4]},MAPLE={h:8.4,w:7,low:.3,thick:.24,leaf:[0xf0ff9a,0xe2f58a,0xf8ffb0]},GUM={h:11,w:9,low:.3,leaf:[0xc4ddd6,0xb4cfc6,0xd2e6e0]},WISPY={h:9.5,w:7.4,low:.34,thick:.24,bark:0x8f7a62,leaf:[0xcfe898,0xbdd884,0xe0f2ae]},OLD={h:13,w:13,low:.3,thick:.95,leaf:[0x86a45f,0x9ab872]},YELLOW={h:11,w:10,low:.34,leaf:[0xfff08a,0xeade7c,0xf6ec9a]}
const GROWN=[
 ...[[7598.6,7750.7],[7605.6,7752.3],[7612.8,7753.8],[7600.4,7736.6],[7611.6,7738.6]].map(p=>[...p,PLANE]),...[[7589.6,7779],[7590.2,7770.5],[7597,7792.6],[7608.4,7793.4]].map(p=>[...p,{...FIG,h:9,w:7}]),[7622,7792.4,{...FIG,h:7,w:7}],[7622.4,7756.4,{...BRUSH,h:4.6,w:4.4}],[7629.4,7757.4,{...CRAPE,h:6.4,w:5.6}],
 // in front of numbers 16 to 20, and the old tree that hangs over the road from the other side
 [7643.4,7757.9,OLD],[7651.6,7760.3,GUM],[7658.4,7761.4,{...BUSHY,h:7.6,w:8,low:.3,limbs:6}],[7671.6,7764.2,{...MAPLE,h:7.4,leaf:[0x9dbc5e,0x8cab52,0xaecb6c]}],[...at(-42.1,-2.7),{...MAPLE,w:8.4,h:10,low:.36,bark:0x7a6656,leaf:[0xd2ee84,0xbfe070,0xe4f89a]}],[7667.2,7751.4,{...OLD,h:12,w:13,twigs:2,leaf:[0x7f8f68,0x8f9d76]}],[7656.2,7746,{...FIG,h:7,w:6}],
 // round the two gates: big bottlebrushes over the railing, and dark figs behind them
 [...at(-21.7,-2),{...BRUSH,h:10.8,w:8.6,low:.34,foot:at(-21.7,-.5),stems:6}],[...at(-35.8,-1.4),{...BRUSH,h:10.4,w:9.6,low:.36,foot:at(-35.7,.2),stems:7}],[...at(-6.5,-.6),{...BRUSH,h:7.2,w:5.8,low:.28,foot:at(-6.6,-.9),stems:4}],[...at(-39.5,-1.7),{...BRUSH,h:7.4,w:3.2,low:.6,stems:3}],...[[7702.6,7780.4,15.5],[7707,7781.6,15],[7701.6,7785,14.5]].map(([x,z,h])=>[x,z,{...FIG,h,w:8.8,low:.18,round:1.2,leaf:[0xcfe592,0xb5d27a,0xe2f3a8]}]),...[[7697.8,7781.4,6.4],[7706,7779,7.4],[7701,7777.6,6.6]].map(([x,z,h])=>[x,z,{...FIG,h,w:7,low:.24,leaf:[0x86a45a,0x769650,0x9ab66a]}]),...[[7699,7788.2],[7703.2,7792.6],[7697.6,7794.6],[7698.8,7801],[7703,7802.4],[7697,7808.5],[7702,7809],[7690,7803],[7685.4,7811.6],[7693.6,7813.4]].map(p=>[...p,FIG]),
 ...[[7686.9,7773.6],[7686.7,7777.6],[7686,7781.6],[7685.2,7785.6],[7684.4,7789.6]].map(p=>[...p,{...BUSHY,h:4.6,w:3.6,low:.2}]),
 ...[[7721,7785.2],[7720.2,7789.8],[7719,7794.2]].map(p=>[...p,{...BRUSH,h:7,w:6,low:.24,faded:.6}]),...[31,35.4,39.8,44.2,48.6].map(b=>[...at(-3.4,b),{...BRUSH,h:6,w:4.8,red:3}]),
 // between numbers 16 and 18 and behind 18 and 20: tall hedges and one very wide tree
 [7665.6,7801.6,{...FIG,h:13.5,w:15.5,thick:.8,limbs:7}],[7652.6,7802.4,{...FIG,h:8.4,w:8,leaf:[0xb7cf5e,0xa6c052,0xc6da70]}],...[[7646,7785],[7645.4,7790.4],[7645,7795.8]].map(p=>[...p,{...BUSHY,h:7,w:5.4}]),[7645.6,7810.6,{...FIG,h:6.6,w:6.4}],[7650.6,7811,{...FIG,h:6.8,w:6}],[7671.2,7794.6,{...BUSHY,h:4.4,w:4.4}],[7677.4,7796.6,{...FIG,h:7.6,w:7}],
 // the car park to the west, and along Harfield Road
 ...[[7670,7814.6],[7677.6,7813.4],[7680,7822.4],[7671.4,7824],[7663.6,7827.4],[7676.4,7832.6],[7667.6,7836.4],[7680,7843],[7672,7845.6]].map(p=>[...p,{...FIG,h:12}]),...[[7657.4,7855.4],[7667,7852.6],[7667.6,7861.4],[7657.6,7861.8],[7684,7857.6],[7694.4,7854.6],[7684.6,7863],[7696.6,7861.4]].map(p=>[...p,{...FIG,h:11,w:9}]),
 ...[[7727,7861.4],[7734.6,7863],[7742.6,7862.4]].map(p=>[...p,{...FIG,h:8,w:8}]),[7760,7843,{...FIG,h:6,w:5.4}],[7772.4,7843.6,{...FIG,h:5,w:4}],[7787.4,7838.6,CRAPE],[7795.6,7866.4,FIG],[7822.8,7864.4,{...YELLOW,h:12,w:11}],...Array.from({length:10},(_,i)=>[7574.6+i*3.5,7859.3,BUSHY]),[7631,7859.4,{...BUSHY,h:6,w:6}],
 // across the road
 ...[7723.8,7728.4,7733.5].map((x,i)=>[x,7763.6+i*.62,{...WISPY,h:8.8,w:5.4,low:.5}]),[7704.2,7758.8,{...FIG,h:5.4,w:4.6}],[7784.6,7757,FIG],[7783.6,7764,{...FIG,h:8.6,w:7}],[7780.9,7770.6,{...FIG,h:8.2,w:7,low:.3}],[7794.8,7778.4,{...FIG,h:10,w:10,low:.36,thick:.5}]]
for(let [x,z,o] of GROWN)near(x,z,o.w/2,()=>o.stems?bottlebrush(x,z,o):K.tree(x,z,o))
const PALMS=[[7661.5,7821.7,9],[7657.5,7837,8.6],[7690,7859.6,12],[7707.4,7863.6,12.5],[7774.4,7863.6,9.5],[7717.6,7797.9,6],[7715.8,7806.3,5.6]] // feather palms, the tall ones with thick trunks
for(let [x,z,h] of PALMS)near(x,z,3.4,()=>{tree(x,z,h);if(h<8)return;tree(x,z,h+.35);pole(0x5c4e40,x,h/2,z,.92,h,.92);pole(0x54432f,x,h-.5,z,1.25,1.3,1.25)})
// what grows along the railing of Harfield Road
near(7740,7866,50,()=>{for(let [x,u] of [[7681,7700],[7710,7726],[7748,7757],[7769,7806],[7814,7826]])for(let q=x;q<u;q+=1.5){let k=hash(q,5);if(k<.3)continue;shape(shrub,k<.6?0xb4cf80:k<.8?0x93b468:0xd4e69c,q,.45+.3*k,south(q)[1]-.95-.3*hash(q,2),1.2+k*.5,.9+k*.9,1.1,0,q)}})
for(let [x0,x1,z0,z1,h] of [[7645.6,7650.4,7830.8,7832.6,.7],[7612.4,7620.2,7804.8,7806.6,.9],[7652.2,7654.3,7811.2,7814.3,.6]])near((x0+x1)/2,(z0+z1)/2,4,()=>K.bed(x0,x1,z0,z1,h,[0x5a7d44,0x6d8f52]))
near(7644.2,7828.4,6,()=>{let f=grid(7639.6,7827,.996,.08);ground(7644.2,7828.4);for(let a of [.1,4.7,9.2])for(let b of [.1,3])slab(f,a-.09,a+.09,b-.09,b+.09,-.5,2.5,WHITE),furniture.push([...f.at(a,b),...f.at(a,b),.1,false]);for(let b of [.1,3])slab(f,-.2,9.5,b-.07,b+.07,2.5,2.72,WHITE);for(let a=0;a<9.4;a+=.62)slab(f,a-.04,a+.04,-.3,3.4,2.72,2.9,WHITE)}) // white beams over the way between two of the houses
near(7618.4,7810,3,()=>{let f=grid(7616.8,7807.6,1,0);ground(7618.4,7810);slab(f,0,3.1,0,4.8,-.5,2.5,WHITE);slab(f,-.1,3.2,-.1,4.9,2.5,2.66,CONCRETE);patch(look(f,1.55,4.8,1),-.5,.5,0,2.05,0x5a4636,{out:.03});solid(f,0,3.1,0,4.8)}) // the stairs down to the garage
near(7664.6,7859.6,3,()=>strelitzia(7664.6,7859.6,5.5));near(7642.4,7820,3,()=>{ground(7642.4,7820);turned('trim',7642.4,7820,[[2,-.3],[2,.35],[1.7,.35],[1.7,.1],[.02,.1]],18,CONCRETE);K.bed(7641.4,7643.4,7819,7821,.7,[0x5a7d44,0x6d8f52]);shape(shrub,0xffffff,7642.4,.8,7820,1.5,1.3,1.5)})

// ---------------------------------------------------------------- cars and the paint they stand between
const row=(n,x,z,u,v,r)=>Array.from({length:n},(_,i)=>{let k=n>1?i/(n-1):0;return [x+(u-x)*k,z+(v-z)*k,r]})
const BAYS=[ // rows of parking bays, side by side, how long their lines are, 0 without, and 1 where they are yellow
 [row(4,7648,7815.5,7648,7823.5,PI/2),5],[row(4,7646.7,7834.3,7646.7,7842,PI/2),5],[row(4,7679.4,7799.8,7678.3,7807.7,PI/2+.12),5],[row(8,7689.9,7776.5,7685.8,7793.6,ACROSS),5],[row(8,7712.7,7807.9,7709.3,7825.2,ACROSS),5,1],[row(2,7705.7,7789.7,7705,7792.3,ACROSS),4.8,1],[row(3,7699.2,7785.5,7698,7790.4,ACROSS),4.8],
 [row(7,7701.6,7859,7721.6,7859.6,0),5],[row(5,7757.8,7864.2,7768,7864.6,0),5],[row(6,7779.4,7865,7815,7866,-.3),5],[row(11,7825.4,7802.8,7840.6,7826,2.15),5],[row(5,7811.8,7818.2,7809.8,7828.4,ACROSS),4.8],[row(3,...at(74.3,-.5),...at(79.6,-.5),DOWN),4.8],
 [row(5,7626.7,7761.8,7624.4,7772.4,ACROSS),4.6],[row(4,7638.4,7766,7636.6,7773.6,ACROSS),4.6],[row(7,7686.4,7755.8,7701.4,7758.8,DOWN),4.6],[row(4,7641,7744.6,7652,7746.9,DOWN),4.6],[row(3,7726.2,7763.4,7734.8,7764.9,.75),0],[row(2,7774.2,7775.3,7777.6,7775.9,.42),4.4,1]]
const parkedCars=()=>[...BAYS.flatMap(([list],i)=>list.filter(([x,z])=>hash(x*1.3+i,z)<.86).map(([x,z,r])=>[x,z,r+(hash(z,x)<.35?PI:0),true])),
 [7708.7,7785.4,DOWN,true],[7715.6,7795.9,2.35,true],[7694.4,7786.8,DOWN,true],[7659.7,7815.7,PI/2,true],[7660,7818.3,PI/2,true],[7656.4,7820.8,.2,true],[7657.6,7845.6,.4,true],[7662,7845.4,0,true],[7651,7858,0,true],[7673.4,7805.6,.1,true],[7670.4,7806.4,.05,true],[7822.2,7815,DOWN,true],[7824.6,7817.6,DOWN,true],[7825,7823.6,DOWN,true],[7827.4,7825.2,DOWN,true],[7834,7835.4,.1,true],[7837,7835.8,.1,true],
 [...at(52.2,2.6),DOWN,true],[...at(55.6,2.9),DOWN+PI,true],[7785.6,7766.6,-1,true],[7788,7769.6,-1,true],[7616.4,7793,2.6,true],[7628.6,7804,0,true],[7631.4,7804,0,true],[7812.8,7786.4,ACROSS,true],[7810.8,7777.9,.8,true],
 // along the kerb of Wilderness Road, both sides
 ...[-41,-36.4,-2.9,2.9,8.9,14.7,20.4,36.4,42].map(a=>[...at(a,-6.28),ACROSS+PI]),[7627,7752.2,ACROSS+PI]]
const MARKS=BAYS.filter(([,l])=>l).flatMap(([list,l,yellow=0])=>{let [p,q]=list,d=[(q[0]-p[0])/2,(q[1]-p[1])/2],r=p[2];return [[p[0]-d[0],p[1]-d[1]],...list.map(c=>[c[0]+d[0],c[1]+d[1]])].map(([x,z])=>[x,z,r,l,.1,yellow])})
const LAMPS=[[7617,7752.6],[7650.6,7759.6],at(-25.35,-3.85),at(2.85,-4.3),at(32.4,-4.7)].map(q=>[...q,PI-.2])

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
const middle=p=>[p.reduce((n,q)=>n+q[0],0)/p.length,p.reduce((n,q)=>n+q[1],0)/p.length]
const mine=(x,z)=>inside_(x,z,SITE)||inside_(x,z,STREET),segment=(x,z,[a,b],[c,d])=>{let k=max(0,min(1,((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2)));return hypot(x-a-k*(c-a),z-b-k*(d-b))}
const lane=(x,z)=>z>7752&&z<7787&&segment(x,z,[7589.8,7742],[7581.5,7796.4])<5 // the kerbs of Wilderness Lane stay as they are
const kerbed=(x,z)=>!lane(x,z)&&(mine(x,z)||[...NORTH,SOUTH].some(p=>p.some((q,i)=>i&&segment(x,z,p[i-1],q)<1.5)))
CITY.local=(CITY.local||[]);CITY.local.push((area,i,j,data)=>{
 if(area!=='claremont'||i!==15||j!==15||data.kingsbury)return;data.kingsbury=true // the square can be asked for again
 data.B=data.B.filter(b=>!mine(...middle(b[2]))&&b[1]!==9680);data.B.push(...ROWS)
 for(let k of ['walls','trees','cars','things','lamps','marks'])data[k]=(data[k]||[]).filter(r=>!mine(r[0],r[1])||k==='marks'&&inside_(r[0],r[1],STREET))
 data.curbs=data.curbs.flatMap(p=>{let runs=[],run=[];p.flatMap((q,i)=>{if(!i)return [q];let a=p[i-1],n=ceil(hypot(q[0]-a[0],q[1]-a[1])/2);return kerbed(...a)||kerbed(...q)||kerbed((a[0]+q[0])/2,(a[1]+q[1])/2)?Array.from({length:n},(_,k)=>[a[0]+(q[0]-a[0])*(k+1)/n,a[1]+(q[1]-a[1])*(k+1)/n]):[q]}).forEach(q=>{if(kerbed(...q)){if(run.length>1)runs.push(run);run=[]}else run.push(q)});if(run.length>1)runs.push(run);return runs})
 data.curbs.push(...NORTH,...RAISED);data.cars.push(...parkedCars());data.marks.push(...MARKS);data.lamps.push(...LAMPS)
 for(let [x,z,o] of GROWN)(data.woods??=[]).push([x,z,0,o.h,o.w]) // how they look from further off
 for(let [x,z] of [[7754.6,7850.4],[7804.6,7845.6]])data.trees.push([x,z,1,6.5])
 data.local=[...(data.local||[]),...SITEWORK]
 CITY.carve(data.ground,[7500,7500,8000,8000],LAID.flatMap(([layer,p])=>pieces(p).map(t=>[layer,t])))})
})()
