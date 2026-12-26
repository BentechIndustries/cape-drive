'use strict'
// The goods yard at the northeast end of the railway, second part: what stands there. Containers in rows under a yellow crane
// that takes one off a wagon and puts it back, the container depot beside Sunnyside Crescent, goods wagons and two engines,
// lorries and reach stackers, the goods shed, and the station hall of Ysterplaat with the roof over its footbridge.
// Real, after the map and pictures from above: the goods shed, the depot with its rows, the hall, the small shed with
// the blue roof, and the footbridge. The crane and its loading tracks are made up, and so is which box and which wagon stands where.
// The tracks are in city/goods-yard-tracks.js, the fence in city/goods-yard-fences.js. Loaded after both and city/wharf.js.
if(CITY.goodsYard&&CITY.wharf){
const {buffers,open}=CITY.goodsYard,{scatter,painted,merged,picture}=CITY.wharf,{grid,at3,face,box_,strip,ledge,words,level,opening,ahead,aside}=CITY.mason
// The yard is set out along the tracks: u runs east along them, v south across them. The station's platforms are at v -9 and 9
const C=.90108,D=-.43366,at=(u,v)=>[8350+u*C-v*D,505+u*D+v*C],back=(x,z)=>[(x-8350)*C+(z-505)*D,(z-505)*C-(x-8350)*D]
const EAST=Math.atan2(C,D),SOUTH=EAST-PI/2 // headings: along the tracks, and across them
const pick=(list,x,z)=>list[Math.floor(hash(x,z)*list.length)]

// ================================================================ the ground
// [surface, a convex piece]. 0 tar, 4 worn tar, 5 brick, 8 dry grass, 13 gravel, 14 old concrete, null: nothing, over the river
const uv=(layer,...p)=>[layer,p.map(q=>at(...q))]
const DEPOT=[[8366.3,638.8],[8404.9,799.4],[8405.4,801.6],[8438.1,801.8],[8452.9,772.3],[8581.1,535.5]]
const LAID=[uv(13,[60,58],[318,8],[318,20],[304,42],[286,60],[262,80],[238,96],[60,96]),
 uv(14,[8,95.8],[239,95.8],[196,127.8],[8,127.8]),uv(4,[-62,92],[8,95.8],[8,127.8],[-43,127.8],[-52,114]),[14,DEPOT],
 // in front of the station: brick up to the doors, a place to turn round, and grass beyond the end of the goods line
 uv(8,[55,-82],[110,-66.5],[121,-63],[121,-46],[55,-46]),uv(8,[206,-47.4],[284,-32],[256,-27.5],[206,-27.5]),uv(5,[121,-60.5],[173,-52],[173,-27.5],[121,-27.5]),uv(4,[173,-49],[206,-43],[206,-28.5],[173,-28.5]),
 ...open.flatMap(p=>T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]).map(t=>[null,t.map(k=>p[k])]))]
// the footpath that lay where the bridge runs now, and the one that crossed the river
const strips=(layer,w,line)=>line.slice(1).map((b,i)=>{let a=line[i],l=hypot(b[0]-a[0],b[1]-a[1]),x=(b[1]-a[1])/l*w/2,z=-(b[0]-a[0])/l*w/2;return [layer,[[a[0]+x,a[1]+z],[b[0]+x,b[1]+z],[b[0]-x,b[1]-z],[a[0]-x,a[1]-z]]]})
LAID.push(...strips(8,3.4,[[8408.1,284],[8420.4,281],[8434.5,325.5],[8441.3,350.1],[8449,376]]).slice(1),...strips(8,5.4,[[8464.6,1198],[8475.5,1197.2],[8489.6,1190.6]]))
// ballast that led on over the river to tracks that are gone: grass now. x, z: the middle of a piece
const gone=(x,z)=>z<420&&x>8640||z>1080&&z<1230&&x>8474

// ================================================================ buildings
// the houses that the map data had on the tracks and in the yard: a point in the middle of each
const DROP=[[8438,454],[8445,470],[8410,468],[8418,484],[8471,465],[8460,442],[8464,450],[8490,428],[8468,458],[8491,440],[8498,444],[8458,415],[8471,450],[8441,358],[8364,489],[8477,407],[8414,437],
 [8373,612],[8369,614],[8367,614],[8375,612],[8406,728],[8408,740],[8414,812],[8365,621],[8386,607],[8371,505],[8419,676],[8385,684],[8420,735],[8406,592],[8382,672],[8416,664],[8357,623],
 [8556,415],[8548,399],[8581,402],[8573,386],[8507,432],[8525,410],[8595,427],[8597,422],[8514,432],[8512,603],[8450,1219]]
const WHITE=0xefece4,CREAM=0xdcc48c,TIN=0xc9ccc8,BLUE=0x2f6f9f,GREEN=0x4a6152,DARK=0x1b1e20
// a long shed under a pitched roof: the frame it stands in and from where to where, its eaves and how much higher its ridge is
function shed(f,[a0,a1,b0,b1],eaves,rise,wall,roof){
 let m=(b0+b1)/2,P=(a,b,y)=>at3(f,a,b,y),o=.6,k=rise/((b1-b0)/2)*o
 for(let [b,s] of [[b0,-1],[b1,1]]){let [x,z]=f.at((a0+a1)/2,b),n=ahead(f,s);strip('shell',x,z,a1-a0,n[0],n[2],-.4,.9,0x9b968c);strip('shell',x,z,a1-a0,n[0],n[2],.9,eaves,wall,12)
  face('shell',[P(a0-o,b+s*o,eaves-k),P(a1+o,b+s*o,eaves-k),P(a1+o,m,eaves+rise),P(a0-o,m,eaves+rise)],[n[0]*rise,(b1-b0)/2,n[2]*rise],roof,12)}
 for(let [a,s] of [[a0,-1],[a1,1]]){let [x,z]=f.at(a,m),n=aside(f,s);strip('shell',x,z,b1-b0,n[0],n[2],-.4,.9,0x9b968c);strip('shell',x,z,b1-b0,n[0],n[2],.9,eaves,wall,12);face('shell',[P(a,b0,eaves),P(a,b1,eaves),P(a,m,eaves+rise)],n,wall,12)}}
// a sliding door in a wall of it, hung on a rail
function slider(f,a,b,s,colour,w=3.6,h=3.9){let [x,z]=f.at(a,b),n=ahead(f,s);opening(x,z,-.05,w,h,n[0],n[2],TIN,{round:false,glass:false,dark:colour,rim:.14});ledge(x,z,w*1.9,n[0],n[2],h+.15,.16,.22,0x5d6467)}
// the goods shed: three long roofs side by side. Two tracks run into the first of them and two into the second
const SHED=grid(8132.8,459,.97102,-.2387)
const BAYS=[[[0,196.5,0,16.5],CREAM],[[36.9,189.6,16.6,33.1],WHITE],[[67.1,153.1,33.2,45.7],WHITE]]
function goodsShed(k){
 let [r,wall]=BAYS[k];level(0);shed(SHED,r,6.6,2.6,wall,k?0xd6d6cf:0xb9bcb8)

 // its west end, where the tracks go in
 for(let b of [[4.9,9.9],[21.2,29],[]][k]){let [x,z]=SHED.at(r[0],b);opening(x,z,-.05,3.9,5,-SHED.ux,-SHED.uz,0x8d8f8c,{round:false,glass:false,dark:0x0f1112,rim:.2})}
 if(!k)for(let a=10;a<190;a+=15)slider(SHED,a,0,-1,GREEN)
 if(k===0)for(let a of [6,14,22,30])slider(SHED,a,16.5,1,GREEN)
 if(k===1)for(let a of [44,52,60,159,167,175,183])slider(SHED,a,33.1,1,0x6f4a35)
 if(k===2)for(let a=74;a<150;a+=11.5)slider(SHED,a,45.7,1,0x6f4a35)
 // skylights along both sides of the roof, and vents on the ridge
 let [a0,a1,b0,b1]=r,m=(b0+b1)/2,h=(b1-b0)/2,on=(a,t,s)=>at3(SHED,a,m+s*h*(1-t),6.6+2.6*t+.07)
 for(let a=a0+7;a<a1-4;a+=9)for(let s of [-1,1])face('trim',[on(a-.6,.3,s),on(a+.6,.3,s),on(a+.6,.78,s),on(a-.6,.78,s)],[0,1,0],0xe9efee)
 for(let a=a0+14;a<a1-6;a+=27)box_('trim',SHED,a,m,9.05,1.5,.7,1.1,0x9fa3a2,13)}
// the station hall beside the footbridge: two white storeys with a band of blue under the edge of the roof
const HALL=grid(...at(159.2,-35),C,D),HW=10.6,HD=10.8,HIGH=8.4
function hall(){
 level(0)
 let wall=(x,z,l,nx,nz)=>{strip('shell',x,z,l,nx,nz,-.4,.7,0x8d8f8d);strip('shell',x,z,l,nx,nz,.7,HIGH,WHITE);ledge(x,z,l,nx,nz,HIGH-1.1,.8,.1,BLUE);ledge(x,z,l,nx,nz,HIGH-.25,.3,.35,0xdadbd8);ledge(x,z,l,nx,nz,4,.25,.12,0xdadbd8)}
 let sides=[[0,-HD,2*HW,ahead(HALL,-1)],[0,HD,2*HW,ahead(HALL,1)],[-HW,0,2*HD,aside(HALL,-1)],[HW,0,2*HD,aside(HALL,1)]]
 sides.forEach(([a,b,l,n],i)=>{let [x,z]=HALL.at(a,b);wall(x,z,l,n[0],n[2])
  for(let y of [1,4.9])for(let k=0,m=Math.round(l/3.4);k<m;k++){let t=((k+.5)/m-.5)*l,X=x+t*n[2],Z=z-t*n[0];if(i===3&&y===1&&Math.abs(t)<4.4||i===0&&y===1&&Math.abs(t)<2)continue;opening(X,Z,y,1.7,1.6,n[0],n[2],0xdadbd8,{round:false,nxw:2,nyw:1,rim:.1})}})
 // the way in, towards the place where the road ends, under a slab on two posts
 let [x,z]=HALL.at(HW,0),n=aside(HALL,1);for(let t of [-2.6,0,2.6])opening(x+t*n[2],z-t*n[0],.02,2.2,2.7,n[0],n[2],0x5d6467,{round:false,nxw:2,nyw:2,rim:.1})
 box_('shell',HALL,HW+1.6,0,3.15,3.2,.28,10,0xe4e3dd,13);for(let b of [-4.5,4.5])box_('trim',HALL,HW+2.8,b,-.2,.24,3.4,.24,BLUE,13)
 let g=grid(...HALL.at(HW+3.22,0),-HALL.uz,HALL.ux);words('YSTERPLAAT',g,0,HIGH-1.02,7,.62);let m=grid(...HALL.at(0,-HD-.12),HALL.ux,HALL.uz);words('YSTERPLAAT',m,0,HIGH-1.02,7,.62)
 {let [X,Z]=HALL.at(0,-HD),q=ahead(HALL,-1);opening(X,Z,.02,2.4,2.7,q[0],q[2],0x5d6467,{round:false,nxw:2,nyw:2,rim:.1})}
 CITY.mason.flat([[-HW,-HD],[HW,-HD],[HW,HD],[-HW,HD]].map(q=>HALL.at(...q)),HIGH-.05,0xa9aba8);for(let [a,b] of [[-5,3],[-2.6,3],[4,-4]])box_('trim',HALL,a,b,HIGH-.1,1.7,1.1,1.2,0xc9ccca,13)}
// the roof over the footbridge, from the goods line to the south platform, open at the sides
const DECK=6.7
function bridgeRoof(){
 level(0);let line=v=>146.3-(12.3-v)*.0143,f=v=>grid(...at(line(v),v),C,D),V=[-70.5,-65,-59.6,-52.2,-47,-41.5,-36,-30.5,-25,-19.5,-14,-5.4,0,5.6,11.9]
 for(let v of V)for(let s of [-1,1])box_('trim',f(v),s*2.08,0,DECK-.1,.12,2.75,.12,0x5c6467,13)
 for(let i=1;i<V.length;i++){let g=f((V[i]+V[i-1])/2),l=V[i]-V[i-1]+.02;box_('shell',g,0,0,DECK+2.62,4.7,.14,l+(i===1||i===V.length-1?.4:0),0xb9bcb8,13);for(let s of [-1,1])box_('trim',g,s*2.08,0,DECK+2.42,.14,.2,l,BLUE,13)}
 let e=f(12.24);box_('shell',e,0,0,DECK-.4,4.4,3,.12,WHITE);for(let [v,s] of [[12.15,1],[12.33,-1]])words('Ysterplaat',grid(...at(line(v),v),s*C,s*D),0,DECK+1.55,2.6,.42,'#1d62ab')}
// the small shed with the blue roof west of the hall, and the offices at the truck gate
const SMALL=grid(8413.9,437.4,.9723,-.2338)
function smallShed(){level(0);shed(SMALL,[-15,15,-6.4,6.4],4.4,1.9,WHITE,BLUE);for(let a of [-9,0,9])slider(SMALL,a,6.4,1,BLUE,3.4,3.3);for(let a of [-12,-6,0,6,12]){let [x,z]=SMALL.at(a,-6.4),n=ahead(SMALL,-1);opening(x,z,1.1,1.6,1.2,n[0],n[2],TIN,{round:false,nxw:2,nyw:1,rim:.1})}}
const ROAD=grid(8359,632.3,.2334,.9724) // down Sunnyside Crescent from its end: a south along it, b towards the river when negative
function office(){ // offices made of two rows of white containers, with a stair outside
 level(0);let f=OFFICE;for(let k of [0,1]){box_('shell',f,0,0,k*2.7+.1,18.3,2.6,6.1,k?0xe4e6e4:WHITE,13);for(let s of [-1,1]){let n=ahead(f,s);for(let a of [-7.4,-4.4,-1.4,1.6,4.6,7.6]){let [x,z]=f.at(a,s*3.05);if(s>0&&(a===-1.4))opening(x,z,k*2.7+.2,.95,2.05,n[0],n[2],TIN,{round:false,glass:false,dark:0x39566b,rim:.08});else opening(x,z,k*2.7+1.05,1.3,1.1,n[0],n[2],TIN,{round:false,nxw:2,nyw:1,rim:.08})}}}
 box_('shell',f,0,0,5.4,18.7,.12,6.5,0xaeb1af,13);box_('trim',f,-1.4,3.75,2.62,4.7,.12,1.4,0x6d7478,13)
 for(let i=0;i<14;i++)box_('trim',f,1.1+i*.3,3.75,2.62-(i+1)*.187,.32,.08,1.2,0x6d7478,13)}
const OFFICE=grid(...at(-22,108),C,D),GUARD=grid(...ROAD.at(-8.5,-6.4),.2334,.9724)
function guard(){level(0);box_('shell',GUARD,0,0,.05,2.4,2.5,2.4,WHITE,13);box_('shell',GUARD,0,0,2.55,3.2,.14,3.2,BLUE,13);for(let [a,b,l,n] of [[-1.2,0,1.6,aside(GUARD,-1)],[1.2,0,1.6,aside(GUARD,1)],[0,1.2,1.6,ahead(GUARD,1)]]){let [x,z]=GUARD.at(a,b);opening(x,z,1.05,l,1.1,n[0],n[2],TIN,{round:false,nxw:2,nyw:1,rim:.08})}}
const ring=(f,a0,a1,b0,b1)=>[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>f.at(...q).map(v=>Math.round(v*10)/10))
// [outline, what draws it, can one walk and drive under it?]
const HOUSES=[...BAYS.map(([r],k)=>['railway',ring(SHED,...r),()=>goodsShed(k)]),['east',ring(HALL,-HW,HW,-HD,HD),hall],['east',ring(SMALL,-15,15,-6.4,6.4),smallShed],['east',ring(OFFICE,-9.2,9.2,-3.1,3.1),office],['east',ring(GUARD,-1.2,1.2,-1.2,1.2),guard],
 ['east',[at(143.9,-71),at(148.3,-71),at(148.5,12.3),at(144.1,12.3)],bridgeRoof,1]]
const middle=p=>[0,1].map(i=>(Math.min(...p.map(q=>q[i]))+Math.max(...p.map(q=>q[i])))/2)

// ================================================================ called by city/city.js when a square has loaded
// the land inside the fence, where nothing grows
const YARD=[at(-60,86),at(60,56),at(240,20),at(318,6),at(318,22),[8629.5,443.4],[8583.5,532],[8452.9,772.3],[8438.1,801.8],[8405.4,801.6],[8362.7,628.3],[8353.9,630.4]],STATION=[at(-5,-26),at(302,-26),at(302,20),at(-5,20)],FORECOURT=[at(119,-62),at(208,-50),at(208,-26),at(119,-26)]
CITY.local.push((area,i,j,data)=>{
 let box=[i*500,j*500,i*500+500,j*500+500],mine=([x,z])=>x>=box[0]&&x<box[2]&&z>=box[1]&&z<box[3]
 if(area!=='east'&&area!=='railway'||data.goods||i<15||i>17||j<0||j>2)return;data.goods=true // the square can be asked for again
 if(area==='railway'){for(let [name,ring,draw] of HOUSES)if(name===area){let b=data.B.find(b=>hypot(...[0,1].map(k=>middle(b[2])[k]-middle(ring)[k]))<14&&b[1]>800);if(b)b.gone=true}}
 data.B=data.B.filter(b=>{let [x,z]=middle(b[2]);return !b.gone&&!(area==='east'&&(DROP.some(q=>hypot(q[0]-x,q[1]-z)<3)||b.draw&&x>8455&&x<8530&&z>1180&&z<1220))}) // and the coach that stood on the old bridge
 for(let [name,ring,draw,above] of HOUSES)if(name===area&&mine(middle(ring))){let b=[1,Math.round(Math.abs(area2(ring))),ring,'',above?999:0,above?'roof':'yes'];b.route=true;b.open=!!above;b.paint=b.wall=WHITE;b.draw=draw;data.B.push(b)}
 if(data.trees)data.trees=data.trees.filter(([x,z])=>![YARD,STATION,FORECOURT].some(p=>inside(x,z,p))&&![...HOUSES].some(h=>inside(x,z,h[1])))
 while(data.ground.length<15)data.ground.push([[],[]])
 if(area==='east'){
  CITY.carve(data.ground,box,LAID.filter(([,p])=>p.some(([x])=>x>box[0])&&p.some(([x])=>x<box[2])&&p.some(([,z])=>z>box[1])&&p.some(([,z])=>z<box[3])))
  let [v,index]=data.ground[13],[w,grass]=data.ground[8],stay=[]
  for(let k=0;k<index.length;k+=3){let t=[0,1,2].map(m=>index[k+m]);if(gone(...[0,1].map(m=>t.reduce((s,q)=>s+v[2*q+m],0)/30)))for(let q of t){grass.push(w.length/2);w.push(v[2*q],v[2*q+1])}else stay.push(...t)}
  data.ground[13]=[v,stay]}
 for(let [spot,r,draw] of GATES)if(mine(spot)&&area==='east')(data.local??=[]).push([...spot,r,draw])})

// ================================================================ gates, in the fence of city/goods-yard-fences.js
const kit=CITY.kit([0,0],[1,0],{sparse:1}),STEEL=0x8f989c
// one that stands open: its leaf has slid along behind the fence. n: into the yard
function gateway(a,b,n,way=1){let l=hypot(b[0]-a[0],b[1]-a[1]),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],p=way>0?b:a,o=[p[0]+n[0]*.5,p[1]+n[1]*.5]
 for(let q of [a,b])kit.pillar(...q,2.3,STEEL,.18,13)
 kit.stretch(o,[o[0]+d[0]*l*way,o[1]+d[1]*l*way],'gate',{type:17,h:2,col:STEEL})}
const GATES=[[[8358.3,629.4],16,()=>{gateway([8353.9,630.4],[8362.7,628.3],[-.2334,-.9724],-1);barrier()}],[[8301.7,396.9],10,()=>gateway([8298.7,397.1],[8304.7,396.7],[.06,1])]]
// the red and white arm at the guard's hut, up while the gate is open
function barrier(){level(0);let f=ROAD,[x,z]=f.at(-6.4,-4.4);box_('trim',f,-6.4,-4.4,-.1,.4,1.15,.3,0xd9ab38,13)
 for(let k=0;k<7;k++){let y=.9+k*.86,p=f.at(-6.4,-4.4+k*.16),q=f.at(-6.4,-4.4+(k+1)*.16);CITY.mason.bar([p[0],y,p[1]],[q[0],y+.86,q[1]],.12,k%2?0xe9e7e1:0xb8322a)}furniture.push([x,z,x,z,.25,false])}

// ================================================================ what is seen from afar: from the M5, the N1 and the trains
const paint=painted(),pole=painted({metalness:.2,roughness:.5})
// a point of the yard, and something of so many metres that stands there and stops a car
const stops=(x,z,r,half,wide)=>{let a=half*Math.sin(r),b=half*cos(r);solid(x-a,z-b,x+a,z+b,wide,false)}

// ---------------------------------------------------------------- containers
const sheet=picture(256,128,(g,w,h)=>{let k=7;const r=()=>(k=k*16807%2147483647)/2147483647
 g.fillStyle='#d8d8d8';g.fillRect(0,0,w,h);for(let i=0;i<32;i++){g.fillStyle='rgba(0,0,0,.24)';g.fillRect(i*8,6,2.4,h-12);g.fillStyle='rgba(255,255,255,.45)';g.fillRect(i*8+4,6,2,h-12)}
 g.fillStyle='rgba(20,18,16,.42)';g.fillRect(0,0,w,3);g.fillRect(0,h-5,w,5);g.fillRect(0,0,3,h);g.fillRect(w-3,0,3,h);for(let i=0;i<70;i++){g.fillStyle=`rgba(${95+r()*40},${50+r()*25},25,.22)`;g.fillRect(r()*w,r()*h,1+r()*3,3+r()*16)}})
const boxMat=new T.MeshStandardMaterial({map:sheet,roughness:.62,metalness:.15,envMapIntensity:.5}),boxGeo=new T.BoxGeometry(),boxes=[]
// the depot is full of yellow and rust red ones; under the crane there are all kinds
const DEPOT_HUES=[0xd6b348,0xd6b348,0xdcc166,0xc9a23c,0xb0482f,0xb0482f,0x96392a,0xd2772c,0x2f6389,0xd9d6cc],MIXED=[0xb4412f,0xb4412f,0x2d5f8b,0x2d5f8b,0xe4e1d8,0x3f7a56,0xd2772c,0x7d332b,0x5a6a73,0xd9ab38,0xf1f0ea,0x23486e],LONG=12.19
const put=(x,y,z,r,colour,half)=>boxes.push([x,y+1.3,z,r,2.44,2.59,half?6.06:LONG,colour])
// a stack of n boxes, 12.2 m along r
function stack(x,z,r,n,hues){for(let i=0;i<n;i++)put(x,i*2.6,z,r,pick(hues,x+i*3,z));stops(x,z,r,4.9,1.24)}
// a block of them: its middle, heading, how many along and across, how high it may go, and which part of the places is taken
function block_(x,z,r,along,wide,tiers,hues,{gapA=.5,gapB=.12,full=.93,least=1}={}){let a=[Math.sin(r),cos(r)]
 for(let i=0;i<along;i++)for(let j=0;j<wide;j++){let s=(i-(along-1)/2)*(LONG+gapA),t=(j-(wide-1)/2)*(2.44+gapB),X=x+s*a[0]+t*a[1],Z=z+s*a[1]-t*a[0];if(hash(X,Z)<full)stack(X,Z,r,Math.min(tiers,least+Math.floor(hash(Z,X)*(tiers-least+1))),hues)}}
// under the crane: five rows of fourteen, with the busy end lower
const ROWS=[104,106.7,109.4,112.1,114.8],BUSY=[111.5,109.4] // where the crane sets its box down
for(let i=0;i<14;i++)for(let v of ROWS){let u=28+i*12.85;if(Math.abs(u-BUSY[0])<8&&Math.abs(v-BUSY[1])<1)continue;if(hash(i,v)<.13)continue
 stack(...at(u,v),EAST,1+Math.floor(hash(v,i)*(Math.abs(u-BUSY[0])<20?2.2:3.6)),MIXED)}
{let [x,z]=at(...BUSY);stack(x,z,EAST,1,MIXED)}
// the depot, as it lies: rows along the street and the river, and blocks between them. Heading 0 is north and south
const STREET=Math.atan2(.2334,.9724),BANK=Math.atan2(130.6,-240.3)
for(let k=0;k<12;k++)if(k!==5)for(let j=0;j<2;j++){let [x,z]=ROAD.at(16+k*12.7,-8.2-j*2.6);stack(x,z,STREET,1+Math.floor(hash(k,j+2)*3.4),DEPOT_HUES)}
for(let k=1;k<20;k++)if(k!==4&&k!==11)stack(8575.4-k*6.05,539.8+k*11.13,BANK,1+Math.floor(hash(k,5)*2.4),DEPOT_HUES)
for(let j=0;j<18;j++)for(let k of [0,1])if(hash(j,k)>.12)stack(8401.5+k*13.4+j*.55,646+j*2.62,PI/2-.21,1+Math.floor(hash(k,j)*1.7),DEPOT_HUES)
block_(8444,654,PI/2-.02,1,15,4,DEPOT_HUES,{least:2});block_(8485,652,BANK,4,5,4,DEPOT_HUES,{least:2});block_(8431,731,.03,3,5,4,DEPOT_HUES,{least:2,full:.86});block_(8526,592,BANK,3,3,3,DEPOT_HUES)

// ---------------------------------------------------------------- wagons. z runs along them, y is counted from the top of the rails
const RAIL=.27,bogie=(z,c=0x24211f)=>[[2,.34,2.7,0,.62,z,c],...[-.9,.9].flatMap(k=>[-.62,.62].map(x=>['c',.43,.43,.14,x,.43,z+k,0x4a4540,0,0,PI/2]))],ends=l=>[-1,1].flatMap(s=>[[.34,.3,.6,0,.86,s*(l/2+.2),0x1f1e1d],[2.5,.5,.12,0,1,s*l/2,0x33302d]])
const WAGONS={ // length over the couplers, what it is made of
 flat:[13.6,[[2.5,.26,13,0,1.02,0,0x5b3a2c],[.5,.4,12,0,.78,0,0x33302d],...bogie(-4.6),...bogie(4.6),...ends(13)]],
 hopper:[12.3,[[2.6,1.5,11.4,0,2.55,0,0x2a2a2b],[2.75,.22,11.6,0,3.36,0,0x3b3a39],[2.4,.06,11.1,0,3.3,0,0x151414],...[-1,1].flatMap(s=>[-3.6,0,3.6].map(z=>[.1,1.5,.12,s*1.34,2.55,z,0x3f3e3d])),[1.9,.9,4,0,1.4,-2.7,0x242424],[1.9,.9,4,0,1.4,2.7,0x242424],[.6,.5,11,0,.95,0,0x1f1e1d],...bogie(-4),...bogie(4),...ends(11.5)]],
 tank:[12.6,[['c',1.28,1.28,11.2,0,2.42,0,0xb9bbb8,PI/2],['c',.42,.42,.5,0,3.85,0,0x8d8f8c],[2.4,.24,11.8,0,1,0,0x33302d],[.7,.08,8.6,0,3.74,0,0x6d6f6d],...bogie(-4),...bogie(4),...ends(11.8)]],
 van:[13.2,[[2.7,2.6,12.4,0,2.5,0,0x7d4531],[2.76,.14,12.5,0,3.86,0,0x8f8d88],[2.1,.2,12.5,0,3.98,0,0x8f8d88],...[-1,1].map(s=>[.08,2.2,2.6,s*1.37,2.45,0,0x5f3527]),...bogie(-4.4),...bogie(4.4),...ends(12.4)]]}
// an engine: the long hood with its grilles, the cab, the walkway with a rail along both sides. Rust red with a yellow band
const RED=0x85372a,BAND=0xd9a93a
const ENGINE=[18.6,[[2.75,.34,17.6,0,1.45,0,0x2a2826],[2.77,.12,17.6,0,1.62,0,BAND],[2,1.95,11.3,0,2.7,-2.5,RED],[1.7,.24,11,0,3.78,-2.5,0x5f2a20],[2.7,2.5,2.9,0,2.95,4.7,RED],[2.72,.3,2.92,0,2.25,4.7,BAND],[2.6,.16,3.1,0,4.26,4.7,0x5f2a20],[2.02,.3,11.32,0,2.25,-2.5,BAND],[1.9,1.35,2,0,2.4,7.1,RED],[1.92,.3,2.02,0,2.25,7.1,BAND],
 ...[-1,1].flatMap(s=>[[.04,.85,1,s*1.36,3.35,4.1,0x15191c],[.04,.85,1,s*1.36,3.35,5.3,0x15191c],[.05,1.1,2.2,s*1.01,2.9,-7,0x2b2523],[.05,1,3,s*1.01,2.95,-1.2,0x3a2f2a],[.05,.05,8.6,s*1.32,2.62,-3.6,BAND],...[-7.8,-5.6,-3.4,-1.2,.6].map(z=>[.05,1,.05,s*1.32,2.12,z,BAND])]),
 [1.9,.7,.05,0,3.45,6.17,0x15191c],[1.9,.7,.05,0,3.45,3.24,0x15191c],['c',.5,.5,.3,0,4,-5.6,0x2b2523],['c',.5,.5,.3,0,4,-3.4,0x2b2523],['c',.16,.2,.5,0,4.1,-.4,0x2b2523],[2,.6,4.6,0,.85,0,0x2b2523],...bogie(-5.6),...bogie(5.6),...ends(17.6),[1.5,.18,.04,0,2.9,8.12,0xf3ecd2]]]
const rolling=new Map() // by kind: where each one stands
const onRails=(p,s)=>{for(let i=1;i<p.length;i++){let [a,b]=p[i-1],[c,d]=p[i],l=hypot(c-a,d-b);if(s<=l||i===p.length-1)return [a+(c-a)*s/l,b+(d-b)*s/l];s-=l}}
// the track that ends near a point, seen from there
const trackAt=(x,z)=>{for(let [,p] of CITY.rails.tracks)for(let e of [0,p.length-1])if(hypot(p[e][0]-x,p[e][1]-z)<1.5)return e?[...p].reverse():p}
// a row of wagons that starts s metres from the end of a track: a letter for each. b, y: a flat one with a container, or with none
function train(x,z,s,row,hues=MIXED){let p=trackAt(x,z);if(!p)return
 for(let k of row){let kind={h:'hopper',t:'tank',v:'van',E:'engine'}[k]||'flat',l=kind==='engine'?ENGINE[0]:WAGONS[kind][0];if(k!==' '){
  let [a,b]=onRails(p,s+l*.2),[c,d]=onRails(p,s+l*.8),X=(a+c)/2,Z=(b+d)/2,r=Math.atan2(a-c,b-d);rolling.has(kind)?0:rolling.set(kind,[]);rolling.get(kind).push([X,RAIL,Z,r,1]);stops(X,Z,r,l/2-1.4,1.3)
  if(k==='b')put(X,RAIL+1.15,Z,r,pick(hues,X,Z))}
  s+=l}}
// the seventh on the first track stands empty under the crane
train(...at(212,88),205.2-13.6*6-BUSY[0],'bb bbbybb bbybb');train(...at(204,93.2),3,'byybb yy') // the loading tracks
train(8592,346.1,4,'Ehhhhhhhhhhhhhh') // on the goods line, coal wagons behind an engine
train(8376,456.2,4,'vvv');train(8353,450,4,'tt v');train(8460,539.4,14,'vvtttvvv');train(8460,533.3,30,'hhhhhh')
for(let [kind,list] of rolling)scatter(merged((kind==='engine'?ENGINE:WAGONS[kind])[1]),pole,list,9)

// ---------------------------------------------------------------- the ends of the tracks: a red and white beam on two posts, before a heap of ballast
{let list=buffers.map(([x,z,a,b])=>{let r=Math.atan2(a,b);solid(x+a*.6-b*1.3,z+b*.6+a*1.3,x+a*.6+b*1.3,z+b*.6-a*1.3,.4,false);return [x+a*.6,0,z+b*.6,r,1]})
 scatter(merged([[2.7,.42,.3,0,1.05,-.1,0xe9e7e1],...[-1.05,0,1.05].map(x=>[.45,.43,.32,x,1.05,-.1,0xb8322a]),...[-.85,.85].flatMap(x=>[[.24,1.5,.24,x,.6,.1,0x3a3734],[.2,.2,2.4,x,.62,1.1,0x3a3734,.5],...[[0,.3,-.32,0x6d6862]].map(([o,y,z,c])=>[.36,.36,.16,x+o,1.05,z,c])]),[2.9,.5,1.6,0,.12,1.3,0x7b7060]]),paint,list,4)}

// ---------------------------------------------------------------- the crane on its rails over two loading tracks, five rows of containers and two lanes for lorries
const SPAN=[84,118.6],HOOK=15.4,CRANE=0xe0ac28 // where its rails lie, and how high the boxes can go
{let [X,Z]=at(BUSY[0],(SPAN[0]+SPAN[1])/2),W=(SPAN[1]-SPAN[0])/2,parts=[]
 // seen along the tracks: x to the east, z to the south
 for(let s of [-1,1]){for(let a of [-6.5,6.5])parts.push([1.05,HOOK+1.6,.95,a*.82,HOOK/2+1.6,s*W,CRANE,0,0,a>0?.075:-.075],[2.6,.9,.8,a,.75,s*W,0x2b2e30],['c',.4,.4,.3,a-.8,.45,s*W,0x1c1d1f,PI/2],['c',.4,.4,.3,a+.8,.45,s*W,0x1c1d1f,PI/2])
  parts.push([14.6,1,.9,0,1.6,s*W,CRANE],[10.4,1,.9,0,HOOK+2,s*W,CRANE])}
 for(let a of [-3.2,3.2])parts.push([1,1.9,58,a,HOOK+2.9,3.4,CRANE],[.12,1,58,a*1.35,HOOK+4.4,3.4,0x8f7424],[.7,.08,58,a*1.27,HOOK+3.92,3.4,0x8b8f90])
 for(let b of [-25.6,32.4])parts.push([7.4,1.6,.9,0,HOOK+2.9,b,CRANE])
 parts.push([2.6,2.2,3.2,5.2,HOOK+3.1,W-2,0xe4e6e4],[4.4,.7,.1,0,HOOK+2.9,32.9,0x2b2e30]);for(let y=1;y<HOOK+3;y+=.42)parts.push([.5,.05,.05,6.4,y,W+.62,0xd9d6cc]);for(let e of [-.27,.27])parts.push([.06,HOOK+3,.06,6.4+e,HOOK/2+1.7,W+.62,0xd9d6cc])
 scatter(merged(parts),paint,[[X,0,Z,EAST-PI/2,1]],30)
 for(let v of SPAN)for(let a of [-7,7])stops(...at(BUSY[0]+a*.95,v),EAST,1.5,.7)
 // its rails, on concrete
 let bed=[],list=(v,w,h,y,c)=>{for(let u=22;u<196;u+=29){let [x,z]=at(u+14.5,v);bed.push([x,y,z,EAST,w,h,29,c])}}
 for(let v of SPAN){list(v,.9,.12,.04,0x8f8c85);list(v,.09,.12,.13,0x7d7670)}
 scatter(boxGeo,new T.MeshStandardMaterial({roughness:.8,envMapIntensity:.5}),bed,3)
 // what moves: the trolley along the girders, the frame that grips a box, and one box, from a wagon to the stack and back
 const TOP=HOOK+3.9,car=new T.Mesh(merged([[7.4,.7,3.6,0,TOP+.4,0,0x5a6468],[3,1.2,1.6,0,TOP+1.3,.5,0x39454c],['c',.45,.45,3,0,TOP+1.1,-1.1,0x2b2e30,0,0,PI/2],[2,2.2,2,4.6,TOP-2.6,-2.4,0xe9ebe8],[2.04,1,1.4,4.6,TOP-2.5,-1.9,0x22303a]]),paint)
 const frame=new T.Mesh(merged([[12.2,.34,.4,0,.17,.95,CRANE],[12.2,.34,.4,0,.17,-.95,CRANE],[3.4,.5,2.3,0,.3,0,CRANE],[.45,.36,2.44,-5.87,.17,0,CRANE],[.45,.36,2.44,5.87,.17,0,CRANE]]),paint),ropes=new T.Mesh(merged([-1.4,1.4].flatMap(a=>[-.8,.8].map(b=>[.06,1,.06,a,.5,b,0x202326]))),paint),box=new T.Mesh(boxGeo,boxMat.clone())
 box.material.color.set(0x2d5f8b);box.scale.set(2.44,2.59,LONG);box.rotation.y=PI/2
 let g=new T.Group();g.position.set(X,0,Z);g.rotation.y=EAST-PI/2;g.add(car,frame,ropes,box);g.traverse(o=>{o.userData.still=true;o.userData.solid=false;o.castShadow=o.receiveShadow=true});S.add(g)
 const WAGON=RAIL+1.15+2.6,PILE=5.2,A=88-(SPAN[0]+SPAN[1])/2,B=BUSY[1]-(SPAN[0]+SPAN[1])/2 // the top of the box on the wagon and on the stack, and how far across each is
 // seconds, where the trolley ends up, how high the frame is then, and whether it has the box
 const steps=[[4,A,WAGON,0],[9,A,HOOK-.6,1],[14,B,HOOK-.6,1],[9,B,PILE,1],[4,B,PILE,1],[7,B,HOOK-.6,0],[6,B,HOOK-.6,0],[7,B,PILE,0],[3,B,PILE,0],[9,B,HOOK-.6,1],[14,A,HOOK-.6,1],[9,A,WAGON,1],[3,A,WAGON,1],[7,A,HOOK-.6,0],[8,A,HOOK-.6,0],[7,A,WAGON,0]],round=steps.reduce((n,q)=>n+q[0],0)
 for(let [i,q] of steps.entries()){let k=i;while(!steps[k][3])k=(k||steps.length)-1;q.push(steps[k])} // where the box stands while the frame is empty
 let seen=-1
 car.frustumCulled=false
 // it is asked for in every frame, also when it is behind the player
 const work=now=>{let t=now%round,was=steps[steps.length-1],q=steps[0];for(q of steps){if(t<q[0])break;t-=q[0];was=q}
  let k=clamp(t/q[0],0,1);k=k*k*(3-2*k);let where=was[1]+(q[1]-was[1])*k,high=was[2]+(q[2]-was[2])*k,rest=q[3]?[where,high]:[q[4][1],q[4][2]]
  car.position.z=ropes.position.z=frame.position.z=where;frame.position.y=ropes.position.y=high;ropes.scale.y=TOP-high;box.position.set(0,rest[1]-1.3,rest[0])}
 car.onBeforeRender=()=>{let t=townUniform.clockT.value;if(t===seen)return;if(!paused)work(t);seen=t};work(0)}

// ---------------------------------------------------------------- lorries, trailers, reach stackers and light masts
const wheels=(list,w=1.02)=>list.flatMap(z=>[-w,w].map(x=>['c',.5,.5,.36,x,.5,z,0x1b1c1e,0,0,PI/2]))
const TRAILER=merged([[.34,.36,12.2,-.45,1.02,0,0x3b3f42],[.34,.36,12.2,.45,1.02,0,0x3b3f42],...[-5.6,-1.8,1.8,5.6].map(z=>[2.4,.16,.26,0,1.14,z,0x3b3f42]),...wheels([-5,-3.75,-2.5]),...[-.9,.9].map(x=>[.12,1,.12,x,.5,3.4,0x6d7478]),[2.3,.3,.08,0,.95,-6.1,0xb8322a]])
const TRACTOR=merged([[.9,.3,5.6,0,.85,0,0x26282a],[2.44,2.35,2,0,2.2,1.75,0xffffff],[2.3,.5,1.8,0,3.55,1.6,0xffffff],[2.3,.85,.06,0,2.65,2.77,0x182026],...[-1,1].map(s=>[.05,.75,.95,s*1.23,2.65,2.05,0x182026]),[2.4,.5,.14,0,.75,2.8,0x2b2e30],...[-1,1].map(s=>[.4,.16,.05,s*.85,.95,2.88,0xf3ecd2]),[.16,1.9,.16,-1,2.2,.6,0x9a9d9e],...wheels([1.9,-1.1,-2.3])])
const lorries=[],trailers=[]
// a lorry with a trailer: the middle of the trailer, its heading, the colour of the cab, and the colour of a container or none
function lorry(x,z,r,cab,load){let s=Math.sin(r),c=cos(r);trailers.push([x,0,z,r,1]);if(cab)lorries.push([x+s*6.2,0,z+c*6.2,r,1,1,1,cab]);if(load)put(x,1.22,z,r,load)
 solid(x-s*5.4,z-c*5.4,x+s*(cab?8.4:5.6),z+c*(cab?8.4:5.6),1.24,false)}
{let [x,z]=at(150,99);lorry(x,z,EAST+PI,0xe9ebe8,0xb4412f);[x,z]=at(66,99);lorry(x,z,EAST+PI,0x2f5f8f,0);[x,z]=at(74,124);lorry(x,z,EAST,0xc9402f,0x3f7a56);[x,z]=at(-20,99.2);lorry(x,z,EAST,0xe9ebe8,0xd6b348)
 for(let k=0;k<6;k++){[x,z]=ROAD.at(143+k*3.5,-30-k*.4);lorry(x,z,PI/2+.05,k===1?0xe9ebe8:k===4?0x3f6f4f:0,k%3===2?pick(DEPOT_HUES,k,3):0)}}
scatter(TRAILER,pole,trailers,6);scatter(TRACTOR,paint,lorries,6)
// a reach stacker: a heavy machine with a boom that leans out over its front wheels and holds a box across it
const STACKER=merged([[3,1.1,6.6,0,1.5,-.8,0xd9a524],[2.9,.9,1.5,0,2.4,-3.6,0xd9a524],[1.6,1.7,1.7,0,2.9,.2,0xe4e6e4],[1.64,.8,1.74,0,3.2,.2,0x182026],[.8,.8,9.4,0,5.6,1.6,0xd9a524,-.52],[.5,.5,4.4,0,3.5,1.1,0x8b8f90,-.95],[.6,1.3,.6,0,6.7,5.9,0x2b2e30],[12.1,.36,.5,0,5.95,5.4,0xd9a524],[12.1,.36,.5,0,5.95,6.6,0xd9a524],[3,.4,1.8,0,6.15,6,0x2b2e30],
 ...[-1.25,1.25].flatMap(x=>[['c',.85,.85,.7,x,.85,1.9,0x1b1c1e,0,0,PI/2],['c',.65,.65,.6,x,.65,-3.4,0x1b1c1e,0,0,PI/2]])])
{let list=[];for(let [x,z,r,c] of [[8432,701,2.6,0xb0482f],[8389,763,.6,0]]){list.push([x,0,z,r,1]);if(c)put(x+6*Math.sin(r),3.2,z+6*cos(r),r+PI/2,c);solid(x-3.4*Math.sin(r),z-3.4*cos(r),x+2.2*Math.sin(r),z+2.2*cos(r),1.5,false)}scatter(STACKER,paint,list,6)}
// lamps on masts of 25 m
{let mast=merged([['c',.32,.15,25,0,12.5,0,0xaeb4b6],['c',1.1,1.1,.4,0,25,0,0x6b7376],...[0,1,2,3].map(k=>[.7,.3,.5,1.1*cos(k*PI/2),24.7,1.1*Math.sin(k*PI/2),0xe9ebe8]),['c',.55,.55,1,0,.5,0,0xd9b23a]])
 scatter(mast,paint,[at(0,102.5),at(208,102),[8397,697],[8452,707],[8420,768],at(110,50),at(-30,50)].map(([x,z])=>{solid(x,z,x,z,.55,false);return [x,0,z,0,1]}),12)}
scatter(boxGeo,boxMat,boxes,9)
}
