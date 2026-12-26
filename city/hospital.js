// The Netcare Christiaan Barnard Memorial Hospital between the elevated freeway and D.F. Malan Street, the Virgin Active behind
// the long glass front that faces the traffic, and the concrete car park between it and the convention centre. Laid out
// after street and aerial pictures, used only to look at. Sizes are good to about half a metre. Names are plain lettering.
//
// Places are [u, v] in metres on the grid of the Foreshore: u runs south-east, from the car park to D.F. Malan Street, and v
// north-east, from Rua Bartholomeu Dias to the freeway. Loaded after city/foreshore.js, whose building kit it uses.
(()=>{
const K=CITY.gridKit,{E,F,plain,glass,windows,walls,lid,slab,round}=K
const g=K.grid(4161,204),R=(...q)=>K.box4(g,...q)
const CONCRETE=0xc4bfb3,RAW=0xb4afa3,WHITE=0xe9e7e0,RED=0xdc6c64,LOUVRE=0x3b3d41,RIB=0x6d7073,PALE=0xa5a39d,DARK=0x25282b,STEEL=0xaeb3b5
const BLUE=glass(0x1c3557,0x2f4c70,{w:1.12,m:.025,l:.05,fh:3.4}),SMOKE=glass(0x1f2f40,0x33475c,{w:1.12,m:.025,l:.05,fh:3.5}),INNER=glass(0x24476f,0x39485a,{w:1.12,m:.03,l:.05,fh:3}),SHOPS=glass(0x2a343a,0x8d9294,{w:1.4,m:.04,l:.07,fh:4.1})

// ---------------------------------------------------------------- the four fronts
// [does it run along u, which way it faces, where it is]
const ROAD=[1,1,69.4],STREET=[0,1,45.5],PLAIN=[1,-1,-33]
// s metres along a front and o in front of it
const spot=([u,k,p],s,o=0)=>u?[s,p+k*o]:[p+k*o,s]
// a bar from a to b along a front, between two heights, that reaches from one distance before the front to another
const bar=(f,a,b,y0,y1,from,to,col,type=13,kind='shell')=>{let [p,q]=spot(f,a,from),[r,s]=spot(f,b,to);slab(g,Math.min(p,r),Math.max(p,r),Math.min(q,s),Math.max(q,s),y0,y1-y0,col,type,kind)}
// a flat piece of a front, o metres before it. way -1: seen from behind
const pane=(f,a,b,y0,y1,o,look,{kind='shell',way=1}={})=>{let [x,z]=g.at(...spot(f,(a+b)/2,o)),n=(f[0]?F:E).map(q=>q*f[1]*way);panel(store(kind,x,z),x,z,y0,y1,b-a,...n,C3(look.c),look.win,[look.type,.3,look.b,look.d],look.fh)}
const column=(u,v,r,y0,y1,col=CONCRETE)=>walls(round(g,u,v,r,10),y0,y1,plain(col,13),{curved:true})
const stop=(u,v,r=.5,lo,hi)=>{let [x,z]=g.at(u,v);furniture.push([x,z,x,z,r,false,false,lo,hi])}

// Lettering on a clear ground, stretched to the width it has in real life. up: how far it stands off the wall, shade: colour of
// the side of the letters, for ones with some depth. edge: colour of a line round each letter.
function words(f,a,b,y,h,text,col,{up=.16,shade,edge,font='bold',o=0}={}){
 let k=Math.min(110,2040/(b-a)),W=Math.round((b-a)*k),H=Math.round(h*1.7*k),line=edge?h*k*.13:0,dx=shade?.05*k:0,cv=document.createElement('canvas');cv.width=W;cv.height=H
 let c=cv.getContext('2d');c.font=`${font} ${h*k/.72}px Arial`;c.textBaseline='alphabetic';c.lineJoin='round';let w=(W-line-dx)/c.measureText(text).width
 for(let [ink,x,y] of [...shade?[[shade,dx,.07*k]]:[],[col,0,0]]){c.setTransform(w,0,0,1,line/2+x,H/2+h*k/2+y);if(edge){c.strokeStyle=edge;c.lineWidth=line;c.strokeText(text,0,0)}c.fillStyle=ink;c.fillText(text,0,0)}
 let t=CITY.drawnOnce(new T.CanvasTexture(cv));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 let m=new T.Mesh(new T.PlaneGeometry(b-a,H/k),new T.MeshStandardMaterial({map:t,transparent:true,alphaTest:.04,depthWrite:false,roughness:.6,envMapIntensity:.4})),[x,z]=g.at(...spot(f,(a+b)/2,o+up)),n=(f[0]?F:E).map(q=>q*f[1])
 m.position.set(x,y,z);m.rotation.y=Math.atan2(...n);m.renderOrder=4;m.userData.still=true;plaques.add(m)}
// a round board with whatever `paint` puts on its canvas of 256 by 256
function disc(f,s,y,d,o,paint){
 let cv=document.createElement('canvas');cv.width=cv.height=256;let c=cv.getContext('2d');c.textAlign='center';c.textBaseline='middle';paint(c)
 let t=CITY.drawnOnce(new T.CanvasTexture(cv));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;let m=new T.Mesh(new T.PlaneGeometry(d,d),new T.MeshStandardMaterial({map:t,alphaTest:.5,roughness:.5,envMapIntensity:.4})),[x,z]=g.at(...spot(f,s,o)),n=(f[0]?F:E).map(q=>q*f[1])
 m.position.set(x,y,z);m.rotation.y=Math.atan2(...n);m.userData.still=true;plaques.add(m)}
const spotOn=(c,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(128,128,r,0,7);c.fill()}
// blue with a white edge and the name of the hospital group across it
const badge=(f,s,y,d,o=.3)=>disc(f,s,y,d,o,c=>{spotOn(c,126,'#ece9e0');spotOn(c,110,'#2f4f9b');c.fillStyle='#ece9e0';c.fillRect(6,92,244,72);c.fillStyle='#2f4f9b';c.fillRect(10,98,236,60);c.fillStyle='#ffffff';c.font='bold 47px Arial';c.fillText('NETCARE',128,130,222)})

// ---------------------------------------------------------------- the parts
// [outline, height, colour from far away, how to draw it, where cars can't go (its outline when left out)]
const PARTS=[]
const part=(p,h,c,draw,stops)=>PARTS.push({p,h,c,draw,stops:stops?.map(q=>q.map(r=>g.at(...r)))})
const GRID=[44.3,36.3,28,19.4,11,2.5,-5.6],ROW=[-27.8,-20,-2.5,5.4,13.4,21.4,29.5,37.6,45.5,62.5,68.4] // the columns along the freeway and along the street
const GYM=[3.1,45.4,55.2,69.4,7.8,15.4] // the glass hall of the gym: u, v and height, from and to

// ---- under the gym, beside the pillars of the freeway: a plain back wall, columns, and a white tank with oxygen
function yard(){
 let wall=plain(0xaba79c),dark=plain(0x33353a)
 lid(R(-6.5,45.5,61,69.4),6.9,0x98948a,13,'shell',true)
 pane(ROAD,-6.5,33,-1,6.9,-3.4,wall);pane(ROAD,33,41.3,-1,6.9,-6.9,dark);slab(g,32.8,33,62.5,65.97,-1,7.9,0x8f8b81,8,'shell');slab(g,-6.45,-6.1,65.9,69.35,-1,7.9,CONCRETE,8,'shell')
 bar(STREET,62.2,68,-1,6.9,-4.2,-.02,CONCRETE,8);pane(ROAD,41.4,45.4,0,3.3,-1.37,plain(WHITE));pane(ROAD,41.5,45.3,3.6,6.6,-1.36,plain(0x5c4b43,21))
 for(let u of GRID.slice(1)){bar(ROAD,u-.42,u+.42,-1,6.2,-1.6,-.7,CONCRETE,8);bar(ROAD,u-1,u+1,6.1,6.9,-3.4,-.3,CONCRETE,8);stop(u,68.2,.6)}
 for(let [r,y0,y1,c] of [[1.25,.3,5.4,0xeef0ee],[.9,5.4,5.8,0xe2e5e3]])K.drum(g,37.3,64.1,r,y0,y1,plain(c,13),{n:14,roof:c});words([1,1,65.4],36.6,38,3.6,.32,'OXYGEN','#c0392f',{up:.03})
 for(let [a,b,h,c] of [[26,30,3.2,0x4a4d50],[13.4,16.2,2.9,0x5b5e60],[-5.1,-1.2,3.3,0x33363a]])pane(ROAD,a,b,.02,h,-3.36,plain(c,6),{kind:'trim'})
 for(let u of [21.6,7.2,1.2])pane(ROAD,u-.5,u+.5,.02,2.15,-3.36,plain(0x59686c,7),{kind:'trim'})}

// ---- the gym: a hall two storeys high behind glass, with its pool right at the window
function gym(){
 let [a,b,c,d,lo,hi]=GYM,FRAME=0x3f474b,n=19,see={c:0xffffff,win:NOWIN,type:14,b:0,d:0,fh:hi-lo},inside=y=>y-d // from the glass front to a wall further in
 // red panels under and over the glass, round the corner as well
 for(let [y0,y1] of [[6.9,lo-.02],[hi,16.9]]){bar(ROAD,-6.5,45.5,y0,y1,-1.2,0,RED);bar(STREET,55,68.3,y0,y1,-1.2,.02,RED)
  for(let u=-4.3;u<45;u+=2.23)bar(ROAD,u-.015,u+.015,y0,y1,0,.012,0x9c3a34,13,'trim');for(let v=57;v<69;v+=2.23)bar(STREET,v-.015,v+.015,y0,y1,.02,.032,0x9c3a34,13,'trim')}
 bar(ROAD,-6.5,45.6,6.84,6.92,-1.2,.05,0xdedbd2)
 // the glass and its frame
 pane(ROAD,a,b,lo,hi,-.12,see,{kind:'rail'});pane(ROAD,-6.4,a,11.9,hi,-.12,{...see,fh:hi-11.9},{kind:'rail'});pane(STREET,55.1,69.3,lo,hi,-.12,see,{kind:'rail'})
 for(let i=0;i<=n;i++){let u=a+(b-a)*i/n;bar(ROAD,u-.045,u+.045,lo,hi,-.24,0,FRAME)}
 for(let y of [10.4,11.9])bar(ROAD,y>11?-6.4:a,b,y-.035,y+.035,-.2,-.02,FRAME);for(let u of [-6.4,-3.9,-1.6,.8])bar(ROAD,u-.045,u+.045,11.9,hi,-.24,0,FRAME)
 for(let i=0;i<7;i++){let v=55.1+14.1*i/6;bar(STREET,v-.045,v+.045,lo,hi,-.24,0,FRAME)}for(let y of [10.4,11.9])bar(STREET,55.1,69.3,y-.035,y+.035,-.2,-.02,FRAME)
 // pale wall on the right with a white bay window in it
 bar(ROAD,-6.5,a,lo,11.9,-.9,.02,0xd9d6cd,8);bar(ROAD,-3.8,.8,10.95,13.45,-.3,.42,0xf1f0eb);pane(ROAD,-3.55,.55,11.2,13.2,.44,glass(0x52666c,0xf1f0eb,{w:2.05,m:.07,l:.02,fh:2}))
 pane(ROAD,-6.4,a,11.9,hi,-1.4,plain(0x4d5357));pane([0,1,-6.4],68,69.3,11.9,hi,0,plain(0x4d5357))
 // floor, ceiling and walls inside: a dark hall with machines on the left, the pool, changing rooms on the right
 lid(R(25,b,c,69.2),lo,0x4c4e50,13);lid(R(a,25,c,69.2),lo,0xb9bcb6,13);lid(R(-6.4,45.4,c,69.3),hi-.02,0x9a9c9b,13,'shell',true)
 pane(ROAD,25,b,lo,hi,inside(c),plain(0x3a3c40));pane(ROAD,13.9,25,lo,hi,inside(c),plain(0xb7cdd2));pane(ROAD,a,13.9,10.4,hi,inside(c),plain(0xd9d7cf));pane(STREET,c,69.2,lo,hi,a-45.5,plain(0xdcdad2))
 bar(ROAD,25,b,9.2,9.5,inside(c),inside(c)+.05,RED);bar(ROAD,25,b,12.6,13.6,inside(c),inside(c)+.05,RED)
 for(let u of GRID)if(u>4)column(u,67.3,.4,lo,hi,0xe6e4de)
 // a gallery along the back with a white front
 slab(g,13.9,b,c,59.3,10.35,.35,0xd9d7cf,13,'shell');bar(ROAD,13.9,b,10.3,11.7,inside(59.3),inside(59.3)+.12,0xf0efea)
 // changing rooms: a white block with doors, and floor on top of it
 pane(ROAD,a,13.9,lo,10.35,-1.15,plain(0xe9e7e0));pane(STREET,c,68.25,lo,10.35,13.9-45.5,plain(0xe2e0d8));slab(g,a,13.95,c,68.3,10.35,.25,0xd9d7cf,13,'shell')
 pane(ROAD,9.9,10.35,lo,10.35,-1.12,plain(DARK));for(let u of [7.2,3.95]){pane(ROAD,u-.42,u+.42,lo+.02,lo+2.05,-1.12,plain(0x5d7371,7),{kind:'trim'});bar(ROAD,u-.16,u+.16,lo+1.42,lo+1.6,-1.12,-1.09,0xc23b35,13,'trim')}
 bar(ROAD,a,13.9,11.55,11.6,-1.2,-1.15,STEEL,13,'trim');for(let u=a+.6;u<13.9;u+=2.2)bar(ROAD,u-.025,u+.025,10.6,11.6,-1.2,-1.15,STEEL,13,'trim')
 // the pool: a raised rim, water, ropes between the lanes, a ladder and a string of white flags at this end
 let [p,q,r,s]=[14.4,24.2,60.4,68.7];for(let [e,f,m,k] of [[p,q,r,r+.35],[p,q,s-.35,s],[p,p+.35,r,s],[q-.35,q,r,s]])slab(g,e,f,m,k,lo,.2,0xe3e9e8,13,'shell');lid(R(p+.3,q-.3,r+.3,s-.3),lo+.14,0x2f9fc6,13)
 for(let i=1;i<4;i++)for(let v=r+.4,k=0;v<s-.5;v+=.5,k++)slab(g,p+i*2.45-.05,p+i*2.45+.05,v,v+.46,lo+.13,.1,k%4?0xe9e9e4:0xc93b35)
 for(let u of [15.4,15.95]){slab(g,u-.025,u+.025,68.45,68.5,lo+.1,.75,STEEL);slab(g,u-.025,u+.025,67.95,68.5,lo+.82,.05,STEEL)}
 for(let i=0;i<30;i++){let u=14.6+i*.32,y=lo+1.02+.1*Math.cos((i/29-.5)*Math.PI*2);bar(ROAD,u,u+.17,y-.17,y,-1.32,-1.3,0xf4f4f0,13,'trim')}bar(ROAD,14.4,24.2,lo+1.02,lo+1.04,-1.32,-1.3,0xd9d9d4,13,'trim')
 // a red box by the window, a row of dark stools with red tops, a striped board, treadmills
 bar(ROAD,24.4,25.7,lo,lo+.9,-1.25,-.7,0xc93b35,13,'trim');bar(ROAD,24.8,25.3,lo+.35,lo+.6,-.7,-.69,0xf0efe9,13,'trim')
 for(let i=0;i<7;i++){let u=37.1-i*1.06;bar(ROAD,u-.2,u+.2,lo,lo+.66,-1.4,-1,0x24272c,13,'trim');bar(ROAD,u-.24,u+.24,lo+.66,lo+.78,-1.44,-.96,0xc93b35,13,'trim')}
 bar(ROAD,26.9,29.7,lo,lo+2.4,-3.6,-3.5,0x202226,13,'trim');for(let i=0;i<6;i++){let [x,z]=g.at(...spot(ROAD,27.1+i*.42,-3.46)),[X,Z]=g.at(...spot(ROAD,27.5+i*.42,-3.46));beam(0xe9e9e4,x,lo+.1,z,X,lo+2.3,Z,.1,airTube)}
 for(let i=0;i<8;i++){let u=27.5+i*2.2;if(GRID.some(k=>Math.abs(k-u)<.7))u+=.9;slab(g,u-.4,u+.4,62.2,64.2,lo,.22,0x2c2f33);for(let k of [-.36,.36])slab(g,u+k-.035,u+k+.035,64,64.1,lo+.2,1.15,0x6d7276);slab(g,u-.42,u+.42,63.95,64.2,lo+1.3,.3,0x1c1f23);slab(g,u-.3,u+.3,64.2,64.21,lo+1.36,.2,0x4f8fb0)}
 // round lamps under the ceiling, and light in the hall at night
 for(let [u,v,m] of [[15.6,65,.7],[18,63.4,.9],[22.4,65.6,.7],[27.6,64,.8],[31.6,65.4,.7],[35,63.6,.9],[39.6,65,.7],[42.6,63.4,.8],[7.4,66,.7],[10.8,65,.6]]){K.drum(g,u,v,m,14.1,14.22,plain(0xfff6e2,13),{n:14,roof:0xe9e3d2});lid(round(g,u,v,m,14),14.1,0xfffaf0,13,'trim',true);slab(g,u-.02,u+.02,v-.02,v+.02,14.2,1.2,0x55595c)}
 for(let u of [39,28.5,19,8.5])lights9.push([...g.at(u,62.4),6.5,undefined,lo])
 words(ROAD,7.9,17.9,16.13,1.02,'VIRGIN ACTIVE','#ffffff',{shade:'#7f2a26'});words(ROAD,-2.1,7.25,16.13,1.02,'HEALTH CLUB','#ffffff',{shade:'#7f2a26',font:'normal'})}

// ---- D.F. Malan Street: shops and the way in under a thin canopy, two storeys of glass over them, and the ambulances' drive
function street(){
 let bay=(p,q,deep,[...boards])=>{ // a way in for cars, deep metres into the building
  pane(STREET,p,q,-1,6.2,-deep,plain(0x55565a));lid(R(45.5-deep,45.5,p,q),6.2,0x8d8a82,13,'shell',true)
  for(let [v,k] of [[p,1],[q,-1]]){let [x,z]=g.at(45.5-deep/2,v+k*.03);panel(store('shell',x,z),x,z,-1,6.2,deep,...F.map(t=>t*k),C3(0x8f8c84),NOWIN,[8,.3,0,0],3)}
  for(let [m,n,t] of boards){bar(STREET,m,n,5.2,5.95,-.35,-.2,0xf1f0eb);for(let v of [m+.5,n-.5])bar(STREET,v-.04,v+.04,5.95,6.25,-.3,-.25,0x6d7073,13,'trim');words(STREET,m+.25,n-.25,5.57,.4,t,'#c0322c',{up:.02,o:-.2})}}
 bay(30.5,46.5,9.5,[[31,38.2,'AMBULANCE'],[39.4,46.2,'ENTRY - EXIT']]);bay(55,62.2,7.5,[[56.2,61,'EXIT']]);bar(STREET,55.02,62.2,6.16,6.95,-.7,.02,RED);for(let [v,w] of [[30.2,30.5],[46.5,46.82]])bar(STREET,v,w,-1,6.2,-.7,0,CONCRETE,8)
 pane(STREET,32,36.6,.02,3.4,-9.45,plain(0x8b9092,6),{kind:'trim'});pane(STREET,41,44.6,.02,2.6,-9.45,glass(0x33454e,0xb9bdbb,{w:1.2,m:.05,l:.05,fh:2.6}),{kind:'trim'});pane(STREET,56.6,60.6,.02,3.6,-7.45,plain(0x6e7376,6),{kind:'trim'})
 bar(STREET,38.35,39.15,-1,6.2,-.9,-.1,CONCRETE,8);stop(45,38.75,.6)
 // ground floor: glass between concrete columns, doors to the hospital in the middle, casualty's board over them
 pane(STREET,-27.5,-18.8,0,4.2,-.5,SHOPS);pane(STREET,-10.8,30.5,0,4.2,-.5,SHOPS);bar(STREET,-33,-27.4,-1,15.9,-.9,0,CONCRETE,8);pane(STREET,-31.6,-29,.05,7.2,.03,glass(0x23292d,0x5d6366,{w:1.3,m:.04,l:.05,fh:2.4}));bar(STREET,-33,30.5,-1,.12,-.6,-.4,0x6d6a62)
 for(let v of [-2.5,5.5,13.3,21.5,29.8])bar(STREET,v-.45,v+.45,-1,8.7,-.7,.04,CONCRETE,8)
 for(let v of [8.3,9.4,10.5])pane(STREET,v-.53,v+.53,.05,2.55,-.46,glass(0x3b4a50,0xc4c8c6,{w:1.06,m:.04,l:.03,fh:2.5}),{kind:'trim'})
 bar(STREET,-12,31,3.95,4.2,-.5,2.1,WHITE);for(let v of [-9,-2.5,5.5,13.3,21.5,28.5])bar(STREET,v-.06,v+.06,4.2,4.9,-.1,1.9,0xcfcdc6,13,'trim')
 bar(STREET,5.7,12.5,2.95,3.5,.05,.15,0xf1f0eb,13,'trim');words(STREET,5.9,12.3,3.22,.27,'24hr EMERGENCY DEPARTMENT','#c0322c',{up:.02,o:.15});for(let v of [6.2,12])bar(STREET,v-.03,v+.03,3.5,3.96,.08,.12,0x8f9294,13,'trim')
 // first floor: windows in white frames, and louvres before the machines
 bar(STREET,-27.5,30.5,4.2,4.55,-.6,-.04,0xd6d3ca);bar(STREET,-27.5,30.5,7.5,8.75,-.7,.02,0xcfcabe,8)
 for(let [p,q,k] of [[-27.5,-18.8,1],[-10.8,-2.95,1],[-2.05,5.05,0],[5.95,12.85,1],[13.75,21.05,0],[21.95,29.35,1]])k?pane(STREET,p,q,4.5,7.6,-.4,glass(0x3a4d57,0xd9d8d2,{w:1.75,m:.06,l:.08,fh:1.55})):pane(STREET,p,q,4.5,7.6,-.3,plain(0x8f9190,21))
 // the long glass box with its white frame, dark panels along the top
 for(let [p,q] of [[-10.7,29.9],[-27.5,-20.2]]){let long=q-p;pane(STREET,p,q,8.9,13.4,.5,glass(0x33474f,0x50595c,{w:2.05,m:.03,l:.02,fh:2.25}));pane(STREET,p,q,13.4,15.6,.5,glass(0x1d2225,0x4b5356,{w:2.05,m:.03,l:.02,fh:2.2}))
  bar(STREET,p-.15,q+.15,8.6,8.95,-.6,.62,WHITE);bar(STREET,p-.15,q+.15,15.55,15.9,-.6,.62,WHITE);for(let v of [p,q])bar(STREET,v-.15,v+.15,8.95,15.55,-.6,.62,WHITE)
  for(let v of [p+8.3,p+32.6].filter(v=>v<q))bar(STREET,v-.5,v+.5,8.95,13.4,.5,.52,RED)}
 // the red box of the gym round the corner
 for(let [p,q,y0,y1] of [[30.2,46.8,6.16,8],[30.2,46.8,15,16.4],[30.2,34.8,8,15],[46.5,46.8,8,15]])bar(STREET,p,q,y0,y1,-.6,.62,RED)
 for(let [y0,y1] of [[8,10.4],[10.4,11.9],[11.9,15]])pane(STREET,34.8,46.5,y0,y1,.5,glass(0x35505c,0x3f474b,{w:1.95,m:.035,l:.03,fh:y1-y0}))
 for(let v=32.4;v<46.5;v+=2.34)for(let [y0,y1] of [[6.2,8],[15,16.4]])bar(STREET,v-.015,v+.015,y0,y1,.62,.632,0x9c3a34,13,'trim');bar(STREET,34.78,34.82,8,15,.62,.632,0x9c3a34,13,'trim')
 // the two lift shafts, each with a frame of concrete on top
 for(let [p,q,top,frame,holes,ys] of [[-18.8,-10.8,48,54.36,[-16.5,-12.6],[35,38.7,42.2,45.9]],[46.8,55,39,42.5,[49.5,53.4],[33,37]]]){
  let [r,s]=[37.5,45.72];walls(R(r,s,p,q),-1,top,plain(CONCRETE));lid(R(r,s,p,q),top,0xa9a59b)
  for(let v of [p,q-.6])for(let u of [r,s-.6])slab(g,u,u+.6,v,v+.6,top,frame-top,CONCRETE,8,'shell');for(let v of [p,q-.6])slab(g,r,s,v,v+.6,frame-.8,.8,CONCRETE,8,'shell');for(let u of [r,s-.6])slab(g,u,u+.6,p,q,frame-.8,.8,CONCRETE,8,'shell')
  for(let v of holes)for(let y of ys){bar(STREET,v-.72,v+.72,y-.72,y+.72,.2,.25,0xa8a398,8);pane(STREET,v-.55,v+.55,y-.55,y+.55,.262,plain(0x1b1e21))}}
 walls(R(38.3,44.9,-18,-11.6),48,49.6,plain(LOUVRE,21))
 bar(STREET,-19.5,-12.4,8.8,15.5,-.4,.5,0x2a2d30);words(STREET,-18.1,-13.8,12.1,3.2,'W','#f4f3ee',{up:.06,o:.5})
 words(STREET,47.6,51.2,11.1,1.75,'Virgin','#c9282d',{up:.14,o:.22,font:'italic bold',shade:'#8d877b'});words(STREET,50.9,54.4,10.25,1.05,'active','#f6f5f0',{up:.14,o:.22,font:'normal',shade:'#7d786d'})
 for(let v of [48.8,50.8,52.7])pane(STREET,v-.33,v+.33,2.9,3.9,.25,glass(0x26323a,0x6e7477,{w:.66,m:.05,l:.05,fh:1}),{kind:'trim'})
 badge(STREET,-14.8,26.2,5.6,.34);badge(STREET,50.9,26.7,5.6,.34);badge(STREET,65.1,2.9,2,.02)
 words(STREET,.5,35,20.6,1.4,'Netcare Christiaan Barnard Memorial Hospital','#4260b4',{up:.3,o:-.15,edge:'#eef0f4'});bar(STREET,.3,35.2,20,20.9,-.2,.06,0x8b9092)}

// ---- Rua Bartholomeu Dias: a deep porch on columns before the way in, and a black screen over it with the group's name
function porch(){
 let deep=5.8,back=-33+deep;lid(R(-6.5,-.6,-32.9,back),7.9,0xa19d93,13,'shell',true);lid(R(-.6,24.5,-33.6,back),7.9,0xa19d93,13,'shell',true)
 pane(PLAIN,-6.5,3.2,-1,7.9,-deep,plain(0xa7a7a3));pane(PLAIN,3.2,17,0,7.9,-deep,glass(0x283238,0x6f7577,{w:1.55,m:.04,l:.05,fh:1.98}));pane(PLAIN,17,24.5,0,7.9,-deep,glass(0x283238,0xb1aea4,{w:3.7,m:.5,l:.06,fh:3.9}))
 pane(PLAIN,1.4,2.3,.02,2.1,-deep+.04,plain(0x74797b,7),{kind:'trim'});for(let u=5.2;u<11.6;u+=.9)pane(PLAIN,u,u+.86,.05,2.7,-deep+.05,glass(0x46565c,0xe6e5df,{w:.86,m:.05,l:.04,fh:2.65}),{kind:'trim'})
 for(let [u,k] of [[24.5,-1],[-6.5,1]]){let [x,z]=g.at(u,-33+deep/2);panel(store('shell',x,z),x,z,-1,8.2,deep,...E.map(t=>t*k),C3(0xb1ada2),NOWIN,[8,.3,0,0],3)}
 for(let u of [2.6,11,19.4]){column(u,-32.2,.55,-1,8,CONCRETE);stop(u,-32.2,.6)}
 bar(PLAIN,-.6,24.6,7.85,9.25,-.6,.7,0xc9cac8);for(let u=1.2;u<24;u+=1.8)bar(PLAIN,u-.012,u+.012,7.85,9.25,.7,.708,0x8b8d8c,13,'trim')
 // open floors of the car park on the left of the screen
 for(let [y0,y1] of [[7.86,9.4],[9.9,11.1],[12.3,13.3],[14.6,15.7]]){bar(PLAIN,-6.5,y0<8?-.6:-2.6,y0,y1,-.5,-.1,RAW,8);slab(g,-6.45,-2.6,-32.6,-29,y0+.02,.3,0x8d897f,13)}pane(PLAIN,-6.5,-2.6,8.1,17.3,-4,plain(0x2b2c2d));pane([0,1,-6.4],-33,-29,7.9,17.3,0,plain(RAW))
 bar(PLAIN,-2.6,24.4,9.5,16.5,-.8,.35,LOUVRE,21);for(let [y0,y1] of [[9.35,9.55],[16.45,16.65]])bar(PLAIN,-2.7,24.5,y0,y1,-.83,.45,WHITE);bar(PLAIN,24.3,24.5,9.5,16.5,-.82,.44,WHITE);for(let u=-2.6;u<24.3;u+=1.15)bar(PLAIN,u-.03,u+.03,9.55,16.45,.35,.43,RIB,13,'trim')
 badge(PLAIN,8.6,13.1,4.9,.5)
 // plain concrete where the neighbour over the street stands against it
 pane(PLAIN,24.5,45.5,-1,16.36,0,plain(CONCRETE));for(let u of [26,33.2,40.4])pane(PLAIN,u,u+4.6,.02,3.6,.05,plain(0x5d6264,6),{kind:'trim'})
 words(PLAIN,-5.6,21.4,20.6,1.1,'Netcare Christiaan Barnard Memorial Hospital','#4260b4',{up:.3,o:-.1,edge:'#eef0f4'});bar(PLAIN,-5.8,21.6,20.15,20.85,-.2,.06,0x8b9092)}

// ---- the floors of the car park over all that: an open slot, and a dark screen of louvres right round
function screens(){
 let ring=(y0,y1,out,col)=>{bar(ROAD,-6.6,45.6,y0,y1,-.7,out,col);bar(STREET,-33.1,69.5,y0,y1,-.7,out,col);bar(PLAIN,-6.6,45.6,y0,y1,-.7,out,col)}
 lid(R(-6.4,45.4,-32.9,69.2),16.38,0x77746c,13);lid(R(-6.4,45.4,-32.9,60),16.27,0x8d8a82,13,'shell',true);walls(R(-5,44,-31.6,68),16.3,17.4,plain(0x2b2724));walls(R(-6.5,45.5,-33,69.4),-1,17.3,plain(RAW),{skip:e=>e.n[0]*E[0]+e.n[1]*E[1]>-.5}) // the side towards the car park
 for(let u of GRID)bar(ROAD,u-.35,u+.35,16.3,17.4,-1,-.3,CONCRETE,8,'trim');for(let v of ROW)bar(STREET,v-.35,v+.35,16.3,17.4,-1,-.3,CONCRETE,8,'trim');for(let u of [2.5,11,19.4])bar(PLAIN,u-.35,u+.35,16.3,17.4,-1,-.3,CONCRETE,8,'trim')
 lid(R(-6.4,45.4,-32.9,69.2),17.3,0x6e6b64,13,'shell',true);walls(R(-6.35,45.35,-32.85,69.25),17.3,22.6,plain(LOUVRE,21));lid(R(-6.4,45.4,-32.9,69.2),22.62,0xa9a69d,13)
 ring(17.25,17.6,.06,WHITE);ring(22.3,22.66,.06,WHITE)
 for(let u=-6;u<45.4;u+=1.15)bar(ROAD,u-.03,u+.03,17.6,22.3,-.15,-.06,RIB,13,'trim');for(let v=-32.5;v<69;v+=1.15)if(!(v>-19&&v<-10.6||v>46.6&&v<55.2))bar(STREET,v-.03,v+.03,17.6,22.3,-.15,-.06,RIB,13,'trim');for(let u=-6;u<45.4;u+=1.15)bar(PLAIN,u-.03,u+.03,17.6,22.3,-.15,-.06,RIB,13,'trim')
 words(ROAD,1.7,37,20.5,1.35,'Netcare Christiaan Barnard Memorial Hospital','#4260b4',{up:.3,o:-.15,edge:'#eef0f4'});bar(ROAD,1.5,37.2,19.95,20.85,-.2,.06,0x8b9092)}
part(R(-6.5,45.5,-33,69.4),22.6,0x66676a,()=>{yard();gym();street();porch();screens()},
 [[[-6.5,66],[33,66]],[[33,66],[33,62.4]],[[33,62.4],[41.3,62.4]],[[41.3,62.4],[41.3,68]],[[41.3,68],[45.5,68]],[[45.5,68],[45.5,62.2]],[[45.5,62.2],[38,62.2]],[[38,62.2],[38,55]],[[38,55],[45.7,55]],[[45.7,55],[45.7,46.5]],[[45.7,46.5],[36,46.5]],[[36,46.5],[36,30.5]],[[36,30.5],[45.5,30.5]],
  [[45.5,30.5],[45.5,-33]],[[45.5,-33],[24.5,-33]],[[24.5,-33],[24.5,-27.2]],[[24.5,-27.2],[-6.5,-27.2]],[[-6.5,-33],[-6.5,69.3]]])

// ---- the wards: a storey of glass set back behind round columns, then boxes of blue glass that hang out over it
const box=(p,y0,y1,look,roof=0xb6aa98)=>{walls(p,y0,y1,look);lid(p,y1,roof,13)}
part(R(-6.5,45.5,-33,69.4),30.5,0x5d6c7b,()=>{
 walls(R(-4.9,43.9,-31.4,67.8),22.6,30.5,INNER);walls(R(-5.3,44.3,-31.8,68.2),22.6,24.2,plain(PALE,21));lid(R(-5.3,44.3,-31.8,68.2),24.2,0x8d8b86,13);lid(R(-6.6,45.5,-33.5,69.4),30.5,0xb9b5ab,13,'shell',true)
 for(let u of GRID)column(u,68.5,.45,22.6,30.5);for(let v of ROW.slice(0,-1))if(!(v>-19&&v<-10||v>46.5&&v<55.2))column(44.6,v,.45,22.6,30.5);for(let u of [-5.6,2.5,11,19.4])column(u,-32.2,.45,22.6,30.5)},[])
// the two boxes over the freeway with a terrace on top of each, and open balconies between them
const rails=(f,a,b,y,o)=>{for(let way of [1,-1])pane(f,a,b,y,y+1.1,o,{c:0xffffff,win:NOWIN,type:14,b:0,d:0,fh:1.1},{kind:'rail',way})}
part(R(-6.5,45.3,50,69.5),40,0x24446c,()=>{
 for(let [p,q] of [[24.3,45.3],[-6.5,14.9]]){box(R(p,q,49.5,69.5),30.5,39.9,BLUE);slab(g,p-.05,q+.05,69.3,69.55,39.8,.35,0x8d9ba8,13,'shell')
  rails(ROAD,p+.2,q-.2,40.1,-.25);let f=p>0?STREET:[0,-1,p];rails(f,50.4,69.2,40.1,-.35)
  // a steel frame over the terrace
  for(let v of [64.4,69.2])slab(g,p,q,v-.07,v+.07,41.7,.14,STEEL,13,'shell');for(let u=p+.1;u<q;u+=2.3)slab(g,u-.05,u+.05,64.4,69.2,41.72,.1,STEEL);for(let u of [p+.1,(p+q)/2,q-.1])for(let v of [64.4,69.2])slab(g,u-.07,u+.07,v-.07,v+.07,39.9,1.8,STEEL)}
 let p=14.9,q=24.3;box(R(p,q,49.9,60),30.55,51,INNER);bar(ROAD,p,q,30.45,32.4,-.5,-.2,CONCRETE,8);slab(g,p,q,60,68.95,30.55,.35,0xb0aba0,13,'shell')
 for(let y of [34.6,37.8,41]){slab(g,p,q,60,y>40?63:67,y,.4,0xd8d4c9,13,'shell');rails(ROAD,p,q,y+.4,y>40?-6.5:-2.5)}slab(g,p,q,63,68.1,41,.4,0xd8d4c9,13,'shell');column(19.4,67.6,.38,30.8,41.1,0xe3e1da)},[])
// the long wing on D.F. Malan Street under its wide flat roof, and the lower end of it by the neighbour
part(R(23,45.5,-33,50),54,0x2b3f55,()=>{
 box(R(23,45.5,-19,50),30.5,51,SMOKE);walls(R(24.2,44.4,-18,49),51,53.5,INNER);for(let v of ROW)if(v>-19&&v<48)bar(STREET,v-.2,v+.2,51,53.5,-.7,-.3,0xc9c5ba);slab(g,22.2,46.5,-20.2,51,53.5,.5,0xdad8d0,13,'shell');lid(R(22.6,46.1,-19.8,50.6),54.02,0xb9ab97,13)
 walls(R(24.6,43.8,-31.4,-18.7),30.5,34.4,INNER);for(let y of [30.4,34.1])slab(g,23,45.7,-33.3,-18.9,y,.62,WHITE,13,'shell');for(let v of [-32.4,-27.8,-19.6])column(44.7,v,.3,31,34.2,WHITE);rails(STREET,-33,-19,31,-.05)
 box(R(23,45.5,-33,-19),34.7,50.3,SMOKE);for(let v of [-33,-26.6])slab(g,23,45.5,v-.08,v+.08,52,.16,STEEL,13,'shell');for(let u=23.1;u<45.6;u+=2.24)slab(g,u-.05,u+.05,-33,-26.6,52.02,.12,STEEL);for(let u of [23.1,34.3,45.4])for(let v of [-33,-26.6])slab(g,u-.08,u+.08,v-.08,v+.08,50.3,1.8,STEEL,13,'shell')},[])
// the wing over the car park, the middle, and the light well between the wings
part(R(-7,23,-33.6,50),54,0x33557f,()=>{
 box(R(-7,14,-33.6,50),30.5,51,BLUE);walls(R(-5.9,13,-32.5,49),51,53.5,INNER);slab(g,-8,15,-34.6,51,53.5,.5,0xdad8d0,13,'shell');lid(R(-7.6,14.6,-34.2,50.6),54.02,0xb9ab97,13);pane([1,-1,-33.6],-6.7,1.5,32.2,34.4,.03,plain(0x33363a,21))
 box(R(14,23,7,50),30.5,53.4,SMOKE);lid(R(14,23,-33,7),30.62,0x9d988d,13);bar(PLAIN,14,23,30.45,32.7,-.3,.25,WHITE)
 // six steel flues up the side
 for(let v of [13.3,16.1,18.9,38.7,41.5,44.3]){column(-7.85,v,.62,23.7,55.4,0xc3c7c8);lid(round(g,-7.85,v,.62,10),55.4,0x3a3d40,13);for(let y=27;y<55;y+=6.5)slab(g,-8.55,-7,v-.68,v+.68,y,.16,0x8f9496)}},[])

// ---- on the roof: machines, ducts and cooling towers, then the landing pad on its steel frame
part(R(9.7,29.6,36,56.4),55,0xc7b69c,()=>{
 const TOP=54.02,m=(u0,u1,v0,v1,h,col=0xc3c6c6,type=21)=>slab(g,u0,u1,v0,v1,TOP-.1,h+.1,col,type,'shell')
 for(let r of [[28.5,38.7,-2.8,7.3,1.4,0x8c8f92,13],[36.5,41.8,-19.3,-13.2,2.2],[29.5,35.6,-18.5,-12.8,2.5,0xb1b5b6],[35.5,42,-11.2,-7,2.4],[30.5,34.8,-6.8,-3.4,2],[36.8,39.2,8.6,25,1.4,0xaeb3b5],[30.5,33.4,10.5,18.2,2],[33.9,36.6,19.5,25,1.5,0xaeb3b5],[25.6,31.2,25,29.7,2.6],[37.8,41.8,32.2,36.6,2.2],[38,41.2,37.6,44,1.7],[35.3,37.4,36,44.3,1.1,0xaeb3b5],
  [13.8,24.7,10.5,23.6,3.4,0xd2d4d3,8],[11.6,18.4,23.6,25.7,3,0xd2d4d3,8],[.6,10.2,-9.6,7.5,1.4,0x8c8f92,13],[-5.4,8.2,-19.2,-12.6,2.6,0xe0e2e1],[-3.8,3,-8.6,-6.2,2],[1.5,4,11,24,1.5,0xaeb3b5],[6.5,9.5,11.5,23,1.3,0xaeb3b5],[-3.5,-.3,11,16.2,2],[-2.7,-.4,20.4,26.5,1.8],[1.2,3.8,34.6,38.4,1.9],[-2,3.4,39.5,43.7,1.5]])m(...r)
 for(let v of [-30.2,-25.6]){m(2.6,10.2,v-1.7,v+1.7,3.1,0x767b7e);for(let u of [3.8,5.6,7.4,9.2])lid(round(g,u,v,.75,10),TOP+3.02,0x24282b,13,'trim')}
 lid(R(14.4,23.6,24.4,35.6),53.44,0x202326,13)
 // the two lift heads
 for(let [p,q] of [[1.9,6.7],[32,37]]){walls(R(p,q,47.8,55.2),39.9,55.4,plain(CONCRETE));lid(R(p,q,47.8,55.2),55.4,0xa9a59b,13);badge([1,1,55.2],(p+q)/2,51.6,3.5,.06)}
 // the frame: two posts, beams across and crossed braces
 for(let u of [11,28.4]){slab(g,u-.25,u+.25,55.3,55.8,40,14.4,0xd6d8d6,13,'shell');slab(g,u-.2,u+.2,36.4,56,53.7,.5,0xd6d8d6,13,'shell')}
 for(let y of [47,50.4,53.8])slab(g,y<50?14.9:3.5,y<50?24.4:35,55.35,55.75,y,.42,0xd6d8d6,13,'shell')
 let brace=(u,y,U,Y,v=55.55,w=.3)=>{let [x,z]=g.at(u,v),[X,Z]=g.at(U,v);beam(0xd6d8d6,x,y,z,X,Y,Z,w)}
 for(let [u,U] of [[11,16.8],[16.8,22.6],[22.6,28.4]]){brace(u,50.6,U,53.9);brace(U,50.6,u,53.9)}brace(14.9,47.2,24.4,50.5);brace(24.4,47.2,14.9,50.5);brace(6.7,50.6,11,53.9);brace(32,50.6,28.4,53.9)
 // the pad, with its rings and its cross, and the net on the side of the freeway
 let y=54.35;slab(g,9.7,29.6,36,56.4,y,.6,0xc7b69c,8,'shell');y+=.61
 const C=[19.7,46.2],turn=(a,b,t)=>g.at(C[0]+a*Math.cos(t)-b*Math.sin(t),C[1]+a*Math.sin(t)+b*Math.cos(t)),flat=(l,w,t,a=0,b=0,lift=0,col=0xf4f3ee)=>lid([[-l,-w],[l,-w],[l,w],[-l,w]].map(([p,q])=>turn(p+a,q+b,t)),y+lift,col,13)
 for(let [r,w,col,n] of [[9,.32,0xd9b23c,40],[5,.24,0x4c8f6b,28]])for(let i=0;i<n;i++){let a=i/n*2*Math.PI,b=(i+1)/n*2*Math.PI;lid([[a,r-w],[b,r-w],[b,r+w],[a,r+w]].map(([t,k])=>g.at(C[0]+k*Math.cos(t),C[1]+k*Math.sin(t))),y+.01,col,13)}
 for(let t of [.52,.52+Math.PI/2])flat(4.5,1.5,t,0,0,t>1?.03:.02);for(let [a,b,l,w] of [[-.7,0,.17,1.15],[.7,0,.17,1.15],[0,0,.6,.17]])flat(l,w,.52,a,b,.05,0xc23b35)
 for(let u=9.8;u<29.7;u+=2.2)slab(g,u-.05,u+.05,56.4,61.3,y-.25,.1,STEEL);for(let v of [57.8,59.5,61.25])slab(g,9.7,29.6,v-.05,v+.05,y-.24,.1,STEEL,13,v>61?'shell':'trim')},[])

// ---- the open concrete car park between the hospital and the convention centre
part(R(-18.4,-6.5,-31.5,69.2),23.9,0xb4afa3,()=>{
 let [a,b,c,d]=[-18.4,-6.5,-31.5,69.2]
 for(let k=0;k<7;k++){let y=7.65+k*2.5;slab(g,a+.1,b-.05,c+.1,d-.1,y+.05,.28,0x8d897f,13,'shell')
  for(let [p,q,r,s] of [[a,b,d-.35,d],[a,b,c,c+.35],[a,a+.35,c,d]])if(k!==2||r<60)slab(g,p,q,r,s,y,1.15,RAW,8,'shell')}
 for(let u of [-8.7,-11.9,-17]){slab(g,u-.45,u+.45,d-1.2,d-.2,-1,23.6,RAW,8,'shell');stop(u,d-.7,.6)}for(let v=c+9;v<d-3;v+=8.3)for(let u of [-8,-17.4])slab(g,u-.35,u+.35,v-.4,v+.4,-1,23.6,0xa39f95,8,'shell');slab(g,-12.5,-7.6,c-.35,c+.7,-1,24.8,RAW,8,'shell')
 // its foot: closed in with concrete, with a glass front on the street and two dark gates under the freeway
 walls(R(a+.05,b-.1,c+4,d-3.2),-1,7.7,plain(RAW));pane([1,-1,c+4],-15.8,-12.7,.05,6.2,.04,glass(0x2c383d,0x7c8283,{w:1.03,m:.04,l:.04,fh:2.05}));for(let [p,q] of [[-10.6,-7.6],[-16.2,-12.6]])pane([1,1,d-3.2],p,q,.02,4,.04,plain(0x3b3e41,6),{kind:'trim'})},
 [[[-18.35,66],[-18.35,-27.5]],[[-18.35,-27.5],[-6.5,-27.5]],[[-18.35,66],[-6.5,66]],[[-12.5,-31.8],[-7.6,-31.8]],[[-12.5,-31.8],[-12.5,-30.8]],[[-7.6,-31.8],[-7.6,-30.8]],[[-12.5,-30.8],[-7.6,-30.8]]])

// ---------------------------------------------------------------- the black office block next door
// Its upper floors reach over Rua Bartholomeu Dias as far as the hospital, and over the way through at its other end. A grid of
// dark panels with a window deep in the middle of each, and a box of dark glass on the roof that hangs down in front of the
// top two floors on D.F. Malan Street.
const COAL=0x34363b,SOOT=0x1f2124,WOOD=0x5f3520,CELL=2.1,FLOOR=3.2,FIRST=7.95,UNDER=7.05,TOP=31.7 // a panel, the first row of them, the underside and the roof of the grid
const MAIN=[0,1,45.4],BACK=[0,-1,22.2],LINE=[-136.8,49],BOX=[-124.2,-52.8] // where the panels start and how many there are; the glass box, from and to
const NIGHT=glass(0x161b21,0x2b2f34,{w:2.1,m:.02,l:.03,fh:3.6}),ATTIC=glass(0x1d242b,0x2a2c30,{w:2.1,m:.09,l:.06,solid:.36,fh:3.15}),HALL=glass(0x2c353b,0x17191b,{w:1.35,m:.05,l:.06,fh:2.3}),GLAZED=glass(0x20282d,0x17191b,{w:1.9,m:.05,l:.06,fh:3.3}),closed=()=>plain(COAL)
const hidden=(f,i,row)=>f===MAIN&&row>4&&LINE[0]+i*CELL>BOX[0]-.1&&LINE[0]+(i+1)*CELL<BOX[1]+.1
// the panels of a front between two places along it: a flat rim round each, and four faces that slope back to its window
function panels(f,from,to){
 let deep=-.34,N=(f[0]?F:E).map(q=>q*f[1]),s=store('trim',...g.at(...spot(f,(from+to)/2))),at=([a,y,o=0])=>{let [x,z]=g.at(...spot(f,a,o));return [x,y,z]}
 let flat=(...q)=>{let p=q.map(at),u=p[1].map((v,i)=>v-p[0][i]),w=p[2].map((v,i)=>v-p[0][i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],k=(n[0]*N[0]+n[2]*N[1]<0?-1:1)/Math.hypot(...n);if(k<0){p.reverse();q.reverse()}
  quad(s,p,n.map(v=>v*k),C3(COAL),q.map(([a,y,o=0])=>[a+o,y+5]),NOWIN,[8,.3,0,0])}
 let rect=(a,b,y0,y1)=>flat([a,y0],[b,y0],[b,y1],[a,y1]),rim=.2,first=Math.round((from-LINE[0])/CELL),last=Math.round((to-LINE[0])/CELL)
 for(let row=0;row<8;row++){let y=FIRST+row*FLOOR
  // the level strips run on over all windows that show, the upright ones stand between them
  for(let i=first,a=null;i<=last;i++){let on=i<last&&!(hidden(f,i,row)&&row>5);if(on&&a===null)a=i;if(!on&&a!==null){rect(LINE[0]+a*CELL,LINE[0]+i*CELL,row?y-rim:UNDER,row<7?y+rim:TOP);a=null}}
  if(row<7)for(let i=first;i<last;i++){if(hidden(f,i,row))continue
   let a=LINE[0]+i*CELL,b=a+CELL,m=a+CELL/2,p=y+rim,q=y+FLOOR-rim,[l,r,d,u]=[m-.52,m+.52,y+.85,y+2.45]
   rect(a,a+rim,p,q);rect(b-rim,b,p,q);a+=rim;b-=rim
   flat([a,p],[b,p],[r,d,deep],[l,d,deep]);flat([a,q],[b,q],[r,u,deep],[l,u,deep]);flat([a,p],[a,q],[l,u,deep],[l,d,deep]);flat([b,p],[b,q],[r,u,deep],[r,d,deep])}}}
// the walls behind them, from v = p to v = q, with the roof and the underside
function storeys(p,q){
 let a=Math.max(p,LINE[0]),b=Math.min(q,LINE[0]+LINE[1]*CELL),look=windows(COAL,{type:1,w:CELL,share:.5,sill:.85,head:2.45,fh:FLOOR})
 for(let f of [MAIN,BACK]){pane(f,a,b,FIRST,FIRST+7*FLOOR,-.36,look);pane(f,a,b,UNDER,FIRST,-.36,closed());pane(f,a,b,FIRST+7*FLOOR,TOP,-.36,closed());if(p<a)bar(f,p,a,UNDER-.02,TOP,-.5,0,COAL,8);if(q>b)bar(f,b,q,UNDER-.02,TOP,-.5,0,COAL,8);panels(f,a,b)}
 lid(R(22.4,45.2,p,q),TOP-.02,0x9a9388,13);lid(R(22.2,45.4,p,q),UNDER,0x5b5247,13,'shell',true)}
// square pillars, clear of the road
const pillars=list=>{for(let v of list)for(let u of [23,28.5,34,39.5,44.7]){let [x,z]=g.at(u,v);if(roadAt(x,z)[0]<.6)continue;slab(g,u-.3,u+.3,v-.42,v+.42,-1,UNDER+1,COAL,8,'shell');stop(u,v,.5)}}
// a storey of glass on the roof at either end, with a terrace on top
const attic=(p,q)=>{box(R(25.4,45.1,p,q),TOP-.1,38,ATTIC,0x9a9388);for(let [a,b,c,d] of [[25.2,25.6,p,q],[44.9,45.3,p,q]])slab(g,a,b,c,d,37.6,1.3,COAL,13,'shell')}
part(R(22.2,45.4,-137.6,-48.7),46,0x24272c,()=>{
 storeys(-137.6,-48.7);attic(-137.6,BOX[0]);attic(BOX[1],-48.7);pillars([-137,-126.7])
 // the glass box, its roof with machines, and the name on it
 let [p,q]=BOX,V=R(25.4,45.8,p,q);walls(V,TOP-.1,46,NIGHT,{skip:e=>e.n[0]*E[0]+e.n[1]*E[1]>.5});pane(MAIN,p,q,24.3,46,.4,NIGHT);for(let v of [p,q-.2])bar(MAIN,v,v+.2,24.28,TOP,-.36,.42,SOOT);lid(R(45,45.8,p,q),24.3,SOOT,13,'shell',true)
 lid(V,46.02,0xc6cdd2,13);for(let [a,b,c,d] of [[25.4,25.6,p,q],[45.6,45.8,p,q],[25.4,45.8,p,p+.2],[25.4,45.8,q-.2,q]])slab(g,a,b,c,d,46,.35,0x8f989e,13,'shell')
 for(let [a,b,c,d,h,col] of [[27,34.5,-80,-62.5,3.2,0xd9dcdd],[28,33,-61.5,-56,2.4,0xc6cacb],[36.2,37.6,-84,-56,1.3,0xb4babd],[40.2,41.4,-80,-56,.9,0xb4babd],[29.5,34,-90.5,-83.5,1.7,0xaeb3b5],[27,36,-122.5,-112,2.8,0xd9dcdd],[27.4,31,-110.5,-104.5,2,0xb4babd],[37,38.4,-121,-99.2,1.2,0xaeb3b5],[33,43.8,-99.2,-97.8,1.1,0xb4babd]])slab(g,a,b,c,d,45.95,h,col,21,'shell')
 words(MAIN,-76.4,-66.3,44.6,1.9,'takealot','#f4f5f6',{up:.12,o:.42});disc(MAIN,-64.7,44.6,2.5,.52,c=>{spotOn(c,126,'#1667c9');c.fillStyle='#ffffff';c.font='bold 84px Arial';c.fillText('.com',128,136)})
 // the ground floor: dark walls, shops under a long canopy, louvres over it, and a tall hall with a black frame round its way in
 let [c,d]=[-126,-49];walls(R(23,44.6,c,d),-1,UNDER,closed())
 for(let f of [MAIN,BACK]){let o=-.8,end=f===MAIN?-61:-57.6,low=o+.03
  bar(f,c,end,4.35,5.15,o,2.1,0x3c3f44);for(let v=c+1.5;v+6.5<end;v+=8.4)pane(f,v,v+6.2,5.2,6.85,low,plain(0x2b2d30,21),{kind:'trim'})
  bar(f,end-.3,end+.3,4.3,7.7,-.1,2.9,COAL,13);bar(f,end+.3,d+.5,6.95,7.7,-.1,2.9,COAL,13);pane(f,end+.3,d-.1,0,UNDER,low,HALL)
  let door=(end+d)/2;for(let k of [-1,0,1])pane(f,door+k*1.3-.62,door+k*1.3+.62,.04,2.6,low+.03,glass(0x36424a,0x8c9193,{w:1.24,m:.045,l:.04,fh:2.55}),{kind:'trim'})
  // a grocer with wooden panels, and smaller shops
  let v=f===MAIN?-79:-92.5;for(let [a,b,look] of [[v,v+2.8,plain(WOOD,21)],[v+3,v+9,GLAZED],[v+9,v+10.6,plain(WOOD,21)],[v+10.6,v+17.5,GLAZED]])pane(f,a,b,.1,3.3,low,look)
  words(f,v+3.4,v+8.8,3.83,.36,'WOOLWORTHS FOOD','#f2f2ee',{up:.02,o:low});words(f,v+.7,v+2.1,1.75,1.05,'W','#16181a',{up:.05,o:low+.01})
  for(let [a,b] of f===MAIN?[[-111,-101],[-96,-87]]:[[-121,-113],[-108,-98],[-70,-59.5]])pane(f,a,b,.1,3.3,low,GLAZED)}
 for(let [a,b,t,col] of [[-69.5,-65,'MEDICROSS','#b5702c'],[-64.4,-60.2,'FREESTYLE','#26282b']]){bar(BACK,a,b,3.45,4.25,-.8,-.72,0xeceae4,13,'trim');words(BACK,a+.3,b-.3,3.85,.42,t,col,{up:.02,o:-.72})}
},[[[23,-126],[44.6,-126]],[[44.6,-126],[44.6,-49]],[[44.6,-49],[23,-49]],[[23,-49],[23,-126]]])
part(R(22.2,45.4,-48.7,-33.2),38,0x26292d,()=>{storeys(-48.7,-33.2);pane([1,1,-33.2],22.4,45.2,UNDER,TOP,0,closed());attic(-48.7,-33.3);pillars([-48.25,-39.4,-34.1])},[])

// ---------------------------------------------------------------- called by city/city.js when a square has loaded
// The outlines on the map are those of an older plan for the plot, and a plain one of the block next door: they go.
const OUT=[[4161,204],[4182,220],[4162,242],[4205.5,180.6],[4120,304],[4124.5,318]]
CITY.local=CITY.local||[];CITY.local.push((area,i,j,data)=>{
 if(area!=='bowl'||i!==8||j!==0||data.hospital)return;data.hospital=true
 data.B=data.B.filter(b=>{let [x,z]=K.middle(b[2]);return !OUT.some(([X,Z])=>Math.hypot(X-x,Z-z)<5)})
 for(let o of PARTS){let n=[(o.h-.6)/3.2,Math.round(Math.abs(K.size(o.p))),o.p,'',999,'office'];n.paint=o.c;n.route=true;n.draw=()=>o.draw(o.p);if(o.stops)n.carWalls=o.stops;data.B.push(n)}})
})()
