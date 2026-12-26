'use strict' // keeps the names of the functions below out of the game's own
// The restaurants and shops across the beach road of Camps Bay, one by one: Paranga, the way into the parking garage, the
// timber deck with the wide stairs, zenzero and Bilboa, Harbour House, the two gables with the guitar, and the white bays up to
// the last gable before Camps Bay Drive. The Marly rises behind them. Every size was measured by eye from Street View of
// September 2026 and an aerial picture, which were looked at only. Names are plain lettering, never logos. What cannot be seen
// from the street or from above is an estimate.
//
// Places are [s, o] as in city/camps-bay-road.js: metres along the beach road, and from its line, below zero towards the
// mountain. Heights are above the sea: the pavement climbs from -.6 m at s 590 to 2.6 m at s 715.
// CITY.beachRow() gives back rows for the table of buildings and grounds, [outline, surface], for CITY.lay.
// city/camps-bay.js calls it. The last gable and the end of the shopping centre by the traffic lights are in that file.
// Load this file after city/villas.js and city/camps-bay-road.js.
{
const {spot}=CITY.beachRoad,{hypot,cos,sin,PI,abs,max,min,floor,round:near}=Math
const WHITE=0xf3f1ec,PALE=0xf7f6f1,STEEL=0xd9dcdb,WOOD=0x8a5f3f,DARK=0x2a2c2e,SLATE=0x3a454b,BOARD=0x1f2224,GREENROOF=0x647862,PINK=0xf2507f,CLOTH=0xf1ede2
// the tools of city/plots.js and city/villas.js for a street that runs straight from a to b along the beach road
function tools(a,b){
 let p=spot(a,-10),q=spot(b,-10),l=hypot(q[0]-p[0],q[1]-p[1]),U=[(q[0]-p[0])/l,(q[1]-p[1])/l],K=CITY.kit([p[0]-a*U[0]-10*U[1],p[1]-a*U[1]+10*U[0]],U),V=CITY.villas(K)
 const {at}=K,{P,face,box,bar,wall,walls,mould,railing,facing,paint}=V,SEA=facing(0,1),M=()=>{let m=CITY.mason;m.level(0);return m}
 // Lettering w wide and h high with its middle at d, o and y. It faces the sea, or is written the way [d, o] of u. back: the
 // colour of a board behind it. What a building says is kept until its end, because letters() puts it all on one sheet
 const said=[],say=(text,d,o,y,w,h,ink,{back,font='700 @ Arial',u=[1,0]}={})=>said.push({text,d,o,y,w,h,ink,back,font,u})
 // the same, letter by letter along a line, as on a wall that bows out
 const curved=(text,line,y,w,h,ink,{from=.1,to=.9,out=.06,...more}={})=>{let run=[0];line.slice(1).forEach((q,i)=>run.push(run[i]+K.span(line[i],q)));for(let [i,c] of [...text].entries()){let l=run.at(-1)*(from+(to-from)*(i+.5)/text.length),j=max(0,run.findIndex(r=>r>=l)-1),a=line[j],b=line[j+1],k=run[j+1]-run[j],u=[(b[0]-a[0])/k,(b[1]-a[1])/k],[d,o]=K.mix(a,b,(l-run[j])/k);say(c,d-u[1]*out,o+u[0]*out,y,w,h,ink,{...more,u})}}
 function letters(){
  let list=said.splice(0).sort((a,b)=>b.h-a.h);if(!list.length)return
  let k=min(120,900/max(...list.map(q=>q.w))),X=0,Y=0,tall=0;for(let q of list){let w=near(q.w*k)+4,h=near(q.h*k)+4;if(X+w>1024){X=0;Y+=tall;tall=0}Object.assign(q,{X,Y,W:w-4,H:h-4});X+=w;tall=max(tall,h)}
  let c=document.createElement('canvas');c.width=1024;c.height=Y+tall;let g=c.getContext('2d'),v=[],n=[],uv=[],I=[];g.textAlign='center';g.textBaseline='middle'
  for(let [i,{text,d,o,y,w,h,ink,back,font,u,X,Y,W,H}] of list.entries()){
   if(back){g.fillStyle=back;g.fillRect(X,Y,W,H)}g.fillStyle=ink;g.font=font.replace('@',near(H*(back?.7:.8))+'px');g.fillText(text,X+W/2,Y+H*.54,W*(back?.9:.99))
   let N=facing(-u[1],u[0]),e=[-w/2,w/2];for(let [a,b] of [[0,0],[1,0],[1,1],[0,1]]){v.push(...P(d+u[0]*e[a],o+u[1]*e[a],y+(b-.5)*h));n.push(...N);uv.push((X+a*W)/1024,1-(Y+(1-b)*H)/c.height)}I.push(...[0,1,2,0,2,3].map(j=>i*4+j))}
  let t=CITY.drawnOnce(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;let G=new T.BufferGeometry();for(let [name,l,m] of [['position',v,3],['normal',n,3],['uv',uv,2]])G.setAttribute(name,new T.Float32BufferAttribute(l,m));G.setIndex(I)
  let mesh=new T.Mesh(G,new T.MeshStandardMaterial({map:t,transparent:true,alphaTest:.25,roughness:.6}));mesh.userData.still=true;plaques.add(mesh)}
 // a wall that faces the sea from d0 to d1, and one across it: side 1 faces the way d grows, -1 the other way
 const front=(o,d0,d1,y0,y1,holes=[],more={})=>wall([d0,o],[d1,o],y0,y1,{holes,...more})
 const side=(d,o0,o1,y0,y1,way=1,holes=[],more={})=>way>0?wall([d,o1],[d,o0],y0,y1,{holes,...more}):wall([d,o0],[d,o1],y0,y1,{holes,...more})
 // glass that shows a restaurant with its tables and lamps. Trade 3 is food and drink, 4 groceries, 2 clothes
 const inside_=(o,d0,d1,y0,y1,{bay=2.4,share=.98,foot=.1,trade=3,seed=.3,col=DARK,door=99}={})=>face('shell',[P(d0,o,y0),P(d1,o,y0),P(d1,o,y1),P(d0,o,y1)],SEA,col,5,[[0,0,d1-d0,y1-y0],[d1-d0,0,d1-d0,y1-y0],[d1-d0,y1-y0,d1-d0,y1-y0],[0,y1-y0,d1-d0,y1-y0]],[bay,share,foot,y1-y0-.1],seed,[trade,door])
 // a steel rail with bars lying across and, if wood is given, a handrail of timber
 function rails(line,y,{h=1.05,col=0xe4e6e4,wood,bay=1.5,step=.155}={}){railing(line,y,{type:34,h,col,win:[bay,step,.012,0]});if(wood)line.slice(1).forEach((q,i)=>bar([...line[i],y+h],[...q,y+h],.075,wood))}
 // cloth stretched from [o0, y0] on the wall to [o1, y1] in front, in stripes when it has two colours, with a valance below
 function awning(d0,d1,[o0,y0],[o1,y1],cols,{hang=.24,stripe=.3}={}){
  cols=[cols].flat();let n=cols.length>1?2*near((d1-d0)/stripe/2)+1:1,w=(d1-d0)/n,N=facing(0,y0-y1,abs(o1-o0)),l=hypot(o1-o0,y1-y0)
  for(let i=0;i<n;i++){let a=d0+i*w,b=a+w,c=cols[i%cols.length];face('trim',[P(a,o1,y1),P(b,o1,y1),P(b,o0,y0),P(a,o0,y0)],N,c,8,[[0,5],[w,5],[w,5+l],[0,5+l]]);if(hang)face('trim',[P(a,o1,y1-hang),P(b,o1,y1-hang),P(b,o1,y1),P(a,o1,y1)],SEA,c,13)}
  face('trim',[P(d0,o1,y1-.03),P(d1,o1,y1-.03),P(d1,o0,y0-.03),P(d0,o0,y0-.03)],N.map(v=>-v),paint(cols[0]).multiplyScalar(.7),13)
  if(hang)face('trim',[P(d0,o1-.02,y1-hang),P(d1,o1-.02,y1-hang),P(d1,o1-.02,y1),P(d0,o1-.02,y1)],SEA.map(v=>-v),paint(cols[0]).multiplyScalar(.75),13)}
 // the pointed end of a roof: its wall over the eaves, a coping along both slopes, and an arch of plaster in it
 function gable(d0,d1,o,y,h,{col=WHITE,lip=.18,w=.24,arch=0,rear=0}={}){
  let m=(d0+d1)/2,l=d1-d0;face('shell',[P(d0,o,y),P(d1,o,y),P(m,o,y+h)],SEA,col,8,[[d0,5],[d1,5],[m,5+h]])
  if(rear)face('shell',[P(d0,rear,y),P(d1,rear,y),P(m,rear,y+h)],facing(0,-1),col,8,[[d0,5],[d1,5],[m,5+h]])
  for(let d of [d0-lip,d1+lip])bar([d,o,y-lip*h/l*2+.05],[m,o,y+h+.07],w,PALE)
  if(arch)for(let i=0,n=8;i<n;i++){let q=t=>[d0+l*(.12+.76*t),o+.03,y-.1+arch*4*t*(1-t)];bar(q(i/n),q((i+1)/n),.07,PALE)}}
 // two slopes from that end back to o0
 const slopes=(d0,d1,o0,o1,y,h,col=GREENROOF)=>{let m=(d0+d1)/2,l=hypot(m-d0,h);for(let [e,k] of [[d0,-1],[d1,1]])face('shell',[P(e,o1,y),P(m,o1,y+h),P(m,o0,y+h),P(e,o0,y)],facing(k*h,0,m-d0),col,12,[[0,0],[0,l],[o1-o0,l],[o1-o0,0]])}
 const post=(d,o,y0,y1,w=.14,col=WHITE)=>box(d,o,y0,y1-y0,w,w,col,{type:13,bottom:false})
 const slab=(d0,d1,o0,o1,y0,y1,col=WHITE,type=8,kind='shell')=>box((d0+d1)/2,(o0+o1)/2,y0,y1-y0,d1-d0,o1-o0,col,{type,kind})
 // timbers side by side over a terrace, across it or along it
 const laths=(d0,d1,o0,o1,y,n,{w=.1,h=.14,col=WHITE,along=false}={})=>{for(let i=0;i<n;i++){let k=(i+.5)/n;along?box((d0+d1)/2,o0+(o1-o0)*k,y,h,d1-d0,w,col,{type:13}):box(d0+(d1-d0)*k,(o0+o1)/2,y,h,w,o1-o0,col,{type:13})}}
 // a table laid for two or four, and what stands round it
 function seats(d,o,y,{cloth,top=0x9a7650,col=0x4a3a2e,n=2,turn=0,high=0}={}){
  let e=turn?[0,1]:[1,0],put=(a,b,h,t,w,l,c,type=13)=>box(d+a*e[0]-b*e[1],o+a*e[1]+b*e[0],y+h,t,turn?l:w,turn?w:l,c,{type,bottom:false})
  if(cloth)put(0,0,.12,.64+high,.86,.86,cloth,8);else{put(0,0,.71+high,.05,.8,.8,top);put(0,0,0,.71+high,.09,.09,0x3a3c3d)}
  for(let s of n>2?[[-1,0],[1,0],[0,-1],[0,1]]:[[-1,0],[1,0]]){let [a,b]=s,c=.74;put(a*c,b*c,.43+high,.05,.42,.42,col);put(a*(c+.19),b*(c+.19),.56+high,.32,a?.04:.42,a?.42:.04,col);for(let e of [-.18,.18])put(a*c+(a?0:e),b*c+(a?e:0),0,.43+high,a?.38:.035,a?.035:.38,paint(col).multiplyScalar(.7))}}
 const umbrella=(d,o,y,r=1.3,col=CLOTH,up=2.35)=>{let m=M(),[x,z]=at(d,o);m.turned('trim',x,z,[[.035,y],[.035,y+up+.3]],6,0xb8b2a4,13);m.turned('trim',x,z,[[r,y+up],[.05,y+up+.55]],4,col,8);m.turned('trim',x,z,[[.05,y+up+.5],[r,y+up-.03]],4,paint(col).multiplyScalar(.72).getHex(),13)}
 const pot=(d,o,y,s=1,col=0xa65a3c,palm)=>{let m=M(),[x,z]=at(d,o);m.turned('trim',x,z,[[.2*s,y],[.3*s,y+.45*s],[.27*s,y+.45*s]],8,col,8)
  if(palm)for(let i=0;i<9;i++){let t=i*2.4+d,r=(.35+.2*hash(i,d))*s,h=(1.25-.4*hash(d,i))*s,p=(k,v)=>[d+r*k*cos(t),o+r*k*sin(t),y+v];bar(p(0,.4*s),p(.5,h),.05*s,0x5f7f45);bar(p(.5,h),p(1.6,h-.02*s),.09*s,0x6f9150);bar(p(1.6,h-.02*s),p(2.3,h-.4*s),.05*s,0x7c9c58)}
  else for(let i=0;i<4;i++)leaf(d+.1*cos(i*1.7),o+.1*sin(i*1.7),y+(.55+.13*i)*s,.3*s)}
 // leaves at a height of their own: the graphics card lifts them with the ground of the place
 const leaf=(d,o,y,s,col=0x9cb868)=>{let [x,z]=at(d,o),k=hash(x*7,z*3+y);shape(shrub,(col.length?new T.Color(...col):new T.Color(col)).multiplyScalar(1.1+.5*k),x,y-townGnd(x,z),z,s*(.9+.3*k),s,s*(.9+.3*k),0,k*6)}
 const creeper=(d,o,y0,y1,w,col=0x93ae62)=>{for(let y=y0,i=0;y<y1;y+=w*.36,i++)leaf(d+(hash(i,d)-.5)*w*.6,o,y,w*(.4+.2*hash(d,i)),col)}
 return {...K,...V,U,SEA,M,say,curved,letters,front,side,inside_,rails,awning,gable,slopes,post,slab,laths,seats,umbrella,pot,leaf,creeper}}
const SERIF='700 @ Georgia,serif',SCRIPT="italic 700 @ 'Bradley Hand','Segoe Script','Comic Sans MS',cursive"

// ================================================================ Paranga, the parking garage, ice cream and the wide stairs, all under one timber deck
const D=3.95 // the floor of the deck
const PLANKS=[2.4,.14,.37,.012] // boards, for the pattern of paving
function paranga(){
 const A=tools(590,621.3),{P,at,face,box,bar,walls,mould,deck,railing,facing,outline,SEA,say,curved,letters,front,side,inside_,rails,awning,post,slab,laths,seats,pot,creeper}=A
 const F=.05,BRONZE=0x7d4b36,BLOCKS=0xd9d0bd,TUNNEL=0x55524e,CAVE=0x242425,RISE=0x7a5a42,glassy={is:'pane',nx:1,ny:1,frame:PALE,bar:.06,share:.02,deep:.06,sill:false}
 const flat=([a,b,c,e],y,col,type=8,win,up=1,kind='shell')=>face(kind,outline([a,b,c,e]).map(q=>P(...q,y)),[0,up,0],col,type,outline([a,b,c,e]).map(q=>[...q]),win)
 // steps from one height to another, going up away from the sea: treads that one can look between, on two white beams
 function treads(d0,d1,o0,o1,y0,y1,n){let l=(o0-o1)/n,h=(y1-y0)/n;for(let i=0;i<n;i++)box((d0+d1)/2,o0-l*(i+.5),y0+h*(i+1)-.06,.06,d1-d0,l+.03,RISE,{type:21});for(let d of [d0-.06,(d0+d1)/2,d1+.06])bar([d,o0+.1,y0-.12],[d,o1,y1-.14],.17,WHITE)}
 const slope=(d,o0,o1,y0,y1)=>{let l=abs(o1-o0);face('rail',[P(d,o0,y0),P(d,o1,y1),P(d,o1,y1+.98),P(d,o0,y0+.98)],facing(1,0),0xeceeec,34,[[0,0,l,.98],[l,0,l,.98],[l,.98,l,.98],[0,.98,l,.98]],[1.2,.15,.012,0]);bar([d,o0,y0+1],[d,o1,y1+1],.075,WOOD)}
 function draw(){
  // ---- the kiosk with the bicycles, under the terrace of the hotel
  front(-12.2,589.3,594.3,-1.2,1.82,[{s:[590.45,593.65],y:[-.72,1.4],is:'pane',nx:4,ny:1,frame:PALE,bar:.09,share:.1,deep:.3,sill:false}]);side(589.3,-17.3,-12.2,-1.2,1.82,-1);side(594.3,-17.3,-12.2,-1.2,1.82,1)
  for(let d of [589.72,594.05])box(d,-12.14,-1.2,3.02,.5,.2,WHITE,{bottom:false});flat([589.3,594.3,-17.3,-12.2],1.82,0xb7a78e,32,PLANKS);mould([[589.3,-17.3],[589.3,-12.2],[594.3,-12.2]],1.82,[[0,-.12],[.06,-.1],[.06,.02],[-.12,.02]],PALE)
  railing([[589.4,-12.3],[594.2,-12.3]],1.84,{type:14,h:.75,col:0xcfd8d6})
  // ---- Paranga: glass between red timber posts, four pale steps in the middle, a tiled edge with a scalloped border
  front(-10.5,596.8,605.05,-1.1,3.2,[{s:[597.34,599.16],y:[.86,2.96],...glassy},{s:[599.55,601.95],y:[F,2.96],is:'open',deep:.3},{s:[602.32,604.8],y:[.86,2.96],...glassy}],{col:PALE})
  inside_(-13.4,599,602.6,F,2.96,{bay:3.6,seed:.21,foot:.02});flat([599,602.6,-13.4,-10.6],F,0x8f6f52,32,PLANKS,1,'trim');flat([599,602.6,-13.4,-10.6],2.96,0x5b4030,13,NOWIN,-1,'trim');side(599,-13.4,-10.8,F,2.96,1,[],{col:0x6b4a36});side(602.6,-13.4,-10.8,F,2.96,-1,[],{col:0x6b4a36})
  box(600.95,-11.3,F,1.15,.75,.45,BLOCKS,{type:25});for(let i=0;i<4;i++)slab(599.35-.1*i,602.15+.1*i,-10.6,-10.4+.34*i+.02,-1.1,F-.15*i,BLOCKS,8,'trim')
  for(let d of [596.9,599.35,602.1,605.03])post(d,-10.4,-1.1,3.3,.21,BRONZE)
  mould([[596.6,-10.5],[605.3,-10.5]],3.18,[[0,0],[.5,0],[.5,.14]],PALE);mould([[596.6,-10.5],[605.3,-10.5]],3.18,[[.52,.14],[.55,.2],[0,.42]],0x9c4b37,{type:11})
  flat([596.6,605.2,-14.2,-10.45],3.56,0x77675a,32,[.3,3.7,0,.03]);say('PARANGA',600.55,-10.7,4.02,2.9,.58,'#ffffff');for(let d of [599.3,600.1,601,601.8])post(d,-10.72,3.5,3.86,.04,0x9a9a96)
  // its side on the driveway: windows over pale stone, then the bare concrete of the garage
  side(605.05,-14.9,-10.5,-1.1,3.56,1,[{s:[-14.7,-12.85],y:[1.02,2.9],...glassy},{s:[-12.6,-10.85],y:[1.02,2.9],...glassy}],{col:PALE});face('trim',[P(605.1,-10.45,-1),P(605.1,-14.9,-1),P(605.1,-14.9,.98),P(605.1,-10.45,.98)],facing(1,0),BLOCKS,25,[[0,0],[4.45,0],[4.45,2],[0,2]]);box(605.08,-12.7,.98,.07,.2,4.5,PALE,{type:13})
  side(596.8,-23.4,-10.5,-1.1,D-.05,-1);for(let d of [597.9,603.7])seats(d,-9.2,-.56,{top:0x8d877a,col:0x8d877a})
  // ---- into the garage: a pier in the middle, kerbs along both walls, a beam with red and white stripes, and then the dark
  side(605.05,-27.4,-14.9,-1.1,D-.05,1,[],{col:TUNNEL});side(613.45,-27.4,-15.8,-1.1,D-.05,-1,[],{col:TUNNEL});front(-27.4,605.05,613.45,-1.1,2.7,[],{col:CAVE});flat([605.05,613.45,-27.4,-15.8],2.62,CAVE,13,NOWIN,-1)
  for(let i=0;i<4;i++)box(609.2+(i%2?2:-2),-18.4-i*2.4,2.5,.1,1.4,.16,0xf4f1e2,{type:13})
  box(610.3,-16.1,-1,3.7,.38,.38,WHITE,{bottom:false});box(610.3,-16.1,-.6,.42,.95,.95,0xc9c2b2);for(let i=0;i<10;i++)box(605.35+i*.5,-16.9,2.2,.1,.5,.1,i%2?0xf0eee8:0xc2463a,{type:13})
  for(let d of [605.3,613.2])box(d,-19.5,-1,.95,.3,15.6,0xb9b3a5,{bottom:false});box(612,-20.6,.6,.09,2.4,.09,0xf0efe9,{type:13});post(613,-20.6,-.4,.85,.24,0xd8a93a)
  // the boards over it, and the grey band that bulges out with the name of the centre
  front(-15.7,605.05,615.6,2.6,D+.02);box(607.75,-15.62,2.6,.66,4,.16,BOARD,{type:13});say('PARKING',607.8,-15.52,2.93,2.2,.5,'#ffffff');for(let d of [606.15,609.25])say('P',d,-15.51,2.93,.42,.46,'#ffffff',{back:'#2f5fb8'})
  box(610.35,-15.6,2.18,1.1,1.2,.18,0xd8d3c8,{type:13});say('The Marly',610.35,-15.49,2.8,1.05,.42,'#5a5650',{font:SCRIPT});box(612.5,-15.62,2.6,.66,3.05,.16,BOARD,{type:13});say('EXIT',612.45,-15.52,2.93,1.2,.5,'#ffffff')
  for(let d of [611.35,613.6]){face('trim',Array.from({length:14},(_,i)=>P(d+.19*cos(i*PI/7),-15.5,2.93+.19*sin(i*PI/7))),SEA,0xc9382f,13);box(d,-15.49,2.9,.06,.26,.02,PALE,{type:13})}
  {let line=A.bow([606.95,-15.7],[614.1,-15.7],1.15,10),GREY=0x8f9496,name='Promenade';walls(line,3.46,4.36,{},{col:GREY,type:13});for(let y of [3.48,4.38])deck(line,[[614.1,-15.7],[606.95,-15.7]],y,{t:.02,col:GREY,floor:GREY})
   curved(name,line,3.89,1.02,1.3,'#4d5254',{from:.07,to:.93,out:.03});curved(name,line,3.92,1.02,1.3,'#eef0ee',{from:.07,to:.93,out:.09})}
  // ---- ice cream: a plinth of pale stone, a striped awning, and a cone as tall as a child
  slab(613.5,615.45,-15.9,-10.4,-1.1,.62,BLOCKS,25);inside_(-15.65,613.6,617,.62,2.7,{bay:3.4,seed:.77,foot:.05,col:0x2c4a3a});box(615.35,-15.45,3.32,.82,2.35,.12,SLATE,{type:13});say('Ice cream',615.35,-15.37,3.74,2,.66,'#f4f2ea',{font:SCRIPT})
  awning(614.4,617.2,[-15.6,3.2],[-14.3,2.72],[0x26282a,0xf4f2ec],{hang:.18,stripe:.2});for(let y=.7;y<2.6;y+=.4)creeper(614.2,-15.4,y,y+.3,.6,0x8fb055)
  {let m=A.M(),[x,z]=at(613.95,-10.95);m.turned('trim',x,z,[[.16,.62],[.2,.7],[.17,.74],[.33,1.7],[.36,1.78],[.3,1.8]],12,0xe3b04a,13);m.turned('trim',x,z,[[.36,1.8],[.4,1.95],[.3,2.12],[.24,2.18],[.27,2.26],[.1,2.44],[.03,2.6]],12,0xf6f3ea,13)}
  for(let o of [-12.7,-14.3])seats(614.5,o,.62,{top:0x33383a,col:0x2f3436,turn:1})
  // ---- the wide stairs to the deck: timber treads on white steel, a landing half way and a rail in the middle
  treads(615.7,619.9,-8.6,-12.2,-.14,2.05,13);treads(615.7,619.9,-13.1,-15.75,2.05,D,11);slab(615.6,620,-13.15,-12.17,1.99,2.05,RISE,21,'trim')
  for(let d of [615.62,617.8,619.98]){slope(d,-8.6,-12.2,0,2.1);slope(d,-12.2,-13.1,2.1,2.1);slope(d,-13.1,-15.75,2.1,D)}
  side(620.2,-15.8,-9.8,-1,D,-1,[],{col:0xd9d5cc})
  // ---- the deck: boards, white rails with a handrail of timber, and stretched white roofs on white posts
  let edge=[[596.8,-14.2],[605.1,-14.2],[605.1,-15.8],[615.6,-15.8]];deck([...edge,[621.1,-15.8]],[[621.1,-23.4],[596.8,-23.4]],D,{t:.34,floor:0x8f765c,tiles:PLANKS})
  rails(edge,D,{wood:WOOD});rails([[620,-15.8],[621.1,-15.8]],D,{wood:WOOD});rails([[596.86,-23.3],[596.86,-14.2]],D,{wood:WOOD})
  for(let [d,o] of [[597.05,-14.3],[601,-14.3],[604.95,-14.3],[597.05,-18.8],[606,-15.95],[610.3,-15.95],[615.5,-15.95],[620.7,-15.95],[606,-19.6],[610.3,-19.6],[615.5,-19.6],[620.7,-19.6]])post(d,o,D,o>-15?6.6:7.1,.15)
  for(let [d0,d1,o1,y0,y1] of [[596.9,605.1,-14.25,6.62,7.1],[605.2,621.1,-15.9,7.1,7.35]]){
   for(let [y,up,c] of [[0,1,CLOTH],[-.05,-1,0xd9cdb8]])face('shell',[P(d0,o1,y0+y),P(d1,o1,y0+y),P(d1,-23.4,y1+y),P(d0,-23.4,y1+y)],facing(0,up*(y1-y0),up*9),c,8);box((d0+d1)/2,o1,y0-.1,.24,d1-d0,.16,PALE,{type:13});box((d0+d1)/2,-19.2,(y0+y1)/2-.2,.16,d1-d0,.12,PALE,{type:13})
   for(let d=d0+.1;d<=d1;d+=(d1-d0-.2)/near((d1-d0)/2.6))bar([d,o1,y0-.06],[d,-23.4,y1-.06],.12,PALE)}
  for(let [d0,d1,o,y] of [[597.1,604.9,-14.42,6.32],[606.1,610.2,-16.08,6.8],[610.4,615.4,-16.08,6.62]])box((d0+d1)/2,o,y,.3,d1-d0,.2,0xd9c7aa,{type:13}) // blinds, rolled up
  box(616.7,-16.02,7.62,.56,2.5,.1,SLATE,{type:13});say('la Belle',616.7,-15.95,7.9,1.7,.54,'#f0eee6',{font:SCRIPT});box(619.45,-16.02,7.62,.56,2.55,.1,BOARD,{type:13});say('MALL SHOPS ▸',619.45,-15.95,7.9,2.3,.44,'#ffffff')
  awning(615.5,621,[-17.6,7.62],[-15.98,7.2],[0x26282a,0xf4f2ec],{hang:.2,stripe:.14})
  // behind it the restaurants of the centre, with white stone between their windows
  inside_(-23.3,596.9,621.1,D,7,{bay:2.9,share:.92,seed:.63,foot:.05,col:0x4a3a2c});for(let d of [600.6,605.2,609.4,613,616.4,620.5])slab(d-.42,d+.42,-23.6,-23.1,D,7.1,0xe9e5da,25)
  for(let [i,d] of [598.6,602.8,607.6,611.6,614].entries())for(let o of [-16.9,-19.9])if(d>605.5||o>-19)seats(d+(o<-19?1.1:0),o+(d<605?1.4:0),D,{cloth:i%2?0xf2f0e9:0,col:0x6b5138,n:4})
  for(let [d,o] of [[607.4,-17.6],[613.3,-18.4],[616.6,-21.4],[619.4,-20.6]])A.M().turned('trim',...at(d,o),[[.05,D],[.05,D+.6],[.17,D+.9],[.11,D+2.1],[.02,D+2.4]],6,0x27459a,13)
  for(let d of [597.5,606.6,611.8,614.9])pot(d,-16.5+(d<600?1.7:0),D,1.1)
  letters()}
 const solid=[[[589.3,-12.2],[594.3,-12.2]],[[589.3,-12.2],[589.3,-17.3]],[[594.3,-12.2],[594.3,-17.3]],[[596.8,-10.4],[605.1,-10.4]],[[596.8,-10.4],[596.8,-23.4]],[[605.1,-10.4],[605.1,-27.4]],[[605.1,-27.4],[613.4,-27.4]],[[613.4,-27.4],[613.4,-10.4]],[[613.4,-10.4],[615.6,-10.4]],[[615.6,-10.4],[615.6,-8.7]],[[615.6,-8.7],[620,-8.7]],[[620,-8.7],[620,-16]],[[610.3,-16.4],[610.3,-15.8]],[[597.3,-9.2],[598.5,-9.2]],[[603.1,-9.2],[604.3,-9.2]]]
 return [A.row([[605.1,-10.4],[596.8,-10.4],[596.8,-23.4],[621.1,-23.4],[621.1,-15.8],[605.1,-15.8]],2,CLOTH,draw,solid)]}

// ================================================================ The Marly, white floors that step back from the deck
function marly(){
 const A=tools(597,653.5),{P,at,face,box,bar,walls,closed,mould,parapet,railing,roof,deck,facing,outline,SEA,say,front,side,rails,post,slab,umbrella,lounger,leaf}=A
 const T9=12.95,TOP=17.35,SHUTTER=0x24382c,TILE=0x6f4a3a,FINS=[604.8,609,613.7,618.9,623.5,628],glass={is:'pane',ny:1,frame:0xe8ebe9,bar:.05,share:.45,deep:.12,sill:false}
 const flat=([a,b,c,e],y,col,type=8,win,up=1,kind='shell')=>face(kind,outline([a,b,c,e]).map(q=>P(...q,y)),[0,up,0],col,type,outline([a,b,c,e]).map(q=>[...q]),win)
 function draw(){
  // the wall over the restaurants, with green shutters, and the band of white slats round the terrace, on posts that stand on the deck
  front(-23.4,597,633,7,11.6,[[606.1,607.4],[609.9,611.05],[613.55,614.95],[617.7,618.75]].map(s=>({s,y:[9,10.72],is:'boards',col:SHUTTER,deep:.08})));side(597,-53,-23.4,-.5,T9,-1);front(-22.9,599,632.6,11.55,T9+.1,[],{type:6,col:0xeceeec})
  deck([[599,-22.9],[632.6,-22.9]],[[632.6,-29.2],[599,-29.2]],T9,{t:.02,floor:0xc6bfb2,tiles:[.9,.9,0,.012]});flat([599,632.6,-23.4,-22.9],11.55,0x9a978f,13,NOWIN,-1);for(let d=599.4;d<632.4;d+=.62)box(d,-23.15,11.36,.2,.09,.5,0x8b887f,{type:13})
  rails([[598.95,-29],[598.95,-22.85],[632.6,-22.85]],T9+.12,{h:.85,step:.3,bay:2.1});for(let d of [601.6,605.6,610.1,614.7,619.2,624])box(d,-22.75,7.2,6.7,.17,.17,WHITE,{type:13,bottom:false})
  // the rooms on the terrace: sliding doors, walls of green between them, and white cloth let down over the doors
  front(-29,597,633,T9,TOP+.7,[[599.4,604.4],...FINS.slice(1).map((d,i)=>[FINS[i]+.45,d-.35]),[628.5,632.4]].map(s=>({s,y:[T9+.05,16],nx:near((s[1]-s[0])/1.05),...glass})),{lines:[TOP+.1]})
  for(let d of FINS){let q=[[-23.6,T9],[-23.6,T9+.9],[-28.95,16.6],[-28.95,T9]];for(let k of [1,-1])face('shell',q.map(([o,y])=>P(d+k*.09,o,y)),facing(k,0),0x4c6a3e,18);for(let i=0;i<4;i++)leaf(d,-24.6-i*1.2,T9+.7+i*.75,.8,0x6f8a4e)}
  for(let i=0;i<=FINS.length;i++){let a=i?FINS[i-1]+.15:599.2,b=FINS[i]?FINS[i]-.15:632.8;A.awning(a,b,[-28.95,17.35],[-26.4,16.2],0xf6f4ee,{hang:.12})
   for(let k of [0,1])lounger(a+1.4+k*1.5,-25.2,T9,PI/2)}
  for(let d of [609,618.9,628,633])bar([d,-29,TOP+1.6],[d,-26.4,16.25],.09,STEEL)
  // the roof over it: a deck of dark timber behind a rail, with the name in front, and the terrace with the pool beside it
  flat([600,633,-36.8,-29.1],TOP,TILE,32,PLANKS);railing([[600,-36.8],[600,-29.12],[633,-29.12]],TOP+.7,{type:34,h:.9,col:0xe4e6e4,win:[2.1,.3,.012,0]});parapet([[633,-29.05],[633,-36.8]],TOP-4,TOP+.7,{})
  slab(610,624.6,-34.4,-32.5,TOP,TOP+.7,0xe4dcc8);slab(601,604.6,-35.8,-31.5,TOP,TOP+.5,0xdcd4c0);slab(615.45,618.9,-29.1,-28.85,TOP+.1,TOP+1.85,PALE);say('The Marly',617.2,-28.83,TOP+.98,3.1,1.3,'#2c2c2c',{font:SCRIPT})
  side(653.5,-53,-29.5,2,TOP-4,1);front(-29.5,633,653.5,7.5,TOP-3.2);flat([633,653.5,-37,-29.5],TOP-4,0xcfc7b8,32,[.9,.9,0,.012]);A.water([[645.2,-36.4],[640.8,-36.4],[640.8,-33.4],[645.2,-33.4]].reverse(),TOP-3.94);railing([[653.4,-29.6],[653.4,-37]].reverse(),TOP-4,{type:14,h:1});parapet([[633,-29.55],[653.5,-29.55]],TOP-4,TOP-3.2,{})
  for(let [d,o] of [[635.2,-32.8],[640.6,-31.4],[643.8,-31.3],[647,-31],[651.4,-34.6]])umbrella(d,o,TOP-4,1.5,0xf4f2ec);for(let d of [639,641.8,645.2,648.6])lounger(d,-31.8,TOP-4,-PI/2)
  // behind both, two floors of rooms under a long green roof with a row of pointed dormers
  let win=(s0,s1,y)=>Array.from({length:floor((s1-s0)/4.6)},(_,i)=>({s:[s0+1+i*4.6,s0+3.4+i*4.6],y:[y+.1,y+2.3],nx:2,...glass}))
  front(-37,602.6,654,TOP-4,TOP+.2,win(633.4,654,TOP-4));walls([[654,-37],[654,-50],[634,-50],[634,-54],[616,-54],[616,-50],[602.6,-50],[602.6,-37]],1.5,TOP+.2,{1:[4.6,8,11.4,14.8].flatMap(y=>win(634.4,653,y)),3:[4.6,8,11.4,14.8].flatMap(y=>win(616.4,633,y)),5:[4.6,8,11.4,14.8].flatMap(y=>win(603,615,y)),0:[[-48,-45],[-43,-40]].flatMap(s=>[8,11.4,14.8].map(y=>({s,y:[y,y+1.4],nx:3,...glass})))})
  walls([[602.6,-50],[597,-50],[597,-53]].reverse(),0,T9,{});flat([597,602.6,-50,-29.2],T9,0xc6bfb2,8);flat([597,599,-29.2,-23.4],T9,0xc6bfb2,8)
  let dormers=Array.from({length:11},(_,i)=>({r:[603.6+i*4.7,607.4+i*4.7,-41,-37],open:['o+'],over:.2}));roof([{r:[602.6,654,-50,-37]},{r:[616,634,-54,-44]},...dormers],{y:TOP+.2,pitch:.42,over:.3,col:GREENROOF,type:12,cap:0x7f9480,ridge:.08});A.letters()}
 let ring=[[633,-29],[597,-29],[597,-53],[654,-53],[654,-29.5]];return [A.row(ring,5,WHITE,draw)]}

// ================================================================ zenzero under Bilboa, and the reed roof on top
function bilboa(){
 const A=tools(621.1,644.2),{P,at,face,box,bar,walls,mould,parapet,deck,facing,outline,SEA,say,front,side,inside_,rails,awning,post,slab,laths,seats,umbrella,pot,leaf,creeper,level}=A
 const F=.36,U=4.77,S=8.6,TAUPE=0xa3917f,STONE=0xa89c8a,CEIL=0x9c6238,REED=0x9c9478
 const flat=([a,b,c,e],y,col,type=8,win,up=1,kind='shell')=>face(kind,outline([a,b,c,e]).map(q=>P(...q,y)),[0,up,0],col,type,outline([a,b,c,e]).map(q=>[...q]),win)
 function draw(){
  // ---- the street: windows in broad taupe frames between columns of stone that ivy climbs up
  front(-9.8,621.1,638,-1.2,4.3,[[621.95,624.6],[624.85,627.45],[631.6,634],[634.25,636.95]].map(s=>({s,y:[.45,3.35],is:'open',deep:.3})).concat([{s:[628.5,630.55],y:[F,3.35],is:'open',deep:.3}]),{col:TAUPE});inside_(-10.1,621.9,627.5,.45,3.35,{bay:2.8,seed:.31,foot:.02,col:0x6b5d50});inside_(-10.1,631.5,637,.45,3.35,{bay:2.8,seed:.31,foot:.02,col:0x6b5d50});inside_(-13,628.2,631,F,3.35,{bay:2.8,seed:.83,foot:.02})
  flat([628.2,631,-13,-9.8],F,0x7b6450,32,PLANKS,1,'trim');flat([628.2,631,-13,-9.8],3.35,0x3f342c,13,NOWIN,-1,'trim');for(let [d,w] of [[628.45,1],[630.6,-1]])side(d,-13,-10.05,F,3.35,w,[],{col:0x6b5d50});slab(628.4,630.7,-9.85,-9.4,-.6,F,0x8d8478,8,'trim')
  for(let [a,b] of [[621.15,621.9],[627.6,628.45],[630.6,631.5],[637,638]]){slab(a,b,-9.85,-9.45,-1.2,4.1,STONE,25);creeper((a+b)/2,-9.4,.3,3.9,.62)}
  front(-9.8,638,644.2,-1.2,4.3,[{s:[639.3,642.3],y:[.6,3],is:'pane',nx:3,ny:1,frame:0x8f938f,bar:.05,share:.1,deep:.12,sill:false}],{col:0xc4c3bd});box(640.7,-9.7,3.4,.52,4.9,.12,BOARD,{type:13});say('Promenade Mall',640.7,-9.62,3.66,4.2,.5,'#ffffff')
  // the border of white laths over the pavement tables, and a low fence of timber round them
  box(632.6,-8.3,4,.16,23,.12,PALE,{type:13});box(632.6,-9.7,4.02,.14,23,.12,PALE,{type:13});laths(621.1,644.1,-9.8,-7.55,4.14,62,{w:.09,h:.09,col:0xeee6d6});for(let [a,b] of [[621.2,627.6],[630.2,637]])awning(a,b,[-8.3,4.02],[-7.3,3.72],0xf3efe4,{hang:.12})
  for(let [a,b] of [[620.9,628.2],[630.8,639.2]]){for(let y of [.55,1.06])bar([a,-7.45,level(a,-7.45)+y],[b,-7.45,level(b,-7.45)+y],.09,0x9a6a44);for(let d=a;d<=b+.01;d+=(b-a)/5)post(d,-7.45,-.6,level(d,-7.45)+1.1,.1,0x8a5c3a)}
  for(let [i,d] of [622.4,624.6,626.8,632.4,634.6,636.8,639.4].entries())seats(d,-8.45,level(d,-8.45),{col:i<3?0x5b4636:0xe9e6de,top:0x8a5f3f})
  {let y=level(620.7,-8);box(620.55,-8.4,y-.3,.85,.95,1.9,0xb25f3c,{bottom:false});for(let i=0;i<5;i++)leaf(620.55+(i%2-.5)*.3,-9.1+i*.35,y+.85,.85,0x7fa050)}
  for(let d of [628,638.6,640.6])pot(d,-7.7,level(d,-7.7),1)
  // its side on the wide stairs
  side(621.1,-29.6,-9.8,-1.2,U,-1,[{s:[-15.4,-10.8],y:[1,3.4],is:'pane',nx:3,ny:1,frame:TAUPE,bar:.08,share:0,deep:.15}]);say('-zenzero-',621.05,-12.4,4.55,2.8,.7,'#2f2c28',{font:SCRIPT,u:[0,1]})
  // ---- the first floor: a terrace under glass and laths, a white pier, and a loggia with a ceiling of timber
  deck([[621.1,-9.72],[637.5,-9.72],[637.7,-8.75],[644.45,-8.75]],[[644.45,-14.3],[621.1,-14.3]],U,{t:.52,floor:0xa58d70,tiles:PLANKS});say('-zenzero-',631.2,-9.66,4.84,3.1,.72,'#2b2724',{font:SCRIPT})
  rails([[621.15,-14.2],[621.15,-9.8],[631,-9.8]],U,{wood:WOOD});rails([[632.2,-9.8],[637.55,-9.8],[637.75,-8.82],[644.4,-8.82],[644.4,-9.8]],U)
  front(-14.2,621.1,631,U,8.1,[],{col:0xe9e4d8});inside_(-14.1,621.5,630.7,U,7.4,{bay:3,seed:.47,foot:.03,col:0xe6e2d8});inside_(-14.1,632.3,643.4,U,7.4,{bay:2.8,seed:.57,foot:.03,col:0x6b4a34});flat([632.2,643.5,-14.1,-9.8],7.62,CEIL,32,PLANKS,-1);for(let d of [634.6,637.4,640.4])box(d,-12,7.46,.16,.14,4.2,0x7d4d2c,{type:13})
  for(let d of [621.25,627.6])post(d,-9.9,U,8.2,.27);box(626.1,-9.9,8.15,.2,10,.3,PALE,{type:13});box(621.25,-12,8.15,.2,.3,4.6,PALE,{type:13});laths(621.4,630.9,-14.1,-9.9,8.3,26,{w:.07,h:.07,col:0xf3f1ea});flat([621.2,630.9,-14.2,-9.8],8.42,0xcdd3cf,14,NOWIN,1,'rail');for(let o of [-11,-12.4])box(626.1,o,8.18,.12,9.6,.09,PALE,{type:13})
  slab(630.9,632.3,-14.2,-9.78,U-.5,S+.38,WHITE);post(637.45,-9.85,U,7.7,.34);slab(643.6,644.17,-14.2,-9.78,-1,S+.38,WHITE);front(-9.75,630.9,644.2,7.62,S+.4);box(637.9,-9.6,7.6,.2,11.2,.34,PALE,{type:13})
  for(let [i,d] of [622.7,625.4,628.3,634.2,636,639.4,641.8].entries())seats(d,i<5?-11.2:-10.2,U,{col:0x6b4a34,top:0x9a7650,n:4});for(let d of [621.8,627.9,629.9])pot(d,-10.2,U,1)
  box(637.75,-9.62,8.02,.7,3.1,.12,0x9a7048,{type:21});say('BILBOA',637.75,-9.54,8.38,2.4,.62,'#1f1a16')
  // ---- the roof: a rail, trees of grey timber that carry a roof of reed, slats at both ends
  flat([621.1,644.2,-29.6,-14.2],S,0xb3aca0,8);flat([628,644.2,-14.2,-9.8],S+.02,0x9a8468,32,PLANKS);parapet([[630.9,-9.75],[644.2,-9.75]],S,S+.4,{});rails([[628,-14.1],[628,-9.9],[644.1,-9.9],[644.1,-14]],S+.4,{h:.85})
  for(let d of [628.5,633.5,637.5,641.6,643.6])for(let o of d<642?[-10.7,-16,-22]:[-10.7]){bar([d,o,S],[d+.1,o,10.7],.24,0x8f8a7e);for(let [a,b] of [[-.8,.1],[.75,.2],[.15,.7],[-.2,-.7]])bar([d+.08,o,10.1+.3*abs(a)],[d+a,o+b,11.6],.11,0x958f82)}
  {let Y=(d,o)=>11.72+(o+10)*.012,q=[[641,-10],[627.2,-10],[627.2,-29],[641,-29]];for(let up of [1,-1])face('shell',q.map(([d,o])=>P(d,o,Y(d,o)+(up>0?.16:0))),[0,up,0],up>0?REED:0x7a7058,21,q.map(([d,o])=>[o*1.7,d]));mould(q.slice(0,2).reverse(),11.7,[[0,0],[0,.18]],0x6f6650,{type:13,kind:'shell'});for(let o=-10.6;o>-29;o-=2)box(634.1,o,11.6,.1,13.8,.1,0x6b6456,{type:13})
   for(let i=0;i<19;i++)box(642.6,-10.6-i*.95,11.62,.12,3.5,.4,0xf1efe9,{type:13});for(let d of [641,644.2])box(d,-19.4,11.5,.14,.12,18.6,0x8f8a7e,{type:13})}
  for(let i=0;i<14;i++)box(628.2,-11.2-i*.36,S+.1,2.95,.05,.26,i%3?0xa5673a:0xb87a48,{type:13});for(let i=0;i<7;i++)box(644.25,-10.2-i*.34,S+.4,1.5,.05,.24,0xa5673a,{type:13})
  say('chinchilla',636.4,-10.05,12.36,3.2,.95,'#4a443a',{font:SCRIPT});for(let d of [635.2,636.4,637.6])post(d,-10.1,11.85,12.2,.05,0x8f8a7e);inside_(-24,629,640.8,S,11.4,{bay:3.9,seed:.13,foot:.6,col:0x5b4636});for(let [i,d] of [630.6,633,635.6,639,642].entries())for(let o of [-12.6,-16.4])seats(d+(o<-13?.6:0),o,S,{col:i%2?0x8a6a4c:0xe9e6de,n:4})
  // the rest of the building behind it, and the sail in the corner
  front(-20,621.1,628,U,S);walls([[644.2,-14],[644.2,-29.6],[621.1,-29.6]],1,S,{});for(let up of [1,-1])face('shell',[P(621.3,-17,8.5),P(627.4,-16.8,8.7),P(627.6,-22.8,9.3)],[0,up,0],0xd9c3a8,8);umbrella(642.6,-7.9,level(642.6,-7.9),1.35);A.letters()}
 const fence=[[[620.9,-7.45],[628.2,-7.45]],[[630.8,-7.45],[639.2,-7.45]],[[621.1,-9.8],[644.2,-9.8]],[[621.1,-9.8],[621.1,-29.6]],[[644.2,-9.8],[644.2,-29.6]],[[621.1,-29.6],[644.2,-29.6]]]
 return [A.row([[644.2,-9.8],[621.1,-9.8],[621.1,-29.6],[644.2,-29.6]],3,WHITE,draw,fence)]}

// ================================================================ Harbour House with its blue awnings, the two gables with the guitar, and the glass porch of the hotel
function harbourHouse(){
 const A=tools(644,669.3),{P,at,face,box,bar,walls,mould,parapet,railing,deck,facing,outline,SEA,say,front,side,inside_,rails,awning,gable,slopes,post,slab,seats,umbrella,pot,leaf,level}=A
 const flat=([a,b,c,e],y,col,type=8,win,up=1,kind='shell')=>face(kind,outline([a,b,c,e]).map(q=>P(...q,y)),[0,up,0],col,type,outline([a,b,c,e]).map(q=>[...q]),win)
 const pane={is:'pane',ny:1,frame:DARK,bar:.035,share:.1,deep:.12,sill:false}
 function house(){
  const F=1.1,TOP=8.2
  // open to the street below, on a floor of pale timber behind glass
  front(-9.4,643.9,653.4,4.3,TOP,[{s:[644.55,648.5],y:[5.55,7.45],nx:3,...pane},{s:[648.75,652.75],y:[5.55,7.45],nx:3,...pane}]);slab(643.9,644.4,-13,-9.35,-.5,4.4);slab(652.95,653.45,-13,-9.35,-.5,4.4);inside_(-13,644.2,653.2,F,4.3,{bay:4.4,seed:.37,foot:.03});flat([644.2,653.2,-13,-9.4],4.28,0x4c4138,13,NOWIN,-1)
  flat([643.9,653.4,-13,-7.4],F,0xb79a78,32,PLANKS);front(-7.4,643.9,653.4,-.4,F,[],{type:21,col:0xb89a78});side(643.9,-9.4,-7.4,-.4,F,-1,[],{type:21,col:0xb89a78});side(653.4,-9.4,-7.4,-.4,F,1,[],{type:21,col:0xb89a78});railing([[643.95,-9.3],[643.95,-7.45],[653.35,-7.45],[653.35,-9.3]],F,{type:14,h:.85,col:0xcfd8d6})
  for(let d of [645.2,647.1,649.1,651.1,652.4])seats(d,-8.35,F,{cloth:d<652?0xf4f2ec:0xf4f2ec,col:0x7a5f45});for(let [d,o] of [[646.2,-10.6],[648.6,-11.2],[651,-10.6]])seats(d,o,F,{cloth:0xf4f2ec,col:0x7a5f45,n:4})
  for(let d of [644.75,646.2,648.3])pot(d,-9.1,F,1.35,0xd8d6cf,true)
  // three blue awnings, the name on a ledge, plants behind a steel rail, and the windows
  for(let i=0;i<3;i++){let a=643.95+i*3.12;awning(a+.05,a+3.05,[-9.35,4.45],[-6.95,3.42],0x274c93,{hang:.32});say('HARBOUR HOUSE',a+1.55,-6.93,3.27,1.9,.26,'#ffffff',{font:SERIF})}
  say('HARBOUR HOUSE',648.23,-9.33,4.9,6.9,.9,'#8d8674',{font:SERIF});say('HARBOUR HOUSE',648.2,-9.26,4.93,6.9,.9,'#efe8d6',{font:SERIF})
  slab(644.3,653.1,-9.4,-8.95,5.36,5.56);for(let d=644.6;d<653;d+=.42)leaf(d,-9.12,5.66,.34,0x9fc060);rails([[644.35,-9.02],[653.05,-9.02]],5.56,{h:1.02,step:.2,bay:1.1});box(648.65,-9.3,7.62,.2,9.1,.3,PALE,{type:13});mould([[643.9,-9.4],[653.45,-9.4]],TOP,[[0,-.05],[.1,-.05],[.1,.1],[-.3,.1]],PALE)
  // a green roof with a strip of glass along its ridge
  slopes(644.2,653.2,-28.5,-10.4,TOP,.75);front(-10.4,644.2,653.2,TOP-.1,TOP+.02);face('shell',[P(644.2,-10.4,TOP),P(653.2,-10.4,TOP),P(648.7,-10.4,TOP+.75)],SEA,WHITE);flat([643.9,653.4,-10.4,-9.4],TOP+.03,0x8a8f86);box(648.7,-19.5,TOP+.66,.16,1.5,8.5,0x33454d,{kind:'shell',type:13})
  walls([[653.4,-29.3],[643.9,-29.3]],1.5,TOP+.2);A.letters()}
 function gables(){
  const E=8.95,H=1.3,F=1.5,BAND=0x37434a,IRON=0x5a656a
  // the upper floor: two gables with an open room each, a white balcony with a grey counter, and a flat awning of steel
  front(-8.75,653.45,667,4.2,E,[{s:[654.6,659],y:[5.4,7.42],is:'open',deep:.2},{s:[654.6,659],y:[7.52,7.9],nx:4,...pane},{s:[660.8,664.95],y:[5.4,7.42],is:'open',deep:.2},{s:[660.8,664.95],y:[7.52,7.9],nx:4,...pane}])
  for(let [i,[a,b]] of [[653.45,660.2],[660.2,667]].entries()){
   let m=(a+b)/2,[l,r]=i?[660.8,664.95]:[654.6,659],y=5.4;gable(a,b,-8.75,E,H,{arch:.75});slopes(a,b,-16,-8.75,E,H);inside_(-12.6,l-.6,r+.6,y,7.9,{bay:5,seed:.19+i*.3,foot:.02});flat([l-.6,r+.6,-12.6,-8.95],y,0x6d5a48,32,PLANKS);flat([l-.6,r+.6,-12.6,-8.95],7.92,0x8a6d50,32,PLANKS,-1);for(let [d,w] of [[l-.6,1],[r+.6,-1]])side(d,-12.6,-8.95,y,7.92,w,[],{col:0xd9d4c8})
   let e=[[l-1,-8.7],[l-.35,-7.95],[r-.5,-7.95],[r+.3,-8.7]];deck(e,[[r+.3,-8.8],[l-1,-8.8]],y,{t:1,floor:0x6d5a48,tiles:PLANKS});walls(e,y-1,y+.12);mould(e,y+.12,[[0,0],[.03,.03],[-.12,.03]],PALE);mould(e,y+.52,[[0,-.05],[.06,-.05],[.06,.04],[-.34,.04],[-.34,-.05],[0,-.05]],IRON,{type:13});for(let i=0;i<5;i++)post(l-.25+(r-l-.35)*i/4,-8.05,y-.5,y+.48,.05,IRON)
   for(let d of [l+.7,l+2.1,r-.7])seats(d,-9.6,y,{col:0x2c2c2c,top:0x5a4636})
   // the awning hangs on struts
   let [p,q]=[l-.75,r+.25];box((p+q)/2,-7.2,7.52,.45,q-p,.09,IRON,{type:13});for(let n=0;n<9;n++)box(p+(q-p)*(n+.5)/9,-7.95,7.55,.1,.07,1.5,0xaeb4b4,{type:13});flat([p,q,-8.75,-7.2],7.98,0x7d868a,12);flat([p,q,-8.75,-7.2],7.68,0xb9bebd,13,NOWIN,-1);for(let d of [p+.3,(p+q)/2,q-.3])bar([d,-8.72,6.9],[d,-7.5,7.55],.07,0xd6d8d6)
   {let [s,t]=i?[665.1,665.8]:[654.65,655.5];front(-8.72,s,t,5.45,7.4,[],{type:19,col:PALE,win:[1,1,.08,.2]})}}
  // the guitar between them: a body of woven steel, its neck above the roofs, and the red round sign
  {let o=-8.45,G=659.72,loop=(r,y,out)=>Array.from({length:18},(_,i)=>P(G+r*cos(i*PI/9),out,y+r*.96*sin(i*PI/9)));for(let [r,y] of [[1.02,6.6],[.78,7.55]]){face('trim',loop(r,y,-7.86),SEA,0x9aa1a3,13);face('trim',loop(r*.9,y,-7.84),SEA,0xc6cbcb,13);for(let i=0;i<9;i++){let q=t=>[G+r*.86*cos(t),-7.82,y+r*.83*sin(t)];bar(q(i*.7),q(i*.7+2.3),.03,0x8b9395)}}
   box(G,-7.95,7.6,3.3,.24,.12,0xb4babb,{type:13});box(G,-7.95,10.75,.62,.42,.14,0xc6cbca,{type:13});for(let i=0;i<7;i++)box(G,-7.88,7.9+i*.4,.05,.26,.04,0x6d7577,{type:13})
   face('trim',loop(.63,6.72,-7.8),SEA,0xb9352b,13);face('trim',loop(.54,6.72,-7.78),SEA,0xe9e0cc,13);say('Hard Rock',G,-7.75,6.79,.92,.34,'#b8322a');say('CAFE',G,-7.75,6.48,.6,.24,'#b8322a');for(let y of [5.9,7])bar([G,-8.7,y],[G,-7.9,y],.12,IRON)}
  // below, a long terrace under a dark band with red letters, parasols on the pavement
  box(659.3,-7.22,4.18,.44,13,.16,BAND,{type:13});flat([652.8,665.8,-8.8,-7.2],4.62,0x6a7478);flat([652.8,665.8,-8.8,-7.2],4.17,0xcfcabd,13,NOWIN,-1);say('Hard Rock Cafe',657.65,-7.05,4.48,3.7,.95,'#d9332a',{font:'italic 900 @ Arial'});say('SHOP',659.4,-7.1,3.9,1.1,.36,'#d9332a')
  for(let d of [652.85,658,662.65])post(d,-7.3,.3,4.2,.17);inside_(-12.4,653.4,662.7,F,4.2,{bay:3.1,seed:.71,foot:.03});flat([653.4,662.7,-12.4,-6.75],F,0x7c6a58,32,PLANKS,1,'trim');flat([653.4,662.7,-12.4,-7.3],4.16,0x3a352f,13,NOWIN,-1,'trim');front(-6.75,653.4,662.7,.2,F,[],{type:21,col:0x9a8468});side(653.45,-12.4,-7.2,.5,4.2,1);side(662.7,-12.4,-7.4,.5,4.2,-1)
  for(let y of [F+.5,F+1])bar([653.4,-6.8,y],[662.7,-6.8,y],.1,0xb08a62);for(let i=0;i<=6;i++)post(653.4+i*1.55,-6.8,F,F+1.02,.11,0xa47e58)
  for(let d of [654.6,656.4,658.9,660.6,662])seats(d,-7.7,F,{col:0x3a2e26,top:0x8a6242});for(let d of [655,658.4,661.2])umbrella(d,-6.7,F-.2,1.2,0xf4f2ec,1.95)
  // the beach shop: a coloured board, shirts on the wall, and a tall banner
  inside_(-8.6,662.75,665.75,1.35,3.7,{bay:3,seed:.44,foot:.5,trade:2,col:0xe8e4da});for(let [i,c] of [0xe0483a,0xe99a3a,0xf0d040,0x58a850,0x3f8fc8,0x7a52a8].entries())box(664.25,-7.12,3.82+i*.13,.13,3.1,.1,c,{type:13});say('RAINBOW',664.25,-7.05,4.24,2.8,.72,'#3b2d8c')
  for(let i=0;i<5;i++)box(663.05+i*.6,-7.35,2.7+.12*(i%2),.72,.46,.06,[0xf4f2ec,0x2a2c2e,0xd9d0bd,0x54708c,0xe9e0d0][i],{type:13});box(666.05,-7.3,1.75,2.2,.42,.06,0x4a3f96,{type:13});box(666.05,-7.26,2.05,1.6,.16,.05,0xf0d040,{type:13});box(663.9,-7.55,.9,1.15,1.7,.5,0xb9a68c,{bottom:false})}
 function porch(){
  const a=665.8,b=669.15,m=667.47,GREY=0x5c6568,o=-7.95
  for(let d of [a+.14,b-.14])post(d,o,4.2,8.9,.28,PALE);box(m,o,4.2,.28,b-a,.28,PALE,{type:13});face('shell',[P(a+.2,o+.02,7.85),P(b-.2,o+.02,7.85),P(b-.2,o+.02,8.85),P(m,o+.02,9.6),P(a+.2,o+.02,8.85)],SEA,GREY,13);for(let d of [a,b])bar([d,o,8.86],[m,o,9.66],.26,PALE);say('W',m,o+.05,8.62,1.15,1.05,'#ffffff')
  front(o,a+.2,b-.2,4.4,7.9,[{s:[a+.27,b-.27],y:[4.5,7.82],is:'pane',nx:1,ny:2,frame:0xd4d8d8,bar:.05,share:0,deep:.04,sill:false}]);for(let [d,w] of [[a+.02,-1],[b-.02,1]])side(d,-10.5,o,4.3,8.85,w,[],{type:19,col:0xd4d8d8,win:[2,2,.05,0]});slopes(a,b,-14,o,8.86,.78,0xb9bdba);flat([a,b,-10.5,o],4.25,0xd8d4c8,8,NOWIN,-1)
  // concrete steps go up inside it
  for(let i=0;i<15;i++)box(667.7,-8.5-i*.3,1.1,.42+i*.18,2.5,.31,0xb7b1a6,{bottom:false});for(let [d,w] of [[a+.3,1],[b-.05,-1]])side(d,-13.4,-8.4,.6,4.3,w,[],{col:0xcfcabe});front(-13.4,a,b,.6,7,[],{col:0x7e7a72});{let l=4.4;face('rail',[P(668.7,-8.6,1.8),P(668.7,-13,4.4),P(668.7,-13,5.4),P(668.7,-8.6,2.8)],facing(-1,0),0xe4e6e4,34,[[0,0,l,1],[l,0,l,1],[l,1,l,1],[0,1,l,1]],[1.2,.18,.012,0])}}
 function rest(){ // the low green roofs of the centre behind the gables, up to the yard of the hotel
  walls([[675.6,-8],[675.6,-37.5],[653.4,-37.5],[653.4,-29]],1.5,9);A.roof([{r:[653.4,675.7,-37.5,-15.5]},{r:[656.5,664.5,-20,-10.6],pitch:.3}],{y:8.95,pitch:.17,over:.12,col:GREENROOF,type:12,cap:0x7f9480,ridge:.08})}
 const wide=[[[643.9,-7.4],[653.4,-7.4]],[[643.9,-7.4],[643.9,-29.3]],[[653.4,-7.4],[653.4,-9.4]],[[643.9,-29.3],[653.4,-29.3]]],gate=[[[653.4,-6.8],[662.7,-6.8]],[[653.4,-6.8],[653.4,-37.5]],[[662.7,-6.8],[662.7,-8.6]],[[662.7,-8.6],[665.8,-8.6]],[[665.8,-8.6],[665.8,-8.1]],[[665.8,-8.1],[675.6,-8.1]],[[675.6,-8.1],[675.6,-37.5]],[[675.6,-37.5],[653.4,-37.5]]]
 return [A.row(outline([643.9,653.4,-29.3,-9.4]),2,WHITE,house,wide),A.row(outline([653.4,675.6,-37.5,-8.75]),2,WHITE,()=>{gables();porch();rest();A.letters()},gate)]}

// ================================================================ the white bays: The Attic over a grill, the food shop with a glazed roof storey, the estate agent and the supermarket
function bays(){
 const A=tools(669.2,694.6),S=tools(694.5,717.5),{P,face,box,bar,walls,mould,parapet,railing,deck,bow,facing,outline,SEA,say,front,side,inside_,rails,awning,gable,slopes,post,slab,laths,seats,umbrella,pot,leaf,creeper,level}=A
 const flatOf=V=>([a,b,c,e],y,col,type=8,win,up=1,kind='shell')=>V.face(kind,V.outline([a,b,c,e]).map(q=>V.P(...q,y)),[0,up,0],col,type,V.outline([a,b,c,e]).map(q=>[...q]),win),flat=flatOf(A)
 const pane={is:'pane',ny:1,frame:0xd9dcdb,bar:.045,share:.12,deep:.1,sill:false},TIMBER=0x8d7c6a
 // a window that bows out of a white wall: glass between two rims, a rail in front, ribs beside it that end one below the other
 function bay(V,d0,d1,o,out,y0,y1,{foot=.45,rail=.75,glass={},n=3,ribs=[]}={}){
  let line=V.bow([d0,o],[d1,o],out,n*2),more=line.slice(1).map((q,i)=>V.span(line[i],q)),holes=Object.fromEntries(more.map((l,i)=>[i,[{s:[i%2?0:.05,l-(i%2?.05:0)],y:[y0,y1],nx:1,...pane,deep:.05,...glass}]]))
  V.walls(line,y0-foot,y1+.2,holes,{});let rim=line.map(q=>[...q]);for(let [y,h] of [[y0-foot,.2],[y0-.16,.16],[y1+.1,.14]])V.mould(rim,y,[[0,0],[.14,0],[.14,h],[0,h]],PALE);V.deck(line,[[d1,o-.1],[d0,o-.1]],y0-foot+.01,{t:.01});V.deck(line,[[d1,o-.1],[d0,o-.1]],y1+.24,{t:.03})
  if(rail){let far=V.bow([d0+.05,o+.22],[d1-.05,o+.22],out,n*2);V.railing(far,y0-.1,{type:34,h:rail+.1,col:0x9aa1a3,win:[.8,.17,.012,0]})}
  for(let [d,k] of ribs)for(let i=0;i<3;i++)V.box(d+k*i*.21,o,y0-foot-.3+i*.45,y1-y0+foot+.55-i*.45,.15,.3-i*.05,WHITE)}
 // ---------------------------------------------------------------- the grill under The Attic, and the shops beside it
 function grill(){
  const F=2.25,U=5.65,E=8.9
  front(-8.6,669.15,675.75,U-.1,E,[{s:[670.7,674.4],y:[U+.2,7.95],is:'pane',nx:4,ny:1,frame:DARK,bar:.04,share:0,deep:.5,sill:false}]);gable(669.15,675.75,-8.6,E,1.62,{arch:.95});slopes(669.15,675.75,-16.5,-8.6,E,1.62)
  slab(670.2,674.9,-8.6,-8,8,8.16);for(let d of [670.3,674.8])slab(d-.09,d+.09,-8.6,-8.05,U,8.05);say('The Attic',672.55,-8.55,8.98,2.8,1.05,'#3a3d3f',{font:SERIF})
  for(let d of [669.75,675.6]){box(d,-8.42,5.9,2.4,.42,.2,PINK,{type:18});for(let i=0;i<16;i++)box(d+(hash(i,d)-.5)*.62,-8.4+.08*hash(d,i),5.9+i*.15,.2,.22,.2,i%4?PINK:0x8fae5c,{type:18})}
  deck([[669.1,-7.5],[676,-7.5]],[[676,-8.6],[669.1,-8.6]],U,{t:.2,floor:0xb9b3a6});rails([[669.15,-8.55],[669.15,-7.55],[675.95,-7.55]],U,{h:1.06,col:0x9ea5a7,step:.13})
  // a band of weathered timber runs along all the shops, with their names on it
  front(-7.65,669,682.6,4.6,5.62,[],{type:21,col:TIMBER});front(-7.65,682.6,694.6,4.72,5.72,[],{type:21,col:TIMBER});flat([669,694.6,-9.3,-7.65],5.66,0x8f8a80);flat([669,694.6,-9.3,-7.65],4.62,0x3a342e,13,NOWIN,-1)
  for(let d of [672.7,680.4]){let o=-6.98,ringOf=(r,out)=>Array.from({length:22},(_,i)=>P(d+r*cos(i*PI/11),out,5.12+r*sin(i*PI/11)));face('trim',ringOf(.74,o),SEA,0x1c1d1e,13);face('trim',ringOf(.68,o+.01),SEA,0xe9e6de,13);face('trim',ringOf(.655,o+.02),SEA,0x1c1d1e,13);say('BO-VINE',d,o+.05,4.98,1.05,.34,'#f4f2ec');for(let k of [-1,1]){bar([d+k*.1,o+.04,5.34],[d+k*.3,o+.04,5.56],.05,0xf4f2ec);bar([d+k*.3,o+.04,5.56],[d+k*.2,o+.04,5.66],.045,0xf4f2ec)}bar([d,-7.6,5.12],[d,o,5.12],.14,0x1c1d1e)}
  for(let [a,b] of [[669.4,672.25],[672.55,675.4],[676.9,680],[680.8,683]]){let flatOnes=a>676;awning(a,b,[-7.7,4.62],[flatOnes?-7.2:-6.6,flatOnes?4.4:3.92],flatOnes?0x232527:[0x1f2123,0xf0eee8],{hang:.2,stripe:.13});if(!flatOnes)say('BO-VINE',(a+b)/2,-6.57,3.82,.8,.2,'#ffffff',{back:'#1f2123'})}
  for(let d of [669.3,672.4,675.6,680.4,682.6])post(d,-7.6,1.3,4.7,.13,0x1f2123);inside_(-11,669.3,682.5,F,4.6,{bay:3.3,seed:.29,foot:.02});flat([669.3,682.5,-11,-6.95],F,0x8f7a62,32,PLANKS,1,'trim')
  // its deck of timber, with a step up in two places and a rail of dark steel
  for(let [a,b] of [[669.3,671.15],[672.15,680.1],[681,682.6]]){front(-6.95,a,b,.9,F,[],{type:21,col:0xb09a80});if(a>671&&a<676){front(-7.05,a,675.4,F,F+.55,[],{type:21,col:0xa78f74});rails([[675.6,-7],[b,-7]],F,{h:.95,col:0x26282a,step:.3})}else rails([[a,-7],[b,-7]],F,{h:.95,col:0x26282a,step:.3})}
  for(let [a,b] of [[671.15,672.15],[680.1,681]])for(let i=0;i<3;i++)slab(a,b,-7.25+i*.3-.0,-6.95+i*.3,.9,F-.02-.17*i,0x9f8a70,21,'trim')
  for(let [i,d] of [670.2,673.4,674.9,676.8,678.4,679.9,682].entries())seats(d,-7.75,F,{col:i%2?0x2a2a2a:0x3a2e26,top:0x7d5a3e});for(let d of [671.8,677.6])seats(d,-9.4,F,{col:0x2a2a2a,top:0x7d5a3e,n:4});side(669.25,-11,-7.6,.8,4.7,1)}
 // ---------------------------------------------------------------- the food shop upstairs, with a glazed storey and a big gable on its roof
 function food(){
  const E=9.5,H=1.55,O=-9.2,T9=9.62
  front(O,675.75,694.6,4.6,E,[]);for(let [a,b,w0,w1] of [[675.85,681.75,677,680.85],[688.55,694.4,689.55,693.4]]){
   gable(a,b,O,E,H,{arch:1.05});slopes(a,b,-13.5,O,E,H,0xd9d6cc);bay(A,w0-.35,w1+.35,O,.95,6.72,9.1,{foot:.6,n:2,ribs:[[w0-.62,-1],[w1+.62,1]]});box((w0+w1)/2,O+.2,9.62,.5,w1-w0+.35,.12,BOARD,{type:13});say('WOOLWORTHS FOOD',(w0+w1)/2,O+.28,9.87,w1-w0,.46,'#ffffff')}
  {let holes=[];for(let i=0;i<6;i++)holes.push({s:[681.75+i*1.13,682.83+i*1.13],y:[6.62,9],nx:1,...pane,deep:.05});front(O+.12,681.6,688.7,6.2,9.35,holes);box(685.15,O+.2,6.38,.18,7.1,.4,PALE,{type:13});rails([[681.8,O+.45],[688.5,O+.45]],6.5,{h:.95,col:0x9aa1a3,step:.17,bay:1.13});box(685.15,O+.16,9.3,.42,7.1,.3,WHITE)}
  // the shops below: a coffee house and a café behind the timber band
  box(684.65,-7.56,4.86,.74,3.3,.1,0xf6f4ee,{type:13});say("MARCEL'S",684.65,-7.49,5.24,2.5,.66,'#2f5f45',{font:SERIF});box(690.3,-7.58,4.82,.8,5.2,.08,0x6d5540,{type:21});say('STARBUCKS',690.5,-7.52,5.24,3.9,.72,'#ffffff');face('trim',Array.from({length:16},(_,i)=>P(688.05+.3*cos(i*PI/8),-7.48,5.24+.3*sin(i*PI/8))),SEA,0x2c6a4c,13)
  inside_(-9.9,682.7,694.5,2.2,4.7,{bay:2.9,seed:.52,foot:.15});for(let d of [682.65,686.7,690.6,694.5])post(d,-7.62,1.4,4.75,.16,0x6d5540);for(let d of [684.2,685.8,688.6,690,692.4,693.6])seats(d,-8.6,level(d,-8.6),{col:0xeceae4,top:0xe4e0d6});flat([682.6,694.6,-9.9,-7.65],4.7,0x5b5048,13,NOWIN,-1)
  for(let [d,c] of [[689.3,0xd8c8a4],[692.6,0xf0ece0]])umbrella(d,-6.5,level(d,-6.5),1.35,c)
  // the roof: a terrace under white laths, glazed rooms on both sides of the big gable
  flat([675.75,694.6,-37,O],T9,0xb9b5aa);for(let [a,b] of [[676,680.1],[690.1,694.4]]){front(-14,a,b,T9,13.5,[{s:[a+.1,b-.1],y:[T9+.9,13.3],nx:3,...pane,frame:0x767d80}],{col:0x8d9396});side(a<680?a:b,-37,-14,T9-3,13.5,a<680?-1:1,[{s:[-22,-14.2],y:[T9+.9,13.3],nx:6,...pane,frame:0x767d80}],{col:0xe4e2da});side(a<680?b:a,-22,-14,T9,13.5,a<680?1:-1,[],{type:19,col:0x8d9396,win:[6,1,.05,.1]});flat([a-.1,b+.1,-37,-13.9],13.55,0x8f979a,12);box((a+b)/2,-13.95,13.4,.3,b-a+.3,.2,0x767d80,{type:13})}
  front(-13,680.1,690.1,T9,13.6,[{s:[680.5,689.7],y:[T9,11.4],nx:8,...pane,frame:PALE}]);gable(680.1,690.1,-13,13.6,1.85,{arch:.9,lip:.3});slopes(680.1,690.1,-37,-13,13.6,1.85);box(685.1,-12.95,14.05,.95,1.4,.1,0x3a4043,{type:13});say('SB',685.1,-12.88,14.52,1.15,.95,'#f1ead2',{font:SERIF});for(let [d,o] of [[683,-22],[687.6,-22],[683,-18],[687.6,-18]])box(d,o,14.35,.2,1.2,2,0x2f4a66,{type:13,kind:'shell'})
  {for(let d of [681.2,685.3,689.4])post(d,-9.75,T9,11.75,.2);box(685.3,-9.75,11.7,.24,13.6,.2,PALE,{type:13});laths(678.9,691.7,-13,-9.2,11.94,17,{w:.12,h:.18,col:0xf4f2ec});railing([[681.3,O+.05],[689.2,O+.05]],T9+.1,{type:14,h:.95,col:0xcfd8d6});for(let d of [682.6,684.4,686.4,688.2])seats(d,-11,T9,{col:0xeceae4,top:0xe4e0d6})}
  walls([[694.6,-9.2],[694.6,-37],[675.75,-37],[675.75,-9.2]],1.5,T9+.1)}
 // ---------------------------------------------------------------- the estate agent and the supermarket
 function agent(){
  const {P,face,box,walls,mould,deck,facing,SEA,say,curved,front,side,inside_,gable,slopes,post,slab,seats,rails,level,roof}=S,flat=flatOf(S),E=10.65,O=-9.4
  let arch=(d0,d1,y)=>{let r=(d1-d0)/2,m=(d0+d1)/2,s=y-r;for(let [o,c,k] of [[O+.03,PALE,1.16],[O+.05,0x34373a,1]])face('trim',[P(m+r*k,o,1.6),P(m+r*k,o,s),...Array.from({length:9},(_,i)=>P(m+r*k*cos(i*PI/8),o,s+r*k*sin(i*PI/8))),P(m-r*k,o,1.6)],SEA,c,13)}
  front(O,694.5,708.75,1.2,E,[{s:[694.75,697.55],y:[2.2,4.95],is:'open',deep:.2},{s:[704.4,708.2],y:[2.3,4.5],is:'open',deep:.2}]);inside_(-12,704,708.6,2.35,4.6,{bay:4.6,seed:.66,foot:.02,trade:4});for(let i=0;i<9;i++)box(696.15,-9.9-i*.32,1.8,.6+i*.18,2.8,.33,0xb7b1a6,{bottom:false});front(-13.2,694.5,697.7,1.8,5,[],{col:0x8f8a80});for(let [d,w] of [[694.75,1],[697.55,-1]])side(d,-13.2,O-.1,1.8,5,w,[],{col:0xd6d1c5})
  for(let [a,b,w0,w1] of [[694.7,701.45,696,700.3],[701.5,708.7,702.95,707.75]]){let P1=a>700,y0=P1?7.3:7.35,y1=P1?9.75:9.4
   gable(a,b,O,E,P1?1.75:1.7,{arch:1.15});slopes(a,b,-17,O,E,P1?1.75:1.7);bay(S,w0-.3,w1+.3,O,1,y0,y1,{foot:.75,rail:.72,n:2,ribs:[[w0-.55,-1],[w1+.55,1]],glass:P1?{share:.3}:{is:'blank',col:0x3a5da0}})}
  curved('Seeff',S.bow([695.7,O],[700.6,O],1,8),8.35,.82,1.75,'#ffffff',{from:.19,to:.81,out:.12,font:SERIF});box(698.05,O+.14,10.5,.6,4.4,.12,0x2c4a86,{type:13});say('Seeff',698.05,O+.22,10.8,1.5,.6,'#ffffff',{font:SERIF})
  // boards over the stairs into the centre, two arches, white posts, and the blue lockers
  box(696.1,O+.1,5.55,.7,2.9,.12,BOARD,{type:13});say('WOOLWORTHS FOOD',696.1,O+.18,5.9,2.6,.44,'#ffffff');box(696.1,O+.1,4.98,.44,3,.12,0x26352c,{type:13});say('▾ MALL SHOPS ▾',696.1,O+.18,5.2,2.5,.36,'#ffffff')
  arch(698.75,700.4,5.25);arch(701.95,703.85,5.2);for(let d of [698.45,700.75,701.65,704.1])slab(d-.17,d+.17,O,O+.34,1.4,4.35);mould([[694.5,O],[708.75,O]],6.45,[[0,-.05],[.16,-.05],[.16,.1],[0,.1]],PALE)
  box(706.25,O+.12,5.02,.86,3.7,.14,0xfafaf7,{type:13});say('Pick n Pay',706.25,O+.21,5.46,3.3,.86,'#24598c');box(707.55,O+.3,2.3,1.95,.85,.5,0x2f56b8,{type:6});for(let i=0;i<3;i++)box(707.13+i*.42,O+.57,2.35,1.85,.03,.03,0x1f3c86,{type:13})
  // a small terrace on the pavement behind a grey rail
  {let y=level(700.4,-7.6);slab(697.8,703,-9.3,-6.9,y-.5,y+.16,0x8f877a,8,'trim');rails([[697.85,-9.2],[697.85,-6.95],[702.95,-6.95],[702.95,-9.2]],y+.16,{h:.9,col:0x9aa1a3,step:.3});for(let d of [698.6,700.1,701.5])seats(d,-7.8,y+.16,{col:0xf0eee8,top:0xf0eee8});box(702.5,-8.6,y+.16,1,.8,.8,0x2f5a86,{bottom:false})}
  for(let [d,c] of [[698.4,0x8fd0e4],[701.2,0x7cc4dc]])S.umbrella(d,-7.7,level(d,-7.7),1.05,c)
  walls([[708.75,O],[708.75,-42],[694.5,-42],[694.5,O]],1.5,E);roof([{r:[694.5,708.75,-42,-15]}],{y:E,pitch:.17,over:.05,col:GREENROOF,type:12,cap:0x7f9480,ridge:.08});S.letters()}
 const sides=[[[669.3,-6.95],[671.15,-6.95]],[[672.15,-6.95],[680.1,-6.95]],[[681,-6.95],[682.6,-6.95]],[[669.3,-6.95],[669.3,-8.6]],[[682.6,-6.95],[682.6,-9.9]],[[682.6,-9.9],[694.6,-9.9]],[[675.75,-9.2],[675.75,-37]],[[675.75,-37],[694.6,-37]],[[694.6,-37],[694.6,-9.4]]]
 return [A.row(outline([675.75,694.6,-37,-8.6]),3,WHITE,()=>{grill();food();A.letters()},sides),S.row(S.outline([694.5,708.75,-42,-9.4]),3,WHITE,agent,[[[694.5,-9.4],[694.5,-42]],[[694.5,-9.4],[697.8,-9.4]],[[697.8,-6.95],[703,-6.95]],[[697.8,-6.95],[697.8,-9.4]],[[703,-6.95],[703,-9.4]],[[703,-9.4],[708.75,-9.4]],[[708.75,-9.4],[708.75,-42]],[[694.5,-42],[708.75,-42]]])]}

CITY.beachRow=()=>({rows:[paranga,marly,bilboa,harbourHouse,bays].flatMap(f=>f()),
 // the brick of the driveway goes on into the garage
 grounds:[[[[605.05,-12],[605.05,-27.4],[613.45,-27.4],[613.45,-12]].map(q=>spot(...q)),2]],
 palms:[[601.3,-20],[617.8,-20]].map(q=>spot(...q))})
}
